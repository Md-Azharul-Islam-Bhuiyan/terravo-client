'use client';

import Link from 'next/link';
import {
  ShoppingBag, Package, Car, MapPin, PenLine,
  CalendarCheck, Users, BarChart3, Plus
} from 'lucide-react';

const actions = [
  { label: 'Add Product', icon: ShoppingBag, href: '/admin/products', color: 'from-blue-600 to-indigo-600' },
  { label: 'Create Package', icon: Package, href: '/admin/packages', color: 'from-purple-600 to-pink-600' },
  { label: 'Add Transport', icon: Car, href: '/admin/transport', color: 'from-emerald-600 to-teal-600' },
  { label: 'Add Destination', icon: MapPin, href: '/admin/destinations', color: 'from-cyan-600 to-blue-600' },
  { label: 'New Booking', icon: CalendarCheck, href: '/admin/bookings', color: 'from-amber-500 to-orange-600' },
  { label: 'Add Customer', icon: Users, href: '/admin/users', color: 'from-rose-500 to-pink-600' },
  { label: 'Write Blog', icon: PenLine, href: '/admin/blogs', color: 'from-indigo-600 to-violet-600' },
  { label: 'Sales Reports', icon: BarChart3, href: '/admin/reports/sales', color: 'from-slate-700 to-slate-800' },
];

export default function QuickActions() {
  return (
    <div className="bg-white dark:bg-slate-900/80 backdrop-blur border border-slate-200/80 dark:border-slate-800/60 rounded-2xl p-6 flex flex-col justify-between shadow-sm">
      <div>
        <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">Quick Operational Actions</h3>
        <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-4">Fast-track direct creation shortcuts</p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {actions.map((act) => {
            const Icon = act.icon;
            return (
              <Link
                key={act.label}
                href={act.href}
                className="group flex flex-col items-center justify-center p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 hover:bg-slate-100 dark:hover:bg-slate-800/90 border border-slate-200/80 dark:border-slate-800/60 hover:border-slate-300 dark:hover:border-slate-700 transition-all text-center shadow-sm dark:shadow-none"
              >
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${act.color} flex items-center justify-center shadow-md mb-2 group-hover:scale-110 transition-transform`}>
                  <Icon size={18} className="text-white" />
                </div>
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 group-hover:text-slate-950 dark:group-hover:text-white transition-colors">
                  {act.label}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
