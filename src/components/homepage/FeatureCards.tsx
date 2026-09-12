'use client'

import React from "react";
import Link from "next/link";
import { FaUsers, FaCog, FaShieldAlt, FaArrowRight } from "react-icons/fa";
import { Heart } from "lucide-react";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { useCart } from "@/lib/context/CartContext";
import { useWishlist } from "@/lib/context/WishlistContext";
import { useRequireAuth } from "@/lib/hooks/useRequireAuth";

interface TransportCardItem {
  id?: number | string;
  No?: string;
  vehicleCode?: string;
  name: string;
  category: string;
  type: string;
  size: string;
  img: string;
  desc: string;
  seats: number;
  transmission: string;
  pricePerDay?: string;
  numericPricePerDay?: number;
}

interface FeatureCardsProps {
  data: TransportCardItem[];
}

const FeatureCards: React.FC<FeatureCardsProps> = ({ data }) => {
  const { t } = useTranslation();
  const { requireAuth } = useRequireAuth();
  const { addToCart, openCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  const handleRent = (item: TransportCardItem, numId: number) => {
    requireAuth(() => {
      const dailyPrice = item.numericPricePerDay || parseInt(String(item.pricePerDay || '').replace(/[^0-9]/g, '')) || 75;
      addToCart({
        id: item.id || item.No || numId,
        name: `${item.name} (1 Day Rental)`,
        category: 'Transport Rental',
        price: dailyPrice,
        image: item.img,
      });
      openCart();
    });
  };

  return (
    <div id="slider" className="flex gap-6 py-4 px-2 overflow-x-auto scroll-smooth no-scrollbar">
      {data.map((item, index) => {
        const numId = typeof item.id === 'number' ? item.id : parseInt(String(item.id || item.No || index + 1)) || (index + 1);
        const detailHref = `/transport/${item.id || item.vehicleCode || item.No || index + 1}`;
        const dailyPrice = item.numericPricePerDay || parseInt(String(item.pricePerDay || '').replace(/[^0-9]/g, '')) || 75;

        return (
          <Link
            key={index}
            href={detailHref}
            className="group min-w-[270px] sm:min-w-[340px] max-w-[340px] bg-slate-100 dark:bg-slate-900 rounded-3xl overflow-hidden border border-slate-200/80 dark:border-slate-800/80 hover:border-blue-500/50 shadow-xl hover:shadow-2xl hover:shadow-blue-500/15 transition-all duration-500 hover:-translate-y-2 flex flex-col justify-between flex-shrink-0 premium-card"
          >
            {/* Vehicle Image Showcase */}
            <div className="relative h-[210px] w-full overflow-hidden bg-white dark:bg-slate-950">
              <img
                className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                src={item.img}
                alt={item.name}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent opacity-80"></div>
              
              {/* Category & Type Badges */}
              <div className="absolute top-4 left-4 flex items-center gap-1.5 flex-wrap">
                <span className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-extrabold text-[10px] px-2.5 py-1 rounded-full uppercase tracking-wider shadow-md shadow-blue-500/20">
                  {item.category}
                </span>
                <span className="bg-gradient-to-r from-indigo-600 to-purple-600 backdrop-blur-md text-white font-extrabold text-[10px] px-2.5 py-1 rounded-full uppercase tracking-wider shadow-md shadow-indigo-500/20">
                  {item.type}
                </span>
              </div>

              {/* Wishlist Button */}
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  requireAuth(() => {
                    toggleWishlist('transport', numId, item);
                  });
                }}
                className={`absolute top-4 right-4 z-10 w-9 h-9 rounded-full flex items-center justify-center border transition-all duration-300 shadow-md ${
                  isInWishlist('transport', numId)
                    ? 'bg-white dark:bg-slate-900 border-rose-400 dark:border-rose-500/60 shadow-lg shadow-rose-500/20 scale-105'
                    : 'bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border-slate-300/60 dark:border-slate-700/60 hover:scale-110 active:scale-95'
                }`}
                title={isInWishlist('transport', numId) ? 'Remove from Wishlist' : 'Add to Wishlist'}
              >
                <Heart
                  size={16}
                  className={`transition-all duration-300 ${
                    isInWishlist('transport', numId)
                      ? 'text-rose-500 fill-rose-500 scale-110'
                      : 'text-slate-600 dark:text-slate-300 hover:text-rose-400'
                  }`}
                />
              </button>

              {/* Size Badge */}
              <span className="absolute bottom-4 left-4 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md text-slate-800 dark:text-slate-200 text-xs font-bold px-3 py-1 rounded-full border border-slate-300 dark:border-slate-700">
                {item.size}
              </span>
            </div>

            {/* Content Body */}
            <div className="p-6 flex flex-col justify-between flex-1 bg-slate-100 dark:bg-slate-900">
              <div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2 group-hover:text-blue-400 transition-colors line-clamp-1">
                  {item.name}
                </h3>
                <p className="text-slate-500 dark:text-slate-400 text-xs leading-relaxed mb-4 line-clamp-2 font-light">
                  {item.desc}
                </p>

                {/* Specification Pills */}
                <div className="grid grid-cols-3 gap-2 mb-6">
                  <div className="flex items-center gap-1.5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-2 rounded-xl text-xs text-slate-700 dark:text-slate-300">
                    <FaUsers className="text-blue-500 flex-shrink-0" />
                    <span className="truncate">{item.seats} Seats</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-2 rounded-xl text-xs text-slate-700 dark:text-slate-300">
                    <FaCog className="text-blue-500 flex-shrink-0" />
                    <span className="truncate">{item.transmission}</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-2 rounded-xl text-xs text-slate-700 dark:text-slate-300">
                    <FaShieldAlt className="text-blue-500 flex-shrink-0" />
                    <span className="truncate">Insured</span>
                  </div>
                </div>
              </div>

              {/* Price & CTA */}
              <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between">
                <div>
                  <span className="block text-[10px] text-slate-500 font-semibold uppercase tracking-wider">
                    {t.transportPage.dailyRate}
                  </span>
                  <div className="flex items-baseline gap-1">
                    <span className="text-xl font-black text-gray-900 dark:text-white">
                      ${dailyPrice.toLocaleString()}
                    </span>
                    <span className="text-xs text-slate-500">{t.transportPage.perDay}</span>
                  </div>
                </div>

                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleRent(item, numId);
                  }}
                  className="flex items-center gap-1.5 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-blue-600/25 hover:shadow-blue-600/40 hover:scale-105 active:scale-95 transition-all"
                >
                  <span>{t.transportPage.rentVehicle}</span>
                  <FaArrowRight size={10} />
                </button>
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
};

export default FeatureCards;
