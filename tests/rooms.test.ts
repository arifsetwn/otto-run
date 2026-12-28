import { makeServer } from "../server/index";
import { io } from "socket.io-client";
import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
test(
  "F01 correct pairing, invalid code, duplicate phone, input isolation and cleanup",
  { timeout: 5000 },
  async (t) => {
    const { server, io: hub, tls } = makeServer();
    server.listen(0, "127.0.0.1");
    await once(server, "listening");
    const address = server.address();
    if (!address || typeof address === "string") throw Error();
    const [host, phone, other] = Array.from({ length: 3 }, () =>
      io((tls ? "https" : "http") + "://127.0.0.1:" + address.port, {
        rejectUnauthorized: false,
      }),
    );
    t.after(() => {
      for (const s of [host, phone, other]) s.disconnect();
      hub.close();
    });
    const room = await host.emitWithAck("room:create");
    assert.match(
      await other.emitWithAck("player:join", { ...room, code: "wrong" }),
      /salah/,
    );
    assert.match(
      await other.emitWithAck("player:join", { ...room, token: "wrong" }),
      /salah/,
    );
    let session = "";
    phone.on("session", (s) => (session = s));
    assert.equal(await phone.emitWithAck("player:join", room), null);
    assert.match(await other.emitWithAck("player:join", room), /sudah/);
    const log: number[] = [];
    host.on("player:axis", (p) => log.push(p.axis));
    const waitRound = new Promise<void>((resolve) =>
      phone.on("round", (id) => {
        if (id === "1") resolve();
      }),
    );
    host.emit("round", "1");
    await waitRound;
    const send = (axis: number, seq: number, roundId = "1") =>
      phone.emit("player:axis", { axis, seq, roundId });
    const ready = new Promise<void>((resolve) =>
      host.once("player:ready", () => resolve()),
    );
    send(0.2, 1);
    phone.emit("player:ready", true);
    await ready;
    send(2, 2);
    send(0.1, 3, "old");
    send(0.6, 4);
    send(0.3, 4);
    const tap = { action: "jump", seq: 1, roundId: "1" };
    let taps = 0;
    host.on("player:input", () => taps++);
    assert.equal(await phone.emitWithAck("player:input", tap), 1);
    phone.emit("player:input", tap);
    await new Promise((r) => setTimeout(r, 100));
    assert.deepEqual(log, [0.6]);
    assert.equal(taps, 1);
    assert.ok(session);
    const detached = new Promise<void>((resolve) =>
      host.once("player:connection", () => resolve()),
    );
    phone.disconnect();
    await detached;
    assert.match(await other.emitWithAck("player:join", room), /sudah/);
    phone.connect();
    assert.equal(
      await phone.emitWithAck("player:join", { ...room, session }),
      null,
    );
    phone.emit("player:ready", true);
    host.emit("round", "new");
    phone.emit("player:input", { ...tap, seq: 2 });
    await new Promise((resolve) => setTimeout(resolve, 100));
    assert.equal(taps, 1);
    const replaced = new Promise<void>((resolve) =>
      phone.once("disconnect", () => resolve()),
    );
    assert.equal(
      await other.emitWithAck("player:join", { ...room, session }),
      null,
    );
    await replaced;
    const closed = new Promise<void>((resolve) =>
      other.once("room:closed", resolve),
    );
    host.disconnect();
    await closed;
    phone.connect();
    assert.match(await phone.emitWithAck("player:join", room), /salah/);
  },
);
