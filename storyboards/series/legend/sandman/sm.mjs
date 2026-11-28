// Legend: The Sandman, code-drawn ROUGH DRAFT 1 (shot list: SHOTS.md, lines: lines.json, music: Sol's answer.md).
//   node storyboards/series/legend/sandman/sm-render.mjs <out-subs.mp4> <out-nosubs.mp4> [--from s --to s]
// Voice-led like kelpie/kp.mjs: each line starts when the previous line's last sound has ended (+ a gap); no voice is cut.
// SM_DEV=1: stand-in timing for takes that are not written yet. No banner, no lettering except the subtitles.
import { readFileSync, existsSync } from "node:fs";
import * as L from "../../../../tools/svg2d/lib/legend.mjs";
import * as SM from "../../../../tools/svg2d/lib/legend-sandman.mjs";
import { align, phrases, captionSvg } from "../../../../tools/svg2d/lib/captions.mjs";
const { lerp, clamp, tr, ease, blinkAmt, n } = L;

export const W = 1080, H = 1920, FPS = 30;
const VO = "out/legend-sandman/vo", SPEC = JSON.parse(readFileSync("storyboards/series/legend/sandman/lines.json", "utf8"));
const KEY = /sand|eyes|sandmann|sack|thumb|until|tonight/i;
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;

function readWav(p) {
  const b = readFileSync(p); let o = 12, sr = 44100, data = null;
  while (o < b.length - 8) { const id = b.toString("ascii", o, o + 4), sz = b.readUInt32LE(o + 4); if (id === "fmt ") sr = b.readUInt32LE(o + 12); if (id === "data") { data = b.subarray(o + 8, o + 8 + sz); break; } o += 8 + sz + (sz & 1); }
  return { sr, s: new Int16Array(data.buffer.slice(data.byteOffset, data.byteOffset + (data.length & ~1)), 0, data.length >> 1) };
}
export const DEV = process.env.SM_DEV === "1";
// long lines are split into phrases of at most ~36 characters so the subtitle stays at 74 px (two rows of <= 19)
const capText = (ln) => { if (SPEC.captions?.[ln.id]) return SPEC.captions[ln.id]; const ws = ln.text.split(/\s+/), tot = ln.text.length, k = Math.ceil(tot / 36); if (k < 2) return ln.text; const out = [[]]; let acc = 0; for (const w of ws) { if (out.length < k && acc + w.length / 2 > tot * out.length / k) { out.push([]); } out[out.length - 1].push(w); acc += w.length + 1; } return out.map((a) => a.join(" ")).join("|"); };
export const LINE = Object.fromEntries(SPEC.lines.map(([id, who, text]) => [id, { id, who, text }]));
for (const ln of Object.values(LINE)) {
  ln.cuts = [];
  if (!existsSync(`${VO}/${ln.id}.words.json`) || (DEV && process.env.SM_FAKE === "1")) {
    if (!DEV) throw new Error("missing voice " + ln.id);
    const ws = ln.text.split(/\s+/), tt = ws.map((w, i) => [w, i * 0.4, i * 0.4 + 0.35]);
    ln.dur = ws.length * 0.4; ln.env = new Array(Math.ceil(ln.dur * FPS)).fill(0.4); ln.words = tt; ln.phrases = phrases(ln.words, ln.text, capText(ln)); ln.len = ln.dur; continue;
  }
  let { sr, s } = readWav(`${VO}/${ln.id}.wav`);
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
  ln.len = Math.max(last, ln.words[ln.words.length - 1][2]);
}
const nw = (w) => w.toLowerCase().replace(/[^a-z0-9']/g, "");
const wordAt = (ln, w, k = 0) => { let xs = ln.words.filter((q) => nw(q[0]) === w); if (xs.length <= k) xs = ln.words.filter((q) => nw(q[0]).startsWith(w)); const x = xs[k]; if (!x) throw new Error("no word " + w + " in " + ln.id); return x[1]; };
const wordEnd = (ln, w, k = 0) => { let xs = ln.words.filter((q) => nw(q[0]) === w); if (xs.length <= k) xs = ln.words.filter((q) => nw(q[0]).startsWith(w)); return xs[k][2]; };

export const ORDER = Object.keys(LINE).sort();
// breath after the previous line's last sound: 0.15-0.35 in a scene, 0.4-0.6 on a scene change; L19 "Until" gets 0.5 s of silence
const GAP = { L02: 0.3, L03: 0.25, L04: 0.3, L05: 0.25, L06: 0.45, L07: 0.25, L08: 0.5, L09: 0.25, L10: 0.25, L11: 0.45, L12: 0.5, L13: 0.25, L14: 0.3, L15: 0.25, L16: 0.25, L17: 0.3, L18: 0.3, L19: 0.5, L20: 0.3, L21: 0.3, L22: 0.25, L23: 0.25, L24: 0.5, L25: 0.5, L26: 0.5 };
{ let prev = null; for (const id of ORDER) { const ln = LINE[id]; ln.at = prev ? prev.end + GAP[id] : 0; ln.end = ln.at + ln.len; prev = ln; } }
for (let i = 1; i < ORDER.length; i++) if (LINE[ORDER[i]].at < LINE[ORDER[i - 1]].end) throw new Error("voices overlap at " + ORDER[i]);
export const DUR = +(LINE.L26.at + LINE.L26.len + 0.4).toFixed(2);   // hard end: the last word + 0.4 s
export const TL_LINES = ORDER.map((id) => LINE[id]);
const prevEnd = (id) => { const i = ORDER.indexOf(id); return i ? LINE[ORDER[i - 1]].end : 0; };

// ---------------------------------------------------------------- faces (for the caption placement and framecheck)
let FACES = [];
const face = (x, y, r) => { FACES.push({ x, y, r }); };
const R = SM.ROOM;
const talkAt = (ln, lu) => clamp(ln.env[Math.round(lu * FPS)] ?? 0);
const bl = (t, seed = 0) => blinkAmt(t, [0.6 + seed, 2.1 + seed * 1.7, 3.9 + seed, 5.5 + seed * 0.6, 7.7 + seed, 9.2 + seed * 1.3]);
const K_ = (c, st, t) => { const kd = L.kid(c, st, t); if (kd.p) face(kd.p.x + (st.fx ?? -0.8) * 0.02 * kd.p.s, kd.p.y - (1.1 - (st.hop || 0) / 100 * 0.3) * kd.p.s, 0.17 * kd.p.s); return kd; };
const G_ = (c, st, t, sl) => { const g = L.keeper(c, st, t, sl); if (g.p) face(g.p.x + (st.fx ?? -0.7) * 0.02 * g.p.s, g.p.y - 1.3 * g.p.s, 0.2 * g.p.s); return g; };
const S_ = (c, st, t) => { const s = SM.sandman(c, st, t); if (s.head && !(st.silhouette >= 0.9)) face(s.head.x, s.head.y, 0.14 * s.p.s); return s; };
const frame = (inner, vig = 0.8) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${SM.defs()}${inner}${vig ? SM.vignette(vig) : ""}`;
const zoom = (k, cx, cy, inner) => `<g transform="translate(${cx},${cy}) scale(${n(k * 1000) / 1000}) translate(${-cx},${-cy})">${inner}</g>`;
const dark = (a) => `<rect width="${W}" height="${H}" fill="#02030a" opacity="${n(clamp(a))}"/>`;
const EYES = () => face(540, 1090, 300);
// face centre that puts the face-local point (lx, ly) at screen (tx, ty) for scale s, rotation rot (deg), sx = -1 mirrored
const fc = (lx, ly, tx, ty, s, rot, sx = 1) => { const a = rot * Math.PI / 180; return { x: tx - s * (lx * sx * Math.cos(a) - ly * Math.sin(a)), y: ty - s * (lx * sx * Math.sin(a) + ly * Math.cos(a)) }; };

// ---------------------------------------------------------------- the shots
const SHOTS = [];
const shot = (id, line, off, fn) => SHOTS.push({ id, line, off, fn });
const LN = (id) => LINE[id], WD = (id, w, k = 0) => LINE[id].at + wordAt(LINE[id], w, k), WE = (id, w, k = 0) => LINE[id].at + wordEnd(LINE[id], w, k);
const TALK = (x, who) => (x.ln.who === who ? talkAt(x.ln, x.lu) : 0);
// the cottage bed camera, pushing slowly
const bedCam = (x0, y, z0, z1, u, d) => ({ x: x0, y, z: lerp(z0, z1, clamp(u / d)) });
const kidInBed = (c, t, o = {}) => K_(c, { ...R.kid, fx: 0.7, hop: -12, blink: bl(t), ...o }, t);

// 1 L01 FRAME 0: pillowClose, flow 1 (keyhole + ribbon + heaps), slow push-in
shot("1", "L01", () => 0, (u, x) => { const k = clamp(u / 7); EYES(); return SM.pillowClose(u, { flow: 1, lash: 0.2 * k, push: k * 0.9 }); });
// 2 L02 close the closed eyelids, grains landing, one lid twitches ("takes")
shot("2", "L02", () => LN("L02").at, (u, x) => { const q = fc(24, -2, 600, 1030, 36, -14), e = SM.eyesClose(u, { x: q.x, y: q.y, s: 36, rot: -14, sand: 0.2 + 0.7 * clamp(u / 1.6), squeeze: 0.05, twitch: tr([[0, 0], [1.5, 0], [1.7, 1], [2.0, 0], [9, 0]], u) }); face(540, 1060, 300); return zoom(lerp(1, 1.1, clamp(u / 4)), 560, 1030, e.svg + e.light); });
// 3 L03 "der Sandmann": silhouette at the top of the stairs
shot("3", "L03", () => LN("L03").at, (u, x) => { const st = SM.stairs(u, { shadow: 1 }), sm = SM.sandman(null, { p: st.top, dir: -1, silhouette: 1, rim: 1, rimSide: 1, eye: 1, spill: 0.6 }, u); if (sm.head) face(sm.head.x, sm.head.y, 70); return zoom(lerp(1, 1.12, clamp(u / 3)), 540, 1400, st.back + st.light + sm.svg + sm.light); });
// 4 "...on the stairs": his big boot on a wooden step
shot("4", "L03", () => WD("L03", "hear") - 0.05, (u, x) => { const b = SM.boot(u, { press: ease(clamp(u / 1.2)), spill: clamp(u / 0.8) }); return zoom(lerp(1, 1.04, clamp(u / 3)), 540, 1100, b.svg + b.light); });
// 5 L04 lore a: the handful of sand, the marbles fly into the sack
shot("5", "L04", () => LN("L04").at, (u, x) => zoom(lerp(1, 1.13, clamp(u / x.dur)), 520, 1250, SM.tale(u, { scene: "a", u: clamp(u / (x.dur - 0.3)) })));
// 6 L05 lore b: moonlight ladder, the nest on the moon
shot("6", "L05", () => LN("L05").at, (u, x) => zoom(lerp(1, 1.13, clamp(u / x.dur)), 640, 1050, SM.tale(u, { scene: "b", u: clamp(u / (x.dur - 0.2)) })));
// 7 L06 lore c: the nanny with the candle
shot("7", "L06", () => LN("L06").at, (u, x) => zoom(lerp(1, 1.14, clamp(u / x.dur)), 700, 1150, SM.tale(u, { scene: "c", u: clamp(u / 2) })));
// 8 L07 close: child squeezes the eyes shut, sand pours over the face, then stops
shot("8", "L07", () => LN("L07").at, (u, x) => { const pour = tr([[0, 0.2], [1.0, 1], [x.dur - 1.2, 1], [x.dur - 0.2, 0]], u); const e = SM.eyesClose(u, { x: 470, y: 1040, s: 10, rot: -9, back: SM.pillowBack({ x: 470, y: 1120, rot: -9 }), after: SM.duvetEdge(1640), squeeze: 1, pour, sand: 0.6 * pour, tear: 0.2 }); face(470, 1040, 380); return zoom(lerp(1, 1.06, clamp(u / x.dur)), 470, 1040, e.svg + e.light); });
// 9 L08 Oma's cottage in the snow, then inside: the kid in bed, wide awake, grinning
shot("9a", "L08", () => LN("L08").at, (u, x) => { const o = SM.cottageOutside(u, { glow: 1 }); return zoom(lerp(1, 1.08, clamp(u / 3)), 540, 1000, typeof o === "string" ? o : o.svg + (o.light || "")); });
shot("9b", "L08", () => WD("L08", "wanted") - 0.1, (u, x) => { const c = bedCam(-1.0, 1.1, 2.7, 2.3, u, 3), r = SM.cottage(c, u, { lamp: 1, tuck: 1 }), kd = kidInBed(c, u, { grin: 1 }); return r.back + r.mid + kd.svg + r.front + r.light; });
// 10 L09 kid sits up, curious
shot("10", "L09", () => LN("L09").at - 0.05, (u, x) => { const c = bedCam(-1.35, 1.0, 3.0, 2.7, u, 3), r = SM.cottage(c, u, { lamp: 1 }), kd = K_(c, { ...R.kid, fx: 0.7, blink: bl(u), talk: TALK(x, "K"), worry: 0.2 }, u); return r.back + r.mid + kd.svg + r.front + r.light; });
// 11 L10 Oma at the bed, stern, candle jar
shot("11", "L10", () => LN("L10").at - 0.05, (u, x) => { const c = bedCam(-1.15, 1.2, 2.5, 2.7, u, 4), r = SM.cottage(c, u, { lamp: 1, tuck: 0.5 }), kd = kidInBed(c, u, { hop: -5 }), om = G_(c, { ...R.oma, X: -0.85, Z: 4.0, fx: -0.7, stern: 1, talk: TALK(x, "G"), blink: bl(u, 0.3) }, u); return r.back + r.mid + kd.svg + r.front + om.svg + r.light; });
// 12 L11 lamp out, the kid alone in the dark, eyes open, peeking at the door
shot("12", "L11", () => LN("L11").at - 0.05, (u, x) => { const c = bedCam(-1.2, 1.4, 2.3, 2.0, u, 3), lamp = 1 - ease(clamp(u / 0.5)), r = SM.cottage(c, u, { lamp, dark: 0.6 * (1 - lamp), tuck: 0.5 }), kd = kidInBed(c, u, { blink: 0, hop: -5 }); return r.back + r.mid + kd.svg + r.front + r.light; });
// 13 L12 the clock strikes nine (pulse per strike), then the door with the light line and the shadow of feet
const STRIKE_T0 = () => WD("L12", "nine") - 0.1;
const strikeAmt = (t) => { const k = (t - STRIKE_T0()) / 0.6; if (k < 0 || k >= 9) return 0; const f = k % 1; return Math.exp(-f * 5) * (k < 3 ? 1 : 0.7); };
shot("13a", "L12", () => LN("L12").at, (u, x) => { const st = strikeAmt(x.t), c = { x: 0.3, y: 1.6, z: 2.2 }, r = SM.cottage(c, u, { lamp: 0, dark: 0.7, strike: st, tuck: 1 }); return zoom(lerp(1, 1.07, clamp(u / 2)), 540, 700, r.back + r.mid + r.front + r.light); });
shot("13b", "L12", () => WD("L12", "steps") - 0.05, (u, x) => { const st = strikeAmt(x.t), c = { x: 0.9, y: 0.9, z: 2.0 }, r = SM.cottage(c, u, { lamp: 0, dark: 0.75, gap: 1, feet: tr([[0, -1], [x.dur, 1]], u), strike: st * 0.3 }); return r.back + r.mid + r.front + r.light; });
// 14 L13 low close: the sand hisses in under the door, curling across the boards toward the bed
shot("14", "L13", () => LN("L13").at - 0.05, (u, x) => { const c = { x: 0.7, y: 0.55, z: lerp(2.5, 2.0, clamp(u / x.dur)), h0: 900 }, r = SM.cottage(c, u, { lamp: 0, dark: 0.8, gap: 1 }), sf = SM.sandFlow(c, u, { from: { X: R.door.X, Z: R.back }, to: { X: -0.3, Z: 3.6 }, reach: ease(clamp(u / 2.2)) }); return r.back + r.mid + r.front + r.light + sf.light; });
// 15 L14 close: one eye opens a crack
shot("15", "L14", () => LN("L14").at - 0.05, (u, x) => { const e = SM.eyesClose(u, { x: 560, y: 1000, s: 7, rot: 82, sx: -1, back: SM.pillowBack({ x: 540, y: 1060 }), after: SM.duvetEdge(1700, { sx: 3 }), crack: ease(clamp((u - 0.2) / 1.0)), look: 1, sand: 0.2, dark: 0.85 }); face(560, 1000, 340); return zoom(lerp(1, 1.08, clamp(u / x.dur)), 560, 1000, e.svg + e.light); });
// 16 L15 POV through the lashes: the doorway, the tall grey shape, the sack bulges
shot("16", "L15", () => LN("L15").at - 0.05, (u, x) => {
  const c = { x: 0.9, y: 1.1, z: lerp(2.0, 1.7, clamp(u / x.dur)) }, r = SM.cottage(c, u, { lamp: 0, dark: 0.75, door: 0.9, hall: 0.7 });
  const bw = clamp((u - (WD("L15", "sack") - x.s.at)) / 0.4), bulge = u < WD("L15", "sack") - x.s.at ? 0 : Math.abs(Math.sin(bw * 2.2 + u * 5)) * clamp(bw * 3);
  const sm = SM.sandman(c, { ...R.hall, dir: -1, silhouette: 0.94, rim: 0.9, rimSide: 1, eye: 1, bulge }, u);
  const lashes = `<path d="M-20,-20 L1100,-20 L1100,230 Q700,330 540,300 Q300,270 -20,200 Z" fill="#02030a" opacity="0.92"/><path d="M-20,1940 L1100,1940 L1100,1720 Q700,1650 540,1680 Q300,1700 -20,1740 Z" fill="#02030a" opacity="0.92"/>`;
  return r.back + r.mid + r.front + r.light + r.inDoor(sm.svg + sm.light, 0.8) + lashes; });
// 17 L16 close: frozen stiff, eyes squeezed shut
shot("17", "L16", () => LN("L16").at - 0.05, (u, x) => { const e = SM.eyesClose(u, { x: 540, y: 1000, s: 8, rot: 3, back: SM.pillowBack({ x: 540, y: 1060, rot: 3 }), after: SM.duvetEdge(1520, { sx: 7 }), squeeze: 1, tear: 0.3, sand: 0.1, dark: 1, dark2: 0.45, twitch: 0.3 * Math.sin(u * 30) ** 2 }); face(540, 1000, 380); return zoom(lerp(1.05, 1.0, clamp(u / x.dur)), 540, 1000, e.svg + e.light); });
// 18 L17 black-ish frame with the closed eyes; then the empty doorway, the door closing
shot("18a", "L17", () => LN("L17").at - 0.05, (u, x) => { const e = SM.eyesClose(u, { squeeze: 1, dark: 1 }); EYES(); return zoom(1.0 + 0.04 * clamp(u / 2), 540, 1090, e.svg + e.light) + dark(0.55); });
shot("18b", "L17", () => WD("L17", "steps") - 0.05, (u, x) => { const c = { x: 0.9, y: 1.1, z: 1.9 }, r = SM.cottage(c, u, { lamp: 0, dark: 0.8, door: 0.9 * (1 - ease(clamp((u - 0.5) / 1.4))), hall: 0.5 * (1 - clamp(u / 1.8)), gap: ease(clamp((u - 1.4) / 0.5)) * 0.6 }); return r.back + r.mid + r.front + r.light; });
// 19 L18 the face relaxes, a breath out, moon on the duvet
shot("19", "L18", () => LN("L18").at - 0.05, (u, x) => { const c = bedCam(-1.4, 1.35, 2.4, 2.1, u, 3), r = SM.cottage(c, u, { lamp: 0, dark: 0.45, tuck: 0.5 }), kd = kidInBed(c, u, { blink: 1, hop: -5 }); return r.back + r.mid + kd.svg + r.front + r.light; });
// 20 L19 "Until": the sack thumps down beside the bed
shot("20", "L19", () => LN("L19").at, (u, x) => { const tl = WD("L19", "thumped") - x.s.at; face(300, 300, 170); const d = SM.sackDrop(u, { view: "beside", u: clamp(u / Math.max(0.5, tl + 0.1)), puff: clamp((u - tl) / 0.6) * (1 - clamp((u - tl - 0.6) / 1.5)) * 0.8, bulge: clamp((u - tl - 0.3) / 1) }); return d.svg + d.light; });
// 21 L20 extreme close: sand on the lids, the long cold thumb comes in and presses a lid
shot("21", "L20", () => WD("L20", "sand") - 0.1, (u, x) => { const e = SM.eyesClose(u, { squeeze: 0.9, sand: 0.8, tear: 0.2 }), tc = WD("L20", "thumb") - x.s.at, k = ease(clamp((u - (tc - 1.5)) / 1.5)), th = SM.thumb({ x: lerp(1500, e.lidR.x - 40, k), y: lerp(e.lidR.y + 300, e.lidR.y + 40, k), rot: 58, press: clamp((u - tc) / 0.6) }); EYES(); return zoom(lerp(1, 1.12, clamp(u / x.dur)), 540, 1090, e.svg + th.svg + e.light); });
// 22 L21 his face at the ear (dark, short, slow push)
shot("22", "L21", () => LN("L21").at - 0.1, (u, x) => { face(690, 1150, 230); return zoom(lerp(1, 1.1, clamp(u / x.dur)), 600, 1150, SM.whisperFace(u, { talk: TALK(x, "S") })); });
// 23 L22 Oma bursts in at the far door, the lamp floods up
shot("23", "L22", () => LN("L22").at - 0.1, (u, x) => { const c = { x: -1.1, y: 1.2, z: 2.5 }, lamp = ease(clamp(u / 0.4)), r = SM.cottage(c, u, { lamp, dark: 0.6 * (1 - lamp), door: 1, hall: 1, tuck: 0.5 }), kd = kidInBed(c, u, { blink: 1, hop: -5 }), om = G_(c, { X: lerp(-0.4, -0.8, ease(clamp(u / 1.4))), Z: lerp(4.7, 4.2, ease(clamp(u / 1.4))), fx: -0.7, stern: 1, talk: TALK(x, "G"), run: u * 2 % 1 }, u); return r.back + r.mid + kd.svg + r.front + om.svg + r.light; });
// 24 L23 eyes squeezed shut, grit; the thumb pulls away into the dark
shot("24", "L23", () => LN("L23").at - 0.05, (u, x) => { const q = fc(24, -2, 500, 1040, 22, 10), e = SM.eyesClose(u, { x: q.x, y: q.y, s: 22, rot: 10, squeeze: 1, sand: 0.8, tear: 0.9 }), k = ease(clamp((u - 0.4) / 1.4)), th = SM.thumb({ x: lerp(e.lidR.x - 40, 1500, k), y: lerp(e.lidR.y + 40, e.lidR.y + 400, k), rot: 58, press: 1 - k }); face(500, 1040, 260); return e.svg + th.svg + e.light + dark(0.75 * k); });
// 25 L24 morning: the pillow with a ring of sand, then the two knee dents on the blanket by the bed
shot("25a", "L24", () => LN("L24").at - 0.05, (u, x) => zoom(lerp(1, 1.06, clamp(u / 3)), 540, 1100, SM.morning(u, { view: "pillow" })));
shot("25b", "L24", () => WD("L24", "two") - 0.1, (u, x) => {
  // low oblique view: the dents are squashed and skewed (they must not read as two eyes), the bed edge stays in frame
  const m = SM.morning(u, { view: "dents" }), k = lerp(0.46, 0.52, clamp(u / x.dur));
  const bed = `<path d="M-20,-20 L1100,-20 L1100,700 Q900,760 700,720 Q420,690 200,740 Q60,770 -20,730 Z" fill="#eef1f8" stroke="#14182c" stroke-width="5"/><path d="M-20,640 Q200,650 420,640 Q700,670 1100,630 L1100,700 Q900,760 700,720 Q420,690 200,740 Q60,770 -20,730 Z" fill="#cdd5e6"/><path d="M-20,730 Q60,770 200,740 Q420,690 700,720 Q900,760 1100,700 L1100,800 Q700,830 420,800 Q150,830 -20,820 Z" fill="#4a2f1c" stroke="#14182c" stroke-width="5"/>`;
  return `<rect width="1080" height="1920" fill="#7d5434"/><g transform="translate(540,1330) scale(1,${k + 0.3}) rotate(-34) scale(1.12) translate(-540,-1400)">${m}</g>${bed}`; });
// 26 L25 grown up: rubs sand from the eye, looks at the grains on the fingertip
shot("26", "L25", () => LN("L25").at - 0.05, (u, x) => { const g = SM.grownUp(u, { rub: ease(clamp(u / 1.2)) * (1 - ease(clamp((u - 2.8) / 0.6))), show: ease(clamp((u - 3.4) / 1.0)), blink: bl(u) }); face(540, 900, 300); return g; });
// 27 L26 night, his own flat: the door, the line of light, a grain rolls in on the last word
shot("27", "L26", () => LN("L26").at - 0.05, (u, x) => { const grain = clamp((x.t - WD("L26", "stairs")) / 0.8), d = SM.flatDoor(u, { gap: 1, grain, feet: x.t > LN("L26").end ? tr([[0, -0.4], [0.4, 0.2]], x.t - LN("L26").end) : null }); return d.svg + d.light; });

// ---------------------------------------------------------------- timeline
for (const s of SHOTS) { const ln = LINE[s.line]; let a = s.off(); if (a < ln.at - 0.12) a = ln.at - 0.12; s.at = Math.max(0, a); }
SHOTS.forEach((s, i) => { s.end = i + 1 < SHOTS.length ? SHOTS[i + 1].at : DUR; });
for (const s of SHOTS) if (s.end - s.at < 0.2) throw new Error("shot too short " + s.id + " " + s.at.toFixed(2) + "-" + s.end.toFixed(2));
export const TIMELINE = SHOTS;
export const WDt = WD, WEt = WE;
const holdEnd = (i) => Math.min(i + 1 < ORDER.length ? LINE[ORDER[i + 1]].at - 0.13 : 1e9, LINE[ORDER[i]].end + 0.3);
const lineAtTime = (t) => { let k = null; ORDER.forEach((id, i) => { const ln = LINE[id]; if (t >= ln.at - 0.04 && t < holdEnd(i)) k = ln; }); return k; };

// ---------------------------------------------------------------- captions: upper third at the captions.mjs defaults, moved only when a face sits there
const CAPY = [540, 480, 600, 420, 660, 720, 780];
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
  const key = ln.id + ":" + pi;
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
  L.resetIds(); SM.resetIds();
  const s = shotAt(time), t = Math.min(time, DUR - 1e-6), u = t - s.at, ln = lineAtTime(t) || LINE[s.line];
  const vig = ["8", "21", "22", "24", "2", "15", "17", "18a"].includes(s.id) ? 0.5 : 0.8;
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
    if (pi >= 0) { const b = capBox(ln.phrases[pi], capY(ln, pi, ln.phrases[pi])); caption = { x0: b.x0, y0: b.y0, x1: b.x1, y1: b.y1 }; captionLine = ln.id; }
  }
  return { shot: p.shot, faces: p.faces.map((f, i) => ({ id: "f" + i, x: f.x, y: f.y, r: f.r })), props: [], caption, captionLine };
}
export function draw(time) { const p = parts(time); return p.pic + (SUBS.on ? p.cap : "") + "</svg>"; }
