export interface FocusTrack {
  id: 'six-eyes' | 'hollow-purple' | 'unlimited-void';
  title: string;
  mood: string;
  bpm: number;
  baseChordFreqs: number[][];
  accentFreq: number;
}

export const FOCUS_TRACKS: FocusTrack[] = [
  {
    id: 'six-eyes',
    title: 'Six Eyes Nocturne',
    mood: 'Crystalline piano · Deep focus',
    bpm: 74,
    // C#m9 -> A maj7 -> E maj7 -> B6
    baseChordFreqs: [
      [138.59, 164.81, 207.65, 246.94, 311.13],
      [110.0, 138.59, 164.81, 207.65, 277.18],
      [82.41, 123.47, 164.81, 207.65, 246.94],
      [123.47, 155.56, 185.0, 207.65, 246.94],
    ],
    accentFreq: 659.25,
  },
  {
    id: 'hollow-purple',
    title: 'Hollow Purple Lo-Fi',
    mood: 'Warm violet Rhodes · Chill beat',
    bpm: 82,
    // Dm9 -> Gm9 -> C13 -> A7alt
    baseChordFreqs: [
      [146.83, 174.61, 220.0, 261.63, 329.63],
      [98.0, 116.54, 146.83, 174.61, 220.0],
      [130.81, 164.81, 233.08, 293.66, 329.63],
      [110.0, 138.59, 196.0, 261.63, 311.13],
    ],
    accentFreq: 587.33,
  },
  {
    id: 'unlimited-void',
    title: 'Unlimited Void Drift',
    mood: 'Ambient cosmic drone · Calm exam prep',
    bpm: 56,
    // F#m11 -> Dmaj9 -> Esus4 -> C#m7
    baseChordFreqs: [
      [92.5, 138.59, 185.0, 220.0, 246.94],
      [73.42, 110.0, 146.83, 185.0, 220.0],
      [82.41, 123.47, 164.81, 220.0, 246.94],
      [138.59, 164.81, 207.65, 246.94, 329.63],
    ],
    accentFreq: 739.99,
  },
];

class AmbientMusicEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private intervalId: number | null = null;
  private step = 0;
  private volume = 0.35;
  private track: FocusTrack = FOCUS_TRACKS[0];
  private isPlaying = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setVolume(v: number) {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.08);
    }
  }

  public setTrack(trackId: FocusTrack['id']) {
    const next = FOCUS_TRACKS.find((t) => t.id === trackId);
    if (!next) return;
    this.track = next;
    if (this.isPlaying) {
      this.stopLoop();
      this.step = 0;
      this.startLoop();
    }
  }

  public start() {
    const ctx = this.ensureContext();
    if (!ctx) return false;
    this.isPlaying = true;
    this.stopLoop();
    this.playTick();
    this.startLoop();
    return true;
  }

  public pause() {
    this.isPlaying = false;
    this.stopLoop();
  }

  public playChime(type: 'correct' | 'complete' = 'correct') {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const notes = type === 'complete' ? [523.25, 659.25, 783.99, 1046.5] : [587.33, 880];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, now + i * 0.07);
      gain.gain.exponentialRampToValueAtTime(0.11, now + i * 0.07 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.07 + 0.45);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(now + i * 0.07);
      osc.stop(now + i * 0.07 + 0.5);
    });
  }

  private startLoop() {
    const eighthMs = (60 / this.track.bpm / 2) * 1000;
    this.intervalId = window.setInterval(() => {
      if (!this.isPlaying) return;
      this.playTick();
    }, eighthMs);
  }

  private stopLoop() {
    if (this.intervalId !== null) {
      window.clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  private playTick() {
    const ctx = this.ctx;
    const master = this.masterGain;
    if (!ctx || !master) return;

    const now = ctx.currentTime;
    const barStep = this.step % 8;
    const chordIdx = Math.floor(this.step / 8) % this.track.baseChordFreqs.length;
    const chord = this.track.baseChordFreqs[chordIdx];

    // Warm ambient pad on downbeat of each bar
    if (barStep === 0) {
      const dur = (60 / this.track.bpm) * 4.4;
      chord.slice(0, 3).forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc.type = this.track.id === 'unlimited-void' ? 'sine' : 'triangle';
        osc.frequency.value = freq;
        filter.type = 'lowpass';
        filter.frequency.value = this.track.id === 'hollow-purple' ? 460 : 680;
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(idx === 0 ? 0.14 : 0.065, now + 0.45);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(master);
        osc.start(now);
        osc.stop(now + dur + 0.1);
      });
    }

    // Crystalline arpeggio note
    if (this.track.id !== 'unlimited-void' || barStep % 2 === 0) {
      const noteFreq = chord[(barStep + chordIdx) % chord.length] * (barStep >= 4 ? 2 : 1);
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = this.track.id === 'hollow-purple' ? 'triangle' : 'sine';
      osc.frequency.value = noteFreq;
      filter.type = 'lowpass';
      filter.frequency.value = this.track.id === 'six-eyes' ? 1900 : 1200;
      const peak = this.track.id === 'unlimited-void' ? 0.045 : 0.06;
      const tail = this.track.id === 'unlimited-void' ? 1.8 : 0.85;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + tail);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(master);
      osc.start(now);
      osc.stop(now + tail + 0.05);
    }

    // Soft sub-kick for rhythm tracks
    if (this.track.id !== 'unlimited-void' && (barStep === 0 || (this.track.id === 'hollow-purple' && barStep === 5))) {
      const kick = ctx.createOscillator();
      const kGain = ctx.createGain();
      kick.type = 'sine';
      kick.frequency.setValueAtTime(118, now);
      kick.frequency.exponentialRampToValueAtTime(42, now + 0.14);
      kGain.gain.setValueAtTime(0.16, now);
      kGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
      kick.connect(kGain);
      kGain.connect(master);
      kick.start(now);
      kick.stop(now + 0.22);
    }

    // Soft hi-hat tick for lo-fi pocket
    if (this.track.id === 'hollow-purple' && barStep % 2 === 1) {
      const bufferSize = ctx.sampleRate * 0.035;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 5400;
      const nGain = ctx.createGain();
      nGain.gain.value = 0.028;
      noise.connect(hp);
      hp.connect(nGain);
      nGain.connect(master);
      noise.start(now);
    }

    // Ethereal bell shimmer
    if (barStep === 4 && this.step % 16 === 4) {
      const bell = ctx.createOscillator();
      const bGain = ctx.createGain();
      bell.type = 'sine';
      bell.frequency.value = this.track.accentFreq;
      bGain.gain.setValueAtTime(0.0001, now);
      bGain.gain.linearRampToValueAtTime(0.032, now + 0.015);
      bGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);
      bell.connect(bGain);
      bGain.connect(master);
      bell.start(now);
      bell.stop(now + 1.7);
    }

    this.step++;
  }
}

export const musicEngine = new AmbientMusicEngine();
