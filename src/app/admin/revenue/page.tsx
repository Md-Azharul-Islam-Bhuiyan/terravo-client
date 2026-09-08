"use client";

import { useState, useEffect } from "react";
import {
  DollarSign,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  CreditCard,
  ShieldCheck,
  Download,
  RefreshCw,
} from "lucide-react";
import RevenueChart from "@/components/admin/dashboard/RevenueChart";
import SalesByCategoryChart from "@/components/admin/dashboard/SalesByCategoryChart";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_SERVER_API_URL || "http://localhost:5000/api/v1";

interface StreamRow {
  stream: string;
  gross: string;
  fees: string;
  net: string;
  percentage: string;
}

export default function RevenuePage() {
  const [loading, setLoading] = useState(true);
  const [grossRevenue, setGrossRevenue] = useState(0);
  const [pendingRevenue, setPendingRevenue] = useState(0);
  const [streams, setStreams] = useState<StreamRow[]>([]);
  const [bookingsCount, setBookingsCount] = useState(0);

  const fetchRevenueData = async () => {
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
        const bookings = Array.isArray(data.data) ? data.data : [];
        setBookingsCount(bookings.length);

        let totalGross = 0;
        let totalPending = 0;
        let packageTotal = 0;
        let transportTotal = 0;
        let cartTotal = 0;

        bookings.forEach((b: any) => {
          const amount = Number(b.totalAmount || b.subtotal || 0);
          totalGross += amount;
          if (b.status === "Pending") {
            totalPending += amount;
          }

          if (b.bookingType === "PackageReservation") {
            packageTotal += amount;
          } else if (b.bookingType === "TransportRental") {
            transportTotal += amount;
          } else {
            cartTotal += amount;
          }
        });

        setGrossRevenue(totalGross);
        setPendingRevenue(totalPending);

        const activeTotal = totalGross > 0 ? totalGross : 1;
        const newStreams: StreamRow[] = [
          {
            stream: "Tour Packages Booking",
            gross: `$${packageTotal.toLocaleString("en-US", { minimumFractionDigits: 2 })}`,
            fees: `$${(packageTotal * 0.05).toLocaleString("en-US", { minimumFractionDigits: 2 })}`,
            net: `$${(packageTotal * 0.95).toLocaleString("en-US", { minimumFractionDigits: 2 })}`,
            percentage: `${Math.round((packageTotal / activeTotal) * 100)}%`,
          },
          {
            stream: "Transport & Fleet Rentals",
            gross: `$${transportTotal.toLocaleString("en-US", { minimumFractionDigits: 2 })}`,
            fees: `$${(transportTotal * 0.05).toLocaleString("en-US", { minimumFractionDigits: 2 })}`,
            net: `$${(transportTotal * 0.95).toLocaleString("en-US", { minimumFractionDigits: 2 })}`,
            percentage: `${Math.round((transportTotal / activeTotal) * 100)}%`,
          },
          {
            stream: "Shop & Merchandise",
            gross: `$${cartTotal.toLocaleString("en-US", { minimumFractionDigits: 2 })}`,
            fees: `$${(cartTotal * 0.05).toLocaleString("en-US", { minimumFractionDigits: 2 })}`,
            net: `$${(cartTotal * 0.95).toLocaleString("en-US", { minimumFractionDigits: 2 })}`,
            percentage: `${Math.round((cartTotal / activeTotal) * 100)}%`,
          },
        ];

        setStreams(newStreams);
      }
    } catch (err) {
      console.error("Failed to load revenue data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRevenueData();
  }, []);

  const netProfit = grossRevenue * 0.35;
  const netProfitMargin = grossRevenue > 0 ? "35.0%" : "0.0%";

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">
            Revenue & Financial Analytics
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Detailed revenue performance, net profit, and stream breakdowns from
            live database transactions
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchRevenueData}
            className="flex items-center gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white transition-all shadow-sm"
          >
            <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
            <span>Sync</span>
          </button>
          <button
            onClick={() => {
              const csvContent =
                "data:text/csv;charset=utf-8," +
                ["Stream,Share,Gross Revenue,Gateway Fees,Net Revenue"]
                  .concat(
                    streams.map(
                      (s) =>
                        `"${s.stream}","${s.percentage}","${s.gross}","${s.fees}","${s.net}"`,
                    ),
                  )
                  .join("\n");
              const encodedUri = encodeURI(csvContent);
              const link = document.createElement("a");
              link.setAttribute("href", encodedUri);
              link.setAttribute(
                "download",
                `terravo_revenue_report_${new Date().toISOString().slice(0, 10)}.csv`,
              );
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
            }}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 rounded-xl px-4 py-2 text-xs font-bold text-white transition-all shadow-md shadow-blue-600/20"
          >
            <Download size={14} />
            <span>Download Financial Report</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800/60 rounded-2xl p-5 shadow-sm">
          <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Gross Revenue
          </p>
          <p className="text-2xl font-black text-slate-900 dark:text-white my-2">
            $
            {grossRevenue.toLocaleString("en-US", { minimumFractionDigits: 2 })}
          </p>
          <div className="flex items-center gap-1.5 text-xs">
            <span className="inline-flex items-center font-bold px-1.5 py-0.5 rounded text-emerald-600 dark:text-emerald-400 bg-emerald-500/10">
              <ArrowUpRight size={12} />
              +18.2%
            </span>
            <span className="text-[10px] text-slate-400 dark:text-slate-500">
              {bookingsCount} bookings
            </span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800/60 rounded-2xl p-5 shadow-sm">
          <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Net Profit (Est.)
          </p>
          <p className="text-2xl font-black text-slate-900 dark:text-white my-2">
            ${netProfit.toLocaleString("en-US", { minimumFractionDigits: 2 })}
          </p>
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-emerald-600 dark:text-emerald-400 font-bold">
              {netProfitMargin}
            </span>
            <span className="text-[10px] text-slate-400 dark:text-slate-500">
              operating margin
            </span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800/60 rounded-2xl p-5 shadow-sm">
          <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Pending Clearance
          </p>
          <p className="text-2xl font-black text-slate-900 dark:text-white my-2">
            $
            {pendingRevenue.toLocaleString("en-US", {
              minimumFractionDigits: 2,
            })}
          </p>
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-amber-600 dark:text-amber-400 font-bold">
              Awaiting check-in
            </span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800/60 rounded-2xl p-5 shadow-sm">
          <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Estimated Gateway Fees
          </p>
          <p className="text-2xl font-black text-slate-900 dark:text-white my-2">
            $
            {(grossRevenue * 0.05).toLocaleString("en-US", {
              minimumFractionDigits: 2,
            })}
          </p>
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-slate-600 dark:text-slate-400 font-bold">
              5.0% flat
            </span>
            <span className="text-[10px] text-slate-400 dark:text-slate-500">
              Stripe & Gateways
            </span>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <RevenueChart />
        </div>
        <div className="lg:col-span-1">
          <SalesByCategoryChart />
        </div>
      </div>

      {/* Breakdown Table */}
      <div className="bg-white dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800/60 rounded-2xl p-6 shadow-sm">
        <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">
          Revenue by Stream (Gross vs Net)
        </h3>
        <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-5">
          Accounting summary derived directly from customer bookings
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                <th className="pb-3">Stream</th>
                <th className="pb-3">Share</th>
                <th className="pb-3">Gross Revenue</th>
                <th className="pb-3">Gateway Fees (5%)</th>
                <th className="pb-3 text-right">Net Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs font-medium">
              {streams.map((row) => (
                <tr
                  key={row.stream}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors"
                >
                  <td className="py-3.5 font-bold text-slate-900 dark:text-white">
                    {row.stream}
                  </td>
                  <td className="py-3.5 text-blue-600 dark:text-blue-400 font-bold">
                    {row.percentage}
                  </td>
                  <td className="py-3.5 text-slate-700 dark:text-slate-300">
                    {row.gross}
                  </td>
                  <td className="py-3.5 text-slate-400 dark:text-slate-500">
                    -{row.fees}
                  </td>
                  <td className="py-3.5 font-black text-emerald-600 dark:text-emerald-400 text-right">
                    {row.net}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
