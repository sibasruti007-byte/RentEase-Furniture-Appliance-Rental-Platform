'use client';

import React from 'react';
import { MapPin, CheckCircle, ShieldCheck } from 'lucide-react';
import { MOCK_CITIES, MOCK_SERVICE_AREAS } from '@/server/mock-data/products';

export default function AdminServiceAreasPage() {
  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-stone-200">
        <h2 className="text-xl font-extrabold text-stone-900">Cities & Pincode Serviceability</h2>
        <p className="text-xs text-stone-500 mt-0.5">
          Active metro service territories and 6-digit delivery PIN codes
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {MOCK_CITIES.slice(0, 3).map((city) => {
          const areas = MOCK_SERVICE_AREAS.filter((a) => a.city === city.name);
          return (
            <div
              key={city.id}
              className="bg-white rounded-3xl p-5 border border-stone-200/90 shadow-card space-y-4"
            >
              <div className="flex items-center justify-between pb-2 border-b border-stone-100">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-teal-700" />
                  <h3 className="font-extrabold text-base text-stone-900">{city.name}</h3>
                </div>
                <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 text-[10px] font-bold border border-emerald-200">
                  Active
                </span>
              </div>

              <div className="space-y-2 text-xs">
                <span className="text-stone-400 text-[10px] uppercase font-bold tracking-wider">
                  Serviceable PIN Codes ({areas.length})
                </span>
                <div className="space-y-1.5">
                  {areas.map((a) => (
                    <div
                      key={a.pincode}
                      className="p-2.5 rounded-xl bg-stone-50 flex items-center justify-between border border-stone-200/60"
                    >
                      <span className="font-mono font-bold text-teal-900">{a.pincode}</span>
                      <span className="text-stone-600 text-[11px] font-medium">{a.areaName}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
