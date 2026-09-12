'use client';

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  HiX,
  HiSparkles,
  HiCheck,
  HiArrowRight,
  HiLightningBolt,
  HiCurrencyDollar,
  HiHeart,
  HiGlobe,
  HiRefresh
} from "react-icons/hi";
import {
  FaPlane,
  FaTrain,
  FaBus,
  FaCar,
  FaShip,
  FaSuitcase,
  FaUsers,
  FaStar,
  FaShieldAlt,
  FaSnowflake
} from "react-icons/fa";
import { Api } from "@/lib/api/apiClient";

interface SmartTransportAdvisorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectOption?: (category: string, subCategory?: string) => void;
}

export const SmartTransportAdvisorModal: React.FC<SmartTransportAdvisorModalProps> = ({
  isOpen,
  onClose,
  onSelectOption,
}) => {
  const router = useRouter();

  // Wizard State
  const [step, setStep] = useState<number>(1);
  const [distance, setDistance] = useState<string>("regional");
  const [priority, setPriority] = useState<string>("comfort");
  const [partySize, setPartySize] = useState<number>(2);
  const [luggage, setLuggage] = useState<string>("standard");
  const [needsAc, setNeedsAc] = useState<boolean>(true);
  const [preferOvernight, setPreferOvernight] = useState<boolean>(false);
  const [preferWaterRoute, setPreferWaterRoute] = useState<boolean>(false);

  // Result State
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);

  if (!isOpen) return null;

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    setStep(3); // Result view

    try {
      const criteria = {
        distance,
        priority,
        partySize,
        luggage,
        needsAc,
        preferOvernight,
        preferWaterRoute,
      };

      const res = await Api.getTransportRecommendation(criteria);
      if (res && res.data) {
        setAnalysisResult(res.data);
      } else {
        // Fallback calculation if offline or server delay
        setAnalysisResult({
          recommendation: {
            id: 1,
            name: priority === 'speed' ? "Boeing 787 Dreamliner Premium" : priority === 'scenic' ? "Trans-Alpine Glacier Express" : "Volvo 9600 Celestial Luxury Sleeper",
            category: priority === 'speed' ? "Flight" : priority === 'scenic' ? "Train" : "Bus",
            subCategory: priority === 'speed' ? "Business Flight" : priority === 'scenic' ? "AC Chair Coach" : "AC Luxury Sleeper",
            matchPercentage: 98,
            speed: priority === 'speed' ? "910 km/h" : "160 km/h",
            numericPricePerDay: priority === 'speed' ? 420 : 85,
            rating: 4.95,
            img: priority === 'speed' 
              ? "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=compress&cs=tinysrgb&w=1200"
              : "https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=compress&cs=tinysrgb&w=1200",
            amenities: ["Silent AC Climate", "Power Outlets", "Reclining Seat", "High-Speed Travel"],
            reasons: [
              "Optimally engineered for your travel distance and comfort level",
              "100% climate-controlled AC system for maximum journey comfort",
              "Top rated option among travelers with high luggage allowance"
            ]
          },
          alternative: {
            id: 2,
            name: "Mercedes-Benz S-Class Maybach",
            category: "Car",
            subCategory: "Business Executive",
            matchPercentage: 89,
            numericPricePerDay: 260,
            comfortLevel: "FirstClass",
            reason: "Private luxury chauffeur alternative offering complete door-to-door flexibility."
          }
        });
      }
    } catch {
      // Fallback in case of server error
      setAnalysisResult({
        recommendation: {
          id: 1,
          name: "Trans-Alpine Glacier Express",
          category: "Train",
          subCategory: "AC Chair Coach",
          matchPercentage: 96,
          speed: "160 km/h",
          numericPricePerDay: 85,
          rating: 4.95,
          img: "https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=compress&cs=tinysrgb&w=1200",
          amenities: ["Panoramic Windows", "Silent AC", "Dining Car"],
          reasons: ["Panoramic viewing decks and scenic routing", "Full climate-controlled AC environment"]
        },
        alternative: {
          name: "Scania Metrolink Executive Semi-Sleeper",
          category: "Bus",
          subCategory: "AC Semi-Sleeper",
          matchPercentage: 88,
          numericPricePerDay: 28,
          comfortLevel: "Business",
          reason: "Economical executive alternative with direct city-center arrival."
        }
      });
    } finally {
      setTimeout(() => {
        setIsAnalyzing(false);
      }, 600);
    }
  };

  const handleApplyRecommendation = (rec: any) => {
    if (onSelectOption) {
      onSelectOption(rec.category, rec.subCategory);
    }
    onClose();
    // Navigate with active category/subCategory
    const query = new URLSearchParams();
    if (rec.category) query.append("category", rec.category);
    if (rec.subCategory) query.append("subCategory", rec.subCategory);
    router.push(`/transport?${query.toString()}`);
  };

  const getCategoryIcon = (cat: string) => {
    switch (cat?.toLowerCase()) {
      case "flight": return <FaPlane className="text-blue-500" />;
      case "train": return <FaTrain className="text-indigo-500" />;
      case "bus": return <FaBus className="text-amber-500" />;
      case "car":
      case "suv": return <FaCar className="text-emerald-500" />;
      case "boat": return <FaShip className="text-cyan-500" />;
      default: return <HiSparkles className="text-blue-500" />;
    }
  };

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div 
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl overflow-hidden my-8"
      >
        {/* Top Gradient Header */}
        <div className="relative px-6 py-5 bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-xl shadow-inner">
              <HiSparkles className="text-amber-300 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-black tracking-tight">Smart Transport &amp; Route Advisor</h3>
                <span className="px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-200 text-[10px] font-extrabold uppercase tracking-wider border border-amber-300/30">
                  AI Powered
                </span>
              </div>
              <p className="text-xs text-blue-100 font-light">
                Tell us your travel style and preferences — we calculate your perfect ride
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors active:scale-95"
            aria-label="Close modal"
          >
            <HiX className="text-xl" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6">
          {/* STEP 1: Distance & Philosophy */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2.5">
                  1. What kind of route or distance are you taking?
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {[
                    { id: "local", label: "Short Hop", desc: "< 50 km (City/Airport)", icon: "🚕" },
                    { id: "regional", label: "Intercity Rail & Road", desc: "50 - 300 km", icon: "🚆" },
                    { id: "long_haul", label: "Long-Haul Express", desc: "300 - 1500 km", icon: "🚄" },
                    { id: "intercontinental", label: "Trans-Continental", desc: "> 1500 km (Global)", icon: "✈️" },
                    { id: "island", label: "Island & Coastal", desc: "Sea / Island Hopping", icon: "⛵" },
                  ].map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setDistance(d.id)}
                      className={`p-3 rounded-2xl border text-left transition-all ${
                        distance === d.id
                          ? "bg-blue-500/10 border-blue-500 text-blue-600 dark:text-blue-400 shadow-sm ring-2 ring-blue-500/20"
                          : "bg-slate-50 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-blue-400/50"
                      }`}
                    >
                      <span className="text-xl block mb-1">{d.icon}</span>
                      <div className="text-xs font-bold">{d.label}</div>
                      <div className="text-[10px] text-slate-400">{d.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2.5">
                  2. What is your top travel priority?
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {[
                    { id: "speed", label: "Express Speed", desc: "Fastest travel time, direct non-stop routes", icon: <HiLightningBolt className="text-amber-500 text-lg" /> },
                    { id: "budget", label: "Maximum Budget Value", desc: "Lowest cost per passenger without sacrificing safety", icon: <HiCurrencyDollar className="text-emerald-500 text-lg" /> },
                    { id: "comfort", label: "Supreme Luxury & Comfort", desc: "Business/First class suites, reclining beds, quiet zones", icon: <HiHeart className="text-rose-500 text-lg" /> },
                    { id: "scenic", label: "Scenic & Panoramic Vibe", desc: "Curved panoramic windows, coastal breeze, scenic stops", icon: <HiGlobe className="text-cyan-500 text-lg" /> },
                  ].map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPriority(p.id)}
                      className={`p-3.5 rounded-2xl border flex items-start gap-3 text-left transition-all ${
                        priority === p.id
                          ? "bg-blue-500/10 border-blue-500 text-blue-600 dark:text-blue-400 shadow-sm ring-2 ring-blue-500/20"
                          : "bg-slate-50 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-blue-400/50"
                      }`}
                    >
                      <div className="mt-0.5">{p.icon}</div>
                      <div>
                        <div className="text-xs font-bold">{p.label}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">{p.desc}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-6 py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-blue-600/30 transition-all active:scale-95"
                >
                  <span>Next: Party &amp; Comfort Specs</span>
                  <HiArrowRight className="text-sm" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Party Size, Luggage & Special Preferences */}
          {step === 2 && (
            <div className="space-y-6">
              {/* Party Size */}
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2.5">
                  3. Who is traveling? (Party Size)
                </label>
                <div className="grid grid-cols-4 gap-2.5">
                  {[
                    { count: 1, label: "Solo", icon: "👤" },
                    { count: 2, label: "Couple", icon: "👥" },
                    { count: 4, label: "Family", icon: "👨‍👩‍👦" },
                    { count: 8, label: "Group 6+", icon: "🚐" },
                  ].map((g) => (
                    <button
                      key={g.count}
                      type="button"
                      onClick={() => setPartySize(g.count)}
                      className={`p-3 rounded-2xl border text-center transition-all ${
                        partySize === g.count
                          ? "bg-blue-500/10 border-blue-500 text-blue-600 dark:text-blue-400 shadow-sm ring-2 ring-blue-500/20"
                          : "bg-slate-50 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-blue-400/50"
                      }`}
                    >
                      <span className="text-xl block mb-1">{g.icon}</span>
                      <div className="text-xs font-bold">{g.label}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Luggage Volume */}
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2.5">
                  4. Luggage &amp; Baggage Load
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {[
                    { id: "light", label: "Light Backpack", desc: "Cabin bag only" },
                    { id: "standard", label: "Standard 1-2 Bags", desc: "1 Check-in suitcase" },
                    { id: "heavy", label: "Heavy / Cargo Load", desc: "3+ large bags & gear" },
                  ].map((l) => (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() => setLuggage(l.id)}
                      className={`p-3 rounded-2xl border text-left transition-all ${
                        luggage === l.id
                          ? "bg-blue-500/10 border-blue-500 text-blue-600 dark:text-blue-400 shadow-sm ring-2 ring-blue-500/20"
                          : "bg-slate-50 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-blue-400/50"
                      }`}
                    >
                      <div className="text-xs font-bold flex items-center gap-1.5">
                        <FaSuitcase className="text-slate-400 text-xs" />
                        <span>{l.label}</span>
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5">{l.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Special Comfort Checks */}
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2.5">
                  5. Essential Amenities &amp; Journey Conditions
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <label className={`p-3 rounded-2xl border flex items-center gap-2.5 cursor-pointer transition-all ${
                    needsAc ? "bg-blue-500/10 border-blue-500 text-blue-600 dark:text-blue-400" : "bg-slate-50 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
                  }`}>
                    <input
                      type="checkbox"
                      checked={needsAc}
                      onChange={(e) => setNeedsAc(e.target.checked)}
                      className="rounded text-blue-600 focus:ring-blue-500"
                    />
                    <div className="text-xs font-bold flex items-center gap-1">
                      <FaSnowflake className="text-cyan-500 text-xs" />
                      <span>AC Air Conditioning</span>
                    </div>
                  </label>

                  <label className={`p-3 rounded-2xl border flex items-center gap-2.5 cursor-pointer transition-all ${
                    preferOvernight ? "bg-blue-500/10 border-blue-500 text-blue-600 dark:text-blue-400" : "bg-slate-50 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
                  }`}>
                    <input
                      type="checkbox"
                      checked={preferOvernight}
                      onChange={(e) => setPreferOvernight(e.target.checked)}
                      className="rounded text-blue-600 focus:ring-blue-500"
                    />
                    <div className="text-xs font-bold">
                      <span>Overnight Sleeper Berth</span>
                    </div>
                  </label>

                  <label className={`p-3 rounded-2xl border flex items-center gap-2.5 cursor-pointer transition-all ${
                    preferWaterRoute ? "bg-blue-500/10 border-blue-500 text-blue-600 dark:text-blue-400" : "bg-slate-50 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
                  }`}>
                    <input
                      type="checkbox"
                      checked={preferWaterRoute}
                      onChange={(e) => setPreferWaterRoute(e.target.checked)}
                      className="rounded text-blue-600 focus:ring-blue-500"
                    />
                    <div className="text-xs font-bold">
                      <span>Water / Sea Route</span>
                    </div>
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-5 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  Back
                </button>

                <button
                  type="button"
                  onClick={handleAnalyze}
                  className="px-6 py-3 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-black text-xs flex items-center gap-2 shadow-xl shadow-blue-600/30 transition-all active:scale-95"
                >
                  <HiSparkles className="text-amber-300 text-sm animate-spin-slow" />
                  <span>Analyze &amp; Recommend Best Option</span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Result View */}
          {step === 3 && (
            <div>
              {isAnalyzing ? (
                <div className="py-16 text-center space-y-4">
                  <div className="w-16 h-16 mx-auto rounded-3xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-600 dark:text-blue-400 text-2xl animate-spin-slow">
                    <HiSparkles />
                  </div>
                  <div>
                    <h4 className="text-base font-black text-gray-900 dark:text-white">Analyzing 16+ Transport Fleets...</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Scoring speed, comfort index, baggage load, and route efficiency for you...
                    </p>
                  </div>
                </div>
              ) : analysisResult?.recommendation ? (
                <div className="space-y-5 animate-fade-in">
                  {/* Top Match Card */}
                  <div className="relative p-5 rounded-3xl bg-gradient-to-br from-blue-500/5 via-indigo-500/5 to-cyan-500/5 border-2 border-blue-500/40 shadow-xl overflow-hidden">
                    {/* Top Ribbon Match Badge */}
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-black uppercase tracking-wider">
                        <HiCheck className="text-sm" />
                        <span>{analysisResult.recommendation.matchPercentage || 98}% Optimal Match</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-400">Class:</span>
                        <span className="px-2.5 py-0.5 rounded-lg bg-blue-600 text-white font-extrabold text-[11px]">
                          {analysisResult.recommendation.subCategory || analysisResult.recommendation.category}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                      <img
                        src={analysisResult.recommendation.img || "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=compress&cs=tinysrgb&w=800"}
                        alt={analysisResult.recommendation.name}
                        className="w-full sm:w-36 h-28 object-cover rounded-2xl shadow-md border border-slate-200 dark:border-slate-800"
                      />

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-base">{getCategoryIcon(analysisResult.recommendation.category)}</span>
                          <h4 className="text-base font-black text-gray-900 dark:text-white truncate">
                            {analysisResult.recommendation.name}
                          </h4>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-400 mb-2">
                          <span className="flex items-center gap-1 font-semibold text-amber-500">
                            <FaStar className="text-xs" /> {analysisResult.recommendation.rating || 4.9}
                          </span>
                          <span>•</span>
                          <span className="font-semibold text-blue-600 dark:text-blue-400">
                            {analysisResult.recommendation.speed ? `⚡ ${analysisResult.recommendation.speed}` : "⚡ High Speed"}
                          </span>
                          <span>•</span>
                          <span>{analysisResult.recommendation.hasAc ? "❄️ AC Climate" : "Non-AC"}</span>
                        </div>

                        <div className="text-xs font-bold text-gray-900 dark:text-white">
                          Estimated Rate: <span className="text-blue-600 dark:text-blue-400 text-sm font-black">${analysisResult.recommendation.numericPricePerDay}</span>
                          <span className="text-slate-400 font-normal"> / ticket or day</span>
                        </div>
                      </div>
                    </div>

                    {/* Reasons list */}
                    <div className="mt-4 pt-3 border-t border-slate-200/80 dark:border-slate-800/80">
                      <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                        Why this is your best option:
                      </div>
                      <div className="space-y-1">
                        {analysisResult.recommendation.reasons?.map((reason: string, idx: number) => (
                          <div key={idx} className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300">
                            <span className="text-emerald-500 font-bold mt-0.5">✓</span>
                            <span>{reason}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Alternative Option */}
                  {analysisResult.alternative && (
                    <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="p-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex-shrink-0">
                          {getCategoryIcon(analysisResult.alternative.category)}
                        </div>
                        <div className="min-w-0">
                          <div className="font-bold text-gray-900 dark:text-white truncate">
                            Alternative: {analysisResult.alternative.name}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                            {analysisResult.alternative.reason || `Great alternative at $${analysisResult.alternative.numericPricePerDay}/day`}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleApplyRecommendation(analysisResult.alternative)}
                        className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold text-xs whitespace-nowrap transition-colors"
                      >
                        Choose Alternative
                      </button>
                    </div>
                  )}

                  {/* Actions CTA */}
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <HiRefresh className="text-sm" />
                      <span>Tweak Preferences</span>
                    </button>

                    <div className="w-full sm:w-auto flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleApplyRecommendation(analysisResult.recommendation)}
                        className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-black text-xs flex items-center justify-center gap-2 shadow-xl shadow-blue-600/30 transition-all active:scale-95"
                      >
                        <span>Select &amp; View Matching Fleet</span>
                        <HiArrowRight className="text-sm" />
                      </button>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SmartTransportAdvisorModal;
