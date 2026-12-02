'use client';

import React from 'react';
import Link from 'next/link';
import { Layers, Truck, ShieldAlert, CheckCircle, Clock } from 'lucide-react';

export default function VendorOverviewPage() {
  return (
    <div className="space-y-6">
      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-3xl p-5 border border-stone-200/90 shadow-card">
          <span className="text-xs text-stone-500 font-medium block mb-1">Total Stocked Units</span>
          <div className="text-2xl font-extrabold text-stone-900">48 Units</div>
          <p className="text-[11px] text-teal-700 font-semibold mt-1">Across 3 City Warehouses</p>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-stone-200/90 shadow-card">
          <span className="text-xs text-stone-500 font-medium block mb-1">Rented / On-Lease</span>
          <div className="text-2xl font-extrabold text-emerald-700">32 Units</div>
          <p className="text-[11px] text-emerald-800 font-semibold mt-1">66.7% Utilization Rate</p>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-stone-200/90 shadow-card">
          <span className="text-xs text-stone-500 font-medium block mb-1">Available for Rent</span>
          <div className="text-2xl font-extrabold text-teal-900">14 Units</div>
          <p className="text-[11px] text-stone-500 mt-1">Ready for 24-hr dispatch</p>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-stone-200/90 shadow-card">
          <span className="text-xs text-stone-500 font-medium block mb-1">In Maintenance</span>
          <div className="text-2xl font-extrabold text-amber-600">2 Units</div>
          <p className="text-[11px] text-stone-500 mt-1">Being sanitized / tuned</p>
        </div>
      </div>

      {/* Quick Action Dispatch Banner */}
      <div className="bg-white rounded-3xl p-6 border border-stone-200/90 shadow-card space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-stone-100">
          <h3 className="font-extrabold text-base text-stone-900 flex items-center gap-2">
            <Truck className="w-5 h-5 text-teal-700" />
            Upcoming Logistics Dispatch
          </h3>
          <Link
            href="/vendor/tasks"
            className="text-xs font-bold text-teal-700 hover:underline"
          >
            View All Tasks →
          </Link>
        </div>

        <div className="space-y-3">
          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div>
              <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 font-bold border border-emerald-200 text-[10px]">
                DELIVERY
              </span>
              <h4 className="font-bold text-stone-900 mt-1">
                Solid Sheesham Wood Queen Bed with Storage (SN-QUEEN-WO-BLR-101)
              </h4>
              <p className="text-stone-500">To Aarav Sharma • Bellandur, Bengaluru</p>
            </div>
            <div className="text-right">
              <span className="font-bold text-teal-900 block">Tomorrow, 10:00 AM - 01:00 PM</span>
              <span className="text-[11px] text-stone-400">Assigned to Dispatch Van 2</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
