'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/context/AuthContext';
import { useToast } from '@/lib/context/ToastContext';
import {
  FaPlane, FaSignOutAlt, FaChevronDown, FaChevronRight,
  FaBars, FaTimes, FaBell, FaSearch, FaUserCircle
} from 'react-icons/fa';
import {
  LayoutDashboard, MapPin, Package, Car, ShoppingBag,
  ClipboardList, CalendarCheck, Users, PenLine, FolderOpen,
  Image as ImageIcon, DollarSign, CreditCard, RotateCcw,
  BarChart3, FileText, UserCheck, Settings, Bell,
  Wallet, ChevronLeft, Globe, Clock
} from 'lucide-react';
import ThemeToggle from '@/components/common/ThemeToggle';

import logo from '@/assets/terravo2.png';

const INACTIVITY_TIMEOUT_MS = 15 * 60 * 1000; // 15 minutes
const ADMIN_LAST_ACTIVITY_KEY = 'terravo_admin_last_activity';

interface NavItem {
  href: string;
  label: string;
  icon: React.ElementType;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

const navGroups: NavGroup[] = [
  {
    title: '',
    items: [
      { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
    ],
  },
  {
    title: 'Management',
    items: [
      { href: '/admin/products', label: 'Products', icon: ShoppingBag },
      { href: '/admin/packages', label: 'Packages', icon: Package },
      { href: '/admin/transport', label: 'Transport', icon: Car },
      { href: '/admin/destinations', label: 'Destinations', icon: MapPin },
      { href: '/admin/bookings', label: 'Bookings', icon: CalendarCheck },
      { href: '/admin/users', label: 'Customers', icon: Users },
    ],
  },
  {
    title: 'Content',
    items: [
      { href: '/admin/blogs', label: 'Blog', icon: PenLine },
      { href: '/admin/categories', label: 'Categories', icon: FolderOpen },
      { href: '/admin/media', label: 'Media', icon: ImageIcon },
    ],
  },
  {
    title: 'Finance',
    items: [
      { href: '/admin/revenue', label: 'Revenue', icon: DollarSign },
      { href: '/admin/payments', label: 'Payments', icon: CreditCard },
      { href: '/admin/refunds', label: 'Refunds', icon: RotateCcw },
    ],
  },
  {
    title: 'Reports',
    items: [
      { href: '/admin/reports/sales', label: 'Sales Reports', icon: BarChart3 },
      { href: '/admin/reports/bookings', label: 'Booking Reports', icon: FileText },
      { href: '/admin/reports/customers', label: 'Customer Reports', icon: UserCheck },
    ],
  },
  {
    title: 'Settings',
    items: [
      { href: '/admin/settings', label: 'General', icon: Settings },
      { href: '/admin/notifications', label: 'Notifications', icon: Bell },
      { href: '/admin/payment-settings', label: 'Payment Settings', icon: Wallet },
    ],
  },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isAuthenticated, isAdmin, logout, isLoading } = useAuth();
  const toast = useToast();

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [sessionExpired, setSessionExpired] = useState(false);

  // Inactivity tracking (15 minutes of inactivity in admin panel triggers session out)
  useEffect(() => {
    if (!isAuthenticated || !isAdmin || sessionExpired) return;

    const updateActivity = () => {
      localStorage.setItem(ADMIN_LAST_ACTIVITY_KEY, Date.now().toString());
    };

    if (!localStorage.getItem(ADMIN_LAST_ACTIVITY_KEY)) {
      updateActivity();
    }

    let lastThrottle = 0;
    const handleUserActivity = () => {
      const now = Date.now();
      if (now - lastThrottle > 1500) {
        lastThrottle = now;
        updateActivity();
      }
    };

    const events = ['mousedown', 'mousemove', 'keydown', 'scroll', 'touchstart', 'click', 'wheel'];
    events.forEach((evt) => {
      window.addEventListener(evt, handleUserActivity, { passive: true });
    });

    const checkInactivity = () => {
      const stored = localStorage.getItem(ADMIN_LAST_ACTIVITY_KEY);
      const lastActive = stored ? parseInt(stored, 10) : Date.now();
      const elapsed = Date.now() - lastActive;

      if (elapsed >= INACTIVITY_TIMEOUT_MS) {
        setSessionExpired(true);
        logout();
        localStorage.removeItem(ADMIN_LAST_ACTIVITY_KEY);
        toast.error('Session expired due to 15 minutes of inactivity.');
      }
    };

    const intervalId = setInterval(checkInactivity, 3000);

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        checkInactivity();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('focus', checkInactivity);

    return () => {
      events.forEach((evt) => {
        window.removeEventListener(evt, handleUserActivity);
      });
      clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('focus', checkInactivity);
    };
  }, [isAuthenticated, isAdmin, sessionExpired, logout, toast]);

  useEffect(() => {
    if (!isLoading && !isAuthenticated && !sessionExpired) {
      router.push('/signin');
    } else if (!isLoading && isAuthenticated && !isAdmin) {
      router.push('/dashboard');
    }
  }, [isLoading, isAuthenticated, isAdmin, sessionExpired, router]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!profileOpen) return;
    const handler = () => setProfileOpen(false);
    document.addEventListener('click', handler);
    return () => document.removeEventListener('click', handler);
  }, [profileOpen]);

  useEffect(() => {
    if (!notificationsOpen) return;
    const handler = () => setNotificationsOpen(false);
    document.addEventListener('click', handler);
    return () => document.removeEventListener('click', handler);
  }, [notificationsOpen]);

  const toggleGroup = (title: string) => {
    setCollapsedGroups((prev) => ({ ...prev, [title]: !prev[title] }));
  };

  const isActive = (href: string) => {
    if (href === '/admin') return pathname === '/admin';
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleSignOut = () => {
    localStorage.removeItem(ADMIN_LAST_ACTIVITY_KEY);
    logout();
  };

  if (sessionExpired) {
    return (
      <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[9999] flex items-center justify-center p-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-md p-6 sm:p-8 text-center shadow-2xl animate-fade-in">
          <div className="w-16 h-16 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex items-center justify-center mx-auto mb-5 text-amber-500">
            <Clock size={30} />
          </div>
          <h3 className="text-xl font-black text-slate-900 dark:text-white mb-2">
            Session Expired
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 leading-relaxed">
            You have been logged out of the admin panel due to <strong className="text-slate-800 dark:text-slate-200">15 minutes of inactivity</strong>. Please sign in again to continue.
          </p>
          <button
            onClick={() => {
              router.push(`/signin?redirect=${encodeURIComponent(pathname)}&reason=inactivity`);
            }}
            className="w-full py-3.5 px-6 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-extrabold text-sm rounded-xl shadow-lg shadow-blue-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Sign In Again</span>
            <FaSignOutAlt className="rotate-180 text-xs" />
          </button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white dark:bg-slate-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm text-slate-500 dark:text-slate-400 font-medium">Loading admin panel...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !isAdmin) return null;

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className={`flex items-center border-b border-slate-200/60 dark:border-slate-800/60 ${sidebarOpen ? 'p-4 gap-2.5' : 'p-3 justify-center'}`}>
        <Link href="/" className="flex items-center gap-2.5 min-w-0 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-500 to-rose-500 p-0.5 flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:scale-105 transition-transform duration-300 flex-shrink-0">
            <div className="w-full h-full bg-white dark:bg-slate-950 rounded-[9px] flex items-center justify-center overflow-hidden">
              <img
                src={logo.src}
                alt="Terravo logo"
                className="w-full h-full object-cover rounded-lg"
              />
            </div>
          </div>
          {sidebarOpen && (
            <div className="min-w-0 flex flex-col">
              <span className="text-base font-black tracking-tight text-gray-900 dark:text-white flex items-center gap-1 leading-none">
                Terravo
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 inline-block animate-pulse" />
              </span>
              <span className="text-[8px] uppercase tracking-[0.2em] font-extrabold text-blue-500 dark:text-blue-400 leading-tight mt-0.5">
                Admin Panel
              </span>
            </div>
          )}
        </Link>
        {sidebarOpen && (
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="hidden lg:flex ml-auto w-7 h-7 items-center justify-center text-slate-400 dark:text-slate-500 hover:text-gray-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 rounded-lg transition-all"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        )}
      </div>
      {!sidebarOpen && (
        <div className="hidden lg:flex justify-center py-2 border-b border-slate-200/60 dark:border-slate-800/60">
          <button
            onClick={() => setSidebarOpen(true)}
            className="w-7 h-7 flex items-center justify-center text-slate-400 dark:text-slate-500 hover:text-gray-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 rounded-lg transition-all"
            title="Expand Sidebar"
          >
            <ChevronLeft className="w-4 h-4 rotate-180" />
          </button>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-3 px-3 space-y-1 custom-scrollbar">
        {navGroups.map((group, gi) => {
          const isCollapsed = !!collapsedGroups[group.title];
          return (
            <div key={gi} className={gi > 0 ? 'pt-3' : ''}>
              {group.title && sidebarOpen && (
                <button
                  onClick={() => toggleGroup(group.title)}
                  className="flex items-center justify-between w-full px-3 py-1.5 mb-1"
                >
                  <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                    {group.title}
                  </span>
                  {isCollapsed ? (
                    <FaChevronRight className="text-slate-300 dark:text-slate-600 text-[8px]" />
                  ) : (
                    <FaChevronDown className="text-slate-300 dark:text-slate-600 text-[8px]" />
                  )}
                </button>
              )}
              {group.title && !sidebarOpen && gi > 0 && (
                <div className="mx-3 mb-2 border-t border-slate-200/60 dark:border-slate-800/60" />
              )}
              {!isCollapsed && group.items.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    title={!sidebarOpen ? item.label : undefined}
                    className={`
                      group flex items-center gap-3 rounded-xl text-[13px] font-medium transition-all duration-200
                      ${sidebarOpen ? 'px-3 py-2.5' : 'px-0 py-2.5 justify-center'}
                      ${active
                        ? 'bg-blue-600/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 shadow-sm shadow-blue-500/5'
                        : 'text-slate-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white hover:bg-slate-100/60 dark:hover:bg-slate-800/60 border border-transparent'
                      }
                    `}
                  >
                    <Icon className={`flex-shrink-0 ${active ? 'text-blue-500 dark:text-blue-400' : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300'}`} size={18} />
                    {sidebarOpen && <span className="truncate">{item.label}</span>}
                    {sidebarOpen && active && (
                      <div className="ml-auto w-1.5 h-1.5 rounded-full bg-blue-500 dark:bg-blue-400" />
                    )}
                  </Link>
                );
              })}
            </div>
          );
        })}
      </nav>

      {/* User Footer */}
      <div className={`border-t border-slate-200/60 dark:border-slate-800/60 ${sidebarOpen ? 'p-4' : 'p-3'}`}>
        {sidebarOpen ? (
          <>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 bg-gradient-to-br from-slate-300 to-slate-400 dark:from-slate-700 dark:to-slate-800 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0 ring-2 ring-slate-200 dark:ring-slate-700">
                {user?.name?.charAt(0) || 'A'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{user?.name || 'Admin'}</p>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 truncate">{user?.email || 'admin@terravo.com'}</p>
              </div>
            </div>
            <button
              onClick={logout}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-[13px] font-medium text-slate-500 dark:text-slate-400 hover:text-rose-500 dark:hover:text-rose-400 hover:bg-rose-500/10 transition-all border border-transparent hover:border-rose-500/20"
            >
              <FaSignOutAlt size={13} />
              Sign Out
            </button>
          </>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <div className="w-9 h-9 bg-gradient-to-br from-slate-300 to-slate-400 dark:from-slate-700 dark:to-slate-800 rounded-full flex items-center justify-center text-white text-xs font-bold ring-2 ring-slate-200 dark:ring-slate-700">
              {user?.name?.charAt(0) || 'A'}
            </div>
            <button
              onClick={logout}
              title="Sign Out"
              className="w-9 h-9 flex items-center justify-center text-slate-400 dark:text-slate-500 hover:text-rose-500 dark:hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-all"
            >
              <FaSignOutAlt size={13} />
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 flex">
      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar — Desktop */}
      <aside
        className={`
          hidden lg:flex flex-col bg-slate-50 dark:bg-slate-900/80 backdrop-blur-xl border-r border-slate-200/60 dark:border-slate-800/60
          transition-all duration-300 ease-in-out flex-shrink-0
          ${sidebarOpen ? 'w-64' : 'w-[72px]'}
        `}
      >
        <SidebarContent />
      </aside>

      {/* Sidebar — Mobile Drawer */}
      <aside
        className={`
          fixed top-0 left-0 h-full w-72 bg-white dark:bg-slate-900 border-r border-slate-200/60 dark:border-slate-800/60 z-50
          transform transition-transform duration-300 ease-in-out lg:hidden
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        <SidebarContent />
      </aside>

      {/* Main Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Navbar */}
        <header className="flex-shrink-0 h-16 bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl border-b border-slate-200/60 dark:border-slate-800/60 flex items-center justify-between px-4 lg:px-6 gap-4 z-30">
          {/* Left: Mobile Toggle & Global Search */}
          <div className="flex items-center gap-3 flex-1 max-w-lg">
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden w-9 h-9 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all flex-shrink-0"
            >
              {mobileOpen ? <FaTimes size={16} /> : <FaBars size={16} />}
            </button>

            <div className="w-full relative hidden sm:block">
              <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 text-xs" />
              <input
                type="text"
                placeholder="Search anything (packages, bookings, customers)..."
                className="w-full bg-slate-100/60 dark:bg-slate-800/60 border border-slate-200/50 dark:border-slate-700/50 rounded-xl pl-9 pr-12 py-2 text-xs text-gray-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/20 transition-all"
              />
              <kbd className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-mono text-slate-400 dark:text-slate-500 bg-white dark:bg-slate-900 px-1.5 py-0.5 rounded border border-slate-200/50 dark:border-slate-700/50">
                ⌘K
              </kbd>
            </div>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2.5">
            {/* Theme Toggle */}
            <ThemeToggle />

            {/* View Live Website Link */}
            <Link
              href="/"
              target="_blank"
              className="hidden md:flex items-center gap-1.5 px-3 py-1.5 bg-slate-100/60 dark:bg-slate-800/60 hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200/50 dark:border-slate-700/50 hover:border-slate-300 dark:hover:border-slate-600 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white transition-all"
            >
              <span>Live Website</span>
              <span className="text-[10px] text-blue-500 dark:text-blue-400">↗</span>
            </Link>

            {/* Notifications Popover */}
            <div className="relative">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setNotificationsOpen(!notificationsOpen);
                  setProfileOpen(false);
                }}
                className="relative w-9 h-9 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all border border-transparent hover:border-slate-200/50 dark:hover:border-slate-700/50"
                title="Notifications"
              >
                <FaBell size={14} />
                <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full ring-2 ring-white dark:ring-slate-900 animate-pulse" />
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-3 z-50 animate-fade-in">
                  <div className="flex items-center justify-between px-2 pb-2 border-b border-slate-200 dark:border-slate-800 mb-2">
                    <span className="text-xs font-bold text-gray-900 dark:text-white">System Notifications</span>
                    <span className="text-[10px] font-bold text-blue-500 dark:text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-full">3 New</span>
                  </div>

                  <div className="space-y-1.5">
                    <Link
                      href="/admin/bookings"
                      onClick={() => setNotificationsOpen(false)}
                      className="block p-2 rounded-xl bg-slate-100/40 dark:bg-slate-800/40 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all text-xs"
                    >
                      <span className="font-bold text-gray-900 dark:text-white block">New Booking #TRV-10284</span>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400">Alex Morgan paid $1,250 for Bali Island</span>
                    </Link>
                    <Link
                      href="/admin/refunds"
                      onClick={() => setNotificationsOpen(false)}
                      className="block p-2 rounded-xl bg-slate-100/40 dark:bg-slate-800/40 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all text-xs"
                    >
                      <span className="font-bold text-amber-500 dark:text-amber-400 block">Refund Request #REF-501</span>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400">Claim for $890 requires approval</span>
                    </Link>
                  </div>

                  <div className="pt-2 mt-2 border-t border-slate-200 dark:border-slate-800 text-center">
                    <Link
                      href="/admin/notifications"
                      onClick={() => setNotificationsOpen(false)}
                      className="text-[11px] font-bold text-blue-500 dark:text-blue-400 hover:underline"
                    >
                      View All Notifications →
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setProfileOpen(!profileOpen);
                  setNotificationsOpen(false);
                }}
                className="flex items-center gap-2.5 pl-1.5 pr-3 py-1.5 rounded-xl hover:bg-slate-100/60 dark:hover:bg-slate-800/60 transition-all border border-transparent hover:border-slate-200/50 dark:hover:border-slate-700/50"
              >
                <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 via-indigo-500 to-rose-500 p-0.5 flex items-center justify-center shadow-md">
                  <div className="w-full h-full bg-white dark:bg-slate-950 rounded-[7px] flex items-center justify-center text-gray-900 dark:text-white text-xs font-bold">
                    {user?.name?.charAt(0) || 'A'}
                  </div>
                </div>
                <div className="hidden md:block text-left min-w-0">
                  <p className="text-xs font-bold text-gray-900 dark:text-white truncate leading-tight">{user?.name || 'Administrator'}</p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">Super Admin</p>
                </div>
                <FaChevronDown className="text-slate-400 dark:text-slate-500 text-[10px] hidden md:block" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-2 z-50 animate-fade-in">
                  <div className="px-3 py-2.5 border-b border-slate-200 dark:border-slate-800 mb-1">
                    <p className="text-xs font-bold text-gray-900 dark:text-white truncate">{user?.name || 'Administrator'}</p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{user?.email || 'admin@terravo.com'}</p>
                    <span className="inline-block text-[9px] font-black uppercase tracking-wider text-blue-500 dark:text-blue-400 bg-blue-500/10 px-1.5 py-0.5 rounded mt-1">
                      Full Admin Privileges
                    </span>
                  </div>

                  <div className="space-y-0.5">
                    <Link
                      href="/admin/profile"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all"
                    >
                      <FaUserCircle size={14} className="text-blue-500 dark:text-blue-400" />
                      <span>My Profile & Account</span>
                    </Link>

                    <Link
                      href="/admin/settings"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all"
                    >
                      <Settings size={14} className="text-slate-500 dark:text-slate-400" />
                      <span>General Settings</span>
                    </Link>

                    <Link
                      href="/admin/payment-settings"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all"
                    >
                      <Wallet size={14} className="text-emerald-500 dark:text-emerald-400" />
                      <span>Payment Gateway</span>
                    </Link>

                    <Link
                      href="/"
                      target="_blank"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all"
                    >
                      <Globe size={14} className="text-indigo-500 dark:text-indigo-400" />
                      <span>View Live Website</span>
                    </Link>
                  </div>

                  <div className="border-t border-slate-200 dark:border-slate-800 my-1 pt-1">
                    <button
                      onClick={handleSignOut}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-rose-500 dark:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-all"
                    >
                      <FaSignOutAlt size={13} />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto bg-slate-50 dark:bg-transparent">
          <div className="p-4 lg:p-8">{children}</div>
        </main>
      </div>
    </div>
  );
}
