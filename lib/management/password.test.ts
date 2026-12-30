import { SdkResponse } from '@descope/core-js-sdk';
import withManagement from '.';
import apiPaths from './paths';
import { LoadedPasswordSettings, PasswordSettings } from './types';
import { mockHttpClient, resetMockHttpClient } from './testutils';

const management = withManagement(mockHttpClient);

const mockPasswordSettings: PasswordSettings = {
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
  nonAlphanumeric: true,
};

describe('Management Password', () => {
  afterEach(() => {
    jest.clearAllMocks();
    resetMockHttpClient();
  });

  describe('getSettings', () => {
    it('should send the correct request and receive correct response', async () => {
      const httpResponse = {
        ok: true,
        json: () => mockPasswordSettings,
        clone: () => ({
          json: () => Promise.resolve(mockPasswordSettings),
        }),
        status: 200,
      };
      mockHttpClient.get.mockResolvedValue(httpResponse);

      const resp: SdkResponse<LoadedPasswordSettings> =
        await management.password.getSettings('test');

      expect(mockHttpClient.get).toHaveBeenCalledWith(apiPaths.password.settings, {
        queryParams: { tenantId: 'test' },
      });

      expect(resp).toEqual({
        code: 200,
        data: mockPasswordSettings,
        ok: true,
        response: httpResponse,
      });

      const { nonAlphanumeric }: { nonAlphanumeric: boolean } = resp.data!;
      expect(nonAlphanumeric).toBe(true);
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

      const resp: SdkResponse<never> = await management.password.configureSettings(
        'test',
        mockPasswordSettings,
      );

      expect(mockHttpClient.post).toHaveBeenCalledWith(apiPaths.password.settings, {
        ...mockPasswordSettings,
        tenantId: 'test',
      });

      expect(resp).toEqual({
        code: 200,
        data: undefined,
        ok: true,
        response: httpResponse,
      });
    });

    it('should send the deprecated nonAlphaNumeric under the name the API accepts', async () => {
      mockHttpClient.post.mockResolvedValue({
        ok: true,
        json: () => {},
        clone: () => ({ json: () => Promise.resolve() }),
        status: 200,
      });

      // settings as loaded from the API, changed through the deprecated field
      await management.password.configureSettings('test', {
        ...mockPasswordSettings,
        nonAlphanumeric: false,
        nonAlphaNumeric: true,
      });

      const body = mockHttpClient.post.mock.calls[0][1];
      expect(body).toEqual({ ...mockPasswordSettings, nonAlphanumeric: true, tenantId: 'test' });
      expect(body).not.toHaveProperty('nonAlphaNumeric');
    });
  });
});
