import { API_BASE_URL } from '@env';
import { apiRequestWithRefresh } from './apiClient';
import { getAuthToken } from './storageService';

export interface Therapist {
  id: number;
  name: string;
  email: string;
  address: string;
  distance: number;
  services: {
    [key: string]: number;
  };
  image?: string;
  latitude?: number;
  longitude?: number;
}

export const searchTherapists = async (
  latitude: number,
  longitude: number,
  services: string[],
  radius: number,
  timeSlotFrom: string,
  timeSlotTo: string
): Promise<Therapist[]> => {
  try {
    const token = await getAuthToken();
    
    const servicesParam = services.join(',');
    const params = new URLSearchParams({
      latitude: latitude.toString(),
      longitude: longitude.toString(),
      services: servicesParam,
      radius: radius.toString(),
      time_slot_from: timeSlotFrom,
      time_slot_to: timeSlotTo
    });
    
    const url = `${API_BASE_URL}/booking/search-therapists/?${params.toString()}`;
    
    const response = await apiRequestWithRefresh(
      url,
      'GET',
      undefined,
      token || undefined
    );
    
    if (!response.success) {
      console.error('Failed to search therapists:', response.error);
      return [];
    }
    
    const therapists = Array.isArray(response.data) 
      ? response.data 
      : response.data?.therapists || [];
    
    return addTamilNaduCoordinates(therapists, latitude, longitude);
  } catch (error) {
    console.error('Error searching therapists:', error);
    return [];
  }
};

export const searchTherapistsBasic = async (
  latitude: number,
  longitude: number,
  services: string[],
  radius: number
): Promise<Therapist[]> => {
  try {
    const token = await getAuthToken();
    
    const servicesParam = services.join(',');
    const params = new URLSearchParams({
      latitude: latitude.toString(),
      longitude: longitude.toString(),
      services: servicesParam,
      radius: radius.toString()
    });
    
    const url = `${API_BASE_URL}/booking/search-therapists/?${params.toString()}`;
    
    const response = await apiRequestWithRefresh(
      url,
      'GET',
      undefined,
      token || undefined
    );
    
    if (!response.success) {
      console.error('Failed to search therapists:', response.error);
      return [];
    }
    
    const therapists = Array.isArray(response.data) 
      ? response.data 
      : response.data?.therapists || [];
    
    return addTamilNaduCoordinates(therapists, latitude, longitude);
  } catch (error) {
    console.error('Error searching therapists:', error);
    return [];
  }
};

// Helper function to add Tamil Nadu coordinates to therapists who don't have them
const addTamilNaduCoordinates = (therapists: Therapist[], defaultLat: number, defaultLng: number): Therapist[] => {
  // Tamil Nadu coordinates (approximate bounds)
  const tamilNaduCoords = [
    { lat: 13.0827, lng: 80.2707 }, // Chennai
    { lat: 11.0168, lng: 76.9558 }, // Coimbatore
    { lat: 10.7905, lng: 78.7047 }, // Tiruchirappalli
    { lat: 9.9252, lng: 78.1198 },  // Madurai
    { lat: 11.6643, lng: 78.1460 }, // Salem
    { lat: 10.3624, lng: 77.9695 }, // Dindigul
    { lat: 11.1271, lng: 78.6569 }, // Erode
    { lat: 9.3639, lng: 78.8001 },  // Ramanathapuram
    { lat: 11.9416, lng: 79.8083 }, // Puducherry (nearby)
    { lat: 8.7642, lng: 78.1348 }   // Tirunelveli
  ];
  
  return therapists.map((therapist: Therapist, index: number) => {
    // If therapist already has coordinates, use them
    if (therapist.latitude && therapist.longitude) {
      return {
        ...therapist,
        image: therapist.image || require('../assets/images/auth/therapist.png')
      };
    }
    
    // Otherwise, assign coordinates from Tamil Nadu or nearby
    const coords = tamilNaduCoords[index % tamilNaduCoords.length];
    
    // Add a small random offset to prevent markers from overlapping
    const latOffset = (Math.random() * 0.2 - 0.1);
    const lngOffset = (Math.random() * 0.2 - 0.1);
    
    return {
      ...therapist,
      latitude: coords.lat + latOffset,
      longitude: coords.lng + lngOffset,
      image: therapist.image || require('../assets/images/auth/therapist.png')
    };
  });
};
