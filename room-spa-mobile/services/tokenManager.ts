import { verifyToken, refreshAccessToken } from './tokenService';
import { getAuthToken, storeTokens, clearAuthTokens } from './storageService';

export class TokenManager {
  private static instance: TokenManager;
  private currentToken: string | null = null;
  private refreshToken: string | null = null;
  private refreshTimer: NodeJS.Timeout | null = null;
  private isRefreshing: boolean = false;

  private constructor() {

    this.startRefreshLoop();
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


    this.refreshTimer = setInterval(async () => {
      await this.validateAndRefreshToken();
    }, 5 * 60 * 1000);
  }

  private stopRefreshLoop() {
    if (this.refreshTimer) {
      clearInterval(this.refreshTimer);
      this.refreshTimer = null;
    }
  }
  async validateAndRefreshToken(forceRefresh: boolean = false): Promise<{ isValid: boolean; token: string | null }> {
    try {
      if (this.isRefreshing) {

        await new Promise(resolve => setTimeout(resolve, 1000));
        return { isValid: true, token: this.currentToken };
      }

      const token = await getAuthToken();
      if (!token) {
        return { isValid: false, token: null };
      }


      if (!forceRefresh && this.currentToken) {
        const isValid = await verifyToken(this.currentToken);
        if (isValid) {
          return { isValid: true, token: this.currentToken };
        }
      }


      this.isRefreshing = true;
      try {

        const isValid = await verifyToken(token);
        if (isValid && !forceRefresh) {
          this.currentToken = token;
          return { isValid: true, token };
        }


        const result = await refreshAccessToken();
        if (result.success && result.access_token) {
          this.currentToken = result.access_token;
          this.refreshToken = result.refresh_token || null;
          await storeTokens(result.access_token, result.refresh_token || '');
          return { isValid: true, token: result.access_token };
        }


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
}
