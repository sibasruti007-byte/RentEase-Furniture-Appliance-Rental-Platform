'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { MOCK_PRODUCTS } from '@/server/mock-data/products';
import { PincodeChecker } from '@/components/common/PincodeChecker';
import { useCart } from '@/context/CartContext';
import {
  Star,
  Zap,
  ShieldCheck,
  Truck,
  RotateCcw,
  Wrench,
  Check,
  ShoppingCart,
  ArrowRight,
  Info,
} from 'lucide-react';

export default function ProductDetailPage({
  params,
  searchParams,
}: {
  params: { slug: string };
  searchParams?: { tenure?: string };
}) {
  const router = useRouter();
  const { addItem } = useCart();
  const product = MOCK_PRODUCTS.find((p) => p.slug === params.slug) || MOCK_PRODUCTS[0];

  const initialTenure = (searchParams?.tenure as '3M' | '6M' | '12M') || '12M';
  const [selectedTenure, setSelectedTenure] = useState<'3M' | '6M' | '12M'>(
    ['3M', '6M', '12M'].includes(initialTenure) ? initialTenure : '12M'
  );
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [addingToCart, setAddingToCart] = useState(false);
  const [addedSuccess, setAddedSuccess] = useState(false);

  const currentPrice = product.prices[selectedTenure] || product.prices['12M'];

  const handleAddToCart = async () => {
    setAddingToCart(true);
    const tenureMonths = selectedTenure === '3M' ? 3 : selectedTenure === '6M' ? 6 : 12;

    // Immediately persist and update global cart state
    addItem({
      productId: product.id,
      title: product.name,
      slug: product.slug,
      image: product.images[0] || 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80',
      tenureMonths,
      monthlyRent: currentPrice.rent,
      securityDeposit: currentPrice.deposit,
      quantity: 1,
    });

    try {
      await fetch('/api/v1/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product.id,
          tenureMonths,
          quantity: 1,
        }),
      });
    } catch {
      // API fallback handled
    } finally {
      setAddingToCart(false);
      setAddedSuccess(true);
      setTimeout(() => setAddedSuccess(false), 2500);
    }
  };

  const handleRentNow = () => {
    const tenureMonths = selectedTenure === '3M' ? 3 : selectedTenure === '6M' ? 6 : 12;
    addItem({
      productId: product.id,
      title: product.name,
      slug: product.slug,
      image: product.images[0] || 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80',
      tenureMonths,
      monthlyRent: currentPrice.rent,
      securityDeposit: currentPrice.deposit,
      quantity: 1,
    });
    router.push(`/checkout?productId=${product.id}&tenure=${tenureMonths}`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      {/* Breadcrumb Navigation */}
      <div className="text-xs text-stone-500 flex items-center gap-2">
        <a href="/" className="hover:text-teal-700">Home</a>
        <span>/</span>
        <a href="/catalog" className="hover:text-teal-700">Catalog</a>
        <span>/</span>
        <a href={`/catalog?category=${product.categorySlug}`} className="hover:text-teal-700">
          {product.category}
        </a>
        <span>/</span>
        <span className="text-stone-900 font-semibold truncate max-w-xs">{product.name}</span>
      </div>

      {/* Main PDP Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Column: Image Gallery */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative aspect-[4/3] rounded-3xl overflow-hidden bg-stone-100 border border-stone-200/90 shadow-card">
            <img
              src={product.images[selectedImageIndex] || product.images[0]}
              alt={product.name}
              onError={(e) => {
                (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80';
              }}
              className="w-full h-full object-cover"
            />
            <span className="absolute top-4 left-4 bg-white/95 backdrop-blur-sm text-teal-800 text-xs font-bold px-3 py-1.5 rounded-xl shadow-sm flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              Guaranteed 24-Hour Setup
            </span>
          </div>

          {/* Gallery Thumbnails */}
          {product.images.length > 1 && (
            <div className="flex gap-3">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImageIndex(idx)}
                  className={`w-20 h-20 rounded-2xl overflow-hidden border-2 transition-all ${
                    selectedImageIndex === idx
                      ? 'border-teal-700 shadow-md scale-105'
                      : 'border-stone-200 opacity-70 hover:opacity-100'
                  }`}
                >
                  <img
                    src={img}
                    alt="Thumbnail"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80';
                    }}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          {/* Specifications Box */}
          <div className="bg-white rounded-3xl p-6 border border-stone-200/90 shadow-card space-y-4 mt-8">
            <h3 className="font-bold text-base text-stone-900">Product Specifications</h3>
            <div className="grid grid-cols-2 gap-4 text-xs">
              {product.dimensions && (
                <div className="p-3 bg-stone-50 rounded-xl">
                  <span className="text-stone-500 block mb-0.5">Dimensions</span>
                  <span className="font-bold text-stone-900">{product.dimensions}</span>
                </div>
              )}
              {product.material && (
                <div className="p-3 bg-stone-50 rounded-xl">
                  <span className="text-stone-500 block mb-0.5">Primary Material</span>
                  <span className="font-bold text-stone-900">{product.material}</span>
                </div>
              )}
              {product.powerRating && (
                <div className="p-3 bg-stone-50 rounded-xl">
                  <span className="text-stone-500 block mb-0.5">Energy Rating / Power</span>
                  <span className="font-bold text-stone-900">{product.powerRating}</span>
                </div>
              )}
              <div className="p-3 bg-stone-50 rounded-xl">
                <span className="text-stone-500 block mb-0.5">Quality Condition</span>
                <span className="font-bold text-emerald-700">Certified Mint Condition (Sanitized)</span>
              </div>
            </div>
            <p className="text-xs text-stone-600 leading-relaxed pt-2 border-t border-stone-100">
              {product.description}
            </p>
          </div>
        </div>

        {/* Right Column: Pricing, Tenure & Actions */}
        <div className="lg:col-span-5 space-y-6">
          <div>
            <div className="flex items-center gap-2 text-xs text-stone-500 mb-2">
              <span className="flex items-center text-amber-600 font-bold bg-amber-50 px-2 py-0.5 rounded-lg border border-amber-200">
                <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500 mr-1" />
                4.9
              </span>
              <span>(128 verified ratings)</span>
              <span>•</span>
              <span className="text-emerald-700 font-bold">In Stock for Immediate Dispatch</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 leading-tight">
              {product.name}
            </h1>
            <p className="text-xs text-stone-500 mt-1">{product.category}</p>
          </div>

          {/* Pricing Card */}
          <div className="bg-white rounded-3xl p-6 border border-stone-200/90 shadow-elevated space-y-6">
            {/* Interactive Tenure Selector */}
            <div>
              <div className="flex items-center justify-between text-xs font-bold text-stone-700 mb-2.5">
                <span>Select Rental Tenure:</span>
                <span className="text-teal-700">
                  {selectedTenure === '12M'
                    ? `Save ${currentPrice.discountPercent ?? 25}% (Best Value)`
                    : selectedTenure === '6M'
                    ? `Save ${currentPrice.discountPercent ?? 15}% (Mid-Term Deal)`
                    : `Save ${currentPrice.discountPercent ?? 10}% (Short-Term Offer)`}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {(['3M', '6M', '12M'] as const).map((tenure) => {
                  const tPrice = product.prices[tenure];
                  const discount =
                    tPrice.discountPercent ?? (tenure === '12M' ? 25 : tenure === '6M' ? 15 : 10);
                  const isSelected = selectedTenure === tenure;
                  return (
                    <button
                      key={tenure}
                      onClick={() => setSelectedTenure(tenure)}
                      className={`p-3 rounded-2xl border-2 text-left transition-all ${
                        isSelected
                          ? 'border-teal-700 bg-teal-50/70 shadow-sm'
                          : 'border-stone-200 hover:border-stone-300 bg-stone-50/50'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-bold text-stone-900">
                        <span>{tenure}</span>
                        <span
                          className={`text-[10px] px-1.5 py-0.2 rounded font-extrabold ${
                            tenure === '12M'
                              ? 'bg-amber-500 text-stone-950'
                              : 'bg-teal-100 text-teal-800'
                          }`}
                        >
                          {tenure === '12M' ? `★ ${discount}% OFF` : `${discount}% OFF`}
                        </span>
                      </div>
                      <p className="text-sm font-extrabold text-teal-900 mt-1">
                        ₹{tPrice.rent.toLocaleString('en-IN')}
                        <span className="text-[10px] font-normal text-stone-500">/mo</span>
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Price Breakdown Display */}
            <div className="pt-4 border-t border-stone-100 flex items-end justify-between">
              <div>
                <span className="text-xs text-stone-500 block mb-0.5">Monthly Rent</span>
                <div className="text-3xl font-extrabold text-teal-900 leading-none">
                  ₹{currentPrice.rent.toLocaleString('en-IN')}
                  <span className="text-sm font-normal text-stone-500"> /month</span>
                </div>
                <div className="text-xs text-stone-500 mt-1.5 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-teal-700" />
                  Refundable Deposit:{' '}
                  <span className="font-bold text-stone-800">
                    ₹{currentPrice.deposit.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <div className="text-right text-[11px] text-stone-500">
                <p>+ 18% GST on rent</p>
                <p className="text-emerald-700 font-bold">Free Setup & Relocation</p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={addingToCart}
                className="w-full bg-white hover:bg-stone-50 text-teal-900 border border-teal-700 font-bold py-3.5 rounded-2xl shadow-sm transition-all text-xs flex items-center justify-center gap-1.5"
              >
                {addedSuccess ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-600" />
                    Added to Cart!
                  </>
                ) : (
                  <>
                    <ShoppingCart className="w-4 h-4 text-teal-700" />
                    Add to Cart
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleRentNow}
                className="w-full bg-amber-500 hover:bg-amber-600 text-stone-950 font-bold py-3.5 rounded-2xl shadow-sm transition-all text-xs flex items-center justify-center gap-1.5"
              >
                Rent Now
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Delivery & Pincode Checker Card */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-stone-800 uppercase tracking-wider">
              Check Delivery & Availability in Your Area
            </h4>
            <PincodeChecker />
          </div>

          {/* RentEase Core Guarantees List */}
          <div className="bg-stone-50 rounded-2xl p-4 border border-stone-200/80 space-y-2.5">
            <div className="flex items-center gap-2.5 text-xs text-stone-700">
              <Truck className="w-4 h-4 text-teal-700 flex-shrink-0" />
              <span>Free doorstep delivery & assembly within 24–48 hours</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-stone-700">
              <Wrench className="w-4 h-4 text-teal-700 flex-shrink-0" />
              <span>Zero-cost maintenance & annual deep cleaning anytime</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-stone-700">
              <RotateCcw className="w-4 h-4 text-teal-700 flex-shrink-0" />
              <span>100% refundable security deposit credited back upon return</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
