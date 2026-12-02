'use client';

import React from 'react';
import Link from 'next/link';
import { Package, Wrench, ShieldCheck, ArrowRight, Clock, AlertCircle } from 'lucide-react';

export default function DashboardOverviewPage() {
  return (
    <div className="space-y-6">
      {/* Metric Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-3xl p-5 border border-stone-200/90 shadow-card">
          <div className="flex items-center justify-between text-stone-500 text-xs font-medium mb-2">
            <span>Active Items Rented</span>
            <Package className="w-4 h-4 text-teal-700" />
          </div>
          <div className="text-2xl font-extrabold text-stone-900">2 Units</div>
          <p className="text-[11px] text-emerald-700 font-semibold mt-1">1 Bed • 1 Refrigerator</p>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-stone-200/90 shadow-card">
          <div className="flex items-center justify-between text-stone-500 text-xs font-medium mb-2">
            <span>Total Monthly Rent</span>
            <span className="text-xs font-bold text-stone-400">INR</span>
          </div>
          <div className="text-2xl font-extrabold text-teal-900">₹1,898</div>
          <p className="text-[11px] text-stone-500 mt-1">Next auto-debit: 15th of next month</p>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-stone-200/90 shadow-card">
          <div className="flex items-center justify-between text-stone-500 text-xs font-medium mb-2">
            <span>Refundable Deposit Held</span>
            <ShieldCheck className="w-4 h-4 text-teal-700" />
          </div>
          <div className="text-2xl font-extrabold text-stone-900">₹3,500</div>
          <p className="text-[11px] text-stone-500 mt-1">100% refundable upon rental close</p>
        </div>
      </div>

      {/* Immediate Attention Alert */}
      <div className="bg-amber-50 rounded-2xl p-4 border border-amber-200 flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
        <div className="flex-1 text-xs">
          <p className="font-bold text-amber-900">Upcoming Tenure Completion in 30 Days</p>
          <p className="text-amber-800 mt-0.5">
            Your <b>Double Door 260L Smart Refrigerator</b> rental is approaching its 6-month term on 22nd Dec. You can extend your term seamlessly for extra savings or schedule a free doorstep pickup.
          </p>
          <div className="mt-2.5 flex items-center gap-3">
            <Link
              href="/dashboard/rentals"
              className="bg-amber-600 hover:bg-amber-700 text-white font-bold px-3 py-1.5 rounded-lg transition-colors inline-block text-[11px]"
            >
              Extend or Return
            </Link>
          </div>
        </div>
      </div>

      {/* Active Items Quick Cards */}
      <div className="bg-white rounded-3xl p-6 border border-stone-200/90 shadow-card space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-stone-100">
          <h3 className="font-extrabold text-base text-stone-900">Current Rentals</h3>
          <Link
            href="/dashboard/rentals"
            className="text-xs font-bold text-teal-700 hover:underline flex items-center gap-1"
          >
            Manage All
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-stone-50 border border-stone-200">
            <div className="flex items-center gap-3">
              <img
                src="https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=400&q=80"
                alt="Queen Bed"
                className="w-14 h-14 rounded-xl object-cover"
              />
              <div>
                <h4 className="font-bold text-xs text-stone-900">
                  Solid Sheesham Wood Queen Bed with Storage
                </h4>
                <p className="text-[11px] text-stone-500">
                  ₹849/mo • 12 Months Tenure • 305 Days Remaining
                </p>
                <span className="inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Active
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href="/dashboard/maintenance"
                className="bg-white hover:bg-stone-100 border border-stone-300 text-stone-700 text-xs font-bold px-3 py-2 rounded-xl transition-colors"
              >
                Raise Issue
              </Link>
              <Link
                href="/dashboard/rentals"
                className="bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold px-3 py-2 rounded-xl transition-colors"
              >
                Manage
              </Link>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-stone-50 border border-stone-200">
            <div className="flex items-center gap-3">
              <img
                src="https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?auto=format&fit=crop&w=400&q=80"
                alt="Fridge"
                className="w-14 h-14 rounded-xl object-cover"
              />
              <div>
                <h4 className="font-bold text-xs text-stone-900">
                  Double Door Frost Free 260L 3-Star Smart Fridge
                </h4>
                <p className="text-[11px] text-stone-500">
                  ₹1,049/mo • 6 Months Tenure • 30 Days Remaining
                </p>
                <span className="inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
                  Renewal Soon
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href="/dashboard/maintenance"
                className="bg-white hover:bg-stone-100 border border-stone-300 text-stone-700 text-xs font-bold px-3 py-2 rounded-xl transition-colors"
              >
                Raise Issue
              </Link>
              <Link
                href="/dashboard/rentals"
                className="bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold px-3 py-2 rounded-xl transition-colors"
              >
                Manage
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
