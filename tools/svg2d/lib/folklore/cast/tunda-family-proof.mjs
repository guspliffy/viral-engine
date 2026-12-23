// K3 proof sheets of tunda-kids.mjs + tunda-family.mjs:   node tunda-family-proof.mjs <kids-poses | kids-motion | family | all> [--out dir]
// It is also a board (TIMELINE + draw(time)) for the limb gate:   node tools/svg2d/limbgate.mjs tools/svg2d/lib/folklore/cast/tunda-family-proof.mjs
import * as TL from "../../legend-tunda-look.mjs"; import * as TW from "../../legend-tunda-world.mjs"; import * as K from "./tunda-kids.mjs"; import * as F from "./tunda-family.mjs"; import * as H from "./tunda-heads.mjs";
import { createRequire } from "node:module"; import { mkdirSync, readFileSync } from "node:fs"; import { fileURLToPath } from "node:url";
const { lerp, clamp } = TL, REF = fileURLToPath(new URL("../../../../../storyboards/series/legend/la-tunda/design/ref/", import.meta.url));
const HEAD = { nilo: H.niloHead, luz: H.luzHead, abuela: H.abuelaHead, godfather: H.godfatherHead }, BODY = { nilo: K.niloBody, luz: K.luzBody, abuela: F.abuelaBody, godfather: F.godfatherBody };
const hd = (who, b, h = {}, t = 0) => HEAD[who]({ ...b.at.headAt, t, seed: who.length, blink: H.blinkAt ? H.blinkAt(t, who.length) : 0, ...h });
const one = (who, pose, st, h = {}) => { const b = BODY[who](pose, st), g = hd(who, b, h, st.t ?? 0); return g.back + b.back + b.front + g.front + b.hands; };
const two = (r, a = {}, b = {}, t = 0) => r.svg(hd("luz", r.luz, a, t), hd("nilo", r.nilo, b, t));
const drummer = (x, y, k, t, o = {}) => { const B = F.drumBeat(t, o), D = F.bigDrum({ x, y, k, t, ...B }), b = F.abuelaBody("drum", { x, y: y - 0.2 * k, k, t, hit: B.hit, drumAt: D.at.skin }), h = hd("abuela", b, { expr: "drumming" }, t); return h.back + b.back + b.front + h.front + D.svg + b.hands; };
const snout = (x, y, k, t, u = 1) => { const g = F.dog({ pose: "growl", growl: 1, x, y, k, t }), b = F.godfatherBody("stand", { x: x + 2.2 * k, y: y - 0.1 * k, k, t, snout: g.at.snout, bow: u }), h = hd("godfather", b, { expr: "uneasy" }, t); return h.back + b.back + g.svg + b.front + h.front + b.hands; };

// ---------- the board: every move start to end
const V = TW.VIEWS, wh = (v, n, o = {}) => { const q = V[v].who[n]; return { x: q.x, y: q.y, k: q.k, ...o }; }, full = (v, n, dy, o) => { const q = V[v].who[n]; return { x: q.head[0], y: q.head[1] + dy * q.k, k: q.k, ...o }; };
const MOVES = [
  ["letgo", 1.6, (t) => two(K.holdHands({ luz: wh("LETGO", "luz", { t }), nilo: wh("LETGO", "nilo", { t }), open: clamp((t - 0.1) / 1.35) }), { expr: { from: "clever", to: "alarm", u: clamp(t) }, look: [1, 0.2] }, { expr: "iKnow", look: [-0.8, 0.3] }, t)],
  ["runpair", 1.8, (t) => two(K.runPair({ phase: t / 0.62, x: 485, y: 1840, k: 124, t }), { expr: "alarm" }, { expr: "fear" }, t)],
  ["pull", 1.6, (t) => two(K.pullArm({ luz: wh("PULL", "luz", { t }), nilo: wh("PULL", "nilo", { t }), pull: K.ease(0.25 + t / 1.1) }), { expr: "shout" }, { expr: "dazed" }, t)],
  ["whirl", 1.2, (t) => one("luz", "whirl", { x: 430, y: 1100, k: 420, t, u: clamp((t - 0.1) / 0.8) }, { expr: "clever" })],
  ["back", 1.8, (t) => two(K.holdFace({ luz: full("BACK", "luz", 4.36, { t, phase: t / 0.7 }), nilo: full("BACK", "nilo", 3.88, { t }), close: clamp(t / 0.5) }), { expr: "pleading" }, { expr: "dazed", yaw: -50 }, t)],
  ["hug", 1.6, (t) => two(K.hugIn({ luz: wh("HUG", "luz", { t }), nilo: wh("HUG", "nilo", { t }), around: { left: [400, 1090], right: [540, 1100] }, u: clamp(t / 0.9), t }), { expr: "relieved" }, { expr: "relief" }, t)],
  ["wreath", 1.4, (t) => two(K.backPair({ luz: wh("WREATH", "luz", { t }), nilo: wh("WREATH", "nilo", { t }), pull: clamp(t / 1.2) }), {}, { yaw: 150 }, t)],
  ["runin", 1.3, (t) => one("luz", "runIn", { view: "left", x: 300 + 330 * t, y: 1680, k: 184, t, phase: t / 0.64 }, { expr: "outOfBreath" }) + one("luz", "runIn", { view: "back", x: 800, y: 700, k: 130, t, phase: t / 0.64 })],
  ["nilo", 1.5, (t) => one("nilo", "stand", { ...wh("CLOSE", "nilo"), tall: 4, t }, { expr: "wonder", yaw: 38, roll: -20, look: [0.7, -1] }) + one("nilo", "sitBetween", { x: 800, y: 1700, k: 180, t }, { expr: "chew" })],
  ["table", 1.5, (t) => one("nilo", "table", { x: 160, y: 960, k: 225, t }, { expr: "laugh" }) + one("luz", "table", { x: 850, y: 930, k: 230, t, lookUp: clamp(t / 0.8) }, { expr: "suspicion", yaw: -25 }) + one("abuela", "table", { x: 520, y: 700, k: 205, t }, { expr: "laugh" })],
  ["drum", 2.2, (t) => drummer(300, 1700, 165, t - 0.3)],
  ["dog", 1.5, (t) => snout(380, 1600, 170, t)],
];
let at = 0; export const TIMELINE = MOVES.map(([id, d]) => { const s = { id, at, end: at + d }; at += d; return s; }), DURATION = at;
export const draw = (time) => { TL.resetIds(); TL.mood("still"); const i = Math.max(0, TIMELINE.findIndex((s) => time < s.end - 1e-9)); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920">${MOVES[i][2](time - TIMELINE[i].at)}</svg>`; };

// ---------- the sheets (one svg document each)
const cap = (x, y, s) => `<text x="${x}" y="${y}" font-size="24" font-family="DejaVu Sans" fill="#3a1c14">${s}</text>`, clip = (x, y, w, h, vb, s) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${vb.join(" ")}">${s}</svg>`;
const key = (n, x, y, w, h, vb) => clip(x, y, w, h, vb, `<image href="data:image/jpeg;base64,${readFileSync(`${REF}key-${n}.full.jpg`).toString("base64")}" width="1080" height="1919"/>`);
const SHEETS = {
  "kids-poses": () => { TL.mood("still"); let s = ""; const N = [["stand", {}, { expr: "wonder" }], ["standSide", {}, { expr: "iKnow" }], ["bust", { fist: 1, b: 1 }, { expr: "sadAngry" }], ["lean", {}, { expr: "dazed" }], ["back", {}, {}], ["run", { phase: 0.9 }, { expr: "fear" }], ["table", { b: 1 }, { expr: "laugh" }], ["sitBetween", {}, { expr: "chew" }]], L = [["runIn", { view: "back", phase: 0.1 }, {}], ["runIn", { view: "left", phase: 0 }, { expr: "outOfBreath" }], ["stand", {}, { expr: "wary" }], ["bust", { b: 1 }, { expr: "clever" }], ["whirl", { b: 1, u: 0.55 }, { expr: "alarm" }], ["pull", {}, { expr: "shout" }], ["walkBack", {}, { expr: "pleading" }], ["run", { phase: 0.95 }, { expr: "alarm" }], ["table", { b: 1, lookUp: 1 }, { expr: "suspicion" }], ["overShoulder", { b: 1 }, {}], ["back", {}, {}]];
    N.forEach(([p, st, h], i) => { s += cap(i * 300 + 20, 30, `nilo ${p}`) + one("nilo", p, { x: i * 300 + 150, y: st.b ? 250 : 610, k: 122, t: 1, ...st }, { blink: 0, ...h }); }); L.forEach(([p, st, h], i) => { s += cap(i * 300 * 8 / 11 * 1 + 10, 700, p) + one("luz", p, { x: i * 218 + 110, y: st.b ? 850 : 1240, k: 98, t: 1, ...st }, { blink: 0, ...h }); });
    s += key("I1", 0, 1290, 420, 1300, [0, 440, 420, 1300]) + clip(420, 1290, 420, 1300, [0, 440, 420, 1300], one("nilo", "stand", { ...wh("CLOSE", "nilo"), x: 163, tall: 4, t: 1 }, { expr: "wonder", blink: 0, yaw: 38, roll: -20, look: [0.7, -1] }));
    for (let i = 0; i < 4; i++) s += clip(20 + i * 210, 2600, 200, 230, [-10, 1080, 560, 780], two(K.backPair({ luz: wh("WREATH", "luz", { t: 1 }), nilo: wh("WREATH", "nilo", { t: 1 }), pull: i / 3 }), { blink: 0 }, { yaw: 150 }));
    s += key("I4", 870, 1290, 760, 760, [0, 640, 860, 860]) + clip(1630, 1290, 760, 760, [0, 640, 860, 860], two(K.holdHands({ luz: { x: 215, y: 1520, k: 166, t: 1, recoil: 1 }, nilo: { x: 520, y: 1455, k: 168, t: 1 }, open: 1 }), { expr: "alarm", look: [1, 0] }, { expr: "iKnow", look: [-1, 0.3] }));
    s += key("I7", 870, 2060, 760, 760, [100, 1030, 830, 830]) + clip(1630, 2060, 760, 760, [100, 1030, 830, 830], two(K.runPair({ x: 480, y: 1870, k: 148, phase: 0.92, t: 1 }), { expr: "alarm" }, { expr: "fear" }));
    return [2400, 2830, s]; },
  "kids-motion": () => { TL.mood("slip"); let s = ""; const row = (y, n, name, f, w) => { s += cap(10, y + 28, name); for (let i = 0; i < n; i++) s += clip(i * (2400 / n), y, 2400 / n, w[4] ?? 480, w.slice(0, 4), f(i / 12, i)); };
    row(0, 10, "letting go, 12 fps", (t) => MOVES[0][2](t * 1.55 + 0.05), [20, 640, 640, 940, 360]); row(370, 8, "hand in hand, 12 fps", (t) => MOVES[1][2](t), [120, 1080, 760, 800, 330]); row(710, 8, "pull", (t) => MOVES[2][2](t), [-20, 560, 900, 1235, 420]); row(1140, 8, "whirl (shoulders after the head)", (t) => MOVES[3][2](t + 0.08), [0, 540, 860, 1000, 360]); row(1510, 8, "both hands on his face, walking backwards", (t) => MOVES[4][2](t), [20, 560, 980, 1200, 380]); row(1900, 8, "into her arms (HUG)", (t) => MOVES[5][2](t * 1.4), [100, 700, 740, 900, 370]); row(2280, 8, "run in from the left", (t) => one("luz", "runIn", { view: "left", x: 400, y: 1680, k: 184, t, phase: t / 0.64 }, { expr: "outOfBreath" }), [80, 700, 640, 1040, 480]);
    return [2400, 2770, s]; },
  family: () => { TL.mood("home"); let s = "", T = [-0.1, 0, 0.1, 0.35, 0.45, 0.55, 0.8, 0.9, 1.25, 1.35]; T.forEach((t, i) => { s += clip(i * 240, 0, 240, 620, [0, 0, 480, 1240], drummer(240, 1210, 165, t)); }); s += cap(10, 26, "four strokes: right, left, right, left");
    s += clip(0, 640, 900, 900, [0, 0, 900, 900], drummer(230, 880, 128, 0.02) + key("I8", 460, 60, 440, 640, [0, 350, 520, 756])) + clip(900, 640, 520, 900, [0, 0, 520, 900], one("abuela", "table", { x: 220, y: 330, k: 205, t: 1 }, { expr: "laugh" }));
    s += clip(1420, 640, 980, 900, [0, 0, 980, 900], snout(260, 880, 118, 1)) + one("godfather", "stand", { x: 2130, y: 1510, k: 112, t: 1 }) + F.dog({ x: 2290, y: 1530, k: 92, t: 1.4, flip: true }).svg;
    for (let i = 0; i < 8; i++) s += F.crab({ x: 120 + i * 296, y: 1720, k: 130, t: i / 6, wave: 0.5 - 0.5 * Math.cos(i / 7 * Math.PI * 2), walk: i > 3 ? i * 0.17 : 0 }).svg; s += cap(10, 1590, "crab: wave, then walk") + F.whiskPiece("shaft", { x: 1400, y: 1240, k: 200, ang: 8 }) + F.whiskPiece("star", { x: 1400, y: 960, k: 200, ang: 20 });
    return [2400, 1750, s]; } };
if (process.argv[1]?.endsWith("tunda-family-proof.mjs")) {
  const { chromium } = createRequire("/opt/node-tools/")("playwright"), OUT = process.argv.includes("--out") ? process.argv[process.argv.indexOf("--out") + 1] : "/tmp/lt-k3"; mkdirSync(OUT, { recursive: true });
  const L = process.argv[2] === "all" ? Object.keys(SHEETS) : process.argv.slice(2).filter((a) => SHEETS[a]), b = await chromium.launch();
  for (const n of L) { TL.resetIds(); const [w, h, s] = SHEETS[n](), sc = 1200 / Math.max(w, h), W = Math.round(w * sc), Hh = Math.round(h * sc), p = await b.newPage({ viewport: { width: W, height: Hh } }); await p.setContent(`<body style="margin:0;background:#cfa07c"><style>body>svg{width:${W}px;height:${Hh}px;display:block}</style><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${s}</svg></body>`); await p.waitForTimeout(200); await p.screenshot({ path: `${OUT}/${n}.jpg`, type: "jpeg", quality: 90 }); await p.close(); console.log(n, w, h, Math.round(s.length / 1024) + " KB"); }
  await b.close();
}
