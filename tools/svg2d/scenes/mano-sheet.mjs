// Design sheet for lib/legend-mano.mjs (MN): "La Mano Peluda" (Mexico). One still per second; t = 0 is FRAME 0 (F1).
//   node tools/svg2d/render.mjs tools/svg2d/scenes/mano-sheet.mjs /tmp/mano.mp4 --stills 0,1,2,...,27 --dir <dir>
// Opening (director, 1 Dec: no cut away from the threat before 10 s; it all stays in the bedroom):
//   0 frame 0, under the bed (0-2 s) · 1 punch-in under the foot (2-4) · 2 it climbs his bed leg (4-6.5) · 3 Valeria awake, the lump at
//   her feet (6.5-8.5) · 4 the fingertip touches the sock (8.5-10.5)
// Story: 5 the name (fingers drum the tile) · 6 the thief's hand (it rises on its wrist) · 7 feet under the blanket (she tucks in, the cat
//   dives) · 8 Tomi sprawled · 9 tk tk under his bed · 10 she holds her breath · 11 it senses her (rehook ~25 s) · 12 she flips his
//   blanket · 13 it feels the blanket, slides back · 14 relief · 15 the cat at the door · 16 the lump crawls · 17 HELD MOMENT
// Design cells: 18 Valeria turnaround · 19 Valeria acting heads · 20 Tomi turnaround + poses · 21 the cat · 22 the hand poses ·
//   23-26 the room in each light state (candle / moon / door / all) · 27 frame 0 late (t = 2.4) · t >= 100: frame 0 at t - 100 (the strip)
import * as MN from "../lib/legend-mano.mjs";
import { attachedArm } from "../lib/limbs.mjs";
import { mix } from "../lib/legend.mjs";

export const W = 1080, H = 1920, FPS = 30, DUR = 28;
export const SHOTS = ["frame 0: it walks to his foot", "punch-in: under the foot", "it climbs the bed leg", "Valeria awake, the lump", "fingertip on the sock",
  "the name: fingers drum", "a thief's hand", "feet under the blanket", "her little brother didn't", "tk... tk...", "she holds her breath", "it senses her",
  "she flips his blanket", "it feels, slides back", "safe", "the cat at the door", "the lump crawls", "HELD MOMENT",
  "Valeria turnaround", "Valeria acting", "Tomi turnaround + poses", "the cat", "the hand: poses", "light: candle", "light: moon", "light: door", "light: all", "frame 0 (late)"];
const R = MN.ROOM, U = MN.UNDER, clamp = (u) => Math.min(1, Math.max(0, u)), lerp = (a, b, u) => a + (b - a) * u, ease = (u) => u * u * (3 - 2 * u);

// ---------------------------------------------------------------- the opening, under the bed
// FRAME 0: the hand walks out from under Valeria's bed (where we are) toward Tomi's hanging foot in the striped sock; its long moon shadow
export function frame0(t, o = {}) {
  MN.mood({ candle: 0.7, moon: 1 });
  const s = MN.underBed(t, { fringe: 0.45, twitch: Math.max(0, Math.sin(t * 5.5 - 1)) * clamp(t / 0.3), ...o });
  const u = clamp(t / 2.5), X = 0.58 - u * 0.12, Z = 0.2 + u * 0.08;
  const h = MN.hand(0, 0, 1, { pose: "walk", walk: t * 0.9, world: { P: s.P, X, Z, heading: 158 - u * 6 }, rim: 0.8, rimSide: [0.3, -1], t, cast: { sy: 2.0, skew: 0.25, op: 0.45 } });
  return MN.frame(s.back + s.floor + s.light + s.tomi + h.cast + h.shadow + h.svg + s.front);
}
function punchIn(t) {
  MN.mood({ candle: 0.75, moon: 1 });
  const s = MN.underBed(t, { cam: U.punch, fringe: 0.3, twitch: 0.4 + 0.4 * Math.sin(t * 4) });
  const h = MN.hand(0, 0, 1, { pose: "sense", world: { P: s.P, X: 0.44, Z: 0.79, heading: 150 }, rim: 0.8, rimSide: [0.2, -1], t, cast: { sy: 1.6, skew: 0.2, op: 0.4 } });
  return MN.frame(s.back + s.floor + s.light + s.tomi + h.cast + h.shadow + h.svg + s.front);
}
function climb(t) {
  MN.mood({ candle: 0.75, moon: 1 });
  const s = MN.underBed(t, { cam: { x: 0.57, y: 0.2, z: 0.12, f: 1150, h0: 1080, pitch: -8 }, fringe: 0.5, lift: 0.4, liftX: 0.6, twitch: 0.2 });
  const BL = U.bedLeg, legZ = -s.P(BL.X, 0.15, BL.Z).z * 100, h = MN.hand(0, 0, 1, { pose: "climb", world: { P: s.P, X: BL.X - 0.01, Y: 0.16 + 0.02 * Math.sin(t * 2), Z: BL.Z - 0.05, heading: 160 }, yaw: 0, rim: 1.4, rimSide: [-1, -0.5], rimCol: MN.LIGHT.CANDLE, t, split: undefined, end: 0.6 });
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
  const s = MN.underBed(t, { cam: U.floor, props: [["marble", 0.5, 0.58]], foot: 0 });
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
  const s = MN.underBed(t, { cam: { ...U.cam, z: U.cam.z + 0.12, f: 1250, h0: 900 }, lift: 0.55 + 0.25 * Math.sin(t * 3), liftX: 0.62, glint: 0.9, fringe: 0.8 });
  return MN.frame(s.back + s.floor + s.light + s.tomi + s.front);
}
// it senses her: it stops in the stripe and turns its fingers toward Valeria's bed (toward us, under her bed)
function sense(t) {
  MN.mood({ candle: 0.6, moon: 1 });
  const s = MN.underBed(t, { fringe: 0.2 });
  const h = MN.hand(0, 0, 1, { pose: "sense", from: "walk", amt: 0.85 + 0.15 * Math.sin(t * 2), world: { P: s.P, X: 0.46, Z: 0.42, heading: -96 }, bristle: 0.8, rim: 1, rimSide: [0.1, -1], t, cast: { sy: 1.8, skew: 0.1, op: 0.45 } });
  return MN.frame(s.back + s.floor + s.light + s.tomi + h.cast + h.shadow + h.svg + s.front);
}

// ---------------------------------------------------------------- the room
const blanketV = (cam, t, o = {}) => MN.cloth(cam, { x0: R.bedV.x0 - 0.04, x1: R.bedV.x1 + 0.04, z0: R.bedV.z0 + 0.02, z1: o.z1 ?? 5.56, y: R.top + 0.04, bumps: MN.valeriaBumps(o), colAt: MN.sarapeCol(0.98, 1.45), fringe: o.fringe ?? 0.3, fringeCol: "#e6d4ac", nx: o.nx ?? 60, nz: o.nz ?? 120, soft: o.soft ?? 2.5 }, t);
const blanketT = (cam, t, o = {}) => { const B = { x0: R.bedT.x0 - 0.04, x1: R.bedT.x1 + 0.04, z0: R.bedT.z0 + 0.02, z1: o.z1 ?? 5.5 }, cl = MN.cloth(cam, { ...B, y: R.top + 0.04, bumps: [...MN.tomiBumps(o), ...(o.extra ?? [])], colAt: MN.dinoCol(0.98, 1.4), fringe: 0.3, hemCol: "#e8d8a0", relief: 0.42, nx: o.nx ?? 60, nz: o.nz ?? 110, soft: o.soft ?? 4 }, t); cl.svg += MN.dinoPrint(cam, cl.top, B.x0, B.x1, B.z0, B.z1 - 0.1, t); return cl; };
// Valeria's head on the pillow (lying on her side, facing the gap), the braid across the pillow
function valeriaInBed(r, t, o = {}) {
  const cx = (R.bedV.x0 + R.bedV.x1) / 2, p = r.P(cx + (o.onBack ? 0 : 0.03), R.top + 0.15, 5.66), k = p.s / 100;
  const head = { who: "V", turn: o.onBack ? 0 : 0.7, tilt: o.onBack ? 0 : -6, lookX: o.lookX ?? 0.6, lookY: o.lookY ?? 0, blink: o.blink ?? 0, fear: o.fear ?? 0, hold: o.hold ?? 0, breath: o.breath ?? 0, relief: o.relief ?? 0, talk: o.talk ?? 0, t, braid: { ang: o.onBack ? -60 : -110, len: 24, sway: 0 } };
  let s = `<ellipse cx="${p.x}" cy="${p.y + 2 * k}" rx="${11 * k}" ry="${7 * k}" fill="#0a0818" opacity="0.35" filter="url(#mBlur8)"/>`;   // her head sinks into the pillow
  s += MN.kidHead(p.x, p.y, k, head);
  return s;
}
function tomiInBed(r, t, o = {}) {
  const cx = (R.bedT.x0 + R.bedT.x1) / 2, p = r.P(cx - 0.02, R.top + 0.14, 5.68), k = p.s / 100;
  let s = `<ellipse cx="${p.x}" cy="${p.y + 2 * k}" rx="${11 * k}" ry="${7 * k}" fill="#0a0818" opacity="0.35" filter="url(#mBlur8)"/>`;
  // the arm thrown over his head (attached at the shoulder, under the blanket's edge)
  const sh = r.P(cx + 0.14, R.top + 0.1, 5.42), wr = r.P(cx + 0.1, R.top + 0.14, 5.88), RR = 6;
  const arm = `<g transform="scale(${1 / RR})">${attachedArm({ root: { x: sh.x * RR, y: sh.y * RR }, hand: { x: wr.x * RR, y: wr.y * RR }, scale: 5.4 * k / 176 * RR, sleeve: MN.mul(MN.PAL.shirtT, MN.M.ambC), skin: MN.mul(MN.PAL.skinT, MN.M.ambC), pose: "open", W: W * RR, H: H * RR })}</g>`;
  s += MN.kidHead(p.x, p.y, k, { who: "T", sleep: 1, tilt: o.tilt ?? 14, turn: 0.15, t });
  return { head: s, arm };
}
function roomShot(t, o = {}) {
  const cam = o.cam ?? R.cam.wide, r = MN.room(t, { cam });
  const bv = blanketV(cam, t, o.v ?? {}), bt = blanketT(cam, t, o.t ?? {});
  const tom = tomiInBed(r, t, o.tomi ?? {});
  let tomiLeg = "";
  if (o.leg !== false) {   // his foot over the edge of the bed, in the gap
    const kn = r.P(R.bedT.x0 - 0.01, R.top + 0.06, 4.62), kk = kn.s / 100;
    tomiLeg = MN.legFoot(kn.x, kn.y, kk, { sock: 1, twitch: o.twitch ?? 0, flip: 1, rot: 4, foot: 30, len: 26, light: 1 }).svg;
  }
  let lump = "";
  const body = r.back + r.beds.V.back + (o.vhead === false ? "" : valeriaInBed(r, t, o.vh ?? {})) + bv.svg + (o.overV ?? "") + r.beds.V.front
    + r.beds.T.back + tom.head + tomiLeg + bt.svg + tom.arm + (o.overT ?? "") + r.beds.T.front + (o.front ?? "");
  return MN.frame(body + lump);
}
function valeriaAwake(t) { MN.mood({ candle: 0.8, moon: 0.9 }); return roomShot(t, { cam: R.cam.valeria, v: { lump: 1, breath: 0.5 + 0.5 * Math.sin(t * 2) }, vh: { lookX: 0.8, lookY: 0.2, fear: 0.35 } }); }
function tuck(t) {
  MN.mood({ candle: 0.8, moon: 0.9 });
  const cam = R.cam.valeria, r = MN.room(0, { cam }), p = r.P(-0.62, R.top + 0.22, 4.28), k = p.s / 100;
  // the cat dives under her blanket at the foot end: rump, legs and tail still out
  const catSvg = MN.cat(p.x, p.y, k, { pose: "dive", dir: -1, tail: 0.8, t });
  return roomShot(t, { cam, v: { lump: 0.35, tuck: 1 }, vh: { lookX: -0.2, lookY: 0.6, relief: 0.2 }, overV: catSvg });
}
function sprawled(t) { MN.mood({ candle: 0.8, moon: 0.9 }); return roomShot(t, { cam: R.cam.tomi, t: { kick: 0.4 }, twitch: 0.5 }); }
function holdBreath(t) {
  MN.mood({ candle: 0.85, moon: 0.8 });
  const cam = { x: -0.88, y: 1.3, z: 5.55, f: 1700, h0: 900, pitch: 89.5 }, r = MN.room(t, { cam }), bv = blanketV(cam, t, { lump: 1, breath: 0.2, nx: 50, nz: 70 });
  return MN.frame(r.back + r.beds.V.back + valeriaInBed(r, t, { lookX: 1, lookY: 0.4, hold: 1, breath: 1, fear: 0.5 }) + bv.svg + r.beds.V.front);
}
function flip(t) {
  MN.mood({ candle: 0.85, moon: 0.9 });
  const cam = { x: 0.02, y: 1.02, z: 3.55, f: 1150, h0: 780, pitch: 15 }, r = MN.room(t, { cam }), bv = blanketV(cam, t, { lump: 1, tuck: 1 });
  const flap = [{ X: R.bedT.x0 + 0.06, Z: 4.62, rx: 0.1, rz: 0.17, h: 0.08 }], bt = blanketT(cam, t, { extra: flap });
  const tom = tomiInBed(r, t, {});
  // Valeria leans out over her bed's edge: head and shoulder over the gap, the arm across to his blanket's hem (her feet stay under hers)
  const sh = r.P(-0.16, R.top + 0.22, 4.96), hd = r.P(-0.15, R.top + 0.36, 5.08), wr = r.P(R.bedT.x0 + 0.04, R.top + 0.1, 4.74), k = hd.s / 100, RR = 6, pj = MN.mul(MN.PAL.pjV, MN.M.ambC);
  const shoulder = `<path d="M${sh.x - 22 * k},${sh.y + 14 * k} Q${sh.x - 20 * k},${sh.y - 9 * k} ${sh.x - 2 * k},${sh.y - 8 * k} Q${sh.x + 12 * k},${sh.y - 6 * k} ${sh.x + 10 * k},${sh.y + 6 * k} Q${sh.x + 2 * k},${sh.y + 16 * k} ${sh.x - 22 * k},${sh.y + 14 * k} Z" fill="${pj}" stroke="#1a1328" stroke-width="2"/>`;
  const bed = r.P(-0.5, R.top + 0.12, 5.0), bed2 = r.P(-0.5, R.top + 0.1, 4.75);
  const torsoV = `<path d="M${bed.x},${bed.y - 6 * k} Q${(bed.x + sh.x) / 2},${sh.y - 14 * k} ${sh.x + 6 * k},${sh.y - 6 * k} Q${sh.x + 10 * k},${sh.y + 8 * k} ${sh.x - 4 * k},${sh.y + 14 * k} Q${(bed2.x + sh.x) / 2},${bed2.y + 4 * k} ${bed2.x},${bed2.y} Z" fill="${pj}" stroke="#1a1328" stroke-width="2"/>`;
  const arm = `<g transform="scale(${1 / RR})">${attachedArm({ root: { x: sh.x * RR, y: sh.y * RR }, hand: { x: wr.x * RR, y: wr.y * RR }, scale: 6.6 * k / 176 * RR, sleeve: pj, skin: MN.mul(MN.PAL.skinV, MN.M.ambC), pose: "grip", W: W * RR, H: H * RR })}</g>`;
  const head = MN.kidHead(hd.x, hd.y, k * 1.12, { who: "V", turn: 0.75, tilt: 12, lookX: 0.8, lookY: 0.8, hold: 1, breath: 0.6, fear: 0.45, braid: { ang: 40, len: 24, sway: 0.6 }, t });
  return MN.frame(r.back + r.beds.V.back + bv.svg + r.beds.V.front + r.beds.T.back + tom.head + bt.svg + tom.arm + r.beds.T.front + torsoV + arm + head);
}
// it feels the covered foot through the blanket, then slides back off the edge (2D close on his blanket's edge, candle-lit)
function feelBack(t) {
  MN.mood({ candle: 0.9, moon: 0.8 });
  const cam = { x: 0.52, y: 1.15, z: 4.05, f: 1500, h0: 900, pitch: 48 }, r = MN.room(t, { cam });
  const flap = [{ X: R.bedT.x0 + 0.05, Z: 4.62, rx: 0.1, rz: 0.16, h: 0.08 }], bt = blanketT(cam, t, { extra: flap, nx: 36, nz: 60 });
  const p = r.P(R.bedT.x0 + 0.1, R.top + 0.13, 4.55);
  const h = MN.hand(p.x, p.y, p.s / 100, { pose: "feel", press: 0.5 + 0.5 * Math.sin(t * 3), view: { yaw: 20, pitch: 55 }, yaw: -20, rim: 1, rimSide: [-1, -0.5], rimCol: MN.LIGHT.CANDLE, t, end: 0.8 });
  return MN.frame(r.back + r.beds.T.back + bt.svg + h.shadow + h.svg + r.beds.T.front);
}
function relief(t) { MN.mood({ candle: 0.8, moon: 0.9 }); return roomShot(t, { cam: R.cam.valeria, v: { lump: 1, onBack: 1, breath: 0.4 }, vh: { onBack: 1, relief: 1, blink: 0.85, lookY: -0.3 } }); }
function lumpCrawl(t) {
  // 5c, the blanket close from above: the lump at her feet shifts and crawls up toward her chin, five fingers' worth of ridges
  MN.mood({ candle: 0.85, moon: 0.8 });
  const cx = (R.bedV.x0 + R.bedV.x1) / 2, cam = { x: cx, y: 1.72, z: 5.06, f: 1250, h0: 960, pitch: 89.5 }, r = MN.room(t, { cam });
  const bv = MN.cloth(cam, { x0: R.bedV.x0 - 0.04, x1: R.bedV.x1 + 0.04, z0: 4.3, z1: 5.612, noDrape: 1, hemW: 0.03, hemCol: "#cdbb98", soft: 2.5, y: R.top + 0.04,
    bumps: MN.valeriaBumps({ onBack: 1, lump: 1, fingers: 0.75, lumpX: cx + 0.02, lumpZ: 4.86 + 0.012 * t, breath: 0.5 }), colAt: (u, v) => MN.sarapeCol(0.98, 1.45)(u, v + 0.9), nx: 110, nz: 160, relief: 1.15 }, t);
  const p = r.P(cx, R.top + 0.15, 5.685), k = p.s / 100;
  let s = r.back + r.beds.V.back + `<ellipse cx="${p.x}" cy="${p.y + 3 * k}" rx="${12 * k}" ry="${8 * k}" fill="#0a0818" opacity="0.4" filter="url(#mBlur8)"/>`;
  s += MN.kidHead(p.x, p.y, k, { who: "V", turn: 0, tilt: 2, lookY: 1, fear: 0.8, hold: 1, breath: 1, t, light: { key: [1, 0.1], warm: 1 }, braid: { ang: -100, len: 26 } });
  return MN.frame(s + bv.svg);
}
// HELD MOMENT: her face on the pillow, the blanket at her chin, candle from the right; under the blanket five ridges reach her chin
export function held(t, o = {}) {
  MN.mood({ candle: 0.9, moon: 0.7 });
  const cx = (R.bedV.x0 + R.bedV.x1) / 2, cam = { x: cx, y: 1.45, z: 5.44, f: 2000, h0: 960, pitch: 89.5 }, r = MN.room(t, { cam });
  const br = 0.5 + 0.5 * Math.sin(t * 1.4), creep = clamp(o.creep ?? (0.7 + 0.1 * t));
  const bv = MN.cloth(cam, { x0: cx - 0.26, x1: cx + 0.26, z0: 5.0, z1: 5.612, noEdge: 1, noDrape: 1, hemW: 0.026, hemCol: "#cdbb98", soft: 3, y: R.top + 0.04, bumps: MN.valeriaBumps({ onBack: 1, lump: 1, fingers: 1, lumpX: cx + 0.02, lumpZ: lerp(5.12, 5.28, creep), breath: br }), colAt: (u, v) => MN.sarapeCol(0.98, 1.45)(u + 0.23, v + 0.93), nx: 140, nz: 160, relief: 0.8, light: { candleK: 1.2 } }, t);
  const p = r.P(cx, R.top + 0.15, 5.685), k = p.s / 100;
  let s = r.back + r.beds.V.back;
  s += `<ellipse cx="${p.x}" cy="${p.y + 3 * k}" rx="${12 * k}" ry="${8 * k}" fill="#0a0818" opacity="0.4" filter="url(#mBlur8)"/>`;
  s += MN.kidHead(p.x, p.y, k, { who: "V", turn: 0.05, tilt: 4, lookX: 0.1, lookY: 1, fear: 1, hold: 0.7, breath: 0.6, t, light: { key: [1, 0.1], warm: 1 }, braid: { ang: -100, len: 26 } });
  s += bv.svg;
  return MN.frame(s);
}
function door(t) {
  // the hallway (5e): Talavera-edged floor tiles, a warm lamp on a small table, the closed bedroom door on the right wall; the cat scratches it
  MN.mood({ candle: 0, moon: 0.4, door: 0 });
  const c = { x: 0, y: 0.5, z: 0, f: 1000, h0: 1150, pitch: 6 }, P = (X, Y, Z) => MN.Pc(c, X, Y, Z), Q = (pts, col, ex = "") => `<polygon points="${pts.map(([X, Y, Z]) => { const p = P(X, Y, Z); return `${p.x.toFixed(1)},${p.y.toFixed(1)}`; }).join(" ")}" fill="${col}" ${ex}/>`;
  const lampP = [-0.55, 0.95, 3.2], L = (base, X, Y, Z) => { const d = Math.hypot(X - lampP[0], Y - lampP[1], Z - lampP[2]); return mix(MN.mul(base, "#4a4870"), MN.mul(base, "#ffd8a0"), clamp(1.4 / (1 + (d / 0.9) ** 2))); };
  let s = `<rect width="1080" height="1920" fill="${L("#e8d8b8", 0, 1, 6)}"/>`;
  for (let i = 0; i < 12; i++) for (let j = 0; j < 4; j++) { const Z0 = 0.5 + i * 0.5, Y0 = j * 0.7; s += Q([[-0.7, Y0, Z0], [-0.7, Y0, Z0 + 0.5], [-0.7, Y0 + 0.7, Z0 + 0.5], [-0.7, Y0 + 0.7, Z0]], L("#e8d8b8", -0.7, Y0 + 0.35, Z0 + 0.25)) + Q([[0.7, Y0, Z0], [0.7, Y0, Z0 + 0.5], [0.7, Y0 + 0.7, Z0 + 0.5], [0.7, Y0 + 0.7, Z0]], L("#e8d8b8", 0.7, Y0 + 0.35, Z0 + 0.25)); }
  s += Q([[-0.7, 2.8, 6.5], [0.7, 2.8, 6.5], [0.7, 0, 6.5], [-0.7, 0, 6.5]], L("#d8c8a8", 0, 1, 6.5));
  for (let i = 0; i < 26; i++) for (let j = 0; j < 7; j++) { const Z0 = 0.3 + i * 0.25, X0 = -0.7 + j * 0.2, id = i * 7 + j, base = mix("#b8653e", "#8e4a2c", (Math.sin(id * 12.9898) * 43758.5453 % 1 + 1) % 1 * 0.6); s += Q([[X0 + 0.006, 0, Z0 + 0.006], [X0 + 0.194, 0, Z0 + 0.006], [X0 + 0.194, 0, Z0 + 0.244], [X0 + 0.006, 0, Z0 + 0.244]], L(base, X0 + 0.1, 0, Z0 + 0.12)); }
  for (const side of [-1, 1]) for (let i = 0; i < 40; i++) { const Z0 = 0.5 + i * 0.15, X = side * 0.699; const q = [[X, 0.15, Z0], [X, 0.15, Z0 + 0.15], [X, 0, Z0 + 0.15], [X, 0, Z0]].map(([a, b, cc]) => { const p = P(a, b, cc); return { x: p.x, y: p.y }; }); s += MN.talavera(q, 2000 + i * 3 + side, 1, { amb: L("#ffffff", X, 0.1, Z0) }); }
  // the bedroom door (right wall, near): dark wood panels, an iron latch, the dark gap under it
  const dz0 = 1.2, dz1 = 2.05, X = 0.698;
  s += Q([[X, 0, dz0], [X, 0, dz1], [X, 2.05, dz1], [X, 2.05, dz0]], L("#6e4a32", X, 1, 1.6), `stroke="#1a1328" stroke-width="3"`);
  for (const [a, b] of [[0.15, 0.95], [1.1, 1.9]]) s += Q([[X - 0.002, a, dz0 + 0.1], [X - 0.002, a, dz1 - 0.1], [X - 0.002, b, dz1 - 0.1], [X - 0.002, b, dz0 + 0.1]], L("#5a3a28", X, 1, 1.6), `stroke="#1a1328" stroke-width="1.6"`);
  s += Q([[X - 0.001, 0, dz0], [X - 0.001, 0, dz1], [X - 0.001, 0.016, dz1], [X - 0.001, 0.016, dz0]], "#06040e");
  for (let i = 0; i < 7; i++) { const z = dz0 + 0.12 + i * 0.02, a = P(X - 0.003, 0.32, z), b = P(X - 0.003, 0.18, z + 0.01); s += `<path d="M${a.x},${a.y} L${b.x},${b.y}" stroke="#e8d0a8" stroke-width="1.6" opacity="0.5"/>`; }   // old scratch marks in the wood
  const kb = P(X - 0.01, 1.0, dz0 + 0.12); s += `<circle cx="${kb.x}" cy="${kb.y}" r="7" fill="#2a2228" stroke="#1a1328" stroke-width="1.5"/>`;
  // the lamp on a small table (left), its warm pool
  const tb = P(-0.55, 0.7, 3.2); s += `<rect x="${tb.x - 60}" y="${tb.y}" width="120" height="14" fill="${L("#5a3a28", -0.55, 0.7, 3.2)}" stroke="#1a1328" stroke-width="2"/>` + `<path d="M${tb.x - 50},${tb.y + 14} L${tb.x - 44},${P(-0.55, 0, 3.2).y} M${tb.x + 50},${tb.y + 14} L${tb.x + 44},${P(-0.55, 0, 3.2).y}" stroke="#2a1a14" stroke-width="7"/>`;
  const lp = P(...lampP); s += `<circle cx="${lp.x}" cy="${lp.y}" r="520" fill="url(#mCandle)" opacity="0.55" style="mix-blend-mode:screen"/><path d="M${lp.x - 34},${lp.y + 18} L${lp.x - 22},${lp.y - 30} L${lp.x + 22},${lp.y - 30} L${lp.x + 34},${lp.y + 18} Z" fill="#f2d8a0" stroke="#1a1328" stroke-width="2"/><path d="M${lp.x - 6},${lp.y + 18} L${lp.x - 10},${tb.y} L${lp.x + 10},${tb.y} L${lp.x + 6},${lp.y + 18} Z" fill="#c8843a" stroke="#1a1328" stroke-width="1.6"/>`;
  // the cat: profile, a front paw raking the door, tail up, meowing
  const cp = P(0.52, 0, 1.62), ck = cp.s / 100; s += MN.cat(cp.x - 4 * ck, cp.y, ck, { pose: "scratch", dir: 1, tail: 1, meow: 0.6 + 0.4 * Math.sin(t * 2), t, amb: "#d8c0b0" });
  return MN.frame(s);
}

// ---------------------------------------------------------------- design cells
function bg(col = "#2e2c4c") { return `<rect width="1080" height="1920" fill="${col}"/><rect y="1500" width="1080" height="420" fill="#262440"/>`; }
function valeriaTurn(t) {
  MN.mood({ candle: 0.6, moon: 0.7 }); let s = bg();
  ["front", "q", "side", "back"].forEach((v, i) => { s += MN.kidBody(150 + i * 260, 1560, 5.4, { who: "V", view: v, arms: i === 2 ? undefined : [[-19, 70], [19, 70]] }); });
  s += MN.kidHead(540, 480, 26, { who: "V", turn: 0.35, lookX: 0.4, braid: { ang: 14, len: 24, side: 1 }, braidFront: 1, t });
  return MN.frame(s, { grade: 0.2 });
}
function valeriaActing(t) {
  MN.mood({ candle: 0.75, moon: 0.7 }); let s = bg("#2a2846");
  const cells = [{ turn: 0.6, lookX: 1, fear: 0.6 }, { turn: -0.2, hold: 1, breath: 1, lookX: -0.6, fear: 0.3 }, { turn: 0.1, relief: 1, blink: 0.9 }, { turn: 0, fear: 1, lookY: 1 }, { turn: 0.4, talk: 0.8, lookX: 0.3 }, { turn: -0.6, lookX: -1, lookY: 0.5, fear: 0.2 }];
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
    default: return frame0(2.4);
  }
}
