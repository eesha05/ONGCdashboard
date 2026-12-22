import React from 'react';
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
import { Users, MapPin, Activity } from 'lucide-react';

const STATUS_COLORS = {
  Planned: '#6366f1',
  Attended: '#10b981',
  Cancelled: '#ef4444',
};

export default function ParticipantAnalytics({ analytics }) {
  const {
    totalNominations = 0,
    engagementStatus = [],
    byDesignation = [],
    byRegion = [],
  } = analytics || {};

  return (
    <div className="space-y-6">
      {/* Engagement Status */}
      <div className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-sm">
        <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
          <div>
            <div className="flex items-center gap-2 text-slate-800 font-semibold text-base">
              <Activity className="w-4 h-4 text-indigo-600" />
              <span>Engagement Status</span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Real-time breakdown of Planned, Attended, and Cancelled nominations ({totalNominations} total).
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={engagementStatus}
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {engagementStatus.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={STATUS_COLORS[entry.name] || '#94a3b8'}
                    />
                  ))}
                </Pie>
                <Tooltip formatter={(val, name) => [`${val} nominations`, name]} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {engagementStatus.map((item) => (
              <div
                key={item.name}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-center"
              >
                <div
                  className="text-2xl font-extrabold"
                  style={{ color: STATUS_COLORS[item.name] || '#0f172a' }}
                >
                  {item.value}
                </div>
                <div className="text-xs font-semibold text-slate-600 mt-1">{item.name}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Nominations by Designation */}
      <div className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-sm">
        <div className="flex items-center gap-2 text-slate-800 font-semibold text-base mb-4">
          <Users className="w-4 h-4 text-violet-600" />
          <span>Nominations by Designation</span>
        </div>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={byDesignation} margin={{ top: 10, right: 20, left: 0, bottom: 20 }}>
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
              <Tooltip formatter={(value) => [`${value} nominations`, 'Count']} />
              <Bar dataKey="value" fill="#7c3aed" radius={[6, 6, 0, 0]} maxBarSize={48} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Regional Participant Distribution */}
      <div className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-sm">
        <div className="flex items-center gap-2 text-slate-800 font-semibold text-base mb-4">
          <MapPin className="w-4 h-4 text-orange-500" />
          <span>Regional Participant Distribution</span>
        </div>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={byRegion} margin={{ top: 10, right: 20, left: 0, bottom: 20 }}>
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
              <Tooltip formatter={(value) => [`${value} participants`, 'Count']} />
              <Bar dataKey="value" fill="#ea580c" radius={[6, 6, 0, 0]} maxBarSize={48} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
