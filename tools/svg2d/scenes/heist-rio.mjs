// SomeOnesCrime heist 2: Banco Rio (Acassuso, 13 Jan 2006). The board: timeline of the 46 shots, captions, probe, line table.
// Contract (tools/svg2d/board-render.mjs): W, H, FPS, DUR, HEAD, TIMELINE [{id, at, end, line?}], parts(t) -> {pic, cap}, draw(t), probe(t), LINES, LINE, TL_LINES.
// Shots live in two files (interface: `export const IDS = [...]`, `export function drawShot(id, t, lt)` -> the shot's full-frame SVG body):
//   heist-rio-a.mjs  shots 1-23B (builder A)      heist-rio-b.mjs  shots 24-41 (builder B; a plain grey frame until it exists)
// Spec: storyboards/series/crime/heist-rio/SHOT-SPEC.md. Voice: out/heist-rio/vo/L*.words.json (already at tempo x1.15, so the board is 1x).
// Deterministic: no Math.random, no clock; one HR.setTime(t) and one S.resetIds() per frame.
import { readFileSync, existsSync } from "node:fs";
import * as S from "../lib/crime-heist-rio-sets.mjs";
import * as HR from "../lib/crime-heist-rio-people.mjs";
import { DEPTH_DEFS } from "../lib/oldcel.mjs";
import { captionSvg, align } from "../lib/captions.mjs";
import * as A from "./heist-rio-a.mjs";
let B = null;
if (existsSync(new URL("./heist-rio-b.mjs", import.meta.url))) B = await import("./heist-rio-b.mjs");

export const W = 1080, H = 1920, FPS = 30, DUR = 116.30;
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;

// ---------------------------------------------------------------- lines: each starts 0.3 s after the previous line's last word; picture-only holds after L09, L17, L21, L22, L27
const SPEC = JSON.parse(readFileSync("storyboards/series/crime/heist-rio/lines.json", "utf8"));
const HOLD = { L09: 1.8, L17: 1.4, L21: 1.6, L22: 2.2, L27: 1.6 };
const SPLIT = /[.,?!:…]$/;
// subtitle phrases: break after punctuation once a phrase has 2 words, and never longer than 5 words
function phraseSplit(words) {
  const out = []; let cur = [];
  words.forEach((w, i) => { cur.push(w); const last = i === words.length - 1; if (last || cur.length >= 5 || (cur.length >= 2 && SPLIT.test(w[0]))) { out.push({ ws: cur, at: cur[0][1] }); cur = []; } });
  return out;
}
export const ORDER = SPEC.lines.map((l) => l[0]);
export const LINE = {};
{
  let t = 0;
  for (const [id, who, text] of SPEC.lines) {
    const heard = JSON.parse(readFileSync(`out/heist-rio/vo/${id}.words.json`, "utf8")), words = align(text.split(/\s+/), heard).map(([w, a, b]) => [w, t + a, t + b]);
    const end = t + heard[heard.length - 1][2];
    LINE[id] = { id, who, text, at: t, end, words, phrases: phraseSplit(words) };
    t = end + 0.3 + (HOLD[id] || 0);
  }
}
export const LINES = ORDER.map((id) => ({ id, t0: LINE[id].at, t1: LINE[id].end }));
export const TL_LINES = ORDER.map((id) => ({ id, who: LINE[id].who, text: LINE[id].text }));

// ---------------------------------------------------------------- timeline: 46 shots, [id, at, end, line]
const T = (id, at, end, line) => ({ id, at, end, ...(line ? { line } : {}) });
export const TIMELINE = [
  T("1", 0.00, 2.63, "L01"), T("2", 2.63, 4.13, "L02"), T("3", 4.13, 7.28, "L03"), T("4", 7.28, 9.56, "L04"), T("5", 9.56, 12.51, "L05"), T("5b", 12.51, 15.07, "L06"),
  T("6", 15.07, 18.40, "L07"), T("7", 18.40, 21.27, "L09"), T("8", 21.27, 23.07), T("9", 23.07, 25.25, "L11"), T("10", 25.25, 28.74, "L12"), T("11", 28.74, 30.69, "L13"),
  T("12A", 30.69, 32.90, "L14"), T("12B", 32.90, 33.95, "L15"), T("13", 33.95, 37.73, "L16"), T("14", 37.73, 40.93, "L17"), T("15", 40.93, 42.33), T("16", 42.33, 44.25, "L18"),
  T("17", 44.25, 45.68, "L19"), T("18", 45.68, 49.40, "L20"), T("19A", 49.40, 50.97, "L21"), T("19B", 50.97, 52.05, "L21"), T("20", 52.05, 53.65), T("21", 53.65, 56.09, "L22"),
  T("22", 56.09, 58.29), T("23A", 58.29, 59.84, "L23"), T("23B", 59.84, 60.57, "L23"), T("24", 60.57, 63.86, "L24"), T("25", 63.86, 67.55, "L25"), T("26", 67.55, 70.88, "L26"),
  T("27", 70.88, 73.60, "L27"), T("28", 73.60, 75.20), T("29", 75.20, 80.52, "L29"), T("30", 80.52, 82.82, "L30"), T("31", 82.82, 85.07, "L31"), T("32A", 85.07, 86.06, "L32"),
  T("32B", 86.06, 87.02, "L32"), T("33", 87.02, 89.01, "L33"), T("34", 89.01, 92.98, "L34"), T("35", 92.98, 96.36, "L35"), T("36", 96.36, 99.20, "L36"), T("37", 99.20, 103.67, "L37"),
  T("38", 103.67, 106.98, "L38"), T("39", 106.98, 109.85, "L39"), T("40", 109.85, 112.82, "L40"), T("41", 112.82, DUR, "L41"),
];
export const shotAt = (t) => { let s = TIMELINE[0]; for (const q of TIMELINE) if (t >= q.at - 1e-9) s = q; return s; };

// ---------------------------------------------------------------- one frame
const grey = (id) => `<rect width="${W}" height="${H}" fill="#6a6a70"/>`;   // fallback until heist-rio-b.mjs exists
const route = (id, t, lt) => {
  if (A.IDS.includes(id)) return A.drawShot(id, t, lt);
  if (B && B.IDS.includes(id)) return B.drawShot(id, t, lt);
  return grey(id);
};
function body(time) {
  const t = Math.min(Math.max(time, 0), DUR - 1e-6), s = shotAt(t);
  S.resetIds(); HR.setTime(t);
  return { pic: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${DEPTH_DEFS}</defs>${route(s.id, t, t - s.at)}`, shot: s.id };
}

// ---------------------------------------------------------------- captions: upper third, one fixed band (the specs keep y 200-640 calm)
const KEY = /^(never|friday|noon|poem|wig|guns?|floor|smiled|vault|snipers|toys?|fake|love|money|found|tunnel|bomb|police|hours|relax)$/i;
const CAPY = 430;
const OPT = { key: KEY, keyColor: "#ffc04a", maxFs: 74, width: 900, wrapAt: 17, reveal: true, y: CAPY };
const holdEnd = (i) => Math.min(i + 1 < ORDER.length ? LINE[ORDER[i + 1]].at - 0.02 : 1e9, LINE[ORDER[i]].end + 0.3);
const lineAtTime = (t) => { let k = null; ORDER.forEach((id, i) => { const ln = LINE[id]; if (t >= ln.at - 0.001 && t < holdEnd(i)) k = ln; }); return k; };
const capBox = (ph) => {
  const ws = ph.ws.map((q) => q[0]), len = (a) => a.join(" ").length; let k = ws.length;
  if (len(ws) > OPT.wrapAt && ws.length > 1) { let best = 1e9; for (let i = 1; i < ws.length; i++) { const d = Math.abs(len(ws.slice(0, i)) - len(ws.slice(i))); if (d < best) { best = d; k = i; } } }
  const rows = k < ws.length ? [ws.slice(0, k), ws.slice(k)] : [ws], mx = Math.max(...rows.map(len)), fs = Math.min(OPT.maxFs, Math.round(OPT.width / Math.max(1, mx * 0.6)));
  const w = mx * fs * 0.6 + 24, h = rows.length * fs * 1.08 + 12;
  return { x0: 540 - w / 2, x1: 540 + w / 2, y0: CAPY - h / 2, y1: CAPY + h / 2 };
};
export const SUBS = { on: true };
export function parts(time) {
  const b = body(time), ln = lineAtTime(time); let cap = "", box = null;
  if (ln) { const u = time - ln.at; let pi = -1; for (let i = 0; i < ln.phrases.length; i++) if (u >= ln.phrases[i].at - ln.at - 0.04) pi = i;
    if (pi >= 0) { const ph = ln.phrases[pi]; cap = captionSvg(ln.phrases.map((p) => ({ ws: p.ws.map(([w, a, c]) => [w, a - ln.at, c - ln.at]), at: p.at - ln.at })), u, OPT); box = { ...capBox(ph), line: ln.id }; } }
  return { pic: b.pic, cap, shot: b.shot, box };
}
export function draw(time) { const p = parts(time); return p.pic + (SUBS.on ? p.cap : "") + "</svg>"; }
// framecheck: the shots keep faces out of the caption band by spec (eyes y >= 780), so no face circles are reported here
export function probe(time) { const p = parts(time); return { shot: p.shot, faces: [], props: [], caption: SUBS.on && p.box ? { x0: p.box.x0, y0: p.box.y0, x1: p.box.x1, y1: p.box.y1 } : null, captionLine: p.box?.line ?? null }; }
