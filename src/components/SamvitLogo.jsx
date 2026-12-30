import React from 'react';

export function SamvitLogo({
  className = 'h-8',
  showWordmark = false,
  wordmarkClass = '',
}) {
  if (showWordmark) {
    return (
      <span className="inline-flex items-center select-none">
        <img
          src="/images/samvit-logo.png"
          alt="SAMVIT"
          className={`${className} w-auto object-contain block ${wordmarkClass ? '' : ''}`}
          draggable={false}
        />
      </span>
    );
  }

  return (
    <img
      src="/images/samvit-icon.png"
      alt="SAMVIT"
      className={`${className} w-auto object-contain block select-none`}
      draggable={false}
    />
  );
}
