import { EXPO_PUBLIC_API_BASE_URL } from '@env';
import { apiRequestWithRefresh } from './apiClient';
import { getAuthToken } from './storageService';

const API_BASE_URL = EXPO_PUBLIC_API_BASE_URL || 'https://spa.manishdashsharma.site';

// Interfaces based on API documentation
export interface TherapistSearchParams {
  latitude: number;
  longitude: number;
  services: string; // comma-separated services like "foot,oil"
  radius: number;
  time_slot_from?: string;
  time_slot_to?: string;
}

export interface TherapistSearchResult {
  id: number;
  name: string;
  email: string;
  address: {
    address: string;
    coordinates: {
      latitude: number;
      longitude: number;
    };
  };
  distance: number;
  services: { [key: string]: number };
}

export interface FCMTokenRequest {
  token: string;
}

export interface BookingRequestData {
  id: number; // therapist ID
  services: { [key: string]: number };
  timeslot_from: string;
  timeslot_to: string;
  latitude: number;
  longitude: number;
  distance: number;
}

export interface BookingRequestResponse {
  status: string;
  pending_booking_id?: string;
  booking_id?: string;
}

export interface BookingResponseRequest {
  id: string; // pending booking ID
  action: 'accept' | 'reject';
}

export interface BookingResponseResult {
  accepted: boolean;
  message: string;
  booking_id?: string;
}

export interface BookingUpdateRequest {
  status: 'started' | 'completed' | 'cancelled';
  cancellation_reason?: string;
}

// 1. Search Therapists
export const searchTherapists = async (params: TherapistSearchParams): Promise<{
  success: boolean;
  data?: TherapistSearchResult[];
  error?: string;
}> => {
  try {
    const token = await getAuthToken();
    if (!token) {
      return { success: false, error: 'No authentication token found' };
    }

    const queryParams = new URLSearchParams({
      latitude: params.latitude.toString(),
      longitude: params.longitude.toString(),
      services: params.services,
      radius: params.radius.toString(),
      ...(params.time_slot_from && { time_slot_from: params.time_slot_from }),
      ...(params.time_slot_to && { time_slot_to: params.time_slot_to })
    });

    const response = await apiRequestWithRefresh(
      `${API_BASE_URL}/booking/search-therapists/?${queryParams}`,
      'GET',
      null,
      token
    );

    if (response.success && response.data) {
      return { success: true, data: response.data as TherapistSearchResult[] };
    } else {
      return { success: false, error: response.error || 'Failed to search therapists' };
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
};

// 2. Register FCM Token
export const registerFCMToken = async (fcmToken: string): Promise<{
  success: boolean;
  error?: string;
}> => {
  try {
    const token = await getAuthToken();
    if (!token) {
      return { success: false, error: 'No authentication token found' };
    }

    const response = await apiRequestWithRefresh(
      `${API_BASE_URL}/booking/register-fcm-token/`,
      'POST',
      { token: fcmToken },
      token
    );

    if (response.success) {
      return { success: true };
    } else {
      return { success: false, error: response.error || 'Failed to register FCM token' };
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
};

// 3. Send Booking Request
export const sendBookingRequest = async (bookingData: BookingRequestData): Promise<{
  success: boolean;
  data?: BookingRequestResponse;
  error?: string;
}> => {
  try {
    const token = await getAuthToken();
    if (!token) {
      return { success: false, error: 'No authentication token found' };
    }

    const response = await apiRequestWithRefresh(
      `${API_BASE_URL}/booking/send-booking-request/`,
      'POST',
      bookingData,
      token
    );

    if (response.success && response.data) {
      return { success: true, data: response.data as BookingRequestResponse };
    } else {
      return { success: false, error: response.error || 'Failed to send booking request' };
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
};

// 4. Therapist Respond to Booking
export const respondToBookingRequest = async (responseData: BookingResponseRequest): Promise<{
  success: boolean;
  data?: BookingResponseResult;
  error?: string;
}> => {
  try {
    const token = await getAuthToken();
    if (!token) {
      return { success: false, error: 'No authentication token found' };
    }

    const response = await apiRequestWithRefresh(
      `${API_BASE_URL}/booking/respond-to-booking-request/`,
      'POST',
      responseData,
      token
    );

    if (response.success && response.data) {
      return { success: true, data: response.data as BookingResponseResult };
    } else {
      return { success: false, error: response.error || 'Failed to respond to booking request' };
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
};

// 5. List Bookings
export const listBookings = async (): Promise<{
  success: boolean;
  data?: any[];
  error?: string;
}> => {
  try {
    const token = await getAuthToken();
    if (!token) {
      return { success: false, error: 'No authentication token found' };
    }

    const response = await apiRequestWithRefresh(
      `${API_BASE_URL}/booking/bookings`,
      'GET',
      null,
      token
    );

    if (response.success && response.data) {
      return { success: true, data: response.data as any[] };
    } else {
      return { success: false, error: response.error || 'Failed to list bookings' };
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
};

// 6. Update Booking Status
export const updateBookingStatus = async (bookingId: string, updateData: BookingUpdateRequest): Promise<{
  success: boolean;
  data?: any;
  error?: string;
}> => {
  try {
    const token = await getAuthToken();
    if (!token) {
      return { success: false, error: 'No authentication token found' };
    }

    const response = await apiRequestWithRefresh(
      `${API_BASE_URL}/booking/bookings/${bookingId}/update-status/`,
      'PATCH',
      updateData,
      token
    );

    if (response.success) {
      return { success: true, data: response.data };
    } else {
      return { success: false, error: response.error || 'Failed to update booking status' };
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
};

// 7. Fetch Pending Requests
export const fetchPendingRequests = async (status?: string): Promise<{
  success: boolean;
  data?: any[];
  error?: string;
}> => {
  try {
    const token = await getAuthToken();
    if (!token) {
      return { success: false, error: 'No authentication token found' };
    }

    const url = status 
      ? `${API_BASE_URL}/booking/pending-requests/?status=${status}`
      : `${API_BASE_URL}/booking/pending-requests/`;

    const response = await apiRequestWithRefresh(url, 'GET', null, token);

    if (response.success && response.data) {
      return { success: true, data: response.data as any[] };
    } else {
      return { success: false, error: response.error || 'Failed to fetch pending requests' };
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
};

// 8. Fetch Specific Booking
export const fetchBooking = async (bookingId: string): Promise<{
  success: boolean;
  data?: any;
  error?: string;
}> => {
  try {
    const token = await getAuthToken();
    if (!token) {
      return { success: false, error: 'No authentication token found' };
    }

    const response = await apiRequestWithRefresh(
      `${API_BASE_URL}/booking/bookings/${bookingId}/`,
      'GET',
      null,
      token
    );

    if (response.success) {
      return { success: true, data: response.data };
    } else {
      return { success: false, error: response.error || 'Failed to fetch booking' };
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
};

// Legacy interfaces and functions for backward compatibility

// Alias for backward compatibility - use BookingRequestData instead
export interface BookingRequest {
  id: number;
  services: { [key: string]: number };
  timeslot_from: string;
  timeslot_to: string;
  latitude: number;
  longitude: number;
  distance: number;
}

// Alias for backward compatibility - use BookingRequestResponse instead
export interface BookingResponse {
  id: number | string;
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
  isPendingRequest?: boolean;
}

// Legacy function - use sendBookingRequest from above instead
export const sendBookingRequestLegacy = async (bookingRequest: BookingRequest): Promise<{
  success: boolean;
  data?: BookingResponse;
  error?: string;
}> => {
  // Convert legacy format to new format and call the new function
  const newFormatRequest: BookingRequestData = {
    id: bookingRequest.id,
    services: bookingRequest.services,
    timeslot_from: bookingRequest.timeslot_from,
    timeslot_to: bookingRequest.timeslot_to,
    latitude: bookingRequest.latitude,
    longitude: bookingRequest.longitude,
    distance: bookingRequest.distance
  };
  
  const result = await sendBookingRequest(newFormatRequest);
  
  if (result.success && result.data) {
    // Convert response back to legacy format
    const legacyResponse: BookingResponse = {
      id: result.data.booking_id || result.data.pending_booking_id || 'unknown',
      status: result.data.status,
      therapist: {
        id: bookingRequest.id,
        name: 'Therapist'
      },
      created_at: new Date().toISOString(),
      services: bookingRequest.services,
      timeslot_from: bookingRequest.timeslot_from,
      timeslot_to: bookingRequest.timeslot_to,
      isPendingRequest: result.data.status === 'sent'
    };
    
    return { success: true, data: legacyResponse };
  }
  
  return { success: false, error: result.error };
};

interface BookingStatusResponse {
  id: number | string;
  status: string;
  therapist?: number;
  customer?: number;
  time_slot_from?: string;
  time_slot_to?: string;
  services?: { [key: string]: number };
  total?: string;
  distance?: string;
  created_at?: string;
  source?: {
    latitude: number;
    longitude: number;
  };
  destination?: {
    latitude: number;
    longitude: number;
  };
}

// Legacy function - use fetchBooking instead
export const getBookingStatus = async (bookingId: number | string): Promise<{
  success: boolean;
  data?: BookingStatusResponse;
  error?: string;
}> => {
  return await fetchBooking(bookingId.toString());
};

export const cancelBooking = async (bookingId: number, reason: string): Promise<{
  success: boolean;
  error?: string;
}> => {
  const result = await updateBookingStatus(bookingId.toString(), {
    status: 'cancelled',
    cancellation_reason: reason
  });
  
  return { success: result.success, error: result.error };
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

// Unified status response that can come from either pending requests or bookings
export interface UnifiedStatusResponse {
  id: string;
  status: string;
  therapist_id?: string | number;
  customer_id?: string | number;
  services: string | { [key: string]: number };
  timeslot_from: string;
  timeslot_to: string;
  created_at: string;
  latitude?: string | number;
  longitude?: string | number;
  distance?: string;
  total?: string;
  booking_id?: string;
  isPendingRequest: boolean;
}

// Legacy function - use fetchPendingRequests instead
export const getPendingRequests = async (): Promise<{
  success: boolean;
  data?: PendingRequest[];
  error?: string;
}> => {
  const result = await fetchPendingRequests('pending');
  return {
    success: result.success,
    data: result.data as PendingRequest[],
    error: result.error
  };
};

export const getPendingRequestById = async (pendingRequestId: string): Promise<{
  success: boolean;
  data?: PendingRequest;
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
      `${API_BASE_URL}/booking/pending-requests/?id=${pendingRequestId}`,
      'GET',
      null,
      token
    );

    if (response.success && response.data) {
      return {
        success: true,
        data: response.data as PendingRequest
      };
    }

    return {
      success: false,
      error: response.error || 'Failed to fetch pending request'
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
};

// Unified function to check status - handles both pending requests and bookings
export const checkUnifiedStatus = async (id: string, isPendingRequest: boolean = true): Promise<{
  success: boolean;
  data?: UnifiedStatusResponse;
  error?: string;
}> => {
  try {
    if (isPendingRequest) {
      const pendingResponse = await getPendingRequestById(id);
      
      if (!pendingResponse.success || !pendingResponse.data) {
        return {
          success: false,
          error: pendingResponse.error || 'Failed to get pending request status'
        };
      }
      
      const pending = pendingResponse.data;
      
      // If status is "accepted", the pending request should have been converted to a booking
      if (pending.status === 'accepted') {
        // Try to find the corresponding booking
        // The booking should be created with the same customer and therapist
        console.log('✅ Pending request accepted, looking for booking...');
        
        return {
          success: true,
          data: {
            id: pending.id,
            status: 'accepted',
            therapist_id: pending.therapist_id,
            customer_id: pending.customer_id,
            services: pending.services,
            timeslot_from: pending.timeslot_from,
            timeslot_to: pending.timeslot_to,
            created_at: pending.created_at,
            latitude: pending.latitude,
            longitude: pending.longitude,
            distance: pending.distance,
            isPendingRequest: false // Switch to booking mode
          }
        };
      }
      
      return {
        success: true,
        data: {
          id: pending.id,
          status: pending.status,
          therapist_id: pending.therapist_id,
          customer_id: pending.customer_id,
          services: pending.services,
          timeslot_from: pending.timeslot_from,
          timeslot_to: pending.timeslot_to,
          created_at: pending.created_at,
          latitude: pending.latitude,
          longitude: pending.longitude,
          distance: pending.distance,
          isPendingRequest: true
        }
      };
    } else {
      // Check booking status
      console.log('🔍 Checking booking status for ID:', id);
      const bookingResponse = await getBookingStatus(id);
      
      if (!bookingResponse.success || !bookingResponse.data) {
        return {
          success: false,
          error: bookingResponse.error || 'Failed to get booking status'
        };
      }
      
      const booking = bookingResponse.data;
      
      return {
        success: true,
        data: {
          id: booking.id.toString(),
          status: booking.status,
          therapist_id: booking.therapist,
          customer_id: booking.customer,
          services: booking.services || {},
          timeslot_from: booking.time_slot_from || '',
          timeslot_to: booking.time_slot_to || '',
          created_at: booking.created_at || '',
          total: booking.total,
          distance: booking.distance,
          isPendingRequest: false
        }
      };
    }
  } catch (error) {
    console.error('Error checking unified status:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
};

// Cancel pending request by ID
export const cancelPendingRequestById = async (pendingId: number | string): Promise<{ success: boolean; error?: string }> => {
  try {
    const token = await getAuthToken();
    if (!token) {
      return { success: false, error: 'No authentication token found. Please log in.' };
    }
    const response = await apiRequestWithRefresh(
      `${API_BASE_URL}/booking/pending-requests/`,
      'PATCH',
      { id: pendingId },
      token
    );
    if (response.success) {
      return { success: true };
    } else {
      return { success: false, error: response.error || 'Failed to cancel pending request' };
    }
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error occurred' };
  }
};
