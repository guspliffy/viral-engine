// SomeOnesCrime ep 1: Hinterkaifeck, DRAFT 2. Full-episode board: timeline from the voice files, 32 shots (SHOTS-v2.md), word-by-word captions.
//   node storyboards/series/crime/hinterkaifeck/hk-render.mjs <out.mp4> [--from s --to s] | --stills shots|t1,t2 --dir d
// Builder: every shot follows SHOTS-v2.md; the camera never stops (glide(): smoothstep blended with linear). Interpretations: "READ:".
import { readFileSync, existsSync } from "node:fs";
import { PAL, DEPTH_DEFS, n, lerp, clamp, mix, shade, pp, ell, g, ink, shape, poly, tube, dots, dashRow, setInk, plane, pz, motes } from "../../../../tools/svg2d/lib/oldcel.mjs";
import { mkCam, proj, card, face3, line3, P3, fillP, h2, toCam } from "../../../../tools/svg2d/lib/oldcel3d.mjs";
import * as X from "../../../../tools/svg2d/lib/crime-hk.mjs";
import * as R from "../../../../tools/svg2d/lib/crime-hk-rooms.mjs";
import { align, phrases, captionSvg } from "../../../../tools/svg2d/lib/captions.mjs";
const HK = X.HK;
export const W = 1080, H = 1920, FPS = 30;
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;
const VO = "out/hk-voice", SPEC = JSON.parse(readFileSync("storyboards/series/crime/hinterkaifeck/lines.json", "utf8"));
const KEY = /footsteps|attic|dead|nobody|hatch|weapon|never|alone|none|nothing|gone|barn|smoke|alive|open|flat/i;
const NIGHTBLACK = "#0c0a14";

// ---------------------------------------------------------------- voice: durations + word times (estimate when a take is missing)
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
const GAP = Object.fromEntries(ORDER.map((id) => [id, 0.25]));
GAP.L02 = 0.08; GAP.L03 = 0.08;   // hook done by ~6 s posted
GAP.L08 = GAP.L15 = GAP.L22 = 0.5;   // held beat before the three whispers so they land
GAP.L18 = 1.25;                      // 1.2 s of black after the barn door shuts (S18), no music
{ let prev = null; for (const id of ORDER) { const ln = LINE[id]; ln.at = prev ? prev.at + prev.len + GAP[id] : 0.15; ln.end = ln.at + ln.len; prev = ln; } }
export const LINES_AT = Object.fromEntries(ORDER.map((id) => [id, +LINE[id].at.toFixed(3)]));
const nw = (w) => w.toLowerCase().replace(/[^a-z0-9']/g, "");
// absolute time of word matching re in line id (k-th match), start or end; falls back to 50 % of the line
const wordT = (id, re, k = 0, end = false) => { const ln = LINE[id], xs = ln.words.filter((q) => re.test(nw(q[0]))); const x = xs[k] || xs[0]; return ln.at + (x ? x[end ? 2 : 1] : ln.len * 0.5); };
export const DUR = +(LINE.L31.at + (LINE.L31.words[LINE.L31.words.length - 1][2]) + 0.05).toFixed(2);   // S32: hard cut on "open"
// ---------------------------------------------------------------- tools
const ease = (a) => { a = clamp(a); return a * a * (3 - 2 * a); };
const glide = (a) => { a = clamp(a); return lerp(a, a * a * (3 - 2 * a), 0.6); };   // smoothstep blended with linear: eased, but never stops dead at the end
const lp3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const black = (a) => (a > 0.001 ? `<rect width="1080" height="1920" fill="${NIGHTBLACK}" opacity="${n(clamp(a))}"/>` : "");
const snow = (t, cnt, op = 0.9) => { let s = ""; for (let i = 0; i < cnt; i++) { const x = (h2(i, 1) * 1200 - 60 + 30 * Math.sin(t * 0.9 + i)), y = ((h2(i, 2) * 2100 + t * (90 + 80 * h2(i, 3))) % 2100) - 90; s += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(2 + h2(i, 4) * 4)}" fill="#ffffff" opacity="${n(op * (0.5 + 0.5 * h2(i, 5)))}"/>`; } return s; };
// camera between two presets {C,T,f3} (+ a breath of hand-held drift so even the "still" end moves)
const camAB = (A, B, u, t = 0, ex = 0) => { const e = glide(u), C = lp3(A.C, B.C, e); return mkCam([C[0] + 0.012 * Math.sin(t * 1.3), C[1] + 0.008 * Math.sin(t * 1.7 + 1), C[2] + ex], lp3(A.T, B.T, e), lerp(A.f3, B.f3, e)); };
// camera along several keys (equal time each), eased per segment but joined without stops
const camPath = (keys, u, t = 0) => { const k = clamp(u) * (keys.length - 1), i = Math.min(keys.length - 2, Math.floor(k)); return camAB(keys[i], keys[i + 1], k - i, t); };
const cam = (C, T, f3 = 900) => ({ C, T, f3 });
const glow = (p, r, k, col = "#ffc060") => (p ? `<radialGradient id="gl${Math.round(p[0])}x${Math.round(p[1])}"><stop offset="0" stop-color="${col}" stop-opacity="${n(k)}"/><stop offset="0.45" stop-color="${col}" stop-opacity="${n(k * 0.4)}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient><circle cx="${n(p[0])}" cy="${n(p[1])}" r="${n(r)}" fill="url(#gl${Math.round(p[0])}x${Math.round(p[1])})"/>` : "");
const pl = (svg, x, y, z, o = {}) => plane(svg, { x, y, p: pz(z), r: o.r || 0 }, 1, o);
const rect = (x, y, w, h) => pp(x, y, x + w, y, x + w, y + h, x, y + h);
const sdir = (C, T) => { const d = [T[0] - C[0], T[1] - C[1], T[2] - C[2]], L = Math.hypot(...d); return d.map((v) => v / L); };
// a foreground post / branch sliding across the lens (depth cue: something passes close to the camera)
const fgPost = (u, o = {}) => { const { x0 = -200, x1 = 300, w = 150, col = HK.timberD, y = 0 } = o, x = lerp(x0, x1, glide(u)); return poly(pp(x - w / 2, y - 40, x + w / 2, y - 40, x + w * 0.56, 1960, x - w * 0.56, 1960), col, { seed: o.seed || 9800, w: 4.4 }) + ink(pp(x - w * 0.2, y, x - w * 0.18, 1900), { seed: (o.seed || 9800) + 1, w: 3, col: PAL.red, op: 0.5 }); };
const fgFir = (u, o = {}) => { const { side = 1, seed = 9820 } = o, x = side > 0 ? lerp(1250, 900, glide(u)) : lerp(-170, 180, glide(u)); let s = ""; for (let k = 0; k < 5; k++) { const y = 80 + k * 190, L = 520 - k * 70; s += shape(pp(x, y - 30, x - side * L, y + 90 + 8 * Math.sin(u * 3 + k), x - side * L * 0.6, y + 60, x, y + 130), k % 2 ? HK.forest : shade(HK.forest, 0.12), { seed: seed + k, jit: 6, w: 3.4 }) + dashRow(pp(x - side * L * 0.9, y + 70, x - side * L * 0.2, y + 10), { seed: seed + 9 + k, gap: 26, len: 14, col: HK.snow, op: 0.95, tw: 4 }); } return s + poly(pp(x - 14, -40, x + 14, -40, x + 12, 1000, x - 12, 1000), HK.timberD, { seed: seed + 20, w: 3 }); };
// loose straws sweeping across the lens (hiding spot)
const strawPass = (u, k = 1) => { let q = ""; for (let i = 0; i < 12; i++) { const ph = (i * 0.137 + glide(u) * 0.6), x0 = 1250 - 1500 * ((ph * 1.3) % 1) + 80 * h2(i, 3), y0 = 300 + 1500 * h2(i, 1), a = -0.5 + 1.0 * h2(i, 2), L = 520 + 600 * h2(i, 4); q += ink(pp(x0, y0, x0 + Math.cos(a) * L * 0.5, y0 + Math.sin(a) * L * 0.5 - 40, x0 + Math.cos(a) * L, y0 + Math.sin(a) * L), { w: 14 + 16 * h2(i, 5), col: h2(i, 6) < 0.5 ? "#6e4e22" : HK.hayD, taper: 0.3 }); } return `<g opacity="${n(k)}">${q}</g>`; };
const dustFall = (t, y0, y1, cnt, x0 = 100, x1 = 980) => { let s = ""; for (let i = 0; i < cnt; i++) { const x = x0 + h2(i, 1) * (x1 - x0), y = y0 + ((t * (120 + 80 * h2(i, 2)) + h2(i, 3) * (y1 - y0)) % (y1 - y0)); s += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(2 + h2(i, 4) * 3)}" fill="#f2e6c8" opacity="0.85"/>`; } return s; };

// own boot prints (the lib's trail runs behind the house; ours come from the front field)
function prints(K, a, b, o = {}) {
  const { step = 0.75, upto = 1, seed = 6300 } = o, len = Math.hypot(b[0] - a[0], b[2] - a[2]), N = Math.floor(len / step * upto), dx = (b[0] - a[0]) / len, dz = (b[2] - a[2]) / len; let s = "";
  for (let i = 0; i < N; i++) { const u = i * step, side = i % 2 ? 0.17 : -0.17, cx = a[0] + dx * u - dz * side, cz = a[2] + dz * u + dx * side, fx = dx, fz = dz, rx = -dz, rz = dx;
    const q = (f, r) => [cx + fx * f + rx * r, 0.006, cz + fz * f + rz * r];
    s += face3(K, [q(-0.17, -0.08), q(-0.17, 0.08), q(0.04, 0.1), q(0.17, 0.06), q(0.17, -0.07), q(0.02, -0.09)], i % 3 ? HK.snowD : shade(HK.snowD, 0.2), { seed: seed + i, w: 2.6 }); }
  return s;
}
const DOOR = X.FARM.door, BARND = X.FARM.barnDoor;
const firCard = (seed) => { let q = ""; for (let k = 0; k < 4; k++) { const y0 = -k * 190, w = 300 - k * 60, c = k % 2 ? HK.forest : shade(HK.forest, 0.15); q += shape(pp(-w, y0, 0, y0 - 300, w, y0, w * 0.6, y0 + 10, 0, y0 - 20, -w * 0.6, y0 + 10), c, { seed: seed + k, jit: 8, w: 3 }) + dashRow(pp(-w * 0.8, y0 - 6, -w * 0.2, y0 - 40), { seed: seed + 5 + k, gap: 28, len: 14, col: HK.snow, op: 0.9, tw: 4 }); } return q + shape(pp(-24, 0, 24, 0, 24, 60, -24, 60), HK.timberD, { seed: seed + 9, w: 2.6 }); };
// the front field's tree line (z -24..-34) so a camera looking away from the house sees a forest, not a void
const frontTrees = Array.from({ length: 22 }, (_, i) => ({ pos: [-34 + i * 3.9 + 1.5 * h2(i, 3), 0, -26 - 6 * h2(i, 4)], mpp: 0.012 + 0.004 * h2(i, 5), build: () => firCard(12400 + i * 11) }));
const FARM_T = { prints: 0, extra: frontTrees };
// the farm at night: lit windows, snow, smoke on request
const farmNight = (K, t, o = {}) => X.setFarm(K, t, { night: 1, prints: 0, extra: frontTrees, ...o });
// the first/last-second bed shaking: boards sag in steps (4 steps ~0.6 s apart), dust from every gap
const SPOTS = [[0.2, 2.7], [-0.35, 2.5], [0.42, 2.62], [-0.05, 2.78], [0.3, 1.5]];
const stepAmt = (t, ts, peak) => { const d = t - ts; if (d < 0) return 0; return peak * Math.min(1, d / 0.1) * Math.exp(-Math.max(0, d - 0.1) / 0.4) + 0.025 * Math.min(1, d / 0.1); };
const bedBends = (t, t0, gap = 0.6, base = 0.07) => SPOTS.slice(0, 4).map(([x, z], i) => ({ x, z, r: 0.32, amt: stepAmt(t, t0 + i * gap, [0.13, 0.11, 0.14, 0.12][i]) + (i === 0 ? base * (1 - clamp((t - t0) / 0.3)) : 0) }));
const camR = (K) => R.mkCam(K.C, K.T, K.f3);

// ---------------------------------------------------------------- shots. fn(c) -> svg body (c.t abs, c.u since shot, c.d shot length, c.p 0..1 progress)
const SHOTS = [];
const shot = (id, first, last, fn, o = {}) => SHOTS.push({ id, first, last, fn, ...o });
const BR = R.BEDROOM, ST = R.STUBE, HL = R.HALL, BN = R.BARN, SH = R.SHED, LF = R.LOFT, STR = R.STAIRS, PO = R.POLICE;
const andreasLamp = (c, o = {}) => X.andreas({ arms: ["down", "lampUp"], flick: c.t, e: { look: [0.3, -0.4], lit: 1, mouth: "tight", brow: -0.5 }, ...o });

// S1 (L01) frame 0: pillow height, looking up the ceiling boards; four steps bend them, dust streams, both faces wide-eyed at the bottom
shot("S1", "L01", "L01", (c) => {
  const p = c.u / c.d, K = camAB(cam([0.3, 1.25, 1.9], [0.12, 1.66, 3.9], 900), cam([0.16, 1.3, 2.4], [0.06, 1.9, 3.9], 880), p, c.t);
  return R.bedroom3(K, c.t, { bend: bedBends(c.t, 0.3), dust: 1, grip: 1 });
}, { capY: 330 });
// S2 (L02) deep in the hay, straws pass the lens; Andreas's lamp + face rise through the hatch
shot("S2", "L02", "L02", (c) => {
  const p = c.u / c.d, K = camAB(cam([-0.7, 0.8, 1.9], [0.85, 0.5, 0.0], 950), cam([-0.45, 0.85, 1.5], [0.85, 0.65, 0.0], 950), p, c.t), y = lerp(-1.0, -0.2, glide(p));
  return R.loft3(K, c.t, { hatch: true, hollows: 1, lamp: { pos: [0.85, 0.5 + y + 0.8, 0.0], k: 1.3, card: false }, riser: { pos: [0.85, y, 0.05], build: () => andreasLamp(c) } }) + strawPass(p, 1);
}, { capY: 330 });
// S3 (L03) crane up and back over the hay: the lamp sweeps; the man-length hollow in the foreground, he does not see it
shot("S3", "L03", "L03", (c) => {
  const p = c.u / c.d, K = camAB(cam([-0.1, 0.8, 6.3], [0.85, 0.8, 0.0], 950), cam([-0.9, 1.9, 7.4], [0.6, 0.5, 1.0], 900), p, c.t), sw = Math.sin(c.u * 2.4);
  return R.loft3(K, c.t, { hatch: true, hollows: 1, lamp: { pos: [0.85 + 0.5 * sw, 1.1, 0.3], k: 1.3, card: false }, riser: { pos: [0.85, -0.25, 0.1], build: () => andreasLamp(c, { back: false }) } }) + (p < 0.3 ? strawPass(1 - p * 3, 0.6) : "");
}, { capY: 330 });
// S4 (L04) up the roof boards into the slit of grey light; on "everything" the gap fills the frame and shows the yard
shot("S4", "L04", "L04", (c) => {
  const p = c.u / c.d, cut = (wordT("L04", /^everything$/, 0) - 0.3 - c.at) / c.d;
  if (p < cut) { const q = p / cut, K = camAB(cam([-0.5, 0.6, 1.8], [1.2, 1.4, 3.4], 950), cam([0.85, 1.35, 3.55], [1.66, 1.78, 4.33], 950), q, c.t); return R.loft3(K, c.t, { hollows: 1 }); }
  const q = (p - cut) / (1 - cut);
  return R.tileGapView(c.t, { push: lerp(0.55, 1, glide(q)), look: [1.5, 0, -12], night: 0, prints: 1, drift: q });
}, { capY: 330 });
// S5 (L05) out through the gap: big crane over the snowy roof, descending to the wide of the farm + black forest
shot("S5", "L05", "L05", (c) => {
  const p = c.u / c.d, K = camPath([cam([6.0, 6.35, 2.3], [5, 4, -14], 1000), cam([2.5, 16, -16], [7, 3, 4], 1000), cam([-7, 2.4, -30], [9, 3.2, 4], 1000)], p, c.t);
  return X.setFarm(K, c.t, { prints: 0, smoke: 0, extra: frontTrees });
}, { capY: 330 });
// S6 (L06a) glide along the table at child height from the head of the table: Andreas, wife, Viktoria, one per name
shot("S6", "L06", "L06", (c) => {
  const p = c.u / c.d, K = camAB(cam([2.2, 0.98, 1.5], [1.6, 1.15, 3.9], 850), cam([0.9, 1.0, 1.55], [0.5, 1.2, 3.8], 850), p, c.t);
  return R.stube3(K, c.t, {});
}, { capY: 330 });
// S7 (L06b) glide on down to Cäzilia and Josef, tilt up to the ceiling: a thread of dust falls into the soup
shot("S7", "L06", "L06", (c) => {
  const p = c.u / c.d, K = camPath([cam([0.7, 0.98, 1.6], [0.1, 1.05, 3.6], 900), cam([0.25, 1.0, 1.85], [0.35, 1.3, 3.15], 850), cam([0.3, 1.1, 2.0], [0.62, 1.75, 3.08], 800)], p, c.t);
  return R.stube3(K, c.t, { dust: 1 });
}, { capY: 330, start: () => wordT("L06", /zilia/, 0) - 0.4 });
// S8 (L07) ground level, skimming along the boot prints from the forest edge to the shed door, which stands ajar, black inside
const TR0 = [9, 0, -27], TRE = [16.0, 0, -0.9];
shot("S8", "L07", "L07", (c) => {
  const p = c.u / c.d, cut = 0.62, dir = sdir(TR0, TRE);
  let K;
  if (p < cut) { const s = lerp(1, 21, glide(p / cut)), C = [TR0[0] + dir[0] * s + dir[2] * 0.55, 0.32, TR0[2] + dir[2] * s - dir[0] * 0.55]; K = mkCam(C, [C[0] + dir[0] * 6 - dir[2] * 0.3, 0.45, C[2] + dir[2] * 6 + dir[0] * 0.3], 1000); }
  else K = camAB(cam([16.2, 0.45, -5.2], [16.5, 1.3, 0], 950), cam([16.5, 0.62, -2.7], [16.5, 1.3, 0], 950), (p - cut) / (1 - cut), c.t);
  return X.setFarm(K, c.t, { prints: 0, barnOpen: 0.3, extra: frontTrees }) + prints(K, TR0, TRE);
}, { capY: 330 });
// S9 (L08) swing around 180 at ground level: behind the house the snow is unmarked, no prints going back
shot("S9", "L08", "L08", (c) => {
  const p = c.u / c.d, e = glide(p), C = [lerp(15.2, 14.4, e), 0.5, -2.8], a0 = Math.atan2(16.4 - C[0], 0 - C[2]), a1 = Math.atan2(-6, -30), a = lerp(a0, a1 - 2 * Math.PI * 0 + 0, e), R_ = 12;
  const T = [C[0] + Math.sin(a) * R_, lerp(1.0, 0.5, e), C[2] + Math.cos(a) * R_], K = mkCam(C, T, 950);
  return X.setFarm(K, c.t, { prints: 0, barnOpen: 0.3, extra: frontTrees }) + prints(K, TR0, TRE, { seed: 6300 }) + fgPost(p, { x0: 1250, x1: 950, w: 140, seed: 9850 });
}, { capY: 330, start: () => LINE.L08.at - 0.55 });
// S10 (L09) glide past the key board (an empty hook still swinging), whip down the hall to the shed door: the broken padlock
shot("S10", "L09", "L09", (c) => {
  const p = c.u / c.d, w = wordT("L09", /^someone$/, 0) - 0.2, q = (c.t - c.at) / (w - c.at), swing = 20 * Math.cos(c.u * 7) * Math.exp(-c.u * 0.7);
  const K = c.t < w ? camAB(cam([-0.2, 1.5, -0.2], [-0.95, 1.42, 0.6], 900), cam([-0.45, 1.5, 0.75], [-0.95, 1.45, 1.4], 900), q, c.t) : camAB(cam([0.0, 1.3, 3.8], [0.1, 1.15, 7.0], 950), cam([0.05, 1.15, 5.95], [0.3, 1.06, 6.96], 1000), (c.t - w) / (c.end - w), c.t);
  return R.hallway3(K, c.t, { swing });
}, { capY: 330 });
// S11 (L10) closer than shot 1: the boards bend right above the bed, the wife grips the quilt, Andreas stares
shot("S11", "L10", "L10", (c) => {
  const p = c.u / c.d, K = camAB(cam([0.1, 1.05, 2.25], [0.05, 1.95, 3.9], 800), cam([0.1, 1.1, 2.55], [0.05, 1.95, 3.8], 800), p, c.t);
  return R.bedroom3(K, c.t, { bend: bedBends(c.t, wordT("L10", /^footsteps$/, 0) - 0.05, 0.55, 0.04), dust: 1, grip: 1, andreas: { look: [0, 0.3], lid: 0 } });
}, { capY: 330 });
// S12 (L11) orbit around Andreas and two neighbours in the lane: he shakes his head, a hand up: no
shot("S12", "L11", "L11", (c) => {
  const p = c.u / c.d, a = lerp(-0.5, 0.45, glide(p)), ctr = [6.0, 1.3, -4.5], K = mkCam([ctr[0] + Math.sin(a) * 4.6, 1.3, ctr[2] - Math.cos(a) * 4.6 + 0.0], [ctr[0], 1.35, ctr[2]], 1000);
  const sh = Math.sin(c.u * 8) * 7 * clamp(1 - Math.abs(p - 0.55) * 1.6), head = g(X.andreasHead({ mouth: "tight", look: [0.2, 0] }), { r: sh });
  const list = [{ pos: [6.0, 0, -4.5], mpp: 0.0027, build: () => X.andreas({ arms: ["down", "reach"], head, e: {} }) }, { pos: [7.7, 0, -4.1], mpp: 0.0027, build: () => X.neighbour({ arms: ["reach", "down"], e: { look: [-0.6, 0], mouth: "line" } }) }, { pos: [4.5, 0, -4.2], mpp: 0.0027, build: () => X.neighbour({ arms: ["down", "down"], ho: { seed: 4720, beard: "#7a6a58", cap: "#3a4a44" }, e: { look: [0.6, 0] } }) }];
  return X.setFarm(K, c.t, { prints: 0, extra: [...frontTrees, ...list.map((e) => ({ ...e }))] }) + fgFir(p, { side: 1 });
}, { capY: 330 });
// S13 (L12) push to Andreas at the window, looking out at the dark yard
shot("S13", "L12", "L12", (c) => {
  const p = c.u / c.d, K = camAB(cam([-0.2, 1.45, 0.4], [-2.2, 1.4, 2.0], 950), cam([-1.0, 1.5, 1.25], [-2.2, 1.45, 1.95], 950), p, c.t);
  return R.bedroom3(K, c.t, { extra: [{ pos: [-1.55, 0, 1.95], mpp: 0.0026, build: () => X.andreas({ arms: ["down", "down"], back: true, noHat: true, e: {} }) }] });
}, { capY: 330 });
// S14 (L13) track backward ahead of Maria (suitcase) and her sister crossing the yard; Maria looks up at the house
shot("S14", "L13", "L13", (c) => {
  const p = c.u / c.d, e = glide(p), x = lerp(14.5, 6.5, e), Cx = x + 4.6, K = mkCam([Cx, 1.25, -8.2], [Cx - 3.2, 1.35, -3.8], 1000), ph = (x * 0.9) % 1;
  const list = [{ pos: [x, 0, -4.2], mpp: 0.0026, build: () => X.newMaid({ walk: ph, e: { look: [0.2, -0.9], mouth: "line" } }) }, { pos: [x + 1.3, 0, -4.5], mpp: 0.0026, build: () => X.franziska({ walk: (ph + 0.5) % 1, arms: ["down", "down"], e: { look: [-0.4, 0] } }) }];
  return X.setFarm(K, c.t, { prints: 0, extra: [...frontTrees, ...list] }) + fgPost(p, { x0: -120, x1: 150, w: 90, seed: 9860 });
}, { capY: 330 });
// S15 (L14) low orbit at the threshold: sister walks away, Maria calls her back, a wave; then crane up the house wall to the two shifted tiles
shot("S15", "L14", "L14", (c) => {
  const p = c.u / c.d, cut = 0.56;
  if (p < cut) {
    const q = p / cut, a = lerp(-0.9, 0.3, glide(q)), ctr = [4.3, 1.1, -1.4], K = mkCam([ctr[0] + Math.sin(a) * 3.3, 0.7, ctr[2] - Math.cos(a) * 3.3], ctr, 950), sx = lerp(3.3, -0.5, q), sz = lerp(-2.2, -6.5, q);
    const list = [{ pos: [4.2, 0, -1.5], mpp: 0.0026, build: () => X.newMaid({ arms: [q > 0.45 ? "reach" : "down", "case"], e: { look: [-0.6, 0], mouth: q > 0.45 ? "open" : "line" } }) }, { pos: [sx, 0, sz], mpp: 0.0026, build: () => X.franziska({ back: true, walk: (q * 3) % 1, arms: ["down", "down"] }) }];
    return X.setFarm(K, c.t, { prints: 0, extra: [...frontTrees, ...list] });
  }
  const q = (p - cut) / (1 - cut), K = camAB(cam([6.4, 1.3, -6.5], [5.2, 2.2, 0], 900), cam([6.1, 7.4, -8.5], [6.0, 5.6, 2.4], 900), q, c.t);
  return X.setFarm(K, c.t, { prints: 0, extra: frontTrees });
}, { capY: 330 });
// S16 (L15) through the slit at dusk: the yard is empty, Maria's suitcase prints lead in; slow drift
shot("S16", "L15", "L15", (c) => {
  const p = c.u / c.d;
  return R.tileGapView(c.t, { push: lerp(0.65, 0.85, glide(p)), look: [lerp(2.5, 5.5, glide(p)), 0, -8], night: 0, prints: 1, drift: p, dusk: 1, over: (K) => prints(K, [-3, 0, -25], [3.5, 0, -2.8], { seed: 6300 }) });
}, { capY: 330, start: () => LINE.L15.at - 0.5 });
// S17 (L16) from deep in the barn behind the hay, slowly toward the door; a lantern crosses the snow, the door opens, Viktoria steps in (silhouette)
shot("S17", "L16", "L16", (c) => {
  const p = c.u / c.d, K = camAB(cam([1.7, 1.1, 0.2], [0.2, 1.4, 10], 900), cam([1.5, 1.25, 4.6], [0.1, 1.4, 10], 900), p, c.t), doorT = ease((p - 0.32) / 0.3), lz = lerp(14, 10.1, ease((p - 0.1) / 0.5)), vz = lerp(11.0, 9.3, ease((p - 0.55) / 0.35));
  const extra = p > 0.5 ? [{ pos: [-0.1, 0, vz], mpp: 0.0052, k: 0.6, build: () => X.viktoria({ arms: ["down", "lantern"], back: true, sh: true, flick: c.t }) }] : [];
  return R.barn3(K, c.t, { door: doorT, lantern: [0.2, 1.0, p > 0.5 ? vz - 0.3 : lz], fgHay: [[1.3, 0.5 + 3 * p, 0.35]], extra });
}, { capY: 330 });
// S18 (L17) the door swings shut toward the camera; black (1.2 s) after the last word
shot("S18", "L17", "L17", (c) => {
  const p = c.u / c.d, shut = ease((c.t - c.at) / Math.max(0.6, LINE.L17.len - 0.3)), K = camAB(cam([1.5, 1.25, 4.7], [0.1, 1.4, 10], 900), cam([1.2, 1.3, 6.2], [0.05, 1.4, 10], 900), p, c.t);
  return R.barn3(K, c.t, { door: 0.85 * (1 - shut), lantern: [0.1, 1.0, 9.4 + 0.5 * shut] }) + black((c.t - (LINE.L17.end - 0.1)) / 0.28);
}, { capY: 330, start: () => LINE.L17.at - 0.15, endAt: () => LINE.L18.at - 0.05 });
// S19 (L18) out of black: slow orbit around the dark farm, snow falling
shot("S19", "L18", "L18", (c) => {
  const p = c.u / c.d, a = lerp(-0.2, 0.75, glide(p)), ctr = [12, 2, 4], K = mkCam([ctr[0] + Math.sin(a) * 34, 3.2, ctr[2] - Math.cos(a) * 34], ctr, 1000);
  return farmNight(K, c.t, {}) + X.nightGrade([], 0.5) + snow(c.t, 70) + fgFir(p, { side: -1, seed: 9880 }) + black(1 - c.u / 0.4);
}, { capY: 330, start: () => LINE.L18.at - 0.05 });
// S20 (L19) crane up the roof to the chimney, smoke warm-lit; pan to the forest edge where a lamp flashes between two trunks
shot("S20", "L19", "L19", (c) => {
  const p = c.u / c.d, cut = 0.5, lt = wordT("L19", /^light$/, 0) - 0.1;
  if (p < cut) { const K = camAB(cam([-6, 1.4, -13], [3.5, 3.5, 5], 1000), cam([-3.5, 9.6, -10], [3.2, 7.3, 5], 1000), p / cut, c.t); return farmNight(K, c.t, { smoke: 1 }) + X.nightGrade([], 0.5) + snow(c.t, 30, 0.6) + fgFir((p / cut), { side: 1, seed: 9900 }); }
  const q = (p - cut) / (1 - cut), K = camAB(cam([-7, 1.5, -9], [2, 4.5, 6], 1000), cam([-8, 1.4, -6], [-14.5, 3.0, 34], 1000), q, c.t), lamp = proj(K, [-14.2, 1.3, 31.5]), fl = clamp(1 - Math.abs(c.t - lt - 0.25) / 0.35);
  return farmNight(K, c.t, { smoke: 1 }) + X.nightGrade([lamp && fl > 0.05 ? { x: lamp[0], y: lamp[1], r: 380, k: fl } : null].filter(Boolean), 0.5) + (lamp && fl > 0.05 ? glow(lamp, 150, fl) + `<circle cx="${n(lamp[0])}" cy="${n(lamp[1])}" r="${n(13 * fl)}" fill="#fff4c8"/>` : "") + snow(c.t, 30, 0.6);
}, { capY: 330 });
// S21 (L20) past two coffee sellers knocking at the door (backs), through the window into the dark kitchen: the oven door stands open, embers glow
shot("S21", "L20", "L20", (c) => {
  const p = c.u / c.d, cut = 0.5;
  if (p < cut) {
    const q = p / cut, K = camAB(cam([1.0, 1.3, -4.4], [4.4, 1.3, 0], 950), cam([3.2, 1.35, -2.9], [4.6, 1.3, 0], 950), q, c.t), kn = Math.sin(c.u * 9) * 0.5 + 0.5;
    const list = [{ pos: [3.7, 0, -1.4], mpp: 0.0027, build: () => X.franziska({ back: true, arms: [kn > 0.5 ? "reach" : "down", "down"] }) }, { pos: [4.9, 0, -1.5], mpp: 0.0027, build: () => X.neighbour({ back: true, arms: ["down", "down"], head: X.neighbourHead({ back: true }) }) }];
    return X.setFarm(K, c.t, { prints: 0, extra: [...frontTrees, ...list] }) + fgPost(q, { x0: 1220, x1: 900, w: 110, seed: 9890 });
  }
  const q = (p - cut) / (1 - cut), K = camAB(cam([4.6, 1.45, 1.4], [-1.55, 0.75, 3.55], 900), cam([2.3, 1.4, 2.0], [-1.55, 0.7, 3.55], 880), q, c.t);
  return R.stube3(K, c.t, { ovenOpen: 1, lamp: 0, day: 1, family: false });
}, { capY: 330 });
// S22 (L21) past the mechanic's hands at the motor, he whistles; daylight from the door, tools
shot("S22", "L21", "L21", (c) => {
  const p = c.u / c.d, cut = 0.5, ex = { pos: [1.45, 0, -0.55] };
  if (p < cut) { const K = camAB(cam([0.2, 1.35, -1.9], [2.2, 1.1, -0.6], 950), cam([0.9, 1.3, -1.6], [2.4, 1.1, -0.55], 950), p / cut, c.t); return R.shed3(K, c.t, { mechanic: { pos: ex.pos, arms: ["reach", "hold"], e: { mouth: "o" } } }); }
  const K = camAB(cam([2.55, 1.35, 1.6], [-1.3, 1.0, -1.3], 900), cam([2.2, 1.45, 0.9], [-1.4, 1.0, -1.1], 900), (p - cut) / (1 - cut), c.t);
  return R.shed3(K, c.t, { mechanic: { pos: ex.pos, flip: -1, e: { mouth: "o" } } });
}, { capY: 330 });
// S23 (L22) crane up behind him to the loft: straw hanging over the edge into the dark; he never looks up (he stays in frame below)
shot("S23", "L22", "L22", (c) => {
  const p = c.u / c.d, K = camAB(cam([0.4, 1.3, -1.9], [1.0, 1.3, 0.1], 720), cam([0.6, 1.9, -1.9], [0.8, 2.55, 0.8], 700), p, c.t);
  return R.shed3(K, c.t, { mechanic: { pos: [1.2, 0, 0.1], back: true, arms: ["reach", "hold"] } });
}, { capY: 330, start: () => LINE.L22.at - 0.5 });
// S24 (L23) orbit behind three neighbours at the barn door (backs); then their faces, lantern light, hay; a doorpost wipe into the empty house passage
const nb = (k, o = {}) => () => X.neighbour({ arms: ["down", "down"], ho: [{ seed: 4750, beard: "#4a3430", cap: "#4f4a40" }, { seed: 4720, beard: "#7a6a58", cap: "#3a4a44" }, { seed: 4730, beard: "#2e2a2a", cap: "#5a4a3a" }][k], ...o });
shot("S24", "L23", "L23", (c) => {
  const p = c.u / c.d, c1 = 0.34, c2 = 0.68;
  if (p < c1) {
    const q = p / c1, a = lerp(-0.7, 0.4, glide(q)), ctr = [BARND[0], 1.3, -2.4], K = mkCam([ctr[0] + Math.sin(a) * 4.2, 1.45, ctr[2] - Math.cos(a) * 4.2], [BARND[0], 1.4, 0], 950);
    const bk = (k) => () => X.neighbour({ back: true, arms: ["down", "down"], head: X.neighbourHead({ back: true }) });
    return X.setFarm(K, c.t, { prints: 0, barnOpen: 0.5, extra: [...frontTrees, ...[15.2, 16.5, 17.8].map((x, k) => ({ pos: [x, 0, -2.4 + 0.2 * k], mpp: 0.0027, build: bk(k) }))] });
  }
  if (p < c2) {
    const q = (p - c1) / (c2 - c1), K = camAB(cam([-0.4, 1.35, 5.4], [0, 1.45, 10], 900), cam([0.4, 1.4, 6.3], [0, 1.45, 10], 900), q, c.t), sk = [{ e: { mouth: "o", shock: 1, look: [0.3, 0.3] } }, { e: { mouth: "o", shock: 1, look: [-0.2, 0.4] } }, { e: { mouth: "tight", shock: 1, brow: -0.8, look: [0, 0.2] } }];
    return R.barn3(K, c.t, { door: 1, lantern: [0.5, 1.0, 9.3], fgHay: [[1.4, 0.4 + 2 * q, 0.5], [-1.5, 1.2 + 2 * q, 0.4]], extra: [-1.1, 0.1, 1.2].map((x, k) => ({ pos: [x, 0, 9.65 - 0.15 * k], mpp: 0.0028, k: 0.9, build: nb(k, sk[k]) })) });
  }
  const q = (p - c2) / (1 - c2), K = camAB(cam([0.05, 1.35, -1.9], [0.0, 1.15, 7.0], 950), cam([0.05, 1.35, 0.9], [0.0, 1.15, 7.0], 950), q, c.t);
  return R.hallway3(K, c.t, { swing: 6 });
}, { capY: 330, wipes: [0.34, 0.68] });
// S25 (L24) climb the ladder with the camera into the loft: the gendarme's lamp ahead
shot("S25", "L24", "L24", (c) => {
  const p = c.u / c.d, K = camPath([cam([-1.35, 0.8, -0.35], [-1.3, 1.8, 1.4], 880), cam([-1.35, 2.2, 0.35], [-1.0, 2.9, 2.2], 880), cam([-1.0, 3.15, 1.2], [0.5, 3.0, 4.2], 900)], p, c.t), lampP = [0.5, 3.35, 3.7];
  return R.shed3(K, c.t, { loftHollow: 0.5, lamp: { pos: [0.4, 3.4, 3.4], k: 1.5 }, night: 0.1, extra: [{ pos: [0.5, 2.8, 3.7], mpp: 0.0026, build: () => X.gendarme({ back: true, arms: ["down", "lampUp"], flick: c.t }) }] }) + glow(proj(K, lampP), 330, 0.5);
}, { capY: 330 });
// S26 (L25) glide low over the straw: the hollows come into view one at a time
shot("S26", "L25", "L25", (c) => {
  const p = c.u / c.d, K = camAB(cam([0.3, 0.8, 0.2], [-0.7, 0.35, 5.0], 950), cam([-0.2, 0.75, 4.9], [0.2, 0.3, 9.5], 950), p, c.t), lp = [0.6, 1.25, 8.4];
  return R.loft3(K, c.t, { hollows: 1, lamp: { pos: lp, k: 1.3 }, extra: [{ pos: [0.75, 0, 8.6], mpp: 0.0021, build: () => X.gendarme({ arms: ["down", "lampUp"], back: true, flick: c.t }) }] });
}, { capY: 330 });
// S27 (L26) glide to the slit and push through: the whole yard, the threshold where Maria said goodbye
shot("S27", "L26", "L26", (c) => {
  const p = c.u / c.d, cut = 0.4;
  if (p < cut) { const K = camAB(cam([0.3, 1.0, 1.3], [1.6, 1.7, 4.0], 950), cam([0.9, 1.4, 3.65], [1.66, 1.78, 4.33], 950), p / cut, c.t); return R.loft3(K, c.t, { hollows: 1 }); }
  const q = (p - cut) / (1 - cut);
  return R.tileGapView(c.t, { push: lerp(0.4, 1, glide(q)), look: [3.5, 0, -10], night: 0, prints: 1, drift: q });
}, { capY: 330 });
// S28 (L27) glide along a wall of pinned portraits, lamp-lit
shot("S28", "L27", "L27", (c) => {
  const p = c.u / c.d, K = camPath([PO.cams.glide0, PO.cams.glide1, cam([1.9, 1.62, 1.3], [1.3, 1.6, 3.0], 950)], p, c.t);
  return R.policeWall3(K, c.t, {});
}, { capY: 330 });
// S29 (L28) the tile edge match-cuts to a stair-ceiling board being prised off; push into the cavity: daylight reaches the wrapped handle
shot("S29", "L28", "L28", (c) => {
  const p = c.u / c.d, K = camPath([STR.cams.up, STR.cams.side, STR.cams.push], p, c.t), ed = clamp(1 - c.u / 0.3);
  return R.stairs3(K, c.t, { open: ease((p - 0.15) / 0.5) }) + (ed > 0 ? `<g opacity="${n(ed)}">${poly(pp(-60, -60, 1140, -60, 1140, 760 + 500 * (1 - ed), -60, 820 + 500 * (1 - ed)), "#432420", { seed: 9900, w: 5 })}</g>` : "");
}, { capY: 330 });
// S30 (L29) the empty field where the farm stood: slow crane down, forest behind
const emptyField = (K, t) => {
  let s = `<linearGradient id="efk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${HK.skyDawn}"/><stop offset="1" stop-color="${HK.skyDawnLo}"/></linearGradient><rect width="1080" height="1920" fill="url(#efk)"/>`;
  s += face3(K, [[-300, 0, -200], [300, 0, -200], [300, 0, 300], [-300, 0, 300]], HK.snow, { seed: 6100, line: false });
  for (let i = 0; i < 60; i++) { const x = -60 + h2(i, 4) * 120 - 40, z = -20 + h2(i, 5) * 60; s += line3(K, [x, 0, z], [x + 1.4 + h2(i, 6), 0, z + 0.05], { seed: 6110 + i, w: 2.4, col: HK.snowD, op: 0.7 }); }
  const cs = X.forestCards(K, t, {}).sort((a, b) => b.z - a.z); return s + cs.map((c) => c.svg).join("");
};
shot("S30", "L29", "L29", (c) => {
  const p = c.u / c.d, K = camAB(cam([-26, 14, -20], [-24, 2.5, 30], 1000), cam([-25, 2.1, -4], [-24, 2.2, 32], 1000), p, c.t);
  return emptyField(K, c.t) + snow(c.t, 24, 0.55);
}, { capY: 330 });
// S31 (L30) pillow height again: the narrator's ceiling, a smoke detector, a soft step-dust
shot("S31", "L30", "L30", (c) => {
  const p = c.u / c.d, K = camAB(cam([-0.3, 0.95, 1.4], [0.25, 1.9, 3.3], 900), cam([0.15, 1.2, 2.3], [0.4, 2.4, 2.9], 900), p, c.t);
  return R.bedroom3(K, c.t, { modern: true, dust: clamp(0.3 + 0.7 * ease((c.t - wordT("L30", /^footsteps$/, 0)) / 0.3)), grip: 0 });
}, { capY: 330 });
// S32 (L31) slow glide down the modern hallway to the hatch: open and black. Hard cut on "open".
shot("S32", "L31", "L31", (c) => {
  const p = c.u / c.d, e = glide(p), K = mkCam([0.0, lerp(1.2, 1.4, e), lerp(-1.6, -0.1, e)], [0.0, 2.6, 0.9], 1250, [0, 0, 1]);
  return X.setHatch(K, c.t, { modern: true, open: 1 }) + X.nightGrade([{ x: 540, y: 2150, r: 700, k: 0.5 }], 0.8);
}, { capY: 330 });

// captions in short phrases (max 4 words, break after , . ? ! ...) so every phrase shows at house size
function autoCap(text) { const w = text.split(/\s+/), out = []; let cur = []; for (const x of w) { cur.push(x); if (cur.length >= 4 || /[,.?!]$/.test(x)) { out.push(cur.join(" ")); cur = []; } } if (cur.length) out.push(cur.join(" ")); return out.join("|"); }
// ---------------------------------------------------------------- timeline
SHOTS.forEach((s, i) => { s.at = i === 0 ? 0 : s.start ? s.start() : LINE[s.first].at - 0.15; });
SHOTS.forEach((s, i) => { s.end = i + 1 < SHOTS.length ? SHOTS[i + 1].at : DUR; s.d = s.end - s.at; });
export const TIMELINE = SHOTS.map(({ id, first, last, at, end, capY }) => ({ id, first, last, at, end, capY }));
const shotAt = (t) => { let s = SHOTS[0]; for (const q of SHOTS) if (t >= q.at) s = q; return s; };
// a big doorpost passes the lens: the cut inside a shot hides behind it
const wipe = (s, t) => { let o = ""; for (const w of s.wipes || []) { const d = t - (s.at + w * s.d); if (Math.abs(d) < 0.2) { const x = lerp(1500, -420, (d + 0.2) / 0.4); o += poly(pp(x - 360, -60, x + 360, -60, x + 400, 1980, x - 400, 1980), HK.timberD, { seed: 9910, w: 5 }) + ink(pp(x - 150, 0, x - 140, 1900), { seed: 9911, w: 4, col: PAL.red, op: 0.5 }) + ink(pp(x + 120, 0, x + 130, 1900), { seed: 9912, w: 4, col: PAL.red, op: 0.5 }); } } return o; };

// ---------------------------------------------------------------- captions: upper third, word by word
const OPT = { key: KEY, keyColor: "#ffc04a", maxFs: 74, width: 940, wrapAt: 19, reveal: true };
const lineAtTime = (t) => { let k = null; ORDER.forEach((id, i) => { const ln = LINE[id]; const nxt = i + 1 < ORDER.length ? LINE[ORDER[i + 1]].at - 0.02 : 1e9; if (t >= ln.at - 0.04 && t < Math.min(nxt, ln.end + 0.3)) k = ln; }); return k; };
function captions(t, y) {
  const ln = lineAtTime(t); if (!ln) return "";
  const u = t - ln.at; let pi = -1; for (let i = 0; i < ln.phrases.length; i++) if (u >= ln.phrases[i].at - 0.04) pi = i;
  return pi < 0 ? "" : captionSvg(ln.phrases, u, { ...OPT, y });
}
const frame = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${DEPTH_DEFS}</defs>${inner}`;
export function parts(time) {
  const t = Math.min(time, DUR - 1e-6), s = shotAt(t); setInk(1);
  const body = s.fn({ t, u: t - s.at, d: s.d, at: s.at, end: s.end }) + wipe(s, t); setInk(1);
  return { pic: frame(body), cap: captions(t, s.capY ?? 330), shot: s.id };
}
export const draw = (time) => { const p = parts(time); return p.pic + p.cap + "</svg>"; };
export function probe(time) { const s = shotAt(time), ln = lineAtTime(time); let w = null; if (ln) { const u = time - ln.at; for (const q of ln.words) if (u >= q[1]) w = q[0]; } return { t: time, shot: s.id, shotAt: +s.at.toFixed(2), shotEnd: +s.end.toFixed(2), line: ln?.id ?? null, word: w }; }
