import { SdkResponse, transformResponse, HttpClient } from '@descope/core-js-sdk';
import apiPaths from './paths';
import {
  AccessKey,
  CreatedSCIMKeyResponse,
  SCIMKey,
  SCIMKeyCreateOptions,
  SCIMKeyRevokeMode,
  SCIMKeyRotateOptions,
  SCIMKeyRevokeOptions,
  SCIMKeyUpdateOptions,
} from './types';

const revokeModeValues: Record<SCIMKeyRevokeMode, number> = { delete: 0, deactivate: 1 };

const isValidRevokeMode = (revokeMode?: SCIMKeyRevokeMode) =>
  revokeMode === undefined || Object.prototype.hasOwnProperty.call(revokeModeValues, revokeMode);

const rejectRevokeMode = (revokeMode?: SCIMKeyRevokeMode) =>
  Promise.reject(new Error(`Invalid revokeMode: ${revokeMode}`));

const withSCIMKey = (httpClient: HttpClient) => ({
  /**
   * Create a SCIM access key for a tenant. Existing SCIM keys of the same SSO configuration stay valid.
   * This request is never retried automatically, since every call that reaches the server creates another key.
   * After a failure, load the tenant's keys before calling create again.
   * @param tenantId The tenant the key provisions into
   * @param options Optional SSO configuration, name, description, expiry and permitted IPs
   * @returns The new key, its cleartext and the SCIM base URL. Make sure to save the cleartext securely.
   */
  create: (
    tenantId: string,
    options: SCIMKeyCreateOptions = {},
  ): Promise<SdkResponse<CreatedSCIMKeyResponse>> =>
    transformResponse(
      httpClient.post(
        apiPaths.scimKey.create,
        {
          tenantId,
          ssoId: options.ssoId,
          name: options.name,
          description: options.description,
          expireTime: options.expireTime,
          permittedIps: options.permittedIps,
        },
        { disableRetry: true },
      ),
    ),
  /**
   * Rotate the SCIM access keys of a tenant: create a new key and revoke the existing SCIM keys
   * of the same SSO configuration. SCIM provisioning fails until the identity provider is
   * updated with the new cleartext.
   * @param tenantId The tenant whose keys to rotate
   * @param options Optional SSO configuration, name, description, expiry, permitted IPs and revoke mode
   * @returns The new key, its cleartext, the SCIM base URL and the revoked key IDs
   */
  rotate: (
    tenantId: string,
    options: SCIMKeyRotateOptions = {},
  ): Promise<SdkResponse<CreatedSCIMKeyResponse>> => {
    if (!isValidRevokeMode(options.revokeMode)) return rejectRevokeMode(options.revokeMode);
    return transformResponse(
      httpClient.post(apiPaths.scimKey.rotate, {
        tenantId,
        ssoId: options.ssoId,
        name: options.name,
        description: options.description,
        expireTime: options.expireTime,
        permittedIps: options.permittedIps,
        revokeMode: options.revokeMode && revokeModeValues[options.revokeMode],
      }),
    );
  },
  /**
   * Update the expiry and permitted IPs of a SCIM access key. Omitted fields keep their value.
   * A deactivated key stays deactivated: use `activate` for it.
   * @param tenantId The tenant the key belongs to
   * @param keyId The key to update, from `load`
   * @param options Optional SSO configuration, expiry and permitted IPs
   * @returns The updated key
   */
  update: (
    tenantId: string,
    keyId: string,
    options: SCIMKeyUpdateOptions = {},
  ): Promise<SdkResponse<AccessKey>> =>
    transformResponse<{ key: AccessKey }, AccessKey>(
      httpClient.post(apiPaths.scimKey.update, {
        tenantId,
        ssoId: options.ssoId,
        keyId,
        expireTime: options.expireTime,
        permittedIps: options.permittedIps,
      }),
      (data) => data.key,
    ),
  /**
   * Revoke all SCIM access keys of a tenant's SSO configuration. SCIM provisioning stops until
   * a new key is created and configured in the identity provider.
   * @param tenantId The tenant whose keys to revoke
   * @param options Optional SSO configuration and revoke mode
   * @returns The revoked key IDs
   */
  revoke: (
    tenantId: string,
    options: SCIMKeyRevokeOptions = {},
  ): Promise<SdkResponse<string[]>> => {
    if (!isValidRevokeMode(options.revokeMode)) return rejectRevokeMode(options.revokeMode);
    return transformResponse<{ revokedKeyIds?: string[] }, string[]>(
      httpClient.post(apiPaths.scimKey.revoke, {
        tenantId,
        ssoId: options.ssoId,
        revokeMode: options.revokeMode && revokeModeValues[options.revokeMode],
      }),
      (data) => data.revokedKeyIds ?? [],
    );
  },
  /**
   * Activate SCIM access keys that were revoked with the `deactivate` revoke mode.
   * Deleted keys cannot be restored.
   * @param tenantId The tenant the keys belong to
   * @param keyIds The keys to activate, from `load` (1 to 100)
   * @param ssoId Optional SSO configuration the keys belong to. Omit it for the tenant's default configuration.
   * @returns The activated key IDs
   */
  activate: (tenantId: string, keyIds: string[], ssoId?: string): Promise<SdkResponse<string[]>> =>
    transformResponse<{ activatedKeyIds?: string[] }, string[]>(
      httpClient.post(apiPaths.scimKey.activate, { tenantId, ssoId, keyIds }),
      (data) => data.activatedKeyIds ?? [],
    ),
  /**
   * Load the SCIM access keys of a tenant. The cleartext of a key is never returned.
   * @param tenantId The tenant whose keys to load
   * @param ssoId Optional SSO configuration filter. Omit it to load the keys of every configuration.
   * @returns The tenant's SCIM keys and the SSO configuration of each
   */
  load: (tenantId: string, ssoId?: string): Promise<SdkResponse<SCIMKey[]>> =>
    transformResponse<{ keys?: SCIMKey[] }, SCIMKey[]>(
      httpClient.get(apiPaths.scimKey.load, {
        queryParams: { tenantId, ...(ssoId ? { ssoId } : {}) },
      }),
      (data) => data.keys ?? [],
    ),
});

export default withSCIMKey;
