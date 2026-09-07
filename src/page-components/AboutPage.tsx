'use client'

import React, { useState, useEffect } from "react";
import Topbar from "@/components/common/Topbar";
import Navbar from "@/components/common/Navbar";
import Footer from "@/components/common/Footer";
import BackToTop from "@/components/common/BackToTop";
import Breadcrumb from "@/components/common/Breadcrumb";
import PageTransition from "@/components/common/PageTransition";
import Aos from "aos";
import "aos/dist/aos.css";
import About from "@/components/homepage/About";
import { FaLeaf, FaGlobeAmericas, FaAward, FaHeart } from "react-icons/fa";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { Api } from "@/lib/api/apiClient";

const iconMap: Record<string, React.ReactNode> = {
  FaLeaf: <FaLeaf className="text-3xl text-emerald-400" />,
  FaGlobeAmericas: <FaGlobeAmericas className="text-3xl text-blue-400" />,
  FaAward: <FaAward className="text-3xl text-amber-400" />,
  FaHeart: <FaHeart className="text-3xl text-rose-400" />,
};

const AboutPage = () => {
  const { t } = useTranslation();
  const [teamMembers, setTeamMembers] = useState<any[]>([]);
  const [values, setValues] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      const [membersData, valuesData] = await Promise.all([
        Api.getTeamMembers(),
        Api.getCoreValues(),
      ]);
      if (membersData) setTeamMembers(membersData);
      if (valuesData) setValues(valuesData);
      setLoading(false);
    }
    fetchData();
  }, []);

  useEffect(() => {
    Aos.init({ duration: 800, once: true });
  }, []);

  return (
    <PageTransition>
    <div id="main-content" className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      <Topbar />
      <Navbar />

      {/* Breadcrumb Navigation */}
      <div className="bg-slate-100/60 dark:bg-slate-900/60 border-b border-slate-200/80 dark:border-slate-800/80 py-3 px-4 lg:px-8">
        <div className="max-w-[1440px] mx-auto">
          <Breadcrumb items={[{ label: t.nav.home || "Home", href: "/" }, { label: t.nav.about || "About Us" }]} />
        </div>
      </div>

      {/* Hero Header Banner */}
      <div className="relative py-24 px-4 bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-center overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-900/20 via-transparent to-transparent"></div>
        <div className="relative z-10 max-w-4xl mx-auto">
          <div className="inline-block px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-bold uppercase tracking-widest mb-4">
            {t.aboutPage.tag}
          </div>
          <h1 className="text-4xl sm:text-6xl font-black text-gray-900 dark:text-white tracking-tight mb-6">
            {t.aboutPage.title}
            <span className="gradient-text">{t.aboutPage.titleHighlight}</span>
          </h1>
          <p className="text-slate-700 dark:text-slate-300 text-lg font-light leading-relaxed max-w-2xl mx-auto">
            {t.aboutPage.subtitle}
          </p>
        </div>
      </div>

      {/* About Component */}
      <About />

      {/* Core Values Section */}
      <section className="py-20 px-4 lg:px-8 bg-white dark:bg-slate-950 border-t border-slate-100 dark:border-slate-900">
        <div className="max-w-[1440px] mx-auto">
          <div className="text-center mb-16 max-w-2xl mx-auto">
            <div className="inline-block px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-bold uppercase tracking-widest mb-3">
              {t.aboutPage.valuesTag}
            </div>
            <h2 className="text-3xl sm:text-5xl font-black text-gray-900 dark:text-white tracking-tight mb-4">
              {t.aboutPage.valuesTitle}
              <span className="gradient-text">{t.aboutPage.valuesTitleHighlight}</span>
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-base">
              {t.aboutPage.valuesSubtitle}
            </p>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 rounded-3xl animate-pulse">
                  <div className="w-14 h-14 rounded-2xl bg-slate-200 dark:bg-slate-800 mb-6"></div>
                  <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded w-3/4 mb-3"></div>
                  <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-full"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {values.map((v: any) => (
                <div
                  key={v.id}
                  className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 rounded-3xl hover:border-blue-500/50 shadow-xl transition-all duration-300 hover:-translate-y-2"
                >
                  <div className="w-14 h-14 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-center mb-6">
                    {iconMap[v.icon] || <FaLeaf className="text-3xl text-emerald-400" />}
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">{v.title}</h3>
                  <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed font-light">{v.description}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Team Leadership Section */}
      <section className="py-20 px-4 lg:px-8 bg-slate-100 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
        <div className="max-w-[1440px] mx-auto">
          <div className="text-center mb-16 max-w-2xl mx-auto">
            <div className="inline-block px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-bold uppercase tracking-widest mb-3">
              {t.aboutPage.teamTag}
            </div>
            <h2 className="text-3xl sm:text-5xl font-black text-gray-900 dark:text-white tracking-tight mb-4">
              {t.aboutPage.teamTitle}
              <span className="gradient-text">{t.aboutPage.teamTitleHighlight}</span>
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-base">
              {t.aboutPage.teamSubtitle}
            </p>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-white dark:bg-slate-950 rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 animate-pulse">
                  <div className="h-72 bg-slate-200 dark:bg-slate-800"></div>
                  <div className="p-6 space-y-3">
                    <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/3"></div>
                    <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded w-1/2"></div>
                    <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-full"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {teamMembers.map((member: any) => (
                <div
                  key={member.id}
                  className="group bg-white dark:bg-slate-950 rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 hover:border-blue-500/50 shadow-xl transition-all duration-300"
                >
                  <div className="h-72 w-full overflow-hidden relative">
                    <img
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      src={member.image}
                      alt={member.name}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-white dark:from-slate-950 via-transparent to-transparent"></div>
                  </div>
                  <div className="p-6">
                    <span className="text-xs font-bold text-blue-400 uppercase tracking-wider block mb-1">
                      {member.role}
                    </span>
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">{member.name}</h3>
                    <p className="text-slate-500 dark:text-slate-400 text-sm font-light leading-relaxed">{member.bio}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <BackToTop />
      <Footer />
    </div>
    </PageTransition>
  );
};

export default AboutPage;
