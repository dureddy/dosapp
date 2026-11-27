import * as Keychain from 'react-native-keychain';

import {StorageKeys} from '../constants/StorageKeys';

export interface AuthSession {
  accessToken: string;
  tokenType: string;
  expiresAt: string;
}

class AuthSessionServiceClass {
  private currentSession: AuthSession | null = null;

  async getValidSession(): Promise<AuthSession | null> {
    if (this.isSessionValid(this.currentSession)) {
      return this.currentSession;
    }

    this.currentSession = null;

    const credentials =
      await Keychain.getGenericPassword({
        service: StorageKeys.authenticationSession,
      });

    if (!credentials) {
      return null;
    }

    const session = JSON.parse(
      credentials.password,
    ) as Partial<AuthSession>;

    if (
      typeof session.accessToken !== 'string' ||
      session.accessToken.length === 0 ||
      typeof session.tokenType !== 'string' ||
      typeof session.expiresAt !== 'string'
    ) {
      return null;
    }

    const validatedSession: AuthSession = {
      accessToken: session.accessToken,
      tokenType: session.tokenType,
      expiresAt: session.expiresAt,
    };

    if (!this.isSessionValid(validatedSession)) {
      return null;
    }

    this.currentSession = validatedSession;
    return validatedSession;
  }

  async saveSession(
    userId: string,
    session: AuthSession,
    rememberMe: boolean,
  ): Promise<void> {
    if (rememberMe) {
      const saved =
        await Keychain.setGenericPassword(
          userId,
          JSON.stringify(session),
          {
            service:
              StorageKeys.authenticationSession,
          },
        );

      if (!saved) {
        throw new Error(
          'Unable to save the authentication session securely.',
        );
      }
    } else {
      await this.clearStoredSession();
    }

    this.currentSession = session;
  }

  async getAccessToken(): Promise<string> {
    const session = await this.getValidSession();

    if (!session) {
      throw new Error(
        'The authentication session is missing or expired.',
      );
    }

    return session.accessToken;
  }

  async clearSession(): Promise<void> {
    this.currentSession = null;
    await this.clearStoredSession();
  }

  private async clearStoredSession(): Promise<void> {
    await Keychain.resetGenericPassword({
      service: StorageKeys.authenticationSession,
    });
  }

  private isSessionValid(
    session: AuthSession | null,
  ): session is AuthSession {
    if (!session) {
      return false;
    }

    const expirationTime = Date.parse(
      session.expiresAt,
    );

    return (
      Number.isFinite(expirationTime) &&
      expirationTime > Date.now()
    );
  }
}

export const AuthSessionService =
  new AuthSessionServiceClass();
