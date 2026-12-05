'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { MOCK_PRODUCTS } from '@/server/mock-data/products';

export interface CartItem {
  id: string;
  productId: string;
  title: string;
  slug?: string;
  image: string;
  tenureMonths: 3 | 6 | 12;
  monthlyRent: number;
  securityDeposit: number;
  quantity: number;
}

interface AddItemInput {
  productId: string;
  title: string;
  slug?: string;
  image: string;
  tenureMonths: 3 | 6 | 12;
  monthlyRent: number;
  securityDeposit: number;
  quantity?: number;
}

interface CartContextType {
  items: CartItem[];
  addItem: (item: AddItemInput) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, delta: number) => void;
  updateTenure: (id: string, newTenure: 3 | 6 | 12, newRent?: number) => void;
  clearCart: () => void;
  totalCount: number;
  totalMonthlyRent: number;
  totalSecurityDeposit: number;
  deliveryFee: number;
  gstAmount: number;
  grandTotalDueNow: number;
  isHydrated: boolean;
}

const DEFAULT_INITIAL_ITEMS: CartItem[] = [
  {
    id: 'prod-01-12M',
    productId: 'prod-01',
    title: 'Solid Sheesham Wood Queen Bed with Storage',
    slug: 'queen-wood-bed-storage',
    image: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=800&q=80',
    tenureMonths: 12,
    monthlyRent: 849,
    securityDeposit: 1500,
    quantity: 1,
  },
  {
    id: 'prod-14-12M',
    productId: 'prod-14',
    title: 'Double Door Frost Free 260L 3-Star Smart Fridge',
    slug: 'double-door-frost-free-260l-fridge',
    image: 'https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?auto=format&fit=crop&w=800&q=80',
    tenureMonths: 12,
    monthlyRent: 1049,
    securityDeposit: 2000,
    quantity: 1,
  },
];

const CART_STORAGE_KEY = 'rentease_cart_items_v1';

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>(DEFAULT_INITIAL_ITEMS);
  const [isHydrated, setIsHydrated] = useState(false);

  // Hydrate from localStorage once mounted on client
  useEffect(() => {
    try {
      const stored = localStorage.getItem(CART_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setItems(parsed);
        }
      } else {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(DEFAULT_INITIAL_ITEMS));
      }
    } catch {
      // Ignore storage errors in private mode
    }
    setIsHydrated(true);
  }, []);

  // Save to localStorage on changes after hydration
  const saveItems = (newItems: CartItem[]) => {
    setItems(newItems);
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(newItems));
    } catch {
      // Ignore storage errors
    }
  };

  const addItem = (input: AddItemInput) => {
    const qtyToAdd = input.quantity && input.quantity > 0 ? input.quantity : 1;
    const itemKey = `${input.productId}-${input.tenureMonths}M`;

    setItems((prev) => {
      const existingIndex = prev.findIndex(
        (i) => i.productId === input.productId && i.tenureMonths === input.tenureMonths
      );

      let next: CartItem[];
      if (existingIndex > -1) {
        next = prev.map((item, idx) =>
          idx === existingIndex ? { ...item, quantity: item.quantity + qtyToAdd } : item
        );
      } else {
        const newItem: CartItem = {
          id: itemKey,
          productId: input.productId,
          title: input.title,
          slug: input.slug,
          image: input.image,
          tenureMonths: input.tenureMonths,
          monthlyRent: input.monthlyRent,
          securityDeposit: input.securityDeposit,
          quantity: qtyToAdd,
        };
        next = [newItem, ...prev];
      }

      try {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const removeItem = (id: string) => {
    setItems((prev) => {
      const next = prev.filter((i) => i.id !== id);
      try {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const updateQuantity = (id: string, delta: number) => {
    setItems((prev) => {
      const next = prev
        .map((item) => {
          if (item.id === id) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[];

      try {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const updateTenure = (id: string, newTenure: 3 | 6 | 12, newRent?: number) => {
    setItems((prev) => {
      const next = prev.map((item) => {
        if (item.id === id) {
          const tenureKey = `${newTenure}M` as '3M' | '6M' | '12M';
          const catalogProduct = MOCK_PRODUCTS.find((p) => p.id === item.productId);
          const rent =
            newRent !== undefined
              ? newRent
              : catalogProduct?.prices?.[tenureKey]?.rent ??
                (newTenure === 3
                  ? Math.round(item.monthlyRent * 1.15)
                  : newTenure === 6
                  ? Math.round(item.monthlyRent * 1.04)
                  : item.monthlyRent);
          return {
            ...item,
            id: `${item.productId}-${newTenure}M`,
            tenureMonths: newTenure,
            monthlyRent: rent,
          };
        }
        return item;
      });

      try {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const clearCart = () => {
    saveItems([]);
  };

  // Calculations
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalMonthlyRent = items.reduce((sum, item) => sum + item.monthlyRent * item.quantity, 0);
  const totalSecurityDeposit = items.reduce((sum, item) => sum + item.securityDeposit * item.quantity, 0);
  const deliveryFee = totalMonthlyRent >= 1000 || items.length === 0 ? 0 : 299;
  const gstAmount = Math.round(totalMonthlyRent * 0.18);
  const grandTotalDueNow = totalMonthlyRent + totalSecurityDeposit + deliveryFee + gstAmount;

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        updateTenure,
        clearCart,
        totalCount,
        totalMonthlyRent,
        totalSecurityDeposit,
        deliveryFee,
        gstAmount,
        grandTotalDueNow,
        isHydrated,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
