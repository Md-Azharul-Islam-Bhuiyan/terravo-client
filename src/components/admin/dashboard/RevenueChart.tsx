"use client";

import { useState, useEffect } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_SERVER_API_URL || "http://localhost:5000/api/v1";

const defaultMonthlyData = [
  { name: "Jan", total: 4200, bookings: 2500, products: 1700 },
  { name: "Feb", total: 4800, bookings: 2900, products: 1900 },
  { name: "Mar", total: 5500, bookings: 3300, products: 2200 },
  { name: "Apr", total: 5200, bookings: 3100, products: 2100 },
  { name: "May", total: 6100, bookings: 3700, products: 2400 },
  { name: "Jun", total: 6800, bookings: 4100, products: 2700 },
  { name: "Jul", total: 7500, bookings: 4500, products: 3000 },
  { name: "Aug", total: 8520, bookings: 5100, products: 3420 },
];

const defaultWeeklyData = [
  { name: "Mon", total: 820, bookings: 500, products: 320 },
  { name: "Tue", total: 780, bookings: 460, products: 320 },
  { name: "Wed", total: 950, bookings: 580, products: 370 },
  { name: "Thu", total: 1100, bookings: 660, products: 440 },
  { name: "Fri", total: 1480, bookings: 890, products: 590 },
  { name: "Sat", total: 1620, bookings: 980, products: 640 },
  { name: "Sun", total: 1150, bookings: 690, products: 460 },
];

const periods = ["Weekly", "Monthly"] as const;
type Period = (typeof periods)[number];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload) return null;
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 shadow-2xl">
      <p className="text-xs font-bold text-slate-900 dark:text-white mb-2">
        {label}
      </p>
      {payload.map((entry: any) => (
        <div
          key={entry.name}
          className="flex items-center justify-between gap-4 text-[11px]"
        >
          <span className="flex items-center gap-1.5">
            <span
              className="w-2 h-2 rounded-full"
              style={{ background: entry.color }}
            />
            <span className="text-slate-500 dark:text-slate-400 capitalize">
              {entry.name}
            </span>
          </span>
          <span className="font-bold text-slate-900 dark:text-white">
            $
            {Number(entry.value).toLocaleString("en-US", {
              minimumFractionDigits: 2,
            })}
          </span>
        </div>
      ))}
    </div>
  );
};

export default function RevenueChart({
  initialBookings,
}: {
  initialBookings?: any[];
}) {
  const [period, setPeriod] = useState<Period>("Monthly");
  const [monthlyData, setMonthlyData] = useState(defaultMonthlyData);
  const [weeklyData, setWeeklyData] = useState(defaultWeeklyData);
  const [totalGross, setTotalGross] = useState(0);

  const processRevenueData = (bookings: any[]) => {
    if (!bookings || bookings.length === 0) return;

    let sum = 0;
    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    const currentMonthIdx = new Date().getMonth();
    const recent6Months = [];
    for (let i = 5; i >= 0; i--) {
      const idx = (currentMonthIdx - i + 12) % 12;
      recent6Months.push(months[idx]);
    }

    const monthMap: Record<
      string,
      { total: number; bookings: number; products: number }
    > = {};
    recent6Months.forEach((m) => {
      monthMap[m] = { total: 0, bookings: 0, products: 0 };
    });

    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const dayMap: Record<
      string,
      { total: number; bookings: number; products: number }
    > = {};
    days.forEach((d) => {
      dayMap[d] = { total: 0, bookings: 0, products: 0 };
    });

    bookings.forEach((b: any) => {
      const amount = Number(b.totalAmount || b.subtotal || 0);
      sum += amount;
      const date = b.createdAt ? new Date(b.createdAt) : new Date();
      const mName = months[date.getMonth()];
      const dName = days[date.getDay()];

      const isTour =
        b.bookingType === "PackageReservation" ||
        b.bookingType === "TransportRental";

      if (monthMap[mName]) {
        monthMap[mName].total += amount;
        if (isTour) monthMap[mName].bookings += amount;
        else monthMap[mName].products += amount;
      }

      if (dayMap[dName]) {
        dayMap[dName].total += amount;
        if (isTour) dayMap[dName].bookings += amount;
        else dayMap[dName].products += amount;
      }
    });

    setTotalGross(sum);

    if (sum > 0) {
      setMonthlyData(
        recent6Months.map((m) => ({
          name: m,
          total: monthMap[m].total,
          bookings: monthMap[m].bookings,
          products: monthMap[m].products,
        })),
      );

      setWeeklyData(
        ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => ({
          name: d,
          total: dayMap[d].total,
          bookings: dayMap[d].bookings,
          products: dayMap[d].products,
        })),
      );
    }
  };

  useEffect(() => {
    if (initialBookings && initialBookings.length > 0) {
      processRevenueData(initialBookings);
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
            processRevenueData(list);
          }
        }
      } catch (err) {
        console.error("Failed to load chart revenue data", err);
      }
    };

    fetchBookings();
  }, [initialBookings]);

  const activeData = period === "Monthly" ? monthlyData : weeklyData;
  const currentDisplayRevenue =
    totalGross > 0 ? totalGross : activeData[activeData.length - 1]?.total || 0;

  return (
    <div className="bg-white dark:bg-slate-900/80 backdrop-blur border border-slate-200/80 dark:border-slate-800/60 rounded-2xl p-6 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Revenue Analytics
          </h3>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Total Processed:{" "}
            <span className="text-slate-900 dark:text-white font-bold">
              $
              {currentDisplayRevenue.toLocaleString("en-US", {
                minimumFractionDigits: 2,
              })}
            </span>
          </p>
        </div>
        <div className="flex bg-slate-100 dark:bg-slate-800/60 rounded-lg p-0.5">
          {periods.map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-3 py-1.5 text-[11px] font-semibold rounded-md transition-all ${
                period === p
                  ? "bg-blue-600 text-white shadow"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={activeData}
            margin={{ top: 5, right: 5, left: -10, bottom: 0 }}
          >
            <defs>
              <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.25} />
                <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorBookings" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.2} />
                <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorProducts" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity={0.15} />
                <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#94a3b8"
              strokeOpacity={0.2}
            />
            <XAxis
              dataKey="name"
              tick={{ fill: "#64748b", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: "#64748b", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) =>
                `$${v >= 1000 ? (v / 1000).toFixed(1) + "K" : v}`
              }
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="total"
              stroke="#3b82f6"
              strokeWidth={2}
              fill="url(#colorTotal)"
              name="Total"
            />
            <Area
              type="monotone"
              dataKey="bookings"
              stroke="#8b5cf6"
              strokeWidth={1.5}
              fill="url(#colorBookings)"
              name="Bookings"
            />
            <Area
              type="monotone"
              dataKey="products"
              stroke="#10b981"
              strokeWidth={1.5}
              fill="url(#colorProducts)"
              name="Products"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
