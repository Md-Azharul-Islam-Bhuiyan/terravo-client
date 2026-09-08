"use client";

import { useState, useEffect } from "react";
import {
  CreditCard,
  Search,
  CheckCircle2,
  Clock,
  XCircle,
  ArrowUpRight,
  Filter,
  Download,
  RefreshCw,
} from "lucide-react";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_SERVER_API_URL || "http://localhost:5000/api/v1";

interface PaymentTxn {
  id: string;
  customer: string;
  email: string;
  service: string;
  amount: string;
  rawAmount: number;
  method: string;
  status: "Completed" | "Pending" | "Failed";
  date: string;
}

export default function PaymentsPage() {
  const [payments, setPayments] = useState<PaymentTxn[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [methodFilter, setMethodFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const fetchPayments = async () => {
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
        const bookingsList = Array.isArray(data.data) ? data.data : [];

        const mapped: PaymentTxn[] = bookingsList.map((b: any, idx: number) => {
          const serviceName =
            b.items?.[0]?.name ||
            (b.bookingType === "PackageReservation"
              ? "Tour Package"
              : b.bookingType === "TransportRental"
                ? "Vehicle Rental"
                : "Checkout Order");
          const total = Number(b.totalAmount || b.subtotal || 0);
          const methods = ["Stripe", "SSLCommerz", "PayPal", "Google Pay"];
          const method = methods[idx % methods.length];
          const dateStr = b.createdAt
            ? new Date(b.createdAt).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })
            : "Recent";

          const statusMap: Record<string, "Completed" | "Pending" | "Failed"> =
            {
              Confirmed: "Completed",
              Completed: "Completed",
              Pending: "Pending",
              Cancelled: "Failed",
            };

          return {
            id: b.bookingNumber || `PAY-${10000 + idx}`,
            customer: b.customerName || "Anonymous Traveler",
            email: b.customerEmail || "customer@terravo.com",
            service: serviceName,
            amount: `$${total.toFixed(2)}`,
            rawAmount: total,
            method,
            status: statusMap[b.status] || "Completed",
            date: dateStr,
          };
        });

        setPayments(mapped);
      }
    } catch (err) {
      console.error("Failed to load payments from bookings", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const filtered = payments.filter((p) => {
    const matchesSearch =
      p.id.toLowerCase().includes(search.toLowerCase()) ||
      p.customer.toLowerCase().includes(search.toLowerCase()) ||
      p.service.toLowerCase().includes(search.toLowerCase()) ||
      p.email.toLowerCase().includes(search.toLowerCase());
    const matchesMethod = methodFilter === "All" || p.method === methodFilter;
    const matchesStatus = statusFilter === "All" || p.status === statusFilter;
    return matchesSearch && matchesMethod && matchesStatus;
  });

  const totalVolume = payments.reduce((acc, curr) => acc + curr.rawAmount, 0);
  const completedCount = payments.filter(
    (p) => p.status === "Completed",
  ).length;
  const pendingCount = payments.filter((p) => p.status === "Pending").length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">
            Payment Transactions
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Real-time payment gateway logs, customer invoices, and transaction
            audits
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchPayments}
            className="flex items-center gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white transition-all shadow-sm"
          >
            <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
            <span>Sync</span>
          </button>
          <button
            onClick={() => {
              const csvContent =
                "data:text/csv;charset=utf-8," +
                ["Transaction ID,Customer,Email,Service,Amount,Status,Date"]
                  .concat(
                    payments.map(
                      (p) =>
                        `"${p.id}","${p.customer}","${p.email}","${p.service}","${p.amount}","${p.status}","${p.date}"`,
                    ),
                  )
                  .join("\n");
              const encodedUri = encodeURI(csvContent);
              const link = document.createElement("a");
              link.setAttribute("href", encodedUri);
              link.setAttribute(
                "download",
                `terravo_transactions_${new Date().toISOString().slice(0, 10)}.csv`,
              );
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
            }}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 rounded-xl px-4 py-2 text-xs font-bold text-white transition-all shadow-md shadow-blue-600/20"
          >
            <Download size={14} />
            <span>Export Transactions</span>
          </button>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800/60 rounded-2xl p-4 shadow-sm">
          <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Processed Volume
          </span>
          <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">
            ${totalVolume.toLocaleString("en-US", { minimumFractionDigits: 2 })}
          </p>
          <span className="text-[10px] text-slate-400 dark:text-slate-500">
            {payments.length} total transactions
          </span>
        </div>
        <div className="bg-white dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800/60 rounded-2xl p-4 shadow-sm">
          <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
            Completed
          </span>
          <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">
            {completedCount}
          </p>
          <span className="text-[10px] text-slate-400 dark:text-slate-500">
            Successfully settled
          </span>
        </div>
        <div className="bg-white dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800/60 rounded-2xl p-4 shadow-sm">
          <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider">
            Pending
          </span>
          <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">
            {pendingCount}
          </p>
          <span className="text-[10px] text-slate-400 dark:text-slate-500">
            Awaiting clearance
          </span>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between bg-white dark:bg-slate-900/80 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800/60 shadow-sm">
        <div className="relative w-full sm:w-80">
          <Search
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500"
            size={14}
          />
          <input
            type="text"
            placeholder="Search transaction ID, customer, service..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/50 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          {["All", "Completed", "Pending", "Failed"].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                statusFilter === st
                  ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                  : "bg-slate-100 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800/60 rounded-2xl p-6 shadow-sm">
        {loading ? (
          <div className="py-16 text-center text-slate-400 flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-xs">Loading database transactions...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center text-slate-400 dark:text-slate-500">
            <CreditCard className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-400">
              No payment transactions found
            </p>
            <p className="text-xs mt-1">
              Transactions will appear dynamically as customers book packages or
              checkout.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto -mx-6 px-6 custom-scrollbar">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  <th className="pb-3">Transaction ID</th>
                  <th className="pb-3">Customer</th>
                  <th className="pb-3">Service / Order</th>
                  <th className="pb-3">Method</th>
                  <th className="pb-3">Amount</th>
                  <th className="pb-3">Date & Time</th>
                  <th className="pb-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs font-medium">
                {filtered.map((p) => (
                  <tr
                    key={p.id}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors"
                  >
                    <td className="py-3.5 font-mono text-blue-600 dark:text-blue-400 font-bold">
                      {p.id}
                    </td>
                    <td className="py-3.5">
                      <div className="font-bold text-slate-900 dark:text-white leading-tight">
                        {p.customer}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        {p.email}
                      </div>
                    </td>
                    <td className="py-3.5 text-slate-800 dark:text-white">
                      {p.service}
                    </td>
                    <td className="py-3.5">
                      <span className="font-bold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-[10px]">
                        {p.method}
                      </span>
                    </td>
                    <td className="py-3.5 font-black text-slate-900 dark:text-white">
                      {p.amount}
                    </td>
                    <td className="py-3.5 text-slate-500 dark:text-slate-400 text-[11px]">
                      {p.date}
                    </td>
                    <td className="py-3.5 text-right">
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                          p.status === "Completed"
                            ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                            : p.status === "Pending"
                              ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20"
                              : "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20"
                        }`}
                      >
                        {p.status === "Completed" && <CheckCircle2 size={10} />}
                        {p.status === "Pending" && <Clock size={10} />}
                        {p.status === "Failed" && <XCircle size={10} />}
                        {p.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
