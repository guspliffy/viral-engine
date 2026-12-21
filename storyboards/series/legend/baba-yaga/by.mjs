// Legend: Baba Yaga and Vasilisa, code-drawn ROUGH DRAFT 1 (shot list: SHOTS.md, lines: lines.json, music: SOL-MUSIC.md).
//   node storyboards/series/legend/baba-yaga/by-render.mjs <out-subs.mp4> <out-nosubs.mp4> [--from s --to s]
// Voice-led like sandman/sm.mjs: each line starts when the previous line's last sound has ended (+ a gap); no voice is cut.
// BY_DEV=1: stand-in timing for takes that are not written yet. No banner, no lettering except the subtitles.
import { readFileSync, existsSync } from "node:fs";
import * as L from "../../../../tools/svg2d/lib/legend.mjs";
import * as RUS from "../../../../tools/svg2d/lib/legend-russia.mjs";
import { align, phrases, captionSvg } from "../../../../tools/svg2d/lib/captions.mjs";
const { lerp, clamp, tr, ease, blinkAmt, n, P } = L;

export const W = 1080, H = 1920, FPS = 30;
const VO = "out/legend-yaga/vo", SPEC = JSON.parse(readFileSync("storyboards/series/legend/baba-yaga/lines.json", "utf8"));
const KEY = /hands|skulls|eyes|eats|eat|ash|fire|riders?|curious|candle/i;
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;

function readWav(p) {
  const b = readFileSync(p); let o = 12, sr = 44100, data = null;
  while (o < b.length - 8) { const id = b.toString("ascii", o, o + 4), sz = b.readUInt32LE(o + 4); if (id === "fmt ") sr = b.readUInt32LE(o + 12); if (id === "data") { data = b.subarray(o + 8, o + 8 + sz); break; } o += 8 + sz + (sz & 1); }
  return { sr, s: new Int16Array(data.buffer.slice(data.byteOffset, data.byteOffset + (data.length & ~1)), 0, data.length >> 1) };
}
export const DEV = process.env.BY_DEV === "1";
const capText = (ln) => { if (SPEC.captions?.[ln.id]) return SPEC.captions[ln.id]; const ws = ln.text.split(/\s+/), tot = ln.text.length, k = Math.ceil(tot / 36); if (k < 2) return ln.text; const out = [[]]; let acc = 0; for (const w of ws) { if (out.length < k && acc + w.length / 2 > tot * out.length / k) { out.push([]); } out[out.length - 1].push(w); acc += w.length + 1; } return out.map((a) => a.join(" ")).join("|"); };
export const LINE = Object.fromEntries(SPEC.lines.map(([id, who, text]) => [id, { id, who, text }]));
export const MISSING = [];
for (const ln of Object.values(LINE)) {
  ln.cuts = [];
  if (!existsSync(`${VO}/${ln.id}.words.json`) || !existsSync(`${VO}/${ln.id}.wav`) || (DEV && process.env.BY_FAKE === "1")) {
    if (!DEV) throw new Error("missing voice " + ln.id);
    MISSING.push(ln.id);
    const ws = ln.text.split(/\s+/), tt = ws.map((w, i) => [w, i * 0.4, i * 0.4 + 0.35]);
    ln.dur = ws.length * 0.4; ln.env = new Array(Math.ceil(ln.dur * FPS)).fill(0.4); ln.words = tt; ln.phrases = phrases(ln.words, ln.text, capText(ln)); ln.len = ln.dur; continue;
  }
  let { sr, s } = readWav(`${VO}/${ln.id}.wav`);
  // long stretches of REAL silence (< -55 dBFS, >= 0.5 s, strictly between two sounds) are shortened to 0.3 s; no sound is touched
  { const h = Math.round(sr / 100), cuts = []; let st = null, lastLoud = 0, firstLoud = null;
    const db = []; for (let i = 0; i + h <= s.length; i += h) { let a = 0; for (let j = i; j < i + h; j++) a += (s[j] / 32768) ** 2; db.push(10 * Math.log10(a / h + 1e-18)); }
    db.forEach((v, i) => { if (v >= -55) { lastLoud = i; if (firstLoud === null) firstLoud = i; } });
    for (let i = 0; i <= db.length; i++) { const q = i < db.length && db[i] < -55; if (q && st === null) st = i; if (!q && st !== null) { if (i - st >= 38 && st > firstLoud && i - 1 < lastLoud) cuts.push([(st + 11) / 100, (i - 11) / 100]); st = null; } }
    ln.cuts = cuts;
    if (cuts.length) { const keep = []; for (let i = 0; i < s.length; i++) { const t = i / sr; if (!cuts.some(([a, b]) => t >= a && t < b)) keep.push(s[i]); } s = Int16Array.from(keep); } }
  ln.shift = (t) => t - ln.cuts.reduce((a, [c0, c1]) => a + Math.max(0, Math.min(t, c1) - c0), 0);
  ln.dur = s.length / sr;
  const hop = Math.round(sr / FPS), env = []; let last = 0;
  for (let i = 0; i < s.length; i += hop) { let a = 0; for (let j = i; j < Math.min(s.length, i + hop); j++) a += (s[j] / 32768) ** 2; const r = Math.sqrt(a / hop); env.push(r); if (r > 0.004) last = (i + hop) / sr; }
  const mx = Math.max(...env) || 1; ln.env = env.map((v) => clamp((v / mx - 0.08) * 1.6));
  ln.words = align(ln.text.split(/\s+/), JSON.parse(readFileSync(`${VO}/${ln.id}.words.json`, "utf8")).map(([w, a, b]) => [w, ln.shift(a), ln.shift(b)]));
  ln.phrases = phrases(ln.words, ln.text, capText(ln));
  ln.len = Math.max(last, ln.words[ln.words.length - 1][2]);
}
const nw = (w) => w.toLowerCase().replace(/[^a-z0-9']/g, "");
const wordAt = (ln, w, k = 0) => { let xs = ln.words.filter((q) => nw(q[0]) === w); if (xs.length <= k) xs = ln.words.filter((q) => nw(q[0]).startsWith(w)); const x = xs[k]; if (!x) throw new Error("no word " + w + " in " + ln.id); return x[1]; };
const wordEnd = (ln, w, k = 0) => { let xs = ln.words.filter((q) => nw(q[0]) === w); if (xs.length <= k) xs = ln.words.filter((q) => nw(q[0]).startsWith(w)); return xs[k][2]; };

export const ORDER = Object.keys(LINE).sort();
// breath after the previous line's last sound: short inside a scene, longer on a scene change
const GAP = { L02: 0.3, L03: 0.3, L04: 0.45, L05: 0.25, L06: 0.3, L07: 0.45, L08: 0.3, L09: 0.5, L10: 0.4, L11: 0.35, L12: 0.5, L13: 0.4, L14: 0.3, L15: 0.3, L16: 0.4, L17: 0.25, L18: 0.25, L19: 0.4, L20: 0.5, L21: 0.3, L22: 0.25, L23: 0.25, L24: 0.45, L25: 0.5, L26: 0.45, L27: 0.5, L28: 0.55, L29: 0.4 };
{ let prev = null; for (const id of ORDER) { const ln = LINE[id]; ln.at = prev ? prev.end + GAP[id] * 0.7 : 0; ln.end = ln.at + ln.len; prev = ln; } }
for (let i = 1; i < ORDER.length; i++) if (LINE[ORDER[i]].at < LINE[ORDER[i - 1]].end) throw new Error("voices overlap at " + ORDER[i]);
export const DUR = +(LINE.L29.at + wordEnd(LINE.L29, "asking") + 0.05).toFixed(2);   // HARD CUT on the last word "asking"
export const TL_LINES = ORDER.map((id) => LINE[id]);

// ---------------------------------------------------------------- faces / things a caption must not cover
let FACES = [];
const face = (x, y, r) => { if (x != null) FACES.push({ x, y, r }); };
// a keep-out for things that are not faces (skull eyes, hands, the doll): the circle is pulled inside the frame so it never counts as a framing fault
const keep = (x, y, r) => { if (x == null || x < 0 || x > W || y < 0 || y > H) return; const d = Math.min(x, W - x, y, H - y), r2 = Math.min(r, d / 0.8); if (r2 > 18) FACES.push({ x, y, r: r2 }); };
const faceOf = (o, pad = 1) => { if (o && o.face) face(o.face.x, o.face.y, o.face.r * pad); return o; };
const skullsOf = (s, mul = 0.9) => { for (const q of s.skulls || []) keep(q.x, q.y, Math.max(30, q.r * mul)); return s; };
const talkAt = (ln, lu) => clamp(ln.env[Math.round(lu * FPS)] ?? 0);
const bl = (t, seed = 0) => blinkAmt(t, [0.6 + seed, 2.1 + seed * 1.7, 3.9 + seed, 5.5 + seed * 0.6, 7.7 + seed, 9.2 + seed * 1.3]);
const frame = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${RUS.defs()}${inner}${RUS.grade()}${RUS.vignette()}`;
const zoom = (k, cx, cy, inner) => `<g transform="translate(${cx},${cy}) scale(${n(k * 1000) / 1000}) translate(${-cx},${-cy})">${inner}</g>`;
const dark = (a, col = "#02030a") => `<rect width="${W}" height="${H}" fill="${col}" opacity="${n(clamp(a))}"/>`;
const Y = RUS.YARD, R = RUS.ROOM, K = RUS.KITCHEN, F = RUS.FOREST;
const yardDraw = (s) => s.back + s.fence + s.gate + s.front;
const girlReach = (wr) => RUS.girlArm(-80, 2010, wr.x - 70, wr.y + 95, wr.k * 0.4);
const handFace = (p, r) => keep(p.x, p.y, r);

// ---------------------------------------------------------------- the shots
const SHOTS = [];
const shot = (id, line, off, fn) => SHOTS.push({ id, line, off, fn });
const LN = (id) => LINE[id], WD = (id, w, k = 0) => LINE[id].at + wordAt(LINE[id], w, k), WE = (id, w, k = 0) => LINE[id].at + wordEnd(LINE[id], w, k);
const TALK = (x, who) => (x.ln.who === who ? talkAt(x.ln, x.lu) : 0);
const AT = (id) => () => LINE[id].at;
const sw = (x) => clamp(x);

// 1 L01 FRAME 0, HELD ~2.7 s with a slow push: the gate close, the girl's arm, the bolt hand, skulls with lit eyes
shot("1a", "L01", () => 0, (u, x) => {
  RUS.mood("yaga"); const c = { x: 0.02, y: 1.78, z: 7.25 + u * 0.06, h0: 860 };
  const s = RUS.yard(c, x.t, { eyes: 1, moon: false, mouth: 0, bolts: [{ grip: 0.55, twitch: 1, between: girlReach }], hut: false }); skullsOf(s);
  return yardDraw(s); });
// 1b: closer on the bolt hand; on "hands" the fingers turn toward her hand
shot("1b", "L01", () => Math.max(2.6, WD("L01", "don't") - 0.1), (u, x) => {
  RUS.mood("yaga"); const th = WD("L01", "hands") - x.s.at, tn = ease(clamp((u - th + 0.1) / 0.5)), c = { x: -0.02, y: 1.46, z: lerp(7.7, 8.0, clamp(u / x.dur)), h0: 1000 };
  const s = RUS.yard(c, x.t, { eyes: 1, moon: false, mouth: 0, bolts: [{ grip: lerp(0.55, 0.3, tn), twitch: 1, turn: 0.55 * tn, between: girlReach }], hut: false }); skullsOf(s);
  return yardDraw(s); });
// 2 L02 the mouth lock opens slowly between the two bolt hands, snaps shut on "eats"
const mouthAmt = (t) => { const o = WD("L02", "that", 1) - 0.0, e = WD("L02", "eats"); return t < e ? 0.1 + 0.9 * ease(clamp((t - LINE.L02.at) / (e - LINE.L02.at - 0.2))) : clamp(1 - (t - e) / 0.08); };
shot("2a", "L02", AT("L02"), (u, x) => {
  RUS.mood("yaga"); const c = { x: 0.02, y: 1.05, z: lerp(7.2, 7.5, clamp(u / x.dur)), h0: 1000 };
  const s = RUS.yard(c, x.t, { eyes: 1, moon: false, mouth: mouthAmt(x.t), bolts: [{ grip: 0.7, twitch: 1 }, { grip: 0.6, twitch: 1 }], hut: false }); skullsOf(s);
  return yardDraw(s); });
shot("2b", "L02", () => WD("L02", "that", 0) - 0.05, (u, x) => {
  RUS.mood("yaga"); const c = { x: 0.02, y: 0.95, z: lerp(8.0, 8.35, clamp(u / x.dur)), h0: 960 };
  const s = RUS.yard(c, x.t, { eyes: 1, moon: false, mouth: mouthAmt(x.t), bolts: [{ grip: 0.7, twitch: 1 }, { grip: 0.6, twitch: 1 }], hut: false }); skullsOf(s);
  return yardDraw(s); });
// 3 L03 the yard wide: the hut on chicken legs turns toward us behind the lit fence, the moon
shot("3", "L03", AT("L03"), (u, x) => {
  RUS.mood("yaga"); const c = { ...Y.cam.wide, z: lerp(0, 0.5, clamp(u / x.dur)) }, s = RUS.yard(c, x.t, { eyes: 1, turn: ease(clamp(u / 2.2)), walk: 0.5, step: u * 0.5, window: 0.6 }); skullsOf(s, 1.2);
  return yardDraw(s); });

// 4 L04 the stepmother's house: the stove fire dies, one candle left (4a wide, 4b the candle)
const FIRE_OUT = () => WD("L04", "fire") + 0.1;
const houseFolks = (c, t, st = {}) => {
  const m = RUS.stepmother(c, { X: -0.55, Z: 4.4, dir: 1, point: st.point ?? 0, talk: st.talk ?? 0, sus: 0.5, scarf: 1 }, t), s1 = RUS.stepsister(c, { X: 1.5, Z: 4.7, dir: -1, smile: 0.7 }, t), s2 = RUS.stepsister(c, { X: 2.8, Z: 5.2, dir: -1, which: 1, smile: 0.4 }, t), v = RUS.vasilisa(c, { X: 0.25, Z: 3.3, dir: -1, worry: st.worry ?? 0.8, hold: 1, blink: bl(t) }, t);
  faceOf(m); faceOf(s1); faceOf(s2); faceOf(v); return { m, s1, s2, v }; };
shot("4a", "L04", AT("L04"), (u, x) => {
  RUS.mood("inside"); const c = { ...R.cam.wide, z: lerp(0.2, 0.55, clamp(u / x.dur)) }, k = clamp((x.t - FIRE_OUT() + 0.6) / 0.6), s = RUS.izba(c, x.t, { candle: 1, cloth: 1, window: 0.5, stove: 1 - ease(k) * 0.95, smoke: ease(clamp(k)) * 0.5 });
  const f = houseFolks(c, x.t, { point: 0.4 });
  return s.back + f.m.svg + f.s1.svg + f.s2.svg + s.front + f.v.svg; });
shot("4b", "L04", () => WD("L04", "all") - 0.1, (u, x) => {
  RUS.mood("inside"); const c = { x: 0.35, y: 1.28, z: lerp(2.0, 2.5, clamp(u / x.dur)), h0: 1000 }, s = RUS.izba(c, x.t, { candle: 1, cloth: 1, window: 0.5, stove: 0 });
  const m = RUS.stepmother(c, { X: -0.9, Z: 4.6, dir: 1, talk: TALK(x, "S"), sus: 0.5, scarf: 1 }, x.t); faceOf(m);
  return s.back + m.svg + s.front; });
// 5 L05 CLOSE the candle: the stepsister pinches the flame; smoke; her sly smile
shot("5", "L05", AT("L05"), (u, x) => {
  const tp = WD("L05", "snuffed") - x.s.at + 0.35, snuff = clamp((u - tp) / 0.12), dk = ease(clamp((u - tp - 0.2) / 1.4));
  RUS.mood("inside", "forest", 0.7 * dk); const c = { x: 0.62, y: 1.2, z: lerp(2.3, 2.6, clamp(u / x.dur)), h0: 1010 };
  const s0 = RUS.izba(c, x.t, { candle: 1 - snuff, cloth: 1, window: 0.5, stove: 0, smoke: ease(clamp((u - tp) / 1.6)) }), cd = s0.candle;
  const reach = ease(clamp((u - 0.1) / (tp - 0.1))), sis = RUS.stepsister(c, { X: 0.95, Z: 3.9, dir: -1, smile: 0.9, look: -0.5, reachTo: { x: lerp(cd.x + 260, cd.x + 10, reach), y: lerp(cd.y - 60, cd.y - 6, reach) } }, x.t); faceOf(sis);
  return s0.back + sis.svg + s0.front; });
// 6 L06 the dark room: the stepmother points to the door, Vasilisa small in front
shot("6", "L06", AT("L06"), (u, x) => {
  RUS.mood("inside", "forest", 0.75); const c = { ...R.cam.wide, z: lerp(0.4, 0.8, clamp(u / x.dur)) }, s = RUS.izba(c, x.t, { candle: 0, cloth: 1, window: 0.5, stove: 0 });
  const m = RUS.stepmother(c, { X: -0.55, Z: 4.4, dir: 1, point: ease(clamp(u / 0.8)), talk: TALK(x, "S"), sus: 0.5, scarf: 1 }, x.t), v = RUS.vasilisa(c, { X: 0.25, Z: 3.3, dir: -1, worry: 0.9, hold: 1, blink: bl(x.t) }, x.t);
  faceOf(m); faceOf(v);
  return s.back + m.svg + s.front + v.svg; });
// 7 L07 L08 the doll in her hands, eyes glow warm, it speaks
const vasClose = (c, x, o = {}) => RUS.vasilisa(c, { X: -0.1, Z: 2.2, dir: 1, shock: 0.1, worry: 0.6, hold: 1, blink: bl(x.t), ...o }, x.t);
shot("7a", "L07", AT("L07"), (u, x) => {
  RUS.mood("forest"); const c = { x: -0.1, y: 1.15, z: lerp(0.4, 0.9, clamp(u / x.dur)), h0: 1080 }, s = RUS.izba(c, x.t, { candle: 0, window: 0.5, stove: 0 });
  const v = vasClose(c, x, { talk: 0 }); faceOf(v);
  const dl = RUS.doll(v.hand.x, v.hand.y, v.k * 1.2, { eyes: ease(clamp((u - 1.2) / 1.2)) });
  return s.back + v.svg + dl + RUS.eyeLight(v.hand.x, v.hand.y - 25 * v.k, 260, ease(clamp((u - 1.0) / 1.5)), 9); });
shot("7b", "L08", () => LN("L08").at - 0.05, (u, x) => {
  RUS.mood("forest"); const c = { x: -0.1, y: 1.15, z: lerp(0.9, 1.15, clamp(u / x.dur)), h0: 1080 }, s = RUS.izba(c, x.t, { candle: 0, window: 0.5, stove: 0 });
  const v = vasClose(c, x, { talk: 0, worry: 0.3 }); faceOf(v);
  const hk = v.k * 2.3, dl = RUS.doll(v.hand.x, v.hand.y, hk, { talk: TALK(x, "D"), eyes: 1 }); keep(v.hand.x, v.hand.y - 14 * hk, 7 * hk);
  return s.back + v.svg + dl + RUS.eyeLight(v.hand.x, v.hand.y - 15 * hk, 380, 1, 9); });

// 8-10 L09 the three riders (white = morning, red = the sun, black = night), each against its own light
const riderPass = (u, d, col, o = {}) => ({ X: lerp(-2.4, 2.4, ease(clamp(u / d, 0, 1), "linear") * 0.9 + 0.05) * (o.dir ?? 1), Y: 0, Z: o.Z ?? 5.0, dir: o.dir ?? 1, size: o.size ?? 1.45, col });
const wcam = F.cam.wide;
shot("8", "L09", () => LN("L09").at - 0.05, (u, x) => {
  RUS.mood("dawn"); const f = RUS.forest(wcam, x.t, { fog: 1.2, sun: [220, 980, 150] });
  return f.back + RUS.rider(wcam, { ...riderPass(u, x.dur, "white"), glow: 1, ph: x.t * 2.4 }, x.t) + f.front; });
shot("9", "L09", () => WD("L09", "red") - 0.15, (u, x) => {
  RUS.mood("dusk"); const f = RUS.forest(wcam, x.t, { fog: 1, sun: [540, 760, 300] });
  return f.back + RUS.rider(wcam, { ...riderPass(u, x.dur, "red", { dir: -1 }), glow: 1, ph: x.t * 2.4 }, x.t) + f.front; });
shot("10", "L09", () => WD("L09", "black") - 0.15, (u, x) => {
  RUS.mood("forest"); const f = RUS.forest(wcam, x.t, { fog: 1, moon: [540, 760, 340] });
  return f.back + RUS.rider(wcam, { ...riderPass(u, x.dur, "black"), ph: x.t * 2.4 }, x.t) + f.front + dark(0.25 * ease(clamp((u - 1.4) / 1.4))); });

// 11-12 L10 the skulls light up one by one; the bolts are hands; the lock a mouth
shot("11", "L10", () => LN("L10").at - 0.05, (u, x) => {
  RUS.mood("yaga"); const c = { ...Y.cam.fence, x: lerp(-2.2, -1.6, clamp(u / x.dur)) }, s = RUS.yard(c, x.t, { eyes: clamp(u / 2.3), flick: 1, hut: false }); skullsOf(s, 1.4);
  return yardDraw(s); });
shot("12a", "L10", () => WD("L10", "bolts") - 0.1, (u, x) => {
  RUS.mood("yaga"); const fl = 0.5 + 0.5 * Math.sin(u * 5.5), c = { x: 0.04, y: 1.0, z: lerp(7.2, 7.55, clamp(u / x.dur)), h0: 1000 };
  const s = RUS.yard(c, x.t, { eyes: 1, moon: false, mouth: 0, bolts: [{ grip: lerp(0.9, 0.1, ease(clamp(u / 0.6))) + 0.1 * fl, turn: 0.6 * Math.abs(Math.sin(u * 3)) }, { grip: 0.5 + 0.4 * (1 - fl), turn: 0.5 * Math.abs(Math.sin(u * 3 + 1)) }], hut: false }); skullsOf(s);
  for (const b of s.bolts) handFace(b, 28 * b.k);
  return yardDraw(s); });
shot("12b", "L10", () => WD("L10", "lock") - 0.1, (u, x) => {
  RUS.mood("yaga"); const c = { x: 0.02, y: 0.95, z: lerp(8.0, 8.4, clamp(u / x.dur)), h0: 960 };
  const s = RUS.yard(c, x.t, { eyes: 1, moon: false, mouth: ease(clamp((u - 0.2) / 1.2)) * 0.9, bolts: [{ grip: 0.3, turn: 0.7 }, { grip: 0.3, turn: 0.6 }], hut: false }); skullsOf(s);
  return yardDraw(s); });

// 13 L11 Baba Yaga lands in her mortar in the yard (13a), then the close face (13b)
shot("13a", "L11", () => LN("L11").at - 0.15, (u, x) => {
  RUS.mood("yaga"); const c = { x: 0.2, y: 1.5, z: 3.0, h0: 1350 }, land = ease(clamp(u / 1.5)), s = RUS.yard(c, x.t, { eyes: 1, turn: 1, walk: 0, window: 0.6 });
  const y = RUS.yaga(c, { X: 0.4, Y: lerp(2.6, 0, land), Z: lerp(8.2, 7.0, land), mortar: 1, size: 1.2, dir: -1, grin: 0.8, glint: 1, talk: 0 }, x.t); faceOf(y);
  return s.back + s.fence + s.gate + y.svg + s.front; });
shot("13b", "L11", () => WD("L11", "or") - 0.15, (u, x) => {
  RUS.mood("yaga"); const c = { x: 0.4, y: 1.5, z: lerp(2.2, 2.0, clamp(u / x.dur)), h0: 1150 }, s = RUS.izba(c, x.t, { yaga: 1, stove: 0.6 });
  const y = RUS.yaga(c, { X: -0.1, Z: 3.7, dir: 1, grin: 1, glint: 1, lean: 0.6, reach: 0.7, look: -0.4, talk: TALK(x, "Y") }, x.t); faceOf(y);
  return s.back + y.svg; });

// 14 L12 Baba Yaga's house, Vasilisa asleep, the doll sifting oats by the candle
const sleepScene = (c, x, o = {}) => {
  RUS.mood("yaga", "inside", 0.5); const s = RUS.izba(c, x.t, { yaga: 1, stove: 0.7, candle: 1, window: 0.4 });
  const v = RUS.vasilisa(c, { X: -0.75, Z: 3.9, dir: 1, sit: 1, worry: 0, blink: 1, nod: 8, hold: 0 }, x.t); faceOf(v);
  const tb = s.table, k = tb.k ?? 1;
  return { s, v, tb }; };
shot("14a", "L12", AT("L12"), (u, x) => {
  const c = { x: -0.2, y: 1.25, z: lerp(1.2, 1.7, clamp(u / x.dur)), h0: 1100 }, { s, v, tb } = sleepScene(c, x), tp = P(c, R.table.X, R.table.h, R.table.Z), kk = tp.s / 100;
  return s.back + v.svg + s.front + RUS.doll(tp.x - 30 * kk, tp.y, kk * 1.5, { eyes: 0.8 }) + RUS.sack(c, { X: R.table.X + 0.5, Z: R.table.Z - 0.2, fill: 0.7 }); });
shot("14b", "L12", () => WD("L12", "doll") - 0.15, (u, x) => {
  RUS.mood("yaga", "inside", 0.5); const c = { x: 0.5, y: 1.25, z: lerp(2.0, 2.5, clamp(u / x.dur)), h0: 1000 }, s = RUS.izba(c, x.t, { yaga: 1, stove: 0.7, candle: 1, window: 0.4 });
  const tp = P(c, R.table.X, R.table.h, R.table.Z - 0.1), kk = tp.s / 100, sh = Math.sin(x.t * 9);
  const sieve = `<g transform="translate(${n(tp.x - 8 * kk + sh * 3 * kk)},${n(tp.y - 26 * kk)}) rotate(${n(sh * 4)}) scale(${n(kk)})"><ellipse rx="16" ry="4" fill="#7a5634" stroke="#1a1208" stroke-width="0.8"/><ellipse rx="13" ry="2.6" fill="#d8b868"/></g>`;
  keep(tp.x, tp.y - 40 * kk, 40 * kk);
  return s.back + RUS.sack(c, { X: R.table.X + 0.45, Z: R.table.Z - 0.1, fill: 0.6 }) + RUS.heap(c, { X: R.table.X - 0.1, Z: R.table.Z - 0.1, a: 0.5 }) + RUS.doll(tp.x - 22 * kk, tp.y - 2 * kk, kk * 1.9, { talk: 0, eyes: 1 }) + sieve + s.front; });
// 15 L13 Baba Yaga by the stove, clapping her bony hands, calling into the dark
shot("15", "L13", AT("L13"), (u, x) => {
  RUS.mood("yaga"); const c = { x: -0.5, y: 1.55, z: lerp(1.6, 1.9, clamp(u / x.dur)), h0: 1150 }, s = RUS.izba(c, x.t, { yaga: 1, stove: 1, window: 0.6 }), tc = WD("L13", "take") - x.s.at - 0.05, cl = clamp(1 - Math.abs(u - tc) / 0.12) * 0.0 + (clamp((u - tc + 0.25) / 0.2) * (1 - clamp((u - tc) / 0.12)));
  const y = RUS.yaga(c, { X: -0.55, Z: 3.7, dir: 1, grin: 0.6, glint: 1, lean: 0.4, clap: cl, look: 0.4, talk: TALK(x, "Y") }, x.t); faceOf(y);
  return s.back + y.svg; });

// 16 L14 the three pairs of hands slide out of the dark corner, take the oat sack and carry it off, lower-left to upper-right; Vasilisa frozen at the stove
const HANDS_C = { x: 0.2, y: 1.35, z: 0.9, h0: 1150 };
const chain = (u, i, t0, t1, from, to) => { const s = clamp((u - t0 - i * 0.28) / (t1 - t0)), e = ease(s); return { X: lerp(from[0], to[0], e), Y: lerp(from[1], to[1], e), Z: lerp(from[2], to[2], e) }; };
const handsScene = (c, x, hs, o = {}) => {
  RUS.mood("yaga"); const s = RUS.izba(c, x.t, { yaga: 1, stove: 0.8, window: 0.6 }), v = RUS.vasilisa(c, { X: -0.75, Z: 3.6, dir: 1, shock: 0.7, hold: 1, blink: bl(x.t) }, x.t); faceOf(v);
  return s.back + (o.floor || "") + s.front + v.svg + RUS.doll(v.hand.x, v.hand.y, v.k * 1.2, { talk: 0.1, eyes: 0.5 }) + hs; };
shot("16", "L14", () => LN("L14").at - 0.1, (u, x) => {
  const c = HANDS_C, pick = 1.15, carry = clamp((u - pick) / 1.6), aIn = (i) => ease(clamp((u - 0.1 - i * 0.18) / 0.7));
  const from = [[1.7, 0.55, 4.9], [1.35, 0.5, 4.5], [1.0, 0.45, 4.1]], at = [[1.45, 0.4, 4.6], [0.95, 0.4, 3.6], [0.45, 0.4, 2.6]], out = [[-0.6, 1.9, 2.4], [-0.9, 1.75, 2.2], [-1.2, 1.6, 2.0]];
  let hs = "", sackLeft = "";
  const pre = u < pick + 0.02;
  if (pre) sackLeft = RUS.sack(c, { X: 0.95, Z: 4.0, fill: 1 });
  for (let i = 0; i < 3; i++) {
    let X, Yh, Z; const a = aIn(i);
    if (u < pick) { const s2 = ease(clamp((u - i * 0.1) / pick)); X = lerp(from[i][0], at[i][0], s2); Yh = lerp(from[i][1], at[i][1], s2); Z = lerp(from[i][2], at[i][2], s2); }
    else { const s3 = ease(clamp((u - pick - i * 0.15) / 1.5)); X = lerp(at[i][0], 2.1 + i * 0.0, s3); Yh = lerp(at[i][1], 2.0 + i * 0.35, s3); Z = lerp(at[i][2], 5.6 + i * 0.6, s3); }
    hs += RUS.hands(c, { X, Y: Yh, Z, carry: u > pick ? "oats" : null, ph: 0.2 * i + x.t * 0.6, a, size: 1.5 }, x.t);
    handFace({ x: P(c, X, Yh, Z).x, y: P(c, X, Yh, Z).y }, 80);
  }
  return handsScene(c, x, hs, { floor: sackLeft }); });
// 17 L15 next night, poppy seed: the hands pass closer, one brushes past Vasilisa's shoulder
shot("17", "L15", () => LN("L15").at - 0.1, (u, x) => {
  const c = { x: 0.1, y: 1.3, z: lerp(0.95, 1.25, clamp(u / x.dur)), h0: 1150 };
  let hs = "";
  for (let i = 0; i < 3; i++) { const s3 = clamp((u - i * 0.25) / 2.2), e = ease(s3); const X = lerp(2.2, -1.4, e), Yh = lerp(1.1 + i * 0.1, 1.35 + i * 0.15, e), Z = lerp(4.2 - i * 0.55, 3.1 - i * 0.4, e);
    hs += RUS.hands(c, { X, Y: Yh, Z, carry: "poppy", ph: 0.15 * i + x.t * 0.6, a: 1, size: 1.5 }, x.t); const p = P(c, X, Yh, Z); handFace(p, 90); }
  return handsScene(c, x, hs); });

// 18 L16 L17 L18 the table: Baba Yaga "Ask me something", Vasilisa "Who were the riders?", the riders flash by, "What else?"
const tableScene = (c, x, yo = {}, vo = {}) => {
  RUS.mood("yaga"); const s = RUS.izba(c, x.t, { yaga: 1, stove: 0.7, candle: 1, window: 0.6 });
  const y = RUS.yaga(c, { X: -0.6, Z: 4.5, dir: 1, grin: 0.5, glint: 0.6, look: 0.3, talk: TALK(x, "Y"), ...yo }, x.t), v = RUS.vasilisa(c, { X: 1.5, Z: 3.6, dir: -1, worry: 0.5, blink: bl(x.t), talk: TALK(x, "V"), ...vo }, x.t); faceOf(y); faceOf(v);
  return { s, y, v }; };
shot("18a", "L16", () => LN("L16").at - 0.1, (u, x) => {
  const c = { x: 0.3, y: 1.5, z: lerp(2.0, 2.3, clamp(u / x.dur)), h0: 1100 }, { s, y, v } = tableScene(c, x, { lean: 0.7, grin: 0.7, X: -0.3, Z: 4.2 }, { X: 1.9, Z: 3.9 });
  return s.back + y.svg + s.front + v.svg; });
shot("18b", "L17", () => LN("L17").at - 0.1, (u, x) => {
  RUS.mood("yaga"); const c = { x: 1.0, y: 1.1, z: lerp(2.2, 2.7, clamp(u / x.dur)), h0: 1050 }, s = RUS.izba(c, x.t, { yaga: 1, stove: 0.7, candle: 1, window: 0.6 });
  const v = RUS.vasilisa(c, { X: 1.0, Z: 4.0, dir: 1, worry: 0.4, blink: bl(x.t), talk: TALK(x, "V") }, x.t); faceOf(v);
  return s.back + s.front + v.svg; });
const rid = (col, mo, opt, dir, d0) => (u, x) => { RUS.mood(mo); const f = RUS.forest(wcam, x.t, opt); return f.back + RUS.rider(wcam, { ...riderPass(u, 1.4, col, { dir, Z: 5.5, size: 1.6 }), glow: 1, ph: x.t * 2.4 }, x.t) + f.front; };
shot("18c1", "L18", () => WD("L18", "day") - 0.08, rid("white", "dawn", { fog: 1.2, sun: [220, 980, 150] }, 1));
shot("18c2", "L18", () => WD("L18", "sun") - 0.08, rid("red", "dusk", { fog: 1, sun: [540, 760, 300] }, -1));
shot("18c3", "L18", () => WD("L18", "night") - 0.08, (u, x) => { RUS.mood("forest"); const f = RUS.forest(wcam, x.t, { fog: 1, moon: [540, 760, 340] }); return f.back + RUS.rider(wcam, { ...riderPass(u, 1.4, "black", { Z: 5.5, size: 1.6 }), ph: x.t * 2.4 }, x.t) + f.front; });
shot("18d", "L18", () => WD("L18", "what") - 0.08, (u, x) => {
  const c = { x: 0.3, y: 1.5, z: lerp(2.0, 1.6, clamp(u / x.dur)), h0: 1100 }, { s, y, v } = tableScene(c, x, { lean: lerp(0.7, 1, ease(clamp(u / 0.8))), grin: 0.9, glint: 1, X: -0.3, Z: 4.2 }, { X: 1.9, Z: 3.9, worry: 0.7 });
  return s.back + y.svg + s.front + v.svg; });
// 19 L19 "She looked at the hands. And said nothing." her eyes slide to the dark corner, the hands rest, waiting
const lookV = (c, x, look, o = {}) => RUS.vasilisa(c, { X: 0.55, Z: 2.5, dir: 1, worry: 0.5, look, blink: bl(x.t), ...o }, x.t);
shot("19a", "L19", AT("L19"), (u, x) => {
  RUS.mood("yaga"); const c = { x: 0.55, y: 1.2, z: lerp(0.9, 1.15, clamp(u / x.dur)), h0: 1100 }, s = RUS.izba(c, x.t, { yaga: 1, stove: 0.5, window: 0.6 }), v = lookV(c, x, lerp(0, -1, ease(clamp((u - 0.4) / 0.8)))); faceOf(v);
  return s.back + s.front + v.svg; });
const restHands = (c, x, a = 1, sz = 1.1) => [[-1.9, 1.0, 5.2, 0.1], [-1.25, 0.8, 4.6, 0.4], [-0.6, 0.6, 4.0, 0.7]].map(([X, Yh, Z, ph]) => { const p = P(c, X, Yh, Z); handFace(p, 90 * sz); return RUS.hands(c, { X, Y: Yh, Z, ph: ph + x.t * 0.05, a, size: sz }, x.t); }).join("");
shot("19b", "L19", () => WD("L19", "hands") - 0.08, (u, x) => {
  RUS.mood("yaga"); const c = { x: -0.9, y: 1.0, z: lerp(2.0, 2.4, clamp(u / x.dur)), h0: 1100 }, s = RUS.izba(c, x.t, { yaga: 1, stove: 0.8, window: 0.5 });
  return s.back + restHands(c, x, ease(clamp(u / 0.4)), 1.7) + s.front; });
shot("19c", "L19", () => WD("L19", "and") - 0.05, (u, x) => {
  RUS.mood("yaga"); const c = { x: 0.55, y: 1.2, z: lerp(1.15, 1.35, clamp(u / x.dur)), h0: 1100 }, s = RUS.izba(c, x.t, { yaga: 1, stove: 0.5, window: 0.6 }), v = lookV(c, x, -1, { worry: 0.8 }); faceOf(v);
  return s.back + s.front + v.svg; });
// 20 L20 Baba Yaga's grin, iron teeth, eyes glinting
shot("20", "L20", () => LN("L20").at - 0.05, (u, x) => {
  RUS.mood("yaga"); const c = { x: 0.4, y: 1.5, z: lerp(2.25, 1.9, clamp(u / x.dur)), h0: 1150 }, s = RUS.izba(c, x.t, { yaga: 1, stove: 0.7 });
  const y = RUS.yaga(c, { X: -0.1, Z: 3.7, dir: 1, grin: 1, glint: 1, lean: 0.8, reach: 0.4, look: -0.4, talk: TALK(x, "Y") }, x.t); faceOf(y);
  return s.back + y.svg; });
// 21 L21 L22 two-shot: Yaga suspicious, Vasilisa answers quietly
shot("21a", "L21", () => LN("L21").at - 0.05, (u, x) => {
  const c = { x: 0.55, y: 1.45, z: lerp(1.8, 2.1, clamp(u / x.dur)), h0: 1100 }, { s, y, v } = tableScene(c, x, { lean: 0.9, grin: 0.4, glint: 0.8, sniff: 0, X: -0.5, Z: 4.3, look: 0.6 }, { X: 1.6, Z: 3.5, worry: 0.7 });
  return s.back + y.svg + s.front + v.svg; });
shot("21b", "L22", () => LN("L22").at - 0.05, (u, x) => {
  RUS.mood("yaga"); const c = { x: 1.0, y: 1.1, z: lerp(2.2, 2.6, clamp(u / x.dur)), h0: 1050 }, s = RUS.izba(c, x.t, { yaga: 1, stove: 0.7, candle: 1, window: 0.6 });
  const v = RUS.vasilisa(c, { X: 1.0, Z: 4.0, dir: 1, worry: 0.2, smile: 0.3, blink: bl(x.t), talk: TALK(x, "V") }, x.t); faceOf(v);
  return s.back + s.front + v.svg; });
// 22 L23 Baba Yaga recoils, arms up, shrieks "Blessed? Out!"
shot("22", "L23", () => LN("L23").at - 0.05, (u, x) => {
  RUS.mood("yaga"); const c = { x: 0.4, y: 1.5, z: lerp(2.5, 2.2, clamp(u / x.dur)), h0: 1150 }, s = RUS.izba(c, x.t, { yaga: 1, stove: 0.7 });
  const y = RUS.yaga(c, { X: 0.15, Z: 3.7, dir: 1, grin: 0.5, glint: 1, recoil: ease(clamp(u / 0.35)), talk: TALK(x, "Y"), look: 0 }, x.t); faceOf(y);
  return s.back + y.svg; });
// 23 L24 at the gate at night Baba Yaga holds out a skull on a stick; Vasilisa takes it; (24) the walk home with the lantern
shot("23", "L24", () => LN("L24").at - 0.05, (u, x) => {
  RUS.mood("yaga"); const c = { x: 0.3, y: 1.45, z: 4.2, h0: 1250 }, s = RUS.yard(c, x.t, { eyes: 1, hut: false, open: 0.9 }); skullsOf(s, 1.3);
  const y = RUS.yaga(c, { X: -0.3, Z: 8.2, dir: 1, give: ease(clamp(u / 0.9)), grin: 0.4, glint: 1, talk: 0 }, x.t), v = RUS.vasilisa(c, { X: 0.5, Z: 7.4, dir: -1, worry: 0.4, reachTo: y.hand ? { x: y.hand.x, y: y.hand.y } : null, blink: bl(x.t) }, x.t); faceOf(y); faceOf(v);
  const lt = y.hand ? RUS.lantern(y.hand.x, y.hand.y, y.k, { eyes: 1, rot: 4 }) + RUS.eyeLight(y.hand.x, y.hand.y - 70 * y.k, 500, ease(clamp(u / 0.9))) : ""; if (y.hand) keep(y.hand.x, y.hand.y - 70 * y.k, 40 * y.k);
  return s.back + s.fence + y.svg + v.svg + lt + s.front; });
const walk = (u, x, o = {}) => {
  RUS.mood("forest"); const c = F.cam.low, f = RUS.forest(c, x.t, { fog: 1.5 }), v = RUS.vasilisa(c, { X: -0.4, Z: 5.2, dir: 1, hold: 1, worry: 0.6, walk: 0.3 + 0.0 * u, blink: bl(x.t) }, x.t); faceOf(v);
  const lx = v.hand.x, ly = v.hand.y; keep(lx + 22 * v.k, ly - 90 * v.k, 70 * v.k);
  return f.back + v.svg + RUS.lantern(lx, ly, v.k, { eyes: 1, rot: 6 + (o.rot || 0) }) + RUS.eyeLight(lx, ly - 60 * v.k, 600, 1) + f.front; };
shot("24", "L24", () => WD("L24", "a") + 0.0, (u, x) => walk(u, x));

// 25 L25 at the door: Vasilisa raises the lantern to throw it; the skull's jaw moves "Don't throw me away."
shot("25", "L25", () => LN("L25").at - 0.1, (u, x) => {
  RUS.mood("dusk"); const c = F.cam.low, f = RUS.forest(c, x.t, { fog: 1.0, sun: [540, 700, 260] }), up = ease(clamp(u / 0.7)), v = RUS.vasilisa(c, { X: -0.6, Z: 6.4, dir: 1, hold: 1, worry: 0.8, shock: 0.3, blink: bl(x.t) }, x.t); faceOf(v);
  const lx = v.hand.x, ly = v.hand.y, rot = lerp(6, 32, up), skx = lx + Math.sin(rot * Math.PI / 180) * 54 * v.k, sky = ly - Math.cos(rot * Math.PI / 180) * 54 * v.k;
  const tk = TALK(x, "K"); keep(skx, sky, 40 * v.k);
  return f.back + v.svg + RUS.lantern(lx, ly, v.k, { eyes: 1, rot }) + RUS.skull(skx, sky, v.k, { eyes: 1, jaw: tk, rot, glow: 1.4 }) + RUS.eyeLight(skx, sky, 520, 1) + f.front; });

// 26 L26 inside, dark: the skull on the table; its eye light sweeps over the stepmother and sisters backing into the corners
const SWEEP = (t) => { const a = WD("L26", "stepmother"), b = LN("L26").end; return clamp((t - a) / (b - a)); };
const family = (c, x, sk) => {
  const sp = SWEEP(x.t), lit = (k) => 1 - clamp(Math.abs(sp * 3 - k) / 0.9);
  const m = RUS.stepmother(c, { X: lerp(-0.6, -1.6, ease(clamp(sp * 3))), Z: 4.7, dir: 1, shock: 0.6 + 0.4 * lit(0), sus: 0, scarf: 1 }, x.t), s1 = RUS.stepsister(c, { X: lerp(0.8, 1.2, ease(clamp(sp * 3 - 0.5))), Z: 5.0, dir: -1, shock: 0.7 + 0.3 * lit(1) }, x.t), s2 = RUS.stepsister(c, { X: 0.15, Z: 5.6, dir: -1, which: 1, shock: 0.7 + 0.3 * lit(2) }, x.t);
  faceOf(m); faceOf(s1); faceOf(s2); return { m, s1, s2, lit }; };
shot("26a", "L26", () => LN("L26").at - 0.05, (u, x) => {
  RUS.mood("forest"); const c = { x: 0.5, y: 1.2, z: lerp(2.4, 2.8, clamp(u / x.dur)), h0: 1000 }, s = RUS.izba(c, x.t, { candle: 0, stove: 0, window: 0.2 }), tp = P(c, R.table.X, R.table.h, R.table.Z - 0.2), kk = tp.s / 100;
  const sx = tp.x, sy = tp.y - 15 * kk, ang = lerp(200, 340, SWEEP(x.t)) % 360;
  const sk = RUS.skull(sx, sy, kk * 1.8, { eyes: 1, glow: 1.5, look: Math.cos(ang * Math.PI / 180) }); keep(sx, sy, 14 * kk * 1.8);
  return s.back + s.front + RUS.eyeLight(sx, sy, 700, 1) + sk + RUS.beams(sx, sy - 3 * kk, ang < 270 ? 190 : 350, 1200, 1); });
shot("26b", "L26", () => WD("L26", "into") - 0.15, (u, x) => {
  RUS.mood("inside", "forest", 0.55); const c = { x: 0.1, y: 1.4, z: lerp(1.4, 1.8, clamp(u / x.dur)), h0: 1050 }, s = RUS.izba(c, x.t, { candle: 0, stove: 0, window: 0.2 }), f = family(c, x, null), tp = P(c, R.table.X, R.table.h, R.table.Z), kk = tp.s / 100;
  const sk = RUS.skull(tp.x, tp.y - 14 * kk, kk * 1.5, { eyes: 1, glow: 1.4 }); keep(tp.x, tp.y - 14 * kk, 14 * kk * 1.5);
  const tgt = [f.m.p, f.s1.p, f.s2.p].filter(Boolean), pick = Math.min(2, Math.floor(clamp(SWEEP(x.t)) * 3)), q = tgt[pick] || tgt[0];
  const ang = q ? Math.atan2(q.y - 200 - (tp.y - 14 * kk), q.x - tp.x) * 180 / Math.PI : 180;
  return s.back + f.m.svg + f.s1.svg + f.s2.svg + s.front + RUS.eyeLight(tp.x, tp.y - 14 * kk, 600, 1) + RUS.beams(tp.x, tp.y - 14 * kk, ang, 1500, 1, 0.12) + sk + (q ? RUS.eyeLight(q.x, q.y - 200, 380, 0.9, 13) : ""); });
// 27 L27 dawn, the same room: three ash heaps, the candle on the table, Vasilisa in the doorway
shot("27", "L27", AT("L27"), (u, x) => {
  RUS.mood("dawn"); const c = { x: 0.4, y: 1.35, z: lerp(1.6, 2.0, clamp(u / x.dur)), h0: 1100 }, s = RUS.izba(c, x.t, { candle: 1, cloth: 1, window: 0.9, stove: 0 });
  const v = RUS.vasilisa(c, { X: -0.45, Z: 3.1, dir: 1, worry: 0.2, smile: 0.1, blink: bl(x.t) }, x.t); faceOf(v);
  const big = (X, Z, seed) => { const p = P(c, X, 0, Z); return `<g transform="translate(${n(p.x)},${n(p.y)}) scale(1.9) translate(${-n(p.x)},${-n(p.y)})">${RUS.ash(c, { X, Z, seed }, x.t)}</g>`; };
  return s.back + big(-0.2, 4.4, 1) + big(1.15, 4.6, 4) + big(1.9, 5.0, 8) + s.front + v.svg; });
// 28 L28 TODAY: the narrator's kitchen in a power cut, one candle, dark city outside (the lights go out)
shot("28", "L28", AT("L28"), (u, x) => {
  RUS.mood("modern"); const c = { ...K.cam.wide, z: lerp(0.6, 1.2, clamp(u / x.dur)) }, off = ease(clamp((u - 0.5) / 0.4)), s = RUS.kitchen(c, x.t, { candle: 1, city: 1 - off, fridge: 1 - off });
  return s.back + s.front + dark(0.35 * (1 - off) * 0); });
// 29 L29 the counter: three pairs of hands at work; HARD CUT on "asking"
shot("29", "L29", () => LN("L29").at - 0.05, (u, x) => {
  RUS.mood("modern"); const c = { x: 0.1, y: 1.3, z: lerp(1.9, 2.4, clamp(u / x.dur)), h0: 1050 }, s = RUS.kitchen(c, x.t, { candle: 1, city: 0 });
  const hs = [[0.55, 1.0, 4.5, 0.3, null, 1.5], [1.1, 1.0, 4.6, 0.6, null, 1.5], [-0.4, 0.95, 4.1, 0, "broom", 1.5]].map(([X, Yh, Z, ph, cr, sz]) => { handFace(P(c, X, Yh, Z), 80 * sz); return RUS.hands(c, { X, Y: Yh, Z, ph: ph + x.t * 0.5, carry: cr, size: sz }, x.t); }).join("");
  return s.back + s.front + hs; });

// ---------------------------------------------------------------- timeline
for (const s of SHOTS) { const ln = LINE[s.line]; let a = s.off(); if (a < ln.at - 0.15) a = ln.at - 0.15; s.at = Math.max(0, a); }
SHOTS.forEach((s, i) => { s.end = i + 1 < SHOTS.length ? SHOTS[i + 1].at : DUR; });
for (const s of SHOTS) if (s.end - s.at < 0.2) throw new Error("shot too short " + s.id + " " + s.at.toFixed(2) + "-" + s.end.toFixed(2));
export const TIMELINE = SHOTS;
export const WDt = WD, WEt = WE;
const holdEnd = (i) => Math.min(i + 1 < ORDER.length ? LINE[ORDER[i + 1]].at - 0.13 : 1e9, LINE[ORDER[i]].end + 0.3);
const lineAtTime = (t) => { let k = null; ORDER.forEach((id, i) => { const ln = LINE[id]; if (t >= ln.at - 0.04 && t < holdEnd(i)) k = ln; }); return k; };

// ---------------------------------------------------------------- captions: upper third at 74 px, moved only when a face / hand / skull eye sits there
const CAPY = [540, 480, 600, 420, 660, 360, 720, 780, 300];
const OPT = { key: KEY, keyColor: "#ffc04a", maxFs: 74, width: 940, wrapAt: 19, reveal: true };
function capBox(ph, y) {
  const ws = ph.ws.map((q) => q[0]), len = (a) => a.join(" ").length;
  let k = ws.length;
  if (len(ws) > OPT.wrapAt && ws.length > 1) { let best = 1e9; for (let i = 1; i < ws.length; i++) { const d = Math.abs(len(ws.slice(0, i)) - len(ws.slice(i))); if (d < best) { best = d; k = i; } } }
  const rows = k < ws.length ? [ws.slice(0, k), ws.slice(k)] : [ws], mx = Math.max(...rows.map(len)), fs = Math.min(OPT.maxFs, Math.round(OPT.width / Math.max(1, mx * 0.6)));
  const w = mx * fs * 0.6 + 24, h = rows.length * fs * 1.08 + 12;
  return { x0: 540 - w / 2, x1: 540 + w / 2, y0: y - h / 2, y1: y + h / 2 };
}
const hit = (b, f) => { const dx = Math.max(b.x0 - f.x, 0, f.x - b.x1), dy = Math.max(b.y0 - f.y, 0, f.y - b.y1); return dx * dx + dy * dy < (f.r + 14) ** 2; };
const facesAt = (t) => { FACES = []; bodyAt(t); const f = FACES; FACES = []; return f; };
const CAPCACHE = new Map();
function capY(ln, pi, ph) {
  const s0 = shotAt(ln.at + ph.at).id, key = ln.id + ":" + pi + ":" + s0;
  if (CAPCACHE.has(key)) return CAPCACHE.get(key);
  const t0 = ln.at + ph.at, t1 = pi + 1 < ln.phrases.length ? ln.at + ln.phrases[pi + 1].at : ln.end + 0.3;
  const fs = [t0 + 0.05, (t0 + t1) / 2, t1 - 0.08].map((t) => facesAt(Math.min(t, DUR - 0.01))).flat();
  let best = null, bs = 1e9;
  for (const y of CAPY) { const b = capBox(ph, y); const bad = fs.filter((f) => hit(b, f)).length; if (!bad) { best = y; break; } if (bad < bs) { bs = bad; best = y; } }
  CAPCACHE.set(key, best); return best;
}
function captions(t) {
  const ln = lineAtTime(t); if (!ln) return "";
  const u = t - ln.at; let pi = -1; for (let i = 0; i < ln.phrases.length; i++) if (u >= ln.phrases[i].at - 0.04) pi = i;
  if (pi < 0) return "";
  return captionSvg(ln.phrases, u, { ...OPT, y: capY(ln, pi, ln.phrases[pi]) });
}
export const SUBS = { on: true };
function shotAt(time) { let s = SHOTS[0]; for (const q of SHOTS) if (time >= q.at) s = q; return s; }
function bodyAt(time) {
  L.resetIds(); RUS.resetIds();
  const s = shotAt(time), t = Math.min(time, DUR - 1e-6), u = t - s.at, ln = lineAtTime(t) || LINE[s.line];
  return { body: frame(s.fn(u, { ln, lu: t - ln.at, t, s, dur: s.end - s.at })), shot: s.id };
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
    if (pi >= 0) { const b = capBox(ln.phrases[pi], capY(ln, pi, ln.phrases[pi])); caption = { x0: b.x0, y0: b.y0, x1: b.x1, y1: b.y1 }; captionLine = ln.id; }
  }
  return { shot: p.shot, faces: p.faces.map((f, i) => ({ id: "f" + i, x: f.x, y: f.y, r: f.r })), props: [], caption, captionLine };
}
export function draw(time) { const p = parts(time); return p.pic + (SUBS.on ? p.cap : "") + "</svg>"; }
