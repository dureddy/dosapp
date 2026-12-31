import {DosApiClient} from './DosApiClient';

export interface PackagingItem {
  ID: string;
  ItemDescription: string;
}

interface PackagingListResponse {
  Success: boolean;
  PackagingList: PackagingItem[];
}

class JobDispatchLoadingServiceClass {
  async getPackagingList(
    id: number,
    userId: string,
    locationId: string,
  ): Promise<PackagingItem[]> {
    const query =
      `id=${encodeURIComponent(String(id))}` +
      `&userId=${encodeURIComponent(userId)}` +
      `&locationId=${encodeURIComponent(locationId)}`;

    const response =
      await DosApiClient.request<PackagingListResponse>(
        `JobDispatchLoading/GetList?${query}`,
        {method: 'GET'},
      );

    if (!response.Success) {
      throw new Error('Failed to retrieve packaging list.');
    }

    return response.PackagingList ?? [];
  }

  // Search stillages using Select Pack textbox
  async searchPackaging(
    search: string,
    userId: string,
    locationId: string,
  ): Promise<PackagingItem[]> {
    const query =
      `search=${encodeURIComponent(search)}` +
      `&userId=${encodeURIComponent(userId)}` +
      `&locationId=${encodeURIComponent(locationId)}`;

    const response =
      await DosApiClient.request<PackagingListResponse>(
        `JobDispatchLoading/SearchPackaging?${query}`,
        {method: 'GET'},
      );

    if (!response.Success) {
      throw new Error('Failed to search packaging.');
    }

    return response.PackagingList ?? [];
  }
}

export const JobDispatchLoadingService =
  new JobDispatchLoadingServiceClass();