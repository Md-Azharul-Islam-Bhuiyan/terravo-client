"use client";

import { useEffect, useState, useMemo } from "react";
import {
  FaPlus,
  FaEdit,
  FaTrash,
  FaSearch,
  FaSpinner,
  FaTimes,
  FaImage,
} from "react-icons/fa";
import ImageUploader from "@/components/admin/ImageUploader";
import { useToast } from "@/lib/context/ToastContext";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_SERVER_API_URL || "http://localhost:5000/api/v1";

export interface KeyFeatureItem {
  title: string;
  desc: string;
}

export interface SpecificationItem {
  label: string;
  value: string;
}

interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviews: number;
  image: string;
  badge?: string;
  description: string;
  keyFeatures?: KeyFeatureItem[];
  specifications?: SpecificationItem[];
}

const defaultFeatureTemplates: KeyFeatureItem[] = [
  {
    title: "Waterproof Shell",
    desc: "IPX4 water-resistant coating and sealed zippers",
  },
  {
    title: "Ultralight Build",
    desc: "Crafted with aerospace-grade lightweight materials",
  },
  {
    title: "Ergonomic Support",
    desc: "Breathable padding for all-day comfort",
  },
  {
    title: "Quick Access Pockets",
    desc: "Dedicated compartments for passport and essentials",
  },
];

const defaultSpecTemplates: SpecificationItem[] = [
  { label: "Brand", value: "Terravo" },
  { label: "Material", value: "Ballistic Nylon 1680D" },
  { label: "Weight", value: "1.1 kg" },
  { label: "Dimensions", value: "52 x 34 x 22 cm" },
  { label: "Warranty", value: "2 Years International" },
];

const emptyForm: Partial<Product> = {
  name: "",
  category: "",
  price: 0,
  originalPrice: 0,
  rating: 0,
  reviews: 0,
  image: "",
  badge: "",
  description: "",
  keyFeatures: [],
  specifications: [],
};

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState<Partial<Product>>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const toast = useToast();

  const getHeaders = (): Record<string, string> => {
    const token =
      localStorage.getItem("terravo_token") ||
      localStorage.getItem("travello_token");
    return {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  const fetchProducts = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/products`, {
        headers: getHeaders(),
      });
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      setProducts(Array.isArray(data.data) ? data.data : []);
    } catch {
      setError("Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const filtered = useMemo(() => {
    if (!search) return products;
    const q = search.toLowerCase();
    return products.filter(
      (p) =>
        p.name?.toLowerCase().includes(q) ||
        p.category?.toLowerCase().includes(q) ||
        p.badge?.toLowerCase().includes(q),
    );
  }, [products, search]);

  const openAdd = () => {
    setEditing(null);
    setForm({ ...emptyForm });
    setShowModal(true);
  };
  const openEdit = (p: any) => {
    setEditing(p);
    let parsedFeatures: KeyFeatureItem[] = [];
    if (Array.isArray(p.keyFeatures)) {
      parsedFeatures = p.keyFeatures;
    } else if (typeof p.keyFeatures === "string") {
      try {
        parsedFeatures = JSON.parse(p.keyFeatures);
      } catch (_) {}
    }

    let parsedSpecs: SpecificationItem[] = [];
    if (Array.isArray(p.specifications)) {
      parsedSpecs = p.specifications;
    } else if (typeof p.specifications === "string") {
      try {
        parsedSpecs = JSON.parse(p.specifications);
      } catch (_) {}
    }

    setForm({
      ...p,
      price: Number(p.numericPrice || p.price || 0),
      originalPrice: p.originalPrice
        ? parseFloat(String(p.originalPrice).replace(/[^0-9.]/g, "")) || 0
        : 0,
      rating: parseFloat(String(p.rating || 0)) || 0,
      reviews: parseInt(String(p.reviews || 0)) || 0,
      badge: p.badge || "",
      image: p.image || "",
      keyFeatures: parsedFeatures,
      specifications: parsedSpecs,
    });
    setShowModal(true);
  };

  const addFeature = () => {
    setForm((prev) => ({
      ...prev,
      keyFeatures: [...(prev.keyFeatures || []), { title: "", desc: "" }],
    }));
  };

  const updateFeature = (
    index: number,
    field: "title" | "desc",
    value: string,
  ) => {
    setForm((prev) => {
      const updated = [...(prev.keyFeatures || [])];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, keyFeatures: updated };
    });
  };

  const removeFeature = (index: number) => {
    setForm((prev) => ({
      ...prev,
      keyFeatures: (prev.keyFeatures || []).filter((_, i) => i !== index),
    }));
  };

  const loadFeatureTemplate = () => {
    setForm((prev) => ({
      ...prev,
      keyFeatures: [...defaultFeatureTemplates],
    }));
  };

  const addSpec = () => {
    setForm((prev) => ({
      ...prev,
      specifications: [
        ...(prev.specifications || []),
        { label: "", value: "" },
      ],
    }));
  };

  const updateSpec = (
    index: number,
    field: "label" | "value",
    value: string,
  ) => {
    setForm((prev) => {
      const updated = [...(prev.specifications || [])];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, specifications: updated };
    });
  };

  const removeSpec = (index: number) => {
    setForm((prev) => ({
      ...prev,
      specifications: (prev.specifications || []).filter((_, i) => i !== index),
    }));
  };

  const loadSpecTemplate = () => {
    setForm((prev) => ({
      ...prev,
      specifications: [...defaultSpecTemplates],
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    setError("");
    try {
      const cleanFeatures = (form.keyFeatures || [])
        .filter((f) => f.title?.trim() || f.desc?.trim())
        .map((f) => ({ title: f.title.trim(), desc: f.desc.trim() }));

      const cleanSpecs = (form.specifications || [])
        .filter((s) => s.label?.trim() || s.value?.trim())
        .map((s) => ({ label: s.label.trim(), value: s.value.trim() }));

      const payload = {
        name: form.name?.trim() || "",
        category: form.category?.trim() || "",
        numericPrice: Number(form.price) || 0,
        originalPrice: form.originalPrice ? String(form.originalPrice) : null,
        rating: String(form.rating || "5.0"),
        reviews: Number(form.reviews) || 0,
        image: form.image || "",
        badge: form.badge?.trim() || null,
        description: form.description || "",
        keyFeatures: cleanFeatures,
        specifications: cleanSpecs,
      };

      const url = editing
        ? `${API_BASE_URL}/products/${editing.id}`
        : `${API_BASE_URL}/products`;
      const res = await fetch(url, {
        method: editing ? "PATCH" : "POST",
        headers: getHeaders(),
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || "Save failed");
      }

      setShowModal(false);
      await fetchProducts();
      toast.success(
        editing
          ? "Product updated successfully!"
          : "Product created successfully!",
      );
    } catch (err: any) {
      const msg = err?.message || "Failed to save product";
      setError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      const res = await fetch(`${API_BASE_URL}/products/${deleteId}`, {
        method: "DELETE",
        headers: getHeaders(),
      });
      if (!res.ok) throw new Error("Delete failed");
      setDeleteId(null);
      await fetchProducts();
      toast.delete("Product deleted successfully!", "The product has been permanently removed.");
    } catch {
      setError("Failed to delete product");
      toast.error("Failed to delete product");
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <FaSpinner className="animate-spin text-blue-500 text-3xl" />
      </div>
    );
  }

  return (
    <div>
      {error && (
        <div className="mb-4 px-4 py-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 text-sm flex items-center justify-between">
          {error}
          <button onClick={() => setError("")}>
            <FaTimes />
          </button>
        </div>
      )}

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Products
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            {filtered.length} total
          </p>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-semibold rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all"
        >
          <FaPlus size={14} /> Add Product
        </button>
      </div>

      <div className="mb-4 relative">
        <FaSearch
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500"
          size={14}
        />
        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white text-sm placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-blue-600 shadow-sm transition-colors"
        />
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800">
                <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">
                  Image
                </th>
                <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">
                  Name
                </th>
                <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">
                  Category
                </th>
                <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">
                  Price
                </th>
                <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">
                  Rating
                </th>
                <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">
                  Reviews
                </th>
                <th className="text-left px-4 py-3 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">
                  Badge
                </th>
                <th className="text-right px-4 py-3 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-12 text-slate-500">
                    No products found
                  </td>
                </tr>
              ) : (
                filtered.map((p) => (
                  <tr
                    key={p.id}
                    className="border-b border-slate-100 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors"
                  >
                    <td className="px-4 py-3">
                      {p.image ? (
                        <img
                          src={p.image}
                          alt={p.name}
                          className="w-12 h-12 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                          <FaImage className="text-slate-400 dark:text-slate-600" />
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm font-bold text-slate-900 dark:text-white">
                      {p.name}
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-1 rounded-full text-xs font-medium bg-purple-500/10 text-purple-600 dark:text-purple-400">
                        {p.category}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-900 dark:text-white font-bold">
                      ${p.price ?? (p as any).numericPrice ?? 0}
                    </td>
                    <td className="px-4 py-3 text-sm text-amber-500 dark:text-amber-400">
                      ★ {p.rating}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-500 dark:text-slate-400">
                      {p.reviews}
                    </td>
                    <td className="px-4 py-3">
                      {p.badge ? (
                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                          {p.badge}
                        </span>
                      ) : (
                        <span className="text-slate-400 dark:text-slate-600 text-xs">
                          —
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openEdit(p)}
                          className="p-2 rounded-lg text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
                        >
                          <FaEdit size={14} />
                        </button>
                        <button
                          onClick={() => setDeleteId(p.id)}
                          className="p-2 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
                        >
                          <FaTrash size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setShowModal(false)}
        >
          <div
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-800">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {editing ? "Edit Product" : "Add Product"}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-slate-900 dark:hover:text-white"
              >
                <FaTimes size={18} />
              </button>
            </div>
            <div className="p-6 space-y-5">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-1.5">
                  Name
                </label>
                <input
                  type="text"
                  value={form.name || ""}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:border-blue-600"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-1.5">
                    Category
                  </label>
                  <input
                    type="text"
                    value={form.category || ""}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value })
                    }
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-1.5">
                    Badge
                  </label>
                  <input
                    type="text"
                    value={form.badge || ""}
                    onChange={(e) =>
                      setForm({ ...form, badge: e.target.value })
                    }
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-1.5">
                    Price
                  </label>
                  <input
                    type="number"
                    value={form.price || 0}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        price: parseFloat(e.target.value) || 0,
                      })
                    }
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-1.5">
                    Original Price
                  </label>
                  <input
                    type="number"
                    value={form.originalPrice || 0}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        originalPrice: parseFloat(e.target.value) || 0,
                      })
                    }
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-1.5">
                    Rating
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={5}
                    step={0.1}
                    value={form.rating || 0}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        rating: parseFloat(e.target.value) || 0,
                      })
                    }
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-1.5">
                    Reviews
                  </label>
                  <input
                    type="number"
                    value={form.reviews || 0}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        reviews: parseInt(e.target.value) || 0,
                      })
                    }
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>
              <ImageUploader
                value={form.image || ""}
                onChange={(url) => setForm({ ...form, image: url })}
                label="Image"
                folder="terravo/products"
              />
              <div>
                <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-1.5">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={form.description || ""}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:border-blue-600 resize-none"
                />
              </div>

              {/* Dynamic Key Features Section */}
              <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700/60 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      Key Features
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Add standout features for the product detail cards
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={loadFeatureTemplate}
                      className="px-2.5 py-1 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-blue-600 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-lg transition-colors"
                    >
                      Template
                    </button>
                    <button
                      type="button"
                      onClick={addFeature}
                      className="px-3 py-1 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg flex items-center gap-1 transition-colors"
                    >
                      <FaPlus size={10} /> Add Feature
                    </button>
                  </div>
                </div>

                {!form.keyFeatures || form.keyFeatures.length === 0 ? (
                  <p className="text-xs text-slate-400 dark:text-slate-500 italic py-2">
                    No custom key features added. (Default category features
                    will be shown on shop page, or click &quot;Template&quot; to
                    customize).
                  </p>
                ) : (
                  <div className="space-y-2.5 pt-1">
                    {form.keyFeatures.map((feat, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <input
                          type="text"
                          placeholder="Feature Title (e.g. Waterproof)"
                          value={feat.title}
                          onChange={(e) =>
                            updateFeature(idx, "title", e.target.value)
                          }
                          className="w-1/3 px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-xs focus:outline-none focus:border-blue-600"
                        />
                        <input
                          type="text"
                          placeholder="Description (e.g. IPX4 water-resistant coating)"
                          value={feat.desc}
                          onChange={(e) =>
                            updateFeature(idx, "desc", e.target.value)
                          }
                          className="flex-1 px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-xs focus:outline-none focus:border-blue-600"
                        />
                        <button
                          type="button"
                          onClick={() => removeFeature(idx)}
                          className="p-2 text-rose-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg transition-colors"
                          title="Remove feature"
                        >
                          <FaTrash size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Dynamic Specifications Section */}
              <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700/60 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      Specifications
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Technical specifications table items
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={loadSpecTemplate}
                      className="px-2.5 py-1 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-blue-600 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-lg transition-colors"
                    >
                      Template
                    </button>
                    <button
                      type="button"
                      onClick={addSpec}
                      className="px-3 py-1 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg flex items-center gap-1 transition-colors"
                    >
                      <FaPlus size={10} /> Add Spec
                    </button>
                  </div>
                </div>

                {!form.specifications || form.specifications.length === 0 ? (
                  <p className="text-xs text-slate-400 dark:text-slate-500 italic py-2">
                    No custom specifications added. (Default category
                    specifications will be shown on shop page, or click
                    &quot;Template&quot; to customize).
                  </p>
                ) : (
                  <div className="space-y-2.5 pt-1">
                    {form.specifications.map((spec, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <input
                          type="text"
                          placeholder="Label (e.g. Material, Dimensions)"
                          value={spec.label}
                          onChange={(e) =>
                            updateSpec(idx, "label", e.target.value)
                          }
                          className="w-1/3 px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-xs focus:outline-none focus:border-blue-600"
                        />
                        <input
                          type="text"
                          placeholder="Value (e.g. Ballistic Nylon 1680D)"
                          value={spec.value}
                          onChange={(e) =>
                            updateSpec(idx, "value", e.target.value)
                          }
                          className="flex-1 px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-xs focus:outline-none focus:border-blue-600"
                        />
                        <button
                          type="button"
                          onClick={() => removeSpec(idx)}
                          className="p-2 text-rose-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg transition-colors"
                          title="Remove spec"
                        >
                          <FaTrash size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 p-6 border-t border-slate-200 dark:border-slate-800">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-semibold rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all disabled:opacity-50 flex items-center gap-2"
              >
                {saving && <FaSpinner className="animate-spin" size={14} />}
                {editing ? "Update" : "Create"}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteId && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setDeleteId(null)}
        >
          <div
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-sm p-6 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-14 h-14 bg-rose-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <FaTrash className="text-rose-500" size={22} />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
              Delete Product
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
              Are you sure? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteId(null)}
                className="flex-1 px-4 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-sm font-medium rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex-1 px-4 py-2.5 bg-rose-600 text-white text-sm font-semibold rounded-xl hover:bg-rose-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {deleting && <FaSpinner className="animate-spin" size={14} />}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
