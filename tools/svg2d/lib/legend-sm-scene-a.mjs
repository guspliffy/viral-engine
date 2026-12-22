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
//       fist: { at: [x, y] (its contact point), pose "fist" | "spread" | "push" ..., ang } | null (his screen-left hand; null = the arm is not there), lantern { x, y, k, lit, out, floor: true (stands, with a shadow) } | null, under, inSack, over })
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
import { sandHead, sandBody, sandHand, sandStream, shadowOf, POSES } from "./folklore/cast/sandman.mjs";
import { minaHead, emilHead } from "./folklore/cast/sm-heads.mjs";
import { kidBody } from "./folklore/cast/sm-bodies.mjs";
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
const lant = (l, t) => (l ? (l.floor ? `<ellipse cx="${l.x + 20}" cy="${l.y + (l.k ?? 230) - 4}" rx="${0.42 * (l.k ?? 230)}" ry="${0.09 * (l.k ?? 230)}" fill="${E.ink}" opacity=".5"/>` : "") + PR.lantern({ k: 230, lit: 1, t, ...l }).svg : "");
const lampOf = (s) => ({ t: s.t, lamp: s.lamp ?? null, moon: s.moon, quilt: s.quilt, sun: s.sun, clockTime: s.clockTime, clockShiver: s.clockShiver });

// ---------- HIM
export function himFrame(s) {
  const { t = 0, x = 540, y = 940, k = 800, coat = true } = s, R = SR.room("HIM", lampOf(s)), head = { yaw: s.yaw ?? 0, pitch: s.pitch ?? 0, roll: s.roll ?? 0, jaw: s.jaw ?? 0.1, sand: s.sand ?? 1, sandTo: s.sandTo ?? 2100 };
  const o = { x, y, k, t, light: s.light, rim: s.rim ?? "right", sway: s.sway, hemSand: Math.min(1, s.sand ?? 1) }; let b, m;
  if (coat) { const B = sandBody("above", { ...o, base: [540, 940], head, sack: false }); b = B.back; m = B.mid; } else { const H = sandHead({ ...o, ...head }); b = H.back; m = H.front; }
  return shell(s, R.back + R.mid + lant(s.lantern, t) + b + m + R.front + R.light + slot(s.over));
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
const EDGEARM = { J: L2(690, 610, 440, 390, 400, 640), hand: ["fist", L2(400, 800)[0], 8], front: 0.05, far: false };
const EDGEBODY = {
  neck: L2(905, 440, 912, 500, 925, 560, 940, 620), neckBefore: 6, yaw: 172, ridge: L2(575, 790, 612, 668, 690, 566, 790, 506, 905, 486, 1015, 504, 1118, 570, 1195, 670),
  under: L2(560, 800, 630, 620, 770, 506, 910, 476, 1080, 530, 1230, 660, 1260, 1000, 1270, 1500, 1000, 1560, 760, 1500, 600, 1380, 550, 1100), arms: {},
  rows: [{ a: L2(590, 1200, 900, 1230, 1210, 1200), d: [4, -6], L: 1.15, n: 6, w: .42, dk: .36 }, { a: L2(570, 1010, 900, 1030, 1230, 1000), d: [6, -8], L: .95, n: 6, w: .44, dk: .24 }, { a: L2(580, 860, 900, 850, 1230, 850), d: [10, -12], L: .85, n: 6, w: .44, dk: .1 }, { a: L2(600, 720, 760, 660, 900, 650, 1080, 670, 1230, 740), d: [22, -20], L: .8, n: 6, w: .42, red: 1 }, { a: L2(610, 680, 700, 580, 800, 535), d: [48, 18], L: .7, n: 3, w: .36, torn: .3 }, { a: L2(860, 520, 1000, 530, 1100, 580, 1190, 670), d: [6, -46], L: .72, n: 4, w: .36, torn: .3 }],
};
POSES.smEdge = EDGEBODY; POSES.smEdgeArm = { ...EDGEBODY, arms: { L: EDGEARM } };
export function edgeFrame(s) {
  const { t = 0, him = {}, back = 0 } = s, R = SR.room("EDGE", { ...lampOf(s), quilt: { breath: breath(t), ...s.quilt } }), bx = 900 + 130 * back, by = 330 + 16 * back, F = s.fist;
  const B = sandBody(F ? "smEdgeArm" : "smEdge", { x: bx + (him.x ?? 0), y: by + (him.y ?? 0), base: [bx, by], k: 330, t, light: s.light, rim: s.rim ?? "right", sway: s.sway, hemSand: s.hemSand ?? 0, hands: F ? { L: F } : undefined, head: { yaw: 172, sand: 0, ...him, x: undefined, y: undefined, sandTo: 1500 } });
  const S = s.sack === null ? null : SK.sack({ x: 640, y: 1080, k: 540, glows: 2, t, rim: "right", ...s.sack }), at = { room: R.at, him: B.at, sack: S?.at };
  let rope = ""; if (S) { const a = S.at.neck, b = [bx - 60, by + 262], d = `M${SM.n(a[0])} ${SM.n(a[1])}Q${SM.n((a[0] + b[0]) / 2 - 40)} ${SM.n((a[1] + b[1]) / 2 - 30)} ${SM.n(b[0])} ${SM.n(b[1])}`; rope = `<path d="${d}" fill="none" stroke="${E.ink}" stroke-width="27" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${M.sackR}" stroke-width="17" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${M.sackS}" stroke-width="17" stroke-dasharray="5 13"/>`; }
  return shell(s, R.back + R.mid + R.front + lant(s.lantern, t) + slot(s.under, at) + B.mid + B.back + rope + (S ? S.back + slot(s.inSack, at) + S.front : "") + B.front + R.light + slot(s.over, at));
}

export const HAS = [];
export function draw(shot, t, x) { return ""; }
