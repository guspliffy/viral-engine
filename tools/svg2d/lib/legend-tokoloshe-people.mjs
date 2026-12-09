// The Tokoloshe: the girl (about 10) and gogo (her grandmother), PORTED from the Adze rig (legend-adze-people.mjs, itself the Erlking rig): the same projected 3D skeleton
// (figure space, yaw / pitch / twist / bend / side, arms solved by 2D IK to targets, legs FK or free directions), painted shapes (flat fill + ONE hand-cut shade crescent + tone
// patches + swelling ink + a painted rim light), almond-eye faces, simple mitten hands, cloth folds. Prefix TP. Spec: storyboards/series/legend/tokoloshe/DESIGN-PEOPLE.md.
// Colours: LK.M people keys only (legend-tokoloshe-look.mjs) after LK.mood(threat), set by the board. No kit skins. Deterministic: hash() seeds only (time comes in as t).
//
// USAGE
//   import * as TP from "./legend-tokoloshe-people.mjs";        TP.resetIds() once per frame (after LK.mood(...));
//   const gi = TP.girl({ light, t });  const go = TP.gogo({ light, t, grey: 0..1, slip: 0|1, waist: 0|1 });      // ch = { name, prop, o }
//   svg = TP.drawFigure(ch, pose, at)    at = { x, y, u, k, yaw, rot, owner, on, only }: x, y = origin in px (standing: the ground point under the figure; lying poses: the soles,
//        the body lies on the horizontal line through y), u = px per u (1 u = 1 cm; girl 138 u, gogo 152 u as she stands stooped) OR k = px per head height, yaw deg (0 = faces the
//        camera, +90 = faces screen-right, 180 = back), rot = deg the whole figure turns on screen (lying: +90 = head to the RIGHT, -90 = head to the left), owner = log name, on = floor
//        surface id for the feet log, only = ["far","core","near","armL","armR"] partial draws for layered pairs.
//        pose = TP.pose(who, name, t, o) | TP.stand(t, o, who) | your own table: root [X,Y,Z] u, pitch, bend, side, twist, shUp, head { yaw, tilt, nod }, lookAt [px,py],
//        legs { L|R: { hip, knee, splay, foot } deg  OR  { thighDir, shinDir, footDir, soleDir } figure-space vectors (free legs: a shin hanging off a bed) },
//        hands { L|R: { at [X,Y,Z] u figure space: where the GRIP lands | px [x,y] screen target (TP.joints(...).Jp.shoulderL etc.) | aim [screen deg 0 = right, 90 = down, -90 = up ; reach 0..1]
//        (a screen-direction arm: no px needed) ; pose "open"|"palm"|"grip"|"hold"|"point"|"pinch", ang, elbow 1|-1, holds, hide, wet 1 (3 wet streaks on the wrist) } }, expr, blink, breath, t,
//        at: { yaw, rot } the staging hint the named pose carries (your `at` wins).
//   o (factory): light "NIGHT"|"MOON"|"DARK"|"YARD"|"NEST"|"LAMP"|"RELIEF"|"MORNING" (rim + skin of the state; the board sets LK.mood(LK.STATE[light]) itself), lampSide +1|-1 (light on
//        screen-right | left), grey 0..1 (gogo: LIMP, skin greys toward M.gogoTempleT, lips lose warmth), slip 0|1 (gogo: the doek slipped back 2 u, grey temple marks), waist 0|1 (gogo: the
//        morning ochre cloth), t.
//   EXPR (pose.expr): { open 0..1.3 (lids), brow (-1 firm / drop .. +1 fear/worry, inner ends up), smile, look, lookY, talk 0..1, part (mouth open 0..2), shut, scream, glint 0..1, gap 0|1
//        (the girl's tooth gap, shows when the mouth is open), wet 0|1 (3 painted wet glints on the girl's brow) }. Girl default brow 0 (short level brows), gogo default open .8 (heavy lids).
// POSES (TP.POSE_NAMES; TP.pose(who, name, t, o): o.flip = mirrored (head left / facing left); o.k 0..1 blends the keyed ones; o.expr merges; o.noBlink)
//   girl: stand, bare_feet, asleep_foot (1,7; k 0 foot hanging .. 1 foot pulled up (curl 1: R leg lerps to the L tuck); o.curl 0..1 = upper leg curled, curl 1 hanging R leg: thigh toward the head, knee toward the viewer, shin straight down, toes down; L leg hip 55 / knee 80, knee toward the viewer + a little up, spine curved 22 deg in the screen plane (o.spine, head up) and the near forearm under the cheek, default 0 = the old straight pose; o.eyes = eyes open, 11), fan (5, o.t = 3 Hz hand; spine bend 22, R leg hip 55 / knee 80, o.bend), brick_slide (6), brick_sill (6, tiptoe + smile),
//        whisper (12), wick (13, hand on the lamp wick wheel: o.R px), blanket_fling (13, k), sees_dent (14), kick (15, k 0 knees up .. 1 heels out), snatch (18, head up 20 deg (o.nod), eyes open, R arm straight down with spread fingers (o.fist 1 = stone in the fist), L hand grips the mattress corner (o.lx/ly/lz): the board puts the mattress corner under TP.joints(...).Jp.gripL),
//        leap_crouch / leap (19), eyes_stone (23, k 0 eyes on the fist .. 1 on the window), stone_up (27), throw (28, k 0 wind .. 1 release), yank_brick / slam_shutter / shove_brick (30),
//        understands (34, k), caught (19: landed in gogo's lap, torso 35 deg back, knees tucked, fist at the chest; TP.pair catch), held (20 / 31, knees tucked: sideways in gogo's lap; o.R px for the fist), shake_gogo (26: both hands on gogo's arm: o.L / o.R px)
//   gogo: stand, asleep (5, 12), jolt (16), catch (19), hold (20-21: o.L px arm round the girl, o.R px hand over her fist), hand_edge (24), limp (26, k 0 .. 1; use gogo({ grey })),
//        gasp (31, k 0 gasp .. 1 hug; o.L / o.R px), sweep (32-33, k 0 reach .. 1 drag), at_nest (34)
// SEATED poses sit ON a mattress: o.seatY = root height above the floor, default 87 girl (bed top 84) / 99 gogo (96); standing-on-a-surface poses take o.ground (brick_slide, leap_crouch, throw, shove_brick).
// PAIRS: TP.pair("catch"|"hold"|"shake"|"hug", { x, y, u, flip, light, t, k, bedY, fwd, drop, bend }) places gogo + girl with computed contacts; TP.pairInfo returns the anchors (see the PAIRS block at the end).
// PROPS (placeholder shapes at DESIGN-SETS sizes, hung from the hand grip by contacts.mjs heldProp, logged): TP.held(ch, pose, at, { kind: "stone"|"brick"|"broom", hand: "R"|"L", rot, grip })
//   -> svg;  TP.prop(kind, x, y, k, o).  stone 7 x 5.5 u, brick 22 x 10.5 u (on edge), broom handle 110 + bristles 35 (origin = the grip, 40 u below the top of the handle).
// ANCHORS: TP.joints(ch, pose, at) -> { J, Jp, R } (px joints: pelvis head neck chest waist shoulderL/R elbowL/R wristL/R gripL/R kneeL/R ankleL/R hipL/R), TP.anchors, TP.project, TP.faceAt(ch, pose, at).
// LOGS: every arm logArm, every hand logHand, every head logHead (limbs.mjs), standing feet logFoot, held props logProp (contacts.mjs): armcheck / handcheck / contactcheck see them.
import * as LK from "./legend-tokoloshe-look.mjs";
import { headPath, talkMouth, resetIds as resetLegend } from "./legend.mjs";
import { logArm, logHand, logHead } from "./limbs.mjs";
import { flatArm, KNEE as BASE_KNEE, ANKLE as BASE_ANKLE, HIP as BASE_HIP } from "./folklimbs.mjs";   // BASE PROOF (4 Dec plan step 2a)
import { heldProp, logFoot } from "./contacts.mjs";

const { M, INK, hash, mix, lerp } = LK;
const D2R = Math.PI / 180, f = (v) => Math.round(v * 100) / 100, cl = (v, a, b) => Math.min(b, Math.max(a, v));
let UID = 0, IS = 1, CUR = { who: "girl" };   // IS: ink scale of the figure being drawn (bodies 1.0 u, faces 0.8 u), pinned to 2.5 px (far) .. 4.5 px (close-up) on screen
const inkScale = (ku) => Math.min(4.5, Math.max(2.5, 0.4 * ku)) / ku;
const FW = () => 0.7 * IS;
const uid = (p) => `tp${p}${UID++}`;
export function resetIds() { UID = 0; resetLegend(); }
export const hashSeed = hash;
export { hash };
const eyeW = () => M.girlDots;
const mouthIn = () => mix(M.girlSkinT, M.girlStitch, 0.5);

// ---- figures (u = cm; Y up from the ground; torso levels [Y, half width, half depth, forward shift in profile])
const FIG = {
  girl: { hh: 27.6, rx: 11.1, ry: 13.8, chin: 1.0, ear: 2.7, headY: 122.5, shY: 105, shX: 13.3, hipY: 62, hipX: 5.4, thigh: 30, shin: 28, ankle: 5, foot: 21, ua: 31, fa: 28, hand: 16.6,   /* BASE PROOF: measured limbs, slimChild 1.12 / 1.0 hh (was 24 / 22 = 1.67 hh: ARM_SHORT x80) */
    torso: [[107, 13.4, 7.6, 0], [94, 13.8, 8.4, 1], [79, 12.4, 7.8, 0.5], [64, 12.8, 7.8, -0.5]], armW: [7, 6, 5], legW: [8, 7, 5.8], neckW: 5.6 },
  gogo: { hh: 24.7, rx: 10.2, ry: 12.35, chin: 1.0, ear: 2.2, headY: 137, shY: 119, shX: 14.2, hipY: 72, hipX: 8, thigh: 34, shin: 33, ankle: 6, foot: 22, ua: 29, fa: 26, hand: 17.5,   /* BASE PROOF: measured limbs, elder 1.17 / 1.05 hh */
    torso: [[121, 14.4, 8.6, 0], [108, 15, 10, 1.2], [92, 13.2, 9.2, 0.5], [74, 16.2, 10.6, -1]], armW: [8, 6.8, 5.4], legW: [10, 8, 6.2], neckW: 7 },
};
export const SETS = Object.fromEntries(Object.entries(FIG).map(([k, v]) => [k, { ...v, head: v.headY / v.hh, H: { girl: 138, gogo: 152 }[k] }]));
const UHH = { girl: 27.6, gogo: 24.7 };
const SKIN = { girl: ["girlSkin", "girlSkinT"], gogo: ["gogoSkin", "gogoSkinT"] };

// ---- small 2D geometry (local u, y down)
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
const wobP = (pts, seed, amp = 0.35, per = 7) => LK.wob(pts.map((p) => ({ x: p[0], y: p[1] })), seed, amp, per).map((p) => [p.x, p.y]);
const inkD = (d, w, seed, k = 0.22) => LK.ink(d, w, seed, k);
const line = (a, b, w, col, op = 1, cap = "round") => `<path d="M${P(a)} L${P(b)}" stroke="${col}" stroke-width="${f(w)}" stroke-linecap="${cap}" fill="none" opacity="${op}"/>`;
const qline = (a, c, b, w, col, op = 1) => `<path d="M${P(a)} Q${P(c)} ${P(b)}" stroke="${col}" stroke-width="${f(w)}" stroke-linecap="round" fill="none" opacity="${op}"/>`;

// THE PAINTED SHAPE: flat fill, one hand-cut shade crescent on the moon side (shape minus a copy shifted toward the lamp), tone patches, dabs,
// warm lamp light on the lamp side, a moon rim, swelling ink. L = light ctx { side: +1 lamp on screen-right, warm 0..1, rim 0..1 }.
function paint(pts, col, colS, L, o = {}) {
  const seed = o.seed ?? 1, w = o.wob === false ? pts : wobP(pts, seed, o.amp ?? 0.35, o.per ?? 7), d = smooth(w), b = bbox(w), bw = b[2] - b[0], bh = b[3] - b[1], id = uid("c");
  const sx = (o.shX ?? 0.2) * bw * L.side, sy = (o.shY ?? -0.07) * bh;
  let s = `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${colS}"/><g clip-path="url(#${id})">`;
  s += `<path d="${d}" fill="${col}" transform="translate(${f(sx)},${f(sy)})"/>`;
  if (o.tones !== false) s += LK.patches(b, o.tones ?? [mix(col, M.amberRim, 0.18), mix(col, colS, 0.55), mix(col, M.wallMoon, 0.16)], seed * 3 + 1, 3, o.pa ?? 0.28);
  if (o.dabs) s += LK.dabs(b, o.dabs, seed * 7 + 2, o.dabCols ?? [mix(col, colS, 0.6), mix(col, M.amberRim, 0.25)], o.dabLen ?? Math.max(2, bw * 0.12), o.dabW ?? 0.9, 0.45);
  if (o.extra) s += o.extra;
  if (o.rim !== false) s += rimSvg(d, b, L, o);
  s += `</g>` + (o.ink === false ? "" : inkD(d, (o.inkW ?? 1) * IS, seed));
  return s;
}

// RIM LIGHT as flat strips on the light-facing edge (DESIGN-PEOPLE section 0: every head and hand carries a 1 u rim on the light side). Moon states: moonCut on the light side;
// lamp / relief / morning: amberRim (morning: mornDoor) on the lit edge + a thin wallMoon strip on the far edge.
function rimSvg(d, b, L, o = {}) {
  const bw = b[2] - b[0], bh = b[3] - b[1], sd = L.side, k = o.skin ? 1 : 0.6;
  const edge = (col, w, a, frac, lit) => {
    const right = lit ? sd > 0 : sd < 0, x0 = right ? b[2] - bw * frac : b[0] - 2, rid = uid("r");
    let g = `<clipPath id="${rid}"><rect x="${f(x0)}" y="${f(b[1] - 2)}" width="${f(bw * frac + 2)}" height="${f(bh + 4)}"/></clipPath><g clip-path="url(#${rid})"><path d="${d}" fill="none" stroke="${col}" stroke-width="${f(2 * w)}" opacity="${f(a)}"/></g>`;
    if (o.rimBox) { const bx = o.rimBox, cid = uid("rb"); g = `<clipPath id="${cid}"><rect x="${f(bx[0])}" y="${f(bx[1])}" width="${f(bx[2] - bx[0])}" height="${f(bx[3] - bx[1])}"/></clipPath><g clip-path="url(#${cid})">${g}</g>`; }
    return g;
  };
  if (L.warm) return edge(L.rimCol, 1, k, 0.4, true) + edge(M.wallMoon, 0.5, 0.8 * k, 0.32, false);
  if (o.limb || Math.min(bw, bh) < 8) {   // moon / dark: a limb or finger keeps its skin fill; the rim is ONE ~1 u crescent on the light-facing edge only (the shape minus a copy shifted 0.9 u toward the shadow), never a wire on both edges
    const mid = uid("m");
    return `<mask id="${mid}" maskUnits="userSpaceOnUse" x="${f(b[0] - 3)}" y="${f(b[1] - 3)}" width="${f(bw + 6)}" height="${f(bh + 6)}"><rect x="${f(b[0] - 3)}" y="${f(b[1] - 3)}" width="${f(bw + 6)}" height="${f(bh + 6)}" fill="#fff"/><path d="${d}" fill="#000" transform="translate(${f(-sd * 0.9)},0)"/></mask><path d="${d}" fill="${M.moonCut}" opacity="${f((o.far ? 0.3 : 0.75) * k)}" mask="url(#${mid})"/>`;
  }
  return edge(M.moonCut, 1, 0.9 * k, 0.38, true);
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

const lightOf = (o) => {   // light state -> { state, side (+1 light on screen-right), warm (lamp / relief / morning), rimCol }; M is the board's LK.mood
  const st = o.light ?? "NIGHT", warm = st === "LAMP" || st === "RELIEF" || st === "MORNING";
  return { state: st, side: o.lampSide ?? 1, warm: warm ? 1 : 0, rimCol: st === "MORNING" ? M.mornDoor : M.amberRim, ...(o.lit ?? {}) };
};

// =====================================================================================================================================================
// THE RIG: skeleton in figure space, projected; arms solved in 2D (local u, y down) to their targets; legs FK
const proj = (p, th) => [p[0] * Math.cos(th) + p[2] * Math.sin(th), -p[1], p[2] * Math.cos(th) - p[0] * Math.sin(th)];
function rig(ch, pose, at) {
  const F = FIG[ch.name], th = (at.yaw ?? 0) * D2R, tw = th + (pose.twist ?? 0) * D2R, ku = at.u ?? (at.k ?? F.hh * 3) / F.hh, t = pose.t ?? ch.o?.t ?? 0;
  const fl = at.flip ? -1 : 1, face = Math.abs(Math.sin(th)) < 0.25 ? 0 : Math.sign(Math.sin(th)), back = Math.cos(th) < -0.25;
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
  const neck3 = spine(Ls + 1.5 + br * 0.4), a_h = (pitch + bend) * 0.35, nod = (pose.head?.nod ?? 0);
  const headC3 = [neck3[0], neck3[1] + Math.cos(a_h) * (F.headY - F.shY - 1.5), neck3[2] + Math.sin(a_h) * (F.headY - F.shY - 1.5)];
  const headC = proj(headC3, tw), neckB = proj(neck3, tw);
  const fy = tw + (pose.head?.yaw ?? 0) * D2R, fyc = fy;
  const fx = cl(Math.sin(fyc), -0.82, 0.82), hback = Math.cos(fyc) < -0.3, fsg = Math.sign(Math.sin(fyc)) || 0;
  let nod2 = nod;   // pose.lookAt = [px, py]: the head pitches (nod) so the face points at that screen point (clamped +-55 deg)
  if (pose.lookAt) { const a = -(at.rot ?? 0) * D2R, c = Math.cos(a), s2 = Math.sin(a), kk = ku, qx = (fl * (pose.lookAt[0] - (at.x ?? 0)) / kk * c - (pose.lookAt[1] - (at.y ?? 0)) / kk * s2), qy = (fl * (pose.lookAt[0] - (at.x ?? 0)) / kk * s2 + (pose.lookAt[1] - (at.y ?? 0)) / kk * c); nod2 = cl(Math.atan2(qy - headC[1], Math.max(6, Math.abs(qx - headC[0]))) / D2R, -55, 55) + (pitch + bend) / D2R * 0.25; }
  const tilt = (pose.head?.tilt ?? 0) + (nod2 - (pitch + bend) / D2R * 0.25) * fsg * Math.min(1, Math.abs(Math.sin(fyc)) * 1.3) + (pose.side ?? 0) * 0.6;
  const sh = (sd) => { const p = spine(Ls), x = sd === "L" ? F.shX : -F.shX; const q = proj([p[0] + x, p[1] - 0.5, p[2] - 0.8], tw); return [q[0], q[1] - (pose.shUp ?? 0), q[2]]; };   // pose.shUp u: shoulders raised
  const hip = (sd) => { const x = sd === "L" ? F.hipX : -F.hipX; return [root[0] + x, root[1], root[2]]; };
  const legs = {};
  for (const S of ["L", "R"]) {
    const g = pose.legs?.[S] ?? {}, hp = cl(g.hip ?? 0, ...BASE_HIP) * D2R, kn = cl(g.knee ?? 0, ...BASE_KNEE) * D2R, sp = (g.splay ?? 0) * D2R * (S === "L" ? 1 : -1), H3 = hip(S);
    let K3 = [H3[0] + Math.sin(sp) * F.thigh, H3[1] - Math.cos(hp) * Math.cos(sp) * F.thigh, H3[2] + Math.sin(hp) * Math.cos(sp) * F.thigh];
    const sa = hp - kn; let A3 = [K3[0] + Math.sin(sp) * 0.4 * F.shin, K3[1] - Math.cos(sa) * F.shin, K3[2] + Math.sin(sa) * F.shin];
    const fp = cl(g.foot ?? 0, ...BASE_ANKLE) * D2R; let fr = (dz, dy) => [A3[0], A3[1] + dy * Math.cos(fp) + dz * Math.sin(fp), A3[2] + dz * Math.cos(fp) - dy * Math.sin(fp)];
    if (g.thighDir) {   // free leg: figure-space direction vectors [x, y up, z toward the camera-forward axis] (a shin hanging off a bed)
      const n3 = (v) => { const m = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / m, v[1] / m, v[2] / m]; }, td = n3(g.thighDir), sd2 = n3(g.shinDir ?? [0, -1, 0]), fd = n3(g.footDir ?? [0, 0, 1]), so = n3(g.soleDir ?? [0, -1, 0]);
      K3 = [H3[0] + td[0] * F.thigh, H3[1] + td[1] * F.thigh, H3[2] + td[2] * F.thigh]; A3 = [K3[0] + sd2[0] * F.shin, K3[1] + sd2[1] * F.shin, K3[2] + sd2[2] * F.shin];
      fr = (dz, dy) => [A3[0] + fd[0] * dz - so[0] * dy, A3[1] + fd[1] * dz - so[1] * dy, A3[2] + fd[2] * dz - so[2] * dy];
    }
    const heel3 = fr(-0.22 * F.foot, -F.ankle), toe3 = fr(0.74 * F.foot, -F.ankle + 1.2), ball3 = fr(0.5 * F.foot, -F.ankle);
    legs[S] = { H: proj(H3, th), K: proj(K3, th), A: proj(A3, th), heel: proj(heel3, th), toe: proj(toe3, th), ball: proj(ball3, th), sole3: [lerp(heel3[0], ball3[0], 0.5), heel3[1], lerp(heel3[2], ball3[2], 0.5)] };
  }
  const R = { ch, F, pose, at, fl, ku, th, tw, face, back, levels, neckB, headC, fx, hback, tilt, fsg, t, legs, shL: sh("L"), shR: sh("R"), hipL: legs.L.H, hipR: legs.R.H, spine, pj, yawAt, arms: {} };
  R.mid = levels[1].c; R.chest3 = spine(Ls - 12); R.pelvis = proj(root, th);
  R.px = (p) => { const a = (at.rot ?? 0) * D2R, c = Math.cos(a), s = Math.sin(a); return [(at.x ?? 0) + fl * (p[0] * c - p[1] * s) * ku, (at.y ?? 0) + (p[0] * s + p[1] * c) * ku]; };
  R.loc = (q) => { const a = -(at.rot ?? 0) * D2R, c = Math.cos(a), s = Math.sin(a), x = fl * (q[0] - (at.x ?? 0)) / ku, y = (q[1] - (at.y ?? 0)) / ku; return [x * c - y * s, x * s + y * c]; };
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
  let W = T, sol = null;
  for (let i = 0; i < (h.wrist ? 1 : 6); i++) { sol = ik(Sh, W, F.ua, F.fa, pick); if (h.wrist) break; const dir = rot2(unit(sub(sol.W, sol.E)), bendH); W = sub(T, mul(dir, Lh)); }
  sol = ik(Sh, W, F.ua, F.fa, pick);
  { const g = flatArm(Sh, sol.E, sol.W, F.ua, F.fa, F.hh); sol = { ...sol, E: [g.elbow[0], g.elbow[1]], W: [g.wrist[0], g.wrist[1]] }; }   // BASE PROOF: the shared elbow guard (no elbow over the shoulder while the hand is below)
  const dir = rot2(unit(sub(sol.W, sol.E)), bendH), ang = Math.atan2(dir[0], -dir[1]) / D2R;
  return { S: Sh, E: sol.E, W: sol.W, dir, ang, pose, grip: add(sol.W, mul(dir, Lh)), tip: add(sol.W, mul(dir, F.hand * (HP[pose]?.tip ?? 1))), reach: sol.reach, h, side: S };
}
// default targets and figure-space targets -> local
function armTarget(R, S, h) {
  if (h.px) return R.loc(h.px);
  if (h.aim) { const a = h.aim[0], F0 = R.F, Sh0 = S === "L" ? R.shL : R.shR; return add(Sh0, mul(rot2([R.fl * Math.cos(a * D2R), Math.sin(a * D2R)], -(R.at.rot ?? 0)), (h.aim[1] ?? 1) * (F0.ua + F0.fa + 0.4 * F0.hand))); }
  if (h.at) return R.pj(h.at, 40);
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
  logHead({ owner: R.at.owner ?? R.ch.name, head: px(R.headC), rot: R.fl * ((R.at.rot ?? 0) + R.tilt), headH: F.hh * k, headW: F.rx * 2 * k, jaw: px(jaw), neckTop: px(jaw), neckBase: px(R.neckB), k: 1, view: R.hback ? "back" : Math.abs(R.fx) > 0.6 ? "side" : "front", hidden: false });
}
// =====================================================================================================================================================
// HANDS: simple mitten shapes in hand space (wrist 0,0, fingers to -y), L = open length; th = thumb side (+1 / -1)
function handSvg(A, L, col, colS, Lt, o = {}) {
  const pose = A.pose, th = o.thumb ?? 1, X = (q) => add(A.W, rot2([q[0] * L * th, q[1] * L], A.ang)), seed = o.seed ?? 3;
  const pp = { seed, amp: 0.12, per: 3, tones: false, inkW: 1, shX: 0.16, skin: true, feedOK: true };
  let s = "";
  const fist = pose === "grip" || pose === "hold" || pose === "point" || pose === "pinch";
  if (!fist) {
    // open hand (Fable check 1 item 18): length L = 0.62 head heights, width .55 L, far edge cut into 3 round lobes by 2 notches .25 L deep, thumb lobe at 45 deg; A.h.spread = lobes fan out (deg)
    const sp = (A.h.spread ?? 0) * D2R, lb = (a, b, w) => tube(a, b, w, w * 0.9).map(X);
    s += paint(lb([th * 0.2 * 0, -0.2], [th * 0.5, -0.53], 0.21).map((q) => q), col, colS, Lt, { ...pp, seed: seed + 1, wob: false });
    for (const i of [-1, 0, 1]) { const a = i * sp * th; s += paint(lb([0.185 * i, -0.7], [0.185 * i + Math.sin(a) * 0.3, -0.7 - Math.cos(a) * 0.3 + (i === 0 ? 0 : 0.03)], 0.175), col, colS, Lt, { ...pp, seed: seed + 2 + i, wob: false }); }
    s += paint([[-0.19, 0], [-0.26, -0.3], [-0.28, -0.55], [-0.275, -0.78], [0.275, -0.78], [0.28, -0.55], [0.26, -0.3], [0.19, 0]].map(X), col, colS, Lt, pp);
  } else {
    s += paint([[-0.24, 0], [-0.28, -0.38], [-0.26, -0.66], [-0.1, -0.76], [0.12, -0.76], [0.27, -0.66], [0.29, -0.36], [0.24, 0]].map(X), col, colS, Lt, pp);
    if (pose === "point") s += paint([[0.1, -0.62], [0.12, -1.04], [0.24, -1.06], [0.27, -0.64]].map(X), col, colS, Lt, pp);
    if (!o.mitten) [[-0.18, -0.6], [-0.03, -0.62], [0.12, -0.6]].forEach((q) => { s += qline(X(q), X([q[0] + 0.07, q[1] - 0.12]), X([q[0] + 0.15, q[1]]), 0.45, mix(colS, INK, 0.5), 0.85); });
    s += paint([[0.24, -0.16], [0.3, -0.36], [0.12, -0.5], [-0.06, -0.48], [0.02, -0.38], [0.2, -0.3]].map(X), col, colS, Lt, { ...pp, seed: seed + 5 });   // the thumb across the front
  }
  return s;
}
// =====================================================================================================================================================
// FACES (head space: head centre 0,0, y down, u). Built like legend.mjs: headPath, the almond eye (eye() copied, with glint / pupil / lookY added),
// a brow stroke, a nose stroke, blush, talkMouth. fx = turn (-0.82 .. 0.82), side = lamp side on screen.
function eyeE(x, y, w, h, look, lookY, open, dir, iris, o = {}) {
  h *= Math.max(0.08, open);
  const id = uid("e"), shape = `M${f(x - w * dir)},${f(y + h * 0.1)} Q${f(x - w * 0.25 * dir)},${f(y - h * 1.05)} ${f(x + w * dir)},${f(y - h * 0.25)} Q${f(x + w * 0.2 * dir)},${f(y + h * 0.75)} ${f(x - w * dir)},${f(y + h * 0.1)} Z`;
  if (o.shut) return `<path d="M${f(x - w * dir)},${f(y - 0.2)} Q${f(x)},${f(y + 1.6)} ${f(x + w * dir)},${f(y - 0.6)}" stroke="${INK}" stroke-width="1.1" fill="none" stroke-linecap="round"/>${o.noTick ? "" : `<path d="M${f(x + w * dir)},${f(y - 0.8)} l${f(1.4 * dir)},-0.9 M${f(x + w * dir)},${f(y + 0.2)} l${f(1.4 * dir)},0.7" stroke="${INK}" stroke-width="0.55" fill="none" stroke-linecap="round"/>`}`;
  if (open < 0.25) return `<path d="M${f(x - w * dir)},${f(y)} Q${f(x)},${f(y + 1)} ${f(x + w * dir)},${f(y - 0.3)}" stroke="${INK}" stroke-width="0.9" fill="none" stroke-linecap="round"/>`;
  const ir = o.irisR ?? Math.min(w * (o.irisK ?? 0.5), 3.4), ix = x + look * w * 0.42, iy = y - h * 0.12 + lookY * h * 0.25, g = o.glint ?? 1;
  let s = `<clipPath id="${id}"><path d="${shape}"/></clipPath><path d="${shape}" fill="${eyeW()}"/><g clip-path="url(#${id})"><circle cx="${f(ix)}" cy="${f(iy)}" r="${f(ir)}" fill="${iris}"/><circle cx="${f(ix)}" cy="${f(iy)}" r="${f(ir * (o.pupil ?? 0.45))}" fill="#0b0710"/>`;
  if (g > 0.01) s += `<circle cx="${f(ix + ir * 0.35)}" cy="${f(iy - ir * 0.38)}" r="${f(ir * 0.3)}" fill="${o.glintCol ?? "#ffffff"}" opacity="${f(g)}"/>`;
  if ((o.glint2 ?? 0) > 0.01) s += `<circle cx="${f(ix - ir * 0.32)}" cy="${f(iy + ir * 0.34)}" r="${f(ir * 0.15)}" fill="#ffffff" opacity="${f(o.glint2)}"/>`;
  s += `</g>`;
  s += `<path d="M${f(x - w * dir)},${f(y + h * 0.1)} Q${f(x - w * 0.25 * dir)},${f(y - h * 1.05)} ${f(x + w * dir)},${f(y - h * 0.25)}${o.flick === false ? "" : ` l${f(1.0 * dir)},-0.8`}" stroke="${INK}" stroke-width="${f(0.8 * IS)}" fill="none" stroke-linecap="round"/>`;
  if (o.lower) s += `<path d="M${f(x - w * 0.8 * dir)},${f(y + h * 0.35)} Q${f(x + w * 0.1 * dir)},${f(y + h * 0.75)} ${f(x + w * 0.85 * dir)},${f(y - h * 0.1)}" stroke="${o.lower}" stroke-width="0.45" fill="none" opacity="0.9"/>`;
  for (let i = 0; i < (o.lash ?? 0); i++) { const u = (i + 0.5) / (o.lash), px = x - w * dir + 2 * w * dir * u, py = y - h * (0.6 - 0.9 * (u - 0.5) ** 2) - 0.2, ll = o.lashLen ?? 1.2; s += `<path d="M${f(px)},${f(py)} l${f((u - 0.5) * 0.8 * dir)},${f(-ll)}" stroke="${M.girlHair}" stroke-width="0.4" stroke-linecap="round"/>`; }
  return s;
}
function headBase(R, sk, skS, Lt, o = {}) {
  const F = R.F, fx = R.fx, hx = fx * 2, d = headPath(hx, 0, F.rx, F.ry, fx, F.chin), id = uid("h"), sd = Lt.side;
  let s = "";
  if (Math.abs(fx) <= 0.25 && !R.hback) [-1, 1].forEach((sg) => { const ex = sg * (F.rx - 0.4), e = F.ear ?? 2.6; s += `<path d="M${f(ex)},-2.6 q${f(sg * e * 1.5)},-0.4 ${f(sg * e * 1.3)},${f(e * 1.9)} q${f(-sg * 0.2)},${f(e * 1.3)} ${f(-sg * e * 1.1)},${f(e * 1.2)} Z" fill="${sk}" stroke="${INK}" stroke-width="0.8"/><path d="M${f(ex + sg * e * 0.7)},-0.6 q${f(sg * 0.5)},${f(e)} ${f(-sg * 0.1)},${f(e * 1.5)}" stroke="${skS}" stroke-width="0.6" fill="none"/>`; });
  if (Math.abs(fx) > 0.25 && !R.hback) { const ex = hx - fx * F.rx * 0.93; s += `<path d="M${f(ex)},${f(-3)} q${f(-fx * 4.2)},-0.4 ${f(-fx * 3.6)},5 q${f(fx * 0.6)},3.4 ${f(fx * 3.6)},2.8 Z" fill="${sk}" stroke="${INK}" stroke-width="0.8"/><path d="M${f(ex - fx * 1.6)},-0.6 q${f(-fx * 1.2)},0.8 ${f(-fx * 0.6)},2.6" stroke="${skS}" stroke-width="0.6" fill="none"/>`; }
  s += `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${skS}"/><g clip-path="url(#${id})"><path d="${d}" fill="${sk}" transform="translate(${f(2.6 * sd)},-0.8)"/>`;
  if (!o.noRim) s += rimSvg(d, [-F.rx, -F.ry, F.rx, F.ry], Lt, { skin: true, face: true });
  s += `</g>`;
  return { s, d, id, hx, ex: hx + fx * 4.5 };
}
function brows(ex, y, brow, w, col, fx) {   // brow > 0 fear (inner ends up), < 0 anger (inner down)
  const bi = brow * 1.7, bo = brow < 0 ? -brow * 0.5 : 0;
  return `<path d="M${f(ex - 7.2)},${f(y + bo)} Q${f(ex - 4.6)},${f(y - 1.3)} ${f(ex - 1.9)},${f(y + 0.3 - bi)}" stroke="${col}" stroke-width="${f(w)}" fill="none" stroke-linecap="round"/><path d="M${f(ex + 1.9)},${f(y + 0.3 - bi)} Q${f(ex + 4.6)},${f(y - 1.3)} ${f(ex + 7.2)},${f(y + bo)}" stroke="${col}" stroke-width="${f(w)}" fill="none" stroke-linecap="round"/>`;
}
// one solid tapered brow per eye: thick at the inner end, thin at the outer; brow > 0 fear (inner up), < 0 anger (inner down)
function solidBrows(ex, y, brow, col) {
  const bi = brow * 1.8, bo = brow < 0 ? -brow * 0.5 : 0;
  return [-1, 1].map((sg) => { const xi = ex + sg * 1.8, xo = ex + sg * 7.4, yi = y + 0.3 - bi, yo = y + bo + 0.4, xm = ex + sg * 4.6, ym = y - 1.3;
    return `<path d="M${f(xi)},${f(yi - 1.1)} Q${f(xm)},${f(ym - 1.0)} ${f(xo)},${f(yo - 0.2)} Q${f(xm)},${f(ym + 0.6)} ${f(xi)},${f(yi + 0.9)} Z" fill="${col}" stroke="${INK}" stroke-width="0.35" stroke-linejoin="round"/>`; }).join("");
}
const nose = (ex, fx, col) => `<path d="M${f(ex + fx * 1.6)},0.4 q${f(fx * 1.6)},2.4 ${f(-fx * 0.4 + 0.3)},3.6" stroke="${col}" stroke-width="0.85" fill="none" stroke-linecap="round"/>` + (Math.abs(fx) < 0.5 ? `<path d="M${f(ex - 1.3)},4.6 q1.3,0.9 2.6,0" stroke="${col}" stroke-width="0.6" fill="none" stroke-linecap="round"/>` : "");
function mouthE(mx, my, w, E, lipCol, inCol) {
  if (E.scream) return `<path d="M${f(mx - 3.5)},${f(my - 0.6)} Q${f(mx)},${f(my - 3)} ${f(mx + 3.5)},${f(my - 0.6)} Q${f(mx + 3.4)},${f(my + 4.6)} ${f(mx)},${f(my + 5)} Q${f(mx - 3.4)},${f(my + 4.6)} ${f(mx - 3.5)},${f(my - 0.6)} Z" fill="${inCol}" stroke="${INK}" stroke-width="0.7"/><path d="M${f(mx - 2.2)},${f(my - 1.3)} Q${f(mx)},${f(my - 1.9)} ${f(mx + 2.2)},${f(my - 1.3)} L${f(mx + 1.8)},${f(my - 0.4)} Q${f(mx)},${f(my - 0.8)} ${f(mx - 1.8)},${f(my - 0.4)} Z" fill="${M.teeth}"/>`;
  if (E.laugh) return `<path d="M${f(mx - w)},${f(my - 0.4)} Q${f(mx)},${f(my - 0.2)} ${f(mx + w)},${f(my - 0.8)} Q${f(mx)},${f(my + 4.2)} ${f(mx - w)},${f(my - 0.4)} Z" fill="${inCol}" stroke="${INK}" stroke-width="0.6"/><path d="M${f(mx - w * 0.7)},${f(my - 0.2)} L${f(mx + w * 0.7)},${f(my - 0.5)} L${f(mx + w * 0.5)},${f(my + 0.6)} L${f(mx - w * 0.5)},${f(my + 0.8)} Z" fill="${M.teeth}"/>`;
  const talk = E.talk ?? 0;
  if (talk > 0.12) return talkMouth(mx, my, w, talk, inCol) + `<path d="M${f(mx - w)},${f(my)} Q${f(mx)},${f(my - 0.6)} ${f(mx + w)},${f(my)}" stroke="${lipCol}" stroke-width="0.7" fill="none"/>`;
  const sm = E.smile ?? 0, part = E.part ?? 0;
  if (part > 0.05) return `<path d="M${f(mx - w * 0.85)},${f(my - sm)} Q${f(mx)},${f(my - 0.5)} ${f(mx + w * 0.85)},${f(my - sm)} Q${f(mx)},${f(my + part * 1.2 + Math.max(0, sm) * 0.8)} ${f(mx - w * 0.85)},${f(my - sm)} Z" fill="${inCol}" stroke="${lipCol}" stroke-width="0.6"/>` + (E.gap ? `<path d="M${f(mx - 0.9)},${f(my - sm - 0.1)} L${f(mx - 0.25)},${f(my - sm + 0.1)} L${f(mx - 0.25)},${f(my - sm + 1.5)} L${f(mx - 0.9)},${f(my - sm + 1.4)} Z M${f(mx + 0.25)},${f(my - sm + 0.1)} L${f(mx + 0.9)},${f(my - sm - 0.1)} L${f(mx + 0.9)},${f(my - sm + 1.4)} L${f(mx + 0.25)},${f(my - sm + 1.5)} Z" fill="${M.teeth}"/>` : "");
  return `<path d="M${f(mx - w)},${f(my - sm * 1.2)} Q${f(mx)},${f(my + sm * 1.6 + 0.2)} ${f(mx + w)},${f(my - sm * 1.2 - 0.2)}" stroke="${lipCol}" stroke-width="0.95" fill="none" stroke-linecap="round"/>`;
}
// standard eyes pair with the expression
function eyesE(R, ex, ey, w, h, iris, E, extra = {}) {
  const fx = R.fx, open = (E.open ?? 1) * (1 - (R.pose.blink ?? 0)), look = E.look ?? fx * 0.6, lookY = E.lookY ?? 0;
  const o = { shut: E.shut, glint: E.glint ?? 1, pupil: (E.pupil ?? 0.45), lash: extra.noLash ? 0 : E.lash ?? 0, lashLen: E.lashLen, lower: extra.noLash ? undefined : E.lower, glintCol: E.glintCol, irisK: extra.irisK, irisR: extra.irisR, flick: extra.flick, noTick: extra.noLash }, ir = mix(iris, INK, 0.35), z = extra.z ?? 1.15;
  return eyeE(ex - (extra.gap ?? 4.4), ey, w * z * (fx < -0.3 ? 0.82 : 1), h * z, look, lookY, open, -1, ir, o) + eyeE(ex + (extra.gap ?? 4.4), ey, w * z * (fx > 0.3 ? 0.82 : 1), h * z, look, lookY, open, 1, ir, o);
}
// =====================================================================================================================================================
// SKIN, HEADS (head space: centre 0,0, y down, u)
function skinOf(R) {
  const o = R.ch.o ?? {}, K = SKIN[R.ch.name], L = R.Lt, cool = cl(o.grey ?? 0, 0, 1), warmK = R.ch.name === "gogo" ? M.gogoHand : M.girlSkinWarm;
  let sk = M[K[0]], skS = M[K[1]];
  if (L.warm) { sk = mix(sk, warmK, 0.5); skS = mix(skS, M.amberRimT, 0.22); }
  else { sk = mix(sk, M.wallMoon, 0.2); skS = mix(skS, M.wallMoon, 0.24); }
  if (cool > 0) { sk = mix(sk, M.gogoTempleT, 0.62 * cool); skS = mix(skS, M.gogoTempleT, 0.5 * cool); }
  return { sk, skS, cool, lip: mix(mix(skS, M.girlStitch, 0.5), mix(sk, M.gogoTempleT, 0.3), cool * 0.75) };
}
const curl = (x, y, a, col) => `<path d="M${f(x)},${f(y)} q${f(0.9 * Math.cos(a))},${f(0.9 * Math.sin(a) - 0.9)} ${f(1.6 * Math.cos(a + 1.2))},${f(1.6 * Math.sin(a + 1.2))}" stroke="${col}" stroke-width="0.5" fill="none" stroke-linecap="round"/>`;
function faceCommon(R, E, S, o) {   // eyes, brows, nose, mouth, cheek patch shared by the three
  const F = R.F, fx = R.fx, hb = o.hb, ex = hb.ex, ey = o.ey, name = R.ch.name;
  let s = "";
  s += eyesE(R, ex, ey, o.ew, o.eh, o.iris, E, { flick: o.flick, z: o.ez ?? 1.12, irisK: o.irisK, gap: o.gap });
  s += solidBrows(ex, ey - o.browY, E.brow ?? o.brow, o.browCol);
  s += nose(ex, fx, S.skS);
  s += mouthE(ex * 0.85, o.my, o.mw, E, S.lip, mouthIn());
  return s;
}
const dotRing = (x, y, r = 1.5, rr = 0.34, a = 0) => Array.from({ length: 5 }, (_, i) => { const t = a + Math.PI * 2 * i / 5; return `<circle cx="${f(x + Math.cos(t) * r)}" cy="${f(y + Math.sin(t) * r)}" r="${rr}" fill="${M.girlDots}"/>`; }).join("");
const dotField = (box, n, seed, r = 1.5, rr = 0.34) => Array.from({ length: n }, (_, i) => dotRing(lerp(box[0], box[2], hash(seed + i * 3)), lerp(box[1], box[3], hash(seed + i * 3 + 1)), r, rr, hash(seed + i * 3 + 2) * 6.28)).join("");
function girlHead(R, E, Lt) {   // cropped close hair, 1.5 u high, a soft round hairline with 9 seeded curl marks at the edge only, small ears showing (headBase)
  const F = R.F, fx = R.fx, S = R.S, hair = M.girlHair, hairS = M.girlHairT, hx = fx * 2;
  const nape = 3.8 * Math.min(1, Math.abs(fx) / 0.8), cap = [[hx - F.rx * 1.05 - fx * 1.2, -0.5 + nape], [hx - F.rx * 1.08 - fx * 1.2, -8], [hx - 6, -F.ry * 1.08], [hx + 6, -F.ry * 1.08], [hx + F.rx * 1.06, -8], [hx + F.rx * 1.03, -1.5], [hx + F.rx * 0.84, -6.2], [hx + 4, -9.6], [hx, -9.8], [hx - 4, -9.6], [hx - F.rx * 0.84, -6.2]];
  const crown = () => { let c = ""; for (let i = 0; i < 9; i++) { const a = Math.PI * (1.12 + 0.76 * (i + 0.5 * hash(5 + i)) / 9); c += curl(hx + F.rx * 1.02 * Math.cos(a) - fx * 1.2 * (1 - Math.abs(Math.cos(a))), F.ry * 1.04 * Math.sin(a) + 0.6, a, hairS); } return c; };
  if (R.hback) return paint([[-F.rx * 1.06, 3], [-F.rx * 1.08, -8], [-6, -F.ry * 1.08], [6, -F.ry * 1.08], [F.rx * 1.08, -8], [F.rx * 1.06, 3], [F.rx * 0.8, 8], [0, 10], [-F.rx * 0.8, 8]], hair, hairS, Lt, { seed: 211, tones: false, inkW: 0.8 }) + crown();
  let s = paint(cap.map((p, i) => i < 7 ? [p[0], p[1] + 1] : p), hair, hairS, Lt, { seed: 212, tones: false, inkW: 0.5, ink: false });
  const hb = headBase(R, S.sk, S.skS, Lt); s += hb.s;
  s += faceCommon(R, E, S, { hb, ey: -0.6, ew: 3.0, eh: 2.3, iris: M.girlHair, browY: 4.9, brow: 0, browCol: hair, my: 8.2, mw: 2.7, gap: 4.9, flick: false, irisK: 0.56 });
  s += paint(cap, hair, hairS, Lt, { seed: 213, amp: 0.15, per: 3, tones: [mix(hair, M.wallMoon, 0.3)], pa: 0.4, inkW: 0.8, shX: 0.16 });
  if (E.wet) s += [[-4.6, -7.2], [0.8, -7.7], [5.2, -6.6]].map((q, i) => `<ellipse cx="${f(hb.ex + q[0])}" cy="${f(q[1])}" rx="${i === 1 ? 0.95 : 0.8}" ry="0.5" fill="${M.moonCut}" opacity="0.8"/>`).join("");   // 3 painted wet glints on the brow
  const sg = Math.sign(fx), nb = Math.abs(fx) > 0.35 ? [0, 1, 2, 3, 4].map((i) => curl(hx - sg * F.rx * (1.0 - 0.04 * i), -7.5 + i * 2.7 + (i % 2) * 0.5, sg > 0 ? Math.PI : 0, hairS)).join("") : "";
  return s + crown() + nb;
}
function puffShape(cx, cy, r, seed) { return Array.from({ length: 11 }, (_, i) => { const a = Math.PI * 2 * i / 11, rr = r * (i % 2 ? 0.86 : 1.08) * (1 + 0.1 * (hash(seed + i) - 0.5)); return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.92]; }); }
function gogoHead(R, E, Lt) {   // the indigo dot-ring doek tied low on the forehead, knotted at the nape with two short uneven tails; o.slip = pushed back 2 u + grey temple marks
  const F = R.F, fx = R.fx, S = R.S, sc = M.gogoDoek, scS = M.gogoDoekT, hx = fx * 2, side = fx >= 0 ? -1 : 1, kx = side * (F.rx * (1.0 - 0.5 * Math.abs(fx))) - fx * 2, sl = (R.ch.o?.slip ?? 0) ? 2 : 0;
  const wrapPts = [[hx - F.rx * 1.12 - fx * 1.5, 2], [hx - F.rx * 1.2 - fx * 1.5, -8], [hx - 8, -F.ry * 1.22], [hx + 2, -F.ry * 1.34], [hx + 10, -F.ry * 1.2], [hx + F.rx * 1.14, -8], [hx + F.rx * 1.08, -1], [hx + F.rx * 0.9, -6.2 - sl], [hx + 4, -9.2 - sl], [hx - 3, -9.6 - sl], [hx - F.rx * 0.88, -6.4 - sl]];
  const fold = () => { let d = ""; [0, 1, 2].forEach((i) => { const y = -F.ry * (0.62 + 0.2 * i); d += `<path d="M${f(hx - F.rx * 1.05)},${f(y + 5)} Q${f(hx)},${f(y - 2.4 - i)} ${f(hx + F.rx * 1.05)},${f(y + 3)}" stroke="${scS}" stroke-width="0.7" fill="none" opacity="0.8"/>`; }); return d; };
  const knot = () => paint(puffShape(kx, 2.5, 5.6, 250), sc, scS, Lt, { seed: 251, wob: false, tones: [mix(sc, M.girlDots, 0.12)], pa: 0.3, inkW: 0.9 }) + paint([[kx - 2.4, 6], [kx + 3.4, 6.6], [kx + 4.4 + side, 16], [kx - 1 + side * 1.4, 18]], sc, scS, Lt, { seed: 252, amp: 0.2, tones: false, inkW: 0.9 }) + paint([[kx + 1.6, 6], [kx + 5.6, 6.4], [kx + 7.2 + side * 2, 12.2], [kx + 3 + side, 11.4]], sc, scS, Lt, { seed: 257, amp: 0.2, tones: false, inkW: 0.9 }) + qline([kx - 2, 0], [kx + side * 1.4, 3], [kx + 2, 5], 0.6, scS, 0.9);
  if (R.hback) return knot() + paint([[-F.rx * 1.1, 4], [-F.rx * 1.18, -8], [-8, -F.ry * 1.24], [2, -F.ry * 1.36], [10, -F.ry * 1.22], [F.rx * 1.14, -8], [F.rx * 1.08, 4], [0, 10]], sc, scS, Lt, { seed: 253, extra: fold() + dotField([-9, -F.ry * 1.2, 9, 4], 9, 254), tones: [mix(sc, M.girlDots, 0.1)], inkW: 1 });
  let s = knot();
  const hb = headBase(R, S.sk, S.skS, Lt); s += hb.s;
  const ex = hb.ex, ey = -1.2;
  s += `<path d="M${f(ex - 8)},${f(ey + 4.5)} Q${f(ex - 5.8)},${f(ey + 9)} ${f(ex - 2.6)},${f(ey + 10.6)} Q${f(ex - 6.4)},${f(ey + 8)} ${f(ex - 8)},${f(ey + 4.5)} Z" fill="${S.skS}" opacity="0.28"/>`;   // the high cheekbone wedge
  s += faceCommon(R, E, S, { hb, ey, ew: 3.0, eh: 2.55, iris: M.girlHair, browY: 5.2, brow: 0, browCol: mix(M.girlHair, M.gogoTempleT, 0.35), my: 8.4, mw: 2.4, ez: 1.12 });
  // age: 3 fine lines at each eye corner, 2 from nose to mouth (drawn in the shade skin)
  if (Math.abs(fx) < 0.85) [-1, 1].forEach((sg) => {
    for (let i = 0; i < 3; i++) s += `<path d="M${f(ex + sg * 8.3)},${f(ey - 0.4 + i * 1.5)} l${f(sg * 1.9)},${f(-0.6 + i * 1.1)}" stroke="${S.skS}" stroke-width="0.35" stroke-linecap="round" fill="none" opacity="0.9"/>`;
    for (let i = 0; i < 2; i++) s += `<path d="M${f(ex + sg * (2.5 + i * 0.7))},${f(4.6 + i * 0.4)} q${f(sg * 1.4)},${f(2.2)} ${f(sg * (0.9 + i * 0.5))},${f(5.2 - i * 0.3)}" stroke="${S.skS}" stroke-width="0.4" stroke-linecap="round" fill="none" opacity="0.85"/>`;
  });
  if (sl) for (let i = 0; i < 6; i++) { const sg = i < 3 ? -1 : 1; s += `<path d="M${f(hx + sg * (F.rx * 0.84 - (i % 3) * 1.1))},${f(-7.8 - sl + (i % 3) * 1.6 + sl)} l${f(sg * 1.6)},${f(1.4)}" stroke="${M.gogoTemple}" stroke-width="0.6" stroke-linecap="round" fill="none"/>`; }
  s += paint(wrapPts, sc, scS, Lt, { seed: 255, amp: 0.2, per: 4, tones: [mix(sc, M.girlDots, 0.1), mix(sc, scS, 0.5)], inkW: 1, shX: 0.18, extra: fold() + dotField([hx - 9, -F.ry * 1.3, hx + 9, -8 - sl], 9, 256) });
  return s;
}
function headSvg(R, E, Lt) {
  const inner = R.ch.name === "girl" ? girlHead(R, E, Lt) : gogoHead(R, E, Lt);
  return `<g transform="translate(${P(R.headC)}) rotate(${f(R.tilt)})">${inner}</g>`;
}

// =====================================================================================================================================================
// BODY PARTS (local u)
const torsoPts = (R, from = 0, to = 99, grow = 0) => { const L = R.levels.slice(from, to + 1), r = [], l = []; L.forEach((v) => { const nn = perp(v.u), w = v.w + grow; r.push(add(v.c, mul(nn, -w))); l.push(add(v.c, mul(nn, w))); }); return { r, l, pts: [...r, ...l.reverse()] }; };
function neckSvg(R, Lt) {
  const S = R.S, jaw = add(R.headC, rot2([R.fx * 1.5, R.F.ry * 0.55], R.tilt)), w = R.F.neckW;
  let s = paint(tube(R.neckB, jaw, w * 1.15, w), S.sk, S.skS, Lt, { seed: 61, tones: false, inkW: 1, shX: 0.3, skin: true, feedOK: true });
  return s;
}
function legSvg(R, S, cols, Lt, o = {}) {   // thigh (trouser / skin), shin, the foot
  const g = R.legs[S], F = R.F, w = F.legW, far = R.depthOf(S) < -0.2, dk = (c) => (far ? mix(c, INK, 0.22) : c);
  let s = paint(limbPts([lp(g.H, g.K, 0.55), g.K, g.A], [lerp(w[0], w[1], 0.55), w[1], w[2]]), dk(cols.shin), dk(cols.shinS), Lt, { far, limb: true, seed: 73 + (S === "L" ? 0 : 5), skin: cols.shin === R.S.sk, inkW: 1, dabs: cols.shinDabs ?? 5, dabCols: [dk(cols.shinS)], shX: 0.3 });
  s += paint(limbPts([add(g.H, mul(unit(sub(g.H, g.K)), 3)), g.K, lp(g.K, g.A, cols.thighTo ?? 0.35)], [w[0], w[1], w[1] * 0.92]), dk(cols.thigh), dk(cols.thighS), Lt, { far, limb: true, seed: 71 + (S === "L" ? 0 : 5), skin: cols.thigh === R.S.sk, inkW: 1, shX: 0.3 });
  const up = unit(sub(g.K, g.A)), fwd = unit(sub(g.toe, g.heel)), hU = mul(up, F.ankle * 0.9);
  const ft = [add(g.heel, mul(fwd, -0.5)), add(add(g.heel, hU), mul(fwd, 0.4)), add(g.A, mul(fwd, F.foot * 0.12)), add(add(g.ball, mul(up, F.ankle * 0.55)), mul(fwd, 1)), add(g.toe, mul(up, 1.2)), add(g.toe, mul(fwd, 0.6)), g.ball];
  if (Math.abs(fwd[0]) < 0.35 && !o.seated && !o.lying) { const c = lp(g.heel, g.toe, 0.5); s += paint([[c[0] - w[2] * 0.62, g.A[1] - 1], [c[0] + w[2] * 0.62, g.A[1] - 1], [c[0] + w[2] * 0.78, g.heel[1] + 0.5], [c[0] - w[2] * 0.78, g.heel[1] + 0.5]], dk(cols.foot), dk(cols.footS), Lt, { seed: 77, tones: false, inkW: 1 }); }
  else s += paint(ft, dk(cols.foot), dk(cols.footS), Lt, { seed: 77, tones: false, inkW: 1, shY: 0.2 });
  return s;
}
// an arm: bare skin arm, an optional sleeve over it (cols.sleeve to u = sleeveEnd along shoulder -> elbow -> wrist, 0..2), stripes, cord, the hand
function armSvg(R, A, cols, Lt, o = {}) {
  const F = R.F, w = F.armW, far = o.far, dk = (c) => (far ? mix(c, INK, 0.25) : c), sd = A.side === "L" ? 0 : 9, S = R.S;
  const sg0 = Math.sign(A.S[0] - R.mid[0]) || 0, S0 = add(A.S, [-sg0 * 2.6, 1.6]);
  let s = paint(limbPts([lp(S0, A.E, 0.0), A.E, A.W], [w[0] * 0.95, w[1] * 0.95, w[2]]), dk(S.sk), dk(S.skS), Lt, { far, limb: true, seed: 85 + sd, tones: false, inkW: 1, shX: 0.28, skin: true });
  const uF = unit(sub(A.W, A.E)), nn = perp(uF);
  if (cols.sleeve) {
    const se = cols.sleeveEnd ?? 0.8, pts = se <= 1 ? [lp(S0, A.E, 0.0), lp(A.S, A.E, se)] : [lp(S0, A.E, 0.0), A.E, lp(A.E, A.W, se - 1)], ws = se <= 1 ? [w[0] * 1.12, w[0] * 1.06] : [w[0] * 1.2, w[1] * 1.18, w[2] * 1.15];
    s += paint(limbPts(pts, ws), dk(cols.sleeve), dk(cols.sleeveS), Lt, { far, limb: true, seed: 81 + sd, inkW: 1, dabs: cols.dabs ?? 4, dabCols: [dk(cols.sleeveS)], dabLen: 2.2, dabW: 0.6, shX: 0.28 });
    const u1 = unit(sub(pts[pts.length - 1], pts[pts.length - 2])), n1 = perp(u1);
    (cols.stripes ?? []).forEach((st, i) => { const c = add(pts[pts.length - 1], mul(u1, -(2.2 + i * 3.4))); s += line(add(c, mul(n1, -ws[ws.length - 1] * 0.5)), add(c, mul(n1, ws[ws.length - 1] * 0.5)), 1.5, dk(st), 1); });
    if (se > 1) [[0.12, 0.42], [0.22, 0.3]].forEach(([u, k]) => { const c = lp(A.E, A.W, u); s += qline(add(c, mul(nn, -w[1] * k)), add(c, mul(uF, 1.4)), add(c, mul(nn, w[1] * k)), 0.8, dk(cols.sleeveS), 0.9); });
  }
  if (cols.cord && A.side === "L") { const c = lp(A.E, A.W, 0.9); s += line(add(c, mul(nn, -w[2] * 0.6)), add(c, mul(nn, w[2] * 0.6)), 1.1, dk(cols.cord), 1); }
  if (A.h.wet) for (let i = 0; i < 3; i++) { const c = lp(A.E, A.W, 0.62 + 0.13 * i), o2 = (i - 1) * w[2] * 0.42; s += `<path d="${`M${f(c[0] + nn[0] * o2)},${f(c[1] + nn[1] * o2)} l${f(uF[0] * 4.2)},${f(uF[1] * 4.2)}`}" stroke="${M.moonCut}" stroke-width="0.7" stroke-linecap="round" opacity="0.85" fill="none"/>`; }   // 3 wet streaks on the wrist (water)
  if (!o.noHand) s += handOf(R, A, Lt, far);
  return s;
}
function handOf(R, A, Lt, far) {
  const dk = (c) => (far ? mix(c, INK, 0.25) : c), thumb = (A.side === "R" ? 1 : -1) * (R.face || 1) * (A.h.flip ? -1 : 1);
  return handSvg(A, R.F.hand, dk(R.S.sk), dk(R.S.skS), Lt, { thumb, mitten: true, seed: 95 + (A.side === "L" ? 0 : 2) });
}
// skirt polygon from the waist to the two end points (knees or ankles), at least minHalf wide, hem curved
function skirtPts(R, key, drop, minHalf) {
  const lv = R.levels, wa = lv[2], hp = lv[3], E = [R.legs.L[key], R.legs.R[key]], xs = E.map((p) => p[0]), cx = (xs[0] + xs[1]) / 2, hw = Math.max(Math.abs(xs[0] - xs[1]) / 2 + 3, minHalf), y = Math.max(E[0][1], E[1][1]) + drop, yM = (E[0][1] + E[1][1]) / 2 + drop;
  return [add(wa.c, [-wa.w, 0]), add(hp.c, [-hp.w - 1, 0]), [cx - hw, y - 1], [cx - hw * 0.4, y + 1.6], [cx + hw * 0.3, y + 1.2], [cx + hw, y - 1], add(hp.c, [hp.w + 1, 0]), add(wa.c, [wa.w, 0])];
}
const fanSvg = (cx, cy, r, col, sp) => `<path d="M${f(cx - r * 0.95)},${f(cy - r * 0.38)} A${f(r)},${f(r)} 0 0 1 ${f(cx + r * 0.95)},${f(cy - r * 0.38)} L${f(cx)},${f(cy)} Z" fill="${col}"/><path d="M${f(cx)},${f(cy)} L${f(cx - r * 0.5)},${f(cy - r * 0.9)} M${f(cx)},${f(cy)} L${f(cx)},${f(cy - r)} M${f(cx)},${f(cy)} L${f(cx + r * 0.5)},${f(cy - r * 0.9)}" stroke="${sp}" stroke-width="0.4" fill="none"/>`;

const lerp2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const legCols = (R) => { const S = R.S, L = R.Lt, ft = R.ch.name === "girl" ? mix(M.girlFoot, M.girlSkinWarm, L.warm ? 0.5 : 0) : S.sk; return { thigh: S.sk, thighS: S.skS, shin: S.sk, shinS: S.skS, foot: ft, footS: R.ch.name === "girl" ? M.girlFootT : S.skS, thighTo: 0.02 }; };

// ---- THE GIRL: an old cream cotton nightdress to the knee, short sleeves; the neck binding and ONE patch pocket are cut from gogo's indigo dot print, the pocket sewn on with 7 big red stitches
const girlCols = () => ({ sleeve: M.girlDress, sleeveS: M.girlDressT, sleeveEnd: 0.5, dabs: 3 });
function girlBody(R) {
  const Lt = R.Lt, lv = R.levels, fs = R.face || 1, E = R.pose.expr ?? {}, sk = skirtPts(R, "K", 1.5, lv[3].w + 5.5), hemY = Math.max(sk[2][1], sk[5][1]), hl = sk[2], hr = sk[5];
  let s = paint(sk, M.girlDress, M.girlDressT, Lt, { seed: 181, dabs: 12, dabCols: [M.girlDressT, mix(M.girlDress, M.girlDressT, 0.4)], dabLen: 6, dabW: 0.8, inkW: 1, per: 9 });
  [0.3, 0.62].forEach((u) => { s += qline(add(lv[3].c, [lerp(-lv[3].w, lv[3].w, u), 3]), [lerp(hl[0], hr[0], u), (lv[3].c[1] + hemY) / 2], [lerp(hl[0], hr[0], u), hemY - 6], 0.7, M.girlDressT, 0.7); });
  s += paint(torsoPts(R, 0, 3, 0.5).pts, M.girlDress, M.girlDressT, Lt, { seed: 183, dabs: 6, dabCols: [M.girlDressT], inkW: 1 });
  const nb = R.neckB;
  if (R.back) s += paint([add(nb, [-5.4, -1]), add(nb, [-4.6, 1.6]), add(nb, [0, 2.6]), add(nb, [4.6, 1.6]), add(nb, [5.4, -1]), add(nb, [0, 0.6])], M.girlPocket, M.girlPocketT, Lt, { seed: 186, tones: false, inkW: 0.8, rim: false });
  else {   // the neck binding, an indigo ring with white dot rings
    s += paint([add(nb, [-6.4, 0]), add(nb, [-5, 3.2]), add(nb, [0, 4.6]), add(nb, [5, 3.2]), add(nb, [6.4, 0]), add(nb, [4.4, -1.4]), add(nb, [0, 1.4]), add(nb, [-4.4, -1.4])], M.girlPocket, M.girlPocketT, Lt, { seed: 186, tones: false, inkW: 0.9, rim: false });
    s += dotRing(nb[0] - 4.2, nb[1] + 2.2, 0.85, 0.24, 0.4) + dotRing(nb[0] + 4.2, nb[1] + 2.2, 0.85, 0.24, 1.1) + dotRing(nb[0], nb[1] + 3.6, 0.85, 0.24, 2);
    const pc = add(lerp2(lv[3].c, [lv[3].c[0], hemY], 0.3), [-fs * 5.2, 0]), q = (dx, dy) => add(pc, [dx, dy]);   // the patch pocket: 7.6 x 8.4 u, 7 red stitches on the edge, 2 dot rings
    s += paint([q(-3.8, -3.8), q(3.8, -3.8), q(4, 2.6), q(0, 4.6), q(-4, 2.6)], M.girlPocket, M.girlPocketT, Lt, { seed: 185, amp: 0.12, tones: false, inkW: 0.8, rim: false });
    s += dotRing(pc[0] - 1.4, pc[1] - 0.6, 1.25, 0.3, 0.3) + dotRing(pc[0] + 1.5, pc[1] + 1.4, 1.25, 0.3, 1.5);
    [[-1.8, -3.5, 1, 0], [1.9, -3.5, 1, 0], [3.7, -1.3, 0, 1], [3.6, 1.5, 0, 1], [-3.7, -1.2, 0, 1], [-3.7, 1.5, 0, 1], [0, 4.1, 1, 0]].forEach(([dx, dy, hx, hy]) => { s += line(q(dx - hx * 0.8, dy - hy * 0.8), q(dx + hx * 0.8, dy + hy * 0.8), 0.65, M.girlStitch, 1); });
  }
  if (E.wet) s += [[-3.4, 3], [3.4, 3.4]].map((c) => `<ellipse cx="${f(nb[0] + c[0])}" cy="${f(nb[1] + c[1] - 4.4)}" rx="1.1" ry="0.5" fill="${M.moonCut}" opacity="0.75"/>`).join("");   // wet glints on the collarbone
  return s;
}

// ---- GOGO: a long faded-rose nightdress to the shin, sleeves to mid-forearm, one small safety pin at the collar; morning (o.waist): the ochre cloth tied round the waist
const gogoCols = () => ({ sleeve: M.gogoGown, sleeveS: M.gogoGownT, sleeveEnd: 1.5, dabs: 3 });
function gogoBody(R) {
  const Lt = R.Lt, lv = R.levels, fs = R.face || 1, o = R.ch.o ?? {}, wa = lv[2], hp = lv[3], nb = R.neckB, sk = skirtPts(R, "A", -9, hp.w + 8), hemY = Math.max(sk[2][1], sk[5][1]);
  const tones = [mix(M.gogoGown, M.gogoGownLit, 0.6), mix(M.gogoGown, M.gogoGownT, 0.5), mix(M.gogoGown, M.wallMoon, 0.12)];
  let s = paint(sk, M.gogoGown, M.gogoGownT, Lt, { seed: 191, dabs: 12, dabCols: [M.gogoGownT, mix(M.gogoGown, M.gogoGownLit, 0.5)], dabLen: 8, dabW: 0.9, inkW: 1, per: 10, tones, pa: 0.3 });
  [0.28, 0.7].forEach((u) => { s += qline(lp(add(hp.c, [-hp.w, 4]), add(hp.c, [hp.w, 4]), u), [lerp(sk[2][0], sk[5][0], u) + 1, (hp.c[1] + hemY) / 2], [lerp(sk[2][0], sk[5][0], u), hemY - 2], 1, M.gogoGownT, 0.7); });
  s += paint(torsoPts(R, 0, 3, 0.6).pts, M.gogoGown, M.gogoGownT, Lt, { seed: 192, dabs: 5, dabCols: [M.gogoGownT], inkW: 1, tones });
  if (o.waist) {   // morning: a plain ochre cloth tied round the waist over the gown, the knot with one tail hanging at the side
    s += paint([add(wa.c, [-wa.w - 1.4, -3]), add(wa.c, [wa.w + 1.4, -3]), add(hp.c, [hp.w + 1.8, 2]), add(hp.c, [-hp.w - 1.8, 2])], M.gogoWaist, M.gogoWaistT, Lt, { seed: 193, tones: false, inkW: 1, dabs: 6, dabCols: [M.gogoWaistT], dabLen: 5 });
    if (R.face) s += paint([add(wa.c, [fs * wa.w * 0.6 - 2, 1]), add(wa.c, [fs * wa.w * 0.6 + 4, 0]), add(wa.c, [fs * wa.w * 0.6 + 6, 14]), add(wa.c, [fs * wa.w * 0.6, 16])], M.gogoWaist, M.gogoWaistT, Lt, { seed: 194, tones: false, inkW: 0.9, rim: false });
  }
  if (R.back) return s + qline(add(lv[0].c, [0, 3]), add(lv[1].c, [0, 2]), add(wa.c, [0, -2]), 0.6, M.gogoGownT, 0.6);
  s += paint([add(nb, [-4.6, -1]), add(nb, [-4, 2]), add(nb, [0, 4.2]), add(nb, [4, 2]), add(nb, [4.6, -1]), add(nb, [0, 1.2])], M.gogoGownT, M.gogoGownT, Lt, { seed: 195, tones: false, inkW: 0.8, rim: false });
  s += `<path d="M${f(nb[0] + fs * 3.2)},${f(nb[1] + 2.4)} l${f(fs * 1.6)},0.4" stroke="${M.gogoPin}" stroke-width="0.55" stroke-linecap="round"/><circle cx="${f(nb[0] + fs * 3.2)}" cy="${f(nb[1] + 2.4)}" r="0.45" fill="${M.gogoPin}"/>`;   // the safety pin: 2 u, one glint
  s += qline(add(lv[1].c, [-fs * 4, 2]), add(lv[1].c, [-fs * 3, 8]), add(wa.c, [-fs * 4, -3]), 0.6, M.gogoGownT, 0.55);
  return s;
}

// =====================================================================================================================================================
// DRAW
const exprOf = (pose, who) => ({ ...(who === "gogo" ? { open: 0.8 } : {}), ...(pose.expr && typeof pose.expr === "object" ? pose.expr : {}), ...(pose.talk ? { talk: pose.talk } : {}) });
function group(R, inner) { const at = R.at; return `<g transform="translate(${f(at.x ?? 0)},${f(at.y ?? 0)}) scale(${at.flip ? -1 : 1},1) rotate(${f(at.rot ?? 0)}) scale(${f(R.ku)})">${inner}</g>`; }
function setup(ch, pose, at) {
  at = { ...(pose.at ?? {}), ...at };
  const R = rig(ch, pose, at);
  IS = inkScale(R.ku); CUR = { who: ch.name }; R.Lt = lightOf(ch.o ?? {}); R.S = skinOf(R); arms(R);
  return R;
}
function drawFigureRaw(ch, pose = {}, at = {}) {
  const R = setup(ch, pose, at), who = ch.name, at2 = R.at, E = exprOf(pose, who), S = R.S;
  const farSide = R.face ? (R.depthOf("L") < 0 ? "L" : "R") : null, nearSide = farSide ? (farSide === "L" ? "R" : "L") : null;
  const cols = who === "girl" ? girlCols() : gogoCols(), lc = legCols(R), body = who === "girl" ? girlBody : gogoBody;
  const armOut = (Sd) => { const A = R.arms[Sd]; if (!A) return ""; const far = Sd === farSide; logArmHand(R, A, { under: far && Math.abs(Math.sin(R.tw)) > 0.5 }); return armSvg(R, A, cols, R.Lt, { far: far && Math.abs(Math.sin(R.tw)) > 0.5 }); };
  const legOrder = farSide ? [farSide, nearSide] : ["L", "R"];
  const legsSvg = legOrder.map((Sd) => legSvg(R, Sd, lc, R.Lt, { seated: pose.seated, lying: Math.abs(at2.rot ?? 0) > 20 })).join("");
  if (!pose.noFeetLog && Math.abs(at2.rot ?? 0) < 20) for (const Sd of ["L", "R"]) logFoot({ owner: `${at2.owner ?? who}.${Sd}`, at: R.px(lp(R.legs[Sd].heel, R.legs[Sd].toe, 0.5)), planted: !pose.airFeet && !pose.seated, on: pose.airFeet ? undefined : at2.on });
  let s = "";
  if (at2.only) {   // partial draws for layered pairs: at.only = ["far" (the far arm), "core" (legs, body, neck, head), "near" (the near arm(s)), "armL" | "armR" (that arm alone)]
    const on = (k) => at2.only.includes(k);
    if (on("far") && farSide && R.arms[farSide]) s += armOut(farSide);
    if (on("core")) s += legsSvg + body(R) + neckSvg(R, R.Lt) + headSvg(R, E, R.Lt);
    if (on("near")) s += (nearSide ? [nearSide] : ["L", "R"]).filter((Sd) => R.arms[Sd]).map(armOut).join("");
    for (const Sd of ["L", "R"]) if (on("arm" + Sd) && R.arms[Sd]) s += armOut(Sd);
    logHeadOf(R);
    return group(R, s);
  }
  if (farSide && R.arms[farSide]) s += armOut(farSide);
  s += legsSvg + body(R);
  const near = nearSide ? [nearSide] : ["L", "R"], hiArm = (Sd) => R.arms[Sd] && R.arms[Sd].W[1] < R.headC[1] + R.F.ry;
  s += near.filter((Sd) => R.arms[Sd] && !hiArm(Sd)).map(armOut).join("") + neckSvg(R, R.Lt) + headSvg(R, E, R.Lt) + near.filter(hiArm).map(armOut).join("");
  logHeadOf(R);
  return group(R, s);
}
export function drawFigure(ch, pose = {}, at = {}) { return drawFigureRaw(ch, pose, at); }

// =====================================================================================================================================================
// FACTORIES, POSES
export const girl = (o = {}) => ({ name: "girl", prop: SETS.girl, o, look: "legend" });
export const gogo = (o = {}) => ({ name: "gogo", prop: SETS.gogo, o, look: "legend" });
export const PEOPLE_KEYS = { girl, gogo };
const blinkOf = (t, seed, noBlink) => { if (noBlink) return 0; const ph = (t + seed * 1.37) % 4.6; return ph < 0.16 ? Math.sin(Math.PI * ph / 0.16) : 0; };
const SEED = { girl: 0.3, gogo: 2.9 };
const LEG0 = { L: { hip: 0, knee: 0 }, R: { hip: 0, knee: 0 } };
// standing pose (kit-compatible name): t drives breath; o.blinks = [times] forces blinks instead of the automatic ones
export function stand(t = 0, o = {}, who = "girl") { const bl = (o.blinks ?? []).reduce((m, b) => Math.max(m, 1 - Math.abs(t - b - 0.06) / 0.06), 0); return { t, blink: Math.max(0, bl, o.blinks ? 0 : blinkOf(t, SEED[who], o.noBlink)), legs: LEG0, hands: {}, head: { yaw: 0, tilt: 0, nod: 0 }, expr: o.expr ?? {} }; }
const base = (who, t, o, p) => ({ t, blink: blinkOf(t, SEED[who], o.noBlink), legs: LEG0, hands: {}, head: { yaw: 0, tilt: 0, nod: 0, ...(o.head ?? {}) }, ...p, expr: { ...(p.expr ?? {}), ...(o.expr ?? {}) }, ...(o.at || o.flip ? { at: { ...(p.at ?? {}), ...(o.at ?? {}), ...(o.flip ? { flip: true } : {}) } } : {}) });
// seated root height above the FLOOR: the pelvis rests ON a mattress top (girl's bed 84 u, gogo's 96 u, DESIGN-SETS) + 3 u (hip joint above the seat) = 87 / 99; o.seatY overrides (a stool, the floor: 3)
const seatY = (o, who = "girl") => o.seatY ?? (who === "gogo" ? 99 : 87);
const sw = (a, b, k) => a + (b - a) * k;   // blend
// a SCREEN direction (sx right, sy down) -> a figure-space vector for a figure lying with rot -90 at yaw `yaw` (free legs: thighDir / shinDir / footDir / soleDir)
const scr = (sx, sy, yaw) => { const th = yaw * D2R; return [-sy * Math.cos(th), -sx, -sy * Math.sin(th)]; };
const ang = (deg) => [Math.cos(deg * D2R), Math.sin(deg * D2R)];   // screen angle: 0 right, 90 down
export const POSES = {
  girl: {
    stand: (t, o) => base("girl", t, o, { at: { yaw: 40 }, expr: { brow: 0 } }),
    bare_feet: (t, o) => base("girl", t, o, { at: { yaw: 25 }, legs: { L: { hip: 0, knee: 0, splay: 3 }, R: { hip: 0, knee: 0, splay: 3 } }, head: { yaw: 0, tilt: 0, nod: 12 }, hands: { L: { aim: [95, 0.95] }, R: { aim: [85, 0.95] } }, expr: { lookY: 0.7, brow: 0.1 } }),
    asleep_foot: (t, o) => { const k = o.k ?? 0, Y = -15, cu = o.curl ?? 0, cy = -0.5, cz = 0.8, fw = (a, b) => { const v = scr(...ang(a), Y), fd = [-Math.sin(Y * D2R) * cz + 0, cy, Math.cos(Y * D2R) * cz], c = Math.cos(b * D2R), s = Math.sin(b * D2R); return [v[0] * c + fd[0] * s, v[1] * c + fd[1] * s, v[2] * c + fd[2] * s]; }, dn = sw(92, 172, k), th = ang(sw(sw(8, 4, k), 165, cu)), sh = ang(sw(dn, 90, cu)), fa = sw(dn - sw(70, 150, k), 95, cu), ft = ang(fa), so = ang(fa + 90);
      // curl: k 0 -> 1 lerps the hanging R leg (curl 1 pose, k 0 = the old pose exactly) to the L leg's pulled-up tuck (weight cu*k, unit vectors re-normalised)
      const Lg = { thighDir: cu ? fw(3, sw(0, 55, cu)) : scr(...ang(3), Y), shinDir: cu ? fw(10, sw(0, -25, cu)) : scr(...ang(10), Y), footDir: scr(...ang(-70), Y), soleDir: scr(...ang(20), Y) };
      const Rg = { thighDir: cu ? fw(sw(sw(8, 4, k), 165, cu), sw(0, 45, cu)) : scr(th[0], th[1], Y), shinDir: scr(sh[0], sh[1], Y), footDir: scr(ft[0], ft[1], Y), soleDir: scr(so[0], so[1], Y) };
      const kk = cu * k, mx = (u, v) => { if (kk <= 0) return u; const m = u.map((x, i) => x + (v[i] - x) * kk), n = Math.hypot(...m) || 1; return m.map((x) => x / n); };
      const Rk = { thighDir: mx(Rg.thighDir, Lg.thighDir), shinDir: mx(Rg.shinDir, Lg.shinDir), footDir: mx(Rg.footDir, Lg.footDir), soleDir: mx(Rg.soleDir, Lg.soleDir) };
      return base("girl", t, o, { at: { yaw: Y, rot: -90 }, pitch: 4, bend: 8, side: cu * (o.spine ?? -22), legs: { L: Lg, R: Rk }, head: { yaw: 0, tilt: 8, nod: 0 }, hands: { R: { at: cu ? [sw(-13, o.hx ?? -9, cu), sw(64, o.hy ?? 112, cu), sw(14, o.hz ?? 18, cu)] : [-13, 64, 14], pose: "palm", elbow: cu ? 1 : -1 }, L: { at: [9, 56, 16], pose: "open", elbow: -1 } }, expr: o.eyes ? { open: 1, brow: 0.2, part: 0.3 } : { shut: true, part: 0.6 } }); },
    fan: (t, o) => { const w = 2 * Math.PI * 3 * (o.t ?? t), d = 3 * Math.sin(w); return base("girl", t, o, { at: { yaw: 90, rot: -90 }, bend: o.bend ?? 22, head: { yaw: -35, tilt: 6, nod: 0 }, legs: { L: { hip: o.lh ?? 22, knee: o.lk ?? 30, foot: 25 }, R: { hip: 55, knee: 80, foot: 20 } }, hands: { R: { at: [-7 + d * 0.3, (o.fy ?? 112) + d, o.fz ?? 20], pose: "open", elbow: o.elb ?? -1 }, L: { at: [13, 62, 8], pose: "open" } }, expr: { wet: 1, open: 0.9, brow: 0.3, part: 0.5 } }); },
    whisper: (t, o) => base("girl", t, o, { at: { yaw: 55, rot: -40 }, pitch: 6, legs: { L: { hip: 50, knee: 8 }, R: { hip: 54, knee: 12 } }, head: { yaw: -30, tilt: 0, nod: -8 }, hands: { R: { aim: [95, 0.9], pose: "palm" }, L: o.L ? { px: o.L, pose: "palm", elbow: 1 } : { at: [4, 113, 17], pose: "palm", elbow: 1, ang: 30 } }, expr: { open: 1.05, brow: 0.7, part: 0.3, look: 0.6 } }),
    wick: (t, o) => base("girl", t, o, { at: { yaw: 70 }, root: [0, seatY(o), 0], pitch: 6, seated: true, legs: { L: { hip: 88, knee: 10 }, R: { hip: 90, knee: 8 } }, head: { yaw: 10, tilt: 0, nod: 6 }, hands: { R: o.R ? { px: o.R, pose: "pinch", elbow: -1 } : { at: [-8, 84, 34], pose: "pinch", elbow: -1 }, L: { at: [12, 30, 30], pose: "palm", elbow: -1 } }, expr: { open: 1, brow: 0.2, part: 0.2, look: 0.8 } }),
    blanket_fling: (t, o) => { const k = o.k ?? 0; return base("girl", t, o, { at: { yaw: 70 }, root: [0, seatY(o), 0], pitch: sw(8, -12, k), seated: true, legs: { L: { hip: 88, knee: 10 }, R: { hip: 90, knee: 8 } }, head: { yaw: 0, tilt: 0, nod: 4 }, hands: { R: { at: [-14, sw(70, 112, k), sw(38, -18, k)], pose: "grip", elbow: -1 }, L: { at: [14, sw(70, 112, k), sw(38, -18, k)], pose: "grip", elbow: -1 } }, expr: { open: 1, brow: 0.6, part: 0.6 } }); },
    sees_dent: (t, o) => base("girl", t, o, { at: { yaw: 45 }, root: [0, seatY(o), 0], pitch: 14, seated: true, legs: { L: { hip: 88, knee: 10 }, R: { hip: 90, knee: 8 } }, head: { yaw: -60, tilt: 0, nod: 22 }, hands: { R: { at: [-10, 52, 24], pose: "grip", elbow: 1 }, L: { at: [12, 22, 28], pose: "palm", elbow: -1 } }, noBlink: true, expr: { open: 1.1, brow: 0.25, part: 0, lookY: 0.7 } }),
    kick: (t, o) => { const k = o.k ?? 0; return base("girl", t, o, { at: { yaw: 90 }, root: [0, seatY(o), -4], pitch: sw(-24, -30, k), seated: true, legs: { L: { hip: sw(120, 84, k), knee: sw(135, 10, k) }, R: { hip: sw(116, 80, k), knee: sw(130, 8, k) } }, head: { yaw: -30, tilt: 0, nod: 6 }, hands: { R: { at: [-9, 28, -24], pose: "palm" }, L: { at: [9, 28, -24], pose: "palm" } }, expr: { open: 1, brow: -0.5, part: sw(0.3, 0.9, k) } }); },
    // ---- T3b girl action poses. o.ground = height of the surface under her feet / knees (a bed top 84; default floor 0); o.flip mirrors. Ground-based poses keep the ground point as the origin.
    brick_slide: (t, o) => { const g0 = o.ground ?? 0; return base("girl", t, o, { at: { yaw: 70 }, root: [0, g0 + 24, 0], pitch: 45, bend: 8, noFeetLog: true, legs: { L: { hip: 105, knee: 125 }, R: { hip: 108, knee: 128 } }, head: { yaw: 0, tilt: 0, nod: 22 }, hands: { R: { at: [-7, g0 + 14, 33], pose: "palm", elbow: -1 }, L: { at: [7, g0 + 14, 33], pose: "palm", elbow: -1 } }, expr: { open: 0.95, brow: -0.3, part: 0.3 } }); },
    brick_sill: (t, o) => { const sill = o.sill ?? 105, up = o.up ?? 5; return base("girl", t, o, { at: { yaw: 75 }, root: [0, 62 + up, 0], pitch: 6, noFeetLog: true, legs: { L: { hip: 0, knee: 0, foot: 40 }, R: { hip: 0, knee: 0, foot: 40 } }, head: { yaw: 10, tilt: 0, nod: -6 }, hands: { R: { at: [-6, sill + 5, 24], pose: "palm", elbow: -1 }, L: { at: [6, sill + 5, 24], pose: "palm", elbow: -1 } }, expr: { open: 1, smile: 0.8, brow: 0.2, look: 0.6 } }); },
    snatch: (t, o) => base("girl", t, o, { at: { yaw: 90, rot: o.rot ?? 90 }, pitch: 0, bend: 4, noFeetLog: true, legs: { L: { hip: 4, knee: 4 }, R: { hip: 4, knee: 4 } }, head: { yaw: 0, tilt: 0, nod: o.nod ?? -20 }, hands: { R: { aim: [92, 1], pose: o.fist ? "grip" : "open", elbow: -1, wet: 1 }, L: { at: [o.lx ?? 0, o.ly ?? 52, o.lz ?? 10], pose: "grip", elbow: o.el ?? -1 } }, expr: { open: 1.1, brow: 0.5, part: 0.4, lookY: 0.8 } }),
    leap_crouch: (t, o) => { const g0 = o.ground ?? 0; return base("girl", t, o, { at: { yaw: 80 }, root: [0, g0 + 24, -2], pitch: 38, bend: 6, noFeetLog: true, legs: { L: { hip: 105, knee: 125 }, R: { hip: 100, knee: 120 } }, head: { yaw: 0, tilt: 0, nod: -14 }, hands: { R: { at: [-6, g0 + 70, 20], pose: "grip", elbow: -1 }, L: { aim: [-30, 0.7], pose: "palm", elbow: -1 } }, expr: { open: 1.1, brow: 0.6, part: 0.2, look: 0.8 } }); },
    leap: (t, o) => base("girl", t, o, { at: { yaw: 80, rot: 18 }, root: [0, 62, 0], pitch: 14, noFeetLog: true, airFeet: true, legs: { L: { hip: 80, knee: 110 }, R: { hip: 72, knee: 100 } }, head: { yaw: 0, tilt: 0, nod: -8 }, hands: { R: { at: [-6, 92, 16], pose: "grip", elbow: -1 }, L: { aim: [-25, 1], pose: "open", elbow: 1 } }, expr: { open: 1.2, brow: 0.7, part: 0.9, look: 0.9 } }),
    eyes_stone: (t, o) => { const k = o.k ?? 0; return base("girl", t, o, { at: { yaw: 40 }, root: [0, seatY(o), 0], pitch: 8, seated: true, legs: { L: { hip: 88, knee: 10 }, R: { hip: 90, knee: 8 } }, head: { yaw: sw(0, -15, k), tilt: 0, nod: sw(22, -2, k) }, hands: { R: { at: [-6, seatY(o) + 26, 18], pose: "grip", elbow: -1 }, L: { at: [10, seatY(o) + 4, 8], pose: "palm", elbow: -1 } }, noBlink: true, expr: { open: sw(0.7, 1.15, k), brow: sw(0.1, -0.7, k), lookY: sw(0.8, -0.1, k), look: sw(-0.2, 0.9, k), part: 0 } }); },
    stone_up: (t, o) => base("girl", t, o, { at: { yaw: 75 }, root: [0, seatY(o), 0], pitch: -4, seated: true, legs: { L: { hip: 88, knee: 10 }, R: { hip: 90, knee: 8 } }, head: { yaw: 0, tilt: 0, nod: -10 }, hands: { R: { aim: [-52, 1], pose: "pinch", elbow: -1 }, L: { aim: [150, 0.75], pose: "palm", elbow: 1 } }, expr: { open: 1.1, brow: -0.2, part: 0.1, look: 0.9, lookY: -0.4 } }),
    throw: (t, o) => { const k = o.k ?? 0, g0 = o.ground ?? 0; return base("girl", t, o, { at: { yaw: 90 }, root: [0, g0 + 33, 0], pitch: sw(-4, 12, k), twist: sw(-38, 14, k), noFeetLog: true, legs: { L: { hip: 8, knee: 95 }, R: { hip: 12, knee: 100 } }, head: { yaw: sw(10, 0, k), tilt: 0, nod: sw(-6, -10, k) }, hands: { R: { aim: [sw(-150, -22, k), sw(0.85, 1, k)], pose: k > 0.6 ? "open" : "grip", elbow: sw(-1, 1, k) > 0 ? 1 : -1 }, L: { aim: [sw(20, 70, k), 0.6], pose: "palm", elbow: -1 } }, expr: { open: 1.1, brow: -0.6, part: sw(0.2, 0.9, k) } }); },
    yank_brick: (t, o) => { const sill = o.sill ?? 105; return base("girl", t, o, { at: { yaw: 75 }, root: [0, 62, -3], pitch: -8, noFeetLog: true, legs: { L: { hip: 8, knee: 4 }, R: { hip: -14, knee: 6 } }, head: { yaw: 0, tilt: 0, nod: 4 }, hands: { R: { at: [-6, sill + 4, 22], pose: "grip", elbow: -1 }, L: { at: [6, sill + 4, 22], pose: "grip", elbow: -1 } }, expr: { open: 1, brow: -0.6, part: 0.3 } }); },
    slam_shutter: (t, o) => base("girl", t, o, { at: { yaw: 90 }, root: [0, 62, 0], pitch: 14, twist: 16, noFeetLog: true, legs: { L: { hip: 14, knee: 4 }, R: { hip: -16, knee: 4 } }, head: { yaw: -10, tilt: 0, nod: 4 }, hands: { R: { aim: [-8, 1], pose: "palm", elbow: -1 }, L: { aim: [-18, 0.8], pose: "palm", elbow: -1 } }, expr: { open: 1, brow: -0.7, part: 0.2 } }),
    shove_brick: (t, o) => { const g0 = o.ground ?? 0; return base("girl", t, o, { at: { yaw: 80 }, root: [0, g0 + 24, -4], pitch: 52, bend: 6, noFeetLog: true, legs: { L: { hip: 100, knee: 130 }, R: { hip: 104, knee: 126 } }, head: { yaw: 0, tilt: 0, nod: 20 }, hands: { R: { at: [-6, g0 + 14, 34], pose: "palm", elbow: -1 }, L: { at: [7, g0 + 8, 30], pose: "palm", elbow: -1 } }, expr: { open: 0.95, brow: -0.5, part: 0.2 } }); },
    understands: (t, o) => { const k = o.k ?? 0; return base("girl", t, o, { at: { yaw: 40 }, pitch: 8, bend: 4, head: { yaw: sw(0, -10, k), tilt: 0, nod: sw(20, 4, k) }, hands: { R: { at: [-8, 82, 24], pose: "grip", elbow: -1 }, L: { aim: [95, 0.95] } }, noBlink: true, expr: { open: sw(0.8, 1.3, k), brow: sw(0, 0.4, k), part: sw(0, 0.55, k), lookY: sw(0.8, 0.1, k) } }); },
    // lap poses: sit ON gogo's thighs (TP.pair places them); held = sideways in her lap (20 / 31), fist on her own chest; shake_gogo = both hands on gogo's upper arm (26: o.L / o.R px)
    caught: (t, o) => base("girl", t, o, { at: { yaw: 70 }, root: [0, 62, 0], pitch: -6, bend: o.bend ?? 10, noFeetLog: true, airFeet: true, legs: { L: { hip: o.lh ?? 150, knee: o.lk ?? 165, foot: o.lf ?? 45 }, R: { hip: (o.lh ?? 150) - 5, knee: (o.lk ?? 165) - 6, foot: o.lf ?? 45 } }, head: { yaw: 0, tilt: 0, nod: -4 }, hands: { R: o.R ? { px: o.R, pose: "grip", elbow: -1 } : { at: [-6, 90, 16], pose: "grip", elbow: -1 }, L: o.L ? { px: o.L, pose: "palm", elbow: 1 } : { at: [8, 80, 14], pose: "palm", elbow: 1 } }, noBlink: true, expr: { open: 1.2, brow: 0.7, part: 0.8, look: 0.5 } }),
    held: (t, o) => base("girl", t, o, { at: { yaw: 70 }, root: [0, 62, 0], pitch: -6, bend: o.bend ?? 22, noFeetLog: true, airFeet: true, legs: { L: { hip: o.lh ?? 150, knee: o.lk ?? 165, foot: o.lf ?? 45 }, R: { hip: (o.lh ?? 150) - 5, knee: (o.lk ?? 165) - 6, foot: o.lf ?? 45 } }, head: { yaw: 0, tilt: 0, nod: 22 }, hands: { R: o.R ? { px: o.R, pose: "grip", elbow: -1 } : { at: [-6, 90, 16], pose: "grip", elbow: -1 }, L: o.L ? { px: o.L, pose: "palm", elbow: 1 } : { at: [8, 76, 14], pose: "palm", elbow: 1 } }, noBlink: true, expr: { open: 0.9, brow: 0.4, part: 0.1, lookY: 0.8, look: 0.5, ...(o.expr ?? {}) } }),
    shake_gogo: (t, o) => { const sh = 3 * Math.sin((o.t ?? t) * Math.PI * 2 * 3); return base("girl", t, o, { at: { yaw: -55 }, root: [0, 62, 0], pitch: 4, bend: 10, noFeetLog: true, airFeet: true, legs: { L: { hip: o.lh ?? 126, knee: o.lk ?? 142 }, R: { hip: (o.lh ?? 126) - 5, knee: (o.lk ?? 142) - 6 } }, head: { yaw: 0, tilt: 0, nod: 4 }, hands: { R: o.R ? { px: add(o.R, [sh, 0]), pose: "grip", elbow: 1 } : { aim: [20, 0.8], pose: "grip", elbow: 1 }, L: o.L ? { px: add(o.L, [sh, 0]), pose: "grip", elbow: 1 } : { aim: [10, 0.8], pose: "grip", elbow: -1 } }, noBlink: true, expr: { open: 1.2, brow: 0.9, part: 1.6, talk: 1 } }); },
  },
  gogo: {
    stand: (t, o) => base("gogo", t, o, { at: { yaw: 40 }, pitch: 6, bend: 4, head: { yaw: 0, tilt: 0, nod: -6 }, expr: { brow: 0 } }),
    // ---- T3b gogo poses. Lying / seated poses: bed top 96 -> seatY default 99. o.L / o.R = px targets (TP.pair feeds them).
    asleep: (t, o) => base("gogo", t, o, { at: { yaw: 90, rot: -90 }, pitch: 0, breath: 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * 0.3), legs: { L: { hip: 2, knee: 3, foot: 25 }, R: { hip: 3, knee: 3, foot: 25 } }, head: { yaw: -20, tilt: 4, nod: 0 }, hands: { R: { at: [-3, 100, 9.5], pose: "palm", elbow: -1, ang: 80 }, L: { aim: [10, 0.4], pose: "palm", elbow: -1 } }, expr: { shut: true, part: 0.35 } }),
    jolt: (t, o) => base("gogo", t, o, { at: { yaw: 90, rot: -90 }, pitch: 0, bend: 75, shUp: 2, legs: { L: { hip: 2, knee: 3, foot: 25 }, R: { hip: 3, knee: 3, foot: 25 } }, head: { yaw: 0, tilt: 0, nod: -4 }, hands: { R: { aim: [100, 0.55], pose: "palm", elbow: -1 }, L: { aim: [80, 0.55], pose: "palm", elbow: 1 } }, noBlink: true, expr: { open: 1.3, brow: 0.9, part: 0.8, look: 0.9 } }),
    catch: (t, o) => base("gogo", t, o, { at: { yaw: 75 }, root: [0, seatY(o, "gogo"), 0], pitch: -8, seated: true, legs: { L: { hip: 88, knee: 10 }, R: { hip: 90, knee: 8 } }, head: { yaw: 0, tilt: 0, nod: -2 }, hands: { R: o.R ? { px: o.R, pose: "palm", elbow: -1, ang: -12 } : { aim: [-8, 1], pose: "palm", elbow: -1, ang: -12 }, L: o.L ? { px: o.L, pose: "palm", elbow: 1, ang: -12 } : { aim: [-22, 1], pose: "palm", elbow: 1, ang: -12 } }, noBlink: true, expr: { open: 1.25, brow: 0.5, part: 0.5, look: 0.8 } }),
    hold: (t, o) => base("gogo", t, o, { at: { yaw: 75 }, root: [0, seatY(o, "gogo"), 0], pitch: 10, bend: 6, seated: true, legs: { L: { hip: 88, knee: 10 }, R: { hip: 90, knee: 8 } }, head: { yaw: 0, tilt: 0, nod: 20 }, hands: { R: o.R ? { px: o.R, pose: "hold", elbow: 1 } : { aim: [50, 0.7], pose: "hold", elbow: 1 }, L: o.L ? { px: o.L, pose: "palm", elbow: -1 } : { aim: [30, 0.8], pose: "palm", elbow: -1 } }, expr: { open: 0.8, brow: -0.5, talk: o.talk ?? 0.6, look: 0.6, lookY: 0.6 } }),
    hand_edge: (t, o) => base("gogo", t, o, { at: { yaw: 75 }, root: [0, seatY(o, "gogo"), 0], pitch: 14, seated: true, legs: { L: { hip: 88, knee: 10 }, R: { hip: 90, knee: 8 } }, head: { yaw: 0, tilt: 0, nod: 24 }, hands: { R: { aim: [96, 1], pose: "open", elbow: -1 }, L: { at: [12, 98, 10], pose: "palm", elbow: -1 } }, noBlink: true, expr: { open: 1.1, brow: 0.5, part: 0.2, lookY: 0.9 } }),
    limp: (t, o) => { const k = o.k ?? 0; return base("gogo", t, o, { at: { yaw: 75 }, root: [0, seatY(o, "gogo"), 0], pitch: sw(10, 16, k), bend: sw(6, 12, k), seated: true, legs: { L: { hip: 88, knee: 10 }, R: { hip: 90, knee: 8 } }, head: { yaw: 0, tilt: sw(0, 8, k), nod: sw(20, 38, k) }, hands: { R: o.R ? { px: o.R, pose: "open", elbow: -1 } : { aim: [sw(60, 93, k), 1], pose: "open", elbow: -1 }, L: o.L ? { px: o.L, pose: "open", elbow: -1 } : { aim: [sw(30, 100, k), 1], pose: "open", elbow: -1 } }, noBlink: true, breath: 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * 0.3), expr: { open: sw(0.8, 0.05, k), brow: 0, part: sw(0.1, 0.4, k), shut: k > 0.85 } }); },
    gasp: (t, o) => { const k = o.k ?? 0; return base("gogo", t, o, { at: { yaw: 75 }, root: [0, seatY(o, "gogo"), 0], pitch: sw(-6, 12, k), bend: sw(2, 10, k), shUp: sw(3, 0, k), breath: sw(1, 0.6, k), seated: true, legs: { L: { hip: 88, knee: 10 }, R: { hip: 90, knee: 8 } }, head: { yaw: 0, tilt: 0, nod: sw(-8, 26, k) }, hands: { R: o.R ? { px: o.R, pose: "grip", elbow: 1 } : { aim: [sw(-10, 40, k), 0.9], pose: "palm", elbow: 1 }, L: o.L ? { px: o.L, pose: "grip", elbow: -1 } : { aim: [sw(-30, 20, k), 0.9], pose: "palm", elbow: -1 } }, noBlink: true, expr: { open: sw(1.3, 0.05, k), brow: sw(0.9, 0.3, k), part: sw(1.2, 0.2, k), shut: k > 0.8, look: 0.6 } }); },
    sweep: (t, o) => { const k = o.k ?? 0; return base("gogo", t, o, { at: { yaw: 80 }, pitch: sw(35, 42, k), bend: 4, noFeetLog: true, legs: { L: { hip: 8, knee: 6 }, R: { hip: -6, knee: 8 } }, head: { yaw: 0, tilt: 0, nod: sw(8, 4, k) }, hands: { R: { aim: [sw(35, 58, k), 1], pose: "grip", elbow: -1 }, L: k > 0.5 ? { aim: [sw(40, 60, k), 0.9], pose: "grip", elbow: 1 } : { at: [8, 58, 6], pose: "palm", elbow: 1 } }, expr: { open: 0.75, brow: sw(-0.3, -0.6, k), part: 0, lookY: 0.7 } }); },
    at_nest: (t, o) => base("gogo", t, o, { at: { yaw: 40 }, pitch: 6, bend: 4, head: { yaw: 0, tilt: 0, nod: 10 }, hands: { R: { at: [-8, 112, 16], pose: "palm", elbow: -1 }, L: { aim: [95, 0.95] } }, expr: { open: 0.9, brow: 0.3, part: 0.15, lookY: 0.7 } }),
  },
};
export const POSE_NAMES = Object.fromEntries(Object.entries(POSES).map(([k, v]) => [k, Object.keys(v)]));
export function pose(who, name, t = 0, o = {}) { const g = POSES[who]?.[name]; if (!g) throw new Error(`TP.pose: no pose ${who}.${name} (have ${POSE_NAMES[who]?.join(", ")})`); return g(t, o); }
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
// PROPS: placeholder shapes at DESIGN-SETS sizes, origin = the grip point, k px per u. Colours are M.
const PROP = { stone: { grip: [0, 0] }, brick: { grip: [0, 0] }, broom: { grip: [0, 0] } };
export function prop(kind, x, y, k, o = {}) {
  const T = (inner) => `<g transform="translate(${f(x)},${f(y)}) rotate(${f(o.rot ?? 0)}) scale(${f(k)})">${inner}</g>`;
  if (kind === "stone") return T(`<path d="M-3.5,0.6 Q-3.2,-2.6 -0.6,-2.8 Q2.4,-3 3.4,-0.6 Q3.7,2 1.2,2.7 Q-2.6,3 -3.5,0.6 Z" fill="${M.stone}" stroke="${INK}" stroke-width="0.5"/><path d="M-2.4,1.6 Q0,2.8 2.6,1.2 Q3.4,2 1.2,2.7 Q-2.2,2.9 -2.4,1.6 Z" fill="${M.stoneT}"/><ellipse cx="-1.1" cy="-1.5" rx="1.3" ry="0.45" fill="${M.stoneGlint}"/>`);
  if (kind === "brick") return T(`<rect x="-11" y="-5.25" width="22" height="10.5" rx="0.8" fill="${M.brick}" stroke="${INK}" stroke-width="0.7"/><path d="M-11,-5.25 L11,-5.25 L11,-3.4 L-11,-3.4 Z" fill="${M.brickTop}"/><path d="M-10.4,2.4 L10.4,2.4 L10.4,4.7 L-10.4,4.7 Z" fill="${M.brickT}" opacity="0.8"/>` + Array.from({ length: 12 }, (_, i) => `<circle cx="${f(-9.5 + 19 * hash(500 + i))}" cy="${f(-2 + 6 * hash(520 + i))}" r="0.45" fill="${M.brickT}"/>`).join(""));
  if (kind === "broom") return T(`<path d="M-1.7,-40 L1.7,-40 L1.7,70 L-1.7,70 Z" fill="${M.broom}" stroke="${INK}" stroke-width="0.7"/><path d="M0.6,-38 L0.6,68" stroke="${M.broomT}" stroke-width="0.6"/><path d="M-2.6,68 L2.6,68 L7,105 L-7,105 Z" fill="${M.broomBristle}" stroke="${INK}" stroke-width="0.7"/><path d="M-1.4,72 L-4.6,103 M0.4,72 L0.2,104 M2.2,72 L4.6,103" stroke="${M.broomBristleT}" stroke-width="0.6"/><rect x="-3" y="66" width="6" height="3.4" fill="${M.broomT}" stroke="${INK}" stroke-width="0.4"/>`);
  return "";
}
export function held(ch, pose, at, o = {}) {   // a placeholder prop hung from a hand's grip (heldProp, logged)
  const R = setup(ch, pose, at), Sd = o.hand ?? "R", A = R.arms[Sd]; if (!A) return "";
  const k = R.ku, fl = R.at.flip ? -1 : 1, g = { ...(PROP[o.kind] ?? { grip: [0, 0] }), ...(o.grip ? { grip: o.grip } : {}) }, p = heldProp({ id: o.id ?? o.kind, hand: { grip: R.px(A.grip), ang: fl * ((R.at.rot ?? 0) + A.ang) }, by: `${R.at.owner ?? ch.name}.${Sd}`, grip: g.grip, k, turn: false, rot0: o.rot ?? 0 });
  return prop(o.kind, p.x, p.y, k, { rot: o.rot ?? 0 });
}

// =====================================================================================================================================================
// PAIRS: gogo on her bed + the girl, both placed by ONE call with computed contacts (the girl's pelvis ON gogo's thigh, her head under gogo's chin, gogo's hands on the girl).
//   TP.pair(kind, { x, y, u, flip, light, lampSide, t, k, bedY (gogo's mattress top 96), talk, grey, slip }) -> svg   (x, y = the floor point under gogo's seat; draws gogo far arm + body, the girl, gogo's near arm)
//   kind: "catch" (19: girl lands in gogo's arms), "hold" (20-21: left arm round the girl, right hand closes her fist, k = girl bend), "shake" (26: limp gogo, the girl's hands on her upper arm, o.t = 3 Hz shakes),
//         "hug" (31: k 0 gasp .. 1 crushed hug)
//   TP.pairInfo(kind, o) -> { svg, lap, gogoAt, girlAt, fist } for the board (px).
export function pairInfo(kind, o = {}) {
  const u = o.u ?? 3, t = o.t ?? 0, fl = o.flip ? -1 : 1, light = o.light ?? "LAMP", seat = (o.bedY ?? 96) + 3;
  const fo = { light, lampSide: o.lampSide, t }, gch = gogo({ ...fo, grey: o.grey ?? (kind === "shake" ? 1 : 0), slip: o.slip ?? (kind === "catch" ? 1 : 0) }), hch = girl(fo);
  const gAt = { x: o.x ?? 180, y: o.y ?? 600, u, owner: "gogo", ...(o.flip ? { flip: true } : {}) };
  const gName = { catch: "catch", hold: "hold", shake: "limp", hug: "gasp" }[kind], gk = kind === "hug" ? (o.k ?? 1) : kind === "shake" ? 1 : 0;
  const gp0 = pose("gogo", gName, t, { seatY: seat, k: gk, talk: o.talk });
  const gJ = joints(gch, gp0, gAt).Jp, up = (v) => [0, -v * u];
  const knee = lp(gJ.kneeL ?? gJ.pelvis, gJ.kneeR ?? gJ.pelvis, 0.5), fwdS = Math.sign(knee[0] - gJ.pelvis[0]) || fl;
  const dirK = unit(sub(knee, gJ.pelvis));
  // the girl's pose + the target for her head (just under gogo's chin; for shake / hug at gogo's chest)
  const gy = { catch: -75, hold: 70, shake: -55, hug: -62 }[kind];
  const hp0 = (hand = {}) => pose("girl", kind === "catch" ? "caught" : kind === "shake" ? "shake_gogo" : "held", t, { at: { yaw: gy }, bend: kind === "hug" ? 10 : (o.bend ?? (kind === "hold" ? 38 : 22)), ...hand });
  const j0 = joints(hch, hp0(), { x: 0, y: 0, u, rot: 0, ...(o.flip ? { flip: true } : {}) }).Jp, v0 = sub(j0.head, j0.pelvis), Lg = len(v0);
  const lean = (o.lean ?? 35) * D2R, headT = kind === "catch" ? add(add(add(gJ.pelvis, mul(sub(knee, gJ.pelvis), o.s ?? 0.85)), up(5)), [-fwdS * Lg * Math.sin(lean), -Lg * Math.cos(lean)]) : add(gJ.head, [fwdS * (o.fwd ?? { hug: 2, hold: 9, shake: 4 }[kind]) * u, (o.drop ?? { hug: 26, hold: 31, shake: 25 }[kind]) * u]);
  let best = null;
  if (kind === "catch") { const s0 = o.s ?? 0.85, lapP = add(add(gJ.pelvis, mul(sub(knee, gJ.pelvis), s0)), up(5)); best = { e: 0, s: s0, lap: lapP }; }   // sat on gogo's thigh, torso leaning back (o.lean, default 35 deg from vertical) into her chest
  else for (let s = 0.1; s <= 1.0001; s += 0.05) { const lapP = add(add(gJ.pelvis, mul(sub(knee, gJ.pelvis), s)), up(kind === "catch" ? 18 : 5)), e = Math.abs(len(sub(headT, lapP)) - Lg); if (!best || e < best.e) best = { e, s, lap: lapP }; }
  const lap = best.lap, v = sub(headT, lap), th = (Math.atan2(v[1], v[0]) - Math.atan2(v0[1], v0[0])) / D2R * (o.flip ? -1 : 1);
  const place = (hand) => { const base0 = { x: 0, y: 0, u, rot: th, ...(o.flip ? { flip: true } : {}) }, p0 = hp0(hand), pj = joints(hch, p0, base0).Jp.pelvis; return { p: p0, at: { ...base0, x: lap[0] - pj[0], y: lap[1] - pj[1], owner: "girl" } }; };
  let G = place({}), gJ2 = joints(hch, G.p, G.at).Jp;
  // contacts: gogo's hands from the girl's body (px), and the girl's hands from gogo's arm
  let gHand = {}, hHand = {};
  if (kind === "hold") { gHand = { R: lp(gJ2.gripR, gJ2.wristR, 0.2), L: add(gJ2.shoulderL, [-fwdS * 2 * u, 8 * u]) }; }
  if (kind === "hug") { gHand = { R: add(gJ2.shoulderL, [fwdS * 1 * u, 8 * u]), L: add(gJ2.pelvis, [-fwdS * 3 * u, -10 * u]) }; hHand = { R: add(gJ.shoulderR, [-fwdS * 3 * u, 6 * u]), L: add(gJ.shoulderR, [-fwdS * 2 * u, 14 * u]) }; }
  if (kind === "shake") { hHand = { R: lp(gJ.shoulderR, gJ.elbowR, 0.4), L: lp(gJ.shoulderR, gJ.elbowR, 0.75) }; }
  if (kind === "catch") { gHand = { R: add(lp(gJ2.chest, gJ2.waist, 0.4), [fwdS * 2 * u, 0]), L: add(lp(gJ2.waist, gJ2.pelvis, 0.3), [fwdS * 2 * u, 0]) }; }   // her arms close round the girl's ribs and waist (px of the girl's joints)
  const gp = pose("gogo", gName, t, { seatY: seat, k: gk, talk: o.talk, ...gHand });
  if (hHand.R) { G = place(hHand); gJ2 = joints(hch, G.p, G.at).Jp; }
  if (kind === "hold") { const r = joints(hch, G.p, G.at).Jp; gHand = { R: lp(r.gripR, r.wristR, 0.2), L: add(r.shoulderL, [-fwdS * 2 * u, 8 * u]) }; }
  const gpF = pose("gogo", gName, t, { seatY: seat, k: gk, talk: o.talk, ...gHand });
  const svg = drawFigure(gch, gpF, { ...gAt, only: ["far", "core"] }) + drawFigure(hch, G.p, G.at) + drawFigure(gch, gpF, { ...gAt, only: ["near"] });
  return { svg, lap, gogoAt: gAt, girlAt: G.at, fist: gJ2.gripR, rot: th, err: best.e };
}
export const pair = (kind, o = {}) => pairInfo(kind, o).svg;
