import type { TimeOfDay, Weather } from '../types';

export type Sfx =
  | 'poke' | 'tickle' | 'angry' | 'snore' | 'yawn' | 'hat' | 'dance' | 'jump'
  | 'sparkle' | 'pop' | 'quack' | 'boing' | 'switch' | 'achievement' | 'whoosh'
  | 'water' | 'plant' | 'harvest' | 'rare' | 'equip' | 'chirp' | 'sprite' | 'squeak' | 'levelup'
  | 'fertilise' | 'cast' | 'bite' | 'catch' | 'miss' | 'portal' | 'star' | 'place' | 'memory' | 'surprise'
  | 'coin' | 'hit' | 'combo' | 'win' | 'gameover';

interface ToneOpts {
  type?: OscillatorType;
  gain?: number;
  slideTo?: number;
  attack?: number;
}

const SCALE = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99];

/**
 * Tiny synthesized sound engine (Web Audio). No audio files are needed.
 * Everything degrades to a silent no-op when Web Audio is unavailable (tests, old browsers).
 */
export class SoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private ambienceGain: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private sfxOn = true;
  private musicOn = false;
  private weather: Weather = 'sunny';
  private time: TimeOfDay = 'day';
  private musicTimer: number | undefined;
  private nextNote = 0;
  private step = 0;
  private ambienceSrc: AudioBufferSourceNode | null = null;

  /** Must be called from a user gesture the first time. */
  ensure(): boolean {
    if (typeof window === 'undefined') return false;
    if (!this.ctx) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return false;
      try {
        this.ctx = new Ctor();
      } catch {
        return false;
      }
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.7;
      this.master.connect(this.ctx.destination);
      this.sfxBus = this.ctx.createGain();
      this.sfxBus.connect(this.master);
      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.value = 0.55;
      this.musicBus.connect(this.master);
      this.ambienceGain = this.ctx.createGain();
      this.ambienceGain.gain.value = 0;
      this.ambienceGain.connect(this.master);
      this.noiseBuf = this.makeNoise(2);
      this.applyState();
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    return true;
  }

  setSfx(on: boolean) {
    this.sfxOn = on;
    this.applyState();
  }
  setMusic(on: boolean) {
    this.musicOn = on;
    if (on) this.ensure();
    this.applyState();
  }
  setWeather(w: Weather) {
    this.weather = w;
    this.applyState();
  }
  setTime(t: TimeOfDay) {
    this.time = t;
  }

  private makeNoise(seconds: number) {
    const ctx = this.ctx!;
    const buf = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }

  private applyState() {
    if (!this.ctx || !this.sfxBus) return;
    const t = this.ctx.currentTime;
    this.sfxBus.gain.setTargetAtTime(this.sfxOn ? 1 : 0, t, 0.05);
    this.musicBus!.gain.setTargetAtTime(this.musicOn ? 0.55 : 0, t, 0.3);
    this.updateAmbience();
    if (this.musicOn && this.musicTimer === undefined) this.startMusic();
    if (!this.musicOn && this.musicTimer !== undefined) this.stopMusic();
  }

  private updateAmbience() {
    if (!this.ctx || !this.ambienceGain || !this.noiseBuf) return;
    const t = this.ctx.currentTime;
    const want = this.sfxOn && this.weather !== 'sunny';
    this.ambienceSrc?.stop();
    this.ambienceSrc = null;
    if (!want) {
      this.ambienceGain.gain.setTargetAtTime(0, t, 0.2);
      return;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    src.loop = true;
    const filter = this.ctx.createBiquadFilter();
    if (this.weather === 'rain') {
      filter.type = 'bandpass';
      filter.frequency.value = 3200;
      filter.Q.value = 0.5;
    } else {
      filter.type = 'lowpass';
      filter.frequency.value = 420;
    }
    src.connect(filter).connect(this.ambienceGain);
    src.start();
    this.ambienceSrc = src;
    this.ambienceGain.gain.setTargetAtTime(this.weather === 'rain' ? 0.05 : 0.035, t, 0.4);
  }

  private tone(freq: number, start: number, dur: number, o: ToneOpts = {}) {
    if (!this.ctx || !this.sfxBus) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = o.type ?? 'sine';
    osc.frequency.setValueAtTime(freq, start);
    if (o.slideTo) osc.frequency.exponentialRampToValueAtTime(o.slideTo, start + dur);
    const peak = o.gain ?? 0.2;
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(peak, start + (o.attack ?? 0.01));
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(g).connect(this.sfxBus);
    osc.start(start);
    osc.stop(start + dur + 0.05);
  }

  private noise(start: number, dur: number, gain: number, hp = 800) {
    if (!this.ctx || !this.sfxBus || !this.noiseBuf) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const f = this.ctx.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = hp;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gain, start);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    src.connect(f).connect(g).connect(this.sfxBus);
    src.start(start);
    src.stop(start + dur + 0.05);
  }

  play(name: Sfx) {
    if (!this.sfxOn || !this.ensure() || !this.ctx) return;
    const t = this.ctx.currentTime + 0.005;
    switch (name) {
      case 'poke':
        this.tone(520, t, 0.14, { slideTo: 900, gain: 0.22 });
        this.tone(900, t + 0.12, 0.22, { slideTo: 330, gain: 0.2 });
        break;
      case 'tickle':
        for (let i = 0; i < 9; i++) {
          this.tone(i % 2 ? 980 : 760, t + i * 0.1, 0.09, { type: 'triangle', gain: 0.16, slideTo: i % 2 ? 860 : 880 });
        }
        break;
      case 'angry':
        this.tone(120, t, 0.7, { type: 'sawtooth', slideTo: 85, gain: 0.09, attack: 0.05 });
        this.tone(126, t, 0.7, { type: 'square', slideTo: 90, gain: 0.04, attack: 0.05 });
        break;
      case 'snore':
        this.tone(150, t, 0.9, { slideTo: 95, gain: 0.12, attack: 0.25 });
        break;
      case 'yawn':
        this.tone(420, t, 0.9, { slideTo: 240, gain: 0.12, attack: 0.2 });
        break;
      case 'hat':
        this.noise(t, 0.1, 0.25, 1500);
        this.tone(300, t, 0.18, { slideTo: 1000, gain: 0.22 });
        break;
      case 'dance':
        [SCALE[0], SCALE[2], SCALE[3], SCALE[5], SCALE[3], SCALE[2]].forEach((f, i) =>
          this.tone(f * 2, t + i * 0.16, 0.14, { type: 'triangle', gain: 0.14 }),
        );
        break;
      case 'jump':
        this.tone(300, t, 0.2, { slideTo: 720, gain: 0.2 });
        this.tone(220, t + 0.45, 0.16, { slideTo: 110, gain: 0.2 });
        break;
      case 'sparkle':
        [1047, 1319, 1568, 2093].forEach((f, i) => this.tone(f, t + i * 0.06, 0.25, { gain: 0.1 }));
        break;
      case 'pop':
        this.noise(t, 0.08, 0.35, 2000);
        this.tone(600, t, 0.08, { slideTo: 200, gain: 0.15 });
        break;
      case 'quack':
        for (let i = 0; i < 2; i++) this.tone(400, t + i * 0.2, 0.14, { type: 'square', slideTo: 260, gain: 0.07 });
        break;
      case 'boing':
        this.tone(200, t, 0.35, { slideTo: 700, gain: 0.2 });
        this.tone(700, t + 0.3, 0.3, { slideTo: 220, gain: 0.15 });
        break;
      case 'switch':
        this.tone(660, t, 0.07, { type: 'triangle', gain: 0.12 });
        break;
      case 'whoosh':
        this.noise(t, 0.5, 0.12, 3000);
        break;
      case 'achievement':
        [523, 659, 784, 1047].forEach((f, i) => this.tone(f, t + i * 0.1, 0.3, { type: 'triangle', gain: 0.16 }));
        break;
      case 'water':
        [560, 740, 620, 880].forEach((f, i) => this.tone(f, t + i * 0.065, 0.11, { slideTo: f * 1.25, gain: 0.09 }));
        this.noise(t, 0.18, 0.06, 2600);
        break;
      case 'plant':
        this.tone(240, t, 0.1, { slideTo: 420, gain: 0.14 });
        this.tone(520, t + 0.06, 0.12, { type: 'triangle', gain: 0.1 });
        break;
      case 'harvest':
        [587, 784, 1047].forEach((f, i) => this.tone(f, t + i * 0.07, 0.22, { type: 'triangle', gain: 0.14 }));
        break;
      case 'rare':
        [784, 988, 1175, 1568, 1976].forEach((f, i) => this.tone(f, t + i * 0.06, 0.34, { gain: 0.11 }));
        break;
      case 'equip':
        this.tone(660, t, 0.09, { type: 'triangle', slideTo: 990, gain: 0.12 });
        break;
      case 'chirp':
        this.tone(1180, t, 0.07, { slideTo: 1580, gain: 0.1 });
        this.tone(1280, t + 0.1, 0.09, { slideTo: 1760, gain: 0.1 });
        break;
      case 'sprite':
        this.tone(440, t, 0.22, { type: 'sine', slideTo: 554, gain: 0.12, attack: 0.03 });
        this.tone(659, t + 0.1, 0.25, { type: 'sine', gain: 0.08, attack: 0.04 });
        break;
      case 'squeak':
        this.tone(680, t, 0.08, { type: 'triangle', slideTo: 1220, gain: 0.12 });
        this.tone(920, t + 0.09, 0.08, { type: 'triangle', slideTo: 620, gain: 0.09 });
        break;
      case 'levelup':
        [523, 659, 784, 988, 1047].forEach((f, i) => this.tone(f, t + i * 0.08, 0.32, { type: 'triangle', gain: 0.15 }));
        break;
      case 'fertilise':
        [440, 660, 880].forEach((f, i) => this.tone(f, t + i * 0.055, 0.14, { type: 'sine', gain: 0.11 }));
        break;
      case 'cast':
        this.noise(t, 0.16, 0.1, 2200);
        this.tone(720, t + 0.08, 0.14, { slideTo: 260, gain: 0.11 });
        break;
      case 'bite':
        this.tone(880, t, 0.09, { type: 'triangle', slideTo: 1180, gain: 0.15 });
        this.tone(1180, t + 0.09, 0.1, { type: 'triangle', slideTo: 960, gain: 0.12 });
        break;
      case 'catch':
        [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, t + i * 0.06, 0.24, { type: 'triangle', gain: 0.14 }));
        break;
      case 'miss':
        this.tone(360, t, 0.18, { slideTo: 180, gain: 0.12 });
        break;
      case 'portal':
        [392, 523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, t + i * 0.055, 0.38, { type: 'sine', gain: 0.09, attack: 0.04 }));
        this.noise(t, 0.45, 0.05, 1800);
        break;
      case 'star':
        [1047, 1319, 1760].forEach((f, i) => this.tone(f, t + i * 0.045, 0.22, { gain: 0.11 }));
        break;
      case 'place':
        this.tone(380, t, 0.08, { type: 'triangle', slideTo: 560, gain: 0.12 });
        break;
      case 'memory':
        [659, 784, 988].forEach((f, i) => this.tone(f, t + i * 0.08, 0.28, { type: 'sine', gain: 0.09 }));
        break;
      case 'surprise':
        [587, 880, 1175, 1568].forEach((f, i) => this.tone(f, t + i * 0.06, 0.24, { type: 'triangle', gain: 0.12 }));
        break;
      case 'coin':
        this.tone(880, t, 0.07, { type: 'triangle', gain: 0.12 });
        this.tone(1320, t + 0.06, 0.12, { type: 'triangle', gain: 0.12 });
        break;
      case 'hit':
        this.tone(220, t, 0.12, { type: 'sawtooth', slideTo: 95, gain: 0.09 });
        break;
      case 'combo':
        [659, 880, 1175].forEach((f, i) => this.tone(f, t + i * 0.04, 0.14, { type: 'triangle', gain: 0.11 }));
        break;
      case 'win':
        [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, t + i * 0.075, 0.28, { type: 'triangle', gain: 0.14 }));
        break;
      case 'gameover':
        [440, 392, 330, 262].forEach((f, i) => this.tone(f, t + i * 0.11, 0.2, { type: 'sine', gain: 0.11 }));
        break;
    }
  }

  // ---- procedural lullaby (music-box style) ----
  private startMusic() {
    if (!this.ctx) return;
    this.nextNote = this.ctx.currentTime + 0.1;
    this.musicTimer = window.setInterval(() => this.scheduleMusic(), 160);
  }
  private stopMusic() {
    window.clearInterval(this.musicTimer);
    this.musicTimer = undefined;
  }
  private scheduleMusic() {
    if (!this.ctx || !this.musicBus) return;
    const beat = this.time === 'night' ? 0.62 : this.time === 'sunset' ? 0.5 : 0.4;
    while (this.nextNote < this.ctx.currentTime + 0.4) {
      const drift = Math.random() < 0.6 ? 1 : -1;
      this.step = Math.max(0, Math.min(SCALE.length - 1, this.step + drift * (Math.random() < 0.3 ? 2 : 1)));
      if (Math.random() < 0.82) this.bell(SCALE[this.step], this.nextNote);
      if (Math.round(this.nextNote / beat) % 8 === 0) this.bell(SCALE[0] / 2, this.nextNote, 0.05, 2.2);
      this.nextNote += beat;
    }
  }
  private bell(freq: number, start: number, gain = 0.07, dur = 1.3) {
    if (!this.ctx || !this.musicBus) return;
    [1, 2.01].forEach((m, i) => {
      const osc = this.ctx!.createOscillator();
      const g = this.ctx!.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq * m;
      g.gain.setValueAtTime(0.0001, start);
      g.gain.exponentialRampToValueAtTime(gain / (i + 1), start + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
      osc.connect(g).connect(this.musicBus!);
      osc.start(start);
      osc.stop(start + dur + 0.05);
    });
  }
}

export const sound = new SoundEngine();
