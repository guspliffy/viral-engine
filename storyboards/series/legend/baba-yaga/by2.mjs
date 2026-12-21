// Legend: Baba Yaga and Vasilisa, code-drawn ROUGH DRAFT 2 (v2 lines + shots, voices vo2) (shot list: SHOTS.md, lines: lines.json, music: SOL-MUSIC.md).
//   node storyboards/series/legend/baba-yaga/by-render.mjs <out-subs.mp4> <out-nosubs.mp4> [--from s --to s]
// Voice-led like sandman/sm.mjs: each line starts when the previous line's last sound has ended (+ a gap); no voice is cut.
// BY_DEV=1: stand-in timing for takes that are not written yet. No banner, no lettering except the subtitles.
import { readFileSync, existsSync } from "node:fs";
import * as L from "../../../../tools/svg2d/lib/legend.mjs";
import * as RUS from "../../../../tools/svg2d/lib/legend-russia.mjs";
import { align, phrases, captionSvg } from "../../../../tools/svg2d/lib/captions.mjs";
const { lerp, clamp, tr, ease, blinkAmt, n, P } = L;

export const W = 1080, H = 1920, FPS = 30;
const VO = "out/legend-yaga/vo2", SPEC = JSON.parse(readFileSync("storyboards/series/legend/baba-yaga/lines.json", "utf8"));
const KEY = /hands|skulls|eyes|eats|eat|ash|fire|riders?|curious|eaten|questions|skull/i;
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;

function readWav(p) {
  const b = readFileSync(p); let o = 12, sr = 44100, data = null;
  while (o < b.length - 8) { const id = b.toString("ascii", o, o + 4), sz = b.readUInt32LE(o + 4); if (id === "fmt ") sr = b.readUInt32LE(o + 12); if (id === "data") { data = b.subarray(o + 8, o + 8 + sz); break; } o += 8 + sz + (sz & 1); }
  return { sr, s: new Int16Array(data.buffer.slice(data.byteOffset, data.byteOffset + (data.length & ~1)), 0, data.length >> 1) };
}
export const DEV = process.env.BY_DEV === "1";
const capText = (ln) => { if (SPEC.captions?.[ln.id]) return SPEC.captions[ln.id]; const ws = ln.text.split(/\s+/), tot = ln.text.length, k = Math.ceil(tot / 36); if (k < 2) return ln.text; const out = [[]]; let acc = 0; for (const w of ws) { if (out.length < k && acc + w.length / 2 > tot * out.length / k) { out.push([]); } out[out.length - 1].push(w); acc += w.length + 1; } return out.map((a) => a.join(" ")).join("|"); };
// Jonny 29 Nov 11:03 Berlin on draft 2: "skip right away to the In Russia part" (L02 out) + the Baba Yaga dialog "feels a bit long" (L17, L18 riders out)
export const DROP = new Set(["L02", "L17", "L18"]);
export const LINE = Object.fromEntries(SPEC.lines.filter(([id]) => !DROP.has(id)).map(([id, who, text]) => [id, { id, who, text }]));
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
// the door in the stepmother's back wall (right of the window); open = the dawn / night outside
const doorSvg = (c, open = 0, col = "#0a0e18") => { const a = P(c, 2.05, 0, R.z - 0.02), b = P(c, 2.6, 1.95, R.z - 0.02), w = b.x - a.x, h = a.y - b.y;
  return `<rect x="${n(a.x)}" y="${n(b.y)}" width="${n(w)}" height="${n(h)}" fill="${open ? col : "#3a2616"}" stroke="#120c08" stroke-width="6"/>` +
    (open ? "" : [1, 2, 3].map((i) => `<path d="M${n(a.x + w * i / 4)},${n(b.y)} V${n(a.y)}" stroke="#241408" stroke-width="3"/>`).join("") + `<circle cx="${n(a.x + w * 0.85)}" cy="${n(a.y - h * 0.5)}" r="7" fill="#c89a3a" stroke="#120c08" stroke-width="2"/>`); };
// a birch broom in Vasilisa's near hand, the head on the floor, swinging
const broomAt = (v, ph) => { if (!v.hand || !v.p) return ""; const k = v.k, hx = v.hand.x, hy = v.hand.y, fy = v.p.y + 2 * k, sw = Math.sin(ph * Math.PI * 2) * 14 * k, fx = hx + 12 * k + sw, tx = hx - 6 * k, ty = hy - 36 * k;
  return `<path d="M${n(tx)},${n(ty)} L${n(fx)},${n(fy)}" stroke="#120c08" stroke-width="${n(4.4 * k)}" stroke-linecap="round"/><path d="M${n(tx)},${n(ty)} L${n(fx)},${n(fy)}" stroke="#7a5634" stroke-width="${n(2.4 * k)}" stroke-linecap="round"/>` +
    `<path d="M${n(fx - 3 * k)},${n(fy - 13 * k)} L${n(fx - 13 * k)},${n(fy + 2 * k)} L${n(fx + 11 * k)},${n(fy + 2 * k)} L${n(fx + 3 * k)},${n(fy - 13 * k)} Z" fill="#9a8250" stroke="#120c08" stroke-width="${n(2.4 * k)}" stroke-linejoin="round"/>`; };

// ---------------------------------------------------------------- the shots
const SHOTS = [];
const shot = (id, line, off, fn) => SHOTS.push({ id, line, off, fn });
const LN = (id) => LINE[id], WD = (id, w, k = 0) => LINE[id].at + wordAt(LINE[id], w, k), WE = (id, w, k = 0) => LINE[id].at + wordEnd(LINE[id], w, k);
const TALK = (x, who) => (x.ln.who === who ? talkAt(x.ln, x.lu) : 0);
const AT = (id) => () => LINE[id].at;
const sw = (x) => clamp(x);

// 1 L01 FRAME 0 = O1: Baba Yaga's face, extreme close, shh, underlit by a lantern skull lower left; iris slides to you in 0.4 s, push 1.00->1.06 over the hold, one blink at 1.8 s
const putY = (c, Z, ex, ey, kT, st, t) => {
  const sc = P(c, 0, 0, Z).s, size = kT / (sc / 100); let X = 0, Yh = 0, y;
  for (let i = 0; i < 2; i++) { y = RUS.yaga(c, { ...st, X, Y: Yh, Z, size }, t); X += (ex - y.eye.x) / sc; Yh -= (ey - y.eye.y) / sc; }
  return RUS.yaga(c, { ...st, X, Y: Yh, Z, size }, t); };
shot("1", "L01", () => 0, (u, x) => {
  RUS.mood("yaga"); const c = R.cam.wide, iz = RUS.izba(c, x.t, { yaga: 1, stove: 0.5, window: 0.5 }), push = 1 + 0.06 * clamp(u / 2.5), lookx = 0.6 * (1 - clamp(u / 0.4)), sk = { x: 190, y: 1560, k: 15 };
  const y = putY(c, 3.7, 505, 770, 17.06 * push, { dir: 1, grin: 0.5, look: lookx, glint: 0.6, underlit: 1, shh: 1, blink: Math.max(0, 1 - Math.abs(u - 1.8) / 0.06) }, x.t); keep(y.eye.x, y.eye.y, 100); if (y.mouth) keep(y.mouth.x, y.mouth.y, 100); keep(sk.x, sk.y - 3.6 * sk.k, 70);
  return iz.back + y.svg + RUS.skull(sk.x, sk.y, sk.k, { eyes: 1, rot: 15 }) + RUS.eyeLight(sk.x, sk.y - 3.6 * sk.k, 620, 1); });
// 2 L02 same face a bit wider: the finger lowers (shh 1 -> 0), the grin opens; on "eats" the jaw snaps
// 3 L03 the yard wide: the hut on chicken legs turns toward us behind the lit fence, the moon
shot("3", "L03", AT("L03"), (u, x) => {
  RUS.mood("yaga"); const c = { ...Y.cam.wide, z: lerp(0, 0.5, clamp(u / x.dur)) }, s = RUS.yard(c, x.t, { eyes: 1, turn: ease(clamp(u / 2.2)), walk: 0.5, step: u * 0.5, window: 0.6 }); skullsOf(s, 1.2);
  return yardDraw(s); });

// 4 L04 the stepmother's house: the stove fire dies, one candle left (4a wide, 4b the candle)
const FIRE_OUT = () => WD("L04", "fire") + 0.1;
const houseFolks = (c, t, st = {}) => {
  const m = RUS.stepmother(c, { X: -0.55, Z: 4.4, dir: 1, point: st.point ?? 0, talk: st.talk ?? 0, sus: 0.5, scarf: 1 }, t), s1 = RUS.stepsister(c, { X: 1.5, Z: 4.7, dir: -1, smile: 0.7 }, t), s2 = RUS.stepsister(c, { X: 2.8, Z: 5.2, dir: -1, which: 1, smile: 0.4 }, t), v = RUS.vasilisa(c, { X: 0.25, Z: 3.3, dir: -1, worry: st.worry ?? 0.8, hold: 1, blink: bl(t) }, t);
  faceOf(m); faceOf(s1); faceOf(s2); faceOf(v); return { m, s1, s2, v }; };
shot("4", "L04", AT("L04"), (u, x) => {
  RUS.mood("inside"); const c = { ...R.cam.wide, x: 0.45, z: lerp(0.8, 1.25, clamp(u / x.dur)) }, s = RUS.izba(c, x.t, { candle: 1, cloth: 1, window: 0.5, stove: 1, lamp: 0.7 });
  const m = RUS.stepmother(c, { X: -0.5, Z: 4.4, dir: 1, talk: 0, sus: 1, scarf: 1 }, x.t), s1 = RUS.stepsister(c, { X: 1.1, Z: 4.7, dir: -1, smile: 0.7 }, x.t), s2 = RUS.stepsister(c, { X: 1.85, Z: 5.3, dir: -1, which: 1, smile: 0.4 }, x.t), v = RUS.vasilisa(c, { X: 0.2, Z: 3.9, dir: -1, worry: 0.5, blink: bl(x.t) }, x.t);
  faceOf(m); faceOf(s1); faceOf(s2); faceOf(v); keep(v.hand?.x, v.hand?.y, 60);
  return s.back + doorSvg(c) + m.svg + s1.svg + s2.svg + s.front + v.svg + broomAt(v, x.t * 0.8); });
// 5 L05 CLOSE the candle: the stepmother pinches the flame; smoke; her sly smile
shot("5", "L05", AT("L05"), (u, x) => {
  const tp = WD("L05", "out") - x.s.at + 0.1, snuff = clamp((u - tp) / 0.4), dk = ease(clamp((u - tp - 0.2) / 1.4));
  RUS.mood("inside", "forest", 0.7 * dk); const c = { x: 0.62, y: 1.2, z: lerp(2.3, 2.6, clamp(u / x.dur)), h0: 1010 };
  const s0 = RUS.izba(c, x.t, { candle: 1 - snuff, lamp: 0, cloth: 1, window: 0.5, stove: 0, smoke: ease(clamp((u - tp) / 1.6)) }), cd = s0.candle;
  const reach = ease(clamp((u - 0.1) / (tp - 0.1))) * (1 - ease(clamp((u - tp - 0.4) / 0.5))), sis = RUS.stepmother(c, { X: 0.95, Z: 3.9, dir: -1, sus: 0.8, scarf: 1, look: -0.5, pinch: 1, fing: [-0.8, -0.6], reachTo: { x: lerp(cd.x + 260, cd.x + 10, reach), y: lerp(cd.y - 60, cd.y - 6, reach) } }, x.t); faceOf(sis);
  return s0.back + sis.svg + s0.front; });
// 6 L06 the dark room: the stepmother points to the door, Vasilisa small in front
shot("6", "L06", AT("L06"), (u, x) => {
  RUS.mood("inside", "forest", 0.75); const c = { ...R.cam.wide, x: 0.75, z: lerp(0.9, 1.2, clamp(u / x.dur)) }, s = RUS.izba(c, x.t, { candle: 0, lamp: 0, cloth: 1, window: 0.5, stove: 0 });
  const pt = ease(clamp(u / 0.8)), dr = P(c, 2.0, 1.2, R.z), mp = P(c, -0.35, 0, 4.4), pk = mp.s / 100;
  const m = RUS.stepmother(c, { X: -0.35, Z: 4.4, dir: 1, talk: TALK(x, "S"), sus: 0.5, scarf: 1, reachTo: { x: lerp(mp.x + 20 * pk, mp.x + 45 * pk, pt), y: lerp(mp.y - 100 * pk, mp.y - 128 * pk, pt) }, fing: [0.95, -0.2] }, x.t), v = RUS.vasilisa(c, { X: -0.2, Z: 4.2, dir: -1, worry: 0.9, blink: bl(x.t) }, x.t);
  const q1 = RUS.stepsister(c, { X: 1.1, Z: 4.8, dir: -1, smile: 1 }, x.t), q2 = RUS.stepsister(c, { X: 1.85, Z: 5.3, dir: -1, which: 1, smile: 0.8 }, x.t); faceOf(q1); faceOf(q2);
  faceOf(m); faceOf(v);
  return s.back + doorSvg(c) + m.svg + q1.svg + q2.svg + s.front + v.svg + broomAt(v, 0.1); });
// 7 L07 far in the black forest: the skull fence, tiny, waiting; 8 L08 Vasilisa alone on the path opens her hands (the doll); 9 L09 the doll speaks
shot("7", "L07", AT("L07"), (u, x) => {
  RUS.mood("forest"); const c = { x: 0.3, y: 1.3, z: lerp(3.4, 4.6, clamp(u / x.dur)), h0: 1150 }, s = RUS.yard(c, x.t, { eyes: 1, hut: false, moon: [760, 330, 150], skullK: 4.2 }); skullsOf(s, 0.9);
  return s.back + s.fence + s.gate + s.front; });
// grass tufts on the path around the girl: back row behind her, front row over her feet
const grass = (v, front) => { if (!v.p) return ""; const k = v.k, y0 = v.p.y; let g = "";
  for (let i = 0; i < 22; i++) { const gx = v.p.x + (i - 10.5) * 15 * k + Math.sin(i * 7.3) * 6 * k, h = (front ? 12 : 22 + (i % 4) * 5) * k, w = 4 * k, lean = Math.sin(i * 3.1) * 5 * k, yy = y0 + (front ? 5 : -2) * k + Math.sin(i * 5.1) * 3 * k;
    g += `<path d="M${n(gx - w)},${n(yy)} Q${n(gx + lean * 0.4)},${n(yy - h * 0.6)} ${n(gx + lean)},${n(yy - h)} Q${n(gx + w * 0.4)},${n(yy - h * 0.5)} ${n(gx + w)},${n(yy)} Z" fill="${(i + (front ? 1 : 0)) % 3 ? "#2c4a22" : "#3a5e2a"}" stroke="#0a1408" stroke-width="${n(1.2 * k)}"/>`; }
  return g; };
const DK = 1.8;
const vasClose = (c, x, o = {}) => RUS.vasilisa(c, { X: -0.1, Z: 2.2, dir: 1, shock: 0.1, worry: 0.6, hold: 1, blink: bl(x.t), ...o }, x.t);
shot("8", "L08", AT("L08"), (u, x) => {
  RUS.mood("forest"); const c = { x: -0.1, y: 1.15, z: lerp(0.4, 0.9, clamp(u / x.dur)), h0: 1080 }, f = RUS.forest(c, x.t, { fog: 1.4 });
  const v = vasClose(c, x, { talk: 0 }); faceOf(v);
  const rv = ease(clamp((u - 0.5) / 0.8)); return f.back + grass(v, false) + v.svg + (rv > 0.02 ? RUS.doll(v.hand.x, v.hand.y, v.k * DK * rv, { eyes: ease(clamp((u - 1.6) / 1.2)) }) + RUS.eyeLight(v.hand.x, v.hand.y - 25 * v.k * DK * rv, 260, ease(clamp((u - 1.6) / 1.5)), 9) : "") + grass(v, true) + f.front; });
shot("9", "L09", () => LN("L09").at - 0.05, (u, x) => {
  RUS.mood("forest"); const c = { x: -0.1, y: 1.15, z: lerp(0.9, 1.15, clamp(u / x.dur)), h0: 1080 }, f = RUS.forest(c, x.t, { fog: 1.4 });
  const v = vasClose(c, x, { talk: 0, worry: 0.3 }); faceOf(v);
  const hk = v.k * DK, dl = RUS.doll(v.hand.x, v.hand.y, hk, { talk: TALK(x, "D"), eyes: 1 }); keep(v.hand.x, v.hand.y - 14 * hk, 7 * hk);
  return f.back + grass(v, false) + v.svg + dl + RUS.eyeLight(v.hand.x, v.hand.y - 15 * hk, 380, 1, 9) + f.front; });

// 8-10 L09 the three riders (white = morning, red = the sun, black = night), each against its own light
const riderPass = (u, d, col, o = {}) => ({ X: lerp(-2.4, 2.4, ease(clamp(u / d, 0, 1), "linear") * 0.9 + 0.05) * (o.dir ?? 1), Y: 0, Z: o.Z ?? 5.0, dir: o.dir ?? 1, size: o.size ?? 1.45, col });
const wcam = F.cam.wide;
// 11-12 L10 the skulls light up one by one; the bolts are hands; the lock a mouth
shot("10", "L10", () => LN("L10").at - 0.05, (u, x) => {
  RUS.mood("yaga"); const c = { x: 0.3, y: 1.7, z: lerp(0.6, 1.6, clamp(u / x.dur)), h0: 1350 }, s = RUS.yard(c, x.t, { eyes: clamp((u - 0.3) / 2.3), flick: 1, turn: ease(clamp((u - 0.3) / (x.dur - 0.6))), walk: 0.6 * (1 - ease(clamp((u - x.dur + 0.9) / 0.6))), step: u * 0.5, window: 0.6 }); skullsOf(s, 0.9);
  const v = RUS.vasilisa(c, { X: -0.6, Z: 4.5, dir: 1, back: 1, worry: 0.6, walk: 0.3, look: 0.5, blink: bl(x.t) }, x.t); faceOf(v);
  return s.back + s.fence + s.gate + v.svg + s.front; });
// 13 L11 Baba Yaga lands in her mortar in the yard (13a), then the close face (13b)
shot("13a", "L11", () => LN("L11").at - 0.12, (u, x) => {
  RUS.mood("yaga"); const c = { x: 0.2, y: 1.5, z: 3.0, h0: 1350 }, land = ease(clamp(u / 0.75)), bo = u > 0.75 ? Math.max(0, 1 - (u - 0.75) / 0.4) * Math.abs(Math.sin((u - 0.75) * 16)) * 0.18 : 0, s = RUS.yard(c, x.t, { eyes: 1, turn: 1, walk: 0, window: 0.6 });
  const y = RUS.yaga(c, { X: 0.4, Y: lerp(2.6, 0, land) + bo, Z: lerp(8.2, 7.0, land), mortar: 1, broom: 1, size: 1.2, dir: -1, grin: 0.8, glint: 1, talk: 0 }, x.t); faceOf(y);
  const dust = u > 0.7 ? clamp(1 - (u - 0.7) / 0.6) : 0, gp = P(c, 0.4, 0, 7.0), dk = dust > 0.02 ? [-1, 1].map((g) => `<ellipse cx="${n(gp.x + g * (50 + 130 * (1 - dust)))}" cy="${n(gp.y)}" rx="${n(40 + 60 * (1 - dust))}" ry="${n(14 + 12 * (1 - dust))}" fill="#8a8a7a" opacity="${n(0.4 * dust)}"/>`).join("") : "";
  const shw = `<ellipse cx="${n(gp.x)}" cy="${n(gp.y + 4)}" rx="${n(95 * (1 - 0.3 * land))}" ry="22" fill="#000" opacity="${n(0.15 + 0.35 * land)}"/>`;
  return s.back + s.fence + s.gate + shw + dk + y.svg + s.front; });
shot("13b", "L11", () => WD("L11", "or") - 0.15, (u, x) => {
  RUS.mood("yaga"); const c = { x: 0.4, y: 1.5, z: lerp(2.2, 2.0, clamp(u / x.dur)), h0: 1150 }, s = RUS.izba(c, x.t, { yaga: 1, stove: 0.6 });
  const y = RUS.yaga(c, { X: 0.75, Z: 3.7, dir: -1, grin: 1, glint: 1, lean: 0.6, reach: 0.7, look: 0.4, talk: TALK(x, "Y") }, x.t); faceOf(y);
  return s.back + y.svg; });

// 14 L12 Baba Yaga's house, Vasilisa asleep, the doll sifting oats by the candle
const sleepScene = (c, x, o = {}) => {
  RUS.mood("yaga", "inside", 0.5); const s = RUS.izba(c, x.t, { yaga: 1, stove: 0.7, candle: 1, window: 0.4 });
  const v = RUS.vasilisa(c, { X: -0.55, Z: 5.35, dir: 1, sit: 1, worry: 0, blink: 1, nod: 8, hold: 0 }, x.t); faceOf(v);
  return { s, v }; };
// the unsorted workload: sacks and heaps of grain on the floor (same layout in every shot of the night work)
const workload = (c) => RUS.heap(c, { X: -1.2, Z: 4.7, a: 1.6 }) + RUS.heap(c, { X: -0.4, Z: 4.2, a: 1.3, kind: "poppy" }) + RUS.sack(c, { X: 1.0, Z: 5.2, fill: 1 }) + RUS.sack(c, { X: 1.45, Z: 5.0, fill: 0.9 }) + RUS.sack(c, { X: 1.85, Z: 5.3, fill: 1, kind: "poppy" });
const bowlGrain = (tp, kk, t, a = 1) => { let g = `<ellipse cx="${n(tp.x + 34 * kk)}" cy="${n(tp.y + 4 * kk)}" rx="${n(15 * kk)}" ry="${n(4 * kk)}" fill="#7a5634" stroke="#1a1208" stroke-width="${n(0.8 * kk)}"/><path d="M${n(tp.x + 19 * kk)},${n(tp.y + 4 * kk)} Q${n(tp.x + 34 * kk)},${n(tp.y + 24 * kk)} ${n(tp.x + 49 * kk)},${n(tp.y + 4 * kk)} Z" fill="#9a7444" stroke="#1a1208" stroke-width="${n(0.8 * kk)}"/><ellipse cx="${n(tp.x + 34 * kk)}" cy="${n(tp.y + 3 * kk)}" rx="${n(12 * kk)}" ry="${n(2.8 * kk)}" fill="#d8b868"/>`;
  for (let i = 0; i < 9; i++) { const ph = (t * 2.2 + i * 0.37) % 1; g += `<circle cx="${n(tp.x + (4 + (i % 3) * 5 - 5) * kk + 14 * kk * ph)}" cy="${n(tp.y - 26 * kk + ph * 28 * kk)}" r="${n(1.3 * kk)}" fill="#e6c878" opacity="${n(a * (1 - ph * 0.3))}"/>`; }
  return g; };
shot("14a", "L12", AT("L12"), (u, x) => {
  const c = { x: 0.0, y: 1.3, z: lerp(0.8, 1.2, clamp(u / x.dur)), h0: 1100 }, { s, v } = sleepScene(c, x), tp = P(c, R.table.X, R.table.h, R.table.Z), kk = tp.s / 100;
  return s.back + workload(c) + v.svg + s.front + RUS.doll(tp.x - 30 * kk, tp.y, kk * 1.5, { eyes: 0.8 }); });
shot("14b", "L12", () => WD("L12", "doll") - 0.15, (u, x) => {
  RUS.mood("yaga", "inside", 0.5); const c = { x: 0.2, y: 1.3, z: lerp(1.2, 1.6, clamp(u / x.dur)), h0: 1050 }, s = RUS.izba(c, x.t, { yaga: 1, stove: 0.7, candle: 1, window: 0.4 });
  const tp = P(c, R.table.X, R.table.h, R.table.Z - 0.1), kk = tp.s / 100, sh = Math.sin(x.t * 9), v = RUS.vasilisa(c, { X: -0.55, Z: 5.35, dir: 1, sit: 1, worry: 0, blink: 1, nod: 8, hold: 0 }, x.t); faceOf(v);
  const dl = RUS.doll(tp.x - 22 * kk, tp.y - 2 * kk, kk * 1.9, { talk: 0, eyes: 1 });
  const sieve = `<g transform="translate(${n(tp.x - 8 * kk + sh * 3 * kk)},${n(tp.y - 26 * kk)}) rotate(${n(sh * 4)}) scale(${n(kk)})"><ellipse rx="16" ry="4" fill="#7a5634" stroke="#1a1208" stroke-width="0.8"/><ellipse rx="13" ry="2.6" fill="#d8b868"/></g>`;
  keep(tp.x, tp.y - 40 * kk, 40 * kk);
  return s.back + workload(c) + v.svg + s.front + dl + bowlGrain(tp, kk, x.t) + sieve; });
// 15 L13 Baba Yaga by the stove, clapping her bony hands, calling into the dark
shot("15", "L13", AT("L13"), (u, x) => {
  RUS.mood("yaga"); const c = { x: -0.5, y: 1.55, z: lerp(1.6, 1.9, clamp(u / x.dur)), h0: 1150 }, s = RUS.izba(c, x.t, { yaga: 1, stove: 1, window: 0.6 }), tc = WD("L13", "take") - x.s.at - 0.05, cw = ease(clamp((u - tc + 0.7) / 0.45)) * (1 - ease(clamp((u - tc - 0.05) / 0.35))), cl = ease(clamp((u - tc + 0.12) / 0.12)) * (1 - ease(clamp((u - tc - 0.05) / 0.35)));
  const y = RUS.yaga(c, { X: -0.55, Z: 3.7, dir: 1, grin: 0.6, glint: 1, lean: 0.4, clap: cl, clapWind: cw * (1 - cl), look: 0.4, talk: TALK(x, "Y") }, x.t); faceOf(y);
  const yp = y.p || { x: 540, y: 1500 }, shadow = `<g transform="translate(${n(yp.x + 190)},${n(yp.y - 140)}) scale(1.45) translate(${-n(yp.x)},${-n(yp.y)})" style="filter:brightness(0)" opacity="0.32">${y.svg}</g>`;
  return s.back + shadow + y.svg; });

// 16 L14 the three pairs of hands slide out of the dark corner, take the oat sack and carry it off, lower-left to upper-right; Vasilisa frozen at the stove
const HANDS_C = { x: 0.2, y: 1.35, z: 0.9, h0: 1150 };
const chain = (u, i, t0, t1, from, to) => { const s = clamp((u - t0 - i * 0.28) / (t1 - t0)), e = ease(s); return { X: lerp(from[0], to[0], e), Y: lerp(from[1], to[1], e), Z: lerp(from[2], to[2], e) }; };
const handsScene = (c, x, hs, o = {}) => {
  RUS.mood("yaga"); const s = RUS.izba(c, x.t, { yaga: 1, stove: 0.8, window: 0.6 }), v = RUS.vasilisa(c, { X: -0.75, Z: 3.6, dir: 1, shock: 0.7, hold: 1, blink: bl(x.t) }, x.t); faceOf(v);
  return s.back + (o.floor || "") + s.front + v.svg + RUS.doll(v.hand.x, v.hand.y, v.k * 1.2, { talk: 0.1, eyes: 0.5 }) + hs; };
shot("16", "L14", () => LN("L14").at - 0.1, (u, x) => {
  const c = HANDS_C, pick = 1.15, aIn = (i) => ease(clamp((u - 0.1 - i * 0.18) / 0.7));
  // three oat sacks stand on the floor from the first frame; each pair reaches one, grips it from both sides and lifts it away
  const from = [[1.7, 0.5, 4.9], [1.35, 0.45, 4.5], [1.0, 0.4, 4.1]], at = [[1.45, 0.24, 4.6], [0.95, 0.24, 3.6], [0.45, 0.24, 2.6]], out = [[-0.6, 1.9, 2.4], [-0.9, 1.75, 2.2], [-1.2, 1.6, 2.0]];
  let hs = "";
  for (let i = 0; i < 3; i++) {
    let X, Yh, Z; const a = aIn(i), pi = pick + i * 0.15;
    if (u < pi) { const s2 = ease(clamp((u - i * 0.1) / pi)); X = lerp(from[i][0], at[i][0], s2); Yh = lerp(from[i][1], at[i][1], s2); Z = lerp(from[i][2], at[i][2], s2); }
    else { const s3 = ease(clamp((u - pi) / 1.5)); X = lerp(at[i][0], 2.1, s3); Yh = lerp(at[i][1], 2.0 + i * 0.35, s3); Z = lerp(at[i][2], 5.6 + i * 0.6, s3); }
    hs += RUS.sack(c, { X, Y: Math.max(0, Yh - 0.24), Z, fill: 1 }) + RUS.hands(c, { X, Y: Yh, Z, gap: 17, ph: 0.2 * i + x.t * 0.3, a, size: 1.5 }, x.t);
    handFace({ x: P(c, X, Yh, Z).x, y: P(c, X, Yh, Z).y }, 80);
  }
  return handsScene(c, x, hs); });
// 17 L15 next night, poppy seed: the hands pass closer, one brushes past Vasilisa's shoulder
shot("17", "L15", () => LN("L15").at - 0.1, (u, x) => {
  const c = { x: 0.1, y: 1.3, z: lerp(0.95, 1.25, clamp(u / x.dur)), h0: 1150 }, v0 = RUS.vasilisa(c, { X: -0.75, Z: 3.6, dir: 1, shock: 0.4, hold: 1 }, x.t);
  let hs = "";
  // later night, poppy sacks carried low and clear of her face; the lead pair lifts one hand to her shoulder, cuff touches her sleeve, then goes on
  for (let i = 0; i < 3; i++) { const s3 = clamp((u - i * 0.25) / 2.0), e = ease(s3);
    let X = lerp(2.2, -1.5, e), Yh = lerp(0.55 + i * 0.1, 0.6 + i * 0.1, e), Z = lerp(4.4 - i * 0.55, 3.4 - i * 0.4, e), carry = "poppy", gap;
    if (i === 0) { const tch = ease(clamp((u - 0.9) / 0.35)) * (1 - ease(clamp((u - 1.5) / 0.3))); X = lerp(X, -0.52, tch); Yh = lerp(Yh, 1.18, tch); Z = lerp(Z, 3.5, tch); carry = tch > 0.2 ? null : "poppy"; gap = 8; }
    hs += RUS.hands(c, { X, Y: Yh, Z, carry, gap, ph: 0.15 * i + x.t * 0.6, a: 1, size: 1.5 }, x.t); const p = P(c, X, Yh, Z); handFace(p, 70); }
  return handsScene(c, x, hs); });

// 18 L16 L17 L18 the table: Baba Yaga "Ask me something", Vasilisa "Who were the riders?", the riders flash by, "What else?"
const tableScene = (c, x, yo = {}, vo = {}) => {
  RUS.mood("yaga"); const s = RUS.izba(c, x.t, { yaga: 1, stove: 0.7, candle: 1, window: 0.6 });
  const y = RUS.yaga(c, { X: -0.6, Z: 4.5, dir: 1, grin: 0.5, glint: 0.6, look: 0.3, talk: TALK(x, "Y"), ...yo }, x.t), v = RUS.vasilisa(c, { X: 1.5, Z: 3.6, dir: -1, worry: 0.5, blink: bl(x.t), talk: TALK(x, "V"), ...vo }, x.t); faceOf(y); faceOf(v);
  return { s, y, v }; };
// the table layout is the same in every table shot: the candle, the glowing skull beside it, Baba Yaga left, Vasilisa right
const tableSkull = (s) => { const cd = s.candle, k = cd.k; keep(cd.x + 62 * k, cd.y + 4 * k, 26 * k); return RUS.skull(cd.x + 62 * k, cd.y + 6 * k, k * 1.25, { eyes: 0.8, glow: 1 }) + RUS.eyeLight(cd.x + 62 * k, cd.y - 8 * k, 260, 0.6); };
const dollPocket = (v) => v.p ? RUS.doll(v.p.x + 17 * v.k, v.p.y - 74 * v.k, v.k * 0.75, { eyes: 1 }) : "";
shot("18a", "L16", () => LN("L16").at - 0.1, (u, x) => {
  const c = { x: 0.35, y: 1.45, z: lerp(0.3, 0.6, clamp(u / x.dur)), h0: 1100 }, { s, y, v } = tableScene(c, x, { lean: 0.7, grin: 0.7, X: -0.75, Z: 4.2 }, { X: 1.45, Z: 3.7 });
  return s.back + y.svg + s.front + tableSkull(s) + v.svg + dollPocket(v); });
const rid = (col, mo, opt, dir, d0) => (u, x) => { RUS.mood(mo); const f = RUS.forest(wcam, x.t, opt); return f.back + RUS.rider(wcam, { ...riderPass(u, 1.4, col, { dir, Z: 5.5, size: 1.6 }), glow: 1, ph: x.t * 2.4 }, x.t) + f.front; };
// 19 L19 "She looked at the hands. And said nothing." her eyes slide to the dark corner, the hands rest, waiting
const lookV = (c, x, look, o = {}) => RUS.vasilisa(c, { X: 0.55, Z: 2.5, dir: 1, worry: 0.5, look, blink: bl(x.t), ...o }, x.t);
shot("19a", "L19", AT("L19"), (u, x) => {
  RUS.mood("yaga"); const c = { x: 0.55, y: 1.2, z: lerp(0.9, 1.15, clamp(u / x.dur)), h0: 1100 }, s = RUS.izba(c, x.t, { yaga: 1, stove: 0.5, window: 0.6 }), v = lookV(c, x, lerp(0, -1, ease(clamp((u - 0.05) / 0.4)))); faceOf(v);
  return s.back + s.front + v.svg; });
const restHands = (c, x, a = 1, sz = 1.1) => [[-1.5, 1.2, 4.6, 0.1], [-0.95, 0.85, 4.0, 0.4], [-0.4, 0.55, 3.5, 0.7]].map(([X, Yh, Z, ph]) => { const p = P(c, X, Yh, Z); handFace(p, 90 * sz); return RUS.hands(c, { X, Y: Yh, Z, ph: ph + x.t * 0.05, a, size: sz }, x.t); }).join("");
shot("19b", "L19", () => WD("L19", "hands") - 0.2, (u, x) => {
  RUS.mood("yaga"); const c = { x: -0.8, y: 1.0, z: lerp(1.6, 1.9, clamp(u / x.dur)), h0: 1100 }, s = RUS.izba(c, x.t, { yaga: 1, stove: 0.8, window: 0.5 });
  return s.back + restHands(c, x, ease(clamp(u / 0.4)), 1.7) + s.front; });
shot("19c", "L19", () => WD("L19", "and") + 0.2, (u, x) => {
  RUS.mood("yaga"); const c = { x: 0.55, y: 1.2, z: lerp(1.15, 1.35, clamp(u / x.dur)), h0: 1100 }, s = RUS.izba(c, x.t, { yaga: 1, stove: 0.5, window: 0.6 }), v = lookV(c, x, -1 + ease(clamp((u - 0.3) / 0.4)), { worry: 0.8 - 0.4 * ease(clamp((u - 0.5) / 0.4)) }); faceOf(v);
  return s.back + s.front + v.svg; });
// 20 L20 Baba Yaga's grin, iron teeth, eyes glinting
shot("20", "L20", () => LN("L20").at - 0.05, (u, x) => {
  RUS.mood("yaga"); const c = { x: 0.4, y: 1.5, z: lerp(2.25, 1.9, clamp(u / x.dur)), h0: 1150 }, s = RUS.izba(c, x.t, { yaga: 1, stove: 0.7 });
  const y = RUS.yaga(c, { X: -0.1, Z: 3.7, dir: 1, grin: 1, glint: 1, lean: 0.8, reach: 0.4, look: -0.4, talk: TALK(x, "Y"), underlit: 1 }, x.t); faceOf(y, 0.9); keep(160, 1650, 80);
  return s.back + y.svg + RUS.skull(160, 1700, 14, { eyes: 1, rot: 12 }) + RUS.eyeLight(160, 1650, 600, 1); });
// 21 L21 L22 two-shot: Yaga suspicious, Vasilisa answers quietly
shot("21a", "L21", () => LN("L21").at - 0.05, (u, x) => {
  const c = { x: 0.35, y: 1.45, z: lerp(0.3, 0.6, clamp(u / x.dur)), h0: 1100 }, { s, y, v } = tableScene(c, x, { lean: 0.9, grin: 0.4, glint: 0.8, sniff: 0, X: -0.75, Z: 4.2, look: 0.6 }, { X: 1.45, Z: 3.7, worry: 0.7 });
  return s.back + y.svg + s.front + tableSkull(s) + v.svg + dollPocket(v); });
shot("21b", "L22", () => LN("L22").at - 0.05, (u, x) => {
  RUS.mood("yaga"); const c = { x: 1.0, y: 1.1, z: lerp(2.2, 2.6, clamp(u / x.dur)), h0: 1050 }, s = RUS.izba(c, x.t, { yaga: 1, stove: 0.7, candle: 1, window: 0.6 });
  const v = RUS.vasilisa(c, { X: 1.0, Z: 4.0, dir: -1, worry: 0.2, smile: 0.3, blink: bl(x.t), talk: TALK(x, "V") }, x.t); faceOf(v);
  return s.back + s.front + tableSkull(s) + v.svg + dollPocket(v); });
// 22 L23 Baba Yaga recoils, arms up, shrieks "Blessed? Out!"
shot("22", "L23", () => LN("L23").at - 0.05, (u, x) => {
  RUS.mood("yaga"); const c = { x: 0.4, y: 1.5, z: lerp(2.5, 2.2, clamp(u / x.dur)), h0: 1150 }, s = RUS.izba(c, x.t, { yaga: 1, stove: 0.7 });
  const y = RUS.yaga(c, { X: 0.15, Z: 3.7, dir: 1, grin: 0.5, glint: 1, recoil: ease(clamp(u / 0.35)), talk: TALK(x, "Y"), look: 0 }, x.t); faceOf(y);
  return s.back + y.svg; });
// 23 L24 at the gate at night Baba Yaga holds out a skull on a stick; Vasilisa takes it; (24) the walk home with the lantern
shot("23", "L24", () => LN("L24").at - 0.05, (u, x) => {
  RUS.mood("yaga"); const c = { x: 0.15, y: 1.45, z: 5.2, h0: 1250 }, s = RUS.yard(c, x.t, { eyes: 1, hut: false, open: 0.9 }); skullsOf(s, 1.3);
  // the lantern is held out between their two faces: offer (0-0.9), grasp (0.9-1.3), release; she takes it and Baba Yaga's arm draws back
  const gv = ease(clamp((u - 0.85) / 0.5)), gv2 = ease(clamp((u - 1.35) / 0.5));
  const y = RUS.yaga(c, { X: 0.5, Z: 8.2, dir: -1, give: ease(clamp(u / 0.8)) * (1 - gv2), grin: 0.4, glint: 1, talk: 0 }, x.t), v0 = RUS.vasilisa(c, { X: -0.4, Z: 7.6, dir: 1, worry: 0.4, blink: bl(x.t) }, x.t);
  const v = RUS.vasilisa(c, { X: -0.4, Z: 7.6, dir: 1, worry: 0.4, blink: bl(x.t), reachTo: y.hand ? { x: lerp(y.hand.x - 120 * v0.k, y.hand.x, ease(clamp((u - 0.4) / 0.6))), y: y.hand.y } : null }, x.t); faceOf(y); faceOf(v);
  const hx = v.hand && y.hand ? lerp(y.hand.x, v.hand.x, gv) : (y.hand?.x ?? 0), hy = v.hand && y.hand ? lerp(y.hand.y, v.hand.y, gv) : (y.hand?.y ?? 0), kk = lerp(y.k, v.k, gv);
  const hy2 = hy + 55 * kk, lt = y.hand ? RUS.lantern(hx, hy2, kk, { eyes: 1, rot: 4 }) + RUS.eyeLight(hx, hy2 - 70 * kk, 500, ease(clamp(u / 0.9))) : ""; if (y.hand) keep(hx, hy2 - 70 * kk, 40 * kk);
  return s.back + s.fence + y.svg + v.svg + lt + s.front; });
const walk = (u, x, o = {}) => {   // the lantern hangs from the same wrist as in the hand-over: near hand, hold 1, rot 4 -> 6
  RUS.mood("forest"); const c = F.cam.low, f = RUS.forest(c, x.t, { fog: 1.5 }), v = RUS.vasilisa(c, { X: -0.4, Z: 5.2, dir: 1, hold: 1, worry: 0.6, walk: 0.3 + 0.0 * u, blink: bl(x.t) }, x.t); faceOf(v);
  const lx = v.hand.x, ly = v.hand.y; keep(lx + 22 * v.k, ly - 90 * v.k, 70 * v.k);
  return f.back + v.svg + RUS.lantern(lx, ly, v.k, { eyes: 1, rot: 6 + (o.rot || 0) }) + RUS.eyeLight(lx, ly - 60 * v.k, 600, 1) + f.front; };
shot("24", "L24", () => WD("L24", "a") + 0.0, (u, x) => walk(u, x));

// 25 L25 at the door: Vasilisa raises the lantern to throw it; the skull's jaw moves "Don't throw me away."
shot("25", "L25", () => LN("L25").at - 0.1, (u, x) => {
  RUS.mood("dusk"); const c = F.cam.low, f = RUS.forest(c, x.t, { fog: 1.0, sun: [540, 700, 260] }), up = ease(clamp(u / 0.7)), v = RUS.vasilisa(c, { X: -0.6, Z: 6.4, dir: 1, hold: 1, worry: 0.8, shock: 0.3, blink: bl(x.t) }, x.t); faceOf(v);
  const wnd = ease(clamp(u / 0.45)), swg = ease(clamp((u - 0.45) / 0.35)), lw = ease(clamp((u - 1.5) / 0.5)), lx = v.hand.x, ly = v.hand.y, rot = u < 0.45 ? lerp(6, -26, wnd) : lerp(-26, 36, swg) * (1 - lw) + 0 * lw, skx = lx + Math.sin(rot * Math.PI / 180) * 54 * v.k, sky = ly - Math.cos(rot * Math.PI / 180) * 54 * v.k;
  const tk = TALK(x, "K"); keep(skx, sky, 40 * v.k);
  const house = `<rect x="700" y="640" width="500" height="900" fill="#3a2418" stroke="#120c08" stroke-width="5"/>${Array.from({ length: 12 }, (_, i) => `<path d="M700,${700 + i * 70} L1200,${700 + i * 70}" stroke="#241408" stroke-width="6"/>`).join("")}<rect x="800" y="860" width="160" height="200" fill="#1c2230" stroke="#120c08" stroke-width="7"/><path d="M880,860 V1060 M800,960 H960" stroke="#5a3a1c" stroke-width="7"/>`;
  return f.back + house + v.svg + RUS.lantern(lx, ly, v.k, { eyes: 1, rot }) + RUS.skull(skx, sky, v.k, { eyes: 1, jaw: Math.min(1, tk * 1.7 + (tk > 0.05 ? 0.2 : 0)), rot, glow: 1.4 }) + RUS.eyeLight(skx, sky, 520, 1) + f.front; });

// 26 L26 inside, dark: the skull settles on the table; two rays leave its sockets and seek the stepmother (plum), the teal sister and the mustard sister, one after the other;
// each one reacts after the ray lands. One layout (FAM) for 26a, 26b and the ash heaps of 27.
const FAM = { m: [-1.0, 4.9], s2: [-0.3, 4.5], s1: [1.5, 5.1] };
const SW0 = () => LN("L26").at + 0.8, SW1 = () => LN("L26").end - 0.15;
const sweepPos = (t) => clamp((t - SW0()) / (SW1() - SW0())) * 3;   // 0..3: the ray works on person k during [k, k+1): travel 0-0.4, hit at 0.4, reaction after
const litK = (pos, k) => ease(clamp((pos - k - 0.4) / 0.25));        // 0 until the ray lands on person k, then 1
const famScene = (c, x, o = {}) => {
  const pos = sweepPos(x.t), l0 = litK(pos, 0), l1 = litK(pos, 1), l2 = litK(pos, 2);
  const m = RUS.stepmother(c, { X: FAM.m[0] + 0.05 * l0, Z: FAM.m[1], dir: 1, shock: l0, sus: 0.3 * (1 - l0), scarf: 1, lean: -7 * l0 }, x.t), s2 = RUS.stepsister(c, { X: FAM.s2[0] - 0.12 * l1, Z: FAM.s2[1], dir: -1, which: 1, shock: l1, lean: -5 * l1 }, x.t), s1 = RUS.stepsister(c, { X: FAM.s1[0] + 0.15 * l2, Z: FAM.s1[1], dir: -1, shock: l2, lean: 7 * l2 }, x.t);
  faceOf(m); faceOf(s1); faceOf(s2);
  const t0 = x.t - LN("L26").at, tp = P(c, R.table.X, R.table.h, R.table.Z), kk = tp.s / 100, dp = clamp((t0 + 0.05) / 0.5), bn = t0 > 0.45 ? Math.max(0, 1 - (t0 - 0.45) / 0.3) * Math.abs(Math.sin((t0 - 0.45) * 20)) * -7 * kk : 0;
  const drop = o.drop ? (1 - ease(dp)) * -110 * kk + bn : 0;
  const sx = tp.x, sy = tp.y - 14 * kk + drop, tg = [m.face, s2.face, s1.face], k0 = Math.min(2, Math.floor(pos)), f = pos - k0, hit = tg[k0];
  const trav = ease(clamp(f / 0.4)), fade = k0 < 2 || pos < 3 ? 1 : 0, dd = Math.hypot(hit.x - sx, hit.y - sy), an = Math.atan2(hit.y - sy, hit.x - sx) * 180 / Math.PI;
  const sk = RUS.skull(sx, sy, kk * 1.5, { eyes: 1, glow: 1.4 }); keep(sx, sy, 14 * kk * 1.5);
  const on = pos > 0.02 && pos < 2.97;
  const rays = on ? RUS.beams(sx, sy - 2 * kk, an, dd * 0.95 * trav, 1, 0.1) + RUS.beams(sx, sy - 2 * kk, an, dd * 0.95 * trav, 1, 0.045) : "";
  const lands = on && trav > 0.95 ? RUS.eyeLight(hit.x, hit.y + 10, 260, 0.9, 13) : "";
  // the pole that sets the skull down, drawn up out of the frame and withdrawn after the landing
  const pole = o.drop && t0 < 1.0 ? `<path d="M${n(sx)},${n(sy - 8 * kk)} L${n(sx + 20 * kk)},${n(-60 - 700 * ease(clamp((t0 - 0.5) / 0.4)))}" stroke="#120c08" stroke-width="${n(9 * kk)}" stroke-linecap="round"/><path d="M${n(sx)},${n(sy - 8 * kk)} L${n(sx + 20 * kk)},${n(-60 - 700 * ease(clamp((t0 - 0.5) / 0.4)))}" stroke="#7a5634" stroke-width="${n(5 * kk)}" stroke-linecap="round"/>` : "";
  return { m, s1, s2, sk, rays, lands, sx, sy, pole }; };
shot("26a", "L26", () => LN("L26").at - 0.05, (u, x) => {
  RUS.mood("inside", "forest", 0.6); const c = { x: 0.1, y: 1.35, z: lerp(0.6, 0.8, clamp(u / x.dur)), h0: 1050 }, s = RUS.izba(c, x.t, { candle: 0, lamp: 0, stove: 0, window: 0.2 }), f = famScene(c, x, { drop: 1 });
  return s.back + f.m.svg + f.s2.svg + f.s1.svg + s.front + RUS.eyeLight(f.sx, f.sy, 600, 1) + f.pole + f.rays + f.sk + f.lands; });
shot("26b", "L26", () => WD("L26", "in") - 0.2, (u, x) => {
  RUS.mood("inside", "forest", 0.6); const c = { x: 0.1, y: 1.35, z: lerp(0.65, 0.75, clamp(u / x.dur)), h0: 1050 }, s = RUS.izba(c, x.t, { candle: 0, lamp: 0, stove: 0, window: 0.2 }), f = famScene(c, x);
  return s.back + f.m.svg + f.s2.svg + f.s1.svg + s.front + RUS.eyeLight(f.sx, f.sy, 600, 1) + f.rays + f.sk + f.lands; });
// 27 L27 dawn, the same room: the candle is lit again, three separate smoking heaps where they stood, the skull kept on the table, Vasilisa in the doorway
shot("27", "L27", AT("L27"), (u, x) => {
  RUS.mood("dawn"); const c = { x: 0.4, y: 1.4, z: lerp(0.2, 0.55, clamp(u / x.dur)), h0: 1100 }, s = RUS.izba(c, x.t, { candle: 1, lamp: 0.7, cloth: 1, window: 0.9, dawn: 1, stove: 0 });
  const v = RUS.vasilisa(c, { X: 2.3, Z: 5.7, dir: -1, worry: 0.2, smile: 0.1, blink: bl(x.t) }, x.t); faceOf(v);
  const big = (X, Z, seed) => { const p = P(c, X, 0, Z); return `<g transform="translate(${n(p.x)},${n(p.y)}) scale(2.2) translate(${-n(p.x)},${-n(p.y)})">${RUS.ash(c, { X, Z, seed }, x.t)}</g>`; };
  const tp = P(c, R.table.X, R.table.h, R.table.Z), kk = tp.s / 100, sk = RUS.skull(tp.x, tp.y - 14 * kk, kk * 1.5, { eyes: 0.15 });
  return s.back + doorSvg(c, 1, "#e8c890") + big(-1.3, 4.7, 1) + big(0.35, 3.4, 4) + big(1.9, 4.3, 8) + s.front + sk + v.svg; });
// 28 L28 TODAY: the narrator's kitchen in a power cut, one candle, dark city outside (the lights go out)
shot("28", "L28", AT("L28"), (u, x) => {
  RUS.mood("modern"); const c = { ...K.cam.wide, z: lerp(0.6, 1.2, clamp(u / x.dur)) }, off = ease(clamp((u - 0.5) / 0.4)), s = RUS.kitchen(c, x.t, { candle: 1, city: 1 - off, fridge: 1 - off });
  const cp = P(c, 0.15 + 0.22 * Math.sin(u * 3.2), K.counter.h, K.z - 0.3), ck = cp.s / 100, cloth = u > 0.6 ? `<path d="M${n(cp.x - 26 * ck)},${n(cp.y)} Q${n(cp.x)},${n(cp.y - 9 * ck)} ${n(cp.x + 26 * ck)},${n(cp.y)} L${n(cp.x + 22 * ck)},${n(cp.y + 5 * ck)} L${n(cp.x - 22 * ck)},${n(cp.y + 5 * ck)} Z" fill="#cfd4dc" stroke="#14161c" stroke-width="${n(1.2 * ck)}"/>` : "";
  return s.back + s.front + cloth; });
// 29 L29 the counter: three pairs of hands at work; HARD CUT on "asking"
shot("29", "L29", () => LN("L29").at - 0.05, (u, x) => {
  // locked wide frame: sink (scrub a dish), plates (one lifted onto the stack), floor-level sweep with the hands on the handle
  RUS.mood("modern"); const c = { x: 0.05, y: 1.2, z: 1.4, h0: 1050 }, s = RUS.kitchen(c, x.t, { candle: 1, city: 0 }), t = x.t;
  const sc = Math.sin(t * 2 * Math.PI * 1.6) * 0.1, lift = ease(clamp((u % 1.6) / 1.0)) * (1 - ease(clamp(((u % 1.6) - 1.1) / 0.4)));
  const A = [0.35 + sc, 1.0, 4.5], B = [1.05, 1.0 + 0.1 * lift, 4.6], C = [-0.45 + 0.3 * Math.sin(t * Math.PI * 1.1), 0.95, 4.1];
  let hs = "";
  const pA = P(c, ...A), kA = pA.s / 100;
  hs += RUS.hands(c, { X: A[0], Y: A[1], Z: A[2], ph: t * 1.6, size: 1.4, gap: 10 }, t) + `<ellipse cx="${n(pA.x)}" cy="${n(pA.y + 8 * kA)}" rx="${n(24 * kA)}" ry="${n(6 * kA)}" fill="#eceae4" stroke="#14161c" stroke-width="${n(1 * kA)}"/>`;
  const pB = P(c, ...B), kB = pB.s / 100;
  hs += RUS.hands(c, { X: B[0], Y: B[1], Z: B[2], ph: t * 0.4, size: 1.4, gap: 14 }, t) + `<ellipse cx="${n(pB.x)}" cy="${n(pB.y + 6 * kB)}" rx="${n(22 * kB)}" ry="${n(5.5 * kB)}" fill="#eceae4" stroke="#14161c" stroke-width="${n(1 * kB)}"/>`;
  hs += RUS.hands(c, { X: C[0], Y: C[1], Z: C[2], ph: t * 0.7, carry: "broom", size: 1.1 }, t);
  for (const [p0, k0] of [[pA, kA], [pB, kB], [P(c, ...C), P(c, ...C).s / 100]]) handFace(p0, 90 * k0 / 0.7 * 0.7);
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
