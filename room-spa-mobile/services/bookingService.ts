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

export interface SendBookingRequestData {
  id: number; 
  services: {
    [key: string]: number; 
  };
  timeslot_from: string; 
  timeslot_to: string; 
  latitude: number;
  longitude: number;
  distance: number;
}

export interface SendBookingRequestResponse {
  status: 'sent';
  pending_booking_id: string;
}
export interface TherapistBookingResponse {
  id: string; 
  action: 'accept' | 'reject';
}
export interface TherapistResponseResult {
  accepted: boolean;
  message: string;
  booking_id?: string; 
}

export interface BookingResponseRequest {
  id: string; 
  action: 'accept' | 'reject';
}

// Interface for booking creation request
export interface BookingCreationRequest {
  therapist: string;
  customer: string;
  status: 'active';
  distance: string;
  time_slot_from: string;
  time_slot_to: string;
}

// Interface for dynamic booking result
export interface DynamicBookingResult {
  success: boolean;
  customerId?: string;
  therapistId?: string;
  bookingId?: string;
  error?: string;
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
export const sendBookingRequestWithPendingId = async (requestData: SendBookingRequestData): Promise<{
  success: boolean;
  data?: SendBookingRequestResponse;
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
      requestData,
      token
    );

    if (response.success && response.data) {
      return { success: true, data: response.data as SendBookingRequestResponse };
    } else {
      return { success: false, error: response.error || 'Failed to send booking request' };
    }
  } catch (error) {
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to send booking request' 
    };
  }
};

// 4. Therapist Respond to Booking
export const therapistRespondToBooking = async (responseData: TherapistBookingResponse): Promise<{
  success: boolean;
  data?: TherapistResponseResult;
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
      return { success: true, data: response.data as TherapistResponseResult };
    } else {
      return { success: false, error: response.error || 'Failed to respond to booking request' };
    }
  } catch (error) {
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to respond to booking request' 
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
export const fetchPendingRequestsByStatus = async (status: string): Promise<{
  success: boolean;
  data?: PendingRequestDetails[];
  error?: string;
}> => {
  try {
    const token = await getAuthToken();
    if (!token) {
      return { success: false, error: 'No authentication token found' };
    }

    const url = `${API_BASE_URL}/booking/pending-requests/?status=${status}`;

    const response = await apiRequestWithRefresh(url, 'GET', null, token);

    if (response.success && response.data) {
      return { success: true, data: response.data as PendingRequestDetails[] };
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

// Alias for backward compatibility - use SendBookingRequestData instead
export interface BookingRequest {
  id: number;
  services: { [key: string]: number };
  timeslot_from: string;
  timeslot_to: string;
  latitude: number;
  longitude: number;
  distance: number;
}

// Alias for backward compatibility - use SendBookingRequestResponse instead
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
  // Additional properties for compatibility with waiting_therapist.tsx
  pending_booking_id?: string;
  booking_id?: string;
}

// Legacy function - use sendBookingRequest from above instead
export const sendBookingRequestLegacy = async (bookingRequest: BookingRequest): Promise<{
  success: boolean;
  data?: BookingResponse;
  error?: string;
}> => {
  // Convert legacy format to new format and call the new function
  const newFormatRequest: SendBookingRequestData = {
    id: bookingRequest.id,
    services: bookingRequest.services,
    timeslot_from: bookingRequest.timeslot_from,
    timeslot_to: bookingRequest.timeslot_to,
    latitude: bookingRequest.latitude,
    longitude: bookingRequest.longitude,
    distance: bookingRequest.distance
  };
  
  const result = await sendBookingRequestWithPendingId(newFormatRequest);
  
  if (result.success && result.data) {
    // Convert response back to legacy format
    const legacyResponse: BookingResponse = {
      id: result.data.pending_booking_id || 'unknown',
      status: result.data.status,
      therapist: {
        id: bookingRequest.id,
        name: 'Therapist'
      },
      created_at: new Date().toISOString(),
      services: bookingRequest.services,
      timeslot_from: bookingRequest.timeslot_from,
      timeslot_to: bookingRequest.timeslot_to,
      isPendingRequest: true,
      // Add the pending_booking_id and booking_id for compatibility
      pending_booking_id: result.data.pending_booking_id,
      booking_id: result.data.pending_booking_id // Use pending_booking_id as booking_id for compatibility
    };
    
    return { success: true, data: legacyResponse };
  }
  
  return { success: false, error: result.error };
};

// Export alias for backward compatibility
export const sendBookingRequest = sendBookingRequestLegacy;

// Therapist-specific function to get pending booking requests
export const getPendingRequests = async (): Promise<{
  success: boolean;
  data?: PendingRequestDetails[];
  error?: string;
}> => {
  try {
    const token = await getAuthToken();
    if (!token) {
      return { success: false, error: 'No authentication token found' };
    }

    const url = `${API_BASE_URL}/booking/pending-requests/?status=pending`;

    const response = await apiRequestWithRefresh(url, 'GET', null, token);

    if (response.success && response.data) {
      return { success: true, data: response.data as PendingRequestDetails[] };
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

// Interface for therapist response to booking request
export interface TherapistResponseRequest {
  id: string;
  action: 'accept' | 'reject';
}

// Interface for therapist response result
export interface TherapistResponseResult {
  accepted: boolean;
  message: string;
  booking_id?: string;
}

// Therapist-specific function to respond to booking requests
export const respondToBookingRequest = async (responseData: TherapistResponseRequest): Promise<{
  success: boolean;
  data?: TherapistResponseResult;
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
      return { success: true, data: response.data as TherapistResponseResult };
    } else {
      return { success: false, error: response.error || 'Failed to respond to booking request' };
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to respond to booking request'
    };
  }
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

// Interface for pending request details (updated to match API)
export interface PendingRequestDetails {
  id: string;
  customer_id: string;
  therapist_id: string;
  status: 'pending' | 'accepted' | 'rejected' | 'cancelled';
  customer_name: string;
  services: string; // JSON string like "{'oil': 72.01, 'aroma': 83.36}"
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

// Fetch all pending requests (without status filter)
export const fetchPendingRequests = async (): Promise<{
  success: boolean;
  data?: PendingRequestDetails[];
  error?: string;
}> => {
  try {
    const token = await getAuthToken();
    if (!token) {
      return { success: false, error: 'No authentication token found' };
    }

    const response = await apiRequestWithRefresh(
      `${API_BASE_URL}/booking/pending-requests/`,
      'GET',
      undefined,
      token
    );

    if (response.success && response.data) {
      return { success: true, data: response.data as PendingRequestDetails[] };
    } else {
      return { success: false, error: response.error || 'Failed to fetch pending requests' };
    }
  } catch (error) {
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to fetch pending requests' 
    };
  }
};

// Legacy function - use fetchPendingRequestsByStatus instead
export const getPendingRequestsByStatus = async (status: string): Promise<{
  success: boolean;
  data?: PendingRequestDetails[];
  error?: string;
}> => {
  const result = await fetchPendingRequestsByStatus(status);
  return {
    success: result.success,
    data: result.data as PendingRequestDetails[],
    error: result.error
  };
};

export const getPendingRequestById = async (id: string): Promise<{
  success: boolean;
  data?: PendingRequestDetails;
  error?: string;
}> => {
  try {
    console.log('🔍 Fetching pending request by ID:', id);
    
    const response = await apiRequestWithRefresh(
      `${API_BASE_URL}/booking/pending-requests/?id=${id}`,
      'GET'
    );

    if (response.success && response.data) {
      return {
        success: true,
        data: response.data as PendingRequestDetails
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

// Function to create booking from pending request data
export const createBooking = async (bookingData: BookingCreationRequest): Promise<{
  success: boolean;
  data?: any[];
  error?: string;
}> => {
  try {
    console.log('📝 Creating booking with data:', bookingData);
    
    const response = await apiRequestWithRefresh(
      `${API_BASE_URL}/booking/bookings/`,
      'POST',
      bookingData
    );

    if (response.success && response.data) {
      return {
        success: true,
        data: Array.isArray(response.data) ? response.data : [response.data]
      };
    }

    return {
      success: false,
      error: response.error || 'Failed to create booking'
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
};

// Comprehensive function to handle the complete booking flow with dynamic IDs
// Follows the exact flow: pending request → check accepted → create booking → extract IDs
// Now accepts customer_id and therapist_id to directly find active bookings
export const getBookingWithDynamicIds = async (
  pendingRequestId?: string,
  customerId?: string,
  therapistId?: string
): Promise<DynamicBookingResult> => {
  try {
    console.log('🔄 Starting dynamic booking flow...');
    
    // FIRST: If we have both customer_id and therapist_id, try to find active bookings directly
    // This takes precedence over pending request ID to avoid unnecessary API errors
    if (customerId && therapistId) {
      console.log('📋 Direct lookup with customer_id:', customerId, 'and therapist_id:', therapistId);
      const bookingsResponse = await listBookings();
      
      if (bookingsResponse.success && bookingsResponse.data && bookingsResponse.data.length > 0) {
        // Find active bookings between the specific customer and therapist
        const activeBookings = bookingsResponse.data.filter((booking: any) => {
          const bookingCustomerId = booking.customer?.toString() || booking.customer_id?.toString();
          const bookingTherapistId = booking.therapist?.toString() || booking.therapist_id?.toString();
          return booking.status === 'active' && 
                 bookingCustomerId === customerId && 
                 bookingTherapistId === therapistId;
        });
        
        if (activeBookings.length > 0) {
          // Use the most recent booking (first in the array from API)
          const activeBooking = activeBookings[0];
          console.log('✅ Found existing active booking between customer and therapist:', activeBooking);
          return {
            success: true,
            customerId: customerId,
            therapistId: therapistId,
            bookingId: activeBooking.id?.toString()
          };
        }
        console.log('⚠️ No active bookings found between customer and therapist, will try other methods');
      }
    }
    
    // Step 1: Get pending request ID and check status
    if (pendingRequestId) {
      console.log('📋 Step 1: Fetching pending request details for ID:', pendingRequestId);
      const pendingResponse = await getPendingRequestById(pendingRequestId);
      
      if (!pendingResponse.success || !pendingResponse.data) {
        // If we have customer_id and therapist_id but pending request failed, return those directly
        if (customerId && therapistId) {
          console.log('✅ Using provided customer_id and therapist_id directly');
          return {
            success: true,
            customerId: customerId,
            therapistId: therapistId,
            bookingId: pendingRequestId // Use the provided ID even though it's not a valid pending request
          };
        }
        
        return { 
          success: false, 
          error: `Failed to fetch pending request: ${pendingResponse.error}` 
        };
      }
      
      const pendingData = pendingResponse.data;
      console.log('✅ Pending request data:', pendingData);
      
      // Step 2: Check if status is 'accepted' or 'active'
      if (pendingData.status !== 'accepted') {
        return { 
          success: false, 
          error: `Pending request status is '${pendingData.status}', expected 'accepted'` 
        };
      }
      
      console.log('✅ Step 2: Pending request is accepted, proceeding to create booking');
      
      // Step 3: Use pending request fields to POST to /booking/bookings/ API
      const bookingRequest: BookingCreationRequest = {
        therapist: pendingData.therapist_id,
        customer: pendingData.customer_id,
        status: 'active',
        distance: pendingData.distance,
        time_slot_from: pendingData.timeslot_from,
        time_slot_to: pendingData.timeslot_to
      };
      
      console.log('📝 Step 3: Creating booking with pending request data:', bookingRequest);
      const bookingResponse = await createBooking(bookingRequest);
      
      if (!bookingResponse.success || !bookingResponse.data || bookingResponse.data.length === 0) {
        return { 
          success: false, 
          error: `Failed to create booking: ${bookingResponse.error}` 
        };
      }
      
      const booking = bookingResponse.data[0];
      console.log('✅ Booking created successfully:', booking);
      
      // Step 4: Check if booking status is 'active' and extract booking ID
      if (booking.status !== 'active') {
        return { 
          success: false, 
          error: `Booking status is '${booking.status}', expected 'active'` 
        };
      }
      
      // Step 5: Extract real customer_id and therapist_id from the booking response
      const realCustomerId = booking.customer?.toString() || pendingData.customer_id;
      const realTherapistId = booking.therapist?.toString() || pendingData.therapist_id;
      const realBookingId = booking.id?.toString();
      
      console.log('✅ Step 4-5: Extracted real IDs from active booking:', {
        customerId: realCustomerId,
        therapistId: realTherapistId,
        bookingId: realBookingId
      });
      
      return {
        success: true,
        customerId: realCustomerId,
        therapistId: realTherapistId,
        bookingId: realBookingId
      };
    }
    
    // Alternative flow: Try to get from existing active bookings if no pending ID provided
    console.log('📋 No pending request ID provided, checking existing active bookings...');
    
    // If we have both customer_id and therapist_id, we can directly find active bookings between them
    if (customerId && therapistId) {
      console.log('📋 Direct lookup with customer_id:', customerId, 'and therapist_id:', therapistId);
      const bookingsResponse = await listBookings();
      
      if (bookingsResponse.success && bookingsResponse.data && bookingsResponse.data.length > 0) {
        // Find active bookings between the specific customer and therapist
        const activeBookings = bookingsResponse.data.filter((booking: any) => {
          const bookingCustomerId = booking.customer?.toString() || booking.customer_id?.toString();
          const bookingTherapistId = booking.therapist?.toString() || booking.therapist_id?.toString();
          return booking.status === 'active' && 
                 bookingCustomerId === customerId && 
                 bookingTherapistId === therapistId;
        });
        
        if (activeBookings.length > 0) {
          // Use the most recent booking (first in the array from API)
          const activeBooking = activeBookings[0];
          console.log('✅ Found existing active booking between customer and therapist:', activeBooking);
          return {
            success: true,
            customerId: customerId,
            therapistId: therapistId,
            bookingId: activeBooking.id?.toString()
          };
        }
      }
    } else {
      // Fallback to original behavior if we don't have both IDs
      const bookingsResponse = await listBookings();
      
      if (bookingsResponse.success && bookingsResponse.data && bookingsResponse.data.length > 0) {
        // Find the most recent active booking
        const activeBooking = bookingsResponse.data.find((booking: any) => booking.status === 'active');
        
        if (activeBooking) {
          console.log('✅ Found existing active booking:', activeBooking);
          return {
            success: true,
            customerId: activeBooking.customer?.toString() || activeBooking.customer_id?.toString(),
            therapistId: activeBooking.therapist?.toString() || activeBooking.therapist_id?.toString(),
            bookingId: activeBooking.id?.toString()
          };
        }
      }
    }
    
    // Final fallback: Try to get pending requests and process them
    console.log('📋 No active bookings found, checking for accepted pending requests...');
    const pendingRequests = await fetchPendingRequestsByStatus('accepted');
    
    if (pendingRequests.success && pendingRequests.data && pendingRequests.data.length > 0) {
      const acceptedRequest = pendingRequests.data[0]; // Get the first accepted request
      console.log('✅ Found accepted pending request, processing...', acceptedRequest);
      
      // Recursively call with the accepted pending request ID
      return await getBookingWithDynamicIds(acceptedRequest.id);
    }
    
    return { 
      success: false, 
      error: 'No active booking found, no accepted pending requests, and no pending request ID provided' 
    };
    
  } catch (error) {
    console.error('❌ Error in dynamic booking flow:', error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error in booking flow' 
    };
  }
};

// Unified function to check status - handles both pending requests and bookings
export const checkUnifiedStatus = async (id: string, isPendingRequest: boolean = true): Promise<{
  success: boolean;
  data?: any;
  error?: string;
}> => {
  try {
    if (isPendingRequest) {
      const pendingResponse = await getPendingRequestById(id);
      
      if (!pendingResponse.success || !pendingResponse.data) {
        return {
          success: false,
          error: pendingResponse.error || 'Failed to get pending request details'
        };
      }
      
      const pending = pendingResponse.data;
      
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
