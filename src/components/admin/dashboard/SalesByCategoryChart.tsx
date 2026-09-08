"use client";

import { useState, useEffect } from "react";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_SERVER_API_URL || "http://localhost:5000/api/v1";

const defaultCategories = [
  {
    name: "Travel Packages",
    percentage: 48,
    amount: "$40,896",
    raw: 40896,
    color: "from-blue-600 to-indigo-600",
  },
  {
    name: "Products & Gear",
    percentage: 25,
    amount: "$21,300",
    raw: 21300,
    color: "from-emerald-500 to-teal-600",
  },
  {
    name: "Shop Merchandise",
    percentage: 18,
    amount: "$15,336",
    raw: 15336,
    color: "from-amber-500 to-orange-600",
  },
  {
    name: "Transport Rentals",
    percentage: 9,
    amount: "$7,668",
    raw: 7668,
    color: "from-purple-500 to-pink-600",
  },
];

export default function SalesByCategoryChart({
  initialBookings,
}: {
  initialBookings?: any[];
}) {
  const [categories, setCategories] = useState(defaultCategories);
  const [totalRevenue, setTotalRevenue] = useState(85200);

  const calculateCategories = (bookings: any[]) => {
    if (!bookings || bookings.length === 0) return;

    let packageAmt = 0;
    let transportAmt = 0;
    let shopAmt = 0;
    let total = 0;

    bookings.forEach((b: any) => {
      const amt = Number(b.totalAmount || b.subtotal || 0);
      total += amt;
      if (b.bookingType === "PackageReservation") packageAmt += amt;
      else if (b.bookingType === "TransportRental") transportAmt += amt;
      else shopAmt += amt;
    });

    setTotalRevenue(total);

    const safeTotal = total > 0 ? total : 1;
    const catList = [
      {
        name: "Travel Packages",
        percentage: Math.round((packageAmt / safeTotal) * 100) || 0,
        amount: `$${packageAmt.toLocaleString("en-US", { minimumFractionDigits: 2 })}`,
        raw: packageAmt,
        color: "from-blue-600 to-indigo-600",
      },
      {
        name: "Products & Shop",
        percentage: Math.round((shopAmt / safeTotal) * 100) || 0,
        amount: `$${shopAmt.toLocaleString("en-US", { minimumFractionDigits: 2 })}`,
        raw: shopAmt,
        color: "from-emerald-500 to-teal-600",
      },
      {
        name: "Transport Rentals",
        percentage: Math.round((transportAmt / safeTotal) * 100) || 0,
        amount: `$${transportAmt.toLocaleString("en-US", { minimumFractionDigits: 2 })}`,
        raw: transportAmt,
        color: "from-purple-500 to-pink-600",
      },
    ];

    setCategories(catList);
  };

  useEffect(() => {
    if (initialBookings && initialBookings.length > 0) {
      calculateCategories(initialBookings);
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
            calculateCategories(list);
          }
        }
      } catch (err) {
        console.error("Failed to load sales by category", err);
      }
    };

    fetchBookings();
  }, [initialBookings]);

  return (
    <div className="bg-white dark:bg-slate-900/80 backdrop-blur border border-slate-200/80 dark:border-slate-800/60 rounded-2xl p-6 flex flex-col justify-between shadow-sm">
      <div>
        <h3 className="text-base font-bold text-slate-900 dark:text-white">
          Sales by Category
        </h3>
        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 mb-5">
          Revenue breakdown computed from live orders
        </p>

        <div className="space-y-4">
          {categories.map((cat) => (
            <div key={cat.name}>
              <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                <span className="text-slate-700 dark:text-slate-300">
                  {cat.name}
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-slate-900 dark:text-white font-bold">
                    {cat.amount}
                  </span>
                  <span className="text-slate-400 dark:text-slate-500 text-[11px]">
                    ({cat.percentage}%)
                  </span>
                </div>
              </div>
              <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full bg-gradient-to-r ${cat.color} transition-all duration-700 ease-out`}
                  style={{ width: `${Math.max(cat.percentage, 4)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="pt-5 mt-5 border-t border-slate-200/80 dark:border-slate-800/60 flex items-center justify-between text-xs">
        <span className="text-slate-500 dark:text-slate-400 font-medium">
          Total Categorized Volume
        </span>
        <span className="font-bold text-slate-900 dark:text-white text-sm">
          ${totalRevenue.toLocaleString("en-US", { minimumFractionDigits: 2 })}
        </span>
      </div>
    </div>
  );
}
