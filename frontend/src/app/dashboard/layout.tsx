'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession } from 'next-auth/react';
import {
  Package,
  Wrench,
  Clock,
  User,
  LayoutDashboard,
  ShieldCheck,
  ChevronRight,
} from 'lucide-react';

const DASHBOARD_LINKS = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/dashboard/rentals', label: 'Active Rentals', icon: Package },
  { href: '/dashboard/maintenance', label: 'Maintenance & Tickets', icon: Wrench },
  { href: '/dashboard/history', label: 'Rental History', icon: Clock },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { data: session } = useSession();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Top Welcome Card */}
      <div className="bg-gradient-to-r from-teal-900 to-brand-800 rounded-3xl p-6 sm:p-8 text-white mb-8 shadow-elevated flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-800/80 text-amber-300 text-xs font-bold mb-2">
            <ShieldCheck className="w-3.5 h-3.5" />
            Verified RentEase Resident
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Hello, {session?.user?.name || 'Aarav Sharma'} 👋
          </h1>
          <p className="text-xs text-teal-100 mt-1">
            Manage your active items, schedule zero-cost maintenance, or extend your rental term.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Link
            href="/catalog"
            className="bg-amber-500 hover:bg-amber-600 text-stone-950 font-bold text-xs px-4 py-2.5 rounded-xl transition-all shadow-sm flex items-center gap-1.5"
          >
            Add More Items
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Sidebar Nav */}
        <div className="md:col-span-3 space-y-2">
          <div className="bg-white rounded-3xl p-4 border border-stone-200/90 shadow-card space-y-1">
            {DASHBOARD_LINKS.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all ${
                    isActive
                      ? 'bg-teal-700 text-white shadow-sm'
                      : 'text-stone-600 hover:bg-stone-50 hover:text-stone-900'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-teal-700'}`} />
                  {link.label}
                </Link>
              );
            })}
          </div>

          {/* Quick Support Box */}
          <div className="bg-amber-50 rounded-2xl p-4 border border-amber-200 text-xs space-y-2 text-amber-950">
            <h4 className="font-bold flex items-center gap-1.5">
              <Wrench className="w-4 h-4 text-amber-600" />
              Need Free Repair?
            </h4>
            <p className="text-[11px] text-amber-800 leading-relaxed">
              All active rentals come with 100% free doorstep maintenance. Report an issue in 60 seconds.
            </p>
            <Link
              href="/dashboard/maintenance"
              className="inline-block text-[11px] font-bold text-teal-800 hover:underline"
            >
              Raise Maintenance Ticket →
            </Link>
          </div>
        </div>

        {/* Dashboard Content Area */}
        <div className="md:col-span-9">{children}</div>
      </div>
    </div>
  );
}
