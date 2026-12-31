// Legend: the Aufhocker, code-drawn ROUGH DRAFT 1 (lines: lines.json, story: project files aufhocker/options-v1.md Story v2,
// designs: tools/svg2d/lib/legend-auf.mjs + legend-auf-sets.mjs, shots: tools/svg2d/scenes/auf-sheet.mjs SHOTS).
//   node storyboards/series/legend/aufhocker/au-render.mjs <out-subs.mp4> <out-nosubs.mp4> [--from s --to s]
// Voice-led (from hidebehind/hb.mjs): each line starts when the previous line's last sound has ended (+ GAP); no voice is cut.
import { readFileSync, existsSync } from "node:fs";
import * as L from "../../../../tools/svg2d/lib/legend.mjs";
import * as AS from "../../../../tools/svg2d/scenes/auf-sheet.mjs";
import { align, phrases, captionSvg } from "../../../../tools/svg2d/lib/captions.mjs";
const { lerp, clamp, ease, n } = L;

export const W = 1080, H = 1920, FPS = 30;
const VO = "out/legend-auf/vo", SPEC = JSON.parse(readFileSync("storyboards/series/legend/aufhocker/lines.json", "utf8"));
const KEY = /aufhocker|heavier|backpack|carry|dog|grow|jumped|midnight|fall|bell|safe|house|lamp|carrying/i;
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;

function readWav(p) {
  const b = readFileSync(p); let o = 12, sr = 44100, data = null;
  while (o < b.length - 8) { const id = b.toString("ascii", o, o + 4), sz = b.readUInt32LE(o + 4); if (id === "fmt ") sr = b.readUInt32LE(o + 12); if (id === "data") { data = b.subarray(o + 8, o + 8 + sz); break; } o += 8 + sz + (sz & 1); }
  return { sr, s: new Int16Array(data.buffer.slice(data.byteOffset, data.byteOffset + (data.length & ~1)), 0, data.length >> 1) };
}
export const DEV = process.env.AU_DEV === "1";
const CAPS = { L03: "Germans call it|the Aufhocker.|The one that jumps|on your back.", L09: "Your Opa carried one home|from the churchyard once.|He never stood|straight again.", L10: "If it gets on,|keep walking. Don't fall.|When the church bell rings,|it has to let go." };
const capText = (ln) => { if (CAPS[ln.id]) return CAPS[ln.id]; if (SPEC.captions?.[ln.id]) return SPEC.captions[ln.id]; const ws = ln.text.split(/\s+/), tot = ln.text.length, k = Math.ceil(tot / 36); if (k < 2) return ln.text; const out = [[]]; let acc = 0; for (const w of ws) { if (out.length < k && acc + w.length / 2 > tot * out.length / k) { out.push([]); } out[out.length - 1].push(w); acc += w.length + 1; } return out.map((a) => a.join(" ")).join("|"); };
export const LINE = Object.fromEntries(SPEC.lines.map(([id, who, text]) => [id, { id, who, text }]));
for (const ln of Object.values(LINE)) {
  ln.cuts = [];
  if (!existsSync(`${VO}/${ln.id}.words.json`) || !existsSync(`${VO}/${ln.id}.wav`)) {
    if (!DEV) throw new Error("missing voice " + ln.id);
    const ws = ln.text.split(/\s+/), tt = ws.map((w, i) => [w, i * 0.34, i * 0.34 + 0.3]);
    ln.dur = ws.length * 0.34; ln.env = new Array(Math.ceil(ln.dur * FPS)).fill(0.4); ln.words = tt; ln.phrases = phrases(ln.words, ln.text, capText(ln)); ln.len = ln.dur; continue;
  }
  let wav; try { wav = readWav(`${VO}/${ln.id}.wav`); } catch (e) { if (!DEV) throw e; }
  if (!wav) { const ws = ln.text.split(/\s+/); ln.dur = ws.length * 0.34; ln.env = new Array(Math.ceil(ln.dur * FPS)).fill(0.4); ln.words = ws.map((w, i) => [w, i * 0.34, i * 0.34 + 0.3]); ln.phrases = phrases(ln.words, ln.text, capText(ln)); ln.len = ln.dur; continue; }
  let { sr, s } = wav;
  // long stretches of REAL silence (< -55 dBFS, >= 0.5 s, strictly between two sounds) are shortened to 0.3 s; no sound is touched
  { const h = Math.round(sr / 100), cuts = []; let st = null, lastLoud = 0, firstLoud = null;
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
  // a phrase stays up until its last word has been on screen 0.35 s (Whisper compresses some words to zero length): the next phrase waits, at most 0.55 s
  for (let i = 1; i < ln.phrases.length; i++) { const pv = ln.phrases[i - 1], lw = pv.ws[pv.ws.length - 1]; ln.phrases[i].at = Math.max(ln.phrases[i].at, Math.min(ln.phrases[i].at + 0.55, lw[1] + 0.35)); }
  ln.len = Math.max(last, ln.words[ln.words.length - 1][2]);
}
const nw = (w) => w.toLowerCase().replace(/[^a-z0-9']/g, "");
const wordAt = (ln, w, k = 0) => { let xs = ln.words.filter((q) => nw(q[0]) === w); if (xs.length <= k) xs = ln.words.filter((q) => nw(q[0]).startsWith(w)); const x = xs[k]; if (!x) throw new Error("no word " + w + " in " + ln.id); return x[1]; };
const wordEnd = (ln, w, k = 0) => { let xs = ln.words.filter((q) => nw(q[0]) === w); if (xs.length <= k) xs = ln.words.filter((q) => nw(q[0]).startsWith(w)); return xs[k][2]; };

export const ORDER = Object.keys(LINE).sort();
// breath after the previous line's last sound (rough draft; tuned on the draft). L06 1.0 s: the wet ring lands first. L08 2.6 s: the calm climb (shot 9, creaks only). L14 2.4 s: Safe -> the mirror, the empty hall (shot 15), then the eye.
const GAP = { L01: 0.2, L02: 0.2, L03: 0.25, L04: 0.35, L05: 0.45, L06: 0.3, L07: 0.5, L08: 0.9, L09: 0.4, L10: 0.4, L11: 1.0, L12: 0.6, L13: 0.4, L14: 0.5, L15: 0.5, L16: 0.4, L17: 0.9, L18: 0.5, L19: 0.3, L20: 1.4, L21: 0.5, L22: 1.7, L23: 0.6, L24: 1.0, L25: 1.6, L26: 3.0, L27: 0.3, L28: 1.3 };
{ let prev = null; for (const id of ORDER) { const ln = LINE[id]; ln.at = prev ? prev.end + GAP[id] : 0; ln.end = ln.at + ln.len; prev = ln; } }
for (let i = 1; i < ORDER.length; i++) if (LINE[ORDER[i]].at < LINE[ORDER[i - 1]].end) throw new Error("voices overlap at " + ORDER[i]);
export const DUR = +(LINE.L28.at + LINE.L28.len + 1.2).toFixed(2);   // hard cut ~0.6 s after "you" (the last word)
export const TL_LINES = ORDER.map((id) => LINE[id]);


// ---------------------------------------------------------------- faces (caption placement: the designs keep eyes below y 780, so captions sit in one band)
let FACES = [];
const E = (v) => ease(clamp(v));
const LN = (id) => LINE[id], WD = (id, w, k = 0) => LINE[id].at + wordAt(LINE[id], w, k), WE = (id, w, k = 0) => LINE[id].at + wordEnd(LINE[id], w, k);

// ---------------------------------------------------------------- the shots: the passed design (tools/svg2d/scenes/auf-sheet.mjs SHOTS), each with
// its own time u, a progress p (AS.ACT.p: the shot's action), a tracking scroll v (AS.ACT.v) and a slow camera push
const SHOTS = [];
const shot = (id, n, line, off, o = {}) => SHOTS.push({ id, n, line, off, ...o });
// first 10 s: same lane, same threat, a new framing every <= 2.5 s with real action (hook trial F1)
shot("0", 0, "L00", () => 0, { push: [1.0, 1.08], f0: 1 });                                       // F1 frame 0: shadow with a second head, he walks
shot("1", 1, "L01", () => LN("L01").at - 0.1, { push: [1.0, 1.12], pan: [-20, 20], act: 1 });   // the hands slide over his shoulders
shot("2", 2, "L02", () => LN("L02").at - 0.1, { push: [1.0, 1.14], pan: [30, -30] });              // the prints get deeper
shot("3", 3, "L03", () => LN("L03").at - 0.1, { push: [1.0, 1.08], v: 1380, act: 1 });             // he can't turn his head; its head above his
shot("3b", 3, "L03", () => WE("L03", "aufhocker") + 0.05, { push: [1.3, 1.42], fy: 780, pan: [-100, -150], v: () => 10000 * Math.round(100 * (SHOTS.find((q) => q.id === "3b").at - SHOTS.find((q) => q.id === "3").at)) + 1381, act: 1 }); // punch-in on the two heads; v (read per frame) carries shot 3's length so the lane/lamp scroll CONTINUES from 3's last frame
shot("4", 4, "L04", () => LN("L04").at - 0.1, { push: [1.0, 1.1], v: 500, pan: [-25, 25], act: 1 });  // the churchyard, the clock at 11:56
shot("4b", 4, "L04", () => WD("L04", "by") - 0.1, { push: [1.3, 1.42], fy: 700, v: 501, act: 1 });          // up to the crosses and the clock: "By bridges. By churchyards."
shot("5", 5, "L05", () => LN("L05").at - 0.1, { push: [1.0, 1.14], pan: [20, -20], act: 1 });      // the backpack drops ... his knees stay bent
shot("6", 6, "L07", () => LN("L07").at - 0.35, { push: [1.0, 1.16], pan: [-30, 0] });             // ECU his ear: "Carry me."
shot("7", 7, "L08", () => LN("L08").at - 0.4, { push: [1.0, 1.1], pan: [-25, 25], v: 0, act: 1 });               // earlier tonight: Oma wraps his scarf
shot("7d", 7, "L08", () => WD("L08", "don't") - 0.1, { push: [1.4, 1.5], fy: 980, pan: [60, 30], v: 1, act: 1 }); // closer on her hands at his scarf
shot("8", 8, "L09", () => LN("L09").at - 0.1, { push: [1.0, 1.1], pan: [25, -25], v: 0, act: 1 });              // Oma close: Opa
shot("8b", 8, "L09", () => WD("L09", "he") - 0.1, { push: [1.3, 1.4], fy: 1000, pan: [0, -20], v: 1, act: 1 });  // punch-in: "He never stood straight again."
shot("7b", 7, "L10", () => LN("L10").at - 0.1, { push: [1.15, 1.25], fy: 900, pan: [-40, 0], v: 2, act: 1 });   // the rule, closer on the two of them
shot("7c", 7, "L10", () => WD("L10", "when") - 0.1, { push: [1.0, 1.08], pan: [30, -10], v: 3, act: 1 });       // wide again: "When the church bell rings..."
shot("9", 9, "L11", () => LN("L11").at - 0.9, { push: [1.0, 1.1], act: 1 });                     // calm: the last bus pulls away
shot("10", 10, "L12", () => LN("L12").at - 0.2, { push: [1.0, 1.14], pan: [-20, 20], act: 1 });           // the little dog, he pats it (shadow too long)
shot("11", 11, "L13", () => LN("L13").at - 0.2, { push: [1.0, 1.08], act: 1 });                   // "Go home!" ... it is closer every time
shot("11b", 11, "L14", () => WD("L14", "a") - 0.1, { push: [1.35, 1.45], fy: 1500, pan: [260, 240], v: 1, act: 1 }); // on the dog: closer, bigger
shot("12", 12, "L15", () => LN("L15").at - 0.2, { push: [1.0, 1.1], act: 1 });                   // its shadow grows up the bank
shot("13", 13, "L16", () => LN("L16").at - 0.15, { push: [1.05, 1.0], act: 1 });                  // the leap (pull back)
shot("14", 14, "L17", () => LN("L17").at - 0.5, { push: [1.0, 1.18], act: 1 });                   // 11:58, the hand ticks over
shot("15", 15, "L18", () => LN("L18").at - 0.2, { push: [1.45, 1.5], fy: 900, pan: [-216, -200] }); // the phone: Lukas side, bent double
shot("15c", 15, "L19", () => LN("L19").at - 0.1, { push: [1.45, 1.5], fy: 900, pan: [216, 200] }); // Oma side: "Lukas, listen."
shot("15b", 15, "L19", () => WD("L19", "whatever") - 0.1, { push: [1.0, 1.06] });                 // both: "Whatever you do... don't fall."
shot("16", 16, "L20", () => LN("L20").at - 1.2, { push: [1.0, 1.14], act: 1 });                   // calm: the bridge, he leans over
shot("17", 17, "L21", () => LN("L21").at - 0.3, { push: [1.0, 1.16] });                           // THE REFLECTION (held)
shot("18", 18, "L22", () => LN("L22").at - 0.3, { push: [1.0, 1.1], act: 1 });                            // five lamps, he trudges on
shot("18b", 3, "L22", () => WD("L22", "with") - 0.1, { push: [1.1, 1.2], fy: 900, pan: [-30, -60], v: -1700, act: 1 }); // side, close: every lamp he bends lower
shot("19", 19, "L23", () => LN("L23").at - 0.3, { push: [1.0, 1.16], pan: [-20, 20] });            // he falls to one knee, the arm at his throat
shot("20", 20, "L24", () => LN("L24").at - 0.9, { push: [1.0, 1.08], act: 1 });                   // BONG: it shrieks and lets go
shot("21", 21, "L25", () => LN("L25").at - 0.6, { push: [1.0, 1.1] });                            // Oma pulls him in. "Safe."
shot("22", 22, "L25", () => LN("L25").end + 0.6, { push: [1.0, 1.14], act: 1 });                  // the dents (silent), her hand brushes, stops
shot("23", 23, "L26", () => LN("L26").at - 0.5, { push: [1.0, 1.08], act: 1 });                   // the backpack on the hook
shot("23b", 23, "L27", () => LN("L27").at - 0.1, { push: [1.2, 1.32], fy: 1000, pan: [40, 0], v: 1, act: 1 }); // "I dropped it. In the lane."
shot("24", 24, "L28", () => LN("L28").at - 1.4, { push: [1.0, 1.5], fy: 300, pan: [0, -300] });   // wet paw prints up the stairs. Cut.

// ---------------------------------------------------------------- timeline
for (const s of SHOTS) { const ln = LINE[s.line]; let a = s.off(); if (a < ln.at - 0.12) a = ln.at - 0.12; s.at = Math.max(0, a); }
SHOTS.forEach((s, i) => { s.end = i + 1 < SHOTS.length ? SHOTS[i + 1].at : DUR; });
for (const s of SHOTS) if (s.end - s.at < 0.2) throw new Error("shot too short " + s.id + " " + s.at.toFixed(2) + "-" + s.end.toFixed(2));
for (let i = 1; i < SHOTS.length; i++) if (SHOTS[i].at < SHOTS[i - 1].at) throw new Error("shots out of order " + SHOTS[i].id);

export const TIMELINE = SHOTS;
export const WDt = WD, WEt = WE;
const holdEnd = (i) => Math.min(i + 1 < ORDER.length ? LINE[ORDER[i + 1]].at - 0.13 : 1e9, LINE[ORDER[i]].end + 0.3);
const lineAtTime = (t) => { let k = null; ORDER.forEach((id, i) => { const ln = LINE[id]; if (t >= ln.at - 0.04 && t < holdEnd(i)) k = ln; }); return k; };

// ---------------------------------------------------------------- captions: upper third; moved down only when a face sits there
// one consistent upper-third band (y 300-620): the first slot clear of every face; shots are framed to leave that band free
const CAPY = [400, 320, 250, 470, 560, 620];
const OPT = { key: KEY, keyColor: "#ffc04a", maxFs: 74, width: 940, wrapAt: 19, reveal: true };
function capBox(ph, y) {
  const ws = ph.ws.map((q) => q[0]), len = (a) => a.join(" ").length;
  let k = ws.length;
  if (len(ws) > OPT.wrapAt && ws.length > 1) { let best = 1e9; for (let i = 1; i < ws.length; i++) { const d = Math.abs(len(ws.slice(0, i)) - len(ws.slice(i))); if (d < best) { best = d; k = i; } } }
  const rows = k < ws.length ? [ws.slice(0, k), ws.slice(k)] : [ws], mx = Math.max(...rows.map(len)), fs = Math.min(OPT.maxFs, Math.round(OPT.width / Math.max(1, mx * 0.6)));
  const w = mx * fs * 0.6 + 24, h = rows.length * fs * 1.08 + 12;
  return { x0: 540 - w / 2, x1: 540 + w / 2, y0: y - h / 2, y1: y + h / 2 };
}
const hit = (b, f) => { const dx = Math.max(b.x0 - f.x, 0, f.x - b.x1), dy = Math.max(b.y0 - f.y, 0, f.y - b.y1); return dx * dx + dy * dy < (f.r * 0.62 + 10) ** 2; };
const facesAt = (t) => { FACES = []; bodyAt(t); const f = FACES; FACES = []; return f; };
const CAPCACHE = new Map();
function capY(ln, pi, ph, time) {
  if (shotAt(time).capY) return shotAt(time).capY;
  const sg = shotAt(time), key = ln.id + ":" + pi + ":" + sg.id;
  if (CAPCACHE.has(key)) return CAPCACHE.get(key);
  const t0 = Math.max(ln.at + ph.at, sg.at), t1 = Math.min(pi + 1 < ln.phrases.length ? ln.at + ln.phrases[pi + 1].at : ln.end + 0.3, sg.end);
  const fs = [t0 + 0.05, (t0 + t1) / 2, t1 - 0.08].map((t) => facesAt(Math.min(t, DUR - 0.01))).flat();
  let best = null, bs = 1e9;
  for (const y of CAPY) { const b = capBox(ph, y); const bad = fs.filter((f) => hit(b, f)).length; if (!bad) { best = y; break; } if (bad < bs) { bs = bad; best = y; } }
  CAPCACHE.set(key, best); return best;
}
function captions(t) {
  const ln = lineAtTime(t); if (!ln) return "";
  const u = t - ln.at; let pi = -1; for (let i = 0; i < ln.phrases.length; i++) if (u >= ln.phrases[i].at - 0.04) pi = i;
  if (pi < 0) return "";
  return captionSvg(ln.phrases, u, { ...OPT, y: capY(ln, pi, ln.phrases[pi], t) });
}
export const SUBS = { on: true };
function shotAt(time) { let s = SHOTS[0]; for (const q of SHOTS) if (time >= q.at) s = q; return s; }
function bodyAt(time) {
  L.resetIds();
  const s = shotAt(time), t = Math.min(time, DUR - 1e-6), u = t - s.at, dur = s.end - s.at, pr = clamp(u / dur);
  AS.ACT.p = s.act ? pr : null; AS.ACT.v = s.v || 0;
  const full = s.f0 ? AS.shotSVG(0, u - 1.3) : AS.shotSVG(s.n, u + 0.3);
  const a = full.indexOf(">") + 1, inner = full.slice(a, full.lastIndexOf("</svg>"));
  const k = lerp(s.push[0], s.push[1], E(pr)), cy = s.fy || 960, pn = s.pan || [0, 0], dx = lerp(pn[0], pn[1], E(pr));
  return { body: full.slice(0, a) + `<g transform="translate(${n(540 + dx)},${cy}) scale(${L.ns(k)}) translate(-540,${-cy})">${inner}</g>`, shot: s.id };
}
export function parts(time) {
  FACES = [];
  const b = bodyAt(time), fcs = FACES.slice();
  return { pic: b.body, cap: captions(time), shot: b.shot, faces: fcs };
}
export const LINES = ORDER.map((id) => ({ id, t0: LINE[id].at, t1: LINE[id].end }));
export function probe(time) {
  const p = parts(time), ln = lineAtTime(time);
  let caption = null, captionLine = null;
  if (SUBS.on && ln && p.cap) {
    const u = time - ln.at; let pi = -1; for (let i = 0; i < ln.phrases.length; i++) if (u >= ln.phrases[i].at - 0.04) pi = i;
    if (pi >= 0) { const b = capBox(ln.phrases[pi], capY(ln, pi, ln.phrases[pi], time)); caption = { x0: b.x0, y0: b.y0, x1: b.x1, y1: b.y1 }; captionLine = ln.id; }
  }
  return { shot: p.shot, faces: p.faces.map((f, i) => ({ id: "f" + i, x: f.x, y: f.y, r: f.r })), props: [], caption, captionLine };
}
export function draw(time) { const p = parts(time); return p.pic + (SUBS.on ? p.cap : "") + "</svg>"; }


