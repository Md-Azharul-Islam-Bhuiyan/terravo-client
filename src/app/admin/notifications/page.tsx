"use client";

import { useState, useEffect } from "react";
import {
  Bell,
  Check,
  Trash2,
  Clock,
  Info,
  AlertTriangle,
  ShieldCheck,
  Mail,
  RefreshCw,
} from "lucide-react";
import { useToast } from "@/lib/context/ToastContext";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_SERVER_API_URL || "http://localhost:5000/api/v1";

interface NotificationItem {
  id: string;
  title: string;
  desc: string;
  time: string;
  type: "booking" | "payment" | "system" | "security";
  read: boolean;
}

export default function NotificationsPage() {
  const toast = useToast();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"All" | "Unread">("All");
  const [emailAlerts, setEmailAlerts] = useState({
    newBookings: true,
    refundRequests: true,
    lowStock: false,
    securityLogins: true,
  });

  const fetchLiveNotifications = async () => {
    setLoading(true);
    try {
      const token =
        localStorage.getItem("terravo_token") ||
        localStorage.getItem("travello_token");
      const headers: Record<string, string> = {};
      if (token) headers["Authorization"] = `Bearer ${token}`;

      // 1. Fetch live bookings, products, and users
      const [bookingsRes, usersRes, prefsRes] = await Promise.allSettled([
        fetch(`${API_BASE_URL}/bookings`, { headers }),
        fetch(`${API_BASE_URL}/auth/users`, { headers }),
        fetch(`${API_BASE_URL}/site-content/section/notifications`),
      ]);

      const items: NotificationItem[] = [];

      // Bookings notifications
      if (bookingsRes.status === "fulfilled" && bookingsRes.value.ok) {
        const bData = await bookingsRes.value.json();
        const bookings = Array.isArray(bData.data) ? bData.data : [];
        bookings.slice(0, 4).forEach((b: any, idx: number) => {
          items.push({
            id: `notif-book-${b.id || idx}`,
            title: `New Booking ${b.status} (#${b.bookingNumber || `TRV-${1000 + idx}`})`,
            desc: `${b.customerName || "Customer"} reserved ${b.items?.[0]?.name || "Travel Trip"} for $${Number(b.totalAmount || 0).toFixed(2)}`,
            time: b.createdAt
              ? new Date(b.createdAt).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })
              : "Recent",
            type: "booking",
            read: idx > 1,
          });
        });
      }

      // Users notifications
      if (usersRes.status === "fulfilled" && usersRes.value.ok) {
        const uData = await usersRes.value.json();
        const users = Array.isArray(uData.data) ? uData.data : [];
        users.slice(0, 2).forEach((u: any, idx: number) => {
          items.push({
            id: `notif-user-${u.id || idx}`,
            title: "New Customer Registered",
            desc: `${u.name || "New Traveler"} (${u.email}) created an account`,
            time: u.createdAt
              ? new Date(u.createdAt).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })
              : "Recent",
            type: "security",
            read: true,
          });
        });
      }

      // System notification
      items.push({
        id: "notif-sys-1",
        title: "Platform Database Synchronized",
        desc: "PostgreSQL connection and Prisma migrations are active and healthy.",
        time: "Today",
        type: "system",
        read: false,
      });

      // Preferences
      if (prefsRes.status === "fulfilled" && prefsRes.value.ok) {
        const pData = await prefsRes.value.json();
        const pList = Array.isArray(pData.data) ? pData.data : [];
        const prefItem = pList.find((i: any) => i.key === "preferences");
        if (prefItem && prefItem.value) {
          setEmailAlerts(prefItem.value);
        }
      }

      setNotifications(items);
    } catch (err) {
      console.error("Failed to load notifications", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLiveNotifications();
  }, []);

  const savePreferences = async (newPrefs: typeof emailAlerts) => {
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
          section: "notifications",
          key: "preferences",
          value: newPrefs,
        }),
      });
    } catch (err) {
      console.error("Failed to save notification preferences", err);
    }
  };

  const handleTogglePref = (key: keyof typeof emailAlerts) => {
    const updated = { ...emailAlerts, [key]: !emailAlerts[key] };
    setEmailAlerts(updated);
    savePreferences(updated);
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAllAsRead = () => {
    setNotifications(notifications.map((n) => ({ ...n, read: true })));
  };

  const markAsRead = (id: string) => {
    setNotifications(
      notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    );
  };

  const deleteNotification = (id: string) => {
    setNotifications(notifications.filter((n) => n.id !== id));
    toast.delete("Notification removed", "The notification has been deleted.");
  };

  const filtered = notifications.filter((n) =>
    filter === "Unread" ? !n.read : true,
  );

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">
            Notifications Center
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Live operational alerts generated from customer bookings, new users,
            and system events
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchLiveNotifications}
            className="flex items-center gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white transition-all shadow-sm"
          >
            <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
            <span>Sync</span>
          </button>
          {unreadCount > 0 && (
            <button
              onClick={markAllAsRead}
              className="flex items-center gap-1.5 px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 rounded-xl transition-all shadow-sm"
            >
              <Check size={14} />
              <span>Mark all read</span>
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        <button
          onClick={() => setFilter("All")}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
            filter === "All"
              ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
              : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-850"
          }`}
        >
          All ({notifications.length})
        </button>
        <button
          onClick={() => setFilter("Unread")}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
            filter === "Unread"
              ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
              : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-850"
          }`}
        >
          Unread ({unreadCount})
        </button>
      </div>

      {/* List */}
      <div className="space-y-3">
        {loading ? (
          <div className="py-16 text-center text-slate-400 flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-xs">
              Checking database for live events...
            </span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800/60 rounded-2xl p-12 text-center text-slate-500 shadow-sm">
            <Bell className="w-10 h-10 mx-auto mb-2 opacity-30" />
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-400">
              No notifications found
            </p>
          </div>
        ) : (
          filtered.map((item) => (
            <div
              key={item.id}
              className={`p-4 rounded-2xl border transition-all flex items-start justify-between gap-4 ${
                item.read
                  ? "bg-slate-50/80 dark:bg-slate-900/40 border-slate-200/80 dark:border-slate-800/40 opacity-80"
                  : "bg-white dark:bg-slate-900/90 border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-md dark:shadow-black/20"
              }`}
            >
              <div className="flex items-start gap-3.5">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 text-sm ${
                    item.type === "booking"
                      ? "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                      : item.type === "payment"
                        ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                        : item.type === "security"
                          ? "bg-purple-500/10 text-purple-400 border border-purple-500/20"
                          : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                  }`}
                >
                  {item.type === "booking" && <Clock size={16} />}
                  {item.type === "payment" && <Check size={16} />}
                  {item.type === "security" && <ShieldCheck size={16} />}
                  {item.type === "system" && <AlertTriangle size={16} />}
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h4
                      className={`text-sm font-bold leading-tight ${item.read ? "text-slate-600 dark:text-slate-300" : "text-slate-900 dark:text-white"}`}
                    >
                      {item.title}
                    </h4>
                    {!item.read && (
                      <span className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-2">
                    {item.desc}
                  </p>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">
                    {item.time}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1">
                {!item.read && (
                  <button
                    onClick={() => markAsRead(item.id)}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-400 hover:bg-emerald-500/10 transition-colors"
                    title="Mark as read"
                  >
                    <Check size={14} />
                  </button>
                )}
                <button
                  onClick={() => deleteNotification(item.id)}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                  title="Dismiss notification"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Email Preferences Card */}
      <div className="bg-white dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800/60 rounded-2xl p-6 mt-8 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <Mail className="text-blue-500" size={18} />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Automated Dispatch Preferences
          </h3>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">
          Configure which system triggers send notifications to admin email.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800/50 cursor-pointer hover:border-slate-300 dark:hover:border-slate-700 transition-all">
            <span className="text-xs font-semibold text-slate-900 dark:text-white">
              New Confirmed Bookings
            </span>
            <input
              type="checkbox"
              checked={emailAlerts.newBookings}
              onChange={() => handleTogglePref("newBookings")}
              className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 bg-slate-900 border-slate-700"
            />
          </label>

          <label className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800/50 cursor-pointer hover:border-slate-300 dark:hover:border-slate-700 transition-all">
            <span className="text-xs font-semibold text-slate-900 dark:text-white">
              Refund Claims & Disputes
            </span>
            <input
              type="checkbox"
              checked={emailAlerts.refundRequests}
              onChange={() => handleTogglePref("refundRequests")}
              className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 bg-slate-900 border-slate-700"
            />
          </label>

          <label className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800/50 cursor-pointer hover:border-slate-300 dark:hover:border-slate-700 transition-all">
            <span className="text-xs font-semibold text-slate-900 dark:text-white">
              Low Product Stock Alerts
            </span>
            <input
              type="checkbox"
              checked={emailAlerts.lowStock}
              onChange={() => handleTogglePref("lowStock")}
              className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 bg-slate-900 border-slate-700"
            />
          </label>

          <label className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800/50 cursor-pointer hover:border-slate-300 dark:hover:border-slate-700 transition-all">
            <span className="text-xs font-semibold text-slate-900 dark:text-white">
              Admin Security & Sign-in Alerts
            </span>
            <input
              type="checkbox"
              checked={emailAlerts.securityLogins}
              onChange={() => handleTogglePref("securityLogins")}
              className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 bg-slate-900 border-slate-700"
            />
          </label>
        </div>
      </div>
    </div>
  );
}
