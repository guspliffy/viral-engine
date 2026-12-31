// Legend: the Hidebehind, code-drawn ROUGH DRAFT 1 (shots: SHOTS.md, lines: lines.json, designs: tools/svg2d/lib/legend-hide.mjs).
//   node storyboards/series/legend/hidebehind/hb-render.mjs <out-subs.mp4> <out-nosubs.mp4> [--from s --to s]
// Voice-led like sandman/sm.mjs: each line starts when the previous line's last sound has ended (+ a gap); no voice is cut.
// HB_DEV=1: stand-in timing for takes that are not written yet.
import { readFileSync, existsSync } from "node:fs";
import * as L from "../../../../tools/svg2d/lib/legend.mjs";
import * as HB from "../../../../tools/svg2d/lib/legend-hide.mjs";
import { align, phrases, captionSvg } from "../../../../tools/svg2d/lib/captions.mjs";
const { lerp, clamp, ease, n } = L;

export const W = 1080, H = 1920, FPS = 30;
const VO = "out/legend-hide/vo", SPEC = JSON.parse(readFileSync("storyboards/series/legend/hidebehind/lines.json", "utf8"));
const KEY = /behind|hidebehind|turn|never|breathed|two|heads|jug|hissed|safe/i;
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;

function readWav(p) {
  const b = readFileSync(p); let o = 12, sr = 44100, data = null;
  while (o < b.length - 8) { const id = b.toString("ascii", o, o + 4), sz = b.readUInt32LE(o + 4); if (id === "fmt ") sr = b.readUInt32LE(o + 12); if (id === "data") { data = b.subarray(o + 8, o + 8 + sz); break; } o += 8 + sz + (sz & 1); }
  return { sr, s: new Int16Array(data.buffer.slice(data.byteOffset, data.byteOffset + (data.length & ~1)), 0, data.length >> 1) };
}
export const DEV = process.env.HB_DEV === "1";
const CAPS = { L02: "Old loggers called it|the Hidebehind.", L03: "Turn as fast as you want.|It's always behind you again.", L04: "It came out of the Wisconsin woods.|Loggers who walked back to camp alone|were never seen again.", L05: "Jug stays on the bottom step.|It can't stand the smell.", L14: "A Hidebehind never leaves.|It just hides...|behind you." };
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
const GAP = { L01: 0.25, L02: 0.25, L03: 0.3, L04: 0.35, L05: 0.6, L06: 0.9, L08: 2.6, L09: 0.5, L10: 0.45, L11: 1.4, L12: 0.6, L14: 2.4 };
{ let prev = null; for (const id of ORDER) { const ln = LINE[id]; ln.at = prev ? prev.end + GAP[id] : 0; ln.end = ln.at + ln.len; prev = ln; } }
for (let i = 1; i < ORDER.length; i++) if (LINE[ORDER[i]].at < LINE[ORDER[i - 1]].end) throw new Error("voices overlap at " + ORDER[i]);
export const DUR = +(LINE.L14.at + LINE.L14.len + 0.6).toFixed(2);   // hard cut ~0.6 s after "you" (the last word)
export const TL_LINES = ORDER.map((id) => LINE[id]);

// ---------------------------------------------------------------- faces (caption placement)
let FACES = [];
const face = (x, y, r) => { FACES.push({ x, y, r }); };
const fh = (p, r) => { if (p) face(p.x, p.y, r * 1.25); };
const talkAt = (ln, lu) => clamp(ln.env[Math.round(lu * FPS)] ?? 0);
const frame = (inner, vig = 0.8) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${HB.defs()}${inner}${vig ? HB.vignette(vig) : ""}`;
// camera: scale k about (cx, cy), then pan (dx, dy); faces registered inside fn follow the same transform
const cam = (k, cx, cy, dx, dy, fn) => { const i0 = FACES.length, inner = fn(); for (let i = i0; i < FACES.length; i++) { const q = FACES[i]; q.x = cx + (q.x - cx) * k + dx; q.y = cy + (q.y - cy) * k + dy; q.r *= k; } return `<g transform="translate(${n(dx)},${n(dy)}) translate(${cx},${cy}) scale(${n(k * 1000) / 1000}) translate(${-cx},${-cy})">${inner}</g>`; };
const bg = (a, b) => `<defs><linearGradient id="bgx" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#bgx)"/>`;
const zoomF = (s, k, cx, cy) => `<g transform="translate(${540 - cx * k},${960 - cy * k}) scale(${k})">${s}</g>`;   // the sheet's own camera (centre point to screen centre)
const sh = (t, a, p = 1) => Math.sin(t * a) * p;

// ---------------------------------------------------------------- the shots
const SHOTS = [];
const shot = (id, line, off, fn) => SHOTS.push({ id, line, off, fn });
const LN = (id) => LINE[id], WD = (id, w, k = 0) => LINE[id].at + wordAt(LINE[id], w, k), WE = (id, w, k = 0) => LINE[id].at + wordEnd(LINE[id], w, k);
const TALK = (x, who) => (x.ln.who === who ? talkAt(x.ln, x.lu) : 0);
const E = (v) => ease(clamp(v));
const kf = (kd) => kd.mouths.forEach((m) => face(m.x, m.y - 14, 42));


const SC = (s) => s;   // shots draw at full frame; cam() adds the push
const rail0 = (s, X, t) => s.railAt(X);
// 1 L00 FRAME 0 (F1): he clicks the hall light off at the bottom of the stairs; fingers round the newel post right behind him, the eye beside his shoulder. Click ~1.15 s.
shot("1", "L00", () => 0, (u, x) => cam(lerp(1.0, 1.1, E(u / x.dur)), 520, 760, 0, 0, () => { face(430, 600, 150); face(560, 620, 110); return HB.frame0(u); }));
// 2 L01 punch-in over his back climbing; the long fingers slide up the banister rail after him
shot("2", "L01", () => LN("L01").at - 0.15, (u, x) => cam(lerp(1.08, 1.18, E(u / x.dur)), 540, 1000, 0, 0, () => {
  const tt = u + 3, s = HB.stairUp(tt, { cam: "low" }), p = s.stepAt(3 + u * 1.1, 0.62), e = HB.eli({ ...p, view: "back", step: 1.1 + u * 1.3, gait: "climb" }, tt), X = 0.5 + 0.12 * E(u / x.dur), r = s.railAt(X), r2 = s.railAt(X + 0.28), ang = Math.atan2(r2.y - r.y, r2.x - r.x) * 180 / Math.PI + 90, kk = r.s / 100 * 1.2, c = Math.cos(ang * Math.PI / 180), sn = Math.sin(ang * Math.PI / 180);
  const arm = HB.hbArm({ root: { x: r.x - 280, y: r.y + 360 }, wrist: { x: r.x - c * 0.03 * r.s, y: r.y - sn * 0.03 * r.s + 6 }, k: kk, hand: 0, bendArm: -0.2, shadow: 0, fade: { x0: r.x - 290, x1: r.x - 130 } }, tt);
  return s.back + s.steps + arm.svg + s.rail + HB.hbFingers({ x: r.x - c * 0.042 * r.s, y: r.y - sn * 0.042 * r.s, rot: ang, k: kk, ext: [0.9, 0.75, 1], droop: 0.7 }, tt) + e.svg + s.light();
}));
// 3 L02 side, step 4: he freezes, neck hairs up; it leans out from behind the spindles close to his ear (peek grows)
shot("3", "L02", () => LN("L02").at - 0.1, (u, x) => cam(lerp(1.25, 1.36, E(u / x.dur)), 290, 1000, lerp(70, 50, E(u / x.dur)), 0, () => {
  const tt = u + 5, s = HB.stairSide(tt, { m: 600, ox: -150, oy: 1900 }), p = s.step(4), fr = E(u / 0.5), e = HB.eli({ x: p.x, y: p.y, k: 6, view: "side", fear: lerp(0.4, 1, fr), hunch: fr, nape: fr, hairLift: 0.5 * fr, wN: [-3, -74], wF: [6, -74], handN: "grip", handF: "grip" }, tt), fx = p.x - 262;
  const face_ = HB.hbFace({ x: fx, y: e.head.y - 60, k: 8.6, side: 1, peek: lerp(0.2, 0.85, E((u - 0.3) / 1.4)), look: [1, 0.5], blink: clamp(1 - Math.abs(u - 1.7) / 0.09), fade: { x0: fx + 38, x1: fx + 66 } }, tt), xr = p.x - 150, ry = s.railAt(xr) - 0.035 * 600;
  const arm = HB.hbArm({ root: { x: p.x - 440, y: ry + 150 }, wrist: { x: xr - 10, y: ry + 20 }, k: 8.6, hand: 0, bendArm: 0.25, shadow: 0, fade: { x0: p.x - 420, x1: p.x - 250 } }, tt);
  fh(e.head, 70); face(fx + 40, e.head.y - 60, 80);
  return s.back + face_.svg + arm.svg + s.stairs + e.svg + s.rail + HB.hbFingers({ x: xr, y: ry, rot: 54, k: 8.6, ext: [1, 0.8, 0.95] }, tt) + s.light() + face_.glow;
}));
// 4 L03 "Turn as fast as you want": whip as he spins to look down the stairs: clear below, coats swinging; fingers curl over the rail right by the camera (behind him)
shot("4", "L03", () => LN("L03").at - 0.15, (u, x) => {
  const wh = 1 - E(u / 0.28), tt = u + 7, sd = HB.stairDown(tt, { light: 0, coats: 7 * Math.exp(-u * 1.2) }), p = sd.stepAt(5, 0.48), e = HB.eli({ ...p, view: "back", arms: "freeze", fear: 1, hunch: 0.8, shadow: 0 }, tt);
  const fg = HB.hbFingers({ x: 1010, y: 1380 - 30 * E((u - 0.6) / 0.8), rot: 200, k: 13, ext: [0.6 + 0.35 * E((u - 0.5) / 0.7), 0.5 + 0.3 * E((u - 0.6) / 0.7), 0.7] }, tt);
  return HB.view(sd.back + sd.lamp(0) + sd.stepArr.slice(0, 5).join("") + e.svg + sd.stepArr.slice(5).join("") + sd.rail + sd.light(0), { rot: -9 * wh, z: lerp(1.04, 1.12, E(u / 1.6)) + 0.08 * wh, x: 540 + 120 * wh, y: 960 }) + `<rect x="900" y="1240" width="260" height="70" fill="#5a3a26" stroke="#1b1a38" stroke-width="3" transform="rotate(-24 1000 1270)"/>` + fg;
});
// 5 L03 "...always behind you again": the step he just left; long fingers come to rest on it and tap once
shot("5", "L03", () => WD("L03", "always") - 0.25, (u, x) => cam(lerp(1.0, 1.12, E(u / x.dur)), 540, 1040, 0, 0, () => { const s = HB.stepClose(u + 9, { fingers: 0.35 + 0.65 * E(u / 0.9), curl: [0.5 + 0.3 * Math.max(0, Math.sin(u * 6)) * clamp((u - 1) / 0.2), 0.35, 0.6], light: 0 }); return s.back + s.mid + s.front + s.light(0); }));
// 6 L04 the landing window: black pines and snow; in the glass the stairs behind him and a shape. Backstory line over the threat, same house.
shot("6", "L04", () => LN("L04").at - 0.1, (u, x) => cam(lerp(1.0, 1.14, E(u / x.dur)), 540, 760, 0, 0, () => { const tt = u + 11, s = HB.landingWindow(tt, { shape: 0.5 + 0.45 * E(u / x.dur), look: [0.6, 0.5] }), e = HB.eli({ x: 790, y: 1580 + 124.5 * 14, k: 14, view: "back", shadow: 0, fear: 0.6, nape: 0.5 }, tt); return s.back + e.svg + s.light() + HB.breath(700, 1010, 150, tt, 0.4, 2); }));
// 6b L04 "Loggers who walked back...": punch into the glass: the shape on the stairs behind him in the reflection
shot("6b", "L04", () => WD("L04", "loggers") - 0.1, (u, x) => cam(lerp(1.6, 1.75, E(u / x.dur)), 540, 640, 0, 0, () => { const tt = u + 13.5, s = HB.landingWindow(tt, { shape: 0.95, look: [0.6, 0.5] }), e = HB.eli({ x: 790, y: 1580 + 124.5 * 14, k: 14, view: "back", shadow: 0, fear: 0.8, nape: 0.8 }, tt); return s.back + e.svg + s.light() + HB.breath(700, 1010, 150, tt, 0.5, 2); }));
// 7 L05 earlier tonight, warm: Grandpa bends and sets the jug on the bottom step ("Jug stays on the bottom step.")
shot("7", "L05", () => LN("L05").at - 0.3, (u, x) => cam(lerp(1.0, 1.08, E(u / x.dur)), 420, 1500, 0, 0, () => {
  const tt = u + 13, s = HB.stairSide(tt, { m: 600, ox: 590, oy: 1700, light: 1 }), a = s.step(1), lo = E(u / 1.1), j = HB.jug({ x: a.x + 6, y: a.y - 6 - 90 * (1 - lo), k: 6 }), gx = 330, g = HB.grandpa({ x: gx, y: 1716, k: 6, pose: "bend", bend: 0.6 + 0.4 * lo, wN: [(j.neck.x + 26 - gx) / 6, (j.neck.y - 1716) / 6 - 3], handN: "grip", talk: 0.15 + 0.85 * TALK(x, "G") }, tt);
  fh(g.head, 60); return s.back + s.stairs + s.rail + j.svg + g.svg + s.light(1);
}));
// 7b L05 "It can't stand the smell.": by the fire, Grandpa points at the jug, Eli listens
shot("7b", "L05", () => WD("L05", "it") - 0.15, (u, x) => cam(lerp(1.02, 1.1, E(u / x.dur)), 640, 1300, 0, 0, () => {
  const tt = u + 15, r = HB.livingRoom(tt), c = { x: 900, y: r.floorY + 150 }, ch = HB.armchair(c.x, c.y, 6, -1), g = HB.grandpa({ ...c, k: 6, flip: -1, pose: "sit", talk: 0.15 + 0.85 * TALK(x, "G"), wF: [27, -90], handF: "point" }, tt), e = HB.eli({ x: 450, y: r.floorY + 230, k: 6, view: "side", smile: 0.3, look: 0.4, blink: clamp(1 - Math.abs(u - 0.8) / 0.08) }, tt);
  fh(g.head, 60); fh(e.head, 60); return r.back + ch.back + g.svg + ch.front + HB.jug({ x: 630, y: r.floorY + 215, k: 6.2 }).svg + e.svg + r.light();
}));
// 8 L06 now, moon-blue: the bottom step, a wet ring where the jug stood; fingers creep in from the dark
shot("8", "L06", () => LN("L06").at - 0.5, (u, x) => cam(lerp(1.0, 1.16, E(u / x.dur)), 650, 1060, 0, 0, () => { const s = HB.stepClose(u + 17, { ring: 1, fingers: 0.3 * E((u - 1.2) / 1.4), light: 0 }); return s.back + s.mid + s.front + s.light(0); }));
// 9 calm: he climbs slowly to the landing, Grandpa's door with its lamp line, the hall mirror glints at the end (plant). No line, creaks only.
shot("9", "L06", () => LN("L06").end + 0.25, (u, x) => cam(lerp(1.0, 1.1, E(u / x.dur)), 600, 900, 0, 0, () => { const tt = u + 19, s = HB.stairUp(tt, { cam: "high" }), p = s.stepAt(10 + u * 0.5, 0.7), e = HB.eli({ ...p, view: "back", step: 0.9 + u * 0.9, gait: "climb", shadow: 0 }, tt); return s.back + s.steps + s.rail + e.svg + s.light(); }));
// 10 L08 ECU his neck: hair lifts in a breath from behind, twice
shot("10", "L08", () => LN("L08").at - 0.3, (u, x) => cam(lerp(1.0, 1.06, E(u / x.dur)), 540, 900, 0, 0, () => HB.neckClose(u + 22, { lift: 0.3 + 0.6 * Math.max(0, Math.sin(u * 3.2)), nape: E(u / 0.5), breath: 0.6 + 0.4 * Math.max(0, Math.sin(u * 3.2)) })));
// 11 L09 the log wall in the hall-lamp light: his shadow, a second head leans out next to it, then back
shot("11", "L09", () => LN("L09").at - 0.3, (u, x) => cam(lerp(1.0, 1.05, E(u / x.dur)), 540, 900, 0, 0, () => HB.shadowWall(u + 24, { second: E((u - 0.2) / 0.6) * (1 - E((u - x.dur + 0.5) / 0.4)) })));
// 12 L10 he runs into Grandpa's room for the jug (Grandpa snores)
shot("12", "L10", () => LN("L10").at - 0.2, (u, x) => cam(lerp(1.0, 1.08, E(u / x.dur)), 540, 1300, 0, 0, () => { const tt = u + 26, r = HB.grandpaRoom(tt), jp = r.spots.jug, e = HB.eli({ x: jp.x + lerp(560, 250, E(u / 0.9)), y: jp.y + 50, k: 6.6, view: "side", flip: -1, step: 0.9 + u * 2.4, gait: "run", wN: [21, -50], fear: 0.8 }, tt); fh(e.head, 60); return r.back + r.bed + HB.jug(jp).svg + e.svg + r.light(); }));
// 12b he rips the cork out; the smell
shot("12b", "L10", () => LN("L10").end + 0.1, (u, x) => cam(lerp(1.04, 1.12, E(u / x.dur)), 600, 1200, 0, 0, () => { const tt = u + 28, r = HB.grandpaRoom(tt), e = HB.eli({ x: 600, y: 1800, k: 9.4, view: "side", flip: -1, hold: "uncork", cork: E((u - 0.15) / 0.3), fear: 0.7 }, tt); fh(e.head, 90); return r.back + r.bed + e.svg + r.light() + HB.wisps(600 - 9.4 * 13.4, 1800 - 9.4 * 92, 200, tt, E((u - 0.3) / 0.5)); }));
// 13 L11 from the doorway: a hiss; the long fingers snap back off his shoulder into the dark stairwell
shot("13", "L11", () => LN("L11").at - 0.1, (u, x) => cam(lerp(1.0, 1.1, E(u / x.dur)), 600, 1000, 0, 0, () => { face(232, 720, 110); return HB.snapBack(u + 30, { retreat: E((x.s.at + u - WD("L11", "let")) / 0.35), hiss: clamp(u / 0.4) }); }));
// 14 L12 "Safe.": he walks down the hall hugging the jug, breathes out
shot("14", "L12", () => LN("L12").at - 0.3, (u, x) => cam(lerp(1.0, 1.06, E(u / x.dur)), 540, 1300, 0, 0, () => { const tt = u + 33, h = HB.hall(tt, { m: 560, cx: -0.1 }), e = HB.eli({ x: lerp(560, 700, u / x.dur), y: h.floorY + 150, k: 6.2, view: "side", step: 1.0 + u * 1.4, gait: "walk", hold: "jug", smile: 0.4, open: 0.8 }, tt); fh(e.head, 60); return h.back + e.svg + h.light(); }));
// 15 the hall mirror: he checks behind him without turning; the hall is empty. Relief.
shot("15", "L12", () => LN("L12").end + 0.6, (u, x) => cam(lerp(1.0, 1.08, E(u / x.dur)), 570, 700, 0, 0, () => { face(526, 760, 120); return HB.mirrorShot(u + 35, { peek: 0 }); }));
// 16 L14 THE MIRROR: one pale eye leans out from behind his own head; hold; cut 0.6 s after "you"
shot("16", "L14", () => LN("L14").at - 1.0, (u, x) => cam(lerp(1.3, 1.45, E(u / x.dur)), 570, 720, 0, 0, () => { face(526, 760, 120); return HB.mirrorShot(u + 38, { peek: E(u / 1.6), blink: clamp(1 - Math.abs(u - 2.6) / 0.1) }); }));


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
  L.resetIds(); HB.resetIds();
  const s = shotAt(time), t = Math.min(time, DUR - 1e-6), u = t - s.at, ln = lineAtTime(t) || LINE[s.line];
  const vig = ["10", "16"].includes(s.id) ? 0.5 : 0.7;
  return { body: frame(s.fn(u, { ln, lu: t - ln.at, t, s, dur: s.end - s.at }), vig), shot: s.id };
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

