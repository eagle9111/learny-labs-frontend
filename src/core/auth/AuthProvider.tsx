'use client';
import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User } from '@/features/auth/interfaces/auth.interface';
import { authService } from '@/features/auth/services/auth.service';

export interface AuthContextType {
  user: User | null;
  loading: boolean;
  refreshUser: () => Promise<void>;
  logoutUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({ 
  user: null, 
  loading: true, 
  refreshUser: async () => {},
  logoutUser: async () => {} 
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchUser = async () => {
    // If the non-HttpOnly logged_in cookie isn't present, we know there are no valid tokens
    // so we skip the unnecessary API call completely.
    if (typeof document !== 'undefined' && !document.cookie.includes('logged_in=true')) {
      setLoading(false);
      setUser(null);
      return;
    }

    try {
      setLoading(true);
      const data = await authService.getCurrentUser();
      setUser(data);
    } catch (error) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const logoutUser = async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error('Logout failed', error);
    } finally {
      // Clear client-side cookie
      if (typeof document !== 'undefined') {
        document.cookie = "logged_in=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax; Secure";
      }
      setUser(null);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, refreshUser: fetchUser, logoutUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
