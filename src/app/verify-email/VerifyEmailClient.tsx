"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  FaEnvelope,
  FaCheckCircle,
  FaExclamationTriangle,
  FaPlane,
  FaSpinner,
  FaShieldAlt,
  FaPaperPlane,
  FaArrowRight,
  FaCheck,
  FaClock,
} from "react-icons/fa";
import { HiSparkles } from "react-icons/hi";
import Topbar from "@/components/common/Topbar";
import Navbar from "@/components/common/Navbar";
import Footer from "@/components/common/Footer";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_SERVER_API_URL || "http://localhost:5000/api/v1";

export default function VerifyEmailClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const emailParam = searchParams.get("email");

  const [email, setEmail] = useState(emailParam || "");
  const [codeDigits, setCodeDigits] = useState<string[]>([
    "",
    "",
    "",
    "",
    "",
    "",
  ]);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [status, setStatus] = useState<
    "loading" | "success" | "error" | "form"
  >(token ? "loading" : "form");
  const [message, setMessage] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [verifySuccess, setVerifySuccess] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [successCountdown, setSuccessCountdown] = useState(5);

  const verifyWithToken = useCallback(async (verifyToken: string) => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/verify-email`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: verifyToken }),
      });
      const data = await res.json();

      if (data.success) {
        setStatus("success");
        setMessage(data.message || "Email verified successfully!");
      } else {
        setStatus("error");
        setMessage(data.message || "Verification failed");
      }
    } catch {
      setStatus("error");
      setMessage("Something went wrong. Please try again.");
    }
  }, []);

  useEffect(() => {
    if (token) {
      verifyWithToken(token);
    }
  }, [token, verifyWithToken]);

  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(
        () => setResendCooldown(resendCooldown - 1),
        1000,
      );
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);

  // Auto-redirect countdown after success
  useEffect(() => {
    if (status === "success" && successCountdown > 0) {
      const timer = setTimeout(
        () => setSuccessCountdown(successCountdown - 1),
        1000,
      );
      return () => clearTimeout(timer);
    }
    if (status === "success" && successCountdown === 0) {
      router.push("/signin");
    }
  }, [status, successCountdown, router]);

  const triggerVerification = useCallback(
    async (codeToVerify: string) => {
      if (isVerifying || verifySuccess || codeToVerify.length !== 6) return;
      setIsVerifying(true);
      setMessage("");

      try {
        const res = await fetch(`${API_BASE_URL}/auth/verify-email`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code: codeToVerify, email }),
        });
        const data = await res.json();

        if (data.success) {
          setVerifySuccess(true);
          // Wait for the button success checkmark animation, then smoothly advance to next state
          setTimeout(() => {
            setStatus("success");
            setMessage(data.message || "Email verified successfully!");
          }, 850);
        } else {
          setIsVerifying(false);
          setMessage(
            data.message ||
              "Verification failed. Please check the code and try again.",
          );
        }
      } catch {
        setIsVerifying(false);
        setMessage("Something went wrong. Please try again.");
      }
    },
    [isVerifying, verifySuccess, email],
  );

  // Handle individual digit input
  const handleDigitChange = (index: number, value: string) => {
    if (isVerifying || verifySuccess) return;

    if (value.length > 1) {
      // Handle paste of full code
      const pastedDigits = value.replace(/\D/g, "").slice(0, 6).split("");
      const newDigits = [...codeDigits];
      pastedDigits.forEach((d, i) => {
        if (i + index < 6) newDigits[i + index] = d;
      });
      setCodeDigits(newDigits);
      const nextFocus = Math.min(index + pastedDigits.length, 5);
      inputRefs.current[nextFocus]?.focus();

      // Automatically process if all 6 digits filled
      if (newDigits.every((d) => d !== "") && newDigits.join("").length === 6) {
        triggerVerification(newDigits.join(""));
      }
      return;
    }

    const digit = value.replace(/\D/g, "");
    const newDigits = [...codeDigits];
    newDigits[index] = digit;
    setCodeDigits(newDigits);

    if (digit && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    // Automatically process when 6th digit entered
    if (newDigits.every((d) => d !== "") && newDigits.join("").length === 6) {
      triggerVerification(newDigits.join(""));
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (isVerifying || verifySuccess) return;
    if (e.key === "Backspace" && !codeDigits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleCodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = codeDigits.join("");
    if (code.length !== 6) return;
    triggerVerification(code);
  };

  const handleResend = async () => {
    if (!email || resendCooldown > 0) return;

    try {
      await fetch(`${API_BASE_URL}/auth/resend-verification`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      setResendCooldown(60);
      setMessage("A new verification email has been sent.");
      setStatus("form");
    } catch {
      setMessage("Failed to resend email. Try again.");
    }
  };

  const maskedEmail = email
    ? email.replace(
        /^(.{2})(.*)(@.*)$/,
        (_, a, b, c) => a + "*".repeat(Math.min(b.length, 6)) + c,
      )
    : "";

  const isCodeComplete = codeDigits.every((d) => d !== "");

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950">
      <Topbar />
      <Navbar />

      <main className="relative flex items-center justify-center min-h-[80vh] px-4 py-20 overflow-hidden">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-20 left-10 w-72 h-72 bg-blue-600/5 rounded-full blur-3xl animate-pulse"></div>
          <div
            className="absolute bottom-20 right-10 w-96 h-96 bg-indigo-600/5 rounded-full blur-3xl animate-pulse"
            style={{ animationDelay: "1s" }}
          ></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-br from-blue-500/3 to-purple-500/3 rounded-full blur-3xl"></div>

          {/* Floating decorative dots */}
          <div
            className="absolute top-32 right-1/4 w-2 h-2 bg-blue-400/30 rounded-full animate-bounce"
            style={{ animationDelay: "0.5s" }}
          ></div>
          <div
            className="absolute top-48 left-1/3 w-1.5 h-1.5 bg-indigo-400/30 rounded-full animate-bounce"
            style={{ animationDelay: "1.2s" }}
          ></div>
          <div
            className="absolute bottom-40 right-1/3 w-2.5 h-2.5 bg-purple-400/20 rounded-full animate-bounce"
            style={{ animationDelay: "0.8s" }}
          ></div>
        </div>

        <div className="relative z-10 w-full max-w-lg">
          {/* ========== SUCCESS STATE ========== */}
          {status === "success" && (
            <div className="text-center animate-fade-in">
              {/* Success Animation Circle */}
              <div className="relative w-28 h-28 mx-auto mb-8">
                <div className="absolute inset-0 bg-emerald-500/20 rounded-full animate-ping"></div>
                <div className="absolute inset-2 bg-emerald-500/10 rounded-full animate-pulse"></div>
                <div className="relative w-full h-full bg-gradient-to-br from-emerald-500 to-teal-600 rounded-full flex items-center justify-center shadow-2xl shadow-emerald-500/30">
                  <FaCheckCircle className="text-white text-4xl" />
                </div>
              </div>

              <div className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-full mb-4">
                <HiSparkles className="text-emerald-400 text-sm" />
                <span className="text-emerald-400 text-xs font-bold uppercase tracking-widest">
                  Verified
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white mb-3">
                You&apos;re All Set!
              </h1>
              <p className="text-slate-500 dark:text-slate-400 text-sm mb-2 max-w-sm mx-auto">
                {message}
              </p>
              <p className="text-slate-400 dark:text-slate-500 text-xs mb-8">
                Redirecting to sign in page in{" "}
                <span className="font-bold text-blue-500">
                  {successCountdown}s
                </span>
                ...
              </p>

              <div className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-xl max-w-sm mx-auto">
                <div className="space-y-3 mb-6">
                  <div className="flex items-center gap-3 text-sm">
                    <div className="w-7 h-7 rounded-lg bg-emerald-500/10 flex items-center justify-center flex-shrink-0">
                      <FaCheckCircle className="text-emerald-500 text-xs" />
                    </div>
                    <span className="text-slate-700 dark:text-slate-300 text-xs font-medium">
                      Email address confirmed
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <div className="w-7 h-7 rounded-lg bg-emerald-500/10 flex items-center justify-center flex-shrink-0">
                      <FaShieldAlt className="text-emerald-500 text-xs" />
                    </div>
                    <span className="text-slate-700 dark:text-slate-300 text-xs font-medium">
                      Account secured & activated
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <div className="w-7 h-7 rounded-lg bg-blue-500/10 flex items-center justify-center flex-shrink-0">
                      <FaPlane className="text-blue-500 text-xs" />
                    </div>
                    <span className="text-slate-700 dark:text-slate-300 text-xs font-medium">
                      Ready to explore the world
                    </span>
                  </div>
                </div>

                <Link
                  href="/signin"
                  className="w-full flex items-center justify-center gap-2 py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-sm rounded-xl shadow-lg shadow-blue-600/20 hover:shadow-blue-600/40 hover:scale-[1.02] active:scale-[0.98] transition-all"
                >
                  <span>Continue to Sign In</span>
                  <FaArrowRight className="text-xs" />
                </Link>
              </div>
            </div>
          )}

          {/* ========== LOADING STATE ========== */}
          {status === "loading" && (
            <div className="text-center animate-fade-in">
              <div className="relative w-24 h-24 mx-auto mb-8">
                <div className="absolute inset-0 border-4 border-slate-200 dark:border-slate-800 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-transparent border-t-blue-500 rounded-full animate-spin"></div>
                <div className="absolute inset-4 bg-slate-100 dark:bg-slate-900 rounded-full flex items-center justify-center">
                  <FaEnvelope className="text-blue-500 text-xl animate-pulse" />
                </div>
              </div>

              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                Verifying Your Email
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Please wait while we confirm your identity...
              </p>

              {/* Animated Progress Bar */}
              <div className="mt-6 max-w-xs mx-auto">
                <div className="h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full animate-progress-bar"></div>
                </div>
              </div>
            </div>
          )}

          {/* ========== ERROR STATE ========== */}
          {status === "error" && (
            <div className="text-center animate-fade-in">
              <div className="relative w-24 h-24 mx-auto mb-8">
                <div className="absolute inset-0 bg-rose-500/10 rounded-full animate-pulse"></div>
                <div className="relative w-full h-full bg-gradient-to-br from-rose-500 to-pink-600 rounded-full flex items-center justify-center shadow-2xl shadow-rose-500/20">
                  <FaExclamationTriangle className="text-white text-3xl" />
                </div>
              </div>

              <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-3">
                Verification Failed
              </h2>
              <p className="text-sm text-rose-500 dark:text-rose-400 mb-8 max-w-sm mx-auto font-medium">
                {message}
              </p>

              <div className="flex flex-col sm:flex-row gap-3 justify-center max-w-sm mx-auto">
                <button
                  onClick={() => {
                    setStatus("form");
                    setCodeDigits(["", "", "", "", "", ""]);
                  }}
                  className="flex-1 py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-sm rounded-xl shadow-lg shadow-blue-600/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
                >
                  Try Again
                </button>
                <button
                  onClick={handleResend}
                  disabled={resendCooldown > 0}
                  className="flex-1 py-3.5 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-gray-900 dark:text-white font-bold text-sm rounded-xl transition-all disabled:opacity-50"
                >
                  {resendCooldown > 0
                    ? `Resend (${resendCooldown}s)`
                    : "Resend Code"}
                </button>
              </div>
            </div>
          )}

          {/* ========== FORM STATE ========== */}
          {status === "form" && (
            <div className="animate-fade-in w-full max-w-md mx-auto">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-3xl p-8 sm:p-10 shadow-xl shadow-slate-200/50 dark:shadow-slate-950/50">
                {/* Clean Centered Icon */}
                <div className="w-14 h-14 mx-auto mb-6 rounded-2xl bg-blue-50 dark:bg-blue-950/60 border border-blue-100 dark:border-blue-900/50 flex items-center justify-center text-blue-600 dark:text-blue-400 shadow-sm">
                  <FaEnvelope className="text-xl" />
                </div>

                {/* Heading & Subtitle */}
                <div className="text-center mb-6">
                  <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
                    Verify your email
                  </h1>
                  <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                    We sent a 6-digit confirmation code to
                  </p>
                  <div className="mt-2 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 text-xs font-semibold text-slate-800 dark:text-slate-200 max-w-full truncate">
                    <span className="truncate">
                      {email || "your@email.com"}
                    </span>
                  </div>
                  <p className="mt-2 text-[11px] text-amber-600 dark:text-amber-400 font-medium flex items-center justify-center gap-1.5">
                    <FaClock className="text-[10px]" />
                    <span>Verification code and link expire in 15 minutes</span>
                  </p>
                </div>

                {/* Feedback Message */}
                {message && (
                  <div className="mb-6 p-3 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/50 rounded-xl flex items-center gap-2 text-xs font-medium text-blue-700 dark:text-blue-300">
                    <FaCheckCircle className="flex-shrink-0 text-blue-500" />
                    <span>{message}</span>
                  </div>
                )}

                {/* OTP Form */}
                <form onSubmit={handleCodeSubmit}>
                  {/* Email Input (if missing from query params) */}
                  {!emailParam && (
                    <div className="mb-5">
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        Email address
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="your@email.com"
                        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:bg-white dark:focus:bg-slate-900 focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 focus:outline-none transition-all"
                      />
                    </div>
                  )}

                  {/* 6 Square Digits with Clean Midpoint Gap */}
                  <div className="flex items-center justify-center gap-2 sm:gap-2.5 my-6">
                    <div className="flex gap-2 sm:gap-2">
                      {codeDigits.slice(0, 3).map((digit, i) => (
                        <input
                          key={i}
                          ref={(el) => {
                            inputRefs.current[i] = el;
                          }}
                          type="text"
                          inputMode="numeric"
                          maxLength={6}
                          value={digit}
                          onChange={(e) => handleDigitChange(i, e.target.value)}
                          onKeyDown={(e) => handleKeyDown(i, e)}
                          onFocus={(e) => e.target.select()}
                          className={`w-11 h-13 sm:w-12 sm:h-14 text-center text-xl sm:text-2xl font-bold font-mono rounded-xl border transition-all duration-150 focus:outline-none shadow-sm ${
                            digit
                              ? "bg-blue-50/50 dark:bg-blue-950/30 border-blue-500 text-blue-600 dark:text-blue-400 font-black"
                              : "bg-slate-50/80 dark:bg-slate-950 border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-900 focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10"
                          }`}
                          aria-label={`Digit ${i + 1}`}
                        />
                      ))}
                    </div>

                    <div className="w-2.5 h-0.5 bg-slate-300 dark:bg-slate-700 rounded-full mx-1"></div>

                    <div className="flex gap-2 sm:gap-2">
                      {codeDigits.slice(3, 6).map((digit, i) => {
                        const idx = i + 3;
                        return (
                          <input
                            key={idx}
                            ref={(el) => {
                              inputRefs.current[idx] = el;
                            }}
                            type="text"
                            inputMode="numeric"
                            maxLength={6}
                            value={digit}
                            onChange={(e) =>
                              handleDigitChange(idx, e.target.value)
                            }
                            onKeyDown={(e) => handleKeyDown(idx, e)}
                            onFocus={(e) => e.target.select()}
                            className={`w-11 h-13 sm:w-12 sm:h-14 text-center text-xl sm:text-2xl font-bold font-mono rounded-xl border transition-all duration-150 focus:outline-none shadow-sm ${
                              digit
                                ? "bg-blue-50/50 dark:bg-blue-950/30 border-blue-500 text-blue-600 dark:text-blue-400 font-black"
                                : "bg-slate-50/80 dark:bg-slate-950 border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-900 focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10"
                            }`}
                            aria-label={`Digit ${idx + 1}`}
                          />
                        );
                      })}
                    </div>
                  </div>

                  {/* Primary Verify Button with Interactive Animations */}
                  <button
                    type="submit"
                    disabled={!isCodeComplete || isVerifying || verifySuccess}
                    className={`relative overflow-hidden w-full py-3.5 px-6 font-semibold text-sm rounded-xl transition-all duration-300 flex items-center justify-center gap-2 shadow-sm ${
                      verifySuccess
                        ? "bg-emerald-600 text-white shadow-emerald-500/30 scale-[1.02]"
                        : isVerifying
                          ? "bg-gradient-to-r from-blue-600 via-indigo-500 to-blue-600 bg-[length:200%_auto] animate-shimmer text-white shadow-blue-500/25 cursor-wait"
                          : isCodeComplete
                            ? "bg-blue-600 hover:bg-blue-700 text-white shadow-blue-600/25 hover:shadow-md hover:shadow-blue-600/30 active:scale-[0.99] cursor-pointer"
                            : "bg-blue-600/80 hover:bg-blue-600 text-white shadow-blue-600/20 cursor-pointer"
                    }`}
                  >
                    {verifySuccess ? (
                      <>
                        <FaCheck className="text-sm animate-scale-check" />
                        <span className="font-bold tracking-wide">
                          Code matched! Redirecting...
                        </span>
                      </>
                    ) : isVerifying ? (
                      <>
                        <FaSpinner className="animate-spin text-sm" />
                        <span className="font-medium tracking-wide">
                          Verifying code...
                        </span>
                      </>
                    ) : (
                      <>
                        <span>Verify email</span>
                        <FaArrowRight
                          size={11}
                          className="transition-transform group-hover:translate-x-0.5"
                        />
                      </>
                    )}
                  </button>
                </form>

                {/* Resend Action */}
                <div className="mt-6 text-center text-xs text-slate-500 dark:text-slate-400">
                  Didn&apos;t get a code?{" "}
                  <button
                    type="button"
                    onClick={handleResend}
                    disabled={resendCooldown > 0}
                    className="font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {resendCooldown > 0
                      ? `Resend in ${resendCooldown}s`
                      : "Click to resend"}
                  </button>
                </div>

                {/* Quick Shortcuts */}
                <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-center gap-4 text-xs text-slate-400 dark:text-slate-500">
                  <a
                    href={
                      email?.includes("gmail")
                        ? "https://mail.google.com"
                        : email?.includes("outlook") ||
                            email?.includes("hotmail")
                          ? "https://outlook.live.com"
                          : "mailto:"
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-slate-700 dark:hover:text-slate-300 transition-colors flex items-center gap-1"
                  >
                    <span>Open mail app</span>
                    <span className="text-[10px]">↗</span>
                  </a>
                  <span>•</span>
                  <Link
                    href="/signin"
                    className="hover:text-slate-700 dark:hover:text-slate-300 transition-colors"
                  >
                    Back to Sign In
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Custom Animation Keyframes */}
      <style jsx>{`
        @keyframes progress-bar {
          0% {
            width: 0%;
          }
          50% {
            width: 70%;
          }
          100% {
            width: 100%;
          }
        }
        .animate-progress-bar {
          animation: progress-bar 2s ease-in-out infinite;
        }
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(12px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in {
          animation: fade-in 0.5s ease-out;
        }
        @keyframes shimmer {
          0% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
          100% {
            background-position: 0% 50%;
          }
        }
        .animate-shimmer {
          animation: shimmer 1.5s ease infinite;
        }
        @keyframes scale-check {
          0% {
            transform: scale(0);
            opacity: 0;
          }
          60% {
            transform: scale(1.3);
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }
        .animate-scale-check {
          animation: scale-check 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)
            forwards;
        }
      `}</style>

      <Footer />
    </div>
  );
}
