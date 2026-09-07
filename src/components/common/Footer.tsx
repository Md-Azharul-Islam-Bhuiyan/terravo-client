'use client'

import React from "react";
import Link from "next/link";
import {
  FaFacebookF,
  FaInstagram,
  FaTwitter,
  FaYoutube,
  FaCompass,
  FaPaperPlane,
} from "react-icons/fa";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import logo from "@/assets/terravo2.png";

const Footer = () => {
  const { t } = useTranslation();

  return (
    <footer className="w-full bg-white dark:bg-slate-950 text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-900 pt-16 pb-8 px-4 lg:px-8">
      <div className="max-w-[1440px] mx-auto">
        {/* Top Grid: Newsletter Subscription */}
        <div className="bg-gradient-to-r from-blue-900/40 via-indigo-900/30 to-slate-100 dark:to-slate-900 border border-slate-200 dark:border-slate-800 p-8 md:p-12 rounded-3xl mb-16 flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="max-w-xl text-center lg:text-left">
            <h3 className="text-2xl md:text-3xl font-black text-gray-900 dark:text-white mb-2">
              {t.footer.newsletterTitle}
            </h3>
            <p className="text-slate-700 dark:text-slate-300 text-sm font-light">
              {t.footer.newsletterSubtitle}
            </p>
          </div>
          <div className="w-full lg:w-auto flex flex-col sm:flex-row gap-3">
            <input
              type="email"
              placeholder={t.footer.emailPlaceholder}
              className="px-5 py-3.5 bg-white/80 dark:bg-slate-950/80 border border-slate-300/80 dark:border-slate-700/80 rounded-xl text-sm font-medium text-gray-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-blue-500 w-full sm:w-auto sm:min-w-[260px]"
            />
            <button className="flex items-center justify-center gap-2 px-6 py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm rounded-xl shadow-lg shadow-blue-600/30 transition-all">
              <span>{t.footer.subscribeBtn}</span>
              <FaPaperPlane size={12} />
            </button>
          </div>
        </div>

        {/* Main Footer Links */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 mb-12">
          {/* Brand Info Column */}
          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center gap-2.5 mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-500 to-rose-500 p-0.5 flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:scale-105 transition-transform duration-300">
            <div className="w-full h-full bg-white dark:bg-slate-950 rounded-[10px] flex items-center justify-center">
              <img src={logo.src} alt="logo" className="w-full h-full rounded-lg" />
            </div>
          </div>
              <span className="text-2xl font-black tracking-wider text-gray-900 dark:text-white">
                TERRAVO<span className="text-blue-500">.</span>
              </span>
            </Link>
            <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed mb-6 max-w-sm">
              {t.footer.brandDesc}
            </p>
            {/* Social Links */}
            <div className="flex items-center gap-3">
              <a href="#" className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white hover:bg-blue-600 hover:border-blue-600 transition-all">
                <FaFacebookF size={14} />
              </a>
              <a href="#" className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white hover:bg-rose-600 hover:border-rose-600 transition-all">
                <FaInstagram size={14} />
              </a>
              <a href="#" className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white hover:bg-sky-500 hover:border-sky-500 transition-all">
                <FaTwitter size={14} />
              </a>
              <a href="#" className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white hover:bg-red-600 hover:border-red-600 transition-all">
                <FaYoutube size={14} />
              </a>
            </div>
          </div>

          {/* Quick Links Column 1 */}
          <div>
            <h4 className="text-gray-900 dark:text-white font-bold text-sm uppercase tracking-wider mb-4">{t.footer.destinationsCol}</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link href="/packages" className="hover:text-blue-400 transition-colors">United States</Link></li>
              <li><Link href="/packages" className="hover:text-blue-400 transition-colors">French Polynesia</Link></li>
              <li><Link href="/packages" className="hover:text-blue-400 transition-colors">Canada Rockies</Link></li>
              <li><Link href="/packages" className="hover:text-blue-400 transition-colors">Halong Bay, Vietnam</Link></li>
              <li><Link href="/packages" className="hover:text-blue-400 transition-colors">Dolomites, Italy</Link></li>
            </ul>
          </div>

          {/* Quick Links Column 2 */}
          <div>
            <h4 className="text-gray-900 dark:text-white font-bold text-sm uppercase tracking-wider mb-4">{t.footer.servicesCol}</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link href="/packages" className="hover:text-blue-400 transition-colors">{t.footer.luxuryPackages}</Link></li>
              <li><Link href="/transport" className="hover:text-blue-400 transition-colors">{t.footer.rentCar}</Link></li>
              <li><Link href="/packages" className="hover:text-blue-400 transition-colors">{t.footer.resortReservations}</Link></li>
              <li><Link href="/about" className="hover:text-blue-400 transition-colors">{t.footer.customItineraries}</Link></li>
              <li><Link href="/blog" className="hover:text-blue-400 transition-colors">{t.footer.travelInsurance}</Link></li>
            </ul>
          </div>

          {/* Quick Links Column 3 */}
          <div>
            <h4 className="text-gray-900 dark:text-white font-bold text-sm uppercase tracking-wider mb-4">{t.footer.companyCol}</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link href="/about" className="hover:text-blue-400 transition-colors">{t.footer.aboutUs}</Link></li>
              <li><Link href="/blog" className="hover:text-blue-400 transition-colors">{t.footer.travelBlog}</Link></li>
              <li><Link href="/about" className="hover:text-blue-400 transition-colors">{t.footer.careers}</Link></li>
              <li><Link href="/about" className="hover:text-blue-400 transition-colors">{t.footer.sustainability}</Link></li>
              <li><Link href="/about" className="hover:text-blue-400 transition-colors">{t.footer.contactSupport}</Link></li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="pt-8 border-t border-slate-100 dark:border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>{t.footer.copyright.replace('{year}', new Date().getFullYear().toString())}</p>
          <div className="flex items-center gap-6">
            <a href="#" className="hover:text-slate-700 dark:hover:text-slate-300 transition-colors">{t.footer.privacyPolicy}</a>
            <a href="#" className="hover:text-slate-700 dark:hover:text-slate-300 transition-colors">{t.footer.termsOfService}</a>
            <a href="#" className="hover:text-slate-700 dark:hover:text-slate-300 transition-colors">{t.footer.cookieSettings}</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
