import type { GlobalSettingsSnapshot } from '../../../core/contracts';

export interface FoundryAudioSettings {
  masterVolume: number;
  sfxVolume: number;
  ambientVolume: number;
  muted: boolean;
  ambientEnabled: boolean;
}

/**
 * Síntesis procedural Web Audio API para Infinite Foundry v2.0 (inspirada en Factorio FFF #396).
 * Sin archivos MP3, con degradación segura en JSDOM/headless, agregación de voces y prioridad UI.
 */
export class FoundryAudioEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private activeVoices = 0;
  private readonly maxVoices = 6;
  private lastPlayedAt: Record<string, number> = {};

  private ambientOsc: OscillatorNode | null = null;
  private ambientFilter: BiquadFilterNode | null = null;
  private ambientGain: GainNode | null = null;
  private ambientActive = false;

  private settings: FoundryAudioSettings = {
    masterVolume: 0.7,
    sfxVolume: 0.8,
    ambientVolume: 0.35,
    muted: false,
    ambientEnabled: false,
  };

  syncFromGlobal(global: GlobalSettingsSnapshot): void {
    this.settings = {
      ...this.settings,
      masterVolume: global.masterVolume,
      sfxVolume: global.sfxVolume,
      ambientVolume: global.ambientVolume,
      muted: global.muted,
    };
    this.applyAmbientGain();
  }

  updateSettings(partial: Partial<FoundryAudioSettings>): void {
    this.settings = { ...this.settings, ...partial };
    this.applyAmbientGain();
  }

  getSettings(): FoundryAudioSettings {
    return { ...this.settings };
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    if (!this.ctx) {
      try {
        this.ctx = new Ctor();
      } catch {
        return null;
      }
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const len = Math.max(1, Math.floor(ctx.sampleRate * 1.0));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buf;
    return buf;
  }

  private canSpawnVoice(kind: string, minIntervalMs: number, priority = false): boolean {
    if (
      this.settings.muted ||
      this.settings.masterVolume <= 0.001 ||
      this.settings.sfxVolume <= 0.001
    ) {
      return false;
    }
    const nowMs = Date.now();
    const last = this.lastPlayedAt[kind] ?? 0;
    if (nowMs - last < minIntervalMs) return false;
    if (this.activeVoices >= this.maxVoices && !priority) return false;
    this.lastPlayedAt[kind] = nowMs;
    return true;
  }

  private sfxGain(base: number): number {
    return Math.min(
      0.32,
      Math.max(0.001, base * this.settings.masterVolume * this.settings.sfxVolume),
    );
  }

  private trackVoice(durationSec: number): void {
    this.activeVoices += 1;
    globalThis.setTimeout(
      () => {
        this.activeVoices = Math.max(0, this.activeVoices - 1);
      },
      Math.max(40, Math.ceil(durationSec * 1000) + 30),
    );
  }

  playForgeStrike(): boolean {
    if (!this.canSpawnVoice('forge', 55, true)) return false;
    const ctx = this.ensureContext();
    if (!ctx) return false;
    const now = ctx.currentTime;
    const jitter = 0.94 + Math.random() * 0.12; // ±6%

    // Cuerpo grave de yunque (triángulo con caída rápida de pitch)
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(195 * jitter, now);
    osc.frequency.exponentialRampToValueAtTime(64 * jitter, now + 0.14);
    oscGain.gain.setValueAtTime(this.sfxGain(0.18), now);
    oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    osc.connect(oscGain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);

    // Chispazo metálico (ruido paso-banda 800-2200 Hz)
    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1500 * jitter, now);
    bp.Q.setValueAtTime(2.6, now);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(this.sfxGain(0.12), now);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
    noise.connect(bp).connect(nGain).connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.09);

    this.trackVoice(0.17);
    return true;
  }

  playBellowsBlast(): boolean {
    if (!this.canSpawnVoice('bellows', 120, true)) return false;
    const ctx = this.ensureContext();
    if (!ctx) return false;
    const now = ctx.currentTime;

    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(240, now);
    bp.frequency.exponentialRampToValueAtTime(1250, now + 0.36);
    bp.Q.setValueAtTime(1.4, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(this.sfxGain(0.14), now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
    noise.connect(bp).connect(gain).connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.44);

    this.trackVoice(0.44);
    return true;
  }

  playSteamVent(): boolean {
    if (!this.canSpawnVoice('vent', 160, true)) return false;
    const ctx = this.ensureContext();
    if (!ctx) return false;
    const now = ctx.currentTime;

    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2400, now);
    bp.frequency.exponentialRampToValueAtTime(600, now + 0.4);
    bp.Q.setValueAtTime(1.2, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(this.sfxGain(0.14), now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
    noise.connect(bp).connect(gain).connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.43);

    this.trackVoice(0.43);
    return true;
  }

  playSlagPurge(): boolean {
    if (!this.canSpawnVoice('purge', 140, true)) return false;
    const ctx = this.ensureContext();
    if (!ctx) return false;
    const now = ctx.currentTime;

    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(580, now);
    lp.frequency.exponentialRampToValueAtTime(180, now + 0.25);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(this.sfxGain(0.16), now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
    noise.connect(lp).connect(gain).connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.29);

    this.trackVoice(0.29);
    return true;
  }

  playRelayClick(): boolean {
    if (!this.canSpawnVoice('relay', 35, true)) return false;
    const ctx = this.ensureContext();
    if (!ctx) return false;
    const now = ctx.currentTime;

    for (const offset of [0, 0.015]) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(offset === 0 ? 1120 : 840, now + offset);
      gain.gain.setValueAtTime(this.sfxGain(0.055), now + offset);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.014);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.016);
    }

    this.trackVoice(0.04);
    return true;
  }

  playMilestoneChord(): boolean {
    if (!this.canSpawnVoice('chord', 260, true)) return false;
    const ctx = this.ensureContext();
    if (!ctx) return false;
    const now = ctx.currentTime;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(920, now);
    lp.frequency.exponentialRampToValueAtTime(420, now + 1.2);
    lp.connect(ctx.destination);

    // Acorde de quinta industrial (D3 + A3 + D4)
    for (const freq of [146.83, 220, 293.66]) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(this.sfxGain(0.055), now + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);
      osc.connect(g).connect(lp);
      osc.start(now);
      osc.stop(now + 1.22);
    }

    this.trackVoice(1.22);
    return true;
  }

  private applyAmbientGain(): void {
    if (!this.ambientGain || !this.ctx) return;
    const target =
      !this.ambientActive || this.settings.muted || !this.settings.ambientEnabled
        ? 0
        : Math.min(0.07, this.settings.masterVolume * this.settings.ambientVolume * 0.09);
    try {
      this.ambientGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.15);
    } catch {
      // Ignore in mocked AudioContext
    }
  }

  updateAmbient(activityRatio: number, paused = false): void {
    const shouldPlay =
      this.settings.ambientEnabled &&
      !this.settings.muted &&
      !paused &&
      this.settings.masterVolume > 0.001;
    this.ambientActive = shouldPlay;

    if (!shouldPlay) {
      this.applyAmbientGain();
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx) return;

    if (!this.ambientOsc || !this.ambientFilter || !this.ambientGain) {
      try {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(55, ctx.currentTime);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(95, ctx.currentTime);
        gain.gain.setValueAtTime(0, ctx.currentTime);
        osc.connect(filter).connect(gain).connect(ctx.destination);
        osc.start();
        this.ambientOsc = osc;
        this.ambientFilter = filter;
        this.ambientGain = gain;
      } catch {
        return;
      }
    }

    const clamped = Math.max(0, Math.min(1, activityRatio));
    try {
      this.ambientFilter.frequency.setTargetAtTime(80 + clamped * 140, ctx.currentTime, 0.25);
      this.ambientOsc.frequency.setTargetAtTime(52 + clamped * 14, ctx.currentTime, 0.25);
    } catch {
      // Ignore in mocked AudioContext
    }
    this.applyAmbientGain();
  }

  dispose(): void {
    this.ambientActive = false;
    try {
      this.ambientOsc?.stop();
    } catch {
      // already stopped
    }
    this.ambientOsc = null;
    this.ambientFilter = null;
    this.ambientGain = null;
    this.noiseBuffer = null;
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}

export const foundryAudio = new FoundryAudioEngine();
