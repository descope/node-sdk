import createSdk, {
  AccessKeyLoginOptions as CoreAccessKeyLoginOptions,
  DeliveryMethod,
  LoginOptions as CoreLoginOptions,
} from '@descope/core-js-sdk';

type Head<T extends ReadonlyArray<any>> = T extends readonly [] ? never : T[0];

/** Parsed JWT token */
interface Token {
  sub?: string;
  exp?: number;
  iss?: string;
  [claim: string]: unknown;
}

/** IDP response containing groups, SAML attributes, and OIDC claims from SSO authentication */
export interface IDPResponse {
  idpGroups?: string[];
  idpSAMLAttributes?: Record<string, unknown>;
  idpOIDCClaims?: Record<string, unknown>;
}

/** All information regarding token including the raw JWT, parsed JWT and cookies */
export interface AuthenticationInfo {
  jwt: string;
  token: Token;
  cookies?: string[];
  idpResponse?: IDPResponse;
}

export interface RefreshAuthenticationInfo extends AuthenticationInfo {
  refreshJwt?: string;
}

/** Request details for DPoP enforcement (RFC 9449) */
export interface DPoPRequest {
  /** Value of the request's `DPoP` header */
  proof?: string;
  /** HTTP method, uppercase */
  method: string;
  /** Absolute request URL */
  url: string;
  /** Scheme of the `Authorization` header (`Bearer` or `DPoP`); `DPoP` with an unbound token is rejected */
  authorizationScheme?: string;
}

/** Options for token verification (extensible). */
export interface VerifyOptions {
  audience?: string | string[];
  /** Request details for the DPoP proof; a DPoP-bound session token without them only logs a warning */
  dpop?: DPoPRequest;
}

/** Options for exchanging an access key */
export type AccessKeyLoginOptions = CoreAccessKeyLoginOptions & {
  /**
   * For a key bound to a resource: one of the resource's URIs, which must match exactly.
   * The token audience is the resource's URIs either way.
   */
  resource?: string;
};

/** Login options to be added to the different authentication methods */
export type LoginOptions = CoreLoginOptions & {
  /**
   * The ID of the federated application the user signs in to. When the project's restoreLastTenant
   * setting is on, the session gets the tenant the user last selected in that application.
   */
  ssoAppId?: string;
};

/** Options for selecting a tenant */
export type SelectTenantOptions = {
  /**
   * The application the selection is remembered for when the project's restoreLastTenant
   * setting is on. Defaults to the application the session signed in to.
   */
  ssoAppId?: string;
};

/** Descope core SDK type */
export type CreateCoreSdk = typeof createSdk;
export type CoreSdkConfig = Head<Parameters<CreateCoreSdk>>;
export type DeliveryMethodForTestUser = DeliveryMethod | 'Embedded';
