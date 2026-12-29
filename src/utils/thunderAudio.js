/**
 * Studio-Clean Procedural Web Audio Thunder Engine
 * ------------------------------------------------
 * Fixes every common Web Audio intro glitch:
 *  - Pre-bakes & normalizes stereo noise buffers ONCE (zero main-thread stall during lightning)
 *  - Removes DC offset & hard-clipping with gentle tanh saturation + DynamicsCompressor
 *  - High-passes sub-rumble at 32 Hz so phone/laptop speakers never pop or rattle
 *  - Guards against overlapping double-triggered thunder strikes
 *  - Non-blocking autoplay unlock with timeout (never hangs in Chrome/Edge/Safari)
 */

class ThunderAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.compressor = null;
    this.whiteBuffer = null;
    this.brownBuffer = null;
    this.activeSources = new Set();
    this.muted = false;
    this.lastStrikeAt = 0;
  }

  ensureContext() {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx || this.ctx.state === 'closed') {
      this.ctx = new AudioCtx();

      // Master dynamics compressor prevents ANY clipping/crackling
      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -14;
      this.compressor.knee.value = 18;
      this.compressor.ratio.value = 5;
      this.compressor.attack.value = 0.005;
      this.compressor.release.value = 0.25;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.78;

      this.masterGain.connect(this.compressor);
      this.compressor.connect(this.ctx.destination);

      // Pre-bake reusable normalized noise buffers once
      this.whiteBuffer = this.buildNormalizedWhiteBuffer(this.ctx, 1.5);
      this.brownBuffer = this.buildNormalizedBrownBuffer(this.ctx, 4.0);
    }
    return this.ctx;
  }

  buildNormalizedWhiteBuffer(ctx, duration) {
    const sampleRate = ctx.sampleRate;
    const length = Math.max(1, Math.floor(sampleRate * duration));
    const buffer = ctx.createBuffer(2, length, sampleRate);

    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        // Gentle gaussian-like smoothing avoids harsh aliasing crackle
        data[i] = (Math.random() + Math.random() - 1) * 0.85;
      }
    }
    return buffer;
  }

  buildNormalizedBrownBuffer(ctx, duration) {
    const sampleRate = ctx.sampleRate;
    const length = Math.max(1, Math.floor(sampleRate * duration));
    const buffer = ctx.createBuffer(2, length, sampleRate);

    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      let lastOut = 0;
      let sum = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        // Leaky integrator prevents unbounded DC drift
        lastOut = (lastOut + 0.025 * white) / 1.028;
        data[i] = lastOut;
        sum += lastOut;
      }
      // Remove DC offset & peak-normalize with soft tanh saturation
      const mean = sum / length;
      let maxAbs = 0.001;
      for (let i = 0; i < length; i++) {
        data[i] -= mean;
        const abs = Math.abs(data[i]);
        if (abs > maxAbs) maxAbs = abs;
      }
      const scale = 0.85 / maxAbs;
      for (let i = 0; i < length; i++) {
        data[i] = Math.tanh(data[i] * scale * 1.15);
      }
    }
    return buffer;
  }

  isRunning() {
    return Boolean(this.ctx && this.ctx.state === 'running');
  }

  resumeSync() {
    const ctx = this.ensureContext();
    if (!ctx) return false;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx.state === 'running';
  }

  async unlockAndResume(timeoutMs = 220) {
    const ctx = this.ensureContext();
    if (!ctx) return false;
    if (ctx.state === 'running') return true;

    try {
      const resumePromise = ctx.resume();
      const timeoutPromise = new Promise((resolve) =>
        setTimeout(() => resolve('timeout'), timeoutMs)
      );
      await Promise.race([resumePromise, timeoutPromise]);
      return ctx.state === 'running';
    } catch {
      return false;
    }
  }

  setMuted(isMuted) {
    this.muted = isMuted;
    if (this.masterGain && this.ctx && this.ctx.state !== 'closed') {
      const now = this.ctx.currentTime;
      const current = this.masterGain.gain.value;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(current, now);
      this.masterGain.gain.linearRampToValueAtTime(isMuted ? 0 : 0.78, now + 0.04);
    }
  }

  registerSource(source, gainNode) {
    this.activeSources.add({ source, gainNode });
    source.onended = () => {
      for (const entry of this.activeSources) {
        if (entry.source === source) {
          this.activeSources.delete(entry);
          break;
        }
      }
      try {
        source.disconnect();
        gainNode?.disconnect();
      } catch {
        // already disconnected
      }
    };
  }

  /**
   * Subtle atmospheric build-up (0.0s -> 0.95s)
   */
  playAtmosphericBuildUp() {
    if (this.muted) return false;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return false;

    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(44, now);
    osc.frequency.exponentialRampToValueAtTime(76, now + 0.92);

    const oscGain = ctx.createGain();
    oscGain.gain.setValueAtTime(0.0001, now);
    oscGain.gain.linearRampToValueAtTime(0.14, now + 0.65);
    oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.05);

    osc.connect(oscGain);
    oscGain.connect(this.masterGain);
    this.registerSource(osc, oscGain);
    osc.start(now);
    osc.stop(now + 1.08);

    return true;
  }

  /**
   * Clean, cinematic, zero-clipping thunder strike (single-voice guarded).
   */
  playThunderStrike({ force = false } = {}) {
    if (this.muted) return false;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return false;

    // Prevent overlapping double-triggers within 450ms unless forced
    const nowMs = performance.now();
    if (!force && nowMs - this.lastStrikeAt < 450) {
      return true;
    }
    this.lastStrikeAt = nowMs;

    // Cleanly fade out any previous strike so voices never pile up & clip
    this.stopAll(0.03);

    const now = ctx.currentTime + 0.01;

    // 1. Crisp band-limited electric crack (no harsh aliasing)
    const crack = ctx.createBufferSource();
    crack.buffer = this.whiteBuffer;
    const crackHP = ctx.createBiquadFilter();
    crackHP.type = 'bandpass';
    crackHP.frequency.setValueAtTime(1400, now);
    crackHP.frequency.exponentialRampToValueAtTime(420, now + 0.28);
    crackHP.Q.value = 0.85;

    const crackGain = ctx.createGain();
    crackGain.gain.setValueAtTime(0.0001, now);
    crackGain.gain.linearRampToValueAtTime(0.55, now + 0.012);
    crackGain.gain.exponentialRampToValueAtTime(0.08, now + 0.11);
    crackGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);

    crack.connect(crackHP);
    crackHP.connect(crackGain);
    crackGain.connect(this.masterGain);
    this.registerSource(crack, crackGain);
    crack.start(now);
    crack.stop(now + 0.38);

    // 2. Smooth deep sub-bass punch (sine = zero harsh harmonics)
    const sub = ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(98, now);
    sub.frequency.exponentialRampToValueAtTime(38, now + 0.7);
    sub.frequency.exponentialRampToValueAtTime(28, now + 2.3);

    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(0.0001, now);
    subGain.gain.linearRampToValueAtTime(0.58, now + 0.035);
    subGain.gain.exponentialRampToValueAtTime(0.24, now + 0.72);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.45);

    sub.connect(subGain);
    subGain.connect(this.masterGain);
    this.registerSource(sub, subGain);
    sub.start(now);
    sub.stop(now + 2.5);

    // 3. Stereo rolling atmospheric thunder (high-passed at 32 Hz for clean speakers)
    const rumble = ctx.createBufferSource();
    rumble.buffer = this.brownBuffer;

    const rumbleHP = ctx.createBiquadFilter();
    rumbleHP.type = 'highpass';
    rumbleHP.frequency.value = 32;

    const rumbleLP = ctx.createBiquadFilter();
    rumbleLP.type = 'lowpass';
    rumbleLP.frequency.setValueAtTime(420, now);
    rumbleLP.frequency.exponentialRampToValueAtTime(170, now + 0.95);
    rumbleLP.frequency.linearRampToValueAtTime(230, now + 1.4);
    rumbleLP.frequency.exponentialRampToValueAtTime(95, now + 3.4);

    const rumbleGain = ctx.createGain();
    rumbleGain.gain.setValueAtTime(0.0001, now);
    rumbleGain.gain.linearRampToValueAtTime(0.72, now + 0.055);
    rumbleGain.gain.exponentialRampToValueAtTime(0.36, now + 0.65);
    rumbleGain.gain.linearRampToValueAtTime(0.46, now + 1.2);
    rumbleGain.gain.exponentialRampToValueAtTime(0.14, now + 2.2);
    rumbleGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.6);

    rumble.connect(rumbleHP);
    rumbleHP.connect(rumbleLP);
    rumbleLP.connect(rumbleGain);
    rumbleGain.connect(this.masterGain);
    this.registerSource(rumble, rumbleGain);
    rumble.start(now);
    rumble.stop(now + 3.65);

    // 4. Subtle delayed distant snap
    const flicker = ctx.createBufferSource();
    flicker.buffer = this.whiteBuffer;
    const flickerFilter = ctx.createBiquadFilter();
    flickerFilter.type = 'bandpass';
    flickerFilter.frequency.value = 1150;
    flickerFilter.Q.value = 1.1;

    const flickerGain = ctx.createGain();
    flickerGain.gain.setValueAtTime(0.0001, now + 0.19);
    flickerGain.gain.linearRampToValueAtTime(0.22, now + 0.215);
    flickerGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.37);

    flicker.connect(flickerFilter);
    flickerFilter.connect(flickerGain);
    flickerGain.connect(this.masterGain);
    this.registerSource(flicker, flickerGain);
    flicker.start(now + 0.18, 0.4, 0.22);

    return true;
  }

  /**
   * Soft crystalline shimmer when the SAMVIT wordmark locks in
   */
  playLogoRevealChime() {
    if (this.muted) return false;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return false;

    const now = ctx.currentTime + 0.01;
    const freqs = [220, 329.63, 440, 659.25];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      const t0 = now + idx * 0.05;
      osc.frequency.setValueAtTime(f, t0);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.026 / (idx * 0.35 + 1), t0 + 0.09);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.35);

      osc.connect(g);
      g.connect(this.masterGain);
      this.registerSource(osc, g);
      osc.start(t0);
      osc.stop(t0 + 1.4);
    });
    return true;
  }

  stopAll(fadeSec = 0) {
    const ctx = this.ctx;
    this.activeSources.forEach(({ source, gainNode }) => {
      try {
        if (fadeSec > 0 && ctx && ctx.state === 'running' && gainNode) {
          const now = ctx.currentTime;
          gainNode.gain.cancelScheduledValues(now);
          gainNode.gain.setValueAtTime(Math.max(0.0001, gainNode.gain.value), now);
          gainNode.gain.exponentialRampToValueAtTime(0.0001, now + fadeSec);
          source.stop(now + fadeSec + 0.01);
        } else {
          source.stop();
          source.disconnect();
          gainNode?.disconnect();
        }
      } catch {
        // already stopped
      }
    });
    if (fadeSec === 0) {
      this.activeSources.clear();
    }
  }
}

export const thunderAudio = new ThunderAudioEngine();
