import React, { useMemo, useState } from 'react';
import * as XLSX from 'xlsx';
import { Search, Mail, Phone, MapPin, FileSpreadsheet, FileText } from 'lucide-react';

const STATUS_BADGE = {
  Planned: 'bg-indigo-50 text-indigo-700',
  Attended: 'bg-emerald-50 text-emerald-700',
  Cancelled: 'bg-rose-50 text-rose-700',
};

export default function EmployeeDirectory({ nominations }) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return nominations.filter((n) => {
      if (statusFilter !== 'All' && n.status !== statusFilter) return false;
      if (!q) return true;
      return (
        n.name.toLowerCase().includes(q) ||
        n.cpf.toLowerCase().includes(q) ||
        n.designation.toLowerCase().includes(q) ||
        n.region.toLowerCase().includes(q) ||
        n.track_id.toLowerCase().includes(q)
      );
    });
  }, [nominations, search, statusFilter]);

  const handleExport = (type) => {
    const rows = filtered.map((n) => ({
      'Employee Name': n.name,
      'CPF / ID': n.cpf,
      Designation: n.designation,
      Region: n.region,
      'Track ID': n.track_id,
      'Training Program': n.course_name,
      Status: n.status,
      Email: n.email || '',
      Phone: n.phone || '',
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Employee Directory');
    if (type === 'csv') {
      XLSX.writeFile(wb, 'ONGC_Employee_Directory.csv', { bookType: 'csv' });
    } else {
      XLSX.writeFile(wb, 'ONGC_Employee_Directory.xlsx');
    }
  };

  return (
    <div className="rounded-2xl bg-white border border-slate-200/80 shadow-sm overflow-hidden">
      <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Employee Nominations Directory</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Master list of all employee training allocations ({filtered.length} records).
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleExport('csv')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5 text-slate-500" />
            CSV
          </button>
          <button
            type="button"
            onClick={() => handleExport('xlsx')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-200 bg-emerald-50 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 transition cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
            Excel
          </button>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="px-6 py-3.5 bg-slate-50/60 border-b border-slate-100 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, CPF, role, region, or track..."
            className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-4 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by attendance status"
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-violet-500"
        >
          <option value="All">All Statuses</option>
          <option value="Planned">Planned</option>
          <option value="Attended">Attended</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <th className="px-6 py-3.5">Employee Info</th>
              <th className="px-6 py-3.5">Role &amp; Location</th>
              <th className="px-6 py-3.5">Training Program</th>
              <th className="px-6 py-3.5">Track ID</th>
              <th className="px-6 py-3.5">Status</th>
              <th className="px-6 py-3.5 text-right">Contact</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-10 text-center text-slate-400">
                  No employee nominations match your filter.
                </td>
              </tr>
            ) : (
              filtered.map((n) => {
                const hasEmail = Boolean(n.email && n.email.includes('@'));
                const hasPhone = Boolean(n.phone && n.phone.length >= 6);
                return (
                  <tr key={n.id} className="hover:bg-slate-50/80 transition">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-900">{n.name}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">CPF: {n.cpf}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-800">{n.designation}</div>
                      <div className="inline-flex items-center gap-1 text-[11px] text-slate-500 mt-0.5">
                        <MapPin className="w-3 h-3 text-rose-400" />
                        {n.region}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-700 max-w-xs">
                      {n.course_name || '—'}
                    </td>
                    <td className="px-6 py-4 font-bold text-rose-600 whitespace-nowrap">
                      {n.track_id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          STATUS_BADGE[n.status] || 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {n.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        {hasEmail ? (
                          <a
                            href={`mailto:${n.email}`}
                            title={`Email ${n.email}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-medium transition"
                          >
                            <Mail className="w-3 h-3" />
                            Email
                          </a>
                        ) : (
                          <span
                            title="No email in dataset"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-100 text-slate-400 cursor-not-allowed"
                          >
                            <Mail className="w-3 h-3" />
                            N/A
                          </span>
                        )}
                        {hasPhone ? (
                          <a
                            href={`tel:${n.phone}`}
                            title={`Call ${n.phone}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-medium transition"
                          >
                            <Phone className="w-3 h-3" />
                            Call
                          </a>
                        ) : (
                          <span
                            title="No phone in dataset"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-100 text-slate-400 cursor-not-allowed"
                          >
                            <Phone className="w-3 h-3" />
                            N/A
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
