/**
 * Romantic Instrumental Wedding Audio Controller
 *
 * To use a custom local music file, place it at:
 *   public/audio/wedding-theme.mp3
 * If no local file is present, a warm felt-piano & ambient string progression
 * is synthesized cleanly via the Web Audio API on user interaction.
 */

export const LOCAL_AUDIO_PATH = '/audio/wedding-theme.mp3';

export class WeddingMusicController {
  private audioEl: HTMLAudioElement | null = null;
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private schedulerId: number | null = null;
  private playing = false;
  private mode: 'unknown' | 'file' | 'synth' = 'unknown';
  private customUrl: string | null = null;
  private step = 0;

  constructor(initialCustomUrl?: string) {
    if (initialCustomUrl && initialCustomUrl.trim()) {
      this.customUrl = initialCustomUrl.trim();
      this.mode = 'file';
    } else {
      // Pre-probe optional local audio file in background so first Play tap is instant
      void this.checkLocalAudioAvailable().then((hasLocal) => {
        if (this.mode === 'unknown') {
          this.mode = hasLocal ? 'file' : 'synth';
        }
      });
    }
  }

  public setCustomUrl(url?: string): void {
    const clean = url?.trim() || null;
    if (clean === this.customUrl) return;
    this.customUrl = clean;
    if (this.audioEl) {
      this.audioEl.pause();
      this.audioEl.src = '';
      this.audioEl = null;
    }
    this.mode = clean ? 'file' : 'synth';
    if (this.playing) {
      this.pause();
      void this.play();
    }
  }

  public async toggle(): Promise<boolean> {
    if (this.playing) {
      this.pause();
      return false;
    }
    await this.play();
    return this.playing;
  }

  public async play(): Promise<boolean> {
    if (this.playing) return true;

    if (this.mode === 'file') {
      await this.playLocalFile();
    } else {
      await this.playAmbientSynth();
    }
    return this.playing;
  }

  public pause(): void {
    this.playing = false;

    if (this.audioEl) {
      this.audioEl.pause();
    }

    if (this.schedulerId !== null) {
      window.clearInterval(this.schedulerId);
      this.schedulerId = null;
    }

    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
    }
  }

  public destroy(): void {
    this.pause();
    if (this.audioEl) {
      this.audioEl.src = '';
      this.audioEl = null;
    }
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }

  private async checkLocalAudioAvailable(): Promise<boolean> {
    try {
      const res = await fetch(LOCAL_AUDIO_PATH, { method: 'HEAD' });
      const contentType = res.headers.get('content-type') || '';
      return res.ok && contentType.startsWith('audio/');
    } catch {
      return false;
    }
  }

  private async playLocalFile(): Promise<void> {
    try {
      if (!this.audioEl) {
        this.audioEl = new Audio(this.customUrl || LOCAL_AUDIO_PATH);
        this.audioEl.loop = true;
        this.audioEl.volume = 0.55;
      }
      await this.audioEl.play();
      this.playing = true;
    } catch {
      // Fall back gracefully to ambient synth if local audio cannot decode
      this.mode = 'synth';
      await this.playAmbientSynth();
    }
  }

  private async playAmbientSynth(): Promise<void> {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }

    const ctx = this.ctx;
    if (!this.masterGain) {
      this.masterGain = ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);

      // Warm room stereo delay for luxury ambient space
      const delay = ctx.createDelay(1.0);
      delay.delayTime.value = 0.38;
      const feedback = ctx.createGain();
      feedback.gain.value = 0.34;
      const delayFilter = ctx.createBiquadFilter();
      delayFilter.type = 'lowpass';
      delayFilter.frequency.value = 1400;

      delay.connect(delayFilter);
      delayFilter.connect(feedback);
      feedback.connect(delay);
      delayFilter.connect(ctx.destination);

      this.masterGain.connect(ctx.destination);
      this.masterGain.connect(delay);
    }

    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(0.0001, now);
    this.masterGain.gain.exponentialRampToValueAtTime(0.26, now + 0.9);

    this.playing = true;

    // Gentle romantic progression in F major: Fmaj7 -> C/E -> Dm9 -> Bbmaj7
    const progression: Array<{ bass: number; arp: number[] }> = [
      { bass: 174.61, arp: [261.63, 329.63, 349.23, 440.0, 523.25, 440.0] }, // Fmaj7
      { bass: 164.81, arp: [261.63, 329.63, 392.0, 493.88, 523.25, 392.0] }, // Cmaj7/E
      { bass: 146.83, arp: [220.0, 293.66, 329.63, 440.0, 523.25, 349.23] }, // Dm9
      { bass: 116.54, arp: [233.08, 293.66, 349.23, 440.0, 523.25, 349.23] }, // Bbmaj7
    ];

    const triggerNote = (freq: number, duration: number, peak: number, isWarmPad = false) => {
      if (!this.ctx || !this.masterGain || !this.playing) return;
      const t = this.ctx.currentTime;

      const osc = this.ctx.createOscillator();
      const subOsc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const env = this.ctx.createGain();

      osc.type = isWarmPad ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, t);

      subOsc.type = 'sine';
      subOsc.frequency.setValueAtTime(freq * 2, t);

      const subGain = this.ctx.createGain();
      subGain.gain.value = isWarmPad ? 0.08 : 0.14;

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(isWarmPad ? 780 : 1650, t);
      filter.frequency.exponentialRampToValueAtTime(420, t + duration);

      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(peak, t + (isWarmPad ? 0.45 : 0.035));
      env.gain.exponentialRampToValueAtTime(0.0001, t + duration);

      osc.connect(filter);
      subOsc.connect(subGain);
      subGain.connect(filter);
      filter.connect(env);
      env.connect(this.masterGain);

      osc.start(t);
      subOsc.start(t);
      osc.stop(t + duration + 0.05);
      subOsc.stop(t + duration + 0.05);
    };

    const tick = () => {
      if (!this.playing) return;
      const barIndex = Math.floor(this.step / 6) % progression.length;
      const noteInBar = this.step % 6;
      const chord = progression[barIndex];

      if (noteInBar === 0) {
        triggerNote(chord.bass, 3.6, 0.24, true);
        triggerNote(chord.arp[1], 3.2, 0.1, true);
      }

      const melodyFreq = chord.arp[noteInBar];
      triggerNote(melodyFreq, 1.85, 0.19, false);

      this.step += 1;
    };

    tick();
    this.schedulerId = window.setInterval(tick, 620);
  }
}
