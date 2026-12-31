import { SdkResponse, transformResponse, HttpClient } from '@descope/core-js-sdk';
import apiPaths from './paths';
import {
  AccessKey,
  AccessKeyResource,
  AssociatedTenant,
  CreatedAccessKeyResponse,
  UpdateAccessKeyResource,
} from './types';

type SingleKeyResponse = {
  key: AccessKey;
};

type MultipleKeysResponse = {
  keys: AccessKey[];
};

const withAccessKey = (httpClient: HttpClient) => ({
  /**
   * Create a new access key for a project.
   * This request is never retried automatically, since every call that reaches the server creates another key.
   * After a failure, search for the key before calling create again.
   * @param name Access key name
   * @param expireTime When the access key expires. Keep at 0 to make it indefinite.
   * @param roles Optional roles in the project. Does not apply for multi-tenants
   * @param tenants Optional associated tenants for this key and its roles for each.
   * @param userId Optional bind this access key to a specific user.
   * @param customClaims Optional map of claims and their values that will be present in the JWT.
   * @param description Optional free text description
   * @param permittedIps Optional list of IP addresses or CIDR ranges that are allowed to use this access key.
   * @param customAttributes Optional map of custom attributes and their values to associate with this access key.
   * @param resource Optional resource to bind the key to, with the names of the resource's permission scopes
   * the key may use. Every exchange puts the permissions these scopes resolve to in the token, with aud set
   * to the resource's URIs. A key with a resource has no roles. The resource can be changed or removed with update.
   * @returns A newly created key and its cleartext. Make sure to save the cleartext securely.
   */
  create: (
    name: string,
    expireTime: number,
    roles?: string[],
    tenants?: AssociatedTenant[],
    userId?: string,
    customClaims?: Record<string, any>,
    description?: string,
    permittedIps?: string[],
    customAttributes?: Record<string, any>,
    resource?: AccessKeyResource,
  ): Promise<SdkResponse<CreatedAccessKeyResponse>> =>
    transformResponse(
      httpClient.post(
        apiPaths.accessKey.create,
        {
          name,
          expireTime,
          roleNames: roles,
          keyTenants: tenants,
          userId,
          customClaims,
          description,
          permittedIps,
          customAttributes,
          resource,
        },
        { disableRetry: true },
      ),
    ),
  /**
   * Load an access key.
   * @param id Access key ID to load
   * @returns The loaded access key.
   */
  load: (id: string): Promise<SdkResponse<AccessKey>> =>
    transformResponse<SingleKeyResponse, AccessKey>(
      httpClient.get(apiPaths.accessKey.load, {
        queryParams: { id },
      }),
      (data) => data.key,
    ),
  /**
   * Search all access keys
   * @param tenantIds Optional tenant ID filter to apply on the search results
   * @param boundUserId Optional user ID to which the access key is bound
   * @param creatingUser Optional identifier of the user who created the access key
   * @param customAttributes Optional custom attributes filter to apply on the search results
   * @returns An array of found access keys
   */
  searchAll: (
    tenantIds?: string[],
    boundUserId?: string,
    creatingUser?: string,
    customAttributes?: Record<string, any>,
  ): Promise<SdkResponse<AccessKey[]>> =>
    transformResponse<MultipleKeysResponse, AccessKey[]>(
      httpClient.post(apiPaths.accessKey.search, {
        tenantIds,
        boundUserId,
        creatingUser,
        customAttributes,
      }),
      (data) => data.keys,
    ),
  /**
   * Update an access key.
   * @param id Access key ID to load
   * @param name The updated access key name
   * @param description Optional updated access key description
   * @param roles Optional roles in the project. Does not apply for multi-tenants
   * @param tenants Optional associated tenants for this key and its roles for each.
   * @param customClaims Optional map of claims and their values that will be present in the JWT.
   * @param permittedIps Optional list of IP addresses or CIDR ranges that are allowed to use this access key.
   * @param customAttributes Optional map of custom attributes and their values to associate with this access key.
   * @param resource Optional. Leave it out to keep the key's resource and scopes as they are.
   * `{ id, scopes }` binds the key to that resource (also for a key without one, which must then have no roles),
   * `{ scopes }` replaces the scopes of the key's current resource, and `{ remove: true }` removes the resource,
   * turning the key back into a regular key. Removal works only for a key without a bound user (`userId`).
   * `remove` cannot be combined with `id` or `scopes`. `{}` and `{ remove: false }` keep the resource as it is.
   * @returns The updated access key
   */
  update: (
    id: string,
    name: string,
    description?: string,
    roles?: string[],
    tenants?: AssociatedTenant[],
    customClaims?: Record<string, any>,
    permittedIps?: string[],
    customAttributes?: Record<string, any>,
    resource?: UpdateAccessKeyResource,
  ): Promise<SdkResponse<AccessKey>> => {
    const { remove, ...resourceFields } = resource ?? {};
    if (remove && (resourceFields.id !== undefined || resourceFields.scopes !== undefined)) {
      return Promise.reject(
        new Error('update: resource.remove cannot be combined with resource.id or resource.scopes'),
      );
    }
    // An empty resource tells the server to remove it. Without id or scopes, keep the resource as it is.
    let resourceBody: { id?: string; scopes?: string[] } | undefined;
    if (remove) {
      resourceBody = {};
    } else if (resourceFields.id !== undefined || resourceFields.scopes !== undefined) {
      resourceBody = resourceFields;
    }
    return transformResponse<SingleKeyResponse, AccessKey>(
      httpClient.post(apiPaths.accessKey.update, {
        id,
        name,
        description,
        roleNames: roles,
        keyTenants: tenants,
        customClaims,
        permittedIps,
        customAttributes,
        resource: resourceBody,
      }),
      (data) => data.key,
    );
  },
  /**
   * Deactivate an access key. Deactivated access keys cannot be used until they are
   * activated again.
   * @param id Access key ID to deactivate
   */
  deactivate: (id: string): Promise<SdkResponse<never>> =>
    transformResponse(httpClient.post(apiPaths.accessKey.deactivate, { id })),
  /**
   * Deactivate multiple access keys in a single batch request. Deactivated access
   * keys cannot be used until they are activated again.
   * @param ids Access key IDs to deactivate
   */
  deactivateBatch: (ids: string[]): Promise<SdkResponse<never>> =>
    transformResponse(httpClient.post(apiPaths.accessKey.deactivateBatch, { ids })),
  /**
   * Activate an access key. Only deactivated access keys can be activated again.
   * @param id Access key ID to activate
   */
  activate: (id: string): Promise<SdkResponse<never>> =>
    transformResponse(httpClient.post(apiPaths.accessKey.activate, { id })),
  /**
   * Activate multiple access keys in a single batch request. Only deactivated
   * access keys can be activated again.
   * @param ids Access key IDs to activate
   */
  activateBatch: (ids: string[]): Promise<SdkResponse<never>> =>
    transformResponse(httpClient.post(apiPaths.accessKey.activateBatch, { ids })),
  /**
   * Delete an access key. IMPORTANT: This cannot be undone. Use carefully.
   * @param id Access key ID to delete
   */
  delete: (id: string): Promise<SdkResponse<never>> =>
    transformResponse(httpClient.post(apiPaths.accessKey.delete, { id })),
  /**
   * Delete multiple access keys in a single batch request. IMPORTANT: This cannot
   * be undone. Use carefully.
   * @param ids Access key IDs to delete
   */
  deleteBatch: (ids: string[]): Promise<SdkResponse<never>> =>
    transformResponse(httpClient.post(apiPaths.accessKey.deleteBatch, { ids })),
  /**
   * Rotate an access key. This generates a new cleartext for the access key while
   * keeping its ID. IMPORTANT: The previous cleartext becomes invalid. Make sure to
   * save the new cleartext securely.
   * @param id Access key ID to rotate
   * @returns The rotated access key and its new cleartext.
   */
  rotate: (id: string): Promise<SdkResponse<CreatedAccessKeyResponse>> =>
    transformResponse(httpClient.post(apiPaths.accessKey.rotate, { id })),
});

export default withAccessKey;
