// White foam, red foam (Egle): THE SCENES of part A, shots 1-9c, 12a, 12b, 25b, 26 (composer SA, 24 Dec 2026). One function per framing takes a plain state and returns the frame's body; draw(shot, t, x) types the motion of each shot.
// Used by storyboards/series/legend/egle/s1.mjs only. SHOT-SPEC.md part A, briefs/S0-notes.md. Pure in the board's time: s = seconds since the cut, words from x.word / x.LINE; no film time is written here.
import * as EG from "./legend-eg-look.mjs";
import * as EP from "./legend-eg-plan.mjs";
import * as HA from "./legend-eg-hall.mjs";
import * as SH from "./legend-eg-shore.mjs";
import * as F from "./legend-eg-foam.mjs";
import * as K from "./folklore/cast/eg-snake.mjs";
import * as SC from "./folklore/cast/eg-scythe.mjs";
import { taperLine } from "./folklore/cast/eg-snake-head.mjs";
import { kidHead, manHead } from "./folklore/cast/eg-heads.mjs";
import { flatHand } from "./folklore/cast/eg-hands.mjs";
import { EMV, draw as figs, aimCam, spot, headPx, moods, mix2, kf, soft, resetBase } from "./folklore/cast/eg-moves.mjs";
import { camera, reach, within, solved } from "./folklore/base/figure.mjs";
import { standing, hang } from "./folklore/base/stand.mjs";
import { swinging } from "./folklore/base/swing.mjs";
import { walkPose } from "./folklore/base/moves-ground.mjs";
import { makeEgle } from "./folklore/base/people/eg-egle.mjs";
import { makeKid } from "./folklore/base/people/eg-kids.mjs";
import { makeYoung } from "./folklore/base/people/eg-brothers.mjs";
const { M, E, lerp, clamp, mix, hash } = EG, V = EP.VIEWS, TAU = Math.PI * 2, R1 = (v) => Math.round(v * 10) / 10;
const G = (tr, s) => (tr && s ? `<g transform="${tr}">${s}</g>` : s), op = (a, s) => (a >= 0.995 ? s : a <= 0.005 ? "" : `<g opacity="${a.toFixed(3)}">${s}</g>`);
const once = {}, make = (id, f) => (once[id] ??= f());
let X = null;                                                                    // the kit of the frame that is being drawn
const egle = makeEgle(), girlN = makeKid(3, { night: true }), kids = [0, 1, 2, 3].map((i) => makeKid(i)), young = makeYoung({ hat: true });
const AMB = (side, a = 0.9) => ({ side, col: E.rimAmber, a }), ICE = (side, a = 0.9) => ({ side, col: E.rimIce, a }), GOLD = (side, a = 0.95) => ({ side, col: E.rimGold, a });
const drift = (u, z0, z1, p = [540, 960], d = [0, 0]) => { const e = u * u * (3 - 2 * u) * 0.35 + u * 0.65; return EP.cam(lerp(z0, z1, e), p, [d[0] * e, d[1] * e]); };
const sp = (P, closed = false) => EG.smoothPath(P, closed);
const inked = (d, fill, w) => `<path d="${d}" fill="${fill}" stroke="${E.ink}" stroke-width="${R1(w)}" stroke-linejoin="round"/>`;
const fill = (d, c, a = 1) => `<path d="${d}" fill="${c}"${a < 1 ? ` opacity="${a}"` : ""}/>`;
const says = (id, t) => { const L = X.LINE[id]; if (!L) return 0; const on = soft(L.at - 0.06, L.at + 0.08, t) * (1 - soft(L.voEnd - 0.02, L.voEnd + 0.16, t)); return on * (0.3 + 0.7 * clamp(X.talk(id, t) * 1.6)); };   // his throat: 0..1
const warmly = (u, f) => { EG.mood("hall", "warm", u); M.skin = mix(M.skin, M.skinL, 0.42); const r = f(); EG.mood(X.mood); return r; };   // the children are the only warm thing under the sea
const clipBox = (d, s) => { const id = EG.uid("sa"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${s}</g>`; };

// the yellow blanket: top = its upper edge on screen; woven border, folds, a dark side
function sheetArt(top, yB, w, seed, x0 = top[0][0], x1 = top[top.length - 1][0]) {
  const hem = (P, dy) => P.map(([a, b]) => [a, b + dy]), d = sp(top) + `L${R1(top[top.length - 1][0])} ${yB}L${R1(top[0][0])} ${yB}Z`, back = (P) => sp(P.slice().reverse()).replace(/^M/, "L"), band = (a, b) => sp(hem(top, a)) + back(hem(top, b)) + "Z"; let f = "", zig = "";
  for (let i = 0; i < 6; i++) { const x = lerp(x0 + 40, x1 - 40, (i + 0.5) / 6), y = top.reduce((m, p) => (Math.abs(p[0] - x) < Math.abs(m[0] - x) ? p : m))[1] + 62; f += taperLine([[x, y], [x + 10 * Math.sin(i * 2 + seed), y + 60], [x + 26 * Math.sin(i * 1.3 + seed), y + 150]], 7, { a: 0.1, b: 0.95 }); }
  const P = hem(top, 38); for (let i = 0; i < P.length - 1; i++) { const n = Math.max(1, Math.round(Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]) / 46)); for (let q = 0; q < n; q++) { const a = [lerp(P[i][0], P[i + 1][0], q / n), lerp(P[i][1], P[i + 1][1], q / n)], b = [lerp(P[i][0], P[i + 1][0], (q + 1) / n), lerp(P[i][1], P[i + 1][1], (q + 1) / n)], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; zig += `M${R1(a[0])} ${R1(a[1])}L${R1(m[0])} ${R1(m[1] - 11)}L${R1(b[0])} ${R1(b[1])}L${R1(m[0])} ${R1(m[1] + 11)}Z`; } }
  return `<path d="${d}" fill="${M.dress}" stroke="${E.ink}" stroke-width="${w * 1.25}" stroke-linejoin="round"/>` + clipBox(d, fill(sp([[x1 - 190, 1180], [x1 - 60, 1240], [x1 + 60, 1240], [x1 + 60, 1900], [x1 - 260, 1900], [x1 - 150, 1420]], true), M.dressD, 0.8) + fill(band(0, 20), M.linenL) + fill(band(20, 26), M.sash) + fill(band(52, 58), M.sash) + fill(zig, M.sash) + f + fill(band(100, 108), M.linenL, 0.55) + fill(band(170, 190), M.linenL, 0.4) + fill(band(260, 268), M.sash, 0.5));
}

// ================================================================ 1  NEST: four children asleep in his coils
// the sleepers: [child, x, y (head centre), k, yaw, pitch, roll]
const SLEEP = [[1, 322, 1196, 204, 26, 6, 15], [0, 490, 1112, 200, 10, 8, -8], [2, 764, 1180, 200, -28, 8, -15], [3, 572, 1282, 240, -14, 8, 9]];
function sleepers(t, tight, gust) {
  const cx = 545, sq = lerp(1, 0.93, tight), br = (i) => Math.sin(t * 1.9 + i * 1.7), w = 6.5;
  const H = SLEEP.map(([i, x, y, k, yaw, pitch, roll], j) => { const X0 = cx + (x - cx) * sq, Y0 = y - 6 * tight + 2.2 * br(j); return { i, x: X0, y: Y0, k, r: roll + 1.2 * br(j) - 2 * tight * Math.sign(roll), yaw, pitch }; });
  const head = (h) => { const g = h.i === 3 ? gust : gust * 0.3, q = kidHead({ i: h.i, hairDown: true, x: h.x, y: h.y, k: h.k, yaw: h.yaw, pitch: h.pitch, roll: h.r, t, expr: "sleep", blink: 0, sway: [0.16 * g, 0.06 * g, 0], rim: AMB(-1, 0.95) }); return q; };
  // night shirt: a soft shoulder line with a gathered collar under the chin
  const shirt = (h, d = 1) => { const k = h.k, a = (h.r * Math.PI) / 180, P = (u, v) => [h.x + (u * Math.cos(a) - v * Math.sin(a)) * k, h.y + (u * Math.sin(a) + v * Math.cos(a)) * k], o = sp([P(-0.16, 0.36), P(-0.5, 0.56), P(-0.72, 0.86), P(-0.7, 1.4), P(0.7, 1.4), P(0.72, 0.86), P(0.5, 0.56), P(0.16, 0.36)], true); return inked(o, M.linen, w) + fill(sp([P(0.2, 0.46), P(0.52, 0.6), P(0.72, 0.9), P(0.7, 1.4), P(0.3, 1.4), P(0.34, 0.8)], true), M.linenD, 0.85) + inked(sp([P(-0.24, 0.42), P(0, 0.62), P(0.24, 0.42), P(0.3, 0.52), P(0, 0.74), P(-0.3, 0.52)], true), M.linenL, w * 0.7) + [-0.12, 0, 0.12].map((u) => taperLine([P(u, 0.7), P(u * 1.3, 0.84), P(u * 1.5, 0.98)], w * 0.7, { a: 0.2, b: 0.9 })).join("") + (d ? "" : ""); };
  // the bed: a big old fleece on the sand, lit
  const N = 34, fl = Array.from({ length: N }, (_, i) => { const a = (i / N) * TAU, r = 1 + 0.05 * (i % 2 ? 1 : -1) + 0.025 * Math.sin(i * 2.1); return [cx + Math.cos(a) * 392 * sq * r, 1262 + Math.sin(a) * 238 * r]; });
  let s = inked(sp(fl, true), mix(M.linenD, M.sandL, 0.35), w) + fill(sp(fl.map(([a, b], i) => [cx + (a - cx) * 0.9 - 14, 1250 + (b - 1262) * 0.84 + 4 * Math.sin(i * 1.9)]), true), mix(M.linen, M.dressL, 0.35));
  let curl = ""; for (let i = 0; i < 44; i++) { const a = hash(i * 3.1) * TAU, r = 0.6 + 0.36 * hash(i * 5.7), x = cx + Math.cos(a) * 380 * sq * r, y = 1255 + Math.sin(a) * 226 * r; curl += `M${R1(x - 11)} ${R1(y)}q8 -13 18 -3q4 9 -6 9`; } s += `<path d="${curl}" fill="none" stroke="${M.linenD}" stroke-width="4" stroke-linecap="round"/>`;
  // one yellow blanket, two layers: over the three big ones, then over her
  const blanket = (top, seed, x0, x1) => sheetArt(top, 1640, w, seed, x0, x1);
  const [a, b, c, g] = H, y3 = (h, d) => h.y + h.k * d, y0 = 3 * br(2);
  s += [b, a, c].map((h) => { const q = head(h); return shirt(h) + q.back + q.front; }).join("");
  s += blanket([[a.x - 196, a.y + 330], [a.x - 172, a.y + 196 + y0], [a.x - 104, y3(a, 0.68) + y0], [a.x - 20, y3(a, 0.6) + y0], [a.x + 70, y3(a, 0.62) + y0], [b.x + 40, y3(a, 0.6)], [g.x, y3(a, 0.6)], [c.x - 80, y3(c, 0.6) - y0], [c.x + 20, y3(c, 0.61) - y0], [c.x + 100, y3(c, 0.7) - y0], [c.x + 160, c.y + 206], [c.x + 180, c.y + 330]], 1, a.x - 190, c.x + 176);
  const q = head(g), yy = 3 * br(3); s += shirt(g) + q.back + q.front;
  const top = [[g.x - 236, g.y + 330], [g.x - 216, y3(g, 0.94)], [g.x - 140, y3(g, 0.68) + yy], [g.x - 30, y3(g, 0.6) + yy], [g.x + 80, y3(g, 0.58) + yy], [g.x + 170, y3(g, 0.72)], [g.x + 222, y3(g, 1.02)], [g.x + 236, g.y + 330]]; s += blanket(top, 4, g.x - 220, g.x + 220);
  // her hand holds the edge
  const hx = g.x - 104, hy = y3(g, 0.64) + yy, S = (P) => sp(P.map(([u, v]) => [hx + u * 1.15, hy + v * 1.15]), true);
  s += inked(S([[-34, 6], [-30, -20], [-10, -30], [14, -28], [34, -16], [38, 6], [34, 26], [22, 34], [14, 26], [8, 38], [-6, 40], [-12, 28], [-22, 34], [-33, 24]]), M.skin, w * 0.85) + fill(S([[4, 24], [34, 14], [32, 26], [22, 32], [14, 24], [7, 35], [-5, 37], [-11, 26], [-22, 31], [-31, 22], [-14, 18]]), M.skinS, 0.6) + inked(S([[-36, -4], [-44, -22], [-36, -36], [-22, -30], [-16, -12], [-24, 0]]), M.skin, w * 0.7) + taperLine([[13, 28], [12, 16], [9, 6]].map(([u, v]) => [hx + u * 1.15, hy + v * 1.15]), 5, { a: 0.1, b: 0.9 }) + taperLine([[-13, 30], [-13, 18], [-11, 8]].map(([u, v]) => [hx + u * 1.15, hy + v * 1.15]), 5, { a: 0.1, b: 0.9 });
  return s;
}
export function nestF({ t, s, tight, down, gust = 0, u = 0 }) {
  const h = HA.hall("NEST", t), p = K.nest(t, { tight, down, rim: AMB(-1, 1) });
  return G(drift(u, 1.0, 1.045, [540, 1180]), h.back + p.back + SC.glow(545, 1235, 540, E.lampL, 0.42, 0.62) + warmly(0.6, () => sleepers(t, tight, gust)) + SC.glow(500, 1160, 430, E.lampL, 0.2, 0.7) + p.front + p.head + SC.glow(90, 640, 620, E.rimAmber, 0.34, 1.1) + h.light);
}

// ================================================================ 2  HUG
const glint = (x, y, r, a) => (a < 0.02 ? "" : op(a, `<path d="M${R1(x)} ${R1(y - r)}Q${R1(x + r * 0.1)} ${R1(y - r * 0.1)} ${R1(x + r * 0.62)} ${R1(y)}Q${R1(x + r * 0.1)} ${R1(y + r * 0.1)} ${R1(x)} ${R1(y + r)}Q${R1(x - r * 0.1)} ${R1(y + r * 0.1)} ${R1(x - r * 0.62)} ${R1(y)}Q${R1(x - r * 0.1)} ${R1(y - r * 0.1)} ${R1(x)} ${R1(y - r)}Z" fill="${E.white}"/>`));
export function hugF({ t, s, lay, u, hug }) {
  X.lay = () => 0; const H = V.HUG.heads, m = make("hug", () => EMV.sitHug({ a: girlN, faceOver: true, pose: "chest", yaw: 80, start: "up", up: 0.01, hug: -0.3, r: 0.7, dy: (q) => 0.02 - 0.3 * X.lay(q), dz: 0.42, head: (q) => ({ nod: 2 + 6 * soft(0.4, 0.9, q) + 9 * X.lay(q), tilt: -3, yaw: 5 - 23 * soft(0.1, 0.7, q) }), face: { expr: "hugHappy", blink: 0 }, rim: AMB(1, 0.9) })), cam = make("hugC", () => { const h = { ...H.girl, yaw: 0 }; return aimCam(m, 1.4, h, { tilt: 0.06, fixed: true }); });
  X.lay = lay; const h = HA.hall("HUG", t), ld = lay(s), f = m.at(s), p = K.snout(t, { lay: ld, x: H.snake.x - 58 * soft(-0.2, 0.4, s), y: H.snake.y + 26 + 112 * ld });
  const c1 = K.body({ pts: [[-180, 1020], [120, 1130], [560, 1290], [900, 1270], [1270, 1100]], k: 150, w: [2.4, 2.7, 2.5], belly: 120, t, seed: 9, flow: 0.1 * t, dim: 0.2, rim: AMB(-1, 0.9) }), c2 = K.body({ pts: [[-180, 1790], [180, 1860], [620, 1840], [1270, 1590]], k: 200, w: [2.6, 2.8], belly: 236, t, seed: 12, flow: 0.1 * t, rim: AMB(-1, 0.9) });
  const hx = headPx(f.people[0], cam), shine = hug;
  const [under, over] = warmly(0.5, () => { const g = figs(f, cam); return [g.under, g.over]; });
  return G(drift(u, 1.0, 1.05, [420, 1000]), h.back + G("translate(0 96)", c1.svg + SC.glow(300, 1050, 520, E.lampL, 0.3) + under + p.back + over + lapBlanket(t, s, ld) + c2.svg + glint(p.at.mark[0] - 8, p.at.mark[1] + 10, 74, shine) + glint(hx.x - 0.3 * hx.k, hx.y + 0.06 * hx.k, 40, shine)) + h.light);
}
// her yellow blanket over her knees; his chin sinks into it
function lapBlanket(t, s, lay) {
  const b = 3 * Math.sin(t * 2), top = [[-60, 1440], [60, 1412 + b], [190, 1398 + b], [320, 1350 + 30 * lay], [430, 1330 + 58 * lay], [550, 1352 + 40 * lay], [660, 1376 + 6 * lay], [770, 1352 - 6 * lay], [860, 1392], [960, 1480], [1020, 1640]], w = 7;
  return warmly(0.5, () => sheetArt(top, 1960, w, 3));
}

// ================================================================ 3, 26  EYE
const beat = (s) => [0, 0.26].reduce((a, d) => { const q = (((s - 0.5 - d) % 1.35) + 1.35) % 1.35; return a + (q < 0.34 ? Math.sin((Math.PI * q) / 0.34) * (d ? 0.7 : 1) : 0); }, 0);   // a slow heart: two beats
export function eyeF({ t, beat: hb = 0, mirror, flinch = 0, dark = 0, hand = "", u = 0 }) {
  const p = K.eye(t, { mirror, flinch, dark });
  const c = [V.EYE.eye.x, V.EYE.eye.y]; return G(drift(u, 1.0, 1.06, c), G(EP.cam(1 + 0.011 * hb, c), p.svg) + (dark >= 1 ? "" : hand));
}
const comes = make("comes", () => swinging({ id: "comes", dur: 9, fast: true, at(t) {      // Egle walks towards us in the mirror, slows down, stands
  const T = 0.92, P = egle.prop, w = 1 - soft(1.9, 2.5, t), ph = t / T, q = walkPose(egle, ph, { stride: 1.1 * w + 0.001, w });
  const st = standing(egle, { t, yaw: 0, pos: [0, 0, 0], pose: { root: q.root, feet: q.feet, roll: q.roll, twist: q.twist * 0.6, pitch: 3, bend: 3, legPole: [0.1, -0.3, 1], breath: Math.sin(t * 2.4), breathAmp: 0.03, head: { nod: -4 + 3 * Math.sin(t * 5.1) * soft(2.2, 2.6, t) * (1 - soft(3.3, 3.9, t)), tilt: 5 * Math.sin(t * 1.5), yaw: 6 * Math.sin(t * 0.9) } }, face: { expr: "laughs", look: [0, 0], blink: 0, talk: 0.15 + 0.15 * Math.sin(t * 9) } });
  for (const S of ["L", "R"]) hang(st, S, { fwd: 0.1 + (S === "L" ? 1 : -1) * 0.4 * w * Math.cos(TAU * ph), bend: 0.4, out: 0.06 }); st.rim = AMB(-1, 0.9); return { people: [st], solids: [] };
} }));
function mirrorHall(t, s, near, seen = 1) {      // near 0..1: she comes out of the depth of the hall; tiny between the trunks from the first words on
  const h = HA.hall("EYE", t), k = lerp(30, 330, near ** 1.9), y = lerp(985, 1010, near), hy = y - k * 0.0, cam = camera({ x: 530 + 30 * (1 - near), y: hy + 5.8 * k, k, yaw: 0, tilt: 0.1 });
  return `<g transform="translate(540 1010) scale(.92) translate(-540 -960)">${h.back}</g>` + SC.glow(540, 1010, 330 + 12 * Math.sin(t * 1.3), E.lampL, 0.34, 1.1) + (seen > 0.001 ? SC.glow(530, y + k, k * 3 + 60, E.lampL, 0.4 * seen) + op(seen, figs(comes.at(s), cam).svg) : "");
}

// ================================================================ 4  ROOF
const roofMoves = make("roofM", () => [[egle, -2.15, 0, 152, 0], [kids[0], -3.75, 0.3, 142, 1], [kids[1], -0.55, 0.45, 196, 2], [kids[2], 2.75, 0.55, 212, 3], [kids[3], -1.3, 1.0, 158, 4]].map(([a, x, z, yaw, i]) => EMV.standKid({ a, x, z, yaw, small: (t) => (i === 4 ? 1.6 * X.duck(t) : 0), head: (t) => ({ nod: -30 * X.lookUp(t) + (i === 4 ? 24 * X.duck(t) : 0), yaw: clamp((X.keelX(t) - (540 + x * 98)) / 700, -1, 1) * -34 * X.lookUp(t) }), rim: ICE(-1, 0.8) })));
// his head comes up on its neck and stands between the keel and the children: from behind, turned so far that the black eye and the crown read
function shield(t, u0) {
  const u = K.stopDead(u0), x = lerp(800, 590, u), y = lerp(1560, 838, u), k = lerp(140, 168, u), h = K.head({ x, y, k, yaw: -118, pitch: lerp(-4, -24, u), t, close: true, shade: 1, light: [-0.35, -0.85, 0.35], rim: ICE(-1), drip: 1, look: [-0.5, -0.8] }), n = h.at.neck;
  const b = K.body({ pts: [n, [n[0] + k * 0.75, n[1] + k * 0.55], [lerp(n[0] + 120, 960, 0.8), lerp(n[1], 1500, 0.55)], [930, lerp(n[1] + 500, 1660, 0.6)], [820, 2080]], k: k * 1.05, w: [1.9, 2.05, 2.25, 2.5, 2.8], belly: 200, t, seed: 2, flow: (680 * u) / k, rim: ICE(-1), scar: [0.8, 5, 26], drip: 0.8, shadow: 0 });
  return { back: b.svg + h.back + h.front, at: h.at };
}
export function roofF({ t, s, keelX, up, lookUp, duck, u }) {
  Object.assign(X, { keelX, lookUp, duck }); const h = HA.hall("ROOF", t), k = HA.keel(t, { x: keelX(s) }), p = shield(t, up), cam = camera({ x: 540, y: 1860, k: 98, yaw: 0, tilt: 0.05 });
  return G(drift(u, 1.04, 1.0, [540, 1100]), h.back + k.svg + k.shadow + k.harpoon + p.back + roofMoves.map((m) => figs(m.at(s), cam).svg).join("") + k.veil + h.light);
}

// ================================================================ 5  ORDERS
const ordM = make("ordM", () => [[0, -2.15, 0, 20, 0], [1, -1.05, 0.3, 12, 0.02], [2, 1.98, 0.5, -16, 0.35], [3, 0.98, 0.9, -66, 0.03]].map(([i, x, z, yaw, d]) => EMV.fingerLips({ a: kids[i], x, z, y: i === 3 ? 0.95 : 0, yaw, get t0() { return X.lips + d; }, side: i === 3 ? "R" : "R", ...(i === 3 ? { then: { get t() { return X.his; }, to: [-0.04, 4.25, 0.95] } } : {}), face: (t) => ({ look: i === 3 ? [0.6 * (1 - soft(X.his - 0.2, X.his, t)), 0] : [0.35 * Math.sign(-x) * (1 - soft(X.lips - 0.3, X.lips, t)), -0.5 * (1 - soft(X.lips - 0.3, X.lips, t))] }), head: (t) => ({ yaw: i === 3 ? 50 * (1 - soft(X.his - 0.12, X.his + 0.2, t)) : 0, nod: i === 3 ? 0 : -8 * (1 - soft(X.lips - 0.2, X.lips + 0.2, t)) }), rim: ICE(1, 0.7) })));
export function ordersF({ t, s, speak, dip, lips, his, u }) {
  Object.assign(X, { lips, his }); const h = HA.hall("ORDERS", t, { shiver: speak }), p = K.orders(t, { speak, dy: 230 * dip }), cam = camera({ x: 540, y: 2036, k: 183, yaw: 0, tilt: 0.08 }), g = ordM.map((m) => figs(m.at(s), cam).svg);
  return G(drift(u, 1.0, 1.04, [560, 1050]), h.back + p.back + K.shiver(t, { speak, n: 16, seed: 3 }) + g[0] + g[1] + g[2] + g[3] + HA.nets(t, { a: 0.1 }));
}

// ================================================================ 6  LONGING
const longM = make("longM", () => swinging({ id: "long", dur: 6, at(t) {
  const P = egle.prop, a = soft(0, 1.6, t), sm = X.miss(t), st = standing(egle, { t, yaw: 24, pos: [0, 0, 0], pose: { root: [0.03 * Math.sin(t * 0.8), P.hip - 0.014, 0], twist: 6, bend: 1, breath: Math.sin(t * 1.7), breathAmp: 0.03, head: { yaw: 8 - 6 * a, nod: lerp(-20, -10, sm), tilt: lerp(-2, -7, sm) } }, face: { expr: mix2("smile", "longing", sm), look: [0.35 * (1 - a), -0.75 + 0.25 * sm], blink: 0 } });
  const y = 5.02 - 0.42 * soft(0.4, 2.6, t) + 0.04 * Math.sin(t * 1.3), w = within(st, "L", { p: [0.84, y, 0.5], aim: [0.3, 0.92, 0.05], palm: [0.45, -0.1, -0.88], pose: "palm", pole: [0.5, -0.95, 0.1] }); reach(st, "L", w.p, w); st.rim = AMB(-1, 0.9); return { people: [st], solids: [] };
} }));
export function longingF({ t, s, miss, sink, u }) {
  X.miss = miss; const cam = make("longC", () => { const h = V.LONGING.heads.egle; return aimCam(longM, 0.9, { ...h, yaw: 0 }, { tilt: 0.1, fixed: true }); }), h = HA.hall("LONGING", t), p = K.sinks(t, { u: sink });
  return G(drift(u, 1.0, 1.05, [420, 900]), h.back + p.back + h.mid + figs(longM.at(s), cam).svg + HA.nets(t, { a: 0.09 }));
}

// ================================================================ 7  RISE
// riders show their whole shins: the bare leg goes up under the hem, no gap
const bareLeg = (P) => ({ ...P, foot: { ...P.foot, up: 1.12 } });
const ride = make("ride", () => [EMV.rider({ a: bareLeg(egle), b: bareLeg(kids[3]), yaw: 6, w: 0.2, lap: 0.42, wet: 0.12, rim: GOLD(1), wind: (t) => [0.25 * Math.sin(t * 3), 0.05] }), ...[0, 1, 2].map((i) => EMV.rider({ a: bareLeg(kids[i]), yaw: 14 + 5 * i, w: 0.2, lap: 0.42, wet: 0.12, ...(i === 1 ? { free: "L" } : {}), rim: GOLD(1), wind: (t) => [0.25 * Math.sin(t * 3 + i), 0.05] }))]);
export function riseF({ t, s, rise, u }) {
  const N = [-96, 0], out = soft(0.5, 0.78, rise), S = SH.shore("RISE", t, { neck: rise > 0.46 ? [892, lerp(120, 225, out), 1392] : null, spray: { t0: X.burst, x: 380, y: 1425, k: 430, near: 0.25 } }), p = K.rise(t, { u: rise });
  const seat = p.at.riders, late = 330 * (1 - soft(0.52, 0.8, rise)), men = rise < 0.4 ? "" : ride.map((m, i) => { const [x, y, k] = seat[i]; const Y = y + late, sh = `<path d="${sp([[x - 0.62 * k, Y + 0.62 * k], [x - 0.1 * k, Y + 0.72 * k], [x + 0.5 * k, Y + 0.7 * k], [x + 0.5 * k, Y + 1.02 * k], [x + 0.42 * k, Y + 1.75 * k], [x + 0.1 * k, Y + 1.86 * k], [x - 0.3 * k, Y + 1.72 * k], [x - 0.58 * k, Y + 1.02 * k]], true)}" fill="${E.ink}" opacity=".34"/>`; return (i ? sh : "") + figs(m.at(s), camera({ x, y: Y + 0.12 * k, k: k * 1.0, yaw: 0, tilt: 0.1 })).svg; }).reverse().join("");
  const hh = 640 * soft(-0.05, 0.36, rise) * (1 - 0.94 * soft(0.5, 0.82, rise)), hump = K.hill(t, { x: 670, base: 1452, y: 0, w: 1120, h: hh, foam: 0, run: 1, seed: 3, open: 0.12 * soft(0.38, 0.5, rise) }), on = 0.75 + 0.25 * soft(0.02, 0.4, rise), thin = 1 - soft(0.86, 1, rise);
  return G(drift(u, 1.05, 1.0, [500, 1150]), S.back + S.mid + G(`translate(${N[0]} ${N[1]})`, p.back + p.clip(men) + p.front) + hump + op(thin, thin > 0.005 ? F.churn(t, 600, 590, 1440, { k: 62, sq: 0.07, on }) : "") + S.front + S.light);
}

// ================================================================ 8, 25b  CHIN
const chinE = make("chinE", () => EMV.forehead({ a: egle, yaw: 80, wet: 0.5, rim: GOLD(-1), snout: false, sink: 0.4 })), chinG = make("chinG", () => EMV.count({ a: kids[3], yaw: 34, wet: 0.4, rim: GOLD(-1), get beats() { return X.beats; } }));
// a small pale somebody moves on the black ball of his eye
const ghostIn = ([x, y], k, a, t) => (a < 0.01 ? "" : op(0.85 * a, G(`translate(${R1(x + 0.1 * k + 0.05 * k * a)} ${R1(y + 0.05 * k)}) scale(${(k / 100).toFixed(3)})`, `<path d="M-6 13C-8 4 -5 -1 -1 -2C-4 -6 -3 -12 2 -12C7 -12 8 -6 5 -2C10 1 12 6 11 13Z" fill="${mix(M.sky2, E.white, 0.4)}"/><path d="M4 1C8 3 ${R1(13 + 2 * Math.sin(t * 5))} 5 15 9L11 11C9 8 6 6 3 6Z" fill="${mix(M.sky2, E.white, 0.4)}"/>`)));
export function chinF({ t, s, down, speak = 0, people = true, thin = 0, eyeGhost = 0, u, look }) {
  const gold = X.mood === "gold", S = SH.shore("CHIN", t, thin ? { foam: F.wave("CHIN", t, { w0: thin }) } : {}), p = K.chinDown(t, { u: down, speak, look, ...(gold ? {} : { rim: ICE(-1, 0.9) }) }); let g = "";
  if (people) { const c1 = make("chinC1", () => aimCam(chinE, 2, { ...V.CHIN.heads.egle, x: 436, yaw: 0 }, { tilt: 0.1, fixed: true })), c2 = make("chinC2", () => aimCam(chinG, 0, { x: 138, y: 1196, k: 192, yaw: 0 }, { tilt: 0.1, fixed: true })); g = figs(chinE.at(s + 2), c1).svg + figs(chinG.at(s), c2).svg; }
  return G(drift(u, 1.05, 1.11, [420, 1130]), S.back + S.mid + p.back + p.front + ghostIn(p.at.eyeL, V.CHIN.heads.snake.k, eyeGhost, t) + g + S.front + S.light);
}

// ================================================================ 9a  FEET
const feetE = make("feetE", () => EMV.standKid({ a: egle, yaw: 8, wet: 0.7, wind: (t) => [0.12 * Math.sin(t * 1.7), 0] })), feetG = make("feetG", () => EMV.standKid({ a: kids[3], x: 1.27, z: 0.3, yaw: -10, wet: 0.15 }));
const armsUp = (f) => { const st = f.people[0]; for (const S of ["L", "R"]) { const d = S === "L" ? 1 : -1, w = within(st, S, { p: [0.12 * d, 4.4, 0.62], aim: [-0.6 * d, 0.5, 0.2], palm: [0, 0, -1], pose: "chest", pole: [0.9, -0.4, 0] }); reach(st, S, w.p, w); } return f; };      // her hands are far above the picture
export function feetF({ t, s, w0, stay, u }) {
  const c = F.call("FEET", t, { w0: w0 - EP.WAVES.period, stay }), S = SH.shore("FEET", t, { foam: c }), cam = camera({ x: 310, y: 1262, k: 470, yaw: 0, tilt: 0.42 });
  return G(drift(u, 1.0, 1.05, [540, 1250]), S.back + S.mid + figs(armsUp(feetE.at(s)), cam).svg + figs(feetG.at(s), cam).svg + S.front + S.light);
}
// ================================================================ 9b  SAYS
export function saysF({ t, speak, u }) {
  const S = SH.shore("SAYS", t, { word: speak, neck: [540, 330, 1440] }), p = K.says(t, { speak });
  return G(drift(u, 1.0, 1.05, [540, 860]), S.back + S.mid + p.back + K.rings(t, { x: 560, y: 1450, rx: 620, squash: 0.17, speak, n: 6, w: 8 }) + S.front + S.light);
}

// ================================================================ 9c, 12  DUNE
const far = make("far", () => ({ e: EMV.standKid({ a: egle, yaw: 60 }), k: [0, 1, 2].map((i) => EMV.jump({ a: kids[i], yaw: [30, -20, 60][i], t0: 0.2 * i })), kc: [0, 1, 2].map((i) => EMV.standKid({ a: kids[i], yaw: [80, 95, 70][i] })), g: EMV.standKid({ a: kids[3], yaw: 80 }) }));
function farGroup(t, s, play) {      // tiny below: his head on the sand, his neck back into the sea, the family
  const k = 30, at = (x, y) => camera({ x, y, k, yaw: 0, tilt: 0.3 }), h = K.head({ x: 716, y: 884, k: 34, yaw: -78, pitch: 6, t, rim: GOLD(-1, 0.9), drip: 0 }), b = K.body({ pts: [h.at.neck, [830, 900], [930, 860], [1010, 790], [1120, 770]], k: 34, w: [2, 2.3, 2.2, 1.8], belly: 200, t, flow: 0.1 * t, rim: GOLD(-1, 0.8), seed: 2 });
  const ppl = play ? [[far.k[0], 470, 960], [far.g, 560, 985], [far.k[1], 420, 1010], [far.k[2], 640, 1020], [far.e, 590, 935]] : [[far.kc[0], 470, 950], [far.kc[1], 440, 972], [far.kc[2], 505, 985], [far.e, 566, 940], [far.g, 548, 975]];
  return b.svg + h.svg + ppl.sort((a, c) => a[2] - c[2]).map(([m, x, y]) => figs(m.at(s), at(x, y), { tol: 0.9 }).svg).join("");
}
const lieA = make("lieA", () => EMV.lieDune({ a: young, yaw: 170, head: (t) => ({ nod: X.nod(t), yaw: X.turn(t) }), ear: (t) => X.ear(t), rim: GOLD(1), wind: (t) => [0.12 * Math.sin(t * 2.3), 0] }));
export function duneF({ t, s, z = 1, nod = () => 0, turn = () => 0, ear = () => 0, play = false, crawl = null, up = 99, u }) {
  Object.assign(X, { nod: () => 0, turn: () => 0, ear: () => 0 }); const cam = make("duneC", () => aimCam(lieA, 0.1, { ...V.DUNE.heads.young, yaw: 0 }, { tilt: 0.62, fixed: true })); Object.assign(X, { nod, turn, ear });
  const m = crawl === null ? lieA : make(`lieB ${crawl.toFixed(2)} ${up.toFixed(2)}`, () => EMV.lieDune({ a: young, yaw: 170, crawl, up, ear: (t) => X.ear(t), head: (t) => ({ nod: X.nod(t), yaw: X.turn(t) }), rim: GOLD(1) }));
  const near = clamp((s - up - 0.92) / 0.6), S = SH.shore("DUNE", t), w = V.DUNE.scythe, back = crawl === null ? 0 : soft(crawl, up + 0.3, s), sc = SC.scythe({ x: w.x + 60 * back, y: w.y + 900 * back, k: 128, ang: 16, side: -1, t, i: 1, len: 6 }).svg;
  return G(drift(u, z, z * 1.04, [560, 1100]), S.back + farGroup(t, s + 1, play) + S.mid + sc + G(crawl === null ? "" : `translate(${R1(360 * soft(up - 0.05, up + 0.6, s))} ${R1(-300 * soft(up + 0.15, up + 0.7, s) + 1500 * near * near)}) ${EP.cam(1 + 0.45 * near, [520, 1500])}`, figs(m.at(s), cam).svg) + S.front + S.light);
}

// ================================================================ the shots
export function draw(shot, t, x) {
  X = x; resetBase(); const s = t - x.t0, u = x.u, D = x.t1 - x.t0, L = x.LINE;
  switch (shot) {
    case "1": return nestF({ t, s, u, tight: u * u * (3 - 2 * u) * 0.6 + u * 0.4, down: 0.25 + 0.75 * clamp(s / 1.25), gust: soft(1.3, 1.6, s) * (1 - soft(1.8, 2.4, s)) });
    case "2": { const f = x.word("L02", 4); return hugF({ t, s, u, hug: soft(f, f + 0.16, t) * (1 - soft(f + 0.3, f + 0.7, t)), lay: (q) => K.stopDead(clamp((q + x.t0 - L.L02.voEnd) / Math.min(0.5, Math.max(0.3, x.t1 - L.L02.voEnd - 0.1)))) }); }
    case "3": { const e = Math.min(x.word("L03", 1), x.t0 + 0.55), h = x.word("L03", 8), near = lerp(0.12, 1, clamp((t - e) / (h + 0.12 - e))), hu = soft(h, h + 0.7, t); return eyeF({ t, u, mirror: mirrorHall(t, Math.max(0, 2.35 + t - h), near, soft(e - 0.1, e + 0.2, t)), beat: beat(s), hand: hu > 0.001 ? flatHand({ x: lerp(-460, 212, hu), y: lerp(1700, 1500, hu), k: 480, ang: -24, who: "egle", t, sash: false, press: 0 }).svg : "" }); }
    case "4": return roofF({ t, s, u, keelX: (q) => lerp(1420, -300, clamp(q / D)), up: clamp((s - 0.7) / 1.3), lookUp: (q) => soft(0.25, 0.75, q), duck: (q) => soft(0.9, 1.3, q) * (1 - 0.6 * soft(D - 0.8, D, q)) });
    case "5": { const v = L.L05.voEnd - x.t0; return ordersF({ t, s, u, speak: says("L05", t), lips: v - 0.35, his: v + 0.2, dip: K.stopDead((s - v) / 0.5) }); }
    case "6": return longingF({ t, s, u, miss: (q) => soft(0.5, 1.7, q), sink: clamp((s - 0.5) / (D - 0.5)) });
    case "7": x.burst = x.t0 + 0.75; return riseF({ t, s, u, rise: clamp((s + 0.35) / 2.3) });
    case "8": { const b1 = x.word("L07", 8) - x.t0, b2 = x.word("L07", 9) - x.t0; x.beats = [b1, b2]; return chinF({ t, s, u, down: clamp(0.35 + s / 0.8), speak: says("L07", t) }); }
    case "9a": return feetF({ t, s, u, w0: x.t0 - 0.12, stay: Math.max(0.3, D - 1.2) });
    case "9b": return saysF({ t, s, u, speak: says("L08", t) });
    case "9c": return duneF({ t, s, u, nod: (q) => 5 * soft(L.L08.voEnd + 0.3, L.L08.voEnd + 0.7, q + x.t0) });
    case "12a": return duneF({ t, s, u, z: 1.12, play: true, nod: (q) => -8 * soft(0.4, 0.9, q), ear: (q) => soft(0.5, 1.45, q), turn: (q) => -16 * soft(0.75, 1.3, q) });
    case "12b": return duneF({ t, s, u, z: 1.12, play: true, crawl: 0.75, up: Math.max(1.2, D - 1.42), ear: (q) => 1 - soft(0, 0.8, q), nod: (q) => -8 * (1 - soft(0.1, 0.5, q)), turn: (q) => -16 * (1 - soft(0, 0.25, q)) + 14 * Math.sin((q - 0.2) * 9) * soft(0.2, 0.3, q) * (1 - soft(0.75, 0.9, q)) });
    case "25b": return chinF({ t, s, u, people: false, down: clamp(0.35 + s / 2.4), thin: x.t0 + 0.6, eyeGhost: soft(D - 0.6, D - 0.25, s) });
    case "26": return eyeF({ t, u, mirror: mirrorMan(t, s), flinch: soft(1.4, 1.5, s) * (1 - 0.5 * soft(1.6, 1.8, s)), dark: soft(1.45, 1.65, s) });
  }
  return "";
}
// what he sees at the end: the kindest face, the beach in the mist, eleven men in it; then the blades
function mirrorMan(t, s) {
  const row = (n, y, r, col, a, sd) => { let d = ""; for (let i = 0; i < n; i++) { const x = 200 + (640 * (i + 0.5)) / n + 14 * (hash(i * 3.1 + sd) - 0.5), h = y + 16 * (hash(i * 5.3 + sd) - 0.5) + 2 * Math.sin(t * 1.6 + i), q = r * (0.92 + 0.2 * hash(i + sd)); d += `M${R1(x - q)} ${R1(h)}a${R1(q)} ${R1(q * 1.2)} 0 0 1 ${R1(2 * q)} 0l${R1(q * 0.7)} ${R1(q * 0.12)}l${R1(-q * 0.7)} ${R1(q * 0.16)}q${R1(-q * 0.05)} ${R1(q * 1.1)} ${R1(-q * 0.4)} ${R1(q * 1.3)}q${R1(q * 1.7)} ${R1(q * 0.5)} ${R1(q * 1.7)} ${R1(q * 6)}h${R1(-4.6 * q)}q0 ${R1(-q * 5.5)} ${R1(q * 1.7)} ${R1(-q * 6)}q${R1(-q * 0.35)} ${R1(-q * 0.2)} ${R1(-q * 0.4)} ${R1(-q * 1.3)}l${R1(-q * 0.7)} ${R1(-q * 0.16)}Z`; } return fill(d, col, a); };
  const sky = SC.lin(0, 640, 0, 960, [[0, mix(M.sky, M.deep, 0.55)], [0.72, mix(M.sky, M.deep, 0.2)], [1, mix(M.sky2, E.white, 0.3)]]), id = `${sky[0]}<rect x="80" y="560" width="920" height="420" fill="${sky[1]}"/><rect x="80" y="962" width="920" height="600" fill="${mix(M.sand, M.sandL, 0.4)}"/><rect x="80" y="948" width="920" height="16" fill="${M.duneD}" opacity=".6"/>`;
  EG.mood("mist", "gold", 0.5); const h = manHead({ i: 0, x: 520, y: 1100, k: 300, yaw: -5, pitch: 5, t, expr: "gentle", blink: 0, look: [0, 0.1], rim: ICE(1, 0.8) }), a = h.at.neckTop ?? [520, 1230], coat = `M${R1(a[0] - 60)} 1200C${R1(a[0] - 70)} 1250 330 1262 270 1330L240 1500H800L770 1330C710 1262 ${R1(a[0] + 70)} 1250 ${R1(a[0] + 60)} 1200Z`, body = inked(coat, M.shirt, 8) + fill(`M560 1236C690 1262 730 1300 770 1330L800 1500H640Z`, M.shirtD, 0.8) + inked("M395 1262C420 1330 430 1420 428 1500H300L330 1310ZM648 1262C626 1330 612 1420 614 1500H752L716 1310Z", M.black, 7); EG.mood(X.mood); const bl = `<g transform="translate(520 1085)">${SC.bladesUp(t, clamp((s - 0.55) / 0.6), { k: 124, big: 1.42, wide: 1.42, light: 0.55 })}</g>`;
  return id + row(6, 1010, 30, mix(M.duneD, M.sky2, 0.35), 0.75, 2) + bl + row(5, 1062, 40, mix(M.duneD, E.ink, 0.35), 0.95, 9) + h.back + body + h.front;
}
