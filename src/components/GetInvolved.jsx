import React from 'react';
import { motion } from 'framer-motion';
import { ChevronRight, ExternalLink } from 'lucide-react';
import { useEvent } from '../context/EventContext';
import { FlowingWaveBg } from './FlowingWaveBg';

export function GetInvolved({ onRegisterClick }) {
  const { config: eventConfig, recordPartnerClick } = useEvent();
  const scrollToContact = () => {
    const el = document.getElementById('contact');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="relative py-28 sm:py-36 overflow-hidden">
      <div className="absolute top-0 inset-x-0 h-[1px] section-seam" aria-hidden="true" />

      {/* Sweeping luminous emerald-cyan digital wave terrain (matching reference!) */}
      <div className="absolute inset-0 pointer-events-none">
        <FlowingWaveBg variant="cta" />
      </div>

      {/* Bottom ambient glow */}
      <div
        className="pointer-events-none absolute -bottom-24 right-1/4 w-[620px] h-[280px] rounded-full blur-[110px] opacity-28"
        style={{ background: 'linear-gradient(90deg, #00E5A3, #00E5FF)' }}
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7 }}
          className="max-w-2xl text-center sm:text-left mx-auto sm:mx-0"
        >
          <div className="inline-flex items-center gap-3 mb-3 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.26em] text-summit">
            <span>Get Involved</span>
            <span className="w-8 h-[1px] bg-summit/55" />
          </div>

          <h2 className="font-display font-bold text-3xl sm:text-5xl lg:text-[3.5rem] leading-[1.08] sm:leading-[1.06] tracking-[-0.02em] text-white">
            Your Idea Could{' '}
            <span className="text-summit-accent">Change Everything.</span>
          </h2>

          <p className="mt-4 sm:mt-5 max-w-lg mx-auto sm:mx-0 text-sm sm:text-base text-ice/66 leading-relaxed">
            {eventConfig.cta.subheading}
          </p>

          <div className="mt-8 sm:mt-9 grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={onRegisterClick}
              className="w-full sm:w-auto btn-summit rounded-lg sm:rounded-md px-7 py-3.5 text-sm font-heading font-bold tracking-[0.04em] inline-flex items-center justify-center gap-2"
            >
              <span>Register Now</span>
              <ChevronRight className="w-4 h-4 stroke-[2.5]" />
            </button>

            <button
              type="button"
              onClick={scrollToContact}
              className="w-full sm:w-auto group rounded-lg sm:rounded-md border border-ice/22 bg-void/50 backdrop-blur-md px-7 py-3.5 text-sm font-heading font-semibold tracking-[0.04em] text-ice/88 hover:border-summit/60 hover:text-white transition-all inline-flex items-center justify-center gap-2"
            >
              <span>Learn More</span>
              <ChevronRight className="w-4 h-4 text-summit transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>

          {eventConfig.partnerLink?.mode !== 'form' && eventConfig.partnerLink?.url && (
            <div className="mt-5 flex justify-center sm:justify-start">
              <a
                href={eventConfig.partnerLink.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={recordPartnerClick}
                className="inline-flex items-center gap-2 font-mono text-xs text-summit/90 hover:text-summit border-b border-summit/35 hover:border-summit pb-0.5 transition-colors"
              >
                <span>{eventConfig.partnerLink.buttonLabel}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
}
