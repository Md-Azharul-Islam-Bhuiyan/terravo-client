'use client'

import React, { useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import Topbar from "@/components/common/Topbar";
import Navbar from "@/components/common/Navbar";
import Footer from "@/components/common/Footer";
import BackToTop from "@/components/common/BackToTop";
import Breadcrumb from "@/components/common/Breadcrumb";
import PageTransition from "@/components/common/PageTransition";
import Aos from "aos";
import "aos/dist/aos.css";
import {
  MdBathtub,
  MdEmojiTransportation,
  MdKingBed,
  MdLocationOn,
  MdFilterList,
} from "react-icons/md";
import { FaWifi, FaStar, FaArrowRight, FaShoppingBag, FaFeatherAlt, FaLeaf, FaCompass, FaShieldAlt } from "react-icons/fa";
import { 
  HiSearch, 
  HiX, 
  HiCalendar, 
  HiUserGroup, 
  HiLocationMarker, 
  HiSparkles,
  HiRefresh,
  HiCheck,
  HiChevronDown,
  HiChevronLeft,
  HiChevronRight
} from "react-icons/hi";
import { Heart } from "lucide-react";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { useCart } from "@/lib/context/CartContext";
import { useWishlist } from "@/lib/context/WishlistContext";
import { useRequireAuth } from "@/lib/hooks/useRequireAuth";
import { Api } from "@/lib/api/apiClient";

interface PackageItem {
  id: number;
  title: string;
  imgUrl: string;
  location: string;
  country: string;
  price: string;
  numericPrice?: number;
  originalPrice?: string;
  offer?: string;
  rating: string;
  type: string;
  duration?: string;
  beds?: number;
  baths?: number;
  hasWifi?: boolean;
  hasShuttle?: boolean;
  isSpecialOffer?: boolean;
}

const countryList = [
  { name: "Bangladesh", flag: "🇧🇩" },
  { name: "USA", flag: "🇺🇸" },
  { name: "French Polynesia", flag: "🇵🇫" },
  { name: "Canada", flag: "🇨🇦" },
  { name: "Vietnam", flag: "🇻🇳" },
  { name: "Italy", flag: "🇮🇹" },
  { name: "Indonesia", flag: "🇮🇩" },
  { name: "Maldives", flag: "🇲🇻" },
];

const travelTierList = [
  { value: "", label: "All Tiers", icon: "🌐" },
  { value: "Normal", label: "Normal", icon: "⚡" },
  { value: "Medium", label: "Medium", icon: "✨" },
  { value: "Advance", label: "Advance", icon: "🚀" },
  { value: "Premium", label: "Premium", icon: "👑" },
];

const guestFilterOptions = [
  { value: "", label: "Any", icon: "👥" },
  { value: "1", label: "1", desc: "1 Guest" },
  { value: "2", label: "2", desc: "2 Guests" },
  { value: "3", label: "3", desc: "3 Guests" },
  { value: "4", label: "4+", desc: "4+ Guests" },
];

const budgetPresets = [1500, 3000, 5000, 10000];

const monthNames = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];
const weekDays = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

const formatDisplayDate = (dateStr: string) => {
  if (!dateStr) return "";
  try {
    const [y, m, d] = dateStr.split("-").map(Number);
    if (!y || !m || !d) return dateStr;
    const dateObj = new Date(y, m - 1, d);
    return dateObj.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    });
  } catch {
    return dateStr;
  }
};

const Packages = () => {
  const { t } = useTranslation();
  const { requireAuth } = useRequireAuth();
  const { addToCart, openCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const searchParams = useSearchParams();
  const router = useRouter();

  const destinationParam = searchParams.get("destination") || searchParams.get("search") || "";
  const dateParam = searchParams.get("date") || searchParams.get("startDate") || "";
  const guestsParam = searchParams.get("guests") || "";
  const countryParam = searchParams.get("country") || "";
  const typeParam = searchParams.get("type") || "";

  const [searchTerm, setSearchTerm] = useState(destinationParam);
  const [travelDate, setTravelDate] = useState(dateParam);
  const [guestsCount, setGuestsCount] = useState(guestsParam);
  const [selectedType, setSelectedType] = useState(typeParam);
  const [selectedCountry, setSelectedCountry] = useState(countryParam);
  const [priceRange, setPriceRange] = useState(10000);
  const [packages, setPackages] = useState<PackageItem[]>([]);
  const [loading, setLoading] = useState(false);

  // Custom Dropdown Open States
  const [isCountryOpen, setIsCountryOpen] = useState(false);
  const [isDateOpen, setIsDateOpen] = useState(false);
  const [isFiltersMobileOpen, setIsFiltersMobileOpen] = useState(false);

  // Element Refs for Outside Click Handling
  const countryContainerRef = useRef<HTMLDivElement>(null);
  const dateContainerRef = useRef<HTMLDivElement>(null);

  // Calendar State
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();
  const [calendarYear, setCalendarYear] = useState(currentYear);
  const [calendarMonth, setCalendarMonth] = useState(currentMonth);

  // Today ISO String
  const todayIso = useMemo(() => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }, []);

  // Sync calendar view if travelDate changes externally
  useEffect(() => {
    if (travelDate) {
      const [y, m] = travelDate.split("-").map(Number);
      if (!isNaN(y) && !isNaN(m)) {
        setCalendarYear(y);
        setCalendarMonth(m - 1);
      }
    }
  }, [travelDate]);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (countryContainerRef.current && !countryContainerRef.current.contains(target)) {
        setIsCountryOpen(false);
      }
      if (dateContainerRef.current && !dateContainerRef.current.contains(target)) {
        setIsDateOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  useEffect(() => {
    Aos.init({ duration: 800, once: true });
  }, []);

  // Calendar Math Helpers
  const daysInMonth = new Date(calendarYear, calendarMonth + 1, 0).getDate();
  const firstDayOfWeek = new Date(calendarYear, calendarMonth, 1).getDay();
  const isCurrentMonthView = calendarYear === currentYear && calendarMonth === currentMonth;

  const handlePrevMonth = () => {
    if (isCurrentMonthView) return;
    if (calendarMonth === 0) {
      setCalendarMonth(11);
      setCalendarYear((y) => y - 1);
    } else {
      setCalendarMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (calendarMonth === 11) {
      setCalendarMonth(0);
      setCalendarYear((y) => y + 1);
    } else {
      setCalendarMonth((m) => m + 1);
    }
  };

  const selectedCountryObj = useMemo(() => {
    return countryList.find(c => c.name.toLowerCase() === selectedCountry.toLowerCase());
  }, [selectedCountry]);

  useEffect(() => {
    setSearchTerm(destinationParam);
    setTravelDate(dateParam);
    setGuestsCount(guestsParam);
    if (countryParam) setSelectedCountry(countryParam);
    if (typeParam) setSelectedType(typeParam);
  }, [destinationParam, dateParam, guestsParam, countryParam, typeParam]);

  useEffect(() => {
    async function loadPackages() {
      setLoading(true);
      const bedsFilter = guestsCount ? Math.max(1, Math.ceil(Number(guestsCount) / 2)) : undefined;
      const apiData = await Api.getPackages({
        type: selectedType || undefined,
        country: selectedCountry || undefined,
        maxPrice: priceRange,
        search: searchTerm || undefined,
        beds: bedsFilter,
      });

      if (apiData && apiData.length > 0) {
        let results = apiData;
        if (searchTerm) {
          const s = searchTerm.toLowerCase();
          results = results.filter(
            (pkg) =>
              pkg.title?.toLowerCase().includes(s) ||
              pkg.location?.toLowerCase().includes(s) ||
              pkg.country?.toLowerCase().includes(s)
          );
        }
        setPackages(results);
      } else {
        setPackages([]);
      }
      setLoading(false);
    }

    loadPackages();
  }, [selectedType, selectedCountry, priceRange, searchTerm, guestsCount]);

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (searchTerm) count++;
    if (travelDate) count++;
    if (guestsCount) count++;
    if (selectedType) count++;
    if (selectedCountry) count++;
    if (priceRange < 10000) count++;
    return count;
  }, [searchTerm, travelDate, guestsCount, selectedType, selectedCountry, priceRange]);

  const handleResetAll = () => {
    setSelectedType("");
    setSelectedCountry("");
    setPriceRange(10000);
    setSearchTerm("");
    setTravelDate("");
    setGuestsCount("");
    setIsCountryOpen(false);
    setIsDateOpen(false);
    router.push('/packages');
  };

  const handleBookNow = (pkg: PackageItem) => {
    requireAuth(() => {
      const numericPrice = pkg.numericPrice || parseInt(pkg.price.replace(/[^0-9]/g, "")) || 2500;
      addToCart({
        id: pkg.id,
        name: pkg.title,
        category: "Vacation Package",
        price: numericPrice,
        image: pkg.imgUrl,
      });
      openCart();
    });
  };

  return (
    <PageTransition>
    <div id="main-content" className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      <Topbar />
      <Navbar />

      {/* Breadcrumb Navigation */}
      <div className="bg-slate-100/60 dark:bg-slate-900/60 border-b border-slate-200/80 dark:border-slate-800/80 py-3 px-4 lg:px-8">
        <div className="max-w-[1440px] mx-auto">
          <Breadcrumb items={[{ label: t.nav.home || "Home", href: "/" }, { label: t.nav.packages || "Packages" }]} />
        </div>
      </div>

      {/* Atmospheric Hero Header Banner */}
      <section className="relative pt-16 pb-20 px-4 overflow-hidden border-b border-slate-200/70 dark:border-slate-800/70">
        {/* Ambient Glowing Orbs */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[650px] h-[300px] bg-gradient-to-r from-blue-600/15 via-indigo-600/15 to-purple-600/15 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute -top-10 -left-10 w-72 h-72 bg-blue-500/10 blur-[80px] rounded-full pointer-events-none" />
        <div className="absolute bottom-0 -right-10 w-80 h-80 bg-purple-500/10 blur-[90px] rounded-full pointer-events-none" />

        {/* Topographic grid lines */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />

        <div className="relative z-10 max-w-4xl mx-auto text-center">
          {/* Eagle Crest Badge */}
          <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/80 dark:bg-white/[0.06] backdrop-blur-xl border border-blue-500/30 dark:border-blue-400/30 text-blue-600 dark:text-blue-400 text-xs font-bold uppercase tracking-widest mb-5 shadow-sm shadow-blue-500/10 hover:scale-105 transition-transform duration-300">
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
            <FaFeatherAlt className="text-sm" />
            <span>{t.packagesPage?.tag || "CURATED EXPEDITIONS & SANCTUARIES"}</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-gray-900 dark:text-white tracking-tight mb-4 leading-tight">
            {t.packagesPage.title}{" "}
            <span className="bg-gradient-to-r from-blue-600 via-indigo-500 to-cyan-400 bg-clip-text text-transparent">
              {t.packagesPage.titleHighlight}
            </span>
          </h1>

          <p className="text-slate-600 dark:text-slate-300 text-base sm:text-lg font-normal leading-relaxed max-w-2xl mx-auto mb-8">
            {t.packagesPage.subtitle}
          </p>

          {/* Quick Trust Chips */}
          <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-semibold text-slate-600 dark:text-slate-300">
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white/70 dark:bg-slate-900/70 border border-slate-200/60 dark:border-slate-800/60 shadow-sm backdrop-blur-sm">
              <FaLeaf className="text-emerald-500 text-xs" />
              <span>100% Eco-Certified Lodges</span>
            </div>
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white/70 dark:bg-slate-900/70 border border-slate-200/60 dark:border-slate-800/60 shadow-sm backdrop-blur-sm">
              <FaCompass className="text-blue-500 text-xs" />
              <span>Tailored Private Itineraries</span>
            </div>
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white/70 dark:bg-slate-900/70 border border-slate-200/60 dark:border-slate-800/60 shadow-sm backdrop-blur-sm">
              <FaShieldAlt className="text-indigo-500 text-xs" />
              <span>24/7 Dedicated Concierge</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Layout: Filter Sidebar + Packages Grid */}
      <div className="py-12 lg:py-16 px-4 lg:px-8 max-w-[1440px] mx-auto w-full flex-1">
        <div className="grid lg:grid-cols-[330px_1fr] gap-8 items-start">
          
          {/* ============================================================ */}
          {/* PREMIUM "FILTER PACKAGES" SIDEBAR CARD */}
          {/* ============================================================ */}
          <aside className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl rounded-3xl p-5 sm:p-6 border border-slate-200/90 dark:border-slate-800/90 shadow-2xl shadow-blue-950/10 lg:sticky lg:top-28 transition-all">
            
            {/* Card Header with Glowing Icon & Active Badge & Mobile Toggle */}
            <div className="flex items-center justify-between pb-3 lg:pb-4 border-b border-slate-200 dark:border-slate-800">
              <div 
                onClick={() => setIsFiltersMobileOpen(!isFiltersMobileOpen)}
                className="flex items-center gap-3 cursor-pointer lg:cursor-default select-none"
              >
                <div className="p-2.5 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/25 flex items-center justify-center">
                  <MdFilterList className="text-xl" />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-gray-900 dark:text-white leading-tight flex items-center gap-2">
                    <span>{t.packagesPage.filterTitle}</span>
                    <span className="lg:hidden text-xs font-semibold text-blue-600 dark:text-blue-400">
                      ({isFiltersMobileOpen ? "Hide" : "Show"})
                    </span>
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                    Customize your getaway
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {activeFiltersCount > 0 && (
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                      {activeFiltersCount} active
                    </span>
                    <button
                      onClick={handleResetAll}
                      className="p-1 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                      title="Reset all filters"
                      aria-label="Reset all filters"
                    >
                      <HiRefresh className="text-sm" />
                    </button>
                  </div>
                )}

                {/* Mobile Toggle Button */}
                <button
                  type="button"
                  onClick={() => setIsFiltersMobileOpen(!isFiltersMobileOpen)}
                  className="lg:hidden p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                  aria-label="Toggle Filters"
                >
                  <HiChevronDown className={`text-sm transition-transform duration-200 ${isFiltersMobileOpen ? "rotate-180" : ""}`} />
                </button>
              </div>
            </div>

            {/* Collapsible Filter Body on Mobile, Always Visible on Desktop */}
            <div className={`${isFiltersMobileOpen ? "block pt-4" : "hidden"} lg:block`}>

            {/* 1. Keyword / Destination Search Input */}
            <div className="mb-5">
              <label className="block text-[11px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider mb-2">
                Destination Keyword
              </label>
              <div className="relative flex items-center bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 rounded-2xl p-1 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20 transition-all">
                <div className="p-2 rounded-xl text-blue-500 dark:text-blue-400 flex-shrink-0">
                  <HiLocationMarker className="text-base" />
                </div>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="e.g. Maldives, Canada, Bali..."
                  className="w-full bg-transparent pr-8 py-1.5 text-xs font-semibold text-gray-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none"
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => setSearchTerm("")}
                    className="absolute right-3 p-1 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors"
                    title="Clear search"
                    aria-label="Clear search"
                  >
                    <HiX className="text-xs" />
                  </button>
                )}
              </div>
            </div>

            {/* 2. Travel Tier Segmented Chips */}
            <div className="mb-5">
              <label className="block text-[11px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider mb-2">
                {t.packagesPage.travelType}
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {travelTierList.map((tier) => {
                  const isSelected = selectedType === tier.value;
                  return (
                    <button
                      key={tier.value}
                      type="button"
                      onClick={() => setSelectedType(tier.value)}
                      className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all flex items-center justify-between gap-1.5 ${
                        isSelected
                          ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold shadow-md shadow-blue-500/25 scale-[1.02]"
                          : "bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800/80 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                      }`}
                    >
                      <span className="flex items-center gap-1.5 truncate">
                        <span>{tier.icon}</span>
                        <span className="truncate">{tier.label}</span>
                      </span>
                      {isSelected && <HiCheck className="text-xs flex-shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Destination Country Selector (Custom Sleek Dropdown) */}
            <div className="mb-5" ref={countryContainerRef}>
              <label className="block text-[11px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider mb-2">
                {t.packagesPage.destinationCountry}
              </label>
              <div className="relative">
                {/* Trigger Button - Full Container Clickable */}
                <div
                  id="packages-filter-country-btn"
                  onClick={() => {
                    setIsCountryOpen(!isCountryOpen);
                    setIsDateOpen(false);
                  }}
                  className="relative flex items-center justify-between w-full bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 hover:border-blue-500/50 rounded-2xl px-3.5 py-2.5 text-left transition-all cursor-pointer group select-none"
                >
                  <div className="flex items-center gap-2.5 min-w-0 pr-2 pointer-events-none">
                    <span className="text-base flex-shrink-0">
                      {selectedCountryObj ? selectedCountryObj.flag : "🌐"}
                    </span>
                    <span className={`text-xs font-semibold truncate ${selectedCountry ? "text-gray-900 dark:text-white font-bold" : "text-slate-500 dark:text-slate-400"}`}>
                      {selectedCountryObj ? selectedCountryObj.name : t.packagesPage.allCountries}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    {selectedCountry && (
                      <button
                        type="button"
                        id="packages-country-clear-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedCountry("");
                        }}
                        className="p-1 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors"
                        title="Clear country"
                        aria-label="Clear country"
                      >
                        <HiX className="text-xs" />
                      </button>
                    )}
                    <HiChevronDown className={`text-slate-400 text-xs transition-transform duration-200 pointer-events-none ${isCountryOpen ? "rotate-180" : ""}`} />
                  </div>
                </div>

                {/* Country Dropdown Popover */}
                {isCountryOpen && (
                  <div 
                    id="packages-country-dropdown"
                    className="absolute left-0 right-0 top-full mt-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-2 z-[60] animate-fade-in"
                  >
                    <div className="px-2 py-1 flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                      <span>Select Country</span>
                      <span className="text-[10px] text-slate-400 font-normal">{countryList.length + 1} options</span>
                    </div>

                    <div className="space-y-0.5 max-h-56 overflow-y-auto pr-1">
                      {/* All Countries Option */}
                      <button
                        type="button"
                        id="packages-country-opt-all"
                        onClick={() => {
                          setSelectedCountry("");
                          setIsCountryOpen(false);
                        }}
                        className={`w-full text-left px-3 py-2 text-xs font-semibold rounded-xl transition-colors flex items-center justify-between gap-2 ${
                          !selectedCountry
                            ? "bg-blue-600 text-white font-bold shadow-sm"
                            : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-base">🌐</span>
                          <span>{t.packagesPage.allCountries}</span>
                        </div>
                        {!selectedCountry && <HiCheck className="text-sm flex-shrink-0" />}
                      </button>

                      {/* List of Countries */}
                      {countryList.map((c) => {
                        const isSelected = selectedCountry.toLowerCase() === c.name.toLowerCase();
                        return (
                          <button
                            key={c.name}
                            type="button"
                            id={`packages-country-opt-${c.name.toLowerCase().replace(/\s+/g, '-')}`}
                            onClick={() => {
                              setSelectedCountry(c.name);
                              setIsCountryOpen(false);
                            }}
                            className={`w-full text-left px-3 py-2 text-xs font-semibold rounded-xl transition-colors flex items-center justify-between gap-2 ${
                              isSelected
                                ? "bg-blue-600 text-white font-bold shadow-sm"
                                : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <span className="text-base">{c.flag}</span>
                              <span>{c.name}</span>
                            </div>
                            {isSelected && <HiCheck className="text-sm flex-shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* 4. Guests & Party Size Quick Chips */}
            <div className="mb-5">
              <label className="block text-[11px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider mb-2">
                Party Size / Guests
              </label>
              <div className="flex items-center gap-1.5">
                {guestFilterOptions.map((opt) => {
                  const isSelected = guestsCount === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setGuestsCount(opt.value)}
                      className={`flex-1 py-2 rounded-xl text-xs font-semibold transition-all text-center ${
                        isSelected
                          ? "bg-blue-600 text-white font-bold shadow-md shadow-blue-500/25"
                          : "bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800/80 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                      }`}
                      title={opt.desc || opt.label}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 5. Departure Date Field with Full Clickable Button & Custom Calendar */}
            <div className="mb-5" ref={dateContainerRef}>
              <label className="block text-[11px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider mb-2">
                Departure Date
              </label>
              <div className="relative">
                {/* Full Container Clickable Button */}
                <div
                  id="packages-filter-date-btn"
                  onClick={() => {
                    setIsDateOpen(!isDateOpen);
                    setIsCountryOpen(false);
                  }}
                  className="relative flex items-center justify-between w-full bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 hover:border-blue-500/50 rounded-2xl p-1.5 pr-3 text-left transition-all cursor-pointer group select-none"
                >
                  <div className="flex items-center gap-2.5 min-w-0 pr-2 pointer-events-none">
                    <div className="p-2 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 group-hover:bg-blue-600 group-hover:text-white transition-colors flex-shrink-0">
                      <HiCalendar className="text-base" />
                    </div>
                    <div className="min-w-0">
                      <span className={`block text-xs font-semibold truncate ${travelDate ? "text-gray-900 dark:text-white font-bold" : "text-slate-400 dark:text-slate-500"}`}>
                        {travelDate ? formatDisplayDate(travelDate) : "Select Departure Date"}
                      </span>
                      {travelDate && (
                        <span className="block text-[10px] text-blue-600 dark:text-blue-400 font-medium">
                          Scheduled departure
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    {travelDate && (
                      <button
                        type="button"
                        id="packages-date-clear-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          setTravelDate("");
                        }}
                        className="p-1 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors"
                        title="Clear date"
                        aria-label="Clear date"
                      >
                        <HiX className="text-xs" />
                      </button>
                    )}
                    <HiChevronDown className={`text-slate-400 text-xs transition-transform duration-200 pointer-events-none ${isDateOpen ? "rotate-180" : ""}`} />
                  </div>
                </div>

                {/* Custom Interactive Calendar Dropdown Popover */}
                {isDateOpen && (
                  <div
                    id="packages-calendar-dropdown"
                    onClick={(e) => e.stopPropagation()}
                    className="absolute left-0 right-0 sm:left-auto sm:right-0 sm:w-[310px] top-full mt-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-3.5 z-[70] animate-fade-in"
                  >
                    {/* Calendar Month/Year Header */}
                    <div className="flex items-center justify-between mb-2.5 pb-2 border-b border-slate-200 dark:border-slate-800">
                      <button
                        type="button"
                        id="packages-cal-prev-month-btn"
                        onClick={handlePrevMonth}
                        disabled={isCurrentMonthView}
                        className={`p-1.5 rounded-xl transition-colors ${
                          isCurrentMonthView 
                            ? "opacity-30 cursor-not-allowed text-slate-400" 
                            : "hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 active:scale-90"
                        }`}
                        title="Previous Month"
                        aria-label="Previous Month"
                      >
                        <HiChevronLeft className="text-lg" />
                      </button>

                      <div className="text-center">
                        <span className="block text-sm font-bold text-gray-900 dark:text-white">
                          {monthNames[calendarMonth]} {calendarYear}
                        </span>
                        <span className="text-[10px] text-slate-400 font-medium">Select departure date</span>
                      </div>

                      <button
                        type="button"
                        id="packages-cal-next-month-btn"
                        onClick={handleNextMonth}
                        className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors active:scale-90"
                        title="Next Month"
                        aria-label="Next Month"
                      >
                        <HiChevronRight className="text-lg" />
                      </button>
                    </div>

                    {/* Weekday Names Header */}
                    <div className="grid grid-cols-7 gap-1 text-center mb-1">
                      {weekDays.map((d, i) => (
                        <div key={i} className="text-[11px] font-bold text-slate-400 dark:text-slate-500 py-0.5">
                          {d}
                        </div>
                      ))}
                    </div>

                    {/* Calendar Days Grid */}
                    <div className="grid grid-cols-7 gap-1 text-center mb-2.5">
                      {Array.from({ length: firstDayOfWeek }).map((_, i) => (
                        <div key={`empty-${i}`} className="h-7 w-7" />
                      ))}

                      {Array.from({ length: daysInMonth }).map((_, i) => {
                        const day = i + 1;
                        const isoDate = `${calendarYear}-${String(calendarMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
                        const isPast = isoDate < todayIso;
                        const isToday = isoDate === todayIso;
                        const isSelected = travelDate === isoDate;

                        return (
                          <button
                            key={day}
                            type="button"
                            disabled={isPast}
                            onClick={() => {
                              setTravelDate(isoDate);
                              setIsDateOpen(false);
                            }}
                            className={`h-7 w-7 mx-auto text-xs font-semibold rounded-lg flex items-center justify-center transition-all ${
                              isSelected
                                ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold shadow-md shadow-blue-500/30 scale-105"
                                : isPast
                                ? "text-slate-300 dark:text-slate-700 cursor-not-allowed opacity-40"
                                : isToday
                                ? "border border-blue-500 text-blue-600 dark:text-blue-400 font-bold hover:bg-blue-50 dark:hover:bg-blue-950/40"
                                : "text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                            }`}
                          >
                            {day}
                          </button>
                        );
                      })}
                    </div>

                    {/* Quick Action Buttons */}
                    <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-1 text-xs">
                      <button
                        type="button"
                        id="packages-cal-today-btn"
                        onClick={() => {
                          setTravelDate(todayIso);
                          setIsDateOpen(false);
                        }}
                        className="px-2.5 py-1 rounded-lg text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 font-semibold transition-colors"
                      >
                        Today
                      </button>
                      <button
                        type="button"
                        id="packages-cal-tomorrow-btn"
                        onClick={() => {
                          const tomorrow = new Date();
                          tomorrow.setDate(tomorrow.getDate() + 1);
                          const tomIso = `${tomorrow.getFullYear()}-${String(tomorrow.getMonth() + 1).padStart(2, "0")}-${String(tomorrow.getDate()).padStart(2, "0")}`;
                          setTravelDate(tomIso);
                          setIsDateOpen(false);
                        }}
                        className="px-2.5 py-1 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold transition-colors"
                      >
                        Tomorrow
                      </button>
                      {travelDate && (
                        <button
                          type="button"
                          id="packages-cal-clear-btn"
                          onClick={() => {
                            setTravelDate("");
                          }}
                          className="px-2.5 py-1 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 font-semibold transition-colors"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* 6. Price Range Slider & Preset Chips */}
            <div className="mb-6">
              <div className="flex justify-between items-center mb-2">
                <label className="text-[11px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider">
                  {t.packagesPage.maxPrice}
                </label>
                <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                  ${priceRange.toLocaleString()}
                </span>
              </div>
              
              <input
                type="range"
                min="500"
                max="10000"
                step="500"
                value={priceRange}
                onChange={(e) => setPriceRange(Number(e.target.value))}
                className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-600 mb-3"
              />

              {/* Quick Budget Chips */}
              <div className="flex items-center justify-between gap-1">
                {budgetPresets.map((bp) => (
                  <button
                    key={bp}
                    type="button"
                    onClick={() => setPriceRange(bp)}
                    className={`text-[10px] font-semibold px-2 py-1 rounded-lg transition-colors ${
                      priceRange === bp
                        ? "bg-blue-600 text-white font-bold"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
                    }`}
                  >
                    ${bp >= 1000 ? `${bp / 1000}k` : bp}
                  </button>
                ))}
              </div>
            </div>

            {/* 7. Card Footer Action */}
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400 px-1">
                <span>Matching Results</span>
                <span className="text-blue-600 dark:text-blue-400 font-bold">
                  {packages.length} package{packages.length !== 1 ? "s" : ""}
                </span>
              </div>

              {activeFiltersCount > 0 ? (
                <button
                  type="button"
                  onClick={handleResetAll}
                  className="w-full py-2.5 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/30 dark:hover:bg-rose-900/40 text-rose-600 dark:text-rose-400 font-bold text-xs uppercase tracking-wider rounded-xl border border-rose-200 dark:border-rose-900/50 transition-all flex items-center justify-center gap-1.5 active:scale-98"
                >
                  <HiRefresh className="text-sm" />
                  <span>{t.packagesPage.resetFilters}</span>
                </button>
              ) : (
                <div className="text-[11px] text-center text-slate-400 py-1">
                  Adjust filters to explore packages
                </div>
              )}
            </div>
            </div>
          </aside>

          {/* ============================================================ */}
          {/* PACKAGE GRID AREA */}
          {/* ============================================================ */}
          <div>
            {/* Active Search & Filter Banner */}
            {activeFiltersCount > 0 && (
              <div className="mb-8 p-4 rounded-3xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/90 dark:border-slate-800/90 backdrop-blur-xl flex flex-wrap items-center justify-between gap-3 animate-fade-in shadow-lg shadow-blue-950/5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-blue-600 dark:text-blue-400 flex items-center gap-1">
                    <HiSparkles className="text-amber-500" /> Active Filters:
                  </span>
                  
                  {searchTerm && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-600 text-white shadow-sm">
                      <HiLocationMarker className="text-sm" /> {searchTerm}
                      <button
                        onClick={() => setSearchTerm("")}
                        className="ml-1 hover:text-blue-200 font-black"
                        title="Remove destination"
                      >
                        ×
                      </button>
                    </span>
                  )}

                  {travelDate && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-600 text-white shadow-sm">
                      <HiCalendar className="text-sm" /> {formatDisplayDate(travelDate)}
                      <button
                        onClick={() => setTravelDate("")}
                        className="ml-1 hover:text-indigo-200 font-black"
                        title="Remove date"
                      >
                        ×
                      </button>
                    </span>
                  )}

                  {guestsCount && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-slate-800 text-white border border-slate-700 shadow-sm">
                      <HiUserGroup className="text-sm text-blue-400" /> {guestsCount} Guest{Number(guestsCount) > 1 ? "s" : ""}
                      <button
                        onClick={() => setGuestsCount("")}
                        className="ml-1 hover:text-slate-300 font-black"
                        title="Remove guests"
                      >
                        ×
                      </button>
                    </span>
                  )}

                  {selectedCountry && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-600 text-white shadow-sm">
                      <span>{selectedCountryObj ? selectedCountryObj.flag : "🌐"}</span>
                      <span>{selectedCountry}</span>
                      <button
                        onClick={() => setSelectedCountry("")}
                        className="ml-1 hover:text-emerald-200 font-black"
                        title="Remove country"
                      >
                        ×
                      </button>
                    </span>
                  )}

                  {selectedType && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-purple-600 text-white shadow-sm">
                      {selectedType}
                      <button
                        onClick={() => setSelectedType("")}
                        className="ml-1 hover:text-purple-200 font-black"
                        title="Remove type"
                      >
                        ×
                      </button>
                    </span>
                  )}

                  {priceRange < 10000 && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-600 text-white shadow-sm">
                      Max ${priceRange.toLocaleString()}
                      <button
                        onClick={() => setPriceRange(10000)}
                        className="ml-1 hover:text-amber-200 font-black"
                        title="Reset price"
                      >
                        ×
                      </button>
                    </span>
                  )}
                </div>

                <button
                  onClick={handleResetAll}
                  className="text-xs font-bold text-rose-500 hover:text-rose-600 dark:hover:text-rose-400 ml-auto transition-colors"
                >
                  Clear All
                </button>
              </div>
            )}

            {/* Packages Grid or Empty / Loading State */}
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="bg-white dark:bg-slate-900 rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 animate-pulse shadow-md"
                  >
                    <div className="h-[220px] w-full bg-slate-200 dark:bg-slate-800"></div>
                    <div className="p-6">
                      <div className="flex items-center justify-between mb-2">
                        <div className="h-3 w-20 bg-slate-200 dark:bg-slate-800 rounded"></div>
                        <div className="h-3 w-16 bg-slate-200 dark:bg-slate-800 rounded"></div>
                      </div>
                      <div className="h-5 w-3/4 bg-slate-200 dark:bg-slate-800 rounded mb-4"></div>
                      <div className="flex gap-2 mb-6">
                        <div className="h-6 w-16 bg-slate-200 dark:bg-slate-800 rounded-lg"></div>
                        <div className="h-6 w-16 bg-slate-200 dark:bg-slate-800 rounded-lg"></div>
                        <div className="h-6 w-16 bg-slate-200 dark:bg-slate-800 rounded-lg"></div>
                      </div>
                      <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                        <div>
                          <div className="h-2 w-12 bg-slate-200 dark:bg-slate-800 rounded mb-1"></div>
                          <div className="h-6 w-20 bg-slate-200 dark:bg-slate-800 rounded"></div>
                        </div>
                        <div className="h-10 w-28 bg-slate-200 dark:bg-slate-800 rounded-xl"></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : packages.length === 0 ? (
              <div className="text-center py-20 bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-xl">
                <div className="w-16 h-16 rounded-full bg-blue-500/10 text-blue-500 flex items-center justify-center mx-auto mb-4">
                  <FaShoppingBag className="text-2xl" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No packages match your filters</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto mb-6">
                  Try broadening your destination keyword, increasing max price, or selecting all travel tiers.
                </p>
                <button
                  type="button"
                  onClick={handleResetAll}
                  className="px-6 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-lg shadow-blue-600/30 transition-all active:scale-95"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {packages.map((pkg) => (
                  <Link
                    key={pkg.id}
                    href={`/packages/${pkg.id}`}
                    className="group relative bg-white dark:bg-slate-900 rounded-3xl overflow-hidden border border-slate-200/90 dark:border-slate-800 hover:border-blue-500/50 shadow-xl hover:shadow-2xl hover:shadow-blue-500/15 transition-all duration-500 hover:-translate-y-2 flex flex-col justify-between"
                  >
                    {/* Top Image Section */}
                    <div className="relative h-[220px] w-full overflow-hidden">
                      <img
                        className="h-full w-full object-cover group-hover:scale-108 transition-transform duration-700 ease-out"
                        src={pkg.imgUrl}
                        alt={pkg.title}
                        onError={(e) => {
                          e.currentTarget.src = "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=compress&cs=tinysrgb&w=1200";
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent"></div>
                      
                      {/* Wishlist Button */}
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          requireAuth(() => {
                            toggleWishlist('package', pkg.id, pkg);
                          });
                        }}
                        className={`absolute top-4 left-4 z-10 w-9 h-9 rounded-full flex items-center justify-center border transition-all duration-300 shadow-md ${
                          isInWishlist('package', pkg.id)
                            ? 'bg-white dark:bg-slate-900 border-rose-400 dark:border-rose-500/60 shadow-lg shadow-rose-500/20 scale-105'
                            : 'bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border-slate-300/60 dark:border-slate-700/60 hover:scale-110 active:scale-95'
                        }`}
                        title={isInWishlist('package', pkg.id) ? 'Remove from Wishlist' : 'Add to Wishlist'}
                      >
                        <Heart
                          size={16}
                          className={`transition-all duration-300 ${
                            isInWishlist('package', pkg.id)
                              ? 'text-rose-500 fill-rose-500 scale-110'
                              : 'text-slate-600 dark:text-slate-300 hover:text-rose-400'
                          }`}
                        />
                      </button>

                      {/* Offer Badge */}
                      {pkg.offer && (
                        <span className="absolute top-4 right-4 bg-gradient-to-r from-rose-500 via-pink-500 to-amber-500 text-white font-black text-[11px] px-3 py-1.5 rounded-full shadow-lg shadow-rose-500/30 uppercase tracking-wide">
                          {pkg.offer} OFF
                        </span>
                      )}

                      {/* Rating Badge */}
                      <div className="absolute bottom-4 left-4 flex items-center gap-1 bg-slate-950/70 backdrop-blur-md px-2.5 py-1 rounded-full text-xs font-bold text-amber-400 border border-white/10 shadow-sm">
                        <FaStar size={11} fill="currentColor" />
                        <span>{pkg.rating}</span>
                      </div>

                      {/* Travel Tier Pill */}
                      <span className="absolute bottom-4 right-4 bg-blue-600/90 backdrop-blur-md text-white font-extrabold text-[10px] uppercase px-2.5 py-1 rounded-full tracking-wider shadow-md">
                        {pkg.type}
                      </span>
                    </div>

                    {/* Card Body Section */}
                    <div className="p-5 sm:p-6 flex flex-col justify-between flex-1">
                      <div>
                        {/* Location & Duration Row */}
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <div className="flex items-center gap-1 text-slate-500 dark:text-slate-400 text-xs font-medium truncate">
                            <MdLocationOn className="text-blue-500 text-sm flex-shrink-0" />
                            <span className="truncate">{pkg.location}, {pkg.country}</span>
                          </div>
                          <span className="text-[11px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold px-2.5 py-0.5 rounded-full border border-slate-200 dark:border-slate-700/60 whitespace-nowrap">
                            {pkg.duration || '3 Days / 2 Nights'}
                          </span>
                        </div>

                        {/* Package Title */}
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white group-hover:text-blue-500 transition-colors mb-4 line-clamp-1">
                          {pkg.title}
                        </h3>

                        {/* Amenities Badges */}
                        <div className="flex flex-wrap gap-1.5 mb-6">
                          <div className="flex items-center gap-1 bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-[11px] font-medium px-2.5 py-1 rounded-lg">
                            <MdKingBed className="text-blue-500 text-sm" />
                            <span>{pkg.beds ? `${pkg.beds} Beds` : '2 Beds'}</span>
                          </div>
                          <div className="flex items-center gap-1 bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-[11px] font-medium px-2.5 py-1 rounded-lg">
                            <MdBathtub className="text-blue-500 text-sm" />
                            <span>{pkg.baths ? `${pkg.baths} Bath` : '1 Bath'}</span>
                          </div>
                          {pkg.hasWifi !== false && (
                            <div className="flex items-center gap-1 bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-[11px] font-medium px-2.5 py-1 rounded-lg">
                              <FaWifi className="text-blue-500 text-xs" />
                              <span>WiFi</span>
                            </div>
                          )}
                          {pkg.hasShuttle !== false && (
                            <div className="flex items-center gap-1 bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-[11px] font-medium px-2.5 py-1 rounded-lg">
                              <MdEmojiTransportation className="text-blue-500 text-sm" />
                              <span>Shuttle</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Price & Action Row */}
                      <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 flex-wrap sm:flex-nowrap">
                        <div className="min-w-0">
                          <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider truncate">
                            {t.packagesPage.perPerson}
                          </span>
                          <div className="flex items-baseline gap-1.5 flex-wrap">
                            <span className="text-xl font-black text-gray-900 dark:text-white">
                              ${pkg.numericPrice?.toLocaleString() || pkg.price}
                            </span>
                            {pkg.originalPrice && (
                              <span className="text-xs text-slate-400 line-through font-medium">
                                {pkg.originalPrice}
                              </span>
                            )}
                          </div>
                        </div>

                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleBookNow(pkg);
                          }}
                          className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-blue-600/30 hover:scale-105 active:scale-95 transition-all group/btn flex-shrink-0"
                        >
                          <span>{t.packagesPage.bookNow}</span>
                          <FaArrowRight size={10} className="group-hover/btn:translate-x-0.5 transition-transform" />
                        </button>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <BackToTop />
      <Footer />
    </div>
    </PageTransition>
  );
};

export default Packages;
