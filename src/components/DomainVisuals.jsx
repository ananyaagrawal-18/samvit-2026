import React from 'react';

/**
 * Bespoke futuristic illustrations for each of the 4 SAMVIT domains.
 * Crafted as lightweight animated vector art matching each track's accent identity.
 */
export function DomainVisual({ id, accent }) {
  if (id === 'ai-ml') {
    return (
      <svg viewBox="0 0 280 180" className="w-full h-full" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="ai-glow" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor={accent} stopOpacity="0.38" />
            <stop offset="100%" stopColor={accent} stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="140" cy="90" rx="115" ry="70" fill="url(#ai-glow)" />
        {/* Neural connection mesh */}
        {[
          [48, 48, 140, 42],
          [48, 48, 140, 90],
          [48, 90, 140, 42],
          [48, 90, 140, 90],
          [48, 90, 140, 138],
          [48, 132, 140, 90],
          [48, 132, 140, 138],
          [140, 42, 232, 62],
          [140, 90, 232, 62],
          [140, 90, 232, 118],
          [140, 138, 232, 118],
          [140, 42, 232, 118],
        ].map(([x1, y1, x2, y2], idx) => (
          <line
            key={idx}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={accent}
            strokeOpacity={idx % 3 === 0 ? '0.68' : '0.28'}
            strokeWidth={idx % 3 === 0 ? '1.4' : '1'}
          />
        ))}
        {/* Pulsing synaptic core ring */}
        <circle cx="140" cy="90" r="28" stroke={accent} strokeOpacity="0.4" strokeDasharray="4 4">
          <animateTransform
            attributeName="transform"
            type="rotate"
            from="0 140 90"
            to="360 140 90"
            dur="18s"
            repeatCount="indefinite"
          />
        </circle>
        {/* Layer 1 nodes */}
        {[48, 90, 132].map((y, i) => (
          <g key={`l1-${i}`}>
            <circle cx="48" cy={y} r="7" fill="#07111F" stroke={accent} strokeWidth="1.8" />
            <circle cx="48" cy={y} r="2.6" fill="#F5F7FF" />
          </g>
        ))}
        {/* Layer 2 hidden nodes */}
        {[42, 90, 138].map((y, i) => (
          <g key={`l2-${i}`}>
            <circle
              cx="140"
              cy={y}
              r={i === 1 ? '13' : '8'}
              fill="#07111F"
              stroke={i === 1 ? '#F5F7FF' : accent}
              strokeWidth={i === 1 ? '2' : '1.6'}
            />
            <circle cx="140" cy={y} r={i === 1 ? '5' : '3'} fill={accent}>
              <animate
                attributeName="opacity"
                values="0.55;1;0.55"
                dur={`${1.8 + i * 0.4}s`}
                repeatCount="indefinite"
              />
            </circle>
          </g>
        ))}
        {/* Layer 3 output nodes */}
        {[62, 118].map((y, i) => (
          <g key={`l3-${i}`}>
            <circle cx="232" cy={y} r="8.5" fill="#07111F" stroke={accent} strokeWidth="1.8" />
            <circle cx="232" cy={y} r="3" fill="#F5F7FF" />
          </g>
        ))}
      </svg>
    );
  }

  if (id === 'medtech') {
    return (
      <svg viewBox="0 0 280 180" className="w-full h-full" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="med-glow" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor={accent} stopOpacity="0.34" />
            <stop offset="100%" stopColor={accent} stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="140" cy="90" rx="115" ry="70" fill="url(#med-glow)" />
        {/* Stylized DNA Helix wave */}
        <path
          d="M28 60 C68 18, 108 18, 140 90 C172 162, 212 162, 252 120"
          stroke={accent}
          strokeWidth="2.2"
          strokeOpacity="0.9"
        />
        <path
          d="M28 120 C68 162, 108 162, 140 90 C172 18, 212 18, 252 60"
          stroke="#00E5FF"
          strokeWidth="2"
          strokeOpacity="0.7"
        />
        {/* Helix rungs */}
        {[
          [52, 46, 52, 134],
          [78, 36, 78, 144],
          [104, 48, 104, 132],
          [176, 48, 176, 132],
          [202, 36, 202, 144],
          [228, 46, 228, 134],
        ].map(([x1, y1, x2, y2], i) => (
          <g key={i}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={accent} strokeOpacity="0.38" strokeWidth="1.2" />
            <circle cx={x1} cy={y1} r="2.6" fill="#F5F7FF" />
            <circle cx={x2} cy={y2} r="2.6" fill={accent} />
          </g>
        ))}
        {/* Biometric ECG pulse line */}
        <path
          d="M16 90 H94 L106 72 L119 112 L134 52 L147 124 L159 84 L172 90 H264"
          stroke="#F5F7FF"
          strokeWidth="1.6"
          strokeOpacity="0.82"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <animate
            attributeName="stroke-opacity"
            values="0.45;0.95;0.45"
            dur="2.4s"
            repeatCount="indefinite"
          />
        </path>
        <circle cx="140" cy="90" r="18" stroke={accent} strokeOpacity="0.35" strokeDasharray="3 3" />
      </svg>
    );
  }

  if (id === 'fintech') {
    return (
      <svg viewBox="0 0 280 180" className="w-full h-full" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="fin-glow" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor={accent} stopOpacity="0.4" />
            <stop offset="100%" stopColor={accent} stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="140" cy="90" rx="115" ry="70" fill="url(#fin-glow)" />
        {/* Isometric rising ledger blocks */}
        {[
          { x: 64, h: 42, o: 0.45 },
          { x: 108, h: 64, o: 0.62 },
          { x: 152, h: 86, o: 0.8 },
          { x: 196, h: 108, o: 0.95 },
        ].map((b, i) => {
          const base = 148;
          const top = base - b.h;
          return (
            <g key={i}>
              <polygon
                points={`${b.x},${top} ${b.x + 22},${top - 11} ${b.x + 44},${top} ${b.x + 22},${top + 11}`}
                fill={accent}
                fillOpacity={0.25 + i * 0.14}
                stroke={accent}
                strokeWidth="1.2"
              />
              <polygon
                points={`${b.x},${top} ${b.x + 22},${top + 11} ${b.x + 22},${base} ${b.x},${base - 11}`}
                fill="#07111F"
                fillOpacity="0.88"
                stroke={accent}
                strokeOpacity={b.o}
                strokeWidth="1.1"
              />
              <polygon
                points={`${b.x + 44},${top} ${b.x + 22},${top + 11} ${b.x + 22},${base} ${b.x + 44},${base - 11}`}
                fill={accent}
                fillOpacity={0.14 + i * 0.08}
                stroke={accent}
                strokeOpacity={b.o}
                strokeWidth="1.1"
              />
            </g>
          );
        })}
        {/* Velocity liquidity curve */}
        <path
          d="M36 128 C78 118, 108 90, 146 72 C178 58, 210 42, 248 26"
          stroke="#F5F7FF"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="248" cy="26" r="4.5" fill="#00E5FF">
          <animate attributeName="r" values="3.5;6;3.5" dur="2s" repeatCount="indefinite" />
        </circle>
      </svg>
    );
  }

  // Cybersecurity
  return (
    <svg viewBox="0 0 280 180" className="w-full h-full" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="sec-glow" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor={accent} stopOpacity="0.4" />
          <stop offset="100%" stopColor={accent} stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="140" cy="90" rx="115" ry="70" fill="url(#sec-glow)" />
      {/* Rotating encryption cipher ring */}
      <g>
        <circle cx="140" cy="90" r="66" stroke={accent} strokeOpacity="0.35" strokeWidth="1.2" strokeDasharray="8 6">
          <animateTransform
            attributeName="transform"
            type="rotate"
            from="0 140 90"
            to="360 140 90"
            dur="22s"
            repeatCount="indefinite"
          />
        </circle>
        <circle cx="140" cy="90" r="54" stroke="#00E5FF" strokeOpacity="0.28" strokeWidth="1" strokeDasharray="3 5">
          <animateTransform
            attributeName="transform"
            type="rotate"
            from="360 140 90"
            to="0 140 90"
            dur="16s"
            repeatCount="indefinite"
          />
        </circle>
      </g>
      {/* Geometric zero-trust shield */}
      <path
        d="M140 28L192 49V90C192 121 169 144 140 154C111 144 88 121 88 90V49L140 28Z"
        fill="rgba(7,17,31,0.85)"
        stroke={accent}
        strokeWidth="2.2"
      />
      <path
        d="M140 42L179 58V89C179 113 161 131 140 139C119 131 101 113 101 89V58L140 42Z"
        stroke="#00E5FF"
        strokeOpacity="0.45"
        strokeWidth="1.1"
      />
      {/* Lock glyph core */}
      <rect x="128" y="84" width="24" height="20" rx="3" fill={accent} fillOpacity="0.25" stroke="#F5F7FF" strokeWidth="1.6" />
      <path d="M133 84V76C133 71.8 136.1 68.5 140 68.5C143.9 68.5 147 71.8 147 76V84" stroke="#F5F7FF" strokeWidth="1.6" />
      <circle cx="140" cy="94" r="2.6" fill="#00E5FF" />
    </svg>
  );
}
