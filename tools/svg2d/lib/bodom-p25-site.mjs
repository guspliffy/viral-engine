// Lake Bodom 2.5D plate shots on p06 (the MORNING site): rows 5, 20, 22, 26 (3 Dec 2026). Same pattern as bodom-p25-shots.mjs (rows 3 + 21 are the
// models: same flat tent placement, prints, gulls, sun); this file imports its helpers H read-only. Spec: storyboards/series/crime/bodom/PLATES-PLAN.md
// rows 5 / 20 / 22 / 26, SHOT-SPEC-P1.md SHOT 5, SHOT-SPEC-P2.md shots 20 / 22 / 26. Deterministic: ids + t only.
//
// ---------------------------------------------------------------- USAGE (the director reads this, not the code)
//   import { SHOTS, shotFrame, shotDur, COVERAGE } from "../lib/bodom-p25-site.mjs";
//   draw(t) { return shotFrame(20, t); }     // -> one 1080x1920 <svg> frame (plate25 svgFrame), t in shot seconds 0..SHOTS[id].s
// SHOTS[id] = { plate "p06", s (board seconds), light "morning", keys (plate25 cam25 keys [at, x, y, z, ease]), d (layer weights), life, fx }.
// COVERAGE[id] = the plate25 coverage min { px, t, layer, axis } once the shot has drawn a frame (a gap throws).
// People: the HK cast (crime-bodom-hk-cast: carpenter, p1, p2, suitMan, bracesMan, farmer, scarfWoman, dressWoman, conscript) and Nils's bare feet
//   (cast bareFoot) are drawn in PLATE px on the near layer (they sit on the ground and grow / pan with it), LIGHT "morning" (the people's tint),
//   plus a flat contact shadow under each pelvis. Walks are kit `walk` (feet planted by the kit, no slide); a finite walk ends in the kit's settle.
// Row 5 (2.65 s): close on the painted bikes (no overlays: the painted bikes stand in for the k2 piece), a push, then the pan + crane down to the flat
//   tent (fx.flat) and Nils's two bare feet seen from above at his feet (fx.feet: x, y = between the heels, len = sole length 170 plate = ~280 px): soles
//   toward the camera, heels toward the lens, toe row on top, rolled trouser hems, the legs vanish under a canvas fold. They fade in 0.75-1.25 s (after the
//   bikes), breathe, both rock at the big-toe curl 2.0-2.3 s, a dew bead runs off the left heel from 2.2 s.
// Row 20 (2.76 s): the carpenter = shot 21's man (flat green cap, brown jacket, braces; fx.carp: x, y = feet, hd 127 plate = ~190 px head; yaw 80) walks 4 kit steps (0.55 s
//   each, 0.6 s already in), stops dead at 1.6 s (front foot stays, trailing foot steps up), head turns a little toward the tent (off frame right), then
//   1.95-2.5 s a worried face and the right hand rises. No tent in frame (spec NOT). Camera trucks right with him.
// Row 22 (4.89 s): P1 (notebook, looks up 2.0 s) + P2 (points along the shore 0.4 s, head turns 1.3 s) front left, six onlookers on walks in three depth
//   rows around the flat tent, two fg trouser-leg pairs cut at a band top y 1470 pass the lens (police 0.5-1.5 s, an onlooker 2.5-3.5 s); from 2.1 s the
//   crane down to the trampled mud: 9 rubber-boot prints (fx.mud; sole + separate heel block + chevron bars on pressed grass, ~130 plate = ~215 px at the end)
//   and from 2.4 s four shoes (brogue, rubber boot, low heel, police boot) land ON prints every 0.3 s, each leaving its own print.
// Row 26 (3.89 s): the painted bikes A + B only (no code overlays, no people); a slow truck push on the teal bike 0-2.3 s, then rise + pull back to the
//   medium wide with the flat tent beyond.
// People light: LIGHT.site (set here: a greyer olive tint than LIGHT.morning, skin mixed 50 %); CAST.carpenter.hat is set to the green cap at load.
// Life everywhere: camera drift, gulls (far), hard warm sun patches, breath / blink of every body, gust on the straps.
import { H } from "./bodom-p25-shots.mjs";
import { stand, walk, reach, layer, propOf, joints, project, add as vadd } from "./kit.mjs";
import { drawCast, castMember, castSet, CAST, crowdShoe, notebookSvg } from "./crime-bodom-hk-cast.mjs";
import { heldProp } from "./contacts.mjs";
import { shape, ink, mix, tube, ell } from "./oldcel.mjs";
import { LIGHT } from "./crime-bodom-hk-people.mjs";

const { Q, T2call, clamp, ez, f2, hash, wob, plateOf, tentOn, sunSvg, PLATE_INK, litc } = H;
// the plate's morning light for people: a greyer, olive tint than LIGHT.morning (the plain morning left skin too bright against the plate)
LIGHT.site = { tint: "#a39f7c", c: 0.28, s: 0.5 };
// the carpenter = shot 21's man: flat GREEN cap (the cast default cap is dark blue); the brown jacket is a hue remap in carpSvg
CAST.carpenter.hat = { kind: "flat", col: "#6c7355" };
const D = { far: 0.85, mid: 0.9, near: 1.0, fg: 1.15 };
const GULLS = (from, to, dur, n, size) => ({ from, to, dur, n, size });

// ---------------------------------------------------------------- the rows
export const SHOTS = {
  5: {
    plate: "p06", s: 2.65, light: "site", d: D,
    // 0-1.0 close on bike B's ring (slow push), 1.0-2.2 pan + crane to the feet at the door end of the flat tent, held drift to the end
    keys: [[0, 0.36, 0.352, 1.46], [1.0, 0.365, 0.362, 1.49], [2.1, 0.36, 0.607, 1.44], [2.65, 0.362, 0.61, 1.45]],
    fx: { flat: { x: 470, y: 1200, scale: 0.78 }, feet: { x: 330, y: 1075, len: 170 }, gulls: GULLS([60, 520], [900, 470], 12, 5, 24) },
  },
  20: {
    plate: "p06", s: 2.76, light: "site", d: D,
    keys: [[0, 0.395, 0.60, 1.30], [1.6, 0.44, 0.60, 1.32, "soft"], [2.76, 0.445, 0.597, 1.40]],
    fx: { carp: { x: 235, y: 1262, hd: 190, yaw: 80 }, gulls: GULLS([500, 540], [980, 500], 14, 4, 22) },   // no tent in frame (spec NOT: 21 is the reveal)
  },
  22: {
    plate: "p06", s: 4.89, light: "site", d: D,
    // wide + high on the crowd 0-2.1, tilt down + push to the ground 2.1-3.4 (on "Every footprint"), slow drift along the prints to the end
    keys: [[0, 0.52, 0.46, 1.12], [2.1, 0.545, 0.50, 1.17], [3.4, 0.60, 0.64, 1.42], [4.89, 0.545, 0.645, 1.45]],
    fx: { flat: { x: 470, y: 1200, scale: 0.78 }, crowd: true, mud: true, gulls: GULLS([40, 500], [920, 450], 12, 4, 22), sun: [[345, 905], [470, 930], [595, 905], [520, 1015]] },
  },
  26: {
    plate: "p06", s: 3.89, light: "site", d: D,
    // close on the teal bike's ring with a slow truck-push 0-2.3, on "Nobody" 2.35 the rise + pull back to both bikes + the flat tent beyond
    keys: [[0, 0.40, 0.366, 1.40], [2.3, 0.36, 0.368, 1.48], [3.89, 0.46, 0.52, 1.10]],
    fx: { flat: { x: 470, y: 1200, scale: 0.78 }, gulls: GULLS([100, 430], [900, 400], 14, 5, 22),
      sun: [[345, 905], [470, 930], [595, 905], [520, 1015]] },
  },
};
export const shotDur = (id) => SHOTS[id].s;
export const COVERAGE = {};

// ---------------------------------------------------------------- small pieces
const kOf = (id, hd) => hd / propOf(castSet(id)).headK;
const shadow = (x, y, w, op = 0.2) => `<ellipse cx="${f2(x)}" cy="${f2(y + 3)}" rx="${f2(w)}" ry="${f2(w * 0.13)}" fill="#3a3016" opacity="${op}"/>`;
const bump = (t, a, b) => Math.sin(Math.PI * clamp((t - a) / (b - a), 0, 1));
// ---------------------------------------------------------------- row 5: Nils's bare feet from the foot end
// Prone, seen from above at his feet: the SOLES face us, heels toward the lens, the toe row on top, the legs run toward the lens in brown trousers with
// rolled hems, then vanish under a fold of the collapsed canvas (the body goes on below). Origin = the middle between the two heels (plate px); F.len =
// sole length (178 plate = ~300 px at the end zoom). A bare foot built like cast bareFoot (skin, one big toe + four small, ink): the cast piece is a side
// view, so the sole view is drawn here. The feet fade in 0.75-1.25 s (the camera has passed the bikes by then); both rock 5 deg at the big-toe curl
// 2.0-2.3 s (the big toe lifts); a dew bead gathers at the left heel from 2.2 s and runs down 2.45-2.65 s; a back breath moves the legs 0.8 %.
function soleFoot(L, sx, skin, curl, seed) {   // one sole, origin = the heel's bottom middle, up = -y, sx = +1 left foot (big toe on its right), -1 right
  const I = PLATE_INK, K = "#1a1218", P = ([x, y]) => [sx * x * L, y * L], sole = mix(skin, "#a8827a", 0.34), sh = mix(sole, "#3a2a28", 0.26);
  const out = [[-0.17, -0.02], [-0.2, -0.12], [-0.21, -0.3], [-0.23, -0.52], [-0.27, -0.72], [-0.26, -0.85], [-0.12, -0.91], [0.14, -0.91], [0.22, -0.8], [0.2, -0.62], [0.11, -0.45], [0.09, -0.3], [0.14, -0.12], [0.14, -0.03], [0, 0.01]].map(P);
  const toes = [[0.115, -0.96 - 0.04 * curl, 0.115, 0.1], [-0.005, -0.95, 0.07, 0.065], [-0.095, -0.94, 0.064, 0.06], [-0.18, -0.92, 0.058, 0.055], [-0.255, -0.89, 0.05, 0.048]];
  let s = "";
  for (const [x, y, rx, ry] of toes) s += shape(ell(sx * x * L, y * L, rx * L, ry * L, 10), skin, { w: 0.85 * I, col: K, jit: 0, seed: seed + Math.round(x * 100) });
  s += shape(out, sole, { w: I, col: K, jit: 0, seed });
  s += shape([[0.09, -0.3], [0.11, -0.45], [0.02, -0.5], [-0.02, -0.34], [0.05, -0.2], [0.13, -0.12], [0.14, -0.03], [0.04, -0.03]].map(P), sh, { line: false });   // the arch in shade
  s += shape(ell(sx * -0.02 * L, -0.07 * L, 0.13 * L, 0.07 * L, 10), "#7d6b4e", { line: false }).replace("<path ", '<path opacity="0.4" ');   // dirt on the heel
  s += shape(ell(sx * -0.03 * L, -0.74 * L, 0.2 * L, 0.09 * L, 10), "#7d6b4e", { line: false }).replace("<path ", '<path opacity="0.3" ');   // dirt on the ball
  s += ink([[-0.2, -0.7], [-0.02, -0.66], [0.17, -0.72]].map(P), { w: 0.55 * I, col: sh, seed: seed + 5, taper: 0.4 });   // the crease under the toes
  s += ink([[-0.13, -0.17], [0.0, -0.13], [0.1, -0.17]].map(P), { w: 0.5 * I, col: sh, seed: seed + 6, taper: 0.4 });
  return s;
}
function feetSvg(F, t, light) {
  const L = F.len, I = PLATE_INK, K = "#1a1218", br = Math.sin(6.283 * t / 3.4), curl = bump(t, 2.0, 2.3), fade = clamp((t - 0.75) / 0.5, 0, 1);
  const skin = litc(light, "#f7a99d"), trs = "#6b4a32", sh = (c) => mix(c, "#1a1420", 0.25), canvas = "#cdb396";
  const dy = 0.008 * L * br, feet = [[-1, -0.29, -6, 8310], [1, 0.29, 6, 8330]];   // [sx (left foot: big toe on its right), x centre, rotation, seed]
  let s = `<g opacity="${f2(fade)}">`;
  s += `<ellipse cx="0" cy="${f2(-0.4 * L)}" rx="${f2(0.62 * L)}" ry="${f2(0.75 * L)}" fill="#3a3220" opacity="0.14"/>`;   // contact shadow on the canvas
  for (const [sx, cx, rot] of feet) {   // legs (Fable fix 2: trousers #6b4a32, no pale cuff block): a short bare ankle, then the trouser leg with a dark hem line, running under the fold
    const c = cx * L, hem = mix(trs, "#1a1420", 0.25);
    s += shape([[c - 0.09 * L, 0.0 + dy], [c + 0.09 * L, 0.0 + dy], [c + 0.1 * L, 0.2 * L + dy], [c - 0.1 * L, 0.2 * L + dy]], skin, { w: I, col: K, jit: 0, seed: 360 + sx });   // ankle (drawn under the sole)
    s += shape([[c - 0.2 * L, 0.17 * L + dy], [c + 0.2 * L, 0.17 * L + dy], [c + 0.25 * L, 0.8 * L + dy], [c - 0.25 * L, 0.8 * L + dy]], trs, { w: I, col: K, jit: 0, seed: 340 + sx });
    s += shape([[c + 0.08 * L, 0.2 * L + dy], [c + 0.2 * L, 0.17 * L + dy], [c + 0.25 * L, 0.8 * L + dy], [c + 0.1 * L, 0.8 * L + dy]], sh(trs), { line: false });
    s += shape([[c - 0.2 * L, 0.17 * L + dy], [c + 0.2 * L, 0.17 * L + dy], [c + 0.2 * L, 0.22 * L + dy], [c - 0.2 * L, 0.22 * L + dy]], hem, { line: false });   // the hem
  }
  for (const [sx, cx, rot, sd] of feet) s += `<g transform="translate(${f2(cx * L)},${f2(dy)}) rotate(${f2(rot - (sx > 0 ? 5 : -5) * curl)})">${soleFoot(L, sx, skin, curl, sd)}</g>`;
  // the canvas fold over the legs (the collapsed tent lies on him below the calves): a wavy top edge, a shaded underside band, crease lines
  const fy = 0.62 * L, top = [[-1.5, 0.12], [-1.0, 0.04], [-0.55, -0.02], [-0.2, 0.03], [0.2, -0.03], [0.6, 0.03], [1.0, 0.05], [1.5, 0.14]].map(([x, y]) => [x * L, fy + y * L]);
  const fold = [...top, ...[[1.55, 0.42], [1.1, 0.4], [0.6, 0.36], [0.1, 0.42], [-0.4, 0.37], [-0.95, 0.41], [-1.55, 0.42]].map(([x, y]) => [x * L, fy + y * L])];
  s += shape(fold, canvas, { w: I, col: K, jit: 0, seed: 370 });
  s += shape([...top.map(([x, y]) => [x, y + 0.01 * L]), ...top.slice().reverse().map(([x, y]) => [x, y + 0.14 * L])], mix(canvas, "#6a5440", 0.3), { line: false });
  // the dew bead on the left heel (screen left foot): gathers 2.2-2.45 s, runs down onto the ankle 2.45-2.65 s
  const g = clamp((t - 2.2) / 0.25, 0, 1), run = clamp((t - 2.45) / 0.2, 0, 1);
  if (g > 0) { const bx = -0.29 * L + 0.02 * L, by = 0.0 * L + dy + 12 * run * run; s += `<ellipse cx="${f2(bx)}" cy="${f2(by)}" rx="${f2(3.4 * g + 0.5)}" ry="${f2((4.4 + 2 * run) * g + 0.5)}" fill="#d9eef6" stroke="#6f8b99" stroke-width="1.2" opacity="${f2(1 - 0.5 * run)}"/><circle cx="${f2(bx - 1.2)}" cy="${f2(by - 1.6)}" r="${f2(1.2 * g)}" fill="#fff"/>`; }
  return s + "</g>";
}

// ---------------------------------------------------------------- row 20: the carpenter
// Shot 21's man: flat GREEN cap (CAST.carpenter.hat above), brown jacket (every blue of the cast coat remapped to brown, shade kept), braces straps.
// Walk yaw 80 (nearly side on: the kit's 3/4 track splays the legs), the head turned to 3/4 toward the lens while he walks, then a little toward the tent
// (off frame right) at the stop. Face: calm + worried (eyes open, brows up a little), a touch more at the stop.
const CT = 1.1, CTUNE = { T: CT, stance: CT * 0.65, step: 0.4 };
const hex3 = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), lum3 = (c) => { const [r, g, b] = hex3(c); return 0.3 * r + 0.59 * g + 0.11 * b; };
const toHex = (a) => "#" + a.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
function brownJacket(svg, light) {
  const bl = litc(light, "#6f84a8"), br = hex3(litc(light, "#7a4e2e")), lb = lum3(bl);
  return svg.replace(/#[0-9a-fA-F]{6}\b/g, (c) => { const [r, g, b] = hex3(c); if (!(b > r + 14 && b >= g)) return c; const u = lum3(c) / lb; return toHex(br.map((v) => v * u)); });
}
function carpSvg(F, t, light) {
  const id = "carpenter", k = kOf(id, F.hd), T0 = 0.6, owner = "carp20", yaw = F.yaw;
  const wk = (u) => walk(u, { gait: "quiet", steps: 4, view: yaw, tune: CTUNE, blinks: [] }, castSet(id));
  const tn = 4 * CT / 2 - T0;   // the last plant, shot seconds (1.6)
  const base = wk(t + T0), z0 = wk(T0).root[2], x0 = F.x - Math.sin(yaw * Math.PI / 180) * z0 * k;
  base.head = { ...base.head, yaw: -35 + 27 * ez((t - tn) / 0.45) };   // 3/4 to the lens while walking, a little toward the tent at the stop
  const u = clamp((t - (tn + 0.35)) / 0.55, 0, 1), e = u * u * (3 - 2 * u);
  let p = base;
  if (u > 0) p = layer(base, { hands: { R: { ...base.hands.R, at: vadd(base.hands.R.at, [0, 0.5, 0.15]), elbow: vadd(base.hands.R.elbow, [0, 0.25, 0.1]) } }, head: { ...base.head, nod: 8 } }, e);
  const at = { x: x0, y: F.y, k, yaw, owner }, ch = castMember(id, { owner, light }), J = joints(ch, p, at).Jp, pel = J.pelvis;
  const w = ez((t - tn - 0.3) / 0.5), face = { lid: 0.3 - 0.12 * w, brow: -0.4 - 0.25 * w, shock: 0.25 * w, mouth: w > 0.5 ? "part" : "line", open: 0.04, look: [0.25 + 0.55 * w, 0] };
  let s = shadow(pel[0], F.y, 0.75 * F.hd, 0.22) + brownJacket(drawCast(id, p, at, { face, light }), light);
  const bc = litc(light, "#8da0b8"), nk = J.neck;   // braces: two straps from the neck sides down to the belt
  for (const S of ["L", "R"]) { const sh = J["shoulder" + S], a = [nk[0] + 0.5 * (sh[0] - nk[0]), nk[1] + 0.5 * (sh[1] - nk[1]) + 0.06 * F.hd], b = [pel[0] + 0.4 * (sh[0] - nk[0]), pel[1] - 0.08 * F.hd];
    s += `<path d="M${f2(a[0])},${f2(a[1])}L${f2(b[0])},${f2(b[1])}" stroke="#1a1218" stroke-width="${f2(0.07 * F.hd)}" stroke-linecap="butt"/><path d="M${f2(a[0])},${f2(a[1])}L${f2(b[0])},${f2(b[1])}" stroke="${bc}" stroke-width="${f2(0.045 * F.hd)}" stroke-linecap="butt"/>`; }
  return s;
}

// ---------------------------------------------------------------- row 22: the crowd
// onlookers: x = where the pelvis is at 0 s (plate px), y = floor, hd, dir (+1 walks right), T = step time, off = walk clock offset (already walking), step
const CROWD = [
  { id: "farmer", x: 110, y: 832, hd: 42, dir: 1, T: 1.15, off: 0.5 }, { id: "scarfWoman", x: 640, y: 792, hd: 40, dir: -1, T: 1.2, off: 0.2 },
  { id: "suitMan", x: 90, y: 1245, hd: 84, dir: 1, T: 1.1, off: 0.4 }, { id: "dressWoman", x: 790, y: 1232, hd: 78, dir: -1, T: 1.25, off: 0.9 },
  { id: "bracesMan", x: 880, y: 1130, hd: 62, dir: -1, T: 1.0, off: 0.3 }, { id: "conscript", x: 230, y: 1305, hd: 92, dir: 1, T: 1.2, off: 0.1 },
];
const POLICE = { p1: { x: 150, y: 1420, hd: 112, yaw: 22 }, p2: { x: 292, y: 1448, hd: 112, yaw: -16 } };
function drawnHand(ch, pose, at, S) {
  const { J, Jp, P, Y } = joints(ch, pose, at), h = pose.hands[S], w = Jp["wrist" + S], A = (a, b) => Math.atan2(b[0] - a[0], -(b[1] - a[1])) * 180 / Math.PI;
  const ang = h.ang ?? (h.dir ? A(w, project(vadd(J["wrist" + S], h.dir), at, Y, J.pelvis)) : A(Jp["elbow" + S], w));
  return { wrist: { x: w[0], y: w[1] }, ang, scale: P.hand * at.k / 280, pose: h.pose ?? "open" };
}
function walker(c, t, light) {
  const { id, x, y, hd, dir, T, off } = c, k = kOf(id, hd), yaw = dir * 90, owner = "crowd22." + id, tune = { T, stance: T * 0.65, step: 0.34 };
  const wk = (u) => walk(u, { gait: "quiet", view: yaw, tune, blinks: [] }, castSet(id));
  const z0 = wk(off).root[2], x0 = x - dir * z0 * k, p = wk(t + off), at = { x: x0, y, k, yaw, owner };
  const pel = joints(castMember(id, { owner, light }), p, at).Jp.pelvis;
  return { y, svg: shadow(pel[0], y, 0.8 * hd, 0.2) + drawCast(id, p, at, { face: "rest", light }) };
}
// Last fix (coordinator): P1 (the notebook officer, full body, ~900 px on screen) walks left to right across the near foreground, cropped by the frame
// edges, at 0.5-1.5 s and 2.5-3.5 s (replaces the fg trouser columns + stepping shoes). x = pelvis (plate px) at the start / end, hd, floor y (plate px).
const PASSES = [{ t0: 0.5, t1: 1.5, x0: -60, x1: 900, y: 1500, hd: 200 }, { t0: 2.5, t1: 3.5, x0: -80, x1: 940, y: 1600, hd: 172 }];
function passSvg(t, light) {
  let s = "";
  for (const A of PASSES) {
    if (t < A.t0 || t > A.t1) continue;
    const id = "p1", k = kOf(id, A.hd), yaw = 90, owner = "pass22." + A.t0, T = 0.62, tune = { T, stance: T * 0.65, step: 0.34 };
    const wk = (u) => walk(u, { gait: "quiet", view: yaw, tune, blinks: [] }, castSet(id));
    const u = (t - A.t0) / (A.t1 - A.t0), x = A.x0 + (A.x1 - A.x0) * u, z0 = wk(0).root[2], p = wk(t - A.t0 + 0.3);
    const at = { x: x - z0 * k, y: A.y, k, yaw, owner }, pel = joints(castMember(id, { owner, light }), p, at).Jp.pelvis;
    s += shadow(pel[0], A.y, 0.8 * A.hd, 0.24) + drawCast(id, p, at, { face: "rest", light });
  }
  return s;
}
function policeSvg(t, light) {
  let s = "";
  { const id = "p1", c = POLICE.p1, k = kOf(id, c.hd), owner = "p1.22", P = propOf(castSet(id));   // writes in the notebook, looks up at 2.0 (too late)
    let p = reach(t, { base: stand(t, { contra: 1, blinks: [] }, castSet(id)), hand: "L", target: [0.25, P.shoulder - 1.15, 0.85], t0: 0, dur: 0.01, pose: "grip", lean: 0 }, castSet(id));
    const up = ez((t - 2.0) / 0.35); p.head.nod = 14 * (1 - up) + 2 * Math.sin(6.283 * 0.8 * t) * (1 - up);
    const at = { x: c.x, y: c.y, k, yaw: c.yaw, owner }, ch = castMember(id, { owner, light });
    s += shadow(c.x, c.y, 0.8 * c.hd, 0.24) + drawCast(id, p, at, { face: t < 2.0 ? "down" : "rest", light });
    const r = heldProp({ id: "notebook22", hand: drawnHand(ch, p, at, "L"), by: `${owner}.L`, grip: [0, 0], turn: false });
    s += `<g transform="translate(${f2(r.x)},${f2(r.y)}) rotate(${f2(r.rot)})">${notebookSvg(k)}</g>`; }
  { const id = "p2", c = POLICE.p2, k = kOf(id, c.hd), owner = "p2.22", P = propOf(castSet(id));   // points along the shore 0.4 s, turns his head at 1.3 s
    let p = reach(t, { base: stand(t, { contra: -1, blinks: [] }, castSet(id)), hand: "R", target: [-(P.sw + 0.9), P.shoulder - 0.8, 0.9], t0: 0.4, dur: 0.6, pose: "open", lean: 0 }, castSet(id));
    p.head.yaw = -30 * ez((t - 1.3) / 0.5);
    s += shadow(c.x, c.y, 0.8 * c.hd, 0.24) + drawCast(id, p, { x: c.x, y: c.y, k, yaw: c.yaw, owner }, { face: "rest", light }); }
  return s;
}
// A rubber-boot print (plate px, toe toward rot 0 = right): a darker pressed-grass patch with a hard edge, the sole (toe oval) and the heel block as two
// separate dark mud shapes with a hard ink edge, light chevron tread bars on the sole, two bars on the heel. kind: chev | lug | smooth (a leather sole)
function printSvg(p, op = 1) {
  const L = p.len, c = Math.cos(p.rot * Math.PI / 180), s_ = Math.sin(p.rot * Math.PI / 180), X = ([a, b]) => [p.x + (a * L) * c - (b * L) * s_, p.y + (a * L) * s_ + (b * L) * c];
  const dark = "#33260f", lite = "#a58f58", K = "#1d1408", sd = 950 + Math.round((p.x + p.y) % 40), edge = { w: 2.4, col: K, jit: 0 };
  const pad = [[-0.58, -0.2], [-0.56, 0.2], [-0.2, 0.27], [0.3, 0.29], [0.58, 0.14], [0.6, -0.1], [0.42, -0.27], [0.0, -0.27]].map(X);
  const fore = [[-0.14, -0.16], [-0.17, 0.12], [0.02, 0.17], [0.3, 0.2], [0.47, 0.1], [0.51, -0.04], [0.43, -0.17], [0.2, -0.2], [0.0, -0.18]].map(X);
  const heel = [[-0.5, -0.14], [-0.5, 0.13], [-0.36, 0.16], [-0.27, 0.12], [-0.28, -0.12], [-0.38, -0.16]].map(X);
  let o = `<g opacity="${f2(op)}">` + shape(pad, "#585420", { line: false }).replace("<path ", '<path opacity="0.85" ') + shape(fore, dark, { ...edge, seed: sd }) + shape(heel, dark, { ...edge, seed: sd + 1 });
  const bars = p.kind === "chev" ? [-0.02, 0.1, 0.22, 0.34].map((a) => [[a - 0.06, -0.12], [a + 0.02, 0.0], [a - 0.06, 0.12]]) : p.kind === "lug" ? [-0.04, 0.08, 0.2, 0.32, 0.42].map((a) => [[a, -0.12], [a, 0.12]]) : [[[0.0, 0.0], [0.4, 0.0]]];
  bars.forEach((q, i) => { o += ink(q.map(X), { w: 0.05 * L, col: lite, seed: sd + 2 + i, taper: 0.1 }); });
  for (const a of [-0.44, -0.34]) o += ink([[a, -0.09], [a, 0.09]].map(X), { w: 0.045 * L, col: lite, seed: sd + 9, taper: 0.1 });
  return o + "</g>";
}
// prints [x, y, rot, len, kind]: the killer's rubber-boot trail heading left (rot ~180) + four other prints crossing it (8 + 1)
const PRINTS = [
  [720, 1300, 175, 132, "chev"], [615, 1338, 185, 132, "chev"], [510, 1296, 176, 132, "chev"], [405, 1340, 184, 132, "chev"], [300, 1300, 176, 132, "chev"],
  [650, 1415, 20, 130, "chev"], [540, 1432, 200, 130, "chev"], [440, 1402, -15, 130, "chev"], [760, 1380, 150, 130, "chev"],
];
// the stepping shoes ON prints: [kind, lands (s), print index, toes direction d]; every 0.3 s from 2.4 s, from the left / right edge, a foot arc, 0.3 s hold, away
const STEPS = [["brogue", 2.4, 2, -1, "smooth"], ["rubber", 2.7, 5, 1, "chev"], ["heel", 3.0, 3, -1, "smooth"], ["police", 3.3, 8, -1, "lug"]];
function mudSvg(t) {
  const w = wob("mud", t, 0.2);
  const blob = [[260, 1330], [300, 1250], [450, 1225], [620, 1235], [790, 1250], [830, 1330], [800, 1420], [660, 1480], [470, 1480], [320, 1440]].map(([x, y]) => [x + 2 * w, y]);
  return shape(blob, "#6a5a2c", { line: false }).replace("<path ", '<path opacity="0.4" ');
}
function stepsSvg(t) {
  let s = "";
  for (const [kind, a, pi, d] of STEPS) {
    const u1 = (t - a + 0.4) / 0.4, u2 = (t - (a + 0.3)) / 0.45;
    if (u1 <= 0 || u2 >= 1) continue;
    const [px, py, , plen] = PRINTS[pi], e1 = u1 < 1 ? ez(u1) : 1, e2 = u2 > 0 ? ez(u2) : 0, off = d * (-480 * (1 - e1) + 480 * e2), lift = 60 * Math.sin(Math.PI * clamp(u1, 0, 1)) * (u2 > 0 ? 0 : 1) + 60 * Math.sin(Math.PI * clamp(u2, 0, 1));
    const y = py - lift, shoe = crowdShoe(kind, { x: px + d * 0.22 * 140 + off, y, len: 140, dir: d, leg: 1300, legCol: "#5a5560", seed: 8340 + Math.round(a * 10) });
    // Fable fix 7: the leg is an opaque inked #5a5560 trouser (no fade mask), shoe on the print
    s += shoe;
  }
  return s;
}
function printsAll(t) {
  let s = "";
  for (const p of PRINTS) s += printSvg({ x: p[0], y: p[1], rot: p[2], len: p[3], kind: p[4] });
  for (const [, a, pi, d, kd] of STEPS) if (t > a + 0.1) { const p = PRINTS[pi]; s += printSvg({ x: p[0] + 7, y: p[1] + 6, rot: d > 0 ? 6 : 174, len: 136, kind: kd }, clamp((t - a - 0.1) / 0.2, 0, 1)); }
  return s;
}
// fg legs crossing the lens low (screen space), cut by the top of a band at y 1470 (about the knee): two feet + trouser columns; a planted foot stays
// still, the swing foot arcs. (x0 -> x1) over [t0, t1]. Pair 1: police trousers + boots 0.5-1.5 s; pair 2: an onlooker's brown trousers + brogues 2.5-3.5 s.
function legsSvg(t, L) {
  const u = (t - L.t0) / (L.t1 - L.t0); if (u < 0 || u > 1) return "";
  const d = L.x1 > L.x0 ? 1 : -1, N = 3, span = Math.abs(L.x1 - L.x0), step = span / N, len = L.len;
  let s = "";
  for (const i of [0, 1]) {
    const ph = u * N + (i ? 0.5 : 0), j = Math.floor(ph), f = ph - j, base = L.x0 + d * (j * step + (i ? 0.5 * step : 0) - 0.25 * step), sw = f > 0.6 ? (f - 0.6) / 0.4 : 0;
    s += crowdShoe(L.kind, { x: base + d * step * ez(sw), y: L.y - 55 * Math.sin(Math.PI * sw) - (i ? 0 : 14), len, dir: d, leg: 900, legCol: L.col, seed: 8500 + i });
  }
  return `<clipPath id="p25legs"><rect x="0" y="1470" width="1080" height="450"/></clipPath><g clip-path="url(#p25legs)">${s}</g>`;
}
const LEGS = [{ x0: -330, x1: 1410, t0: 0.5, t1: 1.5, y: 1880, len: 190, kind: "police", col: "#27324a" }, { x0: 1410, x1: -330, t0: 2.5, t1: 3.5, y: 1890, len: 180, kind: "brogue", col: "#7a5a3a" }];

// ---------------------------------------------------------------- the frame
export function shotFrame(id, t, o = {}) {
  const S = SHOTS[id], P = plateOf(S, id), seed = `shot${id}`, fx = S.fx, light = S.light;
  const cam = Q.cam25(S.keys, t, { P, seed, life: S.life ?? "drift" });
  if (!COVERAGE[id]) COVERAGE[id] = Q.coverage(P, S.keys, { P, seed, life: S.life ?? "drift" }).min;   // throws on a gap
  Q.inkShot(seed, S.keys, { P, seed });
  const slots = [];
  if (fx.gulls) { const G = fx.gulls; slots.push({ at: "far", svg: T2call("birds", t, { light: "MORNING", from: G.from, to: G.to, dur: G.dur, n: G.n, size: G.size, flap: 2.0, seed: 33, col: "#4a5060" }) }); }
  if (fx.flat) slots.push({ at: "near", svg: tentOn(fx.flat, t, light) });
  if (fx.mud) slots.push({ at: 1.0, svg: mudSvg(t) + printsAll(t) });
  if (fx.sun && id !== 5) slots.push({ at: 1.0, svg: sunSvg(fx.sun, t, null) });
  if (fx.feet) slots.push({ at: 1.0, svg: `<g transform="translate(${fx.feet.x},${fx.feet.y})">${feetSvg(fx.feet, t, light)}</g>` });
  if (fx.sun && id === 5) slots.push({ at: 1.0, svg: sunSvg(fx.sun, t, null) });
  if (fx.carp) slots.push({ at: 1.0, svg: carpSvg(fx.carp, t, light) });
  if (fx.crowd) {
    const W = CROWD.map((c) => walker(c, t, light));
    const front = [...W.map((w) => ({ y: w.y, svg: w.svg })), { y: 1430, svg: policeSvg(t, light) }].sort((a, b) => a.y - b.y);
    slots.push({ at: 1.0, svg: front.map((w) => w.svg).join("") });
    slots.push({ at: 1.0, svg: passSvg(t, light) });
  }
  return Q.svgFrame(Q.drawPlate(P, cam, slots, { bg: o.bg }));
}
