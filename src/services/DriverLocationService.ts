import {DOS_API_BASE_URL as BASE_URL} from '../constants/Api';

const DriverLocationService = {

  async updateLocation(data: any) {
    const response = await fetch(
      `${BASE_URL}/Driver/UpdateLocation`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      },
    );

    return response.json();
  },
};

export default DriverLocationService;