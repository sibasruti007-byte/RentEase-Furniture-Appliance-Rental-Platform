'use client';

import React from 'react';
import { Download, FileSpreadsheet, Package, Layers, ShoppingBag } from 'lucide-react';

export default function AdminReportsPage() {
  const downloadReport = (type: 'rentals' | 'inventory' | 'orders') => {
    window.location.href = `/api/v1/admin/export?type=${type}`;
  };

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-stone-200">
        <h2 className="text-xl font-extrabold text-stone-900">Platform CSV Reports & Exports</h2>
        <p className="text-xs text-stone-500 mt-0.5">
          One-click downloads of operational datasets for accounting, auditing, and logistics review
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {/* Report 1: Rentals */}
        <div className="bg-white rounded-3xl p-6 border border-stone-200/90 shadow-card flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center">
              <Package className="w-6 h-6" />
            </div>
            <h3 className="font-extrabold text-base text-stone-900">Active & Closed Rentals</h3>
            <p className="text-xs text-stone-500 leading-relaxed">
              Export all customer leases, rental numbers, monthly rent, security deposits, start and end dates.
            </p>
          </div>

          <button
            onClick={() => downloadReport('rentals')}
            className="w-full bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs py-2.5 rounded-xl transition-colors flex items-center justify-center gap-1.5 shadow-sm"
          >
            <Download className="w-4 h-4" />
            Download Rentals CSV
          </button>
        </div>

        {/* Report 2: Inventory */}
        <div className="bg-white rounded-3xl p-6 border border-stone-200/90 shadow-card flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center">
              <Layers className="w-6 h-6" />
            </div>
            <h3 className="font-extrabold text-base text-stone-900">Physical Inventory Units</h3>
            <p className="text-xs text-stone-500 leading-relaxed">
              Complete serial number registry, warehouse location notes, condition states, and city assignments.
            </p>
          </div>

          <button
            onClick={() => downloadReport('inventory')}
            className="w-full bg-amber-500 hover:bg-amber-600 text-stone-950 font-bold text-xs py-2.5 rounded-xl transition-colors flex items-center justify-center gap-1.5 shadow-sm"
          >
            <Download className="w-4 h-4" />
            Download Inventory CSV
          </button>
        </div>

        {/* Report 3: Orders */}
        <div className="bg-white rounded-3xl p-6 border border-stone-200/90 shadow-card flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-700 flex items-center justify-center">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <h3 className="font-extrabold text-base text-stone-900">Customer Orders & Payments</h3>
            <p className="text-xs text-stone-500 leading-relaxed">
              Order values, transaction refs, payment provider confirmation IDs, and creation timestamps.
            </p>
          </div>

          <button
            onClick={() => downloadReport('orders')}
            className="w-full bg-purple-900 hover:bg-purple-950 text-white font-bold text-xs py-2.5 rounded-xl transition-colors flex items-center justify-center gap-1.5 shadow-sm"
          >
            <Download className="w-4 h-4" />
            Download Orders CSV
          </button>
        </div>
      </div>
    </div>
  );
}
