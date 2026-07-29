import { fetchData } from '../api';
import { AuthResponse, DevTokenRequest, DevTokenResponse, GoogleLoginRequest } from '../types';
import { setAuthData, clearAuthData } from '../auth';

export class AuthService {
  /**
   * Login using Google idToken
   */
  static async loginGoogle(request: GoogleLoginRequest): Promise<AuthResponse> {
    const response = await fetchData<AuthResponse>('/base/auth/google', {
      method: 'POST',
      body: JSON.stringify(request),
    });

    if (response && response.accessToken) {
      setAuthData(response.accessToken, JSON.stringify(response.user), response.refreshToken);
    }
    
    return response;
  }

  static getMe(): Promise<AuthResponse['user']> {
    return fetchData<AuthResponse['user']>('/base/auth/me');
  }

  /**
   * Logout user and clear tokens
   */
  static async logout(): Promise<void> {
    try {
      await fetchData('/base/auth/logout', {
        method: 'POST',
      });
    } catch (error) {
      console.error('Logout API failed:', error);
    } finally {
      clearAuthData();
    }
  }

  /**
   * DEV ONLY: Get list of businesses to bypass login
   */
  static async getDevBusinesses(): Promise<{ id: string; companyName: string; email: string }[]> {
    return await fetchData<{ id: string; companyName: string; email: string }[]>('/base/auth/dev-businesses');
  }

  /**
   * DEV ONLY: Login using a selected businessId
   */
  static async loginDev(request: DevTokenRequest): Promise<DevTokenResponse> {
    const response = await fetchData<DevTokenResponse>('/base/auth/dev-token', {
      method: 'POST',
      body: JSON.stringify(request),
    });

    if (response && response.accessToken) {
      const mockUser = {
        id: response.businessId,
        email: response.email,
        companyName: response.companyName,
        avatarUrl: '',
        principalType: 'TENANT' as const,
        businessId: response.businessId,
        memberId: null,
        roles: ['ADMIN' as const],
      };
      setAuthData(response.accessToken, JSON.stringify(mockUser), response.refreshToken);
    }

    return response;
  }
}
