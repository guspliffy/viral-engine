// The Kelpie (folklore base), svg2d board. 1080x1920, 30 fps. Story: /mnt/project-files/videos/folklore-legend/kelpie-base/STORY.md (shot ids = its "#" column).
//   render (use --live: the sets read their layers + the cast reads traces by import.meta.url, which --snap copies do not carry):
//     node tools/svg2d/board-render.mjs storyboards/series/legend/kelpie-base/board.mjs out/kelpie-base.mp4 --live [--from s --to s]
//   still:  node tools/svg2d/render.mjs storyboards/series/legend/kelpie-base/board.mjs out/k.mp4 --stills 0.5,3 --dir out/k
//   P1 contact sheet: node storyboards/series/legend/kelpie-base/sheet.mjs <from s> <to s> <out.png>   (made by P1; one 1200 px image)
//
// ================================ SLICE CONTRACT (P1 defines it; P2 = slices/p2.mjs and P3 = slices/p3.mjs copy it) ================================
// A slice file exports ONE function:   export function build(K) { return [ shot, shot, ... ]; }     (plain objects, in time order, one per FRAMING)
//   shot = { id: "4b",                      the STORY.md shot number (+ letter for a split framing)
//            at: K.at("L04", "end", 0.3, 9.7),   WHEN it starts (1x seconds): K.at(lineId, "start"|"end", offsetSeconds, fallbackSeconds).
//                                           With audio/timing.json: the line's start (or end) + offset. Without it: the fallback (= STORY.md "t").
//                                           A shot with no line (silent beat) anchors on the line before/after it, or is a plain number.
//            fn: (u, x) => svgString,       the WHOLE PAGE as svg ELEMENTS (no outer <svg>), 1080 x 1920 px, a pure function of u (s since the shot
//                                           started) and x = { t: absolute s, u, dur, s: the shot, K }. Compose a set + actors + light yourself
//                                           (set.back + set.mid + <g transform=camXform(cam)>actors</g> + set.front + set.light). Water, grass, lantern
//                                           live inside the sets: pass t = x.t (or u + at) so they keep moving.
//            cap: true | false | { y, x, width }   captions of the line spoken in this framing (default true; false in silent beats / macros)
//          }
//   The board sets end = the next shot's at (the last shot of P3 ends at DUR). A slice may use fewer or more shots than the story; P1 = shots 1-11
//   (0 - 31.9 s), P2 = from shot 12 (31.9 s) to the shot boundary nearest 65 s (shot 25 ends 64.6), P3 = the rest to the end (hard cut mid kneel).
//   The first shot of a slice starts where the previous slice's last shot ends (the board prints a gap warning, > 0.05 s, in checkTimeline()).
//   K = { at, line(id) -> {start,end,text}, LINES, E (smoothstep), lin, clamp, lerp, tr(pairs, v), face(x,y,r), HASH(i), sets, cast, ... } (see KIT below).
//   Hard rules: deterministic (no Math.random / clock); the shot's own fn must give a moving picture (water / grass / mane move: pass t to the set);
//   cast poses only the ones that pass the limb gate (POSES.md). Contacts are drawn by the slice from the set anchors, never by eye.
//   Timing file: audio/timing.json (copy it to this folder as timing.json when it exists). Read as: { "L01": { "start": s, "end": s }, ... } or
//   { "lines": [ { id, start, end } ] } or { "L01": [start, end] }; start/end = ABSOLUTE seconds in the video (1x). Missing file or a missing id = the fallback.
//   Gaps: the story has silent beats (shot 9, 4b ...); anchor them on a neighbour line: K.at("L04","end",0.3,9.7) = 0.3 s after L04 ends.
// ================================================================================================================================================
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { captionSvg } from "../../../../tools/svg2d/lib/captions.mjs";
import { build as buildP1 } from "./slices/p1.mjs";
import { build as buildP2 } from "./slices/p2.mjs";
import { build as buildP3 } from "./slices/p3.mjs";

export const W = 1080, H = 1920, FPS = 30, DUR = 97.8;
const HERE = fileURLToPath(new URL("./", import.meta.url)), ROOT = fileURLToPath(new URL("../../../../", import.meta.url));
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, w) => a + (b - a) * w;
const E = (v) => { const x = clamp(v); return x * x * (3 - 2 * x); };
const tr = (pairs, v) => { if (v <= pairs[0][0]) return pairs[0][1]; for (let i = 1; i < pairs.length; i++) if (v <= pairs[i][0]) { const [a, x] = pairs[i - 1], [b, y] = pairs[i]; return x + (y - x) * (v - a) / (b - a); } return pairs[pairs.length - 1][1]; };
const HASH = (i) => { let h = (i * 2654435761) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; h ^= h >>> 13; return (h >>> 0) / 4294967296; };

// ---------------------------------------------------------------- the pictures: the sets' layers are file:// WebP; board-render's page (setContent) may not read file://,
// so every layer is embedded once in HEAD (blob URLs, decoded at load) and each frame's file:// href is swapped inside innerHTML. Frame strings stay small.
const SETDIR = ROOT + "assets/folklore-sets/";
const BLOBS = {};
for (const d of existsSync(SETDIR) ? readdirSync(SETDIR) : []) for (const f of readdirSync(SETDIR + d)) if (/\.(webp|png)$/.test(f)) BLOBS["file://" + SETDIR + d + "/" + f] = readFileSync(SETDIR + d + "/" + f).toString("base64");
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync(ROOT + "assets/fonts/Inter-Black.otf").toString("base64")}); }</style>
<script>(() => { const M = ${JSON.stringify(BLOBS)}, B = {};
for (const k in M) { const bin = atob(M[k]), a = new Uint8Array(bin.length); for (let i = 0; i < a.length; i++) a[i] = bin.charCodeAt(i);
  B[k] = URL.createObjectURL(new Blob([a], { type: k.endsWith(".png") ? "image/png" : "image/webp" })); const im = new Image(); im.src = B[k]; im.decode().catch(() => {}); }
const d = Object.getOwnPropertyDescriptor(Element.prototype, "innerHTML");
Object.defineProperty(Element.prototype, "innerHTML", { ...d, set(v) { d.set.call(this, typeof v === "string" ? v.replace(/file:\\/\\/[^"' )]+/g, (m) => B[m] || m) : v); } }); })();</script>`;

// ---------------------------------------------------------------- lines + timing
const SPEC = JSON.parse(readFileSync(HERE + "lines.json", "utf8"));
const TJ = [HERE + "timing.json", "/mnt/project-files/videos/folklore-legend/kelpie-base/audio/timing.json"].find((p) => { try { return existsSync(p); } catch { return false; } });
const TIM = {};
if (TJ) {
  const raw = JSON.parse(readFileSync(TJ, "utf8")), arr = Array.isArray(raw) ? raw : raw.lines ?? raw;
  const put = (id, o) => { const s = o.start ?? o.at ?? o[0], e = o.end ?? o[1]; if (Number.isFinite(s) && Number.isFinite(e)) TIM[id] = { start: s, end: e, words: o.words }; };
  if (Array.isArray(arr)) for (const o of arr) put(o.id, o); else for (const id of Object.keys(arr)) if (/^L\d+/.test(id)) put(id, arr[id]);
}
export const HAS_TIMING = Object.keys(TIM).length > 0;
// fallback line times: STORY.md start of the shot that speaks it, end = start + words * 0.369 + 0.2 (the story's own rate)
const FB = { L01: 0, L02: 3.2, L03: 5.4, L04: 6.8, L05: 10.7, L06: 14.0, L07: 16.5, L08: 17.9, L09: 26.6, L10: 29.1, L11: 31.9, L12: 34.8, L13: 36.0, L14: 36.9, L15: 37.9, L16: 39.3, L17: 42.6, L18: 44.3, L19: 46.1, L20: 51.2, L21: 54.9, L23: 57.4, L24: 59.4, L25: 62.8, L26: 66.4, L27: 67.8, L28: 72.1, L30: 77.7, L31: 81.3, L32: 87.4, L34: 91.0, L35: 93.5 };
const LINE = {};
for (const [id, who, text] of SPEC.lines) {
  const n = text.split(/\s+/).length, fb = FB[id] ?? 0, f = { start: fb, end: fb + n * 0.369 + 0.2 }, t = TIM[id] ?? f;
  LINE[id] = { id, who, text, start: t.start, end: t.end, words: t.words, fallback: !TIM[id] };
}
const at = (id, anchor = "start", off = 0, fb = 0) => { const L = LINE[id]; return (L && !L.fallback ? L[anchor] + off : fb); };
export const LINES = Object.values(LINE);

// phrases of a line: sentences, long ones halved; times spread by character count over [start, end] (or timing.json words: [[w, a, b], ...] absolute)
function phrasesOf(L) {
  const sent = L.text.split(/(?<=[.!?…])\s+/), chunks = [];
  for (const s of sent) { const w = s.split(/\s+/); if (w.length > 6) { const k = Math.ceil(w.length / 2); chunks.push(w.slice(0, k), w.slice(k)); } else chunks.push(w); }
  const all = chunks.flat(), tot = all.reduce((a, w) => a + w.length + 2, 0), span = Math.max(0.2, L.end - L.start - 0.1);
  let acc = 0, k = 0;
  const wt = all.map((w, i) => { const a = L.words?.[i]?.[1] ?? L.start + span * acc / tot; acc += w.length + 2; return [w, a - L.start, (L.words?.[i]?.[2] ?? L.start + span * acc / tot) - L.start]; });
  return chunks.map((c) => { const ws = wt.slice(k, k + c.length); k += c.length; return { ws, at: ws[0][1] }; });
}
for (const L of LINES) L.phrases = phrasesOf(L);

// ---------------------------------------------------------------- the kit handed to the slices
let T = 0, FACES = [];
const face = (x, y, r) => FACES.push({ x, y, r });
export const KIT = { at, line: (id) => LINE[id], LINES, E, lin: clamp, clamp, lerp, tr, face, HASH, W, H, get T() { return T; }, HAS_TIMING };

const SHOTS = [...buildP1(KIT), ...buildP2(KIT), ...buildP3(KIT)].map((s) => ({ ...s }));
SHOTS.forEach((s, i) => { s.end = i + 1 < SHOTS.length ? SHOTS[i + 1].at : DUR; });
export const TIMELINE = SHOTS;
export function checkTimeline() { const out = []; SHOTS.forEach((s, i) => { if (s.end <= s.at) out.push(`shot ${s.id} has no length (${s.at} -> ${s.end})`); if (i && s.at < SHOTS[i - 1].at) out.push(`shot ${s.id} starts before ${SHOTS[i - 1].id}`); }); return out; }
const shotAt = (time) => { let s = SHOTS[0]; for (const q of SHOTS) if (time >= q.at - 1e-9) s = q; return s; };

// ---------------------------------------------------------------- captions (one subtitled version). The line heard at t: [start - 0.04, end + 0.25] (never into the next shot's line)
const capOf = (s) => (s.cap === false ? null : { y: 560, x: 540, width: 940, ...(typeof s.cap === "object" ? s.cap : {}) });
const lineAt = (t) => { let k = null; for (const L of LINES) if (t >= L.start - 0.04 && t < L.end + 0.25) k = L; return k; };
function capBox(ph, c) {
  const ws = ph.ws.map((q) => q[0]), len = (a) => a.join(" ").length; let k = ws.length;
  if (len(ws) > 19 && ws.length > 1) { let best = 1e9; for (let i = 1; i < ws.length; i++) { const d = Math.abs(len(ws.slice(0, i)) - len(ws.slice(i))); if (d < best) { best = d; k = i; } } }
  const rows = k < ws.length ? [ws.slice(0, k), ws.slice(k)] : [ws], mx = Math.max(...rows.map(len)), fs = Math.min(74, Math.round(c.width / Math.max(1, mx * 0.6)));
  return { x0: c.x - (mx * fs * 0.6 + 24) / 2, x1: c.x + (mx * fs * 0.6 + 24) / 2, y0: c.y - (rows.length * fs * 1.08 + 12) / 2, y1: c.y + (rows.length * fs * 1.08 + 12) / 2 };
}
const phraseIdx = (L, t) => { let pi = -1; for (let i = 0; i < L.phrases.length; i++) if (t - L.start >= L.phrases[i].at - 0.04) pi = i; return pi; };
function captions(t) { const s = shotAt(t), c = capOf(s), L = lineAt(t); if (!c || !L || phraseIdx(L, t) < 0) return ""; return captionSvg(L.phrases, t - L.start, { maxFs: 74, wrapAt: 19, reveal: true, ...c }); }

// ---------------------------------------------------------------- one frame
export function parts(time) {
  const s = shotAt(time), t = Math.min(time, DUR - 1e-6), u = Math.max(0, t - s.at); T = t; FACES = [];
  const inner = s.fn(u, { t, u, dur: s.end - s.at, s, K: KIT });
  const pic = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#000"/>${inner}`;
  return { pic, cap: captions(t), shot: s.id, faces: FACES.slice() };
}
export function probe(time) {
  const p = parts(time), L = lineAt(time), s = shotAt(time), c = capOf(s);
  let caption = null, captionLine = null;
  if (c && L && p.cap) { const pi = phraseIdx(L, time); if (pi >= 0) { caption = capBox(L.phrases[pi], c); captionLine = L.id; } }
  return { shot: p.shot, faces: p.faces.map((q, i) => ({ id: "f" + i, x: q.x, y: q.y, r: q.r + 30 })), props: [], caption, captionLine };
}
export function draw(time) { const p = parts(time); return p.pic + p.cap + "</svg>"; }
