'use client'

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Topbar from "@/components/common/Topbar";
import Navbar from "@/components/common/Navbar";
import Footer from "@/components/common/Footer";
import BackToTop from "@/components/common/BackToTop";
import Breadcrumb from "@/components/common/Breadcrumb";
import PageTransition from "@/components/common/PageTransition";
import AnimatedCounter from "@/components/common/AnimatedCounter";
import {
  FaLeaf,
  FaGlobeAmericas,
  FaAward,
  FaHeart,
  FaCompass,
  FaShieldAlt,
  FaFeatherAlt,
  FaBinoculars,
  FaCheckCircle,
  FaArrowRight,
  FaLinkedinIn,
  FaTwitter,
  FaEnvelope,
  FaMountain,
  FaTree,
  FaSeedling,
} from "react-icons/fa";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { Api } from "@/lib/api/apiClient";
import logo from "@/assets/terravo2.png";

const iconMap: Record<string, (colorClass: string) => React.ReactNode> = {
  FaLeaf: (c) => <FaLeaf className={`text-3xl ${c || "text-emerald-400"}`} />,
  FaGlobeAmericas: (c) => <FaGlobeAmericas className={`text-3xl ${c || "text-blue-400"}`} />,
  FaAward: (c) => <FaAward className={`text-3xl ${c || "text-amber-400"}`} />,
  FaHeart: (c) => <FaHeart className={`text-3xl ${c || "text-rose-400"}`} />,
};

const valueThemes = [
  {
    borderHover: "hover:border-emerald-500/50 hover:shadow-emerald-500/10",
    badgeBg: "bg-emerald-500/10 text-emerald-500 dark:text-emerald-400 border-emerald-500/30",
    iconColor: "text-emerald-500 dark:text-emerald-400",
    glowColor: "from-emerald-500/20 to-transparent",
  },
  {
    borderHover: "hover:border-amber-500/50 hover:shadow-amber-500/10",
    badgeBg: "bg-amber-500/10 text-amber-500 dark:text-amber-400 border-amber-500/30",
    iconColor: "text-amber-500 dark:text-amber-400",
    glowColor: "from-amber-500/20 to-transparent",
  },
  {
    borderHover: "hover:border-blue-500/50 hover:shadow-blue-500/10",
    badgeBg: "bg-blue-500/10 text-blue-500 dark:text-blue-400 border-blue-500/30",
    iconColor: "text-blue-500 dark:text-blue-400",
    glowColor: "from-blue-500/20 to-transparent",
  },
  {
    borderHover: "hover:border-rose-500/50 hover:shadow-rose-500/10",
    badgeBg: "bg-rose-500/10 text-rose-500 dark:text-rose-400 border-rose-500/30",
    iconColor: "text-rose-500 dark:text-rose-400",
    glowColor: "from-rose-500/20 to-transparent",
  },
];

const AboutPage = () => {
  const { t } = useTranslation();
  const [teamMembers, setTeamMembers] = useState<any[]>([]);
  const [values, setValues] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [membersData, valuesData] = await Promise.all([
          Api.getTeamMembers(),
          Api.getCoreValues(),
        ]);
        if (membersData && Array.isArray(membersData)) setTeamMembers(membersData);
        if (valuesData && Array.isArray(valuesData)) setValues(valuesData);
      } catch (err) {
        console.error("Failed to load about page data:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  return (
    <PageTransition>
      <div id="main-content" className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col selection:bg-blue-500 selection:text-white">
        <Topbar />
        <Navbar />

        {/* Breadcrumb Navigation */}
        <div className="bg-white/80 dark:bg-slate-900/60 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 py-3 px-4 lg:px-8">
          <div className="max-w-[1440px] mx-auto">
            <Breadcrumb items={[{ label: t.nav.home || "Home", href: "/" }, { label: t.nav.about || "About Us" }]} />
          </div>
        </div>

        {/* ── 1. Hero Header Banner (Eagle & Horizon Theme) ── */}
        <section className="relative pt-20 pb-28 px-4 overflow-hidden border-b border-slate-200/70 dark:border-slate-800/70">
          {/* Ambient Glowing Orbs */}
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-gradient-to-r from-blue-600/15 via-indigo-600/15 to-purple-600/15 blur-[120px] rounded-full pointer-events-none animate-pulse-glow" />
          <div className="absolute -top-12 -left-20 w-80 h-80 bg-blue-500/10 blur-[90px] rounded-full pointer-events-none animate-float" />
          <div className="absolute bottom-0 -right-20 w-96 h-96 bg-purple-500/10 blur-[100px] rounded-full pointer-events-none animate-float-delayed" />

          {/* Background subtle topographic/grid lines */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />

          <div className="relative z-10 max-w-5xl mx-auto text-center">
            {/* Eagle Crest Badge */}
            <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/80 dark:bg-white/[0.06] backdrop-blur-xl border border-blue-500/30 dark:border-blue-400/30 text-blue-600 dark:text-blue-400 text-xs font-bold uppercase tracking-widest mb-6 shadow-sm shadow-blue-500/10 hover:scale-105 transition-transform duration-300">
              <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
              <FaFeatherAlt className="text-sm" />
              <span>The Spirit of Freedom & Conscious Exploration</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black text-gray-900 dark:text-white tracking-tight leading-[1.12] mb-6">
              Where Boundless Horizons Meet{" "}
              <span className="bg-gradient-to-r from-blue-600 via-indigo-500 to-cyan-400 bg-clip-text text-transparent">
                Conscious Luxury
              </span>
            </h1>

            {/* Subheadline explaining the brand */}
            <p className="text-slate-600 dark:text-slate-300 text-lg sm:text-xl font-normal leading-relaxed max-w-3xl mx-auto mb-10">
              Rooted in the Earth (<span className="text-blue-600 dark:text-blue-400 font-semibold">Terra</span>), inspired by the soaring flight of the eagle (<span className="text-indigo-600 dark:text-indigo-400 font-semibold">Volo</span>). Founded to curate extraordinary journeys that protect our planet's most pristine wildernesses while delivering sovereign hospitality.
            </p>

            {/* Quick Hero Highlights */}
            <div className="flex flex-wrap items-center justify-center gap-4 text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300">
              <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/70 dark:bg-slate-900/70 border border-slate-200/60 dark:border-slate-800/60 shadow-sm backdrop-blur-sm">
                <FaLeaf className="text-emerald-500" />
                <span>100% Eco-Certified Journeys</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/70 dark:bg-slate-900/70 border border-slate-200/60 dark:border-slate-800/60 shadow-sm backdrop-blur-sm">
                <FaCompass className="text-blue-500" />
                <span>Bespoke Private Itineraries</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/70 dark:bg-slate-900/70 border border-slate-200/60 dark:border-slate-800/60 shadow-sm backdrop-blur-sm">
                <FaShieldAlt className="text-indigo-500" />
                <span>Direct Ecological Restoration</span>
              </div>
            </div>
          </div>
        </section>

        {/* ── 2. Brand Genesis & Story Section (The Eagle & Terravo Philosophy) ── */}
        <section className="py-24 px-4 lg:px-8 bg-white dark:bg-slate-950 border-b border-slate-200/60 dark:border-slate-800/60 relative">
          <div className="max-w-[1440px] mx-auto grid lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            
            {/* Visual Left Showcase (5 cols) */}
            <div className="lg:col-span-5 relative">
              {/* Decorative gradient aura */}
              <div className="absolute -inset-4 bg-gradient-to-tr from-blue-600/20 to-indigo-600/20 rounded-3xl blur-2xl opacity-60" />

              {/* Main Image Card */}
              <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-900 aspect-[4/5] group">
                <img
                  src="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80"
                  alt="Majestic Mountain Vista and Eagle Flight"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent" />

                {/* Floating Brand Emblem & Origin Quote */}
                <div className="absolute bottom-6 left-6 right-6 p-5 rounded-2xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-slate-200/80 dark:border-white/[0.08] shadow-xl">
                  <div className="flex items-center gap-3.5 mb-2.5">
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-amber-500 via-orange-500 to-blue-600 p-0.5 flex-shrink-0 shadow-md">
                      <div className="w-full h-full bg-white dark:bg-slate-950 rounded-[10px] flex items-center justify-center p-1">
                        <img src={logo.src} alt="Terravo Crest" className="w-full h-full object-contain" />
                      </div>
                    </div>
                    <div>
                      <span className="block text-sm font-black text-gray-900 dark:text-white tracking-wide">
                        THE TERRAVO CREST
                      </span>
                      <span className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
                        Sovereign Vision & Heritage
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 italic leading-relaxed">
                    &ldquo;To travel is not to conquer the landscape, but to let the landscape elevate our humanity.&rdquo;
                  </p>
                </div>
              </div>

              {/* Floating Stat Pill top-right */}
              <div className="absolute -top-4 -right-4 hidden sm:flex items-center gap-3 bg-white dark:bg-slate-900 px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl backdrop-blur-md">
                <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center font-bold text-base">
                  <FaMountain />
                </div>
                <div>
                  <span className="block text-xs font-bold text-gray-900 dark:text-white">Est. 2014</span>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400">12+ Years Pioneering</span>
                </div>
              </div>
            </div>

            {/* Narrative Right Content (7 cols) */}
            <div className="lg:col-span-7 flex flex-col justify-center">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-600 dark:text-blue-400 text-xs font-bold uppercase tracking-widest mb-4 w-fit">
                <FaCompass className="text-xs" />
                <span>Our Heritage & Ethos</span>
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-gray-900 dark:text-white tracking-tight leading-tight mb-6">
                Born From the Spirit of the Eagle:{" "}
                <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  Unbounded Freedom
                </span>
              </h2>

              <div className="space-y-4 text-slate-600 dark:text-slate-300 text-base leading-relaxed mb-8">
                <p>
                  Terravo was founded by explorers, environmental scientists, and luxury hospitality curators who shared a singular realization: true luxury is not about excess, but about intimacy with the world’s most breathtaking natural wonderlands.
                </p>
                <p>
                  Our emblem — the golden eagle — captures the duality of our philosophy. An eagle possesses the sovereign perspective to witness the boundless expanse of mountain ranges, oceans, and savannas, while maintaining the delicate precision to nest without disrupting the canopy.
                </p>
                <p>
                  From the Arctic fjords of Norway to the sacred cloud forests of Costa Rica, every Terravo expedition is engineered to immerse you in pristine beauty while leaving the ecosystem stronger, more resilient, and permanently protected.
                </p>
              </div>

              {/* Three Core Brand Pillars */}
              <div className="grid sm:grid-cols-3 gap-4 pt-4 border-t border-slate-200/80 dark:border-slate-800/80">
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200/60 dark:border-slate-800/60">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center mb-2.5 text-sm font-bold">
                    01
                  </div>
                  <h4 className="text-sm font-bold text-gray-900 dark:text-white mb-1">Untamed Solitude</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal">
                    Private access to secluded sanctuaries far beyond crowded tourist routes.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200/60 dark:border-slate-800/60">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center mb-2.5 text-sm font-bold">
                    02
                  </div>
                  <h4 className="text-sm font-bold text-gray-900 dark:text-white mb-1">Planetary Care</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal">
                    100% carbon-balanced journeys funding local conservation and indigenous stewards.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200/60 dark:border-slate-800/60">
                  <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-500 flex items-center justify-center mb-2.5 text-sm font-bold">
                    03
                  </div>
                  <h4 className="text-sm font-bold text-gray-900 dark:text-white mb-1">Sovereign Service</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal">
                    Dedicated 24/7 concierges and master regional naturalists at your side.
                  </p>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* ── 3. Mission & Vision Dual Glassmorphic Cards ── */}
        <section className="py-24 px-4 lg:px-8 bg-slate-100/70 dark:bg-slate-900/40 border-b border-slate-200/60 dark:border-slate-800/60 relative overflow-hidden">
          <div className="max-w-[1440px] mx-auto">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-600 dark:text-blue-400 text-xs font-bold uppercase tracking-widest mb-3">
                <FaBinoculars className="text-xs" />
                <span>Our Guiding Principles</span>
              </div>
              <h2 className="text-3xl sm:text-5xl font-black text-gray-900 dark:text-white tracking-tight mb-4">
                Mission &amp; Global Vision
              </h2>
              <p className="text-slate-600 dark:text-slate-400 text-base">
                The compass that steers our fleet and guides every expedition we curate.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
              {/* Mission Card */}
              <div className="relative group bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-white/[0.08] p-8 sm:p-10 rounded-3xl shadow-xl hover:shadow-2xl hover:border-blue-500/50 transition-all duration-500">
                <div className="absolute top-0 right-0 w-44 h-44 bg-blue-500/10 rounded-bl-full blur-2xl pointer-events-none group-hover:bg-blue-500/20 transition-all duration-500" />
                
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center text-2xl shadow-lg shadow-blue-500/30 mb-6 group-hover:scale-110 transition-transform duration-300">
                  <FaCompass />
                </div>

                <span className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest block mb-2">
                  Our Sacred Mission
                </span>

                <h3 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white mb-4">
                  Elevate Travel into Planetary Regeneration
                </h3>

                <p className="text-slate-600 dark:text-slate-300 text-base leading-relaxed mb-8 font-light">
                  To orchestrate deeply immersive, high-end travel experiences that awaken reverent awe for our living planet — ensuring that our presence directly empowers local communities, funds indigenous conservation initiatives, and restores endangered habitats.
                </p>

                <div className="space-y-3 pt-6 border-t border-slate-200/60 dark:border-slate-800/60">
                  <div className="flex items-center gap-3 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200">
                    <FaCheckCircle className="text-blue-500 text-base flex-shrink-0" />
                    <span>Zero-trace expedition standards for all private charters</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200">
                    <FaCheckCircle className="text-blue-500 text-base flex-shrink-0" />
                    <span>Direct investment in local habitat rewilding programs</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200">
                    <FaCheckCircle className="text-blue-500 text-base flex-shrink-0" />
                    <span>Fair-wage partnership with indigenous guide councils</span>
                  </div>
                </div>
              </div>

              {/* Vision Card */}
              <div className="relative group bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-white/[0.08] p-8 sm:p-10 rounded-3xl shadow-xl hover:shadow-2xl hover:border-indigo-500/50 transition-all duration-500">
                <div className="absolute top-0 right-0 w-44 h-44 bg-indigo-500/10 rounded-bl-full blur-2xl pointer-events-none group-hover:bg-indigo-500/20 transition-all duration-500" />
                
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white flex items-center justify-center text-2xl shadow-lg shadow-indigo-500/30 mb-6 group-hover:scale-110 transition-transform duration-300">
                  <FaGlobeAmericas />
                </div>

                <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest block mb-2">
                  Our Long-Term Vision
                </span>

                <h3 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white mb-4">
                  A Sanctuary for Mindful Global Explorers
                </h3>

                <p className="text-slate-600 dark:text-slate-300 text-base leading-relaxed mb-8 font-light">
                  To become the world’s most trusted sanctuary for conscious luxury travelers — proving across seven continents that breathtaking luxury, bespoke discovery, and radical environmental stewardship can harmoniously flourish together.
                </p>

                <div className="space-y-3 pt-6 border-t border-slate-200/60 dark:border-slate-800/60">
                  <div className="flex items-center gap-3 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200">
                    <FaCheckCircle className="text-indigo-500 text-base flex-shrink-0" />
                    <span>Protecting 1,000,000 acres of vital wilderness by 2030</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200">
                    <FaCheckCircle className="text-indigo-500 text-base flex-shrink-0" />
                    <span>100+ sanctuary eco-lodges worldwide in our curated portfolio</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200">
                    <FaCheckCircle className="text-indigo-500 text-base flex-shrink-0" />
                    <span>Fostering a global guild of enlightened wilderness travelers</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── 4. Global Impact & Milestone Counters (Stats Bar) ── */}
        <section className="py-16 px-4 lg:px-8 bg-gradient-to-r from-blue-900 via-indigo-950 to-slate-950 text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-500/10 via-transparent to-transparent pointer-events-none" />
          
          <div className="max-w-[1440px] mx-auto relative z-10">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center divide-y md:divide-y-0 md:divide-x divide-white/10">
              
              <div className="pt-4 md:pt-0 group hover:scale-105 transition-transform duration-300">
                <span className="block text-4xl sm:text-5xl lg:text-6xl font-black bg-gradient-to-r from-white via-slate-100 to-blue-200 bg-clip-text text-transparent mb-2 drop-shadow-[0_0_20px_rgba(59,130,246,0.3)]">
                  <AnimatedCounter value="50+" />
                </span>
                <span className="text-xs sm:text-sm font-bold text-blue-300 uppercase tracking-widest block mb-1">
                  Countries Explored
                </span>
                <span className="text-[11px] text-slate-400">Pristine global sanctums</span>
              </div>

              <div className="pt-4 md:pt-0 md:pl-8 group hover:scale-105 transition-transform duration-300">
                <span className="block text-4xl sm:text-5xl lg:text-6xl font-black bg-gradient-to-r from-white via-slate-100 to-indigo-200 bg-clip-text text-transparent mb-2 drop-shadow-[0_0_20px_rgba(99,102,241,0.3)]">
                  <AnimatedCounter value="100k+" />
                </span>
                <span className="text-xs sm:text-sm font-bold text-indigo-300 uppercase tracking-widest block mb-1">
                  Travelers Hosted
                </span>
                <span className="text-[11px] text-slate-400">99.4% lifelong satisfaction</span>
              </div>

              <div className="pt-4 md:pt-0 md:pl-8 group hover:scale-105 transition-transform duration-300">
                <span className="block text-4xl sm:text-5xl lg:text-6xl font-black bg-gradient-to-r from-white via-slate-100 to-emerald-200 bg-clip-text text-transparent mb-2 drop-shadow-[0_0_20px_rgba(16,185,129,0.3)]">
                  <AnimatedCounter value="100%" />
                </span>
                <span className="text-xs sm:text-sm font-bold text-emerald-300 uppercase tracking-widest block mb-1">
                  Carbon-Balanced
                </span>
                <span className="text-[11px] text-slate-400">All flights &amp; itineraries offset</span>
              </div>

              <div className="pt-4 md:pt-0 md:pl-8 group hover:scale-105 transition-transform duration-300">
                <span className="block text-4xl sm:text-5xl lg:text-6xl font-black bg-gradient-to-r from-white via-slate-100 to-amber-200 bg-clip-text text-transparent mb-2 drop-shadow-[0_0_20px_rgba(245,158,11,0.3)]">
                  <AnimatedCounter value="12+" />
                </span>
                <span className="text-xs sm:text-sm font-bold text-amber-300 uppercase tracking-widest block mb-1">
                  Years of Excellence
                </span>
                <span className="text-[11px] text-slate-400">Pioneering ethical luxury</span>
              </div>

            </div>
          </div>
        </section>

        {/* ── 5. Core Values Section (Dynamic API + Elevated Glassmorphism) ── */}
        <section className="py-24 px-4 lg:px-8 bg-white dark:bg-slate-950 border-b border-slate-200/60 dark:border-slate-800/60">
          <div className="max-w-[1440px] mx-auto">
            <div className="text-center mb-16 max-w-2xl mx-auto">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-600 dark:text-blue-400 text-xs font-bold uppercase tracking-widest mb-3">
                <FaSeedling className="text-xs" />
                <span>{t.aboutPage?.valuesTag || "WHAT DRIVES US"}</span>
              </div>
              <h2 className="text-3xl sm:text-5xl font-black text-gray-900 dark:text-white tracking-tight mb-4">
                {t.aboutPage?.valuesTitle || "Our Core"}{" "}
                <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  {t.aboutPage?.valuesTitleHighlight || "Values"}
                </span>
              </h2>
              <p className="text-slate-600 dark:text-slate-400 text-base">
                {t.aboutPage?.valuesSubtitle || "Built on integrity, environmental responsibility, and uncompromised passion for memorable journeys."}
              </p>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 rounded-3xl animate-pulse">
                    <div className="w-14 h-14 rounded-2xl bg-slate-200 dark:bg-slate-800 mb-6" />
                    <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded w-3/4 mb-3" />
                    <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-full mb-2" />
                    <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-5/6" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                {values.map((v: any, index: number) => {
                  const theme = valueThemes[index % valueThemes.length];
                  return (
                    <div
                      key={v.id || index}
                      className={`relative group bg-slate-50/80 dark:bg-slate-900/60 border border-slate-200/80 dark:border-white/[0.06] p-8 rounded-3xl transition-all duration-300 hover:-translate-y-2.5 shadow-sm hover:shadow-xl ${theme.borderHover} premium-card`}
                    >
                      {/* Subtle ambient corner glow */}
                      <div className={`absolute top-0 right-0 w-28 h-28 bg-gradient-to-bl ${theme.glowColor} rounded-tr-3xl rounded-bl-full pointer-events-none opacity-40 group-hover:opacity-100 transition-opacity duration-300`} />

                      {/* Icon container */}
                      <div className="w-14 h-14 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-center mb-6 shadow-md group-hover:scale-110 transition-transform duration-300">
                        {iconMap[v.icon] ? iconMap[v.icon](theme.iconColor) : <FaLeaf className={`text-3xl ${theme.iconColor}`} />}
                      </div>

                      <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3 tracking-tight">
                        {v.title}
                      </h3>
                      
                      <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed font-normal">
                        {v.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* ── 6. Leadership & Expedition Curators (Team Section) ── */}
        <section className="py-24 px-4 lg:px-8 bg-slate-100/60 dark:bg-slate-900/30 border-b border-slate-200/60 dark:border-slate-800/60">
          <div className="max-w-[1440px] mx-auto">
            <div className="text-center mb-16 max-w-2xl mx-auto">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-600 dark:text-blue-400 text-xs font-bold uppercase tracking-widest mb-3">
                <FaCompass className="text-xs" />
                <span>{t.aboutPage?.teamTag || "MEET THE EXPERTS"}</span>
              </div>
              <h2 className="text-3xl sm:text-5xl font-black text-gray-900 dark:text-white tracking-tight mb-4">
                {t.aboutPage?.teamTitle || "Leadership"}{" "}
                <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  {t.aboutPage?.teamTitleHighlight || "Team"}
                </span>
              </h2>
              <p className="text-slate-600 dark:text-slate-400 text-base">
                {t.aboutPage?.teamSubtitle || "The passionate minds behind Terravo's world-class itineraries and sustainable travel expeditions."}
              </p>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="bg-white dark:bg-slate-950 rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 animate-pulse">
                    <div className="h-80 bg-slate-200 dark:bg-slate-800" />
                    <div className="p-6 space-y-3">
                      <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/3" />
                      <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded w-1/2" />
                      <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-full" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {teamMembers.map((member: any) => (
                  <div
                    key={member.id}
                    className="group bg-white dark:bg-slate-900 rounded-3xl overflow-hidden border border-slate-200/80 dark:border-white/[0.08] shadow-md hover:shadow-2xl hover:border-blue-500/50 hover:shadow-blue-500/10 transition-all duration-500 flex flex-col premium-card"
                  >
                    {/* Portrait Image Container */}
                    <div className="h-80 w-full overflow-hidden relative bg-slate-900">
                      <img
                        className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-700 ease-out"
                        src={member.image}
                        alt={member.name}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                      
                      {/* Social floating links on hover */}
                      <div className="absolute top-4 right-4 flex flex-col gap-2 translate-x-12 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all duration-300">
                        <a
                          href="https://linkedin.com"
                          target="_blank"
                          rel="noreferrer"
                          className="w-8 h-8 rounded-full bg-white/90 dark:bg-slate-900/90 text-blue-600 dark:text-blue-400 flex items-center justify-center text-xs shadow-md hover:bg-blue-600 hover:text-white transition-colors"
                          aria-label="LinkedIn"
                        >
                          <FaLinkedinIn />
                        </a>
                        <a
                          href="https://twitter.com"
                          target="_blank"
                          rel="noreferrer"
                          className="w-8 h-8 rounded-full bg-white/90 dark:bg-slate-900/90 text-sky-500 flex items-center justify-center text-xs shadow-md hover:bg-sky-500 hover:text-white transition-colors"
                          aria-label="Twitter"
                        >
                          <FaTwitter />
                        </a>
                        <a
                          href={`mailto:info@terravo.com`}
                          className="w-8 h-8 rounded-full bg-white/90 dark:bg-slate-900/90 text-slate-700 dark:text-slate-300 flex items-center justify-center text-xs shadow-md hover:bg-slate-700 hover:text-white transition-colors"
                          aria-label="Email"
                        >
                          <FaEnvelope />
                        </a>
                      </div>
                    </div>

                    {/* Member Info */}
                    <div className="p-7 flex-1 flex flex-col justify-between">
                      <div>
                        <span className="inline-block px-3 py-1 rounded-full text-[11px] font-bold text-blue-600 dark:text-blue-400 bg-blue-500/10 border border-blue-500/20 uppercase tracking-wider mb-2">
                          {member.role}
                        </span>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                          {member.name}
                        </h3>
                        <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed font-light">
                          {member.bio}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* ── 7. Call To Action Invitation (Soar with Terravo) ── */}
        <section className="py-20 px-4 lg:px-8 bg-white dark:bg-slate-950 relative overflow-hidden">
          <div className="max-w-5xl mx-auto relative rounded-3xl p-10 sm:p-14 overflow-hidden border border-blue-500/20 dark:border-blue-400/20 bg-gradient-to-br from-blue-600/10 via-indigo-600/5 to-purple-600/10 dark:from-blue-950/40 dark:via-indigo-950/30 dark:to-slate-950 shadow-2xl text-center">
            {/* Ambient glows */}
            <div className="absolute -top-24 -left-24 w-72 h-72 bg-blue-500/20 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 -right-24 w-72 h-72 bg-purple-500/20 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 max-w-3xl mx-auto">
              <div className="w-14 h-14 mx-auto mb-6 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center text-2xl shadow-lg shadow-blue-500/30">
                <FaCompass />
              </div>

              <h2 className="text-3xl sm:text-5xl font-black text-gray-900 dark:text-white tracking-tight mb-4">
                Ready to Soar Above the Ordinary?
              </h2>

              <p className="text-slate-600 dark:text-slate-300 text-base sm:text-lg leading-relaxed mb-8 max-w-2xl mx-auto">
                Begin your bespoke, regenerative expedition with Terravo today. Untamed wilderness, five-star sanctuaries, and lifelong memories await.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-4">
                <Link
                  href="/packages"
                  className="px-8 py-3.5 rounded-full text-sm font-bold text-white shadow-xl shadow-blue-600/25 hover:shadow-blue-600/40 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 flex items-center gap-2.5"
                  style={{
                    background: "linear-gradient(135deg, #2563eb 0%, #4f46e5 100%)",
                  }}
                >
                  <FaCompass className="text-sm" />
                  <span>Explore Curated Packages</span>
                  <FaArrowRight className="text-xs" />
                </Link>

                <Link
                  href="/transport"
                  className="px-8 py-3.5 rounded-full text-sm font-bold text-slate-700 dark:text-slate-200 bg-white/80 dark:bg-white/[0.06] hover:bg-slate-100 dark:hover:bg-white/[0.1] border border-slate-200 dark:border-white/[0.08] backdrop-blur-md transition-all duration-300"
                >
                  Private Charters &amp; Transport
                </Link>
              </div>
            </div>
          </div>
        </section>

        <BackToTop />
        <Footer />
      </div>
    </PageTransition>
  );
};

export default AboutPage;
