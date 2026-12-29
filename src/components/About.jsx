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

  return (
    <section id="about" className="relative py-24 sm:py-32 overflow-hidden">
      {/* Subtle horizontal glow seam */}
      <div className="absolute top-0 inset-x-0 h-[1px] section-seam" aria-hidden="true" />

      {/* Center ambient emerald-cyan glow behind the 3D ribbon */}
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[680px] h-[520px] rounded-full blur-[130px] opacity-25"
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
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <div className="inline-flex items-center gap-3 mb-4 font-mono text-[11px] uppercase tracking-[0.26em] text-summit">
              <span>About SAMVIT</span>
              <span className="w-10 h-[1px] bg-summit/60" />
            </div>

            <h2 className="font-display font-bold text-3xl sm:text-5xl leading-[1.08] tracking-[-0.02em] text-white">
              More Than Just a <span className="text-summit-accent">Hackathon</span>
            </h2>

            <p className="mt-5 text-sm sm:text-base leading-relaxed text-ice/68">
              {eventConfig.about.paragraphs[0]}
            </p>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-ice/58">
              {eventConfig.about.paragraphs[1]}
            </p>

            {/* Primary pill CTA matching reference ("Our Vision >") */}
            <div className="mt-8">
              <button
                type="button"
                onClick={scrollToDomains}
                className="btn-summit rounded-md px-6 py-3 text-xs sm:text-sm font-heading font-bold tracking-[0.04em] inline-flex items-center gap-1.5"
              >
                <span>Explore Domains</span>
                <ChevronRight className="w-4 h-4 stroke-[2.5]" />
              </button>
            </div>

            {/* Clean compact animated statistics grid */}
            <div className="mt-10 pt-8 border-t border-white/[0.08] grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-x-6 gap-y-5">
              {eventConfig.about.stats.map((stat) => (
                <div key={stat.id}>
                  <div className="font-display font-bold text-2xl sm:text-3xl text-white">
                    <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                  </div>
                  <div className="mt-0.5 text-xs font-mono uppercase tracking-[0.12em] text-summit/85">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right column: Floating 3D smoked-glass ribbon + dual stacked glowing photo cards */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 relative min-h-[420px] sm:min-h-[500px] flex items-center justify-center"
          >
            {/* Central 3D smoked-glass twisted ribbon sculpture */}
            <div className="w-full max-w-[460px] aspect-square lg:-ml-20 opacity-95">
              <AboutRibbon3D />
            </div>

            {/* Stacked sleek rounded showcase photo cards on the right (matching reference layout!) */}
            <div className="hidden sm:flex flex-col gap-5 absolute right-0 top-1/2 -translate-y-1/2 w-[46%] max-w-[290px]">
              <motion.div
                initial={{ opacity: 0, y: -18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.15, duration: 0.7 }}
                className="group relative rounded-2xl overflow-hidden border border-summit/25 bg-[#060E10] shadow-[0_20px_50px_rgba(0,0,0,0.65),0_0_24px_rgba(0,229,163,0.12)] aspect-[16/10]"
              >
                <img
                  src={
                    hasRoboticsImage
                      ? '/images/about-robotics.jpg'
                      : 'https://pifxeumqxtjqogksogqu.supabase.co/storage/v1/object/public/samvit-media/hero-summit.jpg'
                  }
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
                  src="https://pifxeumqxtjqogksogqu.supabase.co/storage/v1/object/public/samvit-media/summit-stage.jpg"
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
