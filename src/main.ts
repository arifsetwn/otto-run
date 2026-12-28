import "@fontsource-variable/epilogue";
import "./style.css";
import { io } from "socket.io-client";
export const socket = io({ autoConnect: false });
export const el = (id: string) => document.getElementById(id)!;
export const main = document.querySelector("main")!;
if (location.pathname.startsWith("/controller"))
  import("./phone").then((m) => m.setup());
else import("./host").then((m) => m.setup());
