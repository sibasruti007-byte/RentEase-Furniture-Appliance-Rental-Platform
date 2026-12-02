'use client';

import React from 'react';
import Link from 'next/link';
import { Clock, CheckCircle, ShieldCheck, FileText, ArrowRight } from 'lucide-react';

export default function RentalHistoryPage() {
  const historyRentals = [
    {
      id: 'rnt-past-01',
      rentalNumber: 'RNT-2025-4001',
      productName: 'Nordic 3-Seater Fabric Sofa in Ocean Blue',
      image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=400&q=80',
      tenureMonths: 12,
      monthlyRent: 949,
      depositAmount: 1800,
      startDate: '2025-01-10',
      endDate: '2026-01-10',
      status: 'CLOSED',
      depositStatus: 'REFUNDED',
      refundRef: 'ref_rzp_mock_refund_8901',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-stone-200">
        <h2 className="text-xl font-extrabold text-stone-900">Rental History & Closed Leases</h2>
        <p className="text-xs text-stone-500 mt-0.5">
          View your past fulfilled rentals, deposit refund statuses, and historical invoices
        </p>
      </div>

      <div className="space-y-4">
        {historyRentals.map((r) => (
          <div
            key={r.id}
            className="bg-white rounded-3xl p-6 border border-stone-200/90 shadow-card space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <img
                  src={r.image}
                  alt={r.productName}
                  className="w-16 h-16 rounded-2xl object-cover bg-stone-100 flex-shrink-0"
                />
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                    Rental #{r.rentalNumber}
                  </span>
                  <h3 className="font-bold text-sm text-stone-900">{r.productName}</h3>
                  <p className="text-xs text-stone-500 mt-0.5">
                    {r.startDate} to {r.endDate} ({r.tenureMonths} Months Completed)
                  </p>
                </div>
              </div>

              <div className="self-start sm:self-auto text-right">
                <span className="px-3 py-1 rounded-xl text-xs font-bold bg-stone-100 text-stone-700 border border-stone-200">
                  {r.status}
                </span>
                <p className="text-[11px] text-emerald-700 font-bold mt-1 flex items-center gap-1 justify-end">
                  <CheckCircle className="w-3 h-3" />
                  Deposit ₹{r.depositAmount} {r.depositStatus}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-stone-100 text-xs">
              <span className="text-stone-500">
                Refund Ref ID: <span className="font-mono text-stone-700">{r.refundRef}</span>
              </span>

              <button
                onClick={() => alert(`Downloading archived tax invoice for ${r.rentalNumber}`)}
                className="text-xs font-bold text-teal-800 hover:underline flex items-center gap-1"
              >
                <FileText className="w-3.5 h-3.5" />
                Download Tax Invoice
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
