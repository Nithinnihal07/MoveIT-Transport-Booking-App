
import axios from 'axios';
import axiosInstance from '../api/axiosInstance';
import type { AddressResult } from '../types/location';

export const searchLocations = async (
  query: string,
  signal?: AbortSignal
): Promise<AddressResult[]> => {
  try {
    const response = await axiosInstance.get<AddressResult[]>(
      'https://nominatim.openstreetmap.org/search',
      {
        params: {
          q: query,
          format: 'json',
          countrycodes: 'in',
          limit: 5,
          addressdetails: 1,
        },
        headers: {
          'User-Agent': 'MoveIT/1.0',
        },
        signal,
      }
    );

    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.log('API ERROR MESSAGE:', error.message);
      console.log('API ERROR CODE:', error.code);
      console.log('API RESPONSE:', error.response?.data);
      console.log('API STATUS:', error.response?.status);
    } else {
      console.log('UNKNOWN ERROR:', error);
    }

    throw error;
  }
};
