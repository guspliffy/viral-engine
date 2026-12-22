// Legend: The Lusca (Bahamas), all-code recipe A (21 Dec 2026). Board core B0 (copy of the Jersey Devil core + SLICES.md "Board core").
//   node tools/svg2d/farm.mjs storyboards/series/legend/lusca/board.mjs --name legend-lusca --extra out/legend-lusca/vo   (LUSCA_PART=1|2|3 limits TIMELINE: shots 1-13, 14-23, 24-37)
// Times are 1x seconds (timing.json; posted = 1x / 1.08). Slices p1a..p3d (SLICES.md) each export  shots = [{ shot: <n>, draw: (t, x) => svg }]  (t = board time, x = the kit)
// draw returns the whole frame body (set, people, creature, LU.grade/vignette/grain); the board adds the root, LU.defs() and the captions. NO mirror: x.face(cx, cy, r) takes px as drawn.
// Before every draw the board runs LU.resetIds(), the stock resetIds() and LU.mood(...) from sets.mood[shot]: a slice never calls mood (x.mood() calls it again if a helper changed it).
// A missing slice renders its shots black with the shot number. From cues.black (90.20) a full black frame (no set, no captions) to END 90.60. setBreath(TIM.breath) runs once at import.
// KIT x (everything a slice may ask for; nothing typed in a slice):
//   u (shot-local s), t0, t1, shot, T ({ <n>: t0, END }), LINE, TIM, face(cx, cy, r) (caption check), mood() (re-apply the shot's mood)
//   talk(id, t) 0..1 mouth (closes at voEnd + 0.03), mouth(who, t), word(id, i) / wordEnd(id, i) board time of a word (i = index or the word); L03 L04 L09 L17 L18 use the measured words (refined)
//   breath  breath(t) = { swell, sink, ring, bubbles, level (cm), phase }
//   pose    the boat's final pose { x, y, h, pitch, roll, yaw: 0 } = sets.boat keys (smoothstep, 'cut' keys jump at their time) + h: breath level + bob (pitch 1.1 sin(2 pi t / 3.4), roll 1.6 sin(2 pi t / 2.9 + 1)) x bob
//           + rowing surge on x (4 sin(2 pi (t - 13.1) / 1.333 - 0.5) from 13.0 to 30.4, 1.5 from 27.0 on, eased over 0.5 s)
//   wet     0..1 (sets.wet, linear)      lantern  0..1 (sets.lantern, linear)      row  oar phase 0..1 (0 = catch) while rowing 13.1-30.35, else null
//   fr      framing letter ("A" / "B" or "" for a shot with one view)    f0, f1  start / end of the framing (the shot's when it has one view)    p  = (t - f0) / (f1 - f0)
//   view    { base, o: { over, dx, dy }, scale }  from timing.frames[name]: over blended toward `to` by p (numbers and C elementwise); dx, dy = pose.x, pose.y for BOAT-* bases (0 else); name = the framing's frames key
//           scale = [s, cx, cy] for SPLIT / HIGH / SHAFT / FLAT-E (s runs s0 -> s1 over the framing), else null.   Use:  const S = sea(x.view.base, t, x.view.o), cam = S.cam;
//   wrap(svg)  the scale group around svg when view.scale is set, else svg unchanged
// Exports also: kitAt(t) = the same kit x for any board time (proofs), ORDER, LINES, SUBS.
import { readFileSync, existsSync, writeFileSync, mkdirSync } from "node:fs";
import * as LU from "../../../../tools/svg2d/lib/legend-lusca-look.mjs";
import { setBreath, breath } from "../../../../tools/svg2d/lib/legend-lusca-plan.mjs";
import { resetIds as stockReset } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { align, phrases, captionSvg } from "../../../../tools/svg2d/lib/captions.mjs";
import { makeTalk } from "../../../../tools/svg2d/lib/folklore/talk.mjs";

export const W = 1080, H = 1920, FPS = 30;
const DIR = "storyboards/series/legend/lusca", VO = existsSync("out/legend-lusca/vo") ? "out/legend-lusca/vo" : "/mnt/project-files/videos/folklore-legend/lusca/vo";
const TIM = JSON.parse(readFileSync(`${DIR}/timing.json`, "utf8")), SPEC = JSON.parse(readFileSync(`${DIR}/lines.json`, "utf8"));
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const DUR = TIM.end;
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;
export const T = Object.assign(Object.fromEntries(TIM.shots.map((s) => [s.shot, s.t0])), { END: TIM.end });
setBreath(TIM.breath);

function readWav(p) {
  const b = readFileSync(p); let o = 12, sr = 44100, data = null;
  while (o < b.length - 8) { const id = b.toString("ascii", o, o + 4), sz = b.readUInt32LE(o + 4); if (id === "fmt ") sr = b.readUInt32LE(o + 12); if (id === "data") { data = b.subarray(o + 8, o + 8 + sz); break; } o += 8 + sz + (sz & 1); }
  return { sr, s: new Int16Array(data.buffer.slice(data.byteOffset, data.byteOffset + (data.length & ~1)), 0, data.length >> 1) };
}
// ---- the five lines whose words.json is wrong: TIM.words, each word start moved to the nearest onset of the wav (10 ms RMS) within 120 ms
const FIX = ["L03", "L04", "L09", "L17", "L18"];
function refine(id) {
  const raw = readWav(`${VO}/${id}.wav`), hop = Math.round(raw.sr * 0.01), e = [];
  for (let i = 0; i < raw.s.length; i += hop) { let a = 0, c = 0; for (let j = i; j < Math.min(raw.s.length, i + hop); j++) { a += (raw.s[j] / 32768) ** 2; c++; } e.push(Math.sqrt(a / Math.max(1, c))); }
  const mx = Math.max(...e) || 1, thr = 0.1 * mx, cand = [];
  for (let i = 1; i < e.length; i++) {
    if (e[i] > thr && e[i - 1] <= thr) cand.push(i * 0.01);                                                               // crossing
    if (i >= 3 && i < e.length - 3 && e[i] < e[i - 1] && e[i] < e[i + 1] && e[i] < 0.35 * mx && e[i + 3] > e[i] * 1.8 && e[i - 3] > e[i] * 1.5) cand.push(i * 0.01);   // dip then rise (word joint)
  }
  const ws = TIM.words[id].map((w) => [w[0], w[1], w[2]]), out = [];
  ws.forEach((w, i) => {
    let s = w[1], best = 0.12 + 1e-9;
    for (const c of cand) if (Math.abs(c - w[1]) < best) { best = Math.abs(c - w[1]); s = c; }
    if (i > 0 && s < out[i - 1][1] + 0.05) s = w[1];                                                                          // never out of order: keep the timed start
    out.push([w[0], +s.toFixed(3), w[2]]);
  });
  out.forEach((w, i) => { const nx = out[i + 1], orig = ws[i], contig = nx && ws[i + 1][1] - orig[2] < 0.05; w[2] = +(contig ? nx[1] : Math.max(w[1] + 0.08, orig[2] + (w[1] - orig[1]))).toFixed(3); });
  return out;
}
export const WORDS = Object.fromEntries(FIX.map((id) => [id, existsSync(`${VO}/${id}.wav`) ? refine(id) : TIM.words[id]]));

const capText = (text) => { const ws = text.split(/\s+/), tot = text.length, k = Math.ceil(tot / 36); if (k < 2) return text; const out = [[]]; let acc = 0; for (const w of ws) { if (out.length < k && acc + w.length / 2 > tot * out.length / k) out.push([]); out[out.length - 1].push(w); acc += w.length + 1; } return out.map((a) => a.join(" ")).join("|"); };
const rows = (SPEC.lines ?? SPEC).filter((r) => Array.isArray(r));
const AT = Object.fromEntries(TIM.lines);
export const LINE = {};
for (const [id, who, text] of rows) {
  if (AT[id] == null) continue;
  const raw = readWav(`${VO}/${id}.wav`), sr = raw.sr;
  const heard = FIX.includes(id) ? WORDS[id] : JSON.parse(readFileSync(`${VO}/${id}.words.json`, "utf8")), words = align(text.split(/\s+/), heard.map((q) => [q[0], Math.max(0, q[1]), Math.max(0, q[2])]));   // captions take the same words as the mouths
  const ln = { id, who, text, at: AT[id], dur: raw.s.length / sr, words };
  ln.phrases = phrases(words, text, capText(text));
  for (let i = 1; i < ln.phrases.length; i++) { const pv = ln.phrases[i - 1], lw = pv.ws[pv.ws.length - 1]; ln.phrases[i].at = Math.max(ln.phrases[i].at, Math.min(ln.phrases[i].at + 0.55, lw[1] + 0.35)); }
  ln.end = ln.at + Math.max(ln.dur, words[words.length - 1][2]);
  LINE[id] = ln;
}
export const ORDER = Object.keys(LINE).sort((a, b) => LINE[a].at - LINE[b].at);
export const LINES = ORDER.map((id) => ({ id, t0: LINE[id].at, t1: LINE[id].end }));
// ONE driver for every mouth (folklore/talk.mjs); the five fixed lines read the refined words from a generated folder (it needs words files)
const WDIR = "out/legend-lusca/talkwords"; mkdirSync(WDIR, { recursive: true });
for (const id of FIX) writeFileSync(`${WDIR}/${id}.words.json`, JSON.stringify(WORDS[id]));
const LOUD = ["L03", "L12", "L17"], pick = (ids) => Object.fromEntries(Object.entries(LINE).filter(([id]) => ids.includes(id)));
const TKa = makeTalk({ lines: pick(Object.keys(LINE).filter((i) => !FIX.includes(i))), vo: VO, loud: LOUD, trim: {} });
const TKb = makeTalk({ lines: pick(FIX), vo: WDIR, loud: LOUD, trim: {} });
const TK = (id) => (FIX.includes(id) ? TKb : TKa);
const talk = (id, t) => (LINE[id] && t - LINE[id].at <= TIM.voEnd[id] + 0.03 ? TK(id).talkAt(id, t) : 0);
const mouth = (who, t) => { let m = 0; for (const id in LINE) if (LINE[id].who === who) m = Math.max(m, talk(id, t)); return m; };
const word = (id, i) => TK(id).word(id, i), wordEnd = (id, i) => TK(id).wordEnd(id, i);

// ---------------------------------------------------------------- shots from the slices
const SLICES = ["p1a", "p1b", "p1c", "p1d", "p2a", "p2b", "p2c", "p2d", "p3a", "p3b", "p3c", "p3d"], DRAW = {};
for (const sl of SLICES) { if (!existsSync(`${DIR}/${sl}.mjs`)) continue; const m = await import(`./${sl}.mjs`); for (const s of m.shots) DRAW[s.shot] = s.draw; }
const PARTOF = (n) => (n <= 13 ? 1 : n <= 23 ? 2 : 3);
const ALL = TIM.shots.map((s) => ({ id: "S" + String(s.shot).padStart(2, "0"), n: s.shot, at: s.t0, end: s.shot === TIM.shots.length ? TIM.end : s.t1, part: PARTOF(s.shot) }));
const PART = process.env.LUSCA_PART ? +process.env.LUSCA_PART : 0;
const SHOTS = PART ? ALL.filter((s) => s.part === PART) : ALL;
export const TIMELINE = SHOTS.map((s) => ({ id: s.id, at: s.at, end: s.end }));
function shotAt(t) { let s = null; for (const q of ALL) if (t >= q.at && t < q.end + 1e-9) s = q; return s ?? ALL[ALL.length - 1]; }

// ---------------------------------------------------------------- captions (upper third, band y 200-640)
const KEY = /never|bite|go|breathing|breathes|anchor|down|hungry|night|first|second|third|boat|home|moving|tugs|here|me|jump|stand|foot|hold|holding|you/i;
const OPT = { key: KEY, keyColor: "#ffc04a", maxFs: 74, width: 940, wrapAt: 19, reveal: true, y: 420 };
const CAPY = { S02: 760, S24: 390 };   // the snatched hand stays free (Sol 36)
const RUN_OVER = new Set(["L10", "L01", "L04", "L05"]);   // L10 (14 -> 15), L01 (1 -> 2), L04 (6 -> 7), L05 (8 -> 9) run over a cut and stay
const holdEnd = (i) => { const id = ORDER[i]; return Math.min(i + 1 < ORDER.length ? LINE[ORDER[i + 1]].at - 0.13 : 1e9, LINE[id].end + 0.3, ...TIM.shots.filter((q) => q.t0 >= LINE[id].end - (RUN_OVER.has(id) ? 0.02 : 0.25)).map((q) => q.t0)); };
const lineAt = (t) => { let k = null; ORDER.forEach((id, i) => { const ln = LINE[id]; if (t >= ln.at - 0.04 && t < holdEnd(i)) k = ln; }); return k; };
const BLACK_AT = [].concat(TIM.cues.black)[0];
function phraseAt(t) { if (t >= BLACK_AT) return null; const ln = lineAt(t); if (!ln) return null; const u = t - ln.at; let pi = -1; for (let i = 0; i < ln.phrases.length; i++) if (u >= ln.phrases[i].at - 0.04) pi = i; return pi < 0 ? null : { ln, u, pi }; }
function capBox(ph, y) {
  const ws = ph.ws.map((q) => q[0]), len = (a) => a.join(" ").length; let k = ws.length;
  if (len(ws) > OPT.wrapAt && ws.length > 1) { let best = 1e9; for (let i = 1; i < ws.length; i++) { const d = Math.abs(len(ws.slice(0, i)) - len(ws.slice(i))); if (d < best) { best = d; k = i; } } }
  const r = k < ws.length ? [ws.slice(0, k), ws.slice(k)] : [ws], mx = Math.max(...r.map(len)), fs = Math.min(OPT.maxFs, Math.round(OPT.width / Math.max(1, mx * 0.6)));
  const w = mx * fs * 0.6 + 24, h = r.length * fs * 1.08 + 12;
  return { x0: 540 - w / 2, x1: 540 + w / 2, y0: y - h / 2, y1: y + h / 2 };
}
export const SUBS = { on: true };

// ---------------------------------------------------------------- the kit's states
const SETS = TIM.sets;
function keyed(keys, t) { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], (t - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0])); return keys[keys.length - 1][1]; }
const BK = {};   // boat keys per property: [t, value, cut]
for (const [t, o] of SETS.boat.keys) for (const k in o) if (k !== "cut") (BK[k] ??= []).push([t, o[k], !!o.cut]);
function boatProp(k, t) {
  const a = BK[k]; let i = -1; for (let j = 0; j < a.length; j++) if (a[j][0] <= t + 1e-9) i = j;
  if (i < 0) return a[0][1]; const n = a[i + 1]; if (!n || n[2]) return a[i][1];
  return lerp(a[i][1], n[1], sm((t - a[i][0]) / (n[0] - a[i][0])));
}
const ROW = SETS.oars;
function pose(t) {
  const g = (k) => (BK[k] ? boatProp(k, t) : 0), br = breath(t), bob = BK.bob ? boatProp("bob", t) : 1, TP = 2 * Math.PI;
  let x = g("x");
  if (t >= ROW.rowing[0] - 0.1 && t <= 30.4) x += lerp(4, 1.5, sm((t - 27.0) / 0.5)) * Math.sin(TP * (t - 13.1) / 1.333 - 0.5);
  return { x, y: g("y"), h: g("h") + br.level, pitch: g("pitch") + 1.1 * Math.sin(TP * t / 3.4) * bob, roll: g("roll") + 1.6 * Math.sin(TP * t / 2.9 + 1) * bob, yaw: 0 };
}
const rowAt = (t) => (t >= ROW.rowing[0] && t <= ROW.rowing[1] ? (((t - 13.1) / 1.333) % 1 + 1) % 1 : null);
const FR = TIM.frames, SHOT = Object.fromEntries(TIM.shots.map((s) => [s.shot, s]));
function blend(over, to, p) { const o = { ...over }; for (const k in to) o[k] = Array.isArray(to[k]) ? to[k].map((v, i) => lerp(over[k]?.[i] ?? v, v, p)) : lerp(over[k] ?? to[k], to[k], p); return o; }
function framingOf(n, t) {
  const s = SHOT[n];
  if (s.framings) { let f = s.framings[s.framings.length - 1]; for (const q of s.framings) if (t >= q[1] - 1e-9 && t < q[2]) f = q; return { fr: f[0], f0: f[1], f1: f[2], name: f[3] }; }
  return { fr: "", f0: s.t0, f1: s.t1, name: s.view };
}
let FACES = [];
function kit(t) {
  const s = shotAt(t), n = s.n, u = t - s.at, F = framingOf(n, t), p = clamp((t - F.f0) / (F.f1 - F.f0)), po = pose(t), spec = FR[F.name];
  const over = blend(spec.over ?? {}, spec.to ?? {}, p), boaty = spec.base.startsWith("BOAT-");
  const sc = spec.scale ? [lerp(spec.scale[0], spec.scale[1], p), spec.scale[2], spec.scale[3]] : null;
  const view = { base: spec.base, name: F.name, o: { over, dx: boaty ? po.x : 0, dy: boaty ? po.y : 0 }, scale: sc };
  const m = SETS.mood[String(n)], mood = () => LU.mood(m[0], m[1], lerp(m[2], m[3], sm(u / (s.end - s.at))));
  return {
    u, t0: s.at, t1: s.end, shot: n, T, LINE, TIM, word, wordEnd, talk, mouth, face: (cx, cy, r = 60) => FACES.push({ x: cx, y: cy, r }),
    breath: breath(t), pose: po, wet: keyed(SETS.wet, t), lantern: keyed(SETS.lantern, t), row: rowAt(t), fr: F.fr, f0: F.f0, f1: F.f1, p, view, mood,
    wrap: (svg) => (sc ? `<g transform="translate(${sc[1]} ${sc[2]}) scale(${sc[0].toFixed(5)}) translate(${-sc[1]} ${-sc[2]})">${svg}</g>` : svg),
  };
}
export const kitAt = (time) => kit(Math.min(time, DUR - 1e-6));

// ---------------------------------------------------------------- frames
function body(time) {
  const t = Math.min(time, DUR - 1e-6), s = shotAt(t); FACES = [];
  if (time >= BLACK_AT) return { pic: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#000"/>`, shot: s.id };
  LU.resetIds(); stockReset();
  const x = kit(t); x.mood();
  const f = DRAW[s.n], head = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${LU.defs()}`;
  const inner = f ? f(t, x) : `<rect width="${W}" height="${H}" fill="#08060c"/><text x="540" y="1000" fill="#555" font-size="90" text-anchor="middle" font-family="sans-serif">shot ${s.n}</text>`;
  return { pic: head + inner, shot: s.id };
}
export function parts(time) { const b = body(time), p = phraseAt(time); return { pic: b.pic, cap: p ? captionSvg(p.ln.phrases, p.u, { ...OPT, y: CAPY[b.shot] ?? OPT.y }) : "", shot: b.shot, faces: FACES.slice() }; }
export function probe(time) {
  const p = parts(time), q = phraseAt(time); let caption = null, captionLine = null;
  if (SUBS.on && q && p.cap) { caption = capBox(q.ln.phrases[q.pi], CAPY[p.shot] ?? OPT.y); captionLine = q.ln.id; }
  const talks = Object.fromEntries(Object.keys(TIM.onScreen).map((id) => [id, talk(id, time)]));
  return { shot: p.shot, faces: p.faces.map((f, i) => ({ id: "f" + i, ...f })), props: [], caption, captionLine, talks };
}
export function draw(time) { const p = parts(time); return p.pic + (SUBS.on ? p.cap : "") + "</svg>"; }
