import React, { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, VolumeX, FastForward, Zap } from 'lucide-react';
import { thunderAudio } from '../utils/thunderAudio';

const INTRO_DURATION = 5000; // 5 seconds total

/**
 * Generates a realistic jagged lightning polyline via recursive midpoint displacement.
 */
function buildBoltPoints(x1, y1, x2, y2, displacement, depth = 0) {
  if (depth >= 6 || displacement < 2.2) {
    return [
      { x: x1, y: y1 },
      { x: x2, y: y2 },
    ];
  }
  const midX = (x1 + x2) * 0.5 + (Math.random() - 0.5) * displacement;
  const midY = (y1 + y2) * 0.5 + (Math.random() - 0.5) * (displacement * 0.45);
  const left = buildBoltPoints(x1, y1, midX, midY, displacement * 0.54, depth + 1);
  const right = buildBoltPoints(midX, midY, x2, y2, displacement * 0.54, depth + 1);
  return left.slice(0, -1).concat(right);
}

/**
 * Generates a full lightning tree with primary trunk + forked branches.
 */
function createLightningStrike(w, h, startXRatio = 0.54, endXRatio = 0.46) {
  const startX = w * (startXRatio + (Math.random() - 0.5) * 0.14);
  const startY = -20;
  const endX = w * (endXRatio + (Math.random() - 0.5) * 0.12);
  const endY = h * 0.96;

  const mainBolt = buildBoltPoints(startX, startY, endX, endY, Math.min(w, h) * 0.22);
  const branches = [];

  for (let i = 3; i < mainBolt.length - 5; i += 4) {
    if (Math.random() < 0.62) {
      const origin = mainBolt[i];
      const side = Math.random() < 0.5 ? -1 : 1;
      const lenX = side * (w * (0.06 + Math.random() * 0.14));
      const lenY = h * (0.12 + Math.random() * 0.22);
      const branch = buildBoltPoints(
        origin.x,
        origin.y,
        origin.x + lenX,
        Math.min(h + 20, origin.y + lenY),
        Math.min(w, h) * 0.085,
        2
      );
      branches.push({ points: branch, widthScale: 0.42 + Math.random() * 0.28 });

      // Occasional sub-fork for organic realism
      if (Math.random() < 0.45 && branch.length > 5) {
        const subOrigin = branch[Math.floor(branch.length * 0.55)];
        const subBranch = buildBoltPoints(
          subOrigin.x,
          subOrigin.y,
          subOrigin.x + side * (w * (0.03 + Math.random() * 0.07)),
          subOrigin.y + h * (0.06 + Math.random() * 0.1),
          Math.min(w, h) * 0.04,
          3
        );
        branches.push({ points: subBranch, widthScale: 0.26 });
      }
    }
  }

  return { mainBolt, branches };
}

function drawBoltPolyline(ctx, points, alpha, coreWidth, outerColor) {
  if (points.length < 2 || alpha <= 0.01) return;

  const trace = () => {
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(points[i].x, points[i].y);
    }
  };

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Wide atmospheric emerald-cyan bloom
  trace();
  ctx.strokeStyle = outerColor;
  ctx.globalAlpha = alpha * 0.28;
  ctx.lineWidth = coreWidth * 9.5;
  ctx.shadowColor = '#00E5A3';
  ctx.shadowBlur = 45;
  ctx.stroke();

  // Mid luminous emerald-cyan glow
  trace();
  ctx.strokeStyle = '#00E5A3';
  ctx.globalAlpha = alpha * 0.72;
  ctx.lineWidth = coreWidth * 3.4;
  ctx.shadowColor = '#00E5FF';
  ctx.shadowBlur = 24;
  ctx.stroke();

  // White-hot ionized core
  trace();
  ctx.strokeStyle = '#F5FAFF';
  ctx.globalAlpha = Math.min(1, alpha * 1.15);
  ctx.lineWidth = coreWidth;
  ctx.shadowColor = '#FFFFFF';
  ctx.shadowBlur = 10;
  ctx.stroke();

  ctx.restore();
}

export function CinematicIntro({ onComplete }) {
  const canvasRef = useRef(null);
  const shakeRef = useRef(null);
  const flashRef = useRef(null);
  const progressBarRef = useRef(null);
  const rafRef = useRef(null);
  const startTimeRef = useRef(0);
  const audioTriggeredRef = useRef({ buildUp: false, strike: false, chime: false });
  const finishedRef = useRef(false);
  const mutedRef = useRef(false);

  const [phase, setPhase] = useState('buildup'); // buildup | strike | reveal | exit
  const [muted, setMuted] = useState(false);
  const [audioNeedsGesture, setAudioNeedsGesture] = useState(false);

  const finishIntro = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    cancelAnimationFrame(rafRef.current);
    onComplete();
  }, [onComplete]);

  const handleToggleAudio = useCallback(async () => {
    if (audioNeedsGesture) {
      thunderAudio.setMuted(false);
      mutedRef.current = false;
      setMuted(false);
      const ok = await thunderAudio.unlockAndResume();
      if (ok) {
        setAudioNeedsGesture(false);
        const elapsed = performance.now() - startTimeRef.current;
        if (elapsed < 1000) {
          thunderAudio.playAtmosphericBuildUp();
        } else if (elapsed < 3400) {
          // Play crisp thunder roll immediately on user enable so they hear it!
          thunderAudio.playThunderStrike();
        } else {
          thunderAudio.playLogoRevealChime();
        }
      }
      return;
    }

    const nextMuted = !mutedRef.current;
    mutedRef.current = nextMuted;
    setMuted(nextMuted);
    thunderAudio.setMuted(nextMuted);
    if (!nextMuted) {
      await thunderAudio.unlockAndResume();
    }
  }, [audioNeedsGesture]);

  const handleSkip = useCallback(() => {
    thunderAudio.stopAll();
    finishIntro();
  }, [finishIntro]);

  useEffect(() => {
    // Attempt immediate autoplay unlock (gracefully falls back if browser blocks it)
    thunderAudio.setMuted(false);
    thunderAudio.unlockAndResume().then((running) => {
      if (!running) {
        setAudioNeedsGesture(true);
      } else {
        thunderAudio.playAtmosphericBuildUp();
        audioTriggeredRef.current.buildUp = true;
      }
    });

    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');

    let w = (canvas.width = window.innerWidth * Math.min(window.devicePixelRatio || 1, 2));
    let h = (canvas.height = window.innerHeight * Math.min(window.devicePixelRatio || 1, 2));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;

    const handleResize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.width = window.innerWidth * ratio;
      h = canvas.height = window.innerHeight * ratio;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    window.addEventListener('resize', handleResize);

    const viewW = () => window.innerWidth;
    const viewH = () => window.innerHeight;

    // Pre-generate dramatic primary & secondary lightning strikes
    let primaryStrike = createLightningStrike(viewW(), viewH(), 0.57, 0.44);
    let secondaryStrike = createLightningStrike(viewW(), viewH(), 0.41, 0.56);
    let arcStrike = createLightningStrike(viewW(), viewH(), 0.66, 0.34);

    // Ionized particles & sparks
    const particles = Array.from({ length: 95 }, () => {
      const angle = Math.random() * Math.PI * 2;
      const dist = 60 + Math.random() * Math.max(viewW(), viewH()) * 0.45;
      return {
        x: viewW() * 0.5 + Math.cos(angle) * dist,
        y: viewH() * 0.5 + Math.sin(angle) * dist,
        vx: (Math.random() - 0.5) * 0.6,
        vy: (Math.random() - 0.5) * 0.6,
        size: 0.9 + Math.random() * 2.1,
        alpha: 0.2 + Math.random() * 0.65,
        color: Math.random() < 0.65 ? '#00E5FF' : Math.random() < 0.85 ? '#F5F7FF' : '#8B5CF6',
        spark: false,
      };
    });

    const spawnBurstSparks = (count = 75) => {
      const cx = viewW() * 0.5;
      const cy = viewH() * 0.5;
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 2.2 + Math.random() * 9.5;
        particles.push({
          x: cx + (Math.random() - 0.5) * 140,
          y: cy + (Math.random() - 0.5) * 60,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.6,
          size: 1.1 + Math.random() * 2.6,
          alpha: 0.95,
          color: Math.random() < 0.5 ? '#FFFFFF' : Math.random() < 0.82 ? '#00E5FF' : '#8B5CF6',
          spark: true,
        });
      }
    };

    let burstSpawned = false;
    let lastPhase = 'buildup';
    let lastMiniArcTime = 0;
    let miniArcs = [];

    startTimeRef.current = performance.now();

    const animate = (now) => {
      if (finishedRef.current) return;
      const elapsed = now - startTimeRef.current;
      const t = Math.min(1, elapsed / INTRO_DURATION);
      const cw = viewW();
      const ch = viewH();

      if (progressBarRef.current) {
        progressBarRef.current.style.width = `${t * 100}%`;
      }

      // Update phase state cleanly
      let nextPhase = 'buildup';
      if (elapsed >= 4000) nextPhase = 'exit';
      else if (elapsed >= 1950) nextPhase = 'reveal';
      else if (elapsed >= 1000) nextPhase = 'strike';

      if (nextPhase !== lastPhase) {
        lastPhase = nextPhase;
        setPhase(nextPhase);
      }

      // Clear canvas with slight atmospheric persistence
      ctx.clearRect(0, 0, cw, ch);

      // === 0.0 -> 1.0s: Atmospheric build-up ===
      if (elapsed < 1000) {
        const charge = elapsed / 1000;
        const rad = ctx.createRadialGradient(cw * 0.5, ch * 0.48, 0, cw * 0.5, ch * 0.48, cw * (0.18 + charge * 0.34));
        rad.addColorStop(0, `rgba(0, 229, 255, ${charge * 0.085})`);
        rad.addColorStop(0.5, `rgba(23, 107, 255, ${charge * 0.055})`);
        rad.addColorStop(1, 'rgba(5, 7, 11, 0)');
        ctx.fillStyle = rad;
        ctx.fillRect(0, 0, cw, ch);

        // Subtle charging horizon hairline
        ctx.save();
        const lineW = cw * (0.04 + Math.pow(charge, 1.8) * 0.52);
        const lg = ctx.createLinearGradient(cw * 0.5 - lineW * 0.5, 0, cw * 0.5 + lineW * 0.5, 0);
        lg.addColorStop(0, 'rgba(0, 229, 255, 0)');
        lg.addColorStop(0.5, `rgba(0, 229, 255, ${0.18 + charge * 0.55})`);
        lg.addColorStop(1, 'rgba(139, 92, 246, 0)');
        ctx.strokeStyle = lg;
        ctx.lineWidth = 1.2 + charge * 1.1;
        ctx.shadowColor = '#00E5FF';
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.moveTo(cw * 0.5 - lineW * 0.5, ch * 0.5);
        ctx.lineTo(cw * 0.5 + lineW * 0.5, ch * 0.5);
        ctx.stroke();
        ctx.restore();

        // Draw converging atmospheric dust
        particles.forEach((p) => {
          const dx = cw * 0.5 - p.x;
          const dy = ch * 0.5 - p.y;
          p.x += dx * 0.008 * charge + p.vx;
          p.y += dy * 0.008 * charge + p.vy;
          ctx.beginPath();
          ctx.fillStyle = p.color;
          ctx.globalAlpha = p.alpha * (0.25 + charge * 0.75);
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.globalAlpha = 1;
      }

      // === 1.0 -> 2.0s: Dramatic lightning strike + thunder ===
      if (elapsed >= 1000 && elapsed < 2150) {
        if (!audioTriggeredRef.current.strike) {
          audioTriggeredRef.current.strike = true;
          const played = thunderAudio.playThunderStrike();
          if (!played && !mutedRef.current) {
            setAudioNeedsGesture(true);
          }
        }
        if (!burstSpawned) {
          burstSpawned = true;
          spawnBurstSparks(85);
        }

        const local = elapsed - 1000;

        // Multi-pulse realistic lightning flash envelope
        let boltAlpha = 0;
        let flash = 0;
        let shake = 0;

        if (local < 90) {
          boltAlpha = 1;
          flash = 0.85 * (1 - local / 130);
          shake = 12 * (1 - local / 120);
        } else if (local < 180) {
          boltAlpha = 0.35;
          flash = 0.14;
          shake = 5;
        } else if (local < 310) {
          // Intense second re-strike!
          boltAlpha = 0.96;
          flash = 0.62 * (1 - (local - 180) / 170);
          shake = 9 * (1 - (local - 180) / 180);
        } else if (local < 560) {
          boltAlpha = Math.max(0, 0.72 * (1 - (local - 310) / 260));
          flash = Math.max(0, 0.25 * (1 - (local - 310) / 250));
          shake = Math.max(0, 4 * (1 - (local - 310) / 240));
        } else {
          boltAlpha = Math.max(0, 0.28 * (1 - (local - 560) / 560));
          flash = 0;
          shake = 0;
        }

        if (flashRef.current) {
          flashRef.current.style.opacity = `${flash}`;
        }
        if (shakeRef.current) {
          if (shake > 0.4) {
            const sx = (Math.random() - 0.5) * shake * 1.4;
            const sy = (Math.random() - 0.5) * shake;
            shakeRef.current.style.transform = `translate3d(${sx}px, ${sy}px, 0)`;
          } else {
            shakeRef.current.style.transform = 'translate3d(0, 0, 0)';
          }
        }

        // Electric nebula illumination behind bolt
        const glow = ctx.createRadialGradient(cw * 0.5, ch * 0.46, 0, cw * 0.5, ch * 0.46, Math.max(cw, ch) * 0.62);
        glow.addColorStop(0, `rgba(0, 229, 163, ${boltAlpha * 0.34})`);
        glow.addColorStop(0.35, `rgba(0, 229, 255, ${boltAlpha * 0.2})`);
        glow.addColorStop(0.68, `rgba(0, 140, 120, ${boltAlpha * 0.14})`);
        glow.addColorStop(1, 'rgba(4, 7, 9, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, cw, ch);

        // Render primary strike
        drawBoltPolyline(ctx, primaryStrike.mainBolt, boltAlpha, 3.6, '#00E5A3');
        primaryStrike.branches.forEach((b) =>
          drawBoltPolyline(ctx, b.points, boltAlpha * 0.85, 2.2 * b.widthScale, '#00E5FF')
        );

        // Render crisp secondary cross-bolt during re-strike
        if (local > 170 && local < 420) {
          const secAlpha = boltAlpha * 0.72;
          drawBoltPolyline(ctx, secondaryStrike.mainBolt, secAlpha, 2.4, '#00E5FF');
          secondaryStrike.branches.forEach((b) =>
            drawBoltPolyline(ctx, b.points, secAlpha * 0.7, 1.5 * b.widthScale, '#00E5A3')
          );
        }

        // Quick horizontal arc flash
        if (local > 200 && local < 340) {
          drawBoltPolyline(ctx, arcStrike.mainBolt, boltAlpha * 0.42, 1.5, '#00E5FF');
        }
      } else {
        if (flashRef.current) flashRef.current.style.opacity = '0';
        if (shakeRef.current) shakeRef.current.style.transform = 'translate3d(0, 0, 0)';
      }

      // === 2.0 -> 5.0s: Ambient logo arcs + radiating spark embers ===
      if (elapsed >= 1950) {
        if (!audioTriggeredRef.current.chime) {
          audioTriggeredRef.current.chime = true;
          thunderAudio.playLogoRevealChime();
        }

        const revealFade = elapsed >= 4000 ? Math.max(0, 1 - (elapsed - 4000) / 1000) : 1;

        // Luminous storm halo framing the SAMVIT wordmark
        const logoGlow = ctx.createRadialGradient(cw * 0.5, ch * 0.5, 0, cw * 0.5, ch * 0.5, Math.min(cw, ch) * 0.52);
        logoGlow.addColorStop(0, `rgba(0, 229, 255, ${0.18 * revealFade})`);
        logoGlow.addColorStop(0.45, `rgba(23, 107, 255, ${0.1 * revealFade})`);
        logoGlow.addColorStop(0.75, `rgba(139, 92, 246, ${0.08 * revealFade})`);
        logoGlow.addColorStop(1, 'rgba(5, 7, 11, 0)');
        ctx.fillStyle = logoGlow;
        ctx.fillRect(0, 0, cw, ch);

        // Delicate electric arc traces dancing around the SAMVIT letters
        if (elapsed - lastMiniArcTime > 170 && elapsed < 4250) {
          lastMiniArcTime = elapsed;
          const span = Math.min(cw * 0.68, 620);
          const xStart = cw * 0.5 + (Math.random() - 0.5) * span;
          const yStart = ch * 0.5 + (Math.random() - 0.5) * 90;
          const angle = Math.random() * Math.PI * 2;
          const len = 55 + Math.random() * 110;
          miniArcs.push({
            points: buildBoltPoints(
              xStart,
              yStart,
              xStart + Math.cos(angle) * len,
              yStart + Math.sin(angle) * len * 0.5,
              22,
              2
            ),
            life: 1,
            color: Math.random() < 0.65 ? '#00E5FF' : '#8B5CF6',
          });
        }

        miniArcs = miniArcs.filter((arc) => arc.life > 0.05);
        miniArcs.forEach((arc) => {
          drawBoltPolyline(ctx, arc.points, arc.life * 0.65 * revealFade, 1.2, arc.color);
          arc.life -= 0.085;
        });
      }

      // Render burst sparks & ionized embers for 1.0 -> 5.0s
      if (elapsed >= 1000) {
        const endFade = elapsed >= 4000 ? Math.max(0, 1 - (elapsed - 4000) / 950) : 1;
        particles.forEach((p) => {
          p.x += p.vx;
          p.y += p.vy;
          if (p.spark) {
            p.vx *= 0.965;
            p.vy = p.vy * 0.965 + 0.04;
            p.alpha *= 0.978;
          }
          const a = Math.max(0, p.alpha * endFade);
          if (a <= 0.01) return;
          ctx.beginPath();
          ctx.fillStyle = p.color;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = p.spark ? 10 : 4;
          ctx.globalAlpha = a;
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
      }

      if (elapsed >= INTRO_DURATION) {
        finishIntro();
        return;
      }

      rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', handleResize);
      if (!finishedRef.current) {
        thunderAudio.stopAll();
      }
    };
  }, [finishIntro]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } }}
      className="fixed inset-0 z-[100] bg-[#05070B] overflow-hidden flex items-center justify-center select-none"
      role="dialog"
      aria-label="SAMVIT 2026 cinematic opening sequence"
    >
      {/* Subtle camera shake container */}
      <div
        ref={shakeRef}
        className="absolute inset-0 will-change-transform"
        style={{ transform: 'translate3d(0, 0, 0)' }}
      >
        {/* High-DPI procedural lightning + ionized particle canvas */}
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />

        {/* Dramatic atmospheric lightning flash overlay */}
        <div
          ref={flashRef}
          className="absolute inset-0 pointer-events-none"
          style={{
            opacity: 0,
            background:
              'radial-gradient(circle at 50% 44%, rgba(245,250,255,0.95) 0%, rgba(145,225,255,0.62) 32%, rgba(23,107,255,0.28) 68%, rgba(5,7,11,0.1) 100%)',
          }}
        />
      </div>

      {/* Subtle architectural vignette */}
      <div className="absolute inset-0 vignette-overlay pointer-events-none" />

      {/* Center build-up subtle pulse cue (0-1s) */}
      <AnimatePresence>
        {phase === 'buildup' && (
          <motion.div
            key="buildup-cue"
            initial={{ opacity: 0, letterSpacing: '0.5em' }}
            animate={{ opacity: [0, 0.75, 0.35], letterSpacing: '0.72em' }}
            exit={{ opacity: 0, scale: 1.15 }}
            transition={{ duration: 0.85, ease: 'easeOut' }}
            className="relative z-10 font-mono text-[10px] sm:text-xs uppercase text-cyan-electric/75 text-center"
          >
            IGNITING SYSTEM
          </motion.div>
        )}
      </AnimatePresence>

      {/* SAMVIT luminous metallic wordmark reveal (2.0 -> 5.0s) */}
      <AnimatePresence>
        {(phase === 'reveal' || phase === 'exit') && (
          <motion.div
            key="samvit-wordmark"
            initial={{ opacity: 0, scale: 0.84, filter: 'blur(14px)' }}
            animate={
              phase === 'exit'
                ? { opacity: 0, scale: 1.24, filter: 'blur(8px)' }
                : { opacity: 1, scale: 1, filter: 'blur(0px)' }
            }
            transition={{
              duration: phase === 'exit' ? 0.92 : 0.72,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="relative z-20 flex flex-col items-center px-6 text-center"
          >
            {/* Electric overline tag */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.12, duration: 0.5 }}
              className="mb-4 inline-flex items-center gap-2 font-mono text-[10px] sm:text-xs tracking-[0.42em] uppercase text-cyan-electric/90"
            >
              <Zap className="w-3.5 h-3.5 fill-cyan-electric/40" />
              <span>EDITION 2026</span>
              <Zap className="w-3.5 h-3.5 fill-cyan-electric/40" />
            </motion.div>

            {/* Primary luminous SAMVIT title */}
            <div className="relative overflow-hidden py-1">
              <h1 className="font-display font-black text-5xl sm:text-7xl md:text-8xl lg:text-[7.5rem] tracking-[0.22em] pl-[0.22em] leading-none text-samvit-intro">
                SAMVIT
              </h1>
              {/* Metallic laser light sweep */}
              <div className="pointer-events-none absolute inset-0 intro-sweep bg-gradient-to-r from-transparent via-white/75 to-transparent w-1/3 mix-blend-overlay" />
            </div>

            {/* Precision luminous underline */}
            <motion.div
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ delay: 0.18, duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              className="mt-5 h-[1.5px] w-48 sm:w-80 bg-gradient-to-r from-transparent via-cyan-electric to-transparent shadow-[0_0_16px_rgba(0,229,255,0.8)]"
            />

            {/* Tagline echo */}
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 0.9, y: 0 }}
              transition={{ delay: 0.38, duration: 0.6 }}
              className="mt-5 font-heading text-[11px] sm:text-sm tracking-[0.34em] uppercase text-ice/80"
            >
              Think Beyond · Build The Impossible
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top/Bottom utility controls: Sound Mute/Unmute & Skip Intro */}
      <div className="fixed bottom-8 left-6 right-6 z-30 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={handleToggleAudio}
          className={`inline-flex items-center gap-2.5 rounded-full border px-4 py-2 text-[11px] font-mono uppercase tracking-[0.18em] backdrop-blur-md transition-all ${
            audioNeedsGesture
              ? 'border-cyan-electric/70 bg-cyan-electric/15 text-ice shadow-[0_0_20px_rgba(0,229,255,0.3)] hover:bg-cyan-electric/25'
              : 'border-white/15 bg-navy/60 text-ice/80 hover:border-cyan-electric/50 hover:text-ice'
          }`}
          aria-label={muted ? 'Unmute thunder audio' : 'Mute thunder audio'}
        >
          {muted ? (
            <>
              <VolumeX className="w-3.5 h-3.5 text-ice/60" />
              <span>Sound Off</span>
            </>
          ) : (
            <>
              <Volume2 className="w-3.5 h-3.5 text-cyan-electric" />
              <span>{audioNeedsGesture ? 'Enable Thunder Audio' : 'Thunder On'}</span>
              {!audioNeedsGesture && (
                <span className="inline-flex items-end gap-[2px] h-3 ml-0.5" aria-hidden="true">
                  <span className="w-[2px] h-full bg-cyan-electric eq-bar" style={{ animationDelay: '0ms' }} />
                  <span className="w-[2px] h-full bg-cyan-electric eq-bar" style={{ animationDelay: '220ms' }} />
                  <span className="w-[2px] h-full bg-violet-electric eq-bar" style={{ animationDelay: '410ms' }} />
                </span>
              )}
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleSkip}
          className="group inline-flex items-center gap-2 rounded-full border border-white/15 bg-navy/60 px-4 py-2 text-[11px] font-mono uppercase tracking-[0.2em] text-ice/80 backdrop-blur-md transition-all hover:border-cyan-electric/60 hover:text-ice hover:shadow-[0_0_22px_rgba(0,229,255,0.22)]"
        >
          <span>Skip Intro</span>
          <FastForward className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 text-cyan-electric" />
        </button>
      </div>

      {/* Razor-thin cinematic progress bar along bottom edge */}
      <div className="fixed bottom-0 left-0 right-0 h-[2px] bg-white/10 z-30">
        <div
          ref={progressBarRef}
          className="h-full bg-gradient-to-r from-summit via-cyan-electric to-summit shadow-[0_0_12px_rgba(0,229,163,0.85)]"
          style={{ width: '0%' }}
        />
      </div>
    </motion.div>
  );
}
