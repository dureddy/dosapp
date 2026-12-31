import {DOS_API_BASE_URL as BASE_URL} from '../constants/Api';

class OperationsService {
  static async getTruckList(action: string) {
    const response = await fetch(
      `${BASE_URL}/JobTransListOpsMobile?action=${action}`,
    );

    return response.json();
  }
}

export default OperationsService;
