'use client'

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { BsArrowRightShort } from "react-icons/bs";
import { FaCalendarAlt, FaClock } from "react-icons/fa";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { Api } from "@/lib/api/apiClient";

const Blog = () => {
  const { t } = useTranslation();
  const [blogPosts, setBlogPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchBlogs() {
      const data = await Api.getBlogs();
      if (data && data.length > 0) {
        setBlogPosts(data.slice(0, 3));
      }
      setLoading(false);
    }
    fetchBlogs();
  }, []);

  return (
    <section className="w-full py-20 px-4 lg:px-8 bg-white dark:bg-slate-950 border-t border-slate-100 dark:border-slate-900">
      <div className="max-w-[1440px] mx-auto">
        {/* Section Header */}
        <div data-aos="fade-up" className="text-center mb-16 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-600 dark:text-blue-400 text-xs font-bold uppercase tracking-widest mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
            <span>{t.blogSection.tag || "FIELD NOTES & EXPEDITIONS"}</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-black text-gray-900 dark:text-white tracking-tight mb-4">
            Travel Stories &amp;{" "}
            <span className="bg-gradient-to-r from-blue-600 via-indigo-500 to-cyan-400 bg-clip-text text-transparent">
              Global Insights
            </span>
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-base">
            {t.blogSection.subtitle}
          </p>
        </div>

        {/* Blog Posts Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-slate-100 dark:bg-slate-900 rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 animate-pulse">
                <div className="h-[220px] bg-slate-200 dark:bg-slate-800"></div>
                <div className="p-6 space-y-4">
                  <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/3"></div>
                  <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded w-3/4"></div>
                  <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-full"></div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {blogPosts.map((post, idx) => (
              <article
                key={post.id}
                data-aos="fade-up"
                data-aos-delay={idx * 100}
                className="group bg-slate-50/90 dark:bg-slate-900/90 backdrop-blur-xl rounded-3xl overflow-hidden border border-slate-200/80 dark:border-white/[0.08] hover:border-blue-500/50 shadow-xl hover:shadow-2xl hover:shadow-blue-500/10 transition-all duration-500 hover:-translate-y-2 flex flex-col justify-between"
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
                  
                  {/* Category Badge */}
                  <div className="absolute top-4 left-4 bg-blue-600/90 backdrop-blur-md text-white text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                    {post.category}
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-6 flex flex-col justify-between flex-1">
                  <div>
                    <div className="flex items-center gap-4 text-slate-500 text-xs font-medium mb-3">
                      <span className="flex items-center gap-1">
                        <FaCalendarAlt className="text-blue-500" />
                        {post.date}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <FaClock className="text-slate-500 dark:text-slate-400" />
                        {post.readTime} {t.blogSection.minRead}
                      </span>
                    </div>

                    <Link href={`/blog/${post.id}`}>
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white group-hover:text-blue-400 transition-colors mb-3 line-clamp-2 leading-snug">
                        {post.title}
                      </h3>
                    </Link>

                    <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed mb-6 line-clamp-3">
                      {post.excerpt}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
                    <Link
                      href={`/blog/${post.id}`}
                      className="flex items-center gap-1 text-sm font-semibold text-blue-400 hover:text-blue-600 dark:hover:text-blue-300 group-hover:translate-x-1 transition-all"
                    >
                      <span>{t.blogSection.readMore}</span>
                      <BsArrowRightShort size={24} />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default Blog;
