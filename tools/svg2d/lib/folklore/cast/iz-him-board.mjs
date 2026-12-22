// The gates' proof board of the husband (A3): every pose through its range, one shot each (armcheck, handcheck, legcheck, headcheck read it; nothing renders it).
//   node tools/svg2d/limbgate.mjs tools/svg2d/lib/folklore/cast/iz-him-board.mjs --lib tools/svg2d/lib/folklore/cast/iz-him.mjs --lib tools/svg2d/lib/folklore/cast/iz-hands.mjs
import * as IZ from "../../legend-iz-look.mjs";
import * as IP from "../../legend-iz-plan.mjs";
import { him } from "./iz-him.mjs";
const V = IP.VIEWS, hb = (v) => ({ x: v[0], y: v[1], k: v[2] }), S = [
  ["kiss", "blue", () => ({ ...hb(V.KISS.him), head: { yaw: 32, roll: -4 } })], ["palm", "blue", () => ({ ...hb(V.PALM.him), head: { yaw: 24, roll: 8 } })], ["neck", "blue", () => ({ ...hb(V.SNIFF.him), head: { yaw: 30 } })],
  ["sit", "blue", () => ({ ...hb(V.RICE.him), head: { yaw: 30 } })], ["lift", "blue", () => ({ ...hb(V.BITE.him), head: { yaw: 40 }, armR: { grip: V.BITE.rice } })], ["bust", "blue", (u) => ({ ...hb(V.SMILE.him), head: { yaw: 8, expr: { from: "smile", to: "frozen", u } } })],
  ["feel", "blue", () => ({ ...hb(V.SNAP.A.him), head: { yaw: 130 } })], ["fist", "blue", () => ({ ...hb(V.SNAP.B.him), head: { yaw: -20 } })], ["glow", "blue", () => ({ ...hb(V.GLOW.him), head: { yaw: 60 }, armR: { grip: V.GLOW.tooth } })],
  ["squeeze", "flame", (u) => ({ headAt: V.GAP.him.slice(0, 2), k: 230, u })], ["stand", "flame", () => ({ headAt: V.HALL.him.slice(0, 2), k: 230, armR: { grip: V.HALL.flame } })], ["take", "flame", () => ({ ...hb(V.HANDS.A.him), head: { yaw: 60 }, armR: { to: V.HANDS.A.meet } })],
  ["blow", "flame", () => ({ ...hb(V.LIPS.him), head: { yaw: 38 }, armR: { grip: V.LIPS.flame } })], ["stepBack", "flame", (u) => ({ x: V.STEP.foot[0], y: V.STEP.foot[1], k: 520, u })], ["runFront", "blue", (u, t) => ({ headAt: V.HUNT.him.slice(0, 2), k: 250, t })], ["runUp", "blue", (u, t) => ({ headAt: V.SLOPE.him.slice(0, 2), k: 250, t, hands: IZ.clamp(u * 3), caught: IZ.clamp(u * 4 - 3) })],
  ["fall", "day", (u) => ({ x: 560, y: 1560, k: 200, u })], ["kick", "day", (u) => ({ headAt: V.ROCK.him.slice(0, 2), k: 210, u, flip: true })], ["lookDown", "day", () => ({ ...hb(V.FACEGAP.him), head: { yaw: -50 } })], ["push", "day", (u) => ({ headAt: V.PUSH.B.him.slice(0, 2), k: 260, u, flip: true })],
  ["shout", "valley", () => ({ ...hb(V.SHOUT.him), head: { yaw: -30 } })], ["breathe", "home", () => ({ ...hb(V.TEETH.him), head: { yaw: 30 }, age: 1 })], ["kneelHome", "hflame", () => ({ ...hb(V.OFFER.him), head: { yaw: 48 }, age: 1, armR: { to: V.OFFER.hand } })]];
const L = 1.2;
export const TIMELINE = S.map(([p], i) => ({ id: `S${String(i + 1).padStart(2, "0")}`, name: p, at: i * L, end: (i + 1) * L }));
export const DUR = S.length * L;
export function draw(t) { const i = Math.min(S.length - 1, Math.max(0, Math.floor(t / L + 1e-6))), [p, m, f] = S[i], u = Math.min(1, t / L - i); IZ.resetIds(); IZ.mood(m); const q = him(p, { t, light: { kind: m === "blue" || m === "home" || m === "valley" ? "blue" : m === "day" ? "day" : "flame" }, ...f(u, t) }); return `<rect width="1080" height="1920" fill="${IZ.M.rock}"/>` + q.back + q.front + q.hands; }
export default { TIMELINE, DUR, draw };
