// Crime cast, layer 1: the LEAN base body (DESIGN-TALKER sections 1-3, look C). A kit skin on the shared skeleton.
// A character = this base + an IDENTITY (talker.mjs): leanSkin(id) -> kit skin; leanCh(name, id) -> kit ch { name, prop, skin, look }.
//
// USAGE   import { leanCh, LEAN_PROP } from "./lean.mjs";   const BASE = leanCh("base");   drawFigure(BASE, pose, { x, y, k, yaw, owner })
//   id = {} (default) = the bald base. Acting needs k >= 150. The base head is skull + ears only, no face.
// PROPORTIONS  LEAN_PROP = DESIGN-TALKER 1 (7.5 heads, shoulders 0.88 half, armW .36, legW .62, neckW .34, torsoDepth .5), inline.
//   TODO: switch to prop "lean" when PROPS.lean lands in lib/kit/skeleton.mjs (propOf takes both).
// IDENTITY id (all optional): suit { col, shade } (#5A5350 / #47413F)   shoe { col, shade } (#3B2B24 / #2A1E19)   skin { col, shade } (#E8B690 / #D5A07B)
//   jaw (default 1)   hair(F) -> svg, drawn after the skull   features(F, "behind" | "front") -> svg   slot(H) -> svg: the tie slot, under the collar
//   after(H) -> svg: details over the suit (welt)   placket: false = no shirt placket line   light: KEY_UL (default) | LAMP_LOW(side)
//   F = headFrame (F.P(a, v, d) feature point px, F.M(u, v), F.k, F.Y, F.ay, F.near = sign of a on the near side, F.skinS, F.light, F.c = head ctx)
//   H = torso helpers: H.f(x, h) -> [px, py, visible] (x across in hh, +x = HIS left; h above the floor), H.poly(pts, fill, ink = true), H.ln(pts, w, col), H.k, H.Y, H.away (+1 = shade side is screen right).
// Lamp mode (LAMP_LOW) only changes the face arc and the body shade side: the lamp nose / brow-band shade is NOT built (not needed by the proof).
// Not built: the lapel / flap shade edge (2.3 last line), the shirt shade tone.
import { PROPS, D2R, clamp } from "../../kit/skeleton.mjs";
import { cleanRing, cleanLine } from "../../kit/looks.mjs";
import { JOINTS } from "../../kit/body.mjs";
import { mitten } from "../../kit/mitten.mjs";
import { smooth } from "../../oldcel.mjs";

export const COL = { ink: "#3A2A22", sepia: "#8C5B45", skin: "#E8B690", skinS: "#D5A07B", suit: "#5A5350", suitS: "#47413F", shirt: "#EFE4CE", shirtS: "#D8CBB2", shoe: "#3B2B24", shoeS: "#2A1E19", button: "#3A302D", white: "#F4ECDD" };
export const LEAN_PROP = { ...PROPS.talker, H: 7.5, hip: 3.9, knee: 2.05, ankle: 0.3, shoulder: 6.1, neck: 6.3, head: 7.0, sw: 0.88, hw: 0.68, ua: 1.4, fa: 1.2, hand: 0.7, foot: 1.0, hunch: 0, armW: 0.36, legW: 0.62, neckW: 0.34, torsoDepth: 0.5 };
export const KEY_UL = [-0.6, -0.8], LAMP_LOW = (s = 1) => [0.5 * s, 0.87];
// line widths: px = k x factor, clamped (design 2.4)
export const LW = { outer: (k) => clamp(0.018 * k, 2.5, 6.5), lid: (k) => clamp(0.02 * k, 2.5, 7), inner: (k) => clamp(0.011 * k, 2, 4.5), fine: (k) => clamp(0.009 * k, 2, 3.5) };
export const fadeK = (k) => clamp((k - 110) / 20, 0, 1);
export const lerp = (a, b, u) => a + (b - a) * u, ramp = (v, a, b) => clamp((v - a) / (b - a)), sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const f1 = (v) => Math.round(v * 10) / 10, sgn = (v) => (v < 0 ? -1 : 1);
const pth = (p) => "M" + p.map((q) => `${f1(q[0])},${f1(q[1])}`).join("L");
export const fillPoly = (pts, fill, op) => `<path d="${pth(pts)}Z" fill="${fill}"${op != null ? ` opacity="${op}"` : ""}/>`;
export const line = (pts, w, col = COL.ink, o = {}) => cleanLine(pts, w, col, o);   // even width, ends taper over 10 %
// keyed interpolation: keys = [[at, [[u, v] ...]] ...] ascending -> points at s;  tab(keys [[at, value]...], s) -> number
export function keyPts(keys, s) {
  let i = 0; while (i < keys.length - 2 && s > keys[i + 1][0]) i++;
  const [a, A] = keys[i], [b, B] = keys[i + 1], u = clamp((s - a) / (b - a));
  return A.map((p, j) => [lerp(p[0], B[j][0], u), lerp(p[1], B[j][1], u)]);
}
export const tab = (keys, s) => { let i = 0; while (i < keys.length - 2 && s > keys[i + 1][0]) i++; const [a, A] = keys[i], [b, B] = keys[i + 1]; return lerp(A, B, clamp((s - a) / (b - a))); };

// ---- 2.1 skull keys (u, v), 14 points clockwise from the crown: front, 45, 90 (135 = the 45 key, 180 = the front key)
const SK_F = [[0, -.5], [.17, -.47], [.3, -.36], [.35, -.14], [.345, .06], [.29, .27], [.14, .46], [0, .5], [-.14, .46], [-.29, .27], [-.345, .06], [-.35, -.14], [-.3, -.36], [-.17, -.47]];
const SK_45 = [[-.03, -.5], [.16, -.47], [.3, -.35], [.34, -.16], [.325, .06], [.285, .27], [.21, .44], [.08, .5], [-.1, .41], [-.26, .26], [-.37, .07], [-.42, -.14], [-.35, -.36], [-.21, -.47]];
const SK_90 = [[-.04, -.5], [.16, -.47], [.31, -.36], [.36, -.15], [.33, .05], [.33, .28], [.3, .44], [.17, .5], [-.03, .4], [-.17, .25], [-.36, .1], [-.45, -.12], [-.38, -.36], [-.22, -.47]];
const SKULL_KEYS = [[0, SK_F], [45, SK_45], [90, SK_90]];

// ---- the head frame: u right, v down (in k from the head centre); features at (a, v, d), a > 0 = HIS left
export function headFrame(c, jaw = 1) {
  const { x, y, k, yaw: Y, tilt = 0, nod = 0, talk = 0 } = c, ay = Math.abs(Y), sg = Y < 0 ? -1 : 1, cY = Math.cos(Y * D2R), sY = Math.sin(Y * D2R), ct = Math.cos(tilt * D2R), st = Math.sin(tilt * D2R), sn = Math.sin(nod * D2R);
  const F = { c, k, Y, ay, sg, cY, sY, x, y, owner: c.owner, talk, look: c.look };
  F.M = (u, v) => [x + (u * ct - v * st) * k, y + (u * st + v * ct) * k];     // head frame -> screen px
  F.U = (a, d) => a * cY + d * sY;                                              // screen u of a feature point
  F.P = (a, v, d) => F.M(a * cY + d * sY, v + d * sn);                          // feature point (a, v, d) -> px (nod: v += d sin nod)
  F.near = -sg;                                                                 // sign of a on the near side (his right when Y > 0)
  const fold = ay <= 90 ? ay : 180 - ay;
  const pts = keyPts(SKULL_KEYS, fold).map((p, i) => [i >= 4 && i <= 9 ? p[0] * jaw : p[0], p[1]]);
  if (ay > 100) { const t = sm((ay - 100) / 50); for (let i = 5; i <= 9; i++) pts[i][1] = lerp(pts[i][1], Math.min(pts[i][1], 0.24), t); }   // back tuck
  for (const i of [6, 7, 8]) pts[i][1] += 0.035 * talk;                          // the chin drops with the words
  F.skull = pts.map(([u, v]) => [sg * u, v]);
  F.skullPx = F.skull.map(([u, v]) => F.M(u, v));
  F.path = pth(smooth(F.skullPx, true)) + "Z";
  const cen = F.M(0, 0);
  F.grown = (g) => pth(smooth(F.skullPx.map((p) => { const dx = p[0] - cen[0], dy = p[1] - cen[1], m = Math.hypot(dx, dy) || 1; return [p[0] + dx / m * g * k, p[1] + dy / m * g * k]; }), true)) + "Z";
  F.id = `${String(F.owner).replace(/[^A-Za-z0-9]/g, "_")}-${Math.round(x)}-${Math.round(y)}`;
  F.clip = `url(#sk-${F.id})`; F.clipB = `url(#sb-${F.id})`;
  return F;
}
// width shares by |Y| (design 2.2)
export const SHARE = {
  eye: (y) => tab([[0, 1], [20, 1], [45, .95], [65, .8], [90, .55], [115, 0], [180, 0]], y), eyeFar: (y) => tab([[0, 1], [20, .9], [45, .6], [65, 0], [180, 0]], y),
  mouth: (y) => tab([[0, 1], [20, .95], [45, .8], [65, .6], [90, .42], [115, 0], [180, 0]], y), cheek: (y) => tab([[0, 0], [20, .3], [45, 1], [90, 1], [115, 0], [180, 0]], y),
  earNear: (y) => tab([[0, .5], [20, .7], [45, .85], [65, .95], [90, 1], [115, .85], [160, 0], [180, .5]], y), earFar: (y) => tab([[0, .5], [20, 0], [160, 0], [180, .5]], y),
};
// the ear: a D (flat root side without ink, the curve toward the projected centre, 0.10 x 0.20) and one sepia C inside
function ear(F, a0, share, skin) {
  if (share < 0.02) return "";
  const { k } = F, ur = F.U(a0 * 0.345, -0.02), dir = Math.sign(F.U(a0 * 0.37, -0.08) - ur) || a0, bw = 0.10 * share;
  const curve = Array.from({ length: 9 }, (_, i) => { const t = i / 8; return F.M(ur - dir * 0.012 + dir * (0.012 + bw) * Math.sin(t * Math.PI), 0.03 - 0.10 * Math.cos(t * Math.PI)); });
  const cc = Array.from({ length: 5 }, (_, i) => { const t = 0.2 + i * 0.15; return F.M(ur + dir * bw * 0.5 * Math.sin(t * Math.PI), 0.03 - 0.065 * Math.cos(t * Math.PI)); });
  return fillPoly(curve, skin) + line(curve, LW.inner(k), COL.ink) + (share > 0.4 ? line(cc, LW.fine(k), COL.sepia) : "");
}

// ---- the head: skull (fill + ink), face shade, the identity's hair, ears, features
export function leanHead(c, id = {}, light = KEY_UL) {
  const F = headFrame(c, id.jaw ?? 1), { k, ay } = F, skin = id.skin?.col ?? COL.skin, skinS = id.skin?.shade ?? COL.skinS;
  F.skin = skin; F.skinS = skinS; F.light = light;
  let s = `<clipPath id="sk-${F.id}"><path d="${F.path}"/></clipPath><clipPath id="sb-${F.id}"><path d="${F.grown(0.015)}"/></clipPath>`;
  if (ay > 90 && id.features) s += id.features(F, "behind");                    // nose and mouth go under the skull from behind
  s += c.look.shape(F.skullPx, skin, { seed: 3 });
  // shade (KEY_UL): the arc c + 0.55 N, c - m L, c - 0.55 N; all skin beyond it, clipped to the skull; hair (drawn next) covers it
  const L = light, N = [-L[1], L[0]], m = L[1] > 0.5 ? 0.10 : 0.24, cen = F.M(0, 0);
  const arc = Array.from({ length: 13 }, (_, i) => { const t = -1 + i / 6; return [cen[0] + (0.55 * t * N[0] - m * (1 - t * t) * L[0]) * k, cen[1] + (0.55 * t * N[1] - m * (1 - t * t) * L[1]) * k]; });
  const far = (p) => [p[0] - L[0] * 0.9 * k, p[1] - L[1] * 0.9 * k];
  s += `<g clip-path="${F.clip}">` + fillPoly([...arc, far(arc[12]), far(arc[0])], skinS) + (id.shade?.(F) ?? "") + `</g>`;
  if (id.hair) s += id.hair(F);
  s += ear(F, F.near, SHARE.earNear(ay), skin) + ear(F, -F.near, SHARE.earFar(ay), skin);
  if (id.features) s += id.features(F, "front");
  return s;
}

// ================================================================ the over hook (section 3.2)
// torso-front mapping (3): point (x across, h height) -> px along the projected neck -> chest -> waist -> pelvis line
function helpers(c, id, light) {
  const { J, k, yaw: Y, P, look } = c, cY = Math.cos(Y * D2R), sY = Math.sin(Y * D2R), away = -Math.sign(light[0]) || 1;
  const seg = (h) => (h >= P.shoulder ? [J.neck, J.chest, (P.neck - h) / (P.neck - P.shoulder)] : h >= P.waistH ? [J.chest, J.waist, (P.shoulder - h) / (P.shoulder - P.waistH)] : [J.waist, J.pelvis, (P.waistH - h) / (P.waistH - P.hip)]);
  const wAt = (h) => (h >= P.shoulder ? 1 : h >= P.waistH ? lerp(0.65, 1, (h - P.waistH) / (P.shoulder - P.waistH)) : lerp(0.68, 0.65, clamp((h - P.hip) / (P.waistH - P.hip))));
  const pt = (x, h, back) => {
    const [A, B, t] = seg(h), cx = A[0] + (B[0] - A[0]) * t, cy = A[1] + (B[1] - A[1]) * t, m = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, ux = (A[0] - B[0]) / m, uy = (A[1] - B[1]) / m, Rx = -uy, Ry = ux;
    const w = wAt(h), d = 0.25 * Math.sqrt(Math.max(0, 1 - (x / w) ** 2)) * (back ? -1 : 1), e = (x * cY + d * sY) * k, vis = (d / 0.0625) * cY - (x / (w * w)) * sY;
    return [cx + Rx * e, cy + Ry * e, vis];
  };
  const H = { k, Y, P, J, away, look, cY, sY };
  H.f = (x, h) => pt(x, h, false); H.b = (x, h) => pt(x, h, true);
  const draw = (pts, fill, ink, back) => { const q = pts.map(([x, h]) => pt(x, h, back)); if (!q.some((p) => p[2] > 0)) return ""; const xy = q.map((p) => [p[0], p[1]]); return fillPoly(xy, fill) + (ink === false ? "" : cleanRing(xy, LW.inner(k), COL.ink)); };
  H.poly = (pts, fill, ink) => draw(pts, fill, ink, false); H.polyB = (pts, fill, ink) => draw(pts, fill, ink, true);
  H.ln = (pts, w, col = COL.ink, back = false) => { const q = pts.map(([x, h]) => pt(x, h, back)); return q.some((p) => p[2] > 0) ? line(q.map((p) => [p[0], p[1]]), w ?? LW.inner(k), col) : ""; };
  H.lnB = (pts, w, col) => H.ln(pts, w, col, true);
  return H;
}
const mid = (a, b, u = 0.5) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], dst = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), unit = (a, b) => { const m = dst(a, b) || 1; return [(b[0] - a[0]) / m, (b[1] - a[1]) / m]; };
// a shade strip down one bone on the side away from the light: share 0.30 of the tube, from u0 to u1 along A -> B
function strip(A, B, wa, wb, u0, u1, light, col, ins) {
  const t = unit(A, B); let n = [-t[1], t[0]]; if (n[0] * -light[0] + n[1] * -light[1] < 0) n = [-n[0], -n[1]];
  const at = (u) => [lerp(A[0], B[0], u), lerp(A[1], B[1], u)], w = (u) => lerp(wa, wb, u), p = (u, e) => { const q = at(u), o = e * w(u) - (e > 0.3 ? ins : 0); return [q[0] + n[0] * o, q[1] + n[1] * o]; };
  return fillPoly([p(u0, 0.2), p(u1, 0.2), p(u1, 0.5), p(u0, 0.5)], col);
}
export function leanOver(c, id = {}, light = KEY_UL) {
  const { J, k, yaw: Y, P, look } = c, cY = Math.cos(Y * D2R), sY = Math.sin(Y * D2R), H = helpers(c, id, light), out = [];
  const suit = id.suit?.col ?? COL.suit, suitS = id.suit?.shade ?? COL.suitS, shoeS = id.shoe?.shade ?? COL.shoeS, wi = LW.inner(k), wf = LW.fine(k), fd = fadeK(k), side = H.away;
  const dBody = J.waist[2] + 0.001, put = (depth, svg) => { if (svg) out.push({ depth, svg }); };
  const tid = `tq-${String(c.owner).replace(/[^A-Za-z0-9]/g, "_")}-${Math.round(J.pelvis[0])}`, pel = JOINTS.pelvis[JOINTS.pelvis.length - 1];
  const tclip = `<clipPath id="${tid}"><path d="${pth(c.torso)}Z"/></clipPath>`;
  const ex = (a, b) => Math.hypot(a * cY, b * sY) * k, u1 = unit(J.pelvis, J.waist), u2 = unit(J.waist, J.chest), R = (u) => [-u[1], u[0]];
  let s = tclip + `<g clip-path="url(#${tid})">`;
  // 1. shade panel: 0.28 of the torso width on the side away from L, shoulder to hem
  { const lv = [[J.chest, R(u2), ex(P.sw + 0.12, P.torsoDepth / 2)], [J.waist, R(u2), ex(P.hw * 0.95, P.torsoDepth / 2)], [J.pelvis, R(u1), ex(P.hipX + P.legW * 0.44 + 0.03, P.torsoDepth / 2)]];
    const at = (l, e) => [l[0][0] + l[1][0] * l[2] * e * side, l[0][1] + l[1][1] * l[2] * e * side], dn = [J.pelvis[0] - u1[0] * 0.2 * k, J.pelvis[1] - u1[1] * 0.2 * k];
    s += fillPoly([at(lv[0], 0.44), at(lv[0], 1.4), at(lv[1], 1.4), at(lv[2], 1.4), [dn[0] + R(u1)[0] * lv[2][2] * 1.4 * side, dn[1] + R(u1)[1] * lv[2][2] * 1.4 * side], at(lv[2], 0.44), at(lv[1], 0.44)], suitS); }
  // 2. shirt V + placket
  s += H.poly([[-0.15, 6.25], [0.15, 6.25], [0, 4.85]], COL.shirt, false);
  if (id.placket !== false) s += H.ln([[0, 6.2], [0, 4.85]], wf);
  // 3. identity slot (the tie)
  if (id.slot) s += id.slot(H);
  // 5. notch lapels
  for (const sd of [-1, 1]) s += H.poly([[0.16 * sd, 6.28], [0.2 * sd, 6.07], [0.34 * sd, 6.01], [0.29 * sd, 5.95], [0.36 * sd, 5.9], [0, 4.85]], suit, true);
  // 6. buttons, closure line, pocket flaps
  for (const h of [4.85, 4.55]) { const p = H.f(0, h); if (p[2] > 0) s += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(0.028 * k)}" fill="${COL.button}"/>`; }
  s += H.ln([[0, 4.85], [0, 3.66]], wi);
  s += `<g opacity="${fd.toFixed(2)}">` + [-1, 1].map((sd) => H.ln([[0.4 * sd - 0.13, 4.385], [0.4 * sd + 0.13, 4.385], [0.4 * sd + 0.13, 4.315], [0.4 * sd - 0.13, 4.315], [0.4 * sd - 0.13, 4.385]], wf)).join("") + `</g>`;
  if (id.after) s += id.after(H);
  // 9. back view
  s += H.polyB([[-0.17, 6.34], [0.17, 6.34], [0.17, 6.3], [-0.17, 6.3]], COL.shirt, true) + H.polyB([[-0.22, 6.3], [0.22, 6.3], [0.22, 6.23], [-0.22, 6.23]], suit, true);
  s += H.lnB([[0, 6.23], [0, 3.66]], wi) + H.lnB([[0.03, 3.66], [0.03, 3.96]], wf) + H.lnB([[-0.03, 3.66], [-0.03, 3.96]], wf);
  s += `</g>`;
  // 4. collar leaves (not clipped: they stand 0.06 above the neck base)
  for (const sd of [-1, 1]) s += H.poly([[0.17 * sd, 6.36], [0.02 * sd, 6.25], [0.11 * sd, 6.09], [0.19 * sd, 6.2]], COL.shirt, true);
  put(dBody, s);
  // 7. hem: a line 0.24 below the pelvis joint, outline to outline, sagging 0.03, a notch at the closure, a shade band under it; clipped to the pelvis bean
  { const a = Math.max(0.05, P.hipX + P.legW * 0.44 + 0.03) * 0.95 - 0.02, hw = ex(a, (P.pelvisFront + P.pelvisBack) / 2), c0 = [J.pelvis[0] - u1[0] * 0.24 * k, J.pelvis[1] - u1[1] * 0.24 * k], Rr = R(u1), dn = [-u1[0], -u1[1]];
    const nP = 17, top = [], notch = cY > 0.3 ? 0.06 * 0.5 : 0;
    for (let i = 0; i < nP; i++) { const t = -1 + i / 8, sag = 0.03 * k * (1 - t * t), nt = Math.abs(t * hw) < notch * k ? 0.05 * k * (1 - Math.abs(t * hw) / (notch * k)) * (cY > 0.3 ? 1 : 0) : 0; top.push([c0[0] + Rr[0] * t * hw + dn[0] * sag - dn[0] * nt, c0[1] + Rr[1] * t * hw + dn[1] * sag - dn[1] * nt]); }
    const band = top.map((q) => [q[0] + dn[0] * 0.05 * k, q[1] + dn[1] * 0.05 * k]).reverse();
    const hid = `hm-${tid}`, dep = Math.max(J.kneeL[2], J.kneeR[2], J.waist[2]) + 0.005;
    put(dep, `<clipPath id="${hid}"><path d="${pth(pel.poly)}Z"/></clipPath><g clip-path="url(#${hid})">` + fillPoly([...top, ...band], suitS) + line(top, wi, COL.ink) + `</g>`); }
  // legs: shade strips, creases, hem break / knee-back folds, shoe lines
  const lt = [0.88, 0.84, 0.78];
  for (const S of ["L", "R"]) {
    const kn = J["knee" + S], an = J["ankle" + S], hp = [J.pelvis[0] + (J["hip" + S][0] - J.pelvis[0]) * P.hipX / P.hw, J.pelvis[1] + (J["hip" + S][1] - J.pelvis[1]) * P.hipX / P.hw], W = P.legW * k;
    const ldep = (Math.abs(sY) < 0.5 ? J.pelvis[2] - 0.5 : kn[2]) + 0.002;
    let g = strip(hp, kn, W * lt[0], W * lt[1], 0.2, 1, light, suitS, 1.5) + strip(kn, an, W * lt[1], W * lt[2], 0, 1, light, suitS, 1.5);
    const bend = 180 - Math.acos(clamp(((hp[0] - kn[0]) * (an[0] - kn[0]) + (hp[1] - kn[1]) * (an[1] - kn[1])) / ((dst(hp, kn) * dst(an, kn)) || 1), -1, 1)) / D2R;
    const cr = sm(1 - ramp(Math.abs(Y), 60, 85)) * (cY > 0 ? 1 : 0), sh = 0.42 * W * sY, tu = unit(hp, an), nn = [-tu[1], tu[0]], sgf = sgn(sY) || 1;
    void sgf;
    if (cr > 0.05 && bend < 50) { const p0 = mid(hp, kn, 0.25 / (P.thigh)), p0b = [p0[0] + nn[0] * sh * -1, p0[1] + nn[1] * sh * -1]; void p0b; g += line([[hp[0] + (kn[0] - hp[0]) * 0.13 + nn[0] * sh, hp[1] + (kn[1] - hp[1]) * 0.13 + nn[1] * sh], [kn[0] + nn[0] * sh, kn[1] + nn[1] * sh], [an[0] + nn[0] * sh * 0.8, an[1] + nn[1] * sh * 0.8]], wf, suitS) ; }
    if (bend >= 50) { const bis = unit([0, 0], [unit(kn, hp)[0] + unit(kn, an)[0], unit(kn, hp)[1] + unit(kn, an)[1]]), q0 = [kn[0] - bis[0] * 0.1 * k, kn[1] - bis[1] * 0.1 * k]; g += line([q0, [q0[0] - bis[0] * 0.25 * W, q0[1] - bis[1] * 0.25 * W]], wf, suitS) + line([[q0[0] + tu[0] * 0.15 * k, q0[1] + tu[1] * 0.15 * k], [q0[0] + tu[0] * 0.15 * k - bis[0] * 0.2 * W, q0[1] + tu[1] * 0.15 * k - bis[1] * 0.2 * W]], wf, suitS); }
    else { const q = [an[0] - tu[0] * 0.08 * k, an[1] - tu[1] * 0.08 * k]; g += line([[q[0] - nn[0] * 0.25 * W, q[1] - nn[1] * 0.25 * W], [q[0] + nn[0] * 0.25 * W, q[1] + nn[1] * 0.25 * W]], wf, suitS); }
    // shoe lines: toe-cap 30 % back from the toe, heel line
    const heel = J["heel" + S], toe = J["toe" + S], f = [toe[0] - heel[0], toe[1] - heel[1]], fl = Math.hypot(f[0], f[1]) || 1, fu = [f[0] / fl, f[1] / fl], sv = Math.abs(sY), half = (0.05 + 0.09 * (1 - sv)) * k, perp = [-fu[1], fu[0]];
    if (fd > 0) { const cap = [toe[0] - f[0] * 0.3, toe[1] - f[1] * 0.3 - 0.05 * k * sv], hl = [heel[0] + f[0] * 0.12, heel[1] + f[1] * 0.12 - 0.05 * k * sv]; const pp = sv > 0.75 ? [0, -1] : perp; g += `<g opacity="${fd.toFixed(2)}">` + line([[cap[0] - pp[0] * half * 0.6, cap[1] - pp[1] * half * 0.6], [cap[0] + pp[0] * half * 0.6, cap[1] + pp[1] * half * 0.6]], wf, shoeS) + line([[hl[0] - pp[0] * half * 0.5, hl[1] - pp[1] * half * 0.5], [hl[0] + pp[0] * half * 0.5, hl[1] + pp[1] * half * 0.5]], wf, shoeS) + `</g>`; }
    put(ldep, g);
  }
  // arms: sleeve shade strips, the elbow break, the cuff
  const tp = [1, 0.9, 0.82], aw = P.armW * k;
  for (const S of ["L", "R"]) {
    const sh = J["shoulder" + S], el = J["elbow" + S], wr = J["wrist" + S], dep = (sh[2] + el[2] + wr[2]) / 3 + 0.35 + 0.002, l1 = dst(sh, el), l2 = dst(el, wr), tot = l1 + l2 || 1;
    let g = strip(sh, el, aw * tp[0], aw * tp[1], 0.14, 1, light, suitS, 1.5) + strip(el, wr, aw * tp[1], aw * tp[2], 0, 0.985, light, suitS, 1.5);
    const e1 = unit(el, sh), e2 = unit(el, wr), bend = 180 - Math.acos(clamp(e1[0] * e2[0] + e1[1] * e2[1], -1, 1)) / D2R;
    if (bend > 25 && fd > 0) { const bis = unit([0, 0], [e1[0] + e2[0], e1[1] + e2[1]]), wE = aw * tp[1], q = [el[0] + bis[0] * wE * 0.45, el[1] + bis[1] * wE * 0.45]; g += `<g opacity="${fd.toFixed(2)}">` + line([q, [q[0] - bis[0] * 0.45 * wE, q[1] - bis[1] * 0.45 * wE]], wf, suitS) + `</g>`; }
    // cuff: the last 1.5 % of the arm in cream, an inner ink edge at the sleeve end
    // the sleeve tube ends in a pointed cap 0.8 half-widths past 98.5 % of the arm: the cream cuff covers it, edge line at the sleeve end
    const u = unit(el, wr), n = [-u[1], u[0]], Q = [wr[0] - u[0] * 0.015 * tot, wr[1] - u[1] * 0.015 * tot], cw = aw * tp[2] * 0.5 * 0.95, Z = [Q[0] + u[0] * (0.015 * tot + cw * 0.8 + 1.5), Q[1] + u[1] * (0.015 * tot + cw * 0.8 + 1.5)];
    g += fillPoly([[Q[0] - n[0] * cw, Q[1] - n[1] * cw], [Q[0] + n[0] * cw, Q[1] + n[1] * cw], [Z[0] + n[0] * cw * 0.5, Z[1] + n[1] * cw * 0.5], [Z[0] - n[0] * cw * 0.5, Z[1] - n[1] * cw * 0.5]], COL.shirt) + line([[Q[0] - n[0] * cw, Q[1] - n[1] * cw], [Q[0] + n[0] * cw, Q[1] + n[1] * cw]], wi, COL.ink);
    put(dep, g);
  }
  return out;
}

// ================================================================ the skin
export function leanSkin(id = {}) {
  const suit = id.suit ?? { col: COL.suit, shade: COL.suitS }, shoe = id.shoe ?? { col: COL.shoe, shade: COL.shoeS }, sk = id.skin ?? { col: COL.skin, shade: COL.skinS }, light = id.light ?? KEY_UL;
  return {
    skinCol: sk.col, top: { col: suit.col ?? COL.suit, sleeve: 0.985, taper: [1, 0.9, 0.82], cap: 0.45 }, bottom: { kind: "trousers", col: suit.col ?? COL.suit, taper: [0.88, 0.84, 0.78] }, shoe: { col: shoe.col ?? COL.shoe, kind: "shoe" },
    line: COL.ink, lineW: 0.018, lineCap: [2.5, 6.5], innerW: 0.011, innerCap: [2, 4.5], cleanInk: true, neckInk: true, skinShade: sk.shade, neckShade: light[1] > 0.5 ? 0 : 1,
    over: (c) => leanOver(c, id, light), head: (c) => leanHead(c, id, light),
    hand: (c) => mitten({ ...c, skin: sk.col, skinS: sk.shade, line: COL.ink, w: LW.outer(c.k), handW: 0.72, thumbSep: true, fingerLines: 1, fingerCol: COL.sepia, k: c.k }),
  };
}
export const leanCh = (name = "lean", id = {}) => ({ name, prop: LEAN_PROP, skin: leanSkin(id), look: "oldcel" });
