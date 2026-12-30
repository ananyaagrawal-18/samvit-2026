import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle2, ArrowUpRight, Zap, ExternalLink } from 'lucide-react';
import { useEvent } from '../context/EventContext';

export function RegisterModal({ open, onClose, initialTrack = '' }) {
  const { config: eventConfig, addRegistration, recordPartnerClick } = useEvent();
  const [submittedTeam, setSubmittedTeam] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    institution: '',
    teamName: '',
    teamSize: 3,
    track: initialTrack || eventConfig.domains[0].title,
  });

  useEffect(() => {
    if (open) {
      setSubmittedTeam(null);
      setSubmitError('');
      setForm((prev) => ({
        ...prev,
        track: initialTrack || prev.track || eventConfig.domains[0].title,
      }));
    }
  }, [open, initialTrack, eventConfig.domains]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setSubmitting(true);
    try {
      const created = await addRegistration(form);
      setSubmittedTeam(created);
    } catch (err) {
      setSubmitError(err?.message || 'Could not submit registration. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const partnerLink = eventConfig.partnerLink;
  const showPartnerAnchor = partnerLink?.mode !== 'form' && partnerLink?.url;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Register for SAMVIT 2027"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-3xl border border-summit/35 bg-[#060E10]/96 p-7 sm:p-8 shadow-[0_0_80px_rgba(0,229,163,0.18)]"
          >
            <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-summit via-cyan-electric to-summit" />

            <button
              type="button"
              onClick={onClose}
              aria-label="Close registration modal"
              className="absolute top-5 right-5 w-9 h-9 rounded-full border border-white/15 flex items-center justify-center text-ice/70 hover:text-white hover:border-summit/60 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            {!submittedTeam ? (
              <>
                <div className="flex items-center justify-between gap-3 flex-wrap mb-1">
                  <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.26em] text-summit">
                    <Zap className="w-3.5 h-3.5" />
                    <span>{eventConfig.brand.fullName}</span>
                  </div>
                  <span className="inline-flex items-center rounded-full border border-summit/40 bg-summit/12 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-summit">
                    {eventConfig.meta.registrationFee} · {eventConfig.meta.teamSize}
                  </span>
                </div>
                <h3 className="font-display font-bold text-2xl text-white">
                  Register Your Team
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm text-ice/60">
                  {eventConfig.meta.duration} sprint on {eventConfig.meta.date}. Submit your team details below.
                </p>

                {/* Promotional Partner Payment & Registration Anchor */}
                {showPartnerAnchor && (
                  <div className="mt-5 rounded-2xl border border-summit/35 bg-summit/[0.07] p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-summit">
                          {partnerLink.partnerName}
                        </div>
                        <p className="mt-1 text-xs text-ice/70 leading-relaxed">
                          {partnerLink.helperText}
                        </p>
                      </div>
                    </div>
                    <a
                      href={partnerLink.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={recordPartnerClick}
                      className="mt-3 w-full inline-flex items-center justify-center gap-2 rounded-xl border border-summit/55 bg-summit/15 hover:bg-summit/25 py-2.5 text-xs font-heading font-bold text-summit transition-colors"
                    >
                      <span>{partnerLink.buttonLabel}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-ice/60 mb-1">
                        Team Lead Name
                      </label>
                      <input
                        type="text"
                        required
                        value={form.fullName}
                        onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                        placeholder="Alex Mercer"
                        className="w-full rounded-xl border border-white/12 bg-void/70 px-3.5 py-2.5 text-sm text-ice placeholder:text-ice/30 focus:outline-none focus:border-summit/70 transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-ice/60 mb-1">
                        Team Name
                      </label>
                      <input
                        type="text"
                        required
                        value={form.teamName}
                        onChange={(e) => setForm({ ...form, teamName: e.target.value })}
                        placeholder="Quantum Shift"
                        className="w-full rounded-xl border border-white/12 bg-void/70 px-3.5 py-2.5 text-sm text-ice placeholder:text-ice/30 focus:outline-none focus:border-summit/70 transition-colors"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-ice/60 mb-1">
                        Email
                      </label>
                      <input
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="alex@university.edu"
                        className="w-full rounded-xl border border-white/12 bg-void/70 px-3.5 py-2.5 text-sm text-ice placeholder:text-ice/30 focus:outline-none focus:border-summit/70 transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-ice/60 mb-1">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        placeholder="+91 98765 43210"
                        className="w-full rounded-xl border border-white/12 bg-void/70 px-3.5 py-2.5 text-sm text-ice placeholder:text-ice/30 focus:outline-none focus:border-summit/70 transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-ice/60 mb-1">
                      College / Organization
                    </label>
                    <input
                      type="text"
                      required
                      value={form.institution}
                      onChange={(e) => setForm({ ...form, institution: e.target.value })}
                      placeholder="Your Institution Name"
                      className="w-full rounded-xl border border-white/12 bg-void/70 px-3.5 py-2.5 text-sm text-ice placeholder:text-ice/30 focus:outline-none focus:border-summit/70 transition-colors"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                    <div className="sm:col-span-2">
                      <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-ice/60 mb-1">
                        Preferred Domain
                      </label>
                      <select
                        value={form.track}
                        onChange={(e) => setForm({ ...form, track: e.target.value })}
                        className="w-full rounded-xl border border-white/12 bg-[#060C0E] px-3.5 py-2.5 text-sm text-ice focus:outline-none focus:border-summit/70 transition-colors"
                      >
                        {eventConfig.domains.map((d) => (
                          <option key={d.id} value={d.title}>
                            {d.title}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-ice/60 mb-1">
                        Team Size
                      </label>
                      <select
                        value={form.teamSize}
                        onChange={(e) => setForm({ ...form, teamSize: Number(e.target.value) })}
                        className="w-full rounded-xl border border-white/12 bg-[#060C0E] px-3.5 py-2.5 text-sm text-ice focus:outline-none focus:border-summit/70 transition-colors"
                      >
                        {[2, 3, 4].map((n) => (
                          <option key={n} value={n}>
                            {n} Members
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {submitError && (
                    <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
                      {submitError}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full mt-2 btn-summit rounded-xl py-3.5 text-xs font-heading font-bold tracking-[0.12em] uppercase inline-flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    <span>{submitting ? 'Submitting...' : 'Submit Team Registration'}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </form>
              </>
            ) : (
              <div className="py-5 text-center">
                <div className="w-16 h-16 mx-auto rounded-full bg-summit/15 border border-summit/50 flex items-center justify-center mb-5 shadow-glow-summit">
                  <CheckCircle2 className="w-8 h-8 text-summit" />
                </div>
                <h3 className="font-display font-bold text-2xl text-white">
                  Team Registered!
                </h3>
                <div className="mt-2 font-mono text-xs text-summit">
                  ID: {submittedTeam.id}
                </div>
                <p className="mt-3 text-sm text-ice/70 leading-relaxed">
                  Welcome aboard, <span className="text-white font-semibold">{submittedTeam.fullName}</span>.
                  Team <span className="text-summit font-semibold">{submittedTeam.teamName}</span> is now
                  recorded under <span className="text-white">{submittedTeam.track}</span>.
                </p>

                {showPartnerAnchor && (
                  <a
                    href={partnerLink.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={recordPartnerClick}
                    className="mt-6 w-full btn-summit rounded-xl py-3.5 text-xs font-heading font-bold uppercase tracking-[0.08em] inline-flex items-center justify-center gap-2"
                  >
                    <span>Proceed to {partnerLink.buttonLabel}</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}

                <button
                  type="button"
                  onClick={onClose}
                  className="mt-3 w-full py-2.5 rounded-xl border border-white/15 text-xs font-mono uppercase tracking-[0.14em] text-ice/70 hover:text-white hover:border-white/35 transition-colors"
                >
                  Back to Summit
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
