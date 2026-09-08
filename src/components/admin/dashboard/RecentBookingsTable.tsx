"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Eye, ExternalLink, Calendar, MapPin } from "lucide-react";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_SERVER_API_URL || "http://localhost:5000/api/v1";

interface BookingRecord {
  id: string;
  customerName: string;
  customerEmail: string;
  service: string;
  destination: string;
  bookingDate: string;
  travelDate: string;
  amount: string;
  payment: "Paid" | "Pending" | "Refunded";
  status: "Confirmed" | "Pending" | "Completed" | "Cancelled";
}

const statusStyles: Record<string, string> = {
  Confirmed:
    "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
  Pending:
    "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
  Completed:
    "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
  Cancelled:
    "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
};

const paymentStyles: Record<string, string> = {
  Paid: "text-emerald-600 dark:text-emerald-400",
  Pending: "text-amber-600 dark:text-amber-400",
  Refunded: "text-purple-600 dark:text-purple-400",
};

export default function RecentBookingsTable({
  initialBookings,
}: {
  initialBookings?: any[];
}) {
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [loading, setLoading] = useState(!initialBookings);

  const formatBookings = (list: any[]) => {
    return list.slice(0, 6).map((b: any, idx: number) => {
      const serviceName =
        b.items?.[0]?.name ||
        (b.bookingType === "PackageReservation"
          ? "Tour Package"
          : b.bookingType === "TransportRental"
            ? "Vehicle Rental"
            : "Checkout Order");
      const bDate = b.createdAt
        ? new Date(b.createdAt).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })
        : "Recent";
      const tDate = b.travelDate
        ? new Date(b.travelDate).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })
        : "Flexible";
      const amt = `$${Number(b.totalAmount || b.subtotal || 0).toLocaleString()}`;
      const payStatus =
        b.status === "Cancelled"
          ? "Refunded"
          : b.status === "Pending"
            ? "Pending"
            : "Paid";

      return {
        id: b.bookingNumber || `TRV-${10284 - idx}`,
        customerName: b.customerName || "Traveler",
        customerEmail: b.customerEmail || "user@example.com",
        service: serviceName,
        destination: b.items?.[0]?.category || "Terravo Experience",
        bookingDate: bDate,
        travelDate: tDate,
        amount: amt,
        payment: payStatus as any,
        status: (b.status || "Confirmed") as any,
      };
    });
  };

  useEffect(() => {
    if (initialBookings && initialBookings.length > 0) {
      setBookings(formatBookings(initialBookings));
      setLoading(false);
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
          setBookings(formatBookings(list));
        }
      } catch (err) {
        console.error("Failed to load recent bookings", err);
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, [initialBookings]);

  return (
    <div className="bg-white dark:bg-slate-900/80 backdrop-blur border border-slate-200/80 dark:border-slate-800/60 rounded-2xl p-6 shadow-sm">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Recent Bookings
          </h3>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Live bookings directly from PostgreSQL
          </p>
        </div>
        <Link
          href="/admin/bookings"
          className="flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:underline transition-colors"
        >
          <span>View All Bookings</span>
          <ExternalLink size={13} />
        </Link>
      </div>

      {loading ? (
        <div className="py-12 text-center text-slate-400 text-xs">
          Loading live bookings...
        </div>
      ) : bookings.length === 0 ? (
        <div className="py-12 text-center text-slate-400 text-xs">
          No customer bookings yet.
        </div>
      ) : (
        <div className="overflow-x-auto -mx-6 px-6 custom-scrollbar">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                <th className="pb-3">Booking ID</th>
                <th className="pb-3">Customer</th>
                <th className="pb-3">Service / Trip</th>
                <th className="pb-3">Travel Date</th>
                <th className="pb-3">Amount</th>
                <th className="pb-3">Payment</th>
                <th className="pb-3">Status</th>
                <th className="pb-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs font-medium">
              {bookings.map((b) => (
                <tr
                  key={b.id}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors"
                >
                  <td className="py-3.5 font-mono text-blue-600 dark:text-blue-400 font-bold">
                    {b.id}
                  </td>
                  <td className="py-3.5">
                    <div className="font-bold text-slate-900 dark:text-white leading-tight">
                      {b.customerName}
                    </div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">
                      {b.customerEmail}
                    </div>
                  </td>
                  <td className="py-3.5 max-w-[200px]">
                    <div className="text-slate-800 dark:text-white truncate font-medium">
                      {b.service}
                    </div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                      <MapPin
                        size={10}
                        className="text-slate-400 dark:text-slate-500"
                      />
                      <span>{b.destination}</span>
                    </div>
                  </td>
                  <td className="py-3.5 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      <Calendar
                        size={11}
                        className="text-slate-400 dark:text-slate-500"
                      />
                      <span>{b.travelDate}</span>
                    </div>
                  </td>
                  <td className="py-3.5 font-black text-slate-900 dark:text-white">
                    {b.amount}
                  </td>
                  <td className="py-3.5">
                    <span
                      className={`font-bold ${paymentStyles[b.payment] || "text-slate-500 dark:text-slate-400"}`}
                    >
                      {b.payment}
                    </span>
                  </td>
                  <td className="py-3.5">
                    <span
                      className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                        statusStyles[b.status] ||
                        "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-400"
                      }`}
                    >
                      {b.status}
                    </span>
                  </td>
                  <td className="py-3.5 text-right">
                    <Link
                      href="/admin/bookings"
                      className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-blue-600 hover:text-white text-slate-600 dark:text-slate-400 transition-all shadow-sm"
                      title="View details"
                    >
                      <Eye size={13} />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
