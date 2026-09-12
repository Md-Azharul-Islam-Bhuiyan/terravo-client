'use client';

import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useAuth } from '@/lib/context/AuthContext';
import { signIn } from '@/lib/auth-client';
import {
  User, Mail, Lock, Eye, EyeOff, X,
  CheckCircle2, AlertCircle, Loader2,
  ArrowRight, Phone, Globe, ShieldCheck
} from 'lucide-react';
import logo from '@/assets/terravo2.png';
import { CountrySelectDropdown } from '@/components/common/CountrySelectDropdown';
import { PhoneInputWithCountry } from '@/components/common/PhoneInputWithCountry';
import {
  detectUserCountry,
  validatePhoneNumberByCountry,
} from '@/lib/data/countries';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_SERVER_API_URL || 'http://localhost:5000/api/v1';

/* ───────────────── Inline Styles & Keyframes ───────────────── */
const modalKeyframes = `
@keyframes authModalBackdropIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
@keyframes authModalCardIn {
  from { opacity: 0; transform: scale(0.92) translateY(24px); }
  to { opacity: 1; transform: scale(1) translateY(0); }
}
@keyframes authGlowPulse {
  0%, 100% { opacity: 0.5; transform: scale(1); }
  50% { opacity: 0.8; transform: scale(1.12); }
}
@keyframes authShimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}
@keyframes authFocusRing {
  0%, 100% { box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15); }
  50% { box-shadow: 0 0 0 5px rgba(59, 130, 246, 0.08); }
}
`;

export const AuthModal: React.FC = () => {
  const {
    isAuthModalOpen,
    authModalMode,
    openAuthModal,
    closeAuthModal,
    login,
    register,
  } = useAuth();

  const [mounted, setMounted] = useState(false);
  const [mode, setMode] = useState<'signin' | 'register'>('signin');
  const [visible, setVisible] = useState(false);

  // Sign In Form state
  const [signInEmail, setSignInEmail] = useState('');
  const [signInPassword, setSignInPassword] = useState('');
  const [showSignInPassword, setShowSignInPassword] = useState(false);
  const [signInLoading, setSignInLoading] = useState(false);
  const [signInError, setSignInError] = useState<string | null>(null);
  const [resendSuccess, setResendSuccess] = useState(false);

  // Register Form state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regCountry, setRegCountry] = useState('');
  const [regCountryCode, setRegCountryCode] = useState('US');
  const [isPhoneOpen, setIsPhoneOpen] = useState(false);
  const [isCountryOpen, setIsCountryOpen] = useState(false);
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [regLoading, setRegLoading] = useState(false);
  const [regError, setRegError] = useState<string | null>(null);
  const [regSuccessEmail, setRegSuccessEmail] = useState<string | null>(null);

  // Social Auth state
  const [socialLoading, setSocialLoading] = useState<'google' | null>(null);

  // Focus tracking for input glow
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
    let isMounted = true;
    detectUserCountry().then((detected) => {
      if (isMounted && detected) {
        setRegCountryCode(detected.code);
        setRegCountry((prev) => (prev ? prev : detected.name));
        setRegPhone((prev) => (prev ? prev : `${detected.dialCode} `));
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  // Sync mode with context
  useEffect(() => {
    if (authModalMode) {
      setMode(authModalMode);
    }
  }, [authModalMode]);

  // Animate in/out
  useEffect(() => {
    if (isAuthModalOpen) {
      requestAnimationFrame(() => setVisible(true));
    } else {
      setVisible(false);
    }
  }, [isAuthModalOpen]);

  // Lock body scroll and listen for Escape key
  useEffect(() => {
    if (!isAuthModalOpen) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeAuthModal();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isAuthModalOpen, closeAuthModal]);

  if (!mounted || !isAuthModalOpen) return null;

  // Handle Sign In Submit
  const handleSignInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSignInError(null);
    setResendSuccess(false);

    if (!signInEmail || !signInPassword) {
      setSignInError('Please fill in both email and password.');
      return;
    }

    setSignInLoading(true);
    try {
      const res = await login(signInEmail.trim(), signInPassword);
      if (!res.success) {
        setSignInError(res.error || 'Invalid email or password.');
      }
    } catch {
      setSignInError('An unexpected error occurred. Please try again.');
    } finally {
      setSignInLoading(false);
    }
  };

  // Handle Register Submit
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError(null);

    if (!regName.trim() || !regEmail.trim() || !regPassword) {
      setRegError('Please complete all required fields.');
      return;
    }

    if (regPassword.length < 6) {
      setRegError('Password must be at least 6 characters.');
      return;
    }

    // Validate phone number according to country code if entered
    const trimmedPhone = regPhone.trim();
    const digitsOnly = trimmedPhone.replace(/\D/g, '');
    let cleanedPhone: string | undefined = undefined;
    if (trimmedPhone && digitsOnly.length > 3) {
      const val = validatePhoneNumberByCountry(trimmedPhone, regCountryCode);
      if (!val.isValid) {
        setRegError(val.error || 'Please enter a valid phone number for the selected country.');
        return;
      }
      cleanedPhone = val.formatted || trimmedPhone;
    }

    setRegLoading(true);
    try {
      const res = await register({
        name: regName.trim(),
        email: regEmail.trim(),
        password: regPassword,
        phone: cleanedPhone,
        country: regCountry.trim() || undefined,
      });

      if (res.success) {
        setRegSuccessEmail(regEmail.trim());
      } else {
        setRegError(res.error || 'Registration failed. Please try again.');
      }
    } catch {
      setRegError('An unexpected network error occurred.');
    } finally {
      setRegLoading(false);
    }
  };

  // Resend verification email
  const handleResendVerification = async () => {
    if (!signInEmail) {
      setSignInError('Please enter your email address above first.');
      return;
    }

    try {
      await fetch(`${API_BASE_URL}/auth/resend-verification`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: signInEmail.trim() }),
      });
      setResendSuccess(true);
      setSignInError(null);
    } catch {
      setSignInError('Failed to resend verification email.');
    }
  };

  // Google Social Sign In
  const handleSocialLogin = async (provider: 'google') => {
    setSignInError(null);
    setRegError(null);
    setSocialLoading(provider);

    try {
      const origin =
        typeof window !== 'undefined'
          ? window.location.origin
          : 'http://localhost:3000';
      const currentPath =
        typeof window !== 'undefined'
          ? window.location.pathname + window.location.search
          : '/';
      await signIn.social({
        provider,
        callbackURL: `${origin}${currentPath}`,
      });
    } catch {
      setSignInError(`Failed to authenticate with ${provider}.`);
      setSocialLoading(null);
    }
  };

  const isVerificationError = signInError?.toLowerCase().includes('verify');

  /* ─── Shared Input Classes ─── */
  const inputBase =
    'w-full text-sm font-medium text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 bg-white/60 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.08] rounded-2xl transition-all duration-300 outline-none';

  const inputFocusClass = (fieldName: string) =>
    focusedField === fieldName
      ? 'border-blue-400/60 dark:border-blue-400/40 ring-[3px] ring-blue-500/10 dark:ring-blue-400/10 bg-white dark:bg-white/[0.06] shadow-sm shadow-blue-500/5'
      : 'hover:border-slate-300 dark:hover:border-white/[0.12]';

  return createPortal(
    <>
      <style>{modalKeyframes}</style>
      <div
        role="dialog"
        aria-modal="true"
        className="fixed inset-0 z-[100000] flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
      >
        {/* ── Backdrop ── */}
        <div
          className="fixed inset-0 bg-slate-950/50 dark:bg-black/60 backdrop-blur-xl"
          style={{
            animation: 'authModalBackdropIn 0.35s cubic-bezier(0.16,1,0.3,1) forwards',
          }}
          onClick={closeAuthModal}
        />

        {/* ── Floating Card ── */}
        <div
          ref={cardRef}
          className="relative w-full max-w-[440px] my-auto overflow-visible z-10"
          style={{
            animation: 'authModalCardIn 0.45s cubic-bezier(0.16,1,0.3,1) forwards',
          }}
        >
          {/* Glass Card Body */}
          <div className="relative bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl border border-white/40 dark:border-white/[0.06] rounded-[32px] shadow-[0_32px_80px_-12px_rgba(0,0,0,0.25)] dark:shadow-[0_32px_80px_-12px_rgba(0,0,0,0.6)]">
            
            {/* ── Animated Ambient Glows ── */}
            <div
              className="absolute -top-16 -right-16 w-48 h-48 rounded-full pointer-events-none"
              style={{
                background: 'radial-gradient(circle, rgba(59,130,246,0.2) 0%, transparent 70%)',
                animation: 'authGlowPulse 4s ease-in-out infinite',
              }}
            />
            <div
              className="absolute -bottom-20 -left-16 w-52 h-52 rounded-full pointer-events-none"
              style={{
                background: 'radial-gradient(circle, rgba(168,85,247,0.15) 0%, transparent 70%)',
                animation: 'authGlowPulse 5s ease-in-out infinite 1.5s',
              }}
            />
            <div
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 rounded-full pointer-events-none"
              style={{
                background: 'radial-gradient(circle, rgba(14,165,233,0.08) 0%, transparent 70%)',
                animation: 'authGlowPulse 6s ease-in-out infinite 3s',
              }}
            />

            {/* ── Header ── */}
            <div className="relative px-7 sm:px-9 pt-8 pb-2 flex items-center justify-between">
              <div className="flex items-center gap-3.5">
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-tr from-blue-500 via-indigo-500 to-purple-500 rounded-2xl blur-lg opacity-40" />
                  <div className="relative w-11 h-11 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-500 to-purple-500 p-[2.5px] shadow-lg shadow-blue-500/25">
                    <div className="w-full h-full bg-white dark:bg-slate-950 rounded-[13px] flex items-center justify-center overflow-hidden">
                      <img
                        src={logo.src}
                        alt="Terravo logo"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                </div>
                <div>
                  <span className="text-[17px] font-black tracking-wider text-slate-900 dark:text-white">
                    TERRAVO<span className="bg-gradient-to-r from-blue-500 to-indigo-500 bg-clip-text text-transparent">.</span>
                  </span>
                  <p className="text-[11px] font-medium text-slate-400 dark:text-slate-500 -mt-0.5">
                    Travel Your World
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeAuthModal}
                className="w-9 h-9 rounded-2xl flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-white bg-slate-100/80 dark:bg-white/[0.06] hover:bg-slate-200/80 dark:hover:bg-white/[0.1] border border-transparent hover:border-slate-200/60 dark:hover:border-white/[0.08] transition-all duration-200 cursor-pointer backdrop-blur-sm"
                aria-label="Close dialog"
              >
                <X size={16} strokeWidth={2.5} />
              </button>
            </div>

            {/* Registration Success Screen */}
            {regSuccessEmail ? (
              <div className="relative px-7 sm:px-9 py-10 text-center space-y-5">
                <div className="w-20 h-20 mx-auto rounded-[28px] bg-gradient-to-br from-emerald-500/20 to-emerald-500/5 dark:from-emerald-400/20 dark:to-emerald-400/5 text-emerald-600 dark:text-emerald-400 flex items-center justify-center border border-emerald-500/10">
                  <ShieldCheck size={36} strokeWidth={1.5} />
                </div>

                <div>
                  <h3 className="text-xl font-black text-slate-900 dark:text-white">
                    Check Your Inbox
                  </h3>
                  <p className="text-[13px] text-slate-500 dark:text-slate-400 mt-2 max-w-xs mx-auto leading-relaxed">
                    We sent a verification link to{' '}
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      {regSuccessEmail}
                    </span>
                    . Please verify your email to continue.
                  </p>
                </div>

                <div className="pt-2 space-y-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setRegSuccessEmail(null);
                      setMode('signin');
                      setSignInEmail(regSuccessEmail);
                    }}
                    className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-600 bg-[length:200%_100%] hover:bg-right text-white font-bold text-sm shadow-lg shadow-blue-600/20 transition-all duration-500"
                  >
                    Proceed to Sign In
                  </button>
                  <button
                    type="button"
                    onClick={closeAuthModal}
                    className="w-full py-3 text-sm font-semibold text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <div className="relative px-7 sm:px-9 pb-9 pt-4">
                {/* ── Segmented Tab Switcher ── */}
                <div className="relative grid grid-cols-2 p-1.5 bg-slate-100/80 dark:bg-white/[0.04] rounded-2xl mb-7 border border-slate-200/60 dark:border-white/[0.04]">
                  {/* Animated pill indicator */}
                  <div
                    className="absolute top-1.5 h-[calc(100%-12px)] w-[calc(50%-6px)] rounded-[14px] bg-white dark:bg-white/[0.08] shadow-md shadow-slate-900/5 dark:shadow-black/20 border border-slate-200/50 dark:border-white/[0.06] transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
                    style={{
                      left: mode === 'signin' ? '6px' : 'calc(50% + 0px)',
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setMode('signin');
                      setSignInError(null);
                    }}
                    className={`relative z-10 py-2.5 text-[13px] font-bold rounded-[14px] transition-colors duration-300 ${
                      mode === 'signin'
                        ? 'text-slate-900 dark:text-white'
                        : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('register');
                      setRegError(null);
                    }}
                    className={`relative z-10 py-2.5 text-[13px] font-bold rounded-[14px] transition-colors duration-300 ${
                      mode === 'register'
                        ? 'text-slate-900 dark:text-white'
                        : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'
                    }`}
                  >
                    Create Account
                  </button>
                </div>

                {/* ── Social Login ── */}
                <button
                  type="button"
                  onClick={() => handleSocialLogin('google')}
                  disabled={socialLoading !== null}
                  className="w-full flex items-center justify-center gap-3 py-3.5 px-4 rounded-2xl bg-white/70 dark:bg-white/[0.04] hover:bg-white dark:hover:bg-white/[0.06] border border-slate-200/70 dark:border-white/[0.06] hover:border-slate-300/80 dark:hover:border-white/[0.1] text-[13px] font-semibold text-slate-700 dark:text-slate-200 transition-all duration-300 disabled:opacity-50 cursor-pointer mb-6 shadow-sm shadow-slate-900/[0.03] hover:shadow-md hover:shadow-slate-900/[0.06] backdrop-blur-sm group"
                >
                  {socialLoading === 'google' ? (
                    <Loader2 size={18} className="animate-spin text-blue-500" />
                  ) : (
                    <svg className="w-[18px] h-[18px] flex-shrink-0 group-hover:scale-110 transition-transform duration-300" viewBox="0 0 24 24">
                      <path
                        fill="#4285F4"
                        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.35 24 12 24Z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 10.03 0 12s.45 3.82 1.25 5.42l4.03-3.15Z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.35 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98Z"
                      />
                    </svg>
                  )}
                  <span>Continue with Google</span>
                </button>

                {/* ── Divider ── */}
                <div className="relative flex items-center mb-6">
                  <div className="flex-1 h-px bg-gradient-to-r from-transparent via-slate-200 dark:via-white/[0.06] to-transparent" />
                  <span className="px-4 text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-[0.15em]">
                    or
                  </span>
                  <div className="flex-1 h-px bg-gradient-to-r from-transparent via-slate-200 dark:via-white/[0.06] to-transparent" />
                </div>

                {/* ─── Sign In Form ─── */}
                {mode === 'signin' && (
                  <form onSubmit={handleSignInSubmit} className="space-y-5">
                    {signInError && (
                      <div className="p-4 rounded-2xl bg-rose-50/80 dark:bg-rose-500/10 border border-rose-200/60 dark:border-rose-500/20 text-rose-700 dark:text-rose-300 backdrop-blur-sm">
                        <div className="flex items-start gap-2.5">
                          <AlertCircle size={16} className="text-rose-500 flex-shrink-0 mt-0.5" />
                          <div className="text-[13px]">
                            <p className="font-medium">{signInError}</p>
                            {isVerificationError && (
                              <button
                                type="button"
                                onClick={handleResendVerification}
                                className="mt-1.5 text-blue-600 dark:text-blue-400 font-bold underline underline-offset-2 block text-xs"
                              >
                                Resend verification link
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                    {resendSuccess && (
                      <div className="p-4 rounded-2xl bg-emerald-50/80 dark:bg-emerald-500/10 border border-emerald-200/60 dark:border-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-[13px] flex items-center gap-2.5 backdrop-blur-sm">
                        <CheckCircle2 size={16} className="text-emerald-500 flex-shrink-0" />
                        <span>Verification email sent! Check your inbox.</span>
                      </div>
                    )}

                    <div className="space-y-2">
                      <label className="block text-[12px] font-bold text-slate-600 dark:text-slate-300 tracking-wide">
                        Email Address
                      </label>
                      <div className="relative group">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none z-10">
                          <Mail size={16} className={`transition-colors duration-300 ${focusedField === 'si-email' ? 'text-blue-500' : 'text-slate-400 dark:text-slate-500'}`} />
                        </div>
                        <input
                          type="email"
                          required
                          value={signInEmail}
                          onChange={(e) => setSignInEmail(e.target.value)}
                          onFocus={() => setFocusedField('si-email')}
                          onBlur={() => setFocusedField(null)}
                          placeholder="traveler@example.com"
                          className={`${inputBase} ${inputFocusClass('si-email')} pl-11 pr-4 py-3`}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-[12px] font-bold text-slate-600 dark:text-slate-300 tracking-wide">
                        Password
                      </label>
                      <div className="relative group">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none z-10">
                          <Lock size={16} className={`transition-colors duration-300 ${focusedField === 'si-password' ? 'text-blue-500' : 'text-slate-400 dark:text-slate-500'}`} />
                        </div>
                        <input
                          type={showSignInPassword ? 'text' : 'password'}
                          required
                          value={signInPassword}
                          onChange={(e) => setSignInPassword(e.target.value)}
                          onFocus={() => setFocusedField('si-password')}
                          onBlur={() => setFocusedField(null)}
                          placeholder="••••••••"
                          className={`${inputBase} ${inputFocusClass('si-password')} pl-11 pr-12 py-3`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowSignInPassword(!showSignInPassword)}
                          className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors duration-200 z-10"
                        >
                          {showSignInPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </div>

                    {/* CTA Button */}
                    <button
                      type="submit"
                      disabled={signInLoading}
                      className="relative w-full flex items-center justify-center gap-2.5 py-3.5 px-4 rounded-2xl text-white text-sm font-bold disabled:opacity-50 transition-all duration-300 cursor-pointer overflow-hidden group mt-1"
                      style={{
                        background: 'linear-gradient(135deg, #3b82f6 0%, #6366f1 50%, #3b82f6 100%)',
                        backgroundSize: '200% 100%',
                        boxShadow: '0 8px 32px -4px rgba(59,130,246,0.3), 0 4px 12px -2px rgba(99,102,241,0.2)',
                      }}
                      onMouseEnter={(e) => {
                        (e.currentTarget.style.backgroundPosition = '100% 0');
                        e.currentTarget.style.boxShadow = '0 12px 40px -4px rgba(59,130,246,0.4), 0 6px 16px -2px rgba(99,102,241,0.3)';
                      }}
                      onMouseLeave={(e) => {
                        (e.currentTarget.style.backgroundPosition = '0% 0');
                        e.currentTarget.style.boxShadow = '0 8px 32px -4px rgba(59,130,246,0.3), 0 4px 12px -2px rgba(99,102,241,0.2)';
                      }}
                    >
                      {/* Shimmer overlay */}
                      <div
                        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                        style={{
                          background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.12) 50%, transparent 100%)',
                          backgroundSize: '200% 100%',
                          animation: 'authShimmer 2s ease-in-out infinite',
                        }}
                      />
                      {signInLoading ? (
                        <>
                          <Loader2 size={16} className="animate-spin relative z-10" />
                          <span className="relative z-10">Signing In...</span>
                        </>
                      ) : (
                        <>
                          <span className="relative z-10">Sign In</span>
                          <ArrowRight size={16} className="relative z-10 group-hover:translate-x-1 transition-transform duration-300" />
                        </>
                      )}
                    </button>

                    <p className="text-center text-[13px] text-slate-400 dark:text-slate-500 pt-1">
                      Don&apos;t have an account?{' '}
                      <button
                        type="button"
                        onClick={() => {
                          setMode('register');
                          setSignInError(null);
                        }}
                        className="font-bold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
                      >
                        Create one here
                      </button>
                    </p>
                  </form>
                )}

                {/* ─── Create Account Form ─── */}
                {mode === 'register' && (
                  <form onSubmit={handleRegisterSubmit} className="space-y-4">
                    {regError && (
                      <div className="p-4 rounded-2xl bg-rose-50/80 dark:bg-rose-500/10 border border-rose-200/60 dark:border-rose-500/20 text-rose-700 dark:text-rose-300 text-[13px] flex items-start gap-2.5 backdrop-blur-sm">
                        <AlertCircle size={16} className="text-rose-500 flex-shrink-0 mt-0.5" />
                        <span className="font-medium">{regError}</span>
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <label className="block text-[12px] font-bold text-slate-600 dark:text-slate-300 tracking-wide">
                        Full Name <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none z-10">
                          <User size={15} className={`transition-colors duration-300 ${focusedField === 'reg-name' ? 'text-blue-500' : 'text-slate-400 dark:text-slate-500'}`} />
                        </div>
                        <input
                          type="text"
                          required
                          value={regName}
                          onChange={(e) => setRegName(e.target.value)}
                          onFocus={() => setFocusedField('reg-name')}
                          onBlur={() => setFocusedField(null)}
                          placeholder="Elena Rostova"
                          className={`${inputBase} ${inputFocusClass('reg-name')} pl-11 pr-4 py-2.5`}
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-[12px] font-bold text-slate-600 dark:text-slate-300 tracking-wide">
                        Email Address <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none z-10">
                          <Mail size={15} className={`transition-colors duration-300 ${focusedField === 'reg-email' ? 'text-blue-500' : 'text-slate-400 dark:text-slate-500'}`} />
                        </div>
                        <input
                          type="email"
                          required
                          value={regEmail}
                          onChange={(e) => setRegEmail(e.target.value)}
                          onFocus={() => setFocusedField('reg-email')}
                          onBlur={() => setFocusedField(null)}
                          placeholder="elena@example.com"
                          className={`${inputBase} ${inputFocusClass('reg-email')} pl-11 pr-4 py-2.5`}
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-[12px] font-bold text-slate-600 dark:text-slate-300 tracking-wide">
                        Password <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none z-10">
                          <Lock size={15} className={`transition-colors duration-300 ${focusedField === 'reg-pass' ? 'text-blue-500' : 'text-slate-400 dark:text-slate-500'}`} />
                        </div>
                        <input
                          type={showRegPassword ? 'text' : 'password'}
                          required
                          value={regPassword}
                          onChange={(e) => setRegPassword(e.target.value)}
                          onFocus={() => setFocusedField('reg-pass')}
                          onBlur={() => setFocusedField(null)}
                          placeholder="Minimum 6 characters"
                          className={`${inputBase} ${inputFocusClass('reg-pass')} pl-11 pr-12 py-2.5`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowRegPassword(!showRegPassword)}
                          className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition z-10"
                        >
                          {showRegPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                        </button>
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-400 pt-0.5 pl-0.5">
                        <div
                          className={`w-2 h-2 rounded-full transition-all duration-300 ${
                            regPassword.length >= 6
                              ? 'bg-emerald-500 shadow-sm shadow-emerald-500/40'
                              : 'bg-slate-300 dark:bg-slate-600'
                          }`}
                        />
                        <span>At least 6 characters</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-0.5 relative z-30">
                      <div className={`space-y-1.5 relative ${isPhoneOpen ? 'z-50' : 'z-20'}`}>
                        <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 tracking-wide uppercase">
                          Phone Number <span className="text-slate-300 dark:text-slate-600 text-[10px] lowercase font-normal">(optional)</span>
                        </label>
                        <PhoneInputWithCountry
                          value={regPhone}
                          defaultCountryCode={regCountryCode}
                          heightClassName="h-10"
                          compact
                          onDropdownToggle={setIsPhoneOpen}
                          onChange={(newVal) => setRegPhone(newVal)}
                          onCountryChange={(c) => {
                            setRegCountryCode(c.code);
                            if (!regCountry) setRegCountry(c.name);
                          }}
                        />
                      </div>

                      <div className={`space-y-1.5 relative ${isCountryOpen ? 'z-50' : 'z-10'}`}>
                        <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 tracking-wide uppercase">
                          Country / Region <span className="text-slate-300 dark:text-slate-600 text-[10px] lowercase font-normal">(optional)</span>
                        </label>
                        <CountrySelectDropdown
                          value={regCountry}
                          placeholder="Select country"
                          heightClassName="h-10"
                          compact
                          align="right"
                          onDropdownToggle={setIsCountryOpen}
                          onChange={(c) => {
                            setRegCountry(c.name);
                            setRegCountryCode(c.code);
                          }}
                        />
                      </div>
                    </div>

                    {/* CTA Button */}
                    <button
                      type="submit"
                      disabled={regLoading}
                      className="relative z-10 w-full flex items-center justify-center gap-2.5 py-3.5 px-4 rounded-2xl text-white text-sm font-bold disabled:opacity-50 transition-all duration-300 cursor-pointer overflow-hidden group mt-2"
                      style={{
                        background: 'linear-gradient(135deg, #3b82f6 0%, #6366f1 50%, #3b82f6 100%)',
                        backgroundSize: '200% 100%',
                        boxShadow: '0 8px 32px -4px rgba(59,130,246,0.3), 0 4px 12px -2px rgba(99,102,241,0.2)',
                      }}
                      onMouseEnter={(e) => {
                        (e.currentTarget.style.backgroundPosition = '100% 0');
                        e.currentTarget.style.boxShadow = '0 12px 40px -4px rgba(59,130,246,0.4), 0 6px 16px -2px rgba(99,102,241,0.3)';
                      }}
                      onMouseLeave={(e) => {
                        (e.currentTarget.style.backgroundPosition = '0% 0');
                        e.currentTarget.style.boxShadow = '0 8px 32px -4px rgba(59,130,246,0.3), 0 4px 12px -2px rgba(99,102,241,0.2)';
                      }}
                    >
                      <div
                        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                        style={{
                          background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.12) 50%, transparent 100%)',
                          backgroundSize: '200% 100%',
                          animation: 'authShimmer 2s ease-in-out infinite',
                        }}
                      />
                      {regLoading ? (
                        <>
                          <Loader2 size={16} className="animate-spin relative z-10" />
                          <span className="relative z-10">Creating Account...</span>
                        </>
                      ) : (
                        <>
                          <span className="relative z-10">Create Account</span>
                          <ArrowRight size={16} className="relative z-10 group-hover:translate-x-1 transition-transform duration-300" />
                        </>
                      )}
                    </button>

                    <p className="text-center text-[13px] text-slate-400 dark:text-slate-500 pt-0.5">
                      Already have an account?{' '}
                      <button
                        type="button"
                        onClick={() => {
                          setMode('signin');
                          setRegError(null);
                        }}
                        className="font-bold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
                      >
                        Sign in here
                      </button>
                    </p>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </>,
    document.body,
  );
};

export default AuthModal;
