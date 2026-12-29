/**
 * Procedural Web Audio API Thunder Synthesizer
 * ---------------------------------------------
 * Zero external audio files needed — never 404s, instant playback,
 * stereo rolling rumble, sharp high-voltage crack, and clean cleanup.
 */

class ThunderAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.activeNodes = [];
    this.muted = false;
  }

  ensureContext() {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx || this.ctx.state === 'closed') {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.85;
      this.masterGain.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  async unlockAndResume() {
    const ctx = this.ensureContext();
    if (!ctx) return false;
    try {
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      return ctx.state === 'running';
    } catch {
      return false;
    }
  }

  setMuted(isMuted) {
    this.muted = isMuted;
    if (this.masterGain && this.ctx && this.ctx.state !== 'closed') {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(isMuted ? 0 : 0.85, now, 0.04);
    }
  }

  createNoiseBuffer(ctx, duration, type = 'brown') {
    const sampleRate = ctx.sampleRate;
    const length = Math.floor(sampleRate * duration);
    const buffer = ctx.createBuffer(2, length, sampleRate);

    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      let lastOut = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        if (type === 'brown') {
          lastOut = (lastOut + 0.032 * white) / 1.032;
          data[i] = lastOut * 3.4;
        } else {
          data[i] = white;
        }
      }
    }
    return buffer;
  }

  /**
   * Subtle atmospheric storm build-up hum (0.0s -> 1.0s)
   */
  playAtmosphericBuildUp() {
    if (this.muted) return false;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return false;

    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(38, now);
    osc.frequency.exponentialRampToValueAtTime(64, now + 0.95);

    const oscGain = ctx.createGain();
    oscGain.gain.setValueAtTime(0.0001, now);
    oscGain.gain.exponentialRampToValueAtTime(0.14, now + 0.85);
    oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.1);

    osc.connect(oscGain);
    oscGain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 1.15);
    this.activeNodes.push(osc);

    // Subtle rising static hiss
    const hiss = ctx.createBufferSource();
    hiss.buffer = this.createNoiseBuffer(ctx, 1.1, 'white');
    const hissFilter = ctx.createBiquadFilter();
    hissFilter.type = 'bandpass';
    hissFilter.frequency.setValueAtTime(600, now);
    hissFilter.frequency.exponentialRampToValueAtTime(2400, now + 0.95);
    hissFilter.Q.value = 1.8;

    const hissGain = ctx.createGain();
    hissGain.gain.setValueAtTime(0.0001, now);
    hissGain.gain.exponentialRampToValueAtTime(0.045, now + 0.9);
    hissGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.08);

    hiss.connect(hissFilter);
    hissFilter.connect(hissGain);
    hissGain.connect(this.masterGain);

    hiss.start(now);
    hiss.stop(now + 1.1);
    this.activeNodes.push(hiss);
    return true;
  }

  /**
   * Realistic multi-stage lightning crack + deep thunder boom + rolling rumble
   */
  playThunderStrike() {
    if (this.muted) return false;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return false;

    const now = ctx.currentTime;

    // 1. Sharp electric crack / discharge snap
    const crack = ctx.createBufferSource();
    crack.buffer = this.createNoiseBuffer(ctx, 0.38, 'white');
    const crackFilter = ctx.createBiquadFilter();
    crackFilter.type = 'highpass';
    crackFilter.frequency.setValueAtTime(950, now);
    crackFilter.frequency.exponentialRampToValueAtTime(280, now + 0.25);

    const crackGain = ctx.createGain();
    crackGain.gain.setValueAtTime(0.001, now);
    crackGain.gain.linearRampToValueAtTime(0.75, now + 0.008);
    crackGain.gain.exponentialRampToValueAtTime(0.08, now + 0.08);
    crackGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);

    crack.connect(crackFilter);
    crackFilter.connect(crackGain);
    crackGain.connect(this.masterGain);
    crack.start(now);
    crack.stop(now + 0.38);
    this.activeNodes.push(crack);

    // 2. Deep cinematic sub-bass boom
    const sub = ctx.createOscillator();
    sub.type = 'triangle';
    sub.frequency.setValueAtTime(105, now);
    sub.frequency.exponentialRampToValueAtTime(34, now + 0.65);
    sub.frequency.exponentialRampToValueAtTime(24, now + 2.4);

    const subFilter = ctx.createBiquadFilter();
    subFilter.type = 'lowpass';
    subFilter.frequency.value = 140;

    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(0.0001, now);
    subGain.gain.linearRampToValueAtTime(0.68, now + 0.03);
    subGain.gain.exponentialRampToValueAtTime(0.28, now + 0.65);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.6);

    sub.connect(subFilter);
    subFilter.connect(subGain);
    subGain.connect(this.masterGain);
    sub.start(now);
    sub.stop(now + 2.7);
    this.activeNodes.push(sub);

    // 3. Rolling thunder body & atmospheric reverberant decay
    const rumble = ctx.createBufferSource();
    rumble.buffer = this.createNoiseBuffer(ctx, 3.6, 'brown');

    const rumbleLP = ctx.createBiquadFilter();
    rumbleLP.type = 'lowpass';
    rumbleLP.frequency.setValueAtTime(420, now);
    rumbleLP.frequency.exponentialRampToValueAtTime(160, now + 0.9);
    rumbleLP.frequency.linearRampToValueAtTime(220, now + 1.35);
    rumbleLP.frequency.exponentialRampToValueAtTime(85, now + 3.4);

    const rumbleGain = ctx.createGain();
    rumbleGain.gain.setValueAtTime(0.0001, now);
    rumbleGain.gain.linearRampToValueAtTime(0.95, now + 0.045);
    rumbleGain.gain.exponentialRampToValueAtTime(0.45, now + 0.55);
    // Secondary rolling swell
    rumbleGain.gain.linearRampToValueAtTime(0.58, now + 1.15);
    rumbleGain.gain.exponentialRampToValueAtTime(0.18, now + 2.1);
    rumbleGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.55);

    rumble.connect(rumbleLP);
    rumbleLP.connect(rumbleGain);
    rumbleGain.connect(this.masterGain);
    rumble.start(now);
    rumble.stop(now + 3.6);
    this.activeNodes.push(rumble);

    // 4. Secondary distant crack flicker (approx 180ms later)
    const flicker = ctx.createBufferSource();
    flicker.buffer = this.createNoiseBuffer(ctx, 0.18, 'white');
    const flickerFilter = ctx.createBiquadFilter();
    flickerFilter.type = 'bandpass';
    flickerFilter.frequency.value = 1800;
    flickerFilter.Q.value = 1.2;

    const flickerGain = ctx.createGain();
    flickerGain.gain.setValueAtTime(0.0001, now + 0.16);
    flickerGain.gain.linearRampToValueAtTime(0.28, now + 0.18);
    flickerGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.33);

    flicker.connect(flickerFilter);
    flickerFilter.connect(flickerGain);
    flickerGain.connect(this.masterGain);
    flicker.start(now + 0.16);
    flicker.stop(now + 0.34);
    this.activeNodes.push(flicker);

    return true;
  }

  /**
   * Subtle crystalline shimmer when the SAMVIT wordmark locks in
   */
  playLogoRevealChime() {
    if (this.muted) return false;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return false;

    const now = ctx.currentTime;
    const freqs = [220, 329.63, 440, 659.25];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.045);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now + idx * 0.045);
      g.gain.exponentialRampToValueAtTime(0.032 / (idx * 0.4 + 1), now + idx * 0.045 + 0.12);
      g.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.045 + 1.45);

      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now + idx * 0.045);
      osc.stop(now + idx * 0.045 + 1.5);
      this.activeNodes.push(osc);
    });
    return true;
  }

  stopAll() {
    this.activeNodes.forEach((node) => {
      try {
        node.stop();
        node.disconnect();
      } catch {
        // already stopped
      }
    });
    this.activeNodes = [];
  }
}

export const thunderAudio = new ThunderAudioEngine();
