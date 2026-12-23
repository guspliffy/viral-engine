// The Sandman v2, scenes 1-15 + the frames both composers share. SA (Opus), 22 Dec 2026.
// ============================== USAGE ==============================
//   HAS, draw(shot, t, x) -> svg body = the board's contract (briefs/S0-scenes.md): draw = the shot's frame( stateOf(shot, t, x) ).
//   SHARED FRAMES. Every one: frame(st) -> svg body, a pure function of st. SM.mood() is the board's job.
//   All take: t (seconds, board time: breath, sand, cloth), z + pz [x, y] (push about a point), dx, dy (drift), shake px (the clock's stroke), lamp { at, a, r }, moon, light { from, a } + rim for the people.
//   himFrame({ x 540, y 940, k 800, yaw, pitch, roll, jaw .1, sand 0..1, sandTo 2100, coat true (his patchwork behind the head), lantern { x, y, k, lit, out } | null, over: svg })
//       his face from the front. Move x, y by <= 60 px, roll <= 30: the coat stays where it hangs. jaw while he speaks = .35 + .65 * talk.
//   emilFrame({ x 540, y 1020, k 620, yaw, pitch, roll, expr, look, talk, lids, flat, iris, tremble, sand, blink, quilt, sun, under, mid, over })   Emil alone on his pillow.
//       under / mid / over = svg | (at) => svg   behind his head / over the head, before the quilt / after the quilt. at = his head's at (lashL, lashR, eyeL, mouth, chin ...). x.kid = { ... } goes to kidBody (pose, reachL ...).
//   minaFrame(...)   the same for Mina.
//   edgeFrame({ him: { yaw 172 (from behind; 0 = he has turned to us), roll, jaw, y, x }, back 0..1 (coat + head sink back to the right), sack: { x 640, y 1080, k 540, open, string, glows, look, pull, swing, hole ... (O1's sack) } | null,
//       fist: { at: [x, y] (its contact point), pose "fist" | "brace" (open claw) | "push" ..., ang, elbow [x, y] } | null (his screen-left hand; null = the arm is not there), lantern { x, y, k, lit, out, floor: true (stands, with a shadow) } | null, under, inSack, over, faceFront: true (he faces us: head and jaw before the collar) })
//       bed edge left, his hump and the back of his skull right, the sack hangs from his back in front of both. under = before him (on the quilt), inSack = between the sack's back and front, over = after everything. Callbacks get at = { room, him, sack }.
//   Helpers: ease seg go tk ex pulse breath (headers below).
// Pure functions of t. No random, no clock.
// ===================================================================
import * as SM from "./legend-sm-look.mjs";
import * as SP from "./legend-sm-plan.mjs";
import * as SR from "./legend-sm-room.mjs";
import * as PR from "./legend-sm-props.mjs";
import * as SK from "./legend-sm-sack.mjs";
import * as NS from "./legend-sm-nest.mjs";
import { sandHead, sandBody, sandHand, sandStream, shadowOf, POSES, tube, curve, fillP } from "./folklore/cast/sandman.mjs";
import { minaHead, emilHead } from "./folklore/cast/sm-heads.mjs";
import { kidBody, kidArm } from "./folklore/cast/sm-bodies.mjs";
const { M, E, clamp, lerp, hash, mix } = SM, V = Object.fromEntries(Object.entries(SP.VIEWS).map(([k, v]) => [k, v.people])), D2R = Math.PI / 180;

// ---------- time
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const seg = (t, a, b) => ease((t - a) / (b - a));                                       // 0 -> 1 between a and b
export const go = (t, a, b, over = 0.06) => { const u = (t - a) / (b - a); return ease(u) + over * Math.sin(Math.PI * clamp((u - 0.72) / 0.9)) ** 2; };   // the same with one small settle
const mixV = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], u)) : lerp(a, b, u));
export function tk(t, K) { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return mixV(K[i - 1][1], K[i][1], ease((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; }   // eased track [[time, value | [..]], ...]
export function ex(t, K, dur = 0.22) { let i = 0; while (i < K.length - 1 && t >= K[i + 1][0]) i++; if (!i) return K[0][1]; const d = K[i][2] ?? dur, u = (t - K[i][0]) / d; return u >= 1 ? K[i][1] : { from: K[i - 1][1], to: K[i][1], u: ease(u) }; }   // expressions [[time, expr, dur], ...]
export const pulse = (t, a, d) => (t < a || t > a + d ? 0 : Math.sin(Math.PI * (t - a) / d));
export const breath = (t, T = 3.4, ph = 0) => 0.5 + 0.5 * Math.sin(t / T * Math.PI * 2 + ph);
const slot = (s, at) => (typeof s === "function" ? s(at) : s ?? "");
export const shell = (s, body) => { const z = s.z ?? 1, q = (s.shake ?? 0) * Math.sin((s.t ?? 0) * 92), dx = (s.dx ?? 0) + q, dy = (s.dy ?? 0) + q * 0.6; return z === 1 && !dx && !dy ? body : `<g transform="${SP.push(z, s.pz, dx, dy)}">${body}</g>`; };
const lant = (l, t) => (l ? (l.strap ? `<path d="M${l.strap}L${l.x} ${l.y + 8}" stroke="${E.ink}" stroke-width="40"/><path d="M${l.strap}L${l.x} ${l.y + 8}" stroke="${M.strap}" stroke-width="28"/>` : "") + (l.floor ? `<ellipse cx="${l.x + 20}" cy="${l.y + (l.k ?? 230) - 4}" rx="${0.42 * (l.k ?? 230)}" ry="${0.09 * (l.k ?? 230)}" fill="${E.ink}" opacity=".5"/>` : "") + PR.lantern({ k: 230, lit: 1, t, ...l }).svg : "");
const lampOf = (s) => ({ t: s.t, lamp: s.lamp ?? null, moon: s.moon, quilt: s.quilt, sun: s.sun, clockTime: s.clockTime, clockShiver: s.clockShiver });

// ---------- HIM
export function himFrame(s) {
  const { t = 0, x = 540, y = 940, k = 800, coat = true } = s, R = SR.room("HIM", lampOf(s)), head = { yaw: s.yaw ?? 0, pitch: s.pitch ?? 0, roll: s.roll ?? 0, jaw: s.jaw ?? 0.1, sand: s.sand ?? 1, sandTo: s.sandTo ?? 2100 };
  const o = { x, y, k, t, light: s.light, rim: s.rim ?? "right", sway: s.sway, hemSand: Math.min(1, s.sand ?? 1) }; let b, m, at;
  if (coat) { const B = sandBody("above", { ...o, base: [540, 940], head, sack: false }); b = B.back; m = B.mid; at = B.at.head; } else { const H = sandHead({ ...o, ...head }); b = H.back; m = H.front; at = H.at; }
  return shell(s, R.back + R.mid + lant(s.lantern, t) + b + m + R.front + R.light + slot(s.over, at));
}

// ---------- one child alone on the pillow
function kidFrame(who, view, s) {
  const [vx, vy, vk] = V[view][who], { t = 0, x = vx, y = vy, k = vk } = s, R = SR.room(view, { ...lampOf(s), quilt: { breath: breath(t), ...s.quilt } }), kid = s.kid ?? {};
  const B = kidBody(who, kid.pose ?? "tucked", { x, y, k, t, seed: 1, breath: s.breath ?? 1, ...kid }), ho = { ...B.at.headAt, t, seed: who === "mina" ? 2 : 5 };
  for (const q of ["yaw", "pitch", "roll", "expr", "look", "talk", "lids", "flat", "iris", "tremble", "sand", "sandAt", "blink", "light", "rim", "past", "plaits"]) if (s[q] !== undefined) ho[q] = s[q];
  const H = (who === "mina" ? minaHead : emilHead)(ho), at = { ...H.at, body: B.at, room: R.at };
  return shell(s, R.back + R.mid + slot(s.under, at) + H.back + B.back + B.front + H.front + slot(s.mid, at) + R.front + B.handsUnder + B.hands + slot(s.over, at) + R.light + slot(s.top, at));
}
export const emilFrame = (s) => kidFrame("emil", "EMIL", { rim: "right", ...s });
export const minaFrame = (s) => kidFrame("mina", "MINA", { rim: "right", ...s });

// ---------- EDGE: his back beside the bed. The hump from behind, the skull rises over it; one arm (screen left) or none
const L2 = (...a) => { const o = []; for (let i = 0; i < a.length; i += 2) o.push([(a[i] - 900) / 330, (a[i + 1] - 330) / 330]); return o; };
const EDGEARM = (F, bx, by) => { const kk = 330 * 1.12, a = (F.ang ?? 0) * D2R, g = F.pose === "brace" ? 0.27 : F.pose === "spread" ? 0.7 : 0.2, W = [F.at[0] - bx + 900 + Math.sin(a) * g * kk, F.at[1] - by + 330 - Math.cos(a) * g * kk], u = clamp((W[0] - 380) / 230);   // shoulder beside the neck, the elbow stays up and left, never folded shut
  return { J: L2(858, 556, ...(F.elbow ?? [lerp(520, 600, u), lerp(392, 330, u)]), ...W), hand: [F.pose ?? "fist", L2(400, 800)[0], 8], front: 0.03, far: false }; };
const EDGEBODY = {
  neck: L2(905, 440, 912, 500, 925, 560, 940, 620), neckBefore: 6, yaw: 172, ridge: L2(575, 790, 612, 668, 690, 566, 790, 506, 905, 486, 1015, 504, 1118, 570, 1195, 670),
  under: L2(560, 800, 630, 620, 770, 506, 910, 476, 1080, 530, 1230, 660, 1260, 1000, 1270, 1500, 1000, 1560, 760, 1500, 600, 1380, 550, 1100), arms: {},
  rows: [{ a: L2(590, 1200, 900, 1230, 1210, 1200), d: [4, -6], L: 1.15, n: 6, w: .42, dk: .36 }, { a: L2(570, 1010, 900, 1030, 1230, 1000), d: [6, -8], L: .95, n: 6, w: .44, dk: .24 }, { a: L2(580, 860, 900, 850, 1230, 850), d: [10, -12], L: .85, n: 6, w: .44, dk: .1 }, { a: L2(600, 720, 760, 660, 900, 650, 1080, 670, 1230, 740), d: [22, -20], L: .8, n: 6, w: .42, red: 1 }, { a: L2(610, 680, 700, 580, 800, 535), d: [48, 18], L: .7, n: 3, w: .36, torn: .3 }, { a: L2(860, 520, 1000, 530, 1100, 580, 1190, 670), d: [6, -46], L: .72, n: 4, w: .36, torn: .3 }],
};
POSES.smEdge = EDGEBODY;
export function edgeFrame(s) {
  const { t = 0, him = {}, back = 0 } = s, R = SR.room("EDGE", { ...lampOf(s), quilt: { breath: breath(t), ...s.quilt } }), bx = 900 + 130 * back, by = 330 + 16 * back, F = s.fist;
  if (F) POSES.smEdgeArm = { ...EDGEBODY, arms: { L: EDGEARM(F, bx, by) } };
  const B = sandBody(F ? "smEdgeArm" : "smEdge", { x: bx + (him.x ?? 0), y: by + (him.y ?? 0), base: [bx, by], k: 330, t, light: s.light, rim: s.rim ?? "right", sway: s.sway, hemSand: s.hemSand ?? 0, hands: F ? { L: F } : undefined, head: { yaw: 172, sand: 0, ...him, x: undefined, y: undefined, sandTo: 1500 } });
  const S = s.sack === null ? null : SK.sack({ x: 640, y: 1080, k: 540, glows: 2, t, rim: "right", ...s.sack }), at = { room: R.at, him: B.at, sack: S?.at };
  let rope = ""; if (S) { const a = S.at.neck, b = [bx - 60, by + 262], d = `M${SM.n(a[0])} ${SM.n(a[1])}Q${SM.n((a[0] + b[0]) / 2 - 40)} ${SM.n((a[1] + b[1]) / 2 - 30)} ${SM.n(b[0])} ${SM.n(b[1])}`; rope = `<path d="${d}" fill="none" stroke="${E.ink}" stroke-width="27" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${M.sackR}" stroke-width="17" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${M.sackS}" stroke-width="17" stroke-dasharray="5 13"/>`; }
  return shell(s, R.back + R.mid + R.front + lant(s.lantern, t) + slot(s.under, at) + (s.faceFront ? B.back + B.mid : B.mid + B.back) + rope + (S ? S.back + slot(s.inSack, at) + S.front : "") + B.front + R.light + slot(s.over, at));
}

// ---------- loose arms of his that come into a picture from outside: { L | R: { J: [[x, y] shoulder, elbow .., wrist], pose, at, ang, tipsAt } } in px -> { svg, at }
const OFF = [[-9000, -9000], [-9000, -8990], [-8990, -9000]];
export function hisArms(arms, { k = 380, t = 0, light, rim = "right" } = {}) {
  const P = {}, hands = {}; for (const [q, a] of Object.entries(arms)) { if (!a) continue; P[q] = { J: a.J.map(([x, y]) => [x / k, y / k]), hand: [a.pose, [a.at?.[0] / k, a.at?.[1] / k], a.ang ?? 0], front: 0.02 }; hands[q] = { pose: a.pose, at: a.at, ang: a.ang ?? 0, tipsAt: a.tipsAt, holds: a.holds }; }
  POSES.smArms = { neck: OFF, under: OFF, rows: [], arms: P }; const B = sandBody("smArms", { x: 0, y: 0, k, t, light, rim, hands, handK: 1.12, sack: false, head: { sand: 0 } });
  return { svg: B.front, at: B.at };
}

// ---------- a child: head + body as layers
const HKEYS = ["yaw", "pitch", "roll", "expr", "look", "talk", "lids", "flat", "iris", "tremble", "sand", "sandAt", "blink", "light", "rim", "past", "plaits"];
function person(who, s, t, view) {
  const [vx, vy, vk] = view ?? [540, 1000, 400], B = kidBody(who, s.pose ?? "tucked", { x: vx, y: vy, k: vk, t, seed: 1, breath: 1, ...s, ...s.kid }), ho = { ...B.at.headAt, t, seed: who === "mina" ? 2 : 5, rim: "right" };
  for (const q of HKEYS) if (s[q] !== undefined) ho[q] = s[q]; if (s.dyaw) ho.yaw += s.dyaw; if (s.droll) ho.roll = (ho.roll ?? 0) + s.droll; if (s.dpitch) ho.pitch = (ho.pitch ?? 0) + s.dpitch;
  const H = (who === "mina" ? minaHead : emilHead)(ho); return { svg: H.back + B.back + B.front + H.front, hands: B.handsUnder + B.hands, at: { ...H.at, body: B.at } };
}
const midEyes = (at) => [(at.eyeL[0] + at.eyeR[0]) / 2, (at.eyeL[1] + at.eyeR[1]) / 2];

// ---------- SIDE: the whole bed from its long front
POSES.smSit = { ...POSES.sit, legs: [] };
export function sideFrame(s) {
  const { t = 0, him = {} } = s, R = SR.room("SIDE", { ...lampOf(s), quilt: { breath: breath(t), ...s.quilt } }), kl = s.kidLight ?? s.light;
  const E0 = person("emil", { light: kl, ...s.emil }, t, [500, 1206, 222]), M0 = person("mina", { light: kl, ...s.mina }, t, V.SIDE.mina), h = typeof him === "function" ? him({ emil: E0.at, mina: M0.at, room: R.at }) : him;
  const { pose = "ceiling", ...hs } = h, B = sandBody(pose, { k: V.SIDE.him[2], t, light: s.light, rim: "right", ...hs });
  return shell(s, R.back + (s.himBehind ? B.back + B.mid : "") + R.mid + (s.himBehind ? "" : B.back) + E0.svg + M0.svg + (s.himBehind ? "" : B.mid) + R.front + E0.hands + M0.hands + B.front + R.light + slot(s.over, { him: B.at, emil: E0.at, mina: M0.at }));
}

// ---------- EAR: Mina very close, his jaw at her ear
export function earFrame(s) {
  const { t = 0, him = {} } = s, R = SR.room("EAR", { ...lampOf(s), quilt: { breath: breath(t), ...s.quilt } }), M0 = person("mina", { light: s.light, ...s.mina }, t, V.EAR.mina);
  const [x, y, k] = V.EAR.him, H = sandHead({ x, y, k, yaw: 38, t, light: s.light, rim: "right", neck: "up", ...him });
  const A = s.arms ? s.arms({ mina: M0.at, him: H.at }) : null;
  return shell(s, R.back + R.mid + slot(s.under, M0.at) + M0.svg + R.front + M0.hands + H.back + H.front + (A ? hisArms(A, { k: s.armK ?? 470, t, light: s.light }).svg : "") + slot(s.over, { mina: M0.at, him: H.at }) + R.light);
}

// ---------- TWO: both faces. hand = { u, off, slack, press } Mina's hand on Emil's eyes
export function twoFrame(s) {
  const { t = 0, view = "TWO", hand } = s, R = SR.room(view, { ...lampOf(s), quilt: { breath: breath(t), ...s.quilt } }), E0 = person("emil", { light: s.light, ...s.emil }, t, V[view].emil), c = midEyes(E0.at), pr = hand?.press ?? 0;
  const M0 = person("mina", { light: s.light, ...(hand ? { pose: "armOver", target: [c[0] + (hand.dx ?? 0), c[1] + (hand.dy ?? 4) + 7 * pr], u: hand.u ?? 1, off: hand.off ?? 0, slack: hand.slack ?? 0, sideRest: hand.sideRest } : {}), ...s.mina }, t, V[view].mina), at = { emil: E0.at, mina: M0.at };
  return shell(s, R.back + R.mid + slot(s.under, at) + E0.svg + M0.svg + E0.hands + M0.hands + slot(s.mid, at) + R.front + slot(s.over, at) + R.light + slot(s.top, at));
}

// his open hand from behind, all fingers + thumb apart, turning about the WRIST: { pose, ang, at, tipsAt } for sandBody's hands. open 0..1 how far they spread
const OPENHAND = (W, ang, k, open = 1) => { const a = ang * D2R, c = Math.cos(a), s = Math.sin(a), T = (x, y) => [W[0] + (x * c - y * s) * k, W[1] + (x * s + y * c) * k], q = lerp(0.45, 1, open); return { pose: "spread", ang, at: W, tipsAt: [T(-0.27 * q, 0.7), T(-0.09 * q, 0.84), T(0.12 * q, 0.82), T(0.33 * q, 0.64)] }; };
POSES.smConduct = { ...POSES.atWindow, legs: [], arms: { ...POSES.atWindow.arms, R: { ...POSES.atWindow.arms.R, J: [POSES.atWindow.arms.R.J[0], [0.62, -0.2], [1.5, 0.42], [1.22, -0.5]] } } };   // legs: below the sill, out of the picture

// ---------- WINDOW: the nest right outside
export function windowFrame(s) {
  const { t = 0 } = s, R = SR.room("WINDOW", lampOf(s)), N = NS.nestOnMoon({ t, ...s.nest }), id = SM.uid("wh");
  return shell(s, R.back + `<clipPath id="${id}"><path d="${R.at.holePath}"/></clipPath><g clip-path="url(#${id})"><g transform="${SP.push(s.nz ?? 1, [540, 900], s.nx ?? 0, s.ny ?? 0)}">${N.svg}</g></g>` + R.mid + R.front + slot(s.over, R.at) + R.light);
}

// ---------- CLOCK
POSES.smClock = { ...POSES.reachClock, arms: { ...POSES.reachClock.arms, L: { ...POSES.reachClock.arms.L, J: [[-1.2, 1.5], [-1.15, 0.75], [-0.42, -0.2]] }, R: { ...POSES.reachClock.arms.R, J: [[0.2, 2.0], [1.72, -0.42], [1.0, -0.3]] } } };   // his other arm comes up from below the picture's left edge
export function clockFrame(s) {
  const { t = 0 } = s, R = SR.room("CLOCK", { ...lampOf(s), clockTime: s.clockTime, clockShiver: s.clockShiver, hammer: s.hammer, pend: s.pend });
  return shell(s, R.back + R.mid + slot(s.him, R.at) + R.front + R.light + slot(s.over, R.at));
}

// ---------- TOP: seen from high above the bed's foot
export function topFrame(s) {
  const { t = 0, hand } = s, R0 = V.TOP, E0 = person("emil", { light: s.light, ...s.emil }, t, R0.emil), c = midEyes(E0.at), M0 = person("mina", { light: s.light, ...(hand ? { pose: "armOver", target: [c[0] + (hand.dx ?? 0), c[1] + (hand.dy ?? 0)], u: 1, slack: hand.slack ?? 0, off: 0 } : {}), ...s.mina }, t, R0.mina);
  const hs = { k: R0.him[2], t, light: s.light, rim: "left", ...s.him }, B = sandBody("tiptoe", hs), R = SR.room("TOP", { ...lampOf(s), lamp: { at: B.at.lanternAt.flame, a: 1, r: 520, ...s.lamp }, quilt: { breath: breath(t), ...s.quilt }, spider: s.spider ?? 0, spiderAt: s.spiderAt });
  return shell(s, R.back + R.mid + E0.svg + M0.svg + M0.hands + R.front + B.back + B.mid + B.front + R.light);
}

// ===================================================================
// THE SHOTS. x.s = seconds in the shot; w(id, n) = a word's second in the shot.
// ===================================================================
const NIGHT = { from: [320, 930], a: 0.35 };
const jawOf = (talk, rest) => (talk > 0.02 ? 0.35 + 0.65 * talk : rest);
const SHOTS = {
  // 1A he is there at frame 0; the finger comes down and rests on her lashes; the head sinks. 1B the voice comes out of that mouth
  1(t, x, s, w) {
    if (x.framing === "A") {
      const tip = seg(s, 0.3, 0.5), sink = go(s, w("L01", "takes"), w("L01", "takes") + 0.27, 0.05), look = seg(s, 0.85, 1.05);
      return sideFrame({ t, z: lerp(1.0, 1.05, ease(s / 2.27)), pz: [640, 1050], light: NIGHT, kidLight: { from: [320, 930], a: 0.3 }, lamp: { at: [330, 930], a: 0.75, r: 470 }, emil: { expr: "asleep", sand: 1, yaw: 20, roll: 6 }, mina: { expr: "asleep", sand: 1 },
        him: (at) => ({ x: 596 - 4 * sink, y: 900 + 40 * sink, base: [575, 855], hands: { L: { pose: "brace", at: at.room.postTop }, R: { pose: "tip", at: [at.mina.lashR[0], at.mina.lashR[1] + 3 - 62 * (1 - tip)] } }, head: { sandTo: 1322, jaw: 0.28 + 0.03 * Math.sin(t * 1.9), roll: -4 * sink },
          sack: (a) => SK.sack({ x: 58, y: 146, k: 380, ang: -65, glows: 2, look: [lerp(a.x - 400, 700, look), lerp(a.y - 100, 1250, look)], t, rim: "left", swing: 1.5 * Math.sin(t * 0.8) }) }) });
    }
    const f = t - x.f0, tl = x.talk("L02", t), a = w("L02", 0), p0 = w("L02", 1) + 0.42, p1 = w("L02", 2), now = w("L02", "now."), drop = tk(s, [[a - 0.2, 0.28], [a - 0.06, 0.62], [p0 - 0.1, 0.62], [p0 + 0.1, 0.16], [p1 - 0.2, 0.16], [p1 - 0.06, 0.6], [now + 0.2, 0.6], [now + 0.42, 0.24]]), hear = go(s, p0 + 0.12, p0 + 0.34) - seg(s, p1 - 0.24, p1 - 0.06);
    return earFrame({ t, z: lerp(1, 1.05, ease(f / 3.1)), pz: [560, 1150], light: { from: [300, 1750], a: 0.6 }, lamp: { at: [200, 1720], a: 0.8, r: 680 }, him: { jaw: Math.max(drop, jawOf(tl, 0)), yaw: 38 + 9 * hear, roll: 5 * hear + 2 * pulse(s, a - 0.1, 0.5), y: V.EAR.him[1] + 4 * hear, sand: 1, sandTo: 1700 },
      mina: { expr: ex(s, [[0, "asleep"], [now - 0.02, { name: "calm", bi: -0.03, bo: -0.004, kn: 0.03, ms: -0.3, squ: 0.3 }, 0.24]]), sand: 1, look: tk(s, [[a, [0, 0.1]], [a + 0.12, [-0.35, 0.05]]]), tremble: 0.35 * seg(s, now, now + 0.15), yaw: 0 } });
  },
  // 2A his face; then the owl's tilt. 2B she knows: the eyes behind her lids go to his side
  2(t, x, s, w) {
    if (x.framing === "A") return himFrame({ t, z: lerp(1, 1.05, ease(s / 1.37)), pz: [540, 960], roll: 25 * go(s, 0.7, 0.93, 0.05), x: 540 - 16 * seg(s, 0.7, 0.93), jaw: 0.1, light: { from: [120, 1700], a: 0.4 }, lamp: { at: [120, 1720], a: 0.85, r: 640 }, lantern: { strap: "110 900", x: 170, y: 1480, k: 300, swing: 2 * Math.sin(t * 1.4) } });
    const a = w("L03", "And"), k = w("L03", "knows");
    return minaFrame({ t, z: lerp(1, 1.06, ease((t - x.f0) / 1.53)), pz: [540, 1050], light: { from: [60, 1500], a: 0.4 }, lamp: { at: [-40, 1500], a: 0.7, r: 700 }, expr: ex(s, [[0, "asleep"], [a + 0.06, "listen", 0.2], [k, "afraid", 0.3]]), sand: 1, look: tk(s, [[a + 0.1, [0, 0.1]], [a + 0.2, [-1, -0.1]], [k, [-1, -0.1]], [k + 0.1, [-1.15, -0.45]]]), tremble: tk(s, [[a, 0.25], [a + 0.2, 0.75], [k, 0.75], [k + 0.15, 1]]), yaw: 5 * seg(s, a + 0.2, a + 0.5), roll: 2 * seg(s, a + 0.2, a + 0.5), kid: { breath: 1 - seg(s, k, k + 0.2) },
      top: () => sandStream({ from: [150, -130], to: 1300, t, seed: 3, w: 17, spread: 46 }) + sandStream({ from: [262, -130], to: 1330, t: t + 0.4, seed: 9, w: 14, spread: 40 }) });
  },
  // 3A the nest outside the window, three beaks. 3B he has none himself
  3(t, x, s, w) {
    if (x.framing === "A") { const e = w("L04", "feeds"), c = w("L04", "children."), gape = (a, b, ph) => 0.62 + 0.3 * Math.sin(s * 5.2 + ph) * a + b;
      return windowFrame({ t, z: lerp(1.02, 1.1, ease(s / 2.87)), pz: [540, 820], moon: 1, nest: { beaks: [tk(s, [[0, 0.75], [0.3, 1], [0.62, 0.3], [0.86, 0.95], [1.5, 0.9], [1.7, 0.15], [1.9, 1], [2.5, 0.8]]), tk(s, [[0, 0.95], [0.5, 0.55], [e - 0.12, 1], [e, 1], [e + 0.07, 0.04], [e + 0.16, 0.04], [e + 0.26, 1], [c, 0.8], [c + 0.2, 1]]), tk(s, [[0, 0.3], [0.35, 0.85], [1.0, 1], [1.4, 0.4], [1.62, 1], [2.1, 0.55], [2.4, 1]])].map((v) => v * (0.97 + 0.03 * Math.sin(t * 17))), kids: [{}, { pitch: 4 + 7 * pulse(s, e - 0.02, 0.22) }, {}] } }); }
    const f = t - x.f0, sw = seg(s, w("L04", "first."), w("L04", "first.") + 0.25);
    return himFrame({ t, z: lerp(1, 1.07, ease(f / 1.7)), pz: [540, 1060], x: 540, y: 1100, k: 1450, coat: false, jaw: 0.06, light: { from: [60, 1900], a: 0.4 }, sandTo: 2200, over: (at) => (sw > 0.01 ? [at.holeL, at.holeR].map((h, i) => sandStream({ from: [h[0], h[1] + 90], to: 2150, t: t + i * 0.3, grow: sw, seed: 20 + i * 7, w: 40 + 34 * sw, spread: 60, land: false })).join("") : "") });
  },
  // 4 he is much too loud, his lids give: her hand comes at once
  4(t, x, s, w) {
    const up = w("L05", "morning?"), hu = go(s, 1.14, 1.42, 0.05), press = seg(s, w("L06", "shut!"), w("L06", "shut!") + 0.12) - 0.4 * seg(s, 4.95, 5.2), e5 = x.talk("L05", t), m6 = x.talk("L06", t), out = seg(s, 1.35, 2.35), inn = seg(s, 2.3, 5.9), eyes = w("L06", "Eyes"), wr = Math.sin((s - 2.35) * Math.PI * 4.2) * seg(s, 2.35, 2.45) * (1 - seg(s, 2.85, 3.05)), tw = pulse(s, 3.12, 0.34) + 0.8 * pulse(s, 4.15, 0.26);
    return twoFrame({ t, z: lerp(1.36, 1.1, out) + 0.2 * inn, pz: [lerp(250, 470, out), 1060], dx: lerp(60, 0, out) + 34 * inn, dy: 40 * out + 26 * inn, lamp: { at: [80, 480], a: 0.5, r: 620 }, light: { from: [60, 500], a: 0.25 },
      emil: { expr: tw > 0.02 ? { name: "quiet", ms: -0.05 + 1.5 * tw, mx: 1, mw: 0.6 + 0.25 * tw } : ex(s, [[0, "sleepy"], [0.28, "loud", 0.16], [1.45, "quiet", 0.2]]), talk: e5, yaw: lerp(8, 30, go(s, 0.02, 0.34)) - 13 * wr, pitch: 5 * press, x: 325 - 9 * wr, roll: tk(s, [[0, -4], [0.34, 3]]) + 7 * wr, lids: tk(s, [[up - 0.1, 1], [up + 0.1, 0.84], [up + 0.36, 0.74], [1.5, 0.74], [1.52, 1]]), look: [0.4, 0], sand: 1, tremble: 0.5 * seg(s, up - 0.35, up - 0.1) },
      mina: { expr: ex(s, [[0, "listen"], [1.02, "firm", 0.16], [eyes, { name: "firm", squ: 0.7, kn: 0.035, bi: -0.045 }, 0.18]]), talk: m6, sand: 1, yaw: lerp(-20, -30, go(s, 1.0, 1.25)), roll: -3 * seg(s, 1.0, 1.25) - 2 * press, dpitch: 0, look: [-0.7, 0.2] }, hand: { u: hu, press, sideRest: { w: [-0.31, 0.37], ang: 262 } },
      under: () => CRAWL(s) });
  },
  // 5A a tip on every lid, waiting; his head hears the clock. 5B the clock, he comes to it
  5(t, x, s, w) {
    if (x.framing === "A") { const turn = seg(s, 1.68, 2.02);
      return twoFrame({ t, view: "LASHES", z: 1.0, lamp: { at: [120, 760], a: 0.5, r: 560 }, light: { from: [100, 800], a: 0.3 }, emil: { expr: "asleep", sand: 1, yaw: 6, roll: -2 }, mina: { expr: "listen", sand: 1, yaw: -8, roll: 2, tremble: 0.25 + 0.35 * pulse(s, 0.7, 0.5), look: [0, -0.4] }, hand: { u: 1 },
        under: (at) => { const B = LASHHIM(t, at, turn, s); return B.back + B.mid; }, top: (at) => LASHHIM(t, at, turn, s).front }); }
    const f = t - x.f0, come = go(f, 0.0, 0.34, 0.04);
    return clockFrame({ t, z: lerp(1, 1.03, f / 0.96), pz: [430, 900], clockTime: 9.1667, lamp: { at: [-40, 1700], a: 0.8, r: 620 }, him: () => { const H = sandHead({ x: lerp(-190, 175, come), y: lerp(1300, 1200, come), k: 440, yaw: 128, roll: 8 + 7 * seg(f, 0.5, 0.68), t, sand: 1, sandTo: 2000, light: { from: [-40, 1700], a: 0.5 }, rim: "right", neck: "down" }); return H.back + H.front; } });
  },
  // 6 on tiptoe round the bed: a father who does not want to wake anyone
  6(t, x, s) {
    const a = seg(s, 0.3, 0.85), b = seg(s, 1.2, 1.78), step = clamp((s - 0.35) / 0.5) * 0.5 + clamp((s - 1.25) / 0.5) * 0.5, X = 446 + 42 * a + 46 * b, Y = 566 + 14 * a + 16 * b - 10 * (pulse(s, 0.3, 0.55) + pulse(s, 1.2, 0.58));
    return topFrame({ t, z: lerp(1.07, 1.14, ease(s / 2.3)), pz: [560, 860], light: { from: [850, 820], a: 0.55 }, spider: 1, spiderAt: [lerp(-46, 30, (a + b) / 2), lerp(-30, 26, (a + b) / 2)], him: { x: X, y: Y, step, swing: 7 * Math.sin(s * 5.2) * (1 - 0.4 * s / 2.3), sway: 0.5 * (pulse(s, 0.35, 0.6) + pulse(s, 1.25, 0.6)), hemSand: 1, head: { jaw: 0.08, sandTo: 1240, roll: 6 * b } },
      emil: { expr: "asleep", sand: 1 }, mina: { expr: "asleep", sand: 1 }, hand: { slack: 1, dx: 34, dy: 46 } });
  },
  // 7A light on her lids: the eye behind them goes to it, she smiles. 7B he conducts the morning birds
  7(t, x, s, w) {
    if (x.framing === "A") { const c = go(s, 0.08, 0.9, 0.03), p = [lerp(-190, 158, c), lerp(640, 742, c) + 5 * Math.sin(t * 2.6)], L = PR.lantern({ x: p[0], y: p[1], k: 320, swing: 9 * Math.exp(-2.2 * s) * Math.cos(s * 6) + 1.5 * Math.sin(t * 1.5), lit: 1, t }), at = L.at.flame, a = 0.15 + 0.85 * c;
      return minaFrame({ t, z: lerp(1, 1.04, ease(s / 1.37)), pz: [540, 1000], lamp: { at, a, r: 900 }, light: { from: at, a: 0.8 * a }, expr: ex(s, [[0, "listen"], [0.75, { name: "calm", ms: 0.75, mw: 0.95, bi: 0.03 }, 0.4]]), sand: 1, look: tk(s, [[0.34, [0, 0.1]], [0.46, [-1.1, 0]]]), tremble: 0.35, yaw: -9 * go(s, 0.44, 0.75), roll: -3 * go(s, 0.44, 0.75),
        top: () => L.svg + hisArms({ L: { J: [[p[0] - 420, p[1] - 620], [p[0] - 250, p[1] - 250], [p[0] - 30, p[1] - 130]], pose: "grip", at: [p[0], p[1] + 10], ang: -6, holds: "lantern" } }, { k: 470, t, light: { from: at, a: 0.6 } }).svg }); }
    const f = t - x.f0, up = go(f, 0.16, 0.4, 0.08), sg = seg(f, 0.34, 0.6), lp = [905, 1430];
    return windowFrame({ t, z: lerp(1, 1.05, ease(f / 2.13)), pz: [540, 900], nz: 0.92, ny: -165, lamp: { at: lp, a: 1, r: 1000 }, nest: { ...(sg > 0.02 ? { song: sg } : { beaks: [0.02, 0.02, 0.02] }), light: { from: [560, 1500], a: 0.75 } },
      over: () => { const beat = Math.sin(f * 7.6) * sg, W = [lerp(600, 604, up), lerp(1410, 1270, up) + 10 * beat], B = sandBody("smConduct", { x: 178, y: 1450, k: 350, t, light: { from: [905, 1400], a: 0.75 }, rim: "right", sway: 0.3 * pulse(f, 0.18, 0.5), hands: { R: OPENHAND(W, lerp(146, 176, up) + 11 * beat, 392, lerp(0.35, 1, up)) }, head: { roll: 6 * Math.sin(f * 3.8) * sg, sand: 1, sandTo: 1980 }, sack: false }); return PR.lantern({ x: 905, y: 1330, k: 250, t }).svg + B.back + B.mid + B.front; } });
  },
  // 8 his patchwork sleeve wipes the sand off her lids; the other hand catches what falls from him
  8(t, x, s) {
    const u = tk(s, [[0.28, -0.35], [0.5, 0], [1.3, 1], [1.62, 1.55]]), lx = 408, rx = 672, cx = lerp(lx, rx, u), arc = 26 * Math.sin(Math.PI * clamp(u)), gone = (e) => 1 - seg(cx, e - 60, e + 70), LT = { from: [-60, 1040], a: 0.8 }, wipe = s > 0.12 && s < 2.15 ? { J: [[-420, 300], [-120, 560], [cx - 260, 700]], pose: "stroke", at: [cx - lerp(700, 0, seg(s, 0.12, 0.5)) - lerp(0, 760, seg(s, 1.42, 2.1)), 1010 + arc - lerp(0, 900, seg(s, 1.36, 2.1))], ang: -38 } : null;
    const hx = 600, H = sandHead({ x: hx, y: 90, k: 500, t, jaw: 0.14, sand: 1, sandTo: 560, roll: -5, pitch: 14, light: { from: [-60, 1040], a: 0.5 }, rim: "right" });
    return minaFrame({ t, z: lerp(1, 1.05, ease(s / 3.2)), pz: [540, 960], lamp: { at: [-60, 1040], a: 1, r: 980 }, light: LT, sand: { L: gone(lx), R: gone(rx) }, tremble: 0.5 * (1 - seg(s, 1.2, 1.6)), look: [-0.4, 0.1], expr: ex(s, [[0, { name: "calm", bi: 0.045, ms: 0.1 }], [1.35, { name: "calm", ms: 0.95, mw: 1, bi: 0.02, sm: 0.25, bl: 1.4 }, 0.5]]), dyaw: 0, roll: tk(s, [[0.35, 0], [0.8, -2.5], [1.4, 2.5], [1.9, 0]]),
      top: () => (wipe ? hisArms({ L: wipe }, { k: 560, t, light: LT }).svg : "") + H.back + H.front + hisArms({ R: { J: [[1420, 60], [1250, 640], [860, 600]], pose: "brace", at: [hx + 6, 568], ang: 97 } }, { k: 620, t, light: LT }).svg });
  },
  // 9 he turns the clock: one finger drags the hour hand from nine to seven, one holds the hammer; he lets go: it strikes
  9(t, x, s) {
    const go1 = x.strokes[0] - x.t0, h = lerp(9.1667, 7, ease(clamp((s - 0.16) / 0.9))), let1 = seg(s, go1 - 0.12, go1), off = go(s, go1 - 0.02, go1 + 0.3, 0.05), moon = seg(s, x.d - 0.75, x.d - 0.25), LT = { from: [130, 1620], a: 0.75 }, hold = 1 - let1;
    return clockFrame({ t, z: lerp(1, 1.05, ease(s / x.d)), pz: [430, 900], dx: 72, clockTime: h, clockShiver: Math.max(x.ring, 0.35 * pulse(s, 0.1, 1.0)), hammer: hold, shake: 5 * x.ring, moon, lamp: { at: [130, 1600], a: 1, r: 880 },
      him: (at) => { const B = sandBody("smClock", { x: 185, y: 1290, k: 400, t, light: LT, rim: "right", sack: false, head: { yaw: 24, jaw: 0.14 + 0.1 * off, sand: 0, roll: lerp(6, 14, off) }, hands: { R: { pose: s < go1 ? "push" : "spread", at: [at.hourTip[0] + 90 * off, at.hourTip[1] + 96 * off], ang: 148 - 26 * off }, L: { pose: s < go1 ? "push" : "spread", at: [at.hammer[0] - 104 * off, at.hammer[1] + 16 * off], ang: 170 - 6 * off } } }); return B.back + B.mid + B.front; } });
  },
  // 10 she counts, happy; one grain falls: she felt it
  10(t, x, s, w) {
    const g0 = 2.32, hit = 2.5, th = seg(s, 3.18, 3.42), aw = seg(s, 3.72, 4.05), n = x.strokes.filter((q) => q < x.t1).map((q) => q - x.t0), mouth = Math.max(x.talk("L10", t), ...n.filter((q) => q > 0 && q < 1.4).map((q) => 0.55 * pulse(s, q + 0.02, 0.3))), still = s > hit + 0.1 && s < 3.15 ? 0 : 1, LT = { from: [-60, 1040], a: 0.8 }, nod = n.reduce((a, q) => a + (q < 2.3 ? pulse(s, q + 0.02, 0.3) : 0), 0);
    return minaFrame({ t, z: lerp(1, 1.2, clamp(s / 4.4) ** 1.25), pz: [600, 1100], shake: 2.5 * x.ring, lamp: { at: [-60, 1040], a: 1, r: 980 }, light: LT, sand: 0, dpitch: 0, roll: 3 * Math.sin(s * 2.2) * (s < hit ? 1 : 1 - seg(s, hit, hit + 0.12)), pitch: 3 * nod, talk: mouth, kid: { breath: still },
      expr: ex(s, [[0, "count"], [hit + 0.03, { name: "count", bi: 0.055, bo: 0.03, ba: 0.02, sm: 0.3 }, 0.1], [hit + 0.13, { name: "felt", ms: -0.45, bi: 0.075, kn: 0.02, bl: 0.4, mo: 0 }, 0.6], [3.85, { name: "calm", ms: 0.5, bi: 0.02 }, 0.3]]), look: tk(s, [[hit + 0.12, [0, 0]], [hit + 0.22, [0.9, 0.35]], [2.95, [0.9, 0.35]], [3.05, [0.2, -0.7]], [3.7, [0.2, -0.7]], [3.8, [0, 0]]]), tremble: 0.15 * seg(s, hit, hit + 0.1),
      top: (at) => { const c = [at.eyeR[0] + 34, at.eyeR[1] + 92], q = s < hit ? [c[0] - 6, lerp(-40, c[1], ((s - g0) / (hit - g0)) ** 1.5)] : [c[0] - 6 * (1 - seg(s, hit, hit + 0.2)), c[1] - 46 * pulse(s, hit, 0.17) - 14 * pulse(s, hit + 0.17, 0.1)], gr = s > g0 && s < 3.62 ? `<circle cx="${SM.n(q[0])}" cy="${SM.n(q[1])}" r="${SM.n(40 + 34 * pulse(s, hit - 0.02, 0.3))}" fill="${E.sandL}" opacity=".45"/>` + GRAIN(q[0], q[1], s < hit ? 46 : 0, 2.7, mix(E.sand, E.sandL, 0.4)) : "";
        return gr + (th > 0 ? hisArms({ R: { J: [[1420, -420], [1150, 190], [920, 700]], pose: "tip", at: [c[0] + 420 * (1 - th) + 460 * aw + 2, c[1] - 620 * (1 - th) - 640 * aw + 6 - 5 * pulse(s, 3.44, 0.2)], ang: 30 } }, { k: 690, t, light: LT }).svg : ""); } });
  },
  // 11 "Seven!": the hand goes away from his eyes
  11(t, x, s, w) {
    const a = w("L11", 0), up = go(s, a + 0.02, a + 0.3, 0.09), sh = seg(s, 0.85, 1.35), LT = { from: [-40, 760], a: 0.75 };
    return twoFrame({ t, z: lerp(1.0, 1.06, ease(s / 1.9)), pz: [420, 1020], shake: 2.5 * x.ring, lamp: { at: [-40, 760], a: 1, r: 1000 }, light: LT, hand: null, mina: { expr: ex(s, [[0, "count"], [a - 0.02, "glad", 0.16]]), talk: x.talk("L11", t), yaw: lerp(-22, -12, go(s, a, a + 0.3)), dpitch: -5 * go(s, a, a + 0.3), droll: 4 * go(s, a, a + 0.3), sand: 0 },
      emil: { expr: ex(s, [[0, "asleep"], [0.8, { name: "sleepy", ms: 0.5, bi: 0.04 }, 0.4]]), yaw: 10, roll: 2, lids: tk(s, [[1.4, 1], [1.5, 0.88], [1.58, 0.97], [1.7, 0.84], [1.78, 0.93], [1.9, 0.78]]), tremble: seg(s, 1.0, 1.3), sand: 0 },
      mid: (at) => { const c = midEyes(at.emil), S = 0.56 * 430 * 1.12, on = [c[0] + 0.5 * S, c[1] + 4 + 0.1 * S], q = clamp(up, 0, 1.2), wr = [lerp(on[0], 556, q) - 34 * Math.sin(Math.PI * clamp(q)), lerp(on[1], 838, q) + 4 * Math.sin(t * 2.6) * q], A = kidArm({ who: "mina", k: 430, from: [719, 1571], elbow: [lerp(668, 596, q), lerp(1442, 1240, q)], to: wr, pose: "cover", blend: ["feel", clamp(q * 1.4)], ang: lerp(186, 262, q), side: -1, size: 1.12, wiggle: 0.25 * q, t, owner: "mina.L", fore: 0.7 }); return A.under + A.over; },
      under: () => (sh > 0.01 ? HEADSHADOW(lerp(200, 330, sh), lerp(-200, 470, sh), 620, 0.74) : "") });
  },
  // 12A his eyes open, happy: he looks right into him. 12B him
  12(t, x, s, w) {
    if (x.framing === "A") { const op = tk(s, [[0.06, 0.8], [0.14, 0.9], [0.18, 0.86], [0.38, 0]]), up = w("L12", 0) + 0.42, LT = { from: [-60, 1300], a: 0.75 };
      return emilFrame({ t, z: lerp(1, 1.09, ease(s / 1.4)), pz: [540, 1000], shake: 2.5 * x.ring, lamp: { at: [-60, 1300], a: 1, r: 1050 }, light: LT, lids: op, expr: ex(s, [[0, "sleepy"], [0.2, "joy", 0.22]]), talk: x.talk("L12", t), sand: 0, yaw: tk(s, [[0.2, 8], [0.5, 0]]), pitch: tk(s, [[up, 0], [up + 0.3, -13]]), look: tk(s, [[0.3, [0.1, 0.35]], [0.42, [-0.5, 0]], [0.62, [-0.5, 0]], [0.7, [0, -0.1]], [up - 0.08, [0, -0.1]], [up + 0.24, [0, -0.95]]]) }); }
    const f = t - x.f0, g = seg(f, 1.0, 1.3);
    return himFrame({ t, z: lerp(1.06, 1.14, ease(f / 1.3)), pz: [540, 960], y: 960, k: 840, roll: 14, jaw: 0.2, sand: 0, light: { from: [80, 1700], a: 0.72 }, lamp: { at: [60, 1720], a: 1, r: 980 }, shake: 2.5 * x.ring, over: (at) => (g > 0 ? GRAIN(at.holeL[0] + 14, at.holeL[1] + 70 + 640 * g * g, 46) : "") });
  },
  // 13A the lantern goes out, two brown lights fly into his fist. 13B into the sack, string tight
  13(t, x, s) {
    const lit = s < 0.1 ? 1 : 0, out = clamp((s - 0.1) / 1.1), base = { t, shake: 3 * x.ring, lantern: { x: 170, y: 1290, k: 250, floor: true, lit, out: lit ? 0 : out }, lamp: { at: [170, 1440], a: lit, r: 950 }, light: lit ? { from: [170, 1440], a: 0.8 } : undefined, rim: "right" };
    if (x.framing === "A") { const u = clamp((s - 0.12) / 0.5), hp = [392, 742], fl = (i) => { const q = clamp(u * 1.12 - i * 0.12); return q > 0 && q < 1 ? SK.flyLight({ from: [-60, 1000 + 70 * i], to: [hp[0] - 6, hp[1] + 34], u: q, bow: -230 + 90 * i, r: 34, col: "brown", t, seed: 1 + i }).svg : ""; }, shut = s > 0.6;
      return edgeFrame({ ...base, z: lerp(1.12, 1.18, ease(s)), pz: [420, 800], fist: { at: [hp[0] + (shut ? 0 : -16) + 6 * pulse(s, 0.6, 0.2), hp[1] + 14 * pulse(s, 0.6, 0.22)], pose: shut ? "fist" : "brace", ang: shut ? 12 : 30 }, sack: { glows: 2, look: [380, 780] }, him: { roll: -6 },
        over: () => fl(0) + fl(1) + (s < 0.45 ? sandStream({ from: [840, 420], to: 760, t, amt: 1 - seg(s, 0.05, 0.4), w: 9, seed: 4 }) : "") }); }
    const f = s - (x.f0 - x.t0), tie = seg(f, 0.86, 1.1), open = seg(f, 0.05, 0.22) * (1 - seg(f, 0.78, 0.98)), drop = clamp((f - 0.36) / 0.24), rest = seg(f, 1.15, 1.5), arr = seg(f, 0, 0.24), roll = clamp((f - 1.28) / 0.34), S = [640, 1080, 540];
    const hx = tk(f, [[0, [392, 742]], [0.26, [600, 640]], [0.62, [600, 640]], [0.82, [560, 790]], [0.9, [560, 790]], [1.06, [430, 860]], [1.5, [430, 860]]]);
    return edgeFrame({ ...base, z: lerp(1.18, 1.4, seg(f, 0.1, 1.6)), pz: [lerp(420, 640, seg(f, 0, 0.5)), lerp(800, 1130, seg(f, 0, 0.5))], him: { roll: lerp(-6, -10, arr) }, sack: { open, string: 0.75 * (1 - tie) * seg(f, 0.05, 0.2), stringTo: f > 0.84 ? [hx[0] + 12, hx[1] + 26] : undefined, glows: 2, look: tk(f, [[1.3, [700, 700]], [1.5, [560, 1700]]]), swing: 3 * pulse(f, 0.36, 0.5) + 2 * pulse(f, 0.95, 0.5), bulge: 0.3 + 0.25 * roll }, fist: { at: hx, pose: f > 0.33 && f < 0.7 ? "brace" : "fist", ang: f > 0.33 && f < 0.7 ? -10 : -6 },
      inSack: () => (drop > 0 && drop < 1 ? [0, 1].map((i) => SK.marble({ x: 585 + 60 * i, y: lerp(690, 830, clamp(drop * 1.2 - 0.2 * i) ** 1.6), r: 34, col: "brown", fleck: true, look: [0.3 - i * 0.5, 0.6], glow: 1, t, seed: 3 + i }) ).join("") : ""),
      over: (at) => (roll > 0 ? NEWGLOWS(S, roll, t, f) : "") });
  },
  // 14 "Why is it still dark?" She nearly looks. He spins
  14(t, x, s, w) {
    const c0 = w("L13", "still") - 0.02, c1 = c0 + 0.62;
    if (s >= c0 && s < c1) { const f = s - c0, open = tk(f, [[0.02, 1], [0.1, 0.8], [0.13, 0.86], [0.22, 0.56], [0.46, 0.56], [0.55, 1]]), turn = seg(f, 0.46, 0.62), H = sandHead({ x: 118, y: 470, k: 520, yaw: 168 - 70 * turn, roll: -6, t, sand: 1, sandTo: 1500, rim: "right", neck: "up" });
      return minaFrame({ t, z: lerp(1.05, 1.1, f / 0.62), pz: [540, 1000], shake: 2.5 * x.ring, moon: 1, x: 600, y: 1090, expr: { name: "afraid", open: 0.4, mo: 0 }, lids: open, look: tk(f, [[0.16, [0.1, 0.2]], [0.27, [-1, -0.75]]]), tremble: 0.5, sand: 0, yaw: -10, roll: -3, kid: { breath: 0 }, top: () => H.back + H.front }); }
    const a = w("L13", 0), spin = clamp((s - c1 - 0.02) / 0.2), e13 = x.talk("L13", t), dead = seg(s, c1 + 0.1, c1 + 0.3), late = s >= c1, feel = 1 - 0.75 * dead;
    return sideFrame({ t, z: late ? lerp(1.12, 1.2, ease((s - c1) / (3.8 - c1))) : lerp(1, 1.05, ease(s / 1.6)), pz: late ? [440, 800] : [560, 1000], shake: 2.5 * x.ring, himBehind: true, clockTime: 7, clockShiver: x.ring, moon: 1, quilt: { lumpE: 0.7 },
      him: (at) => ({ pose: "smSit", light: { from: [60, 700], a: 0.14 }, x: 404 + 8 * ease(spin), y: 596 + 14 * ease(spin), base: [404, 596], sway: 0.7 * pulse(s, c1 + 0.04, 0.5), rim: "right", sack: (q) => SK.sack({ x: q.x, y: q.y - 20, k: q.r * 2.2, ang: q.rot, glows: 3, t, rim: "left", look: [600, 1200] }), hands: { L: { pose: "brace", at: at.room.postTop }, R: { pose: "brace", at: [896, 1092], ang: -4 } }, head: { yaw: 164 - 172 * go(spin, 0, 1, 0.05), jaw: 0.1 + 0.16 * dead, sandTo: 1230, roll: tk(s, [[c1 + 0.2, 0], [2.9, 0], [3.06, 15]]), sand: late ? 1 - seg(s, c1 + 0.1, c1 + 0.4) : 1 } }),
      emil: { pose: "sit", x: 452, y: 1004, k: 225, flat: 1, sand: 0, expr: ex(s, [[0, "asleep"], [0.24, "puzzled", 0.2], [2.5, "quiet", 0.3]]), talk: e13, feel, yaw: tk(s, [[0.2, -14], [0.5, 22], [1.0, 22], [1.3, -4], [2.3, 4]]), roll: 3 * Math.sin(s * 2.4) * feel, elbows: 1, armL: [0.36, 0.34], reachL: [-0.5 + 0.1 * Math.sin(t * 2.3) * feel, 1.28 + 0.12 * Math.sin(t * 1.7) * feel], reachR: [0.66 + 0.12 * Math.sin(t * 1.9 + 2) * feel, 1.22 + 0.1 * Math.sin(t * 2.4) * feel] },
      mina: { expr: late ? "blank" : "afraid", sand: 0, tremble: late ? 0 : 0.6, breath: late ? 0 : 1 } });
  },
  // 15 "Now you, my darling."
  15(t, x, s, w) {
    const tl = x.talk("L14", t), a = w("L14", 0), e = x.voEnd("L14") - x.t0, jaw = Math.max(jawOf(tl, 0), tk(s, [[a - 0.2, 0.16], [a - 0.04, 0.6], [e, 0.6], [e + 0.24, 0.2]]));
    return earFrame({ t, z: lerp(1.02, 1.09, ease(s / 2.4)), pz: [620, 1080], shake: 2.5 * x.ring, moon: 1, him: { jaw, yaw: 40, roll: 4 * pulse(s, a - 0.1, 1.9), sand: 1, sandTo: 1700 }, mina: { expr: { name: "blank", pr: 0.9 * pulse(s, 1.86, 0.4) }, dpitch: 2 * pulse(s, 1.86, 0.4), sand: 0.5, yaw: 0, breath: 0.25 }, armK: 520,
      arms: ({ mina }) => { const l = mina.lashL, r = mina.lashR, d = 3 * pulse(s, 1.0, 0.7); return { R: { J: [[1300, -420], [1330, 260], [1010, 420]], pose: "spread", ang: 28, at: l, tipsAt: [[l[0], l[1] + d], [r[0], r[1] + d], [r[0] + 96, r[1] - 60], [r[0] + 128, r[1] - 150]] } }; } });
  },
};
const GRAIN = (x, y, tail = 0, z = 1.9, col = E.sand) => `<g transform="translate(${SM.n(x * (1 - z))} ${SM.n(y * (1 - z))}) scale(${z})">${tail ? `<path d="M${SM.n(x)} ${SM.n(y - tail)}V${SM.n(y)}" stroke="${E.sandL}" stroke-width="7" stroke-linecap="round" opacity=".55"/>` : ""}<path d="M${SM.n(x - 9)} ${SM.n(y + 2)}L${SM.n(x - 3)} ${SM.n(y - 10)}L${SM.n(x + 8)} ${SM.n(y - 6)}L${SM.n(x + 10)} ${SM.n(y + 6)}L${SM.n(x - 1)} ${SM.n(y + 11)}Z" fill="${col}" stroke="${E.ink}" stroke-width="${z > 2 ? 1.7 : 2.4}" stroke-linejoin="round"/><path d="M${SM.n(x - 3)} ${SM.n(y - 4)}h5" stroke="${E.sandL}" stroke-width="4" stroke-linecap="round"/></g>`;
// the shadow of his head on the wall, multiplied: the torn coat edge over it, the light shines through his empty eye holes (the skull is broken open behind): (x, y) = middle of the head, k = its height
const HEADSHADOW = (x, y, k, a) => { const p = (u, v) => `${SM.n(x + u * k)} ${SM.n(y + v * k)}`, hole = (u, v, rx, ry) => `M${p(u - rx, v)}C${p(u - rx, v - ry * 1.3)} ${p(u + rx, v - ry * 1.3)} ${p(u + rx, v)}C${p(u + rx, v + ry * 1.3)} ${p(u - rx, v + ry * 1.3)} ${p(u - rx, v)}Z`, col = mix(M.wallD, M.dark, 0.45);
  const teeth = Array.from({ length: 5 }, (_, i) => `L${p(-0.05 + 0.025 * i, 0.215 + (i % 2 ? 0.03 : 0))}`).join("");
  const skull = `M${p(-0.1, -0.5)}C${p(-0.3, -0.48)} ${p(-0.39, -0.28)} ${p(-0.35, -0.06)}C${p(-0.33, 0.04)} ${p(-0.27, 0.08)} ${p(-0.25, 0.16)}C${p(-0.22, 0.3)} ${p(-0.15, 0.55)} ${p(0, 0.57)}C${p(0.15, 0.55)} ${p(0.22, 0.3)} ${p(0.25, 0.16)}C${p(0.27, 0.08)} ${p(0.33, 0.04)} ${p(0.35, -0.06)}C${p(0.39, -0.28)} ${p(0.3, -0.48)} ${p(0.1, -0.5)}Z`;
  const coat = `M-260 -400H1340V${SM.n(y - 0.5 * k)}L${p(1.12, -0.3)}L${p(0.98, -0.44)}L${p(0.86, -0.12)}L${p(0.74, -0.42)}L${p(0.62, -0.2)}L${p(0.5, -0.5)}L${p(0.4, -0.36)}L${p(0.27, -0.6)}Q${p(0, -0.72)} ${p(-0.27, -0.6)}L${p(-0.38, -0.34)}L${p(-0.5, -0.5)}L${p(-0.64, -0.14)}L${p(-0.78, -0.42)}L${p(-0.92, -0.22)}L-260 ${SM.n(y - 0.5 * k)}Z`, neck = `M${p(-0.11, -0.75)}H${SM.n(x + 0.11 * k)}L${p(0.1, -0.4)}H${SM.n(x - 0.1 * k)}Z`;
  const id = SM.uid("hs"); return `<mask id="${id}"><g fill="#fff"><path d="${coat}"/><path d="${neck}"/><path d="${skull}"/></g><path d="${hole(-0.155, -0.08, 0.095, 0.1)}${hole(0.155, -0.08, 0.095, 0.1)}M${p(0, 0.05)}L${p(0.035, 0.13)}L${p(-0.035, 0.13)}Z" fill="#000"/><path d="M${p(-0.075, 0.23)}${teeth}L${p(0.075, 0.23)}C${p(0.1, 0.34)} ${p(0.06, 0.47)} ${p(0, 0.47)}C${p(-0.06, 0.47)} ${p(-0.1, 0.34)} ${p(-0.075, 0.23)}Z" fill="#000"/></mask><rect x="-160" y="-160" width="1400" height="1500" fill="${col}" opacity="${SM.n(a)}" mask="url(#${id})" style="mix-blend-mode:multiply"/>`; };
// two more eyes roll to the cloth from inside and look out: brown, side by side, larger than the old ones
const NEWGLOWS = ([x, y, k], u, t, f) => [0, 1].map((i) => { const q = ease(clamp(u * 1.25 - 0.25 * i)); return SK.marble({ x: x + (-0.05 + 0.215 * i) * k - 40 * (1 - q), y: y + 0.02 * k + 60 * (1 - q), r: 50 * q, col: "brown", fleck: true, look: [lerp(-2, 0, q), lerp(1.2, -0.1, q) ], roll: -120 * (1 - q), glow: 1, t, seed: 3 + i, wide: 1 }); }).join("");
// 4: his finger tips come over the headboard's edge from behind, one after another: far left, far right
const CRAWL = (s) => { const edge = (x) => 400 + 72 * Math.min(1, (Math.abs(x - 540) / 480) ** 1.7); let o = "";   // the arch of R.TWO
  for (const [i, x, dx, L, at] of [[0, 58, -26, 130, 3.72], [1, 112, -10, 182, 3.6], [2, 168, 6, 190, 3.46], [3, 222, 26, 150, 3.33], [4, 850, -26, 150, 4.02], [5, 906, -8, 190, 4.15], [6, 962, 8, 182, 4.27], [7, 1014, 24, 130, 4.4]]) {
    const up = seg(s, at, at + 0.1), u = go(s, at + 0.08, at + 0.26, 0.08), tap = 9 * pulse(s, at + 0.75 + 0.03 * i, 0.12); if (up <= 0) continue; const y = edge(x), top = y - 34 * up, end = lerp(top + 30, y + L - tap, u), m = (top + end) / 2, bow = Math.sign(dx) * 5;
    const T = tube(curve([[x, top], [x + bow + dx * 0.3, lerp(top, end, 0.4)], [x + dx, end]], 12), (q) => 40 * (1 - 0.46 * q + 0.2 * Math.exp(-(((q - 0.4) / 0.09) ** 2)))), id = SM.uid("cr");
    const f = `<path d="${T.d(0, 1)}" fill="${E.ink}" stroke="${E.ink}" stroke-width="15" stroke-linejoin="round"/>` + fillP(T.d(0, 1), M.bone) + fillP(T.sliver(0.25, 1, 0, 1), M.boneS) + fillP(T.d(0.5, 1), mix(M.bone, M.soot, 0.55)) + fillP(T.d(0.68, 1), M.soot);
    o += u <= 0.01 ? `<clipPath id="${id}"><rect x="${SM.n(x - 60)}" y="${SM.n(y - 120)}" width="120" height="118"/></clipPath><g clip-path="url(#${id})">${f}</g>` : `<ellipse cx="${SM.n(x + dx + 8)}" cy="${SM.n(m + 26)}" rx="30" ry="${SM.n((end - y) / 2 + 12)}" fill="${E.ink}" opacity=".28"/>` + f; }
  return o; };
// tp: each finger lifts once and taps, 3 frames: he waits
const LASHHIM = (t, at, turn, s = 0) => { const tp = (i) => -24 * pulse(s, 0.3 + 0.155 * i, 0.12); const E1 = at.emil, M1 = at.mina, hb = M1.body.handL?.palm ?? midEyes(E1), a = [hb[0] - 34, hb[1] - 12], b = [hb[0] + 40, hb[1] - 6], l = M1.lashL, r = M1.lashR;
  return sandBody("above", { x: 540, y: 640, k: 300, t, light: { from: [100, 800], a: 0.4 }, rim: "right", sack: false, handK: 1.2, hands: { L: { pose: "spread", ang: 0, at: [a[0], a[1]], tipsAt: [[b[0] + 6, b[1] + 4 + tp(3)], [a[0], a[1] + tp(2)], [a[0] - 74, a[1] + 14 + tp(1)], [a[0] - 120, a[1] - 50 + tp(0)]] }, R: { pose: "spread", ang: 0, at: l, tipsAt: [[l[0], l[1] + tp(4)], [r[0], r[1] + tp(5)], [r[0] + 70, r[1] - 44 + tp(6)], [r[0] + 104, r[1] - 104 + tp(7)]] } }, head: { yaw: 74 * turn, roll: 6 * turn, jaw: 0.08, sandTo: 1050 } }); };

export const HAS = Object.keys(SHOTS).map(Number);
export function draw(shot, t, x) { const w = (id, n) => x.word(id, n) - x.t0; return SHOTS[shot](t, x, x.s, w); }
