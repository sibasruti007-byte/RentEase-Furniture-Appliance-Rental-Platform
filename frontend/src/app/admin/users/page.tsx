'use client';

import React, { useState, useEffect } from 'react';
import { Users, Search, ShieldCheck, Mail, Phone, Calendar } from 'lucide-react';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  useEffect(() => {
    fetchUsers();
  }, [roleFilter]);

  const fetchUsers = async () => {
    try {
      const url = roleFilter ? `/api/v1/admin/users?role=${roleFilter}` : '/api/v1/admin/users';
      const res = await fetch(url);
      const data = await res.json();
      setUsers(data.users || []);
    } catch {
      // Fallback
    }
  };

  const filtered = users.filter((u) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200">
        <div>
          <h2 className="text-xl font-extrabold text-stone-900">User & Access Management</h2>
          <p className="text-xs text-stone-500 mt-0.5">
            View registered tenants, verified vendor profiles, and system administrators
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="text-xs font-bold px-3 py-2 rounded-xl border border-stone-300 bg-white"
          >
            <option value="">All Roles</option>
            <option value="CUSTOMER">Customers Only</option>
            <option value="VENDOR">Vendors Only</option>
            <option value="ADMIN">Admins Only</option>
          </select>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or email address..."
          className="w-full pl-10 pr-3 py-2 text-xs rounded-xl border border-stone-300 bg-white font-medium focus:outline-none focus:ring-2 focus:ring-purple-700"
        />
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-3xl border border-stone-200/90 shadow-card overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-stone-50 border-b border-stone-200 text-stone-600 font-bold uppercase tracking-wider text-[10px]">
            <tr>
              <th className="p-4">User</th>
              <th className="p-4">Role</th>
              <th className="p-4">Phone</th>
              <th className="p-4">Active Rentals / Orders</th>
              <th className="p-4">Joined Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100 font-medium text-stone-800">
            {filtered.map((u) => (
              <tr key={u.id} className="hover:bg-stone-50/50">
                <td className="p-4">
                  <div className="font-bold text-stone-900">{u.name}</div>
                  <div className="text-[11px] text-stone-500">{u.email}</div>
                </td>
                <td className="p-4">
                  <span
                    className={`px-2.5 py-0.5 rounded-lg text-[10px] font-bold border ${
                      u.role === 'ADMIN'
                        ? 'bg-purple-50 text-purple-800 border-purple-200'
                        : u.role === 'VENDOR'
                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                        : 'bg-teal-50 text-teal-800 border-teal-200'
                    }`}
                  >
                    {u.role}
                  </span>
                </td>
                <td className="p-4 font-mono text-stone-600">{u.phone || 'N/A'}</td>
                <td className="p-4 font-bold text-teal-900">
                  {u._count?.rentals || 0} Rentals • {u._count?.orders || 0} Orders
                </td>
                <td className="p-4 text-stone-500 text-[11px]">
                  {new Date(u.createdAt).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
