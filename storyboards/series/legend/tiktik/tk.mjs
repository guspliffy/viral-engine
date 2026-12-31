// Legend: the Tiktik, code-drawn ROUGH DRAFT 1. Board typed from SHOT-SPEC.md (42 shots + 11 second framings), pattern = ../hidebehind/hb.mjs.
//   node storyboards/series/legend/tiktik/tk-render.mjs <out-subs.mp4> <out-nosubs.mp4> [--from s --to s]
// Voice-led: each line starts when the previous line's last sound has ended (+ GAP); no voice is cut (pauses >= 0.5 s shortened to 0.3 s, except NOTRIM lines).
// Time: `tt` = seconds on the 1x timeline (the spec's T); u = seconds since the shot's start.
// HAVE: one switch per MISSING item of SHOT-SPEC (flip to true when the lib owner reports the API landed). false = the spec's rough-draft fallback.
import { readFileSync, existsSync } from "node:fs";
import * as L from "../../../../tools/svg2d/lib/legend.mjs";
import * as TS from "../../../../tools/svg2d/lib/legend-tiktik-sets.mjs";
import * as T from "../../../../tools/svg2d/lib/legend-tiktik-people.mjs";
import { P } from "../../../../tools/svg2d/lib/legend.mjs";
import { align, phrases, captionSvg } from "../../../../tools/svg2d/lib/captions.mjs";
const { lerp, clamp, ease, n, hash } = L;

export const HAVE = { clawHand: true, blood: true, eyeBlink: true, walk: true, climb: true, winMoon: true, flashFrom: true, headTurn: true, white: true, heldK: true };

export const W = 1080, H = 1920, FPS = 30;
const VO = "out/legend-tiktik/vo", SPEC = JSON.parse(readFileSync("storyboards/series/legend/tiktik/lines.json", "utf8"));
const KEY = /tiktik|quiet|someone|upside|salt|baby|silence|bandage|smiles|nothing|scream/i;
const NOTRIM = ["L18", "L20", "L24"];
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;

function readWav(p) {
  const b = readFileSync(p); let o = 12, sr = 44100, data = null;
  while (o < b.length - 8) { const id = b.toString("ascii", o, o + 4), sz = b.readUInt32LE(o + 4); if (id === "fmt ") sr = b.readUInt32LE(o + 12); if (id === "data") { data = b.subarray(o + 8, o + 8 + sz); break; } o += 8 + sz + (sz & 1); }
  return { sr, s: new Int16Array(data.buffer.slice(data.byteOffset, data.byteOffset + (data.length & ~1)), 0, data.length >> 1) };
}
const capText = (ln) => { if (SPEC.captions?.[ln.id]) return SPEC.captions[ln.id]; const ws = ln.text.split(/\s+/), tot = ln.text.length, k = Math.ceil(tot / 36); if (k < 2) return ln.text; const out = [[]]; let acc = 0; for (const w of ws) { if (out.length < k && acc + w.length / 2 > tot * out.length / k) { out.push([]); } out[out.length - 1].push(w); acc += w.length + 1; } return out.map((a) => a.join(" ")).join("|"); };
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
const nw = (w) => w.toLowerCase().replace(/[^a-z0-9']/g, "");
const wordAt = (ln, w, k = 0) => { let xs = ln.words.filter((q) => nw(q[0]) === w); if (xs.length <= k) xs = ln.words.filter((q) => nw(q[0]).startsWith(w)); const x = xs[k]; if (!x) throw new Error("no word " + w + " in " + ln.id); return x[1]; };
const wordEnd = (ln, w, k = 0) => { let xs = ln.words.filter((q) => nw(q[0]) === w); if (xs.length <= k) xs = ln.words.filter((q) => nw(q[0]).startsWith(w)); return xs[k][2]; };

export const ORDER = Object.keys(LINE).sort();
// s after the previous line's end (SHOT-SPEC header)
const GAP = { L02: 0.56, L03: 0.5, L04: 1.61, L05: 0.45, L06: 0.6, L07: 0.6, L08: 0.4, L09: 0.5, L10: 0.6, L11: 0.5, L12: 1.0, L13: 0.7, L14: 2.2, L15: 0.35, L16: 1.0, L17: 0.5, L18: 0.6, L19: 0.7, L20: 0.8, L21: 0.5, L22: 0.8, L23: 0.9, L24: 1.1, L25: 0.9, L26: 1.4 };
{ let prev = null; for (const id of ORDER) { const ln = LINE[id]; ln.at = prev ? prev.end + GAP[id] : 0; ln.end = ln.at + ln.len; prev = ln; } }
for (let i = 1; i < ORDER.length; i++) if (LINE[ORDER[i]].at < LINE[ORDER[i - 1]].end) throw new Error("voices overlap at " + ORDER[i]);
export const DUR = +(LINE.L26.end + 1.6).toFixed(2);
export const LINE_STARTS = { L01: 0, L02: 4.83, L03: 9.93, L04: 14.16, L05: 18.49, L06: 20.52, L07: 26.75, L08: 30.25, L09: 35.35, L10: 39.22, L11: 42.62, L12: 44.45, L13: 47.42, L14: 50.15, L15: 57.20, L16: 62.27, L17: 65.38, L18: 70.05, L19: 77.52, L20: 79.12, L21: 81.12, L22: 84.32, L23: 87.36, L24: 93.30, L25: 98.34, L26: 103.57 };
export const TL_LINES = ORDER.map((id) => LINE[id]);

// ---------------------------------------------------------------- the tik schedule (picture AND mix): [T, vol]
export const TIKS = [[0.12, 0.9], [0.54, 0.6], [1.00, 0.35], [1.50, 0.15], [3.05, 0.10], [5.00, 0.08], [6.10, 0.06],
  [39.00, 1], [39.125, 1], [40.30, 1], [40.425, 1], [41.12, 1], [41.245, 1], [42.15, 1], [42.275, 1],
  [44.65, 0.45], [44.775, 0.45], [45.45, 0.35], [45.575, 0.35], [46.25, 0.15], [46.95, 0.08],
  [98.24, 0.3], [98.365, 0.3], [99.44, 0.3], [99.565, 0.3], [100.64, 0.3], [100.765, 0.3], [101.84, 0.3], [101.965, 0.3]];
const tikEnvAt = (tt) => { let env = T.tikEnv(-1, 1); for (const [t0, v] of TIKS) if (tt >= t0 && tt - t0 < 0.5) env = T.tikEnv(tt - t0, v); return env; };

// ---------------------------------------------------------------- faces (caption placement)
let FACES = [];
const face = (x, y, r) => { FACES.push({ x, y, r }); };
const talkAt = (ln, lu) => clamp(ln.env[Math.round(lu * FPS)] ?? 0);
// full frame: defs + scene + grade (night shots) + vignette; no closing tag (the caption layer follows)
const frame = (inner, grade = true, vig = 1) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${TS.defs()}${inner}${grade ? TS.grade() : ""}<g opacity="${vig}">${TS.vignette()}</g>`;
// camera: scale k about (cx, cy), then pan (dx, dy); faces registered inside fn follow the same transform
const cam = (k, cx, cy, dx, dy, fn) => { const i0 = FACES.length, inner = fn(); for (let i = i0; i < FACES.length; i++) { const q = FACES[i]; q.x = cx + (q.x - cx) * k + dx; q.y = cy + (q.y - cy) * k + dy; q.r *= k; } return `<g transform="translate(${n(dx)},${n(dy)}) translate(${cx},${cy}) scale(${L.ns(k)}) translate(${-cx},${-cy})">${inner}</g>`; };
const push = (k, cx, cy, fn) => cam(k, cx, cy, 0, 0, fn);
// the camera whose screen point of world (X, Y) at depth Z is (540, ys), s px per metre there
const camAt = (X, Y, Z, s, ys = 960, z = -1.3) => ({ x: X, y: Y, z, f: s * (Z - z), h0: ys });
const lerpC = (a, b, u) => ({ x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), z: lerp(a.z, b.z, u), f: lerp(a.f, b.f, u), h0: lerp(a.h0, b.h0, u) });
const E = (v) => ease(clamp(v));
const blinkAt = L.blinkAmt;
const sc = (v) => L.ns(v);

// ---------------------------------------------------------------- board helpers copied VERBATIM from tools/svg2d/scenes/tiktik-combined-sheet.mjs (frame 0 = the approved v3 look)
const f = (v) => +(+v).toFixed(2);
const clamp01 = (v) => Math.max(0, Math.min(1, v)), ease01 = (u) => u * u * (3 - 2 * u);
// a figure/prop group placed at a world point; K = px per u at that depth
const at = (c, X, Y, Z, inner) => { const p = P(c, X, Y, Z); return `<g transform="translate(${f(p.x)},${f(p.y)}) scale(${f(p.s / 100)})">${inner}</g>`; };
const ell = (cx, cy, rx, ry, op = 0.34, fill = "#140a18") => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" opacity="${op}"/>`;
const feetShadow = (rx = 26, ry = 4, dx = 2) => ell(dx, 1, rx + 10, ry + 2, 0.18) + ell(dx, 0.5, rx, ry, 0.38);
const prop = (kind, x, y, st = {}, t = 0, rot = 0) => `<g transform="translate(${f(x)},${f(y)}) rotate(${rot})">${TS.prop(kind, 0, 0, 1, st, t)}</g>`;   // the set's prop in u
function hull(pts) {
  const a = pts.map((p) => [p.x, p.y]).sort((u, v) => u[0] - v[0] || u[1] - v[1]), cr = (o, p, q) => (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0]);
  const lo = [], up = [];
  for (const p of a) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (const p of a.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
let CID = 0;
const behind = (c, box, inner) => {
  const pts = []; for (const X of [box.x0, box.x1]) for (const Y of [box.y0, box.y1]) for (const Z of [box.z0, box.z1]) pts.push(P(c, X, Y, Z));
  const id = `cb${CID++}`, d = "M" + hull(pts).map((p) => `${f(p[0])},${f(p[1])}`).join(" L") + " Z";
  return `<clipPath id="${id}"><path clip-rule="evenodd" d="M-50,-50 H${W + 50} V${H + 50} H-50 Z ${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`;
};
const all = (r, mid) => r.back + mid + r.front + r.light;
const tiks0 = [[0.12, 0.9], [0.54, 0.6], [1.0, 0.35], [1.5, 0.15]];
const K0 = 4.3;
const BEDY = 0.47;
const camC = TS.CAM.cutaway, sSec = P(camC, 0, 0, TS.ROOM.front).s;
const crownPx = (sx) => { const X = (sx - W / 2) / sSec + camC.x; return P(camC, X, TS.crownY(X, 0), TS.ROOM.front).y; };
const CONTACTS = [["rear foot", -22], ["front foot", -4], ["near hand", 47], ["far hand", 62]];
function creaturePlace(r) {
  const ox = r.ridge.x - ((-22 + 62) / 2) * K0, oy = r.ridge.y;
  const ground = {}, gaps = [];
  CONTACTS.forEach(([name, x], i) => {
    const sx = ox + x * K0, cy = crownPx(sx), g = (cy - oy) / K0 + 1.5, key = ["F1", "F2", "W", "WF"][i];
    ground[key] = +g.toFixed(2);
    const applied = T.CAPS?.crouchGround ? g : 0;
    gaps.push({ name, x: +sx.toFixed(1), crown: +cy.toFixed(1), tip: +(oy + applied * K0).toFixed(1), gap: +(cy - (oy + applied * K0)).toFixed(1) });
  });
  return { ox, oy, ground, gaps };
}
let LAST0 = null;
// frame0 as the sheet has it, except that it returns the picture BODY (the board adds defs, grade and vignette) and remembers the creature's head for probe()
function frame0(ts, still, opt = {}) {
  const tiks = tiks0;
  const p = TS.lightState("night-calm"), c = TS.CAM.cutaway, r = TS.cutaway(c, 3.52 + (still ? 0 : ts), { ...p, gap: 0.15 });
  const cp = creaturePlace(r), { ox, oy } = cp, moon = { cx: (500 - ox) / K0, cy: (800 - oy) / K0, r: 365 / K0 };
  let env = T.tikEnv(-1, 1); for (const [tt, v] of tiks) if (ts >= tt && ts - tt < 0.5) env = T.tikEnv(ts - tt, v);
  const sink = still ? 0 : T.tr([[0, 0], [0.54, 0, "linear"], [1.8, 1]], ts), tapIdle = ts >= 2.1 && !still ? 2 * Math.max(0, Math.sin(Math.PI * (ts - 2.1) / 0.4)) : 0;
  LAST0 = { ox, oy, sink };
  const cr = T.crouch({ view: "q", sink, bob: still ? 0 : env.bob, throat: still ? 0 : env.throat, slip: still ? 0 : env.slip, shiver: still ? 0 : env.shiver, tap: still ? 0 : Math.max(env.tap, tapIdle), t: still ? 0.3 : ts, moon, bg: TS.M.moon, detail: 1, breath: ts >= 2.0 && !still ? 0 : 1, ground: cp.ground });
  const op = still ? 1.1 : T.tr([[0, 0], [0.4, 0], [0.6, 0.5], [0.95, 0.5], [1.1, 1.1]], ts), lookY = still ? -1 : T.tr([[0.9, 0], [1.1, -1]], ts), slide = still ? 1 : clamp01((ts - 1.0) / 0.8);
  T.resetIds(); const bp = T.bedProp(); T.resetIds();
  let lia = T.lyingLia({ pose: "back", open: op, lookY, brow: op > 0.4 ? 0.6 : 0, slide: ease01(slide), t: still ? 0.3 : ts, breath: ts >= 2.0 && !still ? 0 : 1 });
  if (lia.startsWith(bp)) lia = lia.slice(bp.length);
  const mid = at(c, -0.85, BEDY, 3.0, ell(88, 3, 90, 3.2, 0.3) + lia) + (opt.noCreature ? "" : `<g transform="translate(${f(ox)},${f(oy)}) scale(${K0})">${cr}</g>`);
  return all(r, mid);
}

// ---------------------------------------------------------------- tk helpers
// light state + room in one call: returns the room parts
const rm = (name, c, tt, over = {}) => { const p = TS.lightState(name); return TS.room(c, tt, { ...p, sillBowl: name === "warm", ...over }); };   // SOL R1 FIX 6: no bowl on the sill at night (Lia's is the only bowl)
// SOL R1 FIX 17: the night-2 light is driven by the 1x time T, not per shot: lamp 1.0 at T 69 easing to 0.55 at T 77, grade threat 0.5 -> 0.9 over the same span (so the cut at 76.87 carries one level on both
// sides; the threat eases in 0 -> 0.5 over T 68.2-69 so that shot 30b's own start does not jump). `base` = the light state whose other keys (rim, bend) are kept.
const night2T = (T) => { const e = E((T - 69) / 8); return { lamp: lerp(1, 0.55, e), threat: T < 69 ? lerp(0, 0.5, E((T - 68.2) / 0.8)) : lerp(0.5, 0.9, e) }; };
const rmT = (base, c, tt, over = {}) => { const p = TS.lightState(base), n2 = night2T(tt); TS.mood(n2.threat); return TS.room(c, tt, { ...p, sillBowl: false, lamp: n2.lamp, flame: n2.lamp, ...over }); };
// Lia on her back / side, the grey stand-in bed prefix stripped (must be the first T.* call of a frame: ids restart at 0)
function liaRaw(st) { T.resetIds(); const bp = T.bedProp(); T.resetIds(); let s = T.lyingLia(st); if (s.startsWith(bp)) s = s.slice(bp.length); return s; }
const liaOpts = (c, extra = {}) => ({ skin: c.skin, shade: c.skinS, lu: c.lu, lf: c.lf, uw: c.uw, ...extra });
// the near arm of lyingLia (pose back) redrawn, to put the hand OVER the salt bowl
function liaArm(st) {
  const c = T.PEOPLE.lia, slide = st.slide ?? 1, es = ease(slide, "out"), Wr = st.handW ? st.handW : [lerp(66, 79.5, es), lerp(-14, -28.2, es)], grip = st.grip ?? 0;
  return T.ARM([42, -17], Wr, liaOpts(c, { hint: [62, -4], exact: !st.handW || !!st.handE, E: st.handE ?? [lerp(58, 64, es), lerp(-6, -4, es)], pose: grip > 0.5 ? "grip" : "palm", handAng: st.handAng ?? (es > 0.98 && !st.handW ? 75 : undefined) })).svg;
}
// SOL R1 FIX 20 / 21: Lia's near arm as ONE continuous arm: the elbow is solved by IK from the shoulder (42, -17) to the hand and always on the LOWER side of that line
// (below the torso line, never flips); es 0 = the rest pose lyingLia draws (shot 33: hand across the belly, elbow (64, -4), hand angle 75), 1 = the pure IK arm.
const LIARST = { W: [79.5, -28.2], E: [64, -4], ang: 75 };
function liaLow(W) {
  const lu = 27, lf = 25, S = [42, -17], dx0 = W[0] - S[0], dy0 = W[1] - S[1], d = Math.min(Math.hypot(dx0, dy0), lu + lf - 0.02), ux = dx0 / (Math.hypot(dx0, dy0) || 1), uy = dy0 / (Math.hypot(dx0, dy0) || 1);
  const a = (lu * lu - lf * lf + d * d) / (2 * d), h = Math.sqrt(Math.max(0, lu * lu - a * a)), s = ux >= 0 ? 1 : -1;
  return [S[0] + ux * a - uy * h * s, S[1] + uy * a + ux * h * s];
}
function liaPose(W, es = 1) {
  const e1 = liaLow(W), r = liaLow(LIARST.W), E = [e1[0] + (LIARST.E[0] - r[0]) * (1 - es), e1[1] + (LIARST.E[1] - r[1]) * (1 - es)];
  return { handW: W, handE: E, handAng: lerp(LIARST.ang, Math.atan2(W[0] - E[0], -(W[1] - E[1])) * 180 / Math.PI, es) };
}
// the bowl: TS.prop("bowl") k 1 in Lia's local u at (x, y); rot about its base
const bowlG = (tt, x = 56, y = 0, rot = 0, salt = 1) => `<g transform="translate(${f(x)},${f(y)}) rotate(${f(rot)})">${TS.prop("bowl", 0, 0, 1, salt < 1 ? { salt } : {}, tt)}</g>`;
// Lia in bed at (-0.85, 0.47, 3.0); o.bowl = { x, y, rot } draws the bowl over her; the hand goes back over it when handW is given
function LIA(c, st, o = {}) {
  let s = liaRaw(st);
  if (o.bowl) { s += bowlG(st.t0 ?? st.t, o.bowl.x ?? 56, o.bowl.y ?? 0, o.bowl.rot ?? 0, o.bowl.salt ?? 1); if (st.handW && st.pose !== "side") s += liaArm(st); }
  return at(c, -0.85, BEDY, 3.0, ell(88, 3, 90, 3.2, 0.3) + s);
}
// body transform of person(): rig point -> world, and back (standing or seated, mirrored when turn < 0); o = { X, Y, turn, seat, lean, weight }
function xf(who, o) {
  const c = T.PEOPLE[who], seat = o.seat, w = o.weight ?? 0.6, aw = Math.abs(w), mir = (o.turn ?? 0.75) < 0;
  const dxW = seat ? 0 : (w > 0 ? -6.67 : 6.67) * aw, dyU = seat ? seat.dy : 0, lean = (o.lean ?? seat?.lean ?? 0) + (seat ? 0 : (w > 0 ? 5 : -5) * aw), a = lean * Math.PI / 180, hy = c.hipY, g = c.g;
  const fwd = (x, y) => { const rx = x, ry = y - hy, px = rx * Math.cos(a) - ry * Math.sin(a) + dxW, py = rx * Math.sin(a) + ry * Math.cos(a) + hy + dyU; return [o.X + (mir ? -px : px) * g / 100, o.Y - py * g / 100]; };
  const inv = (X, Y) => { const fx = (X - o.X) * 100 / g, fy = -(Y - o.Y) * 100 / g, px = (mir ? -fx : fx) - dxW, py = fy - dyU - hy; return [px * Math.cos(a) + py * Math.sin(a), -px * Math.sin(a) + py * Math.cos(a) + hy]; };
  return { fwd, inv };
}
const TALK = (x, who) => (x.ln.who === who ? talkAt(x.ln, x.lu) : 0);
const BOLO_ARMS = { n: { W: [-6, -45], E: [-17, -52], pose: "hold", bar: { d: 2.6, fill: "#5a4636" } }, f: { W: [24, -47], E: [20, -56], pose: "palm" } };
const STOOL = TS.STOOL;
// Ben on the stool with the set's bolo in his hands (castB); st overrides person() keys
function BEN(c, tt, st = {}, o = {}) {
  const { bolo = true, arms = BOLO_ARMS, shadow = true } = o;
  // SOL R1 FIX 7: the bolo is held BY the fist: its handle centre sits at the fist's bar centre and the fist is drawn over the handle (T.person arms.n.hold), rot 35 as before
  const armsH = bolo ? { ...arms, n: { ...arms.n, hold: TS.prop("bolo", 0, 0, 1, {}, tt), holdRot: 35 } } : arms;
  const ben = T.person("ben", { seat: T.SEAT_STOOL, armsAbs: true, weight: 0, t: tt, breath: 1, arms: armsH, ...st });
  return at(c, STOOL.X, 0, STOOL.Z, (shadow ? feetShadow(34, 5, 8) : "") + ben);
}
const PC = TS.CAM.porch, PR = TS.PORCH;
const BENCH = { X: (PR.bench.x0 + PR.bench.x1) / 2, Z: (PR.bench.z0 + PR.bench.z1) / 2 };   // (0.45, 3.35)
const LIA_REST = { n: { W: [8, -58], pose: "palm" }, f: { W: [-20, -42], pose: "palm", E: [-10, -80] } };   // castD
// Lia seated on the porch bench (turn -0.75)
const liaBench = (st) => T.person("lia", { turn: -0.75, seat: T.SEAT_BENCH, armsAbs: true, weight: 0, arms: LIA_REST, ...st });
const liaBenchAt = (c, st) => at(c, BENCH.X, PR.PL, BENCH.Z, feetShadow(30, 4, 8) + ell(0, -36, 26, 3, 0.25) + liaBench(st));
const apexArm = [T.ap(1), -98 + T.SEAT_BENCH.dy];   // Lia's belly apex in armsAbs coords (seated): (26, -60)
// Lia's belly apex in the world for a seated lean (porch bench)
const liaApexWorld = (lean) => xf("lia", { X: BENCH.X, Y: PR.PL, turn: -0.75, seat: T.SEAT_BENCH, lean, weight: 0 }).fwd(T.ap(1), -98);

// a person's head as a face circle in screen px: who, placement o (xf options), camera c, depth Z
function faceP(c, who, o, Z, r = 15) { const pc = T.PEOPLE[who], w = xf(who, o).fwd(o.hx ?? 0, pc.hc), p = P(c, w[0], w[1], Z); face(p.x, p.y, r * p.s / 100); }
// ---------------------------------------------------------------- the shots
const SHOTS = [];
const shot = (id, line, off, fn, opt = {}) => SHOTS.push({ id, line, off, fn, ...opt });
const LN = (id) => LINE[id], WD = (id, w, k = 0) => LINE[id].at + wordAt(LINE[id], w, k), WE = (id, w, k = 0) => LINE[id].at + wordEnd(LINE[id], w, k);
const cap = (y, extra = {}) => ({ capY: y, ...extra });

// ---- 1 L01 FRAME 0 (frame0(u, false) exactly, 6 % push)
shot("1", "L01", () => 0, (u, x) => push(lerp(1.0, 1.06, E(u / 2.3)), 540, 900, () => {
  const body = frame0(u, false), q = LAST0, hx = q.ox + (36 + 8 * q.sink) * K0, hy = q.oy + (-50 + 30 * q.sink) * K0;
  face(hx, hy, 70); const lf = P(TS.CAM.cutaway, -0.72, 0.58, 3.0); face(lf.x, lf.y, 40);
  return body;
}), cap(250));
// ---- 2 L01 she is awake, hand gripping the belly
shot("2", "L01", () => WD("L01", "the", 1) - 0.1, (u, x) => {
  const c = camAt(-0.37, 0.66, 3.0, 1000, 1050), tt = x.t;
  // SOL R1 FIX 1: breath 1 visible (breathVis); eyes dart up to the roof at u 0.3 (0.15 s) and back at 1.4 (0.15 s); one blink at u 1.0 (0.15 s); the hand on the belly tightens grip 0.5 -> 0.9 over u 0.6-1.1; brow 0.3 -> 0.7 over the shot
  const lia = LIA(c, { pose: "back", open: 1.15, lookY: T.tr([[0.3, 0], [0.45, -1], [1.4, -1], [1.55, 0]], u), brow: lerp(0.3, 0.7, E(u / x.dur)), blink: T.tr([[0.95, 0], [1.0, 1], [1.1, 0]], u), grip: lerp(0.5, 0.9, E((u - 0.6) / 0.5)), t: tt * 1.6, breath: 1, breathVis: 1 });
  const r = rm("night-threat", c, tt, { gap: 0.15, opening: 1, sway: 1 });
  return push(lerp(1, 1.1, E(u / 2.24)), 300, 1100, () => { face(190, 1130, 70); return all(r, lia); });
}, cap(330));
// ---- FIX 1 (FIX-D1): the roof underside close-up, screen space (TS.roofClose); hand / tongue are drawn in px and clipped to the gap
const rcClip = (r, inner) => { const id = `rk${CID++}`; return `<clipPath id="${id}">${r.clip}</clipPath><g clip-path="url(#${id})">${inner}</g>`; };
const RC_K = 26;   // px per u of the big claw hand: wrist to claw tips 14.6 u = 380 px
const clawPx = (x, y, K, st, tt) => `<g transform="translate(${f(x)},${f(y)}) scale(${sc(K)})">${T.clawHand({ t: tt, ...st })}</g>`;
// ---- 3 L02 her view up: the roof moves with each tik
shot("3", "L02", () => LN("L02").at - 0.1, (u, x) => {
  const tt = x.t, env = tikEnvAt(tt);
  TS.lightState("night-threat"); TS.mood(0.5);
  const r = TS.roofClose(tt, { gap: 0, dip: 0.1 + 0.5 * clamp(env.bob / 3), dust: 0.5 });
  return push(lerp(1, 1.08, E(u / 2.28)), 540, 900, () => r.back + r.front);
}, cap(330));
// ---- 4 L02 the leaves part a finger's width, a yellow eye in the slit
shot("4", "L02", () => WD("L02", "right") - 0.1, (u, x) => {
  const tt = x.t, gp = 0.4 * ease((tt - 8.01) / 0.4, "out");
  TS.lightState("night-threat"); TS.mood(0.6);
  const r = TS.roofClose(tt, { gap: gp, eye: clamp(gp / 0.4), dip: lerp(0.3, 0.6, E(u / 1.0)), dust: 0.15 });
  return push(lerp(1.35, 1.6, E(u / 2.62)), 540, 640, () => r.back + r.front);   // precheck ASK 1 (approved): opens tight on the gap so it is not shot 3's composition
}, cap(330));
// ---- 5 / 5b L03 the eye in the roof is a woman's; a wet drop falls toward the belly
shot("5", "L02", () => LN("L03").at - 0.3, (u, x) => {
  TS.mood(0.8);
  const body = T.eyeEcu({ lola: false, pupil: 70, drift: 0.5 * E(u / 1.2), twitch: 0.3 * E((u - 0.6) / 0.5), ...(HAVE.eyeBlink ? { night: true, blink: T.tr([[0, 0], [0.45, 0], [0.55, 1], [0.65, 0]], u) } : {}) });   // FIX 8: blinks ONCE, lid closes u 0.45-0.55, open by 0.65
  return push(lerp(1.15, 1.0, E(u / 1.5)), 540, 1000, () => body);
}, cap(330));
shot("5b", "L03", () => LN("L03").at + 1.2, (u, x) => {
  const c = camAt(-0.44, 1.85, 3.0, 630, 960), tt = x.t;
  const lia = LIA(c, { pose: "back", open: 1.15, lookY: -1, grip: 0.7, t: tt, breath: 1 });
  const r = rm("night-threat", c, tt, { gap: 0.4, opening: 1 });
  let dr = "";
  if (u < 0.96) {
    const Y = u < 0.25 ? 3.30 : 3.30 - ((3.30 - 0.76) / 0.71 ** 2) * (u - 0.25) ** 2, p = P(c, 0.1, Y, 3.0), rr = u < 0.25 ? 3.5 * E(u / 0.25) : 3.5;
    dr = TS.prop("drop", p.x, p.y, p.s / 100, { r: Math.max(0.2, rr) }, tt);
  }
  face(364, 1760, 70);
  return all(r, lia + dr);
}, cap(330));
// ---- 6 DAY: a smiling woman with the same laugh lines
const SELA_POT_ARMS = { n: { W: [8, -108], E: [-14, -108], pose: "palm" }, f: { W: [24, -110], E: [16, -100], pose: "palm" } };
shot("6", "L03", () => LN("L03").end + 0.35, (u, x) => {
  TS.mood("day"); const c = { x: -0.15, y: 1.93, z: 0, f: 4620, h0: 1000 }, tt = x.t, r = TS.porch(c, tt, { view: "porch" });
  const sela = T.person("sela", { turn: 0.75, tilt: 6, sway: 0.3, look: 0.5, smile: lerp(0.6, 1, E((u - 0.1) / 0.6)), blink: blinkAt(tt, [13.70]), t: tt, breath: 1, arms: SELA_POT_ARMS, mid: prop("pot", 16, -104, { steam: 1 }, tt) });
  return push(lerp(1, 1.1, E(u / 1.16)), 470, 1000, () => { face(470, 958, 90); return all(r, at(c, -0.2, PR.PL, 3.3, feetShadow(26, 4, 0) + sela)); });
}, cap(1500, { grade: false }));
// ---- 7 L04 the neighbour climbs the ladder with soup; Lia smiles back
// SOL R1 FIX 2: three alternating steps (alt 0, 1, 0), one rung per 0.55 s, the stance foot locked on its rung (the root rises only while the moving foot is in the air, rise and lift share one smoothstep),
// the last 0.35 s both feet planted on the porch deck. climbJ = T.climbLegs' own pose with the rung height in sprite u (RUNG7: the drawn rungs are ~130 px apart on screen because the ladder leans away from the camera,
// the sprite's 15 cm rung would be 85 px: the feet would not reach them) and a lift in rungs (the last step lifts one rung onto the deck, not two).
const RUNG7 = 22.2, STEP7 = 0.55, DECK7 = 0.46, UP7 = 0.61;   // UP7: she waits at the foot of the ladder until u 0.61 so that the last step ends 0.35 s before the shot ends (shot 2.61 s)
const ssm = (v) => v * v * (3 - 2 * v);
function climbJ(uu, alt, rung, lift) {
  const s = clamp((uu - 0.1) / 0.8), hw = lift * rung * ssm(s), R = rung * ssm(s), bulge = Math.sin(Math.PI * s);
  const pose = (sg, up, bul) => { const p = clamp(up / rung); return [[sg * 7, -84], [lerp(5, 10, p) + 8 * bul, lerp(-44, -52, p) - 8 * bul], [lerp(5, 6, p), -5 - up]]; };   // sg -1 near, +1 far
  const mv = pose(alt ? -1 : 1, hw - R, bulge), st = pose(alt ? 1 : -1, rung - R, 0);
  return alt ? { n: mv, f: st } : { n: st, f: mv };
}
// the climb at time u: legs, root world Y; steps 0, 1 (lift 2 rungs), 2 (lift 1 rung onto the deck)
function climb7(u) {
  const st = Math.floor((u - UP7) / STEP7), k = u < UP7 ? 0 : Math.max(0, Math.min(2, st)), uu = u < UP7 ? 0 : (u - UP7 - k * STEP7) / STEP7, Ys = [0, 0.15, 0.30], dY = [0.15, 0.15, DECK7 - 0.30], done = u >= UP7 + 3 * STEP7;
  const kk = done ? 2 : k, q = done ? 1 : clamp(uu), Y = Ys[kk] + dY[kk] * (kk === 2 || true ? ssm(clamp((q - 0.1) / 0.8)) : 0);
  return { legs: climbJ(q, kk % 2, RUNG7, kk === 2 ? 1 : 2), Y };
}
shot("7", "L04", () => LN("L04").at - 0.1, (u, x) => {
  TS.mood("day"); const c = PC, tt = x.t, r = TS.porch(c, tt, { view: "porch" });
  const cl = climb7(u), Y = cl.Y;
  const sela = T.person("sela", { tilt: 6, smile: 1, weight: 0, look: 0.6, t: tt, breath: 1, legsJ: cl.legs, arms: SELA_POT_ARMS, mid: prop("pot", 16, -104, { steam: 1 }, tt) });
  const lia = liaBenchAt(c, { smile: lerp(0.2, 0.6, E((u - 0.8) / 0.4)), look: lerp(0.35, 0.6, E((u - 0.6) / 0.3)), t: tt, breath: 1 });
  faceP(c, "sela", { X: PR.ladder.X, Y, turn: 0.75, weight: 0 }, TS.porchLadderZ(Y)); faceP(c, "lia", { X: BENCH.X, Y: PR.PL, turn: -0.75, seat: T.SEAT_BENCH, weight: 0 }, BENCH.Z);
  return push(lerp(1, 1.06, E(u / 2.61)), 540, 1100, () => all(r, at(c, PR.ladder.X, Y, TS.porchLadderZ(Y), ell(4, 1, 24, 3.5, 0.4) + sela) + lia));
}, cap(1660, { grade: false }));
// ---- 8 L04 she sets the soup down; her open hand drifts toward Lia's belly
// SOL R1 FIX 3: the pot is set ON the bench top beside Lia (X 0.26, Z 3.25, base Y 0.86 = the seat surface, a contact shadow under it); the hands carry it down with it (arms solved to the pot's base) and leave it after it lands (u 0.6, the hand departs at u 0.7).
const POT8 = { X: 0.26, Y: PR.PL + PR.bench.seat, Z: 3.25 };
const pot8 = (c, tt) => at(c, POT8.X, POT8.Y, POT8.Z, ell(0, 0.5, 17, 2.8, 0.2) + ell(0, 0.4, 14, 2.2, 0.45) + TS.prop("pot", 0, 0, 1, { steam: 1 }, tt));
shot("8", "L04", () => WD("L04", "in") - 0.15, (u, x) => {
  TS.mood("day"); const c = { x: 0.1, y: 1.2, z: 0, f: 2600, h0: 1000 }, tt = x.t, r = TS.porch(c, tt, { view: "porch" });
  const lean = u < 0.7 ? 30 * E((u - 0.1) / 0.5) : lerp(30, 14, E((u - 0.7) / 0.4)), so = { X: -0.2, Y: PR.PL, turn: 0.75, lean }, S = xf("sela", so), S30 = xf("sela", { ...so, lean: 30 });
  const apex = liaApexWorld(T.SEAT_BENCH.lean), tgt = [apex[0] - 0.25, apex[1]], pb = [POT8.X, POT8.Y];
  let arms, mid = "", pot = "";
  if (u < 0.6) {
    const k = E((u - 0.1) / 0.5), q = S.inv(pb[0], pb[1]), h0 = [16, -107], b = [lerp(h0[0], q[0], k), lerp(h0[1], q[1], k)], n = [b[0] - 3, b[1] - 2], f = [b[0] + 3, b[1] - 2];   // the hands hold the pot's base: the pot base ends on the bench top
    arms = { n: { W: n, E: [n[0] - 14, n[1] + 2], pose: "palm" }, f: { W: f, E: [f[0] - 8, f[1] + 10], pose: "palm" } };
    const pw = S.fwd(b[0], b[1]); pot = at(c, pw[0], pw[1], POT8.Z, TS.prop("pot", 0, 0, 1, { steam: 1 }, tt));   // carried in world space, in front of Lia (she is behind it: Z 3.35)
  } else {
    const q = S30.inv(pb[0], pb[1]), n0 = [q[0] - 3, q[1] - 2], f0 = [q[0] + 3, q[1] - 2], w0 = S30.fwd(n0[0], n0[1]), k = E((u - 0.7) / 0.97), tw = [lerp(w0[0], tgt[0], k), lerp(w0[1], tgt[1], k)], W = u < 0.7 ? n0 : S.inv(tw[0], tw[1]), kf = E((u - 0.7) / 0.4);
    arms = { n: { W, E: [W[0] - 14, W[1] + 10], pose: u < 0.7 ? "palm" : "open" }, f: { W: [lerp(f0[0], -4, kf), lerp(f0[1], -90, kf)], E: [lerp(f0[0] - 8, -2, kf), lerp(f0[1] + 10, -100, kf)], pose: "palm" } };
  }
  if (u >= 0.6) pot = pot8(c, tt);   // landed: the pot stands on the bench top, the hands leave it from u 0.7
  const sela = T.person("sela", { turn: 0.75, lean, smile: 1, lookY: 0.6, t: tt, breath: 1, arms, mid });
  const lia = liaBenchAt(c, { look: 0.6, smile: 0.2, t: tt, breath: 1 });
  faceP(c, "sela", { ...so, hx: 3 }, 3.3); faceP(c, "lia", { X: BENCH.X, Y: PR.PL, turn: -0.75, seat: T.SEAT_BENCH, weight: 0 }, BENCH.Z);
  return push(lerp(1, 1.05, E(u / 1.67)), 540, 900, () => all(r, at(c, -0.2, PR.PL, 3.3, feetShadow(26, 4, 0) + sela) + lia + pot));
}, cap(1660, { grade: false }));
// ---- 9 L05 the hand stops above the belly, fingers spread: she wants the baby
// SOL R1 FIX 4: a two-segment reach (upper arm + forearm from the IK, never rigid): the elbow opens 140 -> 165 deg as the hand travels, and the fingertips stop short of the belly outline and stay there
// (a clear gap to the end). From Sela's lean of 30 deg the belly apex is 71 u from her shoulder and her arm + open hand reach 62.5 u at 165 deg, so the gap that results is about 80 px, not 25 (reported: 25 px needs
// her lean ~ 36 deg or the camera to stay as is and the hand to be longer; the director decides). The wrist direction = the shoulder -> belly apex line.
const SH9 = [-13, -133], LU9 = 27, LF9 = 25, FL9 = 10.9, el9 = (deg) => Math.sqrt(LU9 * LU9 + LF9 * LF9 - 2 * LU9 * LF9 * Math.cos(deg * Math.PI / 180));   // FL9 = the open hand's longest fingertip beyond the wrist (302 hand units * 0.036)
const sela9 = (() => {
  const a0 = liaApexWorld(0), gap = 25 / (4400 / 3.3) * Math.SQRT1_2, tipW = [a0[0] - gap, a0[1] + gap], Tr = xf("sela", { X: 0, Y: PR.PL, turn: 0.75, lean: 30 }).inv(tipW[0], tipW[1]);
  return { X: 0, a1: Math.atan2(Tr[1] - SH9[1], Tr[0] - SH9[0]) };
})();
shot("9", "L04", () => LN("L05").at - 0.15, (u, x) => {
  TS.mood("day"); const c = { x: 0.34, y: 1.05, z: 0, f: 4400, h0: 1410 }, tt = x.t, r = TS.porch(c, tt, { view: "porch" });   // FIX 2: h0 1200 -> 1410 and x 0.2 -> 0.34 (same zoom): both heads inside the frame
  const liaLean = u < 0.9 ? 0 : lerp(0, -8, E((u - 0.9) / 0.5)), so = { X: sela9.X, Y: PR.PL, turn: 0.75, lean: 30 }, k = E(u / 0.5);
  // the wrist moves on an arc about the shoulder (its direction turns 30 deg toward the end direction, forward and up) while the reach grows el(140) -> el(165): the elbow opens monotonically 140 -> 165
  const ang = lerp(sela9.a1 + 30 * Math.PI / 180, sela9.a1, k), rr = lerp(el9(140), el9(165), k), W = [SH9[0] + Math.cos(ang) * rr, SH9[1] + Math.sin(ang) * rr];
  const sela = T.person("sela", { turn: 0.75, lean: 30, smile: 1, lookY: 0.6, talk: TALK(x, "S"), t: tt, breath: 1, arms: { n: { W, E: [W[0] - 22, W[1] + 10], pose: "open" } } });
  const lia = liaBenchAt(c, { lean: liaLean, look: 0.6, open: 1.1, smile: lerp(0.6, 0.1, E((u - 0.9) / 0.5)), t: tt, breath: 1 });
  faceP(c, "sela", { ...so, hx: 3 }, 3.3); faceP(c, "lia", { X: BENCH.X, Y: PR.PL, turn: -0.75, seat: T.SEAT_BENCH, lean: liaLean, weight: 0 }, BENCH.Z);
  return push(lerp(1, 1.06, E(u / 2.08)), 600, 1410, () => all(r, at(c, sela9.X, PR.PL, 3.3, feetShadow(26, 4, 0) + sela) + lia));
}, cap(1700, { grade: false }));
// ---- 10 L06 Lola comes in close and stares into the neighbour's eyes
shot("10", "L05", () => LN("L06").at - 0.1, (u, x) => {
  TS.mood("day"); const c = { x: -0.3, y: 1.75, z: 0, f: 3600, h0: 1000 }, tt = x.t, r = TS.porch(c, tt, { view: "porch" });
  const lola = T.person("lola", { turn: 0.75, lean: 18 * E((u - 0.2) / 1.2), headDx: 5, brow: -0.5, open: 1.1, blink: 0, look: 0.6, lookY: -0.4, t: tt, breath: 1 });
  const sela = T.person("sela", { turn: -0.75, lookY: 0.3, smile: lerp(1, 0.85, E(u / 1.0)), blink: blinkAt(tt, [21.45]), t: tt, breath: 1 });
  face(191, 978, 110); face(813, 771, 120);
  return push(lerp(1, 1.08, E(u / 2.35)), 500, 880, () => all(r, at(c, -0.62, PR.PL, 3.3, feetShadow(24, 4, 0) + lola) + at(c, -0.05, PR.PL, 3.3, feetShadow(26, 4, 0) + sela)));
}, cap(330, { grade: false }));
// ---- 11 / 11b L06 in the neighbour's eye Lola hangs upside down
shot("11", "L06", () => WD("L06", "and") - 0.1, (u, x) => {
  TS.mood("day"); const uu = x.t - 22.77;
  const body = T.eyeEcu({ lola: true, grow: E(uu / 3.83), pupil: lerp(70, 52, E((uu - 1.2) / 0.4)), drift: E(uu / 2.0), twitch: 0.4 * E((uu - 2.6) / 0.4) });
  return push(lerp(1, 1.08, E(u / 2.28)), 540, 1036, () => body);
}, cap(330, { grade: false }));
shot("11b", "L06", () => WD("L06", "upside") - 0.1, (u, x) => {
  TS.mood("day"); const uu = x.t - 22.77;
  const body = T.eyeEcu({ lola: true, grow: E(uu / 3.83), pupil: lerp(70, 52, E((uu - 1.2) / 0.4)), drift: E(uu / 2.0), twitch: 0.4 * E((uu - 2.6) / 0.4) });
  return push(lerp(1.7, 1.85, E(u / 1.55)), 540, 1036, () => body);
}, cap(250, { grade: false }));
// ---- 12 L07 Lola turns to Lia and names it
shot("12", "L06", () => LN("L07").at - 0.15, (u, x) => {
  TS.mood("day"); const c = { x: 0.05, y: 1.6, z: 0, f: 3600, h0: 900 }, tt = x.t, r = TS.porch(c, tt, { view: "porch" });
  const lola = T.person("lola", { turn: 0.75, look: lerp(-0.5, 0.5, E(u / 0.3)), talk: TALK(x, "G"), brow: -0.3, smile: -0.3, t: tt, breath: 1 });
  const k = E((u - 0.8) / 0.5), W = [lerp(8, apexArm[0], k), lerp(-58, apexArm[1], k)];
  const lia = liaBenchAt(c, { look: 0.6, smile: lerp(0.2, -0.4, E((u - 0.6) / 0.4)), open: lerp(1, 1.2, E((u - 0.6) / 0.4)), t: tt, breath: 1, arms: { ...LIA_REST, n: { W, pose: "palm" } } });
  face(213, 714, 110); face(970, 750, 110);
  return push(lerp(1, 1.06, E(u / 1.65)), 400, 760, () => all(r, at(c, -0.25, PR.PL, 3.3, feetShadow(24, 4, 0) + lola) + lia));
}, cap(1450, { grade: false }));
// ---- 13 L07 the neighbour at her gate across the road looks back, the smile drops
shot("13", "L07", () => WD("L07", "she'll") - 0.15, (u, x) => {
  TS.mood("day"); const c = TS.CAM.path, tt = x.t, r = TS.porch(c, tt, { view: "path" });
  // FIX 6: she walks AWAY down the path, 2 cycles over u 0-1.3 (phase eased: the root travel = vel * phase, so the planted feet never slide), scale 1 -> 0.82 (Z 9.0 -> 10.98)
  const D = 59, ph = 2 * E(u / 1.3), legs = T.walkLegs(ph, "b", { stride: D }), Z = 9.0 + legs.vel / 100 * ph;
  // SOL R1 FIX 5: the glance back turns the head over 0.35 s (u 1.45-1.8) rear -> profile -> 3/4 (the head is cross-faded rear -> profile over the first half inside a head-sized clip, fx 0.95 -> 0.75 over the second),
  // the shoulders follow 30 % of the turn (the figure is squeezed by cos(27 deg * turn) about its centre line)
  const tn = E((u - 1.45) / 0.35), a1 = clamp(tn * 2), fx = lerp(0.95, 0.75, clamp(tn * 2 - 1)), sm = lerp(1, -0.4, E((u - 1.6) / 0.25));
  const mk = (extra) => T.person("sela", { view: "b", weight: 0, legsJ: legs, smile: sm, brow: -0.6, t: tt, breath: 1, ...extra });   // smile drop at u 1.6, not 1.9 (the shot ends at 1.85): ASKED
  const hp = xf("sela", { X: 0.3, Y: 0, turn: 0.75, weight: 0 }).fwd(0, T.PEOPLE.sela.hc), sq = Math.cos(27 * tn * Math.PI / 180);
  let sela;
  if (tn <= 0) sela = mk({});
  else if (a1 < 1) { T.resetIds(); const cid = `hd${CID++}`, back = mk({}), face = mk({ headFx: fx, headFace: true }); sela = back + `<clipPath id="${cid}"><circle cx="0" cy="${T.PEOPLE.sela.hc}" r="17"/></clipPath><g clip-path="url(#${cid})" opacity="${f(a1)}">${face}</g>`; }
  else sela = mk({ headFx: fx, headFace: true });
  faceP(c, "sela", { X: 0.3, Y: 0, turn: 0.75, weight: 0 }, Z);
  return push(lerp(1, 1.25, E(u / 1.85)), 627, 700, () => all(r, at(c, 0.3, 0, Z, feetShadow(26, 4, 0) + `<g transform="scale(${f(sq)},1)">` + sela + `</g>`)));
}, cap(1450, { grade: false }));
// ---- 14 L08 Lola gives Lia the salt and closes her fingers round it
shot("14", "L07", () => LN("L08").at - 0.15, (u, x) => {
  TS.mood("day"); const c = { x: 0.15, y: 1.25, z: 0, f: 3300, h0: 1000 }, tt = x.t, r = TS.porch(c, tt, { view: "porch" });
  const lean = 14 * E(u / 0.6), lo = { X: -0.15, Y: PR.PL, turn: 0.75, lean }, Lo = xf("lola", lo), BW = [0.25, 1.26], B0 = xf("lola", { ...lo, lean: 0 }).fwd(40, -80);
  const bw = u < 0.6 ? [lerp(B0[0], BW[0], E(u / 0.6)), lerp(B0[1], BW[1], E(u / 0.6))] : BW;
  const sn = E((u - 1.0) / 0.3), nW = Lo.inv(bw[0] - 0.06, bw[1]), fW = Lo.inv(lerp(bw[0], BW[0] + 0.02, sn), lerp(bw[1] + 0.02, BW[1] + 0.045, sn));
  const bowlLola = u < 1.2 ? (() => { const q = Lo.inv(bw[0], bw[1]); return TS.prop("bowl", q[0], q[1], 1, { }, tt).replace(/^<g /, "<g "); })() : "";
  const lola = T.person("lola", { turn: 0.75, lean, look: 0.5, talk: TALK(x, "G"), t: tt, breath: 1, arms: { n: { W: nW, pose: "palm" }, f: { W: fW, pose: u < 1.0 ? "palm" : "palm" } }, mid: bowlLola });
  const kk = E((u - 0.3) / 0.5), LW = [lerp(8, 20, kk), lerp(-58, -80, kk)], LW2 = [lerp(-20, 20, kk), lerp(-42, -80, kk)];
  const lia = liaBench({ look: u < 1.2 ? 0.2 : 0.6, lookY: u < 1.2 ? 0.6 : 0, t: tt, breath: 1, arms: { n: { W: LW, pose: u >= 1.0 ? "grip" : "palm" }, f: { W: LW2, E: [lerp(-10, 8, kk), lerp(-80, -92, kk)], pose: u >= 1.0 ? "grip" : "palm" } }, midAbs: u >= 1.2 ? TS.prop("bowl", 20, -80, 1, {}, tt) : "" });
  faceP(c, "lola", lo, 3.3); faceP(c, "lia", { X: BENCH.X, Y: PR.PL, turn: -0.75, seat: T.SEAT_BENCH, weight: 0 }, BENCH.Z);
  const liaG = at(c, BENCH.X, PR.PL, BENCH.Z, feetShadow(30, 4, 8) + ell(0, -36, 26, 3, 0.25) + lia), lolaG = at(c, -0.15, PR.PL, 3.3, feetShadow(24, 4, 0) + lola);
  return push(lerp(1, 1.08, E(u / 2.19)), 640, 990, () => all(r, liaG + lolaG));
}, cap(1500, { grade: false }));
// ---- 15 / 15b L08 NIGHT: Lia keeps the salt by her; Lola hangs garlic at the window
shot("15", "L08", () => WD("L08", "if") - 0.15, (u, x) => {
  const c = camAt(-0.45, 0.75, 3.0, 900, 1000), tt = x.t;
  const hw = T.tr([[0, [56, -32]], [0.6, [56, -8]], [0.8, [56, -8]], [1.1, [79.5, -28.2]]], u), by = u < 0.6 ? Math.min(0, hw[1] + 8) : 0;
  const lia = LIA(c, { pose: "back", look: 0.5, lookY: 0.4, handW: hw, grip: u < 0.7 ? 1 : 0, t: tt, breath: 1 }, { bowl: { x: 56, y: by } });
  const r = rm("night-calm", c, tt, { salt: 1, gap: 0, garlic: 0 });
  return push(lerp(1, 1.05, E(u / x.dur)), 540, 1000, () => { face(297, 1153, 70); return all(r, lia); });
}, cap(330));
shot("15b", "L08", () => WD("L08", "throw") - 0.1, (u, x) => {
  const c = { x: 0.9, y: 1.1, z: 1.0, f: 1520, h0: 1194 }, tt = x.t;
  const r = rm("night-calm", c, tt, { salt: 1, gap: 0, garlic: E((u - 0.2) / 1.0) });
  const k = E((u - 0.2) / 1.0), W = u < 1.3 ? [lerp(30, 33, k), lerp(-110, -138, k)] : [lerp(33, 14, E((u - 1.3) / 0.5)), lerp(-138, -90, E((u - 1.3) / 0.5))];
  const lola = T.person("lola", { turn: -0.75, tilt: 10, lookY: -0.5, t: tt, breath: 1, arms: { n: { W, E: u < 1.3 ? [18, -122] : undefined, pose: u < 1.3 ? "grip" : "palm" } } });
  faceP(c, "lola", { X: 1.15, Y: 0, turn: -0.75, weight: 0.6, lean: 0 }, 4.3);
  return push(lerp(1, 1.05, E(u / x.dur)), 540, 900, () => all(r, at(c, 1.15, 0, 4.3, feetShadow(26, 4, 2) + lola)));
}, cap(330));
// ---- 16 / 16b L09 her husband guards her with his bolo; the empty cradle sways beside him
const benLook16 = (u) => T.tr([[0, 0.2], [1.4, 0.2], [1.6, -0.6], [2.0, -0.6], [2.2, 0.2]], u);
const night1 = (tt, over = {}) => ({ gap: 0, garlic: 1, salt: 1, cradle: 4, ...over });
shot("16", "L09", () => LN("L09").at - 0.1, (u, x) => {
  const c = { x: -0.7, y: 1.2, z: -1.3, f: 1300, h0: 1300 }, tt = x.t;
  const lia = LIA(c, { pose: "side", open: 0.4, t: tt, breath: 1 });
  const ben = BEN(c, tt, { tilt: -6, look: 0.5, lookY: benLook16(u), blink: blinkAt(tt, [36.4, 38.2]) });
  const r = rm("night-calm", c, tt, night1(tt));
  return push(lerp(1, 1.06, E(u / x.dur)), 360, 1250, () => { face(250, 1240, 60); return all(r, lia + ben); });
}, cap(330));
shot("16b", "L09", () => WD("L09", "all") - 0.1, (u, x) => {
  const c = camAt(-1.1, 0.95, 2.6, 650, 960), tt = x.t;
  const lia = LIA(c, { pose: "side", open: 0.4, t: tt, breath: 1 });
  const ben = BEN(c, tt, { tilt: -6, look: 0.5, lookY: benLook16(u + 1.8), blink: blinkAt(tt, [36.4, 38.2]) });
  const r = rm("night-calm", c, tt, night1(tt));
  return push(lerp(1, 1.05, E(u / x.dur)), 540, 960, () => { face(215, 650, 60); return all(r, lia + ben); });
}, cap(330));
// ---- 17 / 17b L10 far away in a tall tree a dark hunched shape ticks loudly
function farTik(c, tt) {
  // SOL R1 FIX 8: on the far tall acacia at Z 60 (screen x ~ 140: already <= 300, left of the house; the acacia at X 12 / x 800 would hide behind the house wall), now 45 px tall (was 110), dark with a 3 px teal rim against the pale moon-lit band; the house stays big
  const p = TS.lightState("night-calm"), r = TS.exterior(c, tt, { tik: 1, glow: 1 }), env = tikEnvAt(tt), K = 45 / 134;
  const cr = T.crouch({ view: "q", moon: null, detail: 0, rim: false, t: tt, bob: env.bob }), fid = `tr${CID++}`;
  const sil = `<filter id="${fid}" x="-30%" y="-30%" width="160%" height="160%"><feMorphology in="SourceAlpha" operator="dilate" radius="1.5" result="d"/><feFlood flood-color="${TS.M.rim}"/><feComposite in2="d" operator="in" result="rim"/><feMerge><feMergeNode in="rim"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
  return { r, svg: r.back + sil + `<g transform="translate(${f(r.tik.x - 10 * K)},${f(r.tik.y + 2)}) scale(${sc(K)})" filter="url(#${fid})"><g style="filter:brightness(0)">${cr}</g></g>` + r.front + r.light };
}
shot("17", "L09", () => LN("L10").at - 0.4, (u, x) => { const { svg } = farTik(TS.CAM.exterior, x.t); return push(lerp(1, 1.05, E(u / x.dur)), 540, 900, () => svg); }, cap(1600));
shot("17b", "L10", () => WD("L10", "loud") - 0.1, (u, x) => { const { r, svg } = farTik(TS.CAM.exterior, x.t); return push(lerp(1.0, 1.6, E(u / 1.89)), r.acacia.x, r.acacia.y, () => svg); }, cap(1600));
// ---- 18 L11 they relax; he smiles at her
shot("18", "L10", () => LN("L11").at - 0.15, (u, x) => {
  const c = { x: -1.15, y: 0.9, z: -1.3, f: 2200, h0: 1100 }, tt = x.t;
  const lia = LIA(c, { pose: "back", look: -0.6, smile: lerp(0.1, 0.5, E((u - 0.6) / 0.5)), open: 1, t: tt, breath: 1 });
  const ben = BEN(c, tt, { tilt: -6, look: 0.5, lookY: 0.4, lean: lerp(0, -4, E((u - 0.2) / 0.6)), smile: lerp(0.15, 0.7, E((u - 0.5) / 0.5)) });
  const r = rm("night-calm", c, tt, { gap: 0 });
  return push(lerp(1, 1.04, E(u / x.dur)), 540, 960, () => { face(286, 953, 80); face(760, 1264, 70); return all(r, lia + ben); });
}, cap(330));
// ---- 19 L12 the ticking gets softer, his smile fades
shot("19", "L12", () => LN("L12").at - 0.1, (u, x) => {
  const c = camAt(-1.55, 1.12, 2.6, 1500, 1000), tt = x.t;
  const ben = BEN(c, tt, { tilt: -6, look: 0.5, lookY: lerp(0.4, -1, E((u - 0.5) / 0.5)), smile: lerp(0.7, 0, E((u - 0.1) / 0.4)), brow: lerp(0, 0.5, E((u - 0.1) / 0.4)), open: lerp(1, 1.15, E((u - 0.1) / 0.4)), breath: 1 - E((u - 0.6) / 0.2) });
  const r = rm("night-threat", c, tt, {});
  return push(lerp(1, 1.05, E(u / x.dur)), 540, 960, () => { face(465, 1000, 90); return all(r, ben); });
}, cap(330));
// ---- 20 L12 the lamp flame bends toward the roof and the cradle stops
shot("20", "L12", () => WD("L12", "softer", 1) - 0.15, (u, x) => {
  const c = camAt(-1.55, 1.3, 4.2, 900, 960), tt = x.t, k = E((u - 0.1) / 0.7);
  const r = rm("night-threat", c, tt, { bend: k, flame: lerp(1, 0.8, k), cradle: 4 * (1 - E((u - 0.2) / 0.9)) });
  return push(lerp(1, 1.05, E(u / x.dur)), 540, 960, () => all(r, ""));
}, cap(330));
// ---- 21 L13 silence; his knuckles whiten on the bolo
shot("21", "L13", () => LN("L13").at - 0.1, (u, x) => {
  const c = camAt(-1.66, 0.46, 2.6, 2600, 960), tt = x.t;
  const arms = { n: { W: [-6 + 0.4 * Math.sin(2 * Math.PI * 9 * tt), -45], E: [-17, -52], pose: u < 0.1 ? "hold" : "grip", ...(HAVE.white ? { white: E((u - 0.1) / 0.5) } : {}), bar: { d: 2.6, fill: "#5a4636" } }, f: BOLO_ARMS.f };   // white ramp 0.1-0.6 u: the spec gives no timing (assumption)
  arms.n.hold = TS.prop("bolo", 0, 0, 1, {}, tt); arms.n.holdRot = 35;   // SOL R1 FIX 7: the handle passes through the fist (centre = the fist's bar centre)
  const ben = BEN(c, tt, { tilt: -6, look: 0.5, lookY: 0.4, arms }, { bolo: false });
  const r = rm("night-threat", c, tt, {});
  return push(lerp(1, 1.04, E(u / x.dur)), 540, 960, () => all(r, ben));
}, cap(330));
// ---- 22 L13 the roof gap above the net: still, then the leaves bulge down
shot("22", "L13", () => LN("L13").end + 0.2, (u, x) => {
  const tt = x.t; TS.lightState("silence");
  const r = TS.roofClose(tt, { gap: 0, dip: E(u / 1.85), dust: 0.3 * E((u - 0.3) / 1.0) });
  return push(lerp(1, 1.06, E(u / 1.85)), 540, 760, () => r.back + r.front);
}, cap(330));
// ---- the room-view claw hand (T.clawHand, origin = wrist, fingers +y, forearm up) at the gap, clipped below the roof surface; K px per u (>= 140 px hand at 10)
function clawG(c, wrist, st, tt, clipY, K) {
  const id = `ch${CID++}`;
  return `<clipPath id="${id}"><rect x="0" y="${f(clipY)}" width="${W}" height="${H}"/></clipPath><g clip-path="url(#${id})">${clawPx(wrist[0], wrist[1], K, st, tt)}</g>`;
}
// ---- 23 L14 a clawed grey hand comes DOWN through the gap and pulls the leaves apart (roof close-up)
// SOL R1 FIX 9: the claws are drawn IN FRONT of the leaves they grip; they hook the leaf tips at u H23.uh and every hooked leaf tip follows the claw (the hand's pull vector, roofClose hooks);
// the hole is driven by that pull (not by time alone); hand rot +-6 deg (settling by the end), grip 0.3 -> 0.9. FIX 10: the hand ends gripping the hole's LEFT edge and stays there for all of shot 24.
// Positions / timings (wrist path, uh 0.5, pull (-110, +30) px, 0.3 s before the cut): assumptions, the fix gives only the rot, the grip and the rules.
const H23 = { dur: 2.28, uh: 0.5, uEnd: 1.98, A: [0, -270], B: [-10, -50], pull: [-110, -20], r: 110 };
function hand23(uu) {   // uu = seconds since the start of shot 23 (any value >= H23.uEnd = the held pose)
  const q = E((uu - H23.uh) / (H23.uEnd - H23.uh)), a = E(uu / H23.uh), GX = 540, GY = 640;
  const wx = lerp(GX + H23.A[0], GX + H23.B[0], a) + H23.pull[0] * q, wy = lerp(GY + H23.A[1], GY + H23.B[1], a) + H23.pull[1] * q;
  const grip = lerp(0.3, 0.9, E((uu - 0.1) / (H23.uEnd - 0.1))), rot = 6 * Math.sin(2 * Math.PI * uu / 0.9) * (1 - E((uu - 1.6) / 0.4));
  const g0 = lerp(0.3, 0.9, E((H23.uh - 0.1) / (H23.uEnd - 0.1))), w0x = GX + H23.B[0], w0y = GY + H23.B[1], tipsY = w0y + RC_K * (14.6 - 4 * (g0 - 0.5));   // the claw tips when they hook (they land on the leaf tips under the hole)
  const hooks = uu <= H23.uh ? [] : [-2.55, -0.85, 0.85, 2.55].map((fx) => ({ x: w0x + RC_K * fx * 1.3, y: tipsY, dx: H23.pull[0] * q, dy: H23.pull[1] * q, r: H23.r }));
  return { wx, wy, grip, rot, hooks, gap: lerp(0.15, 1, q) };   // the gap follows the pull
}
const hands23 = (r, h, tt) => { const id = `rk${CID++}`; return `<clipPath id="${id}"><path d="${r.holeD}"/><rect x="-40" y="${f(h.wy + 7 * RC_K)}" width="${W + 80}" height="${H}"/></clipPath><g clip-path="url(#${id})">${clawPx(h.wx, h.wy, RC_K, { grip: h.grip, rot: h.rot }, tt)}</g>` + r.front; };   // palm and forearm inside the hole, fingers + claws over the leaves below it (in front of them), the torn rim over the arm
shot("23", "L13", () => LN("L14").at - 0.15, (u, x) => {
  const tt = x.t; TS.lightState("silence");
  const h = hand23(u), dust = 0.3 + 0.7 * E((u - 0.4) / 0.5);
  const r = TS.roofClose(tt, { gap: h.gap, dust, dip: lerp(0.5, 0.2, E(u / x.dur)), hooks: h.hooks });
  return push(lerp(1, 1.06, E(u / x.dur)), 540, 760, () => r.back + hands23(r, h, tt) + "");
}, cap(330));
// ---- the tongue hanging from the gap (roof close-up: 16 px wide at the root narrowing to 9 px, #6a1424 with a wet line #ff8aa0, a drop at the tip)
const TONGUE_RC = { col: "#6a1424", wetc: "#ff8aa0" };
const tongueRc = (r, len, tt, o = {}) => { const K = 8; return `<g transform="translate(${f(r.GX)},${f(r.hole.y + r.hole.h * 0.25)}) scale(${sc(K)})">${T.tongue({ root: [0, 0], len, sway: 0.3, wave: 0.5, hl: tt * 18, t: tt, w0: 2.0, w1: 1.125, px: K, ink: 0.3, drop: 1, ...TONGUE_RC, ...o })}</g>`; };
// ---- the tongue hanging from the gap in the room view (26, 27): the set's own width
const tongueG = (c, len, tt, o = {}) => { const g = P(c, TS.GAP.X, TS.GAP.surfaceY, TS.GAP.Z), K = g.s / 100; return `<g transform="translate(${f(g.x)},${f(g.y)}) scale(${sc(K)})">${T.tongue({ root: [0, 0], len, sway: 0.4, hl: tt * 18, t: tt, w0: 2.0, w1: 0.9, px: K, ...o })}</g>`; };
// ---- the same tongue in 24b / 25: 10 px wide at the root (same colours), its tip + drop end 50-70 px above Lia's belly (the drop lands on world Y 0.76, as 5b)
const BELLY_Y = 0.76;
function tongueBelly(c, frac, tt, o = {}) {
  // SOL R1 FIX 13: the tip stops 60 px above the belly outline (the dome top, world Y 0.83) in screen px, the drop hangs from the tip, a 2 px waver (sway 0.03 = +-2 px at the tip) in every frame
  const g = P(c, TS.GAP.X, TS.GAP.surfaceY, TS.GAP.Z), K = g.s / 100, bel = P(c, 0.1, 0.83, TS.GAP.Z), full = (bel.y - 60 - g.y) / K / 150;
  return `<g transform="translate(${f(g.x)},${f(g.y)}) scale(${sc(K)})">${T.tongue({ root: [0, 0], len: full * frac, sway: 0.03, hl: tt * 18, t: tt, w0: 10 / K, w1: 5.6 / K, px: K, ink: 0.35, drop: 1, ...TONGUE_RC, ...o })}</g>`;
}
const FROZEN = { pose: "back", lookY: -1, open: 1.2 };
// ---- 24 / 24b L14 a long wet tongue slides down toward Lia's belly
// SOL R1 FIX 10 / 11: the hand stays gripping the hole's left edge (hand23 held pose, the leaves it hooked stay pulled); in the hole the creature's face in shadow fills the upper 60 % of it
// (T.heldFace at k 15.3 = the face 70 % of the hole width, brightness 0.4 = the 0.6 darkness, the mouth region 0.75 so the lips and the needle teeth read, two pinpoint yellow eyes + faint glow);
// the tongue comes out of the mouth (root at the mouth centre, the same 16 -> 9 px tongue as before) and hangs down out of the hole.
const FACE24 = { K: 15.3, rootY: 9.17 };
shot("24", "L14", () => WD("L14", "and") - 0.1, (u, x) => {
  const tt = x.t; TS.lightState("silence");
  const h = hand23(1e3), r = TS.roofClose(tt, { gap: 1, dip: 0.2, dust: 0.3, hooks: h.hooks });
  const K = FACE24.K, cx = r.hole.x + 60, cy = r.hole.y - 2, swing = 2.5 * Math.sin(2 * Math.PI * tt / 2.2) * Math.PI / 180;   // = heldFace's own swing
  const mx = cx - 21.83 * Math.sin(swing) * K, my = cy + (-31 + 21.83 * Math.cos(swing)) * K;   // the mouth centre on screen (heldFace's root (0, 9.17), rotated 180 about the face centre, then the swing about (0, -31))
  const face = T.heldFace({ k: K, t: tt, tongue: 0, drop: 0, lens: 2.2, open: 0.5 }), fid = `fk${CID++}`, mid = `fm${CID++}`, hid = `fh${CID++}`;
  const eye = (d) => `<circle cx="${f(cx + d * 4.4 * K)}" cy="${f(cy + 1.5 * K)}" r="30" fill="url(#${hid})"/><circle cx="${f(cx + d * 4.4 * K)}" cy="${f(cy + 1.5 * K)}" r="4.2" fill="#ffd84a"/><circle cx="${f(cx + d * 4.4 * K - 1)}" cy="${f(cy + 1.5 * K - 1)}" r="1.6" fill="#fff6c0"/>`;
  const faceG = `<clipPath id="${fid}"><path d="${r.holeD}"/></clipPath><clipPath id="${mid}"><ellipse cx="${f(mx)}" cy="${f(my + 14)}" rx="${f(9.5 * K)}" ry="${f(4.2 * K)}"/></clipPath><radialGradient id="${hid}"><stop offset="0" stop-color="#ffd84a" stop-opacity="0.35"/><stop offset="1" stop-color="#ffd84a" stop-opacity="0"/></radialGradient>`
    + `<g clip-path="url(#${fid})"><g transform="translate(${f(cx)},${f(cy)})" style="filter:brightness(0.4)">${face}</g><g clip-path="url(#${mid})"><g transform="translate(${f(cx)},${f(cy)})" style="filter:brightness(0.75)">${face}</g></g>${eye(-1)}${eye(1)}</g>`;
  const tg = rcClip(r, `<g transform="translate(${f(mx)},${f(my)}) scale(${sc(8)})">${T.tongue({ root: [0, 0], len: 1.02 * E(u / x.dur), sway: 0.3, wave: 0.5, hl: tt * 18, t: tt, w0: 2.0, w1: 1.125, px: 8, ink: 0.3, drop: 1, ...TONGUE_RC })}</g>`);
  return push(lerp(1, 1.06, E(u / x.dur)), 540, 760, () => r.back + faceG + tg + hands23(r, h, tt));   // precheck ASK 2 (approved): push as shot 23
}, cap(330));
shot("24b", "L14", () => WD("L14", "toward") - 0.1, (u, x) => {
  const c = camAt(-0.41, 1.25, 3.0, 650, 900), tt = x.t;
  const lia = LIA(c, { ...FROZEN, t: tt, breath: 1 }, { bowl: {} });   // SOL R1 FIX 12: the bowl at its world spot here too (as in 25)
  const r = rm("silence", c, tt, { gap: 1, dip: 0.3, dust: 0.2, opening: 1 });
  face(338, 1335, 70);
  return push(1, 540, 960, () => all(r, lia + tongueBelly(c, lerp(0.55, 1, ease(u / 1.0, "out")), tt)));
}, cap(330));
// ---- 25 L14 she is awake and frozen: tongue tip above her belly, her hand an inch from the salt
shot("25", "L14", () => WD("L14", "she") - 0.15, (u, x) => {
  const c = camAt(-0.31, 0.75, 3.0, 950, 1050), tt = x.t;
  const lia = LIA(c, { pose: "back", lookY: -0.6, open: 1.25, brow: 0.8, talk: 0.35, breath: 0, t: tt }, { bowl: {} });   // SOL R1 FIX 12: her arm stays across her belly (the rest pose of 24b), not hanging over the bed edge (handW [58, -12] put the elbow below the bed)
  const r = rm("silence", c, tt, { gap: 1, opening: 1 });
  return push(lerp(1, 1.05, E(u / x.dur)), 540, 1150, () => { face(150, 1211, 70); return all(r, lia + tongueBelly(c, 1, tt)); });
}, cap(330));
// ---- 26 L15 her husband springs up and swings the bolo at the hand: the blade tip crosses the wrist at the hit frame (u 0.6)
// SOL R1 FIX 14 (BLOCKING): the bolo stays IN his fist (T.person arms.n.hold, FIX 7 grip); the claw hand reaches DOWN through the gap on its long grey forearm to a wrist at Y 2.55;
// Ben steps (walkLegs, planted feet) to the bed edge, springs up from the floor, arm extended over his head; the blade tip meets the wrist at u 0.6 (5 px overlap).
export const HIT26 = 0.6;
const BEN26_D = 50, BEN26 = { Y: 0, turn: 0.75, weight: 0 }, BEN26Z = 2.15, BEN26X0 = -1.0, BEN26_STEP = 0.35, BEN26_SH = [-20, -133 + 3.5];
// the rig arm wrist W that puts the blade tip (local 52, -0.8 of the bolo prop, rotated by rot in the rig frame) on a screen point, for a body at X with a lean (affine map: two probes, exact)
function solveW(c, X0, lean, rot, target) {
  const X = xf("ben", { ...BEN26, X: X0, lean }), a = rot * Math.PI / 180;
  const pc = T.PEOPLE.ben, fist = (W) => { const E = T.ARM(BEN26_SH, W, { skin: pc.skin, shade: pc.skinS, lu: pc.lu, lf: pc.lf, uw: pc.uw, hint: [W[0] - 10, W[1] + 25], pose: "hold", bump: 1.2 }).E, d = [W[0] - E[0], W[1] - E[1]], L = Math.hypot(d[0], d[1]) || 1; return [W[0] + d[0] / L * 4.32, W[1] + d[1] / L * 4.32]; };   // the bolo's grip centre = the fist's bar centre, 4.32 u beyond the wrist along the forearm (see ARM hold)
  const tip = (F) => { const w = X.fwd(F[0] + 52 * Math.cos(a) + 0.8 * Math.sin(a), F[1] + 52 * Math.sin(a) - 0.8 * Math.cos(a)), p = P(c, w[0], w[1], BEN26Z); return [p.x, p.y]; };   // F = the grip centre in rig coords
  const t0 = tip([0, 0]), tx = tip([10, 0]), ty = tip([0, 10]), J = [[(tx[0] - t0[0]) / 10, (ty[0] - t0[0]) / 10], [(tx[1] - t0[1]) / 10, (ty[1] - t0[1]) / 10]], dx = target[0] - t0[0], dy = target[1] - t0[1], det = J[0][0] * J[1][1] - J[0][1] * J[1][0];
  const F = [(J[1][1] * dx - J[0][1] * dy) / det, (-J[1][0] * dx + J[0][0] * dy) / det];   // the grip centre that puts the tip on the target
  let W = F.slice();
  for (let i = 0; i < 6; i++) { const q = fist(W); W = [W[0] + F[0] - q[0], W[1] + F[1] - q[1]]; }   // the wrist that puts the fist's bar centre there (the forearm direction depends on W)
  return W;
}
const CAM26 = { x: -0.4, y: 0.9, z: -1.3, f: 1500, h0: 1409 };
const HAND26_K = 10;   // px per u: the claw hand in the room view is 146 px tall (>= 140)
const gapWrist = (c, dy = 34) => { const g = P(c, TS.GAP.X, TS.GAP.surfaceY, TS.GAP.Z); return [g.x, g.y + dy, g.y - 0.12 * g.s]; };
const WRIST26_Y = 2.55;
shot("26", "L15", () => LN("L15").at - 0.1, (u, x) => {
  const c = CAM26, tt = x.t, g0 = P(c, TS.GAP.X, TS.GAP.surfaceY, TS.GAP.Z);
  // the claw hand: wrist from just under the gap down to Y 2.55 by u 0.4 (assumption: the spec gives no timing), forearm long enough to reach the gap edge
  const wy = P(c, TS.GAP.X, lerp(3.3, WRIST26_Y, E(u / 0.4)), TS.GAP.Z).y, wr = [g0.x, wy, g0.y - 0.12 * g0.s], wrEnd = [g0.x, P(c, TS.GAP.X, WRIST26_Y, TS.GAP.Z).y];
  const lia = LIA(c, { pose: "back", lookY: -0.6, open: 1.25, brow: 0.8, breath: 0, t: tt }, { bowl: {} });   // the same arm across her belly as 24b and 25 (FIX 12 continuity)
  const step = E(u / BEN26_STEP), legs = T.walkLegs(step, "q", { who: "ben", stride: BEN26_D }), bx = BEN26X0 + legs.vel * step * 1.036 / 100;   // 1 stride: the stance feet never slide
  const lean = lerp(25, -8, E(u / 0.35)), rotR = u < 0.35 ? 35 : u < 0.6 ? lerp(35, -70, E((u - 0.35) / 0.25)) : -70, k = E((u - 0.6) / 0.3);
  const Wh = solveW(c, BEN26X0 + T.walkLegs(0, "q", { who: "ben", stride: BEN26_D }).vel * 1.036 / 100, -8, -70, [wrEnd[0], wrEnd[1] - 5]), Wp = [0, -150];   // Wh = the wrist that lands the tip 5 px past the hand's wrist at u 0.6
  const back = E((u - 0.8) / 0.5), ar = -70 * Math.PI / 180;
  const W = u < 0.35 ? [lerp(10, Wp[0], E(u / 0.35)), lerp(-100, Wp[1], E(u / 0.35))] : u < 0.6 ? [lerp(Wp[0], Wh[0], E((u - 0.35) / 0.25)), lerp(Wp[1], Wh[1], E((u - 0.35) / 0.25))] : [Wh[0] - 10 * back * Math.cos(ar), Wh[1] - 10 * back * Math.sin(ar)];
  const ben = T.person("ben", { turn: 0.75, weight: 0, legsJ: legs, lean, lookY: -1, look: 0.6, brow: 0.8 * k, talk: 0.5 * k, t: tt, breath: 1, arms: { n: { W, E: [W[0] - 10, W[1] + 25], pose: "hold", bar: { d: 2.6, fill: "#5a4636" }, hold: TS.prop("bolo", 0, 0, 1, {}, tt), holdRot: rotR + lean } } });
  const r = rm("silence", c, tt, { gap: 1, opening: 1 });
  faceP(c, "ben", { X: bx, Y: 0, turn: 0.75, lean, weight: 0 }, 2.15);
  const hand = clawG(c, [wr[0], wr[1]], { grip: 0.6, rot: 0, arm: (wr[1] - wr[2]) / HAND26_K + 4 }, tt, wr[2], HAND26_K);
  // contact: 3 dark-red flecks + 6 leaf bits fly from the wrist for 0.25 s after the hit frame
  let fl = ""; const tau = u - HIT26;
  if (tau >= 0 && tau < 0.25) {
    const o = 1 - tau / 0.25;
    for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + (i - 1) * 0.9 + (hash(i + 9) - 0.5) * 0.4, v = 220 + 90 * hash(i + 12); fl += `<ellipse cx="${f(wr[0] + Math.cos(a) * v * tau)}" cy="${f(wr[1] + Math.sin(a) * v * tau + 450 * tau * tau)}" rx="${f(5 - 2 * tau)}" ry="3" fill="#7a0f1e" opacity="${f(o)}" transform="rotate(${f(a * 57)} ${f(wr[0] + Math.cos(a) * v * tau)} ${f(wr[1] + Math.sin(a) * v * tau)})"/>`; }
    for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.55 + (hash(i + 30) - 0.5) * 0.3, v = 160 + 110 * hash(i + 33), px = wr[0] + Math.cos(a) * v * tau, py = wr[1] + Math.sin(a) * v * tau + 700 * tau * tau; fl += `<rect x="-6" y="-2.5" width="12" height="5" rx="2" fill="${i % 2 ? TS.M.nipa : TS.M.nipaS}" opacity="${f(o)}" transform="translate(${f(px)},${f(py)}) rotate(${f(tau * 700 * (hash(i + 36) - 0.5) + i * 50)})"/>`; }
  }
  return r.back + lia + tongueG(c, 1.72, tt) + hand + r.front + at(c, bx, 0, 2.15, feetShadow(26, 4, 2) + ben) + fl + r.light;   // Ben stands in front of the net now (Z 2.15 < 2.3): drawn over its front panel
}, cap(330));
// ---- 27 L15 the hand and tongue snap UP out of the gap (u 0-0.3, ease in); leaves and dust rain on Lia, who finally gasps (mouth 0.6)
shot("27", "L15", () => WD("L15", "something") - 0.1, (u, x) => {
  const c = camAt(-0.2, 1.9, 3.0, 560, 960), tt = x.t, up = ease(u / 0.3, "in"), wr = gapWrist(c);
  // SOL R1 FIX 15: the gasp: at u 0.3 the mouth opens to 0.7 and the eyes widen (open 1.25 -> 1.45), the head lifts 6 deg (headTurn), her hand presses the belly (grip 1 by u 0.6), breath rate x2 from u 0.3 to the end
  const g27 = E((u - 0.3) / 0.1), lia = LIA(c, { pose: "back", lookY: -1, open: lerp(1.25, 1.45, g27), talk: 0.7 * g27, headTurn: 6 * E((u - 0.3) / 0.2), breath: 1, breathVis: 1, grip: E((u - 0.3) / 0.3), t: tt + Math.max(0, u - 0.3) }, { bowl: {} });
  const r = rm("silence", c, tt, { gap: 1, dip: 0.6, dust: 1, opening: 1 });
  const hand = u < 0.3 ? clawG(c, [wr[0], wr[1] - up * 300], { grip: 0.6, rot: 0 }, tt, wr[2], 9) : "";
  face(249, 1699, 70);
  return push(lerp(1, 1.04, E(u / x.dur)), 540, 960, () => all(r, lia + (u < 0.3 ? tongueG(c, 1.72 * (1 - up), tt) : "") + hand));
}, cap(1250));
// ---- 28 L15 outside a winged shape flaps away across the moon
shot("28", "L15", () => WD("L15", "and") - 0.1, (u, x) => {
  const c = TS.CAM.exterior, tt = x.t, p = TS.lightState("night-threat"), cu = lerp(0.12, 0.92, u / x.dur);
  const r = TS.exterior(c, tt, { creature: cu, glow: 0.7 }), K = 2.24, q = r.creatureAt;
  const fl = `<g transform="translate(${f(q.x)},${f(q.y)}) scale(${sc(K)})">${T.flyer({ flap: Math.sin(2 * Math.PI * 2.2 * tt), moon: { cx: (r.moon.x - q.x) / K, cy: (r.moon.y - q.y) / K, r: r.moon.r / K }, bg: TS.M.moon, t: tt })}</g>`;
  return push(lerp(1, 1.04, E(u / x.dur)), 600, 560, () => r.back + fl + r.front + r.light);
}, cap(1600));
// ---- 29 L16 the torn gap with a smear of its blood: it will come back
const bl = (on = 1) => (HAVE.blood ? { blood: on } : {});
shot("29", "L15", () => LN("L16").at - 0.2, (u, x) => {
  const tt = x.t; TS.lightState("night-threat");
  const r = TS.roofClose(tt, { gap: 1, blood: 1, dust: 0.1 });
  return push(lerp(1, 1.25, E(u / 3.11)), 470, 760, () => r.back + r.front);
}, cap(330));
// ---- 30 / 30b L17 NIGHT 2: the exhausted husband falls asleep; the bolo slides off his knees
const night2 = (over = {}) => ({ gap: 1, cradle: 2, garlic: 1, salt: 1, ...bl(), ...over });
const BOLO_FLOOR = { X: -1.45, Y: 0.02, Z: 2.45 };
const boloFloor = (c, tt, rot = 8) => at(c, BOLO_FLOOR.X, BOLO_FLOOR.Y, BOLO_FLOOR.Z, prop("bolo", 0, 0, {}, tt, rot));
shot("30", "L16", () => LN("L17").at - 0.2, (u, x) => {
  const c = { x: -1.3, y: 0.9, z: -1.3, f: 2300, h0: 1150 }, tt = x.t;
  const tilt = T.tr([[0, -14], [0.6, -14], [1.0, -35], [1.2, -35], [1.4, -10], [2.0, -10], [2.6, -40]], u), open = T.tr([[0, 1], [0.6, 1], [1.0, 0.4], [1.2, 0.4], [1.4, 0.7], [2.0, 0.7], [2.6, 0.3]], u);
  const ben = BEN(c, tt, { tilt, open, look: 0.5, lookY: 0.3 });
  const lia = LIA(c, { pose: "back", lookY: -0.6, brow: 0.4, open: 1, breath: 1, t: tt }, { bowl: {} });   // SOL R1 FIX 16: Lia lies awake in the bed in the wide (same pose and place as shot 31)
  const r = rm("night-calm", c, tt, night2());
  return push(lerp(1, 1.05, E(u / x.dur)), 540, 960, () => { face(363, 997, 80); return all(r, lia + ben); });
}, cap(330));
shot("30b", "L17", () => WD("L17", "her") - 0.1, (u, x) => {
  const c = camAt(-1.55, 0.3, 2.6, 1300, 960), tt = x.t, k = E((u - 0.3) / 0.6), held = u < 0.4;
  const arms = { n: { W: [lerp(-6, -12, k), lerp(-45, -30, k)], E: [-17, -52], pose: u < 0.3 ? "hold" : "open", bar: { d: 2.6, fill: "#5a4636" } }, f: BOLO_ARMS.f };
  const ben = BEN(c, tt, { tilt: -40, open: 0.3, look: 0.5, lookY: 0.3, blink: clamp((tt - 68.49) / 0.1), arms }, { bolo: false });   // precheck ASK 3 (approved): the world bolo is drawn from u 0 (no midAbs -> prop switch at u 0.4)
  const r = rmT("night-calm", c, tt, night2());
  let bolo = "";
  {
    const q = E3((u - 0.4) / 0.5), X = lerp(-1.66, BOLO_FLOOR.X, q), Y = lerp(0.44, BOLO_FLOOR.Y, q), Z = lerp(2.55, BOLO_FLOOR.Z, q), bounce = u > 0.9 && u < 1.05 ? 4 * Math.sin(2 * Math.PI * (u - 0.9) / 0.15) : 0;
    bolo = at(c, X, Y, Z, prop("bolo", 0, 0, {}, tt, lerp(35, 8, q) + bounce));
  }
  return push(lerp(1, 1.05, E(u / x.dur)), 540, 960, () => all(r, ben + bolo));
}, cap(330));
function E3(v) { return ease(clamp(v), "in"); }
// ---- 31 L18 Lia lies awake with the salt beside her, listening for the ticking
shot("31", "L17", () => LN("L18").at - 0.2, (u, x) => {
  const c = camAt(-0.45, 0.75, 3.0, 800, 1100), tt = x.t;
  const lia = LIA(c, { pose: "back", lookY: -0.6, brow: 0.4, open: 1, blink: blinkAt(tt, [71.25]), breath: 1, t: tt }, { bowl: {} });
  const r = rmT("night-calm", c, tt, { gap: 1, ...bl() });
  return push(lerp(1, 1.08, E(u / 3.12)), 330, 1230, () => { face(324, 1236, 70); return all(r, lia); });
}, cap(330));
// ---- 32 / 32b L18 time passes, the lamp burns down, no ticking ever comes
shot("32", "L18", () => WD("L18", "it") - 0.4, (u, x) => {
  const c = { ...TS.CAM.bedroom, x: -0.45 }, tt = x.t, k = clamp(u / 2.02);   // FIX 7: camera 0.45 m left (same zoom): Ben fully inside
  const lia = LIA(c, { pose: "back", lookY: -0.2, open: 1, breath: 1, t: tt }, { bowl: {} });
  const ben = BEN(c, tt, { tilt: -40, open: 0.3, lookY: 0.3, breath: 1 }, { bolo: false });
  const r = rmT("night-calm", c, tt, { gap: 1, ...bl(), ...(HAVE.winMoon ? { winMoon: clamp(u / x.dur) } : {}) });
  return push(lerp(1, 1.05, E(u / x.dur)), 540, 1300, () => all(r, lia + ben + boloFloor(c, tt)));
}, cap(330));
shot("32b", "L18", () => WD("L18", "all") - 0.1, (u, x) => {
  const c = camAt(-0.62, 0.66, 3.0, 1300, 1000), tt = x.t;
  const lia = LIA(c, { pose: "back", lookY: -0.2, look: lerp(-0.1, 0.1, clamp(u / 1.9)), open: 1.0, blink: 0, breath: 1, t: tt }, { bowl: {} });
  const r = rmT("night-calm", c, tt, { gap: 1, ...bl() });
  return push(lerp(1, 1.06, E(u / x.dur)), 540, 960, () => { face(410, 1104, 70); return all(r, lia); });
}, cap(330));
// ---- 33 L19 a grain of dust falls past her; she slowly turns her eyes up
shot("33", "L18", () => LN("L19").at - 0.6, (u, x) => {
  // SOL R1 FIX 18: eyes fully up at u 0.2 (lookY -1), brow up 0.8, mouth parts 0.2 (talk 0.2, the same ramp); headTurn 0 -> 22 deg over u 0.25-0.85 ease in-out; push 1 -> 1.08 on her face
  const c = camAt(-0.3, 0.95, 3.0, 900, 1250), tt = x.t, g = E(u / 0.2), tn = E((u - 0.25) / 0.6);
  const lia = LIA(c, { pose: "back", lookY: lerp(-0.2, -1, g), brow: lerp(0, 0.8, g), open: lerp(1, 1.2, g), talk: 0.2 * g, breath: 1 - E((u - 0.8) / 0.2), ...(HAVE.headTurn ? { headTurn: 22 * tn } : {}), t: tt }, { bowl: {} });
  const r = rmT("silence", c, tt, { gap: 1, dust: 0.09, ...bl() });
  return push(lerp(1, 1.08, E(u / x.dur)), 162, 1583, () => { face(162, 1583, 70); return all(r, lia); });
}, cap(330));
// ---- 34 L20 HELD MOMENT: the neighbour's face hangs upside down through the gap and whispers
shot("34", "L19", () => LN("L19").end + 0.3, (u, x) => {
  TS.mood(1);
  // SOL R1 FIX 19: lip-sync from L20's words.json: "Shh" = purse (mouth width 0.6, open 0.1) for the word; "Don't wake him" = open 0.15-0.45 per syllable (peak on the vowel, 40 % into the word), closing to 0.15
  // between words. open -> lens = max(0.6, 2.6 * open): the teeth stay a sliver. Rest (before / after the words) = open 0.15. The face is drawn upside down by heldFace, so the mouth opens the right way by itself.
  const L = LN("L20"), tl = x.t - L.at, ww = L.words, bump = (a, b) => { const d = b - a, v = (tl - a) / d; return v > 0 && v < 1 ? Math.sin(Math.PI * Math.pow(v, 0.75)) : 0; };   // 0 -> 1 -> 0 over the word, peak ~40 %
  const shh = ww[0], pr = E((tl - shh[1] + 0.06) / 0.06) * (1 - E((tl - shh[2]) / 0.08));
  const opn = lerp(0.15, 0.45, Math.max(bump(ww[1][1], ww[1][2]), bump(ww[2][1], ww[2][2]), bump(ww[3][1], ww[3][2]))), op = lerp(opn, 0.1, pr);
  const body = T.heldFace({ t: u, tongue: 0.14, drop: 0.85, lens: Math.max(0.6, 2.6 * op), mw: lerp(1, 0.6, pr) });
  // the lamp's warm wash on the whole frame (screen blend, #ff9a24): lifts the hair mass and the back wall to the luminance floor (FIX 5)
  const wash = `<radialGradient id="hfWash" cx="0.5" cy="0.55" r="0.85"><stop offset="0" stop-color="#ff9a24" stop-opacity="0.26"/><stop offset="0.6" stop-color="#ff9a24" stop-opacity="0.16"/><stop offset="1" stop-color="#ff9a24" stop-opacity="0.1"/></radialGradient><rect width="${W}" height="${H}" fill="url(#hfWash)" style="mix-blend-mode:screen"/>`;
  return push(lerp(1, 1.04, E(u / 2.4)), 540, 1010, () => { face(540, 1010, 260); return body + wash; });
}, cap(1560, { grade: false, vig: 0.5 }));   // FIX 5: no grade, vignette at half strength
// ---- 35 L21 this time she moves: her hand closes on the salt bowl
shot("35", "L21", () => LN("L21").at - 0.1, (u, x) => {
  // SOL R1 FIX 20 (BLOCKING): one continuous arm, elbow always below the torso line (IK from the shoulder to the hand, liaPose); start = the rest pose of shot 33 (hand across the belly);
  // the hand slides to the bowl rim in 0.25 s and closes (grip 1) by u 0.45
  const c = camAt(-0.29, 0.5, 3.0, 1600, 1000), tt = x.t, sl = E(u / 0.25), W = [lerp(LIARST.W[0], 57, sl), lerp(LIARST.W[1], -7, sl)];
  const lia = LIA(c, { pose: "back", ...liaPose(W, sl), grip: E((u - 0.25) / 0.2), t: tt, breath: 1 }, { bowl: {} });
  const r = rm("silence", c, tt, { gap: 1, ...bl() });
  return push(lerp(1, 1.05, E(u / x.dur)), 540, 960, () => all(r, lia));
}, cap(330));
// ---- 36 L21 she throws the salt straight up into the face; it sparkles in the lamp light
const HEAD_AT = { X: 0.1, Y: 2.95, Z: 3.0 };
function hangHead(c, tt, st) {
  const p = P(c, HEAD_AT.X, st.Y ?? HEAD_AT.Y, HEAD_AT.Z), K = p.s / 100;
  const hd = HAVE.heldK ? `<g transform="translate(${f(p.x)},${f(p.y)})">${T.heldFace({ t: tt, k: K, open: st.open, lens: st.lens })}</g>` : `<g transform="translate(${f(p.x)},${f(p.y)}) scale(${sc(K)}) rotate(180)">${T.nightHead({ fx: 0.75, smile: 1, lens: st.lens, open: st.open, gravRot: -180, detail: 1 })}</g>`;
  return hd;
}
// SOL R1 FIX 21 (BLOCKING): the throw. Same fist on the bowl as 35's last frame (the bowl hangs from the hand at the same offset); the bowl rises (u 0-0.35) and tips 0 -> 70 deg over u 0.25-0.5,
// the salt is EMITTED from the rim over those 0.25 s and flies to the face (0.35 s, ~2.5 px per frame of lateral spread), the heap empties as the grains leave,
// the flash starts when the first grains reach the face (u 0.6); at u 0.5 the hand opens and the bowl drops back on the bed. Timings: assumptions (the fix gives the 0.25 s and the 70 deg only).
const TH = { rise: 0.35, t0: 0.25, tip: 0.25, fly: 0.35, N: 90, off: [-1, 7], restBowl: [56, -6.5] };
const Rm = (r, v) => { const a = r * Math.PI / 180; return [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a)]; };
const throwW = (u) => { const k = E(u / TH.rise); return [lerp(57, 48, k), lerp(-7, -72, k)]; };
const throwRot = (u) => 70 * E((u - TH.t0) / TH.tip);
shot("36", "L21", () => WD("L21", "threw") - 0.12, (u, x) => {
  const c = camAt(-0.2, 1.95, 3.0, 640, 960), tt = x.t, W = throwW(Math.min(u, 0.5)), rot = throwRot(u), salt = 1 - E((u - TH.t0) / TH.tip), held = u < 0.5;
  const rel = E((u - 0.5) / 0.2), b0 = (() => { const q = Rm(70, TH.off); const w = throwW(0.5); return [w[0] + q[0], w[1] + q[1]]; })();
  const bowl = held ? `<g transform="translate(${f(W[0])},${f(W[1])}) rotate(${f(rot)}) translate(${TH.off[0]},${TH.off[1]})">${TS.prop("bowl", 0, 0, 1, salt < 1 ? { salt } : {}, tt)}</g>`
    : bowlG(tt, lerp(b0[0], TH.restBowl[0], rel), lerp(b0[1], TH.restBowl[1], E3((u - 0.5) / 0.2)), 70, 0);
  const lia = at(c, -0.85, BEDY, 3.0, ell(88, 3, 90, 3.2, 0.3) + liaRaw({ pose: "back", ...liaPose(W, 1), grip: held ? 1 : 0, lookY: -1, t: tt, breath: 1 }) + bowl + liaArm({ ...liaPose(W, 1), grip: held ? 1 : 0 }));
  // the stream: grain i leaves the rim at te, flies straight to the face in TH.fly s, spreading 2.5 px per frame
  const p0 = P(c, -0.85, BEDY, 3.0), fc = P(c, HEAD_AT.X, HEAD_AT.Y, HEAD_AT.Z);
  let gr = "";
  for (let i = 0; i < TH.N; i++) {
    const te = TH.t0 + TH.tip * (i + hash(i + 40)) / TH.N, tau = u - te; if (tau < 0 || tau > TH.fly) continue;
    const w = throwW(te), q = Rm(throwRot(te), [7.4, 0.6]), lip = [p0.x + (w[0] + q[0]) * p0.s / 100, p0.y + (w[1] + q[1]) * p0.s / 100];
    const tg = [fc.x + (hash(i + 70) - 0.5) * 40, fc.y + 20 + (hash(i + 71) - 0.5) * 40], fr = tau / TH.fly, dx = tg[0] - lip[0], dy = tg[1] - lip[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, sp = (hash(i + 50) * 2 - 1) * 2.5 * tau * FPS;
    const px = lip[0] + dx * fr + nx * sp, py = lip[1] + dy * fr + ny * sp, tl = 0.05 / TH.fly;
    gr += `<line x1="${f(px - dx * tl)}" y1="${f(py - dy * tl)}" x2="${f(px)}" y2="${f(py)}" stroke="#fff6e0" stroke-width="${f(2 + 2 * hash(i + 60))}" stroke-linecap="round" opacity="0.8"/><circle cx="${f(px)}" cy="${f(py)}" r="${f(2.2 + 2.2 * hash(i + 61))}" fill="#ffffff"/>`;
  }
  const t1 = TH.t0 + TH.fly, flash = T.tr([[t1, 0], [t1 + 0.18, 1], [t1 + 0.35, 1], [1.3, 0]], u), sk = E((u - 0.75) / 0.15);
  const p = TS.lightState("silence"), r = TS.room(c, tt, { ...p, sillBowl: false, gap: 1, flash, ...(HAVE.flashFrom ? { flashFrom: [-0.05, 2.5, 3.0] } : {}), ...bl() });
  const head = hangHead(c, tt, { open: lerp(0.7, 0, sk), lens: lerp(0.8, 3.4, sk) });
  face(732, 320, 100); face(207, 1837, 70);
  return all(r, head + lia + gr);
}, cap(1150));
// ---- 37 / 37b L22 the face shrieks and jerks up out of the gap; the husband wakes; the village wakes
shot("37", "L21", () => LN("L21").end + 0.1, (u, x) => {
  const c = { x: -0.6, y: 1.2, z: -1.3, f: 1300, h0: 1300 }, tt = x.t, k = E((u - 0.1) / 0.15);
  const lia = LIA(c, { pose: "back", ...liaPose(T.tr([[0, [48, -72]], [0.8, [79.5, -28.2]]], u), 1 - E(u / 0.8)), talk: 0.6, lookY: -1, t: tt, breath: 1 }, { bowl: { x: TH.restBowl[0], y: TH.restBowl[1], rot: 70, salt: 0 } });   // FIX 21: the bowl lies tipped and empty on the bed (where 36 drops it), the arm comes back by IK, elbow low
  const ben = BEN(c, tt, { tilt: lerp(-40, 0, k), lean: lerp(-10, 8, k), open: lerp(0.3, 1.2, k), brow: 0.6, lookY: -1, look: 0.5 }, { bolo: false });
  const p = TS.lightState("silence"), r = TS.room(c, tt, { ...p, sillBowl: false, gap: 1, flash: 0, dust: 1, ...bl() });
  const gp = P(c, HEAD_AT.X, TS.GAP.surfaceY, HEAD_AT.Z), id = `hc${CID++}`;
  const head = u < 0.25 ? `<clipPath id="${id}"><rect x="0" y="${f(gp.y - 0.06 * gp.s)}" width="${W}" height="${H}"/></clipPath><g clip-path="url(#${id})">${hangHead(c, tt, { Y: lerp(2.95, 3.6, E(u / 0.25)), open: 0, lens: 3.4 })}</g>` : "";
  face(207, 1313, 70);
  return push(1, 540, 960, () => all(r, head + lia + ben + boloFloor(c, tt)));
}, cap(330));
shot("37b", "L22", () => WD("L22", "woke") - 0.15, (u, x) => {
  // SOL R1 FIX 22: the camera widens (focal 1300 -> 950) so the 3 far huts (screen x 150-410) are inside the frame; their windows light one by one, 0.35 s apart from u 0.3 (lights is the 0..1 over the 3 huts); dogs on the first light (tk-mix)
  const p = TS.lightState("night-calm"), r = TS.exterior({ ...TS.CAM.exterior, f: 950 }, x.t, { lights: clamp((u - 0.3) / 1.05), glow: 1 });
  return push(lerp(1, 1.05, E(u / x.dur)), 540, 900, () => all(r, ""));
}, cap(1600));
// ---- 38 L23 MORNING: the nice neighbour waves from her gate, smiling
const gateSela = (c, tt, wave, k) => {
  const W0 = [-20 + wave, -154], sela = T.person("sela", { turn: -0.75, smile: 1, weight: 0.6, blink: blinkAt(tt, [88.9]), t: tt, breath: 1, arms: { n: { W: W0, E: [-22, -128], pose: "open", bandage: true } } });
  return at(c, TS.HAND.X - 0.2, 0, TS.STAND.gate.Z, feetShadow(26, 4, 0) + sela);
};
shot("38", "L22", () => LN("L22").end + 0.45, (u, x) => {
  TS.mood("morn"); const c = TS.gateCam(lerp(0, 0.12, E(u / 3.12))), tt = x.t, r = TS.gate(c, tt, {});
  return all(r, gateSela(c, tt, u >= 0.4 ? 8 * Math.sin(2 * Math.PI * 1.6 * (u - 0.4)) : 0));
}, cap(1650, { grade: false }));
// ---- 39 L23 her raised hand is wrapped in a bandage with a red spot
shot("39", "L23", () => WD("L23", "gate") + 0.1, (u, x) => {
  TS.mood("morn"); const c = TS.gateCam(lerp(0.12, 1, E(u / 2.2))), tt = x.t, r = TS.gate(c, tt, {}), uu = tt - 86.91;
  const decay = 1 - E(u / 0.3);
  return all(r, gateSela(c, tt, decay * 8 * Math.sin(2 * Math.PI * 1.6 * (uu - 0.4))));
}, cap(1650, { grade: false }));
// ---- 40 / 40b L24 the baby is safe with the family; outside the window the neighbour smiles in
const WINQ = (c) => TS.WINDOW && [P(c, TS.WINDOW.x0, TS.WINDOW.y1, TS.WINDOW.Z), P(c, TS.WINDOW.x1, TS.WINDOW.y1, TS.WINDOW.Z), P(c, TS.WINDOW.x1, TS.WINDOW.y0, TS.WINDOW.Z), P(c, TS.WINDOW.x0, TS.WINDOW.y0, TS.WINDOW.Z)];
function family(c, tt, u, selaFx, walk = null) {
  const yawn = u > 0.4 && u < 1.4 ? Math.sin(Math.PI * (u - 0.4) / 1.0) : 0, lk = { lookY: 0.6, smile: 0.6, t: tt, breath: 1 };
  const lola = T.person("lola", { turn: 0.75, ...lk }), ben = T.person("ben", { turn: -0.75, ...lk });
  const lia = T.person("lia", { turn: -0.75, belly: 0.25, weight: 0.2, tilt: 14, lookY: 1, smile: 0.7, open: 0.75, t: tt, breath: 1, arms: { n: { W: [2, -100], E: [-17, -108], pose: "palm" }, f: { W: [6, -112], E: [14, -110], pose: "palm" } }, mid: `<g transform="translate(4,-110) rotate(-28)">${T.newborn({ t: tt, yawn })}</g>` });
  const sela = walk ? T.person("sela", { view: "q", turn: 0.75, weight: 0, legsJ: walk.legs, headFx: 0.3, smile: 1, blink: 0, t: tt, breath: 1, ...(walk.arms ? { arms: walk.arms } : {}) }) : T.person("sela", { view: "f", headFx: selaFx, smile: 1, blink: 0, t: tt, breath: 1 });
  const q = WINQ(c), id = `wn${CID++}`, pts = q.map((p) => `${f(p.x)},${f(p.y)}`).join(" ");
  const win = `<clipPath id="${id}"><polygon points="${pts}"/></clipPath><g clip-path="url(#${id})">${at(c, walk ? walk.X : 1.35, -0.3 + (walk?.bob ?? 0) * 0.976 / 100, 5.4, sela)}</g>`;
  return win + at(c, -1.45, 0, 2.6, feetShadow(24, 4, 0) + lola) + at(c, -0.25, 0, 2.45, feetShadow(26, 4, 0) + ben) + at(c, -0.85, 0, 2.2, feetShadow(26, 4, 0) + lia);
}
const CAM40 = { ...TS.CAM.bedroom, x: -0.45 };   // FIX 7: camera 0.45 m left (same zoom): Lola is fully inside, >= 30 px margin
// SOL R1 FIX 23: the lamp's screen-blend flare / glow keeps 0.4 of its strength inside every face circle (soft edge, r x 1.5); the faces themselves keep their normal light (drawn under it)
function dimLight(light, faces) {
  const id = `dl${CID++}`;
  return `<defs><radialGradient id="${id}g"><stop offset="0" stop-color="#666"/><stop offset="0.6" stop-color="#666"/><stop offset="1" stop-color="#fff"/></radialGradient><mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#fff"/>${faces.map((q) => `<circle cx="${f(q.x)}" cy="${f(q.y)}" r="${f(q.r * 1.5)}" fill="url(#${id}g)"/>`).join("")}</mask></defs><g mask="url(#${id})">${light}</g>`;
}
shot("40", "L23", () => LN("L23").end + 0.5, (u, x) => {
  const c = CAM40, tt = x.t, r = rm("warm", c, tt, { cradle: 0, garlic: 1, salt: 1 });
  const g = family(c, tt, u, 0.75);
  const i40 = FACES.length;
  faceP(c, "lola", { X: -1.45, Y: 0, turn: 0.75 }, 2.6); faceP(c, "ben", { X: -0.25, Y: 0, turn: -0.75 }, 2.45); faceP(c, "lia", { X: -0.85, Y: 0, turn: -0.75, weight: 0.2 }, 2.2);
  const f40 = FACES.slice(i40).map((q) => ({ ...q }));
  return push(lerp(1, 1.04, E(u / x.dur)), 540, 960, () => r.back + g + r.front + dimLight(r.light, f40));
}, cap(330));
shot("40b", "L24", () => WD("L24", "she") - 0.15, (u, x) => {
  const k = E(u / 1.6), c = lerpC(CAM40, camAt(1.35, 1.15, 4.6, 700, 900), k), tt = x.t, r = rm("warm", c, tt, { cradle: 0, garlic: 1, salt: 1 });
  // FIX 6: she walks past the window outside, left -> right, 1.5 cycles (phase eased, root travel = vel * phase: no slide), head turned toward the window, smiling
  // SOL R1 FIX 24: body bob 2.5 % of her height (162 u -> 4.05 u peak to peak) at the step rhythm of T.walkLegs (2 bobs per cycle, lowest at heel strike), arms swing +-12 deg opposite to the legs about the shoulder,
  // and she is COMPLETELY past the right jamb 0.25 s before the shot ends: at the end camera the window is screen x 295-855, she (Z 5.4, 616 px/m, silhouette +-150 px with the arm swing) is hidden at X 0.7 and measured clear of the
  // jamb (arm swing included) from X 2.15 (stills check: X 2.0 still shows the near arm at the jamb, 2.25 clears 0.4 s early): 1.45 m = 2.175 cycles (vel 0.667 m/cycle) over u 0 - (dur - 0.25), eased half / half with linear so the pace stays ~1 cycle/s at most
  const v24 = clamp(u / (x.dur - 0.25)), wph = 2.175 * (0.5 * v24 + 0.5 * E(v24)), wl = T.walkLegs(wph, "q"), PS = T.PEOPLE.sela, swing = (S, side, th) => { const d0 = side < 0 ? [5, (PS.lu + PS.lf) * 0.985] : [1.2, (PS.lu + PS.lf) * 0.995], a = th * Math.PI / 180; return [S[0] + d0[0] * Math.cos(a) + d0[1] * Math.sin(a), S[1] - d0[0] * Math.sin(a) + d0[1] * Math.cos(a)]; };
  const th = 12 * Math.cos(2 * Math.PI * (wph - 0.1)), selaArms = { n: { W: swing([PS.shN, PS.shY], -1, -th), pose: "open" }, f: { W: swing([PS.shF, PS.shY], 1, th), pose: "open" } };
  const g = family(c, tt, u + 1.0, 0, { legs: wl, X: 0.7 + wl.vel / 100 * wph, bob: 4.05 * 0.5 * (1 - Math.cos(4 * Math.PI * wph)), arms: selaArms });
  const sp = P(c, 1.35, 1.2, 5.4); face(sp.x, sp.y, 62);
  return push(lerp(1, 1.03, E((u - 1.6) / (x.dur - 1.6))), 540, 900, () => r.back + g + r.front + r.light);
}, cap(330));
// ---- 41 / 41b L25 YOUR bedroom ceiling at night, a faint tapping far away
// SOL R1 FIX 25: ONE continuous push across 41 -> 41b -> 42 (the snap the review saw is at 102.72 = 41b -> 42; 41 -> 41b jumped too, 1.06 -> 1.15): scale 1 -> 1.5 and anchor (540,900) -> (750,968) (the crack tip) on ONE ease
// from 41's start to 42's end, so every cut starts exactly at the previous shot's end scale / anchor / speed
const PUSH41 = { s1: 1.5, a1: [750, 968] };
const push41 = (t, fn) => { const a = SHOTS.find((q) => q.id === "41"), b = SHOTS.find((q) => q.id === "42"), e = E((t - a.at) / (b.end - a.at)); return push(lerp(1, PUSH41.s1, e), lerp(540, PUSH41.a1[0], e), lerp(900, PUSH41.a1[1], e), fn); };
shot("41", "L24", () => LN("L24").end + 0.4, (u, x) => { TS.mood(0); const r = TS.yourRoom(null, x.t, { drop: 0 }); return push41(x.t, () => all(r, "")); }, cap(1500));
shot("41b", "L25", () => WD("L25", "tapping") - 0.1, (u, x) => { TS.mood(0); const r = TS.yourRoom(null, x.t, { drop: 0 }); return push41(x.t, () => all(r, "")); }, cap(1500));
// ---- 42 L26 the tapping stops; a drop forms on the crack and falls toward you; cut
shot("42", "L25", () => LN("L25").end + 0.6, (u, x) => {
  // SOL R1 FIX 26: the drop keeps falling to the LAST frame: the fall (0.7 -> 0.98) runs 105.90 -> the shot's end (no hold, no freeze) and its end point is the bottom edge of the frame at the last frame
  // (dropY = the scene y that the push maps to 1920), where it has grown to its full 420 px tall (140 px radius)
  const dY = PUSH41.a1[1] + (H - PUSH41.a1[1]) / PUSH41.s1;
  TS.mood(0); const d = T.tr([[103.07, 0, "linear"], [105.57, 0.7, "linear"], [105.90, 0.7, "linear"], [x.s.end, 0.98, "linear"]], x.t), r = TS.yourRoom(null, x.t, { drop: d, dropY: dY });
  return push41(x.t, () => all(r, ""));
}, cap(1500));

// ---------------------------------------------------------------- timeline
export const CLAMPED = [];
for (const s of SHOTS) { const ln = LINE[s.line]; let a = s.off(); if (a < ln.at - 0.12) { CLAMPED.push(s.id); a = ln.at - 0.12; } s.at = Math.max(0, a); }
SHOTS.forEach((s, i) => { s.end = i + 1 < SHOTS.length ? SHOTS[i + 1].at : DUR; });
for (const s of SHOTS) if (s.end - s.at < 0.2) throw new Error("shot too short " + s.id + " " + s.at.toFixed(2) + "-" + s.end.toFixed(2));
for (let i = 1; i < SHOTS.length; i++) if (SHOTS[i].at < SHOTS[i - 1].at) throw new Error("shots out of order " + SHOTS[i].id);

export const TIMELINE = SHOTS;
export const WDt = WD, WEt = WE;
const holdEnd = (i) => Math.min(i + 1 < ORDER.length ? LINE[ORDER[i + 1]].at - 0.13 : 1e9, LINE[ORDER[i]].end + 0.3, ...SHOTS.filter((q) => q.at >= LINE[ORDER[i]].end).map((q) => q.at));   // the 0.3 s tail never runs into the next shot (CAPTION_CARRY)
const lineAtTime = (t) => { let k = null; ORDER.forEach((id, i) => { const ln = LINE[id]; if (t >= ln.at - 0.04 && t < holdEnd(i)) k = ln; }); return k; };

// ---------------------------------------------------------------- captions (capY fixed per shot by the spec)
const OPT = { key: KEY, keyColor: "#ffc04a", maxFs: 74, width: 940, wrapAt: 19, reveal: true };
function capBox(ph, y) {
  const ws = ph.ws.map((q) => q[0]), len = (a) => a.join(" ").length;
  let k = ws.length;
  if (len(ws) > OPT.wrapAt && ws.length > 1) { let best = 1e9; for (let i = 1; i < ws.length; i++) { const d = Math.abs(len(ws.slice(0, i)) - len(ws.slice(i))); if (d < best) { best = d; k = i; } } }
  const rows = k < ws.length ? [ws.slice(0, k), ws.slice(k)] : [ws], mx = Math.max(...rows.map(len)), fs = Math.min(OPT.maxFs, Math.round(OPT.width / Math.max(1, mx * 0.6)));
  const w = mx * fs * 0.6 + 24, h = rows.length * fs * 1.08 + 12;
  return { x0: 540 - w / 2, x1: 540 + w / 2, y0: y - h / 2, y1: y + h / 2 };
}
function shotAt(time) { let s = SHOTS[0]; for (const q of SHOTS) if (time >= q.at) s = q; return s; }
const capY = (time) => shotAt(time).capY ?? 330;
function captions(t) {
  const ln = lineAtTime(t); if (!ln) return "";
  const u = t - ln.at; let pi = -1; for (let i = 0; i < ln.phrases.length; i++) if (u >= ln.phrases[i].at - 0.04) pi = i;
  if (pi < 0) return "";
  return captionSvg(ln.phrases, u, { ...OPT, y: capY(t) });
}
export const SUBS = { on: true };
function bodyAt(time) {
  TS.resetIds(); T.resetIds(); CID = 0;
  const s = shotAt(time), t = Math.min(time, DUR - 1e-6), u = t - s.at, ln = lineAtTime(t) || LINE[s.line];
  return { body: frame(s.fn(u, { ln, lu: t - ln.at, t, s, dur: s.end - s.at }), s.grade !== false, s.vig ?? 1), shot: s.id };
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
    if (pi >= 0) { const b = capBox(ln.phrases[pi], capY(time)); caption = { x0: b.x0, y0: b.y0, x1: b.x1, y1: b.y1 }; captionLine = ln.id; }
  }
  return { shot: p.shot, faces: p.faces.map((q, i) => ({ id: "f" + i, x: q.x, y: q.y, r: q.r })), props: [], caption, captionLine };
}
export function draw(time) { const p = parts(time); return p.pic + (SUBS.on ? p.cap : "") + "</svg>"; }
