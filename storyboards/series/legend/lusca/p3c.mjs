// The Lusca, slice p3c: shot 29 (A F-KNEEL / B F-EYES: Papa kneels to him, "Then it's holding you, too.", the knife comes out), 30 (F-CUT: the water runs, the rope is cut, the boy clings),
// 31 (F-FINGERS3: the boy's fist round Papa's fingers, opened one finger at a time, then Papa is gone).
// All three: the boy LEFT, Papa RIGHT at HOLD, the Lusca's arm holds Papa's ankle all the time (ankleGrip, one continuous clock t - 62.1 from shot 28). The knife is Papa's RIGHT hand's (holdProp), drawn in extra.front.
import * as LU from "../../../../tools/svg2d/lib/legend-lusca-look.mjs";
import * as LP from "../../../../tools/svg2d/lib/legend-lusca-plan.mjs";
import * as K from "../../../../tools/svg2d/lib/folklore/cast/lusca.mjs";
import { scene, peel } from "../../../../tools/svg2d/lib/legend-lusca-scene-flat.mjs";
import { knife } from "../../../../tools/svg2d/lib/legend-lusca-boat.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { actor } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { live } from "../../../../tools/svg2d/lib/folklore/stock/life.mjs";
import { reachTo, holdProp } from "../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import * as BM from "../../../../tools/svg2d/lib/folklore/stock/boat-moves.mjs";
const { clamp, lerp } = LU, sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, TAU = 2 * Math.PI;
const BOY = preset("boy-fisher", { owner: "boy" }), PAPA = preset("papa-fisher", { owner: "papa" });
const aB = (d) => actor(BOY, { dir: d }), aP = (d) => actor(PAPA, { dir: d });
const who = (person, f) => ({ person, state: f });
const H = LP.PLACES.HOLD;
const toHH = (at, p) => [(p[0] - at.x) / at.k, (at.y - p[1]) / at.k];
let CUR = null, KIT = null;   // ctx + kit of the frame being drawn (the live() wrappers are built once outside draw)
const T29 = 67.1, T30 = 70.8, T31 = 73.1;
const KNIFE_OUT = 70.2, KNIFE_DROP = 72.2;

// ---- the pieces both shots share
// geometry of the frame: feet, k, and where Papa and the boy stand (x offsets in k, from the HOLD point); the boy stands braced, Papa kneels on the near knee
const GEO = { A: { pa: -0.4, boy: -1.9, hy: 2.35 }, B: { pa: -0.5, boy: -2.55, hy: 2.55 }, C: { pa: -0.6, boy: -2.95, hy: 1.8 } };
const geo = (c, key) => { const [px, py] = c.feet(H), k = c.k([...H, 0]), g = GEO[key]; return { px, py, k, x: px + g.pa * k, bx: px + g.boy * k, hand: (tt) => [px + (g.pa - 1.0) * k, py - g.hy * k] }; };
const rawKnee = (c, u, key, tPapa, o = {}) => {   // Papa's raw state at shot-local u (kneelTo; the left hand is held by the boy)
  const g = geo(c, key), s = BM.kneelTo(aP(-1), Math.max(0, u), { k: g.k, x: g.x, y: g.py, yaw: -35, hand: () => g.hand(u), expr: "calm", dur: 1.4, t0: o.t0 ?? 0 });
  return s;
};
// the ankle arm: the same clock in all three shots (continues shot 28's u + 3 at 65.1)
function ankleArm(c, t, pull) {
  const [px, py] = c.feet(H), k = c.k([...H, 0]), seg = c.ankle("papa", [px, py]);
  const g = K.ankleGrip(t - 62.1, { seg, path: c.armPath(seg.a, { k: 1.12 * k }), k: 1.12 * k, shadow: true, seed: 5, t0: -2, pull, owner: "lusca.ankle", trace: "none" });
  const L = c.ankleLayers(g, seg.a, 1.3 * k); return { mid: L.mid, over: L.over };
}
// the knife drawn from Papa's right hand's own grip (pose.knife 0 = the sheath is empty); after the drop it falls straight down, turning
function knifeSvg(c, t, pa) {
  if (t < KNIFE_OUT || !pa) return "";
  const k = pa.at.k, hp = holdProp(PAPA, { ...pa.pose, wet: 0 }, pa.at, "R", { ...knife(k / 25.5), rot0: KROT }), g = (x, y, r) => knife(k / 25.5).draw(x, y, r);
  const rot = 155 + 14 * sm((t - 71.30) / 0.12) * (t < 71.6 ? 1 : 0.5);   // world angle: the blade points down and away to the right, never toward the boy
  if (t < KNIFE_DROP) return g(hp.x, hp.y, rot);
  const d = t - KNIFE_DROP, fall = 2400 * d * d, spin = 70 * d;
  return d > 0.9 ? "" : g(hp.x + 30 * d, hp.y + fall, rot + spin);
}
const KROT = 240;   // blade down and away to the right (knife(k) has the blade up at rot 0; turn: true, the grip turns with the hand)

// ================================================================================================ shot 29 (67.10-70.80)
// kneel 67.10-68.50 (arm held all the way); 68.50 eyes on the small hands; 68.70 "Then it's holding you, too." ("you" 69.6 to his eyes); 69.75 the boy shakes his head once; 70.15 eyes to the rope;
// 70.20-70.60 the right hand comes up with the knife; 70.60 the boy sees it
const papa29raw = (c, u, key) => {
  const t = T29 + u, s = rawKnee(c, u, key);
  const g = geo(c, key), at = s.at, kn = sm((t - KNIFE_OUT) / 0.4);
  const look = sm((t - 68.5) / 0.15) * (1 - sm((t - 69.5) / 0.2)) * 0.6 + sm((t - 70.1) / 0.1) * 0.6;
  const talk = KIT.talk("L16", t), sad = sm((t - 69.55) / 0.12) * (1 - sm((t - 69.95) / 0.15));
  s.pose = { ...s.pose, expr: { state: t < 68.5 ? "calm" : sad > 0.5 ? "smile" : "tender", talk, look: -look }, knife: t >= KNIFE_OUT ? 0 : 1 };
  const nod = -3 * sm((t - 69.5) / 0.25);   // (the kneel's own tilt is already at the head/neck limit: only eyes go down, the head lifts a little to his eyes at 'you')
  s.pose.head = { ...(s.pose.head ?? {}), nod: (s.pose.head?.nod ?? 0) + nod };
  s.pose.breath = clamp(0.4 + 0.4 * Math.sin(TAU * t / 2.1));
  const tgt = (tt) => toHH(at, [lerp(1010, 690, sm((T29 + tt - 70.2) / 0.4)), lerp(1500, 1330, sm((T29 + tt - 70.2) / 0.4))]);
  return kn > 0 ? { ...s, ...reachTo(aP(-1), { ...s, Y: s.Y ?? s.yaw }, "R", tgt, { t: u, t0: KNIFE_OUT - T29 - 0.05, ramp: 0.4, step: false, lean: 0, pose: "hold", reach: 0.97 }) } : s;
};
let KEY29 = "A";
const papa29 = live(PAPA, (u) => papa29raw(CUR, u, KEY29), { seed: 3, amount: 0.5, pin: ["L", "R"] });
const boy29 = live(BOY, (u) => {
  const c = CUR, g = geo(c, KEY29), t = T29 + u, pa = rawKnee(c, u, KEY29);
  const lean = 0.3 + 0.7 * (1 - sm((u - 0.15) / 0.9));   // he stops pulling and stands braced
  const s = BM.pullArm(aB(1), Math.max(0, u) + 0.05, { k: g.k * 1.01, x: g.bx, y: g.py + 0.05 * g.k, yaw: 60, grab: () => pa.forearm.at(0.72), grab2: () => pa.forearm.at(0.98), lean, slip: 0, slipAt: 99, from: 0.05, step: false });
  const see = sm((t - 70.55) / 0.15), shake = Math.sin(TAU * (t - 69.75) / 0.5) * (t > 69.75 && t < 70.25 ? 1 : 0);
  s.pose = { ...s.pose, expr: { state: see > 0.5 ? "fear" : "tearful", look: -0.5 * (1 - see) + 0.5 * see }, breath: clamp(0.5 + 0.5 * Math.sin(TAU * t / 0.8)) };
  s.pose.head = { ...(s.pose.head ?? {}), yaw: (s.pose.head?.yaw ?? 0) + 14 * shake + 10 * see, nod: (s.pose.head?.nod ?? 0) + 6 * see };
  return s;
}, { seed: 7, amount: 0.5, pin: ["L", "R"], listen: [{ at: 68.65 - T29, to: 70.13 - T29, toward: 60, beats: [69.6 - T29] }] });
function shot29(t, x) {
  const u = t - x.t0; KIT = x; KEY29 = x.fr === "B" ? "B" : "A";
  return scene(x, t, {
    boy: who(BOY, (c) => { CUR = c; return boy29(u); }),
    papa: who(PAPA, (c) => { CUR = c; return papa29(u); }),
    lusca: (c) => ankleArm(c, t, 0.3),
    extra: (c) => ({ front: knifeSvg(c, t, c.pic.papa) }),
  });
}

// ================================================================================================ shot 30 (70.80-73.10)
// 70.90 breath in (the kit's water sinks and runs); 71.10 Papa pulled back 6 deg; 71.30-71.42 one pull of the knife, the rope parts at 71.40 (the board's rope: the stub on his loop, the long end on Papa's wrist);
// 71.60 "No!"; 71.75-72.10 both hands round Papa's left hand; 72.20 the knife is dropped; 72.33 "Don't let go!"
const papa30raw = (c, u) => {
  const t = T30 + u, s = rawKnee(c, 9, "C"), g = geo(c, "C"), at = s.at;
  s.pose = { ...s.pose, knife: 0 };
  const back = sm((t - 71.1) / 0.25);
  s.pose.pitch = (s.pose.pitch ?? 0) - 6 * back;
  const toBoy = sm((t - 71.55) / 0.3);
  s.pose.expr = { state: "tender", look: -0.6 * toBoy };
  s.pose.head = { ...(s.pose.head ?? {}), nod: (s.pose.head?.nod ?? 0) };
  s.pose.breath = clamp(0.4 + 0.4 * Math.sin(TAU * t / 1.4));
  // the right hand: the blade is held up at (690, 1330), laid on the rope at (500, 1190) by 71.25, one pull to the right 71.30-71.42, then it hangs at the rope and opens at 72.2
  const lay = sm((t - 70.95) / 0.3), pull = sm((t - 71.30) / 0.12), away = sm((t - 71.5) / 0.4);
  const px = lerp(lerp(690, 500, lay), 560, pull), py = lerp(lerp(1330, 1190, lay), 1200, pull);
  const tgt = () => toHH(at, [lerp(px, 760, away), lerp(py, 1300, away)]);
  return { ...s, ...reachTo(aP(-1), { ...s, Y: s.Y ?? s.yaw }, "R", tgt, { t: u, t0: -5, t1: 1e9, ramp: 0.05, step: false, lean: 0, pose: t < KNIFE_DROP ? "hold" : "open", reach: 0.97 }) };
};
const papa30 = live(PAPA, (u) => papa30raw(CUR, u), { seed: 3, amount: 0.4, pin: ["L", "R"] });
const boy30 = live(BOY, (u) => {
  const c = CUR, g = geo(c, "C"), t = T30 + u, pa = rawKnee(c, 9, "C");
  const hug = sm((t - 71.75) / 0.35);
  const s = BM.pullArm(aB(1), 9, { k: g.k * 1.01, x: g.bx, y: g.py + 0.05 * g.k, yaw: 60, grab: () => pa.forearm.at(lerp(0.72, 0.93, hug)), grab2: () => pa.forearm.at(lerp(0.98, 1.0, hug)), lean: 0.8 + 0.2 * hug, slip: 0, slipAt: 99, from: 0.05, step: false });
  const no = clamp(KIT.talk("L17", t)), toPapa = sm((t - 72.3) / 0.2);
  s.pose = { ...s.pose, expr: { state: t > 71.5 ? "scream" : "fear", talk: no, look: 0.4 }, breath: clamp(0.6 + 0.4 * Math.sin(TAU * t / 0.6)) };
  s.pose.head = { ...(s.pose.head ?? {}), nod: (s.pose.head?.nod ?? 0) + 8 * toPapa - 6 * sm((t - 71.5) / 0.1) * (1 - toPapa), yaw: (s.pose.head?.yaw ?? 0) + 6 * toPapa };
  return s;
}, { seed: 7, amount: 0.5, pin: ["L", "R"], listen: [{ at: 71.4 - T30, to: 71.55 - T30, toward: 60, beats: [] }] });
function shot30(t, x) {
  const u = t - x.t0; KIT = x;
  return scene(x, t, {
    shake: 3 + 4 * sm(u / 2.3),
    boy: who(BOY, (c) => { CUR = c; return boy30(u); }),
    papa: who(PAPA, (c) => { CUR = c; return papa30(u); }),
    lusca: (c) => ankleArm(c, t, 0.3),
    extra: (c) => ({ front: knifeSvg(c, t, c.pic.papa) }),
  });
}

// ================================================================================================ shot 31 (73.10-75.70)
// the boy's fist round Papa's fingers; 73.70 / 74.15 / 74.60 lobes 1, 2, 3 are lifted (6 f each); 75.00 Papa's hands slide out to the right in 5 f, the wrist loop and the long rope end after them (75.05-75.25);
// the boy's small hand stays, grabs the empty water twice (75.2, 75.45), then hangs open. Peel moves both hands by `slide`: the boy's pieces are counter-translated so only Papa's go.
const SLIDE = 780;
function shot31(t, x) {
  const u = t - x.t0, st = (a, b) => clamp((t - a) / (b - a));
  const open = [sm(st(73.70, 73.90)), sm(st(74.15, 74.35)), sm(st(74.60, 74.80))];
  const grab = (c0) => Math.exp(-(((t - c0) / 0.07) ** 2));   // a dip of the lobes: the hand closes on the water, opens again
  const dip = clamp(grab(75.2) + grab(75.45));
  const U = open.map((v, j) => (t > 75.1 ? 1 - 0.9 * dip * (j === 2 ? 1 : 1) : v));
  const sl = SLIDE * sm(st(75.0, 75.17)), slLoop = SLIDE * sm(st(75.05, 75.25)) * 1.25;
  const trem = t < 73.55 ? 4 : t < 75.0 ? 1.6 : 0;
  const svg = peel(t, { boy: BOY, papa: PAPA, u: U, slide: sl, tremble: trem });
  // top-level pieces: P, loopP, B, loopB, R (each starts with `<g transform="translate(`)
  const parts = svg.split(/(?=<g transform="translate\()/), tag = (a, dx) => (dx ? `<g transform="translate(${dx.toFixed(1)} 0)">${a}</g>` : a);
  let out = "";
  parts.forEach((p, i) => { out += i === 1 ? tag(p, slLoop * 1.0 - sl) : i === 2 || i === 3 ? tag(p, -0.85 * sl) : p; });
  return scene(x, t, { rope: false, shake: t < 73.55 ? 4 : t < 75.0 ? 2 : 0, boy: null, papa: null, extra: { front: out } });
}

export const shots = [{ shot: 29, draw: shot29 }, { shot: 30, draw: shot30 }, { shot: 31, draw: shot31 }];
