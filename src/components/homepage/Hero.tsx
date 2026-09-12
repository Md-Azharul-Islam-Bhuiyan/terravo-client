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
  HiCheck,
  HiSwitchHorizontal
} from "react-icons/hi";
import { 
  FaGlobeAmericas, 
  FaStar, 
  FaShieldAlt, 
  FaPlane, 
  FaTrain, 
  FaBus, 
  FaCar, 
  FaShip, 
  FaSuitcaseRolling,
  FaSnowflake,
  FaBed
} from "react-icons/fa";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { Api } from "@/lib/api/apiClient";
import SmartTransportAdvisorModal from "@/components/transport/SmartTransportAdvisorModal";

interface DestinationOption {
  name: string;
  country: string;
  icon: string;
  badge?: string;
}

const defaultDestinations: DestinationOption[] = [
  { name: "Maldives", country: "Tropical Island", icon: "🏝️", badge: "Popular" },
  { name: "Bali", country: "Indonesia", icon: "🌺", badge: "Trending" },
  { name: "Swiss Alps", country: "Switzerland", icon: "⛷️", badge: "Mountains" },
  { name: "Santorini", country: "Greece", icon: "🏛️", badge: "Romantic" },
  { name: "Tokyo", country: "Japan", icon: "🗼", badge: "Culture" },
  { name: "London", country: "United Kingdom", icon: "🎡", badge: "City" },
  { name: "Paris", country: "France", icon: "🥐", badge: "Romantic" },
  { name: "New York", country: "USA", icon: "🗽", badge: "Metropolis" },
  { name: "Dubai", country: "UAE", icon: "🏙️", badge: "Luxury" },
  { name: "Bangkok", country: "Thailand", icon: "🛕", badge: "Adventure" },
];

const quickAirports = [
  { code: "JFK", city: "New York", name: "John F. Kennedy Intl", country: "USA" },
  { code: "LHR", city: "London", name: "Heathrow Airport", country: "UK" },
  { code: "HND", city: "Tokyo", name: "Haneda Airport", country: "Japan" },
  { code: "DXB", city: "Dubai", name: "Dubai Intl Airport", country: "UAE" },
  { code: "CDG", city: "Paris", name: "Charles de Gaulle", country: "France" },
  { code: "SIN", city: "Singapore", name: "Changi Airport", country: "Singapore" },
];

const guestOptions = [
  { value: "1", label: "1 Traveler", desc: "Solo Explorer", icon: "👤" },
  { value: "2", label: "2 Travelers", desc: "Couple / Pair", icon: "👥" },
  { value: "3", label: "3 Travelers", desc: "Small Family", icon: "👨‍👩‍👦" },
  { value: "4", label: "4 Travelers", desc: "Family & Friends", icon: "👨‍👩‍👧‍👦" },
  { value: "6", label: "6+ Group", desc: "Tour / VIP Group", icon: "🚐" },
];

const monthNames = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

const weekDays = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

// High-resolution cinematic background images
const heroBackgrounds = [
  {
    url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=compress&cs=tinysrgb&w=1920",
    title: "Tropical Island Expeditions",
    location: "Maldives, South Asia"
  },
  {
    url: "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=compress&cs=tinysrgb&w=1920",
    title: "Scenic Alpine Glacier Rail",
    location: "Swiss Alps, Europe"
  },
  {
    url: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=compress&cs=tinysrgb&w=1920",
    title: "Mediterranean Luxury Ferries",
    location: "Santorini & Mykonos, Greece"
  },
  {
    url: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=compress&cs=tinysrgb&w=1920",
    title: "Executive Overland Roadtrips",
    location: "Pacific Coast Highway, USA"
  }
];

export const Hero = () => {
  const { t } = useTranslation();
  const router = useRouter();

  // Active Transport Mode Tab: 'Flight' | 'Train' | 'Bus' | 'Car' | 'Boat' | 'Package'
  const [activeTab, setActiveTab] = useState<string>("Flight");

  // Advisor Modal State
  const [isAdvisorOpen, setIsAdvisorOpen] = useState(false);

  // Background Carousel State
  const [bgIndex, setBgIndex] = useState(0);

  // Auto-cycle hero background every 8 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setBgIndex((prev) => (prev + 1) % heroBackgrounds.length);
    }, 8000);
    return () => clearInterval(timer);
  }, []);

  // Mode Specific Form States
  // Common
  const [origin, setOrigin] = useState("New York (JFK)");
  const [destination, setDestination] = useState("London (LHR)");
  const [travelDate, setTravelDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [passengers, setPassengers] = useState("1");

  // Flight Specific
  const [flightTripType, setFlightTripType] = useState<"round" | "oneway">("round");
  const [flightCabinClass, setFlightCabinClass] = useState("Business Flight");

  // Train Specific
  const [trainCoachClass, setTrainCoachClass] = useState("AC Chair Coach");

  // Bus Specific
  const [busClass, setBusClass] = useState("AC Luxury Sleeper");

  // Car Specific
  const [carClass, setCarClass] = useState("Business Executive");
  const [chauffeurIncluded, setChauffeurIncluded] = useState(true);

  // Boat Specific
  const [boatSize, setBoatSize] = useState("Medium");

  // Dropdown States
  const [isOriginOpen, setIsOriginOpen] = useState(false);
  const [isDestOpen, setIsDestOpen] = useState(false);
  const [isDateOpen, setIsDateOpen] = useState(false);
  const [isReturnDateOpen, setIsReturnDateOpen] = useState(false);
  const [isGuestsOpen, setIsGuestsOpen] = useState(false);
  const [isClassOpen, setIsClassOpen] = useState(false);

  // Search input inside dropdown
  const [destSearchQuery, setDestSearchQuery] = useState("");
  const [originSearchQuery, setOriginSearchQuery] = useState("");

  // Refs for outside click
  const originRef = useRef<HTMLDivElement>(null);
  const destRef = useRef<HTMLDivElement>(null);
  const dateRef = useRef<HTMLDivElement>(null);
  const returnDateRef = useRef<HTMLDivElement>(null);
  const guestsRef = useRef<HTMLDivElement>(null);
  const classRef = useRef<HTMLDivElement>(null);

  // Calendar State
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();
  const [calendarYear, setCalendarYear] = useState(currentYear);
  const [calendarMonth, setCalendarMonth] = useState(currentMonth);

  const todayIso = useMemo(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }, []);

  // Sync mode defaults when switching tabs
  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    switch (tab) {
      case "Flight":
        setOrigin("New York (JFK)");
        setDestination("London (LHR)");
        break;
      case "Train":
        setOrigin("Zermatt Station");
        setDestination("St. Moritz");
        break;
      case "Bus":
        setOrigin("Bangkok Terminal");
        setDestination("Chiang Mai");
        break;
      case "Car":
        setOrigin("Munich Airport");
        setDestination("Bavarian Castles");
        break;
      case "Boat":
        setOrigin("Athens (Piraeus Port)");
        setDestination("Santorini Island");
        break;
      case "Package":
        setOrigin("");
        setDestination("Maldives");
        break;
    }
  };

  // Close dropdowns on outside click
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (originRef.current && !originRef.current.contains(target)) setIsOriginOpen(false);
      if (destRef.current && !destRef.current.contains(target)) setIsDestOpen(false);
      if (dateRef.current && !dateRef.current.contains(target)) setIsDateOpen(false);
      if (returnDateRef.current && !returnDateRef.current.contains(target)) setIsReturnDateOpen(false);
      if (guestsRef.current && !guestsRef.current.contains(target)) setIsGuestsOpen(false);
      if (classRef.current && !classRef.current.contains(target)) setIsClassOpen(false);
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  // Swap origin and destination
  const handleSwap = (e: React.MouseEvent) => {
    e.stopPropagation();
    const temp = origin;
    setOrigin(destination);
    setDestination(temp);
  };

  // Calendar calculations
  const daysInMonth = useMemo(() => {
    return new Date(calendarYear, calendarMonth + 1, 0).getDate();
  }, [calendarYear, calendarMonth]);

  const firstDayOfWeek = useMemo(() => {
    return new Date(calendarYear, calendarMonth, 1).getDay();
  }, [calendarYear, calendarMonth]);

  const handlePrevMonth = (e: React.MouseEvent) => {
    e.stopPropagation();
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

  // Handle Search Submission
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (activeTab === "Package") {
      const query = new URLSearchParams();
      if (destination) query.append("destination", destination);
      if (travelDate) query.append("date", travelDate);
      if (passengers) query.append("guests", passengers);
      router.push(`/packages?${query.toString()}`);
      return;
    }

    // Transport category search
    const query = new URLSearchParams();
    query.append("category", activeTab);

    if (activeTab === "Flight") {
      if (flightCabinClass) query.append("subCategory", flightCabinClass);
    } else if (activeTab === "Train") {
      if (trainCoachClass) query.append("coachType", trainCoachClass);
    } else if (activeTab === "Bus") {
      if (busClass) query.append("subCategory", busClass);
    } else if (activeTab === "Car") {
      if (carClass) query.append("subCategory", carClass);
    } else if (activeTab === "Boat") {
      if (boatSize) query.append("boatSize", boatSize);
    }

    if (origin) query.append("origin", origin);
    if (destination) query.append("destination", destination);
    if (passengers) query.append("seats", passengers);

    router.push(`/transport?${query.toString()}`);
  };

  // Transport category details metadata
  const currentModeDetails = useMemo(() => {
    switch (activeTab) {
      case "Flight":
        return {
          title: "Air Mobility & Charters",
          speed: "⚡ 900+ km/h",
          perk: "Direct non-stop routes, baggage included & fast terminal check-in",
          subCategories: [
            { label: "Economy Flight", icon: "💺" },
            { label: "Business Flight", icon: "🥂" },
            { label: "Private Jet", icon: "👑" },
          ],
          activeSub: flightCabinClass,
          setSub: setFlightCabinClass,
        };
      case "Train":
        return {
          title: "High-Speed Rail & Scenic Expeditions",
          speed: "⚡ 160-250 km/h",
          perk: "Zero airport security queues, panoramic windows & onboard dining cars",
          subCategories: [
            { label: "AC Chair Coach", icon: "❄️" },
            { label: "Cabin Sleeper", icon: "🛏️" },
            { label: "Non-AC Chair Coach", icon: "🍃" },
          ],
          activeSub: trainCoachClass,
          setSub: setTrainCoachClass,
        };
      case "Bus":
        return {
          title: "Intercity Highway Luxury Coaches",
          speed: "⚡ 90-100 km/h",
          perk: "Individual sleeping pods, direct downtown arrival & night travel",
          subCategories: [
            { label: "AC Luxury Sleeper", icon: "🛌" },
            { label: "AC Semi-Sleeper", icon: "💺" },
            { label: "Non-AC Express", icon: "🚌" },
          ],
          activeSub: busClass,
          setSub: setBusClass,
        };
      case "Car":
        return {
          title: "Private Sedans, Executive & 4x4 SUVs",
          speed: "⚡ 150-250 km/h",
          perk: "Unlimited mileage, doorstep handover & optional professional chauffeur",
          subCategories: [
            { label: "Economy Sedan", icon: "⚡" },
            { label: "Business Executive", icon: "💼" },
            { label: "First Class SUV", icon: "🚙" },
            { label: "Microbus", icon: "🚐" },
          ],
          activeSub: carClass,
          setSub: setCarClass,
        };
      case "Boat":
        return {
          title: "Maritime Island Hoppers, Ferries & Yachts",
          speed: "⚡ 25-45 knots",
          perk: "Coastal ocean breezes, open sun decks & private sunset anchorages",
          subCategories: [
            { label: "Small", subName: "Speedboat", icon: "🚤" },
            { label: "Medium", subName: "Catamaran Ferry", icon: "⛴️" },
            { label: "Large", subName: "Luxury Yacht", icon: "🛥️" },
          ],
          activeSub: boatSize,
          setSub: setBoatSize,
        };
      default:
        return {
          title: "Curated Global Vacation Packages",
          speed: "⭐ 5-Star Stays",
          perk: "Handpicked boutique resorts, guided expeditions & flexible cancellations",
          subCategories: [
            { label: "Popular Island", icon: "🏝️" },
            { label: "Alpine Mountain", icon: "🏔️" },
            { label: "Cultural Heritage", icon: "🏛️" },
          ],
          activeSub: "",
          setSub: () => {},
        };
    }
  }, [activeTab, flightCabinClass, trainCoachClass, busClass, carClass, boatSize]);

  return (
    <div className="relative z-20 w-full min-h-[94vh] flex items-center justify-center bg-slate-950 pt-16 pb-24 lg:pt-20 lg:pb-32 overflow-hidden">
      
      {/* 1. Dynamic Multi-Scene Background Carousel */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        {heroBackgrounds.map((bg, idx) => (
          <div
            key={bg.url}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              idx === bgIndex ? "opacity-100 scale-105" : "opacity-0 scale-100"
            } transform transition-transform duration-[8000ms]`}
          >
            <img
              src={bg.url}
              alt={bg.title}
              className="w-full h-full object-cover object-center"
            />
          </div>
        ))}

        {/* Ambient Dark & Radiant Light Gradient Filter */}
        {/* Deep bottom fade ensures smooth transition into body in both light & dark mode */}
        <div className="absolute inset-0 bg-gradient-to-t from-white dark:from-slate-950 via-slate-950/60 to-slate-950/70"></div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-600/25 via-indigo-900/20 to-transparent"></div>
      </div>

      {/* Hero Central Wrapper */}
      <div className="relative z-10 max-w-[1440px] mx-auto px-4 lg:px-8 text-center flex flex-col items-center w-full">
        
        {/* Floating Top Tag */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 dark:bg-slate-900/60 border border-white/20 dark:border-blue-500/30 backdrop-blur-xl mb-6 shadow-lg shadow-black/20 animate-fade-in">
          <FaGlobeAmericas className="text-blue-400 text-sm animate-spin-slow" />
          <span className="text-xs md:text-sm font-extrabold text-white tracking-wide uppercase drop-shadow-sm">
            {t.hero.badge || "Sustainable & Sovereign World Travel"}
          </span>
          <span className="hidden sm:inline-block w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
        </div>

        {/* Main Headline */}
        <h1 className="text-4xl sm:text-6xl md:text-7xl font-black text-white tracking-tight mb-4 max-w-5xl leading-[1.08] drop-shadow-md">
          Journey Beyond With{" "}
          <span className="bg-gradient-to-r from-blue-400 via-indigo-300 to-cyan-300 bg-clip-text text-transparent">
            Unrivaled Elegance
          </span>
        </h1>

        {/* Subtitle */}
        <p className="text-base sm:text-lg md:text-xl text-slate-200 dark:text-slate-300 max-w-3xl font-light leading-relaxed mb-8 drop-shadow-sm">
          Seamless multi-modal journeys across flights, scenic railways, luxury coaches, chauffeur sedans, and island yachts.
        </p>

        {/* 2. Interactive Main Booking & Search Hub */}
        <div className="w-full max-w-5xl xl:max-w-6xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-3xl border border-white/70 dark:border-slate-800 p-4 sm:p-6 rounded-[32px] shadow-[0_25px_60px_rgba(0,0,0,0.18)] dark:shadow-[0_25px_60px_rgba(0,0,0,0.5)] mb-6 transition-all relative z-30 text-left">
          
          {/* A. Transport Category Selector Tabs */}
          <div className="flex items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-4 mb-4 overflow-x-auto no-scrollbar">
            <div className="flex items-center gap-1.5 sm:gap-2">
              {[
                { id: "Flight", label: "Flights", icon: <FaPlane /> },
                { id: "Train", label: "Trains", icon: <FaTrain /> },
                { id: "Bus", label: "Buses", icon: <FaBus /> },
                { id: "Car", label: "Car Rentals", icon: <FaCar /> },
                { id: "Boat", label: "Boats & Ferries", icon: <FaShip /> },
                { id: "Package", label: "All Packages", icon: <FaSuitcaseRolling /> },
              ].map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleTabChange(tab.id)}
                    className={`flex items-center gap-2 px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-2xl font-bold text-xs sm:text-sm transition-all whitespace-nowrap active:scale-95 ${
                      isActive
                        ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/25 scale-[1.02]"
                        : "text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
                    }`}
                  >
                    <span className="text-sm sm:text-base">{tab.icon}</span>
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Smart Advisor Trigger Button */}
            <button
              type="button"
              onClick={() => setIsAdvisorOpen(true)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-amber-500/10 dark:bg-amber-500/20 border border-amber-500/30 text-amber-700 dark:text-amber-300 hover:bg-amber-500 hover:text-white dark:hover:bg-amber-500 font-extrabold text-xs whitespace-nowrap transition-all shadow-sm group active:scale-95"
            >
              <HiSparkles className="text-amber-500 group-hover:text-white group-hover:rotate-12 transition-transform" />
              <span className="hidden md:inline">Find My Best Transport</span>
              <span className="md:hidden">Smart Advisor</span>
            </button>
          </div>

          {/* B. Mode Feature Spotlight & Subcategory Pills */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800/80 px-4 py-2.5 rounded-2xl mb-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="px-2.5 py-0.5 rounded-lg bg-blue-600 text-white text-[11px] font-black uppercase tracking-wider">
                {currentModeDetails.speed}
              </span>
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {currentModeDetails.perk}
              </span>
            </div>

            {/* Sub-category selection pills */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mr-1">Tiers:</span>
              {currentModeDetails.subCategories.map((sub: any) => {
                const isCurrent = currentModeDetails.activeSub === (sub.subName || sub.label);
                return (
                  <button
                    key={sub.label}
                    type="button"
                    onClick={() => currentModeDetails.setSub(sub.subName || sub.label)}
                    className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                      isCurrent
                        ? "bg-blue-600 text-white shadow-sm"
                        : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-blue-400"
                    }`}
                  >
                    <span>{sub.icon}</span>
                    <span>{sub.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* C. Dynamic Search Form */}
          <form onSubmit={handleSearchSubmit}>
            
            {/* 1. FLIGHT FORM */}
            {activeTab === "Flight" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
                {/* Origin */}
                <div 
                  ref={originRef}
                  onClick={() => setIsOriginOpen(!isOriginOpen)}
                  className="col-span-1 sm:col-span-1 lg:col-span-3 relative flex items-center gap-2.5 bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 p-3 rounded-2xl hover:border-blue-500/50 cursor-pointer"
                >
                  <div className="p-2 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
                    <FaPlane className="text-sm" />
                  </div>
                  <div className="w-full min-w-0">
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">From (Airport)</span>
                    <span className="block text-xs font-bold text-gray-900 dark:text-white truncate">{origin}</span>
                  </div>

                  {isOriginOpen && (
                    <div onClick={(e) => e.stopPropagation()} className="absolute left-0 top-full mt-2 w-72 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-2.5 z-[100] animate-fade-in">
                      <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 px-2">Popular Airport Hubs</div>
                      <div className="space-y-1">
                        {quickAirports.map((ap) => (
                          <button
                            key={ap.code}
                            type="button"
                            onClick={() => {
                              setOrigin(`${ap.city} (${ap.code})`);
                              setIsOriginOpen(false);
                            }}
                            className="w-full text-left px-2.5 py-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between text-xs font-semibold"
                          >
                            <span>{ap.city} ({ap.code})</span>
                            <span className="text-[10px] text-slate-400">{ap.country}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Swap button */}
                <button
                  type="button"
                  onClick={handleSwap}
                  title="Swap Origin and Destination"
                  className="hidden lg:flex w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-blue-600 hover:text-white text-slate-500 items-center justify-center -mx-2 z-10 shadow transition-colors active:scale-90"
                >
                  <HiSwitchHorizontal className="text-base" />
                </button>

                {/* Destination */}
                <div 
                  ref={destRef}
                  onClick={() => setIsDestOpen(!isDestOpen)}
                  className="col-span-1 sm:col-span-1 lg:col-span-3 relative flex items-center gap-2.5 bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 p-3 rounded-2xl hover:border-blue-500/50 cursor-pointer"
                >
                  <div className="p-2 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
                    <HiLocationMarker className="text-base" />
                  </div>
                  <div className="w-full min-w-0">
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">To (Destination)</span>
                    <span className="block text-xs font-bold text-gray-900 dark:text-white truncate">{destination}</span>
                  </div>

                  {isDestOpen && (
                    <div onClick={(e) => e.stopPropagation()} className="absolute left-0 top-full mt-2 w-72 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-2.5 z-[100] animate-fade-in">
                      <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 px-2">Popular Global Destinations</div>
                      <div className="space-y-1 max-h-56 overflow-y-auto">
                        {defaultDestinations.map((d) => (
                          <button
                            key={d.name}
                            type="button"
                            onClick={() => {
                              setDestination(`${d.name} (${d.country})`);
                              setIsDestOpen(false);
                            }}
                            className="w-full text-left px-2.5 py-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between text-xs font-semibold"
                          >
                            <span className="flex items-center gap-2">
                              <span>{d.icon}</span>
                              <span>{d.name}</span>
                            </span>
                            <span className="text-[10px] text-slate-400">{d.country}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Date */}
                <div 
                  ref={dateRef}
                  onClick={() => setIsDateOpen(!isDateOpen)}
                  className="col-span-1 sm:col-span-1 lg:col-span-2 relative flex items-center gap-2.5 bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 p-3 rounded-2xl hover:border-blue-500/50 cursor-pointer"
                >
                  <div className="p-2 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
                    <HiCalendar className="text-base" />
                  </div>
                  <div className="w-full min-w-0">
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Departure Date</span>
                    <span className="block text-xs font-bold text-gray-900 dark:text-white truncate">{travelDate || "Pick Date"}</span>
                  </div>

                  {isDateOpen && (
                    <div onClick={(e) => e.stopPropagation()} className="absolute left-0 top-full mt-2 w-64 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-3 z-[100] animate-fade-in">
                      <div className="flex items-center justify-between mb-2 pb-1 border-b border-slate-100 dark:border-slate-800 text-xs font-bold">
                        <button type="button" onClick={handlePrevMonth} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded">
                          <HiChevronLeft />
                        </button>
                        <span>{monthNames[calendarMonth]} {calendarYear}</span>
                        <button type="button" onClick={handleNextMonth} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded">
                          <HiChevronRight />
                        </button>
                      </div>
                      <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-slate-400 mb-1">
                        {weekDays.map(w => <div key={w}>{w}</div>)}
                      </div>
                      <div className="grid grid-cols-7 gap-1 text-center">
                        {Array.from({ length: firstDayOfWeek }).map((_, i) => <div key={i} />)}
                        {Array.from({ length: daysInMonth }).map((_, i) => {
                          const day = i + 1;
                          const iso = `${calendarYear}-${String(calendarMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
                          const isSel = travelDate === iso;
                          return (
                            <button
                              key={day}
                              type="button"
                              onClick={() => {
                                setTravelDate(iso);
                                setIsDateOpen(false);
                              }}
                              className={`h-6 w-6 text-[11px] font-bold rounded-lg flex items-center justify-center ${
                                isSel ? "bg-blue-600 text-white" : "hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
                              }`}
                            >
                              {day}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Class & Passengers */}
                <div 
                  ref={guestsRef}
                  onClick={() => setIsGuestsOpen(!isGuestsOpen)}
                  className="col-span-1 sm:col-span-1 lg:col-span-2 relative flex items-center gap-2.5 bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 p-3 rounded-2xl hover:border-blue-500/50 cursor-pointer"
                >
                  <div className="p-2 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
                    <HiUserGroup className="text-base" />
                  </div>
                  <div className="w-full min-w-0">
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Seats &amp; Class</span>
                    <span className="block text-xs font-bold text-gray-900 dark:text-white truncate">
                      {passengers} Pax • {flightCabinClass.split(" ")[0]}
                    </span>
                  </div>

                  {isGuestsOpen && (
                    <div onClick={(e) => e.stopPropagation()} className="absolute right-0 top-full mt-2 w-64 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-2.5 z-[100] animate-fade-in">
                      <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 px-2">Select Travelers</div>
                      <div className="space-y-1">
                        {guestOptions.map(g => (
                          <button
                            key={g.value}
                            type="button"
                            onClick={() => {
                              setPassengers(g.value);
                              setIsGuestsOpen(false);
                            }}
                            className={`w-full text-left px-2.5 py-1.5 rounded-xl text-xs font-semibold flex items-center justify-between ${
                              passengers === g.value ? "bg-blue-600 text-white" : "hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
                            }`}
                          >
                            <span>{g.label} ({g.desc})</span>
                            {passengers === g.value && <HiCheck />}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* CTA Button */}
                <div className="col-span-1 sm:col-span-2 lg:col-span-2">
                  <button
                    type="submit"
                    className="w-full min-h-[50px] flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-extrabold rounded-2xl px-4 py-3 shadow-xl shadow-blue-600/30 hover:scale-[1.02] active:scale-[0.98] transition-all text-xs"
                  >
                    <HiSearch className="text-base" />
                    <span>Search Flights</span>
                  </button>
                </div>
              </div>
            )}

            {/* 2. TRAIN FORM */}
            {activeTab === "Train" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
                <div className="col-span-1 sm:col-span-1 lg:col-span-3 bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 p-3 rounded-2xl flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                    <FaTrain className="text-sm" />
                  </div>
                  <div className="w-full min-w-0">
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Departure Station</span>
                    <input
                      type="text"
                      value={origin}
                      onChange={(e) => setOrigin(e.target.value)}
                      placeholder="e.g. Zermatt or London"
                      className="w-full bg-transparent text-xs font-bold text-gray-900 dark:text-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="col-span-1 sm:col-span-1 lg:col-span-3 bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 p-3 rounded-2xl flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                    <HiLocationMarker className="text-base" />
                  </div>
                  <div className="w-full min-w-0">
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Arrival Station</span>
                    <input
                      type="text"
                      value={destination}
                      onChange={(e) => setDestination(e.target.value)}
                      placeholder="e.g. St. Moritz or Edinburgh"
                      className="w-full bg-transparent text-xs font-bold text-gray-900 dark:text-white focus:outline-none"
                    />
                  </div>
                </div>

                <div 
                  onClick={() => setIsDateOpen(!isDateOpen)}
                  className="col-span-1 sm:col-span-1 lg:col-span-2 relative bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 p-3 rounded-2xl flex items-center gap-2.5 cursor-pointer"
                >
                  <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                    <HiCalendar className="text-base" />
                  </div>
                  <div className="w-full min-w-0">
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Journey Date</span>
                    <span className="block text-xs font-bold text-gray-900 dark:text-white truncate">{travelDate || "Pick Date"}</span>
                  </div>
                </div>

                <div className="col-span-1 sm:col-span-1 lg:col-span-2 bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 p-3 rounded-2xl flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                    <FaBed className="text-sm" />
                  </div>
                  <div className="w-full min-w-0">
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Coach Type</span>
                    <select
                      value={trainCoachClass}
                      onChange={(e) => setTrainCoachClass(e.target.value)}
                      className="w-full bg-transparent text-xs font-bold text-gray-900 dark:text-white focus:outline-none cursor-pointer"
                    >
                      <option value="AC Chair Coach" className="text-gray-900">AC Chair Coach</option>
                      <option value="Cabin Sleeper" className="text-gray-900">Cabin Sleeper</option>
                      <option value="Non-AC Chair Coach" className="text-gray-900">Non-AC Chair Coach</option>
                    </select>
                  </div>
                </div>

                <div className="col-span-1 sm:col-span-2 lg:col-span-2">
                  <button
                    type="submit"
                    className="w-full min-h-[50px] flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white font-extrabold rounded-2xl px-4 py-3 shadow-xl shadow-indigo-600/30 hover:scale-[1.02] active:scale-[0.98] transition-all text-xs"
                  >
                    <HiSearch className="text-base" />
                    <span>Search Trains</span>
                  </button>
                </div>
              </div>
            )}

            {/* 3. BUS FORM */}
            {activeTab === "Bus" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
                <div className="col-span-1 sm:col-span-1 lg:col-span-3 bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 p-3 rounded-2xl flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
                    <FaBus className="text-sm" />
                  </div>
                  <div className="w-full min-w-0">
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Boarding City</span>
                    <input
                      type="text"
                      value={origin}
                      onChange={(e) => setOrigin(e.target.value)}
                      placeholder="e.g. Bangkok or Kuala Lumpur"
                      className="w-full bg-transparent text-xs font-bold text-gray-900 dark:text-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="col-span-1 sm:col-span-1 lg:col-span-3 bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 p-3 rounded-2xl flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
                    <HiLocationMarker className="text-base" />
                  </div>
                  <div className="w-full min-w-0">
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Dropping City</span>
                    <input
                      type="text"
                      value={destination}
                      onChange={(e) => setDestination(e.target.value)}
                      placeholder="e.g. Chiang Mai or Penang"
                      className="w-full bg-transparent text-xs font-bold text-gray-900 dark:text-white focus:outline-none"
                    />
                  </div>
                </div>

                <div 
                  onClick={() => setIsDateOpen(!isDateOpen)}
                  className="col-span-1 sm:col-span-1 lg:col-span-2 relative bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 p-3 rounded-2xl flex items-center gap-2.5 cursor-pointer"
                >
                  <div className="p-2 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
                    <HiCalendar className="text-base" />
                  </div>
                  <div className="w-full min-w-0">
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Date</span>
                    <span className="block text-xs font-bold text-gray-900 dark:text-white truncate">{travelDate || "Pick Date"}</span>
                  </div>
                </div>

                <div className="col-span-1 sm:col-span-1 lg:col-span-2 bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 p-3 rounded-2xl flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
                    <FaSnowflake className="text-sm" />
                  </div>
                  <div className="w-full min-w-0">
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Bus Comfort</span>
                    <select
                      value={busClass}
                      onChange={(e) => setBusClass(e.target.value)}
                      className="w-full bg-transparent text-xs font-bold text-gray-900 dark:text-white focus:outline-none cursor-pointer"
                    >
                      <option value="AC Luxury Sleeper" className="text-gray-900">AC Luxury Sleeper</option>
                      <option value="AC Semi-Sleeper" className="text-gray-900">AC Semi-Sleeper</option>
                      <option value="Non-AC Express" className="text-gray-900">Non-AC Express</option>
                    </select>
                  </div>
                </div>

                <div className="col-span-1 sm:col-span-2 lg:col-span-2">
                  <button
                    type="submit"
                    className="w-full min-h-[50px] flex items-center justify-center gap-2 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-extrabold rounded-2xl px-4 py-3 shadow-xl shadow-amber-600/30 hover:scale-[1.02] active:scale-[0.98] transition-all text-xs"
                  >
                    <HiSearch className="text-base" />
                    <span>Search Buses</span>
                  </button>
                </div>
              </div>
            )}

            {/* 4. CAR FORM */}
            {activeTab === "Car" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
                <div className="col-span-1 sm:col-span-1 lg:col-span-3 bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 p-3 rounded-2xl flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                    <FaCar className="text-sm" />
                  </div>
                  <div className="w-full min-w-0">
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Pick-Up Spot</span>
                    <input
                      type="text"
                      value={origin}
                      onChange={(e) => setOrigin(e.target.value)}
                      placeholder="City or Airport"
                      className="w-full bg-transparent text-xs font-bold text-gray-900 dark:text-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="col-span-1 sm:col-span-1 lg:col-span-3 bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 p-3 rounded-2xl flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                    <HiLocationMarker className="text-base" />
                  </div>
                  <div className="w-full min-w-0">
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Vehicle Tier</span>
                    <select
                      value={carClass}
                      onChange={(e) => setCarClass(e.target.value)}
                      className="w-full bg-transparent text-xs font-bold text-gray-900 dark:text-white focus:outline-none cursor-pointer"
                    >
                      <option value="Economy Sedan" className="text-gray-900">Economy Sedan (EV/Sedan)</option>
                      <option value="Business Executive" className="text-gray-900">Business Executive (Mercedes S-Class)</option>
                      <option value="First Class SUV" className="text-gray-900">First Class 4x4 SUV (Range Rover)</option>
                      <option value="Microbus" className="text-gray-900">Microbus (10-Seat VIP Van)</option>
                    </select>
                  </div>
                </div>

                <div 
                  onClick={() => setIsDateOpen(!isDateOpen)}
                  className="col-span-1 sm:col-span-1 lg:col-span-2 relative bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 p-3 rounded-2xl flex items-center gap-2.5 cursor-pointer"
                >
                  <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                    <HiCalendar className="text-base" />
                  </div>
                  <div className="w-full min-w-0">
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Pick-Up Date</span>
                    <span className="block text-xs font-bold text-gray-900 dark:text-white truncate">{travelDate || "Pick Date"}</span>
                  </div>
                </div>

                <div className="col-span-1 sm:col-span-1 lg:col-span-2 bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 p-3 rounded-2xl flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                    <FaShieldAlt className="text-sm" />
                  </div>
                  <div className="w-full min-w-0">
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Driver Mode</span>
                    <select
                      value={chauffeurIncluded ? "chauffeur" : "self"}
                      onChange={(e) => setChauffeurIncluded(e.target.value === "chauffeur")}
                      className="w-full bg-transparent text-xs font-bold text-gray-900 dark:text-white focus:outline-none cursor-pointer"
                    >
                      <option value="chauffeur" className="text-gray-900">Chauffeur Included</option>
                      <option value="self" className="text-gray-900">Self-Drive Rental</option>
                    </select>
                  </div>
                </div>

                <div className="col-span-1 sm:col-span-2 lg:col-span-2">
                  <button
                    type="submit"
                    className="w-full min-h-[50px] flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-extrabold rounded-2xl px-4 py-3 shadow-xl shadow-emerald-600/30 hover:scale-[1.02] active:scale-[0.98] transition-all text-xs"
                  >
                    <HiSearch className="text-base" />
                    <span>Search Vehicles</span>
                  </button>
                </div>
              </div>
            )}

            {/* 5. BOAT & FERRY FORM */}
            {activeTab === "Boat" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
                <div className="col-span-1 sm:col-span-1 lg:col-span-3 bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 p-3 rounded-2xl flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400">
                    <FaShip className="text-sm" />
                  </div>
                  <div className="w-full min-w-0">
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Departure Port</span>
                    <input
                      type="text"
                      value={origin}
                      onChange={(e) => setOrigin(e.target.value)}
                      placeholder="e.g. Athens Piraeus or Phuket"
                      className="w-full bg-transparent text-xs font-bold text-gray-900 dark:text-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="col-span-1 sm:col-span-1 lg:col-span-3 bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 p-3 rounded-2xl flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400">
                    <HiLocationMarker className="text-base" />
                  </div>
                  <div className="w-full min-w-0">
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Island / Destination</span>
                    <input
                      type="text"
                      value={destination}
                      onChange={(e) => setDestination(e.target.value)}
                      placeholder="e.g. Santorini or Phi Phi"
                      className="w-full bg-transparent text-xs font-bold text-gray-900 dark:text-white focus:outline-none"
                    />
                  </div>
                </div>

                <div 
                  onClick={() => setIsDateOpen(!isDateOpen)}
                  className="col-span-1 sm:col-span-1 lg:col-span-2 relative bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 p-3 rounded-2xl flex items-center gap-2.5 cursor-pointer"
                >
                  <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400">
                    <HiCalendar className="text-base" />
                  </div>
                  <div className="w-full min-w-0">
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Voyage Date</span>
                    <span className="block text-xs font-bold text-gray-900 dark:text-white truncate">{travelDate || "Pick Date"}</span>
                  </div>
                </div>

                <div className="col-span-1 sm:col-span-1 lg:col-span-2 bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 p-3 rounded-2xl flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400">
                    <FaShip className="text-sm" />
                  </div>
                  <div className="w-full min-w-0">
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Vessel Size</span>
                    <select
                      value={boatSize}
                      onChange={(e) => setBoatSize(e.target.value)}
                      className="w-full bg-transparent text-xs font-bold text-gray-900 dark:text-white focus:outline-none cursor-pointer"
                    >
                      <option value="Small" className="text-gray-900">Small (Speedboat 1-6)</option>
                      <option value="Medium" className="text-gray-900">Medium (Ferry/Catamaran)</option>
                      <option value="Large" className="text-gray-900">Large (Luxury Yacht)</option>
                    </select>
                  </div>
                </div>

                <div className="col-span-1 sm:col-span-2 lg:col-span-2">
                  <button
                    type="submit"
                    className="w-full min-h-[50px] flex items-center justify-center gap-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-extrabold rounded-2xl px-4 py-3 shadow-xl shadow-cyan-600/30 hover:scale-[1.02] active:scale-[0.98] transition-all text-xs"
                  >
                    <HiSearch className="text-base" />
                    <span>Search Marine</span>
                  </button>
                </div>
              </div>
            )}

            {/* 6. PACKAGE FORM */}
            {activeTab === "Package" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
                <div 
                  ref={destRef}
                  onClick={() => setIsDestOpen(!isDestOpen)}
                  className="col-span-1 sm:col-span-2 lg:col-span-4 relative flex items-center gap-2.5 bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 p-3 rounded-2xl hover:border-blue-500/50 cursor-pointer"
                >
                  <div className="p-2 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
                    <HiLocationMarker className="text-lg" />
                  </div>
                  <div className="w-full min-w-0 pr-1">
                    <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">{t.hero.locationLabel}</span>
                    <span className="block text-sm font-semibold text-gray-900 dark:text-white truncate">{destination || "Where to go?"}</span>
                  </div>
                </div>

                <div 
                  ref={dateRef}
                  onClick={() => setIsDateOpen(!isDateOpen)}
                  className="col-span-1 sm:col-span-1 lg:col-span-3 relative flex items-center gap-2.5 bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 p-3 rounded-2xl hover:border-blue-500/50 cursor-pointer"
                >
                  <div className="p-2 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
                    <HiCalendar className="text-lg" />
                  </div>
                  <div className="w-full min-w-0">
                    <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">{t.hero.dateLabel}</span>
                    <span className="block text-sm font-semibold text-gray-900 dark:text-white whitespace-nowrap">{travelDate || "Select Date"}</span>
                  </div>
                </div>

                <div 
                  ref={guestsRef}
                  onClick={() => setIsGuestsOpen(!isGuestsOpen)}
                  className="col-span-1 sm:col-span-1 lg:col-span-3 relative flex items-center gap-2.5 bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 p-3 rounded-2xl hover:border-blue-500/50 cursor-pointer"
                >
                  <div className="p-2 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
                    <HiUserGroup className="text-lg" />
                  </div>
                  <div className="w-full min-w-0">
                    <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">{t.hero.guestsLabel}</span>
                    <span className="block text-sm font-semibold text-gray-900 dark:text-white whitespace-nowrap">{passengers} Guests</span>
                  </div>
                </div>

                <div className="col-span-1 sm:col-span-2 lg:col-span-2">
                  <button
                    type="submit"
                    className="w-full min-h-[50px] flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-extrabold rounded-2xl px-4 py-3 shadow-xl shadow-blue-600/30 hover:scale-[1.02] active:scale-[0.98] transition-all text-sm"
                  >
                    <HiSearch className="text-base" />
                    <span>Search Package</span>
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>

        {/* 3. Quick Trending Tags */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-8 text-xs animate-fade-in relative z-10">
          <span className="text-white/80 font-bold flex items-center gap-1">
            <HiSparkles className="text-amber-400 text-sm" /> Trending Expeditions:
          </span>
          {["Swiss Alps Rail", "Maldives Catamaran", "London ➔ Paris Flight", "Bangkok AC Sleeper", "Bavaria Chauffeur"].map((trend) => (
            <button
              key={trend}
              type="button"
              onClick={() => {
                if (trend.includes("Rail")) handleTabChange("Train");
                else if (trend.includes("Catamaran")) handleTabChange("Boat");
                else if (trend.includes("Flight")) handleTabChange("Flight");
                else if (trend.includes("Sleeper")) handleTabChange("Bus");
                else handleTabChange("Car");
              }}
              className="px-3 py-1 rounded-full bg-white/10 hover:bg-white/25 text-white border border-white/20 shadow-sm backdrop-blur-md transition-all font-medium text-xs hover:scale-105 active:scale-95"
            >
              {trend}
            </button>
          ))}
        </div>

        {/* 4. Trust Ribbon */}
        <div className="flex flex-wrap justify-center items-center gap-6 sm:gap-12 text-white/90 text-xs sm:text-sm font-medium">
          <div className="flex items-center gap-2">
            <FaStar className="text-amber-400 text-base" />
            <span className="font-bold text-white">4.95/5 Rating</span>
            <span className="text-white/70">(12k+ Verified Reviews)</span>
          </div>
          <div className="hidden sm:block text-white/40">•</div>
          <div className="flex items-center gap-2">
            <FaShieldAlt className="text-emerald-400 text-base" />
            <span className="font-bold text-white">100% Guaranteed</span>
            <span className="text-white/70">Protection &amp; Refund</span>
          </div>
          <div className="hidden sm:block text-white/40">•</div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping"></span>
            <span className="font-bold text-white">160+ Fleet Transports</span>
            <span className="text-white/70">Ready to Book</span>
          </div>
        </div>
      </div>

      {/* Smart Transport Advisor Modal */}
      <SmartTransportAdvisorModal
        isOpen={isAdvisorOpen}
        onClose={() => setIsAdvisorOpen(false)}
        onSelectOption={(category, subCategory) => {
          if (category) handleTabChange(category);
          if (subCategory) {
            if (category === "Flight") setFlightCabinClass(subCategory);
            else if (category === "Train") setTrainCoachClass(subCategory);
            else if (category === "Bus") setBusClass(subCategory);
            else if (category === "Car") setCarClass(subCategory);
            else if (category === "Boat") setBoatSize(subCategory);
          }
        }}
      />
    </div>
  );
};

export default Hero;
