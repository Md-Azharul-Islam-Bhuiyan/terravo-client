"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AiOutlineClose } from "react-icons/ai";
import { HiMenuAlt3 } from "react-icons/hi";
import { FaCompass } from "react-icons/fa";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import logo from "@/assets/terravo2.png";
import ThemeToggle from "./ThemeToggle";

const Navbar = () => {
  const [nav, setNav] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const { t } = useTranslation();

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleNav = () => {
    setNav(!nav);
  };

  const navLinks = [
    { name: t.nav.home, href: "/" },
    { name: t.nav.packages, href: "/packages" },
    { name: t.nav.transport, href: "/transport" },
    { name: t.nav.shop, href: "/shop" },
    { name: t.nav.about, href: "/about" },
    { name: t.nav.blog, href: "/blog" },
  ];

  return (
    <nav
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-white/90 dark:bg-slate-950/90 backdrop-blur-xl border-b border-slate-200/80 dark:border-slate-800/80 shadow-2xl py-3"
          : "bg-white dark:bg-slate-950 py-4 border-b border-slate-100 dark:border-slate-900"
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-4 lg:px-8 flex justify-between items-center">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-500 to-rose-500 p-0.5 flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:scale-105 transition-transform duration-300">
            <div className="w-full h-full bg-white dark:bg-slate-950 rounded-[10px] flex items-center justify-center">
              <img
                src={logo.src}
                alt="logo"
                className="w-full h-full rounded-lg"
              />
            </div>
          </div>
          <span className="text-2xl font-black tracking-wider text-gray-900 dark:text-white font-sans">
            TERRAVO<span className="text-blue-500">.</span>
          </span>
        </Link>

        {/* Desktop Navigation Links */}
        <ul className="hidden md:flex items-center gap-1 bg-slate-100/60 dark:bg-slate-900/60 p-1.5 rounded-full border border-slate-200/80 dark:border-slate-800/80">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={`px-5 py-2 rounded-full text-sm font-semibold transition-all duration-300 inline-block ${
                    isActive
                      ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
                      : "text-slate-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800/60"
                  }`}
                >
                  {link.name}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Action Button */}
        <div className="hidden lg:flex items-center gap-4">
          <ThemeToggle />
          <Link
            href="/packages"
            className="px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full hover:shadow-lg hover:shadow-blue-500/30 hover:-translate-y-0.5 transition-all duration-300"
          >
            {t.nav.exploreTrips}
          </Link>
        </div>

        {/* Mobile Hamburger Toggle */}
        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={handleNav}
            aria-label={nav ? "Close navigation menu" : "Open navigation menu"}
            className="cursor-pointer text-slate-600 dark:text-slate-200 hover:text-gray-900 dark:hover:text-white p-2 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {!nav ? <HiMenuAlt3 size={24} /> : <AiOutlineClose size={24} />}
          </button>
        </div>

        {/* Mobile Navigation Drawer Overlay */}
        {nav && (
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 md:hidden animate-fade-in"
            onClick={handleNav}
            aria-hidden="true"
          ></div>
        )}

        {/* Mobile Navigation Drawer */}
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
          className={`fixed top-0 right-0 h-full w-[80%] max-w-[320px] bg-white dark:bg-slate-950 border-l border-slate-200 dark:border-slate-800 z-50 p-6 transition-all duration-300 flex flex-col justify-between ${
            nav ? "translate-x-0 shadow-2xl" : "translate-x-full"
          }`}
        >
          <div>
            <div className="flex justify-between items-center mb-8 border-b border-slate-200 dark:border-slate-800 pb-4">
              <Link
                href="/"
                onClick={handleNav}
                className="flex items-center gap-2"
              >
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-500 to-rose-500 p-0.5 flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:scale-105 transition-transform duration-300">
                  <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                    <img
                      src={logo.src}
                      alt="logo"
                      className="w-full h-full rounded-lg"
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
                className="p-2 text-slate-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900"
              >
                <AiOutlineClose size={20} />
              </button>
            </div>
            <ul className="flex flex-col gap-2">
              {navLinks.map((link, idx) => {
                const isActive = pathname === link.href;
                return (
                  <li
                    key={link.href}
                    style={{ transitionDelay: nav ? `${idx * 50}ms` : '0ms' }}
                    className={`transition-all duration-300 transform ${
                      nav ? "translate-x-0 opacity-100" : "translate-x-4 opacity-0"
                    }`}
                  >
                    <Link
                      href={link.href}
                      onClick={handleNav}
                      className={`block px-4 py-3 rounded-xl font-semibold transition-colors ${
                        isActive
                          ? "bg-blue-600 text-white"
                          : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-gray-900 dark:hover:text-white"
                      }`}
                    >
                      {link.name}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="pt-6 border-t border-slate-200 dark:border-slate-800">
            <Link
              href="/packages"
              onClick={handleNav}
              className="block w-full text-center py-3 font-semibold text-white bg-blue-600 rounded-xl hover:bg-blue-500 transition-colors shadow-lg shadow-blue-600/30"
            >
              {t.nav.exploreTrips}
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
