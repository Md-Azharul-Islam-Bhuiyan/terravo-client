'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Topbar from '@/components/common/Topbar';
import Navbar from '@/components/common/Navbar';
import Footer from '@/components/common/Footer';
import BackToTop from '@/components/common/BackToTop';
import Breadcrumb from '@/components/common/Breadcrumb';
import PageTransition from '@/components/common/PageTransition';
import { Api } from '@/lib/api/apiClient';
import { useCart } from '@/lib/context/CartContext';
import { useWishlist } from '@/lib/context/WishlistContext';
import { useAuth } from '@/lib/context/AuthContext';
import { useRequireAuth } from '@/lib/hooks/useRequireAuth';
import {
  ArrowLeft, Heart, ShoppingCart, Users, Settings2, Fuel,
  Share2, CheckCircle2, ShieldCheck, Award, PhoneCall,
  Calendar, Check, ChevronRight, Luggage, Wind, Key,
  Sparkles, Car, AlertCircle
} from 'lucide-react';

interface TransportDetailPageProps {
  transportId: string;
}

const TransportDetailPage: React.FC<TransportDetailPageProps> = ({ transportId }) => {
  const router = useRouter();
  const { requireAuth } = useRequireAuth();
  const { addToCart, openCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { isAuthenticated } = useAuth();
  const [vehicle, setVehicle] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [rentalDays, setRentalDays] = useState(1);
  const [includeGps, setIncludeGps] = useState(false);
  const [includeInsurance, setIncludeInsurance] = useState(true);

  useEffect(() => {
    async function loadTransport() {
      // First try getTransportById, fallback to getTransports list
      let data = await Api.getTransportById(transportId);
      if (!data) {
        const list = await Api.getTransports();
        data = list?.find((item: any, idx: number) =>
          String(item.id) === String(transportId) ||
          item.vehicleCode === transportId ||
          item.No === transportId ||
          idx.toString() === transportId ||
          (idx + 1).toString() === transportId
        );
      }
      if (data) setVehicle(data);
      setLoading(false);
    }
    loadTransport();
  }, [transportId]);

  const baseDailyPrice = vehicle?.numericPricePerDay || parseInt(String(vehicle?.pricePerDay || '').replace(/[^0-9]/g, '')) || 75;
  const gpsExtra = includeGps ? 10 * rentalDays : 0;
  const insuranceExtra = includeInsurance ? 15 * rentalDays : 0;
  const totalRentalPrice = (baseDailyPrice * rentalDays) + gpsExtra + insuranceExtra;

  const handleRentNow = () => {
    if (!vehicle) return;
    requireAuth(() => {
      addToCart({
        id: vehicle.id || vehicle.No || transportId,
        name: `${vehicle.name} (${rentalDays} ${rentalDays === 1 ? 'Day' : 'Days'} Rental)`,
        category: 'Transport Rental',
        price: totalRentalPrice,
        image: vehicle.img,
      });
      openCart();
    });
  };

  const handleToggleWishlist = async () => {
    requireAuth(async () => {
      const numId = parseInt(String(vehicle?.id || transportId)) || 1;
      await toggleWishlist('transport', numId, vehicle);
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
        <Topbar />
        <Navbar />
        <div className="flex-1 flex items-center justify-center py-24">
          <div className="text-center">
            <div className="w-12 h-12 border-3 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Loading vehicle details...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!vehicle) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
        <Topbar />
        <Navbar />
        <div className="flex-1 flex items-center justify-center py-24">
          <div className="text-center max-w-md mx-auto px-4">
            <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Car size={28} className="text-slate-400" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Vehicle Not Found</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
              The rental vehicle you are looking for is currently unavailable or has been reserved.
            </p>
            <Link
              href="/transport"
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-blue-500/20 transition-all"
            >
              <ArrowLeft size={14} />
              Browse All Vehicles
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const numId = parseInt(String(vehicle?.id || transportId)) || 1;
  const saved = isInWishlist('transport', numId);

  return (
    <PageTransition>
    <div id="main-content" className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      <Topbar />
      <Navbar />

      {/* Breadcrumb Bar */}
      <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 sticky top-[68px] z-30">
        <div className="max-w-[1440px] mx-auto px-4 lg:px-8 py-3.5 flex items-center justify-between gap-4">
          <div className="flex-1 min-w-0 pr-4">
            <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Transport', href: '/transport' }, { label: vehicle.name }]} />
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              onClick={handleToggleWishlist}
              className={`p-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all ${
                saved
                  ? 'bg-rose-50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/20 text-rose-500'
                  : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-rose-300 dark:hover:border-rose-500/30'
              }`}
              title={saved ? 'Remove from Wishlist' : 'Save to Wishlist'}
            >
              <Heart size={15} fill={saved ? 'currentColor' : 'none'} />
              <span className="hidden sm:inline">{saved ? 'Saved' : 'Save'}</span>
            </button>

            <button
              onClick={() => {
                if (typeof navigator !== 'undefined' && navigator.share) {
                  navigator.share({ title: vehicle.name, url: window.location.href });
                }
              }}
              className="p-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-700 dark:text-slate-300 hover:text-blue-500 text-xs font-bold flex items-center gap-1.5 transition-all"
              title="Share Vehicle"
            >
              <Share2 size={15} />
              <span className="hidden sm:inline">Share</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 max-w-[1440px] mx-auto w-full px-4 lg:px-8 py-8 space-y-8">
        {/* Title Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="px-3 py-1 bg-blue-500/10 text-blue-500 border border-blue-500/20 rounded-full text-[11px] font-extrabold uppercase tracking-wider">
                {vehicle.category} Class
              </span>
              <span className="px-3 py-1 bg-purple-500/10 text-purple-500 border border-purple-500/20 rounded-full text-[11px] font-extrabold uppercase tracking-wider">
                {vehicle.type} Grade
              </span>
              <span className="px-3 py-1 bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 rounded-full text-[11px] font-extrabold uppercase tracking-wider">
                {vehicle.size}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
              {vehicle.name}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-2">
              <span>Vehicle Code: <strong className="text-slate-700 dark:text-slate-200 font-mono">{vehicle.vehicleCode || `#${vehicle.No || 'TR-01'}`}</strong></span>
              <span className="text-slate-300 dark:text-slate-700">•</span>
              <span className="text-emerald-500 font-semibold flex items-center gap-1">
                <CheckCircle2 size={13} /> Available for Instant Pickup
              </span>
            </p>

            {/* Mobile Price Tag */}
            <div className="flex items-baseline gap-1.5 mt-3 lg:hidden">
              <span className="text-2xl font-black text-blue-600 dark:text-blue-400">
                ${baseDailyPrice.toLocaleString()}
              </span>
              <span className="text-xs text-slate-500">/ day</span>
            </div>
          </div>

          <div className="hidden lg:block text-right">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Daily Rate</span>
            <div className="flex items-baseline justify-end gap-1.5">
              <span className="text-3xl font-black text-blue-600 dark:text-blue-400">
                ${baseDailyPrice.toLocaleString()}
              </span>
              <span className="text-xs text-slate-500">/ day</span>
            </div>
          </div>
        </div>

        {/* Hero Showcase Image Card */}
        <div className="relative h-[340px] sm:h-[420px] lg:h-[480px] rounded-3xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800 group bg-slate-900">
          <img
            src={vehicle.img}
            alt={vehicle.name}
            onError={(e) => {
              e.currentTarget.src = "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=compress&cs=tinysrgb&w=1200";
            }}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
          <div className="absolute bottom-6 left-6 right-6 flex items-center justify-between text-white">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold uppercase tracking-wider px-3.5 py-1.5 bg-white/20 backdrop-blur-md rounded-full border border-white/20">
                {vehicle.transmission} Transmission
              </span>
              <span className="text-xs font-bold uppercase tracking-wider px-3.5 py-1.5 bg-white/20 backdrop-blur-md rounded-full border border-white/20">
                {vehicle.seats} Passengers
              </span>
            </div>
          </div>
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Main Specs Area */}
          <div className="lg:col-span-2 space-y-8">
            {/* 6 Key Specifications Matrix */}
            <div>
              <h3 className="text-lg font-black text-slate-900 dark:text-white mb-4">Vehicle Specifications</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 hover:border-blue-500/30 hover:shadow-md transition-all">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/10 dark:bg-blue-500/15 flex items-center justify-center mb-3 text-blue-500">
                    <Users size={20} />
                  </div>
                  <p className="text-base font-black text-slate-900 dark:text-white">{vehicle.seats} Passengers</p>
                  <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5">Seating Capacity</p>
                </div>

                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 hover:border-purple-500/30 hover:shadow-md transition-all">
                  <div className="w-10 h-10 rounded-xl bg-purple-500/10 dark:bg-purple-500/15 flex items-center justify-center mb-3 text-purple-500">
                    <Settings2 size={20} />
                  </div>
                  <p className="text-base font-black text-slate-900 dark:text-white">{vehicle.transmission}</p>
                  <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5">Gearbox Type</p>
                </div>

                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 hover:border-amber-500/30 hover:shadow-md transition-all">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/10 dark:bg-amber-500/15 flex items-center justify-center mb-3 text-amber-500">
                    <Car size={20} />
                  </div>
                  <p className="text-base font-black text-slate-900 dark:text-white">{vehicle.size || vehicle.category}</p>
                  <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5">Class & Body Type</p>
                </div>

                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 hover:border-emerald-500/30 hover:shadow-md transition-all">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 dark:bg-emerald-500/15 flex items-center justify-center mb-3 text-emerald-500">
                    <Luggage size={20} />
                  </div>
                  <p className="text-base font-black text-slate-900 dark:text-white">
                    {vehicle.seats >= 7 ? '4-5 Large Bags' : vehicle.seats >= 5 ? '3-4 Large Bags' : '2 Large Bags'}
                  </p>
                  <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5">Trunk Capacity</p>
                </div>

                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 hover:border-cyan-500/30 hover:shadow-md transition-all">
                  <div className="w-10 h-10 rounded-xl bg-cyan-500/10 dark:bg-cyan-500/15 flex items-center justify-center mb-3 text-cyan-500">
                    <Wind size={20} />
                  </div>
                  <p className="text-base font-black text-slate-900 dark:text-white">Dual-Zone A/C</p>
                  <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5">Climate Control</p>
                </div>

                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 hover:border-rose-500/30 hover:shadow-md transition-all">
                  <div className="w-10 h-10 rounded-xl bg-rose-500/10 dark:bg-rose-500/15 flex items-center justify-center mb-3 text-rose-500">
                    <Fuel size={20} />
                  </div>
                  <p className="text-base font-black text-slate-900 dark:text-white">Full to Full</p>
                  <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5">Fuel Policy</p>
                </div>
              </div>
            </div>

            {/* Vehicle Overview */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 space-y-4">
              <h3 className="text-lg font-black text-slate-900 dark:text-white">About This Vehicle</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {vehicle.desc || `Experience superior driving comfort with the ${vehicle.name}. Designed for both city exploration and scenic long-distance coastal touring, this ${vehicle.category.toLowerCase()} class model features top-grade safety systems, exceptional fuel efficiency, and ample luggage space for groups up to ${vehicle.seats} travelers.`}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                {[
                  'Cleaned and fully sanitized before every handover',
                  'Unlimited mileage on all multi-day bookings',
                  'Free cancellation up to 48 hours before pick-up',
                  '24/7 National roadside breakdown assistance',
                  'Direct airport and hotel drop-off available',
                  'Includes GPS navigation integration & Bluetooth audio',
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-300 font-medium">
                    <Check size={14} className="text-emerald-500 flex-shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Rental Policy */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 space-y-4">
              <h3 className="text-lg font-black text-slate-900 dark:text-white">Rental Requirements</h3>
              <div className="space-y-3 text-xs text-slate-600 dark:text-slate-400">
                <p className="flex items-start gap-2">
                  <CheckCircle2 size={15} className="text-blue-500 flex-shrink-0 mt-0.5" />
                  <span>Valid Driver's License held for at least 1 year (International Driving Permit accepted).</span>
                </p>
                <p className="flex items-start gap-2">
                  <CheckCircle2 size={15} className="text-blue-500 flex-shrink-0 mt-0.5" />
                  <span>Driver must be at least 21 years of age.</span>
                </p>
                <p className="flex items-start gap-2">
                  <CheckCircle2 size={15} className="text-blue-500 flex-shrink-0 mt-0.5" />
                  <span>Refundable security deposit pre-authorized on arrival (credit/debit cards accepted).</span>
                </p>
              </div>
            </div>
          </div>

          {/* Sticky Booking Sidebar */}
          <div className="space-y-6 lg:sticky lg:top-28">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
              {/* Daily Rate & Total Calculation */}
              <div>
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Estimated Rental Cost</span>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-3xl font-black text-slate-900 dark:text-white">
                    ${totalRentalPrice.toLocaleString()}
                  </span>
                  <span className="text-xs text-slate-500 font-medium">
                    (${baseDailyPrice} × {rentalDays} {rentalDays === 1 ? 'day' : 'days'})
                  </span>
                </div>
              </div>

              {/* Rental Duration Counter */}
              <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-4 border border-slate-100 dark:border-slate-800 space-y-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">Rental Duration</label>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-500 dark:text-slate-400">Total Days</span>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setRentalDays(Math.max(1, rentalDays - 1))}
                      className="w-8 h-8 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold text-sm flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                      -
                    </button>
                    <span className="text-sm font-black text-slate-900 dark:text-white min-w-[20px] text-center">
                      {rentalDays}
                    </span>
                    <button
                      onClick={() => setRentalDays(rentalDays + 1)}
                      className="w-8 h-8 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold text-sm flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              {/* Optional Addons */}
              <div className="space-y-3 pt-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">Optional Add-ons</label>

                <label className="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-800 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                  <div className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={includeInsurance}
                      onChange={(e) => setIncludeInsurance(e.target.checked)}
                      className="w-4 h-4 text-blue-600 rounded"
                    />
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">Zero-Deductible CDW</span>
                  </div>
                  <span className="text-xs font-bold text-slate-900 dark:text-white">+$15/day</span>
                </label>

                <label className="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-800 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                  <div className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={includeGps}
                      onChange={(e) => setIncludeGps(e.target.checked)}
                      className="w-4 h-4 text-blue-600 rounded"
                    />
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">Garmin GPS Navigation</span>
                  </div>
                  <span className="text-xs font-bold text-slate-900 dark:text-white">+$10/day</span>
                </label>
              </div>

              {/* CTA Button */}
              <button
                onClick={handleRentNow}
                className="w-full py-4 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-500 hover:to-indigo-500 text-white font-extrabold text-sm rounded-2xl shadow-xl shadow-blue-600/30 hover:shadow-2xl hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
              >
                <ShoppingCart size={17} />
                Reserve Vehicle Now
              </button>

              {/* Security Badges */}
              <div className="space-y-2.5 pt-4 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
                <p className="flex items-center gap-2">
                  <ShieldCheck size={14} className="text-emerald-500 flex-shrink-0" />
                  <span>Free cancellation up to 48 hours prior</span>
                </p>
                <p className="flex items-center gap-2">
                  <Sparkles size={14} className="text-blue-500 flex-shrink-0" />
                  <span>Instant digital key & seamless pick-up</span>
                </p>
                <p className="flex items-center gap-2">
                  <PhoneCall size={14} className="text-purple-500 flex-shrink-0" />
                  <span>24/7 Roadside breakdown support</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <BackToTop />
      <Footer />
    </div>
    </PageTransition>
  );
};

export default TransportDetailPage;
