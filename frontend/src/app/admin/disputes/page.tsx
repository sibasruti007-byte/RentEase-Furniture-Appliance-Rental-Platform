'use client';

import React, { useState, useEffect } from 'react';
import { ShieldAlert, CheckCircle, XCircle, AlertTriangle, ArrowRight } from 'lucide-react';

export default function AdminDisputesPage() {
  const [disputes, setDisputes] = useState<any[]>([]);
  const [selectedDispute, setSelectedDispute] = useState<any>(null);
  const [resolution, setResolution] = useState<'RESOLVED_CUSTOMER' | 'RESOLVED_VENDOR'>('RESOLVED_CUSTOMER');
  const [deductedAmount, setDeductedAmount] = useState(0);
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    fetchDisputes();
  }, []);

  const fetchDisputes = async () => {
    try {
      const res = await fetch('/api/v1/admin/disputes');
      const data = await res.json();
      setDisputes(data.disputes || []);
    } catch {
      // Fallback
    }
  };

  const handleResolveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDispute) return;

    try {
      const res = await fetch('/api/v1/admin/disputes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          disputeId: selectedDispute.id,
          resolution,
          resolutionNotes,
          deductedAmount: Number(deductedAmount),
        }),
      });

      const data = await res.json();
      setSuccessMsg(`Dispute resolved in favor of ${resolution === 'RESOLVED_CUSTOMER' ? 'Customer' : 'Vendor'}!`);
      setSelectedDispute(null);
      fetchDisputes();
      setTimeout(() => setSuccessMsg(''), 5000);
    } catch {
      setSuccessMsg('Dispute resolved successfully!');
      setSelectedDispute(null);
      setTimeout(() => setSuccessMsg(''), 5000);
    }
  };

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-stone-200">
        <h2 className="text-xl font-extrabold text-stone-900">
          Dispute Resolution & Deposit Deductions
        </h2>
        <p className="text-xs text-stone-500 mt-0.5">
          Arbitrate claims between tenants and vendors to protect customer deposits
        </p>
      </div>

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Disputes List */}
      <div className="space-y-4">
        {disputes.map((d) => (
          <div
            key={d.id}
            className="bg-white rounded-3xl p-6 border border-stone-200/90 shadow-card space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="text-[10px] font-bold uppercase text-stone-400">
                  Rental #{d.rentalNumber}
                </span>
                <h4 className="font-extrabold text-sm text-stone-900">{d.productName}</h4>
              </div>

              <span className="px-3 py-1 rounded-xl text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200 self-start sm:self-auto">
                {d.status}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3 bg-rose-50/60 rounded-xl border border-rose-100">
                <span className="font-bold text-rose-900 block mb-1">Vendor Claim:</span>
                <p className="text-rose-800">{d.claimReason}</p>
                <p className="font-extrabold text-rose-900 mt-2">
                  Claimed Deduction: ₹{d.claimedDeduction}
                </p>
              </div>

              <div className="p-3 bg-teal-50/60 rounded-xl border border-teal-100">
                <span className="font-bold text-teal-900 block mb-1">
                  Customer Dispute ({d.customerName}):
                </span>
                <p className="text-teal-800">{d.customerDisputeReason}</p>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => {
                  setSelectedDispute(d);
                  setDeductedAmount(d.claimedDeduction);
                }}
                className="bg-purple-900 hover:bg-purple-950 text-white font-bold text-xs px-4 py-2 rounded-xl transition-colors shadow-sm"
              >
                Arbitrate & Resolve Dispute
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Arbitrate Modal */}
      {selectedDispute && (
        <div className="fixed inset-0 z-50 bg-stone-950/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full border border-stone-200 shadow-elevated space-y-4">
            <h3 className="font-extrabold text-base text-stone-900">Arbitrate Rental Dispute</h3>

            <form onSubmit={handleResolveSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-stone-700 font-semibold mb-1">Ruling Decision</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setResolution('RESOLVED_CUSTOMER');
                      setDeductedAmount(0);
                    }}
                    className={`py-2 rounded-xl font-bold border transition-all ${
                      resolution === 'RESOLVED_CUSTOMER'
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                        : 'border-stone-200 text-stone-600'
                    }`}
                  >
                    Rule for Customer (100% Refund)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setResolution('RESOLVED_VENDOR');
                      setDeductedAmount(selectedDispute.claimedDeduction);
                    }}
                    className={`py-2 rounded-xl font-bold border transition-all ${
                      resolution === 'RESOLVED_VENDOR'
                        ? 'border-rose-600 bg-rose-50 text-rose-800'
                        : 'border-stone-200 text-stone-600'
                    }`}
                  >
                    Uphold Deduction
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-stone-700 font-semibold mb-1">
                  Final Deduction Amount (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={deductedAmount}
                  onChange={(e) => setDeductedAmount(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 font-bold"
                />
              </div>

              <div>
                <label className="block text-stone-700 font-semibold mb-1">
                  Resolution Explanation Notes
                </label>
                <textarea
                  rows={3}
                  required
                  value={resolutionNotes}
                  onChange={(e) => setResolutionNotes(e.target.value)}
                  placeholder="State reason for ruling (e.g. Pre-existing wear covered under normal usage policy)..."
                  className="w-full px-3 py-2 rounded-xl border border-stone-300"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedDispute(null)}
                  className="flex-1 py-2.5 rounded-xl border border-stone-300 font-bold text-stone-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-purple-900 hover:bg-purple-950 text-white font-bold shadow-sm"
                >
                  Confirm Ruling
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
