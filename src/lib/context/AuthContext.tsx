"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";

import { authClient } from "@/lib/auth-client";

interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  country?: string;
  avatar?: string;
  role?: string;
  createdAt?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (
    email: string,
    password: string,
  ) => Promise<{ success: boolean; error?: string }>;
  register: (data: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    country?: string;
  }) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  isAuthenticated: boolean;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const API_BASE_URL =
    process.env.NEXT_PUBLIC_SERVER_API_URL || "http://localhost:5000/api/v1";

  // Load user from localStorage or Better Auth session on mount
  useEffect(() => {
    const syncSession = async () => {
      const storedToken =
        localStorage.getItem("terravo_token") ||
        localStorage.getItem("travello_token");
      const storedUser =
        localStorage.getItem("terravo_user") ||
        localStorage.getItem("travello_user");

      if (storedToken && storedUser) {
        try {
          setToken(storedToken);
          setUser(JSON.parse(storedUser));
        } catch {
          // ignore corrupted local storage
        }
      }

      // Check Better Auth active session (handles Google OAuth callback)
      try {
        const sessionRes = await authClient.getSession();
        if (sessionRes?.data?.user) {
          const u = sessionRes.data.user as any;
          const s = sessionRes.data.session;
          const activeUser: User = {
            id: u.id,
            name: u.name,
            email: u.email,
            avatar: u.image || u.avatar,
            role: u.role || "USER",
            createdAt: u.createdAt
              ? new Date(u.createdAt).toISOString()
              : undefined,
          };
          const activeToken = s?.token || storedToken || "oauth-session";
          setUser(activeUser);
          setToken(activeToken);
          localStorage.setItem("terravo_token", activeToken);
          localStorage.setItem("terravo_user", JSON.stringify(activeUser));
        }
      } catch (err) {
        console.warn("Better Auth session check:", err);
      } finally {
        setIsLoading(false);
      }
    };

    syncSession();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        return { success: false, error: data.message || "Login failed" };
      }

      const { user: userData, token: authToken } = data.data;
      setUser(userData);
      setToken(authToken);
      localStorage.setItem("terravo_token", authToken);
      localStorage.setItem("terravo_user", JSON.stringify(userData));

      return { success: true };
    } catch (error) {
      return { success: false, error: "Network error. Please try again." };
    }
  };

  const register = async (payload: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    country?: string;
  }) => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        return { success: false, error: data.message || "Registration failed" };
      }

      // Registration successful — no token yet, user must verify email first
      return { success: true };
    } catch {
      return { success: false, error: "Network error. Please try again." };
    }
  };

  const logout = async () => {
    try {
      await authClient.signOut();
    } catch {
      // ignore
    }
    setUser(null);
    setToken(null);
    localStorage.removeItem("terravo_token");
    localStorage.removeItem("terravo_user");
    localStorage.removeItem("travello_token");
    localStorage.removeItem("travello_user");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        login,
        register,
        logout,
        isAuthenticated: !!user && !!token,
        isAdmin: !!user && !!token && user.role === "ADMIN",
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
