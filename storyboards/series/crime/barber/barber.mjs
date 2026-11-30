// SomeOnesCrime, The Phantom Barber, ROUGH DRAFT 1. Full-episode board: timeline from the voice files, 18 lines, 27 shots (SHOTS.md),
// word-by-word captions in the upper third. Built exactly like the walls board (walls.mjs): LINE/GAP timeline, framing()/STD shots that
// never stop moving, parts(t) -> {pic, cap}, TIMELINE, DUR. Renderer: bb-render.mjs, mix: bb-mix.mjs, one command: bb-make.sh.
// Builder only: framings, actions and cues come from SHOTS.md; where it was unclear the simplest reading is marked "READ:".
// The picture itself comes from tools/svg2d/lib/crime-barber.mjs (BB.shot(id, u, t, over, which)); this file only times it.
import { readFileSync, existsSync } from "node:fs";
import { DEPTH_DEFS, n, lerp, clamp, setInk, g } from "../../../../tools/svg2d/lib/oldcel.mjs";
import * as BB from "../../../../tools/svg2d/lib/crime-barber.mjs";
import { align, phrases, captionSvg } from "../../../../tools/svg2d/lib/captions.mjs";
export const W = 1080, H = 1920, FPS = 30;
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;
const VO = "out/bb-voice", SPEC = JSON.parse(readFileSync("storyboards/series/crime/barber/lines.json", "utf8"));
const KEY = /^(scissors|ear|phantom|barber|hair|screamed|window|convent|slit|curl|footprint|twin|iron|bar|gun|smell|face|perm|bundle|human|girl's|ten)$/i;   // READ: the emphasis words given in the brief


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
const GAP = Object.fromEntries(ORDER.map((id) => [id, 0.2]));
GAP.L02 = 0.05;                       // hook (L01+L02) done fast
GAP.L07 = 1.2;                        // CALM 1: the held 1.2 s after L06 (S06 holds, then the slit)
GAP.L09 = 0.6;                        // held breath after L08
GAP.L14 = 1.0;                        // CALM 3: 1.0 s before "She woke to a sickening smell"
{ let prev = null; for (const id of ORDER) { const ln = LINE[id]; ln.at = prev ? prev.at + prev.len + GAP[id] : 0.05; ln.end = ln.at + ln.len; prev = ln; } }
export const LINES_AT = Object.fromEntries(ORDER.map((id) => [id, +LINE[id].at.toFixed(3)]));
const nw = (w) => w.toLowerCase().replace(/[^a-z0-9']/g, "");
// absolute time of the word matching re in line id (k-th match), start or end; falls back to 50 % of the line
export const wordT = (id, re, k = 0, end = false) => { const ln = LINE[id], xs = ln.words.filter((q) => re.test(nw(q[0]))); const x = xs[k] || xs[0]; return ln.at + (x ? x[end ? 2 : 1] : ln.len * 0.5); };
export const DUR = +(LINE.L18.at + LINE.L18.words[LINE.L18.words.length - 1][2] + 0.15).toFixed(2);   // hard cut 0.15 s after the last word of L18

// ---------------------------------------------------------------- tools
const ease = (a) => { a = clamp(a); return a * a * (3 - 2 * a); };
const ramp = (t, a, b) => clamp((t - a) / Math.max(1e-6, b - a));

// ---------------------------------------------------------------- framings: one eased push per shot (opening shots: several framings)
// OPENING RULE: in S01-S05 no single framing holds longer than 2.9 s of timeline; a longer shot is cut into ceil(d / 2.8) framings, each
// its own push with an alternating zoom pivot (a deliberate cut), while the preset camera (uu) keeps running over the whole shot.
const PIVS = [[540, 1000], [680, 820], [400, 1100]];
const zEnd = (d) => 1 + clamp(0.035 * d, 0.08, 0.22);
function framing(c, o = {}) {
  const rel = c.t - c.at, r = clamp(rel / Math.max(1e-6, c.d)), nseg = o.open && c.d > 2.9 ? Math.ceil(c.d / 2.8) : 1;
  const k = Math.min(nseg - 1, Math.floor(r * nseg)), r2 = nseg > 1 ? r * nseg - k : r;
  const zz = o.z || (nseg > 1 ? [1, 1.1] : [1, zEnd(c.d)]), e = lerp(r2, ease(r2), 0.4), z = zz[0] + (zz[1] - zz[0]) * e;
  return { i: k, n: nseg, q: r, uu: r * (o.uMax ?? 1), z, piv: o.piv || PIVS[k % PIVS.length], pan: o.pan ? [o.pan[0] * e, o.pan[1] * e] : [0, 0] };
}
const zoomed = (svg, fr) => (fr.z > 1.0005 || fr.pan[0] || fr.pan[1] ? g(svg, { x: fr.piv[0] + fr.pan[0], y: fr.piv[1] + fr.pan[1], sx: fr.z, sy: fr.z, px: fr.piv[0], py: fr.piv[1] }) : svg);
// standard shot: over(c, fr) -> option overrides for BB.shot(id, uu, t, over)
const STD = (id, over = () => ({}), o = {}) => (c) => { const fr = framing(c, o); return zoomed(BB.shot(id, fr.uu, c.t, over(c, fr) || {}, o.which || null), fr); };

// ---------------------------------------------------------------- shots. fn(c) -> svg body (c.t abs, c.u since shot, c.d shot length, c.at/c.end abs)
const SHOTS = [];
const shot = (id, first, fn, o = {}) => SHOTS.push({ id, first, fn, ...o });
const std = (id, first, start, over, o = {}) => shot(id, first, STD(id, over, o), { start, capX: o.capX, capY: o.capY, capWrap: o.capWrap });
const L0 = (id) => () => LINE[id].at - 0.15;            // a shot that opens just before its line
const W0 = (id, re, k = 0) => () => wordT(id, re, k) - 0.05;   // a shot that opens on a word of its line

// S01a/S01b (L01): frame 0 = the braid + the shears sliding in; the eye snaps open on "Right next to her ear."
std("S01a", "L01", () => 0, undefined, { open: true });
std("S01b", "L01", W0("L01", /^right$/), undefined, { open: true });
std("S02", "L02", L0("L02"), undefined, { open: true });
std("S02b", "L02", W0("L02", /^called$/), undefined, { open: true });   // new inside angle (opening max hold 2.5 s posted)
std("S03", "L03", L0("L03"), undefined, { open: true });
std("S03b", "L03", W0("L03", /^and$/), undefined, { open: true });   // the cut lock lifted into the moon shaft, wider
std("S04a", "L04", L0("L04"), undefined, { open: true });
std("S04b", "L04", W0("L04", /^he$/), undefined, { open: true });
std("S05", "L05", L0("L05"), undefined, { open: true });
std("S06", "L06", L0("L06"));            // READ: holds through the 1.2 s calm (GAP.L07) until S07
std("S07", "L07", L0("L07"));
std("S08", "L08", L0("L08"));            // holds over the 0.6 s held breath
std("S09", "L09", L0("L09"));
std("S10", "L10", L0("L10"));
std("S11a", "L11", L0("L11"));
std("S11b", "L11", W0("L11", /^he$/, 0));   // "He beat them both in their bed."
std("S11c", "L11", W0("L11", /^he$/, 1));   // "He took nothing."
std("S12a", "L12", L0("L12"));
std("S12b", "L12", W0("L12", /^even$/));
std("S13", "L13", L0("L13"));
std("S14a", "L14", L0("L14"));           // READ: opens just before the voice, so the 1.0 s calm is held on S13
std("S14b", "L14", W0("L14", /^something$/));
std("S15", "L15", L0("L15"));
std("S16a", "L16", L0("L16"));
std("S16b", "L16", W0("L16", /^behind$/));
std("S17", "L17", L0("L17"));
std("S18a", "L18", L0("L18"));
std("S18b", "L18", W0("L18", /^he$/, 2));   // "He got ten years."
std("S18c", "L18", W0("L18", /^never$/, 1));   // the last shot, hard cut at DUR

// captions in short phrases (max 4 words, break after , . ? ! ...)
function autoCap(text) { const w = text.split(/\s+/), out = []; let cur = []; for (const x of w) { cur.push(x); if (cur.length >= 4 || /[,.?!]$/.test(x) || /^…$/.test(x)) { out.push(cur.join(" ")); cur = []; } } if (cur.length) out.push(cur.join(" ")); return out.join("|"); }
// ---------------------------------------------------------------- timeline
SHOTS.forEach((s) => { s.at = s.start(); });
SHOTS.forEach((s, i) => { s.end = i + 1 < SHOTS.length ? SHOTS[i + 1].at : DUR; s.d = s.end - s.at; });
export const TIMELINE = SHOTS.map(({ id, first, at, end }) => ({ id, first, at, end }));
const shotAt = (t) => { let s = SHOTS[0]; for (const q of SHOTS) if (t >= q.at) s = q; return s; };

// ---------------------------------------------------------------- captions: upper third (y 330), word by word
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
  for (const off of [0, -1, 1, -2, 2, -3, 3, -4, 4, -6, 6, -9, 9]) { const tt = clamp(t + off / FPS, s.at, s.end - 1e-4); try { body = s.fn({ t: tt, u: tt - s.at, d: s.d, at: s.at, end: s.end }); break; } catch (e) { setInk(1); if (off === 0) { const m = `THROW t=${t.toFixed(2)} shot=${s.id}: ${String(e && e.stack || e).split("\n").slice(0, 3).join(" | ")}`; THROWN.push(m); console.log(m); } } }
  if (body == null) throw new Error("no drawable frame near " + t); setInk(1);
  return { pic: frame(body), cap: captions(t, s.capY ?? 330, s.capX ?? 540, s.capWrap ?? OPT.wrapAt), shot: s.id };
}
export const draw = (time) => { const p = parts(time); return p.pic + p.cap + "</svg>"; };
export function probe(time) { const s = shotAt(time), ln = lineAtTime(time); let w = null; if (ln) { const u = time - ln.at; for (const q of ln.words) if (u >= q[1]) w = q[0]; } return { t: time, shot: s.id, shotAt: +s.at.toFixed(2), shotEnd: +s.end.toFixed(2), line: ln?.id ?? null, word: w }; }
