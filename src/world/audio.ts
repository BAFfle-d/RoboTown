import type { ResidentArchetype } from './types';

class RoboTownAudio {
  private ctx: AudioContext | null = null;
  private muted = false;

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMuted(m: boolean) {
    this.muted = m;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public unlock() {
    this.ensureContext();
  }

  private playTone(
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.09,
    delay = 0,
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + Math.min(0.025, duration * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  public playHop() {
    const pitch = 0.94 + Math.random() * 0.14;
    this.playTone(260 * pitch, 520 * pitch, 0.13, 'triangle', 0.08);
  }

  public playLand() {
    this.playTone(135, 72, 0.08, 'sine', 0.06);
  }

  public playMemoryCollect() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.playTone(n, n * 1.01, 0.28, 'sine', 0.075, i * 0.075);
    });
  }

  public playColorPop() {
    const f = 440 + Math.random() * 140;
    this.playTone(f, f * 1.18, 0.08, 'triangle', 0.055);
  }

  public playVictoryFanfare() {
    const melody = [523.25, 659.25, 783.99, 659.25, 1046.5];
    const delays = [0, 0.11, 0.22, 0.34, 0.48];
    melody.forEach((n, i) => {
      this.playTone(n, n, i === melody.length - 1 ? 0.55 : 0.18, 'triangle', 0.09, delays[i]);
    });
  }

  public playResidentGreeting(kind: ResidentArchetype) {
    if (kind === 'potatobot') {
      this.playTone(300, 420, 0.12, 'triangle', 0.09, 0);
      this.playTone(460, 390, 0.14, 'triangle', 0.085, 0.11);
      this.playTone(540, 620, 0.16, 'sine', 0.08, 0.24);
    } else if (kind === 'meow') {
      // Cozy melodic purr-chirp
      this.playTone(420, 660, 0.22, 'sine', 0.085, 0);
      this.playTone(620, 500, 0.26, 'sine', 0.075, 0.18);
      this.playTone(120, 110, 0.36, 'triangle', 0.035, 0.06);
    } else if (kind === 'dogatron') {
      // Cheerful double bark-beep
      this.playTone(340, 560, 0.09, 'square', 0.045, 0);
      this.playTone(410, 680, 0.11, 'triangle', 0.075, 0.13);
    } else if (kind === 'ducky') {
      // Classic friendly rubber ducky squeak-quack!
      this.playTone(690, 430, 0.13, 'sawtooth', 0.035, 0);
      this.playTone(620, 400, 0.12, 'triangle', 0.06, 0.15);
    } else if (kind === 'vetbot') {
      this.playTone(494, 587, 0.14, 'sine', 0.08, 0);
      this.playTone(587, 740, 0.2, 'sine', 0.08, 0.13);
    } else if (kind === 'recruiter') {
      this.playTone(392, 392, 0.12, 'triangle', 0.08, 0);
      this.playTone(494, 587, 0.22, 'triangle', 0.08, 0.12);
    } else {
      this.playTone(520, 740, 0.12, 'sine', 0.08, 0);
      this.playTone(680, 880, 0.15, 'sine', 0.07, 0.11);
    }
  }
}

export const soundFx = new RoboTownAudio();
