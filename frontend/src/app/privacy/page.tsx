import React from 'react';
import Link from 'next/link';
import { Shield, ArrowRight } from 'lucide-react';

export default function PrivacyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="bg-white rounded-3xl p-8 border border-stone-200/90 shadow-card space-y-6">
        <div className="flex items-center gap-3 pb-4 border-b border-stone-100">
          <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-stone-900">Privacy Policy</h1>
            <p className="text-xs text-stone-500">How RentEase Technologies Private Limited protects your data</p>
          </div>
        </div>

        <div className="space-y-5 text-xs text-stone-700 leading-relaxed">
          <section className="space-y-1.5">
            <h2 className="text-sm font-bold text-stone-900">1. Information We Collect</h2>
            <p>
              We collect only the contact details (name, email, phone number) and delivery address (including pincode) necessary to verify serviceability, deliver rented furniture and appliances, and manage active subscriptions.
            </p>
          </section>

          <section className="space-y-1.5">
            <h2 className="text-sm font-bold text-stone-900">2. Payments & Security</h2>
            <p>
              RentEase does not store raw card numbers or UPI PINs on its servers. All transactions are processed over encrypted HTTPS connections using PCI-DSS compliant payment gateways and signed session cookies.
            </p>
          </section>

          <section className="space-y-1.5">
            <h2 className="text-sm font-bold text-stone-900">3. Data Sharing</h2>
            <p>
              Delivery addresses and contact numbers are shared solely with assigned logistics and installation personnel for scheduled delivery, servicing, or return pickups. We never sell personal data to third parties.
            </p>
          </section>
        </div>

        <div className="pt-4 border-t border-stone-100 flex items-center justify-between">
          <Link href="/catalog" className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 hover:underline">
            Explore Catalog
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link href="/terms" className="text-xs font-bold text-stone-600 hover:text-stone-900">
            View Terms of Rental →
          </Link>
        </div>
      </div>
    </div>
  );
}
