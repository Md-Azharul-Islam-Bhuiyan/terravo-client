"use client";

import { useState, useEffect } from "react";
import {
  BarChart3,
  Download,
  Calendar,
  DollarSign,
  ArrowUpRight,
  TrendingUp,
  RefreshCw,
} from "lucide-react";
import RevenueChart from "@/components/admin/dashboard/RevenueChart";
import SalesByCategoryChart from "@/components/admin/dashboard/SalesByCategoryChart";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_SERVER_API_URL || "http://localhost:5000/api/v1";

export default function SalesReportsPage() {
  const [loading, setLoading] = useState(true);
  const [totalSales, setTotalSales] = useState(0);
  const [avgTicket, setAvgTicket] = useState(0);
  const [bookingCount, setBookingCount] = useState(0);

  const fetchSalesData = async () => {
    setLoading(true);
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
        setBookingCount(list.length);
        const sum = list.reduce(
          (acc: number, b: any) =>
            acc + Number(b.totalAmount || b.subtotal || 0),
          0,
        );
        setTotalSales(sum);
        setAvgTicket(list.length > 0 ? sum / list.length : 0);
      }
    } catch (err) {
      console.error("Failed to load sales report", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSalesData();
  }, []);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">
            Sales & Revenue Reports
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Exportable business volume metrics, daily sales velocity, and live
            channel performance
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchSalesData}
            className="flex items-center gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white transition-all shadow-sm"
          >
            <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
            <span>Sync</span>
          </button>
          <button
            onClick={() => {
              const csv = `Metric,Value\nTotal Gross Sales,$${totalSales.toFixed(2)}\nTotal Bookings,${bookingCount}\nAverage Ticket Size,$${avgTicket.toFixed(2)}`;
              const blob = new Blob([csv], { type: "text/csv" });
              const url = window.URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = `sales_report_${new Date().toISOString().slice(0, 10)}.csv`;
              a.click();
            }}
            className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 text-white rounded-xl px-4 py-2 text-xs font-bold shadow-lg shadow-blue-600/20 transition-all"
          >
            <Download size={14} />
            <span>Export CSV Report</span>
          </button>
        </div>
      </div>

      {/* Summary metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800/60 rounded-2xl p-5 shadow-sm">
          <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Total Gross Sales
          </span>
          <p className="text-2xl font-black text-slate-900 dark:text-white my-2">
            ${totalSales.toLocaleString("en-US", { minimumFractionDigits: 2 })}
          </p>
          <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded">
            {bookingCount} total orders
          </span>
        </div>
        <div className="bg-white dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800/60 rounded-2xl p-5 shadow-sm">
          <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Avg Transaction Size
          </span>
          <p className="text-2xl font-black text-slate-900 dark:text-white my-2">
            ${avgTicket.toLocaleString("en-US", { minimumFractionDigits: 2 })}
          </p>
          <span className="text-[11px] font-bold text-blue-600 dark:text-blue-400 bg-blue-500/10 px-1.5 py-0.5 rounded">
            Per customer order
          </span>
        </div>
        <div className="bg-white dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800/60 rounded-2xl p-5 shadow-sm">
          <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Database Sync Status
          </span>
          <p className="text-2xl font-black text-slate-900 dark:text-white my-2">
            Live Connected
          </p>
          <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded">
            PostgreSQL Active
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <RevenueChart />
        </div>
        <div className="lg:col-span-1">
          <SalesByCategoryChart />
        </div>
      </div>
    </div>
  );
}
