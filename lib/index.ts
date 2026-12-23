import createSdk, {
  ExchangeAccessKeyResponse,
  SdkResponse,
  JWTResponse as CoreJWTResponse,
  wrapWith,
  createHttpClient,
  RequestConfig,
  transformResponse,
} from '@descope/core-js-sdk';
import { JWK, JWTHeaderParameters, base64url, errors, importJWK, jwtVerify } from 'jose';
import {
  permissionsClaimName,
  refreshTokenCookieName,
  rolesClaimName,
  sessionTokenCookieName,
} from './constants';
import fetch from './fetch-polyfill';
import {
  getAuthorizationClaimItems,
  getCookieValue,
  isSessionToken,
  issuerMatchesProject,
  isUserAssociatedWithTenant,
  withCookie,
} from './helpers';
import withManagement from './management';
import withLicense from './management/license';
import {
  AccessKeyLoginOptions,
  AuthenticationInfo,
  DPoPRequest,
  IDPResponse,
  RefreshAuthenticationInfo,
  SelectTenantOptions,
  VerifyOptions,
} from './types';
import descopeErrors from './errors';
import { DPoPJtiStore, verifyDPoPProof } from './dpop';

const KEYS_TTL_MS = 10 * 60 * 1000;
const KEYS_MAX_AGE_MS = 60 * 60 * 1000;
const UNKNOWN_KID_COOLDOWN_MS = 30 * 1000;
const ML_DSA_44 = 'ML-DSA-44';
const ML_DSA_44_PUBLIC_KEY_BYTES = 1312;

type PublicKey = { key: CryptoKey | Uint8Array; alg: string };

let mlDsaProbe: Promise<void> | undefined;
const probeMlDsaSupport = () => {
  mlDsaProbe ??= importJWK({
    kty: 'AKP',
    alg: ML_DSA_44,
    pub: base64url.encode(new Uint8Array(ML_DSA_44_PUBLIC_KEY_BYTES)),
  }).then(
    () => {},
    () => {},
  );
  return mlDsaProbe;
};

const importPublicKey = async (jwk: JWK): Promise<[string, PublicKey]> => {
  if (jwk.kty === 'oct') throw Error('unsupported key type oct');
  if (jwk.kty === 'AKP') {
    if (jwk.alg !== ML_DSA_44) throw Error(`unsupported key alg ${jwk.alg}`);
    await probeMlDsaSupport();
  }
  return [jwk.kid, { key: await importJWK(jwk), alg: jwk.alg }];
};

declare const BUILD_VERSION: string;

// Extend the type wrapped by withCookie
type JWTResponseWithCookies = CoreJWTResponse & {
  cookies: string[];
  idpResponse?: IDPResponse;
};

/** Configuration arguments which include the Descope core SDK args and an optional management key */
type NodeSdkArgs = Parameters<typeof createSdk>[0] & {
  managementKey?: string;
  authManagementKey?: string;
  publicKey?: string;
  fgaCacheUrl?: string;
};

const nodeSdk = ({
  authManagementKey,
  managementKey,
  publicKey,
  fgaCacheUrl,
  ...config
}: NodeSdkArgs) => {
  let sendProtocolVersion = false;
  const addProtocolVersionHeader = (requestConfig: RequestConfig) => {
    if (!sendProtocolVersion || publicKey) return;
    // eslint-disable-next-line no-param-reassign
    requestConfig.headers = { ...requestConfig.headers, 'x-descope-protocol-version': '2' };
  };

  const nodeHeaders = {
    'x-descope-sdk-name': 'nodejs',
    'x-descope-sdk-node-version': globalThis.process?.versions?.node || '',
    'x-descope-sdk-version': BUILD_VERSION,
  };

  const authSdkConfig = {
    fetch,
    ...config,
    baseHeaders: {
      ...config.baseHeaders,
      ...nodeHeaders,
    },
    hooks: {
      ...config.hooks,
      beforeRequest: [
        // auth requests append the auth management key if provided
        (requestConfig: RequestConfig) => {
          if (authManagementKey) {
            // eslint-disable-next-line no-param-reassign
            requestConfig.token = !requestConfig.token
              ? authManagementKey
              : `${requestConfig.token}:${authManagementKey}`;
          }
          addProtocolVersionHeader(requestConfig);

          return requestConfig;
        },
      ].concat(config.hooks?.beforeRequest || []),
    },
  };
  const coreSdk = createSdk(authSdkConfig);

  const { projectId, logger } = config;

  let keys = new Map<string, PublicKey>();
  let keysFetchedAt = 0; // last successful fetch
  let keysAttemptedAt = 0; // last fetch attempt
  let keysFetch: Promise<void> | undefined;

  const fetchKeysFrom = async (apiVersion: string) => {
    const resp = await coreSdk.httpClient.get(`${apiVersion}/keys/${projectId}`);
    if (!resp.ok) {
      throw Object.assign(Error(`failed to fetch public keys, status ${resp.status}`), {
        status: resp.status,
      });
    }
    let publicKeys: JWK[] | undefined;
    try {
      publicKeys = (await resp.json())?.keys;
    } catch (e) {
      publicKeys = undefined;
    }
    if (!Array.isArray(publicKeys))
      throw Object.assign(Error('failed to fetch public keys, invalid response'), {
        notKeySet: true,
      });
    if (!publicKeys.length) throw Error('failed to fetch public keys, invalid response');
    const identifiedKeys = publicKeys.filter((key) => key.kid);
    const imports = await Promise.allSettled(identifiedKeys.map((key) => importPublicKey(key)));
    const importedKeys = imports.flatMap((result, index) => {
      if (result.status === 'fulfilled') return [result.value];
      const { kid, kty, alg } = identifiedKeys[index];
      logger?.debug('Skipping public key that failed to import', { kid, kty, alg });
      return [];
    });
    if (!importedKeys.length) throw Error('failed to import any public key');
    return new Map(importedKeys);
  };

  /** Fetch the public keys (JWKs) from Descope for the configured project */
  const fetchKeys = async () => {
    if (publicKey) {
      try {
        return new Map([await importPublicKey(JSON.parse(publicKey))]);
      } catch (e) {
        logger?.error('Failed to parse the provided public key', e);
        throw new Error(`Failed to parse public key. Error: ${e}`);
      }
    }

    try {
      return await fetchKeysFrom('v3');
    } catch (e) {
      if (e?.status !== 404 && !e?.notKeySet) throw e;
      logger?.debug('v3 public keys route unavailable, falling back to v2');
      return fetchKeysFrom('v2');
    }
  };

  /** Replace the cached keys with a fresh set, keeping the current set if the fetch fails */
  const refreshKeys = async () => {
    keysAttemptedAt = Date.now();
    try {
      keys = await fetchKeys();
      sendProtocolVersion = [...keys.values()].some(({ alg }) => alg === ML_DSA_44);
      keysFetchedAt = Date.now();
    } catch (e) {
      logger?.warn?.('Failed to fetch public keys', e);
    }
  };

  // Rate limit tier from the license handshake. Populated asynchronously on init
  // and injected into the x-descope-license header on every management request
  // to apply the correct rate-limit bucket for the project's company tier.
  let rateLimitTier: string | undefined;
  let fgaLicenseType: string | undefined;

  const mgmtSdkConfig = {
    fetch,
    ...config,
    baseConfig: {
      baseHeaders: {
        ...config.baseHeaders,
        ...nodeHeaders,
      },
    },
    hooks: {
      ...config.hooks,
      beforeRequest: [
        // management requests always use the management key as the token
        (requestConfig: RequestConfig) => {
          // eslint-disable-next-line no-param-reassign
          requestConfig.token = managementKey;
          addProtocolVersionHeader(requestConfig);
          if (rateLimitTier) {
            // eslint-disable-next-line no-param-reassign
            requestConfig.headers = {
              ...requestConfig.headers,
              'x-descope-license': rateLimitTier,
            };
          }
          if (
            fgaLicenseType &&
            (requestConfig.path?.includes('/mgmt/fga/') ||
              requestConfig.path?.includes('/mgmt/authz/'))
          ) {
            // eslint-disable-next-line no-param-reassign
            requestConfig.headers = {
              ...requestConfig.headers,
              'x-descope-fga-license': fgaLicenseType,
            };
          }
          return requestConfig;
        },
      ].concat(config.hooks?.beforeRequest || []),
    },
  };
  const mgmtHttpClient = createHttpClient(mgmtSdkConfig);
  const management = withManagement(mgmtHttpClient, {
    fgaCacheUrl,
    managementKey,
    projectId,
    headers: nodeHeaders,
  });

  // Fire-and-forget license handshake. Backend skips license-header validation
  // for the GetLicense endpoint itself, so this initial request is safe even
  // before the tier is cached.
  if (managementKey) {
    withLicense(mgmtHttpClient)
      .get()
      .then((resp) => {
        if (resp.ok && resp.data?.rateLimitTier) {
          rateLimitTier = resp.data.rateLimitTier;
        }
        if (resp.ok && resp.data?.fgaLicenseType) {
          fgaLicenseType = resp.data.fgaLicenseType;
        }
      })
      .catch((e) => {
        logger?.warn?.('License handshake failed', e);
      });
  }

  const dpopJtiStore: DPoPJtiStore = new Map();
  let warnedMissingDPoP = false;

  const enforceDPoP = async (
    sessionToken: string,
    info: AuthenticationInfo,
    dpop?: DPoPRequest,
  ) => {
    const jkt = (info.token.cnf as { jkt?: string } | undefined)?.jkt;
    if (dpop?.authorizationScheme?.toLowerCase() === 'dpop' && !jkt) {
      throw Error('DPoP scheme used but token is not DPoP-bound (missing cnf.jkt)');
    }
    if (!jkt) return;
    if (!dpop) {
      if (!warnedMissingDPoP) {
        warnedMissingDPoP = true;
        logger?.warn?.(
          'DPoP-bound session token validated without the dpop option; this will be rejected in the next major version',
        );
      }
      return;
    }
    if (!sessionToken)
      throw Error('DPoP-bound session requires the session token the proof was made for');
    await verifyDPoPProof(sessionToken, dpop.proof, dpop.method, dpop.url, jkt, dpopJtiStore);
  };

  const sdk = {
    ...coreSdk,

    // Overrides core-sdk refresh, because the core-sdk exposes queryParams, which is for internal use only
    refresh: async (token?: string, externalToken?: string) =>
      coreSdk.refresh(token, undefined, externalToken),

    /**
     * Selects the tenant on which the user is currently authenticated, by adding a dedicated claim to the JWTs.
     * Overrides core-sdk selectTenant, to allow passing the application the selection is remembered for.
     * @param tenantId The tenant to select
     * @param token The refresh token
     * @param options Optional options, see SelectTenantOptions
     */
    selectTenant: async (
      tenantId: string,
      token?: string,
      options?: SelectTenantOptions,
    ): Promise<SdkResponse<CoreJWTResponse>> => {
      if (!options?.ssoAppId) return coreSdk.selectTenant(tenantId, token);
      return transformResponse<CoreJWTResponse>(
        coreSdk.httpClient.post(
          '/v1/auth/tenant/select',
          { tenant: tenantId, ssoAppId: options.ssoAppId },
          { token },
        ),
      );
    },

    /**
     * Provides various APIs for managing a Descope project programmatically. A management key must
     * be provided as an argument when initializing the SDK to use these APIs. Management keys can be
     * generated in the Descope console.
     */
    management,

    /** Get the key that can validate the given JWT KID in the header. Can retrieve the public key from local cache or from Descope. */
    async getKey(header: JWTHeaderParameters): Promise<CryptoKey | Uint8Array> {
      if (!header?.kid) throw Error('header.kid must not be empty');
      const { kid } = header;

      if (publicKey) {
        // static key: no fetching and no TTL
        if (!keys.has(kid)) keys = await fetchKeys();
      } else if (Date.now() - keysFetchedAt >= KEYS_TTL_MS || !keys.has(kid)) {
        const expired = keysFetchedAt > 0 && Date.now() - keysFetchedAt >= KEYS_MAX_AGE_MS;
        // unknown kid: fetch unless a fetch succeeded within the cooldown
        // stale or expired set: retry unless a fetch attempt failed within the cooldown
        const since = keys.has(kid) || expired ? keysAttemptedAt : keysFetchedAt;
        if (!keysFetch && Date.now() - since >= UNKNOWN_KID_COOLDOWN_MS) {
          keysFetch = refreshKeys().finally(() => {
            keysFetch = undefined;
          });
        }
        await keysFetch;
      }

      // fetched keys are not used past their max age, even if the refresh failed
      const key =
        publicKey || Date.now() - keysFetchedAt < KEYS_MAX_AGE_MS ? keys.get(kid) : undefined;
      if (!key) throw Error('failed to fetch matching key');
      if (header.alg !== key.alg) throw Error('token alg does not match key alg');

      return key.key;
    },

    /**
     * Validate the given JWT with the right key and make sure the issuer is correct
     * @param jwt the JWT string to parse and validate
     * @param options optional verification options (e.g., { audience })
     * @returns AuthenticationInfo with the parsed token and JWT. Will throw an error if validation fails.
     */
    async validateJwt(jwt: string, options?: VerifyOptions): Promise<AuthenticationInfo> {
      // Do not hard-code the algo because library does not support `None` so all are valid
      const verifyOptions: Record<string, unknown> = { clockTolerance: 5 };
      if (options?.audience) verifyOptions.audience = options.audience;
      const res = await jwtVerify(jwt, sdk.getKey, verifyOptions);
      const token = res.payload;

      if (token) {
        const rawIss = token.iss;
        if (!issuerMatchesProject(typeof rawIss === 'string' ? rawIss : undefined, projectId)) {
          // Issuer can be project ID, project URL, or URL with extra segments (e.g. MCP)
          throw new errors.JWTClaimValidationFailed(
            'unexpected "iss" claim value',
            token,
            'iss',
            'check_failed',
          );
        }
        token.iss = projectId;
      }

      return { jwt, token };
    },

    /**
     * Validate an active session
     * @param sessionToken session JWT to validate
     * @param options optional verification options (e.g., { audience })
     * @returns AuthenticationInfo promise or throws Error if there is an issue with JWTs
     */
    async validateSession(
      sessionToken: string,
      options?: VerifyOptions,
    ): Promise<AuthenticationInfo> {
      if (!sessionToken) throw Error('session token is required for validation');

      try {
        const token = await sdk.validateJwt(sessionToken, options);
        if (!isSessionToken(token.token)) throw Error('token is not a session token');
        await enforceDPoP(sessionToken, token, options?.dpop);
        return token;
      } catch (error) {
        /* istanbul ignore next */
        logger?.error('session validation failed', error);
        throw Error(`session validation failed. Error: ${error}`);
      }
    },

    /**
     * Refresh the session using a refresh token.
     * For session migration, use {@link sdk.refresh}.
     *
     * @param refreshToken refresh JWT to refresh the session with
     * @param options optional verification options for the new session (e.g., { audience })
     * @returns RefreshAuthenticationInfo promise or throws Error if there is an issue with JWTs
     */
    async refreshSession(
      refreshToken: string,
      options?: VerifyOptions,
    ): Promise<RefreshAuthenticationInfo> {
      if (!refreshToken) throw Error('refresh token is required to refresh a session');

      try {
        await sdk.validateJwt(refreshToken);
        const jwtResp = await sdk.refresh(refreshToken);
        if (jwtResp.ok) {
          // if refresh was successful, validate the new session JWT
          const sessionJwt =
            getCookieValue(
              (jwtResp.data as JWTResponseWithCookies)?.cookies?.join(';'),
              sessionTokenCookieName,
            ) || jwtResp.data?.sessionJwt;
          const token = await sdk.validateJwt(sessionJwt, options);
          // add cookies to the token response if they exist
          token.cookies = (jwtResp.data as JWTResponseWithCookies)?.cookies || [];
          if (jwtResp.data?.refreshJwt) {
            // if refresh returned a refresh JWT, add it to the response
            (token as RefreshAuthenticationInfo).refreshJwt = jwtResp.data.refreshJwt;
          }
          return token;
        }
        /* istanbul ignore next */
        throw Error(jwtResp.error?.errorMessage);
      } catch (refreshTokenErr) {
        /* istanbul ignore next */
        logger?.error('refresh token validation failed', refreshTokenErr);
        throw Error(`refresh token validation failed, Error: ${refreshTokenErr}`);
      }
    },

    /**
     * Validate session and refresh it if it expired
     * @param sessionToken session JWT
     * @param refreshToken refresh JWT
     * @param options optional verification options (e.g., { audience }) used on validation and post-refresh
     * @returns RefreshAuthenticationInfo promise or throws Error if there is an issue with JWTs
     */
    async validateAndRefreshSession(
      sessionToken?: string,
      refreshToken?: string,
      options?: VerifyOptions,
    ): Promise<RefreshAuthenticationInfo> {
      if (!sessionToken && !refreshToken) throw Error('both session and refresh tokens are empty');

      // DPoP is enforced after the fallback so a bad proof cannot be bypassed by refreshing
      const { dpop, ...verifyOptions } = options ?? {};
      let token: RefreshAuthenticationInfo;
      try {
        token = await sdk.validateJwt(sessionToken, verifyOptions);
        if (!isSessionToken(token.token)) throw Error('token is not a session token');
      } catch (error) {
        /* istanbul ignore next */
        logger?.log(`session validation failed with error ${error} - trying to refresh it`);
        token = await sdk.refreshSession(refreshToken, verifyOptions);
      }
      await enforceDPoP(sessionToken, token, dpop);
      return token;
    },

    /**
     * Exchange API key (access key) for a session key
     * @param accessKey access key to exchange for a session JWT
     * @param loginOptions Optional advanced controls over login parameters. For a key bound to a
     * resource, `resource` may name one of the resource's URIs, which must match exactly.
     * @param options optional verification options for the returned session (e.g., { audience })
     * @returns AuthenticationInfo with session JWT data
     */
    async exchangeAccessKey(
      accessKey: string,
      loginOptions?: AccessKeyLoginOptions,
      options?: VerifyOptions,
    ): Promise<AuthenticationInfo> {
      if (!accessKey) throw Error('access key must not be empty');

      let resp: SdkResponse<ExchangeAccessKeyResponse>;
      try {
        resp = await sdk.accessKey.exchange(accessKey, loginOptions);
      } catch (error) {
        logger?.error('failed to exchange access key', error);
        throw Error(`could not exchange access key - Failed to exchange. Error: ${error}`);
      }

      if (!resp.ok) {
        logger?.error('failed to exchange access key', resp.error);
        throw Error(`could not exchange access key - ${resp.error?.errorMessage}`);
      }

      const { sessionJwt } = resp.data;
      if (!sessionJwt) {
        logger?.error('failed to parse exchange access key response');
        throw Error('could not exchange access key');
      }

      try {
        const token = await sdk.validateJwt(sessionJwt, options);
        return token;
      } catch (error) {
        logger?.error('failed to parse jwt from access key', error);
        throw Error(`could not exchange access key - failed to validate jwt. Error: ${error}`);
      }
    },

    /**
     * Make sure that all given permissions exist on the parsed JWT top level claims
     * @param authInfo JWT parsed info
     * @param permissions list of permissions to make sure they exist on te JWT claims
     * @returns true if all permissions exist, false otherwise
     */
    validatePermissions(authInfo: AuthenticationInfo, permissions: string[]): boolean {
      return sdk.validateTenantPermissions(authInfo, '', permissions);
    },

    /**
     * Retrieves the permissions from JWT top level claims that match the specified permissions list
     * @param authInfo JWT parsed info containing the permissions
     * @param permissions List of permissions to match against the JWT claims
     * @returns An array of permissions that are both in the JWT claims and the specified list. Returns an empty array if no matches are found
     */
    getMatchedPermissions(authInfo: AuthenticationInfo, permissions: string[]): string[] {
      return sdk.getMatchedTenantPermissions(authInfo, '', permissions);
    },

    /**
     * Make sure that all given permissions exist on the parsed JWT tenant claims
     * @param authInfo JWT parsed info
     * @param tenant tenant to validate the permissions for
     * @param permissions list of permissions to make sure they exist on te JWT claims
     * @returns true if all permissions exist, false otherwise
     */
    validateTenantPermissions(
      authInfo: AuthenticationInfo,
      tenant: string,
      permissions: string[],
    ): boolean {
      // check if user is associated to the tenant
      if (tenant && !isUserAssociatedWithTenant(authInfo, tenant)) return false;

      const granted = getAuthorizationClaimItems(authInfo, permissionsClaimName, tenant);
      return permissions.every((perm) => granted.includes(perm));
    },

    /**
     * Retrieves the permissions from JWT tenant claims that match the specified permissions list
     * @param authInfo JWT parsed info containing the permissions
     * @param tenant tenant to match the permissions for
     * @param permissions List of permissions to match against the JWT claims
     * @returns An array of permissions that are both in the JWT claims and the specified list. Returns an empty array if no matches are found
     * */
    getMatchedTenantPermissions(
      authInfo: AuthenticationInfo,
      tenant: string,
      permissions: string[],
    ): string[] {
      if (tenant && !isUserAssociatedWithTenant(authInfo, tenant)) return [];

      const granted = getAuthorizationClaimItems(authInfo, permissionsClaimName, tenant);
      return permissions.filter((perm) => granted.includes(perm));
    },

    /**
     * Make sure that all given roles exist on the parsed JWT top level claims
     * @param authInfo JWT parsed info
     * @param roles list of roles to make sure they exist on te JWT claims
     * @returns true if all roles exist, false otherwise
     */
    validateRoles(authInfo: AuthenticationInfo, roles: string[]): boolean {
      return sdk.validateTenantRoles(authInfo, '', roles);
    },

    /**
     * Retrieves the roles from JWT top level claims that match the specified roles list
     * @param authInfo JWT parsed info containing the roles
     * @param roles List of roles to match against the JWT claims
     * @returns An array of roles that are both in the JWT claims and the specified list. Returns an empty array if no matches are found
     */
    getMatchedRoles(authInfo: AuthenticationInfo, roles: string[]): string[] {
      return sdk.getMatchedTenantRoles(authInfo, '', roles);
    },

    /**
     * Make sure that all given roles exist on the parsed JWT tenant claims
     * @param authInfo JWT parsed info
     * @param tenant tenant to validate the roles for
     * @param roles list of roles to make sure they exist on te JWT claims
     * @returns true if all roles exist, false otherwise
     */
    validateTenantRoles(authInfo: AuthenticationInfo, tenant: string, roles: string[]): boolean {
      // check if user is associated to the tenant
      if (tenant && !isUserAssociatedWithTenant(authInfo, tenant)) return false;

      const membership = getAuthorizationClaimItems(authInfo, rolesClaimName, tenant);
      return roles.every((role) => membership.includes(role));
    },

    /**
     * Retrieves the roles from JWT tenant claims that match the specified roles list
     * @param authInfo JWT parsed info containing the roles
     * @param tenant tenant to match the roles for
     * @param roles List of roles to match against the JWT claims
     * @returns An array of roles that are both in the JWT claims and the specified list. Returns an empty array if no matches are found
     */
    getMatchedTenantRoles(authInfo: AuthenticationInfo, tenant: string, roles: string[]): string[] {
      if (tenant && !isUserAssociatedWithTenant(authInfo, tenant)) return [];

      const membership = getAuthorizationClaimItems(authInfo, rolesClaimName, tenant);
      return roles.filter((role) => membership.includes(role));
    },
  };

  return wrapWith(
    sdk,
    [
      'otp.verify.email',
      'otp.verify.sms',
      'otp.verify.voice',
      'otp.verify.whatsapp',
      'otp.verify.im',
      'notp.waitForSession',
      'magicLink.verify',
      'enchantedLink.signUp',
      'enchantedLink.signIn',
      'enchantedLink.waitForSession',
      'oauth.exchangeOneTapIDToken',
      'password.signIn',
      'password.signUp',
      'password.replace',
      'oauth.exchange',
      'saml.exchange',
      'totp.verify',
      'selectTenant',
      'webauthn.signIn.finish',
      'webauthn.signUp.finish',
      'refresh',
    ] as const,
    withCookie,
  );
};

/** Descope SDK client with delivery methods enum.
 *
 * Please see full documentation at {@link https://docs.descope.com/guides Descope Docs}
 * @example Usage
 *
 * ```js
 * import descopeSdk from '@descope/node-sdk';
 *
 * const myProjectId = 'xxx';
 * const sdk = descopeSdk({ projectId: myProjectId });
 *
 * const userLoginId = 'loginId';
 * sdk.otp.signIn.email(userLoginId);
 * const jwtResponse = sdk.otp.verify.email(userLoginId, codeFromEmail);
 * ```
 */

nodeSdk.RefreshTokenCookieName = refreshTokenCookieName;
nodeSdk.SessionTokenCookieName = sessionTokenCookieName;
nodeSdk.DescopeErrors = descopeErrors;

export default nodeSdk;
export type {
  DeliveryMethod,
  JWTResponse,
  OAuthProvider,
  ResponseData,
  SdkResponse,
} from '@descope/core-js-sdk';
export type { AuthenticationInfo, IDPResponse, RefreshAuthenticationInfo };
export type {
  AccessKeyLoginOptions,
  DPoPRequest,
  LoginOptions,
  SelectTenantOptions,
  VerifyOptions,
} from './types';
export * from './management/types';
export type { PatchUserOptions } from './management/user';
export type { PatchTenantOptions } from './management/tenant';
