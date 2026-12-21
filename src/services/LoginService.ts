import {DOS_API_ENDPOINTS} from '../constants/Api';
import {
  AuthSession,
  AuthSessionService,
} from './AuthSessionService';


interface LoginResponse {
  success: boolean;
  message: string;

  userId: string;
  fullName: string;
  emailId: string;

  roleCode: string;
  roleText: string;

  accountId: string;

  locationId: string;
  locationName: string;

  userName: string;
  mobileNumber: string;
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
): Promise<any> {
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
    } catch (error) {
  console.error('LOGIN API URL:', DOS_API_ENDPOINTS.membershipLogin);
  console.error('LOGIN NETWORK ERROR:', error);

  throw new LoginError(
    'Unable to reach DOS. Check your internet connection and try again.',
  );
}

    const responseBody: unknown =
  await response.json().catch(() => null);

console.log('================ LOGIN RESPONSE ================');
console.log('STATUS =', response.status);
console.log('RESPONSE =', JSON.stringify(responseBody, null, 2));
console.log('================================================');


    if (!response.ok) {
      throw new LoginError(
        this.getResponseError(responseBody) ??
          'Sign in failed. Check your email and password.',
        response.status,
      );
    }

    const loginResponse =
      this.parseLoginResponse(responseBody);

    
    return loginResponse;
  }

 private parseLoginResponse(
  payload: unknown,
): LoginResponse {

  if (
    typeof payload !== 'object' ||
    payload === null
  ) {
    throw new LoginError(
      'DOS returned an invalid sign-in response.',
    );
  }

  const response = payload as any;

  if (!response.success || !response.user) {
    throw new LoginError(
      response.message || 'Login failed.',
    );
  }

  const user = response.user;

  return {
    success: response.success,
    message: response.message,

    userId: user.UserId,
    fullName: user.FullName,
    emailId: user.EmailId,

    roleCode: user.RoleCode,
    roleText: user.RoleText,

    accountId: user.AccountId,

    locationId: user.LocationId,
    locationName: user.LocationName,

    userName: user.UserName,
    mobileNumber: user.MobileNumber,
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
