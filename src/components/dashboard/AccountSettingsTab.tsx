'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/lib/context/AuthContext';
import { Api } from '@/lib/api/apiClient';
import { PhoneInputWithCountry } from '@/components/common/PhoneInputWithCountry';
import { CountrySelectDropdown } from '@/components/common/CountrySelectDropdown';
import {
  Country,
  findCountryByName,
  findCountryByCode,
  parsePhoneWithCountry,
  validatePhoneNumberByCountry,
  detectUserCountry,
} from '@/lib/data/countries';
import {
  User, Mail, Phone, Globe, Lock, Eye, EyeOff,
  CheckCircle2, AlertCircle, Loader2, Sparkles,
  Camera, Shield, Award, Calendar, Heart, Luggage,
  LogOut, RefreshCw, Check, ArrowRight
} from 'lucide-react';

interface AccountSettingsTabProps {
  user: any;
  bookingsCount: number;
  wishlistCount: number;
  memberSince: string;
  joinDays: number;
  onLogout: () => void;
}

const PRESET_AVATARS = [
  {
    id: 'avatar-1',
    label: 'Adventurer',
    url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
  },
  {
    id: 'avatar-2',
    label: 'Backpacker',
    url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
  },
  {
    id: 'avatar-3',
    label: 'Explorer',
    url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80',
  },
  {
    id: 'avatar-4',
    label: 'Mountaineer',
    url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop&q=80',
  },
  {
    id: 'avatar-5',
    label: 'Nomad',
    url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200&auto=format&fit=crop&q=80',
  },
  {
    id: 'avatar-6',
    label: 'Wanderer',
    url: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200&auto=format&fit=crop&q=80',
  },
];

export const AccountSettingsTab: React.FC<AccountSettingsTabProps> = ({
  user,
  bookingsCount,
  wishlistCount,
  memberSince,
  joinDays,
  onLogout,
}) => {
  const { updateUser } = useAuth();

  // Helper to determine initial country code
  const getInitialCountryCode = (userObj: any): string => {
    if (userObj?.country) {
      const match = findCountryByName(userObj.country) || findCountryByCode(userObj.country);
      if (match) return match.code;
    }
    if (userObj?.phone) {
      const parsed = parsePhoneWithCountry(userObj.phone);
      if (parsed.country) return parsed.country.code;
    }
    return 'US';
  };

  // Profile form state
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [country, setCountry] = useState(user?.country || '');
  const [countryCode, setCountryCode] = useState<string>(() => getInitialCountryCode(user));
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [showCustomAvatarUrl, setShowCustomAvatarUrl] = useState(false);

  // Dropdown open states for z-index management
  const [isPhoneOpen, setIsPhoneOpen] = useState(false);
  const [isCountryOpen, setIsCountryOpen] = useState(false);

  // Profile action state
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);

  // Password form state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Password action state
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  // Keep form in sync if external user updates
  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setPhone(user.phone || '');
      setCountry(user.country || '');
      setAvatar(user.avatar || '');
      setCountryCode(getInitialCountryCode(user));
    }
  }, [user]);

  // Auto-detect country code via IP address if user has neither country nor phone set
  useEffect(() => {
    if (!user?.country && !user?.phone) {
      let isMounted = true;
      detectUserCountry().then((detected) => {
        if (isMounted && detected) {
          setCountryCode(detected.code);
        }
      });
      return () => {
        isMounted = false;
      };
    }
  }, [user]);

  // Handle Profile Update
  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError(null);
    setProfileSuccess(null);

    if (!name.trim()) {
      setProfileError('Full name is required.');
      return;
    }

    // Validate phone number according to country code if entered
    const trimmedPhone = phone.trim();
    const parsedPhone = parsePhoneWithCountry(trimmedPhone);
    let cleanedPhone: string | null = null;

    if (parsedPhone.nationalNumber.trim()) {
      const val = validatePhoneNumberByCountry(trimmedPhone, countryCode);
      if (!val.isValid) {
        setProfileError(
          val.error || 'Please enter a valid phone number for the selected country.',
        );
        return;
      }
      cleanedPhone = val.formatted || trimmedPhone;
    }

    setProfileLoading(true);
    try {
      const updated = await Api.updateProfile({
        name: name.trim(),
        phone: cleanedPhone,
        country: country.trim() || null,
        avatar: avatar.trim() || null,
      });

      if (updated) {
        updateUser({
          name: updated.name,
          phone: updated.phone || undefined,
          country: updated.country || undefined,
          avatar: updated.avatar || undefined,
        });
        setProfileSuccess('Your profile details have been saved successfully.');
        setTimeout(() => setProfileSuccess(null), 5000);
      }
    } catch (err: any) {
      setProfileError(
        err?.message || 'Failed to update profile. Please try again.',
      );
    } finally {
      setProfileLoading(false);
    }
  };

  // Discard Profile Changes
  const handleResetProfile = () => {
    setName(user?.name || '');
    setPhone(user?.phone || '');
    setCountry(user?.country || '');
    setAvatar(user?.avatar || '');
    setCountryCode(getInitialCountryCode(user));
    setProfileError(null);
    setProfileSuccess(null);
  };

  // Handle Password Change
  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(null);

    if (!currentPassword) {
      setPasswordError('Please provide your current password.');
      return;
    }

    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('New password and confirm password do not match.');
      return;
    }

    setPasswordLoading(true);
    try {
      await Api.changePassword({
        currentPassword,
        newPassword,
      });

      setPasswordSuccess('Your password has been changed securely.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setPasswordSuccess(null), 5000);
    } catch (err: any) {
      setPasswordError(
        err?.message || 'Failed to change password. Please check your credentials.',
      );
    } finally {
      setPasswordLoading(false);
    }
  };

  const userPhone = user?.phone?.trim() || '';
  const parsedCurrentPhone = parsePhoneWithCountry(phone);
  const hasPhoneEntered = Boolean(parsedCurrentPhone.nationalNumber.trim());
  const isPhoneChanged = userPhone
    ? phone.trim() !== userPhone
    : hasPhoneEntered;

  const hasProfileChanges =
    name.trim() !== (user?.name || '').trim() ||
    isPhoneChanged ||
    country.trim() !== (user?.country || '').trim() ||
    avatar.trim() !== (user?.avatar || '').trim();

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200/80 dark:border-slate-800">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 mb-2">
            <Sparkles size={12} className="text-blue-500" />
            Explorer Profile & Security
          </div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Account Settings
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Personalize your explorer identity, manage your contact details, and secure your credentials.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* ─── Left Column (2 Cols): Profile & Security Forms ─── */}
        <div className="lg:col-span-2 space-y-8">
          {/* Card 1: Personal Profile */}
          <div className={`bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl p-6 sm:p-8 shadow-sm backdrop-blur-sm relative ${isPhoneOpen || isCountryOpen ? 'z-30' : 'z-10'}`}>
            <div className="flex items-center justify-between pb-5 mb-6 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-blue-500/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
                  <User size={20} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    Personal Information
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Your public traveler profile details
                  </p>
                </div>
              </div>

              {hasProfileChanges && (
                <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                  Unsaved Changes
                </span>
              )}
            </div>

            {/* Profile Success / Error Alerts */}
            {profileSuccess && (
              <div className="mb-6 flex items-start gap-3 p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-emerald-800 dark:text-emerald-300 text-sm">
                <CheckCircle2 size={18} className="text-emerald-500 flex-shrink-0 mt-0.5" />
                <span className="font-medium">{profileSuccess}</span>
              </div>
            )}
            {profileError && (
              <div className="mb-6 flex items-start gap-3 p-4 rounded-2xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 text-rose-800 dark:text-rose-300 text-sm">
                <AlertCircle size={18} className="text-rose-500 flex-shrink-0 mt-0.5" />
                <span className="font-medium">{profileError}</span>
              </div>
            )}

            <form onSubmit={handleProfileSubmit} className="space-y-6">
              {/* Avatar Selection Section */}
              <div className="p-5 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800/60 space-y-4">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Traveler Avatar
                </label>

                <div className="flex flex-col sm:flex-row items-center gap-6">
                  {/* Current Active Avatar Preview */}
                  <div className="relative group flex-shrink-0">
                    <div className="w-20 h-20 rounded-2xl overflow-hidden ring-4 ring-white dark:ring-slate-800 shadow-md bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center">
                      {avatar ? (
                        <img
                          src={avatar}
                          alt={name || 'Avatar'}
                          className="w-full h-full object-cover transition duration-300 group-hover:scale-105"
                          onError={(e) => {
                            (e.target as any).src =
                              'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200';
                          }}
                        />
                      ) : (
                        <span className="text-3xl font-black text-white">
                          {(name || 'T').charAt(0).toUpperCase()}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowCustomAvatarUrl(!showCustomAvatarUrl)}
                      title="Toggle custom image URL"
                      className="absolute -bottom-1 -right-1 w-7 h-7 rounded-xl bg-blue-600 text-white shadow-lg flex items-center justify-center hover:bg-blue-700 transition"
                    >
                      <Camera size={14} />
                    </button>
                  </div>

                  {/* Preset Avatars Carousel */}
                  <div className="flex-1 w-full">
                    <p className="text-xs font-medium text-slate-600 dark:text-slate-400 mb-2">
                      Choose a curated explorer avatar:
                    </p>
                    <div className="flex flex-wrap items-center gap-2.5">
                      {PRESET_AVATARS.map((preset) => {
                        const isSelected = avatar === preset.url;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => setAvatar(preset.url)}
                            className={`relative group rounded-xl overflow-hidden p-0.5 transition-all ${
                              isSelected
                                ? 'ring-2 ring-blue-500 ring-offset-2 dark:ring-offset-slate-900 scale-105'
                                : 'hover:scale-105 opacity-80 hover:opacity-100'
                            }`}
                            title={preset.label}
                          >
                            <img
                              src={preset.url}
                              alt={preset.label}
                              className="w-10 h-10 rounded-[10px] object-cover"
                            />
                            {isSelected && (
                              <div className="absolute inset-0 bg-blue-600/30 flex items-center justify-center">
                                <Check size={14} className="text-white drop-shadow font-black" />
                              </div>
                            )}
                          </button>
                        );
                      })}

                      {avatar && (
                        <button
                          type="button"
                          onClick={() => setAvatar('')}
                          className="px-2.5 py-1.5 text-xs text-slate-500 dark:text-slate-400 hover:text-red-500 dark:hover:text-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-500/10 transition"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Custom URL Input Toggle */}
                {showCustomAvatarUrl && (
                  <div className="pt-3 border-t border-slate-200/60 dark:border-slate-800/60">
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      Direct Image URL
                    </label>
                    <input
                      type="url"
                      value={avatar}
                      onChange={(e) => setAvatar(e.target.value)}
                      placeholder="https://example.com/your-photo.jpg"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                    />
                  </div>
                )}
              </div>

              {/* Form Input Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {/* Full Name */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Full Name <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <User size={16} />
                    </div>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Elena Rostova"
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-medium text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                    />
                  </div>
                </div>

                {/* Email (Read-only) */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                      Email Address
                    </label>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                      <CheckCircle2 size={11} /> Verified
                    </span>
                  </div>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Mail size={16} />
                    </div>
                    <input
                      type="email"
                      disabled
                      value={user?.email || ''}
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200/60 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-800/50 text-sm font-medium text-slate-500 dark:text-slate-400 cursor-not-allowed select-none"
                    />
                  </div>
                </div>

                {/* Phone Number */}
                <div className={`space-y-1.5 relative ${isPhoneOpen ? 'z-50' : 'z-20'}`}>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Phone Number
                  </label>
                  <PhoneInputWithCountry
                    value={phone}
                    defaultCountryCode={countryCode}
                    heightClassName="h-12"
                    direction="auto"
                    onDropdownToggle={setIsPhoneOpen}
                    onChange={(newVal) => setPhone(newVal)}
                    onCountryChange={(c) => {
                      setCountryCode(c.code);
                      if (!country) setCountry(c.name);
                    }}
                  />
                </div>

                {/* Country / Region */}
                <div className={`space-y-1.5 relative ${isCountryOpen ? 'z-50' : 'z-10'}`}>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Country / Region
                  </label>
                  <CountrySelectDropdown
                    value={country}
                    placeholder="Select country"
                    heightClassName="h-12"
                    direction="auto"
                    align="right"
                    onDropdownToggle={setIsCountryOpen}
                    onChange={(c) => {
                      setCountry(c.name);
                      setCountryCode(c.code);
                    }}
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                {hasProfileChanges && (
                  <button
                    type="button"
                    onClick={handleResetProfile}
                    disabled={profileLoading}
                    className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                  >
                    Discard Changes
                  </button>
                )}

                <button
                  type="submit"
                  disabled={profileLoading || !hasProfileChanges}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-bold shadow-sm shadow-blue-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition duration-200"
                >
                  {profileLoading ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      Saving Profile...
                    </>
                  ) : (
                    <>
                      <Check size={14} />
                      Save Profile Changes
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Card 2: Security & Password Management */}
          <div className="bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl p-6 sm:p-8 shadow-sm backdrop-blur-sm">
            <div className="flex items-center gap-3 pb-5 mb-6 border-b border-slate-100 dark:border-slate-800">
              <div className="w-10 h-10 rounded-2xl bg-purple-500/10 dark:bg-purple-500/20 text-purple-600 dark:text-purple-400 flex items-center justify-center font-bold">
                <Lock size={20} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Security & Password
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Ensure your bookings and account access remain secure
                </p>
              </div>
            </div>

            {/* Password Success / Error Alerts */}
            {passwordSuccess && (
              <div className="mb-6 flex items-start gap-3 p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-emerald-800 dark:text-emerald-300 text-sm">
                <CheckCircle2 size={18} className="text-emerald-500 flex-shrink-0 mt-0.5" />
                <span className="font-medium">{passwordSuccess}</span>
              </div>
            )}
            {passwordError && (
              <div className="mb-6 flex items-start gap-3 p-4 rounded-2xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 text-rose-800 dark:text-rose-300 text-sm">
                <AlertCircle size={18} className="text-rose-500 flex-shrink-0 mt-0.5" />
                <span className="font-medium">{passwordError}</span>
              </div>
            )}

            <form onSubmit={handlePasswordSubmit} className="space-y-5">
              {/* Current Password */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  Current Password <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock size={16} />
                  </div>
                  <input
                    type={showCurrentPassword ? 'text' : 'password'}
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter your current password"
                    className="w-full pl-10 pr-11 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-medium text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition"
                  >
                    {showCurrentPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* New Password & Confirm Password Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {/* New Password */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    New Password <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Lock size={16} />
                    </div>
                    <input
                      type={showNewPassword ? 'text' : 'password'}
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="w-full pl-10 pr-11 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-medium text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 transition"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition"
                    >
                      {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                {/* Confirm Password */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Confirm New Password <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Lock size={16} />
                    </div>
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repeat new password"
                      className="w-full pl-10 pr-11 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-medium text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 transition"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition"
                    >
                      {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Real-time Password Requirements Check */}
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-4 text-xs">
                <span
                  className={`inline-flex items-center gap-1.5 font-medium transition ${
                    newPassword.length >= 6
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      newPassword.length >= 6 ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-600'
                    }`}
                  />
                  At least 6 characters
                </span>

                <span
                  className={`inline-flex items-center gap-1.5 font-medium transition ${
                    newPassword && confirmPassword && newPassword === confirmPassword
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      newPassword && confirmPassword && newPassword === confirmPassword
                        ? 'bg-emerald-500'
                        : 'bg-slate-300 dark:bg-slate-600'
                    }`}
                  />
                  Passwords match
                </span>
              </div>

              {/* Submit Password Button */}
              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={passwordLoading || !currentPassword || !newPassword || !confirmPassword}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-purple-600 dark:hover:bg-purple-700 text-white text-xs font-bold shadow-sm disabled:opacity-50 disabled:cursor-not-allowed transition duration-200"
                >
                  {passwordLoading ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      Updating Password...
                    </>
                  ) : (
                    <>
                      <Shield size={14} />
                      Update Password
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* ─── Right Column (1 Col): Explorer Status & Session Cards ─── */}
        <div className="space-y-6">
          {/* Explorer Identity Card */}
          <div className="relative overflow-hidden rounded-3xl p-6 bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800/80 shadow-sm backdrop-blur-sm">
            {/* Subtle atmospheric ambient glow */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-blue-500/10 via-indigo-500/5 to-transparent rounded-full blur-2xl pointer-events-none" />

            <div className="flex items-center justify-between mb-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20">
                <Award size={12} className="text-amber-500" />
                {user?.role === 'ADMIN' ? 'Administrator' : 'Verified Explorer'}
              </span>
              <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500">
                ID: {user?.id ? user.id.slice(0, 8) : 'TRV'}
              </span>
            </div>

            <div className="flex items-center gap-4 my-5">
              <div className="w-14 h-14 rounded-2xl overflow-hidden ring-2 ring-blue-500/20 dark:ring-indigo-400/30 flex-shrink-0 bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-sm">
                {user?.avatar ? (
                  <img
                    src={user.avatar}
                    alt={user?.name || ''}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-xl font-black text-white">
                    {(user?.name || 'T').charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="font-black text-base text-slate-900 dark:text-white truncate">
                  {user?.name}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  {user?.email}
                </p>
              </div>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-2 gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
              <div className="p-3 rounded-2xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800/60">
                <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 text-[11px] font-medium mb-1">
                  <Luggage size={12} className="text-blue-500" />
                  Bookings
                </div>
                <div className="text-lg font-black text-slate-900 dark:text-white">
                  {bookingsCount}
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800/60">
                <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 text-[11px] font-medium mb-1">
                  <Heart size={12} className="text-rose-500" />
                  Wishlist
                </div>
                <div className="text-lg font-black text-slate-900 dark:text-white">
                  {wishlistCount}
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1">
                <Calendar size={12} className="text-slate-400" />
                Joined {memberSince}
              </span>
              <span>{joinDays} days active</span>
            </div>
          </div>

          {/* Account Security & Session */}
          <div className="bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl p-6 shadow-sm backdrop-blur-sm space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-2">
              <Shield size={14} className="text-slate-500" />
              Active Session
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Signed in as <span className="font-semibold text-slate-900 dark:text-white">{user?.email}</span>. Signing out will conclude your session on this device.
            </p>

            <button
              type="button"
              onClick={onLogout}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 text-rose-600 dark:text-rose-400 font-bold text-xs hover:bg-rose-100 dark:hover:bg-rose-500/20 transition-all group"
            >
              <LogOut size={14} className="transition-transform group-hover:-translate-x-0.5" />
              Sign Out of Terravo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountSettingsTab;
