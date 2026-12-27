import { LoginOptions, SdkResponse, UserResponse } from '@descope/core-js-sdk';
import withManagement from '.';
import apiPaths from './paths';
import { mockHttpClient, resetMockHttpClient } from './testutils';
import {
  GenerateOTPForTestResponse,
  GenerateMagicLinkForTestResponse,
  GenerateEnchantedLinkForTestResponse,
  ProviderTokenResponse,
  GenerateEmbeddedLinkResponse,
  CreateOrInviteBatchResponse,
  PatchUserBatchResponse,
  UserPasswordHashed,
  UserSearchResponse,
} from './types';

const management = withManagement(mockHttpClient);

const mockUserResponse = {
  name: 'foo',
};

const mockMgmtUserResponse = {
  user: mockUserResponse,
};

const mockMgmtUsersResponse = {
  users: [mockUserResponse],
  total: 1,
};

const mockMgmtInviteBatchResponse = {
  createdUsers: [{ loginId: 'one', email: 'one@one' }],
  failedUsers: [
    {
      failure: 'some failure',
      user: { loginId: 'two', email: 'two@two' },
    },
  ],
};

const mockMgmtPatchBatchResponse = {
  patchedUsers: [{ loginId: 'user1', email: 'user1@example.com' }],
  failedUsers: [
    {
      failure: 'user not found',
      user: { loginId: 'user2', email: 'user2@example.com' },
    },
  ],
  additionalErrors: { user3: 'invalid email format' },
};

describe('Management User', () => {
  afterEach(() => {
    jest.clearAllMocks();
    resetMockHttpClient();
  });

  describe('create', () => {
    it('should send the correct request and receive correct response with multiple arguments', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockMgmtUserResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtUserResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<UserResponse> = await management.user.create(
        'loginId',
        'a@b.c',
        null,
        null,
        ['r1', 'r2'],
        null,
        { a: 'a', b: 1, c: true },
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        ['id-1', 'id-2'],
      );

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.create, {
        loginId: 'loginId',
        email: 'a@b.c',
        phone: null,
        displayName: null,
        roleNames: ['r1', 'r2'],
        userTenants: null,
        customAttributes: { a: 'a', b: 1, c: true },
        additionalLoginIds: ['id-1', 'id-2'],
      });

      expect(resp).toEqual({
        code: 200,
        data: mockUserResponse,
        ok: true,
        response: httpResponse,
      });
    });

    it('should create user with verified attributes', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockMgmtUserResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtUserResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<UserResponse> = await management.user.create(
        'loginId',
        'a@b.c',
        null,
        null,
        ['r1', 'r2'],
        null,
        { a: 'a', b: 1, c: true },
        undefined,
        true,
        false,
      );

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.create, {
        loginId: 'loginId',
        email: 'a@b.c',
        phone: null,
        displayName: null,
        roleNames: ['r1', 'r2'],
        userTenants: null,
        customAttributes: { a: 'a', b: 1, c: true },
        verifiedEmail: true,
        verifiedPhone: false,
      });

      expect(resp).toEqual({
        code: 200,
        data: mockUserResponse,
        ok: true,
        response: httpResponse,
      });
    });

    it('should send the correct request and receive correct response with options argument', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockMgmtUserResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtUserResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<UserResponse> = await management.user.create('loginId', {
        email: 'a@b.c',
        roles: ['r1', 'r2'],
        customAttributes: { a: 'a', b: 1, c: true },
        additionalLoginIds: ['id-1', 'id-2'],
        familyAssociations: [{ familyId: 'f1', roleNames: ['r1'] }],
      });

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.create, {
        loginId: 'loginId',
        email: 'a@b.c',
        roleNames: ['r1', 'r2'],
        customAttributes: { a: 'a', b: 1, c: true },
        additionalLoginIds: ['id-1', 'id-2'],
        familyAssociations: [{ familyId: 'f1', roleNames: ['r1'] }],
      });

      expect(resp).toEqual({
        code: 200,
        data: mockUserResponse,
        ok: true,
        response: httpResponse,
      });
    });

    it('should send password and hashed password with options argument', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockMgmtUserResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtUserResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const hashed: UserPasswordHashed = {
        firebase: {
          hash: 'h',
          salt: 's',
          saltSeparator: 'ss',
          signerKey: 'sk',
          memory: 14,
          rounds: 8,
        },
      };

      const resp: SdkResponse<UserResponse> = await management.user.create('loginId', {
        email: 'a@b.c',
        password: 'cleartext',
        hashedPassword: hashed,
        seed: 'totp-seed',
      });

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.create, {
        loginId: 'loginId',
        email: 'a@b.c',
        password: 'cleartext',
        hashedPassword: {
          firebase: {
            hash: 'h',
            salt: 's',
            saltSeparator: 'ss',
            signerKey: 'sk',
            memory: 14,
            rounds: 8,
          },
        },
        seed: 'totp-seed',
        roleNames: undefined,
      });

      expect(resp).toEqual({
        code: 200,
        data: mockUserResponse,
        ok: true,
        response: httpResponse,
      });
    });

    it('should send templateId via the options argument', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockMgmtUserResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtUserResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      await management.user.create('loginId', {
        email: 'a@b.c',
        templateId: 'my-template-id',
      });

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.create, {
        loginId: 'loginId',
        email: 'a@b.c',
        templateId: 'my-template-id',
      });
    });

    it('should send templateId via the positional arguments overload', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockMgmtUserResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtUserResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      await management.user.create(
        'loginId',
        'a@b.c',
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        'my-template-id',
      );

      expect(mockHttpClient.post).toHaveBeenCalledWith(
        apiPaths.user.create,
        expect.objectContaining({
          loginId: 'loginId',
          email: 'a@b.c',
          templateId: 'my-template-id',
        }),
      );
    });
  });

  describe('createTestUser', () => {
    it('should send the correct request and receive correct response with multiple arguments', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockMgmtUserResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtUserResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<UserResponse> = await management.user.createTestUser(
        'loginId',
        'a@b.c',
        null,
        null,
        ['r1', 'r2'],
        null,
        { a: 'a', b: 1, c: true },
      );

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.createTestUser, {
        loginId: 'loginId',
        email: 'a@b.c',
        phone: null,
        displayName: null,
        roleNames: ['r1', 'r2'],
        test: true,
        userTenants: null,
        customAttributes: { a: 'a', b: 1, c: true },
      });

      expect(resp).toEqual({
        code: 200,
        data: mockUserResponse,
        ok: true,
        response: httpResponse,
      });
    });

    it('should send the correct request and receive correct response with options argument', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockMgmtUserResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtUserResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<UserResponse> = await management.user.createTestUser('loginId', {
        email: 'a@b.c',
        roles: ['r1', 'r2'],
        customAttributes: { a: 'a', b: 1, c: true },
      });

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.createTestUser, {
        loginId: 'loginId',
        email: 'a@b.c',
        roleNames: ['r1', 'r2'],
        test: true,
        customAttributes: { a: 'a', b: 1, c: true },
      });

      expect(resp).toEqual({
        code: 200,
        data: mockUserResponse,
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('invite', () => {
    it('should send the correct request and receive correct response with multiple arguments', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockMgmtUserResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtUserResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<UserResponse> = await management.user.invite(
        'loginId',
        'a@b.c',
        null,
        null,
        ['r1', 'r2'],
        null,
        { a: 'a', b: 1, c: true },
        undefined,
        false,
        false,
        'https://invite.me',
        true,
      );

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.create, {
        loginId: 'loginId',
        email: 'a@b.c',
        phone: null,
        displayName: null,
        roleNames: ['r1', 'r2'],
        invite: true,
        userTenants: null,
        customAttributes: { a: 'a', b: 1, c: true },
        verifiedEmail: false,
        verifiedPhone: false,
        inviteUrl: 'https://invite.me',
        sendMail: true,
      });

      expect(resp).toEqual({
        code: 200,
        data: mockUserResponse,
        ok: true,
        response: httpResponse,
      });
    });

    it('should send locale via the positional arguments overload', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockMgmtUserResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtUserResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      await management.user.invite(
        'loginId',
        'a@b.c',
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        'en-US',
      );

      expect(mockHttpClient.post).toHaveBeenCalledWith(
        apiPaths.user.create,
        expect.objectContaining({
          loginId: 'loginId',
          email: 'a@b.c',
          locale: 'en-US',
          invite: true,
        }),
      );
    });

    it('should send the correct request and receive correct response with options argument', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockMgmtUserResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtUserResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<UserResponse> = await management.user.invite('loginId', {
        email: 'a@b.c',
        roles: ['r1', 'r2'],
        customAttributes: { a: 'a', b: 1, c: true },
        inviteUrl: 'https://invite.me',
        sendMail: true,
        templateOptions: { k1: 'v1' },
        locale: 'en-US',
        familyAssociations: [{ familyId: 'f1', roleNames: ['r1'] }],
      });

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.create, {
        loginId: 'loginId',
        email: 'a@b.c',
        roleNames: ['r1', 'r2'],
        invite: true,
        familyAssociations: [{ familyId: 'f1', roleNames: ['r1'] }],
        customAttributes: { a: 'a', b: 1, c: true },
        inviteUrl: 'https://invite.me',
        sendMail: true,
        templateOptions: { k1: 'v1' },
        locale: 'en-US',
      });

      expect(resp).toEqual({
        code: 200,
        data: mockUserResponse,
        ok: true,
        response: httpResponse,
      });
    });

    it('should send the correct request when passing a userId', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockMgmtUserResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtUserResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const userId = 'U2abc1234567890123456789';
      await management.user.invite(userId, { email: 'a@b.c', sendMail: true });

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.create, {
        loginId: userId,
        email: 'a@b.c',
        roleNames: undefined,
        invite: true,
        sendMail: true,
      });
    });
  });

  describe('invite batch', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockMgmtInviteBatchResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtInviteBatchResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const hashed: UserPasswordHashed = {
        firebase: {
          hash: 'h',
          salt: 's',
          saltSeparator: 'ss',
          signerKey: 'sk',
          memory: 14,
          rounds: 8,
        },
      };

      const resp: SdkResponse<CreateOrInviteBatchResponse> = await management.user.inviteBatch(
        [
          {
            loginIdOrUserId: 'one',
            roles: ['r1'],
            email: 'one@one',
            password: 'clear',
            seed: 'aaa',
          },
          { loginIdOrUserId: 'two', roles: ['r1'], email: 'two@two', hashedPassword: hashed },
        ],
        'https://invite.me',
        true,
        undefined,
        undefined,
        undefined,
        'fr-FR',
      );

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.createBatch, {
        users: [
          {
            loginId: 'one',
            roleNames: ['r1'],
            email: 'one@one',
            password: 'clear',
            seed: 'aaa',
          },
          {
            loginId: 'two',
            roleNames: ['r1'],
            email: 'two@two',
            hashedPassword: {
              firebase: {
                hash: 'h',
                salt: 's',
                saltSeparator: 'ss',
                signerKey: 'sk',
                memory: 14,
                rounds: 8,
              },
            },
          },
        ],
        invite: true,
        inviteUrl: 'https://invite.me',
        sendMail: true,
        locale: 'fr-FR',
      });

      expect(resp).toEqual({
        code: 200,
        data: mockMgmtInviteBatchResponse,
        ok: true,
        response: httpResponse,
      });
    });

    it('should support deprecated loginId field for backwards compatibility (createBatch)', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockMgmtInviteBatchResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtInviteBatchResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      await management.user.createBatch([
        { loginId: 'legacy@user.com', roles: ['r1'], email: 'legacy@user.com' },
      ]);

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.createBatch, {
        users: [{ loginId: 'legacy@user.com', roleNames: ['r1'], email: 'legacy@user.com' }],
      });
    });

    it('should support deprecated loginId field for backwards compatibility', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockMgmtInviteBatchResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtInviteBatchResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      await management.user.inviteBatch(
        [{ loginId: 'legacy@user.com', roles: ['r1'], email: 'legacy@user.com' }],
        'https://invite.me',
      );

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.createBatch, {
        users: [{ loginId: 'legacy@user.com', roleNames: ['r1'], email: 'legacy@user.com' }],
        invite: true,
        inviteUrl: 'https://invite.me',
        sendMail: undefined,
      });
    });
  });

  describe('create batch', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockMgmtInviteBatchResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtInviteBatchResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const hashed: UserPasswordHashed = {
        firebase: {
          hash: 'h',
          salt: 's',
          saltSeparator: 'ss',
          signerKey: 'sk',
          memory: 14,
          rounds: 8,
        },
      };

      const resp: SdkResponse<CreateOrInviteBatchResponse> = await management.user.createBatch([
        {
          loginIdOrUserId: 'one',
          roles: ['r1'],
          email: 'one@one',
          password: 'clear',
          seed: 'aaa',
          familyAssociations: [{ familyId: 'f1', roleNames: ['r1'] }],
        },
        { loginIdOrUserId: 'two', roles: ['r1'], email: 'two@two', hashedPassword: hashed },
      ]);

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.createBatch, {
        users: [
          {
            loginId: 'one',
            roleNames: ['r1'],
            email: 'one@one',
            password: 'clear',
            seed: 'aaa',
            familyAssociations: [{ familyId: 'f1', roleNames: ['r1'] }],
          },
          {
            loginId: 'two',
            roleNames: ['r1'],
            email: 'two@two',
            hashedPassword: {
              firebase: {
                hash: 'h',
                salt: 's',
                saltSeparator: 'ss',
                signerKey: 'sk',
                memory: 14,
                rounds: 8,
              },
            },
          },
        ],
      });

      expect(resp).toEqual({
        code: 200,
        data: mockMgmtInviteBatchResponse,
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('update', () => {
    it('should send the correct request and receive correct response with multiple arguments', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockMgmtUserResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtUserResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<UserResponse> = await management.user.update('loginId', 'a@b.c');

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.update, {
        loginId: 'loginId',
        email: 'a@b.c',
      });

      expect(resp).toEqual({
        code: 200,
        data: mockUserResponse,
        ok: true,
        response: httpResponse,
      });
    });

    it('should send the correct request and receive correct response with option argument', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockMgmtUserResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtUserResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<UserResponse> = await management.user.update('loginId', {
        email: 'a@b.c',
        familyAssociations: [{ familyId: 'f1', roleNames: ['r1'] }],
      });

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.update, {
        loginId: 'loginId',
        email: 'a@b.c',
        familyAssociations: [{ familyId: 'f1', roleNames: ['r1'] }],
      });

      expect(resp).toEqual({
        code: 200,
        data: mockUserResponse,
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('patch', () => {
    it('should send the request only with the set options', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockMgmtUserResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtUserResponse),
        }),
        status: 200,
      };
      mockHttpClient.patch.mockResolvedValue(httpResponse);

      let resp: SdkResponse<UserResponse> = await management.user.patch('loginId', {
        email: 'a@b.c',
        phone: '+11111111',
        displayName: undefined,
        givenName: 'name1',
        middleName: 'name2',
        familyName: 'name3',
        roles: ['r1', 'r2'],
        additionalIdentifiers: ['id-1', 'id-2'],
      });

      expect(mockHttpClient.patch).toHaveBeenCalledWith(apiPaths.user.patch, {
        loginId: 'loginId',
        email: 'a@b.c',
        phone: '+11111111',
        givenName: 'name1',
        middleName: 'name2',
        familyName: 'name3',
        roleNames: ['r1', 'r2'],
        additionalIdentifiers: ['id-1', 'id-2'],
      });

      expect(resp).toEqual({
        code: 200,
        data: mockUserResponse,
        ok: true,
        response: httpResponse,
      });

      resp = await management.user.patch('loginId', {
        displayName: 'name',
        roles: undefined,
        email: undefined,
        userTenants: [{ tenantId: 't1', roleNames: ['r1'] }],
        customAttributes: { a: 'a', b: 1, c: true },
        picture: 'pic',
        verifiedEmail: true,
        verifiedPhone: false,
        scim: true,
        ssoAppIds: ['sso1', 'sso2'],
        status: 'invited',
        familyAssociations: [{ familyId: 'f1', roleNames: ['r1'] }],
      });

      expect(mockHttpClient.patch).toHaveBeenCalledWith(apiPaths.user.patch, {
        loginId: 'loginId',
        displayName: 'name',
        userTenants: [{ tenantId: 't1', roleNames: ['r1'] }],
        customAttributes: { a: 'a', b: 1, c: true },
        picture: 'pic',
        verifiedEmail: true,
        verifiedPhone: false,
        ssoAppIds: ['sso1', 'sso2'],
        scim: true,
        status: 'invited',
        familyAssociations: [{ familyId: 'f1', roleNames: ['r1'] }],
      });
    });
  });

  describe('patchBatch', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockMgmtPatchBatchResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtPatchBatchResponse),
        }),
        status: 200,
      };
      mockHttpClient.patch.mockResolvedValue(httpResponse);
      const resp: SdkResponse<PatchUserBatchResponse> = await management.user.patchBatch([
        {
          loginIdOrUserId: 'user1',
          email: 'user1@example.com',
          displayName: 'User One',
          roles: ['role1'],
          additionalIdentifiers: ['id1', 'id2'],
        },
        {
          loginIdOrUserId: 'user2',
          phone: '+1234567890',
          verifiedPhone: true,
          customAttributes: { department: 'engineering' },
        },
        {
          loginId: 'user3',
          status: 'disabled',
        },
      ]);
      expect(mockHttpClient.patch).toHaveBeenCalledWith(apiPaths.user.patchBatch, {
        users: [
          {
            loginId: 'user1',
            email: 'user1@example.com',
            displayName: 'User One',
            roleNames: ['role1'],
            additionalIdentifiers: ['id1', 'id2'],
          },
          {
            loginId: 'user2',
            phone: '+1234567890',
            verifiedPhone: true,
            customAttributes: { department: 'engineering' },
          },
          {
            loginId: 'user3',
            status: 'disabled',
          },
        ],
      });
      expect(resp).toEqual({
        code: 200,
        data: mockMgmtPatchBatchResponse,
        ok: true,
        response: httpResponse,
      });
    });

    it('should handle empty user array', async () => {
      const httpResponse = {
        ok: true,
        json: () => ({ patchedUsers: [], failedUsers: [], additionalErrors: {} }),
        clone: () => ({
          json: () => Promise.resolve({ patchedUsers: [], failedUsers: [], additionalErrors: {} }),
        }),
        status: 200,
      };
      mockHttpClient.patch.mockResolvedValue(httpResponse);
      const resp: SdkResponse<PatchUserBatchResponse> = await management.user.patchBatch([]);
      expect(mockHttpClient.patch).toHaveBeenCalledWith(apiPaths.user.patchBatch, {
        users: [],
      });
      expect(resp).toEqual({
        code: 200,
        data: { patchedUsers: [], failedUsers: [], additionalErrors: {} },
        ok: true,
        response: httpResponse,
      });
    });

    it('should only include defined fields in patch request', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockMgmtPatchBatchResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtPatchBatchResponse),
        }),
        status: 200,
      };
      mockHttpClient.patch.mockResolvedValue(httpResponse);
      await management.user.patchBatch([
        {
          loginIdOrUserId: 'user1',
          email: 'user1@example.com',
          phone: undefined,
          displayName: 'Updated Name',
          roles: undefined,
          verifiedEmail: true,
          verifiedPhone: undefined,
        },
      ]);
      expect(mockHttpClient.patch).toHaveBeenCalledWith(apiPaths.user.patchBatch, {
        users: [
          {
            loginId: 'user1',
            email: 'user1@example.com',
            displayName: 'Updated Name',
            verifiedEmail: true,
          },
        ],
      });
    });

    it('should support deprecated loginId field for backward compatibility', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockMgmtPatchBatchResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtPatchBatchResponse),
        }),
        status: 200,
      };
      mockHttpClient.patch.mockResolvedValue(httpResponse);
      await management.user.patchBatch([{ loginId: 'user1', email: 'user1@example.com' }]);
      expect(mockHttpClient.patch).toHaveBeenCalledWith(apiPaths.user.patchBatch, {
        users: [{ loginId: 'user1', email: 'user1@example.com' }],
      });
    });

    it('should throw if neither loginIdOrUserId nor loginId is provided', async () => {
      await expect(
        management.user.patchBatch([{ loginIdOrUserId: undefined, loginId: undefined } as any]),
      ).rejects.toThrow('patchBatch: each user must have loginIdOrUserId or loginId');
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

      const resp: SdkResponse<UserResponse> = await management.user.delete('loginId');

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.delete, {
        loginId: 'loginId',
      });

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

      const resp: SdkResponse<UserResponse> = await management.user.deleteBatch(['a', 'b']);

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.deleteBatch, {
        userIds: ['a', 'b'],
      });

      expect(resp).toEqual({
        code: 200,
        data: {},
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('deleteByUserId', () => {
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

      const resp: SdkResponse<UserResponse> = await management.user.deleteByUserId('userId');

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.delete, { userId: 'userId' });

      expect(resp).toEqual({
        code: 200,
        data: {},
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('logout', () => {
    it('should send the correct request and receive correct response for logout by login ID', async () => {
      const httpResponse = {
        ok: true,
        json: () => {},
        clone: () => ({
          json: () => Promise.resolve({}),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<UserResponse> = await management.user.logoutUser('loginId');

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.logout, {
        loginId: 'loginId',
      });

      expect(resp).toEqual({
        code: 200,
        data: {},
        ok: true,
        response: httpResponse,
      });
    });

    it('should send the correct request and receive correct response for logout by user ID', async () => {
      const httpResponse = {
        ok: true,
        json: () => {},
        clone: () => ({
          json: () => Promise.resolve({}),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<UserResponse> = await management.user.logoutUserByUserId('userId');

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.logout, { userId: 'userId' });

      expect(resp).toEqual({
        code: 200,
        data: {},
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('logoutSessionsCreatedBetween', () => {
    const mockRange = {
      id: 'range-id',
      after: '2026-01-01T00:00:00Z',
      before: '2026-01-02T00:00:00Z',
      sessionTypes: ['web'],
    };

    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockRange,
        clone: () => ({
          json: () => Promise.resolve(mockRange),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp = await management.user.logoutSessionsCreatedBetween({
        before: new Date('2026-01-02T00:00:00Z'),
        after: new Date('2026-01-01T00:00:00Z'),
        sessionTypes: ['web'],
      });

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.logoutSessions, {
        sessionsCreatedBefore: '2026-01-02T00:00:00.000Z',
        sessionsCreatedAfter: '2026-01-01T00:00:00.000Z',
        sessionTypes: ['web'],
      });

      expect(resp).toEqual({
        code: 200,
        data: {
          id: 'range-id',
          after: new Date('2026-01-01T00:00:00Z'),
          before: new Date('2026-01-02T00:00:00Z'),
          sessionTypes: ['web'],
        },
        ok: true,
        response: httpResponse,
      });
    });

    it('should omit after from the request when not given', async () => {
      const openEndedRange = {
        id: 'range-id',
        after: '1970-01-01T00:00:00Z',
        before: mockRange.before,
      };
      const httpResponse = {
        ok: true,
        json: () => openEndedRange,
        clone: () => ({
          json: () => Promise.resolve(openEndedRange),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp = await management.user.logoutSessionsCreatedBetween({
        before: new Date('2026-01-02T00:00:00Z'),
      });

      const body = mockHttpClient.post.mock.calls[0][1];
      expect(body).toStrictEqual({ sessionsCreatedBefore: '2026-01-02T00:00:00.000Z' });
      expect(body).not.toHaveProperty('sessionsCreatedAfter');

      expect(resp).toEqual({
        code: 200,
        data: {
          id: 'range-id',
          after: new Date(0),
          before: new Date('2026-01-02T00:00:00Z'),
          sessionTypes: [],
        },
        ok: true,
        response: httpResponse,
      });
    });
    it('should omit before from the request when not given', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockRange,
        clone: () => ({
          json: () => Promise.resolve(mockRange),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp = await management.user.logoutSessionsCreatedBetween({
        after: new Date('2026-01-01T00:00:00Z'),
      });

      const body = mockHttpClient.post.mock.calls[0][1];
      expect(body).toStrictEqual({ sessionsCreatedAfter: '2026-01-01T00:00:00.000Z' });
      expect(body).not.toHaveProperty('sessionsCreatedBefore');

      expect(resp).toEqual({
        code: 200,
        data: {
          id: 'range-id',
          after: new Date('2026-01-01T00:00:00Z'),
          before: new Date('2026-01-02T00:00:00Z'),
          sessionTypes: ['web'],
        },
        ok: true,
        response: httpResponse,
      });
    });

    it('should reject when neither before nor after is given', async () => {
      await expect(management.user.logoutSessionsCreatedBetween({})).rejects.toThrow(
        'at least one of before or after is required',
      );
      expect(mockHttpClient.post).not.toHaveBeenCalled();
    });
  });

  describe('listLogoutSessionRanges', () => {
    it('should send the correct request and receive correct response', async () => {
      const mockResponse = {
        ranges: [
          {
            id: 'range-id',
            after: '1970-01-01T00:00:00Z',
            before: '2026-01-02T00:00:00Z',
            sessionTypes: ['web'],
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
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp = await management.user.listLogoutSessionRanges();

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.listLogoutSessionRanges, {});

      expect(resp).toEqual({
        code: 200,
        data: [
          {
            id: 'range-id',
            after: new Date(0),
            before: new Date('2026-01-02T00:00:00Z'),
            sessionTypes: ['web'],
          },
        ],
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('deleteLogoutSessionRange', () => {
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

      const resp: SdkResponse<never> = await management.user.deleteLogoutSessionRange('range-id');

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.deleteLogoutSessionRange, {
        id: 'range-id',
      });

      expect(resp).toEqual({
        code: 200,
        data: {},
        ok: true,
        response: httpResponse,
      });
    });

    it('should return the error for an unknown range', async () => {
      const mockError = { errorCode: 'E000000', errorDescription: 'Not found' };
      const httpResponse = {
        ok: false,
        json: () => mockError,
        clone: () => ({
          json: () => Promise.resolve(mockError),
        }),
        status: 404,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<never> = await management.user.deleteLogoutSessionRange('unknown');

      expect(resp).toEqual({
        code: 404,
        error: mockError,
        ok: false,
        response: httpResponse,
      });
    });
  });

  describe('deleteAllTestUsers', () => {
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

      const resp: SdkResponse<never> = await management.user.deleteAllTestUsers();

      expect(mockHttpClient.delete).toHaveBeenCalledWith(apiPaths.user.deleteAllTestUsers);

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
        json: () => mockMgmtUserResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtUserResponse),
        }),
        status: 200,
      };
      mockHttpClient.get.mockResolvedValue(httpResponse);

      const resp: SdkResponse<UserResponse> = await management.user.load('loginId');

      expect(mockHttpClient.get).toHaveBeenCalledWith(apiPaths.user.load, {
        queryParams: { loginId: 'loginId' },
      });

      expect(resp).toEqual({
        code: 200,
        data: mockUserResponse,
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('loadByUserId', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockMgmtUserResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtUserResponse),
        }),
        status: 200,
      };
      mockHttpClient.get.mockResolvedValue(httpResponse);

      const resp: SdkResponse<UserResponse> = await management.user.loadByUserId('userId');

      expect(mockHttpClient.get).toHaveBeenCalledWith(apiPaths.user.load, {
        queryParams: { userId: 'userId' },
      });

      expect(resp).toEqual({
        code: 200,
        data: mockUserResponse,
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('loadUsers', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockMgmtUsersResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtUsersResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<UserResponse[]> = await management.user.loadUsers(
        ['uid1', 'uid2'],
        true,
      );

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.loadUsers, {
        userIds: ['uid1', 'uid2'],
        includeInvalidUsers: true,
      });

      expect(resp).toEqual({
        code: 200,
        data: [mockUserResponse],
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('searchAll', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockMgmtUsersResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtUsersResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<UserResponse[]> = await management.user.searchAll(
        ['t1'],
        ['r1'],
        100,
        undefined,
        undefined,
        undefined,
        undefined,
        ['enabled'],
        ['a@b.com'],
        ['+11111111'],
      );

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.search, {
        tenantIds: ['t1'],
        roleNames: ['r1'],
        limit: 100,
        statuses: ['enabled'],
        emails: ['a@b.com'],
        phones: ['+11111111'],
      });

      expect(resp).toEqual({
        code: 200,
        data: [mockUserResponse],
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('searchTestUsers', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockMgmtUsersResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtUsersResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);
      const now = new Date().getTime();
      const resp: SdkResponse<UserSearchResponse> = await management.user.searchTestUsers({
        tenantIds: ['t1'],
        roles: ['r1'],
        limit: 100,
        statuses: ['enabled'],
        emails: ['a@b.com'],
        phones: ['+11111111'],
        text: 'some text',
        fromCreatedTime: now,
        toCreatedTime: now,
        fromModifiedTime: now,
        toModifiedTime: now,
        sort: [{ field: 'aa', desc: true }, { field: 'bb' }],
        tenantRoleIds: { tenant1: { values: ['roleA', 'roleB'] } },
        tenantRoleNames: { tenant2: { values: ['admin', 'user'] } },
        lockReasons: ['password', 'totp'],
        tempLockReasons: ['recovery_codes'],
      });

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.searchTestUsers, {
        tenantIds: ['t1'],
        roleNames: ['r1'],
        limit: 100,
        statuses: ['enabled'],
        emails: ['a@b.com'],
        phones: ['+11111111'],
        text: 'some text',
        fromCreatedTime: now,
        toCreatedTime: now,
        fromModifiedTime: now,
        toModifiedTime: now,
        withTestUser: true,
        testUsersOnly: true,
        sort: [{ field: 'aa', desc: true }, { field: 'bb' }],
        tenantRoleIds: { tenant1: { values: ['roleA', 'roleB'] } },
        tenantRoleNames: { tenant2: { values: ['admin', 'user'] } },
        lockReasons: ['password', 'totp'],
        tempLockReasons: ['recovery_codes'],
      });

      expect(resp).toEqual({
        code: 200,
        data: { users: [mockUserResponse], total: 1 },
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('search', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockMgmtUsersResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtUsersResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);
      const now = new Date().getTime();
      const resp: SdkResponse<UserSearchResponse> = await management.user.search({
        tenantIds: ['t1'],
        roles: ['r1'],
        limit: 100,
        statuses: ['enabled'],
        emails: ['a@b.com'],
        phones: ['+11111111'],
        text: 'some text',
        fromCreatedTime: now,
        toCreatedTime: now,
        fromModifiedTime: now,
        toModifiedTime: now,
        sort: [{ field: 'aa', desc: true }, { field: 'bb' }],
        tenantRoleIds: { tenant1: { values: ['roleA', 'roleB'] } },
        tenantRoleNames: { tenant2: { values: ['admin', 'user'] } },
        lockReasons: ['password', 'totp'],
        tempLockReasons: ['recovery_codes'],
        statusTenantId: 't1',
      });

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.search, {
        tenantIds: ['t1'],
        roleNames: ['r1'],
        limit: 100,
        statuses: ['enabled'],
        emails: ['a@b.com'],
        phones: ['+11111111'],
        text: 'some text',
        fromCreatedTime: now,
        toCreatedTime: now,
        fromModifiedTime: now,
        toModifiedTime: now,
        sort: [{ field: 'aa', desc: true }, { field: 'bb' }],
        tenantRoleIds: { tenant1: { values: ['roleA', 'roleB'] } },
        tenantRoleNames: { tenant2: { values: ['admin', 'user'] } },
        lockReasons: ['password', 'totp'],
        tempLockReasons: ['recovery_codes'],
        statusTenantId: 't1',
      });

      expect(resp).toEqual({
        code: 200,
        data: { users: [mockUserResponse], total: 1 },
        ok: true,
        response: httpResponse,
      });
    });

    it('should return the lock fields of searched users', async () => {
      const lockedUser = {
        ...mockUserResponse,
        lockReason: 'password',
        tempLockExpiration: 1791105360,
      };
      const body = { users: [lockedUser], total: 1 };
      mockHttpClient.post.mockResolvedValue({
        ok: true,
        json: () => body,
        clone: () => ({ json: () => Promise.resolve(body) }),
        status: 200,
      });

      const resp = await management.user.search({ tempLockReasons: ['password'] });

      expect(resp.data?.users[0].lockReason).toEqual('password');
      expect(resp.data?.users[0].tempLockExpiration).toEqual(1791105360);
    });

    it('should pass verifiedEmail and verifiedPhone filters', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockMgmtUsersResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtUsersResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);
      await management.user.search({
        verifiedEmail: true,
        verifiedPhone: false,
      });

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.search, {
        verifiedEmail: true,
        verifiedPhone: false,
        roleNames: undefined,
        roles: undefined,
      });
    });

    it('should pass familyIds and dependent filters', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockMgmtUsersResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtUsersResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);
      await management.user.search({
        familyIds: ['f1'],
        dependent: true,
      });

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.search, {
        familyIds: ['f1'],
        dependent: true,
        roleNames: undefined,
        roles: undefined,
      });
    });
  });

  describe('getProviderToken', () => {
    it('should send the correct request and receive correct response without refresh', async () => {
      const mockProviderTokenResponse = { provider: 'p1' };
      const httpResponse = {
        ok: true,
        json: () => mockProviderTokenResponse,
        clone: () => ({
          json: () => Promise.resolve(mockProviderTokenResponse),
        }),
        status: 200,
      };
      mockHttpClient.get.mockResolvedValue(httpResponse);

      const resp: SdkResponse<ProviderTokenResponse> = await management.user.getProviderToken(
        'loginId',
        'p1',
      );

      expect(mockHttpClient.get).toHaveBeenCalledWith(apiPaths.user.getProviderToken, {
        queryParams: {
          loginId: 'loginId',
          provider: 'p1',
          withRefreshToken: 'false',
          forceRefresh: 'false',
        },
      });

      expect(resp).toEqual({
        code: 200,
        data: mockProviderTokenResponse,
        ok: true,
        response: httpResponse,
      });
    });
    it('should send the correct request and receive correct response with refresh', async () => {
      const mockProviderTokenResponse = { provider: 'p1' };
      const httpResponse = {
        ok: true,
        json: () => mockProviderTokenResponse,
        clone: () => ({
          json: () => Promise.resolve(mockProviderTokenResponse),
        }),
        status: 200,
      };
      mockHttpClient.get.mockResolvedValue(httpResponse);

      const resp: SdkResponse<ProviderTokenResponse> = await management.user.getProviderToken(
        'loginId',
        'p1',
        { withRefreshToken: true, forceRefresh: true },
      );

      expect(mockHttpClient.get).toHaveBeenCalledWith(apiPaths.user.getProviderToken, {
        queryParams: {
          loginId: 'loginId',
          provider: 'p1',
          withRefreshToken: 'true',
          forceRefresh: 'true',
        },
      });

      expect(resp).toEqual({
        code: 200,
        data: mockProviderTokenResponse,
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('activate', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockMgmtUserResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtUserResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<UserResponse> = await management.user.activate('lid');

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.updateStatus, {
        loginId: 'lid',
        status: 'enabled',
      });

      expect(resp).toEqual({
        code: 200,
        data: mockUserResponse,
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('deactivate', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockMgmtUserResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtUserResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<UserResponse> = await management.user.deactivate('lid');

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.updateStatus, {
        loginId: 'lid',
        status: 'disabled',
      });

      expect(resp).toEqual({
        code: 200,
        data: mockUserResponse,
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('updateLoginId', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockMgmtUserResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtUserResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<UserResponse> = await management.user.updateLoginId('lid', 'a@b.c');

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.updateLoginId, {
        loginId: 'lid',
        newLoginId: 'a@b.c',
      });

      expect(resp).toEqual({
        code: 200,
        data: mockUserResponse,
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('updateEmail', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockMgmtUserResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtUserResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<UserResponse> = await management.user.updateEmail(
        'lid',
        'a@b.c',
        true,
      );

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.updateEmail, {
        loginId: 'lid',
        email: 'a@b.c',
        verified: true,
      });

      expect(resp).toEqual({
        code: 200,
        data: mockUserResponse,
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('updatePhone', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockMgmtUserResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtUserResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<UserResponse> = await management.user.updatePhone(
        'lid',
        '1234',
        true,
      );

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.updatePhone, {
        loginId: 'lid',
        phone: '1234',
        verified: true,
      });

      expect(resp).toEqual({
        code: 200,
        data: mockUserResponse,
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('updateDisplayName', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockMgmtUserResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtUserResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<UserResponse> = await management.user.updateDisplayName('lid', 'foo');

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.updateDisplayName, {
        loginId: 'lid',
        displayName: 'foo',
      });

      expect(resp).toEqual({
        code: 200,
        data: mockUserResponse,
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('updatePicture', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockMgmtUserResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtUserResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<UserResponse> = await management.user.updatePicture('lid', 'foo');

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.updatePicture, {
        loginId: 'lid',
        picture: 'foo',
      });

      expect(resp).toEqual({
        code: 200,
        data: mockUserResponse,
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('updateCustomAttribute', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockMgmtUserResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtUserResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<UserResponse> = await management.user.updateCustomAttribute(
        'lid',
        'foo',
        'bar',
      );

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.updateCustomAttribute, {
        loginId: 'lid',
        attributeKey: 'foo',
        attributeValue: 'bar',
      });

      expect(resp).toEqual({
        code: 200,
        data: mockUserResponse,
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('setRoles', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockMgmtUserResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtUserResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<UserResponse> = await management.user.setRoles('lid', ['foo', 'bar']);

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.setRole, {
        loginId: 'lid',
        roleNames: ['foo', 'bar'],
      });

      expect(resp).toEqual({
        code: 200,
        data: mockUserResponse,
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('addRoles', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockMgmtUserResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtUserResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<UserResponse> = await management.user.addRoles('lid', ['foo', 'bar']);

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.addRole, {
        loginId: 'lid',
        roleNames: ['foo', 'bar'],
      });

      expect(resp).toEqual({
        code: 200,
        data: mockUserResponse,
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('removeRoles', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockMgmtUserResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtUserResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<UserResponse> = await management.user.removeRoles('lid', [
        'foo',
        'bar',
      ]);

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.removeRole, {
        loginId: 'lid',
        roleNames: ['foo', 'bar'],
      });

      expect(resp).toEqual({
        code: 200,
        data: mockUserResponse,
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('setSSOApps', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockMgmtUserResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtUserResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<UserResponse> = await management.user.setSSOapps('lid', [
        'foo',
        'bar',
      ]);

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.setSSOApps, {
        loginId: 'lid',
        ssoAppIds: ['foo', 'bar'],
      });

      expect(resp).toEqual({
        code: 200,
        data: mockUserResponse,
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('addSSOApps', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockMgmtUserResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtUserResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<UserResponse> = await management.user.addSSOapps('lid', [
        'foo',
        'bar',
      ]);

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.addSSOApps, {
        loginId: 'lid',
        ssoAppIds: ['foo', 'bar'],
      });

      expect(resp).toEqual({
        code: 200,
        data: mockUserResponse,
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('removeSSOApps', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockMgmtUserResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtUserResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<UserResponse> = await management.user.removeSSOapps('lid', [
        'foo',
        'bar',
      ]);

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.removeSSOApps, {
        loginId: 'lid',
        ssoAppIds: ['foo', 'bar'],
      });

      expect(resp).toEqual({
        code: 200,
        data: mockUserResponse,
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('addTenant', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockMgmtUserResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtUserResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<UserResponse> = await management.user.addTenant('lid', 'tid');

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.addTenant, {
        loginId: 'lid',
        tenantId: 'tid',
      });

      expect(resp).toEqual({
        code: 200,
        data: mockUserResponse,
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('removeTenant', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockMgmtUserResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtUserResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<UserResponse> = await management.user.removeTenant('lid', 'tid');

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.removeTenant, {
        loginId: 'lid',
        tenantId: 'tid',
      });

      expect(resp).toEqual({
        code: 200,
        data: mockUserResponse,
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('addFamilies', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockMgmtUserResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtUserResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<UserResponse> = await management.user.addFamilies('lid', [
        { familyId: 'f1', roleNames: ['role1'], familyScopedAttributes: { customAttr: 'value' } },
      ]);

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.addFamilies, {
        loginId: 'lid',
        familyAssociations: [
          { familyId: 'f1', roleNames: ['role1'], familyScopedAttributes: { customAttr: 'value' } },
        ],
      });

      expect(resp).toEqual({
        code: 200,
        data: mockUserResponse,
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('removeFamilies', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockMgmtUserResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtUserResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<UserResponse> = await management.user.removeFamilies('lid', ['f1']);

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.removeFamilies, {
        loginId: 'lid',
        familyIds: ['f1'],
      });

      expect(resp).toEqual({
        code: 200,
        data: mockUserResponse,
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('setTenantRoles', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockMgmtUserResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtUserResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<UserResponse> = await management.user.setTenantRoles('lid', 'tid', [
        'foo',
        'bar',
      ]);

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.setRole, {
        loginId: 'lid',
        tenantId: 'tid',
        roleNames: ['foo', 'bar'],
      });

      expect(resp).toEqual({
        code: 200,
        data: mockUserResponse,
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('addTenantRoles', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockMgmtUserResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtUserResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<UserResponse> = await management.user.addTenantRoles('lid', 'tid', [
        'foo',
        'bar',
      ]);

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.addRole, {
        loginId: 'lid',
        tenantId: 'tid',
        roleNames: ['foo', 'bar'],
      });

      expect(resp).toEqual({
        code: 200,
        data: mockUserResponse,
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('removeTenantRoles', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockMgmtUserResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtUserResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<UserResponse> = await management.user.removeTenantRoles(
        'lid',
        'tid',
        ['foo', 'bar'],
      );

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.removeRole, {
        loginId: 'lid',
        tenantId: 'tid',
        roleNames: ['foo', 'bar'],
      });

      expect(resp).toEqual({
        code: 200,
        data: mockUserResponse,
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('generateOTPForTestUser', () => {
    it('should send the correct request and receive correct response', async () => {
      const mockResponse = { loginId: 'some-id', code: '123456' };
      const httpResponse = {
        ok: true,
        json: () => mockResponse,
        clone: () => ({
          json: () => Promise.resolve(mockResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const loginOptions: LoginOptions = {
        stepup: true,
      };
      const resp: SdkResponse<GenerateOTPForTestResponse> =
        await management.user.generateOTPForTestUser('sms', 'some-id', loginOptions);

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.generateOTPForTest, {
        loginId: 'some-id',
        deliveryMethod: 'sms',
        loginOptions,
      });

      expect(resp).toEqual({
        code: 200,
        data: mockResponse,
        ok: true,
        response: httpResponse,
      });
    });

    it('should send the correct request and receive correct response for voice', async () => {
      const mockResponse = { loginId: 'some-id', code: '123456' };
      const httpResponse = {
        ok: true,
        json: () => mockResponse,
        clone: () => ({
          json: () => Promise.resolve(mockResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const loginOptions: LoginOptions = {
        stepup: true,
      };
      const resp: SdkResponse<GenerateOTPForTestResponse> =
        await management.user.generateOTPForTestUser('voice', 'some-id', loginOptions);

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.generateOTPForTest, {
        loginId: 'some-id',
        deliveryMethod: 'voice',
        loginOptions,
      });

      expect(resp).toEqual({
        code: 200,
        data: mockResponse,
        ok: true,
        response: httpResponse,
      });
    });

    it('should send the correct request and receive correct response when passing embedded delivery method', async () => {
      const mockResponse = { loginId: 'some-id', code: '123456' };
      const httpResponse = {
        ok: true,
        json: () => mockResponse,
        clone: () => ({
          json: () => Promise.resolve(mockResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const loginOptions: LoginOptions = {
        stepup: true,
      };
      const resp: SdkResponse<GenerateOTPForTestResponse> =
        await management.user.generateOTPForTestUser('Embedded', 'some-id', loginOptions);

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.generateOTPForTest, {
        loginId: 'some-id',
        deliveryMethod: 'Embedded',
        loginOptions,
      });

      expect(resp).toEqual({
        code: 200,
        data: mockResponse,
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('generateMagicLinkForTestUser', () => {
    it('should send the correct request and receive correct response', async () => {
      const mockResponse = { loginId: 'some-id', link: 'some-link' };
      const httpResponse = {
        ok: true,
        json: () => mockResponse,
        clone: () => ({
          json: () => Promise.resolve(mockResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const loginOptions: LoginOptions = {
        stepup: true,
      };
      const resp: SdkResponse<GenerateMagicLinkForTestResponse> =
        await management.user.generateMagicLinkForTestUser(
          'email',
          'some-id',
          'some-uri',
          loginOptions,
        );

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.generateMagicLinkForTest, {
        loginId: 'some-id',
        deliveryMethod: 'email',
        URI: 'some-uri',
        loginOptions,
      });

      expect(resp).toEqual({
        code: 200,
        data: mockResponse,
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('generateEnchantedLinkForTestUser', () => {
    it('should send the correct request and receive correct response', async () => {
      const mockResponse = {
        loginId: 'some-id',
        link: 'some-link',
        pendingRef: 'some-pending-ref',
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

      const loginOptions: LoginOptions = {
        stepup: true,
      };
      const resp: SdkResponse<GenerateEnchantedLinkForTestResponse> =
        await management.user.generateEnchantedLinkForTestUser('some-id', 'some-uri', loginOptions);

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.generateEnchantedLinkForTest, {
        loginId: 'some-id',
        URI: 'some-uri',
        loginOptions,
      });

      expect(resp).toEqual({
        code: 200,
        data: mockResponse,
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('generateEmbeddedLink', () => {
    it('should send the correct request and receive correct response', async () => {
      const mockResponse = {
        token: 'myToken',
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

      const resp: SdkResponse<GenerateEmbeddedLinkResponse> =
        await management.user.generateEmbeddedLink('some-id', { k1: 'v1' });

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.generateEmbeddedLink, {
        loginId: 'some-id',
        customClaims: { k1: 'v1' },
      });

      expect(resp).toEqual({
        code: 200,
        data: mockResponse,
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('generateSignUpEmbeddedLink', () => {
    it('should send the correct request and receive correct response', async () => {
      const mockResponse = {
        token: 'myToken',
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

      const resp: SdkResponse<GenerateEmbeddedLinkResponse> =
        await management.user.generateSignUpEmbeddedLink(
          'some-id',
          { name: 'John Doe' },
          true,
          true,
          { mfa: true },
          12,
        );

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.generateSignUpEmbeddedLink, {
        loginId: 'some-id',
        user: { name: 'John Doe' },
        emailVerified: true,
        phoneVerified: true,
        loginOptions: { mfa: true },
        timeout: 12,
      });

      expect(resp).toEqual({
        code: 200,
        data: mockResponse,
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('setPassword', () => {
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

      const loginId = 'some-id';
      const password = 'some-password';
      const resp = await management.user.setPassword(loginId, password);

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.setPassword, {
        loginId,
        password,
      });

      expect(resp).toEqual({
        code: 200,
        data: {},
        ok: true,
        response: httpResponse,
      });
    });
  });

  it('should send the correct request and receive correct response - set temporary password', async () => {
    const httpResponse = {
      ok: true,
      json: () => {},
      clone: () => ({
        json: () => Promise.resolve({}),
      }),
      status: 200,
    };
    mockHttpClient.post.mockResolvedValue(httpResponse);

    const loginId = 'some-id';
    const password = 'some-password';
    const resp = await management.user.setTemporaryPassword(loginId, password);

    expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.setTemporaryPassword, {
      loginId,
      password,
    });

    expect(resp).toEqual({
      code: 200,
      data: {},
      ok: true,
      response: httpResponse,
    });
  });

  it('should send the correct request and receive correct response - set active password', async () => {
    const httpResponse = {
      ok: true,
      json: () => {},
      clone: () => ({
        json: () => Promise.resolve({}),
      }),
      status: 200,
    };
    mockHttpClient.post.mockResolvedValue(httpResponse);

    const loginId = 'some-id';
    const password = 'some-password';
    const resp = await management.user.setActivePassword(loginId, password);

    expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.setActivePassword, {
      loginId,
      password,
    });

    expect(resp).toEqual({
      code: 200,
      data: {},
      ok: true,
      response: httpResponse,
    });
  });

  describe('expirePassword', () => {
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

      const loginId = 'some-id';
      const resp = await management.user.expirePassword(loginId);

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.expirePassword, { loginId });

      expect(resp).toEqual({
        code: 200,
        data: {},
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('removeAllPasskeys', () => {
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

      const loginId = 'some-id';
      const resp = await management.user.removeAllPasskeys(loginId);

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.removeAllPasskeys, {
        loginId,
      });

      expect(resp).toEqual({
        code: 200,
        data: {},
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('removeTOTPSeed', () => {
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

      const loginId = 'some-id';
      const resp = await management.user.removeTOTPSeed(loginId);

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.removeTOTPSeed, { loginId });

      expect(resp).toEqual({
        code: 200,
        data: {},
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('removeRecoveryCodes', () => {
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

      const loginIdOrUserId = 'some-id';
      const resp = await management.user.removeRecoveryCodes(loginIdOrUserId);

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.removeRecoveryCodes, {
        loginId: loginIdOrUserId,
      });

      expect(resp).toEqual({
        code: 200,
        data: {},
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('history', () => {
    it('should send the correct request and receive correct response', async () => {
      const usersHistoryRes = [
        {
          userId: 'some-id-1',
          loginTime: 12,
          city: 'aa-1',
          country: 'bb-1',
          ip: 'cc-1',
        },
        {
          userId: 'some-id-2',
          loginTime: 21,
          city: 'aa-2',
          country: 'bb-2',
          ip: 'cc-2',
        },
      ];
      const httpResponse = {
        ok: true,
        json: () => usersHistoryRes,
        clone: () => ({
          json: () => Promise.resolve(usersHistoryRes),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const userIds = ['some-id-1', 'some-id-2'];
      const resp = await management.user.history(userIds);

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.history, userIds);

      expect(resp).toEqual({
        code: 200,
        data: usersHistoryRes,
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('import', () => {
    it('should send the correct request and receive correct response', async () => {
      const mockImportResponse = {
        users: [mockUserResponse],
        failures: [{ user: 'bad', reason: 'invalid' }],
      };
      const httpResponse = {
        ok: true,
        json: () => mockImportResponse,
        clone: () => ({
          json: () => Promise.resolve(mockImportResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp = await management.user.import('Auth0', 'users-data', 'hashes-data', true);

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.import, {
        source: 'Auth0',
        users: 'users-data',
        hashes: 'hashes-data',
        dryrun: true,
      });

      expect(resp).toEqual({
        code: 200,
        data: mockImportResponse,
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('updateRecoveryEmail', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockMgmtUserResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtUserResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<UserResponse> = await management.user.updateRecoveryEmail(
        'lid',
        'a@b.c',
        true,
      );

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.updateRecoveryEmail, {
        loginId: 'lid',
        recoveryEmail: 'a@b.c',
        verified: true,
      });

      expect(resp).toEqual({
        code: 200,
        data: mockUserResponse,
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('updateRecoveryPhone', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockMgmtUserResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtUserResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<UserResponse> = await management.user.updateRecoveryPhone(
        'lid',
        '+123456789',
        false,
      );

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.updateRecoveryPhone, {
        loginId: 'lid',
        recoveryPhone: '+123456789',
        verified: false,
      });

      expect(resp).toEqual({
        code: 200,
        data: mockUserResponse,
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('updateUserNames', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockMgmtUserResponse,
        clone: () => ({
          json: () => Promise.resolve(mockMgmtUserResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp: SdkResponse<UserResponse> = await management.user.updateUserNames(
        'lid',
        'given',
        'middle',
        'family',
      );

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.updateName, {
        loginId: 'lid',
        givenName: 'given',
        middleName: 'middle',
        familyName: 'family',
      });

      expect(resp).toEqual({
        code: 200,
        data: mockUserResponse,
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('getCustomAttributes', () => {
    it('should send the correct request and receive correct response', async () => {
      const attributes = [{ name: 'attr1', type: 1 }];
      const mockResponse = { data: attributes };
      const httpResponse = {
        ok: true,
        json: () => mockResponse,
        clone: () => ({
          json: () => Promise.resolve(mockResponse),
        }),
        status: 200,
      };
      mockHttpClient.get.mockResolvedValue(httpResponse);

      const resp = await management.user.getCustomAttributes();

      expect(mockHttpClient.get).toHaveBeenCalledWith(apiPaths.user.getCustomAttributes);

      expect(resp).toEqual({
        code: 200,
        data: attributes,
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('createCustomAttributes', () => {
    it('should send the correct request and receive correct response', async () => {
      const attributes = [{ name: 'attr1', type: 1 }];
      const mockResponse = { data: attributes };
      const httpResponse = {
        ok: true,
        json: () => mockResponse,
        clone: () => ({
          json: () => Promise.resolve(mockResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp = await management.user.createCustomAttributes(attributes);

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.createCustomAttributes, {
        attributes,
      });

      expect(resp).toEqual({
        code: 200,
        data: attributes,
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('deleteCustomAttributes', () => {
    it('should send the correct request and receive correct response', async () => {
      const attributes = [{ name: 'attr1', type: 1 }];
      const mockResponse = { data: attributes };
      const httpResponse = {
        ok: true,
        json: () => mockResponse,
        clone: () => ({
          json: () => Promise.resolve(mockResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp = await management.user.deleteCustomAttributes(['attr1']);

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.deleteCustomAttributes, {
        names: ['attr1'],
      });

      expect(resp).toEqual({
        code: 200,
        data: attributes,
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('getFamilyScopedCustomAttributes', () => {
    it('should send the correct request and receive correct response', async () => {
      const attributes = [{ name: 'attr1', type: 1 }];
      const mockResponse = { data: attributes };
      const httpResponse = {
        ok: true,
        json: () => mockResponse,
        clone: () => ({
          json: () => Promise.resolve(mockResponse),
        }),
        status: 200,
      };
      mockHttpClient.get.mockResolvedValue(httpResponse);

      const resp = await management.user.getFamilyScopedCustomAttributes();

      expect(mockHttpClient.get).toHaveBeenCalledWith(
        apiPaths.user.getFamilyScopedCustomAttributes,
      );

      expect(resp).toEqual({
        code: 200,
        data: attributes,
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('createFamilyScopedCustomAttributes', () => {
    it('should send the correct request and receive correct response', async () => {
      const attributes = [{ name: 'attr1', type: 1 }];
      const mockResponse = { data: attributes };
      const httpResponse = {
        ok: true,
        json: () => mockResponse,
        clone: () => ({
          json: () => Promise.resolve(mockResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp = await management.user.createFamilyScopedCustomAttributes(attributes);

      expect(mockHttpClient.post).toHaveBeenCalledWith(
        apiPaths.user.createFamilyScopedCustomAttributes,
        { attributes },
      );

      expect(resp).toEqual({
        code: 200,
        data: attributes,
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('deleteFamilyScopedCustomAttributes', () => {
    it('should send the correct request and receive correct response', async () => {
      const attributes = [{ name: 'attr1', type: 1 }];
      const mockResponse = { data: attributes };
      const httpResponse = {
        ok: true,
        json: () => mockResponse,
        clone: () => ({
          json: () => Promise.resolve(mockResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp = await management.user.deleteFamilyScopedCustomAttributes(['attr1']);

      expect(mockHttpClient.post).toHaveBeenCalledWith(
        apiPaths.user.deleteFamilyScopedCustomAttributes,
        { names: ['attr1'] },
      );

      expect(resp).toEqual({
        code: 200,
        data: attributes,
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('removePasskey', () => {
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

      const resp = await management.user.removePasskey('some-id', 'cred-id');

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.removePasskey, {
        loginId: 'some-id',
        credentialId: 'cred-id',
      });

      expect(resp).toEqual({
        code: 200,
        data: {},
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('listPasskeys', () => {
    it('should send the correct request and receive correct response', async () => {
      const passkeys = [{ id: 'p1', rpId: 'rp', kind: 'k', displayName: 'dn', createdTime: 12 }];
      const mockResponse = { passkeys };
      const httpResponse = {
        ok: true,
        json: () => mockResponse,
        clone: () => ({
          json: () => Promise.resolve(mockResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp = await management.user.listPasskeys('some-id');

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.listPasskeys, {
        loginId: 'some-id',
      });

      expect(resp).toEqual({
        code: 200,
        data: passkeys,
        ok: true,
        response: httpResponse,
      });
    });
  });

  const mockOkResponse = (mockResponse: object) => {
    const httpResponse = {
      ok: true,
      json: () => mockResponse,
      clone: () => ({
        json: () => Promise.resolve(mockResponse),
      }),
      status: 200,
    };
    mockHttpClient.post.mockResolvedValue(httpResponse);
    return httpResponse;
  };

  describe('listLastTenants', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = mockOkResponse({
        lastTenants: [
          { appId: 'app1', tenantId: 't1', modifiedTime: 1700000000 },
          { appId: 'app2', tenantId: 't2', modifiedTime: '1700000060' },
        ],
      });

      const resp = await management.user.listLastTenants('some-id');

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.listLastTenants, {
        loginId: 'some-id',
      });
      expect(apiPaths.user.listLastTenants).toBe('/v1/mgmt/user/lasttenants/list');
      expect(resp).toEqual({
        code: 200,
        data: [
          { appId: 'app1', tenantId: 't1', modifiedTime: 1700000000 },
          { appId: 'app2', tenantId: 't2', modifiedTime: 1700000060 },
        ],
        ok: true,
        response: httpResponse,
      });
    });

    it('should return an empty array when the user has no values', async () => {
      mockOkResponse({});

      const resp = await management.user.listLastTenants('some-id');

      expect(resp.data).toEqual([]);
    });
  });

  describe('setLastTenant', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = mockOkResponse({});

      const resp = await management.user.setLastTenant('some-id', 'app1', 't1');

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.setLastTenant, {
        loginId: 'some-id',
        appId: 'app1',
        tenantId: 't1',
      });
      expect(apiPaths.user.setLastTenant).toBe('/v1/mgmt/user/lasttenant/set');
      expect(resp).toEqual({
        code: 200,
        data: {},
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('deleteLastTenant', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = mockOkResponse({});

      const resp = await management.user.deleteLastTenant('some-id', 'app1');

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.deleteLastTenant, {
        loginId: 'some-id',
        appId: 'app1',
      });
      expect(apiPaths.user.deleteLastTenant).toBe('/v1/mgmt/user/lasttenant/delete');
      expect(resp).toEqual({
        code: 200,
        data: {},
        ok: true,
        response: httpResponse,
      });
    });

    it('should delete the values for all applications when no app ID is given', async () => {
      mockOkResponse({});

      await management.user.deleteLastTenant('some-id');

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.deleteLastTenant, {
        loginId: 'some-id',
        appId: '',
      });
    });
  });

  describe('listTrustedDevices', () => {
    it('should send the correct request and receive correct response', async () => {
      const devices = [{ id: 'd1', name: 'device', deviceType: 'mobile' }];
      const mockResponse = { devices };
      const httpResponse = {
        ok: true,
        json: () => mockResponse,
        clone: () => ({
          json: () => Promise.resolve(mockResponse),
        }),
        status: 200,
      };
      mockHttpClient.post.mockResolvedValue(httpResponse);

      const resp = await management.user.listTrustedDevices(['some-id-1', 'some-id-2']);

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.listTrustedDevices, {
        identifiers: ['some-id-1', 'some-id-2'],
      });

      expect(resp).toEqual({
        code: 200,
        data: devices,
        ok: true,
        response: httpResponse,
      });
    });
  });

  describe('removeTrustedDevices', () => {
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

      const resp = await management.user.removeTrustedDevices('some-id', ['d1', 'd2']);

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.user.removeTrustedDevices, {
        identifier: 'some-id',
        deviceIds: ['d1', 'd2'],
      });

      expect(resp).toEqual({
        code: 200,
        data: {},
        ok: true,
        response: httpResponse,
      });
    });
  });
});
