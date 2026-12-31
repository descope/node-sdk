import { SdkResponse } from '@descope/core-js-sdk';
import withManagement from '.';
import apiPaths from './paths';
import { mockHttpClient, resetMockHttpClient } from './testutils';
import { Group, GroupImportRequest, GroupImportResult } from './types';

const management = withManagement(mockHttpClient);

const mockGroups = [
  { id: 'id1', display: 'display1', members: [] },
  { name: 'id2', display: 'display2', members: [] },
  { name: 'id3', display: 'display3', members: [] },
];

const mockCustomGroup: Group = {
  id: 'G2abc',
  display: 'Engineering',
  description: 'All engineers',
  source: 'custom',
  ssoId: '',
  roleNames: ['Editor'],
  fgaRelations: [{ resource: 'doc1', relationDefinition: 'viewer', namespace: 'doc' }],
};

const mockGroupResponse = { group: mockCustomGroup };

const mockHttpResponse = (body: any) => ({
  ok: true,
  json: () => body,
  clone: () => ({
    json: () => Promise.resolve(body),
  }),
  status: 200,
});

// The HTTP client sends the body through JSON.stringify, which drops undefined fields.
const sentBody = (method: jest.Mock) => JSON.parse(JSON.stringify(method.mock.calls[0][1]));

describe('Management group', () => {
  afterEach(() => {
    jest.clearAllMocks();
    resetMockHttpClient();
  });

  describe('loadAllGroups', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockGroups,
        clone: () => ({
          json: () => Promise.resolve(mockGroups),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const tenantId = 'tenant-id';
      const resp: SdkResponse<Group[]> = await management.group.loadAllGroups(tenantId);

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.group.loadAllGroups, { tenantId });

      expect(resp).toEqual({
        code: 200,
        ok: true,
        response: httpResponse,
        data: mockGroups,
      });
    });

    it('should send the ssoId filter when provided', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockGroups,
        clone: () => ({
          json: () => Promise.resolve(mockGroups),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const tenantId = 'tenant-id';
      const ssoId = 'sso-config-1';
      await management.group.loadAllGroups(tenantId, ssoId);

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.group.loadAllGroups, {
        tenantId,
        ssoId,
      });
    });
  });

  describe('loadAllGroupsForMember', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockGroups,
        clone: () => ({
          json: () => Promise.resolve(mockGroups),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const tenantId = 'tenant-id';
      const loginIds = ['one'];
      const userIds = ['two'];
      const resp: SdkResponse<Group[]> = await management.group.loadAllGroupsForMember(
        tenantId,
        userIds,
        loginIds,
      );

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.group.loadAllGroupsForMember, {
        tenantId,
        userIds,
        loginIds,
      });

      expect(resp).toEqual({
        code: 200,
        ok: true,
        response: httpResponse,
        data: mockGroups,
      });
    });
  });

  describe('loadAllGroupMembers', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockGroups,
        clone: () => ({
          json: () => Promise.resolve(mockGroups),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const tenantId = 'tenant-id';
      const groupId = 'group-id';
      const resp: SdkResponse<Group[]> = await management.group.loadAllGroupMembers(
        tenantId,
        groupId,
      );

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.group.loadAllGroupMembers, {
        tenantId,
        groupId,
      });

      expect(resp).toEqual({
        code: 200,
        ok: true,
        response: httpResponse,
        data: mockGroups,
      });
    });
  });

  describe('create', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = mockHttpResponse(mockGroupResponse);
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<Group> = await management.group.create('t1', 'Engineering', {
        description: 'All engineers',
        roleNames: ['Editor'],
        userIds: ['u1'],
        loginIds: ['l1'],
        fgaRelations: [{ resource: 'doc1', relationDefinition: 'viewer', namespace: 'doc' }],
      });

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.group.create, {
        tenantId: 't1',
        name: 'Engineering',
        description: 'All engineers',
        roleNames: ['Editor'],
        userIds: ['u1'],
        loginIds: ['l1'],
        fgaRelations: [{ resource: 'doc1', relationDefinition: 'viewer', namespace: 'doc' }],
      });
      expect(mockHttpClient.post).toHaveBeenCalledTimes(1);

      expect(resp).toEqual({
        code: 200,
        ok: true,
        response: httpResponse,
        data: mockCustomGroup,
      });
    });

    it('should send only the tenant and the name when the options are omitted', async () => {
      mockHttpClient.post.mockResolvedValue(mockHttpResponse(mockGroupResponse));

      await management.group.create('t1', 'Engineering');

      expect(mockHttpClient.post.mock.calls[0][0]).toBe('/v1/mgmt/group/create');
      expect(sentBody(mockHttpClient.post)).toStrictEqual({ tenantId: 't1', name: 'Engineering' });
    });
  });

  describe('update', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = mockHttpResponse(mockGroupResponse);
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<Group> = await management.group.update('t1', 'G2abc', 'Engineering', {
        description: 'All engineers',
        roleNames: ['Editor'],
        fgaRelations: [{ resource: 'doc1', relationDefinition: 'viewer', namespace: 'doc' }],
      });

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.group.update, {
        tenantId: 't1',
        groupId: 'G2abc',
        name: 'Engineering',
        description: 'All engineers',
        roleNames: ['Editor'],
        fgaRelations: [{ resource: 'doc1', relationDefinition: 'viewer', namespace: 'doc' }],
      });
      expect(mockHttpClient.post).toHaveBeenCalledTimes(1);

      expect(resp).toEqual({
        code: 200,
        ok: true,
        response: httpResponse,
        data: mockCustomGroup,
      });
    });

    it('should send only the tenant, the group and the name when the options are omitted', async () => {
      mockHttpClient.post.mockResolvedValue(mockHttpResponse(mockGroupResponse));

      await management.group.update('t1', 'G2abc', 'Engineering');

      expect(mockHttpClient.post.mock.calls[0][0]).toBe('/v1/mgmt/group/update');
      expect(sentBody(mockHttpClient.post)).toStrictEqual({
        tenantId: 't1',
        groupId: 'G2abc',
        name: 'Engineering',
      });
    });

    it('should send empty lists to clear the roles and the FGA relations', async () => {
      mockHttpClient.post.mockResolvedValue(mockHttpResponse(mockGroupResponse));

      await management.group.update('t1', 'G2abc', 'Engineering', {
        roleNames: [],
        fgaRelations: [],
      });

      expect(sentBody(mockHttpClient.post)).toStrictEqual({
        tenantId: 't1',
        groupId: 'G2abc',
        name: 'Engineering',
        roleNames: [],
        fgaRelations: [],
      });
    });
  });

  describe('delete', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        clone: () => ({
          json: () => Promise.resolve(),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp = await management.group.delete('t1', 'G2abc');

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.group.delete, {
        tenantId: 't1',
        groupId: 'G2abc',
      });
      expect(mockHttpClient.post.mock.calls[0][0]).toBe('/v1/mgmt/group/delete');

      expect(resp).toEqual({
        code: 200,
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('addMembers', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = mockHttpResponse(mockGroupResponse);
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<Group> = await management.group.addMembers(
        't1',
        'G2abc',
        ['u1', 'u2'],
        ['l1'],
      );

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.group.addMembers, {
        tenantId: 't1',
        groupId: 'G2abc',
        userIds: ['u1', 'u2'],
        loginIds: ['l1'],
      });
      expect(mockHttpClient.post.mock.calls[0][0]).toBe('/v1/mgmt/group/update/member/add');

      expect(resp).toEqual({
        code: 200,
        ok: true,
        response: httpResponse,
        data: mockCustomGroup,
      });
    });

    it('should send only the login IDs when the user IDs are omitted', async () => {
      mockHttpClient.post.mockResolvedValue(mockHttpResponse(mockGroupResponse));

      await management.group.addMembers('t1', 'G2abc', undefined, ['l1']);

      expect(sentBody(mockHttpClient.post)).toStrictEqual({
        tenantId: 't1',
        groupId: 'G2abc',
        loginIds: ['l1'],
      });
    });
  });

  describe('removeMembers', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = mockHttpResponse(mockGroupResponse);
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<Group> = await management.group.removeMembers(
        't1',
        'G2abc',
        ['u1', 'u2'],
        ['l1'],
      );

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.group.removeMembers, {
        tenantId: 't1',
        groupId: 'G2abc',
        userIds: ['u1', 'u2'],
        loginIds: ['l1'],
      });
      expect(mockHttpClient.post.mock.calls[0][0]).toBe('/v1/mgmt/group/update/member/remove');

      expect(resp).toEqual({
        code: 200,
        ok: true,
        response: httpResponse,
        data: mockCustomGroup,
      });
    });

    it('should send only the user IDs when the login IDs are omitted', async () => {
      mockHttpClient.post.mockResolvedValue(mockHttpResponse(mockGroupResponse));

      await management.group.removeMembers('t1', 'G2abc', ['u1']);

      expect(sentBody(mockHttpClient.post)).toStrictEqual({
        tenantId: 't1',
        groupId: 'G2abc',
        userIds: ['u1'],
      });
    });
  });

  describe('addRoles', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = mockHttpResponse(mockGroupResponse);
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<Group> = await management.group.addRoles('t1', 'G2abc', [
        'Editor',
        'Viewer',
      ]);

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.group.addRoles, {
        tenantId: 't1',
        groupId: 'G2abc',
        roleNames: ['Editor', 'Viewer'],
      });
      expect(mockHttpClient.post.mock.calls[0][0]).toBe('/v1/mgmt/group/update/role/add');

      expect(resp).toEqual({
        code: 200,
        ok: true,
        response: httpResponse,
        data: mockCustomGroup,
      });
    });
  });

  describe('removeRoles', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = mockHttpResponse(mockGroupResponse);
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<Group> = await management.group.removeRoles('t1', 'G2abc', [
        'Editor',
      ]);

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.group.removeRoles, {
        tenantId: 't1',
        groupId: 'G2abc',
        roleNames: ['Editor'],
      });
      expect(mockHttpClient.post.mock.calls[0][0]).toBe('/v1/mgmt/group/update/role/remove');

      expect(resp).toEqual({
        code: 200,
        ok: true,
        response: httpResponse,
        data: mockCustomGroup,
      });
    });
  });

  describe('importGroups', () => {
    it('should send the correct request and receive correct response', async () => {
      const groups: GroupImportRequest[] = [
        {
          tenantId: 't1',
          name: 'Engineering',
          description: 'All engineers',
          roleNames: ['Editor'],
          userIds: ['u1'],
          loginIds: ['l1'],
        },
        { tenantId: 't1', name: 'Support' },
        { tenantId: 't2', name: 'Sales', roleNames: ['No Such Role'] },
      ];
      const results: GroupImportResult[] = [
        { tenantId: 't1', name: 'Engineering', groupId: 'G2abc', created: true, failure: '' },
        { tenantId: 't1', name: 'Support', groupId: 'G2def', created: false, failure: '' },
        { tenantId: 't2', name: 'Sales', groupId: '', created: false, failure: 'Role not found' },
      ];
      const httpResponse = mockHttpResponse({ results });
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<GroupImportResult[]> = await management.group.importGroups(groups);

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.group.importGroups, { groups });
      expect(mockHttpClient.post.mock.calls[0][0]).toBe('/v1/mgmt/group/import');

      expect(resp).toEqual({
        code: 200,
        ok: true,
        response: httpResponse,
        data: results,
      });
    });
  });

  describe('failed requests', () => {
    it('should return the error of a failed write without data', async () => {
      const errorBody = { errorCode: 'E011003', errorDescription: 'Request is invalid' };
      const httpResponse = {
        ok: false,
        json: () => errorBody,
        clone: () => ({
          json: () => Promise.resolve(errorBody),
        }),
        status: 400,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp = await management.group.addRoles('t1', 'scim-group-id', ['Editor']);

      expect(resp).toEqual({
        code: 400,
        ok: false,
        response: httpResponse,
        error: errorBody,
      });
    });
  });
});
