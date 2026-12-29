import express from "express";
import { Server } from "socket.io";
import { randomInt, randomUUID } from "node:crypto";
import { networkInterfaces } from "node:os";
import { readFileSync, existsSync } from "node:fs";
import http from "node:http";
import https from "node:https";
import { pathToFileURL } from "node:url";

export function makeServer() {
  const app = express();
  const tls = existsSync("certs/key.pem");
  const server = tls
    ? https.createServer(
        {
          key: readFileSync("certs/key.pem"),
          cert: readFileSync("certs/cert.pem"),
        },
        app,
      )
    : http.createServer(app);
  const io = new Server(server, { maxHttpBufferSize: 4096 });
  const ip = Object.values(networkInterfaces())
    .flat()
    .find((n) => n?.family === "IPv4" && !n.internal)?.address;
  app.get("/health", (_, res) => {
    res
      .set("Cache-Control", "no-store")
      .status(existsSync("dist/index.html") ? 200 : 503)
      .json({ service: "otto-run" });
  });
  app.use(express.static("dist"));
  app.get(["/game", "/controller"], (_, res) =>
    res.sendFile("index.html", { root: "dist" }),
  );
  type Room = {
    host: string;
    phone?: string;
    session?: string;
    reserveUntil?: number;
    token: string;
    ready: boolean;
    round: string;
  };
  const rooms = new Map<string, Room>();
  io.on("connection", (socket) => {
    let code = "",
      seq: Record<string, number> = {},
      counts: Record<string, number> = {},
      start = Date.now();
    function limit(key: string, max: number) {
      if (Date.now() - start >= 1000) {
        start = Date.now();
        counts = {};
      }
      counts[key] = (counts[key] || 0) + 1;
      return counts[key] <= max;
    }
    socket.on("room:create", (ack) => {
      if (code || typeof ack !== "function") return;
      do {
        code = String(randomInt(100000, 1000000));
      } while (rooms.has(code));
      const token = randomUUID();
      rooms.set(code, { host: socket.id, token, ready: false, round: "" });
      ack({ code, token, ip });
    });
    socket.on("player:join", (data, ack) => {
      if (typeof ack !== "function" || code || !limit("join", 10)) return;
      const r = rooms.get(data?.code);
      if (!r || r.token !== data.token) return ack("Kode atau tautan salah");
      if (
        (r.phone || (r.reserveUntil ?? 0) > Date.now()) &&
        r.session !== data.session
      )
        return ack("Room sudah memiliki pemain");
      // A phone can reconnect before Socket.IO times out its old transport.
      // Only the same session may replace it. Drop any in-flight round first.
      if (r.phone) {
        const previous = io.sockets.sockets.get(r.phone);
        r.phone = undefined;
        r.ready = false;
        r.round = "";
        previous?.disconnect(true);
      }
      r.session = randomUUID();
      r.reserveUntil = 0;
      socket.emit("session", r.session);
      code = data.code;
      r.phone = socket.id;
      ack(null);
      io.to(r.host).emit("player:connection", true);
      socket.emit("round", r.round);
    });
    socket.on("round", (id) => {
      const r = rooms.get(code);
      if (r?.host !== socket.id || typeof id !== "string" || id.length > 64)
        return;
      r.round = id;
      if (r.phone) io.to(r.phone).emit("round", id);
    });
    socket.on("reset:controller", () => {
      const r = rooms.get(code);
      if (r?.host === socket.id && r.phone) {
        r.ready = false;
        io.to(r.phone).emit("reset:controller");
      }
    });
    socket.on("player:ready", (ok) => {
      const r = rooms.get(code);
      if (
        !r ||
        r.phone !== socket.id ||
        typeof ok !== "boolean" ||
        !limit("ready", 15)
      )
        return;
      r.ready = ok;
      io.to(r.host).emit("player:ready", ok);
    });
    socket.on("player:menu", (action) => {
      const r = rooms.get(code);
      if (
        r?.phone !== socket.id ||
        !r.ready ||
        !limit("menu", 6) ||
        ![
          "level1",
          "level2",
          "next",
          "start",
          "skip",
          "pause",
          "resume",
          "retry",
          "home",
        ].includes(action)
      )
        return;
      io.to(r.host).emit("player:menu", action);
    });
    socket.on("player:heartbeat", () => {
      const r = rooms.get(code);
      if (r?.phone === socket.id && limit("heartbeat", 16))
        io.to(r.host).volatile.emit("player:heartbeat");
    });
    socket.on("game:state", (p) => {
      const r = rooms.get(code);
      if (
        !r?.phone ||
        socket.id !== r.host ||
        !limit("state", 20) ||
        !p ||
        !Number.isInteger(p.hearts) ||
        p.hearts < 0 ||
        p.hearts > 3 ||
        !Number.isFinite(p.gap) ||
        !Number.isFinite(p.score) ||
        !Number.isFinite(p.remaining)
      )
        return;
      io.to(r.phone).emit("game:state", {
        level: p.level === 2 ? 2 : 1,
        stars: [0, 1].map((i) =>
          [1, 2, 3].includes(p.stars?.[i]) ? p.stars[i] : 0,
        ),
        next: p.next === true,
        boost: Number.isInteger(p.boost) ? p.boost : 0,
        hearts: p.hearts,
        gap: p.gap,
        score: p.score,
        remaining: p.remaining,
        screen: String(p.screen).slice(0, 12),
        phase: String(p.phase).slice(0, 40),
      });
    });
    let inputRound = "";
    for (const event of ["player:axis", "player:input"]) {
      socket.on(event, (p, ack) => {
        const r = rooms.get(code),
          axis = event === "player:axis";
        if (r && r.phone === socket.id && r.round !== inputRound) {
          inputRound = r.round;
          seq = {};
        }
        if (
          !r ||
          r.phone !== socket.id ||
          !r.ready ||
          !r.round ||
          p?.roundId !== r.round ||
          !Number.isSafeInteger(p.seq) ||
          p.seq <= (seq[event] ?? -1) ||
          !limit(event, axis ? 35 : 10)
        )
          return;
        if (
          axis
            ? !Number.isFinite(p.axis) || Math.abs(p.axis) > 1
            : p.action !== "jump"
        )
          return;
        seq[event] = p.seq;
        const out = io.to(r.host);
        if (axis) out.volatile.emit(event, { roundId: r.round, axis: p.axis });
        else {
          out.emit(event, { roundId: r.round });
          if (typeof ack === "function") ack(p.seq);
        }
      });
    }
    socket.on("disconnect", () => {
      const r = rooms.get(code);
      if (!r) return;
      if (r.host === socket.id) {
        rooms.delete(code);
        if (r.phone) io.to(r.phone).emit("room:closed");
      } else if (r.phone === socket.id) {
        r.phone = undefined;
        r.round = "";
        r.reserveUntil = Date.now() + 15000;
        r.ready = false;
        io.to(r.host).emit("player:connection", false);
      }
    });
  });
  return { server, io, tls };
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const { server, tls } = makeServer();
  const port = Number(process.env.PORT || 3080);
  server.listen(port, () =>
    console.log(`Otto Run ${tls ? "https" : "http"}://localhost:${port}/game`),
  );
}
