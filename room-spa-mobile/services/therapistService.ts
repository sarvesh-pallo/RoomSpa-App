import { EXPO_PUBLIC_API_BASE_URL } from '@env';
import { getAuthToken } from './storageService';
import { apiRequestWithRefresh } from './apiClient';

const API_BASE_URL = EXPO_PUBLIC_API_BASE_URL || 'https://spa.manishdashsharma.site';
console.log('TherapistService API_BASE_URL:', API_BASE_URL);

interface TherapistServicePricing {
  [key: string]: number;
}

interface BankDetails {
  id?: number;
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

interface TherapistProfileResponse {
  user: {
    name: string;
    email: string;
    phone_number: string;
    country_code: string;
    number: string;
    gender: string;
    role: string;
  };
  status: {
    verification_status: boolean;
    consent: boolean;
  };
  pictures: {
    profile_picture: string | null;
    more_pictures: string[];
    certificate: string | null;
    national_id: string | null;
  };
  address: {
    address: string;
    service_radius: string;
    latitude: string;
    longitude: string;
  };
  is_onboarding_required: boolean;
}

interface ServicesResponse {
  services: {
    [key: string]: number;
  };
}

export const updateTherapistServices = async (
  servicesData: { [key: string]: number }
): Promise<ServiceResponse> => {
  try {
    const payload = { services: servicesData };
    const response = await apiRequestWithRefresh(
      `${API_BASE_URL}/therapist/services/`,
      'PUT',
      payload
    );
    return response;
  } catch (error) {
    return { success: false, error: 'Failed to update services' };
  }
};

export const getTherapistServices = async (): Promise<ServiceResponse> => {
  try {
    const response = await apiRequestWithRefresh(
      `${API_BASE_URL}/therapist/services/`,
      'GET'
    );
    return response;
  } catch (error) {
    return { success: false, error: 'Failed to fetch services' };
  }
};

export const updateBankDetails = async (
  bankDetails: BankDetails
): Promise<ServiceResponse> => {
  try {
    const endpoint = bankDetails.id 
      ? `${API_BASE_URL}/therapist/bank-details/${bankDetails.id}/`
      : `${API_BASE_URL}/therapist/bank-details/`;
    const method = bankDetails.id ? 'PUT' : 'POST';
    
    const response = await apiRequestWithRefresh(
      endpoint,
      method,
      bankDetails
    );

    if (response.success) {
      return {
        success: true,
        data: response.data,
      };
    } else {
      return {
        success: false,
        error: response.error || 'Failed to update bank details',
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
    const response = await apiRequestWithRefresh(
      `${API_BASE_URL}/therapist/bank-details/`,
      'GET'
    );

    if (response.success) {
      return {
        success: true,
        data: response.data,
      };
    } else {
      return {
        success: false,
        error: response.error || 'Failed to get bank details',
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
    const response = await apiRequestWithRefresh(
      `${API_BASE_URL}/therapist/location/`,
      'POST',
      locationData
    );

    if (response.success) {
      return {
        success: true,
        data: response.data,
      };
    } else {
      return {
        success: false,
        error: response.error || 'Failed to update location',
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
    const response = await apiRequestWithRefresh(
      `${API_BASE_URL}/therapist/location/`,
      'GET'
    );

    if (response.success) {
      return {
        success: true,
        data: response.data,
      };
    } else {
      return {
        success: false,
        error: response.error || 'Failed to get location data',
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

export const getTherapistProfile = async (): Promise<ServiceResponse> => {
  try {
    const response = await apiRequestWithRefresh(
      `${API_BASE_URL}/user-profile/`,
      'GET'
    );

    if (!response.success) {
      return {
        success: false,
        error: response.error || 'Failed to get therapist profile'
      };
    }


    const profileData = response.data;
    console.log('Profile data received:', JSON.stringify(profileData, null, 2));
      

    const role = profileData?.user?.role || profileData?.role;
    if (!role || role.toLowerCase() !== 'therapist') {
      return {
        success: false,
        error: 'Not a therapist profile'
      };
    }


    const userData = profileData.user || profileData;
    
    return {
      success: true,
      data: {
        user: {
          name: userData.name,
          email: userData.email,
          phone_number: userData.phone_number || userData.phone,
          country_code: userData.country_code,
          number: userData.number,
          gender: userData.gender,
          role: role
        },
        status: profileData.status || {
          verification_status: true,
          consent: true
        },
        pictures: profileData.pictures || {
          profile_picture: null,
          more_pictures: [],
          certificate: null,
          national_id: null
        },
        address: profileData.address,
        is_onboarding_required: profileData.is_onboarding_required === undefined ? false : profileData.is_onboarding_required
      }
    };
  } catch (error) {
    console.error('Error getting therapist profile:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get therapist profile'
    };
  }
};

export const getTherapistProfileData = async (): Promise<ServiceResponse> => {
  try {
    const token = await getAuthToken();
    if (!token) {
      return {
        success: false,
        error: 'No auth token found'
      };
    }

    const response = await fetch(`${API_BASE_URL}/user-profile/`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json'
      }
    });

    const data = await response.json();


    if (!response.ok) {
      if (response.status === 401) {
        const refreshResponse = await apiRequestWithRefresh(
          `${API_BASE_URL}/user-profile/`,
          'GET'
        );
        if (refreshResponse.success) {
          return {
            success: true,
            data: refreshResponse.data
          };
        }
      }
      return {
        success: false,
        error: data.message || 'Failed to get profile data'
      };
    }

    return {
      success: true,
      data: {
        user: {
          name: data.user?.name || data.name,
          email: data.user?.email || data.email,
          phone_number: data.user?.phone_number || data.phone_number,
          country_code: data.user?.country_code || data.country_code,
          number: data.user?.number || data.number,
          gender: data.user?.gender || data.gender,
          role: data.user?.role || data.role
        },
        status: data.status || {
          verification_status: true,
          consent: true
        },
        pictures: data.pictures || {
          profile_picture: null,
          more_pictures: [],
          certificate: null,
          national_id: null
        },
        address: data.address || {
          address: '',
          service_radius: '',
          latitude: '',
          longitude: ''
        },
        is_onboarding_required: data.is_onboarding_required || false
      }
    };
  } catch (error) {
    console.error('Error getting therapist profile:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get therapist profile'
    };
  }
};

export const getTherapistPictures = async () => {
  try {
    const response = await apiRequestWithRefresh(
      `${API_BASE_URL}/api/pictures/`,
      'GET'
    );

    if (!response.success) {
      console.error('Error fetching pictures:', response.error);
      return {
        success: false,
        error: response.error || 'Failed to fetch pictures'
      };
    }

    const pictures = response.data || {};
    return {
      success: true,
      data: {
        profile_picture: pictures.profile_picture || null,
        more_pictures: Array.isArray(pictures.more_pictures) ? pictures.more_pictures : [],
        certificate: pictures.certificate || null,
        national_id: pictures.national_id || null
      }
    };
  } catch (error: any) {
    console.error('Error fetching therapist pictures:', error);
    return {
      success: false,
      error: error.message || 'Failed to fetch pictures'
    };
  }
};