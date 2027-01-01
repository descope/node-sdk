import { JWTResponse, SdkResponse, ExchangeAccessKeyResponse } from '@descope/core-js-sdk';
import {
  JWK,
  SignJWT,
  base64url,
  exportJWK,
  exportSPKI,
  JWTHeaderParameters,
  generateKeyPair,
  importJWK,
} from 'jose';
import createSdk from '.';
import { AuthenticationInfo, LoginOptions } from './types';
import {
  refreshTokenCookieName,
  authorizedTenantsClaimName,
  permissionsClaimName,
  rolesClaimName,
  sessionTokenCookieName,
} from './constants';
import { getCookieValue } from './helpers';

let validToken: string;
let validTokenIssuerURL: string;
let validTokenIssuerMcpStyleURL: string;
let invalidTokenIssuerHostMatch: string;
let invalidTokenIssuerDeepPath: string;
let invalidTokenIssuer: string;
let expiredToken: string;
let refreshKindToken: string;
let deviceToken: string;
let publicKeys: JWK;
// Audience-specific tokens
let tokenAudA: string;
let tokenAudB: string;
let tokenAudResource: string;
let expiredTokenAudA: string;
let permAuthInfo: AuthenticationInfo;
let permTenantAuthInfo: AuthenticationInfo;

const logger = {
  log: jest.fn(),
  error: jest.fn(),
  warn: jest.fn(),
  debug: jest.fn(),
};

const sdk = createSdk({
  projectId: 'project-id',
  logger,
});

const get = (obj: Record<string, any>, path: string) =>
  path.split('.').reduce((acc, part) => acc[part], obj) as Function;
const generatePathFromKeys = (obj: Record<string, any>, path: string) =>
  Object.keys(get(obj, path)).map((key) => `${path}.${key}`);

describe('sdk', () => {
  beforeAll(async () => {
    const { publicKey, privateKey } = await generateKeyPair('ES384');
    validToken = await new SignJWT({ drn: 'DS' })
      .setProtectedHeader({ alg: 'ES384', kid: '0ad99869f2d4e57f3f71c68300ba84fa' })
      .setIssuedAt()
      .setIssuer('project-id')
      .setExpirationTime(1981398111)
      .sign(privateKey);
    // Valid tokens with audience claims
    tokenAudA = await new SignJWT({ drn: 'DS' })
      .setProtectedHeader({ alg: 'ES384', kid: '0ad99869f2d4e57f3f71c68300ba84fa' })
      .setAudience('aud-a')
      .setIssuedAt()
      .setIssuer('project-id')
      .setExpirationTime(1981398111)
      .sign(privateKey);
    // Resource-bound access key token: aud is the resource's URIs, not the project ID
    tokenAudResource = await new SignJWT({ drn: 'DS', permissions: ['read'] })
      .setProtectedHeader({ alg: 'ES384', kid: '0ad99869f2d4e57f3f71c68300ba84fa' })
      .setAudience(['https://api.example.com', 'https://api2.example.com'])
      .setIssuedAt()
      .setIssuer('project-id')
      .setExpirationTime(1981398111)
      .sign(privateKey);
    tokenAudB = await new SignJWT({})
      .setProtectedHeader({ alg: 'ES384', kid: '0ad99869f2d4e57f3f71c68300ba84fa' })
      .setAudience('aud-b')
      .setIssuedAt()
      .setIssuer('project-id')
      .setExpirationTime(1981398111)
      .sign(privateKey);
    validTokenIssuerURL = await new SignJWT({})
      .setProtectedHeader({ alg: 'ES384', kid: '0ad99869f2d4e57f3f71c68300ba84fa' })
      .setIssuedAt()
      .setIssuer('https://descope.com/bla/project-id')
      .setExpirationTime(1981398111)
      .sign(privateKey);
    validTokenIssuerMcpStyleURL = await new SignJWT({})
      .setProtectedHeader({ alg: 'ES384', kid: '0ad99869f2d4e57f3f71c68300ba84fa' })
      .setIssuedAt()
      .setIssuer('https://auth.example.com/v1/apps/agentic/project-id/mcp-server-id-segment')
      .setExpirationTime(1981398111)
      .sign(privateKey);
    invalidTokenIssuerHostMatch = await new SignJWT({})
      .setProtectedHeader({ alg: 'ES384', kid: '0ad99869f2d4e57f3f71c68300ba84fa' })
      .setIssuedAt()
      .setIssuer('https://project-id/other')
      .setExpirationTime(1981398111)
      .sign(privateKey);
    invalidTokenIssuerDeepPath = await new SignJWT({})
      .setProtectedHeader({ alg: 'ES384', kid: '0ad99869f2d4e57f3f71c68300ba84fa' })
      .setIssuedAt()
      .setIssuer('https://auth.example.com/v1/apps/project-id/mcp-server/extra')
      .setExpirationTime(1981398111)
      .sign(privateKey);
    invalidTokenIssuer = await new SignJWT({})
      .setProtectedHeader({ alg: 'ES384', kid: '0ad99869f2d4e57f3f71c68300ba84fa' })
      .setIssuedAt()
      .setIssuer('https://descope.com/bla/bla')
      .setExpirationTime(1981398111)
      .sign(privateKey);
    refreshKindToken = await new SignJWT({ drn: 'DSR' })
      .setProtectedHeader({ alg: 'ES384', kid: '0ad99869f2d4e57f3f71c68300ba84fa' })
      .setIssuedAt()
      .setIssuer('project-id')
      .setExpirationTime(1981398111)
      .sign(privateKey);
    deviceToken = await new SignJWT({ dtd: 'device' })
      .setProtectedHeader({ alg: 'ES384', kid: '0ad99869f2d4e57f3f71c68300ba84fa' })
      .setIssuedAt()
      .setIssuer('project-id')
      .setExpirationTime(1981398111)
      .sign(privateKey);
    expiredToken = await new SignJWT({})
      .setProtectedHeader({ alg: 'ES384', kid: '0ad99869f2d4e57f3f71c68300ba84fa' })
      .setIssuedAt(1181398100)
      .setIssuer('project-id')
      .setExpirationTime(1181398111)
      .sign(privateKey);
    expiredTokenAudA = await new SignJWT({})
      .setProtectedHeader({ alg: 'ES384', kid: '0ad99869f2d4e57f3f71c68300ba84fa' })
      .setAudience('aud-a')
      .setIssuedAt(1181398100)
      .setIssuer('project-id')
      .setExpirationTime(1181398111)
      .sign(privateKey);
    permAuthInfo = {
      jwt: 'jwt',
      token: { [permissionsClaimName]: ['foo', 'bar'], [rolesClaimName]: ['abc', 'xyz'] },
    };
    permTenantAuthInfo = {
      jwt: 'jwt',
      token: {
        [authorizedTenantsClaimName]: {
          kuku: { [permissionsClaimName]: ['foo', 'bar'], [rolesClaimName]: ['abc', 'xyz'] },
          t1: {},
        },
      },
    };
    publicKeys = await exportJWK(publicKey);
    publicKeys.alg = 'ES384';
    publicKeys.kid = '0ad99869f2d4e57f3f71c68300ba84fa';
    publicKeys.use = 'sig';
    jest.spyOn(sdk.httpClient, 'get').mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ keys: [publicKeys] }),
    } as Response);
  });
  afterEach(() => {
    jest.clearAllMocks();
  });
  describe('validateToken', () => {
    it('should return the token payload when valid', async () => {
      const resp = await sdk.validateJwt(validToken);
      expect(resp).toMatchObject({
        token: {
          exp: 1981398111,
          iss: 'project-id',
        },
      });
    });

    it('should return the token payload when issuer is url and valid', async () => {
      const resp = await sdk.validateJwt(validTokenIssuerURL);
      expect(resp).toMatchObject({
        token: {
          exp: 1981398111,
          iss: 'project-id',
        },
      });
    });

    it('should return the token payload when issuer is MCP-style url (project id not last segment)', async () => {
      const resp = await sdk.validateJwt(validTokenIssuerMcpStyleURL);
      expect(resp).toMatchObject({
        token: {
          exp: 1981398111,
          iss: 'project-id',
        },
      });
    });

    it('should reject with a proper error message when token issuer invalid', async () => {
      await expect(sdk.validateJwt(invalidTokenIssuer)).rejects.toThrow(
        'unexpected "iss" claim value',
      );
    });

    it('should reject when only issuer host matches project id', async () => {
      await expect(sdk.validateJwt(invalidTokenIssuerHostMatch)).rejects.toThrow(
        'unexpected "iss" claim value',
      );
    });

    it('should reject when project id is deeper than supported issuer path positions', async () => {
      await expect(sdk.validateJwt(invalidTokenIssuerDeepPath)).rejects.toThrow(
        'unexpected "iss" claim value',
      );
    });

    it('should reject with a proper error message when token expired', async () => {
      await expect(sdk.validateJwt(expiredToken)).rejects.toThrow(
        '"exp" claim timestamp check failed',
      );
    });
  });

  describe('audience validation', () => {
    it('should reject when audience is required but missing in token', async () => {
      // Calling with an audience should enforce aud claim; current implementation ignores it.
      await expect(
        (sdk as any).validateSession(validToken, { audience: 'expected-aud' }),
      ).rejects.toThrow('session validation failed');
    });

    it('should reject when audience mismatches in token for validateSession', async () => {
      await expect((sdk as any).validateSession(tokenAudA, { audience: 'aud-b' })).rejects.toThrow(
        'session validation failed',
      );
    });

    it('should accept when audience matches in token for validateSession', async () => {
      // This may pass before implementation but documents expected behavior post-change
      await expect(
        (sdk as any).validateSession(tokenAudA, { audience: 'aud-a' }),
      ).resolves.toHaveProperty('jwt', tokenAudA);
    });

    it('should reject when audience mismatches in validateJwt', async () => {
      await expect((sdk as any).validateJwt(tokenAudB, { audience: 'aud-a' })).rejects.toBeTruthy();
    });

    it('should reject when refreshSession returns session with mismatched audience', async () => {
      const spyRefresh = jest.spyOn(sdk, 'refresh').mockResolvedValueOnce({
        ok: true,
        data: { sessionJwt: tokenAudB },
      } as SdkResponse<JWTResponse>);

      await expect((sdk as any).refreshSession(validToken, { audience: 'aud-a' })).rejects.toThrow(
        'refresh token validation failed',
      );
      expect(spyRefresh).toHaveBeenCalledWith(validToken);
    });

    it('should reject when validateAndRefreshSession refreshes to mismatched audience', async () => {
      const spyRefresh = jest.spyOn(sdk, 'refresh').mockResolvedValueOnce({
        ok: true,
        data: { sessionJwt: tokenAudB },
      } as SdkResponse<JWTResponse>);

      await expect(
        (sdk as any).validateAndRefreshSession(expiredTokenAudA, validToken, { audience: 'aud-a' }),
      ).rejects.toThrow('refresh token validation failed');
      expect(spyRefresh).toHaveBeenCalledWith(validToken);
    });

    it('should accept when any of audiences matches (array)', async () => {
      await expect(
        (sdk as any).validateSession(tokenAudA, { audience: ['nope', 'aud-a'] }),
      ).resolves.toHaveProperty('jwt', tokenAudA);
    });
  });

  describe('getKey', () => {
    it('should throw an error when key does not exist', async () => {
      await expect(sdk.getKey({ kid: 'unknown-key' } as JWTHeaderParameters)).rejects.toThrow(
        'failed to fetch matching key',
      );
    });
    it('should return the key from cache if exists', async () => {
      const newSdk = createSdk({
        projectId: 'project-id',
        logger,
      });

      jest.spyOn(newSdk.httpClient, 'get').mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ keys: [publicKeys] }),
      } as Response);

      await newSdk.getKey({ kid: publicKeys.kid, alg: 'ES384' });
      await newSdk.getKey({ kid: publicKeys.kid, alg: 'ES384' });

      expect(newSdk.httpClient.get).toHaveBeenCalledTimes(1);
    });

    it('should throw an error when kid is empty', async () => {
      await expect(sdk.getKey({ kid: '' } as JWTHeaderParameters)).rejects.toThrow(
        'header.kid must not be empty',
      );
    });

    describe('key cache refresh', () => {
      const TTL = 10 * 60 * 1000;
      const COOLDOWN = 30 * 1000;
      let now: number;
      let nowSpy: jest.SpyInstance;
      let cacheSdk: typeof sdk;
      let httpGet: jest.SpyInstance;
      let secondKey: JWK;

      const keysResponse = (keys: JWK[]) =>
        ({ ok: true, json: () => Promise.resolve({ keys }) }) as Response;
      const lookup = (kid: string) => cacheSdk.getKey({ kid, alg: 'ES384' });
      const keyFetches = () =>
        httpGet.mock.calls.filter(([path]) => path === 'v3/keys/project-id').length;

      beforeAll(async () => {
        secondKey = await exportJWK((await generateKeyPair('ES384')).publicKey);
        secondKey.alg = 'ES384';
        secondKey.kid = 'second-key';
      });

      beforeEach(() => {
        now = 1_700_000_000_000;
        nowSpy = jest.spyOn(Date, 'now').mockImplementation(() => now);
        cacheSdk = createSdk({ projectId: 'project-id', logger });
        httpGet = jest
          .spyOn(cacheSdk.httpClient, 'get')
          .mockResolvedValue(keysResponse([publicKeys]));
      });

      afterEach(() => nowSpy.mockRestore());

      it('should refetch after the TTL and replace the cached set', async () => {
        await lookup(publicKeys.kid!);
        httpGet.mockResolvedValue(keysResponse([secondKey]));

        now += TTL - 1;
        await expect(lookup(publicKeys.kid!)).resolves.toBeDefined();
        expect(keyFetches()).toBe(1);

        now += 1;
        await expect(lookup(publicKeys.kid!)).rejects.toThrow('failed to fetch matching key');
        expect(keyFetches()).toBe(2);
      });

      it('should find a new key after the TTL even right after a failed unknown kid lookup', async () => {
        await lookup(publicKeys.kid!);
        httpGet.mockResolvedValue(keysResponse([publicKeys, secondKey]));

        now += TTL;
        await expect(lookup(secondKey.kid!)).resolves.toBeDefined();
        expect(keyFetches()).toBe(2);
      });

      it('should refetch an unknown kid at most once per cooldown', async () => {
        await lookup(publicKeys.kid!);
        expect(keyFetches()).toBe(1);

        now += COOLDOWN - 1;
        await expect(lookup('unknown-a')).rejects.toThrow('failed to fetch matching key');
        await expect(lookup('unknown-b')).rejects.toThrow('failed to fetch matching key');
        expect(keyFetches()).toBe(1);

        now += 1;
        await expect(lookup('unknown-a')).rejects.toThrow('failed to fetch matching key');
        expect(keyFetches()).toBe(2);
        await expect(lookup('unknown-b')).rejects.toThrow('failed to fetch matching key');
        expect(keyFetches()).toBe(2);
      });

      it('should retry an unknown kid right after a failed fetch', async () => {
        httpGet.mockRejectedValueOnce(new Error('network down'));
        await expect(lookup(publicKeys.kid!)).rejects.toThrow('failed to fetch matching key');
        await expect(lookup(publicKeys.kid!)).resolves.toBeDefined();
        expect(keyFetches()).toBe(2);

        now += COOLDOWN;
        httpGet.mockRejectedValueOnce(new Error('network down'));
        await expect(lookup(secondKey.kid!)).rejects.toThrow('failed to fetch matching key');
        httpGet.mockResolvedValue(keysResponse([publicKeys, secondKey]));
        await expect(lookup(secondKey.kid!)).resolves.toBeDefined();
        expect(keyFetches()).toBe(4);
      });

      it('should not resolve inherited object members as keys', async () => {
        await expect(lookup('__proto__')).rejects.toThrow('failed to fetch matching key');
        await expect(lookup('constructor')).rejects.toThrow('failed to fetch matching key');
      });

      it('should share one fetch between concurrent lookups', async () => {
        const results = await Promise.allSettled([
          lookup('unknown-a'),
          lookup('unknown-b'),
          lookup(publicKeys.kid!),
        ]);

        expect(results.map((r) => r.status)).toEqual(['rejected', 'rejected', 'fulfilled']);
        expect(keyFetches()).toBe(1);
      });

      it.each([
        ['a network error', () => httpGet.mockRejectedValue(new Error('network down'))],
        [
          'a non-2xx response',
          () => httpGet.mockResolvedValue({ ok: false, status: 503, json: () => ({}) } as Response),
        ],
        [
          'a malformed body',
          () =>
            httpGet.mockResolvedValue({ ok: true, json: () => Promise.resolve({}) } as Response),
        ],
        ['an empty key list', () => httpGet.mockResolvedValue(keysResponse([]))],
      ])('should keep the cached keys when a refresh fails with %s', async (_, failFetch) => {
        logger.warn.mockClear();
        await lookup(publicKeys.kid!);
        failFetch();

        now += TTL;
        await expect(lookup(publicKeys.kid!)).resolves.toBeDefined();
        expect(keyFetches()).toBe(2);
        expect(logger.warn).toHaveBeenCalledWith('Failed to fetch public keys', expect.any(Error));
        // a failed refresh is not retried for cached keys within the cooldown
        now += COOLDOWN - 1;
        await expect(lookup(publicKeys.kid!)).resolves.toBeDefined();
        expect(keyFetches()).toBe(2);

        now += 1;
        httpGet.mockResolvedValue(keysResponse([secondKey]));
        await expect(lookup(publicKeys.kid!)).rejects.toThrow('failed to fetch matching key');
        expect(keyFetches()).toBe(3);
      });

      it('should stop using cached keys an hour after the last successful fetch', async () => {
        await lookup(publicKeys.kid!);
        httpGet.mockRejectedValue(new Error('network down'));

        now += 60 * 60 * 1000 - 1;
        await expect(lookup(publicKeys.kid!)).resolves.toBeDefined();

        now += 1;
        await expect(lookup(publicKeys.kid!)).rejects.toThrow('failed to fetch matching key');
      });

      it('should space fetch attempts 30 seconds apart once cached keys expire', async () => {
        await lookup(publicKeys.kid!);
        httpGet.mockRejectedValue(new Error('network down'));

        now += 60 * 60 * 1000;
        await expect(lookup(publicKeys.kid!)).rejects.toThrow('failed to fetch matching key');
        expect(keyFetches()).toBe(2);

        now += COOLDOWN - 1;
        await expect(lookup(publicKeys.kid!)).rejects.toThrow('failed to fetch matching key');
        await expect(lookup('unknown-a')).rejects.toThrow('failed to fetch matching key');
        expect(keyFetches()).toBe(2);

        now += 1;
        await expect(lookup(publicKeys.kid!)).rejects.toThrow('failed to fetch matching key');
        expect(keyFetches()).toBe(3);

        httpGet.mockResolvedValue(keysResponse([publicKeys]));
        now += COOLDOWN;
        await expect(lookup(publicKeys.kid!)).resolves.toBeDefined();
        expect(keyFetches()).toBe(4);
      });
    });
  });

  describe('validateSession', () => {
    it('should throw an error when session token is empty', async () => {
      await expect(sdk.validateSession('')).rejects.toThrow(
        'session token is required for validation',
      );
    });
    it('should return the token when session token is valid', async () => {
      await expect(sdk.validateSession(validToken)).resolves.toMatchObject({
        token: { exp: 1981398111, iss: 'project-id' },
      });
    });
    it('should throw an error when session token expired', async () => {
      await expect(sdk.validateSession(expiredToken)).rejects.toThrow('session validation failed');
    });
    it('should accept only session tokens', async () => {
      const { privateKey, publicKey } = await generateKeyPair('ES384');
      const jwk = await exportJWK(publicKey);
      const kid = 'token-kind-key';
      const keySdk = createSdk({ projectId: 'project-id' });
      jest.spyOn(keySdk.httpClient, 'get').mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ keys: [{ ...jwk, alg: 'ES384', kid, use: 'sig' }] }),
      } as Response);
      const mint = (claims: Record<string, unknown>) =>
        new SignJWT(claims)
          .setProtectedHeader({ alg: 'ES384', kid })
          .setIssuedAt()
          .setIssuer('project-id')
          .setExpirationTime(1981398111)
          .sign(privateKey);

      await expect(keySdk.validateSession(await mint({ drn: 'DS' }))).resolves.toBeTruthy();
      await expect(
        keySdk.validateSession(await mint({ token_type: 'access_token' })),
      ).resolves.toBeTruthy();
      await expect(keySdk.validateSession(await mint({ token_type: 'id_token' }))).rejects.toThrow(
        'token is not a session token',
      );
      await expect(keySdk.validateSession(await mint({ drn: 'DSR' }))).rejects.toThrow(
        'token is not a session token',
      );
      await expect(keySdk.validateSession(await mint({ dtd: 'device' }))).rejects.toThrow(
        'token is not a session token',
      );
      await expect(keySdk.validateSession(await mint({ dfp: 'fingerprint' }))).rejects.toThrow(
        'token is not a session token',
      );
      await expect(keySdk.validateSession(await mint({}))).rejects.toThrow(
        'token is not a session token',
      );
    });
  });

  describe('refreshSession', () => {
    it('should throw an error when refresh token is empty', async () => {
      await expect(sdk.refreshSession('')).rejects.toThrow(
        'refresh token is required to refresh a session',
      );
    });
    it('should throw an error when refresh token expired', async () => {
      await expect(sdk.refreshSession(expiredToken)).rejects.toThrow(
        'refresh token validation failed',
      );
    });
    it('should refresh session token when refresh token is valid', async () => {
      const spyRefresh = jest.spyOn(sdk, 'refresh').mockResolvedValueOnce({
        ok: true,
        data: { sessionJwt: validToken },
      } as SdkResponse<JWTResponse>);

      const res = await sdk.refreshSession(validToken);
      expect(res.jwt).toBe(validToken);
      expect(res.refreshJwt).toBeFalsy();
      expect(spyRefresh).toHaveBeenCalledWith(validToken);
    });
    it('should return refresh jwt when refresh call returns it', async () => {
      const spyRefresh = jest.spyOn(sdk, 'refresh').mockResolvedValueOnce({
        ok: true,
        data: { sessionJwt: validToken, refreshJwt: 'refresh-jwt' },
      } as SdkResponse<JWTResponse>);

      const res = await sdk.refreshSession(validToken);
      expect(res.jwt).toBe(validToken);
      expect(res.refreshJwt).toBe('refresh-jwt');
      expect(res.cookies).toStrictEqual([]);
      expect(spyRefresh).toHaveBeenCalledWith(validToken);
    });
    it('should return only cookies when refresh call returns it', async () => {
      const expectedCookies = [
        `${sessionTokenCookieName}=${validToken}; Domain=; Max-Age=; Path=/; HttpOnly; SameSite=Strict`,
        `${refreshTokenCookieName}=${validToken}; Domain=; Max-Age=; Path=/; HttpOnly; SameSite=Strict`,
      ];
      const spyRefresh = jest.spyOn(sdk, 'refresh').mockResolvedValueOnce({
        ok: true,
        data: { sessionJwt: '', refreshJwt: null, cookies: expectedCookies },
      } as unknown as SdkResponse<JWTResponse>);

      const res = await sdk.refreshSession(validToken);
      expect(res.jwt).toBe(validToken);
      expect(res.cookies).toBe(expectedCookies);
      expect(spyRefresh).toHaveBeenCalledWith(validToken);
    });
    it('should return refrehs in cookie when refresh call returns it', async () => {
      const expectedCookies = [
        `${refreshTokenCookieName}=${validToken}; Domain=; Max-Age=; Path=/; HttpOnly; SameSite=Strict`,
      ];
      const spyRefresh = jest.spyOn(sdk, 'refresh').mockResolvedValueOnce({
        ok: true,
        data: { sessionJwt: validToken, refreshJwt: null, cookies: expectedCookies },
      } as unknown as SdkResponse<JWTResponse>);

      const res = await sdk.refreshSession(validToken);
      expect(res.jwt).toBe(validToken);
      expect(res.cookies).toBe(expectedCookies);
      expect(spyRefresh).toHaveBeenCalledWith(validToken);
    });
    it('should fail when refresh returns an error', async () => {
      const spyRefresh = jest.spyOn(sdk, 'refresh').mockResolvedValueOnce({
        ok: false,
        error: { errorMessage: 'something went wrong' },
      } as unknown as SdkResponse<JWTResponse>);

      await expect(sdk.refreshSession(validToken)).rejects.toThrow(
        'refresh token validation failed',
      );
      expect(spyRefresh).toHaveBeenCalledWith(validToken);
    });
    it('should fail when receiving unexpected empty response', async () => {
      const spyRefresh = jest.spyOn(sdk, 'refresh').mockResolvedValueOnce({
        ok: true,
      } as SdkResponse<JWTResponse>);

      await expect(sdk.refreshSession(validToken)).rejects.toThrow(
        'refresh token validation failed',
      );
      expect(spyRefresh).toHaveBeenCalledWith(validToken);
    });
  });

  describe('refresh', () => {
    it('should call coreSdk.refresh with the correct arguments', async () => {
      jest.resetModules();
      const refresh = jest.fn();
      jest.doMock('@descope/core-js-sdk', () => {
        const actual = jest.requireActual('@descope/core-js-sdk');
        return {
          ...actual,
          __esModule: true,
          wrapWith: (sdkInstance: object) => sdkInstance,
          default: (...args: any[]) => ({ ...actual.default(...args), refresh }),
        };
      });

      const createNodeSdk = require('.').default; // eslint-disable-line
      const sdkInstance = createNodeSdk({ projectId: 'project-id' });

      const token = 'test-token';
      const externalToken = 'external-token';
      await sdkInstance.refresh(token, externalToken);

      expect(refresh).toHaveBeenCalledWith(token, undefined, externalToken);
    });
  });

  describe('validateAndRefreshSession', () => {
    it('should throw an error when both session or refresh tokens are empty', async () => {
      await expect(sdk.validateAndRefreshSession('', '')).rejects.toThrow(
        'both session and refresh tokens are empty',
      );
    });
    it('should throw an error when both refresh & session tokens expired', async () => {
      await expect(sdk.validateAndRefreshSession(expiredToken, expiredToken)).rejects.toThrow(
        'refresh token validation failed',
      );
    });
    it('should refresh session token when it expired and refresh token is valid', async () => {
      const spyRefresh = jest.spyOn(sdk, 'refresh').mockResolvedValueOnce({
        ok: true,
        data: { sessionJwt: validToken },
      } as SdkResponse<JWTResponse>);

      await expect(sdk.validateAndRefreshSession(expiredToken, validToken)).resolves.toHaveProperty(
        'jwt',
        validToken,
      );
      expect(spyRefresh).toHaveBeenCalledWith(validToken);
    });
    it('should not accept a non-session token as the session', async () => {
      const spyRefresh = jest.spyOn(sdk, 'refresh').mockResolvedValueOnce({
        ok: true,
        data: { sessionJwt: validToken },
      } as SdkResponse<JWTResponse>);
      await expect(
        sdk.validateAndRefreshSession(refreshKindToken, refreshKindToken),
      ).resolves.toHaveProperty('jwt', validToken);
      expect(spyRefresh).toHaveBeenCalledWith(refreshKindToken);
      await expect(sdk.validateAndRefreshSession(deviceToken, '')).rejects.toThrow(
        'refresh token is required to refresh a session',
      );
    });
    it('should refresh session token when it not given and refresh token is valid', async () => {
      const spyRefresh = jest.spyOn(sdk, 'refresh').mockResolvedValueOnce({
        ok: true,
        data: { sessionJwt: validToken },
      } as SdkResponse<JWTResponse>);
      const res = await sdk.validateAndRefreshSession('', validToken);
      expect(res.jwt).toBe(validToken);
      expect(res.refreshJwt).toBeFalsy();
      expect(spyRefresh).toHaveBeenCalledWith(validToken);
    });
    it('should refresh session and return refresh jwt when refresh call returns it', async () => {
      const spyRefresh = jest.spyOn(sdk, 'refresh').mockResolvedValueOnce({
        ok: true,
        data: { sessionJwt: validToken, refreshJwt: 'refresh-jwt' },
      } as SdkResponse<JWTResponse>);
      const res = await sdk.validateAndRefreshSession('', validToken);
      expect(res.jwt).toBe(validToken);
      expect(res.refreshJwt).toBe('refresh-jwt');
      expect(spyRefresh).toHaveBeenCalledWith(validToken);
    });
    it('should return the session token when it is valid', async () => {
      const spyRefresh = jest.spyOn(sdk, 'refresh');

      await expect(sdk.validateAndRefreshSession(validToken, validToken)).resolves.toHaveProperty(
        'jwt',
        validToken,
      );
      expect(spyRefresh).not.toHaveBeenCalled();

      // Even without a refresh token
      await expect(sdk.validateAndRefreshSession(validToken, '')).resolves.toHaveProperty(
        'jwt',
        validToken,
      );
      expect(spyRefresh).not.toHaveBeenCalled();
    });
  });

  describe('exchangeAccessKey', () => {
    it('should fail when the server call throws', async () => {
      const spyExchange = jest.spyOn(sdk.accessKey, 'exchange').mockRejectedValueOnce('error');
      await expect(sdk.exchangeAccessKey('key')).rejects.toThrow('could not exchange access key');
      expect(spyExchange).toHaveBeenCalledWith('key', undefined);
    });
    it('should fail when getting an unexpected response from the server', async () => {
      const spyExchange = jest
        .spyOn(sdk.accessKey, 'exchange')
        .mockResolvedValueOnce({ ok: true, data: {} } as SdkResponse<ExchangeAccessKeyResponse>);
      await expect(sdk.exchangeAccessKey('key')).rejects.toThrow('could not exchange access key');
      expect(spyExchange).toHaveBeenCalledWith('key', undefined);
    });
    it('should fail when getting an error response from the server', async () => {
      const spyExchange = jest.spyOn(sdk.accessKey, 'exchange').mockResolvedValueOnce({
        ok: false,
        error: {
          errorMessage: 'error-1',
        },
      } as SdkResponse<ExchangeAccessKeyResponse>);
      await expect(sdk.exchangeAccessKey('key')).rejects.toThrow(
        'could not exchange access key - error-1',
      );
      expect(spyExchange).toHaveBeenCalledWith('key', undefined);
    });
    it('should fail when the session token the server returns is invalid', async () => {
      const spyExchange = jest.spyOn(sdk.accessKey, 'exchange').mockResolvedValueOnce({
        ok: true,
        data: { sessionJwt: expiredToken },
      } as SdkResponse<ExchangeAccessKeyResponse>);
      await expect(sdk.exchangeAccessKey('key')).rejects.toThrow('could not exchange access key');
      expect(spyExchange).toHaveBeenCalledWith('key', undefined);
    });
    it('should return the same session token it got from the server', async () => {
      const spyExchange = jest.spyOn(sdk.accessKey, 'exchange').mockResolvedValueOnce({
        ok: true,
        data: { sessionJwt: validToken },
      } as SdkResponse<ExchangeAccessKeyResponse>);
      const expected: AuthenticationInfo = {
        jwt: validToken,
        token: { exp: 1981398111, iss: 'project-id' },
      };
      const loginOptions = { customClaims: { k1: 'v1' } };
      await expect(sdk.exchangeAccessKey('key', loginOptions)).resolves.toMatchObject(expected);
      expect(spyExchange).toHaveBeenCalledWith('key', loginOptions);
    });

    it('should pass the resource login option to the exchange', async () => {
      const spyExchange = jest.spyOn(sdk.accessKey, 'exchange').mockResolvedValueOnce({
        ok: true,
        data: { sessionJwt: validToken },
      } as SdkResponse<ExchangeAccessKeyResponse>);
      const loginOptions = { selectedTenant: 't1', resource: 'https://api.example.com' };
      await expect(sdk.exchangeAccessKey('key', loginOptions)).resolves.toHaveProperty(
        'jwt',
        validToken,
      );
      expect(spyExchange).toHaveBeenCalledWith('key', loginOptions);
    });

    it('should accept a resource-bound key token whose aud is the resource URIs', async () => {
      const spyExchange = jest.spyOn(sdk.accessKey, 'exchange').mockResolvedValueOnce({
        ok: true,
        data: { sessionJwt: tokenAudResource },
      } as SdkResponse<ExchangeAccessKeyResponse>);
      const loginOptions = { resource: 'https://api.example.com' };
      const authInfo = await sdk.exchangeAccessKey('key', loginOptions);
      expect(authInfo.jwt).toBe(tokenAudResource);
      expect(authInfo.token.aud).toEqual(['https://api.example.com', 'https://api2.example.com']);
      expect(spyExchange).toHaveBeenCalledWith('key', loginOptions);
    });

    it('should validate a resource-bound key token against an explicit audience', async () => {
      const exchangeResp = {
        ok: true,
        data: { sessionJwt: tokenAudResource },
      } as SdkResponse<ExchangeAccessKeyResponse>;
      jest
        .spyOn(sdk.accessKey, 'exchange')
        .mockResolvedValueOnce(exchangeResp)
        .mockResolvedValueOnce(exchangeResp);
      await expect(
        sdk.exchangeAccessKey(
          'key',
          { resource: 'https://api.example.com' },
          { audience: 'https://api.example.com' },
        ),
      ).resolves.toHaveProperty('jwt', tokenAudResource);
      await expect(
        sdk.exchangeAccessKey('key', undefined, { audience: 'https://other.example.com' }),
      ).rejects.toThrow('could not exchange access key - failed to validate jwt');
    });

    it('should enforce audience on exchangeAccessKey when provided (match)', async () => {
      const spyExchange = jest.spyOn(sdk.accessKey, 'exchange').mockResolvedValueOnce({
        ok: true,
        data: { sessionJwt: tokenAudA },
      } as SdkResponse<ExchangeAccessKeyResponse>);
      await expect(
        sdk.exchangeAccessKey('key', undefined, { audience: 'aud-a' }),
      ).resolves.toHaveProperty('jwt', tokenAudA);
      expect(spyExchange).toHaveBeenCalledWith('key', undefined);
    });

    it('should fail exchangeAccessKey when audience mismatches', async () => {
      const spyExchange = jest.spyOn(sdk.accessKey, 'exchange').mockResolvedValueOnce({
        ok: true,
        data: { sessionJwt: tokenAudB },
      } as SdkResponse<ExchangeAccessKeyResponse>);
      await expect(sdk.exchangeAccessKey('key', undefined, { audience: 'aud-a' })).rejects.toThrow(
        'could not exchange access key - failed to validate jwt',
      );
      expect(spyExchange).toHaveBeenCalledWith('key', undefined);
    });
  });

  describe('validatePermissionsRoles', () => {
    it('should always succeed with empty requirements', () => {
      expect(sdk.validatePermissions(permAuthInfo, [])).toStrictEqual(true);
      expect(sdk.validateTenantPermissions(permTenantAuthInfo, 'kuku', [])).toStrictEqual(true);
      expect(sdk.validateRoles(permAuthInfo, [])).toStrictEqual(true);
      expect(sdk.validateTenantRoles(permTenantAuthInfo, 'kuku', [])).toStrictEqual(true);
    });
    it('should succeed when requirements are met', () => {
      expect(sdk.validatePermissions(permAuthInfo, ['foo'])).toStrictEqual(true);
      expect(
        sdk.validateTenantPermissions(permTenantAuthInfo, 'kuku', ['foo', 'bar']),
      ).toStrictEqual(true);
      expect(sdk.validateRoles(permAuthInfo, ['abc'])).toStrictEqual(true);
      expect(sdk.validateTenantRoles(permTenantAuthInfo, 'kuku', ['abc', 'xyz'])).toStrictEqual(
        true,
      );
      expect(sdk.validateTenantRoles(permTenantAuthInfo, 't1', [])).toStrictEqual(true);
      expect(sdk.validateTenantPermissions(permTenantAuthInfo, 't1', [])).toStrictEqual(true);
    });
    it('should fail when wrong function is used', () => {
      expect(sdk.validatePermissions(permTenantAuthInfo, ['foo'])).toStrictEqual(false);
      expect(sdk.validateTenantPermissions(permAuthInfo, 'kuku', ['foo'])).toStrictEqual(false);
      expect(sdk.validateRoles(permTenantAuthInfo, ['abc'])).toStrictEqual(false);
      expect(sdk.validateTenantRoles(permAuthInfo, 'kuku', ['abc'])).toStrictEqual(false);
    });
    it('should fail when requirements are not met', () => {
      expect(sdk.validatePermissions(permAuthInfo, ['foo', 'bar', 'qux'])).toStrictEqual(false);
      expect(
        sdk.validateTenantPermissions(permTenantAuthInfo, 'kuku', ['foo', 'bar', 'qux']),
      ).toStrictEqual(false);
      expect(sdk.validateRoles(permAuthInfo, ['abc', 'xyz', 'tuv'])).toStrictEqual(false);
      expect(
        sdk.validateTenantRoles(permTenantAuthInfo, 'kuku', ['abc', 'xyz', 'tuv']),
      ).toStrictEqual(false);
      expect(sdk.validateTenantRoles(permTenantAuthInfo, 't2', [])).toStrictEqual(false);
      expect(sdk.validateTenantPermissions(permTenantAuthInfo, 't2', [])).toStrictEqual(false);
    });
    it.each(['__proto__', 'constructor', 'toString', 'hasOwnProperty'])(
      'should not match inherited property %s as a tenant',
      (tenant) => {
        [[], ['foo']].forEach((items) => {
          expect(sdk.validateTenantPermissions(permTenantAuthInfo, tenant, items)).toStrictEqual(
            false,
          );
          expect(sdk.validateTenantRoles(permTenantAuthInfo, tenant, items)).toStrictEqual(false);
          expect(sdk.getMatchedTenantPermissions(permTenantAuthInfo, tenant, items)).toStrictEqual(
            [],
          );
          expect(sdk.getMatchedTenantRoles(permTenantAuthInfo, tenant, items)).toStrictEqual([]);
        });
      },
    );
  });

  describe('getMatchedPermissionsRoles', () => {
    it('should always succeed with empty requirements', () => {
      expect(sdk.getMatchedPermissions(permAuthInfo, [])).toStrictEqual([]);
      expect(sdk.getMatchedTenantPermissions(permTenantAuthInfo, 'kuku', [])).toStrictEqual([]);
      expect(sdk.getMatchedRoles(permAuthInfo, [])).toStrictEqual([]);
      expect(sdk.getMatchedTenantPermissions(permTenantAuthInfo, 'kuku', [])).toStrictEqual([]);
    });
    it('should return the matched permissions or roles', () => {
      // all permissions matched
      expect(sdk.getMatchedPermissions(permAuthInfo, ['foo'])).toStrictEqual(['foo']);
      // some permissions are matched
      expect(
        sdk.getMatchedTenantPermissions(permTenantAuthInfo, 'kuku', ['foo', 'bar', 'qux']),
      ).toStrictEqual(['foo', 'bar']);
      // all roles matched
      expect(sdk.getMatchedRoles(permAuthInfo, ['abc'])).toStrictEqual(['abc']);
      // some roles are matched
      expect(
        sdk.getMatchedTenantRoles(permTenantAuthInfo, 'kuku', ['abc', 'xyz', 'tuv']),
      ).toStrictEqual(['abc', 'xyz']);
    });

    it('should return empty list when there are no matched permissions or roles', () => {
      // no permissions matched
      expect(sdk.getMatchedPermissions(permAuthInfo, ['qux'])).toStrictEqual([]);
      expect(
        sdk.getMatchedTenantPermissions(permTenantAuthInfo, 'kuku', ['qux', 'zuk']),
      ).toStrictEqual([]);
      // no roles matched
      expect(sdk.getMatchedRoles(permAuthInfo, ['tuv'])).toStrictEqual([]);
      // some roles are matched
      expect(sdk.getMatchedTenantRoles(permTenantAuthInfo, 'kuku', ['tuv', 'rum'])).toStrictEqual(
        [],
      );
    });
  });

  describe('selectTenant', () => {
    const mockPost = () =>
      jest.spyOn(sdk.httpClient, 'post').mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ sessionJwt: 'sessionJwt', refreshJwt: 'refreshJwt' }),
        clone() {
          return this;
        },
      } as Response);

    it('should send only the tenant when no options are given', async () => {
      const spy = mockPost();
      await sdk.selectTenant('t1', 'refresh');
      expect(spy).toHaveBeenCalledWith(
        '/v1/auth/tenant/select',
        { tenant: 't1' },
        { token: 'refresh' },
      );
    });

    it('should send the SSO application ID when given', async () => {
      const spy = mockPost();
      const resp = await sdk.selectTenant('t1', 'refresh', { ssoAppId: 'app1' });
      expect(spy).toHaveBeenCalledWith(
        '/v1/auth/tenant/select',
        { tenant: 't1', ssoAppId: 'app1' },
        { token: 'refresh' },
      );
      expect(resp.ok).toBe(true);
      expect(resp.data).toEqual(
        expect.objectContaining({
          sessionJwt: 'sessionJwt',
          cookies: [
            `${refreshTokenCookieName}=refreshJwt; Domain=; Max-Age=; Path=/; HttpOnly; Secure; SameSite=Strict`,
          ],
        }),
      );
    });
  });

  describe('loginOptions', () => {
    it('should send the SSO application ID in the sign-in login options', async () => {
      const spy = jest.spyOn(sdk.httpClient, 'post').mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ maskedEmail: 'a***@b.com' }),
        clone() {
          return this;
        },
      } as Response);
      const loginOptions: LoginOptions = { ssoAppId: 'app1' };
      await sdk.otp.signIn.email('loginId', loginOptions);
      expect(spy).toHaveBeenCalledWith(
        '/v1/auth/otp/signin/email',
        { loginId: 'loginId', loginOptions: { ssoAppId: 'app1' } },
        { token: undefined },
      );
    });
  });

  describe('withCookies', () => {
    describe('when no cookie', () => {
      const paths = [
        ...generatePathFromKeys(sdk, 'otp.verify'),
        'notp.waitForSession',
        ...generatePathFromKeys(sdk, 'enchantedLink.signUp'),
        ...generatePathFromKeys(sdk, 'enchantedLink.signIn'),
        'enchantedLink.waitForSession',
        'magicLink.verify',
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
      ];

      it.each(paths)('should generate cookie from body jwt for %s', async (path) => {
        const data = { sessionJwt: 'sessionJwt', refreshJwt: 'refreshJwt' };
        jest.spyOn(sdk.httpClient, 'post').mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(data),
          clone() {
            return this;
          },
        } as Response);
        jest.spyOn(sdk.httpClient, 'get').mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(data),
          clone() {
            return this;
          },
        } as Response);

        await expect(get(sdk, path)('1', '2', '3')).resolves.toEqual(
          expect.objectContaining({
            data: {
              ...data,
              cookies: [
                `${refreshTokenCookieName}=${data.refreshJwt}; Domain=; Max-Age=; Path=/; HttpOnly; Secure; SameSite=Strict`,
              ],
            },
          }),
        );
      });

      it.each(paths)('should generate jwt from cookie for %s', async (path) => {
        const data = { sessionJwt: 'sessionJwt' };
        const cookie = `${refreshTokenCookieName}=refreshJwt; Domain=; Max-Age=; Path=/; HttpOnly; SameSite=Strict`;
        jest.spyOn(sdk.httpClient, 'post').mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(data),
          headers: new Headers({ 'set-cookie': cookie }),
          clone() {
            return this;
          },
        } as Response);

        await expect(get(sdk, path)('1', '2', '3')).resolves.toEqual(
          expect.objectContaining({
            data: {
              refreshJwt: 'refreshJwt',
              sessionJwt: 'sessionJwt',
              cookies: [cookie],
            },
          }),
        );
      });

      it('should keep multiple Set-Cookie headers as separate cookies', async () => {
        const data = { sessionJwt: 'sessionJwt' };
        const sessionCookie =
          'DS=sessionJwt; Path=/; Expires=Wed, 21 Oct 2026 07:28:00 GMT; HttpOnly';
        const refreshCookie = `${refreshTokenCookieName}=refreshJwt; Path=/; Expires=Wed, 21 Oct 2026 07:28:00 GMT; HttpOnly`;
        const headers = new Headers();
        headers.append('set-cookie', sessionCookie);
        headers.append('set-cookie', refreshCookie);
        jest.spyOn(sdk.httpClient, 'post').mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(data),
          headers,
          clone() {
            return this;
          },
        } as Response);

        await expect(get(sdk, 'password.signIn')('1', '2')).resolves.toEqual(
          expect.objectContaining({
            data: {
              refreshJwt: 'refreshJwt',
              sessionJwt: 'sessionJwt',
              cookies: [sessionCookie, refreshCookie],
            },
          }),
        );
      });
    });
  });

  describe('hooks', () => {
    it('should add descope headers to request', async () => {
      jest.resetModules();
      const createCoreJs = jest.fn();
      const createHttpClient = jest.fn();
      jest.doMock('@descope/core-js-sdk', () => ({
        __esModule: true,
        default: createCoreJs,
        createHttpClient,
        wrapWith: (sdkInstance: object) => sdkInstance,
        addHooksToConfig: (config, hooks) => {
          // eslint-disable-next-line no-param-reassign
          config.hooks = hooks;
          return config;
        },
      }));
      const createNodeSdk = require('.').default; // eslint-disable-line

      createNodeSdk({
        projectId: 'project-id',
        logger,
        baseHeaders: { test: '123' },
      });

      expect(createCoreJs).toHaveBeenCalledWith(
        expect.objectContaining({
          baseHeaders: {
            test: '123',
            'x-descope-sdk-name': 'nodejs',
            'x-descope-sdk-node-version': process?.versions?.node || '',
            'x-descope-sdk-version': 'one.two.three',
          },
        }),
      );
    });

    it('should add auth management key to request when there is no token', async () => {
      jest.resetModules();
      const createCoreJs = jest.fn();
      const createHttpClient = jest.fn();

      jest.doMock('@descope/core-js-sdk', () => ({
        __esModule: true,
        default: createCoreJs,
        createHttpClient,
        wrapWith: (sdkInstance: object) => sdkInstance,
        addHooksToConfig: (config, hooks) => {
          // eslint-disable-next-line no-param-reassign
          config.hooks = hooks;
          return config;
        },
      }));
      const createNodeSdk = require('.').default; // eslint-disable-line

      createNodeSdk({
        projectId: 'project-id',
        authManagementKey: 'auth-management-key-123',
      });

      expect(createCoreJs).toHaveBeenCalledWith(
        expect.objectContaining({
          hooks: expect.objectContaining({
            beforeRequest: expect.any(Array),
          }),
        }),
      );

      // Get the hooks that were passed
      const config = createCoreJs.mock.calls[0][0];
      const beforeRequestHooks = config.hooks.beforeRequest;

      // Test the first hook (our auth management key hook)
      const requestConfig = { url: 'test' };
      const result = beforeRequestHooks[0](requestConfig);

      expect(result.token).toBe('auth-management-key-123');
    });
    it('should add auth management key to request when there is token', async () => {
      jest.resetModules();
      const createCoreJs = jest.fn();
      const createHttpClient = jest.fn();

      jest.doMock('@descope/core-js-sdk', () => ({
        __esModule: true,
        default: createCoreJs,
        createHttpClient,
        wrapWith: (sdkInstance: object) => sdkInstance,
        addHooksToConfig: (config, hooks) => {
          // eslint-disable-next-line no-param-reassign
          config.hooks = hooks;
          return config;
        },
      }));
      const createNodeSdk = require('.').default; // eslint-disable-line

      createNodeSdk({
        projectId: 'project-id',
        authManagementKey: 'auth-management-key-123',
      });

      // Get the hooks that were passed
      const config = createCoreJs.mock.calls[0][0];
      const beforeRequestHooks = config.hooks.beforeRequest;

      // Test the first hook with existing token
      const requestConfig = { url: 'test', token: 'existing-token' };
      const result = beforeRequestHooks[0](requestConfig);

      expect(result.token).toBe('existing-token:auth-management-key-123');
    });
    it('should merge before request hooks if they are defined', async () => {
      jest.resetModules();
      const createCoreJs = jest.fn();
      const createHttpClient = jest.fn();
      const existingHook = jest.fn((config) => ({ ...config, customField: 'test' }));

      jest.doMock('@descope/core-js-sdk', () => ({
        __esModule: true,
        default: createCoreJs,
        createHttpClient,
        wrapWith: (sdkInstance: object) => sdkInstance,
        addHooksToConfig: (config, hooks) => {
          // eslint-disable-next-line no-param-reassign
          config.hooks = hooks;
          return config;
        },
      }));
      const createNodeSdk = require('.').default; // eslint-disable-line

      createNodeSdk({
        projectId: 'project-id',
        authManagementKey: 'auth-management-key-123',
        hooks: {
          beforeRequest: [existingHook],
        },
      });

      const config = createCoreJs.mock.calls[0][0];
      const beforeRequestHooks = config.hooks.beforeRequest;

      // Should have 2 hooks: our auth management hook + the existing hook
      expect(beforeRequestHooks).toHaveLength(2);

      // Test that both hooks are executed
      const requestConfig = { url: 'test' };
      const afterFirstHook = beforeRequestHooks[0](requestConfig);
      const afterSecondHook = beforeRequestHooks[1](afterFirstHook);

      expect(afterFirstHook.token).toBe('auth-management-key-123');
      expect(afterSecondHook.customField).toBe('test');
      expect(existingHook).toHaveBeenCalledWith(afterFirstHook);
    });
  });

  describe('license handshake', () => {
    const setupMocks = (licenseGet: jest.Mock) => {
      jest.resetModules();
      const createCoreJs = jest.fn(() => ({}));
      const createHttpClient = jest.fn();

      jest.doMock('@descope/core-js-sdk', () => ({
        __esModule: true,
        default: createCoreJs,
        createHttpClient,
        wrapWith: (sdkInstance: object) => sdkInstance,
        addHooksToConfig: (config, hooks) => {
          // eslint-disable-next-line no-param-reassign
          config.hooks = hooks;
          return config;
        },
      }));
      jest.doMock('./management', () => ({
        __esModule: true,
        default: () => ({}),
      }));
      jest.doMock('./management/license', () => ({
        __esModule: true,
        default: () => ({ get: licenseGet }),
      }));

      return { createCoreJs, createHttpClient };
    };

    const getMgmtBeforeRequest = (createHttpClient: jest.Mock) => {
      const mgmtConfig = createHttpClient.mock.calls[0][0];
      return mgmtConfig.hooks.beforeRequest[0];
    };

    const flushPromises = () =>
      new Promise<void>((resolve) => {
        setImmediate(resolve);
      });

    it('should skip handshake when no management key', () => {
      const licenseGet = jest.fn();
      setupMocks(licenseGet);
      const createNodeSdk = require('.').default; // eslint-disable-line

      createNodeSdk({ projectId: 'project-id' });

      expect(licenseGet).not.toHaveBeenCalled();
    });

    it('should inject x-descope-license header after handshake resolves', async () => {
      const licenseGet = jest.fn().mockResolvedValue({
        ok: true,
        data: { rateLimitTier: 'tier3' },
      });
      const { createHttpClient } = setupMocks(licenseGet);
      const createNodeSdk = require('.').default; // eslint-disable-line

      createNodeSdk({ projectId: 'project-id', managementKey: 'mk' });

      expect(licenseGet).toHaveBeenCalled();
      await flushPromises();

      const beforeRequest = getMgmtBeforeRequest(createHttpClient);
      const result = beforeRequest({ url: 'test' });
      expect(result.headers).toEqual({ 'x-descope-license': 'tier3' });
      expect(result.token).toBe('mk');
    });

    it('should inject x-descope-fga-license header only on FGA and authz requests', async () => {
      const licenseGet = jest.fn().mockResolvedValue({
        ok: true,
        data: { rateLimitTier: 'tier3', fgaLicenseType: 'fga-pro' },
      });
      const { createHttpClient } = setupMocks(licenseGet);
      const createNodeSdk = require('.').default; // eslint-disable-line

      createNodeSdk({ projectId: 'project-id', managementKey: 'mk' });
      await flushPromises();

      const beforeRequest = getMgmtBeforeRequest(createHttpClient);
      expect(beforeRequest({ path: '/v1/mgmt/fga/check' }).headers).toEqual({
        'x-descope-license': 'tier3',
        'x-descope-fga-license': 'fga-pro',
      });
      expect(beforeRequest({ path: '/v1/mgmt/authz/schema/delete' }).headers).toEqual({
        'x-descope-license': 'tier3',
        'x-descope-fga-license': 'fga-pro',
      });
      expect(beforeRequest({ path: '/v1/mgmt/user/create' }).headers).toEqual({
        'x-descope-license': 'tier3',
      });
    });

    it('should not inject x-descope-fga-license header when fgaLicenseType is absent', async () => {
      const licenseGet = jest.fn().mockResolvedValue({
        ok: true,
        data: { rateLimitTier: 'tier3' },
      });
      const { createHttpClient } = setupMocks(licenseGet);
      const createNodeSdk = require('.').default; // eslint-disable-line

      createNodeSdk({ projectId: 'project-id', managementKey: 'mk' });
      await flushPromises();

      const beforeRequest = getMgmtBeforeRequest(createHttpClient);
      expect(beforeRequest({ path: '/v1/mgmt/fga/check' }).headers).toEqual({
        'x-descope-license': 'tier3',
      });
    });

    it('should not inject header before handshake resolves', () => {
      const licenseGet = jest.fn().mockReturnValue(new Promise(() => {}));
      const { createHttpClient } = setupMocks(licenseGet);
      const createNodeSdk = require('.').default; // eslint-disable-line

      createNodeSdk({ projectId: 'project-id', managementKey: 'mk' });

      const beforeRequest = getMgmtBeforeRequest(createHttpClient);
      const result = beforeRequest({ url: 'test' });
      expect(result.headers).toBeUndefined();
      expect(result.token).toBe('mk');
    });

    it('should not inject header when response is not ok', async () => {
      const licenseGet = jest.fn().mockResolvedValue({ ok: false, data: undefined });
      const { createHttpClient } = setupMocks(licenseGet);
      const createNodeSdk = require('.').default; // eslint-disable-line

      createNodeSdk({ projectId: 'project-id', managementKey: 'mk' });
      await flushPromises();

      const beforeRequest = getMgmtBeforeRequest(createHttpClient);
      const result = beforeRequest({ url: 'test' });
      expect(result.headers).toBeUndefined();
    });

    it('should log a warning when handshake rejects', async () => {
      const err = new Error('boom');
      const licenseGet = jest.fn().mockRejectedValue(err);
      const warnLogger = { warn: jest.fn() };
      const { createHttpClient } = setupMocks(licenseGet);
      const createNodeSdk = require('.').default; // eslint-disable-line

      createNodeSdk({
        projectId: 'project-id',
        managementKey: 'mk',
        logger: warnLogger,
      });
      await flushPromises();

      expect(warnLogger.warn).toHaveBeenCalledWith('License handshake failed', err);

      const beforeRequest = getMgmtBeforeRequest(createHttpClient);
      const result = beforeRequest({ url: 'test' });
      expect(result.headers).toBeUndefined();
    });

    it('should not throw when handshake rejects and logger is undefined', async () => {
      const licenseGet = jest.fn().mockRejectedValue(new Error('boom'));
      setupMocks(licenseGet);
      const createNodeSdk = require('.').default; // eslint-disable-line

      expect(() => createNodeSdk({ projectId: 'project-id', managementKey: 'mk' })).not.toThrow();
      await flushPromises();
    });
  });

  describe('public key', () => {
    it('should headers to request', async () => {
      const { publicKey, privateKey } = await generateKeyPair('ES384');
      validToken = await new SignJWT({})
        .setProtectedHeader({ alg: 'ES384', kid: '0ad99869f2d4e57f3f71c68300ba84fa' })
        .setIssuedAt()
        .setIssuer('project-id')
        .setExpirationTime(1981398111)
        .sign(privateKey);

      publicKeys = await exportJWK(publicKey);
      publicKeys.alg = 'ES384';
      publicKeys.kid = '0ad99869f2d4e57f3f71c68300ba84fa';
      publicKeys.use = 'sig';

      const newSdk = createSdk({
        projectId: 'project-id',
        publicKey: JSON.stringify(publicKeys),
      });

      await newSdk.validateJwt(validToken);
      jest
        .spyOn(newSdk.httpClient, 'get')
        .mockResolvedValue({ json: () => Promise.resolve({ keys: [publicKeys] }) } as Response);

      // ensure that /keys is not called
      expect(newSdk.httpClient.get).not.toHaveBeenCalled();
    });
  });

  describe('signing algorithms', () => {
    const [nodeMajor, nodeMinor] = process.versions.node.split('.').map(Number);
    const runtimeSupportsMlDsa = nodeMajor > 24 || (nodeMajor === 24 && nodeMinor >= 7);
    const describeWithMlDsa = runtimeSupportsMlDsa ? describe : describe.skip;
    const unsupportedMlDsaKey: JWK = {
      kty: 'AKP',
      alg: 'ML-DSA-44',
      kid: 'unsupported-ml-dsa-44',
      pub: base64url.encode(new Uint8Array(1312)),
    };
    const keySet: JWK[] = [];
    const tokens: Record<string, string> = {};
    const privateKeys: Record<string, CryptoKey> = {};

    const signToken = (alg: string, kid: string, key: CryptoKey | Uint8Array) =>
      new SignJWT({ drn: 'DS' })
        .setProtectedHeader({ alg, kid })
        .setIssuedAt()
        .setIssuer('project-id')
        .setExpirationTime(1981398111)
        .sign(key);

    const addKey = async (alg: string) => {
      const pair = await generateKeyPair(alg, { extractable: true });
      const jwk = await exportJWK(pair.publicKey);
      keySet.push({ ...jwk, alg, kid: `${alg}-key`, use: 'sig' });
      privateKeys[alg] = pair.privateKey;
      tokens[alg] = await signToken(alg, `${alg}-key`, pair.privateKey);
    };

    const keysResponse = (keys: JWK[]) =>
      ({ ok: true, json: () => Promise.resolve({ keys }) }) as Response;

    const sdkWithKeys = (keys: JWK[]) => {
      const keysSdk = createSdk({ projectId: 'project-id' });
      const httpGet = jest.spyOn(keysSdk.httpClient, 'get').mockResolvedValue(keysResponse(keys));
      return { keysSdk, httpGet };
    };

    const fetchSdk = (
      respond: (url: string) => Response,
      extraConfig: Record<string, unknown> = {},
    ) => {
      jest.resetModules();
      jest.dontMock('@descope/core-js-sdk');
      jest.dontMock('./management');
      jest.dontMock('./management/license');
      const createFreshSdk = require('.').default as typeof createSdk; // eslint-disable-line
      const fetchMock = jest.fn(async (url: string) => respond(url));
      const keysSdk = createFreshSdk({
        projectId: 'project-id',
        fetch: fetchMock as any,
        ...extraConfig,
      });
      return { keysSdk, fetchMock, createFreshSdk };
    };

    const protocolVersionHeaderOnNextRequest = async (
      keysSdk: ReturnType<typeof createSdk>,
      fetchMock: jest.Mock,
    ) => {
      await keysSdk.httpClient.get('v1/probe-header');
      const [, init] = fetchMock.mock.calls.at(-1) as unknown as [string, RequestInit];
      return new Headers(init.headers).get('x-descope-protocol-version');
    };

    const mlDsaImportAttempts = (importKeySpy: jest.SpyInstance) =>
      importKeySpy.mock.calls.filter(([, , algorithm]) =>
        String(algorithm?.name ?? algorithm).startsWith('ML-DSA'),
      ).length;

    const rejectionOf = async (promise: Promise<unknown>) => {
      let error: Error | undefined;
      try {
        await promise;
      } catch (e) {
        error = e;
      }
      return error;
    };

    beforeAll(async () => {
      await addKey('RS256');
      await addKey('ES256');
      await addKey('RS384');
      if (runtimeSupportsMlDsa) await addKey('ML-DSA-44');
    }, 20000);

    afterEach(() => {
      jest.restoreAllMocks();
    });

    it.each(['RS256', 'ES256', 'RS384'])(
      'should validate a %s token from a mixed key set',
      async (alg) => {
        const { keysSdk, httpGet } = sdkWithKeys(keySet);
        const info = await keysSdk.validateJwt(tokens[alg]);
        expect(info.token.drn).toBe('DS');
        expect(httpGet).toHaveBeenCalledWith('v3/keys/project-id');
      },
    );

    it('should reject a token whose kid is not in the key set', async () => {
      const { keysSdk } = sdkWithKeys(keySet);
      const token = await signToken('RS256', 'unknown-kid', privateKeys.RS256);
      const error = await rejectionOf(keysSdk.validateJwt(token));
      expect(error?.message).toBe('failed to fetch matching key');
    });

    it('should reject a token whose alg differs from the key alg', async () => {
      const { keysSdk } = sdkWithKeys(keySet);
      const rs384KeyAsRs256 = await importJWK(await exportJWK(privateKeys.RS384), 'RS256');
      const token = await signToken('RS256', 'RS384-key', rs384KeyAsRs256);
      const error = await rejectionOf(keysSdk.validateJwt(token));
      expect(error?.message).toBe('token alg does not match key alg');
    });

    it('should reject a token with alg none', async () => {
      const { keysSdk } = sdkWithKeys(keySet);
      const encode = (value: object) => base64url.encode(JSON.stringify(value));
      const token = `${encode({ alg: 'none', kid: 'RS256-key' })}.${encode({ drn: 'DS', iss: 'project-id', exp: 1981398111 })}.`;
      const error = await rejectionOf(keysSdk.validateJwt(token));
      expect(error).toBeInstanceOf(Error);
    });

    it('should reject an HS256 token signed with the RSA public key bytes as the secret', async () => {
      const { keysSdk } = sdkWithKeys(keySet);
      const rsaJwk = keySet.find((key) => key.alg === 'RS256');
      const pem = await exportSPKI((await importJWK(rsaJwk, 'RS256')) as CryptoKey);
      const hmacSecrets = [new TextEncoder().encode(pem), base64url.decode(rsaJwk.n)];
      const errors = await Promise.all(
        hmacSecrets.map(async (secret) =>
          rejectionOf(keysSdk.validateJwt(await signToken('HS256', 'RS256-key', secret))),
        ),
      );
      errors.forEach((error) => expect(error?.message).toBe('token alg does not match key alg'));
    });

    const validateAfterKeysTtl = async (token: string, keysSdk: ReturnType<typeof createSdk>) => {
      const realNow = Date.now();
      jest.spyOn(Date, 'now').mockReturnValue(realNow + 11 * 60 * 1000);
      return keysSdk.validateJwt(token);
    };

    it('should keep the cached keys when a refresh returns no importable key', async () => {
      let keysResponseBody: JWK[] = keySet;
      const { keysSdk, fetchMock } = fetchSdk(
        () => new Response(JSON.stringify({ keys: keysResponseBody })),
      );
      await expect(keysSdk.validateJwt(tokens.RS256)).resolves.toBeDefined();
      keysResponseBody = [{ kty: 'AKP', alg: 'ML-DSA-87', kid: 'k', pub: 'AA' }];
      await expect(validateAfterKeysTtl(tokens.RS256, keysSdk)).resolves.toBeDefined();
      expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
        'https://api.descope.com/v3/keys/project-id',
        'https://api.descope.com/v3/keys/project-id',
      ]);
    });

    it('should fall back to the v2 keys route on a v3 404', async () => {
      const { keysSdk, fetchMock } = fetchSdk((url) =>
        url.includes('/v3/')
          ? new Response('{}', { status: 404 })
          : new Response(JSON.stringify({ keys: keySet })),
      );
      await expect(keysSdk.validateJwt(tokens.ES256)).resolves.toBeDefined();
      expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
        'https://api.descope.com/v3/keys/project-id',
        'https://api.descope.com/v2/keys/project-id',
      ]);
    });

    it('should fall back to the v2 keys route when v3 returns a 200 that is not a key set', async () => {
      const { keysSdk, fetchMock } = fetchSdk((url) =>
        url.includes('/v3/')
          ? new Response('<html></html>', { status: 200 })
          : new Response(JSON.stringify({ keys: keySet })),
      );
      await expect(keysSdk.validateJwt(tokens.RS256)).resolves.toBeDefined();
      expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
        'https://api.descope.com/v3/keys/project-id',
        'https://api.descope.com/v2/keys/project-id',
      ]);
    });

    it('should skip ML-DSA keys and omit the protocol version header without ML-DSA support', async () => {
      const importKey = crypto.subtle.importKey.bind(crypto.subtle);
      jest
        .spyOn(crypto.subtle, 'importKey')
        .mockImplementation((format: any, keyData: any, algorithm: any, ...rest: any[]) =>
          String(algorithm?.name ?? algorithm).startsWith('ML-DSA')
            ? Promise.reject(new Error('unsupported algorithm'))
            : (importKey as any)(format, keyData, algorithm, ...rest),
        );
      const classicalKeys = keySet.filter((key) => key.kty !== 'AKP');
      const { keysSdk, fetchMock } = fetchSdk(
        () => new Response(JSON.stringify({ keys: [unsupportedMlDsaKey, ...classicalKeys] })),
      );
      await expect(keysSdk.validateJwt(tokens.RS256)).resolves.toBeDefined();
      await expect(keysSdk.validateJwt(tokens.ES256)).resolves.toBeDefined();
      const [url] = fetchMock.mock.calls[0] as unknown as [string];
      expect(url).toBe('https://api.descope.com/v3/keys/project-id');
      expect(await protocolVersionHeaderOnNextRequest(keysSdk, fetchMock)).toBeNull();
      const error = await rejectionOf(
        keysSdk.getKey({ kid: unsupportedMlDsaKey.kid, alg: 'ML-DSA-44' }),
      );
      expect(error?.message).toBe('failed to fetch matching key');
    });

    it('should not probe ML-DSA support or send the protocol version header when the key set has no AKP key', async () => {
      const importKeySpy = jest.spyOn(crypto.subtle, 'importKey');
      const classicalKeys = keySet.filter((key) => key.kty !== 'AKP');
      const { keysSdk, fetchMock } = fetchSdk(
        () => new Response(JSON.stringify({ keys: classicalKeys })),
      );
      await expect(keysSdk.validateJwt(tokens.RS256)).resolves.toBeDefined();
      expect(mlDsaImportAttempts(importKeySpy)).toBe(0);
      expect(await protocolVersionHeaderOnNextRequest(keysSdk, fetchMock)).toBeNull();
    });

    it('should skip oct keys and reject an HS256 token on their kid', async () => {
      const octKey: JWK = {
        kty: 'oct',
        alg: 'HS256',
        kid: 'oct-key',
        k: base64url.encode(new Uint8Array(32).fill(7)),
      };
      const { keysSdk } = sdkWithKeys([octKey, ...keySet]);
      const token = await signToken('HS256', 'oct-key', base64url.decode(octKey.k));
      const error = await rejectionOf(keysSdk.validateJwt(token));
      expect(error?.message).toBe('failed to fetch matching key');
      await expect(keysSdk.validateJwt(tokens.RS256)).resolves.toBeDefined();
    });

    describeWithMlDsa('with ML-DSA-44 support', () => {
      it('should not fall back to v2 on a v3 server error and keep the cached keys', async () => {
        let v3Status = 200;
        const { keysSdk, fetchMock } = fetchSdk((url) =>
          url.includes('/v3/')
            ? new Response(JSON.stringify({ keys: keySet }), { status: v3Status })
            : new Response(JSON.stringify({ keys: keySet.filter((key) => key.kty !== 'AKP') })),
        );
        await expect(keysSdk.validateJwt(tokens['ML-DSA-44'])).resolves.toBeDefined();
        v3Status = 500;
        await expect(validateAfterKeysTtl(tokens['ML-DSA-44'], keysSdk)).resolves.toBeDefined();
        expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
          'https://api.descope.com/v3/keys/project-id',
          'https://api.descope.com/v3/keys/project-id',
        ]);
      });

      it('should validate an ML-DSA-44 token from a mixed key set', async () => {
        const { keysSdk } = sdkWithKeys(keySet);
        const info = await keysSdk.validateJwt(tokens['ML-DSA-44']);
        expect(info.token.drn).toBe('DS');
      });

      it('should reject an HS256 token signed with the ML-DSA public key bytes', async () => {
        const { keysSdk } = sdkWithKeys(keySet);
        const mlDsaKey = keySet.find((key) => key.alg === 'ML-DSA-44');
        const token = await signToken('HS256', mlDsaKey.kid, base64url.decode(mlDsaKey.pub));
        const error = await rejectionOf(keysSdk.validateJwt(token));
        expect(error?.message).toBe('token alg does not match key alg');
      });

      it('should skip ML-DSA keys other than ML-DSA-44', async () => {
        const pair = await generateKeyPair('ML-DSA-65', { extractable: true });
        const mlDsa65Key = { ...(await exportJWK(pair.publicKey)), kid: 'ml-dsa-65-key' };
        const { keysSdk } = sdkWithKeys([...keySet, mlDsa65Key]);
        const token = await signToken('ML-DSA-65', 'ml-dsa-65-key', pair.privateKey);
        const error = await rejectionOf(keysSdk.validateJwt(token));
        expect(error?.message).toBe('failed to fetch matching key');
        await expect(keysSdk.validateJwt(tokens.RS256)).resolves.toBeDefined();
      });

      it('should send the protocol version header when ML-DSA-44 is supported', async () => {
        const { keysSdk, fetchMock } = fetchSdk(
          () => new Response(JSON.stringify({ keys: keySet })),
        );
        await expect(keysSdk.validateJwt(tokens['ML-DSA-44'])).resolves.toBeDefined();
        const [url] = fetchMock.mock.calls[0] as unknown as [string];
        expect(url).toBe('https://api.descope.com/v3/keys/project-id');
        expect(await protocolVersionHeaderOnNextRequest(keysSdk, fetchMock)).toBe('2');
      });

      it('should stop sending the protocol version header after a refresh drops the ML-DSA-44 key', async () => {
        let keysResponseBody: JWK[] = keySet;
        const { keysSdk, fetchMock } = fetchSdk(
          () => new Response(JSON.stringify({ keys: keysResponseBody })),
        );
        await expect(keysSdk.validateJwt(tokens['ML-DSA-44'])).resolves.toBeDefined();
        expect(await protocolVersionHeaderOnNextRequest(keysSdk, fetchMock)).toBe('2');
        keysResponseBody = keySet.filter((key) => key.kty !== 'AKP');
        await expect(validateAfterKeysTtl(tokens.RS256, keysSdk)).resolves.toBeDefined();
        expect(await protocolVersionHeaderOnNextRequest(keysSdk, fetchMock)).toBeNull();
      });

      it.each(['RS256', 'ML-DSA-44'])(
        'should not send the protocol version header from an instance pinned to a %s key',
        async (alg) => {
          const { keysSdk, fetchMock, createFreshSdk } = fetchSdk(
            () => new Response(JSON.stringify({ keys: keySet })),
          );
          await expect(keysSdk.validateJwt(tokens['ML-DSA-44'])).resolves.toBeDefined();
          const pinnedFetchMock = jest.fn(async () => new Response('{}'));
          const pinnedKey = keySet.find((key) => key.alg === alg);
          const pinnedSdk = createFreshSdk({
            projectId: 'project-id',
            fetch: pinnedFetchMock as any,
            publicKey: JSON.stringify(pinnedKey),
          });
          await expect(pinnedSdk.validateJwt(tokens[alg])).resolves.toBeDefined();
          expect(await protocolVersionHeaderOnNextRequest(keysSdk, fetchMock)).toBe('2');
          expect(await protocolVersionHeaderOnNextRequest(pinnedSdk, pinnedFetchMock)).toBeNull();
        },
      );
    });
  });

  describe('utils', () => {
    it('should get cookie value', () => {
      const cookie =
        'DS=s1.s2.s3; Path=/; Domain=api.descope.com; Expires=Tue, 02 Sep 2025 15:29:32 GMT; Max-Age=3599; HttpOnly; Secure; SameSite=None, DSR=r1.r2.r3; Path=/; Expires=Tue, 02 Sep 2025 15:29:32 GMT; Max-Age=3599; HttpOnly; Secure; SameSite=None, DSTEST=c1; path=/; expires=Tue, 02-Sep-25 14:59:32 GMT; domain=.descope.com; HttpOnly; Secure; SameSite=None';
      expect(getCookieValue(cookie, 'DS')).toBe('s1.s2.s3');
      expect(getCookieValue(cookie, 'DSR')).toBe('r1.r2.r3');
      expect(getCookieValue(cookie, 'DSTEST')).toBe('c1');
      expect(getCookieValue(cookie, 'UNKNOWN')).toBeNull();
    });
  });
});
