import { EXPO_PUBLIC_API_BASE_URL } from '@env';
import { apiRequestWithRefresh } from './apiClient';
import { getAuthToken } from './storageService';

const API_BASE_URL = EXPO_PUBLIC_API_BASE_URL || 'https://spa.manishdashsharma.site';
console.log('BookingService API_BASE_URL:', API_BASE_URL);

export interface BookingRequest {
  id: number;
  services: { [key: string]: number };
  timeslot_from: string;
  timeslot_to: string;
  latitude: number;
  longitude: number;
  distance: number;
}

export interface BookingResponse {
  id: number;
  status: string;
  therapist: {
    id: number;
    name: string;
    contact?: string;
  };
  created_at: string;
  services: { [key: string]: number };
  timeslot_from: string;
  timeslot_to: string;
}

export const sendBookingRequest = async (bookingRequest: BookingRequest): Promise<{
  success: boolean;
  data?: BookingResponse;
  error?: string;
}> => {
  try {
    const token = await getAuthToken();
    if (!token) {
      return {
        success: false,
        error: 'No authentication token found. Please log in.'
      };
    }

    const response = await apiRequestWithRefresh(
      `${API_BASE_URL}/booking/send-booking-request/`,
      'POST',
      bookingRequest,
      token
    );    if (!response.success) {
      console.error('Failed to send booking request:', response.error);
      return {
        success: false,
        error: response.error || 'Failed to send booking request'
      };
    }
      const responseData = response.data as any;

      if (responseData && responseData.status === "sent") {
      return {
        success: true,
        data: {
          id: Date.now(),
          status: "sent",
          therapist: {
            id: bookingRequest.id,
            name: 'Therapist'
          },
          created_at: new Date().toISOString(),
          services: bookingRequest.services,
          timeslot_from: bookingRequest.timeslot_from,
          timeslot_to: bookingRequest.timeslot_to
        }
      };
    }
    const bookingResponse: BookingResponse = {
      id: responseData.id,
      status: responseData.status || 'pending',
      therapist: {
        id: responseData.therapist?.id || bookingRequest.id,
        name: responseData.therapist?.name || 'Therapist'
      },
      created_at: responseData.created_at || new Date().toISOString(),
      services: responseData.services || bookingRequest.services,
      timeslot_from: responseData.timeslot_from || bookingRequest.timeslot_from,
      timeslot_to: responseData.timeslot_to || bookingRequest.timeslot_to
    };
    
    return {
      success: true,
      data: bookingResponse
    };
  } catch (error) {
    console.error('Error sending booking request:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
};

interface BookingStatusResponse {
  id: number;
  status: string;
}

export const getBookingStatus = async (bookingId: number): Promise<{
  success: boolean;
  data?: BookingStatusResponse;
  error?: string;
}> => {
  try {
    const token = await getAuthToken();
    if (!token) {
      return {
        success: false,
        error: 'No authentication token found. Please log in.'
      };
    }

    const response = await apiRequestWithRefresh(
      `${API_BASE_URL}/booking/status/${bookingId}/`,
      'GET',
      undefined,
      token
    );    if (!response.success) {
      console.error('Failed to get booking status:', response.error);
      return {
        success: false,
        error: response.error || 'Failed to get booking status'
      };
    }
    
    const responseData = response.data as any;
    if (!responseData || typeof responseData.id !== 'number') {
      return {
        success: false,
        error: 'Invalid booking status response data'
      };
    }
    
    return {
      success: true,
      data: {
        id: responseData.id,
        status: responseData.status || 'pending'
      } as BookingStatusResponse
    };
  } catch (error) {
    console.error('Error getting booking status:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
};

export const cancelBooking = async (bookingId: number, reason: string): Promise<{
  success: boolean;
  error?: string;
}> => {
  try {
    const token = await getAuthToken();
    if (!token) {
      return {
        success: false,
        error: 'No authentication token found. Please log in.'
      };
    }

    const response = await apiRequestWithRefresh(
      `${API_BASE_URL}/booking/cancel/${bookingId}/`,
      'POST',
      { reason },
      token
    );

    if (!response.success) {
      console.error('Failed to cancel booking:', response.error);
      return {
        success: false,
        error: response.error || 'Failed to cancel booking'
      };
    }

    return {
      success: true
    };
  } catch (error) {
    console.error('Error cancelling booking:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
};

interface PendingRequest {
  id: string;
  customer_id: string;
  therapist_id: string;
  status: string;
  customer_name: string;
  services: string;
  timeslot_from: string;
  timeslot_to: string;
  latitude: string;
  longitude: string;
  distance: string;
  created_at: string;
}

export const getPendingRequests = async (): Promise<{
  success: boolean;
  data?: PendingRequest[];
  error?: string;
}> => {
  try {
    const token = await getAuthToken();
    if (!token) {
      return {
        success: false,
        error: 'No authentication token found'
      };
    }

    const response = await apiRequestWithRefresh(
      `${API_BASE_URL}/booking/pending-requests`,
      'GET',
      undefined,
      token
    );    if (response.success && Array.isArray(response.data)) {

      return {
        success: true,
        data: response.data as PendingRequest[]
      };
    }

    return {
      success: false,
      error: response.error || 'Failed to fetch pending requests'
    };
  } catch (error) {
    console.error('Error fetching pending requests:', error);
    return {
      success: false,
      error: 'Failed to fetch pending requests'
    };
  }
};

export interface BookingResponseRequest {
  customer_id: number;
  action: 'accept' | 'reject';
  timeslot_from: string;
  timeslot_to: string;
  services: { [key: string]: number };
  latitude: number;
  longitude: number;
  distance: number;
}

export const respondToBookingRequest = async (request: BookingResponseRequest): Promise<{
  success: boolean;
  error?: string;
}> => {
  try {
    const token = await getAuthToken();
    if (!token) {
      return {
        success: false,
        error: 'No authentication token found. Please log in.'
      };
    }

    const response = await apiRequestWithRefresh(
      `${API_BASE_URL}/booking/respond-to-booking-request/`,
      'POST',
      request,
      token
    );

    if (!response.success) {
      console.error('Failed to respond to booking request:', response.error);
      return {
        success: false,
        error: response.error || `Failed to ${request.action} booking request`
      };
    }

    return {
      success: true
    };
  } catch (error) {
    console.error('Error responding to booking request:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
};
