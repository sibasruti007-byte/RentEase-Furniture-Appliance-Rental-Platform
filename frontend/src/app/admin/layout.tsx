'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BarChart3,
  Users,
  ShieldAlert,
  MapPin,
  Download,
  Shield,
  Layers,
} from 'lucide-react';

const ADMIN_LINKS = [
  { href: '/admin', label: 'KPI Analytics & Revenue', icon: BarChart3 },
  { href: '/admin/users', label: 'Users & Permissions', icon: Users },
  { href: '/admin/disputes', label: 'Disputes & Deposit Claims', icon: ShieldAlert },
  { href: '/admin/service-areas', label: 'Cities & Service Areas', icon: MapPin },
  { href: '/admin/reports', label: 'CSV Data Exports', icon: Download },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-purple-950 via-stone-900 to-teal-950 rounded-3xl p-6 sm:p-8 text-white mb-8 shadow-elevated flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-900/80 text-purple-200 text-xs font-bold mb-2">
            <Shield className="w-3.5 h-3.5" />
            Executive Administration & Control Plane
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            RentEase Master Admin Portal
          </h1>
          <p className="text-xs text-stone-300 mt-1">
            Real-time platform KPIs, dispute arbitration, multi-city logistics monitoring, and compliance exports.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/admin/reports"
            className="bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all shadow-sm flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" />
            Export CSV Reports
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Admin Nav Sidebar */}
        <div className="md:col-span-3">
          <div className="bg-white rounded-3xl p-4 border border-stone-200/90 shadow-card space-y-1">
            {ADMIN_LINKS.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all ${
                    isActive
                      ? 'bg-purple-900 text-white shadow-sm'
                      : 'text-stone-600 hover:bg-stone-50 hover:text-stone-900'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-purple-700'}`} />
                  {link.label}
                </Link>
              );
            })}
          </div>
        </div>

        {/* Content Area */}
        <div className="md:col-span-9">{children}</div>
      </div>
    </div>
  );
}
