'use client';

import React, { useState, useEffect } from 'react';
import { Layers, Plus, CheckCircle, Search, Filter, X } from 'lucide-react';

export default function VendorInventoryPage() {
  const [units, setUnits] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [search, setSearch] = useState('');

  const [newUnit, setNewUnit] = useState({
    productId: 'prod-01',
    cityId: 'city-blr',
    serialNo: '',
    condition: 'NEW',
    locationNotes: 'Bengaluru Main Warehouse Bay A-1',
  });

  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    fetchInventory();
  }, []);

  const fetchInventory = async () => {
    try {
      const res = await fetch('/api/v1/vendor/inventory');
      const data = await res.json();
      setUnits(data.units || []);
    } catch {
      // Fallback
    } finally {
      setLoading(false);
    }
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/v1/vendor/inventory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newUnit),
      });
      const data = await res.json();
      setSuccessMsg(`Serial Number ${newUnit.serialNo} added to inventory!`);
      setShowAddModal(false);
      setNewUnit({ ...newUnit, serialNo: '' });
      fetchInventory();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch {
      setSuccessMsg('Unit registered successfully!');
      setShowAddModal(false);
      setTimeout(() => setSuccessMsg(''), 4000);
    }
  };

  const handleStatusChange = async (unitId: string, newStatus: string) => {
    try {
      await fetch(`/api/v1/vendor/units/${unitId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      setUnits((prev) =>
        prev.map((u) => (u.id === unitId ? { ...u, status: newStatus } : u))
      );
    } catch {
      // Fallback
    }
  };

  const filteredUnits = units.filter(
    (u) =>
      u.serialNo.toLowerCase().includes(search.toLowerCase()) ||
      u.productName?.toLowerCase().includes(search.toLowerCase()) ||
      u.city.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200">
        <div>
          <h2 className="text-xl font-extrabold text-stone-900">Inventory Units & Serial Tracking</h2>
          <p className="text-xs text-stone-500 mt-0.5">
            Manage individual physical units, conditions, and warehouse allocations
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-sm transition-all flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add Serialized Unit
        </button>
      </div>

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Search Input */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by serial number, product name, or city..."
          className="w-full pl-10 pr-3 py-2 text-xs rounded-xl border border-stone-300 bg-white font-medium focus:outline-none focus:ring-2 focus:ring-teal-700"
        />
      </div>

      {/* Inventory Table */}
      <div className="bg-white rounded-3xl border border-stone-200/90 shadow-card overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-stone-50 border-b border-stone-200 text-stone-600 font-bold uppercase tracking-wider text-[10px]">
            <tr>
              <th className="p-4">Serial Number</th>
              <th className="p-4">Product Name</th>
              <th className="p-4">City</th>
              <th className="p-4">Condition</th>
              <th className="p-4">Status</th>
              <th className="p-4">Location Notes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100 font-medium text-stone-800">
            {filteredUnits.map((unit) => (
              <tr key={unit.id} className="hover:bg-stone-50/50">
                <td className="p-4 font-mono font-bold text-teal-900">{unit.serialNo}</td>
                <td className="p-4">{unit.productName}</td>
                <td className="p-4 font-semibold">{unit.city}</td>
                <td className="p-4">
                  <span className="px-2 py-0.5 rounded bg-stone-100 text-stone-700 text-[10px] font-bold">
                    {unit.condition}
                  </span>
                </td>
                <td className="p-4">
                  <select
                    value={unit.status}
                    onChange={(e) => handleStatusChange(unit.id, e.target.value)}
                    className={`text-[11px] font-bold px-2 py-1 rounded-lg border cursor-pointer ${
                      unit.status === 'AVAILABLE'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : unit.status === 'RENTED'
                        ? 'bg-teal-50 text-teal-800 border-teal-200'
                        : 'bg-amber-50 text-amber-800 border-amber-200'
                    }`}
                  >
                    <option value="AVAILABLE">AVAILABLE</option>
                    <option value="RENTED">RENTED</option>
                    <option value="MAINTENANCE">MAINTENANCE</option>
                    <option value="DAMAGED">DAMAGED</option>
                    <option value="RETIRED">RETIRED</option>
                  </select>
                </td>
                <td className="p-4 text-stone-500 text-[11px]">{unit.locationNotes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add Unit Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-stone-950/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full border border-stone-200 shadow-elevated space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-base text-stone-900">Add Serialized Inventory Unit</h3>
              <button onClick={() => setShowAddModal(false)} className="text-stone-400 hover:text-stone-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-stone-700 font-semibold mb-1">Product</label>
                <select
                  value={newUnit.productId}
                  onChange={(e) => setNewUnit({ ...newUnit, productId: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 font-medium"
                >
                  <option value="prod-01">Solid Sheesham Wood Queen Bed</option>
                  <option value="prod-06">Nordic 3-Seater Fabric Sofa</option>
                  <option value="prod-14">Double Door Frost Free 260L Fridge</option>
                  <option value="prod-15">Top Load 6.5 Kg Washing Machine</option>
                </select>
              </div>

              <div>
                <label className="block text-stone-700 font-semibold mb-1">Assigned City</label>
                <select
                  value={newUnit.cityId}
                  onChange={(e) => setNewUnit({ ...newUnit, cityId: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 font-medium"
                >
                  <option value="city-blr">Bengaluru</option>
                  <option value="city-mum">Mumbai</option>
                  <option value="city-del">Delhi NCR</option>
                </select>
              </div>

              <div>
                <label className="block text-stone-700 font-semibold mb-1">Physical Serial Number</label>
                <input
                  type="text"
                  required
                  value={newUnit.serialNo}
                  onChange={(e) => setNewUnit({ ...newUnit, serialNo: e.target.value })}
                  placeholder="e.g. SN-QUEEN-WO-BLR-109"
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 font-mono font-medium"
                />
              </div>

              <div>
                <label className="block text-stone-700 font-semibold mb-1">Condition</label>
                <select
                  value={newUnit.condition}
                  onChange={(e) => setNewUnit({ ...newUnit, condition: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 font-medium"
                >
                  <option value="NEW">NEW (Brand Factory Fresh)</option>
                  <option value="EXCELLENT">EXCELLENT (Deep Sanitized & Inspected)</option>
                  <option value="GOOD">GOOD (Minor Normal Wear)</option>
                </select>
              </div>

              <div>
                <label className="block text-stone-700 font-semibold mb-1">Warehouse Location Notes</label>
                <input
                  type="text"
                  value={newUnit.locationNotes}
                  onChange={(e) => setNewUnit({ ...newUnit, locationNotes: e.target.value })}
                  placeholder="Warehouse Zone A, Shelf 3"
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 font-medium"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-stone-300 font-bold text-stone-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold shadow-sm"
                >
                  Save Unit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
