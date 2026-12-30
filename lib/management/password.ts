import { SdkResponse, transformResponse, HttpClient } from '@descope/core-js-sdk';
import apiPaths from './paths';
import { LoadedPasswordSettings, PasswordSettings } from './types';

const withPassword = (httpClient: HttpClient) => ({
  getSettings: (tenantId: string): Promise<SdkResponse<LoadedPasswordSettings>> =>
    transformResponse<LoadedPasswordSettings, LoadedPasswordSettings>(
      httpClient.get(apiPaths.password.settings, {
        queryParams: { tenantId },
      }),
      (data) => data,
    ),
  configureSettings: (
    tenantId: string,
    settings: PasswordSettings,
  ): Promise<SdkResponse<never>> => {
    const { nonAlphaNumeric, ...rest } = settings;
    return transformResponse(
      httpClient.post(apiPaths.password.settings, {
        ...rest,
        nonAlphanumeric: nonAlphaNumeric ?? settings.nonAlphanumeric,
        tenantId,
      }),
    );
  },
});

export default withPassword;
