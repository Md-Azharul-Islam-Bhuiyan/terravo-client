'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Topbar from '@/components/common/Topbar';
import Navbar from '@/components/common/Navbar';
import Footer from '@/components/common/Footer';
import { useAuth } from '@/lib/context/AuthContext';
import { useWishlist } from '@/lib/context/WishlistContext';
import { Api } from '@/lib/api/apiClient';
import {
  MapPin, Plane, ShoppingBag, Calendar, DollarSign,
  Package, User, ArrowRight, Heart, Star, Clock,
  Globe, CreditCard, Settings, Bell, ChevronRight,
  Compass, Camera, Luggage, TrendingUp, Award,
  Sun, Cloud, CloudRain, Ticket, Map, Shield,
  Edit3, LogOut, Bookmark, Eye
} from 'lucide-react';

const DashboardPageContent = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isAuthenticated, isLoading: authLoading, logout } = useAuth();
  const { wishlistItems, loading: wishlistLoading, toggleWishlist } = useWishlist();
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const validTabs = ['overview', 'bookings', 'wishlist', 'settings'] as const;
  type TabType = typeof validTabs[number];
  const tabParam = searchParams.get('tab');
  const initialTab: TabType = validTabs.includes(tabParam as TabType) ? (tabParam as TabType) : 'overview';
  const [activeTab, setActiveTab] = useState<TabType>(initialTab);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/signin');
    }
  }, [authLoading, isAuthenticated, router]);

  useEffect(() => {
    async function loadBookings() {
      const data = await Api.getMyBookings();
      if (data) {
        setBookings(data);
      }
      setLoading(false);
    }
    if (isAuthenticated) {
      loadBookings();
    }
  }, [isAuthenticated]);

  if (authLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen bg-white dark:bg-slate-950 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-3 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Loading your travel world...</p>
        </div>
      </div>
    );
  }

  const totalSpent = bookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0);
  const totalItems = bookings.reduce((sum, b) => sum + (b.items?.length || 0), 0);
  const completedBookings = bookings.filter((b) => b.status === 'Completed').length;
  const pendingBookings = bookings.filter((b) => b.status === 'Pending').length;
  const confirmedBookings = bookings.filter((b) => b.status === 'Confirmed').length;
  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    : 'N/A';
  const joinDays = user?.createdAt
    ? Math.floor((Date.now() - new Date(user.createdAt).getTime()) / (1000 * 60 * 60 * 24))
    : 0;

  const statusConfig: Record<string, { color: string; bg: string; border: string; icon: any }> = {
    Pending: { color: 'text-amber-500', bg: 'bg-amber-500/10', border: 'border-amber-500/20', icon: Clock },
    Confirmed: { color: 'text-blue-500', bg: 'bg-blue-500/10', border: 'border-blue-500/20', icon: Shield },
    Completed: { color: 'text-emerald-500', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', icon: Award },
  };

  const firstName = user?.name?.split(' ')[0] || 'Traveler';
  const greetingHour = new Date().getHours();
  const greeting =
    greetingHour < 12 ? 'Good morning' : greetingHour < 17 ? 'Good afternoon' : 'Good evening';

  const profilePic = user?.avatar;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      <Topbar />
      <Navbar />

      {/* ─── Hero Profile Banner ─── */}
      <div className="relative overflow-hidden">
        {/* Gradient Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxjaXJjbGUgY3g9IjIwIiBjeT0iMjAiIHI9IjEiIGZpbGw9InJnYmEoMjU1LDI1NSwyNTUsMC4xKSIvPjwvZz48L3N2Zz4=')] opacity-60" />
        
        {/* Floating decorative elements */}
        <div className="absolute top-10 left-[10%] w-20 h-20 bg-white/5 rounded-full blur-xl animate-pulse" />
        <div className="absolute bottom-5 right-[15%] w-32 h-32 bg-purple-400/10 rounded-full blur-2xl" />
        <div className="absolute top-1/2 right-[30%] w-16 h-16 bg-blue-300/10 rounded-full blur-lg" />

        <div className="relative max-w-7xl mx-auto px-4 lg:px-8 py-10 lg:py-14">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
            {/* Profile Info */}
            <div className="flex items-center gap-5">
              {profilePic ? (
                <img
                  src={profilePic}
                  alt={user?.name || ''}
                  className="w-20 h-20 lg:w-24 lg:h-24 rounded-2xl object-cover ring-4 ring-white/20 shadow-2xl shadow-black/20 flex-shrink-0"
                />
              ) : (
                <div className="w-20 h-20 lg:w-24 lg:h-24 rounded-2xl bg-white/10 backdrop-blur-sm flex items-center justify-center ring-4 ring-white/20 shadow-2xl flex-shrink-0">
                  <span className="text-3xl lg:text-4xl font-black text-white">
                    {firstName.charAt(0)}
                  </span>
                </div>
              )}
              <div>
                <p className="text-blue-200 text-sm font-medium mb-0.5">{greeting},</p>
                <h1 className="text-2xl lg:text-3xl font-black text-white tracking-tight leading-tight">
                  {user?.name}
                </h1>
                <div className="flex items-center gap-3 mt-2 flex-wrap">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/10 backdrop-blur-sm rounded-full text-[11px] font-bold text-white/90 border border-white/10">
                    <Globe size={12} />
                    {user?.email}
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/20 backdrop-blur-sm rounded-full text-[11px] font-bold text-emerald-300 border border-emerald-500/20">
                    <Award size={12} />
                    {user?.role === 'ADMIN' ? 'Administrator' : 'Explorer'}
                  </span>
                </div>
              </div>
            </div>

            {/* Profile Actions */}
            <div className="flex items-center gap-2 flex-shrink-0">
              <Link
                href="/packages"
                className="flex items-center gap-2 px-5 py-2.5 bg-white text-indigo-700 font-bold text-xs rounded-xl shadow-lg shadow-black/10 hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all"
              >
                <Compass size={14} />
                <span>Explore Trips</span>
              </Link>
              {user?.role === 'ADMIN' && (
                <Link
                  href="/admin"
                  className="flex items-center gap-2 px-4 py-2.5 bg-white/10 backdrop-blur-sm border border-white/20 text-white font-bold text-xs rounded-xl hover:bg-white/20 transition-all"
                >
                  <Settings size={14} />
                  <span>Admin Panel</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ─── Navigation Tabs ─── */}
      <div className="sticky top-[68px] z-40 bg-white/90 dark:bg-slate-950/90 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 lg:px-8">
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar -mb-px">
            {[
              { key: 'overview' as const, label: 'Overview', icon: TrendingUp },
              { key: 'bookings' as const, label: 'My Bookings', icon: Ticket },
              { key: 'wishlist' as const, label: 'Saved Places', icon: Heart },
              { key: 'settings' as const, label: 'Account', icon: Settings },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-2 px-5 py-3.5 text-sm font-semibold whitespace-nowrap border-b-2 transition-all ${
                  activeTab === tab.key
                    ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <tab.icon size={16} />
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ─── Main Content ─── */}
      <div className="flex-1 max-w-7xl mx-auto w-full px-4 lg:px-8 py-8">

        {/* ═══ OVERVIEW TAB ═══ */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  label: 'Total Bookings',
                  value: bookings.length,
                  icon: Calendar,
                  color: 'from-blue-500 to-blue-600',
                  iconBg: 'bg-blue-500/10',
                  iconColor: 'text-blue-500',
                  sub: `${completedBookings} completed`,
                },
                {
                  label: 'Total Invested',
                  value: `$${totalSpent.toLocaleString()}`,
                  icon: DollarSign,
                  color: 'from-emerald-500 to-emerald-600',
                  iconBg: 'bg-emerald-500/10',
                  iconColor: 'text-emerald-500',
                  sub: 'in travel experiences',
                },
                {
                  label: 'Items Booked',
                  value: totalItems,
                  icon: Package,
                  color: 'from-amber-500 to-orange-500',
                  iconBg: 'bg-amber-500/10',
                  iconColor: 'text-amber-500',
                  sub: 'packages & products',
                },
                {
                  label: 'Member For',
                  value: joinDays > 0 ? `${joinDays}d` : 'Today',
                  icon: Award,
                  color: 'from-purple-500 to-purple-600',
                  iconBg: 'bg-purple-500/10',
                  iconColor: 'text-purple-500',
                  sub: `Since ${memberSince}`,
                },
              ].map((stat, i) => (
                <div
                  key={i}
                  className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 hover:border-blue-500/30 dark:hover:border-blue-500/30 hover:shadow-lg hover:shadow-blue-500/5 transition-all duration-300"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className={`w-10 h-10 rounded-xl ${stat.iconBg} flex items-center justify-center`}>
                      <stat.icon className={stat.iconColor} size={18} />
                    </div>
                  </div>
                  <p className="text-2xl lg:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                    {stat.value}
                  </p>
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
                    {stat.label}
                  </p>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">{stat.sub}</p>
                </div>
              ))}
            </div>

            {/* Booking Status Breakdown + Quick Actions */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Booking Status */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-5 flex items-center gap-2">
                  <Ticket size={16} className="text-blue-500" />
                  Booking Status
                </h3>
                <div className="space-y-4">
                  {[
                    { label: 'Pending', count: pendingBookings, color: 'bg-amber-500', bar: 'bg-amber-500/20' },
                    { label: 'Confirmed', count: confirmedBookings, color: 'bg-blue-500', bar: 'bg-blue-500/20' },
                    { label: 'Completed', count: completedBookings, color: 'bg-emerald-500', bar: 'bg-emerald-500/20' },
                  ].map((s) => (
                    <div key={s.label}>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">{s.label}</span>
                        <span className="text-xs font-black text-slate-900 dark:text-white">{s.count}</span>
                      </div>
                      <div className={`h-2 rounded-full ${s.bar}`}>
                        <div
                          className={`h-full rounded-full ${s.color} transition-all duration-700`}
                          style={{
                            width: bookings.length > 0 ? `${(s.count / bookings.length) * 100}%` : '0%',
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
                {bookings.length === 0 && (
                  <p className="text-xs text-slate-400 dark:text-slate-500 text-center mt-4 italic">
                    No bookings yet
                  </p>
                )}
              </div>

              {/* Quick Actions */}
              <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-5 flex items-center gap-2">
                  <Compass size={16} className="text-blue-500" />
                  Explore Terravo
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { label: 'Packages', desc: 'Travel deals', icon: Plane, href: '/packages', gradient: 'from-blue-500 to-indigo-600' },
                    { label: 'Transport', desc: 'Rent vehicles', icon: Luggage, href: '/transport', gradient: 'from-emerald-500 to-teal-600' },
                    { label: 'Shop', desc: 'Travel gear', icon: ShoppingBag, href: '/shop', gradient: 'from-amber-500 to-orange-600' },
                    { label: 'Blog', desc: 'Travel stories', icon: Camera, href: '/blog', gradient: 'from-pink-500 to-rose-600' },
                  ].map((action, i) => (
                    <Link
                      key={i}
                      href={action.href}
                      className="group relative bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/50 rounded-2xl p-5 hover:border-transparent hover:shadow-xl transition-all duration-300 overflow-hidden"
                    >
                      <div className={`absolute inset-0 bg-gradient-to-br ${action.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />
                      <div className="relative z-10">
                        <action.icon
                          size={22}
                          className="text-slate-600 dark:text-slate-300 group-hover:text-white transition-colors mb-3"
                        />
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-white transition-colors">
                          {action.label}
                        </h4>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 group-hover:text-white/70 transition-colors mt-0.5">
                          {action.desc}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {/* Recent Bookings Preview */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Clock size={16} className="text-blue-500" />
                  Recent Activity
                </h3>
                {bookings.length > 0 && (
                  <button
                    onClick={() => setActiveTab('bookings')}
                    className="text-xs font-semibold text-blue-500 hover:text-blue-400 flex items-center gap-1 transition-colors"
                  >
                    View all
                    <ChevronRight size={14} />
                  </button>
                )}
              </div>

              {loading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex items-center gap-4 animate-pulse">
                      <div className="w-10 h-10 bg-slate-200 dark:bg-slate-800 rounded-xl" />
                      <div className="flex-1 space-y-2">
                        <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-1/3" />
                        <div className="h-2 bg-slate-200 dark:bg-slate-800 rounded w-1/2" />
                      </div>
                      <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-16" />
                    </div>
                  ))}
                </div>
              ) : bookings.length === 0 ? (
                <div className="text-center py-10">
                  <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Plane size={24} className="text-slate-400 dark:text-slate-500" />
                  </div>
                  <h4 className="text-base font-bold text-slate-900 dark:text-white mb-1">
                    Your adventure starts here
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-5 max-w-xs mx-auto">
                    Explore our curated travel packages and book your first dream vacation.
                  </p>
                  <Link
                    href="/packages"
                    className="inline-flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold text-xs rounded-xl shadow-lg shadow-blue-500/20 hover:shadow-xl hover:scale-[1.02] transition-all"
                  >
                    Browse Packages
                    <ArrowRight size={13} />
                  </Link>
                </div>
              ) : (
                <div className="space-y-2">
                  {bookings.slice(0, 5).map((booking) => {
                    const cfg = statusConfig[booking.status] || statusConfig.Pending;
                    const StatusIcon = cfg.icon;
                    return (
                      <div
                        key={booking.id}
                        className="flex items-center gap-4 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group"
                      >
                        <div className={`w-10 h-10 rounded-xl ${cfg.bg} flex items-center justify-center flex-shrink-0`}>
                          <StatusIcon size={16} className={cfg.color} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                            Booking #{booking.bookingNumber}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {booking.items?.length || 0} item{(booking.items?.length || 0) !== 1 ? 's' : ''} •{' '}
                            {new Date(booking.createdAt).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                            })}
                          </p>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <p className="text-sm font-black text-slate-900 dark:text-white">
                            ${booking.totalAmount?.toLocaleString()}
                          </p>
                          <span className={`inline-block text-[10px] font-bold ${cfg.color}`}>
                            {booking.status}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ═══ BOOKINGS TAB ═══ */}
        {activeTab === 'bookings' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white">My Bookings</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {bookings.length} total booking{bookings.length !== 1 ? 's' : ''}
                </p>
              </div>
            </div>

            {loading ? (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 animate-pulse">
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex gap-4">
                      <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-24" />
                      <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded flex-1" />
                      <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-20" />
                    </div>
                  ))}
                </div>
              </div>
            ) : bookings.length === 0 ? (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-16 text-center">
                <div className="w-20 h-20 bg-blue-50 dark:bg-blue-500/10 rounded-2xl flex items-center justify-center mx-auto mb-5">
                  <Plane size={32} className="text-blue-500" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">No bookings yet</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 max-w-sm mx-auto">
                  Your travel journey begins with a single booking. Explore our carefully curated packages.
                </p>
                <Link
                  href="/packages"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold text-sm rounded-xl shadow-lg shadow-blue-500/20 hover:shadow-xl hover:scale-[1.02] transition-all"
                >
                  Explore Packages
                  <ArrowRight size={15} />
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {bookings.map((booking) => {
                  const cfg = statusConfig[booking.status] || statusConfig.Pending;
                  const StatusIcon = cfg.icon;
                  return (
                    <div
                      key={booking.id}
                      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 hover:border-blue-500/30 dark:hover:border-blue-500/30 hover:shadow-lg hover:shadow-blue-500/5 transition-all duration-300"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                        {/* Icon */}
                        <div className={`w-12 h-12 rounded-xl ${cfg.bg} flex items-center justify-center flex-shrink-0`}>
                          <StatusIcon size={20} className={cfg.color} />
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                              Booking #{booking.bookingNumber}
                            </h4>
                            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${cfg.bg} ${cfg.color} ${cfg.border}`}>
                              <StatusIcon size={10} />
                              {booking.status}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {booking.items?.length || 0} item{(booking.items?.length || 0) !== 1 ? 's' : ''} •
                            Booked on{' '}
                            {new Date(booking.createdAt).toLocaleDateString('en-US', {
                              month: 'long',
                              day: 'numeric',
                              year: 'numeric',
                            })}
                          </p>
                        </div>

                        {/* Amount */}
                        <div className="text-left sm:text-right flex-shrink-0">
                          <p className="text-lg font-black text-slate-900 dark:text-white">
                            ${booking.totalAmount?.toLocaleString()}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ═══ WISHLIST TAB ═══ */}
        {activeTab === 'wishlist' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-black text-slate-900 dark:text-white">Saved Places</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {wishlistItems.length} saved item{wishlistItems.length !== 1 ? 's' : ''}
              </p>
            </div>

            {wishlistLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 animate-pulse">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 bg-slate-200 dark:bg-slate-800 rounded-xl" />
                      <div className="flex-1 space-y-2">
                        <div className="h-3 w-1/3 bg-slate-200 dark:bg-slate-800 rounded" />
                        <div className="h-2 w-1/2 bg-slate-200 dark:bg-slate-800 rounded" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : wishlistItems.length === 0 ? (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-16 text-center">
                <div className="w-20 h-20 bg-pink-50 dark:bg-pink-500/10 rounded-2xl flex items-center justify-center mx-auto mb-5">
                  <Heart size={32} className="text-pink-500" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">No saved places yet</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 max-w-sm mx-auto">
                  Browse our travel packages and tap the heart icon to save your favorites here.
                </p>
                <Link
                  href="/packages"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-pink-500 to-rose-600 text-white font-bold text-sm rounded-xl shadow-lg shadow-pink-500/20 hover:shadow-xl hover:scale-[1.02] transition-all"
                >
                  Discover Places
                  <ArrowRight size={15} />
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {wishlistItems.map((item) => {
                  const data = item.data;
                  const detailUrl = item.itemType === 'package' ? `/packages/${item.itemId}` : item.itemType === 'transport' ? `/transport/${item.itemId}` : `/shop/${item.itemId}`;
                  const image = data?.imgUrl || data?.img || data?.image;
                  const title = data?.title || data?.name;
                  const subtitle = data?.location || data?.category || '';
                  const price = data?.numericPrice || data?.numericPricePerDay || 0;

                  return (
                    <div
                      key={item.id}
                      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 hover:border-blue-500/30 dark:hover:border-blue-500/30 hover:shadow-lg hover:shadow-blue-500/5 transition-all duration-300"
                    >
                      <div className="flex items-center gap-4">
                        {image && (
                          <Link href={detailUrl} className="flex-shrink-0">
                            <img src={image} alt={title} className="w-16 h-16 rounded-xl object-cover" />
                          </Link>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="px-2 py-0.5 bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 text-[10px] font-bold rounded-full uppercase">
                              {item.itemType}
                            </span>
                          </div>
                          <Link href={detailUrl} className="block">
                            <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate hover:text-blue-500 transition-colors">
                              {title}
                            </h4>
                          </Link>
                          {subtitle && (
                            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{subtitle}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-3">
                          {price > 0 && (
                            <p className="text-sm font-black text-slate-900 dark:text-white">
                              ${Number(price).toLocaleString()}
                            </p>
                          )}
                          <button
                            onClick={() => toggleWishlist(item.itemType, item.itemId)}
                            className="p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-xl transition-colors"
                          >
                            <Heart size={16} fill="currentColor" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ═══ SETTINGS TAB ═══ */}
        {activeTab === 'settings' && (
          <div className="space-y-6 max-w-2xl">
            <div>
              <h2 className="text-xl font-black text-slate-900 dark:text-white">Account Settings</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Manage your profile and preferences
              </p>
            </div>

            {/* Profile Card */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-5 flex items-center gap-2">
                <User size={16} className="text-blue-500" />
                Profile Information
              </h3>
              <div className="flex items-center gap-5 mb-6">
                {profilePic ? (
                  <img
                    src={profilePic}
                    alt={user?.name || ''}
                    className="w-16 h-16 rounded-2xl object-cover ring-2 ring-slate-200 dark:ring-slate-700 flex-shrink-0"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center ring-2 ring-slate-200 dark:ring-slate-700 flex-shrink-0">
                    <span className="text-2xl font-black text-white">{firstName.charAt(0)}</span>
                  </div>
                )}
                <div>
                  <h4 className="text-base font-bold text-slate-900 dark:text-white">{user?.name}</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{user?.email}</p>
                </div>
              </div>

              <div className="space-y-4">
                {[
                  { label: 'Full Name', value: user?.name || '-' },
                  { label: 'Email Address', value: user?.email || '-' },
                  { label: 'Phone Number', value: user?.phone || 'Not set' },
                  { label: 'Country', value: user?.country || 'Not set' },
                  { label: 'Member Since', value: memberSince },
                  { label: 'Account Role', value: user?.role === 'ADMIN' ? 'Administrator' : 'Traveler' },
                ].map((field) => (
                  <div key={field.label} className="flex items-center justify-between py-3 border-b border-slate-100 dark:border-slate-800 last:border-0">
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{field.label}</span>
                    <span className="text-sm font-bold text-slate-900 dark:text-white">{field.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Danger Zone */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                <Shield size={16} className="text-slate-500" />
                Session
              </h3>
              <button
                onClick={logout}
                className="flex items-center gap-2 px-5 py-2.5 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-red-600 dark:text-red-400 font-bold text-xs rounded-xl hover:bg-red-100 dark:hover:bg-red-500/20 transition-all"
              >
                <LogOut size={14} />
                Sign Out
              </button>
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default DashboardPageContent;
