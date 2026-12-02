import React from 'react';
import Link from 'next/link';
import { ShieldCheck, Truck, RotateCcw, Wrench } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-stone-900 text-stone-300 pt-14 pb-20 md:pb-12 border-t border-stone-800">
      {/* RentEase Value Props */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 border-b border-stone-800 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 rounded-2xl bg-stone-800 flex items-center justify-center mb-3 text-amber-400">
            <Truck className="w-6 h-6" />
          </div>
          <h4 className="font-bold text-sm text-white">Free Doorstep Delivery</h4>
          <p className="text-xs text-stone-400 mt-1">Free 24-hr setup & assembly included</p>
        </div>
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 rounded-2xl bg-stone-800 flex items-center justify-center mb-3 text-teal-400">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h4 className="font-bold text-sm text-white">100% Refundable Deposit</h4>
          <p className="text-xs text-stone-400 mt-1">Returned promptly upon rental close</p>
        </div>
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 rounded-2xl bg-stone-800 flex items-center justify-center mb-3 text-amber-400">
            <Wrench className="w-6 h-6" />
          </div>
          <h4 className="font-bold text-sm text-white">Free Maintenance</h4>
          <p className="text-xs text-stone-400 mt-1">Anytime repair and annual deep cleaning</p>
        </div>
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 rounded-2xl bg-stone-800 flex items-center justify-center mb-3 text-teal-400">
            <RotateCcw className="w-6 h-6" />
          </div>
          <h4 className="font-bold text-sm text-white">Easy Relocation</h4>
          <p className="text-xs text-stone-400 mt-1">Moving homes? We move your rented goods free</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 grid grid-cols-1 md:grid-cols-5 gap-8">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-xl bg-teal-600 flex items-center justify-center text-white font-bold text-lg">
              R
            </div>
            <span className="font-extrabold text-xl tracking-tight text-white font-sans">
              Rent<span className="text-amber-400">Ease</span>
            </span>
          </div>
          <p className="text-xs text-stone-400 leading-relaxed max-w-sm">
            India&apos;s leading furniture and appliance monthly rental platform. Designed for modern students and working professionals seeking affordable flexibility without moving hassles.
          </p>
          <div className="mt-4 text-xs text-stone-500">
            Operating in Bengaluru, Mumbai, Delhi NCR, Pune & Hyderabad.
          </div>
        </div>

        <div>
          <h4 className="font-bold text-xs uppercase tracking-wider text-white mb-3">Furniture</h4>
          <ul className="space-y-2 text-xs text-stone-400">
            <li><Link href="/catalog?category=beds-mattresses" className="hover:text-amber-400">Beds & Mattresses</Link></li>
            <li><Link href="/catalog?category=sofas-seating" className="hover:text-amber-400">Sofas & Couches</Link></li>
            <li><Link href="/catalog?category=study-workstations" className="hover:text-amber-400">Study Desks & Chairs</Link></li>
            <li><Link href="/catalog?category=dining-furniture" className="hover:text-amber-400">Dining Sets</Link></li>
            <li><Link href="/catalog?category=wardrobes-storage" className="hover:text-amber-400">Wardrobes</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold text-xs uppercase tracking-wider text-white mb-3">Appliances</h4>
          <ul className="space-y-2 text-xs text-stone-400">
            <li><Link href="/catalog?category=refrigerators" className="hover:text-amber-400">Refrigerators</Link></li>
            <li><Link href="/catalog?category=washing-machines" className="hover:text-amber-400">Washing Machines</Link></li>
            <li><Link href="/catalog?category=televisions" className="hover:text-amber-400">Smart TVs</Link></li>
            <li><Link href="/catalog?category=air-conditioners" className="hover:text-amber-400">Air Conditioners</Link></li>
            <li><Link href="/catalog?category=kitchen-appliances" className="hover:text-amber-400">Microwaves & Purifiers</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold text-xs uppercase tracking-wider text-white mb-3">Company</h4>
          <ul className="space-y-2 text-xs text-stone-400">
            <li><Link href="/about" className="hover:text-amber-400">About Us</Link></li>
            <li><Link href="/dashboard/maintenance" className="hover:text-amber-400">Raise Ticket</Link></li>
            <li><Link href="/terms" className="hover:text-amber-400">Terms of Rental</Link></li>
            <li><Link href="/privacy" className="hover:text-amber-400">Privacy Policy</Link></li>
            <li><Link href="/admin" className="text-stone-500 hover:text-stone-300">Admin Portal</Link></li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 pt-6 border-t border-stone-800 text-center text-xs text-stone-500">
        © {new Date().getFullYear()} RentEase Technologies Private Limited. All rights reserved. Made for urban living in India.
      </div>
    </footer>
  );
};
