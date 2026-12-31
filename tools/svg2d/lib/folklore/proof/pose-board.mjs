// Proof of the pose library (21 Dec 2026): stock/run.mjs (running from every side), stock/pairs.mjs (two people), stock/poses.mjs. Bank sets, full 1080 x 1920 frames.
//   RUN=old draws the three run shots with the old A.run (for the side-by-side clip); default: the new run
//   node tools/svg2d/limbgate.mjs tools/svg2d/lib/folklore/proof/pose-board.mjs   (and headcheck, contactcheck; armcheck, legcheck --every 0.1)
import { logSurface } from "../../contacts.mjs";
import { resetIds } from "../stock/stock.mjs";
import { drawLayered } from "../stock/layers.mjs";
import { preset } from "../stock/presets.mjs";
import { actor, play } from "../stock/actions.mjs";
import { live } from "../stock/life.mjs";
import { byId } from "../sets/bank/index.mjs";
import { dressSet, castShadow, lightRoom, motes, mist } from "../finish.mjs";
import { runPast, runDeep, road } from "../stock/run.mjs";
import { pose, toPose, held } from "../stock/poses.mjs";
import { pair, together, drawPair } from "../stock/pairs.mjs";

export const W = 1080, H = 1920, FPS = 30, HEAD = "";
const OLD = process.env.RUN === "old", clamp = (u, a = 0, b = 1) => Math.max(a, Math.min(b, u)), ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const NIGHT = { from: [0.5, -0.8], col: "#cfe0ff", a: 0.5 }, LAMP = { from: [-0.8, -0.35], col: "#ffbe72", a: 0.45 };
const who = (name, owner, light) => preset(name, { owner, fine: { light } });
const setSvg = (id, view, u) => { const S = byId(id); return dressSet(S.draw(view, u), S.look.M); };
const cam = (g, z, x, y) => `<g transform="translate(540 960) scale(${z.toFixed(4)}) translate(${(-x).toFixed(1)} ${(-y).toFixed(1)})">${g}</g>`;
const floor = (id, y) => logSurface({ id, a: [0, y], b: [W, y] });
const shade = (x, y, k, w = 0.7) => `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(w * k).toFixed(1)}" ry="${(0.09 * k).toFixed(1)}" fill="#0d0a22" opacity="0.38"/>`;
const person = (p, s, at, lamp) => { const pos = { x: at.x + (s.x ?? 0) * at.k, y: at.y, k: at.k, yaw: s.yaw ?? s.Y, on: at.on }, g = drawLayered(p, s.pose, pos); return shade(pos.x, at.y, at.k) + castShadow(g, [pos.x, at.y], { lamp, a: 0.3 }) + g; };
const moor = (u) => setSvg("glory-moor", "moor", u) + lightRoom({ x: 720, y: 420, r: 1150, col: "#9db8ff", a: 0.16, dark: 0.55, cool: "#1d2050" }) + mist(u, { y: 1330, h: 170, a: 0.24 });

// the camera runs along: a moonlit field that passes by; X = how far the camera went (px); near things pass faster
const post = (x) => `<path d="M${x},1500 l4,-190 l22,-8 l6,198 Z" fill="#3a2f55" stroke="#17142f" stroke-width="5"/><path d="M${x - 330},1392 L${x + 360},1384 l0,22 L${x - 330},1412 Z M${x - 330},1452 L${x + 360},1446 l0,20 L${x - 330},1470 Z" fill="#473a66" stroke="#17142f" stroke-width="4"/>`;
const tuft = (x, y, q) => `<path d="M${x},${y} q${-26 * q},${-40 * q} ${-44 * q},${-52 * q} q${26 * q},${4 * q} ${40 * q},${34 * q} q${-2 * q},${-44 * q} ${6 * q},${-78 * q} q${14 * q},${34 * q} ${14 * q},${76 * q} q${18 * q},${-30 * q} ${46 * q},${-38 * q} q${-22 * q},${22 * q} ${-30 * q},${60 * q} Z" fill="#6a3f86" stroke="#1b1536" stroke-width="4"/>`;
const row = (X, v, gap, f) => { const o = X * v, i0 = Math.floor((o - 500) / gap); let g = ""; for (let i = i0; i * gap - o < W + 500; i++) g += f(+(i * gap - o).toFixed(1), i); return g; };
const field = (X) => `<defs><linearGradient id="fs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#232a68"/><stop offset="1" stop-color="#5a68b4"/></linearGradient></defs><rect width="${W}" height="1360" fill="url(#fs)"/><circle cx="760" cy="420" r="165" fill="#cfe4ea"/><circle cx="760" cy="420" r="230" fill="#cfe4ea" opacity="0.12"/>`
  + row(X, 0.12, 900, (x) => `<path d="M${x - 480},1330 q300,-190 520,-120 q260,-90 420,120 Z" fill="#2c2f66"/>`) + `<rect y="1320" width="${W}" height="600" fill="#4a3c70"/>` + row(X, 0.62, 690, post) + row(X, 0.8, 410, (x, i) => tuft(x, 1560 + 20 * (i % 2), 0.8))
  + `<path d="M-10,1610 H${W + 10} V1790 H-10 Z" fill="#5d4d80"/>` + row(X, 1, 260, (x, i) => `<ellipse cx="${x}" cy="${1650 + 90 * ((i * 7) % 3) / 2}" rx="${26 + 8 * (i & 1)}" ry="8" fill="#463a66"/>`) + `<rect y="1790" width="${W}" height="130" fill="#3b2f5e"/>`;
const near = (X) => row(X, 1.35, 620, (x, i) => tuft(x, 1880, 1.7 + 0.3 * (i & 1)));

const girl = who("girl-redskirt", "girl", NIGHT), man = who("man-woodcutter", "man", NIGHT), mum = who("wife-pine", "mum", NIGHT), kid = who("girl-redskirt", "kid", NIGHT);
const oldRun = actor(girl, { dir: 1 }).run(60), oldMan = actor(man, { dir: 1 }).run(60);
const deep = (o) => { const c = runDeep(o.p, o); return (t) => c.at(t); };
const awayN = deep({ p: girl, from: 1.5, to: 34, away: true, style: "sprint" }), towardN = deep({ p: man, from: 0.5, to: 33, away: false, style: "sprint", expr: "fear" });
const sideN = runPast(girl, { x0: 0, x1: 40, style: "sprint", lookBack: (t) => ease((t - 0.55) / 0.35) * (1 - ease((t - 1.6) / 0.35)) });
const oldAt = (c, s, t, yaw) => ({ ...s, pose: c.at(t + 1).pose, Y: yaw, yaw });
const A = actor(mum, { dir: 1 }), B = actor(kid, { dir: 1 }), hand = together(A, B, { from: -3.2, to: 48, gait: "run" });
const mumIn = who("wife-pine", "mumIn", LAMP), kidIn = who("girl-redskirt", "kidIn", LAMP), hug = pair(actor(mumIn, { dir: 1 }), actor(kidIn, { dir: -1 }), "hugChild", { yaw: 58, hold: 3, apart: 1.1 });
const boy = who("boy-nightshirt", "boy", LAMP), Boy = actor(boy, { dir: 1 }), hide = live(boy, held(Boy, "hide", { yaw: 30, expr: "fear" }), { seed: 5 });
const lad = who("man-woodcutter", "lad", LAMP), Lad = actor(lad, { dir: 1 }), P1 = toPose(Lad, Lad.rest(0), "crossedArms", { hold: 0.9 }), P2 = toPose(Lad, P1.at(P1.dur), "think", { hold: 0.9 }), P3 = toPose(Lad, P2.at(P2.dur), "handsOnHips", { hold: 1 }), acts = live(lad, (t) => play(t, P1, P2, P3), { seed: 7 });
const gran = who("wife-pine", "gran", LAMP), Gr = actor(gran, { dir: -1 }), K1 = toPose(Gr, Gr.rest(0), "kneel", { hold: 1.4 }), K2 = toPose(Gr, K1.at(K1.dur), "rest"), kneel = live(gran, (t) => play(t, K1, K2), { seed: 9 });

export const SCENES = [
  { id: "away", dur: 2.6, draw(u) { const s0 = awayN(u + 0.3), s = OLD ? oldAt(oldRun, s0, u, 180) : s0, at = road(s, { x: 640, y: 1830, k: 215, horizon: 1090, cam: 13, vx: 560 }); floor("fA", at.y);
    return cam(moor(u) + person(girl, { ...s, x: 0 }, { ...at, on: "fA" }, [720, 200]) + mist(u, { y: 1800, h: 260, a: 0.16, seed: 5 }), 1.06, 540, 1000); } },
  { id: "toward", dur: 2.6, draw(u) { const s0 = towardN(u + 0.1), s = OLD ? oldAt(oldMan, s0, u, 0) : s0, at = road(s, { x: 520, y: 1830, k: 205, horizon: 1090, cam: 13, vx: 540 }); floor("fB", at.y);
    return cam(moor(u + 3) + person(man, { ...s, x: 0 }, { ...at, on: "fB" }, [720, 200]), 1.06, 540, 1000); } },
  { id: "side", dur: 2.6, draw(u) { const s0 = sideN.at(u + 0.2), s = OLD ? { ...oldAt(oldRun, s0, u, 90), x: s0.x } : s0, k = 205, y = 1700, X = (s.x - 0.35 * ease(u / 2.6)) * k; floor("fC", y);
    return cam(field(X) + `<g transform="translate(${(500 - X).toFixed(1)} 0)">${person(girl, s, { x: 0, y, k, on: "fC" }, [X + 260, 420])}</g>` + near(X), 1.04, 540, 990); } },
  { id: "hands", dur: 3.2, draw(u) { const k = 172, y = 1700, p = hand.at(u + 0.9), X = (p.a.X + p.b.X) / 2 * k; floor("fD", y); const g = drawPair(p, { x: 0, y, k, on: "fD" });
    return cam(field(X + 900) + `<g transform="translate(${(560 - X).toFixed(1)} 0)">${shade(p.a.X * k, y, k) + shade(p.b.X * k, y, k * 0.8) + castShadow(g, [p.a.X * k, y], { lamp: [X + 200, 420], a: 0.26 }) + g}</g>` + near(X + 900), 1.04, 540, 990); } },
  { id: "hug", dur: 4.4, draw(u) { const k = 205, y = 1720, x = 500, g = drawPair(hug.at(u), { x, y, k, on: "fE" }); floor("fE", y);
    return cam(setSvg("glory-inn-kitchen", "door", u) + lightRoom({ x: 120, y: 1050, r: 1050, a: 0.24, dark: 0.7 }) + shade(x + 60, y, k, 1.2) + castShadow(g, [x, y], { lamp: [40, 900], a: 0.26 }) + g + motes(u, { n: 18, a: 0.35 }), 1.2 + 0.05 * ease(u / 4), 540, 1230); } },
  { id: "hide", dur: 2.4, draw(u) { floor("fF", 1690);
    return cam(setSvg("glory-inn-kitchen", "door", u) + lightRoom({ x: 120, y: 1050, r: 900, a: 0.16, dark: 0.85 }) + person(boy, hide(u), { x: 540, y: 1690, k: 290, on: "fF" }, [40, 900]), 1.15, 540, 1180); } },
  { id: "acts", dur: +(P1.dur + P2.dur + P3.dur).toFixed(2), draw(u) { floor("fG", 1720);
    return cam(setSvg("glory-inn-kitchen", "door", u + 3) + lightRoom({ x: 120, y: 1050, r: 1050, a: 0.24, dark: 0.7 }) + person(lad, acts(u), { x: 470, y: 1720, k: 190, on: "fG" }, [40, 900]), 1.12, 540, 1120); } },
  { id: "kneel", dur: +(K1.dur + K2.dur).toFixed(2), draw(u) { floor("fH", 1720);
    return cam(setSvg("glory-inn-kitchen", "door", u + 6) + lightRoom({ x: 120, y: 1050, r: 1050, a: 0.24, dark: 0.7 }) + person(gran, kneel(u), { x: 600, y: 1720, k: 190, on: "fH" }, [40, 900]), 1.12, 540, 1120); } },
];
export const TIMELINE = []; let T0 = 0;
for (const s of SCENES) { TIMELINE.push({ id: s.id, at: +T0.toFixed(3), end: +(T0 + s.dur).toFixed(3) }); s.at = T0; T0 += s.dur; }
export const DUR = +T0.toFixed(3);
export const sceneAt = (t) => SCENES.find((s) => t < s.at + s.dur - 1e-6) ?? SCENES.at(-1);
export function draw(t) {
  resetIds(); const sc = sceneAt(t);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#15132e"/>${sc.draw(Math.max(0, t - sc.at))}</svg>`;
}
