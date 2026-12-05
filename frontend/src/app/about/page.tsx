import React from 'react';
import Link from 'next/link';
import { ShieldCheck, Truck, Sparkles, MapPin, ArrowRight } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="bg-gradient-to-br from-teal-900 to-brand-800 rounded-3xl p-8 sm:p-10 text-white shadow-elevated space-y-4">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-800/80 text-amber-300 text-xs font-bold">
          <Sparkles className="w-3.5 h-3.5" />
          About RentEase
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
          Flexible Urban Living Without Ownership Hassles
        </h1>
        <p className="text-sm text-teal-100 leading-relaxed max-w-2xl">
          RentEase makes furnishing your apartment effortless for students, remote professionals, and families across India. Rent quality furniture and appliances on transparent 3, 6, or 12-month tenures with 100% refundable deposits and free doorstep installation.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-3xl p-6 border border-stone-200/90 shadow-card space-y-2">
          <Truck className="w-6 h-6 text-teal-700" />
          <h2 className="font-bold text-stone-900">24-Hour Doorstep Setup</h2>
          <p className="text-xs text-stone-600 leading-relaxed">
            Fast delivery, assembly, and installation handled by verified logistics teams across serviceable pincodes.
          </p>
        </div>

        <div className="bg-white rounded-3xl p-6 border border-stone-200/90 shadow-card space-y-2">
          <ShieldCheck className="w-6 h-6 text-teal-700" />
          <h2 className="font-bold text-stone-900">Zero Maintenance Worries</h2>
          <p className="text-xs text-stone-600 leading-relaxed">
            Annual deep cleaning, AC gas top-ups, and appliance repairs are covered at ₹0 extra cost throughout your rental.
          </p>
        </div>

        <div className="bg-white rounded-3xl p-6 border border-stone-200/90 shadow-card space-y-2">
          <MapPin className="w-6 h-6 text-teal-700" />
          <h2 className="font-bold text-stone-900">5 Major Metro Cities</h2>
          <p className="text-xs text-stone-600 leading-relaxed">
            Currently serving Bengaluru, Mumbai, Delhi NCR, Pune, and Hyderabad with complimentary relocation support.
          </p>
        </div>
      </div>

      <div className="bg-white rounded-3xl p-8 border border-stone-200/90 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-extrabold text-stone-900">Ready to furnish your home?</h3>
          <p className="text-xs text-stone-500 mt-1">
            Browse curated beds, sofas, refrigerators, smart TVs, and air conditioners.
          </p>
        </div>
        <Link
          href="/catalog"
          className="inline-flex items-center justify-center gap-2 bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs px-5 py-3 rounded-xl transition-colors whitespace-nowrap"
        >
          Explore Rental Catalog
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
