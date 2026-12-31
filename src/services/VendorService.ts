import {DOS_API_BASE_URL as BASE_URL} from '../constants/Api';

class VendorService {
  

static async getVendorJobs(userId: string, locationId: string) {
  try {
    const url =
      `${BASE_URL}/VendorJobTransportation/List` +
      `?userId=${encodeURIComponent(userId)}` +
      `&locationId=${encodeURIComponent(locationId)}`;

    console.log('Vendor Jobs URL:', url);
    console.log('Sending UserId:', userId);
    console.log('Sending LocationId:', locationId);

    const response = await fetch(url);

    console.log('API Status:', response.status);

    const responseText = await response.text();

    console.log('API Raw Response:', responseText);

    if (!response.ok) {
      throw new Error(`API failed: ${response.status} ${responseText}`);
    }

    const data = JSON.parse(responseText);

    console.log('========== VENDOR API ==========');
console.log('URL = ', url);
console.log('USERID = ', userId);
console.log('LOCATIONID = ', locationId);
console.log('STATUS = ', response.status);
console.log('RAW RESPONSE = ');
console.log(responseText);
console.log('================================');

    return data;
  } catch (error) {
    console.log('Vendor Jobs API Error:', error);
    throw error;
  }
}

  static async getJobDetails(
    id: number,
    userId: string,
    locationId: string,
  ) {
    const response = await fetch(
      `${BASE_URL}/VendorJobTransportation/GetJobDetails?id=${id}&userId=${userId}&locationId=${locationId}`,
    );

    return await response.json();
  }

  static async updateVehicle(data: any) {
    const response = await fetch(
      `${BASE_URL}/VendorJobTransportation/UpdateVehicleDetails`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      },
    );

    return await response.json();
  }
}

export default VendorService;