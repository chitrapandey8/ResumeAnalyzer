import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { ApiError, authApi, setStoredToken, setUnauthorizedHandler } from '../lib/api';
import type { User } from '../types/api';

const STORAGE_KEY = 'resumepulse_user';

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  initializing: boolean;
  signin: (payload: { email: string; password: string }) => Promise<User>;
  signup: (payload: {
    username: string;
    email: string;
    password: string;
  }) => Promise<User>;
  logout: () => Promise<void>;
  clearLocalSession: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function readStoredUser(): User | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as User;
    if (parsed && parsed.email && parsed.username) return parsed;
    return null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => readStoredUser());
  const [initializing, setInitializing] = useState(true);

  const persistUser = useCallback((next: User | null) => {
    setUser(next);
    if (next) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } else {
      localStorage.removeItem(STORAGE_KEY);
      setStoredToken(null);
    }
  }, []);

  const clearLocalSession = useCallback(() => {
    persistUser(null);
  }, [persistUser]);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      persistUser(null);
    });
    return () => setUnauthorizedHandler(null);
  }, [persistUser]);

  // Verify live cookie session with backend /api/me on app boot
  useEffect(() => {
    let active = true;
    const verifySession = async () => {
      try {
        const res = await authApi.me();
        if (active && res?.user) {
          persistUser(res.user);
        }
      } catch (err) {
        if (!active) return;
        // Clear stale local state when backend explicitly rejects token
        if (err instanceof ApiError && err.status === 401) {
          persistUser(null);
        }
      } finally {
        if (active) setInitializing(false);
      }
    };
    void verifySession();
    return () => {
      active = false;
    };
  }, [persistUser]);

  const signin = useCallback(
    async (payload: { email: string; password: string }) => {
      const res = await authApi.signin(payload);
      if (res.token) setStoredToken(res.token);
      persistUser(res.user);
      return res.user;
    },
    [persistUser]
  );

  const signup = useCallback(
    async (payload: { username: string; email: string; password: string }) => {
      const res = await authApi.signup(payload);
      if (res.token) setStoredToken(res.token);
      persistUser(res.user);
      return res.user;
    },
    [persistUser]
  );

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // Clear client state even if token already expired or Redis is unreachable
    } finally {
      persistUser(null);
    }
  }, [persistUser]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      initializing,
      signin,
      signup,
      logout,
      clearLocalSession,
    }),
    [user, initializing, signin, signup, logout, clearLocalSession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
