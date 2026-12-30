import React, { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, VolumeX, FastForward, Zap } from 'lucide-react';
import { thunderAudio } from '../utils/thunderAudio';

const INTRO_DURATION = 4900; // ~4.9 seconds total

/**
 * Generates a realistic jagged lightning polyline via recursive midpoint displacement.
 */
function buildBoltPoints(x1, y1, x2, y2, displacement, depth = 0) {
  if (depth >= 5 || displacement < 3) {
    return [
      { x: x1, y: y1 },
      { x: x2, y: y2 },
    ];
  }
  const midX = (x1 + x2) * 0.5 + (Math.random() - 0.5) * displacement;
  const midY = (y1 + y2) * 0.5 + (Math.random() - 0.5) * (displacement * 0.42);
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

  for (let i = 3; i < mainBolt.length - 4; i += 4) {
    if (Math.random() < 0.6) {
      const origin = mainBolt[i];
      const side = Math.random() < 0.5 ? -1 : 1;
      const lenX = side * (w * (0.06 + Math.random() * 0.13));
      const lenY = h * (0.12 + Math.random() * 0.2);
      const branch = buildBoltPoints(
        origin.x,
        origin.y,
        origin.x + lenX,
        Math.min(h + 20, origin.y + lenY),
        Math.min(w, h) * 0.08,
        2
      );
      branches.push({ points: branch, widthScale: 0.45 + Math.random() * 0.25 });
    }
  }

  return { mainBolt, branches };
}

/**
 * GPU-friendly multi-layer additive bloom bolt renderer.
 * Avoids expensive software canvas shadowBlur so reloads stay locked at 60–120fps on every device.
 */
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
  ctx.globalCompositeOperation = 'lighter';

  // Wide soft outer aura
  trace();
  ctx.strokeStyle = outerColor;
  ctx.globalAlpha = alpha * 0.16;
  ctx.lineWidth = coreWidth * 11;
  ctx.stroke();

  // Mid emerald-cyan corona
  trace();
  ctx.strokeStyle = '#00E5A3';
  ctx.globalAlpha = alpha * 0.34;
  ctx.lineWidth = coreWidth * 5.2;
  ctx.stroke();

  // Tight crisp electric cyan edge
  trace();
  ctx.strokeStyle = '#00E5FF';
  ctx.globalAlpha = alpha * 0.78;
  ctx.lineWidth = coreWidth * 2.2;
  ctx.stroke();

  // White-hot ionized core
  trace();
  ctx.strokeStyle = '#F8FAFF';
  ctx.globalAlpha = Math.min(1, alpha);
  ctx.lineWidth = coreWidth;
  ctx.stroke();

  ctx.restore();
}

export function CinematicIntro({ onComplete, skipGate = false }) {
  const canvasRef = useRef(null);
  const shakeRef = useRef(null);
  const flashRef = useRef(null);
  const progressBarRef = useRef(null);
  const rafRef = useRef(null);
  const safetyTimerRef = useRef(null);
  const startTimeRef = useRef(0);
  const audioTriggeredRef = useRef({ buildUp: false, strike: false, chime: false });
  const finishedRef = useRef(false);
  const mutedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  // 'checking' -> briefly probe autoplay (<=150ms)
  // 'gate'     -> browser blocked autoplay; show sleek 1-click "ENTER" curtain so thunder ALWAYS plays synced!
  // 'playing'  -> full 4.9s cinematic lightning + thunder sequence running
  const [mode, setMode] = useState(skipGate ? 'playing' : 'checking');
  const [phase, setPhase] = useState('buildup'); // buildup | strike | reveal | exit
  const [muted, setMuted] = useState(false);

  const finishIntro = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    cancelAnimationFrame(rafRef.current);
    clearTimeout(safetyTimerRef.current);
    onCompleteRef.current?.();
  }, []);

  // Probe whether the browser allows unmuted autoplay right now
  useEffect(() => {
    if (skipGate) {
      thunderAudio.ensureContext();
      thunderAudio.resumeSync();
      setMode('playing');
      return undefined;
    }

    let cancelled = false;
    thunderAudio.ensureContext();
    thunderAudio.setMuted(false);

    thunderAudio.unlockAndResume(180).then((running) => {
      if (cancelled) return;
      if (running) {
        // Browser permits autoplay (e.g., Site Settings -> Sound: Allow) — launch immediately with sound!
        mutedRef.current = false;
        setMuted(false);
        setMode('playing');
      } else {
        // Browser strictly blocked unmuted autoplay — show sleek 1-click entry for guaranteed thunder!
        setMode('gate');
      }
    });

    return () => {
      cancelled = true;
    };
  }, [skipGate]);

  const handleEnterWithSound = useCallback(
    (e) => {
      e?.stopPropagation?.();
      mutedRef.current = false;
      setMuted(false);
      thunderAudio.setMuted(false);
      thunderAudio.ensureContext();
      // Synchronously unlock Web Audio right inside the real user gesture!
      thunderAudio.resumeSync();
      setPhase('buildup');
      setMode('playing');
    },
    []
  );

  const handleEnterSilently = useCallback((e) => {
    e?.stopPropagation?.();
    mutedRef.current = true;
    setMuted(true);
    thunderAudio.setMuted(true);
    setPhase('buildup');
    setMode('playing');
  }, []);

  // Allow Enter / Space to start from the gate screen
  useEffect(() => {
    if (mode !== 'gate') return undefined;
    const onKey = (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleEnterWithSound();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mode, handleEnterWithSound]);

  const handleToggleAudio = useCallback(async (e) => {
    e.stopPropagation();
    const nextMuted = !mutedRef.current;
    mutedRef.current = nextMuted;
    setMuted(nextMuted);
    thunderAudio.setMuted(nextMuted);
    if (!nextMuted) {
      thunderAudio.resumeSync();
      const ok = await thunderAudio.unlockAndResume(220);
      if (ok && !finishedRef.current) {
        const elapsed = performance.now() - startTimeRef.current;
        if (elapsed >= 950) {
          audioTriggeredRef.current.strike = true;
          thunderAudio.playThunderStrike({ force: true });
        }
      }
    }
  }, []);

  const handleSkip = useCallback(
    (e) => {
      e.stopPropagation();
      thunderAudio.stopAll(0.05);
      finishIntro();
    },
    [finishIntro]
  );

  useEffect(() => {
    if (mode !== 'playing') return undefined;

    // Reset cleanly on every launch / replay
    finishedRef.current = false;
    audioTriggeredRef.current = { buildUp: false, strike: false, chime: false };
    startTimeRef.current = performance.now();

    // Immediately fire rising storm build-up if audio is running & unmuted
    if (!mutedRef.current && thunderAudio.isRunning()) {
      audioTriggeredRef.current.buildUp = true;
      thunderAudio.playAtmosphericBuildUp();
    }

    const canvas = canvasRef.current;
    if (!canvas) {
      safetyTimerRef.current = setTimeout(finishIntro, INTRO_DURATION);
      return () => {
        clearTimeout(safetyTimerRef.current);
      };
    }

    const ctx = canvas.getContext('2d', { alpha: true });

    const setCanvasSize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(vw * ratio));
      canvas.height = Math.max(1, Math.floor(vh * ratio));
      canvas.style.width = `${vw}px`;
      canvas.style.height = `${vh}px`;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    setCanvasSize();
    window.addEventListener('resize', setCanvasSize);

    const viewW = () => window.innerWidth;
    const viewH = () => window.innerHeight;

    const primaryStrike = createLightningStrike(viewW(), viewH(), 0.57, 0.44);
    const secondaryStrike = createLightningStrike(viewW(), viewH(), 0.41, 0.56);
    const arcStrike = createLightningStrike(viewW(), viewH(), 0.66, 0.34);

    // Lightweight ionized particles & sparks
    const particles = Array.from({ length: 70 }, () => {
      const angle = Math.random() * Math.PI * 2;
      const dist = 60 + Math.random() * Math.max(viewW(), viewH()) * 0.42;
      return {
        x: viewW() * 0.5 + Math.cos(angle) * dist,
        y: viewH() * 0.5 + Math.sin(angle) * dist,
        vx: (Math.random() - 0.5) * 0.6,
        vy: (Math.random() - 0.5) * 0.6,
        size: 1 + Math.random() * 2,
        alpha: 0.25 + Math.random() * 0.65,
        color: Math.random() < 0.6 ? '#00E5A3' : Math.random() < 0.85 ? '#00E5FF' : '#F5F7FF',
        spark: false,
      };
    });

    const spawnBurstSparks = (count = 60) => {
      const cx = viewW() * 0.5;
      const cy = viewH() * 0.5;
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 2.4 + Math.random() * 9.5;
        particles.push({
          x: cx + (Math.random() - 0.5) * 140,
          y: cy + (Math.random() - 0.5) * 60,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.5,
          size: 1.2 + Math.random() * 2.4,
          alpha: 0.95,
          color: Math.random() < 0.5 ? '#FFFFFF' : Math.random() < 0.8 ? '#00E5A3' : '#00E5FF',
          spark: true,
        });
      }
    };

    let burstSpawned = false;
    let lastPhase = 'buildup';
    let lastMiniArcTime = 0;
    let miniArcs = [];

    startTimeRef.current = performance.now();

    // Guaranteed failsafe timer so intro NEVER gets stuck even if a tab is backgrounded or throttled
    safetyTimerRef.current = setTimeout(finishIntro, INTRO_DURATION + 450);

    const animate = (now) => {
      if (finishedRef.current) return;

      const elapsed = Math.max(0, now - startTimeRef.current);
      const t = Math.min(1, elapsed / INTRO_DURATION);
      const cw = viewW();
      const ch = viewH();

      if (progressBarRef.current) {
        progressBarRef.current.style.width = `${t * 100}%`;
      }

      let nextPhase = 'buildup';
      if (elapsed >= 3950) nextPhase = 'exit';
      else if (elapsed >= 1950) nextPhase = 'reveal';
      else if (elapsed >= 950) nextPhase = 'strike';

      if (nextPhase !== lastPhase) {
        lastPhase = nextPhase;
        setPhase(nextPhase);
      }

      ctx.clearRect(0, 0, cw, ch);

      // === 0.0 -> 0.95s: Atmospheric build-up ===
      if (elapsed < 950) {
        const charge = elapsed / 950;
        const rad = ctx.createRadialGradient(
          cw * 0.5,
          ch * 0.48,
          0,
          cw * 0.5,
          ch * 0.48,
          cw * (0.18 + charge * 0.34)
        );
        rad.addColorStop(0, `rgba(0, 229, 163, ${charge * 0.1})`);
        rad.addColorStop(0.5, `rgba(0, 229, 255, ${charge * 0.055})`);
        rad.addColorStop(1, 'rgba(4, 7, 9, 0)');
        ctx.fillStyle = rad;
        ctx.fillRect(0, 0, cw, ch);

        // Charging horizon beam
        const lineW = cw * (0.04 + Math.pow(charge, 1.8) * 0.5);
        const lg = ctx.createLinearGradient(
          cw * 0.5 - lineW * 0.5,
          0,
          cw * 0.5 + lineW * 0.5,
          0
        );
        lg.addColorStop(0, 'rgba(0, 229, 163, 0)');
        lg.addColorStop(0.5, `rgba(0, 229, 163, ${0.24 + charge * 0.65})`);
        lg.addColorStop(1, 'rgba(0, 229, 255, 0)');
        ctx.strokeStyle = lg;
        ctx.lineWidth = 1.4 + charge * 1.2;
        ctx.beginPath();
        ctx.moveTo(cw * 0.5 - lineW * 0.5, ch * 0.5);
        ctx.lineTo(cw * 0.5 + lineW * 0.5, ch * 0.5);
        ctx.stroke();

        // Converging particles
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          const dx = cw * 0.5 - p.x;
          const dy = ch * 0.5 - p.y;
          p.x += dx * 0.01 * charge + p.vx;
          p.y += dy * 0.01 * charge + p.vy;
          ctx.beginPath();
          ctx.fillStyle = p.color;
          ctx.globalAlpha = p.alpha * (0.25 + charge * 0.75);
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      // === 0.95 -> 2.1s: Dramatic lightning strike + thunder ===
      if (elapsed >= 950 && elapsed < 2100) {
        if (!audioTriggeredRef.current.strike) {
          audioTriggeredRef.current.strike = true;
          thunderAudio.playThunderStrike();
        }
        if (!burstSpawned) {
          burstSpawned = true;
          spawnBurstSparks(65);
        }

        const local = elapsed - 950;
        let boltAlpha = 0;
        let flash = 0;
        let shake = 0;

        if (local < 90) {
          boltAlpha = 1;
          flash = 0.82 * (1 - local / 130);
          shake = 10 * (1 - local / 120);
        } else if (local < 180) {
          boltAlpha = 0.35;
          flash = 0.14;
          shake = 4;
        } else if (local < 310) {
          boltAlpha = 0.96;
          flash = 0.58 * (1 - (local - 180) / 170);
          shake = 8 * (1 - (local - 180) / 180);
        } else if (local < 560) {
          boltAlpha = Math.max(0, 0.7 * (1 - (local - 310) / 260));
          flash = Math.max(0, 0.22 * (1 - (local - 310) / 250));
          shake = Math.max(0, 3 * (1 - (local - 310) / 240));
        } else {
          boltAlpha = Math.max(0, 0.24 * (1 - (local - 560) / 560));
          flash = 0;
          shake = 0;
        }

        if (flashRef.current) {
          flashRef.current.style.opacity = `${flash}`;
        }
        if (shakeRef.current) {
          if (shake > 0.4) {
            const sx = (Math.random() - 0.5) * shake * 1.3;
            const sy = (Math.random() - 0.5) * shake;
            shakeRef.current.style.transform = `translate3d(${sx}px, ${sy}px, 0)`;
          } else {
            shakeRef.current.style.transform = 'translate3d(0, 0, 0)';
          }
        }

        const glow = ctx.createRadialGradient(
          cw * 0.5,
          ch * 0.46,
          0,
          cw * 0.5,
          ch * 0.46,
          Math.max(cw, ch) * 0.6
        );
        glow.addColorStop(0, `rgba(0, 229, 163, ${boltAlpha * 0.34})`);
        glow.addColorStop(0.35, `rgba(0, 229, 255, ${boltAlpha * 0.2})`);
        glow.addColorStop(0.68, `rgba(0, 140, 120, ${boltAlpha * 0.14})`);
        glow.addColorStop(1, 'rgba(4, 7, 9, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, cw, ch);

        drawBoltPolyline(ctx, primaryStrike.mainBolt, boltAlpha, 3.4, '#00E5A3');
        primaryStrike.branches.forEach((b) =>
          drawBoltPolyline(ctx, b.points, boltAlpha * 0.85, 2.0 * b.widthScale, '#00E5FF')
        );

        if (local > 170 && local < 420) {
          const secAlpha = boltAlpha * 0.7;
          drawBoltPolyline(ctx, secondaryStrike.mainBolt, secAlpha, 2.3, '#00E5FF');
          secondaryStrike.branches.forEach((b) =>
            drawBoltPolyline(ctx, b.points, secAlpha * 0.68, 1.4 * b.widthScale, '#00E5A3')
          );
        }

        if (local > 200 && local < 340) {
          drawBoltPolyline(ctx, arcStrike.mainBolt, boltAlpha * 0.4, 1.4, '#00E5FF');
        }
      } else {
        if (flashRef.current) flashRef.current.style.opacity = '0';
        if (shakeRef.current) shakeRef.current.style.transform = 'translate3d(0, 0, 0)';
      }

      // === 1.95 -> 4.9s: Ambient logo arcs + radiating spark embers ===
      if (elapsed >= 1950) {
        if (!audioTriggeredRef.current.chime) {
          audioTriggeredRef.current.chime = true;
          thunderAudio.playLogoRevealChime();
        }

        const revealFade = elapsed >= 3950 ? Math.max(0, 1 - (elapsed - 3950) / 950) : 1;

        const logoGlow = ctx.createRadialGradient(
          cw * 0.5,
          ch * 0.5,
          0,
          cw * 0.5,
          ch * 0.5,
          Math.min(cw, ch) * 0.52
        );
        logoGlow.addColorStop(0, `rgba(0, 229, 163, ${0.18 * revealFade})`);
        logoGlow.addColorStop(0.45, `rgba(0, 229, 255, ${0.1 * revealFade})`);
        logoGlow.addColorStop(1, 'rgba(4, 7, 9, 0)');
        ctx.fillStyle = logoGlow;
        ctx.fillRect(0, 0, cw, ch);

        if (elapsed - lastMiniArcTime > 190 && elapsed < 4200) {
          lastMiniArcTime = elapsed;
          const span = Math.min(cw * 0.68, 600);
          const xStart = cw * 0.5 + (Math.random() - 0.5) * span;
          const yStart = ch * 0.5 + (Math.random() - 0.5) * 85;
          const angle = Math.random() * Math.PI * 2;
          const len = 55 + Math.random() * 105;
          miniArcs.push({
            points: buildBoltPoints(
              xStart,
              yStart,
              xStart + Math.cos(angle) * len,
              yStart + Math.sin(angle) * len * 0.5,
              20,
              2
            ),
            life: 1,
            color: Math.random() < 0.6 ? '#00E5A3' : '#00E5FF',
          });
        }

        miniArcs = miniArcs.filter((arc) => arc.life > 0.05);
        miniArcs.forEach((arc) => {
          drawBoltPolyline(ctx, arc.points, arc.life * 0.62 * revealFade, 1.2, arc.color);
          arc.life -= 0.09;
        });
      }

      if (elapsed >= 950) {
        const endFade = elapsed >= 3950 ? Math.max(0, 1 - (elapsed - 3950) / 950) : 1;
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;
          if (p.spark) {
            p.vx *= 0.965;
            p.vy = p.vy * 0.965 + 0.04;
            p.alpha *= 0.976;
          }
          const a = Math.max(0, p.alpha * endFade);
          if (a <= 0.01) continue;
          ctx.beginPath();
          ctx.fillStyle = p.color;
          ctx.globalAlpha = a;
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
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
      clearTimeout(safetyTimerRef.current);
      window.removeEventListener('resize', setCanvasSize);
    };
  }, [mode, finishIntro]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } }}
      onClick={mode === 'gate' ? handleEnterWithSound : undefined}
      className={`fixed inset-0 z-[100] bg-[#040709] overflow-hidden flex items-center justify-center select-none ${
        mode === 'gate' ? 'cursor-pointer' : ''
      }`}
      role="dialog"
      aria-label="SAMVIT 2026 cinematic opening sequence"
    >
      {/* Sleek 1-click entry curtain shown ONLY when the browser blocked unmuted autoplay */}
      <AnimatePresence>
        {mode === 'gate' && (
          <motion.div
            key="entry-gate"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.06, transition: { duration: 0.28 } }}
            className="relative z-30 flex flex-col items-center px-6 text-center"
          >
            <div
              className="pointer-events-none absolute w-[420px] h-[420px] rounded-full blur-[120px] opacity-28"
              style={{
                background:
                  'radial-gradient(circle, rgba(0,229,163,0.45) 0%, rgba(0,229,255,0.22) 50%, transparent 80%)',
              }}
            />

            <div className="relative mb-3 inline-flex items-center gap-2 font-mono text-[10px] sm:text-xs tracking-[0.38em] uppercase text-summit/90">
              <Zap className="w-3.5 h-3.5 fill-summit/40" />
              <span>SAMVIT 2026</span>
              <Zap className="w-3.5 h-3.5 fill-summit/40" />
            </div>

            <button
              type="button"
              onClick={handleEnterWithSound}
              className="relative group btn-summit rounded-full px-9 py-4 text-xs sm:text-sm font-orbitron font-bold uppercase tracking-[0.24em] inline-flex items-center gap-3"
            >
              <Volume2 className="w-4 h-4" />
              <span>Enter Experience</span>
            </button>

            <button
              type="button"
              onClick={handleEnterSilently}
              className="relative mt-5 font-mono text-[10px] uppercase tracking-[0.22em] text-ice/45 hover:text-ice/80 transition-colors"
            >
              Enter without sound
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Subtle camera shake container */}
      <div
        ref={shakeRef}
        className={`absolute inset-0 will-change-transform ${mode === 'playing' ? 'opacity-100' : 'opacity-0'}`}
        style={{ transform: 'translate3d(0, 0, 0)' }}
      >
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />

        <div
          ref={flashRef}
          className="absolute inset-0 pointer-events-none"
          style={{
            opacity: 0,
            background:
              'radial-gradient(circle at 50% 44%, rgba(245,255,252,0.92) 0%, rgba(120,245,220,0.58) 32%, rgba(0,229,255,0.24) 68%, rgba(4,7,9,0.1) 100%)',
          }}
        />
      </div>

      <div className="absolute inset-0 vignette-overlay pointer-events-none" />

      {/* Center build-up cue */}
      <AnimatePresence>
        {mode === 'playing' && phase === 'buildup' && (
          <motion.div
            key="buildup-cue"
            initial={{ opacity: 0, letterSpacing: '0.45em' }}
            animate={{ opacity: [0, 0.85, 0.45], letterSpacing: '0.68em' }}
            exit={{ opacity: 0, scale: 1.12 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="relative z-10 flex flex-col items-center gap-3 text-center"
          >
            <span className="font-mono text-[10px] sm:text-xs uppercase text-summit/85">
              IGNITING SYSTEM
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SAMVIT luminous metallic wordmark reveal */}
      <AnimatePresence>
        {(mode === 'playing' && (phase === 'reveal' || phase === 'exit')) && (
          <motion.div
            key="samvit-wordmark"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={
              phase === 'exit'
                ? { opacity: 0, scale: 1.22 }
                : { opacity: 1, scale: 1 }
            }
            transition={{
              duration: phase === 'exit' ? 0.85 : 0.65,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="relative z-20 flex flex-col items-center px-6 text-center pointer-events-none"
          >
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.45 }}
              className="mb-4 inline-flex items-center gap-2 font-mono text-[10px] sm:text-xs tracking-[0.42em] uppercase text-summit/95"
            >
              <Zap className="w-3.5 h-3.5 fill-summit/40" />
              <span>EDITION 2026</span>
              <Zap className="w-3.5 h-3.5 fill-summit/40" />
            </motion.div>

            <div className="relative overflow-hidden py-2 px-2">
              <img
                src="/images/samvit-logo.png"
                alt="SAMVIT"
                className="w-[290px] sm:w-[440px] md:w-[560px] lg:w-[660px] h-auto object-contain select-none drop-shadow-[0_0_28px_rgba(0,229,163,0.45)]"
                draggable={false}
              />
              <div className="pointer-events-none absolute inset-0 intro-sweep bg-gradient-to-r from-transparent via-white/75 to-transparent w-1/3 mix-blend-overlay" />
            </div>

            <motion.div
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ delay: 0.16, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="mt-5 h-[1.5px] w-48 sm:w-80 bg-gradient-to-r from-transparent via-summit to-transparent shadow-[0_0_16px_rgba(0,229,163,0.85)]"
            />

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 0.9, y: 0 }}
              transition={{ delay: 0.32, duration: 0.55 }}
              className="mt-5 font-heading text-[11px] sm:text-sm tracking-[0.34em] uppercase text-ice/80"
            >
              Think Beyond · Build The Impossible
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom utility controls */}
      {mode === 'playing' && (
      <div className="fixed bottom-6 sm:bottom-8 left-4 right-4 sm:left-6 sm:right-6 z-30 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleToggleAudio}
          className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-void/70 px-4 py-2 text-[11px] font-mono uppercase tracking-[0.18em] text-ice/85 backdrop-blur-md transition-all hover:border-summit/55 hover:text-white"
          aria-label={muted ? 'Unmute thunder audio' : 'Mute thunder audio'}
        >
          {muted ? (
            <>
              <VolumeX className="w-3.5 h-3.5 text-ice/60" />
              <span>Sound Off</span>
            </>
          ) : (
            <>
              <Volume2 className="w-3.5 h-3.5 text-summit" />
              <span>Thunder On</span>
              <span className="inline-flex items-end gap-[2px] h-3 ml-0.5" aria-hidden="true">
                <span className="w-[2px] h-full bg-summit eq-bar" style={{ animationDelay: '0ms' }} />
                <span className="w-[2px] h-full bg-summit eq-bar" style={{ animationDelay: '220ms' }} />
                <span className="w-[2px] h-full bg-cyan-electric eq-bar" style={{ animationDelay: '410ms' }} />
              </span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleSkip}
          className="group inline-flex items-center gap-2 rounded-full border border-white/15 bg-void/70 px-4 py-2 text-[11px] font-mono uppercase tracking-[0.2em] text-ice/82 backdrop-blur-md transition-all hover:border-summit/60 hover:text-white hover:shadow-[0_0_22px_rgba(0,229,163,0.22)]"
        >
          <span>Skip Intro</span>
          <FastForward className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 text-summit" />
        </button>
      </div>
      )}

      {/* Bottom progress bar */}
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
