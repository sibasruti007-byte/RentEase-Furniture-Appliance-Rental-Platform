'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { PincodeChecker } from '@/components/common/PincodeChecker';
import { RentEaseProductCard } from '@/components/common/RentEaseProductCard';
import { MOCK_PRODUCTS, MOCK_CATEGORIES } from '@/server/mock-data/products';
import {
  ArrowRight,
  ShieldCheck,
  Truck,
  RotateCcw,
  Sparkles,
  Bed,
  Armchair,
  Laptop,
  Refrigerator,
  Waves,
  Tv,
  UtensilsCrossed,
  Archive,
  Wind,
  Microwave,
} from 'lucide-react';

export default function HomePage() {
  const router = useRouter();
  const [selectedType, setSelectedType] = useState<'ALL' | 'FURNITURE' | 'APPLIANCE'>('ALL');

  const featuredProducts = MOCK_PRODUCTS.filter((p) => {
    if (selectedType === 'ALL') return p.featured;
    return p.featured && p.categoryType === selectedType;
  });

  const handleRentNow = (productId: string, tenure: string) => {
    const product = MOCK_PRODUCTS.find((p) => p.id === productId);
    if (product) {
      router.push(`/products/${product.slug}?tenure=${tenure}`);
    }
  };

  const categoryIcons: Record<string, any> = {
    'beds-mattresses': Bed,
    'sofas-seating': Armchair,
    'study-workstations': Laptop,
    'dining-furniture': UtensilsCrossed,
    'wardrobes-storage': Archive,
    refrigerators: Refrigerator,
    'washing-machines': Waves,
    televisions: Tv,
    'air-conditioners': Wind,
    'kitchen-appliances': Microwave,
  };

  return (
    <div className="space-y-16 pb-12">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-50/70 via-surface-warm to-stone-50 pt-10 pb-16 px-4 sm:px-6 lg:px-8 border-b border-stone-200/60">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-teal-100/80 border border-teal-200 text-teal-800 text-xs font-bold shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              <span>India&apos;s #1 Urban Living Rental Platform</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-5xl font-extrabold text-stone-900 tracking-tight leading-[1.15]">
              Furnish Your Dream Home on{' '}
              <span className="text-teal-700 underline decoration-amber-400 decoration-wavy decoration-2">
                Flexible Monthly Rent
              </span>
            </h1>

            <p className="text-stone-600 text-sm sm:text-base leading-relaxed max-w-xl">
              Tailored for students and working professionals in Bengaluru, Mumbai, Delhi NCR, and Pune. High-end beds, sofas, refrigerators, and ACs with zero purchase hassle, free doorstep setup, and 100% refundable deposits.
            </p>

            {/* Pincode Serviceability Checker Component */}
            <div className="pt-2">
              <p className="text-xs font-bold text-stone-700 uppercase tracking-wider mb-2">
                Check Delivery & 24-Hour Setup in Your Area
              </p>
              <PincodeChecker />
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href="/catalog"
                className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-stone-950 font-bold px-6 py-3.5 rounded-xl shadow-sm transition-all text-sm"
              >
                Explore Full Catalog
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/catalog?category=study-workstations"
                className="inline-flex items-center gap-2 bg-white hover:bg-stone-50 border border-stone-300 text-stone-800 font-bold px-5 py-3.5 rounded-xl shadow-sm transition-all text-sm"
              >
                WFX & Study Combos
              </Link>
            </div>
          </div>

          {/* Hero Banner Visual Card */}
          <div className="lg:col-span-5 relative">
            <div className="relative rounded-3xl overflow-hidden shadow-elevated border border-stone-200/90 bg-white p-3">
              <div className="relative aspect-[4/3] rounded-2xl overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1000&q=80"
                  alt="Modern Living Room Furniture"
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm text-teal-800 text-xs font-bold px-3 py-1.5 rounded-xl shadow-sm">
                  Trending in Bengaluru & Mumbai
                </div>
              </div>

              <div className="p-4 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-stone-900 text-sm">Nordic 3-Seater Fabric Sofa</h3>
                  <p className="text-xs text-stone-500">Starting from ₹949/mo • Free Delivery</p>
                </div>
                <Link
                  href="/products/nordic-3-seater-sofa-blue"
                  className="bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors"
                >
                  View Details
                </Link>
              </div>
            </div>

            {/* Floating Badge */}
            <div className="absolute -bottom-5 -left-5 bg-white rounded-2xl p-3 shadow-elevated border border-stone-200 hidden sm:flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-bold text-stone-900">₹0 Maintenance Fees</p>
                <p className="text-[11px] text-stone-500">Free annual servicing & repairs</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Popular Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-stone-900">Popular Categories</h2>
            <p className="text-xs text-stone-500 mt-0.5">Explore high quality furniture and brand new appliances</p>
          </div>
          <Link
            href="/catalog"
            className="text-xs font-bold text-teal-700 hover:text-teal-800 flex items-center gap-1"
          >
            View All ({MOCK_CATEGORIES.length})
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3.5">
          {MOCK_CATEGORIES.map((cat) => {
            const Icon = categoryIcons[cat.slug] || Bed;
            return (
              <Link
                key={cat.id}
                href={`/catalog?category=${cat.slug}`}
                className="bg-white rounded-2xl p-4 border border-stone-200/80 shadow-card hover:shadow-elevated hover:border-teal-300 transition-all text-center flex flex-col items-center group"
              >
                <div className="w-12 h-12 rounded-2xl bg-teal-50 group-hover:bg-teal-700 text-teal-700 group-hover:text-white flex items-center justify-center mb-3 transition-colors">
                  <Icon className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-xs text-stone-900 group-hover:text-teal-700 transition-colors line-clamp-1">
                  {cat.name}
                </h4>
                <p className="text-[11px] text-stone-400 mt-0.5">{cat.count}+ Units</p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 3. Featured Products with Interactive Tenure Chips */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-stone-900">Featured Rentals</h2>
            <p className="text-xs text-stone-500 mt-0.5">Choose your tenure: save up to 25% on 12-month rentals</p>
          </div>

          {/* Category Filter Chips */}
          <div className="inline-flex bg-stone-200/80 p-1 rounded-xl text-xs font-bold self-start sm:self-auto">
            <button
              onClick={() => setSelectedType('ALL')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                selectedType === 'ALL' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              All Essentials
            </button>
            <button
              onClick={() => setSelectedType('FURNITURE')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                selectedType === 'FURNITURE' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Furniture
            </button>
            <button
              onClick={() => setSelectedType('APPLIANCE')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                selectedType === 'APPLIANCE' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Appliances
            </button>
          </div>
        </div>

        {/* Product Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredProducts.slice(0, 8).map((product) => (
            <RentEaseProductCard
              key={product.id}
              id={product.id}
              slug={product.slug}
              title={product.name}
              subtitle={product.category}
              image={product.images[0]}
              prices={product.prices}
              onRentNow={handleRentNow}
            />
          ))}
        </div>
      </section>

      {/* 4. Why RentEase vs Buying (Value Comparison) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-teal-900 to-brand-800 rounded-3xl p-8 sm:p-12 text-white shadow-elevated">
          <div className="max-w-3xl space-y-4">
            <span className="text-amber-400 text-xs font-bold uppercase tracking-wider">
              Smart Urban Living
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              Why Spend ₹1,50,000+ Buying When You Can Rent Hassle-Free?
            </h2>
            <p className="text-teal-100 text-xs sm:text-sm leading-relaxed">
              When shifting cities for jobs or college, buying heavy furniture leads to huge upfront costs, packaging stress, and massive losses when reselling. RentEase gives you flexibility, zero relocation fees, and high-quality living on your terms.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-8 pt-8 border-t border-teal-700/60">
            <div className="bg-teal-800/40 rounded-2xl p-4 border border-teal-700/50">
              <p className="text-2xl font-extrabold text-amber-400">₹0</p>
              <h4 className="font-bold text-sm mt-1">Delivery & Installation</h4>
              <p className="text-xs text-teal-200 mt-1">Free 24-hr setup by verified technicians</p>
            </div>
            <div className="bg-teal-800/40 rounded-2xl p-4 border border-teal-700/50">
              <p className="text-2xl font-extrabold text-amber-400">100%</p>
              <h4 className="font-bold text-sm mt-1">Refundable Deposit</h4>
              <p className="text-xs text-teal-200 mt-1">Automated bank transfer upon return</p>
            </div>
            <div className="bg-teal-800/40 rounded-2xl p-4 border border-teal-700/50">
              <p className="text-2xl font-extrabold text-amber-400">Free</p>
              <h4 className="font-bold text-sm mt-1">City-to-City Relocation</h4>
              <p className="text-xs text-teal-200 mt-1">Moving homes? We relocate your items at zero charge</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
