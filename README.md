# Descope SDK for Node.js

The Descope SDK for Node.js provides convenient access to the Descope user management and authentication API
for a backend written in Node.js. You can read more on the [Descope Website](https://descope.com).

## Requirements

The SDK supports Node version 18 and above.

The SDK uses the runtime's native `fetch` instead of a Node HTTP client, so it also runs on
Cloudflare Workers and other edge runtimes (Workers require the `nodejs_compat` flag for `crypto`/`Buffer`).

## Installing the SDK

Install the package with:

```bash
npm i --save @descope/node-sdk
```

## Authentication Functions

### Setup

Before you can use authentication functions listed below, you must initialize `descopeClient` to use all of the built-in SDK functions.

You'll need your Descope `Project ID` to create this, and you can find it on the [project page](https://app.descope.com/settings/project) in the Descope Console.

```typescript
import DescopeClient from '@descope/node-sdk';

const descopeClient = DescopeClient({ projectId: 'my-project-ID' });
```

Once you've created a `descopeClient`, you can use that to work with the following functions:

1. [OTP Authentication](#otp-authentication)
2. [Magic Link](#magic-link)
3. [Enchanted Link](#enchanted-link)
4. [OAuth](#oauth)
5. [SSO/SAML](#ssosaml)
6. [TOTP Authentication](#totp-authentication)
7. [Passwords](#passwords)
8. [Session Validation](#session-validation)
9. [Roles & Permission Validation](#roles--permission-validation)
10. [Tenant Selection](#tenant-selection)
11. [Logging Out](#logging-out)

## Management Functions

### Setup

Before you can use management functions listed below, you must initialize `descopeClient`.

If you wish to also use management functions, you will need to initialize a new version of your `descopeClient`, but this time with a `ManagementKey` as well as your `Project ID`. Create a management key in the [Descope Console](https://app.descope.com/settings/company/managementkeys).

```typescript
import DescopeClient from '@descope/node-sdk';

const descopeClient = DescopeClient({
  projectId: 'my-project-ID',
  managementKey: 'management-key',
});
```

Then, you can use that to work with the following functions:

1. [Manage Tenants](#manage-tenants)
2. [Manage Families](#manage-families)
3. [Manage Users](#manage-users)
4. [Manage Access Keys](#manage-access-keys)
5. [Manage SSO Setting](#manage-sso-setting)
6. [Manage Permissions](#manage-permissions)
7. [Manage Roles](#manage-roles)
8. [Query SSO Groups](#query-sso-groups)
9. [Manage Custom Groups](#manage-custom-groups)
10. [Manage Flows](#manage-flows)
11. [Manage JWTs](#manage-jwts)
12. [Impersonate](#impersonate)
13. [Embedded Links](#embedded-links)
14. [Audit](#audit)
15. [Manage FGA (Fine-grained Authorization)](#manage-fga-fine-grained-authorization)
16. [Manage Project](#manage-project)
17. [Manage SSO applications](#manage-sso-applications)
18. [Manage Management Keys](#manage-management-keys)
19. [Manage Descopers](#manage-descopers)
20. [Manage Engines](#manage-engines)
21. [Manage SCIM Keys](#manage-scim-keys)

If you wish to run any of our code samples and play with them, check out our [Code Examples](#code-examples) section.

If you're performing end-to-end testing, check out the [Utils for your end to end (e2e) tests and integration tests](#utils-for-your-end-to-end-e2e-tests-and-integration-tests) section. You will need to use the `descopeClient` you created under the setup of [Management Functions](#management-functions).

## Authentication Management Key

The `authManagementKey` is an alternative to the `managementKey` that provides a way to perform management operations while maintaining separation between authentication and management clients.

### Key Differences

- **Purpose**: Use `authManagementKey` for authentication-related management operations, while `managementKey` is for general management operations
- **Client Separation**: You can have one client for management operations and another for authentication operations
- **Mutual Exclusivity**: You cannot pass both `authManagementKey` and `managementKey` together - choose one based on your use case

### Usage Examples

**Using authManagementKey for authentication operations:**

```typescript
import DescopeClient from '@descope/node-sdk';

const authClient = DescopeClient({
  projectId: 'my-project-ID',
  authManagementKey: 'auth-management-key',
});

// This client can be used for authentication-related management operations
```

**Separate clients for different operations:**

```typescript
import DescopeClient from '@descope/node-sdk';

// Client for general management operations
const managementClient = DescopeClient({
  projectId: 'my-project-ID',
  managementKey: 'management-key',
});

// Client for authentication operations
const authClient = DescopeClient({
  projectId: 'my-project-ID',
  authManagementKey: 'auth-management-key',
});

// Use managementClient for user management, tenant management, etc.
// Use authClient for authentication-related operations
```

**Note**: Create your authentication management key in the [Descope Console](https://app.descope.com/settings/company/managementkeys), similar to how you create a regular management key.

---

## Error Handling

Every `async` operation may fail. In case it does, there will be information regarding what happened on the response object.
A typical case of error handling might look something like:

```ts
import DescopeClient, { SdkResponse } from '@descope/node-sdk';

const { DescopeErrors } = DescopeClient;

// ...

try {
  const resp = await sdk.otp.signIn.email(loginId);
  if (resp.error) {
    switch (resp.error.errorCode) {
      case DescopeErrors.userNotFound:
        // Handle specifically
        break;
      default:
      // Handle generally
      // `resp.error` will contain `errorCode`, `errorDescription` and sometimes `errorMessage` to
      // help understand what went wrong. See SdkResponse for more information.
    }
  }
} catch (e) {
  // Handle technical error
}
```

---

### OTP Authentication

Send a user a one-time password (OTP) using your preferred delivery method (_Email / SMS / Voice call / WhatsApp_). An email address or phone number must be provided accordingly.

The user can either `sign up`, `sign in` or `sign up or in`

```typescript
// Every user must have a login ID. All other user information is optional
const loginId = 'desmond@descope.com';
const user = {
  name: 'Desmond Copland',
  phone: '212-555-1234',
  email: loginId,
};
await descopeClient.otp.signUp['email'](loginId, user);
```

The user will receive a code using the selected delivery method. Verify that code using:

```typescript
const jwtResponse = await descopeClient.otp.verify['email'](loginId, 'code');
// jwtResponse.data.sessionJwt
// jwtResponse.data.refreshJwt
```

The session and refresh JWTs should be returned to the caller, and passed with every request in the session. Read more on [session validation](#session-validation)

### Magic Link

Send a user a Magic Link using your preferred delivery method (_email / SMS_).
The Magic Link will redirect the user to page where the its token needs to be verified.
This redirection can be configured in code, or globally in the [Descope Console](https://app.descope.com/settings/authentication/magiclink)

The user can either `sign up`, `sign in` or `sign up or in`

```typescript
// If configured globally, the redirect URI is optional. If provided however, it will be used
// instead of any global configuration
const URI = 'http://myapp.com/verify-magic-link';
await descopeClient.magicLink.signUpOrIn['email']('desmond@descope.com', URI);
```

To verify a magic link, your redirect page must call the validation function on the token (`t`) parameter (`https://your-redirect-address.com/verify?t=<token>`):

```typescript
const jwtResponse = await descopeClient.magicLink.verify('token');
// jwtResponse.data.sessionJwt;
// jwtResponse.data.refreshJwt;
```

The session and refresh JWTs should be returned to the caller, and passed with every request in the session. Read more on [session validation](#session-validation)

### Enchanted Link

Using the Enchanted Link APIs enables users to sign in by clicking a link
delivered to their email address. The email will include 3 different links,
and the user will have to click the right one, based on the 2-digit number that is
displayed when initiating the authentication process.

This method is similar to [Magic Link](#magic-link) but differs in two major ways:

- The user must choose the correct link out of the three, instead of having just one
  single link.
- This supports cross-device clicking, meaning the user can try to log in on one device,
  like a computer, while clicking the link on another device, for instance a mobile phone.

The Enchanted Link will redirect the user to page where the its token needs to be verified.
This redirection can be configured in code per request, or set globally in the [Descope Console](https://app.descope.com/settings/authentication/enchantedlink).

The user can either `sign up`, `sign in` or `sign up or in`

```typescript
// If configured globally, the redirect URI is optional. If provided however, it will be used
// instead of any global configuration.
const URI = 'http://myapp.com/verify-enchanted-link';
const enchantedLinkRes = await descopeClient.enchantedLink.signIn('desmond@descope.com', URI);
enchantedLinkRes.data.linkId; // Should be displayed to the user so they can click the corresponding link in the email
enchantedLinkRes.data.pendingRef; // Used to poll for a valid session
```

After sending the link, you must poll to receive a valid session using the `pendingRef` from
the previous step. A valid session will be returned only after the user clicks the right link.

```typescript
// Poll for a certain number of tries / time frame. You can control the polling interval and time frame
// with the optional WaitForSessionConfig
const jwtResponse = await descopeClient.enchantedLink.waitForSession(
  enchantedLinkRes.data.pendingRef,
);
// jwtResponse.data.sessionJwt;
// jwtResponse.data.refreshJwt;
```

To verify an enchanted link, your redirect page must call the validation function on the token (`t`) parameter (`https://your-redirect-address.com/verify?t=<token>`). Once the token is verified, the session polling will receive a valid response.

```typescript
try {
  await descopeClient.enchantedLink.verify('token');
  // token is invalid
} catch (error) {
  // token is valid
}
```

The session and refresh JWTs should be returned to the caller, and passed with every request in the session. Read more on [session validation](#session-validation)

### OAuth

Users can authenticate using their social logins, via the OAuth protocol. Configure your OAuth settings on the [Descope console](https://app.descope.com/settings/authentication/social). To start an OAuth flow call:

```typescript
// Choose an oauth provider out of the supported providers
// If configured globally, the return URL is optional. If provided however, it will be used
// instead of any global configuration.

const urlRes = await descopeClient.oauth.start['google'](redirectUrl);
urlRes.data.url; // Redirect the user to the returned URL to start the OAuth redirect chain
```

The user will authenticate with the authentication provider, and will be redirected back to the redirect URL, with an appended `code` HTTP URL parameter. Exchange it to validate the user:

```typescript
const jwtResponse = await descopeClient.oauth.exchange('token');
// jwtResponse.data.sessionJwt;
// jwtResponse.data.refreshJwt;
```

The session and refresh JWTs should be returned to the caller, and passed with every request in the session. Read more on [session validation](#session-validation)

### SSO/SAML

Users can authenticate to a specific tenant using SAML or Single Sign On. Configure your SSO/SAML settings on the [Descope console](https://app.descope.com/settings/authentication/sso). To start a flow call:

```typescript
// If configured globally, the return URL is optional. If provided however, it will be used
// instead of any global configuration.
const redirectUrl = 'https://my-app.com/handle-saml';
const urlRes = await descopeClient.saml.start('tenant'); // Choose which tenant to log into. An email can also be provided here and the domain will be extracted from it
urlRes.data.url; // Redirect the user to the given returned URL to start the SSO/SAML redirect chain
```

The user will authenticate with the authentication provider configured for that tenant, and will be redirected back to the redirect URL, with an appended `code` HTTP URL parameter. Exchange it to validate the user:

```typescript
const jwtResponse = await descopeClient.saml.exchange('token');
// jwtResponse.data.sessionJwt;
// jwtResponse.data.refreshJwt;
```

The session and refresh JWTs should be returned to the caller, and passed with every request in the session. Read more on [session validation](#session-validation)

### TOTP Authentication

The user can authenticate using an authenticator app, such as Google Authenticator.
Sign up like you would using any other authentication method. The sign up response
will then contain a QR code `image` that can be displayed to the user to scan using
their mobile device camera app, or the user can enter the `key` manually or click
on the link provided by the `provisioningURL`.

Existing users can add TOTP using the `update` function.

```typescript
// Every user must have a login ID. All other user information is optional
const loginId = 'desmond@descope.com';
const user = {
  name: 'Desmond Copland',
  phone: '212-555-1234',
  email: loginId,
};
const totpRes = await descopeClient.totp.signUp(loginId, user);
// Use one of the provided options to have the user add their credentials to the authenticator
totpRes.data.provisioningURL;
totpRes.data.image;
totpRes.data.key;
```

There are 3 different ways to allow the user to save their credentials in
their authenticator app - either by clicking the provisioning URL, scanning the QR
image or inserting the key manually. After that, signing in is done using the code
the app produces.

```typescript
const jwtResponse = await descopeClient.totp.verify(loginId, 'code');
// jwtResponse.data.sessionJwt;
// jwtResponse.data.refreshJwt;
```

The session and refresh JWTs should be returned to the caller, and passed with every request in the session. Read more on [session validation](#session-validation)

#### Deleting the TOTP Seed

Provide the `loginId` to the function to remove the user's TOTP seed.

```typescript
const response = await descopeClient.management.user.removeTOTPSeed(loginId);
```

#### Deleting Recovery Codes

Provide a login ID or user ID to the function to remove all of the user's recovery codes.

```typescript
const response = await descopeClient.management.user.removeRecoveryCodes(loginIdOrUserId);
```

### Passwords

The user can also authenticate with a password, though it's recommended to
prefer passwordless authentication methods if possible. Sign up requires the
caller to provide a valid password that meets all the requirements configured
for the [password authentication method](https://app.descope.com/settings/authentication/password) in the Descope console.

```js
// Every user must have a loginId. All other user information is optional
const loginId = 'desmond@descope.com';
const password = 'qYlvi65KaX';
const user = {
  name: 'Desmond Copeland',
  email: loginId,
};
const jwtResponse = await descopeClient.password.signUp(loginId, password, user);
// jwtResponse.data.sessionJwt;
// jwtResponse.data.refreshJwt;
```

The user can later sign in using the same loginId and password.

```js
const jwtResponse = await descopeClient.password.signIn(loginId, password);
// jwtResponse.data.sessionJwt;
// jwtResponse.data.refreshJwt;
```

The session and refresh JWTs should be returned to the caller, and passed with every request in the session. Read more on [session validation](#session-validation)

In case the user needs to update their password, one of two methods are available: Resetting their password or replacing their password

**Changing Passwords**

_NOTE: sendReset will only work if the user has a validated email address. Otherwise password reset prompts cannot be sent._

In the [password authentication method](https://app.descope.com/settings/authentication/password) in the Descope console, it is possible to define which alternative authentication method can be used in order to authenticate the user, in order to reset and update their password.

```js
// Start the reset process by sending a password reset prompt. In this example we'll assume
// that magic link is configured as the reset method. The optional redirect URL is used in the
// same way as in regular magic link authentication.
const loginId = 'desmond@descope.com';
const redirectURL = 'https://myapp.com/password-reset';
const passwordResetResponse = await descopeClient.password.sendReset(loginId, redirectURL);
```

The magic link, in this case, must then be verified like any other magic link (see the [magic link section](#magic-link) for more details). However, after verifying the user, it is expected
to allow them to provide a new password instead of the old one. Since the user is now authenticated, this is possible via:

```js
// The refresh token is required to make sure the user is authenticated.
await descopeClient.password.update(loginId, newPassword, token);
```

`update()` can always be called when the user is authenticated and has a valid session.

Alternatively, it is also possible to replace an existing active password with a new one.

```js
// Replaces the user's current password with a new one
const jwtResponse = await descopeClient.password.replace(loginId, oldPassword, newPassword);
// jwtResponse.data.sessionJwt;
// jwtResponse.data.refreshJwt;
```

### Session Validation

Every secure request performed between your client and server needs to be validated. The client sends
the session and refresh tokens with every request, and they are validated using one of the following:

```typescript
// Validate the session. Will throw if expired
const authInfo = await descopeClient.validateSession('sessionToken');

// If validateSession throws an exception, you will need to refresh the session using
const refreshed = await descopeClient.refreshSession('refreshToken');

// Alternatively, you could combine the two and
// have the session validated and automatically refreshed when expired
const combined = await descopeClient.validateAndRefreshSession('sessionToken', 'refreshToken');

// Optional: Validate audience  for backend-only flows
// Provide VerifyOptions with the expected audience(s)
const withAud = await descopeClient.validateSession('sessionToken', { audience: 'my-audience' });
const withAudArray = await descopeClient.validateSession('sessionToken', { audience: ['a', 'b'] });

// Audience is enforced for session JWTs only (including after refresh)
const refreshedWithAud = await descopeClient.refreshSession('refreshToken', { audience: 'api' });
const combinedWithAud = await descopeClient.validateAndRefreshSession(
  'sessionToken',
  'refreshToken',
  { audience: 'api' },
);
```

For access keys, you can also validate the returned session against an audience:

```typescript
const authInfo = await descopeClient.exchangeAccessKey('access_key', undefined, {
  audience: 'api',
});
```

For an access key bound to a resource, you can pass one of the resource's URIs, which must match exactly:

```typescript
const authInfo = await descopeClient.exchangeAccessKey(
  'access_key',
  { resource: 'https://api.example.com' },
  { audience: 'https://api.example.com' },
);
```

Choose the right session validation and refresh combination that suits your needs.
Refreshed sessions return the same response as is returned when users first sign up / log in,
containing the session and refresh tokens, as well as all of the JWT claims.
Make sure to return the session token from the response to the client if tokens are validated directly.

Usually, the tokens can be passed in and out via HTTP headers or via a cookie.
The implementation can defer according to your implementation. See our [examples](#code-examples) for a few examples.

If Roles & Permissions are used, validate them immediately after validating the session. See the [next section](#roles--permission-validation)
for more information.

Note: if refresh token rotation is enabled in Descope - `refreshSession` / `validateAndRefreshSession` will return a new refresh token, and the old one will be invalidated.

#### DPoP Sender-Constrained Tokens (RFC 9449)

When a session token is DPoP-bound (has a `cnf.jkt` claim), pass the request's DPoP details to
`validateSession` or `validateAndRefreshSession`. When the `dpop` option is passed, a missing or
invalid proof is rejected. Without it, a DPoP-bound token logs a warning and is accepted; the next
major version will reject it. Unbound tokens are not affected.
`validateAndRefreshSession` checks the proof after refreshing, so a rejected proof does not undo a
refresh token rotation.

```typescript
const [authorizationScheme, sessionToken] = (req.headers.authorization ?? '').split(' ');

const authInfo = await descopeClient.validateSession(sessionToken, {
  dpop: {
    proof: req.headers['dpop'] as string | undefined, // value of the DPoP header
    method: req.method,
    url: `${req.protocol}://${req.get('host')}${req.path}`, // must match the proof's htu
    authorizationScheme, // "Bearer" or "DPoP"
  },
});
```

> **Behind a proxy:** `url` must match the proof's `htu` (scheme, host, path). Node.js may see
> `http` when the client used `https`, so enable Express `trust proxy` or rebuild the URL yourself.

> **Replay protection:** a proof whose `jti` was accepted by the same SDK instance in the last
> 120 seconds is rejected. The store is in memory (max 100,000 entries, new proofs are rejected
> when full), so replays across server instances are not detected.

#### Session Validation Using Middleware

Alternatively, you can create a simple middleware function that internally uses the `validateSession` function.
This middleware will automatically parse the cookies from the request.
On failure, it will respond with `401 Unauthorized`.

```typescript
const authMiddleware = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const cookies = parseCookies(req);
    const out = await clientAuth.auth.validateSession(
      cookies[DescopeClient.SessionTokenCookieName],
      cookies[DescopeClient.RefreshTokenCookieName],
    );
    if (out?.cookies) {
      res.set('Set-Cookie', out.cookies);
    }
    next();
  } catch (e) {
    res.status(401).json({
      error: 'Unauthorized!',
    });
  }
};
```

### Roles & Permission Validation

When using Roles & Permission, it's important to validate the user has the required
authorization immediately after making sure the session is valid. Taking the `AuthenticationInfo`
received by the [session validation](#session-validation), call the following functions:

For multi-tenant uses:

```typescript
// You can validate specific permissions
const validTenantPermissions = descopeClient.validateTenantPermissions(authInfo, 'my-tenant-ID', [
  'Permission to validate',
]);
if (!validTenantPermissions) {
  // Deny access
}

// Or validate roles directly
const validTenantRoles = descopeClient.validateTenantRoles(authInfo, 'my-tenant-ID', [
  'Role to validate',
]);
if (!validTenantRoles) {
  // Deny access
}

// Or get the matched roles/permissions
const matchedTenantRoles = descopeClient.getMatchedTenantRoles(authInfo, 'my-tenant-ID', [
  'Role to validate',
  'Another role to validate',
]);

const matchedTenantPermissions = descopeClient.getMatchedTenantPermissions(
  authInfo,
  'my-tenant-ID',
  ['Permission to validate', 'Another permission to validate'],
);
```

When not using tenants use:

```typescript
// You can validate specific permissions
const validPermissions = descopeClient.validatePermissions(authInfo, ['Permission to validate']);
if (!validPermissions) {
  // Deny access
}

// Or validate roles directly
const validRoles = descopeClient.validateRoles(authInfo, ['Role to validate']);
if (!validRoles) {
  // Deny access
}

// Or get the matched roles/permissions
const matchedRoles = descopeClient.getMatchedRoles(authInfo, [
  'Role to validate',
  'Another role to validate',
]);

const matchedPermissions = descopeClient.getMatchedPermissions(authInfo, [
  'Permission to validate',
  'Another permission to validate',
]);
```

### Tenant Selection

For a user that has permissions to multiple tenants, you can set a specific tenant as the current selected one.
This will add an extra attribute to the refresh JWT and the session JWT with the selected tenant ID.

```typescript
const jwtResponse = await descopeClient.selectTenant('tenant-id', refreshToken);
```

When the project's `restoreLastTenant` setting is on and the selection names an application, the selected tenant is
remembered for that application, and selected again at the user's next sign-in to it when no tenant is specified.
To name the application, pass its ID in the options:

```typescript
const jwtResponse = await descopeClient.selectTenant('tenant-id', refreshToken, {
  ssoAppId: 'app-id',
});
```

To sign in to a specific application and get the tenant the user last selected in it, pass its ID as `ssoAppId` in the login options:

```typescript
import { LoginOptions } from '@descope/node-sdk';

const loginOptions: LoginOptions = { ssoAppId: 'app-id' };
await descopeClient.otp.signIn.email(loginId, loginOptions);
```

### Logging Out

You can log out a user from an active session by providing their `refreshToken` for that session.
After calling this function, you must invalidate or remove any cookies you have created.

```typescript
await descopeClient.logout(refreshToken);
```

It is also possible to sign the user out of all the devices they are currently signed-in with. Calling `logoutAll` will
invalidate all user's refresh tokens. After calling this function, you must invalidate or remove any cookies you have created.

```typescript
await descopeClient.logoutAll(refreshToken);
```

## Management Functions

It is very common for some form of management or automation to be required. These can be performed
using the management functions. Please note that these actions are more sensitive as they are administrative
in nature. Please use responsibly.

### Setup

To use the management API you'll need a `Management Key` along with your `Project ID`.
Create one in the [Descope Console](https://app.descope.com/settings/company/managementkeys).

```typescript
import DescopeClient from '@descope/node-sdk';

const descopeClient = DescopeClient({
  projectId: 'my-project-ID',
  managementKey: 'management-key',
});
```

### Manage Tenants

You can create, update, delete or load tenants, as well as read and update tenant settings:

```typescript
// The self provisioning domains or optional. If given they'll be used to associate
// Users logging in to this tenant
await descopeClient.management.tenant.create('My Tenant', ['domain.com'], {
  customAttributeName: 'val',
});

// You can optionally set your own ID when creating a tenant
await descopeClient.management.tenant.createWithId('my-custom-id', 'My Tenant', ['domain.com'], {
  customAttributeName: 'val',
});

// Update will override all fields as is. Use carefully.
await descopeClient.management.tenant.update(
  'my-custom-id',
  'My Tenant',
  ['domain.com', 'another-domain.com'],
  { customAttributeName: 'val' },
);

// Unlike update, patchTenant only changes the fields you provide - everything else
// (domains, customAttributes, enforceSSO, ...) is left untouched.
await descopeClient.management.tenant.patchTenant('my-custom-id', {
  name: 'My Tenant',
  disabled: true,
});

// Update the tenant's default roles by providing role names.
// These are project-level roles that will be automatically assigned to users in this tenant.
await descopeClient.management.tenant.updateDefaultRoles('my-custom-id', ['role1', 'role2']);

// Tenant deletion cannot be undone. Use carefully.
// Pass true to cascade value, in case you want to delete all users/keys associated only with this tenant
await descopeClient.management.tenant.delete('my-custom-id', false);

// Load tenant by id
const tenant = await descopeClient.management.tenant.load('my-custom-id');

// Load all tenants
const tenantsRes = await descopeClient.management.tenant.loadAll();
tenantsRes.data.forEach((tenant) => {
  // do something
});

// Search all tenants according to various parameters
const searchRes = await descopeClient.management.tenant.searchAll(['id']);
searchRes.data.forEach((tenant) => {
  // do something
});

// Load tenant settings by id
const tenantSettings = await descopeClient.management.tenant.getSettings('my-tenant-id');

// Update will override all fields as is. Use carefully.
await descopeClient.management.tenant.configureSettings('my-tenant-id', {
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
});

// Generate tenant admin self service link for SSO Suite (valid for 24 hours)
// ssoId can be provided for a specific sso configuration
// email can be provided to send the link to (email's templateId can be provided as well)
const res = await descopeClient.management.tenant.generateSSOConfigurationLink(
  'my-tenant-id',
  60 * 60 * 24,
);
console.log(res.adminSSOConfigurationLink);

// Optionally set an actor id, recorded as the audit actor for actions taken inside the SSO
// Suite (instead of the temporary user). It is used as-is for audit attribution and is not validated.
const resWithActor = await descopeClient.management.tenant.generateSSOConfigurationLink(
  'my-tenant-id',
  60 * 60 * 24,
  undefined, // ssoId
  undefined, // email
  undefined, // templateId
  'my-admin-actor-id', // actorId
);
console.log(resWithActor.adminSSOConfigurationLink);

// Verify that a tenant owns a domain (e.g. before using it as an SSO domain).
// Get the DNS TXT record values for the domain, publish any one of them as a TXT record on it,
// then verify.
const record = await descopeClient.management.tenant.getDomainVerificationRecord(
  'my-tenant-id',
  'example.com',
);
console.log(record.data.txtValues);

// Checks the DNS TXT record now and saves nothing. Fails when none of the TXT values is found
// on the domain. When the project requires verified SSO domains, the record is checked again when
// the domain is added to the tenant, so keep it published until then.
const verifyRes = await descopeClient.management.tenant.verifyDomain('my-tenant-id', 'example.com');
console.log(verifyRes.data.verified);

// To skip the TXT record check for the domains a request adds, set ignoreDomainVerification in
// tenant.configureSettings, or pass true as the last argument of sso.configureSAMLSettings,
// sso.configureSAMLByMetadata or sso.configureOIDCSettings.
// Only a project-wide management key may set it: tenant-scoped keys get an error.
// configureSettings replaces every tenant setting, so start from the current ones.
const { data: currentSettings } = await descopeClient.management.tenant.getSettings('my-tenant-id');
await descopeClient.management.tenant.configureSettings('my-tenant-id', {
  ...currentSettings,
  domains: [...(currentSettings.domains || []), 'example.com'],
  ignoreDomainVerification: true,
});
```

### Manage Families

You can create, update, delete or search families, manage the users linked to them, and
impersonate a family dependent (a shadow-profile user with no login credentials of their own):

```typescript
// Create a family. The family ID is generated automatically.
const family = await descopeClient.management.family.create('My Family', {
  customAttributeName: 'val',
});

// Create a family with a caller-supplied ID.
await descopeClient.management.family.createWithId('my-family-id', 'My Other Family');

// Update will override all provided fields as is. Omitted fields are left unchanged.
// customAttributes replaces all of the family's custom attributes, it is not merged.
await descopeClient.management.family.update(family.data.id, 'My Family', {
  customAttributeName: 'val2',
});

// Family deletion cannot be undone. Use carefully.
await descopeClient.management.family.delete(family.data.id);

// Search families according to various parameters. Called with no options, returns all families.
const searchRes = await descopeClient.management.family.searchAll({ text: 'My Family' });
searchRes.data.forEach((f) => {
  // do something
});

// Create a dependent (shadow profile) user in a family - a user with no login credentials of
// their own. When loginId is omitted it is derived from name; email/phone are never used as the
// login ID since they are not unique - a dependent may share them with their guardian.
const dependent = await descopeClient.management.family.createDependent(family.data.id, {
  name: 'My Dependent',
});

// Dependent deletion cannot be undone. The family is inferred from the dependent. Regular
// (non-dependent) family members are removed via user.removeFamilies, not deleted.
await descopeClient.management.family.deleteDependent(dependent.data.userId);

// Add a user to one or more families. Each entry may also set the user's roles and family-scoped
// attributes for that family in the same call; omitting roleNames or familyScopedAttributes on a
// family the user already belongs to leaves them unchanged.
await descopeClient.management.user.addFamilies('user-login-id', [
  { familyId: family.data.id, roleNames: ['role1'] },
]);

// Remove a user from one or more families.
await descopeClient.management.user.removeFamilies('user-login-id', [family.data.id]);

// Impersonate a family dependent. The impersonator (by user ID or login ID) must be a member of
// the dependent's family and hold the family impersonate-dependents permission there.
const impersonateRes = await descopeClient.management.family.impersonateDependent(
  'admin-user-id',
  'dependent-login-id',
  family.data.id, // optional - scopes the impersonated session to this family
);
console.log(impersonateRes.data.jwt);

// Stop impersonating a family dependent and return to the acting admin's own session.
const stopRes = await descopeClient.management.family.stopImpersonation(impersonateRes.data.jwt);
console.log(stopRes.data.jwt);

// Get and configure the project's family account settings. Omitted fields are left unchanged.
const settings = await descopeClient.management.family.getSettings();
await descopeClient.management.family.configureSettings({
  enabled: true,
  maxFamilyMembers: 5,
  allowMultipleFamiliesUsers: false,
});

// Manage custom attribute definitions on the family entity itself.
await descopeClient.management.family.createCustomAttributes([{ name: 'plan', type: 1 }]);
const familyAttrs = await descopeClient.management.family.getCustomAttributes();
await descopeClient.management.family.deleteCustomAttributes(['plan']);

// Manage family-scoped user custom attribute definitions - user attributes whose values are held
// per family membership (AssociatedFamily.familyScopedAttributes) rather than on the user.
await descopeClient.management.user.createFamilyScopedCustomAttributes([
  { name: 'nickname', type: 1 },
]);
const familyScopedAttrs = await descopeClient.management.user.getFamilyScopedCustomAttributes();
await descopeClient.management.user.deleteFamilyScopedCustomAttributes(['nickname']);
```

### Manage Password

You can read and update any tenant password settings and policy:

```typescript
// Load tenant password settings by id
const passwordSettings = await descopeClient.management.password.getSettings('my-tenant-id');

// Update will override all fields as is. Use carefully.
await descopeClient.management.password.configureSettings('my-tenant-id', {
  enabled: true,
  minLength: 8,
  expiration: true,
  expirationWeeks: 4,
  lock: true,
  lockAttempts: 5,
  reuse: true,
  reuseAmount: 6,
  lowercase: true,
  uppercase: false,
  number: true,
  nonAlphanumeric: false,
});
```

### Manage SSO applications

You can create, update, delete or load SSO applications:

```typescript
// Create OIDC SSO application
await descopeClient.management.ssoApplication.createOidcApplication({
  name: 'My OIDC app name',
  loginPageUrl: 'http://dummy.com/login',
  clientType: 'confidential', // 'confidential' or 'public'; if omitted, the account's default is used (see oidcSettings.clientType on load)
  // Optional: send the app's back-channel logout URL a logout token when the user is force logged out
  backChannelLogoutUrl: 'https://dummy.com/backchannel-logout',
  notifyOnForceLogout: true,
});

// Create SAML SSO application
await descopeClient.management.ssoApplication.createSamlApplication({
  name: 'My SAML app name',
  loginPageUrl: 'http://dummy.com/login',
  useMetadataInfo: true,
  metadataUrl: 'http://dummy.com/metadata',
  // Optional SAML Single Logout (SLO): the service provider can log the user out with a signed
  // LogoutRequest, and it is sent one when a logout reaches the user's applications
  singleLogoutEnabled: true,
  singleLogoutPropagation: 'allApps', // 'none' (default) or 'allApps'
  singleLogoutScope: 'session', // 'session' or 'allSessions'
  notifyOnForceLogout: true, // also send it a LogoutRequest on a force logout (requires the 'soap' binding)
});

// Create WS-Fed SSO application
await descopeClient.management.ssoApplication.createWsFedApplication({
  name: 'My WS-Fed app name',
  loginPageUrl: 'http://dummy.com/login',
  realm: 'urn:myapp:realm',
  replyUrl: 'http://dummy.com/reply',
});

// Update OIDC SSO application.
// Update will override all fields as is. Use carefully.
await descopeClient.management.ssoApplication.updateOidcApplication({
  id: 'my-app-id',
  name: 'My OIDC app name',
  loginPageUrl: 'http://dummy.com/login',
  clientType: 'confidential', // pass the app's current client type
  backChannelLogoutUrl: 'https://dummy.com/backchannel-logout', // an update without it clears it
});

// Update SAML SSO application.
// Update will override all fields as is. Use carefully.
await descopeClient.management.ssoApplication.updateSamlApplication({
  id: 'my-app-id',
  name: 'My SAML app name',
  loginPageUrl: 'http://dummy.com/login',
  enabled: true,
  useMetadataInfo: false,
  entityId: 'entity1234',
  aceUrl: 'http://dummy.com/acs',
  certificate: 'certificate',
});

// Update WS-Fed SSO application.
// Update will override all fields as is. Use carefully.
await descopeClient.management.ssoApplication.updateWsFedApplication({
  id: 'my-app-id',
  name: 'My WS-Fed app name',
  loginPageUrl: 'http://dummy.com/login',
  enabled: true,
  realm: 'urn:myapp:realm',
  replyUrl: 'http://dummy.com/reply',
});

// SSO application deletion cannot be undone. Use carefully.
await descopeClient.management.ssoApplication.delete('my-app-id');

// Load SSO application by id
const app = await descopeClient.management.ssoApplication.load('my-app-id');

// Load all SSO applications
const appsRes = await descopeClient.management.ssoApplication.loadAll();
appsRes.data.forEach((app) => {
  // do something
});
```

### Manage Users

You can create, update, delete or load users, as well as search according to filters:

```typescript
// A user must have a login ID, other fields are optional.
// Roles should be set directly if no tenants exist, otherwise set
// on a per-tenant basis.
await descopeClient.management.user.create('desmond@descope.com', {
  email: 'desmond@descope.com',
  displayName: 'Desmond Copeland',
  userTenants: [{ tenantId: 'tenant-ID1', roleNames: ['role-name1'] }],
});

// Alternatively, a user can be created and invited via an email / text message.
// Make sure to configure the invite URL in the Descope console prior to using this function,
// and that an email address / phone number is provided in the information.
await descopeClient.management.user.invite('desmond@descope.com', {
  email: 'desmond@descope.com',
  displayName: 'Desmond Copeland',
  userTenants: [{ tenantId: 'tenant-ID1', roleNames: ['role-name1'] }],
  // You can override the project's User Invitation Redirect URL with this parameter
  inviteUrl: '<invite-url>',
  // You can inject custom data into the template.
  // Note that you first need to configure custom template in Descope Console
  // For example: configure {{options_k1}} in the custom template, and pass { k1: 'v1' } as templateOptions
  templateOptions: { k1: 'v1', k2: 'v2' },
});

// You can invite batch of users via an email / text message.
// Make sure to configure the invite URL in the Descope console prior to using this function,
// and that an email address / phone number is provided in the information. You can also set
// a cleartext password or import a prehashed one from another service.
// Note: This function will send an invitation to each user in the `users` array. If you want to create users without sending invitations, use `createBatch` instead.
await descopeClient.management.user.inviteBatch(
  [
    {
      loginId: 'desmond@descope.com',
      email: 'desmond@descope.com',
      phone: '+123456789123',
      displayName: 'Desmond Copeland',
      userTenants: [{ tenantId: 'tenant-ID1', roleNames: ['role-name1'] }],
      hashedPassword: {
        bcrypt: {
          hash: '$2a$...',
        },
      },
    },
  ],
  '<invite_url>',
  true,
  false,
);

// Create a batch of users.
// This is useful when you want to create users programmatically without triggering the invitation flow.
// You can set a cleartext password or import a prehashed one from another service.
// Note: This function will NOT send an invitation to the created users. If invitations are required use `inviteBatch` instead.
await descopeClient.management.user.createBatch([
  {
    loginId: 'desmond@descope.com',
    email: 'desmond@descope.com',
    phone: '+123456789123',
    displayName: 'Desmond Copeland',
    userTenants: [{ tenantId: 'tenant-ID1', roleNames: ['role-name1'] }],
    hashedPassword: {
      bcrypt: {
        hash: '$2a$...',
      },
    },
  },
]);

// Update will override all fields as is, including family memberships: omitting
// familyAssociations removes the user from all of their families, and updating a dependent
// requires familyAssociations with the dependent's family. Use carefully, or use patch instead.
await descopeClient.management.user.update('desmond@descope.com', {
  email: 'desmond@descope.com',
  displayName: 'Desmond Copeland',
  userTenants: [{ tenantId: 'tenant-ID1', roleNames: ['role-name1'] }],
});

// Update explicit data for a user rather than overriding all fields
await descopeClient.management.user.updatePhone('desmond@descope.com', '+18005551234', true);
await descopeClient.management.user.updateLoginId('desmond@descope.com', 'bane@descope.com');
await descopeClient.management.user.removeTenantRoles(
  'desmond@descope.com',
  'tenant-ID1',
  'role-name2',
);

// Update explicit user's data using patch (will override only provided fields)
const options: PatchUserOptions = { displayName: 'Desmond Copeland Jr.' };
await descopeClient.management.user.patch('desmond@descope.com', options);

// User deletion cannot be undone. Use carefully.
await descopeClient.management.user.delete('desmond@descope.com');
// Delete a batch of users. This requires Descope user IDs.
await descopeClient.management.user.deleteBatch(['<user-ID-1>', '<user-ID-2>']);

// Load specific user
const userRes = await descopeClient.management.user.load('desmond@descope.com');

// If needed, users can be loaded using the user ID as well
const userRes = await descopeClient.management.user.loadByUserId('<user-ID>');

// loadUsers - load users by their user id, optionally you can decide if to return invalid users
const usersRes = await descopeClient.management.user.loadUsers(['<user-ID>']);
usersRes.data.forEach((user) => {
  // do something
});

// Search all users, optionally according to tenant and/or role filter
// Results can be paginated using the limit and page parameters
// Additional filters: verifiedEmail, verifiedPhone, statuses, roles, tenantIds, etc.
const usersRes = await descopeClient.management.user.search({
  tenantIds: ['tenant-ID'],
  verifiedEmail: true, // optional: filter by verified email status
  verifiedPhone: false, // optional: filter by verified phone status
});
console.log('Total users:', usersRes.data.total);
usersRes.data.users.forEach((user) => {
  // do something
});

// Search the users disabled in a tenant: statusTenantId matches each user's status in that tenant
// instead of the project status
const disabledInTenant = await descopeClient.management.user.search({
  tenantIds: ['tenant-ID'],
  statuses: ['disabled'],
  statusTenantId: 'tenant-ID',
});

await descopeClient.management.user.logoutUser('my-custom-id');

await descopeClient.management.user.logoutUserByUserId('<user-ID>');

// Logout sessions by creation time. Each matching session is logged out on its next refresh or validation.
// At least one of `before` or `after` is required. `before` defaults to the server's current time; prefer
// omitting it over passing new Date(), since a `before` in the future is rejected. Optionally limit to
// specific session types with `sessionTypes`. The range stays active for a year. Deleting it stops it from
// logging out matching sessions it hasn't logged out yet; sessions already logged out stay logged out.
// The returned range is what the server stored, which may have a later `after` than requested.
// For example, log out sessions created in the last hour:
const rangeRes = await descopeClient.management.user.logoutSessionsCreatedBetween({
  after: new Date(Date.now() - 3600 * 1000),
});
const rangesRes = await descopeClient.management.user.listLogoutSessionRanges();
await descopeClient.management.user.deleteLogoutSessionRange(rangeRes.data.id);

// Get users' authentication history
const userIds = ['user-id-1', 'user-id-2'];
const usersHistoryRes = await descopeClient.management.user.history(userIds);
usersHistoryRes.forEach((userHistory) => {
  // do something
});
```

#### Manage the Last Selected Tenant

You can manage the tenant a user last selected in each application. When the project's `restoreLastTenant`
setting is on, that tenant is selected again at the user's next sign-in to the application when no tenant is specified.

```typescript
// List the tenant the user last selected in each application
const lastTenantsRes = await descopeClient.management.user.listLastTenants('desmond@descope.com');
lastTenantsRes.data.forEach(({ appId, tenantId, modifiedTime }) => {
  // do something
});

// Set the tenant the user last selected in an application (the user must be a member of the tenant)
await descopeClient.management.user.setLastTenant('desmond@descope.com', 'app-id', 'tenant-id');

// Delete the value for an application, or omit the application ID to delete the values for all applications
await descopeClient.management.user.deleteLastTenant('desmond@descope.com', 'app-id');
await descopeClient.management.user.deleteLastTenant('desmond@descope.com');
```

#### Set or Expire User Password

You can set a new active password for a user that they can sign in with.
You can also set a temporary password that they user will be forced to change on the next login.
For a user that already has an active password, you can expire their current password, effectively requiring them to change it on the next login.

```typescript
// Set a user's temporary password
await descopeClient.management.user.setTemporaryPassword('<login-ID>', '<some-password>');

// Set a user's password
await descopeClient.management.user.setActivePassword('<login-ID>', '<some-password>');

// Or alternatively, expire a user password
await descopeClient.management.user.expirePassword('<login-ID>');
```

### Manage Project

You can update project name and tags, as well as clone the current project to a new one:

```typescript
// Update will override all fields as is. Use carefully.
await descopeClient.management.project.updateName('new-project-name');

// Set will override all fields as is. Use carefully.
await descopeClient.management.project.updateTags(['tag1!', 'new']);

// Clone the current project to a new one
// Note that this action is supported only with a pro license or above.
const cloneRes = await descopeClient.management.project.clone('new-project-name');
```

With using a company management key you can get a list of all the projects in the company:

```typescript
const projects = await descopeClient.management.project.listProjects();
```

You can manage your project's settings and configurations by exporting a snapshot:

```typescript
// Exports the current state of the project
const exportRes = await descopeClient.management.project.exportSnapshot();
```

You can also import previously exported snapshots into the same project or a different one:

```typescript
const validateReq = {
  files: exportRes.data.files,
};

// Validate that an exported snapshot can be imported into the current project
const validateRes = await descopeClient.management.project.import(files);
if (!validateRes.ok) {
  // validation failed, check failures and missingSecrets to fix this
}

// Import the previously exported snapshot into the current project
const importReq = {
  files: exportRes.data.files,
};

await descopeClient.management.project.importSnapshot(files);
```

You can rotate the project signing key, create additional signing keys, list them and revoke them:

```typescript
// Rotate the session signing key (RS256 by default, or RS384 where it is enabled for the project).
// The new key starts signing within up to 20 minutes, so services that cache the project's keys can pick it up first.
// Set revokeExisting=true to switch at once - for incident response only, since it invalidates every token the
// previous key signed. It is refused when the algorithm changes.
const rotateRes = await descopeClient.management.project.rotateSignKey('RS384');

// Create an additional signing key: RS384, ES384, ES256 or ML-DSA-44
const createRes = await descopeClient.management.project.createAdditionalSignKey('ES384');

// List the unrevoked signing keys, newest first
const keysRes = await descopeClient.management.project.listSignKeys();

// Revoke a signing key
await descopeClient.management.project.revokeSignKey(createRes.data.keyId);
```

### Manage Access Keys

You can create, update, delete or load access keys, as well as search according to filters:

```typescript
// An access key must have a name and expiration, other fields are optional.
// Roles should be set directly if no tenants exist, otherwise set
// on a per-tenant basis.
// If userId is supplied, then authorization will be ignored, and the access key will be bound to the user's authorization.
// If customClaims is supplied, then those claims will be present in the JWT returned by calls to ExchangeAccessKey.
// If description is supplied, then the access key will hold a descriptive text.
// If permittedIps is supplied, then the access key can only be used from that list of IP addresses or CIDR ranges.
// Creating a key is never retried automatically, since every call that reaches the server creates another key.
// After a failure, search for the key before calling create again.
await descopeClient.management.accessKey.create(
  'key-name',
  123456789, // expiration time
  null,
  [{ tenantId: 'tenant-ID1', roleNames: ['role-name1'] }],
  undefined, // userId
  undefined, // customClaims
  undefined, // description
  undefined, // permittedIps
  { attributeName: 'attributeValue' }, // customAttributes
);

// An access key can be bound to one resource and a selection of the resource's permission scopes.
// Every exchange puts the permissions the selected scopes resolve to in the token, with aud set to
// the resource's URIs. For a key with a userId they are capped by the user's current permissions.
// A key with a resource has no roles.
await descopeClient.management.accessKey.create(
  'key-name',
  0, // expiration time
  undefined, // roles
  undefined, // tenants
  'user-id', // userId
  undefined, // customClaims
  undefined, // description
  undefined, // permittedIps
  undefined, // customAttributes
  { id: 'resource-id', scopes: ['read', 'write'] }, // resource
);

// Load specific user
const accessKeyRes = await descopeClient.management.accessKey.load('key-id');

// Search all users, optionally according to tenant and/or role filter
const accessKeysRes = await descopeClient.management.accessKey.searchAll(['tenant-ID']);
accessKeysRes.data.forEach((accessKey) => {
  // do something
});

// Update will override all fields as is. Use carefully.
await descopeClient.management.accessKey.update('key-id', 'new-key-name', 'new-description');

// Update can change the key's resource. Leaving the resource out keeps it as it is,
// { scopes } replaces the scopes of the key's current resource,
// { id, scopes } binds the key to another resource (or a key without roles to a resource),
// and { remove: true } removes the resource, turning the key back into a regular key.
// Removal works only for a key without a bound user (userId); to drop it there, create a new key.
await descopeClient.management.accessKey.update(
  'key-id',
  'key-name',
  undefined, // description
  undefined, // roles
  undefined, // tenants
  undefined, // customClaims
  undefined, // permittedIps
  undefined, // customAttributes
  { id: 'other-resource-id', scopes: ['read'] }, // resource
);

// Remove the key's resource explicitly (only for a key without a bound user).
// An empty resource ({}) keeps the resource as it is, and an empty scopes list is rejected.
await descopeClient.management.accessKey.update(
  'key-id',
  'key-name',
  undefined, // description
  undefined, // roles
  undefined, // tenants
  undefined, // customClaims
  undefined, // permittedIps
  undefined, // customAttributes
  { remove: true }, // resource
);

// Access keys can be deactivated to prevent usage. This can be undone using "activate".
await descopeClient.management.accessKey.deactivate('key-id');

// Disabled access keys can be activated once again.
await descopeClient.management.accessKey.activate('key-id');

// Access key deletion cannot be undone. Use carefully.
await descopeClient.management.accessKey.delete('key-id');
```

### Manage SCIM Keys

You can create, rotate, update, revoke, activate and load the SCIM access keys of a tenant.
Every method takes an optional `ssoId`. Leaving it out targets the tenant's default SSO configuration, not every configuration. `load` is the exception: leaving it out returns the keys of every SSO configuration.

```typescript
// Create a SCIM key. The cleartext is returned only once: configure it and scimUrl in the identity provider.
// expireTime is in epoch seconds. Leave it out (or pass 0) for a key that never expires.
const { cleartext, scimUrl } = (
  await descopeClient.management.scimKey.create('tenant-id', {
    ssoId: 'sso-id',
    permittedIps: ['10.0.0.1', '192.168.1.0/24'],
  })
).data;

// Rotate creates a new key and revokes the existing ones of the same SSO configuration.
// SCIM provisioning fails until the identity provider has the new cleartext.
// permittedIps: leave it out to keep the replaced key's IPs, pass [] to clear them, or pass a list to replace them.
// expireTime is never taken from the replaced key.
// revokeMode: 'delete' (the default) removes the old keys, 'deactivate' keeps them so they can be activated again.
await descopeClient.management.scimKey.rotate('tenant-id', { revokeMode: 'deactivate' });

// Update a key's expiry and permitted IPs. Omitted fields keep their value.
// expireTime: 0 makes the key never expire. permittedIps: [] removes the key's IPs.
await descopeClient.management.scimKey.update('tenant-id', 'key-id', {
  expireTime: 0,
  permittedIps: [],
});

// Revoke all keys of the SSO configuration. SCIM provisioning stops until a new key is configured.
const revokedKeyIds = (
  await descopeClient.management.scimKey.revoke('tenant-id', { revokeMode: 'deactivate' })
).data;

// Activate keys that were revoked with revokeMode 'deactivate'. Deleted keys cannot be restored.
await descopeClient.management.scimKey.activate('tenant-id', ['key-id']);

// Load the tenant's SCIM keys. Pass an ssoId to load only the keys of that SSO configuration.
const scimKeysRes = await descopeClient.management.scimKey.load('tenant-id');
scimKeysRes.data.forEach(({ key, ssoId }) => {
  // do something
});
```

### Manage SSO Setting

You can manage SSO settings and map SSO group roles and user attributes.

```typescript
// You can get SSO settings for a specific tenant ID
// You can pass ssoId in case using multi SSO and you want to load specific SSO configuration
const ssoSettings = await descopeClient.management.sso.loadSettings('tenant-id');

// You can get all configured SSO settings for a specific tenant ID (for multi SSO usage)
const allSSOSettings = await descopeClient.management.sso.loadAllSettings('tenant-id');

// You can configure SSO settings manually by setting the required fields directly
// You can pass ssoId in case using multi SSO and you want to configure specific SSO configuration
const tenantId = 'tenant-id'; // Which tenant this configuration is for
const idpUrl = 'https://idp.com';
const entityId = 'my-idp-entity-id';
const idpCert = '<your-cert-here>';
const redirectURL = 'https://my-app.com/handle-sso'; // Global redirect URL for SSO/SAML
const domains = ['tenant-users.com']; // Users authentication with this domain will be logged in to this tenant
await descopeClient.management.sso.configureSAMLSettings(
  tenantID,
  { idpUrl, entityId, idpCert },
  redirectURL,
  domains,
);

// Alternatively, configure using an SSO metadata URL
// You can pass ssoId in case using multi SSO and you want to configure specific SSO configuration
await descopeClient.management.sso.configureSAMLByMetadata(
  tenantID,
  { idpMetadataUrl: 'https://idp.com/my-idp-metadata' },
  redirectURL,
  domains,
);

// Descope signs the SAML AuthnRequest it sends to the IdP. A few IdPs reject a signed request because
// their trusted provider entry holds no signing certificate for Descope - pass disableSignRequest on the
// settings (available on both variants above) to send the request unsigned for that configuration only.
await descopeClient.management.sso.configureSAMLSettings(
  tenantID,
  { idpUrl, entityId, idpCert, disableSignRequest: true },
  redirectURL,
  domains,
);

// A configuration can be classified as authentication only: a login through it verifies the person's
// identity and returns the IdP response, creating no user and issuing no session, so it grants no
// access to your application. Omit authenticationOnly and the stored classification is kept, so an
// ordinary settings edit cannot clear it by omission; pass false to clear it. The same field is on the
// OIDC and Cross-App Access settings, and setting it through any one of them classifies the whole
// configuration. Read it back from the load response's top-level authenticationOnly.
await descopeClient.management.sso.configureSAMLSettings(
  tenantID,
  { idpUrl, entityId, idpCert, authenticationOnly: true },
  redirectURL,
  domains,
);

// JIT provisioning can be turned off per SSO configuration: a login through it then signs in only
// users who already exist (invited, or provisioned through SCIM) and refuses anyone else. It applies to
// the configuration named by ssoId, or to the tenant's default configuration when ssoId is omitted.
// Omit jitDisabled to keep the stored value; pass false to turn JIT back on. The same field is on the
// OIDC settings. Read it back from the load response's top-level jitDisabled.
await descopeClient.management.sso.configureSAMLSettings(
  tenantID,
  { idpUrl, entityId, idpCert, jitDisabled: true },
  redirectURL,
  domains,
  'my-sso-id', // ssoId: omit for the tenant's default SSO configuration
);

// Accepted audiences let a SAML assertion carry one of these audience values in place of the tenant's
// SP entity ID, for an IdP that sends a different audience and can't be changed. Each value must match
// exactly (surrounding whitespace is ignored); an empty string accepts an empty audience. Up to 20
// values, on both configureSAMLSettings and configureSAMLByMetadata. Omit acceptedAudiences to keep the
// stored values; pass an array to replace them, or an empty array to clear them. Read them back from
// the load response's saml.acceptedAudiences.
await descopeClient.management.sso.configureSAMLSettings(
  tenantID,
  { idpUrl, entityId, idpCert, acceptedAudiences: ['https://previous-sp.example.com'] },
  redirectURL,
  domains,
);

// SAML single logout can be turned on per SSO configuration (off by default): a logout that asks for
// it also signs the user out at the IdP. Set it up in the IdP with Descope's SP signing certificate
// and single logout URL, read from the load response's saml.spSingleLogoutUrl. idpSingleLogoutUrl is
// the IdP's SingleLogoutService URL (HTTP-Redirect binding); with configureSAMLByMetadata it can be
// left empty to take it from the IdP metadata. Omit either field to keep the stored value; pass false
// or an empty string to clear it.
await descopeClient.management.sso.configureSAMLSettings(
  tenantID,
  {
    idpUrl,
    entityId,
    idpCert,
    singleLogoutEnabled: true,
    idpSingleLogoutUrl: 'https://idp.com/slo',
  },
  redirectURL,
  domains,
);

// defaultFgaRelations grants FGA relations to every user who logs in through this SSO configuration
// when no FGA group mapping applies. It works the same with configureSAMLByMetadata,
// configureOIDCSettings and configureXAASettings. Omit it to keep the stored relations; pass an empty
// array to clear them.
await descopeClient.management.sso.configureSAMLSettings(
  tenantID,
  {
    idpUrl,
    entityId,
    idpCert,
    defaultFgaRelations: [{ namespace: 'doc', relationDefinition: 'viewer', resource: 'doc-1' }],
  },
  redirectURL,
  domains,
);

// In case SSO is configured to work with OIDC use the following
// You can pass ssoId in case using multi SSO and you want to configure specific SSO configuration
const name = 'some-name';
const clientId = 'client id of OIDC';
const clientSecret = 'client secret';
// usePkce sends a PKCE code challenge to the IdP; omit it to keep the stored value
await descopeClient.management.sso.configureOIDCSettings(
  tenantID,
  { name, clientId, clientSecret, redirectUrl, usePkce: true },
  domains,
);

// You can create new SSO configuration (aka multi SSO)
const ssoId = 'my-new-additional-sso-id';
const displayName = 'My additional SSO configuration';
await descopeClient.management.sso.newSettings(tenantID, ssoId, displayName);

// You can delete existing SSO configuration
// You can pass ssoId in case using multi SSO and you want to delete specific SSO configuration
await descopeClient.management.sso.deleteSettings(tenantID);

// You can disable an SSO configuration without deleting it, and enable it again later.
// Its settings, mappings and domains are kept, so re-enabling needs no payload.
// You can pass ssoId in case using multi SSO and you want to disable a specific SSO configuration
await descopeClient.management.sso.configureAuthType(tenantID, 'none', ssoId);
// Enable it again on the protocol it is configured for ('saml' or 'oidc')
await descopeClient.management.sso.configureAuthType(tenantID, 'saml', ssoId);
```

Note: Certificates should have a similar structure to:

```
-----BEGIN CERTIFICATE-----
Certifcate contents
-----END CERTIFICATE-----
```

// You can delete SSO settings for a specific tenant ID
await descopeClient.management.sso.deleteSettings("tenant-id")

### Manage Permissions

You can create, update, delete or load permissions:

```typescript
// You can optionally set a description for a permission.
const name = 'My Permission';
let description = 'Optional description to briefly explain what this permission allows.';
await descopeClient.management.permission.create(name, description);

// Update will override all fields as is. Use carefully.
const newName = 'My Updated Permission';
description = 'A revised description';
await descopeClient.management.permission.update(name, newName, description);

// Permission deletion cannot be undone. Use carefully.
await descopeClient.management.permission.delete(newName);

// Load all permissions
const permissionsRes = await descopeClient.management.permission.loadAll();
permissionsRes.data.forEach((permission) => {
  // do something
});
```

### Manage Roles

You can create, update, delete or load roles:

```typescript
// You can optionally set a description and associated permission for a roles.
// The optional `tenantId` will scope this role for a specific tenant. If left empty, the role will be available to all tenants.
const name = 'My Role';
const tenantId = '<tenant id>';
let description = 'Optional description to briefly explain what this role allows.';
const permissionNames = ['My Updated Permission'];
descopeClient.management.role.create(name, description, permissionNames, tenantId);

// Update will override all fields as is. Use carefully.
// For example, updating a private role without the last `privateRole` argument makes it visible.
const newName = 'My Updated Role';
description = 'A revised description';
permissionNames.push('Another Permission');
descopeClient.management.role.update(name, newName, description, permissionNames, tenantId);

// Role deletion cannot be undone. Use carefully.
descopeClient.management.role.delete(newName, tenantId);

// Load all roles
const rolesRes = await descopeClient.management.role.loadAll();
rolesRes.data.forEach((role) => {
  // do something
});

// Search roles
const rolesRes = await descopeClient.management.role.search({
  tenantIds: ['t1', 't2'],
  roleNames: ['role1'], // or roleIds, to search by role ID
});
rolesRes.data.forEach((role) => {
  // do something
});
```

### Query SSO Groups

You can query SSO groups:

```typescript
// Load all groups for a given tenant id
const groupsRes = descopeClient.management.group.loadAllGroups('tenant-id');

// Load all groups for the given user IDs (can be found in the user's JWT)
const groupsRes = descopeClient.management.group.loadAllGroupsForMember('tenant-id', [
  'user-id-1',
  'user-id-2',
]);

// Load all groups for the given user login IDs (used for sign-in)
const groupsRes = descopeClient.management.group.loadAllGroupsForMember(
  'tenant-id',
  [],
  ['login-id-1', 'login-id-2'],
);

// Load all group's members by the given group id
const groupsRes = descopeClient.management.group.loadAllGroupMembers('tenant-id', 'group-id');

groupsRes.data.forEach((group) => {
  // do something
});
```

### Manage Custom Groups

Custom groups are tenant groups that are managed only through Descope. Identity providers (SCIM, SSO) never change them. The members of a custom group get the group's roles in the group's tenant.

The queries in [Query SSO Groups](#query-sso-groups) also return custom groups, with `source` set to `custom`, unless you filter by an SSO configuration id. The functions below work on custom groups only, and fail for a group that came from an identity provider.

You can create, update, delete or import custom groups, and change their members and roles:

```typescript
const tenantId = 'tenant-id';

// Create a custom group. Only the tenant ID and the name are required.
// The name must be unique among the custom groups of the tenant.
// Roles are given by name, and must be project-level roles or roles of the same tenant.
// Members are given by user IDs and/or login IDs, and must already be members of the tenant.
const createRes = await descopeClient.management.group.create(tenantId, 'Engineering', {
  description: 'Optional description to briefly explain what this group is for.',
  roleNames: ['Editor'],
  userIds: ['user-id-1'],
  loginIds: ['login-id-2'],
  fgaRelations: [{ resource: 'doc1', relationDefinition: 'viewer', namespace: 'doc' }],
});
// The group is returned without its members, and with its name in `display`.
const groupId = createRes.data.id;

// Update will override the name, description, roles and FGA relations as is. Use carefully.
// An option you leave out is cleared, so pass the current value to keep it.
// Update does not change the members of the group.
await descopeClient.management.group.update(tenantId, groupId, 'Engineering Team', {
  description: 'A revised description',
  roleNames: ['Editor', 'Viewer'],
  fgaRelations: [{ resource: 'doc1', relationDefinition: 'viewer', namespace: 'doc' }],
});

// Add members by user IDs and/or login IDs. Adding an existing member is not an error.
// A call takes up to 1,000 members, so fill a bigger group with several calls.
await descopeClient.management.group.addMembers(tenantId, groupId, ['user-id-3'], ['login-id-4']);

// Remove members by user IDs and/or login IDs. Removing a user who is not a member is not an error.
await descopeClient.management.group.removeMembers(tenantId, groupId, ['user-id-1']);

// Add roles to the group. Adding a role the group already has is not an error.
await descopeClient.management.group.addRoles(tenantId, groupId, ['Auditor']);

// Remove roles from the group. Removing a role the group does not have is not an error.
await descopeClient.management.group.removeRoles(tenantId, groupId, ['Viewer']);

// Import up to 100 custom groups in one call.
// A group whose name already exists in its tenant is updated additively: a non-empty description
// replaces the current one, roles and members are added, and nothing is removed.
// Otherwise the group is created, so running the same import again does not create duplicates.
const importRes = await descopeClient.management.group.importGroups([
  { tenantId, name: 'Engineering', roleNames: ['Editor'], loginIds: ['login-id-1'] },
  { tenantId, name: 'Support', description: 'The support team', userIds: ['user-id-2'] },
]);
// There is one result per group, in the same order. One failed group does not fail the others.
importRes.data.forEach((result) => {
  if (result.failure) {
    // this group failed, result.failure says why
  } else {
    // result.groupId is the group, result.created is false when an existing group was updated
  }
});

// Group deletion cannot be undone. Use carefully.
// It also deletes the group's members and mappings. Members lose the roles they only had through the group.
await descopeClient.management.group.delete(tenantId, groupId);
```

### Manage Flows

You can list your flows and also import and export flows and screens, or the project theme:

```typescript
// List all project flows
const res = await descopeClient.management.flow.list();
console.log('found total flows', res.total);
res.flows.forEach((flowMetadata) => {
  // do something
});

// Delete flows by ids
await descopeClient.management.flow.delete(['flow-1', 'flow-2']);

// Export the flow and it's matching screens based on the given id
const res = await descopeClient.management.flow.export('sign-up');
console.log('found flow', res.data.flow);
res.data.screens.forEach((screen) => {
  // do something
});

// Import the given flow and screens as the given id
const { flow, screens } = res.data;
const updatedRes = descopeClient.management.flow.import('sign-up', flow, screens);
console.log('updated flow', updatedRes.data.flow);
updatedRes.data.screens.forEach((screen) => {
  // do something
});

// Run a management Flow
// Note: Flow must be a management flow, not an interactive flow
const runRes = await descopeClient.management.flow.run('management-flow-id');
console.log('flow result', runRes.data); // The result data will contain the flow's output, which is configured in the 'End' step of the flow

// Run a management Flow with input
// Note: Flow must be a management flow, not an interactive flow
const runWithInputRes = await descopeClient.management.flow.run('management-flow-id', {
  input: {
    key1: 'value1',
  },
});
console.log('flow with input result', runWithInputRes.data); // The result data will contain the flow's output, which is configured in the 'End' step of the flow

// Export the current theme of the project
const res = descopeClient.management.theme.export();
console.log(res.data.theme);

// Import the given theme to the project
const updatedRes = descopeClient.management.theme.import(theme);
console.log(updatedRes.data.theme);
```

### Manage JWTs

You can add custom claims to a valid JWT.

```typescript
const updatedJWTRes = await descopeClient.management.jwt.update('original-jwt', {
  customKey1: 'custom-value1',
  customKey2: 'custom-value2',
});
```

Generate a JWT for a user, simulating a sign in request.

```typescript
const res = await descopeClient.management.jwt.signIn('dummy');
```

Generate a JWT for a user, simulating a signup request.

```typescript
const res = await descopeClient.management.jwt.signUp('dummy');
```

Generate a JWT for a user, simulating a signup or in request.

```typescript
const res = await descopeClient.management.jwt.signUpOrIn('dummy');
```

Generate a client assertion JWT for OAuth flows.

```typescript
const clientAssertionRes = await descopeClient.management.jwt.generateClientAssertionJwt(
  'https://example.com/issuer', // issuer
  'client-id-123', // subject
  ['https://example.com/token'], // audience
  300, // expiresIn - number of seconds the token will will be valid for
  false, // Optional. flattenAudience - set the audience claim as one string instead of array of strings (for case only one audience value has given)
  'RS256', // Optional. algorithm - set the signing algorithm, value should be one of 'RS256', 'RS384', 'ES384' (default is RS256)
);
// clientAssertionRes.data.jwt contains the client assertion JWT
```

### Impersonate

You can impersonate to another user
The impersonator user must have the `impersonation` permission in order for this request to work.
The response would be a refresh JWT of the impersonated user

```typescript
const updatedJWTRes = await descopeClient.management.jwt.impersonate(
  'impersonator-id',
  'login-id',
  true,
  { k1: 'v1' },
  't1',
);
```

Once impersonation is done, you can call `stopImpersonation`, and get back a jwt of hte the actor

```typescript
const updatedJWTRes = await descopeClient.management.jwt.impersonate(
  '<jwt string>',
  { k1: 'v1' },
  't1',
);
```

Note 1: The generate code/link functions, work only for test users, will not work for regular users.
Note 2: In case of testing sign-in / sign-up operations with test users, need to make sure to generate the code prior calling the sign-in / sign-up operations.

### Embedded Links

Embedded links can be created to directly receive a verifiable token without sending it.
This token can then be verified using the magic link 'verify' function, either directly or through a flow.

```typescript
const { token } = await descopeClient.management.user.generateEmbeddedLink('desmond@descope.com', {
  key1: 'value1',
});
```

### Audit

You can perform an audit search for either specific values or full-text across the fields. Audit search is limited to the last 30 days.

```typescript
// Full text search on the last 10 days
const audits = await descopeClient.management.audit.search({
  from: Date.now() - 10 * 24 * 60 * 60 * 1000,
  text: 'some-text',
});
console.log(audits);

// Search successful logins in the last 30 days
const audits = await descopeClient.management.audit.search({ actions: ['LoginSucceed'] });
console.log(audits);
```

You can also create audit event with data

```typescript
await descopeClient.management.audit.createEvent({
  action: 'pencil.created',
  type: 'info', // info/warn/error
  actorId: 'UXXX',
  tenantId: 'tenant-id',
  data: {
    some: 'data',
  },
});
```

### Manage FGA (Fine-grained Authorization)

Descope supports full relation based access control (ReBAC) using a zanzibar like schema and operations.
A schema is comprised of types (entities like documents, folders, orgs, etc.) and each type has relation definitions and permission to define relations to other types.

A simple example for a file system like schema would be:

```yaml
model AuthZ 1.0

type user

type org
  relation member: user
  relation parent: org

type folder
  relation parent: folder
  relation owner: user | org#member
  relation editor: user
  relation viewer: user

  permission can_create: owner | parent.owner
  permission can_edit: editor | can_create
  permission can_view: viewer | can_edit

type doc
  relation parent: folder
  relation owner: user | org#member
  relation editor: user
  relation viewer: user

  permission can_create: owner | parent.owner
  permission can_edit: editor | can_create
  permission can_view: viewer | can_edit
```

Descope SDK allows you to fully manage the schema and relations as well as perform simple (and not so simple) checks regarding the existence of relations.

```typescript
const descopeClient = require('@descope/node-sdk');

// Save schema
await descopeClient.management.fga.saveSchema(schema);

// Create a relation between a resource and user
await descopeClient.management.fga.createRelations([
  {
    resource: 'some-doc',
    resourceType: 'doc',
    relation: 'owner',
    target: 'u1',
    targetType: 'user',
  },
]);

// Check if target has a relevant relation
// The answer should be true because an owner can also view
const relations = await descopeClient.management.fga.check([
  {
    resource: 'some-doc',
    resourceType: 'doc',
    relation: 'can_view',
    target: 'u1',
    targetType: 'user',
  },
]);
```

Response times of repeated FGA `check` calls, especially in high volume scenarios, can be reduced to sub-millisecond scales by re-directing the calls to a Descope FGA Cache Proxy running in the same backend cluster as your application.

After setting up the proxy server via the Descope provided Docker image, set the `fgaCacheUrl` parameter to be equal to the proxy URL to enable its use in the SDK, as shown in the example below:

> **Note:** Both `fgaCacheUrl` and `managementKey` must be provided for the cache proxy to be used. If only `fgaCacheUrl` is configured without `managementKey`, requests will use the standard Descope API.

```typescript
import DescopeClient from '@descope/node-sdk';

// Initialize client with FGA cache URL
const descopeClient = DescopeClient({
  projectId: '<Project ID>',
  managementKey: '<Management Key>', // Required for cache proxy
  fgaCacheUrl: 'https://10.0.0.4', // example FGA Cache Proxy URL, running inside the same backend cluster
});
```

When the `fgaCacheUrl` is configured, the following FGA methods will automatically use the cache proxy instead of the default Descope API:

- `saveSchema`
- `createRelations`
- `deleteRelations`
- `check`

If the cache proxy is unreachable or returns an error, the SDK will automatically fall back to the standard Descope API.

Other FGA operations like `loadResourcesDetails` and `saveResourcesDetails` will continue to use the standard Descope API endpoints.

### Manage Outbound Applications

You can create, update, delete or load outbound applications:

```typescript
// Create an outbound application.
// For DCR-based apps (e.g. custom MCP servers that support RFC 7591 dynamic
// client registration), pass `useDcr: true` and `dcrUrl`.
const { id } =
  await descopeClient.management.outboundApplication.createApplication({
    name: 'my new app',
    description: 'my desc',
    ...
  });

// Create an outbound application from a preconfigured app library template.
// The template (e.g. "hubspot", "google", "slack") prepopulates the provider's
// OAuth config - authorization/token endpoints, default scopes, pkce, etc.
// Any field set in `overrides` takes precedence over the template default.
const { id: templatedId } =
  await descopeClient.management.outboundApplication.createApplicationByTemplate({
    templateId: 'hubspot',
    clientId: 'my-client-id',
    clientSecret: 'my-client-secret',
    overrides: {
      name: 'HubSpot',
      // authorizationUrl / tokenUrl / defaultScopes / pkce inherited from the template
    },
  });

// Update an outbound application.
// Update will override all fields as is. Use carefully.
await descopeClient.management.outboundApplication.updateApplication({
  id: 'my-app-id',
  name: 'my updated app',
  ...
});

// delete an outbound application by id.
// inbound application deletion cannot be undone. Use carefully.
await descopeClient.management.outboundApplication.deleteApplication('my-app-id');

// Load an outbound application by id
const app = await descopeClient.management.outboundApplication.loadApplication('my-app-id');

// Load all outbound applications
const appsRes = await descopeClient.management.outboundApplication.loadAllApplications();
appsRes.data.forEach((app) => {
  // do something
});

// Fetch user token with specific scopes
const userToken = await descopeClient.management.outboundApplication.fetchTokenByScopes(
  'my-app-id',
  'user-id',
  ['read', 'write'],
  { withRefreshToken: false },
  'tenant-id'
);

// Fetch latest user token
const latestUserToken = await descopeClient.management.outboundApplication.fetchToken(
  'my-app-id',
  'user-id',
  'tenant-id',
  { forceRefresh: false }
);

// Fetch tenant token with specific scopes
const tenantToken = await descopeClient.management.outboundApplication.fetchTenantTokenByScopes(
  'my-app-id',
  'tenant-id',
  ['read', 'write'],
  { withRefreshToken: false }
);

// Fetch latest tenant token
const latestTenantToken = await descopeClient.management.outboundApplication.fetchTenantToken(
  'my-app-id',
  'tenant-id',
  { forceRefresh: false }
);

// Delete user tokens by appId and/or userId
// At least one of appId or userId should be provided
// Token deletion cannot be undone. Use carefully.
await descopeClient.management.outboundApplication.deleteUserTokens('my-app-id', 'user-id');

// Delete all tokens for a specific app
await descopeClient.management.outboundApplication.deleteUserTokens('my-app-id');

// Delete all tokens for a specific user
await descopeClient.management.outboundApplication.deleteUserTokens(undefined, 'user-id');

// Delete a specific token by its ID
// Token deletion cannot be undone. Use carefully.
await descopeClient.management.outboundApplication.deleteTokenById('token-id');

// List the IDs of the outbound apps a user currently holds a valid token for.
// Use this for connection-status UIs instead of calling fetchToken once per app.
const connectedApps = await descopeClient.management.outboundApplication.listAppsWithUserToken(
  'user-id',
  'tenant-id' // optional
);
// connectedApps.data => ['app-1', 'app-2']

// Store a static API key for a user / tenant on an apikey-type outbound app
await descopeClient.management.outboundApplication.uploadUserApiKey(
  'my-app-id',
  'user-id',
  'the-users-api-key',
  'tenant-id' // optional
);
await descopeClient.management.outboundApplication.uploadTenantApiKey(
  'my-app-id',
  'tenant-id',
  'the-tenants-api-key'
);

// Upload (migrate) an existing OAuth token for a user / tenant on an oauth-type outbound app,
// without requiring the user to re-run the OAuth flow.
await descopeClient.management.outboundApplication.uploadUserToken({
  appId: 'my-app-id',
  userId: 'user-id',
  refreshToken: 'the-refresh-token',
  scopes: ['read', 'write'],
});
await descopeClient.management.outboundApplication.uploadTenantToken({
  appId: 'my-app-id',
  tenantId: 'tenant-id',
  accessToken: 'the-access-token',
});

// Batch upload OAuth tokens (all-or-nothing): inspect `failures` to see rejected items
const batchRes = await descopeClient.management.outboundApplication.batchUploadUserTokens([
  { appId: 'my-app-id', userId: 'user-1', accessToken: 'token-1' },
  { appId: 'my-app-id', userId: 'user-2', accessToken: 'token-2' },
]);
// batchRes.data.failures => [{ appId, userId, errorCode, reason }, ...]
```

### Manage Inbound Applications

You can create, update, delete or load inbound applications:

```typescript
// Create an inbound application.
const { id, cleartext: secret } =
  await descopeClient.management.inboundApplication.createApplication({
    name: 'my new app',
    description: 'my desc',
    logo: 'data:image/png;..',
    approvedCallbackUrls: ['dummy.com'],
    permissionsScopes: [
      {
        name: 'read_support',
        description: 'read for support',
        values: ['Support'],
      },
    ],
    attributesScopes: [
      {
        name: 'read_email',
        description: 'read user email',
        values: ['email'],
      },
    ],
    loginPageUrl: 'http://dummy.com/login',
    clientType: 'public', // optional, 'confidential' or 'public'
    forceDpop: true, // optional, require a DPoP proof at the token endpoint (needs clientType)
    // optional, run a management flow before access tokens are issued for the app.
    // The flow can add or remove claims, or reject the request.
    tokenHookSettings: {
      flowId: 'my-token-hook-flow', // an empty flowId removes the hook
      grants: ['client_credentials', 'token_exchange', 'jwt_bearer', 'refresh_token'],
      timeoutMs: 2000, // optional, 0 uses the default (2000), max 5000
      failOpen: false, // optional, true issues the token without the hook's changes if the flow fails
    },
  });

// Update an inbound application.
// Update will override all fields as is. Use carefully.
await descopeClient.management.inboundApplication.updateApplication({
  id: 'my-app-id',
  name: 'my updated app',
  loginPageUrl: 'http://dummy.com/login',
  approvedCallbackUrls: ['dummy.com', 'myawesomedomain.com'],
});

// Patch an inbound application.
// patch will not override all fields, but update only what given.
await descopeClient.management.inboundApplication.patchApplication({
  id: 'my-app-id',
  name: 'my updated app name',
  description: 'my new description',
  // tokenHookSettings is left unchanged when omitted, send { flowId: '' } to remove the hook
});

// delete an inbound application by id.
// inbound application deletion cannot be undone. Use carefully.
await descopeClient.management.inboundApplication.deleteApplication('my-app-id');

// Load an inbound application by id
const app = await descopeClient.management.inboundApplication.loadApplication('my-app-id');

// Load all inbound applications
const appsRes = await descopeClient.management.inboundApplication.loadAllApplications();
appsRes.data.forEach((app) => {
  // do something
});

// Get an inbound application secret by application id.
const { cleartext } =
  await descopeClient.management.inboundApplication.getApplicationSecret('my-app-id');

// Rotate an inbound application secret by application id.
const { cleartext } =
  await descopeClient.management.inboundApplication.rotateApplicationSecret('my-app-id');

// Create a user consent, e.g. to migrate consents a user already granted in another system
// so the user is not asked to consent again. The scopes must be defined by the application
// and include its mandatory scopes. They are merged into the user's existing consent for
// the same application and tenant. Consents of agentic applications cannot be created.
const { data: consent } = await descopeClient.management.inboundApplication.createConsent({
  appId: 'my-app-id',
  userId: 'user-id',
  scopes: ['read_support'],
  tenantId: 'tenant-id', // optional, the user must be a member of this tenant
  expireTime: 1767225600, // optional, seconds since the epoch, 0 means never expires
});

// Search in all consents. search consents by the given app id and offset to the third page.
const consentsRes = await descopeClient.management.inboundApplication.searchConsents({
  appId: 'my-app',
  page: 2,
});

// Delete consents. delete all user consents, application consents or specific consents by id.
// inbound application consents deletion cannot be undone. Use carefully.
await descopeClient.management.inboundApplication.deleteConsents({
  userIds: ['user'],
});
```

### Manage Cross-App Access (XAA / ID-JAG)

Cross-App Access (XAA), built on the OAuth identity-assertion authorization grant (ID-JAG), lets a tenant trust external OIDC issuers so a token minted by a trusted issuer can be exchanged for a Descope token (the RFC 7523 `jwt-bearer` grant). XAA trust is configured **per SSO configuration** of a tenant through the SSO management API, addressed by its `ssoId` (pass an empty string for the tenant's default SSO configuration).

Configure the trusted issuers together with the config-level shared group/role mapping. Each issuer supports just-in-time provisioning with the same attribute mapping as the SSO login JIT:

```typescript
import type { XAASettings } from '@descope/node-sdk';

const settings: XAASettings = {
  enabled: true,
  settings: {
    // Trusted issuers keyed by issuer URL.
    issuers: {
      'https://issuer.example.com': {
        jwksUri: 'https://issuer.example.com/.well-known/jwks.json',
        signAlgorithm: 'RS256',
        userInfoUri: 'https://issuer.example.com/userinfo',
        externalIdFieldName: 'sub', // assertion claim used as the login id
        jitDisabled: false,
        attributeMapping: {
          email: 'email',
          name: 'name',
          group: 'groups', // assertion claim that carries the user's groups
        },
      },
    },
  },
  // Config-level shared group/role mapping (shared across SAML / OIDC / SCIM / XAA for this ssoId).
  roleMappings: [{ groups: ['admins'], roleName: 'Tenant Admin' }],
  defaultSSORoles: ['Member'],
};

// Configure XAA for a single SSO configuration (omit ssoId for the default SSO configuration).
await descopeClient.management.sso.configureXAASettings('my-tenant-id', settings);

// Load the XAA settings for a single SSO configuration.
const { data: xaa } = await descopeClient.management.sso.loadXAASettings('my-tenant-id', '');

// Load the XAA settings for every SSO configuration of the tenant.
const { data: allXaa } = await descopeClient.management.sso.loadAllXAASettings('my-tenant-id');

// Delete the XAA settings of a single SSO configuration (removes its trusted issuers from the tenant).
await descopeClient.management.sso.deleteXAASettings('my-tenant-id', '');
```

> Group-to-role mapping is **not** configured per issuer. `roleMappings`, `defaultSSORoles`, and `fgaMappings` passed to `configureXAASettings` are the config-level shared mapping: the same mapping is shared across SAML / OIDC / SCIM / XAA for that `ssoId`. Each issuer only maps the assertion's groups claim (via `attributeMapping.group`); how those group names resolve to roles is defined once, per SSO configuration. On load, this shared mapping is returned as `groupsMapping`, where each entry is rewritten to `{ roleName, groups }` (the loaded `role` object is replaced by its `name` as `roleName` and the role id is dropped), mirroring the SAML settings load shape.

### Manage Management Keys

You can create, update, delete, load, or search management keys:

```typescript
// Create a new management key.
// The name is required, other fields are optional.
// expiresIn is the expiration time in seconds (0 for no expiration).
// permittedIps is an optional list of IP addresses or CIDR ranges that are allowed to use this key.
// reBac specifies the role-based access control configuration for the key.
const createRes = await descopeClient.management.managementKey.create(
  'my-key-name',
  'Optional description',
  3600, // expires in 1 hour
  ['10.0.0.1/24'], // optional permitted IPs
  { companyRoles: ['Admin'] }, // optional reBac configuration
);
console.log('Created key:', createRes.data.key);
console.log('Key secret (save this!):', createRes.data.cleartext);

// Load a management key by ID
const loadRes = await descopeClient.management.managementKey.load('key-id');
console.log('Loaded key:', loadRes.data.key);

// Search all management keys
const searchRes = await descopeClient.management.managementKey.search();
searchRes.data.keys.forEach((key) => {
  // do something
});

// Update an existing management key.
// IMPORTANT: All parameters will override whatever values are currently set in the existing key,
// except reBac: when it is omitted, the key keeps its current roles.
await descopeClient.management.managementKey.update(
  'key-id',
  'updated-key-name',
  'Updated description',
  'active', // status: 'active' or 'inactive'
  ['1.2.3.4'], // updated permitted IPs
);

// Update the roles of an existing management key.
// When reBac is provided it replaces the key's current roles. The key secret is not rotated.
await descopeClient.management.managementKey.update(
  'key-id',
  'updated-key-name',
  'Updated description',
  'active',
  ['1.2.3.4'],
  {
    companyRoles: ['Admin'],
    projectRoles: [{ projectIds: ['project-id'], roles: ['Project Admin'] }],
    tagRoles: [{ tags: ['production'], roles: ['Read Only'] }],
  },
);

// Delete management keys by IDs.
// IMPORTANT: This action is irreversible. Use carefully.
await descopeClient.management.managementKey.delete(['key-id-1', 'key-id-2']);
```

### Manage Descopers

You can create, update, delete, or load descopers (Descope console users):

```typescript
// Create descopers. Each descoper must have a loginId.
// Optionally set attributes (displayName, email, phone) and RBAC configuration.
// sendInvite can be set to true to send an invitation email.
await descopeClient.management.descoper.create([
  {
    loginId: 'user@example.com',
    attributes: {
      displayName: 'Test User',
      email: 'user@example.com',
      phone: '+1234567890',
    },
    sendInvite: true,
    rbac: {
      // exactly one of isCompanyAdmin, projects or tags
      projects: [
        {
          projectIds: ['project-id-1'],
          role: 'admin', // 'admin' | 'developer' | 'support' | 'auditor'
        },
      ],
    },
  },
]);

// Load a specific descoper by ID
const descoperRes = await descopeClient.management.descoper.load('descoper-id');
console.log('Loaded descoper:', descoperRes.data);

// Load all descopers
const descopersRes = await descopeClient.management.descoper.loadAll();
descopersRes.data.descopers.forEach((descoper) => {
  // do something
});

// Update a descoper's attributes and/or RBAC configuration
await descopeClient.management.descoper.update(
  'descoper-id',
  { displayName: 'Updated Name' }, // attributes (optional)
  { isCompanyAdmin: true }, // rbac (optional)
);

// Descoper deletion cannot be undone. Use carefully.
await descopeClient.management.descoper.delete('descoper-id');
```

### Manage Engines

You can create, update, delete, load engines, and rotate their secrets. The engine secret
is returned only on create and rotate — store it securely, as it cannot be retrieved again.

```typescript
// Create an engine. The response includes the generated id and secret.
const createRes = await descopeClient.management.engine.create('My Engine');
const { id, secret } = createRes.data; // save `secret` securely!

// Update an engine's name (the response does not include the secret).
await descopeClient.management.engine.update(id, 'Updated Engine Name');

// Load a specific engine by id (the secret is always empty).
const engineRes = await descopeClient.management.engine.load(id);

// Load all engines (secrets are always empty).
const enginesRes = await descopeClient.management.engine.loadAll();
enginesRes.data.forEach((engine) => {
  // do something
});

// Rotate an engine's secret. The previous secret is invalidated and the new one returned.
const rotateRes = await descopeClient.management.engine.rotateSecret(id);
const newSecret = rotateRes.data.secret;

// Engine deletion cannot be undone. Use carefully.
await descopeClient.management.engine.delete(id);
```

### Utils for your end to end (e2e) tests and integration tests

To ease your e2e tests, we exposed dedicated management methods,
that way, you don't need to use 3rd party messaging services in order to receive sign-in/up Email, SMS, Voice call or WhatsApp, and avoid the need of parsing the code and token from them.

```typescript
// User for test can be created, this user will be able to generate code/link without
// the need of 3rd party messaging services.
// Test user must have a loginId, other fields are optional.
// Roles should be set directly if no tenants exist, otherwise set
// on a per-tenant basis.
await descopeClient.management.user.createTestUser('desmond@descope.com', {
  email: 'desmond@descope.com',
  displayName: 'Desmond Copeland',
  userTenants: [{ tenantId: 'tenant-ID1', roleNames: ['role-name1'] }],
});

// Search all test users according to various parameters
const searchRes = await descopeClient.management.user.searchTestUsers({ userIds: ['id'] });
console.log('Total test users:', searchRes.data.total);
searchRes.data.users.forEach((user) => {
  // do something
});

// Now test user got created, and this user will be available until you delete it,
// you can use any management operation for test user CRUD.
// You can also delete all test users.
await descopeClient.management.user.deleteAllTestUsers();

// OTP code can be generated for test user, for example:
const { code } = await descopeClient.management.user.generateOTPForTestUser(
  'sms', // you can use also 'email', 'whatsapp', 'voice'
  'desmond@descope.com',
);
// Now you can verify the code is valid (using descopeClient.auth.*.verify for example)
// LoginOptions can be provided to set custom claims to the generated jwt.

// Same as OTP, magic link can be generated for test user, for example:
const { link } = await descopeClient.management.user.generateMagicLinkForTestUser(
  'email',
  'desmond@descope.com',
  '',
);

// Enchanted link can be generated for test user, for example:
const { link, pendingRef } = await descopeClient.management.user.generateEnchantedLinkForTestUser(
  'desmond@descope.com',
  '',
);
```

## Code Examples

You can find various usage examples in the [examples folder](/examples).

### Setup

To run the examples, set your `Project ID` by setting the `DESCOPE_PROJECT_ID` env var or directly
in the sample code.
Find your Project ID in the [Descope console](https://app.descope.com/settings/project).

```bash
export DESCOPE_PROJECT_ID=<ProjectID>
```

### Run an example

Run the following commands in the root of the project to build and run the examples with a local build
of the SDK.

1. Run this to start the ES6 typescript module example

   ```bash
   npm i && \
   npm run build && \
   cd examples/es6 && \
   npm i && \
   npm run generateCerts && \
   npm start
   ```

2. Run this to start the commonjs example

   ```bash
   npm i && \
   npm run build && \
   cd examples/commonjs && \
   npm i && \
   npm run generateCerts && \
   npm start
   ```

## Providing Custom Public Key

By default, the SDK will download the public key from Descope's servers. You can also provide your own public key. This is useful when the server you are running the SDK on does not have access to the internet.

You can find your public key in the `https://api.descope.com/v2/keys/<project-id>` endpoint. For further information, please see the [Descope Documentation and API reference page](https://docs.descope.com/api/openapi/sessiongetkeys/operation/GetKeysV2).

To provide your own public key, you can do so by providing the `publicKey` option when initializing the SDK:

```typescript
import DescopeClient from '@descope/node-sdk';

const descopeClient = DescopeClient({
  projectId: 'my-project-ID',
  publicKey: '{"alg":"RS256", ... }',
});

// The public key will be used when validating jwt
const sessionJWt = '<session-jwt>';
await descopeClient.validateJwt(sessionJWt);
```

## Learn More

To learn more please see the [Descope Documentation and API reference page](https://docs.descope.com/).

## Contact Us

If you need help you can email [Descope Support](mailto:support@descope.com)

## License

The Descope SDK for Node.js is licensed for use under the terms and conditions of the [MIT license Agreement](https://github.com/descope/node-sdk/blob/main/LICENSE).
