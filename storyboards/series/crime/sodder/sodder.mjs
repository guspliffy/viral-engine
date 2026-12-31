// SomeOnesCrime, The Sodder children, ROUGH DRAFT 1. Full-episode board: timeline from the voice files, 27 lines, 29 shots (SHOTS.md),
// word-by-word captions in the upper third. Built exactly like the boy in the walls (walls.mjs): LINE/GAP timeline, framing()/STD shots that
// never stop moving, parts(t) -> {pic, cap}, TIMELINE, DUR. Renderer: sd-render.mjs, mix: sd-mix.mjs, one command: sd-make.sh.
// Builder only: framings, actions and cues come from SHOTS.md; where it was unclear the simplest reading is marked "READ:".
// The picture itself comes from tools/svg2d/lib/crime-sodder.mjs (SD.shot(id, u, t, over, which)); this file only times it.
import { readFileSync, existsSync } from "node:fs";
import { DEPTH_DEFS, n, lerp, clamp, setInk, g } from "../../../../tools/svg2d/lib/oldcel.mjs";
import { SD } from "../../../../tools/svg2d/lib/crime-sodder.mjs";
import { align, phrases, captionSvg } from "../../../../tools/svg2d/lib/captions.mjs";
export const W = 1080, H = 1920, FPS = 30;
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;
const VO = "out/sd-voice", SPEC = JSON.parse(readFileSync("storyboards/series/crime/sodder/lines.json", "utf8"));
const KEY = /^(fire|burning|dead|never|found|photo|gone|cut|smoke|bone|destroyed|faces|ladder|heard|upstairs|stairs|frozen|ashes|warned|roof|rolled|unlocked|smashed|detective|envelope|phone)$/i;   // READ: the scary / plot words of this script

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
  ln.len = has ? wavDur(`${VO}/${ln.id}.wav`) : ws.length / 2.9;   // READ: no voice file yet -> 2.9 words per second
  if (hw) { const heard = JSON.parse(readFileSync(`${VO}/${ln.id}.words.json`, "utf8")); ln.words = align(ws, heard); ln.len = Math.min(ln.len, heard[heard.length - 1][2] + 0.2); }   // trailing silence of a take overlaps the next line (no audio is cut)
  else ln.words = ws.map((w, i) => [w, i * ln.len / ws.length, (i + 0.9) * ln.len / ws.length]);
  ln.phrases = phrases(ln.words, ln.text, autoCap(ln.text));
}
const GAP = Object.fromEntries(ORDER.map((id) => [id, 0.25]));
GAP.L02 = 0.1; GAP.L03 = 0.1;         // hook L01-L03: tight (0.05-0.15)
GAP.L05 = 0.6;                        // the Christmas Eve calm settles before "Five of them begged"
GAP.L10 = 0.4;                        // after "The kids always locked up."
GAP.L11 = 1.2;                        // the clock-tick calm before the roof bang
GAP.L12 = 0.6;                        // silence after the roll
GAP.L19 = 1.0;                        // dawn calm
GAP.L20 = 0.6;
GAP.L25 = 0.8;                        // the 1960s kitchen after the car
{ let prev = null; for (const id of ORDER) { const ln = LINE[id]; ln.at = prev ? prev.at + prev.len + GAP[id] : 0.05; ln.end = ln.at + ln.len; prev = ln; } }
export const LINES_AT = Object.fromEntries(ORDER.map((id) => [id, +LINE[id].at.toFixed(3)]));
const nw = (w) => w.toLowerCase().replace(/[^a-z0-9']/g, "");
// absolute time of the word matching re in line id (k-th match), start or end; falls back to 50 % of the line
export const wordT = (id, re, k = 0, end = false) => { const ln = LINE[id], xs = ln.words.filter((q) => re.test(nw(q[0]))); const x = xs[k] || xs[0]; return ln.at + (x ? x[end ? 2 : 1] : ln.len * 0.5); };
export const L27_END = LINE.L27.at + LINE.L27.words[LINE.L27.words.length - 1][2];   // the last word of the film ends here
export const DUR = +(L27_END + 0.3 + 0.6 + 0.9).toFixed(2);   // + the caption clearing (0.3) + the portrait insert S27 (0.6) + the match cut S27m (0.9), then hard cut to black   // S27m: hard cut to black 0.15 s after the last word of L27

// ---------------------------------------------------------------- tools
const ease = (a) => { a = clamp(a); return a * a * (3 - 2 * a); };
const ramp = (t, a, b) => clamp((t - a) / Math.max(1e-6, b - a));

// ---------------------------------------------------------------- framings: ONE continuous push per shot
// Same as walls.mjs: the zoom grows smoothly from z[0] to z[1] around one fixed pivot, the preset camera path runs linearly over the whole shot
// (u = rel / d), the ease keeps 60 % of the linear speed at both ends so the last 0.3 s of every shot still moves.
// OPENING RULE (SHOTS.md): in the first 11.5 s of the timeline no shot is longer than 2.8 s. A longer shot is cut into equal pieces (same set,
// the preset path simply continues): every piece after the first re-frames with its own pivot + zoom, so each piece is a new angle. READ: an
// automatic punch-in recut, not a new camera; the director can replace it with a real second camera (`which`) per shot.
const PIV = [540, 1000];
const PIECE = [{ piv: PIV, z0: 1.0 }, { piv: [430, 880], z0: 1.16 }, { piv: [660, 1080], z0: 1.06 }, { piv: [500, 820], z0: 1.2 }];
const zEnd = (d) => 1 + clamp(0.035 * d, 0.08, 0.22);
function framing(c, o = {}) {
  const sat = c.sat ?? c.at, sd = c.sd ?? c.d, R = clamp((c.t - sat) / Math.max(1e-6, sd));       // whole-shot progress (preset path)
  const rel = c.t - c.at, r = clamp(rel / Math.max(1e-6, c.d)), split = (c.n || 1) > 1, P = PIECE[(c.k || 0) % PIECE.length];
  const zz = o.z || [1, zEnd(c.d)], z0 = split ? Math.max(zz[0], P.z0) : zz[0], z1 = split ? z0 + 0.07 : zz[1];
  const z = z0 + (z1 - z0) * lerp(r, ease(r), 0.4), piv = split && c.k ? P.piv : (o.piv || PIV);
  const mv = lerp(R, ease(R), 0.4);
  return { i: 0, n: 1, q: R, uu: R * (o.uMax ?? 1), z, piv, pan: o.pan ? [o.pan[0] * mv, o.pan[1] * mv] : [0, 0] };
}
const zoomed = (svg, fr) => (fr.z > 1.0005 || fr.pan[0] || fr.pan[1] ? g(svg, { x: fr.piv[0] + fr.pan[0], y: fr.piv[1] + fr.pan[1], sx: fr.z, sy: fr.z, px: fr.piv[0], py: fr.piv[1] }) : svg);
// standard shot: over(c, fr) -> option overrides for SD.shot(id, uu, t, over, which)
const STD = (id, over = () => ({}), o = {}) => (c) => { const fr = framing(c, o); return zoomed(SD.shot(id, fr.uu, c.t, over(c, fr) || {}, o.which || null), fr); };

// ---------------------------------------------------------------- shots. fn(c) -> svg body (c.t abs, c.u since shot, c.d shot length, c.at/c.end abs)
const SHOTS = [];
const shot = (id, first, fn, o = {}) => SHOTS.push({ id, first, fn, ...o });
const std = (id, first, start, over, o = {}) => shot(id, first, STD(id, over, o), { start, capX: o.capX, capY: o.capY, capWrap: o.capWrap });
const SHOT_END = (id) => { const i = ORDER.indexOf(id); return i + 1 < ORDER.length ? LINE[ORDER[i + 1]].at - 0.15 : DUR; };
const L = (id, d = 0.15) => () => LINE[id].at - d;                  // starts d s before the first word of line id
const W_ = (id, re, d = 0.05, k = 0) => () => wordT(id, re, k) - d;  // starts d s before the word

// HOOK L01-L03 (tight gaps, a new angle at least every 2.8 s)
std("S01a", "L01", () => 0);                                          // FRAME 0 (Jennie at the phone); the preset moves at 0.3 s
std("S01b", "L01", W_("L01", /^the$/, 0.05), undefined, { capY: 175 });                         // READ: S01b cuts in on "The phone" (the hook split)
std("S02", "L02", L("L02", 0.05));
std("S02b", "L02", W_("L02", /^they$/, 0.05));                        // director: real 2nd angle, the toy truck as the flame reaches it
std("S03", "L03", L("L03", 0.05));
std("S03b", "L03", W_("L03", /^photo$/, 0.05));                       // director: George's face shouting up, orange-lit
std("S04", "L04", L("L04"), undefined, { capY: 175 });                                          // Christmas Eve: Louis's face (the PLANT)
std("S04m", "L04", W_("L04", /^big$/, 0.05));                        // director r1: Marion hands the doll down (her head under the caption band)
std("S04b", "L04", W_("L04", /^new$/, 0.05));                         // director: Betty lifts the doll
std("S05", "L05", L("L05"), undefined, { z: [1, 1.04] });
std("S06", "L06", L("L06"));                                          // director r1: the wall phone close, the bells shaking
std("S06b", "L06", W_("L06", /^the$/, 0.25));                         // then Jennie off the last stair, two steps to it
std("S07", "L07", L("L07"));
// S08 a/b/c, one per item word: light / curtains / door. READ: S08a opens with the line ("Every light"), b on "curtains", c on "door"
std("S08a", "L08", L("L08"));
std("S08b", "L08", W_("L08", /^curtains$/, 0.1));
std("S08c", "L08", W_("L08", /^door$/, 0.1));
std("S09", "L09", L("L09"));
std("S10", "L10", L("L10"));                                          // holds through GAP.L11 (the clock ticks), then "Then something"
std("S11a", "L11", W_("L11", /^hit$/, 0.05));                        // the roof, starts on "hit"
std("S11b", "L11", W_("L11", /^rolled$/, 0.05));                     // back inside on Jennie, starts on "rolled"
std("S12", "L12", L("L12"));
std("S13", "L13", L("L13"), undefined, { z: [1, 1.05] });
std("S14a", "L14", L("L14"), undefined, { z: [1, 1.04] });
std("S14b", "L14", W_("L14", /^the$/, 0.05));                        // "The stairs" (the first "the" of L14)
std("S15", "L15", L("L15"));
std("S16", "L16", L("L16"));                                          // director r1: the two coal trucks in the yard, George running to them
std("S16b", "L16", W_("L16", /^before$/, -0.1));                      // a hand on the starter of the first cab: it shudders and dies
std("S16c", "L16", () => (wordT("L16", /^before$/) + 0.1 + SHOT_END("L16")) / 2);   // the same in the second cab
std("S17", "L17", L("L17"));
std("S18", "L18", L("L18"));
std("S19", "L19", () => LINE.L19.at - 0.5);                           // READ: the dawn arrives 0.5 s before the voice (1.0 s calm GAP.L19)
std("S20", "L20", L("L20"));
std("S21", "L21", L("L21"));
std("S22", "L22", L("L22"));
std("S23", "L23", L("L23"));
std("S24", "L24", L("L24"));
std("S25", "L25", L("L25"), undefined, { z: [1, 1] });
std("S26", "L25", W_("L25", /^young$/, 0.05), (c) => ({ flip: ramp(c.t, LINE.L26.at - 0.1, LINE.L26.at + 0.62) }));   // READ: the face from "young man", flips to the back on "On the back" (L26 start)
std("S27d", "L27", () => LINE.L27.at - 0.02, undefined, { capY: 175, z: [1, 1] });                           // the detective, all of L27: he reads the print, pockets it, walks to his car and is gone (L26's caption has cleared)
std("S27", "L27", () => L27_END + 0.3, undefined, { capY: -400 });                                 // after the last word: the print alone, a push to the eyes (0.6 s)
std("S27m", "L27", () => L27_END + 0.9);                                // the match cut: Louis, 9, on Christmas Eve (0.9 s), then black

// captions in short phrases (max 4 words, break after , . ? ! ...)
function autoCap(text) { const w = text.split(/\s+/), out = []; let cur = []; for (const x of w) { cur.push(x); if (cur.length >= 4 || /[,.?!:]$/.test(x) || /^…$/.test(x)) { out.push(cur.join(" ")); cur = []; } } if (cur.length) out.push(cur.join(" ")); return out.join("|"); }
// ---------------------------------------------------------------- timeline
SHOTS.forEach((s) => { s.at = s.start ? s.start() : LINE[s.first].at - 0.15; });
SHOTS.forEach((s, i) => { s.end = i + 1 < SHOTS.length ? SHOTS[i + 1].at : DUR; s.d = s.end - s.at; });
// opening rule: cut every shot that starts before 11.5 s and is longer than 2.8 s into equal pieces
const PIECES = [], OPEN = 11.5, MAXD = 2.8;
for (const s of SHOTS) {
  const np = s.at < OPEN && s.d > MAXD ? Math.ceil(s.d / MAXD - 1e-9) : 1;
  for (let k = 0; k < np; k++) PIECES.push({ ...s, id: k ? `${s.id}.${k + 1}` : s.id, at: s.at + s.d * k / np, end: s.at + s.d * (k + 1) / np, d: s.d / np, k, n: np, sat: s.at, sd: s.d });
}
export const TIMELINE = PIECES.map(({ id, first, at, end }) => ({ id, first, at, end }));
const shotAt = (t) => { let s = PIECES[0]; for (const q of PIECES) if (t >= q.at) s = q; return s; };

// ---------------------------------------------------------------- captions: upper third, word by word
const OPT = { key: KEY, keyColor: "#ffc04a", maxFs: 74, width: 940, wrapAt: 19, reveal: true };
const lineAtTime = (t) => { let k = null; ORDER.forEach((id, i) => { const ln = LINE[id]; const nxt = i + 1 < ORDER.length ? LINE[ORDER[i + 1]].at - 0.02 : 1e9; if (t >= ln.at - 0.04 && t < Math.min(nxt, ln.end + 0.3)) k = ln; }); return k; };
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
  for (const off of [0, -1, 1, -2, 2, -3, 3, -4, 4, -6, 6, -9, 9]) { const tt = clamp(t + off / FPS, s.at, s.end - 1e-4); try { body = s.fn({ t: tt, u: tt - s.at, d: s.d, at: s.at, end: s.end, k: s.k, n: s.n, sat: s.sat, sd: s.sd }); break; } catch (e) { setInk(1); if (off === 0) { const m = `THROW t=${t.toFixed(2)} shot=${s.id}: ${String(e && e.stack || e).split("\n").slice(0, 3).join(" | ")}`; THROWN.push(m); console.log(m); } } }
  if (body == null) throw new Error("no drawable frame near " + t); setInk(1);
  return { pic: frame(body), cap: captions(t, s.capY ?? 330, s.capX ?? 540, s.capWrap ?? OPT.wrapAt), shot: s.id };
}
export const draw = (time) => { const p = parts(time); return p.pic + p.cap + "</svg>"; };
export function probe(time) { const s = shotAt(time), ln = lineAtTime(time); let w = null; if (ln) { const u = time - ln.at; for (const q of ln.words) if (u >= q[1]) w = q[0]; } return { t: time, shot: s.id, shotAt: +s.at.toFixed(2), shotEnd: +s.end.toFixed(2), line: ln?.id ?? null, word: w }; }
