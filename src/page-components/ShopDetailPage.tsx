'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Topbar from '@/components/common/Topbar';
import Navbar from '@/components/common/Navbar';
import Footer from '@/components/common/Footer';
import BackToTop from '@/components/common/BackToTop';
import Breadcrumb from '@/components/common/Breadcrumb';
import PageTransition from '@/components/common/PageTransition';
import { Api } from '@/lib/api/apiClient';
import { useCart } from '@/lib/context/CartContext';
import { useWishlist } from '@/lib/context/WishlistContext';
import { useAuth } from '@/lib/context/AuthContext';
import { useRequireAuth } from '@/lib/hooks/useRequireAuth';
import {
  ArrowLeft, Heart, ShoppingCart, Star, Truck, Shield, RotateCcw,
  Share2, Package, Check, ShieldCheck, ChevronRight, Award,
  Sparkles, CheckCircle2, ShoppingBag, Eye, Droplets, Feather,
  Zap, Mountain, Wind, Compass, Send, ThumbsUp, MessageCircle,
  ChevronLeft, Info, ListChecks, MessageSquare, Edit2, Trash2, X
} from 'lucide-react';


interface ShopDetailPageProps {
  productId: string;
}

// --- Helper: generate dynamic features & specs or smart defaults ---
function getKeyFeatures(product: any) {
  let customFeatures = product?.keyFeatures;
  if (typeof customFeatures === 'string') {
    try { customFeatures = JSON.parse(customFeatures); } catch (_) {}
  }
  if (Array.isArray(customFeatures) && customFeatures.length > 0) {
    const iconPalette = [Sparkles, Shield, Droplets, Feather, Zap, Mountain, Compass, Award, Eye, Wind];
    const valid = customFeatures.filter((f: any) => f && (f.title || f.desc));
    if (valid.length > 0) {
      return valid.map((f: any, idx: number) => ({
        icon: iconPalette[idx % iconPalette.length],
        title: f.title || 'Feature',
        desc: f.desc || '',
      }));
    }
  }

  const cat = (product?.category || '').toLowerCase();
  if (cat.includes('bag') || cat.includes('backpack') || cat.includes('luggage')) {
    return [
      { icon: Droplets, title: 'Waterproof', desc: 'IPX4 water-resistant coating' },
      { icon: Feather, title: 'Ultralight', desc: 'Only 1.2kg total weight' },
      { icon: Shield, title: 'Durable Shell', desc: 'Ballistic nylon construction' },
      { icon: Zap, title: 'Quick Access', desc: 'Hidden security pocket' },
      { icon: Mountain, title: 'Ergonomic', desc: 'Padded back panel system' },
      { icon: Compass, title: 'Travel Ready', desc: 'TSA-approved carry-on size' },
    ];
  }
  if (cat.includes('camera') || cat.includes('tech') || cat.includes('electronic')) {
    return [
      { icon: Zap, title: 'Fast Charging', desc: 'USB-C rapid charge support' },
      { icon: Shield, title: 'Shock Proof', desc: 'Military-grade protection' },
      { icon: Droplets, title: 'Weather Sealed', desc: 'IP67 dust & water resistant' },
      { icon: Feather, title: 'Compact', desc: 'Pocket-friendly design' },
      { icon: Eye, title: 'HD Display', desc: 'Crystal-clear OLED screen' },
      { icon: Wind, title: 'Silent Mode', desc: 'Whisper-quiet operation' },
    ];
  }
  return [
    { icon: Award, title: 'Premium Quality', desc: 'Crafted with top-grade materials' },
    { icon: Droplets, title: 'Water Resistant', desc: 'Splash-proof protection' },
    { icon: Feather, title: 'Lightweight', desc: 'Easy to carry anywhere' },
    { icon: Shield, title: 'Built to Last', desc: 'Reinforced stress points' },
    { icon: Zap, title: 'Quick Setup', desc: 'Ready to use in seconds' },
    { icon: Mountain, title: 'Adventure Ready', desc: 'Designed for the outdoors' },
  ];
}

function getSpecifications(product: any) {
  let customSpecs = product?.specifications;
  if (typeof customSpecs === 'string') {
    try { customSpecs = JSON.parse(customSpecs); } catch (_) {}
  }
  if (Array.isArray(customSpecs) && customSpecs.length > 0) {
    const valid = customSpecs.filter((s: any) => s && (s.label || s.value));
    if (valid.length > 0) {
      return valid.map((s: any) => ({
        label: s.label || 'Specification',
        value: s.value || '—',
      }));
    }
  }

  const cat = (product?.category || '').toLowerCase();
  const base = [
    { label: 'Brand', value: 'Terravo' },
    { label: 'Category', value: product?.category || 'Travel Gear' },
    { label: 'SKU', value: `TRV-${String(product?.id || '001').padStart(4, '0')}` },
    { label: 'Warranty', value: '2 Years International' },
  ];
  if (cat.includes('bag') || cat.includes('backpack')) {
    return [...base,
      { label: 'Material', value: 'Ballistic Nylon 1680D' },
      { label: 'Weight', value: '1.2 kg' },
      { label: 'Dimensions', value: '55 × 35 × 25 cm' },
      { label: 'Volume', value: '40L' },
      { label: 'Water Resistance', value: 'IPX4 Rated' },
      { label: 'Closure', value: 'YKK Aquaguard Zippers' },
    ];
  }
  return [...base,
    { label: 'Material', value: 'Premium Composite' },
    { label: 'Weight', value: '0.8 kg' },
    { label: 'Dimensions', value: '30 × 20 × 15 cm' },
    { label: 'Water Resistance', value: 'Splash-proof' },
    { label: 'Certification', value: 'CE, RoHS' },
    { label: 'Origin', value: 'Designed in EU' },
  ];
}

// --- Review type with ownership metadata ---
interface ReviewItem {
  id: number;
  productId?: number;
  userId?: string;
  name: string;
  avatar: string;
  date: string;
  rating: number;
  comment: string;
  createdAt?: string;
  updatedAt?: string;
}

const sampleReviews: ReviewItem[] = [
  { id: 1, name: 'Sarah Mitchell', avatar: 'https://i.pravatar.cc/100?img=1', date: 'Aug 28, 2025', rating: 5, comment: 'Absolutely love this product! The quality exceeded my expectations. Perfect for my backpacking trip through Southeast Asia.' },
  { id: 2, name: 'James Chen', avatar: 'https://i.pravatar.cc/100?img=3', date: 'Aug 15, 2025', rating: 4, comment: 'Great build quality and looks even better in person. Only wish it came in more colors. The waterproofing is impressive.' },
  { id: 3, name: 'Emma Rodriguez', avatar: 'https://i.pravatar.cc/100?img=5', date: 'Jul 30, 2025', rating: 5, comment: 'Best travel gear purchase I\'ve ever made. Took it on a 3-week European tour and it held up perfectly. Highly recommend!' },
];

const ShopDetailPage: React.FC<ShopDetailPageProps> = ({ productId }) => {
  const router = useRouter();
  const { requireAuth } = useRequireAuth();
  const { addToCart, openCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { isAuthenticated, user } = useAuth();
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [selectedColor, setSelectedColor] = useState('Midnight Obsidian');
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [activeTab, setActiveTab] = useState<'description' | 'specifications' | 'reviews'>('description');
  const [relatedProducts, setRelatedProducts] = useState<any[]>([]);

  // Reviews state
  const [reviews, setReviews] = useState<ReviewItem[]>(sampleReviews);
  const [reviewText, setReviewText] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [submittingReview, setSubmittingReview] = useState(false);

  // Edit / Delete review state
  const [editingReviewId, setEditingReviewId] = useState<number | null>(null);
  const [editReviewText, setEditReviewText] = useState('');
  const [editReviewRating, setEditReviewRating] = useState(5);
  const [updatingReview, setUpdatingReview] = useState(false);
  const [reviewToDelete, setReviewToDelete] = useState<ReviewItem | null>(null);
  const [deletingReview, setDeletingReview] = useState(false);

  useEffect(() => {
    async function loadProduct() {
      let data = await Api.getProductById(productId);
      if (!data) {
        const products = await Api.getProducts();
        data = products?.find((p: any, idx: number) =>
          p.id === Number(productId) ||
          p.id === productId ||
          idx.toString() === productId ||
          (idx + 1).toString() === productId
        );
      }
      if (data) {
        setProduct(data);

        // Populate reviews from backend product comments if available
        if (data.comments && Array.isArray(data.comments) && data.comments.length > 0) {
          const mappedReviews: ReviewItem[] = data.comments.map((c: any) => ({
            id: c.id,
            productId: c.productId,
            userId: c.userId,
            name: c.author || 'Traveler',
            avatar: c.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(c.author || 'Traveler')}`,
            date: new Date(c.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
            rating: c.rating || 5,
            comment: c.content || c.comment || '',
            createdAt: c.createdAt,
            updatedAt: c.updatedAt,
          }));
          setReviews(mappedReviews);
        } else {
          try {
            const comments = await Api.getProductComments(data.id || productId);
            if (comments && comments.length > 0) {
              const mappedReviews: ReviewItem[] = comments.map((c: any) => ({
                id: c.id,
                productId: c.productId,
                userId: c.userId,
                name: c.author || 'Traveler',
                avatar: c.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(c.author || 'Traveler')}`,
                date: new Date(c.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
                rating: c.rating || 5,
                comment: c.content || c.comment || '',
                createdAt: c.createdAt,
                updatedAt: c.updatedAt,
              }));
              setReviews(mappedReviews);
            }
          } catch (_) {}
        }
      }

      // Load related products
      const all = await Api.getProducts();
      if (all && data) {
        const related = all
          .filter((p: any) => p.id !== data.id && p.category === data.category)
          .slice(0, 4);
        // If not enough in same category, fill with others
        if (related.length < 4) {
          const others = all.filter((p: any) => p.id !== data.id && !related.includes(p)).slice(0, 4 - related.length);
          related.push(...others);
        }
        setRelatedProducts(related.slice(0, 4));
      }
      setLoading(false);
    }
    loadProduct();
  }, [productId]);

  const priceNum = Number(product?.numericPrice) || parseInt(String(product?.price || '').replace(/[^0-9]/g, '')) || 99;
  const totalPrice = priceNum * quantity;

  const handleAddToCart = () => {
    if (!product) return;
    requireAuth(() => {
      addToCart({
        id: product.id || productId,
        name: `${product.name} (${selectedColor})`,
        category: product.category || 'Travel Gear',
        price: priceNum,
        quantity,
        image: product.image,
      });
      openCart();
    });
  };

  const handleToggleWishlist = async () => {
    requireAuth(async () => {
      const numId = parseInt(String(product?.id || productId)) || 1;
      await toggleWishlist('product', numId, product);
    });
  };

  const handleSubmitReview = () => {
    if (!isAuthenticated) {
      requireAuth(() => {});
      return;
    }
    if (!reviewText.trim()) return;
    requireAuth(async () => {
      setSubmittingReview(true);
      const prodId = Number(product?.id || productId);
      const author = user?.name || 'Anonymous Traveler';
      const avatar = user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(author)}`;

      try {
        const res = await Api.addProductComment(prodId, {
          content: reviewText.trim(),
          rating: reviewRating,
          author,
          avatar,
        });

        const newReview: ReviewItem = {
          id: res?.id || Date.now(),
          productId: prodId,
          userId: user?.id,
          name: author,
          avatar,
          date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
          rating: reviewRating,
          comment: reviewText.trim(),
          createdAt: res?.createdAt || new Date().toISOString(),
          updatedAt: res?.updatedAt || new Date().toISOString(),
        };

        setReviews((prev) => [newReview, ...prev]);
        setReviewText('');
        setReviewRating(5);
      } catch (err: any) {
        alert(err?.message || 'Failed to submit review');
      } finally {
        setSubmittingReview(false);
      }
    });
  };

  const handleStartEditReview = (review: ReviewItem) => {
    requireAuth(() => {
      setEditingReviewId(review.id);
      setEditReviewText(review.comment);
      setEditReviewRating(review.rating);
    });
  };

  const handleCancelEditReview = () => {
    setEditingReviewId(null);
    setEditReviewText('');
  };

  const handleSaveEditReview = async (reviewId: number) => {
    if (!editReviewText.trim() || updatingReview) return;

    requireAuth(async () => {
      setUpdatingReview(true);
      const originalReviews = reviews;

      try {
        const updated = await Api.updateProductComment(reviewId, {
          content: editReviewText.trim(),
          rating: editReviewRating,
        });

        setReviews((prev) =>
          prev.map((r) =>
            r.id === reviewId
              ? {
                  ...r,
                  comment: editReviewText.trim(),
                  rating: editReviewRating,
                  updatedAt: updated?.updatedAt || new Date().toISOString(),
                }
              : r
          )
        );
        setEditingReviewId(null);
        setEditReviewText('');
      } catch (err: any) {
        setReviews(originalReviews);
        alert(err?.message || 'Failed to update review. You may not be authorized.');
      } finally {
        setUpdatingReview(false);
      }
    });
  };

  const handleConfirmDeleteReview = async () => {
    if (!reviewToDelete) return;
    const targetId = reviewToDelete.id;

    requireAuth(async () => {
      setDeletingReview(true);
      const originalReviews = reviews;

      // Optimistic delete
      setReviews((prev) => prev.filter((r) => r.id !== targetId));

      try {
        await Api.deleteProductComment(targetId);
        setReviewToDelete(null);
      } catch (err: any) {
        setReviews(originalReviews);
        alert(err?.message || 'Failed to delete review. You may not be authorized.');
      } finally {
        setDeletingReview(false);
      }
    });
  };


  // Rating breakdown
  const ratingBreakdown = [5, 4, 3, 2, 1].map((stars) => {
    const count = reviews.filter((r) => r.rating === stars).length;
    const pct = reviews.length > 0 ? (count / reviews.length) * 100 : 0;
    return { stars, count, pct };
  });
  const avgRating = reviews.length > 0 ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
        <Topbar />
        <Navbar />
        <div className="flex-1 flex items-center justify-center py-24">
          <div className="text-center">
            <div className="w-12 h-12 border-3 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Loading product details...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
        <Topbar />
        <Navbar />
        <div className="flex-1 flex items-center justify-center py-24">
          <div className="text-center max-w-md mx-auto px-4">
            <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <ShoppingBag size={28} className="text-slate-400" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Product Not Found</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
              The product you are looking for may have been retired or is currently out of stock.
            </p>
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-blue-500/20 transition-all"
            >
              <ArrowLeft size={14} />
              Browse Travel Shop
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const numId = parseInt(String(product?.id || productId)) || 1;
  const saved = isInWishlist('product', numId);

  const productImages = [
    product.image,
    'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1544816155-12df9643f363?w=800&auto=format&fit=crop&q=80',
  ];

  const colors = [
    { name: 'Midnight Obsidian', hex: '#1e293b' },
    { name: 'Aegean Blue', hex: '#2563eb' },
    { name: 'Sahara Sand', hex: '#d97706' },
  ];

  const features = getKeyFeatures(product);
  const specs = getSpecifications(product);

  const tabs = [
    { key: 'description' as const, label: 'Description', icon: Info },
    { key: 'specifications' as const, label: 'Specifications', icon: ListChecks },
    { key: 'reviews' as const, label: `Reviews (${reviews.length})`, icon: MessageSquare },
  ];

  return (
    <PageTransition>
    <div id="main-content" className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      <Topbar />
      <Navbar />

      {/* Breadcrumb Bar */}
      <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 sticky top-[68px] z-30">
        <div className="max-w-[1440px] mx-auto px-4 lg:px-8 py-3.5 flex items-center justify-between gap-4">
          <div className="flex-1 min-w-0 pr-4">
            <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Shop', href: '/shop' }, { label: product.name }]} />
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              onClick={handleToggleWishlist}
              className={`p-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all ${
                saved
                  ? 'bg-rose-50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/20 text-rose-500'
                  : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-rose-300 dark:hover:border-rose-500/30'
              }`}
              title={saved ? 'Remove from Wishlist' : 'Save to Wishlist'}
            >
              <Heart size={15} fill={saved ? 'currentColor' : 'none'} />
              <span className="hidden sm:inline">{saved ? 'Saved' : 'Save'}</span>
            </button>

            <button
              onClick={() => {
                if (typeof navigator !== 'undefined' && navigator.share) {
                  navigator.share({ title: product.name, url: window.location.href });
                }
              }}
              className="p-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-700 dark:text-slate-300 hover:text-blue-500 text-xs font-bold flex items-center gap-1.5 transition-all"
              title="Share Product"
            >
              <Share2 size={15} />
              <span className="hidden sm:inline">Share</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 max-w-[1440px] mx-auto w-full px-4 lg:px-8 py-8 space-y-16">

        {/* === HERO SECTION: Image + Purchase Controls === */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-start">
          {/* Left Column: Image Showcase & Thumbnails */}
          <div className="space-y-4">
            <div className="relative h-[380px] sm:h-[480px] rounded-3xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 group">
              <img
                src={productImages[activeImageIndex]}
                alt={product.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              {product.badge && (
                <span className="absolute top-5 left-5 px-3.5 py-1.5 bg-gradient-to-r from-rose-500 to-amber-500 text-white text-xs font-black rounded-full uppercase shadow-lg shadow-rose-500/20">
                  {product.badge}
                </span>
              )}
              <span className="absolute top-5 right-5 px-3 py-1 bg-emerald-500/90 backdrop-blur-md text-white text-[11px] font-bold rounded-full flex items-center gap-1">
                <CheckCircle2 size={12} /> In Stock & Ready to Ship
              </span>
            </div>

            {/* Thumbnails */}
            <div className="grid grid-cols-3 gap-3">
              {productImages.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIndex(idx)}
                  className={`h-24 sm:h-28 rounded-2xl overflow-hidden border-2 transition-all ${
                    activeImageIndex === idx
                      ? 'border-blue-500 ring-2 ring-blue-500/30'
                      : 'border-slate-200 dark:border-slate-800 opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt={`Angle ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* Right Column: Product Info & Purchase Controls */}
          <div className="space-y-6">
            <div>
              <span className="px-3 py-1 bg-blue-500/10 text-blue-500 border border-blue-500/20 rounded-full text-[11px] font-extrabold uppercase tracking-wider inline-block mb-3">
                {product.category || 'Travel Accessories'}
              </span>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
                {product.name}
              </h1>

              {/* Rating and Reviews */}
              <div className="flex items-center gap-3 mt-3">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      size={15}
                      className={s <= Math.round(avgRating || Number(product.rating || 5)) ? 'text-amber-400' : 'text-slate-300 dark:text-slate-700'}
                      fill={s <= Math.round(avgRating || Number(product.rating || 5)) ? 'currentColor' : 'none'}
                    />
                  ))}
                </div>
                <button
                  onClick={() => setActiveTab('reviews')}
                  className="text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-blue-500 transition-colors"
                >
                  {(avgRating || Number(product.rating || 5)).toFixed(1)} ({reviews.length} reviews)
                </button>
              </div>
            </div>

            {/* Pricing Section */}
            <div className="p-4 bg-slate-100/80 dark:bg-slate-900/80 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Price</span>
                <div className="flex items-baseline gap-2 mt-0.5">
                  <span className="text-3xl font-black text-slate-900 dark:text-white">
                    ${priceNum.toLocaleString()}
                  </span>
                  {product.originalPrice && (
                    <span className="text-sm text-slate-400 line-through font-medium">{product.originalPrice}</span>
                  )}
                </div>
              </div>

              <span className="px-3 py-1 bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 text-xs font-bold rounded-xl">
                Tax Included
              </span>
            </div>

            {/* Short description */}
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-light">
              {(product.description || '').slice(0, 200) || 'Crafted for world explorers who demand durability, lightweight performance, and sleek aesthetics.'}
              {(product.description || '').length > 200 && '...'}
            </p>

            {/* Quick Highlights Summary (Daraz style) */}
            {features.length > 0 && (
              <div className="p-3.5 bg-slate-100/70 dark:bg-slate-900/70 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 space-y-2">
                <span className="text-[11px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                  Quick Highlights
                </span>
                <ul className="space-y-1.5">
                  {features.slice(0, 3).map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-blue-400 mt-1.5 flex-shrink-0" />
                      <span className="leading-snug">
                        <strong className="text-slate-900 dark:text-white font-semibold mr-1">{feat.title}:</strong>
                        <span className="text-slate-500 dark:text-slate-400">{feat.desc}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Color Variant Selector */}
            <div className="space-y-2.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span>Color Finish: <strong className="text-slate-900 dark:text-white">{selectedColor}</strong></span>
              </label>
              <div className="flex items-center gap-3">
                {colors.map((c) => (
                  <button
                    key={c.name}
                    onClick={() => setSelectedColor(c.name)}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-all ${
                      selectedColor === c.name
                        ? 'border-blue-600 bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 ring-2 ring-blue-500/20'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <span className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: c.hex }} />
                    <span>{c.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity Selector & Add to Cart */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-4">
                <div className="flex items-center border border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 p-1">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-10 h-10 rounded-xl text-sm font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center justify-center"
                  >
                    -
                  </button>
                  <span className="w-12 text-center text-sm font-black text-slate-900 dark:text-white">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="w-10 h-10 rounded-xl text-sm font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center justify-center"
                  >
                    +
                  </button>
                </div>

                <button
                  onClick={handleAddToCart}
                  className="flex-1 py-3.5 px-6 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-500 hover:to-indigo-500 text-white font-extrabold text-sm rounded-2xl shadow-xl shadow-blue-600/30 hover:shadow-2xl hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                >
                  <ShoppingCart size={17} />
                  Add to Cart (${totalPrice.toLocaleString()})
                </button>
              </div>
            </div>

            {/* Trust Assurances */}
            <div className="grid grid-cols-3 gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3.5 text-center">
                <Truck size={20} className="text-blue-500 mx-auto mb-1.5" />
                <p className="text-xs font-bold text-slate-900 dark:text-white">Free Delivery</p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">On orders over $50</p>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3.5 text-center">
                <ShieldCheck size={20} className="text-emerald-500 mx-auto mb-1.5" />
                <p className="text-xs font-bold text-slate-900 dark:text-white">2-Year Warranty</p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">Full manufacturer replacement</p>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3.5 text-center">
                <RotateCcw size={20} className="text-purple-500 mx-auto mb-1.5" />
                <p className="text-xs font-bold text-slate-900 dark:text-white">30-Day Returns</p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">100% refund guarantee</p>
              </div>
            </div>
          </div>
        </div>

        {/* === DARAZ-STYLE PRODUCT DETAILS & HIGHLIGHTS === */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
          {/* Top Bar Header */}
          <div className="px-6 py-4 bg-slate-50/90 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="w-1.5 h-5 bg-gradient-to-b from-blue-600 to-indigo-600 rounded-full" />
              <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white tracking-tight">
                Product details of {product.name}
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border border-blue-200/60 dark:border-blue-800/40 text-xs font-bold rounded-xl">
                <CheckCircle2 size={13} className="text-blue-500" />
                Terravo Official Store
              </span>
              <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200/60 dark:border-emerald-800/40 text-xs font-bold rounded-xl">
                <ShieldCheck size={13} />
                100% Authentic
              </span>
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            {/* Quick Metadata Attribute Chips (Daraz style) */}
            <div className="flex flex-wrap items-center gap-2.5 pb-5 border-b border-slate-100 dark:border-slate-800/80">
              <div className="px-3.5 py-1.5 bg-slate-100 dark:bg-slate-800/80 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300">
                <span className="text-slate-400 dark:text-slate-500 mr-1.5">Brand:</span>
                <strong className="text-slate-900 dark:text-white font-bold">Terravo</strong>
              </div>
              <div className="px-3.5 py-1.5 bg-slate-100 dark:bg-slate-800/80 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300">
                <span className="text-slate-400 dark:text-slate-500 mr-1.5">Category:</span>
                <strong className="text-slate-900 dark:text-white font-bold">{product.category || 'Travel Gear'}</strong>
              </div>
              <div className="px-3.5 py-1.5 bg-slate-100 dark:bg-slate-800/80 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300">
                <span className="text-slate-400 dark:text-slate-500 mr-1.5">SKU:</span>
                <strong className="text-slate-900 dark:text-white font-mono font-bold">TRV-{String(product.id || '001').padStart(4, '0')}</strong>
              </div>
              <div className="px-3.5 py-1.5 bg-slate-100 dark:bg-slate-800/80 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300">
                <span className="text-slate-400 dark:text-slate-500 mr-1.5">Warranty:</span>
                <strong className="text-slate-900 dark:text-white font-bold">2 Years Official</strong>
              </div>
            </div>

            {/* Highlights Section */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-2 h-2 rounded-full bg-blue-600 dark:bg-blue-400 animate-pulse" />
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 dark:text-white">
                  Highlights
                </h3>
              </div>

              {/* 2-Column Daraz-Style Bullet List */}
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-3.5">
                {features.map((feat, i) => (
                  <li key={i} className="flex items-start gap-3 group">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-blue-400 flex-shrink-0 mt-2 group-hover:scale-125 transition-transform" />
                    <span className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      <strong className="font-bold text-slate-900 dark:text-white mr-1.5">
                        {feat.title}{feat.desc ? ':' : ''}
                      </strong>
                      {feat.desc && <span className="font-normal">{feat.desc}</span>}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* What's in the box - Signature Daraz Element */}
            <div className="pt-5 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-4 bg-slate-50/50 dark:bg-slate-800/30 -mx-6 -mb-6 sm:-mx-8 sm:-mb-8 p-4 sm:px-8">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center flex-shrink-0">
                  <Package size={18} />
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-900 dark:text-white block">What’s in the box</span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    1 x {product.name}, 1 x Warranty Card, 1 x Authenticity Certificate, 1 x Protective Dust Pouch
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                <Truck size={14} className="text-emerald-500" />
                <span>Fast Express Shipping</span>
              </div>
            </div>
          </div>
        </section>

        {/* === TABBED CONTENT: Description / Specifications / Reviews === */}
        <section>
          {/* Tab Headers */}
          <div className="flex items-center gap-1 border-b border-slate-200 dark:border-slate-800 mb-8 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-2 px-5 py-3.5 text-sm font-bold border-b-2 transition-all whitespace-nowrap ${
                  activeTab === tab.key
                    ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
                }`}
              >
                <tab.icon size={16} />
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="min-h-[300px]">
            {/* Description Tab */}
            {activeTab === 'description' && (
              <div className="space-y-6 animate-in fade-in-0 duration-300">
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 lg:p-8">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Product Description</h3>
                  <div className="prose dark:prose-invert max-w-none">
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
                      {product.description || `Crafted for world explorers who demand durability, lightweight performance, and sleek aesthetics. Engineered with premium aerospace-grade composite materials, waterproof zippers, and ergonomic comfort points.`}
                    </p>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-6 mb-3">Why Choose This Product?</h4>
                    <ul className="space-y-2">
                      {[
                        'Designed by travel experts with decades of field experience',
                        'Rigorously tested in extreme conditions across 6 continents',
                        'Eco-friendly materials with carbon-neutral manufacturing',
                        'Backed by our industry-leading 2-year warranty',
                        'Compatible with all major airline carry-on requirements',
                      ].map((item, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-slate-300">
                          <Check size={16} className="text-emerald-500 flex-shrink-0 mt-0.5" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* Specifications Tab */}
            {activeTab === 'specifications' && (
              <div className="animate-in fade-in-0 duration-300">
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
                  <table className="w-full">
                    <tbody>
                      {specs.map((spec, i) => (
                        <tr key={i} className={`${i % 2 === 0 ? 'bg-slate-50/50 dark:bg-slate-800/30' : ''}`}>
                          <td className="px-6 py-4 text-sm font-bold text-slate-500 dark:text-slate-400 w-1/3 border-r border-slate-100 dark:border-slate-800">
                            {spec.label}
                          </td>
                          <td className="px-6 py-4 text-sm font-semibold text-slate-900 dark:text-white">
                            {spec.value}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Reviews Tab */}
            {activeTab === 'reviews' && (
              <div className="space-y-8 animate-in fade-in-0 duration-300">
                {/* Rating Overview */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 lg:p-8">
                  <div className="grid grid-cols-1 md:grid-cols-[200px_1fr] gap-8">
                    {/* Average Rating */}
                    <div className="text-center">
                      <div className="text-5xl font-black text-slate-900 dark:text-white mb-1">
                        {avgRating.toFixed(1)}
                      </div>
                      <div className="flex items-center justify-center gap-1 mb-2">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            size={16}
                            className={s <= Math.round(avgRating) ? 'text-amber-400' : 'text-slate-300 dark:text-slate-700'}
                            fill={s <= Math.round(avgRating) ? 'currentColor' : 'none'}
                          />
                        ))}
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Based on {reviews.length} reviews</p>
                    </div>

                    {/* Rating Bars */}
                    <div className="space-y-2">
                      {ratingBreakdown.map(({ stars, count, pct }) => (
                        <div key={stars} className="flex items-center gap-3">
                          <span className="text-xs font-bold text-slate-500 dark:text-slate-400 w-8 text-right">{stars}★</span>
                          <div className="flex-1 h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-amber-400 rounded-full transition-all duration-700"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 w-6">{count}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Write a Review */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                    <MessageCircle size={18} className="text-blue-500" />
                    Write a Review
                  </h3>

                  {!isAuthenticated && (
                    <div className="mb-4 p-3.5 bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 text-xs font-semibold rounded-2xl flex items-center justify-between gap-3">
                      <span>Please sign in to rate this product and leave a review.</span>
                      <button
                        type="button"
                        onClick={() => requireAuth(() => {})}
                        className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl transition-all shadow-sm flex-shrink-0"
                      >
                        Sign In
                      </button>
                    </div>
                  )}

                  <div className="space-y-4">
                    {/* Star Rating Input */}
                    <div>
                      <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2 block">Your Rating</label>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <button
                            key={s}
                            onMouseEnter={() => setHoverRating(s)}
                            onMouseLeave={() => setHoverRating(0)}
                            onClick={() => {
                              if (!isAuthenticated) {
                                requireAuth(() => {});
                                return;
                              }
                              setReviewRating(s);
                            }}
                            className="p-0.5 transition-transform hover:scale-125"
                          >
                            <Star
                              size={22}
                              className={s <= (hoverRating || reviewRating) ? 'text-amber-400' : 'text-slate-300 dark:text-slate-700'}
                              fill={s <= (hoverRating || reviewRating) ? 'currentColor' : 'none'}
                            />
                          </button>
                        ))}
                        <span className="text-xs text-slate-500 dark:text-slate-400 ml-2">{reviewRating}/5</span>
                      </div>
                    </div>

                    {/* Review Text */}
                    <textarea
                      rows={3}
                      value={reviewText}
                      readOnly={!isAuthenticated}
                      onClick={() => {
                        if (!isAuthenticated) requireAuth(() => {});
                      }}
                      onFocus={() => {
                        if (!isAuthenticated) requireAuth(() => {});
                      }}
                      onChange={(e) => setReviewText(e.target.value)}
                      placeholder={isAuthenticated ? "Share your experience with this product..." : "Please sign in to write a review..."}
                      className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 resize-none transition-colors cursor-pointer"
                    />

                    <button
                      onClick={handleSubmitReview}
                      disabled={submittingReview || (isAuthenticated && !reviewText.trim())}
                      className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-sm font-bold rounded-xl shadow-lg shadow-blue-600/20 transition-all disabled:opacity-50 flex items-center gap-2"
                    >
                      <Send size={14} />
                      {submittingReview
                        ? 'Posting...'
                        : isAuthenticated
                        ? 'Post Review'
                        : 'Sign in to Review'}
                    </button>
                  </div>
                </div>

                {/* Reviews List */}
                <div className="space-y-4">
                  {reviews.map((review) => {
                    const isOwner = Boolean(
                      isAuthenticated && user?.id && review.userId && String(review.userId) === String(user.id)
                    );
                    const isEdited = Boolean(
                      review.updatedAt &&
                      review.createdAt &&
                      new Date(review.updatedAt).getTime() - new Date(review.createdAt).getTime() > 2000
                    );

                    return (
                      <div
                        key={review.id}
                        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 hover:shadow-md transition-shadow group"
                      >
                        <div className="flex items-start gap-3">
                          <img
                            src={review.avatar}
                            alt={review.name}
                            className="w-10 h-10 rounded-full object-cover flex-shrink-0 border-2 border-slate-200 dark:border-slate-700"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <div className="flex items-center gap-2">
                                <h4 className="text-sm font-bold text-slate-900 dark:text-white">{review.name}</h4>
                                <span className="text-[11px] text-slate-400 dark:text-slate-500 flex-shrink-0">• {review.date}</span>
                                {isEdited && (
                                  <span className="text-[10px] text-slate-400 dark:text-slate-500 italic">(edited)</span>
                                )}
                              </div>

                              {/* Owner Actions (Edit / Delete) - STRICTLY OWNER ONLY */}
                              {isOwner && editingReviewId !== review.id && (
                                <div className="flex items-center gap-1.5 opacity-80 group-hover:opacity-100 transition-opacity">
                                  <button
                                    type="button"
                                    onClick={() => handleStartEditReview(review)}
                                    className="p-1 text-slate-400 hover:text-blue-500 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-950/30 transition-colors"
                                    title="Edit review"
                                    aria-label="Edit review"
                                  >
                                    <Edit2 size={13} />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setReviewToDelete(review)}
                                    className="p-1 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                                    title="Delete review"
                                    aria-label="Delete review"
                                  >
                                    <Trash2 size={13} />
                                  </button>
                                </div>
                              )}
                            </div>

                            {editingReviewId === review.id ? (
                              <div className="mt-3 space-y-3 p-4 bg-slate-50 dark:bg-slate-800/60 border border-blue-500/40 rounded-xl">
                                <div>
                                  <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-1 block">Rating</label>
                                  <div className="flex items-center gap-1">
                                    {[1, 2, 3, 4, 5].map((s) => (
                                      <button
                                        key={s}
                                        type="button"
                                        onClick={() => setEditReviewRating(s)}
                                        className="p-0.5 transition-transform hover:scale-110"
                                      >
                                        <Star
                                          size={16}
                                          className={s <= editReviewRating ? 'text-amber-400' : 'text-slate-300 dark:text-slate-600'}
                                          fill={s <= editReviewRating ? 'currentColor' : 'none'}
                                        />
                                      </button>
                                    ))}
                                    <span className="text-xs text-slate-500 ml-1.5">{editReviewRating}/5</span>
                                  </div>
                                </div>

                                <div>
                                  <textarea
                                    value={editReviewText}
                                    onChange={(e) => setEditReviewText(e.target.value)}
                                    rows={3}
                                    className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                                  />
                                </div>

                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => handleSaveEditReview(review.id)}
                                    disabled={updatingReview}
                                    className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-lg transition-all shadow-sm flex items-center gap-1"
                                  >
                                    <Check size={12} />
                                    <span>{updatingReview ? 'Saving...' : 'Save'}</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={handleCancelEditReview}
                                    className="px-3.5 py-1.5 bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 font-bold text-xs rounded-lg transition-all flex items-center gap-1"
                                  >
                                    <X size={12} />
                                    <span>Cancel</span>
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <>
                                <div className="flex items-center gap-1 mb-2">
                                  {[1, 2, 3, 4, 5].map((s) => (
                                    <Star
                                      key={s}
                                      size={12}
                                      className={s <= review.rating ? 'text-amber-400' : 'text-slate-300 dark:text-slate-700'}
                                      fill={s <= review.rating ? 'currentColor' : 'none'}
                                    />
                                  ))}
                                </div>
                                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{review.comment}</p>
                                <button className="mt-2 flex items-center gap-1.5 text-xs text-slate-400 hover:text-blue-500 transition-colors">
                                  <ThumbsUp size={12} /> Helpful
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Review Delete Confirmation Modal */}
                {reviewToDelete && (
                  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 max-w-sm w-full shadow-2xl space-y-4">
                      <div className="flex items-center gap-3 text-rose-500">
                        <div className="w-10 h-10 rounded-full bg-rose-500/10 flex items-center justify-center flex-shrink-0">
                          <Trash2 size={18} />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white">Delete Review?</h4>
                          <p className="text-xs text-slate-500 dark:text-slate-400">This action cannot be undone.</p>
                        </div>
                      </div>

                      <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl line-clamp-3 italic">
                        "{reviewToDelete.comment}"
                      </p>

                      <div className="flex items-center justify-end gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setReviewToDelete(null)}
                          disabled={deletingReview}
                          className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold rounded-xl transition-all"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={handleConfirmDeleteReview}
                          disabled={deletingReview}
                          className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-rose-600/30 transition-all flex items-center gap-1.5"
                        >
                          <Trash2 size={12} />
                          <span>{deletingReview ? 'Deleting...' : 'Delete'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        {/* === YOU MAY ALSO LIKE === */}
        {relatedProducts.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-pink-600 rounded-2xl flex items-center justify-center shadow-lg shadow-purple-600/20">
                  <Package size={18} className="text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-black text-slate-900 dark:text-white">You May Also Like</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Similar products from our collection</p>
                </div>
              </div>
              <Link
                href="/shop"
                className="text-xs font-bold text-blue-500 hover:text-blue-400 flex items-center gap-1 transition-colors"
              >
                View All <ChevronRight size={14} />
              </Link>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {relatedProducts.map((rp: any, idx) => {
                const rpPrice = Number(rp.numericPrice) || parseInt(String(rp.price || '').replace(/[^0-9]/g, '')) || 0;
                return (
                  <Link
                    key={rp.id || idx}
                    href={`/shop/${rp.id}`}
                    className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                  >
                    <div className="relative h-48 overflow-hidden">
                      <img
                        src={rp.image}
                        alt={rp.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      {rp.badge && (
                        <span className="absolute top-3 left-3 px-2 py-0.5 bg-rose-500 text-white text-[10px] font-bold rounded-full uppercase">
                          {rp.badge}
                        </span>
                      )}
                    </div>
                    <div className="p-4">
                      <p className="text-[10px] font-bold text-blue-500 uppercase mb-1">{rp.category}</p>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-2 line-clamp-1 group-hover:text-blue-500 transition-colors">
                        {rp.name}
                      </h3>
                      <div className="flex items-center justify-between">
                        <span className="text-base font-black text-slate-900 dark:text-white">${rpPrice.toLocaleString()}</span>
                        <div className="flex items-center gap-1">
                          <Star size={12} className="text-amber-400" fill="currentColor" />
                          <span className="text-xs font-bold text-slate-500">{rp.rating || '4.5'}</span>
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </div>

      <BackToTop />
      <Footer />
    </div>
    </PageTransition>
  );
};

export default ShopDetailPage;
