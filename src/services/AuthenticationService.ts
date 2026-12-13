import {BASE_URL} from '../api/apiConfig';

class AuthenticationService {
  static async login(email: string, password: string) {
    const response = await fetch(`${BASE_URL}/membership/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        EmailId: email,
        Password: password,
      }),
    });

    return {
      ok: response.ok,
      status: response.status,
      contentType: response.headers.get('content-type'),
      text: await response.text(),
    };
  }
}

export default AuthenticationService;
