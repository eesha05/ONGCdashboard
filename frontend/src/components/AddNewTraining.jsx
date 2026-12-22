import React, { useRef, useState } from 'react';
import * as XLSX from 'xlsx';
import { Upload, PlusCircle, CheckCircle2, AlertCircle } from 'lucide-react';
import { api } from '../services/api';

export default function AddNewTraining({ onTrackAdded }) {
  const fileInputRef = useRef(null);
  const [form, setForm] = useState({
    track_id: '',
    course_name: '',
    vendor: '',
    method: 'Offline',
    venue: '',
    date_from: '',
  });
  const [status, setStatus] = useState({ type: '', message: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: '', message: '' });

    if (
      !form.track_id.trim() ||
      !form.course_name.trim() ||
      !form.vendor.trim() ||
      !form.venue.trim() ||
      !form.date_from
    ) {
      setStatus({ type: 'error', message: 'Please fill in all required fields.' });
      return;
    }

    setSubmitting(true);
    try {
      await api.addTraining(form);
      setStatus({
        type: 'success',
        message: `Track "${form.track_id.trim()}" added to the Master Roster and analytics updated.`,
      });
      setForm({
        track_id: '',
        course_name: '',
        vendor: '',
        method: 'Offline',
        venue: '',
        date_from: '',
      });
      if (onTrackAdded) onTrackAdded();
    } catch (err) {
      setStatus({ type: 'error', message: err.message || 'Failed to add training track.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleBulkFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setStatus({ type: '', message: '' });

    try {
      const buffer = await file.arrayBuffer();
      const wb = XLSX.read(buffer, { type: 'array' });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(ws, { defval: '' });

      const tracks = rows
        .map((r) => ({
          track_id: r['TRG No'] || r['Track ID'] || r['track_id'] || '',
          course_name: r['AMC Training Name'] || r['Course Name'] || r['course_name'] || '',
          vendor: r['Vendor'] || r['vendor'] || 'Unknown',
          method: r['Method'] || r['method'] || 'Offline',
          venue: r['Venue'] || r['Location'] || r['venue'] || 'Unknown',
          date_from: r['Date From'] || r['Scheduled Date'] || r['date_from'] || '',
        }))
        .filter((t) => t.track_id && t.course_name);

      if (tracks.length === 0) {
        setStatus({
          type: 'error',
          message: 'No valid rows found. Ensure columns include Track ID and Course Name.',
        });
        return;
      }

      const res = await api.bulkImportTrainings(tracks);
      setStatus({ type: 'success', message: res.message });
      if (onTrackAdded) onTrackAdded();
    } catch (err) {
      setStatus({ type: 'error', message: err.message || 'Bulk import failed.' });
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="max-w-2xl mx-auto rounded-2xl bg-white border border-slate-200/80 shadow-sm p-6 sm:p-8">
      <div className="text-center mb-6">
        <h2 className="text-xl font-bold text-slate-900">Configure New Track</h2>
        <p className="text-xs text-slate-500 mt-1">
          Upload a bulk Excel roster or enter logistical parameters manually.
        </p>
      </div>

      {status.message && (
        <div
          className={`mb-5 flex items-center gap-2.5 rounded-xl px-4 py-3 text-xs font-medium ${
            status.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-rose-50 text-rose-800 border border-rose-200'
          }`}
        >
          {status.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          )}
          <span>{status.message}</span>
        </div>
      )}

      {/* Bulk Import via Excel */}
      <div className="rounded-xl border border-violet-200 bg-violet-50/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Upload className="w-4 h-4 text-violet-600" />
            <span>Bulk Import via Excel</span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Upload a .xlsx or .csv file to register multiple tracks at once.
          </p>
        </div>
        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={handleBulkFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold shadow-sm transition cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            Select File
          </button>
        </div>
      </div>

      <div className="relative my-6 text-center">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-slate-200" />
        </div>
        <span className="relative bg-white px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Or Add Manually
        </span>
      </div>

      {/* Manual Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Track ID (Unique)
            </label>
            <input
              type="text"
              name="track_id"
              value={form.track_id}
              onChange={handleChange}
              placeholder="e.g., LM_26_A11"
              className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Course Name
            </label>
            <input
              type="text"
              name="course_name"
              value={form.course_name}
              onChange={handleChange}
              placeholder="e.g., Landmark Advanced"
              className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Vendor
            </label>
            <input
              type="text"
              name="vendor"
              value={form.vendor}
              onChange={handleChange}
              placeholder="e.g., HAL"
              className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Method
            </label>
            <select
              name="method"
              value={form.method}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-xs text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-violet-500"
            >
              <option value="Offline">Offline</option>
              <option value="Online">Online</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Location / Venue
            </label>
            <input
              type="text"
              name="venue"
              value={form.venue}
              onChange={handleChange}
              placeholder="e.g., GEOPIC"
              className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Scheduled Date
            </label>
            <input
              type="date"
              name="date_from"
              value={form.date_from}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full mt-2 inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-xs font-semibold shadow-md transition disabled:opacity-60 cursor-pointer"
        >
          <PlusCircle className="w-4 h-4" />
          <span>{submitting ? 'Saving Track...' : 'Commit New Training Track'}</span>
        </button>
      </form>
    </div>
  );
}
