import withManagement from '.';
import apiPaths from './paths';
import { mockHttpClient, resetMockHttpClient } from './testutils';

const management = withManagement(mockHttpClient);

describe('Management SSO', () => {
  afterEach(() => {
    jest.clearAllMocks();
    resetMockHttpClient();
  });

  describe('getSettings', () => {
    it('should send the correct request and receive correct response', async () => {
      const mockResponse = {
        tenantId: 'tenant-id',
        idpEntityId: 'idpEntityId',
        domain: 'some-domain.com',
        domains: ['some-domain.com', 'some-domain2.com'],
      };
      const httpResponse = {
        ok: true,
        json: () => mockResponse,
        clone: () => ({
          json: () => Promise.resolve(mockResponse),
        }),
        status: 200,
      };
      mockHttpClient.get.mockResolvedValue(httpResponse);

      const tenantId = 't1';
      const resp = await management.sso.getSettings(tenantId);

      expect(mockHttpClient.get).toHaveBeenCalledWith(apiPaths.sso.settings, {
        queryParams: { tenantId },
      });

      expect(resp).toEqual({
        code: 200,
        ok: true,
        response: httpResponse,
        data: mockResponse,
      });
    });
  });

  describe('deleteSettings', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        json: () => {},
        clone: () => ({
          json: () => Promise.resolve({}),
        }),
        status: 200,
      };
      mockHttpClient.delete.mockResolvedValue(httpResponse);

      const tenantId = 't1';
      const resp = await management.sso.deleteSettings(tenantId);

      expect(mockHttpClient.delete).toHaveBeenCalledWith(apiPaths.sso.settings, {
        queryParams: { tenantId },
      });

      expect(resp).toEqual({
        code: 200,
        ok: true,
        response: httpResponse,
        data: {},
      });
    });

    it('should send the correct request and receive correct response with sso id', async () => {
      const httpResponse = {
        ok: true,
        json: () => {},
        clone: () => ({
          json: () => Promise.resolve({}),
        }),
        status: 200,
      };
      mockHttpClient.delete.mockResolvedValue(httpResponse);

      const tenantId = 't1';
      const ssoId = 'somessoid';
      const resp = await management.sso.deleteSettings(tenantId, ssoId);

      expect(mockHttpClient.delete).toHaveBeenCalledWith(apiPaths.sso.settings, {
        queryParams: { tenantId, ssoId },
      });

      expect(resp).toEqual({
        code: 200,
        ok: true,
        response: httpResponse,
        data: {},
      });
    });
  });

  describe('configureSettings', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        clone: () => ({
          json: () => Promise.resolve(),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const tenantId = 't1';
      const idpURL = 'https://idp.com';
      const idpCert = 'cert';
      const entityId = 'e1';
      const redirectURL = 'https://redirect.com';
      const domains = ['domain.com', 'app.domain.com'];
      const resp = await management.sso.configureSettings(
        tenantId,
        idpURL,
        idpCert,
        entityId,
        redirectURL,
        domains,
      );

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.sso.settings, {
        tenantId,
        idpURL,
        idpCert,
        entityId,
        redirectURL,
        domains,
      });

      expect(resp).toEqual({
        code: 200,
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('configureMetadata', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        clone: () => ({
          json: () => Promise.resolve(),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const tenantId = 't1';
      const idpMetadataURL = 'https://idp.com';
      const redirectURL = 'https://redirect.com';
      const domains = ['domain.com', 'app.domain.com'];
      const resp = await management.sso.configureMetadata(
        tenantId,
        idpMetadataURL,
        redirectURL,
        domains,
      );

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.sso.metadata, {
        tenantId,
        idpMetadataURL,
        domains,
        redirectURL,
      });

      expect(resp).toEqual({
        code: 200,
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('configureMapping', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        clone: () => ({
          json: () => Promise.resolve(),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp = await management.sso.configureMapping(
        't1',
        [{ groups: ['g1', 'g2'], roleName: 'role1' }],
        { name: 'IDP_NAME', email: 'IDP_MAIL' },
        ['aa', 'bb'],
      );

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.sso.mapping, {
        tenantId: 't1',
        roleMappings: [{ groups: ['g1', 'g2'], roleName: 'role1' }],
        attributeMapping: { name: 'IDP_NAME', email: 'IDP_MAIL' },
        defaultSSORoles: ['aa', 'bb'],
      });

      expect(resp).toEqual({
        code: 200,
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('configureOIDCSettings', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        clone: () => ({
          json: () => Promise.resolve(),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp = await management.sso.configureOIDCSettings(
        't1',
        {
          clientId: 'cid',
          name: 'cn',
          attributeMapping: {
            email: 'em',
          },
          redirectUrl: 'http://redirect.com',
        },
        ['a.com', 'b.com'],
      );

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.sso.oidc.configure, {
        tenantId: 't1',
        settings: {
          clientId: 'cid',
          name: 'cn',
          userAttrMapping: {
            email: 'em',
          },
          redirectUrl: 'http://redirect.com',
        },
        domains: ['a.com', 'b.com'],
      });

      expect(resp).toEqual({
        code: 200,
        ok: true,
        response: httpResponse,
      });
    });

    it('should send the correct request and receive correct response with sso id', async () => {
      const httpResponse = {
        ok: true,
        clone: () => ({
          json: () => Promise.resolve(),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp = await management.sso.configureOIDCSettings(
        't1',
        {
          clientId: 'cid',
          name: 'cn',
          attributeMapping: {
            email: 'em',
          },
          redirectUrl: 'http://redirect.com',
        },
        ['a.com', 'b.com'],
        'somessoid',
      );

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.sso.oidc.configure, {
        tenantId: 't1',
        ssoId: 'somessoid',
        settings: {
          clientId: 'cid',
          name: 'cn',
          userAttrMapping: {
            email: 'em',
          },
          redirectUrl: 'http://redirect.com',
        },
        domains: ['a.com', 'b.com'],
      });

      expect(resp).toEqual({
        code: 200,
        ok: true,
        response: httpResponse,
      });
    });

    // false has to be sent rather than dropped as a falsy value, or PKCE could never be turned off.
    it.each([true, false])('should send usePkce %s when set', async (usePkce) => {
      mockHttpClient.post.mockResolvedValue({
        ok: true,
        clone: () => ({
          json: () => Promise.resolve(),
        }),
        status: 200,
      });

      await management.sso.configureOIDCSettings(
        't1',
        { clientId: 'cid', name: 'cn', usePkce },
        [],
        'somessoid',
      );

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.sso.oidc.configure, {
        tenantId: 't1',
        ssoId: 'somessoid',
        settings: { clientId: 'cid', name: 'cn', usePkce },
        domains: [],
      });
    });
  });

  describe('configureSAMLSettings', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        clone: () => ({
          json: () => Promise.resolve(),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp = await management.sso.configureSAMLSettings(
        't1',
        {
          idpUrl: 'https://idp.url',
          entityId: 'eid',
          idpCert: 'bsae64cert',
          spACSUrl: 'https://spacs.url',
          spEntityId: 'spentityid',
          defaultSSORoles: ['aa', 'bb'],
        },
        'http://redirect.com',
        ['a.com', 'b.com'],
      );

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.sso.saml.configure, {
        tenantId: 't1',
        settings: {
          idpUrl: 'https://idp.url',
          entityId: 'eid',
          idpCert: 'bsae64cert',
          spACSUrl: 'https://spacs.url',
          spEntityId: 'spentityid',
          defaultSSORoles: ['aa', 'bb'],
        },
        redirectUrl: 'http://redirect.com',
        domains: ['a.com', 'b.com'],
      });

      expect(resp).toEqual({
        code: 200,
        ok: true,
        response: httpResponse,
      });
    });

    it('should send the correct request and receive correct response with sso id', async () => {
      const httpResponse = {
        ok: true,
        clone: () => ({
          json: () => Promise.resolve(),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp = await management.sso.configureSAMLSettings(
        't1',
        {
          idpUrl: 'https://idp.url',
          entityId: 'eid',
          idpCert: 'bsae64cert',
          spACSUrl: 'https://spacs.url',
          spEntityId: 'spentityid',
        },
        'http://redirect.com',
        ['a.com', 'b.com'],
        'somessoid',
      );

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.sso.saml.configure, {
        tenantId: 't1',
        ssoId: 'somessoid',
        settings: {
          idpUrl: 'https://idp.url',
          entityId: 'eid',
          idpCert: 'bsae64cert',
          spACSUrl: 'https://spacs.url',
          spEntityId: 'spentityid',
        },
        redirectUrl: 'http://redirect.com',
        domains: ['a.com', 'b.com'],
      });

      expect(resp).toEqual({
        code: 200,
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('configureSAMLSettings disableSignRequest', () => {
    it.each([true, false])('should pass disableSignRequest=%s through', async (disable) => {
      const httpResponse = {
        ok: true,
        clone: () => ({
          json: () => Promise.resolve(),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      await management.sso.configureSAMLSettings('t1', {
        idpUrl: 'https://idp.url',
        entityId: 'eid',
        idpCert: 'bsae64cert',
        disableSignRequest: disable,
      });

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.sso.saml.configure, {
        tenantId: 't1',
        settings: {
          idpUrl: 'https://idp.url',
          entityId: 'eid',
          idpCert: 'bsae64cert',
          disableSignRequest: disable,
        },
        redirectUrl: undefined,
        domains: undefined,
      });
    });

    it.each([true, false])(
      'should pass disableSignRequest=%s through the metadata variant',
      async (disable) => {
        const httpResponse = {
          ok: true,
          clone: () => ({
            json: () => Promise.resolve(),
          }),
          status: 200,
        };
        mockHttpClient.post.mockResolvedValue(httpResponse);

        await management.sso.configureSAMLByMetadata('t1', {
          idpMetadataUrl: 'https://idp.url/metadata',
          disableSignRequest: disable,
        });

        expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.sso.saml.metadata, {
          tenantId: 't1',
          settings: {
            idpMetadataUrl: 'https://idp.url/metadata',
            disableSignRequest: disable,
          },
          redirectUrl: undefined,
          domains: undefined,
        });
      },
    );
  });

  describe('ignoreDomainVerification', () => {
    const okResponse = {
      ok: true,
      clone: () => ({
        json: () => Promise.resolve(),
      }),
      status: 200,
    };
    const configure = (ignore?: boolean) => [
      () =>
        management.sso.configureSAMLSettings(
          't1',
          { idpUrl: 'https://idp.url', entityId: 'eid', idpCert: 'cert' },
          undefined,
          ['example.com'],
          undefined,
          ignore,
        ),
      () =>
        management.sso.configureSAMLByMetadata(
          't1',
          { idpMetadataUrl: 'https://idp.url/metadata' },
          undefined,
          ['example.com'],
          undefined,
          ignore,
        ),
      () =>
        management.sso.configureOIDCSettings(
          't1',
          { name: 'oidc', clientId: 'cid' },
          ['example.com'],
          undefined,
          ignore,
        ),
    ];

    it('should send ignoreDomainVerification when true', async () => {
      mockHttpClient.post.mockResolvedValue(okResponse);
      const calls = configure(true);
      await Promise.all(calls.map((call) => call()));
      expect(mockHttpClient.post).toHaveBeenCalledTimes(calls.length);
      mockHttpClient.post.mock.calls.forEach(([, body]) => {
        expect(body.ignoreDomainVerification).toBe(true);
        expect(body.settings).not.toHaveProperty('ignoreDomainVerification');
      });
    });

    it('should omit ignoreDomainVerification when false or not set', async () => {
      mockHttpClient.post.mockResolvedValue(okResponse);
      const calls = [...configure(false), ...configure()];
      await Promise.all(calls.map((call) => call()));
      expect(mockHttpClient.post).toHaveBeenCalledTimes(calls.length);
      mockHttpClient.post.mock.calls.forEach(([, body]) => {
        expect(body).not.toHaveProperty('ignoreDomainVerification');
      });
    });
  });

  describe('configureSAMLByMetadata', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        clone: () => ({
          json: () => Promise.resolve(),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp = await management.sso.configureSAMLByMetadata(
        't1',
        {
          idpMetadataUrl: 'https://metadata.com',
          entityId: 'https://idp.example.com/entity',
          attributeMapping: { name: 'IDP_NAME', email: 'IDP_MAIL' },
          spACSUrl: 'https://spacs.url',
          spEntityId: 'spentityid',
          defaultSSORoles: ['aa', 'bb'],
        },
        'http://redirect.com',
        ['a.com', 'b.com'],
      );

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.sso.saml.metadata, {
        tenantId: 't1',
        settings: {
          idpMetadataUrl: 'https://metadata.com',
          entityId: 'https://idp.example.com/entity',
          attributeMapping: { name: 'IDP_NAME', email: 'IDP_MAIL' },
          spACSUrl: 'https://spacs.url',
          spEntityId: 'spentityid',
          defaultSSORoles: ['aa', 'bb'],
        },
        redirectUrl: 'http://redirect.com',
        domains: ['a.com', 'b.com'],
      });

      expect(resp).toEqual({
        code: 200,
        ok: true,
        response: httpResponse,
      });
    });

    it('should send the correct request and receive correct response with sso id', async () => {
      const httpResponse = {
        ok: true,
        clone: () => ({
          json: () => Promise.resolve(),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp = await management.sso.configureSAMLByMetadata(
        't1',
        {
          idpMetadataUrl: 'https://metadata.com',
          attributeMapping: { name: 'IDP_NAME', email: 'IDP_MAIL' },
          spACSUrl: 'https://spacs.url',
          spEntityId: 'spentityid',
        },
        'http://redirect.com',
        ['a.com', 'b.com'],
        'somessoid',
      );

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.sso.saml.metadata, {
        tenantId: 't1',
        ssoId: 'somessoid',
        settings: {
          idpMetadataUrl: 'https://metadata.com',
          attributeMapping: { name: 'IDP_NAME', email: 'IDP_MAIL' },
          spACSUrl: 'https://spacs.url',
          spEntityId: 'spentityid',
        },
        redirectUrl: 'http://redirect.com',
        domains: ['a.com', 'b.com'],
      });

      expect(resp).toEqual({
        code: 200,
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('replaceDefaultSSORoles', () => {
    const roleCases: [string, string[] | undefined, boolean][] = [
      ['an empty array', [], true],
      ['omitted roles', undefined, false],
      ['a non-empty array', ['aa'], false],
    ];

    beforeEach(() => {
      mockHttpClient.post.mockResolvedValue({
        ok: true,
        clone: () => ({
          json: () => Promise.resolve(),
        }),
        status: 200,
      });
    });

    const expectFlag = (body: Record<string, unknown>, expected: boolean) => {
      if (expected) {
        expect(body.replaceDefaultSSORoles).toBe(true);
      } else {
        expect(body).not.toHaveProperty('replaceDefaultSSORoles');
      }
    };

    it.each(roleCases)('configureMapping with %s', async (_, defaultSSORoles, expected) => {
      await management.sso.configureMapping('t1', undefined, undefined, defaultSSORoles);

      const [path, body] = mockHttpClient.post.mock.calls[0];
      expect(path).toBe(apiPaths.sso.mapping);
      expect(body.defaultSSORoles).toEqual(defaultSSORoles);
      expectFlag(body, expected);
    });

    it.each(roleCases)('configureOIDCSettings with %s', async (_, defaultSSORoles, expected) => {
      await management.sso.configureOIDCSettings('t1', {
        clientId: 'cid',
        name: 'cn',
        ...(defaultSSORoles ? { defaultSSORoles } : {}),
      });

      const [path, body] = mockHttpClient.post.mock.calls[0];
      expect(path).toBe(apiPaths.sso.oidc.configure);
      expect(body.settings.defaultSSORoles).toEqual(defaultSSORoles);
      expectFlag(body.settings, expected);
      expect(body).not.toHaveProperty('replaceDefaultSSORoles');
    });

    it.each(roleCases)('configureSAMLSettings with %s', async (_, defaultSSORoles, expected) => {
      const settings = {
        idpUrl: 'https://idp.url',
        entityId: 'eid',
        idpCert: 'bsae64cert',
        ...(defaultSSORoles ? { defaultSSORoles } : {}),
      };
      await management.sso.configureSAMLSettings('t1', settings);

      const [path, body] = mockHttpClient.post.mock.calls[0];
      expect(path).toBe(apiPaths.sso.saml.configure);
      expect(body.settings.defaultSSORoles).toEqual(defaultSSORoles);
      expectFlag(body.settings, expected);
      expect(body).not.toHaveProperty('replaceDefaultSSORoles');
      // the caller's settings object is never mutated
      expect(settings).not.toHaveProperty('replaceDefaultSSORoles');
    });

    it.each(roleCases)('configureSAMLByMetadata with %s', async (_, defaultSSORoles, expected) => {
      await management.sso.configureSAMLByMetadata('t1', {
        idpMetadataUrl: 'https://metadata.com',
        ...(defaultSSORoles ? { defaultSSORoles } : {}),
      });

      const [path, body] = mockHttpClient.post.mock.calls[0];
      expect(path).toBe(apiPaths.sso.saml.metadata);
      expect(body.settings.defaultSSORoles).toEqual(defaultSSORoles);
      expectFlag(body.settings, expected);
      expect(body).not.toHaveProperty('replaceDefaultSSORoles');
    });

    it('configureXAASettings never sends the flag', async () => {
      await management.sso.configureXAASettings('t1', { defaultSSORoles: [] });

      const [path, body] = mockHttpClient.post.mock.calls[0];
      expect(path).toBe(apiPaths.sso.xaa.settings);
      expect(body).not.toHaveProperty('replaceDefaultSSORoles');
    });
  });

  describe('replaceDefaultFgaRelations', () => {
    const relation = { resource: 'r1', relationDefinition: 'admin', namespace: 'company' };
    const relationCases: [string, (typeof relation)[] | undefined, boolean][] = [
      ['an empty array', [], true],
      ['omitted relations', undefined, false],
      ['a non-empty array', [relation], false],
    ];

    beforeEach(() => {
      mockHttpClient.post.mockResolvedValue({
        ok: true,
        clone: () => ({
          json: () => Promise.resolve(),
        }),
        status: 200,
      });
    });

    const expectFlag = (body: Record<string, unknown>, expected: boolean) => {
      if (expected) {
        expect(body.replaceDefaultFgaRelations).toBe(true);
      } else {
        expect(body).not.toHaveProperty('replaceDefaultFgaRelations');
      }
    };

    it.each(relationCases)(
      'configureOIDCSettings with %s',
      async (_, defaultFgaRelations, expected) => {
        await management.sso.configureOIDCSettings('t1', {
          clientId: 'cid',
          name: 'cn',
          ...(defaultFgaRelations ? { defaultFgaRelations } : {}),
        });

        const [path, body] = mockHttpClient.post.mock.calls[0];
        expect(path).toBe(apiPaths.sso.oidc.configure);
        expect(body.settings.defaultFgaRelations).toEqual(defaultFgaRelations);
        expectFlag(body.settings, expected);
      },
    );

    it.each(relationCases)(
      'configureSAMLSettings with %s',
      async (_, defaultFgaRelations, expected) => {
        const settings = {
          idpUrl: 'https://idp.url',
          entityId: 'eid',
          idpCert: 'bsae64cert',
          ...(defaultFgaRelations ? { defaultFgaRelations } : {}),
        };
        await management.sso.configureSAMLSettings('t1', settings);

        const [path, body] = mockHttpClient.post.mock.calls[0];
        expect(path).toBe(apiPaths.sso.saml.configure);
        expect(body.settings.defaultFgaRelations).toEqual(defaultFgaRelations);
        expectFlag(body.settings, expected);
        expect(settings).not.toHaveProperty('replaceDefaultFgaRelations');
      },
    );

    it.each(relationCases)(
      'configureSAMLByMetadata with %s',
      async (_, defaultFgaRelations, expected) => {
        await management.sso.configureSAMLByMetadata('t1', {
          idpMetadataUrl: 'https://metadata.com',
          ...(defaultFgaRelations ? { defaultFgaRelations } : {}),
        });

        const [path, body] = mockHttpClient.post.mock.calls[0];
        expect(path).toBe(apiPaths.sso.saml.metadata);
        expect(body.settings.defaultFgaRelations).toEqual(defaultFgaRelations);
        expectFlag(body.settings, expected);
      },
    );

    it.each(relationCases)(
      'configureXAASettings with %s',
      async (_, defaultFgaRelations, expected) => {
        await management.sso.configureXAASettings('t1', { defaultFgaRelations });

        const [path, body] = mockHttpClient.post.mock.calls[0];
        expect(path).toBe(apiPaths.sso.xaa.settings);
        expect(body.defaultFgaRelations).toEqual(defaultFgaRelations);
        expectFlag(body, expected);
      },
    );
  });

  describe('configureAuthType', () => {
    it('should disable a specific SSO configuration', async () => {
      const httpResponse = {
        ok: true,
        json: () => {},
        clone: () => ({
          json: () => Promise.resolve({}),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp = await management.sso.configureAuthType('t1', 'none', 'conf1');

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.sso.authType, {
        tenantId: 't1',
        authType: 'none',
        ssoId: 'conf1',
      });

      expect(resp).toEqual({
        code: 200,
        ok: true,
        response: httpResponse,
        data: {},
      });
    });

    it('should target the default configuration when no ssoId is given', async () => {
      const httpResponse = {
        ok: true,
        json: () => {},
        clone: () => ({
          json: () => Promise.resolve({}),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp = await management.sso.configureAuthType('t1', 'saml');

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.sso.authType, {
        tenantId: 't1',
        authType: 'saml',
      });

      expect(resp).toEqual({
        code: 200,
        ok: true,
        response: httpResponse,
        data: {},
      });
    });
  });

  describe('authenticationOnly on the SSO settings', () => {
    const okResponse = () => ({
      ok: true,
      json: () => {},
      clone: () => ({
        json: () => Promise.resolve({}),
      }),
      status: 200,
    });

    const samlSettings = {
      idpUrl: 'https://idp.example.com/sso',
      entityId: 'entity-id',
      idpCert: 'cert',
    };

    it('should classify a configuration through its SAML settings', async () => {
      mockHttpClient.post.mockResolvedValue(okResponse());

      await management.sso.configureSAMLSettings(
        't1',
        { ...samlSettings, authenticationOnly: true },
        '',
        [],
        'conf1',
      );

      expect(mockHttpClient.post).toHaveBeenCalledWith(
        apiPaths.sso.saml.configure,
        expect.objectContaining({
          settings: expect.objectContaining({ authenticationOnly: true }),
          ssoId: 'conf1',
        }),
      );
    });

    // false has to be sent rather than dropped as a falsy value, or the classification could never
    // be cleared once set.
    it('should send false when clearing the classification', async () => {
      mockHttpClient.post.mockResolvedValue(okResponse());

      await management.sso.configureSAMLSettings(
        't1',
        { ...samlSettings, authenticationOnly: false },
        '',
        [],
        'conf1',
      );

      expect(mockHttpClient.post).toHaveBeenCalledWith(
        apiPaths.sso.saml.configure,
        expect.objectContaining({
          settings: expect.objectContaining({ authenticationOnly: false }),
        }),
      );
    });

    // Left out it must not be sent at all, so an ordinary settings save keeps what is stored.
    it('should omit it when the caller says nothing', async () => {
      mockHttpClient.post.mockResolvedValue(okResponse());

      await management.sso.configureSAMLSettings('t1', samlSettings, '', [], 'conf1');

      const sent = mockHttpClient.post.mock.calls[0][1] as { settings: object };
      expect(sent.settings).not.toHaveProperty('authenticationOnly');
    });

    it('should classify a configuration through its OIDC settings', async () => {
      mockHttpClient.post.mockResolvedValue(okResponse());

      await management.sso.configureOIDCSettings(
        't1',
        { name: 'provider', clientId: 'client-id', authenticationOnly: true },
        [],
        'conf1',
      );

      expect(mockHttpClient.post).toHaveBeenCalledWith(
        apiPaths.sso.oidc.configure,
        expect.objectContaining({
          settings: expect.objectContaining({ authenticationOnly: true }),
        }),
      );
    });

    // The by-metadata save is its own endpoint, so it needs its own proof that the field travels.
    it('should classify a configuration through its SAML-by-metadata settings', async () => {
      mockHttpClient.post.mockResolvedValue(okResponse());

      await management.sso.configureSAMLByMetadata(
        't1',
        { idpMetadataUrl: 'https://idp.example.com/metadata', authenticationOnly: true },
        '',
        [],
        'conf1',
      );

      expect(mockHttpClient.post).toHaveBeenCalledWith(
        apiPaths.sso.saml.metadata,
        expect.objectContaining({
          settings: expect.objectContaining({ authenticationOnly: true }),
        }),
      );
    });

    // configureXAASettings picks fields explicitly rather than passing the settings object through,
    // so leaving it off that list drops the classification silently.
    it('should classify a configuration through its Cross-App Access settings', async () => {
      mockHttpClient.post.mockResolvedValue(okResponse());

      await management.sso.configureXAASettings(
        't1',
        { enabled: true, authenticationOnly: true },
        'conf1',
      );

      expect(mockHttpClient.post).toHaveBeenCalledWith(
        apiPaths.sso.xaa.settings,
        expect.objectContaining({ authenticationOnly: true }),
      );
    });

    it('should omit it from a Cross-App Access save that says nothing', async () => {
      mockHttpClient.post.mockResolvedValue(okResponse());

      await management.sso.configureXAASettings('t1', { enabled: true }, 'conf1');

      const sent = mockHttpClient.post.mock.calls[0][1] as object;
      expect(sent).not.toHaveProperty('authenticationOnly');
    });

    // transformSettingsResponse rebuilds the load response field by field, so the classification has
    // to survive it or every caller reads false.
    it('should decode authenticationOnly off a load response', async () => {
      const loaded = { ssoId: 'conf1', authenticationOnly: true, saml: {}, oidc: {} };
      mockHttpClient.get.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(loaded),
        clone: () => ({ json: () => Promise.resolve(loaded) }),
        status: 200,
      });

      const resp = await management.sso.loadSettings('t1', 'conf1');

      expect(resp.data.authenticationOnly).toBe(true);
    });
  });

  describe('jitDisabled on the SSO settings', () => {
    const okResponse = () => ({
      ok: true,
      json: () => {},
      clone: () => ({
        json: () => Promise.resolve({}),
      }),
      status: 200,
    });

    const saves = {
      saml: {
        path: apiPaths.sso.saml.configure,
        send: (jitDisabled?: boolean) =>
          management.sso.configureSAMLSettings(
            't1',
            {
              idpUrl: 'https://idp.example.com/sso',
              entityId: 'entity-id',
              idpCert: 'cert',
              ...(jitDisabled !== undefined ? { jitDisabled } : {}),
            },
            '',
            [],
            'conf1',
          ),
      },
      'saml metadata': {
        path: apiPaths.sso.saml.metadata,
        send: (jitDisabled?: boolean) =>
          management.sso.configureSAMLByMetadata(
            't1',
            {
              idpMetadataUrl: 'https://idp.example.com/metadata',
              ...(jitDisabled !== undefined ? { jitDisabled } : {}),
            },
            '',
            [],
            'conf1',
          ),
      },
      oidc: {
        path: apiPaths.sso.oidc.configure,
        send: (jitDisabled?: boolean) =>
          management.sso.configureOIDCSettings(
            't1',
            {
              name: 'provider',
              clientId: 'client-id',
              ...(jitDisabled !== undefined ? { jitDisabled } : {}),
            },
            [],
            'conf1',
          ),
      },
    };

    // false has to be sent rather than dropped as a falsy value, or JIT could never be turned back on.
    describe.each(Object.entries(saves))('%s', (_, { path, send }) => {
      it.each([true, false])('should send jitDisabled %s', async (jitDisabled) => {
        mockHttpClient.post.mockResolvedValue(okResponse());

        await send(jitDisabled);

        expect(mockHttpClient.post).toHaveBeenCalledWith(
          path,
          expect.objectContaining({
            settings: expect.objectContaining({ jitDisabled }),
            ssoId: 'conf1',
          }),
        );
      });

      // Left out it must not be sent at all, so an ordinary settings save keeps what is stored.
      it('should omit jitDisabled when the caller says nothing', async () => {
        mockHttpClient.post.mockResolvedValue(okResponse());

        await send();

        const sent = mockHttpClient.post.mock.calls[0][1] as { settings: object };
        expect(sent.settings).not.toHaveProperty('jitDisabled');
      });
    });

    it('should decode jitDisabled off a load response', async () => {
      const loaded = { ssoId: 'conf1', jitDisabled: true, saml: {}, oidc: {} };
      mockHttpClient.get.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(loaded),
        clone: () => ({ json: () => Promise.resolve(loaded) }),
        status: 200,
      });

      const resp = await management.sso.loadSettings('t1', 'conf1');

      expect(resp.data.jitDisabled).toBe(true);
    });
  });

  describe('acceptedAudiences on the SAML settings', () => {
    const okResponse = () => ({
      ok: true,
      json: () => {},
      clone: () => ({
        json: () => Promise.resolve({}),
      }),
      status: 200,
    });

    const saves = {
      saml: {
        path: apiPaths.sso.saml.configure,
        send: (acceptedAudiences?: string[]) =>
          management.sso.configureSAMLSettings(
            't1',
            {
              idpUrl: 'https://idp.example.com/sso',
              entityId: 'entity-id',
              idpCert: 'cert',
              ...(acceptedAudiences !== undefined ? { acceptedAudiences } : {}),
            },
            '',
            [],
            'conf1',
          ),
      },
      'saml metadata': {
        path: apiPaths.sso.saml.metadata,
        send: (acceptedAudiences?: string[]) =>
          management.sso.configureSAMLByMetadata(
            't1',
            {
              idpMetadataUrl: 'https://idp.example.com/metadata',
              ...(acceptedAudiences !== undefined ? { acceptedAudiences } : {}),
            },
            '',
            [],
            'conf1',
          ),
      },
    };

    describe.each(Object.entries(saves))('%s', (_, { path, send }) => {
      // Any list replaces the stored values. The empty list needs the flag most: without it the
      // server keeps the stored values, so they could never be cleared.
      it.each([[['https://previous-sp.example.com', '']], [[]]])(
        'should send %j with replaceAcceptedAudiences',
        async (acceptedAudiences) => {
          mockHttpClient.post.mockResolvedValue(okResponse());

          await send(acceptedAudiences);

          expect(mockHttpClient.post).toHaveBeenCalledWith(
            path,
            expect.objectContaining({
              settings: expect.objectContaining({
                acceptedAudiences,
                replaceAcceptedAudiences: true,
              }),
              ssoId: 'conf1',
            }),
          );
        },
      );

      // Left out, neither field may be sent, so an ordinary settings save keeps what is stored.
      it('should omit both fields when the caller says nothing', async () => {
        mockHttpClient.post.mockResolvedValue(okResponse());

        await send();

        const sent = mockHttpClient.post.mock.calls[0][1] as { settings: object };
        expect(sent.settings).not.toHaveProperty('acceptedAudiences');
        expect(sent.settings).not.toHaveProperty('replaceAcceptedAudiences');
      });
    });

    it('should not add the flag to the caller settings object', async () => {
      mockHttpClient.post.mockResolvedValue(okResponse());
      const settings = {
        idpUrl: 'https://idp.example.com/sso',
        entityId: 'entity-id',
        idpCert: 'cert',
        acceptedAudiences: [],
      };

      await management.sso.configureSAMLSettings('t1', settings);

      expect(settings).not.toHaveProperty('replaceAcceptedAudiences');
    });

    it('should decode acceptedAudiences off a load response', async () => {
      const loaded = {
        ssoId: 'conf1',
        saml: { acceptedAudiences: ['https://previous-sp.example.com', ''] },
      };
      mockHttpClient.get.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(loaded),
        clone: () => ({ json: () => Promise.resolve(loaded) }),
        status: 200,
      });

      const resp = await management.sso.loadSettings('t1', 'conf1');

      expect(resp.data.saml.acceptedAudiences).toEqual(['https://previous-sp.example.com', '']);
    });
  });

  describe('single logout on the SAML settings', () => {
    const okResponse = () => ({
      ok: true,
      json: () => {},
      clone: () => ({
        json: () => Promise.resolve({}),
      }),
      status: 200,
    });

    type SingleLogout = { singleLogoutEnabled?: boolean; idpSingleLogoutUrl?: string };

    const saves = {
      saml: {
        path: apiPaths.sso.saml.configure,
        send: (slo: SingleLogout) =>
          management.sso.configureSAMLSettings(
            't1',
            {
              idpUrl: 'https://idp.example.com/sso',
              entityId: 'entity-id',
              idpCert: 'cert',
              ...slo,
            },
            '',
            [],
            'conf1',
          ),
      },
      'saml metadata': {
        path: apiPaths.sso.saml.metadata,
        send: (slo: SingleLogout) =>
          management.sso.configureSAMLByMetadata(
            't1',
            {
              idpMetadataUrl: 'https://idp.example.com/metadata',
              ...slo,
            },
            '',
            [],
            'conf1',
          ),
      },
    };

    describe.each(Object.entries(saves))('%s', (_, { path, send }) => {
      // false and the empty URL have to be sent rather than dropped as falsy values, or single logout
      // could never be turned off and a stored IdP single logout URL could never be cleared.
      it.each([
        { singleLogoutEnabled: true, idpSingleLogoutUrl: 'https://idp.example.com/slo' },
        { singleLogoutEnabled: false, idpSingleLogoutUrl: '' },
      ])('should send %o', async (slo) => {
        mockHttpClient.post.mockResolvedValue(okResponse());

        await send(slo);

        expect(mockHttpClient.post).toHaveBeenCalledWith(
          path,
          expect.objectContaining({
            settings: expect.objectContaining(slo),
            ssoId: 'conf1',
          }),
        );
      });

      // Left out they must not be sent at all, so an ordinary settings save keeps what is stored.
      it('should omit them when the caller says nothing', async () => {
        mockHttpClient.post.mockResolvedValue(okResponse());

        await send({});

        const sent = mockHttpClient.post.mock.calls[0][1] as { settings: object };
        expect(sent.settings).not.toHaveProperty('singleLogoutEnabled');
        expect(sent.settings).not.toHaveProperty('idpSingleLogoutUrl');
      });
    });

    it('should decode the single logout settings off a load response', async () => {
      const loaded = {
        ssoId: 'conf1',
        saml: {
          singleLogoutEnabled: true,
          idpSingleLogoutUrl: 'https://idp.example.com/slo',
          spSingleLogoutUrl: 'https://api.descope.com/v1/auth/saml/slo',
        },
      };
      mockHttpClient.get.mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(loaded),
        clone: () => ({ json: () => Promise.resolve(loaded) }),
        status: 200,
      });

      const resp = await management.sso.loadSettings('t1', 'conf1');

      expect(resp.data.saml.singleLogoutEnabled).toBe(true);
      expect(resp.data.saml.idpSingleLogoutUrl).toBe('https://idp.example.com/slo');
      expect(resp.data.saml.spSingleLogoutUrl).toBe('https://api.descope.com/v1/auth/saml/slo');
    });
  });

  describe('newSettings', () => {
    it('should send the correct request and receive correct response', async () => {
      const mockResponse = {
        tenant: {
          id: 't1',
          name: 'nm',
        },
        oidc: {
          userAttrMapping: {
            name: 'uan',
          },
        },
        saml: {
          groupsMapping: [{ groups: ['g1', 'g2'], role: { id: 'rid', name: 'rname' } }],
          defaultSSORoles: ['aa', 'bb'],
        },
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
      const resp = await management.sso.newSettings('t1', 'somessoid', 'somessodisplayname');

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.sso.settingsNew, {
        tenantId: 't1',
        ssoId: 'somessoid',
        displayName: 'somessodisplayname',
      });

      expect(resp).toEqual({
        code: 200,
        ok: true,
        response: httpResponse,
        data: {
          tenant: {
            id: 't1',
            name: 'nm',
          },
          oidc: {
            attributeMapping: {
              name: 'uan',
            },
          },
          saml: {
            groupsMapping: [{ groups: ['g1', 'g2'], roleName: 'rname' }],
            defaultSSORoles: ['aa', 'bb'],
          },
        },
      });
    });
  });

  describe('loadSettings', () => {
    it('should send the correct request and receive correct response', async () => {
      const mockResponse = {
        tenant: {
          id: 't1',
          name: 'nm',
        },
        oidc: {
          userAttrMapping: {
            name: 'uan',
          },
          providerID: 'pidoidc',
          scimProviderID: 'scimidoidc',
          lastSuccessTestTime: 888,
          usePkce: true,
        },
        saml: {
          groupsMapping: [{ groups: ['g1', 'g2'], role: { id: 'rid', name: 'rname' } }],
          providerID: 'pidsaml',
          scimProviderID: 'scimidsaml',
          lastSuccessTestTime: 777,
        },
      };
      const httpResponse = {
        ok: true,
        json: () => mockResponse,
        clone: () => ({
          json: () => Promise.resolve(mockResponse),
        }),
        status: 200,
      };
      mockHttpClient.get.mockResolvedValue(httpResponse);
      const resp = await management.sso.loadSettings('t1');

      expect(mockHttpClient.get).toHaveBeenCalledWith(apiPaths.sso.settingsv2, {
        queryParams: {
          tenantId: 't1',
        },
      });

      expect(resp).toEqual({
        code: 200,
        ok: true,
        response: httpResponse,
        data: {
          tenant: {
            id: 't1',
            name: 'nm',
          },
          oidc: {
            attributeMapping: {
              name: 'uan',
            },
            providerID: 'pidoidc',
            scimProviderID: 'scimidoidc',
            lastSuccessTestTime: 888,
            usePkce: true,
          },
          saml: {
            groupsMapping: [{ groups: ['g1', 'g2'], roleName: 'rname' }],
            providerID: 'pidsaml',
            scimProviderID: 'scimidsaml',
            lastSuccessTestTime: 777,
          },
        },
      });
    });

    it('should send the correct request and receive correct response with sso id', async () => {
      const mockResponse = {
        tenant: {
          id: 't1',
          name: 'nm',
        },
        oidc: {
          userAttrMapping: {
            name: 'uan',
          },
        },
        saml: {
          groupsMapping: [{ groups: ['g1', 'g2'], role: { id: 'rid', name: 'rname' } }],
        },
      };
      const httpResponse = {
        ok: true,
        json: () => mockResponse,
        clone: () => ({
          json: () => Promise.resolve(mockResponse),
        }),
        status: 200,
      };
      mockHttpClient.get.mockResolvedValue(httpResponse);
      const resp = await management.sso.loadSettings('t1', 'somessoid');

      expect(mockHttpClient.get).toHaveBeenCalledWith(apiPaths.sso.settingsv2, {
        queryParams: {
          tenantId: 't1',
          ssoId: 'somessoid',
        },
      });

      expect(resp).toEqual({
        code: 200,
        ok: true,
        response: httpResponse,
        data: {
          tenant: {
            id: 't1',
            name: 'nm',
          },
          oidc: {
            attributeMapping: {
              name: 'uan',
            },
          },
          saml: {
            groupsMapping: [{ groups: ['g1', 'g2'], roleName: 'rname' }],
          },
        },
      });
    });
  });

  describe('loadAllSettings', () => {
    it('should send the correct request and receive correct response', async () => {
      const mockResponse = {
        SSOSettings: [
          {
            tenant: {
              id: 't1',
              name: 'nm',
            },
            oidc: {
              userAttrMapping: {
                name: 'uan',
              },
            },
            saml: {
              groupsMapping: [{ groups: ['g1', 'g2'], role: { id: 'rid', name: 'rname' } }],
            },
            ssoId: 'somessoid',
          },
        ],
      };
      const httpResponse = {
        ok: true,
        json: () => mockResponse,
        clone: () => ({
          json: () => Promise.resolve(mockResponse),
        }),
        status: 200,
      };
      mockHttpClient.get.mockResolvedValue(httpResponse);
      const resp = await management.sso.loadAllSettings('t1');

      expect(mockHttpClient.get).toHaveBeenCalledWith(apiPaths.sso.settingsAllV2, {
        queryParams: {
          tenantId: 't1',
        },
      });

      expect(resp).toEqual({
        code: 200,
        ok: true,
        response: httpResponse,
        data: [
          {
            tenant: {
              id: 't1',
              name: 'nm',
            },
            oidc: {
              attributeMapping: {
                name: 'uan',
              },
            },
            saml: {
              groupsMapping: [{ groups: ['g1', 'g2'], roleName: 'rname' }],
            },
            ssoId: 'somessoid',
          },
        ],
      });
    });
  });

  it('should send the correct request and receive correct response where there are no mappings', async () => {
    const mockResponse = {
      tenant: {
        id: 't1',
        name: 'nm',
      },
    };
    const httpResponse = {
      ok: true,
      json: () => mockResponse,
      clone: () => ({
        json: () => Promise.resolve(mockResponse),
      }),
      status: 200,
    };
    mockHttpClient.get.mockResolvedValue(httpResponse);
    const resp = await management.sso.loadSettings('t1');

    expect(mockHttpClient.get).toHaveBeenCalledWith(apiPaths.sso.settingsv2, {
      queryParams: {
        tenantId: 't1',
      },
    });

    expect(resp).toEqual({
      code: 200,
      ok: true,
      response: httpResponse,
      data: mockResponse,
    });
  });

  describe('configureSSORedirectURL', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        clone: () => ({
          json: () => Promise.resolve(),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp = await management.sso.configureSSORedirectURL(
        't1',
        'https://saml.redirect.com',
        'https://oauth.redirect.com',
        'somessoid',
      );

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.sso.redirect, {
        tenantId: 't1',
        samlRedirectUrl: 'https://saml.redirect.com',
        oauthRedirectUrl: 'https://oauth.redirect.com',
        ssoId: 'somessoid',
      });

      expect(resp).toEqual({
        code: 200,
        ok: true,
        response: httpResponse,
      });
    });

    it('should only send the provided redirect url', async () => {
      const httpResponse = {
        ok: true,
        clone: () => ({
          json: () => Promise.resolve(),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      await management.sso.configureSSORedirectURL('t1', 'https://saml.redirect.com');

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.sso.redirect, {
        tenantId: 't1',
        samlRedirectUrl: 'https://saml.redirect.com',
      });
    });
  });

  describe('recalculateSSOMappings', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        clone: () => ({
          json: () => Promise.resolve(),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp = await management.sso.recalculateSSOMappings('t1', 'somessoid');

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.sso.recalculateMappings, {
        tenantId: 't1',
        ssoId: 'somessoid',
      });

      expect(resp).toEqual({
        code: 200,
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('configureXAASettings', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        clone: () => ({
          json: () => Promise.resolve(),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp = await management.sso.configureXAASettings('t1', {
        enabled: true,
        settings: {
          issuers: {
            'https://issuer.example.com': {
              jwksUri: 'https://issuer.example.com/jwks',
              signAlgorithm: 'RS256',
              jitDisabled: true,
              attributeMapping: { email: 'email', group: 'groups' },
            },
          },
          jwtBearerGrantTypeAudienceToUse: 'clientId',
        },
        roleMappings: [{ groups: ['g1'], roleName: 'role1' }],
        defaultSSORoles: ['Member'],
        groupsPriority: ['g1'],
        groupPriorityEnabled: true,
        allowOverrideRoles: true,
      });

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.sso.xaa.settings, {
        tenantId: 't1',
        enabled: true,
        settings: {
          issuers: {
            'https://issuer.example.com': {
              jwksUri: 'https://issuer.example.com/jwks',
              signAlgorithm: 'RS256',
              jitDisabled: true,
              attributeMapping: { email: 'email', group: 'groups' },
            },
          },
          jwtBearerGrantTypeAudienceToUse: 'clientId',
        },
        roleMappings: [{ groups: ['g1'], roleName: 'role1' }],
        defaultSSORoles: ['Member'],
        fgaMappings: undefined,
        groupsPriority: ['g1'],
        groupPriorityEnabled: true,
        allowOverrideRoles: true,
      });

      expect(resp).toEqual({
        code: 200,
        ok: true,
        response: httpResponse,
      });
    });

    it('should send ssoId when provided', async () => {
      const httpResponse = {
        ok: true,
        clone: () => ({
          json: () => Promise.resolve(),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      await management.sso.configureXAASettings(
        't1',
        {
          enabled: true,
          settings: { issuers: { 'https://issuer.example.com': { jwksUri: 'https://jwks' } } },
        },
        'somessoid',
      );

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.sso.xaa.settings, {
        tenantId: 't1',
        ssoId: 'somessoid',
        enabled: true,
        settings: { issuers: { 'https://issuer.example.com': { jwksUri: 'https://jwks' } } },
        roleMappings: undefined,
        defaultSSORoles: undefined,
        fgaMappings: undefined,
        groupsPriority: undefined,
        groupPriorityEnabled: undefined,
        allowOverrideRoles: undefined,
      });
    });
  });

  describe('loadXAASettings', () => {
    it('should send the correct request and receive correct response', async () => {
      const mockResponse = {
        ssoId: 'somessoid',
        enabled: true,
        settings: {
          issuers: {
            'https://issuer.example.com': { jwksUri: 'https://jwks', signAlgorithm: 'RS256' },
          },
        },
        groupsMapping: [{ role: { id: 'r1', name: 'role1' }, groups: ['g1'] }],
        defaultSSORoles: ['Member'],
        providerID: 'okta',
        audience: 'https://api.descope.com/v1/apps/P1',
      };
      const httpResponse = {
        ok: true,
        json: () => mockResponse,
        clone: () => ({
          json: () => Promise.resolve(mockResponse),
        }),
        status: 200,
      };
      mockHttpClient.get.mockResolvedValue(httpResponse);

      const resp = await management.sso.loadXAASettings('t1', 'somessoid');
      // providerID round-trips through transformXAASettingsResponse (no explicit copy needed).
      expect(resp.data?.providerID).toBe('okta');
      // Read-only, project-level: no tenant segment - the tenant travels in the aud_tenant claim.
      expect(resp.data?.audience).toBe('https://api.descope.com/v1/apps/P1');

      expect(mockHttpClient.get).toHaveBeenCalledWith(apiPaths.sso.xaa.settings, {
        queryParams: { tenantId: 't1', ssoId: 'somessoid' },
      });

      expect(resp).toEqual({
        code: 200,
        ok: true,
        response: httpResponse,
        data: mockResponse,
      });
    });
  });

  describe('loadAllXAASettings', () => {
    it('should send the correct request and unwrap the XAASettings array', async () => {
      const mockResponse = {
        XAASettings: [
          { ssoId: 'sso1', enabled: true },
          { ssoId: 'sso2', enabled: false },
        ],
      };
      const httpResponse = {
        ok: true,
        json: () => mockResponse,
        clone: () => ({
          json: () => Promise.resolve(mockResponse),
        }),
        status: 200,
      };
      mockHttpClient.get.mockResolvedValue(httpResponse);

      const resp = await management.sso.loadAllXAASettings('t1');

      expect(mockHttpClient.get).toHaveBeenCalledWith(apiPaths.sso.xaa.settingsAll, {
        queryParams: { tenantId: 't1' },
      });

      expect(resp).toEqual({
        code: 200,
        ok: true,
        response: httpResponse,
        data: [
          { ssoId: 'sso1', enabled: true },
          { ssoId: 'sso2', enabled: false },
        ],
      });
    });
  });

  describe('deleteXAASettings', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        json: () => {},
        clone: () => ({
          json: () => Promise.resolve({}),
        }),
        status: 200,
      };
      mockHttpClient.delete.mockResolvedValue(httpResponse);

      const resp = await management.sso.deleteXAASettings('t1', 'somessoid');

      expect(mockHttpClient.delete).toHaveBeenCalledWith(apiPaths.sso.xaa.settings, {
        queryParams: { tenantId: 't1', ssoId: 'somessoid' },
      });

      expect(resp).toEqual({
        code: 200,
        ok: true,
        response: httpResponse,
        data: {},
      });
    });
  });
});
