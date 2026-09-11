'use client'

import React, { useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import Topbar from "@/components/common/Topbar";
import Navbar from "@/components/common/Navbar";
import Footer from "@/components/common/Footer";
import BackToTop from "@/components/common/BackToTop";
import Breadcrumb from "@/components/common/Breadcrumb";
import PageTransition from "@/components/common/PageTransition";
import Aos from "aos";
import "aos/dist/aos.css";
import { FaCar, FaUsers, FaGasPump, FaCog, FaArrowRight, FaShieldAlt, FaFeatherAlt, FaLeaf, FaCompass } from "react-icons/fa";
import { MdFilterList } from "react-icons/md";
import { 
  HiSearch, 
  HiX, 
  HiRefresh, 
  HiCheck, 
  HiChevronDown 
} from "react-icons/hi";
import { Heart } from "lucide-react";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { useCart } from "@/lib/context/CartContext";
import { useWishlist } from "@/lib/context/WishlistContext";
import { useRequireAuth } from "@/lib/hooks/useRequireAuth";
import { Api } from "@/lib/api/apiClient";

interface TransportItem {
  id?: string;
  No: string;
  name: string;
  category: string;
  type: string;
  size: string;
  img: string;
  desc: string;
  seats: number;
  transmission: string;
  pricePerDay: string;
  numericPricePerDay?: number;
}

const vehicleTierList = [
  { label: "All Classes", value: "", icon: "🌐" },
  { label: "Normal", value: "Normal", icon: "⚡" },
  { label: "Medium", value: "Medium", icon: "✨" },
  { label: "Premium", value: "Premium", icon: "👑" },
];

const categoryList = [
  { label: "All Categories", value: "", icon: "🚗" },
  { label: "Car & Sedan", value: "Car", icon: "🏎️" },
  { label: "Microbus", value: "Microbus", icon: "🚐" },
  { label: "SUV & 4x4", value: "SUV", icon: "🚙" },
];

const seatOptions = [
  { label: "Any", value: "" },
  { label: "4+", value: "4" },
  { label: "5+", value: "5" },
  { label: "7+", value: "7" },
  { label: "10+", value: "10" },
];

const Transport = () => {
  const { t } = useTranslation();
  const { requireAuth } = useRequireAuth();
  const { addToCart, openCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedSeats, setSelectedSeats] = useState("");
  const [priceRange, setPriceRange] = useState(300);
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [isFiltersMobileOpen, setIsFiltersMobileOpen] = useState(false);
  
  const [transportData, setTransportData] = useState<TransportItem[]>([]);
  const [loading, setLoading] = useState(true);

  const categoryContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function loadTransports() {
      setLoading(true);
      const apiData = await Api.getTransports();

      if (apiData && apiData.length > 0) {
        setTransportData(apiData);
      } else {
        setTransportData([]);
      }
      setLoading(false);
    }
    loadTransports();
  }, []);

  useEffect(() => {
    Aos.init({ duration: 800, once: true });
  }, []);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (categoryContainerRef.current && !categoryContainerRef.current.contains(target)) {
        setIsCategoryOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const selectedCategoryObj = useMemo(() => {
    return categoryList.find(c => c.value.toLowerCase() === selectedCategory.toLowerCase());
  }, [selectedCategory]);

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (searchTerm) count++;
    if (selectedType) count++;
    if (selectedCategory) count++;
    if (selectedSeats) count++;
    if (priceRange < 300) count++;
    return count;
  }, [searchTerm, selectedType, selectedCategory, selectedSeats, priceRange]);

  const handleResetAll = () => {
    setSearchTerm("");
    setSelectedType("");
    setSelectedCategory("");
    setSelectedSeats("");
    setPriceRange(300);
  };

  const filteredTransports = useMemo(() => {
    return transportData.filter((item) => {
      // search keyword
      if (searchTerm) {
        const s = searchTerm.toLowerCase();
        const match =
          item.name?.toLowerCase().includes(s) ||
          item.desc?.toLowerCase().includes(s) ||
          item.category?.toLowerCase().includes(s) ||
          item.type?.toLowerCase().includes(s);
        if (!match) return false;
      }
      // category
      if (selectedCategory && item.category?.toLowerCase() !== selectedCategory.toLowerCase()) {
        return false;
      }
      // type / class
      if (selectedType && item.type?.toLowerCase() !== selectedType.toLowerCase()) {
        return false;
      }
      // seats
      if (selectedSeats && item.seats < Number(selectedSeats)) {
        return false;
      }
      // price
      const daily = item.numericPricePerDay || parseInt(item.pricePerDay.replace(/[^0-9]/g, "")) || 65;
      if (daily > priceRange) {
        return false;
      }
      return true;
    });
  }, [transportData, searchTerm, selectedCategory, selectedType, selectedSeats, priceRange]);

  const handleRentVehicle = (item: TransportItem) => {
    requireAuth(() => {
      const dailyNum =
        item.numericPricePerDay || parseInt(item.pricePerDay.replace(/[^0-9]/g, "")) || 65;

      addToCart({
        id: item.No,
        name: `${item.name} (1 Day Rental)`,
        category: "Transport Rental",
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
          <Breadcrumb items={[{ label: t.nav.home || "Home", href: "/" }, { label: t.nav.transport || "Transport" }]} />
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
            <span>{t.transportPage?.tag || "SOVEREIGN EXPEDITION FLEET"}</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-gray-900 dark:text-white tracking-tight mb-4 leading-tight">
            {t.transportPage.title}{" "}
            <span className="bg-gradient-to-r from-blue-600 via-indigo-500 to-cyan-400 bg-clip-text text-transparent">
              {t.transportPage.titleHighlight}
            </span>
          </h1>

          <p className="text-slate-600 dark:text-slate-300 text-base sm:text-lg font-normal leading-relaxed max-w-2xl mx-auto mb-8">
            {t.transportPage.subtitle}
          </p>

          {/* Quick Trust Chips */}
          <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-semibold text-slate-600 dark:text-slate-300">
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white/70 dark:bg-slate-900/70 border border-slate-200/60 dark:border-slate-800/60 shadow-sm backdrop-blur-sm">
              <FaShieldAlt className="text-emerald-500 text-xs" />
              <span>Full Premium Coverage Included</span>
            </div>
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white/70 dark:bg-slate-900/70 border border-slate-200/60 dark:border-slate-800/60 shadow-sm backdrop-blur-sm">
              <FaCar className="text-blue-500 text-xs" />
              <span>Chauffeur or Self-Drive</span>
            </div>
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white/70 dark:bg-slate-900/70 border border-slate-200/60 dark:border-slate-800/60 shadow-sm backdrop-blur-sm">
              <FaLeaf className="text-indigo-500 text-xs" />
              <span>Zero-Emissions Options</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Layout: Sidebar + Vehicle Grid */}
      <div className="py-16 px-4 lg:px-8 max-w-[1440px] mx-auto w-full flex-1">
        <div className="grid lg:grid-cols-[330px_1fr] gap-8 items-start">
          
          {/* ============================================================ */}
          {/* PREMIUM "FILTER TRANSPORT" SIDEBAR CARD */}
          {/* ============================================================ */}
          <aside className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl rounded-3xl p-5 sm:p-6 border border-slate-200/90 dark:border-slate-800/90 shadow-2xl shadow-blue-950/10 lg:sticky lg:top-28 transition-all">
            
            {/* Card Header with Glowing Icon & Active Badge & Mobile Toggle */}
            <div className="flex items-center justify-between pb-3 lg:pb-4 border-b border-slate-200 dark:border-slate-800">
              <div 
                onClick={() => setIsFiltersMobileOpen(!isFiltersMobileOpen)}
                className="flex items-center gap-3 cursor-pointer lg:cursor-default select-none"
              >
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/25 flex-shrink-0">
                  <FaCar className="text-xl" />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-gray-900 dark:text-white leading-tight flex items-center gap-2">
                    <span>{t.transportPage.filterTitle || "Filter Vehicles"}</span>
                    <span className="lg:hidden text-xs font-semibold text-blue-600 dark:text-blue-400">
                      ({isFiltersMobileOpen ? "Hide" : "Show"})
                    </span>
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                    Customize your ride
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
                  className="lg:hidden p-2 rounded-xl text-slate-500 hover:text-gray-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  aria-label="Toggle filters"
                >
                  <HiChevronDown className={`text-lg transition-transform duration-300 ${isFiltersMobileOpen ? "rotate-180" : ""}`} />
                </button>
              </div>
            </div>

            {/* Collapsible Filter Body on Mobile / Always open on Desktop */}
            <div className={`mt-5 transition-all duration-300 ${isFiltersMobileOpen ? "block" : "hidden lg:block"}`}>
              
              {/* 1. Vehicle Keyword Search */}
              <div className="mb-5">
                <label className="block text-[11px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider mb-2">
                  Search Fleet
                </label>
                <div className="relative flex items-center bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 rounded-2xl p-1 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20 transition-all">
                  <div className="p-2 rounded-xl text-blue-500 dark:text-blue-400 flex-shrink-0">
                    <HiSearch className="text-base" />
                  </div>
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="e.g. Mercedes, Tesla, VIP..."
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

              {/* 2. Vehicle Class Segmented Chips */}
              <div className="mb-5">
                <label className="block text-[11px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider mb-2">
                  {t.transportPage.vehicleClass}
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {vehicleTierList.map((tier) => {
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

              {/* 3. Vehicle Category Custom Dropdown Popover */}
              <div className="mb-5" ref={categoryContainerRef}>
                <label className="block text-[11px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider mb-2">
                  {t.transportPage.bodyCategory}
                </label>
                <div className="relative">
                  <div
                    id="transport-filter-category-btn"
                    onClick={() => setIsCategoryOpen(!isCategoryOpen)}
                    className="relative flex items-center justify-between w-full bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 hover:border-blue-500/50 rounded-2xl p-1.5 pr-3 text-left transition-all cursor-pointer group select-none"
                  >
                    <div className="flex items-center gap-2.5 min-w-0 pr-2 pointer-events-none">
                      <div className="p-2 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 group-hover:bg-blue-600 group-hover:text-white transition-colors flex-shrink-0">
                        <span className="text-base">{selectedCategoryObj?.icon || "🚗"}</span>
                      </div>
                      <span className="text-xs font-semibold text-gray-900 dark:text-white truncate">
                        {selectedCategoryObj?.label || t.transportPage.allCategories}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      {selectedCategory && (
                        <button
                          type="button"
                          id="transport-category-clear-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedCategory("");
                          }}
                          className="p-1 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors"
                          title="Clear category"
                          aria-label="Clear category"
                        >
                          <HiX className="text-xs" />
                        </button>
                      )}
                      <HiChevronDown className={`text-slate-400 text-xs transition-transform duration-200 pointer-events-none ${isCategoryOpen ? "rotate-180" : ""}`} />
                    </div>
                  </div>

                  {/* Category Dropdown Popover */}
                  {isCategoryOpen && (
                    <div
                      id="transport-category-dropdown"
                      className="absolute left-0 right-0 top-full mt-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-2 z-[60] animate-fade-in"
                    >
                      <div className="space-y-0.5">
                        {categoryList.map((cat) => {
                          const isSelected = selectedCategory === cat.value;
                          return (
                            <button
                              key={cat.value}
                              type="button"
                              onClick={() => {
                                setSelectedCategory(cat.value);
                                setIsCategoryOpen(false);
                              }}
                              className={`w-full text-left px-3 py-2 text-xs font-semibold rounded-xl transition-colors flex items-center justify-between gap-2 ${
                                isSelected
                                  ? "bg-blue-600 text-white font-bold shadow-sm"
                                  : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <span className="text-base">{cat.icon}</span>
                                <span>{cat.label}</span>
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

              {/* 4. Minimum Seats Segmented Buttons */}
              <div className="mb-5">
                <label className="block text-[11px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider mb-2">
                  Passenger Seats
                </label>
                <div className="flex items-center gap-1.5">
                  {seatOptions.map((opt) => {
                    const isSelected = selectedSeats === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setSelectedSeats(opt.value)}
                        className={`flex-1 py-2 rounded-xl text-xs font-semibold transition-all text-center ${
                          isSelected
                            ? "bg-blue-600 text-white font-bold shadow-md shadow-blue-500/25"
                            : "bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800/80 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 5. Daily Rental Budget Range Slider */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-[11px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider">
                    Max Daily Rate
                  </label>
                  <span className="text-xs font-black text-blue-600 dark:text-blue-400 bg-blue-500/10 px-2.5 py-0.5 rounded-full border border-blue-500/20">
                    ${priceRange}/day
                  </span>
                </div>
                <input
                  type="range"
                  min={40}
                  max={300}
                  step={10}
                  value={priceRange}
                  onChange={(e) => setPriceRange(Number(e.target.value))}
                  className="w-full accent-blue-600 h-2 bg-slate-200 dark:bg-slate-800 rounded-lg cursor-pointer transition-all"
                />
                <div className="flex items-center gap-1.5 mt-2.5">
                  {[75, 120, 180, 300].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setPriceRange(preset)}
                      className={`flex-1 py-1 text-[10px] font-bold rounded-lg border transition-all ${
                        priceRange === preset
                          ? "bg-blue-600/20 border-blue-500 text-blue-500 dark:text-blue-400 font-extrabold"
                          : "bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                      }`}
                    >
                      ${preset}
                    </button>
                  ))}
                </div>
              </div>

              {/* Card Footer: Matching Count & Reset All */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
                <div className="text-[11px] text-slate-500 font-medium">
                  <strong className="text-gray-900 dark:text-white font-bold">{filteredTransports.length}</strong> vehicles available
                </div>
                <button
                  type="button"
                  onClick={handleResetAll}
                  className="text-xs font-bold text-slate-500 hover:text-rose-500 flex items-center gap-1.5 transition-colors"
                  aria-label="Reset all filters"
                >
                  <HiRefresh className="text-sm" />
                  <span>Reset All</span>
                </button>
              </div>
            </div>
          </aside>

          {/* Vehicles Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {loading ? (
              Array.from({ length: 4 }).map((_, idx) => (
                <div
                  key={idx}
                  className="bg-slate-100 dark:bg-slate-900 rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 animate-pulse flex flex-col"
                >
                  <div className="h-[220px] w-full bg-slate-200 dark:bg-slate-800" />
                  <div className="p-6 space-y-4">
                    <div className="h-5 w-3/4 bg-slate-200 dark:bg-slate-800 rounded" />
                    <div className="h-4 w-full bg-slate-200 dark:bg-slate-800 rounded" />
                    <div className="grid grid-cols-3 gap-2">
                      <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded-xl" />
                      <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded-xl" />
                      <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded-xl" />
                    </div>
                    <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                      <div className="space-y-1">
                        <div className="h-2 w-16 bg-slate-200 dark:bg-slate-800 rounded" />
                        <div className="h-6 w-12 bg-slate-200 dark:bg-slate-800 rounded" />
                      </div>
                      <div className="h-10 w-24 bg-slate-200 dark:bg-slate-800 rounded-xl" />
                    </div>
                  </div>
                </div>
              ))
            ) : filteredTransports.length === 0 ? (
              <div className="col-span-full py-16 text-center bg-slate-50/50 dark:bg-slate-900/50 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800 p-8">
                <div className="w-16 h-16 bg-blue-500/10 text-blue-500 rounded-2xl flex items-center justify-center mx-auto mb-4 text-2xl">
                  <FaCar />
                </div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">No matching vehicles found</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto mb-4">
                  Try adjusting your filters, seating requirements, or budget to discover available vehicles.
                </p>
                <button
                  type="button"
                  onClick={handleResetAll}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-blue-500/20"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              filteredTransports.map((item, index) => {
                const transportId = typeof item.id === 'number' ? item.id : parseInt(String(item.id || item.No || index + 1)) || (index + 1);

                return (
                  <Link
                    key={index}
                    href={`/transport/${item.id || index}`}
                    className="group bg-slate-100 dark:bg-slate-900 rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 hover:border-blue-500/50 shadow-xl hover:shadow-2xl hover:shadow-blue-500/10 transition-all duration-500 hover:-translate-y-2 flex flex-col justify-between"
                  >
                    {/* Image Box */}
                    <div className="relative h-[220px] w-full overflow-hidden bg-white dark:bg-slate-950">
                      <img
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                        src={item.img}
                        alt={item.name}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent opacity-80"></div>

                      <div className="absolute top-4 left-4 flex items-center gap-1.5 flex-wrap">
                        <span className="bg-blue-600 text-white font-extrabold text-[10px] px-2.5 py-1 rounded-full uppercase tracking-wider shadow-md">
                          {item.category}
                        </span>
                        <span className="bg-purple-600/90 backdrop-blur-md text-white font-extrabold text-[10px] px-2.5 py-1 rounded-full uppercase tracking-wider shadow-md">
                          {item.type}
                        </span>
                      </div>

                      {/* Wishlist Button */}
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          requireAuth(() => {
                            toggleWishlist('transport', transportId, item);
                          });
                        }}
                        className={`absolute top-4 right-4 z-10 w-9 h-9 rounded-full flex items-center justify-center border transition-all duration-300 shadow-md ${
                          isInWishlist('transport', transportId)
                            ? 'bg-white dark:bg-slate-900 border-rose-400 dark:border-rose-500/60 shadow-lg shadow-rose-500/20 scale-105'
                            : 'bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border-slate-300/60 dark:border-slate-700/60 hover:scale-110 active:scale-95'
                        }`}
                        title={isInWishlist('transport', transportId) ? 'Remove from Wishlist' : 'Add to Wishlist'}
                      >
                        <Heart
                          size={16}
                          className={`transition-all duration-300 ${
                            isInWishlist('transport', transportId)
                              ? 'text-rose-500 fill-rose-500 scale-110'
                              : 'text-slate-600 dark:text-slate-300 hover:text-rose-400'
                          }`}
                        />
                      </button>

                      <span className="absolute bottom-4 left-4 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md text-slate-800 dark:text-slate-200 text-xs font-bold px-3 py-1 rounded-full border border-slate-300 dark:border-slate-700">
                        {item.size}
                      </span>
                    </div>

                    {/* Content Details */}
                    <div className="p-6 flex flex-col justify-between flex-1">
                      <div>
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white group-hover:text-blue-400 transition-colors mb-2">
                          {item.name}
                        </h3>
                        <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed mb-6 font-light">
                          {item.desc}
                        </p>

                        {/* Specification Pills */}
                        <div className="grid grid-cols-3 gap-2 mb-6">
                          <div className="flex items-center gap-2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-2.5 rounded-xl text-xs text-slate-700 dark:text-slate-300">
                            <FaUsers className="text-blue-500" />
                            <span>{item.seats} {t.transportPage.seats}</span>
                          </div>
                          <div className="flex items-center gap-2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-2.5 rounded-xl text-xs text-slate-700 dark:text-slate-300">
                            <FaCog className="text-blue-500" />
                            <span>{t.transportPage.transmission}</span>
                          </div>
                          <div className="flex items-center gap-2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-2.5 rounded-xl text-xs text-slate-700 dark:text-slate-300">
                            <FaShieldAlt className="text-blue-500" />
                            <span>{t.transportPage.insured}</span>
                          </div>
                        </div>
                      </div>

                      {/* Price & Rent CTA */}
                      <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                        <div>
                          <span className="block text-[10px] text-slate-500 font-semibold uppercase tracking-wider">
                            {t.transportPage.dailyRate}
                          </span>
                          <div className="flex items-baseline gap-1">
                            <span className="text-2xl font-black text-gray-900 dark:text-white">{item.pricePerDay}</span>
                            <span className="text-xs text-slate-500">{t.transportPage.perDay}</span>
                          </div>
                        </div>

                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleRentVehicle(item);
                          }}
                          className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-blue-600/30 hover:scale-105 active:scale-95 transition-all"
                        >
                          <span>{t.transportPage.rentVehicle}</span>
                          <FaArrowRight size={10} />
                        </button>
                      </div>
                    </div>
                  </Link>
                );
              })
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

export default Transport;
