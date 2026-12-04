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
import { heldProp, surface, plantFeet, stopAt } from "../../../../tools/svg2d/lib/contacts.mjs";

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

// steam ribbons (own copy of the hearth's two ribbons, for views that have none); alpha 0..1
const steamAt = (T, xs, y, sc, a) => a <= 0 ? "" : xs.map((x, j) => { const pts = []; for (let i = 0; i <= 7; i++) { const u = i / 7; pts.push([x + 70 * sc * u + Math.sin(u * 5 + j * 3 + T * 2.4) * (10 + 18 * u) * sc, y - 190 * sc * u - ((T * 2.2) % 1) * 38 * sc * (u > 0 ? 1 : 0)]); }
  return `<path d="${LK.taper(pts, 22 * sc, 4 * sc, 8 * sc, 1 + j)}" fill="${LK.M.steam}" opacity="${(0.75 * a).toFixed(2)}"/>`; }).join("");
// scale the hearthIron view's own two steam ribbons by a (Sol 10: no steam until the shells are on the fire)
const steamK = (svg, a) => { const c = LK.M.steam.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); return svg.replace(new RegExp(`(<path d="[^"]*" fill="${c}" opacity=")([0-9.]+)("/>)`, "g"), (m, p1, o, p3) => a <= 0 ? "" : p1 + (+o * a).toFixed(2) + p3); };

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
      setPx(p, "R", [430, r.at.sillY], { pose: grip ? "grip" : "palm", elbow: 1, fore: 0.5 }); } }) });   // elbow 1 = the elbow bends out, not across her back; fore 0.5 = the forearm points forward at the sill, foreshortened (Sol 1)
  } });

// ====================================================================== SHOT 15 (L12): dogCorner, the dog cowers at the cradle
push({ id: "15", at: 40.79, end: 43.53, cap: cap(540, 420, 900, "The dog|would not go near|the cradle."),
  cam: (u, x) => { const w = x.K.E((u - 0.6) / 2.14); return { z: 1 + 0.2 * w, cx: 540 - 90 * w, cy: 960 - 30 * w }; },
  fn: (u, x) => {
    const { K } = x, T = x.t, E = K.E, d = CS.view("dogCorner", T, {}).at.dog, press = 4 * E((u - 1.5) / 0.2);
    // Sol 2: ribcage breath 2 % (0.5 Hz), a stronger shiver, the near ear flicks once (u 1.1-1.4), the lip curls on the growl (u 0.3-2.6, three pulses), soft tufted ruff + hackles
    const us = T - 40.79, ear = Math.sin(Math.PI * K.clamp((us - 1.1) / 0.3)), lip = us >= 0.3 && us < 2.6 ? E((us - 0.3) / 0.3) * E((2.6 - us) / 0.3) * (0.55 + 0.45 * Math.sin(us * 9.0) ** 2) : 0;
    return CS.view("dogCorner", T, { people: () => CP.dog({ x: 890, y: d.y + press, k: d.k, flip: -1, pose: "cower", light: "moon", t: T, soft: true, breath: 0.02, breathHz: 0.5, tremble: 1.8, ear, lip }) }).svg;
  } });

// ====================================================================== SHOT 16 (L13): bedroom, she wakes to the music
const U16 = 4.0, PEL = 300;   // Sol 3: the box bed is 520 px long, she is 108 u head to feet: at u 6.0 she hangs 300 px past the footboard (x 480), so she is drawn at u 4.0 (near shot 17's door scale 4.6) with the knees drawn up under the quilt; the pelvis stays put on the quilt (x 300), the torso pivots up from the hips
const BED = { x: PEL, y: 800, u: U16 };
const LEGS16 = { L: { hip: 150, knee: 136 }, R: { hip: 147, knee: 134 } };   // knees up under the quilt, shins back down: the toes end ~ 180 px right of the pelvis (x 481), under the quilt that ends at the footboard (x 488)
push({ id: "16", at: 43.53, end: 46.50, cap: cap(680, 170, 680, "Then one night|she heard music|in the kitchen."),
  cam: (u) => { const w = u / 2.97; return { z: 1 + 0.12 * w, cx: 540 - 58 * w, cy: 960 - 60 * w }; },
  fn: (u, x) => {
    const { K } = x, T = x.t, E = K.E, w = E((u - 1.5) / 0.7), M = LK.M, ink = LK.INK, FOOT = 488;
    const lie = CP.pose("mother", "bed_lie", T), sit = CP.pose("mother", "bed_sit_up", T); lie.legs = LEGS16; sit.legs = LEGS16;
    const p = K.mixPose(lie, sit, w);
    p.expr = { ...p.expr, open: E((u - 1.9) / 0.1) };
    p.head = { ...p.head, tilt: (p.head?.tilt ?? 0) + 12 * (1 - w), yaw: (p.head?.yaw ?? 0) + 40 * E((u - 2.1) / 0.5) };
    const a0 = { x: PEL, y: BED.y, u: BED.u }, jj = headOf("mother", "MK", p, { ...a0, owner: "probe" }, T), a = { ...a0, y: BED.y + (BED.y - jj.pelvis[1]) };   // pelvis ON the quilt top y 800 (spec contacts line)
    const J = headOf("mother", "MK", p, { ...a, owner: "probe" }, T), top = BED.y - 36, hl = headOf("mother", "MK", lie, { ...a, owner: "probe" }, T).head, hs = U16 / 6;
    const hd = 60 * hs;
    setPx(p, "L", [J.pelvis[0] + hd, top], { pose: "palm" }); setPx(p, "R", [J.pelvis[0] - hd, top], { pose: "palm" });
    // the board draws the bolster (head, FIXED where her head lay: it never moves when she sits up) and the quilt (legs) in the view's keys
    const bol = `<g><ellipse cx="${(hl[0] + 24).toFixed(0)}" cy="${(hl[1] + 6).toFixed(0)}" rx="${(135 * hs * 1.3).toFixed(0)}" ry="${(62 * hs * 1.3).toFixed(0)}" fill="${M.linenS}" stroke="${ink}" stroke-width="5"/><ellipse cx="${(hl[0] + 16).toFixed(0)}" cy="${(hl[1] - 4).toFixed(0)}" rx="${(118 * hs * 1.3).toFixed(0)}" ry="${(46 * hs * 1.3).toFixed(0)}" fill="${M.linen}"/></g>`;
    const kx = J.kneeL[0], ky = J.kneeL[1], ax = J.ankleL[0], ay = J.ankleL[1], x0 = J.pelvis[0] + 14, xe = Math.min(FOOT, ax + 76);
    const qd = `M${x0},900 L${x0},${top + 22} Q${x0 + 20},${top - 4} ${x0 + 70 * hs},${top} C${x0 + 70 * hs + (kx - x0) * 0.4},${top - 26 * hs} ${kx - 70 * hs},${ky - 66 * hs} ${kx},${ky - 66 * hs} Q${kx + (xe - kx) * 0.65},${ky - 66 * hs} ${xe},${Math.max(ay - 20, ky - 30)} L${xe},900 Z`;
    const quilt = `<path d="${qd}" fill="${M.blanket}" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/><path d="M${x0 + 20},${top + 50} Q${kx},${ky - 30} ${xe},${ay + 6}" stroke="${M.blanketStripe}" stroke-width="14" fill="none" opacity=".8"/><path d="M${x0},900 L${x0},${top + 90} L${xe},${ay + 40} L${xe},900 Z" fill="${M.blanketS}" opacity=".55"/>`;
    const fg = person(K, "mother", "bed_sit_up", "MK", a, { pose: p, face: true });
    // the hands stay on top of the quilt: a second copy of the figure shows only through two discs at the grips
    const hc = ["L", "R"].map((sd, i) => { const g = [J.pelvis[0] + (i ? -hd : hd), top]; return `<circle cx="${g[0].toFixed(0)}" cy="${g[1].toFixed(0)}" r="${(50 * hs).toFixed(0)}"/>`; }).join("");
    const again = K.fig("mother", "bed_sit_up", "MK", { x: a.x, y: a.y, u: a.u, pose: p, held: false });
    return CS.view("bedroom", T, { people: () => bol + fg + quilt + `<clipPath id="cl16h">${hc}</clipPath><g clip-path="url(#cl16h)">${again}</g>` }).svg;
  } });

// ====================================================================== SHOT 17 (silent): she creeps to the door crack
const FLR17 = surface("floor17", [0, 1250], [1200, 1250]);
push({ id: "17", at: 46.50, end: 48.00, cap: null,
  cam: (u, x) => { const w = x.K.E(u / 1.5); return { z: 1 + 0.35 * w, cx: 540 + 110 * w, cy: 960 - 160 * w }; },
  fn: (u, x) => {
    // Sol 4/5: she starts clear of the bed (rear foot x 520 > the footboard 480), 3 real creeping steps (plantFeet, stride 24, ends on stopAt), the root bobs per step; the head leans in so the eye lands on the crack (x 688);
    // one hand eases up to her mouth (u 0.45-0.85), the other eases onto the door frame (u 0.7-1.1): no snap
    const { K } = x, T = x.t, E = K.E, STR = 24, X0 = 500, DD = stopAt(66, { stride: STR, d0: 0 }), XE = X0 + DD, d = DD * E(u / 1.0), X = X0 + d;
    const pitch = 10 + (686 - XE - 80) / 3.4 * E(u / 1.0), a = { x: X, y: 1250, u: 4.6, yaw: 82 };   // head offset ~ 80 px at pitch 10, +3.4 px per degree (probed)
    plantFeet({ owner: "mother", on: FLR17, d: X, d0: X0, stride: STR, sep: [0, 0] });
    const kk = 0.5 - 0.5 * Math.cos(Math.PI * d / STR), bob = 2.4 * Math.sin(Math.PI * d / STR) ** 2;
    const p = CP.pose("mother", "creep", T); p.pitch = pitch; p.root = [0, 56 - bob, 4]; p.head = { ...p.head, nod: -4 };   // nod -26 was for pitch 38; at pitch 10-22 it tipped the face up
    p.legs = { L: { hip: 62 - 12 * kk, knee: 100 - 8 * kk }, R: { hip: 50 + 12 * kk, knee: 92 + 8 * kk } };
    const ch = CP.mother({ light: "MK", t: T }), J0 = CP.joints(ch, p, a), fa = CP.faceAt(ch, p, a), mouth = [fa.cheek[0] + 14, (fa.cheek[1] + fa.chin[1]) / 2 + 6];
    const g0 = (S) => J0.Jp["grip" + S], wm = E((u - 0.45) / 0.4), wd = E((u - 0.7) / 0.4), mix2 = (A, B, w) => [A[0] + (B[0] - A[0]) * w, A[1] + (B[1] - A[1]) * w];
    const pr = CP.pose("mother", "creep", T); pr.pitch = pitch; pr.root = p.root; pr.legs = p.legs; pr.head = p.head;   // the same body with the arms at rest: where each rest hand is
    const rest = CP.joints(ch, pr, a).Jp;
    setPx(p, "L", mix2(rest.gripL, mouth, wm), { pose: "open", elbow: 1 }); setPx(p, "R", mix2(rest.gripR, [690, 820], wd), { pose: "palm" });
    return CS.view("bedroom", T, { people: () => person(K, "mother", "creep", "MK", a, { pose: p }) }).svg;
  } });

// ====================================================================== SHOT 18 (L14): kitchenSlit, THE JIG (signature)
const JIG = (K, T, tb, d) => CC.changeling({ x: tb.x + 20, y: tb.y - 630 * 0.92, k: 0.92, pose: "stand", face: "grin", pipes: true, light: "moon", t: T, ...d });
const slit = (K, T, d, extra = {}) => { const tb = CS.view("kitchenSlit", T, {}).at.table; K.face(tb.x + 20, tb.y - 630 * 0.92, 100); return CS.view("kitchenSlit", T, { people: () => JIG(K, T, tb, d), ...extra }).svg; };
push({ id: "18", at: 48.00, end: 52.70, cap: cap(540, 400, 900, "Her baby|stood on the table,|playing the pipes...|and dancing."),
  cam: (u) => { const w = u / 4.7; return { z: 1 + 0.15 * w, cx: 540 + 70 * w, cy: 960 + 40 * w }; },
  fn: (u, x) => slit(x.K, x.t, CC.jigEased(u)) });   // Sol 6: eased legs, hips over the standing foot, landing bob, pumping elbows (CC.jigEased)

// ====================================================================== SHOT 19a / 19b (L15): it sees her; limp in the cradle
push({ id: "19a", at: 52.70, end: 54.35, cap: cap(540, 400, 900, "It saw her.|And went limp|in a blink."),
  cam: () => ({ z: 1.15, cx: 610, cy: 1000 }),
  fn: (u, x) => {
    // Sol 7: on the stop the head SNAPS to the door (3 frames, eased, a 3/4 turn), the kicking foot comes down first (its lift eases to 0 in the same 3 frames), then hold
    const b = CC.jigEased(4.7 + Math.min(u, 0.2)), k = x.K.E((u - 0.2) / 0.1), d = u < 0.2 ? b : { ...b, liftL: b.liftL * (1 - k), liftR: b.liftR * (1 - k), hipDx: b.hipDx * (1 - k), hipDy: b.hipDy * (1 - k), toeL: b.toeL * (1 - k) - 12 * k, toeR: b.toeR * (1 - k) - 12 * k, face: k > 0.3 ? "stare" : "grin", headTurn: k, eyeLook: [k, 0] };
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
// Sol 8: the changeling asleep in the cradle (back, the clipped bonnet + face + collar, front); breathing comes from t
const cradle20 = (K, T) => CS.prop("cradle", 210, 1900, 8.5, { part: "back" }, T) + K.clipY("cl20", 1738, CC.changeling({ x: 210, y: 1900 - 40 * 8.5, k: 0.89, pose: "lie", face: "sleep", light: "moon", t: T })) + CS.prop("cradle", 210, 1900, 8.5, { part: "front" }, T);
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
      opts: { cradle: () => cradle20(K, T) } });
  } });

// ====================================================================== SHOT 21a / 21b (L17): the egg test
const TAPS = [0.15, 1.05, 2.53, 3.71];   // shot u (from 59.56): "Boil", "eggshells", "changeling", "tongue"
const lift21 = (us) => { let l = 25; for (const s of TAPS) { const d = (us - s) * 30; if (d >= 0 && d < 4) l = 25 * (1 - d / 4); else if (d >= 4 && d < 8) l = 25 * ((d - 4) / 4); } return l; };
// the egg rocks 2 deg on each tap (contact frame = 4 frames after the tap word, damped swing for 8 frames)
const rock21 = (us) => { let r = 0; TAPS.forEach((s, i) => { const d = (us - s) * 30 - 4; if (d >= 0 && d < 9) r += (i % 2 ? -1 : 1) * 2 * Math.sin(Math.PI * d / 4.5) * (1 - d / 9); }); return r; };
const EGG = [470, 972, 8.5], EGG_TOP = 937;   // the egg's bottom centre, and the shell top the fingertip touches (egg 4.3 u x 8.5 = 36 px tall)
const s21 = (u, x) => {
  const { K } = x, T = x.t, E = K.E, us = T - 59.56, l = lift21(us), nodW = E((T - 61.97 - 0.3) / 0.4);
  const p = CP.pose("wise", "tap_egg", T); p.head = { ...p.head, yaw: (p.head?.yaw ?? 0) - 30 * nodW, nod: (p.head?.nod ?? 0) + 18 * nodW };
  // Sol 9: the finger LIFTS and TAPS: the grip target is walked (2 passes) until the fingertip itself is on the shell top at l = 0
  // FIX-D2 6: the grip is solved ONCE at the resting height (l = 25, where the walk converges) and then only slides down with the finger (it was re-walked every frame and the elbow oscillated 220 px at each tap)
  const ch = CP.wise({ light: "WW", t: T }); let g = [470, EGG_TOP - 25];
  for (let i = 0; i < 3; i++) { setPx(p, "R", g, { pose: "point", crook: 1 }); const J = CP.joints(ch, p, WISE), tip = J.R.px(J.R.arms.R.tip); g = [g[0] + 470 - tip[0], g[1] + (EGG_TOP - 25) - tip[1]]; }
  g = [g[0], g[1] + 25 - l];
  setPx(p, "R", g, { pose: "point", crook: 1 });
  return K.outView(CSO.halfDoor, {}, {
    behind: () => person(K, "wise", "tap_egg", "WW", WISE, { pose: p }),
    people: () => CS.prop("egg", EGG[0], EGG[1], EGG[2], { rot: rock21(us) }, T),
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
// Sol 10: the plate starts EMPTY; she cracks one egg and sets its halves down (u 1.3, 1.8); then the row fills to 12 (a clip that grows from the middle out, u 1.85-2.1). Steam only once a half is on the fire (u 1.3 -> 2.1).
const row22 = (n, T, f) => { const w = 700 * f, c = PLATE[0]; return n <= 0 ? shells22(0, T) : `<clipPath id="cl22r"><rect x="${(c - w).toFixed(0)}" y="0" width="${(2 * w).toFixed(0)}" height="1920"/></clipPath>` + shells22(0, T) + `<g clip-path="url(#cl22r)">${shells22(12, T)}</g>`; };
push({ id: "22a", at: 63.82, end: 65.94, cap: cap(540, 170, 900, "She set|twelve eggshells|on the fire...|and the open scissors|in the coals."),
  cam: (u) => { const w = u / 2.12; return { z: 1.15 + 0.10 * w, cx: 610 + 30 * w, cy: 900 - 20 * w }; },
  fn: (u, x) => {
    const { K } = x, T = x.t, E = K.E, k = 6.6, a = { x: 760, y: 1452, u: k }, fill = E((u - 1.85) / 0.25);
    const jb = headOf("mother", "IR", CP.pose("mother", "crack_egg", T), { ...a, owner: "probe" }, T), apart = 3 * k * E((u - 0.3) / 0.15);   // hands apart 0 -> 6 u (3 u each)
    const mx = (jb.gripL[0] + jb.gripR[0]) / 2, my = (jb.gripL[1] + jb.gripR[1]) / 2, sg = Math.sign(jb.gripL[0] - jb.gripR[0]) || 1, L0 = [mx + sg * (8 + apart), my], R0 = [mx - sg * (8 + apart), my]   /* Sol 10: the egg sits between the hands (8 px each side), no 45 px gap */, tri = (v) => E(1 - Math.abs(2 * K.clamp(v) - 1));   // out and back
    const to = (p0, p1, s) => [p0[0] + (p1[0] - p0[0]) * s, p0[1] + (p1[1] - p0[1]) * s];
    const R = u >= 0.8 && u < 1.8 ? to(R0, GRID, tri((u - 0.8) / 1.0)) : R0,   /* FIX-D2 6: out-and-back over 1.0 s (was 0.6 s) around the same turning point u 1.3 */ L = u >= 1.6 && u < 2.0 ? to(L0, GRID2, tri((u - 1.6) / 0.4)) : L0;
    const rHalf = u < 1.3, lHalf = u < 1.8;   // each half is let go at the turning point of its hand
    const pose = CP.pose("mother", "crack_egg", T); setPx(pose, "L", L); setPx(pose, "R", R, { elbow: -1 }); pose.head = { ...pose.head, nod: (pose.head?.nod ?? 0) + 20 * E((u - 0.2) / 0.4) };   // head turned down to her hands
    // Sol 11: from u 1.6 (her right hand is free) the scissors are already in it, so the cut to 22b is a new framing, not a new prop
    const body = person(K, "mother", "crack_egg", "IR", a, { pose, held: false, holds: u >= 1.6 ? [{ kind: "scissors", hand: "R", open: 39, rot: -90, hot: 0 }] : [] });
    let hold = "";
    if (u < 0.3) { const q = heldProp({ id: "egg", hand: { grip: [(L[0] + R[0]) / 2, (L[1] + R[1]) / 2], ang: 0 }, by: ["mother-crack_egg.L", "mother-crack_egg.R"], grip: [0, -2.15], k, turn: false }); hold = CS.prop("egg", q.x, q.y, k, {}, T); }
    else { if (lHalf) hold += half(L, k, 0, T); if (rHalf) hold += half(R, k, 180, T);
      if (!rHalf) hold += half(GRID, 9.5, 0, T); if (!lHalf) hold += half(GRID2, 9.5, 0, T); }
    return steamK(CS.view("hearthIron", T, { ...HI, people: () => body, over: () => hold + row22(fill > 0 ? 12 : 0, T, fill) }).svg, E((u - 1.3) / 0.8));
  } });

push({ id: "22b", at: 65.94, end: 67.52, cap: cap(540, 420, 900),
  cam: (u) => { const w = u / 1.58; return { z: 1.65 + 0.10 * w, cx: 640 - 20 * w, cy: 1060 + 10 * w }; },   // Sol 11: closer + lower than 22a (her hands + the coals), a real cut
  fn: (u, x) => {
    const { K } = x, T = x.t, E = K.E, at = CS.view("hearthIron", T, {}).at, C0 = [at.coals.x, at.coals.y], a = { x: 960, y: 1640, u: 6.6, yaw: -80 };
    const kk = E(u / 1.2), p = CP.pose("mother", "lay_in_coals", T, { k: kk }), j0 = headOf("mother", "IR", p, { ...a, owner: "probe" }, T).gripR, w = K.clamp(u / 1.25), rel = u >= 1.25;   // FIX-D2 5: w is linear now (it was eased twice = a 221 px one-frame snap up to the coals); the hand arrives at u 1.25 = the release
    // Sol 12: the hand travels LOW (it dips 70 px below the straight line, well under her chin) and lets go at u 1.25 above the bed; the open scissors then lie in the coals (the view's iron)
    const hd = headOf("mother", "IR", p, { ...a, owner: "probe" }, T).head, lowY = Math.max(j0[1], hd[1] + 190), s1 = E(w / 0.65), s2 = E((w - 0.3) / 0.7), dn = E((u - 1.25) / 0.4);   // the rise starts right after the dip (u 0.5) and is eased once; after the release the hand eases back down over 0.4 s   // low leg first (x toward the coals at lowY, 190 px under the head centre), then up to C0 left of her face
    { const hx = j0[0] + (C0[0] - j0[0]) * s1, hy = (j0[1] + (lowY - j0[1]) * E(w / 0.3)) + (C0[1] - lowY) * s2; setPx(p, "R", [hx + (j0[0] - hx) * 0.5 * dn, hy + (lowY - hy) * 0.5 * dn]); }   // eases half-way back toward the low rest
    // FIX-D2 5: after the release the open scissors LIE in the coals where the hand let go (the held prop's own origin at the hand's C0 pose, read from CP.held; no log)
    let lie = ""; if (rel) { const q = CP.pose("mother", "lay_in_coals", T, { k: 1 }); setPx(q, "R", C0); const sv = globalThis.__PROPLOG; globalThis.__PROPLOG = null;
      const hs = CP.held(CP.mother({ light: "IR", t: T }), q, { ...a, owner: "probe" }, { kind: "scissors", hand: "R", open: 39, rot: -90, hot: 0 }); globalThis.__PROPLOG = sv; const m = /translate\(([-\d.]+),\s*([-\d.]+)\)/.exec(hs); lie = m ? CP.prop("scissors", +m[1], +m[2], a.u, { rot: -90, open: 39, heat: 22, tl: 0 }) : ""; }
    return CS.view("hearthIron", T, { ...HI, ...(rel ? { heat: 22, ironAt: { x: C0[0], y: C0[1] } } : {}), people: () => lie + person(K, "mother", "lay_in_coals", "IR", a, { pose: p, held: false, holds: rel ? [] : [{ kind: "scissors", hand: "R", open: 39, rot: -90, hot: 0 }] }), behind: () => shells22(12, T) }).svg;   // plate behind her (her head must not be crossed)
  } });

// ====================================================================== 22c / 23: the cradle (hoodOpen is passed; hearthCradle must read it, see the report), steam over the shells in every shot (Sol 14)
const STEAM_X = [330, 560, 790], steamC = (T) => steamAt(T, STEAM_X, 1590, 2.2, 1);
push({ id: "22c", at: 67.52, end: 68.25, cap: cap(540, 420, 900), cam: () => ({ z: 1.25, cx: 640, cy: 1100 }),
  fn: (u, x) => {
    const { K } = x, T = x.t, rock = u < 0.6 ? 3 * Math.sin(Math.PI * u / 0.6) : 0;
    return CS.view("hearthCradle", T, { threat: 0.7, candle: 0.3, thread: false, rock, hoodOpen: 8 / 8 * K.E((u - 0.2) / 0.5),   // Sol 13: 0 -> 8 deg, eased, from 0.2 s in
      over: () => steamC(T),
      cradleIn: () => K.clipY("cl22", 1247, CC.changeling({ x: 640, y: 1408 - 40 * 11.5, k: 1.20, pose: "lie", face: "sleep", headTurn: -0.8, light: "fire", t: T })) }).svg;
  } });

// ====================================================================== SHOT 23 (L19): the baby sat up
// Sol 15: starts on 22c's last frame (sleeping face, same height, headTurn -0.8); u 0.15-0.65 the eyes open and the glare grows; Sol 16: from u 0.8 a real sit-up over 1.3 s:
// the hands push on the rim first (crouch 1 -> 0), the torso pivots up from the hips (the whole figure turns about the hips, an arc), the head lags (turns back) and then leads.
push({ id: "23", at: 68.25, end: 70.91, cap: cap(540, 330, 900, "The baby sat up."),
  cam: (u, x) => { const w = x.K.E(u / 2.66); return { z: 1 + 0.15 * w, cx: 540 + 60 * w, cy: 960 - 100 * w }; },
  fn: (u, x) => {
    const { K } = x, T = x.t, E = K.E, wk = E((u - 0.15) / 0.5), r = K.clamp((u - 0.8) / 1.3), w = E(r), Y = 948 + (695 - 948) * w, HIP = [640, 1330];
    const al = 16 * Math.sin(Math.PI * w) * (1 - 0.25 * w), sn = (v) => Math.sin(Math.PI * K.clamp(v));
    const hr = -16 * sn(r / 0.6) + 9 * sn((r - 0.45) / 0.55), cr = 1 - E((u - 0.8) / 0.45) * 0.0 - E((r - 0.15) / 0.7);   // head lag then lead; the hands let go of the rim over r 0.15-0.85
    const hx = HIP[0] - (Y - HIP[1]) * Math.sin(al * Math.PI / 180), hy = HIP[1] + (Y - HIP[1]) * Math.cos(al * Math.PI / 180);
    K.face(hx, hy, 125);
    const up = u >= 0.65, cc = CC.changeling({ x: 640, y: Y, k: 1.20, pose: "sit_up", face: up ? "stare" : "sleep", wake: up ? 0 : wk, crouch: Math.max(0, cr), headTurn: -0.8 * (1 - E((u - 0.15) / 0.6)), headRot: hr, eyeLook: [0.3, 0.7], light: "fire", t: T });
    return CS.view("hearthCradle", T, { threat: 0.7, candle: 0.5, thread: false, hoodOpen: 1, over: () => steamC(T),
      cradleIn: () => K.clipY("cl23", 1247, `<g transform="rotate(${al.toFixed(2)} ${HIP[0]} ${HIP[1]})">${cc}</g>`) }).svg;
  } });

// ====================================================================== SHOT 24a / 24b (L20): the changeling talks and cackles
// Sol 18: the mouth follows the voice (L20 words json): each word = syllable pulses (vowel groups of the word, a word-hashed height 0.55-1), laugh bursts (uneven) between and after the words
// shake the shoulders (each side its own phase), clutch the hands and tip the head back; non-repeating. Sol 19: the last 0.3 s the laugh closes to a grin (24b's last frame = shot 25's first).
const BURSTS = [[72.38, 0.34, 0.7], [73.43, 0.46, 1], [74.52, 0.2, 0.55], [74.72, 0.16, 0.6], [75.02, 0.3, 0.8], [75.83, 0.62, 1]];   // [start, length, strength] T (1x): the pauses and the end
const hsh = (i) => { const q = Math.sin(i * 127.1 + 311.7) * 43758.5453; return q - Math.floor(q); };
const sylls = (w) => Math.max(1, (w.toLowerCase().replace(/[^a-z]/g, "").replace(/e$/, "").match(/[aeiouy]+/g) || []).length);
const burst = (T) => { let b = 0; for (const [s0, d, a] of BURSTS) if (T >= s0 && T < s0 + d) b = Math.max(b, a * Math.sin(Math.PI * (T - s0) / d) ** 0.7); return b; };
const talkAt = (K, T) => {
  if (T >= 75.83) { const q = (T - 75.83) / 0.19; return 0.55 + 0.45 * Math.abs(Math.sin(q * 5.3 + 0.4)) * (1 - 0.3 * Math.sin(q * 11)); }   // the laugh itself: open wide, uneven
  let v = 0;
  K.LINE.L20.words.forEach(([wd, s0, s1], i) => { const a = s0 + 0.12, b = Math.min(s1 + 0.1, s0 + 0.12 + 0.16 * sylls(wd) + 0.2), n = sylls(wd); if (T >= a && T < b) { const q = (T - a) / (b - a) * n, f = q - Math.floor(q); v = Math.max(v, (0.55 + 0.45 * hsh(i * 3 + Math.floor(q))) * Math.sin(Math.PI * f) ** 0.8); } });
  return Math.max(v, 0.35 * burst(T) * (0.6 + 0.4 * Math.sin(T * 31)));
};
const s24 = (u, x) => {
  const { K } = x, T = x.t, us = T - 70.91, look = T < 73.89 ? [-0.5, 0] : [0, 0], b = burst(T), end = K.E((T - 76.02) / 0.26);   // end 0 -> 1 over the last 0.3 s
  const sh = [(0.5 + 0.5 * Math.sin(T * 47 + 0.7)) * 9 * b, (0.5 + 0.5 * Math.sin(T * 41 + 2.4)) * 9 * b];
  K.face(540, 935, 150);
  const tip = (0.25 + 0.75 * b) * (1 - end), grin = end > 0.55;
  const cc = CC.changeling({ x: 540, y: 935, k: 1.5, pose: "sit_up", light: "fire", t: T, eyeLook: look, face: end > 0 ? "grin" : "cackle", eyes: end > 0 && end < 0.85 ? "cackle" : undefined, tip, shake: 0, neck: true, shoulderDy: sh, clutch: 0.35 + 0.6 * b, curl: 0.3 + 0.6 * b, talk: end > 0 ? talkAt(K, T) * (1 - end) : talkAt(K, T) });
  return CS.view("cradleNight", T, { light: "IR", threat: 0.7, fire: 0.15, thread: false, fingers: 0, cradleIn: () => K.clipY("cl24", 1730, cc) }).svg;
};
push({ id: "24a", at: 70.91, end: 73.89, fn: s24, cap: cap(540, 330, 900, "Fifteen hundred years|I've been in this world...|and I never saw|a brewery of eggshells!"),
  cam: (u) => { const w = u / 2.98; return { z: 1.50 + 0.10 * w, cx: 540, cy: 935 - 10 * w }; } });
push({ id: "24b", at: 73.89, end: 76.32, fn: s24, cap: cap(540, 300, 900),
  cam: (u) => { const w = u / 2.43; return { z: 2.00 + 0.10 * w, cx: 540, cy: 935 - 5 * w }; } });
