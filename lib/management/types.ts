import { UserResponse, LoginOptions } from '@descope/core-js-sdk';

export type ExpirationUnit = 'minutes' | 'hours' | 'days' | 'weeks';

/**
 * Represents a tenant association for a User or Access Key. The tenantId is required to denote
 * which tenant the user or access key belongs to. The roleNames array is an optional list of
 * roles for the user or access key in this specific tenant.
 */
export type AssociatedTenant = {
  tenantId: string;
  roleNames: string[];
};

/** The tenantId of a newly created tenant */
export type CreateTenantResponse = {
  id: string;
};

export type GenerateSSOConfigurationLinkResponse = {
  adminSSOConfigurationLink: string;
};

/** The DNS TXT record that proves a tenant owns a domain */
export type TenantDomainVerificationRecordResponse = {
  /** The domain to publish the TXT record on */
  domain: string;
  /** The values the TXT record can hold: publishing any one of them verifies the domain */
  txtValues: string[];
};

/** The result of a successful tenant domain verification check */
export type VerifyTenantDomainResponse = {
  domain: string;
  verified: boolean;
};

/** The issuers an application trusts for the JWT bearer grant, keyed by issuer URL */
export type ApplicationJWTBearerSettings = {
  issuers?: Record<
    string,
    {
      jwksUri?: string;
      signAlgorithm?: string;
      userInfoUri?: string;
      externalIdFieldName?: string;
    }
  >;
};

/**
 * Options to create or update an OIDC application.
 *
 * **Note:** When updating, `id` will be required to perform the operation
 */
export type OidcApplicationOptions = {
  name: string;
  loginPageUrl: string;
  id?: string;
  description?: string;
  logo?: string;
  enabled?: boolean;
  forceAuthentication?: boolean;
  /** The OAuth client type of the app: 'confidential' or 'public' (empty is the legacy mode).
   * If omitted on create, the account's default client type is used; the created app's
   * `oidcSettings.clientType` shows which one it got. Update replaces the whole app, so pass
   * the app's current client type when updating. */
  clientType?: 'confidential' | 'public' | '';
  /** How far a logout at the app's end-session endpoint reaches: "none" (the default) only ends the
   * user's sessions, "allApps" also logs the user out of their other applications. Update replaces the
   * whole app, so pass the current value when updating. */
  logoutPropagation?: '' | 'allApps' | 'none';
  /** The app's OIDC back-channel logout URL: it is sent a logout token when a logout reaches the app.
   * `notifyOnForceLogout` needs it. Like the other options, an update that leaves it out clears it. */
  backChannelLogoutUrl?: string;
  /** Whether a force logout of the user (the Console's, or the management API's logout of all of a
   * user's devices) notifies this app: with a back-channel logout URL, it is sent a logout token. Off
   * by default: like the other options, an update that leaves it out turns it off. */
  notifyOnForceLogout?: boolean;
  jwtBearerSettings?: ApplicationJWTBearerSettings;
  /** Import an existing client ID, unique in the project. On create only: when empty, one is generated. */
  clientId?: string;
  /** Import an existing client secret. On create only: when empty, one is generated. */
  clientSecret?: string;
  approvedRedirectUrls?: string[];
  authorizationCodeDisabled?: boolean;
  clientCredentialsDisabled?: boolean;
  refreshTokenDisabled?: boolean;
  jwtBearerDisabled?: boolean;
  deviceCodeDisabled?: boolean;
  /** Require PKCE on the authorization code flow in addition to client authentication */
  forcePkce?: boolean;
  /** The default audience of issued tokens: "projectId", "clientId", or empty for both. Applies only to
   * apps with a `clientType`. */
  defaultAudience?: string;
  /** The app's custom attribute values, keyed by attribute name */
  customAttributes?: Record<string, any>;
};

/**
 * Options to create or update a SAML application.
 *
 * **Note:** When updating, `id` will be required to perform the operation
 */
export type SamlApplicationOptions = {
  name: string;
  loginPageUrl: string;
  id?: string;
  description?: string;
  logo?: string;
  enabled?: boolean;
  useMetadataInfo?: boolean;
  metadataUrl?: string;
  entityId?: string;
  acsUrl?: string;
  certificate?: string;
  attributeMapping?: SamlIdpAttributeMappingInfo[];
  groupsMapping?: SamlIdpGroupsMappingInfo[];
  acsAllowedCallbacks?: string[];
  subjectNameIdType?: string;
  subjectNameIdFormat?: string;
  defaultRelayState?: string;
  forceAuthentication?: boolean;
  logoutRedirectUrl?: string;
  /** The signature algorithm used to sign SAML responses. Only applies to IdP-initiated flows —
   * SP-initiated flows use the algorithm from the SP's SAML request.
   * Use "sha256" for SHA-256; leave empty for the default (SHA-1). */
  defaultSignatureAlgorithm?: string;
  /** SAML Single Logout (SLO). When on, the service provider can log the user out with a signed
   * LogoutRequest, and it is sent a LogoutRequest, naming the user by the application's NameID, when a
   * logout reaches the user's applications (the user's own logout of all devices, a force logout when
   * the app's `notifyOnForceLogout` is on, or another application's logout that propagates). That
   * includes every SLO application the user can sign in to, not only ones the user used. A logout
   * without a browser (the user's own logout of all devices, a force logout) reaches only applications
   * with the "soap" binding. Off by default: like the other options, an update that leaves it out turns
   * it off. */
  singleLogoutEnabled?: boolean;
  /** The service provider's SingleLogoutService URL. Required when single logout is on and the
   * application is not configured by metadata URL; empty takes it from the service provider's metadata. */
  spSingleLogoutUrl?: string;
  /** The binding of `spSingleLogoutUrl`: "redirect", "post" or "soap" (server to server, requires an
   * https URL). Empty is the default: with an SP Single Logout URL, HTTP-Redirect; without one, from the
   * service provider's metadata (SOAP when it offers an https SOAP endpoint, else HTTP-Redirect, else
   * HTTP-POST). Without a URL, an explicit binding takes the metadata endpoint with that binding. */
  spSingleLogoutBinding?: '' | 'redirect' | 'post' | 'soap';
  /** What a logout started by the service provider reaches: "none" (the default) none of the user's
   * other applications, "allApps" also logs the user out of their other applications (OIDC applications
   * only when every session of the user ended). */
  singleLogoutPropagation?: '' | 'allApps' | 'none';
  /** Which sessions a logout started by the service provider ends: "session" (the default) the sessions
   * the LogoutRequest's SessionIndex values name, "allSessions" every session of the user. With
   * "session", a LogoutRequest with no SessionIndex, or with one Descope didn't issue, ends the
   * browser's Descope session when the browser has one for the user, else every session of the user
   * its NameID names, and one with several SessionIndex values that aren't all Descope's ends every
   * session of the user. A visit to the logout URL without a LogoutRequest always ends every session
   * of the user. */
  singleLogoutScope?: '' | 'session' | 'allSessions';
  /** Whether a force logout of the user (the Console's, or the management API's logout of all of a
   * user's devices) notifies this app: with single logout over the "soap" binding, it is sent a
   * LogoutRequest. Off by default: like the other options, an update that leaves it out turns it off. */
  notifyOnForceLogout?: boolean;
  /** The app's custom attribute values, keyed by attribute name */
  customAttributes?: Record<string, any>;
};

/**
 * Options to create or update a WS-Fed application.
 *
 * **Note:** When updating, `id` will be required to perform the operation
 */
export type WsFedApplicationOptions = {
  name: string;
  loginPageUrl: string;
  id?: string;
  description?: string;
  logo?: string;
  enabled?: boolean;
  realm: string;
  replyUrl: string;
  /** More allowed reply URLs, `*` wildcards are supported. `replyUrl` is the default. */
  replyAllowedCallbacks?: string[];
  attributeMapping?: SamlIdpAttributeMappingInfo[];
  groupsMapping?: SamlIdpGroupsMappingInfo[];
  forceAuthentication?: boolean;
  logoutRedirectUrl?: string;
  errorRedirectUrl?: string;
  /** The app's custom attribute values, keyed by attribute name */
  customAttributes?: Record<string, any>;
};

/**
 * Represents a SAML IDP attribute mapping object. Use this class for mapping Descope attribute
 * to the relevant SAML Assertion attributes matching your expected SP attributes names.
 */
export type SamlIdpAttributeMappingInfo = {
  name: string;
  type: string;
  value: string;
};

/** Represents a SAML IDP Role Group mapping object. */
export type SAMLIDPRoleGroupMappingInfo = {
  id: string;
  name: string;
};

/**
 * Represents a SAML IDP groups mapping object. Use this class for mapping Descope roles
 * to the relevant SAML Assertion groups attributes that matching your expected SP groups attributes names.
 */
export type SamlIdpGroupsMappingInfo = {
  name: string;
  type: string;
  filterType: string;
  value: string;
  roles: SAMLIDPRoleGroupMappingInfo[];
};

/** The ID of a newly created SSO application */
export type CreateSSOApplicationResponse = {
  id: string;
};

/** An access key that can be used to access descope */
export type AccessKey = {
  id: string;
  name: string;
  expiredTime: number;
  roleNames: string[];
  keyTenants?: AssociatedTenant[];
  status: string;
  createdTime: number;
  expiresTime: number;
  createdBy: string;
  clientId: string;
  boundUserId?: string;
  description?: string;
  permittedIps?: string[];
  /** The resource the key is bound to. Absent for a key that is not bound to a resource. */
  resource?: AccessKeyResource;
  /** When the key was last used, in epoch seconds. It can be behind by about 15 minutes. Absent or 0 when no use was recorded. */
  lastUsedTime?: number;
};

/**
 * Binds an access key to one resource and a selection of the resource's permission scopes.
 * Every exchange puts the permissions the selected scopes resolve to in the token (capped by the
 * bound user's current permissions for a key with a userId), with aud set to the resource's URIs.
 */
export type AccessKeyResource = {
  /** The resource ID. */
  id: string;
  /** Names of the resource's permission scopes the key may use. */
  scopes: string[];
};

/**
 * Changes the resource an access key is bound to on update:
 * - `{ id, scopes }` binds the key to that resource with those scopes. This also works on a key that is
 *   not bound to a resource yet, which must then have no roles.
 * - `{ scopes }` keeps the key's current resource and replaces its scopes. A key bound to a resource must
 *   keep at least one scope, so an empty scopes list is rejected.
 * - `{ remove: true }` removes the resource, turning the key back into a regular key that can have roles.
 *   It cannot be combined with `id` or `scopes`. Removal works only for a key without a bound user
 *   (`userId`); such a key keeps its resource, so create a new key instead.
 * - `{}` or `{ remove: false }` keeps the key's resource as it is, like leaving the resource out.
 */
export type UpdateAccessKeyResource = {
  /** The resource to bind the key to. Leave it out to keep the key's current resource. */
  id?: string;
  /** Replaces the key's selected permission scopes. */
  scopes?: string[];
  /** Removes the key's resource. Only for a key without a bound user. Cannot be combined with `id` or `scopes`. */
  remove?: boolean;
};

/** Access Key extended details including created key cleartext */
export type CreatedAccessKeyResponse = {
  key: AccessKey;
  cleartext: string;
};

/**
 * How SCIM keys are taken out of service on rotate or revoke. `delete`, the default, removes them
 * permanently. `deactivate` disables them reversibly, so `scimKey.activate` can restore them.
 */
export type SCIMKeyRevokeMode = 'delete' | 'deactivate';

export type SCIMKeyCreateOptions = {
  /** The SSO configuration the key provisions into. Omit it for the tenant's default configuration. */
  ssoId?: string;
  /** Defaults to a name derived from the tenant and SSO configuration. */
  name?: string;
  description?: string;
  /**
   * Epoch seconds. Omit it, or pass 0, for a key that never expires. An expired SCIM key stops the
   * identity provider from provisioning.
   */
  expireTime?: number;
  /** IPs or CIDR ranges the key may be used from. The tenant's permitted IPs apply either way. */
  permittedIps?: string[];
};

export type SCIMKeyRotateOptions = {
  /** The SSO configuration to rotate. Omit it for the tenant's default configuration. */
  ssoId?: string;
  name?: string;
  description?: string;
  /** Epoch seconds. Not taken from the replaced key: omit it, or pass 0, for a key that never expires. */
  expireTime?: number;
  /**
   * Omit it to keep the IPs of the key being replaced, pass `[]` to give the new key no IPs of its
   * own, or pass a list to replace them. The tenant's permitted IPs apply either way.
   */
  permittedIps?: string[];
  revokeMode?: SCIMKeyRevokeMode;
};

export type SCIMKeyUpdateOptions = {
  /** The SSO configuration the key belongs to. Omit it for the tenant's default configuration. */
  ssoId?: string;
  /**
   * Epoch seconds. Omit it to keep the current expiry, pass 0 to make the key never expire, or
   * pass a time in the future.
   */
  expireTime?: number;
  /** Omit it to keep the current IPs, pass `[]` to remove them, or pass a list to replace them. */
  permittedIps?: string[];
};

export type SCIMKeyRevokeOptions = {
  /** The SSO configuration to revoke. Omit it for the tenant's default configuration. */
  ssoId?: string;
  revokeMode?: SCIMKeyRevokeMode;
};

/** A SCIM access key and the SSO configuration it provisions into */
export type SCIMKey = {
  key: AccessKey;
  ssoId: string;
};

/** A created or rotated SCIM key, with its cleartext. The cleartext is returned only once. */
export type CreatedSCIMKeyResponse = {
  key: AccessKey;
  /** The bearer token to configure in the identity provider. */
  cleartext: string;
  /** The SCIM base URL to configure in the identity provider. */
  scimUrl: string;
  /** The keys this call revoked, if any. */
  revokedKeyIds?: string[];
};

/** Represents a mapping between a set of groups of users and a role that will be assigned to them */
export type RoleMapping = {
  groups: string[];
  roleName: string;
};

export type RoleMappings = RoleMapping[];

/** Represents a mapping between Descope and IDP user attributes */
export type AttributeMapping = {
  name?: string;
  email?: string;
  username?: string;
  phoneNumber?: string;
  givenName?: string;
  middleName?: string;
  familyName?: string;
  picture?: string;
  verifiedEmail?: string;
  verifiedPhone?: string;
  group?: string;
  customAttributes?: Record<string, string>;
};

/** Cross-App Access (XAA / ID-JAG) trusted-issuer settings, including per-issuer JIT provisioning and
 * user attribute mapping (parity with the SSO login JIT). Group-to-role mapping reuses the tenant's
 * shared SSO group mapping. */
export type XAAIssuerSettings = {
  jwksUri?: string;
  signAlgorithm?: string;
  userInfoUri?: string;
  externalIdFieldName?: string;
  /** When true, the exchange only signs in an already-provisioned user (no JIT creation). */
  jitDisabled?: boolean;
  /** Maps assertion claims to Descope user fields. */
  attributeMapping?: AttributeMapping;
};

/** Cross-App Access (XAA / ID-JAG) trust config: the set of trusted issuers, keyed by issuer URL. */
export type JWTBearerSettings = {
  issuers?: Record<string, XAAIssuerSettings>;
  jwtBearerGrantTypeAudienceToUse?: string;
  jwtBearerGrantTypeScopeToUse?: string;
  jwtBearerGrantTypeCustomClaimsToUse?: string;
};

/** A single ReBAC/FGA relation grant. */
export type XAAFGAGroupMappingRelation = {
  resource: string;
  relationDefinition: string;
  namespace: string;
};

/** ReBAC/FGA group grants for a single group. */
export type XAAFGAGroupMapping = {
  relations: XAAFGAGroupMappingRelation[];
};

/** Cross-App Access (XAA / ID-JAG) write payload for a single SSO configuration of a tenant.
 * `settings` holds the trusted issuers (keyed by issuer URL) and jwt-bearer grant configuration; the
 * remaining fields are the config-level shared group/role mapping, which is shared across
 * SAML / OIDC / SCIM / XAA for the sso_id (NOT a per-issuer mapping). Role references are by name. */
export type XAASettings = {
  enabled?: boolean;
  settings?: JWTBearerSettings;
  roleMappings?: RoleMappings;
  defaultSSORoles?: string[];
  fgaMappings?: Record<string, XAAFGAGroupMapping>;
  /**
   * FGA relations granted to every user who logs in through this SSO configuration when no FGA group
   * mappings apply. Omit to keep the stored relations, pass an empty array to clear them.
   */
  defaultFgaRelations?: XAAFGAGroupMappingRelation[];
  groupsPriority?: string[];
  groupPriorityEnabled?: boolean;
  allowOverrideRoles?: boolean;
  providerID?: string;
  /**
   * Classifies the configuration as verifying identity only: a login through it creates no user and
   * issues no session. Omit it and the stored classification is kept, so an ordinary settings save
   * cannot clear it; send `false` to clear it. Setting it through any one protocol classifies the
   * whole configuration, so this, the SAML field and the OIDC field all reach the same place.
   *
   * A Cross-App Access token exchange through a classified configuration is refused: its output is an
   * access token bound to a user, so there is no user-less form of it to fall back to.
   */
  authenticationOnly?: boolean;
};

/** Load-shape of a single SSO configuration's XAA (ID-JAG) settings. `groupsMapping` is normalized on
 * load to `{ roleName, groups }` (matching the SAML settings load transform) so it round-trips back
 * into `configureXAASettings`. */
export type XAASettingsResponse = {
  ssoId?: string;
  enabled?: boolean;
  settings?: JWTBearerSettings;
  groupsMapping?: RoleMappings;
  defaultSSORoles?: string[];
  fgaMappings?: Record<string, XAAFGAGroupMapping>;
  defaultFgaRelations?: XAAFGAGroupMappingRelation[];
  groupsPriority?: string[];
  groupPriorityEnabled?: boolean;
  allowOverrideRoles?: boolean;
  providerID?: string;
  /** Read-only: the project-level audience a requesting application must present in its ID-JAG token.
   * It carries no tenant segment - it equals the issuer the project publishes - so the identity
   * provider must send the tenant id in the token's `aud_tenant` claim. */
  audience?: string;
};

/** UpdateJWT response with a new JWT value with the added custom claims */
export type UpdateJWTResponse = {
  jwt: string;
};

/** Client assertion JWT response for OAuth flows */
export type ClientAssertionResponse = {
  jwt: string;
};

/** Represents a tenant in a project. It has an id, a name and an array of
 * self provisioning domains used to associate users with that tenant.
 */
/** Authentication type of an SSO configuration. `none` means the configuration is disabled: it
 * keeps its stored settings, mappings and domains, and serves no logins until it is set back to
 * `saml` or `oidc`.
 */
export type SSOAuthType = 'none' | 'saml' | 'oidc';

export type Tenant = {
  id: string;
  name: string;
  selfProvisioningDomains: string[];
  createdTime: number;
  customAttributes?: Record<string, string | number | boolean | string[]>;
  domains?: string[];
  authType?: SSOAuthType;
  enforceSSO?: boolean;
  disabled?: boolean;
  defaultRoles?: string[];
};

export type SSOSetupSuiteSettingsDisabledFeatures = {
  saml?: boolean;
  oidc?: boolean;
  scim?: boolean;
  ssoDomains?: boolean;
  groupMapping?: boolean;
};

export type SSOSetupSuiteSettings = {
  enabled?: boolean;
  styleId?: string;
  disabledFeatures?: SSOSetupSuiteSettingsDisabledFeatures;
};

/** Represents settings of a tenant in a project. It has an id, a name and an array of
 * self provisioning domains used to associate users with that tenant.
 */
export type TenantSettings = {
  selfProvisioningDomains: string[];
  domains?: string[];
  authType?: SSOAuthType;
  enabled?: boolean;
  refreshTokenExpiration?: number;
  refreshTokenExpirationUnit?: ExpirationUnit;
  sessionTokenExpiration?: number;
  sessionTokenExpirationUnit?: ExpirationUnit;
  stepupTokenExpiration?: number;
  stepupTokenExpirationUnit?: ExpirationUnit;
  enableInactivity?: boolean;
  inactivityTime?: number;
  inactivityTimeUnit?: ExpirationUnit;
  JITDisabled?: boolean;
  ssoSetupSuiteSettings?: SSOSetupSuiteSettings;
  /**
   * Skip the DNS TXT record check for the domains this request adds, even when the project
   * requires verified SSO domains. Sent only when true, and not part of the stored settings.
   */
  ignoreDomainVerification?: boolean;
};

/**
 * Represents a family association for a user. The familyId is required to denote which family
 * the user belongs to. roleNames is an optional list of the user's roles within that family, and
 * familyScopedAttributes is an optional map of the user's custom attribute values scoped to that family.
 */
export type AssociatedFamily = {
  familyId: string;
  roleNames?: string[];
  familyScopedAttributes?: Record<string, AttributesTypes>;
};

/** Represents a family in a project. A family groups a set of users (e.g. a guardian and their
 * dependents) that can share access and family-scoped custom attributes.
 */
export type Family = {
  id: string;
  name: string;
  customAttributes?: Record<string, AttributesTypes>;
  disabled?: boolean;
  photo?: string;
  createdTime: number;
};

/** The project's family account settings. */
export type FamilySettings = {
  /** Whether family accounts are enabled for the project */
  enabled?: boolean;
  /** The maximum number of members allowed in a single family */
  maxFamilyMembers?: number;
  /** Whether a user is allowed to belong to more than one family */
  allowMultipleFamiliesUsers?: boolean;
};

/** Response of management calls that return a single user */
export type SingleUserResponse = {
  user: UserResponse;
};

/** Options for searching families */
export type FamilySearchOptions = {
  ids?: string[];
  names?: string[];
  /** Free text search among the families' attributes */
  text?: string;
  customAttributes?: Record<string, AttributesTypes>;
  /** Pages start at 0 */
  page?: number;
  /** Up to 1000 */
  size?: number;
};

/** Options for creating a dependent (shadow profile) user in a family */
export type CreateFamilyDependentOptions = {
  /** When missing, the login ID is derived from name; email/phone are never used as the login ID
   * since they are not unique - a dependent may share them with their guardian. */
  loginId?: string;
  name?: string;
  email?: string;
  phone?: string;
  givenName?: string;
  middleName?: string;
  familyName?: string;
  picture?: string;
  customAttributes?: Record<string, AttributesTypes>;
  /** The dependent's family-scoped custom attribute values in this family (attrName -> value) */
  familyScopedAttributes?: Record<string, AttributesTypes>;
};

/** Represents password settings of a tenant in a project. It has the password policy details. */
export type PasswordSettings = {
  enabled: boolean;
  minLength: number;
  lowercase: boolean;
  uppercase: boolean;
  number: boolean;
  expiration: boolean;
  expirationWeeks: number;
  reuse: boolean;
  reuseAmount: number;
  lock: boolean;
  lockAttempts: number;
} & (
  | {
      /** Whether a password must contain a non-alphanumeric character */
      nonAlphanumeric: boolean;
      /** @deprecated Use nonAlphanumeric instead */
      nonAlphaNumeric?: boolean;
    }
  | {
      nonAlphanumeric?: boolean;
      /**
       * @deprecated Use nonAlphanumeric instead. Accepted by `configureSettings`, where it takes
       * precedence over nonAlphanumeric. `getSettings` never returns it.
       */
      nonAlphaNumeric: boolean;
    }
);

/** Password settings as loaded from the API */
export type LoadedPasswordSettings = PasswordSettings & { nonAlphanumeric: boolean };

/** Represents OIDC settings of an SSO application in a project. */
export type SSOApplicationOIDCSettings = {
  loginPageUrl: string;
  issuer: string;
  discoveryUrl: string;
  forceAuthentication: boolean;
  /** The OAuth client type of the app: 'confidential', 'public', or empty for legacy apps. */
  clientType?: 'confidential' | 'public' | '';
  /** How far a logout at the app's end-session endpoint reaches: "none" (the default) or "allApps". */
  logoutPropagation?: '' | 'allApps' | 'none';
  /** The app's OIDC back-channel logout URL, empty when not set. */
  backChannelLogoutUrl?: string;
  /** Whether a force logout of the user sends the app's back-channel logout URL a logout token. */
  notifyOnForceLogout?: boolean;
};

/** Represents SAML settings of an SSO application in a project. */
export type SSOApplicationSAMLSettings = {
  loginPageUrl: string;
  idpCert: string;
  useMetadataInfo: boolean;
  metadataUrl: string;
  entityId: string;
  acsUrl: string;
  certificate: string;
  attributeMapping: SamlIdpAttributeMappingInfo[];
  groupsMapping: SamlIdpGroupsMappingInfo[];
  idpMetadataUrl: string;
  idpEntityId: string;
  idpSsoUrl: string;
  acsAllowedCallbacks: string[];
  subjectNameIdType: string;
  subjectNameIdFormat: string;
  defaultRelayState: string;
  forceAuthentication: boolean;
  idpLogoutUrl: string;
  logoutRedirectUrl: string;
  /** The signature algorithm used to sign SAML responses. Only applies to IdP-initiated flows —
   * SP-initiated flows use the algorithm from the SP's SAML request.
   * "sha256" means SHA-256; empty string means the default (SHA-1). */
  defaultSignatureAlgorithm?: string;
  /** SAML Single Logout (SLO) settings, see `SamlApplicationOptions` */
  singleLogoutEnabled?: boolean;
  spSingleLogoutUrl?: string;
  spSingleLogoutBinding?: '' | 'redirect' | 'post' | 'soap';
  singleLogoutPropagation?: '' | 'allApps' | 'none';
  singleLogoutScope?: '' | 'session' | 'allSessions';
  /** Whether a force logout of the user sends the app a LogoutRequest (single logout over SOAP only). */
  notifyOnForceLogout?: boolean;
};

/** Represents WS-Fed settings of an SSO application in a project. */
export type SSOApplicationWSFedSettings = {
  loginPageUrl: string;
  realm: string;
  replyUrl: string;
  attributeMapping: SamlIdpAttributeMappingInfo[];
  groupsMapping: SamlIdpGroupsMappingInfo[];
  forceAuthentication: boolean;
  logoutRedirectUrl: string;
  errorRedirectUrl: string;
  idpInitiatedUrl?: string;
  idpMetadataUrl?: string;
  idpEntityId?: string;
  idpSsoUrl?: string;
  idpCert?: string;
};

/** Represents an SSO application in a project. */
export type SSOApplication = {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  logo: string;
  appType: string;
  samlSettings: SSOApplicationSAMLSettings;
  oidcSettings: SSOApplicationOIDCSettings;
  wsfedSettings?: SSOApplicationWSFedSettings;
};

export type SSOApplicationSecretResponse = {
  cleartext: string;
};

/** Represents a permission in a project. It has a name and optionally a description.
 * It also has a flag indicating whether it is system default or not.
 */
export type Permission = {
  name: string;
  description?: string;
  systemDefault: boolean;
};

/** Represents a role in a project. It has a name and optionally a description and
 * a list of permissions it grants.
 */
export type Role = {
  name: string;
  description?: string;
  permissionNames: string[];
  createdTime: number;
  tenantId?: string;
  default?: boolean;
  private?: boolean;
  id?: string;
};

/** A field to sort search results by */
export type SearchSort = {
  field: string;
  desc?: boolean;
};

/** Search roles based on the parameters */
export type RoleSearchOptions = {
  tenantIds?: string[];
  roleNames?: string[];
  roleNameLike?: string; // Search roles where name contains this - case insensitive
  permissionNames?: string[];
  includeProjectRoles?: boolean; // Include project roles in the search
  roleIds?: string[]; // Only return roles with these IDs
  text?: string; // Free text search across the role's fields
  sort?: SearchSort[];
};

/** Represents a group in a project. It has an id and display name and a list of group members. */
export type Group = {
  id: string;
  display: string;
  members?: GroupMember[];
  /** Origin of the group: "scim" (default) or "jit" (SSO SAML/OIDC assertion groups). */
  source?: string;
  /**
   * The SSO configuration the group came from (the ssoId bound to the SCIM token that created it,
   * or the SSO configuration used at the JIT login that persisted it). Groups from the tenant's
   * default SSO configuration report the reserved id "default_ssoid".
   */
  ssoId?: string;
};

/** Represents a group member. It has loginId, userId and display. */
export type GroupMember = {
  loginId: string;
  userId: string;
  display: string;
};

export type Flow = {
  id: string;
  name: string;
  description?: string;
  dsl: any;
  disabled: boolean;
  etag?: string;
};

export type FlowMetadata = {
  id: string;
  name: string;
  description?: string;
  disabled: boolean;
};

export type Screen = {
  id: string;
  flowId: string;
  inputs?: any;
  interactions?: any;
  htmlTemplate: any;
};

export type FlowsResponse = {
  flows: FlowMetadata[];
  total: number;
};

export type FlowResponse = {
  flow: Flow;
  screens: Screen[];
};

export type RunManagementFlowResponse = {
  output: Record<string, any>;
};

export type Theme = {
  id: string;
  cssTemplate?: any;
};

export type ThemeResponse = {
  theme: Theme;
};

export type GenerateOTPForTestResponse = {
  loginId: string;
  code: string;
};

export type GenerateMagicLinkForTestResponse = {
  loginId: string;
  link: string;
};

export type GenerateEnchantedLinkForTestResponse = {
  loginId: string;
  link: string;
  pendingRef: string;
};

export type GenerateEmbeddedLinkResponse = {
  token: string;
};

export type AttributesTypes = string | boolean | number | string[] | null;

export type TemplateOptions = Record<string, string>; // for providing messaging template options (templates that are being sent via email / text message)

export type User = {
  email?: string;
  phone?: string;
  displayName?: string;
  givenName?: string;
  middleName?: string;
  familyName?: string;
  roles?: string[];
  userTenants?: AssociatedTenant[];
  customAttributes?: Record<string, AttributesTypes>;
  picture?: string;
  verifiedEmail?: boolean;
  verifiedPhone?: boolean;
  test?: boolean;
  additionalLoginIds?: string[];
  ssoAppIds?: string[];
  familyAssociations?: AssociatedFamily[];
  password?: string; // a cleartext password to set for the user
  hashedPassword?: UserPasswordHashed; // a prehashed password to set for the user
  seed?: string; // a TOTP seed to set for the user in case of batch invite
  status?: UserStatus; // the status of the user (enabled, disabled, invited, expired)
  createdTime?: number; // the time the user was created in seconds since epoch
} & (
  | {
      /** The login ID or user ID of the user. When a userId is provided, the user must
       *  already exist — no new user is created, and the invite is sent to the existing
       *  user (useful for re-inviting). */
      loginIdOrUserId: string;
      /** @deprecated Use loginIdOrUserId instead */
      loginId?: string;
    }
  | {
      /** @deprecated Use loginIdOrUserId instead */
      loginId: string;
      loginIdOrUserId?: string;
    }
);

// The kind of prehashed password to set for a user (only one should be set)
export type UserPasswordHashed = {
  bcrypt?: UserPasswordBcrypt;
  pbkdf2?: UserPasswordPbkdf2;
  firebase?: UserPasswordFirebase;
  django?: UserPasswordDjango;
  phpass?: UserPasswordPhpass;
  md5?: UserPasswordMd5;
};

export type UserPasswordBcrypt = {
  hash: string; // the bcrypt hash in plaintext format, for example "$2a$..."
};

export type UserPasswordPbkdf2 = {
  hash: string; // the password hash as a base64 string (standard encoding with padding)
  salt: string; // the salt as a base64 string (standard encoding with padding)
  iterations: number; // the iterations cost value (usually in the thousands)
  type: 'sha1' | 'sha256' | 'sha512'; // the type of hash algorithm used
};

export type UserPasswordFirebase = {
  hash: string; // the password hash as a base64 string (standard encoding with padding)
  salt: string; // the salt as a base64 string (standard encoding with padding)
  saltSeparator: string; // the salt separator (usually 1 byte) as a base64 string (standard encoding with padding)
  signerKey: string; // the signer key as a base64 string (standard encoding with padding)
  memory: number; // the memory cost value (usually between 12 to 17)
  rounds: number; // the rounds cost value (usually between 6 to 10)
};

export type UserPasswordDjango = {
  hash: string; // the django hash in plaintext format, for example "pbkdf2_sha256$..."
};

export type UserPasswordPhpass = {
  hash: string; // the hash as base64 encoded string with . and / characters
  salt: string; // the salt as base64 encoded string with . and / characters
  iterations: number; // the iterations cost value (usually in the tens of thousands)
  type: 'md5' | 'sha512'; // the type of hash algorithm used
};

export type UserPasswordMd5 = {
  hash: string; // the md5 hash in plaintext format, for example "68f724c9ad..."
};

export type UserMapping = {
  name: string;
  email: string;
  username: string;
  phoneNumber: string;
};

export type RoleItem = {
  id: string;
  name: string;
};

export type GroupsMapping = {
  role: RoleItem;
  groups: string[];
};

export type SSOSettingsResponse = {
  tenantId: string;
  idpEntityId: string;
  idpSSOUrl: string;
  idpCertificate: string;
  idpMetadataUrl: string;
  spEntityId: string;
  spACSUrl: string;
  spCertificate: string;
  userMapping: UserMapping;
  groupsMapping: GroupsMapping[];
  redirectUrl: string;
  domains: string[];
  // Deprecated - use domains instead
  domain: string;
};

export type SSOSAMLSettingsResponse = {
  idpEntityId: string;
  idpSSOUrl: string;
  idpCertificate: string;
  idpMetadataUrl: string;
  spEntityId: string;
  spACSUrl: string;
  spCertificate: string;
  attributeMapping: AttributeMapping;
  groupsMapping: RoleMappings;
  defaultSSORoles: string[];
  defaultFgaRelations?: XAAFGAGroupMappingRelation[];
  redirectUrl: string;
  providerID?: string;
  scimProviderID?: string;
  /** Epoch seconds of the last successful SSO test login on this configuration (read-only) */
  lastSuccessTestTime?: number;
  /** True when Descope sends the SAML AuthnRequest to this IdP unsigned */
  disableSignRequest?: boolean;
  /**
   * Audience values a SAML assertion from this IdP may carry in place of the SP entity ID. Empty or
   * absent when none are set.
   */
  acceptedAudiences?: string[];
  /** True when SAML single logout is on for this configuration */
  singleLogoutEnabled?: boolean;
  /**
   * The IdP's SingleLogoutService URL set on the configuration. Empty when it is taken from the IdP
   * metadata.
   */
  idpSingleLogoutUrl?: string;
  /**
   * Descope's single logout URL for this configuration (read-only), to set as the Single Logout URL
   * in the IdP.
   */
  spSingleLogoutUrl?: string;
};

export type SSOSettings = {
  tenant: Tenant;
  saml?: SSOSAMLSettingsResponse;
  oidc?: SSOOIDCSettings;
  ssoId?: string;
  /**
   * True when the configuration verifies identity only: a login through it creates no user and
   * issues no session. This is the field to read on a load response; the one nested under `oidc` is
   * write-only and the server never sets it.
   */
  authenticationOnly?: boolean;
  /**
   * True when JIT provisioning is off for this configuration: a login through it signs in only users
   * who already exist. This is the field to read on a load response; the one nested under `oidc` is
   * write-only and the server never sets it.
   */
  jitDisabled?: boolean;
};

export type OIDCAttributeMapping = {
  loginId?: string;
  name?: string;
  email?: string;
  username?: string;
  phoneNumber?: string;
  givenName?: string;
  middleName?: string;
  familyName?: string;
  picture?: string;
  group?: string;
  verifiedEmail?: string;
  verifiedPhone?: string;
  customAttributes?: Record<string, string>;
};

export type OIDCRoleMapping = Array<{
  roleName: string;
  groups: string[];
}>;

export type Prompt = 'none' | 'login' | 'consent' | 'select_account';

export type SSOOIDCSettings = {
  name: string;
  clientId: string;
  clientSecret?: string;
  redirectUrl?: string;
  authUrl?: string;
  tokenUrl?: string;
  userDataUrl?: string;
  scope?: string[];
  JWKsUrl?: string;
  attributeMapping?: OIDCAttributeMapping;
  manageProviderTokens?: boolean;
  callbackDomain?: string;
  prompt?: Prompt[];
  grantType?: 'authorization_code' | 'implicit';
  issuer?: string;
  roleMappings?: OIDCRoleMapping;
  /** Default SSO roles. Omit to keep the stored roles, pass an empty array to clear them. */
  defaultSSORoles?: string[];
  /**
   * FGA relations granted to every user who logs in through this SSO configuration when no FGA group
   * mappings apply. Omit to keep the stored relations, pass an empty array to clear them.
   */
  defaultFgaRelations?: XAAFGAGroupMappingRelation[];
  providerID?: string;
  scimProviderID?: string;
  /** Epoch seconds of the last successful SSO test login on this configuration (read-only, ignored on configure) */
  lastSuccessTestTime?: number;
  /**
   * Classify the configuration as verifying identity only: a login through it creates no user and
   * issues no session, returning the identity provider response instead. Leave it out to keep
   * whatever is stored, so an ordinary settings save cannot clear it by omission.
   *
   * Write-only. This type is also the `oidc` field of the load response, where the server never sets
   * it - read `SSOSettings.authenticationOnly` there, which answers for the whole configuration.
   */
  authenticationOnly?: boolean;
  /**
   * Send a PKCE (S256) code challenge to the IdP and the code verifier on the code exchange. Leave it
   * out to keep the stored value, pass false to turn it off. Not allowed with the implicit grant type.
   */
  usePkce?: boolean;
  /**
   * Turn off JIT provisioning for this SSO configuration: a login through it signs in only users who
   * already exist and refuses anyone else instead of creating them. Applies to the configuration named
   * by `ssoId`, or to the tenant's default configuration when `ssoId` is omitted. Leave it out to keep
   * whatever is stored; pass false to turn JIT back on.
   *
   * Write-only. This type is also the `oidc` field of the load response, where the server never sets
   * it - read `SSOSettings.jitDisabled` there.
   */
  jitDisabled?: boolean;
};

export type SSOSAMLSettings = {
  idpUrl: string;
  idpCert: string;
  entityId: string;
  roleMappings?: RoleMappings;
  attributeMapping?: AttributeMapping;
  /** Default SSO roles. Omit to keep the stored roles, pass an empty array to clear them. */
  defaultSSORoles?: string[];
  /**
   * FGA relations granted to every user who logs in through this SSO configuration when no FGA group
   * mappings apply. Omit to keep the stored relations, pass an empty array to clear them.
   */
  defaultFgaRelations?: XAAFGAGroupMappingRelation[];
  /**
   * Leave the SAML AuthnRequest Descope sends to the IdP unsigned. Set it only for IdPs that reject a
   * signed request because their trusted provider entry holds no signing certificate for Descope.
   * Defaults to false, i.e. requests are signed.
   */
  disableSignRequest?: boolean;
  /**
   * Classify the configuration as verifying identity only: a login through it does not create,
   * update or sign in a user, and returns the IdP response instead of a session. Leave it out to
   * keep whatever is stored, so an ordinary settings save cannot clear it by omission.
   */
  authenticationOnly?: boolean;
  /**
   * Turn off JIT provisioning for this SSO configuration: a login through it signs in only users who
   * already exist and refuses anyone else instead of creating them. Applies to the configuration named
   * by `ssoId`, or to the tenant's default configuration when `ssoId` is omitted. Leave it out to keep
   * whatever is stored; pass false to turn JIT back on.
   */
  jitDisabled?: boolean;
  /**
   * Audience values a SAML assertion from this IdP may carry in place of the SP entity ID, for an IdP
   * that sends a different audience and can't be changed. Each value must match the assertion's
   * audience exactly (surrounding whitespace is ignored), and an empty string accepts an empty
   * audience. Up to 20 values of up to 1000 characters each. Leave it out to keep the stored values;
   * pass an array to replace them, or an empty array to clear them.
   */
  acceptedAudiences?: string[];
  /**
   * Turn on SAML single logout for this SSO configuration: a logout that asks for it also signs the
   * user out at the IdP. The IdP must have single logout set up with Descope's single logout URL
   * (`spSingleLogoutUrl` on the load response) and SP signing certificate. Off by default. Leave it
   * out to keep whatever is stored; pass false to turn it off.
   */
  singleLogoutEnabled?: boolean;
  /**
   * The IdP's SingleLogoutService URL (HTTP-Redirect binding). Leave it out to keep whatever is
   * stored; pass an empty string to clear it, so it is taken from the IdP metadata.
   */
  idpSingleLogoutUrl?: string;

  // NOTICE - the following fields should be overridden only in case of SSO migration, otherwise, do not modify these fields
  spACSUrl?: string;
  spEntityId?: string;
};

export type SSOSAMLByMetadataSettings = {
  idpMetadataUrl: string;
  /** IdP entity ID - set so IdP-initiated login can resolve the tenant by the SAML response issuer */
  entityId?: string;
  roleMappings?: RoleMappings;
  attributeMapping?: AttributeMapping;
  /** Default SSO roles. Omit to keep the stored roles, pass an empty array to clear them. */
  defaultSSORoles?: string[];
  /**
   * FGA relations granted to every user who logs in through this SSO configuration when no FGA group
   * mappings apply. Omit to keep the stored relations, pass an empty array to clear them.
   */
  defaultFgaRelations?: XAAFGAGroupMappingRelation[];
  /**
   * Leave the SAML AuthnRequest Descope sends to the IdP unsigned. Set it only for IdPs that reject a
   * signed request because their trusted provider entry holds no signing certificate for Descope.
   * Defaults to false, i.e. requests are signed.
   */
  disableSignRequest?: boolean;
  /**
   * Classify the configuration as verifying identity only: a login through it does not create,
   * update or sign in a user, and returns the IdP response instead of a session. Leave it out to
   * keep whatever is stored, so an ordinary settings save cannot clear it by omission.
   */
  authenticationOnly?: boolean;
  /**
   * Turn off JIT provisioning for this SSO configuration: a login through it signs in only users who
   * already exist and refuses anyone else instead of creating them. Applies to the configuration named
   * by `ssoId`, or to the tenant's default configuration when `ssoId` is omitted. Leave it out to keep
   * whatever is stored; pass false to turn JIT back on.
   */
  jitDisabled?: boolean;
  /**
   * Audience values a SAML assertion from this IdP may carry in place of the SP entity ID, for an IdP
   * that sends a different audience and can't be changed. Each value must match the assertion's
   * audience exactly (surrounding whitespace is ignored), and an empty string accepts an empty
   * audience. Up to 20 values of up to 1000 characters each. Leave it out to keep the stored values;
   * pass an array to replace them, or an empty array to clear them.
   */
  acceptedAudiences?: string[];
  /**
   * Turn on SAML single logout for this SSO configuration: a logout that asks for it also signs the
   * user out at the IdP. The IdP must have single logout set up with Descope's single logout URL
   * (`spSingleLogoutUrl` on the load response) and SP signing certificate. Off by default. Leave it
   * out to keep whatever is stored; pass false to turn it off.
   */
  singleLogoutEnabled?: boolean;
  /**
   * The IdP's SingleLogoutService URL (HTTP-Redirect binding). Leave it out to keep whatever is
   * stored; pass an empty string to clear it, so it is taken from the IdP metadata.
   */
  idpSingleLogoutUrl?: string;

  // NOTICE - the following fields should be overridden only in case of SSO migration, otherwise, do not modify these fields
  spACSUrl?: string;
  spEntityId?: string;
};

export type ProviderTokenOptions = {
  withRefreshToken?: boolean;
  forceRefresh?: boolean;
};

export type ProviderTokenResponse = {
  provider: string;
  providerUserId: string;
  accessToken: string;
  expiration: number;
  scopes: string[];
};

export type UserFailedResponse = {
  failure: string;
  user: UserResponse;
};

export type CreateOrInviteBatchResponse = {
  createdUsers: UserResponse[];
  failedUsers: UserFailedResponse[];
  additionalErrors: Record<string, string>;
};

export type PatchUserBatchResponse = {
  patchedUsers: UserResponse[];
  failedUsers: UserFailedResponse[];
  additionalErrors: Record<string, string>;
};

export type UserSearchResponse = {
  users: UserResponse[];
  total: number;
};

/**
 * Search options to filter which audit records we should retrieve.
 * All parameters are optional. `From` is currently limited to 30 days.
 */
export type AuditSearchOptions = {
  userIds?: string[]; // List of users to filter by
  actions?: string[]; // List of actions to filter by
  excludedActions?: string[]; // List of actions to exclude
  devices?: string[]; // List of devices to filter by. Current devices supported are "Bot"/"Mobile"/"Desktop"/"Tablet"/"Unknown"
  methods?: string[]; // List of methods to filter by. Current auth methods are "otp"/"totp"/"magiclink"/"oauth"/"saml"/"password"
  geos?: string[]; // List of geos to filter by. Geo is currently country code like "US", "IL", etc.
  remoteAddresses?: string[]; // List of remote addresses to filter by
  loginIds?: string[]; // List of login IDs to filter by
  tenants?: string[]; // List of tenants to filter by
  noTenants?: boolean; // Should audits without any tenants always be included
  text?: string; // Free text search across all fields
  from?: number; // Retrieve records newer than given time. Limited to no older than 30 days. Time is from epoch in milliseconds.
  to?: number; // Retrieve records older than given time. Time is from epoch in milliseconds.
};

export type AuditType = 'info' | 'warn' | 'error';

/** Audit create options for creating audit event */
export type AuditCreateOptions = {
  userId?: string;
  action: string;
  type: AuditType;
  actorId: string;
  tenantId: string;
  data?: Record<string, any>;
};

/** Audit record response from the audit trail. Occurred is in milliseconds. */
export type AuditRecord = {
  projectId: string;
  userId: string;
  action: string;
  occurred: number;
  device: string;
  method: string;
  geo: string;
  remoteAddress: string;
  loginIds: string[];
  tenants: string[];
  data: Record<string, any>;
};

/** Response for the searchAll audit method, including the total number of matching records. */
export type AuditSearchAllResponse = {
  audits: AuditRecord[];
  total: number;
};

/** Basic authentication for an HTTP connector. */
export type ConnectorHTTPBasicAuthentication = {
  username?: string;
  password?: string;
};

/** API key authentication for an HTTP connector. */
export type ConnectorHTTPAPIKeyAuthentication = {
  key?: string;
  token?: string;
};

/** Authentication configuration for an HTTP connector. */
export type ConnectorHTTPAuthentication = {
  bearerToken?: string;
  basic?: ConnectorHTTPBasicAuthentication;
  apiKey?: ConnectorHTTPAPIKeyAuthentication;
};

/** Filters that determine which audit events are streamed by an audit webhook. */
export type AuditFilters = {
  key?: string;
  operator?: string;
  values?: string[];
};

/** Configuration for an audit webhook connector. */
export type AuditWebhook = {
  name: string;
  description?: string;
  url?: string;
  authentication?: ConnectorHTTPAuthentication;
  hmacSecret?: string;
  headers?: Record<string, string>;
  insecure?: boolean;
  filters?: AuditFilters[];
};

export type UserStatus = 'enabled' | 'disabled' | 'invited' | 'expired';

export type AuthzNodeExpressionType =
  | 'self' // direct relation expression
  | 'targetSet' // expression via another relation definition target
  | 'relationLeft' // expression via parent relation like org within org and membership
  | 'relationRight'; // expression via child relation like folder within folder and owner

/**
 * AuthzNodeExpression holds the definition of a child node
 */
export type AuthzNodeExpression = {
  neType: AuthzNodeExpressionType;
  relationDefinition?: string;
  relationDefinitionNamespace?: string;
  targetRelationDefinition?: string;
  targetRelationDefinitionNamespace?: string;
};

export type AuthzNodeType =
  | 'child' // regular child node in relation definition
  // union node of multiple children
  // Example: editor of document is union between
  // 1. Direct editor relation - someone that has editor on document
  // 2. Owner relation - someone who is owner of document
  // 3. Editor of containing folder relation - someone who is editor of the folder that has parent relation to doc
  | 'union'
  | 'intersect' // intersect between multiple children
  | 'sub'; // sub between the first child and the rest

/**
 * AuthzNode holds the definition of a complex relation definition
 */
export type AuthzNode = {
  nType: AuthzNodeType;
  children?: AuthzNode[];
  expression?: AuthzNodeExpression;
};

/**
 * AuthzRelationDefinition defines a relation within a namespace
 */
export type AuthzRelationDefinition = {
  name: string;
  complexDefinition?: AuthzNode;
};

/**
 * AuthzNamespace defines an entity in the authorization schema
 */
export type AuthzNamespace = {
  name: string;
  relationDefinitions: AuthzRelationDefinition[];
};

/**
 * AuthzSchema holds the full schema (all namespaces) for a project
 */
export type AuthzSchema = {
  name?: string;
  namespaces: AuthzNamespace[];
};

/**
 * AuthzUserQuery represents a target of a relation for ABAC (query on users)
 */
export type AuthzUserQuery = {
  tenants?: string[];
  roles?: string[];
  text?: string;
  statuses?: UserStatus[];
  ssoOnly?: boolean;
  withTestUser?: boolean;
  customAttributes?: Record<string, any>;
};

export type AuthzResource = {
  resource: string;
};

/**
 * AuthzRelation defines a relation between resource and target
 */
export type AuthzRelation = {
  resource: string;
  relationDefinition: string;
  namespace: string;
  target?: string;
  targetSetResource?: string;
  targetSetRelationDefinition?: string;
  targetSetRelationDefinitionNamespace?: string;
  query?: AuthzUserQuery;
};

/**
 * AuthzRelationQuery queries the service if a given relation exists
 */
export type AuthzRelationQuery = {
  resource: string;
  relationDefinition: string;
  namespace: string;
  target: string;
  hasRelation?: boolean;
};

/**
 * AuthzModified has the list of resources and targets that were modified since given time returned from GetModified
 */
export type AuthzModified = {
  resources: string[];
  targets: string[];
  schemaChanged: boolean;
};

// Currently only production environment is supported
export type ProjectEnvironment = 'production';

export type ExportSnapshotResponse = {
  /** All project settings and configurations represented as JSON files */
  files: Record<string, any>;
};

export type ImportSnapshotRequest = {
  /** All project settings and configurations represented as JSON files */
  files: Record<string, any>;
  /**
   * An optional map of project entities and their secrets that will be
   * injected into the snapshot before import (see below)
   */
  inputSecrets?: SnapshotSecrets;
};

export type ValidateSnapshotRequest = {
  /** All project settings and configurations represented as JSON files */
  files: Record<string, any>;
  /**
   * An optional map of project entities and their secrets that will be
   * injected into the snapshot before validation (see below)
   */
  inputSecrets?: SnapshotSecrets;
};

export type ValidateSnapshotResponse = {
  /** Whether the validation passed or not (true if and only if `failures` is empty) */
  ok: boolean;
  /** An array with `string` representations of any validation failures that were found */
  failures?: string[];
  /**
   * An optional object that lists which if any secret values need to be provided in
   * the request for an `importSnapshot` call so it doesn't fail (see below)
   */
  missingSecrets?: SnapshotSecrets;
};

export type SnapshotSecrets = {
  /** Any missing or input secrets for connectors in a snapshot */
  connectors?: SnapshotSecret[];
  /** Any missing or input secrets for OAuth providers in a snapshot */
  oauthProviders?: SnapshotSecret[];
};

export type SnapshotSecret = {
  /** The id of the project entity that requires this secret */
  id: string;
  /** The name of the project entity that requires this secret */
  name: string;
  /** The type of secret, e.g., "bearertoken", "password" */
  type: string;
  /**
   * The cleartext value of the secret. This value must not be empty when used in
   * request objects when calling ValidateSnapshot and ImportSnapshot. Conversely,
   * this value is an empty string when returned in ValidateSnapshotResponse to
   * signify that this is a missing secret.
   */
  value: string;
};

export type CloneProjectResponse = {
  projectId: string;
  projectName: string;
  environment?: string;
  tags?: string[];
};

export type SignKeyAlgorithm = 'RS256' | 'RS384' | 'ES384' | 'ES256' | 'ML-DSA-44';

export type SignKey = {
  keyId: string;
  algorithm: string;
  createdTime: number;
  signing?: boolean;
  pqSigning?: boolean;
  purpose?: boolean;
  revocable?: boolean;
};

export type Project = {
  id: string;
  name: string;
  environment?: string;
  tags?: string[];
};

// Define the types for the SaveDSLSchema endpoint
export type FGASchema = {
  dsl: string;
};

// Define the types for the Tuple
export type FGARelation = {
  resource: string;
  resourceType?: string;
  relation: string;
  target: string;
  targetType?: string;
};

export type CheckResponseRelation = {
  allowed: boolean;
  tuple: FGARelation;
};

export interface FGAResourceIdentifier {
  resourceId: string;
  resourceType: string;
}

export interface FGAResourceDetails {
  resourceId: string;
  resourceType: string;
  displayName: string;
}

export type FGASchemaDryRunResponse = {
  deletesPreview?: {
    hasDeletes: boolean;
    relations?: string[];
    types?: string[];
  };
};

export type FGAMappableResource = {
  resource: string;
};

export type FGAMappableResources = {
  type: string;
  resources: FGAMappableResource[];
};

export type FGAMappableSchema = {
  schema?: AuthzSchema | null;
  mappableResources?: FGAMappableResources[];
};

export type FGAMappableResourcesQuery = {
  type: string;
  queries: string[];
};

export type FGAMappableResourcesOptions = {
  resourcesLimit?: number;
};

/**
 * Configuration for FGA cache proxy support.
 * When fgaCacheUrl is provided along with managementKey, certain FGA operations
 * will be routed through the cache proxy for improved performance.
 */
export type FGAConfig = {
  fgaCacheUrl?: string;
  fgaCacheTimeoutMs?: number;
  managementKey?: string;
  projectId: string;
  headers: Record<string, string>;
};

// should have the type of loginoptions expect templateId and templateOptions
export type MgmtLoginOptions = Omit<LoginOptions, 'templateId' | 'templateOptions'> & {
  jwt?: string;
  refreshDuration?: number;
};

export type MgmtSignUpOptions = {
  // we can replace this with partial `SignUpOptions` from core-js-sdk once its exported
  customClaims?: Record<string, any>;
  refreshDuration?: number;
};

export interface UserOptions {
  email?: string;
  phone?: string;
  displayName?: string;
  roles?: string[];
  userTenants?: AssociatedTenant[];
  customAttributes?: Record<string, AttributesTypes>;
  picture?: string;
  verifiedEmail?: boolean;
  verifiedPhone?: boolean;
  givenName?: string;
  middleName?: string;
  familyName?: string;
  additionalLoginIds?: string[];
  ssoAppIds?: string[];
  password?: string;
  hashedPassword?: UserPasswordHashed;
  seed?: string;
  familyAssociations?: AssociatedFamily[];
}

export type MgmtUserOptions = Omit<
  UserOptions,
  | 'roles'
  | 'userTenants'
  | 'customAttributes'
  | 'picture'
  | 'additionalLoginIds'
  | 'displayName'
  | 'familyAssociations'
> & {
  name?: string;
};

export type InboundApplicationScope = {
  name: string;
  description: string;
  values?: string[];
  optional?: boolean;
};

/** Token endpoint grants that can run an inbound application token hook. */
export type TokenHookGrant =
  'client_credentials' | 'token_exchange' | 'jwt_bearer' | 'refresh_token';

/**
 * Runs a management flow every time the token endpoint is about to issue an access token
 * for the inbound application. The flow can add or remove claims, or reject the request.
 */
export type TokenHookSettings = {
  /** Management flow ID. An empty string removes the hook. */
  flowId: string;
  /** The grants that run the hook. At least one is required when `flowId` is set. */
  grants?: TokenHookGrant[];
  /** How long the token request waits for the flow, in milliseconds. 0 uses the default (2000), max 5000. */
  timeoutMs?: number;
  /** When true, a failed or timed-out flow issues the token without the hook's changes. When false (default), the token request fails. */
  failOpen?: boolean;
};

/** Overrides the project's token lifetimes and JWT templates for an inbound application. */
export type InboundApplicationSessionSettings = {
  /** Whether these settings are used. When false, the project's are. */
  enabled?: boolean;
  refreshTokenExpiration?: number;
  refreshTokenExpirationUnit?: ExpirationUnit;
  sessionTokenExpiration?: number;
  sessionTokenExpirationUnit?: ExpirationUnit;
  keySessionTokenExpiration?: number;
  keySessionTokenExpirationUnit?: ExpirationUnit;
  userTemplateId?: string;
  keyTemplateId?: string;
  /** Reject a refresh token that was not used for `inactivityTime`, so the client must authorize again */
  enableInactivity?: boolean;
  inactivityTime?: number;
  inactivityTimeUnit?: ExpirationUnit | 'seconds';
};

/** The claims a scope of an inbound application adds to its tokens. */
export type InboundApplicationScopeClaimMapping = {
  scope: string;
  /** Claim names and their value templates. Ignored when `useProjectMapping` is true. */
  claims?: Record<string, string>;
  /** Shown for the scope on the consent screen */
  description?: string;
  /** Use the project's mapping for this scope */
  useProjectMapping?: boolean;
  /** Always grant the scope, so it cannot be deselected on consent */
  mandatory?: boolean;
};

/**
 * Represents an inbound application request in a project.
 * This type is used to create a new inbound application in a project.
 */
export type InboundApplicationOptions = {
  name: string;
  description?: string;
  logo?: string;
  loginPageUrl?: string;
  approvedCallbackUrls?: string[];
  permissionsScopes: InboundApplicationScope[];
  attributesScopes?: InboundApplicationScope[];
  clientType?: 'confidential' | 'public';
  /** Require a valid DPoP proof at the token endpoint. Needs a `clientType`. */
  forceDpop?: boolean;
  /** Run a management flow before access tokens are issued. On patch, omit to leave the hook unchanged. */
  tokenHookSettings?: TokenHookSettings;
  scopeClaimMapping?: InboundApplicationScopeClaimMapping[];
  jwtBearerSettings?: ApplicationJWTBearerSettings;
  /** Overrides the project's token lifetimes. An update replaces the whole app, so pass the current settings. */
  sessionSettings?: InboundApplicationSessionSettings;
  /** The app's custom attribute values, keyed by attribute name */
  customAttributes?: Record<string, any>;
  /** Require PKCE on the authorization code flow in addition to client authentication */
  forcePkce?: boolean;
  /** The default audience of issued tokens: "projectId", "clientId", or empty for both */
  defaultAudience?: string;
  /** Make the app a client in the Agentic Identity Hub. On update, false keeps the stored value: use patch to turn it off. */
  agentic?: boolean;
  /**
   * The user who owns the app, as a user ID or a login ID. Needs a management key that can read users.
   * Defaults to the caller on create. On update, empty keeps the stored value: use patch to clear it.
   */
  createdBy?: string;
};

/**
 * Represents an inbound application in a project.
 */
export type InboundApplication = InboundApplicationOptions & {
  id: string;
  clientId: string;
};

export type InboundApplicationSecretResponse = {
  cleartext: string;
};

export type CreateInboundApplicationResponse = {
  id: string;
  clientId: string;
} & InboundApplicationSecretResponse;

/**
 * Represents an inbound application consent for a single application
 * for a specific user within the project.
 */
export type InboundApplicationConsent = {
  id: string;
  appId: string;
  userId: string;
  scopes: string[];
  grantedBy: string;
  createdTime: number;
  tenantId?: string;
  /** Expiration time in seconds since the epoch, 0 or missing means the consent never expires */
  ExpireTime?: number;
  modifiedTime?: number;
  authMethod?: string;
  blocked?: boolean;
};

/**
 * Options for creating a user consent for an inbound application,
 * e.g. to migrate consents a user already granted in another system.
 */
export type InboundApplicationConsentCreateOptions = {
  /** The inbound application ID */
  appId: string;
  /** The ID of the user who granted the consent */
  userId: string;
  /**
   * The consented scopes. Each scope must be defined by the application, and the
   * application's mandatory scopes must be included (all of its scopes when it
   * does not allow partial scopes)
   */
  scopes: string[];
  /** Optional tenant the consent is bound to, the user must be a member of this tenant */
  tenantId?: string;
  /** Optional expiration time in seconds since the epoch, 0 means the consent never expires */
  expireTime?: number;
};

export type InboundApplicationConsentSearchOptions = {
  appId?: string;
  userId?: string;
  consentId?: string;
  tenantId?: string;
  page?: number;
  limit?: number;
};

export type InboundApplicationConsentDeleteOptions = {
  consentIds?: string[];
  appId?: string;
  userIds?: string[];
};

export type InboundApplicationTenantConsentDeleteOptions = {
  consentIds?: string[];
  appId?: string;
  tenantId?: string;
};

export type PromptType = 'none' | 'login' | 'consent' | 'select_account';
export type AccessType = 'offline' | 'online';

export type OutboundApplication = {
  id: string;
  name: string;
  description?: string;
  clientId?: string;
  logo?: string;
  discoveryUrl?: string;
  authorizationUrl?: string;
  authorizationUrlParams?: URLParam[];
  tokenUrl?: string;
  tokenUrlParams?: URLParam[];
  revocationUrl?: string;
  defaultScopes?: string[];
  defaultRedirectUrl?: string;
  callbackDomain?: string;
  pkce?: boolean;
  accessType?: AccessType;
  prompt?: Array<PromptType>;
  useDcr?: boolean;
  dcrUrl?: string;
};

// Fields of an outbound application that can override a template's
// prepopulated values when creating an application from the app library.
export type OutboundAppTemplateOverrides = {
  name?: string;
  description?: string;
  logo?: string;
  discoveryUrl?: string;
  authorizationUrl?: string;
  authorizationUrlParams?: URLParam[];
  tokenUrl?: string;
  tokenUrlParams?: URLParam[];
  revocationUrl?: string;
  defaultScopes?: string[];
  defaultRedirectUrl?: string;
  callbackDomain?: string;
  pkce?: boolean;
  accessType?: AccessType;
  prompt?: Array<PromptType>;
  useDcr?: boolean;
  dcrUrl?: string;
};

// Options for creating an outbound application from a preconfigured
// app library template. The template prepopulates the provider's OAuth
// config (endpoints, scopes, pkce, etc.); any field set in `overrides`
// takes precedence over the template default.
export type CreateOutboundAppByTemplateOptions = {
  templateId: string;
  id?: string;
  clientId?: string;
  clientSecret?: string;
  tenantId?: string;
  overrides?: OutboundAppTemplateOverrides;
};

// Example for URLParam type (adjust as needed)
export type URLParam = {
  key: string;
  value: string;
};

export type FetchOutboundAppTokenOptions = {
  withRefreshToken?: boolean;
  forceRefresh?: boolean;
};

export type OutboundAppToken = {
  id: string;
  appId: string;
  userId: string;
  tenantId?: string;
  accessToken: string;
  accessTokenExpiry?: number;
  refreshToken?: string;
  hasRefreshToken?: boolean;
  scopes?: string[];
  grantedBy?: string;
};

export type FetchOutboundAppUserTokenRequest = {
  appId: string;
  userId: string;
  scopes: string[];
  options?: FetchOutboundAppTokenOptions;
  tenantId?: string;
};

export type OutboundAppTokenResponse = {
  token: OutboundAppToken;
};

export type FetchLatestOutboundAppUserTokenRequest = {
  appId: string;
  userId: string;
  tenantId?: string;
  options?: FetchOutboundAppTokenOptions;
};

export type FetchOutboundAppTenantTokenRequest = {
  appId: string;
  tenantId: string;
  scopes: string[];
  options?: FetchOutboundAppTokenOptions;
};

export type FetchLatestOutboundAppTenantTokenRequest = {
  appId: string;
  tenantId: string;
  options?: FetchOutboundAppTokenOptions;
};

/**
 * A single OAuth token to upload (migrate) for a user. At least one of `refreshToken` or
 * `accessToken` must be provided. `accessTokenExpiry` is in epoch seconds (0/absent means unknown).
 * Used both as a single-upload payload and as a batch item.
 */
export type OutboundAppUserTokenToUpload = {
  appId: string;
  userId: string;
  tenantId?: string;
  refreshToken?: string;
  accessToken?: string;
  accessTokenExpiry?: number;
  accessTokenType?: string;
  scopes?: string[];
  externalIdentifier?: string;
  idToken?: string;
  grantedBy?: string;
};

/**
 * A single OAuth token to upload (migrate) for a tenant. At least one of `refreshToken` or
 * `accessToken` must be provided.
 */
export type OutboundAppTenantTokenToUpload = {
  appId: string;
  tenantId: string;
  refreshToken?: string;
  accessToken?: string;
  accessTokenExpiry?: number;
  accessTokenType?: string;
  scopes?: string[];
  externalIdentifier?: string;
  idToken?: string;
  grantedBy?: string;
};

/**
 * Single-upload payload for a user OAuth token. When `verifyRefresh` is true, the refresh token is
 * verified against the provider before persisting; nothing is written if verification fails.
 */
export type UploadOutboundAppUserTokenRequest = OutboundAppUserTokenToUpload & {
  verifyRefresh?: boolean;
};

/**
 * Single-upload payload for a tenant OAuth token. See `UploadOutboundAppUserTokenRequest`.
 */
export type UploadOutboundAppTenantTokenRequest = OutboundAppTenantTokenToUpload & {
  verifyRefresh?: boolean;
};

/** A single per-item failure returned by the batch upload endpoints. */
export type OutboundAppTokenUploadFailure = {
  appId: string;
  userId?: string;
  tenantId?: string;
  errorCode: string;
  reason: string;
};

/**
 * Response from the batch upload endpoints. Batch upload is all-or-nothing: a non-empty `failures`
 * array means no tokens were committed.
 */
export type BatchUploadOutboundAppTokensResponse = {
  failures: OutboundAppTokenUploadFailure[];
};

/**
 * Configuration for an outbound SCIM provisioning integration. Bound to a
 * federated SSO application (`appId`); `configuration` carries the
 * provider-specific settings, typed against the SCIM connector template.
 */
export type OutboundSCIMConfiguration = {
  appId: string;
  configuration: OutboundSCIMConfigurationData;
  enabled: boolean;
  lastExportTime: number;
  lastProcessingTime: number;
  failures: number;
  version: number;
};

/**
 * OutboundSCIMConfigurationData is the provider-specific configuration blob for an
 * outbound SCIM connector. Field names mirror the SCIM connector template
 * (`content/connectors/templates/scim/metadata.json`). Secret-typed fields
 * (`hmacSecret`, `awsAccessKeyId`, `awsSecretAccessKey`, `rfc9421PrivateKey`)
 * are stored encrypted server-side; the backend returns them masked on Load —
 * never plaintext.
 */
export type OutboundSCIMConfigurationData = {
  /** SCIM SP root URL, e.g. "https://scim.example.com". */
  baseUrl: string;
  /** Drop unverified phone numbers from outgoing SCIM payloads. */
  ignoreUnverifiedPhones?: boolean;
  /** Drop unverified emails from outgoing SCIM payloads. */
  ignoreUnverifiedEmails?: boolean;
  /** Maps Descope user attributes to SCIM attributes. */
  userMapping?: OutboundSCIMUserMapping[];
  /** HTTP auth used for every SCIM request. */
  authentication?: OutboundSCIMHTTPAuth;
  /** Extra HTTP headers sent with every SCIM request. Values may be secret-typed. */
  headers?: OutboundSCIMHeader[];
  /**
   * HMAC secret; signs the base64-encoded payload — the signature is delivered
   * in the `x-descope-webhook-s256` header. Secret-typed: returned masked on Load.
   */
  hmacSecret?: string;
  /** AWS Signature V4 signing mode. One of `"none"` (default) | `"credentials"`. */
  awsAuthType?: 'none' | 'credentials';
  /** Required when `awsAuthType === "credentials"`. Secret-typed. */
  awsAccessKeyId?: string;
  /** Required when `awsAuthType === "credentials"`. Secret-typed. */
  awsSecretAccessKey?: string;
  /** AWS service to target (e.g. `"lambda"`, `"execute-api"`). Required when `awsAuthType === "credentials"`. */
  awsService?: string;
  /** Turn on RFC 9421 HTTP Message Signatures. */
  rfc9421SigningEnabled?: boolean;
  /** PEM private key (ECDSA / Ed25519 / RSA) or HMAC secret. Secret-typed. */
  rfc9421PrivateKey?: string;
  /** Key id included in the signature metadata. */
  rfc9421KeyId?: string;
  /**
   * HTTP message components covered by the signature (comma-separated, e.g.
   * `"@method,@target-uri,@authority"`). Empty means defaults.
   */
  rfc9421Components?: string;
  /** How long the signature is valid, in seconds. Default 300. */
  rfc9421SignatureTTL?: number;
  /** Disable TLS certificate verification. Do not use in production. */
  insecure?: boolean;
};

/** One entry in the user attribute mapping. `srcKey` may be a dot-path (e.g. `"customAttributes.foo"`). */
export type OutboundSCIMUserMapping = {
  srcKey: string;
  namespace: string;
  destKey: string;
};

/** One extra HTTP header sent with every SCIM request. Secret headers are stored encrypted. */
export type OutboundSCIMHeader = {
  key: string;
  value: string;
  secret?: boolean;
};

export type OutboundSCIMHTTPAuthMethod =
  | 'none'
  | 'bearerToken'
  | 'apiKey'
  | 'basicAuth'
  | 'oauth2ClientCredentials';

/**
 * Flat HTTP auth config: `method` is the discriminator, and the matching sub-field
 * carries the credentials. Only the sub-field named by `method` is used at request
 * time — others are ignored server-side.
 */
export type OutboundSCIMHTTPAuth = {
  method: OutboundSCIMHTTPAuthMethod;
  bearerToken?: string;
  apiKey?: { key: string; token: string };
  basicAuth?: { username: string; password: string };
  oauth2ClientCredentials?: OutboundSCIMOAuth2ClientCredentials;
};

/**
 * OAuth2 client-credentials grant configuration. `scopes` is space-separated.
 * `authStyle` is one of `"header"` (default) or `"body"`.
 */
export type OutboundSCIMOAuth2ClientCredentials = {
  clientId: string;
  clientSecret: string;
  authUrl: string;
  scopes?: string;
  authStyle?: 'header' | 'body';
  tokenRequestHeaders?: { name: string; value: string }[];
};

/**
 * Request body for creating an outbound SCIM configuration on a federated SSO
 * application. The connector name is derived server-side from the app.
 */
export type CreateOutboundSCIMConfigurationRequest = {
  appId: string;
  configuration: OutboundSCIMConfigurationData;
};

/**
 * Request body for updating an outbound SCIM configuration. `version` is required for
 * optimistic concurrency; the update fails if it does not match the currently stored version.
 */
export type UpdateOutboundSCIMConfigurationRequest = {
  appId: string;
  configuration: OutboundSCIMConfigurationData;
  version: number;
};

export type ManagementFlowOptions = {
  input?: Record<string, any>;
  preview?: boolean;
  tenant?: string;
};

export type DescoperRole = 'admin' | 'developer' | 'support' | 'auditor';

export type DescoperAttributes = {
  displayName?: string;
  email?: string;
  phone?: string;
};

export type DescoperTagRole = {
  tags?: string[];
  role?: DescoperRole;
};

export type DescoperProjectRole = {
  projectIds?: string[];
  role?: DescoperRole;
};

export type DescoperRBAC = {
  isCompanyAdmin?: boolean;
  tags?: DescoperTagRole[];
  projects?: DescoperProjectRole[];
};

export type Descoper = {
  id?: string;
  loginIds?: string[];
  attributes?: DescoperAttributes;
  rbac?: DescoperRBAC;
  status?: string;
};

export type DescoperCreate = {
  loginId?: string;
  attributes?: DescoperAttributes;
  sendInvite?: boolean;
  rbac?: DescoperRBAC;
};

export type MgmtKeyStatus = 'active' | 'inactive';

export type MgmtKeyReBac = {
  companyRoles?: string[];
  projectRoles?: MgmtKeyProjectRole[];
  tagRoles?: MgmtKeyTagRole[];
};

export type MgmtKeyTagRole = {
  tags: string[];
  roles: string[];
};

export type MgmtKeyProjectRole = {
  projectIds: string[];
  roles: string[];
};

export type MgmtKey = {
  id: string;
  name: string;
  description?: string;
  status: MgmtKeyStatus;
  createdTime: number;
  expireTime: number;
  permittedIps?: string[];
  reBac?: MgmtKeyReBac;
  version?: number;
  authzVersion?: number;
};

export type MgmtKeyCreateResponse = {
  key: MgmtKey;
  cleartext: string;
};

export type License = {
  rateLimitTier: string;
  fgaLicenseType?: string;
};

/** Represents an engine in a project. `secret` is populated only on create and
 * rotateSecret; it is always empty on load/loadAll. */
export type Engine = {
  id: string;
  name: string;
  secret?: string;
  createdTime?: number; // epoch seconds
};

/** Response of an engine secret rotation. */
export type EngineSecretResponse = {
  secret: string;
};

/** A single option for a custom attribute of type "select". */
export type CustomAttributeOption = {
  value?: string;
  label?: string;
};

/** Represents a custom attribute definition in the project schema. */
export type CustomAttribute = {
  name?: string;
  type?: number;
  options?: CustomAttributeOption[];
  displayName?: string;
  defaultValue?: any;
  viewPermissions?: string[];
  editPermissions?: string[];
};

/** A registered passkey (WebAuthn credential) for a user. */
export type UserPasskey = {
  id?: string;
  rpId?: string;
  kind?: string;
  displayName?: string;
  createdTime?: number;
};

/**
 * The tenant a user last selected in an application. When the project's restoreLastTenant
 * setting is on, this tenant is selected again at the user's next sign-in to that application
 * when no tenant is specified.
 */
export type UserLastTenant = {
  appId: string;
  tenantId: string;
  /** The time the value was last modified, in seconds since the epoch */
  modifiedTime: number;
};

/** A trusted device associated with a user. */
export type UserTrustedDevice = {
  id?: string;
  name?: string;
  deviceType?: string;
  lastLoginTime?: number;
  expirationTime?: number;
  lastLocation?: string;
};

/** A time range of session creation times whose sessions are logged out. */
export type LogoutSessionRange = {
  id: string;
  after: Date;
  before: Date;
  sessionTypes: string[];
};

/** Options for logging out sessions by creation time. At least one of before or after is required. */
export type LogoutSessionsCreatedBetweenOptions = {
  /** Logout sessions created before this time. Defaults to the server's current time. */
  before?: Date;
  /** Logout sessions created after this time. */
  after?: Date;
  /** Logout only sessions of these types. */
  sessionTypes?: string[];
};

/** A single failure entry returned from a user import. */
export type UserImportFailure = {
  user: string;
  reason: string;
};

/** Response of a user import operation. */
export type UserImportResponse = {
  users?: UserResponse[];
  failures?: UserImportFailure[];
};

/** Request to update an existing permission by its ID as part of a batch update. */
export type PermissionUpdateRequest = {
  id: string;
  newName: string;
  description?: string;
};

/** Request to update an existing role by its ID as part of a batch update. */
export type RoleUpdateRequest = {
  id: string;
  newName: string;
  description?: string;
  permissionNames?: string[];
  tenantId?: string;
  default?: boolean;
  private?: boolean;
};

/** The type of a project list (currently "ip" or "text"). */
export type ListType = string;

/** Represents a project list of IPs or texts. */
export type List = {
  id?: string;
  name?: string;
  description?: string;
  type?: ListType;
  data?: any;
};

/** Request payload for creating or updating a list. */
export type ListRequest = {
  name: string;
  description?: string;
  type: ListType;
  data?: any;
};

/** Represents a JWT template configuration. */
export type JWTTemplate = {
  id?: string;
  name?: string;
  description?: string;
  template?: Record<string, any>;
  source?: string;
  tags?: string[];
  authSchema?: string;
  type?: string;
  conformanceIssuer?: boolean;
  autoDCT?: boolean;
  enforceIssuer?: boolean;
  emptyClaimPolicy?: string;
  overrideSubject?: boolean;
  issuerType?: string;
  omitCustomClaimsFromDSR?: boolean;
  addJti?: boolean;
  excludePermissions?: boolean;
};

/** A single validation issue found while validating a JWT template. */
export type JWTTemplateValidationIssue = {
  message?: string;
  severity?: string;
  path?: string;
};

/** Result of validating a JWT template. */
export type JWTTemplateValidationResult = {
  valid: boolean;
  issues?: JWTTemplateValidationIssue[];
};

/** A JWT template entry available in the shared template library. */
export type JWTTemplateLibraryEntry = JWTTemplate & {
  experimental?: boolean;
  logoLight?: string;
  logoDark?: string;
};

/** Request payload for applying a JWT template from the library. */
export type ApplyJWTTemplateFromLibraryRequest = {
  libraryEntryId: string;
  nameOverride?: string;
  descriptionOverride?: string;
  tagsOverride?: string[];
  templateOverride?: Record<string, any>;
};

/** A single scope-to-claims mapping entry. */
export type ScopeClaimMappingEntry = {
  scope?: string;
  claims?: Record<string, string>;
  description?: string;
};

/** Options for searching analytics records. Time fields are epoch milliseconds. */
export type AnalyticsSearchOptions = {
  actions?: string[];
  excludedActions?: string[];
  from?: number;
  to?: number;
  devices?: string[];
  methods?: string[];
  geos?: string[];
  tenants?: string[];
  groupByAction?: boolean;
  groupByDevice?: boolean;
  groupByMethod?: boolean;
  groupByGeo?: boolean;
  groupByTenant?: boolean;
  groupByReferrer?: boolean;
  groupByCreated?: string;
};

/** A single analytics record returned from an analytics search. */
export type AnalyticRecord = {
  projectId?: string;
  action?: string;
  created?: string;
  device?: string;
  method?: string;
  geo?: string;
  tenant?: string;
  referrer?: string;
  cnt?: string;
};
