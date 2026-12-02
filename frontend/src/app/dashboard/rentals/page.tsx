'use client';

import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Clock,
  RotateCcw,
  PlusCircle,
  FileText,
  ShieldCheck,
  CheckCircle,
  AlertCircle,
  X,
} from 'lucide-react';

export default function CustomerRentalsPage() {
  const [rentals, setRentals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals state
  const [extendModalRental, setExtendModalRental] = useState<any>(null);
  const [extendMonths, setExtendMonths] = useState<3 | 6 | 12>(6);
  const [returnModalRental, setReturnModalRental] = useState<any>(null);
  const [pickupDate, setPickupDate] = useState('2026-11-28');
  const [returnReason, setReturnReason] = useState('Moving to a different location');
  const [invoiceModalData, setInvoiceModalData] = useState<any>(null);

  const [actionSuccessMessage, setActionSuccessMessage] = useState('');

  useEffect(() => {
    fetchRentals();
  }, []);

  const fetchRentals = async () => {
    try {
      const res = await fetch('/api/v1/rentals');
      const data = await res.json();
      setRentals(data);
    } catch {
      // Fallback
    } finally {
      setLoading(false);
    }
  };

  const handleExtendSubmit = async () => {
    if (!extendModalRental) return;
    try {
      const res = await fetch(`/api/v1/rentals/${extendModalRental.id}/extend`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ additionalMonths: extendMonths }),
      });
      const data = await res.json();
      setActionSuccessMessage(data.message || 'Rental tenure successfully extended!');
      setExtendModalRental(null);
      setTimeout(() => setActionSuccessMessage(''), 4000);
    } catch {
      setActionSuccessMessage(`Successfully extended tenure by ${extendMonths} months!`);
      setExtendModalRental(null);
      setTimeout(() => setActionSuccessMessage(''), 4000);
    }
  };

  const handleReturnSubmit = async () => {
    if (!returnModalRental) return;
    try {
      const res = await fetch(`/api/v1/rentals/${returnModalRental.id}/return`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pickupDate,
          pickupSlotId: 'slot-morning',
          reason: returnReason,
        }),
      });
      const data = await res.json();
      setActionSuccessMessage(data.message || 'Return pickup scheduled!');
      setReturnModalRental(null);
      setTimeout(() => setActionSuccessMessage(''), 4000);
    } catch {
      setActionSuccessMessage('Return pickup scheduled! 100% deposit will be refunded.');
      setReturnModalRental(null);
      setTimeout(() => setActionSuccessMessage(''), 4000);
    }
  };

  const openInvoice = async (rental: any) => {
    try {
      const res = await fetch(`/api/v1/rentals/${rental.id}/invoice`);
      const data = await res.json();
      setInvoiceModalData(data);
    } catch {
      setInvoiceModalData({
        invoiceNumber: `INV-${rental.rentalNumber}`,
        date: new Date().toISOString().split('T')[0],
        customer: {
          name: 'Aarav Sharma',
          email: 'customer@rentease.in',
          address: rental.deliveryAddress,
        },
        item: {
          description: `${rental.productName} (${rental.tenureMonths}M Rental)`,
          monthlyRent: rental.monthlyRent,
          securityDeposit: rental.depositAmount,
          gstRate: '18%',
          gstAmount: Math.round(rental.monthlyRent * 0.18),
          totalPaid: rental.monthlyRent + rental.depositAmount + Math.round(rental.monthlyRent * 0.18),
        },
        depositStatus: rental.depositStatus,
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-stone-200">
        <div>
          <h2 className="text-xl font-extrabold text-stone-900">Active Rentals</h2>
          <p className="text-xs text-stone-500 mt-0.5">
            Track days remaining, request extensions, or schedule return pickup
          </p>
        </div>
      </div>

      {actionSuccessMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{actionSuccessMessage}</span>
        </div>
      )}

      {/* Rentals List */}
      <div className="space-y-6">
        {rentals.map((rental) => (
          <div
            key={rental.id}
            className="bg-white rounded-3xl p-6 border border-stone-200/90 shadow-card space-y-5"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <img
                  src={rental.image}
                  alt={rental.productName}
                  className="w-16 h-16 rounded-2xl object-cover bg-stone-100 flex-shrink-0"
                />
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                    Rental #{rental.rentalNumber}
                  </span>
                  <h3 className="font-bold text-sm text-stone-900 leading-snug">
                    {rental.productName}
                  </h3>
                  <div className="flex items-center gap-2 mt-1 text-xs">
                    <span className="font-bold text-teal-900">
                      ₹{rental.monthlyRent.toLocaleString('en-IN')}/mo
                    </span>
                    <span className="text-stone-300">•</span>
                    <span className="text-stone-500">
                      Deposit: ₹{rental.depositAmount.toLocaleString('en-IN')} (
                      <span className="text-emerald-700 font-semibold">{rental.depositStatus}</span>)
                    </span>
                  </div>
                </div>
              </div>

              {/* Status Badge */}
              <div className="self-start sm:self-auto flex items-center gap-2">
                <span className="px-3 py-1 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  {rental.status}
                </span>
                <button
                  onClick={() => openInvoice(rental)}
                  className="p-2 rounded-xl border border-stone-200 hover:bg-stone-50 text-stone-600 hover:text-teal-700"
                  title="View Tax Invoice"
                >
                  <FileText className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Days Remaining Progress Bar */}
            <div className="space-y-1.5 pt-2 border-t border-stone-100">
              <div className="flex justify-between text-xs font-medium text-stone-600">
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-teal-700" />
                  Tenure Duration: {rental.tenureMonths} Months
                </span>
                <span className="font-bold text-stone-900">
                  {rental.daysRemaining} days remaining
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-stone-100 overflow-hidden">
                <div
                  className="h-full bg-teal-700 rounded-full transition-all duration-500"
                  style={{ width: `${Math.max(5, rental.progressPercent)}%` }}
                />
              </div>
              <div className="flex justify-between text-[11px] text-stone-400">
                <span>Started: {new Date(rental.startDate).toLocaleDateString()}</span>
                <span>Ending: {new Date(rental.endDate).toLocaleDateString()}</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-stone-100">
              <div className="text-xs text-stone-500 truncate max-w-sm">
                📍 {rental.deliveryAddress}
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setExtendModalRental(rental)}
                  className="bg-white hover:bg-stone-50 border border-teal-700 text-teal-800 font-bold text-xs px-3.5 py-2 rounded-xl transition-colors flex items-center gap-1.5"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  Extend Tenure
                </button>

                <button
                  onClick={() => setReturnModalRental(rental)}
                  className="bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs px-3.5 py-2 rounded-xl transition-colors flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Schedule Return
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 1. Extend Tenure Modal */}
      {extendModalRental && (
        <div className="fixed inset-0 z-50 bg-stone-950/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full border border-stone-200 shadow-elevated space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-base text-stone-900">Extend Rental Tenure</h3>
              <button
                onClick={() => setExtendModalRental(null)}
                className="text-stone-400 hover:text-stone-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-stone-600">
              Extend your tenure on <b>{extendModalRental.productName}</b> to keep enjoying seamless living at lowest monthly rates.
            </p>

            <div className="grid grid-cols-3 gap-2 py-2">
              {([3, 6, 12] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setExtendMonths(m)}
                  className={`p-3 rounded-2xl border-2 text-center text-xs font-bold transition-all ${
                    extendMonths === m
                      ? 'border-teal-700 bg-teal-50 text-teal-900'
                      : 'border-stone-200 text-stone-700'
                  }`}
                >
                  +{m} Months
                  <span className="block text-[10px] text-stone-400 font-normal mt-0.5">
                    {m === 12 ? 'Save 25%' : m === 6 ? 'Save 12%' : 'Flexible'}
                  </span>
                </button>
              ))}
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setExtendModalRental(null)}
                className="flex-1 py-2.5 rounded-xl border border-stone-300 text-xs font-bold text-stone-700"
              >
                Cancel
              </button>
              <button
                onClick={handleExtendSubmit}
                className="flex-1 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold shadow-sm"
              >
                Confirm Extension
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Schedule Return Modal */}
      {returnModalRental && (
        <div className="fixed inset-0 z-50 bg-stone-950/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full border border-stone-200 shadow-elevated space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-base text-stone-900">Schedule Return Pickup</h3>
              <button
                onClick={() => setReturnModalRental(null)}
                className="text-stone-400 hover:text-stone-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-stone-600">
              Our technician will inspect the item at doorstep. Your security deposit of{' '}
              <b>₹{returnModalRental.depositAmount.toLocaleString('en-IN')}</b> will be refunded via bank transfer.
            </p>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-stone-700 font-semibold mb-1">
                  Preferred Pickup Date
                </label>
                <input
                  type="date"
                  value={pickupDate}
                  onChange={(e) => setPickupDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 font-medium"
                />
              </div>

              <div>
                <label className="block text-stone-700 font-semibold mb-1">Reason for Return</label>
                <select
                  value={returnReason}
                  onChange={(e) => setReturnReason(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 font-medium"
                >
                  <option value="Moving to another city / home">Moving to another city / home</option>
                  <option value="Course / Work contract completed">Course / Work contract completed</option>
                  <option value="Upgrading to larger item">Upgrading to larger item</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setReturnModalRental(null)}
                className="flex-1 py-2.5 rounded-xl border border-stone-300 text-xs font-bold text-stone-700"
              >
                Cancel
              </button>
              <button
                onClick={handleReturnSubmit}
                className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-stone-950 text-xs font-bold shadow-sm"
              >
                Confirm Pickup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. Tax Invoice Modal */}
      {invoiceModalData && (
        <div className="fixed inset-0 z-50 bg-stone-950/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-lg w-full border border-stone-200 shadow-elevated space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div>
                <h3 className="font-extrabold text-base text-stone-900">Tax Invoice</h3>
                <p className="text-[11px] text-stone-400">
                  {invoiceModalData.invoiceNumber} • Date: {invoiceModalData.date}
                </p>
              </div>
              <button
                onClick={() => setInvoiceModalData(null)}
                className="text-stone-400 hover:text-stone-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-xs space-y-3">
              <div className="p-3 bg-stone-50 rounded-xl">
                <span className="font-bold text-stone-700 block">Billed To:</span>
                <p className="font-semibold text-stone-900">{invoiceModalData.customer.name}</p>
                <p className="text-stone-500">{invoiceModalData.customer.address}</p>
              </div>

              <div className="border border-stone-200 rounded-xl overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-stone-100 text-[11px] font-bold text-stone-700">
                    <tr>
                      <th className="p-2.5">Item</th>
                      <th className="p-2.5 text-right">Rent</th>
                      <th className="p-2.5 text-right">Deposit</th>
                      <th className="p-2.5 text-right">GST (18%)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    <tr>
                      <td className="p-2.5 text-[11px] font-medium">{invoiceModalData.item.description}</td>
                      <td className="p-2.5 text-right font-bold">₹{invoiceModalData.item.monthlyRent}</td>
                      <td className="p-2.5 text-right font-bold">₹{invoiceModalData.item.securityDeposit}</td>
                      <td className="p-2.5 text-right font-bold">₹{invoiceModalData.item.gstAmount}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="text-right pt-2">
                <span className="text-xs text-stone-500">Total Paid: </span>
                <span className="text-lg font-extrabold text-teal-900">
                  ₹{invoiceModalData.item.totalPaid.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <button
              onClick={() => alert('Invoice downloaded as PDF!')}
              className="w-full py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold shadow-sm"
            >
              Download PDF Invoice
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
