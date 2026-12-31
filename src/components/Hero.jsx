import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronRight, ExternalLink, Zap, Clock, Users, Ticket } from 'lucide-react';
import { useEvent } from '../context/EventContext';
import { HeroElectricFX } from './HeroElectricFX';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.08 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.72, ease: [0.16, 1, 0.3, 1] },
  },
};

function useCountdown(targetIso = '2027-02-20T09:00:00+05:30') {
  const calc = () => {
    const diff = Math.max(0, new Date(targetIso).getTime() - Date.now());
    const d = Math.floor(diff / (1000 * 60 * 60 * 24));
    const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const m = Math.floor((diff / (1000 * 60)) % 60);
    const s = Math.floor((diff / 1000) % 60);
    return { d, h, m, s };
  };
  const [time, setTime] = useState(calc);
  useEffect(() => {
    const id = setInterval(() => setTime(calc()), 1000);
    return () => clearInterval(id);
  }, [targetIso]);
  return time;
}

export function Hero({ onRegisterClick, introDone }) {
  const { config: eventConfig, recordPartnerClick } = useEvent();
  const countdown = useCountdown('2027-02-20T09:00:00+05:30');

  const scrollToAbout = () => {
    const el = document.getElementById('about');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="home"
      className="relative min-h-[100svh] flex flex-col justify-between pt-24 sm:pt-28 pb-8 sm:pb-10 overflow-hidden"
    >
      {/* Full-bleed photographic summit hall with slow cinematic Ken Burns drift */}
      <div className="absolute inset-0 -z-0 overflow-hidden">
        <motion.img
          src="https://pifxeumqxtjqogksogqu.supabase.co/storage/v1/object/public/samvit-media/hero-summit.jpg"
          alt=""
          initial={{ scale: 1.04 }}
          animate={{ scale: [1.02, 1.09, 1.02] }}
          transition={{ duration: 24, repeat: Infinity, ease: 'easeInOut' }}
          className="w-full h-full object-cover object-[76%_center] sm:object-[72%_center] select-none"
          aria-hidden="true"
        />

        {/* Deep mobile & desktop legibility vignette */}
        <div
          className="absolute inset-0 sm:hidden"
          style={{
            background:
              'linear-gradient(180deg, rgba(4,7,9,0.82) 0%, rgba(4,7,9,0.6) 42%, rgba(4,7,9,0.92) 86%, #040709 100%)',
          }}
        />
        <div
          className="hidden sm:block absolute inset-0"
          style={{
            background:
              'linear-gradient(95deg, rgba(4,7,9,0.95) 0%, rgba(4,7,9,0.78) 40%, rgba(4,12,14,0.22) 70%, rgba(4,7,9,0.5) 100%)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(4,7,9,0.72) 0%, transparent 18%, transparent 72%, #040709 100%)',
          }}
        />

        {/* Live atmospheric spotlight sweeps, rising embers & stage micro-lightning! */}
        <HeroElectricFX />

        {/* Subtle luminous emerald horizon pulse across bottom stage */}
        <div
          className="pointer-events-none absolute -bottom-10 right-0 w-[680px] h-[220px] rounded-full blur-[110px] opacity-30"
          style={{
            background: 'radial-gradient(circle, rgba(0,229,163,0.65) 0%, rgba(0,229,255,0.25) 55%, transparent 80%)',
          }}
          aria-hidden="true"
        />
      </div>

      {/* Left-edge vertical scroll rail (desktop only) */}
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
        <motion.span
          animate={{ y: [0, 5, 0] }}
          transition={{ duration: 1.8, repeat: Infinity }}
          className="w-2.5 h-2.5 rounded-full border border-summit/80 shadow-[0_0_10px_rgba(0,229,163,0.7)]"
        />
      </button>

      {/* Main Hero Grid */}
      <div className="relative z-10 flex-1 flex items-center">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6 items-center">
            {/* Left monumental column */}
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate={introDone ? 'visible' : 'hidden'}
              className="lg:col-span-8 max-w-3xl text-center sm:text-left mx-auto sm:mx-0"
            >
              {/* Animated Live Summit Status Badge */}
              <motion.div variants={itemVariants} className="mb-5 flex justify-center sm:justify-start">
                <span className="inline-flex items-center gap-2.5 rounded-full border border-summit/45 bg-[#041411]/75 backdrop-blur-md px-4 py-1.5 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-summit shadow-[0_0_24px_rgba(0,229,163,0.22)]">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-summit opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-summit" />
                  </span>
                  <span>{eventConfig.meta.registrationStatus} · {eventConfig.meta.date}</span>
                </span>
              </motion.div>

              {/* Show-stopping kinetic hero headline with sweeping chrome-emerald shimmer */}
              <motion.h1
                variants={itemVariants}
                className="font-orbitron font-black text-[2.35rem] sm:text-6xl lg:text-[4.6rem] leading-[1.04] tracking-[0.02em] text-white"
              >
                <span className="inline-flex flex-wrap items-baseline justify-center sm:justify-start gap-x-3 sm:gap-x-4">
                  <span className="text-metallic drop-shadow-[0_0_32px_rgba(0,229,163,0.25)]">
                    {eventConfig.brand.name}
                  </span>
                  <span className="text-summit-accent drop-shadow-[0_0_32px_rgba(0,229,163,0.45)]">
                    {eventConfig.brand.year}
                  </span>
                </span>
                <span className="block mt-2.5 font-display font-bold text-2xl sm:text-4xl lg:text-[2.65rem] leading-[1.15] tracking-[-0.015em] text-white">
                  Think Beyond.{' '}
                  <span className="relative inline-block text-summit-accent">
                    Build the Impossible.
                    <motion.span
                      initial={{ scaleX: 0 }}
                      animate={introDone ? { scaleX: 1 } : { scaleX: 0 }}
                      transition={{ delay: 0.55, duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                      className="block h-[2px] mt-1 origin-left bg-gradient-to-r from-summit via-cyan-electric to-transparent shadow-[0_0_12px_rgba(0,229,163,0.85)]"
                    />
                  </span>
                </span>
              </motion.h1>

              {/* Supporting copy */}
              <motion.p
                variants={itemVariants}
                className="mt-5 max-w-xl mx-auto sm:mx-0 text-sm sm:text-base leading-relaxed text-ice/75"
              >
                {eventConfig.brand.heroSupport}
              </motion.p>

              {/* Live Ticking Countdown to 20 Feb 2027 */}
              <motion.div
                variants={itemVariants}
                className="mt-6 flex items-center justify-center sm:justify-start gap-2.5 sm:gap-3"
              >
                {[
                  { label: 'Days', val: String(countdown.d).padStart(2, '0') },
                  { label: 'Hrs', val: String(countdown.h).padStart(2, '0') },
                  { label: 'Min', val: String(countdown.m).padStart(2, '0') },
                  { label: 'Sec', val: String(countdown.s).padStart(2, '0') },
                ].map((unit) => (
                  <div
                    key={unit.label}
                    className="min-w-[64px] sm:min-w-[74px] rounded-xl border border-summit/25 bg-[#051214]/72 backdrop-blur-md px-2.5 py-2.5 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                  >
                    <div className="font-orbitron font-bold text-lg sm:text-2xl text-white tabular-nums leading-none">
                      {unit.val}
                    </div>
                    <div className="mt-1 font-mono text-[9px] uppercase tracking-[0.2em] text-summit/85">
                      {unit.label}
                    </div>
                  </div>
                ))}
              </motion.div>

              {/* High-impact CTAs */}
              <motion.div
                variants={itemVariants}
                className="mt-8 grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-3 sm:gap-4"
              >
                <button
                  type="button"
                  onClick={onRegisterClick}
                  className="w-full sm:w-auto btn-summit rounded-lg sm:rounded-md px-8 py-4 text-sm font-heading font-bold tracking-[0.06em] inline-flex items-center justify-center gap-2"
                >
                  <Zap className="w-4 h-4 fill-current" />
                  <span>Register Now</span>
                  <ChevronRight className="w-4 h-4 stroke-[2.5]" />
                </button>

                <button
                  type="button"
                  onClick={scrollToAbout}
                  className="w-full sm:w-auto group rounded-lg sm:rounded-md border border-ice/25 bg-void/55 backdrop-blur-md px-7 py-4 text-sm font-heading font-semibold tracking-[0.04em] text-ice/92 transition-all hover:border-summit hover:text-white hover:bg-summit/10 inline-flex items-center justify-center gap-2"
                >
                  <span>Explore Event</span>
                  <ChevronRight className="w-4 h-4 text-summit transition-transform group-hover:translate-x-0.5" />
                </button>
              </motion.div>

              {/* Partner Payment & Registration Anchor */}
              {eventConfig.partnerLink?.mode !== 'form' && eventConfig.partnerLink?.url && (
                <motion.div variants={itemVariants} className="mt-4 flex justify-center sm:justify-start">
                  <a
                    href={eventConfig.partnerLink.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={recordPartnerClick}
                    className="group inline-flex items-center gap-2 rounded-full border border-summit/30 bg-summit/[0.08] px-4 py-2 text-[11px] font-mono text-ice/85 hover:border-summit hover:text-summit transition-all"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-summit shrink-0" />
                    <span>{eventConfig.partnerLink.buttonLabel}</span>
                    <ExternalLink className="w-3 h-3 text-summit shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                </motion.div>
              )}
            </motion.div>

            {/* Right desktop sculpted holographic HUD orbital core */}
            <motion.div
              initial={{ opacity: 0, scale: 0.88 }}
              animate={introDone ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.88 }}
              transition={{ delay: 0.35, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              className="hidden lg:flex lg:col-span-4 justify-end"
            >
              <motion.div
                whileHover={{ scale: 1.03, rotateY: -5, rotateX: 3 }}
                transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                style={{ perspective: 900 }}
                className="group relative w-[330px] h-[330px] flex items-center justify-center"
              >
                {/* Concentric orbital radar rings framing the HUD cleanly */}
                <div className="absolute inset-0 rounded-full border border-summit/18 border-dashed animate-spin-slow" />
                <div
                  className="absolute inset-3 rounded-full border border-transparent"
                  style={{
                    borderTopColor: 'rgba(0, 229, 163, 0.75)',
                    borderBottomColor: 'rgba(0, 229, 255, 0.35)',
                    animation: 'spin-slow 12s linear infinite reverse',
                  }}
                />
                <div
                  className="absolute inset-8 rounded-full border border-white/[0.06]"
                  style={{
                    borderLeftColor: 'rgba(0, 229, 255, 0.45)',
                    animation: 'spin-slow 18s linear infinite',
                  }}
                />
                {/* Soft glowing orbiting node dot */}
                <div
                  className="absolute inset-3 rounded-full pointer-events-none"
                  style={{ animation: 'spin-slow 12s linear infinite reverse' }}
                >
                  <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-summit shadow-[0_0_12px_rgba(0,229,163,0.95)]" />
                </div>

                {/* Inner luminous emerald-cyan aura */}
                <div
                  className="pointer-events-none absolute inset-12 rounded-full blur-3xl opacity-38 group-hover:opacity-60 transition-opacity duration-500"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(0,229,163,0.6) 0%, rgba(0,229,255,0.28) 55%, transparent 82%)',
                  }}
                />

                {/* Translucent floating glass-ring HUD card (no flat boxy card!) */}
                <div className="relative w-[228px] rounded-[26px] border border-summit/35 bg-gradient-to-b from-[#06181A]/68 via-[#041013]/58 to-[#030A0D]/72 backdrop-blur-xl px-5 py-6 text-center shadow-[0_24px_70px_rgba(0,0,0,0.55),0_0_40px_rgba(0,229,163,0.16),inset_0_1px_0_rgba(255,255,255,0.16)] overflow-hidden">
                  {/* Top razor-thin glowing accent laser */}
                  <div className="absolute top-0 inset-x-6 h-[1.5px] bg-gradient-to-r from-transparent via-summit to-transparent shadow-[0_0_10px_#00E5A3]" />

                  {/* Subtle precision HUD corner ticks */}
                  <span className="absolute top-2.5 left-2.5 w-2.5 h-2.5 border-t border-l border-summit/60 rounded-tl-sm" />
                  <span className="absolute top-2.5 right-2.5 w-2.5 h-2.5 border-t border-r border-summit/60 rounded-tr-sm" />
                  <span className="absolute bottom-2.5 left-2.5 w-2.5 h-2.5 border-b border-l border-cyan-electric/50 rounded-bl-sm" />
                  <span className="absolute bottom-2.5 right-2.5 w-2.5 h-2.5 border-b border-r border-cyan-electric/50 rounded-br-sm" />

                  {/* Hover sheen sweep */}
                  <div className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent" />

                  {/* Status eyebrow */}
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-summit/30 bg-summit/10 px-2.5 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.22em] text-summit">
                    <span className="w-1.5 h-1.5 rounded-full bg-summit animate-pulse" />
                    <span>Live Arena</span>
                  </div>

                  {/* Sculpted hero duration dial */}
                  <div className="mt-4 mb-1 flex items-baseline justify-center gap-0.5">
                    <span className="font-orbitron font-black text-[2.85rem] leading-none text-white drop-shadow-[0_0_18px_rgba(255,255,255,0.28)]">
                      {eventConfig.meta.duration.split(' ')[0]}
                    </span>
                    <span className="font-orbitron font-black text-2xl text-summit-accent drop-shadow-[0_0_16px_rgba(0,229,163,0.55)]">
                      H
                    </span>
                  </div>
                  <div className="text-[9.5px] font-mono uppercase tracking-[0.24em] text-ice/58">
                    Build Sprint
                  </div>

                  {/* Sleek 3-pill horizontal telemetry row */}
                  <div className="mt-5 pt-4 border-t border-white/[0.08] grid grid-cols-3 gap-2">
                    <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] py-2 px-1">
                      <Users className="w-3.5 h-3.5 text-summit mx-auto mb-1" />
                      <div className="font-display font-bold text-xs text-white leading-none">
                        {eventConfig.meta.teamSize.replace(' MEMBERS', '')}
                      </div>
                      <div className="font-mono text-[7.5px] uppercase tracking-[0.12em] text-ice/45 mt-1">
                        Squad
                      </div>
                    </div>

                    <div className="rounded-xl border border-summit/25 bg-summit/[0.07] py-2 px-1">
                      <Ticket className="w-3.5 h-3.5 text-cyan-electric mx-auto mb-1" />
                      <div className="font-display font-bold text-xs text-summit leading-none">
                        {eventConfig.meta.registrationFee.replace(' / TEAM', '')}
                      </div>
                      <div className="font-mono text-[7.5px] uppercase tracking-[0.12em] text-ice/50 mt-1">
                        Entry
                      </div>
                    </div>

                    <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] py-2 px-1">
                      <Clock className="w-3.5 h-3.5 text-summit mx-auto mb-1" />
                      <div className="font-display font-bold text-xs text-white leading-none">
                        {eventConfig.domains.length}
                      </div>
                      <div className="font-mono text-[7.5px] uppercase tracking-[0.12em] text-ice/45 mt-1">
                        Tracks
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Bottom metadata rail */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={introDone ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
        transition={{ delay: 0.75, duration: 0.65 }}
        className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 w-full pt-8"
      >
        <div className="grid grid-cols-2 gap-2 sm:hidden text-center font-mono text-[10px]">
          <div className="rounded-lg border border-white/10 bg-void/65 backdrop-blur-sm px-2.5 py-2 text-ice/80 truncate">
            {eventConfig.meta.date}
          </div>
          <div className="rounded-lg border border-white/10 bg-void/65 backdrop-blur-sm px-2.5 py-2 text-summit truncate">
            {eventConfig.meta.duration} · {eventConfig.meta.teamSize}
          </div>
          <div className="rounded-lg border border-white/10 bg-void/65 backdrop-blur-sm px-2.5 py-2 text-white font-semibold truncate">
            {eventConfig.meta.registrationFee}
          </div>
          <div className="rounded-lg border border-cyan-electric/25 bg-cyan-electric/[0.06] backdrop-blur-sm px-2.5 py-2 text-cyan-electric truncate">
            {eventConfig.meta.registrationStatus}
          </div>
        </div>

        <div className="hidden sm:flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-mono text-ice/65">
          <span>{eventConfig.meta.date}</span>
          <span className="h-3.5 w-[1px] bg-ice/25" aria-hidden="true" />
          <span>{eventConfig.meta.venue}</span>
          <span className="h-3.5 w-[1px] bg-ice/25" aria-hidden="true" />
          <span className="text-summit">{eventConfig.meta.duration} · {eventConfig.meta.teamSize}</span>
          <span className="h-3.5 w-[1px] bg-ice/25" aria-hidden="true" />
          <span className="text-white font-semibold">{eventConfig.meta.registrationFee}</span>
          <span className="h-3.5 w-[1px] bg-ice/25" aria-hidden="true" />
          <span className="text-cyan-electric">{eventConfig.meta.registrationStatus}</span>
        </div>
      </motion.div>
    </section>
  );
}
