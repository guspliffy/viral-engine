// Lake Bodom 2.5D plate shots (T4 PROOF, 3 Dec 2026): SHOTS rows + shotFrame(id, t). Spec: storyboards/series/crime/bodom/PLATES-PLAN.md
// (part 0 the model, part b rows 1 / 11 / 18, part d the proof). Deterministic: seeds from ids, no clock, no Math.random.
//
// ---------------------------------------------------------------- USAGE (the director reads this, not the code)
//   import { SHOTS, shotFrame, shotDur } from "../lib/bodom-p25-shots.mjs";
//   draw(t) { return shotFrame(11, t); }           // -> one 1080x1920 <svg> frame (plate25 svgFrame), t in shot seconds 0..SHOTS[id].s
// SHOTS[id] = { plate, s (seconds), light (the people's LIGHT state, crime-bodom-hk-people), keys (plate25 cam25 keys [at, x, y, z, ease]),
//   life (cam25 life), d (layer weight overrides: DEP from the plate's d where its backfill showed ghosts / holes), relayer [{from, to,
//   rect}] (paths moved between layers by bbox), people [{ id, x, y (head centre, plate fractions), hd (head height crown-chin, plate px),
//   yaw, tilt, e(t) (face overrides by time; none = asleep), body {w0, w1, L (bag top width, near-end width, length in hd), dx, dy (plate
//   px), rot (deg, the perspective fan), shadeSide, zip, foot}, hand (Maila: her open hand on Nils's arm), o (teenHead keys) }],
//   order (draw list [id, "head" | "body"], back to front), fx (lamp, moths, stars, flapRipples, canvas, tent, mist, reeds) }.
// People: the HK teens' heads (teenHead, face sleep) upright on the pillow; the body is a code sleeping bag seen from the foot end
//   (bagLow: D1 colours rust / olive / navy / mustard, no boots: two foot lobes), drawn OVER the chin; Maila's hand = cast closeHand.
//   Light: the bag colours mix 0.6 x the LIGHT state's cloth tint (people lib LIGHT); p02 (lamp on) uses "dusk" (warm), not "night".
//   Ink: people live in plate px on the near layer (slot d 1.0), so their 3.0 plate px ink (= the traced ink) grows with z like the plate;
//   plate25 inkShot logs the shot's screen K once.
// Tent + canvas FX + mist / birds / ripples come from tools/svg2d/lib/bodom-tent2d.mjs (another builder); when that file is missing
//   the shot draws without them and logs once "p25 shots: tent2d missing".
// Rows 3 + 21 (p06, the flat tent, MORNING): fx.flat {x, y (anchor, plate px), scale} = tentPiece('flatHigh','FLAT') on near; fx.prone (3) = Nils prone on the canvas
//   (code: shirt, trousers, bare feet, teenHead, cast closeHand; fingers curl 1.0-1.3 + 1.7-2.0, forearm slides, back breath 3.4 s); fx.side (21) = Nils on his side
//   (kit lieSide via drawTeen, rot -90, twitch at 2.0 s, breath 3.4 s); fx.gulls (tent2d birds, slow); fx.prints (dew boot prints toward the pines);
//   fx.sun (hard warm patches, drifting); fx.carp (21: the carpenter from behind, screen space on the fg layer, drifts left, shoulder drops from 1.9 s).
// Sizes (must read, DESIGN-SETS 5 / 7): 1 heads ~190 px; 11 shoes 270 px (painted in p02), faces 165 px at the end; 18 pole break 150 px.
import * as Q from "./plate25.mjs";
import { teenHead, drawTeen, SETS, LIGHT } from "./crime-bodom-hk-people.mjs";
import { closeHand, bareFoot } from "./crime-bodom-hk-cast.mjs";
import { propOf, lieSide } from "./kit.mjs";
import { shape, ink, mix, setInk, tube, PAL } from "./oldcel.mjs";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const T2F = fileURLToPath(new URL("./bodom-tent2d.mjs", import.meta.url));
let T2 = null;
if (existsSync(T2F)) { try { T2 = await import("./bodom-tent2d.mjs"); } catch (e) { process.stderr.write(`p25 shots: tent2d failed to load: ${e.message}\n`); } }
else process.stderr.write("p25 shots: tent2d missing\n");
export const hasTent2d = () => !!T2;

const INKC = PAL.ink, PLATE_INK = 3.0, KIT_INK = 4.2, FW = 1080;
const BAG = { maila: "#9c4a3a", nils: "#5f6b4a", seppo: "#3a4a66", anja: "#b8923e" };   // D1 (people sheet ROW): rust, olive, navy, mustard
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ez = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
const f2 = (v) => (Math.round(v * 100) / 100).toString();
const hash = (s) => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) / 4294967296; };
const wob = (seed, t, hz) => { const a = hash(seed) * 6.283, b = hash(seed + "b") * 6.283; return 0.6 * Math.sin(6.283 * hz * t + a) + 0.4 * Math.sin(6.283 * hz * 1.73 * t + b); };

// Shot 1's killer shadow (fix r1): the dark shadow region of Sol hero 01 (sol-hero/bodom-hero-01.png, 941 x 1672 = p01 plate px) as one mask
// (blurred luminance < 92 inside the canvas, largest part, holes filled, body edge below y 740 extended straight), traced with vtracer
// (binary, spline). Hat brim, broad shoulders, the raised fist with the knife blade. Foot of the body off the left edge; canvasFx clips it to the canvas.
const KSIL = { d: "M378,147c14,10,24,20,33,34c2,3,5,5,7,8c2,5,2,5,3,11c3,16,17,28,29,39c9,7,15,16,22,25c2,2,3,4,5,6c32,43,32,43,32,60c-1,1-1,1-2,2c-18-3-36-22-50-34c-6-5-13-10-19-15c-7-5-12-11-17-18c-6-8-13-12-22-16c-9,0-9,0-13,3c-2,12,3,21,7,32c5,12,8,23,11,35c1,4,2,8,3,12c1,2,1,4,2,6c1,5,2,10,4,15c2,7,3,15,5,22c0,2,0,4,1,6c0,2,1,4,1,6c0,2,1,3,1,5c4,22,3,49-10,68c-17,17-37,30-56,44c-2,1-4,2-5,3c-2,1-4,3-5,4c-4,3-8,6-12,9c-1,0-1,0-2,0c-1,1-1,3-2,4c-1,2-3,5-4,7c-4,11-6,23-9,34c-3,16-7,32-10,47c-3,10-5,20-7,29c-4,21-10,41-16,61c-4,14-8,28-11,43c-1,5-2,10-4,14c0,3-1,5-1,8c-3,11-6,22-8,32c-1,3-1,5-2,7c-1,6-3,13-5,19c-2,10-4,19-7,29c0,2-1,4-2,7c-3,15-7,30-11,45c-2,9-4,19-7,29c-1,4-2,9-3,14c-2,6-3,13-5,19c0,2-1,4-1,6c-5,20-5,20-11,26c-7,2-15,1-23,1c-1,0-1,0-6,0c-6,0-13,0-19,0c-5,0-9,0-14,0c-12,0-24,0-35,0c-13,0-25,0-37,0c-23,0-47,0-71,0c0-72,0-145,0-217c0-7,0-14,0-20c0-2,0-4,0-5c0-27,0-54,0-81c0-28,0-55,0-83c0-15,0-31,0-47c0-14,0-29,0-43c0-6,0-11,0-16c0-8,0-15,0-22c0-2-1-5-1-7c1-14,1-14,5-20c2-4,4-8,5-12c10-24,10-24,20-30c2-1,4-3,6-4c14-8,30-13,45-18c9-3,15-5,20-14c3-9,6-17,6-27c-4-6-7-7-13-10c-7-3-11-5-17-10c0-1,0-1-1-7c10-12,28-15,43-20c17-6,21-18,29-34c4-8,6-10,14-15c23-6,50-5,73,3c7,8,8,12,10,22c2,9,4,15,9,23c7,3,12,5,19,7c19,5,19,5,25,13c-1,5-1,5-6,10c-9,6-18,11-28,16c-7,4-9,7-12,15c-1,11-2,21,1,32c17,4,37-6,52-13c7-7,8-14,10-23c0-2,1-4,1-7c1-7,2-15,3-22c1-8,3-16,4-24c1-4,1-8,2-11c1-6,1-6,4-15c3-12,2-19-4-31c-5-10-6-20-6-31c2-5,5-11,7-16c1-2,1-4,2-6c6-16,22-23,36-31c5-2,5-2,15-2Z", foot: [0, 1000], armY: [540, 440], armX: [300, 322], push: [-12, 60] };   // push 60 px (not 150): more pulls the fist into the hat and the knife read goes

// ---------------------------------------------------------------- the rows (part b; section 7 timings kept)
export const SHOTS = {
  1: {
    plate: "p01", s: 2.6, light: "tentDawn",
    d: { far: 0.85, mid: 0.92, near: 1.0, fg: 1.15 },   // DEP: plate d far .6 / fg 1.6 showed pillow + mug ghosts (backfill) on the push; depth now in the push + fg
    keys: [[0, 0.50, 0.50, 1.10, "push"], [2.6, 0.47, 0.47, 1.22]],
    // four asleep shoulder to shoulder on the rolled jumpers (measured on p01: x 0.13 / 0.38 / 0.63 / 0.86, top y 0.565); D1 order from the lake wall (left)
    people: [
      { id: "maila", x: 0.135, y: 0.600, hd: 168, yaw: 8, tilt: 4, o: { fallen: true }, body: { w0: 1.5, w1: 1.85, L: 4.0, rot: 7 } },
      { id: "nils", x: 0.380, y: 0.598, hd: 172, yaw: -6, tilt: -3, body: { w0: 1.45, w1: 1.8, L: 3.9, rot: 2.5 } },
      { id: "seppo", x: 0.630, y: 0.600, hd: 175, yaw: 6, tilt: 3, o: { capOff: true }, body: { w0: 1.5, w1: 1.8, L: 3.85, rot: -2.5 } },
      { id: "anja", x: 0.865, y: 0.602, hd: 166, yaw: 14, tilt: 5, body: { w0: 1.5, w1: 1.85, L: 4.0, rot: -7 } },
    ],
    order: [["anja", "head"], ["seppo", "head"], ["nils", "head"], ["maila", "head"], ["anja", "body"], ["seppo", "body"], ["nils", "body"], ["maila", "body"]],
    // fix r1 (shot 1 shadow read as a blob): Sol hero 01's shadow traced (sil: KSIL); blade + slit bigger, the tip just above Maila's hair (head top y ~919)
    fx: { canvas: { sil: "KSIL", slitAt: [163, 747], dir: [-0.25, 0.97], pxm: 850, bladeW: 15, slitLen: 40, knife: true } },
  },
  11: {
    plate: "p02", s: 2.5, light: "dusk",   // p02 = NIGHT with the lamp on: the people take the warm lamp tint (LIGHT.dusk), not the blue night tint
    d: { far: 0.6, mid: 0.9, near: 1.0, fg: 1.15 },   // DEP: plan d far .3 / mid .6 / fg 1.6 opened backfill bands (flap side, above the pillows) on the 0.13 pan
    relayer: [{ from: "fg", to: "near", rect: [0.30, 0.50, 1.0, 0.672] }],
    keys: [[0, 0.44, 0.61, 1.30], [0.6, 0.44, 0.61, 1.30], [1.8, 0.56, 0.48, 1.22], [2.5, 0.57, 0.47, 1.24]],
    people: [
      { id: "anja", x: 0.885, y: 0.440, hd: 100, yaw: 18, tilt: 8, body: { w0: 1.5, w1: 1.9, L: 2.0, rot: -24 } },
      { id: "seppo", x: 0.745, y: 0.436, hd: 106, yaw: 10, tilt: 4, o: { capOff: true }, body: { w0: 1.5, w1: 1.9, L: 2.0, rot: -18 } },
      { id: "nils", x: 0.540, y: 0.466, hd: 150, yaw: -8, tilt: -4, body: { w0: 1.5, w1: 2.0, L: 0.6, rot: -4, zip: 0.15 } },   // fix r1: eyes closed (half-open lids read as glasses)
      { id: "maila", x: 0.405, y: 0.488, hd: 140, yaw: 22, tilt: 22, o: { fallen: true }, body: { w0: 1.5, w1: 1.95, L: 0.85, rot: 5, dx: -16, shadeSide: -1 }, hand: "nils" },
    ],
    // fix r1 (Jonny: bags cut off mid-rug): ONE shared olive blanket (Nils's bag opened, Sol hero 11) over all four from the chins down to the rug
    // just behind the mug + radio + map; every bag runs on under it. Plate px. Masked by the mug + radio silhouettes (they stand in front of it).
    blanket: {
      col: "#5f6b4a",
      top: [[250, 915], [285, 896], [320, 890], [352, 896], [390, 889], [425, 872], [460, 857], [500, 853], [540, 854], [580, 849], [620, 853], [660, 866], [710, 879], [760, 887], [820, 894], [880, 899], [965, 902]],
      bot: [[965, 1008], [900, 1006], [840, 1004], [770, 1003], [718, 1008], [680, 1030], [640, 1055], [600, 1079], [560, 1091], [500, 1086], [450, 1079], [400, 1072], [350, 1068], [300, 1070], [262, 1064], [244, 1040], [238, 990], [242, 945]],
      folds: [[[335, 925], [318, 985], [300, 1045]], [[455, 900], [468, 975], [470, 1055]], [[600, 893], [622, 950], [645, 1030]], [[770, 925], [748, 965], [730, 995]], [[880, 935], [895, 965], [905, 998]]],
      mounds: [[[290, 930], [360, 918], [410, 930], [400, 975], [330, 985], [285, 965]], [[470, 895], [560, 885], [610, 900], [600, 945], [520, 955], [465, 935]]],
      mask: [   // in front of the blanket: mug body + handle (its hole shows the blanket), radio body + aerial
        { d: "M266,992L272,985L300,981L352,983L358,990L358,1003L382,1003L386,1062L360,1066L356,1082L342,1089L282,1090L268,1083Z" },
        { d: "M362,1012L374,1012L374,1052L362,1053Z", hole: true },
        { d: "M406,1004L415,1000L588,1008L596,1016L596,1120L588,1126L411,1117L406,1107Z" },
        { d: "M505,940L516,938L586,1004L578,1012Z" },
      ],
    },
    order: [["anja", "head"], ["anja", "body"], ["seppo", "head"], ["seppo", "body"], ["nils", "head"], ["nils", "body"], ["maila", "head"], ["maila", "body"], ["*", "blanket"], ["maila", "hand"]],
    fx: { lamp: true, moths: true, stars: true, flapRipples: true },
  },
  18: {
    plate: "p03", s: 2.2, light: "dawnOut",
    d: { sky: 0.75, far: 0.9, mid: 0.9, near: 1.0, fg: 1.25 },   // DEP: plan sky .1 / far .3 / mid .6 / fg 1.6 opened holes + trunk ghosts at the big pine on the crab (far + mid locked)
    keys: [[0, 0.54, 0.50, 1.12], [2.2, 0.48, 0.51, 1.14]],
    people: [], order: [],
    // the tent on the worn patch (measured on p03: patch centre x 0.63, ground y 0.515, 0.42 wide); COLLAPSE 0.25 -> flat at 1.1 (HERO 18 at 1.1 s)
    // fix r1: mist = flat stepped bands (tent2d mistBands): a tall bank behind the tent from 0.4 s, a low band over the flat tent from 1.0 s, a thin
    // one on the water; the collapse puff circles dropped; the snapped front pole drawn from the cut to the flat piece (pole, ~150 px on screen)
    fx: { tent: { x: 0.635, y: 0.522, w: 0.40, t0: 0.25, dur: 1.06, pole: { at: [-178, 2], k: 1 } }, mist: { t0: 1.0 }, reeds: true },
  },
  3: {
    plate: "p06", s: 2.15, light: "morning",
    d: { far: 0.85, mid: 0.9, near: 1.0, fg: 1.15 },   // DEP: plan d from the plate (far .3 / mid .6 / fg 1.6); light overrides keep coverage on the crane
    keys: [[0, 0.50, 0.46, 1.10], [2.15, 0.56, 0.61, 1.30]],
    people: [], order: [],
    fx: { flat: { x: 470, y: 1200, scale: 0.78 }, prone: { x: 438, y: 1012, hd: 100 }, gulls: { from: [60, 520], to: [900, 470], dur: 12, n: 5, size: 24 },
      prints: [[250, 960], [222, 925], [196, 888], [168, 852], [140, 812], [114, 772], [88, 730]] },
  },
  21: {
    plate: "p06", s: 3.2, light: "morning",
    d: { far: 0.85, mid: 0.9, near: 1.0, fg: 1.15 },   // DEP: as row 3
    keys: [[0, 0.50, 0.58, 1.30], [3.2, 0.52, 0.60, 1.38]],
    people: [], order: [],
    fx: { flat: { x: 470, y: 1150, scale: 0.6 }, side: { x: 586, y: 1123, hd: 112, twitch: 2.0 }, gulls: { from: [500, 540], to: [980, 500], dur: 14, n: 4, size: 22 },
      sun: [[345, 905], [470, 930], [595, 905], [520, 1015]], carp: true },
  },
};
export const shotDur = (id) => SHOTS[id].s;

// ---------------------------------------------------------------- people (plate px, drawn on the near layer)
const PL = {};
// a shot's plate: the plate's own d unless the row overrides it (S.d), and S.relayer moves traced paths whose bbox lies inside a rect
// (plate fractions) from one layer to another (p02: the radio / map ink the T1 shoes rect caught into fg goes back to near, so it does not
// detach from the rug when fg slides)
function plateOf(S, id) {
  if (PL[id]) return PL[id];
  let P = Q.loadPlate(S.plate, { d: S.d });
  for (const r of S.relayer || []) {
    const [x0, y0, x1, y1] = r.rect.map((v, i) => v * (i % 2 ? P.h : P.w)); let n = 0;
    const paths = P.paths.map((q) => { const [a, b, c, d] = q.bbox; if (q.layer === r.from && a >= x0 && b >= y0 && c <= x1 && d <= y1) { n++; return { ...q, layer: r.to }; } return q; });
    P = { ...P, paths, _c: new Map() }; process.stderr.write(`p25 shots: ${id} relayer ${r.from}->${r.to} ${n} paths\n`);
  }
  return (PL[id] = P);
}
function placed(S, pr, P) { const hd = pr.hd, k = hd / propOf(SETS[pr.id]).headK; return { hx: pr.x * P.w, hy: pr.y * P.h, hd, k }; }
const breathOf = (id, t) => Math.sin(6.283 * t / 3.4 + hash(id) * 6.283);
function headSvg(S, pr, P, t, light) {
  const { hx, hy, hd } = placed(S, pr, P), b = breathOf(pr.id, t);
  const e = pr.e ? pr.e(t) : {}, face = e.blink ? "sleep" : pr.e ? "rest" : "sleep";
  const svg = teenHead(pr.id, face, { HD: hd, yaw: pr.yaw ?? 0, light, e: face === "sleep" ? {} : e, ...(pr.o || {}) });
  const ty = hy + 0.008 * hd * b;   // breath: the head rides 1 % of its height
  return `<g transform="translate(${f2(hx)},${f2(ty)}) rotate(${f2((pr.tilt ?? 0) + 0.6 * b)})">${svg}</g>`;
}
// the sleeping bag seen from the foot end (low camera): top edge over the shoulders at the chin line, sides widening toward the lens, quilt
// channels bowed toward the viewer with perspective spacing, a zipper, cel shade on the side away from the key light, a rounded foot end
// with two foot lobes (no boots: the sleepers' shoes stand by the door). Plate px; origin = the top centre (chin), y down the bag.
export function bagLow(o) {
  const { w0, w1, L, col, seed = 1, shadeSide = 1, foot = true, n = 6, zip = -0.1 } = o, sh = mix(col, "#1a1420", 0.42), hi = mix(col, "#fff4dc", 0.16);
  const mid = 0.5 * (w0 + w1) * 1.06, side = (u) => (u < 0.45 ? w0 / 2 + (mid / 2 - w0 / 2) * ez(u / 0.45) : mid / 2 + (w1 / 2 - mid / 2) * ez((u - 0.45) / 0.55));
  const top = [[-0.5 * w0, 0.10 * w0], [-0.34 * w0, -0.05 * w0], [-0.12 * w0, 0.0], [0, 0.03 * w0], [0.12 * w0, 0.0], [0.34 * w0, -0.05 * w0], [0.5 * w0, 0.10 * w0]];
  const us = [0.12, 0.3, 0.5, 0.7, 0.86], R = us.map((u) => [side(u), u * L]), Lf = R.map(([x, y]) => [-x, y]).reverse();
  const end = foot ? [[0.48 * w1, 0.95 * L], [0.27 * w1, 1.0 * L], [0.03 * w1, 0.965 * L], [-0.21 * w1, 1.0 * L], [-0.46 * w1, 0.95 * L]] : [[0.5 * w1, 1.02 * L], [-0.5 * w1, 1.02 * L]];
  const out = [...top, ...R, ...end, ...Lf];
  let s = shape(out, col, { seed, w: PLATE_INK, col: INKC, jit: 0 });
  const edge = (f) => [[f * 0.5 * w0 * 0.9, 0.10 * w0], ...us.map((u) => [f * side(u) * 0.97, u * L]), [f * 0.46 * w1, 0.94 * L]];
  const inner = (f, k) => [...us.map((u) => [f * side(u) * k, u * L])].reverse();
  s += shape([...edge(shadeSide), [shadeSide * 0.24 * w1, 0.97 * L], ...inner(shadeSide, 0.42), [shadeSide * 0.18 * w0, 0.06 * w0]], sh, { line: false });
  s += shape([...edge(-shadeSide).map(([x, y]) => [x * 0.98, y]), [-shadeSide * 0.36 * w1, 0.94 * L], ...inner(-shadeSide, 0.72), [-shadeSide * 0.36 * w0, 0.08 * w0]], hi, { line: false });
  for (let i = 1; i <= n; i++) {   // quilt channels: closer at the far (top) end, bowed toward the viewer
    const u = 0.06 + 0.86 * Math.pow(i / (n + 0.6), 1.25), y = u * L, hw = side(u) * 0.93, bow = 0.05 * hw + 0.03 * L * u;
    s += ink([[-hw, y - 0.3 * bow], [0, y + bow], [hw, y - 0.3 * bow]], { w: 0.62 * PLATE_INK, col: sh, seed: seed + i, taper: 0.2 });
  }
  const zx = (u) => zip * side(u) * 2;   // the zipper: tan teeth along a line from under the chin to the foot end
  const zp = [[zx(0.04), 0.05 * w0], [zx(0.3), 0.3 * L], [zx(0.6), 0.6 * L], [zx(0.9), 0.9 * L]];
  s += ink(zp, { w: 0.8 * PLATE_INK, col: sh, seed: seed + 40, taper: 0.1 }) + `<path d="M${zp.map((q) => q.map(f2).join(",")).join("L")}" stroke="#d9c38e" stroke-width="${f2(0.9 * PLATE_INK)}" stroke-dasharray="${f2(2.2 * PLATE_INK)} ${f2(1.6 * PLATE_INK)}" fill="none"/>`;
  return s;
}
const lit = (light, c) => { const Lt = LIGHT[light]; return Lt ? mix(c, Lt.tint, 0.6 * Lt.c) : c; };
function bodySvg(S, pr, P, t, light, all) {
  const { hx, hy, hd } = placed(S, pr, P), B = pr.body || {}, br = breathOf(pr.id, t);
  const w0 = (B.w0 ?? 1.45) * hd, w1 = (B.w1 ?? 1.8) * hd, L = (B.L ?? 4) * hd * (1 + 0.01 * br);
  const ax = hx + (B.dx ?? 0), ay = hy + 0.42 * hd + (B.dy ?? 0) + 0.006 * hd * br;
  let s = `<g transform="translate(${f2(ax)},${f2(ay)}) rotate(${f2(B.rot ?? 0)})">${bagLow({ w0, w1, L, col: lit(light, BAG[pr.id]), seed: 60 + Math.round(hash(pr.id) * 50), shadeSide: B.shadeSide ?? 1, foot: B.foot ?? true, zip: B.zip ?? -0.1 })}</g>`;
  if (pr.hand && !S.order.some(([i, q]) => i === pr.id && q === "hand")) s += handSvg(S, pr, P, t, light, all);
  return s;
}
function handSvg(S, pr, P, t, light, all) {   // her open hand out of the bag, lying on his upper arm (an HK close hand, her red sleeve running back into her bag)
  const { hd } = placed(S, pr, P), br = breathOf(pr.id, t);
  const N = all.find((q) => q.id === pr.hand), n = placed(S, N, P), nB = N.body || {}, H = pr.hand_ || {};
  const wx = n.hx + (nB.dx ?? 0) - 0.30 * (nB.w0 ?? 1.45) * n.hd + (H.dx ?? 0), wy = n.hy + 0.42 * n.hd + 0.50 * n.hd + (H.dy ?? 0) + 0.004 * hd * br;
  return closeHand({ w: 0.30 * hd, ang: H.ang ?? 100, wrist: [wx, wy], skin: lit(light, "#f7a99d"), sleeve: { col: lit(light, "#cb4a30"), len: 0.40 * hd, cuff: "band" }, pose: "open", owner: `${pr.id}.hand` });
}
// the shared blanket (shot 11 fix r1): one olive cloth over the sleepers from the chins to the rug, a turned-down hem along the top, the
// bodies' mounds lit from the lantern above, fold creases, the lower third in shade, a contact shadow where it lies on the rug, and the
// things in front of it (B.mask: mug, radio) cut out of it. Breathes with the two front sleepers (+-0.6 % of its height). Plate px.
function blanketSvg(S, P, t, light) {
  const B = S.blanket, col = lit(light, B.col), sh = mix(col, "#1a1420", 0.42), hi = mix(col, "#fff4dc", 0.18), hem = mix(col, "#fff4dc", 0.08);
  const br = 0.5 * (breathOf("nils", t) + breathOf("maila", t)), y0 = Math.min(...B.top.map((q) => q[1])), y1 = Math.max(...B.bot.map((q) => q[1]));
  const lift = (pts) => pts.map(([x, y]) => [x, y - 0.006 * (y1 - y0) * br * clamp((y1 - y) / (y1 - y0), 0, 1)]);
  const top = lift(B.top), bot = lift(B.bot), out = [...top, ...bot];
  const botR = bot.slice(0, 15);   // the rug edge, right to left (without the left side)
  let s = shape(botR.map(([x, y]) => [x, y + 8]).concat(botR.slice().reverse().map(([x, y]) => [x, y - 6])), "#1a1420", { line: false }).replace("<path ", '<path opacity="0.42" ');
  s += shape(out, col, { seed: 211, w: PLATE_INK, col: INKC, jit: 0, line: false });
  // shade: the lower third (a wavy band over the rug edge) + wedges beside the folds
  const shTop = botR.map(([x, y], i) => [x, y - 34 - 10 * Math.sin(i * 1.7)]);
  s += shape([...botR.map(([x, y]) => [x, y - 2]), ...shTop.slice().reverse()], sh, { line: false });
  for (const f of B.folds) { const [a, m, b] = lift(f); s += shape([a, [m[0] + 14, m[1]], [b[0] + 16, b[1] - 4], b, m], sh, { line: false }); }
  for (const m of B.mounds) s += shape(lift(m), hi, { line: false });
  // the turned-down hem: a lighter band along the top edge
  const hemLo = top.map(([x, y], i) => [x, y + 15 + 3 * Math.sin(i * 2.1)]);
  s += shape([...top.map(([x, y]) => [x, y + 1]), ...hemLo.slice().reverse()], hem, { line: false });
  s += ink(hemLo.slice(1, -1), { w: 0.7 * PLATE_INK, col: sh, seed: 215, taper: 0.2 });
  for (const f of B.folds) s += ink(lift(f), { w: 0.62 * PLATE_INK, col: sh, seed: 216, taper: 0.3 });
  s += ink(out, { closed: true, w: PLATE_INK, col: INKC, seed: 211 });
  const id = "p25blk" + S.plate, m = (B.mask || []).map((q) => `<path d="${q.d}" fill="${q.hole ? "#fff" : "#000"}"/>`).join("");
  return `<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="${P.w}" height="${P.h}"><rect x="0" y="0" width="${P.w}" height="${P.h}" fill="#fff"/>${m}</mask><g mask="url(#${id})">${s}</g>`;
}
function peopleSvg(S, P, t, K) {
  const by = Object.fromEntries(S.people.map((p) => [p.id, p]));
  return S.order.map(([id, part]) => (part === "head" ? headSvg(S, by[id], P, t, S.light) : part === "blanket" ? blanketSvg(S, P, t, S.light)
    : part === "hand" ? handSvg(S, by[id], P, t, S.light, S.people) : bodySvg(S, by[id], P, t, S.light, S.people))).join("");
}

// ---------------------------------------------------------------- code life per plate (plate px)
function lampFx(P, t) {   // p02 lantern flicker: the glow ring alpha +-6 % (seeded), a warm disc over the painted rings
  const R = P.regions.lantern, cx = (R[0][0] + R[1][0]) / 2, cy = 0.62 * R[0][1] + 0.38 * R[2][1], a = 0.10 + 0.06 * wob("lamp", t, 3.1);
  return `<circle cx="${f2(cx)}" cy="${f2(cy)}" r="105" fill="#ffd27a" opacity="${f2(a)}"/><circle cx="${f2(cx)}" cy="${f2(cy)}" r="48" fill="#fff0b8" opacity="${f2(a * 1.4)}"/>`;
}
function mothsFx(P, t) {   // two moths circling the lantern (wings 9 Hz)
  const R = P.regions.lantern, cx = (R[0][0] + R[1][0]) / 2, cy = 0.6 * R[0][1] + 0.4 * R[2][1];
  return [0, 1].map((i) => {
    const a = 6.283 * (0.55 + 0.17 * i) * t + i * 2.4, r = 70 + 25 * i, x = cx + r * Math.cos(a), y = cy + 0.55 * r * Math.sin(a) + 10 * wob("moth" + i, t, 0.7), w = 5 + 4 * Math.abs(Math.sin(6.283 * 9 * t + i));
    return `<path d="M${f2(x - w)},${f2(y - 3)}L${f2(x)},${f2(y)}L${f2(x - w)},${f2(y + 3)}M${f2(x + w)},${f2(y - 3)}L${f2(x)},${f2(y)}L${f2(x + w)},${f2(y + 3)}" stroke="#3a2a1a" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
  }).join("");
}
function starsFx(P, t) {   // stars twinkle in the flap's night sky (p02 flap region, sky above the far shore)
  const S = [[150, 240], [210, 300], [118, 352], [245, 205], [180, 395], [262, 330]];
  return S.map(([x, y], i) => { const a = clamp(0.55 + 0.45 * wob("star" + i, t, 1.3), 0, 1), r = 2.2 + 1.2 * a; return `<path d="M${x},${f2(y - r * 2)}L${f2(x + r * 0.5)},${y}L${x},${f2(y + r * 2)}L${f2(x - r * 0.5)},${y}Z M${f2(x - r * 2)},${y}L${x},${f2(y - r * 0.5)}L${f2(x + r * 2)},${y}L${x},${f2(y + r * 0.5)}Z" fill="#f4efd8" opacity="${f2(a)}"/>`; }).join("");
}
function flapRipples(P, t) {   // moonlit lake glints in the flap: short dashes sliding sideways (y 0.36-0.41 of p02)
  let s = "";
  for (let i = 0; i < 9; i++) { const y = 0.358 * P.h + i * 9, x0 = 95 + ((i * 37 + 40 * t * (i % 2 ? 1 : -1)) % 150 + 150) % 150, w = 14 + (i * 7) % 18; s += `<rect x="${f2(x0)}" y="${f2(y)}" width="${w}" height="2.4" fill="#dfe8ff" opacity="${f2(0.45 + 0.3 * wob("rip" + i, t, 0.9))}"/>`; }
  return s;
}
// the tent (tent2d tentPiece view A): STANDING until t0, COLLAPSE over dur, then FLAT; scaled so the standing piece is F.w of the plate wide
function tentSvg(F, P, t) {   // tent2d: COLLAPSE from F.t0, cuts to the flat piece itself at u 0.8 (= F.t0 + 0.8 dur = 1.1 s, HERO 18)
  const raw = T2call("tentPiece", "A", t < F.t0 ? "STANDING" : "COLLAPSE", t, { x: F.x * P.w, y: F.y * P.h, scale: F.w * P.w / 904, light: "DAWN", t0: F.t0, dur: F.dur });
  // fix r1: the collapse's air-puff (a group of mist circles, tent2d puff) read as white circles over the tent: dropped here, the mist bands take over
  const tent = raw.replace(/<g opacity="[0-9.]+">(?:<circle [^>]*\/>)+<\/g>/g, "");
  return tent && F.pole && t >= F.t0 + 0.8 * F.dur ? tent + brokenPole(F, P) : tent;
}
// fix r1 (pole break ~150 px at 1080 wide): the snapped front pole at the flat tent's front (left) end, from the cut to the flat piece on: the
// lower stub still in the ground leaning into the canvas, splintered top; the broken-off top lying in the grass in front, splintered end; 3 chips.
// Plate px from F.pole.at (offset from the tent anchor); F.pole.k scales it (1 = 120 plate px across = ~155 px on screen at shot 18's zoom 1.3).
function brokenPole(F, P) {
  const k = F.pole.k ?? 1, B = [F.x * P.w + F.pole.at[0], F.y * P.h + F.pole.at[1]], Q = ([x, y]) => [B[0] + k * x, B[1] + k * y];
  const wood = "#6e4a2e", hi = "#9a6e46", fib = "#d8b48a", W = 10 * k, inkw = 0.8 * PLATE_INK;
  const piece = (a, b, splitAt) => {   // a quad from a to b, width W, the b end splintered (zigzag spikes along the axis)
    const [ax, ay] = Q(a), [bx, by] = Q(b), L = Math.hypot(bx - ax, by - ay), d = [(bx - ax) / L, (by - ay) / L], nn = [-d[1], d[0]];
    const P0 = (u, v) => [ax + d[0] * u + nn[0] * v, ay + d[1] * u + nn[1] * v];
    const jag = [[0.5, 0], [0.3, 14], [0.1, 4], [-0.1, 17], [-0.3, 6], [-0.5, 0]].map(([v, e]) => P0(L + e * k * (splitAt ?? 1), v * W));
    const out = [P0(0, 0.5 * W), ...jag, P0(0, -0.5 * W)];
    return shape(out, wood, { seed: 181, w: inkw, col: INKC, jit: 0, line: false }) + ink([P0(2, 0.22 * W), P0(L - 4, 0.22 * W)], { w: 0.28 * W, col: hi, seed: 182, taper: 0.2 })
      + shape(jag.slice(1, -1).concat([P0(L - 2, -0.3 * W), P0(L - 2, 0.3 * W)]), fib, { line: false }) + ink([...out, out[0]], { w: inkw, col: INKC, seed: 183, taper: 0 });
  };
  let s = piece([0, 0], [38, -64]) + piece([-78, 9], [-16, -2], 0.9);
  for (const [x, y, r] of [[-6, 6, 20], [10, 10, -35], [24, 4, 60]]) { const c = Q([x, y]), a = r * Math.PI / 180, e = 7 * k; s += shape([[c[0] + e * Math.cos(a), c[1] + e * Math.sin(a)], [c[0] - e * Math.cos(a), c[1] - e * Math.sin(a)], [c[0] + 2 * k * Math.sin(a), c[1] - 2 * k * Math.cos(a)]], fib, { seed: 184, w: 0.5 * inkw, col: INKC, jit: 0 }); }
  return s;
}
// tent2d wrappers (another builder's lib; null-safe)
const T2call = (fn, ...a) => { if (!T2 || typeof T2[fn] !== "function") return ""; const r = T2[fn](...a); return typeof r === "string" ? r : r?.svg ?? ""; };


// ---------------------------------------------------------------- rows 3 + 21: Nils on the flat tent, gulls, prints, sun patches, the carpenter
const litc = (light, c) => { const Lt = LIGHT[light]; return Lt ? mix(c, Lt.tint, Lt.c) : c; };
const tentOn = (F, t, light) => T2call("tentPiece", "flatHigh", "FLAT", t, { x: F.x, y: F.y, scale: F.scale, light: null, ground: false });
// an open HK hand with 4 separated fingers + a thumb (not a mitten), skin + one shade side; origin = the wrist, local up = the fingers, ang deg clockwise,
// L = wrist to middle fingertip (px of the space it is drawn in), curl 0..1 shortens + closes the fingers, flip mirrors it (thumb on the other side)
function handOpen(o) {
  const L = o.L, curl = o.curl ?? 0, K = INKC, I = o.w ?? PLATE_INK, skin = o.skin, shd = mix(skin, "#7a3e24", 0.28), fl = o.flip ? -1 : 1;
  const X = (x) => fl * x * L, Y = (y) => y * L;
  let s = shape([[X(-0.2), Y(-0.04)], [X(-0.27), Y(-0.34)], [X(-0.22), Y(-0.52)], [X(0.22), Y(-0.52)], [X(0.27), Y(-0.34)], [X(0.2), Y(-0.04)]], skin, { w: I, col: K, jit: 0, seed: 811 });
  s += shape([[X(0.27), Y(-0.34)], [X(0.22), Y(-0.52)], [X(0.1), Y(-0.5)], [X(0.14), Y(-0.1)], [X(0.2), Y(-0.04)]], shd, { line: false });
  const fing = [[-0.165, -0.14, 0.50], [-0.055, -0.04, 0.56], [0.055, 0.05, 0.52], [0.165, 0.15, 0.42]];
  const rnd = (pts, w, fill, ln) => {   // a finger / thumb with a ROUND end: ink stroke, then the skin stroke on top (round caps), one quadratic through the three points
    const [p0, pm, p1] = pts, c = [2 * pm[0] - 0.5 * (p0[0] + p1[0]), 2 * pm[1] - 0.5 * (p0[1] + p1[1])], d = `M${f2(p0[0])},${f2(p0[1])}Q${f2(c[0])},${f2(c[1])} ${f2(p1[0])},${f2(p1[1])}`;
    return `<path d="${d}" fill="none" stroke="${K}" stroke-width="${f2(w + 2 * I * 0.9)}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${fill}" stroke-width="${f2(w)}" stroke-linecap="round"/>` + (ln ? `<path d="${d}" fill="none" stroke="${shd}" stroke-width="${f2(w * 0.28)}" stroke-linecap="round" transform="translate(${f2(fl * 0.03 * L)},0)" opacity="0.8"/>` : "");
  };
  for (const [bx, a, len] of fing) {
    const ang = (a * 1.7 - curl * 0.1 * Math.sign(bx)) , ln = len * (1 - 0.5 * curl), dx = Math.sin(ang), dy = -Math.cos(ang), base = [X(bx), Y(-0.48)], w0 = 0.125 * L;
    const mid = [base[0] + fl * dx * ln * L * 0.5, base[1] + dy * ln * L * 0.5 + curl * 0.07 * L], tip = [base[0] + fl * dx * ln * L, base[1] + dy * ln * L + curl * 0.16 * L];
    s += rnd([base, mid, tip], 0.85 * w0, skin, true);
  }
  const tb = [X(-0.2), Y(-0.2)], tt = [X(-0.52), Y(-0.42 + 0.1 * curl)];
  s += rnd([tb, [(tb[0] + tt[0]) / 2, (tb[1] + tt[1]) / 2 - 0.02 * L], tt], 0.13 * L, skin, false);
  return `<g transform="translate(${f2(o.x)},${f2(o.y)}) rotate(${f2(o.ang)})">${s}</g>`;
}
// shot 3: Nils PRONE on the canvas, seen from the high side: trousers + bare feet toward the left, white shirt, head right, the left arm stretched
// forward with the open hand on the canvas. Origin = the hip (plate px), hd = head height; x right toward the head, y down. No limb under the canvas.
function proneSvg(F, t, light) {
  const h = F.hd, br = Math.sin(6.283 * t / 3.4), up = 0.018 * h * (0.5 + 0.5 * br);
  const cu = (a, b) => clamp((t - a) / (b - a), 0, 1), bump = (a, b) => Math.sin(Math.PI * cu(a, b)), curl = Math.max(bump(1.0, 1.3), bump(1.7, 2.0)), hcurl = 0.4 + 0.5 * curl;
  const slide = -0.07 * h * curl, trs = "#6b4a32", shirt = "#efe9dc", skin = litc(light, "#f7a99d"), sh = (c) => mix(c, "#1a1420", 0.22), P = ([x, y]) => [x * h, y * h], I = PLATE_INK;
  const pts = (a) => a.map(P);
  let s = `<ellipse cx="${f2(0.9 * h)}" cy="${f2(0.62 * h)}" rx="${f2(3.2 * h)}" ry="${f2(0.28 * h)}" fill="#3a3220" opacity="0.18"/>`;   // contact shadow on the canvas
  const KB = 25 * Math.PI / 180, th0 = Math.atan2(0.12, 1.05), sh0 = th0 - KB, kn = [-1.1, 0.10], an = [kn[0] - 1.0 * Math.cos(sh0), kn[1] + 1.0 * Math.sin(sh0)];
  s += bareFoot({ x: -2.78 * h, y: 0.72 * h, len: 0.95 * h, dir: -1, leg: 0, skin, seed: 8310 }) + bareFoot({ x: (-2.72 + (an[0] + 2.1)) * h, y: (0.48 + (an[1] - 0.33)) * h, len: 0.95 * h, dir: -1, leg: 0, skin, seed: 8330 });
  // Fable fix 2: the far leg (dy -0.12) bent 25 deg at the knee (thigh 6.5 deg down, shin 18.5 deg up), the near leg straight
  for (const [dy, sd] of [[-0.12, 301], [0.2, 311]]) {
    const ax = dy < 0 ? [[-0.05, 0.1 + dy], kn, an] : [[-0.05, 0.1 + dy], [-1.1, 0.22 + dy], [-2.1, 0.45 + dy]];
    s += tube(pts(ax), [0.62 * h, 0.5 * h, 0.4 * h], trs, { col: INKC, w: I, seed: sd });
    s += tube(pts(ax.map(([x, y]) => [x, y + 0.06])), [0.12 * h, 0.1 * h, 0.08 * h], sh(trs), { line: false });
  }
  s += ink(pts([[-1.05, 0.0], [-1.0, 0.2], [-1.08, 0.4]]), { w: 0.7 * I, col: sh(trs), seed: 312, taper: 0.4 }) + ink(pts([[-1.0, 0.3], [-0.95, 0.5], [-1.03, 0.66]]), { w: 0.6 * I, col: sh(trs), seed: 313, taper: 0.4 });   // the fold behind each knee
  s += tube(pts([[0, 0.05 - up / h], [0.7, -0.08 - up / h], [1.35, -0.28 - 1.4 * up / h]]), [0.8 * h + 2 * up, 0.9 * h + 3 * up, 0.92 * h + 3 * up], shirt, { col: INKC, w: I, seed: 320 });
  s += tube(pts([[0.1, 0.3], [0.7, 0.2], [1.3, 0.05]]), [0.14 * h, 0.16 * h, 0.14 * h], sh(shirt), { line: false });   // the shade side (same hue, darker)
  s += ink(pts([[0.02, -0.34 - up / h], [0.05, 0.0], [0.0, 0.42]]), { w: 0.9 * I, col: "#2a1a10", seed: 322, taper: 0.1 });   // the belt line
  s += ink(pts([[0.25, -0.2 - up / h], [0.8, -0.38 - up / h], [1.2, -0.6 - up / h]]), { w: 0.6 * I, col: sh(shirt), seed: 321, taper: 0.4 });   // a crease down the back
  const sx = 1.45 * h, sy = -0.22 * h - 1.4 * up, wx = 2.52 * h + slide, wy = 0.34 * h, ex = 0.5 * (sx + wx), ey = 0.5 * (sy + wy) - 0.08 * h;
  s += tube([[sx, sy], [ex, ey], [wx - 0.25 * h, wy - 0.02 * h]], [0.4 * h, 0.34 * h, 0.3 * h], shirt, { col: INKC, w: I, seed: 330 });
  s += ink([[ex - 0.1 * h, ey - 0.12 * h], [ex - 0.02 * h, ey + 0.02 * h], [ex + 0.06 * h, ey - 0.1 * h]], { w: 0.7 * I, col: sh(shirt), seed: 331, taper: 0.3 });   // the crease at the elbow
  s += shape([[wx - 0.34 * h, wy - 0.16 * h], [wx - 0.12 * h, wy - 0.12 * h], [wx - 0.12 * h, wy + 0.12 * h], [wx - 0.34 * h, wy + 0.15 * h]], mix(shirt, "#ffffff", 0.2), { w: 0.8 * I, col: INKC, jit: 0, seed: 332 });   // the cuff
  s += handOpen({ x: wx - 0.12 * h, y: wy, ang: 90, L: 1.0 * h, curl: hcurl, skin, flip: true, w: I });
  // Fable fix 2: the head rolled ~80 deg, the cheek on the canvas (Sol hero 03): crown toward the right, the face turned down the picture, 3/4 view
  s += `<g transform="translate(${f2(2.0 * h)},${f2(-0.42 * h - 1.6 * up)}) rotate(${f2(80 + 0.8 * br)})">${teenHead("nils", "sleep", { HD: 0.98 * h, yaw: 30, light })}</g>`;
  return s;
}
// shot 21: Nils on his side (kit lieSide, head left, knees up, bare feet right), the HK teen; the finger twitch at F.twitch, the breath from the move
function sideSvg(F, t, light) {
  const Pp = propOf(SETS.nils), k = F.hd / Pp.headK, pose = lieSide(t, { twitches: [F.twitch], blinks: [] }, SETS.nils);
  return drawTeen("nils", pose, { x: F.x, y: F.y, k, yaw: 0, rot: -90, owner: "nils.lie21", dz: 0 }, { face: "sleep", outfit: "tent", feet: "bare", light });
}
// dew prints: boot soles from the tent toward the pines (left), flat ink shapes, a pair of heel + sole ellipses each, rotated along the heading
function printsSvg(pr) {
  let s = "";
  pr.forEach(([x, y], i) => {
    const nx = pr[Math.min(i + 1, pr.length - 1)], pv = pr[Math.max(i - 1, 0)], a = Math.atan2(nx[1] - pv[1], nx[0] - pv[0]) * 180 / Math.PI, side = i % 2 ? 1 : -1;
    s += `<g transform="translate(${f2(x)},${f2(y)}) rotate(${f2(a)}) translate(0,${11 * side})" fill="#2a2c0e" opacity="0.85"><ellipse cx="9" cy="0" rx="15" ry="8"/><ellipse cx="-12" cy="0" rx="7" ry="6.5"/></g>`;
  });
  return s;
}
// hard warm sun patches: flat soft-yellow parallelograms (leaf shadow light), edges hard, drifting a few px (seeded), op 0.25
function sunSvg(pts, t, clip) {
  return `<g ${clip ? `clip-path="url(#${clip})"` : ""}>` + pts.map(([x, y], i) => {
    const dx = 7 * wob("sun" + i, t, 0.35) + 3 * t, dy = 4 * wob("sunY" + i, t, 0.3), w = 92 + 14 * (i % 2), h = 34 + 6 * (i % 3), sk = 26;
    return `<path d="M${f2(x + dx)},${f2(y + dy)}l${w},0l${-sk},${h}l${-w},0Z" fill="#ffe27a" opacity="0.26"/>`; }).join("") + "</g>";
}
// the carpenter over his shoulder, screen space (1080 x 1920; drawn in the hero's 941 x 1672 frame, scaled 1.148): small flat cap (brim edge + button), HK ear,
// hair + neck shade, jacket with a collar + a rim light on the shoulder edge, braces strap, the raised open hand (rises 0-1.2 s, then a small tremble)
function carpSvg(t, light) {
  const u = t / 3.2, dx = -34 * ez(u) + 18, grief = 22 * ez((t - 1.9) / 0.6), jc = litc(light, "#7a4e2e"), jd = mix(jc, "#1a1420", 0.28), skin = litc(light, "#f2928a"), W = 6, K = "#170b08";
  const pl = (a, c, o = {}) => shape(a, c, { w: W, col: K, jit: 0, seed: 700, ...o }), skd = mix(skin, "#7a3e24", 0.3);
  let s = pl([[0, 960], [150, 990], [300, 1040], [420, 1120], [500, 1240], [540, 1380], [560, 1672], [0, 1672]], jc, { seed: 701 });
  s += shape([[300, 1180], [450, 1180], [520, 1310], [560, 1672], [430, 1672], [400, 1400]], jd, { line: false });
  s += ink([[160, 992], [300, 1042], [420, 1122], [500, 1240]], { w: 5, col: litc(light, "#e9c9a0"), seed: 702, taper: 0.5 });   // rim light on the shoulder edge
  s += pl([[110, 1085], [190, 1100], [90, 1300], [75, 1672], [0, 1672], [0, 1180]], litc(light, "#8da0b8"), { seed: 703 });   // braces strap
  s += pl([[0, 1315], [58, 1315], [58, 1405], [0, 1405]], litc(light, "#e0b84a"), { seed: 704, w: 4 });
  s += pl([[0, 770], [150, 760], [196, 800], [196, 900], [160, 985], [0, 975]], skin, { seed: 705 });   // neck + back of the head
  s += shape([[130, 790], [196, 800], [196, 900], [160, 985], [100, 985], [120, 880]], skd, { line: false });   // neck shade
  s += pl([[0, 880], [120, 900], [215, 935], [235, 995], [140, 1030], [0, 1010]], litc(light, "#8a5a38"), { seed: 706 });   // the collar
  s += pl([[0, 610], [175, 604], [196, 700], [190, 790], [0, 775]], litc(light, "#7a4a30"), { seed: 707 });   // hair
  for (const q of [[[30, 640], [40, 740]], [[90, 630], [100, 745]], [[145, 625], [150, 735]]]) s += ink(q, { w: 3, col: litc(light, "#4a2a1a"), seed: 708, taper: 0.4 });
  s += shape([[176, 905], [214, 868], [218, 940], [195, 962]], litc(light, "#b9b6ae"), { w: 3, col: K, jit: 0, seed: 709 });   // grey whisker
  s += pl([[130, 690], [165, 660], [212, 676], [222, 735], [200, 785], [155, 780]], skin, { seed: 710 });   // the ear (HK size ~ the brim depth)
  s += ink([[165, 710], [190, 705], [200, 740], [182, 762]], { w: 3.4, col: "#a85a50", seed: 711, taper: 0.3 });
  const cap = litc(light, "#6c7355");
  s += pl([[0, 470], [55, 446], [140, 452], [215, 498], [243, 568], [247, 606], [170, 612], [0, 622]], cap, { seed: 712 });
  s += pl([[170, 566], [248, 560], [254, 612], [172, 620]], mix(cap, "#000000", 0.3), { seed: 713, w: 4 });
  s += ink([[172, 568], [248, 562]], { w: 3, col: mix(cap, "#ffffff", 0.35), seed: 714, taper: 0.2 });   // the brim edge
  for (const q of [[[55, 448], [70, 540], [45, 620]], [[140, 452], [155, 540], [130, 616]]]) s += ink(q, { w: 3, col: mix(cap, "#000000", 0.55), seed: 715, taper: 0.4 });
  s += `<circle cx="56" cy="446" r="8" fill="#d8b040" stroke="${K}" stroke-width="3"/>`;
  const rise = 1 - ez(t / 1.2), tr = t > 1.2 ? 2.6 * Math.sin(6.283 * 6.5 * t) * ez((t - 1.2) / 0.3) : 0, wy = 1300 + 190 * rise, wxx = 372 + tr;
  const jl = litc(light, "#a5805a");
  s += tube([[300, 1672], [330, 1500 + 190 * rise], [wxx - 8, wy + 20]], [150, 125, 100], jc, { col: K, w: W, seed: 716 });   // the forearm (jacket)
  s += shape([[wxx - 62, wy + 18], [wxx + 50, wy + 8], [wxx + 56, wy + 52], [wxx - 62, wy + 62]], jl, { w: 5, col: K, jit: 0, seed: 717 });   // a lighter cuff between jacket + hand
  s += handOpen({ x: wxx - 4, y: wy + 8, ang: 14 + 2 * tr, L: 250, skin, w: 5.5 });
  return `<g transform="translate(${f2(dx)},${f2(grief)}) scale(1.148)">${s}</g>`;
}

// ---------------------------------------------------------------- the frame
const INK = {};
// p01's painted sun-ring disc (left edge, x 0-215 y 613-822 plate px) read as an odd glow left of the blade: its paths painted in the canvas colour
// (same rule as bodom-p25-tent.mjs noRing for 4 / 15 / 16)
const RINGC = new Set(["#a7a1a5", "#d5c0a7", "#e9d9c3", "#f8e3be"]);
let NR1 = null;
function noRing1(P) {
  const isRing = (p) => RINGC.has(p.fill) && p.layer !== "near" && p.bbox[0] >= -5 && p.bbox[1] >= 600 && p.bbox[2] <= 262 && p.bbox[3] <= 832;
  return (NR1 ??= { ...P, paths: P.paths.map((p) => (isRing(p) ? { ...p, fill: "#858ea4", raw: undefined, band: undefined } : p)), _c: new Map() });
}
export function shotFrame(id, t, o = {}) {
  const S = SHOTS[id], P = id === 1 ? noRing1(plateOf(S, id)) : plateOf(S, id), seed = `shot${id}`;
  const cam = Q.cam25(S.keys, t, { P, seed, life: S.life ?? "drift" });
  if (!INK[id]) Q.coverage(P, S.keys, { P, seed, life: S.life ?? "drift" });   // throws on a gap
  const zMid = (INK[id] ??= Q.inkShot(`shot${id}`, S.keys, { P, seed }));   // near zoom at mid-shot, logged once
  const K = (PLATE_INK * zMid * FW / P.w / KIT_INK) / (zMid * FW / P.w);       // kit ink in plate px = PLATE_INK / KIT_INK (the zoom cancels: people live in plate px)
  const slots = [];
  if (S.people.length) slots.push({ at: 1.0, svg: () => peopleSvg(S, P, t, K) });
  const fx = S.fx || {};
  if (fx.lamp) slots.push({ at: "mid", svg: lampFx(P, t) + (fx.moths ? mothsFx(P, t) : "") });
  if (fx.stars) slots.push({ at: "far", svg: starsFx(P, t) + (fx.flapRipples ? flapRipples(P, t) : "") });
  if (fx.canvas) { const C = fx.canvas === true ? {} : fx.canvas; slots.push({ at: "far", svg: (xf) => T2call("canvasFx", t, { light: "DAWN", plateCam: xf, ...C, sil: C.sil === "KSIL" ? KSIL : C.sil }) }); }
  if (fx.prints) slots.push({ at: "near", svg: printsSvg(fx.prints) });
  if (fx.gulls) { const G = fx.gulls; slots.push({ at: "far", svg: T2call("birds", t, { light: "MORNING", from: G.from, to: G.to, dur: G.dur, n: G.n, size: G.size, flap: 2.0, seed: 33, col: "#4a5060" }) }); }
  if (fx.flat) {
    slots.push({ at: "near", svg: tentOn(fx.flat, t, S.light) });
    const nid = "p25cv" + id, F = fx.flat, bb = T2 ? T2.tentBox("flatHigh", { x: F.x, y: F.y, scale: F.scale }) : [0, 0, 0, 0];
    // Fable fix 2: the sun patches lie UNDER Nils (he is opaque)
    if (fx.sun) slots.push({ at: 1.0, svg: sunSvg(fx.sun, t, null) });
    if (fx.prone) slots.push({ at: 1.0, svg: `<g opacity="0.4" fill="#8a7050"><ellipse cx="735" cy="930" rx="60" ry="17"/><ellipse cx="775" cy="985" rx="38" ry="13"/></g>` });
    if (fx.prone) slots.push({ at: 1.0, svg: `<g transform="translate(${fx.prone.x},${fx.prone.y})">${proneSvg(fx.prone, t, S.light)}</g>` });
    if (fx.side) slots.push({ at: 1.0, svg: sideSvg(fx.side, t, S.light) });
    if (fx.carp) slots.push({ at: "fg", space: "screen", svg: carpSvg(t, S.light) });
    void nid; void bb;
  }
  let PP = P;
  if (fx.tent) {   // the tent on the near layer + its reflection on the water (flipped about the waterline, clipped to the water, 30 %)
    const F = fx.tent, tent = tentSvg(F, P, t);
    slots.push({ at: "near", svg: tent });   // on near: the traced bank grass (near, stacked under) would cut a mid tent in half
    if (tent) {
      const wl = F.y * P.h + 6, Wr = P.regions.water, wy = Wr ? Math.min(...Wr.map((q) => q[1])) : wl;
      slots.push({ at: 1.0, space: "screen", svg: (xf, c) => { const m = Q.xform(P, c, "near");
        return `<clipPath id="p25wr"><rect x="0" y="${f2(wy)}" width="${P.w}" height="${P.h}"/></clipPath><g transform="matrix(${m.s} 0 0 ${m.s} ${f2(m.tx)} ${f2(m.ty)})"><g clip-path="url(#p25wr)" opacity="0.3"><g transform="translate(0,${f2(2 * wl)}) scale(1,-1)">${tent}</g></g></g>`; } });
    }
  }
  if (fx.reeds) {   // the cattails (fg) sway: two clumps, tips +-5 plate px, 0.35 / 0.42 Hz; drawn as a cut-out in place of the fg layer
    const cut = Q.cutout(P, { x: 0, y: 0, w: P.w, h: P.h }, { layer: "fg" }); PP = cut.P;
    const top = 0.58 * P.h, fn = (x, y) => { const L = x < P.w / 2, u = clamp((P.h - y) / (P.h - top), 0, 1); return [x + 5 * u * u * Math.sin(6.283 * (L ? 0.35 : 0.42) * t + (L ? 0 : 1.9) + x / 400), y]; };
    slots.push({ at: "fg", svg: cut.svg({ warp: fn }) });
  }
  if (fx.mist) {   // mist rolls in from the lake side (left): a tall bank behind the tent (before the near layer) from 0.4 s, a low band over the flat tent
    // and the ground line from t0, a thin band on the water (section 6: over the tent by 2.0). Plate px.
    const M = fx.mist, mb = (o) => T2call("mistBands", t, { x0: 0, x1: P.w, light: "DAWN", from: "left", ...o });
    slots.push({ at: 0.95, svg: mb({ y: 0.455 * P.h, h: 230, n: 1, steps: 5, speed: 10, seed: 17, op: [0, 0.62], in: { t0: M.t0 - 0.6, dur: 1.6 } }) });
    slots.push({ at: 1.0, svg: mb({ y: 0.528 * P.h, h: 80, n: 1, steps: 4, speed: 12, seed: 18, op: [0, 0.42], in: { t0: M.t0, dur: 1.2 } })
      + mb({ y: 0.587 * P.h, h: 44, n: 1, steps: 3, speed: 9, seed: 19, op: [0, 0.32], in: { t0: M.t0 - 0.3, dur: 1.4 } }) });
  }
  return Q.svgFrame(Q.drawPlate(PP, cam, slots, { bg: o.bg }));
}

// ---------------------------------------------------------------- H: the helpers, read-only, for the per-plate row modules (bodom-p25-tent / -shore / -site / -gold.mjs)
// Each of those modules owns its own SHOTS rows + shotFrame(id, t, o) in this file's pattern and imports H (never edits this file).
export const H = { Q, T2: () => T2, T2call, KSIL, PLATE_INK, KIT_INK, FW, BAG, INKC, clamp, ez, f2, hash, wob, plateOf, placed, breathOf, headSvg, bagLow, lit, litc,
  bodySvg, handSvg, blanketSvg, peopleSvg, lampFx, mothsFx, starsFx, flapRipples, tentSvg, brokenPole, tentOn, handOpen, proneSvg, sideSvg, printsSvg, sunSvg, carpSvg };
