import {DOS_API_ENDPOINTS} from '../constants/Api';
import {
  AuthSession,
  AuthSessionService,
} from './AuthSessionService';

interface LoginResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
}

export class LoginError extends Error {
  readonly statusCode: number | null;

  constructor(
    message: string,
    statusCode: number | null = null,
  ) {
    super(message);
    this.name = 'LoginError';
    this.statusCode = statusCode;
  }
}

class LoginServiceClass {
  async login(
    email: string,
    password: string,
    rememberMe: boolean,
  ): Promise<void> {
    let response: Response;

    try {
      response = await fetch(
        DOS_API_ENDPOINTS.membershipLogin,
        {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            Emailid: email.trim(),
            password,
          }),
        },
      );
    } catch {
      throw new LoginError(
        'Unable to reach DOS. Check your internet connection and try again.',
      );
    }

    const responseBody: unknown =
      await response.json().catch(() => null);

    if (!response.ok) {
      throw new LoginError(
        this.getResponseError(responseBody) ??
          'Sign in failed. Check your email and password.',
        response.status,
      );
    }

    const loginResponse =
      this.parseLoginResponse(responseBody);

    const session: AuthSession = {
      accessToken: loginResponse.access_token,
      tokenType: loginResponse.token_type,
      expiresAt: new Date(
        Date.now() + loginResponse.expires_in * 1000,
      ).toISOString(),
    };

    await AuthSessionService.saveSession(
      email.trim(),
      session,
      rememberMe,
    );
  }

  private parseLoginResponse(
    payload: unknown,
  ): LoginResponse {
    if (
      typeof payload !== 'object' ||
      payload === null ||
      !('access_token' in payload) ||
      typeof payload.access_token !== 'string' ||
      payload.access_token.length === 0 ||
      !('token_type' in payload) ||
      typeof payload.token_type !== 'string' ||
      payload.token_type.length === 0 ||
      !('expires_in' in payload) ||
      typeof payload.expires_in !== 'number' ||
      !Number.isFinite(payload.expires_in) ||
      payload.expires_in <= 0
    ) {
      throw new LoginError(
        'DOS returned an invalid sign-in response. Please try again later.',
      );
    }

    return {
      access_token: payload.access_token,
      token_type: payload.token_type,
      expires_in: payload.expires_in,
    };
  }

  private getResponseError(
    payload: unknown,
  ): string | null {
    if (typeof payload !== 'object' || payload === null) {
      return null;
    }

    if ('Message' in payload && typeof payload.Message === 'string') {
      return payload.Message;
    }

    if ('message' in payload && typeof payload.message === 'string') {
      return payload.message;
    }

    if (
      'error_description' in payload &&
      typeof payload.error_description === 'string'
    ) {
      return payload.error_description;
    }

    return null;
  }
}

export const LoginService = new LoginServiceClass();
