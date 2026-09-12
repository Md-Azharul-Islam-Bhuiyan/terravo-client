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
import { FaCalendarAlt, FaClock, FaFeatherAlt, FaLeaf, FaCompass, FaBookOpen } from "react-icons/fa";
import { BsArrowRightShort } from "react-icons/bs";
import { HiSearch, HiX, HiSparkles, HiOutlineDocumentText } from "react-icons/hi";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { Api } from "@/lib/api/apiClient";

interface BlogPost {
  id: number;
  title: string;
  image: string;
  excerpt: string;
  date: string;
  readTime: string;
  author: string;
  category: string;
}

const fallbackBlogPosts: BlogPost[] = [
  {
    id: 1,
    title: '10 Best Hidden Beaches in Southeast Asia',
    image: 'https://images.pexels.com/photos/1450353/pexels-photo-1450353.jpeg?auto=compress&cs=tinysrgb&w=800',
    excerpt: 'Discover pristine white sand beaches and turquoise waters off the beaten path.',
    date: 'March 15, 2024',
    readTime: '5 min read',
    author: 'Elena Rostova',
    category: 'Beach Escapes',
  },
  {
    id: 2,
    title: 'Ultimate Mountain Trekking Guide for Beginners',
    image: 'https://images.pexels.com/photos/4555893/pexels-photo-4555893.jpeg?auto=compress&cs=tinysrgb&w=800',
    excerpt: 'Essential gear, preparation tips, and breathtaking alpine routes for your next adventure.',
    date: 'March 10, 2024',
    readTime: '8 min read',
    author: 'Marcus Vance',
    category: 'Adventure',
  },
  {
    id: 3,
    title: 'Cultural Travel Tips: Respecting Local Traditions',
    image: 'https://images.pexels.com/photos/4390720/pexels-photo-4390720.jpeg?auto=compress&cs=tinysrgb&w=800',
    excerpt: 'How to connect meaningfully with local communities while traveling responsibly.',
    date: 'March 5, 2024',
    readTime: '6 min read',
    author: 'Aisha Patel',
    category: 'Culture & Stays',
  },
  {
    id: 4,
    title: 'How to Pack Ultra-Light for a 3-Week European Tour',
    image: 'https://images.pexels.com/photos/1058959/pexels-photo-1058959.jpeg?auto=compress&cs=tinysrgb&w=800',
    excerpt: 'Master the capsule wardrobe and smart compression techniques to travel with just a carry-on.',
    date: 'February 28, 2024',
    readTime: '7 min read',
    author: 'Leo Sterling',
    category: 'Travel Tips',
  },
  {
    id: 5,
    title: 'Top 5 Sustainable Eco-Resorts in Costa Rica',
    image: 'https://images.pexels.com/photos/2422265/pexels-photo-2422265.jpeg?auto=compress&cs=tinysrgb&w=800',
    excerpt: 'Experience rainforest biodiversity while staying in luxurious zero-emission carbon-neutral lodges.',
    date: 'February 20, 2024',
    readTime: '9 min read',
    author: 'Elena Rostova',
    category: 'Beach Escapes',
  },
  {
    id: 6,
    title: 'Aurora Borealis Hunting: The Complete Arctic Guide',
    image: 'https://images.pexels.com/photos/1933319/pexels-photo-1933319.jpeg?auto=compress&cs=tinysrgb&w=800',
    excerpt: 'The best seasons, forecast tools, and camera settings to capture the mesmerizing Northern Lights.',
    date: 'February 12, 2024',
    readTime: '10 min read',
    author: 'Marcus Vance',
    category: 'Adventure',
  },
];

const BlogPage = () => {
  const { t } = useTranslation();
  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [allPosts, setAllPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  const categories = ["All", "Beach Escapes", "Adventure", "Culture & Stays", "Travel Tips"];

  useEffect(() => {
    async function loadBlogs() {
      setLoading(true);
      try {
        const apiBlogs = await Api.getBlogs();
        if (apiBlogs && apiBlogs.length > 0) {
          setAllPosts(apiBlogs);
        } else {
          setAllPosts(fallbackBlogPosts);
        }
      } catch {
        setAllPosts(fallbackBlogPosts);
      }
      setLoading(false);
    }
    loadBlogs();
  }, []);

  useEffect(() => {
    Aos.init({ duration: 800, once: true });
  }, []);

  // Filtered Posts
  const filteredPosts = useMemo(() => {
    return allPosts.filter((post) => {
      // Search
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase();
        const matchesTitle = post.title.toLowerCase().includes(query);
        const matchesExcerpt = post.excerpt.toLowerCase().includes(query);
        const matchesCat = post.category.toLowerCase().includes(query);
        const matchesAuthor = post.author?.toLowerCase().includes(query);
        if (!matchesTitle && !matchesExcerpt && !matchesCat && !matchesAuthor) {
          return false;
        }
      }

      // Category
      if (activeCategory !== "All") {
        if (post.category.toLowerCase() !== activeCategory.toLowerCase()) {
          return false;
        }
      }

      return true;
    });
  }, [allPosts, searchTerm, activeCategory]);

  return (
    <PageTransition>
      <div id="main-content" className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
        <Topbar />
        <Navbar />

        {/* Breadcrumb Navigation */}
        <div className="bg-slate-100/60 dark:bg-slate-900/60 border-b border-slate-200/80 dark:border-slate-800/80 py-3 px-4 lg:px-8">
          <div className="max-w-[1440px] mx-auto">
            <Breadcrumb items={[{ label: t.nav.home || "Home", href: "/" }, { label: t.nav.blog || "Blog" }]} />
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
              <span>{t.blogPage?.tag || "CHRONICLES OF THE EARTH"}</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-gray-900 dark:text-white tracking-tight mb-4 leading-tight">
              {t.blogPage.title}{" "}
              <span className="bg-gradient-to-r from-blue-600 via-indigo-500 to-cyan-400 bg-clip-text text-transparent">
                {t.blogPage.titleHighlight}
              </span>
            </h1>

            <p className="text-slate-600 dark:text-slate-300 text-base sm:text-lg font-normal leading-relaxed max-w-2xl mx-auto mb-8">
              {t.blogPage.subtitle}
            </p>

            {/* Quick Trust Chips */}
            <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-semibold text-slate-600 dark:text-slate-300">
              <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white/70 dark:bg-slate-900/70 border border-slate-200/60 dark:border-slate-800/60 shadow-sm backdrop-blur-sm">
                <FaBookOpen className="text-blue-500 text-xs" />
                <span>Field Notes &amp; Insider Guides</span>
              </div>
              <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white/70 dark:bg-slate-900/70 border border-slate-200/60 dark:border-slate-800/60 shadow-sm backdrop-blur-sm">
                <FaLeaf className="text-emerald-500 text-xs" />
                <span>Conservation Stories</span>
              </div>
              <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white/70 dark:bg-slate-900/70 border border-slate-200/60 dark:border-slate-800/60 shadow-sm backdrop-blur-sm">
                <FaCompass className="text-indigo-500 text-xs" />
                <span>Curated Expert Perspectives</span>
              </div>
            </div>
          </div>
        </section>

        {/* Main Content Area */}
        <div className="py-12 lg:py-16 px-4 lg:px-8 max-w-[1440px] mx-auto w-full flex-1">
          
          {/* Search & Category Filter Controls */}
          <div className="max-w-3xl mx-auto mb-12 flex flex-col gap-6">
            {/* Search Input */}
            <div className="relative flex items-center bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-2xl p-2 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20 shadow-lg shadow-blue-950/5 transition-all">
              <div className="p-2.5 rounded-xl text-blue-500 dark:text-blue-400 flex-shrink-0">
                <HiSearch className="text-xl" />
              </div>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search articles, guides, destinations, or authors..."
                className="w-full bg-transparent pr-10 py-1.5 text-sm font-semibold text-gray-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  className="absolute right-4 p-1.5 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors"
                  title="Clear search"
                  aria-label="Clear search"
                >
                  <HiX className="text-base" />
                </button>
              )}
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {categories.map((cat) => {
                const isSelected = activeCategory === cat;
                const count = cat === "All" 
                  ? allPosts.length 
                  : allPosts.filter(p => p.category.toLowerCase() === cat.toLowerCase()).length;
                return (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`px-4 py-2 rounded-full text-xs font-bold transition-all duration-300 flex items-center gap-2 ${
                      isSelected
                        ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/30 scale-105"
                        : "bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:text-gray-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-700"
                    }`}
                  >
                    <span>{cat}</span>
                    <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                      isSelected ? "bg-white/25 text-white" : "bg-slate-200 dark:bg-slate-800 text-slate-500"
                    }`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Search & Filter Banner */}
          {(searchTerm || activeCategory !== "All") && (
            <div className="mb-8 p-4 rounded-3xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/90 dark:border-slate-800/90 backdrop-blur-xl flex flex-wrap items-center justify-between gap-3 animate-fade-in shadow-lg shadow-blue-950/5">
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

                {activeCategory !== "All" && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-600 text-white shadow-sm">
                    <span>{activeCategory}</span>
                    <button
                      onClick={() => setActiveCategory("All")}
                      className="ml-1 hover:text-indigo-200 font-black"
                      title="Clear category"
                      aria-label="Clear category filter"
                    >
                      <HiX className="text-xs" />
                    </button>
                  </span>
                )}
              </div>

              <button
                onClick={() => {
                  setSearchTerm("");
                  setActiveCategory("All");
                }}
                className="text-xs font-bold text-rose-500 hover:text-rose-600 dark:hover:text-rose-400 flex items-center gap-1 hover:underline ml-auto"
              >
                Clear all
              </button>
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="bg-slate-100 dark:bg-slate-900 rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-xl flex flex-col justify-between animate-pulse"
                >
                  <div className="h-[220px] w-full bg-slate-200 dark:bg-slate-800"></div>
                  <div className="p-6 space-y-4">
                    <div className="h-3 w-20 bg-slate-200 dark:bg-slate-800 rounded"></div>
                    <div className="h-6 w-3/4 bg-slate-200 dark:bg-slate-800 rounded"></div>
                    <div className="h-3 w-full bg-slate-200 dark:bg-slate-800 rounded"></div>
                    <div className="h-3 w-2/3 bg-slate-200 dark:bg-slate-800 rounded"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : filteredPosts.length === 0 ? (
            <div className="py-20 px-6 text-center bg-white/60 dark:bg-slate-900/60 rounded-3xl border border-slate-200/80 dark:border-slate-800/80 shadow-xl backdrop-blur-xl">
              <div className="w-16 h-16 mx-auto mb-4 rounded-3xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center text-3xl">
                <HiOutlineDocumentText />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                No stories match your search
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto mb-6">
                We couldn&apos;t find any articles matching your search query or selected topic. Try searching with different keywords.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchTerm("");
                  setActiveCategory("All");
                }}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-blue-500/25 hover:scale-105 active:scale-95 transition-all"
              >
                <span>Reset Filters</span>
              </button>
            </div>
          ) : (
            <>
              {/* Featured Top Article (When viewing All and no search filter) */}
              {activeCategory === "All" && !searchTerm && filteredPosts.length > 0 && (
                <div className="group bg-slate-100 dark:bg-slate-900 rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 hover:border-blue-500/50 shadow-2xl hover:shadow-blue-500/10 transition-all duration-500 mb-16 grid lg:grid-cols-2 gap-0 hover:-translate-y-1">
                  <div className="relative h-[300px] lg:h-auto overflow-hidden">
                    <img
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      src={filteredPosts[0].image}
                      alt={filteredPosts[0].title}
                      onError={(e) => {
                        e.currentTarget.src = "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=compress&cs=tinysrgb&w=1200";
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-slate-100 dark:from-slate-900 via-transparent to-transparent opacity-80"></div>
                    <div className="absolute top-6 left-6 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-black px-4 py-1.5 rounded-full uppercase tracking-wider shadow-lg shadow-blue-500/25">
                      {filteredPosts[0].category}
                    </div>
                  </div>

                  <div className="p-8 lg:p-12 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-3 text-slate-500 text-xs font-semibold mb-4">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-[10px] font-bold text-white shadow-sm ring-2 ring-blue-500/30">
                            {filteredPosts[0].author ? filteredPosts[0].author.charAt(0) : "T"}
                          </div>
                          <span className="text-slate-800 dark:text-slate-200">{filteredPosts[0].author}</span>
                        </div>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <FaCalendarAlt className="text-slate-500 dark:text-slate-400" />
                          {filteredPosts[0].date}
                        </span>
                        <span>•</span>
                        <span>{filteredPosts[0].readTime}</span>
                      </div>

                      <Link href={`/blog/${filteredPosts[0].id}`}>
                        <h2 className="text-2xl sm:text-4xl font-black text-gray-900 dark:text-white group-hover:text-blue-400 transition-colors mb-4 leading-tight">
                          {filteredPosts[0].title}
                        </h2>
                      </Link>

                      <p className="text-slate-700 dark:text-slate-300 text-base font-light leading-relaxed mb-8">
                        {filteredPosts[0].excerpt}
                      </p>
                    </div>

                    <Link
                      href={`/blog/${filteredPosts[0].id}`}
                      className="w-fit flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-blue-600/30 transition-all hover:scale-105 active:scale-95"
                    >
                      <span>{t.blogPage.readFeatured}</span>
                      <BsArrowRightShort size={20} />
                    </Link>
                  </div>
                </div>
              )}

              {/* Article Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {(activeCategory === "All" && !searchTerm ? filteredPosts.slice(1) : filteredPosts).map((post) => (
                  <article
                    key={post.id}
                    className="group bg-slate-100 dark:bg-slate-900 rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 hover:border-blue-500/50 shadow-xl hover:shadow-2xl hover:shadow-blue-500/15 transition-all duration-500 hover:-translate-y-2 flex flex-col justify-between premium-card"
                  >
                    {/* Image Container */}
                    <div className="relative h-[220px] w-full overflow-hidden">
                      <img
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                        src={post.image}
                        alt={post.title}
                        onError={(e) => {
                          e.currentTarget.src = "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=compress&cs=tinysrgb&w=1200";
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-100 dark:from-slate-900 via-transparent to-transparent opacity-80"></div>

                      <div className="absolute top-4 left-4 bg-gradient-to-r from-blue-600 to-indigo-600 backdrop-blur-md text-white text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-md shadow-blue-500/20">
                        {post.category}
                      </div>
                    </div>

                    {/* Card Body */}
                    <div className="p-6 flex flex-col justify-between flex-1">
                      <div>
                        <div className="flex items-center gap-3 text-slate-500 text-xs font-medium mb-3">
                          <span className="flex items-center gap-1">
                            <FaCalendarAlt className="text-blue-500" />
                            {post.date}
                          </span>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <FaClock className="text-slate-500 dark:text-slate-400" />
                            {post.readTime}
                          </span>
                        </div>

                        <Link href={`/blog/${post.id}`}>
                          <h3 className="text-xl font-bold text-gray-900 dark:text-white group-hover:text-blue-400 transition-colors mb-3 line-clamp-2 leading-snug">
                            {post.title}
                          </h3>
                        </Link>

                        <p className="text-slate-500 dark:text-slate-400 text-xs leading-relaxed line-clamp-2 font-light mb-6">
                          {post.excerpt}
                        </p>
                      </div>

                      <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-600 flex items-center justify-center text-[10px] font-bold text-white shadow-sm ring-2 ring-blue-500/20">
                            {post.author ? post.author.charAt(0) : "T"}
                          </div>
                          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                            {post.author}
                          </span>
                        </div>

                        <Link
                          href={`/blog/${post.id}`}
                          className="flex items-center gap-1 text-xs font-bold text-blue-500 hover:text-blue-400 group-hover:translate-x-1 transition-all"
                        >
                          <span>{t.blogPage.readStory || "Read Article"}</span>
                          <BsArrowRightShort size={16} />
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}
        </div>

        <BackToTop />
        <Footer />
      </div>
    </PageTransition>
  );
};

export default BlogPage;
