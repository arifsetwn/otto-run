import { test } from "node:test";
import assert from "node:assert/strict";
import { Mission } from "../src/mission";
import { readStars, saveStars } from "../src/adventure";
test("Stars depend on winning, hearts and crumbs", () => {
  const r = new Mission();
  assert.equal(r.stars, 0);
  r.result = "win";
  assert.equal(r.stars, 2);
  r.taken = new Set(Array.from({ length: 12 }, (_, i) => i));
  assert.equal(r.stars, 3);
  r.hearts = 2;
  assert.equal(r.stars, 2);
  r.hearts = 1;
  assert.equal(r.stars, 1);
});
test("Storage unavailable still keeps session stars and lower ratings never replace a record", () => {
  const stars = readStars();
  saveStars(stars, 1, 3);
  saveStars(stars, 1, 1);
  assert.deepEqual(stars, [3, 0]);
});
test("All market seeds have a three-star path across all zones", () => {
  for (let seed = 0; seed < 4; seed++) {
    const r = new Mission(seed, 2);
    let bounces = 0;
    while (!r.result) {
      const k = Math.floor(r.x / 30),
        d = r.x % 30,
        lip = r.track.gaps[k][0];
      if (
        r.ground &&
        ((d >= 5.05 && d < 6.2) ||
          (k < 8 &&
            ((d >= 11.35 && d < 13.9) || (r.x >= lip - 1.25 && r.x < lip))))
      )
        r.jump();
      r.step(1);
      if (r.bounced) bounces++;
    }
    assert.equal(r.x, 360);
    assert.equal(r.stars, 3);
    assert.equal(r.gold, 6);
    assert.equal(r.score, 7120);
    assert.equal(bounces, 4);
    assert.equal(r.bonuses.size, 9);
  }
});
test("Sardines prevent damage for five seconds, including a safe return from a fall", () => {
  const r = new Mission(0, 2);
  r.x = 27;
  r.step(0);
  assert.equal(r.boost, 300);
  r.x = 21;
  r.y = -3;
  r.step(0);
  assert.equal(r.hearts, 3);
  assert.equal(r.x, 1);
  for (let n = 0; n < 299; n++) r.step(0);
  assert.equal(r.boost, 0);
  r.x = 27;
  r.step(0);
  assert.equal(r.boost, 0);
  r.x = 21;
  r.y = -3;
  r.step(0);
  assert.equal(r.hearts, 2);
});
test("Wet floor slows braking, carts carry the player and tarps bounce automatically", () => {
  const r = new Mission(0, 2);
  r.x = 131;
  r.vx = 6;
  r.step(0);
  assert.ok(r.vx > 5.8);
  r.x = 8;
  r.y = 0.98;
  r.vx = 0;
  r.step(0);
  r.step(0);
  assert.notEqual(r.x, 8);
  r.x = 258;
  r.y = 0;
  r.step(0);
  assert.ok(r.bounced && r.vy > 12);
});
