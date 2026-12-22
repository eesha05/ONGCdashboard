import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Lock, Mail, AlertCircle, ShieldCheck, User } from 'lucide-react';
import OngcLogo from './OngcLogo';
import { api, saveSession } from '../services/api';

export default function LoginPortal({ onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter both corporate email and passcode.');
      return;
    }

    setLoading(true);
    try {
      const session = await api.login(email.trim(), password);
      saveSession(session);
      onLoginSuccess(session);
    } catch (err) {
      setError(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (demoEmail, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError('');
  };

  return (
    <div className="min-h-screen w-full relative flex items-center justify-center overflow-hidden bg-slate-900">
      {/* Offshore rig / ocean-inspired corporate background */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: `radial-gradient(circle at 20% 20%, rgba(14, 165, 233, 0.25), transparent 50%),
                            radial-gradient(circle at 80% 75%, rgba(124, 58, 237, 0.22), transparent 50%),
                            linear-gradient(180deg, #0c2340 0%, #164e63 45%, #0f172a 100%)`,
        }}
      />
      {/* Subtle offshore platform silhouette */}
      <svg
        className="absolute bottom-0 left-0 right-0 w-full h-48 opacity-20 pointer-events-none"
        viewBox="0 0 1440 200"
        preserveAspectRatio="none"
      >
        <path
          fill="#020617"
          d="M0,160 L120,160 L130,110 L170,110 L180,160 L340,160 L350,80 L365,80 L375,160 L1050,160 L1065,95 L1110,95 L1125,160 L1440,160 L1440,200 L0,200 Z"
        />
      </svg>

      {/* Glassmorphic Enterprise Portal Card */}
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="relative z-10 w-full max-w-md mx-4 rounded-2xl bg-slate-900/75 backdrop-blur-xl border border-white/15 shadow-2xl p-8 text-white"
      >
        <div className="flex flex-col items-center mb-7">
          <OngcLogo size="lg" />
          <h1 className="mt-5 text-2xl font-semibold tracking-tight text-white">
            Enterprise <span className="font-bold">Portal</span>
          </h1>
          <p className="text-xs text-slate-300 mt-1">
            Training Intelligence &amp; Management System
          </p>
        </div>

        {error && (
          <div className="mb-4 flex items-center gap-2 rounded-lg bg-red-500/20 border border-red-400/40 px-3.5 py-2.5 text-xs text-red-200">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-300" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="sr-only" htmlFor="corporate-email">
              Corporate Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="corporate-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Corporate Email"
                autoComplete="email"
                className="w-full rounded-lg bg-white/10 border border-white/15 pl-10 pr-4 py-3 text-sm text-white placeholder-slate-300 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition"
              />
            </div>
          </div>

          <div>
            <label className="sr-only" htmlFor="passcode">
              Passcode
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="passcode"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Passcode"
                autoComplete="current-password"
                className="w-full rounded-lg bg-white/10 border border-white/15 pl-10 pr-4 py-3 text-sm text-white placeholder-slate-300 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-lg font-semibold text-sm text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 focus:outline-none focus:ring-2 focus:ring-violet-400 shadow-lg shadow-violet-600/30 transition disabled:opacity-60 cursor-pointer"
          >
            {loading ? 'Authenticating...' : 'Secure Login'}
          </button>
        </form>

        {/* Demo Credentials Quick-Fill */}
        <div className="mt-6 pt-5 border-t border-white/10">
          <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold mb-2.5 text-center">
            Demo Credentials (Click to Fill)
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => fillDemo('admin@ongc.co.in', 'admin123')}
              className="flex items-center gap-2 p-2.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-left transition cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 text-violet-400 shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-semibold text-white">Administrator</div>
                <div className="text-[10px] text-slate-300 truncate">admin@ongc.co.in</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => fillDemo('user@ongc.co.in', 'user123')}
              className="flex items-center gap-2 p-2.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-left transition cursor-pointer"
            >
              <User className="w-4 h-4 text-emerald-400 shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-semibold text-white">General User</div>
                <div className="text-[10px] text-slate-300 truncate">user@ongc.co.in</div>
              </div>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
