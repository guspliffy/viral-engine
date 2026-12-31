// The Kuntilanak: THE FULL PICTURES away from the mat: wall and door, Mama from behind, the walk, the shelf, the gap, the dark, the hug. Shots 8-11, 11b, 16, 17, 19-28. SB (Opus 5.6), 21 Dec 2026.
// ============================== USAGE ==============================
//   import * as SR from "../../../../tools/svg2d/lib/legend-kun-scene-room.mjs";
//   in a slice:  export const shots = [{ shot: 16, draw: (t, x) => SR.shot(16, t, x) }];      x = the board's kit (needs x.cues, x.talk). Returns the frame body: room, wall shadow, people, props, light. The board adds defs, grade, vignette, grain.
//   SR.stateOf(shot, t, x) -> { fn, st }   fn = the framing's name in SR.FR, st = its plain state (all numbers). To polish a shot: const s = SR.stateOf(...); s.st.girl.lean += 2; return SR.FR[s.fn](s.st).
//   FRAMINGS (each takes one state object, every key has a default):
//     wall      8, 10, 11A        { z, cx, cy (camera: zoom, shift px), door 0..1, shake px, arm 0..1 (the shadow arm along the wall), gx (girl px from her place), girl: st of girlBody("wall"), gh: her head, flower 0..1 }
//     wallClose 11B, 11C, 11bB    the same with k 420 on her face; night 0..1 = the blue strip on her cheek and the wall (follows the door), latch 0..1, comb 0..1 (lifted beside her face)
//     back      9, 11bA           { z, yaw (180 = away .. 10 = the face on her back), nail 0..1 out, smile, mh }
//     walk      16                { phase, pan px, grow, shadowPhase, ... }
//     shelf     17                { tinOpen, unfold, hand: { x, y (fingertip), pose, ang }, nail: true }        slip   19   { slip 0..1, reach 0..1, take 0..1 }
//     gap       20                { s (seconds since the nail slipped), hair 0..1 }
//     standDark 21                { fist 0..1 (the nail: low .. at her chest), sink hh (her knees give), forward 0..1, sweep 0..1, lamp 0..1, smoke 0..1, moon 0..1 }     rise 22 { u, girl }     corner 23 { turn, look }
//     dark      24, 25, 26        { z, cx, cy, phase, curtain 0..1, flower 0..1, close: true, keep: px (the camera pans so she stays there), behind: { u, dx, y1 } (hair coming down at her back) }       hang  27  { u (the face slides in), exit 0..1 (she swings up and out, upper left) }      hug  28  { drop 0..1, u, hug }
//   People get one light: the bodies' own shadow side + a 4 px rim (warm by the lamp, blue by the moon). Moon bars lie on clothes, never on a face.
// Pure functions of the state; stateOf is a pure function of board time. No random, no clock.
import * as KU from "./legend-kun-look.mjs";
import * as KP from "./legend-kun-plan.mjs";
import * as KR from "./legend-kun-room.mjs";
import * as KX from "./legend-kun-props.mjs";
import { girlBody, mamaBody, ghostBody, neckHold, duoWalk, duoHug, stepPhase, walkRoot, ease } from "./folklore/cast/kun-bodies.mjs";
import { girlHead, kunHead, blinkAt } from "./folklore/cast/kun-heads.mjs";
import { kunHair, lock, flower } from "./folklore/cast/kun-hair.mjs";
import { kunShadow } from "./folklore/cast/kun-shadow.mjs";
import { hand, handAt, arm, skinOf, path, motifDefs } from "./folklore/cast/kun-hands.mjs";
import { nail as ironNail, nailFall } from "./folklore/cast/kun-nail.mjs";
const { M, E, lerp, clamp, hash, mix, uid } = KU, TAU = Math.PI * 2, r1 = (v) => Math.round(v * 10) / 10;

// ---------------------------------------------------------------- time tools
const ss = (a, b, t) => ease((t - a) / (b - a)), lin = (a, b, t) => clamp((t - a) / (b - a));
// keys(t, [[time, value], ...]) eased between keys; settle(t, a, b) 0 -> 1 with one small overshoot
export const keys = (t, L) => { if (t <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (t <= L[i][0]) return lerp(L[i - 1][1], L[i][1], ease((t - L[i - 1][0]) / (L[i][0] - L[i - 1][0]))); return L[L.length - 1][1]; };
export const settle = (t, a, b, amt = 0.07) => { const u = (t - a) / (b - a); return u <= 0 ? 0 : u < 1 ? ease(u) * (1 + amt * ss(0.6, 1, u)) : 1 + amt * Math.exp(-(u - 1) * 3.2) * Math.cos((u - 1) * 3); };
const jolt = (t, t0, d = 0.35) => (t < t0 ? 0 : Math.exp(-(t - t0) / (d * 0.35)) * Math.cos((t - t0) * 42));

// ---------------------------------------------------------------- picture tools
const G = (s, tr) => `<g transform="${tr}">${s}</g>`;
export const push = (s, z = 1, [px, py] = [540, 960], dx = 0, dy = 0) => (z === 1 && !dx && !dy ? s : G(s, `translate(${r1(px + dx)} ${r1(py + dy)}) scale(${Math.round(z * 1e4) / 1e4}) translate(${r1(-px)} ${r1(-py)})`));
const clipTo = (d, s) => { const id = uid("w"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${s}</g>`; };
// a hand-cut soft-edged contact shadow under feet or a hem
const contact = (x, y, rx, ry, op = 0.4, seed = 1) => [[1.18, 0.4], [0.86, 1]].map(([z, a]) => `<path d="${path(Array.from({ length: 12 }, (_, i) => { const q = i / 12 * TAU, w = 1 + 0.12 * (hash(seed + i * 2.3) - 0.5); return [x + Math.cos(q) * rx * z * w, y + Math.sin(q) * ry * z * w]; }))}" fill="${E.ink}" opacity="${r1(op * a * 100) / 100}"/>`).join("");
// moon bars on people: ppl once as a symbol, its alpha is the mask; bars = [[y at the left edge, height, slope px per 1080]]
const barsOn = (ppl, bars, a = 0.42, col) => { if (!bars.length) return ppl; const g = uid("p"), m = uid("m"), d = bars.map(([y, h, sl]) => `M-40 ${r1(y)}L1120 ${r1(y + sl)}V${r1(y + sl + h)}L-40 ${r1(y + h * 0.9)}Z`).join(""); return `<g id="${g}">${ppl}</g><mask id="${m}" style="mask-type:alpha" maskUnits="userSpaceOnUse" x="-200" y="-200" width="1480" height="2320"><use href="#${g}"/></mask><g mask="url(#${m})" style="mix-blend-mode:overlay"><path d="${d}" fill="${col ?? M.stripe}" opacity="${r1(Math.min(0.9, a * 2) * 100) / 100}"/></g>`; };
// a bar whose middle passes (xc, yc) on her clothes
const bar = (xc, yc, h, sl) => [yc - sl * (xc + 40) / 1160 - h / 2, h, sl];
// one shape of light on people (the night strip on her cheek)
const lightOn = (ppl, shapes) => { const g = uid("p"), m = uid("m"); return `<g id="${g}">${ppl}</g><mask id="${m}" style="mask-type:alpha" maskUnits="userSpaceOnUse" x="-200" y="-200" width="1480" height="2320"><use href="#${g}"/></mask><g mask="url(#${m})" style="mix-blend-mode:overlay">${shapes}</g>`; };
const who = (H, b, over = "") => H.back + b.back + b.front + H.front + b.hands + over;
const WARM = () => ({ rim: E.rim, light: 1 }), COLD = (l = 1) => ({ rim: E.moonRim, light: l });
const compose = (R, { shadow = "", ground = "", people = "", over = "" }) => R.back + (shadow ? clipTo(R.wallClip, shadow) : "") + R.floor + R.mid + ground + people + R.front + R.light + over;
const zoomOver = (view, z = 1, cx = 0, cy = 0, at = [540, 960]) => { const p = KP.push(view, z, at); return { F: p.F, cx: p.cx + cx, cy: p.cy + cy }; };

export const FR = {};
// ================================================================ WALL: the girl flat on the bamboo, the door beside her (8, 10, 11A)
FR.wall = (st = {}) => {
  const { t = 0, z = 1.16, cx = -40, cy = 30, door = 0.34, shake = 0, armU = 0, gx = 0, gy = 0, girl = {}, gh = {}, flowerU = 0, lanternU, lamp = 1, dip = 0, reach } = st;
  const o = zoomOver("WALL", z, cx, cy, [640, 760]), R = KR.room("WALL", t, { lamp, dip, door, over: o, ...(lanternU === undefined ? {} : { drift: lanternU }) }), p = KP.at("WALL", [...KP.PLACES.WALLGIRL, 0], o), k = p.k, x = p.x + 0.52 * k + gx, y = p.y + gy;
  const a = typeof girl === "function" ? girl({ R, x, y, k }) : girl, b = girlBody("wall", { x, y, k, t, seed: 1, ...WARM(), ...a }), H = girlHead({ ...b.at.headAt, expr: "fear", t, seed: 1, rim: E.rim, blink: blinkAt(t, 4), ...gh });
  // the shadow of her own body on the wall, hard and close; then the arm that is not hers
  const own = `<g transform="translate(${r1(-0.12 * k)} ${r1(0.1 * k)})" opacity=".42"><path d="${path([[x - 0.42 * k, y - 5.0 * k], [x, y - 5.3 * k], [x + 0.46 * k, y - 4.9 * k], [x + 0.5 * k, y - 4.2 * k], [x + 0.62 * k, y - 3.6 * k], [x + 0.55 * k, y - 2 * k], [x + 0.6 * k, y], [x - 0.6 * k, y], [x - 0.55 * k, y - 2 * k], [x - 0.66 * k, y - 3.5 * k], [x - 0.5 * k, y - 4.2 * k]])}" fill="${E.ink}"/></g>`;
  const ax = 1180, ay = y - 5.5 * k, tip = reach ?? [lerp(1160, x + 0.56 * k, armU), lerp(y - 5.05 * k, y - 4.75 * k, armU)];
  const sh = armU > 0.001 ? kunShadow("slide", { x: ax + 160, y: ay, h: 5.4 * k, dir: -1, reach: tip, t, seed: 3, spread: 0.7 }) : "";
  const wall = shake ? { ...R, back: G(R.back, `translate(${r1(shake)} ${r1(shake * 0.4)})`) } : R;
  let fl = ""; if (flowerU > 0 && flowerU < 1) { const u = flowerU; fl = flower(x + 1.0 * k + Math.sin(u * 7) * 0.12 * k, lerp(y - 5.6 * k, y - 0.4 * k, u * u * 0.6 + u * 0.4), 0.13 * k, u * 260, 3, 0.4); }
  return compose(wall, { shadow: own + sh, ground: contact(x, y + 0.02 * k, 0.8 * k, 0.09 * k), people: who(H, b) + fl });
};
// ================================================================ WALL, close on her face (11B, 11C, 11bB)
FR.wallClose = (st = {}) => {
  const { t = 0, z = 1.8, cx = -190, cy = 130, door = 0.34, night = null, gx = 0, gy = 0, girl = {}, gh = {}, latch = null, armU = 0, shake = 0 } = st;
  const o = zoomOver("WALL", z, cx, cy, [640, 760]), R = KR.room("WALL", t, { lamp: 1, door, over: o }), p = KP.at("WALL", [...KP.PLACES.WALLGIRL, 0], o), k = p.k, x = p.x + 0.52 * k + gx, y = p.y + gy, nt = night ?? clamp(door / 0.34);
  const a = typeof girl === "function" ? girl({ R, x, y, k }) : girl, b = girlBody("wall", { x, y, k, t, seed: 1, ...WARM(), ...a }), H = girlHead({ ...b.at.headAt, expr: "tearful", t, seed: 1, rim: E.rim, blink: blinkAt(t, 9), ...gh });
  const own = `<path d="${path([[x - 0.62 * k, y - 4.9 * k], [x - 0.1 * k, y - 5.25 * k], [x + 0.36 * k, y - 4.9 * k], [x + 0.38 * k, y - 4.2 * k], [x + 0.5 * k, y - 3.6 * k], [x + 0.5 * k, y], [x - 0.8 * k, y], [x - 0.8 * k, y - 3.4 * k], [x - 0.66 * k, y - 4.2 * k]])}" fill="${E.ink}" opacity=".4"/>`;
  const sh = armU > 0.001 ? kunShadow("slide", { x: 1340, y: y - 5.2 * k, h: 5.4 * k, dir: -1, reach: [lerp(1300, x + 0.8 * k, armU), y - 4.3 * k], t, seed: 3, spread: 0.7 }) : "";
  let ppl = who(H, b); const hx = H.at.chin[0], hy = b.at.headAt.y, hk = b.at.headAt.k;
  // the night through the gap: one hand-cut strip down the door side of face, neck and sleeve; it narrows with the door
  if (nt > 0.02) { const w = lerp(0.0, 0.16, nt) * hk; ppl = lightOn(ppl, `<path d="${path([[hx - 0.8 * hk, hy - 0.7 * hk, 1], [hx - 0.42 * hk + w * 0.3, hy - 0.56 * hk], [hx - 0.41 * hk + w * 0.75, hy - 0.2 * hk], [hx - 0.41 * hk + w, hy + 0.06 * hk], [hx - 0.36 * hk + w * 0.8, hy + 0.3 * hk], [hx - 0.24 * hk + w * 0.3, hy + 0.56 * hk], [hx - 0.62 * hk + w, hy + 0.9 * hk], [hx - 0.56 * hk + w, hy + 1.6 * hk], [hx - 0.8 * hk, hy + 1.7 * hk, 1], [hx - 0.86 * hk, hy + 1.2 * hk, 1]])}" fill="${E.moonRim}" opacity="${r1(62 * Math.min(1, nt * 1.6)) / 100}"/>`); }
  let bolt = ""; if (latch !== null) { const c = R.cam.project([3, 145, 112]), a = lerp(-82, 0, latch * latch) * Math.PI / 180, S = c.s, P = (u, v) => [c.x + (-u * Math.cos(a) - v * Math.sin(a)) * S, c.y + (u * Math.sin(a) - v * Math.cos(a)) * S], d = path([[...P(-2, 2.1), 1], [...P(17, 1.7), 1], [...P(18.5, 0)], [...P(17, -1.8), 1], [...P(-2, -2.1), 1]]); bolt = `<path d="${d}" fill="${M.post}" stroke="${E.ink}" stroke-width="${r1(0.022 * k)}" stroke-linejoin="round"/><path d="${path([P(0, 0.7), P(8, 0.9), P(16, 0.5)], false)}" fill="none" stroke="${M.tableLit}" stroke-width="${r1(0.012 * k)}" opacity=".7"/><path d="${path(Array.from({ length: 8 }, (_, i) => P(Math.cos(i / 8 * TAU) * 0.9, Math.sin(i / 8 * TAU) * 0.9)))}" fill="${E.nail}" stroke="${E.ink}" stroke-width="2"/>`; }
  return compose({ ...R, back: shake ? G(R.back + bolt, `translate(${r1(shake)} ${r1(shake * 0.3)})`) : R.back + bolt }, { shadow: own + sh, people: ppl });
};
// ================================================================ BACK: Mama from behind, only her head turns (9, 11bA)
FR.back = (st = {}) => {
  const { t = 0, z = 1, cx = 0, cy = 0, yaw = 180, nail = 0.3, turn = 0.4, smile = 1.25, mama = {}, mh = {}, look = [0, 0], flicker } = st;
  const o = zoomOver("BACK", z, cx, cy, [560, 900]), R = KR.room("BACK", t, { lamp: 1, over: o, ...(flicker === undefined ? {} : { flicker }) }), h0 = KP.headAt("BACK", "mama", o), k = h0.k;
  const b = mamaBody("back", { x: h0.x, y: h0.floor.y, k, t, seed: 2, ...WARM(), ...mama }), H = kunHead({ ...b.at.headAt, bodyYaw: 180, yaw, turn, smile, expr: "warm", look, t, seed: 2, rim: E.rim, blink: yaw < 90 ? 0 : 0, ...mh, hair: { mode: "side", ...(mh.hair ?? {}) } });
  const np = [b.at.nape[0] - 0.02 * k, b.at.nape[1] + 0.16 * k], N = ironNail({ x: np[0] - 0.04 * k, y: np[1] + 0.03 * k, ang: -178, k, out: nail, bent: 1, bend: -1 });
  // the twist: three folds of skin wind once round the neck, between jaw and collar
  const tw = clamp((150 - yaw) / 110), nk = b.at.neck, jaw = H.at.chin, fold = (i) => { const y1 = nk[1] - (0.0 + 0.075 * i) * k, w = (0.2 + 0.01 * i) * k; return `<path d="${path([[nk[0] - w, y1 + 0.03 * k], [nk[0] - 0.4 * w, y1 + 0.035 * k], [nk[0] + 0.4 * w, y1 - 0.02 * k], [nk[0] + w, y1 - 0.085 * k], [nk[0] + 0.45 * w, y1 + 0.012 * k], [nk[0] - 0.4 * w, y1 + 0.066 * k]])}" fill="${mix(M.skinS, E.ink, 0.3)}"/>`; };
  const twist = tw > 0.02 ? `<g opacity="${r1(tw * 9) / 10}">${clipTo(path([[nk[0] - 0.12 * k, nk[1] - 0.45 * k, 1], [nk[0] + 0.12 * k, nk[1] - 0.45 * k, 1], [nk[0] + 0.15 * k, nk[1] + 0.03 * k], [nk[0], nk[1] + 0.1 * k], [nk[0] - 0.15 * k, nk[1] + 0.03 * k]]), clipTo(`M0 ${r1(jaw[1] + 0.02 * k)}H1080V1920H0Z`, [0, 1, 2].map(fold).join("")))}</g>` : "";
  const sh = kunShadow("stand", { x: 250, y: 1500, h: 1350, dir: 1, reach: [760, 640], t, seed: 3, ...(st.shadow ?? {}) });
  return compose(R, { shadow: st.shadow === null ? "" : sh, ground: contact(h0.x, h0.floor.y + 0.02 * k, 1.05 * k, 0.14 * k), people: who(H, b, twist + (yaw < 100 ? clipTo(path([[h0.x - 1.2 * k, b.at.neck[1] - 0.02 * k, 1], [h0.x - 0.42 * k, b.at.neck[1] + 0.02 * k], [h0.x, b.at.neck[1] + 0.1 * k], [h0.x + 0.42 * k, b.at.neck[1] + 0.02 * k], [h0.x + 1.2 * k, b.at.neck[1] - 0.02 * k, 1], [h0.x + 1.4 * k, h0.floor.y + 99, 1], [h0.x - 1.4 * k, h0.floor.y + 99, 1]]), b.front) : "") + N.svg) });
};

// ================================================================ LONG: the walk (16)
FR.walk = (st = {}) => {
  const { t = 0, phase = 0, z = 1.42, pan = 0, cy = 300, grow = 0.25, x0 = 146, shadowPhase, shx = 0, reach = 0, dip = 0, w = {} } = st;
  const o = zoomOver("LONG", z, -pan, cy, [540, 1100]), R = KR.room("LONG", t, { lamp: 1, dip, over: o }), f = KP.at("LONG", [x0, 176, 0], o), k = f.k * 1.03;
  const m = duoWalk({ x: f.x, y: f.y, k, t, phase, grow, ...w, girl: { ...WARM(), near: { pose: "relax" }, ...(w.girl ?? {}) }, mama: { ...WARM(), ...(w.mama ?? {}) }, gh: { expr: "fear", look: [0.9, -0.35], rim: E.rim, blink: blinkAt(t, 5), ...(w.gh ?? {}) }, mh: { rim: E.rim, blink: blinkAt(t, 8), ...(w.mh ?? {}) } });
  const mx = f.x + walkRoot(phase, 1.15) * k, sp = shadowPhase ?? phase, foot = R.cam.project([0, 0, 0]).y, top = R.cam.project([0, 0, 262]).y, S = (foot - top) * 0.9, sx = f.x + (walkRoot(sp, 1.15) + 0.2 + shx) * k;
  const sh = kunShadow("stride", { x: sx, y: foot + 10, h: S, dir: 1, phase: sp, reach: [sx + (0.54 + 0.05 * reach) * S, foot - S * (0.66 + 0.03 * Math.sin(Math.PI * (sp % 1)))], t, seed: 3, spread: 0.85 });
  const g = contact(mx + 0.05 * k, f.y + 0.02 * k, 1.0 * k, 0.11 * k) + contact(mx - 1.5 * k, f.y, 0.8 * k, 0.09 * k, 0.4, 4);
  return compose(R, { shadow: sh, ground: g, people: m.svg });
};
// ================================================================ SHELF: tin, cloth, three loops, her hands (17)
const shelfTin = (R) => { const p = R.at("tin"); return { x: p.x, y: p.y, k: p.s }; };
const LID = [-20.5, -2.2], edgeOf = (R) => R.cam.project([336, KP.SHELF.d, KP.SHELF.h]).y;   // the lid lies on the board, left of the tin (cm from its base); the board's front edge on screen
// a sleeve-less child's arm that comes in from the bottom of the picture, the finger exactly on g
const childArm = (from, g, pose, ang, k, o = {}) => { const H0 = handAt(pose, { grip: g, by: o.by, x: 0, y: 0, ang, k, size: "child", side: o.side ?? 1, to: o.to, u: o.u }), W = H0.at.wrist, A = arm({ from, to: W, bend: o.bend ?? 1, k, size: "child", l: [0.02 + Math.hypot(from[0] - W[0], from[1] - W[1]) / k * 0.505, 0.02 + Math.hypot(from[0] - W[0], from[1] - W[1]) / k * 0.505], sleeve: "blo", owner: o.owner ?? "girl.near", w: 1.12 }), h = handAt(pose, { grip: g, by: o.by, ang, k, size: "child", side: o.side ?? 1, to: o.to, u: o.u, fdir: A.dir, stub: A.stub, holds: o.holds, touch: o.touch }); return { svg: h.under + A.svg + (o.held ?? "") + h.over, at: h.at }; };
FR.shelf = (st = {}) => {
  const { t = 0, z = 1, cx = 0, cy = 0, tinOpen = 1, unfold = 1, hand: hd = {}, nail = true, nailU = 0, dip = 0, side = true, clothU = 1 } = st;
  const o = zoomOver("SHELF", z, cx, cy, [540, 960]), R = KR.room("SHELF", t, { lamp: 1, dip, over: o, tin: "hand" }), T = shelfTin(R), c = [T.x + 0.4 * T.k, lerp(T.y - 1.5 * T.k, T.y + 14.4 * T.k, ease(clothU))], ck = T.k * lerp(0.55, 1.06, ease(clothU));
  const tin = KX.tin({ x: T.x, y: T.y + 3 * T.k, k: T.k * 1.02, tilt: 0.72, open: tinOpen, lidTo: LID }), cl = clothU > 0.02 ? KX.cloth({ x: c[0], y: c[1], k: ck, unfold, ang: -2, nailU, edgeY: edgeOf(R), ...(nail ? {} : { nail: null }) }) : null;
  const kH = 385 * z, L = cl?.at.loops, g = typeof hd.at === "function" ? hd.at({ T, c, ck, tin, cl, L }) : [hd.x ?? 700, hd.y ?? 1200], from = hd.from ?? [g[0] * 0.45 + 460, clamp(g[1] + 690, 1900, 2060)];
  const h = hd.hide ? { svg: "" } : childArm(from, g, hd.pose ?? "point", hd.ang ?? -70, kH, { by: hd.by ?? "tip", to: hd.to, u: hd.u, bend: 1, side: hd.side ?? 1 });
  return compose(R, { ground: contact(T.x, T.y + 6 * T.k, 12 * T.k, 4 * T.k, 0.35) , people: tin.svg + (cl ? `<g opacity=".3">${contact(c[0], c[1] + 1.5 * T.k, 17 * T.k, 7.6 * T.k, 1, 6)}</g>` + cl.svg : "") + h.svg + (side ? holdCorner({ t, k: 430, x: -330, y: 1790, clip: false, out: st.out ?? 0.2, slip: 0 }).svg : "") });
};
// Mama's bent neck in the upper left corner, seen over her back: hair, collar, the bent nail and the girl's thumb on it
export function holdCorner({ t = 0, k = 330, x = 60, y = 520, out = 0.2, slip = 0, tremble = 0.6, mh = {}, show = true, drop = 0 }) {
  const b1 = mamaBody("bent", { x: x - 0.2 * k, y: y + 3.6 * k, k, t, seed: 2, phase: 0, skinGrey: 1, nails: 0.8, near: { hide: true }, far: { hide: true }, ...WARM() });
  const H1 = kunHead({ ...b1.at.headAt, yaw: 118, pitch: 14, roll: 34, bodyYaw: 60, grey: 1, turn: 0.6, expr: "frightened", t, seed: 2, rim: E.rim, hair: { mode: "back", len: 0.95, lean: -6 }, ...mh });
  const N = neckHold(slip > 0 ? "slip" : "press", { nape: H1.at.nape, k, t, out, bent: 1, u: slip, roll: 40, tremble, dx: 0.07, dy: 0.14, grey: 1 }), A = N.arm;
  const W0 = handAt(A.pose, { grip: A.grip, ang: A.ang, k, size: "child", side: 1, x: 0, y: 0 }).at.wrist, from = [-260, W0[1] + 0.9 * k], a = arm({ from, to: W0, bend: 1, k, size: "child", l: [0.9, 0.9], sleeve: null, owner: "girl.far", w: 1.05 }), h = handAt(A.pose, { grip: A.grip, ang: A.ang, k, size: "child", side: 1, fdir: a.dir, stub: a.stub });
  const body = b1.back + b1.front, nl = drop <= 0 ? N.svg : drop >= 1 ? "" : ironNail({ x: N.at.head[0] - 0.1 * k * drop, y: N.at.head[1] + 0.2 * k + 2200 * drop * drop, ang: -100 - 120 * drop, k, loose: true, bent: 1 }).svg;
  return { svg: H1.back + body + H1.front + nl + (show ? h.under + a.svg + h.over : ""), N, H1, b1 };
}
// ================================================================ SHELF, closer: the thumb slips, the other hand takes the last nail (19)
FR.slip = (st = {}) => {
  const { t = 0, slip = 0, reach = 0, take = 0, z = 1.3, cx = -110, cy = -190 } = st;
  const o = zoomOver("SHELF", z, cx, cy, [540, 960]), R = KR.room("SHELF", t, { lamp: 1, over: o, tin: "hand" }), T = shelfTin(R), c = [T.x + 0.4 * T.k, T.y + 14.4 * T.k], ck = T.k * 1.06, kH = 450;
  const tin = KX.tin({ x: T.x, y: T.y + 3 * T.k, k: T.k * 1.02, tilt: 0.72, open: 1, lidTo: LID }), shut = lin(0, 0.45, take), lift = lin(0.5, 1, take), cl = KX.cloth({ x: c[0], y: c[1], k: ck, unfold: 1, ang: -2, nailU: lift, edgeY: edgeOf(R) }), n = cl.at.nail, g0 = [930, 2080], g = [lerp(g0[0], n.x - 0.55 * ck, ease(reach)), lerp(g0[1], n.y + 1.6 * ck, ease(reach))];   // the fist shuts round the shaft first, then the nail leaves the loop with it
  const h = childArm([985, lerp(2360, 1930, ease(reach * 1.4))], g, "spread", -70, kH, { by: "grip", to: "fist", u: ease(shut), holds: "nail" });
  return compose(R, { ground: contact(T.x, T.y + 6 * T.k, 12 * T.k, 4 * T.k, 0.35), people: tin.svg + `<g opacity=".3">${contact(c[0], c[1] + 1.5 * T.k, 17 * T.k, 7.6 * T.k, 1, 6)}</g>` + cl.svg + h.svg + holdCorner({ t, k: 520, x: -40, y: 1400, clip: false, out: 0.3 + 0.5 * slip, slip, tremble: 1, drop: st.nailDrop ?? 0 }).svg });
};
// ================================================================ GAP: the bent nail falls, jumps twice and is gone (20)
FR.gap = (st = {}) => {
  const { t = 0, s = 0, hairU = 0, z = 1, k = 780, beat = [0.5, 0.97, 1.3] } = st, o = zoomOver("GAP", z, 0, 0), R = KR.room("GAP", t, { lamp: 1, over: o }), P = (x, y) => { const q = R.cam.project([x, y, 0]); return [q.x, q.y]; };
  const gx = KP.PLACES.FALL[0] + 1.5, y0 = KP.WIDEGAP.y0, y1 = KP.WIDEGAP.y1, lineY = (yy) => [P(gx - 60, yy), P(gx + 60, yy)], [a, b] = lineY(y1);
  // where it touches the floor: slat behind, slat behind nearer, the edge of the wide gap (it lies on the slat north of the gap and tips over its front edge)
  const S0 = P(gx + 5, y0 - 15), S1 = P(gx + 2.5, y0 - 8), S2 = P(gx, y0 - 3.4), [b1, b2, gone] = beat, hop = (u) => 4 * u * (1 - u); let x, y, up = 0, rot, inGap = 0, on = false;
  if (s < b1) { const u = clamp(s / b1); [x, y] = S0; up = 1500 * (1 - u * u); rot = -60 + 330 * u; } else if (s < b2) { const u = (s - b1) / (b2 - b1); x = lerp(S0[0], S1[0], u); y = lerp(S0[1], S1[1], u); up = 330 * hop(u); rot = 270 + 300 * u; on = true; }
  else if (s < gone) { const u = (s - b2) / (gone - b2), v = ease(u / 0.45); x = lerp(S1[0], S2[0], v); y = lerp(S1[1], S2[1], v); up = 60 * hop(clamp(u / 0.4)); rot = lerp(570, 625, v); inGap = Math.max(0, (u - 0.42) / 0.58); on = true; } else inGap = 2;
  let svg = ""; const sl = (b[1] - a[1]) / (b[0] - a[0]);
  if (inGap < 1.5) {
    const fall = inGap * inGap * 0.95 * k, n = ironNail({ x, y: y - up + fall, ang: rot, k, loose: true, bent: 1, glint: inGap ? 1 - inGap : 0.7 }), sh = `<g opacity="${r1(Math.max(0.12, 0.45 - up / 900) * 100) / 100}">${contact(x + 26 + up * 0.05, y + 0.12 * k * (inGap ? 0 : 1), 0.2 * k * (1 - up / 4000), 0.045 * k, 1, 3)}</g>`, id = uid("f");
    svg = (inGap ? "" : clipTo(`M-50 -50H1130V${r1(P(gx + 60, y0)[1])}L-50 ${r1(P(gx - 60, y0)[1])}Z`, sh)) + `<clipPath id="${id}"><path d="M-400 -1600H1500V${r1(a[1] + (1500 - a[0]) * sl)}L-400 ${r1(a[1] + (-400 - a[0]) * sl)}Z"/></clipPath><g clip-path="url(#${id})">${n.svg}</g>`;
  }
  // one hair drifts down after it
  if (hairU > 0) { const u = hairU, hx = P(gx, y0)[0] + Math.sin(u * 5.2) * 150, hy = lerp(-80, a[1] + 30, ease(u) * 0.4 + u * 0.6), q = Array.from({ length: 6 }, (_, i) => [hx + (i - 2.5) * 46, hy + Math.sin(i * 1.1 + u * 6) * 26 + (i - 2.5) * (i - 2.5) * 5]); svg += `<path d="${path(q, false)}" fill="none" stroke="${M.hairS}" stroke-width="5" stroke-linecap="round" opacity="${r1(clamp((1 - u) * 6) * 100) / 100}"/>`; }
  return compose(R, { people: svg });
};
// ================================================================ LONG, closer: Mama stands with her back to us; her hair puts out the lamp (21)
FR.standDark = (st = {}) => {
  const { t = 0, z = 1.24, cx = 4, cy = 330, forward = 0, sweep = 0, lamp = 1, smoke = 0, dip = 0, fist = 0, sink = 0, girl = {}, gh = {}, mama = {} } = st;
  const o = zoomOver("LONG", z, cx, cy, [560, 1000]), R = KR.room("LONG", t, { lamp, dip, over: o }), f = KP.at("LONG", [190, 208, 0], o), k = f.k, x = f.x, y = f.y, dk = lamp < 0.5, L = dk ? COLD(-1) : WARM(), rim = dk ? E.moonRim : E.rim;
  const b1 = mamaBody("standBack", { x, y, k, t, seed: 2, skinGrey: 1, nails: 1, breath: 0, ...L, ...mama }), sw = sweep > 0.02 && sweep < 0.98, H1 = kunHead({ ...b1.at.headAt, turn: 1, t, seed: 2, rim, hair: { mode: "back", grow: 0.75, split: 0.62 * ease(forward) } });
  const gx = x - 2.32 * k, gy = y + 0.16 * k, b2 = girlBody("step", { x: gx, y: gy, k, t, seed: 1, phase: 0, stride: 0.5, sink, near: { pose: "fist", hold: "nail", wrist: [gx + lerp(0.6, 0.56, fist) * k, gy - (lerp(2.02, 2.7, fist) - sink) * k], ang: -14, nailAng: lerp(-70, -80, fist), moon: dk }, ...L, ...girl }), H2 = girlHead({ ...b2.at.headAt, yaw: 48, pitch: -10, roll: -12, expr: "tearful", look: [0.6, -0.8], t, seed: 1, rim, blink: blinkAt(t, 6), ...gh });
  const fl = R.at("flame"), m = sweep > 0 ? kunHair("sweep", { x: b1.at.headAt.x + 0.2 * k, y: b1.at.headAt.y + 0.05 * k, to: [fl.x, fl.y], u: sweep, k: k * 1.25, len: 3, t }).front : "", sm = R.at("lampTop");
  const sh = lamp > 0.3 ? kunShadow("stand", { x: x + 0.1 * k, y: R.cam.project([0, 0, 0]).y + 80, h: 1250 * z, dir: -1, reach: [x - 2.1 * k, y - 5.6 * k], t, seed: 3 }) : "";
  const ppl = who(H2, b2) + H1.back + b1.back + b1.front + b1.hands + (sw ? m : "") + H1.front;   // the sweeping mass comes out from UNDER the hair on her head: no root to see
  return compose(R, { shadow: sh, ground: contact(x, y + 0.03 * k, 1.15 * k, 0.15 * k) + contact(gx + 0.1 * k, gy, 0.75 * k, 0.1 * k, 0.4, 5), people: (dk ? barsOn(ppl, [bar(x, y - 3.4 * k, 70, 300), bar(x, y - 1.6 * k, 54, 300)]) : ppl) + (smoke > 0 ? KX.smoke({ x: sm.x, y: sm.y, k: sm.s, t, u: smoke }).svg : "") });
};
// ================================================================ LONG by moonlight: she rises into the beams (22)
const quint = (v) => { const c = clamp(v); return c * c * c * (c * (6 * c - 15) + 10); };   // the ghost's own rise curve
FR.rise = (st = {}) => {
  const { t = 0, u = 0, z = 1.04, cx = 0, cy = 330, girl = {}, gh = {}, kh = {}, past } = st, o = zoomOver("LONG", z, cx, cy, [560, 1000]), R = KR.room("LONG", t, { lamp: 0, over: o, over22: 66 }), f = KP.at("LONG", [190, 208, 0], o), k = f.k * 1.0;
  const b = ghostBody("rise", { x: f.x, y: f.y, k, t, u, dist: 11.6, ...COLD(-1) }), H = kunHead({ ...b.at.headAt, turn: 1, smile: 0.4, expr: "pity", pitch: 14, t, seed: 3, rim: E.moonRim, ...(past ? { past: (tt) => ({ x: b.at.headAt.x, y: b.at.headAt.y + 11.6 * k * (quint(u) - quint(past(tt))), roll: 0 }) } : {}), ...kh, hair: { mode: "back", grow: 1, flowers: 3, ...(kh.hair ?? {}) } });
  const lift = clamp(u * 2.2), ghost = who(H, b) + R.rafters, gx = 175, gy = 1800, gk = 178, g = girlBody("corner", { x: gx, y: gy, k: gk, t, seed: 1, ...COLD(-1), turn: 0.5, ...girl }), gH = girlHead({ ...g.at.headAt, expr: "fear", yaw: 42, pitch: -10, look: [0.7, -0.8], t, seed: 1, rim: E.moonRim, blink: 0, ...gh });
  return compose(R, { ground: contact(f.x, f.y + 0.05 * k, lerp(1.7, 0.7, lift) * k, 0.2 * k, 0.45 * (1 - 0.85 * lift)) + contact(gx, gy, 1.1 * gk, 0.16 * gk, 0.45, 5), people: ghost + barsOn(who(gH, g), [bar(gx, gy - 0.9 * gk, 46, 420)], 0.4) });
};
// she kneels on the west end of the rug in 21 and 22: seen toward the corner, its edge lies just behind her (23-28)
const RUG = { x0: 44, x1: 276, y0: 40, y1: 236 };
// ================================================================ the corner: only she and the sounds (23)
FR.corner = (st = {}) => {
  const { t = 0, z = 0.86, cx = 0, cy = -520, girl = {}, gh = {} } = st, o = { F: KP.VIEWS.DARK.F * z, cx: 540 + cx, cy: 1187 + cy }, R = KR.room("DARK", t, { lamp: 0, over: o, mat: RUG }), f = KP.at("DARK", [70, 70, 0], o), k = 290, x = f.x, y = f.y + 40;
  const b = girlBody("corner", { x, y, k, t, seed: 1, ...COLD(1), ...girl }), H = girlHead({ ...b.at.headAt, expr: "fear", t, seed: 1, rim: E.moonRim, blink: blinkAt(t, 3), ...gh });
  return compose(R, { ground: contact(x, y + 0.02 * k, 1.35 * k, 0.17 * k, 0.5), people: barsOn(who(H, b), [bar(x, y - 0.95 * k, 62, -560)], 0.4) });
};
// ================================================================ DARK: the girl by the wall, the steps, the hair from the beams (24, 25, 26)
FR.dark = (st = {}) => {
  const { t = 0, z = 1, cx = 0, cy = 0, x0 = -110, phase = 0, stride = 0.62, close = false, curtain = 0, cw = 330, cy1 = 1500, flowerU = 0, girl = {}, gh = {}, over = true, keep = null, camRoot = 0, behind = null, side } = st, f0 = KP.at("DARK", [...KP.PLACES.CORNER, 0], zoomOver("DARK", z, 0, cy, [540, 1130])), o = zoomOver("DARK", z, keep === null ? cx : keep - f0.x - x0 - camRoot * f0.k, cy, [540, 1130]), R = KR.room("DARK", t, { lamp: 0, over: o, mat: RUG }), f = KP.at("DARK", [...KP.PLACES.CORNER, 0], o), k = f.k, x = f.x + x0, y = f.y;
  const b = close ? girlBody("stand", { x, y, k, t, seed: 1, ...COLD(1), ...girl }) : girlBody("step", { x, y, k, t, seed: 1, phase, stride, near: { pose: "fist", hold: "nail", wrist: [x + (walkRoot(phase, stride) + 0.72) * k, y - (2.72 - (girl.sink ?? 0)) * k], nailAng: -78, ang: -14, moon: true }, ...COLD(1), ...girl }), H = girlHead({ ...b.at.headAt, expr: "tearful", t, seed: 1, rim: E.moonRim, blink: blinkAt(t, 7), ...gh });
  const cur = curtain > 0.005 ? kunHair("curtain", { x0: 540 - cw, x1: 540 + cw, y0: -80, y1: cy1, u: curtain, k: k * 1.05, t, n: 4, seed: 4, flowers: 0, ...(side ? { side } : {}) }).front : "";
  // the hair that comes down BEHIND her back, where only we see it
  const bh = behind && behind.u > 0.005 ? kunHair("curtain", { side: "L", x0: x + (walkRoot(phase, stride) + behind.dx) * k, x1: 0, y0: -80, y1: behind.y1, u: behind.u, order: [0, 0, 0.5, 0, 0.95], k: k * 1.05, t, n: 3, seed: 11, flowers: 0 }).front : "";
  let fl = ""; if (flowerU > 0 && flowerU < 1) { const u = flowerU, q = [x + (walkRoot(phase, stride) + 1.0) * k + Math.sin(u * 8) * 0.16 * k, lerp(-80, y - 1.6 * k, u * 0.55 + u * u * 0.45)]; fl = flower(q[0], q[1], 0.15 * k, u * 320, 5, 0.35); }
  return compose(R, { ground: "", people: bh + (over ? "" : cur) + barsOn(who(H, b), [bar(x + (close ? 0 : walkRoot(phase, stride) * k), y - (close ? 2.75 : 2.6 - 0.75 * (girl.sink ?? 0)) * k, 54, -560)], 0.36) + (over ? cur : "") + fl });
};
// ================================================================ the face upside down (27)
// her long hair, falling past her face to the real floor and round the girl like a curtain (key-I8.try1): 5 locks a side
export function hangHair({ x, y, k, t = 0, bottom = 1850, seed = 1, flowers = true, lag = 0 }) {   // x, y = the ghost's face centre
  let s = "", fl = "";
  for (const sd of [-1, 1]) for (const i of [4, 0, 3, 1, 2]) {
    const q = i / 4, h = hash(seed + i * 3.1 + (sd > 0 ? 9 : 0)), end = lerp(bottom - 20, bottom - 520, Math.abs(q - 0.45) * 1.5) + (h - 0.5) * 260, X0 = lerp(0.2, 0.6, q), P = [], N = 11, inn = [[X0, X0], [0.36, 0.6], [0.46, 0.72], [0.48, 0.86], [0.56, 0.98], [0.7, 1.1], [0.84, 1.16], [0.9, 1.16], [0.88, 1.1], [0.8, 1.06], [0.74, 1.08], [0.66, 1.18]].map(([a, b]) => lerp(a, b, q));
    for (let j = 0; j <= N; j++) { const v = j / N, sw = Math.sin(t * 2.09 - v * 2.4 + i * 0.7 + sd) * 0.05 * v * k + Math.sin(v * 9.5 + h * 6 + i) * 0.13 * k * Math.min(1, v * 2.2); P.push([x + sd * inn[j] * k + sw, lerp(y - 2.2 * k, end, v) - lag * v * k]); }
    const e = P[N], cu = (i % 2 ? 1 : -1) * sd; P.push([e[0] + cu * 0.16 * k, e[1] + 0.02 * k], [e[0] + cu * 0.27 * k, e[1] - 0.1 * k]);
    s += lock(P, (0.265 - 0.03 * Math.abs(i - 2)) * k, { k: k * 0.92, side: sd, prof: [0.9, 0.95, 1, 1, 1, 0.98, 0.94, 0.86, 0.76, 0.62, 0.48, 0.34, 0.2, 0.04] });
    if (flowers && [[-1, 1, 3], [-1, 3, 6], [1, 2, 5]].some(([a, b]) => a === sd && b === i)) { const j = { "-11": 6, "-13": 9, "12": 6 }[`${sd}${i}`], p = P[j]; fl += flower(p[0], p[1], 0.155 * k, i * 40 + sd * 12, seed + i, 0.15); }
  }
  return s + fl;
}
FR.hang = (st = {}) => {
  const { t = 0, z = 1, u = 1, lag = 0, gx = 540, gy = 306, gk = 392, exit = 0, girl = {}, gh = {}, kh = {} } = st, R = KR.room("DARK", t, { lamp: 0, over: zoomOver("DARK", z * 1.0, 640, 0, [540, 900]) }), y = lerp(-1.35 * gk, gy, u);
  const b = ghostBody("hang", { x: gx, y, k: gk, t, ...COLD(1) }), H = kunHead({ ...b.at.headAt, turn: 1, expr: "pity", smile: 0.8, look: [0, 0], t, seed: 3, rim: null, ...kh, hair: { mode: "back", len: 0.62, flowers: 0, ...(kh.hair ?? {}) } }), fc = b.at.headAt;
  const k = 345, g = girlBody("stand", { x: gx, y: 2398, k, t, seed: 1, ...COLD(1), near: { moon: true }, ...girl }), gH = girlHead({ ...g.at.headAt, expr: "fear", look: [0, -0.75], t, seed: 1, rim: E.moonRim, ...gh });
  const e = Math.pow(clamp(exit), 1.7), swing = (s0, d) => (exit > 0 ? G(s0, `translate(${r1(-430 * e)} ${r1(-(1250 + d) * e)}) rotate(${r1(30 * e)} ${r1(fc.x)} ${r1(fc.y)})`) : s0);   // she tucks up and swings away to the upper left: the drop in 28 comes from there
  return push(compose(R, { people: swing(H.back + hangHair({ x: fc.x, y: fc.y, k: gk, t, lag }), 450) + swing(b.back + b.front + H.front, 0) + barsOn(who(gH, g), [bar(gx, 1500, 62, -560)], 0.34) }), 1);
};
// ================================================================ the drop and the hug (28)
FR.hug = (st = {}) => {
  const { t = 0, z = 0.76, cx = 0, cy = -190, drop = 1, u = 0, hug = 0, k = 214, gx = 262, gy = 1760, girl = {}, gh = {}, kh = {}, ghost = {} } = st, o = { F: KP.VIEWS.DARK.F * z, cx: 540 + cx, cy: 1187 + cy }, R = KR.room("DARK", t, { lamp: 0, over: o, mat: RUG });
  const m = duoHug({ x: gx, y: gy, k, t, u, hug, nail: true, ghost: { ...COLD(1), ...ghost }, girl: { ...COLD(1), ...girl }, gh: { rim: E.moonRim, ...gh }, kh: { rim: E.moonRim, ...kh } });
  let ghostS = null; if (drop < 1) { const b = ghostBody("drop", { x: gx, y: gy, k, t, seed: 3, u: drop, dist: 9, ...COLD(1) }), H = kunHead({ ...b.at.headAt, expr: "pity", turn: 1, smile: 0.4, t, seed: 3, rim: E.moonRim, hair: { mode: "fall", u: 1 - drop, grow: 0.2 } }); ghostS = G(who(H, b), `rotate(${r1(-15 * (1 - drop * drop))} ${r1(gx)} ${r1(gy)})`); }   // the end of her swing: she comes in from the upper left and straightens as she lands
  const girlS = ghostS && who(m.H2, m.b2), gX = m.b2.at.headAt.x, ppl = ghostS ? ghostS + girlS : m.svg;
  return compose(R, { ground: contact(gx + 0.1 * k, gy + 0.03 * k, lerp(0.9, 1.9, Math.max(u, drop * 0.5)) * k, 0.16 * k, 0.5 * clamp(drop * 1.2)) + contact(gX + 0.1 * k, gy, 0.8 * k, 0.1 * k, 0.45, 6), people: barsOn(ppl, [bar(gx + 0.5 * k, gy - 1.5 * k, 64, -420)], 0.3) });
};

// ================================================================ every shot as a function of board time
const WRONG = { name: "warm", ms: 1, mw: 1.42, low: 0.35, open: 0.92, bl: 0 };   // the wide shut smile that never reaches the eyes
// her fist round the door's edge: four fingers on our side of the plank
const reach = (h) => ({ pose: "fist", to: "gripWrist", u: h, ang: lerp(128, 0, h), side: -1, bend: -1, l: [lerp(0.65, 0.69, h), lerp(0.54, 0.66, h)], bendMax: 60 });
// after the cut in shot 10: the free hand comes down from her neck onto the comb, both hands clutch it, then the other one lets go and drops to her side (it is free for the door in 11)
const PASS = [-0.211, -2.912, -49.6];   // her wrist (hh from her place) and the comb's angle when the comb lies in the other hand
const passComb = (t, { x, y, k }) => {
  const v = ease(0.72 * (1 - lin(24.36, 24.86, t))), m = ss(24.42, 24.86, t), swap = t >= 24.95, D2 = Math.PI / 180, S0 = [x + 0.362 * k, y - 3.302 * k], a1 = lerp(80, -4, v) * D2, a2 = lerp(88, 206, ease(v)) * D2, E0 = [S0[0] + Math.cos(a1) * 0.6 * k, S0[1] + Math.sin(a1) * 0.6 * k], W0 = [E0[0] + Math.cos(a2) * 0.56 * k, E0[1] + Math.sin(a2) * 0.56 * k];
  const go = ss(25.02, 25.42, t), n = ss(24.42, 24.84, t);
  return { ...(swap ? {} : { far: { pose: "close", to: "holdComb", u: m, hold: null, elbow: lerpP(E0, [x + 0.607 * k, y - 2.757 * k], m), wrist: lerpP(W0, [x + 0.148 * k, y - 2.966 * k], m), l: [0.6, 0.55], bend: -1, bendMax: 60 } }),
    near: go >= 1 ? {} : { pose: "holdComb", to: "fist", u: ss(0, 0.5, go), hold: swap ? null : "comb", combAng: lerp(-60, PASS[2], n), ang: lerp(-20, 128, go), bend: 1, wrist: lerpP([x + lerp(-0.02, PASS[0], n) * k, y + lerp(-2.75, PASS[1], n) * k], [x - 0.49 * k, y - 2.268 * k], go) } };
};

const FEAR = (to, u) => ({ from: "fear", to, u: clamp(u) });
const CREEP = (t) => {
  const p = lin(64.6, 69.9, t), z = lerp(0.88, 1.3, p * p * (3 - 2 * p) * 0.6 + p * 0.4), s1 = lin(66.85, 67.5, t), s2 = lin(67.95, 68.6, t), ph = s1 + s2, st = Math.sin(Math.PI * (ph % 1));
  const dn = ss(65.5, 65.62, t) * (1 - ss(66.4, 66.52, t)), dh = ss(65.6, 65.9, t) * (1 - ss(66.5, 66.8, t)), fo = ss(68.72, 68.9, t), rise = 1 - settle(t, 64.5, 64.88, 0.05), d2 = ss(68.85, 69.45, t), dh2 = ss(69.0, 69.6, t);
  return ["dark", { t, z, x0: -110 * z, cy: lerp(-70, -10, p), keep: lerp(470, 640, ease(p)), camRoot: 1.0 * ease(lin(66.2, 69.2, t)), phase: ph, stride: 0.5, behind: { u: 0.97 * lin(64.9, 69.9, t), dx: -0.42, y1: lerp(1250, 1760, p) }, curtain: 0.5 * lin(69.1, 70.3, t), side: "R", cw: 390, cy1: 1300, flowerU: lin(68.7, 69.75, t),
    girl: { lean: -5 + 3 * st + 20 * rise * (1 - 0.35 * rise), sway: 5 * st + 6 * rise, sink: 0.95 * rise }, gh: { expr: t < 68 ? { from: "fear", to: "tearful", u: ss(64.8, 65.8, t) } : { from: "tearful", to: "wonder", u: fo }, yaw: 38 + 8 * fo - 14 * rise, roll: lerp(-4, 5, dh), look: [lerp(lerp(0.6, 0.35, dn), 0.95, fo), lerp(lerp(lerp(-0.6, 0.95, dn), -0.9, fo), 0.95, d2)], pitch: lerp(lerp(lerp(-6, 13, dh), -10, fo), 13, dh2) } }];
};
// "Why did you stop?": a small mouth with the corners up, one shape a word (why open, you narrow, stop open and shut)
const WHY = { ms: (t) => keys(t, [[30.95, 0.9], [31.1, 0.55], [31.44, 0.4], [31.86, 0.6], [32.1, 0.95]]), mo: (t) => keys(t, [[30.98, 0], [31.08, 0.052], [31.16, 0.048], [31.27, 0.014], [31.36, 0.016], [31.44, 0.04], [31.5, 0.038], [31.57, 0.01], [31.67, 0.06], [31.75, 0.056], [31.86, 0]]), mw: (t) => keys(t, [[30.95, 0.98], [31.08, 0.7], [31.2, 0.78], [31.3, 0.84], [31.44, 0.46], [31.5, 0.47], [31.58, 0.76], [31.68, 0.64], [31.78, 0.68], [32.0, 1.02]]), mr: (t) => keys(t, [[31.0, 0], [31.1, 0.4], [31.3, 0.1], [31.44, 0.49], [31.58, 0.1], [31.68, 0.45], [31.86, 0]]), smile: (t) => keys(t, [[30.95, 0.75], [31.08, 0.35], [31.86, 0.35], [32.1, 0.85]]) };
const S = {
  8: (t, x) => { const u = lin(18.0, 18.5, t), hit = x.cues.tik ? 18.5 : 18.5, j = jolt(t, hit); return ["wall", { t, z: 1.2, door: 0.34, gx: keys(t, [[17.9, 200], [18.2, 105], [18.28, 90], [18.5, 0]]), gy: -16 * Math.abs(Math.sin(u * Math.PI * 2)) * (1 - u * 0.4), shake: 4 * j, flowerU: lin(18.56, 19.7, t),
    girl: { lean: keys(t, [[18, 9], [18.3, 7], [18.5, -4], [18.75, 0.6], [19, 0]]), sh: 0.3 + 0.5 * ss(18.42, 18.52, t) - 0.4 * ss(18.7, 19.1, t), sway: 14 * (1 - u) + 6 * j },
    gh: { expr: "fear", yaw: keys(t, [[18, 30], [18.45, 24], [18.6, 12]]), look: [0.75, 0.1], pitch: 5 * j, blink: 0 } }]; },
  9: (t, x) => { const A = t < 21.0, yaw = keys(t, [[19.55, 180], [19.88, 93], [19.95, 95], [20.12, 95], [20.5, 7], [20.66, 11]]), no = keys(t, [[21.0, 0.3], [21.36, 0.36], [21.44, 0.6], [21.75, 0.64], [22.3, 1]]);
    return ["back", { t, z: A ? 1.12 : 1.86, cy: A ? 40 : 150, cx: A ? -10 : 20, yaw, nail: A ? 0.3 : no, turn: 0.4, smile: A ? lerp(0.9, 1, ss(20.3, 20.9, t)) : 1, look: [A ? 0 : keys(t, [[21.4, 0], [21.7, 0.25]]), 0], mama: { breath: 0 }, mh: { expr: WRONG, roll: A ? keys(t, [[20.05, 0], [20.5, 5], [20.7, 4]]) : 4 } }]; },
  10: (t, x) => { const A = t < 24.4, gl = keys(t, [[25.0, 0], [25.22, 1], [25.72, 1], [25.95, 0]]), glh = keys(t, [[25.08, 0], [25.4, 1], [25.8, 1], [26.1, 0]]), rub = lin(22.5, 23.3, t) - 0.28 * lin(24.2, 24.4, t);
    return ["wall", A ? { t, z: 1.3, cx: -215, cy: 70, armU: lerp(0.3, 0.95, ss(22.5, 24.4, t)), girl: ({ x: gx, y, k }) => ({ rub: Math.max(rub, 1e-4), near: { pose: "holdComb", hold: "comb", wrist: [gx - 0.02 * k, y - 2.75 * k], ang: -20, combAng: -60, bend: 1 } }), gh: { expr: "uneasy", yaw: 14, look: [0.8, 0.1], blink: 0, pitch: 7 * ss(22.8, 23.3, t), roll: -11 * ss(22.8, 23.25, t) + 1.5 * Math.sin((t - 22.4) * 3.6) * ss(23.1, 23.4, t) } }
      : { t, z: 1.06, cx: 40, cy: 10, armU: lerp(0.62, 1.12, ss(24.4, 26.2, t)), girl: (p) => ({ sh: 0.4, ...passComb(t, p) }), gh: { expr: "fear", yaw: lerp(14, -30, glh), look: [lerp(0.8, -0.8, gl), 0] } }]; },
  11: (t, x) => { const talk = x.talk("L25", t);
    if (t < 27.9) { const sn = ss(26.5, 26.68, t), st = ss(27.0, 27.45, t); return ["wall", { t, z: 1.06, cx: 40, cy: 10, armU: 1.12, lanternU: 0.5 + 0.5 * Math.sin((t - 26.2) * 7.5) * ss(26.3, 26.7, t), gx: -128 * st, gy: -12 * Math.sin(Math.PI * st),
      girl: ({ R, x: gx, y, k }) => { const q = R.at("leaf"), h = ss(26.95, 27.3, t); return { lean: -5 * st, sh: 0.4 * (1 - st), ...(h > 0 ? { near: { ...reach(h), grip: [lerp(gx - 0.5 * k, q.x - 0.17 * k, h), lerp(y - 2.2 * k, y - 3.78 * k, h) - 30 * Math.sin(Math.PI * h)] } } : {}) }; },
      gh: { expr: FEAR("wonder", ss(26.5, 27.0, t)), yaw: lerp(14, -46, settle(t, 26.5, 26.74, 0.05)), look: [lerp(0.8, -0.9, ss(26.42, 26.52, t)), 0], blink: 0 } }]; }
    // she holds the edge of the door the whole time; on "mama" she pulls; the hand rides the door until it is shut, then it drops the bolt. D = the cue the sound uses
    const D = x.cues.doorShut ?? 30.2, C = t >= 30.0, back = settle(t, 28.06, 28.42, 0.05), dec = ss(28.95, 29.4, t), press = ss(29.35, 29.8, t), shut = lin(29.72, D, t), d = 0.34 * (1 - Math.pow(shut, 2.2)), j = jolt(t, D), let0 = ss(D + 0.03, D + 0.16, t), drop = lin(D + 0.16, D + 0.27, t), after = ss(D + 0.3, D + 0.62, t);
    return ["wallClose", { t, z: C ? 1.2 : 1.5, cx: C ? 0 : 5, cy: C ? 60 : 100, door: d, night: d / 0.34, gx: lerp(-60, -20, back) - 24 * press + 34 * Math.pow(shut, 2.2), gy: 6 * press, latch: C ? drop : null, shake: 5 * j,
      girl: ({ R, x: gx, y, k }) => { const q = R.at("leaf"), bo = R.cam.project([3, 145, 112]), hd = R.at("handle"), hh = ss(0.55, 0.95, shut), ty = y - 3.78 * k, a = lerp(-82, 0, drop * drop) * Math.PI / 180, e = [bo.x - 12 * Math.cos(a) * bo.s, bo.y + 12 * Math.sin(a) * bo.s], g = [lerp(lerp(q.x - 0.17 * k, hd.x + 0.02 * k, hh), e[0], let0), lerp(lerp(ty, hd.y, hh), e[1], let0)];
        return { lean: lerp(-5, 0, back) - 5 * press - 7 * Math.pow(shut, 2) + 9 * ss(D, D + 0.4, t), sh: 0.25 + 0.4 * press - 0.55 * after, sway: 3 * j, near: { ...reach(1), ang: 26 * let0, grip: g } }; },
      gh: { expr: { from: "tearful", to: "determined", u: 0.9 * dec - 0.35 * after }, yaw: lerp(-46, 20, back) - 46 * ss(29.62, 29.86, t) * (1 - 0.8 * ss(D + 0.28, D + 0.6, t)), roll: lerp(-3, 2, back) - 2 * dec, pitch: 5 * Math.sin(Math.PI * lin(28.95, 29.35, t)) + 2 * press, look: [lerp(-0.9, 0.75, ss(27.98, 28.12, t)) - 1.5 * ss(29.56, 29.68, t) * (1 - 0.95 * ss(D + 0.2, D + 0.32, t)), 0.05], blink: Math.max(Math.sin(Math.PI * lin(28.98, 29.2, t))), talk } }]; },
  "11b": (t, x) => { if (t < 32.2667) return ["back", { t, z: 1.5, cy: 110, cx: 10, yaw: 10, nail: 0.62, turn: 0.4, smile: WHY.smile(t), look: [0.05, 0], mama: { breath: 0 }, mh: { roll: keys(t, [[30.9, 4], [31.4, 10], [31.7, 9]]), expr: { ...WRONG, mo: WHY.mo(t), mw: WHY.mw(t), mr: WHY.mr(t), ms: WHY.ms(t) } } }];
    const up = settle(t, 32.95, 33.3, 0.08), sm = ss(33.05, 33.5, t) * (1 - 0.45 * ss(34.0, 34.5, t)), br = ss(32.75, 33.15, t), sw = Math.sin(Math.PI * lin(32.3, 32.42, t)); return ["wallClose", { t, z: 1.66, cx: -255, cy: 115, door: 0, latch: 1, gy: 5 * sw,
      girl: ({ x: gx, y, k }) => ({ sh: 0.5 - 0.5 * br, far: { pose: "holdComb", hold: "comb", side: -1, wrist: [lerp(gx + 0.148 * k, gx + 0.74 * k, up), lerp(y - 2.966 * k, y - 3.62 * k, up)], elbow: [lerp(gx + 0.6 * k, gx + 0.92 * k, up), lerp(y - 2.8 * k, y - 3.02 * k, up)], ang: lerp(0, 66, up), l: [0.6, 0.55], combAng: lerp(-50, -96, up) } }),
      gh: { expr: FEAR({ name: "swallowSmile", open: 1.12, bi: 0.064, bo: -0.026, ms: lerp(-0.1, 0.3, sm), mw: lerp(0.5, 0.66, sm), press: 1, iris: 0.86, bl: 0.45 }, 0.15 + 0.85 * br), yaw: 18, pitch: 4 * sw, roll: 5 * br, look: [0.75, 0], talk: x.talk("L11", t), blink: blinkAt(t, 21) } }]; },
  16: (t, x) => { const st = [45.7, 46.6, 47.5], ph = stepPhase(t, st), sp = stepPhase(t + 0.22, st) + 0.12; return ["walk", { t, phase: ph, shadowPhase: sp, pan: lerp(-290, 440, ease(lin(45.5, 48.7, t))), grow: 0.12 + 0.3 * ph, reach: Math.sin(Math.PI * (ph % 1)),
      w: { hold: { tremble: 0.8 }, girl: { sway: 5 * Math.sin(Math.PI * (ph % 1)), lean: 2.5 * Math.sin(Math.PI * (ph % 1)) }, mama: { sway: 5 * Math.sin(Math.PI * ((ph + 0.92) % 1)), far: { wrist: undefined } }, gh: { look: [0.9, lerp(-0.3, -0.5, Math.sin(t * 2.1))] }, mh: { look: [0.9, 0.05] } } }]; },
  17: (t, x) => { const open = lin(48.96, 49.32, t), out = lin(49.52, 49.76, t), unf = 0.5 * lin(49.74, 49.98, t) + 0.5 * lin(50.06, 50.3, t), a = ss(48.6, 48.96, t), b = ss(49.34, 49.52, t), r = ss(49.97, 50.07, t), c = ss(50.3, 50.5, t), d = ss(50.6, 50.86, t), tap = Math.sin(Math.PI * lin(51.25, 51.45, t));
    return ["shelf", { t, tinOpen: open, clothU: out, unfold: unf, out: 0.2 + 0.05 * Math.sin(t * 7), hand: { pose: t < 49.0 ? "relax" : "pinch", to: t < 49.0 ? "pinch" : "point", u: t < 49.0 ? a : c, by: t < 50.4 ? "grip" : "tip", ang: -72,
      at: ({ T, ck, L, tin, cl }) => { const q = (p) => (Array.isArray(p) ? p : [p.x, p.y]);   // knob -> the lid goes with her fingers -> the cloth's free corner: over the rim, open to the left -> the other corner, open to the right -> the loops
        let g = lerpP([850, 1090], q(tin.at.lid), a); g = lerpP(g, cl ? q(cl.at.flapL) : [T.x + 2.4 * T.k, T.y + 1.6 * T.k], b); if (L) { g = lerpP(g, q(cl.at.flapR), r);  const big = q(L[0]), sm = q(L[1]); g = lerpP(g, [big[0] + 1.5 * ck, big[1] + 1.2 * ck], c); g = lerpP(g, [sm[0] + 0.5 * ck, sm[1] + 6.0 * ck - 1.4 * ck * tap], d); } return g; } } }]; },
  19: (t, x) => ["slip", { t, slip: lin(53.88, 54.12, t), reach: lin(54.0, 54.36, t), take: lin(54.3, 54.62, t), nailDrop: lin(54.4, 54.85, t) }],
  20: (t, x) => ["gap", { t, s: t - 54.9, beat: [0.5, 0.97, 1.3], hairU: lin(56.15, 57.05, t) }],
  21: (t, x) => { const sw = t < 59.4 ? 0.5 * lin(59.1, 59.4, t) : 0.5 + 0.5 * lin(59.4, 59.85, t), off = lin(59.38, 59.44, t), flinch = settle(t, 59.35, 59.6, 0.1); return ["standDark", { t, forward: lin(57.6, 59.0, t), sweep: sw, lamp: 1 - off, dip: 0.5 * ss(59.25, 59.38, t), smoke: lin(59.45, 61.4, t), fist: settle(t, 59.2, 59.48, 0.06), sink: 0.34 * Math.pow(lin(59.92, 60.3, t), 1.7), girl: { lean: 2 - 7 * flinch + 9 * Math.pow(lin(59.92, 60.3, t), 1.7), sh: 0.5 * flinch }, gh: { expr: { from: "tearful", to: "fear", u: ss(59.2, 59.45, t) }, look: [lerp(0.55, 0.9, ss(59.1, 59.25, t)), lerp(-0.85, -0.1, ss(59.1, 59.25, t))], pitch: lerp(-10, -2, ss(59.2, 59.5, t)), talk: x.talk("L17", t) } }]; },
  22: (t, x) => { const at = (q) => keys(q, [[60.4, 0], [61.55, 0.25], [62.65, 1]]), u = at(t); return ["rise", { t, u, past: at, girl: { lean: -4 * u, sh: 0.6 * ss(60.3, 60.7, t) }, gh: { pitch: lerp(-4, -15, u), look: [0.7, lerp(-0.4, -0.95, ss(60.5, 61.6, t))], roll: lerp(0, -8, u) } }]; },
  23: (t, x) => { const K3 = (d) => keys(t - d, [[62.9, 0], [63.0, 0], [63.16, 1], [63.5, 1], [63.62, 0.15], [64.0, 0.15], [64.14, -1], [64.34, -1], [64.5, 0.9]]), up = (d) => keys(t - d, [[63.52, 0], [63.66, 1], [63.98, 1], [64.14, 0]]), e = K3(0), h = K3(0.1); return ["corner", { t, girl: { turn: 0.55 * K3(0.18), sh: 0.4 }, gh: { yaw: 42 * h, roll: 4 * h, pitch: -13 * up(0.1), look: [0.85 * e, -0.9 * up(0)], expr: "fear" } }]; },
  // 24 and 25 are ONE slow push toward her: she takes two small steps after the voice, behind her back the hair comes down
  24: (t, x) => CREEP(t, x), 25: (t, x) => CREEP(t, x),
  26: (t, x) => ["dark", { t, z: 1.3, close: true, x0: -235, keep: 540, cy: 10, curtain: lerp(0.72, 1, lin(69.9, 71.6, t)), cw: 335, cy1: 1560, gh: { expr: { from: "tearful", to: "held", u: ss(70.4, 71.3, t) }, look: [0, lerp(0.05, -0.95, ss(71.5, 71.62, t))], pitch: -2 * ss(71.7, 72.2, t), blink: t > 70.4 ? 0 : blinkAt(t, 7), talk: x.talk("L19", t) } }],
  27: (t, x) => { const u = settle(t, 72.3, 72.5, 0.05); const x0 = lin(74.1, 74.3, t), fol = ss(74.12, 74.26, t); return ["hang", { t, u, exit: x0, lag: 0.5 * Math.exp(-Math.max(0, t - 72.4) * 5) * Math.cos((t - 72.4) * 9), kh: { blink: Math.sin(Math.PI * lin(73.2, 73.62, t)) }, gh: { expr: { from: "fear", to: "held", u: 0.3 }, look: [-0.75 * fol, -0.9], yaw: -14 * ss(74.17, 74.3, t), pitch: lerp(0, -5, ss(72.4, 72.8, t)) }, girl: { sh: 0.6 * ss(72.3, 72.42, t), breath: 0.2 } }]; },
  28: (t, x) => { const drop = lin(74.5, 74.9, t), u = lin(74.94, 75.8, t), h = lin(75.36, 76.05, t), land = jolt(t, 74.9, 0.6); return ["hug", { t, drop, u, hug: h, ghost: { sway: 5 * land }, girl: { sh: 0.5 * ss(74.45, 74.6, t) * (1 - ss(75.4, 75.8, t)) }, gh: { ...(h > 0.6 ? {} : { look: [-0.7, t < 74.55 ? -0.95 : -0.75] }), talk: x.talk("L20", t) }, kh: { expr: { name: "pity", ms: lerp(1, -0.12, ss(75.6, 76.4, t)) }, smile: lerp(0.4, 0, ss(75.6, 76.4, t)), look: [0.2, lerp(0.3, 0.6, ss(76.0, 76.5, t))], blink: 0.8 * ss(76.1, 76.9, t) } }]; },
};
const lerpP = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
// the slow push of every shot: [zoom at the end, focus]
const PUSH = { 8: [1.02, [600, 900]], 9: [1.035, [560, 820]], 10: [1.03, [640, 800]], 11: [1.04, [560, 860]], "11b": [1.035, [560, 860]], 16: [1.02, [560, 1000]], 17: [1.035, [560, 1150]], 19: [1.03, [560, 960]], 21: [1.035, [560, 1000]], 22: [1.02, [540, 1200]], 23: [1.04, [540, 1200]], 26: [1.05, [540, 1050]], 28: [1.17, [600, 900]] };
export function stateOf(shot, t, x = {}) { const f = S[shot]; if (!f) throw new Error(`kun scene-room: no shot ${shot} (have ${Object.keys(S).join(", ")})`); const [fn, st] = f(t, { talk: () => 0, ...x, cues: x.cues ?? {} }); return { fn, st }; }
export function shot(id, t, x = {}) { const { fn, st } = stateOf(id, t, x), p = PUSH[id], a = x.f0 ?? x.t0, b = x.f1 ?? x.t1, s = FR[fn](st); return p && b > a ? push(s, 1 + (p[0] - 1) * ease((t - a) / (b - a)), p[1]) : s; }
export const SHOTS = [8, 9, 10, 11, "11b", 16, 17, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28];
