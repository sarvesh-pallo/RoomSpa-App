import { verifyToken, refreshAccessToken } from './tokenService';
import { getAuthToken, storeTokens, clearAuthTokens } from './storageService';

export class TokenManager {
  private static instance: TokenManager;
  private currentToken: string | null = null;
  private refreshTimer: NodeJS.Timeout | null = null;
  private validationInterval: NodeJS.Timeout | null = null;
  private isRefreshing: boolean = false;
  private constructor() {
    this.initializeTokenManager();
  }

  private async initializeTokenManager() {
    try {
      const token = await getAuthToken();
      if (token) {
        const isValid = await verifyToken(token);
        if (isValid) {
          this.currentToken = token;
          this.startRefreshLoop();
        }
      }
    } catch (error) {
      console.error('Error initializing token manager:', error);
    }
  }

  public static getInstance(): TokenManager {
    if (!TokenManager.instance) {
      TokenManager.instance = new TokenManager();
    }
    return TokenManager.instance;
  }
  private startRefreshLoop() {
    if (this.refreshTimer) {
      clearInterval(this.refreshTimer);
    }

    console.log('Starting token refresh loop');
      // Schedule a refresh every 3 minutes to be more proactive
    // This ensures we refresh before the token expires
    this.refreshTimer = setInterval(async () => {
      console.log('Token refresh timer triggered');
      const token = await getAuthToken();
      if (!token) {
        console.log('No token available, stopping refresh loop');
        this.stopRefreshLoop();
        return;
      }
      
      // Force refresh to ensure we get a fresh token
      const result = await this.validateAndRefreshToken(true);
      if (!result.isValid) {
        console.log('Token refresh failed, attempting one more time...');
        // Try one more time with a delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        const retryResult = await this.validateAndRefreshToken(true);
        if (!retryResult.isValid) {
          console.log('Token refresh retry failed, stopping refresh loop');
          this.stopRefreshLoop();
        }
      }
    }, 3 * 60 * 1000); // Check every 3 minutes
  }

  private stopRefreshLoop() {
    if (this.refreshTimer) {
      clearInterval(this.refreshTimer);
      this.refreshTimer = null;
    }
  }  
  private startPeriodicValidation() {
    // Check token validity every 5 minutes
    const VALIDATION_INTERVAL = 5 * 60 * 1000;
    
    this.validationInterval = setInterval(async () => {
      console.log('Periodic validation: checking token validity...');
      const result = await this.validateAndRefreshToken();
      if (!result.isValid) {
        console.log('Periodic validation: Token invalid, trying forced refresh...');
        const refreshResult = await this.validateAndRefreshToken(true);
        if (!refreshResult.isValid) {
          console.log('Periodic validation: Forced refresh failed, stopping refresh loop');
          this.stopRefreshLoop();
        }
      }
    }, VALIDATION_INTERVAL);
  }

  async validateAndRefreshToken(forceRefresh: boolean = false): Promise<{ isValid: boolean; token: string | null }> {
    try {
      if (this.isRefreshing) {
        console.log('Token refresh already in progress, waiting...');
        await new Promise(resolve => setTimeout(resolve, 1000));
        return { isValid: !!this.currentToken, token: this.currentToken };
      }

      this.isRefreshing = true;
      console.log('Validating token...');
      
      try {
        // Get the latest token from storage
        const token = await getAuthToken();
        if (!token) {
          console.log('No token available');
          return { isValid: false, token: null };
        }

        // If we already have this token in memory and we're not forcing a refresh,
        // we can assume it's still valid to reduce unnecessary API calls
        if (!forceRefresh && this.currentToken === token) {
          console.log('Using cached token validation');
          return { isValid: true, token };
        }

        // Check if we need to verify or force refresh
        if (!forceRefresh) {
          // Use the alternative verification method if needed
          const isValid = await verifyToken(token);
          if (isValid) {
            console.log('Token is valid');
            this.currentToken = token;
            return { isValid: true, token };
          }
          console.log('Token validation failed, attempting refresh');
        }
        
        // Token is invalid or refresh is forced, attempt to refresh
        const result = await refreshAccessToken();
        if (result.success && result.access_token) {
          console.log('Token refreshed successfully');
          this.currentToken = result.access_token;
          await storeTokens(result.access_token, result.refresh_token || '');
          return { isValid: true, token: result.access_token };
        }

        // Refresh failed
        console.log('Token refresh failed, clearing session');
        await this.clearSession();
        return { isValid: false, token: null };
      } finally {
        this.isRefreshing = false;
      }
    } catch (error) {
      console.error('Error in token validation:', error);
      this.isRefreshing = false;
      await this.clearSession();
      return { isValid: false, token: null };
    }
  }

  async getCurrentToken(): Promise<string | null> {
    if (!this.currentToken) {
      const { token } = await this.validateAndRefreshToken();
      return token;
    }
    return this.currentToken;
  }

  async clearSession(): Promise<void> {
    this.currentToken = null;
    this.stopRefreshLoop();
    await clearAuthTokens();
  }

  public initialize() {
    this.startPeriodicValidation();
    this.startRefreshLoop();
    return this;
  }
}
