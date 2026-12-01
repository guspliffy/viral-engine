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
  oSkin: "#f0cbb0", oSkinS: "#d29f86", oHair: "#dcd7dc", oHairS: "#a8a0ac", oHairL: "#f8f6f8", card: "#8e3044", cardS: "#6a2232", blouse: "#f4ede0",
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
// forearm + hand: limbs.mjs attachedArm, drawn along the local -y axis and turned into place; sq < 1 narrows it (the
// creature's long thin hand), bare drops the cuff band (a bare grey arm has no sleeve)
function foreArm(E, Wr, o) {
  const dx = Wr[0] - E[0], dy = Wr[1] - E[1], L = Math.max(30, Math.hypot(dx, dy)), ang = Math.atan2(dx, -dy) * 180 / Math.PI;
  let s = attachedArm({ root: { x: 0, y: 0 }, hand: { x: 0, y: -L }, scale: o.scale, sleeve: o.sleeve, skin: o.skin, pose: o.pose ?? "open", bar: o.bar, look: "simple" });
  if (o.bare) s = s.replace(/<path d="M-9\d,26 Q0,48[^>]*\/>/, "").replace(/<path d="M-40,[^>]*opacity="0.7"\/>/, "");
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
function eyeF(x, y, w, h, o = {}) {
  const open = clamp(1 - (o.blink || 0)), fear = clamp(o.fear || 0), hh = h * (1 + fear * 0.25) * Math.max(0.05, open) * (1 - 0.35 * clamp(o.strain || 0)), lw = o.lw ?? 5;
  if (open < 0.18) return strokeP(`M${f(x - w)},${f(y)} Q${f(x)},${f(y + h * 0.45)} ${f(x + w)},${f(y - h * 0.05)}`, lw, INK);
  const id = uid("ae"), top = `M${f(x - w)},${f(y + hh * 0.15)} C${f(x - w * 0.55)},${f(y - hh * 1.15)} ${f(x + w * 0.55)},${f(y - hh * 1.2)} ${f(x + w)},${f(y - hh * 0.05)}`;
  const shape = `${top} C${f(x + w * 0.6)},${f(y + hh * 0.9)} ${f(x - w * 0.55)},${f(y + hh * 0.95)} ${f(x - w)},${f(y + hh * 0.15)} Z`;
  const ir = Math.min(w * 0.62, h * 0.86) * (1 - fear * 0.22) * (o.irisK ?? 1), ix = x + (o.look || 0) * w * 0.42, iy = y - hh * 0.05 + (o.lookY || 0) * hh * 0.35 + fear * hh * 0.18, pu = ir * (o.pupil ?? 0.5);
  let s = `<clipPath id="${id}"><path d="${shape}"/></clipPath><path d="${shape}" fill="${o.white || "#f7f3ee"}"/><g clip-path="url(#${id})">`;
  s += `<circle cx="${f(ix)}" cy="${f(iy)}" r="${f(ir)}" fill="${o.iris || "#5b7f9a"}"/><circle cx="${f(ix)}" cy="${f(iy)}" r="${f(ir)}" fill="none" stroke="${o.irisD || "#2c4458"}" stroke-width="${f(ir * 0.18)}"/>`;
  s += `<circle cx="${f(ix)}" cy="${f(iy)}" r="${f(pu)}" fill="#0d0a14"/><circle cx="${f(ix + ir * 0.35)}" cy="${f(iy - ir * 0.38)}" r="${f(ir * 0.3)}" fill="#fff"/><circle cx="${f(ix - ir * 0.32)}" cy="${f(iy + ir * 0.34)}" r="${f(ir * 0.13)}" fill="#fff" opacity="0.8"/>`;
  s += `<path d="${top}" stroke="#000" stroke-opacity="0.16" stroke-width="${f(hh * 0.55)}" fill="none"/></g>`;
  s += strokeP(top, lw, INK) + strokeP(`M${f(x - w * 0.7)},${f(y + hh * 0.78)} Q${f(x)},${f(y + hh * 1.02)} ${f(x + w * 0.75)},${f(y + hh * 0.6)}`, lw * 0.4, o.under || "#b98470", `opacity="0.7"`);
  return s;
}
const browF = (x, y, w, o = {}, dir = 1) => { const lift = (o.fear || 0) * 9, knit = (o.strain || 0) * 8 - (o.smile || 0) * 3; // dir: +1 = inner end on the right
  const xi = x + dir * w, xo = x - dir * w, yi = y - lift * 1.3 + knit, yo = y - lift * 0.3 - (o.fear || 0) * 2;
  return strokeP(`M${f(xo)},${f(yo + 2)} Q${f(x)},${f(Math.min(yi, yo) - 7)} ${f(xi)},${f(yi)}`, o.bw ?? 9, o.col || A.hairS); };
function mouthF(x, y, w, o = {}) {
  const talk = clamp(o.talk || 0), fear = clamp(o.fear || 0), smile = clamp(o.smile || 0), strain = clamp(o.strain || 0), lip = o.lip || "#9a5048", lw = o.lw ?? 4.5;
  const open = Math.max(talk, fear * 0.7);
  if (strain > 0.3) return `<path d="M${f(x - w)},${f(y + 2)} Q${f(x)},${f(y - 4)} ${f(x + w)},${f(y + 2)} Q${f(x)},${f(y + 10)} ${f(x - w)},${f(y + 2)} Z" fill="#5a2228"/><path d="M${f(x - w * 0.85)},${f(y + 1.5)} L${f(x + w * 0.85)},${f(y + 1.5)}" stroke="#f4eee6" stroke-width="5"/>` + strokeP(`M${f(x - w)},${f(y + 2)} Q${f(x)},${f(y - 4)} ${f(x + w)},${f(y + 2)}`, lw, lip);
  if (open > 0.12) { const ww = w * lerp(0.75, 0.5, fear), hh = 6 + open * 20; return `<path d="M${f(x - ww)},${f(y)} Q${f(x)},${f(y - hh * 0.35)} ${f(x + ww)},${f(y)} Q${f(x)},${f(y + hh)} ${f(x - ww)},${f(y)} Z" fill="#5c2129" stroke="${lip}" stroke-width="${f(lw * 0.8)}"/>` + (open > 0.45 ? `<path d="M${f(x - ww * 0.55)},${f(y + 1)} Q${f(x)},${f(y - hh * 0.2)} ${f(x + ww * 0.55)},${f(y + 1)}" stroke="#f3ede4" stroke-width="4" fill="none"/>` : ""); }
  return strokeP(`M${f(x - w)},${f(y - smile * 3)} Q${f(x)},${f(y + 3 + smile * 10)} ${f(x + w)},${f(y - smile * 3)}`, lw, lip);
}

// ---------------------------------------------------------------- heads (head mm, centre 0,0, y down; hy = head yaw)
const SPEC = {
  lukas: { rx: 94, ry: 112, skin: A.skin, skinS: A.skinS, iris: "#5b7f9a", irisD: "#2c4458" },
  oma: { rx: 90, ry: 104, skin: A.oSkin, skinS: A.oSkinS, iris: "#6a87a2", irisD: "#34495e" },
};
function headLukas(hy, st, C, iw) {
  const c = Math.cos(rad(hy)), s = Math.sin(rad(hy)), S = SPEC.lukas, rx = S.rx, ry = S.ry, oma = st.kind === "oma", R = oma ? SPEC.oma : S;
  const fe = { fear: st.fear, strain: st.strain, smile: st.smile, talk: st.talk, blink: st.blink, look: st.look, lookY: st.lookY };
  const P = (lat, y, z) => [lat * c + z * s, y, z * c - lat * s];
  let o = "";
  const back = c < -0.25, prof = !back && Math.abs(s) > 0.8;
  const hairC = oma ? C.oHair : C.hair, hairS = oma ? C.oHairS : C.hairS;
  if (back) {
    // back of the head: ears, nape hair, the beanie (Lukas) or the bun (Oma)
    [-1, 1].forEach((g) => { const e = P(g * (R.rx - 4), 14, -8); if (e[2] < 30) o += `<ellipse cx="${f(e[0])}" cy="14" rx="${f(10 + 8 * Math.abs(s))}" ry="26" fill="${C.skinS}" ${sk(iw)}/>`; });
    o += `<ellipse cx="0" cy="4" rx="${R.rx}" ry="${R.ry * 0.98}" fill="${hairC}" ${sk(iw)}/>`;
    if (!oma) { o += `<path d="M-70,30 Q-40,92 0,96 Q40,92 70,30 Z" fill="${C.hair}"/>` + [-50, -25, 0, 25, 50].map((x, i) => strokeP(`M${x},40 q${3 + i},${30 + 6 * hash(i)} ${-4 + i * 2},${50 + 8 * hash(i + 3)}`, 4, C.hairS)).join("");
      o += beanie(0, s, C, iw, true); }
    else { o += [-60, -30, 0, 30, 60].map((x, i) => strokeP(`M${x * 0.4},-100 Q${x},-40 ${x * 0.9},40`, 4, C.oHairS)).join("") + `<ellipse cx="0" cy="-70" rx="46" ry="40" fill="${C.oHair}" ${sk(iw)}/>` + strokeP(`M-30,-80 q30,-18 60,0 M-28,-62 q28,-14 56,0`, 4, C.oHairS) + strokeP(`M16,-104 l30,-20 M22,-98 l30,-20`, 4, "#7a6a50"); }
    return o;
  }
  if (prof) {
    const g = s > 0 ? 1 : -1; let p = "";
    const face = [[-58, 76], [-96, 10], [-86, -62], [-22, -112], [56, -94], [84, -50], [92, -14], [93, 6], [112, 36], [114, 42], [96, 50], [98, 60], [92, 69], [97, 76], [92, 96], [72, 110], [36, 114], [0, 98], [-30, 92]];
    const fp = oma ? face.map(([x, y]) => [x * 0.96, y * 0.94]) : face;
    if (!oma) p += `<path d="M-90,-10 Q-104,40 -70,84 L-40,80 Q-70,40 -64,-6 Z" fill="${C.hair}" ${sk(iw)}/>`;
    else p += `<ellipse cx="-86" cy="-58" rx="40" ry="38" fill="${C.oHair}" ${sk(iw)}/>` + strokeP(`M-110,-70 q20,-14 44,0 M-112,-50 q22,-12 46,0`, 4, C.oHairS) + strokeP(`M-70,-96 l26,-24 M-62,-92 l26,-24`, 4, "#7a6a50");
    p += `<path d="${loop(fp)}" fill="${C.skin}" ${sk(iw)}/>`;
    p += `<path d="${loop(fp)}" fill="${C.skinS}" opacity="0.25" clip-path="none" transform="translate(-14,6) scale(0.9)"/>`;
    p += `<ellipse cx="-14" cy="16" rx="17" ry="25" fill="${C.skin}" ${sk(iw)}/><path d="M-12,4 q10,12 0,24" stroke="${C.skinS}" stroke-width="5" fill="none"/>`;
    p += `<ellipse cx="46" cy="52" rx="24" ry="13" fill="${A.blush}" opacity="${oma ? 0.25 : 0.4}"/><circle cx="108" cy="38" r="9" fill="${A.blush}" opacity="${oma ? 0.2 : 0.45}"/>`;
    // the eye in profile: an open wedge, iris to the front
    const open = clamp(1 - (st.blink || 0)), fr = clamp(st.fear || 0), eh = 13 * (1 + 0.3 * fr) * Math.max(0.05, open) * (1 - 0.35 * clamp(st.strain || 0));
    if (open < 0.18) p += strokeP(`M52,10 Q64,16 76,8`, 5, INK);
    else { const id = uid("ae"), sh = `M52,${f(10 - eh * 0.2)} Q66,${f(10 - eh * 1.2)} 78,${f(10 - eh * 0.4)} Q74,${f(10 + eh * 0.9)} 52,${f(10 - eh * 0.2)} Z`;
      p += `<clipPath id="${id}"><path d="${sh}"/></clipPath><path d="${sh}" fill="#f7f3ee"/><g clip-path="url(#${id})"><circle cx="${f(70 + (st.look || 0) * 4 - fr * 3)}" cy="${f(8 + fr * 2)}" r="${f(10 * (1 - fr * 0.25))}" fill="${R.iris}"/><circle cx="${f(71 + (st.look || 0) * 4 - fr * 3)}" cy="${f(8 + fr * 2)}" r="5" fill="#0d0a14"/><circle cx="73" cy="4" r="3" fill="#fff"/></g>` + strokeP(`M50,${f(10 - eh * 0.1)} Q66,${f(10 - eh * 1.3)} 80,${f(10 - eh * 0.4)}`, 5, INK); }
    const lift = (st.fear || 0) * 9, knit = (st.strain || 0) * 8;
    p += strokeP(`M44,${f(-14 - lift * 0.3)} Q62,${f(-24 - lift)} 84,${f(-16 - lift * 1.2 + knit)}`, oma ? 5 : 9, oma ? C.oHairS : C.hairS);
    // mouth in profile
    const op_ = Math.max(clamp(st.talk || 0), clamp(st.fear || 0) * 0.7);
    if ((st.strain || 0) > 0.3) p += `<path d="M78,70 L96,68 L96,74 Z" fill="#5a2228"/>` + strokeP(`M78,71 L96,70`, 3, "#f4eee6");
    else if (op_ > 0.12) p += `<path d="M80,70 Q94,64 98,68 Q96,${f(72 + op_ * 16)} 82,${f(72 + op_ * 8)} Z" fill="#5c2129" stroke="#9a5048" stroke-width="3"/>`;
    else p += strokeP(`M80,${f(72 - (st.smile || 0) * 4)} Q88,72 96,69`, 4.5, "#9a5048");
    if (oma) { p += `<circle cx="66" cy="8" r="22" fill="#fff" fill-opacity="0.1" stroke="${C.glass}" stroke-width="5"/>` + strokeP(`M44,6 L-6,4`, 5, C.glass) + strokeP(`M60,-24 q16,-6 30,4 M70,30 q10,10 6,24 M20,28 l-8,4 M22,40 l-8,6`, 3, C.skinS);
      p += `<path d="M-80,-40 C-100,-110 30,-130 70,-80 Q40,-70 0,-60 Q-50,-50 -60,-10 Z" fill="${C.oHair}" ${sk(iw)}/>` + [0, 1, 2, 3].map((i) => strokeP(`M${-60 + i * 30},-96 Q${-50 + i * 26},-66 ${-60 + i * 20},-30`, 3.5, C.oHairS)).join("") + `<circle cx="-12" cy="44" r="6" fill="#d8b860" ${sk(iw * 0.6)}/>`;
    } else { p += `<path d="M58,-56 q8,22 -4,34 q14,-10 24,-30 Z" fill="${C.hair}" ${sk(iw * 0.8)}/>` + [0, 1, 2].map((i) => `<circle cx="${30 + i * 9}" cy="${42 + (i % 2) * 7}" r="2.6" fill="#c2805e" opacity="0.6"/>`).join("");
      p += beanie(0, 1, C, iw, false, true); }
    return g > 0 ? p : `<g transform="scale(-1,1)">${p}</g>`;
  }
  // front / three-quarter
  const fx = s, ex = (l) => P(l, 0, 80)[0];
  [-1, 1].forEach((g) => { const e = P(g * (R.rx - 2), 0, -10); if (e[2] > -60) o += `<ellipse cx="${f(e[0])}" cy="${oma ? 14 : 18}" rx="${f(10 + 8 * Math.abs(c))}" ry="25" fill="${C.skin}" ${sk(iw)}/><path d="M${f(e[0] - g * 4)},8 q${f(g * 7)},10 0,22" stroke="${C.skinS}" stroke-width="4" fill="none"/>` + (oma ? `<circle cx="${f(e[0])}" cy="42" r="6" fill="#d8b860" ${sk(iw * 0.6)}/>` : ""); });
  if (oma) o += `<ellipse cx="${f(-s * 30)}" cy="-92" rx="${f(40 + 10 * Math.abs(s))}" ry="36" fill="${C.oHair}" ${sk(iw)}/>` + strokeP(`M${f(-s * 30 - 26)},-98 q26,-14 52,0`, 4, C.oHairS) + strokeP(`M${f(-s * 30 + 8)},-122 l26,-20 M${f(-s * 30 + 14)},-116 l26,-20`, 4, "#7a6a50");
  const hp = `M${-rx * (oma ? 0.96 : 1)},-10 C${-rx * 1.05},-140 ${rx * 1.05},-140 ${rx * (oma ? 0.96 : 1)},-10 C${f(rx * 0.98 - Math.max(0, fx) * 30)},50 ${f(fx * 40 + rx * 0.45)},${f(ry * 0.95)} ${f(fx * 40)},${ry} C${f(fx * 40 - rx * 0.45)},${f(ry * 0.95)} ${f(-rx * 0.98 - Math.min(0, fx) * 30)},50 ${-rx},-10 Z`;
  const id = uid("ah");
  o += `<clipPath id="${id}"><path d="${hp}"/></clipPath><path d="${hp}" fill="${C.skin}"/>`;
  const ls = st.light ?? 1;   // shade the side away from the key light
  o += `<g clip-path="url(#${id})"><ellipse cx="${f(-ls * rx * 1.05)}" cy="20" rx="${f(rx * 0.55)}" ry="${ry * 1.3}" fill="${C.skinS}" opacity="0.4"/><ellipse cx="${f(fx * 40)}" cy="${f(ry * 0.98)}" rx="44" ry="18" fill="${C.skinS}" opacity="0.35"/></g>`;
  o += `<path d="${hp}" fill="none" ${sk(iw)}/>`;
  // cheeks red from the cold, the nose tip too
  [-1, 1].forEach((g) => { const e = P(g * 46, 50, 70); if (e[2] > 0) o += `<ellipse cx="${f(e[0])}" cy="50" rx="${f(22 * (0.5 + 0.5 * Math.abs(c)))}" ry="12" fill="${A.blush}" opacity="${oma ? 0.3 : 0.45}"/>`; });
  const eyeY = oma ? 8 : 12, ew = oma ? 17 : 20, eh = oma ? 13 : 17;
  [-1, 1].forEach((g) => { const e = P(g * 36, 0, 84), far = 1 - 0.42 * Math.max(0, g * s); if (e[2] > -10) o += eyeF(e[0], eyeY, ew * far, eh, { ...fe, look: (st.look || 0) + fx * 0.3, iris: R.iris, irisD: R.irisD, lw: 5, under: oma ? "#c08a74" : "#c99282" }); });
  [-1, 1].forEach((g) => { const e = P(g * 36, 0, 84), far = 1 - 0.42 * Math.max(0, g * s), inner = -g; if (e[2] > -10) o += browF(e[0], eyeY - (oma ? 24 : 30), ew * far * 1.05, { ...fe, col: oma ? C.oHairS : C.hairS, bw: oma ? 5 : 9 }, inner); });
  const nx = P(0, 0, 88)[0], nd = fx >= 0 ? 1 : -1;
  o += strokeP(`M${f(nx - nd * 2)},26 Q${f(nx + nd * 10 + fx * 8)},44 ${f(nx + nd * 2)},50 Q${f(nx - nd * 6)},52 ${f(nx - nd * 12)},48`, 4.5, C.skinS) + `<circle cx="${f(nx)}" cy="44" r="9" fill="${A.blush}" opacity="${oma ? 0.2 : 0.4}"/>`;
  const mx = P(0, 0, 92)[0];
  o += mouthF(mx, oma ? 70 : 76, (oma ? 20 : 22) * (0.75 + 0.25 * Math.abs(c)), { ...fe, lip: oma ? "#94504a" : "#a45a50", lw: 4.5 });
  if (oma) {
    // round glasses, wrinkles, the white hair parted and pulled back
    [-1, 1].forEach((g) => { const e = P(g * 36, 0, 84), far = 1 - 0.42 * Math.max(0, g * s); o += `<ellipse cx="${f(e[0])}" cy="${eyeY}" rx="${f(25 * far)}" ry="24" fill="#ffffff" fill-opacity="0.1" stroke="${C.glass}" stroke-width="5"/>`; o += strokeP(`M${f(e[0] + g * 26 * far)},${eyeY - 2} L${f(P(g * 86, 0, 20)[0])},${eyeY - 6}`, 4, C.glass); });
    o += strokeP(`M${f(ex(-36) + 22)},${eyeY - 4} Q${f(nx)},${eyeY - 12} ${f(ex(36) - 22)},${eyeY - 4}`, 4, C.glass);
    o += strokeP(`M${f(nx - 30)},-40 q30,-7 60,0 M${f(nx - 22)},-54 q22,-5 44,0 M${f(mx - 30)},56 q-6,14 -2,24 M${f(mx + 30)},56 q6,14 2,24`, 3, C.skinS);
    [-1, 1].forEach((g) => { const e = P(g * 64, 0, 64); if (e[2] > 0) o += strokeP(`M${f(e[0])},${eyeY + 2} l${g * 10},2 M${f(e[0])},${eyeY + 10} l${g * 9},6`, 3, C.skinS); });
    o += `<path d="M${-rx - 4},-4 C${-rx - 10},-130 ${rx + 10},-130 ${rx + 4},-4 Q${rx - 6},-50 ${f(rx * 0.5)},-66 Q${f(fx * 30)},-86 ${f(fx * 30)},-86 Q${f(fx * 30)},-86 ${-rx * 0.5},-66 Q${-rx + 6},-50 ${-rx - 4},-4 Z" fill="${C.oHair}" ${sk(iw)}/>`;
    o += [-0.8, -0.5, -0.2, 0.2, 0.5, 0.8].map((u) => strokeP(`M${f(fx * 30 + u * 14)},-84 Q${f(u * rx * 0.9)},-80 ${f(u * rx * 1.04)},-20`, 3.5, C.oHairS)).join("") + [-0.65, -0.35, 0.35, 0.65].map((u) => strokeP(`M${f(fx * 30 + u * 20)},-80 Q${f(u * rx * 0.95)},-72 ${f(u * rx * 1.0)},-30`, 5, C.oHairL ?? "#f8f6f8", `opacity="0.9"`)).join("") + strokeP(`M${f(fx * 30)},-88 L${f(fx * 30)},-64`, 4, C.oSkinS);
  } else {
    [-1, 1].forEach((g) => { for (let i = 0; i < 5; i++) { const e = P(g * (36 + jit(i * 3 + g, 16)), 0, 74); if (e[2] > 0) o += `<circle cx="${f(e[0])}" cy="${f(44 + jit(i * 7 + g, 9))}" r="2.6" fill="#c2805e" opacity="0.55"/>`; } });
    // fringe under the beanie, sideburns at the ears
    o += [-70, -45, -18, 10, 38, 64].map((l, i) => { const e = P(l, 0, Math.sqrt(Math.max(0, rx * rx - l * l)) * 0.95); return e[2] > -5 ? `<path d="M${f(e[0] - 15)},-50 Q${f(e[0] - 4)},${f(-14 + 8 * hash(i))} ${f(e[0] + 10 + fx * 6)},${f(-22 + 6 * hash(i + 2))} Q${f(e[0] + 6)},-40 ${f(e[0] + 16)},-50 Z" fill="${C.hair}" ${sk(iw * 0.8)}/>` : ""; }).join("");
    o += beanie(fx, c, C, iw, false);
  }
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
    const sw = Math.sin(t * 1.3 + i * 0.7) * 10 + jit(i * 3.3, 6), L = 150 + 70 * hash(i * 1.7), x0 = base[0], y0 = base[1], dx = x0 * 0.22 + sw;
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
    if (sh > 0.05) o += `<path d="M${f(L[0] + 14)},${my - 4} Q${f(mx)},${f(my - 14)} ${f(R[0] - 14)},${my - 4} Q${f(mx + 6)},${f(my + 30 + sh * 46)} ${f(L[0] + 14)},${my - 4} Z" fill="${C.auMouth}" ${sk(iw)}/>`;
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
  lukas: { hipY: -912, hipW: 88, thigh: 425, shin: 410, ank: 80, spine: 470, shW: 174, up: 280, fo: 250, palm: 0.42, headUp: 170, headK: 1.16, upW: 114, legW: [140, 116, 104],
    sec: [[-170, 184, 150], [0, 168, 128], [150, 158, 118], [320, 182, 130], [430, 180, 116]] },
  oma: { hipY: -800, hipW: 90, thigh: 380, shin: 365, ank: 55, spine: 450, shW: 160, up: 265, fo: 235, palm: 0.4, headUp: 160, headK: 1.12, upW: 100, legW: [120, 92, 80],
    sec: [[-470, 262, 214], [-180, 222, 176], [0, 206, 160], [180, 182, 142], [340, 188, 138], [430, 180, 116]] },
};
const BOOT = [[-58, -118], [48, -118], [66, -34], [140, 6], [168, 48], [160, 80], [-72, 80], [-80, 26]];

function rigJoints(B, st, t) {
  const pose = st.pose ?? (st.step != null ? "walk" : "stand"), bend = clamp(st.bend || 0), run = pose === "run";
  const br = Math.sin((t / (2.6 - 1.2 * clamp(st.fear || st.strain || bend))) * TAU + (st.breath || 0));
  let hipY = B.hipY + bend * 230, lean = st.lean ?? (5 + bend * 30), ankL, ankR, poleL = [0, 0, 1], poleR = [0, 0, 1], hipZ = 0;
  const p = st.step ?? 0;
  if (pose === "walk" || run) {
    const stride = (run ? 520 : 270) * (1 - 0.45 * bend), lift = (run ? 170 : 70) * (1 - 0.4 * bend);
    const leg = (ph) => { const u = ((ph / TAU) % 1 + 1) % 1, st_ = u < 0.58; const v = st_ ? u / 0.58 : (u - 0.58) / 0.42; return st_ ? [stride * (0.5 - v), 0] : [stride * (-0.5 + v * v * (3 - 2 * v)), Math.sin(Math.PI * v) * lift]; };
    const a = leg(p), b = leg(p + Math.PI);
    ankL = [B.hipW + 8, -B.ank - a[1], a[0]]; ankR = [-B.hipW - 8, -B.ank - b[1], b[0]];
    hipY += (run ? 30 : 18 + 52 * bend) * (0.5 + 0.5 * Math.cos(2 * p)) + (run ? 40 : 0);   // the knees dip at every foot plant
    if (run) lean = st.lean ?? 16;
  } else if (pose === "crouch") { hipY = -430; lean = st.lean ?? 24; ankL = [150, -B.ank, 40]; ankR = [-140, -B.ank, -60]; hipZ = -120; }
  else if (pose === "kneel") { hipY = -480 + (st.sink || 0) * 60; lean = st.lean ?? 30; ankL = [130, -B.ank, 300]; ankR = [-110, -40, -420]; poleR = [0, 1, 0.6]; }
  else if (pose === "fall") { hipY = -470; lean = st.lean ?? 62; ankL = [120, -40, -380]; ankR = [-120, -40, -390]; poleL = poleR = [0, 1, 0.6]; hipZ = 40; }
  else { ankL = [B.hipW + 14, -B.ank, 10 + (st.wt || 0) * 30]; ankR = [-B.hipW - 14, -B.ank, -10]; hipY += 10; }
  const L = rad(lean), Tl = rad(st.tilt || 0), hip = [Math.sin(Tl) * 20, hipY, hipZ];
  const sp = (h) => [hip[0] + h * Math.sin(Tl), hip[1] - h * Math.cos(L) * Math.cos(Tl), hip[2] + h * Math.sin(L)];
  const up = [Math.sin(Tl) * 0, -Math.cos(L), Math.sin(L)], fwd = [0, Math.sin(L), Math.cos(L)];
  const shY = B.spine - 30, shrug = (st.shrug || 0) * 30 + br * 4;
  const shL = add(sp(shY), [B.shW, -shrug, -10]), shR = add(sp(shY), [-B.shW, -shrug, -10]);
  const neck = sp(B.spine + 20), lh = rad(lean * 0.45 + (st.nod || 0) - (run ? 10 : 0)), head = add(neck, [Math.sin(rad(st.headTilt || 0)) * B.headUp, -B.headUp * Math.cos(lh), B.headUp * Math.sin(lh)]);
  const hL = add(hip, [B.hipW, 0, 0]), hR = add(hip, [-B.hipW, 0, 0]);
  const kL = ik3(hL, ankL, B.thigh, B.shin, poleL), kR = ik3(hR, ankR, B.thigh, B.shin, poleR);
  const J = { hip, sp, up, fwd, shL, shR, neck, head, hL, hR, kL: kL.j, kR: kR.j, aL: kL.b, aR: kR.b, br, lean, pose, p, run, bend };
  // wrists: swing by default, else st.wL / st.wR
  const sw = pose === "walk" || run ? Math.sin(p) * (run ? 260 : 120) * (1 - bend * 0.5) : 0;
  const defW = (g, sh) => add(sh, [g * (34 + bend * 20), B.up + B.fo - 40 - (run ? 200 : 0), g > 0 ? -sw + bend * 80 : sw + bend * 80]);
  const wt = (w, g, sh) => (typeof w === "function" ? w(J) : w) ?? defW(g, sh);
  const wL = wt(st.wL, 1, shL), wR = wt(st.wR, -1, shR);
  const eL = ik3(shL, wL, B.up, B.fo, st.elL ?? [0.5, 0.4, -1]), eR = ik3(shR, wR, B.up, B.fo, st.elR ?? [-0.5, 0.4, -1]);
  Object.assign(J, { eL: eL.j, eR: eR.j, wL: eL.b, wR: eR.b });
  return J;
}

// the rider's joints, in the carrier's frame (O = his upper back). Limbs are placed joint by joint (no IK), so the arms
// always come OVER his shoulders and the legs always wrap round his waist.
function riderJoints(J, B, r, t) {
  const sec = B.sec, bb = sec[3][2], packed = r.packed ?? true, PK = packed ? 112 : 0;
  const O = J.sp(400), up = J.up, fwd = J.fwd, lat = [1, 0, 0];
  const lift = clamp(r.lift || 0), wgt = clamp(r.weight ?? 0.5), lean = clamp(r.lean || 0), g = r.side ?? 1, grip = clamp(r.grip ?? 0.6);
  const F = (x, u, w) => add(add(add(O, scl(lat, x)), scl(up, u + lift * 520)), scl(fwd, w - lift * 300));
  const brC = Math.sin(t * 1.7 + 1) * 8, hun = wgt * 24;
  const pelvis = F(0, -150 - hun, -(bb + PK + 40)), mid = F(0, 20 - hun, -(bb + PK + 66 + hun)), chest = F(g * 10 * lean, 150 - hun + brC * 0.3, -(bb + 70 + PK * 0.45 + hun)), neck = F(g * 40 * lean, 246 - hun, lerp(-(bb * 0.55), 10, lean));
  const headC = F(g * lerp(-26, 152, lean), lerp(372, 318, lean) + brC * 0.2 - hun, lerp(-86, 64, lean));
  const sL = F(126, 186 - hun, -(bb + 50)), sR = F(-126, 186 - hun, -(bb + 50));
  const arms = r.arms ?? "chest", sl = clamp(r.slide ?? 1), gp = 1 - grip * 0.3;
  const A2 = {   // [elbowL, wristL, elbowR, wristR] for side g = 1 (head over his left shoulder); mirrored for g = -1
    chest: [F(186, 150, 6), F(-36 * gp, 74, bb + 26), F(-186, 150, 6), F(42 * gp, 30, bb + 30)],
    shoulders: [F(236, 120, -110), F(172, lerp(110, 50, sl), lerp(-30, 120, sl)), F(-236, 120, -110), F(-172, lerp(110, 50, sl), lerp(-30, 120, sl))],
    reach: [F(190, 330, 220), F(150, 400, 560), F(-190, 330, 220), F(-150, 400, 560)],
    throat: [F(184, 150, 24), F(-60, 146, bb * 0.66), F(-186, 140, 6), F(44 * gp, 100, bb + 30)],
    neck: [F(206, 112, 10), F(-54, 112, bb + 20), F(-206, 112, 10), F(60, 96, bb + 26)],
    up: [F(270, 400, -220), F(340, 620, -300), F(-270, 400, -220), F(-340, 620, -300)],
  }[arms];
  const mir = (p) => { const q = sub(p, O), lx = dot(q, lat); return sub(p, scl(lat, 2 * lx)); };
  const [eL, wL, eR, wR] = g > 0 ? A2 : [mir(A2[2]), mir(A2[3]), mir(A2[0]), mir(A2[1])];
  const hipL = F(84, -150 - hun, -(bb + PK + 40)), hipR = F(-84, -150 - hun, -(bb + PK + 40));
  const off = lift > 0.3;
  const kL = off ? F(170, -420, -300) : F(206, -300 - hun * 0.5, -24), kR = off ? F(-170, -420, -300) : F(-206, -300 - hun * 0.5, -24);
  const aLeg = off ? F(150, -640, -200) : F(-30, -350, bb + 34), aRg = off ? F(-150, -640, -200) : F(34, -330, bb + 30);
  return { O, F, up, fwd, pelvis, mid, chest, neck, headC, sL, sR, eL, wL, eR, wR, hipL, hipR, kL, aLeg, kR, aRg, lift, fade: clamp(r.fade || 0) };
}

// draw the rider's parts as depth-sorted items
function riderItems(R, r, Pj, C, iw, t, yaw) {
  const items = [], S = (p) => Pj(p);
  // its torso: a thin hunched body, knobbly spine
  const chain = [R.pelvis, R.mid, R.chest, R.neck], wid = [[84, 56], [66, 54], [128, 78], [38, 32]];
  const c = Math.cos(rad(yaw)), s = Math.sin(rad(yaw));
  const ext = (a, b) => Math.sqrt((a * c) ** 2 + (b * s) ** 2);
  const pts = chain.map(S), L = [], Rr = [];
  for (let i = 0; i < pts.length; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, e = ext(...wid[i]); L.push([pts[i][0] - nx * e, pts[i][1] - ny * e]); Rr.unshift([pts[i][0] + nx * e, pts[i][1] + ny * e]); }
  const body = loop([...L, ...Rr]);
  let tor = `<path d="${body}" fill="${C.au}" ${sk(iw)}/>`;
  const id = uid("ab"); tor += `<clipPath id="${id}"><path d="${body}"/></clipPath><g clip-path="url(#${id})">${strokeP(smooth(Rr), 70, C.auS, `opacity="0.55"`)}</g>`;
  // vertebrae along its back (seen when its back faces us), ribs on the side
  for (let i = 0; i < 11; i++) { const u = i / 10, a = i < 5 ? R.pelvis : R.mid, b = i < 5 ? R.mid : R.chest, v = i < 5 ? u * 2 : (u - 0.5) * 2, q = add(scl(a, 1 - v), scl(b, v)), wb = lerp(70, 86, u), bk = add(q, scl(R.fwd, -wb - 4)), sp = S(bk), cen = S(q); if (i % 2 === 0 && sp[2] > cen[2] - 40) tor += `<ellipse cx="${f(sp[0])}" cy="${f(sp[1])}" rx="${f(11 - u * 2)}" ry="8" fill="${C.auL}" ${sk(iw * 0.6)}/>`; }
  for (let i = 0; i < 5; i++) { const q = add(scl(R.mid, 0.9 - i * 0.2), scl(R.chest, 0.1 + i * 0.2)), sd = s > 0 ? -1 : 1, a = S(add(add(q, [sd * 80, 0, 0]), scl(R.fwd, 40))), b = S(add(add(q, [sd * 80, 0, 0]), scl(R.fwd, -50))); tor += strokeP(`M${pp(a)} Q${f((a[0] + b[0]) / 2)},${f((a[1] + b[1]) / 2 + 22)} ${pp(b)}`, 5, C.auD, `opacity="${Math.abs(s) > 0.4 ? 0.55 : c < -0.3 ? 0 : 0.3}"`); }
  if (c < -0.3) [-1, 1].forEach((g) => { const a = S(add(R.chest, [g * 60, 10, 0])), b = S(add(R.chest, [g * 30, 90, 0])); tor += `<path d="M${f(a[0])},${f(a[1])} L${f(a[0] + g * 34)},${f(a[1] + 30)} L${pp(b)} Z" fill="${C.auS}" opacity="0.5"/>`; });
  items.push({ d: S(R.chest)[2] + 1, svg: tor, rider: 1 });
  // arms: upper (shoulder -> elbow), forearm + hand (attachedArm, narrowed: the long corpse hand)
  [[R.sL, R.eL, R.wL, 1], [R.sR, R.eR, R.wR, -1]].forEach(([sh, el, wr, g]) => {
    const a = S(sh), e = S(el), w = S(wr), up = seg(a, e, 50, 40, C.au, iw, [1, 0]);
    const pose = r.arms === "up" ? "open" : r.arms === "shoulders" ? "palm" : "palm";
    const fa = foreArm(e, w, { scale: 0.46, sleeve: C.au, skin: C.au, pose, sq: 0.58, bare: 1, mirror: (g > 0) !== (s >= 0) });
    const elC = `<circle cx="${f(e[0])}" cy="${f(e[1])}" r="21" fill="${C.au}"/>` + strokeP(`M${f(e[0] - 12)},${f(e[1] - 6)} q10,6 20,0`, 3, C.auS);
    items.push({ d: (a[2] + e[2]) / 2, svg: up.ink + `<circle cx="${f(e[0])}" cy="${f(e[1])}" r="${f(21 + iw / 2)}" fill="${INK}"/>` + up.fill, rider: 1 });
    items.push({ d: (e[2] + w[2]) / 2 + 2, svg: fa + elC, rider: 1 });
  });
  // legs clamped round his waist: thigh, shin, a long foot
  [[R.hipL, R.kL, R.aLeg, 1], [R.hipR, R.kR, R.aRg, -1]].forEach(([hp, kn, an, g]) => {
    const a = S(hp), k = S(kn), b = S(an), th = seg(a, k, 62, 48, C.au, iw, [1, 1]), sh = seg(k, b, 48, 34, C.au, iw, [0, 1]);
    const dir = [b[0] - k[0], b[1] - k[1]], dl = Math.hypot(...dir) || 1, ft = [b[0] + dir[0] / dl * 80, b[1] + dir[1] / dl * 80];
    const foot = `<path d="M${pp(b)} L${pp(ft)}" ${sk(34 + iw)}/>` + strokeP(`M${pp(b)} L${pp(ft)}`, 34, C.au) + strokeP(`M${f(ft[0] - 6)},${f(ft[1] - 14)} l10,6 M${f(ft[0] - 6)},${f(ft[1] + 2)} l10,4`, 3, C.auS);
    items.push({ d: (a[2] + k[2] + b[2]) / 3, svg: th.ink + sh.ink + th.fill + sh.fill + foot + `<circle cx="${pp(k)}" r="0" />`.replace(`cx="${pp(k)}"`, `cx="${f(k[0])}" cy="${f(k[1])}"`) + strokeP(`M${f(k[0] - 14)},${f(k[1] - 4)} q14,10 28,0`, 3.5, C.auS), rider: 1 });
  });
  // the neck (attachedNeck) + the head
  const hc = S(R.headC), nk = S(R.neck), hy = yaw + (r.face || 0), tilt = (r.tilt ?? 0) + (r.lean || 0) * (r.side ?? 1) * -8;
  const neck = attachedNeck({ base: { x: nk[0], y: nk[1] }, head: { x: hc[0], y: hc[1] }, rot: tilt, scale: 1, jaw: 70, wTop: 26, wBot: 34, skin: C.au, skinS: C.auS, lw: iw });
  const torD = items[0].d; if (!r.noHead) items.push({ d: Math.max(hc[2] + 3, torD + 0.5), svg: neck + `<g transform="translate(${f(hc[0])},${f(hc[1])}) rotate(${f(tilt)})">${auHead(hy, { ...r, lightSide: r.lightSide ?? 1 }, C, iw, t)}</g>`, rider: 1, head: 1 });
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
    const fl = an[1] > -B.ank - 10, side = Math.abs(s) > 0.45, gs = s >= 0 ? 1 : -1, footRot = J.pose === "kneel" && g < 0 ? 60 : J.pose === "fall" ? 70 : 0;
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
  const top = [[nk[0] - nx * ne * 1.9, nk[1] - ny * ne * 1.9 + 30], [nk[0] - nx * ne, nk[1] - ny * ne], [nk[0] + nx * ne, nk[1] + ny * ne], [nk[0] + nx * ne * 1.9, nk[1] + ny * ne * 1.9 + 30]];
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
    if ((st.dents || 0) > 0) [-1, 1].forEach((g) => { const q = surf(g * 118, 345, c < 0 ? -0.75 : 0.75); if (true) { const dd = st.dents, rot = g * -12;
      dentSvg += `<g transform="translate(${f(q[0])},${f(q[1])}) rotate(${rot})" opacity="${op(dd)}"><ellipse cx="0" cy="34" rx="58" ry="40" fill="${C.parkaS}"/>` + [-39, -13, 13, 39].map((fx2, i) => `<path d="M${fx2},10 L${fx2 + (i - 1.5) * 4},${-60 - (i === 1 || i === 2 ? 14 : 0)}" stroke="${C.parkaS}" stroke-width="24" stroke-linecap="round"/>`).join("") + `<path d="M-52,40 L-86,8" stroke="${C.parkaS}" stroke-width="24" stroke-linecap="round"/>` +
        [-39, -13, 13, 39].map((fx2, i) => `<path d="M${fx2 + 12},12 L${fx2 + 12 + (i - 1.5) * 4},${-58 - (i === 1 || i === 2 ? 14 : 0)}" stroke="${C.parkaL}" stroke-width="5" stroke-linecap="round" opacity="0.8"/>`).join("") + `<path d="M-60,70 Q0,86 56,66" stroke="${C.parkaL}" stroke-width="5" fill="none" opacity="0.7"/>` +
        [-39, -13, 13, 39].map((fx2, i) => `<circle cx="${fx2 + (i - 1.5) * 4 + jit(i, 6)}" cy="${-70 - (i === 1 || i === 2 ? 14 : 0)}" r="9" fill="${C.snow}" opacity="0.9"/>`).join("") + `</g>`; } });
  } else {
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
  const sleeve = cloth, armSvg = (sh, el, wr, g, pose, bar) => {
    const a = S(sh), e = S(el), w = S(wr), up = seg(a, e, B.upW, B.upW * 0.86, sleeve, iw, [0, 0]);
    const fa = foreArm(e, w, { scale: B.palm, sleeve, skin: C.skin === undefined ? A.skin : (oma ? C.oSkin : C.skin), pose, bar, mirror: (g > 0) !== (s >= 0 ? c >= 0 : c < 0) });
    const ec = `<circle cx="${f(e[0])}" cy="${f(e[1])}" r="${f(B.upW * 0.43 + iw / 2)}" fill="${INK}"/>`, ef = `<circle cx="${f(e[0])}" cy="${f(e[1])}" r="${f(B.upW * 0.43)}" fill="${sleeve}"/>`;
    const dx2 = w[0] - e[0], dy2 = w[1] - e[1], dd = Math.hypot(dx2, dy2) || 1, cr = strokeP(`M${f(e[0] - dy2 / dd * 20 + dx2 / dd * 6)},${f(e[1] + dx2 / dd * 20 + dy2 / dd * 6)} q${f(dx2 / dd * 18)},${f(dy2 / dd * 18)} ${f(-dy2 / dd * 26)},${f(dx2 / dd * 26)}`, 4, clothS, `opacity="0.8"`);
    return { d: (a[2] + e[2] + w[2]) / 3 + 1, svg: up.ink + ec + fa + up.fill + ef + cr + strokeP(`M${f(a[0])},${f(a[1])} L${f((a[0] + e[0]) / 2)},${f((a[1] + e[1]) / 2)}`, B.upW * 0.25, clothS, `opacity="0.35"`) };
  };
  items.push(armSvg(J.shL, J.eL, J.wL, 1, st.poseL ?? "open", st.barL), armSvg(J.shR, J.eR, J.wR, -1, st.poseR ?? "open", st.barR));
  // neck + scarf ring + head
  const hc = S(J.head), nb = S(J.sp(B.spine + 10)), hy = yaw + (st.turn || 0), tilt = (st.headTilt || 0) + (st.strain || 0) * Math.sin(t * 30) * 0.8;
  const HK = B.headK, skin = oma ? C.oSkin : C.skin, skinS = oma ? C.oSkinS : C.skinS;
  let hs = attachedNeck({ base: { x: nb[0], y: nb[1] }, head: { x: hc[0], y: hc[1] }, rot: tilt, scale: HK, jaw: 80, wTop: 34, wBot: 44, skin, skinS, lw: iw });
  if (!oma) { const ring = []; for (let i = 0; i <= 16; i++) { const a = i / 16 * TAU, q = S(add(J.sp(B.spine + 30), add([Math.sin(a) * 78, 0, 0], scl(J.fwd, Math.cos(a) * 70)))); ring.push([q[0], q[1]]); }
    hs += `<path d="${loop(ring)}" fill="none" stroke="${INK}" stroke-width="${f(62 + iw * 2)}" stroke-linejoin="round"/><path d="${loop(ring)}" fill="none" stroke="${C.scarf}" stroke-width="62" stroke-linejoin="round"/>` + strokeP(loop(ring), 7, C.scarfB, `transform="translate(0,-16)"`) + strokeP(loop(ring), 7, C.scarfB, `transform="translate(0,14)"`) + strokeP(loop(ring), 56, C.scarfS, `stroke-dasharray="3 11" opacity="0.55"`) + strokeP(loop(ring), 10, C.scarfS, `opacity="0.5" transform="translate(0,28)"`); }
  else { const cl = [[-70, 0], [0, 26], [70, 0]].map(([l, d2]) => S(add(J.sp(B.spine + 20), add([l, 0, 0], scl(J.fwd, 40 + d2))))); hs += `<path d="M${pp(cl[0])} Q${f(cl[1][0])},${f(cl[1][1] + 30)} ${pp(cl[2])} L${f(cl[2][0])},${f(cl[2][1] - 16)} Q${f(cl[1][0])},${f(cl[1][1] + 4)} ${f(cl[0][0])},${f(cl[0][1] - 16)} Z" fill="${C.blouse}" ${sk(iw)}/>`; }
  const hst = { ...st, kind };
  hs += `<g transform="translate(${f(hc[0])},${f(hc[1])}) rotate(${f(tilt)}) scale(${HK})">${headLukas(hy, hst, C, iw / HK)}</g>`;
  items.push({ d: S(J.head)[2] + 8, svg: hs, head: 1 });
  // the rider
  let R = null, rh = null;
  if (st.rider) { const r = { ...st.rider, packed: (st.pack ?? "on") === "on" }; R = riderJoints(J, B, r, t); const ri = riderItems(R, r, S, C, iw, t, yaw); rh = ri.head; items.push(...ri.items.map((it) => ({ ...it, svg: (R.fade > 0 ? `<g opacity="${op(1 - R.fade)}">${it.svg}</g>` : it.svg) }))); }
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
  const lean = 18 + 22 * stand, L = rad(lean), base = -880 * lerp(0.62, 1, stand);
  const J = { sp: (h) => [0, base - h * Math.cos(L), h * Math.sin(L) - 120], up: [0, -Math.cos(L), Math.sin(L)], fwd: [0, Math.sin(L), Math.cos(L)] };
  const r = { ...st, packed: false };
  const R = riderJoints(J, BODY.lukas, r, t);
  // no carrier: arms hang long, legs stand bent
  const Pj = proj(yaw);
  const F = R.F;
  if (stand > 0) {
    const ik = (h, a, l1, l2, pole) => ik3(h, a, l1, l2, pole);
    const fL = [130, -20, 120], fR = [-130, -20, 60];
    const lL = ik(R.hipL, fL, 380, 380, [0.3, 0, 1]), lR = ik(R.hipR, fR, 380, 380, [-0.3, 0, 1]); Object.assign(R, { kL: lL.j, aLeg: lL.b, kR: lR.j, aRg: lR.b });
    const aL = ik(R.sL, add(R.sL, [60, 520, 160]), 300, 320, [0.6, -0.2, -1]), aR = ik(R.sR, add(R.sR, [-60, 520, 200]), 300, 320, [-0.6, -0.2, -1]); Object.assign(R, { eL: aL.j, wL: aL.b, eR: aR.j, wR: aR.b });
  }
  const it = riderItems(R, r, Pj, C, iw, t, yaw);
  it.items.sort((a, b) => a.d - b.d);
  const kk = k / 10, fl = st.flip ?? 1, inner = it.items.map((i) => i.svg).join("");
  return { svg: `<g transform="translate(${f(x)},${f(y)}) scale(${f(kk * fl)},${f(kk)})">${inner}</g>`, inner, head: { x: x + it.head[0] * kk * fl, y: y + it.head[1] * kk }, k };
}

// ---------------------------------------------------------------- the little dog (mm, feet at 0, side view faces +x)
// a fur outline: a smooth closed shape with a soft zig-zag edge
function furShape(pts, amp, seed, col, iw, extra = "") {
  const N = pts.length * 4, smoothPts = [];
  for (let i = 0; i < N; i++) { const u = i / N * pts.length, i0 = Math.floor(u), v = u - i0, p0 = pts[(i0 - 1 + pts.length) % pts.length], p1 = pts[i0 % pts.length], p2 = pts[(i0 + 1) % pts.length], p3 = pts[(i0 + 2) % pts.length];
    const cr = (a, b, c2, d) => 0.5 * ((2 * b) + (-a + c2) * v + (2 * a - 5 * b + 4 * c2 - d) * v * v + (-a + 3 * b - 3 * c2 + d) * v * v * v);
    smoothPts.push([cr(p0[0], p1[0], p2[0], p3[0]), cr(p0[1], p1[1], p2[1], p3[1])]); }
  const cx = smoothPts.reduce((a, p) => a + p[0], 0) / N, cy = smoothPts.reduce((a, p) => a + p[1], 0) / N;
  const out = smoothPts.map((p, i) => { const dx = p[0] - cx, dy = p[1] - cy, d = Math.hypot(dx, dy) || 1, a2 = i % 2 ? amp * (0.6 + 0.6 * hash(seed + i)) : -amp * 0.2; return [p[0] + dx / d * a2, p[1] + dy / d * a2]; });
  return `<path d="${loop(out)}" fill="${col}" ${sk(iw)} ${extra}/>`;
}
export function dog(st = {}, t = 0) {
  const k = st.k ?? 4, x = st.x ?? 540, y = st.y ?? 1700, iw = st.iw ?? inkW(k) * 0.9, C = T(A, st.night || 0, st.tint), sit = clamp(st.sit ?? 0), view = st.view ?? "side";
  const wag = Math.sin(t * (st.wagSpeed ?? 11)) * (st.wag ?? 1), blink = st.blink || 0, br = Math.sin(t * 4.2) * 4;
  let o = "";
  if (view === "front") {
    // sitting, facing us: chest bib, front legs, haunches either side, head with one ear up and one flopped
    const tl = st.tilt ?? 8;
    o += `<ellipse cx="0" cy="6" rx="190" ry="26" fill="#141a44" opacity="0.35"/>`;
    o += strokeP(`M120,-40 Q${f(200 + wag * 40)},${f(-120 + Math.abs(wag) * 10)} ${f(170 + wag * 70)},-200`, 40 + iw * 2, INK) + strokeP(`M120,-40 Q${f(200 + wag * 40)},${f(-120 + Math.abs(wag) * 10)} ${f(170 + wag * 70)},-200`, 40, C.dog);
    o += furShape([[-150, -10], [-170, -110], [-110, -170], [110, -170], [170, -110], [150, -10]], 14, 3, C.dogS, iw);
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
    if (sit > 0.5) o += furShape([[-170, -30], [-160, -150], [-80, -190], [-20, -110], [-30, -30]], 12, 21, C.dog, iw) + strokeP(`M-150,-130 q40,-30 90,-20`, 5, C.dogS, `opacity="0.7"`);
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
