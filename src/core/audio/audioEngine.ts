export type SoundChannel = 'sfx' | 'ambient';

export interface AudioSettings {
  masterVolume: number;
  sfxVolume: number;
  ambientVolume: number;
  muted: boolean;
}

/**
 * Mezclador ligero sobre Web Audio API nativa con degradación segura en entornos sin audio.
 */
export class AudioEngine {
  private ctx: AudioContext | null = null;
  private settings: AudioSettings = {
    masterVolume: 0.7,
    sfxVolume: 0.8,
    ambientVolume: 0.4,
    muted: false,
  };

  updateSettings(next: Partial<AudioSettings>): void {
    this.settings = { ...this.settings, ...next };
  }

  getSettings(): AudioSettings {
    return { ...this.settings };
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    if (!this.ctx) {
      this.ctx = new Ctor();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playTone(
    options: {
      frequency?: number;
      durationMs?: number;
      type?: OscillatorType;
      channel?: SoundChannel;
      gain?: number;
    } = {},
  ): boolean {
    if (this.settings.muted || this.settings.masterVolume <= 0) return false;
    const channel = options.channel ?? 'sfx';
    const channelVol = channel === 'sfx' ? this.settings.sfxVolume : this.settings.ambientVolume;
    const finalGain = Math.min(
      0.35,
      Math.max(0, (options.gain ?? 0.12) * this.settings.masterVolume * channelVol),
    );
    if (finalGain <= 0.001) return false;

    const ctx = this.ensureContext();
    if (!ctx) return false;

    const now = ctx.currentTime;
    const durationSec = Math.max(0.03, (options.durationMs ?? 120) / 1000);
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    osc.type = options.type ?? 'triangle';
    osc.frequency.setValueAtTime(options.frequency ?? 520, now);
    gainNode.gain.setValueAtTime(finalGain, now);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
    osc.connect(gainNode);
    gainNode.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec);
    return true;
  }

  playClick(): boolean {
    return this.playTone({ frequency: 620, durationMs: 65, type: 'sine', gain: 0.08 });
  }

  playSuccess(): boolean {
    const ok1 = this.playTone({ frequency: 523.25, durationMs: 110, type: 'triangle', gain: 0.1 });
    if (!ok1) return false;
    globalThis.setTimeout(() => {
      this.playTone({ frequency: 659.25, durationMs: 150, type: 'triangle', gain: 0.1 });
    }, 85);
    return true;
  }

  dispose(): void {
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}

export const sharedAudio = new AudioEngine();
