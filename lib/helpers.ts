import type { SdkFnWrapper } from '@descope/core-js-sdk';
import { authorizedTenantsClaimName, refreshTokenCookieName } from './constants';
import { AuthenticationInfo } from './types';

/**
 * Generate a cookie string from given parameters
 * @param name name of the cookie
 * @param value value of cookie that must be already encoded
 * @param options any options to put on the cookie like cookieDomain, cookieMaxAge, cookiePath
 * @returns Cookie string with all options on the string
 */
const generateCookie = (name: string, value: string, options?: Record<string, string | number>) =>
  `${name}=${value}; Domain=${options?.cookieDomain || ''}; Max-Age=${
    options?.cookieMaxAge || ''
  }; Path=${options?.cookiePath || '/'}; HttpOnly; Secure; SameSite=Strict`;

// Only the token's own tenant entries count, never inherited Object.prototype members
// (Object.hasOwn requires Node 16.9, engines allows 16.0)
function getTenantClaims(authInfo: AuthenticationInfo, tenant: string) {
  const tenants = authInfo.token[authorizedTenantsClaimName];
  return tenants && Object.prototype.hasOwnProperty.call(tenants, tenant)
    ? tenants[tenant]
    : undefined;
}

/**
 * Get every Set-Cookie header as a separate entry. Headers.get() joins repeated
 * Set-Cookie headers with a comma, which cannot be split reliably (Expires contains commas).
 */
const getSetCookies = (headers?: Headers): string[] => {
  if (!headers) return [];
  // getSetCookie is missing from older TS lib typings and older runtimes
  const { getSetCookie } = headers as Headers & { getSetCookie?: () => string[] };
  if (typeof getSetCookie === 'function') return getSetCookie.call(headers);
  const combined = headers.get('set-cookie');
  return combined ? [combined] : [];
};

/**
 * Parse the cookie string and return the value of the cookie
 * @param cookie the raw cookie string
 * @param name the name of the cookie to get value for
 * @returns the value of the given cookie
 */
export const getCookieValue = (cookie: string | null | undefined, name: string) => {
  const match = cookie?.match(RegExp(`(?:^|[;,]\\s*)${name}=([^;]*)`));
  return match ? match[1] : null;
};

/**
 * True if the JWT claims belong to a session token (not a refresh or any other project-signed token)
 */
export const isSessionToken = (token: Record<string, unknown>): boolean =>
  token.drn === 'DS' || token.token_type === 'access_token';

/**
 * True if the JWT `iss` claim belongs to the configured Descope project.
 * Accepts a plain project ID, a URL whose last path segment is the project ID,
 * or a URL where the project ID is followed by more path segments (e.g. MCP server tokens).
 */
export function issuerMatchesProject(iss: string | undefined, projectId: string): boolean {
  if (iss === projectId) return true;
  if (!iss || !projectId) return false;

  const isSupportedPosition = (segments: string[]) =>
    segments[segments.length - 1] === projectId || segments[segments.length - 2] === projectId;

  try {
    const { pathname } = new URL(iss);
    const segments = pathname.split('/').filter((segment) => segment.length > 0);
    return isSupportedPosition(segments);
  } catch (_error) {
    // If iss is not a valid URL, support slash-separated issuer formats.
    const segments = iss.split('/').filter((segment) => segment.length > 0);
    return isSupportedPosition(segments);
  }
}

/**
 * Add cookie generation to core-js functions.
 * @param fn the function we are wrapping
 * @returns Wrapped function with cookie generation
 */
export const withCookie: SdkFnWrapper<{ refreshJwt?: string; cookies?: string[] }> =
  (fn) =>
  async (...args) => {
    const resp = await fn(...args);

    // istanbul ignore next
    if (!resp.data) {
      return resp;
    }

    // eslint-disable-next-line prefer-const
    let { refreshJwt, ...rest } = resp.data;
    const cookies: string[] = [];

    if (!refreshJwt) {
      const setCookies = getSetCookies(resp.response?.headers);
      if (setCookies.length) {
        refreshJwt = setCookies
          .map((setCookie) => getCookieValue(setCookie, refreshTokenCookieName))
          .find(Boolean);
        cookies.push(...setCookies);
      }
    } else {
      cookies.push(generateCookie(refreshTokenCookieName, refreshJwt, rest));
    }

    return { ...resp, data: { ...resp.data, refreshJwt, cookies } };
  };

/**
 * Get the claim (used for permissions or roles) for a given tenant or top level if tenant is empty
 * @param authInfo The parsed authentication info from the JWT
 * @param claim name of the claim
 * @param tenant tenant to retrieve the claim for
 * @returns the claim for the given tenant or top level if tenant is empty
 */
export function getAuthorizationClaimItems(
  authInfo: AuthenticationInfo,
  claim: string,
  tenant?: string,
): string[] {
  const value = tenant ? getTenantClaims(authInfo, tenant)?.[claim] : authInfo.token[claim];
  return Array.isArray(value) ? value : [];
}

/**
 * Check if the user is associated with the given tenant
 * @param authInfo The parsed authentication info from the JWT
 * @param tenant tenant to check if user is associated with
 * @returns true if user is associated with the tenant
 */
export function isUserAssociatedWithTenant(authInfo: AuthenticationInfo, tenant: string): boolean {
  return !!getTenantClaims(authInfo, tenant);
}
