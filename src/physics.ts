export const dt = 1 / 60;
export const zone = (x: number) => (x < 100 ? 0 : x < 200 ? 1 : 2);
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
  return { seed, surfaces, gaps, crumbs, hazards };
}
export const tracks = [0, 1, 2, 3].map(buildTrack);
export const { surfaces, gaps } = tracks[0];
const half = 0.32;
export class Run {
  constructor(readonly track = tracks[0]) {}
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
    if (this.x >= 300) return;
    const target = axis * speeds[zone(this.x)];
    const change = (axis ? 24 : 32) * (this.ground ? 1 : 0.75) * dt;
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
    let x = Math.max(0, Math.min(300, this.x + this.vx * dt));
    for (const s of this.track.surfaces) {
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
    for (const s of this.track.surfaces) {
      if (x + half <= s.a + 1e-7 || x - half >= s.b - 1e-7) continue;
      if (this.y >= s.y && y <= s.y && this.vy <= 0) {
        y = s.y;
        this.vy = 0;
        this.ground = true;
      }
    }
    this.y = y;
    if (this.ground) this.best = Math.max(this.best, x);
    if (y < -2.4) {
      this.falls++;
      this.respawn();
    }
  }
  respawn() {
    this.x = Math.floor(this.best / 25) * 25 + 1;
    this.y = this.vx = this.vy = this.buffer = this.coyote = 0;
    this.ground = true;
  }
}
