'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Layers, Truck, ShieldAlert, Store, LayoutDashboard } from 'lucide-react';

const VENDOR_LINKS = [
  { href: '/vendor', label: 'Console Overview', icon: LayoutDashboard },
  { href: '/vendor/inventory', label: 'Inventory Units & Serials', icon: Layers },
  { href: '/vendor/tasks', label: 'Delivery & Pickups', icon: Truck },
  { href: '/vendor/damages', label: 'Damage Claims & Inspections', icon: ShieldAlert },
];

export default function VendorLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Vendor Top Banner */}
      <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-stone-900 rounded-3xl p-6 sm:p-8 text-white mb-8 shadow-elevated flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-800/80 text-emerald-200 text-xs font-bold mb-2">
            <Store className="w-3.5 h-3.5" />
            Verified Vendor Partner: Urban Living Solutions
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Vendor Operations Console
          </h1>
          <p className="text-xs text-emerald-100 mt-1">
            Dispatch inventory, manage physical serial numbers, track logistics, and log return condition.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/vendor/inventory"
            className="bg-amber-500 hover:bg-amber-600 text-stone-950 font-bold text-xs px-4 py-2.5 rounded-xl transition-all shadow-sm"
          >
            + Add Inventory Unit
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Vendor Sidebar */}
        <div className="md:col-span-3">
          <div className="bg-white rounded-3xl p-4 border border-stone-200/90 shadow-card space-y-1">
            {VENDOR_LINKS.map((link) => {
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
        </div>

        {/* Vendor Main Area */}
        <div className="md:col-span-9">{children}</div>
      </div>
    </div>
  );
}
