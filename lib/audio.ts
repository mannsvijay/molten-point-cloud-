import { runtime } from "@/store/useStore";

/**
 * A tiny generative techno loop synthesised with WebAudio — no audio files.
 * Kick, off-beat hats, a detuned saw drone through a slowly breathing filter
 * and a sub pulse. Kick timings are exposed to the 3D scene so the orb and
 * particles hit exactly on the beat.
 */

const BPM = 122;
const BEAT = 60 / BPM;
const LOOKAHEAD = 0.12;

class FluxAudio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private data: Uint8Array<ArrayBuffer> | null = null;
  private noise: AudioBuffer | null = null;
  private filter: BiquadFilterNode | null = null;
  private nextBeat = 0;
  private beatIndex = 0;
  private kicks: number[] = [];
  private timer: number | null = null;
  private raf: number | null = null;
  private drones: OscillatorNode[] = [];
  playing = false;

  async start() {
    if (this.playing) return;
    if (!this.ctx) this.build();
    const ctx = this.ctx!;
    await ctx.resume();
    this.playing = true;
    const now = ctx.currentTime;
    this.master!.gain.cancelScheduledValues(now);
    this.master!.gain.setValueAtTime(this.master!.gain.value, now);
    this.master!.gain.linearRampToValueAtTime(0.55, now + 1.6);
    this.nextBeat = now + 0.1;
    this.timer = window.setInterval(() => this.schedule(), 25);
    this.loop();
  }

  stop() {
    if (!this.playing || !this.ctx) return;
    this.playing = false;
    const now = this.ctx.currentTime;
    this.master!.gain.cancelScheduledValues(now);
    this.master!.gain.setValueAtTime(this.master!.gain.value, now);
    this.master!.gain.linearRampToValueAtTime(0, now + 0.6);
    if (this.timer) window.clearInterval(this.timer);
    this.timer = null;
    window.setTimeout(() => {
      if (!this.playing) this.ctx?.suspend();
    }, 700);
  }

  private build() {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    this.ctx = ctx;

    const master = ctx.createGain();
    master.gain.value = 0;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 4;
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 512;
    analyser.smoothingTimeConstant = 0.82;
    master.connect(comp).connect(analyser).connect(ctx.destination);
    this.master = master;
    this.analyser = analyser;
    this.data = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));

    // White noise buffer for hats
    const len = ctx.sampleRate;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
    this.noise = buf;

    // Drone: detuned saws → breathing low-pass
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 520;
    filter.Q.value = 6;
    const droneGain = ctx.createGain();
    droneGain.gain.value = 0.06;
    filter.connect(droneGain).connect(master);
    this.filter = filter;

    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.05;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 340;
    lfo.connect(lfoGain).connect(filter.frequency);
    lfo.start();

    [55, 55.4, 82.41, 110.2].forEach((f, i) => {
      const o = ctx.createOscillator();
      o.type = i === 3 ? "triangle" : "sawtooth";
      o.frequency.value = f;
      o.connect(filter);
      o.start();
      this.drones.push(o);
    });
  }

  private schedule() {
    const ctx = this.ctx;
    if (!ctx) return;
    while (this.nextBeat < ctx.currentTime + LOOKAHEAD) {
      const t = this.nextBeat;
      const step = this.beatIndex % 16;
      if (step % 4 === 0) this.kick(t);
      if (step % 4 === 2) this.hat(t, 0.11, 0.05);
      if (step % 2 === 1) this.hat(t, 0.035, 0.02);
      if (step === 14 && this.beatIndex % 64 === 62) this.hat(t, 0.2, 0.25);
      if (step % 4 === 3 || step === 6) this.sub(t, step === 6 ? 41.2 : 55);
      this.nextBeat += BEAT / 4;
      this.beatIndex++;
    }
    // Filter opens a little with scroll energy.
    if (this.filter) {
      const target = 420 + Math.min(1, Math.abs(runtime.scrollVelocity) * 0.04 + runtime.stage * 0.08) * 900;
      this.filter.frequency.setTargetAtTime(target, ctx.currentTime, 0.4);
    }
  }

  private kick(t: number) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(150, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.13);
    g.gain.setValueAtTime(1, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
    o.connect(g).connect(this.master!);
    o.start(t);
    o.stop(t + 0.45);
    this.kicks.push(t);
    if (this.kicks.length > 8) this.kicks.shift();
  }

  private hat(t: number, level: number, decay: number) {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 7200;
    const g = ctx.createGain();
    g.gain.setValueAtTime(level, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + decay);
    src.connect(hp).connect(g).connect(this.master!);
    src.start(t, Math.random() * 0.5);
    src.stop(t + decay + 0.02);
  }

  private sub(t: number, freq: number) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "sine";
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.28, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.22);
    o.connect(g).connect(this.master!);
    o.start(t);
    o.stop(t + 0.25);
  }

  private loop = () => {
    const ctx = this.ctx;
    if (ctx && this.analyser && this.data) {
      this.analyser.getByteFrequencyData(this.data);
      let sum = 0;
      for (let i = 0; i < 48; i++) sum += this.data[i];
      const level = sum / (48 * 255);
      runtime.audioLevel = this.playing ? level : runtime.audioLevel * 0.9;

      const now = ctx.currentTime;
      let last = -Infinity;
      for (const k of this.kicks) if (k <= now) last = Math.max(last, k);
      const kick = this.playing && last > -Infinity ? Math.exp(-(now - last) * 7) : 0;
      runtime.audioKick = kick;
    }
    if (this.playing || runtime.audioLevel > 0.002) {
      this.raf = requestAnimationFrame(this.loop);
    } else {
      runtime.audioLevel = 0;
      runtime.audioKick = 0;
      this.raf = null;
    }
  };
}

let instance: FluxAudio | null = null;
export function getAudio() {
  if (!instance) instance = new FluxAudio();
  return instance;
}
