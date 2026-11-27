export const DOS_API_BASE_URL =
  'https://dosin.apllogistics.com/api/';

export const DOS_API_KEY_HEADER = 'DOSApiKey';

export const DOS_API_ENDPOINTS = {
  appVersion: `${DOS_API_BASE_URL}app-version`,
  membershipLogin: `${DOS_API_BASE_URL}membership/login`,
} as const;

export function createDosApiHeaders(
  apiKey?: string,
): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
  };

  if (apiKey) {
    headers[DOS_API_KEY_HEADER] = apiKey;
  }

  return headers;
}
