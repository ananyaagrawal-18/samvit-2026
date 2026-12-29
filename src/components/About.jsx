import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { useEvent } from '../context/EventContext';
import { AboutRibbon3D } from './AboutRibbon3D';

function AnimatedCounter({ value, suffix = '' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return undefined;
    const duration = 1250;
    const start = performance.now();
    let rafId;
    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.floor(eased * value));
      if (p < 1) rafId = requestAnimationFrame(tick);
      else setDisplay(value);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [inView, value]);

  return (
    <span ref={ref} className="tabular-nums">
      {display}
      {suffix}
    </span>
  );
}

export function About({ hasRoboticsImage = false }) {
  const { config: eventConfig } = useEvent();
  const scrollToDomains = () => {
    const el = document.getElementById('domains');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const card1Img = hasRoboticsImage
    ? '/images/about-robotics.jpg'
    : 'https://pifxeumqxtjqogksogqu.supabase.co/storage/v1/object/public/samvit-media/hero-summit.jpg';
  const card2Img =
    'https://pifxeumqxtjqogksogqu.supabase.co/storage/v1/object/public/samvit-media/summit-stage.jpg';

  return (
    <section id="about" className="relative py-20 sm:py-32 overflow-hidden">
      <div className="absolute top-0 inset-x-0 h-[1px] section-seam" aria-hidden="true" />

      <div
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] sm:w-[680px] h-[420px] sm:h-[520px] rounded-full blur-[120px] opacity-25"
        style={{
          background:
            'radial-gradient(circle, rgba(0,229,163,0.45) 0%, rgba(0,229,255,0.22) 48%, transparent 80%)',
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6 items-center">
          {/* Left column: Crisp editorial typography + stats */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 text-center sm:text-left"
          >
            <div className="inline-flex items-center gap-3 mb-3 sm:mb-4 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.26em] text-summit">
              <span>About SAMVIT</span>
              <span className="w-8 sm:w-10 h-[1px] bg-summit/60" />
            </div>

            <h2 className="font-display font-bold text-3xl sm:text-5xl leading-[1.08] tracking-[-0.02em] text-white">
              More Than Just a <span className="text-summit-accent">Hackathon</span>
            </h2>

            <p className="mt-4 sm:mt-5 text-sm sm:text-base leading-relaxed text-ice/68">
              {eventConfig.about.paragraphs[0]}
            </p>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-ice/58">
              {eventConfig.about.paragraphs[1]}
            </p>

            <div className="mt-7 sm:mt-8 flex justify-center sm:justify-start">
              <button
                type="button"
                onClick={scrollToDomains}
                className="w-full sm:w-auto btn-summit rounded-lg sm:rounded-md px-6 py-3.5 sm:py-3 text-xs sm:text-sm font-heading font-bold tracking-[0.04em] inline-flex items-center justify-center gap-1.5"
              >
                <span>Explore Domains</span>
                <ChevronRight className="w-4 h-4 stroke-[2.5]" />
              </button>
            </div>

            {/* Crisp symmetric stats grid (cards on mobile, clean open grid on desktop) */}
            <div className="mt-9 sm:mt-10 pt-7 sm:pt-8 border-t border-white/[0.08] grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-3 sm:gap-x-6 sm:gap-y-5">
              {eventConfig.about.stats.map((stat) => (
                <div
                  key={stat.id}
                  className="rounded-xl border border-white/[0.08] bg-void/40 p-3.5 sm:p-0 sm:border-0 sm:bg-transparent text-center sm:text-left"
                >
                  <div className="font-display font-bold text-2xl sm:text-3xl text-white">
                    <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                  </div>
                  <div className="mt-1 text-[10px] sm:text-xs font-mono uppercase tracking-[0.1em] sm:tracking-[0.12em] text-summit/85">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right column: Floating 3D ribbon + showcase cards */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 relative flex flex-col sm:flex-row items-center justify-center gap-5 sm:min-h-[480px]"
          >
            {/* Central 3D smoked-glass twisted ribbon sculpture */}
            <div className="w-full max-w-[260px] sm:max-w-[440px] aspect-square lg:-ml-20 opacity-95">
              <AboutRibbon3D />
            </div>

            {/* Mobile symmetric 2-column showcase cards */}
            <div className="grid grid-cols-2 gap-3 w-full sm:hidden">
              <div className="relative rounded-xl overflow-hidden border border-summit/25 bg-[#060E10] aspect-[16/10]">
                <img
                  src={card1Img}
                  alt="SAMVIT hardware and innovation showcase"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#040709]/85 via-transparent to-transparent" />
                <span className="absolute bottom-2 left-2.5 font-mono text-[8px] uppercase tracking-[0.18em] text-summit">
                  Frontier Tech
                </span>
              </div>
              <div className="relative rounded-xl overflow-hidden border border-cyan-electric/25 bg-[#060E10] aspect-[16/10]">
                <img
                  src={card2Img}
                  alt="SAMVIT keynote auditorium stage"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#040709]/85 via-transparent to-transparent" />
                <span className="absolute bottom-2 left-2.5 font-mono text-[8px] uppercase tracking-[0.18em] text-cyan-electric">
                  Summit Stage
                </span>
              </div>
            </div>

            {/* Desktop stacked sleek photo cards */}
            <div className="hidden sm:flex flex-col gap-5 absolute right-0 top-1/2 -translate-y-1/2 w-[46%] max-w-[290px]">
              <motion.div
                initial={{ opacity: 0, y: -18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.15, duration: 0.7 }}
                className="group relative rounded-2xl overflow-hidden border border-summit/25 bg-[#060E10] shadow-[0_20px_50px_rgba(0,0,0,0.65),0_0_24px_rgba(0,229,163,0.12)] aspect-[16/10]"
              >
                <img
                  src={card1Img}
                  alt="SAMVIT hardware and innovation showcase"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#040709]/80 via-transparent to-transparent" />
                <span className="absolute bottom-3 left-3 font-mono text-[9px] uppercase tracking-[0.22em] text-summit">
                  Frontier Tech
                </span>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.28, duration: 0.7 }}
                className="group relative rounded-2xl overflow-hidden border border-cyan-electric/25 bg-[#060E10] shadow-[0_20px_50px_rgba(0,0,0,0.65),0_0_24px_rgba(0,229,255,0.12)] aspect-[16/10] -ml-6"
              >
                <img
                  src={card2Img}
                  alt="SAMVIT keynote auditorium stage"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#040709]/80 via-transparent to-transparent" />
                <span className="absolute bottom-3 left-3 font-mono text-[9px] uppercase tracking-[0.22em] text-cyan-electric">
                  Live Summit Stage
                </span>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
