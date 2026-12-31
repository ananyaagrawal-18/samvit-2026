import React, { useEffect, useRef } from 'react';

/**
 * Generates a short sharp electric arc polyline between two points.
 */
function buildArc(x1, y1, x2, y2, disp, depth = 0) {
  if (depth >= 4 || disp < 2) {
    return [
      { x: x1, y: y1 },
      { x: x2, y: y2 },
    ];
  }
  const mx = (x1 + x2) * 0.5 + (Math.random() - 0.5) * disp;
  const my = (y1 + y2) * 0.5 + (Math.random() - 0.5) * disp;
  return buildArc(x1, y1, mx, my, disp * 0.55, depth + 1)
    .slice(0, -1)
    .concat(buildArc(mx, my, x2, y2, disp * 0.55, depth + 1));
}

/**
 * HeroElectricFX
 * --------------
 * Live atmospheric Canvas2D layer over the Hero summit hall:
 *  - Breathing volumetric spotlight sweeps
 *  - Periodic sharp electric micro-lightning arcs around the stage pavilion
 *  - Mouse-reactive rising ionized sparks & depth embers
 */
export function HeroElectricFX() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    let w = 0;
    let h = 0;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    let mx = 0.7;
    let my = 0.45;
    const onPointer = (e) => {
      mx = e.clientX / Math.max(1, window.innerWidth);
      my = e.clientY / Math.max(1, window.innerHeight);
    };
    window.addEventListener('pointermove', onPointer, { passive: true });

    // Ionized rising embers concentrated near the stage right
    const emberCount = w < 640 ? 28 : 54;
    const embers = Array.from({ length: emberCount }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.35,
      vy: -0.25 - Math.random() * 0.75,
      size: 0.9 + Math.random() * 2.1,
      alpha: 0.25 + Math.random() * 0.65,
      color: Math.random() < 0.62 ? '#00E5A3' : Math.random() < 0.88 ? '#00E5FF' : '#F5F7FF',
      phase: Math.random() * Math.PI * 2,
    }));

    // Periodic stage micro-lightning arcs
    let arcs = [];
    let nextArcAt = 55;
    let frame = 0;
    let rafId;

    const spawnArc = () => {
      const isMobile = w < 640;
      const baseX = w * (isMobile ? 0.5 + (Math.random() - 0.5) * 0.6 : 0.72 + (Math.random() - 0.5) * 0.28);
      const baseY = h * (0.28 + Math.random() * 0.36);
      const angle = Math.random() * Math.PI * 2;
      const len = 75 + Math.random() * 145;
      arcs.push({
        pts: buildArc(baseX, baseY, baseX + Math.cos(angle) * len, baseY + Math.sin(angle) * len * 0.75, 28),
        life: 1,
        color: Math.random() < 0.6 ? '#00E5A3' : '#00E5FF',
      });
    };

    const draw = () => {
      frame += 1;
      ctx.clearRect(0, 0, w, h);

      // 1. Subtle breathing volumetric light cone sweeping from upper right
      const sweepAngle = Math.sin(frame * 0.008) * 0.14;
      const originX = w * (w < 640 ? 0.55 : 0.74) + (mx - 0.5) * 36;
      const originY = -40;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.translate(originX, originY);
      ctx.rotate(sweepAngle);
      const beam = ctx.createLinearGradient(0, 0, 0, h * 0.92);
      beam.addColorStop(0, 'rgba(0, 229, 163, 0.13)');
      beam.addColorStop(0.55, 'rgba(0, 229, 255, 0.055)');
      beam.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(-40, 0);
      ctx.lineTo(40, 0);
      ctx.lineTo(240, h * 0.92);
      ctx.lineTo(-240, h * 0.92);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // 2. Rising glowing ionized embers
      for (let i = 0; i < embers.length; i++) {
        const p = embers[i];
        p.x += p.vx + (mx - 0.5) * 0.12;
        p.y += p.vy;
        if (p.y < -12) {
          p.y = h + 12;
          p.x = Math.random() * w;
        }
        if (p.x < -12) p.x = w + 12;
        if (p.x > w + 12) p.x = -12;

        const twinkle = 0.65 + Math.sin(frame * 0.045 + p.phase) * 0.35;
        ctx.beginPath();
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha * twinkle;
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // 3. Organic stage micro-lightning arcs
      if (frame >= nextArcAt) {
        spawnArc();
        if (Math.random() < 0.4) spawnArc();
        nextArcAt = frame + 85 + Math.floor(Math.random() * 95);
      }

      arcs = arcs.filter((a) => a.life > 0.04);
      arcs.forEach((arc) => {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        const trace = () => {
          ctx.beginPath();
          arc.pts.forEach((pt, idx) => {
            if (idx === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
          });
        };

        trace();
        ctx.strokeStyle = arc.color;
        ctx.globalAlpha = arc.life * 0.25;
        ctx.lineWidth = 8;
        ctx.stroke();

        trace();
        ctx.strokeStyle = arc.color;
        ctx.globalAlpha = arc.life * 0.65;
        ctx.lineWidth = 2.6;
        ctx.stroke();

        trace();
        ctx.strokeStyle = '#FFFFFF';
        ctx.globalAlpha = arc.life * 0.9;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();

        arc.life -= 0.055;
      });

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointer);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 w-full h-full"
      aria-hidden="true"
    />
  );
}
