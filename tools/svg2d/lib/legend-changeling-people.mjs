// The Changeling: the two people (the mother, the wise woman), PORTED from the Erlking rig (legend-erlking-people.mjs, EP) the Adze way (legend-adze-people.mjs, AP): the
// same projected 3D skeleton (figure space, yaw / pitch / twist / bend / side, arms solved by 2D IK to targets, legs FK), painted shapes (flat fill + ONE hand-cut shade
// crescent + tone patches + swelling ink + a painted rim light), almond-eye faces, simple mitten hands (thumb + 3 slit lobes, no knuckles, no nails), cloth. Prefix CP.
// New cast from DESIGN-BRIEF.md section C + Sol refs 4 (iron) and 5 (step). Colours: LK.M only (legend-changeling-look.mjs) after LK.mood(threat), set by the board;
// the wise woman's few colours Sol did not give a key for (black cloak, plum lining, clouded eye, grey hair) are mixes of LK.M keys + INK (see wwPal()).
// Deterministic: hash() seeds only (time comes in as t; the tremble is sin of t).
//
// USAGE
//   import * as CP from "./legend-changeling-people.mjs";     CP.resetIds() once per frame (after LK.mood(...));
//   const mo = CP.mother({ light, lampSide, t });  const ww = CP.wise({ light, t });        // ch = { name, prop, o }
//   svg = CP.drawFigure(ch, pose, at)    at = { x, y, u, k, yaw, rot, owner, on }: x, y = the ground point under the figure (sitting: the floor under the seat), u = px per u
//        (1 u = 1 cm; mother 164 u = 6.4 heads of 25.6 u, wise woman 144 u = 6 heads of 24 u standing straight, she stoops to ~128) OR k = px per head height, yaw deg (0 = faces the
//        camera, +90 = faces screen-right, 180 = back), rot = deg the whole figure turns on screen, owner = log name, on = floor surface id for the feet log.
//        pose = CP.pose(who, name, t, o) | CP.stand(t, o, who) | your own table: { root [X,Y,Z] u (pelvis; figure space Y up, X = the figure's LEFT = screen right at yaw 0, Z forward),
//        pitch, bend, side, twist (deg), head { yaw, tilt, nod }, legs { L|R: { hip, knee, splay, foot } } deg, hands { L|R: { at [X,Y,Z] u: where the GRIP lands | px [x,y] screen
//        target, pose "open"|"palm"|"grip"|"hold"|"point"|"pinch", ang, elbow 1|-1, holds, wrap 1 (apron-wrapped hand), crook 1 (the wise woman's crooked index), hide } }, expr, blink,
//        talk, breath, t, seated, airFeet, hold { kind, hand, rot, open, hot, heat, tl }, at: { yaw, rot } the staging hint the named pose carries (your `at` wins) }.
//   o (factory): light "NF"|"MK"|"MO"|"WW"|"FH"|"IR"|"DS" (rim + tint of the state; the board sets LK.mood(LK.STATE[light]) itself; IR adds the hard red cheek + chin patch Sol paints),
//        lampSide +1|-1 (light on screen-right | left; defaults per state), t.
//   EXPR (pose.expr): { open 0..1 (lids), brow (-1 anger .. +1 fear/worry, inner ends up; mother default .25), smile, look, lookY, talk 0..1, part (mouth open 0..2), shut, scream,
//        glint 0..1, tear }.
// POSES (CP.POSE_NAMES; CP.pose(who, name, t, o); always alive: breath from t, blinks from t unless o.noBlink; o.expr merges; o.at merges into the staging hint)
//   mother: stand, sit_mend (chair by the fire, both hands in the lap with the sock: hold sock), reach_up (R hand overhead unhooking the scissors; o.k 0..1 = how high), doze (seated,
//        head nodding: o.nod 0..1), run (to the cradle, yaw 75 = toward screen right; o.k 0..1 stride phase), lean_cradle (bent over, R hand down), hang_scissors (both hands up at hood
//        height, the scissors on the hook between them), window_look (3/4 back, R hand on the sill, sill 100 u), bed_sit_up (sitting up in bed, legs under the blanket), creep (crouched,
//        eye to a gap, R hand on the edge), crack_egg (hands at bowl height, 92-96 u), lay_in_coals (kneels at the hearth, R arm forward low, o.k 0..1), fallen_back (sits on the hearth
//        step 26 u high, leans back, R arm out holding the scissors with an apron-wrapped hand: hold scissors, hot), lunge (steps forward, arm out; hold scissors), stand_shaking (arm out,
//        o.tremble u (default 1.2) of hand shake from sin(t)), open_door (pull, 3/4 back, R hand on the handle at 104 u), hand_down (see CP.handDown: only the sleeve + hand), tie_thread
//        (both hands at chest height, pinch; the thread is the line between CP.joints(...).Jp.gripL / gripR).
//   wise: stand, lean_halfdoor (both forearms on the half-door edge: CP.LEAN_DOOR_Y u above the ground; CP.doorEdgeY(at) -> px), tap_egg (R crooked index down onto an egg at o.egg [X,Y,Z] u,
//        default [-8, 76, 34]).
// PROPS (hung from the hand grip by contacts.mjs heldProp, logged): CP.held(ch, pose, at, { kind: "sock"|"scissors", hand, rot, open deg 39, hot 0|1, heat step, tl seconds, grip }) -> svg; a pose's `hold` field gives
//   the default kind / hand / rot (CP.held(ch, pose, at) alone is enough). CP.prop(kind, x, y, k, o) draws one at its grip point. scissors: 23 u long, blades toward -y at rot 0 (rot -90 =
//   blades point screen-left), cold iron grey (LK.M.ironCold) or red-hot (hot 1: LK.M.ironHot + core facet + glow); sock: 18 u, darning needle with red thread.
// CP.handDown(o) -> svg: the mother's forearm + hand reaching down into frame from the top edge (Sol ref 5): o { x, y (px: the contact point = the hand grip), k (px per u, default 9), from
//   [x, y] (px where the sleeve leaves the frame, default straight above at y - 700), light, rot0 }. moss sleeve + scalloped cream cuff with 4 eyelets + the hand open, no knuckles.
// 4 DEC FIX ROUND (Fable items 8-12): mother head 0.9 wide:high, neck ~0.27 head, sloped shoulders (<= 1.3 heads), smooth hair cap + centre parting + round low bun, round-almond eyes (iris 40 %), thin lifting brows,
//   ONE even 4.5 px outline at every scale (CP inkScale), IR light = one hard crescent patch (about 15 % of the face); shawl = a crossed soft triangle in Sol's olive (M.shawlO / M.shawlOS when the look module has them,
//   else the two sampled hex in shawlCol()); near sleeves come out from UNDER the shawl. hands: { o: [out, up, fwd] } METRES from the shoulder (out positive) is a new target form next to `at` / `px`.
//   EXPR oh 1 = a small round "o" mouth. POSE fallen_back = "seated on the hob" (alias seated_hob; pose.bell 1 = ONE skirt bell lap -> ankle, the apron to the shin; pelvis 46 u up = a hob 40 u high; scissors
//   arm o [0.10, -0.10, 0.45], free palm on the hob o [0.25, -0.45, 0]). lean_cradle nod 35 (R palm on the hood rim, L on the thigh); window_look palm flat on the sill (grip y 102.5 for a 100 u sill);
//   wise lean_halfdoor = forearms crossed on the door edge (lighter sleeves, mitten hands). CP.handDown({}) = the I10 numbers in FRAME PX, halved 4 Dec M-CP (sleeve top x 820-950, cuff centre 704,852, cuff 100 x 36, hand 250 px long, tip 540,1060;
//   every one an option: cuff, tip, top, cuffW, cuffLen, light); x / y / k / from are no longer read. CP.baby: faceTurn [tx, ty] -1..1 (3/4 turn, up = negative ty), reachTo [x, y] px (the hand centre meets it;
//   the arm is 50 u from the chin edge of the swaddle), look now moves the pupil 2.7 u; CP.pillow({ x0, y0, x1, y1 }) = the folded blanket (default x 18-271, y 1280-1452). CP.dog: growl re-drawn (collie, body 80 cm,
//   shoulder 50, head low + level, 4 teeth, 9 fur tufts shoulder -> mid-back), eyes 4 % of the head with a white crescent on the front side, same hackle rule for cower.
// 4 DEC M-CP (SHOT-SPEC M8 / M9 + FABLE 12): mother pose `bed_lie` (on her back in the box bed, torso 84 deg back, head on a bolster, face up in profile, eyes shut, legs flat under the quilt: the BOARD draws bolster + quilt; at yaw 88,
//   root y 12 u = the mattress top, pelvis x = the figure x, head 61 u left of it at u 1.9; hands "palm" on the quilt line). CP.held(ch, pose, at, { kind: "scissors", heat: 30, tl }) = the CS.ironState(heat, tl) ladder
//   (shot 30: heat 30, tl = seconds in the shot: red-hot -> dull (0.75 s) -> cold grey (1.5 s), glow + core facet fade with state.hot); without `heat` the old hot 0|1. Pose field head.down 0..1 (lean_cradle sets 1) = the face tipped DOWN:
//   a hair dome shows the top of the head, ONE cheek below its edge on the side away from the nose; pose.neckShort u = the head sits that much lower on the neck (fallen_back / seated_hob 5). seated_hob: apron = a narrow panel over the lap
//   (red skirt shows under + beside it) hanging over the knees to mid-shin; pitch -16. handDown defaults halved (see above).
// 4 DEC H-I9I10 (hero frames I9 / I10 vs Sol refs 4 / 5): EXACT API THE BOARD USES.
//   I9: mother pose "seated_hob" (alias fallen_back) is now a DEDICATED DRAWN figure (hobMother; the skeleton rig draws only her head): facing screen-LEFT, red skirt bell over the seat edge to the ankles, cream scalloped apron
//        with eyelet flowers over the lap, two shoes + stockings, olive shawl crossed over both shoulders (needle + red thread), short neck, scissors arm out, free hand on the seat. Measured from ref 4 at 6.8 px per u.
//        const ch = CP.mother({ light: "IR", t }), p = CP.pose("mother", "seated_hob", t, { reach, seat, wrist, tremble }), a = { x, y, u: 6.8, owner };
//        svg = CP.drawFigure(ch, p, a) + CP.held(ch, p, a);      at.x = the HIP x (the seat), at.y = the FLOOR under the feet, u = px per u (6.8 = ref 4: head ~ 200 px).
//        pose options: reach 0..1.2 (0 = scissors hand back at the lap, 1 = Sol's reach: wrist 28 u from the shoulder, 1.2 = a little more; default 1; animate this), wrist [x, y] (u, figure space, y down from the floor; overrides reach),
//        seat u = the stone seat's height (default 47.3 = ref 4; the hearthIron hob is 38), tremble u of hand shake from sin(t). Scissors: CP.held(...) takes the usual { heat, tl, hot } overrides; the hand is BARE (as ref 4).
//        Expression via o.expr as for every pose (default scared: wide eyes, lifted brows, small "o"). Combined board: x 960, y 1470, u 6.8, po { seat: 38 }; changeling k = ccK(6.8) * 1.2 at x 170, y 1160.
//        armcheck WARNs ARM_SHORT on both arms (1.3 head heights, limit 1.9): the arms are drawn foreshortened as in ref 4 on purpose.
//   I10: CP.pillow({ x0: 18, y0: 1290, x1: 285, y1: 1490 }) + CP.baby({ x: 262, y: 1252, k: 3.3, rot: -90, headRot: 42, wrap: "loose", reach: 1, reachTo: [526, 1098], armW: 1.25, handS: 1.05, collar: false, bw: 0.67, bl: 0.67,
//        bx: -30, stripeY: 141, armS: [-6, 52], faceTurn: [1, -0.9], eyes: "open", look: [0.9, -1], bonnet: false, light: "dawn", t })  + CP.handDown({ light: "DS", top: [845, 955], cuff: [735, 722], cuffW: 100, cuffLen: 38,
//        tip: [572, 1124], slim: 0.7 }). New baby options: bw / bl = bundle width / length scale (0.67 = Sol's flat swaddle), bx = bundle offset across (model x, px / k), stripeY = the blue stripe's start along the bundle, headRot = deg the
//        head turns on its own (net head tilt = rot + headRot), armS [x, y] model = the arm's shoulder, armW = arm thickness scale, handS = hand scale, collar false = no collar roll under a bare head.
//        handDown new option slim (default 0.8) = hand width scale; the sleeve enters the top edge at x 845-955 (110 px) and reaches the cuff at (735, 722); the touch point (baby's hand meets the fingers) is about (545, 1110).
// ANCHORS: CP.joints(ch, pose, at) -> { J, Jp, R } (px joints: pelvis head neck chest waist shoulderL/R elbowL/R wristL/R gripL/R kneeL/R ankleL/R hipL/R), CP.anchors, CP.project, CP.faceAt.
// LOGS: every arm logArm, every hand logHand, every head logHead (limbs.mjs), standing feet logFoot, held props logProp (contacts.mjs): armcheck / handcheck / contactcheck see them.
import * as LK from "./legend-changeling-look.mjs";
import { ironState } from "./legend-changeling-sets.mjs";   // M9: the iron glow ladder for the held scissors
import { headPath, talkMouth, resetIds as resetLegend } from "./legend.mjs";
import { logArm, logHand, logHead } from "./limbs.mjs";
import { heldProp, logFoot } from "./contacts.mjs";

const { M, INK, hash, mix, lerp } = LK;
const D2R = Math.PI / 180, f = (v) => Math.round(v * 100) / 100, cl = (v, a, b) => Math.min(b, Math.max(a, v));
let UID = 0, IS = 1;   // IS: ink scale of the figure being drawn (bodies 1.0 u, faces 0.8 u), pinned to 2.2 px (far) .. 8 px (close-up) on screen
const inkScale = (ku) => 4.5 / ku;   // 4 Dec fix 8: ONE even outline of 4.5 px on screen at every scale (sets and creature use 4-5 px)
const uid = (p) => `cp${p}${UID++}`;
export function resetIds() { UID = 0; resetLegend(); }
export const hashSeed = hash;
export { hash };
const PAL = { get warm() { return M.fire; }, get rim() { return M.moonRim; } };   // fallbacks for paint() when the light state gives none
const eyeWc = () => mix(M.apron, M.mSkin, 0.35);
const mouthIn = () => mix(M.mHairS, M.petticoat, 0.45);
// the wise woman's colours: Sol gave no key, so each is a mix of LK.M keys / INK, near the brief's hex (cloak #1e1a2a, lining #5a2a4a, skin #d0a888, clouded eye #c8d0d8, berries #c8302a)
const wwPal = () => ({ cloak: mix(INK, M.wallS, 0.16), cloakS: INK, lining: mix(mix(M.petticoat, M.bodice, 0.6), M.mHair, 0.2), skin: mix(mix(M.mSkin, M.mSkinS, 0.42), M.apronS, 0.14), skinS: mix(M.mSkinS, INK, 0.12),
  cloud: mix(M.frostG, M.mSkinS, 0.18), hair: mix(M.frostG, INK, 0.38), berry: M.thread, leaf: M.shawlS, boot: mix(INK, M.mHairS, 0.3) });

// ---- figures (u = cm; Y up from the ground; torso levels [Y, half width, half depth, forward shift in profile])
const FIG = {
  mother: { hh: 25.6, rx: 11.6, ry: 12.8, chin: 1.02, ear: 2.2, headY: 151.2, shY: 122.5, shX: 12.4, nu: 9.5, neckS: 4.5, hipY: 84, hipX: 7.5, thigh: 38, shin: 39, ankle: 7, foot: 22, ua: 30, fa: 25.5, hand: 16,   // 4 Dec fix 8: head 0.9 wide:high, neck 0.3 head (nu = the neck base sits 4 u above the shoulder joints), sloped shoulders
    torso: [[126, 12, 8, 0], [116, 12.8, 9.2, 1.5], [103, 10.4, 8, 0.5], [87, 14.4, 9.6, -1]], armW: [6.2, 5.6, 4.5], legW: [10, 8, 6.4], neckW: 9.6 },
  wise: { hh: 24, rx: 9.6, ry: 12, chin: 1.0, ear: 2.4, headY: 132, shY: 114, hipY: 77, shX: 12, hipX: 7, thigh: 34, shin: 36, ankle: 7, foot: 20, ua: 25, fa: 22, hand: 15,
    torso: [[117, 12.6, 8, 0], [104, 13, 9.4, 1], [91, 11, 8, 0.5], [79, 13.6, 9, -1]], armW: [6.6, 5.8, 4.6], legW: [9, 7.4, 6], neckW: 6 },
};
export const SETS = Object.fromEntries(Object.entries(FIG).map(([k, v]) => [k, { ...v, head: v.headY / v.hh, H: v.headY + v.ry }]));
export const LEAN_DOOR_Y = 98;   // u above the ground: the half-door's top edge the wise woman leans her forearms on (lean_halfdoor)
// ---- small 2D geometry (local u, y down)
const add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]], mul = (a, s) => [a[0] * s, a[1] * s], len = (a) => Math.hypot(a[0], a[1]);
const unit = (a) => { const m = len(a) || 1; return [a[0] / m, a[1] / m]; }, perp = (a) => [-a[1], a[0]], lp = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const rot2 = (p, deg) => { const a = deg * D2R, c = Math.cos(a), s = Math.sin(a); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };
const P = (p) => `${f(p[0] ?? p.x)},${f(p[1] ?? p.y)}`;
// closed Catmull-Rom -> cubic path through the points (organic, hand-cut)
function smooth(pts, closed = true, tk = 0.5) {
  const n = pts.length, g = (i) => { const q = pts[closed ? (i + n) % n : cl(i, 0, n - 1)]; return [q[0] ?? q.x, q[1] ?? q.y]; };
  let d = `M${P(g(0))}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) { const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2); const c1 = add(p1, mul(sub(p2, p0), tk / 3)), c2 = sub(p2, mul(sub(p3, p1), tk / 3)); d += ` C${P(c1)} ${P(c2)} ${P(p2)}`; }
  return d + (closed ? " Z" : "");
}
const bbox = (pts) => { const xs = pts.map((p) => p[0] ?? p.x), ys = pts.map((p) => p[1] ?? p.y); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
const wobP = (pts, seed, amp = 0.35, per = 7) => LK.wob(pts.map((p) => ({ x: p[0], y: p[1] })), seed, amp * 0.35, per).map((p) => [p.x, p.y]);   // 4 Dec fix 8: calmer hand-cut wobble
const inkD = (d, w) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${f(w)}" stroke-linejoin="round" stroke-linecap="round"/>`;   // 4 Dec fix 8: one smooth even stroke (no dashed second halo, no swelling)
const line = (a, b, w, col, op = 1, cap = "round") => `<path d="M${P(a)} L${P(b)}" stroke="${col}" stroke-width="${f(w)}" stroke-linecap="${cap}" fill="none" opacity="${op}"/>`;
const qline = (a, c, b, w, col, op = 1) => `<path d="M${P(a)} Q${P(c)} ${P(b)}" stroke="${col}" stroke-width="${f(w)}" stroke-linecap="round" fill="none" opacity="${op}"/>`;

// THE PAINTED SHAPE: flat fill, one hand-cut shade crescent on the moon side (shape minus a copy shifted toward the lamp), tone patches, dabs,
// warm lamp light on the lamp side, a moon rim, swelling ink. L = light ctx { side: +1 lamp on screen-right, warm 0..1, rim 0..1 }.
function paint(pts, col, colS, L, o = {}) {
  const seed = o.seed ?? 1, w = o.wob === false ? pts : wobP(pts, seed, o.amp ?? 0.35, o.per ?? 7), d = smooth(w), b = bbox(w), bw = b[2] - b[0], bh = b[3] - b[1], id = uid("c");
  const sx = (o.shX ?? 0.2) * bw * L.side, sy = (o.shY ?? -0.07) * bh;
  let s = `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${colS}"/><g clip-path="url(#${id})">`;
  s += `<path d="${d}" fill="${col}" transform="translate(${f(sx)},${f(sy)})"/>`;
  if (o.tones !== false) s += LK.patches(b, o.tones ?? [mix(col, PAL.warm, 0.18), mix(col, colS, 0.55), mix(col, PAL.rim, 0.16)], seed * 3 + 1, 3, o.pa ?? 0.28);
  if (o.dabs) s += LK.dabs(b, o.dabs, seed * 7 + 2, o.dabCols ?? [mix(col, colS, 0.6), mix(col, PAL.warm, 0.25)], o.dabLen ?? Math.max(2, bw * 0.12), o.dabW ?? 0.9, 0.45);
  if (o.extra) s += o.extra;
  if (L.warm > 0 && o.warm !== false) s += `<ellipse cx="${f(L.side > 0 ? b[2] : b[0])}" cy="${f(b[3] - bh * 0.15)}" rx="${f(bw * 0.55)}" ry="${f(bh * 0.5)}" fill="${L.tint ?? PAL.warm}" opacity="${f(0.32 * L.warm)}" style="mix-blend-mode:screen"/>`;
  if (L.rim > 0 && o.rim !== false) { const rid = uid("r"), x0 = L.side > 0 ? b[0] - 2 : b[0] + bw * 0.62; s += `<clipPath id="${rid}"><rect x="${f(x0)}" y="${f(b[1] - 2)}" width="${f(bw * 0.38 + 2)}" height="${f(bh + 4)}"/></clipPath><g clip-path="url(#${rid})"><path d="${d}" fill="none" stroke="${L.rimCol ?? PAL.rim}" stroke-width="2" opacity="${f(0.9 * L.rim)}"/></g>`; }
  s += `</g>` + (o.ink === false ? "" : inkD(d, (o.inkW ?? 1) * IS, seed));
  return s;
}
// a tapered round-capped tube a -> b (limb segment), points for paint()
function tube(a, b, wa, wb) {
  const u = unit(sub(b, a)), nn = perp(u), pts = [], ang0 = Math.atan2(nn[1], nn[0]);
  for (let i = 0; i <= 6; i++) { const t = ang0 - Math.PI * i / 6; pts.push(add(b, [Math.cos(t) * wb / 2, Math.sin(t) * wb / 2])); }
  for (let i = 0; i <= 6; i++) { const t = ang0 + Math.PI - Math.PI * i / 6; pts.push(add(a, [Math.cos(t) * wa / 2, Math.sin(t) * wa / 2])); }
  return pts;
}
// one continuous tapered limb along a polyline (shoulder -> elbow -> wrist): both sides offset, a capped miter at each bend, round ends
function limbPts(pts, ws) {
  const n = pts.length, L = [], Rr = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], u = unit(sub(b, a)), nn = perp(u);
    let m = 1; if (i > 0 && i < n - 1) { const u1 = unit(sub(pts[i], pts[i - 1])), u2 = unit(sub(pts[i + 1], pts[i])); m = Math.min(1.35, 1 / Math.max(0.3, Math.sqrt((1 + u1[0] * u2[0] + u1[1] * u2[1]) / 2))); }
    if (i > 0 && i < n - 1) {   // 4 Dec Sol P2 fix 1: a bend is ROUND on its outer side (an arc of the limb's own radius), never a miter point; the inner side keeps the clamped miter
      const u1 = unit(sub(pts[i], pts[i - 1])), u2 = unit(sub(pts[i + 1], pts[i])), cz = u1[0] * u2[1] - u1[1] * u2[0], n1 = perp(u1), n2 = perp(u2), r = ws[i] / 2;
      if (Math.abs(cz) > 0.02) {
        const a1 = Math.atan2(n1[1], n1[0]); let da = Math.atan2(n2[1], n2[0]) - a1; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
        const arc = (sg) => Array.from({ length: 5 }, (_, q) => { const t = a1 + da * q / 4; return add(pts[i], [Math.cos(t) * r * sg, Math.sin(t) * r * sg]); });
        const mi = (sg) => add(pts[i], mul(nn, r * m * sg));
        if (cz < 0) { L.push(...arc(1)); Rr.push(mi(-1)); } else { L.push(mi(1)); Rr.push(...arc(-1)); }
        continue;
      }
    }
    L.push(add(pts[i], mul(nn, ws[i] / 2 * m))); Rr.push(add(pts[i], mul(nn, -ws[i] / 2 * m)));
  }
  const cap = (c, u, w, from) => { const out = [], a0 = Math.atan2(u[1], u[0]); for (let k = 1; k < 4; k++) { const t = a0 + from + Math.PI * k / 4; out.push(add(c, [Math.cos(t) * w / 2, Math.sin(t) * w / 2])); } return out; };
  const uE = unit(sub(pts[n - 1], pts[n - 2])), uS = unit(sub(pts[1], pts[0]));
  return [...L, ...cap(pts[n - 1], uE, ws[n - 1], Math.PI / 2 * -1 + Math.PI), ...Rr.reverse(), ...cap(pts[0], uS, ws[0], Math.PI / 2)].map((p, i, arr) => p);
}
// 2D two-bone IK: shoulder S, target W, lengths a, b -> { E, W, reach }; pick chooses between the two elbows
function ik(S, T, a, b, pick) {
  let v = sub(T, S), d = len(v); if (d < 1e-6) { v = [0, 1]; d = 1; }
  const u = mul(v, 1 / d), dd = cl(d, Math.abs(a - b) + 0.01, a + b - 0.02), x = (a * a - b * b + dd * dd) / (2 * dd), h = Math.sqrt(Math.max(0, a * a - x * x));
  const base = add(S, mul(u, x)), e1 = add(base, mul(perp(u), h)), e2 = sub(base, mul(perp(u), h)), W = add(S, mul(u, dd));
  return { E: pick(e1, W) >= pick(e2, W) ? e1 : e2, W, reach: d <= a + b - 0.02 };
}


// ---- light per state: { side (+1 light on screen-right), warm (tint alpha), rim, rimCol, tint, red (IR: hard red cheek + chin patch) }
const lightOf = (o) => {
  const T = { NF: [1, 0.85, 0.8, M.fireGlow, M.fire], MK: [-1, 0, 1, M.moonRim, M.moon], MO: [-1, 0.2, 0.5, M.frostG, M.spill], WW: [1, 0.15, 0.5, M.frostG, M.spill], FH: [-1, 0, 0.8, M.moonRim, M.moon],
    IR: [-1, 0.9, 1, M.ironGlow, M.ironGlow], DS: [-1, 0.7, 0.6, M.frost, M.spill] }[o.light ?? "NF"] ?? [1, 0.85, 0.8, M.fireGlow, M.fire];
  return { side: o.lampSide ?? T[0], warm: T[1], rim: T[2], rimCol: T[3], tint: T[4], red: o.light === "IR" ? 1 : 0, ...(o.lit ?? {}) };
};
// =====================================================================================================================================================
// THE RIG: skeleton in figure space, projected; arms solved in 2D (local u, y down) to their targets; legs FK
const proj = (p, th) => [p[0] * Math.cos(th) + p[2] * Math.sin(th), -p[1], p[2] * Math.cos(th) - p[0] * Math.sin(th)];
function rig(ch, pose, at) {
  const F = FIG[ch.name], th = (at.yaw ?? 0) * D2R, tw = th + (pose.twist ?? 0) * D2R, ku = at.u ?? (at.k ?? F.hh * 3) / F.hh, t = pose.t ?? ch.o?.t ?? 0;
  const face = Math.abs(Math.sin(th)) < 0.25 ? 0 : Math.sign(Math.sin(th)), back = Math.cos(th) < -0.25;
  const pitch = (pose.pitch ?? 0) * D2R, bend = (pose.bend ?? 0) * D2R, side = (pose.side ?? 0) * D2R, Ls = F.shY - F.hipY, br = (pose.breath ?? 0.5 + 0.5 * Math.sin(t * Math.PI * 2 / 3.2)) * 0.8;
  const root = pose.root ?? [0, F.hipY, 0];
  // spine integration (2 u steps)
  const spine = (h) => { let p = [root[0], root[1], root[2]]; const st = 2, nS = Math.ceil(Math.abs(h) / st); for (let i = 0; i < nS; i++) { const hh = (i + 0.5) * st * Math.sign(h), a = pitch * (hh < 15 ? 0.55 + 0.45 * hh / 15 : 1) + bend * cl((hh - 15) / (Ls - 15), 0, 1), sd = side * cl(hh / Ls, 0, 1), dl = Math.min(st, Math.abs(h) - i * st) * Math.sign(h); p = [p[0] - Math.sin(sd) * dl, p[1] + Math.cos(a) * Math.cos(sd) * dl, p[2] + Math.sin(a) * Math.cos(sd) * dl]; } return p; };
  const yawAt = (h) => lerp(th, tw, cl((h - 10) / (Ls - 10), 0, 1));
  const pj = (p3, h = 0) => proj(p3, yawAt(h));
  const levels = F.torso.map(([Y, Wd, Dp, fw], i) => {
    const h = Y - F.hipY, c3 = spine(h), y = yawAt(h), c = proj(c3, y), c2 = proj(spine(h + 2), y), u = unit(sub(c2, c)), w = Math.hypot(Wd * Math.cos(y), Dp * Math.sin(y)) * (i === 1 ? 1 + br * 0.02 : 1);
    return { c: add(c, [fw * Math.sin(y), 0]), u, w, h };
  });
  const lat = (h, x) => { const p = spine(h), y = yawAt(h); return [p[0] + x * Math.cos(y - th) * 0 + x, p[1], p[2]]; };
  const neck3 = spine(Ls + 1.5 + (F.nu ?? 0) + br * 0.4), a_h = (pitch + bend) * 0.35, nod = (pose.head?.nod ?? 0);
  const hUp = F.headY - F.shY - 1.5 - (F.nu ?? 0) - (pose.neckShort ?? F.neckS ?? 0), headC3 = [neck3[0], neck3[1] + Math.cos(a_h) * hUp, neck3[2] + Math.sin(a_h) * hUp];   // pose.neckShort u: the head sits that much lower on the neck (a nodded head hides the neck)
  const headC = proj(headC3, tw), neckB = proj(neck3, tw);
  const fy = tw + (pose.head?.yaw ?? 0) * D2R, fyc = fy;
  const fx = cl(Math.sin(fyc), -0.82, 0.82), hback = Math.cos(fyc) < -0.3, fsg = Math.sign(Math.sin(fyc)) || 0;
  const tilt = (pose.head?.tilt ?? 0) + (nod - (pitch + bend) / D2R * 0.25) * fsg * Math.min(1, Math.abs(Math.sin(fyc)) * 1.3) + (pose.side ?? 0) * 0.6;
  const sh = (sd) => { const p = spine(Ls), x = sd === "L" ? F.shX : -F.shX; return proj([p[0] + x, p[1] - 0.5, p[2] - 0.8], tw); };
  const hip = (sd) => { const x = sd === "L" ? F.hipX : -F.hipX; return [root[0] + x, root[1], root[2]]; };
  const legs = {};
  for (const S of ["L", "R"]) {
    const g = pose.legs?.[S] ?? {}, hp = (g.hip ?? 0) * D2R, kn = (g.knee ?? 0) * D2R, sp = (g.splay ?? 0) * D2R * (S === "L" ? 1 : -1), H3 = hip(S);
    const K3 = [H3[0] + Math.sin(sp) * F.thigh, H3[1] - Math.cos(hp) * Math.cos(sp) * F.thigh, H3[2] + Math.sin(hp) * Math.cos(sp) * F.thigh];
    const sa = hp - kn, A3 = [K3[0] + Math.sin(sp) * 0.4 * F.shin, K3[1] - Math.cos(sa) * F.shin, K3[2] + Math.sin(sa) * F.shin];
    const fp = (g.foot ?? 0) * D2R, fr = (dz, dy) => [A3[0], A3[1] + dy * Math.cos(fp) + dz * Math.sin(fp), A3[2] + dz * Math.cos(fp) - dy * Math.sin(fp)];
    const heel3 = fr(-0.22 * F.foot, -F.ankle), toe3 = fr(0.74 * F.foot, -F.ankle + 1.2), ball3 = fr(0.5 * F.foot, -F.ankle);
    legs[S] = { H: proj(H3, th), K: proj(K3, th), A: proj(A3, th), heel: proj(heel3, th), toe: proj(toe3, th), ball: proj(ball3, th), sole3: [lerp(heel3[0], ball3[0], 0.5), heel3[1], lerp(heel3[2], ball3[2], 0.5)] };
  }
  const R = { ch, F, pose, at, ku, th, tw, face, back, levels, neckB, headC, fx, hback, tilt, fsg, t, legs, shL: sh("L"), shR: sh("R"), hipL: legs.L.H, hipR: legs.R.H, spine, pj, yawAt, arms: {} };
  R.mid = levels[1].c; R.chest3 = spine(Ls - 12); R.pelvis = proj(root, th);
  R.px = (p) => { const a = (at.rot ?? 0) * D2R, c = Math.cos(a), s = Math.sin(a); return [(at.x ?? 0) + (p[0] * c - p[1] * s) * ku, (at.y ?? 0) + (p[0] * s + p[1] * c) * ku]; };
  R.loc = (q) => { const a = -(at.rot ?? 0) * D2R, c = Math.cos(a), s = Math.sin(a), x = (q[0] - (at.x ?? 0)) / ku, y = (q[1] - (at.y ?? 0)) / ku; return [x * c - y * s, x * s + y * c]; };
  R.depthOf = (S) => (S === "L" ? -1 : 1) * Math.sin(tw);   // > 0: that side is nearer the camera
  return R;
}
// hand geometry per pose (units of the open hand length L): tip, grip distance from the wrist
const HP = { open: { tip: 1, grip: 0.5 }, palm: { tip: 1, grip: 0.45 }, grip: { tip: 0.8, grip: 0.42 }, hold: { tip: 0.8, grip: 0.42 }, point: { tip: 1.05, grip: 0.42 }, pinch: { tip: 0.85, grip: 0.7 } };
// solve one arm: target T (local u) is where the GRIP lands (h.wrist: T is the wrist). Elbows hang low and toward the back.
function solveArm(R, S, T, h = {}) {
  const F = R.F, Sh = S === "L" ? R.shL : R.shR, pose = h.pose ?? "open", Lh = F.hand * (HP[pose]?.grip ?? 0.5), bendH = (h.ang ?? 0);
  const outw = Math.sign(Sh[0] - R.mid[0]) || 0;
  const pick = h.elbow ? (e, W) => h.elbow * ((e[0] - Sh[0]) * (W[1] - Sh[1]) - (e[1] - Sh[1]) * (W[0] - Sh[0])) : (e) => e[1] - R.face * e[0] * 0.8 + outw * e[0] * (R.face ? 0.15 : 0.6);
  let W = T, sol = null; const FA = F.fa * (h.fore ?? 1);   // h.fore (0.3-1, opt-in, default 1): the forearm points away from the camera, so it is drawn shorter (foreshortened)
  for (let i = 0; i < (h.wrist ? 1 : 6); i++) { sol = ik(Sh, W, F.ua, FA, pick); if (h.wrist) break; const dir = rot2(unit(sub(sol.W, sol.E)), bendH); W = sub(T, mul(dir, Lh)); }
  sol = ik(Sh, W, F.ua, FA, pick);
  const dir = rot2(unit(sub(sol.W, sol.E)), bendH), ang = Math.atan2(dir[0], -dir[1]) / D2R;
  return { S: Sh, E: sol.E, W: sol.W, dir, ang, pose, grip: add(sol.W, mul(dir, Lh)), tip: add(sol.W, mul(dir, F.hand * (HP[pose]?.tip ?? 1))), reach: sol.reach, h, side: S };
}
// default targets and figure-space targets -> local
function armTarget(R, S, h) {
  if (h.px) return R.loc(h.px);
  if (h.at) return R.pj(h.at, 40);
  if (h.o) { const Ls = R.F.shY - R.F.hipY, p = R.spine(Ls), sg = S === "L" ? 1 : -1;   // o: [out, up, fwd] in METRES from the shoulder (out positive = away from the body centre); the grip lands there (4 Dec fix 9)
    return R.pj([p[0] + sg * (R.F.shX + h.o[0] * 100), p[1] - 0.5 + h.o[1] * 100, p[2] - 0.8 + h.o[2] * 100], 40); }
  const Sh = S === "L" ? R.shL : R.shR, F = R.F;   // hanging, a little forward
  return add(Sh, [R.face * 3 + (Sh[0] - R.mid[0]) * 0.15, (F.ua + F.fa) * 0.93 + F.hand * 0.5]);
}
function arms(R) {
  for (const S of ["L", "R"]) { const h = R.pose.hands?.[S] ?? {}; if (h.hide) continue; R.arms[S] = solveArm(R, S, armTarget(R, S, h), h); }
  return R.arms;
}

// ---- logs (screen px)
function logArmHand(R, A, o = {}) {
  const F = R.F, owner = `${R.at.owner ?? R.ch.name}.${A.side}`, k = R.ku, hh = F.hh * k, px = R.px;
  const e = logArm({ owner, shoulder: px(A.S), elbow: px(A.E), wrist: px(A.W), k: 1, headH: hh, headW: F.rx * 2 * k, handLen: F.hand * k, sleeveW: F.armW[0] * k, cuff: px(A.W), glove: px(A.W), midX: px(R.mid)[0], side: Math.abs(Math.sin(R.tw)) > 0.8, holding: o.holding ?? A.h.holds });
  if (e && o.under) e.under = true;
  logHand({ owner, wrist: px(A.W), tip: px(A.tip), grip: px(A.grip), pose: A.pose, k: 1, headH: hh, holds: A.h.holds, touch: A.h.touch ? { id: A.h.touch, at: px(A.grip) } : undefined });
}
function logHeadOf(R) {
  const k = R.ku, px = R.px, F = R.F, jaw = add(R.headC, rot2([0, F.ry * 0.8], R.tilt));
  logHead({ owner: R.at.owner ?? R.ch.name, head: px(R.headC), rot: (R.at.rot ?? 0) + R.tilt, headH: F.hh * k, headW: F.rx * 2 * k, jaw: px(jaw), neckTop: px(jaw), neckBase: px(R.neckB), k: 1, view: R.hback ? "back" : Math.abs(R.fx) > 0.6 ? "side" : "front", hidden: false });
}
function eyeE(x, y, w, h, look, lookY, open, dir, iris, o = {}) {
  h *= Math.max(0.08, open);
  const id = uid("e"), shape = `M${f(x - w * dir)},${f(y + h * 0.1)} Q${f(x - w * 0.25 * dir)},${f(y - h * 1.05)} ${f(x + w * dir)},${f(y - h * 0.25)} Q${f(x + w * 0.2 * dir)},${f(y + h * 0.75)} ${f(x - w * dir)},${f(y + h * 0.1)} Z`;
  if (o.shut) return `<path d="M${f(x - w * dir)},${f(y - 0.2)} Q${f(x)},${f(y + 1.6)} ${f(x + w * dir)},${f(y - 0.6)}" stroke="${INK}" stroke-width="1.1" fill="none" stroke-linecap="round"/>${o.noTick ? "" : `<path d="M${f(x + w * dir)},${f(y - 0.8)} l${f(1.4 * dir)},-0.9 M${f(x + w * dir)},${f(y + 0.2)} l${f(1.4 * dir)},0.7" stroke="${INK}" stroke-width="0.55" fill="none" stroke-linecap="round"/>`}`;
  if (open < 0.25) return `<path d="M${f(x - w * dir)},${f(y)} Q${f(x)},${f(y + 1)} ${f(x + w * dir)},${f(y - 0.3)}" stroke="${INK}" stroke-width="0.9" fill="none" stroke-linecap="round"/>`;
  const ir = o.irisR ?? Math.min(w * (o.irisK ?? 0.5), 3.4), ix = x + look * w * 0.42, iy = y - h * 0.12 + lookY * h * 0.25, g = o.glint ?? 1;
  let s = `<clipPath id="${id}"><path d="${shape}"/></clipPath><path d="${shape}" fill="${eyeWc()}"/><g clip-path="url(#${id})"><circle cx="${f(ix)}" cy="${f(iy)}" r="${f(ir)}" fill="${iris}"/><circle cx="${f(ix)}" cy="${f(iy)}" r="${f(ir * (o.pupil ?? 0.45))}" fill="${INK}"/>`;
  if (g > 0.01) s += `<circle cx="${f(ix + ir * 0.35)}" cy="${f(iy - ir * 0.38)}" r="${f(ir * 0.3)}" fill="${o.glintCol ?? M.lace}" opacity="${f(g)}"/>`;
  if ((o.glint2 ?? 0) > 0.01) s += `<circle cx="${f(ix - ir * 0.32)}" cy="${f(iy + ir * 0.34)}" r="${f(ir * 0.15)}" fill="${M.lace}" opacity="${f(o.glint2)}"/>`;
  s += `</g>`;
  s += `<path d="M${f(x - w * dir)},${f(y + h * 0.1)} Q${f(x - w * 0.25 * dir)},${f(y - h * 1.05)} ${f(x + w * dir)},${f(y - h * 0.25)}${o.flick === false ? "" : ` l${f(1.0 * dir)},-0.8`}" stroke="${INK}" stroke-width="${f(0.8 * IS)}" fill="none" stroke-linecap="round"/>`;
  if (o.lower) s += `<path d="M${f(x - w * 0.8 * dir)},${f(y + h * 0.35)} Q${f(x + w * 0.1 * dir)},${f(y + h * 0.75)} ${f(x + w * 0.85 * dir)},${f(y - h * 0.1)}" stroke="${o.lower}" stroke-width="0.45" fill="none" opacity="0.9"/>`;
  for (let i = 0; i < (o.lash ?? 0); i++) { const u = (i + 0.5) / (o.lash), px = x - w * dir + 2 * w * dir * u, py = y - h * (0.6 - 0.9 * (u - 0.5) ** 2) - 0.2, ll = o.lashLen ?? 1.2; s += `<path d="M${f(px)},${f(py)} l${f((u - 0.5) * 0.8 * dir)},${f(-ll)}" stroke="${M.mHairS}" stroke-width="0.4" stroke-linecap="round"/>`; }
  return s;
}
function headBase(R, sk, skS, Lt, o = {}) {
  const F = R.F, fx = R.fx, hx = fx * 2, d = headPath(hx, 0, F.rx, F.ry, fx, F.chin), id = uid("h"), sd = Lt.side;
  let s = "";
  if (Math.abs(fx) <= 0.25 && !R.hback) [-1, 1].forEach((sg) => { const ex = sg * (F.rx - 0.4), e = F.ear ?? 2.6; s += `<path d="M${f(ex)},-2.6 q${f(sg * e * 1.5)},-0.4 ${f(sg * e * 1.3)},${f(e * 1.9)} q${f(-sg * 0.2)},${f(e * 1.3)} ${f(-sg * e * 1.1)},${f(e * 1.2)} Z" fill="${sk}" stroke="${INK}" stroke-width="0.8"/><path d="M${f(ex + sg * e * 0.7)},-0.6 q${f(sg * 0.5)},${f(e)} ${f(-sg * 0.1)},${f(e * 1.5)}" stroke="${skS}" stroke-width="0.6" fill="none"/>`; });
  if (Math.abs(fx) > 0.25 && !R.hback) { const ex = hx - fx * F.rx * 0.93; s += `<path d="M${f(ex)},${f(-3)} q${f(-fx * 4.2)},-0.4 ${f(-fx * 3.6)},5 q${f(fx * 0.6)},3.4 ${f(fx * 3.6)},2.8 Z" fill="${sk}" stroke="${INK}" stroke-width="0.8"/><path d="M${f(ex - fx * 1.6)},-0.6 q${f(-fx * 1.2)},0.8 ${f(-fx * 0.6)},2.6" stroke="${skS}" stroke-width="0.6" fill="none"/>`; }
  s += `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${skS}"/><g clip-path="url(#${id})"><path d="${d}" fill="${sk}" transform="translate(${f(2.6 * sd)},-0.8)"/>`;
  if (Lt.warm > 0 && !o.cold) s += `<ellipse cx="${f(sd * F.rx)}" cy="${f(F.ry * 0.4)}" rx="${f(F.rx * 0.6)}" ry="${f(F.ry * 0.8)}" fill="${Lt.tint ?? PAL.warm}" opacity="${f(0.3 * Lt.warm * (Lt.red ? 0.3 : 1))}" style="mix-blend-mode:screen"/>`;
  if (Lt.red && !o.noRed) { const mk = uid("hm"), w = F.rx * 0.3, rid2 = uid("hg"); s += `<clipPath id="${rid2}"><rect x="${f(-F.rx * 1.6)}" y="${f(1.2)}" width="${f(F.rx * 3.2)}" height="${f(F.ry * 1.2)}"/></clipPath><mask id="${mk}" maskUnits="userSpaceOnUse" x="-60" y="-60" width="120" height="120"><rect x="-60" y="-60" width="120" height="120" fill="#fff"/><path d="${d}" fill="#000" transform="translate(${f(-sd * w)},${f(-w * 0.35)})"/></mask><g clip-path="url(#${rid2})"><path d="${d}" fill="${M.ironGlow}" opacity="0.92" mask="url(#${mk})"/></g>`; }   // ONE hard patch on the cheek and jaw edge toward the iron (4 Dec fix 8): a crescent, about 15 % of the face, no soft red wash
  if (!o.noRim) { const rid = uid("hr"), x0 = sd > 0 ? -F.rx - 3 : F.rx * 0.45; s += `<clipPath id="${rid}"><rect x="${f(x0)}" y="${f(-F.ry * 1.4)}" width="${f(F.rx * 0.55 + 3)}" height="${f(F.ry * 2.6)}"/></clipPath><g clip-path="url(#${rid})"><path d="${d}" fill="none" stroke="${(Lt.rimCol ?? PAL.rim)}" stroke-width="2" opacity="${f(0.9 * Lt.rim)}"/></g>`; }
  s += `</g>`;
  return { s, d, id, hx, ex: hx + fx * 4.5 };
}
function brows(ex, y, brow, w, col, fx) {   // brow > 0 fear (inner ends up), < 0 anger (inner down)
  const bi = brow * 1.7, bo = brow < 0 ? -brow * 0.5 : 0;
  return `<path d="M${f(ex - 7.2)},${f(y + bo)} Q${f(ex - 4.6)},${f(y - 1.3)} ${f(ex - 1.9)},${f(y + 0.3 - bi)}" stroke="${col}" stroke-width="${f(w)}" fill="none" stroke-linecap="round"/><path d="M${f(ex + 1.9)},${f(y + 0.3 - bi)} Q${f(ex + 4.6)},${f(y - 1.3)} ${f(ex + 7.2)},${f(y + bo)}" stroke="${col}" stroke-width="${f(w)}" fill="none" stroke-linecap="round"/>`;
}
// one solid tapered brow per eye: thick at the inner end, thin at the outer; brow > 0 fear (inner up), < 0 anger (inner down)
function solidBrows(ex, y, brow, col, th = 1) {
  const bi = brow * 1.8, bo = brow < 0 ? -brow * 0.5 : 0, a1 = 1.1 * th, a2 = 0.9 * th;
  return [-1, 1].map((sg) => { const xi = ex + sg * 1.8, xo = ex + sg * 7.4, yi = y + 0.3 - bi, yo = y + bo + 0.4, xm = ex + sg * 4.6, ym = y - 1.3;
    return `<path d="M${f(xi)},${f(yi - a1)} Q${f(xm)},${f(ym - a1 * 0.9)} ${f(xo)},${f(yo - 0.2)} Q${f(xm)},${f(ym + 0.6 * th)} ${f(xi)},${f(yi + a2)} Z" fill="${col}" stroke="${INK}" stroke-width="0.35" stroke-linejoin="round"/>`; }).join("");
}
const nose = (ex, fx, col) => `<path d="M${f(ex + fx * 1.6)},0.4 q${f(fx * 1.6)},2.4 ${f(-fx * 0.4 + 0.3)},3.6" stroke="${col}" stroke-width="0.85" fill="none" stroke-linecap="round"/>` + (Math.abs(fx) < 0.5 ? `<path d="M${f(ex - 1.3)},4.6 q1.3,0.9 2.6,0" stroke="${col}" stroke-width="0.6" fill="none" stroke-linecap="round"/>` : "");
function mouthE(mx, my, w, E, lipCol, inCol) {
  if (E.scream) return `<path d="M${f(mx - 3.5)},${f(my - 0.6)} Q${f(mx)},${f(my - 3)} ${f(mx + 3.5)},${f(my - 0.6)} Q${f(mx + 3.4)},${f(my + 4.6)} ${f(mx)},${f(my + 5)} Q${f(mx - 3.4)},${f(my + 4.6)} ${f(mx - 3.5)},${f(my - 0.6)} Z" fill="${inCol}" stroke="${INK}" stroke-width="0.7"/><path d="M${f(mx - 2.2)},${f(my - 1.3)} Q${f(mx)},${f(my - 1.9)} ${f(mx + 2.2)},${f(my - 1.3)} L${f(mx + 1.8)},${f(my - 0.4)} Q${f(mx)},${f(my - 0.8)} ${f(mx - 1.8)},${f(my - 0.4)} Z" fill="${M.apron}"/>`;
  if (E.laugh) return `<path d="M${f(mx - w)},${f(my - 0.4)} Q${f(mx)},${f(my - 0.2)} ${f(mx + w)},${f(my - 0.8)} Q${f(mx)},${f(my + 4.2)} ${f(mx - w)},${f(my - 0.4)} Z" fill="${inCol}" stroke="${INK}" stroke-width="0.6"/><path d="M${f(mx - w * 0.7)},${f(my - 0.2)} L${f(mx + w * 0.7)},${f(my - 0.5)} L${f(mx + w * 0.5)},${f(my + 0.6)} L${f(mx - w * 0.5)},${f(my + 0.8)} Z" fill="${M.apron}"/>`;
  if (E.oh) return `<ellipse cx="${f(mx)}" cy="${f(my + 0.5)}" rx="${f(w * 0.5)}" ry="${f(w * 0.66)}" fill="${inCol}" stroke="${lipCol}" stroke-width="0.6"/><path d="M${f(mx - w * 0.45)},${f(my - 0.2)} Q${f(mx)},${f(my - 1.0)} ${f(mx + w * 0.45)},${f(my - 0.2)}" stroke="${lipCol}" stroke-width="0.5" fill="none" stroke-linecap="round"/>`;   // a small round "o" (4 Dec fix 9)
  const talk = E.talk ?? 0;
  if (talk > 0.12) return talkMouth(mx, my, w, talk, inCol) + `<path d="M${f(mx - w)},${f(my)} Q${f(mx)},${f(my - 0.6)} ${f(mx + w)},${f(my)}" stroke="${lipCol}" stroke-width="0.7" fill="none"/>`;
  const sm = E.smile ?? 0, part = E.part ?? 0;
  if (part > 0.05) return `<path d="M${f(mx - w * 0.85)},${f(my - sm)} Q${f(mx)},${f(my - 0.5)} ${f(mx + w * 0.85)},${f(my - sm)} Q${f(mx)},${f(my + part * 1.2 + Math.max(0, sm) * 0.8)} ${f(mx - w * 0.85)},${f(my - sm)} Z" fill="${inCol}" stroke="${lipCol}" stroke-width="0.6"/>`;
  return `<path d="M${f(mx - w)},${f(my - sm * 1.2)} Q${f(mx)},${f(my + sm * 1.6 + 0.2)} ${f(mx + w)},${f(my - sm * 1.2 - 0.2)}" stroke="${lipCol}" stroke-width="0.95" fill="none" stroke-linecap="round"/>`;
}
// standard eyes pair with the expression
function eyesE(R, ex, ey, w, h, iris, E, extra = {}) {
  const fx = R.fx, open = (E.open ?? 1) * (1 - (R.pose.blink ?? 0)), look = E.look ?? fx * 0.6, lookY = E.lookY ?? 0;
  const o = { shut: E.shut, glint: E.glint ?? 1, pupil: (E.pupil ?? 0.45), lash: extra.noLash ? 0 : E.lash ?? 0, lashLen: E.lashLen, lower: extra.noLash ? undefined : E.lower, glintCol: E.glintCol, irisK: extra.irisK, irisR: extra.irisR, flick: extra.flick, noTick: extra.noLash }, ir = mix(iris, INK, 0.35), z = extra.z ?? 1.15;
  return eyeE(ex - 4.4, ey, w * z * (fx < -0.3 ? 0.82 : 1), h * z, look, lookY, open, -1, ir, o) + eyeE(ex + 4.4, ey, w * z * (fx > 0.3 ? 0.82 : 1), h * z, look, lookY, open, 1, ir, o);
}

// =====================================================================================================================================================
// HANDS: simple mitten shapes in hand space (wrist 0,0, fingers to -y), L = open length; th = thumb side (+1 / -1). Open hand = thumb lobe + 4 finger lobes (3 slits), NO knuckles / nails.
function handSvg(A, L, col, colS, Lt, o = {}) {
  const pose = A.pose, th = o.thumb ?? 1, X = (q) => add(A.W, rot2([q[0] * L * th * (o.slim ?? 1), q[1] * L], A.ang)), seed = o.seed ?? 3;
  const pp = { seed, amp: 0.12, per: 3, tones: false, inkW: 1, shX: 0.16, rimW: 1.2 };
  let s = "";
  const fist = pose === "grip" || pose === "hold" || pose === "point" || pose === "pinch";
  const slit = (x, y0, y1, a) => line(X([x, y0]), X([x + 0.01, y1]), 0.45, mix(colS, INK, 0.4), a);
  if (!fist) {
    const sp = pose === "palm" ? 1.25 : 1;
    s += paint([[0.16, -0.22], [0.34 * sp, -0.42 * sp], [0.4 * sp, -0.56 * sp], [0.3 * sp, -0.58 * sp], [0.16, -0.46]].map(X), col, colS, Lt, pp);
    s += paint([[-0.22, 0], [-0.26, -0.42], [-0.25, -0.82], [-0.14, -0.98], [0.04, -1.0], [0.19, -0.9], [0.25, -0.55], [0.22, 0]].map(X), col, colS, Lt, pp);
    s += slit(-0.12, -0.62, -0.92, 0.7) + slit(0.0, -0.6, -0.95, 0.8) + slit(0.12, -0.58, -0.88, 0.7);
  } else {
    s += paint([[-0.24, 0], [-0.28, -0.38], [-0.26, -0.66], [-0.1, -0.76], [0.12, -0.76], [0.27, -0.66], [0.29, -0.36], [0.24, 0]].map(X), col, colS, Lt, pp);
    if (pose === "point") s += o.crook
      ? paint([[0.04, -0.62], [0.05, -0.86], [0.17, -1.04], [0.36, -1.12], [0.41, -1.02], [0.3, -0.94], [0.26, -0.82], [0.27, -0.62]].map(X), col, colS, Lt, pp)   // ONE bend, the wrong way (sideways, toward the thumb)
      : paint([[0.1, -0.62], [0.12, -1.04], [0.24, -1.06], [0.27, -0.64]].map(X), col, colS, Lt, pp);
    if (!o.mitten) [[-0.18, -0.6], [-0.03, -0.62], [0.12, -0.6]].forEach((q) => { if (pose === "point" && q[0] > 0) return; s += qline(X(q), X([q[0] + 0.07, q[1] - 0.12]), X([q[0] + 0.15, q[1]]), 0.45, mix(colS, INK, 0.5), 0.85); });
    s += paint([[0.24, -0.16], [0.3, -0.36], [0.12, -0.5], [-0.06, -0.48], [0.02, -0.38], [0.2, -0.3]].map(X), col, colS, Lt, { ...pp, seed: seed + 5 });   // the thumb across the front
  }
  if (o.wrap) {   // the mother's apron round the wrist and heel of the hand (the hot iron's handles): ONE fold, at most 1.3 hand widths wide (4 Dec fix 9)
    const ws = typeof o.wrap === "number" ? o.wrap : 1, XW = (q) => X([q[0] * ws, -0.1 + (q[1] + 0.1) * ws]);   // Sol P3 item 5: a number scales the fold (grows while she wraps)
    s += paint([[-0.3, 0.2], [-0.33, -0.08], [-0.28, -0.3], [0.02, -0.36], [0.3, -0.26], [0.34, -0.06], [0.3, 0.2]].map(XW), M.apron, M.apronS, Lt, { ...pp, amp: 0.2, seed: seed + 11 });
    s += qline(XW([-0.3, -0.16]), XW([0, -0.02]), XW([0.32, -0.2]), 0.5, M.apronS, 0.9);
  }
  return s;
}
function handOf(R, A, Lt, far) {
  const dk = (c) => (far ? mix(c, INK, 0.25) : c), thumb = (A.side === "R" ? 1 : -1) * (R.face || 1) * (A.h.flip ? -1 : 1);
  return handSvg(A, R.F.hand, dk(R.S.sk), dk(R.S.skS), Lt, { thumb, seed: 95 + (A.side === "L" ? 0 : 2), wrap: A.h.wrap, crook: A.h.crook });
}

// =====================================================================================================================================================
// SKIN, HEADS (head space: centre 0,0, y down, u)
function skinOf(R) {
  if (R.ch.name === "wise") { const X = R.X; return { sk: X.skin, skS: X.skinS, lip: mix(X.skinS, M.petticoat, 0.25) }; }
  return { sk: M.mSkin, skS: M.mSkinS, lip: mix(M.mSkinS, M.petticoat, 0.4) };
}
const dotsAt = (list, ex, fx, col, r = 0.5, rx = 10) => list.map(([dx, dy]) => (Math.abs(ex + dx * 0.85 - fx * 2) > rx * (0.82 - 0.25 * Math.abs(fx)) ? "" : `<circle cx="${f(ex + dx * 0.85)}" cy="${f(dy)}" r="${r}" fill="${col}"/>`)).join("");
function motherHead(R, E, Lt) {
  // 4 Dec fix 8 (Fable, ref 4): round head, smooth cap of hair with a centre parting + a round low bun (0.45 head), hairline curving round the forehead, round-almond eyes with white,
  // a dark iris 40 % of the eye, thin lifting brows
  const F = R.F, fx = R.fx, S = R.S, hair = M.mHair, hairS = M.mHairS, hx = fx * 2, side = fx >= 0 ? -1 : 1, rx = F.rx, ry = F.ry, bunR = F.hh * 0.45 / 2;
  const kx = R.hback ? 0 : side * rx * (0.35 + 0.75 * Math.abs(fx)) + hx * 0.4, ky = R.hback ? 3 : 5;
  const knot = () => paint(ring([kx, ky], bunR, 14), hair, hairS, Lt, { seed: 251, wob: false, tones: [mix(hair, M.fire, 0.15)], pa: 0.3, inkW: 0.9, extra: qline([kx - bunR * 0.6, ky + bunR * 0.25], [kx, ky - bunR * 0.5], [kx + bunR * 0.55, ky + bunR * 0.3], 0.5, hairS, 0.8) });
  const flow = (sg) => qline([hx + 0.4, -ry * 1.2], [hx + sg * rx * 1.0, -ry * 0.95], [hx + sg * rx * 1.02 - sg * fx * 1.5, 2], 0.5, hairS, 0.45) + qline([hx + 0.2, -ry * 1.1], [hx + sg * rx * 0.62, -ry * 0.92], [hx + sg * rx * 0.86 - sg * fx * 1.2, -4], 0.45, hairS, 0.35);
  const cap = [[hx - rx * 1.06 - fx * 1.5, -0.6], [hx - rx * 1.17 - fx * 1.5, -6.4], [hx - rx * 0.72, -ry * 1.14], [hx + 0.5, -ry * 1.24], [hx + rx * 0.78, -ry * 1.12], [hx + rx * 1.14, -6.4], [hx + rx * 1.05, -0.6],
    [hx + rx * 0.94, -1.4], [hx + rx * 0.9, -5], [hx + rx * 0.7, -8.2], [hx + 3.6, -10.2], [hx + 0.4, -10.9], [hx - 3.6, -10.1], [hx - rx * 0.72, -8], [hx - rx * 0.9, -4.8], [hx - rx * 0.94, -1.4]];
  const part = qline([hx + 0.4, -ry * 1.22], [hx + 0.5, -ry * 0.95], [hx + 0.4, -10.8], 0.55, hairS, 0.95);
  if (R.hback) return paint([[-rx * 1.0, 5], [-rx * 1.08, -7], [-rx * 0.7, -ry * 1.08], [0.5, -ry * 1.17], [rx * 0.76, -ry * 1.08], [rx * 1.08, -7], [rx * 1.0, 5], [rx * 0.55, 10.5], [0, 12], [-rx * 0.55, 10.5]], hair, hairS, Lt, { seed: 253, extra: flow(-1) + flow(1) + part, tones: [mix(hair, M.fire, 0.15)], inkW: 1 }) + knot();
  let s = knot();
  const hb = headBase(R, S.sk, S.skS, Lt); s += hb.s;
  const ex = hb.ex, ey = -1.2;
  s += `<ellipse cx="${f(ex - 4.6)}" cy="${f(ey + 4.4)}" rx="3" ry="1.3" fill="${M.mTired}" opacity="0.3"/><ellipse cx="${f(ex + 4.6)}" cy="${f(ey + 4.4)}" rx="3" ry="1.3" fill="${M.mTired}" opacity="0.3"/>`;   // tired patch under each eye
  s += dotsAt([[-8.2, 4.4], [-6.6, 6.6], [-3.8, 5.6], [8.2, 4.4], [6.6, 6.6], [3.8, 5.6], [0.4, 3.6]], ex, fx, M.mFreckle, 0.55, rx);   // 7 freckles
  s += eyesE(R, ex, ey, 3.1, 3.6, mix(M.eye, M.mHairS, 0.2), E, { flick: false, z: 1.1, irisK: 0.44 });
  const bw = E.brow ?? 0.25;
  s += solidBrows(ex, ey - 5.6, bw < 0 ? bw : 0.55 + 0.9 * bw, mix(hairS, INK, 0.2), 0.5);
  s += nose(ex, fx, S.skS);
  s += mouthE(ex * 0.85, 8.6, 2.4, E, S.lip, mouthIn());
  s += paint(cap, hair, hairS, Lt, { seed: 255, amp: 0.2, per: 4, tones: [mix(hair, M.fire, 0.12), mix(hair, hairS, 0.5)], pa: 0.22, inkW: 1, shX: 0.18, extra: flow(-1) + flow(1) + part });
  return s;
}
function puffShape(cx, cy, r, seed) { return Array.from({ length: 11 }, (_, i) => { const a = Math.PI * 2 * i / 11, rr = r * (i % 2 ? 0.88 : 1.06) * (1 + 0.06 * (hash(seed + i) - 0.5)); return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]; }); }
function cloudEye(x, y, w, h, dir, X, shut) {
  if (shut) return eyeE(x, y, w, h, 0, 0, 1, dir, M.eye, { shut: true });
  const shape = `M${f(x - w * dir)},${f(y + h * 0.1)} Q${f(x - w * 0.25 * dir)},${f(y - h * 1.05)} ${f(x + w * dir)},${f(y - h * 0.25)} Q${f(x + w * 0.2 * dir)},${f(y + h * 0.75)} ${f(x - w * dir)},${f(y + h * 0.1)} Z`;
  return `<path d="${shape}" fill="${X.cloud}" stroke="${INK}" stroke-width="${f(0.8 * IS)}"/><circle cx="${f(x)}" cy="${f(y - h * 0.1)}" r="${f(w * 0.46)}" fill="${mix(X.cloud, INK, 0.12)}" opacity="0.7"/><circle cx="${f(x - w * 0.12 * dir)}" cy="${f(y - h * 0.12)}" r="${f(w * 0.17)}" fill="${mix(X.cloud, INK, 0.4)}"/>`;
}
function wiseHead(R, E, Lt) {
  const F = R.F, fx = R.fx, S = R.S, X = R.X, hx = fx * 2, rx = F.rx, ry = F.ry;
  const hoodPts = [[hx - rx * 1.5, 9], [hx - rx * 1.58, -4], [hx - rx * 1.24, -ry * 1.24], [hx - 1, -ry * 1.82], [hx + rx * 1.24, -ry * 1.24], [hx + rx * 1.58, -4], [hx + rx * 1.5, 9], [hx + rx * 0.9, 17], [hx - rx * 0.9, 17]];
  let s = paint(hoodPts, X.cloak, X.cloakS, Lt, { seed: 301, amp: 0.3, tones: [mix(X.cloak, M.wallS, 0.25)], inkW: 1.1 });
  if (!R.hback) s += paint([[hx - rx * 1.2, 7], [hx - rx * 1.26, -4], [hx - rx * 1.0, -ry * 1.1], [hx, -ry * 1.4], [hx + rx * 1.0, -ry * 1.1], [hx + rx * 1.26, -4], [hx + rx * 1.2, 7], [hx, 14]], X.lining, mix(X.lining, INK, 0.4), Lt, { seed: 302, tones: false, inkW: 0.6, rim: false });
  if (R.hback) return s + qline([hx, -ry * 1.7], [hx + 1.2, -4], [hx, 14], 0.6, X.cloakS, 0.7);
  const hb = headBase(R, S.sk, S.skS, Lt); s += hb.s;
  const ex = hb.ex, ey = -1.0, shut = E.shut;
  s += `<path d="M${f(ex - 8)},${f(ey + 3.5)} Q${f(ex - 6)},${f(ey + 9)} ${f(ex - 3)},${f(ey + 11)} Q${f(ex - 7)},${f(ey + 8)} ${f(ex - 8)},${f(ey + 3.5)} Z M${f(ex + 8)},${f(ey + 3.5)} Q${f(ex + 6)},${f(ey + 9)} ${f(ex + 3)},${f(ey + 11)} Q${f(ex + 7)},${f(ey + 8)} ${f(ex + 8)},${f(ey + 3.5)} Z" fill="${S.skS}" opacity="0.3"/>`;   // sunken cheeks
  const open = (E.open ?? 1) * (1 - (R.pose.blink ?? 0)), sw = fx < -0.3 ? 0.82 : 1, sw2 = fx > 0.3 ? 0.82 : 1;
  s += eyeE(ex - 4.4, ey, 3.0 * 1.1 * sw, 2.3 * 1.1, E.look ?? fx * 0.6, E.lookY ?? 0, open, -1, mix(M.eye, INK, 0.3), { shut, glint: 0.8, flick: false, irisK: 0.62, pupil: 0.4 });   // R eye: the sharp one
  s += open < 0.25 ? eyeE(ex + 4.4, ey, 3.0, 2.3, 0, 0, 0, 1, M.eye, {}) : cloudEye(ex + 4.4, ey, 3.0 * 1.1 * sw2, 2.3 * 1.1, 1, X, shut);   // L eye: clouded, pale, no pupil
  s += solidBrows(ex, ey - 4.6, E.brow ?? 0, X.hair);
  [[-8.6, -7.4, -4.4, -7.8], [-5.8, -9.4, 5.4, -9.6]].forEach(([a, b, c, d], i) => { s += qline([ex + a, b], [ex + (a + c) / 2, b - 1.1], [ex + c, d], 0.5, mix(S.skS, INK, 0.35), 0.85); });   // forehead lines 2
  s += qline([ex - 5.4, ey + 4.2], [ex - 6.2, ey + 7.6], [ex - 4.2, ey + 11.6], 0.55, mix(S.skS, INK, 0.3), 0.9) + qline([ex + 5.4, ey + 4.2], [ex + 6.2, ey + 7.6], [ex + 4.2, ey + 11.6], 0.55, mix(S.skS, INK, 0.3), 0.9);   // the two long folds nose-to-mouth
  s += qline([ex - 3.6, ey + 3.6], [ex - 1.4, ey + 4.6], [ex + 0.4, ey + 3.9], 0.45, mix(S.skS, INK, 0.3), 0.8);   // under-eye line (5th)
  s += nose(ex, fx, mix(S.skS, INK, 0.2)) + `<path d="M${f(ex + fx * 2.9)},3.4 q${f(fx * 1.4 + 0.6)},1.6 ${f(-0.4)},2.2" stroke="${mix(S.skS, INK, 0.3)}" stroke-width="0.7" fill="none" stroke-linecap="round"/>`;   // hooked tip
  s += mouthE(ex * 0.85, 9.2, 2.1, { ...E, smile: (E.smile ?? 0) - 0.5 }, mix(S.lip, INK, 0.2), mouthIn());
  s += paint([[hx - rx * 0.95, -4], [hx - rx * 0.6, -ry * 1.0], [hx + rx * 0.6, -ry * 1.0], [hx + rx * 0.95, -4], [hx + rx * 0.5, -8.4], [hx, -9.4], [hx - rx * 0.5, -8.2]], X.cloak, X.cloakS, Lt, { seed: 303, tones: false, inkW: 0.9, rim: false });   // the hood's brow band
  [-1, 1].forEach((sg) => { s += paint([[hx + sg * rx * 1.5, 9], [hx + sg * rx * 1.58, -4], [hx + sg * rx * 1.24, -ry * 1.2], [hx + sg * rx * 0.74, -ry * 1.0], [hx + sg * rx * 0.99, -2], [hx + sg * rx * 0.92, 12]], X.cloak, X.cloakS, Lt, { seed: 304 + sg, tones: false, inkW: 0.9, rim: false }); s += qline([hx + sg * rx * 0.96, -3], [hx + sg * rx * 1.0, 3], [hx + sg * rx * 0.94, 11], 1.3, X.lining, 0.95); });   // the drapes + a sliver of lining
  return s;
}
// 4 Dec M-CP fix 12: pose.head.down 0..1 = the face tipped DOWN into the cradle: the face is foreshortened and shifted to the lower edge of the head, a smooth hair dome (the crown seen
// from above) covers the eyes and brow, and only ONE cheek (the one toward the camera) + a sliver of nose / chin shows below it.
function downHead(R, E, Lt, inner, d) {
  const F = R.F, rx = F.rx, ry = F.ry, fx = R.fx, sg = Math.sign(fx) || 1, hx = fx * 2, hair = M.mHair, hairS = M.mHairS;
  const sy = 1 - 0.3 * d, ty = ry * 0.5 * d, cheekY = ry * 0.62;
  const face = `<g transform="translate(0,${f(ty)}) scale(1,${f(sy)})">${inner}</g>`;
  // the crown dome: a round cap over the top; its lower edge dips over the eyes / nose / mouth on the face side and rises on the cheek side (the back of the face, toward the ear), so ONE cheek shows
  const ch = -sg, cx = hx, cy = -ry * 0.3, up = Array.from({ length: 11 }, (_, i) => { const a = Math.PI + Math.PI * i / 10; return [cx + Math.cos(a) * rx * 1.12, cy + Math.sin(a) * ry * 1.02 + ry * 0.1 * (i === 0 || i === 10 ? 1 : 0)]; });
  const dome = [...(ch > 0 ? up.slice().reverse() : up), [hx - ch * rx * 1.2, ry * 0.45], [hx - ch * rx * 0.75, ry * 0.82], [hx - ch * rx * 0.1, ry * 0.9], [hx + ch * rx * 0.2, ry * 0.5], [hx + ch * rx * 0.14, ry * 0.1]];
  const near = -ch;
  const part = qline([hx + 0.2, -ry * 1.25], [hx + near * 1.2, -ry * 0.7], [hx + near * 2.4, ry * 0.2], 0.55, hairS, 0.9);
  const strand = (a) => qline([hx + ch * rx * a, -ry * 0.9], [hx + ch * rx * (a + 0.15), -ry * 0.1], [hx + ch * rx * (a - 0.1), ry * 0.3], 0.5, hairS, 0.4);
  return face + paint(dome, hair, hairS, Lt, { seed: 257, amp: 0.2, per: 4, tones: [mix(hair, M.fire, 0.12), mix(hair, hairS, 0.5)], pa: 0.22, inkW: 1, shX: 0.18, extra: part + strand(0.55) + strand(0.9) });
}
function headSvg(R, E, Lt) {
  let inner = R.ch.name === "wise" ? wiseHead(R, E, Lt) : motherHead(R, E, Lt);
  const dn = R.pose.head?.down ?? 0; if (dn > 0 && !R.hback && R.ch.name !== "wise") inner = downHead(R, E, Lt, inner, dn);
  return `<g transform="translate(${P(R.headC)}) rotate(${f(R.tilt)})">${inner}</g>`;
}
function neckSvg(R, Lt) {
  const S = R.S, jaw = add(R.headC, rot2([R.fx * 1.5, R.F.ry * 0.55], R.tilt)), w = R.F.neckW;
  return paint(tube(R.neckB, jaw, R.ch.name === "mother" ? w * 1.3 : w * 1.15, w), S.sk, S.skS, Lt, { seed: 61, tones: false, inkW: 1, shX: 0.3 });
}
const torsoPts = (R, from = 0, to = 99, grow = 0) => { const L = R.levels.slice(from, to + 1), r = [], l = []; L.forEach((v) => { const nn = perp(v.u), w = v.w + grow; r.push(add(v.c, mul(nn, -w))); l.push(add(v.c, mul(nn, w))); }); return { r, l, pts: [...r, ...l.reverse()] }; };
function legSvg(R, S, cols, Lt, o = {}) {   // thigh (trouser / skin), shin, the foot
  const g = R.legs[S], F = R.F, w = F.legW, far = R.depthOf(S) < -0.2, dk = (c) => (far ? mix(c, INK, 0.22) : c);
  let s = paint(limbPts([lp(g.H, g.K, 0.55), g.K, g.A], [lerp(w[0], w[1], 0.55), w[1], w[2]]), dk(cols.shin), dk(cols.shinS), Lt, { seed: 73 + (S === "L" ? 0 : 5), inkW: 1, dabs: cols.shinDabs ?? 5, dabCols: [dk(cols.shinS)], shX: 0.3 });
  s += paint(limbPts([add(g.H, mul(unit(sub(g.H, g.K)), 3)), g.K, lp(g.K, g.A, cols.thighTo ?? 0.35)], [w[0], w[1], w[1] * 0.92]), dk(cols.thigh), dk(cols.thighS), Lt, { seed: 71 + (S === "L" ? 0 : 5), inkW: 1, shX: 0.3 });
  const up = unit(sub(g.K, g.A)), fwd = unit(sub(g.toe, g.heel)), hU = mul(up, F.ankle * 0.9);
  const ft = [add(g.heel, mul(fwd, -0.5)), add(add(g.heel, hU), mul(fwd, 0.4)), add(g.A, mul(fwd, F.foot * 0.12)), add(add(g.ball, mul(up, F.ankle * 0.55)), mul(fwd, 1)), add(g.toe, mul(up, 1.2)), add(g.toe, mul(fwd, 0.6)), g.ball];
  if (Math.abs(fwd[0]) < 0.35 && !o.seated) { const c = lp(g.heel, g.toe, 0.5); s += paint([[c[0] - w[2] * 0.62, g.A[1] - 1], [c[0] + w[2] * 0.62, g.A[1] - 1], [c[0] + w[2] * 0.78, g.heel[1] + 0.5], [c[0] - w[2] * 0.78, g.heel[1] + 0.5]], dk(cols.foot), dk(cols.footS), Lt, { seed: 77, tones: false, inkW: 1 }); }
  else s += paint(ft, dk(cols.foot), dk(cols.footS), Lt, { seed: 77, tones: false, inkW: 1, shY: 0.2 });
  return s;
}
// an arm: bare skin arm, an optional sleeve over it (cols.sleeve to u = sleeveEnd along shoulder -> elbow -> wrist, 0..2), stripes, cord, the hand
function armSvg(R, A, cols, Lt, o = {}) {
  const F = R.F, w = F.armW, far = o.far, dk = (c) => (far ? mix(c, INK, 0.25) : c), sd = A.side === "L" ? 0 : 9, S = R.S;
  const sg0 = Math.sign(A.S[0] - R.mid[0]) || 0, S0 = add(A.S, [-sg0 * 2.6, 1.6]);
  let s = paint(limbPts([lp(S0, A.E, 0.0), A.E, A.W], [w[0] * 0.95, w[1] * 0.95, w[2]]), dk(S.sk), dk(S.skS), Lt, { seed: 85 + sd, tones: false, inkW: 1, shX: 0.28 });
  const uF = unit(sub(A.W, A.E)), nn = perp(uF);
  if (cols.sleeve) {
    const se = cols.sleeveEnd ?? 0.8, pts = se <= 1 ? [lp(S0, A.E, 0.0), lp(A.S, A.E, se)] : [lp(S0, A.E, 0.0), A.E, lp(A.E, A.W, se - 1)], ws = se <= 1 ? [w[0] * 1.12, w[0] * 1.06] : [w[0] * 1.2, w[1] * 1.18, w[2] * 1.15];
    s += paint(limbPts(pts, ws), dk(cols.sleeve), dk(cols.sleeveS), Lt, { seed: 81 + sd, inkW: 1, dabs: cols.dabs ?? 4, dabCols: [dk(cols.sleeveS)], dabLen: 2.2, dabW: 0.6, shX: 0.28 });
    const u1 = unit(sub(pts[pts.length - 1], pts[pts.length - 2])), n1 = perp(u1);
    (cols.stripes ?? []).forEach((st, i) => { const c = add(pts[pts.length - 1], mul(u1, -(2.2 + i * 3.4))); s += line(add(c, mul(n1, -ws[ws.length - 1] * 0.5)), add(c, mul(n1, ws[ws.length - 1] * 0.5)), 1.5, dk(st), 1); });
    if (se > 1) [[0.12, 0.42], [0.22, 0.3]].forEach(([u, k]) => { const c = lp(A.E, A.W, u); s += qline(add(c, mul(nn, -w[1] * k)), add(c, mul(uF, 1.4)), add(c, mul(nn, w[1] * k)), 0.8, dk(cols.sleeveS), 0.9); });
  }
  if (cols.cord && A.side === "L") { const c = lp(A.E, A.W, 0.9); s += line(add(c, mul(nn, -w[2] * 0.6)), add(c, mul(nn, w[2] * 0.6)), 1.1, dk(cols.cord), 1); }
  if (!o.noHand) s += handOf(R, A, Lt, far);
  return s;
}

// =====================================================================================================================================================
// BODIES. Skirts / cloak = the hull of waist, hip, knee and ankle circles (works standing, seated, kneeling, crouched).
function hull(pts) {
  pts = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
  for (const p of pts) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (const p of [...pts].reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  up.pop(); lo.pop(); return lo.concat(up);
}
const ring = (c, r, n = 8) => Array.from({ length: n }, (_, i) => [c[0] + Math.cos(i / n * 6.2832) * r, c[1] + Math.sin(i / n * 6.2832) * r]);
function skirtHull(R, o = {}) {   // o { top (level index to start from 0..2), tw (top half width scale), hw (hem half width), drop (hem y vs the ankle), kr (knee ring) }
  const lv = R.levels, wa = lv[o.top ?? 2], hp = lv[3], g = R.legs, mn = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], A = o.mean ? [mn(g.L.A, g.R.A)] : [g.L.A, g.R.A], K = o.mean ? [mn(g.L.K, g.R.K)] : [g.L.K, g.R.K], cx = A.reduce((m, a) => m + a[0], 0) / A.length, hemY = Math.max(...A.map((a) => a[1])) + (o.drop ?? -3), hw = o.hw ?? hp.w + 7, tw = o.tw ?? 1;
  let P2 = [...ring(add(wa.c, [-wa.w * tw, 0]), 1.2, 4), ...ring(add(wa.c, [wa.w * tw, 0]), 1.2, 4), ...ring(add(hp.c, [-(hp.w + 1) * tw, 1]), 1.6, 5), ...ring(add(hp.c, [(hp.w + 1) * tw, 1]), 1.6, 5)];
  K.forEach((k) => { P2 = P2.concat(ring(k, o.kr ?? R.F.legW[1] * 0.75, 7)); });
  P2.push([cx - hw, hemY], [cx + hw, hemY], [cx - hw * 0.5, hemY + 1.4], [cx + hw * 0.5, hemY + 1.4]);
  A.forEach((a) => { P2 = P2.concat(ring([a[0], Math.min(a[1] + (o.drop ?? -3) - 1, hemY)], R.F.legW[2] * 0.9, 5)); });
  return hull(P2);
}
const vees = (b, step, col, op) => { let s = ""; for (let y = b[1]; y < b[3]; y += step) for (let x = b[0] + ((Math.round((y - b[1]) / step) % 2) ? step / 2 : 0); x < b[2]; x += step) s += `<path d="M${f(x)},${f(y)} l${f(step * 0.25)},${f(step * 0.36)} l${f(step * 0.25)},${f(-step * 0.36)}" stroke="${col}" stroke-width="0.4" fill="none" opacity="${op}"/>`; return s; };
const bboxOf = (pts) => bbox(pts);
// an open Catmull-Rom curve through pts (per samples a segment) and a tapered ribbon along it (widths ws spread over the curve): the cloth that follows a limb
function curveThru(pts, per = 6) {
  const out = [], g = (i) => pts[cl(i, 0, pts.length - 1)];
  for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < per; j++) { const t = j / per, t2 = t * t, t3 = t2 * t, p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2); out.push([0, 1].map((k) => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3))); }
  out.push(pts[pts.length - 1]); return out;
}
function ribbon(pts, ws, per = 6) {
  const c = curveThru(pts, per), n = c.length, Lf = [], Rt = [];
  for (let i = 0; i < n; i++) { const u = unit(sub(c[Math.min(n - 1, i + 1)], c[Math.max(0, i - 1)])), nn = perp(u), g = i / (n - 1) * (ws.length - 1), i0 = Math.min(ws.length - 2, Math.floor(g)), w = lerp(ws[i0], ws[i0 + 1], g - i0); Lf.push(add(c[i], mul(nn, w / 2))); Rt.push(add(c[i], mul(nn, -w / 2))); }
  return [...Lf, ...Rt.reverse()];
}
// several overlapping pieces painted as ONE cloth: all the ink first (so no seams inside), then the fills
function paintMulti(list, col, colS, L, o = {}) {
  const sd = o.seed ?? 1, ws = list.map((p, i) => wobP(p, sd + i, o.amp ?? 0.35, o.per ?? 7));
  let s = ws.map((w) => `<path d="${smooth(w)}" fill="${INK}" stroke="${INK}" stroke-width="${f(2 * (o.inkW ?? 1) * IS)}" stroke-linejoin="round"/>`).join("");
  ws.forEach((w, i) => { s += paint(w, col, colS, L, { ...o, wob: false, ink: false, seed: sd + i * 3, ...(i > 0 ? { tones: false, dabs: 0 } : {}) }); });
  return s;
}
// a skirt that follows bent or striding legs: a lap (hull of waist, hip, mid-thigh, knees) + one hanging drape per leg from the thigh to the hem at the ankle; true when the pose is not a plain stand
const skirtBent = (R) => R.pose.seated || ["L", "R"].some((S) => Math.abs(R.pose.legs?.[S]?.knee ?? 0) > 28 || Math.abs(R.pose.legs?.[S]?.hip ?? 0) > 28) || Math.hypot(R.legs.L.A[0] - R.legs.R.A[0], R.legs.L.A[1] - R.legs.R.A[1]) > 26;
function skirtFollow(R) {
  const lv = R.levels, wa = lv[2], hp = lv[3], g = R.legs, w = R.F.legW, Sd = ["L", "R"];
  const lap = hull([...ring(add(wa.c, [-wa.w * 1.05, 0]), 1.2, 4), ...ring(add(wa.c, [wa.w * 1.05, 0]), 1.2, 4), ...ring(add(hp.c, [-(hp.w + 1.4), 1]), 1.8, 5), ...ring(add(hp.c, [hp.w + 1.4, 1]), 1.8, 5),
    ...Sd.flatMap((S) => [...ring(lp(g[S].H, g[S].K, 0.5), w[0] * 0.62 + 1.8, 6), ...ring(g[S].K, w[1] * 0.7 + 1.4, 6)])]);
  const drape = Sd.map((S) => ribbon([lp(g[S].H, g[S].K, 0.6), g[S].K, lp(g[S].K, g[S].A, 0.55), add(lp(g[S].K, g[S].A, 0.96), [0, -0.5])], [w[0] + 3.2, w[1] + 4.6, w[1] * 0.9 + 7.5, w[2] + 10.5], 5));
  const gap = Math.hypot(g.L.A[0] - g.R.A[0], g.L.A[1] - g.R.A[1]), web = [];
  if (gap > 14) { const hL = lp(g.L.K, g.L.A, 0.94), hR = lp(g.R.K, g.R.A, 0.94), mid = lp(lp(hL, hR, 0.5), lp(g.L.K, g.R.K, 0.5), 0.34); web.push([g.L.K, lp(g.L.K, g.R.K, 0.5), g.R.K, hR, mid, hL]); }   // stretched between the legs, the hem a soft arc
  return { pieces: [lap, ...web, ...drape], folds: Sd.flatMap((S) => [-0.5, 0.42].map((off) => { const a = lp(g[S].H, g[S].K, 0.3), b = lp(g[S].K, g[S].A, 0.88), n1 = perp(unit(sub(g[S].K, g[S].H))), n2 = perp(unit(sub(g[S].A, g[S].K))); return [add(a, mul(n1, off * w[1])), add(g[S].K, mul(add(n1, n2), off * w[1] * 0.55)), add(b, mul(n2, off * w[1] * 1.15))]; })) };
}
// ---- THE MOTHER: cream collar, indigo bodice + sleeves, rust petticoat, a small cream half-apron with eyelets, a soft moss wool shawl draped over both shoulders to a point at the chest (needle + red thread at the shoulder)
const motherCols = () => ({ sleeve: M.bodice, sleeveS: mix(M.bodice, INK, 0.45), sleeveEnd: 1.92, stripes: [M.apronS], dabs: 3 });
function motherBody(R) {
  const Lt = R.Lt, lv = R.levels, fs = R.face || 1, wa = lv[2], hp = lv[3], T = torsoPts(R, 0, 2), petS = mix(M.petticoat, INK, 0.38), bodS = mix(M.bodice, INK, 0.45), bent = skirtBent(R);
  let s, bk;
  if (R.pose.bell) {   // 4 Dec fix 9: seated on the hob = ONE bell: over the lap, then hanging from the knee to the ankle (no wedges)
    const g = R.legs, a = g.R.A[1] > g.L.A[1] ? g.R : g.L, b = a === g.R ? g.L : g.R, m = (p, q, u = 0.5) => lp(p, q, u), H = m(a.H, b.H), K = m(a.K, b.K), A = m(a.A, b.A), sf = Math.sign(K[0] - H[0]) || fs, w = R.F.legW, rt = w[1] * 0.7 + 1.6, hemY = Math.max(a.A[1], b.A[1]) - 0.5;
    const pts = [add(wa.c, [-sf * wa.w * 1.05, 0]), add(hp.c, [-sf * (hp.w + 3), 4]), [hp.c[0] - sf * (hp.w + 1), H[1] + 9], [m(H, K)[0], m(H, K)[1] + w[0] * 0.5 + 1.5], [K[0] - sf * 3, K[1] + 6], [A[0] - sf * 8, hemY],
      [A[0] + sf * (R.F.foot * 0.45), hemY + 0.6], [A[0] + sf * (R.F.foot * 0.62 + 2.5), hemY], [m(K, A)[0] + sf * (w[1] * 0.7 + 5), m(K, A)[1]], [K[0] + sf * (w[1] * 0.8 + 3.2), K[1] + 1], [m(H, K)[0] + sf * 2, m(H, K)[1] - rt], add(wa.c, [sf * wa.w * 1.05, 0])];
    bk = bboxOf(pts); s = paint(pts, M.petticoat, petS, Lt, { seed: 161, dabs: 8, dabCols: [petS], dabLen: 5, dabW: 0.8, inkW: 1, per: 10, pa: 0.3 });
    [-0.35, 0.05, 0.4].forEach((o2) => { s += qline([K[0] + sf * (o2 * 12 + 2), K[1] + 4], [m(K, A)[0] + sf * (o2 * 14 + 2), m(K, A)[1]], [A[0] + sf * (o2 * 18 + 3), hemY - 1], 0.8, petS, 0.7); });
  } else if (bent) {
    const sf = skirtFollow(R); bk = bboxOf(sf.pieces.flat());
    s = paintMulti(sf.pieces, M.petticoat, petS, Lt, { seed: 161, dabs: 8, dabCols: [petS], dabLen: 5, dabW: 0.8, inkW: 1, per: 10, pa: 0.3 });
    sf.folds.forEach(([a, c, b]) => { s += qline(a, c, b, 0.8, petS, 0.75); });
  } else {
    const sk = skirtHull(R, { hw: hp.w + 9, drop: -3 }); bk = bboxOf(sk);
    s = paint(sk, M.petticoat, petS, Lt, { seed: 161, dabs: 10, dabCols: [petS], dabLen: 6, dabW: 0.8, inkW: 1, per: 10, pa: 0.3 });
    [0.25, 0.5, 0.78].forEach((u) => { s += qline([lerp(bk[0], bk[2], u) * 0.5 + hp.c[0] * 0.5, hp.c[1] + 4], [lerp(bk[0], bk[2], u), (hp.c[1] + bk[3]) / 2], [lerp(bk[0], bk[2], u) * 1.02 - 0.4, bk[3] - 2], 0.8, petS, 0.7); });
  }
  if (!R.back) {   // the half-apron: ~62 u from the waist to just under the knee, about as wide as the hips, following the thighs; scalloped hem, eyelets
    const g = R.legs, mK = [(g.L.K[0] + g.R.K[0]) / 2, (g.L.K[1] + g.R.K[1]) / 2], mA = [(g.L.A[0] + g.R.A[0]) / 2, (g.L.A[1] + g.R.A[1]) / 2], mT = [(lp(g.L.H, g.L.K, 0.55)[0] + lp(g.R.H, g.R.K, 0.55)[0]) / 2, (lp(g.L.H, g.L.K, 0.55)[1] + lp(g.R.H, g.R.K, 0.55)[1]) / 2];
    const bl = !!R.pose.bell, tip = add(mK, mul(unit(sub(mA, mK)), bl ? 27 : 7)), wT = wa.w * 1.84, wH = hp.w * 1.62, ap = ribbon([add(wa.c, [0, -0.5]), add(lp(wa.c, hp.c, 1), [0, 1.5]), mT, mK, tip], bl ? [wT * 0.9, wH * 0.7, wH * 0.56, wH * 0.8, wH * 1.2] : [wT, wH, wH * 1.02, wH * 1.04, wH * 1.06], 5), ab = bboxOf(ap);   // M-CP: on the hob the apron is a narrower panel over the lap (the red skirt shows under + beside it) that hangs over the knees to mid-shin
    s += paint(ap, M.apron, M.apronS, Lt, { seed: 163, dabs: 4, dabCols: [M.apronS], dabLen: 4, dabW: 0.7, inkW: 1, per: 10, pa: 0.2 });
    const ue = unit(sub(tip, mK)), nE = perp(ue), hl = [-0.46, -0.3, -0.15, 0, 0.15, 0.3, 0.46].map((u) => add(tip, mul(nE, u * wH * 1.06))); let ey = "";
    hl.forEach((p, i) => { ey += `<path d="M${P(add(p, mul(nE, -1.6)))} q${f(ue[0] * 2.8 + nE[0] * 1.6)},${f(ue[1] * 2.8 + nE[1] * 1.6)} ${f(nE[0] * 3.2)},${f(nE[1] * 3.2)}" stroke="${M.apronS}" stroke-width="0.5" fill="none"/>`; if (i % 2 === 0) ey += `<circle cx="${f(p[0] - ue[0] * 3.8)}" cy="${f(p[1] - ue[1] * 3.8)}" r="0.6" fill="${bodS}"/>`; });
    s += ey + qline(add(wa.c, [-wa.w * 0.9, 1.2]), add(wa.c, [0, 2.4]), add(wa.c, [wa.w * 0.9, 1.2]), 0.6, M.apronS, 0.9);   // the waistband
  } else s += qline(add(wa.c, [-wa.w - 1, 2]), add(wa.c, [0, 0]), add(wa.c, [wa.w + 1, 2]), 0.8, M.apronS, 0.9) + paint([add(wa.c, [-2, 1]), add(wa.c, [2.4, 1]), add(wa.c, [3.4, 9]), add(wa.c, [-3.2, 9])], M.apron, M.apronS, Lt, { seed: 168, tones: false, inkW: 0.7, rim: false });   // the apron strings' bow
  s += paint(T.pts, M.bodice, bodS, Lt, { seed: 165, dabs: 4, dabCols: [bodS], inkW: 1 });
  R.shawlSvg = motherShawl(R);
  return s;
}
// the shawl colour is RESAMPLED from Sol's ref 4 (olive: light stripe approx #8e7a30, dark #66551d, median #877628 / #5e4e1e): M.shawl is the brief's moss #4f6a4a, not Sol's. Until the look module carries the
// sampled pair (M.shawlO / M.shawlOS) the two hex below are the fallback (Fable fix 8 / 10).
const shawlCol = () => ({ c: M.shawlO ?? "#877628", s: M.shawlOS ?? "#5e4e1e" });
// herringbone chevrons along a curve (the V points the way the panel runs): clipped by paint()
function herring(pts, hw, step) {
  const c = curveThru(pts, 8); let acc = 0, out = "";
  for (let i = 1; i < c.length; i++) {
    const d = sub(c[i], c[i - 1]), l = len(d) || 1; acc += l; if (acc < step) continue; acc = 0; const t = unit(d), n = perp(t), p = c[i];
    out += `<path d="M${P(add(add(p, mul(n, hw)), mul(t, -hw * 0.75)))} L${P(p)} L${P(add(add(p, mul(n, -hw)), mul(t, -hw * 0.75)))}" fill="none"/>`;
  }
  return out;
}
// ONE soft shawl over both round shoulders: two panels crossed over the chest (a soft crossed triangle), herringbone weave, a short fringe at the two points, the needle + red thread at the near shoulder
function motherShawl(R) {
  const Lt = R.Lt, lv = R.levels, fs = R.face || 1, top = lv[0], l1 = lv[1], wa = lv[2], C = shawlCol();
  const hb = (pts, hw) => `<g stroke="${C.s}" stroke-width="0.55" stroke-linejoin="round" stroke-linecap="round" opacity="0.62">${herring(pts, hw, 2.3)}</g>`;
  let s = "";
  if (R.back) {
    const SL = add(top.c, [-top.w - 3, 1.5]), SR = add(top.c, [top.w + 3, 1.5]), OL = add(l1.c, [-l1.w - 3.6, 7]), OR = add(l1.c, [l1.w + 3.6, 7]), HL = add(wa.c, [-wa.w - 2.2, 8]), HR = add(wa.c, [wa.w + 2.2, 8]), HM = add(wa.c, [0, 14]);
    const shape = [SL, add(top.c, [0, -2.6]), SR, OR, HR, HM, HL, OL];
    return paint(shape, C.c, C.s, Lt, { seed: 171, amp: 0.3, per: 9, tones: [mix(C.c, M.fire, 0.1), mix(C.c, C.s, 0.5)], pa: 0.25, inkW: 1, extra: hb([add(top.c, [0, -1]), add(wa.c, [0, 4]), HM], 9) });
  }
  const NL = add(R.neckB, [-4.4, 0.6]), NR = add(R.neckB, [4.4, 0.6]), SLo = add(top.c, [-top.w - 3, 1.2]), SRo = add(top.c, [top.w + 3, 1.2]), X = add(wa.c, [fs * 0.6, -7]);
  const tipR = add(wa.c, [wa.w * 0.9, 13.5]), tipL = add(wa.c, [-wa.w * 0.75, 16]);
  // back panel: left shoulder -> over to the right hip
  const aPath = [add(SLo, [2.4, 1.6]), add(l1.c, [-l1.w * 0.2, 4]), X, add(lp(X, tipR, 0.55), [0, 0]), tipR], aW = [20, 19, 16, 12, 7];
  const bPath = [add(SRo, [-2.4, 1.6]), add(l1.c, [l1.w * 0.2, 4]), X, add(lp(X, tipL, 0.55), [0, 0]), tipL], bW = [20, 19, 16, 12, 7];
  const pa = ribbon(aPath, aW, 6), pb = ribbon(bPath, bW, 6);
  s += paint(pa, mix(C.c, C.s, 0.28), C.s, Lt, { seed: 171, amp: 0.3, per: 8, tones: [mix(C.c, M.fire, 0.08)], pa: 0.2, inkW: 1, extra: hb(aPath, 4.8) });
  s += paint(pb, C.c, C.s, Lt, { seed: 173, amp: 0.3, per: 8, tones: [mix(C.c, M.fire, 0.1), mix(C.c, C.s, 0.5)], pa: 0.25, inkW: 1, extra: hb(bPath, 4.8) });
  // the round of both shoulders and the nape: a cap over the neck line so the neck rises out of the wool
  s += paint([NL, add(NL, [-3.4, 1]), add(R.neckB, [-8, 5.4]), add(R.neckB, [-2.8, 10.4]), add(R.neckB, [2.8, 10.4]), add(R.neckB, [8, 5.4]), add(NR, [3.4, 1]), NR, add(R.neckB, [0, 8])], C.c, C.s, Lt, { seed: 175, amp: 0.2, per: 8, tones: false, inkW: 1, rim: false, extra: hb([add(R.neckB, [-7, 4]), add(R.neckB, [0, 7]), add(R.neckB, [7, 4])], 3.2) });
  s += paint([add(R.neckB, [-2.8, 0.6]), add(R.neckB, [-2.4, 3]), add(R.neckB, [0, 5]), add(R.neckB, [2.4, 3]), add(R.neckB, [2.8, 0.6]), add(R.neckB, [0, 1.8])], M.apron, M.apronS, Lt, { seed: 167, tones: false, inkW: 0.7, rim: false });   // the small cream collar in the V
  [[tipR, 1], [tipL, -1]].forEach(([t, sg]) => { for (let i = 0; i < 4; i++) { const p = add(t, [(i - 1.5) * 1.5 * sg * -1, -2.4 + Math.abs(i - 1.5) * 0.5]); s += line(p, add(p, [(i % 2 ? 0.4 : -0.4), 2.2]), 0.55, C.s, 0.95); } });   // the fringe
  const near = R.depthOf("L") >= R.depthOf("R") ? R.shL : R.shR, nd = near[0] >= R.mid[0] ? 1 : -1, n0 = add(near, [-nd * 2.4, 6.6]);   // needle + red thread at the near shoulder
  s += line(n0, add(n0, [nd * 1.6, 4.6]), 0.7, M.needle, 1) + `<circle cx="${f(n0[0])}" cy="${f(n0[1])}" r="0.4" fill="${INK}"/>` + `<path d="M${P(add(n0, [nd * 1.6, 4.6]))} q${f(-nd * 1.6)},2 ${f(nd * 0.4)},3.6 q${f(nd * 1.8)},1.4 ${f(-nd * 0.8)},3.4" stroke="${M.thread}" stroke-width="0.55" fill="none" stroke-linecap="round"/>`;
  return s;
}
// ---- THE WISE WOMAN: a black hooded cloak, plum lining at the open front edge + hem + cuffs, a rowan sprig pinned at the collar
const wiseCols = (R) => ({ sleeve: mix(R.X.cloak, M.wallS, 0.3), sleeveS: mix(R.X.cloakS, M.wallS, 0.12), sleeveEnd: 1.55, stripes: [R.X.lining], dabs: 3 });
function wiseBody(R) {
  const Lt = R.Lt, lv = R.levels, X = R.X, hp = lv[3], top = lv[0], l1 = lv[1], fs = R.face || 1;
  const sk = skirtHull(R, { top: 0, hw: hp.w + 12, drop: 2, tw: 1.18, kr: R.F.legW[1] * 1.1 }), bk = bboxOf(sk);
  let s = paint(sk, X.cloak, X.cloakS, Lt, { seed: 311, dabs: 12, dabCols: [mix(X.cloak, M.wallS, 0.3)], dabLen: 6, dabW: 0.7, inkW: 1.1, per: 10, pa: 0.25, warm: false });
  if (!R.back) {
    const hem = [[bk[0] + 1, bk[3] - 1.6], [lerp(bk[0], bk[2], 0.5), bk[3] + 1.2], [bk[2] - 1, bk[3] - 1.6]];
    s += qline(hem[0], hem[1], hem[2], 2.2, X.lining, 0.95);   // the lining along the hem
    const c0 = add(R.neckB, [fs * 1.0, 3]), c1 = [lerp(bk[0], bk[2], 0.5) + fs * 1.0, bk[3] - 0.6];
    s += `<path d="M${P(c0)} Q${f(c0[0] + 2 * fs)},${f((c0[1] + c1[1]) / 2)} ${P(c1)}" stroke="${X.lining}" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M${P(c0)} Q${f(c0[0] + 2 * fs)},${f((c0[1] + c1[1]) / 2)} ${P(c1)}" stroke="${INK}" stroke-width="0.5" fill="none" opacity="0.7"/>`;   // the open front edge
  }
  [0.2, 0.42, 0.7, 0.88].forEach((u) => { s += qline([lerp(bk[0], bk[2], u) * 0.6 + top.c[0] * 0.4, l1.c[1] + 8], [lerp(bk[0], bk[2], u), (l1.c[1] + bk[3]) / 2], [lerp(bk[0], bk[2], u) * 1.02, bk[3] - 3], 0.7, mix(X.cloak, M.wallS, 0.4), 0.55); });
  // the shoulder cape + collar
  s += paint([add(top.c, [-top.w - 3.4, -0.4]), add(top.c, [0, -2.4]), add(top.c, [top.w + 3.4, -0.4]), add(l1.c, [l1.w + 3.4, 6]), add(l1.c, [-l1.w - 3.4, 6])], X.cloak, X.cloakS, Lt, { seed: 313, tones: false, inkW: 1.1 });
  if (!R.back) {   // the rowan sprig pinned at the collar: stem, two leaflet pairs, a berry cluster of 5
    const c = add(R.neckB, [fs * -2.2 - 1, 3.6]), st = add(c, [1.8, 8]);
    s += line(c, st, 0.5, X.leaf, 1) + [[0.3, 1.4], [0.62, -1.2]].map(([u, sg]) => { const p = lp(c, st, u); return qline(p, add(p, [sg * 2.4, 0.2]), add(p, [sg * 4.2, 1.8]), 0.8, X.leaf, 1); }).join("");
    [[-1.2, 0], [0.6, -0.6], [1.6, 0.8], [-0.2, 1.4], [1.0, 2.0]].forEach(([dx, dy]) => { s += `<circle cx="${f(c[0] + dx)}" cy="${f(c[1] + dy - 0.6)}" r="0.75" fill="${X.berry}" stroke="${INK}" stroke-width="0.25"/>`; });
    s += `<circle cx="${f(c[0] + 0.5)}" cy="${f(c[1] + 1.2)}" r="0.45" fill="${M.needle}"/>`;
  }
  return s;
}

// =====================================================================================================================================================
// DRAW
const exprOf = (pose) => ({ ...(pose.expr && typeof pose.expr === "object" ? pose.expr : {}), ...(pose.talk ? { talk: pose.talk } : {}) });
function group(R, inner) { const at = R.at; return `<g transform="translate(${f(at.x ?? 0)},${f(at.y ?? 0)}) rotate(${f(at.rot ?? 0)}) scale(${f(R.ku)})">${inner}</g>`; }
function setup(ch, pose, at) {
  at = { ...(pose.at ?? {}), ...at };
  const R = rig(ch, pose, at);
  IS = inkScale(R.ku); R.Lt = lightOf(ch.o ?? {}); R.X = wwPal(); R.S = skinOf(R); arms(R);
  return R;
}
function drawFigureRaw(ch, pose = {}, at = {}) {
  const R = setup(ch, pose, at), who = ch.name, at2 = R.at, E = exprOf(pose), S = R.S, X = R.X;
  const farSide = R.face ? (R.depthOf("L") < 0 ? "L" : "R") : null, nearSide = farSide ? (farSide === "L" ? "R" : "L") : null;
  const cols = who === "wise" ? wiseCols(R) : motherCols();
  const shoe = who === "wise" ? X.boot : mix(INK, M.mHairS, 0.35);
  const legCols = who === "wise" ? { thigh: X.cloak, thighS: X.cloakS, shin: X.cloak, shinS: X.cloakS, foot: shoe, footS: INK, thighTo: 0.9, shinDabs: 0 } : { thigh: M.petticoat, thighS: mix(M.petticoat, INK, 0.38), shin: M.apron, shinS: M.apronS, foot: shoe, footS: INK, thighTo: 0.9, shinDabs: 0 };
  const armOut = (Sd) => { const A = R.arms[Sd]; if (!A) return ""; const far = Sd === farSide; logArmHand(R, A, { under: far && Math.abs(Math.sin(R.tw)) > 0.5 }); return armSvg(R, A, cols, R.Lt, { far: far && Math.abs(Math.sin(R.tw)) > 0.5 }); };
  const legOrder = farSide ? [farSide, nearSide] : ["L", "R"];
  const legsSvg = legOrder.map((Sd) => legSvg(R, Sd, legCols, R.Lt, { seated: pose.seated })).join("");
  if (!pose.noFeetLog && Math.abs(at2.rot ?? 0) < 20) for (const Sd of ["L", "R"]) logFoot({ owner: `${at2.owner ?? who}.${Sd}`, at: R.px(lp(R.legs[Sd].heel, R.legs[Sd].toe, 0.5)), planted: !pose.airFeet && !pose.seated, on: pose.airFeet ? undefined : at2.on });
  let s = "";
  if (farSide && R.arms[farSide]) s += armOut(farSide);
  s += legsSvg + (who === "wise" ? wiseBody(R) : motherBody(R) + R.shawlSvg);
  const near = nearSide ? [nearSide] : ["L", "R"], hiArm = (Sd) => R.arms[Sd] && R.arms[Sd].W[1] < R.headC[1] + R.F.ry;
  // the mother's shawl is wrapped round the shoulder: for a near arm drawn over the body, the shawl is drawn again inside a disc round its shoulder joint, so the sleeve comes out from UNDER the wool (no strap pads)
  const shCap = (Sd) => { if (who === "wise" || !R.arms[Sd]) return ""; const sj = R.arms[Sd].S, id = uid("sc"); return `<clipPath id="${id}"><ellipse cx="${f(sj[0])}" cy="${f(sj[1] + 0.4)}" rx="7.4" ry="6.2"/></clipPath><g clip-path="url(#${id})">${R.shawlSvg}</g>`; };
  s += near.filter((Sd) => R.arms[Sd] && !hiArm(Sd)).map((Sd) => armOut(Sd) + shCap(Sd)).join("") + neckSvg(R, R.Lt) + headSvg(R, E, R.Lt) + near.filter(hiArm).map(armOut).join("");
  logHeadOf(R);
  return group(R, s);
}
// every colour is a LK.M colour; pulled a little toward the set's wall so the cast sits in the room (emissive iron, the thread / needle and the ink stay)
const hex2 = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
function toneSvg(svg) {
  const th = cl(LK.threat(), 0, 1), amt = 0.07 + 0.1 * th, amb = hex2(M.wall), keep = new Set([M.ironHot, M.ironHotCore, M.ironHandle, M.ironGlow, M.fireCore, M.thread, M.needle, INK].map((c) => c.toLowerCase())), memo = {};
  return svg.replace(/#[0-9a-fA-F]{6}\b/g, (c) => {
    const k = c.toLowerCase(); if (keep.has(k)) return c; if (memo[k]) return memo[k];
    const r = hex2(k).map((v, i) => v + (amb[i] - v) * amt); return (memo[k] = "#" + r.map((v) => Math.round(cl(v, 0, 255)).toString(16).padStart(2, "0")).join(""));
  });
}
// =====================================================================================================================================================
// SEATED_HOB (4 Dec H-I9I10): the mother seated on the stone hob, a DEDICATED drawn figure (the skeleton rig only draws her head), after Sol ref 4. Facing screen-LEFT.
// Local space = u (1 u = at.u px), y down, origin = the floor under the hips (x 0 = the hip). Every outline is measured from ref 4 (941 x 1672 px) with Q(): ref px -> local u at the nominal 6.8 px per u.
const HOB_K = 1.1477 / 6.8, HOB_SEAT_REF = 1010;
function hobGeom(pose, at) {
  const o = pose.hob ?? {}, u = at.u ?? 6.8, seat = o.seat ?? 47.3, dy = 47.3 - seat;
  const Q = (rx, ry) => [(rx - 840) * HOB_K, (ry - 1290) * HOB_K + (ry < HOB_SEAT_REF ? dy : ry < 1100 ? dy * (1100 - ry) / (1100 - HOB_SEAT_REF) : 0)];
  const px = (p) => [(at.x ?? 0) + p[0] * u, (at.y ?? 0) + p[1] * u];
  const S = Q(745, 792), full = Q(592, 846), rest = Q(690, 930), k = cl(o.reach ?? 1, 0, 1.2), Wt = o.wrist ?? [lerp(rest[0], full[0], k), lerp(rest[1], full[1], k)];
  const sol = ik(S, Wt, 17, 16, (e) => e[1]), dir = unit(sub(sol.W, sol.E)), Lh = 16 * 0.42, ang = Math.atan2(dir[0], -dir[1]) / D2R;
  const tr = (o.tremble ?? 0) * Math.sin((pose.t ?? 0) * 31) * 0.25, W = add(sol.W, [0, tr]), grip = add(W, mul(dir, Lh));
  return { u, o, Q, px, S, E: sol.E, W, dir, ang, grip, head: Q(768, 634), S2: Q(890, 800), seat };
}
function hobMother(ch, pose, at) {
  const G = hobGeom(pose, at), { Q, o, u } = G, rg = { ...at, x: 0, y: 0, u, rot: 0 };
  const R = setup(ch, pose, rg), Lt = R.Lt, S = { sk: M.mSkin, skS: M.mSkinS }, C = shawlCol(), petS = mix(M.petticoat, INK, 0.38), bodS = mix(M.bodice, INK, 0.45), shoe = mix(INK, M.mHairS, 0.35);
  const Qs = (list) => list.map(([x, y]) => Q(x, y)), pp = (pts, col, colS, op = {}) => paint(pts, col, colS, Lt, op);
  let s = "";
  // 1. the skirt: ONE red bell from the hips over the seat edge and down to the ankles (hem scalloped nowhere: a plain curve)
  const skirt = Qs([[880, 900], [905, 960], [850, 1010], [846, 1100], [842, 1190], [790, 1232], [700, 1258], [610, 1262], [520, 1250], [452, 1236], [418, 1196], [440, 1120], [500, 1020], [560, 940], [600, 905], [700, 890]]);
  s += pp(skirt, M.petticoat, petS, { seed: 161, dabs: 8, dabCols: [petS], dabLen: 5, dabW: 0.8, per: 10, pa: 0.3 });
  [[470, 1210, 540, 1150, 575, 1000], [760, 1215, 800, 1130, 835, 1030], [520, 1240, 500, 1160, 520, 1060], [800, 1225, 820, 1160, 842, 1090]].forEach(([a, b, c, d, e, g]) => { s += qline(Q(a, b), Q(c, d), Q(e, g), 0.8, petS, 0.7); });
  // 2. the stockings + two shoes (toes to the left), the near foot in front
  const shoeP = (x0, x1, y0) => Qs([[x1, y0 + 10], [x1 + 4, y0 - 6], [x1 - 40, y0 - 14], [x0 + 30, y0 - 14], [x0 + 6, y0 - 6], [x0 - 4, y0 + 10], [x0 + 6, y0 + 24], [x1 - 8, y0 + 26]]);
  s += pp(Qs([[560, 1238], [546, 1214], [488, 1206], [470, 1240], [500, 1252], [552, 1252]]), M.apron, M.apronS, { seed: 171, tones: false, rim: false });
  s += pp(Qs([[640, 1250], [630, 1220], [585, 1224], [572, 1256], [600, 1266], [640, 1264]]), M.apron, M.apronS, { seed: 173, tones: false, rim: false });
  s += pp(shoeP(548, 650, 1262), shoe, INK, { seed: 177, tones: false });
  s += pp(shoeP(440, 560, 1250), shoe, INK, { seed: 175, tones: false });
  // 3. the torso (bodice), the apron over the lap, the free arm (hangs down the back, its hand flat on the seat), the reaching arm
  s += pp(Qs([[704, 772], [782, 738], [862, 748], [932, 790], [920, 900], [884, 960], [790, 952], [738, 904], [700, 836]]), M.bodice, bodS, { seed: 165, dabs: 4, dabCols: [bodS] });
  const hemX = (i) => 738 - i * 44.8, hem = [];   // five scallops along the hem (x 738 -> 514), each bulging down 24 ref px
  for (let i = 0; i < 5; i++) for (let j = 0; j <= 6; j++) { const a = Math.PI * j / 6; hem.push([hemX(i) - 22.4 + Math.cos(a) * 21.6, 1178 + Math.sin(a) * 26]); }
  const apron = Qs([[846, 880], [836, 960], [800, 1070], [772, 1130], ...hem, [522, 1120], [546, 1030], [572, 960], [586, 906], [700, 888]]);
  s += pp(apron, mix(M.apron, M.fireGlow, 0.3), M.apronS, { seed: 163, tones: false, rim: false, warm: false });
  for (let i = 0; i < 5; i++) { const c = Q(hemX(i) - 22.4, 1170), r = 0.62; [[0, -1.35], [1.35, 0], [0, 1.35], [-1.35, 0]].forEach(([dx, dy]) => { s += `<circle cx="${f(c[0] + dx)}" cy="${f(c[1] + dy)}" r="${r}" fill="${bodS}"/>`; }); s += `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="0.4" fill="${bodS}"/>`; }
  s += qline(Q(650, 905), Q(640, 1040), Q(590, 1150), 0.6, M.apronS, 0.7) + qline(Q(700, 905), Q(690, 1040), Q(650, 1150), 0.6, M.apronS, 0.6) + qline(Q(760, 905), Q(740, 1040), Q(710, 1150), 0.6, M.apronS, 0.55) + qline(Q(586, 906), Q(716, 874), Q(846, 880), 0.7, M.apronS, 0.9);
  const armW = [7.2, 6.4, 5.4], skin = (pts, sd) => pp(pts, S.sk, S.skS, { seed: sd, tones: false, shX: 0.28 }), cuffAt = (E, Wr, sd) => { const uF = unit(sub(Wr, E)), n = perp(uF), c = lp(E, Wr, 0.88); return pp([add(add(c, mul(n, -3.5)), mul(uF, -1.3)), add(add(c, mul(n, 3.5)), mul(uF, -1.3)), add(add(c, mul(n, 3.4)), mul(uF, 1.7)), add(add(c, mul(n, -3.4)), mul(uF, 1.7))], M.apron, M.apronS, { seed: sd, tones: false, rim: false, wob: false }); };
  const S2 = G.S2, E2 = Q(902, 905), W2 = Q(896, 990), d2 = unit(sub(W2, E2)), rest2 = { W: W2, ang: Math.atan2(-0.55, -0.83) / D2R, pose: "palm" };
  s += pp(limbPts([S2, E2, W2], [armW[0] * 1.6, armW[1] * 1.5, armW[2] * 1.4]), M.bodice, bodS, { seed: 181, dabs: 3, dabCols: [bodS], dabLen: 2.2, dabW: 0.6 }) + cuffAt(E2, W2, 183);
  s += handSvg({ ...rest2, ang: -112 }, 14, S.sk, S.skS, Lt, { thumb: 1, seed: 95 });
  s += pp(limbPts([G.S, G.E, G.W], [armW[0] * 1.5, armW[1] * 1.4, armW[2] * 1.3]), M.bodice, bodS, { seed: 185, dabs: 3, dabCols: [bodS], dabLen: 2.2, dabW: 0.6 }) + cuffAt(G.E, G.W, 187);
  s += handSvg({ W: G.W, ang: G.ang, pose: "hold" }, 15, S.sk, S.skS, Lt, { thumb: -1, seed: 97, wrap: o.wrap });   // Sol P3 item 5: pose.hob.wrap (number = how much apron is wrapped round the fist, 1 = the skeleton hand's fold; default none = bare as before)
  // 4. the shawl: olive wool wrapped round both shoulders, a crossed band over the chest, herringbone, the needle + red thread at the near shoulder
  const hb = (pts, hw) => `<g stroke="${C.s}" stroke-width="0.7" stroke-linejoin="round" stroke-linecap="round" opacity="0.9">${herring(pts, hw, 2.1)}</g>`;
  s += pp(Qs([[668, 758], [722, 716], [790, 700], [850, 668], [912, 676], [942, 720], [940, 800], [900, 846], [850, 880], [800, 852], [745, 826], [694, 800]]), C.c, C.s, { seed: 171, amp: 0.3, per: 9, tones: [mix(C.c, M.fire, 0.1), mix(C.c, C.s, 0.5)], pa: 0.25, extra: hb(Qs([[700, 745], [790, 735], [880, 735], [925, 780]]), 4.4) });
  const band = [Q(680, 770), Q(780, 806), Q(852, 868)], bandPts = limbPts(band, [11, 12, 9]);
  s += pp(bandPts, C.c, C.s, { seed: 173, amp: 0.3, per: 8, tones: [mix(C.c, M.fire, 0.1)], pa: 0.2, extra: hb(band, 4.2) });
  const nd = Q(906, 780); s += line(nd, add(nd, [1.8, 5.2]), 0.7, M.needle, 1) + `<path d="M${P(add(nd, [1.8, 5.2]))} q-1.8,2 0.4,3.6 q2,1.4 -0.8,3.6" stroke="${M.thread}" stroke-width="0.55" fill="none" stroke-linecap="round"/>`;
  // 5. neck + head (the rig's own head: hair, bun, almond eyes, the scared brow, the IR cheek patch), moved to the measured head centre
  const E = exprOf(pose), hc = G.head, sh = sub(hc, R.headC), neckB = add(R.neckB, [0, 0]), base = Q(790, 722);
  const jaw = add(R.headC, rot2([R.fx * 1.5, R.F.ry * 0.55], R.tilt));
  s += paint(tube(add(base, [0, -2]), add(jaw, sh), R.F.neckW * 1.3, R.F.neckW), S.sk, S.skS, Lt, { seed: 61, tones: false, shX: 0.3 });
  s += `<g transform="translate(${P(sh)})">${headSvg(R, E, Lt)}</g>`;
  // logs (screen px): both arms, both hands, the head
  const k = u, P2 = G.px, hh = R.F.hh * k;
  [["R", G.S, G.E, G.W, G.grip, "hold", "scissors"], ["L", G.S2, E2, W2, add(W2, mul(d2, 5)), "palm", undefined]].forEach(([sd, sS, sE, sW, sG, hp, holds]) => {
    const owner = `${at.owner ?? "mother"}.${sd}`;
    logArm({ owner, shoulder: P2(sS), elbow: P2(sE), wrist: P2(sW), k: 1, headH: hh, headW: R.F.rx * 2 * k, handLen: R.F.hand * k, sleeveW: R.F.armW[0] * k, cuff: P2(sW), glove: P2(sW), midX: P2(Q(800, 800))[0], side: false, holding: holds });
    logHand({ owner, wrist: P2(sW), tip: P2(add(sW, mul(unit(sub(sW, sE)), R.F.hand * 0.8))), grip: P2(sG), pose: hp, k: 1, headH: hh, holds });
  });
  const hp2 = P2(hc);
  logHead({ owner: at.owner ?? "mother", head: hp2, rot: R.tilt, headH: R.F.hh * k, headW: R.F.rx * 2 * k, jaw: P2(add(jaw, sh)), neckTop: P2(add(jaw, sh)), neckBase: P2(base), k: 1, view: "side", hidden: false });
  return `<g transform="translate(${f(at.x ?? 0)},${f(at.y ?? 0)}) rotate(${f(at.rot ?? 0)}) scale(${f(u)})">${s}</g>`;
}
function hobHeld(ch, pose, at, o = {}) {
  const G = hobGeom(pose, at), h = { ...(pose.hold ?? {}), ...o }; if (!h.kind) return "";
  const g = { ...(PROP[h.kind] ?? { grip: [0, 0] }), ...(h.grip ? { grip: h.grip } : {}) };
  const p = heldProp({ id: h.id ?? h.kind, hand: { grip: G.px(G.grip), ang: (at.rot ?? 0) + G.ang }, by: `${at.owner ?? ch.name}.R`, grip: g.grip, k: G.u, turn: false, rot0: h.rot ?? 0 });
  return prop(h.kind, p.x, p.y, G.u, { rot: h.rot ?? 0, open: h.open, hot: h.hot, heat: h.heat, tl: h.tl });
}

export function drawFigure(ch, pose = {}, at = {}) { return toneSvg(pose.hob ? hobMother(ch, pose, at) : drawFigureRaw(ch, pose, at)); }

// =====================================================================================================================================================
// FACTORIES, POSES
export const mother = (o = {}) => ({ name: "mother", prop: SETS.mother, o, look: "legend" });
export const wise = (o = {}) => ({ name: "wise", prop: SETS.wise, o, look: "legend" });
export const PEOPLE_KEYS = { mother, wise };
const blinkOf = (t, seed, noBlink) => { if (noBlink) return 0; const ph = (t + seed * 1.37) % 4.6; return ph < 0.16 ? Math.sin(Math.PI * ph / 0.16) : 0; };
const SEED = { mother: 2.9, wise: 4.1 };
const LEG0 = { L: { hip: 0, knee: 0 }, R: { hip: 0, knee: 0 } };
export function stand(t = 0, o = {}, who = "mother") { const bl = (o.blinks ?? []).reduce((m, b) => Math.max(m, 1 - Math.abs(t - b - 0.06) / 0.06), 0); return { t, blink: Math.max(0, bl, o.blinks ? 0 : blinkOf(t, SEED[who], o.noBlink)), legs: LEG0, hands: {}, head: { yaw: 0, tilt: 0, nod: 0 }, expr: o.expr ?? {} }; }
const KNEEL = { L: { hip: 8, knee: 98, foot: 180 }, R: { hip: 8, knee: 98, foot: 180 } };   // kneeling: the shin flat behind, the instep on the floor
const base = (who, t, o, p) => ({ t, blink: blinkOf(t, SEED[who], o.noBlink), legs: LEG0, hands: {}, head: { yaw: 0, tilt: 0, nod: 0, ...(o.head ?? {}) }, ...p, expr: { ...(p.expr ?? {}), ...(o.expr ?? {}) }, ...(o.at ? { at: { ...(p.at ?? {}), ...o.at } } : {}) });
const sw = (a, b, k) => a + (b - a) * k;   // blend
const SIT = (h = 90) => ({ L: { hip: h, knee: 90 }, R: { hip: h - 4, knee: 92 } });   // on a chair: pelvis 46 u above the floor
const M0 = (t, o, p) => base("mother", t, o, { expr: { brow: 0.25 }, ...p });
const W0 = (t, o, p) => base("wise", t, o, { pitch: 16, bend: 10, ...p, head: { yaw: 0, tilt: 0, nod: -12, ...(o.head ?? {}) } });
export const POSES = {
  mother: {
    stand: (t, o) => M0(t, o, { legs: { L: { hip: 2, knee: 2 }, R: { hip: -3, knee: 7 } }, side: 2 }),
    sit_mend: (t, o) => M0(t, o, { at: { yaw: 40 }, root: [0, 46, -3], pitch: 14, bend: 8, seated: true, legs: SIT(), head: { yaw: 0, tilt: 3, nod: 12 }, hands: { L: { at: [5, 58, 24], pose: "hold", holds: "sock", elbow: -1 }, R: { at: [-6, 55, 20], pose: "pinch", elbow: -1 } }, hold: { kind: "sock", hand: "L", rot: 20 }, expr: { lookY: 0.7, brow: 0.15 } }),
    reach_up: (t, o) => { const k = o.k ?? 1; return M0(t, o, { at: { yaw: 25 }, pitch: -3, side: sw(0, -5, k), legs: { L: { hip: -4, knee: 3, foot: sw(0, -22, k) }, R: { hip: 4, knee: 4 } }, head: { yaw: 0, tilt: 0, nod: sw(0, -10, k) }, hands: { R: { at: [-8, sw(118, 184, k), sw(20, 18, k)], pose: "pinch", elbow: 1 }, L: { at: [14, 100, 12], pose: "open" } }, expr: { lookY: -0.8, brow: 0.2 } }); },
    doze: (t, o) => { const n = o.nod ?? 0.6; return M0(t, o, { at: { yaw: 40 }, root: [0, 46, -4], pitch: sw(10, 20, n), bend: 8, seated: true, legs: SIT(), head: { yaw: 0, tilt: sw(0, 10, n), nod: sw(8, 26, n) }, hands: { L: { at: [6, 56, 22], pose: "open", elbow: -1 }, R: { at: [-6, 52, 18], pose: "open", elbow: -1 } }, expr: { shut: true, brow: 0.3 } }); },
    run: (t, o) => { const k = o.k ?? 0; return M0(t, o, { at: { yaw: 75 }, root: [0, 79, 0], pitch: 16, twist: sw(10, -10, k), legs: { L: { hip: sw(42, -30, k), knee: sw(10, 58, k) }, R: { hip: sw(-30, 42, k), knee: sw(58, 10, k) } }, airFeet: true, head: { yaw: 0, tilt: 0, nod: 4 }, hands: { L: { at: [12, 118, sw(38, -20, k)], pose: "open", elbow: 1 }, R: { at: [-12, 118, sw(-20, 38, k)], pose: "open", elbow: 1 } }, expr: { brow: 0.9, part: 0.8 } }); },
    lean_cradle: (t, o) => M0(t, o, { at: { yaw: 62 }, root: [0, 82, -8], pitch: 52, bend: 14, legs: { L: { hip: 6, knee: 4 }, R: { hip: -2, knee: 6 } }, head: { yaw: 0, tilt: 22, nod: 35, down: 1 }, hands: { R: { at: [-7, 64, 50], pose: "palm", elbow: -1 }, L: { at: [10, 58, 12], pose: "palm", elbow: -1 } }, expr: { brow: 0.7, lookY: 1 } }),   // 4 Dec fix 12: face DOWN into the cradle (nod +35), the R hand on the hood rim, the L on her thigh; never on the baby's face
    hang_scissors: (t, o) => M0(t, o, { at: { yaw: 28 }, pitch: -2, legs: { L: { hip: 2, knee: 3 }, R: { hip: -2, knee: 5 } }, head: { yaw: 0, tilt: 0, nod: -4 }, hands: { L: { at: [6, 166, 26], pose: "pinch", elbow: 1 }, R: { at: [-7, 170, 24], pose: "pinch", elbow: 1 } }, expr: { brow: 0.4 } }),
    window_look: (t, o) => M0(t, o, { at: { yaw: 150 }, pitch: 5, legs: { L: { hip: 3, knee: 3 }, R: { hip: -2, knee: 6 } }, head: { yaw: -42, tilt: 0, nod: 0 }, hands: { R: { at: [-16, 102.5, 34], pose: "palm", elbow: -1, ang: 8 } }, expr: { brow: 0.45 } }),   // 4 Dec fix 12: the palm flat ON the sill (sill top 100 u)
    bed_sit_up: (t, o) => M0(t, o, { at: { yaw: 25 }, root: [0, 14, 0], pitch: -8, seated: true, legs: { L: { hip: 86, knee: 4 }, R: { hip: 86, knee: 4 } }, head: { yaw: 0, tilt: 0, nod: -4 }, hands: { L: { at: [12, 40, 22], pose: "grip", elbow: -1 }, R: { at: [-9, 60, 24], pose: "grip", elbow: 1 } }, expr: { open: 1.15, brow: 0.8, look: 0.6, part: 0.4 } }),
    // 4 Dec M8 (shot 16): lying on her back in the box bed, torso 84 deg back, head on a bolster (face up, profile to camera), legs flat under the quilt (no feet drawn by the board), hands on the quilt
    bed_lie: (t, o) => M0(t, o, { at: { yaw: 88 }, root: [0, 12, 0], pitch: -84, seated: true, legs: { L: { hip: 88, knee: 2 }, R: { hip: 88, knee: 2 } }, head: { yaw: 0, tilt: -62, nod: 0 }, hands: { L: { at: [12, 18, 30], pose: "palm", elbow: -1 }, R: { at: [-9, 18, 34], pose: "palm", elbow: 1 } }, expr: { open: 0, brow: 0.1 } }),
    creep: (t, o) => M0(t, o, { at: { yaw: 82 }, root: [0, 56, 4], pitch: 38, bend: 10, legs: { L: { hip: 60, knee: 100 }, R: { hip: 50, knee: 95 } }, head: { yaw: 0, tilt: 0, nod: -26 }, hands: { R: { at: [-10, 96, 34], pose: "palm", elbow: 1 }, L: { at: [9, 58, 22], pose: "open", elbow: -1 } }, expr: { brow: 0.7, look: 0.8, open: 0.9 } }),
    crack_egg: (t, o) => M0(t, o, { at: { yaw: 16 }, pitch: 10, legs: { L: { hip: 3, knee: 3 }, R: { hip: -3, knee: 7 } }, head: { yaw: 0, tilt: 0, nod: 10 }, hands: { L: { at: [8, 92, 30], pose: "hold", holds: "egg", elbow: -1 }, R: { at: [-6, 96, 32], pose: "pinch", elbow: 1 } }, expr: { lookY: 0.9, brow: 0.2 } }),
    lay_in_coals: (t, o) => { const k = o.k ?? 1; return M0(t, o, { at: { yaw: 80 }, root: [0, 40, 0], pitch: 22, bend: 8, legs: KNEEL, head: { yaw: 0, tilt: 0, nod: 8 }, hands: { R: { at: [-8, sw(40, 16, k), sw(34, 62, k)], pose: "grip", elbow: -1 }, L: { at: [8, 36, 26], pose: "palm", elbow: -1 } }, expr: { brow: 0.55, lookY: 0.5 } }); },
    // 4 Dec fix 9: seated on the hob (pelvis 46 u up, knees bent 90, shins down, both feet on the floor), torso 12 degrees back, ONE bell of skirt, the apron over the lap to the shin; head turned + tipped down, small "o" mouth
    seated_hob: (t, o) => M0(t, o, { hob: { reach: o.reach, wrist: o.wrist, seat: o.seat, tremble: o.tremble }, at: { yaw: -62 }, root: [0, 46, 0], pitch: -16, neckShort: 5, seated: true, bell: true, legs: { L: { hip: 90, knee: 90 }, R: { hip: 88, knee: 92 } }, head: { yaw: -14, tilt: 0, nod: 24 }, hands: { R: { o: [0.10, -0.10, 0.45], pose: "hold", holds: "scissors", wrap: 1, elbow: 1 }, L: { o: [0.25, -0.45, 0.0], pose: "palm", elbow: -1 } }, hold: { kind: "scissors", hand: "R", rot: -90, hot: 1 }, expr: { open: 1.1, brow: 0.8, oh: 1, lookY: 0.9 } }),
    lunge: (t, o) => M0(t, o, { at: { yaw: -70 }, root: [0, 68, 0], pitch: 22, twist: -8, legs: { L: { hip: 52, knee: 18 }, R: { hip: -20, knee: 28, foot: 18 } }, head: { yaw: 0, tilt: 0, nod: 4 }, hands: { R: { at: [-8, 114, 62], pose: "hold", holds: "scissors", elbow: 1 }, L: { at: [10, 100, -22], pose: "open", elbow: -1 } }, hold: { kind: "scissors", hand: "R", rot: -90, hot: 1 }, expr: { brow: -0.2, part: 0.4 } }),
    stand_shaking: (t, o) => { const tr = o.tremble ?? 1.2, a = Math.sin(t * 53 + 1), b = Math.cos(t * 41); return M0(t, o, { at: { yaw: -45 }, side: tr * 0.5 * a, legs: { L: { hip: 3, knee: 4 }, R: { hip: -3, knee: 8 } }, head: { yaw: 0, tilt: 0, nod: 4 }, hands: { R: { at: [-8 + tr * a, 124 + tr * b, 56], pose: "hold", holds: "scissors", elbow: 1 }, L: { at: [14, 96, 8], pose: "open", elbow: -1 } }, hold: { kind: "scissors", hand: "R", rot: -90, hot: 1 }, expr: { brow: 0.9, part: 0.5, open: 1.1 } }); },
    open_door: (t, o) => M0(t, o, { at: { yaw: 140 }, pitch: -8, legs: { L: { hip: 18, knee: 8 }, R: { hip: -16, knee: 18 } }, head: { yaw: -35, tilt: 0, nod: 0 }, hands: { R: { at: [-18, 104, 36], pose: "grip", elbow: -1 } }, expr: { brow: 0.4 } }),
    tie_thread: (t, o) => M0(t, o, { at: { yaw: 22 }, pitch: 6, legs: { L: { hip: 2, knee: 3 }, R: { hip: -2, knee: 6 } }, head: { yaw: 0, tilt: 0, nod: 12 }, hands: { L: { at: [7, 112, 26], pose: "pinch", elbow: -1 }, R: { at: [-7, 114, 24], pose: "pinch", elbow: 1 } }, expr: { lookY: 0.8, brow: 0.2 } }),
  },
  wise: {
    stand: (t, o) => W0(t, o, { legs: { L: { hip: 1, knee: 2 }, R: { hip: -1, knee: 3 } }, }),
    lean_halfdoor: (t, o) => W0(t, o, { at: { yaw: 10 }, root: [0, 75, -4], pitch: 26, bend: 10, hands: { L: { at: [-9, LEAN_DOOR_Y + 2, 56], pose: "open", elbow: 1 }, R: { at: [9, LEAN_DOOR_Y + 2.6, 59], pose: "open", elbow: -1 } } }),   // 4 Dec fix 12: two forearms folded on the door edge, a mitten hand each
    tap_egg: (t, o) => { const e = o.egg ?? [-8, 76, 34]; return W0(t, o, { at: { yaw: 30 }, pitch: 20, hands: { R: { at: e, pose: "point", crook: 1, elbow: 1, ang: -8 }, L: { at: [14, 80, 14], pose: "open", elbow: -1 } }, expr: { lookY: 0.7 } }); },
  },
};
POSES.mother.fallen_back = POSES.mother.seated_hob;   // the old name stays as an alias (the shot spec uses it)
export const POSE_NAMES = Object.fromEntries(Object.entries(POSES).map(([k, v]) => [k, Object.keys(v)]));
export function pose(who, name, t = 0, o = {}) { const g = POSES[who]?.[name]; if (!g) throw new Error(`CP.pose: no pose ${who}.${name} (have ${POSE_NAMES[who]?.join(", ")})`); return g(t, o); }
export const doorEdgeY = (at) => at.y - LEAN_DOOR_Y * (at.u ?? (at.k ?? 24 * 3) / 24);
// joints for builders (px)
export function joints(ch, pose, at) {
  const R = setup(ch, pose, at); const J = {}, Jp = {};
  const put = (k, p) => { if (p) { J[k] = [p[0], -p[1], 0]; Jp[k] = R.px(p); } };
  put("pelvis", R.pelvis); put("head", R.headC); put("neck", R.neckB); put("chest", R.levels[1].c); put("waist", R.levels[2].c); put("shoulderL", R.shL); put("shoulderR", R.shR);
  for (const S of ["L", "R"]) { const A = R.arms[S]; if (A) { put("elbow" + S, A.E); put("wrist" + S, A.W); put("grip" + S, A.grip); } put("knee" + S, R.legs[S].K); put("ankle" + S, R.legs[S].A); put("hip" + S, R.legs[S].H); }
  return { J, Jp, R };
}
export function anchors(ch, pose, at) { const { Jp } = joints(ch, pose, at); return { origin: [at.x, at.y], hip: Jp.pelvis, head: Jp.head, wristL: Jp.wristL ?? Jp.shoulderL, wristR: Jp.wristR ?? Jp.shoulderR, gripL: Jp.gripL ?? Jp.wristL, gripR: Jp.gripR ?? Jp.wristR }; }
export function faceAt(ch, pose, at) {   // px: the cheek on the camera side, the hair on top, the top of the head
  const R = setup(ch, pose, at), F = R.F, hc = R.headC, rt = (p) => R.px(add(hc, rot2(p, R.tilt))), fs = Math.sign(R.fx) || 1;
  return { cheek: rt([fs * F.rx * 0.55, 3.5]), hair: rt([0, -F.ry * 0.85]), top: rt([0, -F.ry]), chin: rt([0, F.ry * 0.95]) };
}
export const project = (p3, at, yaw = 0) => { const q = proj(p3, yaw * D2R); const k = at.u ?? at.k; return [at.x + q[0] * k, at.y + q[1] * k]; };

// =====================================================================================================================================================
// PROPS held in the hand: origin = the grip point, k px per u. Colours are M.
const PROP = { sock: { grip: [0, 0] }, scissors: { grip: [0, 0] } };
export function prop(kind, x, y, k, o = {}) {
  const T = (inner) => `<g transform="translate(${f(x)},${f(y)}) rotate(${f(o.rot ?? 0)}) scale(${f(k)})">${inner}</g>`;
  if (kind === "sock") return T(`<path d="M-4,-8 L4.4,-8 L4.4,6 Q4.6,12 10,13 Q12,16 6,17 L-2,17 Q-6,16 -4.6,9 Z" fill="${M.apron}" stroke="${INK}" stroke-width="0.7"/><path d="M-4,-8 L4.4,-8" stroke="${M.apronS}" stroke-width="1.4"/><path d="M-3,-3 L3.4,-3 M-3,0 L3.4,0" stroke="${M.apronS}" stroke-width="0.4"/><ellipse cx="1" cy="8.6" rx="2.6" ry="2" fill="${M.shawlS}" opacity="0.8"/><path d="M5,4 L9,10" stroke="${M.needle}" stroke-width="0.6"/><path d="M9,10 q1.4,2 -0.4,3.4 q-1.6,1.2 0.6,2.6" stroke="${M.thread}" stroke-width="0.45" fill="none"/>`);
  if (kind === "scissors") {
    // M9: o.heat = a CS.ironState step (22..33) + o.tl (seconds in the shot): colours, glow and core follow the ladder; step 30 (shot 30) cools red -> dull (tl 0.75) -> cold grey (tl 1.5). o.hot 0|1 = the old two states.
    let st = null; if (o.heat != null) { st = { ...ironState(o.heat, o.tl ?? 0) }; if (o.heat === 30) { const g = cl(((o.tl ?? 0) - 0.75) / 0.75, 0, 1); st.body = mix(st.body, M.ironCold, g); st.tip = mix(st.tip, M.ironCold, g); } }
    const hotv = st ? st.hot : (o.hot ?? 0), hot = hotv > 0.02, op = (o.open ?? 39) / 2, bl = st ? st.body : hot ? M.ironHot : M.ironCold, bs = st ? st.body : hot ? M.ironHot : M.ironColdS, hd = st ? st.tip : hot ? M.ironHandle : M.ironColdS, ink = 0.6;
    const blade = (sg) => `<g transform="translate(0,-6) rotate(${f(sg * op)})"><path d="M-1.5,0 L1.5,0 L0.5,-17 L-1.4,-17 Z" fill="${bl}" stroke="${INK}" stroke-width="${ink}" stroke-linejoin="round"/>${hot ? `<path d="M0,-1 L0.6,-16 L-0.4,-16 Z" fill="${st ? mix(bl, M.ironHotCore, hotv) : M.ironHotCore}"/>` : `<path d="M${sg * 0.4},-1 L${sg * 0.4},-16" stroke="${M.ironFacet}" stroke-width="0.4"/>`}</g>`;
    const ringS = (sg) => `<g transform="translate(0,-6) rotate(${f(-sg * op)})"><path d="M${f(-sg * 0.4)},0 L${f(sg * 0.6)},0 L${f(sg * 2.4)},9 L${f(sg * 1.2)},9 Z" fill="${hd}" stroke="${INK}" stroke-width="${ink}"/><ellipse cx="${f(sg * 2.4)}" cy="11" rx="2.5" ry="3" fill="none" stroke="${INK}" stroke-width="2.4"/><ellipse cx="${f(sg * 2.4)}" cy="11" rx="2.5" ry="3" fill="none" stroke="${hd}" stroke-width="1.4"/></g>`;
    return T((hot ? LK.lightBlobs(0, -14, [16, 9], M.ironHot, st ? [0.1 * hotv, 0.18 * hotv] : [0.1, 0.18], 5, 1.1) : "") + ringS(-1) + ringS(1) + blade(-1) + blade(1) + `<circle cx="0" cy="-6" r="1" fill="${bs}" stroke="${INK}" stroke-width="0.4"/>`);
  }
  return "";
}
export function held(ch, pose, at, o = {}) {   // a prop hung from a hand's grip (heldProp, logged); o falls back on pose.hold
  if (pose.hob) return hobHeld(ch, pose, at, o);
  const R = setup(ch, pose, at), h = { ...(pose.hold ?? {}), ...o }, Sd = h.hand ?? "R", A = R.arms[Sd]; if (!A || !h.kind) return "";
  const k = R.ku, g = { ...(PROP[h.kind] ?? { grip: [0, 0] }), ...(h.grip ? { grip: h.grip } : {}) }, p = heldProp({ id: h.id ?? h.kind, hand: { grip: R.px(A.grip), ang: (R.at.rot ?? 0) + A.ang }, by: `${R.at.owner ?? ch.name}.${Sd}`, grip: g.grip, k, turn: false, rot0: h.rot ?? 0 });
  return prop(h.kind, p.x, p.y, k, { rot: h.rot ?? 0, open: h.open, hot: h.hot, heat: h.heat, tl: h.tl });
}
// =====================================================================================================================================================
// hand_down (Sol ref 5): only the sleeve (moss) + the scalloped cream cuff + the open hand entering from above; the grip (palm middle) lands on o.x, o.y
export function handDown(o = {}) {
  // 4 Dec fix 10 (Fable, ref 5): frame px (1080 x 1920). Sleeve entering the top edge at x 710-985, 240 px wide, tapering to 170 px at the cuff (cuff centre 745, 760), olive (the resampled shawl hex) with one lighter fold stripe;
  // cream lace cuff 60 px long with 5 scallops + eyelets; the open hand (thumb + 3 slit lobes, no knuckles) 360 px long, fingertips at (540, 1060). Every one of these is an option; the defaults ARE the spec.
  const cuffC = o.cuff ?? [704, 852], tip = o.tip ?? [540, 1060], topX = o.top ?? [820, 950], cuffW = o.cuffW ?? 100, cuffL = o.cuffLen ?? 36, F = FIG.mother;   // 4 Dec M-CP: half the first size (sleeve 130 px at the top, cuff 100, the hand 250 px long, tips unchanged)
  const topC = [(topX[0] + topX[1]) / 2, 0], dS = unit(sub(cuffC, topC));   // sleeve axis dS
  const nn = [dS[1], -dS[0]], W = add(cuffC, mul(dS, cuffL / 2)), dH = unit(sub(tip, W)), k = len(sub(tip, W)) / F.hand;
  IS = inkScale(k); const Lt = lightOf({ light: o.light ?? "DS", ...(o.lit ? { lit: o.lit } : {}) }), S = { sk: M.mSkin, skS: M.mSkinS }, C = shawlCol();
  const U = (p) => [p[0] / k, p[1] / k], cw = (x, y) => U(add(add(cuffC, mul(nn, x)), mul(dS, y)));   // px -> u; cuff-local px (x across, y along toward the hand)
  const A = { W: U(W), ang: Math.atan2(dH[0], -dH[1]) / D2R, pose: "open", dir: dH, side: "R", h: {} };
  let s = handSvg(A, F.hand, S.sk, S.skS, Lt, { thumb: o.thumb ?? 1, seed: 97, slim: o.slim ?? 0.8 });
  // the sleeve: from the top edge (x 710-985, run on above the frame) to the cuff start, tapering to cuffW; one lighter fold stripe
  const eL = add(add(cuffC, mul(dS, -cuffL / 2)), mul(nn, -cuffW / 2)), eR = add(add(cuffC, mul(dS, -cuffL / 2)), mul(nn, cuffW / 2));
  const at = (x0, e) => { const u = (-40) / (e[1] - 0); return [x0 + (e[0] - x0) * u, -40]; };   // the edge from (x0, 0) to the cuff corner, run back to y = -40
  const sleeve = [at(topX[0], eL), at(topX[1], eR), add(eR, [0, 0]), add(lp(eR, eL, 0.5), mul(dS, 6)), eL].map(U);
  const stripe = [[topC[0] + 28, -40], [topC[0] + 66, -40], [cuffC[0] + 58, cuffC[1] - cuffL / 2 - 6], [cuffC[0] + 24, cuffC[1] - cuffL / 2 - 6]].map(U);
  s += paint(sleeve, C.c, C.s, Lt, { seed: 401, amp: 0.2, per: 14, tones: [mix(C.c, M.fire, 0.1)], pa: 0.2, inkW: 1.1, extra: `<path d="${smooth(stripe)}" fill="${mix(C.c, M.apron, 0.2)}"/>` });
  // the lace cuff: 5 scallops along the hand edge, an eyelet in each
  const sc = 5, wsc = cuffW / sc, cuff = [cw(-cuffW / 2, -cuffL / 2), cw(cuffW / 2, -cuffL / 2), cw(cuffW / 2, cuffL / 2 - 12)];
  for (let i = 0; i < sc; i++) for (let j = 1; j <= 6; j++) { const u = j / 6, x = cuffW / 2 - wsc * (i + u); cuff.push(cw(x, cuffL / 2 - 12 + 13 * Math.sin(Math.PI * u) ** 0.8)); }
  cuff.push(cw(-cuffW / 2, cuffL / 2 - 12));
  s += paint(cuff, M.apron, M.apronS, Lt, { seed: 402, amp: 0.1, per: 6, tones: false, inkW: 0.9, rim: false, wob: false });
  for (let i = 0; i < sc; i++) { const c = cw(cuffW / 2 - wsc * (i + 0.5), cuffL / 2 - 12 + 1); s += `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(4.6 / k)}" fill="${INK}"/>`; }
  return toneSvg(`<g transform="scale(${f(k)})">${s}</g>`);
}

// =====================================================================================================================================================
// THE REAL BABY + THE FARM DOG (T5, 4 Dec 2026). Standalone code-drawn figures (no skeleton), Sol ref 5 for the baby, DESIGN-BRIEF section C for both.
// Colours: LK.M only (bSkin bCheek bCurl bEye blanket blanketS blanketStripe linen linenS lace + frost / wall / INK mixed for the dog). Deterministic: hash + t.
//
// CP.baby(o) -> svg <g>   (call LK.mood(...) first; ink 5 px on screen whatever k)
//   MODEL SPACE: origin = the HEAD CENTRE, y down, 1 unit = k px; head 100 wide (rx 50, ry 47), swaddle bundle to y 338 (1 : 4 head to length), bonnet frill 162 wide.
//   o: x, y (px of the head centre; default 540,960) | k (px per unit; default 3 = Sol ref 5 head 300 px) | rot (deg about the head centre; -90 = lying, head left, feet right, as ref 5;
//      the arm then rises) | flip -1 (mirror)
//      wrap   "blanket" (default: swaddled, both arms inside) | "loose" (the arm on screen-right is free: a blanket sleeve + starfish hand = a palm + 3 stub lobes)
//      bonnet true (the mother's lace bonnet: 11-scallop frill with eyelets, cap with flower-and-dot lace, bow under the chin, ONE curl peeking at the brow; shot 4) | false (bare head, the one
//             curl on the forehead, small ears; shots 32-35)
//      eyes   "closed" (default; soft arcs) | "open" (round dark, one highlight, o.look [dx,dy] -1..1) | "sleepy" (half lids)
//      reach  0..1 one short arm up, hand open (shot 32): 0 = resting on the chest, 1 = up beside the head (implies the loose arm)
//      hum    0..1 mouth a tiny 'o' (breath-pulsed on t) + the cheeks move a little
//      fingerTap  true | 0..1 amplitude | [a,b,c] lobe lifts: the loose hand rests on the blanket at the chest and the 3 lobes tap in turn (shot 34); CP.fingerTap(t) -> [a,b,c] lifts 0..1
//      light  "fire" (lit from screen-left, warm facet; default) | "moon" (lit from the right, cold rim) | "dawn" (lit from the left, warm spill low, cool elsewhere)
//      t seconds: breath of the bundle (3.2 s) always runs; the hum and the tap need t.
//   The curl is the detail of love: auburn, one, always at the brow. Never grey skin, never yellow eyes, never an old face (Never mix the two babies).
// CP.dog(o) -> svg <g>   MODEL SPACE: origin = on the ground under the middle of the body, y down, 1 unit = 1 cm of a 50 cm collie, faces screen-right (flip -1 = left).
//   o: x, y (px of the ground point; default 540,960) | k (px per cm; default 4) | flip | light "fire"|"moon"|"dawn" | t (tremble / breath)
//      pose  "lie" (default: down, head on the forepaws, eyes half shut) | "cower" (pressed flat, hackles as 9 separate spikes, ears pinned, tail tucked, one eye showing its white, tremble on t)
//            | "growl" (stiff stand, head low, lip up showing 5 teeth, ears back, 9 hackle spikes, white tail tip)
//   Lean black-and-white collie: white blaze, ruff, socks, tail tip; ONE torn ear (the near one, a bite out of its tip); a plain rope collar with a knot. Black = INK mixed a little toward
//   M.wallS, white = M.frost mixed with M.linen (no Sol key for either).
const bdr = (v) => Math.round(v * 10) / 10, bdP = (p) => `${bdr(p[0])},${bdr(p[1])}`;
const bdSm = (pts, closed = true, ten = 0.5) => LK.smoothPath(pts, closed, ten);
const bdPoly = (pts) => "M" + pts.map(bdP).join("L") + "Z";
const bdLn = (d, col, w, op) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${bdr(w * 100) / 100}" stroke-linecap="round" stroke-linejoin="round"${op != null ? ` opacity="${op}"` : ""}/>`;
const bdFill = (d, col, op) => `<path d="${d}" fill="${col}"${op != null ? ` opacity="${op}"` : ""}/>`;
const bdEll = (c, rx, ry, N = 24, a0 = 0, a1 = 360) => Array.from({ length: N }, (_, i) => { const a = (a0 + (a1 - a0) * i / N) * D2R; return [c[0] + Math.cos(a) * rx, c[1] + Math.sin(a) * ry]; });
const bdSil = (ds, fill, iw) => ds.map((d) => bdLn(d, INK, iw * 2)).join("") + ds.map((d) => bdFill(d, fill)).join("");   // one silhouette: all ink first, then all fills
const bdLit = (light) => ({ fire: { side: -1, rim: () => M.fireSpill, tint: () => M.fire, ta: 0.16, rw: 1, wash: 0.6 }, moon: { side: 1, rim: () => M.moonRim, tint: () => M.moon, ta: 0.1, rw: 0.5, wash: 0.1 },
  dawn: { side: -1, rim: () => M.fireSpill, tint: () => M.spill, ta: 0.12, rw: 1, wash: 0.5 } }[light] ?? { side: -1, rim: () => M.fireSpill, tint: () => M.fire, ta: 0.16, rw: 1, wash: 0.6 });
// the fire side of a round form (ref 5): L = unit vector from the form toward the light, in the form's own space. A warm wash over the lit third (screen blend, flat, hand-cut) + a two-step rim crescent
// (a wide soft one, a narrow bright one) = the form minus itself shifted away from the light; the ink is re-struck over it.
const bdWash = (lit, L, c, r) => `<circle cx="${bdr(c[0] + L[0] * r * 0.95)}" cy="${bdr(c[1] + L[1] * r * 0.95)}" r="${bdr(r)}" fill="${lit.tint()}" opacity="${lit.wash}" style="mix-blend-mode:screen"/><circle cx="${bdr(c[0] + L[0] * r * 1.25)}" cy="${bdr(c[1] + L[1] * r * 1.25)}" r="${bdr(r * 0.62)}" fill="${lit.rim()}" opacity="${bdr(lit.wash * 0.75)}" style="mix-blend-mode:screen"/>`;
function bdRimDir(d, lit, L, wOut, wIn, iw) {
  const big = `x="-700" y="-400" width="1600" height="1400"`, one = (w, op) => { const id = uid("m"); return `<mask id="${id}" maskUnits="userSpaceOnUse" ${big}><rect ${big} fill="#fff"/><path d="${d}" fill="#000" transform="translate(${bdr(-L[0] * w)},${bdr(-L[1] * w)})"/></mask><path d="${d}" fill="${lit.rim()}" opacity="${op}" mask="url(#${id})"/>`; };
  return one(wOut, 0.5) + one(wIn, 0.95) + bdLn(d, INK, iw);
}
const bdW = (o, inner) => {
  const k = o.k ?? 3, fl = o.flip === -1 ? -1 : 1;
  return toneSvg(`<g transform="translate(${f(o.x ?? 540)},${f(o.y ?? 960)}) rotate(${f(o.rot ?? 0)}) scale(${f(k * fl)},${f(k)})">${inner}</g>`);
};

// ---------------------------------------------------------------- baby
const BD_TAP = [0, -1, 1, 2, -1, 0, 1, -1];     // which lobe taps on each of 8 steps (-1 = a rest)
export function fingerTap(t = 0) {
  const sp = t * 4.8, st = Math.floor(sp), u = sp - st, lobe = BD_TAP[((st % 8) + 8) % 8], r = [0, 0, 0];
  if (lobe >= 0) r[lobe] = Math.sin(Math.PI * Math.min(1, u * 1.15)) ** 1.5;
  return r;
}
function bdHand(c, ang, o) {   // starfish: a round palm + 3 stub lobes fanned around `ang` (deg, 0 = pointing down), one silhouette. lift[0..2] raises a lobe
  const sc = o.sc ?? 1, pr = 10.2 * sc, lift = o.lift ?? [0, 0, 0], spread = o.spread ?? 38, iw = o.iw, ds = [], fills = [], sh = [];
  ds.push(bdSm(bdEll(c, pr, pr * 0.95, 14), true, 0.5));
  [-1, 0, 1].forEach((s, i) => {
    const L = (s === 0 ? 14 : 12.4) * sc * (1 + 0.12 * lift[i]), a = (ang + s * spread + (s === 0 ? 0 : s * 4 * lift[i])) * D2R, dx = Math.sin(a), dy = Math.cos(a);
    const base = [c[0] + dx * pr * 0.45, c[1] + dy * pr * 0.45], tip = [c[0] + dx * (pr * 0.6 + L), c[1] + dy * (pr * 0.6 + L)], mid = [(base[0] + tip[0]) / 2 + dy * 0.7 * s, (base[1] + tip[1]) / 2 - dx * 0.7 * s];
    ds.push(bdSm(LK.taperPts([base, mid, tip], 10, 8, 0.7, 5 + i), true, 0.4));
    if (o.shadow) sh.push(`<ellipse cx="${bdr(tip[0] + 1.2)}" cy="${bdr(tip[1] + 2)}" rx="4.6" ry="2.4" fill="${M.blanketS}" opacity="${bdr(0.8 * (1 - lift[i]))}"/>`);
  });
  return sh.join("") + bdSil(ds, M.bSkin, iw) + bdFill(bdSm(bdEll([c[0] + 1.6, c[1] + 2.2], pr * 0.8, pr * 0.65, 12), true), M.bCheek, 0.32)   // a soft pink patch in the palm
    + bdLn(`M${bdP([c[0] - 2, c[1] - 1])} Q${bdP([c[0], c[1] + 1.5])} ${bdP([c[0] + 2.4, c[1] - 0.4])}`, INK, iw * 0.45, 0.5);
}
function bdBonnetBack(iw, lit) {   // frill (11 scallops, an eyelet each) + the cap disc: behind the face
  const N = 11, R0 = 155, R1 = 385, C = [0, -2], base = [72, 74], peak = 9.5, out = [], eyes = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < 8; j++) { const u = j / 8, a = (R0 + (R1 - R0) * (i + u) / N) * D2R, r = peak * Math.sin(Math.PI * u) ** 0.7; out.push([C[0] + Math.cos(a) * (base[0] + r), C[1] + Math.sin(a) * (base[1] + r)]); }
  { const a = R1 * D2R; out.push([C[0] + Math.cos(a) * base[0], C[1] + Math.sin(a) * base[1]]); }
  for (let i = 0; i <= 16; i++) { const a = (R1 - (R1 - R0) * i / 16) * D2R; out.push([C[0] + Math.cos(a) * 62, C[1] + Math.sin(a) * 65]); }
  for (let i = 0; i < N; i++) { const a = (R0 + (R1 - R0) * (i + 0.5) / N) * D2R; eyes.push([C[0] + Math.cos(a) * 75.5, C[1] + Math.sin(a) * 77.5]); }
  let s = bdFill(bdPoly(out), M.lace) + bdFill(bdPoly(out), M.linenS, 0.18).replace("<path", `<path transform="translate(${-lit.side * -2.4} 1.4)"`) + bdLn(bdPoly(out), INK, iw * 1.1);
  eyes.forEach((p) => { s += `<circle cx="${bdr(p[0])}" cy="${bdr(p[1])}" r="1.7" fill="${INK}"/>`; });
  const cap = bdEll(C, 63, 65.5, 30);
  s += LK.paint(cap, { id: uid("c"), fill: M.linen, shade: M.linenS, side: lit.side, off: 3, ink: iw * 1.1, seed: 41, kd: 0.3, cols: [M.linenS], np: 2, pa: 0.16 });
  return s;
}
function bdBonnetFront(iw, lit) {  // the cap band over the forehead (ring around the face) with lace dots + flower motifs, then the bow
  const hole = bdSm(bdEll([0, 7], 49.5, 42, 28), true, 0.5), outer = bdSm(bdEll([0, -2], 63, 65.5, 30), true, 0.5), id = uid("f"); let ex = "";
  for (let i = 0; i <= 22; i++) { const a = (R_(i, 22) ) * D2R; ex += `<circle cx="${bdr(Math.cos(a) * 58.5)}" cy="${bdr(-2 + Math.sin(a) * 61)}" r="1.05" fill="${INK}"/>`; }
  for (let i = 0; i < 5; i++) { const a = (215 + 110 * i / 4) * D2R, c = [Math.cos(a) * 54, -2 + Math.sin(a) * 56];
    if (i % 2 === 0) { for (let q = 0; q < 4; q++) { const b = (q * 90 + 45) * D2R; ex += `<circle cx="${bdr(c[0] + Math.cos(b) * 2.7)}" cy="${bdr(c[1] + Math.sin(b) * 2.7)}" r="2" fill="${INK}"/>`; } ex += `<circle cx="${bdr(c[0])}" cy="${bdr(c[1])}" r="0.8" fill="${M.lace}"/>`; }
    else ex += `<circle cx="${bdr(c[0])}" cy="${bdr(c[1])}" r="1.5" fill="${INK}"/>`; }
  const ring = `<clipPath id="${id}"><path fill-rule="evenodd" clip-rule="evenodd" d="${outer} ${hole}"/></clipPath><path fill-rule="evenodd" d="${outer} ${hole}" fill="${M.linen}"/><g clip-path="url(#${id})">`
    + `<path d="${hole}" fill="none" stroke="${M.linenS}" stroke-width="${bdr(5 + 0)}" opacity="0.5" transform="translate(${-lit.side * 1.6} 1)"/>${ex}</g>`;
  return ring + bdLn(hole, INK, iw * 1.0);
}
const R_ = (i, n) => 160 + 220 * i / n;
function bdBow(iw) {
  const k = [0, 60], L = (sx) => bdSm([k, [k[0] + sx * 10, k[1] - 7], [k[0] + sx * 21, k[1] - 3.5], [k[0] + sx * 18, k[1] + 4.5], [k[0] + sx * 6, k[1] + 2.5]], true, 0.5);
  const T = (sx) => bdSm(LK.taperPts([[k[0] + sx * 1, k[1] + 2], [k[0] + sx * 6, k[1] + 20], [k[0] + sx * 9, k[1] + 38]], 6, 5, 0, 3 + sx), true, 0.4);
  return bdSil([T(-1), T(1), L(-1), L(1)], M.lace, iw * 0.8) + `<ellipse cx="0" cy="${k[1]}" rx="4.2" ry="3.8" fill="${M.lace}" stroke="${INK}" stroke-width="${bdr(iw * 0.8 * 100) / 100}"/>`
    + bdLn(`M-5.5,${k[1]} Q-12,${k[1] - 3} -15.5,${k[1] + 1} M5.5,${k[1]} Q12,${k[1] - 3} 15.5,${k[1] + 1}`, M.linenS, iw * 0.4, 0.8);
}
function bdCurl(c, sc, iw, flipx = 1) {   // ONE auburn curl: a tapered spiral stroke
  const pts = []; for (let i = 0; i <= 12; i++) { const u = i / 12, a = (-100 + 400 * u) * D2R, r = (11 - 8 * u) * sc; pts.push([c[0] + flipx * (Math.cos(a) * r * 0.85 + 2 * sc * (1 - u)), c[1] + Math.sin(a) * r * 1.1]); }
  const d = bdSm(LK.taperPts(pts, 6.4 * sc, 3.2 * sc, 0.8 * sc, 17), true, 0.4);
  return bdLn(d, INK, iw * 1.7) + bdFill(d, M.bCurl) + bdLn(bdSm(pts.slice(1, 8), false, 0.5), mix(M.bCurl, M.spill, 0.35), 1.1 * sc, 0.8);
}
function bdFace(o, iw, lit, t) {
  const eyes = o.eyes ?? "closed", hum = o.hum ?? 0, look = o.look ?? [0, 0], pulse = Math.sin(t * 2 * Math.PI * 2.1), cheekP = hum * (0.5 + 0.5 * pulse), turn = o.faceTurn ?? [0, 0];
  let s = "";
  for (const sx of [-1, 1]) {   // the blush: round, flat; moves a little with the hum
    s += `<ellipse cx="${bdr(sx * (30 + 1.6 * cheekP))}" cy="${bdr(21 + 0.8 * cheekP)}" rx="${bdr(11 + 1.3 * cheekP)}" ry="${bdr(9.6 + 1.1 * cheekP)}" fill="${M.bCheek}" opacity="0.92"/>`;
  }
  for (const sx of [-1, 1]) {
    const c = [sx * 17.5, 5], sq = sx * turn[0] > 0 ? 1.06 : 1 - 0.2 * Math.abs(turn[0]), es = s.length; // 3/4 turn (4 Dec fix 10): the far eye narrows, the near one widens
    if (eyes === "closed") s += bdLn(`M${bdP([c[0] - 6.4, c[1] - 1.2])} Q${bdP([c[0], c[1] + 5.8])} ${bdP([c[0] + 6.4, c[1] - 1.2])}`, INK, iw * 1.15)
      + bdLn(`M${bdP([c[0] + sx * 6, c[1] - 0.6])} l${sx * 2.4},${-1.4}`, INK, iw * 0.7, 0.8);
    else {
      const pc = [c[0] + look[0] * 2.7, c[1] + look[1] * 2.4], id = uid("e");
      s += `<ellipse cx="${bdr(pc[0])}" cy="${bdr(pc[1])}" rx="5.6" ry="${eyes === "sleepy" ? 5.2 : 5.9}" fill="${M.bEye}"/>`;
      if (eyes === "open") s += `<circle cx="${bdr(pc[0] + 1.9)}" cy="${bdr(pc[1] - 2.1)}" r="1.7" fill="${M.lace}"/>`;
      else s += `<clipPath id="${id}"><ellipse cx="${bdr(pc[0])}" cy="${bdr(pc[1])}" rx="5.6" ry="5.2"/></clipPath><g clip-path="url(#${id})"><path d="M${bdP([pc[0] - 7, pc[1] - 8])} H${bdr(pc[0] + 7)} V${bdr(pc[1] - 0.6)} Q${bdr(pc[0])},${bdr(pc[1] - 2.8)} ${bdr(pc[0] - 7)},${bdr(pc[1] - 0.6)}Z" fill="${M.bSkin}"/></g>`
        + bdLn(`M${bdP([pc[0] - 6.2, pc[1] - 0.7])} Q${bdP([pc[0], pc[1] - 3.2])} ${bdP([pc[0] + 6.2, pc[1] - 0.7])}`, INK, iw * 1.0) + `<circle cx="${bdr(pc[0] + 1.8)}" cy="${bdr(pc[1] + 1.4)}" r="1.1" fill="${M.lace}" opacity="0.9"/>`;
    }
    if (sq !== 1) { const chunk = s.slice(es); s = s.slice(0, es) + `<g transform="translate(${bdr(c[0])} ${bdr(c[1])}) scale(${bdr(sq * 100) / 100} 1) translate(${bdr(-c[0])} ${bdr(-c[1])})">${chunk}</g>`; }
  }
  s += bdLn(`M-2.4,15.6 Q0,17.6 2.4,15.6`, INK, iw * 0.55, 0.75);   // a tiny nose line
  if (hum > 0.02) { const ry = 3.6 + 1.2 * hum + 0.8 * hum * pulse, rx = 2.5 + 1.4 * hum; s += `<ellipse cx="0" cy="${bdr(29)}" rx="${bdr(rx)}" ry="${bdr(ry)}" fill="${mix(INK, M.bCheek, 0.45)}" stroke="${INK}" stroke-width="${bdr(iw * 0.8 * 100) / 100}"/>`; }
  else s += bdLn(`M-6.2,27.4 Q-2.8,31.2 0,30 Q2.8,31.2 6.2,27.4`, INK, iw * 0.95);
  return turn[0] || turn[1] ? `<g transform="translate(${bdr(turn[0] * 17)} ${bdr(turn[1] * 9)}) scale(${bdr(1 - 0.24 * Math.abs(turn[0]))} ${bdr(1 - 0.1 * Math.abs(turn[1]))})">${s}</g>` : s;   // 3/4: shifted toward the turn and the whole face narrowed (the far cheek turns away)
}
export function baby(o = {}) {
  const k = o.k ?? 3, iw = 5 / k, lit = bdLit(o.light), t = o.t ?? 0, br = Math.sin(t * Math.PI * 2 / 3.2), bonnet = !!o.bonnet, tap = o.fingerTap;
  const th0 = (o.rot ?? 0) * D2R, fl0 = o.flip === -1 ? -1 : 1, Lm = [lit.side * Math.cos(th0) / fl0, -lit.side * Math.sin(th0)];   // toward the light, in the baby's own space (lying: the light is on the model's top)
  const hr = o.headRot ?? (o.rot ? -o.rot * 0.85 : 0), Lh = [Lm[0] * Math.cos(hr * D2R) + Lm[1] * Math.sin(hr * D2R), -Lm[0] * Math.sin(hr * D2R) + Lm[1] * Math.cos(hr * D2R)];
  const reach = cl(o.reach ?? 0, 0, 1), loose = o.wrap === "loose" || reach > 0 || !!tap;
  let s = "";
  // ---- the bundle (blanket): breathes on t
  const bw = o.bw ?? 1, bl = o.bl ?? 1, bx = o.bx ?? 0, sy = (y) => 38 + (y - 38) * bl, stripeY = o.stripeY ?? 196;   // 4 Dec I10: bundle width / length scales + model-x offset (a flatter swaddle that sits lower than the head centre)
  const B = [[-34, 40], [-62, 52], [-74, 86], [-78, 150], [-74, 230], [-60, 300], [-30, 332], [0, 338], [30, 332], [60, 300], [74, 230], [78, 150], [74, 86], [62, 52], [34, 40], [0, 38]].map(([x, y]) => [bx + x * bw, sy(y)]);
  const bid = uid("b"), bd = bdSm(B, true, 0.42);
  const stripe = `<g transform="translate(${bx} 0) scale(${bw} 1)"><path d="M-90,${stripeY} Q0,${stripeY + 12} 90,${stripeY} L90,${stripeY + 37} Q0,${stripeY + 50} -90,${stripeY + 37}Z" fill="${M.blanketStripe}"/><path d="M-90,${stripeY} Q0,${stripeY + 12} 90,${stripeY}" stroke="${INK}" stroke-width="${bdr(iw * 0.55 * 100) / 100}" fill="none" opacity="0.8"/><path d="M-90,${stripeY + 37} Q0,${stripeY + 50} 90,${stripeY + 37}" stroke="${INK}" stroke-width="${bdr(iw * 0.55 * 100) / 100}" fill="none" opacity="0.8"/></g>`;
  const folds = bdLn(`M-62,56 Q-10,98 40,160 Q62,196 70,250`, INK, iw * 0.8, 0.85) + bdLn(`M-70,300 Q-20,284 40,292 Q62,296 72,280`, INK, iw * 0.7, 0.8)
    + bdFill(bdSm([[-62, 56], [-10, 98], [40, 160], [70, 250], [76, 150], [60, 90], [20, 56]], true, 0.4), M.blanketS, 0.26)       // the wrap flap: one shade patch over the lap
    + bdLn(`M-72,120 Q-30,170 -22,250`, M.blanketS, iw * 0.9, 0.55);
  s += `<g transform="translate(0 ${bdr(-0.5 * br)}) translate(0,40) scale(${bdr(1 + 0.008 * br)},${bdr(1 + 0.018 * br)}) translate(0,-40)">`
    + LK.paint(B, { id: bid, fill: M.blanket, shade: M.blanketS, side: lit.side, off: 9, ink: iw, seed: 61, kd: 0.3, ten: 0.42, cols: [M.blanketS], np: 2, pa: 0.14, 
      extra: stripe + `<g transform="translate(${bx} 38) scale(${bw} ${bl}) translate(0 -38)">${folds}</g>` + bdWash(lit, Lm, [bx, 38 + 152 * bl], 120 * Math.max(bw, bl * 0.8)) + (o.light === "dawn" || !o.light || o.light === "fire" ? `<path d="${bdSm([[-90, 250], [-90, 400], [-30, 400], [-50, 300], [-72, 250]], true, 0.4)}" fill="${lit.tint()}" opacity="${lit.ta}"/>` : "") }) + bdRimDir(bd, lit, Lm, 5 + 8 * lit.rw, 2.4 + 2.4 * lit.rw, iw) + `</g>`;
  // ---- the free arm + hand (screen-right), drawn over the bundle
  const arm = () => {
    if (reach > 0 && !tap) {   // 4 Dec fix 10: ONE tapered arm from the swaddle's upper edge by the chin, 50 u (150 px at k 3) long, 20 -> 14 u thick, a hand of 25 u (75 px) with thumb + 3 stub lobes
      const S = o.armS ?? [bx + 56 * bw, 36], hs = o.handS ?? 0.83, aw = o.armW ?? 1, hc0 = 6.5 * hs; let dir, L = 50;
      if (o.reachTo) {   // the screen point the hand centre must meet: into the model's space
        const fl = o.flip === -1 ? -1 : 1, r = (o.rot ?? 0) * D2R, dx = o.reachTo[0] - (o.x ?? 540), dy = o.reachTo[1] - (o.y ?? 960), T = [(dx * Math.cos(r) + dy * Math.sin(r)) / (k * fl), (-dx * Math.sin(r) + dy * Math.cos(r)) / k];
        const v = [T[0] - S[0], T[1] - S[1]], D = Math.hypot(v[0], v[1]) || 1; dir = [v[0] / D, v[1] / D]; L = cl(D - hc0, 24, 58);
      } else { const ph = reach * 150 * D2R; dir = [Math.sin(ph), Math.cos(ph)]; L = lerp(40, 50, reach); }
      const wr = [S[0] + dir[0] * L, S[1] + dir[1] * L], elb = [S[0] + dir[0] * L * 0.5 + dir[1] * 0.8, S[1] + dir[1] * L * 0.5 - dir[0] * 0.8];
      const slv = bdSm(LK.taperPts([S, elb, wr], 20 * aw, 14 * aw, 1.5, 9), true, 0.45);
      let a = `<path d="${slv}" fill="none" stroke="${INK}" stroke-width="${bdr(iw * 2 * 100) / 100}" stroke-linejoin="round"/>` + bdFill(slv, M.blanket)
        + bdFill(bdSm(LK.taperPts([[S[0] + dir[1] * -4, S[1] + dir[0] * 4], [elb[0] + dir[1] * -3, elb[1] + dir[0] * 3], [wr[0] + dir[1] * -3, wr[1] + dir[0] * 3]], 6, 4, 0, 4), true, 0.45), M.blanketS, 0.6);
      a += bdLn(`M${bdP([wr[0] - dir[1] * 7, wr[1] + dir[0] * 7])} Q${bdP([wr[0] + dir[0] * 1.6, wr[1] + dir[1] * 1.6])} ${bdP([wr[0] + dir[1] * 7, wr[1] - dir[0] * 7])}`, INK, iw * 0.7, 0.8);
      return a + bdHand([wr[0] + dir[0] * hc0, wr[1] + dir[1] * hc0], Math.atan2(dir[0], dir[1]) / D2R, { iw, lift: [0, 0, 0], spread: 36, sc: hs });
    }
    const S = [50, 86], wr = tap ? [32, 134] : [lerp(34, 86, reach) + 0, lerp(128, 54, reach)], elb = tap ? [60, 122] : [lerp(66, 80, reach), lerp(112, 78, reach)];
    const slv = bdSm(LK.taperPts([S, elb, wr], 20, 15, 1.5, 9), true, 0.45);
    let a = `<path d="${slv}" fill="none" stroke="${INK}" stroke-width="${bdr(iw * 2 * 100) / 100}" stroke-linejoin="round"/>` + bdFill(slv, M.blanket)
      + bdFill(bdSm(LK.taperPts([[S[0] + 5, S[1] + 2], [elb[0] + 4, elb[1]], [wr[0] + 4, wr[1] - 2]], 6, 4, 0, 4), true, 0.45), M.blanketS, 0.6);
    // cuff fold at the wrist
    const dxy = [wr[0] - elb[0], wr[1] - elb[1]], L = Math.hypot(dxy[0], dxy[1]) || 1, nx = -dxy[1] / L, ny = dxy[0] / L;
    a += bdLn(`M${bdP([wr[0] - nx * 7.4, wr[1] - ny * 7.4])} Q${bdP([wr[0] + dxy[0] / L * 1.6, wr[1] + dxy[1] / L * 1.6])} ${bdP([wr[0] + nx * 7.4, wr[1] + ny * 7.4])}`, INK, iw * 0.7, 0.8);
    const ha = tap ? -22 : Math.atan2(dxy[0], dxy[1]) / D2R;   // lobes point away from the elbow (bdHand: 0 = down, + toward screen-right)
    const hc = [wr[0] + dxy[0] / L * 6.5, wr[1] + dxy[1] / L * 6.5], ft = tap ? (Array.isArray(tap) ? tap : tap === true ? fingerTap(t) : fingerTap(t).map((v) => v * tap)) : [0, 0, 0];
    a += bdHand(hc, ha, { iw, lift: ft, shadow: !!tap, spread: tap ? 34 : 36 });
    return a;
  };
  // the head sits over the bundle top; a collar roll under the chin
  const head = bdEll([0, 0], 50, 47, 30).map(([x, y]) => [x * (1 + 0.04 * Math.max(0, y / 47) * 0 ), y * (y > 0 ? 1 + 0.03 : 1)]);
  const hid = uid("h"), ears = [-1, 1].map((sx) => LK.paint(bdEll([sx * 49.5, 7], 6.5, 8.6, 12), { id: uid("r"), fill: M.bSkin, shade: M.bCheek, side: -sx, off: 1.6, ink: iw * 0.8, seed: 71 + sx, kd: 0.3 })).join("");
  const rim = lit.rim();
  const face = bdFace(o, iw, lit, t);
  let h = (bonnet ? "" : ears) + LK.paint(head, { id: hid, fill: M.bSkin, shade: mix(M.bSkin, M.bCheek, 0.55), side: lit.side, off: 6, ink: iw * 1.1, seed: 31, kd: 0.3, cols: [M.bCheek], np: 1, pa: 0.12, extra: face + bdWash(lit, Lh, [0, 4], 58) }) + bdRimDir(bdSm(head, true, 0.5), lit, Lh, 4 + 5 * lit.rw, 2 + 1.8 * lit.rw, iw * 1.1);
  const curl = bonnet ? bdCurl([-15, -29], 0.62, iw) : bdCurl([-21, -38], 1.0, iw);
  const hg = (x) => hr ? `<g transform="rotate(${f(hr)})">${x}</g>` : x;   // lying (rot -90): the head stays near upright, as in ref 5
  s = s + (loose ? arm() : "")                                                                      // bundle then arm, then the collar/head
    + (bonnet ? hg(bdBonnetBack(iw, lit)) : o.collar === false ? "" : bdLn(`M-44,50 Q0,64 44,50`, M.blanketS, 12, 0.9) + bdLn(`M-46,46 Q0,66 46,46`, INK, iw * 1.0, 0.9))
    + hg(h + (bonnet ? curl + bdBonnetFront(iw, lit) + bdBow(iw) : curl));
  return bdW(o, `<g>${s}</g>`);
}

// CP.pillow({ x0, y0, x1, y1 }) -> svg: the folded blanket the real baby's head rests on (Sol ref 5; fix 10 default box x 18-271, y 1280-1452 px): M.blanket, a shade under-fold, 2 fold lines, one even ink outline.
export function pillow(o = {}) {
  const x0 = o.x0 ?? 18, y0 = o.y0 ?? 1280, x1 = o.x1 ?? 271, y1 = o.y1 ?? 1452, w = x1 - x0, h = y1 - y0, iw = 4.5;
  const body = bdSm([[x0 + w * 0.12, y0 + h * 0.04], [x0 + w * 0.55, y0], [x1 - w * 0.05, y0 + h * 0.1], [x1, y0 + h * 0.5], [x1 - w * 0.04, y1 - h * 0.08], [x0 + w * 0.5, y1], [x0 + w * 0.1, y1 - h * 0.02], [x0, y0 + h * 0.55], [x0 + w * 0.02, y0 + h * 0.22]], true, 0.45);
  const fold = bdSm([[x0 + w * 0.03, y0 + h * 0.58], [x0 + w * 0.4, y0 + h * 0.5], [x1 - w * 0.03, y0 + h * 0.56], [x1 - w * 0.03, y1 - h * 0.1], [x0 + w * 0.5, y1 - h * 0.02], [x0 + w * 0.03, y1 - h * 0.08]], true, 0.4), id = uid("p");
  return toneSvg(`<clipPath id="${id}"><path d="${body}"/></clipPath><path d="${body}" fill="${M.blanket}"/><g clip-path="url(#${id})"><path d="${fold}" fill="${M.blanketS}" opacity="0.55"/>${bdLn(`M${bdr(x0)},${bdr(y0 + h * 0.55)} Q${bdr(x0 + w * 0.5)},${bdr(y0 + h * 0.46)} ${bdr(x1)},${bdr(y0 + h * 0.54)}`, INK, iw * 0.7, 0.85)}${bdLn(`M${bdr(x0)},${bdr(y0 + h * 0.8)} Q${bdr(x0 + w * 0.5)},${bdr(y0 + h * 0.74)} ${bdr(x1)},${bdr(y0 + h * 0.8)}`, INK, iw * 0.6, 0.7)}</g>${bdLn(body, INK, iw)}`);
}
// ---------------------------------------------------------------- dog (cm, y up in the tables, converted to svg y down by dY)
const dY = (pts) => pts.map(([x, y]) => [x, -y]);
const bdDogCol = () => ({ blk: mix(INK, M.wallS, 0.1), blkS: mix(INK, M.wallS, 0.04), blkL: mix(INK, M.wallS, 0.34), wht: mix(M.lace, M.linen, 0.45), whtS: mix(M.linenS, M.linen, 0.4), rope: M.blanket, ropeS: M.blanketS, gum: mix(INK, M.bCheek, 0.55) });
function bdSpikes(base, iw, col, seed, wS = 1) {   // 9 short FUR TUFTS (not saw teeth): each [x, y, lean deg, height] a curled, overlapping lock with its own ink, wider at the root than the tip
  return base.map(([x, y, lean, h], i) => { const a = lean * D2R, sx = Math.sin(a), w = (1.9 + hash(seed + i) * 0.6) * wS, tip = [x + sx * h * 1.1 + 0.5, -y - Math.cos(a) * h];
    const d = `M${bdr(x - w)},${bdr(-y + 1.6)} Q${bdr(x - w * 0.8 + sx * h * 0.3)},${bdr(-y - h * 0.5)} ${bdP(tip)} Q${bdr(x + w * 0.5 + sx * h * 0.9)},${bdr(-y - h * 0.3)} ${bdr(x + w * 0.2 + sx * h * 0.6)},${bdr(-y - h * 0.1)} Q${bdr(x + w * 0.9)},${bdr(-y + 0.4)} ${bdr(x + w * 1.1)},${bdr(-y + 1.6)}Z`;
    return bdLn(d, INK, iw * 1.5) + bdFill(d, col); }).join("");
}
function bdTeeth(pts, iw, col) { return pts.map(([x, y, w, h]) => `<path d="M${bdr(x - w / 2)},${bdr(y)} L${bdr(x + w / 2)},${bdr(y)} L${bdr(x + w * 0.1)},${bdr(y + h)}Z" fill="${col}" stroke="${INK}" stroke-width="${bdr(iw * 0.55 * 100) / 100}" stroke-linejoin="round"/>`).join(""); }
// a closed polygon (y up) resampled every `step` cm with every other point pushed out along the normal: a fur edge of soft tufts
function dgFringe(pts, step, depth, seed, soft = false) {   // soft (opt-in, Sol P2 fix 2): a few UNEVEN rounded tufts (every 3rd point, depth 0.4-1.5 x), the points between stay on the edge: no zigzag
  const n = pts.length, L = pts.map((a, i) => Math.hypot(pts[(i + 1) % n][0] - a[0], pts[(i + 1) % n][1] - a[1])), per = L.reduce((m, v) => m + v, 0), N = Math.max(8, Math.round(per / step));
  const cx = pts.reduce((m, p) => m + p[0], 0) / n, cy = pts.reduce((m, p) => m + p[1], 0) / n, out = []; let i = 0, acc = 0;
  for (let k = 0; k < N; k++) {
    const s = per * k / N; while (acc + L[i] < s) { acc += L[i]; i = (i + 1) % n; }
    const a = pts[i], b = pts[(i + 1) % n], u = (s - acc) / (L[i] || 1), p = [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], tl = L[i] || 1;
    let nx = (b[1] - a[1]) / tl, ny = -(b[0] - a[0]) / tl; if (nx * (p[0] - cx) + ny * (p[1] - cy) < 0) { nx = -nx; ny = -ny; }
    const d = soft ? (k % 3 === 1 ? depth * (0.4 + 1.1 * hash(seed + k)) : k % 3 === 0 ? -depth * 0.15 : depth * 0.12 * hash(seed + k + 7)) : k % 2 ? depth * (0.75 + 0.5 * hash(seed + k)) : -depth * 0.3; out.push([p[0] + nx * d, p[1] + ny * d]);
  }
  return out;
}
const dgInset = (pts, s, dx = 0, dy = 0) => { const cx = pts.reduce((m, p) => m + p[0], 0) / pts.length, cy = pts.reduce((m, p) => m + p[1], 0) / pts.length; return pts.map(([x, y]) => [cx + (x - cx) * s + dx, cy + (y - cy) * s + dy]); };
const dgSock = (x0, x1, yt, n = 3) => { const pts = [[x0, -1], [x0, yt]]; for (let i = 0; i < n; i++) { pts.push([lerp(x0, x1, (i + 0.5) / n), yt + 2.4]); if (i < n - 1) pts.push([lerp(x0, x1, (i + 1) / n), yt - 0.2]); } pts.push([x1, yt], [x1, -1]); return pts; };
// the white ruff: a fringed back layer in the shade tone, a lighter front layer pushed toward the light, a few combed strokes; drawn over the body, outside its clip
function dgRuff(poly, iw, C, lit, seed, soft = false) {
  const back = bdSm(dY(dgFringe(poly, soft ? 3.4 : 5.2, soft ? 2.6 : 2.2, seed, soft)), true, soft ? 0.5 : 0.4), front = bdSm(dY(dgFringe(dgInset(poly, 0.8, lit.side * 1.4, 0.8), soft ? 3.2 : 4.6, soft ? 2.2 : 1.8, seed + 40, soft)), true, soft ? 0.5 : 0.4);
  let s = bdLn(back, INK, iw * 1.7) + bdFill(back, C.whtS) + bdFill(front, C.wht) + bdFill(front, lit.tint(), lit.ta * 0.5);
  const inner = dgInset(poly, 0.7), cx = inner.reduce((m, p) => m + p[0], 0) / inner.length, cy = inner.reduce((m, p) => m + p[1], 0) / inner.length;
  inner.forEach(([x, y], i) => { if (i % 2) return; const tx = lerp(x, cx, 0.3), ty = lerp(y, cy, 0.3); s += bdLn(`M${bdP([x, -y])} Q${bdP([(x + tx) / 2 + 0.8, -(y + ty) / 2])} ${bdP([tx, -ty])}`, C.whtS, iw * 0.65, 0.7); });
  return s;
}
export function dog(o = {}) {
  const k = o.k ?? 4, iw = 5 / k, pose = o.pose === "stand" ? "growl" : (o.pose ?? "lie"), lit = bdLit(o.light), t = o.t ?? 0, C = bdDogCol(), br = Math.sin(t * Math.PI * 2 / 3.0);
  const tm = o.tremble ?? 1, tr = pose === "cower" ? { x: 0.32 * tm * Math.sin(t * 61), y: 0.22 * tm * Math.sin(t * 47 + 1) } : { x: 0, y: 0 };   // o.tremble scales the cower shiver (default 1)
  const brAmp = o.breath ?? 0, brS = 1 + brAmp * Math.sin(t * Math.PI * 2 * (o.breathHz ?? 0.5));   // o.breath (opt-in, e.g. 0.02): the whole body rises + falls from the floor (ribcage), o.breathHz default 0.5
  const P = {};   // pose tables (cm, y up): body parts as point lists; white patches; head details
  if (pose === "growl") {   // 4 Dec fix 11: a collie braced to attack: body 80 cm (x -43..38), shoulder 50 cm, chest low and deep, legs straight under the body, head LOW and LEVEL (skull 22 cm, muzzle a third of it, pointed), ears laid back (one torn), tail tucked
    P.torso = [[28, 50], [12, 50.5], [-6, 49.5], [-22, 48.5], [-34, 47], [-41, 42], [-43, 34], [-38, 29.5], [-28, 29], [-16, 27], [-4, 24], [10, 21.5], [24, 21], [33, 24], [38, 32], [38, 42], [34, 48]];
    P.neck = [[24, 50], [36, 50], [46, 44], [53, 38.5], [54, 30], [48, 27], [40, 29], [32, 33], [26, 40]];
    P.head = [[49.5, 38], [53, 41.5], [58, 42.8], [63, 41], [66, 38.6], [70, 35.6], [73.6, 33.3], [74.4, 31.6], [72, 30.6], [66, 30.5], [60, 30.2], [54, 30.6], [50, 32.8]];
    P.jaw = [[52, 29.6], [58, 29.2], [65, 28.4], [70.5, 28.6], [72.2, 27.4], [71, 25.4], [66, 24.6], [60, 24.8], [55, 26], [52, 27.5]];
    P.mouth = [[57, 30.5], [66, 30.6], [72, 30.7], [71.4, 28.4], [64, 28.3], [58, 28.8]];
    const fore = [[26, 36], [35, 36], [36, 24], [35, 12], [36.5, 5], [40, 1.5], [39, 0], [28, 0], [27.5, 3], [29, 8], [27, 16], [25.5, 26]], hind = [[-24, 40], [-38, 40], [-43, 33], [-40, 22], [-42, 12], [-40, 4], [-36, 0.5], [-29, 0], [-29.5, 3], [-34, 6], [-34, 13], [-31, 22], [-26, 30]];
    P.legs = [fore, hind];
    P.far = [fore.map(([x, y]) => [x + 8, y - (y > 30 ? 2 : 0)]), hind.map(([x, y]) => [x + 10, y - (y > 30 ? 2 : 0)])];
    P.tail = [[-42, 40], [-46, 32], [-45, 22], [-39, 13], [-31, 9]];
    P.ear = [[53, 40.4], [56.2, 42.2], [51, 45], [45, 44.6], [41.4, 42.8], [43.4, 41.6], [41, 40], [46, 38.8], [50, 38.6]];     // laid back along the neck, torn: a bite out of its tip
    P.earFar = [[55, 42.5], [51, 47.5], [46, 49.5], [44, 47]];
    P.eye = [61.4, 37.2]; P.nose = [74, 32.8]; P.collar = [[44, 45.5], [43, 28]];
    P.ruff = [[27, 49], [38, 50], [46, 43], [51, 33], [50, 26], [45, 19], [40, 15], [35, 17], [31, 13], [26, 18], [24, 28], [25, 40]];
    P.blaze = [[55, 42], [61, 41], [66, 37.8], [72, 34.5], [74, 33.2], [73, 32.8], [68, 35.6], [63, 38.3], [58, 39.6]];
    P.socks = [dgSock(26.5, 40, 12.5), dgSock(-42, -28, 11), dgSock(34.5, 48, 12.5), dgSock(-33, -19, 11)];
    P.tip = [[-36, 15], [-28, 15], [-28, 6], [-36, 6]];
    P.spikes = Array.from({ length: 9 }, (_, i) => [30 - i * 4.3, 50 - (i > 3 ? (i - 3) * 0.15 : 0) + (i < 2 ? -0.3 : 0), [18, 8, 14, 3, 9, -2, 4, -8, -3][i], [3.4, 3, 3.9, 3.2, 3.7, 3, 3.9, 3.2, 3.5][i]]);   // 9 tufts, shoulder -> mid-back ONLY
  } else if (pose === "cower") {
    P.torso = [[22, 27], [10, 29], [-6, 28], [-22, 25], [-34, 20], [-40, 11], [-34, 2], [-12, 0], [8, 0], [22, 3], [30, 11], [30, 20]];
    P.neck = [[14, 28], [30, 30], [42, 24], [44, 12], [34, 5], [20, 10]];
    P.head = [[36, 24], [45, 25], [53, 18], [60, 11], [62, 6], [59, 2.5], [50, 2], [42, 3], [35, 9]];
    P.legs = [[[16, 12], [46, 11], [50, 6], [50, 0], [18, 0]], [[-28, 18], [-40, 14], [-36, 2], [-30, 0], [-16, 0], [-14, 6], [-22, 14]]];
    P.far = [[[24, 11], [52, 9], [56, 4], [56, 0], [26, 0]], [[-14, 14], [-24, 12], [-22, 2], [-14, 0], [-4, 0], [-4, 6]]];
    P.tail = [[-39, 8], [-36, 3], [-27, 0], [-20, 1]];
    P.ear = [[38, 26], [28, 27], [24, 23], [29, 20], [33, 18], [37, 19]];     // pinned flat back, torn at the end
    P.earFar = [[34, 22], [26, 22], [30, 18]];
    P.eye = [45, 17.5]; P.nose = [60.5, 6.5]; P.collar = [[27, 29], [36, 20]]; P.ruff = [[30, 28], [40, 24], [43, 12], [38, 7], [32, 11], [26, 8], [20, 18]]; P.blaze = [[43, 25], [53, 18], [61, 10], [58, 13], [50, 20], [44, 25]];
    P.socks = [dgSock(34, 52, 8, 3), dgSock(-30, -14, 6, 3), dgSock(40, 58, 7, 3), dgSock(-12, -3, 6, 2)];
    P.tip = [[-26, 4], [-18, 4], [-18, -1], [-26, -1]];
    P.spikes = Array.from({ length: 9 }, (_, i) => [27 - i * 3.3, 29.2 - i * 0.12, 16 - i * 3, 3 + hash(90 + i) * 1.1]);   // 9 tufts, shoulder -> mid-back ONLY
  } else {   // lie
    P.torso = [[20, 33], [4, 33], [-14, 31], [-28, 28], [-38, 20], [-41, 10], [-35, 2], [-12, 0], [10, 0], [22, 5], [27, 16], [26, 27]];
    P.neck = [[12, 35], [28, 35], [47, 27], [48, 12], [30, 8], [16, 14]];
    P.head = [[40, 24], [50, 26], [58, 18], [65, 12.5], [68, 9], [65, 5.5], [56, 4.5], [48, 5], [41, 10]];
    P.legs = [[[12, 12], [50, 10], [56, 6], [56, 0], [14, 0]], [[-25, 22], [-38, 14], [-34, 2], [-22, 0], [-8, 0], [-6, 6], [-18, 16]]];
    P.far = [[[16, 10], [54, 8], [60, 4], [60, 0], [18, 0]]];
    P.tail = [[-40, 12], [-49, 7], [-51, 1], [-44, -2], [-34, 0]];
    P.ear = [[41, 25], [32, 27], [28, 21], [31, 17], [35, 20], [37, 17], [41, 18]];   // relaxed, down-back; the torn tip
    P.earFar = [[38, 23], [31, 22], [33, 17]];
    P.eye = [52, 17]; P.nose = [66.5, 10.5]; P.collar = [[30, 34], [38, 21]]; P.ruff = [[29, 33], [42, 27], [45, 15], [40, 8], [34, 12], [28, 7], [21, 14], [20, 26]]; P.blaze = [[50, 26], [58, 18], [66, 12], [63, 15], [55, 21], [50, 26]];
    P.socks = [dgSock(34, 58, 8, 4), dgSock(-30, -8, 6, 3), dgSock(40, 62, 8, 4)];
    P.tip = [[-52, 4], [-44, 4], [-44, -3], [-52, -3]];
    P.spikes = [];
  }
  const sm = (pts, closed = true, ten = 0.4) => bdSm(dY(pts), closed, ten);
  const tailD = pose === "growl" ? bdSm(dY(dgFringe(LK.taperPts(P.tail, 5.2, 3.4, 1.8, 21), 3.8, 1.0, 33)), true, 0.35) : bdSm(LK.taperPts(dY(P.tail), 3.5, pose === "cower" ? 4.2 : 6.6, pose === "cower" ? 0.6 : 2.2, 21), true, 0.4);
  const legT = (l) => sm(l, true, 0.32);
  const mouthD = P.mouth ? sm(P.mouth, true, 0.3) : null;
  const frontParts = [sm(P.torso, true, 0.45), sm(P.neck, true, 0.45), sm(P.head, true, 0.4), ...(P.jaw ? [sm(P.jaw, true, 0.4)] : []), ...(mouthD ? [mouthD] : []), ...P.legs.map(legT), tailD];
  const backParts = [...P.far.map(legT), sm(P.earFar, true, 0.4)];
  const earD = sm(P.ear, true, 0.3), cid = uid("d"), side = lit.side, ns = P.socks.slice(0, 2), fs = P.socks.slice(2);
  const clip = `<clipPath id="${cid}">${frontParts.map((d) => `<path d="${d}"/>`).join("")}</clipPath>`;
  const whites = [sm(P.blaze, true, 0.3), ...(P.jaw ? [sm(P.jaw, true, 0.4)] : []), ...ns.map((p) => sm(p, true, 0.2)), sm(P.tip, true, 0.2)];
  const breathY = pose === "lie" ? 0.28 * br : pose === "growl" ? 0.18 * br : 0;
  let s = "";
  // far legs + far ear first (a touch darker), then ONE silhouette of the near parts
  const cid2 = uid("d");
  s += bdSil(backParts, C.blkS, iw) + `<clipPath id="${cid2}">${backParts.slice(0, -1).map((d) => `<path d="${d}"/>`).join("")}</clipPath><g clip-path="url(#${cid2})">${fs.map((p) => bdFill(sm(p, true, 0.2), C.whtS)).join("")}</g>`;
  s += `<g transform="translate(${bdr(tr.x)} ${bdr(tr.y + breathY)})${brAmp ? ` scale(${bdr(1 + (brS - 1) * 0.4)} ${bdr(brS)})` : ""}">`;
  s += bdSil(frontParts, C.blk, iw) + clip;
  s += `<g clip-path="url(#${cid})">` + frontParts.map((d) => bdFill(d, C.blkL)).join("").replace(/<path /g, `<path transform="translate(${side * 2.2} ${-0.8})" `);
  s += whites.map((d) => bdFill(d, C.wht)).join("") + whites.map((d) => bdFill(d, C.whtS, 0.5)).join("").replace(/<path /g, `<path transform="translate(${-side * 2.6} 1)" `);
  s += frontParts.map((d) => bdFill(d, lit.tint(), lit.ta * 0.7)).join("").replace(/<path /g, `<path transform="translate(${side * 2.2} ${-0.8})" `);
  s += `</g>`;
  // coat marks: a few hair strokes on the flank
  let mk = ""; for (let i = 0; i < 5; i++) { const x = -26 + i * 9 + hash(110 + i) * 3, y = -(pose === "lie" ? 18 : pose === "cower" ? 14 : 36) + hash(120 + i) * 6; mk += bdLn(`M${bdr(x)},${bdr(y)} q2.4,${bdr(2.4 + hash(130 + i) * 2)} ${bdr(0.6)},4.6`, C.blkL, iw * 0.7, 0.55); }
  s += `<g clip-path="url(#${cid})">${mk}</g>`;
  if (mouthD) s += bdFill(mouthD, mix(INK, M.chMouth, 0.55));
  // the white ruff: fringed layers over the neck and chest
  s += dgRuff(P.ruff, iw, C, lit, pose === "growl" ? 11 : pose === "cower" ? 13 : 15, !!o.soft);
  // soft rope collar: a thin rope bowed round the neck over the ruff, twist ticks, a loose knot with two short ends
  { const [ca, cb] = P.collar, mid = [(ca[0] + cb[0]) / 2, (ca[1] + cb[1]) / 2], dx = cb[0] - ca[0], dy = cb[1] - ca[1], l = Math.hypot(dx, dy) || 1; let nx = -dy / l, ny = dx / l; if (nx < 0) { nx = -nx; ny = -ny; }
    const cc = [mid[0] + nx * 3.4, mid[1] + ny * 3.4], B = (u) => [(1 - u) ** 2 * ca[0] + 2 * (1 - u) * u * cc[0] + u * u * cb[0], (1 - u) ** 2 * ca[1] + 2 * (1 - u) * u * cc[1] + u * u * cb[1]], dd = `M${bdP([ca[0], -ca[1]])} Q${bdP([cc[0], -cc[1]])} ${bdP([cb[0], -cb[1]])}`;
    s += bdLn(dd, INK, 2.4 + iw * 1.8) + bdLn(dd, C.rope, 2.4);
    for (let i = 1; i < 7; i++) { const p = B(i / 7); s += bdLn(`M${bdr(p[0] - 0.7)},${bdr(-p[1] + 1.1)} l1.4,-2.2`, C.ropeS, iw * 0.55, 0.9); }
    const kn = B(0.8), kd = `M${bdP([kn[0], -kn[1]])} q-0.6,3.4 -2.2,5.2 M${bdP([kn[0], -kn[1]])} q1.4,3.2 1.6,5.6`;
    s += bdLn(kd, INK, 1.2 + iw * 1.6) + bdLn(kd, C.rope, 1.2) + `<circle cx="${bdr(kn[0])}" cy="${bdr(-kn[1])}" r="1.7" fill="${C.rope}" stroke="${INK}" stroke-width="${bdr(iw * 0.9 * 100) / 100}"/>`; }
  // torn ear (near): over the head silhouette
  const twA = (o.ear ?? 0) * 16;   // o.ear 0..1 (opt-in): the near ear flicks up about its root (twitch)
  s += `<g${twA ? ` transform="rotate(${bdr(-twA)} ${bdr(P.ear[0][0] - 2)} ${bdr(-P.ear[0][1] + 1)})"` : ""}>` + bdLn(earD, INK, iw * 2) + bdFill(earD, mix(C.blk, C.blkL, 0.45)) + bdFill(earD, lit.tint(), lit.ta * 0.7) + bdLn(bdSm(dY([P.ear[1], lerp2(P.ear[1], P.ear[4], 0.5, 0.3), P.ear[4]]), false, 0.5), C.blkL, iw * 0.8, 0.6) + `</g>`;
  // hackles
  if (P.spikes.length) { const jx = pose === "cower" ? 0.22 * tm * Math.sin(t * 53) : 0;
    if (o.soft) { const sp = [[28, 29.4, 14, 2.6], [23.2, 29.3, -5, 3.4], [18.5, 29.1, 10, 2.1], [13, 28.9, -9, 3.1], [8.4, 28.5, 4, 2.4], [2.5, 28.2, -4, 2.9]]; s += bdSpikes(sp.map(([x, y, l, h], i) => [x + (i % 2 ? jx : -jx), y, l, h]), iw, C.blkL, 150, 1.45); }   // Sol P2 fix 2: six uneven rounded tufts
    else s += bdSpikes(P.spikes.map(([x, y, l, h], i) => [x + (i % 2 ? jx : -jx), y, l, h]), iw, C.blkL, 150); }
  // face: eye, nose, mouth
  const e = P.eye, ey = -e[1];
  // the eye: 4 % of the head length, a dark iris tucked back with a thin white crescent on the cradle (front) side
  const eyeR = (rx, ry, ir, dx) => `<ellipse cx="${bdr(e[0])}" cy="${bdr(ey)}" rx="${rx}" ry="${ry}" fill="${C.wht}" stroke="${INK}" stroke-width="${bdr(iw * 0.7 * 100) / 100}"/><ellipse cx="${bdr(e[0] - dx)}" cy="${bdr(ey + 0.05)}" rx="${ir}" ry="${bdr(ry * 0.92)}" fill="${M.bEye}"/>`;
  if (pose === "cower") s += eyeR(0.95, 0.85, 0.62, 0.3);
  else if (pose === "lie") {
    s += `<path d="M${bdr(e[0] - 3.2)},${bdr(ey + 0.2)} Q${bdr(e[0])},${bdr(ey + 2.6)} ${bdr(e[0] + 3.2)},${bdr(ey - 0.2)}" fill="none" stroke="${M.bEye}" stroke-width="${bdr(iw * 1.1 * 100) / 100}" stroke-linecap="round"/>`;
  } else s += eyeR(0.9, 0.5, 0.52, 0.28) + bdLn(`M${bdr(e[0] - 1.6)},${bdr(ey - 1.1)} Q${bdr(e[0])},${bdr(ey - 1.2)} ${bdr(e[0] + 1.8)},${bdr(ey - 0.1)}`, INK, iw * 1.1);   // a hard brow over the narrowed eye
  s += `<ellipse cx="${bdr(P.nose[0])}" cy="${bdr(-P.nose[1])}" rx="2.8" ry="2.3" fill="${INK}"/><circle cx="${bdr(P.nose[0] + 0.6)}" cy="${bdr(-P.nose[1] - 0.8)}" r="0.7" fill="${C.whtS}" opacity="0.7"/>`;
  if (pose === "growl") {   // the lip hauled up over FOUR teeth (upper fang + cheek tooth, lower fang + cheek tooth), a gum strip under the lifted lip, wrinkles over the muzzle; mouth open a little, jaw dropped
    s += `<path d="M61,-30.9 Q67,-31.6 73,-31.2 L73.4,-29.8 Q67,-29.6 61,-29.8Z" fill="${C.gum}"/>`
      + bdTeeth([[65.6, -29.9, 2.4, 2.5], [70.4, -29.7, 2.8, 4.0]], iw, C.wht) + bdTeeth([[66.6, -28.5, 2.1, -2.3], [71.6, -28.2, 2.3, -3.4]], iw, C.wht)
      + bdLn(`M57,-30.4 Q65,-31.3 73,-31.2`, INK, iw * 1.0) + bdLn(`M69.4,-35.6 q2.6,-1.4 4.4,0.2 M66.2,-37.4 q2.4,-1.2 4,0 M63,-39 q2,-1 3.4,0`, INK, iw * 0.8, 0.7)
      + bdLn(`M50,-28 Q55,-27.2 57,-27`, INK, iw * 0.9);
  } else if (pose === "cower") {
    const lp_ = o.lip ?? 0;   // o.lip 0..1 (opt-in): the upper lip curls up over one fang on the growl
    if (lp_ > 0.02) s += `<path d="M60.5,${bdr(-4.2 - 1.2 * lp_)} Q57,${bdr(-4.4 - 1.8 * lp_)} 51.5,${bdr(-3.6 - 0.9 * lp_)} L52,-3.4 Q57,-3.6 60.4,-4Z" fill="${C.gum}" opacity="${bdr(lp_)}"/>` + bdTeeth([[57.2, -4.1 - 1.1 * lp_, 1.8 * lp_ + 0.2, 2.3 * lp_]], iw, C.wht) + bdLn(`M60.5,${bdr(-4.2 - 1.2 * lp_)} Q57,${bdr(-4.4 - 1.8 * lp_)} 51.5,${bdr(-3.6 - 0.9 * lp_)}`, INK, iw * 1.0) + bdLn(`M60.5,-4.2 Q55,-2.6 48,-3.6`, INK, iw * 0.6, 1 - lp_);
    else s += bdLn(`M60.5,-4.2 Q55,-2.6 48,-3.6`, INK, iw * 1.0); }
  else s += bdLn(`M66,-8 Q60,-6.2 52,-7.2`, INK, iw * 0.95);
  s += `</g>`;
  return bdW({ ...o, k, y: o.y ?? 960 }, s);
}
const lerp2 = (a, b, u, off) => [lerp(a[0], b[0], u) - off, lerp(a[1], b[1], u) - off];
const cl_ = cl;
