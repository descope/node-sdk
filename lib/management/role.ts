import { SdkResponse, transformResponse, HttpClient } from '@descope/core-js-sdk';
import apiPaths from './paths';
import { Role, RoleCreateRequest, RoleSearchOptions, RoleUpdateRequest } from './types';

type MultipleRoleResponse = {
  roles: Role[];
};

const withRole = (httpClient: HttpClient) => ({
  /**
   * Create a new role.
   * @param name The role name.
   * @param description Optional role description.
   * @param permissionNames Optional list of permission names granted by the role.
   * @param tenantId Optional tenant ID the role belongs to.
   * @param defaultRole Optional flag marking this role as a default role.
   * @param privateRole Optional flag marking this role as private (hidden).
   * @returns The created role.
   */
  create: (
    name: string,
    description?: string,
    permissionNames?: string[],
    tenantId?: string,
    defaultRole?: boolean,
    privateRole?: boolean,
  ): Promise<SdkResponse<Role>> =>
    transformResponse(
      httpClient.post(apiPaths.role.create, {
        name,
        description,
        permissionNames,
        tenantId,
        default: defaultRole,
        private: privateRole,
      }),
    ),
  /**
   * Create multiple roles in a single batch request.
   * @param roles An array of roles to create.
   * @returns The created roles.
   */
  createBatch: (roles: RoleCreateRequest[]): Promise<SdkResponse<Role[]>> =>
    transformResponse<MultipleRoleResponse, Role[]>(
      httpClient.post(apiPaths.role.createBatch, { roles }),
      (data) => data.roles,
    ),
  /**
   * Update an existing role by its name. All fields are replaced: an optional field that is left
   * out is cleared, so leaving out privateRole makes a private role visible.
   * @param name The current role name.
   * @param newName The updated role name.
   * @param description Optional updated role description.
   * @param permissionNames Optional list of permission names granted by the role.
   * @param tenantId Optional tenant ID the role belongs to.
   * @param defaultRole Optional flag marking this role as a default role.
   * @param privateRole Optional flag marking this role as private (hidden).
   * @returns The updated role.
   */
  update: (
    name: string,
    newName: string,
    description?: string,
    permissionNames?: string[],
    tenantId?: string,
    defaultRole?: boolean,
    privateRole?: boolean,
  ): Promise<SdkResponse<Role>> =>
    transformResponse(
      httpClient.post(apiPaths.role.update, {
        name,
        newName,
        description,
        permissionNames,
        tenantId,
        default: defaultRole,
        private: privateRole,
      }),
    ),
  /**
   * Update an existing role by its ID. All fields are replaced: an optional field that is left
   * out is cleared, so leaving out privateRole makes a private role visible.
   * @param id The ID of the role to update.
   * @param newName The updated role name.
   * @param description Optional updated role description.
   * @param permissionNames Optional list of permission names granted by the role.
   * @param tenantId Optional tenant ID the role belongs to.
   * @param defaultRole Optional flag marking this role as a default role.
   * @param privateRole Optional flag marking this role as private (hidden).
   * @returns The updated role.
   */
  updateWithId: (
    id: string,
    newName: string,
    description?: string,
    permissionNames?: string[],
    tenantId?: string,
    defaultRole?: boolean,
    privateRole?: boolean,
  ): Promise<SdkResponse<Role>> =>
    transformResponse(
      httpClient.post(apiPaths.role.update, {
        id,
        newName,
        description,
        permissionNames,
        tenantId,
        default: defaultRole,
        private: privateRole,
      }),
    ),
  /**
   * Update multiple roles in a single batch request.
   * @param roles An array of role update requests.
   * @returns The updated roles.
   */
  updateBatch: (roles: RoleUpdateRequest[]): Promise<SdkResponse<Role[]>> =>
    transformResponse<MultipleRoleResponse, Role[]>(
      httpClient.post(apiPaths.role.updateBatch, { roles }),
      (data) => data.roles,
    ),
  delete: (name: string, tenantId?: string): Promise<SdkResponse<never>> =>
    transformResponse(httpClient.post(apiPaths.role.delete, { name, tenantId })),
  /**
   * Delete an existing role by its ID.
   * @param id The ID of the role to delete.
   * @param tenantId Optional tenant ID the role belongs to.
   */
  deleteWithId: (id: string, tenantId?: string): Promise<SdkResponse<never>> =>
    transformResponse(httpClient.post(apiPaths.role.delete, { id, tenantId })),
  /**
   * Delete multiple roles in a single batch request, by name and/or by ID.
   * @param roleNames Optional array of role names to delete.
   * @param tenantId Optional tenant ID the roles belong to.
   * @param roleIds Optional array of role IDs to delete.
   */
  deleteBatch: (
    roleNames?: string[],
    tenantId?: string,
    roleIds?: string[],
  ): Promise<SdkResponse<never>> =>
    transformResponse(httpClient.post(apiPaths.role.deleteBatch, { roleNames, tenantId, roleIds })),
  loadAll: (): Promise<SdkResponse<Role[]>> =>
    transformResponse<MultipleRoleResponse, Role[]>(
      httpClient.get(apiPaths.role.loadAll, {}),
      (data) => data.roles,
    ),
  search: (options: RoleSearchOptions): Promise<SdkResponse<Role[]>> =>
    transformResponse<MultipleRoleResponse, Role[]>(
      httpClient.post(apiPaths.role.search, options, {}),
      (data) => data.roles,
    ),
});

export default withRole;
