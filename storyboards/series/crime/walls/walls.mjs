// SomeOnesCrime ep 5, The boy in the walls, ROUGH DRAFT 1. Full-episode board: timeline from the voice files, 22 lines, 27 shots (SHOTS.md),
// word-by-word captions in the upper third. Built exactly like the closet woman (cl.mjs): LINE/GAP timeline, framing()/STD shots that
// never stop moving, parts(t) -> {pic, cap}, TIMELINE, DUR. Renderer: wl-render.mjs, mix: wl-mix.mjs, one command: wl-make.sh.
// Builder only: framings, actions and cues come from SHOTS.md; where it was unclear the simplest reading is marked "READ:".
// The picture itself comes from tools/svg2d/lib/crime-walls.mjs (WL.shot(id, u, t, over, which)); this file only times it.
import { readFileSync, existsSync } from "node:fs";
import { DEPTH_DEFS, n, lerp, clamp, setInk, g } from "../../../../tools/svg2d/lib/oldcel.mjs";
import * as WL from "../../../../tools/svg2d/lib/crime-walls.mjs";
import { align, phrases, captionSvg } from "../../../../tools/svg2d/lib/captions.mjs";
export const W = 1080, H = 1920, FPS = 30;
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;
const VO = "out/wl-voice", SPEC = JSON.parse(readFileSync("storyboards/series/crime/walls/lines.json", "utf8"));
const KEY = /^(walls?|closet|boy|face|painted|hatchet|knocking|missing|toilet|died|slammed|forced|ran|gone|window|ketchup|still|find|come|gun|spaces|seventeen|bail|killed|lucky|inside|here|children|walls)$/i;   // READ: the scary / plot words of this script

// ---------------------------------------------------------------- voice: durations + word times
function wavDur(p) {
  const b = readFileSync(p); let o = 12, byteRate = 88200, sz = 0;
  while (o < b.length - 8) { const id = b.toString("ascii", o, o + 4), s = b.readUInt32LE(o + 4); if (id === "fmt ") byteRate = b.readUInt32LE(o + 16); if (id === "data") { sz = Math.min(s, b.length - o - 8); break; } o += 8 + s + (s & 1); }
  return sz / byteRate;
}
export const LINE = Object.fromEntries(SPEC.lines.map(([id, who, text]) => [id, { id, who, text }]));
export const ORDER = SPEC.lines.map((l) => l[0]);
for (const ln of Object.values(LINE)) {
  const ws = ln.text.split(/\s+/), has = existsSync(`${VO}/${ln.id}.wav`), hw = existsSync(`${VO}/${ln.id}.words.json`);
  ln.real = has && hw;
  ln.len = has ? wavDur(`${VO}/${ln.id}.wav`) : ws.length / 2.9;
  if (hw) { const heard = JSON.parse(readFileSync(`${VO}/${ln.id}.words.json`, "utf8")); ln.words = align(ws, heard); ln.len = Math.min(ln.len, heard[heard.length - 1][2] + 0.2); }   // trailing silence of a take overlaps the next line (no audio is cut)
  else ln.words = ws.map((w, i) => [w, i * ln.len / ws.length, (i + 0.9) * ln.len / ws.length]);
  ln.phrases = phrases(ln.words, ln.text, autoCap(ln.text));
}
const GAP = Object.fromEntries(ORDER.map((id) => [id, 0.25]));
GAP.L02 = 0.05;                       // hook (L01+L02) done fast
GAP.L04 = 1.2;                        // the kitchen calm after L03 holds (the viewer must feel the calm)
GAP.L08 = 0.6;                        // calm beat
GAP.L09 = 1.0;                        // silence + held breath before the closet
GAP.L11 = 0.5;                        // after the sting
GAP.L13 = 0.5;                        // dead cut after "ran"
GAP.L16 = 1.4;                        // the quiet daylight return holds before the smear
GAP.L20 = 0.5;
GAP.L22 = 0.5;
{ let prev = null; for (const id of ORDER) { const ln = LINE[id]; ln.at = prev ? prev.at + prev.len + GAP[id] : 0.05; ln.end = ln.at + ln.len; prev = ln; } }
export const LINES_AT = Object.fromEntries(ORDER.map((id) => [id, +LINE[id].at.toFixed(3)]));
const nw = (w) => w.toLowerCase().replace(/[^a-z0-9']/g, "");
// absolute time of the word matching re in line id (k-th match), start or end; falls back to 50 % of the line
export const wordT = (id, re, k = 0, end = false) => { const ln = LINE[id], xs = ln.words.filter((q) => re.test(nw(q[0]))); const x = xs[k] || xs[0]; return ln.at + (x ? x[end ? 2 : 1] : ln.len * 0.5); };
export const DUR = +(LINE.L22.at + LINE.L22.words[LINE.L22.words.length - 1][2] + 0.15).toFixed(2);   // S22: hard cut to black 0.15 s after the last word of L22

// ---------------------------------------------------------------- tools
const ease = (a) => { a = clamp(a); return a * a * (3 - 2 * a); };
const glide = (a) => { a = clamp(a); return lerp(a, a * a * (3 - 2 * a), 0.6); };   // smoothstep blended with linear: eased, never stops dead
const ramp = (t, a, b) => clamp((t - a) / Math.max(1e-6, b - a));
const PI = Math.PI;

// ---------------------------------------------------------------- framings: ONE continuous push per shot
// Sol r1 (FIX 21-24, 34-36): the old per-cut punch-ins (a new zoom + pivot every 2-4 s inside one shot) were one-frame camera jumps.
// Now each shot is one eased push: the zoom grows smoothly from o.z[0] to o.z[1] around one fixed pivot (never a jump, never a pull back, so
// from L09 on it only grows too), the preset camera path runs linearly over the whole shot (u = rel / d). The ease keeps 60 % of the
// linear speed at both ends, so the last 0.3 s of every shot still moves.
const PIV = [540, 1000];
const zEnd = (d) => 1 + clamp(0.035 * d, 0.08, 0.22);
function framing(c, o = {}) {
  const rel = c.t - c.at, r = clamp(rel / Math.max(1e-6, c.d)), zz = o.z || [1, zEnd(c.d)];
  const z = zz[0] + (zz[1] - zz[0]) * lerp(r, ease(r), 0.4);
  return { i: 0, n: 1, q: r, uu: r * (o.uMax ?? 1), z, piv: o.piv || PIV, pan: o.pan ? [o.pan[0] * lerp(r, ease(r), 0.4), o.pan[1] * lerp(r, ease(r), 0.4)] : [0, 0] };
}
const zoomed = (svg, fr) => (fr.z > 1.0005 || fr.pan[0] || fr.pan[1] ? g(svg, { x: fr.piv[0] + fr.pan[0], y: fr.piv[1] + fr.pan[1], sx: fr.z, sy: fr.z, px: fr.piv[0], py: fr.piv[1] }) : svg);
// standard shot: over(c, fr) -> option overrides for WL.shot(id, uu, t, over, which)
const STD = (id, over = () => ({}), o = {}) => (c) => { const fr = framing(c, o); return zoomed(WL.shot(id, fr.uu, c.t, over(c, fr) || {}, o.which || null), fr); };

// ---------------------------------------------------------------- shots. fn(c) -> svg body (c.t abs, c.u since shot, c.d shot length, c.at/c.end abs)
const SHOTS = [];
const shot = (id, first, fn, o = {}) => SHOTS.push({ id, first, fn, ...o });
const T0 = (c) => c.t - c.at;                                       // seconds since the shot started
const std = (id, first, start, over, o = {}) => shot(id, first, STD(id, over, o), { start, capX: o.capX, capY: o.capY, capWrap: o.capWrap });

// S01 FRAME 0 (L01): the closet gap, the painted face in it; the preset widens the gap a finger at t 0.4-0.9 (c.t is abs, the shot starts at 0)
// FIX 11: S01-S02 captions sit in clear wall space (right of the closet gap, higher): x 640, y 235 (the boy's face is x 350-650, y 390+)
std("S01", "L01", () => 0, undefined, { capX: 640, capY: 235 });
// S02 (L02): push past her pillow onto the wall; the knot hole goes dark (preset default, u 0.42..0.78)
// FIX 19 (Sol r2): the preset camera, run on past u 0.77, drives into the girl's bed and she (pillow + head) is culled in one frame (a pop). So S02 ends
// on a clean cut at the word "their" to S02b: a tighter insert on the knot hole (own camera, no sleeper in frame), pushing in until S03.
const S02B_AT = () => wordT("L02", /^their$/, 0) - 0.05, lerpv = (a, b, v) => a.map((x, i) => x + (b[i] - x) * v);
std("S02", "L02", () => LINE.L02.at - 0.1, undefined, { capX: 640, capY: 235, uMax: 0.745 });
shot("S02b", "L02", (c) => { const fr = framing(c, { z: [1, 1.05] });
  const cam = { C: lerpv([-1.45, 1.3, 2.7], [-1.62, 1.31, 2.95], fr.uu), T: [-2, 1.3, 3.2], f3: 1500 + 500 * fr.uu };
  return zoomed(WL.shot("S02", 0.8, c.t, { cam, knot: 0 }, null), fr); }, { start: S02B_AT, capX: 640, capY: 235 });
// S03 (L03 + the held calm of GAP.L04): the kitchen glide, burnt toast, the vent low on the wall, the cat on the porch roof
std("S03", "L03", () => LINE.L03.at - 0.15);
// S04 (L04): push down to the vent; the pale shape for 2 frames (preset default)
std("S04", "L04", () => LINE.L04.at - 0.15);
// S05 a-d (L05): one sub-shot per event word: TV / Food / toilet, then the empty hatchet hook (the plant) at the end of L05
// READ: S05c opens on "Someone", S05d on the end of "used" and holds over the 0.25 s gap into "And" (S06 starts on "night"), so the plant lasts ~0.9 s
std("S05a", "L05", () => wordT("L05", /^tv$/, 0) - 0.1);
std("S05b", "L05", () => wordT("L05", /^food$/, 0) - 0.1);
// FIX 27: S05c holds until "toilet" has been said + 0.3 s; S05d (the empty pegboard) gets its own 0.9 s hold; S06 starts after it (inside L06)
const TOILET_END = () => wordT("L05", /^toilet$/, 0, true) + 0.3;
std("S05c", "L05", () => wordT("L05", /^someone$/, 0) - 0.1);
std("S05d", "L05", TOILET_END);
// S06 (L06): slow orbit at bed height; plaster dust from the crack at "knocking" (preset: on at u > 0.55)
// READ: starts after the pegboard hold (FIX 27), i.e. a little into L06. FIX 33: the dust starts on the word "knocking" (module key dust = (u, t) -> 0..1,
// t absolute); S06 opens after that word has begun, so the dust ramps in over 0.35 s from the first frame (module has no dustAt key; dust is the one it has)
// Sol r2 FIX 13: S06 cuts in ON "knocking" (the pegboard hold is then ~0.68 s); FIX 17: the L05 caption (the "toilet." chunk) ends 2 frames before S05d starts (CAPEND below)
const DUST_AT = () => wordT("L06", /^knocking$/, 0);
std("S06", "L06", DUST_AT, (c) => ({ dust: ramp(c.t, DUST_AT(), DUST_AT() + 0.2) }));
std("S07", "L07", () => LINE.L07.at - 0.15);
std("S08", "L08", () => LINE.L08.at - 0.15);
// S09 (L09): starts 0.9 s before the voice so the silence + held breath sit on the closet door
// FIX 24: the push pivots on the father's side (right) so he does not slide off the right edge
std("S09", "L09", () => LINE.L09.at - 0.9, undefined, { piv: [800, 1000], z: [1, 1.1] });
// S10 (L10, THE MOMENT): the door swings, the painted face + the hatchet; S10b on "His hatchet": the red mark on the handle (the plant payoff)
// READ: S10b opens on "his" (the word before the second "hatchet"), so the match close-up sits on "His hatchet"
// FIX 14: tiny push + a rightward pan that grows with the rise, so the whole hatchet head stays in frame
std("S10", "L10", () => LINE.L10.at - 0.15, undefined, { pan: [130, 0], z: [1, 1.02] });
std("S10b", "L10", () => wordT("L10", /^his$/, 0) - 0.05);
std("S11", "L11", () => LINE.L11.at - 0.15);
// S12a on "slammed"; S12b from "fifteen" (the sill, the drop, the run) to the end of L12 + the dead cut
std("S12a", "L12", () => wordT("L12", /^slammed$/, 0) - 0.1);
std("S12b", "L12", () => wordT("L12", /^(fifteen|15)/, 0) - 0.1);
std("S13", "L13", () => LINE.L13.at - 0.15);
std("S14", "L14", () => LINE.L14.at - 0.15);
std("S15", "L15", () => LINE.L15.at - 0.15);   // holds over the 1.4 s quiet before L16
// FIX 9/12: the whole message is on the wall from the first frame (smear: 1; the designer reveals it by light); the push ends smaller so all four lines stay phone-safe
std("S16", "L16", () => LINE.L16.at - 0.15, () => ({ smear: 1 }), { z: [1, 1.0], uMax: 0.85 });
// Sol r2 FIX 25: the boy's head rises to y 210 here, so the L17 captions go to the clear wallpaper on the right, higher, in narrow rows
std("S17", "L17", () => LINE.L17.at - 0.15, undefined, { capX: 760, capY: 235, capWrap: 11 });
std("S18", "L18", () => LINE.L18.at - 0.15);
std("S19", "L19", () => LINE.L19.at - 0.15);
std("S20", "L20", () => LINE.L20.at - 0.15);
// FIX 29: S21 opens on L21's first word, so "two children were killed" stays on S20 (the other house)
std("S21", "L21", () => LINE.L21.at);
// S22 (L22): the closet gap as frame 0, empty; HARD CUT to black 0.15 s after the last word
std("S22", "L22", () => LINE.L22.at - 0.15);

// captions in short phrases (max 4 words, break after , . ? ! ...)
function autoCap(text) { const w = text.split(/\s+/), out = []; let cur = []; for (const x of w) { cur.push(x); if (cur.length >= 4 || /[,.?!]$/.test(x) || /^…$/.test(x)) { out.push(cur.join(" ")); cur = []; } } if (cur.length) out.push(cur.join(" ")); return out.join("|"); }
// ---------------------------------------------------------------- timeline
SHOTS.forEach((s) => { s.at = s.start ? s.start() : LINE[s.first].at - 0.15; });
SHOTS.forEach((s, i) => { s.end = i + 1 < SHOTS.length ? SHOTS[i + 1].at : DUR; s.d = s.end - s.at; });
export const TIMELINE = SHOTS.map(({ id, first, at, end }) => ({ id, first, at, end }));
const shotAt = (t) => { let s = SHOTS[0]; for (const q of SHOTS) if (t >= q.at) s = q; return s; };

// ---------------------------------------------------------------- captions: upper third, word by word
const OPT = { key: KEY, keyColor: "#ffc04a", maxFs: 74, width: 940, wrapAt: 19, reveal: true };
const CAPEND = { L05: () => TOILET_END() - 2 / FPS };
const lineAtTime = (t) => { let k = null; ORDER.forEach((id, i) => { const ln = LINE[id]; const nxt = i + 1 < ORDER.length ? LINE[ORDER[i + 1]].at - 0.02 : 1e9; if (t >= ln.at - 0.04 && t < Math.min(nxt, ln.end + 0.3, CAPEND[ln.id] ? CAPEND[ln.id]() : 1e9)) k = ln; }); return k; };
function captions(t, y, x = 540, wrapAt = OPT.wrapAt) {
  const ln = lineAtTime(t); if (!ln) return "";
  const u = t - ln.at; let pi = -1; for (let i = 0; i < ln.phrases.length; i++) if (u >= ln.phrases[i].at - 0.04) pi = i;
  return pi < 0 ? "" : captionSvg(ln.phrases, u, { ...OPT, y, x, wrapAt });
}
const frame = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${DEPTH_DEFS}</defs>${inner}`;
export const THROWN = [];
export function parts(time) {
  const t = Math.min(time, DUR - 1e-6), s = shotAt(t); setInk(1);
  // READ: a design-module frame can throw (a degenerate door line). Draw the nearest frame that works (<= 0.3 s away), but LOG every throw
  // ("THROW ..." in the render log) so a silent fallback can be found afterwards: the make script fails on any such line.
  let body = null;
  for (const off of [0, -1, 1, -2, 2, -3, 3, -4, 4, -6, 6, -9, 9]) { const tt = clamp(t + off / FPS, s.at, s.end - 1e-4); try { body = s.fn({ t: tt, u: tt - s.at, d: s.d, at: s.at, end: s.end }); break; } catch (e) { setInk(1); if (off === 0) { const m = `THROW t=${t.toFixed(2)} shot=${s.id}: ${String(e && e.stack || e).split("\n").slice(0, 3).join(" | ")}`; THROWN.push(m); console.log(m); } } }
  if (body == null) throw new Error("no drawable frame near " + t); setInk(1);
  return { pic: frame(body), cap: captions(t, s.capY ?? 330, s.capX ?? 540, s.capWrap ?? OPT.wrapAt), shot: s.id };
}
export const draw = (time) => { const p = parts(time); return p.pic + p.cap + "</svg>"; };
export function probe(time) { const s = shotAt(time), ln = lineAtTime(time); let w = null; if (ln) { const u = time - ln.at; for (const q of ln.words) if (u >= q[1]) w = q[0]; } return { t: time, shot: s.id, shotAt: +s.at.toFixed(2), shotEnd: +s.end.toFixed(2), line: ln?.id ?? null, word: w }; }
