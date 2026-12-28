// Frequency, onset, duration, end frequency, waveform and relative level.
type Note = [number, number, number, number?, OscillatorType?, number?];
const effects = {
  jump: [
    [285, 0, 0.165, 770, "triangle"],
    [560, 0.035, 0.12, 1120, "sine", 0.28],
  ],
  land: [
    [198, 0, 0.073, 80, "triangle", 0.55],
    [355, 0.024, 0.048, 123, "sine", 0.2],
  ],
  crumb: [
    [784, 0, 0.16],
    [1175, 0.07, 0.18],
    [1568, 0.14, 0.25, 1568, "sine", 0.55],
  ],
  hit: [
    [230, 0, 0.18, 73, "triangle"],
    [170, 0.09, 0.24, 51, "triangle"],
  ],
  fall: [
    [740, 0, 0.39, 94, "triangle"],
    [115, 0.31, 0.13, 60],
  ],
  win: [
    [523, 0, 0.19],
    [659, 0.115, 0.2],
    [784, 0.23, 0.2],
    [1047, 0.36, 0.38],
    [1319, 0.55, 0.49],
    [1047, 0.55, 0.55, 1047, "triangle", 0.7],
    [523, 0.55, 0.55, 523, "triangle", 0.5],
  ],
  lose: [
    [392, 0, 0.22],
    [330, 0.17, 0.24],
    [247, 0.34, 0.26],
    [220, 0.53, 0.52, 165, "triangle"],
  ],
  tick: [[660, 0, 0.11, 610]],
  go: [
    [784, 0, 0.16],
    [1047, 0.09, 0.32],
  ],
  zone: [
    [659, 0, 0.18],
    [880, 0.09, 0.19],
    [988, 0.18, 0.25],
  ],
  warning: [
    [523, 0, 0.11, 480, "triangle", 0.8],
    [523, 0.14, 0.11, 480, "triangle", 0.8],
  ],
  squeak: [
    [925, 0, 0.09, 1420],
    [1160, 0.12, 0.12, 780],
  ],
  final: [
    [784, 0, 0.15],
    [784, 0.15, 0.16],
    [1047, 0.3, 0.26],
  ],
} satisfies Record<string, Note[]>;
export class Sound {
  private ctx?: AudioContext;
  private master?: GainNode;
  private music?: GainNode;
  private fx?: GainNode;
  private buffer?: AudioBuffer;
  private source?: AudioBufferSourceNode;
  private voices = new Set<OscillatorNode>();
  private startTime = 0;
  private offset = 0;
  private level = 0;
  private loading = false;
  private silent = false;
  private volumes = { music: 45, fx: 75 };
  get muted() {
    return this.silent;
  }
  set muted(value: boolean) {
    this.silent = value;
    this.mix();
  }
  setVolume(channel: "music" | "fx", value: number) {
    this.volumes[channel] = Math.max(0, Math.min(100, value));
    this.mix();
  }
  private mix() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.master!.gain.setTargetAtTime(this.silent ? 0 : 1, now, 0.008);
    this.music!.gain.setTargetAtTime(
      (0.62 * this.level * this.volumes.music) / 100,
      now,
      0.055,
    );
    this.fx!.gain.setTargetAtTime(this.volumes.fx / 100, now, 0.012);
  }
  unlock() {
    if (!window.AudioContext) return;
    if (!this.ctx) {
      const ctx = (this.ctx = new AudioContext());
      this.master = ctx.createGain();
      this.master.connect(ctx.destination);
      this.music = ctx.createGain();
      this.music.gain.value = 0;
      this.music.connect(this.master);
      this.fx = ctx.createGain();
      this.fx.connect(this.master);
      this.mix();
    }
    const ctx = this.ctx;
    if (ctx.state !== "running") void ctx.resume().catch(() => {});
    if (!this.buffer && !this.loading) {
      this.loading = true;
      fetch("/kejar-cicit.mp3")
        .then((r) => {
          if (!r.ok) throw Error("Musik tidak tersedia");
          return r.arrayBuffer();
        })
        .then((bytes) => ctx.decodeAudioData(bytes))
        .then((buffer) => {
          this.buffer = buffer;
          this.startLoop();
        })
        .catch((err) => console.warn("Otto Run", err))
        .finally(() => (this.loading = false));
    }
  }
  private startLoop() {
    const ctx = this.ctx;
    if (!ctx || !this.buffer || !this.level || this.source) return;
    const s = (this.source = ctx.createBufferSource());
    s.buffer = this.buffer;
    s.loop = true;
    s.connect(this.music!);
    this.startTime = ctx.currentTime - this.offset;
    s.start(0, this.offset);
  }
  background(level: number) {
    this.level = level;
    this.mix();
    this.startLoop();
  }
  stop(keepPosition = false) {
    const ctx = this.ctx;
    this.level = 0;
    if (this.source && ctx && this.buffer) {
      this.offset = (ctx.currentTime - this.startTime) % this.buffer.duration;
      this.source.stop();
      this.source.disconnect();
      this.source = undefined;
    }
    if (!keepPosition) this.offset = 0;
    this.voices.forEach((osc) => {
      osc.stop();
      osc.disconnect();
    });
    this.voices.clear();
    this.mix();
  }
  play(which: keyof typeof effects) {
    const ctx = this.ctx;
    if (!ctx || this.muted || this.volumes.fx === 0) return;
    for (const [
      frequency,
      delay,
      duration,
      end = frequency,
      type = "sine",
      scale = 1,
    ] of effects[which]) {
      const osc = ctx.createOscillator(),
        amp = ctx.createGain(),
        time = ctx.currentTime + delay;
      osc.type = type;
      osc.frequency.setValueAtTime(frequency, time);
      osc.frequency.exponentialRampToValueAtTime(end, time + duration);
      amp.gain.setValueAtTime(0.0001, time);
      amp.gain.exponentialRampToValueAtTime(0.135 * scale, time + 0.007);
      amp.gain.exponentialRampToValueAtTime(0.0001, time + duration);
      osc.connect(amp).connect(this.fx!);
      this.voices.add(osc);
      osc.onended = () => {
        this.voices.delete(osc);
        amp.disconnect();
      };
      osc.start(time);
      osc.stop(time + duration + 0.01);
    }
  }
}
