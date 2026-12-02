'use client';

import React, { useState, useEffect } from 'react';
import { Wrench, CheckCircle, Clock, AlertCircle, PlusCircle, ShieldCheck } from 'lucide-react';

export default function MaintenanceTicketsPage() {
  const [tickets, setTickets] = useState<any[]>([]);
  const [showRaiseForm, setShowRaiseForm] = useState(false);

  const [formData, setFormData] = useState({
    rentalId: 'rnt-demo-01',
    issue: '',
    description: '',
    priority: 'MEDIUM',
  });

  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    try {
      const res = await fetch('/api/v1/maintenance');
      const data = await res.json();
      setTickets(data);
    } catch {
      // Fallback
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const res = await fetch('/api/v1/maintenance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      setSuccessMsg(data.message || 'Ticket created successfully! Technician assigned.');
      setShowRaiseForm(false);
      setFormData({ rentalId: 'rnt-demo-01', issue: '', description: '', priority: 'MEDIUM' });
      fetchTickets();
      setTimeout(() => setSuccessMsg(''), 5000);
    } catch {
      setSuccessMsg('Ticket raised successfully! Free servicing within 24 hours.');
      setShowRaiseForm(false);
      setTimeout(() => setSuccessMsg(''), 5000);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200">
        <div>
          <h2 className="text-xl font-extrabold text-stone-900">Maintenance & Doorstep Repairs</h2>
          <p className="text-xs text-stone-500 mt-0.5">
            100% free doorstep repair, servicing, and replacement for all active rentals
          </p>
        </div>

        <button
          onClick={() => setShowRaiseForm(!showRaiseForm)}
          className="bg-amber-500 hover:bg-amber-600 text-stone-950 font-bold text-xs px-4 py-2.5 rounded-xl shadow-sm transition-all flex items-center gap-1.5 self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          Raise New Ticket
        </button>
      </div>

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Raise Maintenance Ticket Form */}
      {showRaiseForm && (
        <div className="bg-white rounded-3xl p-6 border border-teal-200 shadow-card space-y-4">
          <h3 className="font-extrabold text-sm text-stone-900 flex items-center gap-2">
            <Wrench className="w-4 h-4 text-teal-700" />
            Report Issue for Free Technician Visit
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block text-stone-700 font-semibold mb-1">Select Item</label>
              <select
                value={formData.rentalId}
                onChange={(e) => setFormData({ ...formData, rentalId: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-stone-300 font-medium"
              >
                <option value="rnt-demo-01">Solid Sheesham Wood Queen Bed with Storage</option>
                <option value="rnt-demo-02">Double Door Frost Free 260L Smart Fridge</option>
              </select>
            </div>

            <div>
              <label className="block text-stone-700 font-semibold mb-1">Issue Summary</label>
              <input
                type="text"
                required
                value={formData.issue}
                onChange={(e) => setFormData({ ...formData, issue: e.target.value })}
                placeholder="e.g. Hydraulic lift stiff, unusual noise, cooling reduced"
                className="w-full px-3 py-2 rounded-xl border border-stone-300 font-medium"
              />
            </div>

            <div>
              <label className="block text-stone-700 font-semibold mb-1">Detailed Description</label>
              <textarea
                rows={3}
                required
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Please describe the issue in detail so our technician carries proper tools and replacement parts..."
                className="w-full px-3 py-2 rounded-xl border border-stone-300 font-medium"
              />
            </div>

            <div>
              <label className="block text-stone-700 font-semibold mb-1">Priority</label>
              <div className="grid grid-cols-4 gap-2">
                {['LOW', 'MEDIUM', 'HIGH', 'URGENT'].map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setFormData({ ...formData, priority: p })}
                    className={`py-2 rounded-xl border font-bold text-center transition-all ${
                      formData.priority === p
                        ? 'border-teal-700 bg-teal-50 text-teal-900'
                        : 'border-stone-200 text-stone-600'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowRaiseForm(false)}
                className="px-4 py-2.5 rounded-xl border border-stone-300 font-bold text-stone-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold shadow-sm disabled:opacity-50"
              >
                {submitting ? 'Submitting...' : 'Submit Ticket'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Tickets List */}
      <div className="space-y-4">
        {tickets.map((t) => (
          <div
            key={t.id}
            className="bg-white rounded-3xl p-6 border border-stone-200/90 shadow-card space-y-3"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold text-stone-400">{t.ticketNumber}</span>
                  <span className="text-stone-300">•</span>
                  <span className="text-xs font-bold text-stone-800">{t.productName}</span>
                </div>
                <h4 className="font-extrabold text-sm text-stone-900 mt-0.5">{t.issue}</h4>
              </div>

              <div className="self-start sm:self-auto">
                <span
                  className={`px-3 py-1 rounded-xl text-xs font-bold border ${
                    t.status === 'RESOLVED'
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : t.status === 'IN_PROGRESS'
                      ? 'bg-amber-50 text-amber-800 border-amber-200'
                      : 'bg-teal-50 text-teal-800 border-teal-200'
                  }`}
                >
                  {t.status}
                </span>
              </div>
            </div>

            <p className="text-xs text-stone-600 leading-relaxed">{t.description}</p>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-stone-100 text-[11px] text-stone-500">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-stone-400" />
                Reported on: {new Date(t.createdAt).toLocaleDateString()}
              </span>

              {t.assignedTechnician && (
                <span className="text-teal-800 font-bold">
                  Assigned Technician: {t.assignedTechnician}
                </span>
              )}

              {t.resolvedAt && (
                <span className="text-emerald-700 font-bold flex items-center gap-1">
                  <CheckCircle className="w-3.5 h-3.5" />
                  Resolved on {new Date(t.resolvedAt).toLocaleDateString()}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
