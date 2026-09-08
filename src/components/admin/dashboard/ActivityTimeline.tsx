"use client";

import { useState, useEffect } from "react";
import {
  CheckCircle2,
  DollarSign,
  UserPlus,
  Package,
  FileText,
  ShoppingBag,
} from "lucide-react";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_SERVER_API_URL || "http://localhost:5000/api/v1";

interface ActivityItem {
  id: string | number;
  title: string;
  desc: string;
  time: string;
  icon: any;
  iconColor: string;
  iconBg: string;
}

export default function ActivityTimeline({
  initialBookings,
}: {
  initialBookings?: any[];
}) {
  const [activities, setActivities] = useState<ActivityItem[]>([]);

  const generateActivities = (bookings: any[]) => {
    const list: ActivityItem[] = [];

    bookings.slice(0, 4).forEach((b: any, idx: number) => {
      const isPaid = b.status === "Confirmed" || b.status === "Completed";
      const timeStr = b.createdAt
        ? new Date(b.createdAt).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          })
        : "Recent";

      list.push({
        id: `book-${b.id || idx}`,
        title: `Booking #${b.bookingNumber || `TRV-${1000 + idx}`} ${b.status || "Active"}`,
        desc: `${b.customerName || "Customer"} reserved for $${Number(b.totalAmount || 0).toLocaleString()}`,
        time: timeStr,
        icon: isPaid ? CheckCircle2 : DollarSign,
        iconColor: isPaid
          ? "text-emerald-600 dark:text-emerald-400"
          : "text-blue-600 dark:text-blue-400",
        iconBg: isPaid ? "bg-emerald-500/10" : "bg-blue-500/10",
      });
    });

    list.push({
      id: "sys-db",
      title: "Database Auto-Synced",
      desc: "Prisma client and PostgreSQL connected actively",
      time: "Live",
      icon: Package,
      iconColor: "text-purple-600 dark:text-purple-400",
      iconBg: "bg-purple-500/10",
    });

    setActivities(list);
  };

  useEffect(() => {
    if (initialBookings && initialBookings.length > 0) {
      generateActivities(initialBookings);
      return;
    }

    const fetchBookings = async () => {
      try {
        const token =
          localStorage.getItem("terravo_token") ||
          localStorage.getItem("travello_token");
        const headers: Record<string, string> = {};
        if (token) headers["Authorization"] = `Bearer ${token}`;

        const res = await fetch(`${API_BASE_URL}/bookings`, { headers });
        if (res.ok) {
          const data = await res.json();
          const list = Array.isArray(data.data) ? data.data : [];
          if (list.length > 0) {
            generateActivities(list);
          }
        }
      } catch (err) {
        console.error("Failed to load activity feed", err);
      }
    };

    fetchBookings();
  }, [initialBookings]);

  return (
    <div className="bg-white dark:bg-slate-900/80 backdrop-blur border border-slate-200/80 dark:border-slate-800/60 rounded-2xl p-6 flex flex-col justify-between shadow-sm">
      <div>
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Live Activity Feed
          </h3>
          <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
            Live PostgreSQL
          </span>
        </div>

        <div className="relative pl-6 space-y-4 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-200 dark:before:bg-slate-800">
          {activities.map((act) => {
            const Icon = act.icon;
            return (
              <div key={act.id} className="relative group">
                {/* Dot */}
                <div
                  className={`absolute -left-6 top-1 w-5 h-5 rounded-full ${act.iconBg} flex items-center justify-center ring-4 ring-white dark:ring-slate-950 shadow-sm`}
                >
                  <Icon className={act.iconColor} size={11} />
                </div>
                <div>
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white leading-tight">
                      {act.title}
                    </h4>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium whitespace-nowrap ml-2">
                      {act.time}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {act.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
