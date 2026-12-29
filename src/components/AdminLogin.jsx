import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Lock, Mail, Eye, EyeOff, ArrowLeft, ShieldCheck, ChevronRight, Database } from 'lucide-react';
import { useEvent } from '../context/EventContext';
import { SamvitLogo } from './SamvitLogo';

export function AdminLogin({ onBackToSite }) {
  const { config, loginAdmin, isCloudConnected } = useEvent();
  const [email, setEmail] = useState(config.adminAuth?.email || '');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const result = await loginAdmin(email, password);
      if (!result.ok) {
        setError(result.error);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#040709] text-ice flex items-center justify-center p-5 overflow-hidden">
      <div
        className="pointer-events-none fixed inset-0 opacity-30"
        style={{
          background:
            'radial-gradient(ellipse 60% 50% at 22% 20%, rgba(0,229,163,0.22) 0%, transparent 65%), radial-gradient(ellipse 50% 45% at 80% 80%, rgba(0,229,255,0.16) 0%, transparent 65%)',
        }}
        aria-hidden="true"
      />
      <div className="pointer-events-none fixed inset-0 summit-grid opacity-45" aria-hidden="true" />

      <div className="relative z-10 w-full max-w-md">
        <button
          type="button"
          onClick={onBackToSite}
          className="mb-6 inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.16em] text-ice/60 hover:text-summit transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Main Website</span>
        </button>

        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-3xl summit-panel p-8 sm:p-10 shadow-[0_24px_80px_rgba(0,0,0,0.7)] relative overflow-hidden"
        >
          <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-summit via-cyan-electric to-summit" />

          <div className="flex items-center justify-between mb-6">
            <SamvitLogo className="h-9 w-9" showWordmark wordmarkClass="text-lg" />
            <span className="inline-flex items-center gap-1.5 rounded-full border border-summit/35 bg-summit/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-summit">
              <ShieldCheck className="w-3 h-3" />
              Admin
            </span>
          </div>

          <h1 className="font-display font-bold text-2xl sm:text-3xl text-white">
            Command Center
          </h1>
          <p className="mt-2 text-sm text-ice/60">
            Authenticated via Supabase Auth. Manage registered teams, the promotional partner link,
            site details, and the live timeline across all devices.
          </p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-ice/60 mb-1.5">
                Admin Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-summit/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@email.com"
                  className="w-full rounded-xl border border-white/12 bg-void/80 pl-10 pr-4 py-3 text-sm text-ice placeholder:text-ice/30 focus:outline-none focus:border-summit/70 transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-ice/60 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-summit/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your admin password"
                  className="w-full rounded-xl border border-white/12 bg-void/80 pl-10 pr-11 py-3 text-sm text-ice placeholder:text-ice/30 focus:outline-none focus:border-summit/70 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ice/45 hover:text-summit transition-colors"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-2 btn-summit rounded-xl py-3.5 text-sm font-heading font-bold tracking-[0.06em] inline-flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <span>{submitting ? 'Verifying...' : 'Sign In to Dashboard'}</span>
              <ChevronRight className="w-4 h-4 stroke-[2.5]" />
            </button>
          </form>

          <div className="mt-6 flex items-center justify-center gap-2 font-mono text-[10px] text-summit/85">
            <Database className="w-3.5 h-3.5" />
            <span>
              {isCloudConnected
                ? 'Connected to Supabase Realtime Cloud DB'
                : 'Supabase env vars not configured'}
            </span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
