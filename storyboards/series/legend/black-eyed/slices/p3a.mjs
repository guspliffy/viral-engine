// Black-Eyed Children, slice p3a: shots 27-28 (69.10-74.70). The door swings wide, the lamps go out one by one, June takes a small hand in the dark and runs for the closet.
// Spec: SHOT-SPEC-P3.md shots 27, 28. Nothing here is chosen by the builder: poses, cameras and times are the spec's, the staging's or timing.json's.
import * as K from "../kit.mjs";
import { sib, drawSib, KS } from "../../../../../tools/svg2d/lib/folklore/stock/siblings.mjs";
import { actor, play } from "../../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { reachTo } from "../../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { turnTo } from "../../../../../tools/svg2d/lib/folklore/stock/turn.mjs";
import { live } from "../../../../../tools/svg2d/lib/folklore/stock/life.mjs";
import { drawLayered } from "../../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
const { BW, LB, BP, BE } = K;

const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u)), sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const eo = (u) => { u = clamp(u); return 1 - (1 - u) * (1 - u); };
const lerp = (a, b, u) => a + (b - a) * u;
const F30 = 1 / 30;
const pxHH = (p, at) => [(p[0] - at.x) / at.k, (at.y - p[1]) / at.k];

// ---- cameras (spec; the staging has the same ones)
const V27 = { C: [640, 84, 128], yaw: 175, pitch: 0, F: 2000, cx: 540, cy: 960, cut: [] };
const V28A = { C: [640, 92, 124], yaw: 180, pitch: 0, F: 1600, cx: 620, cy: 960, cut: [] };
const V28B = { C: [640, 92, 78], yaw: 180, pitch: 0, F: 4000, cx: 800, cy: 200, cut: [] };
const V28C = { C: [470, 96, 118], yaw: 0, pitch: 0, F: 1100, cx: 540, cy: 960, cut: [] };

// presets: ONE object per setting (the kit caches them); the actors are cached too
const AC = new Map();
const actorOf = (who, mood, dir, white = 0) => { const key = who + mood + dir + white; if (!AC.has(key)) AC.set(key, actor(who === "june" ? K.june(mood, { white }) : K.sam(mood), { dir })); return AC.get(key); };
const jun = (mood = "dark") => K.june(mood, { white: 1 }), sam = (mood = "dark") => K.sam(mood);

// the hall of the dark part: door wide, heap, moon
const HALL = (o = {}) => ({ max: 0.3, room: true, ...o });
const T = (x, id, i = 0) => x.TIM.cues[id][i];

// ================================================================ SHOT 27
// lamps: each one flickers once (a dip, 2 f of dark), then goes out in 2 f at its cue
const lamp = (t, tc) => { const d = t - tc; return d < -0.26 ? 1 : d < -0.2 ? 0.35 : d < -0.12 ? 1 : d < -0.08 ? 0.5 : d < 0 ? 1 : 1 - clamp(d / (2 * F30)); };
const step6 = (t, tc, a, b) => lerp(a, b, sm((t - tc) / (6 * F30)));

const LIVE27 = new Map();
const ptsAt = (who, A, pose) => BP.ptsOf(who === "june" ? jun("dark") : sam("dark"), pose, A);

function draw27(t, x) {
  x.cap("none");
  const u = t - x.t0, doorT = T(x, "door_wide"), l1 = T(x, "lamps_out", 0), l2 = T(x, "lamps_out", 1);
  const v = { ...V27, F: lerp(2000, 1840, sm(u / (x.t1 - x.t0))) };
  const mu = step6(t, l1, 0, 0.33) + step6(t, l2, 0, 0.33);
  LB.mood(["lamp", "dark", mu]);
  const p = (t - doorT) / F30, bounce = p < 14 ? 96 * eo(p / 14) : 96 + 4 * sm((p - 14) / 4), open = p <= 0 ? 0 : bounce;
  const su = clamp((t - doorT) / 1.2) * 0.8, moon = 0.6 * sm((t - doorT) / (x.t1 - doorT));
  const Aj = K.put(v, "june", [330, 104], 180, 0), As = K.put(v, "sam", [350, 74], 180, 0);
  const heads = [[Aj.x - 1.2 * Aj.k, Aj.y - 7.2 * Aj.k, Aj.x + 1.2 * Aj.k, Aj.y - 5 * Aj.k], [As.x - 1.2 * As.k, As.y - 7.2 * As.k, As.x + 1.2 * As.k, As.y - 5 * As.k]];
  const set = K.set(v, t, { hall: HALL({ lamps: [lamp(t, l1), lamp(t, l2), 1], moon, snowIn: su, wind: 1, max: 0.3 }), out: { heap: su }, door: { open, chain: "off" }, heads });
  const J = actorOf("june", "dark", 1, 1), S = actorOf("sam", "dark", 1);
  // flinch: the door hits (doorT + 5 f); each lamp makes them shrink (3 f up, then settle)
  const bump = (tc, w = 3) => { const d = (t - tc) / F30; return d < 0 ? 0 : d < w ? sm(d / w) : 1 - sm((d - w) / 8); };
  const fl = bump(doorT + 5 * F30, 3) + 0.6 * bump(l1, 3) + 0.6 * bump(l2, 3);
  // June: arm out in front of Sam (left arm, the screen-right one from behind), turns to us by the front at 71.10
  const tTurn = 71.1, tArm = doorT + 0.35;
  const jState = (tt) => {
    const f = (b) => ({ ...A_rest(J, tt) });
    let st = A_rest(J, tt);
    st = { ...st, pose: { ...st.pose, pitch: (st.pose.pitch ?? 0) + 5 * fl, head: { ...st.pose.head, nod: (st.pose.head?.nod ?? 0) + 4 * fl }, expr: "fear" } };
    st = reachTo(J, st, "L", () => TG_ARM, { t: tt - tArm, t0: 0, ramp: 0.5, step: false, lean: 4, pose: "open" });
    return st;
  };
  const turn = turnTo(J, A_rest(J, 0), 0, { via: "front", dur: 0.7 });
  const jFn = (tt) => {
    const base = jState(tt), w = tt - tTurn;
    if (w <= 0) return base;
    const r = play(w, turn), arm = base.pose.hands;
    return { pose: { ...r.pose, hands: arm, expr: "fear" }, Y: r.yaw, x: 0 };
  };
  const sFn = (tt) => { const st = A_rest(S, tt); return { ...st, pose: { ...st.pose, pitch: (st.pose.pitch ?? 0) + 6 * fl, expr: "fear" } }; };
  if (!LIVE27.has("j")) LIVE27.set("j", live(jun("dark"), (q) => jFn(q), { seed: 3 }));
  if (!LIVE27.has("s")) LIVE27.set("s", live(sam("dark"), (q) => sFn(q), { seed: 11 }));
  const sj = LIVE27.get("j")(t), ss = LIVE27.get("s")(t);
  const atJ = { x: Aj.x + (sj.x ?? 0) * Aj.k, y: Aj.y, k: Aj.k, yaw: sj.yaw ?? sj.Y, on: "floor" }, atS = { x: As.x + (ss.x ?? 0) * As.k, y: As.y, k: As.k, yaw: ss.yaw ?? ss.Y, on: "floor" };
  const jSvg = drawLayered(jun("dark"), sj.pose, atJ), sSvg = drawLayered(sam("dark"), ss.pose, atS);
  const pj = ptsAt("june", atJ, sj.pose), ps = ptsAt("sam", atS, ss.pose);
  x.face(pj.head[0], pj.head[1], Aj.k * 0.5); x.face(ps.head[0], ps.head[1], As.k * 0.5);
  // breath: both, streaming toward us (beside the head on the side the face points to; June after her turn from the mouth)
  const mouth = (q, k, side) => [q.head[0] + side * 0.45 * k, q.head[1] + 0.3 * k];
  const front = (sj.yaw ?? sj.Y) > -60 && (sj.yaw ?? sj.Y) < 60;
  const bj = front ? BP.breath([pj.head[0], pj.head[1] + 0.35 * Aj.k], 75, Aj.k, t, { start: 69.3, owner: "june" }) : BP.breath(mouth(pj, Aj.k, 1), 60, Aj.k, t, { start: 69.3, owner: "june" });
  const bs = BP.breath(mouth(ps, As.k, -1), 120, As.k, t, { start: 69.3 + 23 / 30, owner: "sam" });
  const ins = [{ svg: sSvg, foot: [As.x, As.y], z: As.z }, { svg: jSvg, foot: [Aj.x, Aj.y], z: Aj.z }].sort((a, b) => b.z - a.z);
  return K.frame(v, t, { set, inside: ins, la: 0.5, breath: bj + bs });
}
const YB = { june: K.put(V27, "june", [330, 104], 180, 0).yaw, sam: K.put(V27, "sam", [350, 74], 180, 0).yaw };
const A_rest = (A, t) => ({ ...A.rest(t), Y: A === actorOf("june", "dark", 1, 1) ? YB.june : YB.sam });
// June's arm target in hh from her own frame (fixed from the opening camera): in front of Sam's chest
const TG_ARM = (() => {
  const v = V27, Aj = K.put(v, "june", [330, 104], 180, 0), As = K.put(v, "sam", [350, 74], 180, 0);
  return pxHH([As.x + (Aj.x - As.x) * 0.1, As.y - 3.6 * As.k], Aj);
})();

// ================================================================ SHOT 28
const GREY = "#05071a";
function draw28(t, x) {
  const cut = x.cut?.[0] ?? 74.15, black0 = T(x, "lamps_out", 2), blackEnd = 73.2;
  if (t >= cut) return draw28C(t, x);
  if (t >= blackEnd) return draw28B(t, x);
  x.cap(t < black0 ? 420 : "none");
  return draw28A(t, x);
}

// the hall in the dark with nobody in it
function emptyDark(v, t, x, extra = {}) {
  LB.mood(["lamp", "dark", 1]);
  return K.frame(v, t, { hall: HALL({ lamps: [0, 0, 0], moon: 1, snowIn: 0.8, wind: 1, ...(extra.hall ?? {}) }), out: { heap: 1 }, door: { open: 100, chain: "off" }, la: 0.5, ...(extra.slots ?? {}) });
}

function draw28A(t, x) {
  const u = t - x.t0, v = { ...V28A, F: lerp(1600, 1760, sm(u / (T(x, "lamps_out", 2) - x.t0))) };
  const black0 = T(x, "lamps_out", 2), mix = sm((t - black0) / (2 * F30));
  LB.mood(["lamp", "dark", 0.66]);
  const Aj = K.put(v, "june", [500, 112], 0, 0), As = K.put(v, "sam", [430, 70], 0, 0);
  const J = actorOf("june", "dark", 1, 1), S = actorOf("sam", "dark", 1);
  const YW = -22, s = sib("takeRun", J, S, t - black0 + 2.0, { dark: 2.0, yaw: YW });
  const mouth = x.talk("L21", t);
  const sj = { ...s.J, pose: { ...s.J.pose, expr: { state: "talk", talk: mouth, fear: 1 } } }, s2 = { ...s, J: sj };
  const at = { x: Aj.x - s2.J.x * Aj.k + SHIFT28A(v, x), y: Aj.y, k: Aj.k };
  const svg = drawSib(jun("dark"), sam("dark"), s2, at);
  const pJ = BP.ptsOf(jun("dark"), sj.pose, { x: at.x + sj.x * at.k, y: at.y, k: at.k, yaw: sj.yaw });
  const pS = BP.ptsOf(sam("dark"), s.S.pose, { x: at.x + s.S.x * at.k * KS, y: at.y, k: at.k * KS, yaw: s.S.yaw });
  x.face(pJ.head[0], pJ.head[1], Aj.k * 0.5); x.face(pS.head[0], pS.head[1], Aj.k * KS * 0.5);
  if (process.env.P3A_DBG) console.error("28A", t.toFixed(2), "Jhead", pJ.head.map(Math.round), "Shead", pS.head.map(Math.round), "k", Math.round(Aj.k), "Jx", s.J.x, "Sx", s.S.x, "Y", s.J.yaw, s.S.yaw, "hand", s.pts.hand, s.pts.reach);
  const dir = (Math.cos((sj.yaw ?? 0) * Math.PI / 180) > 0 ? 70 : 110);
  const breath = BP.breath(pJ.mouth ?? [pJ.head[0], pJ.head[1] + 0.3 * Aj.k], dir, Aj.k, t, { start: 71.55, owner: "june" }) + BP.breath(pS.mouth ?? [pS.head[0], pS.head[1] + 0.3 * Aj.k * KS], dir, Aj.k * KS, t, { start: 71.55 + 23 / 30, owner: "sam" });
  const set = K.set(v, t, { hall: HALL({ lamps: [0, 0, 1 - mix], moon: 0.6 + 0.4 * mix, snowIn: 0.8, wind: 1 }), out: { heap: 1 }, door: { open: 100, chain: "off" } });
  const ins = [{ svg, foot: [Aj.x, Aj.y], z: Aj.z }];
  const live28 = K.frame(v, t, { set, inside: ins, la: 0.5, breath: x.talk("L21", t) > 0.05 ? "" : breath });
  if (mix <= 0) return live28;
  // BLACK: the frame goes to #05071a in 2 f; only the open door far away stays, a dim rectangle (the empty hall at .12)
  const bg = `<rect width="1080" height="1920" fill="${GREY}"/><g opacity="${(0.12 * mix).toFixed(3)}">${emptyDark(v, t, x)}</g>`;
  return bg + `<g opacity="${(1 - mix).toFixed(3)}">${live28}</g>`;
}

// shift so June's head lands at x 293 at the cut (constant: nothing slides)
const SH = new Map();
function SHIFT28A(v, x) {
  if (SH.has('a')) return SH.get('a');
  const v0 = { ...V28A }, Aj = K.put(v0, 'june', [500, 112], 0, 0), s = sib('takeRun', actorOf('june', 'dark', 1, 1), actorOf('sam', 'dark', 1), x.t0 - T(x, 'lamps_out', 2) + 2.0, { dark: 2.0, yaw: -22 });
  const p = BP.ptsOf(jun('dark'), s.J.pose, { x: Aj.x - s.J.x * Aj.k + s.J.x * Aj.k, y: Aj.y, k: Aj.k, yaw: s.J.yaw });
  SH.set('a', 150 - p.head[0]); return SH.get('a');
}

// 28B: June's hand from the elbow down, open, white; a small dim hand comes in from the right edge, takes two fingers; she runs
function draw28B(t, x) {
  x.cap("none");
  const hIn = T(x, "hand_in_hand"), run = 73.55, tj = 74.15;
  const run0 = clamp((t - run) / 0.3), runU = sm(run0);
  const cm = clamp((t - run) / (tj - run));
  const v0 = { ...V28B, C: [lerp(640, 700, sm(cm)), 92, 78] };
  const shk = clamp((t - run) / 0.1) * 14, v = { ...v0, cx: v0.cx + shk * Math.sin(t * 2 * Math.PI * 4), cy: v0.cy + shk * Math.cos(t * 2 * Math.PI * 4 + 1) };
  LB.mood(["lamp", "dark", 1]);
  const J = actorOf("june", "dark", 1, 1), S = actorOf("sam", "dark", 1);
  // her pose: the takeRun hold at its gap, so the white hand is stretched back, open
  const s = sib("takeRun", J, S, 2.0, { dark: 2.0, yaw: -22 });
  const k = 780, goal = [320, 1150], offX = -2600 * runU, offY = -700 * runU;    // both hands jerk left and up out of the frame
  const side = Object.keys(s.J.pose.hands).find((q) => s.J.pose.hands[q]?.at) ?? "L";
  const p0 = BP.ptsOf(jun("dark"), s.J.pose, { x: s.J.x * k, y: 0, k, yaw: s.J.yaw }), g0 = p0["hand" + side];
  const at = { x: goal[0] - g0[0] + offX, y: goal[1] - g0[1] + offY, k };
  const jp = { ...s.J.pose, hands: { ...s.J.pose.hands } };
  // fingers close 4 f after the small hand does
  const closeT = hIn + 4 * F30;
  if (t >= closeT) jp.hands[side] = { ...jp.hands[side], pose: "hold" };
  const sj = { ...s.J, pose: jp, x: s.J.x };
  const jAt = { x: at.x + sj.x * k, y: at.y, k, yaw: sj.yaw, on: "floor" };
  const jSvg0 = drawLayered(jun("dark"), jp, jAt);
  const pJ = BP.ptsOf(jun("dark"), jp, { x: at.x + sj.x * k, y: at.y, k, yaw: sj.yaw });
  const grip = [pJ["hand" + side][0], pJ["hand" + side][1]];
  // only the forearm and the hand: the body behind the elbow is cut away (it moves with the hands)
  const cid = LB.uid("p3aclip"), ex = pJ["elb" + side][0] - 0.12 * k, jSvg = `<clipPath id="${cid}"><rect x="${ex.toFixed(1)}" y="-3000" width="8000" height="9000"/></clipPath><g clip-path="url(#${cid})">${jSvg0}</g>`;
  if (process.env.P3A_DBG) console.error("28B", t.toFixed(2), "grip", grip.map(Math.round), "elb", pJ["elb" + side].map(Math.round), "side", side);
  // the small dim hand: from the right edge, 9 f, closes round two fingers at hand_in_hand
  const arrive = hIn, comeU = sm((t - (arrive - 9 * F30)) / (9 * F30)), curl = lerp(0.25, 0.85, sm((t - arrive) / (4 * F30)));
  const from = [1260, grip[1] + 120], gx = grip[0] + 0.05 * k, gy = grip[1] + 0.02 * k;
  const pos = [lerp(from[0], gx, comeU) + offX, lerp(from[1], gy, comeU) + offY];
  const hand = t >= arrive - 9 * F30 ? BE.drawBek("girl", { only: "hand", dim: 1, dimHand: 0.1, snow: 0, frost: 0, hand: { ang: 190, curl, arm: 2, side: 1 } }, { x: pos[0], y: pos[1], k: 0.9 * k }).svg : "";
  const set = K.set(v, t, { hall: HALL({ lamps: [0, 0, 0], moon: 1, snowIn: 0.8, wind: 1 }), out: { heap: 1 }, door: { open: 100, chain: "off" } });
  return K.frame(v, t, { set, inside: [{ svg: jSvg, foot: [at.x, at.y], nocast: true }], la: 0.5, front: hand });
}

// 28C: the closet door at the hall's end, from outside; June's braid tip slips in, the door shuts
function draw28C(t, x) {
  x.cap("none");
  const v = V28C, shutT = T(x, "closet_shut");
  LB.mood(["lamp", "dark", 1]);
  const closet = 0.7 * (1 - sm((t - 74.15) / (shutT - 74.15)));
  const set = K.set(v, t, { hall: HALL({ lamps: [0, 0, 0], moon: 1, snowIn: 0.8, wind: 1, closet }), out: { heap: 1 }, door: { open: 100, chain: "off" } });
  // the tip of June's braid: a few px slipping into the gap at 74.18-74.28
  const dp = set.S.at.closetDoor, bu = sm((t - 74.18) / 0.1) * (1 - sm((t - 74.26) / 0.04)), hair = K.june("dark").colours?.hair ?? "#5a3a22";
  const br = bu > 0 ? `<g transform="translate(${(dp.x - 40 * dp.s * (1 - bu)).toFixed(1)},${(dp.y + 20 * dp.s).toFixed(1)}) rotate(-8)"><path d="M0,0q${(-14 * dp.s).toFixed(1)},${(2 * dp.s).toFixed(1)} ${(-30 * dp.s).toFixed(1)},${(-2 * dp.s).toFixed(1)}q${(2 * dp.s).toFixed(1)},${(6 * dp.s).toFixed(1)} ${(30 * dp.s).toFixed(1)},${(3 * dp.s).toFixed(1)}z" fill="${hair}"/></g>` : "";
  return K.frame(v, t, { set, inside: [], la: 0.5, front: br });
}

export const shots = [{ shot: 27, draw: draw27 }, { shot: 28, draw: draw28 }];
