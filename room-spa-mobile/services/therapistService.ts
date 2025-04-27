import { API_BASE_URL } from '@env';
import { getAuthToken } from './storageService';

interface TherapistServicePricing {
  [key: string]: number;
}

interface BankDetails {
  bank_name: string;
  account_number: string;
  swift_code: string;
}

interface LocationData {
  address: string;
  service_radius: string;
  latitude: string;
  longitude: string;
}

interface ServiceResponse {
  success: boolean;
  data?: any;
  error?: string;
}



export const updateTherapistServices = async (
  services: TherapistServicePricing
): Promise<ServiceResponse> => {
  try {
    const token = await getAuthToken();
    
    if (!token) {
      return {
        success: false,
        error: 'Authentication token not found. Please login again.'
      };
    }


    const response = await fetch(`${API_BASE_URL}/therapist/services/`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        services: services
      }),
    });


    const responseData = await response.json();

    if (response.ok) {
      return {
        success: true,
        data: responseData,
      };
    } else {
      return {
        success: false,
        error: responseData.message || `Update failed with status: ${response.status}`,
      };
    }
  } catch (error) {
    console.error('Error updating services:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to update services',
    };
  }
};



export const getTherapistServices = async (): Promise<ServiceResponse> => {
  try {
    const token = await getAuthToken();
    
    if (!token) {
      return {
        success: false,
        error: 'Authentication token not found. Please login again.'
      };
    }


    const response = await fetch(`${API_BASE_URL}/therapist/services/`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });


    const responseData = await response.json();

    if (response.ok) {
      return {
        success: true,
        data: responseData,
      };
    } else {
      return {
        success: false,
        error: responseData.message || `Request failed with status: ${response.status}`,
      };
    }
  } catch (error) {
    console.error('Error getting services:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get services',
    };
  }
};



export const updateBankDetails = async (
  bankDetails: BankDetails
): Promise<ServiceResponse> => {
  try {
    const token = await getAuthToken();
    
    if (!token) {
      return {
        success: false,
        error: 'Authentication token not found. Please login again.'
      };
    }


    const response = await fetch(`${API_BASE_URL}/therapist/bank-details/`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(bankDetails),
    });


    const responseData = await response.json();

    if (response.ok) {
      return {
        success: true,
        data: responseData,
      };
    } else {
      return {
        success: false,
        error: responseData.message || `Update failed with status: ${response.status}`,
      };
    }
  } catch (error) {
    console.error('Error updating bank details:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to update bank details',
    };
  }
};



export const getBankDetails = async (): Promise<ServiceResponse> => {
  try {
    const token = await getAuthToken();
    
    if (!token) {
      return {
        success: false,
        error: 'Authentication token not found. Please login again.'
      };
    }


    const response = await fetch(`${API_BASE_URL}/therapist/bank-details/`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });


    const responseData = await response.json();

    if (response.ok) {
      return {
        success: true,
        data: responseData,
      };
    } else {
      return {
        success: false,
        error: responseData.message || `Request failed with status: ${response.status}`,
      };
    }
  } catch (error) {
    console.error('Error getting bank details:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get bank details',
    };
  }
};


export const updateTherapistLocation = async (
  locationData: LocationData
): Promise<ServiceResponse> => {
  try {
    const token = await getAuthToken();
    
    if (!token) {
      return {
        success: false,
        error: 'Authentication token not found. Please login again.'
      };
    }


    const response = await fetch(`${API_BASE_URL}/therapist/location/`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(locationData),
    });


    const responseData = await response.json();

    if (response.ok) {
      return {
        success: true,
        data: responseData,
      };
    } else {
      return {
        success: false,
        error: responseData.message || `Update failed with status: ${response.status}`,
      };
    }
  } catch (error) {
    console.error('Error updating location:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to update location',
    };
  }
};



export const getTherapistLocation = async (): Promise<ServiceResponse> => {
  try {
    const token = await getAuthToken();
    
    if (!token) {
      return {
        success: false,
        error: 'Authentication token not found. Please login again.'
      };
    }


    const response = await fetch(`${API_BASE_URL}/therapist/location/`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });


    const responseData = await response.json();

    if (response.ok) {
      return {
        success: true,
        data: responseData,
      };
    } else {
      return {
        success: false,
        error: responseData.message || `Request failed with status: ${response.status}`,
      };
    }
  } catch (error) {
    console.error('Error getting location:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get location data',
    };
  }
};