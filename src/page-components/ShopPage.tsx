'use client'

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import Topbar from "@/components/common/Topbar";
import Navbar from "@/components/common/Navbar";
import Footer from "@/components/common/Footer";
import BackToTop from "@/components/common/BackToTop";
import Breadcrumb from "@/components/common/Breadcrumb";
import PageTransition from "@/components/common/PageTransition";
import Aos from "aos";
import "aos/dist/aos.css";
import { 
  FaShoppingCart, 
  FaStar, 
  FaShieldAlt, 
  FaTruck, 
  FaUndo,
  FaShoppingBag,
  FaFire,
  FaFeatherAlt,
  FaLeaf,
  FaCompass
} from "react-icons/fa";
import { 
  HiSearch, 
  HiX, 
  HiRefresh, 
  HiChevronDown, 
  HiCheck, 
  HiSparkles,
  HiOutlineShoppingBag
} from "react-icons/hi";
import { Heart } from "lucide-react";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { useCart } from "@/lib/context/CartContext";
import { useWishlist } from "@/lib/context/WishlistContext";
import { useRequireAuth } from "@/lib/hooks/useRequireAuth";
import { Api } from "@/lib/api/apiClient";

interface ShopItem {
  id: number;
  name: string;
  category: string;
  price: string;
  numericPrice?: number;
  originalPrice?: string;
  rating: string;
  reviews: number;
  image: string;
  badge?: string;
  description: string;
}

const fallbackProducts: ShopItem[] = [
  {
    id: 1,
    name: 'Pro Explorer 75L Hiking Backpack',
    category: 'Outdoor & Camping',
    price: '$189',
    numericPrice: 189,
    originalPrice: '$239',
    rating: '4.9',
    reviews: 142,
    image: 'https://images.pexels.com/photos/2905238/pexels-photo-2905238.jpeg?auto=compress&cs=tinysrgb&w=800',
    badge: 'Best Seller',
    description: 'Waterproof ergonomic 75L backpack designed for multi-day mountain trekking and expeditions.',
  },
  {
    id: 2,
    name: 'Ultra-Light Carbon Hardshell Carry-On',
    category: 'Luggage & Bags',
    price: '$249',
    numericPrice: 249,
    originalPrice: '$299',
    rating: '5.0',
    reviews: 98,
    image: 'https://images.pexels.com/photos/1058959/pexels-photo-1058959.jpeg?auto=compress&cs=tinysrgb&w=800',
    badge: 'Top Rated',
    description: 'Flight-approved hardshell suitcase with 360-degree silent spinner wheels and TSA lock.',
  },
  {
    id: 3,
    name: 'Solar Powered Fast-Charging Powerbank 20000mAh',
    category: 'Travel Tech',
    price: '$79',
    numericPrice: 79,
    rating: '4.8',
    reviews: 215,
    image: 'https://images.pexels.com/photos/4526407/pexels-photo-4526407.jpeg?auto=compress&cs=tinysrgb&w=800',
    badge: 'Eco-Friendly',
    description: 'Rugged waterproof solar charger capable of fast-charging smartphones and cameras 5x.',
  },
  {
    id: 4,
    name: 'Active Noise-Cancelling Wireless Headphones',
    category: 'Travel Tech',
    price: '$199',
    numericPrice: 199,
    originalPrice: '$249',
    rating: '4.9',
    reviews: 310,
    image: 'https://images.pexels.com/photos/3394650/pexels-photo-3394650.jpeg?auto=compress&cs=tinysrgb&w=800',
    badge: '20% OFF',
    description: 'High-fidelity audio with 35-hour battery life for peaceful, quiet long-haul flights.',
  },
  {
    id: 5,
    name: 'Insulated Stainless Steel Water Bottle 1L',
    category: 'Accessories',
    price: '$34',
    numericPrice: 34,
    rating: '4.9',
    reviews: 512,
    image: 'https://images.pexels.com/photos/4000090/pexels-photo-4000090.jpeg?auto=compress&cs=tinysrgb&w=800',
    description: 'Vacuum double-wall insulation keeps drinks icy cold for 24 hours or steaming hot for 12 hours.',
  },
  {
    id: 6,
    name: 'Memory Foam Ergonomic Travel Neck Pillow',
    category: 'Accessories',
    price: '$29',
    numericPrice: 29,
    rating: '4.7',
    reviews: 180,
    image: 'https://images.pexels.com/photos/380769/pexels-photo-380769.jpeg?auto=compress&cs=tinysrgb&w=800',
    description: 'Contoured 360-degree neck support with cooling breathable bamboo fabric cover.',
  },
  {
    id: 7,
    name: 'All-Weather Lightweight 2-Person Trekking Tent',
    category: 'Outdoor & Camping',
    price: '$289',
    numericPrice: 289,
    originalPrice: '$349',
    rating: '4.9',
    reviews: 76,
    badge: 'Popular',
    image: 'https://images.pexels.com/photos/2422265/pexels-photo-2422265.jpeg?auto=compress&cs=tinysrgb&w=800',
    description: 'Ripstop waterproof silicon-coated tent built for extreme weather and ultralight packing.',
  },
  {
    id: 8,
    name: 'Universal World Travel Adapter 65W GaN',
    category: 'Travel Tech',
    price: '$45',
    numericPrice: 45,
    rating: '4.8',
    reviews: 230,
    badge: 'Essential',
    image: 'https://images.pexels.com/photos/4219861/pexels-photo-4219861.jpeg?auto=compress&cs=tinysrgb&w=800',
    description: 'All-in-one international plug adapter compatible in 150+ countries with 65W USB-C PD fast charge.',
  },
];

const categoryList = [
  { label: "All Gear", value: "All", icon: "🎒" },
  { label: "Luggage & Bags", value: "Luggage & Bags", icon: "🧳" },
  { label: "Travel Tech", value: "Travel Tech", icon: "🎧" },
  { label: "Outdoor & Camping", value: "Outdoor & Camping", icon: "⛺" },
  { label: "Accessories", value: "Accessories", icon: "🧭" },
];

const ShopPage = () => {
  const { t } = useTranslation();
  const { requireAuth } = useRequireAuth();
  const { addToCart, openCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  // Filter State
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [priceRange, setPriceRange] = useState(300);
  const [minRating, setMinRating] = useState(0);
  const [onlyDeals, setOnlyDeals] = useState(false);
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc" | "rating">("featured");
  const [isFiltersMobileOpen, setIsFiltersMobileOpen] = useState(false);

  const [allProducts, setAllProducts] = useState<ShopItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadProducts() {
      setLoading(true);
      try {
        const apiProducts = await Api.getProducts();
        if (apiProducts && apiProducts.length > 0) {
          setAllProducts(apiProducts);
        } else {
          setAllProducts(fallbackProducts);
        }
      } catch {
        setAllProducts(fallbackProducts);
      }
      setLoading(false);
    }
    loadProducts();
  }, []);

  useEffect(() => {
    Aos.init({ duration: 800, once: true });
  }, []);

  // Active Filters Count
  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (searchTerm.trim()) count++;
    if (selectedCategory && selectedCategory !== "All") count++;
    if (priceRange < 300) count++;
    if (minRating > 0) count++;
    if (onlyDeals) count++;
    return count;
  }, [searchTerm, selectedCategory, priceRange, minRating, onlyDeals]);

  // Reset all filters
  const handleResetAll = () => {
    setSearchTerm("");
    setSelectedCategory("All");
    setPriceRange(300);
    setMinRating(0);
    setOnlyDeals(false);
  };

  // Filtered & Sorted Products
  const filteredProducts = useMemo(() => {
    const list = allProducts.filter((product) => {
      // Keyword search
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase();
        const matchesName = product.name.toLowerCase().includes(query);
        const matchesDesc = product.description.toLowerCase().includes(query);
        const matchesCat = product.category.toLowerCase().includes(query);
        if (!matchesName && !matchesDesc && !matchesCat) return false;
      }

      // Category
      if (selectedCategory && selectedCategory !== "All") {
        if (product.category.toLowerCase() !== selectedCategory.toLowerCase()) {
          return false;
        }
      }

      // Max price
      const priceNum = product.numericPrice || parseInt(product.price.replace(/[^0-9]/g, "")) || 0;
      if (priceNum > priceRange) {
        return false;
      }

      // Rating
      if (minRating > 0) {
        const ratingVal = parseFloat(product.rating) || 0;
        if (ratingVal < minRating) return false;
      }

      // Special Deals
      if (onlyDeals) {
        if (!product.badge && !product.originalPrice) return false;
      }

      return true;
    });

    // Sorting
    if (sortBy === "price-asc") {
      list.sort((a, b) => {
        const priceA = a.numericPrice || parseInt(a.price.replace(/[^0-9]/g, "")) || 0;
        const priceB = b.numericPrice || parseInt(b.price.replace(/[^0-9]/g, "")) || 0;
        return priceA - priceB;
      });
    } else if (sortBy === "price-desc") {
      list.sort((a, b) => {
        const priceA = a.numericPrice || parseInt(a.price.replace(/[^0-9]/g, "")) || 0;
        const priceB = b.numericPrice || parseInt(b.price.replace(/[^0-9]/g, "")) || 0;
        return priceB - priceA;
      });
    } else if (sortBy === "rating") {
      list.sort((a, b) => parseFloat(b.rating) - parseFloat(a.rating));
    }

    return list;
  }, [allProducts, searchTerm, selectedCategory, priceRange, minRating, onlyDeals, sortBy]);

  const handleAddToCart = (product: ShopItem) => {
    requireAuth(() => {
      const priceNum =
        product.numericPrice || parseInt(product.price.replace(/[^0-9]/g, "")) || 99;

      addToCart({
        id: product.id,
        name: product.name,
        category: product.category,
        price: priceNum,
        image: product.image,
      });
      openCart();
    });
  };

  return (
    <PageTransition>
      <div id="main-content" className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
        <Topbar />
        <Navbar />

        {/* Breadcrumb Navigation */}
        <div className="bg-slate-100/60 dark:bg-slate-900/60 border-b border-slate-200/80 dark:border-slate-800/80 py-3 px-4 lg:px-8">
          <div className="max-w-[1440px] mx-auto">
            <Breadcrumb items={[{ label: t.nav.home || "Home", href: "/" }, { label: t.nav.shop || "Shop" }]} />
          </div>
        </div>

        {/* Atmospheric Hero Header Banner */}
        <section className="relative pt-16 pb-20 px-4 overflow-hidden border-b border-slate-200/70 dark:border-slate-800/70">
          {/* Ambient Glowing Orbs */}
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[650px] h-[300px] bg-gradient-to-r from-blue-600/15 via-indigo-600/15 to-purple-600/15 blur-[120px] rounded-full pointer-events-none animate-pulse-glow" />
          <div className="absolute -top-10 -left-10 w-72 h-72 bg-blue-500/10 blur-[80px] rounded-full pointer-events-none animate-float" />
          <div className="absolute bottom-0 -right-10 w-80 h-80 bg-purple-500/10 blur-[90px] rounded-full pointer-events-none animate-float-delayed" />

          {/* Topographic grid lines */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />

          <div className="relative z-10 max-w-4xl mx-auto text-center">
            {/* Eagle Crest Badge */}
            <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/80 dark:bg-white/[0.06] backdrop-blur-xl border border-blue-500/30 dark:border-blue-400/30 text-blue-600 dark:text-blue-400 text-xs font-bold uppercase tracking-widest mb-5 shadow-sm shadow-blue-500/10 hover:scale-105 transition-transform duration-300">
              <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
              <FaFeatherAlt className="text-sm" />
              <span>{t.shopPage?.tag || "EXPEDITION ESSENTIALS & GEAR"}</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-gray-900 dark:text-white tracking-tight mb-4 leading-tight">
              {t.shopPage.title}{" "}
              <span className="bg-gradient-to-r from-blue-600 via-indigo-500 to-cyan-400 bg-clip-text text-transparent">
                {t.shopPage.titleHighlight}
              </span>
            </h1>

            <p className="text-slate-600 dark:text-slate-300 text-base sm:text-lg font-normal leading-relaxed max-w-2xl mx-auto mb-8">
              {t.shopPage.subtitle}
            </p>

            {/* Quick Trust Chips */}
            <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-semibold text-slate-600 dark:text-slate-300">
              <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white/70 dark:bg-slate-900/70 border border-slate-200/60 dark:border-slate-800/60 shadow-sm backdrop-blur-sm">
                <FaLeaf className="text-emerald-500 text-xs" />
                <span>100% Eco-Friendly Materials</span>
              </div>
              <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white/70 dark:bg-slate-900/70 border border-slate-200/60 dark:border-slate-800/60 shadow-sm backdrop-blur-sm">
                <FaTruck className="text-blue-500 text-xs" />
                <span>Worldwide Express Carbon-Neutral Shipping</span>
              </div>
              <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white/70 dark:bg-slate-900/70 border border-slate-200/60 dark:border-slate-800/60 shadow-sm backdrop-blur-sm">
                <FaShieldAlt className="text-indigo-500 text-xs" />
                <span>2-Year Expedition Warranty</span>
              </div>
            </div>
          </div>
        </section>

        {/* Perks Banner */}
        <div className="bg-slate-100/80 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800 py-6 px-4">
          <div className="max-w-[1440px] mx-auto grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
            <div className="flex items-center justify-center gap-3">
              <FaTruck className="text-blue-500 text-xl" />
              <div className="text-left">
                <h4 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider">{t.shopPage.freeShippingTitle}</h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">{t.shopPage.freeShippingSub}</p>
              </div>
            </div>
            <div className="flex items-center justify-center gap-3">
              <FaShieldAlt className="text-blue-500 text-xl" />
              <div className="text-left">
                <h4 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider">{t.shopPage.warrantyTitle}</h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">{t.shopPage.warrantySub}</p>
              </div>
            </div>
            <div className="flex items-center justify-center gap-3">
              <FaUndo className="text-blue-500 text-xl" />
              <div className="text-left">
                <h4 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider">{t.shopPage.returnsTitle}</h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">{t.shopPage.returnsSub}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content: Filter Sidebar + Products Grid */}
        <div className="py-12 lg:py-16 px-4 lg:px-8 max-w-[1440px] mx-auto w-full flex-1">
          <div className="grid lg:grid-cols-[330px_1fr] gap-8 items-start">
            
            {/* ============================================================ */}
            {/* PREMIUM "FILTER SHOP / GEAR" SIDEBAR CARD */}
            {/* ============================================================ */}
            <aside className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl rounded-3xl p-5 sm:p-6 border border-slate-200/90 dark:border-slate-800/90 shadow-2xl shadow-blue-950/10 lg:sticky lg:top-28 transition-all">
              
              {/* Card Header with Glowing Icon & Active Badge & Mobile Toggle */}
              <div className="flex items-center justify-between pb-3 lg:pb-4 border-b border-slate-200 dark:border-slate-800">
                <div 
                  onClick={() => setIsFiltersMobileOpen(!isFiltersMobileOpen)}
                  className="flex items-center gap-3 cursor-pointer lg:cursor-default select-none"
                >
                  <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/25 flex-shrink-0">
                    <FaShoppingBag className="text-xl" />
                  </div>
                  <div>
                    <h2 className="text-lg font-extrabold text-gray-900 dark:text-white leading-tight flex items-center gap-2">
                      <span>{t.shopPage.categoriesTitle || "Filter Gear"}</span>
                      <span className="lg:hidden text-xs font-semibold text-blue-600 dark:text-blue-400">
                        ({isFiltersMobileOpen ? "Hide" : "Show"})
                      </span>
                    </h2>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                      Find your travel essentials
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {activeFiltersCount > 0 && (
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                        {activeFiltersCount} active
                      </span>
                      <button
                        onClick={handleResetAll}
                        className="p-1 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                        title="Reset all filters"
                        aria-label="Reset all filters"
                      >
                        <HiRefresh className="text-sm" />
                      </button>
                    </div>
                  )}

                  {/* Mobile Toggle Button */}
                  <button
                    type="button"
                    onClick={() => setIsFiltersMobileOpen(!isFiltersMobileOpen)}
                    className="lg:hidden p-2 rounded-xl text-slate-500 hover:text-gray-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    aria-label="Toggle filters"
                  >
                    <HiChevronDown className={`text-lg transition-transform duration-300 ${isFiltersMobileOpen ? "rotate-180" : ""}`} />
                  </button>
                </div>
              </div>

              {/* Collapsible Filter Body on Mobile / Always open on Desktop */}
              <div className={`mt-5 transition-all duration-300 ${isFiltersMobileOpen ? "block" : "hidden lg:block"}`}>
                
                {/* 1. Keyword Search */}
                <div className="mb-5">
                  <label className="block text-[11px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider mb-2">
                    Search Gear
                  </label>
                  <div className="relative flex items-center bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 rounded-2xl p-1 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20 transition-all">
                    <div className="p-2 rounded-xl text-blue-500 dark:text-blue-400 flex-shrink-0">
                      <HiSearch className="text-base" />
                    </div>
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="e.g. Backpack, Headphone, Tent..."
                      className="w-full bg-transparent pr-8 py-1.5 text-xs font-semibold text-gray-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none"
                    />
                    {searchTerm && (
                      <button
                        type="button"
                        onClick={() => setSearchTerm("")}
                        className="absolute right-3 p-1 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors"
                        title="Clear search"
                        aria-label="Clear search"
                      >
                        <HiX className="text-xs" />
                      </button>
                    )}
                  </div>
                </div>

                {/* 2. Categories Segmented List */}
                <div className="mb-5">
                  <label className="block text-[11px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider mb-2">
                    Categories
                  </label>
                  <div className="flex flex-col gap-1.5">
                    {categoryList.map((cat) => {
                      const isSelected = selectedCategory === cat.value;
                      const count = cat.value === "All"
                        ? allProducts.length
                        : allProducts.filter((p) => p.category.toLowerCase() === cat.value.toLowerCase()).length;
                      return (
                        <button
                          key={cat.value}
                          type="button"
                          onClick={() => setSelectedCategory(cat.value)}
                          className={`w-full px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-all duration-200 flex items-center justify-between group ${
                            isSelected
                              ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold shadow-md shadow-blue-500/25 scale-[1.01]"
                              : "bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800/80 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                          }`}
                        >
                          <span className="flex items-center gap-2.5 truncate">
                            <span className="text-base">{cat.icon}</span>
                            <span className="truncate">{cat.label}</span>
                          </span>
                          <div className="flex items-center gap-2">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              isSelected 
                                ? "bg-white/20 text-white" 
                                : "bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
                            }`}>
                              {count}
                            </span>
                            {isSelected && <HiCheck className="text-xs flex-shrink-0" />}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 3. Max Budget Slider */}
                <div className="mb-5">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-[11px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider">
                      Max Price
                    </label>
                    <span className="text-xs font-bold text-blue-600 dark:text-blue-400 bg-blue-500/10 px-2.5 py-0.5 rounded-full border border-blue-500/20">
                      ${priceRange}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="20"
                    max="300"
                    step="10"
                    value={priceRange}
                    onChange={(e) => setPriceRange(Number(e.target.value))}
                    className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-600"
                    aria-label="Max price budget slider"
                  />
                  <div className="flex justify-between text-[11px] text-slate-600 dark:text-slate-400 font-bold mt-1.5 px-0.5">
                    <span>$20</span>
                    <span>$300</span>
                  </div>

                  {/* Quick Budget Presets */}
                  <div className="grid grid-cols-4 gap-1.5 mt-3">
                    {[50, 100, 200, 300].map((bp) => (
                      <button
                        key={bp}
                        type="button"
                        onClick={() => setPriceRange(bp)}
                        className={`py-1 rounded-xl text-[11px] font-bold transition-all ${
                          priceRange === bp
                            ? "bg-blue-600 text-white shadow-sm shadow-blue-500/30"
                            : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
                        }`}
                      >
                        ${bp}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 4. Customer Rating Filter */}
                <div className="mb-5">
                  <label className="block text-[11px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider mb-2">
                    Minimum Rating
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { label: "Any", value: 0 },
                      { label: "4.5+ ★", value: 4.5 },
                      { label: "4.8+ ★", value: 4.8 },
                    ].map((r) => {
                      const isSelected = minRating === r.value;
                      return (
                        <button
                          key={r.value}
                          type="button"
                          onClick={() => setMinRating(r.value)}
                          className={`py-2 px-1.5 rounded-xl text-xs font-semibold text-center transition-all ${
                            isSelected
                              ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold shadow-md shadow-blue-500/25 scale-[1.02]"
                              : "bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800/80 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                          }`}
                        >
                          {r.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 5. Special Deals & Discounts */}
                <div className="mb-5">
                  <button
                    type="button"
                    onClick={() => setOnlyDeals(!onlyDeals)}
                    className={`w-full px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-all flex items-center justify-between ${
                      onlyDeals
                        ? "bg-gradient-to-r from-amber-500 to-rose-500 text-white font-bold shadow-md shadow-amber-500/25 scale-[1.01]"
                        : "bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800/80 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <FaFire className={onlyDeals ? "text-white" : "text-amber-500"} />
                      <span>Special Deals & Badged</span>
                    </span>
                    {onlyDeals && <HiCheck className="text-sm" />}
                  </button>
                </div>

                {/* 6. Card Footer Action */}
                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-col gap-2">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400 px-1">
                    <span>Matching Results</span>
                    <span className="text-blue-600 dark:text-blue-400 font-bold">
                      {filteredProducts.length} item{filteredProducts.length !== 1 ? "s" : ""}
                    </span>
                  </div>

                  {activeFiltersCount > 0 ? (
                    <button
                      type="button"
                      onClick={handleResetAll}
                      className="w-full py-2.5 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/30 dark:hover:bg-rose-900/40 text-rose-600 dark:text-rose-400 font-bold text-xs uppercase tracking-wider rounded-xl border border-rose-200 dark:border-rose-900/50 transition-all flex items-center justify-center gap-1.5 active:scale-98"
                    >
                      <HiRefresh className="text-sm" />
                      <span>Reset All Filters</span>
                    </button>
                  ) : (
                    <div className="text-[11px] text-center text-slate-400 py-1">
                      Adjust filters to explore travel gear
                    </div>
                  )}
                </div>
              </div>
            </aside>

            {/* ============================================================ */}
            {/* PRODUCT CATALOG AREA */}
            {/* ============================================================ */}
            <div>
              {/* Active Search & Filter Banner */}
              {activeFiltersCount > 0 && (
                <div className="mb-6 p-4 rounded-3xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/90 dark:border-slate-800/90 backdrop-blur-xl flex flex-wrap items-center justify-between gap-3 animate-fade-in shadow-lg shadow-blue-950/5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-blue-600 dark:text-blue-400 flex items-center gap-1">
                      <HiSparkles className="text-amber-500" /> Active Filters:
                    </span>
                    
                    {searchTerm && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-600 text-white shadow-sm">
                        <HiSearch className="text-xs" /> &ldquo;{searchTerm}&rdquo;
                        <button
                          onClick={() => setSearchTerm("")}
                          className="ml-1 hover:text-blue-200 font-black"
                          title="Clear search"
                          aria-label="Clear search keyword"
                        >
                          <HiX className="text-xs" />
                        </button>
                      </span>
                    )}

                    {selectedCategory && selectedCategory !== "All" && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-600 text-white shadow-sm">
                        <span>{selectedCategory}</span>
                        <button
                          onClick={() => setSelectedCategory("All")}
                          className="ml-1 hover:text-indigo-200 font-black"
                          title="Clear category"
                          aria-label="Clear category filter"
                        >
                          <HiX className="text-xs" />
                        </button>
                      </span>
                    )}

                    {priceRange < 300 && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-600 text-white shadow-sm">
                        <span>Under ${priceRange}</span>
                        <button
                          onClick={() => setPriceRange(300)}
                          className="ml-1 hover:text-emerald-200 font-black"
                          title="Reset max price"
                          aria-label="Reset max price filter"
                        >
                          <HiX className="text-xs" />
                        </button>
                      </span>
                    )}

                    {minRating > 0 && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-600 text-white shadow-sm">
                        <span>{minRating}+ ★</span>
                        <button
                          onClick={() => setMinRating(0)}
                          className="ml-1 hover:text-amber-200 font-black"
                          title="Reset rating"
                          aria-label="Reset rating filter"
                        >
                          <HiX className="text-xs" />
                        </button>
                      </span>
                    )}

                    {onlyDeals && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-600 text-white shadow-sm">
                        <span>Deals & On Sale</span>
                        <button
                          onClick={() => setOnlyDeals(false)}
                          className="ml-1 hover:text-rose-200 font-black"
                          title="Remove deals filter"
                          aria-label="Remove deals filter"
                        >
                          <HiX className="text-xs" />
                        </button>
                      </span>
                    )}
                  </div>

                  <button
                    onClick={handleResetAll}
                    className="text-xs font-bold text-rose-500 hover:text-rose-600 dark:hover:text-rose-400 flex items-center gap-1 hover:underline ml-auto"
                  >
                    <HiRefresh className="text-sm" /> Clear all
                  </button>
                </div>
              )}

              {/* Toolbar: Counter & Sorting */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-200 dark:border-slate-800">
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Showing <span className="text-gray-900 dark:text-white font-bold">{filteredProducts.length}</span> of <span className="font-bold">{allProducts.length}</span> items
                </div>

                <div className="flex items-center gap-2">
                  <label htmlFor="shop-sort" className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Sort:
                  </label>
                  <select
                    id="shop-sort"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-1.5 text-xs font-semibold text-gray-900 dark:text-white focus:outline-none focus:border-blue-500 cursor-pointer"
                  >
                    <option value="featured">Featured</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                    <option value="rating">Highest Rated</option>
                  </select>
                </div>
              </div>

              {/* Product Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {loading ? (
                  Array.from({ length: 6 }).map((_, i) => (
                    <div
                      key={i}
                      className="bg-slate-100 dark:bg-slate-900 rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-xl flex flex-col justify-between animate-pulse"
                    >
                      <div className="h-[220px] w-full bg-slate-200 dark:bg-slate-800"></div>
                      <div className="p-6 space-y-4">
                        <div className="h-3 w-24 bg-slate-200 dark:bg-slate-800 rounded"></div>
                        <div className="h-5 w-3/4 bg-slate-200 dark:bg-slate-800 rounded"></div>
                        <div className="h-3 w-full bg-slate-200 dark:bg-slate-800 rounded"></div>
                        <div className="h-3 w-2/3 bg-slate-200 dark:bg-slate-800 rounded"></div>
                        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                          <div className="h-7 w-16 bg-slate-200 dark:bg-slate-800 rounded"></div>
                          <div className="h-9 w-28 bg-slate-200 dark:bg-slate-800 rounded-xl"></div>
                        </div>
                      </div>
                    </div>
                  ))
                ) : filteredProducts.length === 0 ? (
                  <div className="col-span-full py-16 px-6 text-center bg-white/60 dark:bg-slate-900/60 rounded-3xl border border-slate-200/80 dark:border-slate-800/80 shadow-xl backdrop-blur-xl">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-3xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center text-3xl">
                      <HiOutlineShoppingBag />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                      No travel gear matches your filters
                    </h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto mb-6">
                      We couldn&apos;t find any gear items matching your selected criteria. Try adjusting your search keyword, category, or budget slider.
                    </p>
                    <button
                      type="button"
                      onClick={handleResetAll}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-blue-500/25 hover:scale-105 active:scale-95 transition-all"
                    >
                      <HiRefresh className="text-sm" />
                      <span>Reset All Filters</span>
                    </button>
                  </div>
                ) : (
                  filteredProducts.map((product) => (
                    <Link
                      key={product.id}
                      href={`/shop/${product.id}`}
                      className="group bg-slate-100 dark:bg-slate-900 rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 hover:border-blue-500/50 shadow-xl hover:shadow-2xl hover:shadow-blue-500/15 transition-all duration-500 hover:-translate-y-2 flex flex-col justify-between premium-card"
                    >
                      {/* Image Container */}
                      <div className="relative h-[220px] w-full overflow-hidden bg-white dark:bg-slate-950">
                        <img
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                          src={product.image}
                          alt={product.name}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-100 dark:from-slate-900 via-transparent to-transparent opacity-80"></div>
                        
                        {/* Wishlist Button */}
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            requireAuth(() => {
                              toggleWishlist('product', product.id, product);
                            });
                          }}
                          className={`absolute top-4 left-4 z-10 w-9 h-9 rounded-full flex items-center justify-center border transition-all duration-300 shadow-md ${
                            isInWishlist('product', product.id)
                              ? 'bg-white dark:bg-slate-900 border-rose-400 dark:border-rose-500/60 shadow-lg shadow-rose-500/20 scale-105'
                              : 'bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border-slate-300/60 dark:border-slate-700/60 hover:scale-110 active:scale-95'
                          }`}
                          title={isInWishlist('product', product.id) ? 'Remove from Wishlist' : 'Add to Wishlist'}
                        >
                          <Heart
                            size={16}
                            className={`transition-all duration-300 ${
                              isInWishlist('product', product.id)
                                ? 'text-rose-500 fill-rose-500 scale-110'
                                : 'text-slate-600 dark:text-slate-300 hover:text-rose-400'
                            }`}
                          />
                        </button>

                        {product.badge && (
                          <span className="absolute top-4 right-4 bg-gradient-to-r from-rose-500 via-amber-500 to-orange-500 text-white font-black text-xs px-3 py-1.5 rounded-full shadow-lg shadow-rose-500/20">
                            {product.badge}
                          </span>
                        )}

                        <div className="absolute bottom-4 left-4 flex items-center gap-1 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold text-amber-400 border border-slate-300/60 dark:border-slate-700/60">
                          <FaStar size={12} />
                          <span>{product.rating}</span>
                          <span className="text-slate-500 text-[10px]">({product.reviews})</span>
                        </div>
                      </div>

                      {/* Content Details */}
                      <div className="p-6 flex flex-col justify-between flex-1">
                        <div>
                          <span className="text-[11px] font-bold text-blue-400 uppercase tracking-wider block mb-1">
                            {product.category}
                          </span>
                          <h3 className="text-lg font-bold text-gray-900 dark:text-white group-hover:text-blue-400 transition-colors mb-2 line-clamp-1">
                            {product.name}
                          </h3>
                          <p className="text-slate-500 dark:text-slate-400 text-xs leading-relaxed mb-6 line-clamp-2 font-light">
                            {product.description}
                          </p>
                        </div>

                        {/* Price & Add to Cart */}
                        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                          <div className="flex items-baseline gap-2">
                            <span className="text-2xl font-black text-gray-900 dark:text-white">{product.price}</span>
                            {product.originalPrice && (
                              <span className="text-xs text-slate-500 line-through">
                                {product.originalPrice}
                              </span>
                            )}
                          </div>

                          <button
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              handleAddToCart(product);
                            }}
                            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-blue-600/25 hover:shadow-blue-600/40 hover:scale-105 active:scale-95 transition-all"
                          >
                            <FaShoppingCart size={12} />
                            <span>{t.shopPage.addToCart}</span>
                          </button>
                        </div>
                      </div>
                    </Link>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        <BackToTop />
        <Footer />
      </div>
    </PageTransition>
  );
};

export default ShopPage;
