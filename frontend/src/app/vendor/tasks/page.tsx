'use client';

import React, { useState, useEffect } from 'react';
import { Truck, RotateCcw, CheckCircle, MapPin, Phone, User } from 'lucide-react';

export default function VendorTasksPage() {
  const [tasks, setTasks] = useState<any[]>([]);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const res = await fetch('/api/v1/vendor/tasks');
      const data = await res.json();
      setTasks(data);
    } catch {
      // Fallback
    }
  };

  const updateStatus = async (taskId: string, newStatus: string) => {
    try {
      await fetch('/api/v1/vendor/tasks', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ taskId, status: newStatus }),
      });
      setTasks((prev) =>
        prev.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t))
      );
    } catch {
      // Fallback
    }
  };

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-stone-200">
        <h2 className="text-xl font-extrabold text-stone-900">Delivery & Return Pickups Dispatcher</h2>
        <p className="text-xs text-stone-500 mt-0.5">
          Coordinate logistics teams for 24-hr doorstep setup and inspection pickups
        </p>
      </div>

      <div className="space-y-4">
        {tasks.map((task) => (
          <div
            key={task.id}
            className="bg-white rounded-3xl p-6 border border-stone-200/90 shadow-card space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span
                  className={`px-2.5 py-1 rounded-xl text-xs font-bold border flex items-center gap-1.5 ${
                    task.taskType === 'DELIVERY'
                      ? 'bg-teal-50 text-teal-800 border-teal-200'
                      : 'bg-amber-50 text-amber-800 border-amber-200'
                  }`}
                >
                  {task.taskType === 'DELIVERY' ? <Truck className="w-3.5 h-3.5" /> : <RotateCcw className="w-3.5 h-3.5" />}
                  {task.taskType}
                </span>
                <span className="text-xs font-bold text-stone-400">#{task.rentalNumber}</span>
              </div>

              {/* Status Switcher */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-stone-500">Status:</span>
                <select
                  value={task.status}
                  onChange={(e) => updateStatus(task.id, e.target.value)}
                  className={`text-xs font-bold px-3 py-1.5 rounded-xl border cursor-pointer ${
                    task.status === 'COMPLETED'
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : task.status === 'IN_TRANSIT'
                      ? 'bg-blue-50 text-blue-800 border-blue-200'
                      : 'bg-stone-50 text-stone-800 border-stone-200'
                  }`}
                >
                  <option value="PENDING">PENDING</option>
                  <option value="ASSIGNED">ASSIGNED</option>
                  <option value="IN_TRANSIT">IN TRANSIT</option>
                  <option value="COMPLETED">COMPLETED</option>
                </select>
              </div>
            </div>

            <div className="text-xs space-y-1">
              <h4 className="font-extrabold text-sm text-stone-900">{task.productName}</h4>
              <p className="font-mono text-teal-800 font-bold">Serial No: {task.serialNo}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-stone-50 rounded-2xl text-xs border border-stone-200">
              <div className="space-y-1">
                <span className="flex items-center gap-1 text-stone-500">
                  <User className="w-3.5 h-3.5" /> Customer: <b>{task.customerName}</b>
                </span>
                <span className="flex items-center gap-1 text-stone-500">
                  <Phone className="w-3.5 h-3.5" /> Contact: <b>{task.phone}</b>
                </span>
              </div>
              <div className="space-y-1">
                <span className="flex items-center gap-1 text-stone-500">
                  <MapPin className="w-3.5 h-3.5 text-teal-700" /> Address:
                </span>
                <p className="text-stone-800 font-medium pl-4">{task.address}</p>
              </div>
            </div>

            {task.notes && (
              <p className="text-[11px] text-stone-500 italic">Note: &ldquo;{task.notes}&rdquo;</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
