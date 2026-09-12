"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Topbar from "@/components/common/Topbar";
import Navbar from "@/components/common/Navbar";
import Footer from "@/components/common/Footer";
import BackToTop from "@/components/common/BackToTop";
import Breadcrumb from "@/components/common/Breadcrumb";
import PageTransition from "@/components/common/PageTransition";
import Aos from "aos";
import "aos/dist/aos.css";
import {
  FaCar,
  FaUsers,
  FaArrowRight,
  FaShieldAlt,
  FaFeatherAlt,
  FaPlane,
  FaTrain,
  FaBus,
  FaShip,
  FaSnowflake,
  FaStar,
  FaBolt,
  FaLeaf,
  FaCompass,
} from "react-icons/fa";
import {
  HiSearch,
  HiX,
  HiRefresh,
  HiCheck,
  HiChevronDown,
  HiSparkles,
  HiLocationMarker,
} from "react-icons/hi";
import { MdFilterList } from "react-icons/md";
import { Heart } from "lucide-react";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { useCart } from "@/lib/context/CartContext";
import { useWishlist } from "@/lib/context/WishlistContext";
import { useRequireAuth } from "@/lib/hooks/useRequireAuth";
import { Api } from "@/lib/api/apiClient";
import SmartTransportAdvisorModal from "@/components/transport/SmartTransportAdvisorModal";

interface TransportItem {
  id?: string | number;
  No?: string;
  vehicleCode?: string;
  name: string;
  category: string;
  subCategory?: string;
  type: string;
  comfortLevel?: string;
  size: string;
  img: string;
  desc: string;
  seats: number;
  hasAc?: boolean;
  coachType?: string;
  boatSize?: string;
  speed?: string;
  origin?: string;
  destination?: string;
  transmission: string;
  pricePerDay?: string;
  numericPricePerDay?: number;
  rating?: number;
  reviewsCount?: number;
  amenities?: any;
}

// ─── CONSTANTS ──────────────────────────────────────────────

const mainCategoryTabs = [
  { label: "All Fleet", value: "", icon: <HiSparkles className="text-blue-500" /> },
  { label: "Flights", value: "Flight", icon: <FaPlane className="text-blue-500" /> },
  { label: "Trains", value: "Train", icon: <FaTrain className="text-indigo-500" /> },
  { label: "Buses", value: "Bus", icon: <FaBus className="text-amber-500" /> },
  { label: "Cars & SUVs", value: "Car", icon: <FaCar className="text-emerald-500" /> },
  { label: "Boats & Ferries", value: "Boat", icon: <FaShip className="text-cyan-500" /> },
];

const subCategoryMap: Record<string, string[]> = {
  Flight: ["Economy Flight", "Business Flight", "Private Jet"],
  Train: ["AC Chair Coach", "Cabin Sleeper", "Non-AC Chair Coach"],
  Bus: ["AC Luxury Sleeper", "AC Semi-Sleeper", "Non-AC Express"],
  Car: ["Economy Sedan", "Business Executive", "First Class SUV", "Microbus"],
  Boat: ["Speedboat", "Catamaran Ferry", "Luxury Yacht", "River Launch", "Heritage Steamer"],
};

const tierOptions = [
  { value: "", label: "All Tiers", icon: "🌐" },
  { value: "Normal", label: "Normal", icon: "⚡" },
  { value: "Medium", label: "Medium", icon: "✨" },
  { value: "Premium", label: "Premium", icon: "👑" },
];

const comfortOptions = [
  { value: "", label: "All", icon: "🌐" },
  { value: "Economy", label: "Economy", icon: "💺" },
  { value: "Business", label: "Business", icon: "💼" },
  { value: "Luxury", label: "Luxury", icon: "✨" },
  { value: "FirstClass", label: "First Class", icon: "👑" },
];

const seatOptions = [
  { label: "Any", value: "" },
  { label: "2+", value: "2" },
  { label: "4+", value: "4" },
  { label: "8+", value: "8" },
  { label: "20+", value: "20" },
];

const budgetPresets = [50, 100, 250, 500];

// ─── COMPONENT ──────────────────────────────────────────────

function TransportContent() {
  const searchParams = useSearchParams();
  const { t } = useTranslation();
  const { requireAuth } = useRequireAuth();
  const { addToCart, openCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  // Search and Filter States initialized from URL params
  const [searchTerm, setSearchTerm] = useState(searchParams.get("search") || "");
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get("category") || "");
  const [selectedSubCategory, setSelectedSubCategory] = useState(searchParams.get("subCategory") || "");
  const [selectedType, setSelectedType] = useState(searchParams.get("type") || "");
  const [selectedComfort, setSelectedComfort] = useState("");
  const [selectedSeats, setSelectedSeats] = useState(searchParams.get("seats") || "");
  const [acFilter, setAcFilter] = useState<string>(""); // "" = all, "ac" = AC, "non-ac" = Non-AC
  const [priceRange, setPriceRange] = useState(2500);

  // Mobile Filters & Dropdown State
  const [isFiltersMobileOpen, setIsFiltersMobileOpen] = useState(false);
  const [isAdvisorOpen, setIsAdvisorOpen] = useState(false);

  // Data Loading State
  const [transportData, setTransportData] = useState<TransportItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch Transports from Backend
  useEffect(() => {
    async function loadTransports() {
      setLoading(true);
      try {
        const apiData = await Api.getTransports();
        if (apiData && Array.isArray(apiData) && apiData.length > 0) {
          setTransportData(apiData);
        } else {
          setTransportData([]);
        }
      } catch {
        setTransportData([]);
      } finally {
        setLoading(false);
      }
    }
    loadTransports();
  }, []);

  useEffect(() => {
    Aos.init({ duration: 800, once: true });
  }, []);

  // Update category when URL query changes
  useEffect(() => {
    const urlCat = searchParams.get("category");
    const urlSub = searchParams.get("subCategory");
    if (urlCat) setSelectedCategory(urlCat);
    if (urlSub) setSelectedSubCategory(urlSub);
  }, [searchParams]);

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (searchTerm) count++;
    if (selectedCategory) count++;
    if (selectedSubCategory) count++;
    if (selectedType) count++;
    if (selectedComfort) count++;
    if (selectedSeats) count++;
    if (acFilter) count++;
    if (priceRange < 2500) count++;
    return count;
  }, [searchTerm, selectedCategory, selectedSubCategory, selectedType, selectedComfort, selectedSeats, acFilter, priceRange]);

  const handleResetAll = () => {
    setSearchTerm("");
    setSelectedCategory("");
    setSelectedSubCategory("");
    setSelectedType("");
    setSelectedComfort("");
    setSelectedSeats("");
    setAcFilter("");
    setPriceRange(2500);
  };

  // Filter Data
  const filteredTransports = useMemo(() => {
    return transportData.filter((item) => {
      // Keyword search
      if (searchTerm) {
        const s = searchTerm.toLowerCase();
        const match =
          item.name?.toLowerCase().includes(s) ||
          item.desc?.toLowerCase().includes(s) ||
          item.category?.toLowerCase().includes(s) ||
          item.subCategory?.toLowerCase().includes(s) ||
          item.origin?.toLowerCase().includes(s) ||
          item.destination?.toLowerCase().includes(s);
        if (!match) return false;
      }

      // Category match
      if (selectedCategory) {
        if (selectedCategory === "Car") {
          const c = item.category?.toLowerCase();
          if (c !== "car" && c !== "suv" && c !== "microbus") return false;
        } else if (item.category?.toLowerCase() !== selectedCategory.toLowerCase()) {
          return false;
        }
      }

      // Subcategory match
      if (selectedSubCategory) {
        const sub = (item.subCategory || "").toLowerCase();
        const target = selectedSubCategory.toLowerCase();
        if (!sub.includes(target) && !target.includes(sub)) {
          return false;
        }
      }

      // AC Filter
      if (acFilter === "ac" && item.hasAc === false) return false;
      if (acFilter === "non-ac" && item.hasAc === true) return false;

      // Type / Tier
      if (selectedType && item.type?.toLowerCase() !== selectedType.toLowerCase()) {
        return false;
      }

      // Comfort Level
      if (selectedComfort && item.comfortLevel?.toLowerCase() !== selectedComfort.toLowerCase()) {
        return false;
      }

      // Seats
      if (selectedSeats && item.seats < Number(selectedSeats)) {
        return false;
      }

      // Price Range
      const daily = item.numericPricePerDay || parseInt(String(item.pricePerDay || "65").replace(/[^0-9]/g, "")) || 65;
      if (daily > priceRange) {
        return false;
      }

      return true;
    });
  }, [
    transportData,
    searchTerm,
    selectedCategory,
    selectedSubCategory,
    selectedType,
    selectedComfort,
    selectedSeats,
    acFilter,
    priceRange,
  ]);

  const handleRentVehicle = (item: TransportItem) => {
    requireAuth(() => {
      const dailyNum = item.numericPricePerDay || parseInt(String(item.pricePerDay || "65").replace(/[^0-9]/g, "")) || 65;
      addToCart({
        id: item.vehicleCode || item.No || item.id || 1,
        name: `${item.name} (${item.category} Travel)`,
        category: "Transport Ticket / Rental",
        price: dailyNum,
        image: item.img,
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
            <Breadcrumb
              items={[
                { label: t.nav.home || "Home", href: "/" },
                { label: t.nav.transport || "Multi-Modal Transport Fleet" },
              ]}
            />
          </div>
        </div>

        {/* ============================================================ */}
        {/* PREMIUM ATMOSPHERIC HERO BANNER                             */}
        {/* ============================================================ */}
        <section className="relative pt-14 pb-16 px-4 overflow-hidden border-b border-slate-200/70 dark:border-slate-800/70 bg-gradient-to-b from-slate-50 to-white dark:from-slate-900/50 dark:to-slate-950 bg-grid-pattern">
          {/* Floating ambient gradient orbs */}
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[650px] h-[250px] bg-gradient-to-r from-blue-600/10 via-indigo-600/10 to-cyan-600/10 blur-[120px] rounded-full pointer-events-none" />
          <div className="absolute top-10 left-[15%] w-32 h-32 bg-blue-500/8 rounded-full blur-[80px] animate-float pointer-events-none" />
          <div className="absolute bottom-10 right-[12%] w-40 h-40 bg-indigo-500/8 rounded-full blur-[80px] animate-float-delayed pointer-events-none" />
          <div className="absolute top-1/2 right-[30%] w-24 h-24 bg-cyan-400/6 rounded-full blur-[60px] animate-pulse-glow pointer-events-none" />

          <div className="relative z-10 max-w-5xl mx-auto text-center">
            {/* Eagle Crest Badge */}
            <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/80 dark:bg-white/[0.06] backdrop-blur-xl border border-blue-500/30 dark:border-blue-400/30 text-blue-600 dark:text-blue-400 text-xs font-bold uppercase tracking-widest mb-5 shadow-sm shadow-blue-500/10 hover:scale-105 transition-transform duration-300">
              <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
              <FaFeatherAlt className="text-sm" />
              <span>Multi-Modal Global Transport</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-gray-900 dark:text-white tracking-tight mb-4 leading-tight">
              Sovereign Mobility Across{" "}
              <span className="bg-gradient-to-r from-blue-600 via-indigo-500 to-cyan-400 bg-clip-text text-transparent">
                Sky, Rail, Road &amp; Sea
              </span>
            </h1>

            <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base font-normal max-w-2xl mx-auto mb-6 leading-relaxed">
              Explore our dynamic fleet of long-haul aircraft, alpine scenic railways, luxury overnight sleeper coaches, executive sedans, and coastal yachts.
            </p>

            {/* Quick Trust Chips */}
            <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-semibold text-slate-600 dark:text-slate-300 mb-6">
              <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white/70 dark:bg-slate-900/70 border border-slate-200/60 dark:border-slate-800/60 shadow-sm backdrop-blur-sm">
                <FaLeaf className="text-emerald-500 text-xs" />
                <span>Licensed & Insured Fleet</span>
              </div>
              <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white/70 dark:bg-slate-900/70 border border-slate-200/60 dark:border-slate-800/60 shadow-sm backdrop-blur-sm">
                <FaCompass className="text-blue-500 text-xs" />
                <span>Multi-Modal Routes</span>
              </div>
              <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white/70 dark:bg-slate-900/70 border border-slate-200/60 dark:border-slate-800/60 shadow-sm backdrop-blur-sm">
                <FaShieldAlt className="text-indigo-500 text-xs" />
                <span>24/7 Support & Tracking</span>
              </div>
            </div>

            {/* Smart Advisor Trigger Header Banner */}
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => setIsAdvisorOpen(true)}
                className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-extrabold text-xs shadow-xl shadow-blue-600/25 transition-all hover:scale-105 active:scale-95"
              >
                <HiSparkles className="text-amber-300 text-base" />
                <span>Not sure which ride fits best? Use Smart Route Advisor</span>
              </button>
            </div>
          </div>
        </section>

        {/* Category Selector Tabs Strip */}
        <div className="sticky top-20 z-30 bg-white/90 dark:bg-slate-950/90 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800 shadow-sm py-3 px-4 lg:px-8">
          <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-3 overflow-x-auto no-scrollbar">
            <div className="flex items-center gap-2">
              {mainCategoryTabs.map((tab) => {
                const isSelected = selectedCategory === tab.value;
                return (
                  <button
                    key={tab.label}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(tab.value);
                      setSelectedSubCategory("");
                    }}
                    className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-bold transition-all whitespace-nowrap active:scale-95 ${
                      isSelected
                        ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/20 scale-[1.02]"
                        : "bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-blue-400"
                    }`}
                  >
                    <span>{tab.icon}</span>
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="text-xs font-bold text-slate-500 whitespace-nowrap">
              <strong className="text-blue-600 dark:text-blue-400">{filteredTransports.length}</strong> Available
            </div>
          </div>
        </div>

        {/* ============================================================ */}
        {/* MAIN CONTENT: PREMIUM FILTER SIDEBAR + VEHICLE GRID          */}
        {/* ============================================================ */}
        <div className="py-12 lg:py-16 px-4 lg:px-8 max-w-[1440px] mx-auto w-full flex-1">
          <div className="grid lg:grid-cols-[330px_1fr] gap-8 items-start">

            {/* ============================================================ */}
            {/* PREMIUM "FILTER FLEET" SIDEBAR CARD (matches Packages)       */}
            {/* ============================================================ */}
            <aside className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl rounded-3xl p-5 sm:p-6 border border-slate-200/90 dark:border-slate-800/90 shadow-2xl shadow-blue-950/10 lg:sticky lg:top-36 transition-all">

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
                      <span>Filter Fleet</span>
                      <span className="lg:hidden text-xs font-semibold text-blue-600 dark:text-blue-400">
                        ({isFiltersMobileOpen ? "Hide" : "Show"})
                      </span>
                    </h2>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                      Find your perfect ride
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
              <div className={`${isFiltersMobileOpen ? "block pt-4" : "hidden"} lg:block lg:pt-4`}>

                {/* 1. Keyword / Vehicle Search Input */}
                <div className="mb-5">
                  <label className="block text-[11px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider mb-2">
                    Search Vehicle or City
                  </label>
                  <div className="relative flex items-center bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 rounded-2xl p-1 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20 transition-all">
                    <div className="p-2 rounded-xl text-blue-500 dark:text-blue-400 flex-shrink-0">
                      <HiLocationMarker className="text-base" />
                    </div>
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="e.g. Dhaka, Sleeper, Maybach..."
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

                {/* 2. Transport Tier Segmented Chips */}
                <div className="mb-5">
                  <label className="block text-[11px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider mb-2">
                    Transport Tier
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {tierOptions.map((tier) => {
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

                {/* 3. Comfort Level Pills */}
                <div className="mb-5">
                  <label className="block text-[11px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider mb-2">
                    Comfort Level
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {comfortOptions.map((opt) => {
                      const isSelected = selectedComfort === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setSelectedComfort(opt.value)}
                          className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border transition-all ${
                            isSelected
                              ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-blue-600 shadow-sm shadow-blue-500/20"
                              : "bg-slate-50 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-blue-400"
                          }`}
                        >
                          {opt.icon} {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 4. Dynamic Sub-categories */}
                {selectedCategory && subCategoryMap[selectedCategory] && (
                  <div className="mb-5">
                    <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                      {selectedCategory} Subcategory
                    </label>
                    <div className="space-y-1">
                      <button
                        type="button"
                        onClick={() => setSelectedSubCategory("")}
                        className={`w-full text-left px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-all ${
                          selectedSubCategory === ""
                            ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold shadow-sm"
                            : "bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100"
                        }`}
                      >
                        <span>All {selectedCategory} Types</span>
                        {selectedSubCategory === "" && <HiCheck className="text-xs" />}
                      </button>
                      {subCategoryMap[selectedCategory].map((sub) => (
                        <button
                          key={sub}
                          type="button"
                          onClick={() => setSelectedSubCategory(sub)}
                          className={`w-full text-left px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-all ${
                            selectedSubCategory === sub
                              ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold shadow-sm"
                              : "bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100"
                          }`}
                        >
                          <span>{sub}</span>
                          {selectedSubCategory === sub && <HiCheck className="text-xs" />}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* 5. Climate Control (AC / Non-AC) */}
                <div className="mb-5">
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                    Climate Control
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { id: "", label: "All" },
                      { id: "ac", label: "❄️ AC Only" },
                      { id: "non-ac", label: "Non-AC" },
                    ].map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setAcFilter(item.id)}
                        className={`py-1.5 px-2 rounded-xl text-[11px] font-bold border transition-all text-center ${
                          acFilter === item.id
                            ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-blue-600 shadow-sm"
                            : "bg-slate-50 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-blue-400"
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 6. Passenger Capacity */}
                <div className="mb-5">
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                    Minimum Seats
                  </label>
                  <div className="flex items-center gap-1">
                    {seatOptions.map((opt) => (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => setSelectedSeats(opt.value)}
                        className={`flex-1 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                          selectedSeats === opt.value
                            ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-blue-600 shadow-sm"
                            : "bg-slate-50 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-blue-400"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 7. Price Range Slider with Budget Presets */}
                <div className="mb-5">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Max Price</span>
                    <span className="text-xs font-black text-blue-600 dark:text-blue-400">${priceRange}</span>
                  </div>
                  <input
                    type="range"
                    min={15}
                    max={2500}
                    step={25}
                    value={priceRange}
                    onChange={(e) => setPriceRange(Number(e.target.value))}
                    className="w-full accent-blue-600 h-2 bg-slate-200 dark:bg-slate-800 rounded-lg cursor-pointer mb-2.5"
                  />
                  {/* Budget Preset Chips */}
                  <div className="flex items-center gap-1.5">
                    {budgetPresets.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setPriceRange(preset)}
                        className={`flex-1 py-1 rounded-lg text-[10px] font-bold transition-all ${
                          priceRange === preset
                            ? "bg-blue-600 text-white shadow-sm"
                            : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-950/40 dark:hover:text-blue-400"
                        }`}
                      >
                        ${preset}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setPriceRange(2500)}
                      className={`flex-1 py-1 rounded-lg text-[10px] font-bold transition-all ${
                        priceRange === 2500
                          ? "bg-blue-600 text-white shadow-sm"
                          : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-950/40 dark:hover:text-blue-400"
                      }`}
                    >
                      Any
                    </button>
                  </div>
                </div>

                {/* Results Footer */}
                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500 dark:text-slate-400 font-medium">Matching results</span>
                    <span className="font-black text-blue-600 dark:text-blue-400">{filteredTransports.length}</span>
                  </div>
                  {activeFiltersCount > 0 && (
                    <button
                      type="button"
                      onClick={handleResetAll}
                      className="w-full py-2.5 px-4 rounded-xl bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 text-xs font-bold border border-rose-200 dark:border-rose-900/40 hover:bg-rose-100 dark:hover:bg-rose-950/50 transition-all flex items-center justify-center gap-2"
                    >
                      <HiRefresh className="text-sm" />
                      <span>Reset All Filters</span>
                    </button>
                  )}
                </div>

              </div>
            </aside>

            {/* ============================================================ */}
            {/* RIGHT COLUMN: ACTIVE FILTER PILLS + VEHICLE GRID             */}
            {/* ============================================================ */}
            <div>

              {/* Active Filter Pill Banner */}
              {activeFiltersCount > 0 && (
                <div className="mb-6 p-3 bg-slate-50/80 dark:bg-slate-900/50 rounded-2xl border border-slate-200/70 dark:border-slate-800/70">
                  <div className="flex items-center gap-1.5 mb-2">
                    <MdFilterList className="text-blue-500 text-sm" />
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Active Filters</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {searchTerm && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-600 text-white shadow-sm">
                        <HiSearch className="text-sm" /> {searchTerm}
                        <button onClick={() => setSearchTerm("")} className="ml-1 hover:text-blue-200 font-black" title="Remove search">×</button>
                      </span>
                    )}
                    {selectedCategory && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-600 text-white shadow-sm">
                        {selectedCategory}
                        <button onClick={() => { setSelectedCategory(""); setSelectedSubCategory(""); }} className="ml-1 hover:text-indigo-200 font-black" title="Remove category">×</button>
                      </span>
                    )}
                    {selectedSubCategory && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-violet-600 text-white shadow-sm">
                        {selectedSubCategory}
                        <button onClick={() => setSelectedSubCategory("")} className="ml-1 hover:text-violet-200 font-black" title="Remove subcategory">×</button>
                      </span>
                    )}
                    {selectedType && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-purple-600 text-white shadow-sm">
                        {selectedType} Tier
                        <button onClick={() => setSelectedType("")} className="ml-1 hover:text-purple-200 font-black" title="Remove tier">×</button>
                      </span>
                    )}
                    {selectedComfort && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-600 text-white shadow-sm">
                        {selectedComfort}
                        <button onClick={() => setSelectedComfort("")} className="ml-1 hover:text-emerald-200 font-black" title="Remove comfort">×</button>
                      </span>
                    )}
                    {selectedSeats && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-slate-800 text-white border border-slate-700 shadow-sm">
                        <FaUsers className="text-sm text-blue-400" /> {selectedSeats}+ Seats
                        <button onClick={() => setSelectedSeats("")} className="ml-1 hover:text-slate-300 font-black" title="Remove seats">×</button>
                      </span>
                    )}
                    {acFilter && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-cyan-600 text-white shadow-sm">
                        {acFilter === "ac" ? "❄️ AC Only" : "Non-AC"}
                        <button onClick={() => setAcFilter("")} className="ml-1 hover:text-cyan-200 font-black" title="Remove AC filter">×</button>
                      </span>
                    )}
                    {priceRange < 2500 && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-600 text-white shadow-sm">
                        Max ${priceRange}
                        <button onClick={() => setPriceRange(2500)} className="ml-1 hover:text-amber-200 font-black" title="Reset price">×</button>
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Vehicle Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {loading ? (
                  Array.from({ length: 4 }).map((_, idx) => (
                    <div key={idx} className="bg-slate-100 dark:bg-slate-900 rounded-3xl h-80 animate-pulse" />
                  ))
                ) : filteredTransports.length === 0 ? (
                  <div className="col-span-full py-20 text-center bg-slate-50 dark:bg-slate-900/50 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800 p-8">
                    <div className="w-14 h-14 bg-blue-500/10 text-blue-500 rounded-2xl flex items-center justify-center mx-auto mb-3 text-2xl">
                      <FaCar />
                    </div>
                    <h3 className="text-lg font-black text-gray-900 dark:text-white mb-1">
                      No matching transports found
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto mb-4">
                      Try adjusting your filters, subcategories, or seating requirements.
                    </p>
                    <button
                      type="button"
                      onClick={handleResetAll}
                      className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-blue-500/25"
                    >
                      Clear All Filters
                    </button>
                  </div>
                ) : (
                  filteredTransports.map((item, index) => {
                    const transportId = typeof item.id === "number" ? item.id : item.vehicleCode || index + 1;
                    const price = item.numericPricePerDay || parseInt(String(item.pricePerDay || "65").replace(/[^0-9]/g, "")) || 65;

                    return (
                      <div
                        key={item.vehicleCode || index}
                        className="group premium-card bg-white dark:bg-slate-900 rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 hover:border-blue-500/50 shadow-xl flex flex-col justify-between"
                        data-aos="fade-up"
                        data-aos-delay={index < 6 ? index * 80 : 0}
                      >
                        {/* Image Box */}
                        <Link href={`/transport/${transportId}`} className="block relative h-[210px] w-full overflow-hidden bg-slate-100 dark:bg-slate-950">
                          <img
                            src={item.img}
                            alt={item.name}
                            onError={(e) => {
                              e.currentTarget.src = "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=compress&cs=tinysrgb&w=1200";
                            }}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent"></div>

                          {/* Top Badges */}
                          <div className="absolute top-3 left-3 flex items-center gap-1.5 flex-wrap">
                            <span className="bg-blue-600 text-white font-extrabold text-[10px] px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow-md">
                              {item.category}
                            </span>
                            {item.subCategory && (
                              <span className="bg-slate-900/80 backdrop-blur-md text-white font-bold text-[10px] px-2.5 py-0.5 rounded-full border border-white/20">
                                {item.subCategory}
                              </span>
                            )}
                          </div>

                          {/* Wishlist Button */}
                          <button
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              requireAuth(() => {
                                toggleWishlist("transport", Number(transportId) || index, item);
                              });
                            }}
                            className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md transition-all ${
                              isInWishlist("transport", Number(transportId) || index)
                                ? "bg-rose-500 text-white shadow-lg"
                                : "bg-black/40 text-white hover:bg-black/60"
                            }`}
                          >
                            <Heart size={14} className={isInWishlist("transport", Number(transportId) || index) ? "fill-white" : ""} />
                          </button>

                          {/* Bottom Feature Badges */}
                          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] font-bold text-white">
                            <span className="px-2.5 py-0.5 rounded-lg bg-black/50 backdrop-blur-md border border-white/10">
                              {item.size}
                            </span>
                            {item.speed && (
                              <span className="flex items-center gap-1 text-cyan-300">
                                <FaBolt className="text-[10px]" /> {item.speed}
                              </span>
                            )}
                          </div>
                        </Link>

                        {/* Content Details */}
                        <div className="p-5 flex-1 flex flex-col justify-between">
                          <div>
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <Link href={`/transport/${transportId}`} className="truncate">
                                <h3 className="text-base font-black text-gray-900 dark:text-white group-hover:text-blue-500 transition-colors truncate">
                                  {item.name}
                                </h3>
                              </Link>
                              <div className="flex items-center gap-1 text-amber-500 text-xs font-bold flex-shrink-0">
                                <FaStar className="text-[10px]" /> {item.rating || 4.9}
                              </div>
                            </div>

                            <p className="text-slate-500 dark:text-slate-400 text-xs leading-relaxed mb-4 line-clamp-2">
                              {item.desc}
                            </p>

                            {/* Origin & Destination if available */}
                            {item.origin && item.destination && (
                              <div className="text-[11px] font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 px-2.5 py-1 rounded-xl mb-3 truncate">
                                📍 {item.origin} ➔ {item.destination}
                              </div>
                            )}

                            {/* Quick Spec Pills */}
                            <div className="grid grid-cols-3 gap-1.5 mb-4 text-[11px] text-slate-600 dark:text-slate-300">
                              <div className="flex items-center gap-1 bg-slate-50 dark:bg-slate-950/60 p-2 rounded-xl border border-slate-200/80 dark:border-slate-800">
                                <FaUsers className="text-blue-500 text-xs" />
                                <span>{item.seats} Seats</span>
                              </div>
                              <div className="flex items-center gap-1 bg-slate-50 dark:bg-slate-950/60 p-2 rounded-xl border border-slate-200/80 dark:border-slate-800">
                                <FaSnowflake className={item.hasAc !== false ? "text-cyan-500 text-xs" : "text-slate-400 text-xs"} />
                                <span>{item.hasAc !== false ? "AC On" : "Non-AC"}</span>
                              </div>
                              <div className="flex items-center gap-1 bg-slate-50 dark:bg-slate-950/60 p-2 rounded-xl border border-slate-200/80 dark:border-slate-800">
                                <FaShieldAlt className="text-emerald-500 text-xs" />
                                <span>Insured</span>
                              </div>
                            </div>
                          </div>

                          {/* Price & Book CTA */}
                          <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
                            <div>
                              <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Rate / Seat</span>
                              <div className="flex items-baseline gap-1">
                                <span className="text-xl font-black text-gray-900 dark:text-white">${price}</span>
                                <span className="text-[11px] text-slate-400">/day</span>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleRentVehicle(item)}
                              className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-extrabold text-xs rounded-xl shadow-md shadow-blue-600/25 hover:scale-105 active:scale-95 transition-all"
                            >
                              <span>Book Now</span>
                              <FaArrowRight size={10} />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Smart Transport Advisor Modal */}
        <SmartTransportAdvisorModal
          isOpen={isAdvisorOpen}
          onClose={() => setIsAdvisorOpen(false)}
          onSelectOption={(category, subCategory) => {
            if (category) setSelectedCategory(category);
            if (subCategory) setSelectedSubCategory(subCategory);
          }}
        />

        <BackToTop />
        <Footer />
      </div>
    </PageTransition>
  );
}

export default function Transport() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">Loading Fleet...</div>}>
      <TransportContent />
    </Suspense>
  );
}
