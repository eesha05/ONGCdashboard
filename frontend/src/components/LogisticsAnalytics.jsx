import React, { useMemo, useState } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import { SlidersHorizontal, Clock, BarChart3, MapPin, Globe, ExternalLink } from 'lucide-react';

const MODALITY_COLORS = ['#10b981', '#3b82f6'];

function formatINR(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function LogisticsAnalytics({ trainings }) {
  const [costPerCourse, setCostPerCourse] = useState(100000);

  const totalExpenditure = trainings.length * costPerCourse;

  const modalityData = useMemo(() => {
    let online = 0;
    let offline = 0;
    for (const t of trainings) {
      if (String(t.method).toLowerCase() === 'online') online++;
      else offline++;
    }
    const total = trainings.length || 1;
    return [
      { name: 'Offline', value: offline, pct: Math.round((offline / total) * 100) },
      { name: 'Online', value: online, pct: Math.round((online / total) * 100) },
    ];
  }, [trainings]);

  const vendorData = useMemo(() => {
    const counts = {};
    for (const t of trainings) {
      const v = t.vendor || 'Unknown';
      counts[v] = (counts[v] || 0) + 1;
    }
    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [trainings]);

  const locationData = useMemo(() => {
    const counts = {};
    for (const t of trainings) {
      const loc = t.venue || 'Unknown';
      counts[loc] = (counts[loc] || 0) + 1;
    }
    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [trainings]);

  return (
    <div className="space-y-6">
      {/* Top Grid: Expenditure Simulator + Delivery Modalities + Corporate Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Logistics Expenditure Simulator */}
        <div className="lg:col-span-4 rounded-2xl bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-700 p-6 text-white shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-violet-100 text-sm font-semibold">
              <SlidersHorizontal className="w-4 h-4" />
              <span>Logistics Expenditure Simulator</span>
            </div>
            <p className="text-xs text-violet-200 mt-1.5">
              Calculated dynamically against {trainings.length} active database records.
            </p>
          </div>

          <div className="my-6">
            <div className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              {formatINR(totalExpenditure)}
            </div>
          </div>

          <div>
            <input
              type="range"
              min={50000}
              max={1000000}
              step={25000}
              value={costPerCourse}
              onChange={(e) => setCostPerCourse(Number(e.target.value))}
              aria-label="Cost per course slider"
              className="w-full accent-white cursor-pointer"
            />
            <div className="flex items-center justify-between text-[11px] text-violet-200 mt-1.5 font-medium">
              <span>₹50K</span>
              <span className="text-white font-semibold">
                Cost Per Course: {formatINR(costPerCourse)}
              </span>
              <span>₹10L</span>
            </div>
          </div>
        </div>

        {/* Delivery Modalities Donut Chart */}
        <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200/80 p-6 shadow-sm flex flex-col">
          <div className="flex items-center gap-2 text-slate-800 font-semibold text-base">
            <Clock className="w-4 h-4 text-emerald-600" />
            <span>Delivery Modalities</span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Distribution of online vs. offline execution.
          </p>

          <div className="flex-1 min-h-[200px] flex items-center justify-center mt-2">
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={modalityData}
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={82}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {modalityData.map((entry, idx) => (
                    <Cell key={entry.name} fill={MODALITY_COLORS[idx % MODALITY_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value, name, props) => [
                    `${value} tracks (${props.payload.pct}%)`,
                    name,
                  ]}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="flex items-center justify-center gap-6 pt-2 border-t border-slate-100">
            {modalityData.map((item, idx) => (
              <div key={item.name} className="flex items-center gap-2 text-xs">
                <span
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: MODALITY_COLORS[idx % MODALITY_COLORS.length] }}
                />
                <span className="font-medium text-slate-700">{item.name}:</span>
                <span className="font-bold text-slate-900">
                  {item.value} ({item.pct}%)
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Corporate Update + ONGC Portal Card */}
        <div className="lg:col-span-3 flex flex-col gap-4">
          <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-sm flex-1 flex flex-col justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Corporate Update
              </span>
              <h3 className="text-sm font-bold text-slate-900 mt-3">Energy Independence</h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Discover ONGC&apos;s latest roadmap to a sustainable energy future.
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-emerald-900 p-5 text-white shadow-sm">
            <div className="flex items-center gap-2 font-semibold text-sm">
              <Globe className="w-4 h-4 text-emerald-300" />
              <span>ONGC Corporate Portal</span>
            </div>
            <p className="text-[11px] text-emerald-200 mt-1.5 leading-relaxed">
              Access official circulars, press releases, and global enterprise resources.
            </p>
            <a
              href="https://ongcindia.com"
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold bg-emerald-700 hover:bg-emerald-600 px-3 py-1.5 rounded-lg transition"
            >
              <span>Visit ongcindia.com</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>

      {/* Vendor Distribution Overview */}
      <div className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-sm">
        <div className="flex items-center gap-2 text-slate-800 font-semibold text-base mb-4">
          <BarChart3 className="w-4 h-4 text-violet-600" />
          <span>Vendor Distribution Overview</span>
        </div>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={vendorData} margin={{ top: 10, right: 20, left: 0, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 11, fill: '#64748b' }}
                axisLine={{ stroke: '#e2e8f0' }}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 11, fill: '#64748b' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: '#f8fafc' }}
                formatter={(value) => [`${value} tracks`, 'Allocated']}
              />
              <Bar dataKey="value" fill="#7c3aed" radius={[6, 6, 0, 0]} maxBarSize={48} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Training Locations Hub */}
      <div className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-sm">
        <div className="flex items-center gap-2 text-slate-800 font-semibold text-base mb-4">
          <MapPin className="w-4 h-4 text-rose-600" />
          <span>Training Locations Hub</span>
        </div>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={locationData} margin={{ top: 10, right: 20, left: 0, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 11, fill: '#64748b' }}
                axisLine={{ stroke: '#e2e8f0' }}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 11, fill: '#64748b' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: '#f8fafc' }}
                formatter={(value) => [`${value} tracks`, 'Tracks']}
              />
              <Bar dataKey="value" fill="#ef4444" radius={[6, 6, 0, 0]} maxBarSize={48} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
