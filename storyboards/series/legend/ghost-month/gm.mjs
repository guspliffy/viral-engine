// Legend: Ghost Month night (Taiwan), code-drawn ROUGH DRAFT (lines: lines.json, music: Sol, project files ghost-month/sol-music/answer.md).
//   node storyboards/series/legend/ghost-month/gm-render.mjs <out.mp4> [--from s --to s]   (one export, with subtitles; no banner)
// Design: tools/svg2d/lib/legend-taiwan.mjs (TW, Opus 5.5). H1 + F1 + anchor A + E1 (Jonny 29 Nov 07:41 Berlin).
// Voice-led like kp.mjs: every line starts after the previous line's last sound + a gap; no voice is cut off.
import { readFileSync, existsSync } from "node:fs";
import * as L from "../../../../tools/svg2d/lib/legend.mjs";
import * as TW from "../../../../tools/svg2d/lib/legend-taiwan.mjs";
import { align, phrases, captionSvg } from "../../../../tools/svg2d/lib/captions.mjs";
const { lerp, clamp, tr, ease, blinkAmt, n, mix } = L;

export const W = 1080, H = 1920, FPS = 30;
const VO = "out/legend-ghost/vo", SPEC = JSON.parse(readFileSync("storyboards/series/legend/ghost-month/lines.json", "utf8"));
const KEY = /shoulder|head|fires?|ghost|whistle|water|money|envelope|red|tonight|turn/i;
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;

// ---------------------------------------------------------------- voice: lengths, mouth envelopes, word times
function readWav(p) {
  const b = readFileSync(p); let o = 12, sr = 44100, data = null;
  while (o < b.length - 8) { const id = b.toString("ascii", o, o + 4), sz = b.readUInt32LE(o + 4); if (id === "fmt ") sr = b.readUInt32LE(o + 12); if (id === "data") { data = b.subarray(o + 8, o + 8 + sz); break; } o += 8 + sz + (sz & 1); }
  return { sr, s: new Int16Array(data.buffer.slice(data.byteOffset, data.byteOffset + (data.length & ~1)), 0, data.length >> 1) };
}
export const DEV = process.env.GM_DEV === "1";          // dev only: stand-in timing for takes that are not written yet
export const CUTS = {};                                  // no take is trimmed
export const LINE = Object.fromEntries(SPEC.lines.map(([id, who, text]) => [id, { id, who, text }]));
for (const ln of Object.values(LINE)) {
  ln.cuts = [];
  if (!existsSync(`${VO}/${ln.id}.words.json`)) {
    if (!DEV) throw new Error("missing voice " + ln.id);
    const ws = ln.text.split(/\s+/), tt = ws.map((w, i) => [w, i * 0.4, i * 0.4 + 0.35]);
    ln.dur = ws.length * 0.4; ln.env = new Array(Math.ceil(ln.dur * FPS)).fill(0.4); ln.words = tt; ln.phrases = phrases(ln.words, ln.text, SPEC.captions?.[ln.id]); ln.len = ln.dur; continue;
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
  ln.phrases = phrases(ln.words, ln.text, SPEC.captions?.[ln.id]);
  ln.len = Math.max(last, ln.words[ln.words.length - 1][2]);   // the last sound, or the last word as Whisper heard it
}
const nw = (w) => w.toLowerCase().replace(/[^a-z0-9']/g, "");
// the k-th (0-based) word starting with w
const wordAt = (ln, w, k = 0) => { let xs = ln.words.filter((q) => nw(q[0]) === w); if (xs.length <= k) xs = ln.words.filter((q) => nw(q[0]).startsWith(w)); const x = xs[k]; if (!x) throw new Error("no word " + w + " in " + ln.id); return x[1]; };
const wordEnd = (ln, w, k = 0) => { const xs = ln.words.filter((q) => nw(q[0]).startsWith(w)); return xs[k][2]; };

// order and the breath between lines (seconds after the previous line's last sound); scene changes get more air
export const ORDER = SPEC.lines.map((l) => l[0]);
const SCENE = new Set(["L03", "L05", "L10", "L17", "L19", "L23", "L27"]);
const GAP = Object.fromEntries(ORDER.map((id) => [id, SCENE.has(id) ? 0.4 : 0.18]));
GAP.L02 = 0.2; GAP.L12 = 2.3; GAP.L15 = 0.5; GAP.L16 = 0.45; GAP.L19 = 0.55; GAP.L21 = 0.5; GAP.L28 = 0.45; GAP.L23 = 1.4; GAP.L26 = 1.0;   // air before the whisper, the dead fire, "Until", the second tap, the last line, the second dead fire (21c)
{ let prev = null; for (const id of ORDER) { const ln = LINE[id]; ln.at = prev ? prev.end + GAP[id] : 0.25; ln.end = ln.at + ln.len; prev = ln; } }   // narrator on frame one (Sol)
export const DUR = +(LINE.L28.at + LINE.L28.len + 0.7).toFixed(2);   // hard end: the hand lands on "tapped", hold, cut
export const TL_LINES = ORDER.map((id) => LINE[id]);
const prevEnd = (id) => { const i = ORDER.indexOf(id); return i ? LINE[ORDER[i - 1]].end : 0; };

// ---------------------------------------------------------------- faces (captions keep clear of them)
let FACES = [];
const face = (f, pad = 10) => { if (f && f.r) FACES.push({ x: f.x, y: f.y, r: f.r + pad }); };
// the boy: his face, and the head fire / its smoke (captions must not sit on either, Sol r2)
const B_ = (c, st, t) => { const o = TW.boy(c, st, t); face(o.face); if (o.face) { const f = o.fires.head, k = o.k * (st.size ?? 1); if ((st.fires || F3)[0] > 0.1) FACES.push({ x: f.x, y: f.y - 8 * k, r: 11 * k }); if ((st.out || [0])[0] > 0) FACES.push({ x: f.x, y: f.y - 18 * k, r: 13 * k }); } return o; };
const A_ = (c, st, t) => { const o = TW.ahma(c, st, t); face(o.face); return o.svg; };
const G_ = (c, st, t) => { const o = TW.girl(c, st, t); face(o.face, 20); return o; };
const N_ = (c, st, t) => { const o = TW.narrator(c, st, t); face(o.face); return o; };
const HAND = (x, y, k, o) => { FACES.push({ x, y, r: 50 * k / 3 }); return TW.hand(x, y, k, o); };
const talkAt = (ln, lu) => clamp(ln.env[Math.round(lu * FPS)] ?? 0);
const bl = (t, seed = 0) => blinkAmt(t, [0.6 + seed, 2.1 + seed * 1.7, 3.9 + seed, 5.5 + seed * 0.6, 7.7 + seed]);
const frame = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${TW.defs()}${inner}${TW.grade()}${TW.vignette()}`;
const push = (c, u, dz = 0.05, dy = 0) => ({ ...c, z: c.z + u * dz, y: c.y + u * dy });
const LA = TW.LANE, HO = TW.HOME, RI = TW.RIVER, RO = TW.ROOM;
const GHOSTS = (t, n0 = 5, walk = 0, a = 0.42, sp = 1) => Array.from({ length: n0 }, (_, i) => ({ X: [-1.7, 1.3, -0.6, 2.1, 0.4, -2.4, 1.0][i % 7], Z: [8.4, 12, 16, 20, 26, 31, 36][i % 7] - walk * t * sp * (0.25 + (i % 3) * 0.08), bow: i === 0 ? 1 : 0, a }));
// the dark: walls #1c080a outside a gold pool of r px around (x, y); cold 0..1 turns the shadows jade (a fire died)
const DARK = (x, y, r, cold = 0) => { const dk = mix("#1c080a", "#0e2a2c", clamp(cold));
  return `<defs><radialGradient id="fpool" gradientUnits="userSpaceOnUse" cx="${n(x)}" cy="${n(y)}" r="${n(r)}"><stop offset="0" stop-color="${dk}" stop-opacity="0"/><stop offset="0.45" stop-color="${dk}" stop-opacity="0.25"/><stop offset="1" stop-color="${dk}" stop-opacity="0.93"/></radialGradient>` +
    `<radialGradient id="fgold" gradientUnits="userSpaceOnUse" cx="${n(x)}" cy="${n(y)}" r="${n(r * 0.7)}"><stop offset="0" stop-color="#ffcf6a" stop-opacity="${n(0.3 * (1 - cold * 0.5))}"/><stop offset="1" stop-color="#ffcf6a" stop-opacity="0"/></radialGradient></defs>` +
    `<rect width="${W}" height="${H}" fill="url(#fpool)"/><rect width="${W}" height="${H}" fill="url(#fgold)" style="mix-blend-mode:screen"/>`; };
const POOL = (b, n0 = 2) => { const f = [b.fires.l, b.fires.r]; return { x: (f[0].x + f[1].x) / 2, y: (f[0].y + f[1].y) / 2 + 60, r: 450 * Math.pow(0.6, 2 - n0) }; };
// story fire state: [head, his left, his right]
const F3 = [1, 1, 1], F2 = [0, 1, 1], F1 = [0, 1, 0];
// a tap: the fingertips come in from screen-right (dx 100 px), land on the top of the sleeve beside the fire, rest, then
// draw back and fade 0.5 s after "tapped" (Sol r1: it must touch, and it must leave)
const TAP = (b, sh, sx, a, wd, tp, rot, t) => { const f = b.fires[sh], k = b.k, tx = f.x + sx * 1.5 * k, ty = f.y + 5 * k;   // on the sleeve seam (Sol r2)
  return HAND(tx + sx * (lerp(100, 0, a) + 70 * wd), ty - 20 * wd, k * 1.15, { rot, sleeve: 110, tap: clamp(tp / 0.3) * (1 - wd), fade: wd, t }); };
// the river bank at the top of the water shot, and the red lanterns' reflections (Sol r1)
const BANK = (t) => `<path d="M0,0 L1080,0 L1080,150 Q820,166 540,148 Q260,134 0,156 Z" fill="#05070e"/><path d="M0,156 Q260,134 540,148 Q820,166 1080,150" stroke="#2a3a5a" stroke-width="5" fill="none" opacity="0.7"/>` +
  [140, 420, 700, 960].map((x, i) => { const w = Math.sin(t * 2.1 + i * 1.7) * 6; return `<ellipse cx="${n(x + w)}" cy="${n(250 + i % 2 * 30)}" rx="16" ry="70" fill="#ff4a36" opacity="0.34" filter="url(#gblur2)"/><ellipse cx="${n(x - w)}" cy="${n(380 + i % 2 * 30)}" rx="10" ry="40" fill="#ff9a6a" opacity="0.2" filter="url(#gblur2)"/>`; }).join("");

// ---------------------------------------------------------------- shots
const SHOTS = [];
const shot = (id, line, off, fn) => SHOTS.push({ id, line, off, fn });
// the reverse angle (Sol r1): when he walks TOWARD us the lane is seen from the other end, so the picture is mirrored
// (signs carry pictures, no letters); the faces the captions dodge are mirrored with it
const mshot = (id, line, off, fn) => shot(id, line, off, (u, x) => { const f0 = FACES.length, svg = fn(u, x); for (let i = f0; i < FACES.length; i++) FACES[i] = { ...FACES[i], x: W - FACES[i].x }; return `<g transform="matrix(-1 0 0 1 ${W} 0)">${svg}</g>`; });
// an envelope lying flat on a surface (screen space): contact shadow + squash
//   the shadow is the envelope's own footprint, nudged 3/5 px: it lies ON the surface (Sol r2: no hovering oval)
const FLAT = (ex, ey, k, sy, o) => { const a = (o.rot || 0) * Math.PI / 180, cn = [[-6.7, -8.5], [6.7, -8.5], [6.7, 8.5], [-6.7, 8.5]].map(([x, y]) => [ex + 3 + (x * Math.cos(a) - y * Math.sin(a)) * k, ey + 5 + (x * Math.sin(a) + y * Math.cos(a)) * k * sy]);
  return `<path d="M${cn.map((q) => n(q[0]) + "," + n(q[1])).join(" L")} Z" fill="#000" opacity="0.55" filter="url(#gblur2)"/>` +
  `<g transform="translate(${n(ex)},${n(ey)}) scale(1,${sy}) translate(${n(-ex)},${n(-ey)})">` + TW.envelope(ex, ey, k, o) + `</g>`; };
const WD = (id, w, k = 0) => LINE[id].at + wordAt(LINE[id], w, k), T = (id) => LINE[id].at;
const at = (x, w, k = 0) => wordAt(x.ln, w, k);   // a word's time within the current line

// 1 FRAME 0 (F1) HELD, slow push: the boy from behind in the lantern lane, three little fires; a pale hand in a red sleeve
//   reaches out of the dark for the fire on his left shoulder. It never touches.
function frame0(c, u, t, o = {}) {
  const s = TW.lane(c, t, { ghosts: [{ X: -1.7, Z: 8.4, bow: 1, a: 0.35 }, { X: 1.4, Z: 15, a: 0.3 }] });
  const reach = o.reach ?? 1, b = B_(c, { ...LA.boy, view: 0, fires: o.fires || F3, head: o.head || 0, size: o.S ?? 1, hunch: 2.2, lean: [0, 25 * reach, 0], jade: [0, 0.8 * reach, 0] }, t);
  FACES.push({ x: b.fires.head.x, y: b.fires.head.y - 70, r: 70 });
  const tip = { x: b.fires.l.x - lerp(190, 36, reach), y: b.fires.l.y - lerp(120, 40, reach) };
  return s.back + b.svg + HAND(tip.x, tip.y, o.hk ?? 10.5, { rot: 24, sleeve: 110, t }) + s.front;
}
shot("1", "L01", () => 0, (u, x) => { TW.mood("night"); return frame0(push({ ...LA.cam.back, h0: 1066 }, u, 0.07), u, x.t, { S: 1.35, reach: 0.55 + 0.35 * ease(clamp(u / 3.6)) }); });
// 1b L02 the anchor: closer on his head and shoulders; on "Turn your head" his head starts to turn, the left fire gutters
shot("1b", "L02", () => T("L02") - 0.05, (u, x) => { TW.mood("night"); const c = push({ ...LA.cam.back, z: 0.95, y: 1.45, h0: 1000 }, u, 0.05);
  const tt = at(x, "turn"), oo = at(x, "out"), hd = 0.45 * ease(clamp((x.lu - tt) / 0.5)), lf = 1 - 0.45 * ease(clamp((x.lu - oo + 0.1) / 0.35));   // it gutters, it does not go out (Sol r1)
  return frame0(c, u, x.t, { reach: 0.95, head: hd, fires: [1, lf, 1], hk: 12 }); });
// 2 L03 down the lane the gate of the underworld swings open: jade light, fog
shot("2", "L03", () => T("L03") - 0.1, (u, x) => { TW.mood("night"); const c = push(LA.cam.gate, u, 0.25), g = ease(clamp((x.lu - at(x, "gates") + 0.2) / 1.6));
  const s = TW.lane(c, x.t, { gate: g, table: 0, burner: 0, ghosts: g > 0.5 ? [{ X: -0.4, Z: 50, a: 0.4 * g }, { X: 0.6, Z: 49, a: 0.4 * g }] : [] }); return s.back + s.front; });
// 3 L04 the dead come home (the good brothers walk up the lane); 3b the food: the offering table, one bows to it
shot("3", "L04", () => T("L04") - 0.05, (u, x) => { TW.mood("night"); const c = push(LA.cam.wide, u, 0.18), s = TW.lane(c, x.t, { gate: 1, ghosts: GHOSTS(u, 6, 1, 0.8, 2) }); return s.back + s.front; });
shot("3b", "L04", () => WD("L04", "people") - 0.1, (u, x) => { TW.mood("night"); const c = push(LA.cam.table, u, 0.06), s = TW.lane(c, x.t, { ghosts: [{ X: -1.7, Z: 6.9, bow: ease(clamp(u / 1.2)), a: 0.7 }, { X: -0.9, Z: 10.4, a: 0.4 }] }); return s.back + s.front; });
// 4 L05 Ah-ma's front room, red altar light; she waits by the altar, he arrives (three fires)
shot("4", "L05", () => T("L05") - 0.1, (u, x) => { TW.mood("inside"); const c = push(HO.cam.room, u, 0.08), s = TW.home(c, x.t, {});
  return s.back + A_(c, { ...HO.ahma, dir: 1, smile: 0.5, stern: 0, blink: bl(u) }, x.t) + B_(c, { ...HO.boy, Z: lerp(5.2, HO.boy.Z, ease(clamp(u / 0.8))), view: 1, dir: -1, fires: F3, walk: Math.min(u, 0.8) * 1.8, stop: ease(clamp((u - 0.65) / 0.2)), grin: 0.7, blink: bl(u, 0.4) }, x.t).svg + s.front; });
// 5 L06 the rules: close on Ah-ma, one finger per rule
shot("5", "L06", () => T("L06") - 0.05, (u, x) => { TW.mood("inside"); const c = push(HO.cam.close, u, 0.05), s = TW.home(c, x.t, {});
  const fg = (w, o) => ease(clamp((x.lu - at(x, w) + o) / 0.3)), cnt = fg("whistle", 0.4) + fg("water", 0.3) + fg("money", 0.2), rz = ease(clamp((x.lu - at(x, "whistle") + 0.8) / 0.4));
  return s.back + A_(c, { ...HO.ahma, dir: 1, count: Math.max(0.001, cnt), raise: rz, talk: talkAt(x.ln, x.lu), stern: 0.8, blink: bl(u) }, x.t) + s.front; });
// 6 L07 the shoulder rule: a fourth finger, she leans in, lower and slower
shot("6", "L07", () => T("L07") - 0.05, (u, x) => { TW.mood("inside"); const c = push({ ...HO.cam.close, x: HO.cam.close.x + 0.12, z: 3.15, h0: 880 }, u, 0.04), s = TW.home(c, x.t, {});
  return s.back + A_(c, { ...HO.ahma, dir: 1, count: 3 + ease(clamp((u - 0.15) / 0.3)), talk: talkAt(x.ln, x.lu), stern: 1, bow: 0.15, blink: bl(u) }, x.t) + s.front; });
// 7 L08 him: cheeky
shot("7", "L08", () => T("L08") - 0.1, (u, x) => { TW.mood("inside"); const c = push({ x: 0.7, y: 1.2, z: 2.6, h0: 900 }, u, 0.04), s = TW.home(c, x.t, {});
  return s.back + B_(c, { ...HO.boy, view: 1, dir: -1, fires: F3, talk: talkAt(x.ln, x.lu), grin: 0.8, look: -0.6, tilt: -4 }, x.t).svg + s.front; });
// 8 L09 her: flat. Two-shot, she doesn't smile; he stops grinning
shot("8", "L09", () => T("L09") - 0.05, (u, x) => { TW.mood("inside"); const c = push(HO.cam.room, u, 0.03, 0), s = TW.home(c, x.t, {});
  return s.back + A_(c, { ...HO.ahma, dir: 1, talk: talkAt(x.ln, x.lu), stern: 1, look: 0.8, blink: bl(u) }, x.t) + B_(c, { ...HO.boy, view: 1, dir: -1, fires: F3, grin: lerp(0.8, -0.2, ease(clamp(u / 1))), worry: 0.4 }, x.t).svg + s.front; });
// 9 L10 night: he sneaks out, down the lantern lane, away from us
shot("9", "L10", () => T("L10") - 0.1, (u, x) => { TW.mood("night"); const c = push({ ...LA.cam.back, z: -2.2, h0: 820 }, u, 0.25), s = TW.lane(c, x.t, {});
  return s.back + B_(c, { X: 0.2, Z: 1.4 + u * 0.75, view: 0, fires: F3, walk: u * 1.3 }, x.t).svg + s.front; });
// 10 L11 he whistles, walking toward us, hands in... (bored)
mshot("10", "L11", () => T("L11") - 0.05, (u, x) => { TW.mood("night"); const c = push({ x: 0.1, y: 1.2, z: 3.6, h0: 860 }, u, 0.04), s = TW.lane(c, x.t, {});
  const wh = x.lu > at(x, "whistled") - 0.1 ? 1 : 0;
  return s.back + B_(c, { X: 0.25, Z: 6.4 - u * 0.3, view: 1, dir: -1, fires: F3, walk: u * 1.2, whistle: wh, look: 0.3, blink: bl(u) }, x.t).svg + s.front; });
// 11 L12 footsteps behind him: we look past him up the lane; on "stopped" he freezes, and far back in the fog a red figure has stopped too
const RED = { X: -0.5, Z0: 19, v: 2.2 }, redZ = (wu) => RED.Z0 - wu * RED.v, wuEnd = () => WD("L12", "stopped") - 0.2 - (T("L12") - 0.05) + 0.225;
mshot("11", "L12", () => T("L12") - 0.05, (u, x) => { TW.mood("night"); const c = push({ x: 0.1, y: 1.2, z: 2.8, h0: 860 }, u, 0.03), s = TW.lane(c, x.t, { burner: 0.6 });
  // she is there from the first frame, far up the lane, walking when he walks; both stop on "stopped" (eased 0.45 s)
  const u0 = x.lu - u, us = at(x, "stopped") - 0.2 - u0, stp = ease(clamp((u - us) / 0.45)), wu = u < us ? u : us + 0.45 * 0.5 * (1 - (1 - clamp((u - us) / 0.45)) ** 2) * 1;
  const red = ease(clamp((x.lu - at(x, "stopped", 1) + 0.4) / 0.8));
  return s.back + G_(c, { X: RED.X, Z: redZ(wu), dir: -1, fade: 0.35 - 0.25 * red, glow: 0.5 + 0.3 * red }, x.t).svg + B_(c, { X: 0.3, Z: 5.2 - wu * 0.3, view: 1, dir: 1, fires: F3, walk: wu * 1.2, stop: stp, worry: stp, look: stp > 0.5 ? 0.9 : 0.2 }, x.t).svg + s.front; });
// 12 L13 the red envelope on the wet street: money, one long black hair
mshot("12", "L13", () => WD("L13", "red") - 0.3, (u, x) => { TW.mood("night"); const c = push(LA.cam.ground, u, 0.1), s = TW.lane(c, x.t, {}), hr = ease(clamp((x.lu - at(x, "hair") + 0.4) / 0.6)) * 0.6 + 0.4, ex = 540, ey = 1180 - u * 8;
  return s.back + TW.glowAt(ex, ey, 380, "redg", 0.5) + FLAT(ex, ey, 39 + u * 1.2, 0.6, { rot: -10, hair: hr, hairW: 0.12, shine: 0.8, notes: 1, open: 1 }) + s.front; });
mshot("12a", "L13", () => T("L13") - 0.05, (u, x) => { TW.mood("night"); const c = push({ x: 0.3, y: 1.3, z: 0.6, h0: 900 }, u, 0.05), s = TW.lane(c, x.t, { env: { X: 0.75, Z: 2.45 }, ghosts: [] });
  return s.back + G_(c, { X: RED.X, Z: redZ(wuEnd()), dir: -1, fade: 0.1, glow: 0.8 }, x.t).svg + B_(c, { X: 0.2, Z: 3.1, view: 1, dir: 1, fires: F3, look: 0.6, down: 1, hunch: 3, tilt: 6, shock: 0.3 }, x.t).svg + s.front; });
// 13 L14 "just once": he crouches and picks it up
mshot("13", "L14", () => T("L14") - 0.05, (u, x) => { TW.mood("night"); const c = push({ x: 0.7, y: 1.1, z: 1.4, h0: 960 }, u, 0.06), s = TW.lane(c, x.t, {});
  const pk = ease(clamp((x.lu - at(x, "just") + 0.4) / 0.5)), up = ease(clamp((x.lu - at(x, "once") - 0.2) / 0.5));
  return s.back + B_(c, { X: 0.35, Z: 3.6, view: 1, dir: -1, fires: F3, pick: pk * (1 - up), hold: pk > 0.97 || up > 0 ? 1 : 0, envGround: pk > 0.97 || up > 0 ? 0 : 1, grin: up * 0.5 }, x.t).svg + s.front; });
// 14 L15 "Thank you." whispered right behind him: very close on the back of his head; the head fire bends and goes out
shot("14", "L15", () => T("L15") - 0.25, (u, x) => { TW.mood("night"); const c = { x: 0.3, y: 1.62, z: 2.35, h0: 1050 }, s = TW.lane(c, x.t, {});
  const out = ease(clamp((x.lu - x.ln.len + 0.05) / 0.25));
  const b = B_(c, { X: 0.3, Z: 3.6, view: 0, fires: [1 - out, 1, 1], out: [clamp((x.lu - x.ln.len) / 1.4), 0, 0] }, x.t);
  return s.back + G_(c, { X: -0.98, Z: 4.4, dir: 1, fade: 0.55, glow: 1 }, x.t).svg + b.svg + s.front; });
// 15 L16 front, close: the head fire is out, a thread of smoke; he holds the envelope
mshot("15", "L16", () => T("L16") - 0.05, (u, x) => { TW.mood("night"); const c = push({ x: 0.3, y: 1.35, z: 1.8, h0: 900 }, u, 0.05), s = TW.lane(c, x.t, {});
  return s.back + B_(c, { X: 0.3, Z: 3.6, view: 1, dir: -1, fires: F2, out: [0.2 + u * 0.25, 0, 0], hold: 1, shock: 0.9, look: 0.4 }, x.t).svg + s.front; });
// 16 L17 the river on lantern night; on "girl in red" we look down into the water: his reflection, and hers behind him
shot("16", "L17", () => T("L17") - 0.1, (u, x) => { TW.mood("river"); const c = push(RI.cam.bank, u, 0.15), s = TW.river(c, x.t, {}); return s.back + B_(c, { ...RI.boy, view: 0, fires: F2, hold: 1, hunch: 6 }, x.t).svg + s.front; });
shot("16b", "L17", () => WD("L17", "girl") - 0.2, (u, x) => { TW.mood("river"); const c = { x: 0, y: 1.35, z: 0.2 + u * 0.06, h0: 1060 };
  const g = TW.girl(c, { X: 0.08, Z: 1.75, size: 1.3, dir: -1, glow: 1 }, x.t), bb = TW.boy(c, { X: -0.12, Z: 1.5, view: 1, dir: 1, fires: F2, hold: 1, shock: 0.2 + 0.6 * ease(clamp((u - 0.6) / 0.4)), look: 0.1 }, x.t);
  // a reflection hangs upside down from the shoreline (Sol r2: one water surface): flip about the frame's middle, the bank hides the waists
  const fl = (svg) => `<g transform="matrix(1 0 0 -1 0 ${H})">${svg}</g>`, fy = (f, pad, dy = 0) => f && FACES.push({ x: f.x, y: H - (f.y - dy), r: f.r + pad });
  fy(bb.face, 10); fy(g.face, 20); for (const dy of [60, 150, 240]) fy(g.face, 40, dy);
  return TW.water(x.t, { boySvg: fl(bb.svg), girlSvg: fl(g.svg) }) + BANK(x.t); });
const RUN17 = () => { const s = SHOTS.find((q) => q.id === "17"), d = s.end - s.at; return Math.round(d * 2.2 * 2) / 2 / d; };   // the last frame is a foot plant
// 17 L18 he runs home toward us down the reverse-angle lane, envelope in hand (he does not turn)
mshot("17", "L18", () => T("L18") - 0.05, (u, x) => { TW.mood("night"); const c = { x: 0.15, y: 1.25, z: 0.3 - u * 1.1, h0: 900 }, s = TW.lane(c, x.t, {});
  return s.back + B_(c, { X: 0.1, Z: 4.6 - u * 1.7, view: 1, dir: -1, fires: F2, run: u * RUN17(), hold: 1, shock: 0.8, worry: 1 }, x.t).svg + s.front; });
// 18 L19 home, the door shut behind him; he breathes. On "tapped" a pale hand lands on his left shoulder from behind
shot("18", "L19", () => T("L19") - 0.35, (u, x) => { TW.mood("inside"); const c = push(HO.cam.tap, u, 0.06), s = TW.home(c, x.t, { lamps: 0 });
  const tp = x.lu - at(x, "tapped"), a = ease(clamp((tp + 0.35) / 0.35)), wd = ease(clamp((tp - 0.5) / 0.45));
  const b = B_(c, { ...HO.mid, view: 1, dir: 1, fires: F2, hold: 1, shock: tp > 0 ? 1 : 0, worry: 0.6, blink: bl(u) }, x.t), pl = POOL(b);
  return s.back + b.svg + s.front + DARK(pl.x, pl.y, pl.r) + (a > 0 && wd < 1 ? TAP(b, "l", 1, a, wd, tp, 200, x.t) : ""); });
// 19 L20 he turns his whole body (front -> back): nothing there; the empty room, the dark iron door
shot("19", "L20", () => T("L20") - 0.05, (u, x) => { TW.mood("inside"); const c = push(HO.cam.tap, u, 0.04), s = TW.home(c, x.t, { lamps: 0 });
  const v = 1 - ease(clamp((x.lu - at(x, "turned") + 0.05) / 0.45)), b = B_(c, { ...HO.mid, view: v, dir: 1, fires: F2, hold: 1, worry: 1 }, x.t), pl = POOL(b);
  return s.back + b.svg + s.front + DARK(pl.x, pl.y, pl.r); });
// 20 L21 the other shoulder: we see his back; a hand comes in from the right onto his right shoulder
shot("20", "L21", () => T("L21") - 0.05, (u, x) => { TW.mood("inside"); const c = push({ ...HO.cam.tap, z: 2.3 }, u, 0.05), s = TW.home(c, x.t, { lamps: 0 });
  const tp = x.lu - at(x, "tapped"), a = ease(clamp((tp + 0.35) / 0.35)), wd = ease(clamp((tp - 0.5) / 0.45));
  const b = B_(c, { ...HO.mid, view: 0, fires: F2, hold: 1 }, x.t), pl = POOL(b);
  return s.back + b.svg + s.front + DARK(pl.x, pl.y, pl.r) + (a > 0 && wd < 1 ? TAP(b, "r", 1, a, wd, tp, 160, x.t) : ""); });
// 21 L22 the honest line: close behind him, his head turns over his right shoulder...
shot("21", "L22", () => T("L22") - 0.05, (u, x) => { TW.mood("inside"); const c = { x: -0.35, y: 1.62, z: 2.75, h0: 640 }, s = TW.home(c, x.t, { lamps: 0 });
  const hd = ease(clamp((x.lu - at(x, "see") + 0.2) / 0.8)), b = B_(c, { ...HO.mid, view: 0, fires: F2, hold: 1, head: hd, lean: [0, 0, -20 * hd], jade: [0, 0, hd] }, x.t), pl = POOL(b);
  return s.back + b.svg + s.front + DARK(pl.x, pl.y, pl.r, 0.3 * hd); });
// 21b ...and she is right there, the veil an arm's length from his face
shot("21b", "L22", () => WD("L22", "who") - 0.05, (u, x) => { TW.mood("inside"); const c = { x: -0.15, y: 1.5, z: 2.85 + u * 0.05, h0: 960 }, s = TW.home(c, x.t, { lamps: 0 }), g = G_(c, { X: -0.15, Z: 3.95, dir: -1, lift: ease(clamp((u - 0.05) / 0.35)), mouth: 1, glow: 1, hover: 2 }, x.t);
  const die = ease(clamp((x.lu - at(x, "was") + 0.1) / 0.4));
  return s.back + g.svg + s.front + DARK(g.face.x, g.face.y + 40, lerp(520, 320, die), die); });
// 21c on "was": front on him, both shoulders lit, his eyes still over his right shoulder where she stands dim behind him;
//   his right fire (screen-left) bends, shrinks and goes out in a curl of smoke; the room goes cold (Sol r2)
shot("21c", "L22", () => WD("L22", "was") + 0.15, (u, x) => { TW.mood("inside"); const c = push(HO.cam.tap, u, 0.04), s = TW.home(c, x.t, { lamps: 0 });
  const r = 1 - ease(clamp((u - 0.15) / 0.5)), b = B_(c, { ...HO.mid, view: 1, dir: 1, fires: [0, 1, r], lean: [0, 0, 35 * (1 - r)], jade: [0, 0, 1], out: [0, 0, clamp((u - 0.6) / 1.4)], hold: 1, shock: 1, look: -1 }, x.t), pl = POOL(b, 1 + r);
  return s.back + G_(c, { X: HO.mid.X - 0.42, Z: HO.mid.Z + 0.55, dir: 1, fade: 0.45, glow: 0.6 }, x.t).svg + b.svg + s.front + DARK(pl.x, pl.y, pl.r, 1 - r); });
// 22 L23 dawn: Ah-ma finds him, one fire left (his left)
shot("22", "L23", () => T("L23") - 0.15, (u, x) => { TW.mood("inside", "dawn", 0.6); const c = push(HO.cam.room, u, 0.05), s = TW.home(c, x.t, { dawn: 0.7, lamps: 0.6 });
  return s.back + A_(c, { X: -0.2, Z: 4.3, dir: 1, worry: 1, stern: 0.2, look: 0.8 }, x.t) + B_(c, { X: 0.65, Z: 3.9, view: 1, dir: 1, fires: F1, hold: 1, worry: 1, look: -0.9 }, x.t).svg + s.front; });
// 23 L24 the altar: food + incense; Ah-ma holds the envelope out to her, bows and asks; the girl in red stands by the altar
shot("23", "L24", () => T("L24") - 0.3, (u, x) => { TW.mood("inside", "dawn", 0.5); const c = push(HO.cam.altar, u, 0.04), s = TW.home(c, x.t, { dawn: 0.6, env: 0, food: 1, lamps: 0.8 });
  return s.back + G_(c, { X: 1.7, Z: 5.1, dir: -1, bow: 0, glow: 0.8 }, x.t).svg + A_(c, { X: 0.55, Z: 4.55, dir: 1, env: 1, bow: 0.25 + 0.3 * Math.sin(clamp(u / 1.6) * Math.PI), talk: talkAt(x.ln, x.lu) }, x.t) + s.front; });
// 24 L25 she bows back, and is gone
shot("24", "L25", () => T("L25") - 0.05, (u, x) => { TW.mood("inside", "dawn", 0.6); const c = push({ ...HO.cam.altar, x: 1.7, z: 3.0 }, u, 0.04), s = TW.home(c, x.t, { dawn: 0.75, env: 1, food: 1, lamps: 0.7 });
  const bw = ease(clamp((x.lu - at(x, "bowed") + 0.2) / 0.6)), fd = ease(clamp((x.lu - at(x, "gone") + 0.3) / 0.5));   // gone before the cut
  return s.back + G_(c, { X: 1.85, Z: 5.1, dir: -1, bow: bw * (1 - fd * 0.5), fade: fd, glow: 0.8 }, x.t).svg + s.front; });
// 25 L26 the end of the month: closer on the gate; in the breath before the line the pale ones and the red figure walk in
//   through the jade light, then the doors meet on "closed"
shot("25", "L26", () => T("L26") - 0.7, (u, x) => { TW.mood("night"); const c = push({ ...LA.cam.gate, z: 41 }, u, 0.25), g = 1 - ease(clamp((x.lu - at(x, "closed") + 0.6) / 0.7));   // they go through first, the doors meet on "closed" (Sol r2)
  const pass = (Z) => clamp((Z - (LA.gateZ - 1.2)) / 1.2), gh = [[-0.6, 49.4, 2.4], [0.7, 48.9, 2.6], [0.1, 48.3, 2.8]].map(([X, Z0, v]) => { const Z = Z0 + u * v; return { X, Z, a: 0.45 * (1 - pass(Z)) }; });
  const s = TW.lane(c, x.t, { gate: g, table: 0, burner: 0, ghosts: gh.filter((q) => q.a > 0.01) }), gz = 48.3 + u * 3.0;
  return s.back + G_(c, { X: 0.2, Z: gz, dir: 1, fade: 0.2 + 0.8 * pass(gz), glow: 0.5 }, x.t).svg + s.front; });
// 26 L27 today: the old red envelope on his desk
shot("26", "L27", () => T("L27") - 0.15, (u, x) => { TW.mood("modern"); const c = push(RO.cam.close, u, 0.05), s = TW.room(c, x.t, { env: 0 }), ex = 600, ey = 1300 - u * 6;
  return s.back + TW.glowAt(ex, ey, 360, "redg", 0.3) + FLAT(ex, ey, 39 + u, 0.34, { rot: -8, hair: 0.8, hairW: 0.12, shine: 0.5, old: 0.6 }) + s.front; });
// 27 L28 the desk from behind him: one fire on his LEFT shoulder; on "tapped" the pale hand in the red sleeve lands on that
//   shoulder seam, he dips under it, and the flame gutters
shot("27", "L28", () => T("L28") - 0.1, (u, x) => { TW.mood("modern"); const c = push(RO.cam.desk, u, 0.06), s = TW.room(c, x.t, { env: 1 });
  const tp = x.lu - at(x, "tapped"), a = ease(clamp((tp + 0.45) / 0.45)), hit = ease(clamp(tp / 0.25));
  const nr = N_(c, { ...RO.nar, fire: lerp(0.6, 0.35, hit), lean: 18 * hit, dip: hit }, x.t), sl = nr.shoulder.l, k = nr.k;
  return s.back + nr.svg + (a > 0 ? HAND(sl.x + 4 * k - lerp(160, 0, a), sl.y + 2 * k - lerp(90, 0, a), k * 1.2, { rot: 28, sleeve: 110, tap: clamp(tp / 0.3), t: x.t }) : "") + s.front; });

// ---------------------------------------------------------------- timeline
for (const s of SHOTS) { const ln = LINE[s.line]; let a = s.off(); if (a < ln.at) a = Math.max(a, prevEnd(s.line)); s.at = Math.max(0, a); }
SHOTS.sort((a, b) => a.at - b.at);
SHOTS.forEach((s, i) => { s.end = i + 1 < SHOTS.length ? SHOTS[i + 1].at : DUR; });
for (const s of SHOTS) if (s.end - s.at < 0.2) throw new Error("shot too short " + s.id + " " + s.at.toFixed(2) + "-" + s.end.toFixed(2));
export const TIMELINE = SHOTS;
const holdEnd = (i) => Math.min(i + 1 < ORDER.length ? LINE[ORDER[i + 1]].at - 0.02 : 1e9, LINE[ORDER[i]].end + 0.3);
const lineAtTime = (t) => { let k = null; ORDER.forEach((id, i) => { const ln = LINE[id]; if (t >= ln.at - 0.04 && t < holdEnd(i)) k = ln; }); return k; };
// ---------------------------------------------------------------- captions: upper third, centre ~540, off every face and the kelpie's eye
const CAPY = [540, 500, 580, 460, 620, 660, 700, 740, 780, 380, 340];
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
  L.resetIds(); TW.resetIds();
  const s = shotAt(time), ln = LINE[s.line], t = Math.min(time, DUR - 1e-6), u = t - s.at;
  return { body: s.fn(u, { ln, lu: t - ln.at, t }), shot: s.id };
}
export function parts(time) {
  FACES = [];
  const b = bodyAt(time), fcs = FACES.slice();
  const dbg = process.env.DEBUGFACES ? fcs.map((f) => `<circle cx="${n(f.x)}" cy="${n(f.y)}" r="${n(f.r)}" fill="none" stroke="#0f0" stroke-width="3"/>`).join("") : "";
  return { pic: frame(b.body) + dbg, cap: captions(time), shot: b.shot, faces: fcs };
}
export function draw(time) { const p = parts(time); return p.pic + (SUBS.on ? p.cap : "") + "</svg>"; }
