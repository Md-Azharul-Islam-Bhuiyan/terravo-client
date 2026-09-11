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
  MapPin, Star, ArrowLeft, Heart, ShoppingCart, Wifi, Bus,
  Bed, Bath, Clock, Globe, CheckCircle2, XCircle, Share2,
  ShieldCheck, Calendar, Users, Sparkles, ChevronRight,
  Award, PhoneCall, Check, Compass, Luggage
} from 'lucide-react';

interface PackageDetailPageProps {
  packageId: string;
}

const PackageDetailPage: React.FC<PackageDetailPageProps> = ({ packageId }) => {
  const router = useRouter();
  const { requireAuth } = useRequireAuth();
  const { addToCart, openCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { isAuthenticated } = useAuth();
  const [pkg, setPkg] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [guestCount, setGuestCount] = useState(1);
  const [selectedTab, setSelectedTab] = useState<'overview' | 'itinerary' | 'included'>('overview');
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  useEffect(() => {
    async function loadPackage() {
      const data = await Api.getPackageById(Number(packageId));
      if (data) setPkg(data);
      setLoading(false);
    }
    loadPackage();
  }, [packageId]);

  const handleBookNow = () => {
    if (!pkg) return;
    requireAuth(() => {
      const basePrice = Number(pkg.numericPrice) || 0;
      addToCart({
        id: pkg.id,
        name: `${pkg.title} (${guestCount} ${guestCount === 1 ? 'Traveler' : 'Travelers'})`,
        category: 'Vacation Package',
        price: basePrice * guestCount,
        image: pkg.imgUrl,
      });
      openCart();
    });
  };

  const handleToggleWishlist = async () => {
    requireAuth(async () => {
      await toggleWishlist('package', Number(packageId), pkg);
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
            <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Loading package details...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!pkg) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
        <Topbar />
        <Navbar />
        <div className="flex-1 flex items-center justify-center py-24">
          <div className="text-center max-w-md mx-auto px-4">
            <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Compass size={28} className="text-slate-400" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Package Not Found</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
              The package you are looking for might have expired or been removed.
            </p>
            <Link
              href="/packages"
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-blue-500/20 transition-all"
            >
              <ArrowLeft size={14} />
              Browse All Packages
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const saved = isInWishlist('package', pkg.id);
  const priceNum = Number(pkg.numericPrice) || 0;
  const totalPrice = priceNum * guestCount;

  // Gallery image placeholders if singular
  const galleryImages = [
    pkg.imgUrl,
    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&auto=format&fit=crop&q=80',
  ];

  return (
    <PageTransition>
    <div id="main-content" className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      <Topbar />
      <Navbar />

      {/* Breadcrumb & Navigation Bar */}
      <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 sticky top-[68px] z-30">
        <div className="max-w-[1440px] mx-auto px-4 lg:px-8 py-3.5 flex items-center justify-between gap-4">
          <div className="flex-1 min-w-0 pr-4">
            <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Packages', href: '/packages' }, { label: pkg.title }]} />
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
                  navigator.share({ title: pkg.title, url: window.location.href });
                }
              }}
              className="p-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-700 dark:text-slate-300 hover:text-blue-500 text-xs font-bold flex items-center gap-1.5 transition-all"
              title="Share Package"
            >
              <Share2 size={15} />
              <span className="hidden sm:inline">Share</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="flex-1 max-w-[1440px] mx-auto w-full px-4 lg:px-8 py-8 space-y-8">
        {/* Title & Location Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="px-3 py-1 bg-blue-500/10 text-blue-500 border border-blue-500/20 rounded-full text-[11px] font-extrabold uppercase tracking-wider">
                {pkg.type} Package
              </span>
              {pkg.offer && (
                <span className="px-3 py-1 bg-gradient-to-r from-rose-500 to-amber-500 text-white rounded-full text-[11px] font-black uppercase shadow-md shadow-rose-500/20">
                  {pkg.offer} OFF
                </span>
              )}
              <span className="flex items-center gap-1 text-xs font-bold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2.5 py-0.5 rounded-full">
                <Star size={12} fill="currentColor" /> {pkg.rating} Rating
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
              {pkg.title}
            </h1>
            <p className="flex items-center gap-1.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1.5">
              <MapPin size={14} className="text-blue-500 flex-shrink-0" />
              <span>{pkg.location}, {pkg.country}</span>
              <span className="text-slate-300 dark:text-slate-700">•</span>
              <span className="text-emerald-500 font-semibold flex items-center gap-1">
                <ShieldCheck size={13} /> Verified Experience
              </span>
            </p>

            {/* Mobile Price Tag */}
            <div className="flex items-baseline gap-2 mt-3 lg:hidden">
              <span className="text-2xl font-black text-blue-600 dark:text-blue-400">
                ${priceNum.toLocaleString()}
              </span>
              <span className="text-xs text-slate-500">/ person</span>
              {pkg.originalPrice && (
                <span className="text-xs text-slate-400 line-through font-semibold">{pkg.originalPrice}</span>
              )}
            </div>
          </div>

          <div className="hidden lg:block text-right">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Starting from</span>
            <div className="flex items-baseline justify-end gap-2">
              {pkg.originalPrice && (
                <span className="text-base text-slate-400 line-through font-semibold">{pkg.originalPrice}</span>
              )}
              <span className="text-3xl font-black text-blue-600 dark:text-blue-400">
                ${priceNum.toLocaleString()}
              </span>
              <span className="text-xs text-slate-500">/ person</span>
            </div>
          </div>
        </div>

        {/* Gallery Showcase Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          <div className="lg:col-span-3 relative h-[320px] sm:h-[420px] lg:h-[480px] rounded-3xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800 group">
            <img
              src={galleryImages[activeImageIndex]}
              alt={pkg.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-80" />
            <div className="absolute bottom-6 left-6 text-white">
              <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 bg-white/20 backdrop-blur-md rounded-full border border-white/20">
                {pkg.location} Luxury Tour
              </span>
            </div>
          </div>

          {/* Side Thumbnails */}
          <div className="grid grid-cols-3 lg:grid-cols-1 gap-3 h-full">
            {galleryImages.slice(1, 4).map((img, idx) => (
              <button
                key={idx}
                onClick={() => setActiveImageIndex(idx + 1)}
                className={`relative h-24 sm:h-32 lg:h-[150px] rounded-2xl overflow-hidden border-2 transition-all ${
                  activeImageIndex === idx + 1
                    ? 'border-blue-500 ring-2 ring-blue-500/30'
                    : 'border-slate-200 dark:border-slate-800 opacity-70 hover:opacity-100'
                }`}
              >
                <img src={img} alt={`Preview ${idx + 1}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Two-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Main Content Area */}
          <div className="lg:col-span-2 space-y-8">
            {/* Quick Metrics Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 text-center">
                <div className="w-9 h-9 bg-blue-500/10 rounded-xl flex items-center justify-center mx-auto mb-2 text-blue-500">
                  <Clock size={18} />
                </div>
                <p className="text-xs font-bold text-slate-900 dark:text-white">{pkg.duration || '3 Days / 2 Nights'}</p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">Duration</p>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 text-center">
                <div className="w-9 h-9 bg-purple-500/10 rounded-xl flex items-center justify-center mx-auto mb-2 text-purple-500">
                  <Bed size={18} />
                </div>
                <p className="text-xs font-bold text-slate-900 dark:text-white">2 Luxury Beds</p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">Accommodation</p>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 text-center">
                <div className="w-9 h-9 bg-emerald-500/10 rounded-xl flex items-center justify-center mx-auto mb-2 text-emerald-500">
                  <Users size={18} />
                </div>
                <p className="text-xs font-bold text-slate-900 dark:text-white">Max 8 People</p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">Group Size</p>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 text-center">
                <div className="w-9 h-9 bg-amber-500/10 rounded-xl flex items-center justify-center mx-auto mb-2 text-amber-500">
                  <Globe size={18} />
                </div>
                <p className="text-xs font-bold text-slate-900 dark:text-white">{pkg.country}</p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">Destination</p>
              </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex border-b border-slate-200 dark:border-slate-800 gap-6">
              {[
                { key: 'overview' as const, label: 'Overview' },
                { key: 'itinerary' as const, label: 'Itinerary' },
                { key: 'included' as const, label: 'Inclusions & Extras' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setSelectedTab(tab.key)}
                  className={`pb-3 text-sm font-bold border-b-2 transition-all ${
                    selectedTab === tab.key
                      ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                      : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab: Overview */}
            {selectedTab === 'overview' && (
              <div className="space-y-6">
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 space-y-4">
                  <h3 className="text-lg font-black text-slate-900 dark:text-white">Experience Highlights</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    Embark on an extraordinary journey through {pkg.location}, {pkg.country}. This handcrafted {pkg.type.toLowerCase()} vacation package combines breathtaking sightseeing, luxury 5-star lodging, authentic local gastronomy, and seamless private transportation.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4">
                    {[
                      'Private airport pick-up & drop-off in premium vehicle',
                      'Daily buffet breakfast and curated chef dinners',
                      'English-speaking certified destination tour guide',
                      'Access to VIP lounge and express sightseeing entry',
                      'Complimentary high-speed WiFi throughout your stay',
                      '24/7 dedicated customer support & emergency concierge',
                    ].map((h, i) => (
                      <div key={i} className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300 font-medium">
                        <Check size={15} className="text-emerald-500 flex-shrink-0 mt-0.5" />
                        <span>{h}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Amenities Grid */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8">
                  <h3 className="text-lg font-black text-slate-900 dark:text-white mb-5">Premium Amenities</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {[
                      { icon: Wifi, label: 'High-Speed WiFi', active: true },
                      { icon: Bus, label: 'Airport Transfer', active: true },
                      { icon: Bed, label: 'King Size Bed', active: true },
                      { icon: Bath, label: 'Private Bathroom', active: true },
                      { icon: Sparkles, label: 'Daily Housekeeping', active: true },
                      { icon: ShieldCheck, label: 'Travel Insurance', active: true },
                    ].map((amenity, idx) => (
                      <div key={idx} className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-100 dark:border-slate-800">
                        <amenity.icon size={18} className="text-blue-500" />
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{amenity.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Tab: Itinerary */}
            {selectedTab === 'itinerary' && (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
                <h3 className="text-lg font-black text-slate-900 dark:text-white">Trip Schedule</h3>
                <div className="space-y-6 relative before:absolute before:inset-0 before:left-3.5 before:w-0.5 before:bg-blue-500/20">
                  {[
                    {
                      day: 'Day 1',
                      title: 'Arrival, Check-in & Sunset Welcome Dinner',
                      desc: 'Private chauffeur airport greeting, check-in to your 5-star ocean-view suite, followed by a cocktail reception and sunset welcome dinner.',
                    },
                    {
                      day: 'Day 2',
                      title: 'Iconic Landmarks & Guided Cultural Adventure',
                      desc: 'Full-day guided exploration covering historic temples, scenic viewpoints, hidden waterfalls, and an authentic gourmet lunch.',
                    },
                    {
                      day: 'Day 3',
                      title: 'Leisure Morning & Departure Transfer',
                      desc: 'Enjoy a leisurely breakfast, spa relaxation or souvenir shopping before your scheduled VIP airport transfer.',
                    },
                  ].map((item, idx) => (
                    <div key={idx} className="relative flex items-start gap-4 pl-2">
                      <div className="w-7 h-7 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center flex-shrink-0 ring-4 ring-white dark:ring-slate-900 shadow-md">
                        {idx + 1}
                      </div>
                      <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 rounded-2xl p-4 flex-1">
                        <span className="text-[10px] font-bold text-blue-500 uppercase tracking-wider">{item.day}</span>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-0.5 mb-1.5">{item.title}</h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tab: Inclusions & Extras */}
            {selectedTab === 'included' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-4">
                  <h3 className="text-sm font-black text-emerald-500 uppercase tracking-wider flex items-center gap-2">
                    <CheckCircle2 size={16} /> Included in Package
                  </h3>
                  <ul className="space-y-2.5 text-xs text-slate-700 dark:text-slate-300 font-medium">
                    <li className="flex items-center gap-2"><Check size={14} className="text-emerald-500" /> Accommodation at 5-Star Resort</li>
                    <li className="flex items-center gap-2"><Check size={14} className="text-emerald-500" /> Daily breakfast buffet</li>
                    <li className="flex items-center gap-2"><Check size={14} className="text-emerald-500" /> All sightseeing permits & fees</li>
                    <li className="flex items-center gap-2"><Check size={14} className="text-emerald-500" /> Air-conditioned transportation</li>
                    <li className="flex items-center gap-2"><Check size={14} className="text-emerald-500" /> Professional licensed guide</li>
                  </ul>
                </div>

                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-4">
                  <h3 className="text-sm font-black text-rose-500 uppercase tracking-wider flex items-center gap-2">
                    <XCircle size={16} /> Not Included
                  </h3>
                  <ul className="space-y-2.5 text-xs text-slate-700 dark:text-slate-300 font-medium">
                    <li className="flex items-center gap-2"><span className="text-rose-500 font-bold">✕</span> International airfare</li>
                    <li className="flex items-center gap-2"><span className="text-rose-500 font-bold">✕</span> Personal shopping expenses</li>
                    <li className="flex items-center gap-2"><span className="text-rose-500 font-bold">✕</span> Visa processing fees</li>
                    <li className="flex items-center gap-2"><span className="text-rose-500 font-bold">✕</span> Optional adventure activities</li>
                  </ul>
                </div>
              </div>
            )}
          </div>

          {/* Sticky Booking Sidebar */}
          <div className="space-y-6 lg:sticky lg:top-28">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
              {/* Price Header */}
              <div>
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Total Investment</span>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-3xl font-black text-slate-900 dark:text-white">
                    ${totalPrice.toLocaleString()}
                  </span>
                  <span className="text-xs text-slate-500 font-medium">
                    (${priceNum.toLocaleString()} × {guestCount})
                  </span>
                </div>
              </div>

              {/* Guest Selector */}
              <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-4 border border-slate-100 dark:border-slate-800 space-y-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">Number of Guests</label>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-500 dark:text-slate-400">Adults (Age 12+)</span>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setGuestCount(Math.max(1, guestCount - 1))}
                      className="w-8 h-8 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold text-sm flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                      -
                    </button>
                    <span className="text-sm font-black text-slate-900 dark:text-white min-w-[20px] text-center">
                      {guestCount}
                    </span>
                    <button
                      onClick={() => setGuestCount(guestCount + 1)}
                      className="w-8 h-8 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold text-sm flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <button
                onClick={handleBookNow}
                className="w-full py-4 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-500 hover:to-indigo-500 text-white font-extrabold text-sm rounded-2xl shadow-xl shadow-blue-600/30 hover:shadow-2xl hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
              >
                <ShoppingCart size={17} />
                Book Package Now
              </button>

              {/* Guarantees */}
              <div className="space-y-2.5 pt-4 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
                <p className="flex items-center gap-2">
                  <ShieldCheck size={14} className="text-emerald-500 flex-shrink-0" />
                  <span>Free cancellation up to 48 hours before departure</span>
                </p>
                <p className="flex items-center gap-2">
                  <Award size={14} className="text-blue-500 flex-shrink-0" />
                  <span>Best Price Guarantee — No hidden booking fees</span>
                </p>
                <p className="flex items-center gap-2">
                  <PhoneCall size={14} className="text-purple-500 flex-shrink-0" />
                  <span>24/7 dedicated support team</span>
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

export default PackageDetailPage;
