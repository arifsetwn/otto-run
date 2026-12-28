// Original score for Otto Run. Rebuild with node scripts/music.mjs (requires ffmpeg).
import { execFileSync } from "node:child_process";
const rate = 32000,
  beat = 60 / 128,
  bars = 16;
const song = new Float32Array(rate * beat * 4 * bars);
const sin = (x) => Math.sin(2 * Math.PI * x);
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
let seed = 873;
function noise() {
  seed = (seed * 16807) % 2147483647;
  return seed / 1073741824 - 1;
}
function voice(start, length, volume, sample) {
  const first = Math.round(start * beat * rate),
    n = Math.floor(length * rate);
  for (let i = 0; i < n; i++) {
    const t = i / rate;
    const envelope = Math.min(1, i / 90, (n - i) / 460);
    song[(first + i) % song.length] += sample(t) * volume * envelope;
  }
}
function bell(time, midi, vol) {
  const f = hz(midi);
  voice(
    time,
    0.54,
    vol,
    (t) =>
      Math.exp(-6 * t) *
      (sin(f * t) +
        0.32 * sin(f * 2.006 * t) +
        0.39 * Math.exp(-24 * t) * sin(f * 4.05 * t)),
  );
  voice(time + 0.75, 0.38, vol * 0.13, (t) => Math.exp(-10 * t) * sin(f * t));
}
const chords = [
  [48, 64, 67, 71],
  [43, 62, 67, 71],
  [45, 60, 64, 67],
  [40, 59, 64, 67],
  [41, 60, 64, 69],
  [48, 60, 64, 67],
  [38, 60, 65, 69],
  [43, 59, 62, 65],
  [41, 60, 64, 69],
  [43, 59, 62, 67],
  [40, 59, 64, 67],
  [45, 60, 64, 69],
  [38, 60, 65, 69],
  [43, 59, 62, 65],
  [48, 60, 64, 69],
  [43, 59, 62, 67],
];
// Eighth notes, with rests between the call and answer.
const melody = [
  [76, 0, 79, 81, 0, 79, 76, 72],
  [74, 0, 71, 0, 0, 74, 76, 79],
  [81, 0, 84, 83, 81, 0, 76, 0],
  [79, 0, 0, 0, 71, 72, 74, 0],
  [77, 0, 81, 79, 0, 77, 76, 72],
  [76, 0, 79, 0, 0, 72, 74, 76],
  [77, 76, 74, 0, 69, 0, 72, 74],
  [71, 0, 0, 74, 79, 0, 0, 0],
  [81, 0, 0, 84, 81, 79, 77, 0],
  [79, 0, 83, 0, 86, 0, 83, 79],
  [76, 0, 79, 0, 0, 76, 74, 71],
  [72, 0, 76, 79, 81, 0, 0, 0],
  [77, 0, 81, 0, 84, 81, 77, 74],
  [79, 0, 77, 74, 71, 0, 74, 0],
  [72, 0, 0, 76, 79, 0, 84, 0],
  [0, 83, 81, 79, 0, 74, 0, 71],
];
for (const [bar, [root, ...chord]] of chords.entries()) {
  const b = bar * 4;
  for (const [i, m] of melody[bar].entries()) {
    if (!m) continue;
    const at = b + i / 2 + (i % 2) * 0.045;
    bell(at, m, i % 2 ? 0.145 : 0.18);
    if (bar >= 8 && i % 2 === 0) bell(at, m - 12, 0.068);
  }
  for (const step of [0.55, 1.55, 2.55, 3.55]) {
    for (const [i, m] of chord.entries()) {
      const f = hz(m);
      voice(
        b + step + i * 0.012,
        0.21,
        0.048,
        (t) =>
          Math.exp(-10 * t) *
          (sin(f * t) + 0.4 * sin(2 * f * t) + 0.14 * sin(3 * f * t)),
      );
    }
  }
  for (const [off, m] of [
    [0, root],
    [1.55, root + 12],
    [2, root + 7],
    [3.55, root + 7],
  ]) {
    const f = hz(m);
    voice(
      b + off,
      off % 1 ? 0.15 : 0.36,
      0.16,
      (t) => Math.exp(-4 * t) * (sin(f * t) + 0.34 * sin(2 * f * t)),
    );
  }
  for (let i = 0; i < 4; i++) {
    if (i % 2 === 0)
      voice(
        b + i,
        0.21,
        0.235,
        (t) => Math.exp(-16 * t) * sin(55 * t + 1.6 * (1 - Math.exp(-55 * t))),
      );
    else
      voice(
        b + i,
        0.15,
        0.09,
        (t) => Math.exp(-24 * t) * (noise() + 0.65 * sin(188 * t)),
      );
    let prev = 0;
    voice(b + i + 0.55, 0.1, 0.035, (t) => {
      const v = noise(),
        diff = v - prev;
      prev = v;
      return diff * Math.exp(-32 * t);
    });
  }
}
const peak = song.reduce((v, s) => Math.max(v, Math.abs(s)), 0);
for (let i = 0; i < song.length; i++) song[i] *= 0.88 / peak;
execFileSync(
  "ffmpeg",
  [
    "-v",
    "error",
    "-y",
    "-f",
    "f32le",
    "-ar",
    String(rate),
    "-ac",
    "1",
    "-i",
    "pipe:0",
    "-codec:a",
    "libmp3lame",
    "-b:a",
    "96k",
    "public/kejar-cicit.mp3",
  ],
  { input: Buffer.from(song.buffer) },
);
