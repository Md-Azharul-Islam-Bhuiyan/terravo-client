'use client';

import { FileText, Download, CalendarCheck, CheckCircle2, TrendingUp } from 'lucide-react';
import BookingStatusChart from '@/components/admin/dashboard/BookingStatusChart';
import RecentBookingsTable from '@/components/admin/dashboard/RecentBookingsTable';

export default function BookingReportsPage() {
  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white">Booking & Reservation Reports</h1>
          <p className="text-sm text-slate-400 mt-1">Tour occupancy, lead-time trends, and cancellation analysis</p>
        </div>
        <button className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 text-white rounded-xl px-4 py-2 text-xs font-bold shadow-lg shadow-purple-600/20 transition-all">
          <Download size={14} />
          <span>Export Booking Log</span>
        </button>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <BookingStatusChart />
        </div>
        <div className="lg:col-span-2 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-900/80 border border-slate-800/60 rounded-2xl p-5">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Avg Lead Time</span>
              <p className="text-2xl font-black text-white my-1">18 Days</p>
              <p className="text-[11px] text-slate-400">Before departure date</p>
            </div>
            <div className="bg-slate-900/80 border border-slate-800/60 rounded-2xl p-5">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Cancellation Rate</span>
              <p className="text-2xl font-black text-rose-400 my-1">3.8%</p>
              <p className="text-[11px] text-emerald-400 font-bold">-1.2% lower than industry avg</p>
            </div>
          </div>
          <div className="bg-slate-900/80 border border-slate-800/60 rounded-2xl p-5">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-2">Most Popular Departure Month</h4>
            <div className="flex items-center justify-between text-sm font-bold text-white">
              <span>September - October (Autumn Peak)</span>
              <span className="text-blue-400">42% of all annual bookings</span>
            </div>
          </div>
        </div>
      </div>

      <RecentBookingsTable />
    </div>
  );
}
