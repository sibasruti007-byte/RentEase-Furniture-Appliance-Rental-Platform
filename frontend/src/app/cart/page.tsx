'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import {
  Trash2,
  ArrowRight,
  ShieldCheck,
  Truck,
  RotateCcw,
  Sparkles,
  ShoppingBag,
} from 'lucide-react';

export default function CartPage() {
  const router = useRouter();
  const {
    items,
    updateQuantity,
    updateTenure,
    removeItem,
    clearCart,
    totalMonthlyRent,
    totalSecurityDeposit,
    deliveryFee,
    gstAmount,
    grandTotalDueNow,
    isHydrated,
  } = useCart();

  const grandTotalDueToday = grandTotalDueNow;

  if (isHydrated && items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <div className="w-20 h-20 rounded-3xl bg-teal-50 text-teal-700 flex items-center justify-center mx-auto mb-4">
          <ShoppingBag className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-bold text-stone-900">Your Cart is Empty</h2>
        <p className="text-xs text-stone-500 mt-1 max-w-sm mx-auto">
          Explore our range of stylish furniture and essential appliances with free delivery & 100% refundable deposits.
        </p>
        <Link
          href="/catalog"
          className="mt-6 inline-flex items-center gap-2 bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs px-6 py-3 rounded-xl shadow-sm transition-all"
        >
          Explore Catalog
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center justify-between pb-6 border-b border-stone-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900">Rental Cart</h1>
          <p className="text-xs text-stone-500 mt-1">Review your selected items and tenure plans</p>
        </div>
        <button
          onClick={clearCart}
          className="text-xs font-bold text-rose-600 hover:underline"
        >
          Clear Cart
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6">
        {/* Cart Items List */}
        <div className="lg:col-span-8 space-y-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-3xl p-5 border border-stone-200/90 shadow-card flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4">
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-20 h-20 rounded-2xl object-cover bg-stone-100 flex-shrink-0"
                />
                <div>
                  <h3 className="font-bold text-sm text-stone-900 leading-snug">{item.title}</h3>
                  <div className="flex items-center gap-2 mt-1 text-xs">
                    <span className="font-bold text-teal-900">
                      ₹{item.monthlyRent.toLocaleString('en-IN')}/mo
                    </span>
                    <span className="text-stone-400">•</span>
                    <span className="text-stone-500">
                      Deposit: ₹{item.securityDeposit.toLocaleString('en-IN')}
                    </span>
                  </div>

                  {/* Tenure Picker Chips */}
                  <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
                    <span className="text-[11px] text-stone-500 font-medium">Tenure:</span>
                    {([
                      { months: 3 as const, discount: 10 },
                      { months: 6 as const, discount: 18 },
                      { months: 12 as const, discount: 25 },
                    ]).map(({ months, discount }) => (
                      <button
                        key={months}
                        onClick={() => updateTenure(item.id, months)}
                        className={`text-[11px] px-2 py-0.5 rounded-lg font-bold transition-all ${
                          item.tenureMonths === months
                            ? 'bg-teal-700 text-white shadow-sm'
                            : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                        }`}
                      >
                        {months}M {months === 12 && '★'} · {discount}% OFF
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Quantity Controls & Delete */}
              <div className="flex items-center gap-4 self-end sm:self-center">
                <div className="flex items-center border border-stone-200 rounded-xl bg-stone-50">
                  <button
                    onClick={() => updateQuantity(item.id, -1)}
                    className="px-2.5 py-1 text-sm font-bold text-stone-600 hover:text-stone-900"
                  >
                    -
                  </button>
                  <span className="px-2 text-xs font-bold text-stone-900">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.id, 1)}
                    className="px-2.5 py-1 text-sm font-bold text-stone-600 hover:text-stone-900"
                  >
                    +
                  </button>
                </div>

                <div className="text-right min-w-[90px]">
                  <p className="text-sm font-bold text-teal-950">
                    ₹{(item.monthlyRent * item.quantity).toLocaleString('en-IN')}
                    <span className="text-[10px] text-stone-500 font-normal">/mo</span>
                  </p>
                  <p className="text-[10px] text-stone-400">
                    ₹{(item.securityDeposit * item.quantity).toLocaleString('en-IN')} dep
                  </p>
                </div>

                <button
                  onClick={() => removeItem(item.id)}
                  aria-label="Remove item"
                  className="p-2 text-stone-400 hover:text-rose-600 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}

          {/* Value Props Strip */}
          <div className="bg-brand-50/60 rounded-2xl p-4 border border-teal-200 text-xs text-teal-900 flex flex-wrap items-center justify-between gap-3">
            <span className="flex items-center gap-1.5 font-bold">
              <Sparkles className="w-4 h-4 text-amber-500" />
              100% Refundable Security Deposit
            </span>
            <span className="flex items-center gap-1.5">
              <Truck className="w-4 h-4 text-teal-700" />
              Free Doorstep Installation
            </span>
            <span className="flex items-center gap-1.5">
              <RotateCcw className="w-4 h-4 text-teal-700" />
              Free Relocation Support
            </span>
          </div>
        </div>

        {/* Order Summary Card */}
        <div className="lg:col-span-4">
          <div className="bg-white rounded-3xl p-6 border border-stone-200/90 shadow-elevated space-y-5 sticky top-24">
            <h3 className="font-extrabold text-base text-stone-900">Order Summary</h3>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between text-stone-600">
                <span>First Month Rent</span>
                <span className="font-bold text-stone-900">
                  ₹{totalMonthlyRent.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex justify-between text-stone-600">
                <span className="flex items-center gap-1">
                  Refundable Security Deposit
                  <ShieldCheck className="w-3.5 h-3.5 text-teal-700" />
                </span>
                <span className="font-bold text-stone-900">
                  ₹{totalSecurityDeposit.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex justify-between text-stone-600">
                <span>Doorstep Delivery & Setup</span>
                {deliveryFee === 0 ? (
                  <span className="font-bold text-emerald-700 uppercase">FREE</span>
                ) : (
                  <span className="font-bold text-stone-900">₹{deliveryFee}</span>
                )}
              </div>

              <div className="flex justify-between text-stone-600">
                <span>GST (18% on monthly rent)</span>
                <span className="font-bold text-stone-900">
                  ₹{gstAmount.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="pt-3 border-t border-stone-200 flex justify-between items-baseline">
                <div>
                  <span className="font-extrabold text-sm text-stone-900 block">
                    Total Due Today
                  </span>
                  <span className="text-[10px] text-stone-400">
                    Includes 100% refundable deposit
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-extrabold text-teal-900">
                    ₹{grandTotalDueToday.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>

            <button
              onClick={() => router.push('/checkout')}
              className="w-full bg-amber-500 hover:bg-amber-600 active:scale-[0.98] text-stone-950 font-bold py-3.5 rounded-2xl shadow-sm transition-all text-xs flex items-center justify-center gap-2"
            >
              Proceed to Delivery & Checkout
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="p-3 bg-stone-50 rounded-xl text-[11px] text-stone-500 space-y-1">
              <p>• Future months will be charged at ₹{totalMonthlyRent.toLocaleString('en-IN')}/mo</p>
              <p>• Cancel, extend or return items anytime from your dashboard</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
