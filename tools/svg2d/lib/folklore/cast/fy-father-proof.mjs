// Proof sheets of designer T (father, tower, well). node fy-father-proof.mjs <what> <version> [...]  -> out/fy-T/<what>-<version>.jpg
import { createRequire } from "node:module";
import { writeFileSync, mkdirSync, readFileSync, existsSync } from "node:fs";
import * as FY from "../../legend-fy-look.mjs";
import * as FP from "../../legend-fy-plan.mjs";
import * as TW from "./fy-tower.mjs";
import * as FA from "./fy-father.mjs";
const ROOT = "/home/user/viral-engine/", OUT = ROOT + "out/fy-T/", REF = ROOT + "storyboards/series/legend/ladle/design/ref/", { M, E } = FY;
const kb = (s) => (s.length / 1024).toFixed(0) + " KB", img = (f) => `data:image/jpeg;base64,${readFileSync(REF + f).toString("base64")}`;
const lab = (x, y, s, z = 26) => `<text x="${x}" y="${y}" font-family="Arial" font-size="${z}" fill="#fff" stroke="#000" stroke-width="4" paint-order="stroke">${s}</text>`;
async function shot(name, W, H, body, long = 1200) {
  mkdirSync(OUT, { recursive: true }); const z = Math.min(1, long / Math.max(W, H)), w = Math.round(W * z), h = Math.round(H * z), svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" style="width:${w}px;height:${h}px;display:block">${body}</svg>`; writeFileSync(OUT + name + ".svg", svg);
  const { chromium } = createRequire(import.meta.url)("playwright"), b = await chromium.launch(), p = await b.newPage({ viewport: { width: w, height: h } });
  await p.setContent(`<body style="margin:0;background:#000">${svg}</body>`); await p.screenshot({ path: OUT + name + ".jpg", type: "jpeg", quality: 86 }); await b.close(); console.log(name, w, h, kb(svg));
}
// a frame = (t) => svg on 1080x1920; cells side by side
const frame = (mood, fn, fin = true) => { FY.mood(...[].concat(mood)); const s = fn(); return { s, size: s.length, all: FY.defs() + s + (fin ? FY.grade() + FY.vignette() : "") }; };
const grid = (cells, cols, z = 1, W = 1080, H = 1920) => cells.map((c, i) => `<svg x="${(i % cols) * (W * z + 8)}" y="${Math.floor(i / cols) * (H * z + 8)}" width="${W * z}" height="${H * z}" viewBox="0 0 ${W} ${H}">${c}</svg>`).join("");
const bendF = (t0) => (t) => FY.clamp((t - t0) / 1.1);
const A = {
  async tower(v) { FY.resetIds(); const a = frame("under", () => TW.tower(1.2, {})), b = frame("under", () => TW.tower(3.4, { bend: bendF(1) })); console.log("tower", kb(a.s), kb(b.s));
    await shot("tower-" + v, 3 * 1088, 1920, grid([a.all, b.all], 2) + `<image href="${img("crop-tower.jpg")}" x="2176" y="0" width="1080" height="1395"/>`, +process.argv[4] || 1200); },
  async well(v) { const c = [[0.4, 0], [1.2, 0.35], [2, 0.75]].map(([t, fall]) => { const a = frame("under", () => TW.well(t, { fall })); console.log("well", kb(a.s)); return a.all; }); await shot("well-" + v, 3 * 1088, 1920, grid(c, 3), 1700); },
  async wone(v) { FY.resetIds(); const a = frame('under', () => TW.well(0.4, { fall: +(process.argv[4] ?? 0) })); await shot('wone-' + v, 1080, 1920, a.all, 1920); },
  async heads(v) { FY.mood("lamp"); let s = `<rect width="2100" height="1290" fill="#1c3038"/><image href="${img("crop-father.jpg")}" x="0" y="20" width="360" height="708" preserveAspectRatio="xMidYMin slice"/><image href="${img("crop-face.jpg")}" x="0" y="740" width="360" height="540" preserveAspectRatio="xMidYMid slice"/>`; const L = [[0, 0, 0, 0.4, 0], [-30, 0, 0, 0.4, 0], [35, 0, 0, 0.4, 0], [-62, 0, 0, 0.7, 0], [75, 0, 0, 0.4, 0], [125, 0, 0, 0.4, 0], [-8, -34, 0, 0.4, 0], [-10, 24, 0, 0.4, 0], [0, 0, 14, 1, 0], [-20, 0, -8, 0, 1]];
    L.forEach(([yaw, pitch, roll, sorrow, soft], i) => { const X = 540 + (i % 5) * 345, Y = 340 + Math.floor(i / 5) * 630, h = FA.fatherHead({ x: X, y: Y, k: 370, yaw, pitch, roll, sorrow, soft, t: 1 }); s += h.back + h.front + lab(X - 150, Y + 290, `yaw ${yaw} pitch ${pitch} roll ${roll} sorrow ${sorrow} soft ${soft}`, 17); });
    await shot("heads-" + v, 2280, 1290, s, 1200); },
  async poses(v) { const bg = `<rect width="1080" height="1920" fill="#14262f"/>`, L = [["front", { n: 0, t: 1 }], ["front", { n: 6, t: 1, lift: 0.6 }], ["front", { n: 14, t: 1, lift: 1 }], ["bail", { u: 0.47, t: 1 }], ["bail", { u: 0.13, n: 6, t: 1 }], ["kneel", { t: 1, n: 0 }], ["kneel", { t: 1, n: 14 }], ["takeback", { u: 1, t: 1, n: 6 }], ["fall", { u: 0.6, t: 1, n: 14, water: 1440 }], ["arm", { u: 0.47, n: 0 }], ["arm", { u: 0.13, n: 3 }], ["arm", { u: 0.3, n: 6 }], ["kneel", { t: 1, n: 6 }], ["front", { t: 1, n: 6 }], ["bail", { u: 0.3, n: 14, t: 1 }], ["takeback", { u: 0.45, t: 1, n: 6 }], ["fall", { u: 0.35, t: 1, n: 8, water: 1440 }], ["arm", { u: 0.47, n: 6 }]], only = process.argv[4]?.split(",").map(Number) ?? L.map((_, i) => i);
    const c = only.map((i) => { const [p, st] = L[i]; FY.mood("lamp"); const f = p === "arm" ? FA.arm(1, st) : FA.father(p, st); console.log(i, p, JSON.stringify(st), kb(f.svg)); return FY.defs() + bg + f.svg + lab(30, 60, p + " " + JSON.stringify(st), 40); }); const z = 0.45, cols = Math.min(6, only.length); await shot("poses-" + v, cols * (1080 * z + 8), Math.ceil(only.length / cols) * (1920 * z + 8), grid(c, cols, z), +process.argv[5] || 1900); },
  async motion(v) { FY.mood("lamp"); const F = 12, z = 0.0925, rows = [
      ["bail", (i) => FA.father("bail", { t: i / F, u: FA.bailPhase(i / F, [0.1, 1.0]), n: 4 }).svg], ["arm", (i) => FA.arm(i / F, { u: FA.bailPhase(i / F, [0.1, 1.0]), n: 3 }).svg],
      ["rise", (i) => FA.father("front", { t: i / F, n: 14, rise: i / 11, lift: FY.clamp(i / 5) }).svg], ["take back", (i) => FA.father("takeback", { t: i / F, u: FY.clamp((i - 1) / 9), n: 8 }).svg], ["fall", (i) => FA.father("fall", { t: i / F, u: i / 11, n: 8, water: 1440 }).svg],
      ["well", (i) => TW.well(i / 5, { fall: i / 11 }), "under"], ["tower", (i) => TW.tower(i / 6, { bend: bendF(0.3) }), "under"]];
    let s = ""; rows.forEach(([nm, fn, m], r) => { FY.mood(m ?? "lamp"); for (let i = 0; i < 12; i++) s += `<svg x="${i * (1080 * z + 3)}" y="${r * (1920 * z * 0.94 + 3)}" width="${1080 * z}" height="${1920 * z * 0.94}" viewBox="0 100 1080 ${1920 * 0.94}"><rect width="1080" height="1920" fill="#14262f"/>${fn(i)}</svg>`; s += lab(4, r * (1920 * z * 0.94 + 3) + 14, nm, 13); });
    await shot("motion-" + v, 12 * (1080 * z + 3), 7 * (1920 * z * 0.94 + 3), s, 1250); },
  async jumps() { FY.mood("lamp"); const A = { bail: (t) => FA.fatherBody("bail", { t, u: FA.bailPhase(t, [0.1, 1.0, 1.9]), n: 6 }).at, arm: (t) => { const a = FA.arm(t, { u: FA.bailPhase(t, [0.1, 1.0, 1.9]), n: 3 }).at; return { grip: a.grip, cup: a.cup, wristR: a.wrist, elbowR: a.elbow }; }, front: (t) => FA.fatherBody("front", { t, lift: FY.clamp(t / 1.2), n: 14 }).at, takeback: (t) => FA.fatherBody("takeback", { t, u: FY.clamp(t / 1.1), n: 6 }).at };
    for (const [nm, f] of Object.entries(A)) { let P = null, m = {}, acc = {}, V = {}; for (let i = 0; i < 90; i++) { const a = f(i / 30); for (const q of ["grip", "cup", "wristR", "wristL", "elbowR"]) if (a[q]) { if (P) { const v = [a[q][0] - P[q][0], a[q][1] - P[q][1]]; m[q] = Math.max(m[q] ?? 0, Math.hypot(...v)); if (V[q]) acc[q] = Math.max(acc[q] ?? 0, Math.hypot(v[0] - V[q][0], v[1] - V[q][1])); V[q] = v; } } P = a; } console.log(nm, "px/frame", JSON.stringify(m, (k, v) => typeof v === "number" ? Math.round(v) : v), "change", JSON.stringify(acc, (k, v) => typeof v === "number" ? Math.round(v) : v)); } },
  async big(v) { FY.mood("lamp"); const [, , , , p, st, box = "0,0,1080,1920"] = process.argv, b = box.split(",").map(Number), o = JSON.parse(st), f = p === "arm" ? FA.arm(o.t ?? 1, o) : FA.father(p, o); await shot("big-" + v, b[2], b[3], `<svg width="${b[2]}" height="${b[3]}" viewBox="${b.join(" ")}"><rect width="1080" height="1920" fill="#14262f"/>${f.svg}</svg>`, 1000); },
  async one(v) { FY.resetIds(); const a = frame("under", () => TW.tower(1.2, {})); await shot("one-" + v, 1080, 1920, a.all, 1900); },
};
await A[process.argv[2]](process.argv[3] ?? "a");
