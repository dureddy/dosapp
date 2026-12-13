import {BASE_URL} from '../api/apiConfig';

const DriverService = {
  async getTrip(mobileNo: string) {
    const response = await fetch(
      `${BASE_URL}/Driver/GetTrip?mobileNo=${mobileNo}`,
    );

    return response.json();
  },
};

export default DriverService;