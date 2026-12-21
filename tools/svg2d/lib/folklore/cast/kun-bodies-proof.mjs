// K2 proof sheets: node kun-bodies-proof.mjs <sheet ...> [--out dir]   (hands | girl | mama | ghost | neck | motion | pair)
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import * as KU from "../../legend-kun-look.mjs";
import * as H from "./kun-hands.mjs";
import * as B from "./kun-bodies.mjs";
import { girlHead, kunHead } from "./kun-heads.mjs";
import { nail, nailFall, FALL } from "./kun-nail.mjs";
const { M } = KU;
// one person: body + K1's head in the contract's order
export function person(who, pose, st, h = {}) {
  const b = { girl: B.girlBody, mama: B.mamaBody, ghost: B.ghostBody }[who](pose, st), a = b.at.headAt, o = { t: st.t ?? 0, seed: st.seed ?? 1, ...a, ...h };
  const H1 = who === "girl" ? girlHead({ expr: "calm", ...o }) : kunHead({ expr: who === "ghost" ? "pity" : "warm", turn: who === "ghost" ? 1 : 0, ...o });
  return { b, h: H1, svg: H1.back + b.back + b.front + H1.front + b.hands };
}
const cell = (x, y, w, h, inner, lab, bg = "#b56a35") => `<svg x="${x}" y="${y}" width="${w - 6}" height="${h - 6}" viewBox="0 0 ${w - 6} ${h - 6}"><rect width="${w}" height="${h}" fill="${bg}"/>${inner}<text x="8" y="22" font-family="Georgia" font-size="19" fill="#fff">${lab}</text></svg>`;
const floor = (y, w = 1200) => `<rect y="${y}" width="${w}" height="900" fill="#7c4836"/>`;
const grid = (L, cols, w, h, bg) => { let s = ""; L.forEach(([lab, inner], i) => { s += cell((i % cols) * w, Math.floor(i / cols) * h, w, h, inner, lab, bg); }); return [cols * w, Math.ceil(L.length / cols) * h, s]; };
export const page = (w, h, body, bg = "#c9843f") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="${bg}"/>${H.motifDefs()}${body}</svg>`;
const txt = (s, x, y, z = 20, c = "#1c1424") => `<text x="${x}" y="${y}" font-family="Georgia" font-size="${z}" fill="${c}">${s}</text>`;
const key = (n) => "data:image/jpeg;base64," + readFileSync(`/home/user/viral-engine/storyboards/series/legend/kuntilanak/design/ref/${n}.jpg`).toString("base64");
// frame 0: Mama sits, the girl kneels behind her, two fingers on the nail
export function pairSit({ x = 671, y = 1862, k = 295, t = 0, mode = "pinch", hold = {}, girl = {}, mama = {}, gh = {}, mh = {} }) {
  const b1 = B.mamaBody("sit", { x, y, k, t, seed: 2, ...mama }), H1 = kunHead({ ...b1.at.headAt, expr: "warm", look: [-0.9, 0.1], turn: 0, t, seed: 2, hair: { mode: "side" }, ...mh });
  const N = B.neckHold(mode, { nape: H1.at.nape, k, t, ...hold });
  const b2 = B.girlBody("kneel", { x: x - 1.4 * k, y: y - 0.4 * k, k, t, seed: 1, lean: 1, far: N.arm, ...girl }), H2 = girlHead({ ...b2.at.headAt, expr: "wonder", look: [0.9, 0.3], t, seed: 1, ...gh });
  return { svg: H2.back + b2.back + b2.front + H2.front + b2.handsUnder + H1.back + b1.back + b1.front + H1.front + N.svg + b2.hands + b1.hands, miss: b2.at.miss.far, N, H1, H2, b1, b2 };
}
// shot 33: the same two places, the roles swapped (key-I9)
export function pairSwap({ x = 671, y = 1862, k = 295, t = 0, mode = "pinch", hold = {}, girl = {}, mama = {}, gh = {}, mh = {} }) {
  const b1 = B.girlBody("sitFront", { x, y, k, t, seed: 1, ...girl }), H1 = girlHead({ ...b1.at.headAt, expr: "sweetSmile", look: [-0.9, 0], t, seed: 1, hair: { mode: "loose" }, ...gh });
  const N = B.neckHold(mode, { nape: H1.at.nape, k, t, small: true, ...hold });
  const b2 = B.mamaBody("kneelBehind", { x: x - 1.42 * k, y: y - 0.3 * k, k, t, seed: 2, lean: 6, far: { ...N.arm, l: [0.8, 0.78] }, ...mama }), H2 = kunHead({ ...b2.at.headAt, expr: "shocked", look: [0.8, 0.8], turn: 0, t, seed: 2, hair: { mode: "back" }, ...mh });
  return { svg: H2.back + b2.back + b2.front + H2.front + b2.handsUnder + H1.back + b1.back + b1.front + H1.front + N.svg + b2.hands + b1.hands, miss: b2.at.miss.far, N };
}
// shot 16: one clock for both; x = where Mama stood at phase 0
export function pairWalk({ x = 520, y = 1590, k = 190, t = 0, phase = 0, turn = 0.6, grow = 0, girl = {}, mama = {}, stride }) {
  const b1 = B.mamaBody("bent", { x, y, k, t, seed: 2, phase, stride, skinGrey: 0.9, nails: 0.6, ...mama }), H1 = kunHead({ ...b1.at.headAt, expr: "frightened", look: [0.8, 0], turn, t, seed: 2, hair: { mode: "back", grow } });
  const N = B.neckHold("press", { nape: H1.at.nape, k, t, bent: 1, out: 0.16, roll: 30 });
  const b2 = B.girlBody("tiptoe", { x: x - 1.62 * k, y: y - 0.02 * k, k, t, seed: 1, phase, stride, far: { ...N.arm, l: [0.72, 0.64] }, ...girl }), H2 = girlHead({ ...b2.at.headAt, expr: "strain", look: [0.9, -0.3], t, seed: 1 });
  return { svg: H2.back + b2.back + b2.front + H2.front + b2.handsUnder + H1.back + b1.back + b1.front + H1.front + N.svg + b2.hands + b1.hands, miss: b2.at.miss.far, N };
}
export const SHEETS = {
  hands() {
    KU.mood("calm"); const names = Object.keys(H.HANDS), cw = 235, cols = 8; let s = ""; const sizes = ["child", "woman", "ghost"], rows = Math.ceil(names.length / cols);
    sizes.forEach((z, zi) => names.forEach((nm, i) => { const x = (i % cols) * cw, y = (zi * rows + Math.floor(i / cols)) * cw, P = H.HANDS[nm], k = { child: 370, woman: 300, ghost: 215 }[z];
      const wx = x + 40, wy = y + (P.arm < -20 ? 165 : 115), a = P.arm * Math.PI / 180, h = H.hand(nm, { x: wx, y: wy, k, size: z, w: 6 }), L = 130;
      const am = H.arm({ from: [wx - Math.cos(a) * 400, wy - Math.sin(a) * 400], to: [wx, wy], k, size: z, sleeve: null, lw: 6 });
      s += `<svg x="${x}" y="${y}" width="${cw - 4}" height="${cw - 4}" viewBox="${x} ${y} ${cw - 4} ${cw - 4}"><rect x="${x}" y="${y}" width="${cw}" height="${cw}" fill="${zi === 2 ? "#4a4470" : "#b56a35"}"/>${h.under}${am.svg}${h.over}<circle cx="${h.at.grip[0]}" cy="${h.at.grip[1]}" r="4" fill="#0af"/></svg>` + txt(nm, x + 6, y + 18, 16, "#fff"); }));
    return [cols * cw, sizes.length * rows * cw, s];
  },
  girl() {
    KU.mood("calm"); const w = 470, h = 760, k = 170, y = 700, t = 0.6, L = [];
    const add = (lab, pose, st = {}, hd = {}) => L.push([lab, floor(y - 60) + person("girl", pose, { x: 235, y, k, t, ...st }, hd).svg]);
    add("kneel", "kneel", { k: 200 }, { expr: "wonder" }); add("bust", "bust", { k: 300, y: 480 }); add("wall", "wall", { k: 140 }, { expr: "fear" }); add("wall rub 1", "wall", { rub: 1, k: 140 }, { expr: "uneasy" }); add("stand", "stand", { k: 140 }, { expr: "fear" });
    add("step 0.5", "step", { phase: 0.5, x: 180, k: 140 }); add("step 1", "step", { phase: 1, x: 140, k: 140 }); add("tiptoe 0.4", "tiptoe", { phase: 0.4, x: 180, k: 140 }); add("corner", "corner", { k: 190, turn: 0.4 }, { expr: "fear" }); add("hug", "hug", { k: 140 }); add("hugBehind", "hugBehind", { k: 140 }); add("sitFront", "sitFront", { k: 200 }, { expr: "sweetSmile", hair: { mode: "loose" } });
    return grid(L, 4, w, h);
  },
  mama() {
    KU.mood("calm"); const w = 560, h = 860, k = 200, y = 800, t = 0.6, L = [];
    const add = (lab, pose, st = {}, hd = {}) => L.push([lab, floor(y - 80) + person("mama", pose, { x: 280, y, k, t, ...st }, hd).svg]);
    add("sit", "sit"); add("bust", "bust", { k: 300, y: 430, x: 260 }); add("back", "back", {}, { hair: { mode: "back" } }); add("reachBack 1", "reachBack", { k: 260, y: 430, u: 1 }); add("reachBack .5", "reachBack", { k: 260, y: 430, u: 0.5 });
    add("bent 0.4", "bent", { phase: 0.4, k: 150, x: 200, skinGrey: 0.8 }, { turn: 0.6, expr: "frightened" }); add("standBack", "standBack", { k: 112 }, { hair: { mode: "back" } }); add("kneelBehind", "kneelBehind", {}, { expr: "shocked", hair: { mode: "back" } }); add("combing", "combing", { stroke: 0.3 }, { hair: { mode: "back" } });
    return grid(L, 5, w, h);
  },
  neckclose() {
    const L = [], add = (lab, m, o) => { KU.mood(m); L.push([lab, `<svg width="600" height="1066" viewBox="0 0 1080 1920">${B.neckClose({ t: 0.7, ...o }).svg}</svg>`]); };
    add("2 pinch", "dread", { mode: "pinch", u: 1, grey: 0 }); add("2 pull", "dread", { mode: "pull", u: 1, grey: 0.85, lift: 1 }); add("14 press", "dread", { mode: "press", out: 0.34, bent: 1, grey: 0.7 }); add("14 slip", "dread", { mode: "slip", u: 0.8, bent: 1, grey: 0.9 });
    add("29 set", "moon", { mode: "set", u: 0.6, who: "kun", hairOver: 1, moon: true }); add("31 comb", "dread", { mode: "comb", u: 0.75, who: "girl", grey: 0.5 });
    return grid(L, 3, 606, 1072);
  },
  pair() {
    KU.mood("dread"); const W = 1080, H = 1200, y0 = 760, k = 313; let s = `<rect width="1080" height="1920" fill="#c77a35"/>` + `<rect y="1460" width="1080" height="460" fill="#7c2f3a"/>`;
    const m = pairSit({ k, t: 0.5 }); s += m.svg; console.log("pair", Math.round(m.svg.length / 1024) + " KB", "miss", m.miss.toFixed(1));
    return [2160, 1920, s + `<image href="${key("key-I1")}" x="1080" width="1080" height="1920"/>`];
  },
  swap() { KU.mood("dread"); const m = pairSwap({ k: 300, x: 670, y: 1740 }); console.log("miss", m.miss.toFixed(1)); return [2160, 1920, `<rect width="1080" height="1920" fill="#c77a35"/><rect y="1400" width="1080" height="560" fill="#7c2f3a"/>` + m.svg + `<image href="${key("key-I9")}" x="1080" width="1080" height="1920"/>`]; },
  walk() { KU.mood("dread"); const m = pairWalk({ phase: 1, x: 400 }); console.log("miss", m.miss.toFixed(1)); return [2160, 1920, `<rect width="1080" height="1920" fill="#c77a35"/><rect y="1500" width="1080" height="560" fill="#8e4e3a"/>` + m.svg + `<image href="${key("key-I5")}" x="1080" width="1080" height="1920"/>`]; },
  ghost() {
    KU.mood("moon"); const w = 640, h = 1000, k = 105, y = 930, t = 0.6, L = [];
    const add = (lab, pose, st = {}, hd = {}) => L.push([lab, person("ghost", pose, { x: 320, y, k, t, ...st }, { hair: { mode: "back" }, ...hd }).svg]);
    add("stand (rise 0)", "rise", { u: 0 }); add("rise .5", "rise", { u: 0.5, dist: 6, y: 1200 }); add("hang", "hang", { y: 330, k: 250 }); add("drop .7", "drop", { u: 0.7, dist: 4 }); add("bend", "bend", { u: 1 }); add("embrace", "embrace", { u: 1 });
    return grid(L, 3, w, h, "#3d3570");
  },
};
export async function shoot(jobs) {   // [[svg, w, h, file, scale]]
  const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright"), b = await chromium.launch();
  for (const [svg, w, h, file, sc = 1] of jobs) { const p = await b.newPage({ viewport: { width: Math.ceil(w * sc), height: Math.ceil(h * sc) } }); await p.setContent(`<body style="margin:0"><style>svg{display:block}body>svg{width:${w * sc}px;height:${h * sc}px}</style>${svg}</body>`); await p.screenshot({ path: file, type: "jpeg", quality: 88 }); await p.close(); }
  await b.close();
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2), oi = a.indexOf("--out"), out = oi >= 0 ? a.splice(oi, 2)[1] : "/mnt/project-files/videos/folklore-legend/kuntilanak/sheets"; mkdirSync(out, { recursive: true });
  const jobs = []; for (const n of a.length ? a : Object.keys(SHEETS)) { KU.resetIds(); const [w, h, s, bg] = SHEETS[n](); const svg = page(w, h, s, bg); jobs.push([svg, w, h, `${out}/${n}.jpg`, Math.min(1, 1200 / Math.max(w, h))]); console.log(n, w, h, Math.round(svg.length / 1024) + " KB"); }
  await shoot(jobs);
}
