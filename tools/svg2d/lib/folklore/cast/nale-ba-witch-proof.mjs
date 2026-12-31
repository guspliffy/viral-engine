// Come tomorrow: PROOF of the witch (W1, Opus, 23 Dec 2026). SHOTS = one worked call per shot at its NP place: copy from there.
// USAGE  node nale-ba-witch-proof.mjs heads|poses|keys|motion out.svg   -> prints "w h", then: node out/shot.cjs out.svg out.jpg w h
//        node tools/svg2d/limbgate.mjs tools/svg2d/lib/folklore/cast/nale-ba-witch-proof.mjs     (default export = a small board: every shot through its range)
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import * as NB from "../../legend-nb-look.mjs";
import * as NP from "../../legend-nb-plan.mjs";
import { witch, witchHead, dragged } from "./nale-ba-witch.mjs";
const V = NP.VIEWS, pl = (v, w = "witch") => { const [x, y, k] = V[v].people[w]; return { x, y, k }; }, { M, clamp, lerp } = NB, W = NP.WORDS;
const slide = (t, a, b, y, keys) => [lerp(a, b, dragged(t, keys)), y];
// [shot, view, mood, seconds, (t) => [pose, st]]
export const SHOTS = [
  ["1", "CUT", "night", 2.6, (t) => { const p = pl("CUT"), q = (l) => dragged(t, [[0, 0], [.4, 1, 1.6]], l); return ["read", { ...p, x: p.x + 44 * q(.2), y: p.y + 6 * q(.2), tip: [lerp(W.CUT.tom[0] + 26, W.CUT.tom[2] - 26, q(0)), W.CUT.tom[3] + 4], fing: { dust: .6 }, points: { look: [lerp(.1, .5, q(.1)), .3] }, trail: [-30 * (q(.1) - q(.37)), 0] }]; }],
  ["2", "WORDS", "night", 2.4, (t) => { const p = pl("WORDS"), q = dragged(t, [[0, 0], [0, 1, .9]]); return ["lean2", { ...p, y: p.y - 40 * (1 - dragged(t, [[0, 0], [0, 1, .9]], .2)), tip: [lerp(780, 905, q), W.WORDS.tom[3] + 6], fing: { dust: 1 }, suck: NB.clamp(Math.sin(t * 2.2)), points: { look: [lerp(-.2, .8, q), .5] } }]; }],
  ["3", "EAR", "night", 2.4, (t) => ["ear", { ...pl("EAR"), kind: clamp(t / .467), talk: t > .7 ? .45 + .4 * Math.sin(t * 11) : 0 }]],
  ["5", "EAR", "night", 2.4, (t) => ["ear", { ...pl("EAR"), kind: lerp(1, .45, clamp((t - .7) / .7)), roll: 12 - 10 * dragged(t, [[0, 0], [.15, 1, .1]]), points: { size: 1 + clamp((t - .7) / .7) }, tip: [872, lerp(1900, 1330, dragged(t, [[0, 0], [1.3, 1, .6]]))] }]],
  ["6", "FRONT", "night", 3.2, (t) => ["fold", { ...pl("FRONT"), tip: [408, W.FRONT.tom[3] + 6], u: clamp((t - .5) / 2.6) }]],
  ["7", "LANE", "night", 2.4, (t) => { const p = pl("LANE"), u = t / .8; return ["walk", { ...p, y: p.y - 60 + u * .8 * .85 * p.k, u, tip: [330, p.y + 10 + u * .8 * .85 * p.k] }]; }],
  ["8", "SPLIT", "night", 1.6, (t) => ["side", { ...pl("SPLIT"), talk: .4 + .4 * Math.sin(t * 11), points: { look: [clamp(t - .8), 0] } }]],
  ["10", "EVE", "gold", 2.0, (t) => ["roof", { ...pl("EVE"), u: clamp(t / 1.6) }]],
  ["11", "BED", "night", 1.2, (t) => { const p = pl("BED"), tap = Math.max(0, Math.sin(t * 7.8)) ** 3; return ["window", { ...p, tip: [p.x + 10, p.y + 128 - 24 * tap] }]; }],
  ["14", "CUT", "night", 1.6, (t) => { const [x, y, k] = V.CUT.people14.witch; return ["read", { x, y, k, down: 1, kind: 1, talk: .4 + .4 * Math.sin(t * 11), smile: .9, tip: [560, 1560] }]; }],
  ["17", "DRAG", "night", 3.4, (t) => { const f = (l) => dragged(t, [[0, 0], [1.1, .25, .14], [1.45, .5, .2], [1.8, .75, .2], [2.15, 1, .2]], l), up = clamp((t - 2.6) / .7); return ["drag", { ...pl("DRAG"), kind: t < .35 ? 1 : 0, slip: t < .35 ? 0 : clamp((t - .35) / .5) < 1 ? Math.max(.01, clamp((t - .35) / .5)) : 0, talk: 0, mouth: 1.3, tip: [lerp(760, 1000, f(0)) - 350 * NB.clamp((up - .45) / .55), 1235 - 30 * f(0) - 2400 * NB.clamp((up - .45) / .55) ** 1.4], u: clamp((t - 1.1) / .3), up }]; }],
  ["26", "HUG", "warm", 1.6, (t) => ["asMom", { ...pl("HUG", "witch26"), open: lerp(.5, 1, clamp(t / .6)), talk: .4 }]],
  ["27", "HUG", "warm", 1.8, (t) => ["kneelHug", { ...pl("HUG"), hand: dragged(t, [[0, 0], [.1, 1, .5]]), unroll: dragged(t, [[0, 0], [.6, 1, .5]]), talk: .3 }]],
  ["28", "WORDS", "cold", 1.8, (t) => ["edge", { x: lerp(560, 960, clamp(t / 1.4)), y: 1000, k: 330, u: clamp((t - 1.3) / .4) }]],
];
let at0 = 0; export const TIMELINE = SHOTS.map(([id, , , d]) => { const r = { id: `S${id.padStart(2, "0")}`, name: `witch ${id}`, at: at0, end: at0 + d }; at0 += d; return r; }), DUR = at0;
export function draw(t) { let i = TIMELINE.findIndex((s) => t < s.end - 1e-6); if (i < 0) i = SHOTS.length - 1; const [, , m, , f] = SHOTS[i], u = t - TIMELINE[i].at; NB.resetIds(); NB.mood(m); const [p, st] = f(u), w = witch(p, { t, ...st }); return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">${NB.defs()}<rect width="1080" height="1920" fill="${M.sky2}"/>${w.back}${w.front}${w.handsUnder}${w.hands}</svg>`; }
export default { TIMELINE, DUR, draw };

// ================================================================ the sheets
const REF = fileURLToPath(new URL("../../../../../storyboards/series/legend/nale-ba/design/ref/", import.meta.url)), pic = (n) => `data:image/jpeg;base64,${readFileSync(REF + n).toString("base64")}`;
const cell = (x, y, w, h, vb, inner, label = "") => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${vb.join(" ")}"><rect x="${vb[0]}" y="${vb[1]}" width="${vb[2]}" height="${vb[3]}" fill="${NB.mix(M.sky, M.sky2, .5)}"/>${inner}</svg><text x="${x + 6}" y="${y + h - 7}" font-family="sans-serif" font-size="13" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke">${label}</text>`;
const ref = (x, y, w, h, n, vb, label) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${vb.join(" ")}"><image href="${pic(n)}" width="756" height="1344"/></svg><text x="${x + 6}" y="${y + h - 7}" font-family="sans-serif" font-size="13" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke">${label}</text>`;
const fig = (p, st, m = "night") => { NB.mood(m); const w = witch(p, st); return w.back + w.front + w.handsUnder + w.hands; }, head = (o, m = "night") => { NB.mood(m); const h = witchHead({ x: 300, y: 300, k: 330, ...o }); return h.back + h.front; };
export const SHEETS = {
  heads() {
    const L = [["skull", { yaw: 20, roll: -14 }], ["skull shut", { yaw: 20, mouth: .1 }], ["suck 1, mouth 1.3", { yaw: -35, suck: 1, mouth: 1.3 }], ["kind .25", { yaw: 32, roll: 8, kind: .25 }], ["kind .45", { yaw: 32, roll: 8, kind: .45, points: { size: 1.6 } }], ["kind .75", { yaw: 32, roll: 8, kind: .75 }], ["kind 1", { yaw: 32, roll: 8, kind: 1 }], ["talk .4", { yaw: 20, kind: 1, talk: .4 }], ["talk 1", { yaw: 20, kind: 1, talk: 1 }], ["round (13B)", { yaw: 36, kind: 1, talk: .9, round: 1 }], ["side, talk", { yaw: 68, kind: 1, talk: .5, roll: 8 }], ["slip .2", { yaw: 18, slip: .2, mouth: 1.2 }], ["slip .5", { yaw: 18, slip: .5, mouth: 1.2 }], ["slip .85", { yaw: 18, slip: .85, mouth: 1.2 }], ["hood 1 (26, 27)", { yaw: 12, kind: 1, hood: 1, points: { on: 0 } }, "warm"], ["hood .75 (10)", { yaw: -14, hood: .75, mouth: .7 }, "gold"], ["from behind", { yaw: 165 }]];
    let s = ref(0, 0, 200, 250, "witch-big-v1.jpg", [140, 440, 300, 375], "REF big") + ref(200, 0, 200, 250, "witch-sheet-v1.jpg", [450, 630, 252, 315], "REF kind"); L.forEach(([l, o, m], i) => { const n = i + 2 + (i >= 16 ? 0 : 0); s += cell((n % 6) * 200, Math.floor(n / 6) * 250, 200, 250, [0, 0, 600, 750], head(o, m), l); });
    [["180 px", {}], ["180 px kind", { kind: 1 }]].forEach(([l, o], i) => { s += cell(200 + i * 200, 750, 200, 250, [0, 0, 200, 250], ((NB.mood("night")), (() => { const h = witchHead({ x: 100, y: 105, k: 125, yaw: 25, roll: 8, ...o }); return h.back + h.front; })()), l); }); return [s, 1200, 1000];
  },
  poses() { let s = ""; SHOTS.forEach(([id, v, m, d, f], i) => { const [p, st] = f(id === "17" ? .75 : id === "6" ? 1.7 : d * .8); s += cell((i % 7) * 171, Math.floor(i / 7) * 304, 171, 304, [0, 0, 1080, 1920], fig(p, { t: 1, ...st }, m), `${id} ${p} ${v} k${Math.round(st.k)}`); }); return [s, 1197, 608]; },
  keys() { const w = 400, h = 500; return [ref(0, 0, 200, 500, "key-i1-v3.jpg", [0, 130, 440, 1100], "key-i1-v3") + cell(200, 0, 200, 500, [0, 185, 628, 1571], fig("read", { ...pl("CUT"), tip: [471, 1114], fing: { dust: .6 }, t: 1 }), "read, k 250") + ref(400, 0, 200, 500, "key-i7-v2.jpg", [80, 215, 430, 1075], "key-i7-v2") + cell(600, 0, 200, 500, [114, 307, 614, 1535], fig("kneelHug", { ...pl("HUG"), t: 1 }, "warm"), "kneelHug, k 330 (the girl stands before her)") + ref(800, 0, 200, 250, "witch-big-v1.jpg", [140, 430, 320, 400], "witch-big-v1") + cell(1000, 0, 200, 250, [0, 0, 600, 750], head({ x: 270, y: 280, k: 380, yaw: 16, pitch: 4, roll: -24, t: 1 }), "head, k 380") + ref(800, 250, 200, 250, "witch-sheet-v1.jpg", [450, 630, 252, 315], "kind face") + cell(1000, 250, 200, 250, [0, 0, 600, 750], head({ x: 280, y: 290, k: 380, kind: 1, yaw: 28, roll: 12, t: 1 }), "kind 1, k 380"), 1200, 500]; },
  motion() {
    let s = ""; const row = (y, n, vb, f, lab, m = "night") => { const w = 1200 / n; for (let i = 0; i < n; i++) s += cell(i * w, y, w - 2, 150, vb, fig(...f(i / (n - 1)), m), i ? "" : lab); };
    row(0, 7, [150, 550, 760, 665], (u) => ["ear", { ...pl("EAR"), kind: u }], "kind, 14 f"); row(150, 14, [0, 560, 560, 985], (u) => ["fold", { ...pl("FRONT"), u: u * .96, tip: [408, 1165] }], "fold, 12 fps"); row(300, 9, [0, 0, 1080, 1260], (u) => SHOTS.find((q) => q[0] === "17")[4](u * 3.2), "drag"); row(450, 8, [120, 800, 900, 900], (u) => ["kneelHug", { ...pl("HUG"), hand: clamp(u * 2), unroll: clamp(u * 2 - 1) }], "hand comes, finger unrolls", "warm"); return [s, 1200, 600];
  },
};
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) { const [, , n = "keys", out = "out.svg"] = process.argv; NB.resetIds(); NB.mood("night"); const [s, w, h] = SHEETS[n](); writeFileSync(out, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="#0c0c18"/>${s}</svg>`); console.log(w, h); }
