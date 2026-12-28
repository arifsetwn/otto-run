import test from "node:test";
import assert from "node:assert/strict";
import { Run, zone, gaps, dt } from "../src/physics";
import { roll, Tilt, freshAxis } from "../src/tilt";

test("F02–03 roll sign in portrait and both landscapes", () => {
  for (const d of [-20, 20]) {
    assert.ok(Math.abs(roll(0, d, 0) - d) < 1e-5);
    assert.ok(Math.abs(roll(d, 0, 90) - d) < 1e-5);
    assert.ok(Math.abs(roll(-d, 0, 270) - d) < 1e-5);
  }
});
test("F02–03 calibration, filtering, hysteresis, sensitivity and stale input", () => {
  const t = new Tilt();
  t.reset([9, 11], 0);
  assert.equal(t.update(16, 2000), 0);
  assert.ok(t.update(17, 4000) > 0);
  assert.ok(t.update(16, 6000) > 0);
  assert.equal(t.update(15, 8000), 0);
  assert.equal(t.update(-15, 10000), -1);
  assert.equal(t.update(35, 12000), 1);
  t.reset([35], 12000);
  assert.equal(t.update(35, 12001), 0);
  assert.equal(t.update(41, 14000, 1.5), 0.2);
  assert.equal(freshAxis(1, 250), 1);
  assert.equal(freshAxis(1, 251), 0);
});
test("F03 sustained tilt, reversal, neutral stop", () => {
  const r = new Run();
  for (let i = 0; i < 30; i++) r.step(0.5);
  assert.equal(r.vx, 3);
  for (let i = 0; i < 30; i++) r.step(-1);
  assert.equal(r.vx, -6);
  for (let i = 0; i < 30; i++) r.step(0);
  assert.equal(r.vx, 0);
});
test("F04 no second jump while airborne", () => {
  const r = new Run();
  r.jump();
  r.step(0);
  const v = r.vy;
  r.jump();
  r.step(0);
  assert.ok(r.vy < v);
  for (let i = 0; i < 60; i++) r.step(0);
  assert.ok(r.ground);
  assert.equal(r.y, 0);
});
test("F04 buffer expires after 120 ms", () => {
  for (const ticks of [7, 8]) {
    const r = new Run();
    r.ground = false;
    r.y = 5;
    r.jump();
    for (let i = 0; i < ticks; i++) r.step(0);
    r.ground = true;
    r.step(0);
    assert.equal(r.vy > 0, ticks * dt < 0.12);
  }
});
test("F04 coyote time ends at 100 ms", () => {
  for (const ticks of [5, 6]) {
    const r = new Run();
    r.x = 17.31;
    r.vx = 6;
    for (let i = 0; i < ticks; i++) r.step(1);
    assert.equal(r.ground, false);
    r.jump();
    r.step(1);
    assert.equal(r.vy > 0, ticks < 6);
  }
});
test("F05 platform stops lateral movement, can be climbed", () => {
  const r = new Run();
  for (let i = 0; i < 100; i++) r.step(1);
  assert.ok(r.x < 6);
  assert.equal(r.vx, 0);
  r.jump();
  for (let i = 0; i < 50; i++) r.step(0);
  assert.equal(r.y, 0);
  r.jump();
  for (let i = 0; i < 45; i++) r.step(i < 25 ? 1 : 0);
  assert.equal(r.y, 0.72);
});
test("F05 fall resets to a safe section", () => {
  const r = new Run();
  r.x = 16;
  r.step(0);
  r.x = 17.9;
  for (let i = 0; i < 60; i++) r.step(0);
  assert.equal(r.falls, 1);
  assert.equal(r.x, 1);
  assert.ok(r.ground);
});
test("F05 full playable 300 m route from each checkpoint", () => {
  assert.deepEqual([99.99, 100, 199.99, 200].map(zone), [0, 1, 1, 2]);
  for (let start = 0; start < 12; start++) {
    const r = new Run();
    r.x = start * 25 + 1;
    for (let t = 0; t < 5400 && r.x < 300; t++) {
      const k = Math.floor(r.x / 25),
        d = r.x % 25;
      if (
        r.ground &&
        ((d >= 4.15 && d < 6) || (r.x >= gaps[k][0] - 1.1 && r.x < gaps[k][0]))
      )
        r.jump();
      r.step(1);
    }
    assert.equal(r.x, 300);
    assert.equal(r.falls, 0);
  }
});
