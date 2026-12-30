import { SdkResponse, transformResponse, HttpClient } from '@descope/core-js-sdk';
import apiPaths from './paths';
import {
  Group,
  GroupCreateOptions,
  GroupImportRequest,
  GroupImportResult,
  GroupUpdateOptions,
} from './types';

type GroupResponse = {
  group: Group;
};

type GroupImportResponse = {
  results: GroupImportResult[];
};

const withGroup = (httpClient: HttpClient) => ({
  /**
   * Load all groups for a specific tenant id.
   * @param tenantId Tenant ID to load groups from.
   * @param ssoId Optional SSO configuration id to load only groups that came from that SSO
   * configuration (the ssoId used at SCIM provisioning or JIT login). Use the reserved id
   * "default_ssoid" for the tenant's default SSO configuration.
   * @returns Group[] list of groups
   */
  loadAllGroups: (tenantId: string, ssoId?: string): Promise<SdkResponse<Group[]>> =>
    transformResponse<Group[]>(httpClient.post(apiPaths.group.loadAllGroups, { tenantId, ssoId })),

  /**
   * Load all groups for the provided user IDs or login IDs.
   * @param tenantId Tenant ID to load groups from.
   * @param userIds Optional List of user IDs, with the format of "U2J5ES9S8TkvCgOvcrkpzUgVTEBM" (example), which can be found on the user's JWT.
   * @param loginIds Optional List of login IDs, how the user identifies when logging in.
   * @param ssoId Optional SSO configuration id to load only groups that came from that SSO
   * configuration. Use the reserved id "default_ssoid" for the tenant's default SSO configuration.
   * @returns Group[] list of groups
   */
  loadAllGroupsForMember: (
    tenantId: string,
    userIds: string[],
    loginIds: string[],
    ssoId?: string,
  ): Promise<SdkResponse<Group[]>> =>
    transformResponse<Group[]>(
      httpClient.post(apiPaths.group.loadAllGroupsForMember, {
        tenantId,
        loginIds,
        userIds,
        ssoId,
      }),
    ),

  /**
   * Load all members of the provided group id.
   * @param tenantId Tenant ID to load groups from.
   * @param groupId Group ID to load members for.
   * @param ssoId Optional SSO configuration id: return the group only if it came from that SSO
   * configuration. Use the reserved id "default_ssoid" for the tenant's default SSO configuration.
   * @returns Group[] list of groups
   */
  loadAllGroupMembers: (
    tenantId: string,
    groupId: string,
    ssoId?: string,
  ): Promise<SdkResponse<Group[]>> =>
    transformResponse<Group[]>(
      httpClient.post(apiPaths.group.loadAllGroupMembers, { tenantId, groupId, ssoId }),
    ),

  /**
   * Create a custom group in a tenant. A custom group is managed only through Descope: identity
   * providers (SCIM, SSO) never change it. Its members get the group's roles in the group's tenant.
   * The call fails as a whole when a role or a member is not valid.
   * @param tenantId Tenant ID to create the group in.
   * @param name Group name, up to 256 characters, unique among the tenant's custom groups. The
   * group returns it as `display`.
   * @param options Optional description, role names, initial members (up to 1,000 user IDs and
   * login IDs in total) and FGA relations.
   * @returns The created group, without its members
   */
  create: (
    tenantId: string,
    name: string,
    options: GroupCreateOptions = {},
  ): Promise<SdkResponse<Group>> =>
    transformResponse<GroupResponse, Group>(
      httpClient.post(apiPaths.group.create, {
        tenantId,
        name,
        description: options.description,
        roleNames: options.roleNames,
        userIds: options.userIds,
        loginIds: options.loginIds,
        fgaRelations: options.fgaRelations,
      }),
      (data) => data.group,
    ),

  /**
   * Update a custom group. This REPLACES its name, description, roles and FGA relations: an omitted
   * option is cleared, so pass the current value to keep it. The members are not changed.
   * @param tenantId Tenant ID the group belongs to.
   * @param groupId ID of the custom group to update.
   * @param name The group name, up to 256 characters.
   * @param options The description, role names and FGA relations the group ends up with.
   * @returns The updated group, without its members
   */
  update: (
    tenantId: string,
    groupId: string,
    name: string,
    options: GroupUpdateOptions = {},
  ): Promise<SdkResponse<Group>> =>
    transformResponse<GroupResponse, Group>(
      httpClient.post(apiPaths.group.update, {
        tenantId,
        groupId,
        name,
        description: options.description,
        roleNames: options.roleNames,
        fgaRelations: options.fgaRelations,
      }),
      (data) => data.group,
    ),

  /**
   * Delete a custom group, its members and its mappings. Members lose the roles they only had
   * through the group. This cannot be undone.
   * @param tenantId Tenant ID the group belongs to.
   * @param groupId ID of the custom group to delete.
   */
  delete: (tenantId: string, groupId: string): Promise<SdkResponse<never>> =>
    transformResponse(httpClient.post(apiPaths.group.delete, { tenantId, groupId })),

  /**
   * Add members to a custom group. Adding a user who is already a member is not an error.
   * @param tenantId Tenant ID the group belongs to.
   * @param groupId ID of the custom group.
   * @param userIds Optional list of user IDs to add. Every user must already be a member of the tenant.
   * @param loginIds Optional list of login IDs to add. Up to 1,000 user IDs and login IDs per call.
   * @returns The group, without its members
   */
  addMembers: (
    tenantId: string,
    groupId: string,
    userIds?: string[],
    loginIds?: string[],
  ): Promise<SdkResponse<Group>> =>
    transformResponse<GroupResponse, Group>(
      httpClient.post(apiPaths.group.addMembers, { tenantId, groupId, userIds, loginIds }),
      (data) => data.group,
    ),

  /**
   * Remove members from a custom group. Removing a user who is not a member is not an error.
   * @param tenantId Tenant ID the group belongs to.
   * @param groupId ID of the custom group.
   * @param userIds Optional list of user IDs to remove.
   * @param loginIds Optional list of login IDs to remove. Up to 1,000 user IDs and login IDs per call.
   * @returns The group, without its members
   */
  removeMembers: (
    tenantId: string,
    groupId: string,
    userIds?: string[],
    loginIds?: string[],
  ): Promise<SdkResponse<Group>> =>
    transformResponse<GroupResponse, Group>(
      httpClient.post(apiPaths.group.removeMembers, { tenantId, groupId, userIds, loginIds }),
      (data) => data.group,
    ),

  /**
   * Add roles to a custom group. Adding a role the group already has is not an error.
   * @param tenantId Tenant ID the group belongs to.
   * @param groupId ID of the custom group.
   * @param roleNames Names of project-level roles or roles of the group's tenant.
   * @returns The group, without its members
   */
  addRoles: (tenantId: string, groupId: string, roleNames: string[]): Promise<SdkResponse<Group>> =>
    transformResponse<GroupResponse, Group>(
      httpClient.post(apiPaths.group.addRoles, { tenantId, groupId, roleNames }),
      (data) => data.group,
    ),

  /**
   * Remove roles from a custom group. Removing a role the group does not have is not an error.
   * @param tenantId Tenant ID the group belongs to.
   * @param groupId ID of the custom group.
   * @param roleNames Names of the roles to remove.
   * @returns The group, without its members
   */
  removeRoles: (
    tenantId: string,
    groupId: string,
    roleNames: string[],
  ): Promise<SdkResponse<Group>> =>
    transformResponse<GroupResponse, Group>(
      httpClient.post(apiPaths.group.removeRoles, { tenantId, groupId, roleNames }),
      (data) => data.group,
    ),

  /**
   * Import custom groups, up to 100 per call. A group whose name already exists among the custom
   * groups of its tenant is updated additively (its description is replaced when a non-empty one is
   * given, its roles and members are added, nothing is removed), otherwise it is created. Running
   * the same import again does not create duplicates. One failed group does not fail the others.
   * @param groups The groups to import, each with up to 1,000 user IDs and login IDs in total.
   * @returns One result per group, in the same order: the group ID and whether it was created, or
   * a failure message
   */
  importGroups: (groups: GroupImportRequest[]): Promise<SdkResponse<GroupImportResult[]>> =>
    transformResponse<GroupImportResponse, GroupImportResult[]>(
      httpClient.post(apiPaths.group.importGroups, { groups }),
      (data) => data.results,
    ),
});

export default withGroup;
