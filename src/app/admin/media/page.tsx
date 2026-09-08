"use client";

import { useState, useEffect } from "react";
import {
  Image as ImageIcon,
  Upload,
  Search,
  Trash2,
  Copy,
  Check,
  Filter,
  RefreshCw,
  ExternalLink,
} from "lucide-react";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_SERVER_API_URL || "http://localhost:5000/api/v1";

interface MediaItem {
  id: string;
  title: string;
  url: string;
  size: string;
  category:
    | "Destination"
    | "Package"
    | "Product"
    | "Blog"
    | "Transport"
    | "General";
  date: string;
}

export default function MediaPage() {
  const [mediaList, setMediaList] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [newUrl, setNewUrl] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [newCat, setNewCat] = useState<
    "Destination" | "Package" | "Product" | "Blog" | "Transport" | "General"
  >("General");

  const fetchAllMedia = async () => {
    setLoading(true);
    try {
      const [destRes, pkgRes, prodRes, transRes, blogRes, customRes] =
        await Promise.allSettled([
          fetch(`${API_BASE_URL}/destinations`),
          fetch(`${API_BASE_URL}/packages`),
          fetch(`${API_BASE_URL}/products`),
          fetch(`${API_BASE_URL}/transports`),
          fetch(`${API_BASE_URL}/blogs`),
          fetch(`${API_BASE_URL}/site-content/section/media`),
        ]);

      const items: MediaItem[] = [];

      // 1. Destinations
      if (destRes.status === "fulfilled" && destRes.value.ok) {
        const dests = (await destRes.value.json()).data || [];
        dests.forEach((d: any) => {
          if (d.imgUrl) {
            items.push({
              id: `dest-${d.id}`,
              title: d.title || "Destination Image",
              url: d.imgUrl,
              size: "1.4 MB",
              category: "Destination",
              date: d.createdAt
                ? new Date(d.createdAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })
                : "Live",
            });
          }
        });
      }

      // 2. Packages
      if (pkgRes.status === "fulfilled" && pkgRes.value.ok) {
        const pkgs = (await pkgRes.value.json()).data || [];
        pkgs.forEach((p: any) => {
          if (p.imgUrl) {
            items.push({
              id: `pkg-${p.id}`,
              title: p.title || "Package Image",
              url: p.imgUrl,
              size: "1.8 MB",
              category: "Package",
              date: p.createdAt
                ? new Date(p.createdAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })
                : "Live",
            });
          }
        });
      }

      // 3. Products
      if (prodRes.status === "fulfilled" && prodRes.value.ok) {
        const prods = (await prodRes.value.json()).data || [];
        prods.forEach((p: any) => {
          if (p.image) {
            items.push({
              id: `prod-${p.id}`,
              title: p.name || "Product Image",
              url: p.image,
              size: "720 KB",
              category: "Product",
              date: p.createdAt
                ? new Date(p.createdAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })
                : "Live",
            });
          }
        });
      }

      // 4. Transports
      if (transRes.status === "fulfilled" && transRes.value.ok) {
        const trans = (await transRes.value.json()).data || [];
        trans.forEach((t: any) => {
          if (t.img) {
            items.push({
              id: `trans-${t.id}`,
              title: t.name || "Transport Fleet Image",
              url: t.img,
              size: "1.1 MB",
              category: "Transport",
              date: t.createdAt
                ? new Date(t.createdAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })
                : "Live",
            });
          }
        });
      }

      // 5. Blogs
      if (blogRes.status === "fulfilled" && blogRes.value.ok) {
        const blogs = (await blogRes.value.json()).data || [];
        blogs.forEach((b: any) => {
          if (b.image) {
            items.push({
              id: `blog-${b.id}`,
              title: b.title || "Blog Banner Image",
              url: b.image,
              size: "1.5 MB",
              category: "Blog",
              date: b.date || "Recent",
            });
          }
        });
      }

      // 6. Custom uploaded media from SiteContent
      if (customRes.status === "fulfilled" && customRes.value.ok) {
        const customData = (await customRes.value.json()).data || [];
        const customItem = customData.find(
          (c: any) => c.key === "custom_assets",
        );
        if (customItem && Array.isArray(customItem.value)) {
          items.push(...customItem.value);
        }
      }

      setMediaList(items);
    } catch (err) {
      console.error("Failed to aggregate media", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllMedia();
  }, []);

  const filtered = mediaList.filter((item) => {
    const matchesSearch = item.title
      .toLowerCase()
      .includes(search.toLowerCase());
    const matchesCat =
      categoryFilter === "All" || item.category === categoryFilter;
    return matchesSearch && matchesCat;
  });

  const handleCopy = (id: string, url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleAddMedia = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUrl || !newTitle) return;

    const newItem: MediaItem = {
      id: `custom-${Date.now()}`,
      title: newTitle,
      url: newUrl,
      size: "1.2 MB",
      category: newCat,
      date: "Today",
    };

    const updated = [newItem, ...mediaList];
    setMediaList(updated);
    setNewUrl("");
    setNewTitle("");
    setShowUploadModal(false);

    try {
      const token =
        localStorage.getItem("terravo_token") ||
        localStorage.getItem("travello_token");
      const customOnly = updated.filter((m) => m.id.startsWith("custom-"));
      await fetch(`${API_BASE_URL}/site-content`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          section: "media",
          key: "custom_assets",
          value: customOnly,
        }),
      });
    } catch (err) {
      console.error("Failed to persist custom asset", err);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">
            Media & Asset Library
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Live media assets aggregated from all active destinations, packages,
            products, and blogs
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchAllMedia}
            className="flex items-center gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white transition-all shadow-sm"
          >
            <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
            <span>Sync Assets</span>
          </button>
          <button
            onClick={() => setShowUploadModal(true)}
            className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-blue-600/20 transition-all self-start sm:self-auto"
          >
            <Upload size={15} />
            <span>Register Asset URL</span>
          </button>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between bg-white dark:bg-slate-900/80 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800/60 shadow-sm">
        <div className="relative w-full sm:w-80">
          <Search
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
            size={14}
          />
          <input
            type="text"
            placeholder="Search assets by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/50 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          {[
            "All",
            "Destination",
            "Package",
            "Product",
            "Transport",
            "Blog",
            "General",
          ].map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                categoryFilter === cat
                  ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                  : "bg-slate-100 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="py-20 text-center text-slate-400 flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs">Aggregating assets across database...</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800/60 rounded-2xl p-16 text-center text-slate-500 shadow-sm">
          <ImageIcon className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-400">
            No media assets found
          </p>
          <p className="text-xs mt-1">
            Assets will appear automatically as packages, products, and
            destinations are created.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="bg-white dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800/60 hover:border-slate-300 dark:hover:border-slate-700 rounded-2xl overflow-hidden group flex flex-col transition-all shadow-sm"
            >
              <div className="relative aspect-[4/3] bg-slate-100 dark:bg-slate-950 overflow-hidden">
                <img
                  src={item.url}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = "none";
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-2">
                  <span className="text-[10px] text-white font-medium truncate">
                    {item.size}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleCopy(item.id, item.url)}
                      className="p-1 rounded-md bg-slate-800/90 text-white hover:bg-blue-600 transition-colors"
                      title="Copy Image URL"
                    >
                      {copiedId === item.id ? (
                        <Check size={11} className="text-emerald-400" />
                      ) : (
                        <Copy size={11} />
                      )}
                    </button>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1 rounded-md bg-slate-800/90 text-white hover:bg-blue-600 transition-colors"
                      title="Open in new tab"
                    >
                      <ExternalLink size={11} />
                    </a>
                  </div>
                </div>
              </div>

              <div className="p-2.5 flex flex-col justify-between flex-1">
                <p
                  className="text-xs font-bold text-slate-900 dark:text-white truncate leading-tight mb-1"
                  title={item.title}
                >
                  {item.title}
                </p>
                <div className="flex items-center justify-between text-[10px] text-slate-500">
                  <span className="bg-slate-100 dark:bg-slate-800/80 px-1.5 py-0.5 rounded text-[9px] font-semibold text-slate-700 dark:text-slate-300">
                    {item.category}
                  </span>
                  <span>{item.date}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 w-full max-w-md shadow-2xl animate-fade-in">
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">
              Register Asset URL
            </h3>
            <form onSubmit={handleAddMedia} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">
                  Asset Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Tropical Maldives Sunset Banner"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">
                  Image URL
                </label>
                <input
                  type="url"
                  required
                  placeholder="https://images.unsplash.com/..."
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">
                  Category
                </label>
                <select
                  value={newCat}
                  onChange={(e) => setNewCat(e.target.value as any)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="Destination">Destination</option>
                  <option value="Package">Package</option>
                  <option value="Product">Product</option>
                  <option value="Transport">Transport</option>
                  <option value="Blog">Blog</option>
                  <option value="General">General</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/20"
                >
                  Register Asset
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
