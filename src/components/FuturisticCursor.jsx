import React, { useEffect, useRef } from 'react';

/**
 * FuturisticCursor
 * ----------------
 * Ultra-smooth, zero-lag GPU custom cursor for SAMVIT 2027:
 *  - Precision glowing diamond core locked 1:1 to the mouse
 *  - Spring-lagged rotating targeting reticle ring that expands on hover
 *  - Expanding electric shockwave ripple on click
 *  - Delicate emerald-cyan ionized trail sparks on movement
 * Automatically disables on touch devices and respects prefers-reduced-motion.
 */
export function FuturisticCursor() {
  const coreRef = useRef(null);
  const ringRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const isFinePointer = window.matchMedia?.('(pointer: fine)').matches;
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!isFinePointer || prefersReduced) return undefined;

    const root = document.documentElement;
    root.classList.add('has-custom-cursor');

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    const resize = () => {
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    let mx = -200;
    let my = -200;
    let rx = -200;
    let ry = -200;
    let visible = false;
    let hovering = false;
    let pressing = false;
    let overInput = false;

    let sparks = [];
    let ripples = [];
    let lastSparkX = -200;
    let lastSparkY = -200;

    const INTERACTIVE_SELECTOR =
      'a, button, [role="button"], [tabindex="0"], label, summary';
    const INPUT_SELECTOR = 'input, textarea, select';

    const updateVisibility = () => {
      const show = visible && !overInput;
      if (coreRef.current) coreRef.current.style.opacity = show ? '1' : '0';
      if (ringRef.current) ringRef.current.style.opacity = show ? '1' : '0';
    };

    const onMove = (e) => {
      mx = e.clientX;
      my = e.clientY;
      if (!visible) {
        visible = true;
        rx = mx;
        ry = my;
      }

      const target = e.target;
      const isInput = Boolean(target?.closest?.(INPUT_SELECTOR));
      const isInteractive = !isInput && Boolean(target?.closest?.(INTERACTIVE_SELECTOR));
      overInput = isInput;
      hovering = isInteractive;
      updateVisibility();

      // Spawn subtle emerald/cyan ionized spark trail when moving
      const dist = Math.hypot(mx - lastSparkX, my - lastSparkY);
      if (dist > 9 && !isInput) {
        lastSparkX = mx;
        lastSparkY = my;
        sparks.push({
          x: mx,
          y: my,
          vx: (Math.random() - 0.5) * 0.9,
          vy: (Math.random() - 0.5) * 0.9 - 0.25,
          r: 1.1 + Math.random() * 1.5,
          life: 1,
          color: Math.random() < 0.6 ? '#00E5A3' : '#00E5FF',
        });
        if (sparks.length > 36) sparks.shift();
      }
    };

    const onDown = (e) => {
      pressing = true;
      if (!overInput) {
        ripples.push({
          x: e.clientX,
          y: e.clientY,
          r: 6,
          maxR: 46,
          life: 1,
        });
      }
    };

    const onUp = () => {
      pressing = false;
    };

    const onLeave = () => {
      visible = false;
      updateVisibility();
    };

    const onEnter = () => {
      visible = true;
      updateVisibility();
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    document.addEventListener('mouseenter', onEnter);

    let rafId;
    const tick = () => {
      // Smooth spring lerp for outer targeting reticle
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;

      if (coreRef.current) {
        const coreScale = pressing ? 0.65 : hovering ? 1.35 : 1;
        coreRef.current.style.transform = `translate3d(${mx}px, ${my}px, 0) translate(-50%, -50%) rotate(45deg) scale(${coreScale})`;
      }

      if (ringRef.current) {
        const ringScale = pressing ? 0.78 : hovering ? 1.55 : 1;
        ringRef.current.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%) scale(${ringScale})`;
        ringRef.current.style.borderColor = hovering
          ? 'rgba(0, 229, 255, 0.9)'
          : 'rgba(0, 229, 163, 0.58)';
        ringRef.current.style.backgroundColor = hovering
          ? 'rgba(0, 229, 163, 0.1)'
          : 'transparent';
        ringRef.current.style.boxShadow = hovering
          ? '0 0 22px rgba(0, 229, 163, 0.48), inset 0 0 12px rgba(0, 229, 255, 0.2)'
          : '0 0 14px rgba(0, 229, 163, 0.22)';
      }

      // Draw trail sparks + click shockwave ripples
      if (ctx && canvas) {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

        if (sparks.length > 0) {
          sparks = sparks.filter((s) => s.life > 0.04);
          for (let i = 0; i < sparks.length; i++) {
            const s = sparks[i];
            s.x += s.vx;
            s.y += s.vy;
            s.life -= 0.055;
            ctx.beginPath();
            ctx.fillStyle = s.color;
            ctx.globalAlpha = s.life * 0.72;
            ctx.arc(s.x, s.y, s.r * s.life, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        if (ripples.length > 0) {
          ripples = ripples.filter((rp) => rp.life > 0.04);
          for (let i = 0; i < ripples.length; i++) {
            const rp = ripples[i];
            rp.r += (rp.maxR - rp.r) * 0.18;
            rp.life -= 0.05;
            ctx.beginPath();
            ctx.strokeStyle = '#00E5A3';
            ctx.lineWidth = 1.6;
            ctx.globalAlpha = rp.life * 0.78;
            ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
            ctx.stroke();

            ctx.beginPath();
            ctx.strokeStyle = '#00E5FF';
            ctx.lineWidth = 1;
            ctx.globalAlpha = rp.life * 0.42;
            ctx.arc(rp.x, rp.y, rp.r * 0.68, 0, Math.PI * 2);
            ctx.stroke();
          }
        }

        ctx.globalAlpha = 1;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      root.classList.remove('has-custom-cursor');
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('mouseleave', onLeave);
      document.removeEventListener('mouseenter', onEnter);
    };
  }, []);

  return (
    <>
      {/* Spark trail & electric click ripple canvas */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 z-[190]"
        aria-hidden="true"
      />

      {/* Spring-lagged outer targeting reticle ring */}
      <div
        ref={ringRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[199] w-10 h-10 rounded-full border border-summit/60 opacity-0 transition-[border-color,background-color,box-shadow,opacity] duration-150 will-change-transform flex items-center justify-center"
      >
        {/* Subtle rotating crosshair ticks */}
        <span className="absolute -top-[2px] left-1/2 -translate-x-1/2 w-[1.5px] h-1.5 bg-summit/90" />
        <span className="absolute -bottom-[2px] left-1/2 -translate-x-1/2 w-[1.5px] h-1.5 bg-cyan-electric/90" />
        <span className="absolute top-1/2 -left-[2px] -translate-y-1/2 w-1.5 h-[1.5px] bg-summit/90" />
        <span className="absolute top-1/2 -right-[2px] -translate-y-1/2 w-1.5 h-[1.5px] bg-cyan-electric/90" />
      </div>

      {/* Inner glowing diamond core locked 1:1 to pointer */}
      <div
        ref={coreRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[200] w-2.5 h-2.5 bg-white opacity-0 transition-opacity duration-150 will-change-transform shadow-[0_0_12px_#00E5A3,0_0_24px_#00E5FF]"
      />
    </>
  );
}
