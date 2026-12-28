import { test } from "node:test";
import assert from "node:assert/strict";
import { Mission, better } from "../src/mission";
import { tracks } from "../src/physics";

test("F06 single hazard penalty, 45 frozen ticks, 75 ticks of protection and safe return", () => {
  const r = new Mission();
  r.best = r.x = r.track.hazards[0];
  r.step(0);
  assert.deepEqual(
    [r.hearts, r.gap, r.recovery, r.immune, r.x],
    [2, 24, 45, 75, 26],
  );
  for (let i = 0; i < 45; i++) r.step(1);
  assert.equal(r.x, 26);
  assert.equal(r.ticks, 46);
  r.x = r.track.hazards[0];
  r.step(0);
  assert.equal(r.hearts, 2);
  for (let i = 0; i < 29; i++) r.step(0);
  assert.equal(r.hearts, 1);
});
test("F06 falling three times ends the round", () => {
  const r = new Mission();
  for (let i = 0; i < 3; i++) {
    r.x = 17.9;
    r.y = -2.5;
    r.step(0);
    if (i !== 2) for (let j = 0; j < 76; j++) r.step(0);
  }
  assert.equal(r.hearts, 0);
  assert.equal(r.result, "hearts");
});
test("F07 gap, idle grace and clamp", () => {
  const r = new Mission();
  for (let i = 0; i < 30; i++) r.step(0);
  assert.equal(r.gap, 18);
  for (let i = 0; i < 60; i++) r.step(0);
  assert.ok(Math.abs(r.gap - 18.4) < 1e-7);
  r.pause();
  r.step(0);
  assert.equal(r.idle, 1);
  r.gap = 32;
  r.idle = 50;
  r.step(0);
  assert.equal(r.gap, 32);
  assert.equal(r.result, undefined);
  r.gap = 0;
  r.step(1);
  assert.equal(r.gap, 0);
  assert.equal(r.result, undefined);
});
test("F08 unique crumbs and progress survive backtracking and respawn", () => {
  const r = new Mission();
  r.x = 3;
  r.step(0);
  assert.equal(r.score, 106);
  assert.ok(Math.abs(r.gap - 15.91) < 1e-8);
  r.x = 10;
  r.step(0);
  r.respawn();
  r.x = 3;
  r.step(0);
  assert.equal(r.score, 120);
  assert.equal(r.taken.size, 1);
});
test("F09 terminal boundaries, no score mutation", () => {
  for (const [gap, ticks, hearts, result] of [
    [3, 5398, 1, "win"],
    [3.01, 5398, 1, "gap"],
    [2, 5399, 1, "timeout"],
    [0, 40, 0, "hearts"],
  ] as const) {
    const r = new Mission();
    r.x = r.best = 300;
    r.gap = gap;
    r.hearts = hearts;
    r.ticks = ticks;
    r.taken = new Set([1, 2, 3, 4, 5, 6, 7, 8]);
    r.step(1);
    assert.equal(r.result, result);
    assert.equal(r.score, result === "win" ? 2400 : 1400);
    const snapshot = JSON.stringify(r);
    r.jump();
    r.step(-1);
    assert.equal(JSON.stringify(r), snapshot);
  }
});
test("F09 timeout during recovery and exact deadline", () => {
  const r = new Mission();
  r.recovery = 45;
  r.ticks = 5399;
  r.step(0);
  assert.equal(r.result, "timeout");
  assert.equal(r.remaining, 0);
});
test("F13 record tie break, retry clears all state", () => {
  const record = { score: 2000, won: true, ticks: 3000 };
  assert.ok(better(record, { ...record, won: false }));
  assert.ok(better(record, { ...record, ticks: 3100 }));
  assert.ok(!better(record, { ...record, ticks: 2900 }));
  const a = new Mission();
  a.taken.add(1);
  a.step(1);
  const b = new Mission();
  assert.deepEqual(
    [b.score, b.best, b.ticks, b.taken.size, b.gap, b.hearts],
    [0, 0, 0, 0, 18, 3],
  );
});
test("F15 four distinct routes, all checkpoints, full winning replay with 4 crumbs per zone", () => {
  assert.equal(new Set(tracks.map((t) => JSON.stringify(t.gaps))).size, 4);
  for (const t of tracks)
    for (let start = 0; start < 12; start++) {
      const r = new Mission(t.seed);
      r.x = start ? start * 25 + 1 : 0;
      while (!r.result) {
        const k = Math.floor(r.x / 25),
          d = r.x % 25,
          lip = t.gaps[k][0];
        if (
          r.ground &&
          ((d >= 4.15 && d < 6) || (r.x >= lip - 1.1 && r.x < lip))
        )
          r.jump();
        r.step(1);
      }
      assert.equal(r.x, 300);
      assert.equal(r.hearts, 3);
      if (!start) {
        assert.equal(r.result, "win");
        for (let z = 0; z < 3; z++)
          assert.ok(
            [...r.taken].filter((i) => Math.floor(t.crumbs[i].x / 100) === z)
              .length >= 4,
          );
      }
    }
});
