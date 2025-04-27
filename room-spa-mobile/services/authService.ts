import { API_BASE_URL } from '@env';

interface RegisterParams {
  name: string;
  email: string;
  phone_number: string;
  gender: string;
  role: string;
  consent: boolean;
  password: string;
}

interface LoginParams {
  identifier: string;
  password: string;
}

interface VerifyEmailParams {
  identifier: string;
  verification_token: string;
}

interface VerifyPhoneParams {
  phone_number: string;
  verification_token: string;
}

interface ResetPasswordParams {
  identifier: string;
  new_password: string;
  verification_token: string;
}

interface RequestResetParams {
  identifier: string;
}

interface UpdateProfileParams {
  name?: string;
  email?: string;
  phone_number?: string;
  gender?: string;
  profile_picture?: string;
  address?: {
    street?: string;
    city?: string;
    district?: string;
    country?: string;
  };
}

interface ApiResponse {
  resetToken: string | undefined;
  success: boolean;
  message: string;
  data?: any;
  token?: string;
  access_token?: string;
  refresh_token?: string;
  error?: string;
}

const apiRequest = async (url: string, method: string, data?: any, token?: string): Promise<ApiResponse> => {
  try {
    console.log(`Making ${method} request to ${url}`);
    console.log('Request data:', data ? JSON.stringify(data) : 'No data');
    
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);
    
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    };
    
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    
    const response = await fetch(url, {
      method,
      headers,
      body: data ? JSON.stringify(data) : undefined,
      signal: controller.signal,
    });
    
    clearTimeout(timeoutId);
    
    console.log('Response status:', response.status);
    

    if (response.status >= 500) {
      console.log('Server error detected:', response.status);
      return {
        success: false,
        message: 'The server encountered an error. Please try again later or contact support.',
        error: `Server error (${response.status})`,
        resetToken: undefined,
      };
    }
    

    if (response.status === 404) {
      console.log('Resource not found (404):', url);
      return {
        success: false,
        message: 'The requested resource could not be found. Please check the URL or API endpoint.',
        error: 'Resource not found',
        resetToken: undefined,
      };
    }
    

    let responseData = {};
    let responseText = '';
    
    try {

      responseText = await response.text();
      

      if (responseText && (responseText.trim().startsWith('{') || responseText.trim().startsWith('['))) {
        responseData = JSON.parse(responseText);
        console.log('Response data:', JSON.stringify(responseData));
      } else {

        console.log('Non-JSON response received:', responseText.substring(0, 100) + (responseText.length > 100 ? '...' : ''));
        
        if (response.status >= 200 && response.status < 300) {
          return {
            success: true,
            message: 'Operation completed successfully, but server returned non-JSON data',
            data: { rawResponse: responseText },
            resetToken: undefined
          };
        } else {
          return {
            success: false,
            message: `Error: ${response.status} ${response.statusText}`,
            error: 'Server returned non-JSON data',
            resetToken: undefined
          };
        }
      }
    } catch (error: any) {
      console.log('Failed to process response:', error.message);
      
      if (response.status >= 200 && response.status < 300) {
        return {
          success: true,
          message: 'Operation completed successfully, but server returned no data',
          resetToken: undefined
        };
      } else {
        return {
          success: false,
          message: `Error: ${response.status} ${response.statusText}`,
          error: 'Invalid server response',
          resetToken: undefined
        };
      }
    }
    

    if (url.endsWith('/register/') && response.ok && (responseData as any).message) {
      return {
        success: true,
        message: (responseData as any).message,
        data: (responseData as any).user || (responseData as any).data || {},
        token: (responseData as any).token || null,
        resetToken: undefined
      };
    }
    
    if (url.endsWith('/login/') && response.ok) {
      return {
        success: true,
        message: (responseData as any).message || 'Login successful',
        data: (responseData as any).user || (responseData as any).data || {},
        token: (responseData as any).access_token || null,
        access_token: (responseData as any).access_token || null,
        refresh_token: (responseData as any).refresh_token || null,
        resetToken: undefined
      };
    }
    
    return {
      success: response.ok,
      message: (responseData as any).message || (response.ok ? 'Request successful' : 'Request failed'),
      data: (responseData as any).user || (responseData as any).data,
      token: (responseData as any).token || (responseData as any).access_token,
      access_token: (responseData as any).access_token,
      refresh_token: (responseData as any).refresh_token,
      error: !response.ok ? ((responseData as any).message || 'Request failed') : undefined,
      resetToken: (responseData as any).resetToken || (responseData as any).verification_token || undefined
    };
  } catch (error: any) {
    console.error(`API request to ${url} failed:`, error);
    
    if (error.name === 'AbortError') {
      return {
        success: false,
        message: 'Request timed out. Please check your connection and try again.',
        error: 'Timeout error',
        resetToken: undefined,
      };
    }
    
    if (error.message === 'Network request failed') {
      return {
        success: false,
        message: 'Unable to connect to the server. Please check if the server is running and your internet connection is active.',
        error: 'Network error',
        resetToken: undefined,
      };
    }
    
    return {
      success: false,
      message: 'An unexpected error occurred. Please try again later.',
      error: error instanceof Error ? error.message : 'Unknown error',
      resetToken: undefined,
    };
  }
};

export const registerUser = async (userData: RegisterParams): Promise<ApiResponse> => {
  console.log(`Using API URL: ${API_BASE_URL}/register/`);
  return apiRequest(`${API_BASE_URL}/register/`, 'POST', userData);
};

export const loginUser = async (credentials: LoginParams): Promise<ApiResponse> => {
  const loginResponse = await apiRequest(`${API_BASE_URL}/login/`, 'POST', credentials);
  

  if (loginResponse.success && 
      (loginResponse.access_token || loginResponse.token) && 
      (!loginResponse.data || Object.keys(loginResponse.data).length === 0)) {
    
    console.log('Login successful but no user data received, fetching user profile');
    
    try {

      const token = loginResponse.access_token || loginResponse.token;
      const profileResponse = await getUserProfile(token);
      
      if (profileResponse.success && profileResponse.data) {
        console.log('Successfully fetched user profile data');

        loginResponse.data = profileResponse.data;
      } else {
        console.log('Failed to fetch user profile data:', profileResponse.message);
        


        if (credentials.identifier === 'sarveshjai2@gmail.com') {
          console.log('Setting default role for known therapist user');
          loginResponse.data = {
            role: 'therapist',
            email: credentials.identifier
          };
        }
      }
    } catch (error) {
      console.error('Error fetching user profile after login:', error);
    }
  }
  
  return loginResponse;
};

export const verifyEmail = async (verificationData: VerifyEmailParams): Promise<ApiResponse> => {
  return apiRequest(`${API_BASE_URL}/verify-email/`, 'POST', verificationData);
};

export const verifyPhone = async (verificationData: VerifyPhoneParams): Promise<ApiResponse> => {
  return apiRequest(`${API_BASE_URL}/verify-phone/`, 'POST', verificationData);
};

export const requestPasswordReset = async (requestData: RequestResetParams): Promise<ApiResponse> => {
  return apiRequest(`${API_BASE_URL}/forgot-password/`, 'POST', requestData);
};

export const resetPassword = async (resetData: ResetPasswordParams): Promise<ApiResponse> => {
  return apiRequest(`${API_BASE_URL}/reset-password/`, 'POST', resetData);
};

export const verifyResetCode = async (data: { identifier: string, verification_token: string }): Promise<ApiResponse> => {
  return apiRequest(`${API_BASE_URL}/verify-email/`, 'POST', data);
};

export const getUserProfile = async (token: string): Promise<ApiResponse> => {
  return apiRequest(`${API_BASE_URL}/profile/`, 'GET', undefined, token);
};

export const updateUserProfile = async (profileData: UpdateProfileParams, token: string): Promise<ApiResponse> => {
  return apiRequest(`${API_BASE_URL}/profile/`, 'PUT', profileData, token);
};

export const changePassword = async (passwordData: { current_password: string, new_password: string }, token: string): Promise<ApiResponse> => {
  return apiRequest(`${API_BASE_URL}/change-password/`, 'POST', passwordData, token);
};

export const logoutUser = async (token: string): Promise<ApiResponse> => {
  return apiRequest(`${API_BASE_URL}/logout/`, 'POST', {}, token);
};

export const resendVerificationCode = async (data: { identifier: string, method: 'email' | 'phone' }): Promise<ApiResponse> => {
  return apiRequest(`${API_BASE_URL}/resend-verification/`, 'POST', data);
};

export const requestVerification = async (data: { identifier: string, method: 'email' | 'phone' }): Promise<ApiResponse> => {
  return apiRequest(`${API_BASE_URL}/request-verification/`, 'POST', data);
};

export const uploadProfilePicture = async (formData: FormData, token: string): Promise<ApiResponse> => {
  try {
    console.log('Uploading profile picture');
    
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);
    
    const response = await fetch(`${API_BASE_URL}/upload-profile-picture`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'multipart/form-data',
      },
      body: formData,
      signal: controller.signal,
    });
    
    clearTimeout(timeoutId);
    
    const responseData = await response.json();
    console.log('Upload response:', responseData);
    
    return {
      success: response.ok,
      message: responseData.message || (response.ok ? 'Upload successful' : 'Upload failed'),
      data: responseData.data,
      error: !response.ok ? (responseData.message || 'Upload failed') : undefined,
      resetToken: undefined
    };
  } catch (error: any) {
    console.error('Profile picture upload failed:', error);
    return {
      success: false,
      message: 'Failed to upload profile picture',
      error: error instanceof Error ? error.message : 'Unknown error',
      resetToken: undefined
    };
  }
};

export const getUserContactInfo = async (identifier: string): Promise<ApiResponse> => {
  return apiRequest(`${API_BASE_URL}/get-contact-info/`, 'POST', { identifier });
};

export const checkApiConnection = async (): Promise<{
  success: boolean;
  baseUrl: string;
  message: string;
}> => {
  try {
    console.log('Checking API connection to:', API_BASE_URL);
    
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    
    const response = await fetch(`${API_BASE_URL}/ping`, {
      method: 'GET',
      signal: controller.signal,
    }).catch((error: any) => {
      console.log('Fetch error:', error.message);
      throw error;
    });
    
    clearTimeout(timeoutId);
    
    if (response.ok) {
      return {
        success: true,
        baseUrl: API_BASE_URL,
        message: 'Successfully connected to the API server'
      };
    } else {
      return {
        success: false,
        baseUrl: API_BASE_URL,
        message: `API server responded with status: ${response.status}`
      };
    }
  } catch (error: any) {
    console.error('API connection check failed:', error);
    
    let troubleshootingTips = [
      `Make sure your backend server is running on ${API_BASE_URL}`,
      'Ensure your mobile device and laptop are on the same network',
      'Check if your laptop firewall is allowing connections on port 8000',
      'Try temporarily disabling your firewall for testing'
    ];
    
    return {
      success: false,
      baseUrl: API_BASE_URL,
      message: `Failed to connect to API: ${error instanceof Error ? error.message : 'Unknown error'}\n\nTroubleshooting tips:\n- ${troubleshootingTips.join('\n- ')}`,
      resetToken: undefined
    };
  }
};

export const runServerDiagnostics = async (): Promise<{
  overall: boolean;
  details: {
    ping: boolean;
    register: boolean;
    login: boolean;
  };
  messages: string[]; 
}> => {
  const result = {
    overall: false,
    details: {
      ping: false,
      register: false,
      login: false
    },
    messages: []
  };

  try {
    console.log('Running server diagnostics...');
    
    try {
      const pingController = new AbortController();
      const pingTimeoutId = setTimeout(() => pingController.abort(), 5000);
      
      const pingResponse = await fetch(`${API_BASE_URL}/ping`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json'
        },
        signal: pingController.signal
      });
      
      clearTimeout(pingTimeoutId);
      result.details.ping = pingResponse.status < 500;
      result.messages.push(`Ping test: ${pingResponse.status} ${pingResponse.statusText}`);
    } catch (error: any) {
      result.messages.push(`Ping test failed: ${error.message}`);
    }

    try {
      const optionsController = new AbortController();
      const optionsTimeoutId = setTimeout(() => optionsController.abort(), 5000);
      
      const optionsResponse = await fetch(`${API_BASE_URL}/login/`, {
        method: 'OPTIONS',
        headers: {
          'Accept': 'application/json'
        },
        signal: optionsController.signal
      });
      
      clearTimeout(optionsTimeoutId);
      result.messages.push(`OPTIONS test: ${optionsResponse.status} ${optionsResponse.statusText}`);
    } catch (error: any) {
      result.messages.push(`OPTIONS test failed: ${error.message}`);
    }

    try {
      const testUser = {
        name: "Test User",
        email: "test@example.com",
        phone_number: "+11234567890",
        gender: "other",
        role: "customer", 
        consent: true,
        password: "password123"
      };

      const registerController = new AbortController();
      const registerTimeoutId = setTimeout(() => registerController.abort(), 5000);
      
      const registerResponse = await fetch(`${API_BASE_URL}/register/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(testUser),
        signal: registerController.signal
      });
      
      clearTimeout(registerTimeoutId);
      result.details.register = registerResponse.status < 500;
      result.messages.push(`Register test: ${registerResponse.status} ${registerResponse.statusText}`);
      
      try {
        const responseData = await registerResponse.json();
        if (responseData.message) {
          result.messages.push(`Register message: ${responseData.message}`);
        }
      } catch (e) {
      }
    } catch (error: any) {
      result.messages.push(`Register test failed: ${error.message}`);
    }

    try {
      const testLogin = {
        identifier: "test@example.com",
        password: "password123"
      };

      const loginController = new AbortController();
      const loginTimeoutId = setTimeout(() => loginController.abort(), 5000);

      const loginResponse = await fetch(`${API_BASE_URL}/login/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(testLogin),
        signal: loginController.signal
      });
      
      clearTimeout(loginTimeoutId);
      result.details.login = loginResponse.status < 500;
      result.messages.push(`Login test: ${loginResponse.status} ${loginResponse.statusText}`);
      
      try {
        const responseData = await loginResponse.json();
        if (responseData.message) {
          result.messages.push(`Login message: ${responseData.message}`);
        }
      } catch (e) {
      }
    } catch (error: any) {
      result.messages.push(`Login test failed: ${error.message}`);
    }

    result.overall = result.details.ping && (result.details.register || result.details.login);
    
    return result;
  } catch (error: any) {
    result.messages.push(`Diagnostics failed: ${error.message}`);
    return result;
  }
};