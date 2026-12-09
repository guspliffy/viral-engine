// Character kit: the one-thumb mitten (4 Dec 2026, DESIGN-PEOPLE s0 "Hands"): ONE fused bean palm + ONE thumb lobe, no finger lobes, knuckle ticks, nails or creases.
// For the crime / oldcel look; a skin passes it as its `hand` hook:   hand: (c) => mitten({ ...c, skinCol, line, w })     (c = the hand ctx body.mjs gives the hook)
//
//   mitten({ x, y (the wrist, px), ang (deg, 0 = fingers up), scale (hand px / 280), pose, skin, owner, k (px per hh), line (ink colour), w (outer ink px),
//            thumbSep (5 Dec, Mike r3: the relax thumb splayed away from the palm with a clear gap), flip (mirror the thumb to the other side; default: owner ends with ".R"), glass: { w, h, fill, rim } | bar: { d, fill } (a prop IN the fist, drawn between palm and fingers) })
//   poses: "relax" (hanging bean, thumb tucked) | "open" (flat bean, thumb out; "palm" = open) | "grip" (tumbler / apple / cards: fist, thumb across the front, hole at local 0,-120)
//          | "hold" (fist round a bar or peg at local 0,-120; bar = { d, fill }) | "thumbup" (the hold fist, the thumb lobe straight up) | "point" (relax + one short index lobe)
//          | "pinch" (relax, thumb tip meets a finger nub)      anything else = "relax"
//   Local frame: wrist at 0,0, fingers up (-y), 280 units = P.hand; the thumb is on local -x for the L hand and mirrored for the R hand (both thumbs toward the body when hanging).
//   9 Dec 2026 (DESIGN-TALKER 3.3, A2 / A5, all default off): handW (every local x times it; 0.72 = the slim Talker mitten; the wrist, tip and grip stay on x 0, logHand unchanged) | clean (true: even outlines, no wobble / pressure,
//   end taper 0.10; body.mjs puts clean: true in the hook ctx when skin.cleanInk is set) | fingerLines (0 = none; 1 = ONE short separation line, the middle one at local x -2 (before handW) from the fingertip edge down to y -165,
//   tapering, colour fingerCol, width 0.009 k clamped 2..3.5 px; 2 or more = the design's three, x -50, -2, +46; only relax / open / point, never a fist or grip; not drawn under k 130; needs k = px per hh)
//   thumbSep (above) is the free thumb: the relax thumb stands off the palm.
//   It logs itself for handcheck (logHand): tip = the far end, grip = local (0,-120).
import { shape as ocShape, ink as ocInk, smooth, PAL } from "../oldcel.mjs";
import { cleanShape, cleanInk } from "./looks.mjs";
import { logHand } from "../limbs.mjs";

const D2R = Math.PI / 180, r1 = (v) => Math.round(v * 10) / 10;
const mixc = (a, b, u) => { const A = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), B = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16)); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * u).toString(16).padStart(2, "0")).join(""); };
export const MITT_TIP = { relax: 258, open: 290, grip: 200, hold: 200, thumbup: 300, point: 330, pinch: 258 };
const BASE = [[-66, 4], [-96, -60], [-100, -130], [-84, -200], [-40, -246], [20, -258], [74, -232], [100, -170], [102, -100], [84, -30], [60, 6], [0, 22]];
const BEAN = (L = 258, W = 1) => BASE.map(([x, y]) => [x * W, y * L / 258]);
const FIST = [[-66, 4], [-98, -50], [-102, -120], [-86, -178], [-40, -204], [24, -208], [78, -190], [102, -140], [100, -80], [82, -26], [56, 6], [0, 22]];
const THUMB = {
  relax: [[-78, -56], [-124, -80], [-146, -130], [-130, -172], [-100, -166], [-88, -122], [-72, -78]],
  open: [[-86, -60], [-150, -78], [-200, -132], [-190, -178], [-150, -176], [-110, -140], [-72, -96]],
  grip: [[-84, -30], [-130, -70], [-120, -128], [-70, -142], [-24, -138], [-30, -104], [-64, -90], [-70, -50]],
  thumbup: [[-96, -120], [-110, -200], [-96, -296], [-56, -304], [-34, -270], [-44, -190], [-40, -130]],
};
const THUMB_SEP = { relax: [[-88, -50], [-126, -62], [-156, -104], [-156, -154], [-126, -166], [-108, -122], [-92, -86]] };
export function mitten(o = {}) {
  const pose = MITT_TIP[o.pose] ? o.pose : o.pose === "palm" ? "open" : "relax", k = o.scale ?? 1, skin = o.skin ?? o.skinCol ?? "#E78772", skinS = o.skinS ?? mixc(skin, "#3a1a10", 0.25);
  const line = o.line ?? PAL.ink, w = o.w ?? 4.2, owner = o.owner ?? "mitt", flip = (o.flip ?? /\.R$/.test(String(owner))) ? -1 : 1, a = (o.ang ?? 0) * D2R, ca = Math.cos(a), sa = Math.sin(a);
  const hw = o.handW ?? 1, shape = o.clean ? cleanShape : ocShape, ink = o.clean ? cleanInk : ocInk;
  const T = ([x, y]) => { const X = x * hw * flip * k, Y = y * k; return [(o.x ?? 0) + X * ca - Y * sa, (o.y ?? 0) + X * sa + Y * ca]; };
  const P = (pts) => pts.map(T), seed = 7 + (owner.length * 13) % 50;
  const sh = (pts, fill, ww = w, e = {}) => shape(P(pts), fill, { seed, w: ww, col: line, ...e });
  const iw = Math.max(2, w * 0.55);
  let s = "";
  const fistLike = pose === "grip" || pose === "hold" || pose === "thumbup";
  const palm = pose === "open" ? BEAN(284, 1.04) : fistLike ? FIST : BEAN(258);
  // the one hard shade patch: a crescent down the far (right) edge of the bean, fill only, under the ink
  const shadeP = (pts) => { const R = pts.filter(([x]) => x > 40), cx = 30; return [...R, ...R.slice().reverse().map(([x, y]) => [x - 40 - (x - 40) * 0.2, y * 0.96])]; };
  if (pose === "point") s += sh([[-30, -200], [-34, -300], [-6, -330], [26, -310], [24, -200]], skin, iw);
  if (pose === "pinch") s += sh([[-90, -190], [-130, -250], [-96, -282], [-60, -250], [-52, -200]], skin, iw);
  s += sh(palm, skin, w, { line: false });
  s += shape(P(shadeP(palm)), skinS, { line: false, seed });
  s += ink(smooth(P(palm), true), { closed: true, raw: true, w, col: line, seed });
  if (pose === "grip" || pose === "hold") {
    const g = o.glass, b = o.bar;
    if (pose === "grip" && g) { const gw = g.w * 0.5, gh = g.h, y0 = -60; s += shape(P([[-gw, y0], [gw, y0], [gw * 1.1, y0 - gh], [-gw * 1.1, y0 - gh]]), g.fill ?? "#E9B676", { seed: seed + 3, w: iw, col: line }); s += ink(P([[-gw * 1.1, y0 - gh * 0.9], [gw * 1.1, y0 - gh * 0.9]]), { w: iw * 0.7, col: line, seed }); }
    if (pose === "hold" && b) { const d = b.d / k, y0 = -120 - d / 2, y1 = -120 + d / 2; s += `<path d="M${P([[-122, y0]])[0].map(r1)} L${P([[122, y0]])[0].map(r1)} L${P([[122, y1]])[0].map(r1)} L${P([[-122, y1]])[0].map(r1)}Z" fill="${b.fill ?? "#B8894A"}" stroke="${line}" stroke-width="${r1(iw)}" stroke-linejoin="round"/>`; }
    // the fingers: ONE fused band across the front of the fist, no lobes
    const top = pose === "grip" && g ? -92 : -176;   // a glass in the fist: the fingers wrap only its lower part
    s += sh([[-90, -46], [-96, (top + -46) / 2 - 10], [-72, top + 14], [-20, top], [40, top], [88, top + 24], [100, (top + -46) / 2], [88, -44], [40, -24], [-20, -22]], skin, iw);
  }
  const thumb = o.thumbSep && THUMB_SEP[pose] ? THUMB_SEP[pose] : THUMB[pose];
  if (thumb) s += sh(thumb, skin, iw);
  // A5: finger separation lines (skin-line colour, open / relax / point only, not under k 130)
  if (o.fingerLines > 0 && (o.k ?? 0) >= 130 && (pose === "open" || pose === "relax" || pose === "point")) {
    const edge = (x) => { let y = 1e9; for (const poly of pose === "point" ? [palm, [[-30, -200], [-34, -300], [-6, -330], [26, -310], [24, -200]]] : [palm]) for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length]; if ((a[0] - x) * (b[0] - x) <= 0 && a[0] !== b[0]) y = Math.min(y, a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0])); } return y; };
    const fw = Math.min(3.5, Math.max(2, 0.009 * o.k)), fcol = o.fingerCol ?? mixc(skin, "#3a1a10", 0.45);
    for (const x of o.fingerLines >= 2 ? [-50, -2, 46] : [-2]) { const y0 = edge(x); if (y0 < 1e8) s += ocInk(P([[x, y0 + 4], [x, (y0 + 4 - 165) / 2], [x, -165]]), { w: fw, seed, col: fcol, wob: 0, press: 0, taper: 0.4 }); }
  }
  const tip = T([0, -(MITT_TIP[pose])]), gp = T([0, -120]);
  logHand({ owner, wrist: [o.x ?? 0, o.y ?? 0], tip, grip: gp, pose: o.pose ?? "open", headH: o.k ?? null, holds: o.holds, reach: o.reach, touch: o.touch, cover: o.cover });
  return s;
}
