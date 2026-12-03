// Legend: The Banshee, code-drawn ROUGH DRAFT 1. Board typed from SHOT-SPEC.md (42 story shots, 59 framings), pattern = ../tiktik/tk.mjs.
//   node tools/svg2d/board-render.mjs storyboards/series/legend/banshee/bs.mjs <out-subs.mp4> <out-nosubs.mp4> [--from s --to s]   (bs-render.mjs wraps it)
// Voices: absolute starts AT (1x, SHOT-SPEC header), no trim, no padding. Time: `T` = seconds on the 1x timeline; u = seconds since the shot's start.
// Captions: words re-aligned on the delivered wavs (out/legend-banshee/vo-align/*.words.json, faster-whisper), upper third, 74 px, word by word.
import { readFileSync, existsSync } from "node:fs";
import * as B from "../../../../tools/svg2d/lib/legend-banshee-people.mjs";
import * as BS from "../../../../tools/svg2d/lib/legend-banshee-sets.mjs";
import { attachedArm } from "../../../../tools/svg2d/lib/limbs.mjs";
import { align, phrases, captionSvg } from "../../../../tools/svg2d/lib/captions.mjs";
const { lerp, ease, tr } = B;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const E = (v) => ease(clamp(v));
const f1 = (v) => +(+v).toFixed(1), f2 = (v) => +(+v).toFixed(2);
const frac = (v) => v - Math.floor(v);

export const W = 1080, H = 1920, FPS = 30, DUR = 103.82;
const VO = "out/legend-banshee/vo", VOA = "out/legend-banshee/vo-align", SPEC = JSON.parse(readFileSync("storyboards/series/legend/banshee/lines.json", "utf8"));
const KEY = /banshee|crying|comb|silver|hand|iron|never|morning|grey|leave|window|tonight/i;
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;

// ---------------------------------------------------------------- voices (SHOT-SPEC header: absolute starts; speech end = silencedetect -45 dB inside each wav)
const AT = { L01: 0.00, L02: 5.30, L03: 8.05, L04: 10.43, L05: 13.70, L06: 18.55, L07: 21.70, L08: 23.38, L09: 26.95, L10: 28.25, L11: 31.92, L12: 37.30, L13: 43.95, L14: 53.47, L15: 54.77, L16: 59.17, L17: 61.12, L18: 63.40, L19: 67.17, L20: 71.62, L21: 75.67, L22: 78.07, L23: 81.67, L24: 84.47, L25: 90.57, L26: 92.97, L27: 97.17, L28: 100.17 };
const SE = { L01: 5.05, L02: 2.60, L03: 2.19, L04: 3.12, L05: 2.75, L06: 2.72, L07: 1.49, L08: 2.99, L09: 0.78, L10: 3.49, L11: 3.79, L12: 1.88, L13: 1.81, L14: 1.08, L15: 3.72, L16: 1.55, L17: 2.11, L18: 3.58, L19: 1.69, L20: 1.71, L21: 2.10, L22: 3.35, L23: 2.42, L24: 3.04, L25: 1.88, L26: 3.92, L27: 2.38, L28: 0.77 };
function readWav(p) {
  const b = readFileSync(p); let o = 12, sr = 44100, data = null;
  while (o < b.length - 8) { const id = b.toString("ascii", o, o + 4), sz = b.readUInt32LE(o + 4); if (id === "fmt ") sr = b.readUInt32LE(o + 12); if (id === "data") { data = b.subarray(o + 8, o + 8 + sz); break; } o += 8 + sz + (sz & 1); }
  return { sr, s: new Int16Array(data.buffer.slice(data.byteOffset, data.byteOffset + (data.length & ~1)), 0, data.length >> 1) };
}
// subtitle phrases: split at sentence / comma boundaries, at most 32 characters
function capText(text) {
  const ws = text.split(/\s+/), out = [[]]; let len = 0;
  for (const w of ws) {
    const cur = out[out.length - 1], pw = cur[cur.length - 1] || "";
    if (cur.length && (len + w.length + 1 > 32 || (/[.?!…]$|\.\.\.$/.test(pw) && len >= 8) || (/,$/.test(pw) && len >= 16))) { out.push([]); len = 0; }
    out[out.length - 1].push(w); len += w.length + 1;
  }
  return out.map((a) => a.join(" ")).join("|");
}
export const LINE = Object.fromEntries(SPEC.lines.map(([id, who, text]) => [id, { id, who, text }]));
for (const ln of Object.values(LINE)) {
  const wf = existsSync(`${VOA}/${ln.id}.words.json`) ? `${VOA}/${ln.id}.words.json` : `${VO}/${ln.id}.words.json`;
  if (!existsSync(wf) || !existsSync(`${VO}/${ln.id}.wav`)) throw new Error("missing voice " + ln.id);
  const { sr, s } = readWav(`${VO}/${ln.id}.wav`);
  ln.at = AT[ln.id]; ln.len = SE[ln.id]; ln.end = ln.at + ln.len; ln.dur = s.length / sr;
  const hop = Math.round(sr / FPS), env = [];
  for (let i = 0; i < s.length; i += hop) { let a = 0; for (let j = i; j < Math.min(s.length, i + hop); j++) a += (s[j] / 32768) ** 2; env.push(Math.sqrt(a / hop)); }
  const mx = Math.max(...env) || 1; ln.env = env.map((v) => clamp((v / mx - 0.06) * 1.8));
  // speech segments: the mouth moves where the (smoothed) envelope is up
  ln.seg = ln.env.map((_, i) => { let m = 0; for (let j = Math.max(0, i - 3); j <= Math.min(ln.env.length - 1, i + 3); j++) m = Math.max(m, ln.env[j]); return m > 0.1; });
  ln.words = align(ln.text.split(/\s+/), JSON.parse(readFileSync(wf, "utf8")));
  ln.phrases = phrases(ln.words, ln.text, SPEC.captions?.[ln.id] ?? capText(ln.text));
}
export const ORDER = Object.keys(LINE).sort();
export const LINES = ORDER.map((id) => ({ id, t0: LINE[id].at, t1: LINE[id].end }));
// the speaker's mouth: 0.4 in his or her speech segments only (spec "Talking"); `who` N narrator, G Granny, O Nora
const talk = (id, T) => { const ln = LINE[id], i = Math.round((T - ln.at) * FPS); return i >= 0 && ln.seg[i] ? 0.4 * (0.6 + 0.4 * (ln.env[i] ?? 0)) : 0; };
const tNora = (T) => { for (const id of ["L05", "L17"]) { const v = talk(id, T); if (v) return v; } return 0; };   // Nora's own lines: L05, L17
const tGran = (T) => { for (const id of ["L08", "L09", "L11", "L12", "L13", "L21", "L22", "L23"]) { const v = talk(id, T); if (v) return v; } return 0; };

// ---------------------------------------------------------------- faces (caption placement / probe), camera, projection helpers
let FACES = [];
const face = (x, y, r) => { FACES.push({ x, y, r }); };
const cam = (k, cx, cy, dx, dy, fn) => { const i0 = FACES.length, inner = fn(); for (let i = i0; i < FACES.length; i++) { const q = FACES[i]; q.x = cx + (q.x - cx) * k + dx; q.y = cy + (q.y - cy) * k + dy; q.r *= k; } return `<g transform="translate(${+dx.toFixed(2)},${+dy.toFixed(2)}) translate(${+cx.toFixed(2)},${+cy.toFixed(2)}) scale(${+k.toFixed(4)}) translate(${-cx},${-cy})">${inner}</g>`; };
const push = (k, cx, cy, fn) => cam(k, cx, cy, 0, 0, fn);
const at = (c, X, Z, Y = 0) => { const p = BS.PC(c, X, Y, Z); return { x: p.x, y: p.y, k: p.s / 100 }; };
const sub = (a, b) => ({ ...a, ...b });
// a pose preset with partial overrides: W / E / H / HA / legs / prop replace only the hand that is named
const pose = (kind, name, over = {}) => {
  const base = (kind === "nora" ? B.NORA_POSES : B.GRANNY_POSES)[name] || {}, o = { ...base };
  for (const k of ["W", "E", "H", "HA", "legs", "prop"]) if (over[k] && base[k]) o[k] = Object.keys(over[k]).length ? { ...base[k], ...over[k] } : {};
  for (const k of Object.keys(over)) if (!["W", "E", "H", "HA", "legs", "prop"].includes(k)) o[k] = over[k]; else if (!base[k]) o[k] = over[k];
  return o;
};
// a person with their head registered for probe(); returns the figure's svg
function NO(c3, st, T) { const o = B.nora({ x: c3.x, y: c3.y, k: c3.k, t: T, breathe: 1, ...st }, T); if (o.A?.head) face(o.A.head.x, o.A.head.y, 9.5 * c3.k); return o; }
function GR(c3, st, T) { const o = B.granny({ x: c3.x, y: c3.y, k: c3.k, t: T, breathe: 1, ...st }, T); if (o.A?.head) face(o.A.head.x, o.A.head.y, 9.5 * c3.k); return o; }
// frame: defs + scene + vignette (the caption layer follows; no closing tag)
const frame = (inner, vig = true) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${BS.defs()}${inner}${vig ? BS.vignette() : ""}`;
// tween between two pose objects: numbers and arrays lerp, strings and flags switch at the middle, objects recurse
const lerpPose = (A, Bp, w) => {
  if (w <= 0) return A; if (w >= 1) return Bp;
  const L = (a, b) => typeof a === "number" && typeof b === "number" ? lerp(a, b, w) : Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((v) => typeof v === "number") ? a.map((v, i) => lerp(v, b[i], w))
    : a && b && typeof a === "object" && typeof b === "object" && !Array.isArray(a) ? lerpPose(a, b, w) : (w < 0.5 ? a : b);
  const o = {};
  for (const k of new Set([...Object.keys(A), ...Object.keys(Bp)])) {
    if (A[k] === undefined) o[k] = typeof Bp[k] === "number" ? lerp(0, Bp[k], w) : Bp[k];
    else if (Bp[k] === undefined) o[k] = typeof A[k] === "number" ? lerp(A[k], 0, w) : A[k];
    else o[k] = L(A[k], Bp[k]);
  }
  return o;
};
// left <-> right mirror of a pose (gaits): arms, legs, hand poses swap sides, every lat sign flips
const mirrorPose = (p) => {
  const fl = (v) => Array.isArray(v) ? [-v[0], ...v.slice(1)] : v, sw = (o, fn = (x) => x) => o ? { R: fn(o.L), L: fn(o.R) } : o;
  const q = { ...p };
  if (p.W) q.W = sw(p.W, fl); if (p.E) q.E = sw(p.E, fl); if (p.H) q.H = sw(p.H); if (p.HA) q.HA = sw(p.HA);
  if (p.legs) q.legs = sw(p.legs, (l) => l && { ...l, ...(l.K ? { K: fl(l.K) } : {}), ...(l.A ? { A: fl(l.A) } : {}) });
  return q;
};
const stage = (c, who, st, T) => who === "nora" ? NO(c, st, T) : GR(c, st, T);

// ---------------------------------------------------------------- frame 0 code, VERBATIM from tools/svg2d/scenes/banshee-creature-sheet.mjs lines 36-59 (the R3 S2 cold key = f0Key + KEY).
// Only additions: o.room / o.nora (shot 2 and 1's acting keys), o.bare (no grade / vignette: the board's frame() adds the vignette once).
function f0Pane(w) { const G = w.glass; return { x0: Math.min(...G.map((p) => p.x)), x1: Math.max(...G.map((p) => p.x)), y0: Math.min(...G.map((p) => p.y)), y1: Math.max(...G.map((p) => p.y)) }; }
function f0Her(t, w, o = {}) {
  const pane = f0Pane(w), sc = (pane.x1 - pane.x0) / 766, ease = B.ease, u = clamp((t - 0.4) / 1.8);
  const wail = o.wail ?? 0.5 * ease(u), fog = o.fog ?? 0.7 * ease(u), spread = o.hairSpread ?? 0.55 + 0.2 * ease(clamp(t / 0.4));
  return B.bansheeGlass({ x: pane.x0 + 0.4543 * (pane.x1 - pane.x0), y: pane.y0 + 0.4 * (pane.y1 - pane.y0), k: 17 * sc, pane, sillY: w.sillTop ?? pane.y1 - 60 * sc, t, wail, press: 1, fog, hairSpread: spread, headTilt: -12, lookY: -0.6, look: o.look ?? 0, tear: o.tear ?? [0.1 + 0.85 * clamp(t / 2.5), -1], glassLight: 1, light: "G", owner: o.owner ?? "frame0.her", ...o.her });
}
// S2: the moon-side cold key on her face (moon upper right): lit cheek ~#dfe6ff (screen), shadow cheek ~#8a90b8 (multiply); fades to nothing at the hair, so her face is the brightest, coldest area
function f0Key(w, id) {
  const z = w.zoom ?? 1, fx = w.face.x, fy = w.face.y + 20 * z, g = `bbF0K${id}`, tf = `translate(${fx.toFixed(1)} ${fy.toFixed(1)}) rotate(-12) scale(${z})`;
  return `<defs><radialGradient id="${g}s" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#e8f0ff" stop-opacity="${KEYC.lit}"/><stop offset="0.7" stop-color="#c8ddff" stop-opacity="${KEYC.lit * 0.85}"/><stop offset="1" stop-color="#dfe6ff" stop-opacity="0"/></radialGradient>`
    + `<radialGradient id="${g}m" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#8a90b8" stop-opacity="${KEYC.shade}"/><stop offset="0.7" stop-color="#8a90b8" stop-opacity="${KEYC.shade * 0.8}"/><stop offset="1" stop-color="#8a90b8" stop-opacity="0"/></radialGradient></defs>`
    + `<radialGradient id="${g}e"><stop offset="0" stop-color="#000"/><stop offset="0.6" stop-color="#000"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient><mask id="${g}k" maskUnits="userSpaceOnUse" x="-400" y="-400" width="800" height="800"><linearGradient id="${g}v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="0.58" stop-color="#fff"/><stop offset="0.68" stop-color="#000"/><stop offset="1" stop-color="#000"/></linearGradient><rect x="-400" y="-400" width="800" height="800" fill="url(#${g}v)"/><ellipse cx="-80" cy="-58" rx="75" ry="42" fill="url(#${g}e)"/><ellipse cx="84" cy="-59" rx="75" ry="42" fill="url(#${g}e)"/></mask>`
    + `<g transform="${tf}" mask="url(#${g}k)"><ellipse cx="85" cy="5" rx="120" ry="150" fill="url(#${g}s)" style="mix-blend-mode:screen"/><ellipse cx="92" cy="20" rx="80" ry="100" fill="url(#${g}s)" style="mix-blend-mode:screen"/><ellipse cx="-90" cy="0" rx="100" ry="140" fill="url(#${g}m)" style="mix-blend-mode:multiply"/></g>`;
}
const KEYC = { lit: 0.85, shade: 0.9 };
let LAST0 = null;
function frame0(t, o = {}) {
  const cam = BS.frame0Cam(o.push === false ? 0 : clamp(t / 2.4)), p = BS.lightState("night-calm"), r = BS.room(cam, t, { ...p, fog: 0.1, ...o.room }), w = r.window;
  LAST0 = { r };
  const her = f0Her(t, w, o);
  const clip = `<clipPath id="bbF0Ap${o.id ?? ""}"><path d="${w.clip}"/></clipPath>`;
  const nr = r.slots.nora, nora = B.noraBed({ x: nr.x, y: nr.y, k: nr.s / 100, light: "W", expr: "N-frozen", exprState: 0, t, ...o.nora });
  return r.outside + clip + `<g clip-path="url(#bbF0Ap${o.id ?? ""})"${o.herOp != null ? ` opacity="${f2(o.herOp)}"` : ""}>${her.svg}${f0Key(w, o.id ?? "")}</g>` + r.back + `<g style="filter:brightness(0.92)">${nora.svg}</g>` + r.front + r.light + (o.bare ? "" : BS.grade() + BS.vignette());
}
// KEYF / HER for every other glass shot: (cx, cy, k) = the x, y, k that f0Her passes to bansheeGlass for this window
const HER = (t, w, o = {}) => f0Her(t, w, o);
function herXYK(w) { const pane = f0Pane(w), sc = (pane.x1 - pane.x0) / 766; return { cx: pane.x0 + 0.4543 * (pane.x1 - pane.x0), cy: pane.y0 + 0.4 * (pane.y1 - pane.y0), k: 17 * sc }; }
const KEYF = (cx, cy, k, id = "") => f0Key({ face: { x: cx, y: cy - 20 * k / 17 }, zoom: k / 17 }, id);
let GID = 0;
// her at the glass of room r: the aperture clip with HER svg + KEYF (draw before r.back)
function glassHer(r, T, o = {}) {
  const w = r.window, her = HER(T, w, o), q = herXYK(w), id = `bsAp${GID++}`;
  return `<clipPath id="${id}"><path d="${w.clip}"/></clipPath><g clip-path="url(#${id})"><g opacity="${f2(o.op ?? 1)}" transform="translate(${f2(o.dx ?? 0)},0)">${her.svg}${KEYF(q.cx, q.cy, q.k, "g" + id)}</g>${o.after ? o.after(w, q) : ""}</g>`;
}
const glassClip = (r, inner, ymax = 1e9) => { const id = `bsGq${GID++}`; return `<clipPath id="${id}"><path d="M${r.window.glass.map((p) => `${p.x},${Math.min(p.y, ymax)}`).join(" L")} Z"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
const apClip = (r, inner, crack = false) => { const id = `bsAq${GID++}`; return `<clipPath id="${id}"><path d="${crack ? r.window.crack ? "M" + r.window.crack.map((p) => `${p.x},${p.y}`).join(" L") + " Z" : r.window.clip : r.window.clip}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };

// ---------------------------------------------------------------- shots
const SHOTS = [];
const shot = (id, at0, end, fn, opt = {}) => SHOTS.push({ id, at: at0, end, fn, ...opt });
const cap = (y, extra = {}) => ({ capY: y, ...extra });
const NOCAP = { capY: null };

// ---------------------------------------------------------------- timeline, captions, parts / probe / draw (the shots are registered below; everything here reads SHOTS lazily)
export const TIMELINE = SHOTS;
const shotAt = (time) => { let s = SHOTS[0]; for (const q of SHOTS) if (time >= q.at - 1e-9) s = q; return s; };
// the line being heard at t: from its first sound to its speech end + 0.25 s
const holdEnd = (ln) => Math.min(ln.end + 0.25, ...SHOTS.filter((q) => q.at >= ln.end - 1e-6).map((q) => q.at));   // the 0.25 s tail never runs into the next shot (CAPTION_CARRY)
const lineAtTime = (t) => { let k = null; for (const id of ORDER) { const ln = LINE[id]; if (t >= ln.at - 0.04 && t < holdEnd(ln)) k = ln; } return k; };
const OPT = { key: KEY, keyColor: "#ffc04a", maxFs: 74, width: 940, wrapAt: 19, reveal: true };
function capBox(ph, y) {
  const ws = ph.ws.map((q) => q[0]), len = (a) => a.join(" ").length;
  let k = ws.length;
  if (len(ws) > OPT.wrapAt && ws.length > 1) { let best = 1e9; for (let i = 1; i < ws.length; i++) { const d = Math.abs(len(ws.slice(0, i)) - len(ws.slice(i))); if (d < best) { best = d; k = i; } } }
  const rows = k < ws.length ? [ws.slice(0, k), ws.slice(k)] : [ws], mx = Math.max(...rows.map(len)), fs = Math.min(OPT.maxFs, Math.round(OPT.width / Math.max(1, mx * 0.6)));
  const w = mx * fs * 0.6 + 24, h = rows.length * fs * 1.08 + 12;
  return { x0: 540 - w / 2, x1: 540 + w / 2, y0: y - h / 2, y1: y + h / 2 };
}
const phraseAt = (ln, t) => { const u = t - ln.at; let pi = -1; for (let i = 0; i < ln.phrases.length; i++) if (u >= ln.phrases[i].at - 0.04) pi = i; return pi; };
function captions(t) {
  const s = shotAt(t), ln = lineAtTime(t); if (!ln || s.capY == null) return "";
  if (phraseAt(ln, t) < 0) return "";
  return captionSvg(ln.phrases, t - ln.at, { ...OPT, y: s.capY });
}
export const SUBS = { on: true };
function bodyAt(time) {
  B.resetIds(); BS.resetIds(); GID = 0;
  const s = shotAt(time), t = Math.min(time, DUR - 1e-6), u = t - s.at;
  return { body: frame(s.fn(u, { t, u, s, dur: s.end - s.at }), s.vig !== false), shot: s.id };
}
export function parts(time) {
  FACES = [];
  const b = bodyAt(time), fcs = FACES.slice();
  return { pic: b.body, cap: captions(time), shot: b.shot, faces: fcs };
}
export function probe(time) {
  const p = parts(time), ln = lineAtTime(time), s = shotAt(time);
  let caption = null, captionLine = null;
  if (SUBS.on && ln && p.cap) { const pi = phraseAt(ln, time); if (pi >= 0) { const b = capBox(ln.phrases[pi], s.capY); caption = { x0: b.x0, y0: b.y0, x1: b.x1, y1: b.y1 }; captionLine = ln.id; } }
  return { shot: p.shot, faces: p.faces.map((q, i) => ({ id: "f" + i, x: q.x, y: q.y, r: q.r })), props: [], caption, captionLine };
}
export function draw(time) { const p = parts(time); return p.pic + (SUBS.on ? p.cap : "") + "</svg>"; }

// ================================================================ THE SHOTS
// ---- 1 L01 frame 0 (frame0(T) verbatim; additions: Nora's look 0 -> 0.8 at 1.20-1.45, breathe 1 -> 0 at 0.3)
shot("1", 0, 2.6, (u, x) => {
  const T = x.t, body = frame0(T, { bare: true, nora: { look: tr([[1.2, 0], [1.45, 0.8]], T), breathe: T >= 0.3 ? 0 : 1 } });
  const w = LAST0.r.window; face(w.face.x, w.face.y, w.face.h / 2); face(LAST0.r.slots.nora.x + 20, LAST0.r.slots.nora.y, 100);
  return body;
}, cap(300));
// ---- 2 L01 she pulls back; Nora cries
shot("2", 2.6, 5.1, (u, x) => {
  const T = x.t;
  return cam(lerp(1.30, 1.36, E(u / 2.5)), 300, 1590, 30, 90, () => {
    const body = frame0(T, { push: false, bare: true, wail: tr([[0, 0.5], [0.5, 0.2]], u), fog: 0.7, hairSpread: 0.75,
      her: { press: tr([[0, 1], [0.17, 0]], u), recede: tr([[0.17, 0], [1.37, 1]], u), glassLight: tr([[0.17, 1], [0.9, 0]], u) },
      room: { fog: tr([[0.17, 0.1], [0.5, 0.7]], u), streaks: tr([[0.3, 0], [1.3, 1]], u) }, herOp: tr([[1.37, 1], [2.0, 0]], u),
      nora: { expr: "N-tears", exprState: u >= 1.2 ? 1 : 0, look: 0.8, tears: tr([[0.2, 0], [1.4, 1]], u), breathe: 0 } });
    const w = LAST0.r.window; if (u < 1.9) face(w.face.x, w.face.y, w.face.h / 2 * (1 - 0.28 * clamp((u - 0.17) / 1.2)) * 0.8); face(LAST0.r.slots.nora.x + 20, LAST0.r.slots.nora.y, 100);
    return body;
  });
}, cap(260));
// ---- 3a L02 outside: the cottage under the moon, one lit window, a tall grey figure at it
const C3a = { x: 0.8, y: 1.4, z: -2, yaw: 0, f: 2000, h0: 1050 };
const SH3 = { W: { R: [-15, 213, 29.9], L: [15, 60, 49] }, E: { R: [0, 0.5, -1], L: [0.2, 0, -0.3] }, hand: { R: "BH2", L: "BH9" }, handTurn: { R: { yaw: 180, pitch: -70 } }, HA: { R: -10 } };
shot("3a", 5.10, 6.35, (u, x) => {
  // D1 fix 10: 3a on the close window camera (the figure was 19 % of the frame height at C3a): same figure scale as 3b (k 4.3 = 912 px, 47 %), hair to the ground, the lit window beside her
  const T = x.t; BS.lightState("night-threat");
  const r = BS.exterior(BS.CAM.extWin, T, { mist: 1, glow: 1, figure: true });
  const b = B.banshee({ x: 439, y: 1560, k: 4.3, view: 115, trueSide: true, state: "window", light: "N", t: T, ...SH3, warmRim: "#ffb061", warmSide: 1, warmArms: ["R"], mist: 0.3, hairDrift: 1, owner: "bs3a" });   // body fix 3 Dec: view 140 -> 115 (C6: 20-25 deg behind profile), so her face is at the glass and her hair hangs in front of her, not behind her back
  return push(lerp(1.22, 1.28, E(u / x.dur)), 540, 1500, () => `<g transform="translate(1080,0) scale(-1,1)">${r.back + b.svg + r.front + r.light}</g>`);   // mirrored: a different composition from 3b (openingcheck SAME 0.95), lit window screen left
}, cap(300));
// ---- 3b L02 close on her at the window: the head slides 15 cm, the eave hand lets go and comes down onto the pane top
shot("3b", 6.35, 7.95, (u, x) => {
  const T = x.t; BS.lightState("night-threat");
  const r = BS.exterior(BS.CAM.extWin, T, { mist: 1, glow: 1, figure: true });
  const hs = E((u - 0.3) / 0.4), bs = E((u - 0.5) / 0.5), op = E((u - 1.0) / 0.55);
  const cu = [0, 1, 2].map((i) => -0.8 * E((u - 1.0 - 0.1 * i) / 0.15));   // lobes open one by one, 0.1 s apart (negative = less flex)
  const b = B.banshee({ x: 439, y: 1560, k: 4.3, view: 110, trueSide: true, state: "window", light: "N", t: T, W: { R: [-15, lerp(213, 146, op), lerp(29.9, 96, op)], L: [15, 60, 49] }, E: SH3.E,
    hand: { R: u >= 1.40 ? "BH1" : "BH2", L: "BH9" }, handTurn: SH3.handTurn, HA: SH3.HA, warmRim: "#ffb061", warmSide: 1, warmArms: ["R"], mist: 0.3, hairDrift: 1,
    posture: { head: [61 + 15 * hs, 127], hump: [40 + 15 * bs, 158] }, curl: { R: cu }, owner: "bs3b" });
  return push(lerp(1.0, 1.03, E(u / x.dur)), 600, 900, () => r.back + b.svg + r.front + r.light);
}, cap(300));
// ---- 4 L03 from inside: her hand drags down the glass, three drags with stops, wet streaks
const K4 = { x: 2, y: 1.25, z: 3.8, yaw: 90, f: 1700, h0: 800 };
shot("4", 7.95, 10.35, (u, x) => {
  const T = x.t, p = BS.lightState("night-calm");
  const d1 = 200 * E((u - 0.20) / 0.35), d2 = 160 * tr([[0.8, 0], [1.0, 0.62], [1.1, 0.62], [1.2, 1]], u), d3 = 280 * E((u - 1.30) / 0.60), sink = 300 * E((u - 2.0) / 0.30);
  const wy = 1000 + d1 + d2 + d3 + sink;
  // Sol r1 item 3 (shot 4): the arch eases in and out over 0.12 s (no upward jump of the tips); the streaks are drawn here from the nails' PAST positions
  const arch = Math.max(...[[0.2, 0.55], [0.8, 1.0], [1.1, 1.2], [1.3, 1.9]].map(([a0, b0]) => E(Math.min((u - a0) / 0.12, (b0 - u) / 0.12)))), cl = [0, 1, 2].map((i) => E((u - 2.0 - 0.1 * i) / 0.15));
  const r = BS.room(K4, T, { ...p, streaks: 0 });
  const hand = B.bansheeHand({ pose: "BH1", light: "G", press: 1 - 0.8 * E((u - 2.0) / 0.3), rose: true, ts: 1, fore: 30, ang: 0, k: 20, x: 520, y: wy, arch, curl: cl, owner: "bs4" });
  const D = d1 + d2 + d3, tips = [[-145, -545], [-75, -580], [5, -525], [-160, -235]];   // nail offsets from the wrist (px, measured at k 20): three lobes + the thumb
  const stk = tips.map(([dx, dy], i) => { const yA = 1000 + dy + 20 * (i === 3 ? 0 : 0), yB = yA + (wy - 1000) + 4, xs = 520 + dx + (i - 1.5) * 1.5; return D > 2 ? `<path d="M${f1(xs)},${f1(yA)} Q${f1(xs + 5 - 3 * i)},${f1((yA + yB) / 2)} ${f1(xs + 1)},${f1(yB)}" stroke="#ffffff" stroke-width="${6 + (i % 2)}" fill="none" stroke-linecap="round" opacity="0.34"/><path d="M${f1(xs)},${f1(yA)} Q${f1(xs + 5 - 3 * i)},${f1((yA + yB) / 2)} ${f1(xs + 1)},${f1(yB)}" stroke="#9fb4d8" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.5"/>` : ""; }).join("");
  return push(lerp(1.0, 1.04, E(u / x.dur)), 540, 1100, () => r.outside + apClip(r, hand.svg) + r.back + glassClip(r, stk, 1186) + r.front + r.light);   // the streaks are clipped to the glass (never on the sill)
}, cap(300));
// ---- 5 L04 under the pillow Nora's fist opens: the silver comb, white hairs, wet
// the firelit quilt under the pillow (shot 5): 14 cm patches at 30 px/cm drawn full frame (the set's flat frame-0 layout ends under the bed), warm key from the fire at screen left, stitches, one mended patch
function quiltBg(T) {
  const cols = ["#b8452f", "#3f5f9a", "#d99a3a", "#6a4a7a", "#cfae7c"], sq = 420; let q = "";
  for (let i = -1; i < 4; i++) for (let j = -1; j < 7; j++) {
    const idx = (i + 2 * j + Math.floor(hash01(i * 13 + j * 7 + 301) * 2) + 10) % 5, x = i * sq, y = j * sq, mended = i === 2 && j === 3;
    q += `<rect x="${x}" y="${y}" width="${sq}" height="${sq}" fill="${mended ? "#8a6a4a" : cols[idx]}" stroke="#f0dcb0" stroke-width="5" stroke-dasharray="20 16" stroke-opacity="0.7"/>`;
    if (mended) q += `<rect x="${x + 80}" y="${y + 80}" width="${sq - 160}" height="${sq - 160}" fill="#b8452f" stroke="#2a1a14" stroke-width="6" stroke-dasharray="12 8"/>`;
  }
  const fl = 0.9 + 0.06 * Math.sin(T * 17) + 0.04 * Math.sin(T * 29);
  return `<defs><radialGradient id="bs5k" cx="0" cy="0.62" r="1.05"><stop offset="0" stop-color="#ffb04a" stop-opacity="${f2(0.5 * fl)}"/><stop offset="0.55" stop-color="#e8782a" stop-opacity="${f2(0.34 * fl)}"/><stop offset="1" stop-color="#40203a" stop-opacity="0.34"/></radialGradient></defs>`
    + `<g transform="translate(-300,-120) rotate(-6 540 960)">${q}</g><rect width="${W}" height="${H}" fill="#3a1a20" opacity="0.06"/><rect width="${W}" height="${H}" fill="url(#bs5k)" style="mix-blend-mode:multiply"/><rect width="${W}" height="${H}" fill="url(#bs5k)" opacity="0.5" style="mix-blend-mode:screen"/>`;
}
const hash01 = (n) => frac(Math.sin(n * 127.1 + 311.7) * 43758.5453);
// ---- 5 L04 under the pillow Nora's fist opens: the silver comb, white hairs, wet. D1 fix 1: pillow + quilt fill the whole frame, comb 330 px
shot("5", 10.35, 11.95, (u, x) => {
  const T = x.t;
  const fist = B.noraFist({ x: 540, y: 1180, k: 30, light: "W", hairsFrom1: true, open: u < 0.55 ? clamp(2 * (u - 0.25)) : clamp(0.6 + 0.8 * (u - 0.55)), tremble: 0.3, palmMarks: 0.5, armLen: 60, t: T, owner: "bs5" });
  return push(lerp(1.0, 1.03, E(u / x.dur)), 540, 1150, () => quiltBg(T) + fist.svg);
}, cap(300));
// ---- 6 L04 day, mist: on the stile's top step a silver comb glints
shot("6", 11.95, 13.60, (u, x) => {
  const T = x.t; BS.mood("day");
  const r = BS.stile(BS.CAM.comb, T, { comb: 1 }), sc = r.slots.comb;
  const comb = B.silverComb({ light: "D", hairs: "white", hairLen: 30, wet: 1, glint: E((u - 0.30) / 0.80), sparkle: Math.max(0, 1 - Math.abs(u - 0.70) / 0.1), reach: 0.2 });
  return push(lerp(1.0, 1.05, E(u / x.dur)), 686, 1445, () => r.back + `<g transform="translate(${f2(sc.x)},${f2(sc.y)}) rotate(-8) scale(${f2(sc.s / 100)})">${comb}</g>` + r.front + r.light);
}, cap(300));
// ---- 7a L05 Nora picks it up and turns it in the light
const K7a = { x: 1.35, y: 1.15, z: 2.45, yaw: -38.27, f: 1640, h0: 950 };
shot("7a", 13.60, 14.85, (u, x) => {
  const T = x.t; BS.mood("day");
  const r = BS.stile(K7a, T), c3 = at(K7a, 0.55, 3.55), wr = tr([[0, [-9, 95, 30]], [0.30, [-9, 108, 27]]], u);
  const rot = tr([[0.35, 12], [0.65, 52], [0.95, -28], [1.25, 12]], u);
  const nr = NO(c3, pose("nora", "n7-pick", { key: -1, talk: tNora(T), W: { R: wr }, prop: { R: { make: "silverComb", rot, off: [5, 1.7], glint: lerp(0.35, 0.9, E((u - 0.35) / 0.9)), hairs: "white", hairLen: 22 } } }), T);
  return push(lerp(1.0, 1.06, E(u / x.dur)), 604, 793, () => r.back + nr.svg + r.front + r.light);
}, cap(330));
// ---- 7b L05 a gift for Granny: she hugs it to her chest and looks toward home
const K7b = { x: 1.05, y: 1.2, z: 2.55, yaw: -26.57, f: 2236, h0: 1020 };
shot("7b", 14.85, 16.55, (u, x) => {
  const T = x.t; BS.mood("day");
  const r = BS.stile(K7b, T), c3 = at(K7b, 0.55, 3.55), e = E((u - 0.15) / 0.5), lk = E((u - 0.6) / 0.2);
  const nr = NO(c3, pose("nora", "n7-pick", { key: -1, talk: tNora(T), blush: 1.2, W: { R: [lerp(-9, -4, e), lerp(108, 100, e), lerp(27, 12, e)], L: [lerp(10, 7, e), lerp(80, 96, e), lerp(26, 24, e)] }, H: { R: "hold", L: "palm" },   // Sol r2 item 5 (7b): the free hand stays in front of the body and reaches the comb before the sleeve folds
   
    headTurn: -25 * lk, look: -0.6 * lk, prop: { R: { make: "silverComb", rot: 12, off: [5, 1.7], glint: 0.5, hairs: "white", hairLen: 22 } } }), T);
  return cam(1, 540, 960, -21 * E(u / x.dur), 0, () => r.back + nr.svg + r.front + r.light);
}, cap(330));
// ---- 8 L-silent: a white-haired woman combs her hair by the stream; she stops; her head starts to turn; Nora doesn't see
const K8 = { x: 0, y: 1.6, z: 1.4, yaw: 1.78, f: 3200, h0: 783 };
shot("8", 16.55, 18.45, (u, x) => {
  const T = x.t; BS.mood("day");
  const r = BS.stile(K8, T), c3 = at(K8, -0.05, 3.3), lp = at(K8, 0.9, 11.7);
  const rub = u < 1.2 ? -8 + 6 * (0.5 - 0.5 * Math.cos(2 * Math.PI * u / 0.4)) : -8;
  const shiver = Math.sin(Math.PI * clamp((u - 1.45) / 0.2));
  const nr = NO(c3, pose("nora", "n8-admire", { key: -1, W: { R: [rub, 111, 24] }, headNod: lerp(8, -4, shiver) }), T);
  const lure = B.bansheeDay({ x: lp.x, y: lp.y, k: lp.k, sheet: 80, mist: 0.33, t: T, rake: tr([[0, 0], [0.9, 1], [1.2, 0.1]], u), headTurn: 30 * E((u - 1.40) / 0.33), hairDrift: tr([[1.15, 1], [1.2, 0], [1.4, 0], [1.45, 1]], u), owner: "bs8" });
  return push(lerp(1.0, 1.04, E(u / x.dur)), 720, 1000, () => r.back + lure.svg + nr.svg + r.front + r.light);
}, NOCAP);
// ---- 9a L06 Nora skips off with the comb in her pocket
const K9a = { x: -0.3, y: 1.2, z: 0.6, yaw: 19.7, f: 1822, h0: 778 };
// Sol r1 item 4: planted feet. gaitFeet(u, D, init, steps): D(u) = how far the body has travelled (cm); each foot has a world position W that stays fixed while it is planted,
// a step (swing) s0..s1 moves it to a new plant at body-relative forward `land` (eased, lifted `lift` cm); the ankle target is W - D(u). Returns { R, L } = [lat, h, fwd] ankle targets.
function gaitFeet(u, D, init, steps, o = {}) {
  const out = {}, lat = { R: -(o.lat ?? 7), L: o.lat ?? 7 };
  for (const ft of ["R", "L"]) {
    let W = init[ft], h = 0;
    for (const st of steps.filter((q) => q.foot === ft)) {
      const We = st.land + D(st.s1);
      if (u >= st.s1) { W = We; continue; }
      if (u > st.s0) { const q = (u - st.s0) / (st.s1 - st.s0); h = (st.lift ?? 10) * Math.sin(Math.PI * q); W = lerp(W, We, E(q)); }
      break;
    }
    out[ft] = [lat[ft], (o.ankle ?? 4.5) + h, W - D(u)];
  }
  return out;
}
// Sol r2 item 6 (9a): the planted boot is locked in SCREEN x. gaitFeetS is gaitFeet in screen px: c3(u) = { x, k } of the body, sx = screen px per cm of ankle fwd per k (0.76 at view 60, measured);
// each foot has a screen plant X that stays fixed until it swings (s0..s1) to a new plant `land` cm ahead of the body (at s1); the ankle fwd = (X - body.x) / (k sx).
function gaitFeetS(u, c3, init, steps, o = {}) {
  const sx = o.sx ?? 0.76, out = {}, lat = { R: -(o.lat ?? 7), L: o.lat ?? 7 };
  for (const ft of ["R", "L"]) {
    let X = c3(0).x + init[ft] * c3(0).k * sx, h = 0;
    for (const st of steps.filter((q) => q.foot === ft)) {
      const Xe = c3(st.s1).x + st.land * c3(st.s1).k * sx;
      if (u >= st.s1) { X = Xe; continue; }
      if (u > st.s0) { const q = (u - st.s0) / (st.s1 - st.s0); h = (st.lift ?? 10) * Math.sin(Math.PI * q); X = lerp(X, Xe, E(q)); }
      break;
    }
    const c = c3(u); out[ft] = [lat[ft], (o.ankle ?? 4.5) + h, (X - c.x) / (c.k * sx)];
  }
  return out;
}
shot("9a", 18.45, 19.75, (u, x) => {
  const T = x.t; BS.mood("day");
  const r = BS.stile(K9a, T), p0 = at(K9a, 0.5, 3.4), p1 = at(K9a, 1.9, 2.3), q = clamp((u - 0.35) / 0.95);   // linear travel u 0.35-1.30
  const c3 = { x: lerp(p0.x, p1.x, q), y: lerp(p0.y, p1.y, q), k: lerp(p0.k, p1.k, q) };
  // Sol r2 item 6: three planted steps (L, R, L) at 0.317 s; each foot is locked to the stones IN SCREEN x until it lifts (gaitFeetS), the body passes over it
  const c3f = (uu) => { const qq = clamp((uu - 0.35) / 0.95); return { x: lerp(p0.x, p1.x, qq), k: lerp(p0.k, p1.k, qq) }; }, sw = 0.2, st3 = [0.35, 0.60, 0.85, 1.10].map((s0) => [s0, s0 + sw]);
  const fe = gaitFeetS(u, c3f, { R: 20, L: -20 }, [{ foot: "L", s0: st3[0][0], s1: st3[0][1], land: 32 }, { foot: "R", s0: st3[1][0], s1: st3[1][1], land: 32 }, { foot: "L", s0: st3[2][0], s1: st3[2][1], land: 32 }, { foot: "R", s0: st3[3][0], s1: st3[3][1], land: 32 }], { lat: 7 });
  const A = pose("nora", "n9-skip", { view: 60, key: -1 }), Bp = mirrorPose(A), wA = 0.5 + 0.32 * Math.cos(2 * Math.PI * (u - 0.35) / 0.5);   // arms swing against the legs: one cycle per two steps (0.5 s), amplitude 0.64 of the pose swap
  let st;
  if (u < 0.35) st = { ...A, W: { ...A.W, R: [-8, 75 + (u > 0.2 ? 2.5 * Math.sin(Math.PI * clamp((u - 0.2) / 0.16) * 2) : 0), 8] }, hip: [0, 2.5, 0], hairSwing: 0 };
  else { const g = lerpPose(Bp, A, E(wA)), ph = (u - 0.35) / 0.317; st = { ...g, hip: [0, 2.5 + 3 * Math.abs(Math.sin(Math.PI * ph)), 0], hairSwing: 14 * Math.sin(Math.PI * (ph - 0.2)) }; }
  st.legs = { R: { A: fe.R }, L: { A: fe.L } };
  const nr = NO(c3, { ...st, view: 60 }, T);
  return r.back + nr.svg + r.front + r.light;
}, cap(300));
// ---- 9b L06 the stile is empty, then a wet white hand grips its top stone
shot("9b", 19.75, 21.50, (u, x) => {
  const T = x.t; BS.mood("day");
  const r = BS.stile(BS.CAM.stileEmpty, T, { comb: 0, wet: E((u - 0.5) / 0.8) }), hs = r.slots.hand, k = 4.3;
  const rise = 6 * E((u - 1.0) / 0.2), stage1 = lerp(26, 12, E((u - 0.5) / 0.2)), stage2 = lerp(stage1, 7.5, E((u - 0.7) / 0.3));
  const wy = hs.y + (u < 0.7 ? stage1 : stage2 - rise) * k, show = u >= 0.5;
  const tight = 0.15 * Math.sin(Math.PI * clamp((u - 1.5) / 0.2));
  const hand = B.bansheeHand({ pose: "BH2", light: "D", wet: 1, ts: -1, fore: 22, sleeve: true, rose: true, ang: -6, k, x: hs.x, y: wy, curl: [tight, tight, tight], owner: "bs9b" });
  const clipY = hs.y + k * 60 * E((u - 0.7) / 0.3);
  const hid = `bsH${GID++}`;
  const hd = show ? `<clipPath id="${hid}"><rect x="0" y="0" width="${W}" height="${f2(u < 0.7 ? hs.y : clipY)}"/></clipPath><g clip-path="url(#${hid})">${hand.svg}</g>` : "";
  return push(lerp(1.0, 1.35, E((u - 0.4) / 1.35)), hs.x, hs.y, () => r.back + hd + r.front + r.light);
}, cap(300));
// ---- 10 L07 night, inside: Granny by the fire hears it; her needles stop; the iron tongs gleam on the hearth
const K10 = { x: 0.9, y: 1, z: 2, yaw: -47.35, f: 1914, h0: 998 };
// D1 fix 9: iron fire tongs drawn by the board: two long arms crossing at a rivet under a loop ring (the handle end), flat paddle jaws at the tips. Handle end top = (hx, hy), tips at (tx, ty), k px per cm, heat 0..1 reddens the jaws.
function ironTongs(hx, hy, tx, ty, k, o = {}) {
  const dx = tx - hx, dy = ty - hy, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux, ink = "#1b1626", heat = o.heat ?? 0, spread = (o.spread ?? 2.6) * k;
  const P = (a, w) => [hx + ux * L * a + nx * w, hy + uy * L * a + ny * w];   // a along the tongs 0..1, w sideways px
  const piv = 0.17, arm = (sg) => {
    const pts = [P(0.02, -sg * 3.2 * k), P(piv * 0.5, -sg * 1.2 * k), P(piv, 0), P(0.5, sg * spread * 0.55), P(0.93, sg * spread)];
    return `<polyline points="${pts.map((q) => f1(q[0]) + "," + f1(q[1])).join(" ")}" fill="none" stroke="${ink}" stroke-width="${f1(2.6 * k + 3)}" stroke-linecap="round" stroke-linejoin="round"/><polyline points="${pts.map((q) => f1(q[0]) + "," + f1(q[1])).join(" ")}" fill="none" stroke="#5a5666" stroke-width="${f1(2.6 * k)}" stroke-linecap="round" stroke-linejoin="round"/><polyline points="${pts.map((q) => f1(q[0] + nx * 0.6 * k) + "," + f1(q[1] + ny * 0.6 * k)).join(" ")}" fill="none" stroke="#9a96a8" stroke-width="${f1(0.7 * k)}" stroke-linecap="round" opacity="0.7"/>`;
  };
  const jaw = (sg) => { const c = P(0.93, sg * spread), e = P(1.0, sg * spread * 1.05); const hot = mixHex("#5a5666", "#ff8f3a", clamp(heat)); return `<polygon points="${[[c[0] + nx * 2.3 * k, c[1] + ny * 2.3 * k], [e[0] + nx * 2.3 * k, e[1] + ny * 2.3 * k], [e[0] - nx * 2.3 * k, e[1] - ny * 2.3 * k], [c[0] - nx * 2.3 * k, c[1] - ny * 2.3 * k]].map((q) => f1(q[0]) + "," + f1(q[1])).join(" ")}" fill="${hot}" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>`; };
  const r0 = P(-0.015, 0), rg = `<circle cx="${f1(r0[0])}" cy="${f1(r0[1])}" r="${f1(3.6 * k)}" fill="none" stroke="${ink}" stroke-width="${f1(1.7 * k + 3)}"/><circle cx="${f1(r0[0])}" cy="${f1(r0[1])}" r="${f1(3.6 * k)}" fill="none" stroke="#6a6676" stroke-width="${f1(1.7 * k)}"/>`;
  const pv = P(piv, 0), rivet = `<circle cx="${f1(pv[0])}" cy="${f1(pv[1])}" r="${f1(1.5 * k)}" fill="#3a3744" stroke="${ink}" stroke-width="2.5"/><circle cx="${f1(pv[0] - 0.4 * k)}" cy="${f1(pv[1] - 0.4 * k)}" r="${f1(0.5 * k)}" fill="#cfd0e0" opacity="0.8"/>`;
  const sparks = (o.sparks ?? 0) > 0.01 ? [0, 1, 2, 3, 4, 5].map((i) => { const a = (i - 2.5) * 0.45 + Math.sin(i * 2.1) * 0.2, ph = o.sparks, r = (6 + 10 * ph + 3 * i) * k, sx = tx + Math.sin(a) * r * 0.9 - ux * 4 * k, sy = ty - Math.cos(a) * r * 0.7 - 2 * k - 6 * ph * k; return `<circle cx="${f1(sx)}" cy="${f1(sy)}" r="${f1((0.5 + 0.25 * (i % 3)) * k)}" fill="${i % 2 ? "#ffd98a" : "#ff8f3a"}" opacity="${f2(clamp(1.3 - ph - i * 0.05))}"/>`; }).join("") : "";
  return `<g class="iron-tongs">${arm(-1)}${arm(1)}${jaw(-1)}${jaw(1)}${rg}${rivet}${sparks}</g>`;
}
const mixHex = (a, b, t) => { const q = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); const A = q(a), Bq = q(b); return "#" + A.map((v, i) => Math.round(v + (Bq[i] - v) * t).toString(16).padStart(2, "0")).join(""); };
// standing against the hearth (shots 10, 16 start): handle up, jaws on the hearth stone
const tongsStand = (r, T) => { const s = r.slots.tongs, k = s.s / 100; return ironTongs(s.x + 4 * k, s.y - 62 * k, s.x, s.y, k, { spread: 1.8 }); };
shot("10", 21.50, 23.30, (u, x) => {
  const T = x.t, p = BS.lightState("night-calm");
  const r = BS.room(K10, T, { ...p, rock: 5 * Math.sin(2 * Math.PI * T / 2.4) * (1 - E(u / 1.4)) }), c3 = at(K10, -1.03, 3.3);
  const gr = GR(c3, pose("granny", "g10-knit", { key: 1, expr: u >= 0.2 ? "G-hears" : "G-knit", headTurn: 10 * E((u - 0.3) / 0.5), tremble: u < 0.15 ? 0.3 : 0, t: u < 0.15 ? T : x.s.at + 0.15 }), T);
  return push(lerp(1.0, 1.05, E(u / x.dur)), 276, 956, () => r.outside + r.back + tongsStand(r, T) + gr.svg + r.front + r.light);
}, cap(330));
// ---- 11a L08 Granny turns slowly to the bed
const K11a = { x: 0.15, y: 1.1, z: 2.4, yaw: -49.58, f: 2282, h0: 756 };
// Sol r1 item 6: the head art swaps from the 3/4 face to the profile at head yaw 62. turnFade draws the figure at yaw just under and just over the swap and dissolves between them over
// +-w deg of the turn (>= 8 frames at the turn's speed): mk(headYaw) -> svg; yh = the head's real yaw now.
const turnFade = (yh, mk, thr = 62, w = 7) => {
  if (Math.abs(yh - thr) >= w) return mk(yh);
  const b = E((yh - (thr - w)) / (2 * w));
  return mk(Math.min(yh, thr - 0.1)) + `<g opacity="${f2(b)}">${mk(Math.max(yh, thr + 0.1))}</g>`;
};
shot("11a", 23.30, 24.50, (u, x) => {
  const T = x.t, p = BS.lightState("night-calm");
  const r = BS.room(K11a, T, p), c3 = at(K11a, -1.03, 3.3), sk = E((u - 0.2) / 0.8);
  const ht = 35 * E(u / 1.2), yh = 45 + 1.3 * ht;   // shoulders follow 30 % of the head turn (twist 0.3 * turn); head yaw = 45 + twist + turn
  const mk = (yy) => { const h = (yy - 45) / 1.3; return GR(c3, pose("granny", "g11-turn", { key: 1, knit: true, headTurn: h, twist: 0.3 * h, talk: tGran(T), W: { R: [-6, lerp(62, 48, sk), 21] }, t: 21.65 }), T).svg; };
  const gsvg = mk(yh);   // Sol r2 item 7: no cross-dissolve (two faces showing through each other): the head art swaps hard (three-quarter -> profile) on a moving frame of the eased turn
  return push(lerp(1.0, 1.04, E(u / x.dur)), 470, 834, () => r.outside + r.back + gsvg + r.front + r.light);
}, cap(330));
// ---- 11b L08 Nora in bed, guilty: yes, she did
shot("11b", 24.50, 26.40, (u, x) => {
  const T = x.t, p = BS.lightState("night-calm");
  const r = BS.room(BS.frame0Cam(0), T, { ...p, face: false }), nr = r.slots.nora, e = E((u - 1.10) / 0.20);
  const nora = B.noraBed({ x: nr.x, y: nr.y, k: nr.s / 100, light: "W", expr: "N-guilty", exprState: 0, look: lerp(0.6, 0, e), lookY: lerp(-0.7, 0.8, e), tilt: 14 * E((u - 0.10) / 0.6), t: T });
  face(nr.x + 60, nr.y, 100);
  return cam(lerp(1.25, 1.29, E(u / x.dur)), 300, 1590, 60, -90, () => r.outside + r.back + `<g style="filter:brightness(0.92)">${nora.svg}</g>` + r.front + r.light);
}, cap(330));
// ---- 12 L09 Nora holds out the comb; Granny pulls her hands back as if it burned
const K12 = { x: 0.75, y: 1, z: 1.75, yaw: -47.66, f: 1682, h0: 945 };
const CN12 = () => at(K12, -0.7, 3.62);   // D1 fix 2: Nora screen right (x ~770), Granny in her chair screen left, same depth, drawn Granny first then Nora
shot("12", 26.40, 28.15, (u, x) => {
  const T = x.t, p = BS.lightState("night-calm");
  const r = BS.room(K12, T, { ...p, rock: -6 * E((u - 0.25) / 0.2) }), cg = at(K12, -1.03, 3.3), cn = CN12();
  const GA = pose("granny", "g11-turn", { key: 1, view: 45 }), GB = pose("granny", "g12-recoil", { key: 1, view: 45 }), GC = pose("granny", "g12-point", { key: 1, view: 45 });
  let g = lerpPose(GA, GB, E((u - 0.25) / 0.2));
  if (u >= 0.9) g = lerpPose(GB, GC, E((u - 0.9) / 0.2)); if (u >= 1.4) g = lerpPose(GC, GB, E((u - 1.4) / 0.3));
  const gr = GR(cg, { ...g, expr: u < 0.25 ? "G-asks" : "G-burned", talk: tGran(T) }, T);
  const wr = tr([[0, [-4, 80, 15]], [0.25, [-4, 86, 36]], [0.5, [-4, 86, 36]], [0.6, [-4, 82, 36]]], u), eye = E((u - 0.5) / 0.15);
  const nr = NO(cn, pose("nora", "n12-hold-out", { seated: false, hip: [0, 0, 0], legs: {}, view: -45, key: 1, W: { R: wr }, look: lerp(0.6, 0, eye), lookY: lerp(-0.7, 0.8, eye), open: lerp(1.0, 1.3, eye) }), T);
  return push(lerp(1.0, 1.04, E(u / x.dur)), 560, 1000, () => r.outside + r.back + gr.svg + nr.svg + r.front + r.light);   // GRANNY_FRONT: at K12 Nora (nearer) hides Granny's whole upper body: Granny is drawn over her so the reaction reads (question to the director)
}, cap(300));
// ---- 13a L10 outside: a grey shape glides past each window in turn, circling the house (head locked back on window 1)
shot("13a", 28.15, 30.00, (u, x) => {
  // D1 fix 11: the figure is pushed in 1.45 about herself (she was 28 % of the frame height) and a warm glow sits behind each dark window, so her pale shape crosses it in silhouette
  const T = x.t; BS.lightState("night-threat");
  const C13 = { ...BS.CAM.ext, x: lerp(-2.0, -0.6, u / 1.85) };
  const r = BS.exterior(C13, T, { mist: 1, passes: 1 + u / 1.85, glow: 1, fig: 0 }), k = r.figure.s / 100;
  const ht = u < 0.9 ? 100 * E(u / 0.9) : u < 1.1 ? 100 * (1 - E((u - 0.9) / 0.2)) : u < 1.6 ? 0 : 100 * E((u - 1.6) / 0.25);
  const b = B.banshee({ state: "glide", view: 90, trueSide: true, light: "N", x: r.figure.x, y: r.figure.y - 3 * Math.sin(2 * Math.PI * T / 2.5) * k, k, mist: 0.3, hairDrift: 1, W: { L: [4, 70, -2] }, under: { L: true }, E: { L: [0.3, -1, 0.2] }, headTurn: ht * HT13, t: T, owner: "bs13a" });   // body fix 3 Dec: the trailing elbow hangs low, not up behind her (armcheck ELBOW_UP, "robot arm")
  const glow = (r.windows ?? []).map((w, i) => `<defs><radialGradient id="bs13g${i}"><stop offset="0" stop-color="#ffb061" stop-opacity="0.75"/><stop offset="0.55" stop-color="#ff9a3a" stop-opacity="0.35"/><stop offset="1" stop-color="#ff9a3a" stop-opacity="0"/></radialGradient></defs><ellipse cx="${f1(w.x)}" cy="${f1(w.y)}" rx="${f1(w.w * 1.5)}" ry="${f1(w.h * 1.3)}" fill="url(#bs13g${i})" opacity="${i === 2 ? 0 : 0.8}"/>`).join("");
  return cam(1.45, r.figure.x, r.figure.y - 180 * k, 0, 150, () => r.back + glow + b.svg + r.front + r.light);
}, cap(300));
const HT13 = 0;   // Sol r1 item 6: one view (profile, hair down her back) for the whole glide, no head lock back (it swapped to the hair curtain)
// ---- 13b L10 inside: her shadow crosses the walls; Granny's eyes follow it
shot("13b", 30.00, 31.80, (u, x) => {
  const T = x.t, p = BS.lightState("night-calm");
  const r = BS.room(K12, T, { ...p, shadowPass: E((u - 0.2) / 1.2), shadow: { plane: "back", dir: -1 } }), cg = at(K12, -1.03, 3.3), cn = CN12();
  const gr = GR(cg, pose("granny", "g11-turn", { key: 1, view: 45, expr: "G-hears", headTurn: lerp(35, -20, E((u - 0.2) / 1.2)), t: 21.65 }), T);
  const nr = NO(cn, pose("nora", "n14-fist", { view: -45, key: 1, expr: ["N-listen", u >= 1.2 ? 1 : 0], look: u >= 0.6 && u < 1.2 ? -0.6 : undefined }), T);
  return push(lerp(1.0, 1.05, E(u / x.dur)), 580, 900, () => r.outside + r.back + gr.svg + nr.svg + r.front + r.light);
}, cap(300));
// ---- 14a L11 Granny folds Nora's fingers round the comb (screen-space hands, k 34)
const K14a = { x: -0.25, y: 1.1, z: 2.6, yaw: -39.29, f: 2416, h0: 334 };
function armHand(root, hand, o) {   // an arm from a frame edge (or a body point) to a hand at k px per cm; screen px
  const PN = B.PAL.nora("W", "night"), PG = B.PAL.granny("W");
  const P = o.who === "nora" ? { sleeve: PN.gown, skin: PN.skin } : { sleeve: PG.dress ?? PG.cardigan ?? PG.skin, skin: PG.skin };
  return B.inkPx(attachedArm({ root, hand, scale: o.scale ?? 1.5, sleeve: P.sleeve, skin: P.skin, pose: o.pose, look: "simple", owner: o.owner, headH: 120 }), o.scale ? 5 : 7.5, { hand: true });
}
shot("14a", 31.80, 33.35, (u, x) => {
  const T = x.t, p = BS.lightState("night-calm");
  const r = BS.room(K14a, T, p), tre = Math.sin(2 * Math.PI * 4 * T) * 5, k = 34, hs = 1.05;   // D1 fix 8: hand scale 1.5 -> 1.05: three pale hands + sleeves at 1.5 filled the frame as one blob at "never, ever"
  const close = E((u - 0.25) / 0.30), come = E((u - 0.55) / 0.40);   // Sol r2 item 2: Nora's fist closes over the comb FIRST (only its ends show); Granny's fingertips then land on the knuckles, never on the comb
  const nh = { x: 560, y: 1150 };
  const nora = armHand({ edge: "bottom", at: 0.86 }, nh, { who: "nora", pose: close > 0.5 ? "grip" : "palm", owner: "bs14a.nora", scale: hs });
  const comb = `<g transform="translate(${nh.x},${nh.y - 40}) scale(${k * 0.72})">${B.silverComb({ light: "W", hairs: "white", hairLen: 22, tremble: 0.3 })}</g>`;
  const g1 = armHand({ edge: "left", at: 0.62 }, { x: lerp(-60, 598, come) + tre * come, y: lerp(1260, 1060, come) }, { who: "granny", pose: come > 0.9 ? "hold" : "open", owner: "bs14a.g1", scale: hs });
  const g2 = armHand({ edge: "left", at: 0.28 }, { x: lerp(-60, 520, come) + tre * come, y: lerp(900, 1040, come) }, { who: "granny", pose: come > 0.9 ? "hold" : "open", owner: "bs14a.g2", scale: hs });
  return push(lerp(1.0, 1.05, E(u / x.dur)), 560, 1150, () => r.outside + r.back + r.front + comb + nora + g1 + g2 + r.light);
}, cap(300));
// ---- 14b L11 the rule: never give it back with your hand
shot("14b", 33.35, 35.75, (u, x) => {
  const T = x.t, p = BS.lightState("night-calm");
  const r = BS.room(K12, T, p), cg = at(K12, -1.03, 3.3), cn = at(K12, -0.64, 3.68), sh = 3 * Math.sin(Math.PI * clamp((u - 0.10) / 0.25));
  const gp = pose("granny", "g14-lean", { key: 1, view: 45, talk: tGran(T) });
  const gr = GR(cg, { ...gp, W: { R: [gp.W.R[0], gp.W.R[1] - sh, gp.W.R[2]], L: [gp.W.L[0], gp.W.L[1] - sh, gp.W.L[2]] } }, T);
  const nr = NO(cn, pose("nora", "n14-fist", { view: -45, key: 1, expr: ["N-listen", u >= 1.6 ? 1 : 0] }), T);
  return push(lerp(1.0, 1.12, E(u / x.dur)), 527, 909, () => r.outside + r.back + gr.svg + nr.svg + r.front + r.light);   // GRANNY_FRONT, as 12
}, cap(300));
// D1 fix 3: the arm comes THROUGH the gap: the hand + a long bare forearm in the room, cut by the gap's right edge (the wall), and in the gap a wet grey cloak cuff with drips.
// wy = the forearm's screen y at the gap, k = px per cm. Draws what lies in the gap too (call between r.back and r.front).
function gapArm(r, handSvg, wy, k, T, o = {}) {
  // Sol r4 (18 / 20b / 21a): the arm comes IN THROUGH THE GAP. The wet grey cloak sleeve fills the gap opening (crack strip, 50-70 px) at the glass bottom, a long thin pale forearm leaves it at the sill top line, runs down onto the
  // sill top and joins the wrist (wx = o.dropsFrom, wy) with no cuff block; the sill is a stone slab (lighter top face, darker front face); soft contact shadow under the palm, the fingers and the forearm; wet drops.
  const c = r.window.crack, id = `bsGa${GID++}`, ink = "#1b1626", P = B.bansheePal("O"), wx = o.dropsFrom ?? 600, gx1 = Math.max(c[1].x, c[2].x), gl = Math.min(c[0].x, c[3].x), gx = (gl + gx1) / 2, yS = 937;
  // the sill: a stone slab, lighter moonlit top face (far edge brightest), darker front face under the near edge, grain + rim lines
  const stone = `<defs><linearGradient id="${id}t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c4b79f"/><stop offset="0.5" stop-color="#a39279"/><stop offset="1" stop-color="#7d6c58"/></linearGradient><linearGradient id="${id}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b4a3d"/><stop offset="1" stop-color="#3a2d27"/></linearGradient></defs>`
    + `<polygon points="677,${yS + 1} -20,923 -421,1343 677,1381" fill="url(#${id}t)" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>`
    + `<polygon points="677,1381 -421,1343 -421,1443 677,1487" fill="url(#${id}f)" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>`
    + `<path d="M677,${yS + 4} L-20,926" stroke="#efe4cf" stroke-width="4" opacity="0.75"/><path d="M677,1378 L-421,1340" stroke="#e1d3bb" stroke-width="3" opacity="0.5"/>`
    + [0.2, 0.42, 0.63, 0.82].map((v, i) => `<path d="M${f1(lerp(677, -330, v))},${f1(lerp(yS + 8, 1330, v))} q${f1(-160 + 40 * i)},${f1(5 - 6 * i)} ${f1(-300 - 20 * i)},${f1(-6)}" stroke="#7d6c58" stroke-width="2" fill="none" opacity="0.5"/>`).join("");
  // the sleeve in the gap: wet grey cloak filling the crack strip from y 740 to the sill line, torn hem, drips
  const sx0 = gl + 4, sx1 = gx1 - 2, sy0 = 740, sy1 = yS + 22;
  let sl = `<polygon points="${f1(sx0)},${sy0} ${f1(sx1)},${sy0} ${f1(sx1)},${f1(sy1 - 6)} ${f1(lerp(sx0, sx1, 0.8))},${f1(sy1 + 8)} ${f1(lerp(sx0, sx1, 0.6))},${f1(sy1 - 4)} ${f1(lerp(sx0, sx1, 0.4))},${f1(sy1 + 10)} ${f1(lerp(sx0, sx1, 0.2))},${f1(sy1 - 2)} ${f1(sx0)},${f1(sy1 + 4)}" fill="#7a8594" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>`
    + `<rect x="${f1(sx0 + 3)}" y="${sy0}" width="${f1((sx1 - sx0) * 0.3)}" height="${sy1 - sy0 - 8}" fill="#9aa6b6" opacity="0.55"/><rect x="${f1(sx1 - (sx1 - sx0) * 0.3)}" y="${sy0}" width="${f1((sx1 - sx0) * 0.3 - 2)}" height="${sy1 - sy0 - 8}" fill="#4b5368" opacity="0.7"/>`
    + [0.35, 0.65].map((v) => `<path d="M${f1(lerp(sx0, sx1, v))},${sy0 + 10} q4,${f1((sy1 - sy0) / 2)} 0,${sy1 - sy0 - 24}" stroke="#3b4258" stroke-width="2.4" fill="none" opacity="0.7"/>`).join("")
    + [0.25, 0.55, 0.8].map((v, i) => `<ellipse cx="${f1(lerp(sx0, sx1, v))}" cy="${f1(sy0 + 40 + 55 * i + 20 * frac(T * 0.9 + i * 0.37))}" rx="3.2" ry="5.5" fill="#dcecff" opacity="0.85" stroke="#8fb2e0" stroke-width="1.2"/>`).join("");
  // the forearm: down from the sleeve at the sill line, a bend, then along the sill to the wrist; pale, thin, wet highlight
  const c2x = Math.min(gx - 10, wx + 70), d = `M${f1(gx)},${yS + 12} C${f1(gx - 2)},${f1(lerp(yS, wy, 0.7))} ${f1(c2x)},${f1(wy)} ${f1(wx + 8)},${f1(wy)}`;
  const arm = `<path d="${d}" fill="none" stroke="${ink}" stroke-width="47" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${P.skin}" stroke-width="40" stroke-linecap="round"/>`
    + `<path d="${d}" fill="none" stroke="${P.skinS}" stroke-width="10" stroke-linecap="round" opacity="0.5" transform="translate(7,9)"/><path d="${d}" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity="0.55" transform="translate(-9,-7)"/>`;
  // soft contact shadows on the stone: under the forearm and under the palm and fingers
  const sh = `<path d="${d}" fill="none" stroke="#1a1226" stroke-width="44" stroke-linecap="round" opacity="0.28" transform="translate(10,20)"/><ellipse cx="${f1(wx - 205)}" cy="${f1(wy + 26)}" rx="225" ry="34" fill="#1a1226" opacity="0.30"/><ellipse cx="${f1(wx - 270)}" cy="${f1(wy + 32)}" rx="150" ry="20" fill="#1a1226" opacity="0.2"/>`;
  const drops = [0, 1, 2, 3].map((i) => `<ellipse cx="${f1(wx - 60 - 85 * i)}" cy="${f1(wy + (i % 2 ? 22 : -18))}" rx="4" ry="5.5" fill="#e8f2ff" opacity="0.85" stroke="#9fb4d8" stroke-width="1.2"/>`).join("");
  const dripY = [0.2, 0.6].map((v, i) => `<ellipse cx="${f1(gx + 6 - 10 * i)}" cy="${f1(yS + 40 + 90 * v + 30 * frac(T * 0.8 + i * 0.5))}" rx="3.4" ry="5.2" fill="#dcecff" opacity="0.8"/>`).join("");
  const clip = `<clipPath id="${id}"><polygon points="${f1(gl)},240 ${f1(gx1)},240 ${f1(gx1)},1500 -2000,1500 -2000,${yS - 1} ${f1(gl)},${yS - 1}"/></clipPath>`;
  if (o.part === "stone") return stone;
  return `${o.part === "arm" ? "" : stone}${clip}<g clip-path="url(#${id})">${sh}${sl}${arm}${handSvg}${drops}${dripY}</g>`;
}
// ---- 15a three knocks on the glass
const K15a = { x: 2.2, y: 1.1, z: 3.62, yaw: 90, f: 1430, h0: 956 };
shot("15a", 35.75, 36.55, (u, x) => {
  const T = x.t, p = BS.lightState("night-calm");
  const r = BS.room(K15a, T, p);
  // D1 fix 3: the hand knocks high on the pane (nail at (430, 800)), fingers up-left, the long forearm runs back behind the screen-right stile (the frame hides it, never a wrist in the room)
  const d = Math.min(...[0.08, 0.36, 0.64].map((t0) => clamp((Math.abs(u - (t0 + 1 / 30)) - 1 / 60) / 0.12))), AN = -65;
  const rot = (v, dg) => { const c = Math.cos(dg * Math.PI / 180), sn = Math.sin(dg * Math.PI / 180); return [v[0] * c - v[1] * sn, v[0] * sn + v[1] * c]; };
  const off = rot(rot([-65, -248], -28), AN), nail = { x: 430, y: 800 }, wr = { x: nail.x - off[0], y: nail.y - off[1] };
  const L = Math.hypot(wr.x - nail.x, wr.y - nail.y), ux = (wr.x - nail.x) / L, uy = (wr.y - nail.y) / L;
  const hx = wr.x + ux * 132 * d, hy = wr.y + uy * 132 * d;
  const hand = B.bansheeHand({ pose: "BH8", light: "G", ts: -1, fore: 40, sleeve: false, ang: AN, k: 22, x: hx, y: hy, owner: "bs15a" });
  const drops = [0, 1, 2].map((i) => `<ellipse cx="${f1(hx + 90 + 70 * i)}" cy="${f1(hy - 10 - 10 * i)}" rx="6" ry="8" fill="#e8f2ff" opacity="0.85" stroke="#9fb4d8" stroke-width="1.2"/>`).join("");
  return r.outside + apClip(r, hand.svg + drops) + r.back + r.front + r.light;
}, NOCAP);
// ---- 15b both jump; the cups rattle
const K15b = { x: 0.9, y: 1.05, z: 1.6, yaw: -33.25, f: 1496, h0: 1038 };
shot("15b", 36.55, 37.20, (u, x) => {
  const T = x.t, p = BS.lightState("night-calm");
  const r = BS.room(K15b, T, { ...p, rattle: tr([[0, 1], [0.6, 0]], u) }), cg = at(K15b, -1.03, 3.3), cn0 = at(K15b, -0.45, 3.0), cn = { ...cn0, x: cn0.x + 400 }, sn = E(u / 0.1);   // Sol r2 item 10 (15b): Nora is offset to the right so Granny's head and upper body show in the jump
  const gp = pose("granny", "g14-lean", { key: 1, expr: "G-jump" });
  const gr = GR(cg, { ...gp, headTurn: lerp(0, 40, sn), W: { R: [lerp(-4, -14, sn), lerp(68, 62, sn), lerp(40, 10, sn)], L: gp.W.L } }, T);
  const nr = NO(cn, pose("nora", "n15-jump", { headTurn: 55 * Math.min(1, u / 0.1) * (u < 0.1 ? 1 : 1 - 0.0), hairSwing: 24 }), T);
  return r.outside + r.back + gr.svg + nr.svg + r.front + r.light;
}, NOCAP);
// ---- 16 L12 Granny grabs the iron tongs and thrusts them into the fire
const K16 = { x: 0.3, y: 1.05, z: 2.6, yaw: -42.7, f: 1876, h0: 849 };
shot("16", 37.20, 39.60, (u, x) => {
  const T = x.t, p = BS.lightState("night-calm");
  const r = BS.room(K16, T, { ...p, fire: 1, gutter: 0, sparks: tr([[1.0, 0.001], [1.8, 1]], u) }), cg = at(K16, -1.3, 4.0), g0 = B.GRANNY_POSES["g16-hearth"];
  // Sol r1 item 1: she leans to the tongs and her fist meets the handle by u 0.20 (W solved so the hold point lands on the handle, 10 % down from its top); 3 frames closed grip; then the tongs move WITH the hand
  const WG = [14.3, 68, 60], LG = 55, W0 = [-5, 60, 30], rc = E((u - 0.05) / 0.28), jab = E((u - 0.90) / 0.4), tw = u >= 0.9 && u < 1.3 ? 20 * Math.sin(2 * Math.PI * (u - 0.9) / 0.4) : 0;
  const lift = E((u - 0.33) / 0.45), lean = u < 0.33 ? LG * rc : lerp(LG, 45, E((u - 0.33) / 0.6));
  const wr = u < 0.33 ? [lerp(W0[0], WG[0], rc), lerp(W0[1], WG[1], rc), lerp(W0[2], WG[2], rc)] : [lerp(WG[0], -5, lift), lerp(WG[1], 38, lift), lerp(WG[2], 50, lift) + 20 * jab];
  const gr = GR(cg, pose("granny", "g16-hearth", { key: 1, lean, headTurn: -40 * E((u - 1.4) / 0.3), expr: "G-quick", under: { L: true }, W: { R: wr, L: [8, 74, 12] }, HA: { R: tw }, prop: { R: { ...g0.prop.R, svg: " " } } }), T);
  const st = r.slots.tongs, turf = at(K16, -1.6, 4.65, 0.30), kk = st.s / 100;
  let tongs = "";
  if (u < 0.33) tongs = tongsStand(r, T);   // Sol r2 item 7: the bend eases over 0.28 s (8+ frames) from u 0.05, the tongs lift only after the hand has them (u 0.33)
  else {
    const hd = gr.A.R.hold ?? gr.A.R, w = E((u - 0.3) / 0.6), L = 62 * kk, d0 = [-4 * kk, 62 * kk], n0 = Math.hypot(d0[0], d0[1]), a0 = Math.atan2(d0[1] / n0, d0[0] / n0), aT = Math.atan2(turf.y - hd.y, turf.x - hd.x), an = lerp(a0, aT, w), ux = Math.cos(an), uy = Math.sin(an);
    tongs = ironTongs(hd.x - ux * 0.10 * L, hd.y - uy * 0.10 * L, hd.x + ux * 0.90 * L, hd.y + uy * 0.90 * L, kk, { heat: tr([[1.0, 0], [2.4, 1]], u), spread: lerp(1.8, 2.2, w) - 0.8 * jab, sparks: u > 1.0 ? clamp((u - 1.0) / 0.9) : 0 });
  }
  return push(lerp(1.0, 1.06, E(u / x.dur)), 560, 1150, () => r.outside + r.back + tongs + gr.svg + r.front + r.light);
}, cap(330));
// ---- 17 the latch lifts BY ITSELF; the window creaks open; the candle blows out; the crying stops
const K17 = { x: 1.6, y: 1.25, z: 3.5, yaw: 75.82, f: 1671, h0: 809 };
shot("17", 39.60, 41.70, (u, x) => {
  const T = x.t, p = BS.lightState(u < 1.2 ? "night-calm" : "night-threat");
  const r = BS.room(K17, T, { ...p, latch: tr([[0, 0], [0.3, 1]], u), open: tr([[0.3, 0], [0.9, 0.25]], u), lean: tr([[0.9, 0], [1.2, 1]], u), candle: u < 1.2 ? 1 : 0, smoke: tr([[1.2, 0], [2.1, 1]], u), breath: clamp((u - 0.9) / 0.4) });
  let lock = "";
  if (u >= 1.3 && u <= 2.0) {
    const c = r.window.crack, gx = (c[0].x + c[3].x) / 2, gy = (c[0].y + c[3].y) / 2 + 100;
    lock = B.bansheeLocks({ from: [[c[3].x, c[3].y - 160], [c[3].x, c[3].y]], dir: [-1, 0], n: 1, reach: 8 * Math.sin(Math.PI * (u - 1.3) / 0.7), len: 40, k: 17, light: "O", t: T }).svg;
  }
  return push(lerp(1.0, 1.05, E(u / x.dur)), 878, 877, () => r.outside + r.back + lock + r.front + r.light);
}, NOCAP);
// ---- 18 long white fingers curl in through the gap and feel along the sill toward Nora's bed
const K18 = { x: 2.05, y: 1.55, z: 3.6, yaw: 88.24, f: 975, h0: 307 };
// Sol r1 item 3: at K18 the sill top recedes along the wall (its back edge runs (18,1008) -> (640,1124): slope 0.187 = 10.6 deg). The arm lies ON the sill top: 55 px in front of that edge at the gap (y 1181 at x 677), rotated 10.8 deg about the gap, clipped at the gap's right edge.
const YG = 1200, ROT18 = 0, palmAt = (dx) => ({ x: 600 + dx, y: YG });   // Sol r4 (18/20b/21a): the wrist lies on the sill top at y 1200; the forearm comes down from the gap (gapArm)
shot("18", 41.70, 43.70, (u, x) => {
  const T = x.t, p = BS.lightState("night-threat");
  const r = BS.room(K18, T, { ...p, open: 0.25, latch: 1 });
  // gap (643, 936), sill foot (643, 980); the palm lies on the sill, fingers to screen-left (ang -90)
  const reach = 90 * (E((u - 1.0) / 0.25) + E((u - 1.25) / 0.25) + E((u - 1.5) / 0.3)), lobes = [0, 1, 2].map((i) => 1.5 * 15 * Math.sin(Math.PI * clamp(((u - 1.0) % 0.25) / 0.25 + 0.0 - 0.1 * i)));
  const tap = Math.max(Math.sin(Math.PI * clamp((u - 1.80) / 0.1)), Math.sin(Math.PI * clamp((u - 1.90) / 0.1))) * 0.6;
  let hand, wx, wyy;
  if (u < 0.7) { wx = lerp(680, 600, E(u / 0.7)); wyy = lerp(1010, YG, E(u / 0.7)); /* Sol r4: the wrist comes down out of the gap onto the sill (never slides in across the jamb) */ hand = B.bansheeHand({ pose: "BH2", light: "O", ts: -1, sleeve: false, k: 15, ang: -90, x: wx, y: wyy, fore: 0, curl: [E((u - 0.4) / 0.3), E((u - 0.45) / 0.3), E((u - 0.5) / 0.3)].map((v) => 0.6 * v), owner: "bs18a" }); }
  else { wx = 600 - reach; wyy = YG + 7 * E((u - 0.7) / 0.3); hand = B.bansheeHand({ pose: "BH3", light: "O", ts: -1, sleeve: false, k: 15, ang: -90, x: wx, y: wyy, fore: 0, lift: lobes.map((v) => v / 15), curl: [tap, 0, 0], owner: "bs18b" }); }
  return push(lerp(1.0, 1.03, E(u / x.dur)), 640, 940, () => r.outside + r.back + gapArm(r, hand.svg, wyy, 15, T, { dropsFrom: wx, rot: ROT18 }) + r.front + r.light);
}, NOCAP);
// the iron tongs with the comb at their tips: tips at (tx, ty), pointing along (dx, dy); k px per cm
const tongsAt = (tx, ty, dx, dy, k, o = {}) => {
  const ang = Math.atan2(dx, -dy) * 180 / Math.PI, L = 58 * k;   // arms run +y in their own frame: rotate(180) points the tips up the screen
  const bx = tx - dx * L, by = ty - dy * L;
  return `<g transform="translate(${f2(bx)},${f2(by)}) rotate(${f2(180 + ang)}) scale(${k})">${B.tongs({ state: "whole", heat: o.heat ?? 0.6, squeeze: o.squeeze ?? 1, light: "W" })}</g>`
    + (o.comb === false ? "" : `<g transform="translate(${f2(tx)},${f2(ty)}) rotate(${f2(ang - 90)}) scale(${k})">${B.silverComb({ light: "W", hairs: "white", hairLen: o.hairLen ?? 14, reach: 0.2 })}</g>`);
};
// ---- 19 Granny pushes the glowing tongs into Nora's hands; they clamp the comb at the tip
const K19 = { x: 0.4, y: 1.15, z: 1.5, yaw: 32.39, f: 1579, h0: 820 };
shot("19", 43.70, 45.90, (u, x) => {
  const T = x.t, p = BS.lightState("night-threat");
  const r = BS.room(K19, T, p), cg = at(K19, 0.85, 2.5), cn = at(K19, 1.3, 2.7), dip = 4 * E((u - 1.65) / 0.1) * 1;
  const gp = pose("granny", "g19-stoop", { key: -1, prop: {}, lean: 25, talk: tGran(T), hip: [0, -4, -6], H: { R: u < 1.6 ? "hold" : "open", L: u < 1.6 ? "grip" : "open" }, W: { R: [-6, 82 + (u > 1.6 ? 3 * E((u - 1.6) / 0.6) : 0), 36], L: [6, 80 + (u > 1.6 ? 3 * E((u - 1.6) / 0.6) : 0), 36] } });
  const gr = GR(cg, gp, T);
  const np = pose("nora", "n19-tongs", { key: -1, W: { R: [-5, 90 - dip, 34], L: [4, 80 - dip, 34] }, expr: "N-brave" });
  np.prop = { R: { ...np.prop.R, o: { heat: 0.8, squeeze: E((u - 0.9) / 0.4) } } };
  const nr = NO(cn, np, T);
  // Sol r1 item 1 (19): the comb comes down between the open jaws from u 0.5 (no pop at 0.9), the jaws close on it u 0.90-1.30; the frame is panned left (dx -815, scale 1.04-1.08) so both jaws + the comb are inside with >= 60 px, comb >= 120 px wide
  const hold = nr.A.R.hold ?? nr.A.R, ci = E((u - 0.5) / 0.4), comb = u >= 0.5 ? `<g transform="translate(${f2(hold.x + 56 * cn.k)},${f2(hold.y + 30 * (1 - 0.5 * E((u - 0.9) / 0.4)) - 6 * cn.k * (1 - ci))}) rotate(0) scale(${f2(cn.k)})">${B.silverComb({ light: "W", hairs: "white", hairLen: 22 })}</g>` : "";
  return cam(lerp(1.04, 1.08, E(u / x.dur)), 540, 960, -815, 0, () => r.outside + r.back + r.front + gr.svg + nr.svg + comb + r.light);
}, cap(280));
// ---- 20a Nora inches toward the window, arms out straight, the comb shaking at the tips
const K20a = { x: 1.55, y: 1, z: 1, yaw: 11.83, f: 1311, h0: 1045 };
shot("20a", 45.90, 47.30, (u, x) => {
  const T = x.t, p = BS.lightState("night-threat");
  // Sol r1 item 4 (20a): weight goes onto the front foot (hip shifts, u 0-0.15) BEFORE the torso moves (D 0 -> 8 cm u 0.10-0.50, again 0.80-1.30); both feet stay locked to the floor
  // while it does; the back foot lifts only after (swing u 0.50-0.70) and lands beside the front foot; no scissor
  const r = BS.room(K20a, T, p), D = (uu) => 8 * E((uu - 0.10) / 0.40) + 8 * E((uu - 0.80) / 0.50), nX = 1.45 + D(u) / 100, nZ = 2.75 + 0.03 * (E((u - 0.10) / 0.4) + E((u - 0.8) / 0.5)) / 2;
  const cn = at(K20a, nX, nZ), gu = u - 0.133, g1 = E(gu / 0.5), g2 = E((gu - 0.8) / 0.5), cg = at(K20a, 1.45 + 0.08 * g1 + 0.08 * g2 - 0.30, nZ - 0.12);
  const A0 = pose("nora", "n20-inch", { key: -1 }), fe = gaitFeet(u, D, { R: 17, L: -17 }, [{ foot: "L", s0: 0.50, s1: 0.70, land: -1, lift: 6 }], { lat: 7 });
  const np = { ...A0, hip: [-1.5 * E(u / 0.15) * (1 - E((u - 0.7) / 0.2)), 0, 0], legs: { R: { A: fe.R }, L: { A: fe.L, out: 70 } } };
  np.prop = { R: { ...A0.prop.R, o: { heat: 0.6 } } };
  const gr = GR(cg, pose("granny", "g20-behind", { key: -1 }), T);
  const nr = NO(cn, np, T), hold = nr.A.R.hold ?? nr.A.R, sh = 1.5 * cn.k * Math.sin(2 * Math.PI * 6 * T);
  const comb = `<g transform="translate(${f2(hold.x + 56 * cn.k)},${f2(hold.y + sh)}) scale(${f2(cn.k)})">${B.silverComb({ light: "W", hairs: "white", hairLen: 22 })}</g>`;
  return cam(lerp(0.96, 0.88, E(u / x.dur)), 540, 848, -(60 + 70 * E(u / x.dur)), 0, () => r.outside + r.back + r.front + gr.svg + nr.svg + comb + r.light);   // Sol r2 item 11 (20a): pan left so the tong tips and the comb stay inside the frame to the cut
}, NOCAP);
// ---- 20b the hand lies open on the sill, waiting; the comb comes to it
shot("20b", 47.30, 48.42, (u, x) => {
  const T = x.t, p = BS.lightState("night-threat");
  const r = BS.room(K18, T, { ...p, open: 0.25, latch: 1 });
  const rip = [0, 1, 2].map((i) => Math.sin(Math.PI * clamp((u - 0.6 - i * 0.04) / 0.27)) * 0.5);
  const hand = B.bansheeHand({ pose: "BH4", light: "O", ts: -1, fore: 0, sleeve: false, k: 15, ang: -90, x: 600, y: YG, curl: rip, owner: "bs20b" });
  const e = u / 1.12, pa = palmAt(0), tx = lerp(477, pa.x - 100, e), ty = lerp(1700, pa.y + 30, e), tg = 1.5 * 15 * Math.sin(2 * Math.PI * 6 * T);
  const tg2 = tongsAt(tx + tg * 0.3, ty + tg, 80 / 620, -1, 15, { heat: 0.6 });   // the comb stays in the tong tips (same state in 21a); drawn before the hand so the fingers close over it
  return push(1.03, 640, 940, () => r.outside + r.back + gapArm(r, hand.svg, YG, 15, T, { dropsFrom: 600, part: "stone" }) + tg2 + gapArm(r, hand.svg, YG, 15, T, { dropsFrom: 600, part: "arm" }) + r.front + r.light);
}, NOCAP);
// ---- 21a the hand snaps shut on the comb, faster than anything, and yanks
shot("21a", 48.42, 48.97, (u, x) => {
  const T = x.t, p = BS.lightState("night-threat");
  const op = tr([[0.23, 0.25], [0.33, 0.32]], u), r = BS.room(K18, T, { ...p, open: op, latch: 1 });
  const sn = E((u - 0.13) / 0.10), out = 35 * 15 * E((u - 0.23) / 0.10), shk = u >= 0.13 && u < 0.13 + 4 / 30 ? 6 * Math.sin(u * 120) : 0;
  const hand = B.bansheeHand({ pose: "BH4", snap: sn, light: "O", ts: -1, fore: 0, sleeve: false, k: 15, ang: -90, x: 600 + out * 0.2, y: YG, owner: "bs21a" });
  const pa = palmAt(out * 0.2), pa0 = palmAt(0), tgc = 1.5 * 15 * Math.sin(2 * Math.PI * 6 * T) * (1 - E(u / 0.13));   // the comb stays clamped in the tong tips across the cut (jaws closed, tips on the palm); the fist then closes over it and the tips follow the fist
  const tg2 = tongsAt(pa.x - 100 + tgc * 0.3 * 0, pa.y + 30 * (1 - E(u / 0.13)), 80 / 620, -1, 15, { heat: 0.6 });   // Sol r4: the comb centre sits on the palm centre at u 0.13, the fingers close over it, the tips follow the fist
  return cam(1.03, 640, 940, shk, 0, () => r.outside + r.back + gapArm(r, hand.svg, YG, 15, T, { dropsFrom: 600 + out * 0.2, part: "stone" }) + tg2 + gapArm(r, hand.svg, YG, 15, T, { dropsFrom: 600 + out * 0.2, part: "arm" }) + r.front + r.light);
}, NOCAP);
// ---- 21b Nora is pulled toward the window; Granny grabs her round the waist
const K21b = { x: 1, y: 1.05, z: 1.3, yaw: 31.5, f: 1309, h0: 970 };
shot("21b", 48.97, 50.07, (u, x) => {
  const T = x.t, p = BS.lightState("night-threat");
  const r = BS.room(K21b, T, { ...p, open: 0.32, latch: 1 }), dX = 0.2 * E((u - 0.1) / 0.2);   // Sol r2 item 3: after the yank both hold position (no backward slide)
  const cn = at(K21b, 2.05 + dX, 2.85), cg = at(K21b, 1.7 + dX, 2.6), shk = u < 0.15 ? 8 * Math.sin(u * 150) : 0;
  const ls = E((u - 0.1) / 0.2), lean = 35 * ls;
  // Sol r1 item 4: heels up, toes SKID on the floor (ankle 7.5 cm, never both feet in the air; the feet lag the body by 15 %); item 4/21b: Granny's hands (W solved) are on Nora's belly, her arm round her waist (drawn over Nora in a circle round the belly)
  const sk = -100 * dX * 0.85;
  const np = pose("nora", "n21-pulled", { key: -1, lean, headNod: -6, hairSwing: -30, legs: { R: { A: [-7, 7.5, 6 + sk] }, L: { A: [7, 7.5, -4 + sk] } } });
  if (u < 0.17) np.prop = { R: { make: "tongs", rot: -90, o: { heat: 0.6 }, bar: 3.2, barFill: "#cfae7c" } }; else np.H = { R: "open", L: "open" };
  const gp = pose("granny", "g21-strain", { key: -1, W: { R: [lerp(-5, 16.4, ls), lerp(92, 86, ls), lerp(38.3, 19, ls)], L: [lerp(-5, 4, ls), lerp(94.6, 86, ls), lerp(29.1, 48.9, ls)] } });
  const gr = GR(cg, gp, T), nr = NO(cn, np, T);
  const g2 = B.granny({ ...gp, x: cg.x, y: cg.y, k: cg.k, t: T, breathe: 1 }, T).svg, bel = { x: cn.x + (17 * Math.sin(lean * Math.PI / 180) + 6) * cn.k, y: cn.y - (68 + 17 * Math.cos(lean * Math.PI / 180)) * cn.k };
  const hold = nr.A.R.hold ?? nr.A.R, fly = u >= 0.17 && u < 0.30 ? `<g opacity="${f2(1 - (u - 0.17) / 0.13)}" transform="translate(${f2(300 * E((u - 0.17) / 0.13))},0)">${tongsAt(hold.x + 58 * cn.k, hold.y, 1, 0, cn.k, { comb: false })}</g>` : "";
  return cam(1, 540, 960, shk, 0, () => r.outside + r.back + r.front + gr.svg + nr.svg + overlayHand(g2, bel.x, bel.y, 95) + fly + r.light);
}, NOCAP);
// ---- 22 one beat: her face in the gap, jaw dropped too far, the scream
const K22 = { x: 2.25, y: 1.22, z: 3.4, yaw: 74.47, f: 1925, h0: 898 };
shot("22", 50.07, 51.12, (u, x) => {
  // D1 fix 4: the K22 sliver (48 px gap) cannot show a face: the director's fallback = bansheeHead wail 1 behind the glass at the F0 scale, the 20 cm gap open (frame-0 window)
  const T = x.t, p = BS.lightState("night-threat");
  const r = BS.room(BS.frame0Cam(1), T, { ...p, open: 0.32, latch: 1, face: false }), w = r.window;
  const wail = u < 0.30 ? 0.5 : u < 0.47 ? lerp(0.5, 1, E((u - 0.30) / 0.17)) : 1 - 0.05 * Math.abs(Math.sin(2 * Math.PI * 8 * u)), drop = 900 * E((u - 0.95) / 0.10);
  const hd = B.bansheeHead({ view: "front", light: "O", body: true, hairLen: 70, k: 21, x: w.face.x, y: w.face.y + drop, lookY: -0.2, look: -0.2, eyeOpen: 1.3, wail, t: T, owner: "bs22" });
  face(w.face.x, w.face.y, 210);
  return push(lerp(1.0, 1.06, E((u - 0.30) / 0.20)), 540, 960, () => r.outside + apClip(r, hd.svg) + r.back + r.front + r.light);
}, NOCAP);
// ---- 23 the tongs drop back inside and clang on the floor: the iron arms crushed flat and twisted
const K23 = { x: 1.75, y: 0.75, z: 1.85, yaw: -5.19, f: 1082, h0: 50 };
shot("23", 51.12, 52.62, (u, x) => {
  const T = x.t, p = BS.lightState("night-threat");
  const r = BS.room(K23, T, p), c3 = at(K23, 1.75, 2.75), k = 12.1;
  const y = u < 0.2 ? lerp(c3.y - 400, c3.y, (u / 0.2) ** 2) : u < 0.3 ? c3.y - 8 * Math.sin(Math.PI * (u - 0.2) / 0.1) : c3.y;
  const tg = `<g transform="translate(${f2(c3.x)},${f2(y)}) rotate(-28) scale(${k},${f2(0.72 * k)})">${B.tongs({ state: "crushed", light: "W", heat: 0, cool: tr([[0.3, 0], [1.5, 0.6]], u), steam: u > 0.4 })}</g>`;
  return push(lerp(1.0, 1.08, E((u - 0.3) / 1.2)), c3.x, c3.y, () => r.outside + r.back + tg + r.front + r.light);
}, NOCAP);
// ---- 24a Nora stares at the crushed tongs
const K24a = { x: 1.1, y: 0.7, z: 2.1, yaw: 41.63, f: 1866, h0: 1248 };
shot("24a", 52.62, 53.42, (u, x) => {
  const T = x.t, p = BS.lightState("night-threat");
  const r = BS.room(K24a, T, p), cn = at(K24a, 1.5, 2.5);
  const nr = NO(cn, pose("nora", "n24-kneel", { key: -1, k: 33, lookY: lerp(0.3, 0.9, E(u / 0.8)), tremble: 0.5, breathe: 0 }), T);
  return push(lerp(1.0, 1.0, E(u / x.dur)), 540, 1062, () => r.outside + r.back + r.front + nr.svg + r.light);
}, NOCAP);
// ---- 24b L14 Nora holds her own small hand over the crushed iron: it is exactly as wide
const K24b = { x: 2.1, y: 0.5, z: 3.05, yaw: -128.81, f: 762, h0: 1010 };
shot("24b", 53.42, 54.67, (u, x) => {
  const T = x.t, p = BS.lightState("night-threat");
  const r = BS.room(K24b, T, p), cn = at(K24b, 1.5, 2.5), ct = at(K24b, 1.68, 2.72);
  const cl = 0, WS = [2.6, 10.9, 14.9], WA = [-9, 22, 10], ez = E(u / 0.4), wr = u < 0.4 ? WS.map((v, i) => lerp(WA[i], v, ez)) : [lerp(WS[0], -4, cl), lerp(WS[1], 90, cl), lerp(WS[2], 12, cl)];
  const nr = NO(cn, pose("nora", "n24-kneel", { view: 20, key: 1, W: { R: wr }, H: { R: cl > 0.4 ? "grip" : "palm" }, expr: ["N-hollow", u >= 1.0 ? 1 : 0] }), T);
  // Sol r1 item 1 (24b): the crushed jaws sit right below her stopped palm (the hand stops at hold (559, 1390) at u 0.4, W solved from the figure; the jaws ~150 px under it), at Nora's own depth (k = hers), drawn over her knees, fully in frame
  const tg = `<g transform="translate(${f2(580)},${f2(1530)}) rotate(-10) scale(${f2(1.9 * cn.k)},${f2(0.6 * cn.k)})">${B.tongs({ state: "crushed", light: "W", heat: 0, cool: 0.6, steam: true })}</g>`;
  return r.outside + r.back + r.front + nr.svg + tg + r.light;   // people after r.front: the set puts the bed's front board in r.front, over anyone standing nearer than the bed
}, cap(290));
// ---- 25a L15 the open window, mist, nothing. Calm
shot("25a", 54.67, 56.85, (u, x) => {
  const T = x.t, p = BS.lightState("relief");
  const r = BS.room(K17, T, { ...p, open: 0.3 + 0.01 * Math.sin(2 * Math.PI * T / 2), latch: 1, mistW: 1, candle: 0 });
  return push(lerp(1.0, 1.06, E(u / x.dur)), 906, 1110, () => r.outside + r.back + r.front + r.light);
}, cap(300));
// ---- 25b L15 Granny hugs Nora; both laugh shakily
const K25b = { x: 0.55, y: 1.25, z: 1.65, yaw: 43.12, f: 1582, h0: 823 };
shot("25b", 56.85, 58.57, (u, x) => {
  const T = x.t, p = BS.lightState("relief");
  const r = BS.room(K25b, T, p), cg = at(K25b, 1.65, 2.85), cn = at(K25b, 1.5, 2.65), sh = u > 0.4 && u < 1.0 ? 0.4 * Math.sin(2 * Math.PI * 4 * (u - 0.4)) : 0;
  // Sol r1 item 8: Granny three-quarter behind Nora (x -60 px, 80 px higher so her head clears Nora's); her far (left) arm over Nora's back, hand on the shoulder blade; her near (right) arm round Nora's waist
  // (drawn over Nora in a circle), then the ear tuck u 1.00-1.60 with the RIGHT hand (W solved: waist -> ear -> waist)
  const gc = { ...cg, x: cg.x - 190, y: cg.y - 120 + sh * cg.k }, tk = E((u - 1.0) / 0.3) * (1 - E((u - 1.3) / 0.3)), WRw = [-7.8, 49, 38.1], WRe = [9.4, 110.5, 9.6];   // Sol r2 items 5/10 (25b): Granny's head beside + above Nora's (x -190, y -120 px), W re-solved: waist hold, round the OUTSIDE to the lock beside Nora's ear
  const gst = pose("granny", "g25-hug", { key: -1, W: { R: WRw.map((v, i) => lerp(v, WRe[i], tk)), L: [15.9, 88.1, 32.4] } });
  const gr = GR(gc, gst, T), nr = NO({ ...cn, y: cn.y - sh * cn.k }, pose("nora", "n25-hug", { key: -1, hairStuck: u < 1.4 ? 1 : 0 }), T);
  const g2 = B.granny({ ...gst, x: gc.x, y: gc.y, k: gc.k, t: T, breathe: 1 }, T).svg, hr = gr.A.R.hold ?? gr.A.R;
  return push(lerp(1.0, 1.04, E(u / x.dur)), 540, 960, () => r.outside + r.back + r.front + gr.svg + nr.svg + overlayHand(g2, hr.x, hr.y, lerp(110, 58, tk)) + r.light);
}, cap(300));
// Sol r1 item 10: the iron drop bar of the casement, enlarged and rim-lit, drawn on top (nothing in front of it). lat 1 = lifted (horizontal), 0 = down in its keeper; len px; pivot = the top of the bar on the sash's screen-right stile
const latchOv = (r, lat, len) => {
  const q = r.window.sash, cr = r.window.crack, bil = (a, b) => { const top = [lerp(q[0].x, q[1].x, a), lerp(q[0].y, q[1].y, a)], bot = [lerp(q[3].x, q[2].x, a), lerp(q[3].y, q[2].y, a)]; return [lerp(top[0], bot[0], b), lerp(top[1], bot[1], b)]; }, pv = cr ? [lerp(cr[0].x, cr[3].x, 0.52) - 7, lerp(cr[0].y, cr[3].y, 0.52)] : bil(0.985, 0.52);   // Sol r2 item 4: the pivot rides the casement's free edge (crack edge while open), never leaves it
  return `<g transform="translate(${f1(pv[0])},${f1(pv[1])}) rotate(${f1(-75 * clamp(lat))})"><rect x="-6" y="-4" width="12" height="${len + 4}" rx="4" fill="#3a2c3c" stroke="#120c18" stroke-width="3"/><path d="M-4,2 L-4,${len - 4}" stroke="#d7e4ff" stroke-width="2.6" stroke-linecap="round" opacity="0.9"/><path d="M-6,${len} q6,12 12,0" fill="none" stroke="#120c18" stroke-width="7" stroke-linecap="round"/><path d="M-5,${len + 1} q5,9 10,0" fill="none" stroke="#3a2c3c" stroke-width="4" stroke-linecap="round"/><circle cx="0" cy="-4" r="6" fill="#4a3a4c" stroke="#120c18" stroke-width="3"/><circle cx="-1.5" cy="-5.5" r="1.8" fill="#e8f0ff"/></g>`;
};
// ---- 26 L16 Granny shuts the window and drops the latch; over her shoulder, far across the field, a pale shape stands still
const K26 = { x: 1.35, y: 1.5, z: 2.3, yaw: 43.88, f: 1844, h0: 595 };
shot("26", 58.57, 60.87, (u, x) => {
  const T = x.t, p = BS.lightState("night-threat");
  const r = BS.room(K26, T, { ...p, open: u < 0.25 ? 0.3 : u < 0.60 ? 0.3 * (1 - E((u - 0.25) / 0.35)) : 0.04 * Math.sin(Math.PI * clamp((u - 0.60) / 0.07)), latch: tr([[0.65, 1], [0.75, 0]], u), faraway: 1, far: [12, 41 + 9] }), cg = at(K26, 1.95, 2.7);
  const gp = pose("granny", "g26-latch", { key: 1, view: 145, headTurn: -15, H: { R: u < 0.3 ? "palm" : "pinch" }, hip: [0, -1.5 * E((u - 1.5) / 0.6), 0] });
  const gr = GR(cg, gp, T);
  // Sol r2 item 4: Granny's hand is on the casement edge and pushes it shut over u 0.25-0.60 (rides the free edge), then the thumb is on the latch as it drops (u 0.65-0.75)
  const cr = r.window.crack, q2 = r.window.sash, fe = cr ? { x: lerp(cr[0].x, cr[3].x, 0.55), y: lerp(cr[0].y, cr[3].y, 0.55) } : { x: lerp(q2[1].x, q2[2].x, 0.55) - 7, y: lerp(q2[1].y, q2[2].y, 0.55) };
  const arrive = E(u / 0.2), tgt = u < 0.6 ? { x: fe.x + 14, y: fe.y + 10 } : { x: fe.x + 4, y: lerp(fe.y + 10, fe.y - 20, E((u - 0.55) / 0.15)) };
  const hnd = armHand({ edge: "right", at: 0.74 }, { x: lerp(tgt.x + 260, tgt.x, arrive), y: lerp(tgt.y + 140, tgt.y, arrive) }, { who: "granny", pose: u < 0.6 ? "open" : "pinch", owner: "bs26.h", scale: 0.55 });
  return push(lerp(1.0, 1.05, E(u / x.dur)), 700, 700, () => r.outside + r.back + r.front + gr.svg + hnd + latchOv(r, tr([[0.65, 1], [0.75, 0]], u), 58) + r.light);
}, cap(300));
// ---- 27 L17 the crying is all round the house now; the fire gutters; Nora protests
const K27 = { x: -0.15, y: 1.1, z: 1.95, yaw: 46.2, f: 1478, h0: 945 };
shot("27", 60.87, 63.32, (u, x) => {
  const T = x.t, p = BS.lightState("night-threat");
  const sh = u >= 0.1 && u <= 0.9 ? { shadowPass: (u - 0.1) / 0.8, shadow: { plane: "back", dir: 1, part: "locks" } } : u >= 1.1 && u <= 1.9 ? { shadowPass: (u - 1.1) / 0.8, shadow: { plane: "right", dir: -1, part: "locks" } } : {};   // Sol r2 item 11: each sweep runs continuously over 0.8 s (24 frames)
  const r = BS.room(K27, T, { ...p, gutter: 1, ...sh }), cn = at(K27, 1.0, 3.3), cg = at(K27, 2.0, 2.95);
  const ht = u < 0.3 ? 25 : u < 0.35 ? 25 : tr([[0.30, 25], [0.35, 60], [0.65, 60], [0.70, -60], [0.95, -60], [1.0, 25]], u);
  // Sol r1 item 4 (27): sitting -> standing in 3 in-between keys over 0.45 s (lean forward, hands push off the knees, knees extend); the feet stay where they were (ankles fixed), no seated/standing swap
  const rs = clamp(u / 0.45), key3 = [0, 0.2, 0.55, 1].map((v) => v), kk = rs < 1 / 3 ? lerp(0, 0.2, E(rs * 3)) : rs < 2 / 3 ? lerp(0.2, 0.55, E(rs * 3 - 1)) : lerp(0.55, 1, E(rs * 3 - 2)), hp = lerp(-46, 0, kk);   // Sol r2 item 6 (27): starts seated ON a stool (hips at its 30 cm top), then rises through the in-betweens; no dip, no jump
  const push2 = Math.sin(Math.PI * Math.min(1, rs * 1.25)), leanN = 10 + 28 * push2, wk = clamp(rs * 1.5);
  const nr = NO(cn, pose("nora", "n27-protest", { key: -1, seated: false, hip: [0, hp, 0], headTurn: ht, talk: tNora(T), lean: leanN, legs: { R: { A: [-7, 4.5, lerp(24, 12, kk)] }, L: { A: [7, 4.5, lerp(24, 12, kk)] } },
    W: { R: [lerp(-12, -14, wk), lerp(46, 68, wk), lerp(26, 20, wk)], L: [lerp(12, 14, wk), lerp(46, 68, wk), lerp(26, 20, wk)] }, H: { R: "open", L: "open" } }), T);
  const gr = GR(cg, pose("granny", "g27-pocket", { key: 1, tremble: 0.3 * (1 - E(u / 1.5)) }), T);
  const stool = BS.WORLD.stool(K27, T, { X: 1.0, Z: 3.3 });
  return push(lerp(1.0, 1.05, E(u / x.dur)), 540, 960, () => r.outside + r.back + r.front + gr.svg + stool + nr.svg + r.light);
}, cap(330));
// ---- 28a L18 Nora goes quiet and looks down at her hands
const K28a = { x: 0, y: 1.05, z: 1.85, yaw: 41.01, f: 1753, h0: 985 };
shot("28a", 63.32, 64.87, (u, x) => {
  const T = x.t, p = BS.lightState("night-threat");
  const r = BS.room(K28a, T, p), cn = at(K28a, 1.0, 3.0), hr = E(u / 0.6);
  const nr = NO(cn, pose("nora", "n28-dread", { key: -1, headNod: 25 * E((u - 0.3) / 0.7), expr: u < 0.5 ? "N-protest" : "N-dread", W: { R: [lerp(-12, -3, hr), lerp(60, 93, hr), 22], L: [lerp(12, 3, hr), lerp(60, 93, hr), 22] } }), T);
  return push(lerp(1.0, 1.06, E(u / x.dur)), 540, 755, () => r.outside + r.back + r.front + nr.svg + r.light);
}, cap(300));
// ---- 28b L18 the main question lands on her face
const K28b = { x: 0.55, y: 1, z: 2.35, yaw: 34.7, f: 2372, h0: 1680 };
shot("28b", 64.87, 67.02, (u, x) => {
  const T = x.t, p = BS.lightState("night-threat");
  const r = BS.room(K28b, T, p), cn = at(K28b, 1.0, 3.0);
  const nr = NO(cn, pose("nora", "n28-dread", { key: -1, lookY: 0.9, hairSwing: -10 + 3 * Math.sin(Math.PI * u), blink: Math.max(0, 1 - Math.abs(u - 1.267) / 0.067) }), T);
  return push(lerp(1.0, 1.05, E(u / x.dur)), 540, 930, () => r.outside + r.back + r.front + nr.svg + r.light);
}, cap(300));
// ---- 29 L19 close: her palms, red marks where she gripped the comb all day
const K29 = { x: 1, y: 1.2, z: 3, yaw: 33.69, f: 379, h0: 160 };
shot("29", 67.02, 69.02, (u, x) => {
  // D1 fix 6: the forearms enter from the bottom corners at +-28 deg (elbows out of frame, gathered nightdress sleeves at the wrists), palms up (Nora's own hand), comb marks in red, the broken tooth's gap in the left row, the tear
  const T = x.t, p = BS.lightState("night-threat"), r = BS.room(K29, T, p), PN = B.PAL.nora("F", "night"), k = 44, ang = 18, X0 = 222;   // Sol r1 item 7 (29): k 52 -> 44, hands 636 px apart (were 510), ang 24 -> 18: palms >= 40 px apart, each thumb stays on its own palm's inner edge (no crossing)
  const hand = (X, Y, own) => B.noraFist({ x: X, y: Y, k, light: "F", open: 1, comb: false, pillow: false, palmMarks: 1, armLen: 60, ang, tremble: 0.3, t: T, owner: own });
  const L = hand(X0, 1200, "bs29.L"), R = hand(X0, 1200, "bs29.R");
  const gap = `<g transform="translate(${X0},1200) rotate(${ang}) scale(${k})"><rect x="-0.42" y="-1.62" width="0.44" height="1.2" fill="${PN.skin}"/><path d="M0.1,-0.2 q0.45,0.7 0.1,1.25 q-0.55,-0.6 -0.1,-1.25 Z" fill="#cfe6ff" opacity="0.9"/><path d="M0.12,0.1 q0.1,0.4 0.12,0.7" stroke="#fff" stroke-width="0.07" fill="none" opacity="0.8"/></g>`;
  const pl = `<g transform="translate(${f2(1.5 * Math.sin(2 * Math.PI * 6 * T))},${f2(1.2 * Math.cos(2 * Math.PI * 7.8 * T))})">${L.svg}${gap}<g transform="translate(1080,0) scale(-1,1)">${R.svg}</g></g>`;
  return push(lerp(1.0, 1.05, E(u / x.dur)), 540, 1150, () => r.outside + r.back + r.front + pl + r.light);
}, cap(300));
// ---- 30 her face presses against the glass again, raw red eyes fixed on Nora
const K30 = { x: -0.45, y: 1.75, z: 1.9, yaw: 58.22, f: 4948, h0: -42 };
shot("30", 69.02, 71.32, (u, x) => {
  const T = x.t, p = BS.lightState("night-threat");
  const r = BS.room(K30, T, { ...p, fog: 0.2 }), cn = at(K30, 0.95, 2.95);
  const rec = u < 0.27 ? 1 : 1 - E((u - 0.27) / 0.8), press = E((u - 1.07) / 0.2), gl = u < 0.27 ? 0 : 0.6 * E((u - 0.27) / 0.8);
  const her0 = glassHer(r, T, { op: u < 0.27 ? 0.25 : 0.25 + 0.75 * E((u - 0.27) / 0.8), wail: 0, fog: lerp(0.15, 0.75, press), hairSpread: tr([[0, 0.2], [2.3, 1.0]], u), tear: u < 1.3 ? [-1, -1] : [0.95 * E((u - 1.3) / 1.0), -1], her: { press, recede: rec, tendrils: true, glassLight: gl, lookY: -0.2, look: 0.4, expr: "B-watch" } });
  // Sol r1 item 9 (30): pressed, not pasted: hair + shoulders sit behind the glass, the lower edge fades into hair and mist over 160 px (soft mask, no hard line), the glass fog grows round her mouth with the press (fog 0.15 -> 0.75)
  const wf = r.window.face, gid = `bsM30${GID++}`, her = `<defs><linearGradient id="${gid}g" gradientUnits="userSpaceOnUse" x1="0" y1="${f1(wf.y + 130)}" x2="0" y2="${f1(wf.y + 300)}"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="${gid}m" maskUnits="userSpaceOnUse" x="-100" y="-100" width="1300" height="2100"><rect x="-100" y="-100" width="1300" height="2100" fill="url(#${gid}g)"/></mask></defs><g mask="url(#${gid}m)"><g transform="translate(${f1(wf.x)},${f1(wf.y)}) scale(${f2(1 + 0.08 * E((u - 1.0) / 0.2))}) translate(${f1(-wf.x)},${f1(-wf.y)})">${her0}</g></g>`
    + apClip(r, `<ellipse cx="${f1(wf.x)}" cy="${f1(wf.y + 300)}" rx="340" ry="120" fill="url(#bsFog)" opacity="${f2(0.55 + 0.25 * press)}"/>`)
    + apClip(r, `<ellipse cx="${f1(wf.x)}" cy="${f1(wf.y + 70)}" rx="150" ry="100" fill="url(#bsFog)" opacity="${f2(0.6 * press)}"/>`);   // Sol r2 item 9: she comes forward (+8 % over 6 frames), then the fog blooms round the mouth
  const nr = NO(cn, pose("nora", "n30-caught", { view: 150, key: -1 }), T);
  // FALLBACK: at K30 room() draws the window wall without the window (no hole, no glass), so the aperture is filled with the night view and a frame stroke
  // Sol r2 item 9: no flat blue rectangle: the pane has a night sky + mist gradient, a diagonal glass reflection band and a warm fire reflection over it, the mullions on top
  const ab = (() => { const q = r.window.aperture, xs = q.map((v) => v.x), ys = q.map((v) => v.y); return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }; })(), aw = ab.x1 - ab.x0, ah = ab.y1 - ab.y0;
  const ap = `<defs><linearGradient id="bsK30g" gradientUnits="userSpaceOnUse" x1="0" y1="${f1(ab.y0)}" x2="0" y2="${f1(ab.y1)}"><stop offset="0" stop-color="#0e1438"/><stop offset="0.55" stop-color="#26346e"/><stop offset="0.8" stop-color="#4a5c98"/><stop offset="1" stop-color="#6c7eb0"/></linearGradient><radialGradient id="bsK30f"><stop offset="0" stop-color="#ffb061" stop-opacity="0.55"/><stop offset="1" stop-color="#ff9a3a" stop-opacity="0"/></radialGradient></defs><clipPath id="bsK30"><path d="${r.window.clip}"/></clipPath><g clip-path="url(#bsK30)"><rect x="${f1(ab.x0)}" y="${f1(ab.y0)}" width="${f1(aw)}" height="${f1(ah)}" fill="url(#bsK30g)"/><polygon points="${f1(ab.x0 + aw * 0.1)},${f1(ab.y0)} ${f1(ab.x0 + aw * 0.28)},${f1(ab.y0)} ${f1(ab.x0 + aw * 0.55)},${f1(ab.y1)} ${f1(ab.x0 + aw * 0.37)},${f1(ab.y1)}" fill="#dfe9ff" opacity="0.10"/><ellipse cx="${f1(ab.x0 + aw * 0.22)}" cy="${f1(ab.y0 + ah * 0.78)}" rx="${f1(aw * 0.35)}" ry="${f1(ah * 0.2)}" fill="url(#bsK30f)"/><path d="M${f1(ab.x0 + aw / 2)},${f1(ab.y0)} V${f1(ab.y1)} M${f1(ab.x0)},${f1(ab.y0 + ah * 0.33)} H${f1(ab.x1)}" stroke="#2a1a20" stroke-width="8" opacity="0.55"/></g><path d="${r.window.clip}" fill="none" stroke="#3a2a2c" stroke-width="18"/>`;
  return push(lerp(1.0, 1.06, E(u / 1.83)), 700, 641, () => r.outside + r.back + ap + her + nr.svg + r.front + r.light);
}, NOCAP);
// ---- 31a L20 her eyes slide PAST Nora to the chair by the fire
const K31a = { x: 2.1, y: 1.2, z: 3.8, yaw: 90, f: 1875, h0: 900 };
shot("31a", 71.32, 72.47, (u, x) => {
  const T = x.t, p = BS.lightState("night-threat");
  const r = BS.room(K31a, T, p), e = E((u - 0.10) / 0.47);
  const her = glassHer(r, T, { wail: 0, fog: 0.15, hairSpread: 1, her: { press: 1, hairDrift: 0.3, glassLight: 0.6, look: lerp(0.6, 0.08, e), lookY: lerp(-0.1, -0.15, e), lowerUp: 0.1 * e, headTilt: lerp(-12, -6, E((u - 0.57) / 0.4)) } });
  return r.outside + her + r.back + r.front + r.light;
}, cap(290));
// ---- 31b L20 Nora follows her gaze to Granny
const K31b = { x: 2.25, y: 1.2, z: 3.3, yaw: -105.44, f: 3096, h0: 1115 };
shot("31b", 72.47, 73.42, (u, x) => {
  const T = x.t, p = BS.lightState("night-threat");
  const r = BS.room(K31b, T, p), cn = at(K31b, 0.95, 2.95);
  const nr = NO(cn, pose("nora", "n30-caught", { view: 10, key: 1, expr: ["N-caught", u >= 0.5 ? 1 : 0], look: lerp(0.4, 0.9, E(u / 0.2)), headTurn: 45 * E((u - 0.2) / 0.4) }), T);
  return r.outside + r.back + r.front + nr.svg + r.light;
}, cap(300));
// ---- 32 Granny in her chair, very calm, slowly unbinding her long grey plait
shot("32", 73.42, 75.47, (u, x) => {
  const T = x.t, p = BS.lightState("night-threat");
  const r = BS.room(K10, T, { ...p, gutter: 0, rock: 3 * Math.sin(2 * Math.PI * T / 3) }), c3 = at(K10, -1.03, 3.3);
  const w = u >= 0.9 ? 8 * Math.sin(2 * Math.PI * u / 0.56) : 0;
  const gr = GR(c3, pose("granny", "g32-unbind", { key: 1, unbind: 0.6 * E((u - 0.4) / 1.65), W: { R: [-5, 70 + (u < 0.4 ? 6 * E(u / 0.4) : u < 0.9 ? 6 : w), 24], L: [4, 60 + (u < 0.4 ? 8 * E(u / 0.4) : u < 0.9 ? 8 : -w), 20] }, H: { R: u >= 0.4 && u < 0.9 ? "hold" : "pinch" } }), T);
  return push(lerp(1.0, 1.08, E(u / x.dur)), 276, 956, () => r.outside + r.back + tongsAbsent + gr.svg + r.front + r.light);
}, NOCAP);
const tongsAbsent = "";
// ---- 33 L21 Granny smiles at Nora and takes out her own old wooden comb
shot("33", 75.47, 77.92, (u, x) => {
  const T = x.t, p = BS.lightState("night-threat");
  const r = BS.room(K11a, T, p), c3 = at(K11a, -1.03, 3.3);
  const pk = E((u - 1.0) / 0.6), out = E((u - 1.6) / 0.6), wr = u < 1.6 ? [lerp(-6, -9, pk), lerp(74, 54, pk), lerp(24, 10, pk)] : [lerp(-9, -6, out), lerp(54, 74, out), lerp(10, 24, out)];
  const gp = pose("granny", "g33-comb", { key: 1, unbind: 0.6 + 0.4 * E(u / 2.3), plaitSwing: 6 * Math.sin(2 * Math.PI * u / 1.6), headTurn: 30 + (u >= 0.4 && u < 1.2 ? 8 * Math.sin(2 * Math.PI * (u - 0.4) / 0.8) : 0), talk: tGran(T), W: { R: wr }, H: { R: u < 1.6 ? "pinch" : "hold" } });
  if (u < 1.6) gp.prop = {}; else gp.prop = { R: { ...B.GRANNY_POSES["g33-comb"].prop.R, thread: 10 } };
  const gr = GR(c3, gp, T);
  return push(lerp(1.0, 1.04, E(u / x.dur)), 470, 834, () => r.outside + r.back + gr.svg + r.front + r.light);
}, cap(330));
// ---- 34a L22 Granny combs her grey hair
const K34a = { x: 0.3, y: 1.05, z: 2.2, yaw: -47.51, f: 1972, h0: 820 };
const stroke34 = (u) => u < 1.4 ? tr([[0, 0], [0.8, 0.57], [0.9, 0.57], [1.4, 1]], u) : 1;
shot("34a", 77.92, 79.87, (u, x) => {
  const T = x.t, p = BS.lightState("night-threat");
  const r = BS.room(K34a, T, p), c3 = at(K34a, -1.03, 3.3), s = stroke34(u), lift = E((u - 1.4) / 0.5);
  // Sol r1 item 7 (34a): the comb starts AT the hair above the ear (never over eye or cheek: the face is on the screen-right of the head) and strokes down the lock to the lap; the free hand
  // closes round the lock the whole time (grip, W solved for hold points head -70, +150 px); both hands + the comb are drawn again over the chair rail (clipped circles)
  const WS = [-21.8, 103.3, 18.5], WM = [-15.4, 93.5, 13.9], WE = [-21, 88.3, 19.3], WL = [-3.7, 76.9, 12.5];   // Sol r2 item 8 (34a): W solved for hold points head+(-100,+30) -> (-95,+120) -> (-90,+200) (the lock's left edge beside the ear, never across eye or cheek); free hand round the lock at head+(-85,+270)
  const w0 = s < 0.57 ? WS.map((v, i) => lerp(v, WM[i], s / 0.57)) : WM.map((v, i) => lerp(v, WE[i], (s - 0.57) / 0.43)), wr2 = w0.map((v, i) => lerp(v, WS[i], lift));
  const gst = pose("granny", "g34-combing", { key: 1, W: { R: wr2, L: WL }, H: { R: "hold", L: "grip" }, talk: tGran(T), hairComb: { at: lerp(0.15, 0.75, s), smooth: 1 - lift }, prop: { R: { make: "woodenComb", rot: 20 + 40 * lift, off: [-0.5, 1.0] } } });
  const gr = GR(c3, gst, T), g2 = B.granny({ ...gst, x: c3.x, y: c3.y, k: c3.k, t: T, breathe: 1 }, T).svg, hr = gr.A.R.hold ?? gr.A.R, hl = gr.A.L.hold ?? gr.A.L;
  return push(lerp(1.0, 1.04, E(u / x.dur)), 540, 960, () => r.outside + r.back + gr.svg + r.front + overlayHand(g2, gr.A.head.x - 40, gr.A.head.y + 290, 200) + overlayHand(g2, hr.x, hr.y, 120) + overlayHand(g2, hl.x, hl.y, 100) + r.light);   // the sleeve and the lock are drawn in front of the chair rail
}, cap(330));
// ---- 34b L22 at the window the Banshee combs hers with the silver comb: the same stroke (match cut)
const K34b = { x: 1.9, y: 1.25, z: 3.8, yaw: 90, f: 1330, h0: 838 };
shot("34b", 79.87, 81.52, (u, x) => {
  const T = x.t, p = BS.lightState("night-threat");
  const r = BS.room(K34b, T, p), s = stroke34(u), lift = E((u - 1.4) / 0.25);
  const her = glassHer(r, T, { wail: 0.15, fog: 0.1, hairSpread: 0.6, her: { press: 0, recede: 0.35, glassLight: 0.5, headTilt: 10, look: 0.1, lookY: -0.15, expr: "B-keen" },
    after: (w, q) => B.bansheeCombing({ x: q.cx, y: q.cy, k: q.k, recede: 0.35, headTilt: 10, stroke: s, smooth: 1 - lift, side: -1, yOff: 8, comb: { light: "G", hairs: "white" }, light: "G", glassLight: 0.5, t: T, owner: "bs34b" }).svg });
  return push(lerp(1.0, 1.04, E(u / x.dur)), 540, 960, () => r.outside + her + r.back + r.front + r.light);
}, cap(330));
// ---- 35a L23 Nora runs and grabs Granny's hand
const K35a = { x: 0.95, y: 1.1, z: 1.6, yaw: -43.88, f: 1579, h0: 948 };
shot("35a", 81.52, 82.75, (u, x) => {
  const T = x.t, p = BS.lightState("night-threat");
  const r = BS.room(K35a, T, p), cg = at(K35a, -1.03, 3.3), q = clamp(u / 0.5), p0 = at(K35a, 0.7, 2.6), p1 = at(K35a, -0.7, 3.2);
  const c3 = { x: lerp(p0.x, p1.x, q), y: lerp(p0.y, p1.y, q), k: lerp(p0.k, p1.k, q) };
  // Sol r1 item 4 (35a): two planted steps (L u 0-0.20, R u 0.22-0.42, 152 cm of path in 0.5 s), then the drop to kneeling over 0.4 s: the REAR knee (L) first (u 0.5-0.7), then the front one (0.7-0.9); no skid after the stop
  const D = (uu) => 152 * clamp(uu / 0.5), fe = gaitFeet(u, D, { R: 38, L: -38 }, [{ foot: "L", s0: 0, s1: 0.20, land: 38, lift: 14 }, { foot: "R", s0: 0.22, s1: 0.42, land: 38, lift: 14 }], { lat: 6 });
  const A = pose("nora", "n35-run", { key: -1 }), Bp = mirrorPose(A), kn = pose("nora", "n24-kneel", { key: -1, expr: "N-no", light: "E" }), k1 = E((u - 0.5) / 0.2), k2 = E((u - 0.7) / 0.2);
  let st;
  if (u < 0.5) { const sw = clamp(0.5 + (fe.R[2] - fe.L[2]) / 90), g = lerpPose(Bp, A, E(sw)); st = { ...g, W: { R: [-13, 80, lerp(20, -4, E(sw))], L: [13, 76, lerp(-4, 20, E(sw))] }, legs: { R: { A: fe.R }, L: { A: fe.L } } }; }   // Sol r2 item 6: the arms swing against the legs
  else {
    const g = lerpPose(lerpPose(A, kn, E((u - 0.5) / 0.4)), { W: { R: [-3, 60, 25], L: [3, 60, 25] }, H: { R: "grip", L: "grip" } }, E((u - 0.8) / 0.43));
    st = { ...g, seated: true, hip: [0, -48 * E((u - 0.5) / 0.2), -8 * E((u - 0.62) / 0.2)], legs: { R: { A: [-6, 4.5, lerp(fe.R[2], -12, k2)] }, L: { A: [6, 4.5, lerp(fe.L[2], -12, k1)] } } };
  }
  const gr = GR(cg, pose("granny", "g35-hold", { key: 1 }), T), nr = NO(c3, { ...st, key: -1, light: "E" }, T);
  return r.outside + r.back + r.front + gr.svg + nr.svg + r.light;
}, cap(330));
// ---- 35b L23 Granny holds Nora's hands tight: she is at peace
const K35b = { x: -0.05, y: 1, z: 2.35, yaw: -43.38, f: 1682, h0: 955 };
// Sol r1 item 2: the handhold. overlayHand(svg, cx, cy, r) = the same Granny figure drawn again over Nora, clipped to a circle round the joined hands (her left hand then closes OVER both of Nora's)
const overlayHand = (svg, cx, cy, r) => { const id = `bsOv${GID++}`; return `<clipPath id="${id}"><circle cx="${f1(cx)}" cy="${f1(cy)}" r="${r}"/></clipPath><g clip-path="url(#${id})">${svg}</g>`; };
shot("35b", 82.75, 84.27, (u, x) => {
  const T = x.t, p = BS.lightState("night-threat");
  const r = BS.room(K35b, T, p), cg = at(K35b, -1.03, 3.3), cn = at(K35b, -0.7, 3.2), up = 5 * Math.sin(Math.PI * clamp((u - 1.35) / 0.3) * 0.5 + 0) ;
  // Granny's left hand (W.L solved so its hold point lands on Nora's joined fists at lean 20) closes over both of Nora's; the joined hands lift together by `up`
  const gp = pose("granny", "g35-hold", { key: 1, lean: 20, talk: tGran(T), W: { L: [21.3, 55.3 + up, 33.4] } });
  const gr = GR(cg, gp, T);
  const nr = NO(cn, pose("nora", "n24-kneel", { key: -1, light: "E", expr: ["N-no", 1], W: { R: [-3, 60 + up, 25], L: [3, 60 + up, 25] }, H: { R: "grip", L: "grip" } }), T);
  const hh = nr.A.L.hold ?? nr.A.L, g2 = B.granny({ ...gp, x: cg.x, y: cg.y, k: cg.k, t: T, breathe: 1 }, T).svg;
  return cam(lerp(1.0, 1.04, E(u / x.dur)), 550, 1100, -190, 0, () => r.outside + r.back + r.front + gr.svg + nr.svg + overlayHand(g2, hh.x + 4, hh.y + 8, 92) + r.light);   // panned left 190 px so the joined hands are >= 60 px inside the right edge
}, cap(330));
// ---- 36 L24 one shot, time passing: Nora on the floor holding Granny's hand, the fire burning down, the face at the window never leaving
const K36 = { x: -2.45, y: 1, z: 2.6, yaw: 73.99, f: 1308, h0: 970 };
shot("36", 84.27, 88.17, (u, x) => {
  const T = x.t, p = BS.lightState("night-threat");
  const r = BS.room(K36, T, { ...p, fire: lerp(0.8, 0.15, u / 3.9), gutter: 0, rock: 3 * Math.sin(2 * Math.PI * T / 3) * (1 - u / 3.9) }), cg = at(K36, -1.03, 3.3), cn = at(K36, -0.75, 3.25);
  const her = glassHer(r, T, { wail: 0, fog: 0.2, hairSpread: 0.6, tear: [frac(T / 4), -1], her: { press: 0.4, recede: 0, glassLight: lerp(0.5, 0, u / 3.9), moonRim: u / 3.9, look: -0.3 } });
  // Sol r1 item 2: Granny combs with her RIGHT hand only; her LEFT (W.L solved: hold point on her knee) holds Nora's joined hands the whole shot (they are the same hands as 35b's)
  const WL = [9.8, 47.6, 27.9];
  // Sol r2 item 8 (36): the wooden comb runs along the grey lock beside the ear (W solved as in 34a: head+(-8.7,+2.6) -> (-8.3,+10.5) -> (-7.9,+17.5) cm), never in front of her mouth
  const WSa = [-21.8, 103.3, 18.5], WMa = [-15.5, 93.5, 14], WEa = [-21.1, 88.3, 19.3], WRs = (sp) => sp < 0.5 ? WSa.map((v, i) => lerp(v, WMa[i], sp / 0.5)) : WMa.map((v, i) => lerp(v, WEa[i], (sp - 0.5) / 0.5));
  const A = pose("granny", "g34-combing", { key: 1, W: { R: WRs(Math.abs(Math.sin(Math.PI * u / 1.3))), L: WL }, H: { R: "hold", L: "grip" }, prop: { R: { make: "woodenComb", rot: 20, off: [-0.5, 1.0] } } });
  const b = lerpPose(A, pose("granny", "g34-combing", { key: 1, W: { R: [-6, 34 + 4 * Math.sin(2 * Math.PI * (u - 1.3) / 0.65), 30], L: WL }, H: { R: "hold", L: "grip" }, prop: {} }), E((u - 1.3) / 0.4));
  const g = u < 2.4 ? b : lerpPose(b, pose("granny", "g36-rest", { key: 1, W: { L: WL }, H: { L: "grip" } }), E((u - 2.4) / 0.6));   // Sol r2 item 7 (36): head turn + forearm to Nora's shoulder eased over 18 frames
  const gst = { ...g, expr: u < 1.3 ? "G-fond" : u < 2.6 ? ["G-rest", 0] : ["G-rest", 1] }, gr = GR(cg, gst, T);
  // Nora KNEELS on the flagstones (shins + feet on the floor, upright in (a), bent to Granny's knee in (b) u 1.3-1.7); her joined hands stay on Granny's knee (W solved per lean)
  const kb = E((u - 1.3) / 0.4), ln = lerp(8, 45, kb), Wn = (i, a0, b0) => lerp(a0, b0, kb);
  const nst = pose("nora", "n36-floor", { key: -1, seated: true, hip: [0, -48, -8], legs: { R: { A: [-7, 4.5, -12] }, L: { A: [7, 4.5, -12] } }, expr: u < 1.3 ? "N-guard" : ["N-vigil", u < 2.6 ? 0 : u < 3.25 ? 1 : 2], lean: ln, shawlSlip: u >= 1.3 ? 1 : 0,
    W: { R: [lerp(-24.4, -28.3, kb), lerp(38.7, 35.3, kb), lerp(43.7, 43, kb)], L: [lerp(-16, -14.9, kb), lerp(38, 36, kb), lerp(40.3, 45.8, kb)] }, H: { R: "grip", L: "grip" } });
  const nr = NO(cn, nst, T);
  const g2 = B.granny({ ...gst, x: cg.x, y: cg.y, k: cg.k, t: T, breathe: 1 }, T).svg, hh = nr.A.L.hold ?? nr.A.L;
  return cam(lerp(1.0, 1.03, E(u / x.dur)), 540, 960, 0, -90, () => r.outside + her + r.back + r.front + gr.svg + nr.svg + overlayHand(g2, hh.x + 6, hh.y + 6, 80) + r.light);   // Sol r4 (36): pulled back and lowered so Nora's knees, shins and the floor line are in frame (the zoom-in is gone)
}, cap(330));
// ---- 37 Nora's eyes close; behind her the face leaves the glass... and the latch lifts by itself
const K37 = { x: -2.2, y: 0.75, z: 3, yaw: 83.19, f: 2879, h0: 1150 };
shot("37", 88.17, 90.42, (u, x) => {
  const T = x.t, p = BS.lightState("embers");
  const r = BS.room(K37, T, { ...p, latch: tr([[1.85, 0], [2.25, 1]], u), fog: tr([[1.0, 0.5], [2.25, 0.2]], u) }), cn = at(K37, -0.75, 3.25), cg = at(K37, -1.03, 3.3);
  const pw = (() => { const g = r.window.glass, xs = g.map((q) => q.x); return Math.max(...xs) - Math.min(...xs); })();
  const her = glassHer(r, T, { wail: 0, fog: 0.2, hairSpread: 0.6, dx: pw * E((u - 0.30) / 0.9), her: { press: lerp(0.4, 0, E(u / 0.6)), glassLight: 0, moonRim: 1 } });
  const gr = GR(cg, pose("granny", "g36-rest", { key: 1, light: "E" }), T), nr = NO(cn, pose("nora", "n37-asleep", { key: -1, light: "E", hip: [0, -61 - 2 * E(u / 0.3), 0] }), T);
  return push(lerp(1.0, 1.25, E((u - 1.2) / 1.05)), 564, 895, () => r.outside + her + r.back + r.front + gr.svg + nr.svg + latchOv(r, tr([[1.85, 0], [2.25, 1]], u), 74) + r.light);   // the latch (>= 70 px, rim-lit) is drawn over everything: nothing in front of it, it lifts over 0.4 s
}, NOCAP);
// ---- 38a L25 morning: Nora wakes on the floor; her hand is empty
const K38a = { x: -0.2, y: 0.6, z: 2.5, yaw: -39.87, f: 1567, h0: 690 };
shot("38a", 90.42, 91.42, (u, x) => {
  const T = x.t, p = BS.lightState("morning");
  const r = BS.room(K38a, T, p), cn = at(K38a, -0.8, 3.2);
  const nr = NO(cn, { pose: "n38-wake", light: "M", expr: ["N-wake", u < 0.6 ? 0 : 1], grip: E((u - 0.30) / 0.30), lift: E((u - 0.60) / 0.40), palmMarks: 0.2 }, T);
  return r.outside + r.back + r.front + nr.svg + r.light;   // Sol r1 item 7 (38a): her forearm and shoulder are drawn IN FRONT of the chair's front leg (nothing threaded through the frame)
}, cap(330));
// ---- 38b L25 Granny's chair rocks, empty; her shawl folded on it
const K38b = { x: 0.4, y: 1.05, z: 2, yaw: -45, f: 1810, h0: 800 };
shot("38b", 91.42, 92.87, (u, x) => {
  const T = x.t, p = BS.lightState("morning");
  const r = BS.room(K38b, T, { ...p, empty: true, rock: 3 * Math.sin(2 * Math.PI * T / 1.6) * (1 - u / 2), sun: 1, dust: 1 });
  return push(lerp(1.0, 1.05, E(u / x.dur)), 540, 1304, () => r.outside + r.back + r.front + r.light);
}, cap(330));
// ---- 39a L26 slow push to the windowsill: the silver comb lies there
const K39a = { x: 1.7, y: 1.4, z: 3.75, yaw: 91.64, f: 1155, h0: 749 };
shot("39a", 92.87, 95.07, (u, x) => {
  const T = x.t, p = BS.lightState("morning");
  const r = BS.room(K39a, T, p), sc = r.slots.comb, k = sc.s / 100;
  const comb = `<g transform="translate(${f2(sc.x)},${f2(sc.y)}) rotate(-8) scale(${f2(k)},${f2(0.33 * k)})">${B.silverComb({ light: "M", hairs: "grey", hairLen: 30, glint: 0.5 + 0 * E((u - 0.6) / 0.8) })}</g>`;
  return push(lerp(1.0, 1.10, E(u / x.dur)), sc.x, sc.y, () => r.outside + r.back + comb + r.front + r.light);
}, cap(330));
// ---- 39b L26 the comb is full of Granny's GREY hair: the payoff
const K39b = { x: 2.45, y: 1.6, z: 3.7, yaw: 90, f: 990, h0: -595 };
shot("39b", 95.07, 97.07, (u, x) => {
  const T = x.t, p = BS.lightState("morning");
  const r = BS.room(K39b, T, p), k = 30;
  const comb = `<g transform="translate(540,1100) scale(${k},${f2(0.87 * k)})">${B.silverComb({ light: "M", hairs: "grey", hairLen: 30, glint: 0.5, sparkle: Math.max(0, 1 - Math.abs(u - 0.4) / 0.1), reach: 0.2 })}</g>`;
  return push(lerp(1.0, 1.03, E(u / x.dur)), 540, 1100, () => r.outside + r.back + comb + r.front + r.light);
}, cap(330));
// ---- 40 L27 YOU: a modern street at night, wet pavement, your feet walking home under a streetlight
const C40 = { x: 3.2, y: 0.5, z: 30, yaw: 180, f: 1500, h0: 1030 };
shot("40", 97.07, 99.62, (u, x) => {
  const T = x.t; BS.mood(0);
  // Sol r1 item 4 (40): 0.7 m per step (1.4 m/s, a step every 0.5 s): the camera travels with the walker, so the pavement, kerb, reflections and puddles scroll past; each shoe is PLANTED for 62 % of its 1.0 s cycle and
  // slides back down the frame at the pavement's speed at its depth (32.5 cm of shoe-space = 520 px in 0.62 s), then swings forward 0.38 s, lifted; no swap of positions
  const c = { ...C40, z: C40.z - 1.4 * u, h0: 1030 + 3 * Math.sin(2 * Math.PI * 2 * T) }, r = BS.street(c, T, { walking: true });
  const fyl = (off) => { const ph = frac(u / 1.0 + off); return ph < 0.62 ? [lerp(-20, 12.5, ph / 0.62), 0] : [lerp(12.5, -20, E((ph - 0.62) / 0.38)), Math.sin(Math.PI * (ph - 0.62) / 0.38)]; };
  const fl = fyl(0), fr = fyl(0.5);
  // Sol r2 item 6 (40): the shoes roll: heel strike +15 deg on the landing, rolling to toe-off -20 deg at the end of the stance; on the swing the toe drops from -20 and the heel leads to +15 (the knee bends in the lift)
  const rl = (off) => { const ph = frac(u / 1.0 + off); return ph < 0.62 ? lerp(15, -20, E(ph / 0.62)) : lerp(-20, 15, E((ph - 0.62) / 0.38)); };
  const ft = B.feet({ x: 540, y: 1700, k: 16, fy: [fl[0], fr[0]], lift: [fl[1], fr[1]], rot: [rl(0), rl(0.5)] });
  return r.back + ft.svg + r.front + r.light;
}, cap(330));
// ---- 41 L28 a silver comb with long white hair on the pavement; your feet stop
shot("41", 99.62, 101.32, (u, x) => {
  const T = x.t; BS.mood(0);
  const r = BS.street(BS.CAM.streetClose, T, { hair: 1, stop: 1 }), sc = r.slots.comb;
  const comb = `<g transform="translate(540,1500) scale(30)">${B.silverComb({ light: "W", hairs: "white", hairLen: 30, wet: 1, glint: 0.5, reach: u > 0.4 ? 0.15 * Math.sin(Math.PI * (u - 0.4) / 0.6) : 0 })}</g>`;
  const ft = B.feet({ fy: [0, 0], k: 30, x: 540, y: tr([[0, 2750], [0.35, 2020]], u) });   // Sol r2 item 6 (41): both shoes enter together, side by side, and stop behind the hair (drawn before the comb)
  return r.back + ft.svg + comb + r.front + r.light;
}, cap(330));
// ---- 42 hard cut: far down the street, behind you, a woman starts to cry
shot("42", 101.32, 103.82, (u, x) => {
  const T = x.t; BS.mood(0);
  const r = BS.street(BS.CAM.street, T, { far: 1 }), fr = r.slots.far;
  const b = B.bansheeFar({ x: fr.x, y: fr.y, k: 1.07, t: T, hairDrift: tr([[0, 0.6], [2.5, 1]], u), headTurn: 20 * E((u - 2.0) / 0.5), owner: "bs42" });
  return push(lerp(1.0, 1.08, E(u / x.dur)), 576, 1090, () => r.back + b.svg + r.front + r.light);
}, NOCAP);

// ---------------------------------------------------------------- timeline checks
for (let i = 1; i < SHOTS.length; i++) if (Math.abs(SHOTS[i].at - SHOTS[i - 1].end) > 1e-9) throw new Error("timeline gap at " + SHOTS[i].id);
if (SHOTS[0].at !== 0 || Math.abs(SHOTS[SHOTS.length - 1].end - DUR) > 1e-9) throw new Error("timeline does not cover 0 - DUR");
