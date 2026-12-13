import {BASE_URL} from '../api/apiConfig';

class OperationsService {
  static async getTruckList(action: string) {
    const response = await fetch(
      `${BASE_URL}/JobTransListOpsMobile?action=${action}`,
    );

    return response.json();
  }
}

export default OperationsService;
