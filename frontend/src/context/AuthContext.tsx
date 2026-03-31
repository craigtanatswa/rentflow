"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import type { AuthResponse, UserRole } from "@/types";

interface AuthUser {
  userId: number;
  name: string;
  email: string;
  role: UserRole;
  token: string;
  companyName?: string;
}

interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean;
  login: (authData: AuthResponse) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

/** Writes a client-accessible cookie with a 24-hour expiry. */
function setCookie(name: string, value: string, hours = 24) {
  const expires = new Date(Date.now() + hours * 60 * 60 * 1000).toUTCString();
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; expires=${expires}; SameSite=Lax`;
}

/** Deletes a cookie by setting its expiry to the past. */
function deleteCookie(name: string) {
  document.cookie = `${name}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax`;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    try {
      const token    = localStorage.getItem("rentflow_token");
      const userData = localStorage.getItem("rentflow_user");
      if (token && userData) {
        setUser({ ...JSON.parse(userData), token });
      }
    } catch {
      localStorage.removeItem("rentflow_token");
      localStorage.removeItem("rentflow_user");
      deleteCookie("rentflow_token");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = useCallback((authData: AuthResponse & { companyName?: string }) => {
    const userData: AuthUser = {
      userId: authData.userId,
      name:   authData.name,
      email:  authData.email,
      role:   authData.role,
      token:  authData.token,
      ...(authData.companyName != null && { companyName: authData.companyName }),
    };
    localStorage.setItem("rentflow_token", authData.token);
    localStorage.setItem("rentflow_user", JSON.stringify(userData));
    // Keep cookie in sync — middleware reads this for server-side route guards
    setCookie("rentflow_token", authData.token);
    setUser(userData);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("rentflow_token");
    localStorage.removeItem("rentflow_user");
    // Clear cookie so the middleware redirects correctly on next navigation
    deleteCookie("rentflow_token");
    setUser(null);
    router.push("/login");
  }, [router]);

  return (
    <AuthContext.Provider
      value={{ user, isLoading, login, logout, isAuthenticated: !!user }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
