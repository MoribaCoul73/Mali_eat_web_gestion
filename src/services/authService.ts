import { apiClient } from '@/api/axios';
import { API_ENDPOINTS, STORAGE_KEYS, USER_TYPE } from '@/constants';
import type {
  AuthResponse,
  ChangePasswordRequest,
  LoginRequest,
  RegisterRequest,
  UtilisateurDTO,
} from '@/types';
import { setToken, clearTokens, getToken } from '@/api/axios';
import { notificationService } from '@/services/notificationService';

function storeAuthData(data: AuthResponse): void {
  const accessToken = data.access_token ?? data.accessToken;
  const refreshToken = data.refresh_token ?? data.refreshToken;
  if (accessToken) setToken(STORAGE_KEYS.ACCESS_TOKEN, accessToken);
  if (refreshToken) setToken(STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
  if (data.user) {
    setToken(STORAGE_KEYS.USER, JSON.stringify(data.user));
  }
}

export const authService = {
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    const data = await apiClient.post<AuthResponse>(
      API_ENDPOINTS.AUTH.LOGIN,
      credentials
    );
    storeAuthData(data);
    return data;
  },

  async logout(): Promise<void> {
    try {
      await apiClient.post(API_ENDPOINTS.AUTH.LOGOUT);
    } finally {
      clearTokens();
      notificationService.clearAll();
    }
  },

  async refreshToken(refreshToken: string): Promise<AuthResponse> {
    const data = await apiClient.post<AuthResponse>(
      API_ENDPOINTS.AUTH.REFRESH,
      { refresh_token: refreshToken }
    );
    storeAuthData(data);
    return data;
  },

  async registerRestaurant(
    payload: RegisterRequest
  ): Promise<AuthResponse> {
    const data = await apiClient.post<AuthResponse>(
      API_ENDPOINTS.AUTH.REGISTER_RESTAURANT,
      { ...payload, userType: USER_TYPE.RESTAURANT }
    );
    return data;
  },

  async registerDriver(payload: RegisterRequest): Promise<AuthResponse> {
    const data = await apiClient.post<AuthResponse>(
      API_ENDPOINTS.AUTH.REGISTER_DRIVER,
      { ...payload, userType: USER_TYPE.DRIVER }
    );
    return data;
  },

  async registerClient(payload: RegisterRequest): Promise<AuthResponse> {
    const data = await apiClient.post<AuthResponse>(
      API_ENDPOINTS.AUTH.REGISTER_CLIENT,
      { ...payload, userType: USER_TYPE.CLIENT }
    );
    return data;
  },

  async requestOtp(emailOrPhone: string): Promise<string> {
    return apiClient.post<string>(
      `${API_ENDPOINTS.OTP.REQUEST}?emailOrPhone=${encodeURIComponent(emailOrPhone)}`
    );
  },

  async verifyOtp(emailOrPhone: string, otp: string): Promise<AuthResponse> {
    const data = await apiClient.post<AuthResponse>(
      `${API_ENDPOINTS.OTP.VERIFY}?emailOrPhone=${encodeURIComponent(emailOrPhone)}&otp=${encodeURIComponent(otp)}`
    );
    return data;
  },

  async resendOtp(payload: Record<string, string>): Promise<string> {
    return apiClient.post<string>(API_ENDPOINTS.OTP.RESEND, payload);
  },

  async resetPassword(
    emailOrPhone: string,
    resetToken: string,
    nouveauMotDePasse: string
  ): Promise<string> {
    return apiClient.post<string>(
      `${API_ENDPOINTS.OTP.RESET_PASSWORD}?emailOrPhone=${encodeURIComponent(emailOrPhone)}&resetToken=${encodeURIComponent(resetToken)}&nouveauMotDePasse=${encodeURIComponent(nouveauMotDePasse)}`
    );
  },

  async getProfile(): Promise<UtilisateurDTO> {
    return apiClient.get<UtilisateurDTO>(API_ENDPOINTS.PROFILE);
  },

  async changePassword(payload: ChangePasswordRequest): Promise<string> {
    return apiClient.put<string>(
      API_ENDPOINTS.AUTH.CHANGE_PASSWORD,
      payload
    );
  },

  getStoredUser(): UtilisateurDTO | null {
    const raw = getToken(STORAGE_KEYS.USER);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as UtilisateurDTO;
    } catch {
      return null;
    }
  },

  isAuthenticated(): boolean {
    return !!getToken(STORAGE_KEYS.ACCESS_TOKEN);
  },
};
