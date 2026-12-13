import {DosApiClient} from './DosApiClient';

class IndentService {
  static async getList(userId: string) {
  return await DosApiClient.request(
    `MobileIndent/GetList?userId=${encodeURIComponent(userId)}`,
    {
      method: 'GET',
    },
  );
}

  static async create(
    userId: string,
    accountId: string,
    locationId: string,
    roleCode: string,
  ) {
    const url =
      `MobileIndent/CreateIndent?id=0` +
      `&userId=${encodeURIComponent(userId)}` +
      `&accountId=${encodeURIComponent(accountId)}` +
      `&locationId=${encodeURIComponent(locationId)}` +
      `&roleCode=${encodeURIComponent(roleCode)}`;

    return await DosApiClient.request(url, {
      method: 'GET',
    });
  }

  static async save(indent: Record<string, unknown>) {
    return await DosApiClient.request(
      'MobileIndent/SaveIndent',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(indent),
      },
    );
  }
}

export default IndentService;