import { createHttpClient, SdkResponse } from '@descope/core-js-sdk';
import withManagement from '.';
import apiPaths from './paths';
import { mockHttpClient, resetMockHttpClient } from './testutils';
import { CreatedAccessKeyResponse, AccessKey } from './types';

const management = withManagement(mockHttpClient);

const mockAccessKeyResponse = {
  id: 'ak1',
  name: 'foo',
  description: '123ab',
  lastUsedTime: 1798452611,
  expireTime: 1798452999,
  customAttributes: { customAttr1: 'value1' },
};

const mockMgmtAccessKeyResponse = {
  key: mockAccessKeyResponse,
};

const mockMgmtAccessKeysResponse = {
  keys: [mockAccessKeyResponse],
};

describe('Management Access Keys', () => {
  afterEach(() => {
    jest.clearAllMocks();
    resetMockHttpClient();
  });

  describe('create', () => {
    it('should send the correct request and receive correct response', async () => {
      const mockMgmtCreatedAccessKeyResponse = {
        cleartext: 'abc',
        key: mockAccessKeyResponse,
      };
      const httpResponse = {
        ok: true,
        json: () => mockMgmtCreatedAccessKeyResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtCreatedAccessKeyResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<CreatedAccessKeyResponse> = await management.accessKey.create(
        'foo',
        123456789,
        ['r1', 'r2'],
        null,
        'uid',
        { k1: 'v1' },
        'hey',
        ['10.0.0.1', '192.168.1.0/24'],
        { customAttr1: 'value1' },
      );

      expect(mockHttpClient.post).toHaveBeenCalledWith(
        apiPaths.accessKey.create,
        {
          name: 'foo',
          expireTime: 123456789,
          roleNames: ['r1', 'r2'],
          keyTenants: null,
          userId: 'uid',
          customClaims: { k1: 'v1' },
          description: 'hey',
          permittedIps: ['10.0.0.1', '192.168.1.0/24'],
          customAttributes: { customAttr1: 'value1' },
        },
        { disableRetry: true },
      );

      expect(resp).toEqual({
        code: 200,
        data: mockMgmtCreatedAccessKeyResponse,
        ok: true,
        response: httpResponse,
      });
    });

    it('should send the resource when creating a resource-bound key', async () => {
      const mockMgmtCreatedAccessKeyResponse = {
        cleartext: 'abc',
        key: {
          ...mockAccessKeyResponse,
          resource: { id: 'res1', scopes: ['read', 'write'] },
        },
      };
      const httpResponse = {
        ok: true,
        json: () => mockMgmtCreatedAccessKeyResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtCreatedAccessKeyResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<CreatedAccessKeyResponse> = await management.accessKey.create(
        'foo',
        0,
        undefined,
        [{ tenantId: 't1', roleNames: [] }],
        'uid',
        undefined,
        undefined,
        undefined,
        undefined,
        { id: 'res1', scopes: ['read', 'write'] },
      );

      expect(mockHttpClient.post).toHaveBeenCalledWith(
        apiPaths.accessKey.create,
        {
          name: 'foo',
          expireTime: 0,
          roleNames: undefined,
          keyTenants: [{ tenantId: 't1', roleNames: [] }],
          userId: 'uid',
          customClaims: undefined,
          description: undefined,
          permittedIps: undefined,
          customAttributes: undefined,
          resource: { id: 'res1', scopes: ['read', 'write'] },
        },
        { disableRetry: true },
      );

      expect(resp.data?.key.resource).toEqual({ id: 'res1', scopes: ['read', 'write'] });
    });

    it('should not retry create on a transient error, while other calls are retried', async () => {
      const respond = (status: number) =>
        Promise.resolve(new Response(JSON.stringify(mockMgmtAccessKeyResponse), { status }));
      const fetchMock = jest.fn();
      const { accessKey } = withManagement(
        createHttpClient({
          baseUrl: 'https://example.com',
          projectId: 'pid',
          fetch: fetchMock,
        } as unknown as Parameters<typeof createHttpClient>[0]),
      );

      fetchMock.mockImplementationOnce(() => respond(503)).mockImplementation(() => respond(200));
      const created = await accessKey.create('foo', 0);
      expect(created.ok).toBe(false);
      expect(created.code).toBe(503);
      expect(fetchMock).toHaveBeenCalledTimes(1);

      fetchMock.mockReset();
      fetchMock.mockImplementationOnce(() => respond(503)).mockImplementation(() => respond(200));
      const loaded = await accessKey.load('ak1');
      expect(loaded.data?.expireTime).toBe(1798452999);
      expect(loaded.data?.customAttributes).toEqual({ customAttr1: 'value1' });
      expect(fetchMock).toHaveBeenCalledTimes(2);
    });
  });

  describe('load', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockMgmtAccessKeyResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtAccessKeyResponse),
        }),
        status: 200,
      };
      mockHttpClient.get.mockResolvedValue(httpResponse);

      const resp: SdkResponse<AccessKey> = await management.accessKey.load('id');

      expect(mockHttpClient.get).toHaveBeenCalledWith(apiPaths.accessKey.load, {
        queryParams: { id: 'id' },
      });

      expect(resp).toEqual({
        code: 200,
        data: mockAccessKeyResponse,
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('searchAll', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockMgmtAccessKeysResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtAccessKeysResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<AccessKey[]> = await management.accessKey.searchAll(
        ['t1'],
        'buid',
        'cuser',
        { customAttr1: 'value1' },
      );

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.accessKey.search, {
        tenantIds: ['t1'],
        boundUserId: 'buid',
        creatingUser: 'cuser',
        customAttributes: { customAttr1: 'value1' },
      });

      expect(resp).toEqual({
        code: 200,
        data: [mockAccessKeyResponse],
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('update', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockMgmtAccessKeyResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtAccessKeyResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<AccessKey> = await management.accessKey.update(
        'id',
        'name',
        'description',
        ['r1', 'r2'],
        undefined,
        { k1: 'v1' },
        ['1.2.3.4'],
        { customAttr1: 'value1' },
      );

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.accessKey.update, {
        id: 'id',
        name: 'name',
        description: 'description',
        roleNames: ['r1', 'r2'],
        keyTenants: undefined,
        customClaims: { k1: 'v1' },
        permittedIps: ['1.2.3.4'],
        customAttributes: { customAttr1: 'value1' },
      });

      expect(resp).toEqual({
        code: 200,
        data: mockAccessKeyResponse,
        ok: true,
        response: httpResponse,
      });
    });

    it('should send the resource scopes when updating a resource-bound key', async () => {
      const mockResponse = {
        key: { ...mockAccessKeyResponse, resource: { id: 'res1', scopes: ['read'] } },
      };
      const httpResponse = {
        ok: true,
        json: () => mockResponse,
        clone: () => ({
          json: () => Promise.resolve(mockResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<AccessKey> = await management.accessKey.update(
        'id',
        'name',
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        { scopes: ['read'] },
      );

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.accessKey.update, {
        id: 'id',
        name: 'name',
        description: undefined,
        roleNames: undefined,
        keyTenants: undefined,
        customClaims: undefined,
        permittedIps: undefined,
        customAttributes: undefined,
        resource: { scopes: ['read'] },
      });

      expect(resp.data?.resource).toEqual({ id: 'res1', scopes: ['read'] });
    });

    it('should send a new resource ID when changing the resource', async () => {
      const mockResponse = {
        key: { ...mockAccessKeyResponse, resource: { id: 'res2', scopes: ['write'] } },
      };
      mockHttpClient.post.mockResolvedValue({
        ok: true,
        json: () => mockResponse,
        clone: () => ({ json: () => Promise.resolve(mockResponse) }),
        status: 200,
      });

      const resp: SdkResponse<AccessKey> = await management.accessKey.update(
        'id',
        'name',
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        { id: 'res2', scopes: ['write'] },
      );

      expect(mockHttpClient.post.mock.calls[0][1].resource).toEqual({
        id: 'res2',
        scopes: ['write'],
      });
      expect(resp.data?.resource).toEqual({ id: 'res2', scopes: ['write'] });
    });

    it('should send an empty resource and no removeResource when removing the resource', async () => {
      mockHttpClient.post.mockResolvedValue({
        ok: true,
        json: () => mockMgmtAccessKeyResponse,
        clone: () => ({ json: () => Promise.resolve(mockMgmtAccessKeyResponse) }),
        status: 200,
      });

      await management.accessKey.update(
        'id',
        'name',
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        { remove: true },
      );

      const body = JSON.parse(JSON.stringify(mockHttpClient.post.mock.calls[0][1]));
      expect(body.resource).toEqual({});
      expect(body).not.toHaveProperty('removeResource');
    });

    it.each([[{}], [{ remove: false }]])(
      'should keep the resource and send no resource field for %j',
      async (resource) => {
        mockHttpClient.post.mockResolvedValue({
          ok: true,
          json: () => mockMgmtAccessKeyResponse,
          clone: () => ({ json: () => Promise.resolve(mockMgmtAccessKeyResponse) }),
          status: 200,
        });

        await management.accessKey.update(
          'id',
          'name',
          undefined,
          undefined,
          undefined,
          undefined,
          undefined,
          undefined,
          resource,
        );

        const body = JSON.parse(JSON.stringify(mockHttpClient.post.mock.calls[0][1]));
        expect(body).not.toHaveProperty('resource');
        expect(body).not.toHaveProperty('removeResource');
      },
    );

    it('should send only scopes when replacing the scopes of the current resource', async () => {
      mockHttpClient.post.mockResolvedValue({
        ok: true,
        json: () => mockMgmtAccessKeyResponse,
        clone: () => ({ json: () => Promise.resolve(mockMgmtAccessKeyResponse) }),
        status: 200,
      });

      await management.accessKey.update(
        'id',
        'name',
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        { scopes: ['read'] },
      );

      const body = JSON.parse(JSON.stringify(mockHttpClient.post.mock.calls[0][1]));
      expect(body.resource).toEqual({ scopes: ['read'] });
      expect(body).not.toHaveProperty('removeResource');
    });

    it('should send an explicitly empty scopes list as [] for the server to reject', async () => {
      mockHttpClient.post.mockResolvedValue({
        ok: true,
        json: () => mockMgmtAccessKeyResponse,
        clone: () => ({ json: () => Promise.resolve(mockMgmtAccessKeyResponse) }),
        status: 200,
      });

      await management.accessKey.update(
        'id',
        'name',
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        { scopes: [] },
      );

      const body = JSON.parse(JSON.stringify(mockHttpClient.post.mock.calls[0][1]));
      expect(body.resource).toEqual({ scopes: [] });
      expect(body).not.toHaveProperty('removeResource');
    });

    it('should reject remove combined with resource fields without sending a request', async () => {
      await expect(
        management.accessKey.update(
          'id',
          'name',
          undefined,
          undefined,
          undefined,
          undefined,
          undefined,
          undefined,
          { remove: true, scopes: [] },
        ),
      ).rejects.toThrow('resource.remove cannot be combined');
      await expect(
        management.accessKey.update(
          'id',
          'name',
          undefined,
          undefined,
          undefined,
          undefined,
          undefined,
          undefined,
          { remove: true, id: 'res2' },
        ),
      ).rejects.toThrow('resource.remove cannot be combined');
      expect(mockHttpClient.post).not.toHaveBeenCalled();
    });

    it('should not send a resource when it is left out', async () => {
      mockHttpClient.post.mockResolvedValue({
        ok: true,
        json: () => mockMgmtAccessKeyResponse,
        clone: () => ({ json: () => Promise.resolve(mockMgmtAccessKeyResponse) }),
        status: 200,
      });

      await management.accessKey.update('id', 'name');

      const body = JSON.parse(JSON.stringify(mockHttpClient.post.mock.calls[0][1]));
      expect(body).not.toHaveProperty('resource');
      expect(body).not.toHaveProperty('removeResource');
    });
  });

  describe('deactivate', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        json: () => {},
        clone: () => ({
          json: () => Promise.resolve({}),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<AccessKey> = await management.accessKey.deactivate('id');

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.accessKey.deactivate, { id: 'id' });

      expect(resp).toEqual({
        code: 200,
        data: {},
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('deactivateBatch', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        json: () => {},
        clone: () => ({
          json: () => Promise.resolve({}),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<AccessKey> = await management.accessKey.deactivateBatch([
        'id1',
        'id2',
      ]);

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.accessKey.deactivateBatch, {
        ids: ['id1', 'id2'],
      });

      expect(resp).toEqual({
        code: 200,
        data: {},
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('activate', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        json: () => {},
        clone: () => ({
          json: () => Promise.resolve({}),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<AccessKey> = await management.accessKey.activate('id');

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.accessKey.activate, { id: 'id' });

      expect(resp).toEqual({
        code: 200,
        data: {},
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('activateBatch', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        json: () => {},
        clone: () => ({
          json: () => Promise.resolve({}),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<AccessKey> = await management.accessKey.activateBatch(['id1', 'id2']);

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.accessKey.activateBatch, {
        ids: ['id1', 'id2'],
      });

      expect(resp).toEqual({
        code: 200,
        data: {},
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('delete', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        json: () => {},
        clone: () => ({
          json: () => Promise.resolve({}),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<AccessKey> = await management.accessKey.delete('id');

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.accessKey.delete, { id: 'id' });

      expect(resp).toEqual({
        code: 200,
        data: {},
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('deleteBatch', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        json: () => {},
        clone: () => ({
          json: () => Promise.resolve({}),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<AccessKey> = await management.accessKey.deleteBatch(['id1', 'id2']);

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.accessKey.deleteBatch, {
        ids: ['id1', 'id2'],
      });

      expect(resp).toEqual({
        code: 200,
        data: {},
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('rotate', () => {
    it('should send the correct request and receive correct response', async () => {
      const mockMgmtCreatedAccessKeyResponse = {
        cleartext: 'newcleartext',
        key: mockAccessKeyResponse,
      };
      const httpResponse = {
        ok: true,
        json: () => mockMgmtCreatedAccessKeyResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtCreatedAccessKeyResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<CreatedAccessKeyResponse> = await management.accessKey.rotate('id');

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.accessKey.rotate, { id: 'id' });

      expect(resp).toEqual({
        code: 200,
        data: mockMgmtCreatedAccessKeyResponse,
        ok: true,
        response: httpResponse,
      });
    });
  });
});
