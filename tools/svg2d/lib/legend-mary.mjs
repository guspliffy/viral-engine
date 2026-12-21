// Legend channel, "Bloody Mary" (US/UK sleepover mirror dare; a modern family house, winter night): the designs,
// code-drawn, prefix BM. Screen space 1080 x 1920. Figures are rigs in local cm (feet at 0, up = -y, a positive turn
// faces screen-right), placed with st { x, y (floor point, px), k (px per cm) }. Every wobble is seeded with hash(),
// all motion comes from t and params (no Math.random, no clock). Night is blue-teal with ONE warm pool, never black.
// No lettering anywhere.
//
// BASICS   defs()  resetIds()  vignette(a)  view(svg, {x, y, z})  glow(x, y, r, col, a, sq)  shade(x, y, r, a, col)
//          cam(o) -> { P(X, Y, Z) metres, poly(pts, fill), k(Z) px per cm }      C = palette, CH = cast
// CAST     fig(st, t) one rig for all four: st.who "mia" | "zoe" | "mom" | "mary"
//            body: turn -1..1 (0 front, 0.5 true 3/4, 1 profile), view "back", lean deg, breath 0..1 (auto), weight -1..1,
//                  legs "stand" | "run" | "walk" | "none", step (old run phase, rad), sit 0..1 (seated: legs hidden)
//            walk: { gait "run"|"quiet"|"shut"|"back" (GAITS), t s, steps, lead "N"|"F", gap L, dz 0.3, root "auto"|"fixed",
//                  arms, tune } = a gait with each planted ball LOCKED in floor coordinates (gaitAt, footSvg; Sol r1 FIX 5/6/24;
//                  API + examples: videos/folklore-legend/bloody-mary/sol-r1/RIG-API.md)
//            arms: wN / wF [x, y] the near / far wrist in local cm (default hanging, or the gait's swing), hN / hF hand pose
//                  (limbs.mjs: open grip palm point hold), barN / barF (hold), eN / eF elbow side +-1 (default: down and
//                  out), elN / elF [x, y] an exact elbow
//            join: neckGeo / neckline (Sol r1 FIX 1): neckline 0.10H under the chin, 13 deg shoulders, the head pivots at the
//                  neck axis behind the jaw; -> also { elbow, shoulder, neck: { pivot, base }, walk }
//            head: hturn (extra turn), tilt deg, nod cm; face: look [x, y], open, blink 0..1, fear, smile, talk, mouth
//                  "o" | "press" | "grin" | "line" | "shh", brow, tear 0..1 (Mary / the bad reflection), stare 1 (no blink)
//            light: lt { dir [x, y] (where the key light comes FROM, screen), col, a, sh }; glass 1 (in-glass tint)
//            -> { svg, head {x, y, r}, eyes, hand: {N, F}, top }
// MARY     maryGlass(svg) wraps any Mary drawing in the in-glass look (cooler, the sheen comes from the mirror)
// GLASS    mirror(o) a framed glass with its reflection: o { x, y, w, h, frame, col, content, fog [], sheen, tint, trails }
import { attachedArm, attachedNeck } from "./limbs.mjs";
import { W, H, lerp, ease, hash, mix } from "./legend.mjs";
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export { W, H };

export const INK = "#1d1a2e";
export let KEY = null;
export const setKey = (k) => { KEY = k; };
const key = (name, svg) => KEY === name ? `<g filter="url(#bm-key)">${svg}</g>` : svg;
let UID = 0;
export function resetIds() { UID = 0; }
const uid = (p = "u") => `bm${p}${UID++}`;
const f = (v) => Math.round(v * 100) / 100;
const op = (v) => Math.round(clamp(v) * 1000) / 1000;
const D2R = Math.PI / 180, TAU = Math.PI * 2;
const SCR = `style="mix-blend-mode:screen"`;
const jit = (s, a = 1) => (hash(s) * 2 - 1) * a;
export const tri = (u) => 1 - Math.abs(((u % 1) + 1) % 1 * 2 - 1);
// Catmull-Rom through points -> one smooth cubic path
export function smooth(pts, closed = true, tn = 0.5) {
  const N = pts.length, g = (i) => pts[closed ? (i + N) % N : Math.max(0, Math.min(N - 1, i))];
  let d = `M${f(pts[0][0])},${f(pts[0][1])}`;
  for (let i = 0; i < (closed ? N : N - 1); i++) {
    const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    d += ` C${f(p1[0] + (p2[0] - p0[0]) * tn / 3)},${f(p1[1] + (p2[1] - p0[1]) * tn / 3)} ${f(p2[0] - (p3[0] - p1[0]) * tn / 3)},${f(p2[1] - (p3[1] - p1[1]) * tn / 3)} ${f(p2[0])},${f(p2[1])}`;
  }
  return d + (closed ? " Z" : "");
}
const R = (x, y, w, h, fill, ex = "") => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${fill}" ${ex}/>`;
const E = (cx, cy, rx, ry, fill, ex = "") => `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill}" ${ex}/>`;
const L = (d, w, col, ex = "") => `<path d="${d}" stroke="${col}" stroke-width="${f(w)}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${ex}/>`;

export const C = {
  night: "#2a1c6e", night2: "#43309a", deep: "#1d1450", warm: "#ff9a4a", warmHi: "#ffe2a8", flame: "#fff4cf", moon: "#a9c4f2", moonHi: "#dfeaff",
  // MIA (11): rose pyjamas with cream moons, chestnut bob with a side fringe, a yellow star clip
  mSkin: "#f4ceb0", mSkinS: "#d9a287", mHair: "#5c3320", mHairS: "#3d2014", mHairHi: "#8d5735", mPj: "#c97a88", mPjS: "#a35a6b", mPjHi: "#f6e3cf", mIris: "#7a522c", mSock: "#efe4d2",
  // ZOE (11): mustard pyjamas with cream dots, two curly puffs, red round glasses
  zSkin: "#b67b55", zSkinS: "#8f5a3d", zHair: "#2e1e19", zHairS: "#1c120f", zHairHi: "#5e3d2e", zPj: "#d5a744", zPjS: "#ad832e", zPjHi: "#fff1d4", zIris: "#3b2417", zFrame: "#b23c33", zSock: "#5b8f8a",
  // MOM (late 30s): sage nightshirt, honey-brown hair in a loose low knot
  oSkin: "#ebbb98", oSkinS: "#c99275", oHair: "#93653d", oHairS: "#6b4628", oHairHi: "#c08e5a", oPj: "#7f9c8b", oPjS: "#5f7c6c", oPjHi: "#dbe7dc", oIris: "#5a6e4a",
  // MARY: pale, dark-auburn hair half pinned up, a high-collared aubergine dress, a cameo, lace at collar and cuffs
  ySkin: "#d5d8ea", ySkinS: "#8f8cc4", ySock: "#3d3170", yEye: "#f7f8ff", yPupil: "#0b0710", yMouth: "#1a1026", yPad: "#f6f2fb", yHi: "#cfc9ea", yHair: "#2b1622", yHairS: "#180b13", yHairHi: "#6b3550", yDress: "#2f2335", yDressS: "#1f1726", yDressHi: "#53405a", yLace: "#e3d9d0", yIris: "#aab2e0", yTear: "#7a1420", yLip: "#1a1026",
};

// ---------------------------------------------------------------- light, camera
const RG = (id, c, a0, mid = 0.45, a1 = 0.4) => `<radialGradient id="bm-${id}"><stop offset="0" stop-color="${c}" stop-opacity="${a0}"/><stop offset="${mid}" stop-color="${c}" stop-opacity="${a0 * a1}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
const BL = (id, sd) => `<filter id="bm-${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${sd}"/></filter>`;
const OL = (r) => `<filter id="bm-ol${String(r).replace(".", "_")}" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="${r}" result="d"/><feFlood flood-color="${INK}"/><feComposite in2="d" operator="in"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
export function defs() {
  return `<defs>${RG("warm", "#ffb45a", 0.9)}${RG("hot", "#fff1c4", 1, 0.3, 0.35)}${RG("cool", "#a9c8ff", 0.7)}${RG("white", "#ffffff", 0.95)}${RG("fog", "#e8f0f4", 0.85, 0.55, 0.75)}${RG("phone", "#cfe4ff", 0.9)}
  <radialGradient id="bm-vig" cx="0.5" cy="0.5" r="0.78"><stop offset="0.5" stop-color="#121a3c" stop-opacity="0"/><stop offset="1" stop-color="#121a3c" stop-opacity="0.85"/></radialGradient>
  <radialGradient id="bm-soft"><stop offset="0" stop-color="#151a36" stop-opacity="0.55"/><stop offset="0.6" stop-color="#151a36" stop-opacity="0.25"/><stop offset="1" stop-color="#151a36" stop-opacity="0"/></radialGradient>
  ${BL("b1", 1)}${BL("b2", 2)}${BL("b4", 4)}${BL("b8", 8)}${BL("b16", 16)}${BL("b30", 30)}${OL(1)}${OL(1.5)}${OL(2)}${OL(3)}
  <filter id="bm-glass" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0.93 0.03 0.03 0 0.0  0.02 0.95 0.04 0 0.01  0.02 0.04 0.98 0 0.035  0 0 0 1 0"/></filter>
  <filter id="bm-mary" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB"><feColorMatrix in="SourceGraphic" type="matrix" values="0.9 0.04 0.06 0 0.01  0.03 0.92 0.06 0 0.02  0.03 0.05 1 0 0.04  0 0 0 1 0" result="c"/><feMorphology in="SourceAlpha" operator="dilate" radius="2" result="d"/><feOffset in="d" dx="-2" dy="-2" result="o"/><feFlood flood-color="#8fa6d8"/><feComposite in2="o" operator="in" result="rim"/><feMerge><feMergeNode in="rim"/><feMergeNode in="c"/></feMerge></filter>
  <filter id="bm-halo" x="-30%" y="-30%" width="160%" height="160%"><feFlood flood-color="#eef4f6"/><feComposite in2="SourceAlpha" operator="in"/><feMorphology operator="dilate" radius="12"/><feGaussianBlur stdDeviation="10"/></filter>
  <filter id="bm-dim" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0.6"/><feComponentTransfer><feFuncR type="linear" slope="0.55"/><feFuncG type="linear" slope="0.55"/><feFuncB type="linear" slope="0.58"/></feComponentTransfer></filter><filter id="bm-key"><feFlood flood-color="#00ff00"/><feComposite in2="SourceAlpha" operator="in"/></filter>
  <filter id="bm-white"><feFlood flood-color="#fff"/><feComposite in2="SourceAlpha" operator="in"/></filter></defs>`;
}
export const glow = (x, y, r, col = "warm", a = 1, sq = 1) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r)}" ry="${f(r * sq)}" fill="url(#bm-${col})" opacity="${op(a)}" ${SCR}/>`;
// everything outside the pool falls off to deep blue (never black)
export function shade(x, y, r, a = 0.7, col = C.night, sq = 1) {
  const id = uid("d");
  return `<defs><radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${f(x)}" cy="${f(y)}" r="${f(r)}" gradientTransform="translate(${f(x)},${f(y)}) scale(1,${sq}) translate(${f(-x)},${f(-y)})"><stop offset="0.15" stop-color="${col}" stop-opacity="0"/><stop offset="0.6" stop-color="${col}" stop-opacity="${op(a * 0.55)}"/><stop offset="1" stop-color="${col}" stop-opacity="${op(a)}"/></radialGradient></defs><rect x="-50" y="-50" width="${W + 100}" height="${H + 100}" fill="url(#${id})"/>`;
}
export const tint = (a, col = C.night) => a > 0.004 ? R(-50, -50, W + 100, H + 100, col, `opacity="${op(a)}"`) : "";
export const vignette = (a = 0.7) => `<rect width="${W}" height="${H}" fill="#ff0000" opacity="0.24" style="mix-blend-mode:saturation"/><rect width="${W}" height="${H}" fill="#8f2cff" opacity="0.22" style="mix-blend-mode:soft-light"/><rect width="${W}" height="${H}" fill="url(#bm-vig)" opacity="${op(a)}"/>`;
export const view = (svg, v = {}) => `<g transform="translate(${W / 2},${H / 2}) scale(${(v.z ?? 1).toFixed(4)}) translate(${f(-(v.x ?? W / 2))},${f(-(v.y ?? H / 2))})">${svg}</g>`;
export const contact = (x, y, rx, a = 1, sq = 0.22) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(rx * sq)}" fill="url(#bm-soft)" opacity="${op(a)}"/>`;
// linear gradient overlay (soft light across a form): from the lit side (col, a) to the shadow side (deep, sh)
export function lgrad(x1, y1, x2, y2, col, a, sh = 0.35, units = "userSpaceOnUse") {
  const id = uid("lg");
  return { id, def: `<linearGradient id="${id}" gradientUnits="${units}" x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}"><stop offset="0" stop-color="${col}" stop-opacity="${op(a)}"/><stop offset="0.42" stop-color="${col}" stop-opacity="0"/><stop offset="0.62" stop-color="#1a1d44" stop-opacity="0"/><stop offset="1" stop-color="#1a1d44" stop-opacity="${op(sh)}"/></linearGradient>` };
}
// a pinhole camera, metres: X right, Y up, Z away from the camera; vertical lines stay vertical (shift lens via cy)
export function cam(o = {}) {
  const c = { x: 0, y: 1.3, z: 0, f: 1100, cx: W / 2, cy: 960, ...o };
  // optional pitch c.p (rad, + = looking down): a true tilt, verticals converge toward the floor
  const cp = Math.cos(c.p ?? 0), sp = Math.sin(c.p ?? 0);
  c.P = (X, Y, Z) => { const dy = Y - c.y, dz = Z - c.z, zc = dz * cp - dy * sp, yc = dy * cp + dz * sp, s = c.f / Math.max(0.05, zc); return { x: c.cx + (X - c.x) * s, y: c.cy - yc * s, s }; };
  c.pts = (pts) => pts.map((p) => { const q = c.P(...p); return `${f(q.x)},${f(q.y)}`; }).join(" ");
  c.poly = (pts, fill, ex = "") => `<polygon points="${c.pts(pts)}" fill="${fill}" ${ex}/>`;
  c.k = (Z) => c.f / Math.max(0.05, (Z - c.z) * cp - (0.75 - c.y) * sp) / 100;
  return c;
}

// ---------------------------------------------------------------- the cast
// P: proportions in cm. Children 146 cm with a 24 cm head (1 : 6.1); adults 166 cm, head 26 cm (1 : 6.4).
const KID = { Hh: 146, hs: 0.86, shW: 12.8, waW: 9.4, hiW: 10.6, up: 24, fo: 21, palm: 6.4, neck: 3.3, thigh: 5.5, ankle: 3.1, foot: 18 };
const ADULT = { Hh: 166, hs: 1.08, shW: 15.8, waW: 10.8, hiW: 13.6, up: 28.5, fo: 25, palm: 7.4, neck: 3.5, thigh: 6.6, ankle: 3.5, foot: 23 };
export const CH = {
  mia: { P: KID, skin: C.mSkin, skinS: C.mSkinS, hair: C.mHair, hairS: C.mHairS, hairHi: C.mHairHi, iris: C.mIris, top: C.mPj, topS: C.mPjS, topHi: C.mPjHi, pants: C.mPj, pantsS: C.mPjS, sock: C.mSock, print: "moon", style: "mia", freckles: 1, chin: 11.6, rx: 9.9 },
  zoe: { P: KID, skin: C.zSkin, skinS: C.zSkinS, hair: C.zHair, hairS: C.zHairS, hairHi: C.zHairHi, iris: C.zIris, top: C.zPj, topS: C.zPjS, topHi: C.zPjHi, pants: "#4f7f7a", pantsS: "#3b625e", sock: C.zSock, print: "dot", style: "zoe", glasses: 1, chin: 11.6, rx: 9.9 },
  mom: { P: { ...ADULT, hs: 0.84, neck: 3.6 }, eyeS: 0.9, blush: 0.6, skin: C.oSkin, skinS: C.oSkinS, hair: C.oHair, hairS: C.oHairS, hairHi: C.oHairHi, iris: C.oIris, top: C.oPj, topS: C.oPjS, topHi: C.oPjHi, pants: "#5d6f86", pantsS: "#46566c", sock: "#d9cdbd", print: "none", style: "mom", chin: 12.6, rx: 9.7, adult: 1 },
  mary: { P: { ...ADULT, Hh: 176, hs: 0.84, shW: 13.2, waW: 9.0, hiW: 11.6, up: 33, fo: 32, neck: 3.0 }, blush: 0, neckL: 9, collarH: 7.2, flare: 5, lace: 0, still: 1, skin: C.ySkin, skinS: C.ySkinS, hair: C.yHair, hairS: C.yHairS, hairHi: C.yHairHi, iris: C.yIris, top: C.yDress, topS: C.yDressS, topHi: C.yDressHi, dress: 1, style: "mary", chin: 15, rx: 9.3 },
};

// per-figure drawing state: line width (local units) and the light gradients
let S = { lw: 0.5, lg: null, hg: null };
const pth = (d, fill, lit = true, ex = "") => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${f(S.lw)}" stroke-linejoin="round" ${ex}/>` + (lit && S.lg ? `<path d="${d}" fill="url(#${S.lg})"/>` : "");
const hp = (d, fill, lit = true, ex = "") => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${f(S.hlw)}" stroke-linejoin="round" ${ex}/>` + (lit && S.hg ? `<path d="${d}" fill="url(#${S.hg})"/>` : "");

// ------------------------------------------------ the head (head units: width ~23, crown -13, chin +11; turn th deg)
// the human eye (v6, the first legend look: legend.mjs eye()): an upturned almond, a dark iris that fills it, one
// white glint, one lid line with a flick. Fear opens it and shrinks the iris: white shows round it.
let EYEP = [];
function eyeH(ch, x, y, wf, o, side) {
  const es = ch.eyeS ?? 1, fear = o.fear || 0, lw = S.hlw, w = es * 2.55 * (0.42 + 0.58 * wf), d = side;
  const open = clamp((o.open ?? 1) * (1 + 0.3 * fear) * (1 - (o.blink || 0)), 0, 1.6);
  if (open < 0.2) return L(`M${f(x - w * d)},${f(y + 0.2)} Q${f(x)},${f(y + 1.2)} ${f(x + w * d)},${f(y - 0.1)} l${f(0.8 * d)},-0.5`, lw * 1.4, INK);
  const h = es * 2.05 * open, id = uid("e"), top = `M${f(x - w * d)},${f(y + h * 0.1)} Q${f(x - w * 0.25 * d)},${f(y - h * 1.05)} ${f(x + w * d)},${f(y - h * 0.25)}`;
  const shape = `${top} Q${f(x + w * 0.2 * d)},${f(y + h * 0.75)} ${f(x - w * d)},${f(y + h * 0.1)} Z`;
  EYEP.push(shape);
  const pl = clamp(o.pale ?? 0);   // MARY-V7 C4: Mary's eyes arrive in the reflection (pale iris, pin pupil, no glint)
  const lx = o.look?.[0] ?? 0, ly = o.look?.[1] ?? 0, ir = es * 1.5 * (1 - 0.3 * fear) * (0.6 + 0.4 * wf) * (1 - 0.25 * pl), ix = x + lx * w * 0.42, iy = y - h * 0.12 + ly * h * 0.3 + 0.25 * Math.max(fear, o.whiteTop ?? 0);
  return `<clipPath id="${id}"><path d="${shape}"/></clipPath><path d="${shape}" fill="${o.whites ? o.whites[side < 0 ? 0 : 1] : "#f3ede6"}"/><g clip-path="url(#${id})"><circle cx="${f(ix)}" cy="${f(iy)}" r="${f(ir)}" fill="${pl > 0 ? mix(mix(ch.iris, "#150c12", 0.6), "#c9cff0", pl) : mix(ch.iris, "#150c12", 0.6)}"/><circle cx="${f(ix)}" cy="${f(iy)}" r="${f(ir * (0.45 - 0.23 * pl))}" fill="#0b0710"/>${pl < 1 ? `<circle cx="${f(ix + ir * 0.35)}" cy="${f(iy - ir * 0.35)}" r="${f(ir * 0.28)}" fill="#fff" opacity="${op(1 - pl)}"/>` : ""}</g>` + L(`${top} l${f(0.9 * d)},-0.7`, lw * 1.6, INK);
}
// Mary (MARY-V7 A5): a flat sunken socket, a tall level almond of white, a small pale iris + pin pupil, no glint, no
// lashes; never blinks (blink / open / fear / stare do nothing). o.shut = the socket + one ink arc. S.hpx = px per head unit.
function eyeMary(ch, x, y, wf, o, side) {
  const v = 0.42 + 0.58 * wf, lw = S.hlw, small = S.hpx && 2 * (ch.rx ?? 11.4) * S.hpx < 120;
  let s = E(x, y + 0.3, 4.0 * v, 3.6, C.ySock);
  const sh0 = clamp(o.shut ?? 0), q = 1 - sh0;   // a fractional shut opens the eye over the frames the caller gives it (C6: 2 frames)
  if (sh0 >= 1) return s + L(`M${f(x - 2.7 * v)},${f(y + 0.3)} Q${f(x)},${f(y + 1.9)} ${f(x + 2.7 * v)},${f(y + 0.3)}`, lw * 1.7, INK);
  const w = 2.7 * v, top = `M${f(x - w)},${f(y)} C${f(x - w * 0.55)},${f(y - 2.67 * q)} ${f(x + w * 0.55)},${f(y - 2.67 * q)} ${f(x + w)},${f(y)}`, bot = `M${f(x - w)},${f(y)} C${f(x - w * 0.55)},${f(y + 2.13 * q)} ${f(x + w * 0.55)},${f(y + 2.13 * q)} ${f(x + w)},${f(y)}`;
  const shape = `${top} C${f(x + w * 0.55)},${f(y + 2.13 * q)} ${f(x - w * 0.55)},${f(y + 2.13 * q)} ${f(x - w)},${f(y)} Z`, id = uid("e");
  EYEP.push(shape);
  const lx = o.look?.[0] ?? 0, ly = o.look?.[1] ?? 0, ix = x + lx * 1.2 * v, iy = y + ly * 0.9;
  s += `<clipPath id="${id}"><path d="${shape}"/></clipPath><path d="${shape}" fill="${C.yEye}"/><g clip-path="url(#${id})">`;
  s += small ? `<circle cx="${f(ix)}" cy="${f(iy)}" r="1.05" fill="${C.yIris}"/><circle cx="${f(ix)}" cy="${f(iy)}" r="0.63" fill="${C.yPupil}"/>` : `<circle cx="${f(ix)}" cy="${f(iy)}" r="1.05" fill="${C.yIris}" stroke="${INK}" stroke-width="0.22"/><circle cx="${f(ix)}" cy="${f(iy)}" r="0.42" fill="${C.yPupil}"/>`;
  return s + `</g>` + L(top, lw * 1.7, INK) + L(bot, lw * 0.8, INK, `opacity="0.6"`);
}
function eyeSvg(ch, x, y, wf, o, side) {
  if (ch.style === "mary") return eyeMary(ch, x, y, wf, o, side);
  if (!ch.almond) return eyeH(ch, x, y, wf, o, side);
  const es = ch.eyeS ?? 1, al = ch.almond, rx = es * (al ? 2.95 : 2.75) * (0.42 + 0.58 * wf), ry0 = es * (al ? 2.3 : 3.3), fear = o.fear || 0, open = clamp((o.open ?? 1) * (1 + 0.22 * fear) * (1 - (o.blink || 0)), 0, 1.3);
  const lw = S.hlw;
  if (open < 0.2) return L(`M${f(x - rx * 1.05)},${f(y + 0.3)} Q${f(x)},${f(y + 1.6)} ${f(x + rx * 1.05)},${f(y + 0.3)}`, lw * 1.2, INK) + L(`M${f(x + side * rx * 1.05)},${f(y + 0.3)} l${f(side * 0.9)},-0.5`, lw, INK);
  const ry = ry0 * Math.min(1.25, open), id = uid("e"), lx = (o.look?.[0] ?? 0), ly = (o.look?.[1] ?? 0), ir = es * (al ? 1.6 : 2.05) * (1 - 0.18 * fear) * (0.55 + 0.45 * wf), ix = x + lx * rx * 0.42, iy = y + ly * ry * 0.3 + (al ? -0.45 : 0.25 + 0.55 * Math.max(fear, o.whiteTop ?? 0));
  const shape = al ? `M${f(x - rx)},${f(y + 0.2)} Q${f(x - rx * 0.3)},${f(y - ry * 1.25)} ${f(x + rx)},${f(y - 0.3)} Q${f(x + rx * 0.2)},${f(y + ry * 1.05)} ${f(x - rx)},${f(y + 0.2)} Z` : `M${f(x - rx)},${f(y)} C${f(x - rx)},${f(y - ry * 1.32)} ${f(x + rx)},${f(y - ry * 1.32)} ${f(x + rx)},${f(y)} C${f(x + rx)},${f(y + ry * 1.3)} ${f(x - rx)},${f(y + ry * 1.3)} ${f(x - rx)},${f(y)} Z`;
  let s = `<clipPath id="${id}"><path d="${shape}"/></clipPath><path d="${shape}" fill="${o.whites ? o.whites[side < 0 ? 0 : 1] : al ? "#eeeaf4" : "#fdf9f3"}"/><g clip-path="url(#${id})">`;
  s += `<circle cx="${f(ix)}" cy="${f(iy)}" r="${f(ir)}" fill="${ch.iris}"/><circle cx="${f(ix)}" cy="${f(iy + ir * 0.1)}" r="${f(ir * 0.55)}" fill="#1a0f12"/><circle cx="${f(ix + ir * 0.38)}" cy="${f(iy - ir * 0.4)}" r="${f(ir * (al ? 0.2 : 0.3))}" fill="#fff"/>` + (al ? "" : `<circle cx="${f(ix - ir * 0.35)}" cy="${f(iy + ir * 0.4)}" r="${f(ir * 0.13)}" fill="#fff" opacity="0.75"/>`);
  // Mary: heavy lids half down over the iris (skin, a lid line), white showing UNDER the iris
  if (al) s += `<path d="M${f(x - rx * 1.3)},${f(y - ry * 2)} L${f(x + rx * 1.3)},${f(y - ry * 2)} L${f(x + rx * 1.3)},${f(y - ry * 0.2)} Q${f(x)},${f(y - ry * 0.62)} ${f(x - rx * 1.3)},${f(y - ry * 0.05)} Z" fill="${ch.skin}"/>` + L(`M${f(x - rx * 1.1)},${f(y - ry * 0.08)} Q${f(x)},${f(y - ry * 0.66)} ${f(x + rx * 1.1)},${f(y - ry * 0.24)}`, S.hlw * 1.1, INK);
  s += `<path d="M${f(x - rx * 1.2)},${f(y - ry * 1.6)} L${f(x + rx * 1.2)},${f(y - ry * 1.6)} L${f(x + rx * 1.2)},${f(y - ry * 0.55)} Q${f(x)},${f(y - ry * 0.95)} ${f(x - rx * 1.2)},${f(y - ry * 0.55)} Z" fill="#7a5a5a" opacity="${al ? 0 : 0.14 * (1 - 0.7 * fear)}"/></g>`;
  // upper lid line (thicker), a lash flick at the outer corner, a soft lower lid
  const top = al ? `M${f(x - rx)},${f(y + 0.2)} Q${f(x - rx * 0.3)},${f(y - ry * 1.25)} ${f(x + rx)},${f(y - 0.3)}` : `M${f(x - rx * 1.02)},${f(y + 0.2)} C${f(x - rx)},${f(y - ry * 1.34)} ${f(x + rx)},${f(y - ry * 1.34)} ${f(x + rx * 1.02)},${f(y + 0.2)}`;
  s += L(top, lw * 1.5, INK) + L(`M${f(x + side * rx * 0.98)},${f(y - (al ? 0.4 : 0.6))} l${f(side * 0.95)},${f(-0.75)}`, lw * 1.1, INK);
  return s;
}
// hl: the hairline [phi deg, y, dr] from the left ear over the forehead to the right ear (face-relative angles)
function capPath(hl, Rr, th, sn, top = -16, vol = 1.2) {
  const F = sn >= 0 ? 1 : -1, a = Math.abs(sn), E2 = Rr + vol;
  const line = hl.map(([phi, y, dr = 0.8]) => { const p = phi * D2R + th, v = Math.cos(p), x = (Rr + dr) * Math.sin(p); return v < -0.25 ? [Math.sign(x || 1) * E2, Math.min(y, -1)] : [clamp(x, -E2, E2), y]; });
  const sil = [];
  for (let i = 0; i <= 8; i++) { const al = Math.PI - i / 8 * Math.PI; sil.push([E2 * Math.cos(al), -2 - (-2 - top) * Math.sin(al)]); }
  const backB = [-F * (E2 - 0.4), 1 + 5 * a];
  const pts = [...(a > 0.2 ? (F > 0 ? [backB] : []) : []), ...sil, ...(a > 0.2 && F < 0 ? [backB] : []), ...line.reverse()];
  return smooth(pts);
}
function hairOf(ch, th, sn, cs, o, t, layer) {
  // layer "back" (behind the head) | "front" (over the face edge); sw = sway in head units
  const sw = (o.sway ?? Math.sin(t * 1.7 + (ch.style === "zoe" ? 1.3 : 0)) * 0.6), Rr = ch.rx ?? 11.4, st = ch.style, hc = ch.hair, back = cs < -0.15;
  const q = Rr / (st === "mom" ? 11 : 11.4), gq = (x) => `<g transform="scale(${f(q)},1)">${x}</g>`;   // hard-coded masses follow the v5 head width
  const X = (phi, r = Rr + 0.8) => r * Math.sin(phi * D2R + th), V = (phi) => Math.cos(phi * D2R + th);
  let s = "";
  if (st === "mia") {
    if (layer === "back") {
      // chestnut bob to the shoulders: one mass behind the head, ends flicked, swaying
      const bx = -sn * (3.4 + 4.2 * sn * sn), F = sn >= 0 ? 1 : -1, tuck = (pts) => pts.map(([x, y]) => [bx + (x * F > 0 && y > -6 ? x * (1 - 0.72 * Math.abs(sn)) : x), y]);
      s += hp(smooth(tuck([[-13.2, -6], [-11.6, -12], [-6.6, -15], [0, -15.6], [6.6, -15], [11.6, -12], [13.2, -6], [13.4, 3], [12.6 + sw, 10.6], [14.6 + sw * 1.3, 14.4], [10.4 + sw, 15.8], [6, 13.4], [-6, 13.4], [-10.4 + sw, 15.8], [-14.6 + sw * 1.3, 14.4], [-12.6 + sw, 10.6], [-13.4, 3]])), hc, false);
      s += L(`M${f(bx - 9)},14 Q${f(bx - 11 + sw)},6 ${f(bx - 12)},-2 M${f(bx + 8.6)},14.4 Q${f(bx + 11 + sw)},6 ${f(bx + 12.2)},-2`, S.hlw * 0.8, ch.hairS, `opacity="0.7"`);
      return gq(s);
    }
    if (back) return gq(hp(smooth([[-13.2, -6], [-11.6, -12], [-6.6, -15], [0, -15.6], [6.6, -15], [11.6, -12], [13.2, -6], [13.4, 3], [12.6 + sw, 10.6], [14.6 + sw * 1.3, 14.4], [10.4 + sw, 15.8], [0, 14.2], [-10.4 + sw, 15.8], [-14.6 + sw * 1.3, 14.4], [-12.6 + sw, 10.6], [-13.4, 3]]), hc, false) + L(`M-7,-12.4 Q-1,-14.6 6,-12.8 M-9,-2 Q-10,6 -11,13 M-4,-6 Q-5,4 -5.4,13.6 M1,-7 Q1.4,4 1.6,13.8 M6,-5 Q7,4 8,13.6 M10,-1 Q11,7 12,13`, S.hlw * 0.9, ch.hairHi, `opacity="0.65"`) + L(`M-10,-6 Q0,-10 10,-6`, S.hlw * 2.2, ch.hairHi, `opacity="0.35"`));
    // cap with a side part (on the face's own left) and a fringe swept across to the other temple
    const part = X(-28, Rr), vis = (p) => V(p) > -0.12 && V(p) < 0.5;   // v5: no sliver lock on the far side, no stripe over the ear in profile
    s += hp(capPath([[-100, -2], [-78, -5.4], [-50, -9], [-28, -11], [-12, -9.4], [10, -7.4], [38, -6.2], [62, -4.8], [86, -0.6], [100, -3]], Rr, th, sn, -15.4, 1.1), hc);
    s += L(`M${f(part)},-13.8 Q${f(X(0))},-12.2 ${f(X(40))},-8.6 M${f(X(-56))},-11.8 Q${f(X(-30))},-13 ${f(part)},-13.4`, S.hlw * 0.9, ch.hairHi, `opacity="0.85"`);
    // side locks: the near-side lock tucked behind the ear (ear shows), the far lock falls along the cheek
    if (vis(-96) && o.locks !== 0) s += hp(smooth([[X(-98), -4], [X(-90, Rr + 1.4), 4], [X(-94, Rr + 2.2) + sw * 0.5, 12.6], [X(-100, Rr + 1) + sw * 0.4, 13.6], [X(-104, Rr + 0.4), 4]], true), hc);
    if (vis(96) && o.locks !== 0) s += hp(smooth([[X(98), -4], [X(86, Rr + 0.6), 3], [X(84, Rr + 1) + sw * 0.5, 12], [X(92, Rr + 2) + sw * 0.5, 13.6], [X(104, Rr + 1.4), 4]], true), hc);
    // the yellow star clip above the part
    if (V(-34) > 0.1) { const cx = X(-34, Rr + 0.6), cy = -11.4, r1 = 1.5 * (0.5 + 0.5 * V(-34)); s += `<path d="${Array.from({ length: 10 }, (_, i) => { const a = i * 36 * D2R - Math.PI / 2, r = i % 2 ? r1 * 0.45 : r1; return `${i ? "L" : "M"}${f(cx + r * Math.cos(a))},${f(cy + r * Math.sin(a))}`; }).join(" ")} Z" fill="#f2c64a" stroke="${INK}" stroke-width="${f(S.hlw * 0.6)}" stroke-linejoin="round"/>`; }
    return s;
  }
  if (st === "zoe") {
    // two round curly puffs high on the sides, a soft hairline, edges as bumps (never spikes)
    const puff = (phi, r, y) => { const x = X(phi, Rr + 3.2) * 1.02, vis = V(phi); const pts = Array.from({ length: 14 }, (_, i) => { const a = i / 14 * TAU, rr = r * (1 + 0.07 * Math.sin(i * 2.7 + phi)); return [x + Math.cos(a) * rr * (0.75 + 0.25 * Math.abs(vis)) + sw * 0.3, y + Math.sin(a) * rr]; }); return { vis, svg: hp(smooth(pts), hc, false) + L(`M${f(x - r * 0.4)},${f(y - r * 0.5)} q${f(r * 0.3)},${f(-r * 0.25)} ${f(r * 0.6)},${f(r * 0.05)} M${f(x - r * 0.1)},${f(y + r * 0.15)} q${f(r * 0.3)},${f(-r * 0.2)} ${f(r * 0.55)},${f(r * 0.1)}`, S.hlw, ch.hairHi, `opacity="0.8"`) }; };
    const pL = puff(-62, 6.2, -12.5), pR = puff(62, 6.2, -12.5);
    if (layer === "back") return gq((pL.vis < 0.2 ? pL.svg : "") + (pR.vis < 0.2 ? pR.svg : "") + hp(smooth([[-12.6, -4], [-12.6, -12], [0, -15.6], [12.6, -12], [12.6, -4], [11, 2], [0, 3], [-11, 2]]), hc, false));
    if (back) return gq(pL.svg + pR.svg + hp(smooth([[-12.6, -2], [-12, -12], [0, -15], [12, -12], [12.6, -2], [10.6, 6], [0, 7.4], [-10.6, 6]]), hc, false));
    return (pL.vis >= 0.2 ? pL.svg : "") + (pR.vis >= 0.2 ? pR.svg : "") + hp(capPath([[-98, -1, 0.4], [-84, -1.4, 0.2], [-62, -7.2], [-30, -10], [0, -10.7], [30, -10], [62, -7.2], [84, -1.4, 0.2], [98, -1, 0.4]], Rr, th, sn, -15.2, 1.0), hc, false) + L(`M${f(X(-30))},-12.6 Q${f(X(0))},-13.8 ${f(X(30))},-12.6 M${f(X(-44))},-10.6 q${f(1.2 * cs)},-0.9 ${f(2.4 * cs)},0 M${f(X(22))},-11.4 q${f(1.2 * cs)},-0.9 ${f(2.4 * cs)},0`, S.hlw, ch.hairHi, `opacity="0.7"`);
  }
  if (st === "mom") {
    if (layer === "back") { const bx = -sn * 7.4 - 6.4 * (1 - Math.abs(sn)); return gq(hp(smooth([[bx - 4.8, 7.6], [bx - 3.6, 3.4], [bx + 0.4, 2.4], [bx + 4.4, 3.8], [bx + 5, 8.4], [bx + 1, 11.2], [bx - 3.4, 10.6]]), ch.hairS, false) + hp(smooth([[-12.6, -2], [-11.6, -11.8], [-6.4, -15.8], [0, -16.6], [6.4, -15.8], [11.6, -11.8], [12.6, -2], [11.6, 5], [0, 6], [-11.6, 5]]), hc, false)); }
    if (back) return gq(hp(smooth([[-12.6, -4], [-11.6, -14.4], [0, -16], [11.6, -14.4], [12.6, -4], [11, 8], [0, 10], [-11, 8]]), hc, false) + hp(smooth([[-4, 6], [0, 3], [4.6, 6], [4.4, 12], [0, 14], [-4.4, 12]]), ch.hairS, false));
    const wisp = (sd) => V(sd * 80) > 0.05 ? hp(`M${f(X(sd * 66))},-8 Q${f(X(sd * 92, Rr + 1.5))},-2 ${f(X(sd * 88, Rr + 0.9))},${f(4.6 + sw * 0.4)} Q${f(X(sd * 82, Rr + 0.2))},-1 ${f(X(sd * 72, Rr - 0.6))},-6.4 Z`, hc) : "";
    return hp(capPath([[-100, 2, 0.6], [-88, 0, 0.6], [-72, -7.6], [-36, -10.8], [-8, -12.8], [8, -11.4], [40, -10.6], [72, -7.6], [88, 0, 0.6], [100, 2, 0.6]], Rr, th, sn, -16.4), hc) + wisp(-1) + wisp(1) + L(`M${f(X(-8))},-12.4 Q${f(X(30))},-13 ${f(X(66))},-9.4 M${f(X(-14))},-12.6 Q${f(X(-46))},-12.4 ${f(X(-74))},-8`, S.hlw * 0.9, ch.hairHi, `opacity="0.8"`);
  }
  // MARY (MARY-V7 A8): wet, flat on the skull, hanging plumb to the waist. Back mass (layer "back") + two front curtains
  // (layer "front", over the face) meeting at a centre part; o.veil [screenLeft, screenRight] 0..1 (0.1 clear, 0.95 that
  // half of the face gone); o.vsg = the figure's screen mirror (fig passes it). Below y 6 every point turns back by
  // o.hang deg (= minus the head's tilt) about (10.6 s, 6), so the hair hangs straight down while the head tips;
  // the tips sway +-0.6 x (y / 69). A head turn shifts the part with X(0) (the face edge follows the face's own slide).
  const hang = (o.hang ?? 0) * D2R, ca = Math.cos(hang), sa = Math.sin(hang), vs = o.vsg ?? 1, shF = (y) => sn * 4.4 * clamp((y + 3) / 14);
  const P8 = (sd, x, y, dx) => { x += dx + 0.6 * Math.max(0, y) / 69 * Math.sin(1.7 * t + sd); if (y <= 6) return [x, y]; const cx = 10.6 * sd; return [cx + (x - cx) * ca - (y - 6) * sa, 6 + (x - cx) * sa + (y - 6) * ca]; };
  if (layer === "back") {
    const bx = -sn * 2.4, pts = [[-11.6, -4], [-10.4, -12.4], [-5.6, -15], [0, -15.4], [5.6, -15], [10.4, -12.4], [11.6, -4], [11.8, 20], [10.6, 46], [6, 58], [0, 54], [-6, 58], [-10.6, 46], [-11.8, 20]];
    return hp(smooth(pts.map(([x, y]) => { if (x === 0 && y > 6) { const A = P8(1, x, y, bx), B = P8(-1, x, y, bx); return [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; } return P8(x > 0 ? 1 : -1, x, y, bx); })), hc, false);
  }
  if (back) return hp(smooth([[-12.6, -6], [-11.2, -13.4], [-6.2, -16.6], [0, -17.2], [6.2, -16.6], [11.2, -13.4], [12.6, -6], [12.8 + sw, 10], [13.4 + sw * 1.4, 26], [10.4 + sw, 36], [5, 33], [0, 38 + sw], [-5, 33], [-10.4 + sw, 36], [-13.4 + sw * 1.4, 26], [-12.8 + sw, 10]]), hc, false);
  let s2 = "";
  for (const sd of [-1, 1]) {
    const vl = clamp((o.veil ?? [0.1, 0.1])[sd * vs < 0 ? 0 : 1]), xi = lerp(7.4, 0.6, vl), part = X(0);
    const Q = (x, y) => { const u = clamp(Math.abs(x) / 10.6); return P8(sd, sd * x, y, lerp(part, shF(y), u)); };
    const outer = [[1.0, -14.4], [8.2, -12], [10.6, -4], [10.9, 6], [10.6, 24], [9.8, 46], [9.2, 69]].map(([x, y]) => Q(x, y));
    const ends = [[7.9, 50], [6.8, 61], [5.6, 46], [4.6, 52]].map(([x, y]) => Q(x, y));
    const inner = [[4.6, 52], [3.4, 30], [0.9 * xi, 15], [0.95 * xi, 9], [xi, 0.8], [0.55 * xi, -7], [0.4, -13.6]].map(([x, y]) => Q(x, y));
    const d = smooth(outer, false) + ends.map(([x, y]) => ` L${f(x)},${f(y)}`).join("") + smooth(inner, false).replace(/^M[^ ]+/, "") + " Z";
    s2 += hp(d, hc, false);
    const sl = (pts) => smooth(pts.map(([x, y]) => Q(x - 1.2, y)), false);   // two sheen lines 1.2 inside the outer edge
    s2 += L(sl([[8.2, -11.4], [10.0, -6], [10.4, 1]]) + " " + sl([[10.9, 10], [10.6, 24], [10.0, 40]]), S.hlw * 0.7, ch.hairHi, `opacity="0.55"`);
  }
  return s2;
}
// the skull + face outline in head units (shared by headSvg and the jaw shadow on the neck)
function facePts(ch, o = {}) {
  const th = (o.th ?? 0) * D2R, sn = Math.sin(th), Rr = ch.rx ?? 11.4, chin = ch.chin ?? 11, a = Math.abs(sn), F = sn >= 0 ? 1 : -1;
  const sh = (y) => sn * 4.4 * clamp((y + 3) / 14);
  const jd = o.mouth === "terror" ? 0.75 : 0, pf = 1 + 0.06 * (o.puff ?? 0), hu = ch.style !== "mary";
  const half = ch.adult ? [[Rr * 0.7, -11.4], [Rr, -4.8], [Rr * 0.95 * pf, 1.6], [Rr * 0.72 * pf, 7 + jd * 0.5], [Rr * 0.36, chin - 1.1 + jd]] : hu ? [[Rr * 0.7, -11.4], [Rr, -4.8], [Rr * 0.97 * pf, 1.4], [Rr * 0.77 * pf, 6.8 + jd * 0.5], [Rr * 0.4, chin - 1.15 + jd]] : [[Rr * 0.74, -11.4], [Rr, -4.5], [Rr * 0.93 * pf, 2.6], [Rr * 0.66 * pf, 8.4 + jd * 0.5], [Rr * 0.32, chin - 0.9 + jd]];   // Mary (MARY-V7 A3): wide cheekbones, hollow cheeks, a long narrow chin
  const pts = [[0, -13 - (hu ? 0 : 0.6)], ...half, [0, chin + jd], ...half.map(([x, y]) => [-x, y]).reverse()]
    .map(([x, y]) => [x + sh(y) - (x * F < 0 ? F * a * 0.9 * clamp((-y + 2) / 12) : 0) - (x * F > 0 ? F * a * 1.1 * clamp((y + 2) / 8) : 0), y]);
  return { pts, hd: smooth(pts) };
}
export function headSvg(ch, o = {}, t = 0) {
  const th = (o.th ?? 0) * D2R, sn = Math.sin(th), cs = Math.cos(th), Rr = ch.rx ?? 11.4, chin = ch.chin ?? 11, back = cs < -0.15, a = Math.abs(sn), F = sn >= 0 ? 1 : -1;
  let s = o.hairBack === 0 ? "" : hairOf(ch, th, sn, cs, o, t, "back");   // fig draws Mary's back hair itself, behind the body
  // ears (behind the head unless turned toward us)
  const ear = (side) => { if (ch.style === "mary") return null; const phi = side * 92 * D2R + th, x = (Rr - 0.4) * Math.sin(phi), v = Math.cos(phi); if (v < -0.55) return null; const g = Math.sign(x || side), w = 1.2 + 0.9 * Math.abs(Math.sin(phi)); const e = hp(`M${f(x - g * 0.4)},-3 C${f(x + g * w * 1.5)},-4 ${f(x + g * w * 1.7)},3.4 ${f(x - g * 0.1)},3.6 Q${f(x - g * 0.7)},0.3 ${f(x - g * 0.4)},-3 Z`, ch.skin) + L(`M${f(x + g * 0.2)},-1.8 Q${f(x + g * w * 0.9)},0 ${f(x + g * 0.2)},2`, S.hlw * 0.6, ch.skinS); return { x, v, svg: ch.style !== "mary" ? `<g transform="translate(0,1.5)">${e}</g>` : e }; };
  const eL = ear(-1), eR = ear(1);
  if (eL && Math.abs(eL.x) > Rr - 2.2) s += eL.svg; if (eR && Math.abs(eR.x) > Rr - 2.2) s += eR.svg;
  // the skull + face outline: round back, the lower face slides toward the turn
  const sh = (y) => sn * 4.4 * clamp((y + 3) / 14);
  const hu = ch.style !== "mary";   // v5: the three humans get a softer skull (full cheeks, a small rounded chin) and a modelled face
  const { pts, hd } = facePts(ch, o);
  s += hp(hd, ch.skin);
  const fcId = uid("fc");
  if (hu && !back) { const fc = fcId, sdn = S.ldx ? -Math.sign(S.ldx) : -F, hd2 = smooth(pts.map(([x, y]) => [x - sdn * 1.7, y - 0.7]));
    s += `<clipPath id="${fc}"><path d="${hd}"/></clipPath><path d="${hd} ${hd2}" fill-rule="evenodd" fill="${ch.skinS}" opacity="0.6" clip-path="url(#${fc})"/>`; }
  if (o.under) { const ui = uid("ul"), uc = uid("uc"); s += `<defs><radialGradient id="${ui}" cx="0.5" cy="0.85" r="0.6"><stop offset="0" stop-color="${o.under.col ?? "#f0b890"}" stop-opacity="${op(o.under.a ?? 0.35)}"/><stop offset="0.6" stop-color="${o.under.col ?? "#f0b890"}" stop-opacity="${op((o.under.a ?? 0.35) * 0.5)}"/><stop offset="1" stop-color="${o.under.col ?? "#f0b890"}" stop-opacity="0"/></radialGradient><clipPath id="${uc}"><path d="${hd}"/></clipPath></defs><g clip-path="url(#${uc})">${E(sh(8), 9, Rr * 1.1, 9, `url(#${ui})`)}</g>`; }
  if (back) return s + hairOf(ch, th, sn, cs, o, t, "front");
  if (ch.style === "mary") {   // MARY-V7 A4: flat shade, ySkinS only: a crescent on the shade side, one cheek hollow per side
    const sdn = S.ldx ? -Math.sign(S.ldx) : -F, hd2 = smooth(pts.map(([x, y]) => [x - sdn * 2.2, y - 0.7]));
    s += `<clipPath id="${fcId}"><path d="${hd}"/></clipPath><g clip-path="url(#${fcId})"><path d="${hd} ${hd2}" fill-rule="evenodd" fill="${ch.skinS}" opacity="0.8"/>`;
    for (const sd of [-1, 1]) { const ax = sd * 7.4 + sh(3), ay = 3, bx = sd * 4.2 + sh(10.5), by = 10.5, dl = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / dl * 0.8, ny = (bx - ax) / dl * 0.8;
      s += `<path d="M${f(ax + nx)},${f(ay + ny)} L${f(bx)},${f(by)} L${f(ax - nx)},${f(ay - ny)} Z" fill="${ch.skinS}" opacity="0.55"/>`; }
    s += `</g>`; }
  if (eL && Math.abs(eL.x) <= Rr - 2.2) s += eL.svg; if (eR && Math.abs(eR.x) <= Rr - 2.2) s += eR.svg;
  // profile nose bump on the outline
  const nx = (Rr - 0.2) * sn + sh(3);
  if (a > 0.55) s += hp(`M${f(nx - F * 0.6)},0.2 Q${f(nx + F * 1.4 * a)},3 ${f(nx + F * 0.9 * a)},4.4 Q${f(nx)},5.4 ${f(nx - F * 0.8)},5`, ch.skin);
  // cheeks, freckles
  const fy = 0.8, ex = (side) => { const phi = side * 28 * D2R + th; return { x: 9.4 * Math.sin(phi) + sh(fy), v: Math.cos(phi) }; };
  const blg = 0;
  for (const sd of [-1, 1]) { const e = ex(sd); if (e.v < 0.3) continue; if ((ch.blush ?? 1) > 0) s += hu ? E(e.x + sd * 1.5 * e.v, 4.6, 2.2 * e.v, 1.35, "#f0788a", `opacity="${op(0.42 * (ch.blush ?? 1) * (1 - 0.5 * clamp(o.fear || 0)))}" clip-path="url(#${fcId})"`) : E(e.x + sd * 0.6, 5, 2.4 * e.v, 1.5, "#f08f7a", `opacity="${op(0.32 * (ch.blush ?? 1) * (1 - 0.5 * clamp(o.fear || 0)))}"`);
    if (ch.freckles) [[-1.2, 3.8], [0.2, 3.3], [1.4, 3.9], [-0.4, 4.7], [0.9, 4.8], [-1.6, 4.9]].forEach(([u, v]) => { s += `<circle cx="${f(e.x + sd * 0.4 + u * e.v)}" cy="${v}" r="0.3" fill="#b9775a" opacity="0.7"/>`; }); }
  // eyes (the far one narrows and hides behind the nose bridge)
  const eyes = [];
  for (const sd of [-1, 1]) { const e = ex(sd); if (e.v < 0.28 || (a > 0.82 && sd * F > 0)) continue; s += eyeSvg(ch, e.x, fy, e.v, o, sd); eyes.push(e.x); }
  // brows: fear lifts the inner ends; Mary's are straight and level (the stare)
  const fear = o.fear || 0, by = (hu ? -3.7 : -4.6) - fear * 1.2 - (o.brow || 0);
  if (ch.style !== "mary") for (const sd of [-1, 1]) { const e = ex(sd); if (e.v < 0.28 || (a > 0.82 && sd * F > 0)) continue; const w = 2.9 * (0.4 + 0.6 * e.v), inner = e.x - sd * w, outer = e.x + sd * w * 1.05;
    s += ch.style === "mary" ? L(`M${f(inner)},${f(by + 0.2)} Q${f(e.x)},${f(by - 0.7)} ${f(outer)},${f(by + 0.5)}`, S.hlw * 1.3, ch.hairS) : L(`M${f(inner)},${f(by + 0.4 - fear * 2.2)} Q${f(e.x - sd * fear * 0.6)},${f(by - 1.1 - fear * 0.6)} ${f(outer)},${f(by + 0.7 + fear * 0.4)}`, S.hlw * (1.5 + 0.4 * fear), mix(ch.hairS, INK, 0.5)); }
  // nose (front / 3/4): a small soft hook
  if (a <= 0.55 && hu) { const x = 8.6 * sn + sh(3.6); s += L(`M${f(x + F * 0.5)},1 L${f(x + F * 0.9)},3.9 Q${f(x + F * 0.6)},4.7 ${f(x - F * 0.5)},4.5`, S.hlw * 1.1, mix(ch.skinS, INK, 0.45)); }
  else if (a <= 0.55) { const x = 10.6 * sn + sh(3.6); s += L(`M${f(x - F * 0.2)},1.6 Q${f(x + F * 1.2)},3.6 ${f(x - F * 0.2)},4.4`, S.hlw * 0.9, ch.skinS); }
  // tears (Mary, the bad reflection): dark-red tracks from the lower lid down the cheek, a drop at the end
  if (ch.style === "mary") { const tr = clamp(o.tear ?? 1); if (tr > 0) for (const sd of [-1, 1]) { const e = ex(sd); if (e.v < 0.3 || (a > 0.82 && sd * F > 0)) continue;   // MARY-V7 A7: two straight tracks, square ends, no drop
    const y1 = 2.5 + (chin - 2 - 2.5) * tr * (sd * (o.vsg ?? 1) > 0 ? 0.72 : 1); s += `<path d="M${f(e.x)},2.5 L${f(e.x + sh(y1) - sh(2.5))},${f(y1)}" stroke="${C.yTear}" stroke-width="0.7" fill="none" stroke-linecap="butt"/>`; } }
  else if (o.tear > 0) for (const sd of [-1, 1]) { const e = ex(sd); if (e.v < 0.3 || (a > 0.82 && sd * F > 0)) continue; const x = e.x - sd * 1.5 * e.v, y0 = fy + 1.4, len = (chin - 1.5 - y0) * clamp(o.tear) * (sd < 0 ? 1 : 0.72), tw = 0.6 * Math.max(0.5, Rr / 11.4);
    if (len < 0.3) continue;
    s += L(`M${f(x)},${f(y0)} C${f(x - sd * 0.4)},${f(y0 + len * 0.3)} ${f(x + sd * 0.5)},${f(y0 + len * 0.65)} ${f(x + sd * 0.1)},${f(y0 + len)}`, tw, C.yTear, `opacity="0.95"`) + `<circle cx="${f(x + sd * 0.1)}" cy="${f(y0 + len + tw * 0.35)}" r="${f(tw * 0.85)}" fill="${C.yTear}"/>`; }
  // mouth
  const mx = (10.2 - 4.4 * a * a) * sn + sh(7), my = 7, mw = 2.3 * (0.55 + 0.45 * cs), m = o.mouth ?? (o.talk > 0.1 ? "talk" : (o.fear > 0.6 ? "o" : (o.smile > 0.4 ? "smile" : "line"))), lipC = ch.style === "mary" ? C.yLip : "#8a4a44";
  if (ch.style === "mary") { const g = clamp(o.grin ?? 0), hw = (3.4 + 2.0 * g) * (0.55 + 0.45 * cs), my2 = 7.9, mx2 = (10.2 - 4.4 * a * a) * sn + sh(my2);   // MARY-V7 A6: one slit for every mouth value
    s += L(`M${f(mx2 - hw)},${f(my2 - 1.7 * g)} Q${f(mx2)},${f(my2 + 1.7 * g)} ${f(mx2 + hw)},${f(my2 - 1.7 * g)}`, S.hlw * 2.2, C.yMouth); }
  else if (m === "o" || m === "terror") { const T = m === "terror", hw = (T ? 1.85 : 1.33) * (0.45 + 0.55 * cs), hh = T ? 1.45 : 0.92, cy = my + (T ? 1.3 : 0.8), cd = 0.42;
    s += `<path d="M${f(mx - hw)},${f(cy + cd)} C${f(mx - hw * 0.9)},${f(cy - hh * 1.3)} ${f(mx + hw * 0.9)},${f(cy - hh * 1.3)} ${f(mx + hw)},${f(cy + cd)} C${f(mx + hw * 0.85)},${f(cy + hh * 1.22)} ${f(mx - hw * 0.85)},${f(cy + hh * 1.22)} ${f(mx - hw)},${f(cy + cd)} Z" fill="#3a1622" stroke="${INK}" stroke-width="${f(S.hlw * 0.8)}"/>` + L(`M${f(mx - hw * 0.62)},${f(cy - hh * 0.55)} Q${f(mx)},${f(cy - hh * 0.85)} ${f(mx + hw * 0.62)},${f(cy - hh * 0.55)}`, S.hlw * 1.3, "#efe6de", `opacity="0.75"`); }
  else if (m === "talk") { const oo = clamp(o.talk ?? 0.6), hw = mw * 0.55, hh = 0.35 + 0.55 * oo; s += E(mx, my + 0.4 + hh * 0.5, hw, hh, "#4a1c26", `stroke="${INK}" stroke-width="${f(S.hlw * 0.7)}"`); }
  else if (m === "grin") s += `<path d="M${f(mx - mw * 1.2)},${f(my - 0.4)} Q${f(mx)},${f(my + 0.4)} ${f(mx + mw * 1.2)},${f(my - 0.4)} Q${f(mx + mw * 0.7)},${f(my + 3)} ${f(mx)},${f(my + 3.1)} Q${f(mx - mw * 0.7)},${f(my + 3)} ${f(mx - mw * 1.2)},${f(my - 0.4)} Z" fill="#6e2c34" stroke="${INK}" stroke-width="${f(S.hlw * 0.7)}"/><path d="M${f(mx - mw * 1.0)},${f(my)} Q${f(mx)},${f(my + 0.9)} ${f(mx + mw * 1.0)},${f(my)} L${f(mx + mw * 0.85)},${f(my + 1)} Q${f(mx)},${f(my + 1.6)} ${f(mx - mw * 0.85)},${f(my + 1)} Z" fill="#fbf4ec"/>`;
  else if (m === "press") s += L(`M${f(mx - mw * 0.8)},${f(my + 0.3)} Q${f(mx)},${f(my - 0.2)} ${f(mx + mw * 0.8)},${f(my + 0.3)}`, S.hlw * 1.3, lipC) + L(`M${f(mx - mw * 0.9)},${f(my + 0.1)} l-0.4,-0.2 M${f(mx + mw * 0.9)},${f(my + 0.1)} l0.4,-0.2`, S.hlw * 0.8, ch.skinS);
  else if (m === "smile") s += L(`M${f(mx - mw)},${f(my - 0.3)} Q${f(mx)},${f(my + 1.8 * (o.smile || 0.6))} ${f(mx + mw)},${f(my - 0.3)}`, S.hlw * 1.2, lipC);
  else if (ch.style === "mary") s += L(`M${f(mx - mw * 0.72)},${f(my + 0.9)} Q${f(mx)},${f(my + 1.1)} ${f(mx + mw * 0.72)},${f(my + 0.9)}`, S.hlw * 1.5, lipC);
  else s += L(`M${f(mx - mw * 0.8)},${f(my + 0.15)} Q${f(mx)},${f(my + 0.8)} ${f(mx + mw * 0.8)},${f(my + 0.15)}`, S.hlw * 1.2, lipC);
  if (ch.adult && ["line", "smile", "press"].includes(m)) { const dy = m === "smile" ? 0.9 * (o.smile || 0.6) : m === "press" ? 0 : 0.35; s += `<path d="M${f(mx - mw * 0.62)},${f(my + 0.25 + dy * 0.45)} Q${f(mx)},${f(my + 0.5 + dy)} ${f(mx + mw * 0.62)},${f(my + 0.25 + dy * 0.45)} Q${f(mx)},${f(my + 1.75 + dy)} ${f(mx - mw * 0.62)},${f(my + 0.25 + dy * 0.45)} Z" fill="#7a2f3c"/>`; }
  s += hairOf(ch, th, sn, cs, o, t, "front");
  // round glasses (Zoe): big lenses (a reflection fits in each), a glare arc, the bridge over the nose
  if (ch.glasses && o.glasses !== 0) {
    const lens = [];
    for (const sd of [-1, 1]) { const e = ex(sd); if (e.v < 0.2 || (a > 0.85 && sd * F > 0)) continue; lens.push({ x: e.x, rx: 4.3 * (0.35 + 0.65 * e.v), ry: 4.3 }); }
    for (const l of lens) { if (o.lensContent) s += o.lensContent(l); else s += E(l.x, fy, l.rx, l.ry, "#cfe2f2", `opacity="0.18"`); s += L(`M${f(l.x - l.rx * 0.55)},${f(fy - l.ry * 0.6)} Q${f(l.x - l.rx * 0.1)},${f(fy - l.ry * 0.9)} ${f(l.x + l.rx * 0.3)},${f(fy - l.ry * 0.8)}`, S.hlw * 0.9, "#ffffff", `opacity="0.55"`); }
    for (const l of lens) s += E(l.x, fy, l.rx, l.ry, "none", `stroke="${INK}" stroke-width="${f(S.hlw * 2.6)}"`) + E(l.x, fy, l.rx, l.ry, "none", `stroke="${C.zFrame}" stroke-width="${f(S.hlw * 1.4)}"`);
    if (lens.length === 2) s += L(`M${f(lens[0].x + lens[0].rx)},${f(fy - 0.6)} Q${f((lens[0].x + lens[1].x) / 2)},${f(fy - 1.8)} ${f(lens[1].x - lens[1].rx)},${f(fy - 0.6)}`, S.hlw * 1.4, C.zFrame);
    const ar = lens.find((l) => true); if (ar && a < 0.82) { const l = F > 0 ? lens[0] : lens[lens.length - 1]; s += L(`M${f(l.x - F * l.rx)},${f(fy - 0.4)} L${f(-F * (Rr - 0.6) + sh(0))},-0.6`, S.hlw * 1.4, C.zFrame); }
  }
  return s;
}

// ---------------------------------------------------------------- arms and legs
function ik(a, b, l1, l2, side = 1) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(Math.hypot(dx, dy), l1 + l2 - 0.01), u = (d * d + l1 * l1 - l2 * l2) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - u * u)), dl = Math.hypot(dx, dy) || 1;
  const ex = a[0] + dx / dl * u - dy / dl * h * side, ey = a[1] + dy / dl * u + dx / dl * h * side;
  return [ex, ey, a[0] + dx / dl * d, a[1] + dy / dl * d];
}
// the elbow (Sol r1 FIX 3/23/31): o.el = an explicit elbow (local cm); o.side +-1 forces one IK side; with neither,
// the elbow bends DOWN and OUT (the IK solution with the lower elbow, outward breaking near ties; o.out = outward sign)
function elbowIK(sh, wr0, P, o) {
  if (o.el) { const d = Math.hypot(wr0[0] - o.el[0], wr0[1] - o.el[1]) || 1, l = Math.min(d, P.fo); return [o.el[0], o.el[1], o.el[0] + (wr0[0] - o.el[0]) / d * l, o.el[1] + (wr0[1] - o.el[1]) / d * l]; }
  if (o.side === 1 || o.side === -1) return ik(sh, wr0, P.up, P.fo, o.side);
  const A = ik(sh, wr0, P.up, P.fo, 1), B = ik(sh, wr0, P.up, P.fo, -1), sc = (q) => q[1] + 0.35 * (q[0] - sh[0]) * (o.out ?? -1);
  return sc(A) >= sc(B) ? A : B;
}
// one arm: upper sleeve (stroke) + limbs.attachedArm forearm and simple hand, in px (inside the figure's scale(1/k))
function armSvg(sh, wr0, P, k, o) {
  const [ex, ey, wx, wy] = elbowIK(sh, wr0, P, o), sc = P.palm * k / 176, sp = (p) => ({ x: p[0] * k, y: p[1] * k });
  const el = sp([ex, ey]), wr = sp([wx, wy]), shp = sp(sh), w = 196 * Math.max(0.15, sc), ang = Math.atan2(wr.x - el.x, -(wr.y - el.y)) * 180 / Math.PI, Lf = Math.hypot(wr.x - el.x, wr.y - el.y);
  const pz = o.pose === "hold" ? "grip" : o.pose || "open", r = o.ol, fore = attachedArm({ root: { x: 0, y: Lf }, hand: { x: 0, y: 0 }, scale: sc, sleeve: o.sleeve, skin: o.skin, pose: pz, look: "simple", mitt: ["grip", "point", "pinch"].includes(pz) });
  const g = `<g transform="translate(${f(wr.x)},${f(wr.y)}) rotate(${f(ang)}) scale(${o.mir ? -1 : 1},1)">${fore}</g>`;
  const up = `M${f(shp.x)},${f(shp.y)} L${f(el.x)},${f(el.y)}`;
  let s = `<g filter="url(#bm-ol${r})">` + L(up, w, o.sleeve) + g + L(up, w - 0.5, o.sleeve) + L(`M${f(lerp(shp.x, el.x, 0.25))},${f(lerp(shp.y, el.y, 0.25))} L${f(lerp(shp.x, el.x, 0.85))},${f(lerp(shp.y, el.y, 0.85))}`, w * 0.18, mix(o.sleeve, "#ffffff", 0.12), `opacity="0.45"`) + "</g>";
  if (o.lace) s += L(`M${f(wr.x - Math.cos(ang * D2R) * w * 0.4)},${f(wr.y - Math.sin(ang * D2R) * w * 0.4)} L${f(wr.x + Math.cos(ang * D2R) * w * 0.4)},${f(wr.y + Math.sin(ang * D2R) * w * 0.4)}`, w * 0.16, C.yLace, `stroke-dasharray="${f(w * 0.1)} ${f(w * 0.04)}" transform="translate(${f(Math.sin(ang * D2R) * w * 0.12)},${f(-Math.cos(ang * D2R) * w * 0.12)})"`);
  const tip = { x: wr.x + Math.sin(ang * D2R) * 280 * sc, y: wr.y - Math.cos(ang * D2R) * 280 * sc };
  return { svg: s, wrist: wr, tip, el };
}
// a tapered limb as one silhouette: all ink first, then all fill (no inner lines)
function limb(pts, ws, fill, lw, shadeCol, flatEnd = false) {   // flatEnd: a square hem at the last point (trouser leg), no round knob
  const seg = (i, grow) => { const [x0, y0] = pts[i], l = Math.hypot(pts[i + 1][0] - x0, pts[i + 1][1] - y0) || 1, last = flatEnd && i === pts.length - 2, ex = last ? grow / l : 0, x1 = pts[i + 1][0] + (pts[i + 1][0] - x0) * ex, y1 = pts[i + 1][1] + (pts[i + 1][1] - y0) * ex, w0 = ws[i] / 2 + grow, w1 = ws[i + 1] / 2 + grow, nx = -(y1 - y0) / l, ny = (x1 - x0) / l;
    return `<path d="M${f(x0 + nx * w0)},${f(y0 + ny * w0)} L${f(x1 + nx * w1)},${f(y1 + ny * w1)} L${f(x1 - nx * w1)},${f(y1 - ny * w1)} L${f(x0 - nx * w0)},${f(y0 - ny * w0)} Z"/>` + (last ? "" : `<circle cx="${f(x1)}" cy="${f(y1)}" r="${f(w1)}"/>`) + (i === 0 ? `<circle cx="${f(x0)}" cy="${f(y0)}" r="${f(w0)}"/>` : ""); };
  let ink = "", fl = "";
  for (let i = 0; i < pts.length - 1; i++) { ink += seg(i, lw); fl += seg(i, 0); }
  let s = `<g fill="${INK}">${ink}</g><g fill="${fill}">${fl}</g>`;
  if (shadeCol) { const [x0, y0] = pts[0], [x1, y1] = pts[pts.length - 1]; s += L(`M${f(x0 + ws[0] * 0.28)},${f(y0)} L${f(x1 + ws[ws.length - 1] * 0.25)},${f(y1)}`, ws[0] * 0.22, shadeCol, `opacity="0.5"`); }
  return s;
}
const sockF = (x, y, P, col, side, a, lw) => {   // a foot in a sock: front view rounded, side view a long foot
  const l = P.foot * lerp(0.42, 1, a), h = P.ankle * 1.5;
  return `<path d="M${f(x - P.ankle)},${f(y - h)} L${f(x + P.ankle)},${f(y - h)} L${f(x + P.ankle * 0.9 + l * 0.55 * a)},${f(y - h * 0.35)} Q${f(x + P.ankle + l * 0.7 * a + 1)},${f(y)} ${f(x + l * 0.62 * a + P.ankle * 0.6)},${f(y)} L${f(x - P.ankle * 1.1 - l * 0.1)},${f(y)} Q${f(x - P.ankle * 1.3)},${f(y - h * 0.3)} ${f(x - P.ankle)},${f(y - h)} Z" fill="${col}" stroke="${INK}" stroke-width="${f(lw)}" stroke-linejoin="round"/>`;
};

// ---------------------------------------------------------------- the head / neck / shirt join (Sol r1 FIX 1, 2 Dec 2026)
// ONE construction for fig() and headAt(), in head units (head centre 0,0, chin at +ch.chin): H = crown to chin, W = skull
// width. Sol's numbers as fractions of H and W for front / 3/4 / profile, blended by the turn (u: 0 front, 0.5 = the 3/4 at
// 40 deg, 1 = profile at 80 deg). The neck runs up BEHIND the jaw (the head hides its top), the shirt hides its base, one
// 0.03H shadow under the jaw; the head pivots at pv = the neck axis behind the jaw, so a tilt or nod never opens a gap.
const B3 = (fr, q, pr, u) => u <= 0.5 ? lerp(fr, q, u / 0.5) : lerp(q, pr, (u - 0.5) / 0.5);
export function neckGeo(ch, thDeg = 0, bodyU = null) {
  const chin = ch.chin ?? 11, Hh = (ch.style === "mary" ? 13.6 : 13) + chin, Wh = 2 * (ch.rx ?? 11.4);
  const th = thDeg * D2R, sn = Math.sin(th), cs = Math.cos(th), F = sn >= 0 ? 1 : -1, back = cs < -0.15;
  const u = back ? 0 : clamp(Math.atan2(Math.abs(sn), Math.abs(cs)) / D2R / 80), b = clamp(bodyU ?? u);
  // head side (Sol r2 FIX 1: 0.05H hidden behind the jaw, 0.08H exposed, 0.28W wide): front 0.32W at the jaw; 3/4 neck centre 0.08H from the chin toward the visible
  // ear; profile axis 0.18H behind the chin, throat from 0.11H behind it, the nape up behind the ear and hair
  const hide = B3(0.05, 0.05, 0.05, u) * Hh, chinX = back ? 0 : 4.4 * sn, axT = chinX - F * B3(0, 0.08, 0.18, u) * Hh, wT = B3(0.32, 0.30, 0.31, u) * Wh;
  const thr = chinX - F * 0.11 * Hh, tF = [lerp(axT + F * wT / 2, thr, clamp((u - 0.5) / 0.5)), chin - hide], tB = [axT - F * wT / 2 * (1 + 0.3 * u), chin - hide - B3(0, 0.12, 0.22, u) * Hh];
  // body side: visible chin -> neckline centre, waist / base widths, the neckline (near half, far half, depth), shoulder drops
  const vis = (back ? 0.06 : B3(0.08, 0.08, 0.075, b)) * Hh, wW = B3(0.28, 0.25, 0.29, b) * Wh, wB = B3(0.41, 0.37, 0.36, b) * Wh;
  const nearH = B3(0.235, 0.235, 0.30, b) * Wh, farH = B3(0.235, 0.153, 0, b) * Wh, stern = B3(0, 0.05, 0.15, b) * Wh, dep = (back ? 0.015 : B3(0.035, 0.032, 0.045, b)) * Hh;
  return { Hh, Wh, F, u, b, back, chin, hide, pv: [axT, chin - hide], tF, tB, vis, wW, wB, tiltAx: B3(0, 5, 10, b), nearH, farH, stern, dep, drop: [B3(13, 14, 15, b), B3(13, 10, 15, b)], shade: 0.03 * Hh };
}
// the neck: tF / tB (head space, mapped by HT into the drawing), base = the axis point at the neckline centre's height;
// s = drawing units per head unit; o { lw, skin, skinS, face (head outline path, head units), headTf (head units -> drawing) }
function neckSvg(g, HT, base, s, o) {
  const tF = HT(g.tF), tB = HT(g.tB), tm = [(tF[0] + tB[0]) / 2, (tF[1] + tB[1]) / 2], dx = tm[0] - base[0], dy = tm[1] - base[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, nx = -uy * g.F, ny = ux * g.F;
  const lv = Math.max(l * 0.4, l - g.hide * s), ext = 0.14 * g.Hh * s, P = (d, w) => [base[0] + ux * d + nx * w * s / 2, base[1] + uy * d + ny * w * s / 2];
  const side = (sd, top) => [P(-ext, sd * g.wB * 1.08), P(0, sd * g.wB), P(lv * 0.3, sd * lerp(g.wB, g.wW, 0.6)), P(lv * 0.62, sd * g.wW), top];
  const dF = smooth(side(1, tF), false), dB = smooth(side(-1, tB).reverse(), false), fill = `${dF} L${dB.slice(1)} Z`, id = uid("nk");
  let r = `<path d="${fill}" fill="${o.skin}"/>`;
  if (o.face) r += `<clipPath id="${id}"><path d="${fill}"/></clipPath><g clip-path="url(#${id})"><g transform="${o.headTf} translate(0,${f(g.shade)})"><path d="${o.face}" fill="${o.skinS}" opacity="0.75"/></g></g>`;
  return `<g class="neck">${r}${L(dF, o.lw, INK)}${L(dB, o.lw, INK)}</g>`;
}
// the shirt's top in any units: neckline ends (near nE, far fE), centre c (the sternum), shoulder caps, collar points.
// x0 = the neck axis at the base, y0 = the neckline centre's height, s = units per head unit, shX = [near, far] cap x
function neckline(g, x0, y0, s, shX) {
  const cX = x0 + g.stern * s, nE = [cX - g.nearH * s, y0 - g.dep * s], r = g.farH / g.nearH, fE = [cX + g.farH * s, y0 - g.dep * s * clamp(r * 1.5)];
  const capN = [Math.min(shX[0], nE[0] - 0.6 * s), 0], capF = [Math.max(shX[1], fE[0] + 0.6 * s), 0];
  capN[1] = nE[1] + Math.tan(g.drop[0] * D2R) * Math.abs(capN[0] - nE[0]); capF[1] = fE[1] + Math.tan(g.drop[1] * D2R) * Math.abs(capF[0] - fE[0]);
  const plk = [cX, y0 + 4.0 * s], ptN = [nE[0] - 2.8 * s, nE[1] + 4.6 * s], ptF = [cX + r * (cX - ptN[0]), ptN[1] + (fE[1] - nE[1])];
  return { c: [cX, y0], nE, fE, r, capN, capF, plk, ptN, ptF };
}

// ---------------------------------------------------------------- the walk rig (Sol r1 FIX 5 / 6 / 24, 2 Dec 2026)
// fig({ ..., walk: { gait, t, steps, lead, gap, dz, root, arms, tune } }) -> legs, feet, bob, lean, arm swing, travel.
// Lengths are fractions of L = hip to floor (Sol's unit); Sol's px numbers given at one L are converted (bob 18 px at
// L = 420 -> 0.043L). Per foot: contact (BALL first; the ball is the lock point, fixed in floor coordinates until toe
// off), heel settles over `settle`, heel rises about the ball for `heelUp` before toe off, swing (clearance `clear`
// at the pass). Pelvis: constant speed step / (T/2) with a 0.3 s ease-in from the first toe off and out after the last
// contact; it settles over the mid of the feet. Times in s, angles in deg. dir -1 = backward (backpedal).
// Sol r2 (2 Dec 2026): run FIX 4 = 0.28 s between contacts, the ball pinned 0.15 s, 0.13 s of flight with both soles 20-30 px
// up for ~0.08 s (liftPow: the swing lift is sin^p, so the foot leaves and arrives steeply), 14 px pelvis excursion (0.033L
// at L 420, lowest mid-stance), the back elbow 22 deg behind the 13 deg torso line at the plant; quiet FIX 5 = 72 px steps,
// 15 px clearance, 6 px bob; shut FIX 7 = heel release 0.14 s into double support; back FIX 16 = 15 px clearance, the hip
// moves 12 px over the new stance foot at turn 0.55 (lat 0.059 x cos-projection). Shots override per shot via walk.tune.
export const GAITS = {
  run:   { T: 0.56, step: 0.62, ahead: 0.18, stance: 0.15, heelUp: 0.07, settle: 0.05, land: 6, push: 30, bob: 0.033, bobPh: 0.075, lean: 13, clear: 0.13, liftPow: 0.6, arm: [28, -35], elbow: 90, armLean: 0, armRoot: 0.45, armIn: [30, 76], hand: "grip", width: 0, lat: 0, yaw: 0, chin: 0 },
  quiet: { T: 0.80, step: 0.23, stance: 0.52, heelUp: 0.06, settle: 0.10, land: 10, push: 15, bob: 0.02, bobPh: 0.04, lean: 5, clear: 0.048, arm: [8, -8], elbow: 12, width: 0, lat: 0, yaw: 0, chin: 0 },
  shut:  { T: 1.42, step: 0.27, stance: 0.95, heelUp: 0.10, settle: 0.10, land: 10, push: 15, bob: 0.016, bobPh: 0.08, lean: 4, clear: 0.055, arm: [5, -5], elbow: 10, width: 0.22, lat: 0.023, yaw: 3, chin: 6 },
  back:  { T: 1.20, step: 0.25, stance: 0.80, heelUp: 0.05, settle: 0.10, land: 12, push: 10, bob: 0.019, bobPh: 0.05, lean: 0, clear: 0.047, arm: [4, -4], elbow: 10, width: 0, lat: 0.059, yaw: 0, chin: 0, dir: -1, steps: 2 },
};
const sstep = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, sInt = (u) => { u = clamp(u); return u * u * u - u * u * u * u / 2; };
// the gait at time t (s) for hip-to-floor L (any unit): contacts at j * T/2 (j even = foot A, odd = B); the first foot to
// lift is B, landing at T/2 (so t = T/2 - (T - stance) is the first toe off; before it the figure stands, A ahead)
export function gaitAt(name, t, L, o = {}) {
  const G = { ...(GAITS[name] ?? GAITS.quiet), ...(o.tune ?? {}) }, half = G.T / 2, sw = G.T - G.stance, dir = G.dir ?? 1, step = G.step * L, v = step / half;
  const n = o.steps ?? G.steps ?? Infinity, tl = half - sw, rin = Math.min(0.3, half), rout = 0.3, tn = n * half, fin = Number.isFinite(n);
  const Fr = (x, x0, r) => x <= x0 ? 0 : x < x0 + r ? r * sInt((x - x0) / r) : r * 0.5 + (x - x0 - r);
  const X = (x) => dir * v * (Fr(x, tl, rin) - (fin ? Fr(x, tn, rout) : 0)), sp = clamp(sstep((t - tl) / rin) * (fin ? 1 - sstep((t - tn) / rout) : 1));
  const bo = 0.11 * L, ahead = G.ahead != null ? dir * G.ahead * L : dir * step / 2 + bo;   // ball ahead of the pelvis at contact
  const P = (j) => j <= 0 ? X(0) + ahead - (j < 0 ? dir * step : 0) : (j === n && o.gap != null ? P(j - 1) + dir * o.gap * L : X(j * half) + ahead);
  const rest = fin ? (P(n) + P(n - 1)) / 2 - bo : 0, sw0 = 0.03 * L, soft = (x) => { const a = dir * x, r = dir * rest; return dir * (a < r - sw0 ? a : r - sw0 * Math.exp(-(a - r + sw0) / sw0)); };   // Sol r2: the pelvis eases INTO its rest over the ankles, never past it and back
  const Xt = fin && t > tn ? lerp(soft(X(t)), rest, sstep((t - tn) / 0.45)) : fin ? soft(X(t)) : X(t);
  const foot = (p) => {
    let jc = Math.floor(t / half); if ((((jc % 2) + 2) % 2) !== p) jc -= 1; if (fin) while (jc > n) jc -= 2; jc = Math.max(jc, p ? -1 : 0);   // before the start: A on P(0), B on P(-1)
    const jn = jc + 2, tc = jc * half, ts = jn * half - sw, moving = !fin || jn <= n;
    if (moving && t >= ts) {   // swing: ball eased from plant to plant, lifted on a sine (peak at the pass), pitch push -> land
      const u = (t - ts) / sw, e = sstep(u);
      return { x: lerp(P(jc), P(jn), e), lift: G.clear * L * Math.pow(Math.sin(Math.PI * u), G.liftPow ?? 1), pitch: lerp(G.push, G.land, sstep(u * 1.4)), planted: false, scale: 1 + 0.05 * sstep((u - 0.5) / 0.5), u };
    }
    let pitch = 0, scale = 1;
    if (jc >= 1 && t - tc < G.settle) { const q = sstep((t - tc) / G.settle); pitch = G.land * (1 - q); scale = 1 + 0.05 * (1 - q); }   // ball first, the heel settles
    if (moving && t > ts - G.heelUp) pitch = Math.max(pitch, G.push * sstep((t - ts + G.heelUp) / G.heelUp));   // the heel rises about the locked ball
    return { x: P(jc), lift: 0, pitch, planted: true, scale, u: 0 };
  };
  const th = (q) => (q * (G.arm[0] - G.arm[1]) / 2 + (G.arm[0] + G.arm[1]) / 2) * sp, cy = Math.cos(TAU * t / G.T);
  return { x: Xt, sp, bob: G.bob * L / 2 * Math.cos(TAU * (t - G.bobPh) / half) * sp, lat: G.lat * L / 2 * Math.cos(TAU * (t / G.T - 0.3)) * sp, yaw: G.yaw * Math.sin(TAU * t / G.T) * sp,
    lean: G.lean * sp, chin: G.chin, feet: [foot(0), foot(1)], arm: [th(-cy), th(cy)], elbow: G.elbow, width: G.width * L, G };
}
// a foot in a sock (Sol r1 FIX 5 / 6), drawn in the figure's local cm through pj (lat, fw, y) -> local:
//   side  rounded heel and toe, fl = 0.24L heel to toe, the ball (lock point) 0.72 from the heel; a planted foot keeps
//         its toes flat while the heel lifts about the ball
//   front a short rounded wedge from a tapered ankle: 0.132L ankle to toe, 0.12L across the toes (58 x 53 px at
//         L = 440), the big-toe side longer, ONE shallow toe arc at 0.9 of ankle-to-toe, toes out 6 deg; heel up 15 deg -> 75 % long; o.scale
//         (+5 % as the advancing foot nears contact)
//   back  the heel cup; the sole shows as the heel lifts
const SIDEF = [[-0.6, 0], [-0.7, -0.04], [-0.74, -0.13], [-0.71, -0.25], [-0.63, -0.36], [-0.61, -0.56], [-0.35, -0.56], [-0.31, -0.37], [-0.13, -0.26], [0.09, -0.18], [0.23, -0.13], [0.3, -0.06], [0.27, 0], [0, 0]];
function footSvg(o) {
  const { ball, fl, L: Lc, lat, pj, col, lw } = o, p = o.pitch * D2R, c = Math.cos(p), sn = Math.sin(p), R2 = ([x, y], keep) => keep && x > 0 ? [x, y] : [x * c - y * sn, x * sn + y * c];
  const at = (q, keep = o.planted) => { const r = R2(q, keep); return pj(lat, ball[0] + r[0] * fl, ball[1] + r[1] * fl); }, st = `stroke="${INK}" stroke-width="${f(lw)}" stroke-linejoin="round"`;
  if (o.view === "side") return `<path d="${smooth(SIDEF.map((q) => at(q)), true, 0.45)}" fill="${col}" ${st}/>`;
  const A = at([-0.47, -0.28], false), sc = o.scale ?? 1, wa = o.ankle * 1.9 * sc;
  if (o.view === "back") {
    let s = "";
    if (o.pitch > 2) { const hb = at([-0.68, 0.02], false), bl = pj(lat, ball[0], ball[1]), w = 0.05 * Lc * sc; s += `<path d="M${f(hb[0] - w)},${f(hb[1])} Q${f(hb[0])},${f(hb[1] + w * 0.8)} ${f(hb[0] + w)},${f(hb[1])} L${f(bl[0] + w * 1.15)},${f(bl[1])} Q${f(bl[0])},${f(bl[1] - w * 0.9)} ${f(bl[0] - w * 1.15)},${f(bl[1])} Z" fill="${mix(col, "#000000", 0.2)}" ${st}/>`; }
    const hb = at([-0.68, 0], false), w = 0.043 * Lc * sc;
    return s + `<path d="M${f(A[0] - wa / 2)},${f(A[1] - 0.02 * Lc)} L${f(A[0] + wa / 2)},${f(A[1] - 0.02 * Lc)} Q${f(hb[0] + w * 1.05)},${f(hb[1] - w * 0.6)} ${f(hb[0] + w * 0.7)},${f(hb[1] - w * 0.1)} Q${f(hb[0])},${f(hb[1] + w * 0.25)} ${f(hb[0] - w * 0.7)},${f(hb[1] - w * 0.1)} Q${f(hb[0] - w * 1.05)},${f(hb[1] - w * 0.6)} ${f(A[0] - wa / 2)},${f(A[1] - 0.02 * Lc)} Z" fill="${col}" ${st}/>`;
  }
  const lf = 0.132 * Lc * (1 - 0.25 * clamp(o.pitch / 15)) * sc, wf = 0.12 * Lc * sc, to = 6 * D2R, sd = o.sd ?? 1, d = [sd * Math.sin(to), Math.cos(to)], u = [d[1], -d[0]], inner = -sd;
  const Q = (uu, vv) => [A[0] + u[0] * uu + d[0] * vv, A[1] + u[1] * uu + d[1] * vv], tip = (uu) => lf * (0.97 - 0.12 * (uu / (wf / 2)) ** 2 + 0.06 * clamp(uu * inner / (wf / 2)));
  const pts = [Q(-wa * 0.34, -0.02 * Lc), Q(-wa * 0.36, 0.3 * lf), Q(-lerp(wa, wf, 0.55) / 2, 0.56 * lf), Q(-wf / 2, 0.8 * lf)];   // Sol r2 FIX 8: the ankle tapers into the foot
  for (let i = -2; i <= 2; i++) { const uu = i / 2.5 * wf / 2; pts.push(Q(uu, tip(uu))); }
  pts.push(Q(wf / 2, 0.8 * lf), Q(lerp(wa, wf, 0.55) / 2, 0.56 * lf), Q(wa * 0.36, 0.3 * lf), Q(wa * 0.34, -0.02 * Lc));
  const a0 = Q(-0.34 * wf, 0.9 * tip(-0.34 * wf) - 0.03 * lf), a1 = Q(0.34 * wf, 0.9 * tip(0.34 * wf) - 0.03 * lf), am = Q(0, 0.9 * tip(0)), sh0 = Q(-sd * wf * 0.34, 0.7 * lf), sh1 = Q(-sd * wa * 0.3, 0.12 * lf);
  return `<path d="${smooth(pts, true, 0.4)}" fill="${col}" ${st}/>` + L(`M${f(sh1[0])},${f(sh1[1])} L${f(sh0[0])},${f(sh0[1])}`, wf * 0.16, mix(col, INK, 0.12), `opacity="0.35"`) + L(`M${f(a0[0])},${f(a0[1])} Q${f(am[0])},${f(am[1])} ${f(a1[0])},${f(a1[1])}`, lw * 0.8, mix(col, INK, 0.35));
}

// ---------------------------------------------------------------- the figure
export function fig(st = {}, t = 0) {
  const ch = CH[st.who ?? "mia"], P = ch.P, k = st.k ?? 4.4, Lcm = P.Hh * (P === KID ? 0.52 : 0.49) - 2;   // L = hip to floor (cm)
  const W8 = st.walk ? gaitAt(st.walk.gait ?? "quiet", st.walk.t ?? 0, Lcm, st.walk) : null;
  const s0 = clamp((st.turn ?? 0.5) + (W8 ? W8.yaw / 90 * Math.sign(st.turn ?? 0.5) : 0), -1, 1), sg = s0 < 0 ? -1 : 1, a = Math.abs(s0), back = st.view === "back";
  const a0 = clamp(Math.abs(st.turn ?? 0.5)), sPh = Math.sin(a0 * Math.PI / 2), cPh = Math.cos(a0 * Math.PI / 2), vsg = back ? -1 : 1, dz = st.walk?.dz ?? 0.3;   // walk projection (from the turn WITHOUT the gait's yaw, so feet stay locked): forward -> x * sin, depth -> y * cos * dz
  if (W8) W8.latX = W8.lat * (st.walk.lead === "F" ? 1 : -1) * cPh;   // the pelvis shifts over the stance foot (front / back views)
  const lwPx = clamp(0.9 + 0.11 * k, 1.5, 4), r = lwPx < 2.6 ? 1 : lwPx < 3.6 ? 1.5 : lwPx < 5 ? 2 : 3;
  S = { lw: lwPx / k, hlw: lwPx / k / P.hs, hpx: k * P.hs, lg: null, hg: null };
  const id = uid("f"), seed = (st.seed ?? (st.who === "zoe" ? 7 : st.who === "mary" ? 13 : st.who === "mom" ? 21 : 3));
  const br = st.breath ?? (ch.still ? 0 : 0.5 + 0.5 * Math.sin(t * TAU / 3.4 + seed)), breathY = -br * 0.7;
  const headC = -(P.Hh - 13 * P.hs), chinY = headC + (ch.chin ?? 11) * P.hs, collar = chinY + 4.4, shY = collar + 2.2 + breathY * 0.6, waY = shY + P.Hh * 0.16, hiY = -P.Hh * (ch.P === KID ? 0.52 : 0.49);
  const lean = (st.lean ?? (W8 ? W8.lean * sPh : 0)) * D2R, piv = [0, hiY];
  const rot = (p) => { const dx = p[0] - piv[0], dy = p[1] - piv[1]; return [piv[0] + dx * Math.cos(lean) - dy * Math.sin(lean), piv[1] + dx * Math.sin(lean) + dy * Math.cos(lean)]; };
  // torso key views (facing right): near side = -x
  const K3 = (fr, q, sd) => a <= 0.5 ? lerp(fr, q, a / 0.5) : lerp(q, sd, (a - 0.5) / 0.5);
  const wsh = st.weight ?? (ch.dress || ch.still ? 0 : st.who === "zoe" ? -0.45 : 0.45), hipX = wsh * 1.6;
  const shN = K3(-P.shW, -P.shW * 0.96, -P.shW * 0.42), shF = K3(P.shW, P.shW * 0.7, P.shW * 0.46), neckX = K3(0, 1.8, 2.8);
  const aH = W8 ? a0 : a, K3H = (fr, q, sd) => aH <= 0.5 ? lerp(fr, q, aH / 0.5) : lerp(q, sd, (aH - 0.5) / 0.5);   // Sol r2 FIX 6: the gait's yaw turns the shoulders only, against the hips
  const waN = K3H(-P.waW, -P.waW * 0.98, -P.waW * 0.66), waF = K3H(P.waW, P.waW * 0.78, P.waW * 0.66), hiN = K3H(-P.hiW, -P.hiW, -P.hiW * 0.7) + hipX, hiF = K3H(P.hiW, P.hiW * 0.8, P.hiW * 0.66) + hipX;
  // lights: body + head gradients in local units
  let defsS = "";
  if (st.lt) { const d = st.lt.dir, dl = Math.hypot(d[0], d[1]) || 1, dx = d[0] / dl * sg, dy = d[1] / dl, cy = (headC + 0) / 2, Lh = P.Hh * 0.45, g1 = lgrad(dx * Lh, cy + dy * Lh, -dx * Lh, cy - dy * Lh, st.lt.col ?? C.warm, st.lt.a ?? 0.45, st.lt.sh ?? 0.35), g2 = lgrad(dx * 13, dy * 13, -dx * 13, -dy * 13, st.lt.col ?? C.warm, (st.lt.a ?? 0.45) * 0.9, (st.lt.sh ?? 0.35) * 0.9); defsS = g1.def + g2.def; S.lg = g1.id; S.hg = g2.id; S.ldx = dx; }
  let s = `<defs>${defsS}</defs>`;
  const dressHem = 0;
  // the head / neck / shirt join (neckGeo, Sol r1 FIX 1): the head pivots at pv (the neck axis behind the jaw); the
  // neckline sits 0.10H under the chin (front) and the shoulders drop 13 deg from it to the sleeve caps
  const hturn = clamp(s0 * sg + (st.hturn ?? 0) * sg, -1, 1), tilt = (st.tilt ?? 0) * sg + (W8 ? W8.chin * sPh : 0), nod = (st.nod ?? 0) + (W8 ? W8.chin / 6 * 0.6 * cPh : 0);
  const ho = { ...st, th: st.th ?? (back ? 180 : hturn * 80), sway: st.sway };
  const NG = neckGeo(ch, ho.th, back ? 0 : a), hsc = P.hs, hAng = tilt + lean / D2R * 0.6;
  if (ch.style === "mary") Object.assign(ho, { hang: -hAng, vsg: sg, hairBack: 0 });   // MARY-V7 D7: her hair hangs plumb (hairOf), drawn behind the body
  const pv = rot([neckX + (st.headX ?? 0) + lerp(0, 1.4, a) + NG.pv[0] * hsc, headC + nod + breathY * 0.3 + NG.pv[1] * hsc]);
  const HT = (p) => { const x = (p[0] - NG.pv[0]) * hsc, y = (p[1] - NG.pv[1]) * hsc, c = Math.cos(hAng * D2R), q = Math.sin(hAng * D2R); return [pv[0] + x * c - y * q, pv[1] + x * q + y * c]; };
  const nlY = chinY + NG.vis * hsc + breathY * 0.6, bX = neckX + lerp(0, 1.4, a) + NG.pv[0] * hsc - Math.tan(NG.tiltAx * D2R) * (nlY - headC - NG.pv[1] * hsc);
  const NL = neckline(NG, bX, nlY, hsc, [shN + 2.2, shF - 2.2]), shYN = NL.capN[1] + 0.4, shYF = NL.capF[1] + 0.4;
  // arms (wrists in local cm, before lean; defaults hang at the sides)
  // the shoulder joint sits one sleeve half-width inside the torso edge, so the sleeve cap lies over the bodice's
  // shoulder (no bodice sliver outside it, no round cap below the shoulder line; Sol FIX 3: ~12 px overlap at H = 210)
  const ji = P.palm * 0.557 - 0.2, bDrop = back ? 0.12 * NG.Hh * hsc : 0, shNp = rot([shN + ji, shYN + ji + bDrop]), shFp = rot([shF - ji, shYF + ji + bDrop]);   // Sol r2 FIX 1: the back view's sleeve caps sit 0.12H lower, under a 12 deg yoke (below)
  const leadS = st.walk?.lead === "F" ? 1 : -1;   // the side of gait leg A (the first to plant)
  const swing = (sd, shp) => { if (!W8 || st.walk.arms === false || (sd < 0 ? st.wN : st.wF)) return null;   // walk: the arm swings opposite its leg
    // armIn [near, far] deg (run): the forearms swing in across the body, the far one behind the torso (foreshortened)
    // armRoot (run): in a side view both shoulders hang from the torso's mid-depth (the rig's profile spreads them front /
    // back, so the near arm crossed the chest and both hands read as reaching forward)
    if (W8.G.armRoot != null) shp = rot([lerp(sd < 0 ? shN + ji : shF - ji, lerp(shN, shF, W8.G.armRoot) + sd * 0.5, sPh), (sd < 0 ? shYN : shYF) + ji]);
    const th = W8.arm[sd === leadS ? 0 : 1] * D2R + lean * (W8.G.armLean ?? 1), e = th + W8.elbow * D2R, pj = (fw, y) => [fw * sPh, y + fw * cPh * dz * vsg];
    const u = pj(Math.sin(th) * P.up, Math.cos(th) * P.up), el = [shp[0] + u[0], shp[1] + u[1]], ci = Math.cos((W8.G.armIn?.[sd < 0 ? 0 : 1] ?? 0) * D2R), w = pj(Math.sin(e) * P.fo * ci, Math.cos(e) * P.fo); return { sh: shp, el, wr: [el[0] + w[0], el[1] + w[1]] }; };
  const swN = swing(-1, shNp), swF = swing(1, shFp);
  const hang = (sd) => { const shY = sd < 0 ? shYN : shYF; return ch.dress ? [sd < 0 ? shN + ji - 1.2 - a * 2 : shF - ji + 1.2 + a, shY + ji + P.up + P.fo - 1.2] : [sd < 0 ? shN + ji - 1.6 + a * 3.2 - wsh * 0.8 : shF - ji + 1.6 * (1 - a) + a * 2.4 - wsh * 0.8, shY + ji + P.up + P.fo - 0.35 - (sd * wsh > 0 ? 0.5 : 0.1)]; };
  const armO = (sd) => ({ sleeve: ch.top, skin: ch.skin, ol: r, lace: ch.lace ?? ch.dress, pose: (sd < 0 ? st.hN : st.hF) ?? (W8 && !(sd < 0 ? st.wN : st.wF) ? W8.G.hand : undefined), bar: sd < 0 ? st.barN : st.barF, side: sd < 0 ? st.eN : st.eF, out: sd < 0 ? -1 : 1, el: sd < 0 ? (st.elN ?? swN?.el) : (st.elF ?? swF?.el), mir: sd > 0 ? !back : back });
  const armN = armSvg(swN?.sh ?? shNp, st.wN ?? swN?.wr ?? hang(-1), P, k, armO(-1)), armF = armSvg(swF?.sh ?? shFp, st.wF ?? swF?.wr ?? hang(1), P, k, armO(1));
  const inPx = (x) => `<g transform="scale(${f(1 / k)})">${x}</g>`;
  if (!back && a > 0.15) s += inPx(armF.svg);
  // head placement (computed early: Mary's hair hangs behind the body)
  const hc = HT([0, 0]), headTf = `translate(${f(pv[0])},${f(pv[1])}) rotate(${f(hAng)}) scale(${hsc}) translate(${f(-NG.pv[0])},${f(-NG.pv[1])})`;
  const headG = (inner) => `<g transform="${headTf}">${inner}</g>`;
  if (ch.style === "mary" && !back) s += headG(hairOf(ch, hturn * 80 * D2R, Math.sin(hturn * 80 * D2R), Math.cos(hturn * 80 * D2R), ho, t, "back"));
  // legs
  const legs = st.legs ?? (W8 ? "walk" : ch.dress ? "dress" : "stand");
  if (legs === "walk" && W8) {
    // gait legs: each foot's ball is locked in floor coordinates; the leg is solved in the body's side plane (fw forward,
    // y up) with the knee forward, then projected: x = lateral + fw * sin, y = y + fw * cos * dz (back view: -dz)
    // leg = 1.012 x hip-to-ankle standing: a soft stance knee (the stand rig's 2-bone lengths would crouch it 40 deg)
    const hipL = (sd) => sd < 0 ? lerp(hiN, hiF, 0.28) : lerp(hiN, hiF, 0.72), hy = hiY + 2, fl = 0.24 * Lcm, hem = 0.027 * Lcm, lt = (Lcm - 0.3 * fl) * 1.012, l1 = lt * 0.51, l2 = lt * 0.49;
    const pj = (lat, fw, y) => [lat + fw * sPh, y + fw * cPh * dz * vsg];
    const LG = [-1, 1].map((sd) => {
      const ft = W8.feet[sd === leadS ? 0 : 1], hl = hipL(sd), lat = (W8.width ? sd * W8.width / 2 * cPh + (hiN + hiF) / 2 * (1 - cPh) : hl) - W8.latX;
      const fw = ft.x - W8.x, yb = -W8.bob - ft.lift, p = ft.pitch * D2R, R2 = ([x, y]) => [x * Math.cos(p) - y * Math.sin(p), x * Math.sin(p) + y * Math.cos(p)];
      const an = R2([-0.47 * fl, -0.28 * fl]), ank = [fw + an[0], yb + an[1]];
      const A = ik([0, hy], ank, l1, l2, 1), B = ik([0, hy], ank, l1, l2, -1), K = A[0] >= B[0] ? A : B;   // knee forward
      const kx = K[0] - ank[0] * clamp((K[1] - hy) / ((ank[1] - hy) || 1));   // how far the knee bends forward of the hip-ankle line
      return { sd, ft, lat, hl, fw, yb, p, ank, kn: [K[0], K[1]], ko: (W8.G.kneeOut ?? 0) * Math.max(0, kx), depth: fw * cPh * vsg + (sd < 0 ? 1 : 0) * sPh * 30 };
    });
    for (const g of LG) {   // the floor shadow under each sole, moving with the foot's floor projection, fading as it lifts
      const fade = clamp(1 - g.ft.lift / (0.09 * Lcm)), c = pj(g.lat, g.fw - 0.22 * fl * Math.cos(g.p), -W8.bob);
      if (sPh <= 0.72 && !back) { const a0 = pj(g.lat, g.fw - 0.47 * fl, -W8.bob - 0.28 * fl); c[0] = a0[0]; c[1] = a0[1] + 0.132 * Lcm * 0.97 - 0.4 * (W8.G.shY ?? 0.0167) * Lcm; }   // front view (Sol r2 FIX 8): the shadow sits under the toe line, 60 % of it showing below the sole
      const rx = Math.max(P.ankle * 1.6, fl * 0.5 * sPh + 0.07 * Lcm * cPh) * (0.7 + 0.3 * fade);   // Sol r2: a lifted sole keeps a faint, smaller shadow on the floor, so the clearance reads
      s += contact(c[0], c[1], rx, 0.9 * (0.55 + 0.45 * fade), ((W8.G.shY ?? 0.0167) * Lcm) / rx);
    }
    for (const g of LG.slice().sort((u, v) => u.depth - v.depth)) {
      const H = pj(g.hl, 0, hy), Kp = pj(lerp(g.hl, g.lat, 0.5) + g.sd * g.ko, g.kn[0], g.kn[1]), Ap = pj(g.lat, g.ank[0], g.ank[1]);   // ko (tune kneeOut, Sol r2 FIX 6/7): a front / back view shows the swing knee bend on screen, outward
      s += footSvg({ view: sPh > 0.72 ? "side" : back ? "back" : "front", ball: [g.fw, g.yb], pitch: g.ft.pitch, planted: g.ft.planted, fl, L: Lcm, lat: g.lat, sd: g.sd, pj, scale: g.ft.scale, col: ch.sock, lw: S.lw, ankle: P.ankle });
      const sx = Ap[0] - Kp[0], sy = Ap[1] - Kp[1], sl = Math.hypot(sx, sy) || 1, hx = sPh > 0.72 ? 0 : hem, He = [Ap[0] + sx / sl * hx, Ap[1] + sy / sl * hx];   // front / back: the hem over the top of the foot by 0.027L
      s += limb([H, Kp, He], [P.thigh * 2, P.thigh * 1.45, P.ankle * 2.4], g.sd > 0 ? mix(ch.pants, "#000000", 0.12) : ch.pants, S.lw, null, true);
      s += L(`M${f(He[0] + sy / sl * P.ankle * 1.25)},${f(He[1] - sx / sl * P.ankle * 1.25)} L${f(He[0] - sy / sl * P.ankle * 1.25)},${f(He[1] + sx / sl * P.ankle * 1.25)}`, S.lw * 1.4, ch.pantsS);
    }
  } else if (legs === "stand" || legs === "run") {
    const hip = (sd) => [sd < 0 ? lerp(hiN, hiF, 0.28) : lerp(hiN, hiF, 0.72), hiY + 2], wsd = (sd) => (sd < 0 ? -1 : 1);
    const leg = (sd) => { const h = hip(sd); let ft, kn;
      if (legs === "run") { const ph = (st.step ?? 0) + (sd < 0 ? 0 : Math.PI), sw = Math.sin(ph), lift = Math.max(0, Math.cos(ph)); ft = [h[0] + sw * 26 * lerp(0.3, 1, a), -lift * 16]; kn = ik(h, ft, -hiY * 0.5, -hiY * 0.5 - 2, 1); }
      else { const soft = (wsh * wsd(sd) < 0) ? Math.abs(wsh) : 0; ft = [h[0] + sd * lerp(1.4, 0.2, a) - soft * 1.2 + (a > 0.6 ? sd * 3 : 0), -soft * 1.2]; const kx = lerp(h[0], ft[0], 0.5) + a * 1.5 + soft * (0.6 * sd + a * 2.2); kn = [kx, lerp(h[1], ft[1], 0.51), ft[0], ft[1]]; }
      return { h, kn: [kn[0], kn[1]], ft: [kn[2], kn[3]] }; };
    const lN = leg(-1), lF = leg(1);
    for (const lg of (a > 0.3 ? [lF, lN] : [lN, lF])) {
      s += limb([lg.h, lg.kn, lg.ft.map((v, i) => i ? v - P.ankle * 1.6 : v)], [P.thigh * 2, P.thigh * 1.45, P.ankle * 2.4], lg === lF ? mix(ch.pants, "#000000", 0.12) : ch.pants, S.lw);
      s += sockF(lg.ft[0], lg.ft[1], P, ch.sock, 1, a, S.lw);
      s += L(`M${f(lg.ft[0] - P.ankle * 1.2)},${f(lg.ft[1] - P.ankle * 1.55)} L${f(lg.ft[0] + P.ankle * 1.2)},${f(lg.ft[1] - P.ankle * 1.55)}`, S.lw * 1.4, ch.pantsS);
    }
  }
  if (back && a > 0.15) s += inPx(armF.svg);
  // the neck: from under the shirt (which hides its base) up behind the jaw (which hides its top), one jaw shadow on it
  s += neckSvg(NG, HT, rot([bX, nlY]), hsc, { lw: S.lw, skin: ch.skin, skinS: ch.skinS, face: back ? null : facePts(ch, ho).hd, headTf });
  // torso: shirt / nightshirt / dress bodice + skirt; the top edge = the neckline (centre NL.c dips 0.035H) and the shoulders
  const hemY = ch.dress ? 0 : hiY + (ch.P === KID ? 7 : 9), hemN = ch.dress ? hiN - (ch.flare ?? 9) : hiN - 1, hemF = ch.dress ? hiF + (ch.flare ?? 9) : hiF + 1;
  const nE = NL.nE, fE = NL.fE, cN = NL.capN, cF = NL.capF, shY2 = cF[1] + 0.4;
  const tp = [nE, [lerp(nE[0], cN[0], 0.4), lerp(nE[1], cN[1], 0.4) - 0.12 * hsc], cN, [shN, cN[1] + 3.4], [shN + 0.6, cN[1] + 10.4], [waN - 0.4, waY], [hiN - 0.6, hiY], [hemN, hemY], [lerp(hemN, hemF, 0.5), hemY + (ch.dress ? 1.2 : 0.8)], [hemF, hemY], [hiF + 0.6, hiY], [waF + 0.4, waY], [shF - 0.4, cF[1] + 10.4], [shF, cF[1] + 3.4], cF, [lerp(fE[0], cF[0], 0.4), lerp(fE[1], cF[1], 0.4) - 0.12 * hsc], ...(NL.r > 0.2 ? [fE, NL.c] : [NL.c])].map(rot);
  const tD = smooth(tp, true, 0.35), clip = uid("tc");
  s += `<clipPath id="${clip}"><path d="${tD}"/></clipPath>` + pth(tD, ch.top, false);
  if (!back) {
    const px = (y) => rot([NL.c[0], y]);
    s += `<g clip-path="url(#${clip})">`;
    if (ch.print === "moon" || ch.print === "dot") s += R(-40, nlY - 6, 80, 140, `url(#bm-${ch.print}${st.who})`);
    s += R(-40, nlY - 6, 80, 140, "none");
    // side shading (the far side and under the arms) and fold wedges
    s += `<path d="${smooth([[shF - 4, shY2 + 4], [waF - 2, waY], [hiF - 2, hiY], [hemF, hemY], [hemF + 4, hemY], [hiF + 3, hiY], [shF + 3, shY2]].map(rot))}" fill="${ch.topS}" opacity="0.55"/>`;
    s += `<path d="M${f(rot([waN + 3, waY + 2])[0])},${f(rot([waN + 3, waY + 2])[1])} q2,4 1,${f(hemY - waY - 3)} l2.4,0 q-1,-6 -3.4,${f(-(hemY - waY - 3))} Z" fill="${ch.topS}" opacity="0.45"/>`;
    if (ch.dress) {
      // bodice seam at the waist, skirt folds, a row of small covered buttons, the high lace collar + cameo
      const wy = rot([0, waY + 2]); s += L(`M${f(rot([waN, waY + 2])[0])},${f(rot([waN, waY + 2])[1])} Q${f(wy[0])},${f(wy[1] + 2)} ${f(rot([waF, waY + 2])[0])},${f(rot([waF, waY + 2])[1])}`, S.lw * 1.2, ch.topS);
      [-0.55, -0.15, 0.25, 0.62].forEach((u, i) => { const x0 = lerp(hiN, hiF, (u + 1) / 2), p0 = rot([x0, hiY + 4]), p1 = rot([lerp(hemN, hemF, (u + 1) / 2) + u * 3, -2]); s += `<path d="M${f(p0[0])},${f(p0[1])} L${f(p1[0] - 2.4)},${f(p1[1])} L${f(p1[0] + 2.4)},${f(p1[1])} Z" fill="${ch.topS}" opacity="${i % 2 ? 0.55 : 0.4}"/>`; });
      s += L(`M${f(rot([hiN + 4, hiY + 3])[0])},${f(rot([hiN + 4, hiY + 3])[1])} L${f(rot([hemN + 3, -3])[0])},${f(rot([hemN + 3, -3])[1])}`, 2.4, ch.topHi, `opacity="0.35"`);
      if (ch.style !== "mary") for (let i = 0; i < 6; i++) { const p = px(nlY + 5 + i * 3.4); s += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="0.75" fill="${ch.topHi}" stroke="${INK}" stroke-width="${f(S.lw * 0.5)}"/>`; }
    } else {
      // pyjama placket with buttons + piped collar; the hem band
      const b0 = NL.plk[1] + 0.8;
      for (let i = 0; i < 4; i++) { const p = px(b0 + i * ((hemY - b0 - 3) / 3.4)); s += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(0.95)}" fill="${ch.topHi}" stroke="${INK}" stroke-width="${f(S.lw * 0.6)}"/>`; }
      const p0 = px(NL.plk[1] - 0.6), p1 = px(hemY - 1); s += L(`M${f(p0[0] - 1.4)},${f(p0[1])} L${f(p1[0] - 1.4)},${f(p1[1])}`, S.lw * 0.9, ch.topS);
      s += L(`M${f(rot([hemN + 1, hemY - 1.6])[0])},${f(rot([hemN + 1, hemY - 1.6])[1])} L${f(rot([hemF - 1, hemY - 1.6])[0])},${f(rot([hemF - 1, hemY - 1.6])[1])}`, S.lw * 1.6, ch.topHi, `opacity="0.75"`);
    }
    s += "</g>";
    if (S.lg) s += `<path d="${tD}" fill="url(#${S.lg})"/>`;
    // collar
    const nl = rot(nE), nr = rot(NL.r > 0.2 ? fE : [NL.c[0] + 0.8, NL.c[1]]);
    if (ch.dress) {
      const c0 = rot([nE[0] + 0.6, chinY - 2]), c1 = rot([(NL.r > 0.2 ? fE[0] : NL.c[0]) - 0.6, chinY - 2]);
      s += pth(`M${f(nl[0])},${f(nl[1] + 1)} L${f(c0[0])},${f(c0[1])} Q${f((c0[0] + c1[0]) / 2)},${f(c0[1] + 1.4)} ${f(c1[0])},${f(c1[1])} L${f(nr[0])},${f(nr[1] + 1)} Q${f((nl[0] + nr[0]) / 2)},${f(nl[1] + 2.6)} ${f(nl[0])},${f(nl[1] + 1)} Z`, ch.top);
      if (ch.lace ?? 1) s += L(`M${f(c0[0])},${f(c0[1] + 0.3)} Q${f((c0[0] + c1[0]) / 2)},${f(c0[1] + 1.7)} ${f(c1[0])},${f(c1[1] + 0.3)}`, 1.1, C.yLace, `stroke-dasharray="1.1 0.5"`);
      if (ch.style !== "mary") { const cm = rot([NL.c[0], nlY + 2.2]);   // the cameo brooch: an oval with a pale profile relief
      s += E(cm[0], cm[1], 1.9, 2.4, "#c9a36a", `stroke="${INK}" stroke-width="${f(S.lw * 0.7)}"`) + E(cm[0], cm[1], 1.35, 1.85, "#8a5a5e") + `<path d="M${f(cm[0] - 0.2)},${f(cm[1] - 1.3)} q0.9,0.2 0.8,1 q0.5,0.4 0,0.6 q0.2,0.7 -0.6,1.2 q-0.6,-0.5 -0.6,-1.6 Z" fill="#efe3d4"/>`; }
    } else {
      // the two pyjama collar points meet at the placket (3/4: the far one at 65 %, profile: one point)
      const nb = rot(NL.plk), P1 = (p) => `${f(p[0])},${f(p[1])}`, fl = `M${P1(nl)} L${P1(rot(NL.ptN))} L${P1(nb)} Z` + (NL.r > 0.2 ? ` M${P1(nr)} L${P1(rot(NL.ptF))} L${P1(nb)} Z` : "");
      s += `<path d="${fl}" fill="${mix(ch.top, "#ffffff", 0.14)}" stroke="${INK}" stroke-width="${f(S.lw)}" stroke-linejoin="round"/>`;
    }
  } else {   // back view: the shirt's back collar band along the neckline, the nape above it
    if (S.lg) s += `<path d="${tD}" fill="url(#${S.lg})"/>`;
    const bb = [nE, NL.c, ...(NL.r > 0.2 ? [fE] : [])], bd = 0.9 * hsc;
    s += pth(smooth([...bb, ...bb.slice().reverse().map(([x, y]) => [x, y + bd])].map(rot), true, 0.3), mix(ch.top, "#ffffff", 0.1), false);
  }
  if (back) {   // Sol r2 FIX 1 (rear view, shot 24): the arms go under the hair, their caps blend into a 12 deg slope from the nape (no upright caps)
    s += inPx(armN.svg + (a > 0.15 ? "" : armF.svg));
    const cr = 1.11 * P.palm / 2, yk = (e, shp, sd) => { const ox = (sd < 0 ? shN : shF) - sd * 0.3, y1 = e[1] + Math.tan(12 * D2R) * Math.abs(ox - e[0]), jy = shp[1] + 0.2 * cr;
      const ix = shp[0] - sd * cr * 1.05, yi = e[1] + Math.tan(12 * D2R) * Math.abs(ix - e[0]), pts = [[ix, yi], [ox, y1], [ox + sd * 0.25, Math.max(y1 + 0.6, jy)], [ix, Math.max(yi + 0.6, jy)]];   // over the sleeve only, in its own colour
      const yd = `M${pts.map((q) => rot(q)).map((q) => `${f(q[0])},${f(q[1])}`).join(" L")} Z`; return `<path d="${yd}" fill="${ch.top}"/>` + L(`M${f(rot(pts[0])[0])},${f(rot(pts[0])[1])} L${f(rot(pts[1])[0])},${f(rot(pts[1])[1])} Q${f(rot([ox + sd * 0.3, y1 + 0.4])[0])},${f(rot([ox + sd * 0.3, y1 + 0.4])[1])} ${f(rot(pts[2])[0])},${f(rot(pts[2])[1])}`, S.lw, INK); };
    s += yk(NL.nE, [shN + ji, shYN + ji + bDrop], -1) + yk(NL.r > 0.2 ? NL.fE : [NL.c[0] + 0.8, NL.c[1]], [shF - ji, shYF + ji + bDrop], 1);
  }
  EYEP = []; s += headG(headSvg(ch, ho, t)); const eyeP = EYEP.slice();
  if (back) {} else if (a <= 0.15) s += inPx(armN.svg + armF.svg); else s += inPx(armN.svg);   // a square back view keeps its far arm
  // walk root: the pelvis travels (root "auto": fig moves the figure along x by the side component and along y by the
  // depth component * dz; root "fixed": the caller moves the root through its own camera by walk.travel), bobs, shifts
  const rAuto = W8 && st.walk.root !== "fixed", tX = rAuto ? W8.x * sPh : 0, tY = rAuto ? W8.x * cPh * dz * vsg : 0;
  const X0 = (st.x ?? 540) + (W8 ? sg * k * (tX + W8.latX) : 0), Y0 = (st.y ?? 1700) + (W8 ? k * (W8.bob + tY) : 0), M = (p) => ({ x: X0 + sg * p.x, y: Y0 + p.y });
  const svg = `<g transform="translate(${f(X0)},${f(Y0)}) scale(${f(sg * k)},${f(k)})">${s}</g>`;
  const Mc = (p) => M({ x: p[0] * k, y: p[1] * k });
  return { svg, k, walk: W8 ? { travel: W8.x, travelPx: W8.x * k, L: Lcm * k, speed: W8.sp, planted: W8.feet.map((q) => q.planted), root: { x: X0, y: Y0 } } : null, head: { x: X0 + sg * hc[0] * k, y: Y0 + hc[1] * k, r: (ch.rx ?? 11.4) * P.hs * k }, hand: { N: M(armN.wrist), F: M(armF.wrist), Ntip: M(armN.tip), Ftip: M(armF.tip) }, elbow: { N: M(armN.el), F: M(armF.el) }, shoulder: { N: Mc(shNp), F: Mc(shFp) }, neck: { pivot: Mc(pv), base: Mc(rot([bX, nlY])) }, top: Y0 + (headC - 16 * P.hs) * k, P, eyeClip: eyeP.map((d) => `<path d="${d}" transform="translate(${f(X0)},${f(Y0)}) scale(${f(sg * k)},${f(k)}) ${headTf}"/>`).join("") };
}
// print tiles: scattered (never in rows), drawn in local cm
export function printDefs() {
  const moon = (x, y, r, rot) => `<path d="M${x},${y - r} A${r},${r} 0 1 0 ${x + r * 0.2},${y + r} A${r * 0.8},${r * 0.8} 0 1 1 ${x},${y - r} Z" fill="${C.mPjHi}" transform="rotate(${rot} ${x} ${y})" opacity="0.9"/>`;
  return `<defs><pattern id="bm-moonmia" width="17" height="15" patternUnits="userSpaceOnUse">${moon(3.4, 3.4, 2.1, -20)}${moon(13, 7, 1.8, 30)}${moon(6.8, 12, 1.9, 5)}<circle cx="14.5" cy="12.8" r="0.45" fill="${C.mPjHi}"/><circle cx="9" cy="1.6" r="0.4" fill="${C.mPjHi}"/></pattern>
  <pattern id="bm-dotzoe" width="9" height="8" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="0.9" fill="${C.zPjHi}"/><circle cx="6.6" cy="5.4" r="0.9" fill="${C.zPjHi}"/><circle cx="7.6" cy="1.2" r="0.45" fill="${C.zPjHi}" opacity="0.8"/></pattern>
  <pattern id="bm-paper" width="54" height="80" patternUnits="userSpaceOnUse"><rect width="20" height="80" fill="#ffffff" opacity="0.14"/><path d="M37,18 q5,-9 0,-14 q-5,5 0,14 M37,18 q8,-3 10,-10 M37,18 q-8,-3 -10,-10" stroke="#ffffff" stroke-width="1.6" fill="none" opacity="0.16"/><circle cx="37" cy="58" r="2" fill="#ffffff" opacity="0.14"/></pattern>
  <pattern id="bm-stitch" width="60" height="115" patternUnits="userSpaceOnUse"><path d="M0,57 L26,57 M30,0 L30,20" stroke="#7d3a55" stroke-width="4" stroke-linecap="round" opacity="0.7"/></pattern></defs>`;
}
export function litOver(svg, x1, y1, x2, y2, col = C.warm, a = 0.45, sh = 0.35) {
  const id = uid("lo"), g = lgrad(x1, y1, x2, y2, col, a, sh);
  return svg + `<defs>${g.def}<mask id="${id}" maskUnits="userSpaceOnUse" x="-200" y="-200" width="${W + 400}" height="${H + 400}"><g filter="url(#bm-white)">${svg}</g></mask></defs><rect x="-200" y="-200" width="${W + 400}" height="${H + 400}" fill="url(#${g.id})" mask="url(#${id})"/>`;
}
// Mary seen IN the glass: a cooler, slightly hazier palette (the glass's sheen, streaks and fog are drawn by mirror())
export const maryGlass = (svg) => `<g filter="url(#bm-mary)">${svg}</g>`;
// MARY-V7 D8 / B5: the one helper that draws Mary's figure everywhere. o = { hx, hy (her HEAD centre, px), k, turn (0.1;
// its sign = toward Mia), tilt (deg, + = top of the head toward screen-right), lean (deg, + = toward screen-right), veil
// [screenLeft, screenRight] 0..1, shut, look, grin, legs "none" | "dress", halo (0.28) }; anything else goes to fig. Her
// light is always cold, no contact shadow, no breath; the cold back-glow lifts the dark column off a dark room.
// Returns { svg, head, eyeClip, fig } (fig = the placed fig() result).
export function maryIn(t = 0, o = {}) {
  const { hx = 540, hy = 700, halo = 0.28, ...rest } = o, k = o.k ?? 15, sg = (o.turn ?? 0.1) < 0 ? -1 : 1;
  const st = { who: "mary", breath: 0, tear: 1, lt: { dir: [-0.6, -1], col: "#cfd6ff", a: 0.22, sh: 0.3 }, turn: 0.1, legs: "none", ...rest, lean: (o.lean ?? 0) * sg, k };
  const r0 = fig({ ...st, x: 540, y: 1700 }, t), r = fig({ ...st, x: 540 + hx - r0.head.x, y: 1700 + hy - r0.head.y }, t);
  const svg = (halo > 0 ? glow(hx, hy + 9 * k, 26 * k, "cool", halo) : "") + key("mary", maryGlass(r.svg));
  return { svg, head: r.head, eyeClip: r.eyeClip, fig: r };
}

// ================================================================ PROPS (px, placed by base point; k = px per cm)
// a pillar candle on a saucer: wax drips (one frozen mid-run), a dark wick; flame lean (+ = toward screen right) and dip 0..1
export function flame(x, y, k, t = 0, o = {}) {
  const fl = Math.sin(t * 17.3) * 0.5 + Math.sin(t * 7.1 + 1) * 0.5, dip = o.dip ?? 0, sz = o.size ?? 1, bri = o.bright ?? 1, fz = (1 + 0.75 * (o.flare ?? 0)) * sz, h = k * (5.6 + fl * 0.5) * (1 - 0.55 * dip) * fz, w = k * 1.25 * (1 - 0.2 * dip) * (1 + 0.3 * (o.flare ?? 0)) * sz, ln = (o.lean ?? 0) * k * 2.4 + fl * k * 0.25;
  const out = `M${f(x - w)},${f(y)} Q${f(x - w * 1.1)},${f(y - h * 0.45)} ${f(x + ln)},${f(y - h)} Q${f(x + w * 1.1)},${f(y - h * 0.45)} ${f(x + w)},${f(y)} Q${f(x)},${f(y + w * 1.1)} ${f(x - w)},${f(y)} Z`;
  const inn = `M${f(x - w * 0.5)},${f(y - h * 0.05)} Q${f(x - w * 0.5)},${f(y - h * 0.45)} ${f(x + ln * 0.8)},${f(y - h * 0.72)} Q${f(x + w * 0.5)},${f(y - h * 0.45)} ${f(x + w * 0.5)},${f(y - h * 0.05)} Q${f(x)},${f(y + w * 0.5)} ${f(x - w * 0.5)},${f(y - h * 0.05)} Z`;
  if (o.coreOnly) return `<g opacity="${op(Math.min(1, 0.25 + 0.75 * bri))}"><path d="${out}" fill="#ffa63c"/><path d="${inn}" fill="#fff3c4"/></g>`;   // the flame shape alone (reflTwo's cold grade lays it over the graded picture)
  return glow(x + ln * 0.5, y - h * 0.5, k * 34 * (1 - 0.4 * dip) * (o.pool ?? 1), "warm", 0.55 * (1 - 0.4 * dip) * bri) + glow(x + ln * 0.5, y - h * 0.45, k * 9 * sz, "hot", 0.9 * bri) + `<g opacity="${op(Math.min(1, 0.25 + 0.75 * bri))}"><path d="${out}" fill="#ffa63c"/><path d="${inn}" fill="#fff3c4"/></g>` + E(x, y - k * 0.3, w * 0.42, k * 0.5, "#6b8ad8", `opacity="0.75"`);
}
export function candle(x, y, k, t = 0, o = {}) {
  const w = k * 7, h = k * (o.h ?? 11), top = y - k * 1.2 - h, lit = o.lit ?? 1;
  const sauc = contact(x, y + k * 0.2, k * 9, 0.8) + E(x, y - k * 0.4, k * 8.6, k * 1.4, "#d9cfc4", `stroke="${INK}" stroke-width="2.4"`) + E(x, y - k * 0.9, k * 7.2, k * 1.0, "#efe7dc");
  if (o.onlySaucer) return sauc;
  let s = o.noSaucer ? "" : sauc;
  s += `<path d="M${f(x - w / 2)},${f(y - k * 1.2)} L${f(x - w / 2)},${f(top + k * 0.8)} Q${f(x)},${f(top - k * 0.4)} ${f(x + w / 2)},${f(top + k * 0.8)} L${f(x + w / 2)},${f(y - k * 1.2)} Q${f(x)},${f(y - k * 0.2)} ${f(x - w / 2)},${f(y - k * 1.2)} Z" fill="#f3e6cf" stroke="${INK}" stroke-width="2.6"/>`;
  s += R(x + w * 0.18, top + k * 1, w * 0.3, h - k * 1.6, "#d9c6a6", `opacity="0.55"`);
  // drips: one long one frozen mid-run with a bead at its tip, two short
  s += `<path d="M${f(x - w * 0.36)},${f(top + k * 0.6)} q${f(-k * 0.5)},${f(k * 3.4)} ${f(k * 0.1)},${f(k * 5.6)} q${f(k * 0.7)},${f(k * 0.4)} ${f(k * 0.6)},${f(-k * 0.8)} q${f(-k * 0.2)},${f(-k * 2.6)} ${f(k * 0.4)},${f(-k * 4.6)} Z" fill="#fbf2e2" stroke="${INK}" stroke-width="1.6"/><path d="M${f(x + w * 0.2)},${f(top + k * 0.6)} q${f(k * 0.4)},${f(k * 1.4)} ${f(k * 0.1)},${f(k * 2)} q${f(k * 0.4)},${f(k * 0.1)} ${f(k * 0.5)},${f(-k * 1.8)} Z" fill="#fbf2e2" stroke="${INK}" stroke-width="1.4"/>`;
  s += E(x, top + k * 0.7, w * 0.36, k * 0.6, "#e8d6b6") + L(`M${f(x)},${f(top + k * 0.5)} q${f(k * 0.25)},${f(-k * 0.8)} ${f(k * 0.1)},${f(-k * 1.5)}`, Math.max(2, k * 0.35), "#2a1d1a");
  if (lit > 0) s += flame(x + k * 0.1, top - k * 0.8, k, t, o);
  else if (o.smoke) s += L(`M${f(x)},${f(top - k)} q${f(-k * 2)},${f(-k * 6)} ${f(k)},${f(-k * 12)} q${f(k * 3)},${f(-k * 6)} ${f(-k)},${f(-k * 13)}`, k * 0.8, "#c9d2e6", `opacity="${op(0.5 * o.smoke)}"`);
  return s;
}
// a glass with two toothbrushes (one a kid's, worn), toothpaste squeezed in the middle
export function brushCup(x, y, k) {
  let s = contact(x, y, k * 5, 0.8);
  s += `<path d="M${f(x - k * 1.6)},${f(y - k * 9)} L${f(x - k * 2.8)},${f(y - k * 18)} L${f(x - k * 2.2)},${f(y - k * 18.6)} L${f(x - k * 0.8)},${f(y - k * 9)} Z" fill="#59b7a8" stroke="${INK}" stroke-width="2.2"/><path d="M${f(x - k * 3.2)},${f(y - k * 18.6)} h${f(k * 1.8)} v${f(-k * 1.8)} h${f(-k * 1.8)} Z" fill="#f4f1ea" stroke="${INK}" stroke-width="1.6"/>`;
  s += `<path d="M${f(x + k * 0.6)},${f(y - k * 9)} L${f(x + k * 2.4)},${f(y - k * 19.4)} L${f(x + k * 3.1)},${f(y - k * 19.1)} L${f(x + k * 1.6)},${f(y - k * 9)} Z" fill="#e7a43c" stroke="${INK}" stroke-width="2.2"/><path d="M${f(x + k * 2)},${f(y - k * 19.6)} l${f(k * 1.6)},${f(-k * 0.3)} l${f(k * 0.4)},${f(-k * 1.6)} l${f(-k * 1.6)},${f(k * 0.3)} Z" fill="#f4f1ea" stroke="${INK}" stroke-width="1.6"/>`;
  s += `<path d="M${f(x - k * 3.4)},${f(y - k * 10)} L${f(x - k * 3)},${f(y)} L${f(x + k * 3)},${f(y)} L${f(x + k * 3.4)},${f(y - k * 10)} Z" fill="#cfe6ee" fill-opacity="0.45" stroke="${INK}" stroke-width="2.4"/>` + L(`M${f(x - k * 2.4)},${f(y - k * 8.6)} L${f(x - k * 2.1)},${f(y - k * 1.6)}`, k * 0.5, "#ffffff", `opacity="0.6"`);
  return s;
}
export function paste(x, y, k) {
  return contact(x, y + k * 0.4, k * 7, 0.6) + `<path d="M${f(x - k * 7)},${f(y - k * 1.6)} Q${f(x - k * 2)},${f(y - k * 2.6)} ${f(x)},${f(y - k * 1)} Q${f(x + k * 2)},${f(y - k * 2.8)} ${f(x + k * 5)},${f(y - k * 2.2)} L${f(x + k * 5)},${f(y)} Q${f(x)},${f(y + k * 0.4)} ${f(x - k * 7)},${f(y)} Z" fill="#eef1f4" stroke="${INK}" stroke-width="2.2"/><path d="M${f(x - k * 7)},${f(y - k * 1.6)} l${f(-k * 0.6)},0 l0,${f(k * 1.6)} l${f(k * 0.6)},0 Z" fill="#5aa0d6" stroke="${INK}" stroke-width="1.6"/>` + R(x + k * 5, y - k * 2, k * 1.6, k * 1.8, "#d94c48", `stroke="${INK}" stroke-width="1.6"`) + L(`M${f(x - k * 4)},${f(y - k * 0.9)} L${f(x + k * 3)},${f(y - k * 1)}`, k * 0.7, "#5aa0d6", `opacity="0.7"`);
}
// a rubber duck (the house has had small children), a plant, a soap pump
export const duck = (x, y, k) => contact(x, y, k * 5, 0.6) + `<path d="M${f(x - k * 4.6)},${f(y - k * 2.6)} Q${f(x - k * 4.8)},${f(y)} ${f(x)},${f(y)} Q${f(x + k * 4.6)},${f(y)} ${f(x + k * 4)},${f(y - k * 3)} Q${f(x + k * 2.2)},${f(y - k * 3.4)} ${f(x + k * 1.6)},${f(y - k * 4.2)} Q${f(x + k * 3)},${f(y - k * 7.6)} ${f(x)},${f(y - k * 7.6)} Q${f(x - k * 2.6)},${f(y - k * 7.6)} ${f(x - k * 2.4)},${f(y - k * 4.6)} Q${f(x - k * 3.2)},${f(y - k * 2.6)} ${f(x - k * 4.6)},${f(y - k * 2.6)} Z" fill="#f2c94a" stroke="${INK}" stroke-width="2.2"/><path d="M${f(x - k * 2.4)},${f(y - k * 5.6)} l${f(-k * 1.8)},${f(k * 0.4)} l${f(k * 1.9)},${f(k * 0.7)} Z" fill="#e5813a" stroke="${INK}" stroke-width="1.6"/><circle cx="${f(x - k * 0.8)}" cy="${f(y - k * 5.8)}" r="${f(k * 0.45)}" fill="${INK}"/>`;
export const plant = (x, y, k, col = "#5f9a6a") => contact(x, y, k * 6, 0.6) + Array.from({ length: 7 }, (_, i) => { const a = (-70 + i * 23 + jit(i * 3.1, 6)) * D2R, l = k * (8 + 4 * hash(i * 7.7)); return `<path d="M${f(x)},${f(y - k * 5)} Q${f(x + Math.sin(a) * l * 0.4 - k)},${f(y - k * 5 - Math.cos(a) * l * 0.6)} ${f(x + Math.sin(a) * l)},${f(y - k * 5 - Math.cos(a) * l)} Q${f(x + Math.sin(a) * l * 0.5 + k)},${f(y - k * 5 - Math.cos(a) * l * 0.4)} ${f(x)},${f(y - k * 5)} Z" fill="${i % 2 ? col : mix(col, "#ffffff", 0.15)}" stroke="${INK}" stroke-width="1.6"/>`; }).join("") + `<path d="M${f(x - k * 3.6)},${f(y - k * 5.6)} L${f(x + k * 3.6)},${f(y - k * 5.6)} L${f(x + k * 2.8)},${f(y)} L${f(x - k * 2.8)},${f(y)} Z" fill="#c4704a" stroke="${INK}" stroke-width="2.2"/>` + R(x - k * 3.9, y - k * 6.4, k * 7.8, k * 1.4, "#d6835a", `stroke="${INK}" stroke-width="2"`);
export const pump = (x, y, k) => contact(x, y, k * 4, 0.6) + `<path d="M${f(x - k * 3)},${f(y)} L${f(x - k * 3.2)},${f(y - k * 9)} Q${f(x)},${f(y - k * 10.4)} ${f(x + k * 3.2)},${f(y - k * 9)} L${f(x + k * 3)},${f(y)} Z" fill="#b99ad6" stroke="${INK}" stroke-width="2.2"/>` + R(x - k * 0.7, y - k * 13, k * 1.4, k * 3.4, "#e6e3ea", `stroke="${INK}" stroke-width="1.6"`) + R(x - k * 0.7, y - k * 13.4, k * 4, k * 1.3, "#e6e3ea", `stroke="${INK}" stroke-width="1.6"`) + L(`M${f(x - k * 2)},${f(y - k * 8)} L${f(x - k * 2.1)},${f(y - k * 1.5)}`, k * 0.6, "#fff", `opacity="0.5"`);
// a phone: black glass, a thin metal rim, the camera dot. o.screen = svg drawn INSIDE the glass (clipped), o.wake 0..1
export function phone(x, y, w, h, o = {}) {
  const id = uid("ph"), r = w * 0.13, inset = w * 0.045, ang = o.rot ?? 0;
  let s = `<g transform="rotate(${f(ang)} ${f(x + w / 2)} ${f(y + h / 2)})"><rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${f(r)}" fill="${o.case ?? "#3b4a6e"}" stroke="${INK}" stroke-width="${f(Math.max(2.4, w * 0.012))}"/>`;
  s += `<clipPath id="${id}"><rect x="${f(x + inset)}" y="${f(y + inset)}" width="${f(w - inset * 2)}" height="${f(h - inset * 2)}" rx="${f(r * 0.75)}"/></clipPath><rect x="${f(x + inset)}" y="${f(y + inset)}" width="${f(w - inset * 2)}" height="${f(h - inset * 2)}" rx="${f(r * 0.75)}" fill="${o.glass ?? "#0d1222"}"/>`;
  s += `<g clip-path="url(#${id})">${o.screen ?? ""}`;
  if (o.wake) s += R(x, y, w, h, "#bcd6ff", `opacity="${op(o.wake * 0.85)}"`);
  s += `<path d="M${f(x)},${f(y + h * 0.05)} L${f(x + w * 0.55)},${f(y)} L${f(x)},${f(y + h * 0.55)} Z" fill="#ffffff" opacity="0.05"/><path d="M${f(x + w)},${f(y + h * 0.25)} L${f(x + w)},${f(y + h * 0.33)} L${f(x + w * 0.2)},${f(y + h)} L${f(x + w * 0.05)},${f(y + h)} Z" fill="#ffffff" opacity="0.045"/></g>`;
  s += `<circle cx="${f(x + w / 2)}" cy="${f(y + inset * 1.9)}" r="${f(w * 0.022)}" fill="#05070e" stroke="#2c3550" stroke-width="1.5"/>`;
  return s + L(`M${f(x + r * 0.6)},${f(y + 3)} L${f(x + w - r * 0.6)},${f(y + 3)}`, Math.max(1.5, w * 0.008), "#9fb0d6", `opacity="0.5"`) + "</g>";
}

// ================================================================ GLASS
// fog on the glass: soft white blooms; trails = clear streaks where something dragged through the fog
export function fog(list = [], trails = []) {
  if (!list.length) return "";
  const id = uid("fm");
  let m = `<mask id="${id}" maskUnits="userSpaceOnUse" x="-100" y="-100" width="${W + 200}" height="${H + 200}"><rect x="-100" y="-100" width="${W + 200}" height="${H + 200}" fill="#fff"/>${trails.map((tr) => L(tr.d, tr.w, "#000", `filter="url(#bm-b2)"`)).join("")}</mask>`;
  return m + `<g mask="url(#${id})">${list.map((g) => `<ellipse cx="${f(g.x)}" cy="${f(g.y)}" rx="${f(g.r)}" ry="${f(g.r * (g.sq ?? 0.8))}" fill="url(#bm-fog)" opacity="${op(g.a ?? 0.6)}"/>`).join("")}</g>`;
}
// a framed mirror. content is drawn in screen px and clipped to the glass; the glass adds its tint, a darker silvered
// edge, sheen streaks and fog OVER everything behind it (that is what puts Mary "in" the glass)
export function mirror(o = {}) {
  const { x, y, w, h } = o, fr = o.frame ?? 30, id = uid("mi"), fc = o.col ?? "#e9e4da", g = lgrad(x, y, x + w, y + h, "#dff2f4", 0.09, 0.26);
  let s = `<defs>${g.def}</defs>` + (o.wallShadow !== 0 ? R(x - fr + 10, y - fr + 14, w + fr * 2, h + fr * 2, "#0e1430", `opacity="0.35" filter="url(#bm-b8)"`) : "");
  s += `<clipPath id="${id}"><rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}"/></clipPath><g clip-path="url(#${id})">${R(x, y, w, h, o.bg ?? "#2a3a52")}${o.content ?? ""}`;
  s += R(x, y, w, h, `url(#${g.id})`) + R(x, y, w, h, o.tint ?? "#9fd0d8", `opacity="${op(o.tintA ?? 0.06)}"`);
  if (o.sheen !== 0) { const sx = x + w * (o.sheenX ?? 0.18); s += `<path d="M${f(sx)},${f(y)} L${f(sx + w * 0.22)},${f(y)} L${f(sx - w * 0.3)},${f(y + h)} L${f(sx - w * 0.52)},${f(y + h)} Z" fill="#ffffff" opacity="0.06"/><path d="M${f(sx + w * 0.3)},${f(y)} L${f(sx + w * 0.35)},${f(y)} L${f(sx - w * 0.17)},${f(y + h)} L${f(sx - w * 0.22)},${f(y + h)} Z" fill="#ffffff" opacity="0.08"/>`; }
  s += fog(o.fog, o.trails);
  s += `<rect x="${f(x + 3)}" y="${f(y + 3)}" width="${f(w - 6)}" height="${f(h - 6)}" fill="none" stroke="#0c1424" stroke-width="${f(Math.max(6, fr * 0.35))}" opacity="0.35" filter="url(#bm-b4)"/>`;
  if (o.spots) for (let i = 0; i < 7; i++) { const cx = x + (i % 2 ? w - 18 - 40 * hash(i * 3.7) : 18 + 40 * hash(i * 5.1)), cy = y + h - 20 - 70 * hash(i * 2.3); s += E(cx, cy, 3 + 6 * hash(i), 2 + 4 * hash(i * 9), "#1a2236", `opacity="0.35"`); }
  s += "</g>";
  if (fr > 0) {
    const X0 = x - fr, Y0 = y - fr, X1 = x + w + fr, Y1 = y + h + fr, sh = mix(fc, "#2a2c48", 0.35), hi = mix(fc, "#ffffff", 0.3);
    s += `<path d="M${f(X0)},${f(Y0)} L${f(X1)},${f(Y0)} L${f(x + w)},${f(y)} L${f(x)},${f(y)} Z" fill="${hi}"/><path d="M${f(X0)},${f(Y1)} L${f(X1)},${f(Y1)} L${f(x + w)},${f(y + h)} L${f(x)},${f(y + h)} Z" fill="${sh}"/><path d="M${f(X0)},${f(Y0)} L${f(x)},${f(y)} L${f(x)},${f(y + h)} L${f(X0)},${f(Y1)} Z" fill="${fc}"/><path d="M${f(X1)},${f(Y0)} L${f(x + w)},${f(y)} L${f(x + w)},${f(y + h)} L${f(X1)},${f(Y1)} Z" fill="${mix(fc, "#2a2c48", 0.18)}"/>`;
    s += `<rect x="${f(X0)}" y="${f(Y0)}" width="${f(X1 - X0)}" height="${f(Y1 - Y0)}" fill="none" stroke="${INK}" stroke-width="3"/><rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="none" stroke="${INK}" stroke-width="2.4"/>`;
    if (o.frameLit) s += o.frameLit;
  }
  return s;
}
// MARY'S HAND (Fable R1 #1): designed, not a mitten. Local frame: wrist at 0,0, fingers up (-y), W = palm width.
// Four rounded lobes 0.5 W long, 0.3 W thick, touching for their first third; a thumb 0.28 W thick rooted on the side;
// one cold tone (skin #e2dcf0, shadow #a9a3cf); pressed: six flattened pads #f6f2fb (four tips, thumb, heel).
// MARY-V7 A11: the long hand: lobes 0.80-1.10 W, 0.24 W thick, the hand 2.1 W long (callers pass W x 0.8 of the old one);
// o.mirror flips x (the thumb to the other side)
const MH = { lobes: [[-0.375, 0.92, -0.09], [-0.125, 1.10, -0.03], [0.125, 1.04, 0.03], [0.375, 0.80, 0.09]], th: 0.24, base: -0.98 };
export function maryHandLocal(Wd, o = {}) {
  const sk = o.skin ?? C.ySkin, sh = o.shade ?? C.ySkinS, press = o.press ?? 1, th = MH.th * Wd, id = uid("mh");
  const lobe = ([x, l, fan]) => { const x0 = x * Wd, y0 = MH.base * Wd + th * 0.2, x1 = (x + fan) * Wd, y1 = (MH.base - l) * Wd + th / 2; return { d: `M${f(x0)},${f(y0)} L${f(x1)},${f(y1)}`, tip: [x1, y1 - th * 0.3] }; };
  const L4 = MH.lobes.map(lobe), thumb = { d: `M${f(-0.4 * Wd)},${f(-0.22 * Wd)} Q${f(-0.7 * Wd)},${f(-0.42 * Wd)} ${f(-0.8 * Wd)},${f(-0.86 * Wd)}`, tip: [-0.82 * Wd, -0.94 * Wd] };
  const palm = `M${f(-0.4 * Wd)},${f(0.02 * Wd)} Q${f(-0.54 * Wd)},${f(-0.5 * Wd)} ${f(-0.52 * Wd)},${f(-0.98 * Wd)} L${f(-0.5 * Wd)},${f(-1.13 * Wd)} L${f(0.5 * Wd)},${f(-1.12 * Wd)} L${f(0.52 * Wd)},${f(-0.98 * Wd)} Q${f(0.55 * Wd)},${f(-0.48 * Wd)} ${f(0.4 * Wd)},${f(0.02 * Wd)} Q0,${f(0.1 * Wd)} ${f(-0.4 * Wd)},${f(0.02 * Wd)} Z`;
  const strokes = [...L4.map((l) => [l.d, th]), [thumb.d, 0.22 * Wd]], lw = Math.max(2.4, Wd * 0.012);
  const flat = o.flat ? L4.map((l) => [l.tip[0], l.tip[1] + th * 0.22]) : [];
  const ink = strokes.map(([d, w]) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${f(w + lw * 2)}" stroke-linecap="round"/>`).join("") + `<path d="${palm}" fill="${INK}" stroke="${INK}" stroke-width="${f(lw * 2)}" stroke-linejoin="round"/>` + flat.map(([x, y]) => E(x, y, th * 0.6 + lw, th * 0.44 + lw, INK)).join("");
  const fill = (c) => strokes.map(([d, w]) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f(w)}" stroke-linecap="round"/>`).join("") + `<path d="${palm}" fill="${c}"/>` + flat.map(([x, y]) => E(x, y, th * 0.6, th * 0.44, c)).join("");
  // shading: the far side (+x) and the finger roots in the shadow tone; the lit side keeps the pale skin
  let s = `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f(-0.6 * Wd)}" y1="0" x2="${f(0.6 * Wd)}" y2="${f(-0.3 * Wd)}"><stop offset="0" stop-color="${sh}" stop-opacity="0"/><stop offset="0.55" stop-color="${sh}" stop-opacity="0.15"/><stop offset="1" stop-color="${sh}" stop-opacity="0.75"/></linearGradient></defs>`;
  s += ink + fill(sk) + `<g opacity="1">${fill(`url(#${id})`)}</g>`;
  // the gaps between the lobes beyond the first third (short shadow lines), one soft palm crease
  MH.lobes.slice(0, 3).forEach(([x, l, fan], i) => { const n = MH.lobes[i + 1], xm = ((x + n[0]) / 2) * Wd, yb = (MH.base - Math.min(l, n[1]) * 0.36) * Wd; s += L(`M${f(xm + (fan + n[2]) * Wd * 0.25)},${f(yb)} L${f(xm + (fan + n[2]) * Wd * 0.5)},${f(yb - 0.12 * Wd)}`, lw * 0.9, sh, `opacity="0.9"`); });
  s += L(`M${f(-0.3 * Wd)},${f(-0.42 * Wd)} Q${f(0)},${f(-0.3 * Wd)} ${f(0.3 * Wd)},${f(-0.48 * Wd)}`, lw * 0.8, sh, `opacity="0.6"`);
  // pressed on the glass: six flattened contact pads
  const pads = [...L4.map((l) => l.tip), thumb.tip, [0, -0.2 * Wd]];
  if (press > 0) pads.forEach(([x, y], i) => { const fl = o.flat ? 0.81 : 1; /* FIX 7: pad highlights flattened to 60 % of their width (1.35 x 0.6) */ s += E(x, y + (i === 5 ? 0 : th * (o.flat ? 0.2 : 0.12)), (i === 5 ? 0.2 : i === 4 ? 0.1 : 0.11) * Wd * fl, (i === 5 ? 0.08 : 0.075) * Wd * (o.flat ? 0.8 : 1), C.yPad, `opacity="${op(0.9 * press)}"`); });
  if (o.mirror) return { svg: `<g transform="scale(-1,1)">${s}</g>`, pads: pads.map(([x, y]) => [-x, y]), outline: [palm, ...strokes], mir: 1 };
  return { svg: s, pads, outline: [palm, ...strokes] };
}
// the pressed hand in screen px: wrist {x,y}, ang (deg, fingers' direction, 0 = up), W palm width, root {x,y} where
// the forearm comes from (off-frame), press 0..1, ring (fog ring px). Returns the svg + its pads in screen px.
export function glassPalm(o = {}) {
  const Wd = o.W ?? 210 * (o.k ?? 1.3), wr = o.wrist, rt = o.root, press = o.press ?? 1;
  const dx = wr.x - rt.x, dy = wr.y - rt.y, l = Math.hypot(dx, dy) || 1, armAng = Math.atan2(dx, -dy) / D2R, ang = o.ang ?? armAng;
  const h = maryHandLocal(Wd, { press, flat: o.inGlass, mirror: o.mirror }), ca = Math.cos(ang * D2R), sa = Math.sin(ang * D2R), toS = ([x, y]) => ({ x: wr.x + x * ca - y * sa, y: wr.y + x * sa + y * ca });
  const g = (inner) => `<g transform="translate(${f(wr.x)},${f(wr.y)}) rotate(${f(ang)})">${inner}</g>`, gO = (inner) => g(h.mir ? `<g transform="scale(-1,1)">${inner}</g>` : inner);   // gO: the outline (mirrored with the hand)
  // the fog ring: uneven, densest at the pads, no glow (drawn under the hand)
  const ring = o.ring ?? 40;
  let fogS = `<g filter="url(#bm-b8)" opacity="${op(0.16 * press)}">` + gO(h.outline.map((d, i) => typeof d === "string" ? `<path d="${d}" fill="none" stroke="#dde3ef" stroke-width="${f(ring * 2)}" stroke-linejoin="round"/>` : `<path d="${d[0]}" fill="none" stroke="#dde3ef" stroke-width="${f(d[1] + ring * (1.6 + 0.5 * hash(i * 3.1)))}" stroke-linecap="round"/>`).join("")) + "</g>";
  fogS += `<g filter="url(#bm-b8)">` + g(h.pads.map(([x, y], i) => E(x + ring * 0.3 * (hash(i * 7) - 0.5), y + ring * 0.2, ring * (0.8 + 0.7 * hash(i + 2)), ring * (0.5 + 0.3 * hash(i * 5)), "#eef2f8", `opacity="${op(0.45 * press)}"`)).join("")) + "</g>";
  // the forearm: dark sleeve with a lace cuff, from the root to the wrist (tapered), a sliver of bare wrist
  const ux = dx / l, uy = dy / l, nx = -uy, ny = ux, cw = Wd * 0.36, rw = Wd * (o.taper ?? 0.52), cuff = { x: wr.x - ux * Wd * 0.14, y: wr.y - uy * Wd * 0.14 };
  let arm = `<path d="M${f(wr.x + nx * Wd * 0.3)},${f(wr.y + ny * Wd * 0.3)} L${f(cuff.x + nx * Wd * 0.3)},${f(cuff.y + ny * Wd * 0.3)} L${f(cuff.x - nx * Wd * 0.3)},${f(cuff.y - ny * Wd * 0.3)} L${f(wr.x - nx * Wd * 0.3)},${f(wr.y - ny * Wd * 0.3)} Z" fill="${C.ySkinS}" stroke="${INK}" stroke-width="3"/>`;
  arm += `<path d="M${f(cuff.x + nx * cw)},${f(cuff.y + ny * cw)} L${f(rt.x + nx * rw)},${f(rt.y + ny * rw)} L${f(rt.x - nx * rw)},${f(rt.y - ny * rw)} L${f(cuff.x - nx * cw)},${f(cuff.y - ny * cw)} Z" fill="${C.yDress}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>`;
  arm += L(`M${f(cuff.x + nx * cw * 0.5 - ux * 60)},${f(cuff.y + ny * cw * 0.5 - uy * 60)} L${f(rt.x + nx * rw * 0.4)},${f(rt.y + ny * rw * 0.4)}`, Wd * 0.05, C.yDressHi, `opacity="0.5"`);
  const pads = h.pads.map(toS), pc = toS([0, -0.55 * Wd]);
  if (o.inGlass) {
    const gid = uid("fa"), aw = Wd * 0.27, rw2 = Wd * 0.1;   // FIX 7: the wrist tapers and goes dark into the glass depth
    let fa = `<defs><linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f(wr.x)}" y1="${f(wr.y)}" x2="${f(rt.x)}" y2="${f(rt.y)}"><stop offset="0" stop-color="#8f8cb4" stop-opacity="0.9"/><stop offset="0.25" stop-color="#4a4f80" stop-opacity="0.75"/><stop offset="0.6" stop-color="#262b52" stop-opacity="0.45"/><stop offset="1" stop-color="#1c2140" stop-opacity="0"/></linearGradient></defs>`;
    fa += `<path d="M${f(wr.x + nx * aw)},${f(wr.y + ny * aw)} Q${f((wr.x + rt.x) / 2 + nx * aw * 1.05)},${f((wr.y + rt.y) / 2 + ny * aw * 1.05)} ${f(rt.x + nx * rw2)},${f(rt.y + ny * rw2)} L${f(rt.x - nx * rw2)},${f(rt.y - ny * rw2)} Q${f((wr.x + rt.x) / 2 - nx * aw * 1.05)},${f((wr.y + rt.y) / 2 - ny * aw * 1.05)} ${f(wr.x - nx * aw)},${f(wr.y - ny * aw)} Z" fill="url(#${gid})"/>`;
    const rim = `<g filter="url(#bm-b8)" opacity="0.7">` + gO(h.outline.map((d) => typeof d === "string" ? `<path d="${d}" fill="none" stroke="#8fa6d8" stroke-width="${f(Wd * 0.06)}"/>` : `<path d="${d[0]}" fill="none" stroke="#8fa6d8" stroke-width="${f(d[1] + Wd * 0.06)}" stroke-linecap="round"/>`).join("")) + `</g>`;
    const top = toS([0, -1.5 * Wd]), sheen = `<path d="M${f(top.x + 40)},${f(top.y - 80)} L${f(top.x + 110)},${f(top.y - 80)} L${f(pc.x - 120)},${f(wr.y + 160)} L${f(pc.x - 190)},${f(wr.y + 160)} Z" fill="#ffffff" opacity="0.13"/>`;
    const svg = (o.fore === 0 ? "" : fa) + rim + key("mary", `<g style="filter:saturate(0.7)">${g(h.svg)}</g>`) + fogS + sheen;   // fore 0: no faded forearm (MARY-V7 C7: her own shoulder is behind the palm)
    return { svg, pads, tips: pads.slice(0, 4), palm: pc, top };
  }
  const svg = fogS + key("mary", arm + g(h.svg));
  return { svg, pads, tips: pads.slice(0, 4), palm: pc, top: toS([0, -1.5 * Wd]) };
}
// kept for callers: the four fingertip pads of a glassPalm with the same arguments
export const palmTips = (wr, rt, k, o = {}) => glassPalm({ wrist: wr, root: rt, k, ...o }).tips;

// ================================================================ SET 1: THE BATHROOM (family bathroom, night, one candle)
const TILE = { lit: "#9cc7c4", mid: "#6f9fa4", grout: "#4d7a80", paint: "#5f7fa6", paintS: "#425f86", wood: "#e7e1d6", counter: "#e9e5dd", cab: "#7d9cbc", cabS: "#5f7ea0" };
const tiles = (x0, y0, x1, y1, s, col = TILE.mid, gc = TILE.grout, seed = 1) => {
  let d = ""; for (let x = x0; x <= x1 + 0.1; x += s) d += `M${f(x)},${f(y0)} L${f(x)},${f(y1)} `; for (let y = y0; y <= y1 + 0.1; y += s) d += `M${f(x0)},${f(y)} L${f(x1)},${f(y)} `;
  let chips = ""; for (let i = 0; i < 4; i++) { const cx = x0 + (x1 - x0) * hash(seed * 7 + i), cy = y0 + (y1 - y0) * hash(seed * 3 + i * 5); chips += E(cx, cy, s * 0.3, s * 0.18, "#ffffff", `opacity="0.06"`); }
  return R(x0, y0, x1 - x0, y1 - y0, col) + chips + L(d, Math.max(1.5, s * 0.05), gc, `opacity="0.85"`);
};
// what the bathroom mirror shows behind the girl: the opposite wall (tiles, a door ajar to the dark hall, the striped towel)
export function bathReflection(t = 0, o = {}) {
  const hz = o.hz ?? 720, sc = o.sc ?? 362, X = (m) => (o.cx ?? 560) + m * sc, Y = (m) => hz - (m - 1.25) * sc;
  let s = R(0, -100, W, Y(2.4) + 100, "#2c3d5c") + R(0, Y(2.4), W, Y(1.2) - Y(2.4), TILE.paint) + R(0, -100, W, Y(1.2) + 100, "url(#bm-paper)") + R(0, -100, W, Y(2.4) + 100, "url(#bm-paper)") + R(0, Y(2.4) - 10, W, 14, "#3a4e70", `stroke="${INK}" stroke-width="2"`) + (o.pic === 0 ? "" : ((px, py, pw, ph) => R(px, py, pw, ph, "#8a6a4c", `stroke="${INK}" stroke-width="3"`) + R(px + 12, py + 12, pw - 24, ph - 24, "#3d5a86") + `<path d="M${px + 12},${py + ph - 12} L${px + 12},${py + ph * 0.6} Q${px + pw * 0.35},${py + ph * 0.4} ${px + pw * 0.55},${py + ph * 0.58} Q${px + pw * 0.75},${py + ph * 0.48} ${px + pw - 12},${py + ph * 0.62} L${px + pw - 12},${py + ph - 12} Z" fill="#2a4064"/><circle cx="${px + pw * 0.7}" cy="${py + ph * 0.3}" r="${ph * 0.1}" fill="#dfe6c8"/>`)(X(-0.38), Y(2.27), 0.5 * sc, 0.4 * sc)) + tiles(X(-2), Y(1.2), X(2), Y(0) + 420, 0.15 * sc, TILE.mid, TILE.grout, 4);
  // ceiling lamp (off), a reflected candle glow on the far wall
  // the door: frame, leaf swung into the hall, the dark gap (the only near-black)
  const d0 = X(o.doorX ?? 0.32), d1 = d0 + 0.8 * sc, gap = o.gap ?? 0.42;
  s += R(d0 - 14, Y(2.04), d1 - d0 + 28, Y(0) - Y(2.04) + 420, TILE.wood, `stroke="${INK}" stroke-width="2.4"`);
  s += R(d0, Y(2.0), d1 - d0, Y(0) - Y(2.0) + 420, o.hall ?? "#0f1630");
  if (o.hallLight) s += o.hallLight(d0, d1, Y);
  const lx = d0 + (d1 - d0) * gap;   // leaf edge: the leaf hides the left part of the opening
  s += `<path d="M${f(d0)},${f(Y(2.0))} L${f(lx)},${f(Y(2.0) - 22)} L${f(lx)},${f(Y(0) + 446)} L${f(d0)},${f(Y(0) + 420)} Z" fill="#c6c9cc" stroke="${INK}" stroke-width="2.4"/>` + R(lx - 26, (Y(1.0) + Y(1.05)) / 2, 14, 30, "#c9a65a", `stroke="${INK}" stroke-width="1.6"`);
  s += `<path d="M${f(d0 + 20)},${f(Y(1.9))} L${f(lx - 18)},${f(Y(1.9) - 16)} L${f(lx - 18)},${f(Y(1.15) - 6)} L${f(d0 + 20)},${f(Y(1.15))} Z" fill="none" stroke="#9ea3aa" stroke-width="3"/>`;
  // towel rail with a striped towel (coral + cream), folded over the bar
  const tx = X(o.towelX ?? -0.95), tw = 0.42 * sc, ty = Y(1.32);
  s += L(`M${f(tx - 20)},${f(ty)} L${f(tx + tw + 20)},${f(ty)}`, 10, "#b7c0cc") + L(`M${f(tx - 20)},${f(ty)} L${f(tx + tw + 20)},${f(ty)}`, 3, INK, `opacity="0.5"`);
  s += `<path d="M${f(tx)},${f(ty - 6)} L${f(tx + tw)},${f(ty - 6)} L${f(tx + tw + 8)},${f(ty + 0.62 * sc)} Q${f(tx + tw * 0.5)},${f(ty + 0.66 * sc)} ${f(tx - 6)},${f(ty + 0.6 * sc)} Z" fill="#d9775e" stroke="${INK}" stroke-width="2.4"/>`;
  for (const u of [0.18, 0.5]) s += L(`M${f(tx - 2)},${f(ty + u * sc)} Q${f(tx + tw * 0.5)},${f(ty + u * sc + 8)} ${f(tx + tw + 5)},${f(ty + u * sc)}`, 0.05 * sc, "#f1e0c8");
  // a kid's hooded robe on a hook beside the door, a shelf of rolled towels above the rail
  const rx = d0 - 0.36 * sc, ry = Y(1.7);
  if (o.robe) s += `<circle cx="${f(rx)}" cy="${f(ry)}" r="7" fill="#c9a65a" stroke="${INK}" stroke-width="2"/><path d="M${f(rx - 8)},${f(ry + 4)} Q${f(rx - 0.18 * sc)},${f(ry + 0.1 * sc)} ${f(rx - 0.2 * sc)},${f(ry + 0.9 * sc)} L${f(rx + 0.2 * sc)},${f(ry + 0.92 * sc)} Q${f(rx + 0.17 * sc)},${f(ry + 0.1 * sc)} ${f(rx + 8)},${f(ry + 4)} Z" fill="#7aa6c9" stroke="${INK}" stroke-width="2.4"/><path d="M${f(rx - 10)},${f(ry + 2)} Q${f(rx)},${f(ry - 0.12 * sc)} ${f(rx + 10)},${f(ry + 2)} Q${f(rx + 0.09 * sc)},${f(ry + 0.2 * sc)} ${f(rx)},${f(ry + 0.22 * sc)} Q${f(rx - 0.09 * sc)},${f(ry + 0.2 * sc)} ${f(rx - 10)},${f(ry + 2)} Z" fill="#9cc0dc" stroke="${INK}" stroke-width="2"/>` + L(`M${f(rx - 0.05 * sc)},${f(ry + 0.4 * sc)} L${f(rx - 0.07 * sc)},${f(ry + 0.86 * sc)}`, 3, "#5b86ab");
  const sx = X(o.towelX ?? -0.95) - 10, sy = Y(1.78);
  s += R(sx, sy, 0.5 * sc, 10, TILE.wood, `stroke="${INK}" stroke-width="2"`);
  ["#f1e0c8", "#d9775e", "#9cc7c4"].forEach((c, i) => { s += `<path d="M${f(sx + 6 + i * 0.16 * sc)},${f(sy)} a${f(0.075 * sc)},${f(0.06 * sc)} 0 1 1 ${f(0.15 * sc)},0 Z" fill="${c}" stroke="${INK}" stroke-width="2"/>`; });
  return s;
}
// the close mirror view (frame 0, the reflection shots, the earlier dare, the towel): the mirror fills the frame,
// its frame on the left and below, the counter with the candle in front.
//   o { mia {fig params for the reflection} | false, maryArm {wrist, root, k} | false, maryFace {fig params} | false,
//       candle { lit, lean, dip, smoke }, fog [], trails [], door { gap, hallLight }, towel { push 0..1 } , lightA }
export function bathClose(t = 0, o = {}) {
  const mx = 64, my = 150, mw = W + 60, mh = 1320, cyB = 1516, cand = o.candle ?? {}, lit = cand.lit ?? 1, ca = (o.lightA ?? 1) * lit;
  const cx = o.candleX ?? 640, cy = 1608, ck = 11;
  let inner = bathReflection(t, o.door ?? {});
  // the reflected candle (smaller, higher, a little to the right) and its glow on the far wall
  if (lit) inner += candle(cx + 34, 1500, ck * 0.62, t + 0.05, { ...cand, pool: 1.6 });
  if (o.maryBehind) inner += o.maryBehind;
  if (o.mia !== false) inner += `<g filter="url(#bm-glass)">${key("face", fig({ who: "mia", x: 430, y: 3064, k: 16.5, turn: -0.2, look: [0.15, 0], fear: 0.35, mouth: "press", tilt: 7, locks: 0, whites: ["#ece6e0", "#cfd3ea"], under: { col: "#f0b890", a: 0.35 }, lt: { dir: [0.5, 1], col: "#ffb860", a: 0.7 * ca + 0.08, sh: 0.4 }, ...(o.mia ?? {}) }, t).svg)}</g>`;
  if (o.maryFront) inner += o.maryFront;
  // lighting inside the glass: the candle pool + falloff to blue
  inner += glow(cx - 60, 1250, 820, "warm", 0.62 * ca) + shade(cx - 60, 1200, 1300, 0.55, C.night, 1);
  if (!lit) inner += tint(0.38, "#141c3c");
  let palm = null;
  let over = "";
  if (o.maryArm || o.maryPalm) { palm = o.maryPalm ?? glassPalm(o.maryArm); if (o.palmOver) { inner += fog(o.fogIn ?? [], o.trailsIn ?? []); over = palm.svg; } else inner += fog(o.fogIn ?? [], o.trailsIn ?? []) + palm.svg; }
  let s = R(0, 0, W, H, "#4f6f92") + R(0, 0, W, 114, TILE.paint) + R(0, 96, W, 18, "#000", `opacity="0.15"`) + `<path d="M440,30 L640,30 L620,92 L460,92 Z" fill="#d7dfe8" stroke="${INK}" stroke-width="2.4"/>` + R(500, 92, 80, 10, "#b8c0cc", `stroke="${INK}" stroke-width="2"`);
  s += mirror({ x: mx, y: my, w: mw, h: mh, frame: 36, col: TILE.wood, content: inner, fog: o.fog, trails: o.trails, sheenX: 0.42, wallShadow: 0 });
  // towel thrown over the mirror (beat 15): drapes from the top, a hand shape pushing it out from behind
  if (o.towel) s += towelOver(mx, my, mw, mh, t, o.towel);
  // the counter, the basin edge, the tap (with Mia's hair tie), the cup, the toothpaste, the soap, the candle
  s += R(0, cyB, W, 130, TILE.counter) + L(`M0,${cyB + 2} L${W},${cyB + 2}`, 4, INK) + R(0, cyB, W, 10, "#c7c3bb");
  s += `<path d="M0,${cyB + 130} L${W},${cyB + 130} L${W},${H} L0,${H} Z" fill="${TILE.cab}"/>` + L(`M0,${cyB + 130} L${W},${cyB + 130}`, 4, INK) + R(0, cyB + 130, W, 18, "#d9d5cc") + L(`M${W / 2},${cyB + 150} L${W / 2},${H}`, 3, INK) + R(W / 2 - 70, cyB + 210, 20, 60, "#d9c08a", `rx="8" stroke="${INK}" stroke-width="2"`) + R(W / 2 + 50, cyB + 210, 20, 60, "#d9c08a", `rx="8" stroke="${INK}" stroke-width="2"`);
  s += R(70, cyB + 190, W / 2 - 160, H - cyB - 230, "none", `rx="6" stroke="#5f7f9f" stroke-width="5" opacity="0.8"`) + R(W / 2 + 90, cyB + 190, W / 2 - 160, H - cyB - 230, "none", `rx="6" stroke="#5f7f9f" stroke-width="5" opacity="0.8"`);
  s += `<path d="M${W / 2 + 40},${cyB + 236} Q${W / 2 + 120},${cyB + 222} ${W / 2 + 200},${cyB + 240} L${W / 2 + 214},${cyB + 470} Q${W / 2 + 130},${cyB + 488} ${W / 2 + 48},${cyB + 462} Z" fill="#b8708a" stroke="${INK}" stroke-width="3"/>` + L(`M${W / 2 + 46},${cyB + 420} Q${W / 2 + 130},${cyB + 440} ${W / 2 + 211},${cyB + 424}`, 9, "#e8d6c8") + L(`M${W / 2 + 60},${cyB + 250} Q${W / 2 + 80},${cyB + 350} ${W / 2 + 70},${cyB + 450}`, 3, "#8f4f6a", `opacity="0.7"`);
  s += `<path d="M300,${cyB + 130} Q540,${cyB + 40} 780,${cyB + 130} Z" fill="#cfd3d6" stroke="${INK}" stroke-width="3"/>`;
  s += R(510, cyB - 6, 60, 46, "#c9d0da", `rx="10" stroke="${INK}" stroke-width="2.4"`) + `<path d="M520,${cyB + 8} Q520,${cyB - 40} 560,${cyB - 40} L620,${cyB - 40} L620,${cyB - 20} L566,${cyB - 20} Q546,${cyB - 20} 546,${cyB + 8} Z" fill="#d6dce6" stroke="${INK}" stroke-width="2.4"/>` + E(538, cyB - 4, 22, 8, "none", `stroke="#e2667a" stroke-width="7"`);
  s += brushCup(150, cyB + 98, 9) + paste(300, cyB + 104, 7) + pump(930, cyB + 96, 8) + (o.matches !== 0 ? matchbox(770, cyB + 108, 5) : "");
  if (cand.fallen) s += E(cx + 30, cy + 4, 120, 18, "#f3ead6", `stroke="${INK}" stroke-width="2"`) + E(cx - 70, cy + 8, 40, 9, "#f3ead6", `stroke="${INK}" stroke-width="1.6"`) + `<g transform="translate(${cx - 10},${cy - 26}) rotate(-84)">${candle(0, 0, ck, t, { lit: 0 })}</g>` + E(cx + 40, cy + 38, 160, 10, "#000", `opacity="0.25"`);
  else s += candle(cx, cy, ck, t, cand);
  // the candle's light on the counter + frame, falloff, cool fill
  s += glow(cx, cy - 120, 520, "warm", 0.5 * ca) + shade(cx, 1250, 1400, 0.5, C.night, 1);
  // the counter falls off fast: 30 % darker beyond 250 px from the flame (the palm must be the brightest shape)
  if (o.darkCounter) { const gi = uid("dc"); s += `<defs><radialGradient id="${gi}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy - 60}" r="700"><stop offset="0.3" stop-color="#0d1230" stop-opacity="0"/><stop offset="0.42" stop-color="#0d1230" stop-opacity="0.3"/><stop offset="1" stop-color="#0d1230" stop-opacity="0.34"/></radialGradient></defs>` + R(0, cyB - 4, W, H - cyB + 4, `url(#${gi})`); }
  if (!lit) s += tint(0.32, "#141c3c");
  if (o.phoneLight) s += o.phoneLight;
  // MARY-V7 C7 / D11: maryOver = Mary drawn in the OVER layer (before the palm), clipped to the glass, under a #141c3c
  // tint at 0.15 so the palm stays the brightest shape
  if (o.maryOver) { const gc = uid("mo"); over = `<defs><clipPath id="${gc}">${R(mx, my, mw, mh, "#000")}</clipPath></defs><g clip-path="url(#${gc})">${o.maryOver}${R(mx, my, mw, mh, "#141c3c", `opacity="0.15"`)}</g>` + over; }
  return { svg: s, palm, over };
}
export function matchbox(x, y, k) {
  return contact(x, y, k * 6, 0.6) + `<path d="M${f(x - k * 5)},${f(y)} L${f(x - k * 5)},${f(y - k * 2)} L${f(x - k * 3.6)},${f(y - k * 3.2)} L${f(x + k * 6.2)},${f(y - k * 3.2)} L${f(x + k * 5)},${f(y - k * 2)} L${f(x + k * 5)},${f(y)} Z" fill="#c33f36" stroke="${INK}" stroke-width="2"/>` + R(x - k * 5, y - k * 2, k * 10, k * 0.7, "#6a3b2a") +
    L(`M${f(x + k * 6)},${f(y + k * 0.2)} L${f(x + k * 13)},${f(y - k * 0.6)}`, k * 0.55, "#e3c48e") + `<path d="M${f(x + k * 13)},${f(y - k * 0.6)} q${f(k * 1.4)},${f(-k * 0.6)} ${f(k * 1.2)},${f(-k * 1.8)} q${f(-k * 1)},${f(k * 0.4)} ${f(-k * 1.6)},${f(k * 1.4)} Z" fill="#2a1d1a"/>`;
}
// a towel over a mirror: hangs from the top, folds, its hem; push 0..1 = a hand shape pushing it out from behind
export function towelOver(x, y, w, h, t = 0, o = {}) {
  const p = o.push ?? 0, px = o.px ?? x + w * 0.5, py = o.py ?? y + h * 0.5, hem = o.long ? y + h + 44 : y + h * 0.92, k = 1.0 * p, sd = o.litSide ?? 1, out = o.out ?? 0, ap = (i) => clamp(p * 1.6 - 0.14 * i);   // FIX 37: o.long = the drape reaches 44 px past the lower glass rail
  // Fable R2 I: four fingertips on a 300 px arc and a heel; no outline anywhere on the bulge
  const tips = o.hand ? MH.lobes.map(([lx, l, fan]) => [o.hand.x + (lx + fan) * (o.hand.W ?? 190), o.hand.y + (MH.base - l) * (o.hand.W ?? 190)]) : o.long ? [0, 1, 2, 3].map((i) => [px + (i - 1.5) * 44, py - 54 - 14 * (1 - ((i - 1.5) / 1.5) ** 2) + 18 * Math.abs(i - 1.5)]) : [-58, -20, 20, 58].map((d) => [px + 176 * Math.sin(d * D2R) * k, py - 40 * k - 176 * Math.cos(d * D2R) * k]), heel = [px, py + 200 * k], hang = [[x - 30, y], [x + w + 30, y]];
  // the cloth outline: where the hand pushes, the hem edge pulls in toward the bulge
  const pull = 46 * p;
  let s = `<path d="M${f(x - 30)},${f(y)} L${f(x + w + 30)},${f(y)} L${f(x + w + 20 - pull * 0.4)},${f(hem)} Q${f(x + w * 0.7)},${f(hem + 30 - pull)} ${f(x + w * 0.45)},${f(hem + 6 - pull)} Q${f(x + w * 0.2)},${f(hem + 34 - pull)} ${f(x - 24 + pull * 0.4)},${f(hem + 10)} Z" fill="#e7d9b8" stroke="${INK}" stroke-width="3"/>`;
  // terry stripes near the hem, bent 35 px round the bulge
  for (const dy of [-110, -80]) s += L(`M${f(x - 20)},${f(hem + dy - pull * 0.5)} C${f(px - 260)},${f(hem + dy - pull * 0.5)} ${f(px - 140)},${f(hem + dy + 35 * p - pull * 0.5)} ${f(px)},${f(hem + dy + 35 * p - pull * 0.5)} S${f(px + 260)},${f(hem + dy - pull * 0.5)} ${f(x + w + 16)},${f(hem + dy - pull * 0.5)}`, 14, "#6f9fa4", `opacity="0.9"`);
  if (p <= 0) { [0.15, 0.37, 0.71, 0.88].forEach((u, i) => { const fx = x + w * u; s += `<path d="M${f(fx - 6)},${f(y + 20)} L${f(fx + 22)},${f(y + 20)} L${f(fx + 6 + jit(i, 20))},${f(hem - 10)} Z" fill="#b9a988" opacity="0.5"/>`; }); return s; }
  // taut folds: from the fingertips and the heel to the two hanging corners (tapered wedges)
  const wedge = (a, b, wd, col, opa) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = -dy / l * wd, ny = dx / l * wd; return `<path d="M${f(a[0] + nx)},${f(a[1] + ny)} Q${f((a[0] + b[0]) / 2)},${f((a[1] + b[1]) / 2 + 10)} ${f(b[0])},${f(b[1])} Q${f((a[0] + b[0]) / 2)},${f((a[1] + b[1]) / 2 + 16)} ${f(a[0] - nx)},${f(a[1] - ny)} Z" fill="${col}" opacity="${op(opa * p)}"/>`; };
  [[tips[0], hang[0]], [tips[1], hang[0]], [tips[2], hang[1]], [tips[3], hang[1]]].forEach(([a, b], i) => { s += wedge(a, b, 12 + 4 * (i % 2), "#a8946c", 0.55) + wedge([a[0] + 10 * sd, a[1] - 6], b, 4, "#fff6e0", 0.5); });
  // the bulge: a soft far-side shadow, the palm mound and five shaded domes (lit side toward the door), no strokes
  const gd = uid("dm"), gm = uid("pm");
  s += `<defs><radialGradient id="${gd}" cx="${0.5 + 0.22 * sd}" cy="0.32" r="0.72"><stop offset="0" stop-color="#fff6e2"/><stop offset="0.5" stop-color="#eadbb8"/><stop offset="1" stop-color="#a8946c"/></radialGradient><radialGradient id="${gm}" cx="${0.5 + 0.15 * sd}" cy="0.4" r="0.6"><stop offset="0" stop-color="#efe2c2" stop-opacity="0.9"/><stop offset="1" stop-color="#efe2c2" stop-opacity="0"/></radialGradient></defs>`;
  s += `<ellipse cx="${f(px - 40 * sd)}" cy="${f(py + 30)}" rx="${f(190 * k)}" ry="${f(270 * k)}" fill="#3a3248" opacity="${op(0.3 * p)}" filter="url(#bm-b16)"/><ellipse cx="${f(px)}" cy="${f(py + 40 * k)}" rx="${f(170 * k)}" ry="${f(220 * k)}" fill="url(#${gm})"/>`;
  const dome = (cx, cy, r) => `<ellipse cx="${f(cx - sd * r * 0.25)}" cy="${f(cy + r * 0.3)}" rx="${f(r * 1.05)}" ry="${f(r)}" fill="#5a4a50" opacity="${op(0.3 * p)}" filter="url(#bm-b16)"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="url(#${gd})"/>`;
  if (o.hand) {   // MARY-V7 C16: her long hand (MH lobes as finger ridges, capsules 46 px thick) on the palm mound + her FACE
    const hd = o.hand, Wd = hd.W ?? 190, ridge = (cx, cy, wd, len, ang, a) => `<g transform="translate(${f(cx)},${f(cy)}) rotate(${f(ang)})"><rect x="${f(-wd / 2 - sd * wd * 0.2)}" y="${f(-len + wd * 0.3)}" width="${f(wd)}" height="${f(len)}" rx="${f(wd / 2)}" fill="#5a4a50" opacity="${op(0.3 * a)}" filter="url(#bm-b16)"/><rect x="${f(-wd / 2)}" y="${f(-len)}" width="${f(wd)}" height="${f(len)}" rx="${f(wd / 2)}" fill="url(#${gd})"/></g>`;
    const fc = o.face, p2 = fc ? clamp(fc.p ?? 0) : 0;
    if (fc && p2 > 0) {   // the face: one mound 300 x 430, two socket dents, a nose dome, the mouth as a dent; two taut folds to the corners
      const m = [fc.x, fc.y];
      s += wedge([m[0] - 110, m[1] - 120], hang[0], 16 * p2, "#a8946c", 0.55 / Math.max(p, 0.01) * p2) + wedge([m[0] + 110, m[1] - 120], hang[1], 16 * p2, "#a8946c", 0.55 / Math.max(p, 0.01) * p2);
      s += `<ellipse cx="${f(m[0] - 40 * sd)}" cy="${f(m[1] + 40)}" rx="${f(160 * p2)}" ry="${f(225 * p2)}" fill="#3a3248" opacity="${op(0.3 * p2)}" filter="url(#bm-b16)"/><ellipse cx="${f(m[0])}" cy="${f(m[1])}" rx="${f(150 * p2)}" ry="${f(215 * p2)}" fill="url(#${gd})" opacity="${op(p2)}"/>`;
      s += E(m[0] - 62, 745 - 780 + m[1], 46 * p2, 36 * p2, "#7a6a58", `opacity="${op(0.35 * p2)}"`) + E(m[0] + 62, 745 - 780 + m[1], 46 * p2, 36 * p2, "#7a6a58", `opacity="${op(0.35 * p2)}"`);
      s += `<g opacity="${op(p2)}">${dome(m[0], m[1] + 20, 34 * p2)}</g>` + E(m[0], m[1] + 100, 70 * p2, 14 * p2, "#7a6a58", `opacity="${op(0.4 * p2)}"`);
    }
    s += `<ellipse cx="${f(hd.x)}" cy="${f(hd.y - 0.5 * Wd)}" rx="${f(0.62 * Wd * ap(0))}" ry="${f(0.6 * Wd * ap(0))}" fill="url(#${gm})"/>`;
    MH.lobes.forEach(([lx, l, fan], i) => { const r0 = [hd.x + lx * Wd, hd.y + MH.base * Wd], len = l * Wd * ap(i), ang = Math.atan2(fan, l) / D2R; if (len > 4) s += ridge(r0[0], r0[1] + 23, 46 * Math.min(1, ap(i) * 1.5), len + 23, ang, ap(i)); });
    s += dome(hd.x - 0.82 * Wd, hd.y - 0.94 * Wd, 30 * ap(4));
  } else if (o.long) {   // four 42-52 px fingertip domes in a shallow arc at 44 px spacing, a 60 px thumb 115 px down and to the left, one broad low palm bulge; the whole shape comes 25 px toward the camera by the 4th beat
    const g = 1 + 0.1 * out;
    s += `<ellipse cx="${f(px - 20 * sd)}" cy="${f(py + 80)}" rx="${f(150 * ap(0) * g)}" ry="${f(130 * ap(0) * g)}" fill="url(#${gm})"/>`;
    tips.forEach(([cx, cy], i) => { s += dome(cx, cy + 4 * out, (i === 1 || i === 2 ? 26 : 22) * ap(i) * g); });
    s += dome(px - 90, py - 54 + 115, 30 * ap(4) * g);
  } else {
    tips.forEach(([cx, cy], i) => { s += dome(cx, cy, (i === 1 || i === 2 ? 42 : 37) * k); });
    s += dome(heel[0], heel[1] - 30 * k, 78 * k);
  }
  return s;
}

// ================================================================ HERO: FRAME 0 (story beat 0 / shot 1)
// "A pale hand presses on the bathroom mirror from inside, right beside a girl's reflected face." The palm slides
// 160 px toward her cheek from 0.3 s (fingers drag clear streaks through its own fog), the fog ring grows, the
// candle leans toward the glass; Mia breathes (her breath fogs the glass at her mouth) and blinks once, unaware.
export function frame0(t = 0, o = {}) {
  // Fable R1 #1: the hand turned 30 deg, fingers toward her cheek; the forearm reaches in from the right edge 17 deg
  // above level; palm 432 px tall, 60 px from the right edge at t 0; slides 130 px to her cheek from 0.3 s
  const u = ease(clamp((t - 0.3) / 1.6)), sl = u * 180, Wd = 216, ang = -30;   // MARY-V7 C1: the long hand (A11) at W x 0.8
  const wr = (v) => ({ x: 905 - v, y: 1180 - v * 0.1 }), w = wr(sl), ring = 30 + 60 * ease(clamp(t / 1.8)), rt = { x: w.x + 150, y: w.y + 250 };
  const P0 = glassPalm({ wrist: wr(0), root: { x: 1055, y: 1430 }, W: Wd, ang, inGlass: 1 }), P1 = glassPalm({ wrist: w, root: rt, W: Wd, ang, press: 0.85 + 0.15 * u, ring, inGlass: 1, fore: o.fore });
  const trails = sl > 4 ? P0.tips.map((a, i) => ({ d: `M${f(a.x)},${f(a.y)} L${f(P1.tips[i].x)},${f(P1.tips[i].y)}`, w: Wd * 0.2 })) : [];
  const br = 0.5 + 0.5 * Math.sin(t * TAU / 3.4 + 3);
  const fogIn = [{ x: P0.palm.x - 40, y: P0.palm.y - 30, r: 250, a: 0.3, sq: 0.9 }], fogs = [{ x: 410, y: 1085, r: 70 + 36 * br, a: 0.22 + 0.2 * br, sq: 0.6 }];
  const blink = Math.max(0, 1 - Math.abs(t - 1.45) / 0.09);
  const mia = { x: 350, blink, look: [0.12 + 0.1 * u, 0.05], breath: br, tilt: 7, mouth: "press", puff: 1, fear: 0.45, locks: 0, whites: ["#ece6e0", "#cfd3ea"], under: { col: "#f0b890", a: 0.35 }, lt: { dir: [0.5, 1], col: "#ffb860", a: 0.8, sh: 0.5 }, ...(o.mia ?? {}) };
  const r = bathClose(t, { maryPalm: P1, fog: fogs, fogIn, trailsIn: trails, candle: { lit: 1, lean: 0.25 + 0.35 * u }, door: {}, darkCounter: 1, palmOver: 1, ...o, mia });
  // Fable R2 B: the eye whites are drawn after the glass tint and the night grade (an ungraded copy of her eyes,
  // clipped to the two eye openings), so they read #ece6e0 on the candle side, #cfd3ea on the far side
  const cid = uid("ey"), cf = fig({ who: "mia", x: 430, y: 3064, k: 16.5, turn: -0.2, ...mia }, t), copy = cf.svg;
  r.over = `<defs><clipPath id="${cid}">${cf.eyeClip}</clipPath></defs><g clip-path="url(#${cid})">${copy}</g>` + r.over;
  return r;
}

// ================================================================ SET 3: THE LIVING ROOM (sleepover)
// camera 1.3 m high, pitched down (shift lens), looking at the back wall 4.4 m away: the big wall mirror over the
// drawer cabinet (left), the window with curtains over the sofa (centre), the clock; the TV on the right wall.
// state "warm" (earlier: lamp + fairy lights + TV on) | "night" (lamp low, TV black glass, the window a black mirror)
// | "covered" (blankets over the mirror and the TV, every light on). o.win = svg inside the window glass (screen px).
// Fable R1 #12: camera 1.3 m high, pitched down 20 deg; the room is 4 m deep so the bags (1.9 x 0.75 m) sit well in it
export const LR = { cam: { y: 1.3, f: 860, cy: 1180, p: 20 * Math.PI / 180 }, back: 4.0, xl: -2.15, xr: 2.15, ceil: 2.5 };
// a sleeping bag on the floor, foot end near (z0), head end far (z1). o.sit = z where a girl sits up in it: draw
// back, then the girl (fig({ ...bag.seat, legs: "none" })), then front (the bag over her legs + the puffy opening rim)
export function sleepingBag(c, x, z0, z1, col, colS, o = {}) {
  const w = 0.375, P = c.P, zs = o.sit ?? null, hh = 0.17, lin = o.lining ?? "#efe4cf";
  const outline = (za, zb, h0, h1) => { const A = P(x - w, 0.02, zb), B = P(x + w, 0.02, zb), Cc = P(x + w * 0.94, 0.02, za), D = P(x - w * 0.94, 0.02, za), T1 = P(x, h1, zb), T0 = P(x, h0, za); return `M${f(D.x)},${f(D.y)} Q${f(D.x - 10)},${f((D.y + A.y) / 2)} ${f(A.x)},${f(A.y)} Q${f(T1.x)},${f(T1.y - 4)} ${f(B.x)},${f(B.y)} Q${f(Cc.x + 10)},${f((Cc.y + B.y) / 2)} ${f(Cc.x)},${f(Cc.y)} Q${f(T0.x)},${f(T0.y + 40)} ${f(D.x)},${f(D.y)} Z`; };
  const quilt = (za, zb, h) => { let q = ""; for (let i = 1; i < 6; i++) { const z = lerp(zb, za, i / 6), l = P(x - w * 0.97, 0.03, z), r = P(x + w * 0.97, 0.03, z), m = P(x, h, z); q += L(`M${f(l.x)},${f(l.y)} Q${f(m.x)},${f(m.y - 6)} ${f(r.x)},${f(r.y)}`, 2.4, colS, `opacity="0.75"`); } const zA = P(x + w * 0.78, 0.07, zb), zB = P(x + w * 0.74, 0.07, za); return q + L(`M${f(zA.x)},${f(zA.y)} L${f(zB.x)},${f(zB.y)}`, 3, "#e8e0d0", `stroke-dasharray="5 4"`); };
  let back = contact(P(x, 0, (z0 + z1) / 2).x, P(x, 0, (z0 + z1) / 2).y, P(x + w, 0, (z0 + z1) / 2).x - P(x, 0, (z0 + z1) / 2).x + 30, 0.6, 0.3);
  back += `<path d="${outline(z0, z1, hh, 0.06)}" fill="${col}" stroke="${INK}" stroke-width="2.6"/>`;
  // the lining folded back at the head end, the pillow on it
  const F0 = P(x - w, 0.05, z1 - 0.32), F1 = P(x + w, 0.05, z1 - 0.32), A = P(x - w, 0.03, z1), B = P(x + w, 0.03, z1);
  back += `<path d="M${f(A.x)},${f(A.y)} L${f(B.x)},${f(B.y)} L${f(F1.x)},${f(F1.y)} Q${f((F0.x + F1.x) / 2)},${f(F0.y - 10)} ${f(F0.x)},${f(F0.y)} Z" fill="${lin}" stroke="${INK}" stroke-width="2.4"/>`;
  const pw = P(x + 0.3, 0.1, z1 - 0.12).x - P(x - 0.3, 0.1, z1 - 0.12).x, pc = P(x, 0.1, z1 - 0.14);
  back += pillow(pc.x, pc.y, pw, pw * 0.42, o.pillow ?? "#f2ece0", { dent: o.dent ?? 0 });
  if (zs == null) back += quilt(z0, z1 - 0.32, hh);
  let front = "";
  if (zs != null) {
    // the bag over her legs (near part), a lap mound, the puffy opening rim across her waist
    front += `<path d="${outline(z0, zs, hh, 0.22)}" fill="${col}" stroke="${INK}" stroke-width="2.6"/>` + quilt(z0, zs, 0.2);
    // Fable R2 G: the feet, the shins and the knees as FORM: shaded mounds (lit side toward the lamp, shadow side
    // away), only their upper contour inked, so they break the bag's top line; no ovals, no bar
    { const fb = P(x, 0.2, z0 + 0.12), fk = P(x, 0.27, zs - 0.48), sc = P(x + w, 0.2, z0 + 0.12).x - fb.x, sk = P(x + w, 0.27, zs - 0.48).x - fk.x, gid = uid("bg");
      front += `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${mix(col, "#ffffff", 0.22)}"/><stop offset="0.45" stop-color="${col}"/><stop offset="1" stop-color="${colS}"/></linearGradient></defs>`;
      const mound = (cx, cy, rx, ry) => `<path d="M${f(cx - rx)},${f(cy + ry * 0.5)} C${f(cx - rx)},${f(cy - ry * 0.7)} ${f(cx - rx * 0.4)},${f(cy - ry)} ${f(cx)},${f(cy - ry)} C${f(cx + rx * 0.45)},${f(cy - ry)} ${f(cx + rx)},${f(cy - ry * 0.6)} ${f(cx + rx)},${f(cy + ry * 0.5)} Q${f(cx)},${f(cy + ry * 0.9)} ${f(cx - rx)},${f(cy + ry * 0.5)} Z" fill="url(#${gid})"/>` + L(`M${f(cx - rx * 0.92)},${f(cy - ry * 0.05)} C${f(cx - rx * 0.8)},${f(cy - ry * 0.85)} ${f(cx - rx * 0.3)},${f(cy - ry)} ${f(cx + rx * 0.1)},${f(cy - ry)} C${f(cx + rx * 0.5)},${f(cy - ry * 0.95)} ${f(cx + rx * 0.85)},${f(cy - ry * 0.55)} ${f(cx + rx * 0.92)},${f(cy)}`, 2.4, INK, `opacity="0.85"`);
      // shins: one long soft ridge from the feet to the knees (shade only)
      front += `<path d="M${f(fb.x - sc * 0.3)},${f(fb.y)} Q${f((fb.x + fk.x) / 2 - sk * 0.25)},${f((fb.y + fk.y) / 2)} ${f(fk.x - sk * 0.35)},${f(fk.y)} L${f(fk.x + sk * 0.35)},${f(fk.y)} Q${f((fb.x + fk.x) / 2 + sk * 0.3)},${f((fb.y + fk.y) / 2)} ${f(fb.x + sc * 0.3)},${f(fb.y)} Z" fill="url(#${gid})" opacity="0.7"/>`;
      for (const sd of [-1, 1]) front += mound(fk.x + sd * sk * 0.2, fk.y, sk * 0.2, sk * 0.13);
      front += mound(fb.x, fb.y, sc * 0.46, sc * 0.2); }
    const r0 = P(x - w * 0.98, 0.16, zs), r1 = P(x + w * 0.98, 0.16, zs), rm = P(x, 0.3, zs);
    front += `<path d="M${f(r0.x)},${f(r0.y + 8)} Q${f(rm.x)},${f(rm.y - 10)} ${f(r1.x)},${f(r1.y + 8)} Q${f(r1.x + 10)},${f(r1.y + 34)} ${f(r1.x - 8)},${f(r1.y + 40)} Q${f(rm.x)},${f(rm.y + 34)} ${f(r0.x + 8)},${f(r0.y + 40)} Q${f(r0.x - 10)},${f(r0.y + 34)} ${f(r0.x)},${f(r0.y + 8)} Z" fill="${col}" stroke="${INK}" stroke-width="2.6"/>` + L(`M${f(r0.x + 12)},${f(r0.y + 14)} Q${f(rm.x)},${f(rm.y - 2)} ${f(r1.x - 12)},${f(r1.y + 14)}`, 6, lin);
  }
  const hp0 = zs != null ? P(x, 0.1, zs) : null, k = zs != null ? c.k(zs) : c.k(z1);
  return { back, front, seat: hp0 ? { x: hp0.x, y: hp0.y + 76 * k, k } : null, head: P(x, 0.16, z1 - 0.16), k };
}
export function pillow(x, y, w, h, col = "#f2ece0", o = {}) {
  return contact(x, y + h * 0.45, w * 0.55, 0.8) + `<path d="M${f(x - w / 2)},${f(y)} Q${f(x - w / 2 - 6)},${f(y - h / 2)} ${f(x - w / 2 + 10)},${f(y - h * 0.55)} Q${f(x)},${f(y - h * 0.38 + (o.dent ?? 0))} ${f(x + w / 2 - 10)},${f(y - h * 0.55)} Q${f(x + w / 2 + 6)},${f(y - h / 2)} ${f(x + w / 2)},${f(y)} Q${f(x + w / 2 + 6)},${f(y + h / 2)} ${f(x + w / 2 - 10)},${f(y + h * 0.5)} Q${f(x)},${f(y + h * 0.6)} ${f(x - w / 2 + 10)},${f(y + h * 0.5)} Q${f(x - w / 2 - 6)},${f(y + h / 2)} ${f(x - w / 2)},${f(y)} Z" fill="${col}" stroke="${INK}" stroke-width="2.4"/>` + L(`M${f(x - w * 0.3)},${f(y + h * 0.1)} Q${f(x)},${f(y + h * 0.3)} ${f(x + w * 0.25)},${f(y + h * 0.05)}`, 3, mix(col, "#7a6a8a", 0.3), `opacity="0.7"`);
}
export function bunny(x, y, k) {   // Mia's old stuffed bunny, one ear flopped, a darned patch on its tummy
  return contact(x, y, k * 8, 0.7) + `<path d="M${f(x - k * 4)},${f(y - k * 10)} Q${f(x - k * 7)},${f(y - k * 22)} ${f(x - k * 4)},${f(y - k * 24)} Q${f(x - k * 1.6)},${f(y - k * 22)} ${f(x - k * 1.6)},${f(y - k * 11)} Z M${f(x + k * 2)},${f(y - k * 11)} Q${f(x + k * 9)},${f(y - k * 17)} ${f(x + k * 12)},${f(y - k * 13)} Q${f(x + k * 9)},${f(y - k * 10)} ${f(x + k * 3.6)},${f(y - k * 9)} Z" fill="#d9cbbd" stroke="${INK}" stroke-width="2"/>` + E(x, y - k * 4, k * 6.4, k * 5, "#e8ddd0", `stroke="${INK}" stroke-width="2"`) + E(x, y - k * 11.5, k * 5, k * 4.4, "#e8ddd0", `stroke="${INK}" stroke-width="2"`) + `<circle cx="${f(x - k * 1.8)}" cy="${f(y - k * 12)}" r="${f(k * 0.7)}" fill="${INK}"/><circle cx="${f(x + k * 1.8)}" cy="${f(y - k * 12)}" r="${f(k * 0.7)}" fill="${INK}"/>` + E(x, y - k * 10.3, k * 0.9, k * 0.6, "#d98a8a") + R(x - k * 2, y - k * 5.4, k * 4, k * 3.2, "#9cc0dc", `stroke="${INK}" stroke-width="1.4"`) + L(`M${f(x - k * 2)},${f(y - k * 4.4)} h${f(k * 4)} M${f(x - k * 2)},${f(y - k * 3.3)} h${f(k * 4)}`, 1.2, INK, `stroke-dasharray="2 2"`);
}
export function popcorn(x, y, k) {
  let s = contact(x, y, k * 14, 0.8) + `<path d="M${f(x - k * 12)},${f(y - k * 7)} Q${f(x - k * 10)},${f(y)} ${f(x)},${f(y)} Q${f(x + k * 10)},${f(y)} ${f(x + k * 12)},${f(y - k * 7)} Z" fill="#d9584e" stroke="${INK}" stroke-width="2.4"/>`;
  for (let i = 0; i < 16; i++) { const a = hash(i * 3.3), b = hash(i * 7.9); s += `<circle cx="${f(x - k * 11 + a * k * 22)}" cy="${f(y - k * 7.5 - b * k * 3.2)}" r="${f(k * (1.4 + 0.5 * hash(i)))}" fill="#fbf1d6" stroke="${INK}" stroke-width="1.2"/>`; }
  s += L(`M${f(x - k * 11)},${f(y - k * 6)} Q${f(x)},${f(y - k * 4)} ${f(x + k * 11)},${f(y - k * 6)}`, 2, "#f6e3d6", `opacity="0.6"`) + `<circle cx="${f(x + k * 16)}" cy="${f(y - k * 1)}" r="${f(k * 1.4)}" fill="#fbf1d6" stroke="${INK}" stroke-width="1.2"/>`;
  return s;
}
export function livingRoom(t = 0, o = {}) {
  const st = o.state ?? "warm", c = cam(LR.cam), P = c.P, B = LR.back, xl = LR.xl, xr = LR.xr, top = LR.ceil;
  const warm = st === "warm", cov = st === "covered", lampA = warm ? 1 : cov ? 0.9 : 0.75;
  let back = "";
  const wallC = warm ? "#86729c" : cov ? "#7a7aa2" : "#4f5d8e", wallS = mix(wallC, "#1f2756", 0.35);
  // ceiling, walls, floor (wood boards), skirting
  back += c.poly([[xl, top, 0.3], [xr, top, 0.3], [xr, top, B], [xl, top, B]], mix(wallC, "#1f2756", 0.5));
  back += c.poly([[xl, 0, B], [xr, 0, B], [xr, top, B], [xl, top, B]], wallC);
  back += c.poly([[xl, 0, 0.3], [xl, 0, B], [xl, top, B], [xl, top, 0.3]], wallS) + c.poly([[xr, 0, 0.3], [xr, 0, B], [xr, top, B], [xr, top, 0.3]], wallS);
  back += c.poly([[xl, 0, 0.3], [xr, 0, 0.3], [xr, 0, B], [xl, 0, B]], "#8a5d45");
  let boards = ""; for (let i = 0; i <= 18; i++) { const x = lerp(xl, xr, i / 18), a = P(x, 0, B), b = P(x, 0, 0.6); boards += `M${f(a.x)},${f(a.y)} L${f(b.x)},${f(b.y)} `; } back += L(boards, 2, "#6a4434", `opacity="0.7"`);
  back += c.poly([[xl, 0, B - 0.01], [xr, 0, B - 0.01], [xr, 0.1, B - 0.01], [xl, 0.1, B - 0.01]], "#e8e0d0", `stroke="${INK}" stroke-width="1.6"`);
  // the rug (a faded geometric border)
  back += c.poly([[-1.5, 0.005, 1.6], [1.5, 0.005, 1.6], [1.5, 0.005, 3.7], [-1.5, 0.005, 3.7]], "#b0574e", `stroke="${INK}" stroke-width="2"`) + c.poly([[-1.35, 0.006, 1.75], [1.35, 0.006, 1.75], [1.35, 0.006, 3.55], [-1.35, 0.006, 3.55]], "#d9b98a") + c.poly([[-1.2, 0.007, 1.9], [1.2, 0.007, 1.9], [1.2, 0.007, 3.4], [-1.2, 0.007, 3.4]], "#c56b5c");
  // WINDOW (centre-right of the back wall) with curtains on a rod, fairy lights along the rod
  const w0 = P(-0.2, 2.1, B), w1 = P(0.95, 0.98, B), winX = w0.x, winY = w0.y, winW = w1.x - w0.x, winH = w1.y - w0.y;
  back += R(winX - 14, winY - 14, winW + 28, winH + 28, "#e8e0d0", `stroke="${INK}" stroke-width="2.4"`);
  const wid = uid("win"); back += `<clipPath id="${wid}"><rect x="${f(winX)}" y="${f(winY)}" width="${f(winW)}" height="${f(winH)}"/></clipPath><g clip-path="url(#${wid})">` + R(winX, winY, winW, winH, warm ? "#1c2b55" : "#141d3c");
  // the black glass shows the room: the lamp's glow, the sofa back, the girls (o.win adds what the shot needs)
  back += glow(winX + winW * 0.15, winY + winH * 0.45, 70, "warm", 0.6 * lampA) + `<path d="M${f(winX)},${f(winY + winH * 0.8)} Q${f(winX + winW / 2)},${f(winY + winH * 0.72)} ${f(winX + winW)},${f(winY + winH * 0.8)} L${f(winX + winW)},${f(winY + winH)} L${f(winX)},${f(winY + winH)} Z" fill="#2e3552" opacity="0.8"/>` + (o.win ?? "") + (warm ? Array.from({ length: 9 }, (_, i) => `<circle cx="${f(winX + winW * hash(i * 5.3))}" cy="${f(winY + winH * 0.5 * hash(i * 2.1))}" r="${f(1.5 + 1.5 * hash(i))}" fill="#dfeaff" opacity="0.7"/>`).join("") : "");
  back += `<path d="M${f(winX)},${f(winY)} L${f(winX + winW * 0.45)},${f(winY)} L${f(winX)},${f(winY + winH * 0.7)} Z" fill="#fff" opacity="0.05"/></g>` + L(`M${f(winX + winW / 2)},${f(winY)} L${f(winX + winW / 2)},${f(winY + winH)} M${f(winX)},${f(winY + winH * 0.42)} L${f(winX + winW)},${f(winY + winH * 0.42)}`, 9, "#e8e0d0") + R(winX - 24, winY + winH + 8, winW + 48, 16, "#e8e0d0", `stroke="${INK}" stroke-width="2"`);
  const rodY = winY - 40, cl = o.curtains ?? 0;
  back += L(`M${f(winX - 120)},${f(rodY)} L${f(winX + winW + 120)},${f(rodY)}`, 7, "#b08a50") + `<circle cx="${f(winX - 124)}" cy="${f(rodY)}" r="9" fill="#c9a65a" stroke="${INK}" stroke-width="2"/><circle cx="${f(winX + winW + 124)}" cy="${f(rodY)}" r="9" fill="#c9a65a" stroke="${INK}" stroke-width="2"/>`;
  const curtain = (x0, x1, side) => { let p = `<path d="M${f(x0)},${f(rodY)} L${f(x1)},${f(rodY)} Q${f(x1 + side * 10)},${f(winY + winH * 0.6)} ${f(x1 - side * 6)},${f(winY + winH + 40)} L${f(x0)},${f(winY + winH + 40)} Z" fill="#2f6f73" stroke="${INK}" stroke-width="2.4"/>`; for (let i = 1; i < 4; i++) { const fx = lerp(x0, x1, i / 4); p += `<path d="M${f(fx - 4)},${f(rodY + 6)} L${f(fx + 8)},${f(rodY + 6)} L${f(fx + 2 + side * 4)},${f(winY + winH + 36)} L${f(fx - 10 + side * 4)},${f(winY + winH + 36)} Z" fill="#245a5e" opacity="0.8"/>`; } return p; };
  const cw = 90 + cl * winW * 0.5;
  back += curtain(winX - 110, winX - 110 + cw, 1) + curtain(winX + winW + 110, winX + winW + 110 - cw, -1);
  if (warm || cov) for (let i = 0; i < 14; i++) { const x = lerp(winX - 100, winX + winW + 100, i / 13), y = rodY + 10 + 14 * Math.sin(i / 13 * Math.PI * 3) ** 2; back += L(i ? `M${f(lerp(winX - 100, winX + winW + 100, (i - 1) / 13))},${f(rodY + 10 + 14 * Math.sin((i - 1) / 13 * Math.PI * 3) ** 2)} L${f(x)},${f(y)}` : "M0,0", 1.4, "#3a3a4a") + `<circle cx="${f(x)}" cy="${f(y + 4)}" r="4" fill="${["#ffd27a", "#ff9e7a", "#a8e0ff"][i % 3]}"/>` + glow(x, y + 4, 22, "warm", 0.5); }
  // the clock (beat 11) right of the window
  const ck = P(1.62, 1.98, B), cr = 36; back += `<circle cx="${f(ck.x)}" cy="${f(ck.y)}" r="${cr}" fill="#efe7da" stroke="${INK}" stroke-width="3"/><circle cx="${f(ck.x)}" cy="${f(ck.y)}" r="${cr - 5}" fill="none" stroke="#b08a50" stroke-width="3"/>` + Array.from({ length: 12 }, (_, i) => { const a = i * 30 * D2R; return L(`M${f(ck.x + Math.sin(a) * (cr - 9))},${f(ck.y - Math.cos(a) * (cr - 9))} L${f(ck.x + Math.sin(a) * (cr - 14))},${f(ck.y - Math.cos(a) * (cr - 14))}`, 2.4, INK); }).join("") + L(`M${f(ck.x)},${f(ck.y)} l-12,-10 M${f(ck.x)},${f(ck.y)} l${f(Math.sin(t * 0.1) * 22)},${f(-Math.cos(t * 0.1) * 22)}`, 3.4, INK);
  // SOFA under the window
  const so = (x, y, z) => P(x, y, z);
  back += c.poly([[-0.62, 0, B - 0.05], [1.05, 0, B - 0.05], [1.05, 0.85, B - 0.05], [-0.62, 0.85, B - 0.05]], "#4f5f8a", `stroke="${INK}" stroke-width="2.4"`);
  back += c.poly([[-0.62, 0.42, B - 0.62], [1.05, 0.42, B - 0.62], [1.05, 0.42, B - 0.1], [-0.62, 0.42, B - 0.1]], "#5d6f9c") + c.poly([[-0.62, 0, B - 0.62], [1.05, 0, B - 0.62], [1.05, 0.42, B - 0.62], [-0.62, 0.42, B - 0.62]], "#46557d", `stroke="${INK}" stroke-width="2.4"`);
  for (const x of [-0.76, 1.05]) back += c.poly([[x, 0, B - 0.66], [x + 0.15, 0, B - 0.66], [x + 0.15, 0.62, B - 0.66], [x, 0.62, B - 0.66]], "#55658f", `stroke="${INK}" stroke-width="2.2"`);
  const cu = so(-0.25, 0.62, B - 0.2), cu2 = so(0.75, 0.62, B - 0.2);
  back += `<path d="M${f(cu.x - 50)},${f(cu.y + 30)} Q${f(cu.x - 56)},${f(cu.y - 40)} ${f(cu.x)},${f(cu.y - 44)} Q${f(cu.x + 56)},${f(cu.y - 40)} ${f(cu.x + 50)},${f(cu.y + 30)} Z" fill="#d9a948" stroke="${INK}" stroke-width="2.2"/><path d="M${f(cu2.x - 44)},${f(cu2.y + 30)} Q${f(cu2.x - 50)},${f(cu2.y - 34)} ${f(cu2.x)},${f(cu2.y - 38)} Q${f(cu2.x + 50)},${f(cu2.y - 34)} ${f(cu2.x + 44)},${f(cu2.y + 30)} Z" fill="#c76f7c" stroke="${INK}" stroke-width="2.2"/>`;
  // DRAWER CABINET + the BIG MIRROR over it (left of the back wall)
  const m0 = P(-2.0, 2.05, B), m1 = P(-1.0, 0.98, B), mir = { x: m0.x, y: m0.y, w: m1.x - m0.x, h: m1.y - m0.y };
  back += mirror({ ...mir, frame: 16, col: "#b08a50", content: (o.mirror ?? livingMirrorView(mir, st, t)), sheenX: 0.3 });
  if (cov) back += blanketDrape(mir.x - 22, mir.y - 24, mir.w + 44, mir.h + 70, "#8f4f6a", "#6f3a52", t, o.slide ?? 0);
  back += c.poly([[-2.1, 0, B - 0.42], [-0.92, 0, B - 0.42], [-0.92, 0.78, B - 0.42], [-2.1, 0.78, B - 0.42]], "#8a6a4c", `stroke="${INK}" stroke-width="2.4"`) + c.poly([[-2.12, 0.78, B - 0.44], [-0.9, 0.78, B - 0.44], [-0.9, 0.78, B], [-2.12, 0.78, B]], "#a0805e", `stroke="${INK}" stroke-width="2"`);
  for (let i = 0; i < 3; i++) { const y0 = 0.72 - i * 0.22, a = P(-2.04, y0, B - 0.43), b = P(-0.98, y0 - 0.18, B - 0.43), open = (o.drawer && i === 0) ? (o.drawer * 18) : 0; back += R(a.x, a.y + open * 0.4, b.x - a.x, b.y - a.y, "#9a7856", `stroke="${INK}" stroke-width="2"`) + R((a.x + b.x) / 2 - 14, (a.y + b.y) / 2 - 4 + open * 0.4, 28, 8, "#d9c08a", `rx="4" stroke="${INK}" stroke-width="1.4"`); }
  // on the cabinet: a family photo (three faces as simple shapes), a bowl of keys
  const ph = P(-1.75, 0.78, B - 0.2); back += R(ph.x - 22, ph.y - 52, 44, 52, "#c9a65a", `stroke="${INK}" stroke-width="2"`) + R(ph.x - 16, ph.y - 46, 32, 40, "#9cc0dc") + `<circle cx="${f(ph.x - 7)}" cy="${f(ph.y - 30)}" r="5" fill="#ebbb98"/><circle cx="${f(ph.x + 7)}" cy="${f(ph.y - 27)}" r="4" fill="#f4ceb0"/>` + R(ph.x - 12, ph.y - 22, 24, 16, "#7f9c8b");
  const bw = P(-1.25, 0.78, B - 0.2); back += `<path d="M${f(bw.x - 26)},${f(bw.y - 12)} Q${f(bw.x)},${f(bw.y + 6)} ${f(bw.x + 26)},${f(bw.y - 12)} Z" fill="#5f9a9a" stroke="${INK}" stroke-width="2"/>` + L(`M${f(bw.x - 8)},${f(bw.y - 14)} l10,-8`, 3, "#c9a65a");
  // FLOOR LAMP between the cabinet and the sofa
  const lb = P(-0.8, 0, B - 0.25), lt = P(-0.8, 1.55, B - 0.25);
  back += contact(lb.x, lb.y, 30) + E(lb.x, lb.y - 3, 26, 6, "#3a3a4a", `stroke="${INK}" stroke-width="2"`) + L(`M${f(lb.x)},${f(lb.y)} L${f(lt.x)},${f(lt.y)}`, 5, "#3a3a4a") + `<path d="M${f(lt.x - 34)},${f(lt.y + 30)} L${f(lt.x - 22)},${f(lt.y - 18)} L${f(lt.x + 22)},${f(lt.y - 18)} L${f(lt.x + 34)},${f(lt.y + 30)} Z" fill="${lampA > 0 ? "#f6d08a" : "#c9b48a"}" stroke="${INK}" stroke-width="2.4"/>`;
  // TV on the right wall (perspective), on a low unit; a houseplant in the corner
  const u0 = P(1.32, 0.5, B - 0.42), u1 = P(2.08, 0, B - 0.42), ut = P(1.32, 0.5, B);
  back += R(u0.x, u0.y, u1.x - u0.x, u1.y - u0.y, "#7a5a44", `stroke="${INK}" stroke-width="2.2"`) + `<path d="M${f(u0.x)},${f(u0.y)} L${f(ut.x)},${f(ut.y)} L${f(P(2.08, 0.5, B).x)},${f(ut.y)} L${f(u1.x)},${f(u0.y)} Z" fill="#94704f" stroke="${INK}" stroke-width="2"/>` + L(`M${f((u0.x + u1.x) / 2)},${f(u0.y + 8)} L${f((u0.x + u1.x) / 2)},${f(u1.y - 6)}`, 2.4, INK);
  const t0 = P(1.38, 1.32, B - 0.2), t1 = P(2.02, 0.72, B - 0.2), tvR = { x: t0.x, y: t0.y, w: t1.x - t0.x, h: t1.y - t0.y };
  back += R(tvR.x - 8, tvR.y - 8, tvR.w + 16, tvR.h + 16, "#20232e", `rx="6" stroke="${INK}" stroke-width="3"`) + R((t0.x + t1.x) / 2 - 20, t1.y + 8, 40, u0.y - t1.y - 8, "#2a2d38");
  if (warm) back += R(tvR.x, tvR.y, tvR.w, tvR.h, "#5b9fd6") + `<path d="M${f(tvR.x)},${f(tvR.y + tvR.h * 0.62)} Q${f(tvR.x + tvR.w * 0.3)},${f(tvR.y + tvR.h * 0.4)} ${f(tvR.x + tvR.w * 0.6)},${f(tvR.y + tvR.h * 0.58)} T${f(tvR.x + tvR.w)},${f(tvR.y + tvR.h * 0.5)} L${f(tvR.x + tvR.w)},${f(tvR.y + tvR.h)} L${f(tvR.x)},${f(tvR.y + tvR.h)} Z" fill="#7fbf6a"/><circle cx="${f(tvR.x + tvR.w * 0.75)}" cy="${f(tvR.y + tvR.h * 0.25)}" r="${f(tvR.h * 0.12)}" fill="#ffe27a"/>` + glow(tvR.x + tvR.w / 2, tvR.y + tvR.h / 2, 300, "cool", 0.45);
  else back += R(tvR.x, tvR.y, tvR.w, tvR.h, "#141826") + `<path d="M${f(tvR.x + tvR.w * 0.1)},${f(tvR.y)} L${f(tvR.x + tvR.w * 0.3)},${f(tvR.y)} L${f(tvR.x)},${f(tvR.y + tvR.h * 0.5)} L${f(tvR.x)},${f(tvR.y + tvR.h * 0.2)} Z" fill="#fff" opacity="0.07"/>` + glow(tvR.x + tvR.w * 0.2, tvR.y + tvR.h * 0.5, 30, "warm", 0.3);
  if (cov && !o.tvBare) back += blanketDrape(tvR.x - 20, tvR.y - 26, tvR.w + 40, tvR.h + 60, "#4f7f6a", "#3b6252", t, 0);
  const pl = P(1.22, 0, B - 0.3); back += plant(pl.x, pl.y, 5.4, "#4f8a5f");
  // light: the lamp pool, the fairy lights, cool fill elsewhere; covered = every light on (brighter, flatter warm)
  let light = glow(lt.x, lt.y + 40, 520, "warm", 0.6 * lampA) + glow(lt.x, lt.y, 90, "hot", 0.7 * lampA);
  if (cov) light += tint(0.05, "#ffe6b0") + glow(540, 160, 1000, "warm", 0.3);
  light += shade(lt.x + 160, lt.y + 420, 1600, warm ? 0.42 : cov ? 0.25 : 0.68, C.night, 0.9);
  return { c, back, light, mir, tv: tvR, win: { x: winX, y: winY, w: winW, h: winH }, lamp: lt };
}
// what the big living-room mirror shows: the room toward the camera (a door, the hall light, the bags as shapes)
export function livingMirrorView(m, st, t, extra = "") {
  const { x, y, w, h } = m;
  let s = R(x, y, w, h, st === "warm" ? "#6a5f8c" : "#4d5784") + R(x, y + h * 0.78, w, h * 0.22, "#7a5240") + R(x + w * 0.55, y + h * 0.12, w * 0.3, h * 0.66, "#e8e0d0", `stroke="${INK}" stroke-width="1.6"`) + R(x + w * 0.58, y + h * 0.15, w * 0.24, h * 0.63, "#1a2340");
  s += glow(x + w * 0.1, y + h * 0.4, w * 0.4, "warm", st === "warm" ? 0.7 : 0.45);
  return s + extra;
}
// a blanket thrown over a frame: hangs from the top edge, 3-4 soft folds, a lifted hem; slide 0..1 = it slips off
export function blanketDrape(x, y, w, h, col, colS, t = 0, slide = 0, side = 0) {
  const sy = slide * h * 0.9, sk = slide * 30;
  let s = `<path d="M${f(x - 10 + sk)},${f(y + sy)} Q${f(x + w / 2)},${f(y - 16 + sy)} ${f(x + w + 10 + sk)},${f(y + sy)} L${f(x + w + 16)},${f(y + h)} Q${f(x + w * 0.75)},${f(y + h + 24)} ${f(x + w / 2)},${f(y + h - 4)} Q${f(x + w * 0.25)},${f(y + h + 26)} ${f(x - 16)},${f(y + h + 6)} Z" fill="${col}" stroke="${INK}" stroke-width="2.6"/>`;
  [0.2, 0.42, 0.66, 0.84].forEach((u, i) => { const fx = x + w * u; s += `<path d="M${f(fx)},${f(y + 10 + sy)} L${f(fx + w * 0.07)},${f(y + 10 + sy)} L${f(fx + w * 0.03 + jit(i * 2.2, 6))},${f(y + h - 6)} L${f(fx - w * 0.03)},${f(y + h - 6)} Z" fill="${colS}" opacity="0.55"/>`; });
  // a knitted border band along the hem (crisp edge, bends with the hem)
  s += L(`M${f(x - 12)},${f(y + h - 14)} Q${f(x + w * 0.25)},${f(y + h + 6)} ${f(x + w / 2)},${f(y + h - 22)} Q${f(x + w * 0.75)},${f(y + h + 4)} ${f(x + w + 14)},${f(y + h - 18)}`, 10, mix(col, "#ffffff", 0.35), `opacity="0.8" stroke-dasharray="14 6"`);
  return s;
}

// a head alone (close-ups that need no body logic) at (x, y) = head centre, k px per cm. Sol r1 FIX 1: the same
// head / neck / shirt join as fig() (neckGeo). o.neck (truthy; the old number is ignored) draws the neck, o.collar
// (shirt colour) the shirt top: neckline, shoulders dropping 13 deg, collar points meeting at the placket, top button,
// o.collarDots print dots. o.body = the bust's turn in deg (default 0 = front; 35-40 = a 3/4 chest, far collar at 65 %).
// o.rot tilts the HEAD about the neck axis behind the jaw (the bust stays; o.bodyRot tilts the bust); without o.neck the
// head turns about its centre as before.
function collarSvg(g, x0, y0, col, dots, ch, lw, bodyDeg) {
  const Fb = bodyDeg < 0 ? -1 : 1, bu = clamp(Math.abs(bodyDeg) / 80), K = (fr, q, sd) => B3(fr, q, sd, bu), hs = ch.P.hs;
  const shN = -ch.P.shW / hs * K(1, 0.96, 0.42), shF = ch.P.shW / hs * K(1, 0.7, 0.46), X = Fb * x0;
  const NL = neckline(g, X, y0, 1, [shN + 2.6, shF - 2.6]), { nE, fE, capN, capF } = NL, hi = mix(col, "#ffffff", 0.14), sh = mix(col, INK, 0.3), bot = y0 + 46;
  const pts = [nE, [lerp(nE[0], capN[0], 0.4), lerp(nE[1], capN[1], 0.4) - 0.12], capN, [shN, capN[1] + 4.2], [shN + 0.8, bot], [shF - 0.8, bot], [shF, capF[1] + 4.2], capF, [lerp(fE[0], capF[0], 0.4), lerp(fE[1], capF[1], 0.4) - 0.12], ...(NL.r > 0.2 ? [fE, NL.c] : [NL.c])];
  const d = smooth(pts, true, 0.35), id = uid("bc");
  let s = `<path d="${d}" fill="${col}" stroke="${INK}" stroke-width="${f(lw)}" stroke-linejoin="round"/><clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">`;
  s += `<path d="${smooth([[shF - 5, capF[1] + 3], [shF - 3.4, bot], [shF + 4, bot], [shF + 4, capF[1]]])}" fill="${sh}" opacity="0.35"/>`;   // the far side in shade
  for (const [cx, cy, sd] of [[capN[0] + 3, capN[1] + 2.4, -1], [capF[0] - 3 * K(1, 0.7, 0.5), capF[1] + 2.4, 1]]) s += L(`M${f(cx)},${f(cy)} Q${f(cx - sd * 0.9)},${f(cy + 7)} ${f(cx + sd * 0.4)},${f(cy + 16)}`, lw * 0.8, sh, `opacity="0.8"`);   // sleeve seams: the arms hang from the caps
  for (let i = 0; i < dots; i++) { const a = hash(i * 7.1 + 3), b = hash(i * 3.7 + 11), x = NL.c[0] + (i % 2 ? 1 : -1) * (3.5 + a * 9.5), y = y0 + 2.5 + b * 9; s += `<circle cx="${f(x)}" cy="${f(y)}" r="0.75" fill="#fff4d6" stroke="${INK}" stroke-width="${f(lw * 0.5)}"/>`; }
  s += ch.style === "mary" ? `</g>` : L(`M${f(NL.c[0])},${f(NL.plk[1] - 0.6)} L${f(NL.c[0])},${f(bot)}`, lw * 0.8, sh) + `</g><circle cx="${f(NL.c[0])}" cy="${f(NL.plk[1] + 1.4)}" r="0.8" fill="${mix(col, "#ffffff", 0.28)}" stroke="${INK}" stroke-width="${f(lw * 0.6)}"/>`;   // Mary (MARY-V7 A9): a plain band
  if (ch.dress) s += `<path d="M${f(nE[0])},${f(nE[1] + 1)} L${f(nE[0] + 0.7)},${f(g.chin - 2.4)} Q${f(NL.c[0])},${f(g.chin - 0.8)} ${f(fE[0] - 0.7)},${f(g.chin - 2.4)} L${f(fE[0])},${f(fE[1] + 1)} Q${f(NL.c[0])},${f(y0 + 2.4)} ${f(nE[0])},${f(nE[1] + 1)} Z" fill="${col}" stroke="${INK}" stroke-width="${f(lw)}"/>`;
  else s += `<path d="M${f(nE[0])},${f(nE[1])} L${f(NL.ptN[0])},${f(NL.ptN[1])} L${f(NL.plk[0])},${f(NL.plk[1])} Z${NL.r > 0.2 ? ` M${f(fE[0])},${f(fE[1])} L${f(NL.ptF[0])},${f(NL.ptF[1])} L${f(NL.plk[0])},${f(NL.plk[1])} Z` : ""}" fill="${hi}" stroke="${INK}" stroke-width="${f(lw)}" stroke-linejoin="round"/>`;
  return Fb < 0 ? `<g transform="scale(-1,1)">${s}</g>` : s;
}
// where headAt's join lands on screen (px), for a body drawn by the caller under a headAt head: put the shirt's
// neckline centre at .neckline (its ends at .ends, shoulder caps at .caps); the neck reaches .neckBottom under it
export function headJoin(who, x, y, k, o = {}) {
  const ch = CH[who], sc = k * ch.P.hs, body = o.body ?? 0, g = neckGeo(ch, o.th ?? 0, clamp(Math.abs(body) / 80)), gb = neckGeo(ch, body), y0 = g.chin + g.vis, x0 = gb.pv[0] - Math.tan(g.tiltAx * D2R) * (y0 - g.pv[1]) * (body < 0 ? -1 : 1);
  const hs = ch.P.hs, Fb = body < 0 ? -1 : 1, K = (fr, q, sd) => B3(fr, q, sd, clamp(Math.abs(body) / 80)), NL = neckline(g, Fb * x0, y0, 1, [-ch.P.shW / hs * K(1, 0.96, 0.42) + 2.6, ch.P.shW / hs * K(1, 0.7, 0.46) - 2.6]);
  const S2 = ([u, v]) => ({ x: x + Fb * u * sc, y: y + v * sc });
  return { neckline: S2(NL.c), ends: [S2(NL.nE), S2(NL.fE)], caps: [S2(NL.capN), S2(NL.capF)], pivot: { x: x + g.pv[0] * sc, y: y + g.pv[1] * sc }, neckBottom: y + (y0 + 0.14 * g.Hh) * sc, scale: sc };
}
export function headAt(who, x, y, k, o = {}, t = 0) {
  const ch = CH[who], lwPx = o.lwAbs ?? clamp(0.9 + 0.11 * k, 1.5, 4), S0 = S; S = { lw: lwPx / k, hlw: lwPx / k / ch.P.hs, hpx: k * ch.P.hs, lg: null, hg: null };
  let d = "";
  if (o.lt) { const g = lgrad(o.lt.dir[0] * 13, o.lt.dir[1] * 13, -o.lt.dir[0] * 13, -o.lt.dir[1] * 13, o.lt.col ?? C.warm, o.lt.a ?? 0.45, o.lt.sh ?? 0.35); d = g.def; S.hg = g.id; S.ldx = o.lt.dir[0]; }
  const sc = k * ch.P.hs, rot = o.rot ?? 0;
  if (ch.style === "mary") o = { ...o, hang: -rot };   // MARY-V7 D14: her hair hangs plumb under the head's turn
  if (!o.neck) { const out = `<g transform="translate(${f(x)},${f(y)}) rotate(${f(rot)}) scale(${f(sc)})"><defs>${d}</defs>${headSvg(ch, o, t)}</g>`; S = S0; return out; }
  const th = o.th ?? 0, body = o.body ?? 0, g = neckGeo(ch, th, clamp(Math.abs(body) / 80)), gb = neckGeo(ch, body), pv = g.pv, c = Math.cos(rot * D2R), q = Math.sin(rot * D2R);
  const HT = (p) => { const dx = p[0] - pv[0], dy = p[1] - pv[1]; return [pv[0] + dx * c - dy * q, pv[1] + dx * q + dy * c]; }, headTf = `rotate(${f(rot)},${f(pv[0])},${f(pv[1])})`;
  const y0 = g.chin + g.vis, x0 = gb.pv[0] - Math.tan(g.tiltAx * D2R) * (y0 - pv[1]) * (body < 0 ? -1 : 1);
  const hb = `<g transform="${headTf}">${hairOf(ch, th * D2R, Math.sin(th * D2R), Math.cos(th * D2R), o, t, "back")}</g>`;   // the back hair behind the neck + collar (Sol r2 FIX 1: Mia's bob hid her neck: a dark band under the chin)
  if (hb) o = { ...o, hairBack: 0 };
  let inner = neckSvg(g, HT, [x0, y0], 1, { lw: S.hlw, skin: ch.skin, skinS: ch.skinS, face: facePts(ch, o).hd, headTf });
  if (o.collar) inner += collarSvg(g, x0, y0, o.collar, o.collarDots ?? 0, ch, S.hlw, body);
  const out = `<g transform="translate(${f(x)},${f(y)}) scale(${f(sc)})"><defs>${d}</defs>${hb}<g transform="rotate(${f(o.bodyRot ?? 0)},${f(pv[0])},${f(pv[1])})">${inner}</g><g transform="${headTf}">${headSvg(ch, o, t)}</g></g>`;
  S = S0; return out;
}
export const onQuad = (svg, bw, bh, p0, p1, p3) => `<g transform="matrix(${f((p1.x - p0.x) / bw)},${f((p1.y - p0.y) / bw)},${f((p3.x - p0.x) / bh)},${f((p3.y - p0.y) / bh)},${f(p0.x)},${f(p0.y)})">${svg}</g>`;

// ================================================================ SET 5: MOM'S BEDROOM (night: moon through the window, the hall light from the door)
// o { open 0..1 (the wardrobe's mirror door swings open by itself), mirrorMom { sit 0..1, shh 0..1, look }, mia {..} | false, momStir }
export function quiltBed(x, y, w, k, t = 0, o = {}) {
  // bed seen from the long side; head end left. Mom sleeps on her side facing us (A5: dented pillow, head sunk and
  // tilted, the hem curving round her neck, a shoulder lifting the quilt, a body mound with a hip and knees, folds)
  const bh = 46 * k, top = y - bh, br = (o.breath ?? (0.5 + 0.5 * Math.sin(t * TAU / 4.2))) * 0.6 * k;
  let s = contact(x + w / 2, y + 4, w * 0.55, 0.9, 0.08);
  s += R(x - 14 * k, y - 110 * k, 16 * k, 110 * k, "#8a6a4c", `rx="${f(5 * k)}" stroke="${INK}" stroke-width="2.6"`) + R(x - 14 * k, y - 112 * k, 18 * k, 8 * k, "#a0805e", `rx="${f(3 * k)}" stroke="${INK}" stroke-width="2"`);
  s += R(x + w - 6 * k, y - 60 * k, 12 * k, 60 * k, "#8a6a4c", `rx="${f(4 * k)}" stroke="${INK}" stroke-width="2.6"`);
  s += R(x, top + 18 * k, w, bh - 26 * k, "#e9e3d6", `stroke="${INK}" stroke-width="2.4"`) + R(x, y - 10 * k, w, 10 * k, "#8a6a4c", `stroke="${INK}" stroke-width="2.2"`);
  // pillow with a dent under the head
  const px = x + 40 * k, py = top + 8 * k;
  s += pillow(px, py, 70 * k, 30 * k, "#f4efe6", { dent: 6 * k });
  // the sleeper's head on the pillow (sideways), sunk 30 % into it
  const hx = px + 4 * k, hy = py - 6 * k;
  if (o.head !== false) s += headAt("mom", hx, hy, k * 0.98, { th: 0, blink: 1, rot: -78, mouth: "line", lt: { dir: [0.3, -1], col: C.moon, a: 0.35 }, ...(o.face ?? {}) }, t);
  s += `<path d="M${f(px - 34 * k)},${f(py + 6 * k)} Q${f(px)},${f(py + 15 * k)} ${f(px + 34 * k)},${f(py + 6 * k)} L${f(px + 34 * k)},${f(py + 15 * k)} L${f(px - 34 * k)},${f(py + 15 * k)} Z" fill="#f4efe6"/>`;
  // the quilt: hem curves round the neck, the shoulder lifts it, the hip and knees, the feet bump at the end
  const q = [[hx + 4 * k, hy + 9 * k], [hx + 14 * k, hy - 2 * k - br], [hx + 34 * k, hy - 6 * k - br], [hx + 70 * k, hy - 2 * k - br * 0.6], [hx + 104 * k, hy - 12 * k], [hx + 130 * k, hy - 6 * k], [hx + 150 * k, hy - 8 * k], [x + w - 10 * k, top + 20 * k], [x + w + 4 * k, y - 12 * k], [x - 4 * k, y - 10 * k], [x - 2 * k, top + 26 * k], [hx - 10 * k, hy + 16 * k]];
  const qd = smooth(q, true, 0.4), id = uid("q");
  s += `<clipPath id="${id}"><path d="${qd}"/></clipPath><path d="${qd}" fill="#b8a3d0" stroke="${INK}" stroke-width="2.6"/><g clip-path="url(#${id})">`;
  // a sprig pattern in rows that bend over the body mound (shifted 30 px where they cross it)
  for (let r = 0; r < 6; r++) for (let i = 0; i < 16; i++) { const xx = x + i * w / 15 + (r % 2) * w / 30, mound = Math.exp(-(((xx - (hx + 90 * k)) / (60 * k)) ** 2)), yy = top + 10 * k + r * 12 * k - mound * 9 * k; s += `<circle cx="${f(xx)}" cy="${f(yy)}" r="${f(1.6 * k)}" fill="#f4efe6" opacity="0.8"/>`; }
  [[hx + 60 * k, 0.2], [hx + 118 * k, -0.15], [hx + 160 * k, 0.1]].forEach(([fx, sk]) => { s += `<path d="M${f(fx - 1.5 * k)},${f(top + 10 * k)} Q${f(fx + sk * 20 * k + 3 * k)},${f((top + y) / 2)} ${f(fx + sk * 40 * k + 3 * k)},${f(y - 12 * k)} Q${f(fx + sk * 36 * k - 2 * k)},${f((top + y) / 2 + 6 * k)} ${f(fx - 1.5 * k)},${f(top + 10 * k)} Z" fill="#8f7aa8" opacity="0.5"/>`; });
  s += L(`M${f(hx + 2 * k)},${f(hy + 10 * k)} Q${f(hx + 10 * k)},${f(hy + 3 * k)} ${f(hx + 22 * k)},${f(hy + 1 * k - br)}`, 3 * k, "#6f5a8a", `opacity="0.55"`);
  s += `<path d="${smooth([[hx + 14 * k, hy - 2 * k - br], [hx + 34 * k, hy - 6 * k - br], [hx + 70 * k, hy - 2 * k], [hx + 104 * k, hy - 12 * k], [hx + 130 * k, hy - 6 * k], [hx + 150 * k, hy - 8 * k]], false)}" fill="none" stroke="#e6dcf0" stroke-width="${f(3 * k)}" opacity="0.7"/></g>`;
  // her hand on top of the quilt near her face (simple, attached under the hem)
  if (o.hand) s += `<g filter="url(#bm-ol1.5)">${attachedArm({ root: { x: hx + 40 * k, y: hy + 16 * k }, hand: { x: hx + 18 * k, y: hy + 6 * k }, scale: 7.4 * k / 176, sleeve: C.oPj, skin: C.oSkin, pose: "grip", look: "simple" })}</g>`;
  return { svg: s, head: { x: hx, y: hy }, shoulder: { x: hx + 26 * k, y: hy - 4 * k } };
}
export function momRoom(t = 0, o = {}) {
  let s = R(0, 0, W, H, "#4b5a8e") + R(0, 1330, W, 590, "#5a4a5e");
  let fb = ""; for (let i = 0; i < 9; i++) fb += `M${f(-200 + i * 180)},1330 L${f(-900 + i * 340)},1920 `; s += L(fb, 2, "#463a4c", `opacity="0.8"`) + R(0, 1312, W, 22, "#e8e0d0", `stroke="${INK}" stroke-width="2"`);
  // window (left) with sheer curtains; the moon makes a stripe patch across the bed and floor
  s += R(60, 360, 300, 460, "#e8e0d0", `stroke="${INK}" stroke-width="2.4"`) + R(76, 376, 268, 428, "#22305e") + `<circle cx="270" cy="470" r="46" fill="#dfeaff"/>` + glow(270, 470, 160, "cool", 0.7) + L(`M210,376 L210,804 M76,590 L344,590`, 10, "#e8e0d0");
  s += `<path d="M40,330 L130,330 Q120,800 150,1312 L40,1312 Z M380,330 L290,330 Q310,800 280,1312 L380,1312 Z" fill="#dfe6f2" opacity="0.55" stroke="${INK}" stroke-width="2"/>` + L(`M30,330 L390,330`, 6, "#b08a50") + L(`M80,360 Q75,800 95,1300 M335,360 Q345,800 330,1300`, 8, "#c9d2e6", `opacity="0.5"`);
  // her dressing gown on a hook by the wardrobe: a rounded shoulder, a hanging belt, the hem
  s += `<circle cx="560" cy="520" r="10" fill="#c9a65a" stroke="${INK}" stroke-width="2"/><path d="M552,526 Q470,560 462,700 L450,1150 Q560,1185 676,1150 L650,700 Q646,560 568,526 Z" fill="#764e61" stroke="${INK}" stroke-width="2.6"/><path d="M560,540 Q540,700 548,1160" fill="none" stroke="#573747" stroke-width="5" opacity="0.8"/><path d="M470,760 L650,760" stroke="#a18c96" stroke-width="12" opacity="0.8"/><path d="M600,760 Q620,880 590,960 M612,760 Q640,870 628,940" fill="none" stroke="#a18c96" stroke-width="9"/>` + contact(560, 1312, 90, 0.4, 0.1);
  // the open bedroom door (right of the bed) is behind the camera: its hall light is a warm wedge on the floor + wall
  s += `<path d="M640,1920 L860,1330 L1000,1330 L1080,1600 L1080,1920 Z" fill="#ffcf8a" opacity="0.22"/>` + glow(900, 1500, 420, "warm", 0.35);
  // shelf headboard: a reading lamp (off), a book face down, a water glass, a small clock, a photo of Mia
  s += R(20, 1110, 300, 22, "#a0805e", `stroke="${INK}" stroke-width="2.2"`);
  s += `<path d="M40,1110 L56,1050 L96,1050 L112,1110 Z" fill="#d9cdb6" stroke="${INK}" stroke-width="2.2"/>` + `<path d="M130,1110 L196,1098 L210,1110 Z" fill="#5f7fa6" stroke="${INK}" stroke-width="1.8"/>` + R(218, 1070, 22, 40, "#cfe6ee", `opacity="0.6" stroke="${INK}" stroke-width="1.8"`) + `<circle cx="280" cy="1090" r="18" fill="#efe7da" stroke="${INK}" stroke-width="2"/>` + L(`M280,1090 l0,-11 M280,1090 l8,4`, 2.4, INK);
  s += R(150, 1040, 50, 44, "#c9a65a", `stroke="${INK}" stroke-width="2"`) + R(156, 1046, 38, 32, "#f4ceb0") + `<circle cx="175" cy="1058" r="8" fill="${C.mHair}"/>` + R(165, 1066, 20, 12, C.mPj);
  // WARDROBE (right) with a mirror door that swings open by itself
  const wx = 740, wy = 470, ww = 320, wh = 850, op1 = o.open ?? 0;
  s += R(wx, wy, ww, wh, "#8a6a4c", `stroke="${INK}" stroke-width="2.6"`) + R(wx - 10, wy - 22, ww + 20, 26, "#a0805e", `stroke="${INK}" stroke-width="2.2"`) + R(wx + 12, wy + 20, ww - 24, wh - 40, "#2a2030");
  s += `<path d="M${wx + 30},${wy + 60} L${wx + 200},${wy + 60}" stroke="#6a6a7a" stroke-width="5"/>` + [0, 1, 2, 3].map((i) => `<path d="M${wx + 50 + i * 40},${wy + 60} l-24,40 l24,${180 + i * 30} l28,0 l0,${-(180 + i * 30)} l-4,-40 Z" fill="${["#7f9c8b", "#c97a88", "#5d6f86", "#e3d9d0"][i]}" stroke="${INK}" stroke-width="1.6"/>`).join("");
  // the door hinged on the right edge: closed = flat over the front; open = swung toward us (a narrower quad)
  const hx = wx + ww, dw = ww * lerp(1, 0.72, op1), lean = 120 * op1, p0 = { x: hx - dw, y: wy + 6 - lean * 0.25 }, p1 = { x: hx, y: wy + 6 }, p3 = { x: hx - dw, y: wy + wh - 6 + lean * 0.35 };
  const mb = 280, mh = 700, mInner = (o.mirrorView ?? momMirrorView)(mb, mh, t, o);
  s += onQuad(R(0, 0, mb, mh, "#8a6a4c", `stroke="${INK}" stroke-width="${f(3 / Math.max(0.4, dw / ww))}"`) + mirror({ x: 24, y: 24, w: mb - 48, h: mh - 48, frame: 0, content: mInner, sheenX: 0.5, wallShadow: 0 }) + R(10, mh / 2 - 30, 10, 60, "#d9c08a", `rx="4"`), mb, mh, p0, p1, p3);
  s += contact(wx + ww / 2, wy + wh + 6, ww * 0.6, 0.8, 0.08);
  // the BED along the back wall, head end left
  const bed = quiltBed(36, 1610, 860, 4.2, t, o);
  s += bed.svg;
  // a chair with a cardigan draped over it, in the right corner
  return { svg: s, bed, light: glow(280, 600, 700, "cool", 0.25) + shade(420, 1100, 1300, 0.45, C.night, 0.9), mirror: { p0, p1, p3 } };
}
// what the wardrobe's mirror door shows: the bed from the other side, Mom SITTING UP in it (the real Mom sleeps)
export function momMirrorView(bw, bh, t, o = {}) {
  const m = o.mirrorMom ?? {}, sit = m.sit ?? 1, shh = m.shh ?? 0, k = m.k ?? bw / 104, fx = m.fx ?? bw * 0.52, base = m.base ?? bh * 0.66;
  let s = R(0, 0, bw, bh, "#3f4c7e") + glow(bw * 0.25, bh * 0.25, bw * 0.6, "cool", 0.4);
  // the headboard shelf behind her (mirrored: lamp right, book, the photo of Mia) and the dented empty pillow
  const hy = base - 70 * k;
  s += R(-10, hy, bw + 20, 3.6 * k, "#a0805e", `stroke="${INK}" stroke-width="2"`) + `<path d="M${f(bw - 40 * k)},${f(hy)} L${f(bw - 36 * k)},${f(hy - 12 * k)} L${f(bw - 24 * k)},${f(hy - 12 * k)} L${f(bw - 20 * k)},${f(hy)} Z" fill="#d9cdb6" stroke="${INK}" stroke-width="2"/>` + R(fx - 46 * k, hy - 10 * k, 11 * k, 10 * k, "#c9a65a", `stroke="${INK}" stroke-width="2"`) + R(fx - 44 * k, hy - 8 * k, 7 * k, 6 * k, "#f4ceb0");
  s += pillow(fx - 2 * k, base - 46 * k, 60 * k, 22 * k, "#f4efe6", { dent: 5 * k });
  if (sit > 0) {
    const fy = base + 10 * k - (1 - sit) * 60 * k, wN = shh > 0 ? [lerp(-12, 2, shh), lerp(-96, -134, shh)] : [-6, -100];
    s += `<g filter="url(#bm-glass)">${fig({ who: "mom", x: fx, y: fy, k, turn: -0.12, legs: "none", fear: 0, open: 1.05, whiteTop: 1, stare: 1, look: [-0.45, 0.05], mouth: "line", lt: { dir: [-0.6, -0.6], col: C.moon, a: 0.4 }, wN, hN: shh > 0.3 ? "point" : "grip", eN: -1 }, t).svg}</g>`;
  }
  // the quilt bunched at her waist: lumpy top edge, a knee mound on the right, dots, three fold wedges
  const qy = base - 6 * k, id = uid("mq"), qd = `M-20,${f(qy + 6 * k)} Q${f(bw * 0.22)},${f(qy - 4 * k)} ${f(fx - 14 * k)},${f(qy + 2 * k)} Q${f(fx + 6 * k)},${f(qy - 6 * k)} ${f(fx + 22 * k)},${f(qy - 2 * k)} Q${f(fx + 40 * k)},${f(qy - 20 * k)} ${f(fx + 60 * k)},${f(qy - 8 * k)} Q${f(bw)},${f(qy + 2 * k)} ${bw + 20},${f(qy + 8 * k)} L${bw + 20},${bh + 10} L-20,${bh + 10} Z`;
  s += `<clipPath id="${id}"><path d="${qd}"/></clipPath><path d="${qd}" fill="#b8a3d0" stroke="${INK}" stroke-width="2.6"/><g clip-path="url(#${id})">`;
  for (let r = 0; r < 14; r++) for (let i = 0; i < 12; i++) { const xx = (i + (r % 2) * 0.5) * bw / 10, mound = Math.exp(-(((xx - (fx + 44 * k)) / (22 * k)) ** 2)), yy = qy - 6 * k + r * 9 * k - mound * 6 * k; s += `<circle cx="${f(xx)}" cy="${f(yy)}" r="${f(1.3 * k)}" fill="#f4efe6" opacity="0.8"/>`; }
  [[fx - 30 * k, -0.2], [fx + 8 * k, 0.15], [fx + 34 * k, -0.1]].forEach(([wx, sk]) => { s += `<path d="M${f(wx - 2 * k)},${f(qy + 2 * k)} Q${f(wx + sk * 30 * k)},${f(qy + 24 * k)} ${f(wx + sk * 50 * k + 4 * k)},${f(qy + 46 * k)} Q${f(wx + sk * 40 * k - 3 * k)},${f(qy + 22 * k)} ${f(wx - 2 * k)},${f(qy + 2 * k)} Z" fill="#8f7aa8" opacity="0.55"/>`; });
  return s + `</g>`;
}

// ================================================================ SET 2: THE UPSTAIRS HALL (night, a tall hall mirror)
// seen across the 1.1 m hall from a bedroom doorway (its frame at the edges). The moon from the landing window (left)
// lays a patch on the wall + runner. o.refl = what the mirror shows (default: the opposite wall + doorway)
export function hall(t = 0, o = {}) {
  const fy = 1560;
  let s = R(0, 0, W, H, "#56689c") + R(0, 0, W, 120, "#3e4c7c") + R(0, fy, W, H - fy, "#5a3f3c") + R(0, fy - 24, W, 24, "#e8e0d0", `stroke="${INK}" stroke-width="2"`);
  let tr = ""; for (let i = -6; i < 14; i++) tr += `M${i * 120},120 L${i * 120 + 1440},${fy - 24} M${i * 120 + 1440},120 L${i * 120},${fy - 24} `; s += L(tr, 2, "#6677aa", `opacity="0.35"`);
  s += `<path d="M0,420 L360,470 L380,1290 L0,1380 Z" fill="#b9cdf0" opacity="0.28"/>`;
  // the runner: deep red with a cream border and a row of diamonds
  s += `<path d="M0,${fy + 40} L1080,${fy + 40} L1080,${fy + 240} L0,${fy + 240} Z" fill="#8c2f38"/>` + L(`M0,${fy + 60} L1080,${fy + 60} M0,${fy + 220} L1080,${fy + 220}`, 6, "#e3cfa0", `opacity="0.7"`);
  for (let i = 0; i < 10; i++) { const cx = 60 + i * 110, cy = fy + 140; s += `<path d="M${cx - 34},${cy} L${cx},${cy - 50} L${cx + 34},${cy} L${cx},${cy + 50} Z" fill="#c9a65a" opacity="0.75"/><path d="M${cx - 14},${cy} L${cx},${cy - 20} L${cx + 14},${cy} L${cx},${cy + 20} Z" fill="#5a1f28"/>`; }
  // left: a peg rail with Mom's rounded winter coat and a scarf; two photos above
  [[70, 300, 150, 110, "#9cc0dc", "#e3cf9a", 0], [240, 290, 100, 130, "#9dc29a", "#8a6a4c", 1]].forEach(([x, y, w, h, a, b, i]) => { s += R(x, y, w, h, "#c9a65a", `stroke="${INK}" stroke-width="2.4"`) + R(x + 8, y + 8, w - 16, h - 16, a) + (i === 0 ? R(x + 8, y + h * 0.6, w - 16, h * 0.4 - 8, b) : `<circle cx="${x + w / 2}" cy="${y + h / 2 + 6}" r="${Math.min(w, h) * 0.22}" fill="${b}"/>`); });
  s += R(30, 520, 330, 26, "#a0805e", `stroke="${INK}" stroke-width="2.2"`) + [80, 190, 300].map((x) => `<circle cx="${x}" cy="560" r="10" fill="#c9a65a" stroke="${INK}" stroke-width="2"/>`).join("");
  if (!o.coatOver) s += `<path d="M190,566 Q120,580 96,660 Q80,760 92,1000 Q96,1120 112,1160 Q190,1186 270,1160 Q288,1120 290,1000 Q300,760 284,660 Q262,580 190,566 Z" fill="#7a6a58" stroke="${INK}" stroke-width="2.6"/>` + L(`M190,600 L190,1160`, 3, "#5a4c3e") + [700, 820, 940, 1060].map((y) => `<circle cx="204" cy="${y}" r="7" fill="#d9c08a" stroke="${INK}" stroke-width="1.6"/>`).join("") + `<path d="M96,700 Q70,860 84,1040 L106,1040 Q100,860 120,700 Z M284,700 Q310,860 296,1040 L274,1040 Q280,860 262,700 Z" fill="#6a5c4c" stroke="${INK}" stroke-width="2"/>`;
  s += `<path d="M300,566 Q330,700 318,860 L346,860 Q352,700 310,566 Z" fill="#c97a88" stroke="${INK}" stroke-width="2"/>` + contact(190, fy - 22, 120, 0.4, 0.1);
  // right: the door to the bathroom stairs side (panelled, closed), its frame and brass knob; a light switch
  s += R(790, 380, 290, fy - 24 - 380, TILE.wood, `stroke="${INK}" stroke-width="2.6"`) + R(812, 400, 270, fy - 24 - 400, "#c9c2b4", `stroke="${INK}" stroke-width="2.4"`) + R(844, 440, 200, 420, "none", `stroke="#a39c8e" stroke-width="5"`) + R(844, 920, 200, 520, "none", `stroke="#a39c8e" stroke-width="5"`) + `<circle cx="836" cy="980" r="14" fill="#c9a65a" stroke="${INK}" stroke-width="2"/>`;
  s += R(756, 900, 22, 40, "#efe7da", `rx="4" stroke="${INK}" stroke-width="1.6"`);
  // the TALL MIRROR, hung 0.25 m above the skirting: a slim frame, a bevel, two gloss bands
  const m = { x: 410, y: 330, w: 320, h: 1016 };
  s += mirror({ ...m, frame: 26, col: "#a0805e", content: (o.refl ?? hallReflection(m, t, o)), sheen: 0, tintA: 0.05 });
  s += R(m.x + 5, m.y + 5, m.w - 10, m.h - 10, "none", `stroke="#c9d3e6" stroke-width="10" opacity="0.45"`) + `<g opacity="0.18"><path d="M${m.x + 150},${m.y} L${m.x + 190},${m.y} L${m.x + 10},${m.y + 420} L${m.x},${m.y + 420} L${m.x},${m.y + 350} Z" fill="#fff"/><path d="M${m.x + 236},${m.y} L${m.x + 250},${m.y} L${m.x},${m.y + 590} L${m.x},${m.y + 556} Z" fill="#fff"/></g>`;
  s += contact(m.x + m.w / 2, m.y + m.h + 40, 140, 0.35, 0.08);
  // Fable R2 I (b15): Mom's coat taken off the rail and hung over the hall mirror by its loop
  if (o.coatOver) { const c = m.x + m.w / 2, y0 = m.y - 14; s += L(`M${c - 14},${y0 + 8} Q${c},${y0 - 22} ${c + 14},${y0 + 8}`, 4, "#5a4c3e") + `<path d="M${c},${y0 + 6} Q${c - 96},${y0 + 16} ${c - 146},${y0 + 110} Q${c - 172},${y0 + 220} ${c - 166},${y0 + 600} Q${c - 164},${y0 + 840} ${c - 150},${y0 + 930} Q${c},${y0 + 968} ${c + 150},${y0 + 930} Q${c + 164},${y0 + 840} ${c + 166},${y0 + 600} Q${c + 172},${y0 + 220} ${c + 146},${y0 + 110} Q${c + 96},${y0 + 16} ${c},${y0 + 6} Z" fill="#7a6a58" stroke="${INK}" stroke-width="2.6"/>` + `<path d="M${c - 40},${y0 + 12} L${c},${y0 + 150} L${c + 40},${y0 + 12} Z" fill="#5a4c3e" stroke="${INK}" stroke-width="2"/>` + L(`M${c},${y0 + 150} L${c},${y0 + 940} M${c - 110},${y0 + 160} Q${c - 130},${y0 + 500} ${c - 118},${y0 + 880} M${c + 110},${y0 + 160} Q${c + 130},${y0 + 500} ${c + 118},${y0 + 880}`, 3, "#5a4c3e") + [300, 470, 640, 810].map((y) => `<circle cx="${c + 14}" cy="${y0 + y}" r="8" fill="#d9c08a" stroke="${INK}" stroke-width="2"/>`).join("") + contact(c, y0 + 950, 150, 0.3, 0.08); }
  return { svg: s, mirror: m, floorY: fy, light: glow(160, 860, 700, "cool", 0.35) + shade(300, 900, 1300, 0.45, C.night, 1.2) };
}
export function hallReflection(m, t, o = {}) {
  // the opposite wall (flipped): its doorway (dark, where the camera stands), two pictures, the trellis; no floor
  let s = R(m.x, m.y, m.w, m.h, "#4c5d92");
  let tr = ""; for (let i = -4; i < 8; i++) tr += `M${m.x + i * 90},${m.y} L${m.x + i * 90 + 900},${m.y + m.h} M${m.x + i * 90 + 900},${m.y} L${m.x + i * 90},${m.y + m.h} `; s += L(tr, 2, "#6677aa", `opacity="0.3"`);
  s += R(m.x + m.w * 0.3, m.y + m.h * 0.2, m.w * 0.6, m.h * 0.85, "#e8e0d0", `stroke="${INK}" stroke-width="2"`) + R(m.x + m.w * 0.34, m.y + m.h * 0.23, m.w * 0.52, m.h * 0.85, "#1e2648");
  // two pictures, mirror-flipped: a sailboat leaning the "wrong" way, a small portrait
  const px = m.x + 14, py = m.y + 120; s += R(px, py, 70, 90, "#c9a65a", `stroke="${INK}" stroke-width="2"`) + R(px + 6, py + 6, 58, 78, "#9cc0dc") + `<path d="M${px + 44},${py + 62} L${px + 44},${py + 18} L${px + 18},${py + 58} Z" fill="#f2ece0"/>` + R(px + 14, py + 62, 40, 8, "#8a6a4c");
  s += R(m.x + m.w - 70, m.y + 60, 56, 56, "#c9a65a", `stroke="${INK}" stroke-width="2"`) + R(m.x + m.w - 64, m.y + 66, 44, 44, "#f2d6c6") + `<circle cx="${m.x + m.w - 42}" cy="${m.y + 86}" r="9" fill="#93653d"/>`;
  s += `<path d="M${m.x},${m.y + m.h * 0.3} L${m.x + m.w * 0.28},${m.y + m.h * 0.34} L${m.x + m.w * 0.26},${m.y + m.h} L${m.x},${m.y + m.h} Z" fill="#b9cdf0" opacity="0.22"/>`;
  return s + (o.reflFig ?? "");
}

// ================================================================ SET 1b: THE BATHROOM, REVERSE (from the mirror toward the door)
// Mia's back + shoulder big in the foreground (left), the door ajar, Zoe's face in the crack lit by her phone;
// a sliver of mirror at the right edge (the palm slides back into the dark there). o.zoe 0..1, o.dark (candle out)
// FIX 2 (Sol R1): the door the way Sol set it: left jamb x 390, free leaf edge x 650 (a 260 px gap), Zoe 0.45 H behind the threshold,
// torso turned 38 deg: the near shoulder (462, 1080), a 62 px stripe of dark hall to its left, the leaf hides the far shoulder, arm and hip;
// the phone-side arm shows its elbow: shoulder (462,1080) -> elbow (474,1280) -> wrist (534,1150), phone 76 x 132 at (556,1135) tilted 8 deg.
export const DOOR = { dx: 390, dw: 570, gap: 260, dy: 180, dh: 1500 };
export function zoeBody(hx, t = 0, o = {}) {
  const sw = o.sw ?? 0, gid = uid("zb"), px = hx - 530, J = headJoin("zoe", hx, o.zy ?? 860, 14.3, { th: 12, body: 38 }), e0 = J.ends[0], e1 = J.ends[1], nl = J.neckline;   // the neckline comes from headJoin (new neck + shoulders)
  const P = (x, y) => `${f(x + px)},${f(y)}`;
  let s = `<defs><linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="0" y1="1250" x2="0" y2="1800"><stop offset="0" stop-color="#121a36" stop-opacity="0"/><stop offset="1" stop-color="#121a36" stop-opacity="0.9"/></linearGradient></defs>`;
  // the torso: shoulder cap rounds out of the neck, tapered into the hall shadow below (the leaf masks everything right of x 650)
  s += `<path d="M${f(e0.x)},${f(e0.y - 2)} C${P(472, 1032)} ${P(452, 1054)} ${P(450, 1100)} C${P(446, 1180)} ${P(450, 1300)} ${P(462, 1500)} L${P(492, 1800)} L${P(500, 2100)} L${P(780, 2100)} L${P(740, 1300)} C${P(736, 1180)} ${P(730, 1100)} ${P(700, 1076)} C${P(660, 1052)} ${f(e1.x + 30)},${f(e1.y + 6)} ${f(e1.x)},${f(e1.y - 2)} Z" fill="${C.zPj}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>`;
  s += `<path d="M${f(e0.x)},${f(e0.y - 1)} Q${f(nl.x)},${f(nl.y + 34)} ${f(e1.x)},${f(e1.y - 1)} Z" fill="${C.zSkin}"/>`;
  s += `<path d="M${f(e0.x)},${f(e0.y)} Q${f(nl.x)},${f(nl.y + 34)} ${f(e1.x)},${f(e1.y)}" fill="none" stroke="${C.zPjS}" stroke-width="6"/><path d="M${f(e0.x)},${f(e0.y)} L${f(e0.x - 12)},${f(e0.y + 22)} L${f(nl.x - 40)},${f(nl.y + 34)} Z M${f(e1.x)},${f(e1.y)} L${f(e1.x + 12)},${f(e1.y + 22)} L${f(nl.x + 36)},${f(nl.y + 34)} Z" fill="${C.zPjHi}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`;
  for (let i = 0; i < 9; i++) s += `<circle cx="${f(px + 470 + 120 * hash(i * 3.3) + 40 * (i % 3))}" cy="${f(1130 + 40 * i + 30 * hash(i))}" r="6" fill="#fff4d6" opacity="0.8"/>`;
  s += `<rect x="${f(px + 380)}" y="1250" width="460" height="860" fill="url(#${gid})"/>`;
  // the phone-side arm: upper arm hangs from the shoulder, the elbow tucks in front of the ribs, the forearm comes up to the phone
  const sh = [462, 1080], el = [474 + 2 * sw, 1280], wr = [534, 1150 + 3 * sw], seg = (a, b, w) => `<path d="M${P(a[0], a[1])} L${P(b[0], b[1])}" stroke="${INK}" stroke-width="${w + 7}" stroke-linecap="round" fill="none"/><path d="M${P(a[0], a[1])} L${P(b[0], b[1])}" stroke="${C.zPj}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
  s += seg(sh, el, 76) + seg(el, wr, 62) + `<path d="M${P(el[0] - 18, el[1] - 26)} Q${P(el[0] + 6, el[1] - 12)} ${P(el[0] + 22, el[1] - 34)}" fill="none" stroke="${C.zPjS}" stroke-width="4" stroke-linecap="round"/>`;
  s += `<ellipse cx="${f(px + 548)}" cy="1156" rx="38" ry="30" transform="rotate(-24 ${f(px + 548)} 1156)" fill="${C.zSkin}" stroke="${INK}" stroke-width="3.5"/>`;
  s += glow(px + 594, 1090, 230, "phone", 0.5) + phone(px + 556, 1135, 76, 132, { glass: "#e6f1ff", rot: 8 });
  s += `<ellipse cx="${f(px + 566)}" cy="1196" rx="13" ry="24" transform="rotate(-14 ${f(px + 566)} 1196)" fill="${C.zSkin}" stroke="${INK}" stroke-width="3"/>`;
  return s;
}
// Sol r2 FIX 1 (shots 2, 2b, 11): the shirt's V neckline drawn OVER Zoe's neck (after headAt), so the neck's square base is hidden
// and the collar overlaps both neck edges by ov world px (12 px on screen: 11 at the door wides, 7.5 under 2b's 1.65 push);
// the far neckline end sits 5 px outside that neck edge (body 38), hence its extra 5 px
export function zoeCollar(hx, t = 0, o = {}) {
  const ov = o.ov ?? 11, J = headJoin("zoe", hx, o.zy ?? 860, 14.3, { th: 12, body: 38 }), e0 = J.ends[0], e1 = J.ends[1], nl = J.neckline, nb = J.neckBottom;
  const A = { x: e0.x + ov, y: e0.y }, B = { x: e1.x - ov - 5, y: e1.y }, V = { x: nl.x, y: nl.y + 34 };
  const cid = uid("zc"), d = `M${f(A.x - 13)},${f(A.y + 3)} L${f(A.x)},${f(A.y)} Q${f(V.x - 6)},${f(V.y - 4)} ${f(V.x)},${f(V.y)} Q${f(V.x + 6)},${f(V.y - 4)} ${f(B.x)},${f(B.y)} L${f(B.x + 30)},${f(B.y + 3)} L${f(B.x + 30)},${f(nb + 8)} L${f(A.x - 13)},${f(nb + 8)} Z`;   // only the band over the neck base
  let s = `<clipPath id="${cid}"><path d="${d}"/></clipPath><path d="${d}" fill="${C.zPj}"/>${glow(hx - 530 + 594, 1090, 230, "phone", 0.5).replace("<ellipse ", `<ellipse clip-path="url(#${cid})" `)}`;   // zoeBody's phone glow, so the band matches the shirt
  s += L(`M${f(A.x)},${f(A.y)} Q${f(V.x - 6)},${f(V.y - 4)} ${f(V.x)},${f(V.y)} Q${f(V.x + 6)},${f(V.y - 4)} ${f(B.x)},${f(B.y)}`, 3.5, INK);
  s += `<path d="M${f(A.x)},${f(A.y)} L${f(A.x - 16)},${f(A.y + 24)} L${f(V.x - 26)},${f(V.y + 4)} Z M${f(B.x)},${f(B.y)} L${f(B.x + 16)},${f(B.y + 24)} L${f(V.x + 24)},${f(V.y + 4)} Z" fill="${C.zPjHi}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`;
  return s;
}
export function bathDoor(t = 0, o = {}) {
  const dark = o.dark ?? 0, ca = 1 - dark;
  let s = R(0, 0, W, H, "#5f7fa6") + tiles(0, 900, W, 1920, 120, TILE.mid, TILE.grout, 9);
  // the door frame + leaf (ajar), the dark hall in the crack, Zoe's face in it, lit cold from below by her phone
  const { dx, dw, dy, dh } = DOOR, gap = o.gap ?? DOOR.gap;
  s += R(dx - 30, dy - 30, dw + 60, dh + 30, TILE.wood, `stroke="${INK}" stroke-width="2.6"`) + R(dx, dy, dw, dh, "#121a36");
  if (o.zoe !== 0) {
    const zk = 14.3, zx = dx + 140, zy = 860, zz = o.zoe ?? 1, cg = uid("cg"), zcl = uid("zk");
    s += `<clipPath id="${zcl}"><rect x="${dx}" y="0" width="${gap}" height="2000"/></clipPath><g clip-path="url(#${zcl})">`;
    const zw = o.zw ?? {}; s += zoeBody(zx, t) + headAt("zoe", zx, zy + (zw.dy ?? 0), zk, { th: 12, body: 38, rot: 3, mouth: zw.talk != null ? "talk" : "grin", talk: zw.talk ?? 0, smile: zw.talk != null ? 0.3 : 1, look: zw.look ?? [-0.6, 0.1], neck: 15, lt: { dir: [0.1, 1], col: "#cfe6ff", a: 0.65, sh: 0.55 } }, t) + zoeCollar(zx, t) + `</g>`;
    s += `<defs><radialGradient id="${cg}"><stop offset="0" stop-color="#cfe6ff" stop-opacity="${op(0.55 * zz)}"/><stop offset="0.5" stop-color="#cfe6ff" stop-opacity="${op(0.25 * zz)}"/><stop offset="1" stop-color="#cfe6ff" stop-opacity="0"/></radialGradient></defs><ellipse cx="${f(zx)}" cy="${f(zy + 130)}" rx="250" ry="210" fill="url(#${cg})" clip-path="url(#${zcl})"/>`;
  }
  s += `<path d="M${dx + gap},${dy} L${dx + dw + 10},${dy - 40} L${dx + dw + 10},${dy + dh + 60} L${dx + gap},${dy + dh} Z" fill="#6f7aa8" stroke="${INK}" stroke-width="2.6"/>` + L(`M${dx + gap + 4},${dy + 10} L${dx + gap + 4},${dy + dh - 10}`, 8, "#cfe6ff", `opacity="0.75"`) + R(dx + gap + 30, 930, 22, 60, "#8f8a6a", `rx="6" stroke="${INK}" stroke-width="2"`);
  s += `<path d="M${dx + gap + 40},${dy + 60} L${dx + dw - 30},${dy + 30} L${dx + dw - 30},${dy + 700} L${dx + gap + 40},${dy + 700} Z" fill="none" stroke="#5d6794" stroke-width="5"/>`;
  // the floor + bath mat, the towel ring by the door
  s += R(0, 1740, W, 180, "#4a6676") + `<path d="M520,1760 L980,1760 L1040,1900 L470,1900 Z" fill="#7aa6c9" stroke="${INK}" stroke-width="2.4"/>`;
  // the mirror sliver at the right edge (its frame + the glass), with the palm sliding away into the dark
  // FIX 7: the bathroom mirror's edge at screen right (glass x >= 906): the palm and its glow are clipped to the glass, a 10 px fog edge stays on the pane
  { const gc = uid("gl"); s += `<clipPath id="${gc}"><rect x="906" y="0" width="190" height="1500"/></clipPath>` + R(900, 0, 190, 1500, "#2a3a52") + `<g clip-path="url(#${gc})">` + R(900, 0, 190, 1500, "#9fd0d8", `opacity="0.07"`) + `<path d="M930,0 L990,0 L930,1500 L880,1500 Z" fill="#fff" opacity="0.06"/>` + (o.sliver ?? "") + (o.sliver ? `<rect x="906" y="0" width="10" height="1500" fill="#dde3ef" opacity="0.28" filter="url(#bm-b4)"/>` : "") + `</g>` + R(884, 0, 22, 1520, TILE.wood, `stroke="${INK}" stroke-width="2.4"`); }
  // Mia from behind: big, left, the candle light on her shoulder and hair
  s += fig({ who: "mia", x: 140, y: 1290 + 133 * 11.5, k: 11.5, view: "back", turn: 0.3, legs: "none", lt: { dir: [1, 0.6], col: "#ffb860", a: 0.6 * ca + 0.1 } }, t).svg;
  s += glow(1040, 1500, 600, "warm", 0.45 * ca) + shade(700, 900, 1300, 0.5 + 0.25 * dark, C.night, 1);
  if (dark) s += tint(0.25 * dark, "#121a36");
  return s;
}

// ================================================================ HERO: HELD MOMENT A (story beat 13): ZOE'S GLASSES
// "Zoe's glasses: in each lens, tiny, the pale woman leaning in behind Mia." Zoe frozen, mouth open; in each round
// lens the lit room behind the camera: Mia's small face, and Mary right behind her shoulder, leaning in.
export function lensScene(l, t = 0, o = {}) {
  // drawn in Zoe's head units: lens centre (l.x, 0.8), radii l.rx, l.ry. Everything inside is clipped to the lens.
  // Fable R1 #7: Mia in the lens has the terror face; Mary grows over her shoulder from 70 px to 220 px (near 0..1)
  // and ends cut by the lens rim.
  const id = uid("ln"), cx = l.x, cy = 0.8, near = o.near ?? 1, lw = 0.06, sx = l.rx / 4.5;
  let s = `<clipPath id="${id}"><ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(l.rx)}" ry="${f(l.ry)}"/></clipPath><g clip-path="url(#${id})">`;
  s += E(cx, cy, l.rx, l.ry, "#4e4466") + R(cx - 6, cy + 2.6, 12, 4, "#5c4450") + glow(cx - l.rx * 0.6, cy - l.ry * 0.55, 2.2, "warm", 0.8) + E(cx - l.rx * 0.6, cy - l.ry * 0.5, 0.4, 0.3, "#f6d08a");
  const mx = cx - 1.5 * sx, my = cy + 1.5, mk = 0.105, ak = lerp(0.105, 0.33, near), ax = cx + lerp(1.4, 2.2, near) * sx + (1 - (o.settle ?? 1)) * 6 * sx, ay = cy + lerp(-0.5, -0.1, near);
  // Mary first (behind Mia's shoulder): dark dress shoulders, the head, two wet locks
  s += `<path d="M${f(ax - 3.4 * ak / 0.2)},${f(cy + 5)} Q${f(ax - 2.6 * ak / 0.2)},${f(ay + 2.4 * ak / 0.2)} ${f(ax)},${f(ay + 2.2 * ak / 0.2)} Q${f(ax + 2.8 * ak / 0.2)},${f(ay + 2.4 * ak / 0.2)} ${f(ax + 3.6 * ak / 0.2)},${f(cy + 5)} Z" fill="${C.yDress}" stroke="${INK}" stroke-width="${lw}"/>`;
  s += `<g filter="url(#bm-mary)">` + key("mary", headAt("mary", ax, ay, ak, { th: -16, rot: lerp(-6, -22, near), veil: [0.1, 0.1], grin: 0.5 * near, look: [-0.6, 0.25], tear: 1, lwAbs: lw, neck: 13, collar: C.yDress, lt: { dir: [-0.6, -1], col: "#cfd6ff", a: 0.22, sh: 0.3 } }, t)) + `</g>`;   // MARY-V7 C15 (her own light is cold, A12)
  // Mia (front, lower left), terrified, her eyes slid toward the pale face
  s += `<path d="M${f(mx - 2.4)},${f(cy + 5)} Q${f(mx - 2.2)},${f(my + 1.5)} ${f(mx)},${f(my + 1.4)} Q${f(mx + 2.2)},${f(my + 1.5)} ${f(mx + 2.4)},${f(cy + 5)} Z" fill="${C.mPj}" stroke="${INK}" stroke-width="${lw}"/>`;
  s += headAt("mia", mx, my, mk, { th: 8, fear: 1, open: 1.2, mouth: "terror", look: [0.8, -0.4], lwAbs: lw, neck: 13, collar: C.mPj, lt: { dir: [-1, -0.6], a: 0.4 } }, t);
  return s + `</g>`;
}
export function glassesHeld(t = 0, o = {}) {
  // Fable R1 #7: from Zoe's hairline to her chin, head turned 20 deg, the fear face; each lens about 360 px across
  let s = R(0, 0, W, H, "#5a4a72") + R(0, 0, W, H, "url(#bm-paper)", `opacity="0.5"`) + glow(140, 300, 700, "warm", 0.5);
  { let fl = L(`M-20,120 Q300,330 620,170 Q820,80 1100,210`, 3, "#2b2233"); for (let i = 0; i < 15; i++) { const u = i / 14, x = lerp(-10, 1090, u), y = u < 0.58 ? 120 + Math.sin(u / 0.58 * Math.PI) * 150 - u * 60 : 170 + Math.sin((u - 0.58) / 0.42 * Math.PI) * -40 + (u - 0.58) * 90; fl += glow(x, y + 16, 46, "warm", 0.55) + `<ellipse cx="${f(x)}" cy="${f(y + 14)}" rx="7" ry="10" fill="${i % 3 ? "#ffd590" : "#ffb070"}" stroke="${INK}" stroke-width="2"/>`; } s += fl; }
  s += `<path d="M900,0 L1080,0 L1080,1920 L960,1920 Q920,900 900,0 Z" fill="#2f6f73" stroke="${INK}" stroke-width="2.4"/>` + L(`M970,0 Q980,900 1020,1920`, 14, "#245a5e", `opacity="0.8"`);
  const near = o.near ?? 1, k = 40, blink = o.blink ?? 0;
  s += key("face", headAt("zoe", 560, 1000, k, { th: lerp(-10, 20, o.turn ?? 1), rot: -4 * (1 - (o.turn ?? 1)), fear: 0.9, open: 1.15, mouth: "o", look: [0, 0.05], blink, neck: 15, collar: C.zPj, collarDots: 7, lt: { dir: [-0.8, -0.5], col: "#ffc070", a: 0.45, sh: 0.4 }, lensContent: (l) => lensScene(l, t, { near, settle: o.turn ?? 1 }) }, t));
  return { svg: s + shade(540, 980, 1300, 0.4, C.night, 1) };
}
// ================================================================ HERO: HELD MOMENT B (story beat 18): THE PHONE SCREEN
// Fable R1 #6: the black glass is dark (#14141f); her reflection in it is DIM (55 % value, 40 % less saturated), so it
// reads as a reflection, never a selfie. Mary is opaque and the brightest shape, beside and above Mia's head, her
// pale hand 40 px above Mia's shoulder. Mia: terror face, pupils up toward Mary.
export function phoneScreenView(w, h, t = 0, o = {}) {
  let s = R(0, 0, w, h, "#14141f") + glow(w * 0.8, h * 0.06, 300, "warm", 0.25);
  const mk = 19, mxh = w * 0.6, myh = h * 0.64;
  // MARY-V7 C17 / D16 (= the board's phoneScreenAnim): o.lean / o.hand 0..1 (1), o.look (her pupils, [0.6, 0.5] = on Mia), o.grin
  const ln = o.lean ?? 1, hd = o.hand ?? 1;
  if (o.mary !== 0) s += maryIn(t, { hx: 215 + 26 * ln, hy: 395 + 30 * ln, k: 22, turn: 0.2, veil: [0.05, 0.05], tilt: lerp(10, 28, ln), tear: 1, look: o.look ?? [0.6, 0.5], grin: o.grin ?? 0 }).svg;
  const wx = mxh - 205 + 14 * hd + 16, wy = myh + 70 + 14 * hd;
  if (o.mary !== 0) s += `<path d="M${f(wx)},${f(wy)} L420,840" stroke="${INK}" stroke-width="88" fill="none"/><path d="M${f(wx)},${f(wy)} L420,840" stroke="${C.yDress}" stroke-width="80" fill="none"/>` + key("mary", `<g transform="translate(${f(wx)},${f(wy)}) rotate(205)">${maryHandLocal(150, { press: 0 }).svg}</g>`);
  s += `<g filter="url(#bm-dim)">` + key("face", headAt("mia", mxh, myh, mk, { th: -8, fear: 1, open: 1.2, mouth: "terror", look: [-0.55, -0.95], blink: o.blink ?? 0, neck: 16, collar: C.mPj, lt: { dir: [0.4, -1], col: "#ffc070", a: 0.45 } }, t)) + `</g>`;
  if (o.mary !== 0) {
    // her hand: pale, 150 px wide, fingers down, 40 px above Mia's shoulder; the dark sleeve comes from behind
    // (drawn above, behind Mia's head: only the pale hand shows past her hair, ~40 px above the shoulder line)
  }
  // one gloss band across the glass
  s += `<path d="M${f(w * 0.62)},0 L${f(w * 0.62 + 60)},0 L${f(w * 0.08 + 60)},${f(h)} L${f(w * 0.08)},${f(h)} Z" fill="#ffffff" opacity="0.12"/>`;
  return s;
}
export function phoneHeld(t = 0, o = {}) {
  let s = R(0, 0, W, H, "#c76f8a") + R(0, 0, W, 560, "#d8c6a8") + R(0, 0, W, 560, "url(#bm-paper)") + R(0, 0, W, 560, "url(#bm-paper)") + glow(540, 200, 900, "warm", 0.45);
  for (let i = 1; i < 6; i++) s += L(`M0,${640 + i * 230} Q540,${600 + i * 230 + 40} 1080,${640 + i * 230}`, 3, "#9c4f6a", `opacity="0.8"`);
  s += R(0, 560, W, H - 560, "url(#bm-stitch)") + pillow(540, 470, 980, 330, "#f2ece0") + `<g opacity="0.35"><path d="M70,330 Q540,280 1010,330 L1010,610 Q540,660 70,610 Z" fill="url(#bm-moonmia)"/></g>`;
  const px = 150, py = 370, pw = 780, ph = 1400, rot = -2;
  // hands: mitt fists behind the lower sides, the thumbs over the bezel (in front)
  s += `<g filter="url(#bm-ol2)">${attachedArm({ root: { edge: "bottom", at: 0.05 }, hand: { x: px + 90, y: py + ph - 40 }, scale: 1.15, sleeve: C.mPj, skin: "#e9b99a", pose: "grip", look: "simple", mitt: true })}${attachedArm({ root: { edge: "bottom", at: 0.98 }, hand: { x: px + pw + 10, y: py + ph - 20 }, scale: 1.15, sleeve: C.mPj, skin: "#e9b99a", pose: "grip", look: "simple", mitt: true })}</g>`;
  s += contact(px + pw / 2 + 20, py + ph + 10, pw * 0.5, 0.6, 0.06);
  s += phone(px, py, pw, ph, { rot, screen: `<g transform="translate(${px + 34},${py + 34})">${phoneScreenView(pw - 68, ph - 68, t, o)}</g>`, case: "#3b4a6e", wake: o.wake ?? 0 });
  // thumbs: rounded, skin #e9b99a, wrapping 40 px over the bezel onto the glass
  const thumb = (x, y, a) => `<g transform="translate(${f(x)},${f(y)}) rotate(${f(a)})"><path d="M-34,70 L-34,-40 Q-34,-84 0,-84 Q34,-84 34,-40 L34,70 Z" fill="#e9b99a" stroke="${INK}" stroke-width="5"/>${L(`M-18,-52 Q0,-64 18,-52`, 3, "#c98f74", `opacity="0.7"`)}</g>`;
  s += thumb(px + 30, py + ph - 330, 10) + thumb(px + pw - 26, py + ph - 310, -10);
  return { svg: s + shade(540, 900, 1400, 0.28, C.night, 1) };
}
// the phone on the pillow (story beat 17): face up, black glass with the ceiling light in it, buzzing
export function phonePillow(t = 0, o = {}) {
  // FIX 39: the hand hooks its fingers under the case with the thumb 9 px over the bezel (by 84.40 s), the pillow dents 12 px under it, the wrist lifts the phone 85 px and turns it 18 deg
  // toward her eyes (0.38 s), the second hand comes onto the other bezel by 85.05 s; the pillow shadow separates from the case as it clears
  const bz = (o.buzz ?? 1) * (Math.sin(t * 90) * 4), lift = o.lift ?? 0, rc = o.reach ?? 0, h2 = o.hand2 ?? 0, px = 200 + bz, py = 760 - 85 * lift, rot = 8 + 18 * lift, cxp = px + 170, cyp = py + 310;
  const loc = (x, y) => { const a = rot * D2R, dx = x - cxp, dy = y - cyp; return { x: cxp + dx * Math.cos(a) - dy * Math.sin(a), y: cyp + dx * Math.sin(a) + dy * Math.cos(a) }; };
  let s = R(0, 0, W, H, "#c76f8a") + glow(540, 300, 1000, "warm", 0.4) + pillow(540, 900, 1200, 900, "#f2ece0", { dent: 60 + 12 * rc * (1 - lift) }) + `<defs><filter id="bm-dk35"><feComponentTransfer><feFuncR type="linear" slope="0.65"/><feFuncG type="linear" slope="0.65"/><feFuncB type="linear" slope="0.65"/></feComponentTransfer></filter></defs><g filter="url(#bm-dk35)" transform="translate(1010,1700) rotate(-84)">${bunny(0, 0, 26)}</g>`;
  s += contact(px + 170, 760 + 620 + 20 * lift, 220 + 40 * lift, 0.7 - 0.3 * lift, 0.12) + phone(px, py, 340, 620, { rot, screen: glow(px + 240, py + 130, 100, "warm", 0.3) + `<g filter="url(#bm-dim)" opacity="0.8">${headAt("mia", px + 150, py + 360, 6.4, { th: 0, look: [0, -0.3], fear: 0.2, lwAbs: 2.4, neck: 15, collar: C.mPj }, t)}</g>`, wake: o.wake ?? 0 });
  if (rc > 0) {
    const g1 = loc(px + 60, py + 580), t1 = loc(px + 14, py + 520), g2 = loc(px + 320, py + 470), t2 = loc(px + 330, py + 420);
    const a1 = { x: lerp(300, g1.x, rc), y: lerp(1800, g1.y, rc) }, a2 = { x: lerp(1000, g2.x, h2), y: lerp(1900, g2.y, h2) };
    s += `<g filter="url(#bm-ol2)">${attachedArm({ root: { edge: "bottom", at: 0.3 }, hand: a1, scale: 1.1, sleeve: C.mPj, skin: C.mSkin, pose: "grip", look: "simple", mitt: true })}</g>` + (rc > 0.9 ? E(t1.x, t1.y, 26, 18, C.mSkin, `stroke="${INK}" stroke-width="3"`) : "");
    if (h2 > 0.02) s += `<g filter="url(#bm-ol2)">${attachedArm({ root: { edge: "bottom", at: 0.85 }, hand: a2, scale: 1.1, sleeve: C.mPj, skin: C.mSkin, pose: "grip", look: "simple", mitt: true })}</g>` + (h2 > 0.9 ? E(t2.x, t2.y, 26, 18, C.mSkin, `stroke="${INK}" stroke-width="3"`) : "");
  }
  return { svg: s + shade(540, 900, 1300, 0.3, C.night, 1) };
}
// beats 3-5: real Mia (profile, left) and her reflection (right); the reflection lags, stares, cries a dark tear,
// raises its own hand to the glass. o { lag 0..1, tear 0..1, blinkReal, hand 0..1 }
export function reflTwo(t = 0, o = {}) {
  // draft 6b: o.cold 0..1, the candle dips on the name: the flame to 40 % size + brightness, the warm pools to 50 % radius, the whole
  // picture graded toward the night violet / indigo (the lit pink goes a cool lilac at ~60 % brightness)
  const lag = o.lag ?? 0, ca = 1, cd = clamp(o.cold ?? 0), pr = 1 - 0.5 * cd;
  let inner = bathReflection(t, { cx: 760, doorX: -0.1, towelX: 0.5 }) + glow(700, 1450, 700 * pr, "warm", 0.55);
  inner += `<g filter="url(#bm-glass)">${fig({ who: "mia", x: 830, y: 900 + 133 * 15 + lag * 70, k: 15, turn: -0.55, nod: lag * 2, stare: 1, open: 1.05, look: [-0.7, 0.1], fear: 0.1, mouth: "line", tear: o.tear ?? 0, pale: o.pale ?? 0, lt: { dir: [-0.4, 1], col: "#ffb860", a: 0.6 }, wN: o.hand ? [lerp(-12, -15, o.hand), lerp(-70, -117, o.hand)] : undefined, hN: "palm", eN: -1 }, t).svg}</g>`;
  inner += shade(700, 1250, 1200, 0.5, C.night, 1);
  let s = R(0, 0, W, H, "#4f6f92") + mirror({ x: 520, y: 120, w: 650, h: 1420, frame: 34, col: TILE.wood, content: inner, sheenX: 0.4, wallShadow: 0 });
  s += R(0, 1580, W, 340, TILE.counter) + R(0, 1580, W, 12, "#c7c3bb") + candle(900, 1700, 9, t, { lean: o.lean ?? 0.2, size: 1 - 0.6 * cd, bright: 1 - 0.6 * cd, pool: pr });
  // Fable R1 #3: the real girl from behind her shoulder in back-3/4 (hair and a cheek edge), never a profile
  // Fable R2 E: the blink beat compares two faces, so both are in view: the real girl in front-3/4, lids shut
  if (o.blinkReal) s += fig({ who: "mia", x: 250, y: 1000 + 133 * 14, k: 14, turn: 0.62, blink: o.blinkAmt ?? 1, fear: 0.2, mouth: "press", legs: "none", lt: { dir: [1, 0.8], col: "#ffb860", a: 0.6 } }, t).svg;
  else s += fig({ who: "mia", x: 200, y: 980 + 133 * 14 - 12 * (o.up ?? 0), k: 14, view: "back", turn: 0.5, th: 148, nod: (o.blinkReal ?? 0) * 0.6 + 2.2 * (o.up ?? 0), tilt: 10 * (o.up ?? 0), legs: "none", lt: { dir: [1, 0.8], col: "#ffb860", a: 0.6 } }, t).svg;
  s += glow(900, 1500, 700 * pr, "warm", 0.4) + shade(700, 1300, 1400, 0.45, C.night, 1);
  if (cd > 0) { const id = uid("cold"), M = (a, b) => f(lerp(a, b, cd)), m = [[0.42, 0.06, 0.12], [0.06, 0.4, 0.14], [0.1, 0.1, 0.66]];
    s = `<defs><filter id="${id}" x="-200" y="-200" width="${W + 400}" height="${H + 400}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${m.map((r, i) => r.map((v, j) => M(i === j ? 1 : 0, v)).join(" ") + ` 0 ${M(0, [0.02, 0.01, 0.05][i])}`).join("  ")}  0 0 0 1 0"/></filter></defs><g filter="url(#${id})">${s}</g>` + `<g opacity="${op(cd)}">${flame(900.9, 1700 - 9 * 1.2 - 9 * 11 - 9 * 0.8, 9, t, { lean: o.lean ?? 0.2, size: 1 - 0.6 * cd, bright: 1 - 0.6 * cd, coreOnly: 1 })}</g>`; }   // the dipped flame itself stays a warm flame
  return { svg: s };
}
// beat 12: the black window is a mirror: the lit room in it, and a pale palm pressing from the reflected side
export function windowPalm(t = 0, o = {}) {
  const wx = 130, wy = 280, ww = 820, wh = 1240, u = ease(clamp((t - 0.2) / 1.2));
  let room = R(wx, wy, ww, wh, "#2a2f55") + R(wx, wy + wh * 0.62, ww, wh * 0.38, "#3a2f3a") + glow(wx + 150, wy + 430, 300, "warm", 0.9);
  room += `<path d="M${wx + 120},${wy + 470} L${wx + 150},${wy + 380} L${wx + 210},${wy + 380} L${wx + 240},${wy + 470} Z" fill="#f6d08a" stroke="${INK}" stroke-width="2.4"/>` + L(`M${wx + 180},${wy + 470} L${wx + 180},${wy + wh * 0.66}`, 6, "#3a3a4a");
  room += `<path d="M${wx + 40},${wy + wh * 0.7} Q${wx + ww / 2},${wy + wh * 0.6} ${wx + ww - 40},${wy + wh * 0.7} L${wx + ww - 40},${wy + wh * 0.86} L${wx + 40},${wy + wh * 0.86} Z" fill="#4f5f8a" stroke="${INK}" stroke-width="2.4"/>`;
  room += fig({ who: "mia", x: 195, y: wy + wh * 0.66 + 133 * 4.6, k: 4.6, turn: 0.25, legs: "none", fear: 0.5, look: [0.15, -0.9], lt: { dir: [-1, -0.4], a: 0.4 } }, t).svg + fig({ who: "zoe", x: 280, y: wy + wh * 0.66 + 133 * 4.6, k: 4.6, turn: -0.2, legs: "none", wN: [24, -124], hN: "point", eN: 1, fear: 0.7, look: [-0.6, -0.8], lt: { dir: [-1, -0.4], a: 0.4 } }, t).svg;
  room += R(wx, wy + wh * 0.84, ww, wh * 0.16, "#c76f8a", `opacity="0.8"`) + R(wx + ww * 0.5, wy + wh * 0.84, ww * 0.5, wh * 0.16, "#3f8f86", `opacity="0.8"`);
  let inner = R(wx, wy, ww, wh, "#121733") + `<g opacity="0.5">${room}</g>`;
  // MARY-V7 C14: she is at the glass: half her face in the lower-right pane (the bar crosses her forehead), her long
  // hand pressed at the left (mirrored: the thumb toward her face) on a plain sleeve; the girls small in the room behind
  if (o.mary !== 0) inner += maryIn(t, { hx: 735, hy: 865, k: 19, veil: [0.1, 0.95], look: [0, 0], tilt: lerp(-6, -20, clamp(t / (o.dur ?? 1.94))), ...(o.mary ?? {}) }).svg;
  const pl = glassPalm({ wrist: { x: 420, y: 1215 - 25 * u }, root: { x: 460, y: 1560 }, W: 180, ang: 6, mirror: 1, press: u, ring: 30 + 40 * u, taper: 75 / 180 });
  inner += fog([{ x: 590, y: 1010, r: 300 * (0.7 + 0.3 * u), a: 0.3 * u }]) + `<g opacity="0.92">${pl.svg}</g>` + `<defs><linearGradient id="bm-wpf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#121733" stop-opacity="0"/><stop offset="1" stop-color="#121733" stop-opacity="0.85"/></linearGradient></defs>` + R(wx, 1380, ww, 140, "url(#bm-wpf)");
  let s = R(0, 0, W, H, "#4f5d8e") + mirror({ x: wx, y: wy, w: ww, h: wh, frame: 34, col: "#e8e0d0", content: inner, sheenX: 0.25, tintA: 0.02, wallShadow: 0 });
  s += L(`M${wx + ww / 2},${wy} L${wx + ww / 2},${wy + wh} M${wx},${wy + wh * 0.42} L${wx + ww},${wy + wh * 0.42}`, 22, "#e8e0d0") + L(`M${wx + ww / 2},${wy} L${wx + ww / 2},${wy + wh} M${wx},${wy + wh * 0.42} L${wx + ww},${wy + wh * 0.42}`, 2.4, INK, `opacity="0.4"`);
  s += `<path d="M0,120 L150,120 Q120,900 170,1680 L0,1680 Z M1080,120 L930,120 Q960,900 910,1680 L1080,1680 Z" fill="#2f6f73" stroke="${INK}" stroke-width="2.4"/>` + L(`M60,140 Q50,900 80,1660 M1020,140 Q1030,900 1000,1660`, 16, "#245a5e", `opacity="0.8"`) + L(`M0,110 L1080,110`, 9, "#b08a50");
  s += R(80, 1560, 920, 30, "#e8e0d0", `stroke="${INK}" stroke-width="2.4"`) + R(0, 1590, W, 330, "#4f5f8a") + glow(540, 1800, 600, "warm", 0.35);
  return { svg: s + shade(540, 1000, 1300, 0.35, C.night, 1) };
}

// beat 10: the blanket slides off the big mirror: Zoe's reflection faces us, Mia's reflection is turned the WRONG way,
// staring at Zoe. The real girls from behind at the bottom.
export function blanketSlip(t = 0, o = {}) {
  const m = { x: 120, y: 220, w: 840, h: 1180 }, sl = o.slide ?? 1;
  let inner = livingMirrorView(m, "night", t) + glow(m.x + 200, m.y + 400, 500, "warm", 0.5);
  if (o.mary !== 0) inner += maryIn(t, { hx: 540, hy: 800, k: 11.5, veil: [0.1, 0.1], look: [-0.5, 0.6], ...(o.mary ?? {}) }).svg;   // MARY-V7 C12: behind and between the two reflections
  inner += `<g filter="url(#bm-glass)">${fig({ who: "zoe", x: 700, y: 1000 + 133 * 9.5, k: 9.5, turn: -0.1, legs: "none", smile: 0.7, mouth: "smile", lt: { dir: [-1, -0.3], a: 0.4 } }, t).svg}${fig({ who: "mia", x: 420, y: 1000 + 133 * 9.5, k: 9.5, turn: lerp(0.67, 0.3, o.mHT ?? 0), hturn: 0.39 * (o.mHT ?? 0), legs: "none", stare: 1, look: [1, 0.05], mouth: "line", tear: o.tear ?? 1, lt: { dir: [-1, -0.3], a: 0.4 } }, t).svg}</g>`;
  let s = R(0, 0, W, H, "#5d6896") + mirror({ ...m, frame: 26, col: "#b08a50", content: inner, sheenX: 0.3 });
  s += blanketDrape(m.x - 20, m.y - 24 + sl * (m.h - 40), m.w + 40, 120 + (1 - sl) * m.h, "#8f4f6a", "#6f3a52", t, 0);
  s += R(0, 1480, W, 440, "#8a6a4c") + R(0, 1460, W, 26, "#a0805e", `stroke="${INK}" stroke-width="2"`);
  s += fig({ who: "mia", x: 360, y: 1560 + 133 * 12, k: 12, view: "back", turn: 0.1, legs: "none", lt: { dir: [-1, -0.5], a: 0.4 } }, t).svg + fig({ who: "zoe", x: 720, y: 1560 + 133 * 12 - (o.zy ?? 0), k: 12, view: "back", turn: -0.1, legs: "none", tilt: o.ztilt ?? 0, lt: { dir: [-1, -0.5], a: 0.4 } }, t).svg;
  return { svg: s + glow(150, 500, 700, "warm", 0.3) + shade(540, 900, 1300, 0.4, C.night, 1) };
}
// night grade (A8: night mean 22-40 %): a multiply pass that keeps the one warm pool at (cx, cy) and pushes the rest
// of the frame down into saturated blue; one call per frame (fixed id)
export const grade = (cx, cy, a = 1, r = 1150) => `<defs><radialGradient id="bm-grade" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${r}"><stop offset="0" stop-color="#ffffff"/><stop offset="0.2" stop-color="#ffe2d2"/><stop offset="0.5" stop-color="#d79be6"/><stop offset="1" stop-color="#7a66dc"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#bm-grade)" opacity="${op(a)}" style="mix-blend-mode:multiply"/>`;
