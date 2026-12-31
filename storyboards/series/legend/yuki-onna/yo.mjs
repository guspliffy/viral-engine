// Legend: Yuki-onna, code-drawn ROUGH DRAFT 1 (shots: SHOTS.md, lines: lines.json, designs: tools/svg2d/lib/legend-yuki.mjs).
//   node storyboards/series/legend/yuki-onna/yo-render.mjs <out-subs.mp4> <out-nosubs.mp4> [--from s --to s]
// Voice-led like sandman/sm.mjs: each line starts when the previous line's last sound has ended (+ a gap); no voice is cut.
// YO_DEV=1: stand-in timing for takes that are not written yet.
import { readFileSync, existsSync } from "node:fs";
import * as L from "../../../../tools/svg2d/lib/legend.mjs";
import * as YO from "../../../../tools/svg2d/lib/legend-yuki.mjs";
import { align, phrases, captionSvg } from "../../../../tools/svg2d/lib/captions.mjs";
const { lerp, clamp, ease, n } = L;

export const W = 1080, H = 1920, FPS = 30;
const VO = "out/legend-yuki/vo", SPEC = JSON.parse(readFileSync("storyboards/series/legend/yuki-onna/lines.json", "utf8"));
const KEY = /freezing|inside|kill|snow|ice|never|visits|breathes?|frost/i;
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;

function readWav(p) {
  const b = readFileSync(p); let o = 12, sr = 44100, data = null;
  while (o < b.length - 8) { const id = b.toString("ascii", o, o + 4), sz = b.readUInt32LE(o + 4); if (id === "fmt ") sr = b.readUInt32LE(o + 12); if (id === "data") { data = b.subarray(o + 8, o + 8 + sz); break; } o += 8 + sz + (sz & 1); }
  return { sr, s: new Int16Array(data.buffer.slice(data.byteOffset, data.byteOffset + (data.length & ~1)), 0, data.length >> 1) };
}
export const DEV = process.env.YO_DEV === "1";
const CAPS = { L02: "She kneels over you|while you sleep... and breathes.", L03: "In old Japan,|she let only one man live.|On one condition.", L05: "But if you ever tell anyone|what you saw tonight... I'll know.|And I'll kill you.", L08: "Then one winter evening,|a girl stepped up beside him|in the snow.", L09: "Her name was O-Yuki.|It means snow.", L12: "You know...|you remind me of someone.", L17: "Minokichi didn't run.|He crawled to the children|and pulled the quilt over them.", L18: "Take me.|Just let them stay warm.", L21: "But their youngest daughter|is grown now.|And on snowy nights...|she visits." };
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
// breath after the previous line's last sound. L06 1.7 s: the doorway shot (storm, door bangs) sits in that gap. L12 2.0 s: the calm lamp room
// before the line. L15 2.2 s: the hard dropout (needle iced over, all sound out). L20 2.3 s: the mist leaves through the smoke hole.
const GAP = { L02: 0.3, L03: 0.25, L04: 0.35, L05: 0.3, L06: 1.7, L07: 0.3, L08: 0.5, L09: 0.25, L10: 0.3, L11: 0.3, L12: 2.0, L13: 0.3, L14: 0.3, L15: 2.2, L16: 0.25, L17: 0.3, L18: 0.25, L19: 0.3, L20: 2.3, L21: 0.5 };
{ let prev = null; for (const id of ORDER) { const ln = LINE[id]; ln.at = prev ? prev.end + GAP[id] : 0; ln.end = ln.at + ln.len; prev = ln; } }
for (let i = 1; i < ORDER.length; i++) if (LINE[ORDER[i]].at < LINE[ORDER[i - 1]].end) throw new Error("voices overlap at " + ORDER[i]);
export const DUR = +(LINE.L21.at + LINE.L21.len + 0.6).toFixed(2);   // hard cut ~0.6 s after "visits" (the last word)
export const TL_LINES = ORDER.map((id) => LINE[id]);

// ---------------------------------------------------------------- faces (caption placement)
let FACES = [];
const face = (x, y, r) => { FACES.push({ x, y, r }); };
const fh = (p, r) => { if (p) face(p.x, p.y, r * 1.25); };
const talkAt = (ln, lu) => clamp(ln.env[Math.round(lu * FPS)] ?? 0);
const frame = (inner, vig = 0.8) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${YO.defs()}${inner}${vig ? YO.vignette(vig) : ""}`;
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

// 1 L01 FRAME 0: she kneels over Mosaku, breath on his face, frost in his beard, the fire shrinks; slow push in. Moves from frame 0 (breath, hair, flame).
shot("1", "L01", () => 0, (u, x) => cam(lerp(1, 1.2, clamp(u / 2.4)), 430, 1050, 0, 0, () => {
  face(585, 930, 130);
  const k = YO.kneelOver({ x: 250, y: 1390, k: 7.8, hairLift: 0.4 + 0.15 * sh(u, 2.6), talk: 0.55, tilt: 3 * sh(u, 2.2) }, u), mo = YO.sleeper({ x: 612, y: 1404, k: 7.8, kind: "old", frost: 0.5, lit: "hut" }, u), a = E(u / 0.45), to = { x: mo.face.x + 34, y: mo.face.y - 6 };
  // the breath is bright mist: give it a cold shadow to read against (her kimono is white)
  const sh0 = `<g filter="url(#yo-b14)" opacity="${n(0.6 * a)}"><path d="M${n(k.mouth.x)},${n(k.mouth.y)} Q${n(k.mouth.x + 30)},${n((k.mouth.y + to.y) / 2)} ${n(to.x)},${n(to.y)}" stroke="#15204e" stroke-width="64" fill="none" stroke-linecap="round"/></g>`;
  return YO.frame0(u, { fire: 0.16 }) + sh0 + YO.breathStream(k.mouth, to, u, { amt: a, w: 46, sag: 0.1 }) + YO.breathStream(k.mouth, to, u + 0.4, { amt: a * 0.7, w: 30, sag: 0.1 });
}));
// 1b L01 "keep your eyes shut": Minokichi under the quilt, eyes squeezed shut, holding his breath while the cold creeps over the futon
shot("1b", "L01", () => WD("L01", "keep") - 0.2, (u, x) => cam(lerp(1.02, 1.12, clamp(u / x.dur)), 540, 1100, sh(u, 23) * 1.5, sh(u, 17) * 1.2, () => {
  // REVERSE angle (R3 #57): seen from the far side of the hut she is large at the right, kneeling over Mosaku (her head, hair and breath all go to HIM); Minokichi is the nearest thing in the bottom foreground, quilt to his chin, eyes squeezed shut, holding his breath: she does not look at him
  const h = YO.hut(u + 3, { fire: 0.3 }), rise = lerp(-0.5, 2.6, E(u / 0.9)) + (u > 0.9 ? 0.12 * sh(u, 31) : 0), sq = E(u / 0.45) * (0.85 + 0.15 * sh(u, 19));
  const mo = YO.sleeper({ x: 302, y: 1466, k: 13, flip: -1, kind: "old", frost: 0.7 + 0.2 * E(u / 1.4), lit: "hut" }, u + 3);
  const yy = YO.kneelOver({ x: 900, y: 1440, k: 13, flip: -1, hairLift: 0.5 + 0.2 * sh(u, 2), talk: 0.3, tilt: 3 + 2 * sh(u, 1.7), lit: "hut" }, u + 3);
  const m = YO.sleeper({ x: 520, y: 1930, k: 14, kind: "man", tuck: 1, open: 0, fear: 1, squeeze: sq, rise, lit: "hut" }, u + 3);
  face(m.face.x, m.face.y, 200); face(yy.head.x, yy.head.y, 230); face(yy.mouth.x, yy.mouth.y, 120); face(mo.face.x, mo.face.y, 170);
  const to = { x: mo.face.x - 34, y: mo.face.y - 6 }, a = E(u / 0.45);
  return zoomF(h.back, 1.4, 540, 900) + yy.svg + mo.svg + yy.front + YO.breathStream(yy.mouth, to, u + 3, { amt: 0.9 * a, w: 50, sag: 0.1 }) + m.svg + YO.frostField({ x: m.face.x + 700, y: m.face.y + 120 }, { x: m.face.x + 60, y: m.face.y + 120 }, E(u / 1.2) * 0.8, u, 9, { lanes: 4, w: 2.4, film: 0.06 }) + YO.glow(yy.head.x - 40, yy.head.y + 60, 520, "cool", 0.5) + h.light + YO.dark(540, 2000, 1500, 0.5) + YO.glow(540, 1000, 700, "cool", 0.35);
}));
// 2 L01 end: frost racing through the beard; her hair and hand big at the top; his last little breath cloud stops
shot("2", "L01", () => WD("L01", "yuki") - 0.15, (u, x) => cam(lerp(1.06, 1.18, clamp(u / 2.2)), 330, 1150, 95, 10, () => {
  const h = YO.hut(u + 2, { fire: 0.35 }), fr = clamp(0.3 + u / 2.4 * 0.7), m = YO.sleeper({ x: 330, y: 1590, k: 13, kind: "old", frost: fr, lit: "hut" }, u + 2);
  const y = YO.kneelOver({ x: -330, y: 1500, k: 14, hairLift: 0.5 + 0.3 * sh(u, 2), talk: 0.4, tilt: 3.5 * sh(u, 2.1), lit: "hut" }, u + 2);
  face(m.face.x, m.face.y, 170); face(y.head.x, y.head.y, 190); face(y.mouth.x, y.mouth.y, 120);
  // Mosaku's own last little breath: one puff in front of his mouth (dark underlay so it reads), gone by 0.9 s; then his breathing stops under her stream
  const pa = Math.sin(clamp(u / 0.9) * Math.PI) ** 0.8, mx = m.mouth.x - 24 + 38 * clamp(u / 0.9), my = m.mouth.y - 30 - 46 * clamp(u / 0.9);
  const cl = `<g filter="url(#yo-b14)" opacity="${n(0.5 * pa)}"><circle cx="${n(mx)}" cy="${n(my)}" r="58" fill="#15204e"/></g>` + YO.puff(mx, my, 70, u * 1.2, 1.5 * pa, 3);
  const tgt = { x: m.face.x + 70, y: m.face.y - 30 };
  return zoomF(h.back, 1.6, 400, 1000) + y.svg + m.svg + y.front + YO.dark(900, 1900, 1500, 0.8) + YO.glow(900, 1900, 1100, "warm", 0.8) + YO.glow(y.head.x + 40, y.head.y + 100, 520, "cool", 0.45) + YO.breathStream(y.mouth, tgt, u + 2, { amt: lerp(0.0, 1, E((u - 0.55) / 0.9)), w: 56 }) + cl;
}));
// 3 L02 low angle from the sleeper's pillow: her face hangs over him, filling the upper frame; her hair drags, she breathes
shot("3", "L01", () => LN("L01").end - 0.4, (u, x) => cam(lerp(1.12, 1.22, clamp(u / x.dur)), 420, 1200, 40, -60, () => {
  const t2 = u + 2, h = YO.hut(t2, { fire: 0.3 }), y = YO.kneelOver({ x: -230, y: 1720, k: 16, hairLift: 0.45 + 0.2 * sh(u, 1.6), tilt: -4 + 2 * sh(u, 1.6), talk: 0.5 * TALK(x, "N"), lit: "hut" }, t2);
  const m = YO.sleeper({ x: 396, y: 1770, k: 14, kind: "old", frost: 0.75 + 0.2 * u / 3, lit: "hut" }, t2);
  fh(y.head, 230); face(y.mouth.x, y.mouth.y, 130); face(m.face.x, m.face.y, 230);
  return zoomF(h.back, 1.5, 420, 900) + y.svg + m.svg + y.front + h.light + YO.dark(900, 1900, 1500, 0.55) + YO.glow(y.head.x, y.head.y + 160, 600, "cool", 0.4) + YO.breathStream(y.mouth, { x: m.face.x + 30, y: m.face.y - 20 }, t2, { amt: 0.9, w: 60 });
}));
// 3b L02 end: across the hut, wide: his eye opens, behind him she lifts her head and turns toward him
const OVER = (u, o = {}) => {
  // two planes: Mosaku and Yuki-onna mid-ground (tighter than the old wide), Minokichi in the near plane; local time lu = u - 0.6
  const lu = u - 0.6, h = YO.hut(u, { fire: 0.15, fireS: 120 }), turn = E((lu - 1.0) / 0.9);
  const y = YO.kneelOver({ x: -40, y: 1230, k: 9, tilt: -34 * turn + 2 * sh(u, 1.4), look: 1 - 1.4 * turn, open: 1.1, hairLift: 0.35 + 0.3 * turn, talk: 0.2, lit: "hut" }, u);
  const mo = YO.sleeper({ x: 330, y: 1250, k: 9, kind: "old", frost: 0.85, lit: "hut" }, u);
  const eye = 1.15 * E((lu - 0.15) / 0.55), m = YO.sleeper({ x: 800, y: 1700, k: 12, flip: -1, kind: "man", tuck: 1, open: eye, look: -0.8, fear: 1, squeeze: 0.7 * (1 - E((lu - 0.1) / 0.3)), rise: 2.6, lit: "hut" }, u);
  fh(y.head, 150); face(m.face.x, m.face.y, 190);
  const fz = YO.frostField({ x: m.face.x + 230, y: m.face.y + 300 }, { x: m.face.x - 470, y: m.face.y + 300 }, 0.8, u, 9, { lanes: 4, w: 2.4, film: 0.06 });
  const ex = YO.breathStream(y.mouth, { x: mo.face.x + 20, y: mo.face.y - 30 }, u, { amt: 0.95 * (1 - E((lu - 1.9) / 0.5)), w: 40 });
  return h.back + y.svg + mo.svg + y.front + ex + h.light + m.svg + fz + YO.glow(y.head.x, y.head.y + 40, 460, "cool", 0.55) + YO.dark(700, 2100, 1500, 0.4) + YO.glow(760, 1900, 700, "warm", 0.5);
};
shot("3b", "L02", () => LN("L02").at + 1.1, (u, x) => cam(lerp(1.3, 1.05, E((u - 1.0) / 1.4)), 420, 1150, lerp(0, -40, E(u / x.dur)), 0, () => OVER(u + 0.6)));
// 4 L03 low angle: she crawls over the tatami toward him, frost trailing her hands (crawl cycle); 4b ECU on the hand that plants on the mat
const CR0 = YO.CRAWL_KEYS[0];
const CRAWL = (u, mode) => {
  const h = YO.hut(u * 0.5, { fire: 0.1, fireS: 110 }), ph = CR0 + u * 3.4, px = 230 + 70 * u + 12 * sh(ph, 1);
  const y = YO.yuki({ x: px, y: 1360, k: 9.5, pose: "crawl", crawl: ph, low: 1, reach: 0.25 + 0.2 * sh(ph, 1), hairLift: 0.05, hairLen: 135, train: 14, look: 0.9, open: 1.1, brow: 0.4, lit: "hut" }, u);
  const m = YO.sleeper({ x: 930, y: 1380, k: 7.2, flip: -1, kind: "man", tuck: 1, open: 1.1, look: -0.8, fear: 1, lit: "hut" }, u);
  const hd = y.handN, ff = YO.frostField({ x: px - 60, y: 1415 }, { x: px + 380, y: 1415 }, 0.9, u, 4, { lanes: 5, w: 2.4, film: 0.04 });
  // frost seeds at each contact (palms, knee), flat on the mat plane
  const seed = (p, a) => `<g opacity="${n(a)}"><ellipse cx="${n(p.x)}" cy="${n(p.y + 6)}" rx="46" ry="12" fill="#dff0ff" opacity="0.5" filter="url(#yo-b6)"/>${YO.fern(p.x - 10, p.y + 6, 0.05, 90, 11, 1, 2, "#ffffff", 0.3)}${YO.fern(p.x + 10, p.y + 6, 3.1, 70, 17, 1, 2, "#cfeaff", 0.3)}</g>`;
  const body = () => { fh(y.head, 150); face(m.face?.x ?? 900, m.face?.y ?? 1250, 160); return h.back + m.svg + `<g filter="url(#yo-bloom)">${ff}${seed(y.handN, 0.9)}${seed(y.handF, 0.9)}</g>` + y.svg + h.front + h.light + YO.glow(y.head.x, y.head.y + 40, 380, "cool", 0.4); };
  return mode === "hand" ? cam(2.3, hd.x, hd.y, 540 - hd.x, 1150 - hd.y, body) : cam(lerp(1.1, 1.0, E(u / 2.5)), 540, 1450, 0, 0, body);
};
shot("4", "L03", () => LN("L03").at - 0.05, (u, x) => CRAWL(u, "side"));
// 4b: carries the crawl on (same phase, same hand plant): opens on the planted hand, pulls out to his point of view
shot("4b", "L03", () => WD("L03", "one", 1) - 1.0, (u, x) => {
  const t2 = u + 2.07, h = YO.hut(t2 * 0.5, { fire: 0.1, fireS: 110 }), ph = CR0 + t2 * 3.4, px = 330 + 70 * u + 10 * sh(ph, 1);
  const st = { k: 17, flip: -1, kind: "man", tuck: 1, open: 1.2, look: -0.9, fear: 1, lit: "hut" }, p0 = YO.sleeper({ x: 900, y: 1860, ...st }, t2), m = YO.sleeper({ x: 900 + (760 - p0.face.x), y: 1860 + (1450 - p0.face.y), ...st }, t2);
  const y = YO.yuki({ x: px, y: 1190, k: 6.4, pose: "crawl", crawl: ph, low: 1, reach: 0.25 + 0.2 * sh(ph, 1), hairLift: 0.05, hairLen: 135, train: 14, look: 0.9, open: 1.1, brow: 0.4, lit: "hut" }, t2);
  const ff = YO.frostField({ x: px - 60, y: 1225 }, { x: px + 300, y: 1225 }, 0.9, t2, 4, { lanes: 4, w: 2.2, film: 0.04 });
  const zo = E(u / 0.9), kk = lerp(2.4, lerp(1.0, 1.1, clamp(u / x.dur)), zo), fx = lerp(y.handN.x, 760, zo), fy = lerp(y.handN.y, 1400, zo);
  return cam(kk, fx, fy, lerp(540 - fx, 0, zo), lerp(1150 - fy, 0, zo), () => { if (zo > 0.7) fh(y.head, 120); face(m.face.x, m.face.y, 200); return h.back + `<g filter="url(#yo-bloom)">${ff}</g>` + y.svg + h.front + m.svg + h.light + YO.dark(760, 2000, 1700, 0.3) + YO.glow(y.head.x, y.head.y + 30, 330, "cool", 0.5) + YO.glow(y.head.x, y.head.y + 30, 200, "warm", 0.25); });
});
const FP5 = (t) => E((t - (LN("L04").at + 0.45)) / 2.1);   // her finger's progress, one clock across 5 / 5b / 5c / 6
shot("5", "L04", () => LN("L04").at - 0.05, (u, x) => cam(lerp(1.0, 1.08, clamp(u / x.dur)), 540, 900, 0, 0, () => { face(540, 425, 85); face(540, 250, 60); face(540, 1330, 250); return YO.lipsClose(u, { touch: 0, fp: FP5(x.t), shake: 0.7, talk: 0.15 + 0.5 * TALK(x, "Y") }); }));
// 5b INSERT: the finger comes slowly to his lips (mouth ECU); 5c: cut back to his eye shaking in answer
shot("5b", "L04", () => LN("L04").at + 1.0, (u, x) => cam(lerp(2.0, 2.5, E(u / x.dur)), 600, 1330, 0, 0, () => YO.lipsClose(u + 2, { touch: 0, fp: FP5(x.t), shake: 0.7, talk: 0.15 + 0.5 * TALK(x, "Y") })));
shot("5c", "L04", () => LN("L04").at + 1.85, (u, x) => cam(lerp(2.6, 2.9, E(u / x.dur)), 560, 1290, 0, 0, () => { face(540, 400, 250); return YO.lipsClose(u + 3, { touch: 0, fp: FP5(x.t), shake: 1, talk: 0.15 }); }));
// 6 L05 ECU: finger on his lips, frost spreads; one continuous push (no snap crop at 6b) toward "kill"
shot("6", "L05", () => LN("L05").at - 0.1, (u, x) => cam(lerp(1.0, 1.7, E((u - 1.2) / (x.dur - 1.2))), 540, 1337, 0, 0, () => { face(540, 425, 85); face(540, 250, 60); face(540, 1330, 250); return YO.lipsClose(u + 4, { touch: E(u / 1.6), fp: 1, shake: 0.5, talk: 0.1 + 0.5 * TALK(x, "Y") }); }));
shot("6b", "L05", () => WD("L05", "know") - 0.1, (u, x) => cam(lerp(1.7, 1.95, clamp(u / x.dur)), 540, 1337, 0, 0, () => { face(540, 425, 85); face(540, 250, 60); face(540, 1330, 250); return YO.lipsClose(u + 8, { touch: 1, fp: 1, shake: 0.8, talk: 0.1 + 0.5 * TALK(x, "Y") }); }));
// 6c after "kill you": the threat has landed. Her finger lifts away from his lips, she rises from her knees (dissolve inside one beat) and turns to the door
shot("6c", "L05", () => LN("L05").end + 0.05, (u, x) => {
  const h = YO.hut(u + 7, { fire: 0.12, fireS: 110 }), r = E((u - 0.05) / 0.4), mv = E((u - 0.3) / (x.dur - 0.3)), px = lerp(470, 610, mv);
  const kn = YO.yuki({ x: 470, y: 1480, k: 6.6, pose: "kneel", wN: [24 + 8 * (1 - E(u / 0.3)), -52], wF: [20, -44], handN: "point", hairLift: 0.5, look: 0.9, lookY: 0.5, open: 0.9, lit: "hut" }, u + 7);
  const st = YO.yuki({ x: px, y: 1480, k: 6.6, pose: "stand", hairLift: 0.6, look: lerp(0.3, 1, mv), fx: lerp(0.5, 0.2, mv), lean: 2 * (1 - mv), lit: "hut" }, u + 7);
  const m = YO.sleeper({ x: 760, y: 1700, k: 12, flip: -1, kind: "man", tuck: 1, open: 0, fear: 1, squeeze: 1, rise: 2.4, frost: 0.35, lit: "hut" }, u + 7);
  fh(st.head, 110);
  const cov = Math.max(0, 1 - Math.abs(u - 0.32) * 7), stR = YO.yuki({ x: px, y: 1480 + 90 * (1 - E((u - 0.32) / 0.4)), k: 6.6, pose: "stand", hairLift: 0.6, look: lerp(0.3, 1, mv), fx: lerp(0.5, 0.2, mv), lean: 2 * (1 - mv) + 6 * (1 - E((u - 0.32) / 0.4)), lit: "hut" }, u + 7);
  return h.back + (u < 0.32 ? kn.svg : stR.svg) + `<g opacity="${n(cov)}">${YO.glow(470, 1330, 260, "white", 0.9)}${YO.puff(470, 1340, 90, u * 3, 1, 5)}</g>` + h.light + m.svg + YO.dark(700, 2100, 1500, 0.4);
});
// 7 she glides out into the storm; no footprints in the fresh snow; the door bangs shut (wedge and snow die with the door)
shot("7", "L05", () => LN("L05").end + 0.75, (u, x) => {
  // R3 #18: head first (0-0.28 s), then the shoulders (0.05-0.4), then the glide starts (0.22 s) so hips and robe follow; the hem and hair trail behind
  const E7 = (v) => E((v - 0.22) / (x.dur - 0.57)), poseAt = (v) => { const p = E7(v); return { x: lerp(560, 640, p), y: lerp(1500, 1250, p), k: lerp(6.8, 4.4, p) }; };
  const q = poseAt(u), sut = clamp((u - (x.dur - 0.45)) / 0.18), tH = E(u / 0.28), tS = E((u - 0.05) / 0.35), vel = (E7(u + 0.05) - E7(u - 0.05)) * 10;
  const d = YO.doorway(u, { x: q.x, y: q.y, k: q.k, shut: sut, yo: { fx: lerp(0.2, 0.95, tH), look: lerp(-0.6, 0.8, tH), tilt: 9 * tH, lean: 6 * tS, hemSw: -9 * vel + 2 * Math.sin(u * 9) * tS, hairLift: 0.8 + 0.4 * vel } });
  const dx0 = 180 + 720 * (1 - sut), dr = sut > 0 ? `<g transform="translate(${n(sh(u, 90) * 4 * Math.max(0, sut - 0.7))},0)"><clipPath id="doorclip"><rect x="180" y="240" width="720" height="1400"/></clipPath><g clip-path="url(#doorclip)"><rect x="${n(dx0)}" y="240" width="720" height="1400" fill="#5a4658" stroke="${L.INK}" stroke-width="5"/>${Array.from({ length: 6 }, (_, i) => `<path d="M${n(dx0 + 120 * i)},240 l0,1400" stroke="#3a2c44" stroke-width="4"/>`).join("")}<rect x="${n(dx0)}" y="240" width="720" height="1400" fill="#241a2c" opacity="${n(0.25 * (1 - sut))}"/></g></g>` : "";
  // delayed secondary motion: hair and hem trail where she was 0.2 s ago
  const lag = (dt, ox, oy) => { const a = poseAt(Math.max(0, u - dt)); return { x: a.x + ox * a.k, y: a.y + oy * a.k }; }, hd = d.yuki.head, hl = lag(0.22, 6, -125), hm = lag(0.2, -12, -9), now = { x: q.x - 6 * q.k, y: q.y - 9 * q.k }, sway = Math.sin(u * 7) * 14 * q.k / 6.8;
  const trail = `<g opacity="${n(1 - sut * 0.6)}"><path d="M${n(hd.x - 20)},${n(hd.y - 10)} Q${n(hd.x - 40 + (hl.x - q.x) * 1.6)},${n(hd.y + 120)} ${n(hl.x - 70 + sway)},${n(hl.y + 330 * q.k / 6.8)}" stroke="#17142e" stroke-width="${n(34 * q.k / 6.8)}" stroke-linecap="round" fill="none"/><path d="M${n(now.x)},${n(now.y)} Q${n((now.x + hm.x) / 2 - 20)},${n(now.y + 10)} ${n(hm.x - 60 - 40 * (1 - sut))},${n(hm.y + 12)}" stroke="#eaf2ff" stroke-width="${n(60 * q.k / 6.8)}" stroke-linecap="round" fill="none" opacity="0.7" filter="url(#yo-b6)"/></g>`;
  fh(d.yuki.head, 100); return d.svg + trail + dr;
});
// 8 L06 dawn: cool grey-blue daylight through the wall gaps; Mosaku white and stiff; Minokichi kneels at his side, eyes down, both hands planted on his shoulder and upper arm, shakes him; flakes fall off the quilt on each shake
shot("8", "L06", () => LN("L06").at - 0.05, (u, x) => cam(lerp(1, 1.1, clamp(u / x.dur)), 420, 1250, 0, 0, () => {
  const h = YO.hut(u, { fire: 0, fireS: 40, dawn: 1 }), mo = YO.sleeper({ x: 500, y: 1330, k: 6.6, kind: "old", frost: 1, lit: "moon" }, u), shk = sh(u, 16), amp = clamp(u / 0.4);
  const m = YO.minokichi({ x: 200, y: 1590, k: 6.6, pose: "kneel", lean: 20 + 2.5 * shk * amp, wN: [52, -62 + 3 * shk * amp], wF: [66, -60 - 3 * shk * amp], handN: "fist", handF: "fist", hrN: 20, hrF: 20, fear: 1, open: 1.2, talk: 0.6, look: 0.6, lookY: 0.95, lit: "moon" }, u);
  let fl = ""; for (let i = 0; i < 18; i++) { const k = (u * 0.8 * (0.6 + L.hash(i)) + L.hash(i * 3.3)) % 1; fl += `<circle cx="${n(mo.face.x + 130 + L.hash(i * 5) * 300 + Math.sin(u * 3 + i) * 10)}" cy="${n(mo.face.y - 30 + k * 260)}" r="${n(4 + L.hash(i) * 5)}" fill="#fff" opacity="${n(Math.min(0.95, 0.9 * Math.sin(k * Math.PI) * (0.35 + 0.65 * Math.abs(shk) * amp)) * 100) / 100}"/>`; }
  fh(m.head, 120); return h.back + mo.svg + m.svg + YO.puff(m.mouth.x + 30, m.mouth.y, 60, u, 1) + fl + h.light;
}));
// 9 L07 sunny clearing: he chops a log on the block (both fists closed round the handle, the blade bites the log top: stop, chip burst, recoil, a notch that grows); snow drops onto his collar, he flinches and turns on the PLANTED near foot (far foot steps round through the air, hips and shoulders separate), the axe lowers in one continuous arc to hang at his side
const AXE_B = { x: 306, y: 1189 }, LOG = { cx: 332, rx: 62, top: 1189 };
const chopS = (c) => c < 0.1 ? 1 - 0.07 * Math.sin(Math.PI * c / 0.1) : c < 0.55 ? 1 - E((c - 0.1) / 0.45) : c < 0.7 ? 0.02 * Math.sin((c - 0.55) * 20) : Math.pow((c - 0.7) / 0.3, 2.4);
shot("9", "L07", () => LN("L07").at - 0.05, (u, x) => {
  const td = Math.max(1.6, WD("L07", "told") - x.s.at - 0.4), th = td + 0.8, hit = u > th, age = u - th, T = 1.25, K = 6.4, MX = 760, MY = 1500, FL = -1;
  const c = ((u - (th - 0.1)) / T % 1 + 1) % 1, since = c < 0.34 ? c * T : 9, nImp = Math.max(0, Math.floor((u - (th - 0.1)) / T + 1e-9) + 3), recoil = since < 0.3 ? Math.exp(-since * 16) : 0;
  const c0 = YO.clearing(u, { drop: hit ? 0 : clamp((u - td) / 0.8), dropX: 740, dropY: 640, stumpDx: LOG.cx - 410, noSplit: 1 }), tdx = sh(u, 0.9) * 14, flinch = hit ? Math.exp(-age * 6) : 0;
  const rad = (d) => d * Math.PI / 180, dir = (a) => [Math.cos(rad(a)), Math.sin(rad(a))];
  // the chopping pose at swing s (0 raised, 1 blade in the log): both wrists on the handle 13 cm apart
  const PC = (s) => { const col = [9 + 4 * s, -132 + 3 * s], thA = lerp(-78, 52, s), ha = lerp(-112, 42, s), wN = [col[0] + 4 + Math.cos(rad(thA)) * 36, col[1] + 8 + Math.sin(rad(thA)) * 36], d = dir(ha); return { hip: [3 * s, -84], col, hd: [col[0] + 5, col[1] - 15], tilt: 8, kN: [-9, -43], fN: [-17, 0], kF: [14, -44], fF: [21, 0], wN, wF: [wN[0] + 13 * d[0], wN[1] + 13 * d[1]], ha }; };
  let P, handleOpen = 0;
  if (!hit) P = PC(chopS(c));
  else {
    const P0 = PC(chopS(((0.1 / T) % 1 + 1) % 1)), e = E(age / 0.62), ef = E((age - 0.06) / 0.5), ha = lerp(P0.ha, 88, E(age / 0.7)), d = dir(ha), hipX = lerp(P0.hip[0], -9.5, e);
    const wN = [lerp(P0.wN[0], 10, E(age / 0.7)), lerp(P0.wN[1], -86, E(age / 0.7))], wFh = [wN[0] + 13 * d[0], wN[1] + 13 * d[1]], rel = E((age - 0.25) / 0.4);
    handleOpen = rel;
    P = { hip: [hipX, lerp(P0.hip[1], -85, e) + 1.5 * Math.sin(Math.PI * ef)], col: [lerp(P0.col[0], hipX + 2, e), lerp(P0.col[1], -136, e)], hd: [lerp(P0.hd[0], hipX + 4, e), lerp(P0.hd[1], -152, e)], tilt: lerp(P0.tilt, 0, e), kN: [lerp(-9, -13, e), -43], fN: [-17, 0], kF: [lerp(14, -6, ef), -44 + 3 * Math.sin(Math.PI * ef)], fF: [lerp(21, -2, ef), -9 * Math.sin(Math.PI * ef)], wN, wF: [lerp(wFh[0], 5, rel), lerp(wFh[1], -88, rel)], ha };
  }
  const nFace = hit ? E((age - 0.12) / 0.5) : 0;
  const m = YO.minokichi({ x: MX - 4 * flinch, y: MY + (hit ? -8 * flinch : 7 * recoil), k: K, flip: FL, pose: P, breathe: 0, fx: lerp(-0.45, 0.62, nFace), look: hit ? lerp(-0.6, 0.55, nFace) : -0.6, lookY: hit ? 0.2 : 0.35, fear: hit ? 1 : 0.2, open: hit ? 1.3 : 1, talk: hit ? 0.7 * nFace : 0, lean: hit ? -7 * flinch + 5 * nFace : 0, tilt: hit ? -8 * flinch : 0, handN: "fist", handF: handleOpen > 0.5 ? "relaxed" : "fist" }, u);
  fh(m.head, 120);
  // screen points of the axe (pose cm -> px), mirrored because he faces left
  const PS = (q) => ({ x: MX - 4 * flinch + q[0] * K * FL, y: MY + (hit ? -8 * flinch : 7 * recoil) + q[1] * K }), d = dir(P.ha), eA = [P.wN[0] - 9 * d[0], P.wN[1] - 9 * d[1]], eB = [P.wN[0] + 58 * d[0], P.wN[1] + 58 * d[1]], a0 = PS(eA), a1 = PS(eB), angS = Math.atan2(a1.y - a0.y, a1.x - a0.x);
  const rebound = !hit && since < 0.1 ? 3 * Math.sin(Math.PI * since / 0.1) : 0;
  let axe = `<path d="M${n(a0.x)},${n(a0.y)} L${n(a1.x)},${n(a1.y)}" stroke="#2c1c18" stroke-width="${n(2.9 * K)}" stroke-linecap="round"/><path d="M${n(a0.x)},${n(a0.y)} L${n(a1.x)},${n(a1.y)}" stroke="#a07a4a" stroke-width="${n(2.1 * K)}" stroke-linecap="round"/><g transform="translate(${n(a1.x)},${n(a1.y)}) rotate(${n(angS * 180 / Math.PI)}) scale(1,-1) scale(${K})"><path d="M-5,-2 L4,-2.6 L5,9 Q0,13 -6,12 Q-3,5 -5,-2 Z" fill="#9aa7c0" stroke="#2c1c18" stroke-width="0.7" stroke-linejoin="round"/><path d="M-5.4,10.4 Q0,11.6 4.8,8" stroke="#eef4ff" stroke-width="0.8" fill="none"/></g>`;
  axe += wrapG(m.handN, angS, K * 0.9, "#e3b894", 8) + (handleOpen < 0.5 ? wrapG(m.handF, angS, K * 0.9, "#d9ac88", 8) : "");
  // the log on the block: the blade bites its top face; notch grows per hit; chips and a flash on the contact frame
  const bx = AXE_B.x, by = AXE_B.y, nd = 7 + 4 * Math.min(nImp, 4), jig = !hit && since < 0.25 ? 3 * Math.sin(since * 90) * Math.exp(-since * 14) : 0;
  let fxs = `<g transform="translate(${n(jig)},0)"><path d="M${LOG.cx - LOG.rx},${LOG.top} L${LOG.cx - LOG.rx + 3},1385 L${LOG.cx + LOG.rx - 3},1385 L${LOG.cx + LOG.rx},${LOG.top} Z" fill="#d6b284" stroke="#2c1c18" stroke-width="4"/><path d="M${LOG.cx - 36},${LOG.top + 12} l-2,160 M${LOG.cx + 20},${LOG.top + 10} l3,170 M${LOG.cx + 46},${LOG.top + 14} l-1,150" stroke="#a8845a" stroke-width="3" fill="none"/><ellipse cx="${LOG.cx}" cy="${LOG.top}" rx="${LOG.rx}" ry="17" fill="#ecd2a4" stroke="#2c1c18" stroke-width="4"/><ellipse cx="${LOG.cx}" cy="${LOG.top}" rx="36" ry="9" fill="none" stroke="#a8845a" stroke-width="3"/>${nImp > 0 ? `<path d="M${bx - 12},${by - 2} L${bx + 3},${by + nd} L${bx + 16},${by - 2} Z" fill="#3a2418"/><path d="M${bx - 12},${by - 2} l-9,4 M${bx + 16},${by - 2} l8,5" stroke="#2c1c18" stroke-width="3" fill="none"/>` : ""}</g>`;
  if (!hit && since < 0.45) { for (let i = 0; i < 9; i++) { const a = -2.8 + L.hash(i * 2.1 + nImp) * 2.5, v = 300 + L.hash(i * 3.3) * 260; fxs += `<path d="M0,0 l${n(9 + L.hash(i) * 9)},-3 l-4,7 Z" transform="translate(${n(bx + 8 + Math.cos(a) * v * since)},${n(by + Math.sin(a) * v * since + 1100 * since * since)}) rotate(${n(since * 700 + i * 50)})" fill="#e8c88e" stroke="#6a4c3c" stroke-width="2" opacity="${n(1 - since / 0.45)}"/>`; } if (since < 0.12) fxs += `<circle cx="${n(bx)}" cy="${n(by)}" r="${n(54 * (1 - since * 6))}" fill="#fff" opacity="0.6" filter="url(#yo-b6)"/>`; }
  if (hit) { const cl = m.col ?? { x: 740, y: 640 }; fxs += `<g>${Array.from({ length: 11 }, (_, i) => { const a = -3.4 + L.hash(i * 1.9) * 2.3, v = 120 + L.hash(i * 2.7) * 260, px = cl.x + Math.cos(a) * v * age, py = cl.y - 10 + Math.sin(a) * v * age + 520 * age * age; return `<circle cx="${n(px)}" cy="${n(py)}" r="${n((5 + L.hash(i) * 11) * (1 - age * 0.5))}" fill="${YO.C.snow}" stroke="${YO.C.snowS}" stroke-width="2" opacity="${n(Math.max(0, 1 - age * 0.9))}"/>`; }).join("")}<ellipse cx="${n(cl.x + 6)}" cy="${n(cl.y + 14)}" rx="${n(30 * Math.max(0, 1 - age * 1.3))}" ry="12" fill="#f4f8ff" opacity="${n(0.8 * Math.max(0, 1 - age * 1.3))}"/></g>`; }
  return cam(1.06, 540, 1000, tdx, sh(u, 1.3) * 8, () => c0.back + fxs + m.svg + axe + c0.front);
});
// 10 L08 CLOSE on O-Yuki first (same face as the snow woman), then wide: dusk road, she steps up beside him, he lifts the umbrella
shot("10a", "L08", () => LN("L08").at - 0.05, (u, x) => { const r = YO.road(u), o = YO.oyuki({ x: 440, y: 4470, k: 24, fx: 0.3, smile: 0.4 + 0.3 * E(u / 1.2), look: 0.2, open: 1.05 - 0.9 * L.blinkAmt(u, [0.9, 1.9]) }, u); return cam(lerp(1.0, 1.06, clamp(u / 1.6)), 540, 1100, 0, 0, () => { face(o.head.x, o.head.y + 40, 300); return zoomF(r.back, 1.9, 520, 1050) + o.svg + r.front; }); });
shot("10b", "L08", () => WD("L08", "beside") - 0.4, (u, x) => {
  // both walk on real step cycles: the body travel is computed from the planted foot (stepD), the stance leg straightens under the hip, the swing foot lifts and lands, both come to rest side by side; her shoes and hem follow her feet
  const r = YO.road(u), pa = E(u / 1.5), ph = pa * 2 * Math.PI, halt = E((u - 1.1) / 0.4), ls = E(u / 1.2), K = 5.6, KO = 5.4, A = 16, D = stepD(2 * Math.PI, A);
  const mx = 440 - (D - stepD(ph, A)) * K, ox = 715 + (D - stepD(ph, A)) * KO, sw = Math.sin(ph) * (1 - halt), settle = u > 1.4 ? 5 * Math.exp(-(u - 1.4) * 4.5) * Math.sin((u - 1.4) * 15) : 0;
  const m = YO.minokichi({ x: mx, y: 1590, k: K, pose: "walk", walk: ph, stride: A, halt, mino: 1, hold: "umbrella", umb: 3.5 * sw, wN: [16, -104 + 6 * (1 - ls) + 1.2 * Math.abs(Math.cos(ph)) * (1 - halt)], wF: [7 + 5 * sw, -84], lean: 2 * sw, look: lerp(0.2, 0.9, E((u - 0.5) / 0.5)), fx: lerp(0.3, 0.7, E((u - 0.5) / 0.5)), smile: 0.6 }, u);
  const o = YO.oyuki({ x: ox, y: 1600, k: KO, flip: -1, pose: "walk", walk: ph, stride: A, halt, hemSw: 4 * sw * (1 - halt) + settle, smile: 0.7, look: 0.6, wN: [-3 + 6 * sw, -84], wF: [3 - 6 * sw, -86] }, u);
  fh(m.head, 90); fh(o.head, 90); return cam(lerp(1.15, 1.0, E(u / 3)), 560, 1500, 0, 0, () => r.back + m.svg + o.svg + YO.puff(m.mouth.x + 30, m.mouth.y, 50, u, 1) + r.front);
});
// 11 L09 low on the road: only HIS footprints, one new print per planted step behind him; she walks on the clear side
shot("11", "L09", () => LN("L09").at - 0.05, (u, x) => {
  const r = YO.road(u), p = clamp(u / x.dur), x0 = 250, mx = lerp(x0, 660, p), K = 5.6, stride = 32 * K, ph = (mx - x0) / stride * Math.PI + 0.3;
  const m = YO.minokichi({ x: mx, y: 1590, k: K, pose: "walk", walk: ph, mino: 1, hold: "umbrella", wN: [16 + 1.2 * Math.sin(ph), -104 + 1.5 * Math.abs(Math.cos(ph))], wF: [7, -84], lean: 1.6 * Math.sin(ph), look: 0.8, smile: 0.5 }, u);
  const o = YO.oyuki({ x: mx + 270, y: 1600, k: 5.4, flip: -1, smile: 0.6, look: 0.6, pose: "walk", walk: ph + 1.2, wN: [-3 + 5 * Math.sin(ph), -84], wF: [3 - 5 * Math.sin(ph), -86] }, u);
  let pr = ""; for (let i = 0; ; i++) { const px = x0 - 100 + i * stride, sd = i % 2 ? 1 : -1; if (px > mx - 50) break; pr += `<ellipse cx="${n(px)}" cy="${n(1600 + sd * 9)}" rx="26" ry="12" fill="#7f95c8"/><path d="M${n(px - 26)},${n(1600 + sd * 9)} Q${n(px)},${n(1618 + sd * 9)} ${n(px + 26)},${n(1600 + sd * 9)}" stroke="#f6f9ff" stroke-width="4" fill="none"/>`; }
  fh(m.head, 90); fh(o.head, 90);
  return cam(1.3, 600, 1750, lerp(30, -30, p), 0, () => r.back + pr + m.svg + o.svg + YO.puff(m.mouth.x + 30, m.mouth.y, 50, u, 1) + r.front);
});
// 12 L10 quick montage, 3 cuts: wedding / she kisses the newborn, a frost flower forms, the baby smiles / cold yard, every breath clouds except hers
shot("12a", "L10", () => LN("L10").at - 0.05, (u, x) => {
  const r = YO.room(u, { lamp: { x: 800, y: 1330, s: 1.0 }, bloom: 0.5 }), bow = Math.sin(clamp((u - 0.15) / (x.dur - 0.2)) * Math.PI) ** 1.5, cupU = E(u / 0.3);
  const m = YO.minokichi({ x: 760, y: 1600, k: 6.2, flip: -1, pose: "stand", smile: 0.8, look: 0.5, talk: 0, lean: 4 * bow, wN: [13, -104 + 8 * (1 - cupU)], wF: [8, -100 + 8 * (1 - cupU)], handN: "relaxed", handF: "relaxed" }, u);
  const o = YO.oyuki({ x: 330, y: 1610, k: 6.2, smile: 0.9, joy: 0.5, look: 0.5, fx: 0.4, lean: 4 * bow, wN: [13, -102 + 8 * (1 - cupU)], wF: [8, -98 + 8 * (1 - cupU)], handN: "relaxed", handF: "relaxed" }, u);
  const cup = (p) => `<g transform="translate(${n(p.x)},${n(p.y)}) scale(1.7)"><ellipse cx="0" cy="8" rx="17" ry="6" fill="#c9413f" stroke="${L.INK}" stroke-width="3"/><path d="M-17,0 L17,0 L12,12 Q0,17 -12,12 Z" fill="#f4eedc" stroke="${L.INK}" stroke-width="3"/><ellipse cx="0" cy="0" rx="17" ry="5" fill="#e8d9a8" stroke="${L.INK}" stroke-width="3"/></g>`;
  fh(m.head, 95); fh(o.head, 95); return cam(lerp(1.3, 1.45, clamp(u / x.dur)), 540, 1400, 0, 0, () => r.back + r.lamp + o.svg + m.svg + cup(o.handN) + cup(m.handN) + r.light);
});
shot("12b", "L10", () => LN("L10").at + 0.75, (u, x) => { const r = YO.room(u, { lamp: { x: 760, y: 1330, s: 1.1 } }), fl = E((u - 0.35) / 0.8), o = YO.oyuki({ x: 400, y: 2560, k: 12.5, wN: [21, -101], wF: [24, -108], tilt: 20 + 6 * sh(u, 1.6), lookY: 0.9, look: -0.2, open: 0.55, smile: 0.9, handN: "open", hrN: -14, baby: { flower: fl }, sleeve: 12, lit: "lampR" }, u); return cam(lerp(1.0, 1.08, clamp(u / x.dur)), 520, 900, 0, 0, () => { fh(o.head, 200); return zoomF(r.back + r.lamp + r.light, 1.5, 520, 900) + o.svg; }); });
shot("12c", "L10", () => LN("L10").at + 1.4, (u, x) => {
  // the family on the road: Minokichi, O-Yuki and TEN children in two countable rows
  const r = YO.road(u), b = YO.minokichi({ x: 190, y: 1640, k: 5.6, smile: 0.5 }, u), o = YO.oyuki({ x: 400, y: 1650, k: 5.6, flip: -1, smile: 0.7, fx: 0.3 }, u);
  // ten distinct children: ages (height), kimono colours, tilt/lean and arm poses all differ; two staggered rows, every head countable
  const pal = [["#8a6a5a", "#4a5a7a"], ["#6a7a5a", "#7a4a44"], ["#a0627a", "#4a5a7a"], ["#5a7a9a", "#8a7a55"], ["#9a8a5a", "#5a4a6a"], ["#7a5a8a", "#9a7a4a"], ["#5a8a7a", "#8a4a5a"], ["#a07a5a", "#4a6a6a"], ["#6a6a9a", "#9a8a5a"], ["#8a5a4a", "#5a7a8a"]];
  const KH = [3.9, 3.2, 2.7, 3.6, 3.0, 2.6, 3.4, 3.8, 2.9, 3.3], KX = [0, 66, 140, 212, 280, 36, 104, 178, 246, 318], KT = [0, 5, -6, 3, -4, 7, -3, 4, -7, 2], KL = [0, 2, -2, 3, 0, -3, 2, 0, 3, -2], kids10 = [];
  for (let i = 0; i < 10; i++) { const back = i >= 5, kk = KH[i] * (back ? 0.9 : 1); kids10.push({ back, q: YO.villager({ x: 590 + KX[i] + (back ? 12 : 0), y: back ? 1560 + (i % 2) * 10 : 1700 - (i % 3) * 8, k: kk, flip: i % 3 === 0 ? 1 : -1, seed: 10 + i * 3, colors: { kim: pal[i][0], obi: pal[i][1] }, breathe: 1, tilt: KT[i], lean: KL[i], smile: 0.3 + 0.5 * ((i * 7) % 5) / 4, look: -0.4 + 0.2 * (i % 4), wN: i % 4 === 1 ? [30, -96] : [11, -92], wF: i % 4 === 3 ? [-8, -74] : undefined }, u + i * 0.37) }); }
  [b, o].forEach((q) => fh(q.head, 85)); kids10.forEach((k) => fh(k.q.head, 40));
  return cam(lerp(1, 1.08, clamp(u / x.dur)), 600, 1400, 0, 0, () => r.back + b.svg + o.svg + kids10.filter((k) => k.back).map((k) => k.q.svg).join("") + kids10.filter((k) => !k.back).map((k) => k.q.svg).join("") + YO.puff(b.mouth.x + 30, b.mouth.y, 44, u, 1) + YO.puff(o.mouth.x - 60, o.mouth.y, 44, u + 1, 1) + r.front);
});
// 13 L11 village: two neighbours (new people, not the 12c family) grow grey and bent around her; the canes dissolve in on the older poses
const AGER = (q, u0, base, ag, tipU) => { const mk = (hold) => YO.villager({ ...base, age: ag, hold, wN: hold ? [26, -78] : [11, -92] }, u0); const a = mk(null), bq = mk("cane"); return { head: a.head, mouth: a.mouth, svg: a.svg + `<g opacity="${n(E((ag - 0.25) / 0.3))}">${bq.svg}</g>` }; };
shot("13", "L11", () => LN("L11").at - 0.05, (u, x) => { const p = clamp(u / (x.dur - 0.3)), r = YO.road(u), a = AGER(0, u, { x: 160, y: 1600, k: 5.3, seed: 1, colors: { kim: "#8a6a5a", obi: "#4a5a7a" } }, lerp(0.1, 1, ease(p))), b = AGER(0, u, { x: 930, y: 1620, k: 5.3, flip: -1, seed: 2, colors: { kim: "#5a7a6a", obi: "#9a6a44" } }, lerp(0.05, 0.9, ease(p))), o = YO.oyuki({ x: 540, y: 1640, k: 5.6, smile: 0.6, joy: 0.3, smile: 0.55 + 0.25 * Math.sin(u * 3) ** 2, fx: 0.3 }, u); [a, b, o].forEach((q) => fh(q.head, 85)); return cam(lerp(1, 1.1, p), 540, 1400, 0, 0, () => r.back + a.svg + b.svg + o.svg + YO.puff(a.mouth.x + 30, a.mouth.y, 44, u, 1) + YO.puff(b.mouth.x - 60, b.mouth.y, 44, u + 1, 1) + r.front); });
// 14 L12 lamp room wide: she sews (a visible stitch cycle), ten kids sleep in a row, the youngest is awake with a frost flower on her cheek; he sits and glances up, talks
const LAMP = { x: 610, y: 1360, s: 1.15 }, LAMPN = { x: 470, y: 1250, s: 0.8 };   // LAMPN: the lamp's place in every cold-room shot (19-24)
shot("14", "L11", () => LN("L11").end + 0.2, (u, x) => {
  const st = Math.sin(u * 6.5), pull = Math.max(0, st), r = YO.room(u, { lamp: LAMP, bloom: 0.5 }), kd = YO.kids({ x: 700, y: 1160, k: 3, awake: 3 }, u);
  const o = YO.oyuki({ x: 290, y: 1640, k: 5.8, pose: "kneel", hold: "sew", wN: [26 + 4 * st, -54 + 5 * pull], wF: [15, -46 + 2 * sh(u, 3)], tilt: 14, lookY: 0.8, open: 0.6, hrN: 20, lit: "lampR" }, u), m = YO.minokichi({ x: 900, y: 1700, k: 5.8, flip: -1, age: 1, pose: "sit", talk: TALK(x, "M") * 0.9 + 0.1 * (u > 2.2 ? 1 : 0), look: 0.7, lookY: 0.3 - 0.8 * E((u - 0.9) / 0.3) * (u < 1.8 ? 1 : 0), lean: 2.5 * sh(u, 1.7), tilt: 4 * sh(u, 2.1), lit: "lampL" }, u);
  const ndl = `<path d="M${n(o.handN.x)},${n(o.handN.y)} l${n(-52)},${n(30)}" stroke="#e6eefa" stroke-width="4" stroke-linecap="round"/><path d="M${n(o.handN.x - 52)},${n(o.handN.y + 30)} Q${n(o.handN.x - 80)},${n(o.handN.y + 80)} ${n(o.handN.x - 120)},${n(o.handN.y + 78)}" stroke="#c9413f" stroke-width="2.5" fill="none"/>`;
  fh(o.head, 90); fh(m.head, 90); kf(kd);
  return cam(lerp(1, 1.12, clamp(u / x.dur)), 540, 1300, 0, 0, () => r.back + kd.svg + r.lamp + o.svg + ndl + m.svg + r.light);
});
// 15 L13 close: her needle stops; she does not look up
shot("15", "L13", () => LN("L13").at - 0.05, (u, x) => { face(520, 600, 310); return cam(lerp(1, 1.05, clamp(u / x.dur)), 520, 900, 0, 0, () => YO.needleClose(u, { ice: 0, lift: 0, sew: 1 - E(u / 0.5), talk: 0.25 + 0.75 * TALK(x, "Y") })); });
// 16 L14 on him remembering: the lamp flame shrinks blue and frost blooms on the lamp paper behind him (viewer sees)
shot("16", "L14", () => LN("L14").at - 0.05, (u, x) => {
  const p = E((u - 0.3) / Math.max(1.5, x.dur - 0.6)), R = (b, lit) => { const r = YO.room(u, { blue: b, frostLamp: p, cold: 0.5 * p, flame: lerp(1, 0.35, p), lamp: { x: 300, y: 1500, s: 1.7 }, bloom: 0.22, pool: 1250 }), m = YO.minokichi({ x: 730, y: 1800, k: 9, flip: -1, age: 1, pose: "sit", talk: TALK(x, "M") * 0.8, smile: 0.5, look: 0.5, wN: [30 + 5 * sh(u, 2.4), -40], handN: "open", lit }, u); return { r, m }; };
  const a = R(0, "lampL"), b = R(1, "blueL"); fh(a.m.head, 160); const kd16 = YO.kids({ x: 640, y: 1150, k: 3, cloud: 0.4 * p, awake: 3 }, u);
  // the room turns from warm to cold as a cross-dissolve (the lib's colour switch is a hard threshold)
  return cam(lerp(1, 1.1, clamp(u / x.dur)), 540, 1100, 0, 0, () => a.r.back + a.r.lamp + kd16.svg + a.m.svg + a.r.light + `<g opacity="${n(p)}">${b.r.back + b.r.lamp + kd16.svg + b.m.svg + b.r.light}</g>`);
});
// 17 after L14: SEND MOMENT: needle and thread ice over, her eyes lift; sound fully out; dead still, tiny push at the end
shot("17", "L14", () => LN("L14").end + 0.1, (u, x) => { face(520, 600, 310); return cam(1 + 0.03 * E((u - 1.2) / 1.2), 520, 700, 0, 0, () => YO.needleClose(u, { ice: 0.04 + 0.96 * E(u / 1.6), lampI: 1, lift: E((u - 1.2) / 0.9) })); });
// 18 L15 she rises: skin and kimono whiten, hair falls loose and lifts (kneel -> stand, one short cross-dissolve inside the frost bloom); low angle push up
shot("18", "L15", () => LN("L15").at - 0.1, (u, x) => { face(540, 830, 300); return cam(lerp(1.0, 1.05, clamp(u / x.dur)), 540, 830, 0, 0, () => YO.turnClose(u, { tr: 0.1 + 0.9 * E(u / 1.45), lampStart: 1, frostStart: 0.15, talk: 0.35 + 0.9 * TALK(x, "Y") })); });
// 19 L16 she rises (kneel to stand, dissolve) and he recoils in response; frost races flat over the mat from her hem
shot("19", "L16", () => LN("L16").at - 0.05, (u, x) => { face(220, 800, 120); face(800, 1280, 100); return cam(lerp(1, 1.22, clamp(u / x.dur)), 600, 1350, 0, 0, () => YO.frostRace(u, { reach: 0.3 + 0.65 * E(u / 1.4), chest: 0.7 * E((u - 0.9) / 1.2), rise: E((u - 0.05) / 0.5), recoil: E((u - 0.35) / 0.45) })); });
// helpers for the grips and the planted-limb travel (R3)
const stepD = (ph, A) => { const h = Math.floor((ph + Math.PI / 2) / Math.PI); return A * (h % 2 === 0 ? 1 : -1) * Math.sin(ph) + 2 * A * h; };   // body travel (cm) while a hand/foot is planted: A = half stride
// fingers closed round a bar (hem or handle) at screen point p; ang = bar direction (rad); s = px per cm; the bar passes under the fingers, the thumb crosses them
const wrapG = (p, ang, s, skin = "#e6bf9d", w = 8) => `<g transform="translate(${n(p.x)},${n(p.y)}) rotate(${n(ang * 180 / Math.PI)})">` + [0, 1, 2, 3].map((i) => `<rect x="${n((i - 1.5) * 1.9 * s - 0.95 * s)}" y="${n(-w * 0.45 * s)}" width="${n(1.9 * s)}" height="${n(w * 0.8 * s)}" rx="${n(0.9 * s)}" fill="${skin}" stroke="#2c1c18" stroke-width="${n(0.28 * s)}"/>`).join("") + `<path d="M${n(-2.6 * s)},${n(-w * 0.45 * s)} q${n(2.6 * s)},${n(-1.6 * s)} ${n(5.2 * s)},0" stroke="#2c1c18" stroke-width="${n(0.3 * s)}" fill="none"/><ellipse cx="${n(3.2 * s)}" cy="${n(-w * 0.42 * s)}" rx="${n(1.5 * s)}" ry="${n(1 * s)}" fill="${skin}" stroke="#2c1c18" stroke-width="${n(0.28 * s)}"/></g>`;
// 20 L17 he crawls into the children's depth (alternating planted hands and knees, travel locked to the planted limbs), grips the quilt HEM with both hands, lifts it and settles it over them, then turns his back to her
shot("20", "L17", () => LN("L17").at - 0.05, (u, x) => {
  const KX = 640, KY = 1340, KK = 4.3, G0 = -40, G1 = -14, ph1 = 1.5 * Math.PI;
  const r = YO.room(u, { blue: 1, frostLamp: 1, cold: 0.75, lamp: LAMPN, pool: 1250, work: 1 });
  const lf = 9 * E((u - 2.5) / 0.8) * (1 - E((u - 3.3) / 0.5)), qy = 15 - 5.5 * E((u - 3.3) / 0.5);
  const kd = YO.kids({ x: KX, y: KY, k: KK, cloud: 0.8, awake: 3, qy, lift: lf, lg: [G0, G1] }, u);
  const yk = YO.yuki({ x: 170, y: 1500, k: 5.6, hairLift: 0.7, look: 0.6, brow: 0.6, wN: [34, -112], handN: "open", hrN: 0, seed: 3, lit: "blueR" }, u);
  const fz = `<g transform="translate(0,${n(1600 * 0.6)}) scale(1,0.4)">${YO.frostField({ x: 190, y: 1590 }, { x: 760, y: 1640 }, 0.95, u, 3, { lanes: 6, w: 3, film: 0.1, barb: 0.12, wig: 0.04 })}</g>`;
  const kn = YO.minokichi({ x: 800, y: 1560, k: 5.4, flip: -1, age: 1, pose: "kneel", wN: [-30, -52], wF: [36, -60], handN: "open", handF: "open", fear: 1, open: 1.2, frost: 0.3, lit: "blueL" }, u);
  // crawl: x follows the planted hands/knees (cycle length fixed by stepD), y and scale carry him into depth
  const pc = clamp((u - 0.2) / 1.8), pe = E(pc), ph = CR0 + (ph1 - CR0) * pe, SXQ = 0.8, kc = lerp(5.6, 5.2, pe), mx = 806 - (stepD(ph, 14) - stepD(CR0, 14)) * kc * SXQ, my = lerp(1590, 1520, pe);
  const tw = clamp((u - 3.85) / 0.5), fl0 = -Math.cos(Math.PI * E(tw)), flip = Math.sign(fl0 || -1) * Math.max(0.14, Math.abs(fl0));
  // the hands: floor -> hem (2.0-2.5), follow the lifting hem, let go (3.8-4.1)
  const hem = (g) => kd.hemAt(g), toP = (p) => [-(p.x - mx) / (kc * SXQ), (p.y - my) / kc];
  const cp = YO.crawlPose(ph, { low: 0.4 });
  const gN = toP(hem(G0)), gF = toP(hem(G1)), up = E((u - 2.0) / 0.5), rel = E((u - 3.8) / 0.3);
  const fN = [cp.wN[0] + 6, -3], fF = [cp.wF[0] + 6, -3];
  const wN = u < 2.0 ? undefined : [lerp(lerp(cp.wN[0], gN[0], up), fN[0], rel), lerp(lerp(cp.wN[1], gN[1] + 1.5, up), fN[1], rel)], wF = u < 2.0 ? undefined : [lerp(lerp(cp.wF[0], gF[0], up), fF[0], rel), lerp(lerp(cp.wF[1], gF[1] + 1.5, up), fF[1], rel)];
  const grip = u >= 2.3 && u < 3.95;
  const cr = YO.minokichi({ x: mx, y: my, k: kc, flip, sx: SXQ, age: 1, pose: "crawl", crawl: ph, low: 0.4, wN, wF, handN: grip ? "fist" : "open", handF: grip ? "fist" : "open", fear: 1, open: 1.2, frost: 0.3, lit: "blueL", look: 0.4 + 0.3 * E(tw), lookY: 0.2 }, u);
  const m = u < 0.2 ? kn : cr; fh(m.head, 100); kf(kd);
  const cov = Math.max(0, 1 - Math.abs(u - 0.2) * 7), gr = grip ? wrapG(cr.handN, -0.05, kc, "#e3b894", 8) + wrapG(cr.handF, -0.05, kc, "#d9ac88", 8) : "";
  const body = (u < 0.2 ? kn.svg : cr.svg) + gr + `<g opacity="${n(cov)}">${YO.glow(m.handN.x, m.handN.y, 200, "white", 0.8)}${YO.puff(cr.mouth.x + 40, cr.mouth.y + 100, 90, u * 3, 1, 6)}</g>`;
  return cam(1.08, 640, 1400, sh(u, 1.1) * 12 - 20 * pc, sh(u, 1.9) * 9, () => r.back + r.lamp + kd.svg + fz + yk.svg + body + r.light + YO.puff(m.mouth.x - 40, m.mouth.y, 55, u, 0.9, 4));
});
// 21 L18 ECU: ONE frost front is attached to his collar and grows up the jaw toward his lips (it reaches just below them at the end); the clothing ice and the head frost stay fixed (no reset across the cut); his breath puffs are separate
const FROST_M = { age: 1, fear: 1, open: 1.1, frost: 0.3, lit: "blueL" };
shot("21", "L18", () => LN("L18").at - 0.05, (u, x) => {
  const g = E(clamp(u / (x.dur - 0.25))) * 0.97 + 0.03, st = { ...FROST_M, k: 20, pose: "stand", open: 1.2, talk: TALK(x, "M"), look: 0.1, lookY: 0.3, lean: 0, ff: g }, p0 = YO.minokichi({ x: 0, y: 0, ...st }, u), m = YO.minokichi({ x: 540 - p0.head.x + sh(u, 38) * 3, y: 1000 - p0.head.y, ...st }, u);
  face(m.head.x, m.head.y, 330);
  return bg("#2c3c74", "#1c2a5c") + YO.glow(540, 1000, 900, "cool", 0.5) + m.svg + YO.puff(m.mouth.x + 40, m.mouth.y + 30, 90, u, 0.5 + 0.5 * Math.sin(u * 3.6) ** 2, 5);
});
// 22 L19 she stands where she stood in 20 (same place, same scale as the children and futon) and looks down at the sleeping children; he kneels braced in front of them with the SAME frost front, stopped just below his lips on "For them"
const S22_CAM = (k, cx, cy, dx, dy, fn) => cam(k, cx, cy, dx, dy, fn);
const KIDS22 = (u, o = {}) => YO.kids({ x: 640, y: 1340, k: 4.3, cloud: 0.8, awake: 3, qy: 9.5, ...o }, u);
const YUKI22 = (u, o = {}) => YO.yuki({ x: 170, y: 1500, k: 5.6, hairLift: 0.5 - 0.25 * E(u / 1.2), look: lerp(0.2, 0.7, E(sh(u, 1.3) * 0.5 + 0.5)), lookY: 0.95, tilt: 7 * E(u / 1.0), open: lerp(1.1, 0.75, E(u / 1.4)), brow: 0.4 * (1 - E(u / 1.2)), smile: 0.15 * E(u / 1.4), wN: [30, -34], wF: [46, -30], handN: "relaxed", handF: "flat", hrN: -20, hrF: -10, lit: "blueR", ...o }, u);
const MINO22 = (u, o = {}) => YO.minokichi({ x: 760, y: 1560, k: 5.6, flip: -1, age: 1, pose: "kneel", wN: [20, -26], wF: [30, -30], handN: "relaxed", handF: "flat", fear: 0.8, open: 1.1, frost: 0.3, ff: 1, look: -0.2, lookY: 0.15, fx: 0.25, lean: 1.2 * sh(u, 1.8), lit: "blueL", ...o }, u);
shot("22", "L19", () => LN("L19").at - 0.05, (u, x) => {
  const r = YO.room(u, { blue: 1, frostLamp: 1, cold: 0.75, lamp: LAMPN, pool: 1250, work: 1 }), kd = KIDS22(u), y = YUKI22(u), m = MINO22(u);
  fh(y.head, 130); fh(m.head, 130); kf(kd);
  const bre = YO.puff(m.mouth.x - 30, m.mouth.y - 4, 50, u, 0.6 + 0.4 * Math.sin(u * 3.2) ** 2, 4);
  return S22_CAM(1.4, 470, 900, 70, 60, () => r.back + r.lamp + kd.svg + y.svg + m.svg + bre + r.light);
});
// 23 after L19: she melts where she stood into a rising stream that passes over the youngest and leaves through the smoke hole; his frost front melts away; the others' breath shows first, hers stops as it brushes her cheek; the lamp warms and dawn grows in the shoji; the camera eases out and tilts up (same framing as 22 at its first frame)
shot("23", "L19", () => LN("L19").end + 0.1, (u, x) => {
  const p = E(u / 1.6), w = E((u - 1.7) / 0.7), r = YO.room(u, { blue: 1 - w, frostLamp: 1 - w, cold: 0.8 * (1 - w), dawn: 0.6 * w, mist: p, lamp: LAMPN, flame: lerp(0.4, 1.2, w), pool: 1250, work: 1 });
  const brush = E((u - 0.9) / 0.5), kd = KIDS22(u + 1, { cloud: 0.7, cloudLast: 0.7 * (1 - brush), awakeLookY: lerp(0.3, -0.9, E((u - 1.1) / 0.4)) }), yl = kd.mouths[kd.mouths.length - 1];
  const y = YUKI22(u + 1, { melt: 0.1 + 0.8 * p, hairLift: 0.9 }), m = MINO22(u + 1, { ff: 1 - E((u - 0.6) / 1.0), frost: 0.3 * (1 - p) }), hole = { x: 560, y: 110 };
  const path = (v) => v < 0.5 ? { x: lerp(190, yl.x, E(v / 0.5)), y: lerp(1000, yl.y - 20, E(v / 0.5)) } : { x: lerp(yl.x, hole.x, E((v - 0.5) / 0.5)), y: lerp(yl.y - 20, hole.y + 40, E((v - 0.5) / 0.5)) };
  let st = ""; for (let i = 0; i < 9; i++) { const v = clamp(p * 1.15 - i * 0.07), q = path(v); if (v > 0.02) st += YO.mist(q.x + 14 * Math.sin(u * 2 + i), q.y, 90 - 30 * Math.min(1, v * 1.2), u + i, 0.9 * Math.min(1, v * 6) * (1 - (u > 1.8 ? E((u - 1.8) / 0.6) * (i < 3 ? 1 : 0.5) : 0)), 3 + i); }
  const ghost = 1 - E((u - 1.0) / 0.7), e = E((u - 0.5) / 2.2);
  fh(m.head, 90); kf(kd);
  return cam(lerp(1.4, 1.1, e), 470, 900, lerp(70, -172, e), lerp(60, 219, e), () => r.back + r.lamp + `<g opacity="${n(ghost)}">${y.svg}</g>` + kd.svg + m.svg + st + r.light);
});
// 24 L20 dawn: Minokichi holds the children (one arm round the nearest child's shoulder, the other on the quilt, a small settling); light through the shoji
shot("24", "L20", () => LN("L20").at - 0.1, (u, x) => {
  const r = YO.room(u, { cold: 0, dawn: 1, lamp: LAMPN, flame: 0.5, pool: 2400, work: 1, boxX: 760, boxY: 1880, workFrost: 0.3 }), kd = YO.kids({ x: 600, y: 1360, k: 4.4, awake: 3 }, u), set = Math.sin(u * 1.5);
  const m = YO.minokichi({ x: 300, y: 1700, k: 6.2, age: 1, pose: "sit", wN: [62 + 1.5 * set, -6 + 2 * set], wF: [48, -22 + set], handN: "relaxed", handF: "flat", look: 0.9, lookY: 0.7, smile: 0.2, lean: 2 + 1.2 * set, lit: "lampL" }, u);
  fh(m.head, 95); kf(kd);
  return cam(lerp(1, 1.1, clamp(u / x.dur)), 540, 1300, 0, 0, () => r.back + r.lamp + kd.svg + m.svg + `<rect width="${W}" height="${H}" fill="#fff4dc" opacity="0.06"/>` + r.light);
});
// 25 L21 YOUR window at night: the grown daughter in white outside the glass, no footprints, no breath cloud; frost blooms over the pane from her side; slow push to her face
shot("25", "L21", () => LN("L21").at - 0.1, (u, x) => {
  // opens on the empty window (untouched snow under it, no prints), she arrives at the glass, the palm rises from the sill, and only on contact does the frost bloom from the palm
  const press = E((u - 1.3) / 1.5), fr = 0.9 * E((u - 2.7) / (x.dur - 2.9)), k = lerp(1.0, 1.1, E(u / x.dur));
  return cam(k, 540, 700, 0, 0, () => { face(540, 655, 290); return YO.yourWindow(u, { frost: fr, press, appear: E((u - 0.5) / 1.0), tilt: -8 * E((u - 3) / 1.5) }); });
});

// ---------------------------------------------------------------- timeline
for (const s of SHOTS) { const ln = LINE[s.line]; let a = s.off(); if (a < ln.at - 0.12) a = ln.at - 0.12; s.at = Math.max(0, a); }
SHOTS.forEach((s, i) => { s.end = i + 1 < SHOTS.length ? SHOTS[i + 1].at : DUR; });
for (const s of SHOTS) if (s.end - s.at < 0.2) throw new Error("shot too short " + s.id + " " + s.at.toFixed(2) + "-" + s.end.toFixed(2));
for (let i = 1; i < SHOTS.length; i++) if (SHOTS[i].at < SHOTS[i - 1].at) throw new Error("shots out of order " + SHOTS[i].id);

// per-framing safe caption patches (checked against the rendered eyes and mouths): 11 above the umbrella, 22 below her mouth
SHOTS.find((q) => q.id === "11").capY = 215; SHOTS.find((q) => q.id === "22").capY = 640;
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
  L.resetIds(); YO.resetIds();
  const s = shotAt(time), t = Math.min(time, DUR - 1e-6), u = t - s.at, ln = lineAtTime(t) || LINE[s.line];
  const vig = ["2", "5", "6", "6b", "21", "15", "17", "10a"].includes(s.id) ? 0.5 : 0.7;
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
