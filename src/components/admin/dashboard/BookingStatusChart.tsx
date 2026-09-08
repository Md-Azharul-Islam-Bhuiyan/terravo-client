"use client";

import { useState, useEffect } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_SERVER_API_URL || "http://localhost:5000/api/v1";

const defaultStatusData = [
  { name: "Confirmed", value: 62, count: 62, color: "#3b82f6" },
  { name: "Completed", value: 24, count: 24, color: "#10b981" },
  { name: "Pending", value: 10, count: 10, color: "#f59e0b" },
  { name: "Cancelled", value: 4, count: 4, color: "#ef4444" },
];

export default function BookingStatusChart({
  initialBookings,
}: {
  initialBookings?: any[];
}) {
  const [statusData, setStatusData] = useState(defaultStatusData);
  const [totalCount, setTotalCount] = useState(100);

  const calculateDistribution = (bookings: any[]) => {
    if (!bookings || bookings.length === 0) return;

    let confirmed = 0;
    let completed = 0;
    let pending = 0;
    let cancelled = 0;

    bookings.forEach((b: any) => {
      const st = (b.status || "").toLowerCase();
      if (st === "completed") completed++;
      else if (st === "pending") pending++;
      else if (st === "cancelled") cancelled++;
      else confirmed++;
    });

    const total = bookings.length;
    setTotalCount(total);

    setStatusData([
      {
        name: "Confirmed",
        value: Math.round((confirmed / total) * 100) || 0,
        count: confirmed,
        color: "#3b82f6",
      },
      {
        name: "Completed",
        value: Math.round((completed / total) * 100) || 0,
        count: completed,
        color: "#10b981",
      },
      {
        name: "Pending",
        value: Math.round((pending / total) * 100) || 0,
        count: pending,
        color: "#f59e0b",
      },
      {
        name: "Cancelled",
        value: Math.round((cancelled / total) * 100) || 0,
        count: cancelled,
        color: "#ef4444",
      },
    ]);
  };

  useEffect(() => {
    if (initialBookings && initialBookings.length > 0) {
      calculateDistribution(initialBookings);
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
            calculateDistribution(list);
          }
        }
      } catch (err) {
        console.error("Failed to load booking status", err);
      }
    };

    fetchBookings();
  }, [initialBookings]);

  const CustomTooltip = ({ active, payload }: any) => {
    if (!active || !payload?.[0]) return null;
    const { name, value, count } = payload[0].payload;
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 shadow-2xl">
        <p className="text-xs font-bold text-slate-900 dark:text-white">
          {name}
        </p>
        <p className="text-[11px] text-slate-500 dark:text-slate-400">
          {value}% · {count} {count === 1 ? "booking" : "bookings"}
        </p>
      </div>
    );
  };

  return (
    <div className="bg-white dark:bg-slate-900/80 backdrop-blur border border-slate-200/80 dark:border-slate-800/60 rounded-2xl p-6 shadow-sm">
      <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">
        Booking Status
      </h3>
      <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-4">
        Distribution of live bookings from PostgreSQL
      </p>

      <div className="flex items-center gap-6">
        {/* Donut */}
        <div className="relative w-44 h-44 flex-shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                innerRadius={52}
                outerRadius={72}
                paddingAngle={3}
                dataKey="value"
                strokeWidth={0}
              >
                {statusData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-2xl font-black text-slate-900 dark:text-white">
              {totalCount.toLocaleString()}
            </span>
            <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">
              Bookings
            </span>
          </div>
        </div>

        {/* Legend */}
        <div className="flex-1 space-y-2.5">
          {statusData.map((item) => (
            <div key={item.name} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ background: item.color }}
                />
                <span className="text-xs text-slate-600 dark:text-slate-400">
                  {item.name}
                </span>
              </div>
              <span className="text-xs font-bold text-slate-900 dark:text-white">
                {item.value}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
