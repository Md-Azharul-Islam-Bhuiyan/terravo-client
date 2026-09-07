'use client'

import React, { useState, useRef, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { 
  HiLocationMarker, 
  HiCalendar, 
  HiUserGroup, 
  HiSearch, 
  HiX, 
  HiSparkles,
  HiArrowRight,
  HiChevronDown,
  HiChevronLeft,
  HiChevronRight,
  HiCheck
} from "react-icons/hi";
import { FaGlobeAmericas, FaStar, FaShieldAlt } from "react-icons/fa";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { Api } from "@/lib/api/apiClient";

interface DestinationOption {
  name: string;
  country: string;
  icon: string;
  badge?: string;
}

const defaultDestinations: DestinationOption[] = [
  { name: "Maldives", country: "Tropical Island", icon: "🏝️", badge: "Popular" },
  { name: "Bali", country: "Indonesia", icon: "🌺", badge: "Trending" },
  { name: "Moraine Lake", country: "Canada", icon: "🏔️", badge: "Nature" },
  { name: "Lake Braies", country: "Italy", icon: "🛶", badge: "Scenic" },
  { name: "Halong Bay", country: "Vietnam", icon: "⛵", badge: "UNESCO" },
  { name: "Grand Canyon", country: "USA", icon: "🏞️", badge: "Adventure" },
  { name: "Santorini", country: "Greece", icon: "🏛️", badge: "Romantic" },
  { name: "Swiss Alps", country: "Switzerland", icon: "⛷️", badge: "Mountains" },
  { name: "Tokyo", country: "Japan", icon: "🗼", badge: "Culture" },
  { name: "French Polynesia", country: "South Pacific", icon: "🌴", badge: "Island" },
];

const guestOptions = [
  { value: "1", label: "1 Guest", desc: "Solo Explorer", icon: "👤" },
  { value: "2", label: "2 Guests", desc: "Couple / Pair", icon: "👥" },
  { value: "3", label: "3 Guests", desc: "Small Family", icon: "👨‍👩‍👦" },
  { value: "4", label: "4 Guests", desc: "Family & Friends", icon: "👨‍👩‍👧‍👦" },
  { value: "6", label: "6+ Guests", desc: "Large Tour Group", icon: "🚐" },
];

const monthNames = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

const weekDays = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

const Hero = () => {
  const { t } = useTranslation();
  const router = useRouter();

  // Search Fields State
  const [destination, setDestination] = useState("");
  const [destSearchQuery, setDestSearchQuery] = useState("");
  const [travelDate, setTravelDate] = useState("");
  const [guests, setGuests] = useState("2");

  // Dropdown Visibility States
  const [isDestOpen, setIsDestOpen] = useState(false);
  const [isDateOpen, setIsDateOpen] = useState(false);
  const [isGuestsOpen, setIsGuestsOpen] = useState(false);

  // Available Destinations
  const [destinationsList, setDestinationsList] = useState<DestinationOption[]>(defaultDestinations);

  // Calendar Navigation State
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();
  const [calendarYear, setCalendarYear] = useState(currentYear);
  const [calendarMonth, setCalendarMonth] = useState(currentMonth);

  // Element Refs
  const destContainerRef = useRef<HTMLDivElement>(null);
  const destSearchInputRef = useRef<HTMLInputElement>(null);
  const dateContainerRef = useRef<HTMLDivElement>(null);
  const guestsContainerRef = useRef<HTMLDivElement>(null);

  // Today ISO String
  const todayIso = useMemo(() => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }, []);

  // Sync calendar month/year if travelDate changes externally
  useEffect(() => {
    if (travelDate) {
      const [y, m] = travelDate.split("-").map(Number);
      if (!isNaN(y) && !isNaN(m)) {
        setCalendarYear(y);
        setCalendarMonth(m - 1);
      }
    }
  }, [travelDate]);

  // Load any additional destinations from API
  useEffect(() => {
    let isMounted = true;
    Api.getDestinations().then((res) => {
      if (!isMounted || !res || !Array.isArray(res) || res.length === 0) return;
      const existingNames = new Set(defaultDestinations.map(d => d.name.toLowerCase()));
      const extraDestinations: DestinationOption[] = res
        .filter((d: any) => d.title && !existingNames.has(d.title.toLowerCase()))
        .map((d: any) => ({
          name: d.title,
          country: d.country || "Global",
          icon: "📍",
          badge: d.rating ? `★ ${d.rating}` : undefined
        }));

      if (extraDestinations.length > 0) {
        setDestinationsList([...defaultDestinations, ...extraDestinations]);
      }
    }).catch(() => {});

    return () => {
      isMounted = false;
    };
  }, []);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (destContainerRef.current && !destContainerRef.current.contains(target)) {
        setIsDestOpen(false);
      }
      if (dateContainerRef.current && !dateContainerRef.current.contains(target)) {
        setIsDateOpen(false);
      }
      if (guestsContainerRef.current && !guestsContainerRef.current.contains(target)) {
        setIsGuestsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  // Filtered destinations based on user typing in dropdown search bar
  const filteredDestinations = useMemo(() => {
    const q = destSearchQuery.trim().toLowerCase();
    if (!q) return destinationsList;
    return destinationsList.filter(
      (d) => d.name.toLowerCase().includes(q) || d.country.toLowerCase().includes(q)
    );
  }, [destSearchQuery, destinationsList]);

  // Calendar Calculations
  const daysInMonth = useMemo(() => {
    return new Date(calendarYear, calendarMonth + 1, 0).getDate();
  }, [calendarYear, calendarMonth]);

  const firstDayOfWeek = useMemo(() => {
    return new Date(calendarYear, calendarMonth, 1).getDay();
  }, [calendarYear, calendarMonth]);

  const isCurrentMonthView = calendarYear === currentYear && calendarMonth === currentMonth;

  const handlePrevMonth = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isCurrentMonthView) return; // Prevent navigating before current month
    if (calendarMonth === 0) {
      setCalendarMonth(11);
      setCalendarYear((y) => y - 1);
    } else {
      setCalendarMonth((m) => m - 1);
    }
  };

  const handleNextMonth = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (calendarMonth === 11) {
      setCalendarMonth(0);
      setCalendarYear((y) => y + 1);
    } else {
      setCalendarMonth((m) => m + 1);
    }
  };

  const handleSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const query = new URLSearchParams();
    if (destination.trim()) query.append("destination", destination.trim());
    if (travelDate) query.append("date", travelDate);
    if (guests) query.append("guests", guests);

    const queryString = query.toString();
    router.push(`/packages${queryString ? `?${queryString}` : ""}`);
  };

  const handleQuickDestination = (destName: string) => {
    setDestination(destName);
    setIsDestOpen(false);
    const query = new URLSearchParams();
    query.append("destination", destName);
    if (travelDate) query.append("date", travelDate);
    if (guests) query.append("guests", guests);
    router.push(`/packages?${query.toString()}`);
  };

  const formatDisplayDate = (isoDate: string) => {
    if (!isoDate) return "";
    try {
      const [year, month, day] = isoDate.split("-").map(Number);
      const d = new Date(year, month - 1, day);
      return d.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch {
      return isoDate;
    }
  };

  return (
    <div className="relative z-20 w-full min-h-[90vh] flex items-center justify-center bg-white dark:bg-slate-950 pt-16 pb-28 lg:pt-20 lg:pb-36">
      {/* Background Image with Dark Gradient Layer */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <img
          className="w-full h-full object-cover object-center scale-105 animate-pulse-slow"
          src="https://images.pexels.com/photos/4555893/pexels-photo-4555893.jpeg?auto=compress&cs=tinysrgb&w=1920"
          alt="Hero Background"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-white dark:from-slate-950 via-white/70 dark:via-slate-950/70 to-white/40 dark:to-slate-950/40"></div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-900/20 via-transparent to-transparent"></div>
      </div>

      {/* Hero Content */}
      <div className="relative z-10 max-w-[1440px] mx-auto px-4 lg:px-8 text-center flex flex-col items-center">
        {/* Badge Tag */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/30 backdrop-blur-md mb-6 animate-fade-in">
          <FaGlobeAmericas className="text-blue-400 text-sm animate-spin-slow" />
          <span className="text-xs md:text-sm font-semibold text-blue-600 dark:text-blue-400 tracking-wide uppercase">
            {t.hero.badge}
          </span>
        </div>

        {/* Main Headline */}
        <h1 className="text-4xl sm:text-6xl md:text-7xl font-black text-gray-900 dark:text-white tracking-tight mb-6 max-w-4xl leading-[1.1]">
          {t.hero.headlinePart1}
          <span className="gradient-text">{t.hero.headlineHighlight}</span>
          {t.hero.headlinePart2}
        </h1>

        {/* Subtitle */}
        <p className="text-lg md:text-xl text-slate-700 dark:text-slate-300 max-w-2xl font-light leading-relaxed mb-10">
          {t.hero.subtitle}
        </p>

        {/* Quick Travel Search Card Component */}
        <div className="w-full max-w-5xl xl:max-w-6xl bg-white/95 dark:bg-slate-900/90 backdrop-blur-2xl border border-slate-200/90 dark:border-slate-800/90 p-3 sm:p-5 md:p-6 rounded-3xl shadow-2xl shadow-blue-950/10 mb-6 transition-all relative z-30">
          <form onSubmit={handleSearch} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
            
            {/* 1. Destination Card with Popover Search Bar (Span 4) */}
            <div 
              ref={destContainerRef}
              id="hero-destination-field"
              onClick={() => {
                const nextState = !isDestOpen;
                setIsDestOpen(nextState);
                setIsDateOpen(false);
                setIsGuestsOpen(false);
                if (nextState) {
                  setTimeout(() => destSearchInputRef.current?.focus(), 80);
                }
              }}
              className="col-span-1 sm:col-span-2 lg:col-span-4 relative flex items-center gap-2.5 bg-slate-50/90 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 p-3 sm:p-3.5 rounded-2xl hover:border-blue-500/50 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20 transition-all text-left group cursor-pointer"
            >
              <div className="p-2 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 group-hover:bg-blue-600 group-hover:text-white transition-colors flex-shrink-0">
                <HiLocationMarker className="text-lg" />
              </div>
              <div className="w-full min-w-0 pr-1">
                <span className="block text-[11px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider">
                  {t.hero.locationLabel}
                </span>
                <span className="block text-sm font-semibold text-gray-900 dark:text-white truncate">
                  {destination || (t.hero.locationPlaceholder || "Where to go?")}
                </span>
              </div>

              {destination ? (
                <button
                  type="button"
                  id="hero-dest-clear-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    setDestination("");
                    setDestSearchQuery("");
                  }}
                  className="p-1 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors flex-shrink-0"
                  title="Clear destination"
                  aria-label="Clear destination"
                >
                  <HiX className="text-sm" />
                </button>
              ) : (
                <HiChevronDown 
                  className={`text-slate-400 text-xs transition-transform duration-200 flex-shrink-0 ${isDestOpen ? "rotate-180" : ""}`} 
                />
              )}

              {/* Destination Dropdown Popover */}
              {isDestOpen && (
                <div 
                  id="hero-destination-dropdown"
                  onClick={(e) => e.stopPropagation()}
                  className="absolute left-0 right-0 top-full mt-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-3 z-[100] animate-fade-in"
                >
                  {/* Search Bar inside Destination Dropdown */}
                  <div className="relative flex items-center bg-slate-100 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700/80 rounded-xl px-3 py-2.5 mb-2 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20 transition-all">
                    <HiSearch className="text-slate-400 dark:text-slate-500 text-base mr-2 flex-shrink-0" />
                    <input
                      ref={destSearchInputRef}
                      id="hero-dest-dropdown-search-input"
                      type="text"
                      value={destSearchQuery}
                      onChange={(e) => setDestSearchQuery(e.target.value)}
                      placeholder="Search destination, country, or city..."
                      className="w-full bg-transparent text-xs font-semibold text-gray-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none"
                    />
                    {destSearchQuery && (
                      <button
                        type="button"
                        onClick={() => setDestSearchQuery("")}
                        className="p-0.5 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors"
                        title="Clear search"
                        aria-label="Clear search"
                      >
                        <HiX className="text-xs" />
                      </button>
                    )}
                  </div>

                  {/* Quick Custom Search Option if Typed */}
                  {destSearchQuery.trim() && (
                    <button
                      type="button"
                      id="hero-dest-custom-select-btn"
                      onClick={() => {
                        setDestination(destSearchQuery.trim());
                        setIsDestOpen(false);
                        setDestSearchQuery("");
                      }}
                      className="w-full text-left px-3 py-2 text-xs font-semibold rounded-xl transition-colors flex items-center justify-between gap-2 text-blue-600 dark:text-blue-400 bg-blue-50/80 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-900/60 border border-blue-200 dark:border-blue-800/60 mb-2"
                    >
                      <div className="flex items-center gap-2 truncate">
                        <HiLocationMarker className="text-sm flex-shrink-0 text-blue-500" />
                        <span className="truncate">Select <strong className="text-gray-900 dark:text-white font-bold">"{destSearchQuery.trim()}"</strong></span>
                      </div>
                      <HiArrowRight className="text-xs flex-shrink-0" />
                    </button>
                  )}

                  {/* Header */}
                  <div className="px-2 py-1 flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                    <span>{destSearchQuery ? "Search Results" : "Popular Destinations"}</span>
                    <span className="text-[10px] text-slate-400 font-normal">
                      {filteredDestinations.length} available
                    </span>
                  </div>

                  {/* Destination List */}
                  <div className="space-y-0.5 max-h-56 overflow-y-auto pr-1">
                    {filteredDestinations.length > 0 ? (
                      filteredDestinations.map((dest) => {
                        const isSelected = destination.toLowerCase() === dest.name.toLowerCase();
                        return (
                          <button
                            key={dest.name}
                            type="button"
                            onClick={() => {
                              setDestination(dest.name);
                              setIsDestOpen(false);
                              setDestSearchQuery("");
                            }}
                            className={`w-full text-left px-3 py-2 text-xs font-semibold rounded-xl transition-colors flex items-center justify-between gap-2 ${
                              isSelected
                                ? "bg-blue-600 text-white font-bold shadow-sm"
                                : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                            }`}
                          >
                            <div className="flex items-center gap-2.5">
                              <span className="text-base">{dest.icon}</span>
                              <div>
                                <div className="font-bold">{dest.name}</div>
                                <div className={`text-[10px] ${isSelected ? "text-blue-100" : "text-slate-400 dark:text-slate-400"}`}>
                                  {dest.country}
                                </div>
                              </div>
                            </div>
                            {isSelected ? (
                              <HiCheck className="text-sm flex-shrink-0" />
                            ) : (
                              dest.badge && (
                                <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-medium">
                                  {dest.badge}
                                </span>
                              )
                            )}
                          </button>
                        );
                      })
                    ) : (
                      <div className="text-center py-6 text-slate-400 text-xs">
                        <p className="font-semibold text-slate-600 dark:text-slate-300 mb-1">No matching destinations</p>
                        <p className="text-[11px]">Click above to search for "{destSearchQuery}" directly</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* 2. Travel Date Card with Beautiful Calendar (Span 3) */}
            <div 
              ref={dateContainerRef}
              id="hero-date-field"
              onClick={() => {
                setIsDateOpen(!isDateOpen);
                setIsDestOpen(false);
                setIsGuestsOpen(false);
              }}
              className="col-span-1 sm:col-span-1 lg:col-span-3 relative flex items-center gap-2.5 bg-slate-50/90 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 p-3 sm:p-3.5 rounded-2xl hover:border-blue-500/50 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20 transition-all text-left group cursor-pointer"
            >
              <div className="p-2 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 group-hover:bg-blue-600 group-hover:text-white transition-colors flex-shrink-0">
                <HiCalendar className="text-lg" />
              </div>
              <div className="w-full min-w-0 pr-1">
                <span className="block text-[11px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider">
                  {t.hero.dateLabel}
                </span>
                <span className="block text-sm font-semibold text-gray-900 dark:text-white whitespace-nowrap">
                  {travelDate ? formatDisplayDate(travelDate) : "Select Date"}
                </span>
              </div>

              {travelDate ? (
                <button
                  type="button"
                  id="hero-date-clear-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    setTravelDate("");
                  }}
                  className="p-1 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors flex-shrink-0"
                  title="Clear date"
                  aria-label="Clear date"
                >
                  <HiX className="text-sm" />
                </button>
              ) : (
                <HiChevronDown className={`text-slate-400 text-xs transition-transform duration-200 flex-shrink-0 ${isDateOpen ? "rotate-180" : ""}`} />
              )}

              {/* Beautiful Calendar Dropdown */}
              {isDateOpen && (
                <div 
                  id="hero-calendar-dropdown"
                  onClick={(e) => e.stopPropagation()}
                  className="absolute left-1/2 -translate-x-1/2 sm:translate-x-0 sm:left-auto sm:right-0 top-full mt-2.5 w-[min(320px,calc(100vw-24px))] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-3.5 z-[100] animate-fade-in"
                >
                  {/* Calendar Month/Year Header */}
                  <div className="flex items-center justify-between mb-2.5 pb-2 border-b border-slate-200 dark:border-slate-800">
                    <button
                      type="button"
                      id="hero-cal-prev-month-btn"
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
                      id="hero-cal-next-month-btn"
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
                    {/* Empty placeholder cells for month offset */}
                    {Array.from({ length: firstDayOfWeek }).map((_, i) => (
                      <div key={`empty-${i}`} className="h-7 w-7" />
                    ))}

                    {/* Active Month Days */}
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
                      id="hero-cal-today-btn"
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
                      id="hero-cal-tomorrow-btn"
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
                        id="hero-cal-clear-btn"
                        onClick={() => setTravelDate("")}
                        className="px-2.5 py-1 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 font-semibold transition-colors"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* 3. Guests Selection (Span 3) */}
            <div 
              ref={guestsContainerRef}
              id="hero-guests-field"
              onClick={() => {
                setIsGuestsOpen(!isGuestsOpen);
                setIsDestOpen(false);
                setIsDateOpen(false);
              }}
              className="col-span-1 sm:col-span-1 lg:col-span-3 relative flex items-center gap-2.5 bg-slate-50/90 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 p-3 sm:p-3.5 rounded-2xl hover:border-blue-500/50 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20 transition-all text-left group cursor-pointer"
            >
              <div className="p-2 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 group-hover:bg-blue-600 group-hover:text-white transition-colors flex-shrink-0">
                <HiUserGroup className="text-lg" />
              </div>
              <div className="w-full min-w-0 pr-1">
                <span className="block text-[11px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider">
                  {t.hero.guestsLabel}
                </span>
                <span className="block text-sm font-semibold text-gray-900 dark:text-white whitespace-nowrap">
                  {guestOptions.find((g) => g.value === guests)?.label || `${guests} Guests`}
                </span>
              </div>
              <HiChevronDown className={`text-slate-400 text-xs transition-transform duration-200 flex-shrink-0 ${isGuestsOpen ? "rotate-180" : ""}`} />

              {/* Guests Dropdown Menu */}
              {isGuestsOpen && (
                <div 
                  id="hero-guests-dropdown"
                  onClick={(e) => e.stopPropagation()}
                  className="absolute right-0 left-0 sm:left-auto sm:w-64 top-full mt-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-2 z-[100] animate-fade-in"
                >
                  <div className="px-3 py-2 border-b border-slate-200 dark:border-slate-800 mb-1">
                    <span className="block text-xs font-bold text-gray-900 dark:text-white">Select Guests</span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400">Party size for rooms & tour</span>
                  </div>
                  <div className="space-y-0.5">
                    {guestOptions.map((opt) => {
                      const isSelected = guests === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => {
                            setGuests(opt.value);
                            setIsGuestsOpen(false);
                          }}
                          className={`w-full text-left px-3 py-2 text-xs font-semibold rounded-xl transition-colors flex items-center justify-between gap-2 ${
                            isSelected
                              ? "bg-blue-600 text-white font-bold"
                              : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <span className="text-base">{opt.icon}</span>
                            <div>
                              <div className="font-bold">{opt.label}</div>
                              <div className={`text-[10px] ${isSelected ? "text-blue-100" : "text-slate-400 dark:text-slate-400"}`}>
                                {opt.desc}
                              </div>
                            </div>
                          </div>
                          {isSelected && <HiCheck className="text-sm flex-shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* 4. Search CTA Button (Span 2) */}
            <div className="col-span-1 sm:col-span-2 lg:col-span-2">
              <button
                type="submit"
                id="hero-search-submit-btn"
                className="w-full min-h-[52px] flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-500 hover:via-indigo-500 hover:to-blue-600 text-white font-bold rounded-2xl px-4 py-3.5 shadow-xl shadow-blue-600/30 hover:shadow-blue-600/50 hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 group"
              >
                <HiSearch className="text-lg flex-shrink-0 group-hover:scale-110 transition-transform duration-300" />
                <span className="font-extrabold tracking-wide text-sm whitespace-nowrap">
                  {t.hero.searchBtn || "Search"}
                </span>
              </button>
            </div>
          </form>
        </div>

        {/* Quick Trending Destinations Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-10 text-xs animate-fade-in relative z-10">
          <span className="text-slate-600 dark:text-slate-400 font-semibold flex items-center gap-1">
            <HiSparkles className="text-amber-500 text-sm" /> Trending:
          </span>
          {["Maldives", "Canada", "Italy", "Vietnam", "USA"].map((dest) => (
            <button
              key={dest}
              type="button"
              onClick={() => handleQuickDestination(dest)}
              className="px-3 py-1 rounded-full bg-white/70 dark:bg-slate-900/70 hover:bg-blue-600 hover:text-white dark:hover:bg-blue-600 text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-slate-800 shadow-sm backdrop-blur-md transition-all font-medium text-xs hover:scale-105 active:scale-95"
            >
              {dest}
            </button>
          ))}
        </div>

        {/* Highlights / Stats Ribbon */}
        <div className="flex flex-wrap justify-center items-center gap-8 md:gap-16 text-slate-700 dark:text-slate-300 text-sm">
          <div className="flex items-center gap-2">
            <FaStar className="text-amber-400 text-base" />
            <span className="font-semibold text-gray-900 dark:text-white">{t.hero.rating}</span>
            <span className="text-slate-500">{t.hero.reviews}</span>
          </div>
          <div className="hidden sm:block text-slate-700">•</div>
          <div className="flex items-center gap-2">
            <FaShieldAlt className="text-emerald-400 text-base" />
            <span className="font-semibold text-gray-900 dark:text-white">{t.hero.guaranteed}</span>
            <span className="text-slate-500">{t.hero.protection}</span>
          </div>
          <div className="hidden sm:block text-slate-700">•</div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-ping"></span>
            <span className="font-semibold text-gray-900 dark:text-white">{t.hero.destinations}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hero;
