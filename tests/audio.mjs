import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
mkdirSync(".cache", { recursive: true });
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 960, height: 540 },
    ignoreHTTPSErrors: true,
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => {
    const stats = (window.audioStats = {
      loops: 0,
      max: 0,
      notes: 0,
      duration: 0,
    });
    // Tap the actual master output without changing its connection to speakers.
    const connect = AudioNode.prototype.connect;
    AudioNode.prototype.connect = function (dest, ...args) {
      if (dest === this.context.destination) {
        const analyser = this.context.createAnalyser();
        connect.call(this, analyser);
        window.peak = () => {
          const data = new Float32Array(analyser.fftSize);
          analyser.getFloatTimeDomainData(data);
          return Math.max(...data.map(Math.abs));
        };
      }
      return connect.call(this, dest, ...args);
    };
    const start = AudioBufferSourceNode.prototype.start,
      stop = AudioBufferSourceNode.prototype.stop;
    AudioBufferSourceNode.prototype.start = function (...args) {
      if (this.loop) {
        stats.loops++;
        stats.max = Math.max(stats.max, stats.loops);
        stats.duration = this.buffer.duration;
      }
      return start.apply(this, args);
    };
    AudioBufferSourceNode.prototype.stop = function (...args) {
      if (this.loop) stats.loops--;
      return stop.apply(this, args);
    };
    const note = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (...args) {
      stats.notes++;
      return note.apply(this, args);
    };
  });
  await page.goto((process.env.URL || "http://localhost:3080") + "/game");
  await page.click("#keyboard");
  await page.waitForFunction(
    () => window.audioStats.loops === 1 && window.peak() > 0.001,
  );
  await page.click("#resume");
  await page.click("#go");
  await page.waitForFunction(
    () => document.querySelector("#time").textContent === "89 dtk",
  );
  const silent = async () => {
    await page.waitForTimeout(550);
    assert.ok(await page.evaluate(() => window.peak() < 0.0001));
  };
  await page.click("#mute");
  await silent();
  await page.click("#mute");
  await page.waitForFunction(() => window.peak() > 0.001);
  await page.click("#pause");
  await silent();
  assert.equal(await page.evaluate(() => window.audioStats.loops), 0);
  await page.screenshot({ path: ".cache/audio.png" });
  const volume = (id, value) =>
    page.evaluate(
      ([id, value]) => {
        const s = document.getElementById(id);
        s.value = value;
        s.dispatchEvent(new Event("input"));
      },
      [id, value],
    );
  await volume("music", 0);
  await page.click("#resume");
  await silent();
  const notes = await page.evaluate(() => window.audioStats.notes);
  await page.keyboard.press("Space");
  await page.waitForFunction(
    (n) => window.audioStats.notes > n && window.peak() > 0.001,
    notes,
  );
  await page.click("#pause");
  await volume("fx", 0);
  await page.click("#resume");
  await page.keyboard.press("Space");
  await silent();
  await page.click("#pause");
  await volume("music", 60);
  await page.click("#resume");
  await page.waitForFunction(() => window.peak() > 0.001);
  await page.click("#pause");
  await page.click("#home");
  await silent();
  const stats = await page.evaluate(() => window.audioStats);
  assert.equal(stats.loops, 0);
  assert.equal(stats.max, 1);
  assert.ok(Math.abs(stats.duration - 30) < 0.05);
  assert.deepEqual(errors, []);
  console.log(
    "PASS music, effects, mute, pause, resume, mixer and lobby",
    stats,
  );
} finally {
  await browser.close();
}
