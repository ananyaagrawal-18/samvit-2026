import React from 'react';

export function SamvitLogo({ className = 'h-7 w-7', showWordmark = false, wordmarkClass = 'text-lg' }) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="samvit-hex-grad" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00E5A3" />
            <stop offset="100%" stopColor="#00E5FF" />
          </linearGradient>
        </defs>
        <path
          d="M24 3L42.5 13.5V34.5L24 45L5.5 34.5V13.5L24 3Z"
          stroke="url(#samvit-hex-grad)"
          strokeWidth="2.4"
          fill="rgba(4, 15, 16, 0.85)"
        />
        <path
          d="M27.4 10L14.8 26.2H23.2L20.6 38L33.2 21.8H24.8L27.4 10Z"
          fill="url(#samvit-hex-grad)"
        />
      </svg>
      {showWordmark && (
        <span className={`font-orbitron font-extrabold tracking-[0.18em] text-ice ${wordmarkClass}`}>
          SAM<span className="text-summit">V</span>IT
        </span>
      )}
    </span>
  );
}
