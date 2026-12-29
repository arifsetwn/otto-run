import { socket, main, el } from "./main";
import { Tilt, roll } from "./tilt";
import { levelChoices, showLevels, rating } from "./adventure";
export function setup() {
  main.innerHTML = `<section class="phone"><div class="pad">
<strong>OTTO RUN</strong> · <span id="code"></span>
<p id="msg">Menghubungkan…</p>
<div id="options" hidden><button id="sensor">Kalibrasi</button> <button id="touch">Tombol sentuh</button>
<p id="guide">Pegang HP dalam posisi nyaman dan datar, lalu pilih kalibrasi untuk memakai sensor.</p>
<label id="sensitivity">Sensitivitas <input type="range" id="gain" min=".7" max="1.5" step=".1" value="1"> <output id="value">1×</output></label>
<div id="levels" hidden>${levelChoices()}</div><button id="next" hidden>Ke pasar →</button><p id="live"></p><div id="commands" hidden><button class="gold" id="remote" hidden></button><button id="lobbyBtn" hidden>Lobi</button></div>
<div class="meter" id="meter" hidden><i id="marker"></i></div>
<div class="keys" id="keys" hidden><button id="left" aria-label="Kiri">◀</button><button id="right" aria-label="Kanan">▶</button><button id="jump" class="gold">LOMPAT</button></div></div>
<button id="retry" hidden>Coba lagi</button></div></section>`;
  const params = new URLSearchParams(location.search);
  const msg = (s: string) => (el("msg").textContent = s);
  el("code").textContent = params.get("code");
  let mode = "off",
    axis = 0,
    last = 0,
    seq = 0,
    round = "",
    generation = 0,
    joined = false;
  const tilt = new Tilt(),
    gain = el("gain") as HTMLInputElement;
  gain.oninput = () => (el("value").textContent = gain.value + "×");
  let samples: number[] = [];
  const held = new Map<number, number>();
  const menu = new Map([
    ["lobby", ["start", "▶ Mulai permainan"]],
    ["intro", ["skip", "Lewati intro"]],
    ["play", ["pause", "Ⅱ Jeda"]],
    ["paused", ["resume", "▶ Lanjut"]],
    ["done", ["retry", "Main lagi"]],
  ]);
  let screenName = "";
  function controls() {
    const action = menu.get(screenName);
    const playing = screenName === "play" || screenName === "count";
    el("keys").hidden = !ready() || !playing;
    el("sensitivity").hidden = mode === "touch" || playing;
    el("meter").hidden = mode !== "tilt";
    el("commands").hidden = !ready() || !action;
    el("lobbyBtn").hidden = screenName !== "done" && screenName !== "paused";
    el("remote").hidden = !action;
    el("remote").className = screenName === "play" ? "" : "gold";
    el("remote").textContent = action?.[1] ?? "";
    el("remote").dataset.action = action?.[0] ?? "";
    el("levels").hidden = !ready() || screenName !== "lobby";
    el("next").hidden = true;
    el("live").hidden = !ready() || screenName === "lobby";
  }
  function command(action?: string) {
    if (action && ready() && joined && socket.connected)
      socket.emit("player:menu", action);
  }
  el("levels")
    .querySelectorAll<HTMLButtonElement>(".stop")
    .forEach((b, i) => (b.onclick = () => command("level" + (i + 1))));
  el("next").onclick = () => command("next");
  el("remote").onclick = () => command(el("remote").dataset.action);
  el("lobbyBtn").onclick = () => command("home");
  function change(next: string, message: string) {
    generation++;
    axis = 0;
    held.clear();
    mode = next;
    samples = [];
    msg(message);
    el("guide").hidden = next === "touch" || next === "tilt";
    el("sensor").textContent =
      next === "tilt" ? "Kalibrasi ulang" : "Kalibrasi";
    for (const id of ["left", "right"]) el(id).hidden = next !== "touch";
    controls();
    if (joined && socket.connected) socket.emit("player:ready", ready());
  }
  function ready() {
    return mode === "tilt" || mode === "touch";
  }
  const storageKey = "otto-" + params.get("code");
  socket.on("session", (id) => sessionStorage.setItem(storageKey, id));
  let hearts = 3,
    score = 0;
  socket.on("game:state", (p) => {
    if (screenName !== p.screen) {
      screenName = p.screen;
      controls();
    }
    if (screenName === "lobby") showLevels(el("levels"), p.level, p.stars);
    el("next").hidden = !ready() || !p.next;
    el("live").textContent = !["play", "paused", "done"].includes(screenName)
      ? p.phase
      : p.phase +
        " · " +
        "♥".repeat(p.hearts) +
        " · " +
        p.gap.toFixed(1) +
        " m · " +
        Math.ceil(p.remaining) +
        " dtk · " +
        p.score +
        " poin" +
        (screenName === "done"
          ? " · Rekor " + rating(p.stars[p.level - 1])
          : "") +
        (p.boost ? " ⚡ " + p.boost + " dtk" : "");
    if (
      navigator.vibrate &&
      p.phase === "Kejar Cicit" &&
      document.visibilityState === "visible"
    ) {
      if (p.hearts < hearts) navigator.vibrate([45, 35, 45]);
      else if (p.score - score >= 100) navigator.vibrate(18);
    }
    hearts = p.hearts;
    score = p.score;
  });
  setInterval(() => {
    if (joined && socket.connected) socket.volatile.emit("player:heartbeat");
  }, 100);
  function join() {
    el("retry").hidden = true;
    socket.emit(
      "player:join",
      {
        code: params.get("code"),
        token: params.get("token"),
        session: sessionStorage.getItem(storageKey),
      },
      (err: string) => {
        if (err) {
          msg(err);
          el("retry").hidden = false;
          return;
        }
        joined = true;
        el("options").hidden = false;
        change("off", "Terhubung · Pilih kontrol");
      },
    );
  }
  el("retry").onclick = join;
  socket.on("connect", join);
  socket.on("round", (id) => {
    round = id;
    seq = 0;
    held.clear();
    axis = 0;
  });
  function lost() {
    joined = false;
    screenName = "";
    el("live").textContent = "";
    round = "";
    el("options").hidden = true;
    change("off", "Koneksi terputus. Pindai ulang jika room berubah.");
  }
  socket.on("reset:controller", () =>
    change("off", "Pilih ulang kontrol untuk lanjut"),
  );
  socket.on("disconnect", lost);
  socket.on("room:closed", () => {
    lost();
    socket.disconnect();
  });
  el("touch").onclick = () => change("touch", "Kontrol sentuh siap");
  const angle = () =>
    screen.orientation?.angle ?? Number((window as any).orientation ?? 0);
  function rotate() {
    if (["tilt", "sampling", "asking"].includes(mode))
      change("off", "Layar berputar. Kalibrasi ulang.");
  }
  screen.orientation?.addEventListener("change", rotate);
  window.addEventListener("orientationchange", rotate);
  window.addEventListener("deviceorientation", (e) => {
    if (e.beta == null || e.gamma == null || !Number.isFinite(e.beta + e.gamma))
      return;
    last = performance.now();
    const v = roll(e.beta, e.gamma, angle());
    if (mode === "sampling") samples.push(v);
    if (mode === "tilt") axis = tilt.update(v, last, +gain.value);
  });
  el("sensor").onclick = async () => {
    change("asking", "Izinkan sensor gerak");
    const id = generation;
    try {
      if (!isSecureContext || !window.DeviceOrientationEvent) throw Error();
      const api = DeviceOrientationEvent as typeof DeviceOrientationEvent & {
        requestPermission?: () => Promise<string>;
      };
      if (
        api.requestPermission &&
        (await api.requestPermission()) !== "granted"
      )
        throw Error();
      if (id !== generation) return;
      mode = "sampling";
      msg("Tahan posisi netral…");
      const begin = performance.now();
      function finish() {
        if (generation !== id) return;
        if (!samples.length && performance.now() - begin < 1500) {
          setTimeout(finish, 100);
          return;
        }
        if (!samples.length)
          return change("touch", "Sensor tidak terbaca · Mode sentuh aktif");
        tilt.reset(samples, performance.now());
        change(
          "tilt",
          samples.length === 1
            ? "Siap · Satu sampel"
            : "Siap · Miringkan HP untuk berlari",
        );
      }
      setTimeout(finish, 250);
    } catch {
      if (id === generation)
        change("touch", "Sensor perlu HTTPS dan izin · Mode sentuh aktif");
    }
  };
  for (const [id, dir] of [
    ["left", -1],
    ["right", 1],
  ] as const) {
    const key = el(id);
    key.onpointerdown = (e) => {
      if (mode !== "touch") return;
      key.setPointerCapture(e.pointerId);
      held.set(e.pointerId, dir);
      axis = dir;
    };
    key.onlostpointercapture =
      key.onpointerup =
      key.onpointercancel =
        (e) => {
          held.delete(e.pointerId);
          axis = [...held.values()].at(-1) ?? 0;
        };
  }
  el("jump").onpointerdown = () => {
    if (socket.connected && ready() && round)
      socket
        .timeout(500)
        .emit(
          "player:input",
          { action: "jump", roundId: round, seq: ++seq },
          () => {},
        );
  };
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && joined)
      change("off", "Pilih ulang kontrol untuk lanjut");
  });
  setInterval(() => {
    const age = performance.now() - last;
    if (mode === "tilt" && age > 1500)
      change("off", "Sensor berhenti. Kalibrasi ulang.");
    if (mode === "tilt" && age > 250) axis = 0;
    el("marker").style.left = 50 + axis * 47 + "%";
    if (ready() && round && socket.connected)
      socket.volatile.emit("player:axis", { axis, seq: ++seq, roundId: round });
  }, 40);
  socket.connect();
}
