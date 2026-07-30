import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { authService } from '@/services/authService';
import type { LoginRequest, RegisterRequest, UtilisateurDTO } from '@/types';
import {
  getToken,
  clearTokens,
  setToken,
} from '@/api/axios';
import { STORAGE_KEYS } from '@/constants';

interface AuthContextValue {
  user: UtilisateurDTO | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (credentials: LoginRequest) => Promise<void>;
  registerRestaurant: (payload: RegisterRequest) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UtilisateurDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const queryClient = useQueryClient();

  useEffect(() => {
    const init = async () => {
      const token = getToken(STORAGE_KEYS.ACCESS_TOKEN);
      if (token) {
        const stored = authService.getStoredUser();
        if (stored) {
          setUser(stored);
        }
        try {
          const profile = await authService.getProfile();
          setUser(profile);
          setToken(STORAGE_KEYS.USER, JSON.stringify(profile));
        } catch {
          clearTokens();
          setUser(null);
        }
      }
      setLoading(false);
    };
    init();
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      isAuthenticated: !!user,
      login: async (credentials) => {
        const data = await authService.login(credentials);
        if (data.user) setUser(data.user);
        else {
          const profile = await authService.getProfile();
          setUser(profile);
        }
      },
      registerRestaurant: async (payload) => {
        await authService.registerRestaurant(payload);
      },
      logout: async () => {
        try {
          await authService.logout();
        } finally {
          // Local session state must be wiped even if the backend call
          // fails (offline, expired token, etc.) so the UI always falls
          // back to the logged-out state and redirects to /login.
          queryClient.clear();
          setUser(null);
        }
      },
      refreshUser: async () => {
        const profile = await authService.getProfile();
        setUser(profile);
        setToken(STORAGE_KEYS.USER, JSON.stringify(profile));
      },
    }),
    [user, loading, queryClient]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
