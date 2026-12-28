import QRCode from "qrcode";
import { socket, main, el } from "./main";
import { dt, names, zone } from "./physics";
import { freshAxis } from "./tilt";
import { scene } from "./scene";
import { Mission, better, reasons, type RecordRun } from "./mission";
import { Sound } from "./sound";
export function setup() {
  main.innerHTML = `<section id="lobby">
<div class="brand"><small>★ &nbsp; PETUALANGAN OTTO &nbsp; ★</small><h1>OTTO<br><em>RUN</em></h1>
<button id="keyboard" class="gold">▶ &nbsp; Main dengan keyboard</button>
<p>A / D &nbsp; Bergerak &nbsp; · &nbsp; Spasi &nbsp; Lompat</p></div>
<img class="hero" src="/otto.svg" alt="Otto melompat">
<aside><img id="qr" alt="QR"><div><b id="status">Hubungkan HP</b><p id="code">Membuat room…</p><button id="phone" hidden class="gold">▶ Main dengan HP</button><button id="edit">Alamat LAN</button></div></aside>
<select id="track" aria-label="Pilih lintasan"><option value="0">Lintasan 1 · Pagi</option><option value="1">Lintasan 2 · Madu</option><option value="2">Lintasan 3 · Sejuk</option><option value="3">Lintasan 4 · Senja</option></select>
<button id="full" aria-label="Layar penuh">⛶</button></section>
<section hidden id="play"><div class="hud"><b id="zone"></b><progress max="300" id="progress"></progress><b id="meters"></b><button id="mute">Suara</button><button id="pause" aria-label="Jeda">Ⅱ</button></div>
<div class="stats"><span id="life"></span><span id="time"></span><span id="score"></span><span id="chase"></span></div>
<div id="cue" hidden></div><div id="lesson" hidden></div></section>
<section id="dialog" hidden><div class="pad"><div id="film" hidden><img src="/otto.svg" class="otto"><img src="/cicit.svg" class="mouse"><img src="/fish.svg" class="meal"></div>
<h2 id="reason"></h2><div id="details"></div>
<div id="mixer" hidden><label>Musik <input type="range" id="music" value="45" min="0" max="100"><output id="musicValue">45%</output></label>
<label>Efek suara <input type="range" id="fx" value="75" min="0" max="100"><output id="fxValue">75%</output></label></div><button class="gold" id="resume">Lanjut</button> <button id="switch" hidden>Pakai keyboard</button> <button id="home">Lobi</button></div></section>`;
  const sound = new Sound();
  for (const channel of ["music", "fx"] as const) {
    const slider = el(channel) as HTMLInputElement;
    slider.oninput = () => {
      sound.setVolume(channel, +slider.value);
      el(channel + "Value").textContent = slider.value + "%";
    };
    if (channel === "fx") slider.onchange = () => sound.play("crumb");
  }
  const track = el("track") as HTMLSelectElement;
  let best: RecordRun | undefined,
    heartbeat = 0,
    grace = 0,
    serial = 0,
    until = 0,
    prior = "",
    cueUntil = 0,
    previousCount = 0;
  let state = "lobby",
    mobile = false,
    ready = false,
    axis = 0,
    at = 0,
    round = "",
    code = "",
    token = "",
    base = "",
    run = new Mission();
  let view: ReturnType<typeof scene> | undefined;
  const keys = new Set<string>();
  function qr() {
    const url = new URL("/controller", base);
    url.searchParams.set("code", code);
    url.searchParams.set("token", token);
    QRCode.toDataURL(url.href, { margin: 2, width: 320 }).then(
      (src) => ((el("qr") as HTMLImageElement).src = src),
    );
  }
  socket.on("connect", () =>
    socket.emit(
      "room:create",
      (r: { ip: string; code: string; token: string }) => {
        code = r.code;
        token = r.token;
        status(false, "Hubungkan HP");
        const url = new URL(location.origin);
        if (
          ["localhost", "127.0.0.1", "0.0.0.0"].includes(url.hostname) &&
          r.ip
        )
          url.hostname = r.ip;
        base = url.origin;
        el("code").textContent = "Room " + code;
        qr();
      },
    ),
  );
  el("edit").onclick = () => {
    const value = prompt("Alamat server Otto Run yang bisa dibuka HP", base);
    if (!value) return;
    try {
      const u = new URL(value);
      if (!["http:", "https:"].includes(u.protocol)) throw Error();
      base = u.origin;
      qr();
    } catch {
      alert("Alamat tidak valid");
    }
  };
  el("full").onclick = () =>
    document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen();
  function status(ok: boolean, label: string) {
    ready = ok;
    el("status").textContent = label;
    el("phone").hidden = !ok;
    if (!mobile) return;
    if (!ok) {
      pause(label);
      if (state === "paused" && !grace) grace = performance.now() + 15000;
    } else {
      heartbeat = performance.now();
      grace = 0;
    }
    if (state === "paused" || state === "done") el("resume").hidden = !ready;
  }
  socket.on("disconnect", () => status(false, "Server terputus"));
  socket.on("player:connection", (ok) =>
    status(false, ok ? "Pilih kontrol di HP" : "HP terputus"),
  );
  socket.on("player:ready", (ok) =>
    status(ok, ok ? "HP siap" : "Pilih kontrol di HP"),
  );
  socket.on("player:heartbeat", () => (heartbeat = performance.now()));
  const playing = () => state === "play" || state === "practice";
  socket.on("player:axis", (p) => {
    if (mobile && ready && playing() && p.roundId === round) {
      axis = p.axis;
      at = performance.now();
    }
  });
  socket.on("player:input", (p) => {
    if (mobile && ready && playing() && p.roundId === round) run.jump();
  });
  function input(on: boolean) {
    keys.clear();
    axis = 0;
    at = performance.now();
    run.pause();
    round = mobile && on ? String(++serial) : "";
    if (socket.connected) socket.emit("round", round);
  }
  function dialog(title: string, button: string, film = "", detail = "") {
    el("mixer").hidden = state !== "paused";
    el("dialog").hidden = false;
    el("film").className = film;
    el("film").hidden = !film;
    el("reason").textContent = title;
    el("resume").textContent = button;
    el("details").textContent = detail;
    el("resume").hidden = mobile && !ready && state !== "intro";
    el("switch").hidden = true;
    el("home").hidden = state === "intro";
  }
  function start(hp: boolean, retry = false) {
    if (hp && !ready) return;
    sound.unlock();
    sound.stop();
    sound.background(0.6);
    mobile = hp;
    grace = 0;
    cueUntil = 0;
    run = new Mission(+track.value);
    el("lobby").hidden = true;
    el("play").hidden = false;
    el("play").dataset.track = track.value;
    view ??= scene(el("play"));
    view.render(run, 0);
    hud();
    el("lesson").hidden = el("cue").hidden = true;
    if (retry) return countdown();
    state = "intro";
    until = performance.now() + 5000;
    dialog(
      "Cicit mencuri ikan Otto!",
      "Lewati",
      "steal",
      "Kejar sampai atap. Dekati Cicit hingga 3 m atau kurang saat finis.",
    );
  }
  function practice() {
    last = performance.now();
    state = "practice";
    sound.background(0.65);
    el("dialog").hidden = true;
    input(true);
    el("lesson").hidden = false;
    el("lesson").innerHTML =
      "<b>Latihan bebas</b> · " +
      (mobile
        ? "Miringkan HP atau tekan ◀ ▶ · LOMPAT"
        : "A / D untuk bergerak · Spasi untuk lompat") +
      '<br>Ambil bintang remah dan lompat sebelum tanda bahaya. <button id="go" class="gold">Mulai</button>';
  }
  function countdown() {
    input(false);
    run = new Mission(+track.value);
    el("dialog").hidden = el("lesson").hidden = el("cue").hidden = true;
    state = "count";
    sound.background(0.3);
    until = performance.now() + 3000;
    previousCount = 0;
    view!.render(run, 0);
    hud();
  }
  function pause(reason = "Jeda") {
    if (!playing() && state !== "count" && state !== "intro") return;
    prior = state;
    state = "paused";
    sound.stop(true);
    input(false);
    dialog(reason, "Lanjut");
  }
  function resume() {
    if (mobile && !ready) return;
    sound.unlock();
    if (prior === "intro") return start(mobile);
    if (prior === "count") return countdown();
    if (prior === "practice") return practice();
    state = "play";
    sound.background(1);
    el("dialog").hidden = true;
    input(true);
    last = performance.now();
  }
  function finish() {
    if (state !== "play" || !run.result) return;
    state = "done";
    sound.stop();
    input(false);
    const record = run.record;
    if (better(record, best)) best = record;
    sound.play(record.won ? "win" : "lose");
    dialog(
      reasons[run.result],
      "Main lagi",
      record.won ? "won" : "lost",
      [
        record.score +
          " poin · " +
          Math.floor(run.best) +
          " m · " +
          run.taken.size +
          " remah",
        run.hearts +
          " hati · " +
          (run.ticks / 60).toFixed(1) +
          " detik · Cicit " +
          run.gap.toFixed(1) +
          " m",
        "Rekor sesi " +
          best!.score +
          " poin" +
          (best!.won ? " · " + (best!.ticks / 60).toFixed(1) + " detik" : ""),
      ].join("\n"),
    );
  }
  el("home").onclick = () => {
    if (mobile && socket.connected)
      socket.emit("game:state", {
        phase: "Lobi",
        hearts: 3,
        score: 0,
        gap: 18,
        remaining: 90,
      });
    input(false);
    mobile = false;
    state = "lobby";
    sound.stop();
    grace = 0;
    el("play").hidden = el("dialog").hidden = true;
    el("lobby").hidden = false;
  };
  el("keyboard").onclick = () => start(false);
  el("phone").onclick = () => start(true);
  el("pause").onclick = () => pause();
  el("resume").onclick = () => {
    if (state === "intro") practice();
    else if (state === "done") start(mobile, true);
    else resume();
  };
  el("switch").onclick = () => {
    mobile = false;
    grace = 0;
    resume();
  };
  el("lesson").onclick = (e) => {
    if ((e.target as HTMLElement).id === "go") countdown();
  };
  el("mute").onclick = () => {
    sound.muted = !sound.muted;
    el("mute").textContent = sound.muted ? "Senyap" : "Suara";
    el("mute").setAttribute("aria-pressed", String(sound.muted));
    if (!sound.muted) {
      sound.unlock();
      sound.play("tick");
    }
  };
  window.onkeydown = (e) => {
    if (e.repeat || state === "lobby") return;
    if (e.code === "Escape") {
      if (state === "paused" && (!mobile || ready)) resume();
      else pause();
      return;
    }
    if (!playing() || mobile) return;
    if (e.code === "Space") {
      e.preventDefault();
      run.jump();
    }
    keys.add(e.code);
  };
  window.onkeyup = (e) => keys.delete(e.code);
  window.onblur = () => keys.clear();
  document.onvisibilitychange = () => {
    if (document.hidden) {
      pause();
      sound.stop(true);
    }
  };
  function hud() {
    el("zone").textContent = names[zone(run.x)];
    el("meters").dataset.position = String(run.x);
    el("meters").textContent = Math.floor(run.best) + " / 300 m";
    (el("progress") as HTMLProgressElement).value = run.best;
    el("life").textContent =
      "♥".repeat(run.hearts) + "♡".repeat(3 - run.hearts);
    el("score").textContent = run.score + " poin · ★ " + run.taken.size;
    el("time").textContent = Math.ceil(run.remaining) + " dtk";
    el("chase").textContent =
      (run.best >= 275 ? "Finis · " : "") +
      (run.gap <= 3 ? "Siap tangkap! " : "Cicit → ") +
      run.gap.toFixed(1) +
      " m";
  }
  function cue(message: string) {
    el("cue").textContent = message;
    el("cue").hidden = false;
    cueUntil = performance.now() + 650;
  }
  let lastSqueak = 0;
  let last = performance.now(),
    acc = 0;
  function frame(now: number) {
    const elapsed = Math.max(0, (now - last) / 1000),
      delta = Math.min(0.1, elapsed);
    last = now;
    if (state === "paused" && mobile) {
      const left = Math.max(0, Math.ceil((grace - now) / 1000));
      el("details").textContent = ready
        ? "HP siap. Tekan Lanjut."
        : left
          ? "Sambungkan dan pilih kontrol lagi · " + left + " detik"
          : "Gunakan keyboard atau kembali ke lobi.";
      el("switch").hidden = ready || left > 0;
    }
    if (state === "intro" && now >= until - 2300 && lastSqueak !== until) {
      lastSqueak = until;
      sound.play("squeak");
    }
    if (state === "intro" && now >= until) practice();
    if (state === "count") {
      const n = Math.ceil((until - now) / 1000);
      if (n > 0 && previousCount !== n) {
        sound.play("tick");
        previousCount = n;
        cue(String(n));
      }
      if (n <= 0) {
        state = "play";
        acc = 0;
        input(true);
        sound.background(1);
        sound.play("go");
        cue("Kejar Cicit!");
        requestAnimationFrame(frame);
        return;
      }
    }
    if (state !== "count" && now > cueUntil) el("cue").hidden = true;
    if (playing()) {
      if (mobile && (now - at > 1500 || now - heartbeat > 1500)) {
        status(false, "Periksa koneksi HP");
        if (socket.connected) socket.emit("reset:controller");
        requestAnimationFrame(frame);
        return;
      }
      const dir = mobile
        ? freshAxis(axis, now - at)
        : Number(keys.has("KeyD") || keys.has("ArrowRight")) -
          Number(keys.has("KeyA") || keys.has("ArrowLeft"));
      const practiceMode = state === "practice";
      const oldBest = run.best,
        oldFalls = run.falls,
        oldTime = Math.ceil(run.remaining);
      const oldHearts = run.hearts,
        oldTaken = run.taken.size;
      acc += elapsed;
      const ticks = Math.floor(acc / dt);
      acc -= ticks * dt;
      // Bound physics catch-up on a slow frame without extending the deadline.
      if (!practiceMode && ticks > 6) run.advanceClock(ticks - 6);
      for (let i = 0; i < Math.min(6, ticks) && !run.result; i++) {
        const before = run.vy,
          wasAirborne = !run.ground;
        run.step(dir);
        if (run.vy > 7 && before <= 0) sound.play("jump");
        if (wasAirborne && run.ground && !run.recovery && before < -2)
          sound.play("land");
        if (practiceMode) {
          run.ticks = 0;
          run.idle = 0;
          run.gap = 18;
          if (run.x >= 14) run = new Mission(+track.value);
        }
      }
      if (oldHearts > run.hearts) {
        sound.play(run.falls > oldFalls ? "fall" : "hit");
        cue("−1 hati · +6 m");
      }
      if (run.taken.size > oldTaken) {
        sound.play("crumb");
        cue("+100 · −2 m");
      }
      if (!practiceMode && !run.result) {
        const seconds = Math.ceil(run.remaining);
        if (oldBest < 275 && run.best >= 275) sound.play("final");
        else if (zone(run.best) !== zone(oldBest)) sound.play("zone");
        else if (seconds < oldTime && seconds <= 5) sound.play("warning");
      }
      view!.render(run, delta);
      hud();
      if (run.result) finish();
    }
    requestAnimationFrame(frame);
  }
  setInterval(() => {
    if (!socket.connected) return;
    if (!mobile) {
      return;
    }
    const phase =
      state === "play"
        ? "Kejar Cicit"
        : state === "practice"
          ? "Latihan"
          : state === "paused"
            ? "Jeda"
            : state === "done" && run.result
              ? reasons[run.result]
              : "Bersiap";
    socket.emit("game:state", {
      phase,
      hearts: run.hearts,
      gap: run.gap,
      remaining: run.remaining,
      score: run.score,
    });
  }, 150);
  requestAnimationFrame(frame);
  socket.connect();
}
