import { SdkResponse } from '@descope/core-js-sdk';
import withManagement from '.';
import apiPaths from './paths';
import { mockHttpClient, resetMockHttpClient } from './testutils';
import { AccessKey, CreatedSCIMKeyResponse, SCIMKey, SCIMKeyRevokeMode } from './types';

const management = withManagement(mockHttpClient);

const mockAccessKey = {
  id: 'ak1',
  name: 'scim key',
  permittedIps: ['10.0.0.1'],
};

const mockCreatedResponse = {
  cleartext: 'P2abc:K2def',
  key: mockAccessKey,
  scimUrl: 'https://api.descope.com/scim/v2/P2abc',
  revokedKeyIds: ['ak0'],
};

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

describe('Management SCIM Keys', () => {
  afterEach(() => {
    jest.clearAllMocks();
    resetMockHttpClient();
  });

  describe('create', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = mockHttpResponse(mockCreatedResponse);
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<CreatedSCIMKeyResponse> = await management.scimKey.create('t1', {
        ssoId: 'sso1',
        name: 'scim key',
        description: 'okta',
        expireTime: 2000000000,
        permittedIps: ['10.0.0.1', '192.168.1.0/24'],
      });

      expect(mockHttpClient.post).toHaveBeenCalledWith(
        apiPaths.scimKey.create,
        {
          tenantId: 't1',
          ssoId: 'sso1',
          name: 'scim key',
          description: 'okta',
          expireTime: 2000000000,
          permittedIps: ['10.0.0.1', '192.168.1.0/24'],
        },
        { disableRetry: true },
      );
      expect(resp).toEqual({
        code: 200,
        data: mockCreatedResponse,
        ok: true,
        response: httpResponse,
      });
    });

    it('should send only the tenant when no options are given', async () => {
      mockHttpClient.post.mockResolvedValue(mockHttpResponse(mockCreatedResponse));

      await management.scimKey.create('t1');

      expect(sentBody(mockHttpClient.post)).toStrictEqual({ tenantId: 't1' });
    });
  });

  describe('rotate', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = mockHttpResponse(mockCreatedResponse);
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<CreatedSCIMKeyResponse> = await management.scimKey.rotate('t1', {
        ssoId: 'sso1',
        name: 'scim key',
        expireTime: 2000000000,
        permittedIps: ['10.0.0.2'],
        revokeMode: 'deactivate',
      });

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.scimKey.rotate, {
        tenantId: 't1',
        ssoId: 'sso1',
        name: 'scim key',
        expireTime: 2000000000,
        permittedIps: ['10.0.0.2'],
        revokeMode: 1,
      });
      expect(resp).toEqual({
        code: 200,
        data: mockCreatedResponse,
        ok: true,
        response: httpResponse,
      });
    });

    it('should not send permittedIps or expireTime when they are omitted', async () => {
      mockHttpClient.post.mockResolvedValue(mockHttpResponse(mockCreatedResponse));

      await management.scimKey.rotate('t1');

      expect(sentBody(mockHttpClient.post)).toStrictEqual({ tenantId: 't1' });
    });

    it('should send an empty permittedIps list to clear the IPs', async () => {
      mockHttpClient.post.mockResolvedValue(mockHttpResponse(mockCreatedResponse));

      await management.scimKey.rotate('t1', { permittedIps: [] });

      expect(sentBody(mockHttpClient.post)).toStrictEqual({ tenantId: 't1', permittedIps: [] });
    });

    it.each(['deactive', 'toString'])(
      'should reject unknown revokeMode %s instead of falling back to delete',
      async (mode) => {
        const revokeMode = mode as SCIMKeyRevokeMode;
        await expect(management.scimKey.rotate('t1', { revokeMode })).rejects.toThrow(
          `Invalid revokeMode: ${mode}`,
        );
        await expect(management.scimKey.revoke('t1', { revokeMode })).rejects.toThrow(
          `Invalid revokeMode: ${mode}`,
        );
        expect(mockHttpClient.post).not.toHaveBeenCalled();
      },
    );

    it('should send revokeMode 0 for delete', async () => {
      mockHttpClient.post.mockResolvedValue(mockHttpResponse(mockCreatedResponse));

      await management.scimKey.rotate('t1', { revokeMode: 'delete' });

      expect(sentBody(mockHttpClient.post)).toStrictEqual({ tenantId: 't1', revokeMode: 0 });
    });
  });

  describe('update', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = mockHttpResponse({ key: mockAccessKey });
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<AccessKey> = await management.scimKey.update('t1', 'ak1', {
        ssoId: 'sso1',
        expireTime: 2000000000,
        permittedIps: ['10.0.0.1'],
      });

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.scimKey.update, {
        tenantId: 't1',
        ssoId: 'sso1',
        keyId: 'ak1',
        expireTime: 2000000000,
        permittedIps: ['10.0.0.1'],
      });
      expect(resp).toEqual({
        code: 200,
        data: mockAccessKey,
        ok: true,
        response: httpResponse,
      });
    });

    it('should not send expireTime or permittedIps when they are omitted', async () => {
      mockHttpClient.post.mockResolvedValue(mockHttpResponse({ key: mockAccessKey }));

      await management.scimKey.update('t1', 'ak1');

      expect(sentBody(mockHttpClient.post)).toStrictEqual({ tenantId: 't1', keyId: 'ak1' });
    });

    it('should send expireTime 0 and an empty permittedIps list', async () => {
      mockHttpClient.post.mockResolvedValue(mockHttpResponse({ key: mockAccessKey }));

      await management.scimKey.update('t1', 'ak1', { expireTime: 0, permittedIps: [] });

      expect(sentBody(mockHttpClient.post)).toStrictEqual({
        tenantId: 't1',
        keyId: 'ak1',
        expireTime: 0,
        permittedIps: [],
      });
    });
  });

  describe('revoke', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = mockHttpResponse({ revokedKeyIds: ['ak1', 'ak2'] });
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<string[]> = await management.scimKey.revoke('t1', {
        ssoId: 'sso1',
        revokeMode: 'deactivate',
      });

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.scimKey.revoke, {
        tenantId: 't1',
        ssoId: 'sso1',
        revokeMode: 1,
      });
      expect(resp).toEqual({
        code: 200,
        data: ['ak1', 'ak2'],
        ok: true,
        response: httpResponse,
      });
    });

    it('should send only the tenant and return an empty list when nothing was revoked', async () => {
      mockHttpClient.post.mockResolvedValue(mockHttpResponse({}));

      const resp = await management.scimKey.revoke('t1');

      expect(sentBody(mockHttpClient.post)).toStrictEqual({ tenantId: 't1' });
      expect(resp.data).toEqual([]);
    });
  });

  describe('activate', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = mockHttpResponse({ activatedKeyIds: ['ak1'] });
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<string[]> = await management.scimKey.activate('t1', ['ak1'], 'sso1');

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.scimKey.activate, {
        tenantId: 't1',
        ssoId: 'sso1',
        keyIds: ['ak1'],
      });
      expect(resp).toEqual({
        code: 200,
        data: ['ak1'],
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('load', () => {
    it('should send the tenant and SSO configuration as query params', async () => {
      const keys = [{ key: mockAccessKey, ssoId: 'sso1' }];
      const httpResponse = mockHttpResponse({ keys });
      mockHttpClient.get.mockResolvedValue(httpResponse);

      const resp: SdkResponse<SCIMKey[]> = await management.scimKey.load('t1', 'sso1');

      expect(mockHttpClient.get).toHaveBeenCalledWith(apiPaths.scimKey.load, {
        queryParams: { tenantId: 't1', ssoId: 'sso1' },
      });
      expect(resp).toEqual({
        code: 200,
        data: keys,
        ok: true,
        response: httpResponse,
      });
    });

    it('should send only the tenant when no SSO configuration is given', async () => {
      mockHttpClient.get.mockResolvedValue(mockHttpResponse({}));

      const resp = await management.scimKey.load('t1');

      expect(mockHttpClient.get).toHaveBeenCalledWith(apiPaths.scimKey.load, {
        queryParams: { tenantId: 't1' },
      });
      expect(resp.data).toEqual([]);
    });
  });
});
