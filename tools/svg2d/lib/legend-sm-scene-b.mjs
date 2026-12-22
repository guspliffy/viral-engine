// The Sandman v2, scenes 16-31 (SB, Opus, 22 Dec 2026). Contract: draw(shot, t, x) => svg body (briefs/S0-scenes.md); the board adds mood, grade, vignette, grain, captions.
// ============================== USAGE ==============================
//   draw(n, t, x) = FRAME[state.fr](state): stateOf-functions S16 .. S31 type the motion (seconds in the shot = x.s, words by x.word), framings draw one plain state.
//   tk(s, [[time, value | [..]], ...]) eased track; seg(s, a, b) 0..1; go = with one small settle; ex(s, [[time, expr, dur?], ...]) expression changes.
//   Shared framings of SA (EMIL, HIM, EDGE) are imported from legend-sm-scene-a.mjs when a shot can use them; what is only here: UP with the children in the opening, PALM, AWAY, RISE, FORE, MORNING.
// Pure functions of (t, x). No random, no clock.
// ===================================================================
import * as SM from "./legend-sm-look.mjs";
import * as SP from "./legend-sm-plan.mjs";
import * as SR from "./legend-sm-room.mjs";
import * as SK from "./legend-sm-sack.mjs";
import * as NS from "./legend-sm-nest.mjs";
import { sandHead, sandBody, sandHand, sandStream } from "./folklore/cast/sandman.mjs";
import { minaHead, emilHead, motherHead, blinkAt } from "./folklore/cast/sm-heads.mjs";
import { kidHand, kidArm, kidBody, duoForeheads, motherBody, motherHand, motherShadow } from "./folklore/cast/sm-bodies.mjs";
const { M, E, clamp, lerp, hash, mix } = SM;

// ---------- time
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const seg = (t, a, b) => ease((t - a) / (b - a));
const go = (t, a, b, over = 0.06) => { const u = (t - a) / (b - a); return ease(u) + over * Math.sin(Math.PI * clamp((u - 0.72) / 0.9)) ** 2; };
const mixV = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], u)) : lerp(a, b, u));
function tk(t, K) { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return mixV(K[i - 1][1], K[i][1], ease((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; }
function ex(t, K, dur = 0.22) { let i = 0; while (i < K.length - 1 && t >= K[i + 1][0]) i++; if (!i) return K[0][1]; const d = K[i][2] ?? dur, u = (t - K[i][0]) / d; return u >= 1 ? K[i][1] : { from: K[i - 1][1], to: K[i][1], u: ease(u) }; }
const wave = (t, hz, ph = 0) => Math.sin(t * hz * Math.PI * 2 + ph);
const shell = (z, at, dx, dy, body) => (z === 1 && !dx && !dy ? body : `<g transform="${SP.push(z, at, dx, dy)}">${body}</g>`);
const V = (v, w) => { const [x, y, k] = SP.VIEWS[v].people[w]; return { x, y, k }; };
// ---------- one child: body + head in the right order
const HEAD = { mina: minaHead, emil: emilHead };
function kid(who, pose, st, h = {}) { const b = kidBody(who, pose, st), q = HEAD[who]({ ...b.at.headAt, seed: who === "mina" ? 2 : 3, t: st.t, ...h }); return { svg: q.back + b.back + b.front + q.front, hands: b.handsUnder + b.hands, under: b.handsUnder, over: b.hands, at: q.at, b }; }

// ============================== inside the sack (17A, 21A) ==============================
const SACK = (st) => SK.sackInside(st).svg + (st.black > 0 ? `<rect x="-130" y="-130" width="1340" height="2180" fill="${E.pupil}" opacity="${st.black.toFixed(2)}"/>` : "");

// ============================== looking up out of it, the children in the opening (17B, 18, 19) ==============================
function UP(st) {
  const h = st.hand;
  return SK.lookUp({ ...st, folk: () => { SM.mood("night"); const m = kid("mina", "tucked", { x: 432, y: 548, k: 330, t: st.t, ...st.mina }, { yaw: 12, pitch: 14, roll: 6, plaits: { len: 0.9 }, rim: "right", ...st.minaH }), e = kid("emil", "tucked", { x: 850, y: 668, k: 250, t: st.t, ...st.emil }, { yaw: -16, pitch: 12, roll: -5, flat: 1, rim: "right", ...st.emilH });
    return { behind: e.svg + m.svg, over: "" }; } }).svg;
}
const UPH = { root: [175, 770], ang: -14, k: 860 };   // her arm: from her own shoulder, over the rim, down to us
function S17(t, x) { const s = x.s;
  if (x.framing === "A") { const z = clamp((s - 0.72) / 0.36), roll = seg(s, 0.12, 0.42); return SACK({ t, light: 0.25 + 0.2 * roll, look: [540 + 40 * wave(t, 0.3), lerp(1700, -700, roll)], zoom: Math.exp(Math.log(11) * z * z), black: clamp((s - 1.0) / 0.1) }); }
  const b = t - x.f0, I = x.word("L16", "I") - x.f0, d = seg(b, 0.18, 0.72);
  return UP({ t, open: clamp(b / 0.42), clinkers: seg(b, 0.62, 0.75) * (1 - seg(b, 1.0, 1.3)), look: [500, lerp(500, 1150, d)], hand: { ...UPH, x: lerp(330, 500, d), y: lerp(800, 965, go(b, 0.18, 0.72, 0.03)), k: lerp(560, 860, d), grab: 0 }, minaH: { expr: "strain", talk: 0 }, emilH: { expr: "amazed", lids: 1, talk: x.talk("L16", t) } }); }
function S18(t, x) { const s = x.s, e = x.voEnd("L17") - x.t0, w = seg(s, e + 0.12, e + 0.24) * (1 - seg(s, e + 0.98, e + 1.12));
  return UP({ t, look: [560, 1150], clinkers: 0.35 * w, hand: { ...UPH, x: 500, y: 965 + 5 * wave(t, 0.4), wiggle: w }, minaH: { expr: ex(s, [[0, "strain"], [e + 0.1, "hope"]]), lids: 1, talk: x.talk("L17", t) }, emilH: { expr: ex(s, [[0, "quiet"], [e + 0.35, "peace"]]), talk: x.talk("L18", t) } }); }
function S19(t, x) { const s = x.s, up = seg(s, 0.85, 1.45);
  return UP({ t, look: [lerp(560, 760, seg(s, 0.2, 0.7)), lerp(1150, 900, up)], dark: clamp((s - 0.25) / 0.5), hand: { ...UPH, x: 500 + 250 * seg(s, 0.15, 0.62) - 40 * up, y: 965 - 125 * up, k: 860 - 210 * up, ang: -14 - 16 * up, grab: clamp((s - 0.2) / 0.5), ball: { r: 96, col: "brown", fleck: true, glow: 1, look: [0.2, -0.4], t, seed: 3 } }, minaH: { expr: "strain", lids: 1 }, emilH: { expr: ex(s, [[0, "peace"], [0.6, "loud"]]), talk: x.talk("L19", t) } }); }

// ============================== the nest (31) ==============================
function S31(t, x) { const s = x.s;
  if (x.framing === "A") { const a = x.word("L31", "waking") - x.t0; return shell(1 + 0.05 * clamp(s / 1), [540, 960], 0, 0, NS.twigs({ t, u: clamp((s - Math.min(a, 0.76)) / 0.22), look: tk(s, [[0, [-0.35, 0.1]], [0.1, [-0.35, 0.1]], [0.2, [0.15, -0.35]], [0.5, [0.15, -0.35]], [0.6, [0, -0.1]]]) }).svg); }
  const b = t - x.f0;
  return NS.nestView({ t, turn: [(b - 1.25) / 0.45, (b - 0.7) / 0.45, (b - 1.0) / 0.45].map((v) => clamp(v)), song: 1 - seg(b, 0.45, 0.52), others: 0.5 * seg(b, 2.3, 2.5), lean: clamp((b - 1.75) / 0.6), beak: ease((b - 2.35) / 0.55), into: clamp((b - 3.1) / 0.42) }).svg; }

const SHOTS = { 17: S17, 18: S18, 19: S19, 31: S31 };
export const HAS = Object.keys(SHOTS).map(Number);
export function draw(shot, t, x) { return SHOTS[shot](t, x); }
