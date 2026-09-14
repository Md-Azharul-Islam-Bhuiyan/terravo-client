"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { BiUserCircle } from "react-icons/bi";
import { BsCartFill, BsTrash } from "react-icons/bs";
import {
  HiMail,
  HiPhone,
  HiX,
  HiPlus,
  HiMinus,
  HiCheck,
  HiShoppingBag,
  HiChevronDown,
} from "react-icons/hi";
import {
  FaGlobe,
  FaLock,
  FaUser,
  FaTruck,
  FaBookmark,
  FaPassport,
  FaSignOutAlt,
} from "react-icons/fa";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { useCart } from "@/lib/context/CartContext";
import { useAuth } from "@/lib/context/AuthContext";
import { useWishlist } from "@/lib/context/WishlistContext";
import { useRequireAuth } from "@/lib/hooks/useRequireAuth";

const FREE_SHIPPING_THRESHOLD = 3000;

const CURRENCIES = [
  { code: "USD", symbol: "$", name: "US Dollar", flag: "🇺🇸" },
  { code: "EUR", symbol: "€", name: "Euro", flag: "🇪🇺" },
  { code: "GBP", symbol: "£", name: "British Pound", flag: "🇬🇧" },
  { code: "CAD", symbol: "$", name: "Canadian Dollar", flag: "🇨🇦" },
  { code: "AUD", symbol: "$", name: "Australian Dollar", flag: "🇦🇺" },
  { code: "BDT", symbol: "৳", name: "Bangladeshi Taka", flag: "🇧🇩" },
];

const LANGUAGES = [
  { code: "EN", name: "English", nativeName: "English", flag: "🇺🇸" },
  { code: "ES", name: "Spanish", nativeName: "Español", flag: "🇪🇸" },
  { code: "FR", name: "French", nativeName: "Français", flag: "🇫🇷" },
  { code: "DE", name: "German", nativeName: "Deutsch", flag: "🇩🇪" },
];

const Topbar = () => {
  const router = useRouter();
  const { requireAuth } = useRequireAuth();
  const { t, language, setLanguage } = useTranslation();
  const { user, isAuthenticated, isAdmin, logout, openAuthModal } = useAuth();
  const { wishlistItems } = useWishlist();
  const {
    cartItems,
    removeFromCart,
    updateQuantity,
    isCartOpen,
    openCart,
    closeCart,
    promoCode,
    setPromoCode,
    promoApplied,
    applyPromo,
    subtotal,
    discount,
    total,
    totalItemsCount,
    processCheckout,
  } = useCart();

  const [currency, setCurrency] = useState("USD");
  const [isCurrencyOpen, setIsCurrencyOpen] = useState(false);
  const [isLanguageOpen, setIsLanguageOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [isCartAnimating, setIsCartAnimating] = useState(false);
  const [activeModal, setActiveModal] = useState<"bookings" | "saved" | null>(
    null,
  );

  // Sync cart animation with global isCartOpen
  useEffect(() => {
    if (isCartOpen) {
      setTimeout(() => setIsCartAnimating(true), 10);
    } else {
      setIsCartAnimating(false);
    }
  }, [isCartOpen]);

  const handleCloseCart = () => {
    setIsCartAnimating(false);
    setTimeout(() => closeCart(), 300);
  };

  // Close dropdowns on click outside
  useEffect(() => {
    const handleClickOutside = () => {
      if (isAccountOpen) setIsAccountOpen(false);
      if (isCurrencyOpen) setIsCurrencyOpen(false);
      if (isLanguageOpen) setIsLanguageOpen(false);
    };
    if (isAccountOpen || isCurrencyOpen || isLanguageOpen) {
      document.addEventListener("click", handleClickOutside);
    }
    return () => document.removeEventListener("click", handleClickOutside);
  }, [isAccountOpen, isCurrencyOpen, isLanguageOpen]);

  const shippingProgress = Math.min(
    (subtotal / FREE_SHIPPING_THRESHOLD) * 100,
    100,
  );
  const amountToFreeShipping = Math.max(FREE_SHIPPING_THRESHOLD - subtotal, 0);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    applyPromo(promoCode);
  };

  const handleCheckout = async () => {
    requireAuth(async () => {
      await processCheckout();
      handleCloseCart();
    });
  };

  return (
    <>
      <style>{`
        @keyframes topbarDropdownIn {
          from { opacity: 0; transform: scale(0.92); }
          to { opacity: 1; transform: scale(1); }
        }
      `}</style>
      <div className="topbar bg-white dark:bg-slate-950 border-b border-slate-200/60 dark:border-slate-800/60 py-2.5 px-4 text-xs font-medium text-slate-500 dark:text-slate-400 relative z-[60]">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between">
          {/* Left: Contact Info */}
          <div className="flex items-center gap-6">
            <a
              href="mailto:contact@terravo.com"
              className="flex items-center gap-2 hover:text-blue-400 transition-colors"
            >
              <HiMail className="text-blue-500 text-sm" />
              <span>contact@terravo.com</span>
            </a>
            <a
              href="tel:+880152000000"
              className="hidden sm:flex items-center gap-2 hover:text-blue-400 transition-colors"
            >
              <HiPhone className="text-blue-500 text-sm" />
              <span>+880 152 000 000</span>
            </a>
          </div>

          {/* Right: Currency, Language, Account, Cart */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Currency Selector */}
            <div className="relative hidden md:block">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsCurrencyOpen(!isCurrencyOpen);
                  setIsLanguageOpen(false);
                  setIsAccountOpen(false);
                }}
                className="flex items-center gap-1.5 hover:text-gray-900 dark:hover:text-white transition-colors py-1 px-2.5 rounded-lg bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-xs font-semibold"
              >
                <span className="text-[10px] text-slate-500 font-bold uppercase">
                  {t.topbar.currency}
                </span>
                <span className="text-gray-900 dark:text-white">
                  {currency}
                </span>
                <HiChevronDown
                  className={`text-slate-400 text-xs transition-transform duration-200 ${isCurrencyOpen ? "rotate-180" : ""}`}
                />
              </button>

              {isCurrencyOpen && (
                <div
                  className="absolute right-0 mt-2.5 w-48 bg-white/90 dark:bg-slate-900/90 backdrop-blur-2xl border border-slate-200/60 dark:border-white/[0.06] rounded-2xl shadow-[0_16px_48px_-8px_rgba(0,0,0,0.15)] dark:shadow-[0_16px_48px_-8px_rgba(0,0,0,0.5)] p-2 z-[70]"
                  style={{
                    animation:
                      "topbarDropdownIn 0.25s cubic-bezier(0.16,1,0.3,1) forwards",
                    transformOrigin: "top right",
                  }}
                >
                  <div className="px-3 py-2 border-b border-slate-200 dark:border-slate-800 mb-1">
                    <span className="block text-xs font-bold text-gray-900 dark:text-white">
                      Select Currency
                    </span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400">
                      Preferred price display
                    </span>
                  </div>
                  <div className="space-y-0.5">
                    {CURRENCIES.map((c) => {
                      const isSelected = currency === c.code;
                      return (
                        <button
                          key={c.code}
                          type="button"
                          onClick={() => {
                            setCurrency(c.code);
                            setIsCurrencyOpen(false);
                          }}
                          className={`w-full text-left px-3 py-2 text-xs font-semibold rounded-xl transition-colors flex items-center justify-between gap-2 ${
                            isSelected
                              ? "bg-blue-600 text-white font-bold"
                              : "text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800"
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span>{c.flag}</span>
                            <span>{c.code}</span>
                            <span
                              className={`text-[10px] ${isSelected ? "text-blue-100" : "text-slate-400"}`}
                            >
                              ({c.symbol})
                            </span>
                          </div>
                          {isSelected && (
                            <HiCheck className="text-sm flex-shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Language Selector */}
            <div className="relative hidden md:block">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsLanguageOpen(!isLanguageOpen);
                  setIsCurrencyOpen(false);
                  setIsAccountOpen(false);
                }}
                className="flex items-center gap-1.5 hover:text-gray-900 dark:hover:text-white transition-colors py-1 px-2.5 rounded-lg bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-xs font-semibold"
              >
                <FaGlobe className="text-blue-500 text-[11px]" />
                <span className="text-gray-900 dark:text-white">
                  {LANGUAGES.find((l) => l.code === language)?.nativeName ||
                    "English"}
                </span>
                <HiChevronDown
                  className={`text-slate-400 text-xs transition-transform duration-200 ${isLanguageOpen ? "rotate-180" : ""}`}
                />
              </button>

              {isLanguageOpen && (
                <div
                  className="absolute right-0 mt-2.5 w-52 bg-white/90 dark:bg-slate-900/90 backdrop-blur-2xl border border-slate-200/60 dark:border-white/[0.06] rounded-2xl shadow-[0_16px_48px_-8px_rgba(0,0,0,0.15)] dark:shadow-[0_16px_48px_-8px_rgba(0,0,0,0.5)] p-2 z-[70]"
                  style={{
                    animation:
                      "topbarDropdownIn 0.25s cubic-bezier(0.16,1,0.3,1) forwards",
                    transformOrigin: "top right",
                  }}
                >
                  <div className="px-3 py-2 border-b border-slate-200 dark:border-slate-800 mb-1">
                    <span className="block text-xs font-bold text-gray-900 dark:text-white">
                      Select Language
                    </span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400">
                      Interface language
                    </span>
                  </div>
                  <div className="space-y-0.5">
                    {LANGUAGES.map((lang) => {
                      const isSelected = language === lang.code;
                      return (
                        <button
                          key={lang.code}
                          type="button"
                          onClick={() => {
                            setLanguage(lang.code as any);
                            setIsLanguageOpen(false);
                          }}
                          className={`w-full text-left px-3 py-2 text-xs font-semibold rounded-xl transition-colors flex items-center justify-between gap-2 ${
                            isSelected
                              ? "bg-blue-600 text-white font-bold"
                              : "text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800"
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span>{lang.flag}</span>
                            <span>{lang.nativeName}</span>
                          </div>
                          {isSelected && (
                            <HiCheck className="text-sm flex-shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Account Toggle & Dropdown */}
            <div className="relative">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setIsAccountOpen(!isAccountOpen);
                  setIsCurrencyOpen(false);
                  setIsLanguageOpen(false);
                }}
                className={`flex items-center gap-1.5 hover:text-gray-900 dark:hover:text-white transition-colors py-1 px-2.5 rounded-lg bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-xs font-semibold ${isAccountOpen ? "border-blue-500/50" : ""}`}
              >
                <BiUserCircle
                  size={15}
                  className="text-blue-500"
                />
                <span className="hidden sm:inline text-gray-900 dark:text-white">
                  {t.topbar.account}
                </span>
                <HiChevronDown
                  className={`text-slate-400 text-xs transition-transform duration-200 ${isAccountOpen ? "rotate-180" : ""}`}
                />
              </button>

              {/* Account Dropdown Menu */}
              {isAccountOpen && (
                <div
                  className="absolute right-0 mt-2.5 w-56 bg-white/90 dark:bg-slate-900/90 backdrop-blur-2xl border border-slate-200/60 dark:border-white/[0.06] rounded-2xl shadow-[0_16px_48px_-8px_rgba(0,0,0,0.15)] dark:shadow-[0_16px_48px_-8px_rgba(0,0,0,0.5)] p-2 z-[70]"
                  style={{
                    animation:
                      "topbarDropdownIn 0.25s cubic-bezier(0.16,1,0.3,1) forwards",
                    transformOrigin: "top right",
                  }}
                >
                  {isAuthenticated ? (
                    <>
                      <div className="px-3 py-2 border-b border-slate-200 dark:border-slate-800 mb-1">
                        <span className="block text-xs font-bold text-gray-900 dark:text-white">
                          Welcome, {user?.name}
                        </span>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400">
                          {user?.email}
                        </span>
                      </div>
                      {isAdmin && (
                        <button
                          onClick={() => {
                            setIsAccountOpen(false);
                            router.push("/admin");
                          }}
                          className="w-full text-left px-3 py-2 text-xs font-semibold text-blue-400 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-xl transition-colors flex items-center gap-2"
                        >
                          <FaPassport size={12} className="text-blue-400" />
                          <span>Admin Panel</span>
                        </button>
                      )}
                      <button
                        onClick={() => {
                          setIsAccountOpen(false);
                          router.push("/dashboard");
                        }}
                        className="w-full text-left px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-xl transition-colors flex items-center gap-2"
                      >
                        <FaPassport
                          size={12}
                          className="text-slate-500 dark:text-slate-400"
                        />
                        <span>My Dashboard</span>
                      </button>
                      <button
                        onClick={() => {
                          setIsAccountOpen(false);
                          router.push("/dashboard");
                        }}
                        className="w-full text-left px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-xl transition-colors flex items-center gap-2"
                      >
                        <FaBookmark
                          size={12}
                          className="text-slate-500 dark:text-slate-400"
                        />
                        <span>{t.topbar.myBookings}</span>
                      </button>
                      <button
                        onClick={() => {
                          setIsAccountOpen(false);
                          router.push("/dashboard?tab=wishlist");
                        }}
                        className="w-full text-left px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-xl transition-colors flex items-center gap-2"
                      >
                        <FaBookmark size={12} className="text-rose-400" />
                        <span>My Wishlist</span>
                      </button>
                      <hr className="my-1 border-slate-200 dark:border-slate-800" />
                      <button
                        onClick={() => {
                          setIsAccountOpen(false);
                          logout();
                        }}
                        className="w-full text-left px-3 py-2 text-xs font-semibold text-rose-500 hover:bg-rose-500/10 rounded-xl transition-colors flex items-center gap-2"
                      >
                        <FaSignOutAlt size={12} />
                        <span>Sign Out</span>
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="px-3 py-2 border-b border-slate-200 dark:border-slate-800 mb-1">
                        <span className="block text-xs font-bold text-gray-900 dark:text-white">
                          {t.topbar.welcomeGuest}
                        </span>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400">
                          {t.topbar.signInHint}
                        </span>
                      </div>
                      <button
                        onClick={() => {
                          setIsAccountOpen(false);
                          openAuthModal("signin");
                        }}
                        className="w-full text-left px-3 py-2 text-xs font-semibold text-blue-400 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-xl transition-colors flex items-center gap-2"
                      >
                        <FaUser size={12} />
                        <span>{t.topbar.signIn}</span>
                      </button>
                      <button
                        onClick={() => {
                          setIsAccountOpen(false);
                          openAuthModal("register");
                        }}
                        className="w-full text-left px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-xl transition-colors flex items-center gap-2"
                      >
                        <FaUser
                          size={12}
                          className="text-slate-500 dark:text-slate-400"
                        />
                        <span>Create Account</span>
                      </button>
                      <button
                        onClick={() => {
                          setIsAccountOpen(false);
                          openAuthModal("signin", () => {
                            router.push("/dashboard?tab=bookings");
                          });
                        }}
                        className="w-full text-left px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-xl transition-colors flex items-center gap-2"
                      >
                        <FaPassport
                          size={12}
                          className="text-slate-500 dark:text-slate-400"
                        />
                        <span>{t.topbar.myBookings}</span>
                      </button>
                      <button
                        onClick={() => {
                          setIsAccountOpen(false);
                          setActiveModal("saved");
                        }}
                        className="w-full text-left px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-xl transition-colors flex items-center gap-2"
                      >
                        <FaBookmark
                          size={12}
                          className="text-slate-500 dark:text-slate-400"
                        />
                        <span>{t.topbar.savedTrips}</span>
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Cart Button */}
            <button
              onClick={openCart}
              className="relative flex items-center gap-1.5 hover:text-gray-900 dark:hover:text-white transition-colors py-1 px-2.5 rounded-lg bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-xs font-semibold group"
            >
              <BsCartFill
                size={11}
                className="text-blue-500 group-hover:scale-110 transition-transform"
              />
              <span className="hidden sm:inline text-gray-900 dark:text-white">
                {t.topbar.cart}
              </span>
              {totalItemsCount > 0 && (
                <span className="ml-0.5 bg-rose-500 text-white font-black text-[9px] px-1.5 py-0.5 rounded-full leading-none animate-pulse">
                  {totalItemsCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* ============ INTERACTIVE ACCOUNT MODALS ============ */}
      {activeModal && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setActiveModal(null)}
          />
          <div className="relative w-full max-w-md bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl z-10 animate-fade-in text-gray-900 dark:text-white">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 mb-4">
              <h3 className="text-lg font-bold">
                {activeModal === "bookings" && t.accountModal.myBookingsTitle}
                {activeModal === "saved" && t.accountModal.savedTripsTitle}
              </h3>
              <button
                onClick={() => setActiveModal(null)}
                className="text-slate-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white p-1"
              >
                <HiX size={18} />
              </button>
            </div>

            {activeModal === "bookings" && (
              <div className="space-y-3">
                <div className="text-center py-6">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    No bookings yet
                  </p>
                  <button
                    onClick={() => {
                      setActiveModal(null);
                      openAuthModal("signin", () =>
                        router.push("/dashboard?tab=bookings"),
                      );
                    }}
                    className="mt-2 text-xs font-semibold text-blue-500 hover:text-blue-400"
                  >
                    Sign In to View Bookings
                  </button>
                </div>
                <button
                  onClick={() => setActiveModal(null)}
                  className="w-full py-2.5 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-gray-900 dark:text-white font-bold text-xs rounded-xl transition-colors mt-2"
                >
                  {t.accountModal.close}
                </button>
              </div>
            )}

            {activeModal === "saved" && (
              <div className="space-y-3">
                {wishlistItems.length === 0 ? (
                  <div className="text-center py-6">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      No saved trips yet
                    </p>
                    <button
                      onClick={() => {
                        setActiveModal(null);
                        router.push("/transport");
                      }}
                      className="mt-2 text-xs font-semibold text-blue-500 hover:text-blue-400"
                    >
                      Browse Transports
                    </button>
                  </div>
                ) : (
                  wishlistItems.slice(0, 5).map((item) => {
                    const data = item.data;
                    const image = data?.imgUrl || data?.img || data?.image;
                    const title = data?.title || data?.name;
                    const subtitle = data?.location || data?.category || "";
                    const detailUrl =
                      item.itemType === "package"
                        ? `/packages/${item.itemId}`
                        : item.itemType === "transport"
                          ? `/transport/${item.itemId}`
                          : `/shop/${item.itemId}`;

                    return (
                      <div
                        key={item.id}
                        className="p-3.5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl flex items-center gap-3 cursor-pointer hover:border-blue-500/30 transition-colors"
                        onClick={() => {
                          setActiveModal(null);
                          router.push(detailUrl);
                        }}
                      >
                        {image && (
                          <img
                            src={image}
                            alt={title}
                            className="w-12 h-12 rounded-xl object-cover"
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <h4 className="text-xs font-bold text-gray-900 dark:text-white truncate">
                            {title}
                          </h4>
                          <span className="text-[10px] text-blue-400">
                            {subtitle}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
                <button
                  onClick={() => setActiveModal(null)}
                  className="w-full py-2.5 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-gray-900 dark:text-white font-bold text-xs rounded-xl transition-colors mt-2"
                >
                  {t.accountModal.close}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ============ REDESIGNED CART DRAWER ============ */}
      {isCartOpen && (
        <div className="fixed inset-0 z-[100] flex justify-end">
          {/* Backdrop */}
          <div
            className={`fixed inset-0 bg-black/60 backdrop-blur-md transition-opacity duration-300 ${
              isCartAnimating ? "opacity-100" : "opacity-0"
            }`}
            onClick={handleCloseCart}
          />

          {/* Cart Drawer Panel */}
          <div
            className={`relative w-full max-w-[420px] bg-white/95 dark:bg-slate-950/95 backdrop-blur-2xl border-l border-slate-200/60 dark:border-slate-800/60 h-full shadow-[−40px_0_80px_rgba(0,0,0,0.5)] flex flex-col z-10 transition-transform duration-300 ease-out ${
              isCartAnimating ? "translate-x-0" : "translate-x-full"
            }`}
          >
            {/* ---- Header ---- */}
            <div className="flex-shrink-0 px-6 pt-6 pb-4 border-b border-slate-200/60 dark:border-slate-800/60">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-600/20">
                    <BsCartFill className="text-white text-base" />
                  </div>
                  <div>
                    <h2 className="text-lg font-black text-gray-900 dark:text-white leading-tight">
                      {t.cart.title}
                    </h2>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                      {totalItemsCount}{" "}
                      {totalItemsCount === 1 ? t.cart.item : t.cart.items}
                    </span>
                  </div>
                </div>
                <button
                  onClick={handleCloseCart}
                  className="w-9 h-9 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white rounded-xl hover:bg-slate-200 dark:hover:bg-slate-800 border border-transparent hover:border-slate-300 dark:hover:border-slate-700 transition-all"
                >
                  <HiX size={18} />
                </button>
              </div>

              {/* Free Shipping Progress Bar */}
              {cartItems.length > 0 && (
                <div className="mt-4">
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-1.5 text-[11px] font-medium">
                      <FaTruck
                        className={`text-xs ${shippingProgress >= 100 ? "text-emerald-400" : "text-slate-500"}`}
                      />
                      <span
                        className={
                          shippingProgress >= 100
                            ? "text-emerald-400"
                            : "text-slate-500 dark:text-slate-400"
                        }
                      >
                        {shippingProgress >= 100
                          ? t.cart.freeShippingUnlocked
                          : t.cart.freeShippingMore.replace(
                              "${amount}",
                              `$${amountToFreeShipping.toLocaleString()}`,
                            )}
                      </span>
                    </div>
                  </div>
                  <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ease-out ${
                        shippingProgress >= 100
                          ? "bg-gradient-to-r from-emerald-500 to-emerald-400"
                          : "bg-gradient-to-r from-blue-600 to-indigo-500"
                      }`}
                      style={{ width: `${shippingProgress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* ---- Scrollable Items ---- */}
            <div className="flex-1 overflow-y-auto px-6 py-4 custom-scrollbar">
              {cartItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center py-12">
                  <div className="w-24 h-24 rounded-3xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center mb-6">
                    <HiShoppingBag className="text-4xl text-slate-400" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                    {t.cart.emptyTitle}
                  </h3>
                  <p className="text-sm text-slate-500 mb-8 max-w-[240px]">
                    {t.cart.emptySubtitle}
                  </p>
                  <button
                    onClick={() => {
                      handleCloseCart();
                      router.push("/packages");
                    }}
                    className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold text-sm rounded-2xl transition-all shadow-lg shadow-blue-600/20 hover:shadow-blue-600/40 hover:scale-[1.02] active:scale-[0.98]"
                  >
                    {t.cart.browseBtn}
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {cartItems.map((item) => (
                    <div
                      key={item.id}
                      className="group relative p-3 bg-slate-100/60 dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl hover:border-slate-300 dark:hover:border-slate-700/80 hover:bg-slate-100/80 dark:hover:bg-slate-900/80 transition-all duration-200"
                    >
                      <div className="flex gap-4">
                        {/* Product Image */}
                        <div className="relative w-20 h-20 rounded-xl overflow-hidden flex-shrink-0 border border-slate-200 dark:border-slate-800">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                          />
                        </div>

                        {/* Product Info */}
                        <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                          <div>
                            <span className="text-[10px] font-bold text-blue-400 uppercase tracking-wider">
                              {item.category}
                            </span>
                            <h4 className="text-sm font-bold text-gray-900 dark:text-white truncate mt-0.5">
                              {item.name}
                            </h4>
                          </div>

                          <div className="flex items-center justify-between mt-2">
                            <span className="text-base font-black text-gray-900 dark:text-white">
                              ${(item.price * item.quantity).toLocaleString()}
                            </span>

                            {/* Quantity Controls */}
                            <div className="flex items-center gap-0.5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-0.5">
                              <button
                                onClick={() => updateQuantity(item.id, -1)}
                                className="w-7 h-7 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 rounded-lg transition-colors"
                              >
                                <HiMinus size={12} />
                              </button>
                              <span className="text-xs font-bold text-gray-900 dark:text-white min-w-[24px] text-center">
                                {item.quantity}
                              </span>
                              <button
                                onClick={() => updateQuantity(item.id, 1)}
                                className="w-7 h-7 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 rounded-lg transition-colors"
                              >
                                <HiPlus size={12} />
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Remove Button */}
                        <button
                          onClick={() => removeFromCart(item.id)}
                          aria-label={t.cart.removeItem}
                          className="absolute top-3 right-3 w-7 h-7 flex items-center justify-center text-slate-600 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                        >
                          <BsTrash size={12} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* ---- Footer Summary & Checkout ---- */}
            {cartItems.length > 0 && (
              <div className="flex-shrink-0 px-6 pb-6 pt-4 border-t border-slate-200/60 dark:border-slate-800/60 bg-white/80 dark:bg-slate-950/80 backdrop-blur-xl">
                {/* Promo Code Input */}
                <form onSubmit={handleApplyPromo} className="flex gap-2 mb-4">
                  <input
                    type="text"
                    placeholder={t.cart.promoPlaceholder}
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    disabled={promoApplied}
                    className="flex-1 px-4 py-2.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-medium text-gray-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/20 transition-all disabled:opacity-50"
                  />
                  <button
                    type="submit"
                    disabled={promoApplied}
                    className="px-5 py-2.5 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-gray-900 dark:text-white font-bold text-xs rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {t.cart.applyBtn}
                  </button>
                </form>

                {promoApplied && (
                  <div className="flex items-center gap-2 text-xs text-emerald-400 font-semibold bg-emerald-500/10 border border-emerald-500/20 px-3 py-2 rounded-xl mb-4">
                    <div className="w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
                      <HiCheck size={12} />
                    </div>
                    <span>{t.cart.promoSuccess}</span>
                  </div>
                )}

                {/* Subtotal Calculations */}
                <div className="space-y-2.5 text-xs mb-5">
                  <div className="flex justify-between text-slate-500 dark:text-slate-400">
                    <span>{t.cart.subtotal}</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      ${subtotal.toLocaleString()}
                    </span>
                  </div>
                  {promoApplied && (
                    <div className="flex justify-between text-emerald-400">
                      <span>{t.cart.promoDiscount}</span>
                      <span className="font-semibold">
                        -${discount.toLocaleString()}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-slate-500 dark:text-slate-400">
                    <span>{t.cart.taxesFees}</span>
                    <span className="font-semibold text-slate-500 dark:text-slate-400">
                      {t.cart.included}
                    </span>
                  </div>
                  <div className="flex justify-between items-center pt-3 border-t border-slate-200 dark:border-slate-800">
                    <span className="text-sm font-black text-gray-900 dark:text-white">
                      {t.cart.totalAmount}
                    </span>
                    <span className="text-lg font-black bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
                      ${total.toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* Checkout CTA */}
                <button
                  onClick={handleCheckout}
                  className="w-full py-4 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-600 bg-[length:200%_100%] hover:bg-right text-white font-bold text-sm rounded-2xl shadow-lg shadow-blue-600/25 hover:shadow-blue-600/40 hover:scale-[1.01] active:scale-[0.99] transition-all duration-300 flex items-center justify-center gap-2.5"
                >
                  <FaLock size={11} />
                  <span>
                    {t.cart.secureCheckout} (${total.toLocaleString()})
                  </span>
                </button>

                {/* Security Badge */}
                <div className="flex items-center justify-center gap-4 mt-3 text-[10px] text-slate-500">
                  <span className="flex items-center gap-1">
                    <FaLock size={8} /> SSL Encrypted
                  </span>
                  <span>•</span>
                  <span>30-Day Returns</span>
                  <span>•</span>
                  <span>24/7 Support</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default Topbar;
