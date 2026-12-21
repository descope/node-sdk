import { SdkResponse, transformResponse, HttpClient } from '@descope/core-js-sdk';
import apiPaths from './paths';
import {
  RoleMappings,
  AttributeMapping,
  SSOSettingsResponse,
  SSOOIDCSettings,
  SSOSAMLSettings,
  SSOSAMLByMetadataSettings,
  SSOSettings,
  SSOAuthType,
  XAASettings,
  XAASettingsResponse,
} from './types';

function transformSettingsResponse(data) {
  const readySettings = data as any;
  if (readySettings.oidc) {
    readySettings.oidc = {
      ...readySettings.oidc,
      attributeMapping: readySettings.oidc.userAttrMapping,
    };
    delete readySettings.oidc.userAttrMapping;
  }
  if (readySettings.saml?.groupsMapping) {
    readySettings.saml.groupsMapping = readySettings.saml?.groupsMapping.map((gm: any) => {
      const rm = gm;
      rm.roleName = rm.role.name;
      delete rm.role;
      return rm;
    });
  }
  return readySettings;
}

function transformAllSettingsResponse(data) {
  const readySettings = data.SSOSettings as any[];
  const res = [];
  readySettings.forEach((setting) => res.push(transformSettingsResponse(setting)));
  return res;
}

// Rename each loaded group->role mapping's `role.name` to `roleName` (dropping `role`), matching the
// SAML transform above, so a loaded XAA config's groupsMapping round-trips back into configureXAASettings.
function transformXAASettingsResponse(setting: any): XAASettingsResponse {
  const ready = setting;
  if (ready?.groupsMapping) {
    ready.groupsMapping = ready.groupsMapping.map((gm: any) => {
      const rm = gm;
      rm.roleName = rm.role.name;
      delete rm.role;
      return rm;
    });
  }
  // providerID passes through unchanged (ready === setting); no transform needed.
  return ready;
}

function transformAllXAASettingsResponse(data): XAASettingsResponse[] {
  return ((data.XAASettings as XAASettingsResponse[]) ?? []).map(transformXAASettingsResponse);
}

// The API cannot tell an empty defaultSSORoles from an omitted one and keeps the stored roles for
// both, so an explicit empty list is flagged with replaceDefaultSSORoles to clear them. The flag is
// added only then: servers that predate it reject unknown fields.
function withReplaceDefaultSSORoles<T extends { defaultSSORoles?: string[] }>(body: T): T {
  if (Array.isArray(body.defaultSSORoles) && body.defaultSSORoles.length === 0) {
    return { ...body, replaceDefaultSSORoles: true };
  }
  return body;
}

// Same as defaultSSORoles: an explicit empty defaultFgaRelations is flagged with
// replaceDefaultFgaRelations so it clears the stored relations.
function withReplaceDefaultFgaRelations<T extends { defaultFgaRelations?: unknown[] }>(body: T): T {
  if (Array.isArray(body.defaultFgaRelations) && body.defaultFgaRelations.length === 0) {
    return { ...body, replaceDefaultFgaRelations: true };
  }
  return body;
}

// An empty acceptedAudiences on its own keeps the stored values, so every list the caller passes is
// flagged with replaceAcceptedAudiences: it then replaces what is stored, and an empty list clears it.
// Both fields are left out when the caller passes none, so an ordinary settings save keeps them.
function withReplaceAcceptedAudiences<T extends { acceptedAudiences?: string[] }>(body: T): T {
  if (Array.isArray(body.acceptedAudiences)) {
    return { ...body, replaceAcceptedAudiences: true };
  }
  return body;
}

const withSSOSettings = (httpClient: HttpClient) => ({
  /**
   * @deprecated  Use loadSettings instead
   */
  getSettings: (tenantId: string): Promise<SdkResponse<SSOSettingsResponse>> =>
    transformResponse<SSOSettingsResponse>(
      httpClient.get(apiPaths.sso.settings, {
        queryParams: { tenantId },
      }),
      (data) => data,
    ),
  newSettings: (
    tenantId: string,
    ssoId: string,
    displayName: string,
  ): Promise<SdkResponse<SSOSettings>> =>
    transformResponse<SSOSettings>(
      httpClient.post(apiPaths.sso.settingsNew, {
        tenantId,
        ...(ssoId ? { ssoId } : {}),
        displayName,
      }),
      (data) => transformSettingsResponse(data),
    ),
  deleteSettings: (tenantId: string, ssoId?: string): Promise<SdkResponse<never>> =>
    transformResponse(
      httpClient.delete(apiPaths.sso.settings, {
        queryParams: { tenantId, ...(ssoId ? { ssoId } : {}) },
      }),
    ),
  /**
   * @deprecated  Use configureSAMLSettings or configureOIDCSettings instead
   */
  configureSettings: (
    tenantId: string,
    idpURL: string,
    idpCert: string,
    entityId: string,
    redirectURL: string,
    domains: string[],
  ): Promise<SdkResponse<never>> =>
    transformResponse(
      httpClient.post(apiPaths.sso.settings, {
        tenantId,
        idpURL,
        entityId,
        idpCert,
        redirectURL,
        domains,
      }),
    ),
  /**
   * @deprecated  Use configureSAMLByMetadata instead
   */
  configureMetadata: (
    tenantId: string,
    idpMetadataURL: string,
    redirectURL: string,
    domains: string[],
  ): Promise<SdkResponse<never>> =>
    transformResponse(
      httpClient.post(apiPaths.sso.metadata, { tenantId, idpMetadataURL, redirectURL, domains }),
    ),
  /**
   * @deprecated  Use configureSAMLSettings, configureSAMLByMetadata or configureOIDCSettings instead
   */
  configureMapping: (
    tenantId: string,
    roleMappings?: RoleMappings,
    attributeMapping?: AttributeMapping,
    defaultSSORoles?: string[],
  ): Promise<SdkResponse<never>> =>
    transformResponse(
      httpClient.post(
        apiPaths.sso.mapping,
        withReplaceDefaultSSORoles({
          tenantId,
          roleMappings,
          attributeMapping,
          defaultSSORoles,
        }),
      ),
    ),
  configureOIDCSettings: (
    tenantId: string,
    settings: SSOOIDCSettings,
    domains?: string[],
    ssoId?: string,
    ignoreDomainVerification?: boolean,
  ): Promise<SdkResponse<never>> => {
    const readySettings = withReplaceDefaultFgaRelations(
      withReplaceDefaultSSORoles({
        ...settings,
        userAttrMapping: settings.attributeMapping,
      }),
    );
    delete readySettings.attributeMapping;
    return transformResponse(
      httpClient.post(apiPaths.sso.oidc.configure, {
        tenantId,
        settings: readySettings,
        domains,
        ...(ssoId ? { ssoId } : {}),
        ...(ignoreDomainVerification ? { ignoreDomainVerification: true } : {}),
      }),
    );
  },
  /**
   * Set the authentication type of a single SSO configuration, leaving its stored SAML/OIDC
   * settings, mappings and domains untouched. `none` disables the configuration without deleting
   * it, `saml`/`oidc` enable it on that protocol.
   * @param tenantId the tenant the configuration belongs to
   * @param authType `none` to disable, `saml` or `oidc` to enable on that protocol
   * @param ssoId the SSO configuration to change; omit for the tenant's default configuration
   */
  configureAuthType: (
    tenantId: string,
    authType: SSOAuthType,
    ssoId?: string,
  ): Promise<SdkResponse<never>> =>
    transformResponse(
      httpClient.post(apiPaths.sso.authType, {
        tenantId,
        authType,
        ...(ssoId ? { ssoId } : {}),
      }),
    ),
  configureSAMLSettings: (
    tenantId: string,
    settings: SSOSAMLSettings,
    redirectUrl?: string,
    domains?: string[],
    ssoId?: string,
    ignoreDomainVerification?: boolean,
  ): Promise<SdkResponse<never>> =>
    transformResponse(
      httpClient.post(apiPaths.sso.saml.configure, {
        tenantId,
        settings: withReplaceDefaultFgaRelations(
          withReplaceAcceptedAudiences(withReplaceDefaultSSORoles(settings)),
        ),
        redirectUrl,
        domains,
        ...(ssoId ? { ssoId } : {}),
        ...(ignoreDomainVerification ? { ignoreDomainVerification: true } : {}),
      }),
    ),
  configureSAMLByMetadata: (
    tenantId: string,
    settings: SSOSAMLByMetadataSettings,
    redirectUrl?: string,
    domains?: string[],
    ssoId?: string,
    ignoreDomainVerification?: boolean,
  ): Promise<SdkResponse<never>> =>
    transformResponse(
      httpClient.post(apiPaths.sso.saml.metadata, {
        tenantId,
        settings: withReplaceDefaultFgaRelations(
          withReplaceAcceptedAudiences(withReplaceDefaultSSORoles(settings)),
        ),
        redirectUrl,
        domains,
        ...(ssoId ? { ssoId } : {}),
        ...(ignoreDomainVerification ? { ignoreDomainVerification: true } : {}),
      }),
    ),
  configureSSORedirectURL: (
    tenantId: string,
    samlRedirectUrl?: string,
    oauthRedirectUrl?: string,
    ssoId?: string,
  ): Promise<SdkResponse<never>> =>
    transformResponse(
      httpClient.post(apiPaths.sso.redirect, {
        tenantId,
        ...(samlRedirectUrl !== undefined ? { samlRedirectUrl } : {}),
        ...(oauthRedirectUrl !== undefined ? { oauthRedirectUrl } : {}),
        ...(ssoId ? { ssoId } : {}),
      }),
    ),
  recalculateSSOMappings: (tenantId: string, ssoId?: string): Promise<SdkResponse<never>> =>
    transformResponse(
      httpClient.post(apiPaths.sso.recalculateMappings, {
        tenantId,
        ...(ssoId ? { ssoId } : {}),
      }),
    ),
  loadSettings: (tenantId: string, ssoId?: string): Promise<SdkResponse<SSOSettings>> =>
    transformResponse<SSOSettings>(
      httpClient.get(apiPaths.sso.settingsv2, {
        queryParams: { tenantId, ...(ssoId ? { ssoId } : {}) },
      }),
      (data) => transformSettingsResponse(data),
    ),
  loadAllSettings: (tenantId: string): Promise<SdkResponse<SSOSettings[]>> =>
    transformResponse<SSOSettings[]>(
      httpClient.get(apiPaths.sso.settingsAllV2, {
        queryParams: { tenantId },
      }),
      (data) => transformAllSettingsResponse(data),
    ),
  configureXAASettings: (
    tenantId: string,
    settings: XAASettings,
    ssoId?: string,
  ): Promise<SdkResponse<never>> =>
    transformResponse(
      httpClient.post(apiPaths.sso.xaa.settings, {
        tenantId,
        ...(ssoId ? { ssoId } : {}),
        enabled: settings.enabled,
        settings: settings.settings,
        roleMappings: settings.roleMappings,
        defaultSSORoles: settings.defaultSSORoles,
        fgaMappings: settings.fgaMappings,
        ...withReplaceDefaultFgaRelations({ defaultFgaRelations: settings.defaultFgaRelations }),
        groupsPriority: settings.groupsPriority,
        groupPriorityEnabled: settings.groupPriorityEnabled,
        allowOverrideRoles: settings.allowOverrideRoles,
        ...(settings.providerID ? { providerID: settings.providerID } : {}),
        // this endpoint picks fields explicitly, so the classification has to be listed or it is
        // dropped. Checked against undefined rather than truthiness: false must reach the server to
        // clear the classification, while omitting it keeps what is stored.
        ...(settings.authenticationOnly !== undefined
          ? { authenticationOnly: settings.authenticationOnly }
          : {}),
      }),
    ),
  loadXAASettings: (tenantId: string, ssoId?: string): Promise<SdkResponse<XAASettingsResponse>> =>
    transformResponse<XAASettingsResponse>(
      httpClient.get(apiPaths.sso.xaa.settings, {
        queryParams: { tenantId, ...(ssoId ? { ssoId } : {}) },
      }),
      (data) => transformXAASettingsResponse(data),
    ),
  loadAllXAASettings: (tenantId: string): Promise<SdkResponse<XAASettingsResponse[]>> =>
    transformResponse<XAASettingsResponse[]>(
      httpClient.get(apiPaths.sso.xaa.settingsAll, {
        queryParams: { tenantId },
      }),
      (data) => transformAllXAASettingsResponse(data),
    ),
  deleteXAASettings: (tenantId: string, ssoId?: string): Promise<SdkResponse<never>> =>
    transformResponse(
      httpClient.delete(apiPaths.sso.xaa.settings, {
        queryParams: { tenantId, ...(ssoId ? { ssoId } : {}) },
      }),
    ),
});

export default withSSOSettings;
