import { Run, tracks, markets, marketObstacle, dt } from "./physics";
export const reasons = {
  win: "Ikan kembali!",
  gap: "Cicit lolos!",
  hearts: "Hati habis",
  timeout: "Waktu habis",
};
export type Outcome = keyof typeof reasons;
export type RecordRun = { score: number; won: boolean; ticks: number };
export function better(a: RecordRun, b?: RecordRun) {
  if (!b || a.score !== b.score) return !b || a.score > b.score;
  if (a.won !== b.won) return a.won;
  return a.won && a.ticks < b.ticks;
}
export class Mission extends Run {
  x = 0;
  best = 0;
  hearts = 3;
  gap = 18;
  bonuses = new Set<number>();
  gold = 0;
  idle = 0;
  recovery = 0;
  immune = 0;
  taken = new Set<number>();
  result?: Outcome;
  constructor(
    seed = 0,
    readonly level = 1,
  ) {
    super((level === 2 ? markets : tracks)[seed]);
  }
  get stars() {
    if (this.result !== "win") return 0;
    if (this.hearts === 3 && this.taken.size >= 12) return 3;
    return this.hearts >= 2 ? 2 : 1;
  }
  get score() {
    return (
      2 * Math.floor(this.best) +
      100 * this.taken.size +
      this.gold * 500 +
      (this.result === "win" ? 1000 : 0)
    );
  }
  get remaining() {
    return Math.max(0, 90 - this.ticks * dt);
  }
  get record() {
    return { score: this.score, won: this.result === "win", ticks: this.ticks };
  }
  jump() {
    if (!this.result && !this.recovery) super.jump();
  }
  pause() {
    this.idle = this.buffer = 0;
  }
  private shift(d: number) {
    this.gap = Math.max(0, Math.min(32, this.gap + d));
  }
  advanceClock(n: number) {
    if (this.result) return;
    this.ticks = Math.min(5400, this.ticks + n);
    if (this.ticks >= 5400) this.result = "timeout";
    else if (this.hearts <= 0) this.result = "hearts";
  }
  step(axis: number) {
    this.advanceClock(1);
    if (this.result) return;
    if (this.immune) this.immune--;
    if (this.boost) this.boost--;
    if (this.recovery) {
      this.recovery--;
      return;
    }
    const prev = this.best,
      falls = this.falls;
    super.step(axis);
    const fell = falls !== this.falls;
    this.best = fell ? prev : Math.max(prev, this.x);
    this.shift(-0.03 * (this.best - prev));
    if (!fell)
      this.track.crumbs.forEach(({ x, y }, i) => {
        if (
          this.taken.has(i) ||
          Math.abs(this.x - x) > 0.56 ||
          Math.abs(this.y + 0.46 - y) > 0.64
        )
          return;
        this.taken.add(i);
        this.shift(-2);
      });
    let marketHit = false;
    if (this.track.market && !fell) {
      this.track.items.forEach(({ x, y, kind }, i) => {
        if (
          this.bonuses.has(i) ||
          Math.abs(this.x - x) > 0.68 ||
          Math.abs(this.y + 0.5 - y) > 0.72
        )
          return;
        this.bonuses.add(i);
        if (kind === "gold") this.gold++;
        else this.boost = 300;
      });
      const i = Math.floor(this.x / 30);
      const hazard = marketObstacle(i, this.ticks / 60);
      marketHit =
        i < 8 &&
        Math.abs(hazard.x - this.x) < 0.58 &&
        Math.abs(hazard.y - this.y - 0.42) < 0.66;
      if (i < 4) {
        const cart = this.platforms[i * 3 + 2];
        if (
          this.x > cart.a - 0.22 &&
          this.x < cart.b + 0.22 &&
          this.y < cart.y - 0.08
        )
          marketHit = true;
      }
    }
    const hit =
      marketHit ||
      this.track.hazards.some(
        (x) => Math.abs(this.x - x) < 0.48 && this.y < 0.32 && this.y > -0.8,
      );
    if (fell && this.boost) {
      this.idle = 0;
      return;
    }
    if ((fell || hit) && !this.immune && !this.boost) {
      this.hearts--;
      this.shift(6);
      this.idle = 0;
      this.recovery = 45;
      this.immune = 75;
      this.respawn();
      if (!this.hearts) {
        this.result = "hearts";
        return;
      }
    } else if (this.best > prev) this.idle = 0;
    else if (++this.idle > 30) this.shift(0.4 * dt);
    if (this.x >= this.limit)
      this.result = this.gap <= 3 + 1e-9 ? "win" : "gap";
  }
}
