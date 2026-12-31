# Changelog

## [3.5.1](https://github.com/descope/node-sdk/compare/v3.5.0...v3.5.1) (2026-12-31)


### Bug Fixes

* **management:** do not retry key creation, add private to roles and fix response types ([#870](https://github.com/descope/node-sdk/issues/870)) ([41ca5af](https://github.com/descope/node-sdk/commit/41ca5af5f0704935a6b8c9ba69def88209bc7f2a))

## [3.5.0](https://github.com/descope/node-sdk/compare/v3.4.0...v3.5.0) (2026-12-30)


### Features

* add lastUsedTime to access keys ([#863](https://github.com/descope/node-sdk/issues/863)) ([d070503](https://github.com/descope/node-sdk/commit/d0705032db944596bb36b7b0d6cfd38c4433d9de))


### Bug Fixes

* **deps:** update dependency jose to v6.3.1 ([#865](https://github.com/descope/node-sdk/issues/865)) ([ce3d4be](https://github.com/descope/node-sdk/commit/ce3d4be3b5668943094d6ad046d0274d3ba0b14b))
* **management:** send the password nonAlphanumeric setting and add missing request fields ([#867](https://github.com/descope/node-sdk/issues/867)) ([3c8dbc1](https://github.com/descope/node-sdk/commit/3c8dbc13ad370eef8fefe0ff5411cb830ae03445))

## [3.4.0](https://github.com/descope/node-sdk/compare/v3.3.0...v3.4.0) (2026-12-27)


### Features

* search users by their status in a tenant ([#862](https://github.com/descope/node-sdk/issues/862)) ([fd63524](https://github.com/descope/node-sdk/commit/fd6352413ed6dae5165aa26ea45ef4813e806376))


### Bug Fixes

* **deps:** update dependency jose to v6.3.0 ([#675](https://github.com/descope/node-sdk/issues/675)) ([8f36cf8](https://github.com/descope/node-sdk/commit/8f36cf818cd691eac1d325e94fca828366c52ac1))

## [3.3.0](https://github.com/descope/node-sdk/compare/v3.2.0...v3.3.0) (2026-12-25)


### Features

* manage the tenant a user last selected per application ([#859](https://github.com/descope/node-sdk/issues/859)) ([8ae6623](https://github.com/descope/node-sdk/commit/8ae662348d5bb09cd7969b88ad4d13f923b77c1a))

## [3.2.0](https://github.com/descope/node-sdk/compare/v3.1.0...v3.2.0) (2026-12-23)


### Features

* **license:** send x-descope-fga-license header on FGA requests ([#853](https://github.com/descope/node-sdk/issues/853)) ([596be88](https://github.com/descope/node-sdk/commit/596be8810308e29c16c5e3f69ab5e4676bfd6641))
* **mgmt:** add SCIM key management with expiry and permitted IPs ([#856](https://github.com/descope/node-sdk/issues/856)) ([3c08e58](https://github.com/descope/node-sdk/commit/3c08e58e4d45633eb497ac43f30ace594417d79b))
* **mgmt:** support resource-scoped access keys ([#852](https://github.com/descope/node-sdk/issues/852)) ([0fd3c3c](https://github.com/descope/node-sdk/commit/0fd3c3c171bd74ea051cd045f90cb9d37701e8b4))
* **tenant:** add domain verification management functions ([#857](https://github.com/descope/node-sdk/issues/857)) ([fdbaf21](https://github.com/descope/node-sdk/commit/fdbaf217a22123cd98748038eba2f7f199599040))

## [3.1.0](https://github.com/descope/node-sdk/compare/v3.0.0...v3.1.0) (2026-12-06)


### Features

* signing key management: rotate, create additional, revoke, list ([#849](https://github.com/descope/node-sdk/issues/849)) ([eeedc88](https://github.com/descope/node-sdk/commit/eeedc88b1cd046b8263d26c95b1b8be40490f643))

## [3.0.0](https://github.com/descope/node-sdk/compare/v2.22.0...v3.0.0) (2026-12-05)


### ⚠ BREAKING CHANGES

* verify ML-DSA-44 session tokens and move to jose v6 ([#847](https://github.com/descope/node-sdk/issues/847))

### Features

* **mgmt:** token hook settings on inbound applications ([#846](https://github.com/descope/node-sdk/issues/846)) ([ac39216](https://github.com/descope/node-sdk/commit/ac39216c38d6021697fccd40ce032976623014ce))
* **sso:** accepted audiences on tenant SAML SSO settings ([#840](https://github.com/descope/node-sdk/issues/840)) ([bd37ad1](https://github.com/descope/node-sdk/commit/bd37ad1d4da9e5cc6263e2d74166b2976831001b))
* **sso:** default FGA relations per SSO configuration ([#843](https://github.com/descope/node-sdk/issues/843)) ([702303b](https://github.com/descope/node-sdk/commit/702303b44afda8420b79799d5a332dbc0e47dcdf))
* **sso:** SAML single logout settings for tenant SSO ([#839](https://github.com/descope/node-sdk/issues/839)) ([9487e65](https://github.com/descope/node-sdk/commit/9487e65ca09f7d1334665c216186ed6a28daf316))
* verify ML-DSA-44 session tokens and move to jose v6 ([#847](https://github.com/descope/node-sdk/issues/847)) ([75140b6](https://github.com/descope/node-sdk/commit/75140b6909bc570c142b3a89578142e3c184fd02))


### Bug Fixes

* accept only session tokens in validateSession ([#844](https://github.com/descope/node-sdk/issues/844)) ([3bb8c45](https://github.com/descope/node-sdk/commit/3bb8c45e85f221535e15d0663146108b4827cc07))
* tie protocol version header to cached key set and fall back to v2 keys on non-key-set v3 response ([#848](https://github.com/descope/node-sdk/issues/848)) ([82813f1](https://github.com/descope/node-sdk/commit/82813f1f5e2a55ee83489678ea9a34908f951303))

## [2.22.0](https://github.com/descope/node-sdk/compare/v2.21.1...v2.22.0) (2026-11-11)


### Features

* **fetch:** use native global fetch instead of cross-fetch for workers ([#777](https://github.com/descope/node-sdk/issues/777)) ([f4505cf](https://github.com/descope/node-sdk/commit/f4505cf68c117e24c04baf59d088ea0b4b2e440e))
* **mgmt:** log out sessions by creation time ([#828](https://github.com/descope/node-sdk/issues/828)) ([da8a32f](https://github.com/descope/node-sdk/commit/da8a32fe0450bccab377058fde414c82cc05a1be))
* **ssoapplication:** add SAML single logout and OIDC logout propagation options ([#834](https://github.com/descope/node-sdk/issues/834)) ([e1c4fd9](https://github.com/descope/node-sdk/commit/e1c4fd90a1bdd6a47eae2043f3ec245363ea3b33))


### Bug Fixes

* **dpop:** hash ath with WebCrypto so validateDPoP runs on Edge ([#820](https://github.com/descope/node-sdk/issues/820)) ([3835986](https://github.com/descope/node-sdk/commit/383598676d46369bf2ddeb1a49f4dd4316c54309))

## [2.21.1](https://github.com/descope/node-sdk/compare/v2.21.0...v2.21.1) (2026-11-09)


### Bug Fixes

* keep cached signing keys when the key endpoint returns no keys ([#836](https://github.com/descope/node-sdk/issues/836)) ([6c00e49](https://github.com/descope/node-sdk/commit/6c00e496092423d019a5c9690c07b36901d73fd9))
* only match tenants the token actually contains ([#833](https://github.com/descope/node-sdk/issues/833)) ([8153c94](https://github.com/descope/node-sdk/commit/8153c945425a43603dbad332c1f044f73bc56065))
* refresh cached signing keys and limit unknown kid refetches ([#832](https://github.com/descope/node-sdk/issues/832)) ([abc5ab8](https://github.com/descope/node-sdk/commit/abc5ab8dcb77ad5c428976da652246da7eecf186))
* set Secure on generated cookies and time out SDK requests ([#677](https://github.com/descope/node-sdk/issues/677)) ([3b3b87a](https://github.com/descope/node-sdk/commit/3b3b87ab4cf287e57d9846136682964862b72257))

## [2.21.0](https://github.com/descope/node-sdk/compare/v2.20.0...v2.21.0) (2026-11-05)


### Features

* **mgmt:** add create third party application consent ([#829](https://github.com/descope/node-sdk/issues/829)) ([2cbe791](https://github.com/descope/node-sdk/commit/2cbe791eb182095f647a3ff6130f720f6e4abcba))
* **mgmt:** allow updating management key roles ([#826](https://github.com/descope/node-sdk/issues/826)) ([419e5eb](https://github.com/descope/node-sdk/commit/419e5eb132f5ceec9ec98d2a6a2e65df472b1a3f))
* **mgmt:** support client type on OIDC applications ([#822](https://github.com/descope/node-sdk/issues/822)) ([73eeeab](https://github.com/descope/node-sdk/commit/73eeeab9a9eaca5250cfba1cb3c554f423e4d1de))
* **user:** add password and hashed password fields to create user options ([#738](https://github.com/descope/node-sdk/issues/738)) ([8737faf](https://github.com/descope/node-sdk/commit/8737faffdadd1b53d19acb68c31e2c8b72e489c4))

## [2.20.0](https://github.com/descope/node-sdk/compare/v2.19.0...v2.20.0) (2026-10-19)


### Features

* add DPoP proof validation (RFC 9449) ([#818](https://github.com/descope/node-sdk/issues/818)) ([577303c](https://github.com/descope/node-sdk/commit/577303ccbeb01be92e059eddd3383a61741e0c13))
* **list:** check multiple texts in a text list in one call ([#821](https://github.com/descope/node-sdk/issues/821)) ([d54a10d](https://github.com/descope/node-sdk/commit/d54a10d6290c1ca8315346f3cfd72f96139893ae))

## [2.19.0](https://github.com/descope/node-sdk/compare/v2.18.0...v2.19.0) (2026-10-13)


### Features

* **sso:** turn off JIT provisioning per SSO configuration ([#817](https://github.com/descope/node-sdk/issues/817)) ([b436599](https://github.com/descope/node-sdk/commit/b4365993032819740611d8491481e35aad76e9c9))
* **sso:** usePkce on tenant OIDC SSO settings ([#814](https://github.com/descope/node-sdk/issues/814)) ([dd325b0](https://github.com/descope/node-sdk/commit/dd325b09f9a366fb123644eee94b7399ea112b12))
* support lock reason in user search ([#813](https://github.com/descope/node-sdk/issues/813)) ([9f4b6d4](https://github.com/descope/node-sdk/commit/9f4b6d4c645c1701d0197762790995b25fd141bd))

## [2.18.0](https://github.com/descope/node-sdk/compare/v2.17.0...v2.18.0) (2026-10-04)


### Features

* add family account management API ([#793](https://github.com/descope/node-sdk/issues/793)) ([c1a2a2b](https://github.com/descope/node-sdk/commit/c1a2a2bcc49df389b1c5696c9a2a4a2abe425415))
* **sso:** classify an SSO configuration as authentication only ([#807](https://github.com/descope/node-sdk/issues/807)) ([6f94db8](https://github.com/descope/node-sdk/commit/6f94db8d192e3cfaebeb70e9cd30ddd79c1bd670))


### Bug Fixes

* **sso:** allow clearing default SSO roles ([#812](https://github.com/descope/node-sdk/issues/812)) ([1710e66](https://github.com/descope/node-sdk/commit/1710e66f8d5a2bc67b62c59a3426af0b7d423051))
* **tenant:** align tenant settings properties with rest api ([#809](https://github.com/descope/node-sdk/issues/809)) ([5f18ac2](https://github.com/descope/node-sdk/commit/5f18ac22fad4ba244a96bf88ef7e880cb126383b))

## [2.17.0](https://github.com/descope/node-sdk/compare/v2.16.0...v2.17.0) (2026-09-01)


### Features

* **sso:** allow disabling SAML AuthnRequest signing per SSO configuration ([#805](https://github.com/descope/node-sdk/issues/805)) ([45ad931](https://github.com/descope/node-sdk/commit/45ad931115fabfb6a62b898c19e21b7d04a401fd))

## [2.16.0](https://github.com/descope/node-sdk/compare/v2.15.0...v2.16.0) (2026-09-01)


### Features

* **tenant:** add patchTenant for partial tenant updates ([#804](https://github.com/descope/node-sdk/issues/804)) ([399397e](https://github.com/descope/node-sdk/commit/399397e1751bcad408193ee7f737421bea7cbf2d))
* **xaa:** expose the read-only project-level audience on the XAA load response ([#801](https://github.com/descope/node-sdk/issues/801)) ([d9252cb](https://github.com/descope/node-sdk/commit/d9252cbb291a6a3d245ae1350613973fc572a59f))

## [2.15.0](https://github.com/descope/node-sdk/compare/v2.14.0...v2.15.0) (2026-08-24)


### Features

* **sso:** add configureAuthType to enable or disable an SSO configuration ([#800](https://github.com/descope/node-sdk/issues/800)) ([6f19ba8](https://github.com/descope/node-sdk/commit/6f19ba83766aebe96c8310efbbe4f31b41b7242c))
* **xaa:** add cross-app access (ID-JAG) tenant config types incl. mapping ([#792](https://github.com/descope/node-sdk/issues/792)) ([8f3aca8](https://github.com/descope/node-sdk/commit/8f3aca8bc867140a8603fdb0fc7865ddffe0c92b))

## [2.14.0](https://github.com/descope/node-sdk/compare/v2.13.0...v2.14.0) (2026-08-07)


### Features

* add removeRecoveryCodes user management method ([#784](https://github.com/descope/node-sdk/issues/784)) ([be33d9d](https://github.com/descope/node-sdk/commit/be33d9d376373e7862e9a90801dc65590db3790d))
* add templateId parameter to management user create ([#773](https://github.com/descope/node-sdk/issues/773)) ([897fbe0](https://github.com/descope/node-sdk/commit/897fbe0af54167ea33716ff154ec06a5b8ce3083))
* **mgmt:** load external groups scoped to a specific SSO config ([#783](https://github.com/descope/node-sdk/issues/783)) ([f9553b8](https://github.com/descope/node-sdk/commit/f9553b8411c3d9a3aab9959d56102df48ecf6cf9))

## [2.13.0](https://github.com/descope/node-sdk/compare/v2.12.1...v2.13.0) (2026-07-15)


### Features

* expose external-group source on the Group model ([#770](https://github.com/descope/node-sdk/issues/770)) ([3a503b8](https://github.com/descope/node-sdk/commit/3a503b843142c7ec6819763e48468690184ca2ec))
* expose lastSuccessTestTime on SSO settings load response ([#768](https://github.com/descope/node-sdk/issues/768)) ([6b50a44](https://github.com/descope/node-sdk/commit/6b50a44edda75e349ff3a27400477f72d31b769a))

## [2.12.1](https://github.com/descope/node-sdk/compare/v2.12.0...v2.12.1) (2026-07-11)


### Bug Fixes

* **mgmt:** add id and private fields to Role type ([#766](https://github.com/descope/node-sdk/issues/766)) ([747d8f6](https://github.com/descope/node-sdk/commit/747d8f6a4e1a901aa8a5fbbbcf88169e8c02beaf))

## [2.12.0](https://github.com/descope/node-sdk/compare/v2.11.0...v2.12.0) (2026-07-06)


### Features

* **sdk:** implement management sdk parity between node-sdk and go-sdk ([#760](https://github.com/descope/node-sdk/issues/760)) ([83f08bb](https://github.com/descope/node-sdk/commit/83f08bbc214d8922ede975a26435a0ca4c6441ce))

## [2.11.0](https://github.com/descope/node-sdk/compare/v2.10.0...v2.11.0) (2026-06-28)


### Features

* **mgmt:** add engine management API ([#757](https://github.com/descope/node-sdk/issues/757)) ([e0bc769](https://github.com/descope/node-sdk/commit/e0bc769e5bd228cf8ccf5517ec94c2ee703e8962))

## [2.10.0](https://github.com/descope/node-sdk/compare/v2.9.0...v2.10.0) (2026-06-28)


### Features

* **outbound:** add token/api-key upload and connection-status list methods ([#754](https://github.com/descope/node-sdk/issues/754)) ([dad7907](https://github.com/descope/node-sdk/commit/dad7907d2d5a3f65c76382365efa6ca57b74d7df))

## [2.9.0](https://github.com/descope/node-sdk/compare/v2.8.0...v2.9.0) (2026-06-22)


### Features

* create outbound app from template ([#744](https://github.com/descope/node-sdk/issues/744)) ([868a081](https://github.com/descope/node-sdk/commit/868a081bcef17767c4753680ce9262c182656d64))


### Bug Fixes

* **deps:** update @descope/core-js-sdk to ^2.64.0 ([#751](https://github.com/descope/node-sdk/issues/751)) ([b55fdb1](https://github.com/descope/node-sdk/commit/b55fdb1d6cc01017589a3a4d3d3c2d0b057d645f))
* **outbound:** add useDcr/dcrUrl to OutboundApplication type ([#747](https://github.com/descope/node-sdk/issues/747)) ([9d4c506](https://github.com/descope/node-sdk/commit/9d4c506cdc9eb140ac33790ac10096e345875bd7))

## [2.8.0](https://github.com/descope/node-sdk/compare/v2.7.0...v2.8.0) (2026-06-18)


### Features

* **tenant:** add optional userId/loginId actor to generateSSOConfigurationLink ([#740](https://github.com/descope/node-sdk/issues/740)) ([c7351cf](https://github.com/descope/node-sdk/commit/c7351cff304a2008c731b14336294a8142aa472e))


### Bug Fixes

* **fetch:** prefer native fetch to avoid node-fetch premature close ([#742](https://github.com/descope/node-sdk/issues/742)) ([5c85f1f](https://github.com/descope/node-sdk/commit/5c85f1fda193b8ee4e436ce336168793db3eecb4))

## [2.7.0](https://github.com/descope/node-sdk/compare/v2.6.0...v2.7.0) (2026-06-12)


### Features

* **sso:** add entityId to configureSAMLByMetadata settings ([#739](https://github.com/descope/node-sdk/issues/739)) ([c822975](https://github.com/descope/node-sdk/commit/c8229759ab2ad0ea095b75d10972ec8edc0fcabc))
* **user:** add locale option to invite and invite-batch ([#735](https://github.com/descope/node-sdk/issues/735)) ([60c63e6](https://github.com/descope/node-sdk/commit/60c63e69e1eeac1c71923dc82e8767fea820bafc))

## [2.6.0](https://github.com/descope/node-sdk/compare/v2.5.0...v2.6.0) (2026-05-17)


### Features

* license handshake and x-descope-license header ([#730](https://github.com/descope/node-sdk/issues/730)) ([826feaa](https://github.com/descope/node-sdk/commit/826feaa89baf5f51daf300efcbb42557bfba83f8))

## [2.5.0](https://github.com/descope/node-sdk/compare/v2.4.0...v2.5.0) (2026-04-30)


### Features

* add support for MCP-server JWT issuers ([#724](https://github.com/descope/node-sdk/issues/724)) ([d75e777](https://github.com/descope/node-sdk/commit/d75e777c1739b3c9228ee7603b636ab3c0aeed9b))


### Bug Fixes

* **tenant:** correct TenantSettings type to match proto API ([#722](https://github.com/descope/node-sdk/issues/722)) ([81b09ed](https://github.com/descope/node-sdk/commit/81b09ed582820b20dc524babbb69934ac632b2bd))

## [2.4.0](https://github.com/descope/node-sdk/compare/v2.3.0...v2.4.0) (2026-04-20)


### Features

* add IDPResponse type for SSO exchange ([#721](https://github.com/descope/node-sdk/issues/721)) ([5bf8e27](https://github.com/descope/node-sdk/commit/5bf8e273e010f1fc40491616b2cf80e5d02ff921))
* add WS-Fed SSO application management ([#716](https://github.com/descope/node-sdk/issues/716)) ([14d7b63](https://github.com/descope/node-sdk/commit/14d7b63477c7a48c9dfc9a2234ed6975383ca786))

## [2.3.0](https://github.com/descope/node-sdk/compare/v2.2.1...v2.3.0) (2026-04-11)


### Features

* Add additional login ids param to the patch ([#709](https://github.com/descope/node-sdk/issues/709)) ([ec20dd4](https://github.com/descope/node-sdk/commit/ec20dd4db41c2ad33957c5bf34e48d22272600d7))
* **tenant:** add updateDefaultRoles method to tenant management ([#714](https://github.com/descope/node-sdk/issues/714)) ([99f0724](https://github.com/descope/node-sdk/commit/99f07248e24c6d1802b8233d53a53d6398e09c72))
* **user:** add verifiedEmail and verifiedPhone filters to user search ([#704](https://github.com/descope/node-sdk/issues/704)) ([a23cbb1](https://github.com/descope/node-sdk/commit/a23cbb1bd547b243decd88beebd02793414d50bd))
* **user:** support userId in invite and inviteBatch ([#696](https://github.com/descope/node-sdk/issues/696)) ([717dde6](https://github.com/descope/node-sdk/commit/717dde68d2b328d4685c174c57d2adc6680aa2dc))

## [2.2.1](https://github.com/descope/node-sdk/compare/v2.2.0...v2.2.1) (2026-03-23)


### Bug Fixes

* **deps:** update dependency @descope/core-js-sdk to v2.58.0 ([#701](https://github.com/descope/node-sdk/issues/701)) ([b4e9f21](https://github.com/descope/node-sdk/commit/b4e9f2199bdcef9a339751fc1b907874530e008b))
* **fga:** pre-consume cache response body to prevent node-fetch clone hang when using fgaCacheUrl ([#700](https://github.com/descope/node-sdk/issues/700)) ([3b3d649](https://github.com/descope/node-sdk/commit/3b3d649159cc43329163a05407152d3fae69ad61))

## [2.2.0](https://github.com/descope/node-sdk/compare/v2.1.0...v2.2.0) (2026-03-17)


### Features

* **user:** rename loginId to loginIdOrUserId in user management methods ([#691](https://github.com/descope/node-sdk/issues/691)) ([f22b8b0](https://github.com/descope/node-sdk/commit/f22b8b0b812832c59218595e4d03cddc576d68e7))

## [2.1.0](https://github.com/descope/node-sdk/compare/v2.0.0...v2.1.0) (2026-03-17)


### Features

* **sso-app:** add default signature method ([#679](https://github.com/descope/node-sdk/issues/679)) ([4bf0880](https://github.com/descope/node-sdk/commit/4bf088069726805b06db52a3c0982cd8e0035e53))

## [2.0.0](https://github.com/descope/node-sdk/compare/v1.10.0...v2.0.0) (2026-03-16)


### ⚠ BREAKING CHANGES

* **user:** The `search` and `searchTestUsers` methods now return `UserSearchResponse` with `{ users, total }` instead of `UserResponse[]`.

### Features

* **user:** return total count in search and searchTestUsers responses ([#664](https://github.com/descope/node-sdk/issues/664)) ([12150be](https://github.com/descope/node-sdk/commit/12150beea018e6a1f1b5f32c32057039361e1daf)), closes [#662](https://github.com/descope/node-sdk/issues/662)


### Bug Fixes

* increase FGA cache timeout and make it configurable ([#678](https://github.com/descope/node-sdk/issues/678)) ([001b2b5](https://github.com/descope/node-sdk/commit/001b2b5e0dbd828632d6240a7c2c9ba082e13635))

## [1.10.0](https://github.com/descope/node-sdk/compare/v1.9.1...v1.10.0) (2026-02-26)


### Features

* access key custom attributes CRU ([#645](https://github.com/descope/node-sdk/issues/645)) ([145d363](https://github.com/descope/node-sdk/commit/145d3634ab3d60655bdb1124c60149bff5e514e9))
* **authz:** route whoCanAccess and whatCanTargetAccess through FGA cache ([#658](https://github.com/descope/node-sdk/issues/658)) ([e7d0b2b](https://github.com/descope/node-sdk/commit/e7d0b2b62a6ac4403a23172b18b21b050dd0a4cf))
* role inheritence config for sub tenants ([#648](https://github.com/descope/node-sdk/issues/648)) ([ae4d906](https://github.com/descope/node-sdk/commit/ae4d906df901bfe31808333c6131280c7efa3b91))


### Bug Fixes

* **deps:** update dependency @descope/core-js-sdk to v2.56.2 ([#647](https://github.com/descope/node-sdk/issues/647)) ([7a2d6f3](https://github.com/descope/node-sdk/commit/7a2d6f3a299f2ea359a19a1b9df0c8df221d0694))
* **deps:** update dependency @descope/core-js-sdk to v2.57.0 ([#650](https://github.com/descope/node-sdk/issues/650)) ([3b49073](https://github.com/descope/node-sdk/commit/3b4907321f9f8a29cc771338a1354b6b0a7dbe52))
* expose SSO SAML mapping default roles ([49d7a67](https://github.com/descope/node-sdk/commit/49d7a6723b98e498fa10e3953afc689e4f257282))
* expose SSO SAML mapping default roles ([49d7a67](https://github.com/descope/node-sdk/commit/49d7a6723b98e498fa10e3953afc689e4f257282))

## [1.9.1](https://github.com/descope/node-sdk/compare/v1.9.0...v1.9.1) (2026-01-15)


### Bug Fixes

* authzNode missing type ([#643](https://github.com/descope/node-sdk/issues/643)) ([aa69c35](https://github.com/descope/node-sdk/commit/aa69c3520872d75c46ffeb70429b1ad6afe6336a))

## [1.9.0](https://github.com/descope/node-sdk/compare/v1.8.0...v1.9.0) (2026-01-07)


### Features

* **fga:** add fgacacheurl parameter for cache proxy support ([#642](https://github.com/descope/node-sdk/issues/642)) ([fae0133](https://github.com/descope/node-sdk/commit/fae01337c4075c95dc3f589dd77c4fbc043a1737))


### Bug Fixes

* support git commit -m with commitlint hook ([#640](https://github.com/descope/node-sdk/issues/640)) ([9624dde](https://github.com/descope/node-sdk/commit/9624ddeda6e5ba619f7dc09f8c57b83f704b28d3))

## [1.8.0](https://github.com/descope/node-sdk/compare/v1.7.7...v1.8.0) (2026-01-04)


### Features

* Add token fetching methods for outbound applications ([#540](https://github.com/descope/node-sdk/issues/540)) ([51b975f](https://github.com/descope/node-sdk/commit/51b975f76d8434a14526c35a28f4fc129edd704b))
* descopers & management key CRUD ([#613](https://github.com/descope/node-sdk/issues/613)) ([195d72d](https://github.com/descope/node-sdk/commit/195d72d0f2de30afee9ec640768222796fea252b))


### Bug Fixes

* allow array of string for multi select custom attributes ([#444](https://github.com/descope/node-sdk/issues/444)) ([c43f7b5](https://github.com/descope/node-sdk/commit/c43f7b5b30d736b293e92bf708a4685dbcd60a1d))
* Correct typos in README.md ([#549](https://github.com/descope/node-sdk/issues/549)) ([9a2de85](https://github.com/descope/node-sdk/commit/9a2de85fefe2454991d8f0e129e5f55d030a197d))
* **deps:** security upgrade express from 4.19.2 to 4.22.0 ([#628](https://github.com/descope/node-sdk/issues/628)) ([a9ad297](https://github.com/descope/node-sdk/commit/a9ad297a4a180fc4a6c3b2faf47a25913442ee8d))
* **deps:** update dependency @descope/core-js-sdk to v2.44.3 ([#528](https://github.com/descope/node-sdk/issues/528)) ([a0d51bc](https://github.com/descope/node-sdk/commit/a0d51bc9ff75ccf276a1bc1381522ced432151df))
* **deps:** update dependency @descope/core-js-sdk to v2.44.4 ([#551](https://github.com/descope/node-sdk/issues/551)) ([c1ace65](https://github.com/descope/node-sdk/commit/c1ace6575d6c42405f9e86c4bf18f296f0be2f3b))
* **deps:** update dependency @descope/core-js-sdk to v2.44.5 ([#558](https://github.com/descope/node-sdk/issues/558)) ([105f0c9](https://github.com/descope/node-sdk/commit/105f0c9035be63da2ddcec8ed4b40aed4cc4034b))
* **deps:** update dependency @descope/core-js-sdk to v2.45.0 ([#559](https://github.com/descope/node-sdk/issues/559)) ([ed76054](https://github.com/descope/node-sdk/commit/ed760547b5c37027d258642c5f765c7c8d0b0e05))
* **deps:** update dependency @descope/core-js-sdk to v2.46.0 ([#565](https://github.com/descope/node-sdk/issues/565)) ([320fb99](https://github.com/descope/node-sdk/commit/320fb999bfe370718c0f35c6a30cbe19b9f1e338))
* **deps:** update dependency @descope/core-js-sdk to v2.46.1 ([#566](https://github.com/descope/node-sdk/issues/566)) ([a3c4970](https://github.com/descope/node-sdk/commit/a3c4970fefcd7aeaeea545fd9d913e34e5d76654))
* **deps:** update dependency @descope/core-js-sdk to v2.46.2 ([#567](https://github.com/descope/node-sdk/issues/567)) ([0295559](https://github.com/descope/node-sdk/commit/02955597f869133e120e903dcd49d626f3b72968))
* **deps:** update dependency @descope/core-js-sdk to v2.47.0 ([#571](https://github.com/descope/node-sdk/issues/571)) ([cd44bbe](https://github.com/descope/node-sdk/commit/cd44bbebd8b434acb100524970c578283b7e3fc3))
* **deps:** update dependency @descope/core-js-sdk to v2.48.0 ([#572](https://github.com/descope/node-sdk/issues/572)) ([49faba4](https://github.com/descope/node-sdk/commit/49faba4cfe37f06e611eb9575dfb22a42d102932))
* **deps:** update dependency @descope/core-js-sdk to v2.49.0 ([#575](https://github.com/descope/node-sdk/issues/575)) ([9f0e0c5](https://github.com/descope/node-sdk/commit/9f0e0c5257a3c77744ba33a8b8d4f3c24d2a31bb))
* **deps:** update dependency @descope/core-js-sdk to v2.50.0 ([#581](https://github.com/descope/node-sdk/issues/581)) ([524fbf3](https://github.com/descope/node-sdk/commit/524fbf3f0509122f7c7c09e24a9f57cae3138778))
* **deps:** update dependency @descope/core-js-sdk to v2.50.1 ([#588](https://github.com/descope/node-sdk/issues/588)) ([287d828](https://github.com/descope/node-sdk/commit/287d828d23184f7f309655e82f0d5112f2916106))
* **deps:** update dependency @descope/core-js-sdk to v2.51.0 ([#592](https://github.com/descope/node-sdk/issues/592)) ([df55f70](https://github.com/descope/node-sdk/commit/df55f70e31c5e98074ea354b6cd080ea5788b37b))
* **deps:** update dependency @descope/core-js-sdk to v2.52.1 ([#596](https://github.com/descope/node-sdk/issues/596)) ([22a9170](https://github.com/descope/node-sdk/commit/22a9170450ce0c26b9e9c941ffbb3edcec2501ea))
* **deps:** update dependency @descope/core-js-sdk to v2.52.2 ([#599](https://github.com/descope/node-sdk/issues/599)) ([80e0e80](https://github.com/descope/node-sdk/commit/80e0e8096dc27486018541b827e7f1bd6a86366e))
* **deps:** update dependency @descope/core-js-sdk to v2.53.0 ([#604](https://github.com/descope/node-sdk/issues/604)) ([eddb32c](https://github.com/descope/node-sdk/commit/eddb32ca73e3b60539ed804967ecbd85bcd3c647))
* **deps:** update dependency @descope/core-js-sdk to v2.53.1 ([#606](https://github.com/descope/node-sdk/issues/606)) ([c768daa](https://github.com/descope/node-sdk/commit/c768daa66f3112031f502d0fd5d3dfb7e5e1463b))
* **deps:** update dependency @descope/core-js-sdk to v2.54.0 ([#617](https://github.com/descope/node-sdk/issues/617)) ([17782c6](https://github.com/descope/node-sdk/commit/17782c6bd9c95f999759d68d8bba472cc4459681))
* **deps:** update dependency @descope/core-js-sdk to v2.56.0 ([#619](https://github.com/descope/node-sdk/issues/619)) ([f4e5df2](https://github.com/descope/node-sdk/commit/f4e5df2db4d018d4a83a8d42cbb6bcb83f002269))
* Fix jwt refresh errors when using jwts in cookies RELEASE ([#535](https://github.com/descope/node-sdk/issues/535)) ([c61c76b](https://github.com/descope/node-sdk/commit/c61c76be8b73807b5a12dfd0a8d642a540d57b48))
* Issue8683 ([#561](https://github.com/descope/node-sdk/issues/561)) ([b457c17](https://github.com/descope/node-sdk/commit/b457c17fbe60fcae51856acda6a583aee476425e))
* return refresh JWT ([#530](https://github.com/descope/node-sdk/issues/530)) ([e0dad0b](https://github.com/descope/node-sdk/commit/e0dad0b1a4b37bd7bcee7d876563c02f4a8a55be))
* **workflows:** add GitHub App token generation step ([#634](https://github.com/descope/node-sdk/issues/634)) ([29231c6](https://github.com/descope/node-sdk/commit/29231c63ce1be79cc7c3497dae65861d03b9ecb1))

## 1.7.7 (2025-06-11)

### Features

initial release with release please.
