import React, { useEffect, useRef } from 'react';

/**
 * FlowingWaveBg
 * -------------
 * Renders silky animated translucent 3D mesh wave ribbons matching the
 * signature dark obsidian + emerald-cyan background textures in the reference.
 */
export function FlowingWaveBg({ variant = 'domains', className = '' }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let w = 0;
    let h = 0;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    let t = 0;
    let rafId;

    const lineCount = variant === 'cta' ? 28 : 22;

    const draw = () => {
      if (!prefersReduced) t += 0.008;
      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < lineCount; i++) {
        const ratio = i / lineCount;
        ctx.beginPath();

        const alpha =
          variant === 'cta'
            ? 0.08 + Math.sin(ratio * Math.PI) * 0.24
            : 0.05 + Math.sin(ratio * Math.PI) * 0.16;

        const r = Math.round(0 + ratio * 0);
        const g = Math.round(229 - ratio * 25);
        const b = Math.round(163 + ratio * 92);

        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
        ctx.lineWidth = variant === 'cta' ? 1.1 : 0.95;

        const steps = 64;
        for (let s = 0; s <= steps; s++) {
          const xn = s / steps;
          const x = xn * w;

          let y;
          if (variant === 'cta') {
            // Sweeping undulating horizon wave terrain on bottom-right
            const envelope = Math.pow(xn, 0.7);
            const w1 = Math.sin(xn * 5.2 + t + ratio * 2.6) * h * 0.2;
            const w2 = Math.cos(xn * 3.1 - t * 0.8 + ratio * 1.4) * h * 0.12;
            y = h * (0.72 + (ratio - 0.5) * 0.38) - envelope * (w1 * 0.65) + w2;
          } else {
            // Upper-right diagonal silk ribbon wave behind Domains
            const env = Math.sin(xn * Math.PI * 0.95 + 0.2);
            const w1 = Math.sin(xn * 4.5 + t * 0.9 + ratio * 3.0) * h * 0.14;
            const w2 = Math.cos(xn * 2.6 - t * 0.65 + ratio * 2.1) * h * 0.09;
            y = h * (0.38 - xn * 0.16 + (ratio - 0.5) * 0.42) + (w1 + w2) * env;
          }

          if (s === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      if (!prefersReduced) {
        rafId = requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [variant]);

  return (
    <canvas
      ref={canvasRef}
      className={`pointer-events-none w-full h-full ${className}`}
      aria-hidden="true"
    />
  );
}
