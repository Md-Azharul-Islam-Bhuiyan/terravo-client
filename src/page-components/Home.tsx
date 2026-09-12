'use client'

import React, { useEffect, useState } from "react";
import Navbar from "@/components/common/Navbar";
import Topbar from "@/components/common/Topbar";
import Hero from "@/components/homepage/Hero";
import {
  IoIosArrowDropleftCircle,
  IoIosArrowDroprightCircle,
} from "react-icons/io";
import FeatureCards from "@/components/homepage/FeatureCards";
import Offer from "@/components/homepage/Offer";
import ProductShowcase from "@/components/homepage/ProductShowcase";
import About from "@/components/homepage/About";
import Blog from "@/components/homepage/Blog";
import Footer from "@/components/common/Footer";
import BackToTop from "@/components/common/BackToTop";
import PageTransition from "@/components/common/PageTransition";
import Aos from "aos";
import "aos/dist/aos.css";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { Api } from "@/lib/api/apiClient";

interface Card {
  id: number;
  title: string;
  content: string;
  imgUrl: string;
  country: string;
  active: boolean;
}

const Home = () => {
  const { t } = useTranslation();
  const [cardsData, setCardsData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const slideLeft = () => {
    const slider = document.getElementById("slider");
    if (slider) {
      slider.scrollBy({ left: -360, behavior: "smooth" });
    }
  };

  const slideRight = () => {
    const slider = document.getElementById("slider");
    if (slider) {
      slider.scrollBy({ left: 360, behavior: "smooth" });
    }
  };

  useEffect(() => {
    Aos.init({ duration: 1000, once: true });

    async function loadTransportFleet() {
      const data = await Api.getTransports();
      if (data && data.length > 0) {
        setCardsData(data);
      }
      setLoading(false);
    }
    loadTransportFleet();
  }, []);

  return (
    <PageTransition>
    <div id="main-content" className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      <Topbar />
      <Navbar />
      <Hero />
      
      {/* Most Visited Destinations Section */}
      <section className="py-20 bg-slate-100 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 relative">
        <div className="max-w-[1440px] mx-auto px-4 lg:px-8">
          <div
            data-aos="fade-up"
            className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6"
          >
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-600 dark:text-blue-400 text-xs font-bold uppercase tracking-widest mb-3">
                <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                <span>Private Fleet &amp; Expedition Mobility</span>
              </div>
              <h2 className="text-3xl sm:text-5xl font-black text-gray-900 dark:text-white tracking-tight leading-tight">
                Explore in{" "}
                <span className="bg-gradient-to-r from-blue-600 via-indigo-500 to-cyan-400 bg-clip-text text-transparent">
                  Sovereign Comfort
                </span>
              </h2>
              <p className="text-slate-600 dark:text-slate-400 text-base mt-2 max-w-xl font-normal">
                Chauffeur-driven luxury sedans, all-terrain 4x4 expedition vehicles, and executive charters tailored for your journey.
              </p>
            </div>

            {/* Slider Controls & View All Link */}
            <div className="flex items-center gap-3">
              <a
                href="/transport"
                className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2.5 bg-white dark:bg-slate-950 hover:bg-blue-600 border border-slate-200 dark:border-slate-800 hover:border-blue-500 text-slate-700 dark:text-slate-300 hover:text-white rounded-2xl text-xs font-bold shadow-md transition-all"
              >
                {t.nav.transport}
              </a>

              <button
                onClick={slideLeft}
                aria-label="Slide Left"
                className="w-12 h-12 rounded-2xl bg-white dark:bg-slate-950 hover:bg-blue-600 border border-slate-200 dark:border-slate-800 hover:border-blue-500 text-slate-700 dark:text-slate-300 hover:text-white flex items-center justify-center shadow-lg transition-all hover:scale-105 active:scale-95 group"
              >
                <IoIosArrowDropleftCircle size={28} className="group-hover:scale-110 transition-transform" />
              </button>
              
              <button
                onClick={slideRight}
                aria-label="Slide Right"
                className="w-12 h-12 rounded-2xl bg-white dark:bg-slate-950 hover:bg-blue-600 border border-slate-200 dark:border-slate-800 hover:border-blue-500 text-slate-700 dark:text-slate-300 hover:text-white flex items-center justify-center shadow-lg transition-all hover:scale-105 active:scale-95 group"
              >
                <IoIosArrowDroprightCircle size={28} className="group-hover:scale-110 transition-transform" />
              </button>
            </div>
          </div>

          {/* Feature Cards Container */}
          <div className="w-full">
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="bg-white dark:bg-slate-950 rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 animate-pulse">
                    <div className="h-[200px] bg-slate-200 dark:bg-slate-800"></div>
                    <div className="p-6 space-y-3">
                      <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/3"></div>
                      <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded w-3/4"></div>
                      <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-full"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <FeatureCards data={cardsData} />
            )}
          </div>
        </div>
      </section>

      <Offer />
      <ProductShowcase />
      <About />
      <Blog />
      <BackToTop />
      <Footer />
    </div>
    </PageTransition>
  );
};

export default Home;
