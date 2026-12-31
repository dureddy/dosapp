import axios from 'axios';
import {DOS_API_BASE_URL as BASE_URL} from '../constants/Api';


class VehicleLoadingService {
  static async getJobs(userId: string) {
    const response = await fetch(
      `${BASE_URL}/VehicleLoadingImages/GetList?userId=${userId}`,
    );

    return response.json();
  }

  static async uploadImage(
    fileUri: string,
    fileName: string,
    userId: string,
    totalFiles: number,
    fileNumber: number,
    event: string,
    jobId: number,
    latitude: string,
    longitude: string,
  ): Promise<boolean> {
    try {
      const uploadUrl = `${BASE_URL}/VehicleLoadingImages/UploadPhoto`;
      const formData = new FormData();
      const loadUnload = event === 'Loading' ? 'L' : 'U';

      formData.append('ID', jobId.toString());
      formData.append('SubId', fileNumber.toString());
      formData.append('LoadUnload', loadUnload);
      formData.append('LatLog', `${latitude},${longitude}`);
      formData.append('UpdatedBy', userId);
      formData.append('file', {
        uri: fileUri,
        name: fileName,
        type: 'image/jpeg',
      } as any);

      console.log('File URI:', fileUri);
      console.log('File Name:', fileName);
      console.log('UserId:', userId);
      console.log('TotalFiles:', totalFiles);
      console.log('FileNumber:', fileNumber);
      console.log('Upload URL:', uploadUrl);

      const response = await axios.post(uploadUrl, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: progressEvent => {
          const loaded = progressEvent.loaded || 0;
          const total = progressEvent.total || 1;
          const percentage = Math.round((loaded * 100) / total);

          console.log('Progress =', percentage + '%');
        },
      });

      console.log(
        'Full Upload Response:',
        JSON.stringify(response.data, null, 2),
      );
      console.log('Response Headers:', response.headers);
      console.log('Status:', response.status);

      return response.data?.success === true;
    } catch (error: any) {
      console.log(
        'Upload Error:',
        error?.response?.data || error.message,
      );
      return false;
    }
  }
}

export default VehicleLoadingService;
