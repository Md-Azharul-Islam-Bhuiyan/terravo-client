"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AiOutlineClose } from "react-icons/ai";
import { HiMenuAlt3 } from "react-icons/hi";
import { FaCompass } from "react-icons/fa";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import logo from "@/assets/terravo2.png";
import ThemeToggle from "./ThemeToggle";

/* ── Inline keyframes for premium animations ── */
const navKeyframes = `
@keyframes navShimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}
@keyframes navDrawerBackdropIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
@keyframes navItemSlideIn {
  from { opacity: 0; transform: translateX(16px); }
  to { opacity: 1; transform: translateX(0); }
}
`;

const Navbar = () => {
  const [nav, setNav] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const { t } = useTranslation();

  // Sliding indicator refs
  const navContainerRef = useRef<HTMLUListElement>(null);
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const [indicator, setIndicator] = useState({ left: 0, width: 0, opacity: 0 });

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleNav = () => {
    setNav(!nav);
  };

  const navLinks = React.useMemo(
    () => [
      { name: t.nav.home, href: "/" },
      { name: t.nav.packages, href: "/packages" },
      { name: t.nav.transport, href: "/transport" },
      { name: t.nav.shop, href: "/shop" },
      { name: t.nav.about, href: "/about" },
      { name: t.nav.blog, href: "/blog" },
    ],
    [t.nav.home, t.nav.packages, t.nav.transport, t.nav.shop, t.nav.about, t.nav.blog]
  );

  // Calculate sliding indicator position
  const updateIndicator = useCallback(() => {
    const activeIndex = navLinks.findIndex((link) => link.href === pathname);
    if (activeIndex === -1 || !navContainerRef.current || !linkRefs.current[activeIndex]) {
      setIndicator((prev) => (prev.opacity === 0 ? prev : { ...prev, opacity: 0 }));
      return;
    }
    const container = navContainerRef.current;
    const activeLink = linkRefs.current[activeIndex];
    if (!activeLink) return;

    const containerRect = container.getBoundingClientRect();
    const linkRect = activeLink.getBoundingClientRect();
    const newLeft = linkRect.left - containerRect.left;
    const newWidth = linkRect.width;

    setIndicator((prev) => {
      if (prev.left === newLeft && prev.width === newWidth && prev.opacity === 1) {
        return prev;
      }
      return {
        left: newLeft,
        width: newWidth,
        opacity: 1,
      };
    });
  }, [pathname, navLinks]);

  useEffect(() => {
    updateIndicator();
    window.addEventListener("resize", updateIndicator);
    return () => window.removeEventListener("resize", updateIndicator);
  }, [updateIndicator]);

  // Re-measure after fonts load
  useEffect(() => {
    if (typeof document !== "undefined" && document.fonts) {
      document.fonts.ready.then(() => updateIndicator());
    }
  }, [updateIndicator]);

  return (
    <>
      <style>{navKeyframes}</style>
      <nav
        className={`sticky top-0 z-50 transition-all duration-500 ${
          scrolled
            ? "bg-white/85 dark:bg-slate-950/85 backdrop-blur-2xl border-b border-slate-200/60 dark:border-white/[0.04] shadow-[0_8px_32px_-8px_rgba(0,0,0,0.08)] dark:shadow-[0_8px_32px_-8px_rgba(0,0,0,0.4)] py-2.5"
            : "bg-white dark:bg-slate-950 py-3.5 border-b border-slate-100 dark:border-slate-900"
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-4 lg:px-8 flex justify-between items-center">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-tr from-blue-500 via-indigo-500 to-purple-500 rounded-xl blur-lg opacity-0 group-hover:opacity-30 transition-opacity duration-500" />
              <div className="relative w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-500 to-rose-500 p-0.5 flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:shadow-blue-500/40 group-hover:scale-105 transition-all duration-300">
                <div className="w-full h-full bg-white dark:bg-slate-950 rounded-[10px] flex items-center justify-center overflow-hidden">
                  <img
                    src={logo.src}
                    alt="Terravo logo"
                    className="w-full h-full rounded-lg object-cover"
                  />
                </div>
              </div>
            </div>
            <span className="text-2xl font-black tracking-wider text-gray-900 dark:text-white font-sans">
              TERRAVO
              <span className="bg-gradient-to-r from-blue-500 to-indigo-500 bg-clip-text text-transparent">
                .
              </span>
            </span>
          </Link>

          {/* Desktop Navigation Links with Sliding Indicator */}
          <ul
            ref={navContainerRef}
            className="hidden md:flex items-center gap-0.5 relative bg-white/60 dark:bg-white/[0.03] backdrop-blur-xl p-1.5 rounded-full border border-slate-200/60 dark:border-white/[0.05] shadow-sm shadow-slate-900/[0.03]"
          >
            {/* Animated Sliding Pill Indicator */}
            <div
              className="absolute top-1.5 h-[calc(100%-12px)] rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 shadow-lg shadow-blue-600/25 dark:shadow-blue-500/20 pointer-events-none"
              style={{
                left: `${indicator.left}px`,
                width: `${indicator.width}px`,
                opacity: indicator.opacity,
                transition:
                  "left 0.4s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.35s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.3s ease",
              }}
            />

            {navLinks.map((link, idx) => {
              const isActive = pathname === link.href;
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    ref={(el) => {
                      linkRefs.current[idx] = el;
                    }}
                    className={`relative z-10 px-5 py-2 rounded-full text-[13px] font-semibold transition-all duration-300 inline-block ${
                      isActive
                        ? "text-white"
                        : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/60 dark:hover:bg-white/[0.04]"
                    }`}
                  >
                    {link.name}
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* Action Buttons */}
          <div className="hidden lg:flex items-center gap-3">
            <ThemeToggle />
            <Link
              href="/packages"
              className="relative group px-6 py-2.5 text-sm font-bold text-white rounded-full overflow-hidden transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/30 hover:-translate-y-0.5 active:translate-y-0"
              style={{
                background:
                  "linear-gradient(135deg, #3b82f6 0%, #6366f1 50%, #3b82f6 100%)",
                backgroundSize: "200% 100%",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundPosition = "100% 0";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundPosition = "0% 0";
              }}
            >
              {/* Shimmer overlay */}
              <div
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                style={{
                  background:
                    "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.15) 50%, transparent 100%)",
                  backgroundSize: "200% 100%",
                  animation: "navShimmer 2s ease-in-out infinite",
                }}
              />
              <span className="relative z-10 flex items-center gap-2">
                <FaCompass
                  size={14}
                  className="group-hover:rotate-45 transition-transform duration-500"
                />
                {t.nav.exploreTrips}
              </span>
            </Link>
          </div>

          {/* Mobile Hamburger Toggle */}
          <div className="flex items-center gap-2 md:hidden">
            <ThemeToggle />
            <button
              type="button"
              onClick={handleNav}
              aria-label={
                nav ? "Close navigation menu" : "Open navigation menu"
              }
              className="cursor-pointer text-slate-600 dark:text-slate-200 hover:text-gray-900 dark:hover:text-white p-2.5 rounded-2xl bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200/60 dark:border-white/[0.06] hover:bg-slate-200/80 dark:hover:bg-white/[0.08] focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200 backdrop-blur-sm"
            >
              <div className="relative w-6 h-6 flex items-center justify-center">
                <HiMenuAlt3
                  size={22}
                  className={`absolute transition-all duration-300 ${
                    nav
                      ? "rotate-90 scale-0 opacity-0"
                      : "rotate-0 scale-100 opacity-100"
                  }`}
                />
                <AiOutlineClose
                  size={20}
                  className={`absolute transition-all duration-300 ${
                    nav
                      ? "rotate-0 scale-100 opacity-100"
                      : "-rotate-90 scale-0 opacity-0"
                  }`}
                />
              </div>
            </button>
          </div>

          {/* Mobile Navigation Drawer Overlay */}
          {nav && (
            <div
              className="fixed inset-0 bg-slate-950/40 dark:bg-black/50 backdrop-blur-md z-40 md:hidden"
              style={{
                animation:
                  "navDrawerBackdropIn 0.3s cubic-bezier(0.16,1,0.3,1) forwards",
              }}
              onClick={handleNav}
              aria-hidden="true"
            />
          )}

          {/* Mobile Navigation Drawer */}
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation"
            className={`fixed top-0 right-0 h-full w-[80%] max-w-[320px] bg-white/95 dark:bg-slate-950/95 backdrop-blur-2xl border-l border-slate-200/60 dark:border-white/[0.04] z-50 p-6 transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] flex flex-col justify-between ${
              nav
                ? "translate-x-0 shadow-[−24px_0_80px_-12px_rgba(0,0,0,0.15)]"
                : "translate-x-full"
            }`}
          >
            <div>
              <div className="flex justify-between items-center mb-8 border-b border-slate-200/60 dark:border-white/[0.04] pb-4">
                <Link
                  href="/"
                  onClick={handleNav}
                  className="flex items-center gap-2"
                >
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-500 to-rose-500 p-0.5 flex items-center justify-center shadow-lg shadow-blue-500/20">
                    <div className="w-full h-full bg-white dark:bg-slate-950 rounded-[10px] flex items-center justify-center overflow-hidden">
                      <img
                        src={logo.src}
                        alt="logo"
                        className="w-full h-full rounded-lg object-cover"
                      />
                    </div>
                  </div>
                  <span className="text-xl font-black tracking-wider text-gray-900 dark:text-white">
                    TERRAVO
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={handleNav}
                  aria-label="Close navigation menu"
                  className="p-2 text-slate-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-all"
                >
                  <AiOutlineClose size={20} />
                </button>
              </div>
              <ul className="flex flex-col gap-1.5">
                {navLinks.map((link, idx) => {
                  const isActive = pathname === link.href;
                  return (
                    <li
                      key={link.href}
                      style={{
                        animation: nav
                          ? `navItemSlideIn 0.4s cubic-bezier(0.16,1,0.3,1) ${idx * 60}ms forwards`
                          : "none",
                        opacity: nav ? 0 : 1,
                      }}
                    >
                      <Link
                        href={link.href}
                        onClick={handleNav}
                        className={`block px-4 py-3 rounded-2xl font-semibold text-[15px] transition-all duration-200 ${
                          isActive
                            ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-600/20"
                            : "text-slate-600 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-white/[0.04] hover:text-gray-900 dark:hover:text-white"
                        }`}
                      >
                        {link.name}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
            <div className="pt-6 border-t border-slate-200/60 dark:border-white/[0.04]">
              <Link
                href="/packages"
                onClick={handleNav}
                className="relative block w-full text-center py-3.5 font-bold text-white rounded-2xl overflow-hidden shadow-lg shadow-blue-600/25 group"
                style={{
                  background:
                    "linear-gradient(135deg, #3b82f6 0%, #6366f1 50%, #3b82f6 100%)",
                  backgroundSize: "200% 100%",
                }}
              >
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  style={{
                    background:
                      "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.15) 50%, transparent 100%)",
                    backgroundSize: "200% 100%",
                    animation: "navShimmer 2s ease-in-out infinite",
                  }}
                />
                <span className="relative z-10 flex items-center justify-center gap-2">
                  <FaCompass size={14} />
                  {t.nav.exploreTrips}
                </span>
              </Link>
            </div>
          </div>
        </div>
      </nav>
    </>
  );
};

export default Navbar;
