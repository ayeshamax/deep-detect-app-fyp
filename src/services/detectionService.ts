import { API_CONFIG } from '../constants/api';
import { PredictionResponse, ApiResponse } from '../types';

export class DetectionService {
  static async predictImage(imageUri: string): Promise<PredictionResponse> {
    try {
      console.log('=== predictImage called ===');
      console.log('URL:', `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.PREDICT}`);
      console.log('Image URI:', imageUri);

      const formData = new FormData();
      formData.append('file', {
        uri: imageUri,
        type: 'image/jpeg',
        name: 'image.jpg',
      } as any);

      const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.PREDICT}`, {
        method: 'POST',
        body: formData,
      });

      console.log('Response status:', response.status);

      const result: ApiResponse<PredictionResponse> = await response.json();

      console.log('Response body:', JSON.stringify(result));

      if (result.success && result.data) {
        return result.data;
      }

      if (!response.ok) {
        throw new Error(result.error || `HTTP error! status: ${response.status}`);
      }

      throw new Error(result.error || 'Prediction failed');
    } catch (error: any) {
      console.log('=== Fetch error ===', error);
      throw new Error(`Detection failed: ${error.message}`);
    }
  }

  static async predictVideo(videoUri: string): Promise<PredictionResponse> {
    try {
      console.log('=== predictVideo called ===');
      console.log('URL:', `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.PREDICT}`);
      console.log('Video URI:', videoUri);

      const formData = new FormData();
      formData.append('file', {
        uri: videoUri,
        type: 'video/mp4',
        name: 'video.mp4',
      } as any);

      const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.PREDICT}`, {
        method: 'POST',
        body: formData,
      });

      console.log('Response status:', response.status);

      const result: ApiResponse<PredictionResponse> = await response.json();

      console.log('Response body:', JSON.stringify(result));

      if (result.success && result.data) {
        return result.data;
      }

      if (!response.ok) {
        throw new Error(result.error || `HTTP error! status: ${response.status}`);
      }

      throw new Error(result.error || 'Prediction failed');
    } catch (error: any) {
      console.log('=== Fetch error ===', error);
      throw new Error(`Detection failed: ${error.message}`);
    }
  }

  static async checkHealth(): Promise<boolean> {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.HEALTH}`, {
        method: 'GET',
      });
      return response.ok;
    } catch (error) {
      return false;
    }
  }
}