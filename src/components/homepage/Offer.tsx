'use client'

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  MdBathtub,
  MdEmojiTransportation,
  MdKingBed,
  MdLocationOn,
} from "react-icons/md";
import { FaWifi, FaStar, FaArrowRight } from "react-icons/fa";
import { Heart } from "lucide-react";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { useCart } from "@/lib/context/CartContext";
import { useWishlist } from "@/lib/context/WishlistContext";
import { useRequireAuth } from "@/lib/hooks/useRequireAuth";
import { Api } from "@/lib/api/apiClient";

const Offer = () => {
  const { t } = useTranslation();
  const { requireAuth } = useRequireAuth();
  const { addToCart, openCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const [offers, setOffers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchOffers() {
      const data = await Api.getSpecialOffers();
      if (data) {
        setOffers(data);
      }
      setLoading(false);
    }
    fetchOffers();
  }, []);

  return (
    <section className="w-full py-20 px-4 lg:px-8 bg-white dark:bg-slate-950 relative overflow-hidden border-t border-slate-100 dark:border-slate-900">
      {/* Subtle Background Glow */}
      <div className="absolute top-1/2 left-0 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none"></div>
      
      <div className="max-w-[1440px] mx-auto relative z-10">
        {/* Section Header */}
        <div data-aos="fade-up" className="text-center mb-16 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-bold uppercase tracking-widest mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
            <span>{t.offer.sectionTag || "EXCLUSIVE OPPORTUNITIES"}</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-black text-gray-900 dark:text-white tracking-tight mb-4">
            Discover Limited-Time{" "}
            <span className="bg-gradient-to-r from-rose-500 via-pink-500 to-amber-500 bg-clip-text text-transparent">
              Special Offers
            </span>
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-base">
            {t.offer.sectionSubtitle}
          </p>
        </div>

        {/* Offers Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-slate-100 dark:bg-slate-900 rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 animate-pulse">
                <div className="h-[220px] bg-slate-200 dark:bg-slate-800"></div>
                <div className="p-6 space-y-4">
                  <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/3"></div>
                  <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded w-3/4"></div>
                  <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {offers.map((offer, idx) => (
              <Link
                key={offer.id}
                href={`/packages/${offer.id}`}
                data-aos="fade-up"
                data-aos-delay={idx * 100}
                className="group bg-slate-50/90 dark:bg-slate-900/90 backdrop-blur-xl rounded-3xl overflow-hidden border border-slate-200/80 dark:border-white/[0.08] hover:border-rose-500/50 shadow-xl hover:shadow-2xl hover:shadow-rose-500/10 transition-all duration-500 hover:-translate-y-2 flex flex-col justify-between"
              >
                {/* Image Container */}
                <div className="relative h-[220px] w-full overflow-hidden">
                  <img
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-700"
                    src={offer.imgUrl}
                    alt={offer.title}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent opacity-80"></div>
                  
                  {/* Wishlist Button */}
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      requireAuth(() => {
                        toggleWishlist('package', offer.id, offer);
                      });
                    }}
                    className={`absolute top-4 left-4 z-10 w-9 h-9 rounded-full flex items-center justify-center border transition-all duration-300 shadow-md ${
                      isInWishlist('package', offer.id)
                        ? 'bg-white dark:bg-slate-900 border-rose-400 dark:border-rose-500/60 shadow-lg shadow-rose-500/20 scale-105'
                        : 'bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border-slate-300/60 dark:border-slate-700/60 hover:scale-110 active:scale-95'
                    }`}
                    title={isInWishlist('package', offer.id) ? 'Remove from Wishlist' : 'Add to Wishlist'}
                  >
                    <Heart
                      size={16}
                      className={`transition-all duration-300 ${
                        isInWishlist('package', offer.id)
                          ? 'text-rose-500 fill-rose-500 scale-110'
                          : 'text-slate-600 dark:text-slate-300 hover:text-rose-400'
                      }`}
                    />
                  </button>

                  {/* Discount Ribbon */}
                  {offer.offer && (
                    <div className="absolute top-4 right-4 bg-gradient-to-r from-rose-500 to-amber-500 text-white font-black text-xs px-3 py-1.5 rounded-full shadow-lg">
                      {offer.offer} OFF
                    </div>
                  )}

                  {/* Rating Badge */}
                  <div className="absolute bottom-4 left-4 flex items-center gap-1 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold text-amber-400 border border-slate-300/60 dark:border-slate-700/60">
                    <FaStar size={12} fill="currentColor" />
                    <span>{offer.rating}</span>
                  </div>

                  {/* Package Type */}
                  {offer.type && (
                    <span className="absolute bottom-4 right-4 bg-blue-600/90 backdrop-blur-md text-white font-extrabold text-[10px] uppercase px-2.5 py-1 rounded-full tracking-wider shadow-md">
                      {offer.type}
                    </span>
                  )}
                </div>

                {/* Card Body */}
                <div className="p-6 flex flex-col justify-between flex-1">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-1 text-slate-500 dark:text-slate-400 text-xs font-medium truncate">
                        <MdLocationOn className="text-blue-500 text-sm flex-shrink-0" />
                        <span className="truncate">{offer.location}{offer.country ? `, ${offer.country}` : ''}</span>
                      </div>
                      <span className="text-[11px] bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold px-2.5 py-1 rounded-full border border-slate-300/50 dark:border-slate-700/50 whitespace-nowrap">
                        {offer.duration || '3 Days / 2 Nights'}
                      </span>
                    </div>

                    <h3 className="text-xl font-bold text-gray-900 dark:text-white group-hover:text-blue-400 transition-colors mb-4 line-clamp-1">
                      {offer.title}
                    </h3>

                    {/* Amenities Features */}
                    <div className="flex flex-wrap gap-2 mb-6">
                      <div className="flex items-center gap-1 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs px-2.5 py-1.5 rounded-lg">
                        <MdKingBed className="text-blue-400" />
                        <span>{offer.beds ? `${offer.beds} Beds` : '2 Beds'}</span>
                      </div>
                      <div className="flex items-center gap-1 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs px-2.5 py-1.5 rounded-lg">
                        <MdBathtub className="text-blue-400" />
                        <span>{offer.baths ? `${offer.baths} Bath` : '1 Bath'}</span>
                      </div>
                      {offer.hasWifi !== false && (
                        <div className="flex items-center gap-1 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs px-2.5 py-1.5 rounded-lg">
                          <FaWifi className="text-blue-400" />
                          <span>WiFi</span>
                        </div>
                      )}
                      {offer.hasShuttle !== false && (
                        <div className="flex items-center gap-1 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs px-2.5 py-1.5 rounded-lg">
                          <MdEmojiTransportation className="text-blue-400" />
                          <span>Shuttle</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Pricing & CTA */}
                  <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                    <div>
                      <span className="block text-[10px] text-slate-500 font-semibold uppercase tracking-wider">
                        {t.offer.fromText}
                      </span>
                      <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-black text-gray-900 dark:text-white">
                          ${offer.numericPrice?.toLocaleString() || offer.price}
                        </span>
                        {offer.originalPrice && (
                          <span className="text-xs text-slate-500 line-through font-medium">
                            {offer.originalPrice}
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        requireAuth(() => {
                          const price = offer.numericPrice || parseInt(String(offer.price || '').replace(/[^0-9]/g, '')) || 1500;
                          addToCart({
                            id: offer.id,
                            name: offer.title,
                            category: 'Special Offer Package',
                            price,
                            image: offer.imgUrl,
                          });
                          openCart();
                        });
                      }}
                      className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-blue-600/30 hover:scale-105 active:scale-95 transition-all"
                    >
                      <span>{t.offer.bookNow}</span>
                      <FaArrowRight size={10} />
                    </button>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default Offer;
