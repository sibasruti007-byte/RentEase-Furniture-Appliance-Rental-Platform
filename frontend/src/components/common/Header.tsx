'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import { useCart } from '@/context/CartContext';
import {
  MapPin,
  Search,
  ShoppingCart,
  User,
  Shield,
  Layers,
  LogOut,
  ChevronDown,
} from 'lucide-react';

export const Header: React.FC = () => {
  const router = useRouter();
  const { data: session } = useSession();
  const { totalCount, isHydrated } = useCart();
  const [selectedCity, setSelectedCity] = useState('Bengaluru');
  const [searchQuery, setSearchQuery] = useState('');
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const cities = ['Bengaluru', 'Mumbai', 'Delhi NCR', 'Pune', 'Hyderabad'];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/catalog?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200/90 shadow-sm">
      {/* Top Banner */}
      <div className="bg-teal-900 text-teal-100 text-xs py-1.5 px-4 text-center font-medium flex items-center justify-center gap-2">
        <span>🎉 Special Offer: Flat 25% OFF on 12-Month Tenures! Use code <strong className="text-amber-400">RENT25</strong></span>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-teal-700 flex items-center justify-center text-white font-bold text-xl shadow-sm">
              R
            </div>
            <span className="font-extrabold text-2xl tracking-tight text-teal-950 font-sans">
              Rent<span className="text-amber-500">Ease</span>
            </span>
          </Link>

          {/* City Selector */}
          <div className="hidden sm:flex items-center gap-1 text-sm font-semibold text-stone-700 bg-stone-100 px-3 py-1.5 rounded-xl border border-stone-200">
            <MapPin className="w-4 h-4 text-teal-700 flex-shrink-0" />
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="bg-transparent border-none text-stone-800 text-xs font-semibold focus:outline-none cursor-pointer"
            >
              {cities.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Global Search Bar */}
        <form onSubmit={handleSearch} className="flex-1 max-w-md hidden md:block">
          <div className="relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search beds, sofas, refrigerators, ACs..."
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-stone-200 bg-stone-50 text-xs font-medium text-stone-900 focus:outline-none focus:ring-2 focus:ring-teal-700 focus:bg-white transition-all"
            />
          </div>
        </form>

        {/* Right Navigation Controls */}
        <div className="flex items-center gap-3">
          <Link
            href="/catalog"
            className="hidden sm:inline-block text-xs font-semibold text-stone-700 hover:text-teal-700 transition-colors px-2 py-1"
          >
            Explore Catalog
          </Link>

          {/* Cart Icon */}
          <Link
            href="/cart"
            className="relative p-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 transition-colors"
            aria-label="View Cart"
          >
            <ShoppingCart className="w-5 h-5 text-teal-900" />
            {isHydrated && totalCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-amber-500 text-stone-950 text-[10px] font-bold px-1.5 py-0.2 rounded-full shadow-sm animate-in fade-in zoom-in duration-200">
                {totalCount}
              </span>
            )}
          </Link>

          {/* User Account / Auth */}
          {session ? (
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-2 p-1.5 pr-2 rounded-xl border border-stone-200 bg-stone-50 hover:bg-stone-100 transition-colors"
              >
                <div className="w-7 h-7 rounded-lg bg-teal-700 text-white flex items-center justify-center font-bold text-xs">
                  {session.user?.name?.charAt(0) || 'U'}
                </div>
                <span className="text-xs font-semibold text-stone-800 max-w-[100px] truncate hidden sm:inline">
                  {session.user?.name}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-stone-500" />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-elevated border border-stone-100 py-2 z-50">
                  <div className="px-4 py-2 border-b border-stone-100">
                    <p className="text-xs font-bold text-stone-900">{session.user?.name}</p>
                    <p className="text-[11px] text-stone-500 truncate">{session.user?.email}</p>
                    <span className="inline-block mt-1 text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-teal-50 text-teal-700 border border-teal-200">
                      {(session.user as any)?.role || 'CUSTOMER'}
                    </span>
                  </div>

                  <Link
                    href="/dashboard/rentals"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2 px-4 py-2 text-xs font-medium text-stone-700 hover:bg-stone-50 hover:text-teal-700"
                  >
                    <Layers className="w-4 h-4 text-teal-700" />
                    My Active Rentals
                  </Link>

                  {(session.user as any)?.role === 'ADMIN' && (
                    <Link
                      href="/admin"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-xs font-medium text-purple-700 hover:bg-purple-50"
                    >
                      <Shield className="w-4 h-4" />
                      Admin Dashboard
                    </Link>
                  )}

                  {((session.user as any)?.role === 'VENDOR' || (session.user as any)?.role === 'ADMIN') && (
                    <Link
                      href="/vendor"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-xs font-medium text-emerald-700 hover:bg-emerald-50"
                    >
                      <Layers className="w-4 h-4" />
                      Vendor Console
                    </Link>
                  )}

                  <button
                    onClick={() => {
                      setUserMenuOpen(false);
                      signOut({ callbackUrl: '/' });
                    }}
                    className="w-full flex items-center gap-2 px-4 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 border-t border-stone-100 text-left mt-1"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/auth/login"
                className="text-xs font-bold text-teal-800 hover:text-teal-900 px-3 py-2 rounded-xl transition-colors"
              >
                Sign In
              </Link>
              <Link
                href="/auth/register"
                className="bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs px-4 py-2 rounded-xl shadow-sm transition-all"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
