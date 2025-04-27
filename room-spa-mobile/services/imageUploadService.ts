import { API_BASE_URL } from '@env';
import { getAuthToken } from './storageService';

interface UploadTherapistPicturesParams {
  profilePicture?: string;
  certificate?: string;
  nationalId?: string;
  additionalPictures?: string[];
}

interface UploadResponse {
  success: boolean;
  data?: any;
  error?: string;
}



export const uploadTherapistPictures = async (
  pictures: UploadTherapistPicturesParams
): Promise<UploadResponse> => {
  try {
    const token = await getAuthToken();
    
    if (!token) {
      return {
        success: false,
        error: 'Authentication token not found. Please login again.'
      };
    }


    const formData = new FormData();


    if (pictures.profilePicture) {
      formData.append('profile_picture', {
        uri: pictures.profilePicture,
        name: 'profile_picture.jpg',
        type: 'image/jpeg',
      } as any);
    }


    if (pictures.certificate) {
      formData.append('certificate', {
        uri: pictures.certificate,
        name: 'certificate.jpg',
        type: 'image/jpeg',
      } as any);
    }


    if (pictures.nationalId) {
      formData.append('national_id', {
        uri: pictures.nationalId,
        name: 'national_id.jpg',
        type: 'image/jpeg',
      } as any);
    }


    if (pictures.additionalPictures && pictures.additionalPictures.length > 0) {
      pictures.additionalPictures.forEach((pic, index) => {
        formData.append('more_pictures', {
          uri: pic,
          name: `additional_${index}.jpg`,
          type: 'image/jpeg',
        } as any);
      });
    }


    const response = await fetch(`${API_BASE_URL}/therapist/pictures/`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'multipart/form-data',
      },
      body: formData,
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
        error: responseData.message || `Upload failed with status: ${response.status}`,
      };
    }
  } catch (error) {
    console.error('Error uploading pictures:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to upload pictures',
    };
  }
};



export const uploadCustomerProfilePicture = async (
  profilePicture: string
): Promise<UploadResponse> => {
  try {
    const token = await getAuthToken();
    
    if (!token) {
      return {
        success: false,
        error: 'Authentication token not found. Please login again.'
      };
    }


    const formData = new FormData();


    formData.append('profile_picture', {
      uri: profilePicture,
      name: 'profile_picture.jpg',
      type: 'image/jpeg',
    } as any);


    const response = await fetch(`${API_BASE_URL}/customer/profile-picture/`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'multipart/form-data',
      },
      body: formData,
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
        error: responseData.message || `Upload failed with status: ${response.status}`,
      };
    }
  } catch (error) {
    console.error('Error uploading profile picture:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to upload profile picture',
    };
  }
};