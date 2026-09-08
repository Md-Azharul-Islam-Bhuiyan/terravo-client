"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Clock,
  RotateCcw,
  AlertTriangle,
  Car,
  FileEdit,
  ArrowRight,
} from "lucide-react";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_SERVER_API_URL || "http://localhost:5000/api/v1";

export default function AlertsPanel({
  initialBookings,
  initialProducts,
}: {
  initialBookings?: any[];
  initialProducts?: any[];
}) {
  const [pendingBookingsCount, setPendingBookingsCount] = useState(2);
  const [lowStockCount, setLowStockCount] = useState(1);

  useEffect(() => {
    if (initialBookings) {
      setPendingBookingsCount(
        initialBookings.filter((b: any) => b.status === "Pending").length,
      );
    }
    if (initialProducts) {
      setLowStockCount(
        initialProducts.filter(
          (p: any) => typeof p.stock === "number" && p.stock < 5,
        ).length,
      );
    }

    if (!initialBookings || !initialProducts) {
      const fetchAlertsData = async () => {
        try {
          const token =
            localStorage.getItem("terravo_token") ||
            localStorage.getItem("travello_token");
          const headers: Record<string, string> = {};
          if (token) headers["Authorization"] = `Bearer ${token}`;

          const [bRes, pRes] = await Promise.allSettled([
            fetch(`${API_BASE_URL}/bookings`, { headers }),
            fetch(`${API_BASE_URL}/products`),
          ]);

          if (bRes.status === "fulfilled" && bRes.value.ok) {
            const bData = await bRes.value.json();
            const bList = Array.isArray(bData.data)
              ? dataOrArray(bData.data)
              : [];
            setPendingBookingsCount(
              bList.filter((b: any) => b.status === "Pending").length,
            );
          }

          if (pRes.status === "fulfilled" && pRes.value.ok) {
            const pData = await pRes.value.json();
            const pList = Array.isArray(pData.data)
              ? dataOrArray(pData.data)
              : [];
            setLowStockCount(
              pList.filter(
                (p: any) => typeof p.stock === "number" && p.stock < 5,
              ).length,
            );
          }
        } catch (err) {
          console.error("Failed to load alerts", err);
        }
      };

      fetchAlertsData();
    }
  }, [initialBookings, initialProducts]);

  function dataOrArray(data: any) {
    return Array.isArray(data) ? data : [];
  }

  const alerts = [
    {
      id: 1,
      title: `${pendingBookingsCount} Pending Bookings`,
      desc: "Require admin confirmation & ticket issuance",
      type: "warning",
      icon: Clock,
      iconColor: "text-amber-500 dark:text-amber-400",
      iconBg: "bg-amber-500/10",
      border: "border-amber-500/20",
      href: "/admin/bookings",
    },
    {
      id: 2,
      title: "Active Refund Claims",
      desc: "Customer cancellation claims awaiting audit",
      type: "danger",
      icon: RotateCcw,
      iconColor: "text-rose-500 dark:text-rose-400",
      iconBg: "bg-rose-500/10",
      border: "border-rose-500/20",
      href: "/admin/refunds",
    },
    {
      id: 3,
      title: `${lowStockCount} Products Low in Stock`,
      desc: "Items under minimum safety threshold (< 5 units)",
      type: "warning",
      icon: AlertTriangle,
      iconColor: "text-orange-500 dark:text-orange-400",
      iconBg: "bg-orange-500/10",
      border: "border-orange-500/20",
      href: "/admin/products",
    },
    {
      id: 4,
      title: "Fleet & Vehicle Ready",
      desc: "Tour transport fleet readiness active in PostgreSQL",
      type: "info",
      icon: Car,
      iconColor: "text-purple-500 dark:text-purple-400",
      iconBg: "bg-purple-500/10",
      border: "border-purple-500/20",
      href: "/admin/transport",
    },
  ];

  return (
    <div className="bg-white dark:bg-slate-900/80 backdrop-blur border border-slate-200/80 dark:border-slate-800/60 rounded-2xl p-6 flex flex-col justify-between shadow-sm">
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <AlertCircle
              className="text-amber-500 dark:text-amber-400"
              size={18}
            />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Attention Required
            </h3>
          </div>
          <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-rose-500/10 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-500/20 dark:border-rose-500/30">
            Live Alerts
          </span>
        </div>

        <div className="space-y-2.5">
          {alerts.map((alert) => {
            const Icon = alert.icon;
            return (
              <Link
                key={alert.id}
                href={alert.href}
                className={`flex items-center gap-3 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 hover:bg-slate-100 dark:hover:bg-slate-800/90 border border-slate-200/80 dark:border-slate-800/60 transition-all group shadow-sm dark:shadow-none`}
              >
                <div
                  className={`w-8 h-8 rounded-lg ${alert.iconBg} flex items-center justify-center flex-shrink-0`}
                >
                  <Icon className={alert.iconColor} size={15} />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate">
                    {alert.title}
                  </h4>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                    {alert.desc}
                  </p>
                </div>
                <ArrowRight
                  className="text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white group-hover:translate-x-0.5 transition-all"
                  size={13}
                />
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
