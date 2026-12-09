// Crime set bank: Hinterkaifeck (Dec 2026, base step 2b). Wraps the sets of crime-hk-rooms.mjs + crime-hk.mjs behind one
// interface. Nothing is redrawn: every draw() calls the source set function and only maps options. Brief: ./BANK-BRIEF.md.
//
//   import { SETS } from "./sets-hk.mjs";
//   const S = SETS["farm-bedroom"], K = mkCam(S.cams.bed.C, S.cams.bed.T, S.cams.bed.f3);
//   svg = S.draw(K, t, { ...S.cams.bed.o, light: { candle: 0.5 }, actors: [...] });   // -> svg string, 1080x1920 portrait
//
// Ids (cams n):  farm-bedroom 6 · farm-stube 5 · hallway 4 · cow-barn 3 · machine-shed 6 · barn-loft 4 · stair-ceiling 3
//                · police-wall 3 · farm-yard 5 · attic-old 1
// draw(K, t, o): K = mkCam object (oldcel3d). t seconds (drives flame, dust, snow). World metres: x right, y up, z forward.
//   o.light  { name: 0..1 }  see each entry's `lights`; a missing name keeps the source default; a native option in o wins.
//   o.actors [{ at: [x,y,z] feet, draw(ctx) -> svg, bias = 0, sort = at }]  ctx = { K, pos, S, k, t }, S = screen px of `at`
//            (1080x1920), k = px per metre at that depth. draw() returns svg in SCREEN px (draw at S, scale by k). Actors go
//            into the set's own depth-sorted `extra` cards, so furniture in front hides them (no actorsOnTop needed).
//   o.extra  the source's own cards [{ pos, mpp, build }] are kept and joined by the actors.
//   o.hide   ["family"] (stube: the family at the table) · ["mechanic"] (shed: the mechanic). Other names are ignored.
//   every other o key passes through to the source (see each entry's `opts`).
// cams[x].o = the native options the source video used with that view (spread it into o); optional.
import { mkCam, toCam } from "../oldcel3d.mjs";
import { setInk } from "../oldcel.mjs";
import * as R from "../crime-hk-rooms.mjs";
import * as X from "../crime-hk.mjs";

const MPP = 0.0021;   // card scale for actors (only used for culling; the actor draws in screen px)
// actors -> the source's depth-sorted `extra` card list. The card group is translate(S) scale(k); the inner group undoes it,
// so draw(ctx) works in plain screen px. `sort` shifts the depth bias so a different sort point orders it differently.
function actorExtras(K, t, actors) {
  return (actors || []).map((a) => {
    const sortZ = a.sort ? toCam(K, a.sort)[2] - toCam(K, a.at)[2] : 0;
    return { pos: a.at, mpp: a.mpp ?? MPP, bias: (a.bias || 0) + sortZ, build: (S, k) => { setInk(1); return `<g transform="scale(${1 / k}) translate(${-S[0]},${-S[1]})">${a.draw({ K, pos: a.at, S, k: K.f3 / toCam(K, a.at)[2], t })}</g>`; } };
  });
}
// light map: [name]: level -> native options; o wins over the mapped light
function wrap(fn, map = {}, hide = {}) {
  return (K, t, o = {}) => {
    const { light = {}, actors = [], hide: h = [], extra = [], ...native } = o, mapped = {};
    for (const [name, f] of Object.entries(map)) if (light[name] != null) Object.assign(mapped, f(light[name]));
    for (const name of h) if (hide[name]) Object.assign(mapped, hide[name]);
    return fn(K, t, { ...mapped, ...native, extra: [...extra, ...actorExtras(K, t, actors)] });
  };
}
const c3 = (name, C, T, f3, o) => [name, o ? { C, T, f3, o } : { C, T, f3 }];
const cams = (...a) => Object.fromEntries(a);
const mid = (a, b) => (a + b) / 2;
const B = R.BEDROOM, ST = R.STUBE, HL = R.HALL, BN = R.BARN, SH = R.SHED, LF = R.LOFT, SS = R.STAIRS, PO = R.POLICE, FM = X.FARM;
const bc = B.cams, sc = ST.cams, hc = HL.cams, bnc = BN.cams, shc = SH.cams, lc = LF.cams, stc = SS.cams, pc = PO.cams;
const farmOrbit = [12 + Math.sin(-0.25) * 22, 3.0, 4 - Math.cos(-0.25) * 22], yardLook = [17.6 + Math.sin(-0.375) * 12, 1.0, -2.8 + Math.cos(-0.375) * 12];

export const SETS = {
  "farm-bedroom": {
    from: "Hinterkaifeck (crime-hk-rooms.mjs bedroom3)",
    what: "low farm bedroom at night: double bed with featherbed, candle on nightstand, small window, plank door, crucifix",
    draw: wrap(R.bedroom3, { candle: (v) => ({ candle: v }) }),
    cams: cams(
      c3("bed-front", ...[bc.shot1.C, bc.shot1.T, bc.shot1.f3]), c3("ceiling-up", ...[bc.shot1end.C, bc.shot1end.T, bc.shot1end.f3]),
      c3("bed-high", ...[bc.shot11.C, bc.shot11.T, bc.shot11.f3]), c3("side-door", ...[bc.side.C, bc.side.T, bc.side.f3]),
      c3("modern-bedroom", bc.modern.C, bc.modern.T, bc.modern.f3, { modern: true }), c3("window", ...[bc.window.C, bc.window.T, bc.window.f3]),
    ),
    anchors: { bed: [0, B.bed.top, mid(B.bed.z0, B.bed.z1)], pillows: B.heads.andreas, candle: B.candle, flame: B.flame, window: [B.window.x, mid(...B.window.y), mid(...B.window.z)], door: [B.x1, 0.95, -0.47], crucifix: B.cross, ceiling: [0, B.Y, 1.2] },
    lights: { candle: "o.candle 0..1 (candle flame strength; 0 = nearly out)" },
    opts: "native options passed through: modern, bend [{x,z,amt,r}], dust 0..1, grip 0..1, candle, andreas / wife head expressions, night, grade",
  },
  "farm-stube": {
    from: "Hinterkaifeck (crime-hk-rooms.mjs stube3)",
    what: "farm parlour-kitchen: green tile stove, corner bench, table with oil lamp, two windows, crucifix, family seats",
    draw: wrap(R.stube3, { lamp: (v) => ({ lamp: v }) }, { family: { family: false } }),
    cams: cams(
      c3("table-low", ...[sc.shot6.C, sc.shot6.T, sc.shot6.f3]), c3("stove-corner", ...[sc.shot7.C, sc.shot7.T, sc.shot7.f3]),
      c3("ceiling-gap", sc.shot7up.C, sc.shot7up.T, sc.shot7up.f3, { dust: 1 }), c3("outside-window", ...[sc.window.C, sc.window.T, sc.window.f3]),
      c3("wide", ...[sc.wide.C, sc.wide.T, sc.wide.f3]),
    ),
    anchors: { table: [mid(ST.table.x0, ST.table.x1), ST.table.y, mid(ST.table.z0, ST.table.z1)], lamp: ST.lamp, flame: ST.flame, stove: [mid(ST.ofen.x0, ST.ofen.x1), ST.ofen.h, mid(ST.ofen.z0, ST.ofen.z1)], ovenDoor: ST.ovenDoor, window: [ST.window.x, mid(...ST.window.y), mid(...ST.window.z)], backWindow: [mid(...ST.backWindow.x), mid(...ST.backWindow.y), ST.backWindow.z], bowl: ST.bowl, ceilingGap: ST.dustSrc, seatAndreas: ST.seats.andreas, seatWife: ST.seats.wife, seatViktoria: ST.seats.viktoria, seatGirl: ST.seats.girl, seatBoy: ST.seats.boy },
    lights: { lamp: "o.lamp 0..1 (oil lamp over the table)" },
    opts: "native options passed through: ovenOpen 0..1, lamp, day 0..1, family, e {andreas,wife,viktoria,girl,boy}, dust 0..1, seats, night, grade",
  },
  hallway: {
    from: "Hinterkaifeck (crime-hk-rooms.mjs hallway3)",
    what: "farmhouse Fletz corridor: stone flags, key board with one empty hook, coats, stair doorway, shed door with broken padlock",
    draw: wrap(R.hallway3),
    cams: cams(c3("keys", ...[hc.keys.C, hc.keys.T, hc.keys.f3]), c3("hall", ...[hc.hall.C, hc.hall.T, hc.hall.f3]), c3("door", ...[hc.door.C, hc.door.T, hc.door.f3]), c3("lock", ...[hc.lock.C, hc.lock.T, hc.lock.f3])),
    anchors: { keyBoard: HL.keyBoard, stairDoor: [HL.stairDoor.x, 1.0, mid(...HL.stairDoor.z)], shedDoor: [0, 1.0, HL.shedDoor.z], padlock: HL.padlock, floorFar: [0, 0, 6.5] },
    lights: {},
    opts: "native options passed through: swing (degrees, the empty key hook), night 0|1 (1 = lantern on a nail instead of daylight), grade",
  },
  "cow-barn": {
    from: "Hinterkaifeck (crime-hk-rooms.mjs barn3)",
    what: "cow barn at night: three stalls with cows, hay piles, hay loft overhead, big plank door at the far end",
    draw: wrap(R.barn3),
    cams: cams(c3("hay-low", ...[bnc.hay.C, bnc.hay.T, bnc.hay.f3]), c3("door", ...[bnc.door.C, bnc.door.T, bnc.door.f3]), c3("door-near", [1.5, 1.25, 4.6], [0.1, 1.4, 10], 900)),
    anchors: { door: [0, 1.4, BN.door.z], stall1: [BN.cows[0][0], 0.7, BN.cows[0][1]], stall2: [BN.cows[1][0], 0.7, BN.cows[1][1]], stall3: [BN.cows[2][0], 0.7, BN.cows[2][1]], hay1: [BN.hay[0][0], 0.3, BN.hay[0][1]], hay2: [BN.hay[1][0], 0.3, BN.hay[1][1]], hay3: [BN.hay[2][0], 0.3, BN.hay[2][1]], loftFloor: [0, BN.Y, 5] },
    lights: {},
    opts: "native options passed through: door 0 (shut)..1 (open), lantern [x,y,z] world point of the lantern light, fgHay [[x,y,z]], day 0|1, grade",
  },
  "machine-shed": {
    from: "Hinterkaifeck (crime-hk-rooms.mjs shed3)",
    what: "machine shed: workbench with motor and pulley, feed cutter, ladder to the loft edge with straw, open side door with snow",
    draw: wrap(R.shed3, {}, { mechanic: { mechanic: false } }),
    cams: cams(
      c3("bench-hands", ...[shc.hands.C, shc.hands.T, shc.hands.f3]), c3("door-view", ...[shc.door.C, shc.door.T, shc.door.f3]), c3("crane", ...[shc.crane.C, shc.crane.T, shc.crane.f3]),
      c3("loft-over", ...[shc.over.C, shc.over.T, shc.over.f3]), c3("ladder", ...[shc.ladder.C, shc.ladder.T, shc.ladder.f3]), c3("bench-wide", [0.3, 1.4, -1.9], [2.2, 1.1, -0.7], 950),
    ),
    anchors: { motor: SH.motor, bench: [mid(SH.bench.x0, SH.bench.x1), SH.bench.y, mid(SH.bench.z0, SH.bench.z1)], mechanic: SH.mechanic, loftEdge: SH.loftEdge, ladderFoot: SH.ladder.foot, ladderTop: SH.ladder.top, door: [SH.door.x, 1.05, mid(...SH.door.z)] },
    lights: {},
    opts: "native options passed through: mechanic { pos, back, e, arms } | false, loftHollow 0..1, lamp { pos, k }, night, grade",
  },
  "barn-loft": {
    from: "Hinterkaifeck (crime-hk-rooms.mjs loft3)",
    what: "barn hay loft under a gable roof: straw mounds, three man-length hollows, roof slit of daylight, house-attic floor hatch",
    draw: wrap(R.loft3, { gap: (v) => ({ gapLight: v }), hatch: (v) => ({ hatchGlow: v }) }),
    cams: cams(c3("hide", ...[lc.hide.C, lc.hide.T, lc.hide.f3, { hatch: true, hollows: 1 }]), c3("crane", ...[lc.crane.C, lc.crane.T, lc.crane.f3, { hollows: 1 }]), c3("glide", ...[lc.glide.C, lc.glide.T, lc.glide.f3, { hollows: 1 }]), c3("slit", ...[lc.gap.C, lc.gap.T, lc.gap.f3, { hollows: 1 }])),
    anchors: { hatch: [LF.hatch[0], 0, 0], slit: LF.tileGap.pos, hollow1: [LF.hollows[0].x, 0.3, LF.hollows[0].z], hollow2: [LF.hollows[1].x, 0.3, LF.hollows[1].z], hollow3: [LF.hollows[2].x, 0.3, LF.hollows[2].z], ridge: [0, 3.3, 3] },
    lights: { gap: "o.gapLight 0..1 (daylight through the slit)", hatch: "o.hatchGlow 0..1 (lantern glow from the floor hatch, needs o.hatch true)" },
    opts: "native options passed through: hollows 0..1, hollowList, hatch, lamp { pos, k }, fgStraw 0..1, gapTone, gapOut, grade",
  },
  "stair-ceiling": {
    from: "Hinterkaifeck (crime-hk-rooms.mjs stairs3)",
    what: "narrow farmhouse stair, plaster knocked off the walls, attic-floor boards over it, two boards prised off, roof open to daylight",
    draw: wrap(R.stairs3),
    cams: cams(c3("up", ...[stc.up.C, stc.up.T, stc.up.f3]), c3("push", ...[stc.push.C, stc.push.T, stc.push.f3]), c3("side", ...[stc.side.C, stc.side.T, stc.side.f3])),
    anchors: { slot: [0, SS.Y, mid(SS.slot.z0, SS.slot.z1)], bundle: SS.bundle, landing: [0, 2.6, SS.n * SS.run], stairFoot: [0, 0, 0] },
    lights: {},
    opts: "native options passed through: open 0..1 (the two boards prised off; the daylight in the cavity grows with it), crowbar, grade",
  },
  "police-wall": {
    from: "Hinterkaifeck (crime-hk-rooms.mjs policeWall3)",
    what: "Munich police office wall: pin board with portrait cards, farm sketch and cutting, desk with phone and green lamp",
    draw: wrap(R.policeWall3, { lamp: (v) => ({ lamp: v }) }),
    cams: cams(c3("glide-left", ...[pc.glide0.C, pc.glide0.T, pc.glide0.f3]), c3("glide-right", ...[pc.glide1.C, pc.glide1.T, pc.glide1.f3]), c3("wide", ...[pc.wide.C, pc.wide.T, pc.wide.f3])),
    anchors: { board: [mid(PO.board.x0, PO.board.x1), mid(PO.board.y0, PO.board.y1), PO.wall], desk: [mid(PO.desk.x0, PO.desk.x1), PO.desk.y, mid(PO.desk.z0, PO.desk.z1)], lamp: PO.lamp },
    lights: { lamp: "o.lamp 0..1 (green desk lamp)" },
    opts: "native options passed through: lamp, grade",
  },
  "farm-yard": {
    from: "Hinterkaifeck (crime-hk.mjs setFarm)",
    what: "the Einfirsthof farm outside in snow: house, barn, well, dung heap, forest line; dawn or night with lit windows",
    draw: wrap(X.setFarm, { windows: (v) => ({ lit: v > 0.5 ? 1 : 0 }) }),
    cams: cams(
      c3("orbit-night", farmOrbit, [12, 2, 4], 1000, { night: 1, prints: 0 }), c3("crane-wide", [-4, 3.6, -18], [9, 3.2, 4], 1000, { prints: 0 }),
      c3("yard-track", [19.1, 1.25, -8.2], [15.9, 1.35, -3.8], 1000, { prints: 0 }), c3("barn-door-low", [16.2, 0.45, -5.2], [16.5, 1.3, 0], 950, { prints: 0, barnOpen: 0.3 }),
      c3("ground-back", [17.6, 0.5, -2.8], yardLook, 950, { prints: 0, barnOpen: 0.3 }),
    ),
    anchors: { door: FM.door, barnDoor: FM.barnDoor, chimney: FM.chimney, well: FM.well, dung: FM.dung, tileGap: FM.tileGap, printsStart: FM.prints0 },
    lights: { windows: "o.lit 0|1 (house windows lit; level > 0.5 = lit; default lit at night)" },
    opts: "native options passed through: night 0..1, smoke 0..1, prints 0..1 (boot prints to the door), barnOpen 0..1, tileGap, grade. The forest card rows are inside; the front tree line of the board is not (cams look toward the house)",
  },
  "attic-old": {
    from: "Hinterkaifeck (crime-hk.mjs setAttic, draft-1 attic; barn-loft is the current one)",
    what: "house attic under the gable roof: rafters, three hay piles (one with a man-shaped hollow), floor hatch with lantern glow",
    draw: wrap(X.setAttic, { hatch: (v) => ({ hatchGlow: v }) }),
    cams: cams(c3("wide", [1.2, 1.5, -2.2], [-0.2, 1.4, 4.5], 1100, { hollow: 1 })),
    anchors: { hatch: [X.ATTIC.hatch[0], 0, 0], hay1: X.ATTIC.hay[0].slice(0, 3), hay2: X.ATTIC.hay[1].slice(0, 3), hay3: X.ATTIC.hay[2].slice(0, 3), ridge: [0, 3.3, 5] },
    lights: { hatch: "o.hatchGlow 0..1 (lantern glow from the hatch hole)" },
    opts: "native options passed through: hollow 0..1 (the man-shaped dent in the middle hay pile), hatchGlow. No night grade of its own (the board added X.nightGrade on top)",
  },
};

// the camera object of a named view (mkCam from the cam entry)
export const camOf = (id, cam) => { const c = SETS[id].cams[cam]; return mkCam(c.C, c.T, c.f3); };
