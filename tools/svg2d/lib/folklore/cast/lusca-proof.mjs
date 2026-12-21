// The Lusca proof (K1, 21 Dec 2026): the scenes of the proof board (CLIP/proof/lusca-moves.mjs, with a TIMELINE for the gates) and the four sheets.
//   node tools/svg2d/lib/folklore/cast/lusca-proof.mjs [A|B|C|D ...] [--out <dir>]   -> <dir>/lusca<A..D>.jpg, F = fixC-lusca.jpg, long edge <= 1200
// Stand-ins (rope, wood, hull, leg, sand, water) are plain shapes: they belong to the boat, sea and people builders. The head is a stock man.
import { createRequire } from "node:module";
import { writeFileSync, mkdirSync, readFileSync } from "node:fs";
import { pathToFileURL, fileURLToPath } from "node:url";
import * as LU from "../../legend-lusca-look.mjs";
import * as K from "./lusca.mjs";
import { preset } from "../stock/presets.mjs";
import { drawLayered } from "../stock/layers.mjs";
import { resetIds as stockIds } from "../stock/stock.mjs";
const { M, E, lerp, clamp } = LU;
export const W = 1080, H = 1920, FPS = 30;
const REF = fileURLToPath(new URL("../../../../../storyboards/series/legend/lusca/design/ref/", import.meta.url));
const box = (c) => `<rect x="-3000" y="-3000" width="8000" height="8000" fill="${c}"/>`;
const pathD = (p) => p.map((q, i) => (i ? "L" : "M") + q.map((v) => v.toFixed(1))).join(""), sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const ropeS = (p, w = 13) => `<path d="${pathD(p)}" fill="none" stroke="${M.ink}" stroke-width="${w + 5}" stroke-linejoin="round" stroke-linecap="round"/><path d="${pathD(p)}" fill="none" stroke="${E.rope}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/><path d="${pathD(p)}" fill="none" stroke="${E.ropeD}" stroke-width="${w * 0.7}" stroke-dasharray="3 14"/>`;
const sag = (a, b, s, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + s * 4 * u * (1 - u)]; });
const man = () => { for (const id of ["papa-fisher", "man-woodcutter"]) try { return preset(id, { owner: "papa" }); } catch { /* next */ } return null; };
// the stock head at k 220 in profile: its outline in hh from the head's logged centre
let HEADC = null;
function papa(at, k) { const keep = globalThis.__HEADLOG; globalThis.__HEADLOG = []; const P = man(), s = P ? drawLayered(P, { expr: "calm" }, { x: at[0], y: at[1], k, yaw: 80, on: "floor" }) : ""; const e = globalThis.__HEADLOG[0]; HEADC = e; if (keep) { keep.push(...globalThis.__HEADLOG); } globalThis.__HEADLOG = keep; return s; }
const splitBg = () => `<rect width="1080" height="980" fill="${M.sky1}"/><rect y="980" width="1080" height="940" fill="${M.underTop}"/><path d="M0,1290Q540,1230 1080,1290V1920H0Z" fill="${M.underMid}"/><path d="M0,1610Q540,1530 1080,1610V1920H0Z" fill="${M.sandD}"/><path d="M0,1640Q540,1560 1080,1640V1920H0Z" fill="${M.sand}"/><ellipse cx="540" cy="1660" rx="440" ry="105" fill="${M.hole}"/><path d="M0,770H1080V975Q540,1030 0,965Z" fill="${M.hull}"/><path d="M0,800H1080V850H0Z" fill="${M.stripe}"/><path d="M528,840L592,840L578,1000Q590,1035 566,1042Q540,1036 546,1000Z" fill="#7a4a30" stroke="${M.ink}" stroke-width="4"/>`;

const ROPE = sag([60, 1010], [1020, 990], 120), LEG = { a: [560, 1240], b: [572, 960], r: 56 };
export const SCENES = {
  snap: { dur: 1.6, mood: "threat", crop: [180, 560, 720, 720], draw: (t) => box(M.underTop) + K.snapAt(t, { target: [540, 900], root: [760, 1980], k: 230, t0: 0.5, seed: 2, owner: "lusca.snap" }).svg },
  feelHead: { dur: 3, mood: "threat", crop: [140, 420, 800, 800], draw: (t) => { const s = papa([470, 2560], 250), h = HEADPTS(); return box("#241d4e") + s + K.feelPath(t, { points: h, root: [820, -500], rootDir: 110, k: 190, t0: 0.4, seed: 3, up: [0.75, -0.66], trace: "none", owner: "lusca.feel", touch: { id: "papa" } }).svg; } },
  ropeWalk: { dur: 3.8, mood: "threat", crop: [60, 620, 900, 900], draw: (t) => { const o = { points: ROPE, root: [420, -300], k: 190, t0: 0.35, close: 1.7, rip: 2.5, away: [1, -0.1], seed: 4, owner: "lusca.walk", touch: { id: "rope" } }, r = K.rippedOff(t, o), u = sm((t - 2.5) / 0.3), rp = ROPE.map(([x, y]) => [x + 260 * u, y - 420 * u * Math.sin(Math.PI * clamp(x / 1080))]); return box("#241d4e") + r.back + ropeS(rp) + r.front; } },
  ankle: { dur: 1.6, mood: "milk", crop: [160, 700, 720, 720], draw: (t) => { const r = K.ankleGrip(t, { seg: LEG, path: [[60, 560, 80], [-60, 860, 150], [260, 1000, 190], [470, 1100, 80]], k: 200, t0: 0.6, seed: 5, pull: (x) => sm((x - 0.9) / 0.3), owner: "lusca.ankle", trace: "none" }); return box(M.sand) + r.back + leg() + r.front; } },
  rimIn: { dur: 2, mood: "threat", crop: [40, 560, 1000, 1000], draw: (t) => { const r = K.rim([[40, 1000], [1040, 960]], [0.3, 0.55, 0.85, 1.1], t, { k: 190, view: "in" }); return box(M.sky0) + r.back + wood([[0, 1002], [1080, 959]], M.plankD, M.plank, M.plankLit) + r.front; } },
  rimOut: { dur: 2, mood: "threat", crop: [40, 560, 1000, 1000], draw: (t) => { const r = K.rim([[40, 1000], [1040, 960]], [0.3, 0.6, 0.9], t, { k: 180, view: "out", seed: 2, leave: [null, 1.5, null] }); return box(M.sky0) + r.back + wood([[0, 1002], [1080, 959]], M.hullD, M.hull, M.stripe) + r.front; } },
  drag: { dur: 1.4, mood: "threat", crop: [60, 500, 960, 960], draw: (t) => { const r = K.dragOff(t, { target: [760, 760], root: [200, 1700], dir: -28, k: 170, t0: 0.2, dur: 1.1, state: "rope", seed: 6, owner: "lusca.drag" }), a = r.pts.dir * Math.PI / 180, p = r.at, d = [-Math.sin(a), Math.cos(a)], L = [[p[0] - d[0] * 160, p[1] - d[1] * 160], p, [p[0] + d[0] * 160, p[1] + d[1] * 160]]; return box(M.underMid) + r.back + (r.back ? ropeS(L) : "") + r.front; } },
  crowd: { dur: 2.4, mood: "lantern", crop: [0, 0, 1080, 1920], draw: (t) => splitBg() + K.crowd(13, 1, null, t).svg },
  forest: { dur: 2, mood: "threat", crop: [0, 0, 1080, 1920], draw: (t) => box(M.underMid) + `<path d="M-20,0H1100V540Q560,690 -20,590Z" fill="${M.hull}"/><path d="M-20,430H1100V540Q560,690 -20,590Z" fill="${M.hullD}"/>` + K.forest([[70, 560], [540, 620], [1010, 540]], t, { times: [0.3, 0.1, 0.5, 0.2, 0.6, 0.4, 0.7, 0.15] }).svg },
  shaft: { dur: 3, mood: "deep", crop: [0, 0, 1080, 1920], draw: (t) => { const light = [540, lerp(560, 820, sm(t / 3))], lit = lerp(1, 0.85, t / 3), w = K.walls(t, { light, lit }); return shaftBg() + w.back + K.eye(sm((t - 1) / 0.47), t, { at: [540, 1500], light: 1 }).svg + `<path d="M${light[0]},${light[1] - 120}L${light[0] + 60},${light[1] - 20}L${light[0] + 48},${light[1] + 90}H${light[0] - 48}L${light[0] - 60},${light[1] - 20}Z" fill="${M.plank}" stroke="${M.ink}" stroke-width="4"/><circle cx="${light[0]}" cy="${light[1] - 70}" r="16" fill="${E.lanternCore}"/>` + w.front; } },
};
const shaftBg = () => { let g = box(M.holeWall); [[700, 1000], [560, 830], [430, 640], [310, 460]].forEach(([rx, ry], i) => { const c = [540, lerp(960, 1300, i / 3)], p = Array.from({ length: 40 }, (_, j) => { const a = j / 40 * Math.PI * 2, r = 1 + 0.05 * (LU.hash(i * 50 + j) - 0.5) * 2; return [c[0] + Math.cos(a) * rx * r, c[1] + Math.sin(a) * ry * r]; }); g += `<path d="${pathD(p)}Z" fill="${LU.mix(M.holeWall, M.hole, [0.3, 0.55, 0.78, 1][i])}"/>`; }); return g; };
const wood = (p, a, b, c) => `<path d="M${p[0]}L${p[1]}V2400H0Z" fill="${a}"/><path d="M${p[0]}L${p[1]}V${p[1][1] + 110}L0,${p[0][1] + 110}Z" fill="${b}"/><path d="M${p[0]}L${p[1]}V${p[1][1] + 26}L0,${p[0][1] + 26}Z" fill="${c}"/>`;
const leg = () => `<path d="M500,300L510,1230Q500,1290 400,1330Q390,1360 420,1362H640Q650,1300 628,1240L648,300Z" fill="#8a5a3c" stroke="${M.ink}" stroke-width="5"/><path d="M620,300L606,1230Q640,1290 640,1360L648,300Z" fill="#6a4030"/>`;
// the way over the stock head in profile (faces right): crown, hair line, brow, nose bridge, nose tip, lip, chin
function HEADPTS() { const e = HEADC; if (!e) return [[300, 800], [500, 700], [700, 800]]; const k = e.k ?? 1, o = e.o ?? [0, 0], c = [o[0] + e.head[0] * k, o[1] + e.head[1] * k], h = (e.headH ?? 1) * k; return PROFILE.map(([x, y]) => [c[0] + x * h, c[1] + y * h]); }
const PROFILE = [[-0.4, -0.40], [-0.25, -0.55], [-0.04, -0.61], [0.16, -0.56], [0.32, -0.43], [0.40, -0.26], [0.41, -0.1], [0.42, 0], [0.47, 0.10], [0.41, 0.17], [0.40, 0.28]];
export const _head = () => HEADC;

export function board(ids) {
  const TIMELINE = []; let t0 = 0; ids.forEach((id, i) => { const e = +(t0 + SCENES[id].dur).toFixed(3); TIMELINE.push({ id: `${i + 1}-${id}`, sc: id, at: t0, end: e }); t0 = e; });
  const draw = (t) => { const sh = TIMELINE.find((x) => t < x.end) ?? TIMELINE.at(-1), s = SCENES[sh.sc]; LU.resetIds(); stockIds(); LU.mood(s.mood); return LU.defs() + s.draw(Math.min(s.dur - 1e-4, Math.max(0, t - sh.at))) + LU.grade() + LU.vignette(); };
  return { W, H, FPS, HEAD: "", TIMELINE, DUR: t0, draw, SUBS: { on: false } };
}

// ---- sheets
const uniq = (svg, i) => svg.replace(/id="([^"]+)"/g, `id="$1_${i}"`).replace(/url\(#([^)]+)\)/g, `url(#$1_${i})`).replace(/href="#([^"]+)"/g, `href="#$1_${i}"`);
let CI = 0;
const cell = (x, y, w, h, vb, svg, lab = "", sz = 15) => `<svg x="${x}" y="${y}" width="${w - 2}" height="${h - 2}" viewBox="${vb.join(" ")}" preserveAspectRatio="xMidYMid slice">${uniq(svg, CI++)}</svg>` + (lab ? `<text x="${x + 6}" y="${y + sz + 3}" font-family="Georgia, serif" font-size="${sz}" fill="#fff" stroke="#14142a" stroke-width="3" paint-order="stroke">${lab}</text>` : "");
const pic = (f, x, y, w, h, crop) => { const b = readFileSync(REF + f).toString("base64"), [cx, cy, cw, ch, W0, H0] = crop; return `<svg x="${x}" y="${y}" width="${w - 2}" height="${h - 2}" viewBox="${cx} ${cy} ${cw} ${ch}" preserveAspectRatio="xMidYMid slice"><image href="data:image/jpeg;base64,${b}" width="${W0}" height="${H0}"/></svg>`; };
const sceneAt = (id, t) => { const s = SCENES[id]; LU.resetIds(); stockIds(); LU.mood(s.mood); return s.draw(t); };
const GR = {   // one grip at size k in a 560 x 560 box, the contact in the middle
  rope: (k, side) => { const L = [[330, 0], [285, 280], [225, 560]], r = K.ropeGrip(1, { line: L, u: 0.5, root: [-300, 760], rootDir: -50, k, seed: 4, side }); return [r, ropeS(L, 0.07 * k)]; },
  "rope, back view": (k, side) => { const L = sag([0, 290], [560, 260], 20), r = K.ropeGrip(1, { line: L, u: 0.5, root: [420, -500], k, seed: 7, view: "back", side }); return [r, ropeS(L, 0.07 * k)]; },
  "gunwale, inside": (k, side) => { const r = K.edgeGrip(1, { point: [280, 270], k, seed: 6, view: "in", side }); return [r, wood([[0, 270], [560, 270]], M.plankD, M.plank, M.plankLit)]; },
  "gunwale, outside": (k, side) => { const r = K.edgeGrip(1, { point: [280, 220], k, seed: 8, view: "out", side }); return [r, wood([[0, 220], [560, 220]], M.hullD, M.hull, M.stripe)]; },
  "hull, flat": (k, side) => { const r = K.lusca({ root: [620, 1000], rootDir: -100, target: [280, 280], dir: -92, state: "flat", k, t: 0.4, seed: 10, side, life: 0, wristBend: 34, bendSide: -1 }); return [{ ...r, back: r.back, front: r.front }, `<path d="M0,0H560V320Q280,360 0,320Z" fill="${M.hull}"/>`]; },
  ankle: (k, side) => { const s = { a: [300, 440], b: [312, 120], r: 0.27 * k }, r = K.ankleGrip(1, { seg: s, root: [-500, 560], rootDir: -30, k, seed: 5, side }), w = 0.27 * k; return [r, `<path d="M${312 - w * 1.1},0L${300 - w},470Q${300 - w * 1.4},${520} ${300 - w * 2.6},560H${300 + w}L${312 + w * 1.15},0Z" fill="#8a5a3c" stroke="${M.ink}" stroke-width="4"/>`]; },
};
// the fix sheet (F1c): what the design check asked for, before (the sheets of 21 Dec, if they are still there) and after
const FIX = {
  eye: (op) => { LU.resetIds(); LU.mood("deep"); const light = [540, 760], w = K.walls(1.2, { light }); return shaftBg() + w.back + K.eye(op, 1.2).svg + `<path d="M540,650L600,750L588,860H492L480,750Z" fill="${M.plank}" stroke="${M.ink}" stroke-width="4"/><circle cx="540" cy="700" r="16" fill="${E.lanternCore}"/>` + w.front; },
  ankle: () => { LU.resetIds(); LU.mood("milk"); const seg = { a: [742, 1720], b: [752, 1500], r: 46 }, r = K.ankleGrip(1, { seg, seed: 5 }); return box(M.sand) + `<path d="M0,0H1080V985H0Z" fill="${M.waterMid}"/><ellipse cx="300" cy="960" rx="280" ry="62" fill="${M.hole}"/>` + r.back + `<path d="M690,1200L701,1700Q690,1740 610,1772H796L806,1200Z" fill="#8a5a3c" stroke="${M.ink}" stroke-width="5"/>` + r.front; },
  rope: (rip) => { LU.resetIds(); LU.mood("threat"); const L = [[-60, 1010], [1140, 950]], o = { points: [L[0], [780, 968]], root: [-200, 100], close: 1.5, t0: 0.2, up: [0, -1], seed: 4 }, r = rip ? K.rippedOff(2.3, { ...o, wide: 420, rip: 2, away: [1, 0.3] }) : K.closeOnRope(2, { ...o, wide: 450 }); return box("#241d4e") + r.back + ropeS(L, 22) + r.front; },
};
const SHEETS = {
  F: () => {
    let g = box("#14142a"); const w = 240, h = 427, OLD = "/mnt/project-files/videos/folklore-legend/lusca/sheets/", old = (f, x, y, W1, H1, c) => { try { return `<svg x="${x}" y="${y}" width="${W1 - 2}" height="${H1 - 2}" viewBox="${c.slice(0, 4).join(" ")}" preserveAspectRatio="xMidYMid slice"><image href="data:image/jpeg;base64,${readFileSync(OLD + f).toString("base64")}" width="${c[4]}" height="${c[5]}"/></svg><text x="${x + 6}" y="${y + 18}" font-family="Georgia, serif" font-size="15" fill="#fff">before</text>`; } catch { return ""; } };
    g += old("luscaC.jpg", 0, 0, w, h, [0, 20, 298, 510, 1200, 1043]) + old("luscaC.jpg", 0, h, w, h, [602, 20, 296, 510, 1200, 1043]) + old("luscaB.jpg", 0, 2 * h, w, h / 2, [600, 0, 198, 184, 1200, 1115]) + old("luscaB.jpg", 0, 2.5 * h, w, h / 2, [600, 930, 198, 184, 1200, 1115]);
    g += cell(w, 0, 1.5 * w, 1.5 * h, [0, 0, 1080, 1920], sceneAt("crowd", 0), "frame 0 crowd") + cell(2.5 * w, 0, 1.5 * w, 1.5 * h, [0, 0, 1080, 1920], FIX.eye(1), "eye open 1") + cell(4 * w, 0, w, 0.75 * h, [0, 760, 1080, 1160], FIX.eye(0), "open 0") + cell(4 * w, 0.75 * h, w, 0.75 * h, [0, 760, 1080, 1160], FIX.eye(0.5), "open 0.5");
    g += cell(w, 1.5 * h, 1.5 * w, 1.5 * h, [0, 800, 1080, 1120], FIX.ankle(), "ankle path, 27-30") + cell(2.5 * w, 1.5 * h, 1.25 * w, 1.5 * h, [60, 60, 1080, 1500], FIX.rope(false), "closeOnRope, wide 450") + cell(3.75 * w, 1.5 * h, 1.25 * w, 1.5 * h, [60, 60, 1080, 1500], FIX.rope(true), "rippedOff + 0.3 s, wide 420");
    return [1200, 3 * h, g];
  },
  A: () => {
    LU.resetIds(); LU.mood("threat"); let g = box("#14142a"); const bg = box("#1b1e58");
    [[40, [40, 480], [450, 130]], [90, [-60, 560], [450, 150]], [140, [-260, 700], [470, 200]], [220, [-420, 900], [440, 250]]].forEach(([k, a, b], i) => { g += cell(i * 300, 0, 300, 300, [0, 0, 600, 600], bg + K.lusca({ root: a, target: b, rootDir: -62, dir: -44, k, t: 0.7, seed: [3, 8, 5, 3][i], side: -1, strip: i % 2 ? 62 : -62, trace: ["none", "rope", "cuff", "ring"][i], bow: 0.05, state: "reach" }).svg, `k ${k}`); });
    const st = Object.keys(K.STATES), cw = 120, ch = 170; st.forEach((s, i) => [1, -1].forEach((sd, j) => { const x = i % 10 * cw, y = 300 + j * ch; g += cell(x, y, cw, ch, [-150, -215, 300, 425], bg + K.lusca({ root: [40 * sd, 640], target: [0, 0], dir: -90, k: 190, state: s, side: sd, t: 0.6, seed: 11 + i, life: 0, trace: "none", wristBend: 0 }).svg, `${s} ${sd > 0 ? "L" : "R"}`, 13); }));
    [["none", 5], ["ring", 1], ["cuff", 2], ["rope", 3], ["barnacles", 4]].forEach(([tr, sd], i) => { g += cell(i * 240, 640, 240, 260, [-190, -260, 380, 410], bg + K.lusca({ root: [-420, 700], rootDir: -70, target: [0, -40], dir: -58, k: 230, state: "reach", side: i % 2 ? 1 : -1, t: i * 0.6, seed: sd, trace: tr }).svg, `reach t ${(i * 0.6).toFixed(1)}, trace ${tr}`); });
    return [1200, 900, g];
  },
  B: () => {
    LU.resetIds(); LU.mood("threat"); let g = box("#14142a"); const bg = box("#1b1e58"); let y = 0;
    for (const [n, f] of Object.entries(GR)) { const h = 186; [[90, 1], [140, -1], [220, 1], [220, -1]].forEach(([k, sd], i) => { const [r, thing] = f(k, sd); g += cell(i * 200, y, 200, h, [70, 70, 420, 390], bg + r.back + (n === "hull, flat" ? thing : thing) + r.front, `${n} k ${k}`, 12); }); const [r] = f(200, 1); g += cell(800, y, 200, h, [70, 70, 420, 390], bg + r.back, "back layer", 12) + cell(1000, y, 200, h, [70, 70, 420, 390], bg + r.front, "front layer", 12); y += h; }
    return [1200, y, g];
  },
  C: () => {
    let g = box("#14142a"); const w = 300, h = 533;
    g += cell(0, 0, w, h, [0, 0, 1080, 1920], sceneAt("crowd", 0), "frame 0, t 0") + pic("key-I1.jpg", w, 0, w, h, [0, 0, 670, 1190, 670, 1190]) + cell(2 * w, 0, w, h, [0, 0, 1080, 1920], sceneAt("shaft", 2.6), "shaft walls + eye") + pic("key-I7.jpg", 3 * w, 0, w, h, [0, 0, 670, 1190, 670, 1190]);
    LU.resetIds(); LU.mood("deep"); g += cell(0, h, 600, 340, [100, 180, 880, 500], box(M.hole) + K.eye(1, 1, { at: [540, 430], w: 560, light: 1 }).svg, "eye open 1, light 1") + pic("lusca-sheet.try1.jpg", 600, h, 600, 340, [656, 478, 534, 293, 1190, 1128]);
    [[0, 0.6], [0.3, 0.8], [0.7, 0.9], [1, 0.45]].forEach(([op, li], i) => { LU.resetIds(); g += cell(i * 200, h + 340, 200, 170, [140, 190, 800, 680], box(M.hole) + K.eye(op, 1 + i, { at: [540, 520], w: 520, light: li }).svg, `open ${op}, light ${li}`, 12); });
    LU.mood("threat"); [0, 2].forEach((t, i) => { LU.resetIds(); g += cell(800 + i * 200, h + 340, 200, 170, [0, 80, 1080, 918], box(M.waterPale) + `<ellipse cx="540" cy="540" rx="430" ry="430" fill="${M.hole}"/>` + K.holeShadow(t, { cx: 540, cy: 540, rx: 430, ry: 430 }).svg, `holeShadow t ${t}`, 12); });
    return [1200, h + 510, g];
  },
  D: () => {
    let g = box("#14142a"), y = 0; const cw = 100, ch = 100;
    for (const [id, a, n] of [["snap", 0.25, 12], ["feelHead", 0.1, 12], ["feelHead", 1.6, 12], ["ropeWalk", 0.1, 12], ["ropeWalk", 1.6, 12], ["ropeWalk", 2.4, 12], ["ankle", 0.3, 12], ["rimIn", 0, 12], ["rimOut", 0.1, 12], ["drag", 0.1, 12]]) { for (let i = 0; i < n; i++) { const t = a + i / 8; if (t > SCENES[id].dur - 0.01) continue; g += cell(i * cw, y, cw, ch, SCENES[id].crop, sceneAt(id, t), i ? t.toFixed(2) : `${id} ${t.toFixed(2)}`, 11); } y += ch; }
    return [1200, y, g];
  },
};
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2), oi = a.indexOf("--out"), OUT = oi >= 0 ? a[oi + 1] : "/mnt/project-files/videos/folklore-legend/lusca/sheets", want = a.filter((x, i) => !x.startsWith("--") && (oi < 0 || i !== oi + 1));
  mkdirSync(OUT, { recursive: true });
  const require = createRequire(import.meta.url); let chromium; try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("/opt/node-tools/node_modules/playwright")); }
  const b = await chromium.launch();
  for (const n of Object.keys(SHEETS)) { if (want.length && !want.includes(n)) continue; const [w, h, g] = SHEETS[n](), S = n === "F" ? 0.93 : 1, name = n === "F" ? "fixC-lusca" : `lusca${n}`, p = await b.newPage({ viewport: { width: Math.round(w * S), height: Math.round(h * S) } }); await p.setContent(`<body style="margin:0;background:#000"><svg xmlns="http://www.w3.org/2000/svg" width="${w * S}" height="${h * S}" viewBox="0 0 ${w} ${h}">${g}</svg></body>`); await p.waitForTimeout(150); writeFileSync(`${OUT}/${name}.jpg`, await p.screenshot({ type: "jpeg", quality: 88 })); await p.close(); console.log("wrote", `${OUT}/${name}.jpg`, `${w}x${h}`); }
  await b.close();
}
