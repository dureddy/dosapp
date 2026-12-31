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
    

    const normalizedPath = path.replace(/^\/+/, '');
const normalizedBaseUrl = DOS_API_BASE_URL.replace(/\/+$/, '');

const url = `${normalizedBaseUrl}/${normalizedPath}`;

console.log('DOS API REQUEST URL =', url);

const response = await fetch(url,

      {
        ...options,
        headers: {
          ...createDosApiHeaders(),
          ...options.headers,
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
