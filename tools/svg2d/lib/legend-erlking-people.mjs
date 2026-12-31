// Erlking folklore video: the three people (father, Lukas, mother) drawn THE LEGEND.MJS WAY in the La Lechuza / Night Marchers look. Prefix EP.
// (design-guide "The folklore look": people copy legend.mjs woman() / kid() / keeper(): headPath, the almond eye(), talkMouth, limbs as round-capped
// tubes; kit skins are for crime only.) Spec: storyboards/series/legend/erlking/DESIGN-PEOPLE.md sections 0, 3, 4, 5, 8, 10. Colours: LK.M only (after
// LK.mood(threat), set by the board), ink LK.INK. Painterly: every big shape = flat fill + ONE hand-cut shade crescent (the shape minus a copy shifted
// toward the light) + 2-3 tone patches + wool / leather dabs + a swelling ink line (LK.ink); moon rim on the moon side, warm lamp light on the lamp side.
// Deterministic: hash() seeds only, no Math.random, no clock (time comes in as o.t / pose.t).
//
// USAGE
//   const fa = EP.father({ light: "lantern" | "moon" | "dark" | "farm", hat: true, wind: 0..1, t });   const lu = EP.lukas({ light, cold 0..1, t, swing deg, hoodFrost 0..1, cover 0..1, gap 0..1, crush 0..1 });   // cover = the father's cloak pulled over the hood (0 none .. 1 over the tip), gap = the face opening in it (peeks)
//   const mo = EP.mother({ light: "farm" });          ch = { name, prop: SETS[name], o }
//   svg = EP.drawFigure(ch, pose, at)                  at = { x, y, k, yaw, rot, owner, on }: x, y = the origin in px (standing: the ground point under the
//        figure; riding: the seat point on the saddle), k = px per HEAD HEIGHT (father 27 u, Lukas 22.7 u, mother 25.6 u; 1 u = 1 cm), yaw deg (0 = facing
//        the camera, +90 = facing screen-right, 180 = back), rot = deg the whole figure turns on screen, owner = log name, on = the floor surface id (feet log).
//   pose = EP.stand(t, o, prop) | EP.ride(who, o) | your own: { root [X, Y, Z] (pelvis, u; figure space Y up, X = the figure's LEFT, Z forward), pitch (deg
//        torso lean forward), bend (upper spine), side (deg), twist (deg, chest yaw), head { yaw, tilt, nod }, legs { L|R: { hip, knee, splay, foot } } (deg;
//        hip = thigh forward from hanging, knee = bend back), seated, carry "A" | "B" | "C" (father), expr { ... }, blink, talk, breath, t,
//        hands { L|R: { at [X, Y, Z] (figure space u: where the hand's GRIP lands), px [x, y] (screen target), on "<anchor of the other rider>", pose
//        "open" | "grip" | "palm" | "point" | "hold", ang (deg extra), elbow 1 | -1, touch "<head owner>", holds, fx { fist, frost, glow }, hide } } }
//   EXPR (pose.expr): { open, brow (-1 anger .. +1 fear, inner ends up), smile, look, lookY, talk, scream, shut, laugh, tear, cut (father 46), cold, flush,
//        sweat, dead (Lukas 55: glints out, pupils x1.6), glint 0..1, lash (frost ticks per eye) }.
// RIDERS (computed contacts): EP.SADDLE_U = 156. EP.ride(who, o) -> pose; EP.rideAt(atFather, carry "A" | "B" | "C", kL) -> at for Lukas. Draw the father
//   FIRST and Lukas right after: the father's hands that touch the boy (pose.hands.R.on = "back" | "hood" | "jaw" | "cheek" | "wristL" | "hip", any hand with
//   `on`) are solved and drawn in Lukas's call, over the cloak wrap, from the boy's computed anchors (and Lukas's `on` = "fChest" | "fEdge" | "fShoulder"
//   from the father's). EP.anchors(ch, pose, at) -> { seat, hip, head, wristL, wristR, gripL, gripR } px (horse lib: reins end = gripL).
// PROPS: EP.lamp(x, y, k, o) the mother's farm lamp (origin = the ring, k = px per u), EP.lampGlow, EP.lampHeld(ch, pose, at, o) -> { glow, body, x, y }
//   (ring on the R hand's grip point via contacts.mjs heldProp), EP.mitten(x, y, k, o), EP.saddleLine(x, y, k) (sheet placeholder saddle, horn at EP.HORN).
// ROUND 2 MOTIONS (strips: ep-sheets SHEET=strips4): EP.recoilMotion(t, { carry, hold, deg, open }) (11), EP.crushMotion(t) + EP.lukas({ crush }) (21), EP.dismountMotion(t) + EP.holdAt(fa, fp, atF, lu, lp) (23): each documented above its function.
// LOGS: every arm logArm, every hand logHand, every head logHead (limbs.mjs), standing feet logFoot (contacts.mjs): armcheck / handcheck / contactcheck see them.
import * as LK from "./legend-erlking-look.mjs";
import { headPath, talkMouth, resetIds as resetLegend } from "./legend.mjs";
import { logArm, logHand, logHead } from "./limbs.mjs";
import { heldProp, logFoot, logSurface, logProp } from "./contacts.mjs";
import * as ED from "./legend-erlking-daughters.mjs";   // flower() for the gift (default bloom)

const { M, INK, hash, mix, lerp } = LK;
const D2R = Math.PI / 180, f = (v) => Math.round(v * 100) / 100, cl = (v, a, b) => Math.min(b, Math.max(a, v));
let UID = 0, IS = 1;   // IS: ink scale of the figure being drawn: 1 = the spec's ink in u (bodies 1.0 u, faces 0.8 u, hood / fist 2.5 u); pinned to 2.2 px (far) .. 8 px (close-up) on screen
const inkScale = (ku) => Math.min(8 / ku, Math.max(2.2 / ku, 1));
const uid = (p) => `ep${p}${UID++}`;
export function resetIds() { UID = 0; resetLegend(); LAST.father = null; }
export const hashSeed = hash;
export { hash };

// ---- figures (u = cm; Y up from the ground; torso levels [Y, half width, half depth, forward shift in profile])
const FIG = {
  father: { hh: 27, rx: 11, ry: 13.5, chin: 1.02, headY: 166.5, shY: 145, shX: 17, hipY: 92, hipX: 8.5, thigh: 42, shin: 43, ankle: 7, foot: 25, ua: 31, fa: 27, hand: 17.5,
    torso: [[148, 17.5, 10, 0], [131, 18.5, 12, 1.5], [112, 16, 10.5, 0.5], [95, 17, 11.5, -1]], armW: [10.5, 9, 6.8], legW: [15, 11.5, 9.5], neckW: 10.5 },
  lukas: { hh: 22.7, rx: 10.6, ry: 11.35, chin: 1.04, headY: 106.6, shY: 88, shX: 11, hipY: 57, hipX: 5.5, thigh: 26, shin: 26, ankle: 5, foot: 16, ua: 24, fa: 21, hand: 14.5,
    torso: [[91, 12, 7.5, 0], [80, 12.5, 8, 1], [68, 11.5, 7.5, 0.5], [58, 12, 8, -0.5]], armW: [8, 7, 5.6], legW: [9.5, 8, 7], neckW: 6.5 },
  mother: { hh: 25.6, rx: 10.4, ry: 12.8, chin: 1.04, headY: 151.2, shY: 131, shX: 14, hipY: 84, hipX: 8, thigh: 38, shin: 39, ankle: 7, foot: 22, ua: 29, fa: 25, hand: 16,
    torso: [[134, 15, 8.5, 0], [119, 15, 10, 1.5], [103, 11.5, 8.5, 0.5], [87, 16.5, 10.5, -1]], armW: [7.6, 6.6, 5.2], legW: [11, 9, 7], neckW: 7.2 },
};
export const SETS = Object.fromEntries(Object.entries(FIG).map(([k, v]) => [k, { ...v, head: (v.headY) / v.hh, H: v.headY + v.ry / v.hh }]));
const UHH = { father: 27, lukas: 22.7, mother: 25.6 };
export const SADDLE_U = 156;
export const HORN = [2, 10, 24];   // the saddle horn cap in the father's seated figure space (sheet placeholder saddle; the horse lib has its own h.horn)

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
  if (o.tones !== false) s += LK.patches(b, o.tones ?? [mix(col, M.warm, 0.18), mix(col, colS, 0.55), mix(col, M.rimC, 0.16)], seed * 3 + 1, 3, o.pa ?? 0.28);
  if (o.dabs) s += LK.dabs(b, o.dabs, seed * 7 + 2, o.dabCols ?? [mix(col, colS, 0.6), mix(col, M.warm, 0.25)], o.dabLen ?? Math.max(2, bw * 0.12), o.dabW ?? 0.9, 0.45);
  if (o.extra) s += o.extra;
  if (L.warm > 0 && o.warm !== false) s += `<ellipse cx="${f(L.side > 0 ? b[2] : b[0])}" cy="${f(b[3] - bh * 0.15)}" rx="${f(bw * 0.55)}" ry="${f(bh * 0.5)}" fill="${M.warm}" opacity="${f(0.32 * L.warm)}" style="mix-blend-mode:screen"/>`;
  if (L.rim > 0 && o.rim !== false) { const rid = uid("r"), x0 = L.side > 0 ? b[0] - 2 : b[0] + bw * 0.62; s += `<clipPath id="${rid}"><rect x="${f(x0)}" y="${f(b[1] - 2)}" width="${f(bw * 0.38 + 2)}" height="${f(bh + 4)}"/></clipPath><g clip-path="url(#${rid})"><path d="${d}" fill="none" stroke="${M.barkL}" stroke-width="2" opacity="${f(0.9 * L.rim)}"/></g>`; }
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

// ---- light per state: lamp side on screen (+1 right), warm amount, rim amount
const LIGHT = { lantern: { warm: 0.75, rim: 0.7 }, moon: { warm: 0.15, rim: 1 }, dark: { warm: 0, rim: 1 }, farm: { warm: 0.9, rim: 0.45 } };
const lightOf = (o, side = 1) => ({ side: o.lampSide ?? side, ...(LIGHT[o.light] ?? LIGHT.lantern), ...(o.lit ?? {}) });

// =====================================================================================================================================================
// THE RIG: skeleton in figure space, projected; arms solved in 2D (local u, y down) to their targets; legs FK
const proj = (p, th) => [p[0] * Math.cos(th) + p[2] * Math.sin(th), -p[1], p[2] * Math.cos(th) - p[0] * Math.sin(th)];
function rig(ch, pose, at) {
  const F = FIG[ch.name], th = (at.yaw ?? 0) * D2R, tw = th + (pose.twist ?? 0) * D2R, ku = (at.k ?? F.hh * 3) / F.hh, t = pose.t ?? ch.o?.t ?? 0;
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
  const neck3 = spine(Ls + 1.5 + br * 0.4), a_h = (pitch + bend) * 0.35, nod = (pose.head?.nod ?? 0);
  const headC3 = [neck3[0], neck3[1] + Math.cos(a_h) * (F.headY - F.shY - 1.5), neck3[2] + Math.sin(a_h) * (F.headY - F.shY - 1.5)];
  const headC = proj(headC3, tw), neckB = proj(neck3, tw);
  const fy = tw + (pose.head?.yaw ?? 0) * D2R, fyc = (ch.name === "lukas" && at.carry && pose.faceVisible !== false) ? cl(fy, -80 * D2R, 80 * D2R) : fy;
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
const HP = { open: { tip: 1, grip: 0.5 }, palm: { tip: 1, grip: 0.45 }, grip: { tip: 0.75, grip: 0.42 }, hold: { tip: 0.75, grip: 0.42 }, point: { tip: 1.05, grip: 0.42 }, pinch: { tip: 0.85, grip: 0.7 } };
// solve one arm: target T (local u) is where the GRIP lands (h.wrist: T is the wrist). Elbows hang low and toward the back.
function solveArm(R, S, T, h = {}) {
  const F = R.F, Sh = S === "L" ? R.shL : R.shR, pose = h.pose ?? "open", Lh = F.hand * (HP[pose]?.grip ?? 0.5), bendH = (h.ang ?? 0);
  const outw = Math.sign(Sh[0] - R.mid[0]) || 0;
  const pick = h.elbow ? (e, W) => h.elbow * ((e[0] - Sh[0]) * (W[1] - Sh[1]) - (e[1] - Sh[1]) * (W[0] - Sh[0])) : (e) => e[1] - R.face * e[0] * 0.8 + outw * e[0] * (R.face ? 0.15 : 0.6);
  let W = T, sol = null;
  for (let i = 0; i < (h.wrist ? 1 : 6); i++) { sol = ik(Sh, W, F.ua, F.fa, pick); if (h.wrist) break; const dir = rot2(unit(sub(sol.W, sol.E)), bendH); W = sub(T, mul(dir, Lh)); }
  sol = ik(Sh, W, F.ua, F.fa, pick);
  const dir = rot2(unit(sub(sol.W, sol.E)), bendH), ang = Math.atan2(dir[0], -dir[1]) / D2R;
  return { S: Sh, E: sol.E, W: sol.W, dir, ang, pose, grip: add(sol.W, mul(dir, Lh)), tip: add(sol.W, mul(dir, F.hand * (HP[pose]?.tip ?? 1))), reach: sol.reach, h, side: S };
}
// default targets and figure-space targets -> local
function armTarget(R, S, h) {
  if (h.px) return R.loc(h.px);
  if (h.at) return R.pj(h.at, 40);
  const Sh = S === "L" ? R.shL : R.shR, F = R.F;   // hanging, a little forward
  return add(Sh, [R.face * 3 + (Sh[0] - R.mid[0]) * 0.15, (F.ua + F.fa) * 0.93 + F.hand * 0.5]);
}
function arms(R) {
  for (const S of ["L", "R"]) {
    let h = R.pose.hands?.[S] ?? {}; if (h.hide) continue;
    if (h.on && R.ch.name === "lukas") { const p = fatherAnchor(h.on); h = p ? { ...h, px: p } : { ...h, at: h.at ?? [-2, 34, 9] }; }
    else if (h.on) continue;   // the father's hand on the boy: solved in the boy's call
    R.arms[S] = solveArm(R, S, armTarget(R, S, h), h);
  }
  return R.arms;
}

// ---- logs (screen px)
function logArmHand(R, A, o = {}) {
  const F = R.F, owner = `${R.at.owner ?? R.ch.name}.${A.side}`, k = R.ku, hh = F.hh * k, px = R.px;
  const e = logArm({ owner, shoulder: px(A.S), elbow: px(A.E), wrist: px(A.W), k: 1, headH: hh, headW: F.rx * 2 * k, handLen: F.hand * k, sleeveW: F.armW[0] * k, cuff: px(A.W), glove: px(A.W), midX: px(R.mid)[0], side: Math.abs(Math.sin(R.tw)) > 0.8, holding: o.holding ?? A.h.holds ?? (A.h.fx?.fist ? "flower" : undefined) });
  if (e && o.under) e.under = true;
  logHand({ owner, wrist: px(A.W), tip: px(A.tip), grip: px(A.grip), pose: A.pose, k: 1, headH: hh, holds: A.h.holds ?? (A.h.fx?.fist ? "flower" : undefined), touch: A.h.touch ? { id: A.h.touch, at: px(A.grip) } : undefined });
}
function logHeadOf(R) {
  const k = R.ku, px = R.px, F = R.F, jaw = add(R.headC, rot2([0, F.ry * 0.8], R.tilt));
  logHead({ owner: R.at.owner ?? R.ch.name, head: px(R.headC), rot: (R.at.rot ?? 0) + R.tilt, headH: F.hh * k, headW: F.rx * 2 * k, jaw: px(jaw), neckTop: px(jaw), neckBase: px(R.neckB), k: 1, view: R.hback ? "back" : Math.abs(R.fx) > 0.6 ? "side" : "front", hidden: R.ch.name === "lukas" });
}

// =====================================================================================================================================================
// HANDS: simple mitten shapes in hand space (wrist 0,0, fingers to -y), L = open length; th = thumb side (+1 / -1)
function handSvg(A, L, col, colS, Lt, o = {}) {
  const pose = A.pose, th = o.thumb ?? 1, X = (q) => add(A.W, rot2([q[0] * L * th, q[1] * L], A.ang)), seed = o.seed ?? 3;
  const pp = { seed, amp: 0.12, per: 3, tones: false, inkW: 1, shX: 0.16, rimW: 1.2 };
  let s = "";
  const fist = pose === "grip" || pose === "hold" || pose === "point" || pose === "pinch";
  if (!fist) {
    const sp = pose === "palm" ? 1.25 : 1;   // thumb lobe, then the mitten (palm + 4 fingers as one lobe)
    s += paint([[0.16, -0.22], [0.34 * sp, -0.42 * sp], [0.4 * sp, -0.56 * sp], [0.3 * sp, -0.58 * sp], [0.16, -0.46]].map(X), col, colS, Lt, pp);
    s += paint([[-0.22, 0], [-0.26, -0.42], [-0.25, -0.82], [-0.14, -0.98], [0.04, -1.0], [0.19, -0.9], [0.25, -0.55], [0.22, 0]].map(X), col, colS, Lt, pp);
    if (!o.mitten) s += line(X([0.0, -0.62]), X([0.01, -0.94]), 0.5, mix(colS, INK, 0.4), 0.8) + line(X([-0.12, -0.6]), X([-0.13, -0.88]), 0.45, mix(colS, INK, 0.4), 0.6);
  } else {
    s += paint([[-0.24, 0], [-0.28, -0.38], [-0.26, -0.66], [-0.1, -0.76], [0.12, -0.76], [0.27, -0.66], [0.29, -0.36], [0.24, 0]].map(X), col, colS, Lt, pp);
    if (pose === "point") s += paint([[0.1, -0.62], [0.12, -1.04], [0.24, -1.06], [0.27, -0.64]].map(X), col, colS, Lt, pp);
    if (!o.mitten) [[-0.18, -0.6], [-0.03, -0.62], [0.12, -0.6]].forEach((q) => { s += qline(X(q), X([q[0] + 0.07, q[1] - 0.12]), X([q[0] + 0.15, q[1]]), 0.45, mix(colS, INK, 0.5), 0.85); });
    s += paint([[0.24, -0.16], [0.3, -0.36], [0.12, -0.5], [-0.06, -0.48], [0.02, -0.38], [0.2, -0.3]].map(X), col, colS, Lt, { ...pp, seed: seed + 5 });   // the thumb across the front
  }
  if (o.mitten) s += paint([[-0.27, 0.08], [-0.27, -0.12], [0.27, -0.12], [0.27, 0.08]].map(X), M.wool, mix(M.wool, colS, 0.5), Lt, { ...pp, seed: seed + 9 });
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
  let s = `<clipPath id="${id}"><path d="${shape}"/></clipPath><path d="${shape}" fill="${M.eyeW}"/><g clip-path="url(#${id})"><circle cx="${f(ix)}" cy="${f(iy)}" r="${f(ir)}" fill="${iris}"/><circle cx="${f(ix)}" cy="${f(iy)}" r="${f(ir * (o.pupil ?? 0.45))}" fill="#0b0710"/>`;
  if (g > 0.01) s += `<circle cx="${f(ix + ir * 0.35)}" cy="${f(iy - ir * 0.38)}" r="${f(ir * 0.3)}" fill="${o.glintCol ?? "#ffffff"}" opacity="${f(g)}"/>`;
  if ((o.glint2 ?? 0) > 0.01) s += `<circle cx="${f(ix - ir * 0.32)}" cy="${f(iy + ir * 0.34)}" r="${f(ir * 0.15)}" fill="#ffffff" opacity="${f(o.glint2)}"/>`;
  s += `</g>`;
  s += `<path d="M${f(x - w * dir)},${f(y + h * 0.1)} Q${f(x - w * 0.25 * dir)},${f(y - h * 1.05)} ${f(x + w * dir)},${f(y - h * 0.25)}${o.flick === false ? "" : ` l${f(1.0 * dir)},-0.8`}" stroke="${INK}" stroke-width="${f(0.8 * IS)}" fill="none" stroke-linecap="round"/>`;
  if (o.lower) s += `<path d="M${f(x - w * 0.8 * dir)},${f(y + h * 0.35)} Q${f(x + w * 0.1 * dir)},${f(y + h * 0.75)} ${f(x + w * 0.85 * dir)},${f(y - h * 0.1)}" stroke="${o.lower}" stroke-width="0.45" fill="none" opacity="0.9"/>`;
  for (let i = 0; i < (o.lash ?? 0); i++) { const u = (i + 0.5) / (o.lash), px = x - w * dir + 2 * w * dir * u, py = y - h * (0.6 - 0.9 * (u - 0.5) ** 2) - 0.2, ll = o.lashLen ?? 1.2; s += `<path d="M${f(px)},${f(py)} l${f((u - 0.5) * 0.8 * dir)},${f(-ll)}" stroke="${M.frost}" stroke-width="0.4" stroke-linecap="round"/>`; }
  return s;
}
function headBase(R, sk, skS, Lt, o = {}) {
  const F = R.F, fx = R.fx, hx = fx * 2, d = headPath(hx, 0, F.rx, F.ry, fx, F.chin), id = uid("h"), sd = Lt.side;
  let s = "";
  if (Math.abs(fx) > 0.25 && !R.hback) { const ex = hx - fx * F.rx * 0.93; s += `<path d="M${f(ex)},${f(-3)} q${f(-fx * 4.2)},-0.4 ${f(-fx * 3.6)},5 q${f(fx * 0.6)},3.4 ${f(fx * 3.6)},2.8 Z" fill="${sk}" stroke="${INK}" stroke-width="0.8"/><path d="M${f(ex - fx * 1.6)},-0.6 q${f(-fx * 1.2)},0.8 ${f(-fx * 0.6)},2.6" stroke="${skS}" stroke-width="0.6" fill="none"/>`; }
  s += `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${skS}"/><g clip-path="url(#${id})"><path d="${d}" fill="${sk}" transform="translate(${f(2.6 * sd)},-0.8)"/>`;
  if (Lt.warm > 0 && !o.cold) s += `<ellipse cx="${f(sd * F.rx)}" cy="${f(F.ry * 0.4)}" rx="${f(F.rx * 0.6)}" ry="${f(F.ry * 0.8)}" fill="${M.warm}" opacity="${f(0.3 * Lt.warm)}" style="mix-blend-mode:screen"/>`;
  if (!o.noRim) { const rid = uid("hr"), x0 = sd > 0 ? -F.rx - 3 : F.rx * 0.45; s += `<clipPath id="${rid}"><rect x="${f(x0)}" y="${f(-F.ry * 1.4)}" width="${f(F.rx * 0.55 + 3)}" height="${f(F.ry * 2.6)}"/></clipPath><g clip-path="url(#${rid})"><path d="${d}" fill="none" stroke="${M.barkL}" stroke-width="2" opacity="${f(0.9 * Lt.rim)}"/></g>`; }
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
  if (E.scream) return `<path d="M${f(mx - 3.5)},${f(my - 0.6)} Q${f(mx)},${f(my - 3)} ${f(mx + 3.5)},${f(my - 0.6)} Q${f(mx + 3.4)},${f(my + 4.6)} ${f(mx)},${f(my + 5)} Q${f(mx - 3.4)},${f(my + 4.6)} ${f(mx - 3.5)},${f(my - 0.6)} Z" fill="${inCol}" stroke="${INK}" stroke-width="0.7"/><path d="M${f(mx - 2.2)},${f(my - 1.3)} Q${f(mx)},${f(my - 1.9)} ${f(mx + 2.2)},${f(my - 1.3)} L${f(mx + 1.8)},${f(my - 0.4)} Q${f(mx)},${f(my - 0.8)} ${f(mx - 1.8)},${f(my - 0.4)} Z" fill="${M.tooth}"/>`;
  if (E.laugh) return `<path d="M${f(mx - w)},${f(my - 0.4)} Q${f(mx)},${f(my - 0.2)} ${f(mx + w)},${f(my - 0.8)} Q${f(mx)},${f(my + 4.2)} ${f(mx - w)},${f(my - 0.4)} Z" fill="${inCol}" stroke="${INK}" stroke-width="0.6"/><path d="M${f(mx - w * 0.7)},${f(my - 0.2)} L${f(mx + w * 0.7)},${f(my - 0.5)} L${f(mx + w * 0.5)},${f(my + 0.6)} L${f(mx - w * 0.5)},${f(my + 0.8)} Z" fill="${M.tooth}"/>`;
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

// ---- the father's head: hair tied back, heavy low brows, 2 lines at each eye, short full beard (one shape, scalloped top, 3 grey streaks), the mouth
// inside it, moustache; low wide-brimmed felt hat, brim tipped UP in front (eyes lit), band ochre.
function fatherHead(R, E, Lt, o) {
  const F = R.F, fx = R.fx, sk = adultSkin(), skS = M.skinS, hair = M.beard, sd = Lt.side;
  let s = "";
  // hair at the back: to the collar, tied with a short queue
  const bh = [[-F.rx * 0.95 + fx * 1, -6], [-F.rx * 1.08 - fx * 1.5, 4], [-F.rx * 0.8 - fx * 2.5, 12], [F.rx * 0.8 - fx * 2.5, 12], [F.rx * 1.08 - fx * 1.5, 4], [F.rx * 0.95 + fx, -6]];
  s += paint(bh, hair, mix(hair, INK, 0.4), Lt, { seed: 11, tones: false, inkW: 0.8, rimW: 1.4 });
  s += paint([[-fx * 9 - 2, 9], [-fx * 10 - 3.5, 17], [-fx * 10 - 1, 18], [-fx * 9 + 1, 10]], hair, mix(hair, INK, 0.4), Lt, { seed: 12, tones: false, inkW: 0.8 });
  if (R.hback) { s += paint([[-F.rx * 1.02, -4], [-F.rx * 1.05, 6], [-6, 14], [6, 14], [F.rx * 1.05, 6], [F.rx * 1.02, -4], [0, -F.ry * 1.05]], hair, mix(hair, INK, 0.4), Lt, { seed: 13, dabs: 6, dabCols: [M.beardL], inkW: 0.8 }); return s + fatherHat(R, E, Lt, o); }
  const hb = headBase(R, sk, skS, Lt); s += hb.s;
  const ex = hb.ex, hx = hb.hx, ey = -1.2;
  // beard: jaw from sideburn to sideburn, soft scalloped upper edge under the cheekbones, mouth hole area stays beard (the lips are drawn over)
  const bx = fx * 3.2, jaw = [[-F.rx * 0.98 + hx, -1.5], [-F.rx * 0.98 + hx * 0.6, 6], [-6.5 + bx * 0.5, 13.5], [bx, 16.6], [6.5 + bx * 0.5, 13.5], [F.rx * 0.98 + hx * 0.6, 6], [F.rx * 0.98 + hx, -1.5],
    [F.rx * 0.78 + hx, 2.2], [6.4 + bx * 0.7, 3.4], [4.2 + bx * 0.8, 5.6], [bx * 0.9, 4.8], [-4.2 + bx * 0.8, 5.6], [-6.4 + bx * 0.7, 3.4], [-F.rx * 0.78 + hx, 2.2]];
  s += paint(jaw, hair, mix(hair, INK, 0.45), Lt, { seed: 14, amp: 0.25, per: 3, dabs: 14, dabCols: [M.beardL, mix(hair, INK, 0.4)], dabLen: 2.4, dabW: 0.55, inkW: 0.8, rimW: 1.6 });
  [-4.5, 0.2, 4.6].forEach((x, i) => { s += qline([bx * 0.8 + x, 10.5], [bx * 0.8 + x * 1.1, 13], [bx * 0.8 + x * 0.95, 15.2 - Math.abs(x) * 0.25], 0.75, M.grey, 0.9); });
  s += eyesE(R, ex, ey, 3.0, 2.15, M.irisF, E, { flick: false });
  s += solidBrows(ex, ey - 4.7 - (E.brow > 0 ? 0.5 : 0), E.brow ?? 0, hair);
  s += nose(ex, fx, skS);
  const mx = ex * 0.85, my = 8.6;
  s += mouthE(mx, my, 2.8, E, M.lip, M.mouthIn);
  s += `<path d="M${f(mx - 0.3)},${f(my - 3.2)} Q${f(mx - 3.6)},${f(my - 4.1)} ${f(mx - 5.6)},${f(my - 0.6)} Q${f(mx - 3.4)},${f(my - 1.4)} ${f(mx - 0.3)},${f(my - 1.7)} Z M${f(mx + 0.3)},${f(my - 3.2)} Q${f(mx + 3.6)},${f(my - 4.1)} ${f(mx + 5.6)},${f(my - 0.6)} Q${f(mx + 3.4)},${f(my - 1.4)} ${f(mx + 0.3)},${f(my - 1.7)} Z" fill="${hair}" stroke="${INK}" stroke-width="0.5"/>`;
  if (E.tear) s += qline([ex + 4.4 * (fx >= 0 ? 1 : -1) + 1.4, ey + 1.6], [ex + 6.6, ey + 5], [ex + 6.2, ey + 9 * E.tear], 0.8, M.frost, 0.95);
  if (E.cut) {   // 46: a line 9 x 0.9 u on the camera-side cheekbone, 4 u under the outer eye corner, slanting to the ear; a bead runs 6 u
    const c0 = [ex - 4.4 - 2.8 * Math.sign(fx || 1), ey + 4], c1 = add(c0, rot2([-9 * Math.sign(fx || 1), 0], -25 * Math.sign(fx || 1)));
    s += line(c0, lp(c0, c1, cl(E.cut, 0, 1)), 0.9, M.bodiceS) + `<circle cx="${f(c0[0] - 0.6)}" cy="${f(c0[1] + 1 + 6 * cl((E.cut - 0.5) * 2, 0, 1))}" r="0.7" fill="${M.bodiceS}"/>`;
  }
  s += `<path d="M${f(hx - F.rx * 1.0)},-4 C${f(hx - F.rx * 1.05)},-11 ${f(hx + F.rx * 1.05)},-11 ${f(hx + F.rx * 1.0)},-4 C${f(hx + 7)},-7.6 ${f(hx - 7)},-7.6 ${f(hx - F.rx * 1.0)},-4 Z" fill="${hair}"/>`;   // hair under the hat at the brow
  return s + fatherHat(R, E, Lt, o);
}
function fatherHat(R, E, Lt, o) {
  const F = R.F;
  if (o.hat === false || E.hat === false) return `<path d="M${-11.5},-3 C-13,-17 13,-17 11.5,-3 C8,-8.5 -8,-8.5 -11.5,-3 Z" fill="${M.beard}" stroke="${INK}" stroke-width="0.8"/>` + LK.dabs([-10, -13, 10, -5], 7, 41, [M.beardL], 3, 0.6, 0.6);
  // FABLE-CHECK item 22: round crown 0.35 head high (9.45 u of the 27 u head), flat brim 1.5 head widths (33 u of the 22 u head), the front tipped up 15 deg
  const fx = R.fx, t = fx * 3.2, cx = t * 0.3, fr = fx >= 0 ? 1 : -1, pr = 0.35 + 0.65 * Math.min(1, Math.abs(fx) / 0.82), yb = -9.2, CH = 0.35 * 27, CR = 10.8, BH = 0.75 * 2 * F.rx;
  const rise = BH * Math.sin(15 * D2R) * pr, arc = 1.6 * (1 - Math.min(1, Math.abs(fx) / 0.82)), fc = Math.cos(15 * D2R);
  let s = "";
  s += paint(Array.from({ length: 9 }, (_, i) => { const a = Math.PI + Math.PI * i / 8; return [cx + CR * Math.cos(a), yb + CH * Math.sin(a)]; }), M.hat, mix(M.hat, INK, 0.45), Lt, { seed: 21, amp: 0.15, per: 4, dabs: 5, dabCols: [M.hatL], inkW: 1, shX: 0.22 });
  const bw = (y) => CR * Math.sqrt(Math.max(0, 1 - ((yb - y) / CH) ** 2));
  s += paint([[cx - CR, yb], [cx - bw(yb - 3), yb - 3], [cx + bw(yb - 3), yb - 3], [cx + CR, yb]], M.band, mix(M.band, INK, 0.35), Lt, { seed: 22, amp: 0.1, tones: false, inkW: 0.7, rim: false, wob: false });
  const brim = [[cx - fr * BH, yb - 0.2], [cx - fr * BH * 0.5, yb - 0.9], [cx, yb - 0.8], [cx + fr * BH * 0.5, yb - 0.9 - rise * 0.4], [cx + fr * BH * fc * 0.94, yb - 0.6 - rise * 0.95], [cx + fr * BH * fc, yb - rise], [cx + fr * BH * 0.94 * fc, yb + 0.6 - rise * 0.9], [cx + fr * BH * 0.5, yb + 1.0 - rise * 0.35 + arc * 0.6], [cx, yb + 1.1 + arc], [cx - fr * BH * 0.5, yb + 1.0 + arc * 0.6], [cx - fr * BH * 0.97, yb + 0.7]];
  s += paint(brim, M.hat, mix(M.hat, INK, 0.5), Lt, { seed: 23, amp: 0.1, per: 4, inkW: 1, shY: 0.25, shX: 0.05 });
  s += qline([cx - fr * BH * 0.8, yb + 0.1], [cx, yb - 0.1 + arc * 0.4], [cx + fr * BH * 0.8 * fc, yb - rise * 0.85 + 0.2], 0.5, M.hatL, 0.7);
  return s;
}
// ---- Lukas: red pointed hood framing a pale feverish face; straw hair, 3 damp locks; almond eyes, two glints; flush; sweat; dry parted lips
function lukasHead(R, E, Lt, o) {
  const F = R.F, fx = R.fx, cold = cl(E.cold ?? o.cold ?? 0, 0, 1), sk = mix(mix(M.skin, M.eyeW, 0.25), M.frost, 0.75 * cold), skS = mix(M.skinS, M.frost, 0.35 * cold), sd = Lt.side;
  const hoodC = M.hood, hoodS = M.hoodS, t = R.t, dx = fx * 2.4;
  const tipX = -fx * 6 - 2 * (fx >= 0 ? 1 : -1), hood = [[-14.6 + dx * 0.3, 7], [-15.4 + dx * 0.2, -6], [-11 + dx * 0.2, -15.5], [tipX - 3, -22], [tipX - 4, -27.5], [tipX + 1.6, -24], [10.4 + dx * 0.4, -16], [15.4 + dx * 0.4, -5], [14.6 + dx * 0.4, 7], [10.5, 14.5], [0, 16.8], [-10.5, 14.5]];
  let s = paint(hood, hoodC, hoodS, Lt, { seed: 31, dabs: 26, dabCols: [mix(hoodC, M.warm, 0.3), hoodS, mix(hoodC, INK, 0.25)], dabLen: 2.2, dabW: 0.7, inkW: 2.5, shX: 0.24, rimW: 2 });
  if (R.hback) return s + line([tipX - 2, -24], [0, 12], 0.8, mix(hoodS, INK, 0.4), 0.8);
  const hb = headBase(R, sk, skS, Lt, { cold: cold > 0.4, noRim: true }); s += hb.s;
  const ex = hb.ex, ey = -0.4, hx = hb.hx;
  // fever flush + nose band, then eyes
  const fl = (E.flush ?? 1) * (1 - cold) * 0.16;
  if (fl > 0.01) s += `<ellipse cx="${f(ex)}" cy="${f(ey + 3.6)}" rx="8.4" ry="2.2" fill="${M.flush}" opacity="${f(fl)}"/>`;
  else if (cold > 0.2) s += `<ellipse cx="${f(ex)}" cy="${f(ey + 4)}" rx="8" ry="2" fill="${M.frost}" opacity="${f(0.28 * cold)}"/>`;
  // a sick boy of 7 (FABLE-CHECK item 17): eye 3.0 x 1.6 u (half-width x height, no widening), iris r 0.7 u, no lid wing, no lashes, one flat 3 u mouth line, one 2 u nose stroke
  s += eyesE(R, ex, ey, 3.0, 1.6, M.irisL, { open: 0.8, ...E, glint: E.glint ?? 0.7, pupil: 0.5 }, { irisR: 0.7, flick: false, z: 1, noLash: true });
  s += brows(ex, ey - 4.6, E.brow ?? 0.25, 0.8, M.strawS, fx);
  s += `<path d="M${f(ex + fx * 1.2)},0.6 q${f(fx * 0.9)},1.1 ${f(-fx * 0.3 + 0.3)},2.4" stroke="${skS}" stroke-width="0.8" fill="none" stroke-linecap="round"/>`;
  const mx = ex * 0.85, my = 7.6, lips = mix(M.lip, M.frost, 0.6 * cold + 0.2);
  s += mouthE(mx, my, E.talk > 0.12 || E.laugh ? 2.2 : 1.5, { ...E, part: E.part ?? 0 }, lips, M.mouthIn);
  if (E.cheekFern) s += fernPath([ex + 4.4 * (sd > 0 ? 1 : -1) + 1, ey + 2.4], 14 * E.cheekFern, sd > 0 ? 160 : 200, 0.45);
  // sweat beads (one runs every 3 s)
  const sw = (E.sweat ?? 1) * (1 - cold);
  if (sw > 0.05) for (let i = 0; i < 3; i++) { const run = i === 1 ? (t % 3) / 3 : 0; s += `<ellipse cx="${f(ex + (i - 1) * 4.6)}" cy="${f(-7.4 + run * 7)}" rx="0.6" ry="0.8" fill="${M.eyeW}" stroke="${M.rimC}" stroke-width="0.25" opacity="${f(0.9 * sw)}"/>`; }
  // straw hair: ONE solid fringe mass under the hood rim, 3 locks hanging onto the brow (the Lechuza kid's hair language), one tone patch
  const fr = [[dx - 9.8, -1.5], [dx - 10, -8.5], [dx - 5, -12], [dx + 1, -12.4], [dx + 6, -11.8], [dx + 10, -8.5], [dx + 9.8, -1.5], [dx + 8.2, -5.6], [dx + 6.6, -3.4], [dx + 5.2, -6.6], [dx + 2.4, -7.4], [dx + 0.6, -4.2], [dx - 1.2, -7.6], [dx - 4.2, -7.2], [dx - 6, -3.8], [dx - 7.4, -6.6]];
  s += paint(fr, M.straw, M.strawS, Lt, { seed: 33, amp: 0.12, per: 3, tones: [mix(M.straw, M.warm, 0.3)], pa: 0.45, inkW: 0.8, rimW: 1, shX: 0.16 });
  // the hood over the face: evenodd ring (hood outline minus the face opening), dark inner rim, nightshirt collar under the chin
  const op = [[dx - 10.6, 2], [dx - 10.2, -8.4], [dx - 5.6, -13.2], [dx, -13.6], [dx + 5.6, -13.2], [dx + 10.2, -8.4], [dx + 10.6, 2], [dx + 8.6, 10.4], [dx, 14.2], [dx - 8.6, 10.4]];
  const hd = smooth(wobP(hood, 31, 0.35, 7)), od = smooth(op), rid = uid("k");
  s += `<clipPath id="${rid}"><path clip-rule="evenodd" d="${hd} ${od}"/></clipPath><g clip-path="url(#${rid})"><path d="${hd}" fill="${hoodS}"/><path d="${hd}" fill="${hoodC}" transform="translate(${f(3.2 * sd)},-0.6)"/>${LK.dabs(bbox(hood), 24, 37, [mix(hoodC, M.warm, 0.3), hoodS], 2.2, 0.7, 0.45)}</g>`;
  s += `<path d="${od}" fill="none" stroke="${mix(hoodS, INK, 0.5)}" stroke-width="${f(1.7 * IS)}"/>` + inkD(hd, 2.5 * IS, 31);
  s += paint([[-8.6 + dx * 0.4, 12.6], [0, 16.2], [8.6 + dx * 0.4, 12.6], [8.2 + dx * 0.4, 15.8], [0, 19.4], [-8.2 + dx * 0.4, 15.8]], M.wool, mix(M.wool, M.skinS, 0.5), Lt, { seed: 39, tones: false, inkW: 0.8, rim: false });
  const hf = o.hoodFrost ?? 0;   // frost ferns on the hood edge (3: a 12 u patch under the king's tips; 4: a 5 u band on 20 u of the edge)
  if (hf > 0) for (let i = 0; i < 5; i++) s += fernPath([-12 + i * 2.2 * (sd > 0 ? -1 : 1) * -1, -10 + i * 1.6], 4 + 6 * hf, 200 + i * 20, 0.35);
  return s;
}
const adultSkin = () => mix(M.skin, M.skinS, cl(LK.threat() * 0.55, 0, 0.5));   // the living face stays warm-violet in the cold states (M.skin alone goes grey)
// a frost fern: stalk + paired side ticks (u), colour M.frost
function fernPath(p, l, ang, w) {
  let s = `<g transform="translate(${f(p[0])},${f(p[1])}) rotate(${f(ang)})"><path d="M0,0 L0,${f(l)}" stroke="${M.frost}" stroke-width="${f(w)}" stroke-linecap="round"/>`;
  for (let i = 1; i <= 5; i++) { const y = l * i / 6, b = l * 0.3 * (1 - i / 8); s += `<path d="M0,${f(y)} l${f(-b)},${f(b * 0.7)} M0,${f(y)} l${f(b)},${f(b * 0.7)}" stroke="${M.frost}" stroke-width="${f(w * 0.7)}" stroke-linecap="round"/>`; }
  return s + "</g>";
}
// ---- the mother: dark-blond hair drawn back, linen cap pushed back (hairline shows), plait over the left shoulder (drawn by the body)
function motherHead(R, E, Lt, o) {
  const F = R.F, fx = R.fx, sk = mix(adultSkin(), M.warm, 0.08), skS = M.skinS, hair = M.mHair, hairS = M.mHairS;
  let s = paint([[-F.rx * 1.02, -3], [-F.rx * 1.08 - fx * 2, 6], [-F.rx * 0.5 - fx * 4, 10], [F.rx * 0.5 - fx * 4, 10], [F.rx * 1.08 - fx * 2, 6], [F.rx * 1.02, -3], [0, -F.ry * 1.05]], hair, hairS, Lt, { seed: 51, tones: false, inkW: 0.8 });
  s += paint([[-fx * 9 - 4.5, 3], [-fx * 11 - 5, 8], [-fx * 10 - 1, 10.5], [-fx * 8 + 2, 7]], hair, hairS, Lt, { seed: 52, tones: false, inkW: 0.8 });   // bun at the nape
  if (R.hback) return s + capShape(R, Lt) + line([0, -12], [0, 4], 0.6, hairS, 0.8);
  const hb = headBase(R, sk, skS, Lt); s += hb.s;
  const ex = hb.ex, ey = -1.4, hx = hb.hx;
  s += `<ellipse cx="${f(ex - 6.4)}" cy="${f(ey + 5)}" rx="2.6" ry="1.4" fill="${M.blush}" opacity="0.4"/><ellipse cx="${f(ex + 6.4)}" cy="${f(ey + 5)}" rx="2.6" ry="1.4" fill="${M.blush}" opacity="0.4"/>`;
  s += eyesE(R, ex, ey, 3.0, 2.6, M.irisM, E);
  s += brows(ex, ey - 5.2, E.brow ?? 0, 0.95, hairS, fx);
  s += nose(ex, fx, skS);
  s += mouthE(ex * 0.85, 8.2, 2.5, E, M.lip, M.mouthIn);
  // hairline: drawn back, a parting, two sweeps
  s += paint([[hx - F.rx * 1.01, -2], [hx - F.rx * 1.04, -9], [hx - 4, -F.ry * 1.0], [hx + 5, -F.ry * 0.98], [hx + F.rx * 1.04, -9], [hx + F.rx * 1.01, -2], [hx + F.rx * 0.8, -5.4], [hx + 4 + fx * 2, -8.6], [hx + fx * 2, -9.2], [hx - 4 + fx * 2, -8.6], [hx - F.rx * 0.8, -5.4]], hair, hairS, Lt, { seed: 53, amp: 0.15, per: 3, tones: false, inkW: 0.8 });
  s += qline([hx - 6 + fx * 2, -10.6], [hx - 2, -12], [hx + 3 + fx * 2, -11.4], 0.5, hairS, 0.8);
  return s + capShape(R, Lt);
}
function capShape(R, Lt) {
  const fx = R.fx, c = -fx * 3;
  return paint([[c - 10.4, -6.4], [c - 11.4, -12.6], [c - 6, -17.2], [c + 2, -17.6], [c + 8.6, -14.6], [c + 9.8, -10.8], [c + 6, -12.2], [c, -12.8], [c - 6, -10.8]], M.cap, M.apronS, Lt, { seed: 55, amp: 0.2, per: 3, tones: false, inkW: 0.8, shX: 0.18, rimW: 1.3 })
    + qline([c - 9.6, -8.4], [c - 1, -12], [c + 8.8, -11.6], 0.45, M.apronS, 0.9);
}
function headSvg(R, E, Lt) {
  const o = R.ch.o ?? {};
  const inner = R.ch.name === "father" ? fatherHead(R, E, Lt, o) : R.ch.name === "lukas" ? lukasHead(R, E, Lt, o) : motherHead(R, E, Lt, o);
  return `<g transform="translate(${P(R.headC)}) rotate(${f(R.tilt)})">${inner}</g>`;
}

// =====================================================================================================================================================
// BODY PARTS (local u)
const torsoPts = (R, from = 0, to = 99, grow = 0) => { const L = R.levels.slice(from, to + 1), r = [], l = []; L.forEach((v) => { const nn = perp(v.u), w = v.w + grow; r.push(add(v.c, mul(nn, -w))); l.push(add(v.c, mul(nn, w))); }); return { r, l, pts: [...r, ...l.reverse()] }; };
function neckSvg(R, col, colS, Lt) {
  const jaw = add(R.headC, rot2([R.fx * 1.5, R.F.ry * 0.55], R.tilt)), w = R.F.neckW;
  return paint(tube(R.neckB, jaw, w * 1.15, w), col, colS, Lt, { seed: 61, tones: false, inkW: 1, shX: 0.3 });
}
function legSvg(R, S, cols, Lt, o = {}) {
  const g = R.legs[S], F = R.F, w = F.legW, far = R.depthOf(S) < -0.2, dk = (c) => (far ? mix(c, INK, 0.22) : c);
  const sh0 = lp(g.K, g.A, cols.topAt ?? 0);
  let s = paint(limbPts(cols.top ? [lp(g.K, g.A, 0.24), g.A] : [lp(g.H, g.K, 0.55), g.K, g.A], cols.top ? [w[1] * 1.02, w[2] * 1.08] : [lerp(w[0], w[1], 0.55), w[1], w[2]]), dk(cols.shin), dk(cols.shinS), Lt, { seed: 73 + (S === "L" ? 0 : 5), inkW: 1, dabs: 5, dabCols: [dk(cols.shinL ?? cols.shinS)], shX: 0.3 });
  s += paint(limbPts([add(g.H, mul(unit(sub(g.H, g.K)), 3)), g.K, lp(g.K, g.A, cols.top ? 0.3 : 0.35)], [w[0], w[1], w[1] * 0.92]), dk(cols.thigh), dk(cols.thighS), Lt, { seed: 71 + (S === "L" ? 0 : 5), dabs: o.dabs, inkW: 1, shX: 0.3 });
  if (cols.top) { const u = unit(sub(g.A, g.K)), q = lp(g.K, g.A, 0.24), nn = perp(u), ww = w[1] * 1.08; s += paint([add(q, mul(nn, -ww * 0.62)), add(q, mul(nn, ww * 0.62)), add(add(q, mul(u, 5)), mul(nn, ww * 0.55)), add(add(q, mul(u, 5)), mul(nn, -ww * 0.55))], dk(cols.top), dk(mix(cols.top, INK, 0.4)), Lt, { seed: 75, tones: false, inkW: 1 }); }
  // the foot: heel, sole to the toe, rounded toe cap
  const up = unit(sub(g.K, g.A)), fwd = unit(sub(g.toe, g.heel)), hU = mul(up, F.ankle * 0.9);
  const ft = [add(g.heel, mul(fwd, -0.5)), add(add(g.heel, hU), mul(fwd, 0.4)), add(g.A, mul(fwd, F.foot * 0.12)), add(add(g.ball, mul(up, F.ankle * 0.55)), mul(fwd, 1)), add(g.toe, mul(up, 1.2)), add(g.toe, mul(fwd, 0.6)), g.ball];
  if (Math.abs(fwd[0]) < 0.35 && !o.seated) { const c = lp(g.heel, g.toe, 0.5); s += paint([[c[0] - w[2] * 0.6, g.A[1] - 1], [c[0] + w[2] * 0.6, g.A[1] - 1], [c[0] + w[2] * 0.7, g.heel[1] + 0.5], [c[0] - w[2] * 0.7, g.heel[1] + 0.5]], dk(cols.foot), dk(cols.footS ?? INK), Lt, { seed: 77, tones: false, inkW: 1 }); }
  else s += paint(ft, dk(cols.foot), dk(cols.footS ?? INK), Lt, { seed: 77, tones: false, inkW: 1, shY: 0.2 });
  return s;
}
// an arm: sleeve tubes, elbow fold marks, cuff, the hand; f-specific dressing via cols
function armSvg(R, A, cols, Lt, o = {}) {
  const F = R.F, w = F.armW, far = o.far, dk = (c) => (far ? mix(c, INK, 0.25) : c), sd = A.side === "L" ? 0 : 9;
  const fe = cols.foreBare ? lp(A.E, A.W, cols.foreBare) : A.W;
  let s = cols.foreBare ? paint(limbPts([lp(A.E, A.W, 0.3), A.W], [w[1] * 0.78, w[2] * 0.8]), dk(cols.skin), dk(cols.skinS), Lt, { seed: 85 + sd, tones: false, inkW: 1 }) : "";
  s += paint(limbPts([lp(A.S, A.E, -0.06), A.E, fe], [w[0], w[1], cols.foreBare ? w[1] * 0.95 : w[2]]), dk(cols.sleeve), dk(cols.sleeveS), Lt, { seed: 81 + sd, inkW: 1, dabs: cols.dabs ?? 0, dabCols: [dk(cols.sleeveS)], dabLen: 2.2, dabW: 0.6, shX: 0.28 });
  const uF = unit(sub(A.W, A.E)), nn = perp(uF);
  [[0.12, 0.42], [0.22, 0.3]].forEach(([u, k]) => { const c = lp(A.E, A.W, u); s += qline(add(c, mul(nn, -w[1] * k)), add(c, mul(uF, 1.4)), add(c, mul(nn, w[1] * k)), 0.8, dk(cols.sleeveS), 0.9); });
  if (cols.patch) { const c = lp(A.S, A.E, 0.88); s += paint([add(add(c, mul(nn, -2.6)), mul(uF, -2.6)), add(add(c, mul(nn, 2.6)), mul(uF, -2.6)), add(add(c, mul(nn, 2.6)), mul(uF, 2.6)), add(add(c, mul(nn, -2.6)), mul(uF, 2.6))], dk(cols.patch), dk(cols.sleeveS), Lt, { seed: 87, tones: false, inkW: 1, rim: false }); s += line(add(c, mul(nn, -1.6)), add(c, mul(nn, 1.6)), 0.4, dk(cols.sleeveS), 0.9); }
  if (cols.cuff && !cols.foreBare) { const a = lp(A.E, A.W, 0.8); s += paint([add(a, mul(nn, -w[2] * 0.62)), add(a, mul(nn, w[2] * 0.62)), add(A.W, mul(nn, w[2] * 0.7)), add(A.W, mul(nn, -w[2] * 0.7))], dk(cols.cuff), dk(cols.cuffS ?? cols.sleeveS), Lt, { seed: 89 + sd, tones: false, inkW: 1, rim: false }); }
  if (cols.drape) s += cols.drape(A, dk);
  if (!o.noHand) s += withMitten(R, A, handOf(R, A, Lt, far));
  return s;
}
function handOf(R, A, Lt, far) {
  const F = R.F, dk = (c) => (far ? mix(c, INK, 0.25) : c), lu = R.ch.name === "lukas", thumb = (A.side === "R" ? 1 : -1) * (R.face || 1) * (A.h.flip ? -1 : 1);
  if (lu && A.side === "L") return handSvg(A, F.hand, dk(M.mitten), dk(M.hoodS), Lt, { mitten: true, thumb, seed: 91 });
  const sk = lu ? mix(mix(M.skin, M.eyeW, 0.25), M.frost, 0.75 * (R.ch.o?.cold ?? 0)) : adultSkin();
  let s = "";
  const fx = A.h.fx;
  if (lu && fx?.fist) {   // the fist round the gift: 4 soft knuckle bumps, thumb folded over the fingers, petals peeking out, a soft halo; frost = fine ferns past the wrist
    const g = fx.glow ?? 1, fr = fx.frost ?? 0, c = A.grip, halo = fx.halo ?? 9, Lh = F.hand, X = (q) => add(A.W, rot2([q[0] * Lh * thumb, q[1] * Lh], A.ang));
    s += LK.lightBlobs(c[0], c[1], [halo * 1.5, halo, halo * 0.55], M.flowerL, [0.08, 0.13, 0.22].map((a) => a * g * (halo > 20 ? 0.5 : 1)), 7, 1);
    const skF = fr >= 0.4 ? mix(sk, M.frost, 0.3) : sk, pp = { seed: 93, amp: 0.08, per: 2, tones: false, inkW: 2.5, shX: 0.14, rimW: 1.1 };
    const pet = (q, r, a) => { const c0 = X(q), d = rot2([0, -1], A.ang + a * thumb), p1 = add(c0, mul(d, r * Lh * 1.6)), nn = perp(d), w = r * Lh * 0.55; return `<path d="M${P(add(c0, mul(nn, -w * 0.6)))} Q${P(add(add(c0, mul(d, r * Lh)), mul(nn, -w * 1.3)))} ${P(p1)} Q${P(add(add(c0, mul(d, r * Lh)), mul(nn, w * 1.3)))} ${P(add(c0, mul(nn, w * 0.6)))} Z" fill="${mix(M.flower, M.flowerL, 0.3)}" stroke="${mix(M.flowerL, INK, 0.25)}" stroke-width="0.75" opacity="${f(0.75 + 0.25 * g)}"/>`; };
    s += pet([-0.05, -0.72], 0.075, -28) + pet([0.1, -0.73], 0.07, 24);   // two petals peek out of the top of the fist, between the fingers
    const body = [[-0.25, 0.02], [-0.31, -0.3], [-0.3, -0.56], [-0.25, -0.66], [-0.17, -0.7], [-0.11, -0.66], [-0.04, -0.71], [0.03, -0.67], [0.1, -0.71], [0.17, -0.66], [0.25, -0.67], [0.3, -0.56], [0.31, -0.3], [0.26, 0.02]];
    s += paint(body.map(X), skF, M.skinS, Lt, { ...pp, wob: false });
    [[-0.11, -0.66], [0.03, -0.67], [0.17, -0.66]].forEach((q) => { s += line(X(q), X([q[0], q[1] + 0.16]), 0.5, mix(M.skinS, INK, 0.3), 0.8); });
    s += paint([[0.27, -0.12], [0.33, -0.3], [0.2, -0.46], [-0.08, -0.47], [-0.14, -0.4], [-0.06, -0.33], [0.16, -0.3]].map(X), skF, M.skinS, Lt, { ...pp, seed: 97, wob: false });
    if (fr > 0.1) { const u = unit(sub(A.E, A.W)), an = Math.atan2(-u[0], u[1]) / D2R; [-28, 0, 28].forEach((a, i) => { s += fernPath(add(A.W, mul(u, 0.3)), (2.5 + 4 * fr) * (i === 1 ? 1.2 : 1), an + a, 0.22); }); }
    return s;
  }
  return handSvg(A, F.hand, dk(sk), dk(M.skinS), Lt, { thumb, seed: 95 + (A.side === "L" ? 0 : 2) });
}
const withMitten = (R, A, svg) => R.ch.name === "lukas" && A.side === "R" ? mitten(A.W[0] - A.dir[0] * 1.5, A.W[1] - A.dir[1] * 1.5, 0.9, { swing: R.ch.o?.swing ?? 0 }) + svg : svg;

// =====================================================================================================================================================
// THE FATHER
const fatherCols = (R) => ({ sleeve: M.coat, sleeveS: M.coatS, cuff: M.shirt, cuffS: M.shirtS, dabs: 5,
  drape: (A, dk) => { const e = lp(A.S, A.E, 0.62), F = R.F, w = F.armW[0]; let s = paint(tube(lp(A.S, A.E, -0.05), e, w * 1.55, w * 1.35), dk(M.cloak), dk(M.cloakS), R.Lt, { seed: 101, inkW: 1, dabs: 4, dabCols: [dk(M.cloakS)], dabLen: 3, dabW: 0.8 }); const u = unit(sub(A.E, A.S)), nn = perp(u); s += paint([add(e, mul(nn, -w * 0.7)), add(e, mul(nn, w * 0.7)), add(add(e, mul(u, -2.4)), mul(nn, w * 0.74)), add(add(e, mul(u, -2.4)), mul(nn, -w * 0.74))], dk(M.lining), dk(mix(M.lining, INK, 0.35)), R.Lt, { seed: 103, tones: false, inkW: 1, rim: false }); return s; } });
function cloakBack(R, o) {   // the riding cloak behind the body: from the shoulders to mid-calf (standing) or streaming back (riding, wind)
  const F = R.F, wind = o.wind ?? (R.pose.seated ? 1 : 0), t = R.t, fs = R.face || 1, top = R.levels[0], nn = perp(top.u), sw = top.w + 3.5;
  const a = add(top.c, mul(nn, -sw)), b = add(top.c, mul(nn, sw)), back = fs > 0 ? a : b, front = fs > 0 ? b : a;
  const hemY = R.pose.seated ? 4 : -40, low = add(R.pelvis, [0, 92 - (R.pose.seated ? 96 : 52)]);
  const stream = (u) => [low[0] - fs * (wind * (40 + 26 * u) + 6), hemY + (R.pose.seated ? -wind * (10 + 24 * u) : 40 - 80) + Math.sin(t * 7 + u * 5) * 2.5 * wind];
  let pts;
  if (R.pose.seated) { pts = [back, add(back, [-fs * 6, 12]), stream(1), stream(0.66), stream(0.33), add(stream(0), [fs * 8, 8]), add(R.pelvis, [fs * 10, -2]), front]; }
  else { const hw = Math.max(top.w, R.levels[3].w) + 8; pts = [back, [low[0] - hw - fs * 3, -40], [low[0] - hw * 0.4, -37], [low[0] + hw * 0.4 - fs * 2, -39], [low[0] + hw + fs * 2, -40], front]; }
  let s = paint(pts, M.cloak, M.cloakS, R.Lt, { seed: 111, dabs: 18, dabCols: [M.cloakS, mix(M.cloak, M.rimC, 0.2)], dabLen: 6, dabW: 1, inkW: 1, per: 10, amp: 0.6 });
  // the turned hem in lining + 4 fold lines
  const hem = pts.slice(1, pts.length - 2);
  s += `<path d="${smooth(hem, false)}" fill="none" stroke="${M.lining}" stroke-width="3.4" stroke-linecap="round"/>` + inkD(smooth(hem.map((p) => add(p, [0, 1.6])), false), 0.8, 113);
  [0.2, 0.4, 0.6, 0.8].forEach((u, i) => { const p = lp(back, front, 0.25 + 0.5 * u), q = lp(hem[0], hem[hem.length - 1], u); s += qline(add(p, [0, 6]), add(lp(p, q, 0.5), [(i % 2 ? 2 : -2), 0]), add(q, [0, -5]), 1.3, M.cloakS, 0.8); });
  return s;
}
function fatherBody(R, o) {
  const F = R.F, Lt = R.Lt, fs = R.face || 1, T = torsoPts(R);
  // coat (brown, to the hips) with the cream shirt V at the front, belt, buttons
  let s = paint(T.pts, M.coat, M.coatS, Lt, { seed: 121, dabs: 10, dabCols: [M.coatS, mix(M.coat, M.warm, 0.2)], dabLen: 4, dabW: 0.8, inkW: 1 });
  const top = R.levels[0], ch = R.levels[1], wa = R.levels[2], fr = (lv, k) => add(lv.c, mul(perp(lv.u), lv.w * k * (R.face ? fs : 0.0)));
  const nb = R.neckB, v1 = add(fr(top, 0.35), [0, 1]), v2 = fr(ch, 0.55), v3 = add(lp(fr(top, -0.1), fr(top, 0.2), 0.5), [0, 1]);
  s += paint([v3, v1, v2, add(v2, [-fs * 3, 2])], M.shirt, M.shirtS, Lt, { seed: 123, tones: false, inkW: 1, rim: false });
  [0.25, 0.55].forEach((u) => { const p = lp(v2, fr(wa, 0.6), u); s += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="0.9" fill="${M.brass}" stroke="${INK}" stroke-width="0.4"/>`; });
  const b1 = R.levels[3], bl = torsoPts(R, 2, 3, 0.4);   // belt at the hip line
  s += paint([lp(bl.r[0], bl.r[1], 0.62), lp(bl.l[0], bl.l[1], 0.62), lp(bl.l[0], bl.l[1], 0.85), lp(bl.r[0], bl.r[1], 0.85)], M.leather, mix(M.leather, INK, 0.4), Lt, { seed: 125, tones: false, inkW: 1, rim: false });
  return s;
}
function fatherCape(R) {   // shoulder cape over the torso top + the cloak's open front edge with ochre lining + pewter clasp at the throat
  const Lt = R.Lt, top = R.levels[0], ch = R.levels[1], fs = R.face || 1, nn = perp(top.u), w = top.w + 5.5;
  const a = add(top.c, mul(nn, -w)), b = add(top.c, mul(nn, w)), ca = add(lp(R.levels[1].c, R.levels[2].c, 0.25), mul(perp(ch.u), -(ch.w + 4))), cb = add(lp(R.levels[1].c, R.levels[2].c, 0.25), mul(perp(ch.u), ch.w + 4));
  const nk = R.neckB, front = fs > 0 ? cb : ca;
  let s = paint([add(nk, [-5, -1.5]), add(a, [0, -2]), add(a, [-1, 5]), add(lp(ca, cb, 0.15), [0, 2]), add(lp(ca, cb, 0.5), [0, 4]), add(lp(ca, cb, 0.85), [0, 2]), add(b, [1, 5]), add(b, [0, -2]), add(nk, [5, -1.5])], M.cloak, M.cloakS, Lt, { seed: 131, dabs: 10, dabCols: [M.cloakS, mix(M.cloak, M.rimC, 0.2)], dabLen: 4, dabW: 0.8, inkW: 1 });
  s += qline(lp(ca, cb, 0.15), lp(lp(ca, cb, 0.5), [nk[0], nk[1] + 20], 0.5), lp(ca, cb, 0.85), 1.1, M.lining, 0.9);
  if (R.face) { const e0 = add(nk, [fs * 3.2, 1]), e1 = add(lp(ca, cb, fs > 0 ? 0.78 : 0.22), [0, 3.5]); s += paint([e0, add(e0, [fs * 2.6, 1]), add(e1, [fs * 2.4, 0]), e1], M.lining, mix(M.lining, INK, 0.3), Lt, { seed: 133, tones: false, inkW: 1, rim: false }); }
  s += `<circle cx="${f(R.neckB[0] + fs * 1.5)}" cy="${f(R.neckB[1] + 2.4)}" r="2" fill="${M.clasp}" stroke="${INK}" stroke-width="0.6"/><circle cx="${f(R.neckB[0] + fs * 1.5 - 0.6)}" cy="${f(R.neckB[1] + 1.8)}" r="0.6" fill="${M.eyeW}"/>`;
  return s;
}
const fatherLegCols = () => ({ thigh: M.breech, thighS: M.breechS, shin: M.boot, shinS: mix(M.boot, INK, 0.5), shinL: M.bootL, top: M.bootTop, topAt: 0.02, foot: M.boot, footS: INK });

// =====================================================================================================================================================
// LUKAS
const lukasCols = (R) => ({ sleeve: M.hood, sleeveS: M.hoodS, cuff: mix(M.hood, M.hoodS, 0.6), cuffS: M.hoodS, dabs: 8, patch: null, patchR: mix(M.hood, M.wool, 0.35) });
function lukasBody(R) {
  const Lt = R.Lt, T = torsoPts(R, 0, 3, 0.5);
  let s = paint([...T.r, add(T.r[T.r.length - 1], [0, 6]), add(T.l[0], [0, 6]), ...T.pts.slice(T.r.length)], M.hood, M.hoodS, Lt, { seed: 141, dabs: 20, dabCols: [mix(M.hood, M.warm, 0.3), M.hoodS], dabLen: 2.4, dabW: 0.7, inkW: 1 });
  const c0 = R.levels[0].c, c3 = R.levels[3].c, fs = R.face || 1;
  if (R.back) return s + paint([add(c0, [-9, -2]), add(c0, [9, -2]), add(c0, [7, 14]), add(c0, [0, 18]), add(c0, [-7, 14])], M.hood, M.hoodS, Lt, { seed: 143, dabs: 8, dabCols: [M.hoodS], inkW: 1 });
  s += line(add(c0, [fs * 2, 1]), add(c3, [fs * 2.4, 6]), 0.8, mix(M.hoodS, INK, 0.3), 0.9);
  [0.25, 0.5, 0.75].forEach((u) => { const p = lp(add(c0, [fs * 3.2, 1]), add(c3, [fs * 3.6, 5]), u); s += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="0.85" fill="${M.wool}" stroke="${INK}" stroke-width="0.35"/>`; });
  return s;
}
const lukasLegCols = () => ({ thigh: M.trous, thighS: mix(M.trous, INK, 0.4), shin: M.trous, shinS: mix(M.trous, INK, 0.4), foot: M.shoe, footS: INK });
// the cloak wrap over the boy (the father's cloak, carry A from the armpits down = one mound 60 x 34 u; B 85 u long; C a fold over the lap)
function wrapSvg(R, carry, Lt) {
  const lv = R.levels, ap = lp(lv[0].c, lv[1].c, 0.65), pel = R.pelvis, kn = lp(R.legs.L.K, R.legs.R.K, 0.5), u0 = unit(sub(pel, ap));
  const end = carry === "B" ? add(kn, mul(unit(sub(kn, pel)), 6)) : carry === "C" ? add(lp(pel, kn, 0.9), [0, 2]) : add(pel, mul(u0, 14));
  const st = carry === "C" ? lp(lv[2].c, pel, 0.5) : ap, ax = unit(sub(end, st)), nn = perp(ax), W = carry === "C" ? 13 : 17, L = len(sub(end, st));
  const pts = [add(st, mul(nn, -W)), add(lp(st, end, 0.35), mul(nn, -W * 1.12)), add(lp(st, end, 0.75), mul(nn, -W * 1.05)), add(end, mul(nn, -W * 0.7)), add(end, mul(ax, 6)), add(end, mul(nn, W * 0.7)), add(lp(st, end, 0.7), mul(nn, W * 1.1)), add(lp(st, end, 0.3), mul(nn, W * 1.1)), add(st, mul(nn, W))];
  let s = paint(pts, M.cloak, M.cloakS, Lt, { seed: 151, dabs: 14, dabCols: [M.cloakS, mix(M.cloak, M.rimC, 0.2)], dabLen: 4, dabW: 0.9, inkW: 1, per: 6 });
  s += `<path d="M${P(add(st, mul(nn, -W)))} Q${P(add(st, mul(ax, -3)))} ${P(add(st, mul(nn, W)))}" stroke="${M.lining}" stroke-width="3" fill="none" stroke-linecap="round"/>` + inkD(`M${P(add(add(st, mul(ax, 1.6)), mul(nn, -W)))} Q${P(add(st, mul(ax, -1.4)))} ${P(add(add(st, mul(ax, 1.6)), mul(nn, W)))}`, 0.7, 153);
  [0.3, 0.55, 0.78].forEach((u, i) => { const p = lp(st, end, u); s += `<path d="M${P(add(p, mul(nn, -W * 0.75)))} L${P(add(add(p, mul(ax, 4)), mul(nn, (i - 1) * 3)))} L${P(add(p, mul(nn, -W * 0.35)))} Z" fill="${M.cloakS}" opacity="0.7"/>`; });
  R.wrap = { st, end, ax, nn, W, L, back: add(lp(st, end, 0.42), mul(nn, (R.face || 1) * -W * 0.95 * (carry === "A" ? -1 : 1))) };
  return s;
}

// MISSING 21 crush (the cloak round both): o.crush 0..1 on EP.lukas. The father's cloak swings from his near shoulder / chest edge over the boy's body down to the end of the wrap (a mound that
// grows with crush); drawn in the boy's call over the wrap, under the father's hand on the jaw and the boy's head. Needs the father drawn first (LAST.father).
function crushSvg(R, cr, Lt) {
  const FA = LAST.father; if (!FA || !R.wrap) return "";
  const W = R.wrap, a = R.loc(fatherAnchor("fShoulder")), b = R.loc(fatherAnchor("fEdge")), lv = R.levels, nn = W.nn, top = lv[0].c, c = cl(cr, 0, 1);
  const sh = (p, q) => lp(p, q, c);   // 0 = folded away into the wrap start, 1 = full
  const pts = [add(top, mul(nn, -W.W * 1.05)), sh(W.st, a), sh(W.st, add(a, [0, 6])), sh(W.st, b), sh(W.st, add(lp(b, W.end, 0.5), mul(nn, W.W * 0.35))), add(W.end, mul(nn, W.W * 0.9)), add(W.end, mul(W.ax, 8)), add(W.end, mul(nn, -W.W * 0.9)), add(lp(W.st, W.end, 0.5), mul(nn, -W.W * 1.25))];
  let q = paint(pts, M.cloak, M.cloakS, Lt, { seed: 191, dabs: 16, dabCols: [M.cloakS, mix(M.cloak, M.rimC, 0.2)], dabLen: 4, dabW: 0.9, inkW: 1, per: 6 });
  q += qline(sh(W.st, b), lp(sh(W.st, b), W.end, 0.5), add(W.end, mul(nn, W.W * 0.9)), 2.6 * c, M.lining, 0.9);   // the turned lining edge across both
  [0.25, 0.5, 0.75].forEach((u, i) => { const p = lp(sh(W.st, a), W.end, u); q += `<path d="M${P(add(p, mul(nn, -W.W * 0.8)))} L${P(add(add(p, mul(W.ax, 4)), mul(nn, (i - 1) * 3)))} L${P(add(p, mul(nn, -W.W * 0.3)))} Z" fill="${M.cloakS}" opacity="0.65"/>`; });
  return q;
}

// MISSING 3 (cover): the father's cloak pulled up over the boy's hood. cover 0..1 = how high the edge is (top y in the head frame 15 -> -33 u: 0 = none, 0.48 = 10 u under the hood point, 1 = 25 u further up, over the hood tip);
// gap 0..1 = the face opening cut into it (0 shut, 1 = the whole hood opening, for the peeks 9-12). Drawn in the boy's head frame (rotates with the head tilt), over the hood, under his front hand.
function coverSvg(R, cov, gap, Lt) {
  if (cov <= 0.01) return "";
  const hc = R.headC, rt = (p) => add(hc, rot2(p, R.tilt)), fx = R.fx, dx = fx * 2.4, top = lerp(15, -33, cov), sag = 4 * Math.min(1, 1.4 - cov * 0.8);
  const B = Math.max(30, top + 16), yS = Math.max(8, top + 14), yM = Math.max(-10, top + 8), outer = [[-21, B], [-21.5, yS], [-19.5, yM], [-14, top + 7 + sag * 0.3], [-5 + dx, top + 1], [5 + dx, top + 1.5], [14, top + 7 + sag * 0.3], [20, yM], [21.5, yS], [21, B], [0, B + 3]].map(rt);
  const g = cl(gap, 0, 1), hole = g > 0.02 ? [[dx - 10.6, 2], [dx - 10.2, -8.4], [dx - 5.6, -13.2], [dx, -13.6], [dx + 5.6, -13.2], [dx + 10.2, -8.4], [dx + 10.6, 2], [dx + 8.6, 10.4], [dx, 14.2], [dx - 8.6, 10.4]].map((q) => rt([q[0] * (0.25 + 0.75 * g) + (1 - g) * 0, -1 + (q[1] + 1) * (0.25 + 0.75 * g)])) : null;
  const w = wobP(outer, 177, 0.5, 6), d = smooth(w), b = bbox(w), a = uid("cv"), a2 = uid("cv"), sd = Lt.side, hd = hole ? smooth(hole) : "";
  let q = `<clipPath id="${a}"><path d="${d}"/></clipPath><clipPath id="${a2}"><path clip-rule="evenodd" d="${d} ${hd}"/></clipPath><g clip-path="url(#${a})"><g clip-path="url(#${a2})"><path d="${d}" fill="${M.cloakS}"/><path d="${d}" fill="${M.cloak}" transform="translate(${f(sd * 0.2 * (b[2] - b[0]))},${f(-0.09 * (b[3] - b[1]))})"/>`;
  q += LK.patches(b, [mix(M.cloak, M.warm, 0.18), mix(M.cloak, M.cloakS, 0.55), mix(M.cloak, M.rimC, 0.16)], 551, 3, 0.28) + LK.dabs(b, 14, 553, [M.cloakS, mix(M.cloak, M.rimC, 0.2)], 4, 0.9, 0.45);
  if (hole && Lt.warm > 0) q += `<ellipse cx="${f(b[0] + (sd > 0 ? 0.9 : 0.1) * (b[2] - b[0]))}" cy="${f(b[3] - 0.15 * (b[3] - b[1]))}" rx="${f(0.55 * (b[2] - b[0]))}" ry="${f(0.5 * (b[3] - b[1]))}" fill="${M.warm}" opacity="${f(0.32 * Lt.warm)}" style="mix-blend-mode:screen"/>`;
  q += `</g></g>`;
  if (hole) q += `<path d="${hd}" fill="none" stroke="${M.lining}" stroke-width="${f(2.4 * g + 0.6)}" stroke-linejoin="round" opacity="0.9"/>` + inkD(hd, 1.0 * IS, 179);
  return q + inkD(d, 1.0 * IS, 177);
}

// =====================================================================================================================================================
// THE MOTHER
const motherCols = () => ({ sleeve: M.wool, sleeveS: M.apronS, foreBare: 0.62, skin: mix(M.skin, M.warm, 0.08), skinS: M.skinS, dabs: 0 });
function motherBody(R) {
  const Lt = R.Lt, lv = R.levels, fs = R.face || 1, T = torsoPts(R, 0, 3);
  // indigo skirt from the waist to the ankles, apron over it, laced bodice, cream shawl crossed on the chest
  const wa = lv[2], hp = lv[3], ankY = Math.max(R.legs.L.A[1], R.legs.R.A[1]) - 1, sw = (hp.w + 9);
  const sk = [add(wa.c, [-wa.w, 0]), add(hp.c, [-hp.w - 1, 0]), [hp.c[0] - sw - 2, ankY], [hp.c[0] - sw * 0.3, ankY + 2], [hp.c[0] + sw * 0.4, ankY + 1.5], [hp.c[0] + sw + 2, ankY], add(hp.c, [hp.w + 1, 0]), add(wa.c, [wa.w, 0])];
  let s = paint(sk, M.skirt, M.skirtS, Lt, { seed: 161, dabs: 16, dabCols: [M.skirtS, mix(M.skirt, M.rimC, 0.2)], dabLen: 8, dabW: 0.9, inkW: 1, per: 10 });
  [0.25, 0.5, 0.75].forEach((u) => { s += qline(lp(add(hp.c, [-hp.w, 4]), add(hp.c, [hp.w, 4]), u), [lerp(hp.c[0] - sw, hp.c[0] + sw, u) + 1, (hp.c[1] + ankY) / 2], [lerp(hp.c[0] - sw, hp.c[0] + sw, u), ankY - 2], 1, M.skirtS, 0.8); });
  const ax = wa.c[0] + fs * wa.w * 0.25 * (R.face ? 1 : 0), aw = wa.w * (R.face ? 0.8 : 1.05);
  if (R.back) { s += paint(torsoPts(R, 0, 2).pts, M.bodice, M.bodiceS, Lt, { seed: 165, dabs: 6, dabCols: [M.bodiceS], inkW: 1 }); s += line(add(wa.c, [-wa.w, 1]), add(wa.c, [wa.w, 1]), 1.6, M.apron, 1); const top = lv[0]; return s + paint([add(R.neckB, [-5, -1]), add(top.c, [-top.w - 1, 0]), add(lv[1].c, [-6, 8]), add(lv[1].c, [0, 11]), add(lv[1].c, [6, 8]), add(top.c, [top.w + 1, 0]), add(R.neckB, [5, -1])], M.wool, M.apronS, Lt, { seed: 167, dabs: 6, dabCols: [M.apronS], inkW: 1 }); }
  s += paint([[ax - aw, wa.c[1] + 1], [ax + aw, wa.c[1] + 1], [ax + aw * 1.25, ankY - 9], [ax, ankY - 7.5], [ax - aw * 1.25, ankY - 9]], M.apron, M.apronS, Lt, { seed: 163, dabs: 6, dabCols: [M.apronS], dabLen: 8, dabW: 0.6, inkW: 1, per: 9 });
  s += paint(torsoPts(R, 0, 2).pts, M.bodice, M.bodiceS, Lt, { seed: 165, dabs: 6, dabCols: [M.bodiceS], inkW: 1 });
  const c1 = add(lv[1].c, [fs * 2 * (R.face ? 1 : 0), 0]), c2 = add(wa.c, [fs * 2 * (R.face ? 1 : 0), -1]);
  for (let i = 0; i < 4; i++) { const p = lp(c1, c2, 0.15 + i * 0.22), q = lp(c1, c2, 0.26 + i * 0.22); s += line(add(p, [-2, 0]), add(q, [2, 0]), 0.5, M.wool, 0.9) + line(add(p, [2, 0]), add(q, [-2, 0]), 0.5, M.wool, 0.9); }
  const top = lv[0], nn = perp(top.u), a = add(top.c, mul(nn, -top.w - 1)), b = add(top.c, mul(nn, top.w + 1)), m = add(lv[1].c, [fs * (R.face ? 2 : 0), 3]);
  s += paint([add(R.neckB, [-4, -1]), a, add(a, [0, 5]), add(m, [-3, 0]), m, add(m, [3, 0]), add(b, [0, 5]), b, add(R.neckB, [4, -1])], M.wool, M.apronS, Lt, { seed: 167, dabs: 6, dabCols: [M.apronS], inkW: 1 });
  s += line(add(R.neckB, [3, 1]), m, 0.7, M.apronS, 0.9) + line(add(R.neckB, [-3, 1]), add(m, [1, -1]), 0.7, M.apronS, 0.9);
  return s;
}
function plait(R) {   // one plait over the left shoulder
  if (R.hback) return "";
  const sL = R.shL, h = R.headC, sg = Math.sign(sL[0] - R.mid[0]) || 1, st = add(h, [sg * R.F.rx * 0.55, 9]), mid = add(sL, [-sg * 2.5, 1]), end = add(lp(sL, R.levels[1].c, 0.35), [0, 20]);
  const pts = [0, 0.25, 0.5, 0.75, 1].map((u) => lp(lp(st, mid, u), lp(mid, end, u), u));
  let s = paint(limbPts(pts, [5, 4.8, 4.4, 3.8, 3.2]), M.mHair, M.mHairS, R.Lt, { seed: 171, tones: false, inkW: 1, rimW: 1.2 });
  for (let i = 1; i < 9; i++) { const u = i / 9, p = lp(lp(st, mid, u), lp(mid, end, u), u), q = lp(lp(st, mid, u + 0.05), lp(mid, end, u + 0.05), u + 0.05), d = unit(sub(q, p)), nn = perp(d), w = 2.3 - u * 0.8; s += qline(add(p, mul(nn, w * (i % 2 ? 1 : -1))), add(add(p, mul(d, 1.2)), mul(nn, 0)), add(add(p, mul(d, 2)), mul(nn, -w * (i % 2 ? 1 : -1))), 0.5, M.mHairS, 0.9); }
  return s + `<circle cx="${f(end[0])}" cy="${f(end[1] + 2)}" r="1.3" fill="${M.bodice}" stroke="${INK}" stroke-width="0.4"/>`;
}

// =====================================================================================================================================================
// DRAW
export const LAST = { father: null };
const exprOf = (pose) => ({ ...(pose.expr && typeof pose.expr === "object" ? pose.expr : {}), ...(pose.talk ? { talk: pose.talk } : {}) });
function group(R, inner) { const at = R.at; return `<g transform="translate(${f(at.x ?? 0)},${f(at.y ?? 0)}) rotate(${f(at.rot ?? 0)}) scale(${f(R.ku)})">${inner}</g>`; }
function drawFigureRaw(ch, pose = {}, at = {}) {
  const R = rig(ch, pose, at), o = ch.o ?? {};
  IS = inkScale(R.ku);
  R.Lt = lightOf(o, o.lampSide ?? 1);
  arms(R);
  const E = exprOf(pose), who = ch.name, layers = { back: "", far: "", body: "", front: "", head: "", over: "" };
  const farSide = R.face ? (R.depthOf("L") < 0 ? "L" : "R") : null, nearSide = farSide ? (farSide === "L" ? "R" : "L") : null;
  const cols = who === "father" ? fatherCols(R) : who === "lukas" ? lukasCols(R) : motherCols(R);
  const legCols = who === "father" ? fatherLegCols() : who === "lukas" ? lukasLegCols() : { thigh: M.skirtS, thighS: M.skirtS, shin: M.skirtS, shinS: M.skirtS, foot: M.shoe, footS: INK };
  const carried = who === "lukas" && at.carry;
  if (pose.only === "arms") { let a = ""; for (const S of ["L", "R"]) if (R.arms[S]) { logArmHand(R, R.arms[S]); a += armSvg(R, R.arms[S], who === "lukas" && S === "R" ? { ...cols, patch: cols.patchR } : cols, R.Lt, {}); } return group(R, a); }   // a hand close-up (the body is off frame)
  const armOut = (S) => { const A = R.arms[S]; if (!A) return ""; const far = S === farSide; const c = who === "lukas" && S === "R" ? { ...cols, patch: cols.patchR } : cols; logArmHand(R, A, { under: far && Math.abs(Math.sin(R.tw)) > 0.5 }); return armSvg(R, A, c, R.Lt, { far: far && Math.abs(Math.sin(R.tw)) > 0.5 }); };
  // legs
  const legOrder = farSide ? [farSide, nearSide] : ["L", "R"];
  if (pose.seated && who === "father" && Math.abs(Math.sin(R.th)) > 0.5 && !pose.bothLegs) legOrder.splice(0, 1);   // astride in profile: the near leg only (the far one is behind the horse)
  const legsSvg = (who === "lukas" && at.carry === "A") ? "" : legOrder.map((S) => legSvg(R, S, legCols, R.Lt, { seated: pose.seated })).join("");
  if (!pose.seated && who !== "lukas" || (who === "lukas" && !at.carry)) for (const S of ["L", "R"]) logFoot({ owner: `${at.owner ?? who}.${S}`, at: R.px(lp(R.legs[S].heel, R.legs[S].toe, 0.5)), planted: !pose.airFeet, on: pose.airFeet ? undefined : at.on });   // airFeet (dismount slide): not on the floor yet
  let s = "";
  if (who === "father") {
    if (R.back) { s += legsSvg + fatherBody(R, o) + ["L", "R"].filter((S) => R.arms[S]).map(armOut).join("") + cloakBack(R, o) + fatherCape(R) + neckSvg(R, adultSkin(), M.skinS, R.Lt) + headSvg(R, E, R.Lt); logHeadOf(R); LAST.father = { R, ch, pose, at }; return group(R, s); }
    s += cloakBack(R, o);
    if (farSide && R.arms[farSide]) s += armOut(farSide);
    s += legsSvg + fatherBody(R, o) + fatherCape(R);
    const near = nearSide ? [nearSide] : ["L", "R"];
    const nearArms = near.filter((S) => R.arms[S]), hiArm = (S) => R.arms[S].W[1] < R.headC[1] + R.F.ry;
    s += nearArms.filter((S) => !hiArm(S)).map(armOut).join("") + neckSvg(R, adultSkin(), M.skinS, R.Lt) + headSvg(R, E, R.Lt) + nearArms.filter(hiArm).map(armOut).join("");
    logHeadOf(R);
    LAST.father = { R, ch, pose, at };
    return group(R, s);
  }
  if (who === "lukas") {
    if (farSide && R.arms[farSide] && !R.pose.hands?.[farSide]?.out) s += armOut(farSide);
    s += legsSvg + lukasBody(R);
    const near = nearSide ? [nearSide] : ["L", "R"];
    const cov = coverSvg(R, o.cover ?? 0, o.gap ?? 0, R.Lt);
    if (!carried) { s += near.map(armOut).join("") + neckSvg(R, M.skin, M.skinS, R.Lt) + headSvg(R, E, R.Lt) + cov; logHeadOf(R); return group(R, s); }
    // carried: wrap over the body, the father's hands that touch the boy (computed from the boy), then the boy's arms marked out / near, then his head
    let wrap = at.carry ? wrapSvg(R, at.carry, R.Lt) : "";
    s += wrap + (o.crush > 0.01 ? crushSvg(R, o.crush, R.Lt) : "");   // crush: the father's cloak drawn round both (MISSING 21)
    let fatherSvg = "";
    const FA = LAST.father;
    if (FA) {
      const fR = FA.R; fR.Lt = fR.Lt ?? lightOf(FA.ch.o ?? {});
      for (const S of ["L", "R"]) {
        const h = FA.pose.hands?.[S]; if (!h?.on) continue;
        const fs0 = R.face || 1, off = h.off ? rot2([h.off[0] * fs0, h.off[1]], ["hood", "jaw", "cheek"].includes(h.on) ? R.tilt : 0) : [0, 0], tgt = R.px(add(lukasAnchor(R, h.on, at), off)), A = solveArm(fR, S, fR.loc(tgt), h);   // h.off [forward, down] u moves the grip off the anchor (foldMotion)
        fR.arms[S] = A; logArmHand(fR, A, { holding: "lukas" });
        const is0 = IS; IS = inkScale(fR.ku); fatherSvg += group(fR, armSvg(fR, A, fatherCols(fR), fR.Lt, {})); IS = is0;
      }
    }
    const neckHead = neckSvg(R, M.skin, M.skinS, R.Lt) + headSvg(R, E, R.Lt);
    const outArms = near.filter((S) => R.arms[S] && !R.pose.hands?.[S]?.front).map(armOut).join("") + (farSide && R.pose.hands?.[farSide]?.out && R.arms[farSide] ? armOut(farSide) : "");
    const frontArms = near.filter((S) => R.arms[S] && R.pose.hands?.[S]?.front).map(armOut).join("");
    logHeadOf(R);
    return (o.cover > 0.01 ? group(R, s) + group(R, outArms + neckHead + cov + frontArms) + fatherSvg : group(R, s) + fatherSvg + group(R, outArms + neckHead + frontArms));   // a cover over the hood: the father's hand on it is drawn last
  }
  // mother
  if (farSide && R.arms[farSide]) s += armOut(farSide);
  s += legsSvg + motherBody(R);
  const near = nearSide ? [nearSide] : ["L", "R"], hiArm = (S) => R.arms[S] && R.arms[S].W[1] < R.headC[1] + R.F.ry;
  s += near.filter((S) => R.arms[S] && !hiArm(S)).map(armOut).join("") + plait(R) + neckSvg(R, mix(adultSkin(), M.warm, 0.08), M.skinS, R.Lt) + headSvg(R, E, R.Lt) + near.filter(hiArm).map(armOut).join("");
  logHeadOf(R);
  LAST.mother = { R, ch, pose, at };
  return group(R, s);
}
// FABLE-CHECK item 15: the riders sit IN the set. Every colour of a drawn figure is a LK.M colour of the cell's mood; here it is pulled toward the set's
// mid-tone (M.treeMid, 15 % calm .. 30 % at threat 1) and capped at the luminance of kSkin (nothing brighter than the king's face, except flame / lamp / the gift flower).
// The cell's LK.grade() then goes over the whole picture (the composite adds it; it stays in the composite, not here).
const hex2 = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), lum2 = (r) => (0.2126 * r[0] + 0.7152 * r[1] + 0.0722 * r[2]) / 255;
function toneSvg(svg) {
  const th = cl(LK.threat(), 0, 1), amt = 0.15 + 0.15 * th, amb = hex2(M.treeMid), cap = lum2(hex2(M.kSkin)), keep = new Set([M.flame, M.lamp, M.lamp2, M.warm, M.flower, M.flowerL, INK].map((c) => c.toLowerCase())), memo = {};
  return svg.replace(/#[0-9a-fA-F]{6}\b/g, (c) => {
    const k = c.toLowerCase(); if (keep.has(k)) return c; if (memo[k]) return memo[k];
    let r = hex2(k).map((v, i) => v + (amb[i] - v) * amt); const l = lum2(r); if (l > cap) r = r.map((v) => v * cap / l);
    return (memo[k] = "#" + r.map((v) => Math.round(cl(v, 0, 255)).toString(16).padStart(2, "0")).join(""));
  });
}
export function drawFigure(ch, pose = {}, at = {}) { return toneSvg(drawFigureRaw(ch, pose, at)); }
// the boy's anchors in HIS local u (the father's hands go there)
function lukasAnchor(R, name, at) {
  const W = R.wrap, F = R.F, hc = R.headC, rt = (p) => add(hc, rot2(p, R.tilt)), fs = R.face || 1;
  switch (name) {
    case "back": return W ? W.back : R.levels[2].c;
    case "hood": return rt([-fs * 4, -18]);
    case "jaw": return rt([-fs * 2, F.ry * 0.95]);
    case "cheek": return rt([fs * 5, 3]);
    case "wristL": return R.arms.L ? R.arms.L.W : R.levels[2].c;
    case "hip": return W ? add(lp(W.st, W.end, 0.75), mul(W.nn, -W.W * 0.6)) : R.pelvis;
    case "shoulder": return R.depthOf("L") < 0 ? R.shL : R.shR;
    case "knee": return lp(R.legs.L.K, R.legs.R.K, 0.5);
    default: return R.levels[2].c;
  }
}
// the father's anchors in px for the boy's hands
export function fatherAnchor(name) {
  const FA = LAST.father; if (!FA) return null; const R = FA.R, fs = R.face || 1;
  switch (name) {
    case "fChest": return R.px(add(R.levels[1].c, [fs * R.levels[1].w * 0.55, -2]));
    case "fEdge": return R.px(add(lp(R.levels[1].c, R.levels[2].c, 0.3), [fs * R.levels[1].w * 0.75, 0]));
    case "fShoulder": return R.px(R.depthOf("L") < 0 ? R.shR : R.shL);
    case "fHorn": return R.px(R.pj(HORN));
    default: return R.px(R.levels[1].c);
  }
}

// =====================================================================================================================================================
// FACTORIES, POSES, RIDERS
export const father = (o = {}) => ({ name: "father", prop: SETS.father, o, look: "legend" });
export const lukas = (o = {}) => ({ name: "lukas", prop: SETS.lukas, o, look: "legend" });
export const mother = (o = {}) => ({ name: "mother", prop: SETS.mother, o: { light: "farm", ...o }, look: "legend" });
export const PEOPLE_KEYS = { father, lukas, mother };
// standing pose (kit-compatible name): t drives breath; o.blinks = [times]
export function stand(t = 0, o = {}, prop = null) { const bl = (o.blinks ?? []).reduce((m, b) => Math.max(m, 1 - Math.abs(t - b - 0.06) / 0.06), 0); return { t, blink: Math.max(0, bl), legs: { L: { hip: 0, knee: 0 }, R: { hip: 0, knee: 0 } }, hands: {}, head: { yaw: 0, tilt: 0, nod: 0 } }; }
// riding pose; origin = the seat point on the saddle. Father: thigh 30 deg below level, knee 100 deg, heel down, torso 18 deg forward at the gallop.
export function ride(who, o = {}) {
  const gal = o.gallop ?? 1, bounce = o.bounce ?? 0, F = FIG[who];
  const base = { seated: true, t: o.t, root: [0, (who === "father" ? 8 : 6) + bounce, 0], head: { yaw: 0, tilt: 0, nod: 0, ...(o.head ?? {}) }, breath: o.breath, blink: o.blink ?? 0, expr: o.expr ?? {}, talk: o.talk ?? 0, side: o.side ?? 0, twist: o.twist ?? 0, bend: o.bend ?? 0, faceVisible: o.faceVisible };
  if (who === "father") {
    const carry = o.carry ?? "A";
    const D = { L: { at: [5, 26, 34], pose: "grip", holds: "eh.reins" }, R: carry === "B" ? { on: "hip", pose: "palm", ang: 20 } : carry === "C" ? { on: "shoulder", pose: "palm", ang: 15 } : { on: "back", pose: "palm", ang: 25 } };
    const hands = {}; for (const S of ["L", "R"]) hands[S] = { ...D[S], ...(o.hands?.[S] ?? {}) };
    return { ...base, carry, pitch: o.lean ?? 18 * gal, legs: { L: { hip: 60, knee: 80, splay: 8, foot: -12 }, R: { hip: 60, knee: 80, splay: 8, foot: -12 } }, hands };
  }
  const carry = o.carry ?? "A";
  const D = carry === "A" ? { R: { on: "fChest", pose: "grip" } } : carry === "B" ? { R: { at: [-2, 34, 9], pose: "grip" } } : { R: { at: [1, 33, 9], pose: "grip" }, L: { at: [6, 4, 14], pose: "open" } };
  const hands = {}; for (const S of ["L", "R"]) { const h = { ...(D[S] ?? {}), ...(o.hands?.[S] ?? {}) }; if (h.at || h.px || h.on) hands[S] = h; else if (Object.keys(h).length) hands[S] = { at: [-2, 34, 9], pose: "grip", ...h }; else hands[S] = { hide: true }; }
  const legs = carry === "B" ? { L: { hip: 10, knee: 75 }, R: { hip: 14, knee: 80 } } : { L: { hip: 82, knee: 80, splay: 6 }, R: { hip: 78, knee: 85, splay: 6 } };
  return { ...base, carry, pitch: o.lean ?? (carry === "A" ? 8 : -6), legs, hands };
}
// where Lukas sits: offsets in the father's seated figure space (u) and his own yaw / rot per carry
const CARRY = { A: { p: [-14, 3, -5], yaw: -125, rot: 0 }, B: { p: [-10, 26, 18], yaw: -35, rot: -74 }, C: { p: [-8, 0, 27], yaw: -78, rot: 0 } };
export function rideAt(atF, carry = "A", kL = null, o = {}) {   // o.dp [X, Y, Z] u: extra offset (a pose that moves the father's chest, e.g. leaning back)
  const C = CARRY[carry] ?? CARRY.A, kU = atF.k / UHH.father, th = (atF.yaw ?? 70) * D2R, dp = o.dp ?? [0, 0, 0], q = proj([C.p[0] + dp[0], C.p[1] + dp[1], C.p[2] + dp[2]], th), a = (atF.rot ?? 0) * D2R;
  const x = atF.x + (q[0] * Math.cos(a) - q[1] * Math.sin(a)) * kU, y = atF.y + (q[0] * Math.sin(a) + q[1] * Math.cos(a)) * kU;
  return { ...atF, x, y, k: kL ?? kU * UHH.lukas, yaw: (atF.yaw ?? 70) + C.yaw + (o.dyaw ?? 0), rot: (atF.rot ?? 0) + C.rot + (o.drot ?? 0), owner: atF.lukasOwner ?? "lukas", carry };
}
// joints for builders (px): kit-compatible names

// ---- MISSING 6 foldMotion: E19 (the father's L hand closes over the boy's L hand on the horn cap, 0-0.7 s, squeeze 0.7, smiles 0.8) and C5 (the father's R hand grips the cloak edge 10 u under the
// hood point and pulls it 25 u up and over, 1.0-1.5 s, with Lukas's `cover`). EP.foldMotion("E19" | "C5", t) -> { father, lukas, cover, gap }: spread father / lukas into EP.ride("father" | "lukas",
// { carry, ...m.father }) and pass cover to EP.lukas({ cover: m.cover }). E19 is carry "C", C5 carry "A" (the sheet's RIDERS entries). t = seconds from the start of the shot.
const ss = (u) => { u = cl(u, 0, 1); return u * u * (3 - 2 * u); };
export function foldMotion(id, t = 0) {
  if (id === "E19") {
    const press = ss(t / 0.35), slide = ss((t - 0.35) / 0.35), sq = Math.sin(Math.PI * cl((t - 0.7) / 0.1, 0, 1)), sm8 = ss((t - 0.8) / 0.3);
    return { carry: "C", cover: 0, gap: 0,
      father: { lean: 4, head: { nod: 14 }, expr: { open: lerp(1, 0.8, sm8), smile: 0.6 * sm8, look: -0.4, lookY: 0.6 }, hands: { L: { on: "wristL", pose: t < 0.4 ? "palm" : "grip", ang: lerp(10, -6, slide), off: [6 * slide, -3 * (1 - press) + 1 * sq] } } },
      lukas: { expr: { open: lerp(0.8, 0.75, sm8), smile: 0.4 * sm8, lookY: 0.3 }, hands: { L: { on: "fHorn", pose: "palm", ang: 10 } } } };
  }
  const p = ss((t - 1.0) / 0.5), cover = lerp(0.48, 1, p), top = lerp(15, -33, cover);   // C5
  return { carry: "A", cover, gap: 0,
    father: { twist: -10, head: { yaw: -60 }, expr: { open: 1.05, brow: 0.2, look: -0.4 }, hands: { R: { on: "hood", pose: "grip", ang: -10, off: [0, top + 18] } } },
    lukas: { expr: { open: lerp(1.1, 0.6, p), brow: 0.5 } } };
}

// ---- ROUND 2 MOTIONS (recoil, crush, dismount). Each returns plain pose pieces like foldMotion: spread them into EP.ride(...) / your own pose; t = seconds from the start of the move.
// MISSING 11 recoil (Lukas, carry C by default): EP.recoilMotion(t, { carry, hold 0..1 (fraction of the 12 deg that stays after the settle, 0), deg 12, open [0.15, 1.3] }) -> { carry, lukas, r }.
//   The upper body (spine `bend`) goes back `deg` in 3 frames (0.1 s, ease out), then settles 0.3 s (0.1 -> 0.4 s) to `hold` with a 10 % forward overshoot. lukas = { bend, side, head: { nod }, expr? } for EP.ride("lukas", { carry, ...m.lukas });
//   `open` = [a, b]: eyes open a -> b in 2 frames (shot 24). The father's hand on the boy's shoulder follows by itself. After 0.4 s: constant.
export function recoilMotion(t = 0, o = {}) {
  const deg = o.deg ?? 12, hold = o.hold ?? 0, u = cl(t / 0.1, 0, 1), s = ss((t - 0.1) / 0.3), r = (1 - (1 - u) * (1 - u)) * (hold + (1 - hold) * (1 - s)) - 0.1 * Math.sin(Math.PI * s) * (t > 0.1 && t < 0.4 ? 1 : 0);
  const lukas = { bend: -deg * 0.5 * r, side: deg * 0.87 * r, head: { nod: -5 * r } };   // 12 deg total back: half along the spine, half sideways (the boy faces the camera in carry C, a pure forward-back lean would not show on screen)
  if (o.open) lukas.expr = { open: lerp(o.open[0], o.open[1], cl(t / (2 / 30), 0, 1)), brow: 0.6 * u };
  return { carry: o.carry ?? "C", r, lukas };
}
// MISSING 21 crush (shot 43, 0.5 s): the father pulls the boy to his chest. Start = the F49 jaw cup (carry B). EP.crushMotion(t) -> { carry: "B", at, father, lukas, crush }:
//   torso +15 deg (lean 26 -> 41), the R arm draws the boy 12 u up (rideAt `at: { dp: [0, 5 -> 17, -6], drot: 26 }`), the palm stays on the jaw (hands.R on "jaw", add `touch: "<lukas owner>"`),
//   and `crush` 0..1 = the cloak round both (pass it to EP.lukas({ crush })). Ease: smoothstep over 0..0.5 s, then held. Use: atL = EP.rideAt(atF, m.carry, null, m.at).
export function crushMotion(t = 0) {
  const p = ss(t / 0.5);
  return { carry: "B", crush: p, at: { dp: [0, lerp(5, 17, p), -6], drot: 26 },
    father: { lean: lerp(26, 41, p), head: { nod: lerp(30, 34, p) }, expr: { open: 1, brow: 1, talk: 0, look: -0.3, lookY: 0.8 }, hands: { R: { on: "jaw", pose: "palm", ang: 30 } } },
    lukas: { head: { nod: lerp(-35, -40, p) }, expr: { open: 0.6, cold: 0.8, look: 0.4 }, hands: { R: { at: [-2, 34, 9], pose: "grip", fx: { fist: 1, frost: 0.8 } } } } };
}
// MISSING 23 dismount (shot 52, 10.3 "the slide down"): EP.dismountMotion(t) -> { father, lukas, landed, rootY, saddleU: 156 }. The father (standing figure, origin = the GROUND point he lands on, yaw ~60 facing the camera side) starts on the
//   saddle (pelvis 164 u up), the boy across both forearms: 0.2-0.4 the right leg swings up over the pommel (hip 105), 0.4-0.6 it comes down the flap beside the left, 0.5-0.95 he slides down the flap (ease-in, gravity),
//   feet LAND at 0.95 (planted from then, ankles fixed: root solved from the leg angles), 0.95-1.3 the knees take it (hip +14, knee +28, pitch +5) and settle. Before 0.95 pose.airFeet logs the feet planted:false.
//   pelvis fall = 164 -> ~90 u (72 u; the 100 u of the design is the leg's travel along the flap from over the pommel). Draw the saddle / horse at saddleU above the ground point (saddle top = at.y - 156 k/27... = 156 u).
//   Use: fp = m.father, lp = m.lukas; atL = EP.holdAt(fa, fp, atF, lu, lp, { lrot }); draw EP.drawFigure(fa, fp, atF) then EP.drawFigure(lu, lp, atL). Feet log on atF.on.
export const DISMOUNT_LAND = 0.95;
export function dismountMotion(t = 0, o = {}) {
  const F = FIG.father, LAND = DISMOUNT_LAND, seatY = 164, plant = (hp, kn) => { const a = hp * D2R, sa = (hp - kn) * D2R; return [-(F.thigh * Math.sin(a) + F.shin * Math.sin(sa)), F.ankle + F.thigh * Math.cos(a) + F.shin * Math.cos(sa)]; };
  const HANG = [6, 10], seated = { hip: 60, knee: 80, splay: 8, foot: -12 }, over = ss((t - 0.2) / 0.2) * (1 - ss((t - 0.4) / 0.2)), down = ss((t - 0.4) / 0.2);
  let legs, root, pitch = lerp(14, 6, ss((t - 0.5) / 0.45)), air = t < LAND;
  if (t < LAND) {
    const R = { hip: lerp(lerp(60, 105, over), HANG[0], down), knee: lerp(lerp(80, 55, over), HANG[1], down), splay: lerp(8, 0, down), foot: lerp(-12, 0, down) };
    const Lg = { hip: lerp(60, HANG[0], down), knee: lerp(80, HANG[1], down), splay: lerp(8, 0, down), foot: lerp(-12, 0, down) };
    legs = { L: Lg, R }; const [zL, yL] = plant(HANG[0], HANG[1]), u = cl((t - 0.5) / (LAND - 0.5), 0, 1);
    root = [0, lerp(seatY + 3 * over, yL, Math.pow(u, 1.5)), lerp(0, zL, ss(u))];
  } else {
    const s = cl((t - LAND) / 0.35, 0, 1), dip = Math.sin(Math.PI * s), hp = HANG[0] + 14 * dip, kn = HANG[1] + 28 * dip, [z, y] = plant(hp, kn);
    legs = { L: { hip: hp, knee: kn }, R: { hip: hp, knee: kn } }; root = [0, y, z]; pitch += 5 * dip;
  }
  const father = { ...stand(t), root, pitch, bend: 4, airFeet: air, legs, head: { nod: 26, yaw: -6, tilt: 0 }, expr: { open: 1, brow: 0.3 }, hands: { R: { on: "shoulder", pose: "palm", ang: 20, elbow: -1 }, L: { on: "knee", pose: "palm", ang: 20 } } };
  const lukas = { t, seated: true, faceVisible: true, root: [0, 6, 0], pitch: 0, head: { nod: -20, tilt: 0 }, expr: { open: 0.85, look: 0.4, lookY: -0.3 }, legs: { L: { hip: 10, knee: 80 }, R: { hip: 14, knee: 84 } }, hands: { R: { at: [-2, 34, 9], pose: "grip", fx: { fist: 1, frost: 0.8, halo: 9 } }, L: { hide: true } } };
  return { father, lukas, landed: t >= LAND, rootY: root[1], saddleU: 156 };
}
// the boy across the father's forearms (F53 / A54 / A55 / dismount): where Lukas's origin goes so his hair point sits a hand's breadth below the father's mouth (o.bury: on the mouth). Two passes from the father's joints.
//   atL = EP.holdAt(fa, fp, atF, lu, lp, { lrot 0, bury false }) -> the `at` for the boy's drawFigure (carry "B", yaw -50, rot 74 + lrot). The father faces screen-right (yaw 0..180).
export function holdAt(fa, fp, atF, lu, lp, o = {}) {
  const ku = atF.k / UHH.father, rot = 74 + (o.lrot ?? 0), atL0 = { x: atF.x, y: atF.y - 120 * ku, k: UHH.lukas * ku, yaw: -50, rot, owner: atF.lukasOwner ?? "lukas", carry: "B" };
  const fh = joints(fa, fp, atF).Jp.head, hhF = UHH.father * ku, mouth = [fh[0] + 0.22 * hhF, fh[1] + 0.34 * hhF];
  const lh = joints(lu, lp, atL0).Jp.head, a = rot * D2R, up = [Math.sin(a), -Math.cos(a)], hair = [lh[0] + up[0] * 0.5 * UHH.lukas * ku, lh[1] + up[1] * 0.5 * UHH.lukas * ku];
  const want = o.bury ? [mouth[0] - 0.08 * hhF, mouth[1] + 0.2 * hhF] : [mouth[0] + 0.62 * hhF, mouth[1] + 0.72 * hhF];
  return { ...atL0, x: atL0.x + want[0] - hair[0], y: atL0.y + want[1] - hair[1] };
}
export function joints(ch, pose, at) {
  const R = rig(ch, pose, at); arms(R); const J = {}, Jp = {};
  const put = (k, p) => { if (p) { J[k] = [p[0], -p[1], 0]; Jp[k] = R.px(p); } };
  put("pelvis", R.pelvis); put("head", R.headC); put("neck", R.neckB); put("chest", R.levels[1].c); put("waist", R.levels[2].c); put("shoulderL", R.shL); put("shoulderR", R.shR);
  for (const S of ["L", "R"]) { const A = R.arms[S]; if (A) { put("elbow" + S, A.E); put("wrist" + S, A.W); put("grip" + S, A.grip); } put("knee" + S, R.legs[S].K); put("ankle" + S, R.legs[S].A); put("hip" + S, R.legs[S].H); }
  return { J, Jp, R };
}
export function anchors(ch, pose, at) {
  const { Jp } = joints(ch, pose, at);
  return { seat: [at.x, at.y], hip: Jp.pelvis, head: Jp.head, wristL: Jp.wristL ?? Jp.shoulderL, wristR: Jp.wristR ?? Jp.shoulderR, gripL: Jp.gripL ?? Jp.wristL, gripR: Jp.gripR ?? Jp.wristR };
}
export const project = (p3, at, yaw = 0) => { const q = proj(p3, yaw * D2R); return [at.x + q[0] * at.k, at.y + q[1] * at.k]; };

// =====================================================================================================================================================
// PROPS
export const mitten = (x, y, k, o = {}) => {   // the mitten on its string from the right cuff (x, y px), k px per u, swing deg
  const sw = (o.swing ?? 0) * D2R, ln = 10 * k, mx = x + Math.sin(sw) * ln, my = y + Math.cos(sw) * ln, red = o.red ?? M.mitten;
  return `<path d="M${f(x)},${f(y)} Q${f((x + mx) / 2 + 1.5 * k)},${f((y + my) / 2)} ${f(mx)},${f(my)}" stroke="${M.wool}" stroke-width="${f(0.45 * k)}" fill="none" stroke-linecap="round"/>` +
    `<g transform="translate(${f(mx)},${f(my)}) rotate(${f((o.swing ?? 0) * 0.6)}) scale(${f(k)})"><path d="M-2.6,0 L-2.8,6 Q-3,9 0,9.2 Q3,9 2.8,6 L2.6,0 Z" fill="${red}" stroke="${INK}" stroke-width="0.5"/><path d="M-3.9,2.2 Q-5.2,4.4 -4,6.4 Q-2.5,5.6 -2.6,3 Z" fill="${red}" stroke="${INK}" stroke-width="0.5"/><path d="M-2.8,-1 L2.8,-1 L2.7,1.8 L-2.7,1.8 Z" fill="${M.wool}" stroke="${INK}" stroke-width="0.5"/></g>`;
};
// the mother's farm lamp: origin = the ring on top (the grip), k px per u, o.size, o.glow
export const lamp = (x, y, k, o = {}) => {
  const z = o.size ?? 1.4, g = o.glow ?? 1;
  return (g > 0 ? lampGlow(x, y + 7 * z * k, k, o) : "") + `<g transform="translate(${f(x)},${f(y)}) scale(${f(k * z)})"><circle cx="0" cy="-1.2" r="1.6" fill="none" stroke="${M.leather}" stroke-width="0.8"/><path d="M-2.6,0.6 L2.6,0.6 L3.6,2.2 L-3.6,2.2 Z" fill="${M.leather}" stroke="${INK}" stroke-width="0.5"/><path d="M-3.4,2.2 L3.4,2.2 L2.8,11 L-2.8,11 Z" fill="${M.lamp}" stroke="${INK}" stroke-width="0.7"/><path d="M0,3 L0,11 M-1.6,2.4 L-1.4,11 M1.6,2.4 L1.4,11" stroke="${M.leather}" stroke-width="0.5"/><ellipse cx="0" cy="7" rx="1.3" ry="2.2" fill="${M.flame}"/><path d="M-3.4,11 L3.4,11 L3,12.4 L-3,12.4 Z" fill="${M.leather}" stroke="${INK}" stroke-width="0.5"/></g>`;
};
export const lampGlow = (x, y, k, o = {}) => LK.lightBlobs(x, y, [70 * k * (o.pool ?? 1), 48 * k * (o.pool ?? 1), 30 * k * (o.pool ?? 1), 9 * k], M.lamp, [0.1, 0.13, 0.17, 0.35].map((a) => a * (o.glow ?? 1)), 5, 1);
export function lampHeld(ch, pose, at, o = {}) {
  const R = rig(ch, pose, at); arms(R); const A = R.arms.R, k = o.k ?? at.k / UHH[ch.name];
  const p = heldProp({ id: o.id ?? "lamp", hand: { grip: R.px(A.grip), ang: 0 }, by: `${at.owner ?? ch.name}.R`, grip: [0, 0], k: 1, turn: false });
  return { x: p.x, y: p.y, glow: lampGlow(p.x, p.y + 8.5 * k, k, o), body: lamp(p.x, p.y, k, { ...o, glow: 0 }) };
}
// sheet placeholder saddle (painted, grey-violet leather), origin = the seat point, k px per u; horse faces screen-right; the horn cap at EP.HORN (father figure space)
export const saddleLine = (x, y, k, o = {}) => `<g transform="translate(${f(x)},${f(y)}) scale(${f(k)})"><path d="M-30,6 L34,6 L38,36 L-34,36 Z" fill="${M.blanket}" stroke="${INK}" stroke-width="1"/><path d="M-18,6 L26,6 L23,30 Q3,34 -15,30 Z" fill="${M.leather}" stroke="${INK}" stroke-width="1"/><path d="M-34,-9 Q-33,-1 -26,0.5 Q-4,4.5 22,0.5 Q28,-1 29,-5 L31,-12 Q33,-15 35,-12 L36,-2 Q36,5 30,7 L-28,7 Q-35,6 -34,-9 Z" fill="${mix(M.leather, M.warm, 0.2)}" stroke="${INK}" stroke-width="1"/><circle cx="33" cy="-15" r="3" fill="${M.brass}" stroke="${INK}" stroke-width="0.8"/></g>`;

// =====================================================================================================================================================
// THE GIFT (FABLE-SOL-FIT items 29-33, 3 Dec 2026; replaces FABLE-CHECK-1 item 18). The boy's right hand, palm UP, wrist at screen-left, 700 px long (k 32.2 px per u: the whole frame = 33.5 x 59.6 u):
//   29 hand: palm 9 x 8 u, 4 lobes side by side with 3 ink lines between them, lobes half curled, thumb lobe up; fill `skin` at threat 0.95, shade `skinS`; no creases, no nails.
//   30 under it: the father's cloak as 6 big leaf-shaped folds in `cloak`, `cloakS` and their 50 % mix (flat, ink 13 px = "2 u" pinned for a close-up), 8 short dash marks. o.cloak = false skips it.
//   31 sleeve `hood`, folds `hoodS`, 2 rows of V stitches `blanket`, ribbed cuff; the mitten (same V rows, ribbed cuff, 16 u tall) hangs on a 14 u cord tied round the wrist (o.swing deg).
//   32 frost: 3 fern sprigs of 9 u (`frost`) growing from under the cuff over the wrist.   33 flower: ED.flower in the palm (o.bloom(px, py, k) overrides it), 290 px across, floating 0.
// Origin (x, y) = the PALM CENTRE in px, fingers to screen-right. o { k (default 32.2), cold (kept for callers, the skin is `skin` at the caller's mood), swing (mitten, deg, -16), cloak (true), bloom, id, t,
//   close 0..1 (fingers curl over the flower into the shot-15 fist, petals peek; 57: close 1 -> 0), out 0..1 (default 1; 0 = the hand still under the father's cloak edge, 1 = fully out) }
//   -> { svg, palm, wrist, tip (longest lobe), forearmTop: [[x, y], [x, y]] (the cloak line under the palm) } px.   All colours LK.M after LK.mood(0.95) (the board sets it); ink = INK.
function ribbon(pts, ws) {   // a tapered capsule along a centreline (ws: width fn of 0..1 or array), closed outline
  const n = pts.length, L = [], R = [], T = pts.map((p, i) => unit(sub(pts[Math.min(n - 1, i + 1)], pts[Math.max(0, i - 1)])));
  for (let i = 0; i < n; i++) { const w = (typeof ws === "function" ? ws(i / (n - 1)) : ws[Math.min(ws.length - 1, i)]) / 2; L.push([pts[i][0] - T[i][1] * w, pts[i][1] + T[i][0] * w]); R.push([pts[i][0] + T[i][1] * w, pts[i][1] - T[i][0] * w]); }
  const e = pts[n - 1], t = T[n - 1], w = (typeof ws === "function" ? ws(1) : ws[Math.min(ws.length - 1, n - 1)]) / 2, cap = [], b = pts[0], t0 = T[0], w0 = (typeof ws === "function" ? ws(0) : ws[0]) / 2, cap0 = [];
  for (let j = 1; j < 4; j++) { const a = Math.atan2(t[1], t[0]) - Math.PI / 2 + (j / 4) * Math.PI; cap.push([e[0] + Math.cos(a) * w, e[1] + Math.sin(a) * w]); const a0 = Math.atan2(t0[1], t0[0]) + Math.PI / 2 + (j / 4) * Math.PI; cap0.push([b[0] + Math.cos(a0) * w0, b[1] + Math.sin(a0) * w0]); }
  return L.concat(cap, R.reverse(), cap0);
}
const GK = 700 / 21.7, GA = 38 * D2R, GD = [-Math.cos(GA), -Math.sin(GA)], GN = [Math.sin(GA), -Math.cos(GA)];   // GD: along the arm toward the shoulder; GN: its normal (up-right)
export function giftHand(x, y, k = GK, o = {}) {
  const id = o.id ?? "gift", F = FIG.lukas, ik = 7 / k, ikC = 13 / k, W0 = [-4.0, 0.3], A = (t, off = 0) => [W0[0] + GD[0] * t + GN[0] * off, W0[1] + GD[1] * t + GN[1] * off];
  const sk = M.skin, skS = M.skinS, sm2 = (a, b, u) => mix(a, b, u), th2 = (a) => a;
  const flat = (pts, fill, shade, oo = {}) => {   // flat shape: shade base, the lit shape pushed up-left (one hard crescent), optional extra inside, ink outline
    const d = smooth(pts, true, oo.tk ?? 0.5), cid = uid("g"), of = oo.off ?? 0.5;
    return `<clipPath id="${cid}"><path d="${d}"/></clipPath><path d="${d}" fill="${shade}"/><g clip-path="url(#${cid})"><path d="${d}" fill="${fill}" transform="translate(${f(-of)},${f(-of * 0.7)})"/>${oo.extra ?? ""}</g>` + (oo.ink === 0 ? "" : `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${f(oo.ink ?? ik)}" stroke-linejoin="round"/>`);
  };
  const leaf = (a, b, w, bend, nn = 14) => { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], dv = unit(sub(b, a)), nv = perp(dv), c = [m[0] + nv[0] * bend * 2, m[1] + nv[1] * bend * 2], sp = [], L = [], Rr = []; for (let q = 0; q <= nn; q++) { const u = q / nn; sp.push([(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1]]); } sp.forEach((p, q) => { const u = q / nn, t2 = unit(sub(sp[Math.min(nn, q + 1)], sp[Math.max(0, q - 1)])), n2 = perp(t2), ww = w * Math.sin(Math.PI * Math.pow(u, 0.9)) ** 0.85 + 0.05; L.push([p[0] + n2[0] * ww, p[1] + n2[1] * ww]); Rr.push([p[0] - n2[0] * ww, p[1] - n2[1] * ww]); }); return [...L, ...Rr.reverse()]; };
  let s = "";
  const cls = cl(o.close ?? 0, 0, 1), out = cl(o.out ?? 1, 0, 1), slide = 26 * (1 - out), sh0 = [GD[0] * slide, GD[1] * slide], xh = x + sh0[0] * k, yh = y + sh0[1] * k;   // MISSING 4: close 0..1 = fingers curl over the flower; out 0..1 = the hand slides out from under the father's cloak edge
  // ---- 30 the cloak: base `cloakS`, 6 big leaf folds, 8 dashes
  if (o.cloak !== false) {
    const cloakG = sm2(M.cloak, M.fogL, 0.25), cloakSG = sm2(M.cloakS, M.fog, 0.2);   // FIX 4 (3 Dec): lifted toward the fog so the gift cell is not near-black
    s += `<rect x="-90" y="-110" width="180" height="220" fill="${cloakSG}"/>`;
    const mid = sm2(cloakG, cloakSG, 0.5);
    [[[-6, -14], [36, -44], 9, 6, cloakG], [[2, -6], [40, -16], 8, -5, mid], [[-20, 26], [22, 6], 11, 6, cloakG], [[6, -2], [36, 10], 7, 4, cloakSG], [[-12, 14], [-2, 48], 9, -4, mid], [[8, 30], [40, 40], 10, 3, cloakSG]]
      .forEach(([a, b, w, bd, col], i) => { s += flat(leaf(a, b, w, bd), col, i % 2 ? sm2(col, cloakSG, 0.5) : sm2(col, cloakSG, 0.35), { ink: ikC, off: 0.8, tk: 0.45 }); });
    const dc = sm2(cloakG, M.fogL, 0.22);
    [[-13, -20, 3], [9, -24, 2.4], [16, -9, 2.6], [11, 10, 2.2], [-13, 23, 2.8], [3, 22, 2], [-8, 36, 2.6], [20, 26, 2.4]].forEach(([dx, dy, l], i) => { s += `<path d="M${f(dx)},${f(dy)} h${f(l)} M${f(dx + l * 0.5)},${f(dy + 0.9)} h${f(l * 0.7)}" stroke="${dc}" stroke-width="0.2" stroke-linecap="round" fill="none"/>`; });
  }
  const sCloak = s; s = "";
  // ---- 31 mitten + cord (under the sleeve): the cord ties round the wrist, hangs 14 u, the mitten 16 u tall
  const sw = (o.swing ?? -6) * D2R, KN = A(5.4, -2.5), CE = [KN[0] + Math.sin(sw) * 14, KN[1] + Math.cos(sw) * 14], vRows = (ox, oy, n, rowGap, col, sc = 1) => { let q = ""; for (let r = 0; r < 2; r++) for (let i = 0; i < n; i++) { const cx = ox + (i - (n - 1) / 2) * 2.7 * sc, cy2 = oy + r * rowGap; q += `<path d="M${f(cx - 0.9 * sc)},${f(cy2 - 0.8 * sc)} Q${f(cx - 0.3 * sc)},${f(cy2 + 0.6 * sc)} ${f(cx)},${f(cy2 + 0.9 * sc)} Q${f(cx + 0.3 * sc)},${f(cy2 + 0.6 * sc)} ${f(cx + 0.9 * sc)},${f(cy2 - 0.8 * sc)}" stroke="${col}" stroke-width="${f(0.42 * sc)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`; } return q; };
  const cordD = `M${P(KN)} Q${P([(KN[0] + CE[0]) / 2 + 1.6, (KN[1] + CE[1]) / 2])} ${P(CE)}`;
  s += `<path d="${cordD}" fill="none" stroke="${INK}" stroke-width="${f(0.5 + ik * 1.8)}" stroke-linecap="round"/><path d="${cordD}" fill="none" stroke="${M.hood}" stroke-width="0.5" stroke-linecap="round"/>`;
  { const body = [[-3.5, 4], [-3.9, 8], [-4.1, 12], [-3.2, 15.4], [0, 16.2], [3.2, 15.4], [4.1, 12], [3.9, 8], [3.5, 4]], thumb = [[3.7, 8.8], [5.4, 7.4], [6.9, 6.6], [7.5, 7.8], [6.8, 9.6], [4.6, 12]];
    const ribs = Array.from({ length: 7 }, (_, i) => `<path d="M${f(-3 + i)},0.3 V3.7" stroke="${M.hoodS}" stroke-width="0.2" stroke-linecap="round"/>`).join("");
    s += `<g transform="translate(${f(CE[0])},${f(CE[1])}) rotate(${f(o.swing ?? -6)}) rotate(${f(-(o.swing ?? -6) * 0.5)})">` + flat(thumb, M.hood, M.hoodS, { ink: ik, off: 0.3 }) + flat(body, M.hood, M.hoodS, { ink: ik, off: 0.7, extra: vRows(0, 8.1, 3, 3.2, M.blanket) + `<path d="M-3.8,13 Q0,15.2 3.8,13" stroke="${M.hoodS}" stroke-width="0.35" fill="none"/>` }) + flat([[-3.9, 0], [3.9, 0], [3.8, 4.3], [-3.8, 4.3]], M.hood, M.hoodS, { ink: ik, off: 0.35, tk: 0.25, extra: ribs }) + `</g>`;
  }
  // ---- 31 sleeve: from the top left to the cuff at the wrist; folds hoodS, 2 rows of V stitches blanket
  { const cl0 = (t) => Math.min(1, Math.max(0, (t - 9) / 31)), hwS = (t) => 3.9 + 3.0 * Math.sin(cl0(t) * 1.45) + 0.8 * Math.sin(t * 0.5);
    const edge = [], edge2 = []; for (let t = 8.6; t <= 46; t += 3.2) { edge.push(A(t, hwS(t))); edge2.push(A(t, -hwS(t))); }
    const pts = [...edge, ...edge2.reverse()];
    let ex = ""; [[11, 30, 0.45, 1.4], [14, 44, -0.2, 1.1], [18, 40, -0.62, 1.2]].forEach(([t0, t1, off, w]) => { ex += `<path d="${smooth(leaf(A(t0, off * hwS(t0)), A(t1, off * hwS(t1) + 0.6), w, 0.5), true, 0.45)}" fill="${M.hoodS}"/>`; });
    for (let r = 0; r < 2; r++) for (let t = 14.5; t < 45; t += 3.1) { const c = A(t, (r ? 0.42 : -0.34) * hwS(t)), a1 = A(t + 1.4, (r ? 0.42 : -0.34) * hwS(t) + 1.2), a2 = A(t + 1.4, (r ? 0.42 : -0.34) * hwS(t) - 1.2); ex += `<path d="M${P(a1)} Q${P(A(t + 0.5, (r ? 0.42 : -0.34) * hwS(t) + 0.3))} ${P(c)} Q${P(A(t + 0.5, (r ? 0.42 : -0.34) * hwS(t) - 0.3))} ${P(a2)}" stroke="${M.blanket}" stroke-width="0.42" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`; }
    s += flat(pts, M.hood, M.hoodS, { ink: ik, off: 1.1, tk: 0.4, extra: ex });
  }
  // ---- 29 the hand (palm centre = origin, wrist toward the sleeve): ONE closed outline = palm 9 x 9 + 4 fingers side by side TOUCHING (soft sausages, tips curled up) + a thumb lobe on the upper edge; wrist tube under it
  const TH = 30 * D2R, ax = [Math.cos(TH), Math.sin(TH)], vv = [-Math.sin(TH), Math.cos(TH)], PU = (u, v) => [u * ax[0] + v * vv[0], u * ax[1] + v * vv[1]];   // hand frame: u along the fingers, v toward the little finger
  const PWd = 9, FW = PWd / 4, FLn = [7.6, 8.1, 7.4, 5.8], hAt = (s) => TH - (0.85 + 1.9 * cls) * (s / 8) ** (1.6 - 0.45 * cls), SPN = 0.1;   // palm 9 wide x 9 long; fingers 0.9 x palm; one shared curl so neighbours share an edge
  const spP = [PU(4.5, 0)]; for (let q = 1; q <= 90; q++) { const h = hAt((q - 0.5) * SPN); spP.push([spP[q - 1][0] + Math.cos(h) * SPN, spP[q - 1][1] + Math.sin(h) * SPN]); }
  const FP = (sv, o) => { const qq = sv / SPN, k0 = Math.min(89, Math.floor(qq)), t = qq - k0, h = hAt(sv); return [lerp(spP[k0][0], spP[k0 + 1][0], t) - Math.sin(h) * o, lerp(spP[k0][1], spP[k0 + 1][1], t) + Math.cos(h) * o]; };
  const walk = (o, s0, s1) => { const n = Math.max(2, Math.ceil(Math.abs(s1 - s0) / 0.12)), out = []; for (let q = 0; q <= n; q++) out.push(FP(lerp(s0, s1, q / n), o)); return out; };
  const capF = (i) => { const o = (i - 1.5) * FW, sc = FLn[i] - FW / 2, c = FP(sc, o), h = hAt(sc), out = []; for (let q = 1; q < 12; q++) { const a = h - Math.PI / 2 + (q / 12) * Math.PI; out.push([c[0] + Math.cos(a) * FW / 2, c[1] + Math.sin(a) * FW / 2]); } return out; };
  const poly = [PU(-4.8, -0.6), PU(-4.7, -2.6), PU(-4.1, -3.8)];
  // thumb: a sausage on the upper edge, 6 u, 2.7 -> 2.3 wide, 34 deg off the fingers, tip nudging down; its lower edge stops where it meets the palm's upper line (v = -4.5)
  { const T0 = PU(-3.2, -3.4), tl = 6.4, tpts = [], tw = []; let px = T0[0], py = T0[1]; for (let q = 0; q <= 64; q++) { const sv = q * 0.1, h = TH - (38 - 52 * cls) * D2R + 0.06 * sv; if (q) { px += Math.cos(h) * 0.1; py += Math.sin(h) * 0.1; } tpts.push([px, py, h]); }
    const edgeT = (sg, sv0) => { const q = Math.round(sv0 / 0.1), p = tpts[q], w = lerp(2.4, 2.1, sv0 / tl) / 2; return [p[0] - Math.sin(p[2]) * w * sg, p[1] + Math.cos(p[2]) * w * sg]; }, vOf = (p) => p[0] * vv[0] + p[1] * vv[1];
    const up = [], lo = []; for (let q = 0; q <= 52; q++) up.push(edgeT(-1, q * 0.1)); const cT = tpts[52], hT = cT[2], rT = lerp(2.4, 2.1, 0.8) / 2, cp = []; for (let q = 1; q < 10; q++) { const a = hT - Math.PI / 2 + (q / 10) * Math.PI; cp.push([cT[0] + Math.cos(a) * rT, cT[1] + Math.sin(a) * rT]); }
    for (let q = 52; q >= 0; q--) lo.push(edgeT(1, q * 0.1));
    const seq = [...up, ...cp, ...lo]; let past = false; const kept = []; for (const p of seq) { if (vOf(p) < -4.5 - 0.0 && !past) { kept.push(p); continue; } if (!past && kept.length > 20) { past = true; } if (!past) kept.push(p); }
    poly.push(...kept); }
  poly.push(PU(4.5, -4.5));
  for (let i = 0; i < 4; i++) { const o = (i - 1.5) * FW, sc = FLn[i] - FW / 2; if (i === 0) poly.push(...walk(o - FW / 2, 0, sc)); poly.push(...capF(i)); poly.push(...walk(o + FW / 2, sc, i < 3 ? FLn[i + 1] - FW / 2 : 0)); }
  poly.push(PU(3.2, 4.9), PU(0.2, 5.0), PU(-2.4, 4.6), PU(-4.2, 3.0), PU(-4.9, 1.2));
  const dens = (pts, st = 0.5) => { const o = []; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / st)); for (let j = 0; j < n; j++) o.push([lerp(p[0], q[0], j / n), lerp(p[1], q[1], j / n)]); }); return o; };
  const handD = smooth(dens(poly), true, 0.3);
  const palm0 = [[-4.6, -2.3], [-2.6, -3.9], [0.5, -4.2], [3.5, -4.2], [4.9, -3.2], [5.0, 0], [4.9, 3.2], [3.4, 4.4], [0, 4.3], [-2.7, 3.5], [-4.5, 2.3]], wc = [A(-0.2, 0), A(6.6, 0)], wr = ribbon([wc[0], wc[1]], [5.4, 4.8]);
  const wrD = smooth(wr, true, 0.5), sw0 = ik * 2;
  s += `<path d="${wrD}" fill="${INK}" stroke="${INK}" stroke-width="${f(sw0)}" stroke-linejoin="round"/><path d="${handD}" fill="${INK}" stroke="${INK}" stroke-width="${f(sw0)}" stroke-linejoin="round"/>`;
  // fill `skin`, ONE hard shade patch `skinS` along the lower edge and under the fingers (the lit shape pushed up-left leaves it); no gradients
  for (const d of [wrD, handD]) { const cid = uid("g"); s += `<clipPath id="${cid}"><path d="${d}"/></clipPath><path d="${d}" fill="${skS}"/><g clip-path="url(#${cid})"><path d="${d}" fill="${sk}" transform="translate(-0.45,-0.8)"/></g>`; }
  // 3 ink lines between the fingers (0.6 x the outline) from the fingertip gap back along the shared edge, 0.5 x the shorter finger; one curved palm crease
  const lw = ik * 0.6;
  for (let i = 0; i < 3; i++) { const o = (i - 1) * FW, sn = Math.min(FLn[i], FLn[i + 1]) - FW / 2, se = Math.max(0.2, sn - 0.5 * Math.min(FLn[i], FLn[i + 1])); s += `<path d="${smooth(walk(o, sn - 0.05, se), false, 0.5)}" fill="none" stroke="${INK}" stroke-width="${f(lw)}" stroke-linecap="round" stroke-linejoin="round"/>`; }
  s += `<path d="${smooth([PU(-1.4, 1.6), PU(0.6, 3.0), PU(3.0, 3.3), PU(4.3, 2.6)], false, 0.5)}" fill="none" stroke="${INK}" stroke-width="${f(lw)}" stroke-linecap="round"/>`;
  // ---- 32 frost: 3 sprigs of 9 u, `frost`, stem 0.25 u, fronds 0.18 u, rooted under the cuff and lying flat along the wrist (nothing standing up)
  const fern = (p, ang) => { const l = 9; let q = `<g transform="translate(${P(p)}) rotate(${f(ang)})"><path d="M0,0 Q${f(l * 0.5)},0.5 ${f(l)},0" fill="none" stroke="${M.frost}" stroke-width="0.25" stroke-linecap="round"/>`; for (let i = 0; i < 8; i++) { const xx = l * (0.2 + 0.1 * i), yy = 2 * (xx / l) * (1 - xx / l) * 0.5 * 1, b = 1.5 * (1 - 0.5 * i / 7); for (const sg of [1, -1]) q += `<path d="M${f(xx)},${f(yy)} l${f(b * 0.8)},${f(sg * b * 0.6)}" stroke="${M.frost}" stroke-width="0.18" stroke-linecap="round" fill="none"/>`; } return q + "</g>"; };
  const a0 = Math.atan2(-GD[1], -GD[0]) / D2R;
  [[-1.2, 5], [0.0, 0], [1.2, -5]].forEach(([off, dA]) => { s += fern(A(9.0, off), a0 + dA); });
  // ---- the ribbed cuff over the sprig roots + the cord's tie round the wrist
  { const cuff = [A(6.0, 4.0), A(9.6, 4.4), A(9.6, -4.4), A(6.0, -4.0)], ribs = Array.from({ length: 7 }, (_, i) => `<path d="M${P(A(5.8, -3.6 + i * 1.2))} L${P(A(9.8, -3.9 + i * 1.3))}" stroke="${M.hoodS}" stroke-width="0.2" stroke-linecap="round"/>`).join("");
    s += flat(cuff, M.hood, M.hoodS, { ink: ik, off: 0.35, tk: 0.2, extra: ribs });
    const tie = [A(5.0, 3.0), A(5.9, 3.0), A(5.9, -3.0), A(5.0, -3.0)]; s += flat(tie, M.hood, M.hoodS, { ink: ik * 0.8, off: 0.2, tk: 0.2 }) + `<circle cx="${f(KN[0])}" cy="${f(KN[1])}" r="0.55" fill="${M.hood}" stroke="${INK}" stroke-width="${f(ik * 0.8)}"/>`;
  }
  const tr = (p) => [xh + p[0] * k, yh + p[1] * k], palmP = [xh, yh], wrist = tr(A(0, 0)), tip = tr(FP(FLn[1], 0.5 * FW));
  s += LK.lightBlobs(0, 0, [9, 13.5, 18], M.kEye, [0.5, 0.3, 0.15], 33, 1);   // 3: the light sits in the palm (FIX 4: radii 9, 13.5, 18 u, alphas 0.5 / 0.3 / 0.15); the flower brings no glow of its own
  const flo = o.bloom ? o.bloom(xh, yh, k) : ED.flower(xh, yh - 0.6 * cls * k, k * (1 - 0.18 * cls), { open: 1 - 0.55 * cls, glow: 0, frost: 0.3, floating: 0, t: o.t ?? 1.2 }).svg;
  // the fingers curl over the flower: the hand again, clipped to the finger side of the palm, over the flower (petals peek past the knuckles)
  let over = "";
  if (cls > 0.08) { const cid = uid("g"), cid2 = uid("g"); over = `<g transform="translate(${f(xh)},${f(yh)}) scale(${f(k)})" opacity="${f(Math.min(1, cls * 3))}"><clipPath id="${cid2}"><path d="M${P(PU(1.6, -12))} L${P(PU(14, -12))} L${P(PU(14, 12))} L${P(PU(1.6, 12))} Z"/></clipPath><clipPath id="${cid}"><path d="${handD}" clip-path="url(#${cid2})"/></clipPath><g clip-path="url(#${cid})"><path d="${handD}" fill="${skS}"/><path d="${handD}" fill="${sk}" transform="translate(-0.45,-0.8)"/>${LK.lightBlobs(0, 0, [9, 13.5, 18], M.kEye, [0.5, 0.3, 0.15], 33, 1)}</g><g clip-path="url(#${cid2})">`;   // the palm light sits over the fingers too
    for (let i = 0; i < 3; i++) { const o2 = (i - 1) * FW, sn = Math.min(FLn[i], FLn[i + 1]) - FW / 2, se = Math.max(0.2, sn - 0.5 * Math.min(FLn[i], FLn[i + 1])); over += `<path d="${smooth(walk(o2, sn - 0.05, se), false, 0.5)}" fill="none" stroke="${INK}" stroke-width="${f(lw)}" stroke-linecap="round"/>`; }
    over += `<path d="${handD}" fill="none" stroke="${INK}" stroke-width="${f(ik)}" stroke-linejoin="round"/></g></g>`; }
  // out < 1: the father's cloak edge (a fold-coloured half plane, perpendicular to the arm) hides the hand still under it
  let edge = "";
  if (out < 1 && o.cloak !== false) { const tE = 14 + 40 * out, cg = sm2(M.cloak, M.fogL, 0.25), csg = sm2(M.cloakS, M.fog, 0.2), pe = [A(tE, -70), A(tE + 3, -30), A(tE - 2, 0), A(tE + 2, 30), A(tE, 70), A(150, 70), A(150, -70)];
    edge = `<g transform="translate(${f(x)},${f(y)}) scale(${f(k)})">` + flat(pe, cg, csg, { ink: ikC, off: 1.2, tk: 0.3 }) + `</g>`; }
  const svg = `<g transform="translate(${f(x)},${f(y)}) scale(${f(k)})">${sCloak}</g><g transform="translate(${f(xh)},${f(yh)}) scale(${f(k)})">${s}</g>` + flo + over + edge;
  const e = tr([-16.8, 12.6]), sh = tr([-36, 27]), owner = `lukas${id}.R`;
  logArm({ owner, shoulder: sh, elbow: e, wrist, k: 1, headH: F.hh * k, headW: F.rx * 2 * k, handLen: 21.7 * k, sleeveW: 6 * k, cuff: wrist, glove: wrist, midX: sh[0], side: true, edge: true, holding: "gift.flower" });
  logHand({ owner, wrist, tip, grip: palmP, pose: "palm", k: 1, headH: F.hh * k, holds: "gift.flower", touch: { id: "fatherForearm", at: palmP } });
  const top = [tr([-8, 4.5]), tr([22, 4.5])]; logSurface({ id: "fatherForearm", a: top[0], b: top[1] });
  logSurface({ id: "lukasPalm", a: [xh - 3.2 * k, yh], b: [xh + 3.2 * k, yh] }); logProp({ id: "gift.flower", at: [xh, yh - 1.5 * k], base: [xh, yh], on: "lukasPalm", free: "rests in the open palm" });
  return { svg, palm: palmP, wrist, tip, forearmTop: top };
}
