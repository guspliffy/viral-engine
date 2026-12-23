// Gate board of the girl (A3): every pose over its whole range, for limbgate / headcheck only (no render).   node tools/svg2d/limbgate.mjs tools/svg2d/lib/folklore/cast/say-girl-board.mjs
import * as SY from "../../legend-say-look.mjs";
import { girl, ease } from "./say-girl.mjs";
import { doll } from "./say-doll.mjs";
const S = [];
const add = (id, dur, f) => { const at = S.length ? S[S.length - 1].end : 0; S.push({ id, at, end: at + dur, f }); };
const G = (pose, st, hd) => (t, u) => girl(pose, { t, ...(typeof st === "function" ? st(u, t) : st) }, typeof hd === "function" ? hd(u, t) : hd).svg;
const R = { x: 540, y: 960, k: 470 };
add("lie", 2, G("lie", (u) => ({ ...R, peek: u }), { expr: "wide" })); add("hug", 2, G("sit", R, (u) => ({ expr: "knows", yaw: 40 * u - 20 })));
add("mouth", 2, G("sit", (u) => ({ ...R, arms: { from: "hug", to: "mouth", u } }), { expr: "hush" })); add("reach", 2, G("sit", (u) => ({ ...R, arms: { from: "hug", to: "reach", u } }), { expr: "hope" }));
add("off", 2, G("sit", (u) => ({ ...R, off: u }), { expr: "shout" })); add("shout", 2, G("sit", (u) => ({ ...R, off: 1, arms: { from: "free", to: "shout", u } }), { expr: "shout" }));
add("between", 2, G("between", (u) => ({ x: 572, y: 945, k: 270, arms: { from: "hug", to: "brave", u } }), { expr: "uneasy" }));
add("climbB", 2, G("climb", (u) => ({ x: 540, y: 1150, k: 330, u, armR: [640, 560] }), {})); add("climbF", 2, G("climb", (u) => ({ x: 572, y: 945, k: 270, u, view: "front" }), { expr: "brave" }));
add("push", 2, (t, u) => { const w = 6 * Math.sin(t * 20), d = doll({ pose: "jaw", k: 350, neck: [600, 890 + w], hem: [835, 895 + w], teeth: [[640, 905], [682, 925], [724, 930], [766, 918], [806, 890]], jaw: u, t }); return girl("push", { x: 330, y: 1060, k: 350, t, armL: d.at.handL, armR: d.at.handR }, { expr: "brave" }).svg + d.svg; });
add("count", 2, G("count", { x: 300, y: 1330, k: 300 }, { expr: "shout" })); add("held", 2, G("held", { x: 500, y: 900, k: 300 }, { expr: "relief" })); add("ash", 2, G("ash", (u) => ({ x: 120, y: 700, k: 420, armR: [540, 1080 - 60 * u] }), { expr: "ask" }));
add("run", 2, G("run", (u, t) => ({ x: 300 + 200 * u, y: 1160, k: 262, phase: u * 5, u: ease((u - .7) / .3) }), { expr: "hope" })); add("st9b", 2, G("stand9", { x: 470, y: 1500, k: 360 }, { expr: "ask" })); add("st9f", 2, G("stand9", { x: 210, y: 1270, k: 330, turn: "front" }, (u) => ({ expr: "no", yaw: 40 + 14 * Math.sin(u * 12) })));
export const TIMELINE = S.map(({ id, at, end }) => ({ id, at, end })), DUR = S[S.length - 1].end;
export function draw(t) { SY.resetIds(); SY.mood("amber"); const s = S.find((q) => t >= q.at && t < q.end) ?? S[S.length - 1]; return `<svg viewBox="0 0 1080 1920">${s.f(t - s.at, Math.min(1, Math.max(0, (t - s.at) / (s.end - s.at))))}</svg>`; }
