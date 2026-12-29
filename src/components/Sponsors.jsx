import React from 'react';
import { motion } from 'framer-motion';
import { ChevronRight, Hexagon, Cpu, Globe, Shield, Layers, Sparkles, ExternalLink } from 'lucide-react';
import { useEvent } from '../context/EventContext';

const ICONS = [Hexagon, Cpu, Globe, Shield, Layers, Sparkles];

function getFlatSponsors(sponsorsConfig) {
  if (!sponsorsConfig) return [];
  if (Array.isArray(sponsorsConfig.list)) {
    return sponsorsConfig.list;
  }
  const title = (sponsorsConfig.titleTier || []).map((s) => ({
    ...s,
    tier: s.tier || 'Title Partner',
  }));
  const gold = (sponsorsConfig.goldTier || []).map((s) => ({
    ...s,
    tier: s.tier || 'Gold Partner',
  }));
  const eco = (sponsorsConfig.ecosystemTier || []).map((s) => ({
    ...s,
    tier: s.tier || 'Ecosystem Partner',
  }));
  return [...title, ...gold, ...eco];
}

export function Sponsors() {
  const { config: eventConfig } = useEvent();
  const allSponsors = getFlatSponsors(eventConfig.sponsors);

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
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left editorial heading */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.65 }}
            className="lg:col-span-5 text-center lg:text-left"
          >
            <div className="inline-flex items-center gap-3 mb-3 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.26em] text-summit">
              <span>Our Sponsors</span>
              <span className="w-8 h-[1px] bg-summit/55" />
            </div>
            <h2 className="font-display font-bold text-3xl sm:text-5xl leading-[1.08] tracking-[-0.02em] text-white">
              Building a Smarter Tomorrow <span className="text-summit-accent">Together</span>
            </h2>
            <p className="mt-4 text-sm sm:text-base text-ice/66 leading-relaxed max-w-md mx-auto lg:mx-0">
              Proudly supported by forward-thinking partners powering innovation, mentorship, and
              rewards at SAMVIT 2026.
            </p>
            <div className="mt-7 sm:mt-8 flex justify-center lg:justify-start">
              <a
                href={`mailto:${eventConfig.contact.email}?subject=SAMVIT%202026%20Sponsorship%20Inquiry`}
                className="w-full sm:w-auto btn-summit rounded-lg sm:rounded-md px-6 py-3.5 sm:py-3 text-xs sm:text-sm font-heading font-bold tracking-[0.04em] inline-flex items-center justify-center gap-1.5"
              >
                <span>Become a Sponsor</span>
                <ChevronRight className="w-4 h-4 stroke-[2.5]" />
              </a>
            </div>
          </motion.div>

          {/* Right sleek responsive glass partner logo grid */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
            {allSponsors.map((partner, idx) => {
              const Icon = ICONS[idx % ICONS.length];
              const isLink = Boolean(partner.website && partner.website.trim());
              const Wrapper = isLink ? 'a' : 'div';
              const wrapperProps = isLink
                ? {
                    href: /^https?:\/\//i.test(partner.website)
                      ? partner.website
                      : `https://${partner.website}`,
                    target: '_blank',
                    rel: 'noopener noreferrer',
                  }
                : {};

              return (
                <motion.div
                  key={`${partner.name}-${idx}`}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ delay: idx * 0.05, duration: 0.55 }}
                >
                  <Wrapper
                    {...wrapperProps}
                    className={`group relative h-28 sm:h-32 rounded-xl summit-panel flex flex-col items-center justify-center text-center px-3 sm:px-4 pt-5 overflow-hidden transition-all duration-300 hover:border-summit/55 hover:-translate-y-1 hover:shadow-[0_14px_38px_rgba(0,0,0,0.55),0_0_24px_rgba(0,229,163,0.16)] ${
                      isLink ? 'cursor-pointer' : ''
                    }`}
                  >
                    <div className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-summit/10 to-transparent" />

                    {partner.tier && (
                      <span className="absolute top-2 left-2.5 right-7 text-left truncate font-mono text-[8px] uppercase tracking-[0.14em] text-summit/70">
                        {partner.tier}
                      </span>
                    )}

                    {isLink && (
                      <ExternalLink className="w-3 h-3 text-ice/35 group-hover:text-summit absolute top-2.5 right-2.5 transition-colors" />
                    )}

                    {partner.logoUrl ? (
                      <img
                        src={partner.logoUrl}
                        alt={partner.name}
                        className="max-h-10 max-w-[120px] object-contain mb-2"
                      />
                    ) : (
                      <Icon className="w-5 h-5 text-summit/70 group-hover:text-summit transition-colors mb-2 mt-2" />
                    )}

                    <span className="font-display font-bold text-xs sm:text-sm tracking-[0.08em] text-ice/90 group-hover:text-white transition-colors line-clamp-1">
                      {partner.name}
                    </span>
                    <span className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.16em] text-ice/45 line-clamp-1">
                      {partner.subtitle}
                    </span>
                  </Wrapper>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
