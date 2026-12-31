import {DOS_API_BASE_URL as BASE_URL} from '../constants/Api';

const DriverService = {
  async getTrip(mobileNo: string) {
    const response = await fetch(
      `${BASE_URL}/Driver/GetTrip?mobileNo=${mobileNo}`,
    );

    return response.json();
  },
};

export default DriverService;