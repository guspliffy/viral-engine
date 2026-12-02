// Legend "The Aufhocker" (Rhineland, near Dueren; deep winter, midnight): the cast, code-drawn, prefix AU.
// Design by Opus 5.5 (1 Dec 2026, the design-guide trial). Screen space 1080 x 1920. Every wobble is seeded with hash(),
// no Math.random, no clock. One light idea: amber lamp pools in blue snow night. No lettering anywhere.
//
// THE RIG (one for everyone, so the turnaround is the same body from every side): a figure is a set of 3D joints in mm
// (x = the figure's own left, y = down (up is -y), z = forward), feet at the origin, turned by yaw (0 = faces camera,
// 90 = faces screen right, 180 = back to camera) and projected flat. Parts are depth-sorted every frame, so arms, the
// backpack, the hood and the rider fall in front of or behind the body by themselves. Forearm + hand are ALWAYS
// limbs.mjs attachedArm (look 'simple'); the neck is attachedNeck. place {x, y, k (px per cm), flip}.
//
// CAST   lukas(st, t)  oma(st, t)  -> { svg, head, mouth, ear, hand {L, R}, feet, J (joints), sil (silhouette svg) }
//        st { x, y, k, yaw, pose 'stand'|'walk'|'run'|'crouch'|'kneel'|'fall', step (gait phase, rad), bend 0..1 (the
//        weight: knees lower, back rounds), lean deg, tilt deg, turn deg (head yaw on top of the body), nod deg, headTilt,
//        look, lookY, blink, talk 0..1, fear 0..1, strain 0..1, smile 0..1, breath (phase offset), wL / wR [x,y,z] or
//        fn(J) (wrists, body mm), poseL / poseR (hand pose), barL / barR, pack 'on'|'off', hoodLift 0..1 (fur lifts
//        in a breath), dents 0..1 (two hand dents in the parka shoulders), night 0..1, light -1|1 (key light side),
//        rider { ... } (the Aufhocker on his back, below), hide 'body' (draw the rider only) }
//        st.rider { lean 0..1 (head comes over the shoulder to his ear), side 1|-1, grip 0..1, weight 0..1, arms 'chest'|
//        'shoulders'|'throat'|'neck'|'up', slide 0..1 (hands slide over the shoulders), grin 0..1, whisper 0..1,
//        shriek 0..1, blink, look [x,y], face deg (its head turns), lift 0..1 (lets go, rises), fade 0..1 }
//        aufhocker(st, t)   the creature alone (squatting / standing hunched), same st.rider params + { x, y, k, yaw, stand 0..1 }
//        dog(st, t)         st { x, y, k, flip, view 'side'|'front', sit 0..1, step (trot phase), wag, tilt, look, blink, ear } -> { svg, sil, head }
// LIGHT  shadowOf(svg, o) -> the figure's silhouette laid on the ground or a wall (o { x, y, sx, sy, shear, col, a, blur })
import { attachedArm, attachedNeck } from "./limbs.mjs";
import { W, H, n, lerp, clamp, hash, mix } from "./legend.mjs";

export const INK = "#1c1a36";
const TAU = Math.PI * 2, rad = (d) => d * Math.PI / 180;
const f = (v) => Math.round(v * 100) / 100;
const op = (v) => Math.round(clamp(v) * 100) / 100;
const jit = (seed, a = 1) => (hash(seed) * 2 - 1) * a;
const pp = (p) => `${f(p[0])},${f(p[1])}`;
let UID = 0;
export function resetIds() { UID = 0; }
const uid = (p) => `${p}${UID++}`;
// smooth curve through points (Catmull-Rom), open or closed
export const crv = (pts) => { let d = ""; for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)]; d += ` C${f(p1[0] + (p2[0] - p0[0]) / 6)},${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)},${f(p2[1] - (p3[1] - p1[1]) / 6)} ${pp(p2)}`; } return d; };
export const smooth = (pts) => `M${pp(pts[0])}${crv(pts)}`;
export const loop = (pts) => { const m = pts.length; let d = `M${pp(pts[0])}`; for (let i = 0; i < m; i++) { const p0 = pts[(i - 1 + m) % m], p1 = pts[i], p2 = pts[(i + 1) % m], p3 = pts[(i + 2) % m]; d += ` C${f(p1[0] + (p2[0] - p0[0]) / 6)},${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)},${f(p2[1] - (p3[1] - p1[1]) / 6)} ${pp(p2)}`; } return d + " Z"; };
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mul = (a, b) => { const A = hex(a), B = hex(b); return "#" + A.map((v, i) => Math.round(v * B[i] / 255).toString(16).padStart(2, "0")).join(""); };
// night: a colour multiplied toward the cold tint; warm: toward the lamp
export const tone = (c, u = 0, tint = "#5566b4") => (u <= 0 ? c : mix(c, mul(c, tint), clamp(u)));
const T = (o, u, tint) => { const r = {}; for (const k in o) r[k] = typeof o[k] === "string" && o[k][0] === "#" ? tone(o[k], u, tint) : o[k]; return r; };

// ---------------------------------------------------------------- palette
export const A = {
  sky0: "#1a2658", sky1: "#2b3f82", sky2: "#4a63a8", haze: "#6c84c4",
  snow: "#e4ecfb", snowM: "#bccbec", snowS: "#8c9fd2", snowD: "#6477b0", snowW: "#ffe9c4",
  lamp: "#ffc466", lampHi: "#fff3d2", pool: "#ffd99c",
  // Lukas
  skin: "#f3cfb4", skinS: "#d9a389", blush: "#ea8a80", hair: "#6e4527", hairS: "#4a2c18",
  parka: "#3f6e55", parkaS: "#2b4f3d", parkaL: "#5f8f72", fur: "#dcc89c", furS: "#a98f60",
  beanie: "#41579a", beanieS: "#2e3f74", pom: "#f1e8d4", pomS: "#c8bba0",
  scarf: "#c8403a", scarfS: "#932c2c", scarfB: "#f2e4c6",
  jeans: "#3d5590", jeansS: "#2c3e6c", boot: "#7c5437", bootS: "#573a25", sole: "#33261f",
  pack: "#e2a63a", packS: "#b27b22", packL: "#f4c766", strap: "#3a3346", refl: "#d9e2ee",
  // the Aufhocker: corpse grey with violet shade, colourless hair, pale eyes
  au: "#bdb9cb", auS: "#837d9f", auD: "#5a5480", auL: "#e6e3ee", auHair: "#dcd8e2", auHairS: "#9d97b2", auEye: "#eef7e4", auMouth: "#3a2c48",
  // Oma
  oSkin: "#f0cbb0", oSkinS: "#d29f86", oHair: "#b9b6c6", oHairS: "#8f8aa2", oHairL: "#e4e2ec", card: "#8e3044", cardS: "#6a2232", blouse: "#f4ede0",
  apron: "#3c5f92", apronS: "#2a4570", dot: "#e8eef6", skirt: "#3b3448", skirtS: "#2a2434", stock: "#5e4c58", slip: "#7a4636", glass: "#b08a4a",
  // the dog
  dog: "#8f7a63", dogS: "#665440", dogL: "#bba688", dogM: "#d8caac", dogN: "#231c1c",
};

// ---------------------------------------------------------------- 3D bits
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], scl = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(a[0], a[1], a[2]);
function ik3(a, b, l1, l2, pole) {
  let d = sub(b, a), L = len(d); const m = l1 + l2 - 2;
  if (L > m) { b = add(a, scl(d, m / L)); d = sub(b, a); L = m; }
  L = Math.max(L, Math.abs(l1 - l2) + 2);
  const u = scl(d, 1 / L), Aa = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - Aa * Aa));
  let p = sub(pole, scl(u, dot(pole, u))); const pl = len(p) || 1; p = scl(p, 1 / pl);
  return { j: add(add(a, scl(u, Aa)), scl(p, h)), b };
}
const proj = (yaw) => { const c = Math.cos(rad(yaw)), s = Math.sin(rad(yaw)); return (p) => [p[0] * c + p[2] * s, p[1], p[2] * c - p[0] * s]; };

// ---------------------------------------------------------------- drawing bits (all in mm, the figure's own units)
const inkW = (k) => (1.5 + k * 0.075) * 10 / k;     // ink line: ~1.8 px in a wide, ~4 px in a close-up
const sk = (w) => `stroke="${INK}" stroke-width="${f(w)}" stroke-linejoin="round" stroke-linecap="round"`;
const strokeP = (d, w, col, extra = "") => `<path d="${d}" stroke="${col}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round" fill="none" ${extra}/>`;
// a limb segment as one tapered shape with ink on the long sides only (so it joins the body without a cap line)
function seg(a, b, wa, wb, col, iw, caps = [0, 1]) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  const P1 = [a[0] + nx * wa / 2, a[1] + ny * wa / 2], P2 = [b[0] + nx * wb / 2, b[1] + ny * wb / 2], P3 = [b[0] - nx * wb / 2, b[1] - ny * wb / 2], P4 = [a[0] - nx * wa / 2, a[1] - ny * wa / 2];
  const ink = `<path d="M${pp(P1)} L${pp(P2)} M${pp(P3)} L${pp(P4)}" ${sk(iw)} fill="none"/>` + (caps[0] ? `<circle cx="${f(a[0])}" cy="${f(a[1])}" r="${f(wa / 2 + iw / 2)}" fill="${INK}"/>` : "") + (caps[1] ? `<circle cx="${f(b[0])}" cy="${f(b[1])}" r="${f(wb / 2 + iw / 2)}" fill="${INK}"/>` : "");
  const fill = `<path d="M${pp(P1)} L${pp(P2)} L${pp(P3)} L${pp(P4)} Z" fill="${col}"/>` + (caps[0] ? `<circle cx="${f(a[0])}" cy="${f(a[1])}" r="${f(wa / 2)}" fill="${col}"/>` : "") + (caps[1] ? `<circle cx="${f(b[0])}" cy="${f(b[1])}" r="${f(wb / 2)}" fill="${col}"/>` : "");
  return { ink, fill };
}
// the creature's limbs: ONE continuous tapered outline per limb (root -> bony joint -> end), the joint a knob on the
// outside of the bend with two creases inside it; ink on the long sides only, so the root sinks into the body and the
// end runs under the hand / foot. P = 3 screen points, W = 3 widths (mm)
const AUW = { head: 1.3, arm: [62, 46, 33], leg: [72, 50, 34], UA: 340, FA: 330, TH: 360, SH: 360, foot: 187 };
function bonyLimb(P, W, col, colS, iw) {
  const N = 24, pts = [], wid = [];
  for (let i = 0; i <= N; i++) { const u = i / N, sgi = u < 0.5 ? 0 : 1, v = u < 0.5 ? u * 2 : (u - 0.5) * 2, a = P[sgi], b = P[sgi + 1];
    // a slight bow on each bone, the widest point a third down the upper bone (muscle wasted to the bone below it)
    pts.push([lerp(a[0], b[0], v), lerp(a[1], b[1], v)]); wid.push(sgi === 0 ? lerp(W[0], W[1], v) * (1 + 0.06 * Math.sin(v * Math.PI)) : lerp(W[1], W[2], v) * (1 + 0.1 * Math.sin(v * Math.PI * 0.8))); }
  const d1 = [P[1][0] - P[0][0], P[1][1] - P[0][1]], d2 = [P[2][0] - P[1][0], P[2][1] - P[1][1]], bend = Math.sign(d1[0] * d2[1] - d1[1] * d2[0]) || 1;
  const Ls = [], Rs = [];
  pts.forEach((q, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], dl = Math.hypot(dx, dy) || 1, nx = -dy / dl, ny = dx / dl;
    const knob = Math.exp(-(((i - N / 2) / 2.2) ** 2)) * W[1] * 0.22; // the elbow / knee bone, outside the bend only
    const wl = wid[i] / 2 + (bend > 0 ? knob : 0), wr = wid[i] / 2 + (bend < 0 ? knob : 0);
    Ls.push([q[0] + nx * wl, q[1] + ny * wl]); Rs.push([q[0] - nx * wr, q[1] - ny * wr]); });
  const fill = `<path d="${smooth(Ls)} L${pp(Rs[N])}${crv([...Rs].reverse()).replace(/^/, "")} Z" fill="${col}"/>`;
  const inner = bend > 0 ? Rs : Ls, m = N / 2, cr = inner[m], nxt = inner[m + 1], prv = inner[m - 1];
  const crease = [-1, 1].map((g) => { const c0 = [cr[0] + (nxt[0] - prv[0]) * 0.25 * g, cr[1] + (nxt[1] - prv[1]) * 0.25 * g], cx = (pts[m][0] - cr[0]) * 0.45, cy = (pts[m][1] - cr[1]) * 0.45; return `M${pp(c0)} q${f(cx * 0.5 + (nxt[0] - prv[0]) * 0.1 * g)},${f(cy * 0.5 + (nxt[1] - prv[1]) * 0.1 * g)} ${f(cx)},${f(cy)}`; }).join(" ");
  const shade = strokeP(smooth(inner), Math.max(6, W[1] * 0.32), colS, `opacity="0.45"`);
  return { fill: fill + `<g opacity="1">${shade}</g>` + strokeP(crease, Math.max(2.4, iw * 0.7), colS), ink: `<path d="${smooth(Ls)} M${pp(Rs[0])}${crv(Rs)}" ${sk(iw)} fill="none"/>` };
}
// a long thin creature foot (0.9 head long): heel knob, a long sole, three short toe lobes curled toward `curl`
function auFoot(A, Tg, col, colS, iw, curl = 1) {
  const dx = Tg[0] - A[0], dy = Tg[1] - A[1], L = Math.max(40, Math.hypot(dx, dy)), ang = Math.atan2(dy, dx) * 180 / Math.PI, sx = L / AUW.foot, c = curl;
  const o = [[-22, -16 * c], [40, -17 * c], [120, -13 * c], [168, -8 * c], [186, 4 * c], [184, 16 * c], [170, 20 * c], [150, 16 * c], [120, 18 * c], [60, 20 * c], [0, 22 * c], [-26, 8 * c]];
  return `<g transform="translate(${f(A[0])},${f(A[1])}) rotate(${f(ang)}) scale(${f(sx)},1)"><path d="${loop(o)}" fill="${col}" ${sk(iw)}/>` + strokeP(`M150,${f(-4 * c)} q14,${f(6 * c)} 30,${f(8 * c)} M146,${f(8 * c)} q16,${f(4 * c)} 32,${f(4 * c)}`, Math.max(2.4, iw * 0.7), colS) + strokeP(`M-4,${f(12 * c)} Q80,${f(14 * c)} 150,${f(10 * c)}`, 8, colS, `opacity="0.4"`) + `</g>`;
}
// forearm + hand: limbs.mjs attachedArm, drawn along the local -y axis and turned into place; sq < 1 narrows it (the
// creature's long thin hand), bare drops the cuff band (a bare grey arm has no sleeve)
function foreArm(E, Wr, o) {
  const dx = Wr[0] - E[0], dy = Wr[1] - E[1], L = Math.max(30, Math.hypot(dx, dy)), ang = Math.atan2(dx, -dy) * 180 / Math.PI;
  let s = attachedArm({ root: { x: 0, y: 0 }, hand: { x: 0, y: -L }, scale: o.scale, sleeve: o.sleeve, skin: o.skin, pose: o.pose ?? "open", bar: o.bar, look: "simple" });
  if (o.bare) s = s.replace(/<path d="M-9\d,26 Q0,48[^>]*\/>/, "").replace(/<path d="M-40,[^>]*opacity="0.7"\/>/, "");
  if (o.noHand) { const id = uid("nh"); s = `<clipPath id="${id}"><rect x="-2000" y="${f(-L + 2)}" width="4000" height="4000"/></clipPath><g clip-path="url(#${id})">${s}</g>`; }   // the sleeve and cuff only (the scene draws its own hand at the wrist)
  if (o.handOnly) { const id = uid("hn"); s = `<clipPath id="${id}"><rect x="-2000" y="${f(-L - 2000)}" width="4000" height="${f(2000 + Math.min(L * 0.12, 22))}"/></clipPath><g clip-path="url(#${id})">${s}</g>`; }
  return `<g transform="translate(${f(E[0])},${f(E[1])}) rotate(${f(ang)}) scale(${f((o.mirror ? -1 : 1) * (o.sq ?? 1))},1)">${s}</g>`;
}
// a soft-edged fluffy rim (fur trim, a pompom): overlapping round bumps
const fluff = (pts, r, col, colS, iw, seed = 1) => {
  const ink = pts.map((p, i) => `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(r * (0.85 + 0.3 * hash(seed + i)) + iw)}" fill="${INK}"/>`).join("");
  const fill = pts.map((p, i) => `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(r * (0.85 + 0.3 * hash(seed + i)))}" fill="${col}"/>`).join("");
  const sh = pts.map((p, i) => `<path d="M${f(p[0] - r * 0.5)},${f(p[1] + r * 0.2)} q${f(r * 0.4)},${f(r * 0.5)} ${f(r * 0.9)},${f(r * 0.1)}" stroke="${colS}" stroke-width="${f(r * 0.18)}" fill="none" stroke-linecap="round" opacity="0.8"/>`).join("");
  return ink + fill + sh;
};

// ---------------------------------------------------------------- eyes, brows, mouths (head mm)
// ---- the human face kit (people v4): small almond eyes, one dark iris + one highlight, a thin lid line, soft features
function eyeF(x, y, w, h, o = {}) {
  const open = clamp(1 - (o.blink || 0)), fear = clamp(o.fear || 0), hh = h * (1 + fear * 0.22) * Math.max(0.05, open) * (1 - 0.3 * clamp(o.strain || 0)), lw = o.lw ?? 4.5;
  if (open < 0.18) return strokeP(`M${f(x - w)},${f(y + 1)} Q${f(x)},${f(y + h * 0.5)} ${f(x + w)},${f(y + 1)}`, lw, INK);
  const id = uid("ae"), top = `M${f(x - w)},${f(y + hh * 0.2)} C${f(x - w * 0.5)},${f(y - hh * 1.15)} ${f(x + w * 0.5)},${f(y - hh * 1.15)} ${f(x + w)},${f(y + hh * 0.1)}`;
  const shape = `${top} C${f(x + w * 0.55)},${f(y + hh * 0.95)} ${f(x - w * 0.55)},${f(y + hh * 0.95)} ${f(x - w)},${f(y + hh * 0.2)} Z`;
  const ir = Math.min(w * 0.72, h * 0.92) * (1 - fear * 0.14) * (o.irisK ?? 1), ix = x + Math.max(-1, Math.min(1, o.look || 0)) * w * 0.4, iy = y - hh * 0.08 + (o.lookY || 0) * hh * 0.35 + fear * hh * 0.1;
  let s = `<clipPath id="${id}"><path d="${shape}"/></clipPath><path d="${shape}" fill="${o.white || "#f8f4ee"}"/><g clip-path="url(#${id})">`;
  s += `<circle cx="${f(ix)}" cy="${f(iy)}" r="${f(ir)}" fill="${o.iris || "#4f7391"}"/><circle cx="${f(ix)}" cy="${f(iy)}" r="${f(ir * 0.56)}" fill="#141021"/><circle cx="${f(ix + ir * 0.36)}" cy="${f(iy - ir * 0.4)}" r="${f(ir * 0.3)}" fill="#fff"/>`;
  s += `<path d="${top}" stroke="#000" stroke-opacity="0.14" stroke-width="${f(hh * 0.5)}" fill="none"/></g>`;
  return s + strokeP(top, lw, INK);
}
const browF = (x, y, w, o = {}, dir = 1) => { const fear = clamp(o.fear || 0), lift = fear * 9 + clamp(o.brow || 0) * 11, knit = clamp(o.strain || 0) * 8 + clamp(o.stern || 0) * 6 - clamp(o.smile || 0) * 2; // dir: +1 = inner end on the right
  const xi = x + dir * w, xo = x - dir * w, yi = y - lift * 1.3 + knit, yo = y + 3 - lift * 0.3;
  return strokeP(`M${f(xo)},${f(yo)} Q${f(x - dir * w * 0.1)},${f(Math.min(yi, yo) - 6)} ${f(xi)},${f(yi)}`, o.bw ?? 6, o.col || A.hairS); };
function mouthF(x, y, w, o = {}) {
  const talk = clamp(o.talk || 0), fear = clamp(o.fear || 0), smile = clamp(o.smile || 0) - 0.5 * clamp(o.stern || 0), strain = clamp(o.strain || 0), lip = o.lip || "#9a5048", lw = o.lw ?? 4.5;
  const open = Math.max(talk, fear * 0.7);
  if (strain > 0.3) return `<path d="M${f(x - w)},${f(y + 2)} Q${f(x)},${f(y - 4)} ${f(x + w)},${f(y + 2)} Q${f(x)},${f(y + 11)} ${f(x - w)},${f(y + 2)} Z" fill="#f4eee6" stroke="${lip}" stroke-width="${f(lw * 0.8)}" stroke-linejoin="round"/>` + strokeP(`M${f(x - w * 0.8)},${f(y + 3)} L${f(x + w * 0.8)},${f(y + 3)}`, 2, "#b9a79a");
  if (open > 0.12) { const ww = w * lerp(0.8, 0.55, fear), hh = 5 + open * 20; return `<path d="M${f(x - ww)},${f(y)} Q${f(x)},${f(y - hh * 0.3)} ${f(x + ww)},${f(y)} Q${f(x)},${f(y + hh * 1.1)} ${f(x - ww)},${f(y)} Z" fill="#5c2129" stroke="${lip}" stroke-width="${f(lw * 0.8)}" stroke-linejoin="round"/>` + (open > 0.45 ? strokeP(`M${f(x - ww * 0.55)},${f(y + 1.5)} Q${f(x)},${f(y - hh * 0.12)} ${f(x + ww * 0.55)},${f(y + 1.5)}`, 3.5, "#f3ede4") : ""); }
  return strokeP(`M${f(x - w)},${f(y - smile * 4)} Q${f(x)},${f(y + 3 + smile * 10)} ${f(x + w)},${f(y - smile * 4)}`, lw, lip);
}

// ---------------------------------------------------------------- heads (head mm, centre 0,0, y down; hy = head yaw)
const SPEC = {
  lukas: { rx: 96, ry: 110, jw: 0.62, eyeY: 18, ew: 17, eh: 15, eyeL: 38, bw: 6.5, noseY: 50, mouthY: 82, mw: 20, iris: "#4f7391", lip: "#a8584e", blush: 0.5 },
  oma: { rx: 92, ry: 106, jw: 0.7, eyeY: 12, ew: 14, eh: 10.5, eyeL: 37, bw: 4.5, noseY: 46, mouthY: 76, mw: 19, iris: "#5f7f9c", lip: "#9a554e", blush: 0.34 },
};
// the profile contour (facing +x): forehead, small nose, lips, round chin, jaw, the back of the skull
const PROFILE = "M78,-60 C84,-44 88,-24 88,-4 C86,6 90,14 96,24 C102,32 113,38 110,46 C109,52 100,53 94,54 C92,58 97,62 97,67 C97,71 92,72 90,73 C95,75 97,80 94,85 C90,89 90,92 92,97 C94,106 84,114 68,113 C40,112 14,104 -6,90 C-22,80 -34,84 -44,96 L-70,80 C-92,56 -102,10 -98,-30 C-92,-90 -40,-114 10,-108 C46,-104 68,-88 78,-60 Z";
function headLukas(hy, st, C, iw) {
  const c = Math.cos(rad(hy)), s = Math.sin(rad(hy)), oma = st.kind === "oma", R = oma ? SPEC.oma : SPEC.lukas, rx = R.rx, ry = R.ry;
  const skin = oma ? C.oSkin : C.skin, skinS = oma ? C.oSkinS : C.skinS, hairC = oma ? C.oHair : C.hair, hairS = oma ? C.oHairS : C.hairS, lineC = mix(skinS, INK, 0.3);
  const fe = { fear: st.fear, strain: st.strain, smile: st.smile, talk: st.talk, blink: st.blink, look: st.look, lookY: st.lookY, stern: st.stern, brow: st.brow };
  const P = (lat, y, z) => [lat * c + z * s, y, z * c - lat * s];
  const eyeY = R.eyeY, bid = uid("ab");
  const blushDef = `<defs><radialGradient id="${bid}"><stop offset="0" stop-color="${A.blush}" stop-opacity="${R.blush}"/><stop offset="1" stop-color="${A.blush}" stop-opacity="0"/></radialGradient></defs>`;
  const ear = (x, y, w, g, ring) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(w)}" ry="24" fill="${skin}" ${sk(iw)}/>` + strokeP(`M${f(x - g * w * 0.25)},${f(y - 11)} q${f(g * w * 0.6)},11 0,22`, 3.5, lineC, `opacity="0.7"`) + (ring ? `<circle cx="${f(x)}" cy="${f(y + 27)}" r="5.5" fill="#d8b860" ${sk(iw * 0.6)}/>` : "");
  let o = "";
  const back = c < -0.25, prof = !back && Math.abs(s) > 0.8;
  if (back) {
    // back of the head: both ears peek out, the near cheek shows as a sliver at 3/4 back; nape hair + beanie (Lukas), swept hair + bun (Oma)
    const g = s > 0 ? 1 : -1, a = Math.abs(s);
    [-1, 1].forEach((e) => { o += ear(e * (rx - 2) + g * a * 10, eyeY + 6, 11, e, 0); });
    if (a > 0.2) o += `<ellipse cx="${f(g * a * 13)}" cy="6" rx="${rx}" ry="${f(ry * 0.96)}" fill="${skin}" ${sk(iw)}/>`;
    o += `<ellipse cx="0" cy="2" rx="${rx}" ry="${f(ry * 0.97)}" fill="${hairC}" ${sk(iw)}/>`;
    if (a > 0.35) o += ear(g * rx * (0.6 + 0.36 * Math.abs(c)), eyeY + 6, 8 + 7 * a, -g, 0);
    if (!oma) { o += `<path d="M-74,30 Q-44,96 0,100 Q44,96 74,30 Z" fill="${C.hair}"/>` + [-50, -25, 0, 25, 50].map((x, i) => strokeP(`M${x},40 q${3 + i},${30 + 6 * hash(i)} ${-4 + i * 2},${46 + 8 * hash(i + 3)}`, 3.5, C.hairS, `opacity="0.7"`)).join("");
      o += beanie(0, s, C, iw, true); }
    else { const hid = uid("oh"); o += `<clipPath id="${hid}"><ellipse cx="0" cy="2" rx="${rx}" ry="${f(ry * 0.97)}"/></clipPath><g clip-path="url(#${hid})">` + [-70, -42, -14, 14, 42, 70].map((x, i) => strokeP(`M${x * 0.35},-70 Q${x},-10 ${x * 0.9},70`, i % 2 ? 6 : 4, i % 2 ? C.oHairL : C.oHairS, `opacity="0.7"`)).join("") + `</g>`;
      o += `<ellipse cx="0" cy="-72" rx="46" ry="40" fill="${C.oHair}" ${sk(iw)}/>` + strokeP(`M-30,-82 q30,-18 60,0`, 5, C.oHairL, `opacity="0.8"`) + strokeP(`M-28,-62 q28,-14 56,0`, 4, C.oHairS); }
    return o;
  }
  if (prof) {
    const g = s > 0 ? 1 : -1, pid = uid("ap"), gid = uid("ag"); let p = blushDef;
    if (oma) p += `<ellipse cx="-90" cy="-64" rx="40" ry="36" fill="${C.oHair}" ${sk(iw)}/>` + strokeP(`M-116,-74 q22,-14 46,-2`, 5, C.oHairL, `opacity="0.8"`) + strokeP(`M-118,-54 q24,-12 48,0`, 4, C.oHairS);
    p += `<clipPath id="${pid}"><path d="${PROFILE}"/></clipPath><path d="${PROFILE}" fill="${skin}"/>`;
    p += `<defs><linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="-100" y1="0" x2="40" y2="0"><stop offset="0" stop-color="${skinS}" stop-opacity="0.5"/><stop offset="1" stop-color="${skinS}" stop-opacity="0"/></linearGradient></defs><g clip-path="url(#${pid})"><rect x="-120" y="-130" width="250" height="260" fill="url(#${gid})"/><ellipse cx="52" cy="${R.noseY + 6}" rx="30" ry="20" fill="url(#${bid})"/>`;
    // hair: Lukas a fringe under the hat rim, a short sideburn in front of the ear, round over and behind it to the nape; Oma swept back to the bun
    const hair = oma ? "M70,-76 C40,-64 12,-40 -2,-14 C-14,-16 -24,-4 -28,16 C-34,42 -48,66 -62,80 L-110,60 L-110,-130 L70,-130 Z"
      : "M90,-46 C92,-32 86,-22 76,-18 C58,-27 36,-27 22,-21 C15,-8 13,6 7,17 C1,6 -2,-8 -12,-13 C-28,-11 -32,10 -34,30 C-36,50 -44,70 -58,84 L-110,70 L-110,-60 L90,-60 Z";
    p += `<path d="${hair}" fill="${hairC}"/>` + (oma ? [0, 1, 2, 3].map((i) => strokeP(`M${58 - i * 24},${-78 + i * 16} Q${-10 - i * 10},${-84 + i * 22} -84,${-58 + i * 24}`, i % 2 ? 4 : 6, i % 2 ? C.oHairS : C.oHairL, `opacity="0.75"`)).join("") + strokeP("M70,-76 C40,-64 12,-40 -2,-14 C-14,-16 -24,-4 -28,16 C-34,42 -48,66 -62,80", iw * 0.8, INK)
      : strokeP("M-70,-10 q-8,40 4,80 M-52,6 q-4,34 2,62", 3, C.hairS, `opacity="0.6"`) + strokeP("M76,-18 C58,-27 36,-27 22,-21 C15,-8 13,6 7,17", 3, C.hairS, `opacity="0.8"`));
    p += `</g><path d="${PROFILE}" fill="none" ${sk(iw)}/>`;
    p += ear(-10, eyeY + 6, 15, 1, oma);
    if (!oma) p += `<circle cx="106" cy="43" r="8" fill="${A.blush}" opacity="0.22"/>` + [0, 1, 2].map((i) => `<circle cx="${40 + i * 10}" cy="${R.noseY - 6 + (i % 2) * 7}" r="2.2" fill="#c2805e" opacity="0.5"/>`).join("");
    // the eye in profile: the same almond, seen from the side (tall at the front), iris to the front
    const open = clamp(1 - (st.blink || 0)), fr = clamp(st.fear || 0), eh = R.eh * (1 + 0.22 * fr) * Math.max(0.05, open) * (1 - 0.3 * clamp(st.strain || 0)), ey = eyeY;
    if (open < 0.18) p += strokeP(`M52,${ey + 1} Q66,${ey + 7} 80,${ey}`, 4.5, INK);
    else { const id = uid("ae"), topD = `M52,${f(ey + 2)} Q64,${f(ey - eh * 1.3)} 81,${f(ey - eh * 0.4)}`, sh = `${topD} Q82,${f(ey + eh * 0.7)} 68,${f(ey + eh * 0.85)} Q58,${f(ey + eh * 0.7)} 52,${f(ey + 2)} Z`, ir = R.eh * 0.9 * (1 - fr * 0.14);
      p += `<clipPath id="${id}"><path d="${sh}"/></clipPath><path d="${sh}" fill="#f8f4ee"/><g clip-path="url(#${id})"><ellipse cx="${f(72 + Math.max(-1, Math.min(1, st.look || 0)) * (st.lookGain ?? 4))}" cy="${f(ey - eh * 0.08 + (st.lookY || 0) * eh * 0.35)}" rx="${f(ir * 0.72)}" ry="${f(ir)}" fill="${R.iris}"/><ellipse cx="${f(74 + Math.max(-1, Math.min(1, st.look || 0)) * (st.lookGain ?? 4))}" cy="${f(ey - eh * 0.08 + (st.lookY || 0) * eh * 0.35)}" rx="${f(ir * 0.38)}" ry="${f(ir * 0.56)}" fill="#141021"/><circle cx="76" cy="${f(ey - ir * 0.45)}" r="${f(ir * 0.28)}" fill="#fff"/></g>` + strokeP(topD, 4.5, INK); }
    const lift = fr * 9 + clamp(st.brow || 0) * 11, knit = clamp(st.strain || 0) * 8 + clamp(st.stern || 0) * 6;
    p += strokeP(`M48,${f(ey - 21 - lift * 0.3)} Q64,${f(ey - 31 - lift)} 86,${f(ey - 24 - lift * 1.2 + knit)}`, R.bw, hairS);
    // mouth in profile: the line runs back from the lips
    const op_ = Math.max(clamp(st.talk || 0), clamp(st.mouthFear ?? st.fear ?? 0) * 0.7), sm = clamp(st.smile || 0) - 0.5 * clamp(st.stern || 0), my = 70;
    if ((st.strain || 0) > 0.3) p += `<path d="M97,${my - 3} L78,${my - 2} L80,${my + 6} L96,${my + 5} Z" fill="#f4eee6" stroke="${R.lip}" stroke-width="3" stroke-linejoin="round"/>`;
    else if (op_ > 0.12) p += `<path d="M98,${my - 3} Q88,${my - 2} 80,${my} Q86,${f(my + 4 + op_ * 14)} 96,${f(my + 5 + op_ * 9)} Z" fill="#5c2129" stroke="${R.lip}" stroke-width="3" stroke-linejoin="round"/>`;
    else p += strokeP(`M96,${my} Q87,${f(my + 2 + sm * 2)} 79,${f(my - 1 - sm * 5)}`, 4.5, R.lip);
    if (oma) p += `<ellipse cx="82" cy="${ey}" rx="8" ry="22" fill="#fff" fill-opacity="0.12" stroke="${C.glass}" stroke-width="4"/>` + strokeP(`M80,${ey - 8} L-6,${ey - 4}`, 4, C.glass) + strokeP(`M44,${ey - 2} l-9,-3 M44,${ey + 6} l-9,4 M86,56 Q79,64 80,78`, 3, lineC, `opacity="0.55"`);
    else p += beanie(0, 1, C, iw, false, true);
    return g > 0 ? p : `<g transform="scale(-1,1)">${p}</g>`;
  }
  // front / three-quarter: a round skull, a soft jaw whose chin moves with the turn; the far cheek pulls in
  const fx = s, a = Math.abs(fx), kR = Math.max(0, fx), kL = Math.max(0, -fx), cx = fx * 36;
  const earS = (g, top) => { const e = P(g * (rx - 2), 0, -12), near = -g * s > 0.3; if (top ? !near : near || e[2] < -14) return ""; return ear(e[0], eyeY + 6, top ? 9 + 6 * a : 10 + 8 * Math.abs(c), top ? -g : g, oma); };
  o += blushDef + earS(-1, 0) + earS(1, 0);
  if (oma) o += `<ellipse cx="${f(-s * 30)}" cy="-96" rx="${f(42 + 8 * a)}" ry="36" fill="${C.oHair}" ${sk(iw)}/>` + strokeP(`M${f(-s * 30 - 24)},-112 q24,-12 48,0`, 5, C.oHairL, `opacity="0.8"`);
  const hp = `M${-rx},-14 C${f(-rx * 1.04)},-142 ${f(rx * 1.04)},-142 ${rx},-14 C${f(rx * (1 - 0.16 * kR))},62 ${f(cx + rx * R.jw * (1 - 0.4 * kR + 0.2 * kL))},${ry + 2} ${f(cx)},${ry} C${f(cx - rx * R.jw * (1 - 0.4 * kL + 0.2 * kR))},${ry + 2} ${f(-rx * (1 - 0.16 * kL))},62 ${-rx},-14 Z`;
  const id = uid("ah"), gid = uid("ag"), ls = st.light ?? 1;   // shade the side away from the key light
  o += `<clipPath id="${id}"><path d="${hp}"/></clipPath><path d="${hp}" fill="${skin}"/>`;
  o += `<defs><linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f(-ls * rx)}" y1="0" x2="${f(ls * rx * 0.3)}" y2="0"><stop offset="0" stop-color="${skinS}" stop-opacity="0.5"/><stop offset="0.55" stop-color="${skinS}" stop-opacity="0.16"/><stop offset="1" stop-color="${skinS}" stop-opacity="0"/></linearGradient></defs><g clip-path="url(#${id})"><rect x="${-rx - 20}" y="${-ry - 60}" width="${2 * rx + 40}" height="${2 * ry + 120}" fill="url(#${gid})"/>`;
  // cheeks red from the cold: soft, inside the face
  [-1, 1].forEach((g) => { const e = P(g * 50, 0, 50); if (e[2] > 0) o += `<ellipse cx="${f(e[0])}" cy="${R.noseY + 6}" rx="${f(30 * (0.55 + 0.45 * Math.abs(c)))}" ry="20" fill="url(#${bid})"/>`; });
  const nx = P(0, 0, 72)[0], mx = P(0, 0, 64)[0], nd = fx >= 0 ? 1 : -1;
  if (oma) { // wrinkles: one forehead line, smile lines, crow's feet (all inside the face)
    o += strokeP(`M${f(nx - 22)},-28 q22,-5 44,0`, 2.6, lineC, `opacity="0.4"`);
    [-1, 1].forEach((g) => { if (g * s < 0.25) o += strokeP(`M${f(nx + g * 15)},${R.noseY + 6} Q${f(mx + g * 31)},${R.mouthY - 12} ${f(mx + g * 29)},${R.mouthY + 4}`, 3, lineC, `opacity="0.45"`); const e = P(g * 66, 0, 62); if (e[2] > 20) o += strokeP(`M${f(e[0])},${eyeY - 2} l${g * 9},-3 M${f(e[0])},${eyeY + 6} l${g * 9},4`, 2.6, lineC, `opacity="0.5"`); });
  } else {
    [-1, 1].forEach((g) => { for (let i = 0; i < 4; i++) { const e = P(g * (40 + jit(i * 3 + g, 16)), 0, 56); if (e[2] > 0) o += `<circle cx="${f(e[0])}" cy="${f(R.noseY - 2 + jit(i * 7 + g, 8))}" r="2.2" fill="#c2805e" opacity="0.5"/>`; } });
    // the fringe under the beanie: one soft mass with a few tufts, sideburns down to the ears
    const q = fx * 30, fr = [[-rx - 6, 22], [-rx + 9, 12], [-rx + 20, -16], [-52 + q, -30], [-24 + q, -15], [4 + q, -27], [32 + q, -14], [58 + q, -29], [rx - 20, -16], [rx - 9, 12], [rx + 6, 22]];
    o += `<path d="M${pp(fr[0])}${crv(fr)} L${rx + 6},-90 L${-rx - 6},-90 Z" fill="${C.hair}"/>` + strokeP(smooth(fr.slice(2, 9)), 3, C.hairS, `opacity="0.8"`);
  }
  o += `</g><path d="${hp}" fill="none" ${sk(iw)}/>` + earS(-1, 1) + earS(1, 1);
  // Lukas: the far eye + brow slide toward the nose and squash/fade over a 20 degree yaw band (33..53), fully gone only at full profile
  const yawA = Math.asin(Math.min(1, a)) * 180 / Math.PI, bandU = clamp((yawA - 33) / 20.13), bandV = 1 - bandU * bandU * (3 - 2 * bandU);
  const eyes = [-1, 1].map((g) => ({ g, e: P(g * R.eyeL, 0, 56), far: 1 - 0.5 * Math.max(0, g * s), vis: oma || g * s <= 0 ? 1 : bandV })).filter((q) => (oma ? q.e[2] > 5 : q.vis > 0.004));
  const slide = (q, svg) => (q.vis >= 1 ? svg : `<g opacity="${op(q.vis * 2.2)}" transform="translate(${f(q.e[0] + (nx - q.e[0]) * (1 - q.vis) * 0.8)},0) scale(${f(Math.max(0.02, q.vis))},1) translate(${f(-q.e[0])},0)">${svg}</g>`);
  eyes.forEach((q) => { o += slide(q, eyeF(q.e[0], eyeY, R.ew * q.far, R.eh, { ...fe, look: (st.look || 0) + fx * 0.3, iris: R.iris })); });
  eyes.forEach((q) => { o += slide(q, browF(q.e[0], eyeY - (oma ? 22 : 25), R.ew * q.far * 1.15, { ...fe, col: hairS, bw: R.bw }, -q.g)); });
  // the nose: a small soft underside, the bridge line fades in as the head turns
  o += strokeP(`M${f(nx - nd * 9)},${R.noseY - 2} Q${f(nx + nd * a * 4)},${R.noseY + 8} ${f(nx + nd * (9 + a * 8))},${R.noseY - 2}`, 4, lineC) + strokeP(`M${f(nx + nd * (2 + a * 4))},${R.noseY - 26} Q${f(nx + nd * (7 + a * 11))},${R.noseY - 10} ${f(nx + nd * (9 + a * 8))},${R.noseY - 2}`, 3.5, lineC, `opacity="${op((a - 0.1) * 2.5)}"`);
  if (!oma) o += `<circle cx="${f(nx + nd * a * 6)}" cy="${R.noseY - 2}" r="9" fill="${A.blush}" opacity="0.2"/>`;
  o += mouthF(mx, R.mouthY, R.mw * (0.8 + 0.2 * Math.abs(c)), { ...fe, fear: st.mouthFear ?? fe.fear, lip: R.lip, lw: 4.5 });   // mouthFear: the mouth's own fear (default = the face's fear), so the eyes can stay wide while the lips close
  if (oma) {
    // round glasses; the grey hair parted in the middle and pulled back behind the ears
    eyes.forEach(({ g, e, far }) => { o += `<ellipse cx="${f(e[0])}" cy="${eyeY}" rx="${f(25 * far)}" ry="24" fill="#ffffff" fill-opacity="0.12" stroke="${C.glass}" stroke-width="4"/>` + (g * s > 0.3 ? "" : strokeP(`M${f(e[0] + g * 25 * far)},${eyeY - 3} L${f(P(g * (rx - 4), 0, 4)[0])},${eyeY - 6}`, 3.5, C.glass)); });
    if (eyes.length === 2) o += strokeP(`M${f(eyes[0].e[0] + 24 * eyes[0].far)},${eyeY - 5} Q${f(nx)},${eyeY - 13} ${f(eyes[1].e[0] - 24 * eyes[1].far)},${eyeY - 5}`, 3.5, C.glass);
    const px = fx * 32, cap = `M${-rx - 3},-6 C${f(-rx * 1.07)},-142 ${f(rx * 1.07)},-142 ${rx + 3},-6 C${f(rx * 0.94)},-36 ${f(rx * 0.55 + px * 0.5)},-58 ${f(px + 5)},-66 L${f(px)},-60 L${f(px - 5)},-66 C${f(-rx * 0.55 + px * 0.5)},-58 ${f(-rx * 0.94)},-36 ${-rx - 3},-6 Z`, cid = uid("oc");
    o += `<clipPath id="${cid}"><path d="${cap}"/></clipPath><path d="${cap}" fill="${C.oHair}"/><g clip-path="url(#${cid})">` + [-0.8, -0.5, -0.2, 0.2, 0.5, 0.8].map((u, i) => strokeP(`M${f(px + u * 8)},-72 Q${f(u * rx * 0.8)},-84 ${f(u * rx * 1.08)},-30`, i % 2 ? 6 : 4, i % 2 ? C.oHairL : C.oHairS, `opacity="0.7"`)).join("") + `</g><path d="${cap}" fill="none" ${sk(iw)}/>`;
  } else o += beanie(fx, c, C, iw, false);
  return o;
}
// the beanie: knit rib band, crown, pompom (side = the profile, back = from behind)
function beanie(fx, c, C, iw, back, side) {
  let o = "";
  if (side) {
    o += `<path d="M76,-36 C84,-120 -40,-170 -102,-40 L-96,-10 Q-10,-42 76,-36 Z" fill="${C.beanie}" ${sk(iw)}/>`;
    o += `<path d="M78,-36 Q-10,-46 -98,-12 L-100,-52 Q-10,-86 80,-74 Z" fill="${C.beanieS}" ${sk(iw)}/>`;
    o += [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const x = 70 - i * 23; return strokeP(`M${x},${f(-40 + i * 3.6)} L${x - 2},${f(-74 + i * 3)}`, 3.5, "#24335e"); }).join("");
    o += [0, 1, 2].map((i) => strokeP(`M${f(40 - i * 40)},${f(-104 + i * 6)} l6,8 l6,-8`, 3, "#2e3f74")).join("");
    return o + pom(-34, -150, C, iw);
  }
  const sx = fx * 24, top = back ? -150 : -148;
  o += `<path d="M-100,-34 C-108,-150 ${f(sx - 30)},${top - 20} ${f(sx + 10)},${top} C${f(sx + 70)},${top - 10} 112,-120 100,-34 Q0,-56 -100,-34 Z" fill="${C.beanie}" ${sk(iw)}/>`;
  o += `<path d="M-102,-30 Q0,-54 102,-30 L100,-74 Q0,-98 -100,-74 Z" fill="${C.beanieS}" ${sk(iw)}/>`;
  for (let i = 0; i < 13; i++) { const u = -1 + i / 6, l = u * 100, xx = c >= -0.25 ? l * Math.abs(c) + fx * 30 * Math.sqrt(1 - u * u) : -l; if (Math.abs(xx) < 98) o += strokeP(`M${f(xx)},${f(-36 - 18 * (1 - u * u))} L${f(xx)},${f(-74 - 18 * (1 - u * u))}`, 3.5, "#24335e"); }
  o += [-1, 0, 1].map((i) => strokeP(`M${f(sx + i * 40 - 6)},${f(-112 - (1 - Math.abs(i)) * 10)} l6,8 l6,-8`, 3, "#2e3f74")).join("");
  return o + pom(f(sx + 6), top - 20, C, iw);
}
const pom = (x, y, C, iw) => { const pts = Array.from({ length: 9 }, (_, i) => [x + Math.cos(i / 9 * TAU) * 22, y + Math.sin(i / 9 * TAU) * 20]); return fluff(pts, 17, C.pom, C.pomS, iw, 7) + `<circle cx="${x}" cy="${y}" r="20" fill="${C.pom}"/>`; };

// ---------------------------------------------------------------- the Aufhocker's head (head mm)
function auHead(hy, r, C, iw, t) {
  const c = Math.cos(rad(hy)), s = Math.sin(rad(hy)), P = (lat, y, z) => [lat * c + z * s, y, z * c - lat * s];
  const blink = clamp(r.blink || 0), grin = clamp(r.grin ?? 1), wh = clamp(r.whisper || 0), sh = clamp(r.shriek || 0), lk = r.look || [0, 0];
  let o = "";
  // lank hair behind the head (sways)
  const hair = (front) => { let h = ""; for (let i = 0; i < 15; i++) { const u = -1 + i / 7, l = u * 70, base = P(l, -96 + Math.abs(u) * 30, -20 - 40 * (1 - Math.abs(u))); if ((base[2] > 0) !== front) continue;
    const hu = clamp(+r.hairUp || 0), sw = Math.sin(t * 1.3 + i * 0.7) * 10 + jit(i * 3.3, 6), L = (150 + 70 * hash(i * 1.7)) * (1 - 2.1 * hu), x0 = base[0], y0 = base[1] - 60 * hu, dx = x0 * 0.22 + sw;   // hairUp 0..1: the hair lifts from hanging to streaming up
    h += strokeP(`M${f(x0)},${f(y0)} C${f(x0 * 1.25)},${f(y0 + 50)} ${f(x0 * 1.3 + dx)},${f(y0 + L * 0.6)} ${f(x0 * 1.15 + dx * 1.6)},${f(y0 + L)}`, 7 + 3 * hash(i), i % 3 ? C.auHair : C.auHairS, `opacity="0.92"`); } return h; };
  o += hair(false);
  if (c >= -0.25 && Math.abs(s) > 0.82) {   // profile: the long skull, a deep socket, the grin cut back toward the ear
    const g = s > 0 ? 1 : -1; let p = "";
    const sk2 = [[-62, 60], [-80, -10], [-60, -96], [0, -122], [50, -96], [66, -40], [64, -14], [72, 8], [86, 34], [80, 44], [74, 52], [78, 60], [70, 70], [74, 80], [70 + sh * 6, 112 + sh * 34], [40, 118 + sh * 30], [0, 100], [-30, 90]];
    p += `<path d="${loop(sk2.map(([x, y]) => [x, y]))}" fill="${C.au}" ${sk(iw)}/>`;
    p += `<ellipse cx="44" cy="0" rx="22" ry="20" fill="${C.auD}" opacity="0.85"/><ellipse cx="16" cy="54" rx="26" ry="30" fill="${C.auS}" opacity="0.4"/>`;
    if (blink > 0.8) p += strokeP(`M34,4 Q46,10 58,2`, 3.5, C.auL); else p += `<ellipse cx="${f(52 + lk[0] * 3)}" cy="2" rx="9" ry="${f(8 * (1 - blink))}" fill="${C.auEye}"/><circle cx="${f(55 + lk[0] * 3)}" cy="2" r="3.2" fill="#3a3550"/>`;
    p += strokeP(`M64,-14 Q80,10 84,34`, 3, C.auS);
    if (sh > 0.05) p += `<path d="M76,58 Q40,50 20,40 Q30,${f(80 + sh * 40)} 72,${f(96 + sh * 30)} Z" fill="${C.auMouth}" ${sk(iw)}/>`;
    else if (wh > 0.05) p += `<path d="M76,62 Q44,58 18,${f(40 - grin * 6)} Q44,${f(66 + wh * 10)} 76,${f(66 + wh * 10)} Z" fill="${C.auMouth}"/>`;
    p += strokeP(`M76,62 Q44,58 ${f(16 - grin * 8)},${f(40 - grin * 8)}`, 4.5, C.auMouth) + strokeP(`M${f(16 - grin * 8)},${f(40 - grin * 8)} q-4,-8 0,-14`, 3, C.auS) + strokeP(`M72,52 Q46,46 24,30`, 3, C.auL, `opacity="0.6"`);
    p += `<path d="M-30,-6 L-62,-30 L-26,24 Z" fill="${C.au}" ${sk(iw)}/>`;
    p += `<path d="M-84,10 C-96,-120 40,-140 56,-80 Q20,-86 -10,-70 Q-50,-50 -60,20 Z" fill="${C.auHair}" ${sk(iw * 0.8)}/>`;
    for (let i = 0; i < 9; i++) { const x0 = -70 + i * 10, y0 = -70 + i * 6, sw = Math.sin(t * 1.3 + i * 0.7) * 10, L = 160 + 60 * hash(i * 1.7); p += strokeP(`M${x0},${y0} C${x0 - 20},${y0 + 60} ${x0 - 30 + sw},${y0 + L * 0.6} ${x0 - 26 + sw * 1.6},${y0 + L}`, 7, i % 3 ? C.auHair : C.auHairS, `opacity="0.92"`); }
    return g > 0 ? p : `<g transform="scale(-1,1)">${p}</g>`;
  }
  const back = c < -0.25;
  // ears: small, flat, pointed back
  [-1, 1].forEach((g) => { const e = P(g * 64, 10, -14); if (e[2] > -30 || back) o += `<path d="M${f(e[0])},-6 L${f(e[0] + g * 22 * Math.abs(c) - s * 18)},${f(-24)} L${f(e[0] + g * 4)},${f(30)} Z" fill="${C.au}" ${sk(iw)}/>`; });
  // the long narrow skull: a high bulb, hollow temples, a long jaw
  const jaw = P(0, 104, 40)[0];
  const hp = `M-66,-30 C-80,-130 80,-130 66,-30 C${f(62 - Math.max(0, s) * 20)},20 ${f(jaw + 36)},96 ${f(jaw)},${f(104 + sh * 30)} C${f(jaw - 36)},96 ${f(-62 - Math.min(0, s) * 20)},20 -66,-30 Z`;
  const id = uid("ah");
  o += `<clipPath id="${id}"><path d="${hp}"/></clipPath><path d="${hp}" fill="${C.au}"/><g clip-path="url(#${id})">`;
  o += `<ellipse cx="${f(-(r.lightSide ?? 1) * 70)}" cy="10" rx="40" ry="140" fill="${C.auS}" opacity="0.5"/>`;
  if (!back) {
    // hollow cheeks + temples
    [-1, 1].forEach((g) => { const e = P(g * 46, 40, 40); o += `<ellipse cx="${f(e[0])}" cy="44" rx="${f(18 * Math.abs(c) + 6)}" ry="26" fill="${C.auS}" opacity="0.45"/>`; });
    // deep-set eye sockets, small pale eyes
    [-1, 1].forEach((g) => { const e = P(g * 28, 0, 58); if (e[2] < -5) return; const w = 20 * (1 - 0.4 * Math.max(0, g * s));
      o += `<ellipse cx="${f(e[0])}" cy="2" rx="${f(w * 1.25)}" ry="21" fill="${C.auD}" opacity="0.85"/>`;
      if (blink > 0.8) o += strokeP(`M${f(e[0] - w * 0.7)},4 Q${f(e[0])},10 ${f(e[0] + w * 0.7)},4`, 3.5, C.auL);
      else { const ih = 9 * (1 - blink); o += `<ellipse cx="${f(e[0] + lk[0] * 4)}" cy="${f(3 + lk[1] * 3)}" rx="${f(w * 0.62)}" ry="${f(ih)}" fill="${C.auEye}"/><circle cx="${f(e[0] + lk[0] * 6)}" cy="${f(3 + lk[1] * 3)}" r="${f(Math.min(3.4, ih))}" fill="#3a3550"/>`; } });
    // a long thin nose ridge, two slits
    const nx = P(0, 0, 66)[0]; o += strokeP(`M${f(nx)},-8 Q${f(nx + s * 10)},20 ${f(nx + s * 6)},34`, 3.5, C.auS) + strokeP(`M${f(nx - 6)},38 l3,-3 M${f(nx + 6)},38 l-3,-3`, 3, C.auD);
    // the too-wide grin: a thin closed line from cheek to cheek, up at the corners; whisper parts it, shriek opens it
    const L = P(-50 - grin * 8, 0, 30), R = P(50 + grin * 8, 0, 30), mx = P(0, 0, 64)[0], my = 64, up = 10 + grin * 8;
    if (sh > 0.01) o += `<path d="M${f(L[0] + 14)},${my - 4} Q${f(mx)},${f(lerp(my + 12, my - 14, Math.min(1, sh * 3)))} ${f(R[0] - 14)},${my - 4} Q${f(mx + 6 * Math.min(1, sh * 3))},${f(my - 2 + sh * 78)} ${f(L[0] + 14)},${my - 4} Z" fill="${C.auMouth}" ${sk(iw)}/>`;
    else if (wh > 0.05) o += `<path d="M${f(L[0])},${f(my - up)} Q${f(mx)},${f(my + 10)} ${f(R[0])},${f(my - up)} Q${f(mx)},${f(my + 10 + wh * 16)} ${f(L[0])},${f(my - up)} Z" fill="${C.auMouth}"/>`;
    o += strokeP(`M${f(L[0])},${f(my - up)} Q${f(mx)},${f(my + 12)} ${f(R[0])},${f(my - up)}`, 4.5, C.auMouth);
    o += strokeP(`M${f(L[0] + 6)},${f(my - up - 8)} Q${f(mx)},${f(my - 2)} ${f(R[0] - 6)},${f(my - up - 8)}`, 3, C.auL, `opacity="0.7"`);
    [L, R].forEach((q, i) => { o += strokeP(`M${f(q[0])},${f(my - up)} q${i ? 6 : -6},-6 ${i ? 4 : -4},-14`, 3, C.auS); });
  } else {
    o += strokeP(`M0,-90 L0,90`, 4, C.auS, `opacity="0.5"`);
  }
  o += `</g><path d="${hp}" fill="none" ${sk(iw)}/>`;
  // lank hair over the crown and the forehead
  o += `<path d="M-70,-40 C-86,-136 86,-136 70,-40 Q56,-80 ${f(s * 30 + 20)},-92 Q${f(s * 30)},-70 ${f(s * 30 - 20)},-92 Q-56,-80 -70,-40 Z" fill="${C.auHair}" ${sk(iw * 0.8)}/>`;
  o += hair(true);
  return o;
}

// ---------------------------------------------------------------- the rig
const BODY = {
  lukas: { hipY: -912, hipW: 88, thigh: 425, shin: 410, ank: 80, spine: 470, shW: 174, up: 280, fo: 250, palm: 0.42, headUp: 174, headK: 1.27, upW: 114, legW: [140, 116, 104],
    sec: [[-170, 184, 150], [0, 168, 128], [150, 158, 118], [320, 182, 130], [430, 180, 116]] },
  oma: { hipY: -800, hipW: 90, thigh: 380, shin: 365, ank: 55, spine: 450, shW: 140, shSlope: 34, up: 265, fo: 235, palm: 0.4, headUp: 150, headK: 1.2, upW: 104, legW: [120, 92, 80],
    sec: [[-470, 262, 214], [-180, 222, 176], [0, 200, 156], [180, 184, 148], [340, 168, 134], [430, 128, 102]] },
};
const BOOT = [[-58, -118], [48, -118], [66, -34], [140, 6], [168, 48], [160, 80], [-72, 80], [-80, 26]];

function rigJoints(B, st, t) {
  const pose = st.pose ?? (st.step != null ? "walk" : "stand"), bend = clamp(st.bend || 0), run = pose === "run";
  const br = Math.sin((t / (2.6 - 1.2 * clamp(st.fear || st.strain || bend))) * TAU + (st.breath || 0));
  let ku = 1, hipY = B.hipY + bend * 230, lean = st.lean ?? (5 + bend * 30), ankL, ankR, poleL = [0, 0, 1], poleR = [0, 0, 1], hipZ = 0;
  const p = st.step ?? 0;
  if (pose === "walk" || run) {
    const stride = (run ? 520 : 270) * (1 - 0.45 * bend), lift = (run ? 170 : 70) * (1 - 0.4 * bend);
    const leg = (ph) => { const u = ((ph / TAU) % 1 + 1) % 1, st_ = u < 0.58; const v = st_ ? u / 0.58 : (u - 0.58) / 0.42; return st_ ? [stride * (0.5 - v), 0] : [stride * (-0.5 + v * v * (3 - 2 * v)), Math.sin(Math.PI * v) * lift]; };
    const a = leg(p), b = leg(p + Math.PI);
    ankL = [B.hipW + 8, -B.ank - a[1], a[0]]; ankR = [-B.hipW - 8, -B.ank - b[1], b[0]];
    hipY += (run ? 30 : 18 + 52 * bend + (st.dip || 0)) * (0.5 + 0.5 * Math.cos(2 * p)) + (run ? 40 : 0);   // the knees dip at every foot plant
    if (run) lean = st.lean ?? 16;
  } else if (pose === "crouch") { hipY = -430; lean = st.lean ?? 24; ankL = [150, -B.ank, 40]; ankR = [-140, -B.ank, -60]; hipZ = -120; }
  else if (pose === "kneel") { ku = st.kneelU == null ? 1 : clamp(st.kneelU);   // kneelU 0..1: a deep standing crouch (rear foot flat behind him) sinks to the rear knee in the snow
    hipY = lerp(-650, -480, ku) + (st.sink || 0) * 60; lean = st.lean ?? 30; ankL = [130, -B.ank, 300]; ankR = [-110, lerp(-B.ank, -40, ku), lerp(-250, -420, ku)]; poleR = [0, lerp(0.1, 1, ku), lerp(1, 0.6, ku)]; }
  else if (pose === "fall") { hipY = -470; lean = st.lean ?? 62; ankL = [120, -40, -380]; ankR = [-120, -40, -390]; poleL = poleR = [0, 1, 0.6]; hipZ = 40; }
  else { ankL = [B.hipW + 14, -B.ank, 10 + (st.wt || 0) * 30]; ankR = [-B.hipW - 14, -B.ank, -10]; hipY += 10; }
  if (st.footL) ankL = [ankL[0], ankL[1] - st.footL, ankL[2]];   // footL / footR (mm): the boot sits higher on screen = planted deeper into the scene (a step through a door)
  if (st.footR) ankR = [ankR[0], ankR[1] - st.footR, ankR[2]];
  const L = rad(lean), Tl = rad(st.tilt || 0), hip = [Math.sin(Tl) * 20, hipY, hipZ];
  const sp = (h) => [hip[0] + h * Math.sin(Tl), hip[1] - h * Math.cos(L) * Math.cos(Tl), hip[2] + h * Math.sin(L)];
  const up = [Math.sin(Tl) * 0, -Math.cos(L), Math.sin(L)], fwd = [0, Math.sin(L), Math.cos(L)];
  const shY = B.spine - 30, shrug = (st.shrug || 0) * 30 + br * 4;
  const shL = add(sp(shY), [B.shW, -shrug + (st.shDrop || 0) + (B.shSlope || 0), -10]), shR = add(sp(shY), [-B.shW, -shrug + (B.shSlope || 0), -10]);
  const neck = sp(B.spine + 20), lh = rad(lean * 0.45 + (st.nod || 0) - (run ? 10 : 0)), head = add(neck, [Math.sin(rad(st.headTilt || 0)) * B.headUp, -B.headUp * Math.cos(lh), B.headUp * Math.sin(lh)]);
  const hL = add(hip, [B.hipW, 0, 0]), hR = add(hip, [-B.hipW, 0, 0]);
  const kL = ik3(hL, ankL, B.thigh, B.shin, poleL), kR = ik3(hR, ankR, B.thigh, B.shin, poleR);
  const J = { hip, sp, up, fwd, shL, shR, neck, head, hL, hR, kL: kL.j, kR: kR.j, aL: kL.b, aR: kR.b, br, lean, pose, p, run, bend, ku };
  // wrists: swing by default, else st.wL / st.wR
  const sw = pose === "walk" || run ? Math.sin(p) * (run ? 260 : 120) * (1 - bend * 0.5) : 0;
  const defW = (g, sh) => add(sh, [g * (34 + bend * 20), B.up + B.fo - 40 - (run ? 200 : 0), g > 0 ? -sw + bend * 80 : sw + bend * 80]);
  const wt = (w, g, sh) => (typeof w === "function" ? w(J) : w) ?? defW(g, sh);
  const wL = wt(st.wL, 1, shL), wR = wt(st.wR, -1, shR);
  const eL = ik3(shL, wL, B.up, B.fo, st.elL ?? [0.5, 0.4, -1]), eR = ik3(shR, wR, B.up, B.fo, st.elR ?? [-0.5, 0.4, -1]);
  const eo = (o, e) => (o == null ? e : typeof o === "function" ? o(J) : o);   // st.elbowL / st.elbowR: pin an elbow (the arm then folds where the board wants it)
  Object.assign(J, { eL: eo(st.elbowL, eL.j), eR: eo(st.elbowR, eR.j), wL: eL.b, wR: eR.b });
  return J;
}

// the rider's joints, in the carrier's frame (O = his upper back). Limbs are placed joint by joint (no IK), so the arms
// always come OVER his shoulders and the legs always wrap round his waist.
function riderJoints(J, B, r, t) {
  const sec = B.sec, bb = sec[3][2], packed = r.packed ?? true, PK = packed ? 112 : 0;
  const upU = clamp(r.uprightU ?? (r.upright ? 1 : 0)), nrm = (v) => scl(v, 1 / (len(v) || 1));   // upright 0..1 (a ramp: the creature straightens from lying along his back to standing over it)
  const O = J.sp(400), up = upU >= 1 ? [0, -1, 0] : upU <= 0 ? J.up : nrm(add(scl(J.up, 1 - upU), scl([0, -1, 0], upU))), fwd = upU >= 1 ? [0, 0, 1] : upU <= 0 ? J.fwd : nrm(add(scl(J.fwd, 1 - upU), scl([0, 0, 1], upU))), lat = [1, 0, 0];
  const lift = clamp(r.lift || 0), wgt = clamp(r.weight ?? 0.5), lean = clamp(r.lean || 0), g = r.side ?? 1, grip = clamp(r.grip ?? 0.6);
  const F = (x, u, w) => add(add(add(O, scl(lat, x)), scl(up, u + lift * 520)), scl(fwd, w - lift * 300));
  const brC = Math.sin(t * 1.7 + 1) * 8, hun = wgt * 24;
  const arch = upU, pelvis = F(0, -150 - hun, -(bb + PK + 40)), mid = F(0, 20 - hun, -(bb + PK + 66 + hun + arch * 40)), chest = F(g * 10 * lean, 150 - hun + brC * 0.3, -(bb + 70 + PK * 0.45 + hun + arch * 90)), neck = F(g * (40 * lean + (r.dx || 0) * 0.5), 246 - hun + (r.rise || 0) * 0.55, lerp(-(bb * 0.55), 10, lean));
  const rise = r.rise || 0, hdx = r.dx || 0, headC = F(g * (lerp(-26, 152, lean) + hdx), lerp(372, 318, lean) + brC * 0.2 - hun + rise, lerp(-86, 64, lean));
  const sL = F(98, 170 - hun, -(bb + 56)), sR = F(-98, 170 - hun, -(bb + 56));
  const arms = r.arms ?? "chest", sl = clamp(r.slide ?? 1), gp = 1 - grip * 0.3;
  const AM = {   // [elbowL, wristL, elbowR, wristR] for side g = 1 (head over his left shoulder); mirrored for g = -1
    chest: [F(186, 150, 6), F(-36 * gp, 74, bb + 26), F(-186, 150, 6), F(42 * gp, 30, bb + 30)],
    shoulders: [F(236, 120, -110), F(172, lerp(110, 50, sl), lerp(-30, 120, sl)), F(-236, 120, -110), F(-172, lerp(110, 50, sl), lerp(-30, 120, sl))],
    reach: [F(190, 330, 220), F(150, 400, 560), F(-190, 330, 220), F(-150, 400, 560)],
    throat: [F(184, 150, 24), F(-60, 146, bb * 0.66), F(-186, 140, 6), F(44 * gp, 100, bb + 30)],
    neck: [F(206, 112, 10), F(-54, 112, bb + 20), F(-206, 112, 10), F(60, 96, bb + 26)],
    up: [F(270, 400, -220), F(340, 620, -300), F(-270, 400, -220), F(-340, 620, -300)],
  };
  const au2 = clamp(r.armsU || 0), A2 = r.armsTo ? AM[arms].map((q, i) => add(scl(q, 1 - au2), scl(AM[r.armsTo][i], au2))) : AM[arms];   // armsTo + armsU 0..1: the grip opens, the arms lift away
  const mir = (p) => { const q = sub(p, O), lx = dot(q, lat); return sub(p, scl(lat, 2 * lx)); };
  const [eL0, wL0, eR0, wR0] = g > 0 ? A2 : [mir(A2[2]), mir(A2[3]), mir(A2[0]), mir(A2[1])];
  const limb = (a, e, w, l1, l2) => { const m = scl(add(a, w), 0.5), q = ik3(a, w, l1, l2, sub(e, m)); return [q.j, q.b]; };
  const [eL, wL] = limb(sL, eL0, wL0, AUW.UA, AUW.FA), [eR, wR] = limb(sR, eR0, wR0, AUW.UA, AUW.FA);
  const hipL = F(84, -150 - hun, -(bb + PK + 40)), hipR = F(-84, -150 - hun, -(bb + PK + 40));
  const ou = clamp((lift - 0.1) / 0.3), mv = (a, b) => add(scl(a, 1 - ou), scl(b, ou));   // the legs let go gradually (no switch)
  // riding: knees out at his sides and up, ankles at his flanks, the long feet hooked round his belly toward the front
  const kL0 = mv(F(166, -170 - hun * 0.5, -130), F(170, -420, -300)), kR0 = mv(F(-166, -170 - hun * 0.5, -130), F(-170, -420, -300));
  const aL0 = mv(F(160, -330, bb * 0.5), F(150, -640, -200)), aR0 = mv(F(-160, -320, bb * 0.5), F(-150, -640, -200));
  const [kL, aLeg] = limb(hipL, kL0, aL0, AUW.TH, AUW.SH), [kR, aRg] = limb(hipR, kR0, aR0, AUW.TH, AUW.SH);
  const toeL = mv(F(40, -320, bb + 50), add(aLeg, scl(fwd, 170))), toeR = mv(F(-40, -310, bb + 50), add(aRg, scl(fwd, 170)));
  return { O, F, up, fwd, pelvis, mid, chest, neck, headC, sL, sR, eL, wL, eR, wR, hipL, hipR, kL, aLeg, kR, aRg, toeL, toeR, lift, fade: clamp(r.fade || 0) };
}

// draw the rider's parts as depth-sorted items
function riderItems(R, r, Pj, C, iw, t, yaw) {
  const items = [], S = (p) => Pj(p);
  const c = Math.cos(rad(yaw)), s = Math.sin(rad(yaw));
  const ext = (a, b) => Math.sqrt((a * c) ** 2 + (b * s) ** 2);
  // its torso: a thin hunched body. Sampled densely so the spine can be a scalloped ridge IN the outline (7 knobs)
  const chain = [add(R.pelvis, scl(R.up, -90)), R.pelvis, R.mid, R.chest, R.neck], wid = [[40, 34], [76, 60], [58, 54], [98, 76], [36, 32]], N = 48;
  const at = (u) => { const x = u * 4, i = Math.min(3, Math.floor(x)), v = x - i; return { q: add(scl(chain[i], 1 - v), scl(chain[i + 1], v)), w: [lerp(wid[i][0], wid[i + 1][0], v), lerp(wid[i][1], wid[i + 1][1], v)] }; };
  const smp = Array.from({ length: N + 1 }, (_, i) => at(i / N)), P2 = smp.map((m) => S(m.q));
  const L = [], Rr = [], backPts = [];
  let backSide = 0;
  smp.forEach((m, i) => { const a = P2[Math.max(0, i - 1)], b = P2[Math.min(N, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, e = ext(...m.w);
    const fb = S(add(m.q, scl(R.fwd, -100))), bx = fb[0] - P2[i][0], by = fb[1] - P2[i][1], bl = Math.hypot(bx, by) || 1, side = (bx * nx + by * ny) / bl; // > 0: +n is its back
    const u = i / N, knob = u > 0.27 && u < 0.92 ? Math.pow(Math.abs(Math.sin(((u - 0.27) / 0.65) * 7 * Math.PI)), 0.7) * 28 * Math.min(1, Math.abs(side) * 1.6) : 0;
    if (i === Math.round(N / 2)) backSide = side;
    const eb = e + knob; L.push([P2[i][0] - nx * (side < 0 ? eb : e), P2[i][1] - ny * (side < 0 ? eb : e)]); Rr.push([P2[i][0] + nx * (side > 0 ? eb : e), P2[i][1] + ny * (side > 0 ? eb : e)]); });
  const body = `M${pp(L[0])}${crv(L)} L${pp(Rr[N])}${crv([...Rr].reverse())} Z`;
  let tor = `<path d="${body}" fill="${C.au}" ${sk(iw)}/>`;
  const id = uid("ab"); tor += `<clipPath id="${id}"><path d="${body}"/></clipPath><g clip-path="url(#${id})">`;
  const front = backSide > 0 ? L : Rr, back = backSide > 0 ? Rr : L;
  tor += strokeP(smooth(front), 64, C.auS, `opacity="0.5"`);
  // 5 rib shadows: dark wedges across the flank below the shoulder blade, pointing forward and down
  for (let i = 0; i < 5; i++) { const u = 0.62 + i * 0.056, m = at(u), sd = s > 0 ? -1 : 1, lat = Math.abs(s) > 0.35 ? 0 : 1, gx = lat ? (c >= 0 ? 1 : -1) : sd;
    [lat ? -1 : 1, 1].slice(lat ? 0 : 1).forEach((g) => { const q0 = add(add(m.q, [g * gx * m.w[0] * 0.75, 0, 0]), scl(R.fwd, -m.w[1] * 0.6)), q1 = add(add(m.q, [g * gx * m.w[0] * 0.9, 34, 0]), scl(R.fwd, m.w[1] * 0.5)), a2 = S(q0), b2 = S(q1);
      tor += `<path d="M${pp(a2)} Q${f((a2[0] + b2[0]) / 2)},${f((a2[1] + b2[1]) / 2 + 16)} ${pp(b2)} L${f(b2[0])},${f(b2[1] - 13)} Q${f((a2[0] + b2[0]) / 2)},${f((a2[1] + b2[1]) / 2 + 2)} ${f(a2[0])},${f(a2[1] - 6)} Z" fill="${C.auD}" opacity="0.42"/>`; }); }
  // back view: the spine as one knobbly ridge (scalloped shade line + a pale crest), shoulder blades
  if (c < -0.3) { const sp = smp.filter((_, i) => i > 2 && i < N - 3).map((m) => S(add(m.q, scl(R.fwd, -m.w[1])))); let d = `M${pp(sp[0])}`;
    for (let i = 1; i < sp.length; i++) { const a2 = sp[i - 1], b2 = sp[i], nx2 = -(b2[1] - a2[1]), ny2 = b2[0] - a2[0], dl = Math.hypot(nx2, ny2) || 1; d += ` Q${f((a2[0] + b2[0]) / 2 + nx2 / dl * 12)},${f((a2[1] + b2[1]) / 2 + ny2 / dl * 12)} ${pp(b2)}`; }
    tor += `<path d="${d}" stroke="${C.auS}" stroke-width="${f(9 + iw)}" fill="none" stroke-linecap="round"/>` + strokeP(smooth(sp.map((q) => [q[0] - 7, q[1]])), 5, C.auL, `opacity="0.8"`);
    [-1, 1].forEach((g) => { const a2 = S(add(R.chest, [g * 50, -10, -60])), b2 = S(add(R.chest, [g * 104, 40, -40])), c2 = S(add(R.chest, [g * 40, 90, -50])); tor += `<path d="M${pp(a2)} Q${pp(b2)} ${pp(c2)}" stroke="${C.auS}" stroke-width="7" fill="none" opacity="0.6"/>`; }); }
  tor += `</g>`;
  if (r.handsOnly !== 2 && r.handsOnly !== 3) items.push({ d: S(R.chest)[2] + 1, svg: tor, rider: 1 });
  // arms: one bony tapered limb shoulder -> elbow -> wrist, then the simple attachedArm hand (hand only)
  [[R.sL, R.eL, R.wL, 1], [R.sR, R.eR, R.wR, -1]].forEach(([sh, el, wr, g]) => {
    const gx = sh[0] >= R.O[0] ? 1 : -1, a = S(sh), e = S(el), w = S(wr), lb = r.handsOnly === 2 ? { fill: "", ink: "" } : r.handsOnly === 3 ? bonyLimb([S(R.F(gx * 40, r.armUp ?? 190, -40)), S(R.F(gx * 215, 70, 0)), w], [52, 44, 34], C.au, C.auS, iw) : r.handsOnly ? bonyLimb([[lerp(e[0], w[0], 0.55), lerp(e[1], w[1], 0.55)], [lerp(e[0], w[0], 0.78), lerp(e[1], w[1], 0.78)], w], [38, 35, 33], C.au, C.auS, iw) : bonyLimb([a, e, w], AUW.arm, C.au, C.auS, iw);
    const pose = "palm";
    const hand = foreArm(e, w, { scale: 0.5, sleeve: C.au, skin: C.au, pose, sq: 0.6, bare: 1, handOnly: 1, mirror: (g > 0) !== (s >= 0) });
    items.push({ d: (a[2] + e[2] + w[2]) / 3 + 1, svg: lb.fill + lb.ink + hand, rider: 1 });
    // handsOnly 3 (the grey hands on his chest): the wrist + forearm from his shoulder tip to the hand is drawn again OVER his sleeves, so the hand is never cut off from its arm
    if (r.handsOnly === 3) { const p0 = S(R.F(gx * 40, r.armUp ?? 190, -40)), p1 = S(R.F(gx * 215, 70, 0)), q0 = [lerp(p0[0], p1[0], 0.8), lerp(p0[1], p1[1], 0.8)], fr = bonyLimb([q0, p1, w], [45.6, 44, 34], C.au, C.auS, iw);
      items.push({ d: 5e3, svg: fr.fill + fr.ink + hand, rider: 1 }); }
  });
  // legs folded round his waist: one bony limb hip -> knee -> ankle, the long foot hooked forward round his belly
  const dsv = clamp(r.dissolve || 0);
  if (dsv > 0) { let fl = ""; const chn = [R.pelvis, R.mid, R.chest, R.neck, R.headC];   // snow flecks born along the whole body (low first), drifting up and away as it goes
    for (let i = 0; i < 120; i++) { const u = hash(i * 1.3), v = hash(i * 2.7) * 2 - 1, x4 = u * 4, k = Math.min(3, Math.floor(x4)), w4 = x4 - k, q0 = add(scl(chn[k], 1 - w4), scl(chn[k + 1], w4)), q = S(add(q0, [v * 150 * (1 - 0.4 * u), 0, 0]));
      const ph = clamp((dsv - (hash(i * 2.1) * 0.35 + u * 0.15)) / 0.5), vis = ph > 0 && ph < 1 ? Math.sin(Math.PI * Math.pow(ph, 0.6)) : 0;
      fl += `<circle cx="${f(q[0] + jit(i, 30) + ph * (120 + 160 * hash(i * 4.4)))}" cy="${f(q[1] - ph * (260 + 220 * hash(i * 6.1)) + Math.sin(t * 3 + i) * 10)}" r="${f(5 + 8 * hash(i * 5.1))}" fill="${C.auL}" opacity="${op(0.95 * vis)}"/>`; }
    items.push({ d: S(R.pelvis)[2], svg: fl, rider: 1, nofade: 1 }); }
  if (r.handsOnly !== 2 && r.handsOnly !== 3 && dsv < 0.45) [[R.hipL, R.kL, R.aLeg, R.toeL, 1], [R.hipR, R.kR, R.aRg, R.toeR, -1]].forEach(([hp, kn, an, to, g]) => {
    const a = S(hp), k = S(kn), b = S(an), tt = S(to), lb = bonyLimb([a, k, b], AUW.leg, C.au, C.auS, iw);
    const curl = (tt[0] - b[0]) * (k[1] - b[1]) - (tt[1] - b[1]) * (k[0] - b[0]) > 0 ? -1 : 1, lg = lb.fill + lb.ink + auFoot(b, tt, C.au, C.auS, iw, curl);
    items.push({ d: (a[2] + k[2] + b[2]) / 3, svg: dsv > 0 ? `<g opacity="${op(1 - dsv / 0.45)}">${lg}</g>` : lg, rider: 1 });
  });
  // the neck (attachedNeck) + the head, 1.3x a human head. r.headFront: it is drawn over everything (on top of his hat)
  const hc = S(R.headC), nk = S(R.neck), hy = yaw + (r.face || 0), tilt = (r.tilt ?? 0) + (r.lean || 0) * (r.side ?? 1) * -8, hs = r.headS ?? AUW.head;
  const neck = attachedNeck({ base: { x: nk[0], y: nk[1] }, head: { x: hc[0], y: hc[1] }, rot: tilt, scale: 1, jaw: 70 * hs, wTop: 30, wBot: 40, skin: C.au, skinS: C.auS, lw: iw });
  // headFront (its head up over his hat): a long bony neck drawn over his hat, from the top of its hump behind his head,
  // arching over the back of his head into its jaw, so the head always reads as growing out of its body
  let neckF = neck;
  if (r.headFront) { const nb = S(add(add(R.chest, scl(R.fwd, -70)), scl(R.up, 40))), nm = S(add(add(R.neck, scl(R.fwd, -60)), scl(R.up, 60))), nt = [hc[0] - (hc[0] - nm[0]) * 0.25, hc[1] + 70 * hs * 0.6];
    const lb = bonyLimb([nb, nm, nt], [70, 58, 48], C.au, C.auS, iw); neckF = lb.fill + lb.ink;
    for (let i = 1; i < 5; i++) { const u = i / 5, a = u < 0.5 ? nb : nm, b = u < 0.5 ? nm : nt, v = u < 0.5 ? u * 2 : (u - 0.5) * 2, q = [lerp(a[0], b[0], v), lerp(a[1], b[1], v)];
      neckF += `<path d="M${f(q[0] - 26)},${f(q[1] + 6)} Q${f(q[0])},${f(q[1] - 10)} ${f(q[0] + 26)},${f(q[1] + 6)}" stroke="${C.auS}" stroke-width="${f(4 + iw * 0.5)}" fill="none" opacity="0.55"/>`; } }
  const torD = items[0].d; if (!r.noHead) items.push({ d: r.headFront ? 1e6 : Math.max(hc[2] + 3, torD + 0.5), svg: neckF + `<g transform="translate(${f(hc[0])},${f(hc[1])}) rotate(${f(tilt)}) scale(${f(hs)})">${auHead(hy, { ...r, lightSide: r.lightSide ?? 1 }, C, iw / hs, t)}</g>`, rider: 1, head: 1 });
  return { items, head: hc };
}

// a person (Lukas or Oma) + optional rider -> depth-sorted svg
function person(kind, st, t) {
  const B = BODY[kind], k = st.k ?? 4, x = st.x ?? 540, y = st.y ?? 1700, yaw = st.yaw ?? 0, iw = st.iw ?? inkW(k), u = st.night ?? 0;
  const C = T(A, u, st.tint);
  const J = rigJoints(B, st, t), Pj = proj(yaw), S = (p) => Pj(p);
  const c = Math.cos(rad(yaw)), s = Math.sin(rad(yaw)), ext = (a, b) => Math.sqrt((a * c) ** 2 + (b * s) ** 2);
  const items = [], oma = kind === "oma";
  const cloth = oma ? C.card : C.parka, clothS = oma ? C.cardS : C.parkaS;
  // legs (always under the coat / skirt): jeans + boots, or stockings + slippers
  const legCol = oma ? C.stock : C.jeans, legS = oma ? C.stock : C.jeansS;
  const legSvg = (h, kn, an, g) => {
    const a = S(h), kk = S(kn), b = S(an), th = seg(a, kk, B.legW[0], B.legW[1], legCol, iw, [1, 1]), sh = seg(kk, b, B.legW[1], B.legW[2], legCol, iw, [0, 1]);
    let o = th.ink + sh.ink + th.fill + sh.fill;
    if (!oma) o += strokeP(`M${f(kk[0] - 30)},${f(kk[1] - 12)} q20,14 46,4 M${f(kk[0] - 22)},${f(kk[1] + 10)} q16,8 36,0`, 4, legS, `opacity="0.8"`) + strokeP(`M${f(a[0])},${f(a[1])} L${pp(kk)} L${pp(b)}`, 3, "#e0b04a", `opacity="${c < -0.2 ? 0 : 0.35}" stroke-dasharray="8 10"`);
    // boot or slipper: profile or front shape
    const fl = an[1] > -B.ank - 10 - ((g > 0 ? st.footL : st.footR) || 0), side = Math.abs(s) > 0.45, gs = s >= 0 ? 1 : -1, footRot = J.pose === "kneel" && g < 0 ? 60 * J.ku : J.pose === "fall" ? 70 : 0;
    const bc = oma ? C.slip : C.boot, bs = oma ? C.slip : C.bootS, kb = oma ? 0.62 : 0.8;
    let bt;
    if (side) { const pts = BOOT.map(([z, yy]) => [z * gs * kb, yy * kb]); bt = `<g transform="translate(${f(b[0])},${f(b[1] + (oma ? 30 : 0))}) rotate(${f(gs * footRot)})"><path d="${loop(oma ? [[-60 * gs, 10], [60 * gs, -12], [130 * gs, 10], [140 * gs, 44], [-64 * gs, 44]] : pts)}" fill="${bc}" ${sk(iw)}/>` + (oma ? `<path d="M${f(10 * gs)},-6 Q${f(70 * gs)},-14 ${f(120 * gs)},10" stroke="${C.fur}" stroke-width="16" fill="none" stroke-linecap="round"/>` : `<path d="M${f(-72 * gs)},60 L${f(162 * gs)},60 L${f(158 * gs)},80 L${f(-72 * gs)},80 Z" fill="${C.sole}"/><path d="M${f(-58 * gs)},-100 L${f(48 * gs)},-100" stroke="${bs}" stroke-width="10"/>` + strokeP(`M${f(60 * gs)},-10 Q${f(110 * gs)},10 ${f(150 * gs)},50`, 10, C.snow, `opacity="0.85"`)) + `</g>`; }
    else bt = `<g transform="translate(${f(b[0])},${f(b[1])}) scale(${kb})"><path d="M-58,-118 L58,-118 L66,40 Q70,82 0,84 Q-70,82 -66,40 Z" fill="${bc}" ${sk(iw)}/>` + (oma ? "" : `<path d="M-68,62 Q0,72 68,62 L66,84 Q0,92 -66,84 Z" fill="${C.sole}"/>` + strokeP(`M-50,40 Q0,30 50,40`, 9, C.snow, `opacity="0.8"`)) + `</g>`;
    o += bt;
    if (fl && J.pose !== "kneel" && J.pose !== "fall") o = `<ellipse cx="${f(b[0])}" cy="${f(b[1] + 84)}" rx="${f(side ? 150 : 100)}" ry="22" fill="#141a44" opacity="0.35"/>` + o;
    return o;
  };
  const legs = [[J.hL, J.kL, J.aL, 1], [J.hR, J.kR, J.aR, -1]].map(([h, kn, an, g]) => ({ d: -1e4 + S(kn)[2], svg: legSvg(h, kn, an, g) }));
  items.push(...legs);
  // the torso: cross-sections along the spine, edges offset across the screen spine
  const secs = B.sec.map(([h, a, b]) => { const cc = S(J.sp(h)); return { h, cc, e: ext(a * (1 + (h > 300 ? 0.012 * J.br : 0)), b) }; });
  const h0 = S(J.sp(0)), h1 = S(J.sp(B.spine)), dx = h1[0] - h0[0], dy = h1[1] - h0[1], dl = Math.hypot(dx, dy) || 1, nx = -dy / dl, ny = dx / dl;
  const Lft = secs.map((q) => [q.cc[0] - nx * q.e, q.cc[1] - ny * q.e]), Rgt = secs.map((q) => [q.cc[0] + nx * q.e, q.cc[1] + ny * q.e]);
  const nk = S(J.sp(B.spine + 30)), ne = ext(70, 60);
  const top = oma ? [[nk[0] - nx * ne, nk[1] - ny * ne + 6], [nk[0] + nx * ne, nk[1] + ny * ne + 6]] : [[nk[0] - nx * ne * 1.9, nk[1] - ny * ne * 1.9 + 30], [nk[0] - nx * ne, nk[1] - ny * ne], [nk[0] + nx * ne, nk[1] + ny * ne], [nk[0] + nx * ne * 1.9, nk[1] + ny * ne * 1.9 + 30]];
  const outline = [...Lft, ...top, ...Rgt.slice().reverse()];
  const hem = Lft[0], hemR = Rgt[0], hemMid = [(hem[0] + hemR[0]) / 2, (hem[1] + hemR[1]) / 2 + 22];
  const torsoD = `M${pp(hem)}${crv(outline)} Q${f(hemMid[0] + (hemR[0] - hem[0]) * 0.25)},${f(hemMid[1])} ${pp(hemMid)} Q${f(hemMid[0] - (hemR[0] - hem[0]) * 0.25)},${f(hemMid[1])} ${pp(hem)} Z`;
  const tid = uid("at"), ls = st.light ?? 1;
  let dentSvg = "";
  let tor = `<path d="${torsoD}" fill="${cloth}" ${sk(iw)}/><clipPath id="${tid}"><path d="${torsoD}"/></clipPath><g clip-path="url(#${tid})">`;
  tor += strokeP(smooth(ls > 0 ? Lft : Rgt), 110, clothS, `opacity="0.55"`) + strokeP(smooth(ls > 0 ? Rgt : Lft), 26, oma ? "#b0465c" : C.parkaL, `opacity="0.6"`);
  const surf = (lat, h, zk = 1) => { const sec = B.sec.reduce((a, b2) => (Math.abs(b2[0] - h) < Math.abs(a[0] - h) ? b2 : a)); const z = sec[2] * Math.sqrt(Math.max(0, 1 - (lat / sec[1]) ** 2)) * zk; return S(add(J.sp(h), add([lat, 0, 0], scl(J.fwd, z)))); };
  if (!oma) {
    // front: zip + placket, flap pockets, drawstring; back: yoke seam; folds at the waist
    if (c > -0.2) { const zp = [480, 300, 100, -160].map((h) => surf(0, h)); if (zp[1][2] > 0) tor += strokeP(smooth(zp.map((q) => [q[0], q[1]])), 14, C.parkaS) + strokeP(smooth(zp.map((q) => [q[0], q[1]])), 4, "#c9c2a8", `stroke-dasharray="5 5"`);
      [-1, 1].forEach((g) => { const a = surf(g * 70, 60), b = surf(g * 150, 60), a2 = surf(g * 70, -60), b2 = surf(g * 150, -60); if (a[2] > 0 && b[2] > -20) tor += `<path d="M${pp(a)} L${pp(b)} L${pp(b2)} L${pp(a2)} Z" fill="${C.parkaS}" opacity="0.5"/><path d="M${pp(a)} L${pp(b)} L${f(b[0])},${f(b[1] + 34)} L${f(a[0])},${f(a[1] + 34)} Z" fill="${C.parka}" ${sk(iw * 0.8)}/>`; }); }
    const ds = [-150, -80, 0, 80, 150].map((l) => surf(l, 160)).filter((q) => q[2] > -30); if (ds.length > 1) tor += strokeP(smooth(ds.map((q) => [q[0], q[1]])), 5, C.parkaS);
    tor += strokeP(`M${pp(Lft[1])} q30,-20 60,-6 M${pp(Rgt[1])} q-30,-24 -64,-8`, 5, C.parkaS, `opacity="0.7"`);
    if (c < -0.2) { const ya = [-170, -90, 0, 90, 170].map((l) => surf(l, 420, -1)); tor += strokeP(smooth(ya.map((q) => [q[0], q[1]])), 5, C.parkaS); }
    // the dents: two hand-shaped hollows pressed into the parka shoulders (four short finger troughs + palm)
    if ((st.dents || 0) > 0) [-1, 1].forEach((g) => { const q = surf(g * 112, 380, c < 0 ? -0.75 : 0.75), dd = st.dents, sz = st.dentS ?? 1.55, rot = g * -10;
      // the creature's own hand pressed IN: palm + 3 long lobes + a thumb, fingers pointing DOWN the back from the shoulder top.
      // Inside 20 % darker than the coat, a dark line on the wall nearest the lamp (up-left), a pale line on the far rim, creases pulling in
      const hand = `M-34,-30 Q-40,-62 -20,-64 L22,-64 Q42,-60 36,-28 L40,30 Q44,78 32,82 Q22,84 20,44 L16,96 Q14,112 2,110 Q-8,108 -8,94 L-10,92 Q-12,108 -24,104 Q-34,100 -30,84 L-32,40 Q-46,40 -54,10 Q-58,-6 -46,-8 Z`;
      const hid = uid("dh");
      dentSvg += `<g transform="translate(${f(q[0])},${f(q[1])}) rotate(${rot}) scale(${f(sz * (g < 0 ? -1 : 1))},${f(sz)})" opacity="${op(dd)}">` +
        [-1, 0, 1, 2].map((i) => strokeP(`M${-60 + i * 40},${-90 + Math.abs(i - 0.5) * 6} q${f(10 - i * 6)},20 ${f(14 - i * 8)},${f(36 + i * 2)}`, 3, C.parkaS, `opacity="0.8"`)).join("") +
        `<path d="${hand}" fill="${C.parkaL}" opacity="0.9" transform="translate(4,5) scale(1.06)"/><clipPath id="${hid}"><path d="${hand}"/></clipPath><path d="${hand}" fill="${C.parkaS}"/><g clip-path="url(#${hid})"><path d="${hand}" fill="none" stroke="#1d3a2c" stroke-width="10" transform="translate(4,6)"/></g>` +
        [[-24, -70], [0, -72], [22, -70]].map(([x, y]) => `<circle cx="${x}" cy="${y - 6}" r="${f(5 + hash(x + g) * 3)}" fill="${C.snow}"/>`).join("") + `</g>`; });  } else {
    // Oma: a dark skirt below the cardigan hem, cardigan placket + buttons, blouse collar, the apron (blue, white dots)
    { const q = S(J.sp(-50)), ux = dx / dl, uy = dy / dl; tor += `<path d="M${f(q[0] - nx * 900)},${f(q[1] - ny * 900)} L${f(q[0] + nx * 900)},${f(q[1] + ny * 900)} L${f(q[0] + nx * 900 - ux * 1500)},${f(q[1] + ny * 900 - uy * 1500)} L${f(q[0] - nx * 900 - ux * 1500)},${f(q[1] - ny * 900 - uy * 1500)} Z" fill="${C.skirt}"/>` + strokeP(`M${f(q[0] - nx * 900)},${f(q[1] - ny * 900)} L${f(q[0] + nx * 900)},${f(q[1] + ny * 900)}`, iw * 1.5, INK) + strokeP(`M${f(q[0] - nx * 900 + ux * 14)},${f(q[1] - ny * 900 + uy * 14)} L${f(q[0] + nx * 900 + ux * 14)},${f(q[1] + ny * 900 + uy * 14)}`, 18, C.cardS); }
    if (c > -0.2) { const zp = [430, 200, 0].map((h) => surf(0, h)); tor += strokeP(smooth(zp.map((q) => [q[0], q[1]])), 6, C.cardS) + zp.concat([surf(0, 320), surf(0, 100)]).map((q) => `<circle cx="${f(q[0] + 10)}" cy="${f(q[1])}" r="9" fill="#e8dcc0" ${sk(iw * 0.6)}/>`).join("");
      const ap = [[-150, 120], [150, 120], [190, -470], [-190, -470]].map(([l, h]) => surf(l * 0.9, h)); if (ap[0][2] > -40) { tor += `<path d="M${pp(ap[0])} L${pp(ap[1])} L${pp(ap[2])} L${pp(ap[3])} Z" fill="${C.apron}" ${sk(iw)}/>`; for (let i = 0; i < 30; i++) { const l = jit(i * 2.3, 150), h = lerp(110, -440, hash(i * 3.1)); const q = surf(l, h); tor += `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="6" fill="${C.dot}" opacity="0.85"/>`; } tor += strokeP(smooth([surf(-200, 140), surf(0, 135), surf(200, 140)].map((q) => [q[0], q[1]])), 14, C.apronS); } }
    tor += strokeP(`M${pp(Lft[1])} q20,30 10,80 M${pp(Rgt[1])} q-20,30 -10,80`, 5, C.skirtS, `opacity="0.4"`);
  }
  tor += `</g>`;
  // the backpack straps on the chest (drawn with the torso, only where the chest faces us)
  if (!oma && (st.pack ?? "on") === "on" && c > -0.15) [-1, 1].forEach((g) => { const pts = [surf(g * 110, 500, 0.3), surf(g * 116, 430), surf(g * 124, 300), surf(g * 140, 200)]; if (pts[2][2] > 0) tor += strokeP(smooth(pts.map((q) => [q[0], q[1]])), 30 + iw, INK) + strokeP(smooth(pts.map((q) => [q[0], q[1]])), 30, C.strap); });
  // the scarf end hanging down the front (Lukas)
  if (!oma && c > -0.3) { const sw = Math.sin(t * 1.6) * 8, a = surf(-40, 500, 1.15), b = surf(-56, 320, 1.25), e = surf(-50, 200, 1.3); if (a[2] > 0) tor += `<path d="M${f(a[0] - 34)},${f(a[1])} L${f(a[0] + 34)},${f(a[1])} L${f(e[0] + 30 + sw)},${f(e[1])} L${f(e[0] - 30 + sw)},${f(e[1])} Z" fill="${C.scarf}" ${sk(iw)}/>` + [0.35, 0.6].map((u) => strokeP(`M${f(lerp(a[0], e[0], u) - 32 + sw * u)},${f(lerp(a[1], e[1], u))} l64,0`, 12, C.scarfB)).join("") + [-20, -6, 8, 22].map((d2) => strokeP(`M${f(e[0] + d2 + sw)},${f(e[1])} l${f(sw * 0.3)},22`, 5, C.scarf)).join(""); }
  items.push({ d: 0, svg: tor });
  // the hood, down, on the back of the neck: a padded roll with a fur rim (Lukas)
  if (!oma) {
    const hc = S(add(J.sp(470), scl(J.fwd, -110))), he = ext(150, 70), hd = c < -0.2 ? 1 : c > 0.2 ? -1 : 0;
    const bot = S(add(J.sp(300), scl(J.fwd, -150)));
    let hood = `<path d="M${f(hc[0] - he)},${f(hc[1] - 20)} Q${f(hc[0] - he * 1.05)},${f((hc[1] + bot[1]) / 2 + 20)} ${pp(bot)} Q${f(hc[0] + he * 1.05)},${f((hc[1] + bot[1]) / 2 + 20)} ${f(hc[0] + he)},${f(hc[1] - 20)} Z" fill="${C.parka}" ${sk(iw)}/>` + (hd > 0 ? strokeP(`M${f(hc[0] - he * 0.7)},${f(hc[1] + 10)} Q${f(hc[0])},${f(bot[1] - 40)} ${f(hc[0] + he * 0.7)},${f(hc[1] + 10)}`, 5, C.parkaS) : "");
    const lift = clamp(st.hoodLift || 0), rim = [];
    for (let i = 0; i <= 14; i++) { const a = rad(-105 + i * 15), q = S(add(add(J.sp(530), [Math.sin(a) * 118, -Math.cos(a) * -10 - 10, 0]), scl(J.fwd, -Math.cos(a) * 82 - 10))); rim.push([q[0], q[1] - lift * 18 * Math.sin(t * 9 + i)]); }
    hood += fluff(rim, 30 + lift * 6, C.fur, C.furS, iw, 3);
    items.push({ d: (c < -0.2 ? 90 : c > 0.2 ? -90 : 0.5) * Math.abs(c) + 0.5, svg: hood });
    if (dentSvg) items.push({ d: (c < -0.2 ? 90 : c > 0.2 ? -90 : 0.5) * Math.abs(c) + 0.9, svg: dentSvg }); dentSvg = "";
  }
  // the backpack: a rounded box on his back, a front pocket, a reflector strip, a little star charm on the zip
  if (!oma && (st.pack ?? "on") === "on") {
    const bb = B.sec[3][2], corner = (l, h, z) => S(add(add(J.sp(h), [l, 0, 0]), scl(J.fwd, -bb - z)));
    const Bf = [corner(-146, 440, 112), corner(146, 440, 112), corner(146, 60, 112), corner(-146, 60, 112)], Bb = [corner(-150, 460, 0), corner(150, 460, 0), corner(150, 60, 0), corner(-150, 60, 0)];
    const face = (q, col) => `<path d="M${q.map(pp).join(" L")} Z" fill="${col}" ${sk(iw)} stroke-linejoin="round"/>`;
    let pk = "";
    const sideL = [Bb[0], Bf[0], Bf[3], Bb[3]], sideR = [Bb[1], Bf[1], Bf[2], Bb[2]], topF = [Bb[0], Bb[1], Bf[1], Bf[0]];
    const sides = [[sideL, -1], [sideR, 1]].filter(([q]) => (q[0][2] + q[1][2]) / 2 < 9e9).sort((a, b) => (a[0][1][2] + a[0][2][2]) - (b[0][1][2] + b[0][2][2]));
    pk += face(topF, C.packL);
    sides.forEach(([q]) => { pk += face(q, C.packS); });
    if (c < 0.05) { pk += face(Bf, C.pack); const m = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], q = [m(Bf[0], Bf[3], 0.42), m(Bf[1], Bf[2], 0.42), m(Bf[1], Bf[2], 0.92), m(Bf[0], Bf[3], 0.92)].map((p2, i) => i < 2 ? p2 : p2);
      const qq = [m(q[0], q[1], 0.12), m(q[0], q[1], 0.88), m(q[3], q[2], 0.88), m(q[3], q[2], 0.12)]; pk += `<path d="M${qq.map(pp).join(" L")} Z" fill="${C.packS}" ${sk(iw)}/>` + strokeP(`M${pp(m(qq[0], qq[1], 0.05))} L${pp(m(qq[0], qq[1], 0.95))}`, 5, "#6a4a1a", `stroke-dasharray="6 4"`);
      const r1 = m(Bf[0], Bf[3], 0.25), r2 = m(Bf[1], Bf[2], 0.25); pk += strokeP(`M${pp(r1)} L${pp(r2)}`, 18, C.refl, `opacity="0.9"`);
      const zp = m(qq[0], qq[1], 0.8), sw = Math.sin(t * 2.2) * 6; pk += strokeP(`M${pp(zp)} l${f(sw * 0.3)},34`, 3, "#5a5050") + `<path d="M${f(zp[0] + sw * 0.4)},${f(zp[1] + 34)} l7,14 l15,2 l-11,10 l3,15 l-14,-8 l-14,8 l3,-15 l-11,-10 l15,-2 Z" fill="#e8423a" ${sk(iw * 0.6)}/>`; }
    items.push({ d: -(bb + 56) * c + 0.8, svg: pk });
  }
  // arms
  const sleeve = cloth, armSvg = (sh, el, wr, g, pose, bar, ff) => {
    const a0 = S(sh), a = [a0[0], a0[1] + B.upW * 0.34, a0[2]], e = S(el), w = S(wr), up = seg(a, e, B.upW, B.upW * 0.86, sleeve, iw, [0, 0]);
    const fa = foreArm(e, w, { scale: B.palm, sleeve, skin: C.skin === undefined ? A.skin : (oma ? C.oSkin : C.skin), pose, bar, noHand: g > 0 ? st.noHandL : st.noHandR, mirror: (g > 0) !== (s >= 0 ? c >= 0 : c < 0) });
    const ec = `<circle cx="${f(e[0])}" cy="${f(e[1])}" r="${f(B.upW * 0.43 + iw / 2)}" fill="${INK}"/>`, ef = `<circle cx="${f(e[0])}" cy="${f(e[1])}" r="${f(B.upW * 0.43)}" fill="${sleeve}"/>`;
    const dx2 = w[0] - e[0], dy2 = w[1] - e[1], dd = Math.hypot(dx2, dy2) || 1, cr = strokeP(`M${f(e[0] - dy2 / dd * 20 + dx2 / dd * 6)},${f(e[1] + dx2 / dd * 20 + dy2 / dd * 6)} q${f(dx2 / dd * 18)},${f(dy2 / dd * 18)} ${f(-dy2 / dd * 26)},${f(dx2 / dd * 26)}`, 4, clothS, `opacity="0.8"`);
    const cap = [`<circle cx="${f(a[0])}" cy="${f(a[1])}" r="${f(B.upW * 0.5 + iw / 2)}" fill="${INK}"/>`, `<circle cx="${f(a[0])}" cy="${f(a[1])}" r="${f(B.upW * 0.5)}" fill="${sleeve}"/>`];   // a round shoulder the width of the sleeve (no puff, no plank corner)
    // the elbow's outer arc (ink on the outside of the bend only; a straight arm gets none)
    const rr = B.upW * 0.43, ua = [(e[0] - a[0]), (e[1] - a[1])], ul = Math.hypot(ua[0], ua[1]) || 1, ob = [ua[0] / ul - dx2 / dd, ua[1] / ul - dy2 / dd], obl = Math.hypot(ob[0], ob[1]), od = obl > 1e-3 ? [ob[0] / obl, ob[1] / obl] : [0, 1];
    const p1 = [e[0] - od[1] * rr, e[1] + od[0] * rr], p2 = [e[0] + od[1] * rr, e[1] - od[0] * rr], mid2 = [e[0] + od[0] * rr, e[1] + od[1] * rr];
    const elbowArc = `<path d="M${pp(p1)} A${f(rr)},${f(rr)} 0 0 ${(p1[0] - e[0]) * (mid2[1] - e[1]) - (p1[1] - e[1]) * (mid2[0] - e[0]) > 0 ? 1 : 0} ${pp(p2)}" fill="none" ${sk(iw)} opacity="${op(obl * 1.6)}"/>`;
    const shade = strokeP(`M${f(a[0])},${f(a[1])} L${f((a[0] + e[0]) / 2)},${f((a[1] + e[1]) / 2)}`, B.upW * 0.25, clothS, `opacity="0.35"`);
    // ff (st.foreFrontL / R): the forearm + cuff + hand drawn OVER the upper arm (the elbow stays round on top), so a folded arm shows its cuff
    return { d: (a[2] + e[2] + w[2]) / 3 + 1, svg: ff ? cap[0] + up.ink + ec + up.fill + cap[1] + ef + cr + shade + fa + `<circle cx="${f(e[0])}" cy="${f(e[1])}" r="${f(rr + iw / 2)}" fill="${sleeve}"/>` + elbowArc : cap[0] + up.ink + ec + fa + up.fill + cap[1] + ef + cr + shade };
  };
  items.push(armSvg(J.shL, J.eL, J.wL, 1, st.poseL ?? "open", st.barL, st.foreFrontL), armSvg(J.shR, J.eR, J.wR, -1, st.poseR ?? "open", st.barR, st.foreFrontR));
  // neck + scarf ring + head
  const hc = S(J.head), nb = S(J.sp(B.spine + 10)), hy = yaw + (st.turn || 0), tilt = (st.headTilt || 0) + (st.strain || 0) * Math.sin(t * 30) * 0.8;
  const HK = B.headK, skin = oma ? C.oSkin : C.skin, skinS = oma ? C.oSkinS : C.skinS;
  let hs = attachedNeck({ base: { x: nb[0], y: nb[1] }, head: { x: hc[0], y: hc[1] }, rot: tilt, scale: HK, jaw: 80, wTop: oma ? 42 : 36, wBot: oma ? 56 : 46, skin, skinS, lw: iw });
  if (!oma) { const wrap = (h, rx2, rz) => { const r2 = []; for (let i = 0; i <= 16; i++) { const a = i / 16 * TAU, q = S(add(J.sp(B.spine + h), add([Math.sin(a) * rx2, 0, 0], scl(J.fwd, Math.cos(a) * rz)))); r2.push([q[0], q[1]]); } return loop(r2); };
    [[18, 84, 76, 0.1], [46, 76, 68, -0.1]].forEach(([h, a2, b2, tw]) => { const d = wrap(h, a2, b2); hs += `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${f(38 + iw * 2)}" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${C.scarf}" stroke-width="38" stroke-linejoin="round"/>` + strokeP(d, 30, C.scarfS, `stroke-dasharray="4 7" opacity="0.45"`) + [-11, 11].map((dh) => { const fr = []; for (let i = -6; i <= 6; i++) { const a = i / 12 * Math.PI * 0.92, q = S(add(J.sp(B.spine + h + dh), add([Math.sin(a) * a2 * 1.02, 0, 0], scl(J.fwd, Math.cos(a) * b2 * 1.02)))); fr.push([q[0], q[1]]); } return strokeP(smooth(fr), 4, "#e8d8b8", `opacity="0.9"`); }).join(""); }); }
  if (false) { const ring = [];
    hs += `<path d="${loop(ring)}" fill="none" stroke="${INK}" stroke-width="${f(62 + iw * 2)}" stroke-linejoin="round"/><path d="${loop(ring)}" fill="none" stroke="${C.scarf}" stroke-width="62" stroke-linejoin="round"/>` + strokeP(loop(ring), 7, C.scarfB, `transform="translate(0,-16)"`) + strokeP(loop(ring), 7, C.scarfB, `transform="translate(0,14)"`) + strokeP(loop(ring), 56, C.scarfS, `stroke-dasharray="3 11" opacity="0.55"`) + strokeP(loop(ring), 10, C.scarfS, `opacity="0.5" transform="translate(0,28)"`); }
  else if (oma) { const cl = [[-70, 0], [0, 26], [70, 0]].map(([l, d2]) => S(add(J.sp(B.spine + 20), add([l, 0, 0], scl(J.fwd, 40 + d2))))); hs += `<path d="M${pp(cl[0])} Q${f(cl[1][0])},${f(cl[1][1] + 30)} ${pp(cl[2])} L${f(cl[2][0])},${f(cl[2][1] - 16)} Q${f(cl[1][0])},${f(cl[1][1] + 4)} ${f(cl[0][0])},${f(cl[0][1] - 16)} Z" fill="${C.blouse}" ${sk(iw)}/>`; }
  const hst = { ...st, kind };
  hs += `<g transform="translate(${f(hc[0])},${f(hc[1])}) rotate(${f(tilt)}) scale(${HK})">${headLukas(hy, hst, C, iw / HK)}</g>`;
  items.push({ d: S(J.head)[2] + 8, svg: hs, head: 1 });
  // the rider
  let R = null, rh = null;
  if (st.rider) { const r = { ...st.rider, packed: (st.pack ?? "on") === "on" }; R = riderJoints(J, B, r, t); const ri = riderItems(R, r, S, C, iw, t, yaw); rh = ri.head; items.push(...ri.items.map((it) => ({ ...it, svg: (R.fade > 0 && !it.nofade ? `<g opacity="${op(1 - R.fade)}">${it.svg}</g>` : it.svg) }))); }
  if (st.headOver) items.forEach((it) => { if (it.head && !it.rider) it.d = 1e5; });   // nothing of the rider ever crosses his face
  const show = st.hide === "body" ? items.filter((it) => it.rider) : st.hide === "rider" ? items.filter((it) => !it.rider) : items;
  show.sort((a, b) => a.d - b.d);
  const kk = k / 10, fl = st.flip ?? 1;
  const inner = show.map((i) => i.svg).join(""), g = `<g transform="translate(${f(x)},${f(y)}) scale(${f(kk * fl)},${f(kk)})">${inner}</g>`;
  const toS = (p) => { const q = S(p); return { x: x + q[0] * kk * fl, y: y + q[1] * kk }; };
  const mouth = toS(add(J.head, add([0, 80, 0], scl(J.fwd, 96))));
  globalThis.__aufMeasure?.(kind, toS(J.head), toS(add(J.head, [0, kind === "oma" ? -150 : -230, 0])), rh, k);
  return { svg: g, inner, J, R, head: toS(J.head), mouth, ear: toS(add(J.head, [-(st.rider?.side ?? 1) * 90, 10, 0])), hand: { L: toS(J.wL), R: toS(J.wR) }, feet: { L: toS(J.aL), R: toS(J.aR) }, top: toS(add(J.head, [0, -170, 0])), riderHead: rh ? { x: x + rh[0] * kk * fl, y: y + rh[1] * kk } : null, toS, k };
}
export const lukas = (st = {}, t = 0) => person("lukas", st, t);
export const oma = (st = {}, t = 0) => person("oma", st, t);

// the Aufhocker alone: a frame stands in for the carrier's back (squatting, or standing hunched, for shadows and the sheet)
export function aufhocker(st = {}, t = 0) {
  const k = st.k ?? 4, x = st.x ?? 540, y = st.y ?? 1700, yaw = st.yaw ?? 0, iw = st.iw ?? inkW(k), C = T(A, st.night || 0), stand = clamp(st.stand ?? 0);
  const lean = 18 + 22 * stand, L = rad(lean), base = lerp(-545, -520, stand);
  const J = { sp: (h) => [0, base - h * Math.cos(L), h * Math.sin(L) - 120], up: [0, -Math.cos(L), Math.sin(L)], fwd: [0, Math.sin(L), Math.cos(L)] };
  const r = { ...st, packed: false };
  const R = riderJoints(J, BODY.lukas, r, t);
  // no carrier: arms hang long, legs stand bent
  const Pj = proj(yaw);
  const F = R.F;
  if (stand > 0) {
    const ik = (h, a, l1, l2, pole) => ik3(h, a, l1, l2, pole);
    const fL = [130, -20, 120], fR = [-130, -20, 60];
    const lL = ik(R.hipL, fL, AUW.TH, AUW.SH, [0.3, 0, 1]), lR = ik(R.hipR, fR, AUW.TH, AUW.SH, [-0.3, 0, 1]); Object.assign(R, { kL: lL.j, aLeg: lL.b, kR: lR.j, aRg: lR.b, toeL: add(lL.b, [20, 10, AUW.foot]), toeR: add(lR.b, [-20, 10, AUW.foot]) });
    if (!st.arms || st.arms === "hang") { const aL = ik(R.sL, add(R.sL, [70, 600, 170]), AUW.UA, AUW.FA, [0.6, -0.2, -1]), aR = ik(R.sR, add(R.sR, [-70, 600, 210]), AUW.UA, AUW.FA, [-0.6, -0.2, -1]); Object.assign(R, { eL: aL.j, wL: aL.b, eR: aR.j, wR: aR.b }); }
  }
  const it = riderItems(R, r, Pj, C, iw, t, yaw);
  it.items.sort((a, b) => a.d - b.d);
  const kk = k / 10, fl = st.flip ?? 1, inner = it.items.map((i) => i.svg).join("");
  return { svg: `<g transform="translate(${f(x)},${f(y)}) scale(${f(kk * fl)},${f(kk)})">${inner}</g>`, inner, head: { x: x + it.head[0] * kk * fl, y: y + it.head[1] * kk }, k };
}

// ---------------------------------------------------------------- the little dog (mm, feet at 0, side view faces +x)
// a fur outline: a smooth closed shape with a soft zig-zag edge
function furShape(pts, amp, seed, col, iw, extra = "") {
  const N = pts.length * 3, smoothPts = [];
  for (let i = 0; i < N; i++) { const u = i / N * pts.length, i0 = Math.floor(u), v = u - i0, p0 = pts[(i0 - 1 + pts.length) % pts.length], p1 = pts[i0 % pts.length], p2 = pts[(i0 + 1) % pts.length], p3 = pts[(i0 + 2) % pts.length];
    const cr = (a, b, c2, d) => 0.5 * ((2 * b) + (-a + c2) * v + (2 * a - 5 * b + 4 * c2 - d) * v * v + (-a + 3 * b - 3 * c2 + d) * v * v * v);
    smoothPts.push([cr(p0[0], p1[0], p2[0], p3[0]), cr(p0[1], p1[1], p2[1], p3[1])]); }
  const cx = smoothPts.reduce((a, p) => a + p[0], 0) / N, cy = smoothPts.reduce((a, p) => a + p[1], 0) / N;
  const out = smoothPts.map((p, i) => { const dx = p[0] - cx, dy = p[1] - cy, d = Math.hypot(dx, dy) || 1, a2 = i % 3 === 1 ? amp * (0.45 + 0.9 * hash(seed + i)) : i % 3 === 2 ? amp * 0.15 * hash(seed * 2 + i) : -amp * 0.18; return [p[0] + dx / d * a2, p[1] + dy / d * a2]; });
  return `<path d="${loop(out)}" fill="${col}" ${sk(iw)} ${extra}/>`;
}
export function dog(st = {}, t = 0) {
  const k = st.k ?? 4, x = st.x ?? 540, y = st.y ?? 1700, iw = st.iw ?? inkW(k) * 0.9, C = T(A, st.night || 0, st.tint), sit = clamp(st.sit ?? 0), view = st.view ?? "side";
  const wag = Math.sin(t * (st.wagSpeed ?? 11)) * (st.wag ?? 1), blink = st.blink || 0, br = Math.sin(t * 4.2) * 4;
  let o = "";
  if (view === "front") {
    // sitting, facing us: chest bib, front legs, haunches either side, head with one ear up and one flopped
    const tl = st.tilt ?? 8;
    o += `<ellipse cx="0" cy="6" rx="150" ry="24" fill="#141a44" opacity="0.35"/>`;
    o += strokeP(`M120,-40 Q${f(200 + wag * 40)},${f(-120 + Math.abs(wag) * 10)} ${f(170 + wag * 70)},-200`, 40 + iw * 2, INK) + strokeP(`M120,-40 Q${f(200 + wag * 40)},${f(-120 + Math.abs(wag) * 10)} ${f(170 + wag * 70)},-200`, 40, C.dog);
    o += furShape([[-116, -10], [-128, -110], [-90, -170], [90, -170], [128, -110], [116, -10]], 12, 3, C.dogS, iw);
    o += furShape([[-100, -120], [-110, -260], [-60, -330 + br], [60, -330 + br], [110, -260], [100, -120], [0, -100]], 16, 5, C.dog, iw);
    o += furShape([[-50, -140], [-60, -260], [0, -300 + br], [60, -260], [50, -140], [0, -120]], 12, 9, C.dogM, iw * 0.6);
    [-1, 1].forEach((g) => { o += furShape([[g * 40, -200], [g * 80, -200], [g * 84, -10], [g * 34, -10]], 8, 11 + g, C.dog, iw) + `<ellipse cx="${g * 60}" cy="-6" rx="34" ry="18" fill="${C.dogL}" ${sk(iw)}/>` + strokeP(`M${g * 50},-12 l0,10 M${g * 68},-12 l0,10`, 3, C.dogS); });
    o += `<g transform="translate(0,${f(-370 + br)}) rotate(${f(tl)})">` + dogHeadFront(C, iw, st, t, blink) + `</g>`;
  } else {
    const p = st.step, trot = p != null && sit < 0.5;
    const legs = (ph, hx, fx) => { const a = Math.sin(ph) * 70, l = Math.max(0, Math.cos(ph)) * 40; return [[hx + a, -l], [fx - a, -Math.max(0, -Math.cos(ph)) * 40]]; };
    const body = sit > 0.5 ? [[-160, -40], [-180, -150], [-100, -240], [20, -310], [100, -340], [130, -260], [96, -170], [20, -60]] : [[-200, -210], [-190, -290], [-80, -318], [80, -312], [196, -310], [220, -226], [130, -196], [-60, -190]];
    const tailBase = sit > 0.5 ? [-150, -80] : [-200, -280], ta = wag * 30;
    o += `<ellipse cx="0" cy="4" rx="${sit > 0.5 ? 200 : 260}" ry="24" fill="#141a44" opacity="0.35"/>`;
    o += strokeP(`M${pp(tailBase)} Q${f(tailBase[0] - 70)},${f(tailBase[1] - 60)} ${f(tailBase[0] - 40 + ta)},${f(tailBase[1] - 150)}`, 34 + iw * 2, INK) + strokeP(`M${pp(tailBase)} Q${f(tailBase[0] - 70)},${f(tailBase[1] - 60)} ${f(tailBase[0] - 40 + ta)},${f(tailBase[1] - 150)}`, 34, C.dog) + `<circle cx="${f(tailBase[0] - 40 + ta)}" cy="${f(tailBase[1] - 150)}" r="16" fill="${C.dogL}"/>`;
    // far legs (darker), body, near legs
    const legSet = (near) => {
      const col = near ? C.dog : C.dogS, pcol = near ? C.dogL : C.dogS;
      const leg = (top, kn, ft, w0) => `<path d="M${f(top[0] - w0 / 2)},${f(top[1])} Q${f(kn[0] - w0 * 0.42)},${f(kn[1])} ${f(ft[0] - 15)},${f(ft[1] - 10)} L${f(ft[0] + 15)},${f(ft[1] - 10)} Q${f(kn[0] + w0 * 0.42)},${f(kn[1])} ${f(top[0] + w0 / 2)},${f(top[1])} Z" fill="${col}" ${sk(iw)}/><ellipse cx="${f(ft[0] + 10)}" cy="${f(ft[1] - 8)}" rx="28" ry="13" fill="${pcol}" ${sk(iw)}/>` + strokeP(`M${f(ft[0] + 4)},${f(ft[1] - 14)} l0,8 M${f(ft[0] + 18)},${f(ft[1] - 14)} l0,8`, 3, C.dogS);
      if (sit > 0.5) { const fx = near ? 74 : 52; return leg([fx, -230], [fx + 6, -120], [fx + 8, -4], 50) + (near ? leg([-80, -120], [-40, -60], [-10, -4], 70) : ""); }
      const ph = (p ?? 0) + (near ? 0 : Math.PI), sw = trot ? Math.sin(ph) : 0, lf = trot ? Math.max(0, Math.cos(ph)) : 0, lb = trot ? Math.max(0, -Math.cos(ph)) : 0, hx = near ? -150 : -128, fx2 = near ? 150 : 128;
      return leg([hx, -230], [hx - 26 - sw * 30, -110 - lb * 20], [hx + sw * 70, -4 - lb * 40], 64) + leg([fx2, -230], [fx2 + 6 - sw * 30, -110 - lf * 26], [fx2 - sw * 70 + 10, -4 - lf * 40], 50);
    };
    o += legSet(false) + legSet(true);
    o += furShape(body, 18, 13, C.dog, iw);
    o += furShape(sit > 0.5 ? [[30, -290], [104, -310], [112, -210], [70, -170]] : [[130, -300], [210, -290], [200, -210], [150, -196]], 10, 17, C.dogM, iw * 0.5);
    if (sit > 0.5) o += furShape([[-160, -40], [-150, -150], [-80, -186], [-26, -110], [-36, -40]], 10, 21, C.dog, 0) + strokeP(`M-140,-60 Q-150,-150 -90,-176`, 9, C.dogS, `opacity="0.45"`);
    const hx = sit > 0.5 ? 120 : 230, hy = sit > 0.5 ? -400 : -360;
    o += `<g transform="translate(${hx},${f(hy + br)}) rotate(${f(st.tilt ?? 0)})">` + dogHeadSide(C, iw, st, t, blink) + `</g>`;
  }
  const kk = k / 10, fl = st.flip ?? 1, sc = st.grow ?? 1;
  return { svg: `<g transform="translate(${f(x)},${f(y)}) scale(${f(kk * fl * sc)},${f(kk * sc)})">${o}</g>`, inner: o, head: { x: x + (view === "front" ? 0 : (sit > 0.5 ? 120 : 230)) * kk * fl * sc, y: y + (sit > 0.5 || view === "front" ? -390 : -360) * kk * sc } };
}
function dogHeadSide(C, iw, st, t, blink) {
  let o = "";
  const ear = st.ear ?? 0;
  o += furShape([[-40, -60], [-70, -20], [-60, 40], [-30, 60], [10, 40], [-10, -40]], 10, 31, C.dogS, iw);          // the far ear, flopped
  o += furShape([[-80, 0], [-60, -70], [20, -80], [80, -40], [130, -10], [140, 40], [100, 70], [0, 70], [-60, 50]], 14, 33, C.dog, iw);
  o += furShape([[70, 0], [140, 0], [150, 50], [120, 90], [70, 80], [60, 40]], 10, 37, C.dogM, iw * 0.7);           // the bearded muzzle
  o += `<ellipse cx="148" cy="6" rx="22" ry="17" fill="${C.dogN}"/><circle cx="154" cy="0" r="5" fill="#fff" opacity="0.6"/>`;
  o += strokeP(`M120,46 Q134,52 146,42`, 4, C.dogN);
  // button eye + a tuft of brow
  if (blink > 0.6) o += strokeP(`M54,-6 q14,8 28,0`, 5, C.dogN); else o += `<circle cx="68" cy="-8" r="16" fill="${C.dogN}"/><circle cx="73" cy="-14" r="6" fill="#fff"/><circle cx="62" cy="-2" r="2.6" fill="#fff" opacity="0.7"/>`;
  o += strokeP(`M44,-30 q18,-14 40,-4`, 9, C.dogL);
  // the near ear: up, the tip folded over
  o += `<g transform="rotate(${f(-10 + ear * 14 + Math.sin(t * 3) * 3)},-20,-60)"><path d="M-40,-50 L-6,-150 L24,-60 Z" fill="${C.dog}" ${sk(iw)}/><path d="M-12,-130 L-6,-150 L8,-128 L30,-96 L-4,-110 Z" fill="${C.dogS}" ${sk(iw * 0.8)}/></g>`;
  return o;
}
function dogHeadFront(C, iw, st, t, blink) {
  let o = "";
  o += `<g transform="rotate(${f(8 + Math.sin(t * 2.4) * 3)},70,-50)">` + furShape([[60, -50], [120, -40], [130, 40], [100, 90], [70, 40]], 8, 41, C.dogS, iw) + `</g>`;   // flopped ear
  o += `<g transform="rotate(${f(-6 + (st.ear || 0) * 10)},-60,-60)"><path d="M-100,-40 L-80,-150 L-30,-60 Z" fill="${C.dog}" ${sk(iw)}/><path d="M-88,-124 L-80,-150 L-66,-120 L-50,-96 L-78,-106 Z" fill="${C.dogS}" ${sk(iw * 0.8)}/></g>`;
  o += furShape([[-100, -10], [-90, -80], [0, -110], [90, -80], [100, -10], [80, 60], [0, 90], [-80, 60]], 14, 43, C.dog, iw);
  o += furShape([[-56, 20], [0, 0], [56, 20], [60, 80], [0, 120], [-60, 80]], 10, 47, C.dogM, iw * 0.7);
  o += `<ellipse cx="0" cy="34" rx="24" ry="17" fill="${C.dogN}"/><circle cx="-6" cy="28" r="5" fill="#fff" opacity="0.6"/>` + strokeP(`M0,52 L0,64 M-16,70 Q0,78 16,70`, 4, C.dogN);
  [-1, 1].forEach((g) => { if (blink > 0.6) o += strokeP(`M${g * 40 - 14},-14 q14,8 28,0`, 5, C.dogN); else o += `<circle cx="${g * 40}" cy="-14" r="16" fill="${C.dogN}"/><circle cx="${g * 40 + 5}" cy="-20" r="6" fill="#fff"/>`; o += strokeP(`M${g * 40 - 20},-40 q20,-12 40,0`, 9, C.dogL); });
  return o;
}

// ---------------------------------------------------------------- shadows: the owner's own outline, flattened onto a surface
// o { x, y (the contact point on screen), a: [a, b, c, d] matrix of the local -> shadow map, col, op, blur }
export function silDefs() {
  return `<filter id="au-sil" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 0.12  0 0 0 0 0.14  0 0 0 0 0.34  0 0 0 1 0"/><feGaussianBlur stdDeviation="3"/></filter>
  <filter id="au-silS" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 0.12  0 0 0 0 0.14  0 0 0 0 0.34  0 0 0 1 0"/><feGaussianBlur stdDeviation="9"/></filter>`;
}
export function shadowOf(inner, o) {
  const [a, b, c, d] = o.m ?? [1, 0, 0, 1], kk = o.kk ?? 0.4;
  return `<g opacity="${op(o.op ?? 0.62)}" filter="url(#${o.soft ? "au-silS" : "au-sil"})"><g transform="matrix(${f(a * kk)},${f(b * kk)},${f(c * kk)},${f(d * kk)},${f(o.x)},${f(o.y)})">${inner}</g></g>`;
}
// the Aufhocker's head alone (head mm, centre 0,0), for the ear ECU and the face sheet
export const auHeadSvg = (hy, r = {}, t = 0, iw = 4, night = 0) => auHead(hy, r, T(A, night), iw, t);

// ---------------------------------------------------------------- his hand laid across the creature's forearm (shots 19, 20)
// gp = the grip point (screen px), du = unit vector along the forearm, skin colour, hw = half the forearm's width (px).
// Four fingers lie over the arm and past its far edge; the THUMB comes round the other way (from the near edge, over the arm, its tip
// curling round the far side beside the index finger). open 0..1 lets go: fingers lift and uncurl away from the arm.
export function gripOverArm(gp, du, skin, o = {}) {
  const nv = [-du[1], du[0]], hw = o.hw ?? 24, open = clamp(o.open || 0), fw = 14.5, ow = 20, fade = op(1 - open);
  const P2 = (a, b) => [gp.x + du[0] * a + nv[0] * b, gp.y + du[1] * a + nv[1] * b];
  const line = (d, w, col) => `<path d="${d}" stroke="${col}" stroke-width="${f(w)}" stroke-linecap="round" fill="none"/>`;
  let thumb = "", fing = "";
  // the thumb: base at the palm side (near edge), running diagonally over the arm, its tip round the far edge
  { const b0 = P2(-50 + open * 14, -(hw + 8) - open * 30), b1 = P2(-44, hw * 0.1), b2 = P2(-26 + open * 8, hw + 8 - open * 36), d = `M${pp(b0)} Q${pp(b1)} ${pp(b2)}`;
    thumb = line(d, 27, INK) + line(d, 21, skin) + line(`M${pp(P2(-40, hw * 0.3))} L${pp(P2(-34, hw * 0.75))}`, 3, mix(skin, "#8a5a46", 0.4)); }
  for (let i = 0; i < 4; i++) { const a = (i - 1.5) * 15, bulge = i === 0 || i === 3 ? 0.7 : 1, lift = open * (10 + 4 * i), x0 = P2(a, -(hw + 6) + open * (hw * 0.9)), x1 = P2(a - open * 12 * (i - 1.5), hw + 12 * bulge - open * (hw * 1.2)), cc = P2(a + 6, open * -6),
      d = `M${pp(x0)} Q${pp(cc)} ${pp([x1[0] + nv[0] * -lift * 0.0, x1[1]])}`;
    fing += line(d, ow, INK) + line(d, fw, skin); }
  return `<g opacity="${fade}">${thumb}${fing}</g>`;
}

// ---------------------------------------------------------------- the pack on its coat hook (shots 22, 23, 23b)
// The hall's hooks (legend-auf-sets hall): hook i at x = hookX + 30 + 110 i, drawn M x,hookY q0,40 22,40. The bag's grab loop sits ON the
// hook (the loop's apex touches the underside of the hook's curve, the iron drawn over it again), the bag hangs from there. Returns { svg, x, y, sc }
// (x, y = the bag's origin on screen; sc = its scale).
export function packOnHook(hookX, hookY, t, o = {}) {
  const x = hookX + 30 + 110 * (o.i ?? 4), sc = o.s ?? 0.77, ty = hookY + 41 + sc * 252.5;
  const hook = `<path d="M${x},${hookY} q0,40 22,40" stroke="#2a2a3a" stroke-width="9" fill="none" stroke-linecap="round"/>`;
  return { svg: `<g transform="translate(${f(x + 13)},${f(ty)}) scale(${sc})">${backpack("hang", { snow: o.snow ?? 1, drip: o.drip }, t)}</g>` + hook, x: x + 13, y: ty, sc };
}

// ---------------------------------------------------------------- Lukas's backpack, the title prop (mm, origin = bag centre)
// rounded top, a 14 cm deep side panel with a shade side, a top grab loop (it hangs from THIS), a zip arc with the red felt
// star, a front pocket with a reflector strip, two padded straps. view 'front' | 'side' | 'hang' (straps dangle) | 'lying'.
// o.snow 0..1 (3 uneven clumps on top + in the strap folds), o.drip (t-driven drips from the bottom-right corner), o.night
export function backpack(view = "front", o = {}, t = 0) {
  const C = T(A, o.night || 0), iw = o.iw ?? 3.2, sw = Math.sin(t * 2.2) * 6;
  const star = (x, y) => strokeP(`M${x},${y} l${f(sw * 0.3)},34`, 3, "#5a5050") + `<path d="M${f(x + sw * 0.4)},${y + 34} l7,14 l15,2 l-11,10 l3,15 l-14,-8 l-14,8 l3,-15 l-11,-10 l15,-2 Z" fill="#e8423a" ${sk(iw * 0.7)}/>`;
  const strap = (d) => `<path d="${d}" stroke="${INK}" stroke-width="${f(38 + iw * 2)}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${C.strap}" stroke-width="38" fill="none" stroke-linecap="round"/>` + strokeP(d, 4, "#6a6280", `stroke-dasharray="8 8" opacity="0.8"`);
  const body = `M-150,160 L-152,-110 Q-150,-212 0,-216 Q150,-212 152,-110 L150,160 Q150,192 118,192 L-118,192 Q-150,192 -150,160 Z`;
  let s = "";
  if (view === "side") {
    const sd = `M-70,192 L-72,-120 Q-66,-208 0,-212 Q64,-206 70,-120 L76,192 Z`;
    s += strap(`M-74,-150 Q-140,-40 -110,80 Q-96,150 -70,170`);
    s += `<path d="${sd}" fill="${C.pack}" ${sk(iw)}/><path d="M-70,192 L-72,-120 Q-66,-208 0,-212 L0,192 Z" fill="${C.packS}" opacity="0.6"/>`;
    s += `<path d="M70,10 Q112,14 110,100 Q108,180 74,186 Z" fill="${C.packS}" ${sk(iw)}/>` + strokeP(`M74,30 L106,34`, 16, C.refl);
    s += strokeP(`M4,-210 Q66,-200 70,-110`, 5, "#6a4a1a", `stroke-dasharray="7 5"`) + `<path d="M-14,-214 Q0,-262 14,-214" stroke="${C.strap}" stroke-width="12" fill="none"/>` + star(54, -170);
  } else {
    if (view === "hang") s += strap(`M-92,150 Q-112,250 -86,${f(318 + sw)}`) + strap(`M92,150 Q116,256 90,${f(322 - sw)}`);
    s += `<path d="${body}" fill="${C.pack}" ${sk(iw)}/>`;
    // the 14 cm side panel shows as a shade band down the right side, the left catches the light
    s += `<path d="M118,-170 Q150,-150 152,-110 L150,160 Q150,192 118,192 L112,192 Q128,150 128,-110 Z" fill="${C.packS}" opacity="0.8"/>` + strokeP(`M-128,-120 L-128,150`, 10, C.packL, `opacity="0.7"`);
    s += strokeP(`M-136,-96 Q-136,-196 0,-200 Q136,-196 136,-96`, 5, "#6a4a1a", `stroke-dasharray="7 5"`) + star(104, -176);
    s += `<rect x="-110" y="10" width="220" height="164" rx="26" fill="${C.packS}" ${sk(iw)}/>` + strokeP(`M-96,30 L96,30`, 5, "#6a4a1a", `stroke-dasharray="7 5"`) + `<rect x="-110" y="52" width="220" height="20" fill="${C.refl}" ${sk(iw * 0.6)}/>`;
    s += `<path d="M-24,-215 Q0,-${view === "hang" ? 290 : 262} 24,-215" stroke="${INK}" stroke-width="${f(14 + iw * 2)}" fill="none"/><path d="M-24,-215 Q0,-${view === "hang" ? 290 : 262} 24,-215" stroke="${C.strap}" stroke-width="14" fill="none"/>`;
    if (view !== "hang" && view !== "lying") s += strap(`M-150,-130 Q-176,-20 -160,120`) + strap(`M150,-130 Q176,-20 160,120`);
  }
  if (o.snow) {   // 3 uneven clumps on top, a little in the strap folds
    const cl = [[-86, -196, 56, 24], [10, -214, 72, 28], [96, -190, 44, 20]];
    s += cl.map(([x, y, rx, ry], i) => `<path d="M${x - rx},${y + ry * 0.4} Q${x - rx * 0.8},${y - ry} ${x - rx * 0.2},${y - ry * 0.8} Q${x + rx * 0.2},${y - ry * 1.3} ${x + rx * 0.6},${y - ry * 0.7} Q${x + rx},${y - ry * 0.3} ${x + rx},${y + ry * 0.4} Q${x},${y + ry * 0.9} ${x - rx},${y + ry * 0.4} Z" fill="${C.snow}" ${sk(iw * 0.7)}/>`).join("");
    if (view === "hang") s += `<ellipse cx="-96" cy="236" rx="22" ry="12" fill="${C.snow}" ${sk(iw * 0.6)}/><ellipse cx="96" cy="250" rx="18" ry="10" fill="${C.snow}" ${sk(iw * 0.6)}/>`;
  }
  if (o.drip) for (let i = 0; i < 2; i++) { const u = ((t * 0.7 + i * 0.5) % 1); s += `<path d="M124,196 q2,12 0,20" stroke="#cfe8ff" stroke-width="6" fill="none" opacity="0.85"/><ellipse cx="124" cy="${f(222 + u * (o.drip - 222))}" rx="6" ry="9" fill="#cfe8ff" ${sk(1.6)} opacity="${op(1 - u * 0.3)}"/>`; }
  if (view === "lying") s = `<g transform="scale(1,0.5)">${s}</g>` + strap(`M-150,40 Q-230,80 -170,120`) + strap(`M150,30 Q240,60 190,110`);
  return s;
}
