export const dt = 1 / 60;
const zoneAt = (x: number, size: number) =>
  Math.min(2, Math.floor(Math.max(0, x) / size));
export const zone = (x: number) => zoneAt(x, 100);
export const marketNames = ["Pasar Sayur", "Pasar Ikan", "Atap Kios"];
export function marketObstacle(i: number, t: number) {
  const a = 30 * i;
  const wave = Math.sin(t * 2 + i);
  return i < 4
    ? { x: a + 14.7 + wave * 0.55, y: 0.36 }
    : { x: a + 14.45, y: 0.26 + 0.4 * Math.abs(Math.sin(t * 3 + i)) };
}
export const slide = (x: number) =>
  x >= 120 && x < 240 && x % 30 >= 10 && x % 30 <= 19;
export const tarp = (x: number) => x >= 240 && x % 30 >= 17 && x % 30 <= 19.8;

export const speeds = [6, 7.5, 8.5];
export const names = ["Dapur & Teras", "Gang Kampung", "Atap Rumah"];
export type Surface = {
  a: number;
  b: number;
  y: number;
  kind: "floor" | "step" | "shelf";
};
export function buildTrack(seed: number) {
  const surfaces: Surface[] = [];
  const gaps: number[][] = [];
  const add = (a: number, b: number, y: number, kind: Surface["kind"]) =>
    surfaces.push({ a, b, y, kind });
  // Each 25 m section starts with a safe run-up. Upper shelves are one-way.
  for (let i = 0; i < 12; i++) {
    const a = i * 25,
      z = zone(a),
      lip = a + [17, 18, 15.6, 16.4][(i + seed) % 4],
      end = lip + [1.6, 2.2, 2.8][z] - seed * 0.07;
    gaps.push([lip, end]);
    add(a, lip, 0, "floor");
    add(end, a + 25, 0, "floor");
    add(a + 6, a + 8 + ((i + seed) % 3), [0.72, 0.95, 1.16][z], "step");
    add(a + 8, a + 12, 1.75 + z * 0.25, "shelf");
    if (z > 0) add(a + 13, lip - 0.5, 1.35, "shelf");
  }
  add(300, 310, 0, "floor");
  const crumbs = gaps.flatMap(([lip], i) => [
    { x: 25 * i + 3 + seed * 0.12, y: 0.55 },
    { x: 25 * i + 10, y: 2.2 + zone(i * 25) * 0.25 },
  ]);
  const hazards = gaps
    .filter((_, i) => (i + seed) % 2 === 1)
    .map(([lip]) => lip);
  return {
    seed,
    surfaces,
    gaps,
    crumbs,
    hazards,
    length: 300,
    section: 25,
    market: false,
    items: [] as Item[],
  };
}
export type Item = { kind: "gold" | "sardine"; x: number; y: number };
export function marketTrack(seed: number) {
  const surfaces: Surface[] = [],
    gaps: number[][] = [],
    crumbs: { x: number; y: number }[] = [],
    items: Item[] = [];
  for (let i = 0; i < 12; i++) {
    const a = i * 30,
      z = zoneAt(a, 120);
    const lip = a + 20 + (z === 2 ? 0 : ((seed + i) % 3) * 0.35),
      end = lip + [1.8, 2.45, 5][z];
    gaps.push([lip, end]);
    surfaces.push(
      { a, b: lip, y: 0, kind: "floor" },
      { a: end, b: a + 30, y: 0, kind: "floor" },
      {
        a: a + 7,
        b: a + 9.6,
        y: [0.98, 0.92, 1.1][z],
        kind: z === 1 ? "step" : "shelf",
      },
    );
    crumbs.push(
      { x: a + 3, y: 0.55 },
      { x: lip + 1, y: z === 2 ? 4.15 : 1.86 },
    );
    if (i % 2 === 0) items.push({ kind: "gold", x: a + 8.1, y: 1.9 });
    if (i % 4 === 0) items.push({ kind: "sardine", x: a + 27, y: 0.55 });
  }
  surfaces.push({ a: 360, b: 370, y: 0, kind: "floor" });
  return {
    seed,
    surfaces,
    gaps,
    crumbs,
    items,
    hazards: [] as number[],
    length: 360,
    section: 30,
    market: true,
  };
}
export const markets = [0, 1, 2, 3].map(marketTrack);
export const tracks = [0, 1, 2, 3].map(buildTrack);
export const { surfaces, gaps } = tracks[0];
const half = 0.32;
export class Run {
  constructor(readonly track = tracks[0]) {
    this.platforms = track.surfaces.map((s) => ({ ...s }));
  }
  ticks = 0;
  boost = 0;
  bounced = false;
  get area() {
    return this.areaAt(this.x);
  }
  areaAt(x: number) {
    return zoneAt(x, this.track.length / 3);
  }
  get limit() {
    return this.track.length;
  }
  // Moving collision surfaces belong to a single round, never to the shared track.
  readonly platforms: Surface[];
  private riding?: Surface;
  x = 1;
  y = 0;
  vx = 0;
  vy = 0;
  ground = true;
  face = 1;
  best = 1;
  falls = 0;
  buffer = 0;
  coyote = 0;
  jump() {
    this.buffer = 0.12;
  }
  step(axis: number) {
    if (this.x >= this.limit) return;
    this.bounced = false;
    if (this.track.market) {
      for (const [i, s] of this.platforms.entries()) {
        if (s.kind !== "shelf") continue;
        const base = this.track.surfaces[i];
        const next =
          base.a + Math.sin(this.ticks / 35 + base.a + this.track.seed) * 0.8;
        if (this.riding === s && this.ground) this.x += next - s.a;
        s.a = next;
        s.b = next + (base.b - base.a);
      }
    }
    this.riding = undefined;
    const target = axis * speeds[this.area] * (this.boost ? 1.2 : 1);
    const change =
      (this.track.market && slide(this.x) && this.ground
        ? axis
          ? 14
          : 6
        : axis
          ? 24
          : 32) *
      (this.ground ? 1 : 0.75) *
      dt;
    this.vx += Math.max(-change, Math.min(change, target - this.vx));
    if (axis) this.face = Math.sign(axis);
    if (this.ground) this.coyote = 0.1;
    if (this.buffer > 0 && (this.ground || this.coyote > 1e-8)) {
      this.vy = 7.8;
      this.ground = false;
      this.buffer = this.coyote = 0;
    }
    this.buffer = Math.max(0, this.buffer - dt);
    this.coyote = Math.max(0, this.coyote - dt);
    let x = Math.max(0, Math.min(this.limit, this.x + this.vx * dt));
    for (const s of this.platforms) {
      if (s.kind !== "step" || this.y >= s.y || this.y + 0.85 <= 0) continue;
      if (this.x + half <= s.a + 1e-6 && x + half > s.a) {
        x = s.a - half;
        this.vx = 0;
      }
      if (this.x - half >= s.b - 1e-6 && x - half < s.b) {
        x = s.b + half;
        this.vx = 0;
      }
    }
    this.x = x;
    let y = this.y + this.vy * dt - 10 * dt * dt;
    this.vy -= 20 * dt;
    this.ground = false;
    for (const s of this.platforms) {
      if (x + half <= s.a + 1e-7 || x - half >= s.b - 1e-7) continue;
      if (this.y >= s.y && y <= s.y && this.vy <= 0) {
        this.riding = s;
        y = s.y;
        this.vy = 0;
        this.ground = true;
      }
    }
    if (this.track.market && this.ground && y === 0 && tarp(this.x)) {
      this.vy = 12.7;
      this.ground = false;
      this.bounced = true;
      this.coyote = this.buffer = 0;
    }
    this.y = y;
    if (this.ground) this.best = Math.max(this.best, x);
    if (y < -2.4) {
      this.falls++;
      this.respawn();
    }
  }
  respawn() {
    this.riding = undefined;
    this.x =
      Math.floor(this.best / this.track.section) * this.track.section + 1;
    this.y = this.vx = this.vy = this.buffer = this.coyote = 0;
    this.ground = true;
  }
}
