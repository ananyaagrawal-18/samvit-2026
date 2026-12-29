import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useEvent } from '../context/EventContext';

const TABS = [
  { id: 'all', label: 'Full Schedule' },
  { id: 'pre', label: 'Pre-Event' },
  { id: 'day1', label: 'Day 01' },
  { id: 'day2', label: 'Day 02' },
];

function getBucket(item) {
  const tag = (item.tag || '').toUpperCase();
  if (tag.includes('PRE') || tag.includes('COLLAB')) return 'pre';
  if (tag.includes('DAY 01') || tag.includes('SPRINT') || tag.includes('CHECK')) return 'day1';
  if (tag.includes('DAY 02') || tag.includes('EVAL') || tag.includes('FINALE')) return 'day2';
  const num = Number(item.phase);
  if (num <= 2) return 'pre';
  if (num <= 5) return 'day1';
  return 'day2';
}

export function Timeline() {
  const { config: eventConfig } = useEvent();
  const [activeTab, setActiveTab] = useState('all');

  const items =
    activeTab === 'all'
      ? eventConfig.timeline
      : eventConfig.timeline.filter((item) => getBucket(item) === activeTab);

  return (
    <section id="timeline" className="relative py-24 sm:py-32 overflow-hidden">
      <div className="absolute top-0 inset-x-0 h-[1px] section-seam" aria-hidden="true" />

      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Top bar: left heading + right interactive Day pills (matching reference!) */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-3 mb-3 font-mono text-[11px] uppercase tracking-[0.26em] text-summit">
              <span>Event Schedule</span>
              <span className="w-8 h-[1px] bg-summit/55" />
            </div>
            <h2 className="font-display font-bold text-3xl sm:text-5xl tracking-[-0.02em] text-white">
              Mark Your <span className="text-summit-accent">Calendar</span>
            </h2>
          </motion.div>

          {/* Interactive Day Tabs */}
          <div className="inline-flex flex-wrap items-center gap-2 rounded-xl border border-white/[0.08] bg-void/60 p-1.5 backdrop-blur-md">
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative px-4 py-2 rounded-lg text-xs font-heading font-semibold tracking-[0.04em] transition-all ${
                    active
                      ? 'text-[#04120E]'
                      : 'text-ice/60 hover:text-ice'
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

        {/* Split layout: Left sleek vertical rail, Right glowing summit stage photograph */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left: Clean vertical schedule rail */}
          <div className="lg:col-span-6 relative">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.28 }}
                className="relative space-y-6"
              >
                {/* Vertical glowing spine */}
                <div
                  className="absolute top-2 bottom-2 left-[106px] sm:left-[126px] w-[1.5px] bg-gradient-to-b from-summit/80 via-cyan-electric/45 to-summit/20"
                  aria-hidden="true"
                />

                {items.map((item, idx) => (
                  <motion.div
                    key={item.phase}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.04, duration: 0.35 }}
                    className="group grid grid-cols-[96px_1fr] sm:grid-cols-[116px_1fr] gap-6 sm:gap-8 items-start relative"
                  >
                    {/* Left timestamp */}
                    <div className="text-right pt-0.5 pr-1">
                      <div className="font-mono text-[11px] sm:text-xs font-semibold text-ice/80 group-hover:text-summit transition-colors leading-tight">
                        {item.time.replace('[', '').replace(']', '').split('–')[0].trim()}
                      </div>
                      <div className="font-mono text-[9px] text-ice/40 mt-0.5">
                        {item.tag}
                      </div>
                    </div>

                    {/* Node dot on spine */}
                    <div
                      className="absolute left-[106px] sm:left-[126px] top-1.5 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-summit ring-4 ring-[#040709] shadow-[0_0_12px_rgba(0,229,163,0.9)] group-hover:scale-125 transition-transform"
                      aria-hidden="true"
                    />

                    {/* Right title + description */}
                    <div className="pl-2 pb-1 border-b border-white/[0.04]">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5">
                        <h3 className="font-display font-semibold text-base sm:text-lg text-white group-hover:text-summit transition-colors">
                          {item.title}
                        </h3>
                        <span className="font-mono text-[10px] text-ice/40">
                          {item.date}
                        </span>
                      </div>
                      <p className="mt-1 text-xs sm:text-sm text-ice/58 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Right: Glowing framed summit stage photograph (matching reference!) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, x: 20 }}
            whileInView={{ opacity: 1, scale: 1, x: 0 }}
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
              <div className="absolute inset-0 bg-gradient-to-t from-[#040709]/85 via-transparent to-transparent pointer-events-none" />

              {/* Subtle summit caption overlay */}
              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-summit">
                    Main Arena · {eventConfig.meta.duration}
                  </span>
                  <div className="font-display font-bold text-lg sm:text-xl text-white mt-0.5">
                    Keynotes, Build Sprints &amp; Grand Finale
                  </div>
                </div>
                <div className="hidden sm:flex items-center gap-2 rounded-full border border-summit/40 bg-void/75 backdrop-blur-md px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-summit">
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
