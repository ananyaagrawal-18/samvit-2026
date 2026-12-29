import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useEvent } from '../context/EventContext';

const TABS = [
  { id: 'all', label: 'All' },
  { id: 'pre', label: 'Pre-Event' },
  { id: 'day', label: '20 Feb' },
];

function getBucket(item) {
  const tag = (item.tag || '').toUpperCase();
  if (tag.includes('PRE')) return 'pre';
  const num = Number(item.phase);
  if (num <= 2) return 'pre';
  return 'day';
}

export function Timeline() {
  const { config: eventConfig } = useEvent();
  const [activeTab, setActiveTab] = useState('all');

  const items =
    activeTab === 'all'
      ? eventConfig.timeline
      : eventConfig.timeline.filter((item) => getBucket(item) === activeTab);

  return (
    <section id="timeline" className="relative py-20 sm:py-32 overflow-hidden">
      <div className="absolute top-0 inset-x-0 h-[1px] section-seam" aria-hidden="true" />

      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Top bar: centered on phone, split on md+ */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 sm:mb-14">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6 }}
            className="text-center md:text-left"
          >
            <div className="inline-flex items-center gap-3 mb-3 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.26em] text-summit">
              <span>Event Schedule</span>
              <span className="w-8 h-[1px] bg-summit/55" />
            </div>
            <h2 className="font-display font-bold text-3xl sm:text-5xl tracking-[-0.02em] text-white">
              Mark Your <span className="text-summit-accent">Calendar</span>
            </h2>
          </motion.div>

          {/* Balanced full-width tab bar on mobile */}
          <div className="grid grid-cols-3 sm:inline-flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-void/65 p-1.5 backdrop-blur-md w-full md:w-auto">
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative px-3 sm:px-5 py-2.5 sm:py-2 rounded-lg text-xs font-heading font-semibold tracking-[0.03em] whitespace-nowrap text-center transition-all ${
                    active ? 'text-[#04120E]' : 'text-ice/60 hover:text-ice'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="schedule-active-tab"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-lg bg-gradient-to-r from-summit to-cyan-electric shadow-[0_0_18px_rgba(0,229,163,0.4)]"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Split layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-10 items-center">
          {/* Left: Clean left-spine on mobile, classic centered Time | Dot | Content on md+ */}
          <div className="lg:col-span-6 relative">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.28 }}
                className="relative space-y-5 sm:space-y-6"
              >
                {/* Mobile left spine */}
                <div
                  className="md:hidden absolute top-2 bottom-2 left-[11px] w-[1.5px] bg-gradient-to-b from-summit/85 via-cyan-electric/45 to-summit/20"
                  aria-hidden="true"
                />
                {/* Desktop aligned spine */}
                <div
                  className="hidden md:block absolute top-2 bottom-2 left-[132px] w-[1.5px] bg-gradient-to-b from-summit/80 via-cyan-electric/45 to-summit/20"
                  aria-hidden="true"
                />

                {items.map((item, idx) => (
                  <motion.div
                    key={item.phase}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.04, duration: 0.35 }}
                    className="group relative pl-9 md:pl-0 md:grid md:grid-cols-[116px_32px_1fr] md:items-start"
                  >
                    {/* Desktop left timestamp */}
                    <div className="hidden md:block text-right pt-0.5 pr-1">
                      <div className="font-mono text-xs font-semibold text-ice/80 group-hover:text-summit transition-colors leading-tight">
                        {item.time.replace('[', '').replace(']', '').split('–')[0].trim()}
                      </div>
                      <div className="font-mono text-[9px] text-ice/40 mt-0.5">
                        {item.tag}
                      </div>
                    </div>

                    {/* Perfectly centered glowing node dot */}
                    <div className="absolute left-[11px] top-1.5 -translate-x-1/2 md:static md:translate-x-0 md:flex md:justify-center md:pt-1.5">
                      <span className="block w-2.5 h-2.5 rounded-full bg-summit ring-4 ring-[#040709] shadow-[0_0_12px_rgba(0,229,163,0.9)] group-hover:scale-125 transition-transform" />
                    </div>

                    {/* Content block */}
                    <div className="pb-3 md:pb-1 border-b border-white/[0.06] md:border-white/[0.04]">
                      {/* Mobile time + tag badge */}
                      <div className="md:hidden flex flex-wrap items-center gap-2 mb-1">
                        <span className="font-mono text-[10px] font-semibold text-summit">
                          {item.time.replace('[', '').replace(']', '').trim()}
                        </span>
                        <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-ice/45">
                          · {item.tag}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-baseline justify-between md:justify-start gap-x-3 gap-y-0.5">
                        <h3 className="font-display font-semibold text-base sm:text-lg text-white group-hover:text-summit transition-colors">
                          {item.title}
                        </h3>
                        <span className="font-mono text-[10px] text-ice/42">
                          {item.date}
                        </span>
                      </div>
                      <p className="mt-1 text-xs sm:text-sm text-ice/60 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Right: Glowing framed summit stage photograph */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            whileInView={{ opacity: 1, scale: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            <div className="group relative rounded-2xl overflow-hidden border border-summit/25 bg-[#060E10] shadow-[0_24px_80px_rgba(0,0,0,0.7),0_0_40px_rgba(0,229,163,0.12)]">
              <div className="aspect-[16/10] overflow-hidden">
                <img
                  src="https://pifxeumqxtjqogksogqu.supabase.co/storage/v1/object/public/samvit-media/summit-stage.jpg"
                  alt="SAMVIT 2026 keynote auditorium and hackathon arena"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-[#040709]/88 via-transparent to-transparent pointer-events-none" />

              <div className="absolute bottom-4 left-4 right-4 sm:bottom-5 sm:left-5 sm:right-5 flex items-end justify-between gap-3">
                <div>
                  <span className="font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.2em] text-summit">
                    Main Arena · {eventConfig.meta.duration}
                  </span>
                  <div className="font-display font-bold text-sm sm:text-xl text-white mt-0.5">
                    Keynotes, Build Sprints &amp; Grand Finale
                  </div>
                </div>
                <div className="hidden sm:flex items-center gap-2 rounded-full border border-summit/40 bg-void/75 backdrop-blur-md px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-summit shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-summit animate-pulse" />
                  <span>{eventConfig.meta.date}</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
