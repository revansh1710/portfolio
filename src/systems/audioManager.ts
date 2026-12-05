export type SurfaceType = 'wood' | 'stone' | 'tile' | 'marble';

class AudioManager {
  private ctx: AudioContext | null = null;
  private muted: boolean = true; // Mute by default for accessibility
  private ambientStarted: boolean = false;
  private ambientGain: GainNode | null = null;
  private lastStepTime: number = 0;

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

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.ambientGain && this.ctx) {
      this.ambientGain.gain.setTargetAtTime(muted ? 0 : 0.015, this.ctx.currentTime, 0.08);
    }
    if (!muted && !this.ambientStarted) {
      this.startAmbient();
    }
  }

  public startAmbient(): void {
    if (this.muted || this.ambientStarted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 110;
      gain.gain.value = 0.015;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      this.ambientGain = gain;
      this.ambientStarted = true;
    } catch {
      // Ignore WebAudio restrictions
    }
  }

  public playTone(
    freq: number,
    duration = 0.08,
    type: OscillatorType = 'sine',
    volume = 0.04
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(volume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch {
      // Ignore
    }
  }

  public playBeep(positive = true): void {
    this.playTone(positive ? 660 : 240, 0.09, 'sine', 0.045);
  }

  public playDoorUnlock(): void {
    this.playTone(420, 0.07, 'triangle', 0.045);
    setTimeout(() => this.playTone(640, 0.1, 'triangle', 0.045), 70);
  }

  public playLaptopBoot(): void {
    this.playTone(440, 0.08, 'sine', 0.04);
    setTimeout(() => this.playTone(554.37, 0.08, 'sine', 0.04), 90);
    setTimeout(() => this.playTone(659.25, 0.14, 'sine', 0.045), 180);
  }

  public playMetroChime(): void {
    this.playTone(523.25, 0.14, 'sine', 0.05);
    setTimeout(() => this.playTone(659.25, 0.18, 'sine', 0.05), 140);
  }

  public playElevatorDing(): void {
    this.playTone(784, 0.22, 'sine', 0.05);
  }

  public playStep(surface: SurfaceType = 'wood'): void {
    const now = performance.now();
    if (now - this.lastStepTime < 310) return;
    this.lastStepTime = now;

    const baseFreq =
      surface === 'stone' ? 140 : surface === 'tile' ? 190 : surface === 'marble' ? 220 : 160;
    this.playTone(baseFreq + Math.random() * 25, 0.045, 'triangle', 0.018);
  }
}

export const audioManager = new AudioManager();
