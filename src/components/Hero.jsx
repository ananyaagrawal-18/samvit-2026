import React from 'react';
import { motion } from 'framer-motion';
import { ChevronRight, ExternalLink } from 'lucide-react';
import { useEvent } from '../context/EventContext';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.09, delayChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 22 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] },
  },
};

export function Hero({ onRegisterClick, introDone }) {
  const { config: eventConfig, recordPartnerClick } = useEvent();
  const scrollToAbout = () => {
    const el = document.getElementById('about');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="home"
      className="relative min-h-screen flex flex-col justify-between pt-28 pb-10 overflow-hidden"
    >
      {/* Full-bleed photographic summit hall background (matching reference mood) */}
      <div className="absolute inset-0 -z-0">
        <img
          src="https://pifxeumqxtjqogksogqu.supabase.co/storage/v1/object/public/samvit-media/hero-summit.jpg"
          alt=""
          className="w-full h-full object-cover object-[72%_center] scale-[1.01] select-none"
          aria-hidden="true"
        />
        {/* Deep obsidian left vignette for ultra-crisp editorial typography */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(95deg, rgba(4,7,9,0.96) 0%, rgba(4,7,9,0.82) 38%, rgba(4,10,12,0.34) 68%, rgba(4,7,9,0.52) 100%)',
          }}
        />
        {/* Seamless top & bottom obsidian fade */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(4,7,9,0.68) 0%, transparent 20%, transparent 72%, #040709 100%)',
          }}
        />
        {/* Subtle luminous emerald-cyan light wash behind stage right */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 46% 52% at 74% 52%, rgba(0,229,163,0.12) 0%, rgba(0,229,255,0.06) 45%, transparent 78%)',
          }}
        />
      </div>

      {/* Subtle left-edge vertical scroll rail (like reference image) */}
      <button
        type="button"
        onClick={scrollToAbout}
        aria-label="Scroll down"
        className="hidden xl:flex absolute left-6 bottom-12 z-20 flex-col items-center gap-3 text-ice/50 hover:text-summit transition-colors"
      >
        <span
          className="font-mono text-[9px] uppercase tracking-[0.3em]"
          style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
        >
          Scroll Down
        </span>
        <span className="w-[1px] h-10 bg-gradient-to-b from-summit/80 to-transparent" />
        <span className="w-2.5 h-2.5 rounded-full border border-summit/70" />
      </button>

      {/* Main left-aligned editorial hero content */}
      <div className="relative z-10 flex-1 flex items-center">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 w-full">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate={introDone ? 'visible' : 'hidden'}
            className="max-w-2xl"
          >
            {/* Eyebrow date & venue line */}
            <motion.div
              variants={itemVariants}
              className="mb-5 font-mono text-[11px] sm:text-xs uppercase tracking-[0.22em] text-summit"
            >
              {eventConfig.meta.date} <span className="text-ice/35 mx-2">|</span>{' '}
              <span className="text-ice/75">{eventConfig.meta.venue}</span>
            </motion.div>

            {/* Monumental Hero Heading (reference-inspired contrast: crisp white + luminous accent) */}
            <motion.h1
              variants={itemVariants}
              className="font-display font-bold text-4xl sm:text-6xl lg:text-[4.35rem] leading-[1.06] tracking-[-0.02em] text-white"
            >
              {eventConfig.brand.name} {eventConfig.brand.year} —
              <span className="block mt-1">
                Think Beyond.{' '}
                <span className="text-summit-accent drop-shadow-[0_0_28px_rgba(0,229,163,0.3)]">
                  Build the Impossible.
                </span>
              </span>
            </motion.h1>

            {/* Concise supporting description */}
            <motion.p
              variants={itemVariants}
              className="mt-6 max-w-lg text-sm sm:text-base leading-relaxed text-ice/72 font-normal"
            >
              {eventConfig.brand.heroSupport}
            </motion.p>

            {/* Action buttons (solid emerald-cyan primary + ghost outlined secondary) */}
            <motion.div
              variants={itemVariants}
              className="mt-9 flex flex-wrap items-center gap-4"
            >
              <button
                type="button"
                onClick={onRegisterClick}
                className="btn-summit rounded-md px-7 py-3.5 text-sm font-heading font-bold tracking-[0.04em] inline-flex items-center gap-2"
              >
                <span>Register Now</span>
                <ChevronRight className="w-4 h-4 stroke-[2.5]" />
              </button>

              <button
                type="button"
                onClick={scrollToAbout}
                className="group rounded-md border border-ice/22 bg-void/45 backdrop-blur-md px-7 py-3.5 text-sm font-heading font-semibold tracking-[0.04em] text-ice/90 transition-all hover:border-summit/65 hover:text-white hover:bg-summit/10 inline-flex items-center gap-2"
              >
                <span>Explore Event</span>
                <ChevronRight className="w-4 h-4 text-summit transition-transform group-hover:translate-x-0.5" />
              </button>
            </motion.div>

            {/* Promotional Partner Payment & Registration Anchor Link (editable live in /admin) */}
            {eventConfig.partnerLink?.mode !== 'form' && eventConfig.partnerLink?.url && (
              <motion.div variants={itemVariants} className="mt-5">
                <a
                  href={eventConfig.partnerLink.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={recordPartnerClick}
                  className="group inline-flex items-center gap-2 rounded-full border border-summit/30 bg-summit/[0.06] px-4 py-1.5 text-[11px] font-mono text-ice/80 hover:border-summit hover:text-summit transition-all"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-summit" />
                  <span>{eventConfig.partnerLink.buttonLabel}</span>
                  <ExternalLink className="w-3 h-3 text-summit transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              </motion.div>
            )}
          </motion.div>
        </div>
      </div>

      {/* Bottom metadata rail (clean vertical dividers like reference) */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={introDone ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
        transition={{ delay: 0.75, duration: 0.65 }}
        className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 w-full pt-10"
      >
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-mono text-ice/65">
          <span>{eventConfig.meta.date}</span>
          <span className="h-3.5 w-[1px] bg-ice/25" aria-hidden="true" />
          <span>{eventConfig.meta.venue}</span>
          <span className="h-3.5 w-[1px] bg-ice/25" aria-hidden="true" />
          <span className="text-summit">{eventConfig.meta.duration} · {eventConfig.meta.teamSize}</span>
          <span className="h-3.5 w-[1px] bg-ice/25" aria-hidden="true" />
          <span className="text-white font-semibold">{eventConfig.meta.registrationFee}</span>
          <span className="h-3.5 w-[1px] bg-ice/25 hidden sm:inline-block" aria-hidden="true" />
          <span className="hidden sm:inline text-cyan-electric">{eventConfig.meta.registrationStatus}</span>
        </div>
      </motion.div>
    </section>
  );
}
