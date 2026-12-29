import { chromium } from "playwright";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
mkdirSync(".cache", { recursive: true });
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
});
try {
  const ctx = await browser.newContext({
    viewport: { width: 960, height: 540 },
    ignoreHTTPSErrors: true,
  });
  const host = await ctx.newPage();
  const errors = [];
  ctx.setDefaultTimeout(7000);
  ctx.on("weberror", (e) => errors.push(e.error().message));
  const base = process.env.URL || "http://localhost:3080";
  await host.addInitScript(() => {
    window.hostInputCount = 0;
    for (const event of ["pointerdown", "keydown", "click"])
      window.addEventListener(event, () => window.hostInputCount++, true);
  });
  await host.goto(base + "/game");
  await host.waitForFunction(
    () => document.querySelector("#qr")?.naturalWidth > 0,
  );
  await host.addScriptTag({
    path: createRequire(import.meta.url).resolve("jsqr"),
  });
  const link = new URL(
    await host.evaluate(() => {
      const c = document.createElement("canvas");
      c.width = c.height = 320;
      const g = c.getContext("2d");
      g.drawImage(document.querySelector("#qr"), 0, 0, 320, 320);
      return window.jsQR(g.getImageData(0, 0, 320, 320).data, 320, 320).data;
    }),
  );
  assert.equal(link.pathname, "/controller");
  link.host = new URL(base).host;
  await host.screenshot({ path: ".cache/lobby.png" });
  const phone = await ctx.newPage();
  await phone.setViewportSize({ width: 390, height: 844 });
  await phone.goto(link.href);
  await phone.evaluate(() =>
    Object.defineProperty(DeviceOrientationEvent, "requestPermission", {
      configurable: true,
      value: async () => "denied",
    }),
  );
  await phone.click("#sensor");
  await phone.waitForFunction(() =>
    document.querySelector("#msg").textContent.includes("Mode sentuh aktif"),
  );
  await phone.evaluate(() => delete DeviceOrientationEvent.requestPermission);
  await phone.click("#touch");
  const remote = (action) =>
    phone.click('#remote[data-action="' + action + '"]');
  await phone.waitForSelector('#remote[data-action="start"]');
  await phone.screenshot({ path: ".cache/remote-start.png" });
  await remote("start");
  await host.waitForSelector("#film.steal");
  await host.screenshot({ path: ".cache/intro.png" });
  await remote("skip");
  await host.waitForFunction(
    () => document.querySelector("#time").textContent === "89 dtk",
  );
  assert.equal(await host.locator("#lesson, #go").count(), 0);
  await host.screenshot({ path: ".cache/game.png" });
  await phone.screenshot({ path: ".cache/phone.png" });
  await phone.locator("#right").hover();
  await phone.mouse.down();
  await host.waitForFunction(
    () => parseInt(document.querySelector("#meters").textContent) >= 4,
  );
  await phone.mouse.up();
  await phone.click("#jump");
  await phone.evaluate(() => {
    window.gamma = 0;
    window.setInterval(
      () =>
        window.dispatchEvent(
          new DeviceOrientationEvent("deviceorientation", {
            beta: 0,
            gamma: window.gamma,
            alpha: 0,
          }),
        ),
      33,
    );
  });
  await phone.click("#sensor");
  await phone
    .waitForFunction(() =>
      document.querySelector("#msg").textContent.startsWith("Siap"),
    )
    .catch(async (e) => {
      throw Error((await phone.innerText("#msg")) + errors.join(","), {
        cause: e,
      });
    });
  await remote("resume");
  await phone.evaluate(() => (window.gamma = -25));
  await host.waitForFunction(
    () => Number(document.querySelector("#meters").dataset.position) < 3,
  );
  await phone.evaluate(() =>
    window.dispatchEvent(new Event("orientationchange")),
  );
  await host.waitForSelector("#dialog");
  const frozen = await host.innerText("#time");
  await phone.reload();
  await phone.click("#touch");
  await host.waitForSelector("#resume");
  assert.equal(await host.innerText("#time"), frozen);
  await remote("resume");
  await host.waitForTimeout(400);
  await remote("pause");
  await phone.click("#lobbyBtn");
  await host.waitForSelector("#lobby");
  assert.equal(await host.evaluate(() => window.hostInputCount), 0);
  await host.click("#keyboard");
  await host.click("#resume");

  await host.waitForFunction(
    () => document.querySelector("#time").textContent === "89 dtk",
  );
  await host.keyboard.down("d");
  await host.waitForFunction(
    () => parseInt(document.querySelector("#meters").textContent) >= 4,
  );
  await host.keyboard.press("Space");
  await host.waitForFunction(
    () => parseInt(document.querySelector("#meters").textContent) >= 10,
  );
  await host.keyboard.up("d");
  assert.deepEqual(errors, []);
  console.log("PASS QR, touch, tilt, rotation pause, keyboard jump");
} finally {
  await browser.close();
}
