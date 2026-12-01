// Design sheet for lib/legend-mano.mjs (MN): "La Mano Peluda" (Mexico). One still per second; t = 0 is FRAME 0 (F1).
//   node tools/svg2d/render.mjs tools/svg2d/scenes/mano-sheet.mjs /tmp/mano.mp4 --stills 0,1,2,...,27 --dir <dir>
// Opening (director, 1 Dec: no cut away from the threat before 10 s; it all stays in the bedroom):
//   0 frame 0, under the bed (0-2 s) · 1 punch-in under the foot (2-4) · 2 it climbs his bed leg (4-6.5) · 3 Valeria awake, the lump at
//   her feet (6.5-8.5) · 4 the fingertip touches the sock (8.5-10.5)
// Story: 5 the name (fingers drum the tile) · 6 the thief's hand (it rises on its wrist) · 7 feet under the blanket (she tucks in, the cat
//   dives) · 8 Tomi sprawled · 9 tk tk under his bed · 10 she holds her breath · 11 it senses her (rehook ~25 s) · 12 she flips his
//   blanket · 13 it feels the blanket, slides back · 14 relief · 15 the cat at the door · 16 the lump crawls · 17 HELD MOMENT
// Design cells: 18 Valeria turnaround · 19 Valeria acting heads · 20 Tomi turnaround + poses · 21 the cat · 22 the hand poses ·
//   23-26 the room in each light state (candle / moon / door / all) · 27 frame 0 late (t = 2.4) · 28 Valeria's body poses ·
//   29-37 one hand pose per frame (walk drum rise climb reach feel retreat sense rest) · t >= 100: frame 0 at t - 100 (the strip)
import * as MN from "../lib/legend-mano.mjs";
import { attachedArm } from "../lib/limbs.mjs";
import { mix } from "../lib/legend.mjs";

export const W = 1080, H = 1920, FPS = 30, DUR = 38;
export const SHOTS = ["frame 0: it walks to his foot", "punch-in: under the foot", "it climbs the bed leg", "Valeria awake, the lump", "fingertip on the sock",
  "the name: fingers drum", "a thief's hand", "feet under the blanket", "her little brother didn't", "tk... tk...", "she holds her breath", "it senses her",
  "she flips his blanket", "it feels, slides back", "safe", "the cat at the door", "the lump crawls", "HELD MOMENT",
  "Valeria turnaround", "Valeria acting", "Tomi turnaround + poses", "the cat", "the hand: poses", "light: candle", "light: moon", "light: door", "light: all", "frame 0 (late)", "Valeria: body poses",
  "hand: walk", "hand: drum", "hand: rise", "hand: climb", "hand: reach", "hand: feel", "hand: retreat", "hand: sense", "hand: rest"];
const R = MN.ROOM, U = MN.UNDER, clamp = (u) => Math.min(1, Math.max(0, u)), lerp = (a, b, u) => a + (b - a) * u, ease = (u) => u * u * (3 - 2 * u);

// ---------------------------------------------------------------- the opening, under the bed
// FRAME 0: the hand walks out from under Valeria's bed (where we are) toward Tomi's hanging foot in the striped sock; its long moon shadow
export function frame0(t, o = {}) {
  // v2 (Fable R1 #2): the camera under TOMI's bed looks out; his sock hangs near, top left; the hand comes across the moon stripe
  // toward us in front-3/4, fingers fanned, the whole bandaged stump in frame; candle fill on the fingers from the right
  MN.mood({ candle: 0.75, moon: 1 });
  const s = MN.underOut(t, { twitch: Math.max(0, Math.sin(t * 5.5 - 1)) * clamp(t / 0.3), ...o });
  const u = clamp(t / 2.5), H0 = o.H ?? {}, X = (H0.X ?? 0.2) - u * 0.02, Z = (H0.Z ?? 0.77) + u * 0.06;
  const h = MN.hand(0, 0, 1, { pose: "walk", walk: t * 0.9, world: { P: s.P, X, Z, heading: (H0.hd ?? 46) + u * 4, scale: H0.sc ?? 1.15 }, pitch: H0.pitch ?? -12, spread: H0.spread ?? 14, rim: 1, rimSide: [1, -0.4], rimCol: "#c9783a", t, cast: { sy: 0.45, skew: -0.3, op: 0.3 } });
  return MN.frame(s.back + s.floor + s.light + h.cast + h.shadow + h.svg + s.tomi + s.front);
}
function punchIn(t) {
  MN.mood({ candle: 0.75, moon: 1 });
  const s = MN.underBed(t, { cam: U.punch, fringe: 0.3, twitch: 0.4 + 0.4 * Math.sin(t * 4) });
  const h = MN.hand(0, 0, 1, { pose: "sense", world: { P: s.P, X: 0.44, Z: 0.79, heading: 150 }, rim: 0.8, rimSide: [0.2, -1], t, cast: { sy: 1.6, skew: 0.2, op: 0.4 } });
  return MN.frame(s.back + s.floor + s.light + s.tomi + h.cast + h.shadow + h.svg + s.front);
}
function climb(t) {
  MN.mood({ candle: 0.75, moon: 1 });
  const s = MN.underBed(t, { cam: { x: 0.58, y: 0.24, z: 0.4, f: 1450, h0: 1060, pitch: -6 }, fringe: 0.5, lift: 0.4, liftX: 0.6, twitch: 0.2 });   // v2 (Fable R1 #7): in close, the hand 45 % of the width
  const BL = U.bedLeg, legZ = -s.P(BL.X, 0.15, BL.Z).z * 100, h = MN.hand(0, 0, 1, { pose: "climb", world: { P: s.P, X: BL.X - 0.01, Y: 0.16 + 0.02 * Math.sin(t * 2), Z: BL.Z - 0.05, heading: 160 }, yaw: 0, rim: 1.4, rimSide: [-1, -0.5], rimCol: "#e8a050", t, split: undefined, end: 0.6 });
  return MN.frame(s.back + s.floor + s.light + s.tomi + h.shadow + h.svg);
}
// the sock close: Tomi's foot in the striped sock, the index fingertip reaching up to touch it (candle from the left)
function sockTouch(t, o = {}) {
  MN.mood({ candle: 0.95, moon: 0.7 });
  const s = MN.underBed(t, { cam: U.sock, fringe: 0.3, twitch: o.twitch ?? (0.5 + 0.5 * Math.sin(t * 7)), props: [] });
  let X = 0.4, Z = 0.8;
  const mk = (X2, Y2) => MN.hand(0, 0, 1, { pose: "reach", reach: 1, curl: [0, 0.5, 0.6, 0.7, 0.3], world: { P: s.P, X: X2, Y: Y2, Z, heading: 172 }, pitch: 34, rim: 1, rimSide: [-1, -0.6], rimCol: MN.LIGHT.CANDLE, t, split: undefined });
  let Y = 0.13, h = mk(X, Y);
  const tgt = s.foot.sockAt(o.at ?? 0.55), tip = h.tips[0], sc = s.P(X, Y, Z).s;   // aim: the index fingertip on the sock's top
  X += (tgt.x - tip.x) / sc; Y -= (tgt.y - tip.y) / sc; h = mk(X, Y);
  return MN.frame(s.back + s.floor + s.light + s.tomi + h.shadow + h.svg);
}
function drum(t) {
  MN.mood({ candle: 0.6, moon: 1 });
  const s = MN.underBed(t, { cam: { ...U.floor, h0: 1100 }, props: [["marble", 0.5, 0.58]], foot: 0 });   // v2 (Fable R1 #8): framed lower, the tiles fill the bottom
  const h = MN.hand(0, 0, 1, { pose: "drum", drum: t * 1.6, world: { P: s.P, X: 0.36, Z: 0.5, heading: 200 }, rim: 1, rimSide: [0.2, -1], t, cast: { sy: 1.4, skew: 0.1, op: 0.45 } });
  return MN.frame(s.back + s.floor + s.light + s.tomi + h.cast + h.shadow + h.svg);
}
function thief(t) {
  MN.mood({ candle: 0.5, moon: 1 });
  const s = MN.underBed(t, { cam: U.hero, foot: 0, props: [["dust", 0.2, 0.55, 0.03, 4]] });
  const h = MN.hand(0, 0, 1, { pose: "rise", world: { P: s.P, X: 0.3, Z: 0.5, heading: 180 }, bristle: 0.6, rim: 1, rimSide: [0, -1], t, end: 1, cast: { sy: 1.3, skew: 0, op: 0.4 } });
  return MN.frame(s.back + s.floor + s.light + s.tomi + h.cast + h.shadow + h.svg);
}
function ticTic(t) {
  MN.mood({ candle: 0.55, moon: 1 });
  const s = MN.underBed(t, { cam: { ...U.cam, z: U.cam.z + 0.3, f: 1350, h0: 1180, pitch: 10 }, lift: 0.55 + 0.25 * Math.sin(t * 3), liftX: 0.62, glint: 0.9, fringe: 0.8 });
  return MN.frame(s.back + s.floor + s.light + s.tomi + s.front);
}
// it senses her: it stops in the stripe and turns its fingers toward Valeria's bed (toward us, under her bed)
function sense(t) {
  MN.mood({ candle: 0.6, moon: 1 });
  // v2 (Fable R1 #7): in close, front-3/4, the index lifted toward us (toward her bed)
  const s = MN.underBed(t, { cam: { x: 0.5, y: 0.26, z: -0.06, f: 1500, h0: 1000, pitch: 18 }, fringe: 0.2 });
  const h = MN.hand(0, 0, 1, { pose: "sense", from: "walk", amt: 0.85 + 0.15 * Math.sin(t * 2), reach: 1, world: { P: s.P, X: 0.5, Z: 0.4, heading: -48, scale: 1.15 }, pitch: 8, spread: 6, bristle: 0.8, rim: 1, rimSide: [0.1, -1], t, cast: { sy: 1.2, skew: 0.1, op: 0.35 } });
  return MN.frame(s.back + s.floor + s.light + s.tomi + h.cast + h.shadow + h.svg + s.front);
}

// ---------------------------------------------------------------- the room
const cV = (R.bedV.x0 + R.bedV.x1) / 2, cT = (R.bedT.x0 + R.bedT.x1) / 2;
const FOLDS = {   // 4-6 drawn folds per blanket (Fable R1 #4): from the body mound out to the edges, and the hem's turn
  V: [[cV - 0.36, 4.5, cV - 0.22, 4.95, 0.03], [cV + 0.38, 4.4, cV + 0.24, 4.85, -0.03], [cV - 0.3, 5.3, cV - 0.18, 5.5, 0.02], [cV + 0.36, 5.2, cV + 0.25, 5.45, -0.02], [cV - 0.1, 4.2, cV + 0.05, 4.4, 0.02]],
  Vback: [[cV - 0.36, 4.6, cV - 0.22, 5.1, 0.03], [cV + 0.36, 4.6, cV + 0.22, 5.1, -0.03], [cV - 0.3, 5.3, cV - 0.2, 5.5, 0.02], [cV + 0.3, 5.3, cV + 0.2, 5.5, -0.02], [cV - 0.02, 4.3, cV - 0.02, 4.6, 0.015]],
  T: [[cT - 0.38, 4.7, cT - 0.24, 5.1, 0.03], [cT + 0.38, 4.5, cT + 0.22, 4.9, -0.03], [cT - 0.3, 5.3, cT - 0.18, 5.48, 0.02], [cT + 0.34, 5.25, cT + 0.22, 5.45, -0.02], [cT + 0.05, 4.2, cT - 0.08, 4.45, 0.02], [cT - 0.15, 4.35, cT - 0.3, 4.55, -0.02]],
};
const blanketV = (cam, t, o = {}) => MN.cloth(cam, { x0: R.bedV.x0 - 0.04, x1: R.bedV.x1 + 0.04, z0: R.bedV.z0 + 0.02, z1: o.z1 ?? 5.56, y: R.top + 0.04, bumps: MN.valeriaBumps(o), colAt: MN.sarapeCol(0.98, 1.45), fringe: o.fringe ?? 0.3, fringeCol: "#e6d4ac", nx: o.nx ?? 110, nz: o.nz ?? 170, relief: o.relief ?? 1.0, soft: o.soft,
  folds: o.folds ?? (o.onBack ? FOLDS.Vback : FOLDS.V) }, t);
const blanketT = (cam, t, o = {}) => { const B = { x0: R.bedT.x0 - 0.04, x1: R.bedT.x1 + 0.04, z0: R.bedT.z0 + 0.02, z1: o.z1 ?? 5.5 }, cl = MN.cloth(cam, { ...B, y: R.top + 0.04, bumps: [...MN.tomiBumps(o), ...(o.extra ?? [])], colAt: MN.dinoCol(0.98, 1.4), fringe: 0.3, hemCol: "#e8d8a0", relief: o.relief ?? 0.9, hlK: 0.45, nx: o.nx ?? 110, nz: o.nz ?? 160, soft: o.soft, folds: o.folds ?? FOLDS.T }, t); cl.svg += MN.dinoPrint(cam, cl.top, B.x0, B.x1, B.z0, B.z1 - 0.1, t); return cl; };
// Valeria's head on the pillow (lying on her side, facing the gap), the braid across the pillow
function valeriaInBed(r, t, o = {}) {
  const cx = (R.bedV.x0 + R.bedV.x1) / 2, p = r.P(cx + (o.onBack ? 0 : 0.03), R.top + 0.15, 5.66), k = p.s / 100;
  const head = { who: "V", turn: o.onBack ? 0 : 0.7, tilt: o.onBack ? 0 : -6, lookX: o.lookX ?? 0.6, lookY: o.lookY ?? 0, blink: o.blink ?? 0, fear: o.fear ?? 0, hold: o.hold ?? 0, breath: o.breath ?? 0, relief: o.relief ?? 0, talk: o.talk ?? 0, t, braid: { ang: o.onBack ? -60 : -110, len: 24, sway: 0 } };
  let s = `<ellipse cx="${p.x}" cy="${p.y + 2 * k}" rx="${11 * k}" ry="${7 * k}" fill="#0a0818" opacity="0.35" filter="url(#mBlur8)"/>`;   // her head sinks into the pillow
  s += MN.kidHead(p.x, p.y, k, head);
  return s;
}
// a bent arm: upper arm shoulder -> elbow (a sleeve tube), forearm + hand elbow -> wrist (attachedArm), so the elbow can fold
function bentArm(sh, el, wr, k, sleeve, skin, pose = "open") {
  const w = 6.2 * k, RR = 6, up = `M${sh.x},${sh.y} L${el.x},${el.y}`;
  return `<path d="${up}" stroke="#1a1328" stroke-width="${w + 4}" stroke-linecap="round"/><path d="${up}" stroke="${sleeve}" stroke-width="${w}" stroke-linecap="round"/>`
    + `<g transform="scale(${1 / RR})">${attachedArm({ root: { x: el.x * RR, y: el.y * RR }, hand: { x: wr.x * RR, y: wr.y * RR }, scale: 5.4 * k / 176 * RR, sleeve, skin, pose, W: W * RR, H: H * RR })}</g>`;
}
function tomiInBed(r, t, o = {}) {
  const cx = (R.bedT.x0 + R.bedT.x1) / 2, p = r.P(cx - 0.02, R.top + 0.14, 5.68), k = p.s / 100;
  let s = `<ellipse cx="${p.x}" cy="${p.y + 2 * k}" rx="${11 * k}" ry="${7 * k}" fill="#0a0818" opacity="0.35" filter="url(#mBlur8)"/>`;
  // v2 (Fable R1 #12): the arm thrown up on the pillow, the elbow bent ~90 degrees, his hand by his head
  const sh = r.P(cx + 0.15, R.top + 0.12, 5.44), el = r.P(cx + 0.24, R.top + 0.17, 5.7), wr = r.P(cx + 0.09, R.top + 0.18, 5.82);
  const arm = bentArm(sh, el, wr, k, MN.mul(MN.PAL.shirtT, MN.M.ambC), MN.mul(MN.PAL.skinT, MN.M.ambC));
  s += MN.kidHead(p.x, p.y, k, { who: "T", sleep: 1, tilt: o.tilt ?? 14, turn: 0.15, t });
  return { head: s, arm };
}
export function roomShot(t, o = {}) {
  const cam = o.cam ?? R.cam.wide, r = MN.room(t, { cam });
  const bv = blanketV(cam, t, o.v ?? {}), bt = blanketT(cam, t, o.t ?? {});
  const tom = tomiInBed(r, t, o.tomi ?? {});
  let tomiLeg = "";
  if (o.leg !== false) {   // his foot over the edge of the bed, in the gap
    const kn = r.P(R.bedT.x0 - 0.02, R.top + 0.1, 4.62), kk = kn.s / 100;   // v2: the knee at the mattress edge, the shin hangs off it in front of the drape
    tomiLeg = MN.legFoot(kn.x, kn.y, kk, { sock: 1, twitch: o.twitch ?? 0, flip: 1, rot: 4, foot: 30, len: 28, light: 1 }).svg;
  }
  let lump = "";
  const body = r.back + r.beds.V.back + (o.vhead === false ? "" : valeriaInBed(r, t, o.vh ?? {})) + bv.svg + (o.overV ?? "") + r.beds.V.front
    + r.beds.T.back + tom.head + bt.svg + tom.arm + (o.overT ?? "") + r.beds.T.front + tomiLeg + (o.front ?? "");
  return MN.frame(body + lump);
}
function valeriaAwake(t) { MN.mood({ candle: 0.8, moon: 0.9 }); return roomShot(t, { cam: R.cam.foot, v: { lump: 1, lumpX: -0.92, lumpZ: 4.4, z1: 5.5, breath: 0.5 + 0.5 * Math.sin(t * 2) }, vh: { lookX: 0.8, lookY: 0.2, fear: 0.5 } }); }
function tuck(t) {
  MN.mood({ candle: 0.8, moon: 0.9 });
  const cam = { x: -0.92, y: 1.55, z: 3.4, f: 1900, h0: 640, pitch: 24 }, r = MN.room(0, { cam }), p = r.P(-0.66, R.top + 0.22, 4.28), k = p.s / 100;   // v2: the foot-end long lens
  // the cat dives under her blanket at the foot end: rump, legs and tail still out
  const catSvg = MN.cat(p.x, p.y, k, { pose: "dive", dir: -1, tail: 0.8, t });
  return roomShot(t, { cam, v: { lump: 0.35, tuck: 1 }, vh: { lookX: -0.2, lookY: 0.6, relief: 0.2 }, overV: catSvg });
}
function sprawled(t) { MN.mood({ candle: 0.8, moon: 0.9 }); return roomShot(t, { cam: { x: 0.0, y: 1.25, z: 3.55, f: 1500, h0: 800, pitch: 28, yaw: 22 }, t: { kick: 0.4 }, twitch: 0.5 }); }   // v2 (Fable R1 #12): from the foot-end side, the shin and sock off the mattress edge
function holdBreath(t) {
  // v2 (Fable R1 #4): a close on her face on the pillow, the hem at her chin; face 60 % of the frame width, centred 40 % down
  const cx = (R.bedV.x0 + R.bedV.x1) / 2;
  return held(t, { cam: { x: cx, y: 1.06, z: 5.45, f: 1800, h0: 1420, pitch: 74 }, lump: 0, head: { turn: 0.25, lookX: 1, lookY: 0.4, hold: 1, breath: 1, fear: 0.5 } });
}
function flip(t) {
  // v2 (Fable R1 #5): camera 1.3 m high, 20 degrees down, 1.5 m back from the foot ends, looking up the gap. Valeria sits up out of
  // her blanket (hips under it), her torso leans ~60 degrees out over the gap, her left hand braced on the nightstand, her right arm
  // (elbow a little bent) across the gap, the fist closed on a fold of the dino blanket lifted in an arc over Tomi's sock.
  MN.mood({ candle: 0.85, moon: 0.9 });
  const cam = { x: -0.05, y: 1.3, z: 2.55, f: 2050, h0: 1060, pitch: 20 }, r = MN.room(t, { cam }), T0 = R.top;
  const bv = blanketV(cam, t, { lump: 0, tuck: 1, z1: 5.3 });
  const flap = [{ X: R.bedT.x0 + 0.08, Z: 4.62, rx: 0.12, rz: 0.17, h: 0.06 }], bt = blanketT(cam, t, { extra: flap });
  const tom = tomiInBed(r, t, {});
  const kn = r.P(R.bedT.x0 - 0.02, T0 + 0.1, 4.62), leg = MN.legFoot(kn.x, kn.y, kn.s / 100, { sock: 1, twitch: 0.3, flip: 1, rot: 4, foot: 30, len: 28, light: 1 });
  const pj = MN.mul(MN.PAL.pjV, MN.M.ambC), pjS = MN.mul(MN.PAL.pjVS, MN.M.ambC), skin = MN.mul(MN.PAL.skinV, MN.M.ambC);
  const P = (X, Y, Z) => r.P(X, Y, Z), hipC = [-0.6, T0 + 0.12, 5.2], shC = [-0.2, T0 + 0.43, 4.98];   // hips -> shoulders: ~60 degrees from upright
  const k = P(...shC).s / 100;
  // torso: ribcage + shoulders as one rounded shape (hip L/R, waist, ribcage, shoulder L/R)
  const pts = [[-0.62, T0 + 0.06, 5.07], [-0.5, T0 + 0.2, 5.05], [-0.36, T0 + 0.3, 4.95], [-0.22, T0 + 0.38, 4.88], [-0.15, T0 + 0.46, 4.92], [-0.14, T0 + 0.49, 5.05],
    [-0.24, T0 + 0.47, 5.12], [-0.38, T0 + 0.36, 5.16], [-0.54, T0 + 0.22, 5.24], [-0.66, T0 + 0.1, 5.3]].map((v) => { const p = P(...v); return [p.x, p.y]; });
  const torso = MN.spline(pts, true);
  let her = "";
  // far (left) arm: braced on the nightstand top
  const lSh = P(-0.22, T0 + 0.44, 5.1), lEl = P(-0.3, T0 + 0.22, 5.32), lWr = P(-0.18, R.stand.h + 0.02, 5.66);
  her += bentArm(lSh, lEl, lWr, k * 1.15, pjS, skin, "grip");
  her += `<path d="${torso}" fill="${pj}" stroke="#1a1328" stroke-width="3" stroke-linejoin="round"/>`;
  for (let i = 0; i < 9; i++) { const u = 0.15 + 0.7 * ((i * 0.618) % 1), v = (i * 0.37) % 1, p = P(lerp(-0.56, -0.2, u), lerp(T0 + 0.16, T0 + 0.44, u) + (v - 0.5) * 0.06, lerp(5.2, 5.0, u)); her += `<circle cx="${p.x}" cy="${p.y}" r="${1.6 * k}" fill="${MN.mul(MN.PAL.star, MN.M.ambC)}"/>`; }
  her += `<path d="${MN.spline(pts.slice(5, 10), false)}" stroke="${pjS}" stroke-width="${3 * k}" fill="none" opacity="0.6"/>`;   // the shadow side of the ribcage
  // the head over the near shoulder, looking down at his foot
  const hd = P(-0.08, T0 + 0.56, 4.98);
  her += MN.kidHead(hd.x, hd.y, k * 1.12, { who: "V", turn: 0.7, tilt: 22, lookX: 0.8, lookY: 0.9, hold: 1, breath: 0.6, fear: 0.45, braid: { ang: 10, len: 24, sway: 0.6 }, t });
  // the fold of his blanket, lifted in an arc over the sock, and her right fist closed on it
  const fA = P(R.bedT.x0 + 0.01, T0 + 0.04, 4.46), fB = P(R.bedT.x0 + 0.01, T0 + 0.04, 4.8), fT = P(R.bedT.x0 - 0.06, T0 + 0.2, 4.62), fL = P(R.bedT.x0 - 0.1, T0 + 0.1, 4.62);
  const dc = MN.mul(MN.PAL.dino, MN.M.ambC), dcS = MN.mul(MN.PAL.dinoS, MN.M.ambC);
  const fold = `<path d="M${fA.x},${fA.y} Q${fA.x - 10 * k},${fT.y + 4 * k} ${fT.x},${fT.y} Q${fB.x - 6 * k},${fT.y + 2 * k} ${fB.x},${fB.y} Q${fL.x + 4 * k},${fL.y + 6 * k} ${fA.x},${fA.y} Z" fill="${dc}" stroke="#1a1328" stroke-width="2.4" stroke-linejoin="round"/>`
    + `<path d="M${fT.x},${fT.y} Q${fL.x},${fL.y + 2 * k} ${fA.x + 2 * k},${fA.y - 2 * k}" stroke="${dcS}" stroke-width="${2.2 * k}" fill="none" opacity="0.7"/>`;
  const rSh = P(-0.18, T0 + 0.4, 4.88), rEl = P(0.02, T0 + 0.33, 4.74), rWr = P(R.bedT.x0 - 0.07, T0 + 0.2, 4.63);
  const rArm = bentArm(rSh, rEl, rWr, k * 1.15, pj, skin, "grip");
  return MN.frame(r.back + r.beds.V.back + bv.svg + r.beds.V.front + r.beds.T.back + tom.head + bt.svg + tom.arm + r.beds.T.front + leg.svg + her + fold + rArm);
}
// it feels the covered foot through the blanket, then slides back off the edge (2D close on his blanket's edge, candle-lit)
function feelBack(t) {
  MN.mood({ candle: 0.9, moon: 0.8 });
  const cam = { x: 0.52, y: 1.15, z: 4.05, f: 1500, h0: 900, pitch: 48 }, r = MN.room(t, { cam });
  const flap = [{ X: R.bedT.x0 + 0.05, Z: 4.62, rx: 0.1, rz: 0.16, h: 0.08 }, { X: R.bedT.x0 + 0.11, Z: 4.5, rx: 0.06, rz: 0.11, h: 0.08 }, { X: R.bedT.x0 + 0.11, Z: 4.4, rx: 0.045, rz: 0.04, h: 0.1 }];   // v2: his covered foot (instep + toes) under the palm
  const bt = blanketT(cam, t, { extra: flap, relief: 0.5 });
  const p = r.P(R.bedT.x0 + 0.1, R.top + 0.13, 4.55);
  const h = MN.hand(p.x, p.y, p.s / 100, { pose: "feel", press: 0.5 + 0.5 * Math.sin(t * 3), view: { yaw: 20, pitch: 55 }, yaw: -20, rim: 1, rimSide: [-1, -0.5], rimCol: MN.LIGHT.CANDLE, t, end: 0.8 });
  return MN.frame(r.back + r.beds.T.back + bt.svg + h.shadow + h.svg + r.beds.T.front);
}
function relief(t) {
  // v2 (Fable R1 #4): the held moment's camera, looser; the blanket is smooth again; her face 30 % of the frame width
  const cx = (R.bedV.x0 + R.bedV.x1) / 2;
  return held(t, { cam: { x: cx, y: 1.3, z: 5.0, f: 1700, h0: 1240, pitch: 64 }, lump: 0, head: { relief: 1, blink: 0.85, lookY: -0.3, fear: 0, hold: 0, lookX: 0 } });
}
function lumpCrawl(t) {
  // 5c (v2, Fable R1 #3): the held moment's oblique camera, pulled back: the lump (28 cm, 30 % of the blanket's width) has left her
  // feet and crawls up toward her chin, the first finger ridges just showing; her eyes on it over the hem
  const cx = (R.bedV.x0 + R.bedV.x1) / 2;
  return held(t, { cam: { x: cx, y: 1.5, z: 4.72, f: 1500, h0: 1180, pitch: 58 }, z0: 4.3, fingers: 0.42, lumpDX: 0.0, lumpZ: 4.86 + 0.02 * t, head: { fear: 0.8, lookY: 1, hold: 1 } });
}
// HELD MOMENT: her face on the pillow, the blanket at her chin, candle from the right; under the blanket five ridges reach her chin
export function held(t, o = {}) {
  // v2 (Fable R1 #3): an oblique view from her chest toward her face, so the blanket has relief: the hem curves round her neck
  // over two shoulder mounds, five embossed finger ridges (candle-lit on one side, shadowed on the other) bend the stripes as
  // they reach her chin. Her eyes sit at y ~780, clear of the caption band.
  MN.mood({ candle: 0.95, moon: 0.7 });
  const cx = (R.bedV.x0 + R.bedV.x1) / 2, cam = o.cam ?? { x: cx, y: 1.32, z: 5.08, f: 1900, h0: 1640, pitch: 70 }, r = MN.room(t, { cam });
  const br = 0.5 + 0.5 * Math.sin(t * 1.4), creep = clamp(o.creep ?? (0.7 + 0.1 * t));
  const bv = MN.cloth(cam, { x0: cx - 0.34, x1: cx + 0.34, z0: o.z0 ?? 4.75, z1: 5.635, noEdge: 1, noDrape: 1, hemW: 0.03, hemCol: "#cdbb98", y: R.top + 0.04,
    bumps: MN.valeriaBumps({ onBack: 1, lump: o.lump ?? 1, fingers: o.fingers ?? 1, lumpX: cx + (o.lumpDX ?? 0.03), lumpZ: o.lumpZ ?? lerp(5.06, 5.2, creep), breath: br }), colAt: (u, v) => MN.sarapeCol(0.98, 1.45)(u + 0.15, v + 0.68),
    nx: 210, nz: 200, relief: 1.1, light: { candleK: 1.3 }, folds: [[cx - 0.3, 4.8, cx - 0.2, 5.45, 0.03], [cx + 0.29, 4.8, cx + 0.22, 5.4, -0.03], [cx - 0.12, 4.78, cx - 0.16, 5.0, 0.02], [cx + 0.2, 5.0, cx + 0.12, 5.3, 0.02]] }, t);
  const p = r.P(cx, R.top + 0.13, 5.70), k = p.s / 100;
  let s = r.back + r.beds.V.back;
  s += `<ellipse cx="${p.x}" cy="${p.y + 3 * k}" rx="${12 * k}" ry="${8 * k}" fill="#0a0818" opacity="0.4" filter="url(#mBlur8)"/>`;
  s += MN.kidHead(p.x, p.y, k, { who: "V", turn: 0.05, tilt: 4, lookX: 0.1, lookY: 1, fear: 1, hold: 0.7, breath: 0.6, t, light: { key: [1, 0.1], warm: 1 }, braid: { ang: -120, len: 26, side: 1 }, ...(o.head ?? {}) });
  s += bv.svg;
  return MN.frame(s);
}
function door(t) {
  // the hallway (5e), v2 (Fable R1 #11): a 1.1 m corridor, the camera low (0.35 m) and 1.2 m from the bedroom door, turned so the
  // door stands at 30 degrees to the frame and fills ~55 % of its width: two raised panels, an iron latch, the dark gap under it.
  // One soft lamp pool from off frame (left, down the hall). The cat up on its hind legs, one paw on the wood, meowing.
  MN.mood({ candle: 0, moon: 0.4, door: 0 });
  const XW = 0.55, dz0 = 1.6, dz1 = 2.45, dzm = (dz0 + dz1) / 2, yaw = 60, D = 1.2;
  const c = { x: XW - D * Math.sin(yaw * Math.PI / 180), y: 0.35, z: dzm - D * Math.cos(yaw * Math.PI / 180), f: 900, h0: 1120, pitch: -8, yaw };
  const P = (X, Y, Z) => MN.Pc(c, X, Y, Z), Q = (pts, col, ex = "") => { const q = MN.projClip(c, pts); return q.length > 2 ? `<polygon points="${q.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ")}" fill="${col}" ${ex}/>` : ""; };
  const lampP = [-0.2, 1.1, 2.3], L = (base, X, Y, Z) => { const d = Math.hypot(X - lampP[0], Y - lampP[1], Z - lampP[2]); return mix(MN.mul(base, "#5a5680"), MN.mul(base, "#ffd8a0"), clamp(1.25 / (1 + (d / 0.75) ** 2))); };
  let s = `<rect width="1080" height="1920" fill="${L("#e8d8b8", 0, 1.4, 3)}"/>`;
  for (let i = 0; i < 24; i++) for (let j = 0; j < 7; j++) { const Z0 = -1 + i * 0.25, Y0 = j * 0.4; for (const X of [-XW, XW]) s += Q([[X, Y0, Z0], [X, Y0, Z0 + 0.25], [X, Y0 + 0.4, Z0 + 0.25], [X, Y0 + 0.4, Z0]], L("#e8d8b8", X, Y0 + 0.2, Z0 + 0.12)); }
  s += Q([[-XW, 2.8, 5], [XW, 2.8, 5], [XW, 0, 5], [-XW, 0, 5]], L("#d8c8a8", 0, 1, 5));
  for (let i = 0; i < 28; i++) for (let j = 0; j < 6; j++) { const Z0 = -1 + i * 0.22, X0 = -XW + j * 0.1834, id = i * 7 + j, base = mix("#b8653e", "#8e4a2c", (Math.sin(id * 12.9898) * 43758.5453 % 1 + 1) % 1 * 0.6); s += Q([[X0 + 0.006, 0, Z0 + 0.006], [X0 + 0.177, 0, Z0 + 0.006], [X0 + 0.177, 0, Z0 + 0.214], [X0 + 0.006, 0, Z0 + 0.214]], L(base, X0 + 0.09, 0, Z0 + 0.11)); }
  for (const side of [-1, 1]) for (let i = 0; i < 40; i++) { const Z0 = -1 + i * 0.15, X = side * (XW - 0.001); const q = MN.projClip(c, [[X, 0.15, Z0], [X, 0.15, Z0 + 0.15], [X, 0, Z0 + 0.15], [X, 0, Z0]]); if (q.length === 4 && !(side > 0 && Z0 > dz0 - 0.15 && Z0 < dz1)) s += MN.talavera(q.map(([x, y]) => ({ x, y })), 2000 + i * 3 + side, 1, { amb: L("#ffffff", X, 0.1, Z0) }); }
  // the lamp pool: one soft warm ellipse on the floor and the near wall, from a lamp off frame
  { const a = P(lampP[0] + 0.2, 0, lampP[2] - 0.1); s += `<ellipse cx="${a.x}" cy="${a.y}" rx="${0.6 * a.s}" ry="${0.22 * a.s}" fill="#ffd8a0" opacity="0.28" filter="url(#mBlur8)" style="mix-blend-mode:screen"/>`; }
  // the bedroom door in the right wall: frame, two raised panels, the latch, the dark gap under it, old scratch marks
  const X = XW - 0.002, wood = L("#7a5236", X, 1, dzm), woodS = mix(wood, "#1a1010", 0.25), woodL = mix(wood, "#ffd8a0", 0.18);
  s += Q([[X, 0, dz0 - 0.07], [X, 0, dz1 + 0.07], [X, 2.12, dz1 + 0.07], [X, 2.12, dz0 - 0.07]], L("#5a3a28", X, 1, dzm), `stroke="#1a1328" stroke-width="3"`);
  s += Q([[X - 0.001, 0.012, dz0], [X - 0.001, 0.012, dz1], [X - 0.001, 2.05, dz1], [X - 0.001, 2.05, dz0]], wood, `stroke="#1a1328" stroke-width="3"`);
  for (const [a, b] of [[0.18, 0.95], [1.12, 1.9]]) { s += Q([[X - 0.003, a, dz0 + 0.1], [X - 0.003, a, dz1 - 0.1], [X - 0.003, b, dz1 - 0.1], [X - 0.003, b, dz0 + 0.1]], woodS, `stroke="#1a1328" stroke-width="2"`);
    s += Q([[X - 0.004, a + 0.04, dz0 + 0.14], [X - 0.004, a + 0.04, dz1 - 0.14], [X - 0.004, b - 0.04, dz1 - 0.14], [X - 0.004, b - 0.04, dz0 + 0.14]], woodL); }
  s += Q([[X - 0.001, 0, dz0], [X - 0.001, 0, dz1], [X - 0.001, 0.016, dz1], [X - 0.001, 0.016, dz0]], "#06040e");
  for (let i = 0; i < 7; i++) { const z = dz0 + 0.12 + i * 0.022, a = P(X - 0.005, 0.36, z), b = P(X - 0.005, 0.2, z + 0.012); s += `<path d="M${a.x},${a.y} L${b.x},${b.y}" stroke="#e8d0a8" stroke-width="2" opacity="0.5"/>`; }
  { const kb = P(X - 0.02, 1.0, dz0 + 0.1), k2 = kb.s / 100; s += `<rect x="${kb.x - 1.4 * k2}" y="${kb.y - 6 * k2}" width="${2.8 * k2}" height="${12 * k2}" rx="${1.2 * k2}" fill="#2a2228" stroke="#1a1328" stroke-width="1.5"/><circle cx="${kb.x}" cy="${kb.y}" r="${2.4 * k2}" fill="#3a3238" stroke="#1a1328" stroke-width="1.5"/>`; }
  // the cat: up on its hind legs at the door, one front paw raking the wood, tail up, meowing
  const cp = P(XW - 0.42, 0, dz0 + 0.1), ck = cp.s / 100; s += MN.cat(cp.x, cp.y, ck, { pose: "scratch", dir: 1, tail: 1, meow: 0.6 + 0.4 * Math.sin(t * 2), t, amb: "#e0ccc0" });
  return MN.frame(s);
}

// ---------------------------------------------------------------- design cells
function bg(col = "#2e2c4c") { return `<rect width="1080" height="1920" fill="${col}"/><rect y="1500" width="1080" height="420" fill="#262440"/>`; }
function valeriaTurn(t) {
  MN.mood({ candle: 0.6, moon: 0.7 }); let s = bg();
  ["front", "q", "side", "back"].forEach((v, i) => { s += MN.kidBody(150 + i * 260, 1560, 5.4, { who: "V", view: v, arms: i === 2 ? undefined : [[-19, 70], [19, 70]] }); });
  s += MN.kidHead(540, 470, 26, { who: "V", turn: 0.35, lookX: 0.4, braid: { ang: 95, len: 7, side: 1 }, t });   // v2 (Fable R1 #13): the big head's braid kept short and off the figures
  return MN.frame(s, { grade: 0.2 });
}
function valeriaActing(t) {
  MN.mood({ candle: 0.75, moon: 0.7 }); let s = bg("#2a2846");
  // v2 (Fable R1 #9): six heads that differ at phone size: fear 1.0 (brows up, white over the iris, mouth open), the held breath
  // (cheeks out, lips pressed, eyes hard right), relief (eyes shut, smile), listening (head turned, eyes to the side), the whisper, asleep
  const cells = [{ turn: 0, fear: 1, lookY: 0.2 }, { turn: -0.15, hold: 1, breath: 1, lookX: 1, fear: 0.35 }, { turn: 0.1, relief: 1, blink: 1, tilt: -8 },
    { turn: 0.8, lookX: -1, lookY: -0.3, fear: 0.15, tilt: 10 }, { turn: 0.35, talk: 1, lookX: 0.8 }, { turn: -0.3, sleep: 1, tilt: 14 }];
  cells.forEach((o, i) => { s += MN.kidHead(280 + (i % 2) * 520, 330 + Math.floor(i / 2) * 620, 21, { who: "V", ...o, t: 0.3 }); });
  return MN.frame(s, { grade: 0.2 });
}
function tomiTurn(t) {
  MN.mood({ candle: 0.6, moon: 0.7 }); let s = bg();
  ["front", "q", "side", "back"].forEach((v, i) => { s += MN.kidBody(150 + i * 260, 1100, 5.6, { who: "T", view: v, arms: i === 2 ? undefined : [[-17, 50], [17, 50]] }); });
  s += MN.kidHead(280, 1520, 15, { who: "T", sleep: 1, tilt: 12, turn: 0.2 });
  s += MN.kidHead(800, 1520, 15, { who: "T", turn: -0.3, blink: 0.4, lookX: 0.5, relief: 0.6 });
  const lf = MN.legFoot(540, 1240, 6, { sock: 1, twitch: 1, rot: 4, foot: 32, len: 26 }); s += lf.svg;
  return MN.frame(s, { grade: 0.2 });
}
function catCell(t) {
  MN.mood({ candle: 0.6, moon: 0.8 }); let s = bg();
  [["walk", { walk: 0.3 }], ["stretch", {}], ["meow", { tail: 1 }], ["scratch", { tail: 1, t: 0.2 }], ["curl", {}], ["dive", { tail: 0.8 }]].forEach(([p, o], i) => { s += MN.cat(280 + (i % 2) * 520, 420 + Math.floor(i / 2) * 600, 8, { pose: p, ...o, amb: "#c8c0d8" }); });
  return MN.frame(s, { grade: 0.15 });
}
function handPoses(t) {
  MN.mood({ candle: 0.6, moon: 1 }); let s = bg("#2a2a48");
  const P = [["walk", { walk: 0.25, view: { yaw: -60, pitch: 30 } }], ["drum", { drum: 0.2, view: { yaw: -40, pitch: 35 } }], ["rise", { view: { yaw: 0, pitch: 6 }, bristle: 0.6 }],
    ["climb", { view: { yaw: 0, pitch: 4 } }], ["reach", { reach: 1, view: { yaw: -40, pitch: 20 } }], ["feel", { view: { yaw: 20, pitch: 55 }, press: 0.6 }],
    ["retreat", { view: { yaw: 150, pitch: 25 } }], ["sense", { view: { yaw: -90, pitch: 18 }, bristle: 0.8 }], ["rest", { view: { yaw: -30, pitch: 45 } }]];
  P.forEach(([p, o], i) => { const cx = 190 + (i % 3) * 350, cy = 470 + Math.floor(i / 3) * 560; s += `<rect x="${cx - 170}" y="${cy - 290}" width="340" height="420" rx="6" fill="#34345a"/>`; const h = MN.hand(cx, cy + 60, 8.6, { pose: p, ...o, rim: 0.8, rimSide: [0.4, -1], t: 0.3 }); s += h.shadow + h.svg; });
  return MN.frame(s, { grade: 0.15 });
}
// Valeria's body poses from the brief (Fable R1 #13): tuck (the blanket pulled to her chin), listen, lean (out over the gap), lie back
function valeriaPoses(t) {
  MN.mood({ candle: 0.6, moon: 0.7 }); let s = bg();
  // tuck: both fists at her chin holding the sarape up over her body
  { const x = 280, y = 900, k = 4.6; s += MN.kidBody(x, y, k, { who: "V", view: "front", arms: [[-5, 116], [5, 116]], hands: ["grip", "grip"], head: { lookX: 0.7, fear: 0.6, braid: { ang: -30, len: 22, side: 1 } } });
    const sw = 22 * k, top = y - 112 * k; s += `<path d="M${x - sw},${top + 6 * k} Q${x},${top - 2 * k} ${x + sw},${top + 6 * k} L${x + sw + 6 * k},${y - 18 * k} Q${x},${y - 12 * k} ${x - sw - 6 * k},${y - 18 * k} Z" fill="${MN.mul("#a8403a", MN.M.ambC)}" stroke="#1a1328" stroke-width="2.5"/>`;
    [0.18, 0.3, 0.55, 0.7].forEach((u, i) => { const yy = top + 6 * k + u * (y - 24 * k - top); s += `<path d="M${x - sw - u * 6 * k},${yy} Q${x},${yy - 6 * k} ${x + sw + u * 6 * k},${yy}" stroke="${MN.mul(["#e6d4ac", "#cf9440", "#2f7a74", "#e6d4ac"][i], MN.M.ambC)}" stroke-width="${2.6 * k}" fill="none"/>`; });
    for (const dx of [-5, 5]) s += `<circle cx="${x + dx * k}" cy="${top + 4 * k}" r="${2.6 * k}" fill="${MN.mul(MN.PAL.skinV, MN.M.ambC)}" stroke="#1a1328" stroke-width="2"/>`; }
  // listen: head turned, a hand cupped by her ear, the other at her chest
  s += MN.kidBody(810, 900, 4.6, { who: "V", view: "q", arms: [[16, 128], [-6, 100]], head: { turn: 0.8, lookX: 1, lookY: 0.2, fear: 0.3 } });
  // lean: from the hips, ~45 degrees forward, the near arm reaching out
  s += `<g transform="rotate(26 170 1830)">${MN.kidBody(170, 1830, 4.4, { who: "V", view: "side", arms: [[34, 112], [30, 108]], hands: ["grip", "grip"], head: { turn: 0.9, lookX: 1, lookY: 0.6, hold: 1, breath: 1 } })}</g>`;
  // lie back: flat on her back, eyes shut, relief
  s += `<rect x="470" y="1655" width="590" height="40" rx="14" fill="${MN.mul("#d8d0c0", MN.M.ambC)}" stroke="#1a1328" stroke-width="2"/>`;
  s += `<g transform="rotate(-90 1040 1650)">${MN.kidBody(1040, 1650, 3.3, { who: "V", view: "front", arms: [[-14, 96], [14, 96]], head: { relief: 1, blink: 1 } })}</g>`;
  return MN.frame(s, { grade: 0.2 });
}
// one hand pose per frame, the hand 60-70 % of the width (Fable R1 #13)
const HPOSE = [["walk", { walk: 0.25, view: { yaw: -40, pitch: 22 } }], ["drum", { drum: 0.2, view: { yaw: -40, pitch: 35 } }], ["rise", { view: { yaw: 0, pitch: 6 }, bristle: 0.6 }],
  ["climb", { view: { yaw: 0, pitch: 4 } }], ["reach", { reach: 1, view: { yaw: -40, pitch: 20 } }], ["feel", { view: { yaw: 20, pitch: 55 }, press: 0.6 }],
  ["retreat", { view: { yaw: 150, pitch: 25 } }], ["sense", { view: { yaw: -70, pitch: 18 }, bristle: 0.8 }], ["rest", { view: { yaw: -30, pitch: 45 } }]];
function handPose(i) {
  MN.mood({ candle: 0.6, moon: 1 }); const [p, o] = HPOSE[i];
  let s = `<rect width="1080" height="1920" fill="#34345a"/><rect y="1180" width="1080" height="740" fill="#2a2a48"/>`;
  const h = MN.hand(540, p === "climb" ? 1300 : 1180, p === "climb" || p === "sense" ? 40 : 31, { pose: p, ...o, rim: 0.9, rimSide: [0.4, -1], t: 0.3, end: 0.6 }); s += h.shadow + h.svg;
  return MN.frame(s, { grade: 0.12 });
}
function lightState(t, m) { MN.mood(m); return roomShot(t, { cam: R.cam.wide, v: { lump: 1 }, vh: { lookX: 0.6 } }); }

export function draw(t) {
  MN.resetIds();
  if (t >= 100) return frame0(t - 100);   // the frame-0 strip: --stills 100,100.083,... (12 fps over 0-2.5 s)
  const k = Math.floor(t + 1e-6), u = t - k;
  switch (k) {
    case 0: return frame0(u * 1.0);
    case 1: return punchIn(t);
    case 2: return climb(t);
    case 3: return valeriaAwake(t);
    case 4: return sockTouch(t);
    case 5: return drum(t);
    case 6: return thief(t);
    case 7: return tuck(t);
    case 8: return sprawled(t);
    case 9: return ticTic(t);
    case 10: return holdBreath(t);
    case 11: return sense(t);
    case 12: return flip(t);
    case 13: return feelBack(t);
    case 14: return relief(t);
    case 15: return door(t);
    case 16: return lumpCrawl(t);
    case 17: return held(t);
    case 18: return valeriaTurn(t);
    case 19: return valeriaActing(t);
    case 20: return tomiTurn(t);
    case 21: return catCell(t);
    case 22: return handPoses(t);
    case 23: return lightState(t, { candle: 1, moon: 0, door: 0 });
    case 24: return lightState(t, { candle: 0, moon: 1, door: 0 });
    case 25: return lightState(t, { candle: 0.15, moon: 0.2, door: 1 });
    case 26: return lightState(t, { candle: 0.8, moon: 1, door: 0.6 });
    case 27: return frame0(2.4);
    case 28: return valeriaPoses(t);
    default: return k >= 29 && k <= 37 ? handPose(k - 29) : frame0(2.4);
  }
}
