'use client'

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { FaCheckCircle, FaAward, FaUsers, FaGlobe } from "react-icons/fa";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { Api } from "@/lib/api/apiClient";
import AnimatedCounter from "@/components/common/AnimatedCounter";

const About = () => {
  const { t } = useTranslation();
  const [features, setFeatures] = useState<string[]>([]);
  const [stats, setStats] = useState<{ label: string; value: string }[]>([]);
  const [heroImage, setHeroImage] = useState("https://images.pexels.com/photos/4390720/pexels-photo-4390720.jpeg?auto=compress&cs=tinysrgb&w=1260");
  const [experienceYears, setExperienceYears] = useState("12+");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchContent() {
      const data = await Api.getSiteContent("about");
      if (data) {
        for (const item of data) {
          if (item.key === "features") setFeatures(item.value as string[]);
          if (item.key === "stats") setStats(item.value as { label: string; value: string }[]);
          if (item.key === "heroImage") setHeroImage(item.value as string);
          if (item.key === "experienceYears") setExperienceYears(item.value as string);
        }
      }
      setLoading(false);
    }
    fetchContent();
  }, []);

  return (
    <section className="w-full py-20 px-4 lg:px-8 bg-slate-100 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 relative overflow-hidden">
      <div className="max-w-[1440px] mx-auto grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
        {/* Left Column - Image with Overlay Experience Badge */}
        <div data-aos="fade-right" className="relative">
          <div className="relative h-[380px] sm:h-[450px] w-full rounded-3xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800">
            <img
              className="w-full h-full object-cover"
              src={heroImage}
              alt="About Terravo Experience"
            />
            <div className="absolute inset-0 bg-gradient-to-tr from-white/80 dark:from-slate-950/80 via-transparent to-transparent"></div>
          </div>

          {/* Floating Stats Badge */}
          <div className="absolute -bottom-6 -right-2 sm:bottom-6 sm:-right-6 bg-white/90 dark:bg-slate-950/90 backdrop-blur-xl border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-2xl flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 text-2xl">
              <FaAward />
            </div>
            <div>
              <span className="block text-2xl font-black text-gray-900 dark:text-white">
                <AnimatedCounter value={experienceYears} /> {t.aboutSection.stat3Label}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">{t.aboutSection.subtitle.slice(0, 30)}...</span>
            </div>
          </div>
        </div>

        {/* Right Column - Text & Feature Bullet Points */}
        <div data-aos="fade-left" className="flex flex-col justify-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-600 dark:text-blue-400 text-xs font-bold uppercase tracking-widest mb-4 w-fit">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
            <span>{t.aboutSection.tag}</span>
          </div>
          
          <h2 className="text-3xl sm:text-5xl font-black text-gray-900 dark:text-white tracking-tight mb-6 leading-tight">
            We Make Every Expedition{" "}
            <span className="bg-gradient-to-r from-blue-600 via-indigo-500 to-cyan-400 bg-clip-text text-transparent">
              Unforgettable
            </span>
          </h2>
          
          <p className="text-slate-600 dark:text-slate-300 text-base leading-relaxed mb-6 font-normal">
            {t.aboutSection.subtitle}
          </p>

          {/* Feature List */}
          {loading ? (
            <div className="space-y-3 mb-8">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-3 animate-pulse">
                  <div className="w-5 h-5 rounded-full bg-slate-200 dark:bg-slate-800"></div>
                  <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-3/4"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-3 mb-8">
              {features.map((feature, i) => (
                <div key={i} className="flex items-center gap-3">
                  <FaCheckCircle className="text-blue-500 text-lg flex-shrink-0" />
                  <span className="text-slate-800 dark:text-slate-200 text-sm font-semibold">{feature}</span>
                </div>
              ))}
            </div>
          )}

          {/* Stats Bar */}
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 p-4 bg-white dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 mb-8 animate-pulse">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-12 bg-slate-200 dark:bg-slate-800 rounded"></div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 p-5 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl rounded-2xl border border-slate-200/80 dark:border-white/[0.08] shadow-sm mb-8">
              {stats.map((stat, i) => (
                <div key={i} className={`text-center ${i === 1 ? 'border-x border-slate-200 dark:border-slate-800 px-2' : ''} ${i === 2 ? 'col-span-2 sm:col-span-1' : ''}`}>
                  <span className="block text-2xl font-black bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                    <AnimatedCounter value={stat.value} />
                  </span>
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{stat.label}</span>
                </div>
              ))}
            </div>
          )}

          <Link
            href="/about"
            className="w-fit px-8 py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold rounded-xl shadow-lg shadow-blue-600/30 hover:scale-105 active:scale-95 transition-all"
          >
            {t.aboutSection.learnMore}
          </Link>
        </div>
      </div>
    </section>
  );
};

export default About;
