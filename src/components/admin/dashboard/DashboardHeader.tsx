'use client';

import { useState } from 'react';
import { Calendar, Download, Plus, ChevronDown, Package, Car, ShoppingBag, PenLine, MapPin } from 'lucide-react';

interface DashboardHeaderProps {
  userName?: string;
}

const addNewItems = [
  { label: 'Add Product', icon: ShoppingBag, href: '/admin/products' },
  { label: 'Create Package', icon: Package, href: '/admin/packages' },
  { label: 'Add Transport', icon: Car, href: '/admin/transport' },
  { label: 'Add Destination', icon: MapPin, href: '/admin/destinations' },
  { label: 'Write Blog', icon: PenLine, href: '/admin/blogs' },
];

export default function DashboardHeader({ userName = 'Admin' }: DashboardHeaderProps) {
  const [addNewOpen, setAddNewOpen] = useState(false);
  const [dateRange, setDateRange] = useState('This Month');

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
      <div>
        <h1 className="text-2xl font-black text-slate-900 dark:text-white">
          {getGreeting()}, {userName} 👋
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Here&apos;s what&apos;s happening with Terravo today.
        </p>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        {/* Date Range */}
        <div className="flex items-center gap-2 bg-white dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800/60 rounded-xl px-3 py-2 text-sm shadow-sm">
          <Calendar size={14} className="text-slate-400 dark:text-slate-500" />
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="bg-transparent text-slate-700 dark:text-slate-300 text-xs font-medium focus:outline-none cursor-pointer"
          >
            <option value="Today" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Today</option>
            <option value="Yesterday" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Yesterday</option>
            <option value="Last 7 Days" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Last 7 Days</option>
            <option value="Last 30 Days" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Last 30 Days</option>
            <option value="This Month" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">This Month</option>
            <option value="Last Month" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">Last Month</option>
            <option value="This Year" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">This Year</option>
          </select>
        </div>

        {/* Export */}
        <button className="flex items-center gap-2 bg-white dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800/60 rounded-xl px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-700 shadow-sm transition-all">
          <Download size={13} />
          <span className="hidden sm:inline">Export</span>
        </button>

        {/* Add New */}
        <div className="relative">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setAddNewOpen(!addNewOpen);
            }}
            className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-lg shadow-blue-600/20 hover:shadow-blue-600/30 transition-all"
          >
            <Plus size={14} />
            Add New
            <ChevronDown size={12} />
          </button>
          {addNewOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setAddNewOpen(false)} />
              <div className="absolute right-0 mt-2 w-52 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-2 z-50 animate-fade-in">
                {addNewItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <a
                      key={item.label}
                      href={item.href}
                      onClick={() => setAddNewOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 text-[13px] font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all"
                    >
                      <Icon size={15} className="text-slate-400 dark:text-slate-500" />
                      {item.label}
                    </a>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
