import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { useEvent } from '../context/EventContext';
import { Trophy3D } from './Trophy3D';

function TrophyPodiumItem({ prize, index, className = '' }) {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ delay: index * 0.1, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`group flex flex-col items-center text-center ${
        prize.featured ? 'sm:-mt-8' : ''
      } ${className}`}
    >
      {/* Real gleaming Three.js 3D Metallic Trophy */}
      <div className={`relative w-full ${prize.featured ? 'h-48 sm:h-64' : 'h-36 sm:h-52'}`}>
        <div
          className="pointer-events-none absolute inset-x-4 top-6 bottom-4 rounded-full blur-[42px] opacity-28 group-hover:opacity-55 transition-opacity"
          style={{ background: prize.accent }}
          aria-hidden="true"
        />
        <Trophy3D metal={prize.metal} hovered={hovered} />
      </div>

      {/* Sleek pedestal amount plate */}
      <div
        className="relative w-full max-w-[195px] -mt-2 sm:-mt-3 rounded-xl border bg-[#060E10]/88 backdrop-blur-md px-3 sm:px-4 py-3 sm:py-3.5 transition-all duration-300 group-hover:-translate-y-1"
        style={{
          borderColor: hovered ? `${prize.accent}88` : `${prize.accent}35`,
          boxShadow: hovered ? `0 12px 34px rgba(0,0,0,0.65), 0 0 26px ${prize.glow}` : '0 10px 28px rgba(0,0,0,0.55)',
        }}
      >
        <div className="font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.2em]" style={{ color: prize.accent }}>
          {prize.place}
        </div>
        <div className="mt-1 font-display font-bold text-lg sm:text-2xl text-white tracking-tight">
          {prize.amount}
        </div>
        <div
          className="absolute bottom-0 left-3 right-3 h-[2px] rounded-full opacity-80 group-hover:opacity-100"
          style={{ background: prize.accent, boxShadow: `0 0 10px ${prize.accent}` }}
        />
      </div>
    </motion.div>
  );
}

export function Prizes({ onRegisterClick }) {
  const { config: eventConfig } = useEvent();
  const gold = eventConfig.prizes.items.find((p) => p.metal === 'gold');
  const silver = eventConfig.prizes.items.find((p) => p.metal === 'silver');
  const bronze = eventConfig.prizes.items.find((p) => p.metal === 'bronze');

  return (
    <section id="prizes" className="relative py-20 sm:py-36 overflow-hidden">
      <div className="absolute top-0 inset-x-0 h-[1px] section-seam" aria-hidden="true" />

      {/* Dramatic dark obsidian volcanic mountain ridge horizon backdrop */}
      <div className="absolute inset-0 -z-0">
        <img
          src="https://pifxeumqxtjqogksogqu.supabase.co/storage/v1/object/public/samvit-media/prizes-terrain.jpg"
          alt=""
          className="w-full h-full object-cover object-bottom opacity-95 select-none"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, #040709 0%, rgba(4,7,9,0.52) 48%, rgba(4,7,9,0.18) 78%, rgba(4,7,9,0.92) 100%)',
          }}
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left column: centered on phone/tablet, left-aligned on desktop */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.65 }}
            className="lg:col-span-4 text-center lg:text-left"
          >
            <div className="inline-flex items-center gap-3 mb-3 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.26em] text-summit">
              <span>Prizes &amp; Rewards</span>
              <span className="w-8 h-[1px] bg-summit/55" />
            </div>

            <h2 className="font-display font-bold text-3xl sm:text-5xl leading-[1.08] tracking-[-0.02em] text-white">
              Innovate. Win. <span className="text-summit-accent">Grow.</span>
            </h2>

            <p className="mt-4 text-sm sm:text-base text-ice/68 leading-relaxed max-w-md mx-auto lg:mx-0">
              Exciting rewards, sculpted metallic trophies, cloud credits, and mentorship await the
              brightest minds at SAMVIT 2027.
            </p>

            <div className="mt-5 font-mono text-xs uppercase tracking-[0.18em] text-ice/55">
              Total Prize Pool:{' '}
              <span className="text-summit font-semibold">{eventConfig.prizes.totalPool}</span>
            </div>

            <div className="mt-7 sm:mt-8 flex justify-center lg:justify-start">
              <button
                type="button"
                onClick={onRegisterClick}
                className="w-full sm:w-auto btn-summit rounded-lg sm:rounded-md px-6 py-3.5 sm:py-3 text-xs sm:text-sm font-heading font-bold tracking-[0.04em] inline-flex items-center justify-center gap-1.5"
              >
                <span>Compete For Prizes</span>
                <ChevronRight className="w-4 h-4 stroke-[2.5]" />
              </button>
            </div>
          </motion.div>

          {/* Right column: Heroic pyramid podium on mobile (Gold top center, Silver + Bronze side-by-side below!) */}
          <div className="lg:col-span-8 pt-2 sm:pt-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-6 items-end">
              {gold && (
                <TrophyPodiumItem
                  prize={gold}
                  index={0}
                  className="col-span-2 sm:col-span-1 max-w-[230px] mx-auto w-full sm:max-w-none"
                />
              )}
              {silver && <TrophyPodiumItem prize={silver} index={1} />}
              {bronze && <TrophyPodiumItem prize={bronze} index={2} />}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
