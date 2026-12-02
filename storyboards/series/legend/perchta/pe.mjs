// Legend: Frau Perchta, code-drawn board / ROUGH DRAFT 1. Spec: SHOT-SPEC.md. Contract for shot builders: /tmp/claude-0/perchta/BOARD-CONTRACT.md
// FIXED line timeline (not voice-led). Shots live in shots-a.mjs (1-6) shots-b.mjs (7-11) shots-c.mjs (12-17) shots-d.mjs (18-22);
// each is  export function shotN(x) -> svg string | { svg, faces }.  Render: pe-render.mjs, stills: pe-still.mjs, strips: pe-strip.mjs, mix: pe-mix.mjs.
import { readFileSync, existsSync } from "node:fs";
import { L, S, P, PH, W, H, FPS, clamp } from "./pe-kit.mjs";
import { align, phrases, captionSvg } from "../../../../tools/svg2d/lib/captions.mjs";
import * as A from "./shots-a.mjs";
import * as B from "./shots-b.mjs";
import * as C from "./shots-c.mjs";
import * as D from "./shots-d.mjs";
export { W, H, FPS };
const DIR = "storyboards/series/legend/perchta", VO = "out/legend-perchta/vo";
const SPEC = JSON.parse(readFileSync(`${DIR}/lines.json`, "utf8"));
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;
export const DUR = 92.16;
// ---------------------------------------------------------------- the line timeline (SHOT-SPEC.md, fixed starts)
const START = { L01: 0.0, L02: 7.0, L03: 11.3, L05: 15.6, L06: 20.8, L07: 25.6, L08: 35.06, L09: 40.06, L10: 43.26, L11: 47.36, L12: 51.56, L13: 54.76, L14: 56.36, L15: 62.16, L16: 64.56, L17: 70.56, L18: 78.96, L19: 81.36, L20: 84.56 };
const CAPS = {
  L01: "If you wake up to|step... slap... step... slap...|don't move.|Frau Perchta is already|in your house.", L02: "She only wants to know|one thing.|What did you eat tonight?", L03: "Leni knew.|Her little brother had|eaten something else.",
  L05: "Porridge and fish tonight.|Nothing else.|Or she cuts it out of you.", L06: "Then she filled one more bowl|and set it outside|on the windowsill.|For her.", L07: "Every night, the bowl|came back licked clean.|But tonight was her last night.|The night she checks|every belly.",
  L08: "But Sepp hated fish.|And the smoked sausage|hung right over the stove.", L09: "Just one bite.", L10: "That night, Perchta|was already at the door.", L11: "She sniffed at Leni's bed...|and walked past.", L12: "She stopped at Sepp.", L13: "Sausage.",
  L14: "She cuts it out of you.|She fills you up with straw.|And she sews you shut|with a chain.", L15: "But the bowl was still|on the windowsill.", L16: "Here! It's yours!|Please... he's only little!", L17: "Perchta looked at the bowl.|Then at Sepp.|Then she ate.",
  L18: "In the morning,|Sepp was fine.", L19: "I'm not hungry.", L20: "Her nights start again|at Christmas.|So whatever you ate tonight...|I hope it was porridge.",
};
const KEY = /perchta|sausage|knife|straw|chain|bowl|cuts|step|slap|move|belly|bite|don't|she|here|please/i;
export const LINE = {};
for (const [id, who, text] of SPEC.lines) {
  const ln = { id, who, text, at: START[id] }; if (ln.at === undefined) continue;
  const wf = `${VO}/${id}.words.json`;
  if (existsSync(wf)) { ln.words = align(text.split(/\s+/), JSON.parse(readFileSync(wf, "utf8"))); } else { const ws = text.split(/\s+/); ln.words = ws.map((w, i) => [w, i * 0.34, i * 0.34 + 0.3]); }
  ln.len = ln.words[ln.words.length - 1][2]; ln.end = ln.at + ln.len;
  ln.phrases = phrases(ln.words, text, CAPS[id] ?? text);
  for (let i = 1; i < ln.phrases.length; i++) { const pv = ln.phrases[i - 1], lw = pv.ws[pv.ws.length - 1]; ln.phrases[i].at = Math.max(ln.phrases[i].at, Math.min(ln.phrases[i].at + 0.55, lw[1] + 0.35)); }
  LINE[id] = ln;
}
export const ORDER = Object.keys(LINE).sort();
const nw = (w) => w.toLowerCase().replace(/[^a-z0-9']/g, "");
const wordAt = (ln, w, k = 0) => { let xs = ln.words.filter((q) => nw(q[0]) === w); if (xs.length <= k) xs = ln.words.filter((q) => nw(q[0]).startsWith(w)); const x = xs[k]; if (!x) throw new Error("no word " + w + " in " + ln.id); return x; };
export const WDt = (id, w, k = 0) => LINE[id].at + wordAt(LINE[id], w, k)[1];   // absolute start of a word
export const WEt = (id, w, k = 0) => LINE[id].at + wordAt(LINE[id], w, k)[2];   // absolute end
// ---------------------------------------------------------------- the shot table: id, start, end, module function
const T = (id, at, end, fn) => ({ id, at, end, fn });
export const TIMELINE = [
  T("1", 0.00, 2.30, A.shot1), T("2", 2.30, 4.50, A.shot2), T("3", 4.50, 7.00, A.shot3), T("4", 7.00, 9.30, A.shot4), T("5", 9.30, 11.30, A.shot5), T("6", 11.30, 14.40, A.shot6),
  T("7", 14.40, 20.20, B.shot7), T("8", 20.20, 25.40, B.shot8), T("9", 25.40, 34.86, B.shot9), T("10", 34.86, 39.86, B.shot10), T("11", 39.86, 43.06, B.shot11),
  T("12", 43.06, 47.26, C.shot12), T("13", 47.26, 51.46, C.shot13), T("14", 51.46, 54.56, C.shot14), T("15", 54.56, 56.26, C.shot15), T("16", 56.26, 62.06, C.shot16), T("17", 62.06, 64.46, C.shot17),
  T("18", 64.46, 70.36, D.shot18), T("19", 70.36, 78.76, D.shot19), T("20", 78.76, 81.16, D.shot20), T("21", 81.16, 84.36, D.shot21), T("22", 84.36, DUR, D.shot22),
];
export const shotAt = (t) => { let s = TIMELINE[0]; for (const q of TIMELINE) if (t >= q.at - 1e-9) s = q; return s; };
// a caption ends at the next cut unless the line itself is still being said over the cut (L01 runs over shots 1-3)
const cutAfter = (te) => { const c = TIMELINE.find((q) => q.at >= te - 1e-6 && q.at <= te + 0.3); return c ? c.at : 1e9; };
const holdEnd = (i) => Math.min(i + 1 < ORDER.length ? LINE[ORDER[i + 1]].at - 0.13 : 1e9, LINE[ORDER[i]].end + 0.3, cutAfter(LINE[ORDER[i]].end));
const lineAtTime = (t) => { let k = null; ORDER.forEach((id, i) => { const ln = LINE[id]; if (t >= ln.at - 0.04 && t < holdEnd(i)) k = ln; }); return k; };
// ---------------------------------------------------------------- one frame
export const SUBS = { on: true };
function body(time) {
  const t = Math.min(Math.max(time, 0), DUR - 1e-6), s = shotAt(t), ln = lineAtTime(t) || null;
  S.resetIds(); P.resetIds(); PH.resetIds();
  const x = { id: s.id, t, u: t - s.at, at: s.at, end: s.end, dur: s.end - s.at, k: (t - s.at) / (s.end - s.at), ln, lu: ln ? t - ln.at : 0, LINE, WD: WDt, WE: WEt, DUR, W, H, FPS };
  const r = s.fn(x), o = typeof r === "string" ? { svg: r, faces: [] } : r;
  return { pic: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${S.defs()}${o.svg}`, faces: o.faces ?? [], shot: s.id };
}
// captions: upper third (y 380-560), first slot clear of every face
const CAPY = [470, 400, 540, 380, 560];
const OPT = { key: KEY, keyColor: "#ffc04a", maxFs: 74, width: 940, wrapAt: 19, reveal: true };
function capBox(ph, y, o = {}) {
  const ws = ph.ws.map((q) => q[0]), len = (a) => a.join(" ").length; let k = ws.length, wrapAt = o.wrapAt ?? OPT.wrapAt, x = o.x ?? 540, width = o.width ?? OPT.width;
  if (len(ws) > wrapAt && ws.length > 1) { let best = 1e9; for (let i = 1; i < ws.length; i++) { const d = Math.abs(len(ws.slice(0, i)) - len(ws.slice(i))); if (d < best) { best = d; k = i; } } }
  const rows = k < ws.length ? [ws.slice(0, k), ws.slice(k)] : [ws], mx = Math.max(...rows.map(len)), fs = Math.min(OPT.maxFs, Math.round(width / Math.max(1, mx * 0.6)));
  const w = mx * fs * 0.6 + 24, h = rows.length * fs * 1.08 + 12; return { x0: x - w / 2, x1: x + w / 2, y0: y - h / 2, y1: y + h / 2 };
}
const hit = (b, f) => { const dx = Math.max(b.x0 - f.x, 0, f.x - b.x1), dy = Math.max(b.y0 - f.y, 0, f.y - b.y1); return dx * dx + dy * dy < (f.r * 0.62 + 10) ** 2; };
// per-time caption slot override (director): lower area (y 1560-1700, above the app buttons) if no face is there, else y 260
const CAP_LOW = [[22.2, 22.5], [54.5, 56.3], [64.9, 67.1]];
// Sol round 1 fixed anchors [t0, t1, y] (win over the face search): FIX 23 shot 9 clear band under the sill, above the tracks; FIX 26 one height for all of shot 16;
// FIX 24 shot 13 "and walked past" in the open wall left of her head; FIX 25 shot 20 up in the window area above both children; shot 19 on the rug below the figures, shot 21 below the bowl (director, off the faces)
const CAP_Y = [[70.36, 78.76, 1420], [81.16, 84.36, 1700], [25.4, 31.4, 1000], [56.26, 62.06, 260], [78.76, 81.16, 170], [49.01, 51.46, 650, { x: 180, width: 312, wrapAt: 9 }], [22.23, 23.02, 1630]];   // Sol R2 NEW 11: "and set it outside" keeps ONE height (the low band) from its first word to the next phrase
const capOpt = (time) => { const f = CAP_Y.find(([a, b]) => time >= a - 0.05 && time < b); return f && f[3] ? f[3] : {}; };
function capPick(ph, faces, time = -1) { const fx = CAP_Y.find(([a, b]) => time >= a - 0.05 && time < b); if (fx) return fx[2]; const low = CAP_LOW.some(([a, b]) => time >= a - 0.05 && time <= b + 0.05); let best = CAPY[0], bs = 1e9; for (const y of low ? [1630, 260] : CAPY) { const b = capBox(ph, y), bad = faces.filter((f) => hit(b, f)).length; if (!bad) return y; if (bad < bs) { bs = bad; best = y; } } return best; }
function phraseAt(ln, t) { const u = t - ln.at; let pi = -1; for (let i = 0; i < ln.phrases.length; i++) if (u >= ln.phrases[i].at - 0.04) pi = i; return pi; }
export function parts(time) {
  const b = body(time), ln = lineAtTime(time); let cap = "", box = null;
  if (ln) { const pi = phraseAt(ln, time); if (pi >= 0) { const ph = ln.phrases[pi], y = capPick(ph, b.faces, time); const co = capOpt(time); cap = captionSvg(ln.phrases, time - ln.at, { ...OPT, ...co, y }); box = { ...capBox(ph, y, co), line: ln.id }; } }
  return { pic: b.pic, cap, shot: b.shot, faces: b.faces, box };
}
export const LINES = ORDER.map((id) => ({ id, t0: LINE[id].at, t1: LINE[id].end }));
export function probe(time) { const p = parts(time); return { shot: p.shot, faces: p.faces.map((f, i) => ({ id: "f" + i, x: f.x, y: f.y, r: f.r })), props: [], caption: SUBS.on && p.box ? { x0: p.box.x0, y0: p.box.y0, x1: p.box.x1, y1: p.box.y1 } : null, captionLine: p.box?.line ?? null }; }
export function draw(time) { const p = parts(time); return p.pic + (SUBS.on ? p.cap : "") + "</svg>"; }
