"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";

import { authClient } from "@/lib/auth-client";
import { useToast } from "@/lib/context/ToastContext";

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
  updateUser: (updatedData: Partial<User>) => void;
  logout: () => void;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isAuthModalOpen: boolean;
  authModalMode: 'signin' | 'register';
  openAuthModal: (mode?: 'signin' | 'register', onSuccess?: () => void) => void;
  closeAuthModal: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const toast = useToast();
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Global Auth Modal state
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'signin' | 'register'>('signin');
  const [authSuccessCallback, setAuthSuccessCallback] = useState<(() => void) | null>(null);

  const openAuthModal = (mode: 'signin' | 'register' = 'signin', onSuccess?: () => void) => {
    setAuthModalMode(mode);
    if (onSuccess) {
      setAuthSuccessCallback(() => onSuccess);
    } else {
      setAuthSuccessCallback(null);
    }
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
    setAuthSuccessCallback(null);
  };

  const API_BASE_URL =
    process.env.NEXT_PUBLIC_SERVER_API_URL || "http://localhost:5000/api/v1";

  // Load user from localStorage or Better Auth session on mount
  useEffect(() => {
    const syncSession = async () => {
      // 1. Check if token was passed via URL query params (from OAuth redirect)
      let incomingToken: string | null = null;
      if (typeof window !== "undefined") {
        const searchParams = new URLSearchParams(window.location.search);
        const urlToken = searchParams.get("token") || searchParams.get("session_token");
        if (urlToken) {
          incomingToken = urlToken;
          // Clean token from URL query params
          searchParams.delete("token");
          searchParams.delete("session_token");
          const cleanQuery = searchParams.toString()
            ? `?${searchParams.toString()}`
            : "";
          window.history.replaceState(
            {},
            document.title,
            window.location.pathname + cleanQuery + window.location.hash
          );
        }
      }

      // If we have an incoming token from OAuth redirect:
      if (incomingToken) {
        localStorage.setItem("terravo_token", incomingToken);
        setToken(incomingToken);

        // Fetch user profile with this token
        try {
          const userRes = await fetch(`${API_BASE_URL}/auth/me`, {
            headers: {
              Authorization: `Bearer ${incomingToken}`,
            },
          });
          if (userRes.ok) {
            const resJson = await userRes.json();
            const u = resJson.data;
            if (u) {
              const activeUser: User = {
                id: u.id,
                name: u.name,
                email: u.email,
                avatar: u.avatar || u.image,
                role: u.role || "USER",
                phone: u.phone,
                country: u.country,
                createdAt: u.createdAt,
              };
              setUser(activeUser);
              localStorage.setItem("terravo_user", JSON.stringify(activeUser));
              toast.success(
                "Signed in successfully",
                `Welcome back, ${activeUser.name || 'Traveler'}!`
              );
              setIsLoading(false);
              return;
            }
          }
        } catch (err) {
          console.warn("Failed to fetch user profile with OAuth token:", err);
        }
      }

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

      toast.success(
        "Signed in successfully",
        `Welcome back, ${userData.name || 'Traveler'}!`
      );

      setIsAuthModalOpen(false);
      if (authSuccessCallback) {
        const cb = authSuccessCallback;
        setAuthSuccessCallback(null);
        setTimeout(() => cb(), 50);
      }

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

      toast.success(
        "Account created successfully",
        "Please check your email to verify your account."
      );

      // Registration successful — no token yet, user must verify email first
      return { success: true };
    } catch {
      return { success: false, error: "Network error. Please try again." };
    }
  };

  const updateUser = (updatedData: Partial<User>) => {
    setUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, ...updatedData };
      localStorage.setItem("terravo_user", JSON.stringify(updated));
      return updated;
    });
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
    localStorage.removeItem("terravo_wishlist_keys");
    localStorage.removeItem("terravo_wishlist_items");
    localStorage.removeItem("travello_wishlist_keys");
    localStorage.removeItem("travello_wishlist_items");
    toast.info("Signed out", "You have been safely signed out.");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        login,
        register,
        updateUser,
        logout,
        isAuthenticated: !!user && !!token,
        isAdmin: !!user && !!token && user.role === "ADMIN",
        isAuthModalOpen,
        authModalMode,
        openAuthModal,
        closeAuthModal,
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
