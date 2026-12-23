// Proof sheets + gate board of Mio of ice (A2).   node bt-mice-proof.mjs <faces | roar | door | poses | growth | motion | scarf | turn> [outdir]     default: the sheets folder of the project files
// As a board (limbgate, headcheck): exports TIMELINE + draw(t), one shot per pose, every move from start to end.
import { createRequire } from "node:module";
import fs from "node:fs";
import * as BT from "../../legend-bt-look.mjs";
import * as BP from "../../legend-bt-plan.mjs";
import * as PR from "../../legend-bt-props.mjs";
import * as MI from "./bt-mice.mjs";
import { mioHead } from "./bt-heads.mjs";
import { coat } from "./bt-mice-parts.mjs";
const { M, clamp, lerp } = BT, ss = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const REF = new URL("../../../../../storyboards/series/legend/betobeto/design/ref/", import.meta.url).pathname, OUT = "/mnt/project-files/videos/folklore-legend/betobeto-san/sheets";
async function shoot(svg, W, H, name, scale = 1, dir = OUT) {
  const require = createRequire("/home/user/viral-engine/x.js"), { chromium } = require("playwright"), b = await chromium.launch(), p = await b.newPage({ viewport: { width: Math.round(W * scale), height: Math.round(H * scale) } });
  await p.setContent(`<body style="margin:0;background:#000"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${Math.round(W * scale)}" height="${Math.round(H * scale)}">${BT.defs()}${svg}</svg>`); fs.mkdirSync(dir, { recursive: true }); await p.screenshot({ path: `${dir}/${name}.jpg`, type: "jpeg", quality: 88 }); await b.close(); console.log(`${dir}/${name}.jpg`);
}
const label = (x, y, s, z = 17) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke">${s}</text>`;
const cell = (x, y, w, h, l, inner, vb = [0, 0, 1080, 1920], bg = M.night2) => `<svg x="${x}" y="${y}" width="${w - 5}" height="${h - 5}" viewBox="${vb.join(" ")}" preserveAspectRatio="xMidYMid slice"><rect x="-3000" y="-3000" width="9000" height="9000" fill="${bg}"/>${inner}</svg>` + label(x + 7, y + 20, l, 15);
const key = (f, x, y, w, h) => `<image href="data:image/jpeg;base64,${fs.readFileSync(REF + f).toString("base64")}" x="${x}" y="${y}" width="${w - 5}" height="${h - 5}"/>`;
const all = (f) => f.back + f.front + f.claws, W0 = 1080, H0 = 1920;
export const headOf = (o) => { const f = MI.snowFace(o), q = MI.scarf({ x: o.x, y: o.y + 0.62 * o.k, k: o.k, yaw: (o.yaw ?? 0) * 0.3, t: o.t, frost: 0.7, snow: 0.6 }); return f.back + q.back + q.front + f.front; };
const view = (v) => BP.VIEWS[v].heads.mio, at = (v, st = {}) => ({ x: view(v).x, y: view(v).y, k: view(v).k, yaw: view(v).yaw, ...st }), ground = (y) => `<rect x="-100" y="${y}" width="1300" height="1000" fill="${M.snow}"/>`;
const taro = (v, c = M.coat) => { const T = BP.VIEWS[v].heads.taro; return `<ellipse cx="${T.x}" cy="${T.y}" rx="${T.k * 0.4}" ry="${T.k * 0.48}" fill="${c}"/><rect x="${T.x - T.k * 0.5}" y="${T.y + T.k * 0.5}" width="${T.k}" height="${T.k * 2}" rx="${T.k * 0.3}" fill="${c}"/>`; };
const goes = (st) => { const f = MI.mice("goes", at("GOES", st)), b = PR.bell({ x: f.at.fist[0], y: f.at.fist[1], r: 0.16 * view("GOES").k, t: st.t ?? 0, swing: st.swing ?? 0 }); return f.back + f.front + b.svg + f.claws; };
const away = (st) => { const f = MI.mice("awaySmall", at("LAST", st)), k = st.k ?? 120, b = PR.bell({ x: f.at.bell[0], y: f.at.bell[1] + 0.1 * k, r: 0.12 * k, t: st.t ?? 0 }); return f.back + f.front + b.svg + f.claws; };
const bellIn = (mode, o, B = {}) => { const b = BP.VIEWS.FIST.bell, h = MI.bellHand(mode, { x: b.x, y: b.y, r: b.r, ...o }), p = PR.bell({ x: b.x + h.move[0], y: b.y + h.move[1], r: b.r, t: o.t ?? 0, ...B }); return h.under + p.svg + h.over; };
const BACK = [[-0.62, 3.0], [-0.86, 2.9], [-0.78, 1.95], [-0.82, 1.1], [-0.68, 0.76], [-0.3, 0.55], [0.3, 0.55], [0.68, 0.76], [0.82, 1.1], [0.78, 1.95], [0.86, 2.9], [0.62, 3.0]];
const back = (u) => { const h = view("BACK"), P = BACK.map((p) => [h.x + p[0] * h.k, h.y + p[1] * h.k]), q = MI.scarf({ x: h.x, y: h.y + 0.62 * h.k, k: h.k, yaw: 180, t: 1 }), f = mioHead({ ...h, t: 1 }); return f.back + coat(P, { k: h.k, at: [h.x, h.y + 0.5 * h.k] }) + MI.growth(P, u, { k: h.k, from: [h.x, h.y + 3 * h.k], to: [h.x, h.y + 0.5 * h.k] }) + q.back + q.front + f.front; };
const grab = (u) => { const A = [[560, 1130], [500, 1150], [400, 1210], [300, 1250]], B = [[600, 1060], [520, 1070], [420, 1110], [320, 1130]], arm = (C, i) => { const d = `M${C.map((p) => p.join(" ")).join("L")}`; return `<path d="${d}" fill="none" stroke="${BT.E.ink}" stroke-width="136" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${M.jacket}" stroke-width="124" stroke-linecap="round" stroke-linejoin="round"/><path d="M${C[0].join(" ")}L${C[1].join(" ")}" stroke="${M.mitt}" stroke-width="124" stroke-linecap="round"/>` + MI.growth(null, u, { k: 330, along: C, w: 62, seed: 3 + i }); }; return arm(B, 1) + arm(A, 2); };

const SHEETS = {
  async faces(dir) {
    BT.resetIds(); let s = ""; const w = 300, h = 330, L = [["B's Mio: stiff", "mio", "stiff", 6], ["plead (24)", "plead", {}, 6], ["shock (24)", "shock", { look: [0.5, 0] }, 6], ["worried (29)", "worried", { look: [0.8, 0.5] }, -20], ["B's Mio: dread", "mio", "dread", -10], ["long .4 (31b)", "long", { drop: 0.45, cloud: 0.2, skin: 0.3 }, -10], ["long 1 (31b)", "long", { drop: 1, cloud: 0.55, skin: 1 }, -10], ["shake -14", "shake", {}, -14], ["shake +14", "shake", {}, 14], ["decide (35b)", "decide", {}, 0], ["shut", "shake", { blink: 1 }, 0], ["smile (38)", "smile", { warm: 0.7, from: [0, 600] }, -34], ["ohno (39)", "ohno", {}, 15], ["roar, holes", "roar", { eyes: 0, talk: 0.8, tears: 1 }, -8], ["roar, her eyes (4 f)", "roar", { eyes: 1, tears: 1, talk: 0.8 }, -8], ["plead, talk", "plead", { talk: 1, t: 1.37 }, 6]];
    L.forEach(([l, e, o, y], i) => { BT.mood(i % 2 ? "storm" : "door"); const c = { x: 400, y: 400, k: 500, yaw: y, t: 1.2 }; let q; if (e === "mio") { const m = mioHead({ ...c, expr: o }), z = MI.scarf({ x: 400, y: 710, k: 500, t: 1 }); q = m.back + z.back + z.front + m.front; } else q = headOf({ ...c, expr: e, ...o }); s += cell((i % 4) * w, Math.floor(i / 4) * h, w, h, l, q, [0, 40, 800, 880], M.night); }); await shoot(s, 4 * w, 4 * h, "mice-faces", 0.92, dir);
  },
  async roar(dir) {
    BT.resetIds(); BT.mood("storm"); let s = key("key-I7-v1.jpg", 0, 0, 480, 853); [[0, 0], [1, 0.8]].forEach(([u, e], i) => { s += cell((i + 1) * 480, 0, 480, 853, `lunge ${u}${e ? ", her eyes" : ""}`, ground(1500) + all(MI.mice("roar", at("ROAR", { t: 1.1 + i, talk: 0.7, lunge: u, eyes: e })))); }); await shoot(s, 1440, 853, "mice-roar", 0.83, dir);
  },
  async door(dir) {
    BT.resetIds(); BT.mood("half"); const bg = `<rect x="-100" width="683" height="2000" fill="${M.wallI}"/><rect y="1560" x="-100" width="683" height="500" fill="${M.mat}"/><rect x="537" y="300" width="46" height="1270" fill="${M.beam}" stroke="${BT.E.ink}" stroke-width="6"/>`, d = (st) => { const T = BP.VIEWS.CUT.heads.taro; void T; return ground(1570) + bg + taro("CUT") + all(MI.mice("door", at("CUT", { t: 1, ...st }))); };
    await shoot(key("key-I8-v1.jpg", 0, 0, 480, 853) + cell(480, 0, 480, 853, "CUT", d({ dripAt: 0.6 })) + cell(960, 0, 480, 853, "close", d({ lay: 1 }), [520, 560, 580, 1031]), 1440, 853, "mice-door", 0.83, dir);
  },
  async poses(dir) {
    BT.resetIds(); let s = ""; const L = [["shoulder OPEN", "door", () => `<rect x="275" y="340" width="692" height="1600" fill="${M.lit}"/>` + taro("OPEN") + all(MI.mice("shoulder", at("OPEN", { t: 1, warm: 0.8, from: [700, 900] })))], ["shoulder HIGH", "storm", () => ground(1000) + taro("HIGH") + all(MI.mice("shoulder", at("HIGH", { t: 1 })))], ["thruBack", "door", () => ground(1640) + all(MI.mice("thruBack", at("THROUGH", { t: 1 })))], ["thruBack turned", "door", () => ground(1640) + all(MI.mice("thruBack", at("THROUGH", { t: 1, yaw: 30, bodyYaw: 40, expr: "worried" })))], ["hooked BEHIND", "storm", () => all(MI.mice("hooked", at("BEHIND", { t: 1, look: [0.8, 0.6] }))) + taro("BEHIND")], ["tall ASIDE", "storm", () => ground(1560) + all(MI.mice("tall", at("ASIDE", { t: 1, lift: 0.3 }))) + taro("ASIDE")], ["chase", "storm", () => { const f = MI.mice("chase", at("CHASE", { t: 1, phase: 0.36 })); return ground(1500) + f.back + f.front + taro("CHASE"); }], ["goes GOES", "door", () => ground(1500) + goes({ t: 1, step: 0.4, open: 0 })], ["goes, open", "door", () => ground(1500) + goes({ t: 1, step: 1.5, open: 1 })], ["awaySmall LAST", "home", () => `<rect width="1080" height="1920" fill="${M.paperIN}"/>` + away({ t: 1, step: 0.4, k: 300 })]];
    L.forEach(([l, m, f], i) => { BT.mood(m); s += cell((i % 5) * 288, Math.floor(i / 5) * 512, 288, 512, l, f(), undefined, m === "storm" ? M.night2 : M.night); }); await shoot(s, 1440, 1024, "mice-poses", 0.83, dir);
  },
  async growth(dir) {
    BT.resetIds(); let s = ""; const w = 300, h = 300; [0.05, 0.12, 0.22, 0.6].forEach((u, i) => { BT.mood("night"); s += cell(i * w, 0, w, h, `BACK u ${u}`, back(u), [90, 720, 900, 1000]); }); [0.15, 0.45, 0.75, 1].forEach((u, i) => { BT.mood("door"); s += cell(i * w, h, w, h, `GRAB u ${u}`, grab(u), [200, 900, 480, 480], M.strawD); });
    [[0, 0], [0.4, 0.3], [0.65, 0.5], [1, 0.8]].forEach(([u, c], i) => { BT.mood("door"); s += cell(i * w, 2 * h, w, h, `HANDS turn ${u}, crumble ${c}`, `<rect x="308" y="412" width="474" height="1100" fill="${M.lit}"/>` + MI.frostHands({ L: [330, 1080], R: [750, 1080], h: 560, turn: u, crumble: c, t: 1 }), [0, 640, 1080, 1080], M.night); }); await shoot(s, 4 * w, 3 * h, "mice-growth", 1, dir);
  },
  async motion(dir) {
    BT.resetIds(); let s = ""; const w = 150, h = 200, row = (r, l, m, n, f, vb) => { for (let i = 0; i < n; i++) { BT.mood(m); s += cell(i * w, r * h, w, h, i ? `${i + 1}` : l, f(i / (n - 1), i), vb, m === "storm" ? M.night2 : M.night); } }; const N = 9;
    row(0, "shake", "storm", N, (u) => headOf({ x: 540, y: 900, k: 600, yaw: 14 * Math.sin(u * 4 * Math.PI), sway: -0.6 * Math.cos(u * 4 * Math.PI), expr: { from: "shake", to: "decide", u: ss(0.8, 1, u) }, blink: ss(0.62, 0.72, u) * (1 - ss(0.84, 0.92, u)), t: u * 2.7 }), [40, 400, 1000, 1333]);
    row(1, "stamp, shoot", "storm", N, (u) => { const lift = ss(0.05, 0.35, u) * (1 - ss(0.42, 0.52, u)); return ground(1370) + MI.iceBoot({ x: 380, y: 1330 - 330 * lift, w: 380, ang: -10 * lift, top: [330, -300], shoot: ss(0.5, 1, u) }).svg; }, [-100, 320, 1000, 1333]);
    row(2, "lunge", "storm", N, (u) => all(MI.mice("roar", at("ROAR", { t: u * 0.8, lunge: ss(0.1, 0.85, u), talk: 0.6, eyes: u > 0.45 && u < 0.65 ? 1 : 0 }))), [0, 200, 1080, 1440]);
    row(3, "fist shuts", "storm", N, (u) => bellIn("fist", { u, t: u }), [40, 510, 1000, 1333]);
    row(4, "burst", "door", N, (u) => all(MI.mice("thruBack", at("THROUGH", { t: 1 + u * 0.6, burst: u }))), [0, 550, 1080, 1440]);
    row(5, "fist opens", "door", N, (u) => bellIn("open", { u, t: u, ang: -8 }, { swing: 10 * ss(0.8, 1, u) }), [40, 510, 1000, 1333]);
    row(6, "steps", "door", N, (u) => goes({ t: u, step: u * 2, open: 0, yaw: 15 }), [0, 500, 1080, 1440]); row(7, "chase", "storm", N, (u) => { const f = MI.mice("chase", at("CHASE", { t: u, phase: u })); return ground(1500) + f.back + f.front; }, [0, 200, 1080, 1440]);
    await shoot(s, N * w, 8 * h, "mice-motion", 0.75, dir);
  },
  async turn(dir) { BT.resetIds(); BT.mood("storm"); let s = ""; for (let i = 0; i < 24; i++) s += cell((i % 6) * 200, Math.floor(i / 6) * 250, 200, 250, `yaw ${-180 + i * 15}`, headOf({ x: 300, y: 300, k: 420, yaw: -180 + i * 15, t: 1, expr: "worried" }), [0, 0, 600, 750]); await shoot(s, 1200, 1000, "mice-turn", 1, dir); },
};
// ---- the gate board
const G = [["shoulder", 2, (t) => all(MI.mice("shoulder", at("OPEN", { t }))), "door"], ["thru", 2, (t) => all(MI.mice("thruBack", at("THROUGH", { t, burst: clamp(t / 0.6), yaw: lerp(180, 30, ss(1, 1.8, t)), bodyYaw: lerp(180, 40, ss(1.1, 1.95, t)) }))), "door"], ["hooked", 2, (t) => all(MI.mice("hooked", at("BEHIND", { t }))), "storm"], ["tall", 2, (t) => all(MI.mice("tall", at("ASIDE", { t, lift: ss(0.5, 1.2, t) }))), "storm"], ["chase", 2, (t) => all(MI.mice("chase", at("CHASE", { t, phase: t }))), "storm"], ["roar", 2, (t) => all(MI.mice("roar", at("ROAR", { t, lunge: ss(0.4, 0.9, t), eyes: t > 1 && t < 1.14 ? 1 : 0 }))), "storm"], ["door", 2, (t) => all(MI.mice("door", at("CUT", { t, lay: ss(0.3, 1.2, t) }))), "half"], ["goes", 2.4, (t) => goes({ t, step: t * 1.4, open: ss(1, 2, t) }), "door"], ["away", 2, (t) => away({ t, step: t * 1.6, k: lerp(120, 80, t / 2) }), "home"], ["shake", 2, (t) => headOf({ x: 540, y: 900, k: 600, yaw: 14 * Math.sin(t * Math.PI * 1.5), expr: "shake", t }), "storm"]];
let T0 = 0; export const TIMELINE = G.map(([id, d]) => { const q = { id, t0: T0, t1: T0 + d }; T0 += d; return q; }); export const DUR = T0, TOTAL = T0;
export function draw(t) { const i = Math.max(0, TIMELINE.findIndex((q) => t < q.t1)), g = G[i]; BT.resetIds(); BT.mood(g[3]); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W0} ${H0}">${BT.defs()}<rect width="1080" height="1920" fill="${M.night}"/>${g[2](t - TIMELINE[i].t0)}</svg>`; }
if (process.argv[1] && import.meta.url === `file://${process.argv[1]}`) { const [, , what = "poses", dir] = process.argv; for (const n of what === "all" ? Object.keys(SHEETS) : what.split(",")) await SHEETS[n](dir ?? OUT); }
