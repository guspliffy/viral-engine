// The Sandman v2, scenes 16-31 (SB, Opus, 22 Dec 2026). Contract: draw(shot, t, x) => svg body (briefs/S0-scenes.md); the board adds mood, grade, vignette, grain, captions.
// ============================== USAGE ==============================
//   draw(n, t, x) = FRAME[state.fr](state): stateOf-functions S16 .. S31 type the motion (seconds in the shot = x.s, words by x.word), framings draw one plain state.
//   tk(s, [[time, value | [..]], ...]) eased track; seg(s, a, b) 0..1; go = with one small settle; ex(s, [[time, expr, dur?], ...]) expression changes.
//   Shared framings of SA (EMIL, HIM, EDGE) are imported from legend-sm-scene-a.mjs when a shot can use them; what is only here: UP with the children in the opening, PALM, AWAY, RISE, FORE, MORNING.
//   Limb gate decisions for 16-31: CLIP/proof/limb-notes-SB.txt.
// Pure functions of (t, x). No random, no clock.
// ===================================================================
import * as SM from "./legend-sm-look.mjs";
import * as SP from "./legend-sm-plan.mjs";
import * as SR from "./legend-sm-room.mjs";
import * as SK from "./legend-sm-sack.mjs";
import * as NS from "./legend-sm-nest.mjs";
import { himFrame, emilFrame, edgeFrame } from "./legend-sm-scene-a.mjs";
import { sandBody, POSES } from "./folklore/cast/sandman.mjs";
import { minaHead, emilHead, motherHead, blinkAt } from "./folklore/cast/sm-heads.mjs";
import { kidHand, kidArm, kidBody, duoForeheads, motherBody, motherHand } from "./folklore/cast/sm-bodies.mjs";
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
function kid(who, pose, st, h = {}) { const b = kidBody(who, pose, st), q = HEAD[who]({ ...b.at.headAt, seed: who === "mina" ? 2 : 5, t: st.t, ...h }); return { head: q.front, svg: q.back + b.back + b.front + q.front, hands: b.handsUnder + b.hands, under: b.handsUnder, over: b.hands, at: q.at, b }; }

// ============================== inside the sack (17A, 21A) ==============================
const SACK = (st) => SK.sackInside(st).svg + (st.black > 0 ? `<rect x="-130" y="-130" width="1340" height="2180" fill="${E.pupil}" opacity="${st.black.toFixed(2)}"/>` : "");

// ============================== looking up out of it, the children in the opening (17B, 18, 19) ==============================
function UP(st) {
  const h = st.hand;
  return SK.lookUp({ ...st, folk: () => { SM.mood("night"); const m = kid("mina", "tucked", { x: 432, y: 548, k: 330, t: st.t, ...st.mina }, { yaw: 12, pitch: 14, roll: 6, plaits: { len: 0.9 }, rim: "right", ...st.minaH }), e = kid("emil", "tucked", { x: 850, y: 668, k: 250, t: st.t, ...st.emil }, { yaw: -16, pitch: 12, roll: -5, flat: 1, rim: "right", ...st.emilH });
    return { behind: e.svg + m.svg, over: "", top: h ? `<clipPath id="uphd"><rect x="-140" y="-140" width="1360" height="${SM.n(140 + (st.topY ?? 1100))}"/></clipPath><g clip-path="url(#uphd)">${m.head}</g>` : "" }; } }).svg;
}
const UPH = { root: [400, 640], ang: -14, k: 860 };   // her arm: from her own shoulder behind her chin, over the rim, down to us
function S17(t, x) { const s = x.s;
  if (x.framing === "A") { const z = clamp((s - 0.72) / 0.36), roll = seg(s, 0.12, 0.42); return SACK({ t, light: 0.25 + 0.2 * roll, look: [540 + 40 * wave(t, 0.3), lerp(1700, -700, roll)], zoom: Math.exp(Math.log(11) * z * z), black: clamp((s - 1.0) / 0.1) }); }
  const b = t - x.f0, I = x.word("L16", "I") - x.f0, d = seg(b, 0.3, 0.78);
  return UP({ t, topY: lerp(690, 1060, seg(b, 0.3, 0.56)), open: clamp(b / 0.42), clinkers: seg(b, 0.62, 0.75) * (1 - seg(b, 1.0, 1.3)), look: [500, lerp(500, 1150, d)], hand: b < 0.3 ? null : { ...UPH, x: lerp(430, 500, d), y: lerp(560, 965, go(b, 0.3, 0.78, 0.03)), k: lerp(300, 860, d), grab: 0 }, minaH: { expr: "strain", talk: 0 }, emilH: { expr: "amazed", lids: 1, talk: x.talk("L16", t) } }); }
function S18(t, x) { const s = x.s, e = x.voEnd("L17") - x.t0, w = seg(s, e + 0.12, e + 0.24) * (1 - seg(s, e + 0.98, e + 1.12));
  return UP({ t, look: [560, 1150], clinkers: 0.35 * w, hand: { ...UPH, x: 500, y: 965 + 5 * wave(t, 0.4), ang: UPH.ang + 9 * w * Math.sin((s - e - 0.12) * Math.PI * 4.6), wiggle: w }, minaH: { expr: ex(s, [[0, "strain"], [e + 0.1, "hope"]]), lids: 1, talk: x.talk("L17", t) }, emilH: { expr: ex(s, [[0, "quiet"], [e + 0.35, "peace"]]), talk: x.talk("L18", t) } }); }
function S19(t, x) { const s = x.s, up = seg(s, 0.85, 1.45);
  return UP({ t, look: [lerp(560, 760, seg(s, 0.2, 0.7)), lerp(1150, 900, up)], dark: clamp((s - 0.25) / 0.5), hand: { ...UPH, x: 500 + 250 * seg(s, 0.15, 0.62) - 40 * up, y: 965 - 125 * up, k: 860 - 210 * up, ang: -14 - 16 * up, grab: clamp((s - 0.2) / 0.5), ball: s < 0.58 ? null : { r: 96, col: "brown", fleck: true, glow: 1, look: [0.2, -0.4], t, seed: 3 } }, minaH: { expr: "strain", lids: 1 }, emilH: { expr: ex(s, [[0, "peace"], [0.6, "loud"]]), talk: x.talk("L19", t) } }); }

// ============================== the nest (31) ==============================
function S31(t, x) { const s = x.s;
  if (x.framing === "A") { const a = x.word("L31", "waking") - x.t0; return shell(1 + 0.05 * clamp(s / 1), [540, 960], 0, 0, NS.twigs({ t, u: clamp((s - Math.min(a, 0.76)) / 0.22), look: tk(s, [[0, [-0.35, 0.1]], [0.1, [-0.35, 0.1]], [0.2, [0.15, -0.35]], [0.5, [0.15, -0.35]], [0.6, [0, -0.1]]]) }).svg); }
  const b = t - x.f0;
  return NS.nestView({ t, turn: [(b - 1.25) / 0.45, (b - 0.7) / 0.45, (b - 1.0) / 0.45].map((v) => clamp(v)), song: 1 - seg(b, 0.45, 0.52), others: [1.4, 1.53].map((a, i) => (0.62 + 0.08 * wave(t, 2.6, i * 2)) * seg(b, a, a + 0.14) + 0.2 * seg(b, 2.3, 2.5)), lean: clamp((b - 1.75) / 0.6), beak: ease((b - 2.35) / 0.55), into: clamp((b - 3.1) / 0.42) }).svg; }

// ============================== the bed's edge: her arm and his sack (16, 22) ==============================
// Mina lies on the pillow upper left. The arm lies UNDER the quilt and comes out at its upper edge: whatever is below that edge is hidden by the quilt; when the forearm falls over the edge
// (wrist lower than the elbow) it lies on top as a whole from the elbow on. Keep the elbow 55 px ABOVE the edge then: the upper arm rises out of the quilt, the elbow bends over its edge.
const EQ = (t) => ({ breath: 0.5 + 0.5 * wave(t, 0.29), pulled: 0.45 });
const EDGEX = [-170, -20, 130, 270, 400, 530, 640, 688], EDGEYS = [600, 590, 584, 596, 616, 640, 672, 706];
function BEDARM(st) { const t = st.t, R = SR.room("EDGE", { t, quilt: EQ(t) }), m = kid("mina", "tucked", { x: 200, y: 500, k: 330, t }, { rim: "right", lids: 1, ...st.mina });
  const a = st.arm, o = { who: "mina", k: 370, from: a.from ?? [250, 830], elbow: a.elbow, to: a.to, pose: a.pose, blend: a.blend, ang: a.ang, side: a.side ?? 1, size: 1.12, wiggle: a.wiggle, t, owner: "mina.R" }, A = kidArm(o), lay = a.to[1] > a.elbow[1] - 5, br = (EQ(t).breath * 2 - 1) * 9;
  const id = SM.uid("c"), mc = SM.uid("c"), top = EDGEX.map((x, i) => `${x} ${SM.n(EDGEYS[i] - br * Math.sin(i / 7 * 3.1) - 2)}`).reverse(), svg = (q) => q.under + (a.held ? a.held(q.at) : "") + q.over;
  let arm = `<clipPath id="${id}"><path d="M-300 -400H1500V2100H700L${top.join("L")}L-300 600Z"/></clipPath><g clip-path="url(#${id})">${svg(A)}</g>`;
  if (lay) { const d = [a.to[0] - a.elbow[0], a.to[1] - a.elbow[1]], l = Math.hypot(...d) || 1, L1 = globalThis.__ARMLOG, L2 = globalThis.__HANDLOG; globalThis.__ARMLOG = globalThis.__HANDLOG = undefined;   // the forearm from the elbow on, over the quilt: logged once above
    arm = svg(kidArm({ ...o, from: [a.elbow[0] - d[0] / l * 3, a.elbow[1] - d[1] / l * 3] })) + arm; globalThis.__ARMLOG = L1; globalThis.__HANDLOG = L2; }
  return { bed: `<clipPath id="${mc}"><rect x="-140" y="-140" width="1360" height="960"/></clipPath><g clip-path="url(#${mc})">${m.svg}</g>` + R.front, arm, at: A.at }; }
function S16(t, x) { const s = x.s, so = x.word("L15", "So") - x.t0, q = x.ring, pull = seg(s, so, so + 0.26), op = seg(s, so + 0.2, so + 0.55), dive = seg(s, so + 0.75, so + 1.2);
  const sk = { x: 640, y: 1190, k: 560, look: [540, 700], glows: 4, swing: 1.6 * q * wave(t, 6) + 3 * Math.sin((s - so) * 9) * Math.exp(-(s - so) * 3) * (s > so ? 1 : 0), open: op, string: pull }, NK = [640, 1190 - 0.52 * 560];
  // wrist: under the quilt -> up over its edge, hand first -> the forearm falls over -> feels down the cloth -> the string -> over the mouth -> in. The elbow stays above the edge.
  const w = tk(s, [[0.34, [368, 868]], [0.66, [430, 590]], [0.9, [610, 470]], [1.16, [650, 690]], [1.42, [580, 800]], [1.62, [585, 850]], [so, [580, 850]], [so + 0.26, [540, 888]], [so + 0.42, [540, 876]], [so + 0.72, [625, 700]], [so + 1.2, [645, 800]]]), el = tk(s, [[0.34, [330, 1090]], [0.66, [400, 800]], [0.9, [450, 572]], [1.16, [458, 566]], [1.62, [466, 568]], [so + 0.26, [462, 570]], [so + 0.72, [466, 566]], [so + 1.2, [474, 568]]]), fr = tk(s, [[0.66, [250, 830]], [0.9, [384, 800]]]);
  const on = s > 1.58 && s < so + 0.34, B = BEDARM({ t, mina: { yaw: 26, roll: tk(s, [[0, 6], [so + 0.7, 6], [so + 1.1, 12]]), pitch: 6, expr: ex(s, [[0, "afraid"], [0.5, "strain", 0.3]]), look: tk(s, [[0, [0.2, 0]], [0.4, [0.9, 0.6]]]), tremble: 0.3 + 0.4 * q }, arm: { from: fr, to: w, elbow: el, pose: s < so + 0.3 ? "feel" : "tug", blend: s < so + 0.3 ? ["tug", seg(s, 1.45, 1.6)] : ["reach", seg(s, so + 0.3, so + 0.5)], ang: tk(s, [[0.34, -72], [0.66, -68], [0.9, -30], [1.16, 56], [1.42, 96], [1.62, 60], [so, 60], [so + 0.26, 100], [so + 0.42, 100], [so + 0.7, 78], [so + 1.2, 86]]), wiggle: 0.7 * seg(s, 1.05, 1.2) * (1 - seg(s, 1.4, 1.5)) } });
  return edgeFrame({ t, z: 1.07 + 0.05 * ease(s / x.d), pz: [420, 760], dx: 20, him: { yaw: 172 + 6 * q * wave(t, 7), x: 7 * q * wave(t, 9), roll: 5 + 4 * q }, sack: { ...sk, stringTo: on ? B.at.grip : undefined }, quilt: EQ(t), under: B.bed, inSack: s > so + 0.72 ? B.arm : "", over: s > so + 0.72 ? "" : B.arm }); }
function S22(t, x) { const s = x.s, p1 = Math.max(Math.sin(clamp((s - 0.12) / 0.34) * Math.PI), 0), p2 = Math.max(Math.sin(clamp((s - 0.6) / 0.42) * Math.PI), 0), p = Math.max(p1, 1.15 * p2), out = seg(s, 1.02, 1.16), fall = seg(s, 1.08, 1.36);
  const px = 0.2 * p + 0.05, py = -0.2 * p, sx = 640 + 230 * fall + 26 * p, sy = 1190 - 20 * p + 40 * fall, NK = [sx + (px * (1 - out)) * 560, sy - 0.52 * 560 + py * (1 - out) * 560];
  const w = out > 0 ? mixV([NK[0] - 10, NK[1] - 60], [535, 545], go(s, 1.02, 1.2, 0.1)) : [NK[0] - 18, NK[1] - 66], el = mixV([476 + 24 * p, 570 - 4 * p], [446, 640], out);
  const B = BEDARM({ t, mina: { yaw: 26, roll: 12 + 7 * p - 14 * out, pitch: 4, expr: ex(s, [[0, "strain"], [1.1, "desperate", 0.15]]), tremble: 0.6 }, arm: { from: [lerp(396 + 24 * p, 250, out), 810], to: w, elbow: el, pose: out > 0 ? "fist" : "reach", ang: out > 0 ? lerp(80, -52, out) : 84, held: out > 0 ? (h) => SK.marble({ x: h.grip[0] + 20, y: h.grip[1] - 26, r: 44, col: "blue", glow: 1, look: [0.3, -0.4], t, seed: 9 }) : null } });
  return edgeFrame({ t, z: 1.12 + 0.03 * p, pz: [420, 760], dx: 20 + (4 * p + 6 * out * (1 - fall)) * wave(s, 13), dy: 5 * p * wave(s, 11), faceFront: true, back: 0.12 * fall, him: { x: tk(s, [[0, -70], [0.6, -95], [1.02, -95], [1.22, -92]]), yaw: tk(s, [[0, 6], [0.6, -8], [1.02, -8], [1.14, -26]]), roll: 10 - 18 * p + tk(s, [[1.02, 0], [1.14, 9], [1.5, 12]]), pitch: tk(s, [[0, 14], [1.02, 14], [1.14, 2]]), y: 40 - 40 * p - 10 * out, jaw: 0.25 + 0.2 * p + 0.72 * seg(s, 1.05, 1.14) }, fist: { at: [NK[0] + 26, NK[1] + 14], pose: "fist", ang: 30 - 32 * seg(s, 1.0, 1.16), elbow: [600 + 60 * fall, 452 + 290 * seg(s, 1.0, 1.16)] },
    sack: { x: sx, y: sy, k: 560, open: lerp(0.75, 0.25, out), string: 1, glows: 4, look: [540, 700], pull: [px * (1 - out), py * (1 - out)], swing: -9 * p + 14 * Math.sin((s - 1.1) * 8) * Math.exp(-(s - 1.1) * 2.5) * (s > 1.1 ? 1 : 0), hole: s > 0.95 ? { u: 0, at: [-0.06, 0.08], r: 0.16 * seg(s, 0.95, 1.08) } : null }, quilt: EQ(t), under: B.bed, inSack: out < 0.3 ? B.arm : "", over: out < 0.3 ? "" : B.arm }); }

// ============================== Emil alone (20, 21B, 28, 30) ==============================
const EMIL = (st) => emilFrame({ t: st.t, k: st.k, y: st.y, z: st.z, pz: st.at ?? [540, 1020], dx: st.dx, dy: st.dy, sun: st.sun, moon: st.sun ? 0 : 1, breath: st.breath, over: st.over, ...st.head });
// her hand out of the right edge: pose, contact point (= the hand's grip), what it holds
function herHand({ pose, blend, at, ang, k, elbow, from = [1330, 1620], held, size = 1, t, wiggle }) {
  const log = globalThis.__HANDLOG; globalThis.__HANDLOG = undefined;   // measured once without the gates' log: only the drawn hand counts
  const g = kidHand(pose, { x: 0, y: 0, ang, k, side: -1, size, to: blend?.[0], u: blend?.[1] }).at.grip; globalThis.__HANDLOG = log;
  const h = kidArm({ who: "mina", k, from, to: [at[0] - g[0], at[1] - g[1]], elbow, pose, blend, ang, side: -1, size, t, wiggle, owner: "mina.L", edge: true, touch: { id: "emil" } });
  return h.under + (held ? held(h.at) : "") + h.over;
}
function S20(t, x) { const s = x.s, sh = x.word("L21", "Shut") - x.t0 + 0.08, z = 1 + 0.045 * ease(s / x.d);
  const L = tk(s, [[0.93, 1], [1.03, 0], [sh, 0], [sh + 0.09, 1]]), inU = seg(s, 0.5, 0.72), hand = tk(s, [[0, [760, 1330]], [0.1, [760, 1330]], [0.42, [0, 0]], [0.74, [0, 0]], [1.02, [820, 520]]]);
  return EMIL({ t, z, at: [500, 1000], head: { yaw: tk(s, [[0, 4], [0.45, -3], [1.45, -3], [1.62, 15]]), roll: tk(s, [[0, -4], [0.45, -7], [1.0, -7], [1.2, -3], [1.5, 2], [1.7, 5], [sh, 5], [sh + 0.1, 1]]), pitch: tk(s, [[1.0, 0], [1.12, -10], [1.28, -10], [1.4, 9], [1.52, 9], [1.66, -3]]), expr: ex(s, [[0, "quiet"], [0.93, "amazed", 0.1], [1.52, "beam", 0.2], [sh, { name: "amazed", open: 0 }, 0.1]]), lids: { L, R: 1 }, flat: { L: 1 - inU, R: 1 }, tremble: 0.9 * seg(s, 0.7, 0.8) * (1 - seg(s, 0.93, 0.97)),
      look: tk(s, [[1.05, [0.1, -0.9]], [1.25, [0.1, -0.9]], [1.33, [-0.2, 1]], [1.46, [-0.2, 1]], [1.55, [0.75, -0.15]]]), talk: x.talk("L20", t) + (s > sh + 0.05 ? 0.3 : 0) },
    over: (at) => (s > 1.02 ? "" : herHand({ pose: "press", ang: 199, k: 560, t, at: [at.lashL[0] + 34 + hand[0], at.lashL[1] - 14 + hand[1]], elbow: [1090 + hand[0], 1440 + hand[1]], from: [1500, 1700], held: (h) => (inU < 1 ? SK.marble({ x: h.grip[0] - 34, y: h.grip[1] - 8, r: 70 * (1 - 0.75 * inU), col: "brown", fleck: true, glow: 1, look: [0.2 * wave(t, 1), 0.2], t, seed: 3 }) : "") })) }); }

function S21(t, x) { const s = x.s;
  if (x.framing === "A") { const c = clamp((s - 0.4) / 0.24), up = seg(s, 0.72, 1.12); return SACK({ t, light: 0.8, look: [380, 800], hero: { gone: { L: 1, R: 0.95 * seg(s, 0.34, 1.08) }, blue: c > 0.05 ? undefined : "L" }, hand: { on: "L", u: 0.35 + 0.65 * go(s, 0.0, 0.36, 0.04), grab: c, ...(up > 0 ? { y: 1080 - 620 * up } : {}) } }); }
  if (x.framing === "B") { const b = t - x.f0, st = 68.887 - 68.887 + (x.strokes.at(-1) - x.f0), sil = x.voEnd("L22") - x.f0; return EMIL({ t, z: 1.1 + 0.06 * ease(b / 1.3), at: [540, 1100], dy: b > st && b < st + 0.2 ? 5 * wave(b, 9) : 0, head: { yaw: tk(b, [[0, -10], [0.25, 12], [0.7, 12], [0.9, 4]]), roll: tk(b, [[0, -5], [0.3, 4], [0.9, 1]]), pitch: -5, expr: { name: "alarmed", open: 0 }, lids: 1, flat: { L: 0, R: 1 }, look: tk(b, [[0, [-0.5, 0.3]], [0.2, [0.8, 0]], [0.5, [0.8, 0]], [0.62, [-0.6, -0.4]]]), tremble: 0.5, talk: b < sil ? Math.max(0.2, 1.1 * x.talk("L22", t)) : 0.5 } }); }
  const c = t - x.f0; return himFrame({ t, z: 1 + 0.05 * ease(c / 1.5), yaw: lerp(-168, 0, seg(c, 0.18, 0.44)), roll: tk(c, [[0, 0], [0.78, 0], [0.98, 24]]), sand: 0, jaw: 0.02 + 0.3 * seg(c, 1.05, 1.4) }); }

// ============================== blue and brown (23) ==============================
function S23(t, x) { const s = x.s, R = SR.room("PALM", { t, quilt: { breath: 0.5 + 0.5 * wave(t, 0.27) } }), p = V("PALM", "emil"), go2 = seg(s, 0.92, 1.22), inn = seg(s, 1.26, 1.44), away = seg(s, 1.62, 1.95);
  const L = tk(s, [[1.3, 0], [1.42, 1]]), e = kid("emil", "tucked", { ...p, t }, { rim: "right", yaw: tk(s, [[0, 16], [1.2, 14], [1.6, 8]]), roll: tk(s, [[0, 3], [0.9, 3], [1.3, -3], [1.8, 0]]), expr: ex(s, [[0, "amazed"], [1.25, "quiet", 0.2]]), lids: { L, R: 1 }, flat: { L: 0, R: 1 - inn }, look: tk(s, [[0, [0.95, 0.1]], [0.5, [0.95, 0.1]], [0.58, [0.7, -0.75]], [0.8, [0.7, -0.75]], [0.88, [0.95, 0.1]]]), tremble: 0.5 * seg(s, 1.5, 1.6) * (1 - seg(s, 1.9, 2.1)) });
  const g = mixV(mixV([800, 960 + 3 * wave(t, 0.4)], [e.at.lashR[0] + 4, e.at.lashR[1] - 10], go2), [1500, 1500], away), op = seg(s, -0.1, 0.16);
  const H = away >= 1 ? "" : herHand({ pose: go2 > 0 ? "palmUp" : "fist", blend: go2 > 0 ? ["press", seg(s, 0.92, 1.12)] : ["palmUp", op], ang: lerp(196, 198, go2), k: lerp(620, 560, go2), t, at: g, elbow: [g[0] + 560, g[1] + 440], from: [1600, 1800], held: null });
  const mb = inn < 1 ? SK.marble({ x: g[0], y: g[1], r: 84 * lerp(0.75, 1, op) * (1 - 0.75 * inn) * lerp(1, 0.86, go2), col: "blue", glow: 0.9, look: [-0.15, 0], wide: 0.95, t, seed: 9 }) : "";
  return shell(1 + 0.04 * ease(s / x.d), [560, 950], 0, 0, R.back + R.mid + e.svg + R.front + (go2 > 0.4 ? mb + H : H + mb) + R.light); }

// going off with the sack: longer legs than the pose's own, so both shoes show under the big bag and take one step
const AWAYPOSE = { ...POSES.carry, legs: [{ J: [[1.45, 2.2], [1.24, 2.95], [1.5, 3.66]], dir: -1, step: 0 }, { J: [[0.8, 2.2], [0.36, 2.86], [0.32, 3.56]], dir: -1, step: 1 }] };
POSES.smAway = AWAYPOSE;
// ============================== he goes off, the eye looks back (24) ==============================
function S24(t, x) { const s = x.s, R = SR.room("AWAY", { t }), st = seg(s, 1.12, 1.45), sw = 1 - go(s, 0, 0.42, 0.1), hu = clamp((s - 0.55) / 0.4), sx = 610 - 40 * st, sy = 1010 - 50 * st + 160 * sw, k = 780 * lerp(1, 0.93, st), sway = -26 * sw + 3 * Math.sin((s - 0.42) * 7) * Math.exp(-(s - 0.42) * 2) * (s > 0.42 ? 1 : 0) + 2.2 * Math.sin((s - 1.12) * 8) * (s > 1.12 ? Math.exp(-(s - 1.12) * 2.4) : 0);
  const S = SK.sack({ x: sx, y: sy, k, swing: sway, glows: 2, look: [540, 1500], rim: "right", t, hole: { eye: "brown", u: hu, at: [0.0, 0.0], r: 0.17, look: tk(s, [[0.9, [-0.8, 0.2]], [1.0, [-0.8, 0.2]], [1.1, [0, 0]]]), blink: s > 1.62 && s < 1.86 ? Math.sin((s - 1.62) / 0.24 * Math.PI) : 0 } });
  const nk = S.at.neck, b = sandBody("smAway", { step: seg(s, 1.08, 1.5), x: 330 - 90 * st, y: 570 - 40 * st, k: 300 * lerp(1, 0.94, st), t, rim: "right", sack: () => S.svg, sway: 0.7 * Math.sin(clamp((s - 1.1) / 0.6) * Math.PI) + 0.8 * sw, head: { yaw: lerp(-118, -26, seg(s, x.d - 0.6, x.d - 0.4)), pitch: 6 * seg(s, x.d - 0.6, x.d - 0.4), roll: -9 * seg(s, x.d - 0.56, x.d - 0.34), jaw: 0.1 + 0.22 * seg(s, x.d - 0.36, x.d - 0.18), sand: 0 }, hands: { R: { pose: "fist", at: [nk[0], nk[1] + 6], ang: 60 }, L: { pose: "spread", at: [-190, 1010] } } });
  return shell(1 + 0.05 * ease(s / x.d), [600, 1000], 0, 0, R.back + R.mid + b.back + b.mid + b.front + R.front + R.light); }

// ============================== one tall picture (25) ==============================
function S25(t, x) { const s = x.s, he = x.word("L24", "He's") - x.t0, R = SR.room("RISE", { t, quilt: { breath: 0.5 + 0.5 * wave(t, 0.27) } }), foc = (z, [a, b], [c, d]) => [z, c - a * z, d - b * z];
  // the camera: Mina big (Emil under the lower edge) -> down to Emil's mouth -> up past her face to the mouth over them
  const cam = tk(s, [[0, foc(1.2, [600, 1000], [570, 980])], [he - 0.18, foc(1.25, [600, 1000], [570, 985])], [he + 0.22, foc(1.5, [430, 1750], [540, 960])], [he + 0.78, foc(1.54, [430, 1750], [540, 965])], [he + 1.38, [0.88, 65, 792]], [x.d, [0.9, 54, 812]]]), up = s > he + 0.72;
  const m = kid("mina", "tucked", { ...V("RISE", "mina"), t }, { rim: "right", yaw: tk(s, [[0, -20], [0.5, -20], [0.75, -28], [he + 0.8, -26], [he + 1.0, -4]]), pitch: tk(s, [[0.5, 0], [0.8, 8], [he + 0.8, 8], [he + 1.05, -14]]), expr: ex(s, [[0, "blank"], [0.45, "hope", 0.25], [he + 0.9, "afraid", 0.2]]), lids: tk(s, [[0, 1], [0.95, 1], [1.15, 0.8], [he + 0.7, 0.86], [he + 0.95, 1]]), look: [-0.6, 0.5], tremble: 0.6 });
  const e = kid("emil", "tucked", { ...V("RISE", "emil"), t }, { rim: "right", yaw: 10 + 19 * Math.sin((s - he - 0.12) * Math.PI * 4.4) * seg(s, he + 0.1, he + 0.2) * (1 - seg(s, he + 0.62, he + 0.75)), roll: -3, expr: "pressed", lids: 1 });
  const p = V("RISE", "him"), jaw = tk(s, [[he, 0.7], [he + 0.9, 0.7], [he + 1.3, 1], [he + 1.6, 0.93]]), b = up ? sandBody("above", { x: 540, y: p.y, k: 660, t, rim: "right", sack: false, head: { jaw, sand: 1, sandTo: 705 } }) : null;
  return `<g transform="translate(${cam[1].toFixed(1)} ${cam[2].toFixed(1)}) scale(${cam[0].toFixed(4)})">` + R.back + (b ? b.back : "") + R.mid + m.svg + R.between + e.svg + R.front + (b ? b.mid + b.front : "") + R.light + "</g>"; }

// ============================== forehead to forehead (26, 27) ==============================
// the mother's shadow on headboard and pillows, behind the children: cool violet-grey, a head in three-quarter profile (bun, nose, chin) and one shoulder; u 0..1 she comes in from the left and bends down
const MOMSHADOW = (u) => { const e = ease(u); if (e <= 0) return ""; const k = 415, X = lerp(-470, 408, e), Y = lerp(360, 500, e), rr = lerp(-10, 9, e), P = (g) => { const q = (a, b) => `${SM.n(a * k * (1 + g))} ${SM.n(b * k * (1 + g * 0.6))}`;
    return `M${q(-0.1, -0.5)}C${q(0.16, -0.53)} ${q(0.35, -0.4)} ${q(0.38, -0.16)}C${q(0.385, -0.1)} ${q(0.375, -0.07)} ${q(0.395, -0.02)}L${q(0.46, 0.1)}Q${q(0.47, 0.135)} ${q(0.4, 0.14)}Q${q(0.425, 0.19)} ${q(0.39, 0.215)}Q${q(0.42, 0.26)} ${q(0.385, 0.29)}Q${q(0.4, 0.4)} ${q(0.29, 0.44)}Q${q(0.16, 0.45)} ${q(0.08, 0.38)}C${q(0.08, 0.5)} ${q(0.1, 0.56)} ${q(0.2, 0.62)}C${q(0.5, 0.72)} ${q(0.72, 0.9)} ${q(0.84, 1.3)}L${q(1.0, 2.6)}L${q(-1.8, 2.6)}L${q(-1.5, 1.2)}C${q(-1.2, 0.86)} ${q(-0.75, 0.74)} ${q(-0.4, 0.62)}C${q(-0.3, 0.56)} ${q(-0.29, 0.46)} ${q(-0.32, 0.34)}C${q(-0.34, 0.33)} ${q(-0.35, 0.31)} ${q(-0.36, 0.29)}C${q(-0.52, 0.4)} ${q(-0.7, 0.28)} ${q(-0.7, 0.1)}C${q(-0.7, -0.06)} ${q(-0.54, -0.14)} ${q(-0.43, -0.07)}C${q(-0.42, -0.32)} ${q(-0.24, -0.49)} ${q(-0.1, -0.5)}Z`; };
  return `<g fill="#6d6494" style="mix-blend-mode:multiply" transform="translate(${SM.n(X)} ${SM.n(Y)}) rotate(${SM.n(rr)})"><path d="${P(0.035)}" opacity=".35"/><path d="${P(0)}" opacity=".85"/></g>`; };
function FORE(st) { const R = SR.room("FORE", { t: st.t, sun: st.sun, moon: 1 - st.sun, clockTime: 7.17, quilt: { breath: 0.5 + 0.5 * wave(st.t, 0.27) } }), lt = { from: [1150, 300], a: 0.75 * st.sun }, d = duoForeheads({ t: st.t, sq: st.sq, emil: { expr: "quiet", lids: 1, look: st.look, tremble: st.tr, light: lt, rim: st.sun > 0.9 ? null : "right", ...st.emil }, mina: { expr: "blank", lids: 1, look: st.look, tremble: st.tr, light: lt, rim: st.sun > 0.9 ? null : "right", ...st.mina } });
  return shell(st.z ?? 1, [540, 1000], 0, 0, R.back + R.mid + (st.behind ?? "") + d.svg + `<g transform="translate(0 335)">${R.front}</g>` + R.light + SR.sunCreep({ u: st.creep, t: st.t, dark: st.dark ?? 1 }) + (st.over ? st.over(d.at) : "")); }
function S26(t, x) { const s = x.s, u = clamp((s - 0.45) / 2.2); return FORE({ t, z: 1 + 0.05 * ease(s / x.d), creep: u, sun: ease((s - 0.5) / 2), look: tk(s, [[0, [-0.2, 0.3]], [1.5, [-0.2, 0.3]], [1.65, [0.7, -0.2]]]), tr: 0.35 * seg(s, 1.5, 1.8) }); }
function S27(t, x) { const s = x.s, w = x.word("L26", "You") - x.t0, h = clamp((s - w) / 1.25), fl = seg(s, w + 0.1, w + 0.2) * (1 - 0.4 * seg(s, w + 0.9, w + 1.2));
  return FORE({ t, z: 1.05 + 0.03 * ease(s / x.d), creep: 1, sun: 1, look: tk(s, [[0, [0.7, -0.2]], [0.5, [0.7, -0.2]], [0.62, [-0.3, -0.9]], [w, [-0.3, -0.9]], [w + 0.15, [0.4, -0.8]]]), tr: 0.4 + 0.5 * fl, sq: fl, emil: { y: 1010 + 10 * fl }, mina: { y: 960 + 12 * fl, expr: ex(s, [[0, "blank"], [w + 0.08, "strain", 0.15]]) },
    behind: MOMSHADOW(clamp((s - 0.1) / 0.85)), over: (at) => (h > 0 ? motherHand({ x: at.mina.crown[0] - 10, y: at.mina.crown[1] + 30 + 170 * (1 - seg(s, w - 0.05, w + 0.12)) * -1, k: 500, u: lerp(0.06, 0.8, h), t }).svg : "") }); }
function S28(t, x) { const s = x.s, w = x.word("L28", "It's") - x.t0, sm = seg(s, w - 0.3, w + 1.6), off = seg(s, 1.05, 1.5);
  return EMIL({ t, sun: 1, k: 700, y: 1040, z: 1 + 0.06 * ease(s / x.d), at: [540, 960], head: { rim: null, light: { from: [1150, 250], a: 0.8 }, lids: 1, yaw: tk(s, [[0, 2], [w - 0.3, 2], [w + 0.3, 16]]), pitch: tk(s, [[w - 0.3, 0], [w + 0.4, -8]]), roll: tk(s, [[0, 0], [w, 0], [w + 0.6, 4]]), expr: { from: "quiet", to: { name: "peace", ...(sm > 0.5 ? {} : {}) }, u: sm }, look: tk(s, [[0, [0, 0.2]], [w - 0.3, [0, 0.2]], [w - 0.1, [0.7, -0.5]]]), talk: x.talk("L28", t) },
    over: (at) => (off >= 1 ? "" : herHand({ pose: "cover", ang: 212, k: 600, t, at: [862 + 560 * off, 1204 + 260 * off + 4 * wave(t, 0.5)], elbow: [1300 + 560 * off, 1530 + 260 * off], from: [1700, 1900] })) }); }
function S30(t, x) { const s = x.s; return EMIL({ t, sun: 1, k: 700, y: 1040, z: 1.06 + 0.04 * ease(s / x.d), at: [540, 960], head: { rim: null, light: { from: [1150, 250], a: 0.8 }, lids: 1, yaw: 10, pitch: -4, roll: 3, expr: "peace", look: [0.6, -0.4], talk: x.talk("L30", t) } }); }

// ============================== the real morning (29) ==============================
function S29(t, x) { const s = x.s, R = SR.room("MORNING", { t, sun: 1, moon: 0, clockTime: 7.17, quilt: { breath: 0.5 + 0.5 * wave(t, 0.27) } }), lt = { from: [900, 200], a: 0.6 }, mb = motherBody({ ...V("MORNING", "mother"), t, reach: null }), mh = motherHead({ ...mb.at.headAt, expr: "warm", t, seed: 5, light: lt, blink: blinkAt(t, 5) });
  const uA = (q) => clamp((q - x.t0 - 0.72) / 0.42), m = kid("mina", "turnUp", { ...V("MORNING", "mina"), t, u: uA(t), uAt: uA }, { light: lt, lids: tk(s, [[0, 1], [0.12, 1], [0.32, 0.6], [0.4, 0.66], [0.58, 0]]), expr: ex(s, [[0, "relief"], [0.45, "smile", 0.2], [1.08, "smileGoes", 0.6]]), look: tk(s, [[0, [-0.4, -0.5]], [0.6, [-0.4, -0.5]], [0.7, [-0.7, 0.7]], [3, [-0.6, 0.7]]]), talk: x.talk("L29", t) });
  const e = kid("emil", "tucked", { ...V("MORNING", "emil"), t }, { yaw: 24, pitch: -6, roll: -4, light: lt, expr: "peace", lids: 1, look: [0.6, -0.4] });
  return shell(1 + 0.05 * ease(s / x.d), [560, 1100], 0, 0, R.back + mb.back + mh.back + mb.front + mh.front + mb.hands + R.mid + m.svg + m.hands + e.svg + R.front + R.light); }

const SHOTS = { 16: S16, 17: S17, 18: S18, 19: S19, 20: S20, 21: S21, 22: S22, 23: S23, 24: S24, 25: S25, 26: S26, 27: S27, 28: S28, 29: S29, 30: S30, 31: S31 };
export const HAS = Object.keys(SHOTS).map(Number);
export function draw(shot, t, x) { return SHOTS[shot](t, x); }
