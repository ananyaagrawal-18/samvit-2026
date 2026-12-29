import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BrainCircuit,
  HeartPulse,
  Landmark,
  ShieldCheck,
  ArrowRight,
  ChevronRight,
  X,
  CheckCircle2,
  ArrowUpRight,
} from 'lucide-react';
import { useEvent } from '../context/EventContext';
import { DomainVisual } from './DomainVisuals';
import { FlowingWaveBg } from './FlowingWaveBg';

const DOMAIN_ICONS = {
  'ai-ml': BrainCircuit,
  medtech: HeartPulse,
  fintech: Landmark,
  cybersecurity: ShieldCheck,
};

export function Domains({ onRegisterClick }) {
  const { config: eventConfig } = useEvent();
  const [activeDomain, setActiveDomain] = useState(null);

  return (
    <section id="domains" className="relative py-24 sm:py-32 overflow-hidden">
      <div className="absolute top-0 inset-x-0 h-[1px] section-seam" aria-hidden="true" />

      {/* Flowing translucent emerald-cyan silk mesh ribbon across background */}
      <div className="absolute inset-0 opacity-90 pointer-events-none">
        <FlowingWaveBg variant="domains" />
      </div>

      {/* Subtle emerald aura */}
      <div
        className="pointer-events-none absolute top-16 right-0 w-[520px] h-[380px] rounded-full blur-[120px] opacity-20"
        style={{ background: 'radial-gradient(circle, #00E5A3 0%, transparent 72%)' }}
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8">
        {/* Left-aligned editorial header (matching reference!) */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65 }}
          className="max-w-xl mb-10 sm:mb-12 text-center sm:text-left mx-auto sm:mx-0"
        >
          <div className="inline-flex items-center gap-3 mb-3 font-mono text-[11px] uppercase tracking-[0.26em] text-summit">
            <span>Hackathon Domains</span>
            <span className="w-8 h-[1px] bg-summit/55" />
          </div>
          <h2 className="font-display font-bold text-3xl sm:text-5xl tracking-[-0.02em] text-white">
            Explore. Build. <span className="text-summit-accent">Disrupt.</span>
          </h2>
          <p className="mt-4 text-sm sm:text-base text-ice/66 leading-relaxed">
            From autonomous AI systems to zero-trust security, choose your frontier and engineer a
            breakthrough prototype in 6 hours.
          </p>
          <button
            type="button"
            onClick={() => setActiveDomain(eventConfig.domains[0])}
            className="mt-4 inline-flex items-center gap-1.5 text-xs font-heading font-semibold text-summit hover:text-cyan-electric transition-colors"
          >
            <span>Inspect Track Details</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </motion.div>

        {/* 4 Horizontal Sleek Glass Cards (matching reference row layout) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {eventConfig.domains.map((domain, idx) => {
            const Icon = DOMAIN_ICONS[domain.id] || BrainCircuit;
            return (
              <motion.article
                key={domain.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ delay: idx * 0.08, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                onClick={() => setActiveDomain(domain)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveDomain(domain);
                  }
                }}
                className="group relative rounded-2xl summit-panel p-5 sm:p-7 min-h-[195px] sm:min-h-[260px] flex flex-col justify-between overflow-hidden cursor-pointer transition-all duration-300 hover:-translate-y-1.5 hover:border-summit/55 hover:shadow-[0_18px_50px_rgba(0,0,0,0.55),0_0_28px_rgba(0,229,163,0.16)]"
              >
                {/* Hover top accent line */}
                <div
                  className="absolute top-0 inset-x-0 h-[2px] opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{
                    background: `linear-gradient(90deg, ${domain.accent}, #00E5A3)`,
                  }}
                />

                {/* Top icon */}
                <div className="flex items-start justify-between">
                  <div
                    className="w-14 h-14 rounded-xl flex items-center justify-center border border-summit/25 bg-summit/[0.06] group-hover:border-summit/60 transition-all"
                    style={{ color: '#00E5A3' }}
                  >
                    <Icon className="w-7 h-7 stroke-[1.6]" />
                  </div>
                  <span className="font-mono text-[10px] tracking-[0.2em] text-ice/35 group-hover:text-summit/80 transition-colors">
                    0{idx + 1}
                  </span>
                </div>

                {/* Content */}
                <div className="mt-8 flex items-end justify-between gap-3">
                  <div>
                    <h3 className="font-display font-bold text-lg sm:text-xl leading-snug text-white group-hover:text-summit transition-colors">
                      {domain.shortTitle === 'AI & ML'
                        ? 'AI & Machine Learning'
                        : domain.shortTitle === 'MEDTECH'
                          ? 'MedTech & Healthcare'
                          : domain.shortTitle === 'FINTECH'
                            ? 'FinTech'
                            : 'Cybersecurity'}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-ice/58 line-clamp-2">
                      {domain.challengeHint}
                    </p>
                  </div>

                  {/* Circular arrow button matching reference */}
                  <span className="shrink-0 w-9 h-9 rounded-full border border-ice/18 flex items-center justify-center text-ice/65 group-hover:border-summit group-hover:bg-summit group-hover:text-[#04120E] transition-all">
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>

      {/* Rich Track Detail Modal (with bespoke animated DomainVisual!) */}
      <AnimatePresence>
        {activeDomain && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
            onClick={() => setActiveDomain(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.93, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-xl rounded-3xl border border-summit/40 bg-[#060E10]/96 p-7 sm:p-9 shadow-[0_0_80px_rgba(0,229,163,0.18)] overflow-hidden"
            >
              <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-summit via-cyan-electric to-summit" />
              <button
                type="button"
                onClick={() => setActiveDomain(null)}
                aria-label="Close track details"
                className="absolute top-5 right-5 w-9 h-9 rounded-full border border-white/15 flex items-center justify-center text-ice/70 hover:text-white hover:border-summit/60 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>

              <span className="font-mono text-[10px] uppercase tracking-[0.26em] text-summit">
                {activeDomain.code}
              </span>
              <h3 className="mt-2 font-display font-bold text-2xl sm:text-3xl text-white">
                {activeDomain.title}
              </h3>

              <div className="my-5 h-36 rounded-2xl border border-summit/15 bg-void/70 p-2">
                <DomainVisual id={activeDomain.id} accent="#00E5A3" />
              </div>

              <p className="text-sm sm:text-base text-ice/74 leading-relaxed">
                {activeDomain.summary}
              </p>

              <ul className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {activeDomain.focusAreas.map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-2 text-xs sm:text-sm text-ice/85 rounded-xl bg-white/[0.03] border border-white/[0.08] px-3 py-2"
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-summit" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-7 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setActiveDomain(null)}
                  className="px-5 py-2.5 rounded-md border border-white/15 text-xs font-mono uppercase tracking-[0.14em] text-ice/75 hover:text-white"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const selected = activeDomain.title;
                    setActiveDomain(null);
                    onRegisterClick(selected);
                  }}
                  className="btn-summit px-6 py-2.5 rounded-md text-xs font-heading font-bold uppercase tracking-[0.12em] inline-flex items-center gap-1.5"
                >
                  <span>Register Track</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
