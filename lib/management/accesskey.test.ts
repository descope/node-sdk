import { SdkResponse } from '@descope/core-js-sdk';
import withManagement from '.';
import apiPaths from './paths';
import { mockHttpClient, resetMockHttpClient } from './testutils';
import { CreatedAccessKeyResponse, AccessKey } from './types';

const management = withManagement(mockHttpClient);

const mockAccessKeyResponse = {
  id: 'ak1',
  name: 'foo',
  description: '123ab',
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

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.accessKey.create, {
        name: 'foo',
        expireTime: 123456789,
        roleNames: ['r1', 'r2'],
        keyTenants: null,
        userId: 'uid',
        customClaims: { k1: 'v1' },
        description: 'hey',
        permittedIps: ['10.0.0.1', '192.168.1.0/24'],
        customAttributes: { customAttr1: 'value1' },
      });

      expect(resp).toEqual({
        code: 200,
        data: mockMgmtCreatedAccessKeyResponse,
        ok: true,
        response: httpResponse,
      });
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
        keyTenantsList: undefined,
        customClaims: { k1: 'v1' },
        permittedIps: ['1.2.3.4'],
        customAttributes: { customAttr1: 'value1' },
      });
      expect(mockHttpClient.post.mock.calls[0][1].keyTenantsList).toBeUndefined();
      expect(mockHttpClient.post.mock.calls[0][1].keyTenants).toBeUndefined();

      expect(resp).toEqual({
        code: 200,
        data: mockAccessKeyResponse,
        ok: true,
        response: httpResponse,
      });
    });

    it('should send tenants as a typed list', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockMgmtAccessKeyResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtAccessKeyResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      await management.accessKey.update('id', 'name', undefined, undefined, [
        { tenantId: 't1', roleNames: ['r1'] },
      ]);
      await management.accessKey.update('id', 'name', undefined, undefined, []);

      const [first, second] = mockHttpClient.post.mock.calls.map((c) => c[1]);
      expect(first.keyTenantsList).toEqual({ items: [{ tenantId: 't1', roleNames: ['r1'] }] });
      expect(second.keyTenantsList).toEqual({ items: [] });
      expect(first).not.toHaveProperty('keyTenants');
      expect(second).not.toHaveProperty('keyTenants');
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
