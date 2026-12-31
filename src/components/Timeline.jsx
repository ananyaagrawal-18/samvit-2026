import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  UserPlus,
  Users,
  Mic,
  Zap,
  Compass,
  Upload,
  Award,
  Trophy,
  Sparkles,
} from 'lucide-react';
import { useEvent } from '../context/EventContext';

const TABS = [
  { id: 'all', label: 'All Phases' },
  { id: 'pre', label: 'Pre-Event' },
  { id: 'day', label: '20 Feb Sprint' },
];

const PHASE_ICONS = [
  UserPlus,
  Users,
  Mic,
  Zap,
  Compass,
  Upload,
  Award,
  Trophy,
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
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const items =
    activeTab === 'all'
      ? eventConfig.timeline
      : eventConfig.timeline.filter((item) => getBucket(item) === activeTab);

  // Build dynamic ascending trajectory polyline points matching the "Our Story" reference visual!
  const svgW = 1000;
  const svgH = 220;
  const count = Math.max(1, items.length);
  const points = items.map((_, i) => {
    const x = count === 1 ? svgW / 2 : 58 + (i / (count - 1)) * (svgW - 116);
    const progress = count === 1 ? 0.5 : i / (count - 1);
    // Smooth organic upward trajectory with slight realistic wave steps
    const wave = Math.sin(i * 1.45) * 14;
    const y = 185 - progress * 145 + wave * (1 - progress * 0.4);
    return { x, y };
  });

  const pathD = points
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  const areaD =
    points.length > 0
      ? `${pathD} L ${points[points.length - 1].x.toFixed(1)} ${svgH} L ${points[0].x.toFixed(1)} ${svgH} Z`
      : '';

  return (
    <section id="timeline" className="relative py-20 sm:py-32 overflow-hidden">
      <div className="absolute top-0 inset-x-0 h-[1px] section-seam" aria-hidden="true" />

      {/* Dramatic studio spotlight glow mimicking the dark glowing wall in reference */}
      <div
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[420px] opacity-30 blur-[120px]"
        style={{
          background:
            'radial-gradient(ellipse at 50% 25%, rgba(220,255,245,0.22) 0%, rgba(0,229,163,0.18) 38%, rgba(0,229,255,0.08) 65%, transparent 80%)',
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8">
        {/* Top bar */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 sm:mb-14">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6 }}
            className="text-center md:text-left"
          >
            <div className="inline-flex items-center gap-3 mb-3 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.26em] text-summit">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Event Journey</span>
              <span className="w-8 h-[1px] bg-summit/55" />
            </div>
            <h2 className="font-display font-bold text-3xl sm:text-5xl tracking-[-0.02em] text-white">
              The Road to <span className="text-summit-accent">Impact</span>
            </h2>
          </motion.div>

          {/* Balanced tab bar */}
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

        {/* === DESKTOP: Futuristic Ascending Neon Trajectory Board (Our Story inspired!) === */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.35 }}
            className="hidden lg:block relative rounded-3xl border border-summit/20 bg-gradient-to-b from-[#081214]/90 via-[#04090B]/95 to-[#030608] p-8 xl:p-10 shadow-[0_30px_100px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.06)] overflow-hidden"
          >
            {/* Subtle overhead studio spotlight cone */}
            <div
              className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[700px] h-[280px] opacity-35"
              style={{
                background:
                  'radial-gradient(ellipse at 50% 0%, rgba(255,255,255,0.22) 0%, rgba(0,229,163,0.12) 45%, transparent 75%)',
              }}
              aria-hidden="true"
            />

            {/* Ascending glowing SVG trajectory curve */}
            <div className="relative w-full h-[220px]">
              <svg
                viewBox={`0 0 ${svgW} ${svgH}`}
                preserveAspectRatio="none"
                className="w-full h-full overflow-visible"
              >
                <defs>
                  <linearGradient id="tl-stroke" x1="0%" y1="100%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#00E5A3" />
                    <stop offset="55%" stopColor="#26F5C4" />
                    <stop offset="100%" stopColor="#A6FFF0" />
                  </linearGradient>
                  <linearGradient id="tl-area" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#00E5A3" stopOpacity="0.18" />
                    <stop offset="100%" stopColor="#00E5A3" stopOpacity="0" />
                  </linearGradient>
                  <filter id="tl-glow" x="-30%" y="-30%" width="160%" height="160%">
                    <feGaussianBlur stdDeviation="5" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {/* Filled atmospheric area under curve */}
                <motion.path
                  d={areaD}
                  fill="url(#tl-area)"
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 1.0, delay: 0.2 }}
                />

                {/* Soft blurred outer beam */}
                <motion.path
                  d={pathD}
                  fill="none"
                  stroke="#00E5A3"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity="0.28"
                  initial={{ pathLength: 0 }}
                  whileInView={{ pathLength: 1 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
                />

                {/* Razor-sharp glowing neon ascending trajectory line */}
                <motion.path
                  d={pathD}
                  fill="none"
                  stroke="url(#tl-stroke)"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  filter="url(#tl-glow)"
                  initial={{ pathLength: 0 }}
                  whileInView={{ pathLength: 1 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
                />

                {/* Vertical hairline guide rails + glowing milestone nodes */}
                {points.map((pt, idx) => {
                  const isActive = hoveredIdx === idx;
                  const isLast = idx === points.length - 1;
                  return (
                    <g key={idx}>
                      {/* Vertical drop laser guide */}
                      <line
                        x1={pt.x}
                        y1={pt.y + 8}
                        x2={pt.x}
                        y2={svgH + 14}
                        stroke={isActive ? '#00E5A3' : 'rgba(255,255,255,0.12)'}
                        strokeWidth={isActive ? '1.8' : '1'}
                        strokeDasharray={isActive ? undefined : '2 4'}
                      />
                      {/* Pulsing halo */}
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isActive || isLast ? 15 : 10}
                        fill="#00E5A3"
                        opacity={isActive ? 0.38 : isLast ? 0.28 : 0.16}
                      >
                        <animate
                          attributeName="r"
                          values={isLast ? '11;20;11' : '8;14;8'}
                          dur="2.4s"
                          repeatCount="indefinite"
                        />
                      </circle>
                      {/* Solid luminous node */}
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isActive || isLast ? 6.5 : 5}
                        fill="#F4FFFC"
                        stroke="#00E5A3"
                        strokeWidth="2"
                      />
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Aligned milestone columns straight below the trajectory curve */}
            <div
              className="grid gap-3 pt-4"
              style={{
                gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))`,
              }}
            >
              {items.map((item, idx) => {
                const Icon = PHASE_ICONS[idx % PHASE_ICONS.length];
                const isActive = hoveredIdx === idx;
                return (
                  <motion.div
                    key={item.phase}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ delay: 0.2 + idx * 0.06, duration: 0.55 }}
                    className={`group relative flex flex-col items-center text-center px-2 py-4 rounded-2xl border transition-all duration-300 cursor-default ${
                      isActive
                        ? 'border-summit/55 bg-summit/[0.08] -translate-y-1.5 shadow-[0_14px_40px_rgba(0,0,0,0.5),0_0_24px_rgba(0,229,163,0.18)]'
                        : 'border-transparent hover:border-summit/30'
                    }`}
                  >
                    {/* Minimal outlined luminous icon */}
                    <div
                      className={`w-11 h-11 rounded-xl border flex items-center justify-center mb-3 transition-all duration-300 ${
                        isActive
                          ? 'border-summit bg-summit/18 text-white shadow-[0_0_18px_rgba(0,229,163,0.45)] scale-110'
                          : 'border-white/15 bg-white/[0.03] text-summit/85'
                      }`}
                    >
                      <Icon className="w-5 h-5 stroke-[1.6]" />
                    </div>

                    {/* Time / Tag */}
                    <div className="font-mono text-[10px] font-semibold tracking-[0.12em] uppercase text-summit">
                      {item.time.replace('[', '').replace(']', '').split('–')[0].trim()}
                    </div>
                    <div className="font-mono text-[9px] text-ice/42 mt-0.5 uppercase tracking-[0.12em]">
                      {item.tag}
                    </div>

                    {/* Title */}
                    <h3 className="mt-2 font-display font-bold text-sm leading-snug text-white group-hover:text-summit transition-colors">
                      {item.title}
                    </h3>

                    {/* Description */}
                    <p className="mt-1.5 text-[11px] leading-relaxed text-ice/58 line-clamp-3">
                      {item.description}
                    </p>
                  </motion.div>
                );
              })}
            </div>

            {/* Bottom glowing glass placard mirroring "OUR STORY" */}
            <div className="mt-8 pt-6 border-t border-white/[0.06] flex items-center justify-between gap-4">
              <div className="inline-flex items-center gap-3 rounded-xl border border-summit/35 bg-[#041413]/85 px-5 py-2.5 shadow-[0_10px_34px_rgba(0,229,163,0.22)]">
                <span className="w-2 h-2 rounded-full bg-summit animate-pulse" />
                <span className="font-orbitron font-bold text-xs tracking-[0.26em] text-white uppercase">
                  {eventConfig.brand.fullName} · {eventConfig.meta.date}
                </span>
              </div>
              <div className="flex items-center gap-2 font-mono text-[11px] text-ice/55">
                <span className="text-summit font-semibold">{eventConfig.meta.duration}</span>
                <span>·</span>
                <span>{eventConfig.meta.teamSize}</span>
                <span>·</span>
                <span className="text-white">{eventConfig.meta.registrationFee}</span>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* === MOBILE & TABLET: Sleek Vertical Neon Ascending Rail === */}
        <div className="lg:hidden relative">
          <div
            className="absolute top-2 bottom-2 left-[15px] w-[2px] bg-gradient-to-b from-summit via-cyan-electric to-summit/25 shadow-[0_0_12px_rgba(0,229,163,0.6)]"
            aria-hidden="true"
          />
          <div className="space-y-4">
            {items.map((item, idx) => {
              const Icon = PHASE_ICONS[idx % PHASE_ICONS.length];
              return (
                <motion.div
                  key={item.phase}
                  initial={{ opacity: 0, x: -12 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ delay: idx * 0.04, duration: 0.45 }}
                  className="relative pl-11"
                >
                  {/* Luminous node on rail */}
                  <div className="absolute left-[15px] top-5 -translate-x-1/2 flex items-center justify-center">
                    <span className="absolute w-6 h-6 rounded-full bg-summit/20 animate-ping" />
                    <span className="relative w-3.5 h-3.5 rounded-full bg-[#040709] border-2 border-summit shadow-[0_0_12px_rgba(0,229,163,0.95)]" />
                  </div>

                  <div className="rounded-2xl summit-panel p-4 flex items-start gap-3.5">
                    <div className="w-10 h-10 shrink-0 rounded-xl border border-summit/30 bg-summit/[0.08] flex items-center justify-center text-summit">
                      <Icon className="w-4 h-4 stroke-[1.7]" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-0.5">
                        <span className="font-mono text-[10px] font-semibold text-summit">
                          {item.time.replace('[', '').replace(']', '').trim()}
                        </span>
                        <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-ice/45">
                          · {item.tag}
                        </span>
                      </div>
                      <h3 className="font-display font-bold text-base text-white">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-xs text-ice/60 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
