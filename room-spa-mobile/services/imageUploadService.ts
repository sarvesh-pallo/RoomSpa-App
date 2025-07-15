import { EXPO_PUBLIC_API_BASE_URL } from '@env';
import { getAuthToken } from './storageService';
import * as FileSystem from 'expo-file-system';
import { Platform } from 'react-native';

const API_BASE_URL = EXPO_PUBLIC_API_BASE_URL || 'https://spa.manishdashsharma.site';
console.log('ImageUploadService API_BASE_URL:', API_BASE_URL);

const MAX_FILE_SIZE = 5 * 1024 * 1024;

interface ImageUploadResponse {
    success: boolean;
    error?: string;
    data?: any;
}

interface TherapistPictures {
    profile_picture?: string;
    certificate?: string;
    national_id?: string;
    more_pictures?: string[];
}

const validateImageSize = async (uri: string): Promise<boolean> => {
    try {
        const fileInfo = await FileSystem.getInfoAsync(uri);
        if (!fileInfo.exists) {
            throw new Error(`File doesn't exist at path: ${uri}`);
        }
        return fileInfo.size <= MAX_FILE_SIZE;
    } catch (error) {
        console.error(`Error checking file size: ${error}`);
        return false;
    }
};

const createFormData = async (pictures: TherapistPictures) => {
    const formData = new FormData();

    const addImageToForm = async (uri: string, fieldName: string) => {
        try {
            const isValidSize = await validateImageSize(uri);
            if (!isValidSize) {
                throw new Error(`Image file size exceeds ${MAX_FILE_SIZE / (1024 * 1024)}MB limit`);
            }

            const fileInfo = await FileSystem.getInfoAsync(uri);
            if (!fileInfo.exists) {
                throw new Error(`File doesn't exist at path: ${uri}`);
            }

            const fileName = uri.split('/').pop() || 'image.jpg';
            const match = /\.(\w+)$/.exec(fileName);
            const type = match ? `image/${match[1]}` : 'image/jpeg';

            formData.append(fieldName, {
                uri: Platform.OS === 'ios' ? uri.replace('file://', '') : uri,
                type: type,
                name: fileName,
            } as any);
        } catch (error) {
            console.error(`Error adding ${fieldName} to form:`, error);
            throw error;
        }
    };

    if (pictures.profile_picture) {
        await addImageToForm(pictures.profile_picture, 'profile_picture');
    }

    if (pictures.certificate) {
        await addImageToForm(pictures.certificate, 'certificate');
    }

    if (pictures.national_id) {
        await addImageToForm(pictures.national_id, 'national_id');
    }

    if (pictures.more_pictures && pictures.more_pictures.length > 0) {
        for (let i = 0; i < pictures.more_pictures.length; i++) {
            await addImageToForm(pictures.more_pictures[i], `more_pictures`);
        }
    }

    return formData;
};

export const uploadProfilePicture = async (imageUri: string): Promise<ImageUploadResponse> => {
    try {

        const isValidSize = await validateImageSize(imageUri);
        if (!isValidSize) {
            return { 
                success: false, 
                error: `Image file size must be less than ${MAX_FILE_SIZE / (1024 * 1024)}MB` 
            };
        }

        const formData = new FormData();
        const fileName = imageUri.split('/').pop() || 'profile.jpg';
        const match = /\.(\w+)$/.exec(fileName);
        const type = match ? `image/${match[1]}` : 'image/jpeg';
        
        formData.append('profile_picture', {
            uri: Platform.OS === 'ios' ? imageUri.replace('file://', '') : imageUri,
            type: type,
            name: fileName,
        } as any);
        
        const authToken = await getAuthToken();
        if (!authToken) {
            return { success: false, error: 'Authentication token not found' };
        }
        
        console.log('Uploading profile picture to:', `${API_BASE_URL}/api/pictures/`);
        const response = await fetch(`${API_BASE_URL}/api/pictures/`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'multipart/form-data',
            },
            body: formData,
        });
        
        console.log('Upload response status:', response.status);
        
        if (response.status === 413) {
            return {
                success: false,
                error: `Image file is too large. Please select an image smaller than ${MAX_FILE_SIZE / (1024 * 1024)}MB.`
            };
        }
        
        const responseText = await response.text();
        let data;
        
        try {
            data = JSON.parse(responseText);
            console.log('Response data:', data);
        } catch (e) {
            console.error('Error parsing response:', responseText);
            return { 
                success: false, 
                error: 'Failed to parse server response' 
            };
        }
        
        if (!response.ok) {
            return { 
                success: false, 
                error: data?.message || `Failed to upload with status: ${response.status}` 
            };
        }
        
        return { 
            success: true, 
            data: data 
        };
    } catch (error: any) {
        console.error('Error uploading profile picture:', error);
        return { 
            success: false, 
            error: error.message || 'Network error occurred' 
        };
    }
};

export const uploadTherapistPictures = async (pictures: TherapistPictures): Promise<ImageUploadResponse> => {
    try {
        const authToken = await getAuthToken();
        if (!authToken) {
            return { success: false, error: 'Authentication token not found' };
        }

        let formData;
        try {
            formData = await createFormData(pictures);
        } catch (error: any) {
            return { 
                success: false, 
                error: error.message || 'Error preparing image for upload' 
            };
        }

        const response = await fetch(`${API_BASE_URL}/api/pictures/`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'multipart/form-data',
            },
            body: formData,
        });

        if (response.status === 401) {
            return { success: false, error: 'Session expired' };
        }

        if (response.status === 413) {
            return {
                success: false,
                error: `One or more images are too large. Each image must be less than ${MAX_FILE_SIZE / (1024 * 1024)}MB.`
            };
        }

        const contentType = response.headers.get('content-type');
        if (!response.ok) {
            try {
                if (contentType && contentType.includes('application/json')) {
                    const errorData = await response.json();
                    return { 
                        success: false, 
                        error: errorData.message || errorData.error || 'Upload failed' 
                    };
                } else {
                    const text = await response.text();
                    console.error('Non-JSON error response:', text);
                    return { 
                        success: false, 
                        error: 'Server returned an invalid response' 
                    };
                }
            } catch (error) {
                console.error('Error parsing error response:', error);
                return { 
                    success: false, 
                    error: `Upload failed with status ${response.status}` 
                };
            }
        }

        try {
            if (contentType && contentType.includes('application/json')) {
                const data = await response.json();
                return { success: true, data };
            } else {
                const text = await response.text();
                console.error('Unexpected response type:', contentType, text);
                return { 
                    success: false, 
                    error: 'Server returned an invalid response format' 
                };
            }
        } catch (error) {
            console.error('Error parsing success response:', error);
            return { 
                success: false, 
                error: 'Failed to parse server response' 
            };
        }
    } catch (error: any) {
        console.error('Error uploading therapist pictures:', error);
        return { 
            success: false, 
            error: error.message || 'Network error occurred' 
        };
    }
};