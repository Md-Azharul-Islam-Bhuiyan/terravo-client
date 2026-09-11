"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/context/AuthContext";
import { signIn } from "@/lib/auth-client";
import {
  FaEnvelope,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaPlane,
  FaGoogle,
  FaGithub,
  FaClock,
} from "react-icons/fa";
import Topbar from "@/components/common/Topbar";
import Navbar from "@/components/common/Navbar";
import Footer from "@/components/common/Footer";

import logo from "@/assets/terravo2.png";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_SERVER_API_URL || "http://localhost:5000/api/v1";

export default function SignInClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectParam = searchParams?.get("redirect");
  const reasonParam = searchParams?.get("reason");
  const { login, isAuthenticated, isAdmin } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState<
    "google" | "github" | null
  >(null);
  const [resendSuccess, setResendSuccess] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      if (redirectParam) {
        router.push(redirectParam);
      } else {
        router.push(isAdmin ? "/admin" : "/dashboard");
      }
    }
  }, [isAuthenticated, isAdmin, redirectParam, router]);

  const isVerificationError = error.toLowerCase().includes("verify");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setResendSuccess(false);
    setIsLoading(true);

    const result = await login(email, password);

    if (result.success) {
      // Small delay to let AuthContext update
      setTimeout(() => {
        const storedUser = JSON.parse(
          localStorage.getItem("terravo_user") ||
            localStorage.getItem("travello_user") ||
            "{}",
        );
        if (storedUser.role === "ADMIN") {
          router.push("/admin");
        } else if (redirectParam) {
          router.push(redirectParam);
        } else {
          router.push("/dashboard");
        }
      }, 100);
    } else {
      setError(result.error || "Login failed");
    }

    setIsLoading(false);
  };

  const handleResendVerification = async () => {
    if (!email) {
      setError("Enter your email above first");
      return;
    }

    try {
      await fetch(`${API_BASE_URL}/auth/resend-verification`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      setResendSuccess(true);
      setError("");
    } catch {
      setError("Failed to resend verification email");
    }
  };

  const handleSocialLogin = async (provider: "google" | "github") => {
    setError("");
    setResendSuccess(false);
    setSocialLoading(provider);

    try {
      const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
      const targetPath = redirectParam ? (redirectParam.startsWith("/") ? redirectParam : `/${redirectParam}`) : "/";
      await signIn.social({ provider, callbackURL: `${origin}${targetPath}` });
    } catch {
      setError(`Failed to sign in with ${provider}`);
      setSocialLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950">
      <Topbar />
      <Navbar />

      <main className="flex items-center justify-center min-h-[70vh] px-4 py-16">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 mb-4 group"
            >
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-500 to-rose-500 p-0.5 flex items-center justify-center shadow-xl shadow-blue-500/20 group-hover:scale-105 transition-transform duration-300">
                <div className="w-full h-full bg-white dark:bg-slate-950 rounded-[14px] flex items-center justify-center overflow-hidden">
                  <img
                    src={logo.src}
                    alt="Terravo logo"
                    className="w-full h-full object-cover rounded-xl"
                  />
                </div>
              </div>
            </Link>
            <h1 className="text-2xl font-black text-gray-900 dark:text-white">
              Welcome Back
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Sign in to access your bookings and saved trips
            </p>
          </div>

          <div className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xl">
            {reasonParam === "inactivity" && (
              <div className="mb-4 p-3.5 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-600 dark:text-amber-400 text-xs font-semibold flex items-start gap-2.5">
                <FaClock className="text-amber-500 flex-shrink-0 mt-0.5 text-sm" />
                <div>
                  <span className="font-bold block">Session Expired</span>
                  <span className="font-normal text-[11px] opacity-90 block mt-0.5">
                    You were signed out due to 15 minutes of inactivity in the
                    admin panel. Please sign in again.
                  </span>
                </div>
              </div>
            )}

            {error && (
              <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-500 text-xs font-medium">
                {error}
                {isVerificationError && (
                  <button
                    onClick={handleResendVerification}
                    className="block mt-2 text-blue-500 hover:text-blue-400 font-bold underline"
                  >
                    Resend verification email
                  </button>
                )}
              </div>
            )}

            {resendSuccess && (
              <div className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-500 text-xs font-medium">
                Verification email sent! Check your inbox.
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-1.5">
                  Email
                </label>
                <div className="relative">
                  <FaEnvelope className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="traveler@example.com"
                    className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl pl-10 pr-4 py-3 text-sm text-gray-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <FaLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl pl-10 pr-12 py-3 text-sm text-gray-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                  >
                    {showPassword ? (
                      <FaEyeSlash size={14} />
                    ) : (
                      <FaEye size={14} />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-sm rounded-xl shadow-lg shadow-blue-600/20 hover:shadow-blue-600/40 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? "Signing in..." : "Sign In"}
              </button>
            </form>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200 dark:border-slate-800" />
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="bg-slate-100 dark:bg-slate-900 px-3 text-slate-500 dark:text-slate-400 font-medium">
                  Or continue with
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => handleSocialLogin("google")}
                disabled={socialLoading !== null}
                className="flex items-center justify-center gap-2 py-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-medium text-gray-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 transition-all disabled:opacity-50"
              >
                <FaGoogle className="text-[#ea4335] text-sm" />
                {socialLoading === "google" ? "Connecting..." : "Google"}
              </button>
              <button
                onClick={() => handleSocialLogin("github")}
                disabled={socialLoading !== null}
                className="flex items-center justify-center gap-2 py-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-medium text-gray-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 transition-all disabled:opacity-50"
              >
                <FaGithub className="text-gray-900 dark:text-white text-sm" />
                {socialLoading === "github" ? "Connecting..." : "GitHub"}
              </button>
            </div>

            <div className="mt-6 text-center">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Don&apos;t have an account?{" "}
                <Link
                  href="/register"
                  className="font-bold text-blue-500 hover:text-blue-400 transition-colors"
                >
                  Create one
                </Link>
              </p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
