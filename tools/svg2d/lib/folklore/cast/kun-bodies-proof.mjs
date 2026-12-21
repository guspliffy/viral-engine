// K2 proof sheets: node kun-bodies-proof.mjs <sheet ...> [--out dir]   (hands | bodies-girl | bodies-mama | pair-I1 | pair-I9 | pair-I5 | ghost | neckclose | motion; moves = every move in 8 frames)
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
const e01 = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));   // linear: the bodies ease u themselves
const one = (who, pose, st, h) => person(who, pose, st, h).svg;
export const MOVES = [
  { id: "sit", dur: 2.4, mood: "dread", draw: (t) => B.duoSit({ t, girl: { lean: 1 + 3 * e01(t, 0, 1.2) } }).svg },
  { id: "combSit", dur: 2, mood: "dread", draw: (t) => B.duoSit({ t, mode: "land", hold: { u: e01(t, 1.0, 1.4) } }).svg },
  { id: "walk", dur: 3.2, mood: "dread", draw: (t) => B.duoWalk({ x: 330, y: 1590, k: 180, t, phase: B.stepPhase(t, [0.2, 1.1, 2.0]), grow: t / 5 }).svg },
  { id: "reach", dur: 2.6, mood: "dread", draw: (t) => { const k = 380, b = { x: 480, y: 1250, k, t, seed: 2 }, H0 = B.mamaBody("bust", b), hd = kunHead({ ...H0.at.headAt, expr: "eager", turn: 0.25, t, hair: { mode: "side" } }), m = B.mamaBody("reachBack", { ...b, u: e01(t, 0.1, 1.45), nape: [hd.at.nape[0] - 20, hd.at.nape[1] - 30], wrist: [hd.at.nape[0] - 0.5 * k, hd.at.nape[1] + 0.12 * k], snatch: e01(t, 1.7, 1.95) }); return hd.back + m.back + m.front + hd.front + m.hands; } },
  { id: "swap", dur: 2.4, mood: "dread", draw: (t) => B.duoSwap({ t }).svg },
  { id: "comb", dur: 2.4, mood: "calm", draw: (t) => { const f = (t * 30) % 24, up = f > 13; return B.duoSwap({ t, pose: "combing", mama: { stroke: up ? 1 - B.ease((f - 13) / 11) : B.ease(f / 12), lift: up ? Math.sin(Math.PI * (f - 13) / 11) : 0, near: { top: true } }, mh: { expr: "tender" } }).svg; } },
  { id: "wall", dur: 2.4, mood: "dread", draw: (t) => one("girl", "wall", { x: 540, y: 1700, k: 250, t, rub: Math.max(0.0001, e01(t, 0.2, 1.05)) }, { expr: "uneasy" }) },
  { id: "stand", dur: 1.6, mood: "moon", draw: (t) => one("girl", "stand", { x: 540, y: 1700, k: 250, t }, { expr: "fear" }) },
  { id: "step", dur: 1.6, mood: "moon", draw: (t) => one("girl", "step", { x: 420, y: 1700, k: 230, t, phase: B.stepPhase(t, [0.3], 1) }, { expr: "tearful" }) },
  { id: "corner", dur: 1.7, mood: "moon", draw: (t) => one("girl", "corner", { x: 540, y: 1700, k: 260, t, turn: Math.sin(t * 3) }, { expr: "fear" }) },
  { id: "standBack", dur: 1.6, mood: "dread", draw: (t) => one("mama", "standBack", { x: 540, y: 1800, k: 200, t }, { hair: { mode: "back" } }) },
  { id: "back", dur: 1.2, mood: "dread", draw: (t) => one("mama", "back", { x: 540, y: 1700, k: 290, t }, { hair: { mode: "back" } }) },
  { id: "rise", dur: 1.9, mood: "moon", draw: (t) => one("ghost", "rise", { x: 540, y: 1750, k: 165, t, dist: 9, u: (t - 0.2) / (50 / 30) }, { hair: { mode: "back", grow: 1 } }) },
  { id: "hang", dur: 1.6, mood: "moon", draw: (t) => one("ghost", "hang", { x: 540, y: 420, k: 300, t }, { hair: { mode: "back" } }) },
  { id: "drop", dur: 0.5, mood: "moon", draw: (t) => one("ghost", "drop", { x: 400, y: 1700, k: 185, t, dist: 6, u: t / 0.4 }, { hair: { mode: "fall", u: 1 - t / 0.5 } }) },
  { id: "hug", dur: 2.2, mood: "moon", draw: (t) => B.duoHug({ x: 400, y: 1700, k: 185, t, u: e01(t, 0.1, 1.1), hug: e01(t, 0.7, 1.4) }).svg },
];
export const moveFrame = (m, t) => { if (!globalThis.KEEPIDS) KU.resetIds(); KU.mood(m.mood); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920">` + (globalThis.KEEPIDS ? "" : KU.defs()) + H.motifDefs() + `<rect width="1080" height="1920" fill="${KU.M.wall}"/><rect y="1500" width="1080" height="420" fill="${KU.M.floorD}"/>` + m.draw(t) + `</svg>`; };
const beside = (m, k2, y0, fy, c = "#7c2f3a") => { console.log("miss px", m.miss.toFixed(2), "pair", Math.round(m.svg.length / 1024) + " KB"); return [2160, 1240, `<svg width="1076" height="1240" viewBox="0 ${y0} 1076 1240"><rect width="1080" height="1920" fill="#c77a35"/><rect y="${fy}" width="1080" height="${1920 - fy}" fill="${c}"/>${m.svg}</svg><svg x="1080" width="1080" height="1240" viewBox="0 ${y0} 1080 1240"><image href="${key(k2)}" width="1080" height="1920"/></svg>`]; };
export const SHEETS = {
  hands() {
    KU.mood("calm"); const names = Object.keys(H.HANDS), cw = 235, cols = 8; let s = ""; const sizes = ["child", "woman", "ghost"], rows = Math.ceil(names.length / cols);
    sizes.forEach((z, zi) => names.forEach((nm, i) => { const x = (i % cols) * cw, y = (zi * rows + Math.floor(i / cols)) * cw, P = H.HANDS[nm], k = { child: 370, woman: 300, ghost: 215 }[z];
      const wx = x + 40, wy = y + (P.arm < -20 ? 165 : 115), a = P.arm * Math.PI / 180, L = 0.9 * k, am = H.arm({ from: [wx - Math.cos(a) * L, wy - Math.sin(a) * L], to: [wx, wy], k, size: z, sleeve: null, lw: 6, l: [0.5, 0.6] }), h = H.hand(nm, { x: am.wrist[0], y: am.wrist[1], k, size: z, w: 6, fdir: am.dir, stub: am.stub });
      s += `<svg x="${x}" y="${y}" width="${cw - 4}" height="${cw - 4}" viewBox="${x} ${y} ${cw - 4} ${cw - 4}"><rect x="${x}" y="${y}" width="${cw}" height="${cw}" fill="${zi === 2 ? "#4a4470" : "#b56a35"}"/>${h.under}${am.svg}${h.over}<circle cx="${h.at.grip[0]}" cy="${h.at.grip[1]}" r="4" fill="#0af"/></svg>` + txt(nm, x + 6, y + 18, 16, "#fff"); }));
    return [cols * cw, sizes.length * rows * cw, s];
  },
  "bodies-girl"() {
    KU.mood("calm"); const w = 470, h = 760, k = 170, y = 700, t = 0.6, L = [];
    const add = (lab, pose, st = {}, hd = {}) => L.push([lab, floor(y - 60) + person("girl", pose, { x: 235, y, k, t, ...st }, hd).svg]);
    add("kneel", "kneel", { k: 200 }, { expr: "wonder" }); add("bust", "bust", { k: 300, y: 480 }); add("wall", "wall", { k: 140 }, { expr: "fear" }); add("wall rub 1", "wall", { rub: 1, k: 140 }, { expr: "uneasy" }); add("stand", "stand", { k: 140 }, { expr: "fear" });
    add("step 0.5", "step", { phase: 0.5, x: 180, k: 140 }); add("step 1", "step", { phase: 1, x: 140, k: 140 }); add("tiptoe 0.4", "tiptoe", { phase: 0.4, x: 180, k: 140 }); add("corner", "corner", { k: 190, turn: 0.4 }, { expr: "fear" }); add("hug", "hug", { k: 140 }); add("hugBehind", "hugBehind", { k: 140 }); add("sitFront", "sitFront", { k: 200 }, { expr: "sweetSmile", hair: { mode: "loose" } });
    return grid(L, 4, w, h);
  },
  "bodies-mama"() {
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
  // our pairs beside the keys, same size
  "pair-I1"() { KU.mood("dread"); return beside(B.duoSit({ x: 671, y: 1862, k: 313 }), "key-I1", 620, 1460); },
  "pair-I9"() { KU.mood("dread"); return beside(B.duoSwap({ k: 300, x: 700, y: 1740 }), "key-I9", 520, 1380); },
  "pair-I5"() { KU.mood("dread"); return beside(B.duoWalk({ phase: 1, x: 340, y: 1590, k: 185 }), "key-I5", 700, 1470, "#8e4e3a"); },
  // 12 fps strips; every row = one move
  motion() {
    const rows = [], N = 12, cw = 300, F = (i) => i * 2.5 / 30, box = (vb, inner, bg) => `<svg width="${cw - 4}" height="396" viewBox="${vb}" preserveAspectRatio="xMidYMid slice"><rect x="-3000" y="-3000" width="8000" height="8000" fill="${bg}"/>${inner}</svg>`;
    const row = (m, bg, vb, f) => { KU.mood(m); rows.push(Array.from({ length: N }, (_, i) => box(typeof vb === "function" ? vb(i) : vb, f(i, F(i)), bg))); };
    row("dread", "#000", "0 420 1080 1445", (i, t) => B.neckClose({ mode: "pull", u: i / (N - 1), grey: i / (N - 1), t }).svg);
    row("dread", "#b56a35", (i) => `${170 + 45 * i} 700 760 1018`, (i, t) => `<rect y="1560" width="3000" height="900" fill="#7c4836"/>` + B.duoWalk({ x: 480, y: 1600, k: 190, t: t * 3, phase: i / (N - 1) * 3, grow: i / N * 0.6 }).svg);
    row("dread", "#b56a35", "120 330 720 964", (i, t) => { const k = 360, b = { x: 480, y: 880, k, t, seed: 2, lean: 2 * Math.sin(i / 3) }, H0 = B.mamaBody("bust", b), hd = kunHead({ ...H0.at.headAt, expr: i > 4 && i < 8 ? "pain" : "eager", turn: 0.25, t, hair: { mode: "side" } }), u = i < 5 ? i / 5 : i < 8 ? 1 : 1, m = B.mamaBody("reachBack", { ...b, u, nape: [hd.at.nape[0] - 20, hd.at.nape[1] - 30], wrist: [hd.at.nape[0] - 0.5 * k, hd.at.nape[1] + 0.12 * k], snatch: Math.max(0, (i - 7) / 3) }); return hd.back + m.back + m.front + hd.front + m.hands; });
    row("moon", "#3d3570", "60 250 1100 1473", (i, t) => { if (i < 4) { const g = person("ghost", "drop", { x: 420, y: 1640, k: 170, u: (i + 1) / 4, dist: 6, t }, { hair: { mode: "fall", u: 1 - i / 4 } }); return g.svg + person("girl", "hug", { x: 420 + 2.55 * 170, y: 1640, k: 170, u: 0, flip: true, t }, { expr: "fear", yaw: -30 }).svg; } return B.duoHug({ x: 420, y: 1640, k: 170, t, u: (i - 3) / 8, hug: Math.max(0, (i - 6) / 5) }).svg; });
    row("calm", "#c9843f", "40 720 1000 1339", (i, t) => { const u = i % 6 < 4 ? (i % 6) / 3 : 1 - (i % 6 - 3) / 3; const m = B.duoSwap({ x: 700, y: 1800, k: 290, t, pose: "combing", mama: { stroke: u, lift: i % 6 > 3 ? 1 : 0, near: { top: true } }, mh: { expr: "tender" }, gh: { expr: "calm", look: [0, 0.3] }, hold: { glint: 0 } }); return m.svg; });
    let s = ""; rows.forEach((r, j) => r.forEach((c, i) => { s += c.replace("<svg ", `<svg x="${(i % N) * cw}" y="${j * 400}" `); }));
    return [N * cw, rows.length * 400, s, "#1c1424"];
  },
  // every move, 8 even frames
  moves() { globalThis.KEEPIDS = true; const cw = 270, ch = 480; let s = ""; const L = MOVES.filter((m) => !globalThis.ONLY || globalThis.ONLY.includes(m.id)); if (globalThis.SPAN) return [12 * 300, L.length * 420, L.map((m, j) => Array.from({ length: 12 }, (_, i) => { const [a, b, vb] = globalThis.SPAN[m.id]; return moveFrame(m, a + (b - a) * i / 11).replace('viewBox="0 0 1080 1920" width="1080" height="1920"', `x="${i * 300}" y="${j * 420}" viewBox="${vb}" width="297" height="417"`); }).join("")).join("")]; L.forEach((m, j) => { for (let i = 0; i < 8; i++) { const x = (i + (j % 2) * 8) * cw, y = Math.floor(j / 2) * ch; s += moveFrame(m, m.dur * i / 7.01).replace("<svg ", `<svg x="${x}" y="${y}" `).replace('width="1080" height="1920">', `width="${cw - 3}" height="${ch - 3}">`); } }); return [16 * cw, Math.ceil(L.length / 2) * ch, s]; },
  reach() { KU.mood("dread"); let s = ""; [0, 0.35, 0.6, 0.8, 1, 1].forEach((u, i) => { const k = 330, b = { x: 420, y: 800, k, t: i, seed: 2 }, H0 = B.mamaBody("bust", b), hd = kunHead({ ...H0.at.headAt, expr: "eager", turn: 0.25, hair: { mode: "side" } }), wr = [hd.at.nape[0] - 0.45 * k, hd.at.nape[1] - 0.1 * k], m = B.mamaBody("reachBack", { ...b, u, nape: [hd.at.nape[0] - 20, hd.at.nape[1] - 30], wrist: wr, snatch: i === 5 ? 1 : 0 }); s += `<svg x="${(i % 3) * 720}" y="${Math.floor(i / 3) * 1000}" width="714" height="994" viewBox="0 0 714 994"><rect width="714" height="994" fill="#b56a35"/>${hd.back + m.back + m.front + hd.front + (i === 5 ? `<circle cx="${wr[0]}" cy="${wr[1]}" r="12" fill="#0af"/>` : "") + m.hands}</svg>`; }); return [2160, 2000, s]; },
  hug() { KU.mood("moon"); let s = ""; [0, 0.5, 1].forEach((u, i) => { const m = B.duoHug({ x: 220, y: 1340, k: 160, u, hug: u, t: 0.5 + i }); console.log("miss", JSON.stringify(m.miss)); s += `<svg x="${i * 720}" width="714" height="1500" viewBox="0 0 714 1500">${m.svg}</svg>`; }); return [2160, 1500, s, "#3d3570"]; },
  walk() { KU.mood("dread"); const m = B.duoWalk({ phase: 1, x: 400 }); console.log("miss", m.miss.toFixed(1)); return [2160, 1920, `<rect width="1080" height="1920" fill="#c77a35"/><rect y="1500" width="1080" height="560" fill="#8e4e3a"/>` + m.svg + `<image href="${key("key-I5")}" x="1080" width="1080" height="1920"/>`]; },
  ghost() {
    KU.mood("moon"); const w = 640, h = 1000, k = 105, y = 930, t = 0.6, L = [];
    const add = (lab, pose, st = {}, hd = {}) => L.push([lab, person("ghost", pose, { x: 320, y, k, t, ...st }, { hair: { mode: "back" }, ...hd }).svg]);
    add("stand (rise 0)", "rise", { u: 0 }); add("rise .5", "rise", { u: 0.5, dist: 6, y: 1200 }); add("hang", "hang", { y: 330, k: 250 }); add("drop .7", "drop", { u: 0.7, dist: 4 }); add("bend", "bend", { u: 1 }); L.push(["hug .45", B.duoHug({ x: 190, y: 920, k: 135, u: 0.45, hug: 0.4, t: 0.4 }).svg]); L.push(["hug 1", B.duoHug({ x: 190, y: 920, k: 150, t: 0.4 }).svg]);
    const [gw, gh, gs] = grid(L, 4, w, h, "#3d3570"); return [gw + 640, gh, gs + `<image href="${key("kuntilanak-sheet")}" x="${gw}" width="634" height="1000" preserveAspectRatio="xMidYMin meet"/><image href="${key("key-I8.try1")}" x="${gw}" y="760" width="634" height="1240" preserveAspectRatio="xMidYMid slice"/>`];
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
