// Legend: the Krampus, code-drawn ROUGH DRAFT 1. Board typed from SHOT-SPEC.md (42 story shots = 66 framings); structure = ../tiktik/tk.mjs.
//   node tools/svg2d/board-render.mjs storyboards/series/legend/krampus/kr.mjs out/legend-krampus/d1-subs.mp4 out/legend-krampus/d1-nosubs.mp4
// Voice-led, every number from SHOT-SPEC: line starts = previous line end + GAP (guard LINE_STARTS, 0.05 s). T = seconds on the 1x timeline, u = seconds since the shot's start.
// HAVE: one switch per MISSING API (SHOT-SPEC end); all landed (commit 08e0edf) = true.
import { readFileSync, existsSync } from "node:fs";
import * as KB from "../../../../tools/svg2d/lib/legend-krampus-beast.mjs";
import * as KP from "../../../../tools/svg2d/lib/legend-krampus.mjs";
import * as K from "../../../../tools/svg2d/lib/legend-krampus-sets.mjs";
import * as L from "../../../../tools/svg2d/lib/legend.mjs";
import { attachedArm as ARM } from "../../../../tools/svg2d/lib/limbs.mjs";
import { align, phrases, captionSvg } from "../../../../tools/svg2d/lib/captions.mjs";
import { CLIMB_FIT } from "./kb-sheets.mjs";
const { lerp, clamp, ease, n } = L;

export const HAVE = { lanePh: true, peepPh: true, stubeDoor: true, hallCrack: true, finiHandle: true, rimCol: true, walk: true, fistOpen: true, wrapT: true, cuff: true, stepLayers: true };

export const W = 1080, H = 1920, FPS = 30;
const VO = "out/legend-krampus/vo", SPEC = JSON.parse(readFileSync("storyboards/series/legend/krampus/lines.json", "utf8"));
const KEY = /chain|real|third|basket|asleep|collar|obeyed/i;
const NOTRIM = ["L20", "L23", "L31", "L33", "L35", "L38"];
const CAPS = {
  L05: "And tonight,|it wasn't coming for Resi.", L06: "Earlier that night,|the village Nikolaus came to visit.", L08: "And the other end is always|in Saint Nicholas's hand.",
  L09: "Whoever holds the chain...|the devil obeys.", L10: "Someone broke Grandma's vase...|and lied about it.", L12: "But Resi had broken it.|And she said nothing.", L13: "Two chains.|Two Krampuses.",
  L16: "Papa!|There's a third one!", L17: "There's nobody there.|Bed.", L18: "But the line in the snow|led to their door.", L20: "It wasn't a mask.|Masks don't breathe.", L22: "That basket is for bad children.|They never come back.",
  L23: "And the book had said...|Fini.", L25: "It was me!|I broke the vase!", L30: "She led it out into the snow.|And she held on.", L31: "Resi?|Come inside, sweetheart.|You'll freeze.", L33: "It was waiting for one thing.|For her to let go.",
  L34: "In the morning,|the chain was still in her fist.", L35: "On the other end...|an empty collar.", L38: "If nobody is...|grab it.|And never let go.",
};
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;

function readWav(p) {
  const b = readFileSync(p); let o = 12, sr = 44100, data = null;
  while (o < b.length - 8) { const id = b.toString("ascii", o, o + 4), sz = b.readUInt32LE(o + 4); if (id === "fmt ") sr = b.readUInt32LE(o + 12); if (id === "data") { data = b.subarray(o + 8, o + 8 + sz); break; } o += 8 + sz + (sz & 1); }
  return { sr, s: new Int16Array(data.buffer.slice(data.byteOffset, data.byteOffset + (data.length & ~1)), 0, data.length >> 1) };
}
const capText = (ln) => { if (CAPS[ln.id]) return CAPS[ln.id]; const ws = ln.text.split(/\s+/), tot = ln.text.length, k = Math.ceil(tot / 36); if (k < 2) return ln.text; const out = [[]]; let acc = 0; for (const w of ws) { if (out.length < k && acc + w.length / 2 > tot * out.length / k) { out.push([]); } out[out.length - 1].push(w); acc += w.length + 1; } return out.map((a) => a.join(" ")).join("|"); };
export const LINE = Object.fromEntries(SPEC.lines.map(([id, who, text]) => [id, { id, who, text }]));
for (const ln of Object.values(LINE)) {
  ln.cuts = [];
  if (!existsSync(`${VO}/${ln.id}.words.json`) || !existsSync(`${VO}/${ln.id}.wav`)) throw new Error("missing voice " + ln.id);
  let { sr, s } = readWav(`${VO}/${ln.id}.wav`);
  // long stretches of REAL silence (< -55 dBFS, >= 0.5 s, strictly between two sounds) are shortened to 0.3 s; no sound is touched (not on NOTRIM lines)
  if (!NOTRIM.includes(ln.id)) { const h = Math.round(sr / 100), cuts = []; let st = null, lastLoud = 0, firstLoud = null;
    const db = []; for (let i = 0; i + h <= s.length; i += h) { let a = 0; for (let j = i; j < i + h; j++) a += (s[j] / 32768) ** 2; db.push(10 * Math.log10(a / h + 1e-18)); }
    db.forEach((v, i) => { if (v >= -55) { lastLoud = i; if (firstLoud === null) firstLoud = i; } });
    for (let i = 0; i <= db.length; i++) { const q = i < db.length && db[i] < -55; if (q && st === null) st = i; if (!q && st !== null) { if (i - st >= 50 && st > firstLoud && i - 1 < lastLoud) cuts.push([(st + 15) / 100, (i - 15) / 100]); st = null; } }
    ln.cuts = cuts;
    if (cuts.length) { const keep = []; for (let i = 0; i < s.length; i++) { const t = i / sr; if (!cuts.some(([a, b]) => t >= a && t < b)) keep.push(s[i]); } s = Int16Array.from(keep); } }
  ln.shift = (t) => t - ln.cuts.reduce((a, [c0, c1]) => a + Math.max(0, Math.min(t, c1) - c0), 0);
  ln.dur = s.length / sr;
  const hop = Math.round(sr / FPS), env = []; let last = 0;
  for (let i = 0; i < s.length; i += hop) { let a = 0; for (let j = i; j < Math.min(s.length, i + hop); j++) a += (s[j] / 32768) ** 2; const r = Math.sqrt(a / hop); env.push(r); if (r > 0.004) last = (i + hop) / sr; }
  const mx = Math.max(...env) || 1; ln.env = env.map((v) => clamp((v / mx - 0.08) * 1.6));
  ln.words = align(ln.text.split(/\s+/), JSON.parse(readFileSync(`${VO}/${ln.id}.words.json`, "utf8")).map(([w, a, b]) => [w, ln.shift(a), ln.shift(b)]));
  ln.phrases = phrases(ln.words, ln.text, capText(ln));
  for (let i = 1; i < ln.phrases.length; i++) { const pv = ln.phrases[i - 1], lw = pv.ws[pv.ws.length - 1]; ln.phrases[i].at = Math.max(ln.phrases[i].at, Math.min(ln.phrases[i].at + 0.55, lw[1] + 0.35)); }
  ln.len = Math.max(last, ln.words[ln.words.length - 1][2]);
}
const nw = (w) => w.toLowerCase().replace(/[^a-z0-9']/g, "");
const wordAt = (ln, w, k = 0) => { let xs = ln.words.filter((q) => nw(q[0]) === w); if (xs.length <= k) xs = ln.words.filter((q) => nw(q[0]).startsWith(w)); const x = xs[k]; if (!x) throw new Error("no word " + w + " in " + ln.id); return x[1]; };

export const ORDER = Object.keys(LINE).sort();
// s after the previous line's end (SHOT-SPEC header; L01 = s after t 0)
const GAP = { L01: 0.15, L02: 0.45, L03: 0.6, L04: 0.8, L05: 0.6, L06: 0.7, L07: 0.45, L08: 0.35, L09: 0.8, L10: 1.96, L11: 0.55, L12: 0.55, L13: 0.8, L14: 0.75, L15: 0.5, L16: 2.6, L17: 0.5, L18: 0.7,
  L19: 0.85, L20: 0.5, L21: 0.6, L22: 0.5, L23: 0.75, L24: 0.55, L25: 0.8, L26: 0.7, L27: 2.05, L28: 0.3, L29: 0.7, L30: 0.7, L31: 2.28, L32: 0.5, L33: 1.7, L34: 1.7, L35: 0.6, L36: 1.1, L37: 0.55, L38: 0.65 };
{ let prev = null; for (const id of ORDER) { const ln = LINE[id]; ln.at = prev ? prev.end + GAP[id] : GAP[id]; ln.end = ln.at + ln.len; prev = ln; } }
for (let i = 1; i < ORDER.length; i++) if (LINE[ORDER[i]].at < LINE[ORDER[i - 1]].end) throw new Error("voices overlap at " + ORDER[i]);
export const DUR = +(LINE.L38.end + 1.35).toFixed(2);
export const LINE_STARTS = { L01: 0.15, L02: 2.58, L03: 4.48, L04: 6.87, L05: 8.20, L06: 11.32, L07: 14.50, L08: 16.92, L09: 20.08, L10: 25.24, L11: 29.12, L12: 30.92, L13: 34.18, L14: 36.80, L15: 38.67, L16: 42.77, L17: 45.56, L18: 48.00, L19: 51.00,
  L20: 52.67, L21: 56.30, L22: 58.50, L23: 62.48, L24: 65.29, L25: 67.64, L26: 70.88, L27: 73.53, L28: 75.53, L29: 78.03, L30: 79.65, L31: 84.66, L32: 88.16, L33: 90.93, L34: 95.76, L35: 98.95, L36: 102.22, L37: 104.84, L38: 107.49 };
export const LINE_GUARD = Object.entries(LINE_STARTS).filter(([id, v]) => Math.abs(LINE[id].at - v) > 0.05).map(([id, v]) => `${id} ${LINE[id].at.toFixed(2)} vs ${v}`);
if (LINE_GUARD.length) throw new Error("line starts off by > 0.05 s: " + LINE_GUARD.join("; "));
export const TL_LINES = ORDER.map((id) => LINE[id]);

// ---------------------------------------------------------------- faces (caption placement)
let FACES = [];
const face = (x, y, r) => { FACES.push({ x, y, r }); };
const talkAt = (ln, lu) => clamp(ln.env[Math.round(lu * FPS)] ?? 0);
const E = (v) => ease(clamp(v));
const TR = L.tr;
const lp = (a, b, u) => lerp(a, b, clamp(u));
// full frame: defs + scene + film (vignette + grade; none on 42d); no closing tag (the caption layer follows)
const film = () => K.vignette(0.3) + K.grade();
const frame = (inner, withFilm = true) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${K.defs()}${inner}${withFilm ? film() : ""}`;
// screen camera: scale k about (cx, cy), then pan (dx, dy); faces registered inside fn follow the same transform
const cam = (k, cx, cy, dx, dy, fn) => { const i0 = FACES.length, inner = fn(); for (let i = i0; i < FACES.length; i++) { const q = FACES[i]; q.x = cx + (q.x - cx) * k + dx; q.y = cy + (q.y - cy) * k + dy; q.r *= k; } return `<g transform="translate(${n(dx)},${n(dy)}) translate(${cx},${cy}) scale(${L.ns(k)}) translate(${-cx},${-cy})">${inner}</g>`; };
const push = (k, cx, cy, fn) => cam(k, cx, cy, 0, 0, fn);
// a shake: deterministic offset, amp = fraction of the frame width, 3 Hz, decaying over `dur` from `u0`
const shake = (u, u0, dur, amp, hz = 3) => { const v = u - u0; if (v < 0 || v > dur) return [0, 0]; const a = amp * W * (1 - v / dur); return [a * Math.sin(v * hz * 2 * Math.PI), a * 0.7 * Math.cos(v * hz * 2 * Math.PI + 1)]; };
const shakeG = (dx, dy, fn) => cam(1, 540, 960, dx, dy, fn);
const blinkAt = L.blinkAmt;

// ---------------------------------------------------------------- board helpers COPIED VERBATIM from combined-sheets.mjs (the approved v3 sheets; film() stripped, `o = {}` added to the cells)
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const reset = () => { K.resetIds(); KB.resetIds(); KP.resetIds(); };
const subj = (id, s) => `<g id="subj-${id}">${s}</g>`;
const camY = (cm, y) => H / 2 + (y - cm.y) * (cm.z ?? 1), camX = (cm, x) => W / 2 + (x - cm.x) * (cm.z ?? 1);
const krBox = (r, f = (p) => p) => {
  const ys = [...r.screen.horns.flat().map((p) => f(p)[1]), f(r.screen.basketRim)[1]], lo = Math.max(...r.screen.hooves.map((p) => f(p)[1]));
  return [Math.min(...ys), lo];
};
const chainRun = (pts, ks, o = {}) => {
  let s = "", ph = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const k = (ks[i] + ks[i + 1]) / 2, Ln = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]) / k;
    s += KB.chainSvg([pts[i], pts[i + 1]], k, { endRing: o.ring && i === pts.length - 2 ? 1 : 0, ground: o.ground ?? 0, phase: ph }); ph += Math.max(0, Math.floor((Ln - 3.6) / 7.2) + 1);
  }
  return s;
};
const step1 = (t) => ease((t - 0.4) / 0.3, "out");
function frame0(t) {
  reset();
  const cm = K.push6(t), set = K.cutaway(cm, t, { kr: 0, resi: 0 }), sl = set.slots, k = 3.5;
  const OX = 590 + (sl.krampus.x - 583), OY = 922 + (sl.krampus.y - 800), Lc = (p) => [-(p.x - OX) / k, -(p.y - OY) / k];
  const hv = sl.hooves.map(Lc), hn = sl.hands.map(Lc);
  const via = () => sl.chainPath.slice(1).map((q) => { const [x, h] = Lc({ x: q[0], y: q[1] }); return [x, h + 0.6, 6]; });
  const st = { x: OX, y: OY, k, pose: "climb", view: "sideL", light: "hall", key: [-0.9, 0.25], steam: 1, chainRing: 1, chainVia: via,
    stance: { ...CLIMB_FIT, fL: [hv[0][0], hv[0][1], 15], fR: [hv[1][0], hv[1][1], -15] }, hl: [hn[0][0], hn[0][1] + 4, 9], hr: [hn[1][0], hn[1][1] + 4, 4], handPose: "rail" };
  const r = KB.krampus(st, t);
  const resi = KP.resi({ x: 160, y: 836, k: 2.6, pose: "bed", light: "warm", eyeOpen: step1(t) }, t);
  const bedClip = `<clipPath id="kcbed"><rect x="0" y="0" width="344" height="${H}"/></clipPath>`;
  const svg = set.layers.back + K.frame(cm, bedClip + subj("resi", `<g clip-path="url(#kcbed)">${resi.svg}</g>`)) + K.frame(cm, subj("kr", r.svg)) + set.layers.banister + K.frame(cm, r.hands);
  const sp = (p) => [camX(cm, p[0]), camY(cm, p[1])], box = krBox(r, sp);
  return { svg, r, resiA: resi.anchors, cam: cm, box };
}
const RESI_RX = 10.5, KR = 290 / (2 * RESI_RX), KC = 550 / 40, HGAP = 110, LINK_K = 70 / 11;
function heldLayout() {
  const r0 = KP.resi({ x: 0, y: 0, k: KR, pose: "yank", light: "hall" }, 0).anchors;
  const nape = 1080, noseX = nape - 550, faceX = noseX - HGAP, rx = faceX - RESI_RX * KR - r0.head[0];
  const ry = 790 - Math.min(r0.eyeL[1], r0.eyeR[1]), eyeY = ry + (r0.eyeL[1] + r0.eyeR[1]) / 2, floorY = ry;
  const eyeH = (floorY - eyeY) / KC; let lo = 0, hi = 90;
  for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (KB.measure({ pose: "run", headLift: m, view: "sideL" }).eye < eyeH) lo = m; else hi = m; }
  return { rx, ry, headLift: (lo + hi) / 2, floorY, eyeY, faceX, noseX };
}
const HELD = heldLayout();
const flat = (svg, col) => { const id = `kcflat${col.slice(1)}`; return `<filter id="${id}" x="-0.2" y="-0.2" width="1.4" height="1.4"><feFlood flood-color="${col}"/><feComposite in2="SourceAlpha" operator="in"/></filter><g filter="url(#${id})">${svg}</g>`; };
const NIK = { dx: 20.3, top: 208 };
// held(t): the held moment (30-31); o { kr, resi, dx (extra px offset of the creature), pool } merged last
function held(t, o = {}) {
  reset();
  const { rx, ry, headLift, floorY, eyeY, faceX, noseX } = HELD;
  const st = { pose: "run", headLift, view: "sideL", k: KC, light: "hall", steam: 1, chain: 0, ...o.kr };
  const r0 = KB.krampus({ ...st, x: 0, y: floorY }, t), dx = noseX - r0.screen.nose[0];
  const r = KB.krampus({ ...st, x: dx + (o.dx ?? 0), y: floorY }, t);
  const resi = KP.resi({ x: rx, y: ry, k: KR, pose: "yank", light: "hall", linkScale: LINK_K / KR, linkOut: 8, ...o.resi }, t), a = resi.anchors;
  const pc = [(faceX + noseX) / 2, eyeY];
  const set = K.hall(K.CAM.hall, t, { state: "held", kr: 0, heldAt: { x: pc[0], y: pc[1] } });
  const dark = `<radialGradient id="kcheldD" gradientUnits="userSpaceOnUse" cx="${pc[0]}" cy="${pc[1]}" r="900"><stop offset="0.3" stop-color="#1a0f30" stop-opacity="0"/><stop offset="1" stop-color="#1a0f30" stop-opacity="0.6"/></radialGradient><rect width="${W}" height="${H}" fill="url(#kcheldD)" style="mix-blend-mode:multiply"/>`;
  const pool = `<radialGradient id="kcheldP" gradientUnits="userSpaceOnUse" cx="${pc[0]}" cy="${pc[1]}" r="420"><stop offset="0" stop-color="#ffb347" stop-opacity="0.42"/><stop offset="0.45" stop-color="#ffb347" stop-opacity="0.2"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient><rect width="${W}" height="${H}" fill="url(#kcheldP)" style="mix-blend-mode:screen"/>`;
  const ring = r.screen.ring, g = a.chainGrip.from;
  const chain = KB.chainSvg([ring, g], LINK_K, { endRing: 0 });
  const svg = set.svg + dark + subj("kr", r.svg) + chain + subj("resi", resi.svg) + r.hands + pool;
  return { svg, r, a, pc, faces: { resi: a.head, kr: [(r.screen.nose[0] + r.screen.nape[0]) / 2, r.screen.eyeL[1]] } };
}
// shot 9: o { kr, set, eyeOp 0..1, eyeGlow }
function c9(t, o = {}) {
  reset();
  const set = K.stube(K.CAM.stube, t, { view: "door", eyes: 0, snow: 0.6, ...o.set }), g = set.slots.gap, m = KB.measure({ pose: "lane", view: "front" }), k = g.h / m.hornTop;
  const r = KB.krampus({ pose: "lane", view: "front", x: g.x, y: g.y, k, light: "moon", steam: 0, detail: 0, ...o.kr }, t);
  let [e1, e2] = [r.screen.eyeL, r.screen.eyeR]; const d = Math.hypot(e2[0] - e1[0], e2[1] - e1[1]);
  if (d < 24) { const c = [(e1[0] + e2[0]) / 2, (e1[1] + e2[1]) / 2], u = d > 0.01 ? [(e2[0] - e1[0]) / d, (e2[1] - e1[1]) / d] : [1, 0]; e1 = [c[0] - u[0] * 12, c[1] - u[1] * 12]; e2 = [c[0] + u[0] * 12, c[1] + u[1] * 12]; }
  const op = o.eyeOp ?? 1, gl = o.eyeGlow ?? 1;
  const eyes = [e1, e2].map((e) => `<circle cx="${e[0].toFixed(1)}" cy="${e[1].toFixed(1)}" r="9" fill="#ffd83a" opacity="${(0.35 * gl * op).toFixed(3)}"/><circle cx="${e[0].toFixed(1)}" cy="${e[1].toFixed(1)}" r="4" fill="#ffd83a" opacity="${op.toFixed(3)}"/>`).join("");
  const kn = (H - 900) / (NIK.top - 86), nk = KP.nikolaus({ x: 700 + NIK.dx * kn, y: 900 + NIK.top * kn, k: kn, view: "back", light: "warm", staff: 0, book: 0, chains: 0 }, t);
  const nik = `<clipPath id="kcnik"><rect x="700" y="900" width="380" height="1020"/></clipPath><g clip-path="url(#kcnik)"><g transform="translate(-5,-4)" opacity="0.9">${flat(nk.svg, "#ffb347")}</g>${flat(nk.svg, "#3a1a2a")}</g>`;
  return { svg: set.svg + subj("kr", flat(r.svg, "#0e0a24")) + eyes + subj("nik", nik), eyes: [e1, e2] };
}
// shot 21 (hall profile close): o { kr, cam, set }; also returns the creature + its camera
function c21(t, o = {}) {
  reset();
  const s0 = K.hall(K.CAM.hall, t, { state: "night", kr: 0 }).slots.krampus, k0 = s0.h / 212, z = (430 / 40) / k0;
  const st = { pose: "stoop", view: "side", x: s0.x, y: s0.y, k: k0, jaw: 0.1, light: "hall", nostril: 0.6, steam: 1, ...o.kr };
  const r = KB.krampus(st, t), hc = [(r.screen.nose[0] + r.screen.nape[0]) / 2, r.screen.eyeL[1]];
  const cm = o.cam ?? { x: hc[0], y: hc[1] - (850 - H / 2) / z, z };
  const set = K.hall(cm, t, { state: "night", kr: 0, ...o.set });
  const sp = (p) => [camX(cm, p[0]), camY(cm, p[1])];
  return { svg: set.svg + K.frame(cm, subj("kr", r.svg) + r.hands), r, cam: cm, base: { x: hc[0], y: hc[1] - (850 - H / 2) / z, z }, k0, sp };
}
// shot 24: Fini's room, door + shadow; o { set, fini }
function c24(t, o = {}) {
  reset();
  const set = K.finiRoom(K.CAM.finiRoom, t, { shadow: 1, door: 1, ...o.set }), s = set.slots.fini;
  const f = KP.fini({ x: s.x, y: s.y, k: s.k, pose: "bed", light: "night", ...o.fini }, t);
  return { svg: set.svg + subj("fini", f.svg), set, f };
}
// shot 33: o { kr, resi, set }
function c33(t, o = {}) {
  reset();
  const set = K.frontStep(K.CAM.frontStep, t, { view: "wide", ph: 0, resi: 0, papa: 0, ...o.set }), sk = set.slots.krampus, sr = set.slots.resi;
  const m = KB.measure({ pose: "crouch", view: "3qB" }), k = sk.h / Math.max(m.hornTop, m.basketRim);
  const r = KB.krampus({ pose: "crouch", view: "3qB", x: sk.x, y: sk.y, k, light: "snow", steam: 1, chain: 0, ...o.kr }, t);
  const a1 = KP.resi({ x: 0, y: 0, k: 1, pose: "seat", flip: -1, light: "snow" }, t).anchors, kr = sr.h / (a1.floorY - (a1.head[1] - 12.3));
  const resi = KP.resi({ x: sr.x, y: sr.y, k: kr, pose: "seat", flip: -1, light: "snow", ...o.resi }, t), g = resi.anchors.chainGrip.from, ring = r.screen.ring;
  const chain = chainRun([ring, [ring[0], sk.y - 6], [g[0], sr.y + 4], g], [k, k, kr, kr], { ground: 0.6 });
  return { svg: set.svg + subj("kr", r.svg) + chain + subj("resi", resi.svg) + r.hands, r, resi };
}
// shot 35: o { kr, set }
function c35(t, o = {}) {
  reset();
  const set = K.frontStep(K.CAM.frontStep, t, { view: "close", ph: 0, ...o.set }), st = { pose: "crouch", view: "3qL", light: "snow", steam: 1, speak: 0.7, headPitch: -15, chain: 0, ...o.kr };   // chain 0: its own few dangling links are off; the board draws ONE taut run (Sol R1 24)
  const r1 = KB.krampus({ ...st, x: 0, y: 0, k: 1 }, t), k = 600 / Math.hypot(r1.screen.nose[0] - r1.screen.nape[0], r1.screen.nose[1] - r1.screen.nape[1]);
  const r0 = KB.krampus({ ...st, x: 0, y: 0, k }, t), x = 240 - r0.screen.nose[0], y = 840 - (r0.screen.eyeL[1] + r0.screen.eyeR[1]) / 2;
  const r = KB.krampus({ ...st, x, y, k }, t), rg = pt2(r.screen.ring);
  const chain = KB.chainSvg(sagPts(rg, [rg[0] + 900, rg[1] - 330], 8), k, { endRing: 0 });   // Sol R1 24: taut out of the frame edge toward Resi (up and right), no loose end
  return { svg: set.svg + subj("kr", r.svg) + chain + r.hands, r };
}
// shot 39 morning, the set's collar view; o { cam, set }
function c39(t, o = {}) {
  reset();
  const cam = o.cam ?? K.CAM.frontStep;
  // Sol R1 28: the set's chain hook draws ONE chain, the collar's run continued on down-left past the frame edge (toward the house), no loose end; Sol R1 29: snow under the whole frame (the set's snow ends at y 2020)
  const run = () => KB.chainSvg([[430, 1290], [330, 1450], [220, 1700], [100, 1960], [-140, 2480]], 3.4, { endRing: 0 });
  const set = noSetChain(() => K.frontStep(cam, t, { view: "collar", morning: 1, ...o.set }), run);
  return { svg: K.frame(cam, `<rect x="-3000" y="-1500" width="7000" height="6000" fill="${K.MORN.snow}"/>`) + set.svg, set };
}

// ---------------------------------------------------------------- the shots
const SHOTS = [];
const shot = (id, off, fn, opt = {}) => SHOTS.push({ id, off, fn, ...opt });
const LN = (id) => LINE[id], WD = (id, w, k = 0) => LINE[id].at + wordAt(LINE[id], w, k);
const cap = (y, extra = {}) => ({ capY: y, ...extra });
const TALK = (x, who) => (x.ln.who === who ? talkAt(x.ln, x.lu) : 0);
const pt2 = (p) => (Array.isArray(p) ? p : [p.x, p.y]);
// draw a figure once at 0,0, read its anchor / screen point `key`, draw again so that the point lands on [x, y] (px in the group it is drawn in)
function placeBy(fn, st, key, [x, y], t) {
  const r0 = fn({ ...st, x: 0, y: 0 }, t), src = pt2(r0.anchors?.[key] ?? r0.screen?.[key]);
  return fn({ ...st, x: x - src[0], y: y - src[1] }, t);
}
const camF = (x, y, z) => ({ x, y, z });
const faceS = (p, r) => { const q = pt2(p); face(q[0], q[1], r); };
const faceC = (cm, p, r) => { const q = pt2(p); face(camX(cm, q[0]), camY(cm, q[1]), r * (cm.z ?? 1)); };   // a set-px point through the set camera
const RS = (st) => ({ light: "warm", breathe: 1, ...st });   // Resi in the room: warm, breathing
// FIX-D1 3/7/8/9: a screen-blended light pool (ellipse + radial gradient) the board lays on a set or a figure
const lampPool = (cx, cy, r, a, col = "#ffb347", sq = 1.3) => { const id = "krlp" + Math.round(cx + cy + r); return `<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${a}"/><stop offset="0.45" stop-color="${col}" stop-opacity="${(a * 0.5).toFixed(3)}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient><ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${n(r * sq)}" fill="url(#${id})" style="mix-blend-mode:screen"/>`; };

// ---- 1 L01 FRAME 0 (frame0(T) at t < 0.3, K.push6 camera, 6 % push to the cut); FIX-SOL1 1: the climb = two hoof steps (rear 0.3-0.8, front 1.4-2.0), body one stair in two halves
function frame0c(t) {
  reset();
  const cm = K.push6(t), DXs = 23.5, DYs = 50.15, trY = (i) => 922 + (i + 1) * DYs;
  const sm = (a, b) => ease(clamp((t - a) / (b - a)));
  const sR = sm(0.3, 0.8), sF = sm(1.4, 2.0), bod = 0.5 * sR + 0.5 * sF;
  const set = K.cutaway(cm, t, { kr: 0, resi: 0, step: bod }), sl = set.slots, k = 3.5;
  const OX = 590 + (sl.krampus.x - 583), OY = 922 + (sl.krampus.y - 800), Lc = (p) => [-(p.x - OX) / k, -(p.y - OY) / k];
  const hoofAt = (tread, s) => { const a = [590 + tread * DXs + 14, trY(tread)], b = [a[0] - DXs, a[1] - DYs]; return { x: lerp(a[0], b[0], s), y: lerp(a[1], b[1], s) - 46 * Math.sin(Math.PI * s) }; };
  const hv = [hoofAt(3, sF), hoofAt(5, sR)].map(Lc), hn = sl.hands.map(Lc);
  const via = () => sl.chainPath.slice(1).map((q) => { const [x, h] = Lc({ x: q[0], y: q[1] }); return [x, h + 0.6, 6]; });
  const lift = (s) => Math.sin(Math.PI * s);
  const st = { x: OX, y: OY, k, pose: "climb", view: "sideL", light: "hall", key: [-0.9, 0.25], steam: 1, chainRing: 1, chainVia: via,
    stance: { ...CLIMB_FIT, fL: [hv[0][0], hv[0][1], 15 + 20 * lift(sF)], fR: [hv[1][0], hv[1][1], -15 - 20 * lift(sR)] }, hl: [hn[0][0], hn[0][1] + 4, 9], hr: [hn[1][0], hn[1][1] + 4, 4], handPose: "rail" };
  const r = KB.krampus(st, t);
  const resi = KP.resi({ x: 160, y: 836, k: 2.6, pose: "bed", light: "warm", eyeOpen: step1(t) }, t);
  const bedClip = `<clipPath id="kcbed"><rect x="0" y="0" width="344" height="${H}"/></clipPath>`;
  const svg = set.layers.back + K.frame(cm, bedClip + subj("resi", `<g clip-path="url(#kcbed)">${resi.svg}</g>`)) + K.frame(cm, subj("kr", r.svg)) + set.layers.banister + K.frame(cm, r.hands);
  const sp = (p) => [camX(cm, p[0]), camY(cm, p[1])], box = krBox(r, sp);
  return { svg, r, resiA: resi.anchors, cam: cm, box, hoofSet: [hoofAt(3, sF), hoofAt(5, sR)], bod };
}
shot("1", () => 0, (u, x) => {
  const f = frame0c(x.t), r = f.r, hc = [(r.screen.nose[0] + r.screen.nape[0]) / 2, r.screen.eyeL[1]];
  faceC(f.cam, hc, 80); faceC(f.cam, f.resiA.head, 36);
  return f.svg;
}, cap(300));
// ---- 2 L02 Resi under the blanket, the light strip under the door
const ROOM2 = camF(760, 1390, 2.4);
const resiBed = (u, x, st) => placeBy(KP.resi, RS({ k: 17, pose: "bed", flip: 1, view: 40, hold: 1, tremble: 0.3, lookY: 0.1, eyeOpen: 1.35, bandUp: 0, key: 1, ...st }), "head", [BEDX, 1180], x.t);
// FIX-D1 1: the lib's raised blanket (bandUp) puts its hands over the face, so the board draws the edge at her nose and two simple fists below the eyes itself
const BEDX = 400;
function bedLift(r, up = 0) {
  const hc = pt2(r.anchors.head), mo = pt2(r.anchors.mouth), q = r.anchors.quiltEdge, ryp = Math.hypot(mo[0] - hc[0], mo[1] - hc[1]) / 0.58, rxp = r.anchors.headW / 2;
  const dn = [(mo[0] - hc[0]) / (ryp * 0.58), (mo[1] - hc[1]) / (ryp * 0.58)], pp = [dn[1], -dn[0]], P = (a, b) => [hc[0] + pp[0] * a * rxp + dn[0] * b * ryp, hc[1] + pp[1] * a * rxp + dn[1] * b * ryp];
  const e = 0.2 - up * 0.04, A = P(-1.04, e - 0.04), M = P(0, e + 0.07), B = P(1.04, e - 0.04), C0 = pt2(q[0]), C6 = pt2(q[6]);
  const top = `L${n(A[0])},${n(A[1])} Q${n(M[0])},${n(M[1] + 18)} ${n(B[0])},${n(B[1])} L${n(C6[0])},${n(C6[1])}`;
  const blanket = `<path d="M${n(C0[0])},${n(C0[1])} ${top} L${n(C6[0])},${n(C6[1] + 500)} L${n(C0[0])},${n(C0[1] + 500)} Z" fill="#ffb347"/><path d="M${n(A[0])},${n(A[1])} Q${n(M[0])},${n(M[1] + 18)} ${n(B[0])},${n(B[1])}" fill="none" stroke="#d9822b" stroke-width="12" opacity="0.6" transform="translate(0,10)"/><path d="M${n(C0[0])},${n(C0[1])} ${top}" fill="none" stroke="#14100c" stroke-width="5" stroke-linejoin="round"/>`;
  const sk = "#f3cdb0", sl = "#1fb5a8", hand = (side) => {
    // FIX-SOL1 2: short bent forearm: fist -> elbow ~1.2 fist lengths (120 px fist), the elbow tucked under a bunched blanket fold (outlined lump, sleeve behind it)
    const w = P(side * 0.98, e + 0.34), d = side < 0 ? [0.62, 0.78] : [-0.3, 0.95], FL = 120, C = [w[0] + d[0] * FL * 1.2, w[1] + d[1] * FL * 1.2], El = [w[0] + d[0] * FL * 1.35, w[1] + d[1] * FL * 1.35];
    const arm = ARM({ root: { x: El[0], y: El[1] }, hand: { x: w[0], y: w[1] }, scale: 0.4, sleeve: sl, skin: sk, pose: "grip", look: "simple", owner: "resi.bed" + side, headH: 2 * ryp });
    const lump = `<path d="M${n(C[0] - 60)},${n(C[1] + 100)} L${n(C[0] - 62)},${n(C[1] + 24)} Q${n(C[0] - 54)},${n(C[1] - 22)} ${n(C[0])},${n(C[1] - 26)} Q${n(C[0] + 54)},${n(C[1] - 22)} ${n(C[0] + 62)},${n(C[1] + 24)} L${n(C[0] + 60)},${n(C[1] + 100)} Z" fill="#ffb347"/><path d="M${n(C[0] - 60)},${n(C[1] + 100)} L${n(C[0] - 62)},${n(C[1] + 24)} Q${n(C[0] - 54)},${n(C[1] - 22)} ${n(C[0])},${n(C[1] - 26)} Q${n(C[0] + 54)},${n(C[1] - 22)} ${n(C[0] + 62)},${n(C[1] + 24)} L${n(C[0] + 60)},${n(C[1] + 100)}" fill="none" stroke="#14100c" stroke-width="5" stroke-linejoin="round"/><path d="M${n(C[0] - 22)},${n(C[1] + 10)} Q${n(C[0])},${n(C[1] + 40)} ${n(C[0] + 34)},${n(C[1] + 8)}" fill="none" stroke="#d9822b" stroke-width="6" opacity="0.6"/>`;
    return arm + lump;
  };
  return blanket + hand(-1) + hand(1);
}
shot("2", () => LN("L01").end + 0.2, (u, x) => {
  const set = K.resiRoom(ROOM2, x.t, { view: "room", threat: 0.5 });
  const r = resiBed(u, x, { look: 0.7, blink: blinkAt(x.t, [3.55]) });
  return push(lerp(1.22, 1.28, E(u / x.dur)), 600, 1100, () => { faceS(r.anchors.head, 160); return set.svg + r.svg + bedLift(r, E((u - 1.2) / 0.3)); });
}, cap(420));
// ---- 3 L03 the end ring crawls up the stairs: four pulls
shot("3", () => LN("L02").end + 0.35, (u, x) => {
  const pull = (a, b, v0, v1, uu) => lerp(v0, v1, ease(clamp((uu - a) / (b - a)), "out"));
  const cu = u < 0.15 ? pull(0, 0.15, 0, 0.08, u) : u < 0.45 ? 0.08 : u < 0.6 ? pull(0.45, 0.6, 0.08, 0.16, u) : u < 0.9 ? 0.16 : u < 1.05 ? pull(0.9, 1.05, 0.16, 0.24, u) : u < 1.35 ? 0.24 : u < 1.5 ? pull(1.35, 1.5, 0.24, 0.32, u) : 0.32;
  const set = K.stairsLow(K.CAM.stairsLow, x.t, { chainUp: cu, threat: 0.6 });
  return push(lerp(1, 1.05, E(u / x.dur)), 540, 1300, () => set.svg);
}, cap(360));
// ---- 4 L04 the hoof steps into the light strip under her door; frost spreads
const GAPCAM = K.CAM.resiGap;
// FIX-D1 2: the set clips its hoof to the 90 px strip; the board draws the same hoof (KB.hoofGapSvg, 216 px wide, 186 px high) whole on top at the set's own hoof x
const gapHoof = (h) => (h > 0 && h < 1 ? KB.hoofGapSvg({ x: lerp(1230, -150, h), y: 973, k: 20.7 }) : "");
shot("4", () => LN("L03").end + 0.2, (u, x) => {
  const hf = lerp(0, 0.5, ease(clamp(u / 0.35), "out")), set = K.resiRoom(GAPCAM, x.t, { view: "gap", hoof: hf, shadow: 1, frost: lp(0, 1, (u - 0.4) / 1.33), threat: 0.7 });
  return push(lerp(1, 1.08, E(u / x.dur)), 540, 980, () => set.svg + gapHoof(hf));   // ease out
}, cap(1420));
// ---- 5 L04 the hoof moves on past her door (same framing, push 1.08 held)
shot("5", () => LN("L04").end + 0.4, (u, x) => {
  const hf5 = lerp(0.5, 1, ease(clamp((u - 0.1) / 0.9), "in")), set = K.resiRoom(GAPCAM, x.t, { view: "gap", hoof: hf5, shadow: 1, frost: 1, threat: 0.7 });
  return push(1.08, 540, 980, () => set.svg + gapHoof(hf5));
}, cap(1420));
// ---- 5b L05 her eyes follow the sound toward her little brother's room
shot("5b", () => WD("L05", "it") - 0.12, (u, x) => {
  const set = K.resiRoom(ROOM2, x.t, { view: "room", threat: 0.6 });
  const e = E((u - 0.2) / 1.1);
  const r = resiBed(u, x, { look: lerp(0.7, -0.9, e), headTurn: lerp(0, -12, e), blink: blinkAt(x.t, [10.55]), brow: 0.6 });
  return push(lerp(1.28, 1.32, E(u / x.dur)), 600, 1100, () => { faceS(r.anchors.head, 160); return set.svg + r.svg + bedLift(r, 1); });
}, cap(420));

// placeBy with a reference state (x-only when the target y is null: y stays st.y)
function placeRef(fn, st, ref, key, [x, y], t) {
  const r0 = fn({ ...st, ...ref, x: 0, y: 0 }, t), src = pt2(r0.anchors?.[key] ?? r0.screen?.[key]);
  return fn({ ...st, x: x - src[0], y: y == null ? st.y : y - src[1] }, t);
}
const faceA = (r, key, rad) => faceS(r.anchors[key], rad);
const STUBE = K.CAM.stube;
const CH = (a, b, k, o = {}) => KP.chainBetween(a[0], a[1], b[0], b[1], k, o);   // Nikolaus's bright steel chain between two px points
// ---- 6 L06 the front door bursts open, two masked Krampuses lunge in, Fini dives behind his sister
shot("6", () => LN("L05").end + 0.35, (u, x) => {
  const t = x.t, set = K.stube(STUBE, t, { view: "stube", door: HAVE.stubeDoor ? lerp(0.4, 1, ease(clamp(u / 0.3), "out")) : 1, snow: lp(0, 1, u / 0.4), threat: -1 });
  const kA = 2.5, A = placeRef(KP.costumeA, { y: 1470, k: kA, pose: "lunge", view: 40, light: "warm", breathe: 1, lunge: lerp(0.3, 1, E(u / 0.5)), bellSwing: 1, tongueFlap: 1, tool: 1 }, { lunge: 1 }, "collar", [420, null], t);
  const B = KP.costumeB({ x: 200, y: 1440, k: 2.3, pose: "lunge", view: 40, light: "warm", breathe: 1, lunge: lerp(0, 0.8, E((u - 0.1) / 0.5)), bellSwing: 1, tool: 1 }, t);
  // FIX-SOL1 3: Fini = two real KP walk steps over u 0-0.75 (feet alternate; body at stride per half cycle, constant speed = planted foot does not slide)
  const FS = 34, fw = clamp(u / 0.75), fx = 640 + 2 * FS * 2.4 * fw;
  const fini = KP.fini({ x: fx, y: 1462, k: 2.4, pose: "hide", flip: -1, view: 40, light: "warm", breathe: 1, walk: { phase: 0.25 + fw, stride: FS, back: 0 }, hide: E((u - 0.3) / 0.3), lookY: 0, look: u < 0.5 ? -0.8 : 0 }, t);
  const resi = KP.resi({ x: 770, y: 1460, k: 2.4, pose: "step", flip: -1, view: 40, light: "warm", breathe: 1, look: -0.8 }, t);
  const papa = KP.papa({ x: 960, y: 1440, k: 2.5, pose: "stand", flip: -1, light: "warm", breathe: 1, lean: -6, look: -0.8 }, t);
  const ca = pt2(A.anchors.collar), cb = pt2(B.anchors.collar);
  const chains = CH(ca, [40, 1150], kA, { ring: 0 }) + CH(cb, [40, 1150], 2.3, { ring: 0 });
  return push(lerp(1, 1.03, E(u / x.dur)), 450, 1200, () => { faceA(resi, "head", 60); faceA(papa, "head", 60); faceA(fini, "head", 50); return set.svg + chains + B.svg + A.svg + fini.svg + resi.svg + papa.svg; });
}, cap(380));
// ---- 6b L06 Nikolaus steps in with his staff and golden book
const CAM6B = camF(330, 1130, 1.55);
shot("6b", () => WD("L06", "the") - 0.12, (u, x) => {
  const t = x.t, set = K.stube(CAM6B, t, { view: "stube", door: 1, threat: -1 }), e = E(u / 0.5);
  const A = KP.costumeA({ x: 560, y: 1470, k: 2.5, pose: "lunge", view: 40, light: "warm", breathe: 1, lunge: lerp(1, 0.6, e), bellSwing: 0.6, tool: 1 }, t);
  const B = KP.costumeB({ x: 150, y: 1450, k: 2.3, pose: "lunge", view: 40, light: "warm", breathe: 1, lunge: 0.6, bellSwing: 0.6, tool: 1 }, t);
  const nik = KP.nikolaus({ x: lerp(250, 300, e), y: 1430, k: 2.2, pose: "door", view: 40, light: "warm", breathe: 1, look: 0.6, chainTo: [pt2(A.anchors.collar), pt2(B.anchors.collar)].map(([a, b]) => ({ x: a, y: b })) }, t);
  const fg = B.svg + nik.svg + A.svg;
  return push(lerp(1, 1.05, E(u / x.dur)), 330, 1100, () => { faceC(CAM6B, nik.anchors.head, 34); return set.svg + K.frame(CAM6B, fg); });
}, cap(360));
// ---- 7 L07 each costume Krampus has an iron collar with a chain (screen px over the stube wall)
const CAM7 = camF(600, 760, 2.6);
shot("7", () => LN("L06").end + 0.3, (u, x) => {
  const t = x.t, set = K.stube(CAM7, t, { view: "stube", door: 1, threat: -1 }), ride = lerp(0, 2, E((u - 1.6) / 0.3));
  const B = placeRef(KP.costumeB, { k: 9, pose: "stand", view: 40, light: "warm", breathe: 1, eyesIn: 0.5, bellSwing: 0.3, collarRide: ride }, { collarRide: 0 }, "collar", [330, 1060], t);
  const A = placeRef(KP.costumeA, { k: 9, pose: "stand", view: 40, flip: -1, light: "warm", breathe: 1, eyesIn: 0.5, shake: 0.2, collarRide: ride }, { collarRide: 0 }, "collar", [760, 940], t);
  const chains = CH(pt2(B.anchors.collar), [-20, 1240], 9, { sag: 12, ring: 0 }) + CH(pt2(A.anchors.collar), [-20, 1300], 9, { sag: 12, ring: 0 });
  const dx = lerp(0, -120, E((u - 0.4) / 2.02));
  return cam(1, 540, 960, dx, 0, () => { faceA(A, "maskCentre", 150); faceA(B, "maskCentre", 150); return set.svg + chains + B.svg + A.svg; });
}, cap(1460));
// ---- 7b L08 we follow the two chains across the room
const nikAt = (st, t) => KP.nikolaus({ x: 300, y: 1430, k: 2.2, pose: "fist", view: 40, light: "warm", breathe: 1, ...st }, t);
shot("7b", () => LN("L08").at - 0.15, (u, x) => {
  const t = x.t, cm = camF(lerp(520, 330, E(u / 1.02)), 1100, 2.2), set = K.stube(cm, t, { view: "stube", door: 1, threat: -1 });
  const nik = nikAt({ chains: 0 }, t), f = pt2(nik.anchors.fist), sag = TR([[0.5, 15], [0.7, 12]], u);
  const chains = CH([980, 1190], f, 2.2, { sag, ring: 0 }) + CH([980, 1235], [f[0], f[1] + 6], 2.2, { sag, ring: 0 });   // FIX-SOL1 4: both run on to x 980 = off frame on the Krampus side
  return set.svg + K.frame(cm, nik.svg + chains);
}, cap(1460));
// ---- 7c L08 both chains end in Saint Nicholas's gloved fist (screen px, k 50)
shot("7c", () => WD("L08", "in") - 0.12, (u, x) => {
  const t = x.t, cm = camF(300, 900, 3.2), set = K.stube(cm, t, { view: "stube", door: 1, threat: -1 });
  const nik = placeBy(KP.nikolaus, { k: 50, pose: "fist", view: 40, light: "warm", breathe: 1, tug: lerp(0, 0.15, E((u - 0.9) / 0.2)), chainTo: [{ x: 1120, y: 1060 }, { x: 1120, y: 1120 }] }, "fist", [540, 1000], t);
  return push(lerp(1, 1.04, E(u / x.dur)), 540, 1000, () => set.svg + nik.svg);
}, cap(1460));
// ---- 8 L09 a costume Krampus lunges at Fini; Nikolaus tugs once; it freezes an inch from the boy
const CAM8 = camF(560, 1150, 1.6);
shot("8", () => LN("L08").end + 0.3, (u, x) => {
  const t = x.t, set = K.stube(CAM8, t, { view: "stube", door: 1, threat: -1 });
  const ax = u < 0.45 ? lerp(470, 560, ease(u / 0.45, "in")) : 560, tug = u < 0.45 ? 0 : lp(0, 1, (u - 0.45) / 0.1);
  const A = KP.costumeA({ x: ax, y: 1468, k: 2.5, pose: "tug", view: 40, light: "warm", breathe: 1, lunge: lp(0, 1, u / 0.45), freeze: u >= 0.55 ? 1 : 0, tool: 1 }, t);
  const fini = KP.fini({ x: 720, y: 1462, k: 2.4, pose: "rigid", flip: -1, view: 40, light: "warm", breathe: 1, look: -0.6, eyeOpen: 1.45, lipTremble: u >= 0.6 ? 0.6 : 0 }, t);
  const nik = KP.nikolaus({ x: 300, y: 1430, k: 2.2, pose: "fistTug", view: 40, light: "warm", breathe: 1, tug, look: 0.6, chainSag: lerp(15, 0, tug), chainTo: [{ x: pt2(A.anchors.collar)[0], y: pt2(A.anchors.collar)[1] }, { x: 120, y: 1440 }] }, t);
  const [sx, sy] = shake(u, 0.5, 0.15, 0.02);
  return shakeG(sx, sy, () => { faceC(CAM8, fini.anchors.head, 60); return set.svg + K.frame(CAM8, nik.svg + A.svg + fini.svg); });
}, cap(380));
// ---- 8b L09 Nikolaus winks: whoever holds the chain controls the devil
const CAM8B = camF(300, 980, 2.6);
shot("8b", () => WD("L09", "the", 1) - 0.15, (u, x) => {
  const t = x.t, set = K.stube(CAM8B, t, { view: "stube", door: 1, threat: -1 });
  const nik = KP.nikolaus({ x: 300, y: 1430, k: 2.2, pose: "wink", view: 40, light: "warm", breathe: 1, look: 0.6, wink: TR([[0.5, 0], [0.75, 1], [1.0, 0]], u), talk: talkAt(x.ln, x.lu), headTilt: 6, chainSag: 0, chainTo: [{ x: 700, y: 1380 }, { x: 700, y: 1420 }] }, t);
  return push(lerp(1, 1.05, E(u / x.dur)), 300, 980, () => { faceC(CAM8B, nik.anchors.head, 34); return set.svg + K.frame(CAM8B, nik.svg); });
}, cap(1460));
// ---- 9 (silent) far out in the lane, two glowing eyes between the pines: c9 verbatim
shot("9", () => LN("L09").end + 0.3, (u, x) => {
  const g = 1 + 0.3 * Math.sin(Math.PI * clamp((u - 0.6) / 0.4)), c = c9(x.t, { eyeOp: E((u - 0.1) / 0.2), eyeGlow: g });
  return push(lerp(1, 1.08, ease(clamp(u / x.dur), "out")), 700, 800, () => c.svg);
}, { nocap: true, capY: 380 });
// ---- 10 L10 Nikolaus opens the golden book and reads out an accusation
const CAM10 = camF(330, 1080, 1.9);
shot("10", () => LN("L10").at - 0.4, (u, x) => {
  const t = x.t, set = K.stube(CAM10, t, { view: "stube", door: 1, threat: -0.6 });
  const nik = KP.nikolaus({ x: 330, y: 1430, k: 2.2, pose: "book", view: 40, light: "warm", breathe: 1, bookOpen: E(u / 0.4), point: E((u - 0.4) / 0.3), lookY: u < 1.6 ? -0.8 : lerp(-0.8, 0.2, E((u - 1.6) / 0.3)), talk: talkAt(x.ln, x.lu) }, t);
  const resi = KP.resi({ x: 700, y: 1500, k: 2.7, pose: "stand", view: 150, light: "warm", breathe: 1 }, t);
  return push(lerp(1, 1.05, E(u / x.dur)), 330, 1000, () => { faceC(CAM10, nik.anchors.head, 34); return set.svg + K.frame(CAM10, nik.svg + resi.svg); });
}, cap(1460));
// ---- 10b L10 his finger stops on one line in the book (screen px, book 720 px)
shot("10b", () => WD("L10", "and") - 0.12, (u, x) => {
  const t = x.t, cm = camF(330, 1000, 3), set = K.stube(cm, t, { view: "stube", door: 1, threat: -0.6 }), sl = ease(clamp((u - 0.2) / 0.8), "out");
  const nik = placeBy(KP.nikolaus, { k: 24, pose: "book", view: 40, light: "warm", breathe: 1, bookOpen: 1, point: 1, armR: { pose: "H7", to: [18, -131 + 2.5 * sl, 8], holding: 1, pole: [0.2, 1] } }, "bookCentre", [540, 1060], t);
  return push(lerp(1, 1.06, E(u / x.dur)), 540, 1060, () => set.svg + nik.svg);
}, cap(1780));
// ---- 11 L11 everyone looks at Fini; the masked Krampus shakes its empty basket in his face
const CAM11 = camF(660, 1120, 1.7);
shot("11", () => LN("L10").end + 0.35, (u, x) => {
  const t = x.t, set = K.stube(CAM11, t, { view: "stube", door: 1, threat: -0.6 });
  const fini = KP.fini({ x: 700, y: 1462, k: 2.4, pose: "alone", light: "warm", breathe: 1, look: 0.5, lipTremble: 1 }, t);
  const B = KP.costumeB({ x: 900, y: 1468, k: 2.5, pose: "shake", view: 40, flip: -1, light: "warm", breathe: 1, shake: 1, tool: 1, bend: 40, bellSwing: 1 }, t);
  const resi = KP.resi({ x: 520, y: 1462, k: 2.4, pose: "stand", view: 40, light: "warm", breathe: 1, headTurn: lerp(0, 30, E(u / 0.4)), brow: 0.8 }, t);
  const papa = KP.papa({ x: 1000, y: 1440, k: 2.5, pose: "stand", flip: -1, light: "warm", breathe: 1, look: -0.6 }, t);
  return push(lerp(1, 1.05, E(u / x.dur)), 760, 1050, () => { faceC(CAM11, fini.anchors.head, 60); faceC(CAM11, resi.anchors.head, 60); return set.svg + K.frame(CAM11, resi.svg + fini.svg + B.svg + papa.svg); });
}, cap(380));
// ---- 12 L12 Resi's guilty face (screen px, head 295 px)
shot("12", () => LN("L11").end + 0.3, (u, x) => {
  const t = x.t, cm = camF(700, 900, 2.6), set = K.stube(cm, t, { view: "stube", door: 1, threat: -0.6 }), gl = TR([[0.8, 0], [0.92, 0.5], [0.98, 0.5], [1.1, 0]], u);
  const resi = placeBy(KP.resi, { k: 14, pose: "shy", view: 40, light: "warm", breathe: 1, headNod: lerp(8, 12, E((u - 1.1) / 0.5)), ...(gl > 0 ? { look: gl } : {}) }, "head", [540, 900], t);
  return push(lerp(1, 1.06, E(u / x.dur)), 540, 900, () => { faceA(resi, "head", 150); return set.svg + resi.svg; });
}, cap(1460));
// ---- 12b L12 she hides her hand behind her back: the plaster on the palm (screen px, from behind)
shot("12b", () => WD("L12", "and") - 0.12, (u, x) => {
  const t = x.t, cm = camF(600, 1100, 2.6), set = K.stube(cm, t, { view: "stube", door: 1, threat: -0.6 }), e = E(u / 0.4);
  const resi = placeBy(KP.resi, { k: 16, pose: "shyPalm", view: 150, light: "warm", breathe: 1, plasterShow: 1, shards: 1 }, "handR", [lerp(700, 560, e), lerp(1000, 1120, e)], t);
  return set.svg + resi.svg;
}, cap(380));

// ---------------------------------------------------------------- 34-51 s: the window (the eyes come back)
// solve an arm's `to` (rig cm) so that the figure's anchor lands on a px target (2 Newton steps on a finite-difference Jacobian; the figure is drawn at x 0, y 0)
function solveArm(fn, st, armKey, to0, anchor, target, t) {
  let to = to0.slice();
  const at = (tt) => pt2(fn({ ...st, x: 0, y: 0, [armKey]: { ...st[armKey], to: tt } }, t).anchors[anchor]);
  for (let it = 0; it < 3; it++) {
    const a = at(to), ex = target[0] - a[0], ey = target[1] - a[1]; if (Math.hypot(ex, ey) < 0.5) break;
    const ax = at([to[0] + 1, to[1], to[2]]), ay = at([to[0], to[1] + 1, to[2]]);
    const j = [[ax[0] - a[0], ay[0] - a[0]], [ax[1] - a[1], ay[1] - a[1]]], det = j[0][0] * j[1][1] - j[0][1] * j[1][0];
    if (Math.abs(det) < 1e-6) break;
    to = [to[0] + (j[1][1] * ex - j[0][1] * ey) / det, to[1] + (-j[1][0] * ex + j[0][0] * ey) / det, to[2]];
  }
  return to;
}
const NOCUFF = () => "", WCUFF = K.WIRED?.cuff;
const LANE = K.CAM.windowLane, ph0 = (o = {}) => ({ ph: 0, ...o });
const NIKH = 208, COSH = 195;   // figure heights in cm (mitre top / mask-and-horn top), to turn a slot's px height into k
const procFigs = (sl, t, o = {}) => {   // Nikolaus between the two costume Krampuses, seen from behind, walking; chains fist -> collars (set px)
  const sh = o.shrink ?? 1, wk = (id) => ({ breathe: 1, view: 180, light: o.light ?? "snow", ...(o.walk ? { walk: {} } : {}), ...(id ? {} : {}) });
  const f = (key, fn, H, extra) => { const s = sl[key]; return fn({ x: s.x, y: o.y ?? s.y, k: s.h * sh / H, pose: "stand", ...wk(), ...extra }, t); };
  const A = f("costumeA", KP.costumeA, COSH, { tool: 1 }), B = f("costumeB", KP.costumeB, COSH, { tool: 1 }), N = f("nikolaus", KP.nikolaus, NIKH, { pose: "final", chains: 0 });
  const fist = pt2(N.anchors.fist), ck = N.anchors.fist ? 300 * sh / NIKH : 1;
  const chains = CH(fist, pt2(A.anchors.collar), 2, { sag: 6, ring: 0 }) + CH([fist[0] + 3, fist[1] + 3], pt2(B.anchors.collar), 2, { sag: 6, ring: 0 });
  return { svg: A.svg + B.svg + N.svg + chains, A, B, N };
};
// ---- 13 L13 Resi wipes a circle in the frosted window and watches the visitors leave
shot("13", () => LN("L12").end + 0.4, (u, x) => {
  // FIX-SOL1 7: the clear region = discs centred on the palm's own path (cuffAt), radius growing with the wiped arc; nothing opens ahead of the hand. Frost set (wipe 0) under, open set (wipe 1) clipped to the discs, the cuff drawn on top.
  const t = x.t, wipe = HAVE.cuff ? lerp(0.3, 1, ease(clamp(u / 0.7), "out")) : 1;
  K.useProps({ cuff: NOCUFF });
  const frost = K.windowLane(LANE, t, ph0({ view: "pane", wipe: 0, threat: 0.3 })), open = K.windowLane(LANE, t, ph0({ view: "pane", wipe: 1, threat: 0.3 })), sl = open.slots;
  K.useProps({ cuff: WCUFF });
  const pf = procFigs(sl, t, { light: "snow" }), cid = "krc13", cid2 = "krc13o", cx = sl.circle.x, cy = sl.circle.y;
  let discs = ""; const NS = Math.max(1, Math.ceil(wipe / 0.02));
  for (let i = 0; i <= NS; i++) { const ws = wipe * i / NS, h = KP.cuffAt(cx, cy, ws); discs += `<circle cx="${n(h.x)}" cy="${n(h.y)}" r="${n(lerp(140, 200, ws))}"/>`; }
  const clip = `<clipPath id="${cid2}"><circle cx="${cx}" cy="${cy}" r="${sl.circle.r}"/></clipPath><clipPath id="${cid}">${discs}</clipPath>`;
  const reveal = (inner) => `<g clip-path="url(#${cid2})"><g clip-path="url(#${cid})">${inner}</g></g>`;
  return frost.svg + clip + reveal(open.svg + K.frame(LANE, pf.svg)) + K.frame(LANE, KP.cuffSvg({ x: cx, y: cy, k: 16, wipe, t }));
}, cap(1560));
// ---- 13b L13 two chained costume Krampuses walk away down the lantern lane with Nikolaus
shot("13b", () => WD("L13", "two", 1) - 0.12, (u, x) => {
  K.useProps({ cuff: NOCUFF });
  const t = x.t, set = K.windowLane(LANE, t, ph0({ view: "through", threat: 0.3 })), sh = lerp(1, 0.9, clamp(u / x.dur));
  const pf = procFigs(set.slots, t, { light: "snow", walk: HAVE.walk, shrink: sh, y: lerp(1440, 1410, clamp(u / x.dur)) });
  return set.svg + K.frame(LANE, pf.svg);
}, cap(380));
// the third Krampus on the through view (shots 14-16): k3 steps it out of the pines, k3h its height, the set's own formula
const third = (t, k3, k3h, st) => {
  const h = k3h * (0.25 + 0.75 * k3), by = lerp(1008, 1000 + k3h * 0.2, k3), m = KB.measure({ pose: "lane", view: st.view ?? "front" });
  return KB.krampus({ pose: "lane", x: 700, y: by, k: h / m.hornTop, steam: 0, ...st }, t);
};
// ---- 14 L14 a third, taller shape walks out of the pines, its chain dragging a groove
shot("14", () => LN("L13").end + 0.3, (u, x) => {
  // FIX-SOL1 8: KB walk, 2 steps/s (gait cycle = 1.0 s = two steps, hooves lift in turn), size 0.625 -> 1.0 of 640 px (growth 1.6x), the feet still reach the groove end (y 1008 -> 1128)
  const t = x.t, k3 = ease(clamp((u - 0.1) / 1.5), "out"), set = K.windowLane(LANE, t, ph0({ view: "through", k3, k3h: 640, trail: k3, threat: 0.6 }));
  const pf = procFigs(set.slots, t, { light: "snow", walk: HAVE.walk, shrink: 0.9 * 0.9, y: 1410 });
  const r = third(t, 0.5 + 0.5 * k3, 640, { view: "front", light: "moon", y: lerp(1008, 1128, k3), gait: ((t - 36.35) / 1.0) % 1, eyeGlow: 1 });
  faceS(r.screen.eyeL, 80);
  return set.svg + K.frame(LANE, `<g transform="translate(540,1000) scale(0.9) translate(-540,-1000)">${pf.svg}</g>` + r.svg + r.hands);
}, cap(380));
// ---- 15 L15 close on the chain end dragging through the snow: no hand on it
shot("15", () => LN("L14").end + 0.3, (u, x) => {
  const t = x.t, cm = camF(lerp(700, 690, E(u / x.dur)), 1250, 3.2), set = K.windowLane(cm, t, ph0({ view: "through", k3: 1, k3h: 640, trail: 1, threat: 0.6 }));
  // FIX-SOL1 9: it STANDS (gait null): breath puffs, the chain end sways, one slow head tilt
  const sw = Math.sin(2 * Math.PI * u / 2.4), r = third(t, 1, 640, { view: "front", light: "moon", gait: null, steam: 1, headTilt: lerp(0, 7, E(u / x.dur)), chainTo: [10 + 8 * sw, 60], eyeGlow: 1 });
  return set.svg + K.frame(cm, r.svg + r.hands);
}, cap(380));
// ---- 16 (silent) it stops, turns its head too far round, looks straight at her window
shot("16", () => LN("L15").end + 0.3, (u, x) => {
  const t = x.t, set = K.windowLane(LANE, t, ph0({ view: "through", k3: 1, k3h: 900, trail: 1, turn: E((u - 0.3) / 1.0), threat: 0.6 }));
  const ph = u < 0.2 ? ((t - 36.35) / 0.7) % 1 : ((LINE.L14.end + 0.3 + 0.2 + 2.1 * 0 - 36.35 + 0) / 0.7) % 1;
  // FIX-SOL1 10: same facing as shot 15 (front, toward the window, standing): the head is turned away down the lane and comes round to the window
  const r = third(t, 1, 900, { view: "front", light: "moon", gait: null, headYaw: lerp(40, 0, E((u - 0.3) / 1.0)), eyeGlow: lerp(1, 1.6, E((u - 1.3) / 0.2)) });
  return push(lerp(1, 1.1, E(u / x.dur)), 700, 900, () => set.svg + K.frame(LANE, r.svg + r.hands));
}, { nocap: true, capY: 380 });
// ---- 17 L16 Resi jerks back from the glass and calls her father (pane, from behind)
const resiBench = (st, pt, t) => placeBy(KP.resi, { k: 6.5, pose: "bench", view: 150, light: "night", breathe: 1, rimSide: 1, ...st }, "head", pt, t);
// FIX-SOL1 11: the Stube bench she kneels on: seat top = her floor origin - 40 k (her "bench" pose is built for a 40 cm seat), legs to the floor, contact shadow under her knees; pt = her head target, k = her scale
const benchFor = (k, pt, x0 = 70, x1 = 1010) => { const Y0 = pt[1] + 129.2 * k; return K.bench(x0, x1, Y0 - 40 * k, { floor: Y0, threat: 0.4, shadow: { cx: pt[0] + 1.85 * k, rx: 14.6 * k } }); };
shot("17", () => LN("L16").at - 0.2, (u, x) => {
  K.useProps({ cuff: NOCUFF });
  const t = x.t, set = K.windowLane(LANE, t, ph0({ view: "pane", wipe: 1, threat: 0.4 })), e = E(u / 0.2);
  const r = resiBench({ pose: "benchJerk", lean: lerp(0, -6, e), eyeOpen: lerp(1, 1.45, e), headTurn: lerp(0, 25, E(u / 0.1)), talk: talkAt(LINE.L16, x.t - LINE.L16.at) }, [330, 1000], t);
  return set.svg + benchFor(6.5, [330, 1000]) + r.svg + (faceS(r.anchors.head, 130), "");
}, cap(380));
// ---- 17b L16 she grabs Papa's sleeve
const CAM17B = camF(640, 1150, 1.3);
shot("17b", () => WD("L16", "there's") - 0.15, (u, x) => {
  K.useProps({ cuff: NOCUFF });
  const t = x.t, set = K.windowLane(CAM17B, t, ph0({ view: "pane", wipe: 1, threat: 0.4 })), tug = E((u - 0.35) / 0.25);
  const papa = KP.papa({ x: 820, y: 2050, k: 6, pose: "tugged", view: 40, flip: -1, light: "night", breathe: 1, lookY: 0.7, sleeveTug: tug }, t);
  const base = { k: 6, pose: "benchJerk", view: 150, light: "night", breathe: 1, rimSide: 1 }, wr = pt2(papa.anchors.wrR);
  const r0 = placeBy(KP.resi, base, "head", [300, 1050], t), off = [300 - pt2(KP.resi({ ...base, x: 0, y: 0 }, t).anchors.head)[0], 1050 - pt2(KP.resi({ ...base, x: 0, y: 0 }, t).anchors.head)[1]];
  const to1 = solveArm(KP.resi, base, "armL", [24, -96, 4], "handL", [wr[0] - off[0], wr[1] - off[1]], t), e = E((u - 0.1) / 0.25);
  const r = placeBy(KP.resi, { ...base, armL: { pose: "H6", to: [lerp(24, to1[0], e), lerp(-96, to1[1], e), 4] }, talk: talkAt(LINE.L16, x.t - LINE.L16.at) }, "head", [300, 1050], t);
  return set.svg + K.frame({ x: 540, y: 960, z: 1 }, "") + benchFor(6, [300, 1050], -260, 860) + r.svg + papa.svg + (faceS(r.anchors.head, 130), "");
}, cap(380));
// ---- 18 L17 Papa looks out: the lane is empty (his view, slow pan)
shot("18", () => LN("L16").end + 0.3, (u, x) => {
  const t = x.t, cm = camF(lerp(540, 600, E(u / x.dur)), 960, 1), set = K.windowLane(cm, t, ph0({ view: "through", empty: 1, trail: 1, threat: 0.3 }));
  return set.svg;
}, cap(380));
// ---- 18b L17 "Bed.": Papa, tired, sends her to bed
shot("18b", () => WD("L17", "bed") - 0.15, (u, x) => {
  K.useProps({ cuff: NOCUFF });
  const t = x.t, set = K.windowLane(LANE, t, ph0({ view: "pane", wipe: 1, threat: 0.3 }));
  const papa = placeBy(KP.papa, { k: 6, pose: "window", view: 0, light: "night", breathe: 1, look: -0.5, lookY: 0.5, talk: talkAt(x.ln, x.lu) }, "head", [650, 820], t);
  const resi = placeBy(KP.resi, { k: 6, pose: "bench", view: 150, light: "night", breathe: 1, rimSide: 1 }, "head", [250, 1200], t);
  faceS(papa.anchors.head, 130); faceS(resi.anchors.head, 130);
  return set.svg + benchFor(6, [250, 1200]) + resi.svg + papa.svg;
}, cap(1460));
// ---- 19 L18 Resi stays at the glass alone
shot("19", () => LN("L17").end + 0.4, (u, x) => {
  K.useProps({ cuff: NOCUFF });
  const t = x.t, set = K.windowLane(LANE, t, ph0({ view: "pane", wipe: 1, threat: 0.5 })), r = resiBench({ headNod: lerp(0, 10, E((u - 0.6) / 0.4)) }, [420, 1150], t);
  return push(lerp(1, 1.08, E(u / x.dur)), 540, 1060, () => { faceS(r.anchors.head, 130); return set.svg + benchFor(6.5, [420, 1150]) + r.svg; });
}, cap(380));
// ---- 19b L18 the groove curves off the lane to their own front door (view "down")
shot("19b", () => WD("L18", "led") - 0.12, (u, x) => {
  const t = x.t, e = E(u / x.dur), cm = camF(540, lerp(900, 1350, e), lerp(1.0, 1.12, e)), set = K.windowLane(cm, t, { view: "down", trail: 1, threat: 0.6 });
  // FIX-D1 9: the set's groove is 11 px of lavender on lavender; the board lays a dent (dark centre, shade edge, lit lip) on the same curve and a wider lantern pool
  const G = "M900,-40 C880,200 800,500 700,760 C610,1000 520,1130 500,1360 C492,1440 510,1470 530,1496";
  const groove = `<path d="${G}" fill="none" stroke="#7d68b4" stroke-width="30" stroke-linecap="round" opacity="0.5"/><path d="${G}" fill="none" stroke="#4a3a82" stroke-width="14" stroke-linecap="round" opacity="0.8"/><path d="${G}" fill="none" stroke="#f6eeff" stroke-width="4" stroke-linecap="round" opacity="0.85" transform="translate(-11,0)"/>`;
  return set.svg + K.frame(cm, groove + lampPool(174, 1520, 420, 0.4, "#ffb040", 1));
}, cap(380));

// ---------------------------------------------------------------- 51-71 s: the night (straight past her door)
// the creature's wrist target hl / hr (body cm) that puts wrist `wi` (0 = left, 1 = right) on a screen px point (Newton, 2 unknowns, z fixed)
function reachKB(st, key, wi, target, t, z = 10, guess = [50, 110, 10]) {
  const at = (v) => { try { return pt2(KB.krampus({ ...st, [key]: v }, t).screen.wrists[wi]); } catch { return [1e5, 1e5]; } };
  let v = guess.slice(0, 2).concat(z);
  for (let it = 0; it < 6; it++) {
    const a = at(v), ex = target[0] - a[0], ey = target[1] - a[1]; if (Math.hypot(ex, ey) < 1) break;
    const ax = at([v[0] + 2, v[1], z]), ay = at([v[0], v[1] + 2, z]);
    const j = [[(ax[0] - a[0]) / 2, (ay[0] - a[0]) / 2], [(ax[1] - a[1]) / 2, (ay[1] - a[1]) / 2]], det = j[0][0] * j[1][1] - j[0][1] * j[1][0];
    if (Math.abs(det) < 1e-9) break;
    const dx = (j[1][1] * ex - j[0][1] * ey) / det, dy = (-j[1][0] * ex + j[0][0] * ey) / det, m = Math.min(1, 25 / Math.hypot(dx, dy));
    v = [Math.max(-60, Math.min(190, v[0] + dx * m)), Math.max(0, Math.min(210, v[1] + dy * m)), z];
  }
  return v;
}
const HALL = K.CAM.hall, hallSlots = () => K.hall(HALL, 0, { state: "night", kr: 0 }).slots, HS = hallSlots(), HK = HS.krampus.h / 212;   // hall creature scale (horn tops at the 2.10 m beam)
const EMBER = K.mood(1).rim;
const kbHall = (st, t) => KB.krampus({ x: HS.krampus.x, y: HS.krampus.y, k: HK, steam: 1, light: "hall", ...st }, t);
// ---- 20 L19 through her door crack: the real Krampus from behind in the hall, horns on the beam, basket on its back, loose chain
shot("20", () => LN("L18").end + 0.5, (u, x) => {
  const t = x.t, crack = HAVE.hallCrack ? ease(clamp(u / 0.5), "out") : 1;
  const set = K.hall(HALL, t, { state: "night", threat: 0.6, kr: 0, ph: 0, crack, swing: crack, scrape: u >= 0.6 ? 1 : 0 });   // FIX-SOL1 12: swing = the leaf turns on its hinge (planks compress), never slides
  const r = kbHall({ pose: "stoop", view: "3qB", ice: 1, chain: 0, puffAge: u }, t), ft = [HS.krampus.x, HS.krampus.y];
  const chain = chainRun([[ft[0] - 10, ft[1] + 6], [ft[0] - 40, 1600], [520, 1760]], [HK, HK * 1.25, HK * 1.5], { ring: 1, ground: 0.6 });
  const edge = set.slots.resiLeafEdge?.x ?? 0, cid = "krc20";
  const body = `<clipPath id="${cid}"><rect x="${edge}" y="0" width="${1080 - edge}" height="${H}"/></clipPath><g clip-path="url(#${cid})">${chain + r.svg + r.hands}</g>`;
  // FIX-D1 8: a brighter hall lamp pool and a moon square on the floor (screen-blended, inside the door gap)
  // FIX-SOL1 12: the floor patch lies BEHIND the door leaf: clipped to the hall side of the leaf's free edge
  const moon = `<clipPath id="krm20"><rect x="${n(edge)}" y="0" width="${n(1080 - edge)}" height="${H}"/></clipPath><g clip-path="url(#krm20)"><path d="M600,1500 L800,1500 L860,1640 L560,1640 Z" fill="#bfe0ff" opacity="0.3" style="mix-blend-mode:screen"/><path d="M600,1500 L800,1500 L860,1640 L560,1640 Z" fill="none" stroke="#dff0ff" stroke-width="3" opacity="0.4" style="mix-blend-mode:screen"/></g>`;
  return push(lerp(1, 1.04, E(u / x.dur)), 560, 1100, () => set.svg + body + lampPool(620, 1050, 560, 0.4, "#ffb347", 1.5) + moon);
}, cap(380));
// ---- 21 L20 its real face in profile: wet nostrils flare, steam, the tongue hangs and drips, one pinpoint eye (c21)
const nostril21 = (u) => TR([[0, 0.6], [0.25, 0.6], [0.45, 1], [0.7, 0.6], [1.5, 0.6], [1.7, 1], [1.96, 0.6]], u);
shot("21", () => LN("L19").end + 0.3, (u, x) => {
  const kr = { nostril: nostril21(u), tongue: 1, tongueSwing: 0.3, jaw: 0.1, look: 0.2, puffAge: u < 0.25 ? 9 : u < 1.5 ? u - 0.25 : u - 1.5, ...(u >= 1.2 ? { drip: u - 1.2 } : {}) };
  const c = c21(x.t, { kr }), e = c.sp(c.r.screen.eyeL);
  return push(lerp(1, 1.04, E(u / x.dur)), e[0], e[1], () => c.svg);
}, cap(1460));
// ---- 21b L20 closer: the eye and the dripping tongue
shot("21b", () => WD("L20", "masks") - 0.12, (u, x) => {
  const kr0 = { tongue: 1, tongueSwing: 0.3, jaw: 0.1 }, c0 = c21(x.t, { kr: kr0 }), s = c0.r.screen, tip = [s.nose[0], s.nose[1] + 30 * c0.k0];   // tongue tip: 30 cm plumb under the nose
  const cm = { x: (s.eyeL[0] + tip[0]) / 2, y: (s.eyeL[1] + tip[1]) / 2, z: c0.base.z * 1.6 };
  const kr = { ...kr0, nostril: TR([[0.3, 0.6], [0.45, 1], [0.6, 0.6]], u), look: lerp(0.2, 0.6, E((u - 0.8) / 0.3)), puffAge: u < 0.3 ? 9 : u - 0.3, ...(u >= 1.0 ? { drip: u - 1.0 } : {}) };
  const c = c21(x.t, { kr, cam: cm });
  return push(lerp(1, 1.05, E(u / x.dur)), 540, 960, () => c.svg);
}, cap(1500));
// ---- 22 L21 it sniffs along the doors and stops at Fini's; the claw closes on the handle
shot("22", () => LN("L20").end + 0.3, (u, x) => {
  const t = x.t, camx = lerp(700, 790, ease(clamp(u / 1.2), "out")), cm = camF(camx, 1150, 1.6);
  const set = K.hall(cm, t, { state: "night", threat: 0.6, kr: 0, ph: 0, finiHandle: 0 }), hd = set.slots.finiHandle;
  // FIX-SOL1 13: stepped walk: 3 strides (gait 0 -> 1.5, ends with both hooves down) at a constant speed; the body travels 3.855 px per cm of stride per gait unit, so a planted hoof stays fixed in the frame; the span (hooves 499-678) stays inside the rug (475-691)
  const S22 = 7, g22 = 1.5 * clamp(u / 1.2), ox = 560 + 3.855 * S22 * g22;
  const st = { pose: "stoop", view: "3q", x: ox, y: HS.krampus.y, k: HK, steam: 1, light: "hall", headPitch: 15, headYaw: 20, gait: g22, stride: S22, nostril: TR([[0.2, 0.6], [0.3, 1], [0.4, 0.6], [0.8, 0.6], [0.9, 1], [1.0, 0.6]], u), puffAge: u < 0.3 ? 9 : u < 0.9 ? u - 0.3 : u - 0.9 };
  let hr = null; const e = E((u - 1.3) / 0.4);
  if (u >= 1.3) { const p0 = pt2(KB.krampus(st, t).screen.wrists[1]), tg = [lerp(p0[0], hd.x, e), lerp(p0[1], hd.y, e)]; hr = reachKB(st, "hr", 1, tg, t); }
  const r = KB.krampus(hr ? { ...st, hr, handR: "lever" } : st, t);
  const chain = chainRun([[ox - 25, HS.krampus.y + 6], [ox - 120, HS.krampus.y + 40], [ox - 230, HS.krampus.y + 90]], [HK, HK, HK * 1.1], { ring: 1, ground: 0.6 });
  return set.svg + K.frame(cm, chain + r.svg + r.hands);
}, cap(380));
// ---- 23 / 23b L22 over its back: the old wicker basket fills the foreground, a child's mitten caught in the weave; beyond, the claw turns Fini's handle
// FIX-SOL1 14: ONE basket only: the camera is close on the Krampus's back (3/4 from behind, like 25-26): ITS basket on its back fills the lower frame (fur, the shoulder strap at its side, the red mitten hanging from the rim); the old foreground kraxe is gone
const PUSH23 = (t) => lerp(1, 1.15, E((t - 58.30) / (62.08 - 58.30)));
const CAM23 = camF(770, 640, 3.0);
function frame23(u, x) {
  const t = x.t, hv = HAVE.finiHandle ? E((t - 58.30 - 0.5) / 0.8) : 0, set = K.hall(CAM23, t, { state: "night", threat: 0.7, kr: 0, ph: 0, finiHandle: hv }), hd = set.slots.finiHandle;
  const st = { pose: "stoop", view: "3qB", x: 760, y: HS.krampus.y, k: HK, steam: 1, light: "hall" };
  const hr = reachKB(st, "hr", 1, [hd.x, hd.y], t), r = KB.krampus({ ...st, hr, handR: "lever" }, t);
  return push(PUSH23(t), 540, 1500, () => set.svg + K.frame(CAM23, r.svg + r.hands));
}
shot("23", () => LN("L21").end + 0.3, frame23, cap(1250));
shot("23b", () => WD("L22", "they") - 0.12, frame23, cap(1500));
// ---- 24 L23 Fini's door creaks open: he is asleep; the horned shadow falls over his bed (c24)
shot("24", () => LN("L22").end + 0.35, (u, x) => {
  // FIX-SOL1 15: the horned shadow lands on the WALL above the bed and creeps up it (wallShadow); no silhouette over the mattress (shadow 0), the bed / floor only darken softly
  const c = c24(x.t, { set: { door: lerp(0.3, 1, ease(clamp(u / 0.6), "out")), shadow: 0, wallShadow: ease(clamp((u - 0.3) / 1.1), "out") }, fini: { breatheT: 3.6 } });
  // FIX-D1 7: the star night-light's pool on Fini's face and pillow (screen-blended, pale gold)
  return push(lerp(1, 1.06, E(u / x.dur)), 420, 1100, () => c.svg + lampPool(290, 1110, 340, 0.7, "#ffe08a", 0.9) + lampPool(766, 1120, 260, 0.3, "#ffe08a", 1));
}, cap(380));
// ---- 24b L23 a claw reaches for his blanket
const CAM24B = camF(330, 1120, 2.6);
shot("24b", () => WD("L23", "fini") - 0.2, (u, x) => {
  reset();
  const t = x.t, set = K.finiRoom(CAM24B, t, { shadow: 1, door: 1 }), s = set.slots.fini, f = KP.fini({ x: s.x, y: s.y, k: s.k, pose: "bed", light: "night", breatheT: 3.6 }, t);
  const qe = f.anchors.quiltEdge, q = qe[Math.floor(qe.length / 2)], tgt = [q[0], q[1] - 25 * s.k], e = ease(clamp(u / 0.8), "out");
  const st = { pose: "stoop", view: "3qL", x: 720, y: 1400, k: 3.6, steam: 1, light: "hall" }, p0 = [tgt[0] + 330, tgt[1] - 30];
  const hr = reachKB(st, "hr", 1, [lerp(p0[0], tgt[0], e), lerp(p0[1], tgt[1], e)], t, 10); const r = KB.krampus({ ...st, hr, handR: "reach" }, t);
  return set.svg + K.frame(CAM24B, f.svg + r.svg + r.hands);
}, cap(380));
// ---- 25 L24 Resi in her doorway, shaking, hand on her own door
const resiHall = (st, pt, t) => placeBy(KP.resi, { light: "hall", rimSide: 1, breathe: 1, ...st }, "head", pt, t);
const hallKrAtFini = (t, hrTarget, extra = {}) => { const st = { pose: "stoop", view: "3qB", x: 760, y: 1425, k: HK, steam: 1, light: "hall", ...extra }; const hr = hrTarget ? reachKB(st, "hr", 1, hrTarget, t) : null; return KB.krampus(hr ? { ...st, hr, handR: "reach" } : st, t); };
const FINI_DOOR = [HS.finiDoor.x + 30, 1150];   // the hand reaches toward Fini's doorway at hand height
shot("25", () => LN("L23").end + 0.4, (u, x) => {
  const t = x.t, crack = HAVE.hallCrack ? 1 - 0.06 * Math.sin(Math.PI * clamp((u - 0.6) / 0.8)) : 1, set = K.hall(HALL, t, { state: "night", threat: 0.6, kr: 0, ph: 0, crack });
  const kr = hallKrAtFini(t, FINI_DOOR), edge = set.slots.resiLeafEdge;
  const resi = resiHall({ pose: "door", view: 40, k: 9, cape: 1, tremble: 0.6, look: 0.8, blink: blinkAt(t, [66.4]), breatheT: 1.6 }, [250, 860], t);   // FIX-SOL1 16: the orange cape (blanket) already in 25
  return push(lerp(1, 1.03, E(u / x.dur)), 300, 900, () => { faceS(resi.anchors.head, 100); return set.svg + `<clipPath id="krc25"><rect x="${edge.x}" y="0" width="${1080 - edge.x}" height="${H}"/></clipPath><g clip-path="url(#krc25)">${kr.svg}${kr.hands}</g>` + resi.svg; });
}, cap(1500));
// ---- 26 L25 she steps out into the hall and calls out to it
shot("26", () => LN("L24").end + 0.5, (u, x) => {
  const t = x.t, set = K.hall(HALL, t, { state: "night", threat: 0.6, kr: 0, ph: 0, crack: 1 }), kr = hallKrAtFini(t, FINI_DOOR);
  const e = E(u / 0.4), a = E((u - 0.2) / 0.6);
  // FIX-SOL1 17: the raised arm swings out a little on the way up (x - 26 sin(pi a)) so the elbow never flips and the hand stays on the sleeve end in every frame
  const st26 = { pose: "oath", view: 150, k: 9, tremble: 0.5, talk: talkAt(x.ln, x.lu), armR: { pose: "H4", to: [lerp(-14, -12.5, a) - 26 * Math.sin(Math.PI * a), lerp(-88, -150, a)] } };
  const resi = resiHall(st26, [lerp(240, 300, e), 820], t), sh = pt2(resiHall(st26, [300, 820], t).anchors.collar);
  // FIX-SOL1 16: a clearly new angle: the camera 1.3x closer, centred on her shoulder (zoom about the collar point)
  return push(1.3, sh[0], sh[1], () => { faceS(resi.anchors.head, 100); return set.svg + kr.svg + kr.hands + resi.svg; });
}, cap(1500));
// ---- 26b L25 her raised hand shows the plaster: the proof (screen px, front view)
shot("26b", () => WD("L25", "i") - 0.12, (u, x) => {
  const t = x.t, cm = camF(600, 900, 2.0), set = K.hall(cm, t, { state: "night", threat: 0.7, kr: 0, ph: 0, crack: 1 });
  const resi = resiHall({ pose: "oath", view: 0, k: 13, plasterShow: 1, shards: 1, eyeOpen: 1.3, tremble: 0.4, look: 0.7, talk: talkAt(x.ln, x.lu) }, [420, 1080], t);
  return push(lerp(1, 1.05, E(u / x.dur)), 420, 1000, () => { faceS(resi.anchors.head, 140); return set.svg + resi.svg; });
}, cap(1560));
// ---- 27 L26 it turns: its head swings all the way round to her on a wrong neck; the claw leaves Fini's blanket
const HY27 = +(process.env.HY27 ?? 180), CAM27 = camF(740, 960, 1.8);
// FIX-D1 3: a warm hall-lamp pool on the creature (screen-blended ellipse in the camera frame); Resi's shoulder + plait stand in the near-left 20 % (camera at her eye height just behind her)
const resiShoulder = (t) => KP.resi.length >= 0 ? placeBy(KP.resi, { pose: "stand", view: 180, k: 10, light: "hall", rimSide: 1, breathe: 1, tremble: 0.4, flip: 1 }, "head", [-5, 790], t) : null;
shot("27", () => LN("L25").end + 0.3, (u, x) => {
  const t = x.t, set = K.hall(CAM27, t, { state: "attack", kr: 0, ph: 0, crack: 1 });
  const st = { pose: "stoop", view: "3qBL", x: 760, y: 1425, k: HK, steam: 1, light: "hall", rimCol: HAVE.rimCol ? EMBER : undefined, headYaw: lerp(0, HY27, E((u - 0.05) / 0.75)), eyeGlow: lerp(1, 1.5, E((u - 0.7) / 0.2)) };
  let r;
  if (u < 0.6) { const p1 = pt2(KB.krampus(st, t).screen.wrists[1]), e = E((u - 0.1) / 0.5), hr = reachKB(st, "hr", 1, [lerp(FINI_DOOR[0], p1[0], e), lerp(FINI_DOOR[1], p1[1], e)], t); r = KB.krampus({ ...st, hr, handR: "reach" }, t); } else r = KB.krampus(st, t);
  const chain = chainRun([[745, 1432], [700, 1480], [620, 1560]], [HK, HK * 1.1, HK * 1.2], { ring: 1, ground: 0.6 });
  faceC(CAM27, [(r.screen.nose[0] + r.screen.nape[0]) / 2, r.screen.eyeL[1]], 90);
  if (process.env.DBG) console.error("27", u.toFixed(2), JSON.stringify({ nose: r.screen.nose.map(Math.round), nape: r.screen.nape.map(Math.round), eyeL: r.screen.eyeL.map(Math.round), hooves: r.screen.hooves.map((p) => p.map(Math.round)), horns: r.screen.horns.flat().map((p) => Math.round(p[1])).sort((a, b) => a - b)[0], z: CAM27.z, HK }));
  const rs = resiShoulder(t);
  return set.svg + K.frame(CAM27, chain + r.svg + r.hands + lampPool(720, 1150, 400, 0.5)) + rs.svg;
}, cap(1560));
// ---- 28 (silent) it comes at her down the hall on all fours, basket rattling, tongue out
const CAM28 = camF(700, 1150, 2.45);
shot("28", () => LN("L26").end + 0.45, (u, x) => {
  const t = x.t, set = K.hall(CAM28, t, { state: "attack", kr: 0, ph: 0, crack: 1 }), e = ease(clamp(u / x.dur), "in");
  const st28 = { pose: "run", yaw: -20, x: lerp(800, 790, e), y: lerp(1425, 1500, e), k: HK * lerp(1, 1.45, e), steam: 1, light: "hall", rimCol: HAVE.rimCol ? EMBER : undefined, gait: ((t - 71.93) / 0.45) % 1, jaw: 0.8, tongue: 1.2, tongueSwing: 0.6, eyeGlow: 1.2 };
  // FIX-SOL1 18: the hands stay >= 120 screen px (aimed 300 / zoom, the reach clamps ~121 at worst in set px; the tongue hangs plumb under the nose) left / right of the tongue line; the tongue is drawn in front of everything (the creature again, clipped to the tongue column)
  const r0 = KB.krampus(st28, t), tx = r0.screen.nose[0], gapX = 300 / CAM28.z, w0 = pt2(r0.screen.wrists[0]), w1 = pt2(r0.screen.wrists[1]);
  const hl = reachKB(st28, "hl", 0, [Math.max(w0[0], tx + gapX), w0[1]], t, 10), hr = reachKB(st28, "hr", 1, [Math.min(w1[0], tx - gapX), w1[1]], t, -10);
  const r = KB.krampus({ ...st28, hl, hr }, t), tongueFront = `<clipPath id="krt28"><rect x="${n(tx - 45)}" y="${n(r0.screen.nose[1] - 10)}" width="90" height="900"/></clipPath><g clip-path="url(#krt28)">${r.svg}</g>`;
  if (process.env.DBG) { const ys = [r.screen.hornTop[1], r.screen.basketRim[1], ...r.screen.hooves.map((p) => p[1])]; console.error("28", e.toFixed(2), "frame height %", ((Math.max(...r.screen.hooves.map((p) => p[1])) - Math.min(...ys)) * CAM28.z / H * 100).toFixed(1)); }
  const s = 0.01 * W * Math.sin(2 * Math.PI * 3 * t), rs = resiShoulder(t);
  return shakeG(s, s * 0.6, () => set.svg + K.frame(CAM28, r.svg + r.hands + tongueFront + lampPool(790, 1250, 420, 0.25)) + rs.svg);
}, { nocap: true, capY: 380 });
// ---- 29 L27 Resi dives for the loose chain end and grabs it with both hands
// FIX-SOL1 19 / 20: Resi steps out of the doorway STANDING (stance walk: two real steps, the planted foot fixed), drops (stance kneel1: the knee lands and stays), then kneels (kneelR); each pose switch keeps the ground contact in screen px (the front foot, then the knee).
// The end ring lies on the floor ahead until the grab, then it is IN her fist (hidden by the clip round the fists) and the chain runs from her fist, in front of her knee, to the Krampus's collar.
const CAM29 = camF(480, 1500, 1.7);
const K29 = 3.6, SN29 = Math.sin(40 * Math.PI / 180), CL29 = Math.cos(40 * Math.PI / 180), HX29 = 6 * CL29, STR29 = 62 * 0.34, X0F29 = 420, Y0F29 = 1720;
const X0K29 = X0F29 + K29 * 3 * SN29;                                                   // kneel1 origin: its knee (x = -HX29) lands where the kneelR knee (-HX29 + 3 sn) stays
const X0W29 = X0K29 + K29 * (1.15 * HX29 - (HX29 + STR29 / 2 * SN29));                  // walk origin at the end of the steps: its lead foot (HX29 + stride / 2 sn) sits at the kneel1 front foot (1.15 HX29)
const TW29 = 2 * STR29 * K29 * SN29;                                                    // body travel per walk cycle (2 steps): the planted foot moves -TW29 in the body frame
shot("29", () => LN("L27").at - 0.2, (u, x) => {
  const t = x.t, set = K.hall(CAM29, t, { state: "attack", kr: 0, ph: 0, crack: 1 });
  const base = { k: K29, light: "hall", rimSide: 1, breathe: 1, view: 40, cape: 1 };
  const UW = 0.32, UK = 0.40, UG0 = 0.55, UG1 = 0.78;   // end of the two steps, end of the drop, the grab (ring floor -> fist)
  const fin = KP.resi({ ...base, pose: "kneelRing", ringFloor: 0, x: X0F29, y: Y0F29 }, t).anchors, fist = [(pt2(fin.handL)[0] + pt2(fin.handR)[0]) / 2, (pt2(fin.handL)[1] + pt2(fin.handR)[1]) / 2];
  let resi;
  if (u < UW) { const pr = clamp(u / UW); resi = KP.resi({ ...base, pose: "stand", lean: 12, walk: { phase: -0.5 + pr, stride: STR29 }, x: X0W29 - TW29 + TW29 * pr, y: Y0F29 }, t); }
  else if (u < UK) resi = KP.resi({ ...base, pose: "kneelRing", stance: "kneel1", kneelSide: -1, ringFloor: 0, x: X0K29, y: Y0F29 }, t);
  else resi = KP.resi({ ...base, pose: "kneelRing", ringFloor: 0, x: X0F29, y: Y0F29 }, t);
  const RF = [X0F29 + K29 * 30 * SN29, Y0F29 - 3 * K29], gg = E((u - UG0) / (UG1 - UG0)), P = [lerp(RF[0], fist[0], gg), lerp(RF[1], fist[1], gg)], lift = 4 * K29 * E((u - 0.6) / 0.4) * (1 - gg);
  const chain = chainRun([[1100, 1560], [(1100 + P[0]) / 2, (1560 + P[1]) / 2 - lift], P], [K29, K29, K29], { ring: 1 });
  const hid = [pt2(fin.handL), pt2(fin.handR)].map((h) => `M${n(h[0] - 36)},${n(h[1])} a36,36 0 1,0 72,0 a36,36 0 1,0 -72,0 Z`).join(" "), cid = "krc29";
  const front = `<clipPath id="${cid}"><path clip-rule="evenodd" d="M-2400,-2400 H4600 V4600 H-2400 Z ${u >= UK ? hid : ""}"/></clipPath><g clip-path="url(#${cid})">${chain}</g>`;
  const [sx, sy] = shake(u, 0, 0.4, 0.01);
  faceC(CAM29, resi.anchors.head, 50);
  return shakeG(sx, sy, () => set.svg + K.frame(CAM29, resi.svg + front));
}, cap(380));
// ---- 30 L28 she yanks; the Krampus jerks to a stop mid-lunge, its face an inch from hers (held)
shot("30", () => LN("L27").end + 0.1, (u, x) => {
  const t = x.t, e = E(u / 0.25), h = held(t, { dx: TR([[0, 260], [0.25, -12], [0.45, 0]], u), kr: { jaw: lerp(0.8, 0.3, E((u - 0.25) / 0.1)), ...(u < 0.45 && HAVE.rimCol ? { rimCol: EMBER } : {}) }, resi: { lean: lerp(-10, -20, e) } });
  const [sx, sy] = shake(u, 0.25, 0.3, 0.02);
  faceS(h.faces.resi, 150); faceS(h.faces.kr, 150);
  return shakeG(sx, sy, () => h.svg);
}, cap(1540));
// ---- 31 L29 the two faces hold: it growls but does not move
shot("31", () => LN("L28").end + 0.3, (u, x) => {
  const pa = u < 0.9 ? u : u - 0.9, puff = pa < 0.3 ? 0.4 : 0, h = held(x.t, { kr: { snarl: lerp(0.6, 0, E((u - 0.2) / 1.0)), puffAge: pa }, resi: { tremble: 0.5, plaitBlow: puff, blink: blinkAt(x.t, [78.9]) } });
  faceS(h.faces.resi, 150); faceS(h.faces.kr, 150);
  return push(lerp(1, 1.08, E(u / x.dur)), h.pc[0], h.pc[1], () => h.svg);
}, cap(1540));

// ---------------------------------------------------------------- 79-95 s: the long night (it tests her, she nearly lets go)
const FSTEP = K.CAM.frontStep;
const figK = (fn, st, h) => { const a = fn({ ...st, x: 0, y: 0, k: 1 }, 0).anchors; return h / (a.floorY - (a.head[1] - 12.3)); };   // k that makes a figure h px tall (floor to head top)
const chainK = (resi) => (resi.anchors.chainGrip?.linkPx ?? 11 * 14.4) / 11;                                                           // px per cm of the board's chain beside the fist = the fist's own link size
const stepLayers = (set) => HAVE.stepLayers && set.layers ? set.layers : null;
// ---- Builder C helpers (Sol R1 21/22/24/25/28/30): ONE chain per shot, drawn by the board; the set's own chain hook is switched off while the set is built
const noSetChain = (fn, hook = () => "") => { K.useProps({ chain: hook }); try { return fn(); } finally { K.useProps({ chain: K.WIRED.chain }); } };
const sagPts = (a, b, sag, m = 14) => Array.from({ length: m + 1 }, (_, i) => { const q = i / m; return [lerp(a[0], b[0], q), lerp(a[1], b[1], q) + sag * 4 * q * (1 - q)]; });   // straight run with a parabola sag (px)
const stepsY = (e, ys, t0) => ys.slice(1).reduce((y, y1, i) => y + (y1 - ys[i]) * E((e - t0 - i * 0.28) / 0.22), ys[0]);   // three eased drops, 0.22 of the shot each, 0.28 apart
const STEPY = [1268, 1322, 1376, 1436];   // feet on the tread of stair 1, 2, 3, then the snow (set px; the stair slabs start at 1262, 1316, 1370)
let RING_W = null;   // the Krampus's throat ring in the wide front-step set (crouch 3qB at slots.krampus = shot 33's place), set px
const krRingW = () => RING_W ??= (() => { const sk = K.frontStep(K.CAM.frontStep, 0, { view: "wide", ph: 0, resi: 0, papa: 0 }).slots.krampus, m = KB.measure({ pose: "crouch", view: "3qB" }); return pt2(KB.krampus({ pose: "crouch", view: "3qB", x: sk.x, y: sk.y, k: sk.h / Math.max(m.hornTop, m.basketRim), light: "snow", steam: 1, chain: 0 }, 0).screen.ring); })();
// ---- 32 L30 Resi backs out of the front door down the steps, chain in both fists; it follows her out on all fours
const CAM32 = camF(798, 1180, 1.5);
shot("32", () => LN("L29").end + 0.5, (u, x) => {
  const t = x.t, e = clamp(u / x.dur), set = K.frontStep(CAM32, t, { view: "wide", ph: 0, resi: 0, papa: 0, threat: 0.4 }), ly = stepLayers(set);
  const kst = { pose: "stalk", view: "front", x: 798, y: stepsY(e, STEPY, 0.2), k: 1.7, steam: 1, light: "snow", headPitch: 10, chain: 0, gait: ((t - 79.45) / 0.6) % 1 };
  const kr = KB.krampus(kst, t);
  const rst = { pose: "stairs", view: 40, k: 1.9, light: "snow", breathe: 1, ...(HAVE.walk ? { walk: { back: 1 } } : {}) };
  const resi = KP.resi({ ...rst, x: lerp(798, 760, e), y: stepsY(e, STEPY, 0.08) }, t), g = pt2(resi.anchors.chainGrip?.from ?? resi.anchors.handR), ring = kr.screen.ring ?? kr.screen.nose;
  const chain = chainRun([ring, [(ring[0] + g[0]) / 2, (ring[1] + g[1]) / 2 + 4], g], [1.7, 1.8, 1.9]);
  faceC(CAM32, resi.anchors.head, 30);
  const fig = K.frame(CAM32, kr.svg + kr.hands + chain + resi.svg);
  return ly ? ly.back + ly.door + ly.front + fig : set.svg + fig;   // Sol R1 21: both are drawn IN FRONT of the stair slabs, feet on the treads
}, cap(380));
// ---- 32b L30 it yanks once; the chain bites her plastered palm; she wraps it twice round her fist (screen px)
shot("32b", () => WD("L30", "and") - 0.35, (u, x) => {
  const t = x.t, cm = camF(780, 1170, 1.3), set = noSetChain(() => K.frontStep(cm, t, { view: "wide", ph: 0, resi: 0, papa: 0, threat: 0.4 }));
  const fx = u < 0.1 ? lerp(520, 540, E(u / 0.1)) : lerp(540, 560, E((u - 0.1) / 0.2));   // the fist is pulled 40 px left by the snap, then settles
  const wr = HAVE.wrapT ? lerp(0, 2, E((u - 0.5) / 1.1)) : (u < 1.0 ? 0 : 2), st = { k: 8, pose: "stairsClose", view: 40, light: "snow", breathe: 1, chainAcross: E((u - 0.1) / 0.2), wrap: wr };
  const resi = placeBy(KP.resi, st, "wrR", [fx, 1250], t), cg = resi.anchors.chainGrip, w0 = pt2(resi.anchors.wrR);
  // Sol R1 22: ONE chain, from where the lib's wound stub ends (the stub grows with wrap - 1) down-left out of the frame toward the Krampus (link = 11 x Resi's k, like the links on her fist)
  const sp = cg ? [cg.from[0] - cg.dir[0] * 21 * 8 * (1 - clamp(wr - 1)), cg.from[1] - cg.dir[1] * 21 * 8 * (1 - clamp(wr - 1))] : w0;
  const chain = KB.chainSvg(sagPts(sp, [sp[0] - 1100, sp[1] + 900], 90), 8, { endRing: 0 });
  if (process.env.DBG) console.error("32b stub", sp.map(Math.round), "tail ring px", cg ? Math.round(30 * 8) : 0);
  const [sx, sy] = shake(u, 0.1, 0.3, 0.02);
  return shakeG(sx, sy, () => set.svg + chain + resi.svg);
}, cap(380));
// ---- 33 (silent) wide: Resi on the front step in pyjamas and blanket, the Krampus crouched in the snow at the chain's end (c33)
shot("33", () => LN("L30").end + 0.4, (u, x) => {
  const c = c33(x.t, { kr: { puffAge: (x.t - 82.78) % 0.9 }, resi: { capeSway: 0.3 } });
  return push(lerp(1, 1.03, E(u / x.dur)), 560, 1400, () => c.svg);
}, { nocap: true, capY: 380 });
// ---- 34 L31 from the dark doorway behind her, Mama's warm voice; Resi half turns toward it
const CAM34 = camF(798, 1150, 2.0);
shot("34", () => LN("L31").at - 0.3, (u, x) => {
  const t = x.t, set = noSetChain(() => K.frontStep(CAM34, t, { view: "wide", ph: 0, resi: 0, papa: 0, threat: 0.3 })), sr = set.slots.resi;
  const kr = figK(KP.resi, { pose: "seat", flip: -1, light: "snow" }, sr.h);
  const resi = KP.resi({ x: 798, y: 1262, k: kr, pose: "seat", flip: -1, light: "snow", breathe: 1, headTurn: lerp(0, 70, E((u - 0.2) / 0.8)), blink: blinkAt(t, [86.3]), brow: lerp(0, 0.5, E(u / 2.0)), ...(u >= 1.6 ? { mouth: "o" } : {}), ...(HAVE.fistOpen ? { fistOpen: lerp(0, 0.2, E((u - 2.0) / 0.5)) } : {}) }, t);
  const g = pt2(resi.anchors.chainGrip.from), chain = KB.chainSvg(sagPts(g, krRingW(), 70), chainK(resi), { endRing: 0 });   // Sol R1 22: ONE chain, her fist -> the collar ring in the snow (set px)
  if (process.env.DBG) console.error("34 tail ring px (screen)", Math.round(30 * kr * 2.0 * 1.05), "ring", krRingW().map(Math.round));
  return push(lerp(1, 1.05, E(u / x.dur)), 800, 1150, () => { faceC(CAM34, resi.anchors.head, 110); return set.svg + K.frame(CAM34, chain + resi.svg); });
}, cap(1560));
// ---- 34b L31 her grip opens a little (screen px, the fists in the lap)
const seatClose = (t, o) => {
  // Sol R1 25: Resi's seat origin (her hips) sits ON the top stair's tread (set y 1262); the camera zoom makes her k the same scale as the set's (k / set k), so the stair fronts are as tall as her legs
  const kk = o.k ?? 34, st = { k: kk, pose: "seat", flip: -1, light: "snow", breathe: 1, ...(HAVE.fistOpen ? { fistOpen: o.open } : {}) };
  const z = o.z ?? kk / figK(KP.resi, { pose: "seat", flip: -1, light: "snow" }, 300), w0 = pt2(KP.resi({ ...st, x: 0, y: 0 }, t).anchors.wrR), ox = 540 - w0[0], oy = (o.y ?? 1100) - w0[1];
  const cm = camF(798 - (ox - 540) / z, 1262 - (oy - 960) / z, z), set = noSetChain(() => K.frontStep(cm, t, { view: "wide", ph: 0, resi: 0, papa: 0, threat: 0.3, ...o.set }));
  const resi = KP.resi({ ...st, x: ox, y: oy }, t), g = pt2(resi.anchors.chainGrip.from);
  if (process.env.DBG) console.error("seatClose z", z.toFixed(2), "origin", Math.round(ox), Math.round(oy), "link px", (11 * chainK(resi)).toFixed(0), "tail ring px", Math.round(30 * kk));
  const chain = KB.chainSvg(sagPts(g, [g[0] - 1100, g[1] + 950], 70), chainK(resi), { endRing: 0, phase: o.phase ?? 0 });   // one chain out of the frame toward the Krampus, no loose end
  return set.svg + chain + resi.svg;
};
// FIX-D1 4: a medium shot on the step from the yard side (shot 34's set, Resi, doorway behind her), face >= 220 px, fists on the chain at the frame bottom
const Z34B = 4.6;
shot("34b", () => WD("L31", "you'll") - 0.2, (u, x) => {
  const t = x.t, set0 = K.frontStep(CAM34, t, { view: "wide", ph: 0, resi: 0, papa: 0, threat: 0.3 }), sr = set0.slots.resi;
  const kr = figK(KP.resi, { pose: "seat", flip: -1, light: "snow" }, sr.h);
  const st = { x: 798, y: 1262, k: kr, pose: "seat", flip: -1, light: "snow", breathe: 1, headTurn: lerp(70, 76, E(u / x.dur)), mouth: "o", blink: blinkAt(t, [87.2]), brow: 0.5, fistOpen: lerp(0, 0.4, E((u - 0.1) / 0.6)) };
  const resi = KP.resi(st, t), hd = pt2(resi.anchors.head), fy = pt2(resi.anchors.chainGrip.from)[1];
  const cm = camF(hd[0] + 20, hd[1] + 180 / Z34B, Z34B), set = noSetChain(() => K.frontStep(cm, t, { view: "wide", ph: 0, resi: 0, papa: 0, threat: 0.3 }));
  const g = pt2(resi.anchors.chainGrip.from), chain = KB.chainSvg(sagPts(g, krRingW(), 70), chainK(resi), { endRing: 0 });   // Sol R1 22: the same ONE chain as shot 34
  if (process.env.DBG) console.error("34b head px", (21 * kr * Z34B).toFixed(0), "fist screen y", (960 + (fy - cm.y) * Z34B).toFixed(0), "link px", (11 * chainK(resi) * Z34B).toFixed(0));
  faceC(cm, resi.anchors.head, 110);
  return push(lerp(1, 1.03, E(u / x.dur)), 540, 1100, () => set.svg + K.frame(cm, chain + resi.svg));
}, cap(170));
// ---- 35 L32 inside, Mama is asleep in her bed, mouth shut
shot("35", () => LN("L31").end + 0.3, (u, x) => {
  const t = x.t, set = K.parentsRoom(K.CAM.parentsRoom, t, { moon: 1, ph: 0, threat: 0.2 }), s = set.slots.mama;
  const mama = KP.mama({ x: s.x, y: s.y, k: 16.1, pose: "bed", light: "night", breatheT: 4.2 }, t);
  return push(lerp(1, 1.04, E(u / x.dur)), 450, 960, () => { faceS(mama.anchors.head, 165); return set.svg + mama.svg; });
}, cap(1500));
// ---- 35b (silent but for the echo) back in the snow, the Krampus's too-wide mouth closes on the echo of "freeze" and smiles (c35)
shot("35b", () => LN("L32").end + 0.2, (u, x) => {
  const c = c35(x.t, { kr: { speak: lerp(0.7, 0, E((u - 0.1) / 0.4)), smile: E((u - 0.4) / 0.5), puffAge: u < 0.5 ? 9 : u - 0.5 } }), s = c.r.screen, hc = [(s.nose[0] + s.nape[0]) / 2, s.eyeL[1]];
  return push(lerp(1, 1.05, E(u / x.dur)), hc[0], hc[1], () => c.svg);
}, { nocap: true, capY: 380 });
// ---- 36 / 37 reverse: Resi sees it too and grips tighter; hours pass, the moon sinks, her eyes close
const REV = (u, x, o) => {
  const t = x.t, set = K.frontStep(FSTEP, t, { view: "reverse", ph: 0, threat: 0.6, moon: o.moon }), sl = set.slots;
  const m = KB.measure({ pose: "crouch", view: "front" }), k = 800 / m.basketRim;
  const kr = KB.krampus({ pose: "crouch", view: "front", x: sl.krampus.x, y: sl.krampus.y, k, light: "snow", steam: 1, chain: 0, smile: o.smile, ...o.kr }, t);
  const rst = { pose: "seatBack", flip: -1, light: "snow", breathe: 1, ...(HAVE.fistOpen ? { fistOpen: o.open } : {}), headTurn: o.turn, headNod: o.nod }, rk = figK(KP.resi, { pose: "seatBack", flip: -1, light: "snow" }, sl.resi.h);
  const resi = KP.resi({ ...rst, x: sl.resi.x, y: sl.resi.y, k: rk }, t), g = pt2(resi.anchors.chainGrip?.from ?? [sl.fists.x, sl.fists.y]), ring = kr.screen.ring ?? [sl.throat.x, sl.throat.y];
  const mid = [(ring[0] + g[0]) / 2, (ring[1] + g[1]) / 2 + 8 * k * 0.5];
  const chain = chainRun([ring, mid, g], [k, (k + rk) / 2, rk], { ground: 0.3 });
  faceS(kr.screen.eyeL, 120);
  return push(o.push, 450, 1100, () => set.svg + kr.svg + kr.hands + chain + resi.svg);
};
shot("36", () => LN("L33").at - 0.3, (u, x) => REV(u, x, { moon: 1, smile: lerp(1, 0, E((u - 0.8) / 0.6)), open: lerp(0.4, 0, E((u - 0.3) / 0.3)), turn: lerp(50, 0, E(u / 0.4)), nod: 0, push: lerp(1, 1.03, E(u / x.dur)) }), cap(380));
shot("37", () => WD("L33", "for", 1) - 0.3, (u, x) => REV(u, x, { moon: lerp(1, 0.35, clamp(u / x.dur)), smile: 0, open: 0, turn: 0, nod: TR([[0.3, 0], [0.8, 12], [0.9, 6], [1.3, 18]], u), kr: { ear: E((u - 0.9) / 0.2), headLift: 6 * E((u - 0.9) / 0.2) }, push: 1.03 }), cap(380));
// ---- 37b (silent) one finger slips; the chain slides one link (screen px)
shot("37b", () => LN("L33").end + 0.1, (u, x) => seatClose(x.t, { k: 8, y: 1250, set: { moon: 0.35, threat: 0.6 }, open: lerp(0, 0.6, E((u - 0.2) / 0.25)), phase: E((u - 0.45) / 0.15) }), { nocap: true, capY: 380 });

// ---------------------------------------------------------------- 95-113 s: the morning and YOU
// ---- 38 L34 pink-gold morning: Papa opens the front door; Resi asleep on the step against the post
const CAM38 = camF(798, 1180, 1.5);
// Sol R1 26/27/28: Resi sits ON the top stair's tread beside the left jamb (hips at set y 1268), Papa stands in the open doorway behind her; ONE chain from her fist to the collar in the snow, link = 11 x her k
const RESI38 = (t) => KP.resi({ x: 735, y: 1268, k: 1.9, pose: "asleepSide", view: 40, light: "dawn", breathe: 1 }, t);
const CHAIN38 = (g) => KB.chainSvg(sagPts(g, [440, 1620], 70), 1.9, { endRing: 0 });
const PAPA38 = (t, u, sl) => KP.papa({ x: sl.papa?.x ?? 798, y: 1262, k: figK(KP.papa, { pose: "stand", light: "dawn" }, sl.papa?.h ?? 440), pose: "stand", light: "dawn", breathe: 1, lookY: 0.8, eyeOpen: lerp(1, 1.3, E((u - 0.8) / 0.2)) }, t);
shot("38", () => LN("L33").end + 1.3, (u, x) => {
  const t = x.t, set = noSetChain(() => K.frontStep(CAM38, t, { view: "wide", morning: 1, ph: 0, resi: 0, papa: 0 })), ly = stepLayers(set), sl = set.slots;
  const pk = figK(KP.papa, { pose: "stand", light: "dawn" }, sl.papa?.h ?? 440);
  const papa = KP.papa({ x: sl.papa?.x ?? 798, y: lerp(1240, 1262, ease(clamp(u / 0.5), "out")), k: pk, pose: "stand", light: "dawn", breathe: 1, lookY: 0.8, eyeOpen: lerp(1, 1.3, E((u - 0.8) / 0.2)) }, t);
  const resi = RESI38(t), g = pt2(resi.anchors.chainGrip?.from ?? resi.anchors.wrR);
  faceC(CAM38, papa.anchors.head, 28);
  const back = K.frame(CAM38, papa.svg), fore = K.frame(CAM38, resi.svg + CHAIN38(g));
  return push(lerp(1, 1.05, E(u / x.dur)), 760, 1250, () => (ly ? ly.back + ly.door + back + ly.front + fore : set.svg + back + fore));
}, cap(1560));
// ---- 38b L34 the chain is still wrapped in her fist: the same place on the step as 38, 4.2x closer (camera zoom = 8 / 1.9); Papa still stands in the doorway behind her
shot("38b", () => WD("L34", "the", 1) - 0.12, (u, x) => {
  const t = x.t, Z = 8 / 1.9, resi = RESI38(t), w = pt2(resi.anchors.wrR), g = pt2(resi.anchors.chainGrip?.from ?? w);
  const cm = camF(w[0], w[1] - 290 / Z, Z), set = noSetChain(() => K.frontStep(cm, t, { view: "wide", morning: 1, ph: 0, resi: 0, papa: 0 })), ly = stepLayers(set);
  const papa = PAPA38(t, 2, set.slots), back = K.frame(cm, papa.svg), fore = K.frame(cm, resi.svg + CHAIN38(g));
  if (process.env.DBG) console.error("38b link px", (11 * 1.9 * Z).toFixed(0), "fist", w.map(Math.round));
  return push(lerp(1, 1.05, E(u / x.dur)), 540, 1050, () => (ly ? ly.back + ly.door + back + ly.front + fore : set.svg + back + fore));
}, cap(380));
// ---- 39 L35 we follow the chain across the snow up to the collar
const CAM39A = camF(420, 1700, 1.7), CAM39B = camF(520, 1350, 1.7);
shot("39", () => LN("L34").end + 0.35, (u, x) => {
  const e = E(u / x.dur), c = c39(x.t, { cam: camF(lerp(420, 520, e), lerp(1700, 1350, e), 1.7) });
  return c.svg;
}, cap(380));
// ---- 39b L35 an empty rusted collar, still open; hoofprints lead away into the black pines
shot("39b", () => WD("L35", "an") - 0.2, (u, x) => {
  const e = ease(clamp(u / 0.8), "out"), rot = 2 * Math.sin(Math.PI * clamp((u - 0.3) / 0.5));
  K.useProps({ collar: (cx, cy, w) => `<g transform="rotate(${n(rot)} ${n(cx)} ${n(cy)})">${K.WIRED.collar(cx, cy, w)}</g>` });
  const c = c39(x.t, { cam: camF(lerp(520, 540, e), lerp(1350, 1100, e), lerp(1.7, 1.0, e)) });
  K.useProps({ collar: K.WIRED.collar });
  return c.svg;
}, cap(1560));
// ---- 40 L36 YOUR own front door at night from inside, light off; bells and chains outside, closer
shot("40", () => LN("L36").at - 0.5, (u, x) => {
  reset();
  const set = K.yourDoor(K.CAM.yourDoor, x.t, { view: "door", threat: lerp(0.15, 0.4, clamp(u / x.dur)) });
  return push(lerp(1, 1.25, ease(clamp(u / x.dur), "in")), 540, 420, () => set.svg);
}, cap(1300));
// ---- 41 L37 through your peephole: Nikolaus on the lane holding two chains... and three Krampuses
shot("41", () => LN("L36").end + 0.3, (u, x) => {
  reset();
  const t = x.t, set = K.yourDoor(K.CAM.yourDoor, t, { view: "peep", ph: HAVE.peepPh ? 0 : 1, threat: 0.4 }), sl = set.slots, lens = sl.lens;
  let figs = "";
  if (HAVE.peepPh) {
    const kk = (s, H) => s.h / H, lane = { pose: "lane", view: "front" }, m = KB.measure(lane);
    const real = KB.krampus({ ...lane, x: sl.krampus3.x, y: sl.krampus3.y, k: sl.krampus3.h / m.hornTop, light: "moon", steam: 0, eyeGlow: lerp(0.3, 1.5, E((u - 1.4) / 0.2)) }, t);
    const A = KP.costumeA({ x: sl.costumeA.x, y: sl.costumeA.y, k: kk(sl.costumeA, COSH), pose: "stand", view: 40, light: "snow", breathe: 1, bellSwing: 0.4, tool: 1 }, t);
    const B = KP.costumeB({ x: sl.costumeB.x, y: sl.costumeB.y, k: kk(sl.costumeB, COSH), pose: "stand", view: 40, flip: -1, light: "snow", breathe: 1, bellSwing: 0.4, tool: 1 }, t);
    const N = KP.nikolaus({ x: sl.nikolaus.x, y: sl.nikolaus.y, k: kk(sl.nikolaus, NIKH), pose: "final", view: 40, light: "snow", breathe: 1, chains: 0 }, t), f = pt2(N.anchors.fist);
    const chains = CH(f, pt2(A.anchors.collar), 2, { sag: 6, ring: 0 }) + CH([f[0] + 3, f[1] + 3], pt2(B.anchors.collar), 2, { sag: 6, ring: 0 });
    figs = `<clipPath id="krlens"><circle cx="${lens.x}" cy="${lens.y}" r="${lens.r}"/></clipPath><g clip-path="url(#krlens)">${real.svg}${real.hands}${A.svg}${B.svg}${N.svg}${chains}</g>`;
  }
  return push(lerp(1, 1.06, E(u / x.dur)), 540, 1100, () => set.svg + figs);
}, cap(1560));
// ---- 42 / 42b / 42c L38 a free chain end slides in under your door toward you
// Sol R1 30: the gap chain is drawn link by link from its LEADING END back (ring centre, then a link centre every 9 + 7.2 j cm at the local perspective scale k), so the end ring always touches the last link and the chain slides in under the door (clip at the door's lower edge) ring first
const gapChain = (pts, ks, st = {}) => {
  const m = pts.length - 1, L = [0]; for (let i = 1; i <= m; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const at = (d) => { let i = 1; while (i < m && L[i] < d) i++; const a = pts[i - 1], b = pts[i], q = (d - L[i - 1]) / ((L[i] - L[i - 1]) || 1), kk = lerp(ks[i - 1], ks[Math.min(i, ks.length - 1)], clamp(q, 0, 1)); return { p: [lerp(a[0], b[0], q), lerp(a[1], b[1], q)], k: kk, d: [(b[0] - a[0]) / ((L[i] - L[i - 1]) || 1), (b[1] - a[1]) / ((L[i] - L[i - 1]) || 1)] }; };
  const ground = clamp((1 - (st.flat ?? st.ringRy ?? 1)) / 0.55), YB = 973;
  const e = at(L[m]); let s = KB.chainSvg([[e.p[0] - e.d[0], e.p[1] - e.d[1]], e.p], e.k, { endRing: 1, ground }), d = L[m] - 9 * e.k;
  for (let j = 0; d > -400 && j < 80; j++) {
    const c = at(Math.max(d, 0)), p = d < 0 ? [c.p[0] + c.d[0] * d, c.p[1] + c.d[1] * d] : c.p, h = 3.6 * c.k;
    if (p[1] < YB - 20 * c.k) break;
    s += KB.chainSvg([[p[0] - c.d[0] * h, p[1] - c.d[1] * h], [p[0] + c.d[0] * h, p[1] + c.d[1] * h]], c.k, { endRing: 0, ground, phase: j });
    d -= 7.2 * c.k;
  }
  return `<clipPath id="krgapclip"><rect x="-600" y="${YB}" width="2400" height="2400"/></clipPath><g clip-path="url(#krgapclip)">${s}</g>`;
};
const gapDoor = (t, chainIn, cm) => noSetChain(() => K.yourDoor(cm, t, { view: "gap", chainIn, threat: 0.5 }), gapChain).svg;
shot("42", () => LN("L37").end + 0.3, (u, x) => gapDoor(x.t, lerp(0, 0.45, ease(clamp((u - 0.3) / 1.41), "in")), K.CAM.doorGap), cap(380));
shot("42b", () => WD("L38", "grab") - 0.2, (u, x) => gapDoor(x.t, lerp(0.45, 0.7, clamp(u / x.dur)), camF(540, 1350, 1.5)), cap(380));
shot("42c", () => WD("L38", "and") - 0.12, (u, x) => push(lerp(1, 1.04, clamp(u / x.dur)), 540, 960, () => gapDoor(x.t, u < 1.9 ? lerp(0.7, 0.9, ease(clamp(u / 1.9), "out")) : 0.9, camF(540, 1600, 1.9))), cap(380));
// ---- 42d (silent) cut to black: no film, no vignette
shot("42d", () => LN("L38").end + 0.35, () => `<rect width="${W}" height="${H}" fill="#000000"/>`, { nocap: true, film: false, capY: 380 });
// @@TAIL

// ---------------------------------------------------------------- timeline
// shot starts typed in the spec's block headers (1x s); the board stops if an anchor expression lands > 0.05 s off
export const SPEC_STARTS = { "1": 0, "2": 2.33, "3": 4.23, "4": 6.27, "5": 8.00, "5b": 9.07, "6": 10.97, "6b": 12.36, "7": 14.35, "7b": 16.77, "7c": 17.79, "8": 19.58, "8b": 21.83, "9": 23.58, "10": 24.84, "10b": 26.81, "11": 28.92, "12": 30.67, "12b": 32.40,
  "13": 33.78, "13b": 34.92, "14": 36.35, "15": 38.47, "16": 40.47, "17": 42.57, "17b": 43.78, "18": 45.36, "18b": 46.63, "19": 47.70, "19b": 49.11, "20": 50.65, "21": 52.47, "21b": 54.43, "22": 56.00, "23": 58.30, "23b": 60.86, "24": 62.08, "24b": 64.07,
  "25": 65.14, "26": 67.34, "26b": 69.02, "27": 70.48, "28": 71.93, "29": 73.33, "30": 75.33, "31": 77.63, "32": 79.45, "32b": 80.76, "33": 82.78, "34": 84.36, "34b": 86.97, "35": 87.96, "35b": 89.43, "36": 90.63, "37": 92.70, "37b": 94.16,
  "38": 95.36, "38b": 97.00, "39": 98.70, "39b": 100.18, "40": 101.72, "41": 104.59, "42": 107.14, "42b": 108.85, "42c": 109.68, "42d": 112.14 };
export const START_GUARD = [];
for (const s of SHOTS) { s.at = Math.max(0, s.off()); const sp = SPEC_STARTS[s.id]; if (sp == null || Math.abs(s.at - sp) > 0.05) START_GUARD.push(`${s.id} ${s.at.toFixed(2)} vs ${sp}`); }
SHOTS.forEach((s, i) => { s.end = i + 1 < SHOTS.length ? SHOTS[i + 1].at : DUR; });
for (const s of SHOTS) if (s.end - s.at < 0.2) throw new Error("shot too short " + s.id + " " + s.at.toFixed(2) + "-" + s.end.toFixed(2));
for (let i = 1; i < SHOTS.length; i++) if (SHOTS[i].at < SHOTS[i - 1].at) throw new Error("shots out of order " + SHOTS[i].id);
if (process.env.KR_GUARD !== "0" && START_GUARD.length && SHOTS.length === Object.keys(SPEC_STARTS).length) throw new Error("shot starts off by > 0.05 s: " + START_GUARD.join("; "));

export const TIMELINE = SHOTS;
// a line's caption tail (+0.3 s) never runs into the next shot (rule CUT)
const holdEnd = (i) => Math.min(i + 1 < ORDER.length ? LINE[ORDER[i + 1]].at - 0.13 : 1e9, LINE[ORDER[i]].end + 0.3, ...SHOTS.filter((q) => q.at >= LINE[ORDER[i]].end).map((q) => q.at));
const lineAtTime = (t) => { let k = null; ORDER.forEach((id, i) => { const ln = LINE[id]; if (t >= ln.at - 0.04 && t < holdEnd(i)) k = ln; }); return k; };

// ---------------------------------------------------------------- captions (capY fixed per framing by the spec)
const OPT = { key: KEY, keyColor: "#ffc04a", maxFs: 74, width: 940, wrapAt: 19, reveal: true };
function capBox(ph, y) {
  const ws = ph.ws.map((q) => q[0]), len = (a) => a.join(" ").length;
  let k = ws.length;
  if (len(ws) > OPT.wrapAt && ws.length > 1) { let best = 1e9; for (let i = 1; i < ws.length; i++) { const d = Math.abs(len(ws.slice(0, i)) - len(ws.slice(i))); if (d < best) { best = d; k = i; } } }
  const rows = k < ws.length ? [ws.slice(0, k), ws.slice(k)] : [ws], mx = Math.max(...rows.map(len)), fs = Math.min(OPT.maxFs, Math.round(OPT.width / Math.max(1, mx * 0.6)));
  const w = mx * fs * 0.6 + 24, h = rows.length * fs * 1.08 + 12;
  return { x0: 540 - w / 2, x1: 540 + w / 2, y0: y - h / 2, y1: y + h / 2 };
}
function shotAt(time) { let s = SHOTS[0]; for (const q of SHOTS) if (time >= q.at) s = q; return s; }
const capY = (time) => shotAt(time).capY ?? 380;
function captions(t) {
  const s = shotAt(t); if (s.nocap) return "";
  const ln = lineAtTime(t); if (!ln) return "";
  const u = t - ln.at; let pi = -1; for (let i = 0; i < ln.phrases.length; i++) if (u >= ln.phrases[i].at - 0.04) pi = i;
  if (pi < 0) return "";
  return captionSvg(ln.phrases, u, { ...OPT, y: capY(t) });
}
export const SUBS = { on: true };
function bodyAt(time) {
  reset();
  const s = shotAt(time), t = Math.min(time, DUR - 1e-6), u = t - s.at, ln = lineAtTime(t) || LINE[ORDER.filter((id) => LINE[id].at <= t).pop() ?? "L01"];
  return { body: frame(s.fn(u, { ln, lu: t - ln.at, t, s, dur: s.end - s.at }), s.film !== false), shot: s.id };
}
export function parts(time) {
  FACES = [];
  const b = bodyAt(time), fcs = FACES.slice();
  return { pic: b.body, cap: captions(time), shot: b.shot, faces: fcs };
}
export const LINES = ORDER.map((id) => ({ id, t0: LINE[id].at, t1: LINE[id].end }));
export function probe(time) {
  const p = parts(time), ln = lineAtTime(time), s = shotAt(time);
  let caption = null, captionLine = null;
  if (SUBS.on && ln && p.cap && !s.nocap) {
    const u = time - ln.at; let pi = -1; for (let i = 0; i < ln.phrases.length; i++) if (u >= ln.phrases[i].at - 0.04) pi = i;
    if (pi >= 0) { const b = capBox(ln.phrases[pi], capY(time)); caption = { x0: b.x0, y0: b.y0, x1: b.x1, y1: b.y1 }; captionLine = ln.id; }
  }
  return { shot: p.shot, faces: p.faces.map((q, i) => ({ id: "f" + i, x: q.x, y: q.y, r: q.r })), props: [], caption, captionLine };
}
export function draw(time) { const p = parts(time); return p.pic + (SUBS.on ? p.cap : "") + "</svg>"; }
