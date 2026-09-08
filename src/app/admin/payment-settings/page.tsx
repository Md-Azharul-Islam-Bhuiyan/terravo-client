"use client";

import { useState, useEffect } from "react";
import {
  CreditCard,
  Save,
  Lock,
  ShieldCheck,
  DollarSign,
  Wallet,
  RefreshCw,
} from "lucide-react";
import { useToast } from "@/lib/context/ToastContext";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_SERVER_API_URL || "http://localhost:5000/api/v1";

const defaultGatewaySettings = {
  stripeEnabled: true,
  stripePublishableKey: "pk_test_51MzXXXXXXXXXXXXXXXXXXXX",
  stripeSecretKey: "sk_test_51Mz••••••••••••••••••••",
  sslCommerzEnabled: true,
  sslStoreId: "terravolive",
  sslStorePassword: "••••••••••••",
  paypalEnabled: false,
  paypalClientId: "",
  testMode: true,
  platformFeePercent: "5",
};

export default function PaymentSettingsPage() {
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState(defaultGatewaySettings);
  const toast = useToast();

  const fetchGatewaySettings = async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `${API_BASE_URL}/site-content/section/payment_settings`,
      );
      if (res.ok) {
        const data = await res.json();
        const list = Array.isArray(data.data) ? data.data : [];
        const item = list.find((i: any) => i.key === "gateways");
        if (item && item.value) {
          setForm({ ...defaultGatewaySettings, ...item.value });
        }
      }
    } catch (err) {
      console.error("Failed to load gateway settings", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGatewaySettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSaved(false);

    try {
      const token =
        localStorage.getItem("terravo_token") ||
        localStorage.getItem("travello_token");
      const res = await fetch(`${API_BASE_URL}/site-content`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          section: "payment_settings",
          key: "gateways",
          value: form,
        }),
      });

      if (!res.ok) throw new Error("Failed to save payment settings");

      setSaved(true);
      toast.success("Payment settings saved successfully!");
      setTimeout(() => setSaved(false), 3000);
    } catch {
      setError(
        "Failed to persist payment settings to database. Ensure you are signed in as admin.",
      );
      toast.error("Failed to save payment settings");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">
            Payment Gateway Settings
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Configure Stripe, SSLCommerz, PayPal, and gateway processing keys
          </p>
        </div>
        <button
          onClick={fetchGatewaySettings}
          className="flex items-center gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white transition-all shadow-sm self-start sm:self-auto"
        >
          <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
          <span>Reload</span>
        </button>
      </div>

      {saved && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-bold animate-fade-in flex items-center gap-2">
          <span>✓</span>
          <span>Payment gateway credentials saved to database securely!</span>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-bold animate-fade-in">
          {error}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Environment mode */}
        <div className="bg-white dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800/60 rounded-2xl p-6 flex items-center justify-between shadow-sm">
          <div>
            <span className="text-sm font-bold text-slate-900 dark:text-white block">
              Sandbox / Test Mode
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Process mock test transactions without charging real cards
            </span>
          </div>
          <input
            type="checkbox"
            checked={form.testMode}
            onChange={(e) => setForm({ ...form, testMode: e.target.checked })}
            className="w-5 h-5 rounded text-blue-600 focus:ring-0 cursor-pointer"
          />
        </div>

        {/* Stripe */}
        <div className="bg-white dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800/60 rounded-2xl p-6 space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-black text-xs">
                S
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Stripe Payments
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-500">
                  Credit cards, Apple Pay, Google Pay
                </p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={form.stripeEnabled}
              onChange={(e) =>
                setForm({ ...form, stripeEnabled: e.target.checked })
              }
              className="w-4 h-4 rounded text-blue-600 focus:ring-0 cursor-pointer"
            />
          </div>

          {form.stripeEnabled && (
            <div className="space-y-3 pt-2">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">
                  Publishable Key
                </label>
                <input
                  type="text"
                  value={form.stripePublishableKey}
                  onChange={(e) =>
                    setForm({ ...form, stripePublishableKey: e.target.value })
                  }
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">
                  Secret Key
                </label>
                <input
                  type="password"
                  value={form.stripeSecretKey}
                  onChange={(e) =>
                    setForm({ ...form, stripeSecretKey: e.target.value })
                  }
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
          )}
        </div>

        {/* SSLCommerz */}
        <div className="bg-white dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800/60 rounded-2xl p-6 space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center font-black text-xs">
                SSL
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  SSLCommerz Gateway
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-500">
                  bKash, Nagad, Rocket, Bangladeshi Cards
                </p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={form.sslCommerzEnabled}
              onChange={(e) =>
                setForm({ ...form, sslCommerzEnabled: e.target.checked })
              }
              className="w-4 h-4 rounded text-blue-600 focus:ring-0 cursor-pointer"
            />
          </div>

          {form.sslCommerzEnabled && (
            <div className="space-y-3 pt-2">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">
                  Store ID
                </label>
                <input
                  type="text"
                  value={form.sslStoreId}
                  onChange={(e) =>
                    setForm({ ...form, sslStoreId: e.target.value })
                  }
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">
                  Store Password
                </label>
                <input
                  type="password"
                  value={form.sslStorePassword}
                  onChange={(e) =>
                    setForm({ ...form, sslStorePassword: e.target.value })
                  }
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
          )}
        </div>

        {/* PayPal */}
        <div className="bg-white dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800/60 rounded-2xl p-6 space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center font-black text-xs">
                P
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  PayPal Express
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-500">
                  PayPal balance, international payments
                </p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={form.paypalEnabled}
              onChange={(e) =>
                setForm({ ...form, paypalEnabled: e.target.checked })
              }
              className="w-4 h-4 rounded text-blue-600 focus:ring-0 cursor-pointer"
            />
          </div>

          {form.paypalEnabled && (
            <div className="space-y-3 pt-2">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">
                  PayPal Client ID
                </label>
                <input
                  type="text"
                  value={form.paypalClientId}
                  onChange={(e) =>
                    setForm({ ...form, paypalClientId: e.target.value })
                  }
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
          )}
        </div>

        {/* Platform Fee */}
        <div className="bg-white dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800/60 rounded-2xl p-6 space-y-4 shadow-sm">
          <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">
            Platform Surcharges & Fees
          </h3>
          <div>
            <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-1.5">
              Processing Fee (%)
            </label>
            <div className="relative w-full sm:w-60">
              <input
                type="number"
                value={form.platformFeePercent}
                onChange={(e) =>
                  setForm({ ...form, platformFeePercent: e.target.value })
                }
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500 dark:text-slate-400">
                %
              </span>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold text-xs px-6 py-3 rounded-xl shadow-lg shadow-blue-600/20 transition-all"
          >
            {saving ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Save size={14} />
            )}
            <span>
              {saving ? "Saving to Database..." : "Save Payment Gateways"}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
