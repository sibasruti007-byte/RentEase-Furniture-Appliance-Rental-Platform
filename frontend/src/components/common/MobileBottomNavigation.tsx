'use client';

import React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Home, Compass, Package, ShoppingCart, User } from 'lucide-react';
import { useCart } from '@/context/CartContext';

interface TabItem {
  id: string;
  label: string;
  href: string;
  icon: React.ElementType;
  badge?: number;
}

export const MobileBottomNavigation: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { totalCount, isHydrated } = useCart();

  const tabs: TabItem[] = [
    { id: 'home', label: 'Home', href: '/', icon: Home },
    { id: 'catalog', label: 'Browse', href: '/catalog', icon: Compass },
    {
      id: 'cart',
      label: 'Cart',
      href: '/cart',
      icon: ShoppingCart,
      badge: isHydrated && totalCount > 0 ? totalCount : undefined,
    },
    { id: 'rentals', label: 'Rentals', href: '/dashboard/rentals', icon: Package },
    { id: 'profile', label: 'Profile', href: '/dashboard', icon: User },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur-md border-t border-stone-200 px-2 py-1.5 z-50 flex items-center justify-around safe-area-bottom shadow-lg">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = tab.href === '/' ? pathname === '/' : pathname.startsWith(tab.href);
        return (
          <button
            key={tab.id}
            onClick={() => router.push(tab.href)}
            className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors relative min-h-[44px] ${
              isActive ? 'text-teal-700 font-bold' : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            <div className="relative">
              <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5px]' : 'stroke-2'}`} />
              {tab.badge && (
                <span className="absolute -top-1.5 -right-2.5 bg-amber-500 text-stone-950 text-[10px] font-bold px-1.5 py-0.2 rounded-full leading-tight">
                  {tab.badge}
                </span>
              )}
            </div>
            <span className="text-[11px] mt-1">{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
