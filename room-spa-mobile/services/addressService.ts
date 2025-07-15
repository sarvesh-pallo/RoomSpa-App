import { EXPO_PUBLIC_API_BASE_URL } from "@env";
import { getAuthToken } from './storageService';

const API_BASE_URL = EXPO_PUBLIC_API_BASE_URL || 'https://spa.manishdashsharma.site';
console.log('AddressService API_BASE_URL:', API_BASE_URL);

export interface Address {
  id: number;
  name: string;
  address: string;
  latitude: string;
  longitude: string;
}

export const getCustomerAddresses = async (): Promise<Address[]> => {
  try {    const token = await getAuthToken();
    if (!token) {
      throw new Error('No authentication token found');
    }

    const response = await fetch(`${API_BASE_URL}/customer/address/`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(errorData?.message || 'Failed to fetch addresses');
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching addresses:', error);
    throw error;
  }
};
