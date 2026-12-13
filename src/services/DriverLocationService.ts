import {BASE_URL} from '../api/apiConfig';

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