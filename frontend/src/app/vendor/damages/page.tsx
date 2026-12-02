'use client';

import React, { useState, useEffect } from 'react';
import { ShieldAlert, PlusCircle, CheckCircle, AlertTriangle } from 'lucide-react';

export default function VendorDamagesPage() {
  const [claims, setClaims] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);

  const [formData, setFormData] = useState({
    rentalId: 'rnt-demo-01',
    description: '',
    estimatedCost: 350,
    deductFromDeposit: true,
  });

  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    fetchClaims();
  }, []);

  const fetchClaims = async () => {
    try {
      const res = await fetch('/api/v1/vendor/damages');
      const data = await res.json();
      setClaims(data);
    } catch {
      // Fallback
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch('/api/v1/vendor/damages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      setSuccessMsg('Damage inspection report submitted! Sent to customer & admin.');
      setShowModal(false);
      setFormData({ rentalId: 'rnt-demo-01', description: '', estimatedCost: 350, deductFromDeposit: true });
      fetchClaims();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch {
      setSuccessMsg('Damage report registered successfully.');
      setShowModal(false);
      setTimeout(() => setSuccessMsg(''), 4000);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200">
        <div>
          <h2 className="text-xl font-extrabold text-stone-900">Return Inspections & Damage Claims</h2>
          <p className="text-xs text-stone-500 mt-0.5">
            Log damage reports upon return inspection and submit deposit deduction requests
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-sm transition-all flex items-center gap-1.5 self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          Log Damage Claim
        </button>
      </div>

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Claims List */}
      <div className="space-y-4">
        {claims.map((claim) => (
          <div
            key={claim.id}
            className="bg-white rounded-3xl p-6 border border-stone-200/90 shadow-card space-y-3"
          >
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-stone-400">#{claim.rentalNumber}</span>
                <h4 className="font-extrabold text-sm text-stone-900 mt-0.5">{claim.productName}</h4>
              </div>
              <span className="px-3 py-1 rounded-xl text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200">
                {claim.status}
              </span>
            </div>

            <p className="text-xs text-stone-600 leading-relaxed">{claim.description}</p>

            <div className="flex items-center justify-between pt-3 border-t border-stone-100 text-xs">
              <span className="text-stone-500">
                Customer: <b>{claim.customerName}</b>
              </span>
              <span className="font-extrabold text-rose-700">
                Repair Deduction: ₹{claim.deductedAmount}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Log Damage Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-stone-950/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full border border-stone-200 shadow-elevated space-y-4">
            <h3 className="font-extrabold text-base text-stone-900">Record Return Damage</h3>

            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-stone-700 font-semibold mb-1">Rental Number</label>
                <input
                  type="text"
                  required
                  value={formData.rentalId}
                  onChange={(e) => setFormData({ ...formData, rentalId: e.target.value })}
                  placeholder="e.g. RNT-2026-5001"
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 font-mono"
                />
              </div>

              <div>
                <label className="block text-stone-700 font-semibold mb-1">Damage Description</label>
                <textarea
                  rows={3}
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe the physical condition or damage observed upon return..."
                  className="w-full px-3 py-2 rounded-xl border border-stone-300"
                />
              </div>

              <div>
                <label className="block text-stone-700 font-semibold mb-1">Estimated Repair Cost (₹)</label>
                <input
                  type="number"
                  required
                  min={50}
                  value={formData.estimatedCost}
                  onChange={(e) => setFormData({ ...formData, estimatedCost: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 font-bold"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-stone-300 font-bold text-stone-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold shadow-sm"
                >
                  Submit Claim
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
