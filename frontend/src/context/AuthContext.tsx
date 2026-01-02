import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import api, { setAuthToken } from '../lib/api';

type User = { id: number; email: string; role: string };

type AuthContextValue = {
  user: User | null;
  token: string | null;
  login: (token: string, userId: number, email: string, role: string) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem('auth');
    if (stored) {
      const parsed = JSON.parse(stored);
      setUser(parsed.user);
      setToken(parsed.token);
      setAuthToken(parsed.token);
    }
  }, []);

  const login = (token: string, userId: number, email: string, role: string) => {
    const usr = { id: userId, email, role };
    setUser(usr);
    setToken(token);
    setAuthToken(token);
    localStorage.setItem('auth', JSON.stringify({ user: usr, token }));
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    setAuthToken(undefined);
    localStorage.removeItem('auth');
  };

  return <AuthContext.Provider value={{ user, token, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
