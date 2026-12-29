import React from 'react';
import { motion } from 'framer-motion';
import { ChevronRight, Hexagon, Cpu, Globe, Shield, Layers, Sparkles } from 'lucide-react';
import { useEvent } from '../context/EventContext';

const ICONS = [Hexagon, Cpu, Globe, Shield, Layers, Sparkles];

export function Sponsors() {
  const { config: eventConfig } = useEvent();
  const allSponsors = [
    ...eventConfig.sponsors.titleTier,
    ...eventConfig.sponsors.goldTier,
    ...eventConfig.sponsors.ecosystemTier.slice(0, 2),
  ];

  return (
    <section id="sponsors" className="relative py-24 sm:py-32 overflow-hidden">
      <div className="absolute top-0 inset-x-0 h-[1px] section-seam" aria-hidden="true" />

      {/* Dramatic glowing curved planetary horizon arc (matching reference Sponsors backdrop!) */}
      <div
        className="pointer-events-none absolute -right-24 top-1/2 -translate-y-1/2 w-[780px] h-[780px] rounded-full opacity-80"
        style={{
          background:
            'radial-gradient(circle at 48% 50%, rgba(0,229,163,0.16) 0%, rgba(0,229,255,0.06) 38%, rgba(4,7,9,0) 70%)',
          boxShadow: 'inset 36px 0 80px rgba(0,229,163,0.18), -12px 0 40px rgba(0,229,255,0.12)',
          border: '1px solid rgba(0,229,163,0.22)',
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left editorial heading */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.65 }}
            className="lg:col-span-5"
          >
            <div className="inline-flex items-center gap-3 mb-3 font-mono text-[11px] uppercase tracking-[0.26em] text-summit">
              <span>Our Sponsors</span>
              <span className="w-8 h-[1px] bg-summit/55" />
            </div>
            <h2 className="font-display font-bold text-3xl sm:text-5xl leading-[1.08] tracking-[-0.02em] text-white">
              Building a Smarter Tomorrow <span className="text-summit-accent">Together</span>
            </h2>
            <p className="mt-4 text-sm sm:text-base text-ice/66 leading-relaxed">
              Dedicated sponsor placeholder tiles ready for your official technology partners,
              communities, and institutional backers.
            </p>
            <a
              href={`mailto:${eventConfig.contact.email}?subject=SAMVIT%202026%20Sponsorship%20Inquiry`}
              className="mt-8 btn-summit rounded-md px-6 py-3 text-xs sm:text-sm font-heading font-bold tracking-[0.04em] inline-flex items-center gap-1.5"
            >
              <span>Become a Sponsor</span>
              <ChevronRight className="w-4 h-4 stroke-[2.5]" />
            </a>
          </motion.div>

          {/* Right sleek 2x3 glass partner logo grid */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-4">
            {allSponsors.map((partner, idx) => {
              const Icon = ICONS[idx % ICONS.length];
              return (
                <motion.div
                  key={partner.name}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ delay: idx * 0.06, duration: 0.55 }}
                  className="group relative h-28 sm:h-32 rounded-xl summit-panel flex flex-col items-center justify-center text-center px-4 overflow-hidden transition-all duration-300 hover:border-summit/55 hover:-translate-y-1 hover:shadow-[0_14px_38px_rgba(0,0,0,0.55),0_0_24px_rgba(0,229,163,0.16)]"
                >
                  <div className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-summit/10 to-transparent" />
                  <Icon className="w-5 h-5 text-summit/70 group-hover:text-summit transition-colors mb-2" />
                  <span className="font-display font-bold text-xs sm:text-sm tracking-[0.1em] text-ice/88 group-hover:text-white transition-colors">
                    {partner.name}
                  </span>
                  <span className="mt-1 font-mono text-[9px] uppercase tracking-[0.18em] text-ice/42">
                    {partner.subtitle}
                  </span>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
