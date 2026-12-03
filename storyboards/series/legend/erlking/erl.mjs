// Legend: the Erlking, code-drawn ROUGH DRAFT 1. Board core typed from SHOT-SPEC.md (header + PART 1); pattern = ../tiktik/tk.mjs (voices, captions) + ../krampus/kr.mjs (probe).
//   node tools/svg2d/board-render.mjs storyboards/series/legend/erlking/erl.mjs out/legend-erlking/draft1.mp4 out/legend-erlking/draft1-nosubs.mp4 [--from s --to s]
// Voice-led: each line starts when the previous line's last sound has ended (+ GAP); no voice is cut (silences >= 0.5 s shortened to 0.3 s, except NOTRIM lines).
// Time: `tt` = seconds on the 1x timeline (the spec's T); u = seconds since the shot's start. Parts: erl-p1/p2/p3.mjs export shots(K) -> [{ id, at: () => s, draw: (u, x) => svg }];
// they never import each other or this file: everything shared comes in the kit K. ERL_PART=1|2|3 (env) limits TIMELINE / draw to that part's shots (DUR unchanged).
// HAVE: one switch per MISSING API of SHOT-SPEC (1 headTurn, 2 kingLayers, 3 cover, 4 giftClose, 5 gaitBlend, 6 foldMotion, 7 kingForm). false = the spec's rough-draft fallback;
// the director flips a switch when the lib owner reports the API landed.
import { readFileSync, existsSync } from "node:fs";
import * as L from "../../../../tools/svg2d/lib/legend.mjs";
import * as LK from "../../../../tools/svg2d/lib/legend-erlking-look.mjs";
import * as E from "../../../../tools/svg2d/lib/legend-erlking-sets.mjs";
import * as EH from "../../../../tools/svg2d/lib/legend-erlking-horse.mjs";
import * as EP from "../../../../tools/svg2d/lib/legend-erlking-people.mjs";
import * as ED from "../../../../tools/svg2d/lib/legend-erlking-daughters.mjs";
import * as EKP from "../../../../tools/svg2d/lib/legend-erlking-puppet.mjs";
import { align, phrases, captionSvg } from "../../../../tools/svg2d/lib/captions.mjs";
import { shots as shots1, SPEC_STARTS as SPEC1 } from "./erl-p1.mjs";
import { shots as shots2 } from "./erl-p2.mjs";
import { shots as shots3 } from "./erl-p3.mjs";
const { lerp, clamp, ease, n } = L;

export const HAVE = { headTurn: false, kingLayers: false, cover: false, giftClose: false, gaitBlend: false, foldMotion: false, kingForm: false };

export const W = 1080, H = 1920, FPS = 30;
const VO = "out/legend-erlking/vo", SPEC = JSON.parse(readFileSync("storyboards/series/legend/erlking/lines.json", "utf8"));
const KEY = /erlking|gift|keeps|fever|home|water|river|asleep|awake|dead/i;
const NOTRIM = ["L02", "L13", "L25", "L28"];
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;

function readWav(p) {
  const b = readFileSync(p); let o = 12, sr = 44100, data = null;
  while (o < b.length - 8) { const id = b.toString("ascii", o, o + 4), sz = b.readUInt32LE(o + 4); if (id === "fmt ") sr = b.readUInt32LE(o + 12); if (id === "data") { data = b.subarray(o + 8, o + 8 + sz); break; } o += 8 + sz + (sz & 1); }
  return { sr, s: new Int16Array(data.buffer.slice(data.byteOffset, data.byteOffset + (data.length & ~1)), 0, data.length >> 1) };
}
// captions = lines.json text (SPEC.say.L18 is the voice spelling only); a long line breaks into 2 rows at ~36 characters
const capText = (ln) => { const ws = ln.text.split(/\s+/), tot = ln.text.length, k = Math.ceil(tot / 36); if (k < 2) return ln.text; const out = [[]]; let acc = 0; for (const w of ws) { if (out.length < k && acc + w.length / 2 > tot * out.length / k) { out.push([]); } out[out.length - 1].push(w); acc += w.length + 1; } return out.map((a) => a.join(" ")).join("|"); };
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
// the WRITTEN word -> the take's spelling (the take says "Lucas", "Willow's"): spec words are matched on the written word, falling back on the take's
const SAID = { lukas: "lucas", willows: "willow's" };
const nw = (w) => w.toLowerCase().replace(/[^a-z0-9']/g, "");
const findW = (ln, w, k) => { const a = nw(w), m = (x) => { let xs = ln.words.filter((q) => nw(q[0]) === x); if (xs.length <= k) xs = ln.words.filter((q) => nw(q[0]).startsWith(x)); return xs; };
  let xs = m(a); if (xs.length <= k && SAID[a]) xs = m(SAID[a]); const x = xs[k]; if (!x) throw new Error("no word " + w + " in " + ln.id); return x; };
const wordAt = (ln, w, k = 0) => findW(ln, w, k)[1];
const wordEnd = (ln, w, k = 0) => findW(ln, w, k)[2];

export const ORDER = Object.keys(LINE).sort();
// s after the previous line's end (SHOT-SPEC header; L01 = s after t 0)
const GAP = { L01: 0.2, L02: 0.35, L03: 0.5, L04: 0.45, L05: 0.6, L06: 0.9, L07: 0.6, L08: 0.5, L09: 2.5, L10: 0.5, L11: 1.0, L12: 0.6, L13: 0.9, L14: 0.6, L15: 1.2, L16: 0.7, L17: 1.7, L18: 0.4, L19: 1.2,
  L20: 0.8, L21: 0.5, L22: 0.7, L23: 0.5, L24: 3.7, L25: 0.7, L26: 0.7, L27: 1.5, L28: 1.6, L29: 1.5 };
{ let prev = null; for (const id of ORDER) { const ln = LINE[id]; ln.at = prev ? prev.end + GAP[id] : GAP[id]; ln.end = ln.at + ln.len; prev = ln; } }
for (let i = 1; i < ORDER.length; i++) if (LINE[ORDER[i]].at < LINE[ORDER[i - 1]].end) throw new Error("voices overlap at " + ORDER[i]);
export const DUR = +(LINE.L29.end + 2.0).toFixed(2);
export const LINE_STARTS = { L01: 0.20, L02: 2.88, L03: 6.06, L04: 8.53, L05: 11.20, L06: 15.23, L07: 23.93, L08: 25.44, L09: 30.31, L10: 33.48, L11: 36.38, L12: 38.65, L13: 43.32, L14: 48.09, L15: 52.32, L16: 56.45, L17: 60.53, L18: 62.10,
  L19: 64.00, L20: 67.87, L21: 72.04, L22: 74.48, L23: 77.21, L24: 83.14, L25: 85.67, L26: 90.18, L27: 94.61, L28: 97.90, L29: 102.76 };
export const LINE_GUARD = Object.entries(LINE_STARTS).filter(([id, v]) => Math.abs(LINE[id].at - v) > 0.03).map(([id, v]) => `${id} ${LINE[id].at.toFixed(2)} vs ${v}`);
if (LINE_GUARD.length) throw new Error("line starts off by > 0.03 s (max seen 0.023 s: the spec numbers are rounded): " + LINE_GUARD.join("; "));
export const TL_LINES = ORDER.map((id) => LINE[id]);

// ---------------------------------------------------------------- faces (caption placement)
let FACES = [];
const face = (x, y, r) => { FACES.push({ x, y, r }); };
const talkAt = (ln, lu) => clamp(ln.env[Math.round(lu * FPS)] ?? 0);
const LN = (id) => LINE[id], WD = (id, w, k = 0) => LINE[id].at + wordAt(LINE[id], w, k), WE = (id, w, k = 0) => LINE[id].at + wordEnd(LINE[id], w, k);
// screen camera: scale k about (cx, cy), then pan (dx, dy); faces registered inside fn follow the same transform
const cam = (k, cx, cy, dx, dy, fn) => { const i0 = FACES.length, inner = fn(); for (let i = i0; i < FACES.length; i++) { const q = FACES[i]; q.x = cx + (q.x - cx) * k + dx; q.y = cy + (q.y - cy) * k + dy; q.r *= k; } return `<g transform="translate(${n(dx)},${n(dy)}) translate(${cx},${cy}) scale(${L.ns(k)}) translate(${-cx},${-cy})">${inner}</g>`; };
const push = (k, cx, cy, fn) => cam(k, cx, cy, 0, 0, fn);
let TT = 0;   // the 1x clock of the frame being drawn (K.king reads it: LIFE never restarts at a cut)

// ---------------------------------------------------------------- the kit K (parts only call it)
// K.king(o): EKP.king({ ...LOOK_DEFAULTS, ...o, t: tt }) -> { svg, back, ribbons, arm, m }. HAVE.kingLayers false: the whole king is `back` (ribbons + arm empty): draw it before the horse.
// LOOK_DEFAULTS = rule (b): ribbons, fog, mood + tint 0.25, moonDir (or o.moon [x, y] when the moon is in frame), grain; glow false (a shot asks for glow: true).
const LOOK_DEFAULTS = { ribbons: true, fog: true, mood: true, tint: 0.25, grain: true, glow: false, moonDir: [-0.5, -0.87] };
function king(o = {}) {
  const r = EKP.king({ ...LOOK_DEFAULTS, ...o, t: TT });
  if (HAVE.kingLayers && r.layers) return { ...r, back: r.layers.back, ribbons: r.layers.ribbons, arm: r.layers.arm };
  return { ...r, back: r.svg, ribbons: "", arm: "" };
}
// quiet(fn): run fn with the check logs (armcheck, handcheck, headcheck, contactcheck) switched off: trial draws that only measure must not log
const LOGS = ["__ARMLOG", "__HANDLOG", "__HEADLOG", "__SURFLOG", "__PROPLOG", "__FOOTLOG"];
const quiet = (fn) => { const sv = LOGS.map((k) => globalThis[k]); LOGS.forEach((k) => { delete globalThis[k]; }); try { return fn(); } finally { LOGS.forEach((k, i) => { if (sv[i] !== undefined) globalThis[k] = sv[i]; }); } };
// K.riders(atF, carry, poseF, poseL, o): the father then Lukas on a seat. atF = { x, y, k (px per HEAD HEIGHT of the father = 27 u * px per u), yaw, rot }; poseF / poseL = EP.ride opts (carry is added)
// or a function ctx => opts (ctx = { A, AL, atF, atL, fAnchor(name) }: the anchors of the base pose, fAnchor = EP.fatherAnchor px, for hands that hold a point of the other rider);
// o = { father: EP.father opts, lukas: EP.lukas opts, kL (Lukas px per head, default from the father's), at (rideAt opts: dp, dyaw, drot), only: "lukas" (draw Lukas alone), fit }.
// o.fit = { who: "father"|"lukas", at: [x, y] px, k: px per head of that figure, yaw (deg of THAT figure, optional) }: the seat is solved (anchors only) so that figure's head centre lands on `at`.
// returns { svg, fsvg, lsvg, A (father anchors px), AL (Lukas anchors), atF, atL, fa, lu, fp, lp }
function riders(atF, carry = "A", poseF = {}, poseL = {}, o = {}) {
  let at = { owner: "father", ...atF };
  const fa = EP.father({ hat: true, light: "lantern", wind: 1, t: TT, ...(o.father ?? {}) }), lu = EP.lukas({ light: "lantern", wrap: carry, swing: -14, t: TT, ...(o.lukas ?? {}) });
  const base = (who, p) => EP.ride(who, { carry, t: TT, ...(typeof p === "function" ? {} : p) });
  let fp = base("father", poseF), lp = base("lukas", poseL);
  if (o.fit) {
    const F = o.fit, kF = F.who === "lukas" ? F.k * 27 / 22.7 : F.k; at = { ...at, k: kF };
    if (F.yaw != null) at.yaw = F.who === "lukas" ? F.yaw - (EP.rideAt(at, carry, null, o.at ?? {}).yaw - at.yaw) : F.yaw;
    const head = (a) => (F.who === "lukas" ? EP.anchors(lu, lp, EP.rideAt(a, carry, o.kL ?? null, o.at ?? {})) : EP.anchors(fa, fp, a)).head;
    const h0 = head(at); at = { ...at, x: at.x + F.at[0] - h0[0], y: at.y + F.at[1] - h0[1] };
  }
  const atL = EP.rideAt(at, carry, o.kL ?? null, o.at ?? {}), A = EP.anchors(fa, fp, at), AL = EP.anchors(lu, lp, atL);
  if (typeof poseF === "function" || typeof poseL === "function") {
    const ctx = { A, AL, atF: at, atL, fAnchor: (nm) => { quiet(() => EP.drawFigure(fa, fp, at)); return EP.fatherAnchor(nm); } };
    if (typeof poseF === "function") fp = EP.ride("father", { carry, t: TT, ...poseF(ctx) });
    if (typeof poseL === "function") lp = EP.ride("lukas", { carry, t: TT, ...poseL(ctx) });
  }
  if (o.measure) return { svg: "", fsvg: "", lsvg: "", A, AL, atF: at, atL, fa, lu, fp, lp };
  const fsvg = o.only === "lukas" ? "" : EP.drawFigure(fa, fp, at), lsvg = EP.drawFigure(lu, lp, atL);
  return { svg: fsvg + lsvg, fsvg, lsvg, A, AL, atF: at, atL, fa, lu, fp, lp };
}
// K.fogOver(y0, y1, seed, a): the fog-over band of look rule (b): one E.fogBand, 3 tones (fogL, fog), a 0.6, over the king's lowest 25 % and the set behind him; drifts with the clock
function fogOver(y0, y1, seed = 5, a = 0.6, o = {}) {
  const Lf = { fog: [LK.M.fogL, LK.M.fog] }, band = E.fogBand(Lf, (y0 + y1) / 2, y1 - y0, seed, { count: 3, a, off: TT * (o.speed ?? 46), tones: [LK.M.fogL, LK.M.fog], dir: o.dir ?? 1 });
  if (!o.clip) return band;
  const id = `erlfo${seed}${Math.round(o.clip[0])}`;   // o.clip = [x0, x1]: the band only over that x range (the king's side, not the horse)
  return `<clipPath id="${id}"><rect x="${o.clip[0]}" y="${y0 - 400}" width="${o.clip[1] - o.clip[0]}" height="${y1 - y0 + 800}"/></clipPath><g clip-path="url(#${id})">${band}</g>`;
}
export const K = {
  W, H, FPS, L, LK, E, EH, EP, ED, EKP, HAVE, lerp, clamp, ease,
  LN: (id) => ({ at: LN(id).at, end: LN(id).end, len: LN(id).len, words: LN(id).words }), WD, WE,
  cam, push, face, riders, king, fogOver, quiet,
  mood: (th) => LK.mood(th),
  talk: (id, tt) => talkAt(LINE[id], tt - LINE[id].at),   // the voice envelope 0..1 of line id at the 1x time tt (mouth from the take)
  E01: (v) => ease(clamp(v)),
  get tt() { return TT; },
};

// ---------------------------------------------------------------- shots (parts 1-3)
const PARTS = [[1, shots1(K)], [2, shots2(K)], [3, shots3(K)]];
const ALL = []; for (const [p, list] of PARTS) for (const s of list) ALL.push({ id: s.id, part: p, at: 0, draw: s.draw, off: s.at, cut: s.cut, capY: s.capY, nocap: s.nocap });
for (const s of ALL) s.at = Math.max(0, s.off());
// the end of a part's last shot: part 1 ends where part 2 starts (shot 20 = LN(L11).at - 0.1); part 2 and 3 end at the next part's first shot, the last shot at DUR
export const PART_STARTS = { 2: LN("L11").at - 0.1 };
ALL.forEach((s, i) => { const nx = ALL[i + 1]; s.end = nx ? nx.at : (PART_STARTS[s.part + 1] ?? DUR); if (!nx && s.part === 1 && PART_STARTS[2] != null) s.end = PART_STARTS[2]; if (nx && nx.part !== s.part && PART_STARTS[nx.part] == null) s.end = nx.at; });
for (const s of ALL) if (s.end - s.at < 0.2) throw new Error("shot too short " + s.id + " " + s.at.toFixed(2) + "-" + s.end.toFixed(2));
for (let i = 1; i < ALL.length; i++) if (ALL[i].at < ALL[i - 1].at) throw new Error("shots out of order " + ALL[i].id);
// part 1 states its shot starts from the spec's block headers; the board stops if an anchor expression lands > 0.05 s off (part 2 / 3 add theirs the same way)
const START_GUARD = ALL.filter((s) => s.part === 1).map((s) => `${s.id} ${s.at.toFixed(2)} vs ${SPEC1[s.id]}`).filter((_, i) => Math.abs(ALL.filter((q) => q.part === 1)[i].at - (SPEC1[ALL.filter((q) => q.part === 1)[i].id] ?? -9)) > 0.05);
if (START_GUARD.length) throw new Error("shot starts off by > 0.05 s: " + START_GUARD.join("; "));
const PART = process.env.ERL_PART ? +process.env.ERL_PART : 0;
const SHOTS = PART ? ALL.filter((s) => s.part === PART) : ALL;
export const TIMELINE = SHOTS.map((s) => ({ id: s.id, at: s.at, end: s.end, ...(s.cut ? { cut: s.cut } : {}) }));
// longest framing per part (the framing rule: <= 2.5 s to 52.95, <= 3.0 s after): printed by `node -e` checks, not enforced here
export const LONGEST = SHOTS.reduce((m, s) => (s.end - s.at > m.d ? { id: s.id, d: +(s.end - s.at).toFixed(2) } : m), { id: "", d: 0 });

// a line's caption tail (+0.3 s) never runs into the next shot (rule CUT); the carry across the next voice stops 0.13 s before it
const holdEnd = (i) => Math.min(i + 1 < ORDER.length ? LINE[ORDER[i + 1]].at - 0.13 : 1e9, LINE[ORDER[i]].end + 0.3, ...ALL.filter((q) => q.at >= LINE[ORDER[i]].end).map((q) => q.at));
const lineAtTime = (t) => { let k = null; ORDER.forEach((id, i) => { const ln = LINE[id]; if (t >= ln.at - 0.04 && t < holdEnd(i)) k = ln; }); return k; };

// ---------------------------------------------------------------- captions (band y 200-640; a shot may set capY)
const OPT = { key: KEY, keyColor: "#ffc04a", maxFs: 74, width: 940, wrapAt: 19, reveal: true };
function capBox(ph, y) {
  const ws = ph.ws.map((q) => q[0]), len = (a) => a.join(" ").length;
  let k = ws.length;
  if (len(ws) > OPT.wrapAt && ws.length > 1) { let best = 1e9; for (let i = 1; i < ws.length; i++) { const d = Math.abs(len(ws.slice(0, i)) - len(ws.slice(i))); if (d < best) { best = d; k = i; } } }
  const rows = k < ws.length ? [ws.slice(0, k), ws.slice(k)] : [ws], mx = Math.max(...rows.map(len)), fs = Math.min(OPT.maxFs, Math.round(OPT.width / Math.max(1, mx * 0.6)));
  const w = mx * fs * 0.6 + 24, h = rows.length * fs * 1.08 + 12;
  return { x0: 540 - w / 2, x1: 540 + w / 2, y0: y - h / 2, y1: y + h / 2 };
}
function shotAt(time) { let s = null; for (const q of SHOTS) if (time >= q.at && time < q.end + 1e-9) s = q; return s; }
const capY = (time) => shotAt(time)?.capY ?? 420;
function captions(t) {
  const s = shotAt(t); if (!s || s.nocap) return "";
  const ln = lineAtTime(t); if (!ln) return "";
  const u = t - ln.at; let pi = -1; for (let i = 0; i < ln.phrases.length; i++) if (u >= ln.phrases[i].at - 0.04) pi = i;
  if (pi < 0) return "";
  return captionSvg(ln.phrases, u, { ...OPT, y: capY(t) });
}
export const SUBS = { on: true };
const resetAll = () => { E.resetIds(); EH.resetIds(); EP.resetIds(); ED.resetIds(); EKP.resetIds(); };
// full frame: the shot's picture, then (in the mood it left) defs + grade + vignette; no closing tag (the caption layer follows)
function bodyAt(time) {
  resetAll();
  const s = shotAt(time), t = Math.min(time, DUR - 1e-6);
  if (!s) return { body: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#000"/>`, shot: "-" };
  TT = t; const u = t - s.at, ln = lineAtTime(t) || LINE[ORDER.filter((id) => LINE[id].at <= t).pop() ?? "L01"];
  const inner = s.draw(u, { tt: t, d: s.end - s.at, id: s.id, ln, lu: t - ln.at });
  return { body: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${inner}${E.defs()}${E.grade()}${E.vignette()}`, shot: s.id };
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
  if (SUBS.on && ln && p.cap && s && !s.nocap) {
    const u = time - ln.at; let pi = -1; for (let i = 0; i < ln.phrases.length; i++) if (u >= ln.phrases[i].at - 0.04) pi = i;
    if (pi >= 0) { const b = capBox(ln.phrases[pi], capY(time)); caption = { x0: b.x0, y0: b.y0, x1: b.x1, y1: b.y1 }; captionLine = ln.id; }
  }
  return { shot: p.shot, faces: p.faces.map((q, i) => ({ id: "f" + i, x: q.x, y: q.y, r: q.r })), props: [], caption, captionLine };
}
export function draw(time) { const p = parts(time); return p.pic + (SUBS.on ? p.cap : "") + "</svg>"; }
