import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, X, CheckCircle2, ArrowUpRight, Sparkles } from 'lucide-react';
import { useEvent } from '../context/EventContext';
import { FlowingWaveBg } from './FlowingWaveBg';

const DOMAIN_IMAGES = {
  'ai-ml': '/images/domain-ai.jpg',
  fintech: '/images/domain-fintech.jpg',
  medtech: '/images/domain-medtech.jpg',
  cybersecurity: '/images/domain-cyber.jpg',
};

const DOMAIN_TAGLINES = {
  'ai-ml': 'Intelligence meets innovation.',
  fintech: 'Reimagining digital value & trust.',
  medtech: 'Building smarter, accessible healthcare.',
  cybersecurity: 'Autonomous defense for the connected world.',
};

function DomainCard({ domain, idx, onSelect }) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, mx: 50, my: 50, active: false });
  const imgSrc = DOMAIN_IMAGES[domain.id] || DOMAIN_IMAGES['ai-ml'];
  const shortLine = DOMAIN_TAGLINES[domain.id] || domain.challengeHint;

  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - y) * 7,
      ry: (x - 0.5) * 7,
      mx: x * 100,
      my: y * 100,
      active: true,
    });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0, mx: 50, my: 50, active: false });

  return (
    <motion.article
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ delay: idx * 0.09, duration: 0.68, ease: [0.16, 1, 0.3, 1] }}
      style={{ perspective: 1200 }}
    >
      <div
        onMouseMove={handleMove}
        onMouseLeave={resetTilt}
        onClick={() => onSelect(domain)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelect(domain);
          }
        }}
        className="group relative rounded-3xl border border-summit/20 bg-[#050C0E]/90 overflow-hidden cursor-pointer transition-[transform,border-color,box-shadow] duration-200 focus:outline-none focus:ring-2 focus:ring-summit/60"
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          borderColor: tilt.active ? 'rgba(0, 229, 163, 0.72)' : undefined,
          boxShadow: tilt.active
            ? '0 24px 70px rgba(0,0,0,0.72), 0 0 42px rgba(0,229,163,0.28)'
            : '0 14px 42px rgba(0,0,0,0.5)',
        }}
      >
        {/* Cursor spotlight halo */}
        <div
          className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-300"
          style={{
            opacity: tilt.active ? 1 : 0,
            background: `radial-gradient(420px circle at ${tilt.mx}% ${tilt.my}%, rgba(0,229,163,0.18) 0%, transparent 65%)`,
          }}
        />

        {/* Animated holographic image showcase */}
        <div className="relative aspect-[16/9.5] w-full overflow-hidden bg-[#040709]">
          <motion.img
            src={imgSrc}
            alt={domain.title}
            animate={{ scale: tilt.active ? 1.09 : [1.0, 1.05, 1.0] }}
            transition={
              tilt.active
                ? { duration: 0.45, ease: 'easeOut' }
                : { duration: 12 + idx * 2, repeat: Infinity, ease: 'easeInOut' }
            }
            className="w-full h-full object-cover will-change-transform"
          />

          {/* Subtle glowing scan-line sweep on hover */}
          <div className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out bg-gradient-to-r from-transparent via-summit/25 to-transparent" />

          {/* Bottom obsidian dissolve into card content */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(180deg, rgba(4,7,9,0.25) 0%, transparent 38%, rgba(5,12,14,0.88) 88%, #050C0E 100%)',
            }}
          />

          {/* Floating track pill */}
          <span className="absolute top-3.5 left-3.5 z-10 inline-flex items-center gap-1.5 rounded-full border border-summit/45 bg-[#040E0D]/80 backdrop-blur-md px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-summit">
            <span className="w-1.5 h-1.5 rounded-full bg-summit animate-pulse" />
            {domain.code}
          </span>
        </div>

        {/* Crisp typography footer directly echoing the uploaded domain reference */}
        <div className="relative z-10 px-5 sm:px-6 pb-5 sm:pb-6 pt-1 flex items-end justify-between gap-4">
          <div className="min-w-0">
            <h3 className="font-display font-bold text-xl sm:text-2xl tracking-[-0.01em] text-white group-hover:text-summit transition-colors">
              {domain.shortTitle === 'AI & ML'
                ? 'AI / ML'
                : domain.shortTitle === 'MEDTECH'
                  ? 'MedTech & Healthcare'
                  : domain.shortTitle === 'FINTECH'
                    ? 'FinTech'
                    : 'Cybersecurity'}
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-ice/66 leading-relaxed">
              {shortLine}
            </p>
          </div>

          <span className="shrink-0 w-10 h-10 rounded-full border border-summit/35 bg-summit/[0.08] flex items-center justify-center text-summit group-hover:bg-summit group-hover:text-[#04120E] group-hover:border-summit transition-all">
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </motion.article>
  );
}

export function Domains({ onRegisterClick }) {
  const { config: eventConfig } = useEvent();
  const [activeDomain, setActiveDomain] = useState(null);

  return (
    <section id="domains" className="relative py-20 sm:py-32 overflow-hidden">
      <div className="absolute top-0 inset-x-0 h-[1px] section-seam" aria-hidden="true" />

      {/* Flowing translucent emerald-cyan silk mesh ribbon across background */}
      <div className="absolute inset-0 opacity-75 pointer-events-none">
        <FlowingWaveBg variant="domains" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65 }}
          className="max-w-2xl mb-10 sm:mb-14 text-center sm:text-left mx-auto sm:mx-0"
        >
          <div className="inline-flex items-center gap-3 mb-3 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.26em] text-summit">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Hackathon Domains</span>
            <span className="w-8 h-[1px] bg-summit/55" />
          </div>
          <h2 className="font-display font-bold text-3xl sm:text-5xl tracking-[-0.02em] text-white">
            Explore. Build. <span className="text-summit-accent">Disrupt.</span>
          </h2>
          <p className="mt-4 text-sm sm:text-base text-ice/66 leading-relaxed">
            Four high-impact innovation tracks engineered for a focused 6-hour build sprint. Click
            any domain to explore focus areas and register your squad.
          </p>
        </motion.div>

        {/* Cinematic 2x2 Animated Artwork Showcase Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-7">
          {eventConfig.domains.map((domain, idx) => (
            <DomainCard
              key={domain.id}
              domain={domain}
              idx={idx}
              onSelect={setActiveDomain}
            />
          ))}
        </div>
      </div>

      {/* Rich Track Detail Modal */}
      <AnimatePresence>
        {activeDomain && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/82 backdrop-blur-md"
            onClick={() => setActiveDomain(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.93, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl border border-summit/45 bg-[#060E10]/96 p-6 sm:p-8 shadow-[0_0_80px_rgba(0,229,163,0.22)]"
            >
              <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-summit via-cyan-electric to-summit" />
              <button
                type="button"
                onClick={() => setActiveDomain(null)}
                aria-label="Close track details"
                className="absolute top-5 right-5 z-10 w-9 h-9 rounded-full border border-white/15 bg-void/70 flex items-center justify-center text-ice/75 hover:text-white hover:border-summit/60 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>

              <span className="font-mono text-[10px] uppercase tracking-[0.26em] text-summit">
                {activeDomain.code}
              </span>
              <h3 className="mt-1.5 font-display font-bold text-2xl sm:text-3xl text-white">
                {activeDomain.title}
              </h3>

              <div className="my-5 rounded-2xl overflow-hidden border border-summit/25 aspect-[16/9]">
                <img
                  src={DOMAIN_IMAGES[activeDomain.id] || DOMAIN_IMAGES['ai-ml']}
                  alt={activeDomain.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <p className="text-sm sm:text-base text-ice/74 leading-relaxed">
                {activeDomain.summary}
              </p>

              <ul className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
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
