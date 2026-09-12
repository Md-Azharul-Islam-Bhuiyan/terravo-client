'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/context/AuthContext';
import { FaUser, FaEnvelope, FaLock, FaEye, FaEyeSlash } from 'react-icons/fa';
import Topbar from '@/components/common/Topbar';
import Navbar from '@/components/common/Navbar';
import Footer from '@/components/common/Footer';
import logo from '@/assets/terravo2.png';
import { CountrySelectDropdown } from '@/components/common/CountrySelectDropdown';
import { PhoneInputWithCountry } from '@/components/common/PhoneInputWithCountry';
import {
  detectUserCountry,
  validatePhoneNumberByCountry,
} from '@/lib/data/countries';

export default function RegisterPage() {
  const router = useRouter();
  const { register, isAuthenticated, isAdmin } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('');
  const [countryCode, setCountryCode] = useState('US');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isPhoneOpen, setIsPhoneOpen] = useState(false);
  const [isCountryOpen, setIsCountryOpen] = useState(false);

  // Auto-detect country via IP address
  useEffect(() => {
    let isMounted = true;
    detectUserCountry().then((detected) => {
      if (isMounted && detected) {
        setCountryCode(detected.code);
        setCountry((prev) => (prev ? prev : detected.name));
        setPhone((prev) => (prev ? prev : `${detected.dialCode} `));
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      router.push(isAdmin ? '/admin' : '/dashboard');
    }
  }, [isAuthenticated, isAdmin, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validate phone number according to country code if entered
    const trimmedPhone = phone.trim();
    const digitsOnly = trimmedPhone.replace(/\D/g, '');
    let cleanedPhone: string | undefined = undefined;
    if (trimmedPhone && digitsOnly.length > 3) {
      const val = validatePhoneNumberByCountry(trimmedPhone, countryCode);
      if (!val.isValid) {
        setError(val.error || 'Please enter a valid phone number for the selected country.');
        return;
      }
      cleanedPhone = val.formatted || trimmedPhone;
    }

    setIsLoading(true);

    const result = await register({
      name,
      email,
      password,
      phone: cleanedPhone,
      country: country || undefined,
    });

    if (result.success) {
      router.push(`/verify-email?email=${encodeURIComponent(email)}`);
    } else {
      setError(result.error || 'Registration failed');
    }

    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950">
      <Topbar />
      <Navbar />

      <main className="flex items-center justify-center min-h-[70vh] px-4 py-16">
        <div className="w-full max-w-md">
          {/* Header */}
          <div className="text-center mb-8">
            <Link href="/" className="inline-flex items-center gap-2.5 mb-4 group">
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
            <h1 className="text-2xl font-black text-gray-900 dark:text-white">Create an Account</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
              Join Terravo and explore the world
            </p>
          </div>

          {/* Form */}
          <div className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xl">
            {error && (
              <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-500 text-xs font-medium">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-1.5">
                  Full Name *
                </label>
                <div className="relative">
                  <FaUser className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="John Traveler"
                    className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl pl-10 pr-4 h-12 text-sm text-gray-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-1.5">
                  Email *
                </label>
                <div className="relative">
                  <FaEnvelope className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="traveler@example.com"
                    className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl pl-10 pr-4 h-12 text-sm text-gray-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-1.5">
                  Password *
                </label>
                <div className="relative">
                  <FaLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 6 characters"
                    className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl pl-10 pr-12 h-12 text-sm text-gray-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                  >
                    {showPassword ? <FaEyeSlash size={14} /> : <FaEye size={14} />}
                  </button>
                </div>
              </div>

              {/* Phone & Country on the same row */}
              <div className="grid grid-cols-2 gap-3 relative z-30">
                <div className={`relative ${isPhoneOpen ? 'z-50' : 'z-20'}`}>
                  <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-1.5">
                    Phone Number (Optional)
                  </label>
                  <PhoneInputWithCountry
                    value={phone}
                    defaultCountryCode={countryCode}
                    heightClassName="h-12"
                    onDropdownToggle={setIsPhoneOpen}
                    onChange={(newVal) => setPhone(newVal)}
                    onCountryChange={(c) => {
                      setCountryCode(c.code);
                      if (!country) setCountry(c.name);
                    }}
                  />
                </div>

                <div className={`relative ${isCountryOpen ? 'z-50' : 'z-10'}`}>
                  <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-1.5">
                    Country / Region (Optional)
                  </label>
                  <CountrySelectDropdown
                    value={country}
                    placeholder="Select country"
                    heightClassName="h-12"
                    align="right"
                    onDropdownToggle={setIsCountryOpen}
                    onChange={(c) => {
                      setCountry(c.name);
                      setCountryCode(c.code);
                    }}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="relative z-10 w-full py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-sm rounded-xl shadow-lg shadow-blue-600/20 hover:shadow-blue-600/40 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Creating account...' : 'Create Account'}
              </button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Already have an account?{' '}
                <Link
                  href="/signin"
                  className="font-bold text-blue-500 hover:text-blue-400 transition-colors"
                >
                  Sign in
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
