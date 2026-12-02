import React from 'react';
import Link from 'next/link';
import { Compass, ArrowRight } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16 text-center">
      <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-stone-200 shadow-elevated space-y-5">
        <div className="w-16 h-16 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center mx-auto">
          <Compass className="w-8 h-8" />
        </div>

        <div>
          <span className="text-xs font-bold text-teal-700 uppercase tracking-wider">
            Page Not Found (404)
          </span>
          <h1 className="text-2xl font-extrabold text-stone-900 mt-1">Looking for a Rental?</h1>
          <p className="text-xs text-stone-500 mt-1 leading-relaxed">
            The page you requested does not exist or may have been relocated.
          </p>
        </div>

        <Link
          href="/catalog"
          className="inline-flex items-center justify-center gap-2 w-full bg-teal-700 hover:bg-teal-800 text-white font-bold py-3 rounded-xl text-xs transition-colors shadow-sm"
        >
          Explore Rental Catalog
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
