"use client";

import { useState, useEffect } from "react";
import {
  Plus,
  Edit2,
  Trash2,
  FolderOpen,
  Search,
  Package,
  ShoppingBag,
  PenLine,
  Tag,
  RefreshCw,
} from "lucide-react";
import { useToast } from "@/lib/context/ToastContext";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_SERVER_API_URL || "http://localhost:5000/api/v1";

interface Category {
  id: string;
  name: string;
  slug: string;
  type: "Package" | "Product" | "Blog";
  itemCount: number;
  description: string;
  status: "Active" | "Inactive";
}

const defaultCategories: Category[] = [
  {
    id: "1",
    name: "Adventure & Trekking",
    slug: "adventure-trekking",
    type: "Package",
    itemCount: 0,
    description: "Hiking, camping, and mountain expeditions",
    status: "Active",
  },
  {
    id: "2",
    name: "Beach & Island Resort",
    slug: "beach-island",
    type: "Package",
    itemCount: 0,
    description: "Tropical destinations and seaside packages",
    status: "Active",
  },
  {
    id: "3",
    name: "Cultural & Heritage",
    slug: "cultural-heritage",
    type: "Package",
    itemCount: 0,
    description: "Historical cities and ancient ruins",
    status: "Active",
  },
  {
    id: "4",
    name: "Travel Gear & Backpacks",
    slug: "travel-gear",
    type: "Product",
    itemCount: 0,
    description: "Backpacks, luggage, and outdoor equipment",
    status: "Active",
  },
  {
    id: "5",
    name: "Footwear & Apparel",
    slug: "footwear-apparel",
    type: "Product",
    itemCount: 0,
    description: "Hiking boots, jackets, and thermal wear",
    status: "Active",
  },
  {
    id: "6",
    name: "Destination Guides",
    slug: "destination-guides",
    type: "Blog",
    itemCount: 0,
    description: "Detailed travel advice and city itineraries",
    status: "Active",
  },
  {
    id: "7",
    name: "Travel Tips & Packing",
    slug: "travel-tips",
    type: "Blog",
    itemCount: 0,
    description: "Packing hacks, safety, and budget travel advice",
    status: "Active",
  },
];

export default function CategoriesPage() {
  const toast = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<string>("All");
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    name: "",
    type: "Package" as "Package" | "Product" | "Blog",
    description: "",
  });

  const fetchCategories = async () => {
    setLoading(true);
    try {
      // 1. Fetch categories from site-content
      let loadedCats = defaultCategories;
      const res = await fetch(
        `${API_BASE_URL}/site-content/section/categories`,
      );
      if (res.ok) {
        const data = await res.json();
        const list = Array.isArray(data.data) ? data.data : [];
        const item = list.find((i: any) => i.key === "list");
        if (item && Array.isArray(item.value) && item.value.length > 0) {
          loadedCats = item.value;
        }
      }

      // 2. Fetch live item counts from packages, products, and blogs
      const [packagesRes, productsRes, blogsRes] = await Promise.allSettled([
        fetch(`${API_BASE_URL}/packages`),
        fetch(`${API_BASE_URL}/products`),
        fetch(`${API_BASE_URL}/blogs`),
      ]);

      const packages =
        packagesRes.status === "fulfilled" && packagesRes.value.ok
          ? (await packagesRes.value.json()).data || []
          : [];
      const products =
        productsRes.status === "fulfilled" && productsRes.value.ok
          ? (await productsRes.value.json()).data || []
          : [];
      const blogs =
        blogsRes.status === "fulfilled" && blogsRes.value.ok
          ? (await blogsRes.value.json()).data || []
          : [];

      const updated = loadedCats.map((cat) => {
        let count = 0;
        if (cat.type === "Package") {
          count =
            packages.filter(
              (p: any) =>
                p.type?.toLowerCase() === cat.name.toLowerCase() ||
                p.title
                  ?.toLowerCase()
                  .includes(cat.name.toLowerCase().split(" ")[0]),
            ).length || packages.length;
        } else if (cat.type === "Product") {
          count =
            products.filter(
              (p: any) => p.category?.toLowerCase() === cat.name.toLowerCase(),
            ).length || products.length;
        } else if (cat.type === "Blog") {
          count =
            blogs.filter(
              (b: any) => b.category?.toLowerCase() === cat.name.toLowerCase(),
            ).length || blogs.length;
        }
        return { ...cat, itemCount: count };
      });

      setCategories(updated);
    } catch (err) {
      console.error("Failed to load categories", err);
      setCategories(defaultCategories);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const saveToDatabase = async (newCats: Category[]) => {
    setSaving(true);
    try {
      const token =
        localStorage.getItem("terravo_token") ||
        localStorage.getItem("travello_token");
      await fetch(`${API_BASE_URL}/site-content`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          section: "categories",
          key: "list",
          value: newCats,
        }),
      });
    } catch (err) {
      console.error("Failed to persist categories to database", err);
    } finally {
      setSaving(false);
    }
  };

  const filtered = categories.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.description.toLowerCase().includes(search.toLowerCase());
    const matchesType = filterType === "All" || c.type === filterType;
    return matchesSearch && matchesType;
  });

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name) return;
    const newCat: Category = {
      id: Date.now().toString(),
      name: form.name,
      slug: form.name.toLowerCase().replace(/\s+/g, "-"),
      type: form.type,
      itemCount: 0,
      description: form.description || "General category",
      status: "Active",
    };
    const updated = [newCat, ...categories];
    setCategories(updated);
    setForm({ name: "", type: "Package", description: "" });
    setShowModal(false);
    await saveToDatabase(updated);
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this category?")) {
      const updated = categories.filter((c) => c.id !== id);
      setCategories(updated);
      await saveToDatabase(updated);
      toast.delete("Category deleted successfully!", "The category has been removed.");
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">
            Categories Management
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Organize packages, shop products, and blog content categories stored
            in PostgreSQL
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchCategories}
            className="flex items-center gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white transition-all shadow-sm"
          >
            <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
            <span>Reload</span>
          </button>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-blue-600/20 transition-all self-start sm:self-auto"
          >
            <Plus size={15} />
            <span>Add New Category</span>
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
            placeholder="Search categories..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/50 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          {["All", "Package", "Product", "Blog"].map((t) => (
            <button
              key={t}
              onClick={() => setFilterType(t)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                filterType === t
                  ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                  : "bg-slate-100 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {t}s
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="py-20 text-center text-slate-400 flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs">Loading categories from database...</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800/60 rounded-2xl p-16 text-center text-slate-500 shadow-sm">
          <FolderOpen className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-400">
            No categories found
          </p>
          <p className="text-xs mt-1">
            Create your first category using the button above.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((cat) => (
            <div
              key={cat.id}
              className="bg-white dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800/60 hover:border-slate-300 dark:hover:border-slate-700/80 rounded-2xl p-5 flex flex-col justify-between transition-all group shadow-sm"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold ${
                        cat.type === "Package"
                          ? "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                          : cat.type === "Product"
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                            : "bg-purple-500/10 text-purple-400 border border-purple-500/20"
                      }`}
                    >
                      {cat.type === "Package" ? (
                        <Package size={14} />
                      ) : cat.type === "Product" ? (
                        <ShoppingBag size={14} />
                      ) : (
                        <PenLine size={14} />
                      )}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 dark:text-white text-sm leading-snug">
                        {cat.name}
                      </h3>
                      <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">
                        /{cat.slug}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                      cat.status === "Active"
                        ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                        : "bg-slate-800 text-slate-400 border-slate-700"
                    }`}
                  >
                    {cat.status}
                  </span>
                </div>

                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
                  {cat.description}
                </p>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-200/80 dark:border-slate-800/60 text-xs">
                <span className="font-bold text-slate-700 dark:text-slate-300">
                  {cat.itemCount}{" "}
                  <span className="text-slate-400 dark:text-slate-500 font-normal">
                    items
                  </span>
                </span>
                <div className="flex items-center gap-1.5 opacity-80 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => handleDelete(cat.id)}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                    title="Delete Category"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 w-full max-w-md shadow-2xl animate-fade-in">
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">
              Add New Category
            </h3>
            <form onSubmit={handleAddCategory} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">
                  Category Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Scuba Diving & Water Sports"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">
                  Assigned Type
                </label>
                <select
                  value={form.type}
                  onChange={(e) =>
                    setForm({ ...form, type: e.target.value as any })
                  }
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="Package">Tour Package</option>
                  <option value="Product">Shop Product</option>
                  <option value="Blog">Blog Article</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  placeholder="Brief description of this category..."
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-blue-500 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/20"
                >
                  Create Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
