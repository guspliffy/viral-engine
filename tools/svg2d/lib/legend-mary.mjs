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
//                  legs "stand" | "run" | "none", step (run phase, rad), sit 0..1 (seated in a sleeping bag: legs hidden)
//            arms: wN / wF [x, y] the near / far wrist in local cm (default hanging), hN / hF hand pose (limbs.mjs:
//                  open grip palm point hold), barN / barF (hold), eN / eF elbow side +-1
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
  night: "#1f2756", night2: "#2c3a78", deep: "#16203f", warm: "#ffb45a", warmHi: "#ffe2a8", flame: "#fff4cf", moon: "#a9c4f2", moonHi: "#dfeaff",
  // MIA (11): rose pyjamas with cream moons, chestnut bob with a side fringe, a yellow star clip
  mSkin: "#f4ceb0", mSkinS: "#d9a287", mHair: "#5c3320", mHairS: "#3d2014", mHairHi: "#8d5735", mPj: "#c97a88", mPjS: "#a35a6b", mPjHi: "#f6e3cf", mIris: "#7a522c", mSock: "#efe4d2",
  // ZOE (11): mustard pyjamas with cream dots, two curly puffs, red round glasses
  zSkin: "#b67b55", zSkinS: "#8f5a3d", zHair: "#2e1e19", zHairS: "#1c120f", zHairHi: "#5e3d2e", zPj: "#d5a744", zPjS: "#ad832e", zPjHi: "#fff1d4", zIris: "#3b2417", zFrame: "#b23c33", zSock: "#5b8f8a",
  // MOM (late 30s): sage nightshirt, honey-brown hair in a loose low knot
  oSkin: "#ebbb98", oSkinS: "#c99275", oHair: "#93653d", oHairS: "#6b4628", oHairHi: "#c08e5a", oPj: "#7f9c8b", oPjS: "#5f7c6c", oPjHi: "#dbe7dc", oIris: "#5a6e4a",
  // MARY: pale, dark-auburn hair half pinned up, a high-collared aubergine dress, a cameo, lace at collar and cuffs
  ySkin: "#e9d1c7", ySkinS: "#b8949b", yHair: "#6c2a22", yHairS: "#451915", yHairHi: "#a04a35", yDress: "#2f2335", yDressS: "#1f1726", yDressHi: "#53405a", yLace: "#e3d9d0", yIris: "#2a1416", yTear: "#7e1621", yLip: "#9a5c62",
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
  <filter id="bm-mary" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0.84 0.06 0.08 0 0.01  0.04 0.88 0.1 0 0.03  0.05 0.08 1 0 0.08  0 0 0 1 0"/></filter>
  <filter id="bm-halo" x="-30%" y="-30%" width="160%" height="160%"><feFlood flood-color="#eef4f6"/><feComposite in2="SourceAlpha" operator="in"/><feMorphology operator="dilate" radius="12"/><feGaussianBlur stdDeviation="10"/></filter>
  <filter id="bm-key"><feFlood flood-color="#00ff00"/><feComposite in2="SourceAlpha" operator="in"/></filter>
  <filter id="bm-white"><feFlood flood-color="#fff"/><feComposite in2="SourceAlpha" operator="in"/></filter></defs>`;
}
export const glow = (x, y, r, col = "warm", a = 1, sq = 1) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r)}" ry="${f(r * sq)}" fill="url(#bm-${col})" opacity="${op(a)}" ${SCR}/>`;
// everything outside the pool falls off to deep blue (never black)
export function shade(x, y, r, a = 0.7, col = C.night, sq = 1) {
  const id = uid("d");
  return `<defs><radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${f(x)}" cy="${f(y)}" r="${f(r)}" gradientTransform="translate(${f(x)},${f(y)}) scale(1,${sq}) translate(${f(-x)},${f(-y)})"><stop offset="0.15" stop-color="${col}" stop-opacity="0"/><stop offset="0.6" stop-color="${col}" stop-opacity="${op(a * 0.55)}"/><stop offset="1" stop-color="${col}" stop-opacity="${op(a)}"/></radialGradient></defs><rect x="-50" y="-50" width="${W + 100}" height="${H + 100}" fill="url(#${id})"/>`;
}
export const tint = (a, col = C.night) => a > 0.004 ? R(-50, -50, W + 100, H + 100, col, `opacity="${op(a)}"`) : "";
export const vignette = (a = 0.7) => `<rect width="${W}" height="${H}" fill="url(#bm-vig)" opacity="${op(a)}"/>`;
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
  c.P = (X, Y, Z) => { const s = c.f / Math.max(0.05, Z - c.z); return { x: c.cx + (X - c.x) * s, y: c.cy - (Y - c.y) * s, s }; };
  c.pts = (pts) => pts.map((p) => { const q = c.P(...p); return `${f(q.x)},${f(q.y)}`; }).join(" ");
  c.poly = (pts, fill, ex = "") => `<polygon points="${c.pts(pts)}" fill="${fill}" ${ex}/>`;
  c.k = (Z) => c.f / Math.max(0.05, Z - c.z) / 100;
  return c;
}

// ---------------------------------------------------------------- the cast
// P: proportions in cm. Children 146 cm with a 24 cm head (1 : 6.1); adults 166 cm, head 26 cm (1 : 6.4).
const KID = { Hh: 146, hs: 1, shW: 15.4, waW: 11.2, hiW: 12.4, up: 24, fo: 21, palm: 6.4, neck: 3.3, thigh: 6.4, ankle: 3.4, foot: 18 };
const ADULT = { Hh: 166, hs: 1.08, shW: 17.6, waW: 12.2, hiW: 15.4, up: 28.5, fo: 25, palm: 7.4, neck: 3.7, thigh: 7.6, ankle: 3.8, foot: 23 };
export const CH = {
  mia: { P: KID, skin: C.mSkin, skinS: C.mSkinS, hair: C.mHair, hairS: C.mHairS, hairHi: C.mHairHi, iris: C.mIris, top: C.mPj, topS: C.mPjS, topHi: C.mPjHi, pants: C.mPj, pantsS: C.mPjS, sock: C.mSock, print: "moon", style: "mia", freckles: 1, chin: 11 },
  zoe: { P: KID, skin: C.zSkin, skinS: C.zSkinS, hair: C.zHair, hairS: C.zHairS, hairHi: C.zHairHi, iris: C.zIris, top: C.zPj, topS: C.zPjS, topHi: C.zPjHi, pants: "#4f7f7a", pantsS: "#3b625e", sock: C.zSock, print: "dot", style: "zoe", glasses: 1, chin: 11 },
  mom: { P: ADULT, skin: C.oSkin, skinS: C.oSkinS, hair: C.oHair, hairS: C.oHairS, hairHi: C.oHairHi, iris: C.oIris, top: C.oPj, topS: C.oPjS, topHi: C.oPjHi, pants: "#5d6f86", pantsS: "#46566c", sock: "#d9cdbd", print: "none", style: "mom", chin: 12.2, rx: 11 },
  mary: { P: { ...ADULT, Hh: 168, shW: 16.4, waW: 10.6 }, skin: C.ySkin, skinS: C.ySkinS, hair: C.yHair, hairS: C.yHairS, hairHi: C.yHairHi, iris: C.yIris, top: C.yDress, topS: C.yDressS, topHi: C.yDressHi, dress: 1, style: "mary", chin: 13, rx: 10.5, almond: 1 },
};

// per-figure drawing state: line width (local units) and the light gradients
let S = { lw: 0.5, lg: null, hg: null };
const pth = (d, fill, lit = true, ex = "") => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${f(S.lw)}" stroke-linejoin="round" ${ex}/>` + (lit && S.lg ? `<path d="${d}" fill="url(#${S.lg})"/>` : "");
const hp = (d, fill, lit = true, ex = "") => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${f(S.hlw)}" stroke-linejoin="round" ${ex}/>` + (lit && S.hg ? `<path d="${d}" fill="url(#${S.hg})"/>` : "");

// ------------------------------------------------ the head (head units: width ~23, crown -13, chin +11; turn th deg)
function eyeSvg(ch, x, y, wf, o, side) {
  const al = ch.almond, rx = (al ? 2.95 : 2.75) * (0.42 + 0.58 * wf), ry0 = al ? 2.15 : 3.3, fear = o.fear || 0, open = clamp((o.open ?? 1) * (1 + 0.22 * fear) * (1 - (o.blink || 0)), 0, 1.3);
  const lw = S.hlw;
  if (open < 0.2) return L(`M${f(x - rx * 1.05)},${f(y + 0.3)} Q${f(x)},${f(y + 1.6)} ${f(x + rx * 1.05)},${f(y + 0.3)}`, lw * 1.2, INK) + L(`M${f(x + side * rx * 1.05)},${f(y + 0.3)} l${f(side * 0.9)},-0.5`, lw, INK);
  const ry = ry0 * Math.min(1.25, open), id = uid("e"), lx = (o.look?.[0] ?? 0), ly = (o.look?.[1] ?? 0), ir = (al ? 1.75 : 2.05) * (1 - 0.14 * fear) * (0.55 + 0.45 * wf), ix = x + lx * rx * 0.42, iy = y + ly * ry * 0.3 + (al ? 0.15 : 0.25);
  const shape = al ? `M${f(x - rx)},${f(y + 0.2)} Q${f(x - rx * 0.3)},${f(y - ry * 1.25)} ${f(x + rx)},${f(y - 0.3)} Q${f(x + rx * 0.2)},${f(y + ry * 1.05)} ${f(x - rx)},${f(y + 0.2)} Z` : `M${f(x - rx)},${f(y)} C${f(x - rx)},${f(y - ry * 1.32)} ${f(x + rx)},${f(y - ry * 1.32)} ${f(x + rx)},${f(y)} C${f(x + rx)},${f(y + ry * 1.3)} ${f(x - rx)},${f(y + ry * 1.3)} ${f(x - rx)},${f(y)} Z`;
  let s = `<clipPath id="${id}"><path d="${shape}"/></clipPath><path d="${shape}" fill="${al ? "#f4efec" : "#fdf9f3"}"/><g clip-path="url(#${id})">`;
  s += `<circle cx="${f(ix)}" cy="${f(iy)}" r="${f(ir)}" fill="${ch.iris}"/><circle cx="${f(ix)}" cy="${f(iy + ir * 0.1)}" r="${f(ir * 0.55)}" fill="#1a0f12"/><circle cx="${f(ix + ir * 0.38)}" cy="${f(iy - ir * 0.4)}" r="${f(ir * 0.3)}" fill="#fff"/><circle cx="${f(ix - ir * 0.35)}" cy="${f(iy + ir * 0.4)}" r="${f(ir * 0.13)}" fill="#fff" opacity="0.75"/>`;
  s += `<path d="M${f(x - rx * 1.2)},${f(y - ry * 1.6)} L${f(x + rx * 1.2)},${f(y - ry * 1.6)} L${f(x + rx * 1.2)},${f(y - ry * 0.55)} Q${f(x)},${f(y - ry * 0.95)} ${f(x - rx * 1.2)},${f(y - ry * 0.55)} Z" fill="#7a5a5a" opacity="${al ? 0.28 : 0.14}"/></g>`;
  // upper lid line (thicker), a lash flick at the outer corner, a soft lower lid
  const top = al ? `M${f(x - rx)},${f(y + 0.2)} Q${f(x - rx * 0.3)},${f(y - ry * 1.25)} ${f(x + rx)},${f(y - 0.3)}` : `M${f(x - rx * 1.02)},${f(y + 0.2)} C${f(x - rx)},${f(y - ry * 1.34)} ${f(x + rx)},${f(y - ry * 1.34)} ${f(x + rx * 1.02)},${f(y + 0.2)}`;
  s += L(top, lw * 1.5, INK) + L(`M${f(x + side * rx * 0.98)},${f(y - (al ? 0.4 : 0.6))} l${f(side * 0.95)},${f(-0.75)}`, lw * 1.1, INK);
  if (al) s += L(`M${f(x - rx * 0.9)},${f(y - ry * 1.5)} Q${f(x)},${f(y - ry * 1.9)} ${f(x + rx * 0.95)},${f(y - ry * 1.35)}`, lw * 0.6, "#8a6a74", `opacity="0.7"`);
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
  const X = (phi, r = Rr + 0.8) => r * Math.sin(phi * D2R + th), V = (phi) => Math.cos(phi * D2R + th);
  let s = "";
  if (st === "mia") {
    if (layer === "back") {
      // chestnut bob to the shoulders: one mass behind the head, ends flicked, swaying
      const bx = -sn * 3.4;
      s += hp(smooth([[bx - 13.2, -6], [bx - 11.4, -12.8], [bx - 6.6, -16], [bx, -16.6], [bx + 6.6, -16], [bx + 11.4, -12.8], [bx + 13.2, -6], [bx + 13.4, 3], [bx + 12.6 + sw, 10.6], [bx + 14.6 + sw * 1.3, 14.4], [bx + 10.4 + sw, 15.8], [bx + 6, 13.4], [bx - 6, 13.4], [bx - 10.4 + sw, 15.8], [bx - 14.6 + sw * 1.3, 14.4], [bx - 12.6 + sw, 10.6], [bx - 13.4, 3]]), hc, false);
      s += L(`M${f(bx - 9)},14 Q${f(bx - 11 + sw)},6 ${f(bx - 12)},-2 M${f(bx + 8.6)},14.4 Q${f(bx + 11 + sw)},6 ${f(bx + 12.2)},-2`, S.hlw * 0.8, ch.hairS, `opacity="0.7"`);
      return s;
    }
    if (back) return hp(smooth([[-13.2, -6], [-11.4, -12.8], [-6.6, -16], [0, -16.6], [6.6, -16], [11.4, -12.8], [13.2, -6], [13.4, 3], [12.6 + sw, 10.6], [14.6 + sw * 1.3, 14.4], [10.4 + sw, 15.8], [0, 14.2], [-10.4 + sw, 15.8], [-14.6 + sw * 1.3, 14.4], [-12.6 + sw, 10.6], [-13.4, 3]]), hc, false) + L(`M-7,-12.4 Q-1,-14.6 6,-12.8 M-9,-2 Q-10,6 -11,13 M-4,-6 Q-5,4 -5.4,13.6 M1,-7 Q1.4,4 1.6,13.8 M6,-5 Q7,4 8,13.6 M10,-1 Q11,7 12,13`, S.hlw * 0.9, ch.hairHi, `opacity="0.65"`) + L(`M-10,-6 Q0,-10 10,-6`, S.hlw * 2.2, ch.hairHi, `opacity="0.35"`);
    // cap with a side part (on the face's own left) and a fringe swept across to the other temple
    const part = X(-28, Rr), vis = (p) => V(p) > -0.35;
    s += hp(capPath([[-100, -2], [-78, -5.4], [-50, -9], [-28, -11], [-12, -9.4], [10, -7.4], [38, -6.2], [62, -4.8], [86, -0.6], [100, -3]], Rr, th, sn, -16.4), hc);
    s += L(`M${f(part)},-14.6 Q${f(X(0))},-12.6 ${f(X(40))},-8.6 M${f(X(-56))},-12.4 Q${f(X(-30))},-13.6 ${f(part)},-14`, S.hlw * 0.9, ch.hairHi, `opacity="0.85"`);
    // side locks: the near-side lock tucked behind the ear (ear shows), the far lock falls along the cheek
    if (vis(-96)) s += hp(smooth([[X(-98), -4], [X(-90, Rr + 1.4), 4], [X(-94, Rr + 2.2) + sw * 0.5, 12.6], [X(-100, Rr + 1) + sw * 0.4, 13.6], [X(-104, Rr + 0.4), 4]], true), hc);
    if (vis(96)) s += hp(smooth([[X(98), -4], [X(86, Rr + 0.6), 3], [X(84, Rr + 1) + sw * 0.5, 12], [X(92, Rr + 2) + sw * 0.5, 13.6], [X(104, Rr + 1.4), 4]], true), hc);
    // the yellow star clip above the part
    if (V(-34) > 0.1) { const cx = X(-34, Rr + 0.6), cy = -11.4, r1 = 1.5 * (0.5 + 0.5 * V(-34)); s += `<path d="${Array.from({ length: 10 }, (_, i) => { const a = i * 36 * D2R - Math.PI / 2, r = i % 2 ? r1 * 0.45 : r1; return `${i ? "L" : "M"}${f(cx + r * Math.cos(a))},${f(cy + r * Math.sin(a))}`; }).join(" ")} Z" fill="#f2c64a" stroke="${INK}" stroke-width="${f(S.hlw * 0.6)}" stroke-linejoin="round"/>`; }
    return s;
  }
  if (st === "zoe") {
    // two round curly puffs high on the sides, a soft hairline, edges as bumps (never spikes)
    const puff = (phi, r, y) => { const x = X(phi, Rr + 3.2) * 1.02, vis = V(phi); const pts = Array.from({ length: 14 }, (_, i) => { const a = i / 14 * TAU, rr = r * (1 + 0.07 * Math.sin(i * 2.7 + phi)); return [x + Math.cos(a) * rr * (0.75 + 0.25 * Math.abs(vis)) + sw * 0.3, y + Math.sin(a) * rr]; }); return { vis, svg: hp(smooth(pts), hc, false) + L(`M${f(x - r * 0.4)},${f(y - r * 0.5)} q${f(r * 0.3)},${f(-r * 0.25)} ${f(r * 0.6)},${f(r * 0.05)}`, S.hlw, ch.hairHi, `opacity="0.8"`) }; };
    const pL = puff(-62, 6.2, -12.5), pR = puff(62, 6.2, -12.5);
    if (layer === "back") return (pL.vis < 0.2 ? pL.svg : "") + (pR.vis < 0.2 ? pR.svg : "") + hp(smooth([[-12.6, -4], [-12.6, -12], [0, -15.6], [12.6, -12], [12.6, -4], [11, 2], [0, 3], [-11, 2]]), hc, false);
    if (back) return pL.svg + pR.svg + hp(smooth([[-12.6, -2], [-12, -12], [0, -15], [12, -12], [12.6, -2], [10.6, 6], [0, 7.4], [-10.6, 6]]), hc, false);
    return (pL.vis >= 0.2 ? pL.svg : "") + (pR.vis >= 0.2 ? pR.svg : "") + hp(capPath([[-98, -1, 0.4], [-84, -1.4, 0.2], [-60, -8.2], [-28, -9.6], [0, -9.8], [28, -9.6], [60, -8.2], [84, -1.4, 0.2], [98, -1, 0.4]], Rr, th, sn, -15.2, 1.0), hc) + L(`M${f(X(-30))},-12.6 Q${f(X(0))},-13.8 ${f(X(30))},-12.6`, S.hlw, ch.hairHi, `opacity="0.7"`);
  }
  if (st === "mom") {
    if (layer === "back") { const bx = -sn * 7.4 - 6.4 * (1 - Math.abs(sn)); return hp(smooth([[bx - 4.8, 7.6], [bx - 3.6, 3.4], [bx + 0.4, 2.4], [bx + 4.4, 3.8], [bx + 5, 8.4], [bx + 1, 11.2], [bx - 3.4, 10.6]]), ch.hairS, false) + hp(smooth([[-12.6, -2], [-11.6, -11.8], [-6.4, -15.8], [0, -16.6], [6.4, -15.8], [11.6, -11.8], [12.6, -2], [11.6, 5], [0, 6], [-11.6, 5]]), hc, false); }
    if (back) return hp(smooth([[-12.6, -4], [-11.6, -14.4], [0, -16], [11.6, -14.4], [12.6, -4], [11, 8], [0, 10], [-11, 8]]), hc, false) + hp(smooth([[-4, 6], [0, 3], [4.6, 6], [4.4, 12], [0, 14], [-4.4, 12]]), ch.hairS, false);
    const wisp = (sd) => V(sd * 80) > 0 ? hp(`M${f(X(sd * 62))},-8 Q${f(X(sd * 84, Rr + 1.6))},0 ${f(X(sd * 80, Rr + 1.2))},${f(8 + sw * 0.4)} Q${f(X(sd * 78, Rr + 0.4))},1 ${f(X(sd * 58))},-6.6 Z`, hc) : "";
    return hp(capPath([[-100, 2, 0.6], [-88, 0, 0.6], [-72, -7.6], [-36, -10.8], [-8, -12.8], [8, -11.4], [40, -10.6], [72, -7.6], [88, 0, 0.6], [100, 2, 0.6]], Rr, th, sn, -16.4), hc) + wisp(-1) + wisp(1) + L(`M${f(X(-8))},-12.4 Q${f(X(30))},-13 ${f(X(66))},-9.4 M${f(X(-14))},-12.6 Q${f(X(-46))},-12.4 ${f(X(-74))},-8`, S.hlw * 0.9, ch.hairHi, `opacity="0.8"`);
  }
  // MARY: centre part, swept back over the ears into a loose knot at the back of the crown, long locks over the
  // shoulders to the chest, two wet strands at the temple. The face stays OPEN (never a curtain).
  const wet = o.wet ?? 1;
  if (layer === "back") {
    const bx = -sn * 2.4;
    return hp(smooth([[bx - 11.6, -4], [bx - 10.4, -12.6], [bx - 5.6, -16], [bx, -16.8], [bx + 5.6, -16], [bx + 10.4, -12.6], [bx + 11.6, -4], [bx + 11.6 + sw * 0.5, 8], [bx + 9.4, 14], [bx - 9.4, 14], [bx - 11.6 + sw * 0.5, 8]]), hc, false);
  }
  if (back) return hp(smooth([[-12.6, -6], [-11.2, -13.4], [-6.2, -16.6], [0, -17.2], [6.2, -16.6], [11.2, -13.4], [12.6, -6], [12.8 + sw, 10], [13.4 + sw * 1.4, 26], [10.4 + sw, 36], [5, 33], [0, 38 + sw], [-5, 33], [-10.4 + sw, 36], [-13.4 + sw * 1.4, 26], [-12.8 + sw, 10]]), hc, false) + L(`M-6,4 Q-7,18 -8,32 M0,4 Q1,18 0,34 M6,4 Q7,18 8,32`, S.hlw * 0.8, ch.hairHi, `opacity="0.5"`) + hp(smooth([[-4.8, -9], [-3.6, -13.4], [0, -14.6], [3.6, -13.4], [4.8, -9], [2.6, -5.8], [-2.6, -5.8]]), ch.hairS, false) + L(`M-3,-11.6 Q0,-13.4 3,-11.2 M-2.6,-8.6 Q0,-10.4 2.8,-8.2`, S.hlw * 0.8, ch.hairHi, `opacity="0.85"`);
  let s2 = "";
  const kx = X(180, Rr * 0.72), kv = V(180) + 0.35;   // the knot: a bump at the back of the crown, shows above / behind
  if (kv < 0.4) s2 += hp(smooth([[kx - 4.4, -11.6], [kx - 3.2, -15.6], [kx + 0.4, -16.8], [kx + 3.8, -15.4], [kx + 4.6, -11.4], [kx, -10]]), ch.hairS, false) + L(`M${f(kx - 2.6)},-17.6 q2.6,-1.4 5,0.6`, S.hlw * 0.8, ch.hairHi);
  s2 += hp(capPath([[-100, 3, 0.4], [-92, 2.6, 0.3], [-80, -5], [-48, -10.4], [-14, -12.6], [0, -13.6], [14, -12.6], [48, -10.4], [80, -5], [92, 2.6, 0.3], [100, 3, 0.4]], Rr, th, sn, -16.6, 0.9), hc) + L(`M${f(X(0))},-13.4 Q${f(X(-30))},-14.4 ${f(X(-70))},-9.6 M${f(X(0))},-13.4 Q${f(X(30))},-14.4 ${f(X(70))},-9.6`, S.hlw * 0.9, ch.hairHi, `opacity="0.75"`);
  // the wet strands: tapered, from the part over the temple to the cheekbone, curling at the end (not over the eyes)
  if (wet > 0) for (const sd of [-1, 1]) {
    if (V(sd * 70) < 0.15) continue;
    const x0 = X(sd * 12), x1 = X(sd * 66, Rr + 0.2), x2 = X(sd * 74, Rr - 0.2), w = S.hlw;
    s2 += `<path d="M${f(x0)},-12.8 Q${f(x1 + sd * 0.4)},-6 ${f(x2 + sw * 0.3)},${f(3 + 2 * wet)} q${f(-sd * 1.6)},1.6 ${f(-sd * 0.6)},-1.8 Q${f(x1 - sd * 0.8)},-5.4 ${f(x0 + sd * 1.2)},-12.8 Z" fill="${ch.hair}" stroke="${INK}" stroke-width="${f(w * 0.7)}"/>`;
  }
  return s2;
}
export function headSvg(ch, o = {}, t = 0) {
  const th = (o.th ?? 0) * D2R, sn = Math.sin(th), cs = Math.cos(th), Rr = ch.rx ?? 11.4, chin = ch.chin ?? 11, back = cs < -0.15, a = Math.abs(sn), F = sn >= 0 ? 1 : -1;
  let s = hairOf(ch, th, sn, cs, o, t, "back");
  // ears (behind the head unless turned toward us)
  const ear = (side) => { const phi = side * 92 * D2R + th, x = (Rr - 0.4) * Math.sin(phi), v = Math.cos(phi); if (v < -0.55) return null; return { x, v, svg: hp(`M${f(x - 1.6)},-2.4 Q${f(x - 2.6 * Math.sign(x || 1) * 0 - 0.2)},-4.2 ${f(x + 1.2 * Math.sign(x))},-3.4 Q${f(x + 2.8 * Math.sign(x))},0 ${f(x + 1.2 * Math.sign(x))},3.6 Q${f(x - 0.4)},4.6 ${f(x - 1.4 * Math.sign(x))},2.6 Z`, ch.skin) + L(`M${f(x + 0.4 * Math.sign(x))},-1.6 q${f(0.9 * Math.sign(x))},1.6 0,3.4`, S.hlw * 0.6, ch.skinS) }; };
  const eL = ear(-1), eR = ear(1);
  if (eL && Math.abs(eL.x) > Rr - 2.2) s += eL.svg; if (eR && Math.abs(eR.x) > Rr - 2.2) s += eR.svg;
  // the skull + face outline: round back, the lower face slides toward the turn
  const sh = (y) => sn * 4.4 * clamp((y + 3) / 14);
  const pts = [[0, -13 - (ch.style === "mary" ? 0.6 : 0)], [Rr * 0.72, -11.2], [Rr, -4], [Rr * 0.98, 2.4], [Rr * 0.8, 7.2], [Rr * 0.42, chin - 0.6], [0, chin], [-Rr * 0.42, chin - 0.6], [-Rr * 0.8, 7.2], [-Rr * 0.98, 2.4], [-Rr, -4], [-Rr * 0.72, -11.2]]
    .map(([x, y]) => [x + sh(y) - (x * F < 0 ? F * a * 0.9 * clamp((-y + 2) / 12) : 0) - (x * F > 0 ? F * a * 1.1 * clamp((y + 2) / 8) : 0), y]);
  const hd = smooth(pts);
  s += hp(hd, ch.skin);
  if (back) return s + hairOf(ch, th, sn, cs, o, t, "front");
  if (eL && Math.abs(eL.x) <= Rr - 2.2) s += eL.svg; if (eR && Math.abs(eR.x) <= Rr - 2.2) s += eR.svg;
  // profile nose bump on the outline
  const nx = (Rr - 0.2) * sn + sh(3);
  if (a > 0.55) s += hp(`M${f(nx - F * 0.6)},0.2 Q${f(nx + F * 2.4 * a)},3.2 ${f(nx + F * 1.6 * a)},4.6 Q${f(nx)},5.4 ${f(nx - F * 0.8)},5`, ch.skin);
  // cheeks, freckles
  const fy = 0.8, ex = (side) => { const phi = side * 28 * D2R + th; return { x: 9.4 * Math.sin(phi) + sh(fy), v: Math.cos(phi) }; };
  for (const sd of [-1, 1]) { const e = ex(sd); if (e.v < 0.3) continue; s += E(e.x + sd * 0.6, 5, 2.4 * e.v, 1.5, ch.style === "mary" ? "#c98a96" : "#f08f7a", `opacity="${ch.style === "mary" ? 0.14 : 0.32}"`);
    if (ch.freckles) [[-1.2, 3.8], [0.2, 3.3], [1.4, 3.9], [-0.4, 4.7], [0.9, 4.8], [-1.6, 4.9]].forEach(([u, v]) => { s += `<circle cx="${f(e.x + sd * 0.4 + u * e.v)}" cy="${v}" r="0.3" fill="#b9775a" opacity="0.7"/>`; }); }
  // eyes (the far one narrows and hides behind the nose bridge)
  const eyes = [];
  for (const sd of [-1, 1]) { const e = ex(sd); if (e.v < 0.28 || (a > 0.82 && sd * F > 0)) continue; s += eyeSvg(ch, e.x, fy, e.v, o, sd); eyes.push(e.x); }
  // brows: fear lifts the inner ends; Mary's are straight and level (the stare)
  const fear = o.fear || 0, by = -4.6 - fear * 1.2 - (o.brow || 0);
  for (const sd of [-1, 1]) { const e = ex(sd); if (e.v < 0.28 || (a > 0.82 && sd * F > 0)) continue; const w = 2.9 * (0.4 + 0.6 * e.v), inner = e.x - sd * w, outer = e.x + sd * w * 1.05;
    s += ch.style === "mary" ? L(`M${f(inner)},${f(by + 0.2)} Q${f(e.x)},${f(by - 0.7)} ${f(outer)},${f(by + 0.5)}`, S.hlw * 1.3, ch.hairS) : L(`M${f(inner)},${f(by + 0.4 - fear * 2.2)} Q${f(e.x - sd * fear * 0.6)},${f(by - 1.1 - fear * 0.6)} ${f(outer)},${f(by + 0.7 + fear * 0.4)}`, S.hlw * (1.25 + 0.4 * fear), ch.hairS); }
  // nose (front / 3/4): a small soft hook
  if (a <= 0.55) { const x = 10.6 * sn + sh(3.6); s += L(`M${f(x - F * 0.2)},1.6 Q${f(x + F * 1.2)},3.6 ${f(x - F * 0.2)},4.4`, S.hlw * 0.9, ch.skinS); }
  // tears (Mary, the bad reflection): dark-red tracks from the lower lid down the cheek, a drop at the end
  if (o.tear > 0) for (const sd of [-1, 1]) { const e = ex(sd); if (e.v < 0.3 || (a > 0.82 && sd * F > 0)) continue; const x = e.x - sd * 0.5, len = 6.8 * clamp(o.tear), y0 = fy + 2.2;
    s += `<path d="M${f(x - 0.32)},${f(y0)} C${f(x - 0.9)},${f(y0 + len * 0.35)} ${f(x + 0.5)},${f(y0 + len * 0.6)} ${f(x - 0.1)},${f(y0 + len)} C${f(x + 0.9)},${f(y0 + len * 0.6)} ${f(x - 0.4)},${f(y0 + len * 0.35)} ${f(x + 0.32)},${f(y0)} Z" fill="${C.yTear}" opacity="0.9"/><circle cx="${f(x - 0.1)}" cy="${f(y0 + len + 0.2)}" r="${f(0.5 * clamp(o.tear * 2))}" fill="${C.yTear}"/>`; }
  // mouth
  const mx = (10.2 - 2.6 * a * a) * sn + sh(7), my = 7, mw = 2.3 * (0.55 + 0.45 * cs), m = o.mouth ?? (o.talk > 0.1 ? "talk" : (o.fear > 0.6 ? "o" : (o.smile > 0.4 ? "smile" : "line"))), lipC = ch.style === "mary" ? C.yLip : "#8a4a44";
  if (m === "o" || m === "talk") { const oo = m === "o" ? 0.55 : clamp(o.talk); s += `<path d="M${f(mx - mw * 0.75)},${f(my)} Q${f(mx)},${f(my - 0.9)} ${f(mx + mw * 0.75)},${f(my)} Q${f(mx + mw * 0.6)},${f(my + 1.2 + 1.8 * oo)} ${f(mx)},${f(my + 1.3 + 2 * oo)} Q${f(mx - mw * 0.6)},${f(my + 1.2 + 1.8 * oo)} ${f(mx - mw * 0.75)},${f(my)} Z" fill="#6e2c34" stroke="${INK}" stroke-width="${f(S.hlw * 0.7)}"/>` + (m === "talk" ? E(mx, my + 1.1 + 1.4 * oo, mw * 0.4, 0.5, "#c0606a", `opacity="0.8"`) : ""); }
  else if (m === "grin") s += `<path d="M${f(mx - mw * 1.2)},${f(my - 0.4)} Q${f(mx)},${f(my + 0.4)} ${f(mx + mw * 1.2)},${f(my - 0.4)} Q${f(mx + mw * 0.7)},${f(my + 3)} ${f(mx)},${f(my + 3.1)} Q${f(mx - mw * 0.7)},${f(my + 3)} ${f(mx - mw * 1.2)},${f(my - 0.4)} Z" fill="#6e2c34" stroke="${INK}" stroke-width="${f(S.hlw * 0.7)}"/><path d="M${f(mx - mw * 1.0)},${f(my)} Q${f(mx)},${f(my + 0.9)} ${f(mx + mw * 1.0)},${f(my)} L${f(mx + mw * 0.85)},${f(my + 1)} Q${f(mx)},${f(my + 1.6)} ${f(mx - mw * 0.85)},${f(my + 1)} Z" fill="#fbf4ec"/>`;
  else if (m === "press") s += L(`M${f(mx - mw * 0.8)},${f(my + 0.3)} Q${f(mx)},${f(my - 0.2)} ${f(mx + mw * 0.8)},${f(my + 0.3)}`, S.hlw * 1.3, lipC) + L(`M${f(mx - mw * 0.9)},${f(my + 0.1)} l-0.4,-0.2 M${f(mx + mw * 0.9)},${f(my + 0.1)} l0.4,-0.2`, S.hlw * 0.8, ch.skinS);
  else if (m === "smile") s += L(`M${f(mx - mw)},${f(my - 0.3)} Q${f(mx)},${f(my + 1.8 * (o.smile || 0.6))} ${f(mx + mw)},${f(my - 0.3)}`, S.hlw * 1.2, lipC);
  else if (ch.style === "mary") s += `<path d="M${f(mx - mw * 0.75)},${f(my + 0.2)} Q${f(mx)},${f(my - 0.5)} ${f(mx + mw * 0.75)},${f(my + 0.2)} Q${f(mx)},${f(my + 1.3)} ${f(mx - mw * 0.75)},${f(my + 0.2)} Z" fill="${lipC}"/>` + L(`M${f(mx - mw * 0.75)},${f(my + 0.2)} Q${f(mx)},${f(my - 0.1)} ${f(mx + mw * 0.75)},${f(my + 0.2)}`, S.hlw * 0.8, "#5a2a32");
  else s += L(`M${f(mx - mw * 0.7)},${f(my + 0.2)} Q${f(mx)},${f(my + 0.7)} ${f(mx + mw * 0.7)},${f(my + 0.2)}`, S.hlw * 1.1, lipC);
  s += hairOf(ch, th, sn, cs, o, t, "front");
  // round glasses (Zoe): big lenses (a reflection fits in each), a glare arc, the bridge over the nose
  if (ch.glasses && o.glasses !== 0) {
    const lens = [];
    for (const sd of [-1, 1]) { const e = ex(sd); if (e.v < 0.2 || (a > 0.85 && sd * F > 0)) continue; lens.push({ x: e.x, rx: 4.5 * (0.35 + 0.65 * e.v), ry: 4.5 }); }
    for (const l of lens) { if (o.lensContent) s += o.lensContent(l); else s += E(l.x, fy, l.rx, l.ry, "#cfe2f2", `opacity="0.18"`); s += L(`M${f(l.x - l.rx * 0.55)},${f(fy - l.ry * 0.6)} Q${f(l.x - l.rx * 0.1)},${f(fy - l.ry * 0.9)} ${f(l.x + l.rx * 0.3)},${f(fy - l.ry * 0.8)}`, S.hlw * 0.9, "#ffffff", `opacity="0.55"`); }
    for (const l of lens) s += E(l.x, fy, l.rx, l.ry, "none", `stroke="${INK}" stroke-width="${f(S.hlw * 2.6)}"`) + E(l.x, fy, l.rx, l.ry, "none", `stroke="${C.zFrame}" stroke-width="${f(S.hlw * 1.4)}"`);
    if (lens.length === 2) s += L(`M${f(lens[0].x + lens[0].rx)},${f(fy - 0.6)} Q${f((lens[0].x + lens[1].x) / 2)},${f(fy - 1.8)} ${f(lens[1].x - lens[1].rx)},${f(fy - 0.6)}`, S.hlw * 1.4, C.zFrame);
    const ar = lens.find((l) => true); if (ar && a < 0.82) { const sd = -F, l = lens[0]; s += L(`M${f(l.x - l.rx)},${f(fy - 0.4)} L${f(-F * (Rr - 0.6) + sh(0))},-0.6`, S.hlw * 1.4, C.zFrame); }
  }
  return s;
}

// ---------------------------------------------------------------- arms and legs
function ik(a, b, l1, l2, side = 1) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(Math.hypot(dx, dy), l1 + l2 - 0.01), u = (d * d + l1 * l1 - l2 * l2) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - u * u)), dl = Math.hypot(dx, dy) || 1;
  const ex = a[0] + dx / dl * u - dy / dl * h * side, ey = a[1] + dy / dl * u + dx / dl * h * side;
  return [ex, ey, a[0] + dx / dl * d, a[1] + dy / dl * d];
}
// one arm: upper sleeve (stroke) + limbs.attachedArm forearm and simple hand, in px (inside the figure's scale(1/k))
function armSvg(sh, wr0, P, k, o) {
  const [ex, ey, wx, wy] = ik(sh, wr0, P.up, P.fo, o.side ?? 1), sc = P.palm * k / 176, sp = (p) => ({ x: p[0] * k, y: p[1] * k });
  const el = sp([ex, ey]), wr = sp([wx, wy]), shp = sp(sh), w = 236 * Math.max(0.15, sc), ang = Math.atan2(wr.x - el.x, -(wr.y - el.y)) * 180 / Math.PI, Lf = Math.hypot(wr.x - el.x, wr.y - el.y);
  const r = o.ol, fore = attachedArm({ root: { x: 0, y: Lf }, hand: { x: 0, y: 0 }, scale: sc, sleeve: o.sleeve, skin: o.skin, pose: o.pose || "open", bar: o.bar, look: "simple" });
  const g = `<g transform="translate(${f(wr.x)},${f(wr.y)}) rotate(${f(ang)}) scale(${o.mir ? -1 : 1},1)">${fore}</g>`;
  const up = `M${f(shp.x)},${f(shp.y)} L${f(el.x)},${f(el.y)}`;
  let s = `<g filter="url(#bm-ol${r})">` + L(up, w, o.sleeve) + g + L(up, w - 0.5, o.sleeve) + L(`M${f(lerp(shp.x, el.x, 0.25))},${f(lerp(shp.y, el.y, 0.25))} L${f(lerp(shp.x, el.x, 0.85))},${f(lerp(shp.y, el.y, 0.85))}`, w * 0.18, mix(o.sleeve, "#ffffff", 0.12), `opacity="0.45"`) + "</g>";
  if (o.lace) s += L(`M${f(wr.x - Math.cos(ang * D2R) * w * 0.4)},${f(wr.y - Math.sin(ang * D2R) * w * 0.4)} L${f(wr.x + Math.cos(ang * D2R) * w * 0.4)},${f(wr.y + Math.sin(ang * D2R) * w * 0.4)}`, w * 0.16, C.yLace, `stroke-dasharray="${f(w * 0.1)} ${f(w * 0.04)}" transform="translate(${f(Math.sin(ang * D2R) * w * 0.12)},${f(-Math.cos(ang * D2R) * w * 0.12)})"`);
  const tip = { x: wr.x + Math.sin(ang * D2R) * 280 * sc, y: wr.y - Math.cos(ang * D2R) * 280 * sc };
  return { svg: s, wrist: wr, tip, el };
}
// a tapered limb as one silhouette: all ink first, then all fill (no inner lines)
function limb(pts, ws, fill, lw, shadeCol) {
  const seg = (i, grow) => { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], w0 = ws[i] / 2 + grow, w1 = ws[i + 1] / 2 + grow, l = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / l, ny = (x1 - x0) / l;
    return `<path d="M${f(x0 + nx * w0)},${f(y0 + ny * w0)} L${f(x1 + nx * w1)},${f(y1 + ny * w1)} L${f(x1 - nx * w1)},${f(y1 - ny * w1)} L${f(x0 - nx * w0)},${f(y0 - ny * w0)} Z"/>` + `<circle cx="${f(x1)}" cy="${f(y1)}" r="${f(w1)}"/>` + (i === 0 ? `<circle cx="${f(x0)}" cy="${f(y0)}" r="${f(w0)}"/>` : ""); };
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

// ---------------------------------------------------------------- the figure
export function fig(st = {}, t = 0) {
  const ch = CH[st.who ?? "mia"], P = ch.P, k = st.k ?? 4.4, s0 = clamp(st.turn ?? 0.5, -1, 1), sg = s0 < 0 ? -1 : 1, a = Math.abs(s0), back = st.view === "back";
  const lwPx = clamp(1.3 + 0.19 * k, 2, 6.5), r = lwPx < 2.6 ? 1 : lwPx < 3.6 ? 1.5 : lwPx < 5 ? 2 : 3;
  S = { lw: lwPx / k, hlw: lwPx / k / P.hs, lg: null, hg: null };
  const id = uid("f"), seed = (st.seed ?? (st.who === "zoe" ? 7 : st.who === "mary" ? 13 : st.who === "mom" ? 21 : 3));
  const br = st.breath ?? (0.5 + 0.5 * Math.sin(t * TAU / 3.4 + seed)), breathY = -br * 0.7;
  const headC = -(P.Hh - 13 * P.hs), chinY = headC + (ch.chin ?? 11) * P.hs, collar = chinY + 4.4, shY = collar + 2.2 + breathY * 0.6, waY = shY + P.Hh * 0.16, hiY = -P.Hh * (ch.P === KID ? 0.52 : 0.49);
  const lean = (st.lean ?? 0) * D2R, piv = [0, hiY];
  const rot = (p) => { const dx = p[0] - piv[0], dy = p[1] - piv[1]; return [piv[0] + dx * Math.cos(lean) - dy * Math.sin(lean), piv[1] + dx * Math.sin(lean) + dy * Math.cos(lean)]; };
  // torso key views (facing right): near side = -x
  const K3 = (fr, q, sd) => a <= 0.5 ? lerp(fr, q, a / 0.5) : lerp(q, sd, (a - 0.5) / 0.5);
  const wsh = st.weight ?? 0, hipX = wsh * 1.6;
  const shN = K3(-P.shW, -P.shW * 0.96, -P.shW * 0.42), shF = K3(P.shW, P.shW * 0.7, P.shW * 0.46), neckX = K3(0, 1.8, 2.8);
  const waN = K3(-P.waW, -P.waW * 0.98, -P.waW * 0.66), waF = K3(P.waW, P.waW * 0.78, P.waW * 0.66), hiN = K3(-P.hiW, -P.hiW, -P.hiW * 0.7) + hipX, hiF = K3(P.hiW, P.hiW * 0.8, P.hiW * 0.66) + hipX;
  // lights: body + head gradients in local units
  let defsS = "";
  if (st.lt) { const d = st.lt.dir, dl = Math.hypot(d[0], d[1]) || 1, dx = d[0] / dl * sg, dy = d[1] / dl, cy = (headC + 0) / 2, Lh = P.Hh * 0.45, g1 = lgrad(dx * Lh, cy + dy * Lh, -dx * Lh, cy - dy * Lh, st.lt.col ?? C.warm, st.lt.a ?? 0.45, st.lt.sh ?? 0.35), g2 = lgrad(dx * 13, dy * 13, -dx * 13, -dy * 13, st.lt.col ?? C.warm, (st.lt.a ?? 0.45) * 0.9, (st.lt.sh ?? 0.35) * 0.9); defsS = g1.def + g2.def; S.lg = g1.id; S.hg = g2.id; }
  let s = `<defs>${defsS}</defs>`;
  const dressHem = 0;
  // arms (wrists in local cm, before lean; defaults hang at the sides)
  const ji = P.palm * 0.66, shNp = rot([shN + ji, shY + ji]), shFp = rot([shF - ji, shY + ji]);
  const hang = (sd) => [sd < 0 ? shN + ji - 1.2 - a * 2 : shF - ji + 1.2 + a, shY + ji + P.up + P.fo - 1.2];
  const armO = (sd) => ({ sleeve: ch.top, skin: ch.skin, ol: r, lace: ch.dress, pose: sd < 0 ? st.hN : st.hF, bar: sd < 0 ? st.barN : st.barF, side: sd < 0 ? (st.eN ?? 1) : (st.eF ?? -1), mir: sd > 0 ? !back : back });
  const armN = armSvg(shNp, st.wN ?? hang(-1), P, k, armO(-1)), armF = armSvg(shFp, st.wF ?? hang(1), P, k, armO(1));
  const inPx = (x) => `<g transform="scale(${f(1 / k)})">${x}</g>`;
  if (!back && a > 0.15) s += inPx(armF.svg);
  // head placement (computed early: Mary's hair hangs behind the body)
  const hturn = clamp(s0 * sg + (st.hturn ?? 0) * sg, -1, 1), tilt = (st.tilt ?? 0) * sg, nod = st.nod ?? 0;
  const neckTop = rot([neckX + Math.sin(tilt * D2R) * 2, collar - 1]), hc = rot([neckX + 0.6 * sg * 0 + (st.headX ?? 0) + lerp(0, 1.4, a), headC + nod + breathY * 0.3]);
  const ho = { ...st, th: (back ? 180 : hturn * 80), sway: st.sway };
  const headG = (inner) => `<g transform="translate(${f(hc[0])},${f(hc[1])}) rotate(${f(tilt + lean / D2R * 0.6)}) scale(${P.hs})">${inner}</g>`;
  if (ch.style === "mary" && !back) s += headG(hairOf(ch, hturn * 80 * D2R, Math.sin(hturn * 80 * D2R), Math.cos(hturn * 80 * D2R), ho, t, "back"));
  // legs
  const legs = st.legs ?? (ch.dress ? "dress" : "stand");
  if (legs === "stand" || legs === "run") {
    const hip = (sd) => [sd < 0 ? lerp(hiN, hiF, 0.28) : lerp(hiN, hiF, 0.72), hiY + 2], wsd = (sd) => (sd < 0 ? -1 : 1);
    const leg = (sd) => { const h = hip(sd); let ft, kn;
      if (legs === "run") { const ph = (st.step ?? 0) + (sd < 0 ? 0 : Math.PI), sw = Math.sin(ph), lift = Math.max(0, Math.cos(ph)); ft = [h[0] + sw * 26 * lerp(0.3, 1, a), -lift * 16]; kn = ik(h, ft, -hiY * 0.5, -hiY * 0.5 - 2, 1); }
      else { const soft = (wsh * wsd(sd) < 0) ? Math.abs(wsh) : 0; ft = [h[0] + sd * lerp(1.4, 0.2, a) - soft * 1.2 + (a > 0.6 ? sd * 3 : 0), -soft * 1.2]; kn = ik(h, ft, -hiY * 0.5, -hiY * 0.5 - 0.6, 1); }
      return { h, kn: [kn[0], kn[1]], ft: [kn[2], kn[3]] }; };
    const lN = leg(-1), lF = leg(1);
    for (const lg of (a > 0.3 ? [lF, lN] : [lN, lF])) {
      s += limb([lg.h, lg.kn, lg.ft.map((v, i) => i ? v - P.ankle * 1.6 : v)], [P.thigh * 2, P.thigh * 1.45, P.ankle * 2.4], ch.pants, S.lw, ch.pantsS);
      s += sockF(lg.ft[0], lg.ft[1], P, ch.sock, 1, a, S.lw);
      s += L(`M${f(lg.ft[0] - P.ankle * 1.2)},${f(lg.ft[1] - P.ankle * 1.55)} L${f(lg.ft[0] + P.ankle * 1.2)},${f(lg.ft[1] - P.ankle * 1.55)}`, S.lw * 1.4, ch.pantsS);
    }
  }
  if (back && a > 0.15) s += inPx(armF.svg);
  // the neck (limbs.attachedNeck: follows the head on any tilt)
  const nb = rot([neckX, collar + 1.6]);
  s += attachedNeck({ base: { x: nb[0], y: nb[1] }, head: { x: hc[0], y: hc[1] }, rot: tilt, scale: P.hs, jaw: 9, wTop: P.neck * 0.9, wBot: P.neck * 1.05, skin: ch.skin, skinS: ch.skinS, lw: S.lw });
  // torso: shirt / nightshirt / dress bodice + skirt
  const hemY = ch.dress ? 0 : hiY + (ch.P === KID ? 7 : 9), hemN = ch.dress ? hiN - 9 : hiN - 1, hemF = ch.dress ? hiF + 9 : hiF + 1;
  const tp = [[neckX - P.neck * 1.3, collar + 0.4], [shN + 2.2, shY - 0.4], [shN, shY + 3], [shN + 0.6, shY + 10], [waN - 0.4, waY], [hiN - 0.6, hiY], [hemN, hemY], [lerp(hemN, hemF, 0.5), hemY + (ch.dress ? 1.2 : 0.8)], [hemF, hemY], [hiF + 0.6, hiY], [waF + 0.4, waY], [shF - 0.4, shY + 10], [shF, shY + 3], [shF - 2.2, shY - 0.4], [neckX + P.neck * 1.3, collar + 0.4]].map(rot);
  const tD = smooth(tp, true, 0.35), clip = uid("tc");
  s += `<clipPath id="${clip}"><path d="${tD}"/></clipPath>` + pth(tD, ch.top, false);
  if (!back) {
    const plk = rot([neckX + K3(0, 3.2, 6), 0]), px = (y) => rot([neckX + K3(0, 3.2, 6.4) + (y - collar) * 0, y]);
    s += `<g clip-path="url(#${clip})">`;
    if (ch.print === "moon" || ch.print === "dot") s += R(-40, collar - 4, 80, 140, `url(#bm-${ch.print}${st.who})`);
    s += R(-40, collar - 4, 80, 140, "none");
    // side shading (the far side and under the arms) and fold wedges
    s += `<path d="${smooth([[shF - 4, shY + 4], [waF - 2, waY], [hiF - 2, hiY], [hemF, hemY], [hemF + 4, hemY], [hiF + 3, hiY], [shF + 3, shY]].map(rot))}" fill="${ch.topS}" opacity="0.55"/>`;
    s += `<path d="M${f(rot([waN + 3, waY + 2])[0])},${f(rot([waN + 3, waY + 2])[1])} q2,4 1,${f(hemY - waY - 3)} l2.4,0 q-1,-6 -3.4,${f(-(hemY - waY - 3))} Z" fill="${ch.topS}" opacity="0.45"/>`;
    if (ch.dress) {
      // bodice seam at the waist, skirt folds, a row of small covered buttons, the high lace collar + cameo
      const wy = rot([0, waY + 2]); s += L(`M${f(rot([waN, waY + 2])[0])},${f(rot([waN, waY + 2])[1])} Q${f(wy[0])},${f(wy[1] + 2)} ${f(rot([waF, waY + 2])[0])},${f(rot([waF, waY + 2])[1])}`, S.lw * 1.2, ch.topS);
      [-0.55, -0.15, 0.25, 0.62].forEach((u, i) => { const x0 = lerp(hiN, hiF, (u + 1) / 2), p0 = rot([x0, hiY + 4]), p1 = rot([lerp(hemN, hemF, (u + 1) / 2) + u * 3, -2]); s += `<path d="M${f(p0[0])},${f(p0[1])} L${f(p1[0] - 2.4)},${f(p1[1])} L${f(p1[0] + 2.4)},${f(p1[1])} Z" fill="${ch.topS}" opacity="${i % 2 ? 0.55 : 0.4}"/>`; });
      s += L(`M${f(rot([hiN + 4, hiY + 3])[0])},${f(rot([hiN + 4, hiY + 3])[1])} L${f(rot([hemN + 3, -3])[0])},${f(rot([hemN + 3, -3])[1])}`, 2.4, ch.topHi, `opacity="0.35"`);
      for (let i = 0; i < 6; i++) { const p = px(collar + 5 + i * 3.4); s += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="0.75" fill="${ch.topHi}" stroke="${INK}" stroke-width="${f(S.lw * 0.5)}"/>`; }
    } else {
      // pyjama placket with buttons + piped collar; the hem band
      for (let i = 0; i < 4; i++) { const p = px(collar + 6 + i * ((hemY - collar - 9) / 3.4)); s += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(0.95)}" fill="${ch.topHi}" stroke="${INK}" stroke-width="${f(S.lw * 0.6)}"/>`; }
      const p0 = px(collar + 3), p1 = px(hemY - 1); s += L(`M${f(p0[0] - 1.4)},${f(p0[1])} L${f(p1[0] - 1.4)},${f(p1[1])}`, S.lw * 0.9, ch.topS);
      s += L(`M${f(rot([hemN + 1, hemY - 1.6])[0])},${f(rot([hemN + 1, hemY - 1.6])[1])} L${f(rot([hemF - 1, hemY - 1.6])[0])},${f(rot([hemF - 1, hemY - 1.6])[1])}`, S.lw * 1.6, ch.topHi, `opacity="0.75"`);
    }
    s += "</g>";
    if (S.lg) s += `<path d="${tD}" fill="url(#${S.lg})"/>`;
    // collar
    const nl = rot([neckX - P.neck * 1.35, collar]), nr = rot([neckX + P.neck * 1.35, collar]), nb = rot([neckX + K3(0, 1.4, 2.4), collar + 5.4]);
    if (ch.dress) {
      const c0 = rot([neckX - P.neck * 1.1, collar - 6.4]), c1 = rot([neckX + P.neck * 1.1, collar - 6.4]);
      s += pth(`M${f(nl[0])},${f(nl[1] + 1)} L${f(c0[0])},${f(c0[1])} Q${f((c0[0] + c1[0]) / 2)},${f(c0[1] + 1.4)} ${f(c1[0])},${f(c1[1])} L${f(nr[0])},${f(nr[1] + 1)} Q${f((nl[0] + nr[0]) / 2)},${f(nl[1] + 2.6)} ${f(nl[0])},${f(nl[1] + 1)} Z`, ch.top);
      s += L(`M${f(c0[0])},${f(c0[1] + 0.3)} Q${f((c0[0] + c1[0]) / 2)},${f(c0[1] + 1.7)} ${f(c1[0])},${f(c1[1] + 0.3)}`, 1.1, C.yLace, `stroke-dasharray="1.1 0.5"`);
      const cm = rot([neckX + K3(0, 1.2, 2), collar + 2.2]);   // the cameo brooch: an oval with a pale profile relief
      s += E(cm[0], cm[1], 1.9, 2.4, "#c9a36a", `stroke="${INK}" stroke-width="${f(S.lw * 0.7)}"`) + E(cm[0], cm[1], 1.35, 1.85, "#8a5a5e") + `<path d="M${f(cm[0] - 0.2)},${f(cm[1] - 1.3)} q0.9,0.2 0.8,1 q0.5,0.4 0,0.6 q0.2,0.7 -0.6,1.2 q-0.6,-0.5 -0.6,-1.6 Z" fill="#efe3d4"/>`;
    } else {
      s += `<path d="M${f(nl[0])},${f(nl[1])} L${f(nl[0] - 2.6)},${f(nl[1] + 4.2)} L${f(nb[0])},${f(nb[1])} Z M${f(nr[0])},${f(nr[1])} L${f(nr[0] + 2.4)},${f(nr[1] + 4.2)} L${f(nb[0])},${f(nb[1])} Z" fill="${mix(ch.top, "#ffffff", 0.14)}" stroke="none"/>`;
      s += `<path d="M${f(nl[0])},${f(nl[1])} L${f(nl[0] - 2.6)},${f(nl[1] + 4.2)} L${f(nb[0])},${f(nb[1])} Z M${f(nr[0])},${f(nr[1])} L${f(nr[0] + 2.4)},${f(nr[1] + 4.2)} L${f(nb[0])},${f(nb[1])} Z" fill="none" stroke="${INK}" stroke-width="${f(S.lw)}" stroke-linejoin="round"/>`;
    }
  } else if (S.lg) s += `<path d="${tD}" fill="url(#${S.lg})"/>`;
  // head (+ Mary's long locks in front of the shoulders)
  s += headG(headSvg(ch, ho, t));
  if (ch.style === "mary" && !back) for (const sd of [-1, 1]) {
    const th = hturn * 80 * D2R, v = Math.cos(sd * 88 * D2R + th); if (v < -0.1) continue;
    const x = (ch.rx + 0.6) * Math.sin(sd * 88 * D2R + th), sw = Math.sin(t * 1.5 + sd) * 0.6;
    s += headG(hp(smooth([[x + sd * 0.4, -2], [x + sd * 2.2, 6], [x + sd * 3 + sw, 18], [x + sd * 2.2 + sw * 1.4, 30], [x + sd * 0.6 + sw * 1.2, 33.4], [x - sd * 1.2 + sw, 28], [x - sd * 0.4, 14], [x - sd * 0.2, 4]]), ch.hair, true) + L(`M${f(x + sd * 0.4)},2 Q${f(x + sd * 1.8 + sw)},16 ${f(x + sd * 1.2 + sw)},29`, S.hlw * 0.9, ch.hairHi, `opacity="0.6"`));
  }
  if (back || a <= 0.15) s += inPx(armN.svg + (back ? "" : armF.svg)); else s += inPx(armN.svg);
  const X0 = st.x ?? 540, Y0 = st.y ?? 1700, M = (p) => ({ x: X0 + sg * p.x, y: Y0 + p.y });
  const svg = `<g transform="translate(${f(X0)},${f(Y0)}) scale(${f(sg * k)},${f(k)})">${s}</g>`;
  return { svg, k, head: { x: X0 + sg * hc[0] * k, y: Y0 + hc[1] * k, r: (ch.rx ?? 11.4) * P.hs * k }, hand: { N: M(armN.wrist), F: M(armF.wrist), Ntip: M(armN.tip), Ftip: M(armF.tip) }, top: Y0 + (headC - 16 * P.hs) * k, P };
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

// ================================================================ PROPS (px, placed by base point; k = px per cm)
// a pillar candle on a saucer: wax drips (one frozen mid-run), a dark wick; flame lean (+ = toward screen right) and dip 0..1
export function flame(x, y, k, t = 0, o = {}) {
  const fl = Math.sin(t * 17.3) * 0.5 + Math.sin(t * 7.1 + 1) * 0.5, dip = o.dip ?? 0, h = k * (5.6 + fl * 0.5) * (1 - 0.55 * dip), w = k * 1.25 * (1 - 0.2 * dip), ln = (o.lean ?? 0) * k * 2.4 + fl * k * 0.25;
  const out = `M${f(x - w)},${f(y)} Q${f(x - w * 1.1)},${f(y - h * 0.45)} ${f(x + ln)},${f(y - h)} Q${f(x + w * 1.1)},${f(y - h * 0.45)} ${f(x + w)},${f(y)} Q${f(x)},${f(y + w * 1.1)} ${f(x - w)},${f(y)} Z`;
  const inn = `M${f(x - w * 0.5)},${f(y - h * 0.05)} Q${f(x - w * 0.5)},${f(y - h * 0.45)} ${f(x + ln * 0.8)},${f(y - h * 0.72)} Q${f(x + w * 0.5)},${f(y - h * 0.45)} ${f(x + w * 0.5)},${f(y - h * 0.05)} Q${f(x)},${f(y + w * 0.5)} ${f(x - w * 0.5)},${f(y - h * 0.05)} Z`;
  return glow(x + ln * 0.5, y - h * 0.5, k * 34 * (1 - 0.4 * dip) * (o.pool ?? 1), "warm", 0.55 * (1 - 0.4 * dip)) + glow(x + ln * 0.5, y - h * 0.45, k * 9, "hot", 0.9) + `<path d="${out}" fill="#ffa63c"/><path d="${inn}" fill="#fff3c4"/>` + E(x, y - k * 0.3, w * 0.42, k * 0.5, "#6b8ad8", `opacity="0.75"`);
}
export function candle(x, y, k, t = 0, o = {}) {
  const w = k * 7, h = k * (o.h ?? 11), top = y - k * 1.2 - h, lit = o.lit ?? 1;
  let s = contact(x, y + k * 0.2, k * 9, 0.8) + E(x, y - k * 0.4, k * 8.6, k * 1.4, "#d9cfc4", `stroke="${INK}" stroke-width="2.4"`) + E(x, y - k * 0.9, k * 7.2, k * 1.0, "#efe7dc");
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
// fingertip points of a limbs.mjs simple 'palm' hand (for fog trails and contact): wrist, root, k
export function palmTips(wr, rt, k) {
  const dx = wr.x - rt.x, dy = wr.y - rt.y, l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l;
  return [[-66, 100], [-22, 112], [22, 106], [66, 88]].map(([fx, len]) => ({ x: wr.x + fx * k * -uy + (170 + len - 20) * k * ux, y: wr.y + fx * k * ux + (170 + len - 20) * k * uy }));
}
// Mary's palm pressed flat on the glass from the inside: palm to camera, fingers together, a blanched contact patch,
// a fog ring from the warmth of the hand. o { wrist {x, y}, root {x, y}, k (palm scale: 1 = 176 px palm), ang, press 0..1 }
export function glassPalm(o = {}) {
  const k = o.k ?? 1.3, wr = o.wrist, rt = o.root, press = o.press ?? 1;
  let s = attachedArm({ root: rt, hand: wr, scale: k, sleeve: C.yDress, skin: o.skin ?? "#f0cfbd", pose: o.pose ?? "palm", look: "simple" });
  const dx = wr.x - rt.x, dy = wr.y - rt.y, l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, pc = { x: wr.x + ux * 95 * k, y: wr.y + uy * 95 * k };
  const nx = -uy, ny = ux, cx = wr.x - ux * 40 * k, cy = wr.y - uy * 40 * k, lt = o.lt ?? [0.4, 1];
  const halo = `<g filter="url(#bm-halo)" opacity="${op(0.5 * (o.halo ?? 1))}">${s}</g>`;
  s = litOver(`<g filter="url(#bm-ol1)">${s}</g>`, pc.x + lt[0] * 260 * k, pc.y + lt[1] * 260 * k, pc.x - lt[0] * 200 * k, pc.y - lt[1] * 200 * k, "#ffb060", 0.5, 0.5);
  s += E(pc.x, pc.y + 10 * k, 46 * k * press, 36 * k * press, "#fff6f0", `opacity="${op(0.22 * press)}" filter="url(#bm-b8)"`);
  return { svg: halo + key("mary", s), palm: pc, top: { x: wr.x + ux * 290 * k, y: wr.y + uy * 290 * k } };
}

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
  let s = R(0, -100, W, Y(2.4) + 100, "#2c3d5c") + R(0, Y(2.4), W, Y(1.2) - Y(2.4), TILE.paint) + R(0, -100, W, Y(1.2) + 100, "url(#bm-paper)") + R(0, -100, W, Y(2.4) + 100, "url(#bm-paper)") + R(0, Y(2.4) - 10, W, 14, "#3a4e70", `stroke="${INK}" stroke-width="2"`) + (o.pic === 0 ? "" : ((px, py, pw, ph) => R(px, py, pw, ph, "#8a6a4c", `stroke="${INK}" stroke-width="3"`) + R(px + 12, py + 12, pw - 24, ph - 24, "#3d5a86") + `<path d="M${px + 12},${py + ph - 12} L${px + 12},${py + ph * 0.6} Q${px + pw * 0.35},${py + ph * 0.4} ${px + pw * 0.55},${py + ph * 0.58} Q${px + pw * 0.75},${py + ph * 0.48} ${px + pw - 12},${py + ph * 0.62} L${px + pw - 12},${py + ph - 12} Z" fill="#2a4064"/><circle cx="${px + pw * 0.7}" cy="${py + ph * 0.3}" r="${ph * 0.1}" fill="#dfe6c8"/>`)(X(-0.38), Y(2.27), 0.5 * sc, 0.4 * sc)) + tiles(X(-2), Y(1.2), X(2), Y(0), 0.15 * sc, TILE.mid, TILE.grout, 4);
  // ceiling lamp (off), a reflected candle glow on the far wall
  // the door: frame, leaf swung into the hall, the dark gap (the only near-black)
  const d0 = X(o.doorX ?? 0.32), d1 = d0 + 0.8 * sc, gap = o.gap ?? 0.42;
  s += R(d0 - 14, Y(2.04), d1 - d0 + 28, Y(0) - Y(2.04), TILE.wood, `stroke="${INK}" stroke-width="2.4"`);
  s += R(d0, Y(2.0), d1 - d0, Y(0) - Y(2.0), o.hall ?? "#0f1630");
  if (o.hallLight) s += o.hallLight(d0, d1, Y);
  const lx = d0 + (d1 - d0) * gap;   // leaf edge: the leaf hides the left part of the opening
  s += `<path d="M${f(d0)},${f(Y(2.0))} L${f(lx)},${f(Y(2.0) - 22)} L${f(lx)},${f(Y(0) + 26)} L${f(d0)},${f(Y(0))} Z" fill="#c6c9cc" stroke="${INK}" stroke-width="2.4"/>` + R(lx - 26, (Y(1.0) + Y(1.05)) / 2, 14, 30, "#c9a65a", `stroke="${INK}" stroke-width="1.6"`);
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
  s += R(0, Y(0) - 10, W, 400, "#3a4a66");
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
  if (o.mia !== false) inner += `<g filter="url(#bm-glass)">${key("face", fig({ who: "mia", x: 430, y: 3064, k: 16.5, turn: -0.2, look: [0.15, 0], fear: 0.35, mouth: "press", lt: { dir: [0.5, 1], col: "#ffb860", a: 0.7 * ca + 0.08, sh: 0.4 }, ...(o.mia ?? {}) }, t).svg)}</g>`;
  if (o.maryFront) inner += o.maryFront;
  // lighting inside the glass: the candle pool + falloff to blue
  inner += glow(cx - 60, 1250, 820, "warm", 0.62 * ca) + shade(cx - 60, 1200, 1300, 0.55, C.night, 1);
  if (!lit) inner += tint(0.38, "#141c3c");
  let palm = null;
  if (o.maryArm) { palm = glassPalm(o.maryArm); inner += fog(o.fogIn ?? [], o.trailsIn ?? []) + palm.svg; }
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
  s += candle(cx, cy, ck, t, cand);
  // the candle's light on the counter + frame, falloff, cool fill
  s += glow(cx, cy - 120, 520, "warm", 0.5 * ca) + shade(cx, 1250, 1400, 0.5, C.night, 1);
  if (!lit) s += tint(0.32, "#141c3c");
  if (o.phoneLight) s += o.phoneLight;
  return { svg: s, palm };
}
export function matchbox(x, y, k) {
  return contact(x, y, k * 6, 0.6) + `<path d="M${f(x - k * 5)},${f(y)} L${f(x - k * 5)},${f(y - k * 2)} L${f(x - k * 3.6)},${f(y - k * 3.2)} L${f(x + k * 6.2)},${f(y - k * 3.2)} L${f(x + k * 5)},${f(y - k * 2)} L${f(x + k * 5)},${f(y)} Z" fill="#c33f36" stroke="${INK}" stroke-width="2"/>` + R(x - k * 5, y - k * 2, k * 10, k * 0.7, "#6a3b2a") +
    L(`M${f(x + k * 6)},${f(y + k * 0.2)} L${f(x + k * 13)},${f(y - k * 0.6)}`, k * 0.55, "#e3c48e") + `<path d="M${f(x + k * 13)},${f(y - k * 0.6)} q${f(k * 1.4)},${f(-k * 0.6)} ${f(k * 1.2)},${f(-k * 1.8)} q${f(-k * 1)},${f(k * 0.4)} ${f(-k * 1.6)},${f(k * 1.4)} Z" fill="#2a1d1a"/>`;
}
// a towel over a mirror: hangs from the top, folds, its hem; push 0..1 = a hand shape pushing it out from behind
export function towelOver(x, y, w, h, t = 0, o = {}) {
  const p = o.push ?? 0, px = o.px ?? x + w * 0.52, py = o.py ?? y + h * 0.5, hem = y + h * 0.92;
  let s = `<path d="M${f(x - 30)},${f(y)} L${f(x + w + 30)},${f(y)} L${f(x + w + 20)},${f(hem)} Q${f(x + w * 0.7)},${f(hem + 30)} ${f(x + w * 0.45)},${f(hem + 6)} Q${f(x + w * 0.2)},${f(hem + 34)} ${f(x - 24)},${f(hem + 10)} Z" fill="#e7d9b8" stroke="${INK}" stroke-width="3"/>`;
  // terry stripes near the hem, bending over the bulge
  for (const dy of [-110, -80]) s += L(`M${f(x - 24)},${f(hem + dy)} Q${f(px)},${f(hem + dy + 30 * p)} ${f(x + w + 20)},${f(hem + dy)}`, 14, "#6f9fa4", `opacity="0.9"`);
  // folds: soft tapered wedges
  [0.15, 0.37, 0.71, 0.88].forEach((u, i) => { const fx = x + w * u; s += `<path d="M${f(fx - 6)},${f(y + 20)} L${f(fx + 22)},${f(y + 20)} L${f(fx + 6 + jit(i, 20))},${f(hem - 10)} Z" fill="#b9a988" opacity="0.5"/>`; });
  if (p > 0) {
    // the bulge: a palm + four finger ridges pressing out, embossed (lit rim one side, shadow the other), no fingers showing
    const k = 1 + 0.25 * p;
    s += `<ellipse cx="${f(px + 18)}" cy="${f(py + 24)}" rx="${f(150 * k)}" ry="${f(190 * k)}" fill="#3a3248" opacity="${op(0.22 * p)}" filter="url(#bm-b16)"/>`;
    s += `<path d="M${f(px - 95 * k)},${f(py + 140 * k)} Q${f(px - 120 * k)},${f(py - 40 * k)} ${f(px - 70 * k)},${f(py - 150 * k)} Q${f(px)},${f(py - 210 * k)} ${f(px + 80 * k)},${f(py - 150 * k)} Q${f(px + 125 * k)},${f(py - 30 * k)} ${f(px + 100 * k)},${f(py + 140 * k)} Z" fill="#f0e4c6" opacity="${op(p)}" stroke="${INK}" stroke-width="2.4" stroke-opacity="${op(p * 0.8)}"/>`;
    for (let i = 0; i < 4; i++) { const fx = px + (-60 + i * 42) * k; s += L(`M${f(fx)},${f(py - 60 * k)} L${f(fx + 4)},${f(py - (170 - (i === 0 || i === 3 ? 25 : 0)) * k)}`, 10 * k, "#fff6e0", `opacity="${op(0.8 * p)}"`) + L(`M${f(fx + 16 * k)},${f(py - 60 * k)} L${f(fx + 20 * k)},${f(py - (165 - (i === 0 || i === 3 ? 25 : 0)) * k)}`, 7 * k, "#a8946c", `opacity="${op(0.7 * p)}"`); }
    s += L(`M${f(px - 150 * k)},${f(y + 30)} Q${f(px - 110 * k)},${f(py - 40)} ${f(px - 96 * k)},${f(py + 140 * k)} M${f(px + 150 * k)},${f(y + 30)} Q${f(px + 120 * k)},${f(py)} ${f(px + 100 * k)},${f(py + 140 * k)}`, 8, "#a8946c", `opacity="${op(0.6 * p)}"`);
  }
  return s;
}

// ================================================================ HERO: FRAME 0 (story beat 0 / shot 1)
// "A pale hand presses on the bathroom mirror from inside, right beside a girl's reflected face." The palm slides
// 160 px toward her cheek from 0.3 s (fingers drag clear streaks through its own fog), the fog ring grows, the
// candle leans toward the glass; Mia breathes (her breath fogs the glass at her mouth) and blinks once, unaware.
export function frame0(t = 0, o = {}) {
  const u = ease(clamp((t - 0.3) / 1.6)), sl = u * 160, rt = { x: 1190, y: 1720 }, k = 1.2;
  const wr = (v) => ({ x: 962 - v, y: 1080 + v * 0.18 }), w = wr(sl), t0 = palmTips(wr(0), rt, k), t1 = palmTips(w, rt, k);
  const trails = sl > 4 ? t0.map((a, i) => ({ d: `M${f(a.x)},${f(a.y + 10)} L${f(t1[i].x + 8)},${f(t1[i].y + 10)}`, w: 30 * k })) : [];
  const br = 0.5 + 0.5 * Math.sin(t * TAU / 3.4 + 3), ring = 1 + 0.25 * ease(clamp(t / 2.2));
  const fogIn = [{ x: 870 - sl * 0.5, y: 880 + sl * 0.1, r: 300 * ring, a: 0.5 }, { x: 900, y: 760, r: 200, a: 0.3 }], fogs = [{ x: 430, y: 1075, r: 80 + 40 * br, a: 0.22 + 0.2 * br, sq: 0.6 }];
  const blink = Math.max(0, 1 - Math.abs(t - 1.45) / 0.09);
  return bathClose(t, { mia: { x: 350, blink, look: [0.12 + 0.1 * u, 0.05], breath: br }, maryArm: { wrist: w, root: rt, k, press: 0.8 + 0.2 * u }, fog: fogs, fogIn, trailsIn: trails, candle: { lit: 1, lean: 0.25 + 0.35 * u }, door: {}, ...o });
}

// ================================================================ SET 3: THE LIVING ROOM (sleepover)
// camera 1.3 m high, pitched down (shift lens), looking at the back wall 4.4 m away: the big wall mirror over the
// drawer cabinet (left), the window with curtains over the sofa (centre), the clock; the TV on the right wall.
// state "warm" (earlier: lamp + fairy lights + TV on) | "night" (lamp low, TV black glass, the window a black mirror)
// | "covered" (blankets over the mirror and the TV, every light on). o.win = svg inside the window glass (screen px).
export const LR = { cam: { y: 1.15, f: 780, cy: 640 }, back: 3.0, xl: -2.15, xr: 2.15, ceil: 2.5 };
// a sleeping bag on the floor, foot end near (z0), head end far (z1). o.sit = z where a girl sits up in it: draw
// back, then the girl (fig({ ...bag.seat, legs: "none" })), then front (the bag over her legs + the puffy opening rim)
export function sleepingBag(c, x, z0, z1, col, colS, o = {}) {
  const w = 0.42, P = c.P, zs = o.sit ?? null, hh = 0.17, lin = o.lining ?? "#efe4cf";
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
  if (cov) back += blanketDrape(tvR.x - 20, tvR.y - 26, tvR.w + 40, tvR.h + 60, "#4f7f6a", "#3b6252", t, 0);
  const pl = P(1.22, 0, B - 0.3); back += plant(pl.x, pl.y, 5.4, "#4f8a5f");
  // light: the lamp pool, the fairy lights, cool fill elsewhere; covered = every light on (brighter, flatter warm)
  let light = glow(lt.x, lt.y + 40, 520, "warm", 0.6 * lampA) + glow(lt.x, lt.y, 90, "hot", 0.7 * lampA);
  back += `<path d="M450,40 Q540,8 630,40 Z" fill="${cov ? "#fff6dc" : "#cfd3e0"}" stroke="${INK}" stroke-width="2.4"/>` + R(536, 0, 8, 26, "#9aa0b4");
  if (cov) light += tint(0.05, "#ffe6b0") + glow(540, 160, 1000, "warm", 0.3);
  light += shade(lt.x + 160, lt.y + 420, 1600, warm ? 0.42 : cov ? 0.25 : 0.68, C.night, 0.9);
  return { c, back, light, mir, win: { x: winX, y: winY, w: winW, h: winH }, lamp: lt };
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

// a head alone (close-ups that need no body logic): head + neck stub at (x, y) = head centre, k px per cm, rot deg
export function headAt(who, x, y, k, o = {}, t = 0) {
  const ch = CH[who], lwPx = o.lwAbs ?? clamp(1.3 + 0.19 * k, 2, 6.5), S0 = S; S = { lw: lwPx / k, hlw: lwPx / k / ch.P.hs, lg: null, hg: null };
  let d = "";
  if (o.lt) { const g = lgrad(o.lt.dir[0] * 13, o.lt.dir[1] * 13, -o.lt.dir[0] * 13, -o.lt.dir[1] * 13, o.lt.col ?? C.warm, o.lt.a ?? 0.45, o.lt.sh ?? 0.35); d = g.def; S.hg = g.id; }
  const out = `<g transform="translate(${f(x)},${f(y)}) rotate(${f(o.rot ?? 0)}) scale(${f(k * ch.P.hs)})"><defs>${d}</defs>${o.neck ? `<path d="M-4,6 L-4.6,${o.neck} L4.6,${o.neck} L4,6 Z" fill="${ch.skin}" stroke="${INK}" stroke-width="${f(S.hlw)}"/>` + (o.collar ? `<path d="M-16,${o.neck - 2} Q0,${o.neck - 5} 16,${o.neck - 2} L20,${o.neck + 14} L-20,${o.neck + 14} Z" fill="${o.collar}" stroke="${INK}" stroke-width="${f(S.hlw)}"/>` : "") : ""}${headSvg(ch, o, t)}</g>`;
  S = S0; return out;
}
// map a box (0..bw, 0..bh) drawn content onto a parallelogram (a door seen at an angle): p0 top-left, p1 top-right, p3 bottom-left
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
  [[hx + 60 * k, 0.2], [hx + 118 * k, -0.15], [hx + 160 * k, 0.1]].forEach(([fx, sk]) => { s += `<path d="M${f(fx - 6 * k)},${f(top + 6 * k)} L${f(fx + 6 * k)},${f(top + 6 * k)} L${f(fx + sk * 40 * k + 2 * k)},${f(y - 12 * k)} L${f(fx + sk * 40 * k - 8 * k)},${f(y - 12 * k)} Z" fill="#8f7aa8" opacity="0.45"/>`; });
  s += `<path d="${smooth([[hx + 14 * k, hy - 2 * k - br], [hx + 34 * k, hy - 6 * k - br], [hx + 70 * k, hy - 2 * k], [hx + 104 * k, hy - 12 * k], [hx + 130 * k, hy - 6 * k], [hx + 150 * k, hy - 8 * k]], false)}" fill="none" stroke="#e6dcf0" stroke-width="${f(3 * k)}" opacity="0.7"/></g>`;
  // her hand on top of the quilt near her face (simple, attached under the hem)
  if (o.hand !== false) s += `<g filter="url(#bm-ol1.5)">${attachedArm({ root: { x: hx + 40 * k, y: hy + 16 * k }, hand: { x: hx + 18 * k, y: hy + 6 * k }, scale: 7.4 * k / 176, sleeve: C.oPj, skin: C.oSkin, pose: "grip", look: "simple" })}</g>`;
  return { svg: s, head: { x: hx, y: hy }, shoulder: { x: hx + 26 * k, y: hy - 4 * k } };
}
export function momRoom(t = 0, o = {}) {
  let s = R(0, 0, W, H, "#4b5a8e") + R(0, 1330, W, 590, "#5a4a5e");
  let fb = ""; for (let i = 0; i < 9; i++) fb += `M${f(-200 + i * 180)},1330 L${f(-900 + i * 340)},1920 `; s += L(fb, 2, "#463a4c", `opacity="0.8"`) + R(0, 1312, W, 22, "#e8e0d0", `stroke="${INK}" stroke-width="2"`);
  // window (left) with sheer curtains; the moon makes a stripe patch across the bed and floor
  s += R(60, 360, 300, 460, "#e8e0d0", `stroke="${INK}" stroke-width="2.4"`) + R(76, 376, 268, 428, "#22305e") + `<circle cx="270" cy="470" r="46" fill="#dfeaff"/>` + glow(270, 470, 160, "cool", 0.7) + L(`M210,376 L210,804 M76,590 L344,590`, 10, "#e8e0d0");
  s += `<path d="M40,330 L130,330 Q120,600 150,850 L40,850 Z M380,330 L290,330 Q310,600 280,850 L380,850 Z" fill="#dfe6f2" opacity="0.55" stroke="${INK}" stroke-width="2"/>` + L(`M30,330 L390,330`, 6, "#b08a50");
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
  const m = o.mirrorMom ?? {}, sit = m.sit ?? 1, shh = m.shh ?? 0;
  let s = R(0, 0, bw, bh, "#3f4c7e") + R(0, bh * 0.66, bw, bh * 0.34, "#584a5e") + R(-20, bh * 0.58, bw + 40, bh * 0.2, "#b8a3d0", `stroke="${INK}" stroke-width="2"`) + glow(bw * 0.3, bh * 0.3, 160, "cool", 0.4);
  if (sit > 0) {
    const k = bw / 104, fx = bw * 0.55, fy = bh * 0.58 + 76 * k - (1 - sit) * 60 * k;
    const mouthY = fy + (-(166 - 14) + 7.6) * k * 1.0;
    s += `<g filter="url(#bm-glass)">${fig({ who: "mom", x: fx, y: fy, k, turn: -0.12, legs: "none", fear: 0, open: 1.15, stare: 1, look: [-0.5, 0.1], mouth: "line", lt: { dir: [-0.6, -0.6], col: C.moon, a: 0.4 }, wN: shh > 0 ? [lerp(-14, 0, shh), lerp(-82, -146, shh)] : undefined, hN: shh > 0.3 ? "point" : "open", eN: 1 }, t).svg}</g>`;
    s += R(-20, bh * 0.6, bw + 40, bh * 0.4, "#b8a3d0", `stroke="${INK}" stroke-width="2"`) + `<path d="M-20,${f(bh * 0.6)} Q${f(bw * 0.5)},${f(bh * 0.56)} ${bw + 20},${f(bh * 0.6)}" fill="none" stroke="#e6dcf0" stroke-width="5" opacity="0.7"/>`;
  }
  return s;
}

// ================================================================ SET 2: THE UPSTAIRS HALL (night, a tall hall mirror)
// seen across the 1.1 m hall from a bedroom doorway (its frame at the edges). The moon from the landing window (left)
// lays a patch on the wall + runner. o.refl = what the mirror shows (default: the opposite wall + doorway)
export function hall(t = 0, o = {}) {
  const fy = 1560;
  let s = R(0, 0, W, H, "#56689c") + R(0, 0, W, 120, "#3e4c7c") + R(0, fy, W, H - fy, "#5a3f3c") + R(0, fy - 24, W, 24, "#e8e0d0", `stroke="${INK}" stroke-width="2"`);
  // wallpaper: a faint diamond trellis that fades with distance from the moon patch (never in rows of dots)
  let tr = ""; for (let i = -6; i < 14; i++) tr += `M${i * 120},120 L${i * 120 + 1440},${fy - 24} M${i * 120 + 1440},120 L${i * 120},${fy - 24} `; s += L(tr, 2, "#6677aa", `opacity="0.35"`);
  // the moon patch on the wall (landing window off-frame left), the runner on the floor
  s += `<path d="M0,420 L360,470 L380,1290 L0,1380 Z" fill="#b9cdf0" opacity="0.28"/>` + `<path d="M0,${fy + 40} L1080,${fy + 40} L1080,${fy + 240} L0,${fy + 240} Z" fill="#8c2f38"/>` + L(`M0,${fy + 60} L1080,${fy + 60} M0,${fy + 220} L1080,${fy + 220}`, 6, "#e3cfa0", `opacity="0.7"`);
  // family photos (simple shapes: a beach, a baby, a dog), a light switch, a radiator
  [[90, 560, 150, 110, "#9cc0dc", "#e3cf9a"], [110, 720, 110, 140, "#f2d6c6", "#c97a88"], [820, 520, 120, 150, "#9dc29a", "#8a6a4c"]].forEach(([x, y, w, h, a, b], i) => { s += R(x, y, w, h, "#c9a65a", `stroke="${INK}" stroke-width="2.4"`) + R(x + 8, y + 8, w - 16, h - 16, a) + (i === 0 ? R(x + 8, y + h * 0.6, w - 16, h * 0.4 - 8, b) : `<circle cx="${x + w / 2}" cy="${y + h / 2}" r="${Math.min(w, h) * 0.22}" fill="${b}"/>`); });
  s += R(900, 940, 46, 72, "#efe7da", `rx="6" stroke="${INK}" stroke-width="2"`) + R(916, 958, 14, 30, "#d9d0c0", `stroke="${INK}" stroke-width="1.6"`);
  s += R(780, 1240, 260, 220, "#d9dde6", `stroke="${INK}" stroke-width="2.4"`) + Array.from({ length: 9 }, (_, i) => R(796 + i * 26, 1256, 16, 188, "#c4c9d4", `stroke="${INK}" stroke-width="1.2"`)).join("") + contact(910, fy - 22, 140, 0.6, 0.1);
  // the TALL MIRROR on the wall (a slim wooden frame)
  const m = { x: 400, y: 330, w: 330, h: 1140 };
  s += mirror({ ...m, frame: 26, col: "#a0805e", content: (o.refl ?? hallReflection(m, t, o)), sheenX: 0.35 });
  s += contact(m.x + m.w / 2, fy - 20, 220, 0.5, 0.08);
  return { svg: s, mirror: m, floorY: fy, light: glow(160, 860, 700, "cool", 0.35) + shade(300, 900, 1300, 0.45, C.night, 1.2) };
}
export function hallReflection(m, t, o = {}) {
  // the opposite wall: the bedroom doorway (dark, where the camera stands), the same trellis, the runner
  let s = R(m.x, m.y, m.w, m.h, "#4c5d92") + R(m.x, m.y + m.h * 0.88, m.w, m.h * 0.12, "#5a3f3c") + R(m.x, m.y + m.h * 0.9, m.w, m.h * 0.06, "#7a2a32");
  s += R(m.x + m.w * 0.12, m.y + m.h * 0.18, m.w * 0.56, m.h * 0.72, "#e8e0d0", `stroke="${INK}" stroke-width="2"`) + R(m.x + m.w * 0.16, m.y + m.h * 0.21, m.w * 0.48, m.h * 0.69, "#1e2648");
  s += `<path d="M${m.x + m.w},${m.y + m.h * 0.3} L${m.x + m.w * 0.72},${m.y + m.h * 0.34} L${m.x + m.w * 0.74},${m.y + m.h * 0.86} L${m.x + m.w},${m.y + m.h * 0.9} Z" fill="#b9cdf0" opacity="0.25"/>`;
  return s + (o.reflFig ?? "");
}

// ================================================================ SET 1b: THE BATHROOM, REVERSE (from the mirror toward the door)
// Mia's back + shoulder big in the foreground (left), the door ajar, Zoe's face in the crack lit by her phone;
// a sliver of mirror at the right edge (the palm slides back into the dark there). o.zoe 0..1, o.dark (candle out)
export function bathDoor(t = 0, o = {}) {
  const dark = o.dark ?? 0, ca = 1 - dark;
  let s = R(0, 0, W, H, "#5f7fa6") + tiles(0, 900, W, 1920, 120, TILE.mid, TILE.grout, 9);
  // the door frame + leaf (ajar), the dark hall in the crack, Zoe's face in it, lit cold from below by her phone
  const dx = 470, dw = 420, dy = 180, dh = 1500, gap = 120 + 40 * (o.crack ?? 0);
  s += R(dx - 30, dy - 30, dw + 60, dh + 30, TILE.wood, `stroke="${INK}" stroke-width="2.6"`) + R(dx, dy, dw, dh, "#121a36");
  if (o.zoe !== 0) {
    const zx = dx + gap * 0.55, zy = 820, zz = o.zoe ?? 1;
    s += glow(zx + 20, zy + 120, 260, "phone", 0.75 * zz) + headAt("zoe", zx + 6, zy, 9.6, { th: 0.15 * 80, mouth: "grin", smile: 1, look: [-0.6, 0], lt: { dir: [0.1, 1], col: "#cfe4ff", a: 0.6, sh: 0.55 } }, t);
    s += `<g filter="url(#bm-ol1.5)">${attachedArm({ root: { x: zx - 30, y: zy + 560 }, hand: { x: zx - 6, y: zy + 330 }, scale: 6.4 * 9.6 / 176, sleeve: C.zPj, skin: C.zSkin, pose: "grip", look: "simple" })}</g>` + phone(zx - 44, zy + 150, 80, 150, { glass: "#e6f1ff", rot: -6 }) + `<path d="M${f(zx - 38)},${f(zy + 268)} q34,-14 70,0 l0,26 q-36,10 -70,0 Z" fill="${C.zSkin}" stroke="${INK}" stroke-width="2.4"/>`;
  }
  s += `<path d="M${dx + gap},${dy} L${dx + dw + 10},${dy - 40} L${dx + dw + 10},${dy + dh + 60} L${dx + gap},${dy + dh} Z" fill="#c6c9cc" stroke="${INK}" stroke-width="2.6"/>` + R(dx + gap + 30, 930, 22, 60, "#c9a65a", `rx="6" stroke="${INK}" stroke-width="2"`);
  s += `<path d="M${dx + gap + 40},${dy + 60} L${dx + dw - 30},${dy + 30} L${dx + dw - 30},${dy + 700} L${dx + gap + 40},${dy + 700} Z" fill="none" stroke="#9ea3aa" stroke-width="5"/>`;
  // the floor + bath mat, the towel ring by the door
  s += R(0, 1740, W, 180, "#4a6676") + `<path d="M520,1760 L980,1760 L1040,1900 L470,1900 Z" fill="#7aa6c9" stroke="${INK}" stroke-width="2.4"/>`;
  // the mirror sliver at the right edge (its frame + the glass), with the palm sliding away into the dark
  s += R(1000, 0, 80, 1500, "#2a3a52") + (o.sliver ?? "") + R(984, 0, 22, 1520, TILE.wood, `stroke="${INK}" stroke-width="2.4"`);
  // Mia from behind: big, left, the candle light on her shoulder and hair
  s += fig({ who: "mia", x: 150, y: 3900, k: 21, view: "back", turn: 0.3, legs: "none", lt: { dir: [1, 0.6], col: "#ffb860", a: 0.6 * ca + 0.1 } }, t).svg;
  s += glow(1040, 1500, 600, "warm", 0.45 * ca) + shade(700, 900, 1300, 0.5 + 0.25 * dark, C.night, 1);
  if (dark) s += tint(0.25 * dark, "#121a36");
  return s;
}

// ================================================================ HERO: HELD MOMENT A (story beat 13): ZOE'S GLASSES
// "Zoe's glasses: in each lens, tiny, the pale woman leaning in behind Mia." Zoe frozen, mouth open; in each round
// lens the lit room behind the camera: Mia's small face, and Mary right behind her shoulder, leaning in.
export function lensScene(l, t = 0, o = {}) {
  // drawn in Zoe's head units: lens centre (l.x, 0.8), radii l.rx, l.ry. Everything inside is clipped to the lens.
  const id = uid("ln"), cx = l.x, cy = 0.8, near = o.near ?? 1, lw = 0.085;
  let s = `<clipPath id="${id}"><ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(l.rx)}" ry="${f(l.ry)}"/></clipPath><g clip-path="url(#${id})" opacity="0.9">`;
  s += E(cx, cy, l.rx, l.ry, "#6c5a7a") + R(cx - 6, cy + 1.8, 12, 4, "#7a5a54") + glow(cx - l.rx * 0.55, cy - l.ry * 0.5, 2.4, "warm", 0.9) + E(cx - l.rx * 0.55, cy - l.ry * 0.45, 0.45, 0.35, "#f6d08a");
  // Mia (small, lower left, facing Zoe = facing us), Mary leaning in over her right shoulder, pale and close
  const mk = 0.105 * (0.85 + 0.15 * near), ak = 0.12 * (0.8 + 0.2 * near);
  s += `<path d="M${f(cx - 2.9)},${f(cy + 4.8)} Q${f(cx - 2.7)},${f(cy + 2.4)} ${f(cx - 1.2)},${f(cy + 2.3)} Q${f(cx + 0.3)},${f(cy + 2.4)} ${f(cx + 0.5)},${f(cy + 4.8)} Z" fill="${C.mPj}" stroke="${INK}" stroke-width="${lw}"/>`;
  s += headAt("mia", cx - 1.2, cy + 1.15, mk, { th: 0, fear: 0.8, open: 1.1, mouth: "o", lwAbs: lw, lt: { dir: [-1, -0.6], a: 0.4 } }, t);
  s += `<path d="M${f(cx + 0.2)},${f(cy + 4.8)} Q${f(cx + 0.6)},${f(cy + 1.4)} ${f(cx + 2.4)},${f(cy + 1.2)} Q${f(cx + 3.8)},${f(cy + 1.6)} ${f(cx + 4.4)},${f(cy + 4.8)} Z" fill="${C.yDress}" stroke="${INK}" stroke-width="${lw}"/>`;
  s += key("mary", headAt("mary", cx + 1.55 - 0.4 * near, cy - 0.35, ak, { th: -18, tilt: 0, rot: -14, tear: 1, wet: 1, open: 1, stare: 1, look: [-0.6, 0.2], lwAbs: lw, lt: { dir: [-1, -0.4], col: "#ffd9b0", a: 0.35 } }, t));
  return s + `</g>`;
}
export function glassesHeld(t = 0, o = {}) {
  let s = R(0, 0, W, H, "#5a4a72") + R(0, 0, W, 1500, "url(#bm-paper)") + glow(140, 300, 700, "warm", 0.5) + R(0, 1500, W, 420, "#3f8f86");
  { let fl = L(`M-20,120 Q300,330 620,170 Q820,80 1100,210`, 3, "#2b2233"); for (let i = 0; i < 15; i++) { const u = i / 14, x = lerp(-10, 1090, u), y = u < 0.58 ? 120 + Math.sin(u / 0.58 * Math.PI) * 150 - u * 60 : 170 + Math.sin((u - 0.58) / 0.42 * Math.PI) * -40 + (u - 0.58) * 90; fl += glow(x, y + 16, 46, "warm", 0.55) + `<ellipse cx="${f(x)}" cy="${f(y + 14)}" rx="7" ry="10" fill="${i % 3 ? "#ffd590" : "#ffb070"}" stroke="${INK}" stroke-width="2"/>`; } s += fl; }
  // the room behind her, soft: the curtain edge (teal), the lamp glow; her sleeping bag at the bottom
  s += `<path d="M880,0 L1080,0 L1080,1500 L940,1500 Q900,700 880,0 Z" fill="#2f6f73" stroke="${INK}" stroke-width="2.4"/>` + L(`M950,0 Q960,700 1000,1500`, 14, "#245a5e", `opacity="0.8"`);
  const near = o.near ?? 1, k = 33, blink = o.blink ?? 0;
  s += key("face", fig({ who: "zoe", x: 540, y: 1010 + 133 * k, k, turn: 0.04, legs: "none", fear: 0.9, open: 1.15, mouth: "o", look: [0, 0.05], blink, lt: { dir: [-0.8, -0.5], col: "#ffc070", a: 0.45, sh: 0.4 }, lensContent: (l) => lensScene(l, t, { near }) }, t).svg);
  return { svg: s + shade(540, 980, 1300, 0.4, C.night, 1) };
}
// ================================================================ HERO: HELD MOMENT B (story beat 18): THE PHONE SCREEN
// "In her black phone screen: her own face... and the pale woman right behind her head, leaning in." POV over the
// phone: both hands on its sides (thumbs over the bezel), every light on, the sleeping bag and pillow around it.
export function phoneScreenView(w, h, t = 0, o = {}) {
  const lean = o.lean ?? 1, mk = 21, ak = 17;
  let s = R(0, 0, w, h, "#3a3448") + glow(w * 0.75, h * 0.08, 380, "warm", 0.55);
  if (o.mary !== 0) {
    // Mary behind Mia's left shoulder (screen right), leaning in, her hand nearly on Mia's shoulder
    const mx = w * 0.56 - 40 * lean, my = h * 0.27 + 40 + 20 * (1 - lean);
    s += `<g filter="url(#bm-mary)">${key("mary", fig({ who: "mary", x: mx, y: my + 152 * ak, k: ak, turn: -0.35, hturn: -0.1, tilt: -12 * lean, lean: -8, legs: "none", stare: 1, open: 1.05, tear: 1, look: [-0.55, 0.15], wN: [26, -112], hN: "open", eN: 1, lt: { dir: [-1, -0.5], col: "#ffd9b0", a: 0.35 } }, t).svg)}</g>`;
  }
  s += key("face", fig({ who: "mia", x: w * 0.36, y: h * 0.56 + 133 * mk, k: mk, turn: 0.12, legs: "none", fear: o.fear ?? 0.3, look: [0.05, 0.1], mouth: o.mouth ?? "line", blink: o.blink ?? 0, lt: { dir: [0.4, -1], col: "#ffc070", a: 0.5 } }, t).svg);
  return s;
}
export function phoneHeld(t = 0, o = {}) {
  let s = R(0, 0, W, H, "#c76f8a") + R(0, 0, W, 520, "#d8c6a8") + R(0, 0, W, 520, "url(#bm-paper)") + R(0, 0, W, 520, "url(#bm-paper)") + glow(540, 200, 900, "warm", 0.45);
  for (let i = 1; i < 6; i++) s += L(`M0,${600 + i * 230} Q540,${560 + i * 230 + 40} 1080,${600 + i * 230}`, 3, "#9c4f6a", `opacity="0.8"`);
  s += R(0, 520, W, H - 520, "url(#bm-stitch)") + pillow(540, 430, 980, 330, "#f2ece0") + `<g opacity="0.35"><path d="M70,290 Q540,240 1010,290 L1010,570 Q540,620 70,570 Z" fill="url(#bm-moonmia)" transform="translate(0,0)"/></g>`;
  const px = 150, py = 230, pw = 780, ph = 1460, rot = -3;
  // hands: fists behind the lower sides, thumbs over the bezel (in front)
  const hk = 6.4 * 6.2 / 176 * 6.6;
  s += `<g filter="url(#bm-ol2)">${attachedArm({ root: { edge: "bottom", at: 0.05 }, hand: { x: px + 10, y: py + ph - 40 }, scale: 1.15, sleeve: C.mPj, skin: C.mSkin, pose: "grip", look: "simple" })}${attachedArm({ root: { edge: "bottom", at: 0.98 }, hand: { x: px + pw + 10, y: py + ph - 20 }, scale: 1.15, sleeve: C.mPj, skin: C.mSkin, pose: "grip", look: "simple" })}</g>`;
  s += contact(px + pw / 2 + 20, py + ph + 10, pw * 0.5, 0.6, 0.06);
  s += phone(px, py, pw, ph, { rot, screen: `<g opacity="${op(o.refl ?? 0.72)}" transform="translate(${px + 34},${py + 34})">${phoneScreenView(pw - 68, ph - 68, t, o)}</g>`, case: "#3b4a6e", wake: o.wake ?? 0 });
  const thumb = (x, y, a) => `<g transform="translate(${f(x)},${f(y)}) rotate(${f(a)})"><path d="M-30,60 Q-34,-10 -14,-60 Q4,-80 22,-58 Q30,0 30,60 Z" fill="${C.mSkin}" stroke="${INK}" stroke-width="5"/>${L(`M-12,-30 Q4,-20 18,-32`, 3, C.mSkinS, `opacity="0.6"`)}</g>`;
  s += thumb(px + 36, py + ph - 330, 12) + thumb(px + pw - 30, py + ph - 310, -14);
  return { svg: s + shade(540, 900, 1400, 0.28, C.night, 1) };
}
// the phone on the pillow (story beat 17): face up, black glass with the ceiling light in it, buzzing
export function phonePillow(t = 0, o = {}) {
  const bz = (o.buzz ?? 1) * (Math.sin(t * 90) * 3), px = 300 + bz, py = 560;
  let s = R(0, 0, W, H, "#c76f8a") + glow(540, 300, 1000, "warm", 0.4) + pillow(540, 900, 1200, 900, "#f2ece0", { dent: 60 }) + bunny(880, 1380, 9);
  s += contact(px + 240, py + 870, 300, 0.7, 0.12) + phone(px, py, 480, 880, { rot: 8, screen: glow(px + 340, py + 180, 140, "warm", 0.3) + `<g opacity="0.5">${headAt("mia", px + 200, py + 520, 9, { th: 0, look: [0, -0.3], fear: 0.2, lwAbs: 3 }, t)}</g>`, wake: o.wake ?? 0 });
  if (o.buzz) for (const sd of [-1, 1]) s += L(`M${f(px + 240 + sd * 290)},${f(py + 380)} q${f(sd * 22)},50 0,100 M${f(px + 240 + sd * 320)},${f(py + 360)} q${f(sd * 30)},70 0,140`, 6, "#fff6dc", `opacity="0.7"`);
  // Mia's hand reaching in from the bottom
  if (o.reach) s += `<g filter="url(#bm-ol2)">${attachedArm({ root: { edge: "bottom", at: 0.3 }, hand: { x: 300, y: 1700 - o.reach * 120 }, scale: 1.1, sleeve: C.mPj, skin: C.mSkin, pose: "open", look: "simple" })}</g>`;
  return { svg: s + shade(540, 900, 1300, 0.3, C.night, 1) };
}
// beats 3-5: real Mia (profile, left) and her reflection (right); the reflection lags, stares, cries a dark tear,
// raises its own hand to the glass. o { lag 0..1, tear 0..1, blinkReal, hand 0..1 }
export function reflTwo(t = 0, o = {}) {
  const lag = o.lag ?? 0, ca = 1;
  let inner = bathReflection(t, { cx: 760, doorX: -0.1, towelX: 0.5 }) + glow(700, 1450, 700, "warm", 0.55);
  inner += `<g filter="url(#bm-glass)">${fig({ who: "mia", x: 830, y: 900 + 133 * 15 + lag * 70, k: 15, turn: -0.55, nod: lag * 2, stare: 1, open: 1.05, look: [-0.7, 0.1], fear: 0.1, mouth: "line", tear: o.tear ?? 0, lt: { dir: [-0.4, 1], col: "#ffb860", a: 0.6 }, wN: o.hand ? [lerp(-12, -15, o.hand), lerp(-70, -117, o.hand)] : undefined, hN: "palm", eN: -1 }, t).svg}</g>`;
  inner += shade(700, 1250, 1200, 0.5, C.night, 1);
  let s = R(0, 0, W, H, "#4f6f92") + mirror({ x: 520, y: 120, w: 650, h: 1420, frame: 34, col: TILE.wood, content: inner, sheenX: 0.4, wallShadow: 0 });
  s += R(0, 1580, W, 340, TILE.counter) + R(0, 1580, W, 12, "#c7c3bb") + candle(900, 1700, 9, t, { lean: o.lean ?? 0.2 });
  s += fig({ who: "mia", x: 170, y: 900 + 133 * 17, k: 17, turn: 1, fear: 0.75, blink: o.blinkReal ?? 0, look: [1, 0], lt: { dir: [1, 0.8], col: "#ffb860", a: 0.6 } }, t).svg;
  return { svg: s + glow(900, 1500, 700, "warm", 0.4) + shade(700, 1300, 1400, 0.45, C.night, 1) };
}
// beat 12: the black window is a mirror: the lit room in it, and a pale palm pressing from the reflected side
export function windowPalm(t = 0, o = {}) {
  const wx = 130, wy = 280, ww = 820, wh = 1240, u = ease(clamp((t - 0.2) / 1.2));
  let inner = R(wx, wy, ww, wh, "#1a2142") + glow(wx + 120, wy + 560, 260, "warm", 0.8) + E(wx + 120, wy + 520, 40, 30, "#f6d08a", `opacity="0.6"`);
  inner += `<path d="M${wx},${wy + wh * 0.72} Q${wx + ww / 2},${wy + wh * 0.66} ${wx + ww},${wy + wh * 0.72} L${wx + ww},${wy + wh} L${wx},${wy + wh} Z" fill="#3a4064" opacity="0.85"/>`;
  inner += `<g opacity="0.55">${fig({ who: "mia", x: wx + ww * 0.36, y: wy + wh * 0.8 + 76 * 3.4, k: 3.4, turn: 0.3, legs: "none" }, t).svg}${fig({ who: "zoe", x: wx + ww * 0.58, y: wy + wh * 0.8 + 76 * 3.4, k: 3.4, turn: -0.3, legs: "none" }, t).svg}</g>`;
  const pl = glassPalm({ wrist: { x: 640, y: 1220 - 60 * u }, root: { x: 760, y: 1700 }, k: 1.15, press: u });
  inner += fog([{ x: 610, y: 980 - 50 * u, r: 260 * (0.7 + 0.3 * u), a: 0.4 * u }]) + pl.svg;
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
  inner += `<g filter="url(#bm-glass)">${fig({ who: "zoe", x: 700, y: 1000 + 133 * 9.5, k: 9.5, turn: -0.1, legs: "none", smile: 0.7, mouth: "smile", lt: { dir: [-1, -0.3], a: 0.4 } }, t).svg}${fig({ who: "mia", x: 380, y: 1000 + 133 * 9.5, k: 9.5, turn: 1, legs: "none", stare: 1, look: [1, 0], mouth: "line", tear: o.tear ?? 1, lt: { dir: [-1, -0.3], a: 0.4 } }, t).svg}</g>`;
  let s = R(0, 0, W, H, "#5d6896") + mirror({ ...m, frame: 26, col: "#b08a50", content: inner, sheenX: 0.3 });
  s += blanketDrape(m.x - 20, m.y - 24 + sl * (m.h - 40), m.w + 40, 120 + (1 - sl) * m.h, "#8f4f6a", "#6f3a52", t, 0);
  s += R(0, 1480, W, 440, "#8a6a4c") + R(0, 1460, W, 26, "#a0805e", `stroke="${INK}" stroke-width="2"`);
  s += fig({ who: "mia", x: 360, y: 1560 + 133 * 12, k: 12, view: "back", turn: 0.1, legs: "none", lt: { dir: [-1, -0.5], a: 0.4 } }, t).svg + fig({ who: "zoe", x: 720, y: 1560 + 133 * 12, k: 12, view: "back", turn: -0.1, legs: "none", lt: { dir: [-1, -0.5], a: 0.4 } }, t).svg;
  return { svg: s + glow(150, 500, 700, "warm", 0.3) + shade(540, 900, 1300, 0.4, C.night, 1) };
}
// night grade (A8: night mean 22-40 %): a multiply pass that keeps the one warm pool at (cx, cy) and pushes the rest
// of the frame down into saturated blue; one call per frame (fixed id)
export const grade = (cx, cy, a = 1, r = 1150) => `<defs><radialGradient id="bm-grade" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${r}"><stop offset="0" stop-color="#ffffff"/><stop offset="0.2" stop-color="#f6eee8"/><stop offset="0.55" stop-color="#a3acd6"/><stop offset="1" stop-color="#7680b8"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#bm-grade)" opacity="${op(a)}" style="mix-blend-mode:multiply"/>`;
