import { chromium } from "playwright";
import { createRequire } from "node:module";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
mkdirSync(".cache", { recursive: true });
const base = process.env.URL || "http://localhost:3080";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
});
try {
  const host = await browser.newPage({
    viewport: { width: 800, height: 450 },
    ignoreHTTPSErrors: true,
  });
  const errors = [];
  host.on("pageerror", (e) => errors.push(e.message));
  // Control only the browser frame clock. All inputs still go through DOM and Socket.IO.
  await host.addInitScript(() => {
    let frame;
    window.requestAnimationFrame = (cb) => {
      frame = cb;
      return 1;
    };
    window.advance = (ms) => {
      window.simTime += ms;
      frame(window.simTime);
    };
    window.simTime = 100;
    performance.now = () => window.simTime;
  });
  await host.goto(base + "/game");
  await host.waitForFunction(
    () => document.querySelector("#qr")?.naturalWidth > 0,
    null,
    { polling: 100 },
  );
  await host.addScriptTag({
    path: createRequire(import.meta.url).resolve("jsqr"),
  });
  const url = new URL(
    await host.evaluate(() => {
      const c = document.createElement("canvas");
      c.width = c.height = 320;
      const g = c.getContext("2d");
      g.drawImage(document.querySelector("#qr"), 0, 0, 320, 320);
      return jsQR(g.getImageData(0, 0, 320, 320).data, 320, 320).data;
    }),
  );
  url.host = new URL(base).host;
  const phone = await browser.newPage({
    viewport: { width: 390, height: 844 },
    ignoreHTTPSErrors: true,
  });
  await phone.goto(url.href);
  await phone.click("#touch");
  await host.waitForFunction(
    () => !document.querySelector("#phone").hidden,
    null,
    { polling: 100 },
  );
  const press = (id) =>
    host.evaluate((id) => document.getElementById(id).click(), id);
  const tick = (ms) => host.evaluate((ms) => window.advance(ms), ms);
  await host.screenshot({ path: ".cache/level-lobby.png" });
  await press("openMap");
  assert.ok(await host.isDisabled('[data-level="2"]'));
  await host.screenshot({ path: ".cache/map.png" });
  await press("closeMap");
  await phone.waitForSelector('#levels [data-level="2"]');
  assert.ok(await phone.isDisabled('#levels [data-level="2"]'));
  for (const touch of [false, true]) {
    if (touch) {
      await phone.click('#remote[data-action="start"]');
      await phone.click('#remote[data-action="skip"]');
      await host.waitForFunction(
        () => document.querySelector("#dialog").hidden,
        null,
        { polling: 50 },
      );
    } else {
      await press("keyboard");
      await tick(5001);
    }

    await tick(3001);
    if (touch) {
      await phone.waitForTimeout(150);
      await phone.locator("#right").hover();
      await phone.mouse.down();
      await phone.waitForTimeout(100);
    } else await host.keyboard.down("d");
    let x = 0;
    for (let k = 0; k < 12; k++) {
      for (const target of [
        k * 25 + 4.15,
        k * 25 + [17, 18, 15.6, 16.4][k % 4] - 1.35,
      ]) {
        while (x < target) {
          const ms = Math.max(17, Math.min(98, ((target - x) * 1000) / 8.5));
          await tick(ms);
          if (touch) await phone.waitForTimeout(14);
          const status = await host.evaluate(() => [
            +document.querySelector("#meters").dataset.position,
            document.querySelector("#reason").textContent,
            document.querySelector("#dialog").hidden,
          ]);
          assert.ok(status[2], JSON.stringify(status));
          x = status[0];
        }
        if (touch) {
          await phone.dispatchEvent("#jump", "pointerdown", { pointerId: 2 });
          await phone.waitForTimeout(75);
        } else await host.keyboard.press("Space");
      }
    }
    for (let i = 0; i < 20; i++) {
      await tick(100);
      if (touch) await phone.waitForTimeout(25);
    }
    if (touch) await phone.mouse.up();
    else await host.keyboard.up("d");
    const message = await host.innerText("#details");
    console.log(touch ? "touch" : "keyboard", message);
    assert.equal(await host.innerText("#reason"), "Ikan kembali!");
    assert.match(message, /300 m/);
    await host.waitForTimeout(1550);
    await host.screenshot({ path: ".cache/win.png" });
    if (touch) {
      await phone.click('#remote[data-action="retry"]');
      await host.waitForFunction(
        () => document.querySelector("#dialog").hidden,
        null,
        { polling: 50 },
      );
    } else await press("resume");
    assert.match(await host.innerText("#score"), /^0 poin/);
    await tick(3001);
    if (touch) {
      await phone.waitForTimeout(150);
      await tick(1501);
      assert.equal(await host.innerText("#reason"), "Periksa koneksi HP");
      await tick(15001);
      assert.ok(await host.isVisible("#switch"));
      await press("switch");
    }
    await tick(90001);
    assert.equal(await host.innerText("#reason"), "Waktu habis");
    await host.screenshot({ path: ".cache/lose.png" });
    await press("home");
  }
  await phone.click("#touch");
  await phone.click('#levels [data-level="2"]');
  await host.waitForFunction(
    () => document.querySelector("#openMap").textContent.includes("Kekacauan"),
    null,
    { polling: 100 },
  );
  await phone.waitForTimeout(300);
  await phone.screenshot({ path: ".cache/levels-phone.png" });
  await phone.click('#remote[data-action="start"]');
  await host.waitForFunction(
    () => document.querySelector("#film").classList.contains("market"),
    null,
    { polling: 100 },
  );
  await phone.click('#remote[data-action="skip"]');
  await host.waitForFunction(
    () => document.querySelector("#dialog").hidden,
    null,
    { polling: 100 },
  );
  await tick(3001);
  await phone.waitForTimeout(200);
  await tick(30);
  assert.match(await host.innerText("#meters"), /360 m/);
  await host.screenshot({ path: ".cache/pasar.png" });
  await phone.click('#remote[data-action="pause"]');
  await phone.click("#lobbyBtn");
  await host.waitForFunction(
    () => !document.querySelector("#lobby").hidden,
    null,
    { polling: 100 },
  );
  await host.reload();
  await host.waitForFunction(() => document.querySelector("#openMap"), null, {
    polling: 100,
  });
  await press("openMap");
  assert.ok(await host.isEnabled('[data-level="2"]'));
  await host.evaluate(() => document.querySelector('[data-level="2"]').click());
  await press("keyboard");
  await tick(5001);
  await tick(3001);
  await host.keyboard.down("d");
  let nextShot = 0;
  for (let frame = 0; frame < 1500; frame++) {
    const status = await host.evaluate(() => {
      const x = +document.querySelector("#meters").dataset.position,
        d = x % 30,
        k = Math.floor(x / 30),
        lip = 20 + (k % 3) * 0.35;
      if (
        (d >= 5.05 && d < 6.2) ||
        (k < 8 && ((d >= 11.35 && d < 13.9) || (d >= lip - 1.25 && d < lip)))
      ) {
        window.dispatchEvent(new KeyboardEvent("keydown", { code: "Space" }));
        window.dispatchEvent(new KeyboardEvent("keyup", { code: "Space" }));
      }
      window.advance(50);
      return { x, finished: !document.querySelector("#dialog").hidden };
    });
    if (status.x > [7, 128, 254][nextShot]) {
      await host.screenshot({ path: ".cache/market-" + nextShot + ".png" });
      nextShot++;
    }
    if (status.finished) break;
  }
  await host.keyboard.up("d");
  const marketResult = await host.innerText("#details");
  console.log(marketResult);
  assert.equal(await host.innerText("#reason"), "Ikan kembali!");
  assert.match(marketResult, /360 m/);
  assert.match(marketResult, /★★★/);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
