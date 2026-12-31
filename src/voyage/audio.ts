/** Everything you hear is synthesised here: surf, a slow chord per station, and small bells. */
const CHORDS = [
  [55, 82.4, 110, 164.8],
  [61.7, 92.5, 123.5, 185],
  [46.2, 69.3, 92.5, 174.6],
  [58.3, 87.3, 116.5, 174.6],
  [65.4, 98, 130.8, 196],
  [51.9, 77.8, 103.8, 155.6],
  [49, 73.4, 110, 146.8],
  [65.4, 98, 164.8, 246.9],
];

export class Sound {
  private ctx?: AudioContext;
  private out!: GainNode;
  private surf!: BiquadFilterNode;
  private voices: OscillatorNode[] = [];
  on = false;

  async toggle(): Promise<boolean> {
    if (!this.ctx) this.build();
    this.on = !this.on;
    if (this.on) await this.ctx!.resume();
    this.out.gain.setTargetAtTime(this.on ? 0.5 : 0, this.ctx!.currentTime, 0.6);
    return this.on;
  }

  private build() {
    const c = (this.ctx = new AudioContext());
    this.out = c.createGain();
    this.out.gain.value = 0;
    this.out.connect(c.destination);
    const len = c.sampleRate * 4;
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    let b = 0;
    for (let i = 0; i < len; i++) d[i] = (b = (b + 0.03 * (Math.random() * 2 - 1)) / 1.03) * 4;
    const src = c.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    this.surf = c.createBiquadFilter();
    this.surf.type = 'lowpass';
    this.surf.frequency.value = 420;
    const sg = c.createGain();
    sg.gain.value = 0.35;
    const lfo = c.createOscillator();
    lfo.frequency.value = 0.09;
    const lg = c.createGain();
    lg.gain.value = 0.16;
    lfo.connect(lg).connect(sg.gain);
    lfo.start();
    src.connect(this.surf).connect(sg).connect(this.out);
    src.start();
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 520;
    lp.connect(this.out);
    CHORDS[0].forEach((f, i) => {
      const o = c.createOscillator();
      o.type = i % 2 ? 'triangle' : 'sawtooth';
      o.frequency.value = f;
      o.detune.value = i * 4 - 6;
      const g = c.createGain();
      g.gain.value = 0.05;
      o.connect(g).connect(lp);
      o.start();
      this.voices.push(o);
    });
  }

  station(i: number) {
    if (this.ctx) this.voices.forEach((v, k) => v.frequency.setTargetAtTime(CHORDS[i][k], this.ctx!.currentTime, 1.4));
  }

  travel(speed: number) {
    if (this.ctx && this.on) this.surf.frequency.setTargetAtTime(420 + speed * 2600, this.ctx.currentTime, 0.12);
  }

  bell(freq: number) {
    if (!this.ctx || !this.on) return;
    const n = this.ctx.currentTime;
    [1, 2.76, 5.4].forEach((k, i) => {
      const o = this.ctx!.createOscillator();
      const g = this.ctx!.createGain();
      o.frequency.value = freq * k;
      g.gain.setValueAtTime(0.12 / (i + 1), n);
      g.gain.exponentialRampToValueAtTime(0.0001, n + 1.6 / (i + 1));
      o.connect(g).connect(this.out);
      o.start(n);
      o.stop(n + 1.7);
    });
  }
}
