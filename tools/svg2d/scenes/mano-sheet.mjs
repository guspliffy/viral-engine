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
  "hand: creep (floor walk)", "hand: drum", "hand: rise", "hand: climb (from behind)", "hand: point (reach)", "hand: feel", "hand: retreat", "hand: sense", "hand: rest"];
export const INFO = {};   // the last drawn shot's hand bbox / head points (for the board's caption placement)
const R = MN.ROOM, U = MN.UNDER, clamp = (u) => Math.min(1, Math.max(0, u)), lerp = (a, b, u) => a + (b - a) * u, ease = (u) => u * u * (3 - 2 * u);

// ---------------------------------------------------------------- the opening, under the bed
// FRAME 0: the hand walks out from under Valeria's bed (where we are) toward Tomi's hanging foot in the striped sock; its long moon shadow
// v3 (Fable R2 #1, #2): the camera 0.40 m up under the head end of Tomi's bed, turned along the gap toward his hanging foot and
// looking down 38 degrees; the hand 0.5 m from the lens creeps away from us up the moon stripe toward the sock: the back of the hand
// one broad plate, the fingers side by side, the whole bandaged wrist nearest us. Contact shadows under the planted tips.
export const F0 = { cam: { x: 0, y: 0.4, z: 1.24, f: 1400, h0: 900, pitch: 38, yaw: 180 }, X: -0.085, Z: 0.76, hd: 50, trav: 0.12, sc: 1.42, knee: { X: 0.02, Z: 0.92 }, ankleY: 0.24, stripe: { z0: 0.4, z1: 1.12, zb: 0.7 } };
export function frame0(t, o = {}) {
  MN.mood({ candle: 0.75, moon: 1 });
  const H0 = { ...F0, ...(o.H ?? {}) }, cam = o.cam ?? F0.cam;
  const s = MN.underOut(t, { cam, clean: 1, zMax: 2.4, stripe: H0.stripe, footAng: 62, legAt: "ankle", knee: H0.knee ?? { X: 0.1, Z: 0.93 }, ankleY: H0.ankleY ?? 0.3, footFlip: H0.flip ?? 1, lostSock: H0.lost ?? { X: -0.2, Z: 0.42, dark: 0.5 },
    props: H0.props ?? [["dust", 0.3, 0.3, 0.03, 1], ["crayon", 0.2, 0.5], ["dino", -0.14, 0.34, 0, 2]], twitch: Math.max(0, Math.sin(t * 5.5 - 1)) * clamp(t / 0.3) });
  const tw = o.tw ?? t, hr = H0.hd * Math.PI / 180, sc = H0.sc;
  // o.plant (the film): the travel follows the steps, so no tip slides: o.walkAt(tw) gives the walk phase, the hand moves one measured
  // stride (MN.creepStride(o.gait), cm per cycle) per cycle. Without it (the sheet) the v3 travel stays as designed.
  const wk = o.plant ? o.walkAt(tw) : tw * 1.1, d = o.plant ? wk * MN.creepStride(o.gait) * sc / 100 : H0.trav * (Math.min(tw, 1.8) + 0.1 * Math.max(0, Math.min(tw, 2.5) - 1.8)) / 1.8;
  const X = H0.X + Math.cos(hr) * d, Z = H0.Z + Math.sin(hr) * d;
  const h = MN.hand(0, 0, 1, { pose: "creep", gait: o.gait, walk: wk, lifts: o.lifts, world: { P: s.P, X, Z, heading: H0.hd, scale: sc }, rim: H0.rim ?? 0.9, rimSide: H0.rimSide ?? [0.4, -1], rimCol: "#c9783a", wristRim: false, t, end: 0.8, cast: { sy: -1, skew: 0, op: 0.32 } });
  // contact: a 60 x 18 px shadow under each planted fingertip, on the floor right under it
  let ct = "";
  h.tips.forEach((q) => { if (q.i > 3 || q.S[1] > 1.2) return; const w = [q.S[0] * Math.cos(hr) + q.S[2] * Math.sin(hr), q.S[0] * Math.sin(hr) - q.S[2] * Math.cos(hr)], f = s.P(X + w[0] * sc / 100, 0, Z + w[1] * sc / 100);
    ct += `<ellipse cx="${f.x.toFixed(1)}" cy="${f.y.toFixed(1)}" rx="30" ry="9" fill="#06040e" opacity="${(0.75 * (1 - q.S[1] / 1.4)).toFixed(3)}" filter="url(#mBlur1)"/>`; });
  const cast = `<g transform="translate(-14,26)">${h.cast}</g>`;
  INFO.hand = h.bbox; INFO.tips = h.tips; INFO.foot = s.foot;
  return MN.frame(s.back + s.floor + s.light + cast + ct + h.svg + s.tomi + s.front);
}
// cell 1 (v3, Fable R2 #1): the punch-in, same view as frame 0 and closer: the hand stops under his foot, index and middle lift toward the sock
function punchIn(t) {
  const lf = 0.8 + 0.2 * Math.sin(t * 2.2);
  return frame0(t, { tw: 1.8, H: F0, cam: { ...F0.cam, f: 1600, h0: 780, yaw: 175.5 }, lifts: [lf, 0.85 * lf, 0, 0, 0] });
}
// cell 2 (v3, Fable R2 #3): the climb seen from behind: the back of the hand to us, the fingers UP the post with the tips hooked round
// its sides, the thumb out to one side, the bandaged wrist hanging below with the loose end (the cell-31 silhouette from behind)
export const CLIMB = { cam: { x: 0.6, y: 0.26, z: 0.3, f: 1500, h0: 1060, pitch: 4 }, hd: 80, Y: 0.23, sc: 1.2, yaw: 0 };
export const LIFTOPT = { a: 0.17 };   // R2 3.2: the board raises it to 0.27 for 1a-2b (darkest large area >= luma 28)
export const LIFT = () => `<rect width="1080" height="1920" fill="#4a4262" opacity="${LIFTOPT.a}" style="mix-blend-mode:screen"/>`;   // Sol r1 #41: a readable floor / fringe value in the opening (no near-black bands)
export function climb(t, o = {}) {
  MN.mood({ candle: 0.75, moon: 1 });
  const C0 = { ...CLIMB }, BL = U.bedLeg;
  const s = MN.underBed(t, { cam: o.cam ?? C0.cam, fringe: 0.5, lift: o.lift ?? 0.4, liftX: 0.6, twitch: o.twitch ?? 0.2 });
  const h = MN.hand(0, 0, 1, { pose: "climbB", curl: [0, 1, 2, 3, 4].map((i) => 0.45 * Math.max(0, Math.sin(t * 3.2 + (i % 2) * Math.PI))), world: { P: s.P, X: BL.X + (o.offX ?? 0.045), Y: C0.Y + (o.rise ?? 0) + 0.012 * Math.sin(t * 2), Z: BL.Z - 0.075, heading: C0.hd, scale: C0.sc }, yaw: C0.yaw, rim: 1, rimSide: [-1, -0.4], rimCol: "#bcd2ff", bristle: 0.35, wristRim: false, t, end: 1, endBack: 1 });
  INFO.hand = h.bbox;
  return MN.frame(s.back + s.floor + s.light + s.tomi + h.svg + LIFT());
}
// cell 4 (v3, Fable R2 #4): the sock close: a POINTING hand seen from the back-3/4, 30 degrees above: the index out to the sock,
// the other three curled into one lobe with the thumb folded over them, the whole bandaged wrist in frame, candle rim on the top edge
export const SOCK = { cam: { x: 0.12, y: 0.36, z: 0.2, f: 1450, h0: 900, pitch: 22 }, X: 0.22, Z: 0.66, hd: 25, pitch: 34, roll: 30, sc: 1.25, at: 0.55 };
export function sockTouch(t, o = {}) {
  MN.mood({ candle: 0.95, moon: 0.7 });
  const K = { ...SOCK };
  const s = MN.underBed(t, { cam: o.cam ?? K.cam, fringe: 0.3, twitch: o.twitch ?? (0.5 + 0.5 * Math.sin(t * 7)), footUp: o.footUp ?? 0, props: [] });
  const mk = (X2, Y2) => MN.hand(0, 0, 1, { pose: "point", world: { P: s.P, X: X2, Y: Y2, Z: K.Z, heading: K.hd, scale: K.sc }, pitch: K.pitch, roll: K.roll, rim: 1, rimSide: [0.1, -1], rimCol: "#bcd2ff", bristle: 0.35, wristRim: false, t, end: 0.6 });
  let X = K.X, Y = 0.04, h = mk(X, Y);
  // o.reach (the film): the hand stays where its index meets the sock and the index uncurls to it from the creep (no slide);
  // o.approach (older) slid the whole hand in
  if (s.foot && o.reach != null) { for (let it = 0; it < 3; it++) { const t0 = s.foot.sockAt(o.at ?? K.at), tip = h.tips[0], sc = s.P(X, Y, K.Z).s; X += (t0.x - tip.x) / sc; Y = Math.max(0, Y - (t0.y - tip.y) / sc); h = mk(X, Y); }
    const r = clamp(o.reach); h = MN.hand(0, 0, 1, { pose: "point", from: "creep", amt: r, world: { P: s.P, X, Y: Y * r, Z: K.Z, heading: K.hd, scale: K.sc }, pitch: K.pitch * r, roll: K.roll * r, rim: 1, rimSide: [0.1, -1], rimCol: "#bcd2ff", bristle: 0.35, wristRim: false, t, end: 0.6 }); }
  else if (s.foot) for (let it = 0; it < 3; it++) { const t0 = s.foot.sockAt(o.at ?? K.at), ap = 1 - clamp(o.approach ?? 1), tgt = { x: t0.x - 70 * ap, y: t0.y + 120 * ap }, tip = h.tips[0], sc = s.P(X, Y, K.Z).s; X += (tgt.x - tip.x) / sc; Y = Math.max(0, Y - (tgt.y - tip.y) / sc); h = mk(X, Y); }   // aim: the index tip on the sock
  // draft 1 (director's note): the pointing index must read at once: a cool moon glow behind it, so the dark finger stands out as one
  // clear line from the curled lobe to the sock, and a warm rim along its top edge
  const tp = h.tips[0], ce = h.centre, gx = lerp(tp.x, ce.x, 0.42), gy = lerp(tp.y, ce.y, 0.42), ga = Math.atan2(tp.y - ce.y, tp.x - ce.x) * 180 / Math.PI, gl = Math.hypot(tp.x - ce.x, tp.y - ce.y);
  const glow = `<ellipse cx="${gx.toFixed(1)}" cy="${gy.toFixed(1)}" rx="${(gl * 0.75).toFixed(1)}" ry="${(gl * 0.3).toFixed(1)}" transform="rotate(${ga.toFixed(1)} ${gx.toFixed(1)} ${gy.toFixed(1)})" fill="#8fa6d8" opacity="0.4" style="mix-blend-mode:screen" filter="url(#mBlur20)"/>`;
  INFO.hand = h.bbox;
  const dent = (o.dent ?? 0) > 0.01 ? `<ellipse cx="${tp.x.toFixed(1)}" cy="${(tp.y - 4).toFixed(1)}" rx="9" ry="4" fill="#2a1020" opacity="${(0.5 * o.dent).toFixed(3)}" filter="url(#mBlur1)"/>` : "";   // Sol r1 #22: the knit dents under the nail
  return MN.frame(s.back + s.floor + s.light + s.tomi + h.shadow + h.svg + dent + LIFT());   // Sol r1 #23: no glow following the finger
}
// cell 5 (v3, Fable R2 #1): the name: the creep hand from 38 degrees above, fingertips toward us, drumming the tile one after another
export const DRUM = { cam: { x: 0.3, y: 0.4, z: 0.08, f: 1450, h0: 820, pitch: 38 }, X: 0.36, Z: 0.52, hd: -128, sc: 1.3 };
export function drum(t, o = {}) {
  MN.mood({ candle: 0.6, moon: 1 });
  const D0 = { ...DRUM }, s = MN.underBed(t, { cam: D0.cam, props: [["dust", 0.62, 0.42, 0.03, 2]], foot: 0 });
  const h = MN.hand(0, 0, 1, { pose: "creep", flat: false, bristle: 0.35, drum: o.drum ?? t * 1.6, world: { P: s.P, X: D0.X, Z: D0.Z, heading: D0.hd, scale: D0.sc }, rim: 1, rimSide: [0.3, -1], rimCol: "#bcd2ff", wristRim: false, t, end: 0.8, cast: { sy: -1, skew: 0, op: 0.3 } });
  INFO.hand = h.bbox;
  return MN.frame(s.back + s.floor + s.light + s.tomi + `<g transform="translate(10,22)">${h.cast}</g>` + tipShadows(h, s.P, D0) + h.svg + LIFT());
}
// a 60 x 18 px contact shadow on the floor under each planted fingertip (Fable R2 #2)
export function tipShadows(h, P, H0) {
  const hr = H0.hd * Math.PI / 180; let ct = "";
  h.tips.forEach((q) => { if (q.i > 3 || q.S[1] > 1.2) return; const w = [q.S[0] * Math.cos(hr) + q.S[2] * Math.sin(hr), q.S[0] * Math.sin(hr) - q.S[2] * Math.cos(hr)], f = P(H0.X + w[0] * H0.sc / 100, 0, H0.Z + w[1] * H0.sc / 100);
    ct += `<ellipse cx="${f.x.toFixed(1)}" cy="${f.y.toFixed(1)}" rx="30" ry="9" fill="#06040e" opacity="${(0.75 * (1 - q.S[1] / 1.4)).toFixed(3)}" filter="url(#mBlur1)"/>`; });
  return ct;
}
export function thief(t, o = {}) {
  MN.mood({ candle: 0.5, moon: 1 });
  const s = MN.underBed(t, { cam: o.cam ?? U.hero, foot: 0, props: [["dust", 0.2, 0.55, 0.03, 4]] });
  const h = MN.hand(0, 0, 1, { pose: "rise", from: o.from, amt: o.amt, world: { P: s.P, X: 0.3, Z: 0.5, heading: 180 + 5 * (o.sway ?? 0) }, bristle: o.bristle ?? 0.6, rim: 1, rimSide: [0, -1], t, end: 1, cast: { sy: 1.3, skew: 0, op: 0.4 } });
  INFO.hand = h.bbox; INFO.wrist = h.wrist; INFO.tips = h.tips;
  return MN.frame(s.back + s.floor + s.light + s.tomi + h.cast + h.shadow + h.svg);
}
export function ticTic(t, o = {}) {
  MN.mood({ candle: 0.55, moon: 1 });
  const s = MN.underBed(t, { cam: { ...U.cam, z: U.cam.z + 0.3, f: 1350, h0: 1180, pitch: 10 }, lift: o.lift ?? (0.55 + 0.25 * Math.sin(t * 3)), liftX: 0.62, glint: o.glint ?? 0.9, nailUp: o.nailUp, fringe: 0.8 });
  return MN.frame(s.back + s.floor + s.light + s.tomi + s.front);
}
// it senses her: it stops in the stripe and turns its fingers toward Valeria's bed (toward us, under her bed)
export function sense(t, o = {}) {
  MN.mood({ candle: 0.6, moon: 1 });
  // v3 (Fable R2 #1): from Valeria's mattress, 0.55 m up, looking down 40 degrees: the creep hand stopped, fingertips toward us, the index lifted
  const S0 = { cam: { x: 0.42, y: 0.55, z: -0.02, f: 1800, h0: 640, pitch: 40 }, X: 0.42, Z: 0.5, hd: o.hd ?? -112, sc: 1.3 };
  const s = MN.underBed(t, { cam: S0.cam, fringe: 0.2, props: [["dust", 0.7, 0.3, 0.03, 1], ["crayon", 0.22, 0.38], ["dino", 0.05, 0.72, 0, 2]] }), lf = (0.85 + 0.15 * Math.sin(t * 2)) * (o.lf ?? 1);
  const h = MN.hand(0, 0, 1, { pose: "creep", walk: o.walk, lifts: [1.3 * lf, 0.15 * (o.lf ?? 1), 0, 0, 0], world: { P: s.P, X: S0.X, Z: S0.Z, heading: S0.hd, scale: S0.sc }, rim: 1, rimSide: [0.1, -1], wristRim: false, t, end: 0.8, cast: { sy: -1, skew: 0, op: 0.3 } });
  INFO.hand = h.bbox;
  return MN.frame(s.back + s.floor + s.light + s.tomi + `<g transform="translate(8,22)">${h.cast}</g>` + tipShadows(h, s.P, S0) + h.svg);
}

// ---------------------------------------------------------------- the room
const cx0V = (R.bedV.x0 + R.bedV.x1) / 2, cV = (R.bedV.x0 + R.bedV.x1) / 2, cT = (R.bedT.x0 + R.bedT.x1) / 2;
const FOLDS = {   // 4-6 drawn folds per blanket (Fable R1 #4): from the body mound out to the edges, and the hem's turn
  V: [[cV - 0.36, 4.5, cV - 0.22, 4.95, 0.03], [cV + 0.38, 4.4, cV + 0.24, 4.85, -0.03], [cV - 0.3, 5.3, cV - 0.18, 5.5, 0.02], [cV + 0.36, 5.2, cV + 0.25, 5.45, -0.02], [cV - 0.1, 4.2, cV + 0.05, 4.4, 0.02]],
  Vback: [[cV - 0.36, 4.6, cV - 0.22, 5.1, 0.03], [cV + 0.36, 4.6, cV + 0.22, 5.1, -0.03], [cV - 0.3, 5.3, cV - 0.2, 5.5, 0.02], [cV + 0.3, 5.3, cV + 0.2, 5.5, -0.02], [cV - 0.02, 4.3, cV - 0.02, 4.6, 0.015]],
  T: [[cT - 0.38, 4.7, cT - 0.24, 5.1, 0.03], [cT + 0.38, 4.5, cT + 0.22, 4.9, -0.03], [cT - 0.3, 5.3, cT - 0.18, 5.48, 0.02], [cT + 0.34, 5.25, cT + 0.22, 5.45, -0.02], [cT + 0.05, 4.2, cT - 0.08, 4.45, 0.02], [cT - 0.15, 4.35, cT - 0.3, 4.55, -0.02]],
};
// o.slide (story v2) m: the blanket slides toward the foot end: the top hem comes down and the stripes travel with it
const blanketV = (cam, t, o = {}) => MN.cloth(cam, { x0: R.bedV.x0 - 0.04, x1: R.bedV.x1 + 0.04, z0: R.bedV.z0 + 0.02, z1: (o.z1 ?? 5.56) - (o.slide ?? 0), y: R.top + 0.04, bumps: MN.valeriaBumps(o), colAt: o.slide ? ((f) => (u, v) => f(u, v + (o.slide ?? 0) / 1.45))(MN.sarapeCol(0.98, 1.45)) : MN.sarapeCol(0.98, 1.45), fringe: o.fringe ?? 0.3, fringeCol: "#e6d4ac", nx: o.nx ?? 110, nz: o.nz ?? 170, relief: o.relief ?? 1.0, soft: o.soft,
  folds: o.folds ?? (o.onBack ? FOLDS.Vback : FOLDS.V) }, t);
const blanketT = (cam, t, o = {}) => { const B = { x0: R.bedT.x0 - 0.04, x1: R.bedT.x1 + 0.04, z0: R.bedT.z0 + 0.02, z1: o.z1 ?? 5.5 }, cl = MN.cloth(cam, { ...B, y: R.top + 0.04, bumps: [...MN.tomiBumps(o), ...(o.extra ?? [])], colAt: MN.dinoCol(0.98, 1.4), fringe: 0.3, hemCol: "#e8d8a0", relief: o.relief ?? 0.9, hlK: 0.45, maxDark: 0.25, nx: o.nx ?? 110, nz: o.nz ?? 160, soft: o.soft, folds: o.folds ?? FOLDS.T }, t); cl.svg += MN.dinoPrint(cam, cl.top, B.x0, B.x1, B.z0, B.z1 - 0.1, t); return cl; };
// R2 1.8 (director's fix, 2 Dec): her neck and purple collar are drawn BEHIND the blanket (with her head), and a soft U-dip is cut into the
// blanket's top edge under her chin (a mask on the quilt): 0.3 head wide, its bottom 0.12 head below the chin line plus the collar, with a dark
// edge shade and a light edge following the U below the hem. Only the part of the neck/collar inside the dip shows; the quilt covers the rest.
// CUT is set by the head that is drawn (valeriaInBed / held) and used by quilt(bv, cam, z1, x).
let CUT = null;
function chinCut(p, k, tilt, turn, wm = 1) {
  // R2 1.8 v3 (coordinator, 2 Dec): a shallow soft sag, not a slot: 0.55 head wide (11 k), 0.07 head deep (1.5 k), the sides blend into the hem over
  // 0.15 head (3 k) each side, no vertical walls and no dark outline. Only the neck (a little) and a thin purple collar sliver show in it, with a
  // soft 20 % shadow on the collar under the cloth edge. The sag follows the blanket's top edge (edge = screen samples of it), so it moves with the hem.
  const th = ((clamp((turn ?? 0) * 0.5 + 0.5) * 2) - 1) * 0.72, xc = 7.4 * Math.sin(th) * 0.8;
  const hw = 5.5 * Math.max(0.02, wm), sB = Math.min(3, hw * 0.55), d = 1.5, f = (v) => (v * k).toFixed(2), n1 = (v) => v.toFixed(1);
  const prof = (x) => { const a = Math.abs(x); return a >= hw ? 0 : a <= hw - sB ? d : d * 0.5 * (1 + Math.cos(Math.PI * (a - (hw - sB)) / sB)); };
  const pj = MN.mul(MN.PAL.pjV, MN.M.ambC), pjS = MN.mul(MN.PAL.pjVS, MN.M.ambC), sk = MN.mul(MN.PAL.skinVS, MN.M.ambC);
  const cut = (quiltSvg, edge) => {
    if (wm <= 0.02) return quiltSvg;
    const eY = (x) => { if (x <= edge[0].x) return edge[0].y; for (let i = 1; i < edge.length; i++) if (x <= edge[i].x) return edge[i - 1].y + (edge[i].y - edge[i - 1].y) * (x - edge[i - 1].x) / Math.max(1e-6, edge[i].x - edge[i - 1].x); return edge[edge.length - 1].y; };
    const cx = p.x + xc * k, yc = eY(cx), pts = []; for (let i = 0; i <= 40; i++) { const x = -hw + 2 * hw * i / 40, X = cx + x * k; pts.push([X, eY(X) + prof(x) * k]); }
    const line = pts.map(([X, Y], i) => `${i ? "L" : "M"}${n1(X)},${n1(Y)}`).join(" ");
    const region = `M${n1(pts[0][0])},${n1(pts[0][1] - 3 * k)} ` + pts.map(([X, Y]) => `L${n1(X)},${n1(Y)}`).join(" ") + ` L${n1(pts[40][0])},${n1(pts[40][1] - 3 * k)} Z`;
    const tr = `translate(${n1(cx)},${n1(yc)}) rotate(${(tilt ?? 0).toFixed(1)})`;
    const nTop = Math.max(-0.3, (p.y + 8.1 * k - yc) / k);   // the neck starts under the chin and fades in (a chin shadow), never a flat edge over the face
    const m = `<mask id="mCut" maskUnits="userSpaceOnUse" x="-300" y="-300" width="1700" height="2500"><rect x="-300" y="-300" width="1700" height="2500" fill="#fff"/><path d="${region}" fill="#000" filter="url(#mBlur1)"/></mask>`;
    const grad = `<linearGradient id="mNeckG" gradientUnits="userSpaceOnUse" x1="0" y1="${f(nTop)}" x2="0" y2="${f(nTop + 0.5)}"><stop offset="0" stop-color="${sk}" stop-opacity="0"/><stop offset="1" stop-color="${sk}" stop-opacity="1"/></linearGradient>`;
    const neck = `<path d="M${f(-1.9)},${f(nTop)} L${f(1.9)},${f(nTop)} L${f(2.1)},${f(4)} L${f(-2.1)},${f(4)} Z" fill="url(#mNeckG)"/>`;
    const cT = Math.max(0.76 * d, nTop + 0.35);   // the collar sits under the chin; where the chin is lower than the sag (the far shot) it is clipped away
    const col = `<path d="M${f(-4.6)},${f(cT)} Q${f(0)},${f(cT + 0.12)} ${f(4.6)},${f(cT)} L${f(4.8)},${f(4)} L${f(-4.8)},${f(4)} Z" fill="${pj}"/>`
      + `<path d="M${f(-4.4)},${f(cT + 0.01)} Q${f(0)},${f(cT + 0.13)} ${f(4.4)},${f(cT + 0.01)}" stroke="${pjS}" stroke-width="${f(0.3)}" fill="none" stroke-linecap="round"/>`;
    const inside = `<clipPath id="mCutC"><path d="${region}"/></clipPath><g clip-path="url(#mCutC)"><defs>${grad}</defs><g transform="${tr}">${neck}${col}</g>`
      + `<path d="${line}" stroke="#0e0818" stroke-width="${f(1.4)}" fill="none" opacity="0.2" transform="translate(0,${f(0.7)})" filter="url(#mBlur1)"/></g>`
      + `<path d="${line}" stroke="#ecdcb8" stroke-width="${f(0.16)}" fill="none" opacity="0.3" stroke-linecap="round"/>`;
    return m + `<g mask="url(#mCut)">${quiltSvg}</g>` + inside;
  };
  return { behind: "", cut };
}
const quilt = (bv, cam, z1, xW) => { if (!CUT) return bv.svg; if (!bv.hemA) return bv.svg; const edge = bv.hemA.slice().sort((a, b) => a.x - b.x); return CUT.cut(bv.svg, edge); };
// Valeria's head on the pillow (lying on her side, facing the gap), the braid across the pillow
function valeriaInBed(r, t, o = {}) {
  const cx = (R.bedV.x0 + R.bedV.x1) / 2, p = r.P(cx + (o.onBack ? 0 : 0.03), R.top + 0.15, 5.66), k = p.s / 100;
  const head = { who: "V", turn: o.turn ?? (o.onBack ? 0 : 0.7), tilt: o.tilt ?? (o.onBack ? 0 : -6), lookX: o.lookX ?? 0.6, lookY: o.lookY ?? 0, blink: o.blink ?? 0, fear: o.fear ?? 0, hold: o.hold ?? 0, breath: o.breath ?? 0, relief: o.relief ?? 0, talk: o.talk ?? 0, t, braid: { ang: o.onBack ? -60 : -110, len: 24, sway: 0 } };
  let s = `<ellipse cx="${p.x}" cy="${p.y + 2 * k}" rx="${11 * k}" ry="${7 * k}" fill="#0a0818" opacity="0.35" filter="url(#mBlur8)"/>`;   // her head sinks into the pillow
  CUT = o.noDip ? null : chinCut(p, k, head.tilt, head.turn, o.cutW ?? 1);
  if (CUT) s += CUT.behind;
  s += MN.kidHead(p.x, p.y, k, head); (INFO.heads ??= []).push({ x: p.x, y: p.y, r: 10 * k });
  return s;
}
// a bent arm: upper arm shoulder -> elbow (a sleeve tube), forearm + hand elbow -> wrist (attachedArm), so the elbow can fold
function bentArm(sh, el, wr, k, sleeve, skin, pose = "open") {
  const w = 6.2 * k, RR = 6, up = `M${sh.x},${sh.y} L${el.x},${el.y}`;
  if (pose === "none") { const fa = `M${el.x},${el.y} L${wr.x},${wr.y}`, dx = wr.x - el.x, dy = wr.y - el.y, l = Math.hypot(dx, dy) || 1, cx0 = wr.x - dx / l * w * 0.25, cy0 = wr.y - dy / l * w * 0.25;   // R2 4.3: the forearm sleeve only; the board draws her hand
    return `<path d="${up}" stroke="#1a1328" stroke-width="${w + 4}" stroke-linecap="round"/><path d="${up}" stroke="${sleeve}" stroke-width="${w}" stroke-linecap="round"/><path d="${fa}" stroke="#1a1328" stroke-width="${w + 4}" stroke-linecap="round"/><path d="${fa}" stroke="${sleeve}" stroke-width="${w}" stroke-linecap="round"/><path d="M${(cx0 - dy / l * w * 0.5).toFixed(1)},${(cy0 + dx / l * w * 0.5).toFixed(1)} L${(cx0 + dy / l * w * 0.5).toFixed(1)},${(cy0 - dx / l * w * 0.5).toFixed(1)}" stroke="#8f86d0" stroke-width="${(w * 0.28).toFixed(1)}" opacity="0.8"/>`; }
  return `<path d="${up}" stroke="#1a1328" stroke-width="${w + 4}" stroke-linecap="round"/><path d="${up}" stroke="${sleeve}" stroke-width="${w}" stroke-linecap="round"/>`
    + `<g transform="scale(${1 / RR})">${attachedArm({ root: { x: el.x * RR, y: el.y * RR }, hand: { x: wr.x * RR, y: wr.y * RR }, scale: 5.4 * k / 176 * RR, sleeve, skin, pose, W: W * RR, H: H * RR })}</g>`;
}
// R2 4.3: her hand closing round the far side of his forearm, drawn by the board in 3 stages (c 0..1): the thumb on the near side along the
// sleeve, the fingers' root stubs on the near side and their tips reappearing beyond the far edge (the forearm hides the middle, so they
// "disappear behind" it), the green sleeve visible in the window between thumb and fingers. -> { behind (before his arm), front (after her sleeve) }
function herGrabHand(F0, d, hw, W, Eh, c, kk, skin, cw = 1) {
  const nz = (a) => { const l = Math.hypot(a[0], a[1]) || 1; return [a[0] / l, a[1] / l]; }, n0 = [-d[1], d[0]], sg = ((W[0] - F0[0]) * n0[0] + (W[1] - F0[1]) * n0[1]) >= 0 ? 1 : -1, nr = [n0[0] * sg, n0[1] * sg], ud = nz([W[0] - Eh[0], W[1] - Eh[1]]);
  const pr = Math.max(1.5 * hw, 3.6 * kk), fw = 0.46 * pr, E1 = (x) => x * x * (3 - 2 * x), stg = (a, b) => E1(Math.min(1, Math.max(0, (c - a) / (b - a))));
  const c1 = stg(0, 0.4) * 0.35 + stg(0.3, 0.7) * 0.35 + stg(0.6, 1.0) * 0.3;   // three stages: lay on, half curl, closed
  const pt = (b, ax, ay, bx, by) => [b[0] + ax * bx + ay * by, 0], ink = "#1a1328", sh = (pts, w2) => { const dd = "M" + pts.map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(" L"); return `<path d="${dd}" stroke="${ink}" stroke-width="${(w2 + 3).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="${dd}" stroke="${skin}" stroke-width="${w2.toFixed(1)}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`; };
  const V = (o0, a, b) => [o0[0] + a[0] * b, o0[1] + a[1] * b], A = (...v) => v.reduce((r2, q) => [r2[0] + q[0], r2[1] + q[1]], [0, 0]);
  const Cw = A(V(W, nr, hw * 0.35), V([0, 0], ud, pr * 0.55)), Cf = A(V(F0, nr, hw + 0.45 * pr), V([0, 0], d, -0.15 * pr)), C = [lerp(Cw[0], Cf[0], cw), lerp(Cw[1], Cf[1], cw)], Wn = [C[0] - ud[0] * pr * 0.55, C[1] - ud[1] * pr * 0.55];
  let behind = "", front = `<ellipse cx="${C[0].toFixed(1)}" cy="${C[1].toFixed(1)}" rx="${(pr * 0.95).toFixed(1)}" ry="${(pr * 0.78).toFixed(1)}" transform="rotate(${(Math.atan2(ud[1], ud[0]) * 180 / Math.PI).toFixed(1)} ${C[0].toFixed(1)} ${C[1].toFixed(1)})" fill="${skin}" stroke="${ink}" stroke-width="2.2"/>`;
  const ne = (off) => A(V(F0, d, off), V([0, 0], nr, hw * 0.95)), fe = (off) => A(V(F0, d, off), V([0, 0], nr, -hw * 0.95));
  for (let i = 0; i < 4; i++) {
    const off = -(0.05 + 0.5 * i) * pr, root = A(V(C, d, off * 0.9), V([0, 0], ud, pr * 0.3)), open = A(V(root, ud, pr * 1.35), V([0, 0], d, off * 0.15)), end = A(ne(off), V([0, 0], nr, hw * 0.1 * (1 - c1)));
    const cur = [root[0] + (lerp(open[0], end[0], c1) - root[0]) * 0.5 + nr[0] * 0.15 * pr * c1, root[1] + (lerp(open[1], end[1], c1) - root[1]) * 0.5 + nr[1] * 0.15 * pr * c1];
    front += sh([root, cur, [lerp(open[0], end[0], c1), lerp(open[1], end[1], c1)]], fw);
    if (c1 > 0.3) { const f0 = fe(off), tp = A(f0, V([0, 0], nr, -pr * 0.35 * c1), V([0, 0], d, -pr * 0.25 * c1)), mid = A(f0, V([0, 0], nr, -pr * 0.18 * c1)); behind += sh([f0, mid, tp], fw * 0.95); }
  }
  const tb = A(V(C, d, pr * 0.55), V([0, 0], nr, -hw * 0.1)), tt = A(V(F0, d, pr * (0.95 + 0.25 * c1)), V([0, 0], nr, hw * (0.75 - 0.45 * c1)));
  front += sh([tb, [(tb[0] + tt[0]) / 2 + nr[0] * hw * 0.2, (tb[1] + tt[1]) / 2 + nr[1] * hw * 0.2], tt], fw * 1.05);
  return { behind, front, W: Wn };
}
function tomiInBed(r, t, o = {}) {
  const cx = (R.bedT.x0 + R.bedT.x1) / 2, p = r.P(cx - 0.02, R.top + 0.14, 5.68), k = p.s / 100;
  let s = `<ellipse cx="${p.x}" cy="${p.y + 2 * k}" rx="${11 * k}" ry="${7 * k}" fill="#0a0818" opacity="0.35" filter="url(#mBlur8)"/>`;
  // v2 (Fable R1 #12): the arm thrown up on the pillow, the elbow bent ~90 degrees, his hand by his head
  const sh = r.P(cx + 0.15, R.top + 0.12, 5.44), el = r.P(cx + 0.24, R.top + 0.17, 5.7), wr = r.P(cx + 0.09, R.top + 0.18, 5.82);
  const arm = bentArm(sh, el, wr, k, MN.mul(MN.PAL.shirtT, MN.M.ambC), MN.mul(MN.PAL.skinT, MN.M.ambC));
  (INFO.heads ??= []).push({ x: p.x, y: p.y, r: 10 * k });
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
    // v3 (Fable R2 #6): the leg comes out from UNDER the blanket: a dark gap under the lifted edge, the leg, then the edge itself
    // lifted over his knee (fleece colour, a soft scalloped hem), so the shin does not lie on the drape
    const fc = MN.mul(MN.PAL.dino, MN.M.ambC), fd = MN.mul(MN.PAL.dinoS, MN.M.ambC), K = (u, v) => `${(kn.x + u * kk).toFixed(1)},${(kn.y + v * kk).toFixed(1)}`;
    tomiLeg = `<ellipse cx="${(kn.x + 1 * kk).toFixed(1)}" cy="${(kn.y + 2.5 * kk).toFixed(1)}" rx="${(7 * kk).toFixed(1)}" ry="${(3 * kk).toFixed(1)}" fill="#0a0612" opacity="0.8" filter="url(#mBlur3)"/>`
      + MN.legFoot(kn.x, kn.y, kk, { sock: 1, twitch: o.twitch ?? 0, flip: 1, rot: o.legRot ?? 4, foot: o.legFoot ?? 30, len: 28, light: 1 }).svg
      + `<path d="M${K(-11, -16)} L${K(11, -16)} Q${K(11.5, -6)} ${K(8.5, -1.5)} Q${K(8, 1.8)} ${K(5.5, 1.4)} Q${K(3, 3.2)} ${K(0.5, 2)} Q${K(-2.2, 3.4)} ${K(-4.5, 1.8)} Q${K(-7.5, 2.6)} ${K(-8.5, -1)} Z" fill="${mix(fc, "#1a1408", 0.3)}" filter="url(#mBlur1)"/>`
      + `<path d="M${K(8.5, -1.5)} Q${K(8, 1.8)} ${K(5.5, 1.4)} Q${K(3, 3.2)} ${K(0.5, 2)} Q${K(-2.2, 3.4)} ${K(-4.5, 1.8)} Q${K(-7.5, 2.6)} ${K(-8.5, -1)}" stroke="#1a1328" stroke-width="${Math.max(1.2, 0.16 * kk).toFixed(1)}" fill="none" stroke-linejoin="round"/>`
      + `<path d="M${K(-6, -2.5)} Q${K(0, -5.8)} ${K(6, -2.8)}" stroke="${mix(fc, "#ffd9a0", 0.25)}" stroke-width="${(0.9 * kk).toFixed(1)}" fill="none" opacity="0.45" filter="url(#mBlur3)"/>`;
  }
  let lump = "";
  CUT = null; const vhS = o.vhead === false ? "" : valeriaInBed(r, t, o.vh ?? {}), qS = quilt(bv, cam, (o.v?.z1 ?? 5.56) - (o.v?.slide ?? 0), cx0V + 0.03);
  const body = r.back + r.beds.V.back + vhS + qS + (o.overV ?? "") + r.beds.V.front
    + r.beds.T.back + tom.head + bt.svg + tom.arm + (o.overT ?? "") + r.beds.T.front + tomiLeg + (o.front ?? "");
  return MN.frame(body + lump);
}
// cell 3 (v3, Fable R2 #5): the cat under her blanket: a 35 cm dome at the foot end on the gap side that breaks the blanket's outline:
// a dark contour along its top, a warm rim on the candle side, a contact shadow at its foot (the Saltillo stripes bend over the bump)
const LUMP3 = { X: -0.98, Z: 4.5, rx: 0.175, rz: 0.175, h: 0.15, dome: 1 };
function lumpMarks(cam, L) {
  const y0 = R.top + 0.04, Pp = (X, Y, Z) => MN.Pc(cam, X, Y, Z), pts = [];
  for (let i = 0; i <= 10; i++) for (let j = 0; j < 36; j++) { const r = i / 10, a = j / 36 * Math.PI * 2, e = r * r, hh = L.h * Math.pow(Math.max(0, 1 - e), 0.45); const q = Pp(L.X + L.rx * r * Math.cos(a), y0 + 0.065 + hh * 1.08, L.Z + L.rz * r * Math.sin(a)); pts.push([q.x, q.y]); }
  const hl = MN.hull(pts), cy = hl.reduce((a2, p) => a2 + p[1], 0) / hl.length, cx = hl.reduce((a2, p) => a2 + p[0], 0) / hl.length;
  // order the hull from its leftmost point over the top to its rightmost point
  const iL = hl.reduce((b2, p, i) => (p[0] < hl[b2][0] ? i : b2), 0), iR = hl.reduce((b2, p, i) => (p[0] > hl[b2][0] ? i : b2), 0);
  const walk = (i0, i1, st) => { const o2 = []; for (let i = i0; ; i = (i + st + hl.length) % hl.length) { o2.push(hl[i]); if (i === i1) break; } return o2; };
  const w1 = walk(iL, iR, 1), w2 = walk(iL, iR, -1), my = (w) => w.reduce((a2, p) => a2 + p[1], 0) / w.length, top = my(w1) < my(w2) ? w1 : w2, bot = top === w1 ? w2 : w1;
  const d = (P2) => "M" + P2.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" L"), k = Pp(L.X, y0, L.Z).s / 100;
  let s = `<path d="${d(bot)}" stroke="#120a1c" stroke-width="${(2.6 * k).toFixed(1)}" fill="none" opacity="0.5" stroke-linecap="round" filter="url(#mBlur3)"/>`;   // contact shadow where it meets the bed
  s += `<path d="${d(top)}" stroke="#1a1020" stroke-width="${Math.max(3, 0.32 * k).toFixed(1)}" fill="none" opacity="0.9" stroke-linecap="round" stroke-linejoin="round"/>`;   // its dark outline
  const rr = top.filter((p) => p[0] > cx + (top[top.length - 1][0] - cx) * 0.15);
  if (rr.length > 1) s += `<path d="${d(rr)}" stroke="#e8a050" stroke-width="${Math.max(3, 0.3 * k).toFixed(1)}" fill="none" opacity="0.8" stroke-linecap="round" transform="translate(${(-0.25 * k).toFixed(1)},${(0.35 * k).toFixed(1)})"/>`;   // candle rim, gap side
  return s;
}
export function valeriaAwake(t, o = {}) { MN.mood({ candle: 0.8, moon: 0.9 }); const L = { ...LUMP3, ...(o.L ?? {}) }, cam = o.cam ?? R.cam.foot; return roomShot(t, { cam, v: { lump: 1, lumpX: L.X, lumpZ: L.Z, lumpR: L, z1: 5.5, breath: 0.5 + 0.5 * Math.sin(t * 2), ...(o.v ?? {}) }, vh: { lookX: 0.8, lookY: 0.2, fear: 0.5, ...(o.vh ?? {}) }, overV: o.marks === false ? "" : lumpMarks(cam, L) }); }
export function tuck(t, o = {}) {
  MN.mood({ candle: 0.8, moon: 0.9 });
  const cam = { x: -0.92, y: 1.55, z: 3.4, f: 1900, h0: 640, pitch: 24 }, r = MN.room(0, { cam }), p = r.P(-0.66, R.top + 0.22, 4.28), k = p.s / 100;   // v2: the foot-end long lens
  // the cat dives under her blanket at the foot end: rump, legs and tail still out
  const catSvg = o.cat === false ? "" : `<g transform="translate(${(o.catDX ?? 0) * k},${(o.catDY ?? 0) * k})">${MN.cat(p.x, p.y, k, { pose: "dive", dir: -1, tail: 0.8, t })}</g>`;
  return roomShot(t, { cam, v: { lump: o.lump ?? 0.35, tuck: o.tuck ?? 1, ...(o.v ?? {}) }, vh: { lookX: -0.2, lookY: 0.6, relief: 0.2, ...(o.vh ?? {}) }, overV: catSvg });
}
function sprawled(t) { MN.mood({ candle: 0.8, moon: 0.9 }); return roomShot(t, { cam: { x: 0.0, y: 1.25, z: 3.55, f: 1500, h0: 800, pitch: 28, yaw: 22 }, t: { kick: 0.4 }, twitch: 0.5 }); }   // v2 (Fable R1 #12): from the foot-end side, the shin and sock off the mattress edge
export function holdBreath(t, o = {}) {
  // v2 (Fable R1 #4): a close on her face on the pillow, the hem at her chin; face 60 % of the frame width, centred 40 % down
  const cx = (R.bedV.x0 + R.bedV.x1) / 2;
  return held(t, { cam: { x: cx, y: 1.06, z: 5.45, f: 1800, h0: 1420, pitch: 74 }, lump: 0, z1: o.z1, hdy: o.hdy, exhale: o.exhale, head: { turn: 0.25, lookX: 1, lookY: 0.4, hold: 1, breath: 1, fear: 0.5, ...(o.head ?? {}) } });
}
// ================================================================ STORY v2 (Jonny's draft-1 note: who is in danger, real danger)
// Tomi rigged for v2. o.dx / o.dz (m) slide his body toward the gap / the foot end (the hand drags him); o.awake 0..1 opens his
// eyes (fear); o.armOut 0..1 his gap-side arm reaches out over the edge (her grip); o.leg { rot, foot, bare, twitch, kneeDX, kneeDY }.
// -> { head, arm, leg (svg), wrist [X,Y,Z] (world, for her grip), ankle / toe (screen), legK }
function tomiV2(r, t, o = {}) {
  const dx = o.dx ?? 0, dz = o.dz ?? 0, cx = (R.bedT.x0 + R.bedT.x1) / 2 + dx, T0 = R.top, aw = clamp(o.awake ?? 0);
  const p = r.P(cx - 0.02, T0 + 0.14 + (o.dy ?? 0), 5.68 + dz), k = p.s / 100;
  const dpk = clamp(-(o.dy ?? 0) / 0.05);   // R2 4.9: the mattress dips under his head and shoulders as he drops onto it
  let head = `<ellipse cx="${p.x}" cy="${p.y + (2 + 1.5 * dpk) * k}" rx="${(11 + 6 * dpk) * k}" ry="${(7 + 3 * dpk) * k}" fill="#0a0818" opacity="${(0.35 + 0.3 * dpk).toFixed(2)}" filter="url(#mBlur8)"/>`;
  // Sol r1 #2/#3 (draft 4): his shoulders (green shirt) at the hem and a neck joining the jaw, so head, arms and body are one boy
  { const sy = T0 + 0.11 + (o.dy ?? 0), sz = 5.47 + dz, shirt = MN.mul(MN.PAL.shirtT, MN.M.ambC), shirtS = MN.mul(MN.PAL.shirtTS, MN.M.ambC), skinN = MN.mul(MN.PAL.skinTS, MN.M.ambC);
    const ring = Array.from({ length: 24 }, (_, i) => { const a = i / 24 * Math.PI * 2, q = r.P(cx - 0.01 + 0.17 * Math.cos(a), sy + 0.025 * Math.max(0, Math.sin(a)), sz + 0.085 * Math.sin(a)); return [q.x, q.y]; });
    head += `<path d="${MN.spline(ring, true)}" fill="${shirt}" stroke="#1a1328" stroke-width="${Math.max(1.2, 0.18 * k).toFixed(1)}"/>`;
    const n0 = r.P(cx - 0.015, sy + 0.03, sz + 0.06), n1 = r.P(cx - 0.02, T0 + 0.14 + (o.dy ?? 0), 5.62 + dz), nw = 3.2 * k;
    head += `<path d="M${n0.x},${n0.y} L${n1.x},${n1.y}" stroke="#1a1328" stroke-width="${(nw * 2 + 3).toFixed(1)}" stroke-linecap="round"/><path d="M${n0.x},${n0.y} L${n1.x},${n1.y}" stroke="${skinN}" stroke-width="${(nw * 2).toFixed(1)}" stroke-linecap="round"/>`;
    head += `<path d="${MN.spline([ring[13], ring[18], ring[23]], false)}" stroke="${shirtS}" stroke-width="${(2.2 * k).toFixed(1)}" fill="none" opacity="0.6"/>`; }
  (INFO.heads ??= []).push({ x: p.x, y: p.y, r: 10 * k });
  if (o.noHead) head = "";   // R2 1.2: the background head is hidden completely, no sliver of hair behind the leg
  const headSvg2 = o.noHead ? "" : MN.kidHead(p.x, p.y, k, { who: "T", sleep: aw < 0.35 ? 1 : 0, fear: aw, lookX: -0.6 * aw, lookY: 0.5 * aw, tilt: lerp(o.tilt ?? 14, 4, aw), turn: lerp(0.15, -0.3, aw), blink: o.blink ?? 0, breath: o.breath ?? 0, t, ...(o.head ?? {}) });
  if (!o.noHead) head += headSvg2;
  const sleeve = MN.mul(MN.PAL.shirtT, MN.M.ambC), skin = MN.mul(MN.PAL.skinT, MN.M.ambC);
  let arm, wrist, shS = null, armPts = null;
  const ao = clamp(o.armOut ?? 0);
  if (ao > 0) {   // the gap-side arm: from the shoulder along his side, then out over the mattress edge, palm open
    const sh = [cx - 0.16, T0 + 0.13, 5.46 + dz], el = [lerp(R.bedT.x0 + 0.16, R.bedT.x0 + 0.0, ao) + dx, T0 + 0.11, lerp(5.2, 5.28, ao) + dz], wr = [lerp(R.bedT.x0 + 0.16, R.bedT.x0 - 0.16, ao) + dx, T0 + lerp(0.1, 0.16, ao), lerp(5.0, 5.12, ao) + dz];
    wrist = o.wristAt ?? wr;
    shS = r.P(...sh); armPts = { el: r.P(...el), wr: r.P(...wrist), k };
    arm = bentArm(shS, r.P(...el), r.P(...wrist), k, sleeve, skin, o.armPose ?? "open");
  } else if (o.armDown) {   // R2 1.3: the arm lies down along his side under the quilt (nothing drawn above the hem)
    arm = ""; wrist = [cx + 0.09, T0 + 0.18, 5.82 + dz];
  } else {
    const sh = r.P(cx + 0.15, T0 + 0.12, 5.44 + dz), el = r.P(cx + 0.24, T0 + 0.17, 5.7 + dz), wr = r.P(cx + 0.09, T0 + 0.18, 5.82 + dz);
    arm = bentArm(sh, el, wr, k, sleeve, skin); wrist = [cx + 0.09, T0 + 0.18, 5.82 + dz];
  }
  // R2 1.1 / 1.4: drawn AFTER the quilt: a green collar band under his chin (1 head wide, 0.25 head high: the hem is lowered at the chin),
  // and with the reaching arm a shirt yoke from the collar to the sleeve root, so the sleeve starts at the shoulder with no quilt between
  let collar = "";
  if (!o.noHead) { const tl = (o.head?.tilt ?? lerp(o.tilt ?? 14, 4, aw)) * Math.PI / 180, cs = Math.cos(tl), sn = Math.sin(tl), K2 = (u, v) => `${(u * k).toFixed(1)},${(v * k).toFixed(1)}`, shF = MN.mul(MN.PAL.shirtT, MN.M.ambC), shD = MN.mul(MN.PAL.shirtTS, MN.M.ambC);
    if (shS) { const C = { x: p.x - 11 * k * sn, y: p.y + 11 * k * cs }, yw = 6.8 * k; collar += `<path d="M${C.x.toFixed(1)},${C.y.toFixed(1)} L${shS.x.toFixed(1)},${shS.y.toFixed(1)}" stroke="#1a1328" stroke-width="${(yw + 3).toFixed(1)}" stroke-linecap="round"/><path d="M${C.x.toFixed(1)},${C.y.toFixed(1)} L${shS.x.toFixed(1)},${shS.y.toFixed(1)}" stroke="${shF}" stroke-width="${yw.toFixed(1)}" stroke-linecap="round"/>`; }
    let d = ""; for (let x = -4.4; x <= 4.41; x += 1.1) d += `${d ? " L" : "M"}${K2(x, 8.4 * Math.sqrt(Math.max(0, 1 - (x / 7.4) ** 2)) - 0.3)}`;
    collar += `<g transform="translate(${p.x.toFixed(1)},${p.y.toFixed(1)}) rotate(${(tl * 180 / Math.PI).toFixed(1)})"><path d="${d} Q${K2(7.2, 8.6)} ${K2(6.2, 11.4)} Q${K2(3.5, 12.9)} ${K2(0, 12.9)} Q${K2(-3.5, 12.9)} ${K2(-6.2, 11.4)} Q${K2(-7.2, 8.6)} ${K2(-4.4, 6.9)} Z" fill="${shF}" stroke="#1a1328" stroke-width="${Math.max(1.2, 0.18 * k).toFixed(1)}" stroke-linejoin="round"/><path d="M${K2(-4.2, 11.4)} Q${K2(0, 12.2)} ${K2(4.2, 11.4)}" stroke="${shD}" stroke-width="${(1.1 * k).toFixed(1)}" fill="none" opacity="0.7"/></g>` + headSvg2; }
  // his leg over the gap-side edge, out from under the blanket (roomShot's v3 leg), shifted with him
  const L = o.leg ?? {}, kn = r.P(R.bedT.x0 - 0.02 + dx + (L.kneeDX ?? 0), T0 + 0.1 + (L.kneeDY ?? 0), 4.62 + dz * 0.4 + (L.kneeDZ ?? 0)), kk = kn.s / 100;
  const lf = MN.legFoot(kn.x, kn.y, kk, { sock: !L.bare, twitch: L.twitch ?? 0, flip: 1, rot: L.rot ?? 4, foot: L.foot ?? 30, len: L.len ?? 28, light: 1 });
  const fc = MN.mul(MN.PAL.dino, MN.M.ambC), K = (u, v) => `${(kn.x + u * kk).toFixed(1)},${(kn.y + v * kk).toFixed(1)}`;
  const rotL = L.rot ?? 4, hemSh = clamp((rotL + 20) / 24), hemAng = rotL < 4 ? (4 - rotL) * 0.4 : 0;   // R2 4.10: when the leg swings up the lifted quilt edge turns with it (no dark slit)
  let leg = `<ellipse cx="${(kn.x + 1 * kk).toFixed(1)}" cy="${(kn.y + 2.5 * kk).toFixed(1)}" rx="${(7 * kk).toFixed(1)}" ry="${(3 * kk).toFixed(1)}" fill="#0a0612" opacity="${(0.8 * hemSh).toFixed(2)}" filter="url(#mBlur3)"/>` + lf.svg + (L.extra ?? "")
    + `<g transform="rotate(${hemAng.toFixed(1)} ${kn.x.toFixed(1)} ${(kn.y - 8 * kk).toFixed(1)})">` + `<path d="M${K(-11, -16)} L${K(11, -16)} Q${K(11.5, -6)} ${K(8.5, -1.5)} Q${K(8, 1.8)} ${K(5.5, 1.4)} Q${K(3, 3.2)} ${K(0.5, 2)} Q${K(-2.2, 3.4)} ${K(-4.5, 1.8)} Q${K(-7.5, 2.6)} ${K(-8.5, -1)} Z" fill="${mix(fc, "#1a1408", 0.3)}" stroke="#1a1328" stroke-width="${Math.max(1.2, 0.16 * kk).toFixed(1)}" filter="url(#mBlur1)"/>` + `</g>`;
  if (o.leg === false) leg = "";
  return { head, arm, armPts, collar, leg, wrist, ankle: lf.ankle, toe: lf.toe, legK: kk, legOut: lf };
}
export function flip(t, o = {}) {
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
  // v3 (Fable R2 #7): a real kid's trunk in screen space: 1.3 head-widths at the shoulders, 1.1 at the waist, at most 2.2 head-heights
  // from the shoulders to where the hips go under her blanket; the stars scattered over it; joints filled, no outlined balls
  const kh = k * 1.12, headW = 2 * 7.6 * kh, headH = 1.15 * headW, S0 = P(...shC), H0 = P(...hipC);
  let ax = H0.x - S0.x, ay = H0.y - S0.y; const L0 = Math.hypot(ax, ay), Lt = Math.min(L0, 2.2 * headH * 0.92); ax /= L0; ay /= L0;
  const nx = -ay, ny = ax, at = (u, w) => [S0.x + ax * Lt * u + nx * w, S0.y + ay * Lt * u + ny * w];
  const Ws = 1.3 * headW / 2, Wm = 1.1 * headW / 2;
  const pts = [at(0.02, Ws * 0.78), at(0.1, Ws), at(0.32, Ws * 0.97), at(0.6, Wm), at(0.86, Wm * 1.04), at(1.02, Wm * 1.02), at(1.04, 0), at(1.02, -Wm * 1.02), at(0.86, -Wm * 1.04), at(0.6, -Wm), at(0.32, -Ws * 0.97), at(0.1, -Ws), at(0.02, -Ws * 0.78), at(-0.04, 0)];
  const torso = MN.spline(pts, true);
  let her = "";
  // far (left) arm: braced on the nightstand top, from the far shoulder corner
  const cS = (u, w) => { const q = at(u, w); return { x: q[0], y: q[1] }; };
  const farSh = cS(0.1, ny > 0 ? Ws * 0.7 : -Ws * 0.7), nearSh = cS(0.1, ny > 0 ? -Ws * 0.7 : Ws * 0.7);
  const lSh = farSh, lEl = P(-0.3, T0 + 0.22, 5.32), lWr = P(-0.18, R.stand.h + 0.02, 5.66), aw = 6.2 * k * 1.15;
  her += bentArm(lSh, lEl, lWr, k * 1.15, pjS, skin, "grip") + `<circle cx="${lEl.x.toFixed(1)}" cy="${lEl.y.toFixed(1)}" r="${(aw * 0.64).toFixed(1)}" fill="${pjS}"/>`;
  her += `<path d="${torso}" fill="${pj}" stroke="#1a1328" stroke-width="3" stroke-linejoin="round"/>`;
  her += `<path d="${MN.spline([at(0.15, -Ws * 0.9), at(0.45, -Ws * 0.85), at(0.8, -Wm * 0.95)], false)}" stroke="${pjS}" stroke-width="${(0.35 * Wm).toFixed(1)}" fill="none" opacity="0.55" stroke-linecap="round" filter="url(#mBlur3)"/>`;   // the shadow side
  const hh = (i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  for (let i = 0; i < 12; i++) { const gu = i % 4, gv = Math.floor(i / 4), u = 0.12 + 0.22 * gu + (hh(i + 1) - 0.5) * 0.12, w = ((gv - 1) * 0.55 + (hh(i + 40) - 0.5) * 0.3) * (u < 0.4 ? Ws : Wm), q = at(u, w); her += `<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="${(1.5 * k).toFixed(1)}" fill="${MN.mul(MN.PAL.star, MN.M.ambC)}"/>`; }
  // the head over the near shoulder, looking down at his foot
  const hd = P(-0.08, T0 + 0.56, 4.98);
  { const nb = at(-0.02, 0), dx = hd.x - nb[0], dy = hd.y - nb[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, nw = 0.2 * headW, e = [nb[0] + ux * l * 0.7, nb[1] + uy * l * 0.7];   // the neck joins head and trunk
    her += `<path d="M${(nb[0] - uy * nw).toFixed(1)},${(nb[1] + ux * nw).toFixed(1)} L${(e[0] - uy * nw).toFixed(1)},${(e[1] + ux * nw).toFixed(1)} L${(e[0] + uy * nw).toFixed(1)},${(e[1] - ux * nw).toFixed(1)} L${(nb[0] + uy * nw).toFixed(1)},${(nb[1] - ux * nw).toFixed(1)} Z" fill="${skin}" stroke="#1a1328" stroke-width="2"/>` + `<ellipse cx="${nb[0].toFixed(1)}" cy="${nb[1].toFixed(1)}" rx="${(nw * 1.5).toFixed(1)}" ry="${(nw * 0.8).toFixed(1)}" fill="${pj}"/>`; }
  (INFO.heads ??= []).push({ x: hd.x, y: hd.y, r: 11 * k }); her += MN.kidHead(hd.x, hd.y, k * 1.12, { who: "V", turn: 0.7, tilt: 22, lookX: 0.8, lookY: 0.9, hold: 1, breath: 0.6, fear: 0.45, braid: { ang: 10, len: 24, sway: 0.6 }, t });
  // the fold of his blanket, lifted in an arc over the sock, and her right fist closed on it
  // o.reach 0..1 (the film, Part B7: the in-between): 0..0.6 the arm reaches out from her shoulder to the fold's edge, 0.6..1 the fist
  // closes and lifts the fold in its arc over the sock. Left out = 1 (the sheet's held pose).
  const rc = o.reach ?? 1, ra = clamp(rc / 0.6), rl = clamp((rc - 0.6) / 0.4), fy = (y) => T0 + 0.04 + (y - T0 - 0.04) * rl, fx = (x) => R.bedT.x0 + 0.01 + (x - R.bedT.x0 - 0.01) * rl;
  const fA = P(R.bedT.x0 + 0.01, T0 + 0.04, 4.46), fB = P(R.bedT.x0 + 0.01, T0 + 0.04, 4.8), fT = P(fx(R.bedT.x0 - 0.06), fy(T0 + 0.2), 4.62), fL = P(fx(R.bedT.x0 - 0.1), fy(T0 + 0.1), 4.62);
  const dc = MN.mul(MN.PAL.dino, MN.M.ambC), dcS = MN.mul(MN.PAL.dinoS, MN.M.ambC);
  const fold = `<path d="M${fA.x},${fA.y} Q${fA.x - 10 * k},${fT.y + 4 * k} ${fT.x},${fT.y} Q${fB.x - 6 * k},${fT.y + 2 * k} ${fB.x},${fB.y} Q${fL.x + 4 * k},${fL.y + 6 * k} ${fA.x},${fA.y} Z" fill="${dc}" stroke="#1a1328" stroke-width="2.4" stroke-linejoin="round"/>`
    + `<path d="M${fT.x},${fT.y} Q${fL.x},${fL.y + 2 * k} ${fA.x + 2 * k},${fA.y - 2 * k}" stroke="${dcS}" stroke-width="${2.2 * k}" fill="none" opacity="0.7"/>`;
  const g0 = [R.bedT.x0 - 0.01 + (-0.06) * rl, fy(T0 + 0.2) + 0.0, 4.63], w0 = [-0.1, T0 + 0.28, 4.9], e0 = [-0.06, T0 + 0.22, 4.86];   // the grip rides the fold; w0/e0: the arm folded at her side
  const rSh = nearSh, rEl = P(lerp(e0[0], 0.02, ra), lerp(e0[1], T0 + 0.33, ra), lerp(e0[2], 4.74, ra)), rWr = P(lerp(w0[0], g0[0], ra), lerp(w0[1], g0[1], ra), lerp(w0[2], g0[2], ra));
  const rArm = bentArm(rSh, rEl, rWr, k * 1.15, pj, skin, "grip") + `<circle cx="${rEl.x.toFixed(1)}" cy="${rEl.y.toFixed(1)}" r="${(aw * 0.64).toFixed(1)}" fill="${pj}"/><circle cx="${rSh.x.toFixed(1)}" cy="${rSh.y.toFixed(1)}" r="${(aw * 0.55).toFixed(1)}" fill="${pj}"/>`;   // joints filled, no outline
  return MN.frame(r.back + r.beds.V.back + bv.svg + r.beds.V.front + r.beds.T.back + tom.head + bt.svg + tom.arm + r.beds.T.front + leg.svg + her + fold + rArm);
}
export function lunge(t, o = {}) {
  // story v2 (7a/7c/8c/9a): flip's rig generalised: o.cam, her lean (o.lean m toward the gap), her right wrist to o.wrist [X,Y,Z]
  // (his wrist) or to his blanket fold (o.reach, as flip); Tomi from tomiV2 (o.tomi); o.under / o.over svg layers (the hand)
  // v2 (Fable R1 #5): camera 1.3 m high, 20 degrees down, 1.5 m back from the foot ends, looking up the gap. Valeria sits up out of
  // her blanket (hips under it), her torso leans ~60 degrees out over the gap, her left hand braced on the nightstand, her right arm
  // (elbow a little bent) across the gap, the fist closed on a fold of the dino blanket lifted in an arc over Tomi's sock.
  MN.mood({ candle: 0.85, moon: 0.9 });
  const cam = o.cam ?? { x: -0.05, y: 1.3, z: 2.55, f: 2050, h0: 1060, pitch: 20 }, r = MN.room(t, { cam }), T0 = R.top, lean = o.lean ?? 0, TO = o.tomi ?? {};
  const bv = blanketV(cam, t, { lump: 0, tuck: 1, z1: 5.3, ...(o.v ?? {}) });
  const flap = [{ X: R.bedT.x0 + 0.08, Z: 4.62, rx: 0.12, rz: 0.17, h: 0.06 }], bt = blanketT(cam, t, { extra: o.wrist ? [] : flap, dx: TO.dx, dz: TO.dz, z1: 5.5 + 0.7 * (TO.dz ?? 0) });
  const tom = tomiV2(r, t, TO);
  const leg = { svg: tom.leg };
  const pj = MN.mul(MN.PAL.pjV, MN.M.ambC), pjS = MN.mul(MN.PAL.pjVS, MN.M.ambC), skin = MN.mul(MN.PAL.skinV, MN.M.ambC);
  const P = (X, Y, Z) => r.P(X, Y, Z), hipC = [-0.53 + lean * 0.25, T0 + 0.27, 5.12 - 0.15 * (o.hipBack ?? 0)], shC = [-0.3 + lean, T0 + 0.47 - lean * 0.2, 5.0 + (o.shDZ ?? 0)];   // draft 3 (guide A4/A7): she kneels on her own mattress at its gap-side edge, hips over her knees, a short trunk leaning out
  const k = P(...shC).s / 100;
  // v3 (Fable R2 #7): a real kid's trunk in screen space: 1.3 head-widths at the shoulders, 1.1 at the waist, at most 2.2 head-heights
  // from the shoulders to where the hips go under her blanket; the stars scattered over it; joints filled, no outlined balls
  const kh = k * 1.12, headW = 2 * 7.6 * kh, headH = 1.15 * headW, S0 = P(...shC), H0 = P(...hipC);
  let ax = H0.x - S0.x, ay = H0.y - S0.y; const L0 = Math.hypot(ax, ay), Lt = L0 + 0.15 * headW; ax /= L0; ay /= L0;
  const nx = -ay, ny = ax, at = (u, w) => [S0.x + ax * Lt * u + nx * w, S0.y + ay * Lt * u + ny * w];
  const Ws = 1.3 * headW / 2, Wm = 1.1 * headW / 2;
  const pts = [at(0.02, Ws * 0.78), at(0.1, Ws), at(0.32, Ws * 0.97), at(0.6, Wm), at(0.86, Wm * 1.04), at(1.02, Wm * 1.02), at(1.04, 0), at(1.02, -Wm * 1.02), at(0.86, -Wm * 1.04), at(0.6, -Wm), at(0.32, -Ws * 0.97), at(0.1, -Ws), at(0.02, -Ws * 0.78), at(-0.04, 0)];
  const torso = MN.spline(pts, true);
  let her = "";
  // far (left) arm: braced on the nightstand top, from the far shoulder corner
  const cS = (u, w) => { const q = at(u, w); return { x: q[0], y: q[1] }; };
  const farSh = cS(0.1, ny > 0 ? Ws * 0.7 : -Ws * 0.7), nearSh = cS(0.1, ny > 0 ? -Ws * 0.7 : Ws * 0.7);
  const lSh = farSh, lEl = P(-0.3, T0 + 0.22, 5.32), lWr = P(-0.18, R.stand.h + 0.02, 5.66), aw = 6.2 * k * 1.15;
  her += bentArm(lSh, lEl, lWr, k * 1.15, pjS, skin, "grip") + `<circle cx="${lEl.x.toFixed(1)}" cy="${lEl.y.toFixed(1)}" r="${(aw * 0.64).toFixed(1)}" fill="${pjS}"/>`;
  // draft 3: her knees on her own mattress (at its gap-side edge, a dent and a shadow under each), the thighs up to her hips, the
  // shins back under her blanket: she is visibly on her bed, not floating over the gap
  for (const kz of [5.0, 5.22]) {   // Sol r1 #15: knees pressed into her mattress, the shins + feet under a fold of the sarape
    const kn = P(-0.47, T0 + 0.04, kz), hp = P(hipC[0] + 0.02, hipC[1], kz * 0.5 + hipC[2] * 0.5), kw = 7.2 * k;
    her += `<ellipse cx="${kn.x.toFixed(1)}" cy="${(kn.y + 0.3 * kw).toFixed(1)}" rx="${(1.3 * kw).toFixed(1)}" ry="${(0.45 * kw).toFixed(1)}" fill="#0a0612" opacity="0.7" filter="url(#mBlur3)"/>`;
    her += `<path d="M${kn.x.toFixed(1)},${kn.y.toFixed(1)} L${hp.x.toFixed(1)},${hp.y.toFixed(1)}" stroke="#1a1328" stroke-width="${(kw + 4).toFixed(1)}" stroke-linecap="round"/><path d="M${kn.x.toFixed(1)},${kn.y.toFixed(1)} L${hp.x.toFixed(1)},${hp.y.toFixed(1)}" stroke="${kz > 5.1 ? pjS : pj}" stroke-width="${kw.toFixed(1)}" stroke-linecap="round"/>`;
  }
  { const SA = MN.PAL.sarape.map((c) => MN.mul(c, MN.M.ambC)), d0 = [[-0.5, 0.0, 4.9], [-0.53, 0.07, 5.0], [-0.55, 0.09, 5.12], [-0.53, 0.08, 5.3], [-0.5, 0.0, 5.38], [-0.9, 0.0, 5.4], [-0.9, 0.06, 4.9]].map(([X, Y, Z]) => { const q = P(X, T0 + Y, Z); return [q.x, q.y]; });
    her += `<path d="${MN.spline(d0, true)}" fill="${SA[0]}" stroke="#1a1328" stroke-width="2.2"/>`;
    for (let i = 1; i < 5; i++) { const f = i / 5, a = P(lerp(-0.52, -0.9, f), T0 + 0.07 * (1 - f) + 0.03, 4.92), b = P(lerp(-0.54, -0.9, f), T0 + 0.09 * (1 - f) + 0.03, 5.36); her += `<path d="M${a.x.toFixed(1)},${a.y.toFixed(1)} L${b.x.toFixed(1)},${b.y.toFixed(1)}" stroke="${SA[i * 2 % SA.length]}" stroke-width="${(3.2 * k).toFixed(1)}" opacity="0.9"/>`; } }   // the folded sarape over her shins and heels
  her += `<path d="${torso}" fill="${pj}" stroke="#1a1328" stroke-width="3" stroke-linejoin="round"/>`;
  her += `<path d="${MN.spline([at(0.15, -Ws * 0.9), at(0.45, -Ws * 0.85), at(0.8, -Wm * 0.95)], false)}" stroke="${pjS}" stroke-width="${(0.35 * Wm).toFixed(1)}" fill="none" opacity="0.55" stroke-linecap="round" filter="url(#mBlur3)"/>`;   // the shadow side
  const hh = (i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  for (let i = 0; i < 12; i++) { const gu = i % 4, gv = Math.floor(i / 4), u = 0.12 + 0.22 * gu + (hh(i + 1) - 0.5) * 0.12, w = ((gv - 1) * 0.55 + (hh(i + 40) - 0.5) * 0.3) * (u < 0.4 ? Ws : Wm), q = at(u, w); her += `<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="${(1.5 * k).toFixed(1)}" fill="${MN.mul(MN.PAL.star, MN.M.ambC)}"/>`; }
  // the head over the near shoulder, looking down at his foot
  const hd = P(-0.17 + lean, T0 + 0.6 - lean * 0.25, 4.98 + (o.shDZ ?? 0));
  let neckSvg = "";
  { const nb = at(-0.02, 0), dx = hd.x - nb[0], dy = hd.y - nb[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, nw = 0.2 * headW, e = [nb[0] + ux * l * 0.7, nb[1] + uy * l * 0.7];   // the neck joins head and trunk
    neckSvg = `<path d="M${(nb[0] - uy * nw).toFixed(1)},${(nb[1] + ux * nw).toFixed(1)} L${(e[0] - uy * nw).toFixed(1)},${(e[1] + ux * nw).toFixed(1)} L${(e[0] + uy * nw).toFixed(1)},${(e[1] - ux * nw).toFixed(1)} L${(nb[0] + uy * nw).toFixed(1)},${(nb[1] - ux * nw).toFixed(1)} Z" fill="${skin}" stroke="#1a1328" stroke-width="2"/>` + `<ellipse cx="${nb[0].toFixed(1)}" cy="${nb[1].toFixed(1)}" rx="${(nw * 1.5).toFixed(1)}" ry="${(nw * 0.8).toFixed(1)}" fill="${pj}"/>`;  her += neckSvg; }
  (INFO.heads ??= []).push({ x: hd.x, y: hd.y, r: 11 * k }); let headSvg = MN.kidHead(hd.x, hd.y, k * 1.12, { who: "V", turn: 0.7, tilt: 22, lookX: 0.8, lookY: 0.9, hold: 1, breath: 0.6, fear: 0.45, ...(o.head ?? {}), braid: { ang: 10, len: 24, sway: 0.6 }, t }); if (!o.headLast) { her += headSvg; headSvg = ""; }
  // the fold of his blanket, lifted in an arc over the sock, and her right fist closed on it
  // o.reach 0..1 (the film, Part B7: the in-between): 0..0.6 the arm reaches out from her shoulder to the fold's edge, 0.6..1 the fist
  // closes and lifts the fold in its arc over the sock. Left out = 1 (the sheet's held pose).
  const rc = o.reach ?? 1, ra = clamp(rc / 0.6), rl = clamp((rc - 0.6) / 0.4), fy = (y) => T0 + 0.04 + (y - T0 - 0.04) * rl * (1 - 0.8 * (o.press ?? 0)), fx = (x) => R.bedT.x0 + 0.01 + (x - R.bedT.x0 - 0.01) * rl;
  const fA = P(R.bedT.x0 + 0.01, T0 + 0.04, 4.46), fB = P(R.bedT.x0 + 0.01, T0 + 0.04, 4.8), fT = P(fx(R.bedT.x0 - 0.06), fy(T0 + 0.2), 4.62), fL = P(fx(R.bedT.x0 - 0.1), fy(T0 + 0.1), 4.62);
  const dc = MN.mul(MN.PAL.dino, MN.M.ambC), dcS = MN.mul(MN.PAL.dinoS, MN.M.ambC);
  const fold = `<path d="M${fA.x},${fA.y} Q${fA.x - 10 * k},${fT.y + 4 * k} ${fT.x},${fT.y} Q${fB.x - 6 * k},${fT.y + 2 * k} ${fB.x},${fB.y} Q${fL.x + 4 * k},${fL.y + 6 * k} ${fA.x},${fA.y} Z" fill="${dc}" stroke="#1a1328" stroke-width="2.4" stroke-linejoin="round"/>`
    + `<path d="M${fT.x},${fT.y} Q${fL.x},${fL.y + 2 * k} ${fA.x + 2 * k},${fA.y - 2 * k}" stroke="${dcS}" stroke-width="${2.2 * k}" fill="none" opacity="0.7"/>`;
  const g0 = [R.bedT.x0 - 0.01 + (-0.06) * rl + 0.17 * (o.cover ?? 0), fy(T0 + 0.2) + 0.0, 4.63 - 0.07 * (o.cover ?? 0)], w0 = [-0.1, T0 + 0.28, 4.9], e0 = [-0.06, T0 + 0.22, 4.86];   // the grip rides the fold; w0/e0: the arm folded at her side
  // R2 5.1: her hand takes the hem and draws it over his toes: a quilt corner (the dino fleece) spreads from the knee over the foot (o.cover 0..1)
  let coverSvg = "";
  if ((o.cover ?? 0) > 0.001 && tom.toe && tom.ankle) { const cvr = o.cover, kk2 = tom.legK, ax = tom.toe.x - tom.ankle.x, ay = tom.toe.y - tom.ankle.y, al = Math.hypot(ax, ay) || 1, ux = ax / al, uy = ay / al, nx2 = -uy, ny2 = ux, f2 = (v) => v.toFixed(1);
    const q0 = { x: tom.ankle.x - ux * 20 * kk2, y: tom.ankle.y - uy * 20 * kk2 }, fx2 = tom.ankle.x + ux * (al + 9 * kk2) * cvr + ux * 0 , fy2 = tom.ankle.y + uy * (al + 9 * kk2) * cvr, wd = 11 * kk2;
    const dcc = mix(MN.mul(MN.PAL.dino, MN.M.ambC), "#1a1408", 0.3), dcs = MN.mul(MN.PAL.dinoS, MN.M.ambC);
    coverSvg = `<path d="M${f2(q0.x + nx2 * wd * 1.15)},${f2(q0.y + ny2 * wd * 1.15)} L${f2(fx2 + nx2 * wd)},${f2(fy2 + ny2 * wd)} Q${f2(fx2 + ux * wd * 0.9)},${f2(fy2 + uy * wd * 0.9)} ${f2(fx2 - nx2 * wd)},${f2(fy2 - ny2 * wd)} L${f2(q0.x - nx2 * wd * 1.15)},${f2(q0.y - ny2 * wd * 1.15)} Z" fill="${dcc}" stroke="#1a1328" stroke-width="2.4" stroke-linejoin="round"/><path d="M${f2(q0.x + ux * 4 * kk2)},${f2(q0.y + uy * 4 * kk2)} L${f2(fx2 - ux * 2 * kk2)},${f2(fy2 - uy * 2 * kk2)}" stroke="${dcs}" stroke-width="${(2 * kk2).toFixed(1)}" opacity="0.5" fill="none"/>`; }
  const W2 = o.wrist ?? g0, E2 = o.wrist ? [lerp(shC[0], W2[0], 0.5), Math.max(shC[1], W2[1]) + 0.06, lerp(shC[2], W2[2], 0.5) - 0.06] : [0.02, T0 + 0.33, 4.74];
  // Sol r1 #10/#27 (draft 4): a two-bone arm of FIXED length (21 + 21 cm) from her near shoulder; the target is clamped to her
  // reach; the elbow bends DOWN and toward the foot end, so her face and neck stay clear; o.bend adds a pulling bend
  const S3 = [shC[0], shC[1] - 0.03, shC[2] - 0.07], Tg = [lerp(w0[0], W2[0], ra), lerp(w0[1], W2[1], ra), lerp(w0[2], W2[2], ra)];
  let dv = [Tg[0] - S3[0], Tg[1] - S3[1], Tg[2] - S3[2]], dl = Math.hypot(...dv); const Lmax = 0.41 - 0.1 * (o.bend ?? 0);
  if (dl > Lmax) { dv = dv.map((c) => c * Lmax / dl); dl = Lmax; }
  if (o.gap > 0 && dl > 1e-4) { const d2 = Math.max(0, dl - o.gap); dv = dv.map((c) => c * d2 / dl); dl = d2; }   // R2 4.2: her hand stops short of his forearm by o.gap m
  const Wp = [S3[0] + dv[0], S3[1] + dv[1], S3[2] + dv[2]], hb = Math.sqrt(Math.max(0, 0.21 * 0.21 - (dl / 2) ** 2)), un = dv.map((c) => c / (dl || 1));
  let bd = [0.0, -1, -0.7]; const pr = bd[0] * un[0] + bd[1] * un[1] + bd[2] * un[2]; bd = bd.map((c, i) => c - pr * un[i]); const bl = Math.hypot(...bd) || 1;
  const El3 = [S3[0] + dv[0] / 2 + bd[0] / bl * hb, S3[1] + dv[1] / 2 + bd[1] / bl * hb, S3[2] + dv[2] / 2 + bd[2] / bl * hb];
  INFO.herWrist = Wp; INFO.herTarget = W2; const rSh = nearSh, rEl = P(...El3), rWr = P(...Wp);
  let gh = { behind: "", front: "" }, rWr2 = rWr;
  if (o.grab != null && tom.armPts) {   // R2 4.3: her own hand on his forearm
    const F0s = P(...W2), ap = tom.armPts, dd = [ap.wr.x - ap.el.x, ap.wr.y - ap.el.y], dl2 = Math.hypot(...dd) || 1, d1 = [dd[0] / dl2, dd[1] / dl2], hw = 3.1 * ap.k;
    const n0 = [-d1[1], d1[0]], sgn = ((rWr.x - F0s.x) * n0[0] + (rWr.y - F0s.y) * n0[1]) >= 0 ? 1 : -1, sh0 = 0;
    gh = herGrabHand([F0s.x, F0s.y], d1, hw, [rWr.x, rWr.y], [rEl.x, rEl.y], clamp(o.grab), k * 1.15, skin, clamp(1 - (o.gap ?? 0) / 0.1)); rWr2 = { x: gh.W[0], y: gh.W[1] }; }
  const rArm = bentArm(rSh, rEl, rWr2, k * 1.15, pj, skin, o.grab != null ? "none" : (o.herPose ?? "grip")) + `<circle cx="${rEl.x.toFixed(1)}" cy="${rEl.y.toFixed(1)}" r="${(aw * 0.64).toFixed(1)}" fill="${pj}"/><circle cx="${rSh.x.toFixed(1)}" cy="${rSh.y.toFixed(1)}" r="${(aw * 0.55).toFixed(1)}" fill="${pj}"/>`;   // joints filled, no outline
  INFO.hand = o.handBox; return MN.frame(r.back + r.beds.V.back + bv.svg + r.beds.V.front + r.beds.T.back + tom.head + bt.svg + tom.collar + gh.behind + tom.arm + r.beds.T.front + (o.under ?? "") + (o.underLegFn ? o.underLegFn(tom) : "") + leg.svg + coverSvg + (o.overLegFn ? o.overLegFn(tom) : (o.overLeg ?? "")) + her + (o.wrist ? "" : fold) + rArm + gh.front + (o.headLast && !o.neckBehind ? neckSvg : "") + headSvg + (o.over ?? ""), { grade: o.grade });
}

// ---- story v2 shots ------------------------------------------------------------------------------------------------
// the whole bedroom from any camera, Tomi on tomiV2 (o.tomi), Valeria in her bed (o.vh, o.v), o.hand(r, tom) -> { under, over }
// (under: before his leg; over: after it), o.front svg last
export function bedroom(t, o = {}) {
  MN.mood(o.mood ?? { candle: 0.8, moon: 0.9 });
  const cam = o.cam ?? R.cam.wide, r = MN.room(t, { cam }), TO = o.tomi ?? {};
  const bv = blanketV(cam, t, o.v ?? {}), bt = blanketT(cam, t, { dx: TO.dx, dz: TO.dz, z1: 5.5 + 0.7 * (TO.dz ?? 0), breath: 2.2 * (TO.breath ?? 0), ...(o.t ?? {}) });   // Sol r1 #37: the quilt rises at his chest
  const tom = tomiV2(r, t, TO), hd = o.hand ? o.hand(r, tom) : { under: "", over: "" };
  CUT = null; const vh = o.vhead === false ? "" : valeriaInBed(r, t, o.vh ?? {}), qS = quilt(bv, cam, (o.v?.z1 ?? 5.56) - (o.v?.slide ?? 0), cx0V + 0.03);
  return MN.frame(r.back + r.beds.V.back + vh + qS + r.beds.V.front + r.beds.T.back + tom.head + bt.svg + tom.collar + tom.arm + r.beds.T.front + (hd.under ?? "") + tom.leg + (hd.over ?? "") + (o.front ?? ""), { grade: o.grade });
}
// a creep hand on the floor in a bedroom camera: walk phase w, world X/Z, heading, scale; its long candle cast + tip shadows
function floorHand(r, t, H0, o = {}) {
  const h = MN.hand(0, 0, 1, { pose: "creep", flat: false, bristle: 0.35, gait: o.gait ?? 0.6, walk: o.walk ?? 0, lifts: o.lifts, world: { P: r.P, X: H0.X, Z: H0.Z, heading: H0.hd, scale: H0.sc }, rim: 1, rimSide: [0.3, -1], rimCol: "#bcd2ff", wristRim: false, t, end: 0.8, cast: { sy: -1, skew: 0.2, op: 0.34 } });
  INFO.hand = h.bbox;
  return `<g transform="translate(6,18)">${h.cast}</g>` + tipShadows(h, r.P, H0) + h.svg;
}
// 0a FRAME 0 (v2): from the gap at the foot end, 1 m up, looking at Tomi's bed: Tomi asleep on his pillow (face to us), his sock foot
// hanging over the edge, and on the moonlit tiles below, big and near, the hand creeping toward it. o.walk, o.d (m travelled)
export const V2F0 = { cam: { x: -0.05, y: 0.95, z: 3.72, f: 1300, h0: 700, pitch: 27, yaw: 20 }, X: 0.12, Z: 4.15, hd: 62, sc: 1.45 };
export function v2frame0(t, o = {}) {
  const H0 = { ...V2F0, ...(o.H ?? {}) }, hr = H0.hd * Math.PI / 180, d = o.d ?? 0, HH = { ...H0, X: H0.X + Math.cos(hr) * d, Z: H0.Z + Math.sin(hr) * d };
  return bedroom(t, { cam: o.cam ?? H0.cam, mood: { candle: 0.75, moon: 1 }, vh: { blink: 1, sleep: 1 }, tomi: { breath: 0.5 + 0.5 * Math.sin(t * 1.6), leg: { twitch: o.twitch ?? 0 } },
    hand: (r) => ({ over: floorHand(r, t, HH, { walk: o.walk ?? 0, lifts: o.lifts, gait: o.gait }) }), front: LIFT() });
}
// R2 3.3 (director's call): in 1b the hand stays but off the quilt: three fingertips come up from below the bottom frame edge, lower left (near the
// bed side), cropped by the frame edge: 30 px show at first, 50 px at the end (rise 20 px), each finger 3 frames after the last. Drawn in screen
// space (after the shot's slow camera), so the crop is the frame edge. u = seconds into the shot, dur = shot length.
export function peekTips(u, dur) {
  let s = "";
  [[44, 1], [108, 0], [172, 2]].forEach(([x, i], j) => { const q = clamp((u - 3 * j / 30) / Math.max(0.1, dur - 0.2)), vis = 30 + 20 * ease(q), tipY = 1920 - vis;
    s += MN.furDigit([[x + 6, 1990], [x + 3, tipY + 70], [x, tipY + 12]], 52, 1, { seed: 90 + i, rim: 0.6, rimCol: "#e8a050" }); });
  return `<g>${s}</g>`;
}
// 1b: Tomi's face asleep, close from above his pillow; o.frown 0..1 (he feels something)
export function tomiFace(t, o = {}) {
  // draft 3: o.cam; o.edge {Z, rise 0..1, sc, hd}: the hand's fingertips at the gap-side edge of his mattress, below his face (1b keeps
  // the hand in every shot of the opening); o.tomi extra (6b: dx/dz the drag, awake)
  const cx = (R.bedT.x0 + R.bedT.x1) / 2, E = o.edge;
  return bedroom(t, { front: o.lift ? LIFT() : "", cam: o.cam ?? { x: cx - 0.02, y: 1.25, z: 5.0, f: 1900, h0: 1180, pitch: 66 }, mood: { candle: 0.9, moon: 0.8 }, vhead: false, tomi: { breath: 0.5 + 0.5 * Math.sin(t * 1.6), head: { fear: 0.25 * (o.frown ?? 0), blink: 1, ...(o.head ?? {}) }, leg: false, ...(o.tomi ?? {}) }, t: { z1: 5.5 + 1.05 * (o.tomi?.dz ?? 0) },
    hand: E ? (r) => { const h = MN.hand(0, 0, 1, { pose: E.pose ?? "creep", gait: 0.6, walk: E.walk ?? 0, lifts: E.lifts, world: { P: r.P, X: R.bedT.x0 + lerp(-0.2, E.x ?? 0.0, E.rise ?? 1), Y: R.top + 0.01 + (E.Y ?? 0), Z: E.Z ?? 5.2, heading: E.hd ?? 0, scale: E.sc ?? 1.2 }, rim: 0.8, rimSide: [0.6, -1], rimCol: "#e8a050", wristRim: false, t, end: 0.8 }); INFO.hand = h.bbox; return { over: h.svg }; } : null });
}
// 3b / 3c: the dark gap under his bed, low at floor level: the bed-skirt fringe sways; o.shadow 0..1 the hand's cast shadow slides in
export function underGap(t, o = {}) {
  MN.mood({ candle: 0.55, moon: 1 });
  const cam = { x: 0.42, y: 0.22, z: 0.05, f: 1100, h0: 980, pitch: 6 };
  const s = MN.underBed(t, { cam, fringe: o.fringe ?? 0.8, lift: o.lift ?? 0.3, liftX: 0.5, foot: 0, props: [] });   // Sol r1 #43: no stray pale oval
  let sh = "";
  if ((o.shadow ?? 0) > 0.01) { const d = o.shadow, h = MN.hand(0, 0, 1, { pose: "creep", gait: 0.8, walk: -2.4 * d, world: { P: s.P, X: 0.5, Z: lerp(-0.35, 1.1, d), heading: -95, scale: 1.3 }, t, end: 0.8, cast: { sy: -1.6, skew: 0.15, op: 0.85 * (1 - d * 0.4) } }); sh = h.cast; }   // only its shadow: the hand itself is out of frame (never seen through)
  return MN.frame(s.back + s.floor + s.light + sh + s.tomi + LIFT());
}
// the hand closed round his ankle from the gap side (6a, 6b, 7c, 8a): the climb grip seen from behind, fingers round the shin
function ankleGrip(tom, o = {}) {   // Sol r1 #1 (draft 4): a CLOSED grip (gripAnkle): palm + wrist behind the calf, hooked tips + thumb in front
  const gr = MN.gripAnkle(tom.legOut, { g: o.g ?? 1, gt: o.gt, rim: 0.7 });
  INFO.hand = gr.bbox;
  return { under: gr.back, over: gr.front };
}
// 6a: close on his ankle at the edge, low in the gap: the fingers close round the sock and yank (o.grip 0..1 closes, o.yank 0..1 pulls)
export const ANKLE = { x: 0.02, y: 0.5, z: 4.15, f: 1700, h0: 760, pitch: 8, yaw: 24 };
export function ankleGrab(t, o = {}) {
  const yk = o.yank ?? 0, g = o.grip ?? 1;
  return bedroom(t, { cam: o.cam ?? ANKLE, mood: { candle: 0.8, moon: 1 }, vhead: false, tomi: { dx: -0.03 * yk, leg: { rot: 4 + 10 * yk, foot: 30 - 8 * yk, kneeDX: -0.04 * yk, kneeDY: -0.02 * yk, twitch: 0.3 + 0.7 * yk } },
    hand: (r, tom) => ankleGrip(tom, { g, t, gt: o.gt }) });   // it comes up from the floor below the frame
}
// 6b / 8c: wide from the foot end, high: Tomi slides toward the edge (o.slide 0..1), the blanket dragging with him, his eyes open (o.awake)
export const SLIDE_CAM = { x: 0.35, y: 1.55, z: 3.55, f: 1500, h0: 640, pitch: 36, yaw: 4 };
export function tomiSlide(t, o = {}) {
  const sl = o.slide ?? 0;
  return bedroom(t, { cam: o.cam ?? SLIDE_CAM, mood: { candle: 0.8, moon: 0.95 }, vh: { lookX: 0.9, fear: 0.8, ...(o.vh ?? {}) }, v: { tuck: 1 },
    tomi: { dx: -0.12 * sl, dz: -0.3 * sl, awake: o.awake ?? 0, armOut: o.armOut ?? 0, leg: { rot: 4 + 14 * sl, foot: 30 - 10 * sl, kneeDX: -0.08 * sl, kneeDY: -0.05 * sl, twitch: 0.5 * sl } },
    hand: (r, tom) => (o.grip === false ? {} : ankleGrip(tom, { t })) });
}
// 7a / 7c / 8c: the tug: her lunge across the gap (her knees on her bed, feet under her blanket), her hand on his wrist, the hand at
// his ankle. o.cam, o.pull 0..1 (how far he is dragged: slide), o.reach 0..1 (her arm to his wrist), o.shake 0..1 (the beds judder)
export const TUG_CAM = { x: 0.14, y: 2.0, z: 3.75, f: 1450, h0: 760, pitch: 52 };
export function tug(t, o = {}) {
  const sl = o.pull ?? 0.6, sk = (o.shake ?? 0) * 0.012, jx = sk * Math.sin(t * 41), jz = sk * Math.sin(t * 33 + 1);
  const TO = { dy: o.tomiDY ?? 0, dx: -0.12 * sl + jx + (o.dxExtra ?? 0), dz: -0.3 * sl + jz, awake: o.awake ?? 1, armOut: o.armOut ?? 1, armPose: o.armPose, leg: o.leg ?? { rot: 4 + 14 * sl, foot: 30 - 10 * sl, kneeDX: -0.08 * sl, kneeDY: -0.05 * sl, twitch: 0.6 }, head: o.tomiHead };
  const R0 = R.bedT.x0, cx = (R0 + R.bedT.x1) / 2 + TO.dx;
  const ao = clamp(TO.armOut), wrist = [lerp(R0 + 0.16, R0 - 0.16, ao) + TO.dx, R.top + lerp(0.1, 0.16 + 0.06 * (o.armUp ?? 0), ao), lerp(5.0, 5.12, ao) + TO.dz], elb = [R0 + TO.dx, R.top + 0.11, 5.28 + TO.dz];
  // Sol r1 #4: her fist closes on a strip of his forearm behind his wrist (his own hand stays free beyond her grip)
  const grabAt = [lerp(wrist[0], elb[0], 0.3), lerp(wrist[1], elb[1], 0.3) + 0.01, lerp(wrist[2], elb[2], 0.3)];
  return lunge(t, { gap: o.gap, hipBack: o.hipBack, grab: o.grab, cam: o.cam ?? TUG_CAM, lean: (o.lean ?? 0.12) + jx, bend: o.bend ?? 0, reach: o.reach ?? 1, wrist: o.herWrist ?? grabAt, tomi: { ...TO, wristAt: wrist }, head: { lookX: 0.6, lookY: 0.6, fear: 0.9, hold: 0, ...(o.head ?? {}) },
    underLegFn: o.grip === false ? null : (tom) => ankleGrip(tom, { t, g: o.g ?? 1 }).under, overLegFn: o.grip === false ? null : (tom) => ankleGrip(tom, { t, g: o.g ?? 1 }).over, grade: o.grade, headLast: o.headLast, herPose: o.herPose, bend: o.bend ?? 0 });
}

// 8a: close on his foot: the sock stretches and slips off (o.slip 0..1); the hand holds its toe end and pulls (o.stretch cm)
export function sockSlip(t, o = {}) {
  // R2 4.6: the shot opens with the hand ROUND THE CUFF as in 7c (gripAnkle); as the cuff rolls down the heel and the toes (o.slip, a continuous
  // 0..1) the grip travels with it, then hands over to the pinch on the toe end (a 0.1 s overlap); the pinch direction turns continuously
  // (no snap into a stiff crescent). R2 4.7: o.drop 0..1 the hand and sock come down onto the tiles on the free fingertips.
  const sl = clamp(o.slip ?? 0), roll = clamp(sl / 0.75), sm = (x) => x * x * (3 - 2 * x), clr = clamp((sl - 0.75) / 0.25), dr = sm(clamp(o.drop ?? 0));
  return bedroom(t, { cam: o.cam ?? SOCKC, mood: { candle: 0.8, moon: 1 }, vhead: false, tomi: { dx: -0.03, noHead: true, leg: { bare: true, rot: 14 - 8 * sl + (o.shake ?? 0), foot: 22 + 6 * sl, kneeDX: -0.04, kneeDY: -0.02, twitch: 0.6 } },
    hand: (r, tom) => { const k = tom.legK, so = MN.sockOff(tom.ankle, tom.toe, k, { slip: sl, stretch: (o.stretch ?? 6) * (1 - 0.6 * clamp(sl / 0.75)), ret: 1 });
      const footCm = Math.hypot(tom.toe.x - tom.ankle.x, tom.toe.y - tom.ankle.y) / k, gf = 1 - sm(clamp((roll - 0.9) / 0.07));
      const pv = [so.v[0], so.v[1]], tl = Math.hypot(tom.toe.x - tom.ankle.x, tom.toe.y - tom.ankle.y) || 1, td = [(tom.toe.x - tom.ankle.x) / tl, (tom.toe.y - tom.ankle.y) / tl], wv = sm(clr), dv0 = [lerp(pv[0], td[0], wv), lerp(pv[1], td[1], wv)], dl0 = Math.hypot(...dv0) || 1;
      const pn = MN.pinch(so.E, [dv0[0] / dl0, dv0[1] / dl0], k * 0.95, { side: -1 });
      const gr = MN.gripAnkle(tom.legOut, { g: 1, rim: 0.7, al: roll * Math.max(0, footCm - 2) });
      INFO.hand = gf > 0.5 ? gr.bbox : pn.bbox;
      let ov = (gf < 1 ? `<g opacity="${(1 - gf).toFixed(3)}">${pn.back}</g>` : "") + so.svg + (gf < 1 ? `<g opacity="${(1 - gf).toFixed(3)}">${pn.front}</g>` : "") + (gf > 0 ? `<g opacity="${gf.toFixed(3)}">${gr.front}</g>` : "");
      if (dr > 0) { const fy = r.P(R.bedT.x0 - 0.05, 0, 4.4).y, dy = Math.max(0, Math.min(fy - 10 * k, 1560) - so.E[1]) * dr;
        ov = `<ellipse cx="${(so.E[0] + 4 * k).toFixed(1)}" cy="${(so.E[1] + dy + 11 * k).toFixed(1)}" rx="${(14 * k).toFixed(1)}" ry="${(3.6 * k).toFixed(1)}" fill="#06040e" opacity="${(0.55 * dr).toFixed(2)}" filter="url(#mBlur3)"/><g transform="translate(0,${dy.toFixed(1)})">${ov}</g>`; }
      return { under: gf > 0 ? `<g opacity="${gf.toFixed(3)}">${gr.back}</g>` : "", over: ov }; } });
}
export const SOCKC = { x: 0.0, y: 0.52, z: 4.05, f: 1500, h0: 640, pitch: 8, yaw: 18 };
// 8b: under his bed: the hand runs backward into the dark dragging the empty sock (o.d 0..1 how far, o.walk phase)
export function dragSock(t, o = {}) {
  MN.mood({ candle: 0.55, moon: 1 });
  const cam = { x: 0.42, y: 0.6, z: 0.2, f: 1250, h0: 480, pitch: 45 }, d = o.d ?? 0;
  const s = MN.underBed(t, { cam, fringe: 0.6 + 0.3 * Math.sin(t * 2.6), lift: 0.5, liftX: 0.5, props: [] });
  const hd = -100, gt = o.gait ?? 1.0, wk = o.walk ?? -2.6 * d * 2, hr = hd * Math.PI / 180, dd = -wk * MN.creepStride(gt) * 1.15 / 100, X = (o.X0 ?? 0.4) - Math.cos(hr) * dd, Z = (o.Z0 ?? 0.5) - Math.sin(hr) * dd, H0 = { X, Z, hd, sc: 1.15 };
  const h = MN.hand(0, 0, 1, { pose: "creep", gait: gt, walk: wk, world: { P: s.P, X, Z, heading: hd, scale: 1.15 }, rim: 0.8, rimSide: [0.3, -1], wristRim: false, t, end: 0.8, cast: { sy: -1, skew: 0, op: 0.3 } });
  INFO.hand = h.bbox;
  // the sock trails from the index tip toward us on the tiles (its toe end in the fingers)
  const ta = s.P(X + Math.cos(hr) * (o.reachM ?? 0.17), 0.004, Z + Math.sin(hr) * (o.reachM ?? 0.17)), tp = { x: ta.x, y: ta.y }, k = s.P(X, 0, Z).s / 100,   // draft 3: anchored under the fingertips on a smooth path (the walk's lifts no longer jerk it)
    uf = clamp(o.unfold ?? 1), sw = Math.sin(wk * Math.PI), ca = Math.cos(0.3 * sw), sa = Math.sin(0.3 * sw), bx = lerp(10, 30, uf), by = lerp(16, 26, uf),
    so = MN.sockOff({ x: tp.x + (bx * ca - by * sa) * k, y: tp.y + (bx * sa + by * ca) * k }, { x: tp.x + 2 * k, y: tp.y + 4 * k }, k * 1.45, { slip: 0, stretch: 0, sag: 4 * (1 - uf) + (3.5 + 2.5 * sw) * uf });   // R2 4.8: the sock trails behind the hand, swinging and bowing as it drags (not a rigid tube)
  const yl = s.P(0.4, 0, o.ZL ?? 0.8).y;   // Sol r1 #8: the bed's shadow line: past it the hand and the sock sink into the dark
  const dk = `<defs><linearGradient id="mUnderD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#05040c" stop-opacity="0.92"/><stop offset="${(Math.max(0, yl - 30) / 1920).toFixed(3)}" stop-color="#05040c" stop-opacity="0.9"/><stop offset="${(Math.min(1920, yl + 50) / 1920).toFixed(3)}" stop-color="#05040c" stop-opacity="0"/></linearGradient></defs><rect width="1080" height="1920" fill="url(#mUnderD)"/>`;
  return MN.frame(s.back + s.floor + s.light + `<g transform="translate(6,20)">${h.cast}</g>` + tipShadows(h, s.P, H0) + so + h.svg + dk + s.tomi);
}
// 10b: her blanket seen from the foot end slides toward the end of the bed, pulled from below (o.slide m); her eyes on the pillow
export function blanketSlide(t, o = {}) {
  MN.mood({ candle: 0.7, moon: 1 });
  return roomShot(t, { cam: o.cam ?? { ...R.cam.foot, h0: 780 }, v: { lump: 0, tuck: 1, slide: o.slide ?? 0, breath: 0.5 + 0.5 * Math.sin(t * 2) }, vh: { lookX: 0.2, lookY: 0.4, blink: o.blink ?? 1, fear: o.fear ?? 0 } });
}
// the ending (10b-12a): her bed from its foot end, low; her body in pyjamas under the blanket (a pyjama cloth over the same body
// mounds), her bare feet at the foot end, the blanket sliding off toward us (o.slide m: 0 at her chin .. 1.5 gone past her toes);
// o.rise 0..1: the hand climbs over the bed end in front of us (the climb grip from behind: the back of the hand, fingers hooked
// over the mattress edge); o.curl her toes; o.head her face
export const END_CAM = { x: -0.78, y: 1.1, z: 3.5, f: 1600, h0: 1250, pitch: 26 };   // draft 3: closer, the footboard low in frame, the moon window in the top
// Heads attached (Jonny 2 Dec): Valeria's neck from the pyjama collar (world point a) to under her jaw (world point b), outlined,
// with a collar band over its base, so the head never floats over bedding where her body shows
function valNeck(r, a, b, k) {
  // R2 1.10: 0.35 head high (head = 18.4 k), tapered (top 85 % of the bottom width); the collar is a flared yoke from its base down to the
  // pyjama top, so it overlaps the base and reads as part of the shoulders
  const A0 = r.P(...a), B = r.P(...b), w = 3.4 * k, sk = MN.mul(MN.PAL.skinVS, MN.M.ambC), pjS = MN.mul(MN.PAL.pjVS, MN.M.ambC), pj = MN.mul(MN.PAL.pjV, MN.M.ambC);
  let dx = A0.x - B.x, dy = A0.y - B.y; const L = Math.hypot(dx, dy) || 1, Lt = Math.min(L, 6.4 * k); dx /= L; dy /= L;
  const A = { x: B.x + dx * Lt, y: B.y + dy * Lt }, nx = -dy, ny = dx, f = (v) => v.toFixed(1);
  const neck = `<path d="M${f(A.x + nx * w)},${f(A.y + ny * w)} L${f(B.x + nx * w * 0.85)},${f(B.y + ny * w * 0.85)} L${f(B.x - nx * w * 0.85)},${f(B.y - ny * w * 0.85)} L${f(A.x - nx * w)},${f(A.y - ny * w)} Z" fill="${sk}" stroke="#1a1328" stroke-width="2" stroke-linejoin="round"/>`;
  const E = { x: A0.x + dx * 1.2 * k, y: A0.y + dy * 1.2 * k };
  const collar = `<path d="M${f(A.x + nx * w * 1.05)},${f(A.y + ny * w * 1.05)} Q${f(A.x + nx * w * 2.2 + dx * 0.4 * k)},${f(A.y + ny * w * 2.2 + dy * 0.4 * k)} ${f(E.x + nx * w * 2.8)},${f(E.y + ny * w * 2.8)} L${f(E.x - nx * w * 2.8)},${f(E.y - ny * w * 2.8)} Q${f(A.x - nx * w * 2.2 + dx * 0.4 * k)},${f(A.y - ny * w * 2.2 + dy * 0.4 * k)} ${f(A.x - nx * w * 1.05)},${f(A.y - ny * w * 1.05)} Q${f(A.x + dx * 1.6 * k)},${f(A.y + dy * 1.6 * k)} ${f(A.x + nx * w * 1.05)},${f(A.y + ny * w * 1.05)} Z" fill="${pj}" stroke="#1a1328" stroke-width="2" stroke-linejoin="round"/>`;
  return { neck, collar };
}
export function bedEnd(t, o = {}) {
  MN.mood({ candle: 0.5, moon: 1 });
  const cx = (R.bedV.x0 + R.bedV.x1) / 2, cam = o.cam ?? END_CAM, FH = o.footH ?? 0.62, r = MN.room(t, { cam, footH: FH }), sl = o.slide ?? 0, T0 = R.top;
  const P2 = (X, Y, Z) => { const q = r.P(X, Y, Z); return [q.x, q.y]; }, br = 0.5 + 0.5 * Math.sin(t * 2);
  const hk = r.P(cx + 0.03, T0 + 0.15, 5.66).s / 100, VN = valNeck(r, [cx + 0.01, T0 + 0.11, 5.545], [cx + 0.03, T0 + 0.15, 5.63], hk);
  let s2 = r.back + r.beds.V.back;
  const cutW = 1 - clamp((sl - 0.04) / 0.08), headStr = valeriaInBed(r, t, { lookX: 0.1, lookY: 0.6, ...(o.head ?? {}), noDip: cutW <= 0.02, cutW });   // R2 1.9: the head, neck and collar are drawn AFTER the trunk (its edge no longer swallows the chin)
  // Sol r1 #14/#35 (draft 4): her body in star pyjamas as separate forms: the trunk, then two legs (tubes, thigh to cuff), each
  // ending in a bare foot standing on its heel on the sheet; o.recoil 0..1 the feet pull back toward her (heel recoil)
  const pj = MN.mul(MN.PAL.pjV, MN.M.ambC), pjS = MN.mul(MN.PAL.pjVS, MN.M.ambC), st = MN.mul(MN.PAL.star, MN.M.ambC), rcL = (o.recoil ?? 0) * 0.12, rcR = (o.recoilR ?? o.recoil ?? 0) * 0.12, rc = rcL;   // R2 5.6: both feet draw back 0.12 m along the mattress, staggered
  const tube = (a, b, wa, wb, col) => { const A = r.P(...a), B = r.P(...b), dx = B.x - A.x, dy = B.y - A.y, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, ra = wa * A.s, rb = wb * B.s;
    return `<path d="M${(A.x + nx * ra).toFixed(1)},${(A.y + ny * ra).toFixed(1)} L${(B.x + nx * rb).toFixed(1)},${(B.y + ny * rb).toFixed(1)} A${rb.toFixed(1)},${(rb * 0.6).toFixed(1)} 0 0 1 ${(B.x - nx * rb).toFixed(1)},${(B.y - ny * rb).toFixed(1)} L${(A.x - nx * ra).toFixed(1)},${(A.y - ny * ra).toFixed(1)} Z" fill="${col}" stroke="#1a1328" stroke-width="2"/>`; };
  for (const sd of [-1, 1]) {
    const rcs = sd < 0 ? rcL : rcR, hip = [cx + sd * 0.075, T0 + 0.09, 5.0], ank = [cx + sd * 0.07, T0 + 0.045, 4.27 + rcs];
    s2 += tube(hip, ank, 0.062, 0.045, sd < 0 ? pjS : pj);
    for (let i = 0; i < 4; i++) { const q = r.P(lerp(hip[0], ank[0], 0.2 + 0.2 * i) + sd * 0.01 * ((i % 2) * 2 - 1), lerp(hip[1], ank[1], 0.2 + 0.2 * i) + 0.04, lerp(hip[2], ank[2], 0.2 + 0.2 * i)); s2 += `<circle cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="${(0.008 * q.s).toFixed(1)}" fill="${st}"/>`; }
  }
  // R2 1.9: two sleeves lying along the mattress at the sides of the torso (cuff + a small hand), drawn under the trunk's edge
  for (const sd of [-1, 1]) { const sa = [cx + sd * 0.185, T0 + 0.125, 5.5], sb = [cx + sd * 0.215, T0 + 0.075, 5.04], hq = r.P(...sb), hs = r.P(cx + sd * 0.218, T0 + 0.07, 4.98);
    s2 += tube(sa, sb, 0.045, 0.036, sd < 0 ? pjS : pj) + `<ellipse cx="${hs.x.toFixed(1)}" cy="${hs.y.toFixed(1)}" rx="${(0.032 * hs.s).toFixed(1)}" ry="${(0.026 * hs.s).toFixed(1)}" fill="${MN.mul(MN.PAL.skinV, MN.M.ambC)}" stroke="#1a1328" stroke-width="1.6"/>`; }
  s2 += `<path d="${MN.spline([[cx - 0.14, 0.1, 5.58], [cx - 0.17, 0.12, 5.45], [cx - 0.15, 0.14 + 0.01 * br, 5.2], [cx - 0.14, 0.12, 4.86], [cx + 0.14, 0.12, 4.86], [cx + 0.15, 0.14 + 0.01 * br, 5.2], [cx + 0.17, 0.12, 5.45], [cx + 0.14, 0.1, 5.58], [cx + 0.065, 0.105, 5.565], [cx + 0.01, 0.105, 5.543], [cx - 0.05, 0.105, 5.565]].map(([X, Y, Z]) => P2(X, T0 + Y, Z)), true)}" fill="${pj}" stroke="#1a1328" stroke-width="2"/>` + VN.neck + VN.collar + headStr;   // after the legs: the trunk covers their tops; a curved neckline (U) under the jaw   // after the legs: the trunk covers their tops; up to her shoulders under the jaw
  // R2 5.5: each heel sinks into the mattress (a small dent), its contact shadow touching the heel and moving with the ankle flex (curl)
  const fp = r.P(cx, T0 + 0.02, 4.2), fk = fp.s / 100, cu0 = o.curl ?? 0;
  const feetOne = (sd, rcs) => { const q = r.P(cx, T0 + 0.02, 4.2 + rcs), hx = q.x + sd * 7 * fk, hy = q.y + (1.2 + 0.9 * cu0) * fk, id = "mFt" + (sd < 0 ? "L" : "R");
    const dent = `<ellipse cx="${hx.toFixed(1)}" cy="${(hy + 0.6 * fk).toFixed(1)}" rx="${((6.8 - 0.8 * cu0) * fk).toFixed(1)}" ry="${(2.7 * fk).toFixed(1)}" fill="#0a0612" opacity="0.62" filter="url(#mBlur3)"/><ellipse cx="${hx.toFixed(1)}" cy="${(hy - 0.4 * fk).toFixed(1)}" rx="${(5.2 * fk).toFixed(1)}" ry="${(1.7 * fk).toFixed(1)}" fill="#1a1020" opacity="0.4" filter="url(#mBlur1)"/>`;
    return dent + `<clipPath id="${id}"><rect x="${sd < 0 ? -2000 : (q.x).toFixed(1)}" y="-2000" width="${sd < 0 ? (2000 + q.x).toFixed(1) : 4000}" height="6000"/></clipPath><g clip-path="url(#${id})">` + MN.bareFeet(q.x, q.y, fk, { curl: cu0, spread: 14, light: 1, noAnkle: 1 }) + `</g>`; };
  s2 += feetOne(-1, rcL) + feetOne(1, rcR);
  s2 += `<ellipse cx="${fp.x.toFixed(1)}" cy="${(fp.y - 10 * fk).toFixed(1)}" rx="${(30 * fk).toFixed(1)}" ry="${(22 * fk).toFixed(1)}" fill="url(#mMoonG)" opacity="0.4" style="mix-blend-mode:screen"/>`;   // the moon falls on her feet
  const z1 = 5.56 - sl;
  if (z1 > R.bedV.z0 + 0.03) { const bq = blanketV(cam, t, { lump: 0, tuck: 1, slide: sl, breath: o.breath ?? br }); s2 += quilt(bq, cam, z1, cx + 0.03); }   // Sol r1 #44: she still breathes under it
  const ri = o.rise ?? 0, hx = cx + (o.hx ?? 0.03);
  // Sol r1 #13 (draft 4): the hand comes up BEHIND the footboard rail (between it and the mattress end): the rail hides its lower
  // part; its fingers come over the rail and hook over its top toward us, each digit on its own timing, with contact shadows and the
  // cool moon rim; the moonlight behind it
  let hookSvg = "";
  if (ri > 0.001) { const cu = [0, 1, 2, 3, 4].map((i) => clamp(ri - 0.5) * 1.6 * (0.45 + 0.35 * Math.sin(t * (3.1 + 0.7 * i) + i * 1.7))), h = MN.hand(0, 0, 1, { pose: o.hpose ?? "climbB", curl: cu, world: { P: r.P, X: hx, Y: lerp(o.hY0 ?? 0.2, o.hY1 ?? FH - 0.05, ri), Z: R.bedV.z0 + 0.025, heading: 90, scale: o.hsc ?? 1.25 }, rim: 1, rimSide: [0.7, -1], rimCol: "#d8e6ff", wristRim: false, t, end: 1, endBack: 1 }); INFO.hand = h.bbox;
    const [bx0, by0, bx1, by1] = h.bbox; s2 += `<ellipse cx="${((bx0 + bx1) / 2).toFixed(1)}" cy="${(by0 + 0.3 * (by1 - by0)).toFixed(1)}" rx="${(0.75 * (bx1 - bx0)).toFixed(1)}" ry="${(0.6 * (by1 - by0)).toFixed(1)}" fill="url(#mMoonG)" opacity="${(0.6 * ri).toFixed(3)}" style="mix-blend-mode:screen"/>`;
    s2 += h.svg;
    const kk = r.P(hx, FH, R.bedV.z0).s / 100, sp = r.P(hx, FH + 0.005, R.bedV.z0 - 0.01);
    }
  s2 += r.beds.V.front;
  // Sol r1 #12: the sarape goes over the rail and down in front of the footboard, its stripes travelling with the hem (pulled from
  // below); once the hem has passed the rail the hanging part drops away below the frame
  if (sl >= 0) { const SA = MN.PAL.sarape.map((c) => MN.mul(c, MN.M.ambC)), gone = clamp((sl - 1.45) / 0.3), top = FH + 0.015 - gone * 0.9, bot = Math.max(-0.2, FH - 0.12 - sl * 0.6) - gone * 0.9, xa = R.bedV.x0 - 0.03, xb = R.bedV.x1 + 0.03, zf = R.bedV.z0 - 0.025;
    if (top > -0.2) { const pts = [[xa, top, zf], [xb, top, zf], [xb + 0.02, bot, zf - 0.03], [(xa + xb) / 2, bot - 0.05, zf - 0.05], [xa - 0.02, bot, zf - 0.03]].map(([X, Y, Z]) => P2(X, Y, Z)), id = "mDrape";
      s2 += `<clipPath id="${id}"><path d="${MN.spline(pts, true)}"/></clipPath><path d="${MN.spline(pts, true)}" fill="${SA[1]}" stroke="#1a1328" stroke-width="2"/><g clip-path="url(#${id})">`;
      const dm = Math.floor(sl * 0.6 / 0.05), df = sl * 0.6 - dm * 0.05;   // continuous travel: the colour index moves with the wrap (no stripe flicker)
      for (let i = -2; i < 26; i++) { const Y0 = top - (i * 0.05 - df), Y1 = Y0 - 0.035; if (Y1 > top || Y0 < bot - 0.08) continue; const q = [[xa - 0.05, Y0, zf], [xb + 0.05, Y0, zf], [xb + 0.05, Y1, zf], [xa - 0.05, Y1, zf]].map(([X, Y, Z]) => P2(X, Y, Z)); s2 += `<polygon points="${q.map((p) => p.map((v) => v.toFixed(1)).join(",")).join(" ")}" fill="${SA[(i + dm + 20) % SA.length]}"/>`; }
      for (const f of [0.2, 0.4, 0.6, 0.8]) { const a = P2(lerp(xa, xb, f), top, zf), b = P2(lerp(xa, xb, 0.5 + (f - 0.5) * 0.5), bot, zf - 0.04); s2 += `<path d="M${a[0].toFixed(1)},${a[1].toFixed(1)} L${b[0].toFixed(1)},${b[1].toFixed(1)}" stroke="#0a0612" stroke-width="${(0.012 * r.P(cx, top, zf).s).toFixed(1)}" opacity="0.35" filter="url(#mBlur3)"/>`; }   // tension folds toward the pull below
      s2 += `</g>`; } }
  s2 += `<defs><linearGradient id="mEndFg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#06040e" stop-opacity="0"/><stop offset="1" stop-color="#06040e" stop-opacity="0.8"/></linearGradient></defs>`;
  { const q = r.P(cx, FH - 0.02, R.bedV.z0); s2 += `<rect x="0" y="${q.y.toFixed(1)}" width="1080" height="${Math.max(0, 1920 - q.y).toFixed(1)}" fill="url(#mEndFg)"/>`; }   // the footboard falls into the dark
  s2 += hookSvg;
  return MN.frame(s2);
}
// it feels the covered foot through the blanket, then slides back off the edge (2D close on his blanket's edge, candle-lit)
export function feelBack(t, o = {}) {
  MN.mood({ candle: 0.9, moon: 0.8 });
  const cam = { x: 0.52, y: 1.15, z: 4.05, f: 1500, h0: 900, pitch: 48 }, r = MN.room(t, { cam });
  const flap = [{ X: R.bedT.x0 + 0.05, Z: 4.62, rx: 0.1, rz: 0.16, h: 0.08 }, { X: R.bedT.x0 + 0.11, Z: 4.5, rx: 0.06, rz: 0.11, h: 0.08 }, { X: R.bedT.x0 + 0.11, Z: 4.4, rx: 0.045, rz: 0.04, h: 0.1 }];   // v2: his covered foot (instep + toes) under the palm
  const bt = blanketT(cam, t, { extra: flap, relief: 0.5 });
  const rb = clamp(o.retreat ?? 0), p = r.P(R.bedT.x0 + 0.1 - 0.3 * ease(rb), R.top + 0.13 - 0.1 * ease(rb), 4.55 - 0.08 * rb);
  const h = MN.hand(p.x, p.y, p.s / 100, { pose: rb > 0 ? "retreat" : "feel", from: rb > 0 ? "feel" : undefined, amt: rb > 0 ? clamp(rb * 2) : undefined, press: o.press ?? (0.5 + 0.5 * Math.sin(t * 3)), view: { yaw: 20, pitch: 55 }, yaw: -20, rim: 1, rimSide: [-1, -0.5], rimCol: MN.LIGHT.CANDLE, t, end: 0.8 });
  INFO.hand = h.bbox;
  return MN.frame(r.back + r.beds.T.back + bt.svg + h.shadow + h.svg + r.beds.T.front);
}
export function relief(t, o = {}) {
  // v2 (Fable R1 #4): the held moment's camera, looser; the blanket is smooth again; her face 30 % of the frame width
  const cx = (R.bedV.x0 + R.bedV.x1) / 2;
  return held(t, { cam: { x: cx, y: 1.3, z: 5.0, f: 1700, h0: 1240, pitch: 64 }, lump: o.lump ?? 0, hdy: o.hdy, hdx: o.hdx, exhale: o.exhale, z1: o.z1, head: { relief: 1, blink: 0.85, lookY: -0.3, fear: 0, hold: 0, lookX: 0, ...(o.head ?? {}) } });
}
export function lumpCrawl(t, o = {}) {
  // 5c (v2, Fable R1 #3): the held moment's oblique camera, pulled back: the lump (28 cm, 30 % of the blanket's width) has left her
  // feet and crawls up toward her chin, the first finger ridges just showing; her eyes on it over the hem
  const cx = (R.bedV.x0 + R.bedV.x1) / 2;
  return held(t, { cam: { x: cx, y: 1.5, z: 4.72, f: 1500, h0: 1180, pitch: 58 }, z0: 4.3, fingers: o.fingers ?? 0.42, lumpDX: 0.0, lumpZ: o.lumpZ ?? (4.86 + 0.02 * t), head: { fear: 0.8, lookY: 1, hold: 1, ...(o.head ?? {}) } });
}
// HELD MOMENT: her face on the pillow, the blanket at her chin, candle from the right; under the blanket five ridges reach her chin
export function held(t, o = {}) {
  // v2 (Fable R1 #3): an oblique view from her chest toward her face, so the blanket has relief: the hem curves round her neck
  // over two shoulder mounds, five embossed finger ridges (candle-lit on one side, shadowed on the other) bend the stripes as
  // they reach her chin. Her eyes sit at y ~780, clear of the caption band.
  MN.mood({ candle: 0.95, moon: 0.7 });
  const cx = (R.bedV.x0 + R.bedV.x1) / 2, cam = o.cam ?? { x: cx, y: 1.32, z: 5.08, f: 1900, h0: 1640, pitch: 70 }, r = MN.room(t, { cam });
  const br = 0.5 + 0.5 * Math.sin(t * 1.4), creep = clamp(o.creep ?? (0.7 + 0.1 * t));
  const bv = MN.cloth(cam, { x0: cx - 0.34, x1: cx + 0.34, z0: o.z0 ?? 4.75, z1: o.z1 ?? 5.635, noEdge: 1, noDrape: 1, hlSoft: 1, blurMin: 34, blurMax: 40, flatBase: 0.8, hemW: 0.03, hemCol: "#cdbb98", y: R.top + 0.04,
    bumps: MN.valeriaBumps({ onBack: 1, lump: o.lump ?? 1, fingers: o.fingers ?? 1, lumpX: cx + (o.lumpDX ?? 0.03), lumpZ: o.lumpZ ?? lerp(5.06, 5.2, creep), breath: br }), colAt: (u, v) => MN.sarapeCol(0.98, 1.45)(u + 0.15, v + 0.68),
    nx: 210, nz: 200, relief: 1.1, light: { candleK: 1.3, moonSoft: 2 }, folds: [[cx - 0.3, 4.8, cx - 0.2, 5.45, 0.03], [cx + 0.29, 4.8, cx + 0.22, 5.4, -0.03], [cx - 0.12, 4.78, cx - 0.16, 5.0, 0.02], [cx + 0.2, 5.0, cx + 0.12, 5.3, 0.02]] }, t);
  const p = r.P(cx + (o.hdx ?? 0), R.top + 0.13 + (o.hdy ?? 0), 5.70), k = p.s / 100;   // o.hdx (R2 5.2): her head and braid come in from the aisle side and settle
  let s = r.back + r.beds.V.back;
  if ((o.z1 ?? 5.635) < 5.6) { const pj = MN.mul(MN.PAL.pjV, MN.M.ambC), stc = MN.mul(MN.PAL.star, MN.M.ambC), ex = (o.exhale ?? 0) * 0.015, P2 = (X, Y, Z) => { const q = r.P(X, Y, Z); return [q.x, q.y]; };   // Sol r1 #34: her star-pyjama top where the hem has slid off
    s += `<path d="${MN.spline([[cx - 0.2, 0.06, 5.58], [cx - 0.19, 0.12 - ex, 5.35], [cx - 0.16, 0.11 - ex, 4.8], [cx + 0.16, 0.11 - ex, 4.8], [cx + 0.19, 0.12 - ex, 5.35], [cx + 0.2, 0.06, 5.58]].map(([X, Y, Z]) => P2(X, R.top + Y, Z)), true)}" fill="${pj}" stroke="#1a1328" stroke-width="2"/>`;
    for (let i = 0; i < 7; i++) { const q = r.P(cx - 0.14 + 0.28 * ((Math.sin(i * 127.1 + 311.7) * 43758.5453) % 1 + 1) % 1, R.top + 0.125, 4.85 + 0.6 * ((Math.sin((i + 9) * 127.1 + 311.7) * 43758.5453) % 1 + 1) % 1); s += `<circle cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="${(0.008 * q.s).toFixed(1)}" fill="${stc}"/>`; } }
  s += `<ellipse cx="${p.x}" cy="${p.y + 3 * k}" rx="${12 * k}" ry="${8 * k}" fill="#0a0818" opacity="0.4" filter="url(#mBlur8)"/>`;
  if ((o.z1 ?? 5.635) < 5.6) { const VN = valNeck(r, [cx, R.top + 0.11, 5.56], [cx, R.top + 0.12 + (o.hdy ?? 0), 5.64], k); s += VN.neck + VN.collar; }   // heads attached (Jonny 2 Dec)
  (INFO.heads ??= []).push({ x: p.x, y: p.y, r: 10 * k });
  const hArgs = { who: "V", turn: 0.05, tilt: 4, lookX: 0.1, lookY: 1, fear: 1, hold: 0.7, breath: 0.6, t, light: { key: [1, 0.1], warm: 1 }, braid: { ang: -120, len: 26, side: 1 }, ...(o.head ?? {}) };
  const cutOn = (o.z1 ?? 5.635) >= 5.6; CUT = cutOn ? chinCut(p, k, hArgs.tilt, hArgs.turn) : null;
  if (CUT) s += CUT.behind;
  s += MN.kidHead(p.x, p.y, k, hArgs);
  s += quilt(bv, cam, o.z1 ?? 5.635, cx + (o.hdx ?? 0));   // R2 1.8: the quilt with the U-dip under her chin
  return MN.frame(s);
}
export function door(t) {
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
  const cp = P(XW - 0.42, 0, dz0 + 0.1), ck = cp.s / 100; (INFO.heads ??= []).push({ x: cp.x + 21 * ck, y: cp.y - 30 * ck, r: 10 * ck }); s += MN.cat(cp.x, cp.y, ck, { pose: "scratch", dir: 1, tail: 1, meow: 0.6 + 0.4 * Math.sin(t * 2), t, amb: "#e0ccc0" });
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
  const P = [["creep", { walk: 0.25, view: { yaw: -40, pitch: 35 } }], ["drum", { drum: 0.2, view: { yaw: -40, pitch: 35 } }], ["rise", { view: { yaw: 0, pitch: 6 }, bristle: 0.6 }],
    ["climbB", { view: { yaw: 90, pitch: 8 } }], ["point", { roll: 40, pitch: 18, view: { yaw: 140, pitch: 30 } }], ["feel", { view: { yaw: 20, pitch: 55 }, press: 0.6 }],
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
const HPOSE = [["creep", { walk: 0.25, view: { yaw: -40, pitch: 35 } }], ["drum", { drum: 0.2, view: { yaw: -40, pitch: 35 } }], ["rise", { view: { yaw: 0, pitch: 6 }, bristle: 0.6 }],
  ["climbB", { view: { yaw: 90, pitch: 8 } }], ["point", { roll: 40, pitch: 18, view: { yaw: 140, pitch: 30 } }], ["feel", { view: { yaw: 20, pitch: 55 }, press: 0.6 }],
  ["retreat", { view: { yaw: 150, pitch: 25 } }], ["sense", { view: { yaw: -70, pitch: 18 }, bristle: 0.8 }], ["rest", { view: { yaw: -30, pitch: 45 } }]];
function handPose(i) {
  MN.mood({ candle: 0.6, moon: 1 }); const [p, o] = HPOSE[i];
  let s = `<rect width="1080" height="1920" fill="#34345a"/><rect y="1180" width="1080" height="740" fill="#2a2a48"/>`;
  const h = MN.hand(540, p === "climbB" ? 1300 : 1180, p === "climbB" || p === "sense" ? 40 : 31, { pose: p, ...o, rim: 0.9, rimSide: [0.4, -1], t: 0.3, end: 0.6 }); s += h.shadow + h.svg;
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
