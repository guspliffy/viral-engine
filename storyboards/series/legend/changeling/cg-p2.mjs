// The Changeling board, PART 2: shots 14-24 (36.74-76.32 at 1x; posted 34.02-70.67; shot 13 is CUT). Typed from SHOT-SPEC.md part 2; numbers are the spec's, nothing chosen here.
// Shot object contract + the kit K: header of cg.mjs. Every shot fn gets (u, x), u = seconds into the framing, x.K = kit, x.t = T (1x time).
// 22c creak: sfx `sit` 0.4 at 22c u 0.1 (T 67.62) = the cradle creak on the one rock swing (CSH hearthCradle ignores hoodOpen; rock kept).
// Real lib APIs used (M1-M10 landed): CP bed_lie (M8), CS.prop("egg") (M5), CC droneTip (M3), CC talk (M2), at.coals (M10). Hands go to px targets (the rig solves the arm to the grip),
// held things hang from the grip via contacts.heldProp (logged). Open points: see the report (shot 17 eye target vs X, 22 egg halves, 22c hoodOpen).
import * as CS from "../../../../tools/svg2d/lib/legend-changeling-sets.mjs";
import * as CSO from "../../../../tools/svg2d/lib/legend-changeling-sets-out.mjs";
import * as CP from "../../../../tools/svg2d/lib/legend-changeling-people.mjs";
import * as CC from "../../../../tools/svg2d/lib/legend-changeling-creature.mjs";
import * as LK from "../../../../tools/svg2d/lib/legend-changeling-look.mjs";
import { heldProp } from "../../../../tools/svg2d/lib/contacts.mjs";

const cap = (x, y, width, ph) => ({ x, y, width, ...(ph ? { ph } : {}) });
const hit = (T, tt, n, fps = 30) => { const d = (T - tt) * fps; return d >= 0 && d < n ? d : -1; };
// the register of a head: figure px joints -> K.face (page px)
const headOf = (who, light, p, a, t) => { const ch = who === "wise" ? CP.wise({ light, t }) : CP.mother({ light, t }); return CP.joints(ch, p, a).Jp; };
const faceOf = (K, who, light, p, a) => { const j = headOf(who, light, p, a, K.T); K.face(j.head[0], j.head[1], 13 * a.u); };
// a figure drawn from an explicit pose (+ held props), its face registered. a = { x, y, u, yaw }
function person(K, who, name, light, a, { po = {}, edit, holds = [], pose, held = true, face = true } = {}) {
  const p = pose ?? CP.pose(who, name, K.T, po); if (edit) edit(p);
  if (face) faceOf(K, who, light, p, a);
  return K.fig(who, name, light, { x: a.x, y: a.y, u: a.u, yaw: a.yaw, pose: p, held, holds });
}
// seated figure: the x that puts the pelvis on the seat x (the kit's seated(), for a pose table)
const seatX = (who, light, p, a, t) => { const j = headOf(who, light, p, { ...a, owner: "probe" }, t); return a.x + (a.x - j.pelvis[0]); };
const setPx = (p, side, px, extra = {}) => { p.hands[side] = { ...p.hands[side], ...extra, px }; delete p.hands[side].at; delete p.hands[side].o; return p; };

export const shots = [];
const push = (s) => shots.push(s);

// ====================================================================== SHOT 14 (L11): ratWindow, mother 3/4 back at the sill
const MOM14 = { x: 300, y: 2079, u: 11 };   // head top at page y 276 (spec 275 +- 15): no shift needed
push({ id: "14", at: 36.74, end: 40.79, cap: cap(700, 170, 620, "And out there,|on the fairy hill...|was her real baby."),
  cam: (u) => { const w = u / 4.05; return { z: 1 + 0.15 * w, cx: 540 + 60 * w, cy: 960 - 125 * w }; },
  fn: (u, x) => {
    const { K } = x, T = x.t, E = K.E;
    const grip = u >= 3.15;   // "palm" -> "grip" over u 3.0-3.3
    const lean = 4 * E((u - 3.0) / 0.3), tilt = 6 * E((u - 1.5) / 0.6);
    return K.outView(CSO.ratWindow, {}, { behind: (r) => person(K, "mother", "window_look", "FH", MOM14, { edit: (p) => {
      p.pitch = (p.pitch ?? 0) + lean; p.head = { ...p.head, tilt: (p.head?.tilt ?? 0) + tilt };
      setPx(p, "R", [430, r.at.sillY], { pose: grip ? "grip" : "palm" }); } }) });
  } });

// ====================================================================== SHOT 15 (L12): dogCorner, the dog cowers at the cradle
push({ id: "15", at: 40.79, end: 43.53, cap: cap(540, 420, 900, "The dog|would not go near|the cradle."),
  cam: (u, x) => { const w = x.K.E((u - 0.6) / 2.14); return { z: 1 + 0.2 * w, cx: 540 - 90 * w, cy: 960 - 30 * w }; },
  fn: (u, x) => {
    const { K } = x, T = x.t, E = K.E, d = CS.view("dogCorner", T, {}).at.dog, press = 4 * E((u - 1.5) / 0.2);
    return CS.view("dogCorner", T, { people: () => CP.dog({ x: 890, y: d.y + press, k: d.k, flip: -1, pose: "cower", light: "moon", t: T }) }).svg;
  } });

// ====================================================================== SHOT 16 (L13): bedroom, she wakes to the music
const BED = { x: 230, y: 800, u: 6.0 };
const PLIE = 650;   // pelvis x while lying: the head (61 u = 366 px left of it) lands in the bed at x ~ 284; she sits up to the spec pelvis x 230
push({ id: "16", at: 43.53, end: 46.50, cap: cap(680, 170, 680, "Then one night|she heard music|in the kitchen."),
  cam: (u) => { const w = u / 2.97; return { z: 1 + 0.12 * w, cx: 540 - 58 * w, cy: 960 - 60 * w }; },
  fn: (u, x) => {
    const { K } = x, T = x.t, E = K.E, w = E((u - 1.5) / 0.7), M = LK.M, ink = LK.INK;
    const lie = CP.pose("mother", "bed_lie", T), sit = CP.pose("mother", "bed_sit_up", T), p = K.mixPose(lie, sit, w);
    p.expr = { ...p.expr, open: E((u - 1.9) / 0.1) };
    p.head = { ...p.head, yaw: (p.head?.yaw ?? 0) + 40 * E((u - 2.1) / 0.5) };
    const Xp = PLIE + (BED.x - PLIE) * w, a0 = { x: Xp, y: BED.y, u: BED.u }, X = seatX("mother", "MK", p, a0, T), jj = headOf("mother", "MK", p, { ...a0, x: X, owner: "probe" }, T);
    const a = { ...a0, x: X, y: BED.y + (BED.y - jj.pelvis[1]) };   // pelvis ON the quilt top y 800 (spec contacts line)
    const J = headOf("mother", "MK", p, { ...a, owner: "probe" }, T), top = BED.y - 36;
    setPx(p, "L", [J.pelvis[0] + 60, top], { pose: "palm" }); setPx(p, "R", [J.pelvis[0] - 60, top], { pose: "palm" });
    // the board draws the bolster (head) and the quilt (legs) in the view's keys
    const bol = `<g><ellipse cx="${(PLIE - 366 + 30).toFixed(0)}" cy="690" rx="135" ry="62" fill="${M.linenS}" stroke="${ink}" stroke-width="5"/><ellipse cx="${(PLIE - 366 + 20).toFixed(0)}" cy="676" rx="118" ry="46" fill="${M.linen}"/></g>`;
    const kx = J.kneeL[0], ky = J.kneeL[1], ax = J.ankleL[0], ay = J.ankleL[1], x0 = J.pelvis[0] + 14;
    const qd = `M${x0},900 L${x0},${top + 22} Q${x0 + 20},${top - 4} ${x0 + 70},${top} L${kx},${ky - 52} L${ax},${ay - 46} Q${ax + 70},${ay - 40} ${ax + 70},${ay + 10} L${ax + 70},900 Z`;
    const quilt = `<path d="${qd}" fill="${M.blanket}" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/><path d="M${x0},${top + 60} L${ax + 70},${ay + 6}" stroke="${M.blanketStripe}" stroke-width="14" opacity=".8"/><path d="M${x0},900 L${x0},${top + 90} L${ax + 70},${ay + 40} L${ax + 70},900 Z" fill="${M.blanketS}" opacity=".55"/>`;
    const fg = person(K, "mother", "bed_sit_up", "MK", a, { pose: p, face: true });
    // the hands stay on top of the quilt: a second copy of the figure shows only through two discs at the grips
    const hc = ["L", "R"].map((sd, i) => { const g = [J.pelvis[0] + (i ? -60 : 60), top]; return `<circle cx="${g[0].toFixed(0)}" cy="${g[1].toFixed(0)}" r="50"/>`; }).join("");
    const again = K.fig("mother", "bed_sit_up", "MK", { x: a.x, y: a.y, u: a.u, pose: p, held: false });
    return CS.view("bedroom", T, { people: () => bol + fg + quilt + `<clipPath id="cl16h">${hc}</clipPath><g clip-path="url(#cl16h)">${again}</g>` }).svg;
  } });

// ====================================================================== SHOT 17 (silent): she creeps to the door crack
push({ id: "17", at: 46.50, end: 48.00, cap: null,
  cam: (u, x) => { const w = x.K.E(u / 1.5); return { z: 1 + 0.35 * w, cx: 540 + 110 * w, cy: 960 - 160 * w }; },
  fn: (u, x) => {
    const { K } = x, T = x.t, E = K.E, X = 314 + 160 * E(u / 1.0), lean = 6 * E((u - 1.0) / 0.5);
    const a = { x: X, y: 1250, u: 4.6, yaw: 82 };
    return CS.view("bedroom", T, { people: () => person(K, "mother", "creep", "MK", a, { edit: (p) => {
      p.pitch = (p.pitch ?? 0) + lean; if (u >= 0.8) setPx(p, "R", [690, 820], { pose: "palm" }); } }) }).svg;
  } });

// ====================================================================== SHOT 18 (L14): kitchenSlit, THE JIG (signature)
const JIG = (K, T, tb, d) => CC.changeling({ x: tb.x + 20, y: tb.y - 630 * 0.92, k: 0.92, pose: "stand", face: "grin", pipes: true, light: "moon", t: T, ...d });
const slit = (K, T, d, extra = {}) => { const tb = CS.view("kitchenSlit", T, {}).at.table; K.face(tb.x + 20, tb.y - 630 * 0.92, 100); return CS.view("kitchenSlit", T, { people: () => JIG(K, T, tb, d), ...extra }).svg; };
push({ id: "18", at: 48.00, end: 52.70, cap: cap(540, 400, 900, "Her baby|stood on the table,|playing the pipes...|and dancing."),
  cam: (u) => { const w = u / 4.7; return { z: 1 + 0.15 * w, cx: 540 + 70 * w, cy: 960 + 40 * w }; },
  fn: (u, x) => slit(x.K, x.t, CC.jig(u)) });

// ====================================================================== SHOT 19a / 19b (L15): it sees her; limp in the cradle
push({ id: "19a", at: 52.70, end: 54.35, cap: cap(540, 400, 900, "It saw her.|And went limp|in a blink."),
  cam: () => ({ z: 1.15, cx: 610, cy: 1000 }),
  fn: (u, x) => {
    const d = u < 0.2 ? CC.jig(4.7 + u) : { ...CC.jig(4.7 + 0.2), ...CC.limpBlink(Math.min(u - 0.2, 7 / 30)), face: "stare", pose: "stand", pipes: true };
    return slit(x.K, x.t, d);
  } });
push({ id: "19b", at: 54.35, end: 55.88, cap: cap(540, 420, 900),
  cam: (u, x) => ({ z: 1.30 + 0.10 * (u / 1.53), cx: 540, cy: 1150 }),
  fn: (u, x) => {
    const { K } = x, T = x.t; K.face(540, 1100, 150);
    return CS.view("cradleNight", T, { light: "MK", fire: 0.4, thread: true,
      cradleIn: () => K.clipY("cl19", 1730, CC.changeling({ x: 540, y: 1100, k: 1.5, pose: "limp", face: "sleep", light: "moon", t: T, ...CC.limpBlink(u + 0.27), droneTip: true })) }).svg;
  } });

// ====================================================================== SHOT 20 (L16): halfDoor, the wise woman: make it talk
const cradle20 = () => CS.prop("cradle", 210, 1900, 8.5, {}, 0);
const WISE = { x: 420, y: 1805, u: 8.5 };
push({ id: "20", at: 55.88, end: 59.56, cap: cap(540, 320, 900, "The wise woman said:|you can't be sure.|Make it talk."),
  cam: (u) => { const w = u / 3.68; return { z: 1 + 0.10 * w, cx: 540 + 20 * w, cy: 960 - 60 * w }; },
  fn: (u, x) => {
    const { K } = x, T = x.t, E = K.E, nodW = E((u - 2.8) / 0.3);
    const talk = (u >= 1.54 && u < 2.39) || (u >= 2.79 && u < 3.38) ? 0.6 : 0;
    return K.outView(CSO.halfDoor, {}, {
      behind: () => person(K, "wise", "lean_halfdoor", "WW", WISE, { edit: (p) => { p.expr = { ...p.expr, talk }; p.head = { ...p.head, yaw: (p.head?.yaw ?? 0) - 30 * nodW, nod: (p.head?.nod ?? 0) + 15 * nodW }; } }),
      people: () => person(K, "mother", "stand", "WW", { x: 820, y: 1900, u: 8.5, yaw: -90 }, { edit: (p) => {
        p.hands.R = { ...p.hands.R, at: [-4, 128, 14], pose: "palm" }; delete p.hands.R.px;
        p.expr = { ...p.expr, brow: 0.5 }; p.head = { ...p.head, nod: (p.head?.nod ?? 0) + 8 * nodW }; } }),
      opts: { cradle: () => CS.prop("cradle", 210, 1900, 8.5, {}, T) } });
  } });

// ====================================================================== SHOT 21a / 21b (L17): the egg test
const TAPS = [0.15, 1.05, 2.53, 3.71];   // shot u (from 59.56): "Boil", "eggshells", "changeling", "tongue"
const lift21 = (us) => { let l = 25; for (const s of TAPS) { const d = (us - s) * 30; if (d >= 0 && d < 4) l = 25 * (1 - d / 4); else if (d >= 4 && d < 8) l = 25 * ((d - 4) / 4); } return l; };
const s21 = (u, x) => {
  const { K } = x, T = x.t, E = K.E, us = T - 59.56, l = lift21(us), nodW = E((T - 61.97 - 0.3) / 0.4);
  return K.outView(CSO.halfDoor, {}, {
    behind: () => person(K, "wise", "tap_egg", "WW", WISE, { edit: (p) => { setPx(p, "R", [470, 935 - l], { pose: "point", crook: 1 });
      p.head = { ...p.head, yaw: (p.head?.yaw ?? 0) - 30 * nodW, nod: (p.head?.nod ?? 0) + 18 * nodW }; } }),
    people: () => CS.prop("egg", 470, 972, 8.5, {}, T),
    opts: { cradle: () => CS.prop("cradle", 210, 1900, 8.5, {}, T) } });
};
push({ id: "21a", at: 59.56, end: 61.97, fn: s21, cap: cap(540, 1480, 900, "Boil water|in eggshells.|A changeling|can't hold its tongue."),
  cam: (u) => { const w = u / 2.41; return { z: 1.80 + 0.05 * w, cx: 470, cy: 1060 - 10 * w }; } });
push({ id: "21b", at: 61.97, end: 63.82, fn: s21, cap: cap(540, 330, 900),
  cam: (u) => { const w = u / 1.85; return { z: 1.35 + 0.07 * w, cx: 420, cy: 760 - 20 * w }; } });

// ====================================================================== SHOT 22a / 22b / 22c (L18): the shells and the scissors in the coals
const HI = { threat: 0.6, shells: false, candle: 0.3, cradle: false };
const HOB = CS.view("hearthIron", 0, {}).at.hob1, PLATE = [HOB.x, HOB.y - 9 * 9.5], GRID = [HOB.x - 60, PLATE[1]], GRID2 = [HOB.x + 60, PLATE[1]];   // the plate sits ON the front hob slab, at her waist
const shells22 = (n, T) => CS.prop("eggshells", PLATE[0], PLATE[1], 9.5, { count: n }, T);
// an eggshell half: its centre on a hand grip (rot 180 = the upper half, rim to rim)
const half = (g, k, rot, T) => `<g transform="translate(${g[0].toFixed(1)} ${g[1].toFixed(1)}) rotate(${rot})">${CS.prop("eggshell", 0, 1.8 * k, k, {}, T)}</g>`;
push({ id: "22a", at: 63.82, end: 65.94, cap: cap(540, 170, 900, "She set|twelve eggshells|on the fire...|and the open scissors|in the coals."),
  cam: (u) => { const w = u / 2.12; return { z: 1.15 + 0.10 * w, cx: 610 + 30 * w, cy: 900 - 20 * w }; },
  fn: (u, x) => {
    const { K } = x, T = x.t, E = K.E, k = 6.6, a = { x: 760, y: 1452, u: k }, n = u < 1.6 ? 10 : u < 2.0 ? 11 : 12;
    const jb = headOf("mother", "IR", CP.pose("mother", "crack_egg", T), { ...a, owner: "probe" }, T), apart = 3 * k * E((u - 0.3) / 0.15);   // hands apart 0 -> 6 u (3 u each)
    const L0 = [jb.gripL[0] + apart, jb.gripL[1]], R0 = [jb.gripR[0] - apart, jb.gripR[1]], tri = (v) => E(1 - Math.abs(2 * K.clamp(v) - 1));   // out and back
    const to = (p0, p1, s) => [p0[0] + (p1[0] - p0[0]) * s, p0[1] + (p1[1] - p0[1]) * s];
    const R = u >= 1.0 && u < 1.6 ? to(R0, GRID, tri((u - 1.0) / 0.6)) : R0, L = u >= 1.6 && u < 2.0 ? to(L0, GRID2, tri((u - 1.6) / 0.4)) : L0;
    const rHalf = u < 1.3, lHalf = u < 1.8;   // each half is let go at the turning point of its hand
    const pose = CP.pose("mother", "crack_egg", T); setPx(pose, "L", L); setPx(pose, "R", R); pose.head = { ...pose.head, nod: (pose.head?.nod ?? 0) + 20 * E((u - 0.2) / 0.4) };   // head turned down to her hands
    const body = person(K, "mother", "crack_egg", "IR", a, { pose, held: false });
    let hold = "";
    if (u < 0.3) { const q = heldProp({ id: "egg", hand: { grip: [(L[0] + R[0]) / 2, (L[1] + R[1]) / 2], ang: 0 }, by: ["mother-crack_egg.L", "mother-crack_egg.R"], grip: [0, -2.15], k, turn: false }); hold = CS.prop("egg", q.x, q.y, k, {}, T); }
    else { if (lHalf) hold += half(L, k, 0, T); if (rHalf) hold += half(R, k, 180, T);
      if (!rHalf && u < 1.6) hold += half(GRID, 9.5, 0, T); if (!lHalf && u < 2.0) hold += half(GRID2, 9.5, 0, T); }
    return CS.view("hearthIron", T, { ...HI, people: () => body, over: () => hold + shells22(n, T) }).svg;
  } });

push({ id: "22b", at: 65.94, end: 67.52, cap: cap(540, 420, 900),
  cam: (u) => { const w = u / 1.58; return { z: 1 + 0.12 * w, cx: 540 + 20 * w, cy: 960 + 20 * w }; },
  fn: (u, x) => {
    const { K } = x, T = x.t, E = K.E, at = CS.view("hearthIron", T, {}).at, C0 = [at.coals.x, at.coals.y], a = { x: 820, y: 1452, u: 6.6, yaw: -80 };
    const kk = E(u / 1.2), p = CP.pose("mother", "lay_in_coals", T, { k: kk }), j0 = headOf("mother", "IR", p, { ...a, owner: "probe" }, T).gripR, w = E((u - 0.6) / 0.6);
    setPx(p, "R", [j0[0] + (C0[0] - j0[0]) * w, j0[1] + (C0[1] - j0[1]) * w]);
    return CS.view("hearthIron", T, { ...HI, people: () => person(K, "mother", "lay_in_coals", "IR", a, { pose: p, held: false, holds: [{ kind: "scissors", hand: "R", open: 39, rot: -90, hot: 0 }] }), behind: () => shells22(12, T) }).svg;   // plate behind her (her head must not be crossed)
  } });

push({ id: "22c", at: 67.52, end: 68.25, cap: cap(540, 420, 900), cam: () => ({ z: 1.25, cx: 640, cy: 1100 }),
  fn: (u, x) => {
    const { K } = x, T = x.t, rock = u < 0.6 ? 3 * Math.sin(Math.PI * u / 0.6) : 0;
    return CS.view("hearthCradle", T, { threat: 0.7, candle: 0.3, thread: false, rock,
      cradleIn: () => K.clipY("cl22", 1247, CC.changeling({ x: 640, y: 1408 - 40 * 11.5, k: 1.20, pose: "lie", face: "sleep", headTurn: -0.8, light: "fire", t: T })) }).svg;
  } });

// ====================================================================== SHOT 23 (L19): the baby sat up
push({ id: "23", at: 68.25, end: 70.91, cap: cap(540, 330, 900, "The baby sat up."),
  cam: (u, x) => { const w = x.K.E(u / 2.66); return { z: 1 + 0.15 * w, cx: 540 + 60 * w, cy: 960 - 100 * w }; },
  fn: (u, x) => {
    const { K } = x, T = x.t, E = K.E, Y = 1060 + (695 - 1060) * E((u - 0.3) / 1.7);
    K.face(640, Y, 125);
    return CS.view("hearthCradle", T, { threat: 0.7, candle: 0.5, thread: false,
      cradleIn: () => K.clipY("cl23", 1247, CC.changeling({ x: 640, y: Y, k: 1.20, pose: "sit_up", face: "stare", eyeLook: [0.3, 0.7], light: "fire", t: T })) }).svg;
  } });

// ====================================================================== SHOT 24a / 24b (L20): the changeling talks and cackles
const talkAt = (K, T) => {   // M2: the mouth opens on each spoken word of L20 (word times + 0.15, 0.6 x the word's length), full from u 4.91 (the cackle)
  const us = T - 70.91; if (us >= 4.91) return 1;
  for (const [, s0, s1] of K.LINE.L20.words) { const a = s0 + 0.15, b = a + 0.6 * (s1 - s0); if (T >= a && T < b) return Math.sin(Math.PI * (T - a) / (b - a)); }
  return 0;
};
const s24 = (u, x) => {
  const { K } = x, T = x.t, us = T - 70.91, look = T < 73.89 ? [-0.5, 0] : [0, 0];
  K.face(540, 935, 150);
  return CS.view("cradleNight", T, { light: "IR", threat: 0.7, fire: 0.15, thread: false, fingers: 0,
    cradleIn: () => K.clipY("cl24", 1730, CC.changeling({ x: 540, y: 935, k: 1.5, pose: "sit_up", light: "fire", t: T, eyeLook: look, ...CC.cackle(us), talk: talkAt(K, T) })) }).svg;
};
push({ id: "24a", at: 70.91, end: 73.89, fn: s24, cap: cap(540, 330, 900, "Fifteen hundred years|I've been in this world...|and I never saw|a brewery of eggshells!"),
  cam: (u) => { const w = u / 2.98; return { z: 1.50 + 0.10 * w, cx: 540, cy: 935 - 10 * w }; } });
push({ id: "24b", at: 73.89, end: 76.32, fn: s24, cap: cap(540, 300, 900),
  cam: (u) => { const w = u / 2.43; return { z: 2.00 + 0.10 * w, cx: 540, cy: 935 - 5 * w }; } });
