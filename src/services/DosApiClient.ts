import {
  createDosApiHeaders,
  DOS_API_BASE_URL,
} from '../constants/Api';
import {AuthSessionService} from './AuthSessionService';

export class DosApiError extends Error {
  readonly statusCode: number;

  constructor(statusCode: number) {
    super(`DOS API request failed with status ${statusCode}.`);
    this.name = 'DosApiError';
    this.statusCode = statusCode;
  }
}

class DosApiClientClass {
  async request<T>(
    path: string,
    options: Omit<RequestInit, 'headers'> & {
      headers?: Record<string, string>;
    } = {},
  ): Promise<T> {
    const session =
      await AuthSessionService.getValidSession();

    if (!session) {
      throw new Error(
        'The authentication session is missing or expired.',
      );
    }

    const normalizedPath = path.replace(/^\/+/, '');
    const response = await fetch(
      `${DOS_API_BASE_URL}${normalizedPath}`,
      {
        ...options,
        headers: {
          ...createDosApiHeaders(),
          ...options.headers,
          Authorization: `${session.tokenType} ${session.accessToken}`,
        },
      },
    );

    if (!response.ok) {
      throw new DosApiError(response.status);
    }

    return (await response.json()) as T;
  }
}

export const DosApiClient =
  new DosApiClientClass();
