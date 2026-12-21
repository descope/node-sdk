import { SdkResponse } from '@descope/core-js-sdk';
import withManagement from '.';
import apiPaths from './paths';
import {
  CreateTenantResponse,
  GenerateSSOConfigurationLinkResponse,
  Tenant,
  TenantDomainVerificationRecordResponse,
  TenantSettings,
  VerifyTenantDomainResponse,
} from './types';
import { mockHttpClient, resetMockHttpClient } from './testutils';

const management = withManagement(mockHttpClient);

const mockTenantCreateResponse = {
  tenantId: 'foo',
};

const mockTenants = [
  { id: 't1', name: 'name1', selfProvisioningDomains: ['domain1.com'], createdTime: 1 },
  { id: 't2', name: 'name2', selfProvisioningDomains: ['domain2.com'], createdTime: 1 },
  { id: 't3', name: 'name3', selfProvisioningDomains: ['domain3.com'], createdTime: 1 },
];

const mockSettings: TenantSettings = {
  domains: ['domain1.com'],
  selfProvisioningDomains: ['domain1.com'],
  enabled: true,
  refreshTokenExpiration: 12,
  refreshTokenExpirationUnit: 'days',
  sessionTokenExpiration: 10,
  sessionTokenExpirationUnit: 'minutes',
  enableInactivity: true,
  JITDisabled: false,
  inactivityTime: 10,
  inactivityTimeUnit: 'minutes',
};

const mockAllTenantsResponse = {
  tenants: mockTenants,
};

describe('Management Tenant', () => {
  afterEach(() => {
    jest.clearAllMocks();
    resetMockHttpClient();
  });

  describe('create', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockTenantCreateResponse,
        clone: () => ({
          json: () => Promise.resolve(mockTenantCreateResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<CreateTenantResponse> = await management.tenant.create(
        'name',
        ['d1'],
        { customAttr: 'value' },
        true,
        true,
        'p',
        'none',
      );

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.tenant.create, {
        name: 'name',
        selfProvisioningDomains: ['d1'],
        customAttributes: { customAttr: 'value' },
        enforceSSO: true,
        disabled: true,
        parent: 'p',
        roleInheritance: 'none',
      });

      expect(resp).toEqual({
        code: 200,
        data: mockTenantCreateResponse,
        ok: true,
        response: httpResponse,
      });
    });

    it('should send the correct request with parent parameter', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockTenantCreateResponse,
        clone: () => ({
          json: () => Promise.resolve(mockTenantCreateResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<CreateTenantResponse> = await management.tenant.create(
        'child-tenant',
        ['child.example.com'],
        { type: 'department' },
        false,
        false,
        'parent-tenant-id',
        'userOnly',
      );

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.tenant.create, {
        name: 'child-tenant',
        selfProvisioningDomains: ['child.example.com'],
        customAttributes: { type: 'department' },
        enforceSSO: false,
        disabled: false,
        parent: 'parent-tenant-id',
        roleInheritance: 'userOnly',
      });

      expect(resp).toEqual({
        code: 200,
        data: mockTenantCreateResponse,
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('createWithId', () => {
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

      const resp: SdkResponse<CreateTenantResponse> = await management.tenant.createWithId(
        't1',
        'name',
        ['d1'],
        { customAttr: 'value' },
        true,
        true,
        'p',
        '',
      );

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.tenant.create, {
        id: 't1',
        name: 'name',
        selfProvisioningDomains: ['d1'],
        customAttributes: { customAttr: 'value' },
        enforceSSO: true,
        disabled: true,
        parent: 'p',
        roleInheritance: '',
      });

      expect(resp).toEqual({
        code: 200,
        data: {},
        ok: true,
        response: httpResponse,
      });
    });

    it('should send the correct request with parent parameter', async () => {
      const httpResponse = {
        ok: true,
        json: () => {},
        clone: () => ({
          json: () => Promise.resolve({}),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<CreateTenantResponse> = await management.tenant.createWithId(
        'custom-child-id',
        'child-tenant',
        ['child.example.com'],
        { type: 'department' },
        false,
        false,
        'parent-tenant-id',
      );

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.tenant.create, {
        id: 'custom-child-id',
        name: 'child-tenant',
        selfProvisioningDomains: ['child.example.com'],
        customAttributes: { type: 'department' },
        enforceSSO: false,
        disabled: false,
        parent: 'parent-tenant-id',
      });

      expect(resp).toEqual({
        code: 200,
        data: {},
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('update', () => {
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

      const resp = await management.tenant.update(
        't1',
        'name',
        ['d1'],
        { customAttr: 'value' },
        true,
        true,
        'none',
      );

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.tenant.update, {
        id: 't1',
        name: 'name',
        selfProvisioningDomains: ['d1'],
        customAttributes: { customAttr: 'value' },
        enforceSSO: true,
        disabled: true,
        roleInheritance: 'none',
      });

      expect(resp).toEqual({
        code: 200,
        data: {},
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('updateDefaultRoles', () => {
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

      const resp = await management.tenant.updateDefaultRoles('t1', ['role1', 'role2']);

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.tenant.updateDefaultRoles, {
        id: 't1',
        defaultRoles: ['role1', 'role2'],
      });

      expect(resp).toEqual({
        code: 200,
        data: {},
        ok: true,
        response: httpResponse,
      });
    });

    it('should send empty array to clear default roles', async () => {
      const httpResponse = {
        ok: true,
        json: () => {},
        clone: () => ({
          json: () => Promise.resolve({}),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp = await management.tenant.updateDefaultRoles('t1', []);

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.tenant.updateDefaultRoles, {
        id: 't1',
        defaultRoles: [],
      });

      expect(resp).toEqual({
        code: 200,
        data: {},
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('patchTenant', () => {
    it('should send the correct request and receive correct response for a full call', async () => {
      const httpResponse = {
        ok: true,
        json: () => {},
        clone: () => ({
          json: () => Promise.resolve({}),
        }),
        status: 200,
      };
      mockHttpClient.patch.mockResolvedValue(httpResponse);

      const resp = await management.tenant.patchTenant('t1', {
        name: 'name',
        selfProvisioningDomains: ['d1'],
        customAttributes: { customAttr: 'value' },
        authType: 'saml',
        disabled: true,
        enforceSSO: true,
        enforceSSOExclusions: ['e1'],
        federatedAppIds: ['app1'],
        roleInheritance: 'none',
      });

      expect(mockHttpClient.patch).toHaveBeenCalledWith(apiPaths.tenant.patch, {
        id: 't1',
        name: 'name',
        selfProvisioningDomains: ['d1'],
        customAttributes: { customAttr: 'value' },
        authType: 'saml',
        disabled: true,
        enforceSSO: true,
        enforceSSOExclusions: ['e1'],
        federatedAppIds: ['app1'],
        roleInheritance: 'none',
      });

      expect(resp).toEqual({
        code: 200,
        data: {},
        ok: true,
        response: httpResponse,
      });
    });

    it('should send only the id when no options are provided', async () => {
      const httpResponse = {
        ok: true,
        json: () => {},
        clone: () => ({
          json: () => Promise.resolve({}),
        }),
        status: 200,
      };
      mockHttpClient.patch.mockResolvedValue(httpResponse);

      const resp = await management.tenant.patchTenant('t1');

      expect(mockHttpClient.patch).toHaveBeenCalledWith(apiPaths.tenant.patch, {
        id: 't1',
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

      const resp = await management.tenant.delete('t1', true);

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.tenant.delete, {
        id: 't1',
        cascade: true,
      });

      expect(resp).toEqual({
        code: 200,
        data: {},
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('load', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockTenants[0],
        clone: () => ({
          json: () => Promise.resolve(mockTenants[0]),
        }),
        status: 200,
      };
      mockHttpClient.get.mockResolvedValue(httpResponse);

      const resp: SdkResponse<Tenant> = await management.tenant.load(mockTenants[0].id);

      expect(mockHttpClient.get).toHaveBeenCalledWith(apiPaths.tenant.load, {
        queryParams: { id: mockTenants[0].id },
      });

      expect(resp).toEqual({
        code: 200,
        data: mockTenants[0],
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('loadAll', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockAllTenantsResponse,
        clone: () => ({
          json: () => Promise.resolve(mockAllTenantsResponse),
        }),
        status: 200,
      };
      mockHttpClient.get.mockResolvedValue(httpResponse);

      const resp: SdkResponse<Tenant[]> = await management.tenant.loadAll();

      expect(mockHttpClient.get).toHaveBeenCalledWith(apiPaths.tenant.loadAll, {});

      expect(resp).toEqual({
        code: 200,
        data: mockTenants,
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('searchAll', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockAllTenantsResponse,
        clone: () => ({
          json: () => Promise.resolve(mockAllTenantsResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<Tenant[]> = await management.tenant.searchAll(
        ['t1', 't2'],
        ['name1'],
        ['domain1.com'],
        { customAttr: 'value' },
      );

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.tenant.searchAll, {
        tenantIds: ['t1', 't2'],
        tenantNames: ['name1'],
        tenantSelfProvisioningDomains: ['domain1.com'],
        customAttributes: { customAttr: 'value' },
      });

      expect(resp).toEqual({
        code: 200,
        data: mockTenants,
        ok: true,
        response: httpResponse,
      });
    });

    it('should send the correct request with parentTenantId parameter', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockAllTenantsResponse,
        clone: () => ({
          json: () => Promise.resolve(mockAllTenantsResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<Tenant[]> = await management.tenant.searchAll(
        undefined,
        undefined,
        undefined,
        undefined,
        'parent-tenant-id',
      );

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.tenant.searchAll, {
        tenantIds: undefined,
        tenantNames: undefined,
        tenantSelfProvisioningDomains: undefined,
        customAttributes: undefined,
        parentTenantId: 'parent-tenant-id',
      });

      expect(resp).toEqual({
        code: 200,
        data: mockTenants,
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('getSettings', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockSettings,
        clone: () => ({
          json: () => Promise.resolve(mockSettings),
        }),
        status: 200,
      };
      mockHttpClient.get.mockResolvedValue(httpResponse);

      const resp: SdkResponse<TenantSettings> = await management.tenant.getSettings('test');

      expect(mockHttpClient.get).toHaveBeenCalledWith(apiPaths.tenant.settings, {
        queryParams: { id: 'test' },
      });

      expect(resp).toEqual({
        code: 200,
        data: mockSettings,
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('configureSettings', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        json: () => {},
        clone: () => ({
          json: () => Promise.resolve(),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<never> = await management.tenant.configureSettings(
        'test',
        mockSettings,
      );

      expect(mockHttpClient.post).toHaveBeenCalledWith(
        apiPaths.tenant.settings,
        { ...mockSettings, tenantId: 'test' },
        {},
      );

      expect(resp).toEqual({
        code: 200,
        data: undefined,
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('configureSettings ignoreDomainVerification', () => {
    const okResponse = {
      ok: true,
      json: () => {},
      clone: () => ({
        json: () => Promise.resolve(),
      }),
      status: 200,
    };

    it('should send ignoreDomainVerification when true', async () => {
      mockHttpClient.post.mockResolvedValue(okResponse);
      await management.tenant.configureSettings('test', {
        ...mockSettings,
        domains: ['example.com'],
        ignoreDomainVerification: true,
      });
      const body = mockHttpClient.post.mock.calls[0][1];
      expect(body.ignoreDomainVerification).toBe(true);
      expect(body.domains).toEqual(['example.com']);
    });

    it('should omit ignoreDomainVerification when false', async () => {
      mockHttpClient.post.mockResolvedValue(okResponse);
      await management.tenant.configureSettings('test', {
        ...mockSettings,
        ignoreDomainVerification: false,
      });
      const body = mockHttpClient.post.mock.calls[0][1];
      expect(body).not.toHaveProperty('ignoreDomainVerification');
    });
  });

  describe('generateSSOConfigurationLink', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        json: () => ({
          adminSSOConfigurationLink: 'some link',
        }),
        clone: () => ({
          json: () => Promise.resolve({ adminSSOConfigurationLink: 'some link' }),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<GenerateSSOConfigurationLinkResponse> =
        await management.tenant.generateSSOConfigurationLink('test', 60 * 60 * 24);

      expect(mockHttpClient.post).toHaveBeenCalledWith(
        apiPaths.tenant.generateSSOConfigurationLink,
        { tenantId: 'test', expireTime: 60 * 60 * 24 },
        {},
      );

      expect(resp).toEqual({
        code: 200,
        data: { adminSSOConfigurationLink: 'some link' },
        ok: true,
        response: httpResponse,
      });
    });

    it('should send the correct request and receive correct response with sso id', async () => {
      const httpResponse = {
        ok: true,
        json: () => ({
          adminSSOConfigurationLink: 'some link',
        }),
        clone: () => ({
          json: () => Promise.resolve({ adminSSOConfigurationLink: 'some link' }),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<GenerateSSOConfigurationLinkResponse> =
        await management.tenant.generateSSOConfigurationLink(
          'test',
          60 * 60 * 24,
          'some-ssoid',
          'some-email@aa.com',
          'some-template-id',
        );

      expect(mockHttpClient.post).toHaveBeenCalledWith(
        apiPaths.tenant.generateSSOConfigurationLink,
        {
          tenantId: 'test',
          expireTime: 60 * 60 * 24,
          ssoId: 'some-ssoid',
          email: 'some-email@aa.com',
          templateId: 'some-template-id',
        },
        {},
      );

      expect(resp).toEqual({
        code: 200,
        data: { adminSSOConfigurationLink: 'some link' },
        ok: true,
        response: httpResponse,
      });
    });

    it('should send the actorId when provided', async () => {
      const httpResponse = {
        ok: true,
        json: () => ({
          adminSSOConfigurationLink: 'some link',
        }),
        clone: () => ({
          json: () => Promise.resolve({ adminSSOConfigurationLink: 'some link' }),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      await management.tenant.generateSSOConfigurationLink(
        'test',
        60 * 60 * 24,
        undefined,
        undefined,
        undefined,
        'admin-actor-1',
      );

      expect(mockHttpClient.post).toHaveBeenCalledWith(
        apiPaths.tenant.generateSSOConfigurationLink,
        {
          tenantId: 'test',
          expireTime: 60 * 60 * 24,
          actorId: 'admin-actor-1',
        },
        {},
      );
    });
  });

  describe('revokeSSOConfigurationLink', () => {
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

      const resp = await management.tenant.revokeSSOConfigurationLink('test', 'somessoid');

      expect(mockHttpClient.post).toHaveBeenCalledWith(
        apiPaths.tenant.revokeSSOConfigurationLink,
        {
          tenantId: 'test',
          ssoId: 'somessoid',
        },
        {},
      );

      expect(resp).toEqual({
        code: 200,
        data: {},
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('getDomainVerificationRecord', () => {
    it('should send the correct request and receive correct response', async () => {
      const record = {
        domain: 'example.com',
        txtValues: ['descope-verification=abc', 'descope-verification=def'],
      };
      const httpResponse = {
        ok: true,
        json: () => record,
        clone: () => ({
          json: () => Promise.resolve(record),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<TenantDomainVerificationRecordResponse> =
        await management.tenant.getDomainVerificationRecord('test', 'example.com');

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.tenant.domainVerificationRecord, {
        tenantId: 'test',
        domain: 'example.com',
      });

      expect(resp).toEqual({
        code: 200,
        data: record,
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('verifyDomain', () => {
    it('should send the correct request and receive correct response', async () => {
      const result = { domain: 'example.com', verified: true };
      const httpResponse = {
        ok: true,
        json: () => result,
        clone: () => ({
          json: () => Promise.resolve(result),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<VerifyTenantDomainResponse> = await management.tenant.verifyDomain(
        'test',
        'example.com',
      );

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.tenant.verifyDomain, {
        tenantId: 'test',
        domain: 'example.com',
      });

      expect(resp).toEqual({
        code: 200,
        data: result,
        ok: true,
        response: httpResponse,
      });
    });
  });
});
