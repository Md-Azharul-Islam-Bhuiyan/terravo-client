'use client'

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  FaFacebookF,
  FaInstagram,
  FaTwitter,
  FaYoutube,
  FaPaperPlane,
  FaCheckCircle,
  FaInfoCircle,
  FaExclamationCircle,
  FaSpinner,
  FaTimes,
  FaHeart,
} from "react-icons/fa";
import { HiArrowRight } from "react-icons/hi";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { Api } from "@/lib/api/apiClient";
import logo from "@/assets/terravo2.png";

/* ── Premium Footer Keyframes ── */
const footerKeyframes = `
@keyframes footerGlowPulse {
  0%, 100% { opacity: 0.5; transform: scale(1); }
  50% { opacity: 0.8; transform: scale(1.15); }
}
@keyframes footerShimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}
`;

const Footer = () => {
  const { t } = useTranslation();
  const [mounted, setMounted] = useState(false);
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "info" | "error";
    message: string;
  } | null>(null);
  const [focusedInput, setFocusedInput] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (status) {
      const timer = setTimeout(() => {
        setStatus(null);
      }, 7000);
      return () => clearTimeout(timer);
    }
  }, [status]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setStatus({ type: "error", message: "Please enter your email address." });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      setStatus({ type: "error", message: "Please enter a valid email address." });
      return;
    }

    try {
      setSubmitting(true);
      const res = await Api.subscribeNewsletter(trimmedEmail);
      if (res?.isNew) {
        setStatus({
          type: "success",
          message: "Thank you for subscribing to our newsletter!",
        });
      } else {
        setStatus({
          type: "info",
          message: "You are already subscribed to our newsletter.",
        });
      }
      setEmail("");
    } catch (err: any) {
      setStatus({
        type: "error",
        message: err?.message || "Failed to subscribe. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const socialLinks = [
    { icon: FaFacebookF, label: "Facebook", hoverColor: "hover:bg-blue-600 hover:border-blue-600 hover:text-white hover:shadow-blue-600/30" },
    { icon: FaInstagram, label: "Instagram", hoverColor: "hover:bg-gradient-to-tr hover:from-purple-600 hover:via-pink-600 hover:to-orange-500 hover:border-pink-500 hover:text-white hover:shadow-pink-500/30" },
    { icon: FaTwitter, label: "Twitter", hoverColor: "hover:bg-sky-500 hover:border-sky-500 hover:text-white hover:shadow-sky-500/30" },
    { icon: FaYoutube, label: "YouTube", hoverColor: "hover:bg-red-600 hover:border-red-600 hover:text-white hover:shadow-red-600/30" },
  ];

  return (
    <>
      <style>{footerKeyframes}</style>
      <footer className="w-full bg-white dark:bg-slate-950 text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-900 relative overflow-hidden">

        {/* ═══════════ Newsletter CTA Banner ═══════════ */}
        <div className="px-4 lg:px-8 pt-16 pb-0">
          <div className="max-w-[1440px] mx-auto">
            <div className="relative bg-white/70 dark:bg-white/[0.02] backdrop-blur-2xl border border-slate-200/60 dark:border-white/[0.05] p-8 md:p-12 rounded-[32px] overflow-hidden shadow-lg shadow-slate-900/[0.04] dark:shadow-black/20">
              {/* Animated Ambient Glows */}
              <div
                className="absolute -top-16 -right-16 w-52 h-52 rounded-full pointer-events-none"
                style={{
                  background: 'radial-gradient(circle, rgba(59,130,246,0.18) 0%, transparent 70%)',
                  animation: 'footerGlowPulse 4s ease-in-out infinite',
                }}
              />
              <div
                className="absolute -bottom-16 -left-16 w-52 h-52 rounded-full pointer-events-none"
                style={{
                  background: 'radial-gradient(circle, rgba(168,85,247,0.12) 0%, transparent 70%)',
                  animation: 'footerGlowPulse 5s ease-in-out infinite 1.5s',
                }}
              />

              <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-8">
                <div className="max-w-xl text-center lg:text-left">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-500 text-[11px] font-bold uppercase tracking-widest mb-4">
                    <FaPaperPlane size={10} />
                    <span>Newsletter</span>
                  </div>
                  <h3 className="text-2xl md:text-3xl font-black text-gray-900 dark:text-white mb-2 tracking-tight">
                    {t.footer.newsletterTitle}
                  </h3>
                  <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
                    {t.footer.newsletterSubtitle}
                  </p>
                </div>
                <div className="w-full lg:w-auto flex flex-col items-stretch sm:items-end gap-2">
                  <form onSubmit={handleSubmit} className="w-full lg:w-auto flex flex-col sm:flex-row gap-3">
                    <div className="relative">
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (status) setStatus(null);
                        }}
                        onFocus={() => setFocusedInput(true)}
                        onBlur={() => setFocusedInput(false)}
                        disabled={submitting}
                        placeholder={t.footer.emailPlaceholder}
                        className={`px-5 py-3.5 bg-white/60 dark:bg-white/[0.04] border rounded-2xl text-sm font-medium text-gray-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none w-full sm:w-auto sm:min-w-[280px] disabled:opacity-60 transition-all duration-300 backdrop-blur-sm ${
                          focusedInput
                            ? 'border-blue-400/50 dark:border-blue-400/30 ring-[3px] ring-blue-500/10 shadow-sm shadow-blue-500/5'
                            : 'border-slate-200/70 dark:border-white/[0.06] hover:border-slate-300 dark:hover:border-white/[0.1]'
                        }`}
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="relative flex items-center justify-center gap-2 px-7 py-3.5 text-white font-bold text-sm rounded-2xl shadow-lg shadow-blue-600/20 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer overflow-hidden group transition-all duration-300 hover:shadow-blue-600/30 hover:-translate-y-0.5 active:translate-y-0"
                      style={{
                        background: 'linear-gradient(135deg, #3b82f6 0%, #6366f1 50%, #3b82f6 100%)',
                        backgroundSize: '200% 100%',
                      }}
                      onMouseEnter={(e) => { e.currentTarget.style.backgroundPosition = '100% 0'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.backgroundPosition = '0% 0'; }}
                    >
                      <div
                        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                        style={{
                          background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.15) 50%, transparent 100%)',
                          backgroundSize: '200% 100%',
                          animation: 'footerShimmer 2s ease-in-out infinite',
                        }}
                      />
                      {submitting ? (
                        <>
                          <FaSpinner className="animate-spin relative z-10" size={14} />
                          <span className="relative z-10">Subscribing...</span>
                        </>
                      ) : (
                        <>
                          <span className="relative z-10">{t.footer.subscribeBtn}</span>
                          <FaPaperPlane size={12} className="relative z-10 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-300" />
                        </>
                      )}
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ═══════════ Main Footer Content ═══════════ */}
        <div className="px-4 lg:px-8 pt-16 pb-8">
          <div className="max-w-[1440px] mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 mb-14">
              {/* ── Brand Column ── */}
              <div className="lg:col-span-2">
                <Link href="/" className="flex items-center gap-2.5 mb-5 group">
                  <div className="relative">
                    <div className="absolute inset-0 bg-gradient-to-tr from-blue-500 via-indigo-500 to-purple-500 rounded-xl blur-lg opacity-0 group-hover:opacity-30 transition-opacity duration-500" />
                    <div className="relative w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-500 to-rose-500 p-0.5 flex items-center justify-center shadow-lg shadow-blue-500/20">
                      <div className="w-full h-full bg-white dark:bg-slate-950 rounded-[10px] flex items-center justify-center overflow-hidden">
                        <img src={logo.src} alt="Terravo logo" className="w-full h-full rounded-lg object-cover" />
                      </div>
                    </div>
                  </div>
                  <span className="text-2xl font-black tracking-wider text-gray-900 dark:text-white">
                    TERRAVO<span className="bg-gradient-to-r from-blue-500 to-indigo-500 bg-clip-text text-transparent">.</span>
                  </span>
                </Link>
                <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed mb-7 max-w-sm">
                  {t.footer.brandDesc}
                </p>
                {/* Social Links */}
                <div className="flex items-center gap-2.5">
                  {socialLinks.map(({ icon: Icon, label, hoverColor }) => (
                    <a
                      key={label}
                      href="#"
                      aria-label={label}
                      className={`w-10 h-10 rounded-2xl bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200/60 dark:border-white/[0.06] flex items-center justify-center text-slate-500 dark:text-slate-400 transition-all duration-300 hover:scale-110 hover:shadow-lg backdrop-blur-sm ${hoverColor}`}
                    >
                      <Icon size={14} />
                    </a>
                  ))}
                </div>
              </div>

              {/* ── Link Columns ── */}
              {[
                {
                  title: t.footer.destinationsCol,
                  links: [
                    { label: "United States", href: "/packages" },
                    { label: "French Polynesia", href: "/packages" },
                    { label: "Canada Rockies", href: "/packages" },
                    { label: "Halong Bay, Vietnam", href: "/packages" },
                    { label: "Dolomites, Italy", href: "/packages" },
                  ],
                },
                {
                  title: t.footer.servicesCol,
                  links: [
                    { label: t.footer.luxuryPackages, href: "/packages" },
                    { label: t.footer.rentCar, href: "/transport" },
                    { label: t.footer.resortReservations, href: "/packages" },
                    { label: t.footer.customItineraries, href: "/about" },
                    { label: t.footer.travelInsurance, href: "/blog" },
                  ],
                },
                {
                  title: t.footer.companyCol,
                  links: [
                    { label: t.footer.aboutUs, href: "/about" },
                    { label: t.footer.travelBlog, href: "/blog" },
                    { label: t.footer.careers, href: "/about" },
                    { label: t.footer.sustainability, href: "/about" },
                    { label: t.footer.contactSupport, href: "/about" },
                  ],
                },
              ].map((column) => (
                <div key={column.title}>
                  <h4 className="text-gray-900 dark:text-white font-bold text-[13px] uppercase tracking-[0.15em] mb-5 flex items-center gap-2">
                    <span className="w-5 h-0.5 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full" />
                    {column.title}
                  </h4>
                  <ul className="space-y-3 text-sm">
                    {column.links.map((link) => (
                      <li key={link.label}>
                        <Link
                          href={link.href}
                          className="group/link flex items-center gap-0 hover:gap-2 text-slate-500 dark:text-slate-400 hover:text-blue-500 dark:hover:text-blue-400 transition-all duration-300"
                        >
                          <HiArrowRight
                            size={12}
                            className="opacity-0 -translate-x-2 group-hover/link:opacity-100 group-hover/link:translate-x-0 transition-all duration-300 text-blue-500 flex-shrink-0"
                          />
                          <span>{link.label}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            {/* ── Bottom Bar ── */}
            <div className="pt-8 border-t border-slate-200/40 dark:border-white/[0.04]">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400 dark:text-slate-500">
                <p className="flex items-center gap-1.5">
                  {t.footer.copyright.replace('{year}', new Date().getFullYear().toString())}
                  <span className="mx-1.5 text-slate-300 dark:text-slate-700">·</span>
                  <span className="flex items-center gap-1">
                    Made with <FaHeart size={9} className="text-rose-400" /> for explorers
                  </span>
                </p>
                <div className="flex items-center gap-5">
                  {[
                    { label: t.footer.privacyPolicy },
                    { label: t.footer.termsOfService },
                    { label: t.footer.cookieSettings },
                  ].map((item) => (
                    <a
                      key={item.label}
                      href="#"
                      className="hover:text-slate-600 dark:hover:text-slate-300 transition-colors relative after:absolute after:bottom-0 after:left-0 after:w-0 after:h-px after:bg-blue-500 hover:after:w-full after:transition-all after:duration-300"
                    >
                      {item.label}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Floating Toast Notification rendered into body via portal */}
        {mounted && status && createPortal(
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-6 right-6 z-[99999] max-w-sm sm:max-w-md flex items-center gap-3.5 p-4 rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl border border-slate-200/60 dark:border-white/[0.06] shadow-[0_16px_48px_-8px_rgba(0,0,0,0.15)] dark:shadow-[0_16px_48px_-8px_rgba(0,0,0,0.5)] transition-all duration-300 animate-fade-in"
          >
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                status.type === "success"
                  ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 ring-1 ring-emerald-500/25"
                  : status.type === "info"
                  ? "bg-blue-500/10 text-blue-600 dark:text-blue-400 ring-1 ring-blue-500/25"
                  : "bg-rose-500/10 text-rose-600 dark:text-rose-400 ring-1 ring-rose-500/25"
              }`}
            >
              {status.type === "success" && <FaCheckCircle size={18} />}
              {status.type === "info" && <FaInfoCircle size={18} />}
              {status.type === "error" && <FaExclamationCircle size={18} />}
            </div>

            <div className="flex-1 min-w-0 pr-1">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                {status.type === "success"
                  ? "Subscription Confirmed"
                  : status.type === "info"
                  ? "Newsletter Notice"
                  : "Subscription Error"}
              </p>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 mt-0.5 leading-snug">
                {status.message}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setStatus(null)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] transition flex-shrink-0 cursor-pointer"
              aria-label="Dismiss notification"
            >
              <FaTimes size={13} />
            </button>
          </div>,
          document.body
        )}
      </footer>
    </>
  );
};

export default Footer;
