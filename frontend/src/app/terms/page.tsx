import React from 'react';
import Link from 'next/link';
import { FileText, ArrowRight } from 'lucide-react';

export default function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="bg-white rounded-3xl p-8 border border-stone-200/90 shadow-card space-y-6">
        <div className="flex items-center gap-3 pb-4 border-b border-stone-100">
          <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-stone-900">Terms of Rental</h1>
            <p className="text-xs text-stone-500">Transparent policies for RentEase monthly subscriptions</p>
          </div>
        </div>

        <div className="space-y-5 text-xs text-stone-700 leading-relaxed">
          <section className="space-y-1.5">
            <h2 className="text-sm font-bold text-stone-900">1. Rental Tenure & Discounts</h2>
            <p>
              Customers may subscribe to furniture and appliances for 3, 6, or 12 months. Tenure discounts (10% OFF on 3 months, 15% OFF on 6 months, and 25% OFF on 12 months) apply automatically at selection and remain locked for the active subscription duration.
            </p>
          </section>

          <section className="space-y-1.5">
            <h2 className="text-sm font-bold text-stone-900">2. Refundable Security Deposit</h2>
            <p>
              Every product carries a 100% refundable security deposit collected at checkout. Upon completion of your tenure and pickup inspection, the full deposit is refunded to your original payment method within 3–5 business days, subject only to major structural damage beyond normal wear and tear.
            </p>
          </section>

          <section className="space-y-1.5">
            <h2 className="text-sm font-bold text-stone-900">3. Free Maintenance & Upgrades</h2>
            <p>
              All functional repairs, periodic servicing, and hardware replacements are covered by RentEase at zero charge. Tenants can raise a service request directly from the Maintenance Dashboard.
            </p>
          </section>

          <section className="space-y-1.5">
            <h2 className="text-sm font-bold text-stone-900">4. Extensions, Relocation & Early Closure</h2>
            <p>
              You can extend an active rental or schedule doorstep pickup from your Rentals dashboard. Free relocation within serviceable city zones is included once per 12-month cycle.
            </p>
          </section>
        </div>

        <div className="pt-4 border-t border-stone-100 flex items-center justify-between">
          <Link href="/catalog" className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 hover:underline">
            Browse Products
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link href="/dashboard/maintenance" className="text-xs font-bold text-stone-600 hover:text-stone-900">
            Need Support? Raise Ticket →
          </Link>
        </div>
      </div>
    </div>
  );
}
