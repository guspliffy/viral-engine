// Black-Eyed Children, slice p3a: shots 27-28 (69.10-74.70). The door swings wide, the lamps go out one by one, June takes a small hand in the dark and runs for the closet.
// Spec: SHOT-SPEC-P3.md shots 27, 28. Nothing here is chosen by the builder: poses, cameras and times are the spec's, the staging's or timing.json's.
import * as K from "../kit.mjs";
import { sib } from "../../../../../tools/svg2d/lib/folklore/stock/siblings.mjs";
import { actor, play } from "../../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { reachTo } from "../../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { turnTo } from "../../../../../tools/svg2d/lib/folklore/stock/turn.mjs";
import { torso } from "../../../../../tools/svg2d/lib/kit/skeleton.mjs";
import { walk } from "../../../../../tools/svg2d/lib/kit/moves.mjs";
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

// THE POOLS: every lamp lights only its own piece of the hall. A dusk falls over the hall (floor, walls, ceiling in 20 cm slices, doors and windows left out) wherever no lit lamp is near:
// the pools are apart from the start and die one by one, from the front door toward us. lv = the three lamp levels.
const LX = [78, 310, 560], WX = [105, 95, 270], SLC = 20;
function dusk(v, lv) {
  const c = BW.camera(v), { Y1, CEIL } = BW.PLAN, xm = v.C[0] - 24; let s = "";
  const q = (pts, a) => { const z = c.poly(pts, 10); return z.length > 2 ? `<path d="M${z.map((e) => e.map((n) => n.toFixed(1)).join(",")).join("L")}Z" fill-opacity="${a.toFixed(3)}"/>` : ""; };
  const dark = (x) => 0.8 * (1 - clamp(lv.reduce((m, l, i) => m + l * Math.exp(-(((x - LX[i]) / WX[i]) ** 2)), 0)));
  s += q([[0, 0, 0], [0, Y1, 0], [0, Y1, CEIL], [0, 0, CEIL]], dark(20));
  for (let x = 0; x < xm; x += SLC) {
    const e = Math.min(x + SLC, xm), a = dark((x + e) / 2); if (a < 0.01) continue;
    s += q([[x, 0, 0], [e, 0, 0], [e, Y1, 0], [x, Y1, 0]], a) + q([[x, 0, CEIL], [e, 0, CEIL], [e, Y1, CEIL], [x, Y1, CEIL]], a) + q([[x, 0, 0], [e, 0, 0], [e, 0, CEIL], [x, 0, CEIL]], a) + q([[x, Y1, 0], [e, Y1, 0], [e, Y1, CEIL], [x, Y1, CEIL]], a);
  }
  return K.light(v, `<g fill="#1b2160" shape-rendering="crispEdges" style="mix-blend-mode:multiply">${s}</g><g fill="#141a52" shape-rendering="crispEdges" opacity=".34">${s}</g>`);
}
const HMOOD = ["lamp", "dark", 0.12];                          // the hall keeps its warm colours as long as a lamp is lit; the dusk makes the dark

function draw27(t, x) {
  x.cap("none");
  const u = t - x.t0, doorT = T(x, "door_wide"), l1 = T(x, "lamps_out", 0), l2 = T(x, "lamps_out", 1);
  const v = { ...V27, F: lerp(2000, 1840, sm(u / (x.t1 - x.t0))) };
  LB.mood(HMOOD);
  const p = (t - doorT) / F30, bounce = p < 14 ? 96 * eo(p / 14) : 96 + 4 * sm((p - 14) / 4), open = p <= 0 ? 0 : bounce;
  const su = clamp((t - doorT) / 1.2) * 0.8, moon = 0.6 * sm((t - l1) / 0.8), lv = [lamp(t, l1), lamp(t, l2), 1];
  const Aj = K.put(v, "june", PJ27, 180, 0), As = K.put(v, "sam", PS27, 180, 0);
  const heads = [[Aj.x - 1.2 * Aj.k, Aj.y - 7.2 * Aj.k, Aj.x + 1.2 * Aj.k, Aj.y - 5 * Aj.k], [As.x - 1.2 * As.k, As.y - 7.2 * As.k, As.x + 1.2 * As.k, As.y - 5 * As.k]];
  const set = K.set(v, t, { hall: HALL({ lamps: lv, moon, snowIn: su, wind: 1, max: 0.3 }), out: { heap: su }, door: { open, chain: "off" }, heads });
  const J = actorOf("june", "lamp", 1, 1), S = actorOf("sam", "lamp", 1);
  // flinch: the door hits (doorT + 5 f); each lamp makes them shrink (3 f up, then settle)
  const bump = (tc, w = 3) => { const d = (t - tc) / F30; return d < 0 ? 0 : d < w ? sm(d / w) : 1 - sm((d - w) / 8); };
  const fl = bump(doorT + 5 * F30, 3) + 0.6 * bump(l1, 3) + 0.6 * bump(l2, 3);
  // June: her RIGHT arm (Sam's side) goes out in front of him, on the door side of both of them: only the hand shows past his far side; she takes it back as she turns to us at 71.10
  const tTurn = 71.1, tArm = doorT + 0.3;
  const jState = (tt) => {
    let st = A_rest(J, tt);
    st = { ...st, pose: { ...st.pose, pitch: (st.pose.pitch ?? 0) + 5 * fl, head: { ...st.pose.head, nod: (st.pose.head?.nod ?? 0) + 4 * fl }, expr: "fear" } };
    return reachTo(J, st, "R", () => TG_ARM, { t: tt, t0: tArm, t1: tTurn + 0.05, ramp: 0.32, step: false, lean: 4, pose: "open", comfort: 1.2 });
  };
  const turn = turnTo(J, A_rest(J, 0), 0, { via: "front", dur: 0.7 });
  const jFn = (tt) => {
    const w = tt - tTurn; if (w <= 0) return jState(tt);
    const r = play(w, turn);
    return { pose: { ...r.pose, expr: "fear" }, Y: r.yaw, x: 0 };
  };
  const sFn = (tt) => { const st = A_rest(S, tt); return { ...st, pose: { ...st.pose, pitch: (st.pose.pitch ?? 0) + 6 * fl, expr: "fear" } }; };
  if (!LIVE27.has("j")) LIVE27.set("j", live(jun("lamp"), (q) => jFn(q), { seed: 3 }));
  if (!LIVE27.has("s")) LIVE27.set("s", live(sam("lamp"), (q) => sFn(q), { seed: 11 }));
  const sj = LIVE27.get("j")(t), ss = LIVE27.get("s")(t);
  const atJ = { x: Aj.x + (sj.x ?? 0) * Aj.k, y: Aj.y, k: Aj.k, yaw: sj.yaw ?? sj.Y, on: "floor" }, atS = { x: As.x + (ss.x ?? 0) * As.k, y: As.y, k: As.k, yaw: ss.yaw ?? ss.Y, on: "floor" };
  const jSvg = drawLayered(jun("lamp"), sj.pose, atJ), sSvg = drawLayered(sam("lamp"), ss.pose, atS);
  const pj = BP.ptsOf(jun("lamp"), sj.pose, atJ), ps = BP.ptsOf(sam("lamp"), ss.pose, atS);
  x.face(pj.head[0], pj.head[1], Aj.k * 0.5); x.face(ps.head[0], ps.head[1], As.k * 0.5);
  if (process.env.P3A_DBG) console.error("27", t.toFixed(2), "J", atJ.x | 0, Aj.k | 0, "S", atS.x | 0, As.k | 0, "tg", TG_ARM, "hR", pj.handR, "sR", pj.sR);
  // breath: they look at the door, so each puff comes out on the far side of the head: drawn behind them, showing beside the hair (June left, Sam right)
  const puff = (q, k, sd, start, owner) => BP.breath([q.head[0] + sd * 0.36 * k, q.head[1] + 0.2 * k], sd > 0 ? -8 : 188, k, t, { start: start * 30, owner });
  const br = puff(pj, Aj.k, -1, 69.35, "june") + puff(ps, As.k, 1, 69.95, "sam");
  const ins = [{ svg: jSvg, foot: [Aj.x, Aj.y] }, { svg: sSvg, foot: [As.x, As.y] }];
  return K.frame(v, t, { set, inside: ins, la: 0.8, afterDoor: dusk(v, lv) + br });
}
const PJ27 = [330, 106], PS27 = [352, 80];
const YB = { june: K.put(V27, "june", PJ27, 180, 0).yaw, sam: K.put(V27, "sam", PS27, 180, 0).yaw };
const A_rest = (A, t) => ({ ...A.rest(t), Y: A === actorOf("june", "lamp", 1, 1) ? YB.june : YB.sam });
// June's hand past Sam's far side, chest high, on the door side (fixed from the opening camera), in hh from her own frame
const TG_ARM = (() => {
  const v = V27, Aj = K.put(v, "june", PJ27, 180, 0), As = K.put(v, "sam", PS27, 180, 0);
  return [...pxHH([As.x + 0.95 * As.k, As.y - 3.05 * As.k], Aj), -0.55];
})();

// ================================================================ SHOT 28
const GREY = "#05071a";
function draw28(t, x) {
  const cut = x.cut?.[0] ?? 74.15, blackEnd = 73.2;
  if (t >= cut) return draw28C(t, x);
  x.cap(420);                                                  // L21 runs until 73.76: her words go on through the black and over the hands
  if (t >= blackEnd) return draw28B(t, x);
  return draw28A(t, x);
}

// the hall in the dark with nobody in it
function emptyDark(v, t, x, extra = {}) {
  LB.mood(["lamp", "dark", 1]);
  return K.frame(v, t, { hall: HALL({ lamps: [0, 0, 0], moon: 1, snowIn: 0.8, wind: 1, ...(extra.hall ?? {}) }), out: { heap: 1 }, door: { open: 100, chain: "off" }, la: 0.5, ...(extra.slots ?? {}) });
}

// 28A: June at the left, already leaning away toward us, her WHITE hand stretched back to him; Sam a step behind at the right, two real steps, his arm straight out: the open hands nearly meet
const SW = { steps: 4, T: 0.62 }, STUNE = { T: SW.T, step: 0.34, bob: 0.02, lean: 5 }, SWALK = (u, A) => walk(Math.max(0, u) + 0.12, { gait: "quiet", steps: SW.steps, tune: STUNE, view: 0 }, A.P);
const noZ = (pose) => { const dz = pose.root[2]; pose.root = [pose.root[0], pose.root[1], 0]; for (const S of ["L", "R"]) { const f = pose.feet[S]; f.ball = [f.ball[0], f.ball[1], f.ball[2] - dz]; const h = pose.hands?.[S]; if (h?.at) { h.at = [h.at[0], h.at[1], h.at[2] - dz]; if (h.elbow) h.elbow = [h.elbow[0], h.elbow[1], h.elbow[2] - dz]; } } return dz; };
// the elbow hangs under the shoulder on the arm's own side, never across the chest: d = [out, down, forward] hh from the shoulder
const elbow = (p, A, S, d) => { const h = p.hands[S], sh = torso(p, A.P)["s" + S], q = S === "L" ? 1 : -1; p.hands = { ...p.hands, [S]: { ...h, elbow: [sh[0] + q * d[0], sh[1] - d[1], sh[2] + d[2]] } }; };
function draw28A(t, x) {
  const black0 = T(x, "lamps_out", 2), u = t - x.t0, D = black0 - x.t0, v = { ...V28A, F: lerp(1400, 1470, sm(u / D)) }, mix = sm((t - black0) / (2 * F30));
  LB.mood(HMOOD);
  const J = actorOf("june", "lamp", 1, 1), S = actorOf("sam", "lamp", 1), go = sm(u / 1.0), e = sm(u / D);
  // Sam: his real way in the hall comes from the walk itself (feet stay planted)
  const pose = SWALK(u, S), dz = noZ(pose), zEnd = SWALK(D, S).root[2];
  const Aj = K.put(v, "june", [500 + 6 * e, 120], 0, 0), As = K.put(v, "sam", [430 - (zEnd - dz) * 21.5, 47], 0, 0);
  const YJ = -24, YS = -14, jr = J.rest(t), talk = x.talk("L21", t);
  const HJ = [lerp(655, 588, go), lerp(1310, 1290, go)], HS = [lerp(770, 742, go), lerp(1480, 1306, go)];      // px: the two open hands
  const jAt = { x: Aj.x - 40 - 30 * e, y: Aj.y, k: Aj.k, yaw: YJ, on: "floor" }, sAt = { x: As.x, y: As.y, k: As.k, yaw: YS, on: "floor" };
  let jp = { ...jr.pose, pitch: 5 + 7 * e, side: -(3 + 5 * e), head: { ...(jr.pose.head ?? {}), yaw: 46, nod: 3, tilt: 3 }, expr: { state: "fear", talk, look: 0.7 } };
  jp = reachTo(J, { pose: jp, Y: YJ, x: 0 }, "L", () => [...pxHH(HJ, jAt), -0.3], { t: 9, t0: 0, step: false, lean: 0, pose: "open", comfort: 1.2, reach: 0.985 }).pose; elbow(jp, J, "L", [0.3, 0.9, -0.2]);
  let sp = { ...pose, cloth: { run: 0, kneel: 0, sit: 0 }, head: { ...(pose.head ?? {}), yaw: -6, nod: -4 }, expr: { state: "fear", look: -0.6 } };
  sp = reachTo(S, { pose: sp, Y: YS, x: 0 }, "R", () => [...pxHH(HS, sAt), 1.6], { t: 9, t0: 0, step: false, lean: 0, pose: "open", comfort: 1.2, reach: 0.985 }).pose; elbow(sp, S, "R", [0.12, 0.7, 0.6]);
  const jSvg = drawLayered(jun("lamp"), jp, jAt), sSvg = drawLayered(sam("lamp"), sp, sAt), pJ = BP.ptsOf(jun("lamp"), jp, jAt), pS = BP.ptsOf(sam("lamp"), sp, sAt);
  x.face(pJ.head[0], pJ.head[1], Aj.k * 0.5); x.face(pS.head[0], pS.head[1], As.k * 0.5);
  if (process.env.P3A_DBG) console.error("28A", t.toFixed(2), "Jh", pJ.head.map(Math.round), Aj.k | 0, "Sh", pS.head.map(Math.round), As.k | 0, "hJ", pJ.handL.map(Math.round), "hS", pS.handR.map(Math.round), "sJ", pJ.sL.map(Math.round), "sS", pS.sR.map(Math.round), "foot", As.y | 0);
  // breath at lip height, sideways, each from its own mouth into the dark between them
  const br = BP.breath([pJ.head[0] + 0.5 * Aj.k, pJ.head[1] + 0.32 * Aj.k], 0, Aj.k * 0.45, t, { start: 71.55 * 30, count: 1, owner: "june" }) + BP.breath([pS.head[0] - 0.42 * As.k, pS.head[1] + 0.32 * As.k], 180, As.k * 0.8, t, { start: 71.9 * 30, count: 1, owner: "sam" });
  const lv = [0, 0, 1 - mix], set = K.set(v, t, { hall: HALL({ lamps: lv, moon: 0.6 + 0.4 * mix, snowIn: 0.8, wind: 1 }), out: { heap: 1 }, door: { open: 100, chain: "off" } });
  const live28 = K.frame(v, t, { set, inside: [{ svg: sSvg, foot: [As.x, As.y] }, { svg: jSvg, foot: [Aj.x, Aj.y] }], la: 0.8, afterDoor: dusk(v, lv), breath: br });
  if (mix <= 0) return live28;
  // BLACK: the frame goes to #05071a in 2 f; only the open door far away stays, a dim rectangle (the empty hall at .12)
  const bg = `<rect width="1080" height="1920" fill="${GREY}"/><g opacity="${(0.12 * mix).toFixed(3)}">${emptyDark(v, t, x)}</g>`;
  return mix >= 1 ? bg : bg + `<g opacity="${(1 - mix).toFixed(3)}">${live28}</g>`;
}

// 28B: June's hand from the elbow down, open, white; a small dim hand comes in from the right edge, takes two fingers; she runs
function draw28B(t, x) {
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
