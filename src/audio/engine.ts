import { store } from '../app/store';

type SfxName =
  | 'ui'
  | 'open'
  | 'close'
  | 'pick'
  | 'snap'
  | 'delete'
  | 'run'
  | 'step'
  | 'turn'
  | 'bump'
  | 'dew'
  | 'worm'
  | 'win'
  | 'star'
  | 'stamp'
  | 'page'
  | 'hint'
  | 'unlock'
  | 'land';

const PENTA = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];
const CHORDS: number[][] = [
  [261.63, 329.63, 392.0],
  [220.0, 261.63, 329.63],
  [174.61, 220.0, 261.63],
  [196.0, 246.94, 293.66],
];

class AudioEngine {
  private ctx: AudioContext | null = null;
  private sfxBus: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private ambienceBus: GainNode | null = null;
  private musicTimer: number | null = null;
  private nextNote = 0;
  private stepIndex = 0;
  private runLayer = false;
  private started = false;
  private ambienceTimer: number | null = null;

  get enabled(): boolean {
    return store.get().settings.sfx;
  }

  unlock(): void {
    const ctx = this.ensure();
    if (ctx && ctx.state === 'suspended') void ctx.resume();
    if (!this.started) {
      this.started = true;
      this.scheduleAmbience();
      if (store.get().settings.music) this.startMusic();
    }
  }

  private ensure(): AudioContext | null {
    if (this.ctx) return this.ctx;
    if (typeof window === 'undefined') return null;
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    const ctx = new Ctor();
    this.ctx = ctx;

    const master = ctx.createGain();
    master.gain.value = 0.85;
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -10;
    limiter.knee.value = 12;
    limiter.ratio.value = 8;
    limiter.attack.value = 0.003;
    limiter.release.value = 0.25;
    master.connect(limiter).connect(ctx.destination);

    const reverb = ctx.createConvolver();
    reverb.buffer = this.impulse(1.4, 2.4);
    const reverbGain = ctx.createGain();
    reverbGain.gain.value = 0.18;
    reverb.connect(reverbGain).connect(master);

    this.sfxBus = ctx.createGain();
    this.sfxBus.gain.value = 0.42;
    this.sfxBus.connect(master);
    this.sfxBus.connect(reverb);

    this.musicBus = ctx.createGain();
    this.musicBus.gain.value = 0.16;
    this.musicBus.connect(master);

    this.ambienceBus = ctx.createGain();
    this.ambienceBus.gain.value = 0.08;
    this.ambienceBus.connect(master);

    return ctx;
  }

  private impulse(seconds: number, decay: number): AudioBuffer {
    const ctx = this.ctx!;
    const rate = ctx.sampleRate;
    const length = Math.floor(rate * seconds);
    const buffer = ctx.createBuffer(2, length, rate);
    for (let channel = 0; channel < 2; channel++) {
      const data = buffer.getChannelData(channel);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
      }
    }
    return buffer;
  }

  private tone(opts: {
    freq: number;
    when?: number;
    dur?: number;
    type?: OscillatorType;
    gain?: number;
    attack?: number;
    release?: number;
    slideTo?: number;
    filter?: number;
    bus?: GainNode | null;
  }): void {
    const ctx = this.ctx;
    const bus = opts.bus ?? this.sfxBus;
    if (!ctx || !bus) return;
    const when = opts.when ?? ctx.currentTime;
    const dur = opts.dur ?? 0.14;
    const gain = opts.gain ?? 0.2;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = opts.type ?? 'sine';
    osc.frequency.setValueAtTime(opts.freq, when);
    if (opts.slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.slideTo), when + dur);
    const attack = opts.attack ?? 0.006;
    const release = opts.release ?? dur;
    env.gain.setValueAtTime(0.0001, when);
    env.gain.exponentialRampToValueAtTime(gain, when + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, when + Math.max(attack + 0.01, release));
    let node: AudioNode = osc;
    if (opts.filter) {
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = opts.filter;
      filter.Q.value = 0.7;
      node.connect(filter);
      node = filter;
    }
    node.connect(env).connect(bus);
    osc.start(when);
    osc.stop(when + dur + 0.05);
  }

  private noise(opts: {
    when?: number;
    dur?: number;
    gain?: number;
    freq?: number;
    q?: number;
    type?: BiquadFilterType;
    bus?: GainNode | null;
  }): void {
    const ctx = this.ctx;
    const bus = opts.bus ?? this.sfxBus;
    if (!ctx || !bus) return;
    const when = opts.when ?? ctx.currentTime;
    const dur = opts.dur ?? 0.08;
    const gain = opts.gain ?? 0.12;
    const length = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = opts.type ?? 'bandpass';
    filter.frequency.value = opts.freq ?? 1200;
    filter.Q.value = opts.q ?? 1.1;
    const env = ctx.createGain();
    env.gain.setValueAtTime(gain, when);
    env.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    src.connect(filter).connect(env).connect(bus);
    src.start(when);
    src.stop(when + dur + 0.02);
  }

  private pluck(freq: number, when: number, gain = 0.16, bus?: GainNode | null): void {
    this.tone({ freq, when, dur: 0.5, type: 'triangle', gain, attack: 0.004, release: 0.34, filter: 2600, bus });
    this.tone({ freq: freq * 2, when, dur: 0.2, type: 'sine', gain: gain * 0.4, attack: 0.002, release: 0.16, bus });
  }

  private marimba(freq: number, when: number, gain = 0.14, bus?: GainNode | null): void {
    this.tone({ freq, when, dur: 0.34, type: 'sine', gain, attack: 0.003, release: 0.26, bus });
    this.tone({ freq: freq * 4, when, dur: 0.1, type: 'sine', gain: gain * 0.22, attack: 0.002, release: 0.08, bus });
  }

  play(name: SfxName): void {
    if (!this.enabled) return;
    const ctx = this.ensure();
    if (!ctx) return;
    if (ctx.state === 'suspended') void ctx.resume();
    const t = ctx.currentTime + 0.005;
    switch (name) {
      case 'ui':
        this.tone({ freq: 520, when: t, dur: 0.06, gain: 0.12, type: 'sine' });
        break;
      case 'open':
        this.tone({ freq: 392, when: t, dur: 0.12, gain: 0.14, slideTo: 587 });
        break;
      case 'close':
        this.tone({ freq: 587, when: t, dur: 0.12, gain: 0.12, slideTo: 392 });
        break;
      case 'pick':
        this.noise({ when: t, dur: 0.05, gain: 0.1, freq: 1900, q: 2 });
        this.tone({ freq: 760, when: t, dur: 0.05, gain: 0.08, type: 'triangle' });
        break;
      case 'snap':
        this.pluck(659.25, t, 0.16);
        this.noise({ when: t, dur: 0.04, gain: 0.08, freq: 2400, q: 2 });
        break;
      case 'delete':
        this.noise({ when: t, dur: 0.12, gain: 0.1, freq: 900, q: 0.8 });
        this.tone({ freq: 300, when: t, dur: 0.12, gain: 0.08, slideTo: 180, type: 'triangle' });
        break;
      case 'run':
        [392, 523.25, 659.25].forEach((f, i) => this.marimba(f, t + i * 0.07, 0.1));
        break;
      case 'step':
        this.marimba(329.63, t, 0.06);
        break;
      case 'turn':
        this.noise({ when: t, dur: 0.07, gain: 0.09, freq: 700, q: 1.4 });
        this.tone({ freq: 440, when: t, dur: 0.07, gain: 0.07, type: 'triangle' });
        break;
      case 'bump':
        this.tone({ freq: 140, when: t, dur: 0.18, gain: 0.2, type: 'sine', slideTo: 70 });
        this.noise({ when: t, dur: 0.08, gain: 0.12, freq: 400, q: 0.6 });
        this.tone({ freq: 520, when: t + 0.12, dur: 0.16, gain: 0.08, slideTo: 300 });
        break;
      case 'dew':
        this.marimba(1046.5, t, 0.12);
        this.marimba(1568, t + 0.07, 0.07);
        break;
      case 'worm':
        this.noise({ when: t, dur: 0.1, gain: 0.1, freq: 500, q: 3 });
        this.tone({ freq: 440, when: t + 0.04, dur: 0.1, gain: 0.1, slideTo: 880 });
        break;
      case 'win': {
        const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
        notes.forEach((f, i) => this.pluck(f, t + i * 0.11, 0.16));
        this.pluck(392, t, 0.1);
        break;
      }
      case 'star':
        this.tone({ freq: 1200, when: t, dur: 0.1, gain: 0.1, type: 'sine', slideTo: 1800 });
        break;
      case 'stamp':
        this.tone({ freq: 110, when: t, dur: 0.2, gain: 0.18, type: 'sine', slideTo: 60 });
        this.noise({ when: t, dur: 0.1, gain: 0.1, freq: 600, q: 0.7 });
        break;
      case 'page':
        this.noise({ when: t, dur: 0.22, gain: 0.07, freq: 1400, q: 0.5 });
        break;
      case 'hint':
        this.marimba(659.25, t, 0.1);
        this.marimba(880, t + 0.1, 0.08);
        break;
      case 'unlock':
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.marimba(f, t + i * 0.08, 0.09));
        break;
      case 'land':
        this.tone({ freq: 120, when: t, dur: 0.16, gain: 0.16, type: 'sine', slideTo: 70 });
        this.tone({ freq: 1500, when: t + 0.05, dur: 0.1, gain: 0.05, slideTo: 2200 });
        break;
      default:
        break;
    }
  }

  setMusicEnabled(enabled: boolean): void {
    if (enabled) this.startMusic();
    else this.stopMusic();
  }

  setRunLayer(active: boolean): void {
    this.runLayer = active;
  }

  startMusic(): void {
    const ctx = this.ensure();
    if (!ctx || this.musicTimer !== null) return;
    if (ctx.state === 'suspended') void ctx.resume();
    this.nextNote = ctx.currentTime + 0.12;
    this.stepIndex = 0;
    this.musicTimer = window.setInterval(() => this.scheduleMusic(), 110);
  }

  stopMusic(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private scheduleMusic(): void {
    const ctx = this.ctx;
    if (!ctx || !this.musicBus) return;
    if (!store.get().settings.music) return;
    const eighth = 60 / 92 / 2;
    while (this.nextNote < ctx.currentTime + 0.35) {
      const step = this.stepIndex % 32;
      const bar = Math.floor(step / 8) % 4;
      const chord = CHORDS[bar];
      const beat = step % 8;
      if (beat === 0) {
        this.pluck(chord[0] / 2, this.nextNote, 0.16, this.musicBus);
        this.tone({ freq: chord[0] / 4, when: this.nextNote, dur: 0.4, gain: 0.08, type: 'sine', bus: this.musicBus });
      }
      if (beat === 4) this.pluck(chord[2] / 2, this.nextNote, 0.1, this.musicBus);
      const arp = chord[beat % 3] * (this.runLayer ? 2 : 1);
      if (beat % 2 === 0) this.pluck(arp, this.nextNote, this.runLayer ? 0.1 : 0.06, this.musicBus);
      if (this.runLayer) {
        this.noise({ when: this.nextNote, dur: 0.035, gain: beat % 2 === 0 ? 0.035 : 0.02, freq: 5200, q: 1.4, bus: this.musicBus });
        if (beat === 3 || beat === 7) this.marimba(PENTA[(step + 2) % PENTA.length] * 2, this.nextNote, 0.035, this.musicBus);
      }
      this.nextNote += eighth;
      this.stepIndex++;
    }
  }

  private scheduleAmbience(): void {
    if (this.ambienceTimer !== null) return;
    const chirp = () => {
      if (!this.ambienceBus || !store.get().settings.sfx) return;
      const ctx = this.ctx;
      if (!ctx) return;
      const base = 1900 + Math.random() * 900;
      const when = ctx.currentTime + 0.05;
      this.tone({ freq: base, when, dur: 0.07, gain: 0.035, type: 'sine', slideTo: base * 1.4, bus: this.ambienceBus });
      this.tone({ freq: base * 1.4, when: when + 0.09, dur: 0.06, gain: 0.028, type: 'sine', slideTo: base * 0.9, bus: this.ambienceBus });
      this.ambienceTimer = window.setTimeout(chirp, 5000 + Math.random() * 9000);
    };
    this.ambienceTimer = window.setTimeout(chirp, 2500);
  }

  speak(text: string): void {
    if (!store.get().settings.voice) return;
    if (typeof speechSynthesis === 'undefined') return;
    try {
      speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'pt-BR';
      utter.rate = 0.94;
      utter.pitch = 1.05;
      speechSynthesis.speak(utter);
    } catch {
      /* sem voz disponível */
    }
  }

  stopVoice(): void {
    if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
  }
}

export const audio = new AudioEngine();
