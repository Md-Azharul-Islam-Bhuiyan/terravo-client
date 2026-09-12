'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  FaStar,
  FaArrowRight,
  FaShieldAlt,
  FaTruck,
  FaUndo,
  FaShoppingBag,
  FaCheck,
  FaCompass,
} from 'react-icons/fa';
import { Heart } from 'lucide-react';
import { useTranslation } from '@/lib/i18n/LanguageContext';
import { useCart } from '@/lib/context/CartContext';
import { useWishlist } from '@/lib/context/WishlistContext';
import { useRequireAuth } from '@/lib/hooks/useRequireAuth';
import { Api } from '@/lib/api/apiClient';

interface ProductItem {
  id: number;
  name: string;
  category: string;
  numericPrice: number | string;
  price?: string;
  originalPrice?: string | null;
  rating: string | number;
  reviews: number;
  image: string;
  badge?: string | null;
  description: string;
  keyFeatures?: string[] | any;
  specifications?: string[] | any;
}

const fallbackProducts: ProductItem[] = [
  {
    id: 31,
    name: 'Pro Explorer 75L Hiking Backpack',
    category: 'Outdoor & Camping',
    numericPrice: 189,
    originalPrice: '$239',
    rating: '4.9',
    reviews: 142,
    image:
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=compress&cs=tinysrgb&w=800',
    badge: 'Best Seller',
    description:
      'Waterproof ergonomic 75L backpack designed for multi-day mountain trekking and expeditions.',
    keyFeatures: ['75L Capacity', 'Ergonomic Support', 'Rain Cover'],
  },
  {
    id: 32,
    name: 'AeroLite Carbon Fiber Travel Suitcase',
    category: 'Luggage',
    numericPrice: 329,
    originalPrice: '$389',
    rating: '5.0',
    reviews: 86,
    image:
      'https://images.unsplash.com/photo-1581553680321-4fffae59fccd?auto=compress&cs=tinysrgb&w=800',
    badge: 'Premium',
    description:
      'Ultra-light aerospace carbon shell with silent 360-degree wheels and integrated biometric TSA locks.',
    keyFeatures: ['Carbon Shell', 'TSA Lock', 'Silent Rollers'],
  },
  {
    id: 36,
    name: 'Compact Solar Power Bank 20000mAh',
    category: 'Electronics',
    numericPrice: 59,
    originalPrice: '$79',
    rating: '4.5',
    reviews: 912,
    image:
      'https://images.unsplash.com/photo-1619725002198-6a689b72f41d?auto=compress&cs=tinysrgb&w=800',
    badge: 'Sale',
    description:
      'Rugged solar-powered portable charger with dual USB-C, waterproof casing, and emergency LED flashlight.',
    keyFeatures: ['20000mAh', 'Solar Charging', 'IP67 Waterproof'],
  },
  {
    id: 34,
    name: 'Voyager Noise-Cancelling Headphones',
    category: 'Electronics',
    numericPrice: 279,
    originalPrice: '$329',
    rating: '4.8',
    reviews: 340,
    image:
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=compress&cs=tinysrgb&w=800',
    badge: 'Top Rated',
    description:
      'Active hybrid ANC headphones with 45-hour flight battery life and studio-grade audio clarity.',
    keyFeatures: ['45h Battery', 'Active Hybrid ANC', 'Memory Foam'],
  },
  {
    id: 33,
    name: 'Summit Pro Waterproof Hiking Boots',
    category: 'Footwear',
    numericPrice: 215,
    originalPrice: '$250',
    rating: '4.7',
    reviews: 178,
    image:
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=compress&cs=tinysrgb&w=800',
    badge: 'Expedition Grade',
    description:
      'All-terrain waterproof leather hiking boots engineered for rocky ascents and slippery mountain passes.',
    keyFeatures: ['Vibram Grip', 'Waterproof Membrane', 'Ankle Guard'],
  },
  {
    id: 35,
    name: 'Safari Quick-Dry Adventure Shirt',
    category: 'Clothing',
    numericPrice: 69,
    originalPrice: '$85',
    rating: '4.6',
    reviews: 120,
    image:
      'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=compress&cs=tinysrgb&w=800',
    badge: 'UPF 50+',
    description:
      'Breathable, moisture-wicking adventure shirt with UPF 50+ sun protection and covert security zip pockets.',
    keyFeatures: ['Quick-Dry', 'UPF 50+ Sun Shield', 'Anti-Odor Mesh'],
  },
];

const ProductShowcase = () => {
  const { t } = useTranslation();
  const { requireAuth } = useRequireAuth();
  const { addToCart, openCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  const [products, setProducts] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [addedItemIds, setAddedItemIds] = useState<Record<number, boolean>>({});

  useEffect(() => {
    let isMounted = true;
    async function loadProducts() {
      try {
        const data = await Api.getProducts();
        if (isMounted) {
          if (Array.isArray(data) && data.length > 0) {
            setProducts(data);
          } else {
            setProducts(fallbackProducts);
          }
        }
      } catch {
        if (isMounted) {
          setProducts(fallbackProducts);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }
    loadProducts();
    return () => {
      isMounted = false;
    };
  }, []);

  const categories = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return ['All', ...Array.from(set)];
  }, [products]);

  const filteredProducts = useMemo(() => {
    if (selectedCategory === 'All') return products.slice(0, 6);
    return products.filter((p) => p.category === selectedCategory).slice(0, 6);
  }, [products, selectedCategory]);

  const handleAddToCart = (e: React.MouseEvent, product: ProductItem) => {
    e.preventDefault();
    e.stopPropagation();

    const priceNum =
      Number(product.numericPrice) ||
      parseFloat(String(product.price || '').replace(/[^0-9.]/g, '')) ||
      99;

    addToCart({
      id: product.id,
      name: product.name,
      category: product.category || 'Travel Gear',
      price: priceNum,
      image: product.image,
      quantity: 1,
    });

    setAddedItemIds((prev) => ({ ...prev, [product.id]: true }));
    setTimeout(() => {
      setAddedItemIds((prev) => ({ ...prev, [product.id]: false }));
    }, 1800);

    openCart();
  };

  const handleToggleWishlist = (e: React.MouseEvent, product: ProductItem) => {
    e.preventDefault();
    e.stopPropagation();
    requireAuth(() => {
      toggleWishlist('product', product.id, product);
    });
  };

  const getBadgeStyle = (badge?: string | null) => {
    if (!badge) return null;
    const b = badge.toLowerCase();
    if (b.includes('best') || b.includes('hot')) {
      return 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-amber-500/25';
    }
    if (b.includes('sale') || b.includes('discount')) {
      return 'bg-gradient-to-r from-rose-500 to-red-600 text-white shadow-rose-500/25';
    }
    if (b.includes('top') || b.includes('rated')) {
      return 'bg-gradient-to-r from-purple-500 to-indigo-600 text-white shadow-purple-500/25';
    }
    if (b.includes('eco') || b.includes('green') || b.includes('grade')) {
      return 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-emerald-500/25';
    }
    return 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-blue-500/25';
  };

  return (
    <section className="w-full py-20 px-4 lg:px-8 bg-slate-50 dark:bg-slate-950/80 border-t border-slate-200 dark:border-slate-800/80 relative overflow-hidden">
      {/* Ambient background glows */}
      <div className="absolute top-10 left-1/4 w-96 h-96 bg-emerald-500/5 dark:bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-1/4 w-96 h-96 bg-blue-500/5 dark:bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-[1440px] mx-auto relative z-10">
        {/* Section Header */}
        <div
          data-aos="fade-up"
          className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6"
        >
          <div>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-bold uppercase tracking-widest mb-3">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Expedition Gear &amp; Essentials</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-black text-gray-900 dark:text-white tracking-tight leading-tight">
              Equip Your Journey With{' '}
              <span className="bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 bg-clip-text text-transparent">
                Travel Gear
              </span>
            </h2>
            <p className="text-slate-600 dark:text-slate-400 text-base mt-2 max-w-2xl font-normal">
              Field-tested technical equipment, modular luggage, and all-weather
              apparel engineered for the world&apos;s most demanding terrain.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-white dark:bg-slate-900 hover:bg-emerald-600 dark:hover:bg-emerald-600 text-slate-800 dark:text-slate-200 hover:text-white dark:hover:text-white border border-slate-200 dark:border-slate-800 hover:border-emerald-500 font-bold text-xs shadow-md hover:shadow-emerald-500/20 transition-all duration-300 group"
            >
              <span>{t.nav.shop || 'Explore Shop'}</span>
              <FaArrowRight className="text-xs group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>

        {/* Category Filters Bar */}
        {categories.length > 1 && (
          <div
            data-aos="fade-up"
            data-aos-delay="100"
            className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 no-scrollbar scroll-smooth"
          >
            {categories.map((category) => {
              const isActive = selectedCategory === category;
              return (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all duration-300 ${
                    isActive
                      ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/25 scale-105'
                      : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200/80 dark:border-slate-800 hover:border-emerald-500/50'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        )}

        {/* Products Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="bg-white dark:bg-slate-900 rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 animate-pulse"
              >
                <div className="h-[240px] bg-slate-200 dark:bg-slate-800" />
                <div className="p-6 space-y-4">
                  <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/3" />
                  <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded w-3/4" />
                  <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-full" />
                  <div className="h-10 bg-slate-200 dark:bg-slate-800 rounded-xl w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {filteredProducts.map((product, idx) => {
              const priceNum =
                Number(product.numericPrice) ||
                parseFloat(String(product.price || '').replace(/[^0-9.]/g, '')) ||
                0;
              const hasWishlist = isInWishlist('product', product.id);
              const isAdded = !!addedItemIds[product.id];
              const badgeStyle = getBadgeStyle(product.badge);

              return (
                <div
                  key={product.id || idx}
                  data-aos="fade-up"
                  data-aos-delay={idx * 80}
                  className="group bg-white dark:bg-slate-900/90 rounded-3xl overflow-hidden border border-slate-200/90 dark:border-slate-800 hover:border-emerald-500/50 shadow-md hover:shadow-2xl hover:shadow-emerald-500/15 transition-all duration-500 flex flex-col justify-between premium-card"
                >
                  <Link href={`/shop/${product.id}`} className="block relative">
                    {/* Image Showcase */}
                    <div className="relative h-[250px] w-full overflow-hidden bg-slate-100 dark:bg-slate-950">
                      <img
                        src={product.image}
                        alt={product.name}
                        onError={(e) => {
                          (e.target as HTMLImageElement).src =
                            'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=compress&cs=tinysrgb&w=800';
                        }}
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent opacity-60 group-hover:opacity-75 transition-opacity" />

                      {/* Top Badges */}
                      <div className="absolute top-4 left-4 flex items-center gap-2 flex-wrap max-w-[80%]">
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-slate-900/80 backdrop-blur-md text-slate-100 border border-white/20">
                          {product.category}
                        </span>
                        {product.badge && badgeStyle && (
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider shadow-md ${badgeStyle}`}
                          >
                            {product.badge}
                          </span>
                        )}
                      </div>

                      {/* Wishlist Button */}
                      <button
                        onClick={(e) => handleToggleWishlist(e, product)}
                        aria-label="Toggle Wishlist"
                        className={`absolute top-4 right-4 w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-md border transition-all duration-300 ${
                          hasWishlist
                            ? 'bg-rose-500 text-white border-rose-400 shadow-lg shadow-rose-500/30'
                            : 'bg-white/85 dark:bg-slate-900/85 text-slate-600 dark:text-slate-300 border-white/40 dark:border-slate-700 hover:text-rose-500 hover:scale-110'
                        }`}
                      >
                        <Heart
                          size={16}
                          className={hasWishlist ? 'fill-current' : ''}
                        />
                      </button>

                      {/* Bottom Rating Tag over Image */}
                      <div className="absolute bottom-3 left-4 flex items-center gap-1.5 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-lg text-xs text-white">
                        <FaStar className="text-amber-400 text-xs" />
                        <span className="font-bold">{product.rating}</span>
                        <span className="text-slate-300 text-[10px]">
                          ({product.reviews})
                        </span>
                      </div>
                    </div>
                  </Link>

                  {/* Body Content */}
                  <div className="p-6 flex flex-col flex-grow justify-between">
                    <div>
                      <Link href={`/shop/${product.id}`}>
                        <h3 className="text-lg font-black text-slate-900 dark:text-white group-hover:text-emerald-500 transition-colors line-clamp-1 mb-2">
                          {product.name}
                        </h3>
                      </Link>
                      <p className="text-slate-600 dark:text-slate-400 text-xs line-clamp-2 leading-relaxed mb-4">
                        {product.description}
                      </p>

                      {/* Key Features Chips */}
                      {Array.isArray(product.keyFeatures) &&
                        product.keyFeatures.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mb-5">
                            {product.keyFeatures.slice(0, 3).map((feat, fIdx) => (
                              <span
                                key={fIdx}
                                className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700/60"
                              >
                                {feat}
                              </span>
                            ))}
                          </div>
                        )}
                    </div>

                    {/* Price & Action Row */}
                    <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                      <div>
                        <div className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider">
                          Price
                        </div>
                        <div className="flex items-baseline gap-2">
                          <span className="text-2xl font-black text-slate-900 dark:text-white">
                            ${priceNum}
                          </span>
                          {product.originalPrice && (
                            <span className="text-xs text-slate-500 dark:text-slate-400 line-through">
                              {product.originalPrice}
                            </span>
                          )}
                        </div>
                      </div>

                      <button
                        onClick={(e) => handleAddToCart(e, product)}
                        className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs transition-all duration-300 shadow-md ${
                          isAdded
                            ? 'bg-emerald-600 text-white shadow-emerald-600/30 scale-105'
                            : 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-emerald-500/20 hover:scale-105 active:scale-95'
                        }`}
                      >
                        {isAdded ? (
                          <>
                            <FaCheck className="text-xs" />
                            <span>Added</span>
                          </>
                        ) : (
                          <>
                            <FaShoppingBag className="text-xs" />
                            <span>Add to Cart</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Value Proposition Highlights Bar */}
        <div
          data-aos="fade-up"
          data-aos-delay="200"
          className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center flex-shrink-0">
              <FaTruck size={18} />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900 dark:text-white">
                Free Global Shipping
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-400">
                On orders over $150
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-500/10 text-blue-500 flex items-center justify-center flex-shrink-0">
              <FaShieldAlt size={18} />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900 dark:text-white">
                2-Year Gear Warranty
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-400">
                Severe climate tested
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-purple-500/10 text-purple-500 flex items-center justify-center flex-shrink-0">
              <FaUndo size={18} />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900 dark:text-white">
                30-Day Field Returns
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-400">
                100% money-back guarantee
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center flex-shrink-0">
              <FaCompass size={18} />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900 dark:text-white">
                Carbon-Neutral Transit
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-400">
                Eco-offset delivery
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProductShowcase;
