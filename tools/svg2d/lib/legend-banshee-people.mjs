// Legend "The Banshee": the PEOPLE (Nora, Granny, the viewer's feet, the people's props), code-drawn SVG, prefix BP.
// Typed from storyboards/series/legend/banshee/DESIGN-PEOPLE.md sections 0, 2-7 (Fable 5.2, 3 Dec 2026). Section 1 (the Banshee) is a
// second round: banshee() here is a GREY STAND-IN of the right size so boards can be laid out. First-folklore look: slim, small heads,
// almond eyes with small pupils, thin ink outlines #1a1328 (1.1-1.3 outer, 0.6-0.8 inner), flat fill + ONE shade tone.
//
// UNITS. Everything is drawn in cm, origin = midpoint between the soles, feet at 0, UP = -y (rig units of legend.mjs). A figure call
// wraps itself: nora({ x, y, k, ... }) puts the origin at screen px (x, y) and draws k px per cm (default 10: Nora = 1400 px tall).
// Call resetIds() once per frame (clip-path ids). No Math.random, no clock: time comes in as st.t, the rest is hash().
//
// EXPORTS
//   resetIds()
//   nora(st), granny(st)  -> { svg, A } . A = anchors in SCREEN px: A.R / A.L { x, y, ang } = wrist and hand direction (deg, 0 = fingers
//       up the screen, + clockwise) of her right / left hand, A.head = head centre, A.hold = where a prop held by that hand goes (see GRIP).
//       st (defaults):
//         x, y (0), k (10), flip (false: mirror on screen), key (-1 light from screen-left, +1 from screen-right: shade on the other side),
//         light 'W' warm room | 'F' fire only | 'E' embers + moon | 'M' morning | 'D' day mist ('W'; nora costume day => 'D')
//         view 'front' | '3q' (45 deg) | 'side' (90) | 'back' (180) or yaw in degrees (face direction, 0 = at the camera, + = to screen-right)
//         pose  a preset name from NORA_POSES / GRANNY_POSES (below) whose fields are overridden by the same-named keys of st
//         expr  a key of NORA_KEYS / GRANNY_KEYS (or an object of face fields); face fields can also be given directly (open, look, ...)
//         costume (nora) 'night' | 'day'     comb (nora day) true = the silver comb's back shows 2 above the apron pocket
//         twist deg (shoulders turn vs hips) lean deg (forward) hip [lat, fwd, up] (hip shift, cm) headTurn deg  headTilt deg  headNod deg
//         W: { R: [lat, up, fwd], L: [...] } wrist targets in the body frame (cm; lat + = her LEFT, fwd + = the way she faces, up = height
//            above the floor); the arm lengths NEVER change (two-bone solve), a target out of reach stops at full stretch
//         E: { R, L } elbow pole hints [lat, up, fwd] (the elbow bends toward this offset; default down and a little out)
//         H: { R: 'open', L: 'grip' } hand pose (open grip palm point pinch hold), HA: { R, L } wrist bend deg, hand 'mitt' (default, wide /
//            medium shots) | 'simple' (close shots, lobes)       under: { R: true } draw that arm behind the torso
//         legs: { R: { K, A }, L: {...} } knee / ankle targets [lat, up, fwd], foot yaw footR / footL deg, heel (cm raise), seated, kneel...
//         t seconds, breathe 0-1, hairSwing deg, shawlSlip 0-1, tremble 0-1, palmMarks 0-1, hairStuck 0/1, unbind (granny) 0-1, ...
//   noraBed(st)   Nora in bed (shots 1, 2, 5): origin = the pillow's top face under her head, + x toward the foot; draws her, the hair fan, the
//                 pillow-corner hand; the quilt belongs to the set (st.quilt true draws a grey stand-in for sheets only)
//   noraHead(st) grannyHead(st)   the head alone, origin = head centre (close shots, sheets): st { yaw, expr, light, k, x, y }
//   noraPalms(st)   shot 29: both palms 70 % of the frame width, comb dents (palmMarks 0-1), the tear
//   feet(st)        section 4: the viewer's trainers seen from above (shots 40-41). st { x, y, k, step 0-1, phase ... }, origin = between the feet
//   banshee(st)     GREY STAND-IN (section 1 is built in round 2): 212 cm upright / bent double, hair 270, same call shape as nora().
//   Props, each returns svg in cm, origin = the grip point named under GRIP (draw it at the hand's A.hold, rotated as the hand is):
//     silverComb(o)  o { light, glint 0-1 (the wedge position), sparkle 0-1, hairs: 'white'|'grey'|null, hairLen (cm, 30), reach 0-1 (hairReach),
//                    reachDeg (screen direction the free ends lean toward), wet, dir (deg, hair hang direction, 90 = down) }   11 x 8.5 cm
//     tongs(o)       o { state 'whole'|'crushed', heat 0-1, cool 0-1 (crushed grooves), squeeze 0-1 (pads shut), rag (true), light, steam }  68 / 60 cm
//     woodenComb(o)  o { light, thread (cm, 10) }   14 x 6.2 cm      knitting(o) { light, loop (-1..1 needle phase), ball: [x, y] | null }
//   GRIP: where each prop's origin sits, and the hand's hold point (hand units x hs/5):
//     silverComb  origin = centre of the back's tooth line (back above, teeth below, +y down). H5 'hold': thumb on the back at (0,-1.4).
//                 H4 'pinch' holds the left scroll end at (-5,-1.7). H3 'palm': comb lies across the palm, centre = palm centre.
//     tongs       origin = the middle of the rag (the grip), arms run +y; the ring is 7 above. H2 'grip' round the rag.
//     woodenComb  origin = centre of the back's tooth line; H5: the thumb sits in the worn hollow at (-4.7,-1.1).
//   NORA_KEYS, GRANNY_KEYS (every expression key of the spec; a key with several states is an array), NORA_POSES, GRANNY_POSES
//   HAIRS, PAL: colour tables
// Hands: attachedArm (limbs.mjs) look 'simple' / mitt, every neck attachedNeck, every arm logArm (armcheck), every head logHead (headcheck).
import { INK, lerp, clamp, mix, ease, tr, hash, headPath, talkMouth, limb } from "./legend.mjs";
import { attachedArm, attachedNeck, logArm, logHead } from "./limbs.mjs";
export { lerp, clamp, mix, ease, tr, hash, INK };

const f = (v) => +(+v).toFixed(2);
let ID = 0;
export const resetIds = () => { ID = 0; };
const uid = (p) => `${p}${ID++}`;
const R2D = 180 / Math.PI, D2R = Math.PI / 180;
const Z = { sh: 1, rim: null, rimSide: -1 };   // per call: shade side on screen (+1 = right), rim colour
const pt = (a) => `${f(a[0])},${f(a[1])}`;
const cl = (v, a, b) => Math.max(a, Math.min(b, v));

// ------------------------------------------------------------------ svg bits
const inkP = (d, w = 1.1, extra = "") => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const lineP = (d, c, w, extra = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const fillP = (d, c, extra = "") => `<path d="${d}" fill="${c}" ${extra}/>`;
const circ = (x, y, r, c, extra = "") => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${c}" ${extra}/>`;
const ellp = (x, y, rx, ry, c, extra = "") => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${c}" ${extra}/>`;
const polyD = (P, close = true) => `M${P.map(pt).join(" L")}${close ? " Z" : ""}`;
function smoothD(P, closed = false) {
  const n = P.length, get = (i) => closed ? P[(i + n * 4) % n] : P[Math.max(0, Math.min(n - 1, i))], m = closed ? n : n - 1;
  let s = `M${pt(P[0])} `;
  for (let i = 0; i < m; i++) {
    const p0 = get(i - 1), p1 = get(i), p2 = get(i + 1), p3 = get(i + 2);
    s += `C${pt([p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6])} ${pt([p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6])} ${pt(p2)} `;
  }
  return closed ? s + "Z" : s;
}
const NUM = "(-?\\d*\\.?\\d+(?:e-?\\d+)?)";
function bbox(d) {
  const re = new RegExp(`${NUM},${NUM}`, "g"); let m, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  while ((m = re.exec(d))) { const x = +m[1], y = +m[2]; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  return { x0, x1, y0, y1 };
}
// the one flat shade shape: a strip on the shade side (frac of the form's width), clipped to the form; the rim: a strip of light inside the other edge
function form(d, fill, shade, o = {}) {
  let s = `<path d="${d}" fill="${fill}"/>`;
  const b = bbox(d), w = b.x1 - b.x0, dS = o.sh ?? Z.sh;
  const rimC = o.rim === false ? null : (o.rim ?? Z.rim);
  if (shade || rimC) {
    const id = uid("c");
    s += `<clipPath id="${id}"><path d="${d}"/></clipPath>`;
    if (shade) {
      const fr = o.frac ?? 0.33, xe = dS > 0 ? b.x1 - w * fr : b.x0 + w * fr, out = dS > 0 ? b.x1 + 3 : b.x0 - 3;
      s += `<path d="M${f(xe + 1.2 * dS)},${f(b.y0 - 2)} Q${f(xe - 1.6 * dS)},${f((b.y0 + b.y1) / 2)} ${f(xe + 0.8 * dS)},${f(b.y1 + 2)} L${f(out)},${f(b.y1 + 2)} L${f(out)},${f(b.y0 - 2)} Z" fill="${shade}" clip-path="url(#${id})"/>`;
    }
    if (rimC) {
      const id2 = uid("r"), xe = dS > 0 ? b.x0 + w * 0.3 : b.x1 - w * 0.3, out = dS > 0 ? b.x0 - 3 : b.x1 + 3;
      s += `<clipPath id="${id2}"><path d="M${f(out)},${f(b.y0 - 2)} L${f(xe)},${f(b.y0 - 2)} L${f(xe)},${f(b.y1 + 2)} L${f(out)},${f(b.y1 + 2)} Z"/></clipPath><g clip-path="url(#${id})"><g clip-path="url(#${id2})"><path d="${d}" fill="none" stroke="${rimC}" stroke-width="2.4"/></g></g>`;
    }
  }
  if (!o.noInk) s += inkP(d, o.sw ?? 1.2);
  return s;
}
// several parts, ONE ink outline round the merged silhouette (all ink first, then all fills): parts [{ d, fill, shade? }]
function merged(parts, o = {}) {
  const w = o.ink ?? 1.2;
  let s = parts.map((p) => `<path d="${p.d}" fill="${INK}" stroke="${INK}" stroke-width="${f(2 * w)}" stroke-linejoin="round"/>`).join("");
  s += parts.map((p) => form(p.d, p.fill, p.shade ?? o.shade, { noInk: true, frac: p.frac, rim: p.rim ?? o.rim })).join("");
  return s;
}
const clipTo = (d, inner) => { const id = uid("k"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
// tapered tube round a polyline (screen / cm points) with half-widths W[i]: one closed smooth outline with round caps
function tube(P, W, o = {}) {
  const n = P.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
    L.push([P[i][0] + nx * W[i], P[i][1] + ny * W[i]]); R.push([P[i][0] - nx * W[i], P[i][1] - ny * W[i]]);
  }
  const cap = (c, w, dir) => { const a = dir > 0 ? 1 : -1, d0 = P[dir > 0 ? n - 1 : 0], d1 = P[dir > 0 ? n - 2 : 1], dx = d0[0] - d1[0], dy = d0[1] - d1[1], d = Math.hypot(dx, dy) || 1; return [d0[0] + dx / d * w * (o.cap ?? 0.9), d0[1] + dy / d * w * (o.cap ?? 0.9)]; };
  const pts = [...L, cap(P[n - 1], W[n - 1], 1), ...R.reverse(), cap(P[0], W[0], -1)];
  return smoothD(pts, true);
}
const sub2 = (a, b) => [a[0] - b[0], a[1] - b[1]];
const add2 = (a, b) => [a[0] + b[0], a[1] + b[1]];
const mul2 = (a, k) => [a[0] * k, a[1] * k];
const len2 = (a) => Math.hypot(a[0], a[1]);
const mid2 = (a, b, u = 0.5) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
// 3-vectors [lat, up, fwd]
const v3 = { sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
  len: (a) => Math.hypot(a[0], a[1], a[2]), nrm: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2] };
// yaw: the figure's face direction on screen (0 = at the camera, 90 = to screen-right, 180 = away). [lat, up, fwd] -> screen [x, y(down)], depth d (+ = nearer the viewer)
const proj = (p, yaw) => { const c = Math.cos(yaw * D2R), s = Math.sin(yaw * D2R); return { x: p[0] * c + p[2] * s, y: -p[1], d: -p[0] * s + p[2] * c }; };
// rotate [lat, up, fwd] about the lateral axis through `o` by `deg` (+ = tips forward) and about the vertical by `tw` deg
function rotLean(p, o, deg, tw = 0) {
  const c = Math.cos(deg * D2R), s = Math.sin(deg * D2R), up = p[1] - o[1], fw = p[2] - o[2];
  let q = [p[0] - o[0], up * c - fw * s, up * s + fw * c];
  if (tw) { const ct = Math.cos(tw * D2R), st = Math.sin(tw * D2R); q = [q[0] * ct + q[2] * st, q[1], -q[0] * st + q[2] * ct]; }
  return v3.add(q, o);
}
// two-bone IK in 3D: shoulder S, wrist target W, lengths a, b, pole = elbow bend direction. Returns { E, W } (W clamped to reach)
function ik3(S, W, a, b, pole) {
  let d = v3.sub(W, S), L = v3.len(d) || 1e-6;
  const maxd = a + b - 0.02; if (L > maxd) { d = v3.mul(d, maxd / L); L = maxd; }
  const u = v3.mul(d, 1 / L), x = (a * a - b * b + L * L) / (2 * L), h = Math.sqrt(Math.max(0, a * a - x * x));
  let p = v3.sub(pole, v3.mul(u, v3.dot(pole, u)));
  if (v3.len(p) < 1e-4) p = [0, -1, 0];
  p = v3.nrm(p);
  return { E: v3.add(S, v3.add(v3.mul(u, x), v3.mul(p, h))), W: v3.add(S, d) };
}

// ------------------------------------------------------------------ colours (spec colour tables; columns W, E, M, D)
const LI = { W: 0, F: 0, E: 1, N: 1, M: 2, D: 3 };
const RIMS = { F: "#bfe0ff", E: "#ff9a4a", M: "#ffe6a8" };
const deep = (c) => mix(c, "#3a1f4a", 0.15);   // F: every shade tone 15 % deeper toward #3a1f4a
const T = (arr, light, shade = false) => { const c = arr[Math.min(LI[light] ?? 0, arr.length - 1)] ?? arr[0]; return shade && light === "F" ? deep(c) : c; };
function palNora(light, costume) {
  const g = (a, sh) => T(a, light, sh);
  const day = costume === "day" || light === "D";
  return {
    skin: g(["#f3cdb0", "#cdbfe0", "#f6dcc4", "#efd2bd"]), skinS: g(["#d99f7e", "#a394c8", "#e0b79c", "#d2a892"], 1),
    hair: g(["#a8452a", "#6e3f70", "#b3573a", "#9a4630"]), hairS: g(["#74291f", "#4c2a58", "#84382a", "#6c2c24"], 1), sheen: g(["#e0824e", "#9a6aa2", "#e8a070", "#c97a58"]),
    gown: g(["#fff0d2", "#cdd9f7", "#fff6e2", "#fff0d2"]), gownS: g(["#efc993", "#9aaae0", "#f0d9b0", "#efc993"], 1),
    shawl: g(["#4f8a48", "#2f6a78", "#5c9a5c", "#4f8a48"]), shawlS: g(["#2f5c38", "#1f4a62", "#3d7446", "#2f5c38"], 1), darn: g(["#e0a43a", "#a89ac0", "#e6b85a", "#e0a43a"]),
    dress: "#cf4630", dressS: deep2("#9c2b28", light), apron: "#ece4cf", apronS: "#c4bda8", sock: "#b9b3a0", sockS: "#948e7e", boot: "#5a3626", bootS: "#3a2118", tie: "#3f7d4c",
    brow: g(["#6a2c1c", "#4c2a58", "#74321f", "#6a2c1c"]), frk: g(["#c98a66", "#a394c8", "#d49a78", "#c2907a"]),
    blush: g(["#f08a96", "#c97aa8", "#f29aa0", "#e88a92"]), blushA: [0.45, 0.4, 0.35, 0.5][LI[light] ?? 0], white: g(["#f3ede6", "#dfe6fa", "#f8f1e8", "#f1ece4"]), iris: g(["#4a6b3c", "#3d5a66", "#4f7040", "#4a6b3c"]),
    lips: g(["#8a4a44", "#7a4a6e", "#96564c", "#8a4a44"]), tear: g(["#ffffff", "#e6f2ff", "#ffffff", "#ffffff"]), marks: g(["#d9534a", "#b0508a", "#d9534a", "#d9534a"]), day,
    bare: g(["#f3cdb0", "#cdbfe0", "#f6dcc4", "#efd2bd"]), mouthIn: "#5a1f30", teeth: "#f6efe4",
  };
}
function deep2(c, light) { return light === "F" ? deep(c) : c; }
function palGranny(light) {
  const g = (a, sh) => T(a, light === "E" ? "E" : light === "F" ? "F" : "W", sh);
  return {
    skin: g(["#e9c2a2", "#c4b5d8"]), skinS: g(["#c99874", "#9a8abf"], 1), hair: g(["#a79c96", "#9aa0c8"]), hairS: g(["#75696c", "#6a709e"], 1), streak: g(["#d9cfc4", "#c9cff0"]),
    dress: g(["#574f8c", "#2f3f86"]), dressS: g(["#35305f", "#1f2a62"], 1), band: g(["#241f38", "#161a40"]),
    apron: g(["#f0dcb4", "#c5cbe8"]), apronS: g(["#cfae7c", "#959cc8"], 1), stripe: g(["#c8402f", "#a03a70"]),
    shawl: light === "M" ? "#b8588a" : g(["#b9507a", "#8a4a9a"]), shawlS: light === "M" ? "#8a3a6e" : g(["#823361", "#5f3278"], 1), check: light === "M" ? "#fbeed6" : g(["#f6e2c0", "#cdd3f0"]),
    wool: light === "M" ? "#d9503a" : g(["#d5402f", "#a83a78"]), woolS: g(["#9c2b28", "#7a2a60"], 1), horn: g(["#d8b98a", "#b9bfe0"]), needle: g(["#efe2c4", "#cdd3f0"]),
    shoe: g(["#4a2c22", "#3a2a50"]), shoeS: g(["#2e1a16", "#251a38"], 1), sock: g(["#8f8a96", "#7f86b0"]), sockS: g(["#6a6672", "#5f6690"], 1),
    brow: g(["#cfc6bc", "#c9cff0"]), lips: g(["#8a4a44", "#7a4a6e"]), blush: g(["#e08a80", "#c97aa8"]), blushA: light === "E" ? 0.3 : 0.4, white: g(["#f3ede6", "#dfe6fa"]), iris: g(["#5d7352", "#4a6070"]),
    mouthIn: "#4a1f28", teeth: "#efe6d8", gap: "#3a1a1c",
  };
}
const palComb = (light) => ({ W: { f: "#f1e2c6", s: "#b08e74", e: "#6a5560", h: "#fff6dc" }, F: { f: "#f1e2c6", s: "#b08e74", e: "#6a5560", h: "#fff6dc" },
  N: { f: "#dfe6f2", s: "#8c9bc4", e: "#4d5a84", h: "#ffffff" }, E: { f: "#dfe6f2", s: "#8c9bc4", e: "#4d5a84", h: "#ffffff" }, S: { f: "#dfe6f2", s: "#8c9bc4", e: "#4d5a84", h: "#ffc46b" },
  D: { f: "#e3e8e4", s: "#9aa6a4", e: "#5a6664", h: "#ffffff" }, M: { f: "#f2ecdc", s: "#b9ae98", e: "#6a6258", h: "#fffbe8" } }[light] ?? { f: "#f1e2c6", s: "#b08e74", e: "#6a5560", h: "#fff6dc" });
export const PAL = { nora: palNora, granny: palGranny, comb: palComb };
const setLight = (light, key, flip) => { Z.sh = (key < 0 ? 1 : -1) * (flip ? -1 : 1); Z.rim = RIMS[light] ?? null; };

// ================================================================== PROPS (spec section 5)
// ---- the silver comb (cm, origin = centre of the tooth line; back above (-y), teeth below)
export const HAIRS = { white: "#f6f9ff", whiteEdge: "#a9b8e0", grey: "#77747c", greyLight: "#a9a5ae" };
function strandPts(x0, y0, dir, L, i, o = {}) {
  const a = dir * D2R, ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux, reach = o.reach ?? 0, ra = (o.reachDeg ?? 0) * D2R, rx = Math.cos(ra), ry = Math.sin(ra), N = 9, P = [];
  for (let s = 0; s <= N; s++) {
    const t = s / N, wob = (o.crimp ? Math.sin(t * L / 2.5 * Math.PI * 2 + i) * 0.4 : 0) + Math.sin(t * 2.6 + i * 1.7) * (o.sway ?? 1.4) * t * (1 - 0.3 * t);
    P.push([x0 + ux * L * t + nx * wob + rx * reach * 3.2 * t * t, y0 + uy * L * t + ny * wob + ry * reach * 3.2 * t * t]);
  }
  return P;
}
export function silverComb(o = {}) {
  const c = palComb(o.light ?? "W"), sh = (o.shadeSide ?? Z.sh) || 1;
  const top = [[-5.5, -0.1], [-5.7, -1.3], [-4.4, -1.9], [-2.5, -2.6], [0, -3.0], [2.5, -2.6], [4.4, -1.9], [5.7, -1.3], [5.5, -0.1]];
  let s = "";
  // hairs behind the teeth
  const hairs = (o.hairs === "grey") ? 7 : o.hairs ? 5 : 0, hairLen = o.hairLen ?? (o.hairs === "grey" ? 11 : 30), dir = o.dir ?? 90;
  const tipX = (i) => -4.95 + 1.1 * i;
  const strands = [];
  for (let i = 0; i < hairs; i++) {
    const ti = o.hairs === "grey" ? [0, 1, 3, 4, 6, 8, 9][i] : [0, 2, 4, 6, 8][i], P = strandPts(tipX(ti), 4.6, dir + (i - hairs / 2) * 1.2, hairLen * (1 - 0.12 * (i % 3)), i, { reach: o.reach, reachDeg: o.reachDeg, crimp: o.hairs === "grey", sway: o.hairs === "grey" ? 0.8 : 1.4 });
    strands.push(P);
  }
  if (o.hairs === "white") s += strands.map((P) => lineP(smoothD(P), HAIRS.whiteEdge, 0.62) + lineP(smoothD(P), HAIRS.white, 0.3)).join("");
  if (o.hairs === "grey") s += strands.map((P) => lineP(smoothD(P), HAIRS.grey, 0.4) + lineP(smoothD(P), HAIRS.greyLight, 0.15, `transform="translate(${-0.12 * sh},0)"`)).join("");
  if (o.wet && strands[1]) [3, 5, 7].forEach((j) => { const p = strands[1][j]; s += circ(p[0], p[1], 0.36, "#eaf2ff", `stroke="${HAIRS.whiteEdge}" stroke-width="0.14"`) + circ(p[0] - 0.1, p[1] - 0.12, 0.1, "#fff"); });
  // teeth: 10, 5.5 long, 0.6 -> 0.35 wide, gaps 0.5; the 4th from the left (i = 3) is broken off half-way
  for (let i = 0; i < 10; i++) {
    const x = tipX(i), L = (i === 3 && o.broken !== false) ? 2.75 : 5.5, w1 = 0.3, w2 = i === 3 && o.broken !== false ? 0.26 : 0.18;
    const d = i === 3 && o.broken !== false ? `M${f(x - w1)},-0.2 L${f(x - w2)},${f(L - 0.2)} L${f(x - 0.04)},${f(L + 0.15)} L${f(x + w2 * 0.5)},${f(L - 0.1)} L${f(x + w2)},${f(L)} L${f(x + w1)},-0.2 Z`
      : `M${f(x - w1)},-0.2 L${f(x - w2)},${f(L - 0.2)} Q${f(x)},${f(L + 0.25)} ${f(x + w2)},${f(L - 0.2)} L${f(x + w1)},-0.2 Z`;
    s += form(d, c.f, c.s, { sw: 0.2, frac: 0.4, rim: false });
  }
  const back = smoothD(top) + " Z";
  s += form(back, c.f, c.s, { sw: 0.5, frac: 0.35, rim: false });
  // scroll ends (small spirals, 1.4 across)
  for (const sx of [-1, 1]) {
    s += circ(sx * 5.35, -1.95, 0.72, c.f, `stroke="${INK}" stroke-width="0.4"`) + lineP(`M${f(sx * 5.35)},-1.95 m${f(0.25 * sx)},0 a0.25,0.25 0 1 1 ${f(-0.3 * sx)},0.2`, c.e, 0.14);
  }
  // engraving: three linked spirals along the back, tarnish dark in the grooves
  const spi = (cx, cy) => { const P = []; for (let a = 0; a <= 1.8 * Math.PI * 2; a += 0.7) { const r = 0.12 + 0.12 * a / (Math.PI * 2) * 2.6; P.push([cx + Math.cos(a) * r * 1.5, cy + Math.sin(a) * r * 0.95]); } return smoothD(P); };
  [-2.6, 0, 2.6].forEach((x) => { s += lineP(spi(x, -1.35), c.e, 0.16); });
  s += lineP(`M-2.05,-1.1 Q-1.3,-0.7 -0.55,-1.1 M0.55,-1.1 Q1.3,-0.7 2.05,-1.1`, c.e, 0.14);
  s += lineP(`M-4.3,-1.75 Q-2.2,-2.55 0,-2.75 Q2.2,-2.55 4.3,-1.75`, c.h, 0.26, `opacity="0.9"`);   // bevel highlight along the top edge
  // glint: one white wedge sliding along the back (always smaller than the comb); sparkle on the two glint beats only
  if (o.glint != null) { const gx = lerp(-4, 4, clamp(o.glint)), gy = -3 + 1.9 * (gx / 5.5) ** 2 + 0.55; s += fillP(`M${f(gx - 0.35)},${f(gy - 0.15)} L${f(gx + 0.45)},${f(gy - 0.5)} L${f(gx + 0.15)},${f(gy + 1.05)} L${f(gx - 0.7)},${f(gy + 0.95)} Z`, c.h, `opacity="0.95"`); }
  if (o.sparkle > 0.02) { const gx = lerp(-4, 4, clamp(o.glint ?? 0.5)) + 0.4, gy = -3 + 1.9 * (gx / 5.5) ** 2 - 0.1, r = 1.1 * o.sparkle; s += fillP(`M${f(gx)},${f(gy - r)} Q${f(gx + 0.12)},${f(gy - 0.12)} ${f(gx + r * 0.75)},${f(gy)} Q${f(gx + 0.12)},${f(gy + 0.12)} ${f(gx)},${f(gy + r)} Q${f(gx - 0.12)},${f(gy + 0.12)} ${f(gx - r * 0.75)},${f(gy)} Q${f(gx - 0.12)},${f(gy - 0.12)} ${f(gx)},${f(gy - r)} Z`, c.h); }
  return `<g class="silver-comb">${s}</g>`;
}

// ---- granny's wooden comb (origin = centre of the tooth line; 14 x 6.2)
export function woodenComb(o = {}) {
  const E = (o.light ?? "W") === "E" || o.light === "N", fill = E ? "#8a6a9a" : "#c98a4a", shade = E ? "#5f4672" : "#8f5a2e", hollow = E ? "#b39ac0" : "#e6b274", mark = E ? "#4a3560" : "#6a3f20", thread = o.threadCol ?? (E ? "#a83a78" : "#d5402f");
  let s = "";
  const tw = [1.2, ...Array(10).fill(0.7), 1.2];
  let x = -6.9;
  tw.forEach((w) => {
    const d = `M${f(x)},-0.3 L${f(x + 0.02)},3.3 Q${f(x + w / 2)},${f(4.25)} ${f(x + w - 0.02)},3.3 L${f(x + w)},-0.3 Z`;
    s += form(d, fill, shade, { sw: 0.4, frac: 0.38, rim: false }); x += w + 0.4;
  });
  s += `<rect x="-6.9" y="-0.1" width="13.8" height="0.95" fill="${shade}"/>`;   // darker between the teeth
  const back = `M-6.2,0.15 Q-7.1,0.1 -7.1,-0.9 Q-7.1,-2.25 -6,-2.25 L6,-2.25 Q7.1,-2.25 7.1,-0.9 Q7.1,0.1 6.2,0.15 Z`;
  s += form(back, fill, shade, { sw: 0.5, frac: 0.3, rim: false });
  s += ellp(-4.7, -1.1, 1.3, 0.55, hollow);
  [0.3, 2.5, 4.7].forEach((mx) => { s += lineP(`M${f(mx - 0.4)},-1.1 a0.4,0.4 0 1 0 0.8,0 a0.4,0.4 0 1 0 -0.8,0`, mark, 0.16) + circ(mx, -1.1, 0.1, mark); });
  s += circ(6.2, -1.1, 0.28, "#2a1708");
  const L = o.thread ?? 10;
  s += lineP(`M6.2,-1.1 C8,-0.5 8.6,${f(L * 0.35)} 7.6,${f(L * 0.62)} C6.9,${f(L * 0.85)} 7.4,${f(L * 0.97)} 7.2,${f(L)} m0.5,-0.4 a0.5,0.6 0 1 1 -0.9,0.2`, thread, 0.34);
  return `<g class="wooden-comb">${s}</g>`;
}

// ---- the iron fire tongs (origin = middle of the rag; arms run +y; the ring is 7 above)
const IRON = { W: { f: "#4a4652", s: "#2b2833", g: "#ffcf8a" }, E: { f: "#3f4a78", s: "#252c52", g: "#bfe0ff" } };
export function tongs(o = {}) {
  const lt = (o.light ?? "W") === "E" || o.light === "N" ? "E" : "W", I = IRON[lt], soot = "#1f1c26", rust = "#8a4a2e";
  const state = o.state ?? "whole", heat = o.heat ?? 0, sq = o.squeeze ?? 0, rag = o.rag !== false, cool = o.cool ?? 1;
  let s = "";
  const ragSvg = () => {
    let r = "";
    r += form(`M-5.4,-1.6 Q-5.7,2 -5.2,6 Q0,7.4 5.2,6 Q5.7,2 5.4,-1.6 Q0,-2.8 -5.4,-1.6 Z`, "#cfae7c", "#a8844e", { sw: 0.6, frac: 0.3, rim: false });
    r += lineP(`M-5,-0.6 Q0,1.4 5,-0.4 M-5.3,1.9 Q0,3.9 5.2,2 M-5.2,4.2 Q0,6.1 5.1,4.3`, "#a8844e", 0.4);
    r += lineP(`M-5.3,5.2 Q0,7.1 5.2,5.4`, "#5a3a26", 0.9, `opacity="0.85"`);   // scorched along one edge
    r += circ(-4.2, 2.6, 0.9, "#cfae7c", `stroke="${INK}" stroke-width="0.4"`) + lineP(`M-4.5,3.2 Q-5.4,5 -5,6.8 M-4,3.3 Q-3.7,5.2 -4.3,7`, "#a8844e", 0.5) + inkP(`M-4.5,3.2 Q-5.4,5 -5,6.8 M-4,3.3 Q-3.7,5.2 -4.3,7`, 0.25);
    return r;
  };
  const ring = inkP(`M-1.85,-5.4 a1.85,1.85 0 1 0 3.7,0 a1.85,1.85 0 1 0 -3.7,0`, 2.1) + lineP(`M-1.85,-5.4 a1.85,1.85 0 1 0 3.7,0 a1.85,1.85 0 1 0 -3.7,0`, I.f, 0.9) + lineP(`M-1.4,-6.4 a1.85,1.85 0 0 1 2,-0.3`, I.g, 0.25, `opacity="0.7"`) + `<ellipse cx="1" cy="-3.6" rx="1.1" ry="0.6" fill="${rust}" opacity="0.75"/>`;
  const bow = inkP(`M-3.1,2.5 Q-3.1,-2.9 0,-2.9 Q3.1,-2.9 3.1,2.5`, 3.3) + lineP(`M-3.1,2.5 Q-3.1,-2.9 0,-2.9 Q3.1,-2.9 3.1,2.5`, I.f, 2.4);
  const armPoly = (sgn, y0, y1, tipHalf) => { const xa = (y) => sgn * (3 + (tipHalf - 3) * clamp((y - 1.5) / 57.5)), wd = (y) => 1.2 - 0.3 * clamp((y - 1.5) / 57.5); return `M${f(xa(y0) - wd(y0))},${f(y0)} L${f(xa(y1) - wd(y1))},${f(y1)} L${f(xa(y1) + wd(y1))},${f(y1)} L${f(xa(y0) + wd(y0))},${f(y0)} Z`; };
  if (state === "whole") {
    const th = lerp(4.5, 1.95, sq);
    s += ring;
    for (const sg of [-1, 1]) {
      const d = armPoly(sg, 1, 59.5, th);
      s += form(d, I.f, I.s, { sw: 0.45, frac: 0.38, rim: false });
      const id = uid("ar"); s += `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">`;
      s += `<rect x="-9" y="45.5" width="18" height="16" fill="${soot}" opacity="0.85"/>`;
      [13, 22, 30, 38].forEach((y, j) => { const x = sg * (3 + (th - 3) * clamp((y - 1.5) / 57.5)); s += lineP(`M${f(x - 0.7)},${y + j % 2} L${f(x + 0.5)},${y - 0.5 + j % 2}`, I.g, 0.18, `opacity="0.55"`); });
      s += ellp(sg * (3 + (th - 3) * 0.2), 15, 0.7, 2.6, I.g, `opacity="0.28"`);   // the bright worn patch
      if (heat > 0.02) {
        const Lh = 16 * heat, cols = [["#c63a2a", 1], ["#ff8f3a", 0.625], ["#ffd98a", 0.3125]];
        for (const [col, fr] of cols) s += `<rect x="-9" y="${f(60 - Lh * fr)}" width="18" height="${f(Lh * fr + 2)}" fill="${mix(col, "#7a3a2a", (1 - heat) * 0.45)}"/>`;
      }
      s += `</g>`;
      s += lineP(`M${f(sg * (3 + (th - 3) * 0.1) + sg * 0.2)},3 L${f(sg * (3 + (th - 3) * 0.9) + sg * 0.2)},54`, I.g, 0.16, `opacity="0.5"`);
      const px = sg * th, hot = heat > 0.02, pc = hot ? mix("#ffd98a", I.f, (1 - heat) * 0.5) : I.f;
      s += form(`M${f(px - 1.9)},59.4 Q${f(px - 1.9)},57.3 ${f(px)},57.3 Q${f(px + 1.9)},57.3 ${f(px + 1.9)},59.4 Q${f(px + 1.9)},61.6 ${f(px)},61.6 Q${f(px - 1.9)},61.6 ${f(px - 1.9)},59.4 Z`, pc, hot ? null : I.s, { sw: 0.45, frac: 0.35, rim: false });
    }
    s += bow;
    if (rag) s += ragSvg();
    s += `<ellipse cx="-1.4" cy="9.5" rx="1.2" ry="1.1" fill="${rust}" opacity="0.65"/>`;
    if (heat > 0.02) { const id = uid("pool"); s = `<radialGradient id="${id}"><stop offset="0" stop-color="#ff8f3a" stop-opacity="${f(0.35 * heat)}"/><stop offset="1" stop-color="#ff8f3a" stop-opacity="0"/></radialGradient>` + s + `<circle cx="0" cy="58" r="18" fill="url(#${id})"/>`; }
    return `<g class="tongs">${s}</g>`;
  }
  // ---- crushed: bow, ring and rag untouched down to 24 from the top (y 16.8); then ONE ribbon 4.4 wide, four grooves at 30 deg, the end wrung 1.5 turns, pads splayed 70 deg
  s += ring;
  const glow = mix("#8a2f2a", I.s, clamp(cool)), glowE = mix(glow, "#1a0f10", 0.25);
  for (const sg of [-1, 1]) s += form(armPoly(sg, 1, 18.5, 3.0), I.f, I.s, { sw: 0.45, frac: 0.38, rim: false });
  s += bow;
  const ribbon = `M-3.1,16.8 L3.1,16.8 Q2.4,19.6 2.2,21.5 L2.2,44.8 L-2.2,44.8 L-2.2,21.5 Q-2.4,19.6 -3.1,16.8 Z`;
  s += form(ribbon, I.f, I.s, { sw: 0.5, frac: 0.38, rim: false });
  if (rag) s += ragSvg();
  const rid = uid("rb"); s += `<clipPath id="${rid}"><path d="${ribbon}"/></clipPath><g clip-path="url(#${rid})">`;
  const tan = Math.tan(30 * D2R);
  [[24.4, 3.2, -1], [28.6, 3.2, -1], [32.8, 3.2, -1], [37.4, 2.6, 1]].forEach(([y, L, side]) => {
    const x0 = side < 0 ? -2.3 : 2.3, x1 = x0 - side * L * Math.cos(30 * D2R) * 0 + (-side) * 4.6, w = 1.5;
    const d = `M${f(x0)},${f(y)} L${f(x0 - side * 4.8)},${f(y + 4.8 * tan * side * -1)} L${f(x0 - side * 4.8)},${f(y + 4.8 * tan * side * -1 + w)} L${f(x0)},${f(y + w)} Z`;
    s += `<path d="${d}" fill="${glowE}" opacity="0.95"/>` + `<path d="${d}" fill="${glow}" opacity="0.9" transform="scale(0.9 0.8) translate(${f(x0 * 0.11)},${f(y * 0.24)})"/>`;
  });
  s += `</g>`;
  // the wrung end (1.5 turns) and the splayed pads
  const wr = []; const NW = 12;
  for (let i = 0; i <= NW; i++) { const u = i / NW, y = 44.8 + 4.4 * u, w = Math.max(0.32, 2.2 * Math.abs(Math.cos(3 * Math.PI * u))); wr.push([y, w, Math.cos(3 * Math.PI * u) > 0]); }
  for (let i = 0; i < NW; i++) { const a = wr[i], b = wr[i + 1], d = `M${f(-a[1])},${f(a[0])} L${f(a[1])},${f(a[0])} L${f(b[1])},${f(b[0])} L${f(-b[1])},${f(b[0])} Z`; s += `<path d="${d}" fill="${(a[2] || b[2]) ? I.f : I.s}" stroke="${INK}" stroke-width="0.4" stroke-linejoin="round"/>`; }
  const padA = [-1.9, 51.1], padB = [1.9, 51.6];
  s += lineP(`M-0.8,49 Q-1.6,50 ${pt(padA)}`, INK, 2.4) + lineP(`M-0.8,49 Q-1.6,50 ${pt(padA)}`, I.f, 1.4);
  s += lineP(`M0.8,49 Q3.1,49.8 3.3,51.5 Q3,52.4 1.9,51.6`, INK, 2.4) + lineP(`M0.8,49 Q3.1,49.8 3.3,51.5 Q3,52.4 1.9,51.6`, I.f, 1.4);
  s += form(`M${f(padA[0] - 1.6)},${f(padA[1] + 0.8)} a1.6,1.6 0 1 1 3.2,0 a1.6,1.6 0 1 1 -3.2,0 Z`, I.f, I.s, { sw: 0.4, frac: 0.35, rim: false });
  s += form(`M${f(padB[0] - 1.4)},${f(padB[1])} a1.4,1.4 0 1 1 2.8,0 a1.4,1.4 0 1 1 -2.8,0 Z`, I.s, null, { sw: 0.4, rim: false });   // the folded-back pad shows its underside
  if (o.beads !== false && cool < 1.001) [[-1.1, 26.4], [0.8, 30.2], [-0.6, 34.6]].forEach(([x, y]) => { s += circ(x, y, 0.32, "#cfe6ff", `opacity="0.85"`) + circ(x - 0.1, y - 0.1, 0.1, "#fff"); });
  const hw = [strandPts(0.4, 46.3, 90, 15, 1, { reach: 1, reachDeg: o.reachDeg ?? 0 }), strandPts(-0.3, 47.6, 90, 12, 2, { reach: 1, reachDeg: o.reachDeg ?? 0 })];
  if (o.hairs !== false) s += hw.map((P) => lineP(smoothD(P), HAIRS.whiteEdge, 0.62) + lineP(smoothD(P), HAIRS.white, 0.3)).join("");
  if ((o.steam ?? 0) > 0.02) { const h = 9 * o.steam; s += lineP(`M-0.9,29 Q-2.2,${f(29 - h * 0.35)} -0.6,${f(29 - h * 0.65)} Q0.9,${f(29 - h * 0.9)} -0.4,${f(29 - h)}`, "#e8f0ff", 0.55, `opacity="0.55"`); }
  return `<g class="tongs-crushed">${s}</g>`;
}

// ---- granny's knitting (origin = middle of the top edge of the work; needles cross above it; y down)
export function knitting(o = {}) {
  const P = palGranny(o.light ?? "W"), lp = (o.loop ?? 0) * Math.PI * 2, nd = P.needle;
  let s = "";
  const work = `M-4.5,-0.6 L4.5,-0.6 L4.6,9.2 Q3.4,10.2 2.3,9.4 Q1.1,10.3 0,9.5 Q-1.1,10.3 -2.3,9.4 Q-3.5,10.2 -4.6,9.2 Z`;
  s += form(work, P.wool, P.woolS, { sw: 0.6, frac: 0.3, rim: false });
  for (let i = -3; i <= 3; i++) s += lineP(`M${f(i * 1.25)},0 L${f(i * 1.25 + 0.05)},9.2`, i % 2 ? P.woolS : mix(P.wool, "#ffffff", 0.2), 0.32, `opacity="0.8"`);
  s += lineP(`M-4.5,0.6 L4.5,0.6`, P.woolS, 0.3);
  const needle = (x0, y0, x1, y1) => lineP(`M${f(x0)},${f(y0)} L${f(x1)},${f(y1)}`, INK, 0.95) + lineP(`M${f(x0)},${f(y0)} L${f(x1)},${f(y1)}`, nd, 0.5) + circ(x1, y1, 0.34, nd, `stroke="${INK}" stroke-width="0.2"`);
  const tx = -6 + Math.cos(lp) * 0.7, ty = 2 + Math.sin(lp) * 0.7;
  s += needle(-13, -9, 6, 2) + needle(13, -9, tx, ty);
  s += `<path d="M2,-1.8 q1.2,-1.6 2.6,-0.4" fill="none" stroke="${P.wool}" stroke-width="0.5"/>`;
  if (o.ball) { const [bx, by] = o.ball; s += `<path d="M${f(bx - 3.6)},${f(by - 1.6)} Q-1,${f(by - 4)} 3,2.2" fill="none" stroke="${INK}" stroke-width="0.9" stroke-linecap="round"/><path d="M${f(bx - 3.6)},${f(by - 1.6)} Q-1,${f(by - 4)} 3,2.2" fill="none" stroke="${P.wool}" stroke-width="0.4" stroke-linecap="round"/>`;
    s += form(`M${f(bx - 4)},${f(by)} a4,4 0 1 1 8,0 a4,4 0 1 1 -8,0 Z`, P.wool, P.woolS, { sw: 0.6, frac: 0.38, rim: false }) + lineP(`M${f(bx - 3)},${f(by - 2)} Q${f(bx)},${f(by - 3.2)} ${f(bx + 3)},${f(by - 1.6)} M${f(bx - 3.6)},${f(by + 0.2)} Q${f(bx)},${f(by - 1.4)} ${f(bx + 3.6)},${f(by + 0.6)} M${f(bx - 2.8)},${f(by + 2.4)} Q${f(bx)},${f(by + 1.2)} ${f(bx + 3)},${f(by + 2.2)}`, P.woolS, 0.3); }
  return `<g class="knitting">${s}</g>`;
}

// ================================================================== HEADS (spec rule 0 + sections 2 / 3 faces)
// head space: origin = head centre, cm, +y down; skull top at -1.05 ry, chin at +chin * ry
export const HD = {
  nora:   { rx: 10,    chin: 1.08, ry: 24 / 2.13,   ew: 2.7, eh: 2.9, ey: -1.0, edx: 4.4, by: -5.2, ny: 3.4, my: 7.4, bw: 1.0 },
  granny: { rx: 10.25, chin: 0.98, ry: 25.5 / 2.03, ew: 2.3, eh: 2.7, ey: -0.8, edx: 4.4, by: -4.4, ny: 3.9, my: 8.0, bw: 0.6 },
};
let EID = 0;
// the house almond eye (legend.mjs eye()) with lookY, wet dots, a lower-lid crescent and shut shapes; dir = -1 for the screen-left eye
function eyeB(x, y, w, h0, o) {
  const dir = o.dir, open = o.open, hh = h0 * Math.max(0.08, open), dotS = -Z.sh;
  const ox = x + w * dir, oy = y - hh * 0.25, a0 = [x - w * dir, y + hh * 0.1];
  if (o.shut === "up") return `<path d="M${f(x - w)},${f(y + 0.5)} Q${f(x)},${f(y - 1.7)} ${f(x + w)},${f(y + 0.5)}" stroke="${INK}" stroke-width="0.95" fill="none" stroke-linecap="round"/>`;
  if (o.shut === "down") return `<path d="M${f(x - w)},${f(y - 0.3)} Q${f(x)},${f(y + 1.5)} ${f(x + w)},${f(y - 0.3)}" stroke="${INK}" stroke-width="0.95" fill="none" stroke-linecap="round"/><path d="M${f(x + w * 0.5)},${f(y + 0.7)} l${f(0.5 * dir)},0.9 M${f(x)},${f(y + 1.05)} l0,1 M${f(x - w * 0.5)},${f(y + 0.7)} l${f(-0.5 * dir)},0.9" stroke="${INK}" stroke-width="0.4" fill="none" stroke-linecap="round"/>`;
  if (open < 0.22) return `<path d="M${f(x - w * dir)},${f(y)} Q${f(x)},${f(y + 0.8)} ${f(ox)},${f(y - 0.3)}" stroke="${INK}" stroke-width="0.95" fill="none" stroke-linecap="round"/>`;
  const id = `e${EID++}`, up = `M${f(a0[0])},${f(a0[1])} Q${f(x - w * 0.25 * dir)},${f(y - hh * 1.05)} ${f(ox)},${f(oy)}`;
  const shape = `${up} Q${f(x + w * 0.2 * dir)},${f(y + hh * 0.75)} ${f(a0[0])},${f(a0[1])} Z`;
  const ir = Math.min(w * 0.42, 2.6), ix = x + (o.look ?? 0) * w * 0.45, cy = y - h0 * 0.15 + (o.lookY ?? 0) * 0.9;
  let s = `<clipPath id="${id}"><path d="${shape}"/></clipPath><path d="${shape}" fill="${o.white}"/>`;
  s += `<g clip-path="url(#${id})">${circ(ix, cy, ir, o.iris)}${circ(ix, cy, ir * (o.pupil ?? 0.45), "#0b0710")}${circ(ix + ir * 0.35 * dotS, cy - ir * 0.35, ir * 0.28, "#fff")}`;
  if (o.wet) s += circ(ix - ir * 0.3 * dotS, cy + ir * 0.4, ir * 0.18, "#fff", `opacity="0.9"`);
  if (o.lowerUp > 0.02) s += `<path d="M${f(a0[0])},${f(a0[1])} Q${f(x)},${f(y + h0 * 0.1 - o.lowerUp * h0 * 0.95)} ${f(ox)},${f(oy + 0.2)} L${f(ox)},${f(y + h0)} L${f(a0[0])},${f(y + h0)} Z" fill="${o.skin}"/><path d="M${f(a0[0])},${f(a0[1])} Q${f(x)},${f(y + h0 * 0.1 - o.lowerUp * h0 * 0.95)} ${f(ox)},${f(oy + 0.2)}" stroke="${o.skinS}" stroke-width="0.4" fill="none"/>`;
  if (o.lidDrop > 0.02) s += `<path d="${up} L${f(ox)},${f(y - h0 * 2)} L${f(a0[0])},${f(y - h0 * 2)} Z" fill="${o.skin}"/>`;   // (unused hook)
  s += `</g>`;
  s += `<path d="${up} l${f(0.6 * dir)},-0.5" stroke="${INK}" stroke-width="${o.lid ?? 0.85}" fill="none" stroke-linecap="round"/>`;
  if (o.wet) s += `<path d="M${f(x - w * 0.7)},${f(y + hh * 0.38)} Q${f(x)},${f(y + hh * 0.5)} ${f(x + w * 0.7)},${f(y + hh * 0.3)}" stroke="#fff" stroke-width="0.25" fill="none" opacity="0.7"/>`;
  return s;
}
const FACE_DEF = { open: 1, pupil: 0.45, look: 0, lookY: 0, lowerUp: 0, shut: null, brIn: 0, brOut: 0, brKnit: 0, brL: 0, brR: 0, mouth: "rest", mw: 2.2, mh: 1, corner: 0, teeth: 0, tears: 0, wet: 0, blush: 1, crease: 0, talk: 0, swallow: 0 };
const GRANNY_DEF = { ...FACE_DEF, open: 0.75, mw: 2.8, blush: 1 };
// the mouth: kinds rest press open smile bite down tremble wobble sob wide
function mouthSvg(who, P, e, mx, my, fx) {
  const g = who === "granny", w = e.mw / 2, lip = P.lips, dn = e.corner, h = e.mh;
  const tb = (x0, x1, y0, hgt) => {   // a tooth band; Granny's shows two dark gaps
    let t = `<path d="M${f(x0)},${f(y0)} L${f(x1)},${f(y0)} L${f(x1)},${f(y0 + hgt)} L${f(x0)},${f(y0 + hgt)} Z" fill="${P.teeth}"/>`;
    if (g) { const wd = x1 - x0; t += `<rect x="${f(x0 + wd * 0.28)}" y="${f(y0)}" width="0.55" height="${f(hgt)}" fill="${P.gap}"/><rect x="${f(x0 + wd * 0.68)}" y="${f(y0)}" width="0.55" height="${f(hgt)}" fill="${P.gap}"/>`; }
    return t;
  };
  const k = e.mouth;
  if (e.talk > 0.12 && (k === "rest" || k === "talk")) {
    const o = e.talk, hh = 0.5 + o * (e.mh * 1.4 + 0.5), id = uid("mt");
    const d = `M${f(mx - w)},${f(my)} Q${f(mx)},${f(my - 0.5)} ${f(mx + w)},${f(my)} Q${f(mx)},${f(my + hh * 1.5)} ${f(mx - w)},${f(my)} Z`;
    return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${P.mouthIn}"/><g clip-path="url(#${id})">${e.teeth || g ? tb(mx - w, mx + w, my - 0.1, Math.min(0.9, hh * 0.45)) : ""}</g>` + lineP(d, lip, 0.7);
  }
  if (k === "open" || k === "o" || k === "wide" || k === "sob" || k === "wobble") {
    const ww = e.mw / 2, hh = h, up = k === "sob" ? 0.5 : 0, c = k === "wobble" ? 0.7 : k === "sob" ? -0.8 : 0, id = uid("mo");
    const d = k === "wobble" || k === "wide"
      ? `M${f(mx - ww)},${f(my - 0.2 - c)} Q${f(mx)},${f(my - 0.6)} ${f(mx + ww)},${f(my - 0.2 - c)} Q${f(mx)},${f(my + hh * 1.7)} ${f(mx - ww)},${f(my - 0.2 - c)} Z`
      : `M${f(mx - ww)},${f(my)} Q${f(mx - ww)},${f(my - hh * 0.55 - up)} ${f(mx)},${f(my - hh * 0.55 - up)} Q${f(mx + ww)},${f(my - hh * 0.55 - up)} ${f(mx + ww)},${f(my)} Q${f(mx + ww)},${f(my + hh * 0.7)} ${f(mx)},${f(my + hh * 0.75)} Q${f(mx - ww)},${f(my + hh * 0.7)} ${f(mx - ww)},${f(my)} Z`;
    let s = `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${P.mouthIn}"/><g clip-path="url(#${id})">`;
    if (e.teeth) s += tb(mx - ww, mx + ww, my - hh * 0.55 - up - 0.2, Math.min(hh * 0.5, 1.1));
    if (g && !e.teeth && (k === "open" || k === "wide")) s += tb(mx - ww, mx + ww, my - hh * 0.55 - up - 0.1, Math.min(hh * 0.5, 0.8));
    s += `</g>` + lineP(d, lip, 0.7);
    if (k === "sob") s += lineP(`M${f(mx - ww - 0.2)},${f(my - 0.2)} q-0.6,0.5 -0.7,1.2 M${f(mx + ww + 0.2)},${f(my - 0.2)} q0.6,0.5 0.7,1.2`, lip, 0.6);
    return s;
  }
  if (k === "smile" || k === "closedSmile" || k === "bigSmile") {
    const up = k === "closedSmile" ? e.corner || 0.4 : 1.1, w2 = k === "closedSmile" ? w : w;
    if (e.teeth || k === "smile" && !g) {
      const d = `M${f(mx - w2)},${f(my - up)} Q${f(mx)},${f(my + 0.6 * up)} ${f(mx + w2)},${f(my - up)} Q${f(mx)},${f(my + 1.9)} ${f(mx - w2)},${f(my - up)} Z`, id = uid("ms");
      return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${P.mouthIn}"/><g clip-path="url(#${id})">${tb(mx - w2, mx + w2, my - up + 0.3, 0.75)}</g>` + lineP(d, lip, 0.7);
    }
    return lineP(`M${f(mx - w2)},${f(my - up)} Q${f(mx)},${f(my + 0.7 * up + 0.2)} ${f(mx + w2)},${f(my - up)}`, lip, 0.85) + (k === "closedSmile" ? lineP(`M${f(mx + w2 + 0.1)},${f(my - up - 0.1)} l0.5,-0.3`, P.skinS, 0.4) : "");
  }
  if (k === "bite") return lineP(`M${f(mx - w)},${f(my)} Q${f(mx)},${f(my + 0.2)} ${f(mx + w)},${f(my - 0.2)}`, lip, 0.85) + `<path d="M${f(mx - w * 0.6)},${f(my + 0.15)} L${f(mx + w * 0.4)},${f(my + 0.05)} L${f(mx + w * 0.4)},${f(my + 1.2)} Q${f(mx)},${f(my + 1.6)} ${f(mx - w * 0.6)},${f(my + 1.2)} Z" fill="${P.teeth}"/>` + lineP(`M${f(mx - w * 0.6)},${f(my + 1.35)} Q${f(mx)},${f(my + 1.8)} ${f(mx + w * 0.4)},${f(my + 1.3)}`, lip, 0.6);
  if (k === "down") return lineP(`M${f(mx - w)},${f(my + 0.5)} Q${f(mx)},${f(my - 0.5)} ${f(mx + w)},${f(my + 0.5)}`, lip, 0.85) + lineP(`M${f(mx - w * 0.5)},${f(my + 1.2)} Q${f(mx)},${f(my + 2.2)} ${f(mx + w * 0.5)},${f(my + 1.2)}`, lip, 0.7);   // corners down, lower lip out
  if (k === "tremble") return lineP(`M${f(mx - w)},${f(my)} q${f(w * 0.5)},0.5 ${f(w)},0 q${f(w * 0.5)},-0.5 ${f(w)},0`, lip, 0.85) + `<path d="M${f(mx - w * 0.5)},${f(my + 0.05)} Q${f(mx)},${f(my + 0.9)} ${f(mx + w * 0.5)},${f(my + 0.05)} Z" fill="${P.mouthIn}"/>`;
  // rest / press
  const tongue = e.tongue ? `<ellipse cx="${f(mx + w * 0.85)}" cy="${f(my + 0.35)}" rx="0.55" ry="0.38" fill="#c9606a" stroke="${INK}" stroke-width="0.25"/>` : "";
  const sag = k === "press" ? 0 : 0.35 + dn * 0.4;
  return lineP(`M${f(mx - w)},${f(my - dn * 0.2)} Q${f(mx)},${f(my + sag)} ${f(mx + w)},${f(my - dn * 0.2 - 0.1)}`, lip, k === "press" ? 1.0 : 0.85) + (k === "press" && e.crease ? lineP(`M${f(mx - 0.5)},${f(my + 2.2)} Q${f(mx)},${f(my + 1.7)} ${f(mx + 0.6)},${f(my + 2.3)}`, P.skinS, 0.5) : "") + tongue;
}
// the face features in head space (front / 3q); fx = how far the face is turned (+ = to screen-right)
function faceSvg(who, P, e, fx, st) {
  const D = HD[who], g = who === "granny", ex = fx * 5 * (D.rx / 10), my = D.my, s = [];
  const ew = D.ew;
  // cheeks: blush + freckles / age lines
  const bl = cl(e.blush, 0, 1.3) * (P.blushA ?? 0.4);
  s.push(`<ellipse cx="${f(ex - 6.4)}" cy="${f(my - 2.6)}" rx="2.1" ry="1.2" fill="${P.blush}" opacity="${f(bl)}"/><ellipse cx="${f(ex + 6.4)}" cy="${f(my - 2.6)}" rx="2.1" ry="1.2" fill="${P.blush}" opacity="${f(bl)}"/>`);
  if (!g) {
    const fr = (cx, cy) => circ(cx, cy, 0.2, P.frk, `opacity="0.85"`);
    [[-8.1, 3.2], [-7, 4.2], [-5.9, 3.0], [-7.4, 2.1], [-5.4, 4.5], [-8.4, 4.6]].forEach(([a, b]) => s.push(fr(ex + a * 0.95, b)));
    [[8.1, 3.2], [7, 4.2], [5.9, 3.0], [7.4, 2.1], [5.4, 4.5], [8.4, 4.6]].forEach(([a, b]) => s.push(fr(ex + a * 0.95, b)));
    [[-0.9, 0.4], [0.2, 0.9], [1.1, 0.3]].forEach(([a, b]) => s.push(fr(ex + a, b)));
  } else {
    const ln = (d, w = 0.45) => s.push(lineP(d, P.skinS, w, `opacity="0.9"`));
    for (const sg of [-1, 1]) {
      const x0 = ex + sg * (D.edx + ew + 0.6);
      ln(`M${f(x0)},${f(D.ey - 1)} l${f(sg * 1.5)},-0.8 M${f(x0)},${f(D.ey)} l${f(sg * 1.6)},0.2 M${f(x0)},${f(D.ey + 1)} l${f(sg * 1.4)},1`, 0.4);
      ln(`M${f(ex + sg * 4.2)},${f(D.ny - 0.2)} Q${f(ex + sg * 5.2)},${f(D.ny + 3)} ${f(ex + sg * 3.8)},${f(my + 0.2)}`, 0.5);   // nose to mouth corner
      ln(`M${f(ex + sg * 9)},${f(my + 1.2)} Q${f(ex + sg * 7)},${f(my + 4.5)} ${f(ex + sg * 3.5)},${f(my + 5.3)}`, 0.4);   // jowl
    }
    ln(`M${f(ex - 5.5)},-8.4 Q${f(ex)},-9.5 ${f(ex + 5.5)},-8.4`, 0.4); ln(`M${f(ex - 4.2)},-10.2 Q${f(ex)},-11 ${f(ex + 4.2)},-10.2`, 0.35);
  }
  // nose
  s.push(lineP(`M${f(ex + fx * 0.8 + 0.4)},${f(D.ey + 1.2)} Q${f(ex + fx * 0.8 + 2.2)},${f(D.ny + (g ? 0.4 : -0.2))} ${f(ex + fx * 0.8 + 0.1)},${f(D.ny + (g ? 1.3 : 0.9))}`, P.skinS, 0.75) + (fx < 0.3 && fx > -0.3 ? lineP(`M${f(ex - 1.2)},${f(D.ny + 1.1)} Q${f(ex)},${f(D.ny + 1.8)} ${f(ex + 1.2)},${f(D.ny + 1.1)}`, P.skinS, 0.7) : ""));
  // brows
  const bi = e.brIn, bo = e.brOut, bk = e.brKnit, bwid = D.bw, bc = P.brow, by = D.by;
  const brow = (sg, extra) => { const xo = ex + sg * (D.edx + ew * 0.95) * (fx * sg > 0.3 ? 0.88 : 1), xi = ex + sg * (1.0 + 0.3 - bk), xm = (xo + xi) / 2; return lineP(`M${f(xo)},${f(by + 0.5 - bo - extra)} Q${f(xm)},${f(by - 0.5 - (bi + bo) / 2 - extra)} ${f(xi)},${f(by - bi - extra)}`, bc, bwid); };
  s.push(brow(-1, e.brL) + brow(1, e.brR));
  // eyes
  const eo = { open: e.open, look: e.look, lookY: e.lookY, iris: P.iris, white: P.white, pupil: e.pupil, wet: e.wet, lowerUp: e.lowerUp, shut: e.shut, skin: P.skin, skinS: P.skinS };
  const farL = fx < -0.3, farR = fx > 0.3, eh = D.eh, ey = D.ey;
  s.push(eyeB(ex - D.edx, ey, ew * (farL ? 0.85 : 1), eh, { ...eo, dir: -1, look: e.look + (e.cross || 0) }) + eyeB(ex + D.edx, ey, ew * (farR ? 0.85 : 1), eh, { ...eo, dir: 1, look: e.look - (e.cross || 0) }));
  // tears: a track and a highlight only (never a drop standing on the cheek)
  if (e.tears > 0.02) for (const sg of [-1, 1]) {
    const x0 = ex + sg * (D.edx - 0.4), L = 5.2 * e.tears;
    s.push(lineP(`M${f(x0)},${f(ey + 1.4)} Q${f(x0 + sg * 0.5)},${f(ey + 1.4 + L * 0.5)} ${f(x0 + sg * 0.1)},${f(ey + 1.4 + L)}`, P.tear, 0.55, `opacity="0.75"`) + lineP(`M${f(x0 + sg * 0.5)},${f(ey + 1.6)} Q${f(x0 + sg * 1)},${f(ey + 1.4 + L * 0.5)} ${f(x0 + sg * 0.6)},${f(ey + 1.4 + L * 0.9)}`, P.skinS, 0.25, `opacity="0.7"`));
  }
  // mouth
  s.push(mouthSvg(who, P, e, ex * 0.8, my, fx));
  return s.join("");
}
// ---- profile outlines (facing screen-right; head space)
const PROF = {
  nora: [[-9.8, -2], [-8.2, -9], [-3.5, -11.7], [2.5, -11.6], [7.4, -9.3], [9.5, -5.2], [9.7, -2.4], [9.2, -0.3], [11.4, 3.0], [9.6, 4.6], [10.0, 6.1], [9.4, 7.5], [9.9, 8.6], [8.8, 10.0], [9.0, 12.0], [7.0, 12.7], [2, 11.6], [-3.5, 8.6], [-8.8, 3.6]],
  granny: [[-10.2, -2], [-8.6, -10], [-3.6, -12.6], [2.6, -12.4], [7.6, -9.8], [9.7, -5.4], [9.9, -2.4], [9.5, -0.2], [12.2, 4.3], [9.6, 5.6], [9.4, 7.2], [8.4, 8.2], [9.2, 9.3], [9.0, 11.0], [10.0, 12.2], [7.6, 12.8], [2, 11.8], [-3.5, 8.8], [-9.2, 3.8]],
};
function profileFace(who, P, e, st) {
  const D = HD[who], g = who === "granny", s = [], my = D.my;
  const bl = cl(e.blush, 0, 1.3) * (P.blushA ?? 0.4);
  s.push(`<ellipse cx="4.2" cy="${f(my - 2.6)}" rx="2.1" ry="1.2" fill="${P.blush}" opacity="${f(bl)}"/>`);
  if (!g) [[5.2, 3.2], [4.2, 4.1], [6.3, 4.2], [3.8, 2.4], [6.6, 2.6], [5, 5.1]].forEach(([a, b]) => s.push(circ(a, b, 0.2, P.frk, `opacity="0.85"`)));
  else { s.push(lineP(`M6.1,${f(D.ey - 1)} l1.4,-0.7 M6.1,${f(D.ey)} l1.5,0.2 M6.1,${f(D.ey + 1)} l1.3,0.9`, P.skinS, 0.4) + lineP(`M7.4,${f(D.ny + 1)} Q6.4,${f(D.ny + 4)} 6.4,${f(my + 0.5)}`, P.skinS, 0.45) + lineP(`M6.4,-8.2 Q8,-8.7 9,-8.2`, P.skinS, 0.35) + lineP(`M5.6,12 Q2,12.8 -1,11.6`, P.skinS, 0.45)); }
  s.push(brw(P, e, 5.4, 9.4, D));
  s.push(eyeB(7.1, D.ey, D.ew * 0.88, D.eh, { open: e.open, look: Math.max(e.look, 0.3), lookY: e.lookY, iris: P.iris, white: P.white, pupil: e.pupil, wet: e.wet, lowerUp: e.lowerUp, shut: e.shut, skin: P.skin, skinS: P.skinS, dir: 1 }));
  s.push(mouthSvg(who, P, { ...e, mw: Math.min(e.mw, 2.4) }, 8.2, my, 0.9).replace(/<\/?$/, ""));
  return s.join("");
}
function brw(P, e, x0, x1, D) { return lineP(`M${f(x0)},${f(D.by + 0.3 - e.brIn)} Q${f((x0 + x1) / 2)},${f(D.by - 0.5 - (e.brIn + e.brOut) / 2)} ${f(x1)},${f(D.by + 0.4 - e.brOut)}`, P.brow, D.bw); }

// ---- hair (head space). Each returns { back, front }: back is drawn behind the body, front over it with the head.
const shearPts = (pts, sw, y0 = 4) => pts.map(([x, y]) => [x + Math.tan(sw * D2R) * Math.max(0, y - y0), y]);
const mir = (pts) => pts.map(([x, y]) => [-x, y]);
const hairForm = (pts, P, o = {}) => form(smoothD(pts, true), P.hair, P.hairS, { sw: o.sw ?? 1.1, frac: o.frac ?? 0.33 });
const MASS_L = [[-10.2, -4], [-12.6, 2], [-12.1, 8.5], [-13.6, 14], [-12.1, 19.5], [-13.5, 25], [-11.1, 29.2], [-8.7, 26.2], [-9.4, 20.5], [-8.1, 14.5], [-9.1, 8.5], [-9.3, 2]];
const BACK_MASS = [[-10.6, -4], [-12.8, 8], [-13.4, 18], [-13.1, 28.5], [-9.5, 25.4], [-6, 29.6], [-2.5, 26], [1, 29.9], [4.5, 25.9], [8, 29.5], [11, 25.7], [13.4, 28.6], [13.2, 18], [12.8, 8], [10.6, -4], [0, -13]];
function capClip(D, fx, hairline, rx, ry, P) {   // the cap: an enlarged skull outline cut at the hairline polygon (its first 3 and last points are the cut-off box)
  const hd = headPath(fx * 2, -0.7, rx + 0.75, ry + 0.45, fx, D.chin), id = uid("cap");
  return `<clipPath id="${id}"><path d="${polyD(hairline)}"/></clipPath><g clip-path="url(#${id})">${form(hd, P.hair, P.hairS, { sw: 1.1, frac: 0.3 })}</g>` + inkP(smoothD(hairline.slice(3, hairline.length - 1)), 0.8);
}
function hairNora(P, view, fx, st, D, day) {
  const sw = st.hairSwing ?? 0, hx = fx * 2, rx = D.rx, ry = D.ry;
  let back = "", front = "";
  const mass = (pts, shade = true) => hairForm(shearPts(pts, sw), P);
  const sheenL = (x0, y0, x1, y1, x2, y2) => lineP(`M${f(x0)},${f(y0)} Q${f(x1)},${f(y1)} ${f(x2)},${f(y2)}`, P.sheen, 0.6, `opacity="0.9"`);
  if (view === "q") {
    const near = fx > 0.3 ? -1 : fx < -0.3 ? 1 : 0;   // side whose mass hangs in front
    const sh = (pts, dx) => pts.map(([x, y]) => [x + dx, y]);
    if (!day) {
      const bm = sh(BACK_MASS, -fx * 2.4);
      back += mass(bm);
      const Lm = MASS_L, Rm = mir(MASS_L);
      if (near === 0) front += mass(sh(Lm, 0)) + mass(sh(Rm, 0));
      else { const nearM = near < 0 ? Lm : Rm, farM = near < 0 ? Rm : Lm; back += mass(sh(farM.map(([x, y]) => [x * 0.82, y]), fx * 2.6)); front += mass(sh(nearM, fx * 1.2)); }
    } else {
      // the tail tied at the nape: behind, tie strip in green, loose tail to h 100
      const tx = -fx * 7.5, tail = [[tx - 2.6, 5], [tx - 3.4, 14], [tx - 3.8, 23], [tx - 1.4, 29.5], [tx + 0.6, 24], [tx + 1.4, 15], [tx + 2.4, 6]];
      back += hairForm(shearPts(tail, sw, 6), P) + lineP(`M${f(tx - 2.9)},6.8 L${f(tx + 2.9)},6.2`, P.tie, 1.5) + inkP(`M${f(tx - 2.9)},6.8 L${f(tx + 2.9)},6.2`, 0.4, `opacity="0.5"`);
    }
    const hl = day
      ? [[-14, -16], [14, -16], [14, 2.2], [hx + 10.8, 2.2], [hx + 10.2, -2], [hx + 8, -5.2], [hx + 3.5, -7.4], [hx - 3, -7.4], [hx - 8, -5.2], [hx - 10.4, -2], [hx - 10.8, 2.2], [-14, 2.2]]
      : [[-14, -16], [14, -16], [14, 2], [hx + 10.6, 2], [hx + 9.6, -1.6], [hx + 7.8, -4.8], [hx + 3.3, -8.1], [hx - 1, -7.9], [hx - 5, -6.8], [hx - 8.4, -4], [hx - 10.4, 1], [hx - 10.6, 2], [-14, 2]];
    // the right ear (screen-left) shows, a lock tucked behind it; the left ear is covered
    if (fx > -0.3) front += `<g class="ear"><ellipse cx="${f(hx - rx * (fx > 0.3 ? 0.9 : 0.99))}" cy="1.9" rx="1.15" ry="1.6" fill="${P.skin}" stroke="${INK}" stroke-width="0.7"/>${lineP(`M${f(hx - rx * (fx > 0.3 ? 0.9 : 0.99) - 0.2)},1 Q${f(hx - rx * 0.9 + 0.5)},1.9 ${f(hx - rx * 0.9 - 0.2)},3.2`, P.skinS, 0.4)}</g>`;
    front += capClip(D, fx, hl, rx, ry, P);
    if (!day) {
      const px = hx + 3.3;
      front += lineP(`M${f(px)},-8.1 Q${f(px + 0.7)},-10.6 ${f(px + 0.3)},-12.2`, P.hairS, 0.55);
      front += sheenL(hx - 6.5, -9.6, hx - 1.5, -12.4, hx + 1.6, -11.2) + sheenL(hx + 4.2, -11.6, hx + 6.6, -10.4, hx + 8, -7.8);
      front += [[-1.5, -12.4, -2.2, -15.2], [1.2, -12.7, 2.4, -15.4], [3.2, -12.2, 5.4, -14.2]].map(([a, b, c, d]) => lineP(`M${f(hx + a)},${f(b)} q${f((c - a) * 0.4)},${f((d - b) * 0.9)} ${f(c - a)},${f(d - b)}`, P.hair, 0.5)).join("");   // flyaway wisps at the crown
      if (fx > -0.3) front += lineP(`M${f(hx - rx * 0.9 + 0.2)},-1.8 Q${f(hx - rx * 1.0)},0.4 ${f(hx - rx * 0.95)},3.6`, P.hair, 1.1);   // the tucked lock
    } else {
      front += sheenL(hx - 6, -9.4, hx - 1, -12.3, hx + 4, -11.2);
      for (const sg of [-1, 1]) front += lineP(`M${f(hx + sg * 9.3)},-3.4 Q${f(hx + sg * 10.4)},4 ${f(hx + sg * 9.6)},${f(10.5 + sw * 0.1)}`, P.hair, 1.0);   // two side locks escaped
    }
  } else if (view === "side") {
    const pts = [[9.0, -5.0], [7.6, -9.9], [2.5, -12.6], [-3.5, -12.7], [-8.8, -10], [-11.2, -3.5], [-12.4, 5], [-13, 15], [-12.2, 23], [-10.4, 28.6], [-8, 26.4], [-6.4, 29], [-4.8, 24], [-5, 16], [-5.8, 9], [-6.4, 3.2], [-4.6, -1.5], [-1, -3.4], [3.5, -5.2]];
    const dpts = [[9.0, -5.0], [7.6, -9.9], [2.5, -12.6], [-3.5, -12.7], [-8.8, -10], [-11.2, -3.5], [-11.6, 3], [-10.4, 8.5], [-6.3, 7.4], [-5.8, 3.2], [-4.6, -1.5], [-1, -3.4], [3.5, -5.2]];
    if (!day) front += hairForm(shearPts(pts, sw), P) + sheenL(-6, -10, -1, -12.2, 4, -10.6);
    else {
      front += hairForm(dpts, P) + sheenL(-6, -10, -1, -12.2, 4, -10.6);
      const tail = [[-11, 6.8], [-12.6, 14], [-13.2, 23], [-11, 29.5], [-9.2, 24], [-8.8, 15], [-9, 9.4]];
      back += hairForm(shearPts(tail, sw, 6), P) + lineP(`M-11.6,7.1 L-8.9,8.4`, P.tie, 1.5);
    }
    front += `<ellipse cx="-1.9" cy="2" rx="1.3" ry="1.6" fill="${P.skin}" stroke="${INK}" stroke-width="0.7"/>` + lineP(`M-2.4,1.2 Q-1.4,2 -2.2,3.2`, P.skinS, 0.4);
  } else {   // back
    const sx = (fx || 0) * 2;
    if (!day) {
      front += hairForm(shearPts(BACK_MASS.map(([x, y]) => [x * 0.98, y + (y > 20 ? 0 : 0)]), sw), P);
      const gr = headPath(0, -0.7, rx + 0.9, ry + 0.5, 0, D.chin);
      front += form(gr, P.hair, P.hairS, { sw: 1.1, frac: 0.3 }) + lineP(`M3.2,-12.2 Q3.8,-6 3.3,2`, P.hairS, 0.55);
      front += [[-9, 4, -10, 13], [-5, 6, -5.6, 17], [-0.5, 7, -0.2, 20], [4, 6, 4.8, 17], [8.2, 4, 9.2, 14]].map(([a, b, c, d]) => lineP(`M${a},${b} Q${f((a + c) / 2 - 0.8)},${f((b + d) / 2)} ${c},${d}`, P.hairS, 0.5, `opacity="0.8"`)).join("") + sheenL(-6, -8, -1, -11.4, 4, -9.2);
      front += [[-1.5, -12.4, -2.2, -15.2], [1.2, -12.7, 2.4, -15.4]].map(([a, b, c, d]) => lineP(`M${a},${b} q${f((c - a) * 0.4)},${f((d - b) * 0.9)} ${f(c - a)},${f(d - b)}`, P.hair, 0.5)).join("");
    } else {
      const tail = [[-2.6, 6], [-3.4, 14], [-3.8, 23], [-1.4, 29.5], [0.6, 24], [1.4, 15], [2.4, 6]];
      const gr = headPath(0, -0.7, rx + 0.9, ry + 0.5, 0, D.chin);
      front += hairForm(shearPts(tail, sw, 6), P) + form(gr, P.hair, P.hairS, { sw: 1.1, frac: 0.3 }) + lineP(`M-3.2,6.4 L3.2,6.4`, P.tie, 1.6) + sheenL(-6, -8, -1, -11.4, 4, -9.2);
      for (const sg of [-1, 1]) front += lineP(`M${sg * 9.8},-2 Q${sg * 10.6},4 ${sg * 9.8},9`, P.hair, 0.9);
    }
  }
  return { back, front };
}
function hairGranny(P, view, fx, st, D) {
  const hx = fx * 2, rx = D.rx, ry = D.ry;
  let back = "", front = "";
  const streaks = (arr) => arr.map(([a, b, c, d, e2, f2]) => lineP(`M${f(a)},${f(b)} Q${f(c)},${f(d)} ${f(e2)},${f(f2)}`, P.streak, 0.55, `opacity="0.9"`)).join("");
  if (view === "q") {
    const hl = [[-14, -17], [14, -17], [14, 1.6], [hx + 10.9, 1.6], [hx + 10.5, -1], [hx + 8.6, -5], [hx + 4.4, -7.8], [hx + 0.6, -8.7], [hx - 3.4, -7.8], [hx - 8, -5], [hx - 10.4, -1], [hx - 10.8, 1.6], [-14, 1.6]];
    // both ears show: the hair is drawn back over the tops of them
    for (const sg of [-1, 1]) { const vis = fx * sg < 0.55; if (vis) front += `<ellipse cx="${f(hx + sg * rx * (Math.abs(fx) > 0.3 && fx * sg < 0 ? 0.88 : 1.0))}" cy="3" rx="1.2" ry="1.9" fill="${P.skin}" stroke="${INK}" stroke-width="0.7"/>`; }
    front += capClip(D, fx, hl, rx, ry, P);
    front += lineP(`M${f(hx + 0.6)},-8.7 Q${f(hx + 0.9)},-11 ${f(hx + 0.5)},-13.4`, P.hairS, 0.55);
    front += streaks([[hx + 0.8, -8.9, hx + 6, -9.7, hx + 9.8, -3.4], [hx + 0.4, -9, hx - 5, -9.8, hx - 9.8, -3.6], [hx + 2, -12.2, hx + 7, -11.2, hx + 9.2, -6.4], [hx - 2, -12.2, hx - 7, -11.2, hx - 9.2, -6.6], [hx + 3, -10.6, hx + 7.4, -8, hx + 8.8, -4.6]]);
    back += `<path d="M${f(hx - 6)},4 Q${f(hx)},7 ${f(hx + 6)},4 L${f(hx + 4)},9.8 Q${f(hx)},11 ${f(hx - 4)},9.8 Z" fill="${P.hair}"/>`;
  } else if (view === "side") {
    const pts = [[8.8, -5.6], [7.6, -10.2], [2.5, -13.2], [-4, -13.2], [-9.6, -9.8], [-11.4, -2], [-10.4, 6.4], [-7.2, 10], [-5.4, 7.6], [-4.2, 2.4], [-2.8, -0.8], [2, -3.8], [6, -5]];
    front += `<ellipse cx="-1.9" cy="2.8" rx="1.25" ry="1.8" fill="${P.skin}" stroke="${INK}" stroke-width="0.7"/>` + hairForm(pts, P) + streaks([[6, -7, 1, -11.8, -6, -10], [4, -5.6, -3, -10, -9, -5], [-3, -3, -6.5, 0, -9.4, 5.4]]);
  } else {
    const gr = headPath(0, -0.7, rx + 0.9, ry + 0.4, 0, D.chin);
    front += form(gr, P.hair, P.hairS, { sw: 1.1, frac: 0.3 }) + lineP(`M0,-13 Q0.3,-4 0,9`, P.hairS, 0.55) + streaks([[0.6, -12, 5, -6, 4.6, 5], [-0.6, -12, -5, -6, -4.6, 5], [3, -9, 8, -3, 8, 4]]);
  }
  return { back, front };
}
// the head: returns { back, front } in head space. who, st { yaw, expr fields }, P palette
function headParts(who, st, P) {
  const D = HD[who], yawN = ((st.yaw ?? 0) + 540) % 360 - 180, a = Math.abs(yawN), g = who === "granny";
  const e = { ...(g ? GRANNY_DEF : FACE_DEF), ...(st.e || {}) };
  const day = st.costume === "day" || st.light === "D";
  let view = a <= 62 ? "q" : a <= 118 ? "side" : "back", fx = clamp(Math.sin(yawN * D2R) * 1.15, -0.88, 0.88);
  if (view === "back") fx = Math.sin(yawN * D2R);
  const rx = D.rx, ry = D.ry;
  let back = "", front = "";
  const mirror = view === "side" && yawN < 0;
  if (mirror) Z.sh = -Z.sh;
  if (view === "q") {
    const hx = fx * 2, hd = headPath(hx, 0, rx, ry, fx, D.chin), dS = Z.sh, edge = dS > 0 ? hx + rx : hx - rx, ex = fx * 5 * (rx / 10), wC = clamp(Math.abs(edge - (ex + dS * (D.edx + D.ew + 0.7))), 0.5, 4.5);
    const hid = uid("hh");
    const hr = g ? hairGranny(P, "q", fx, st, D) : hairNora(P, "q", fx, st, D, day);
    back += hr.back;
    let s = form(hd, P.skin, P.skinS, { sw: 1.2, frac: wC / (2 * rx) });
    s += `<clipPath id="${hid}"><path d="${hd}"/></clipPath><g clip-path="url(#${hid})">${faceSvg(who, P, e, fx, st)}</g>`;
    if (st.hairStuck && !g) s += lineP(`M${f(hx - 8.8)},-3 Q${f(hx - 9.6 + fx)},3 ${f(hx - 4.4)},7.6`, P.hair, 0.9);
    front += s + hr.front;
  } else if (view === "side") {
    const pts = PROF[who], hd = smoothD(pts, true), hid = uid("hh");
    const hr = g ? hairGranny(P, "side", 0.9, st, D) : hairNora(P, "side", 0.9, st, D, day);
    back += hr.back;
    let s = form(hd, P.skin, P.skinS, { sw: 1.2, frac: 0.26, sh: -1 });
    s += `<clipPath id="${hid}"><path d="${hd}"/></clipPath><g clip-path="url(#${hid})">${profileFace(who, P, e, st)}</g>`;
    if (st.hairStuck && !g) s += lineP(`M-1,-2 Q3,2.5 6.6,6.6`, P.hair, 0.9);
    front += s + hr.front;
  } else {
    const hr = g ? hairGranny(P, "back", fx, st, D) : hairNora(P, "back", fx, st, D, day);
    back += hr.back;
    front += `<path d="${headPath(0, 0, rx, ry, 0, D.chin)}" fill="${P.skin}"/>` + hr.front;
  }
  if (mirror) { Z.sh = -Z.sh; back = `<g transform="scale(-1,1)">${back}</g>`; front = `<g transform="scale(-1,1)">${front}</g>`; }
  return { back, front, view, fx, yaw: yawN, e };
}

// ================================================================== THE RIG (3D body frame [lat, up, fwd] -> screen)
const PITCH = 0.2;   // camera a little above the hem: nearer points sit lower, so hems and ellipses read as 3D
const VIEWS = { front: 0, "3q": 45, side: 90, back: 180 };
const viewYaw = (v) => typeof v === "number" ? v : (VIEWS[v] ?? 0);
const sm01 = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const CHR = {
  nora:   { id: "nora", hipH: 68, ankle: 4, collar: 112, shH: 109, shW: 29, head: 128.2, neck: 4, lu: 23, lf: 23, hs: 0.21, thigh: 33.5, shin: 30.5, hipW: 6, footL: 19, nW: [2.9, 3.3], headFwd: 0, fwdLean: 0 },
  granny: { id: "granny", hipH: 72, ankle: 4.5, collar: 120, shH: 117, shW: 33, head: 136.8, neck: 4.5, lu: 25, lf: 25, hs: 0.245, thigh: 35, shin: 33, hipW: 6.5, footL: 22, nW: [3.1, 3.5], headFwd: 3.4 },
};
function rig(CH, S) {
  const yaw = viewYaw(S.view ?? "front"), lean = S.lean ?? 0, twist = S.twist ?? 0, hip = S.hip ?? [0, 0, 0], k = S.k ?? 10;
  const yt = yaw + twist, headTurn = S.headTurn ?? 0, yh = yt + headTurn;
  const wgt = (h) => sm01((h - (CH.hipH - 6)) / 22);
  const U = (p) => {
    const w = wgt(p[1]), q = rotLean(p, [0, CH.hipH, 0], lean * w, twist * w), hw = clamp(p[1] / CH.hipH);
    return [q[0] + hip[0] * hw, q[1] + hip[1] * hw, q[2] + hip[2] * hw];
  };
  const scr = (p, ya = yaw) => { const r = proj(p, ya); return [r.x, r.y + PITCH * r.d]; };
  const sU = (p) => scr(U(p));
  const half = (hw, hd) => Math.hypot(hw * Math.cos(yt * D2R), hd * Math.sin(yt * D2R));
  // the silhouette row of the body at height h: left / right screen points (the 3D centre line plus the projected half width)
  const row = (h, hw, hd, fb = 0) => { const c = sU([0, h, fb]), hf = half(hw, hd); return { L: [c[0] - hf, c[1]], R: [c[0] + hf, c[1]], c }; };
  // a point on the front (sg = +1) or back (-1) surface of the body at height h and lateral position lat (hd = depth half-width, hw = lateral half-width)
  const surf = (lat, h, hw, hd, sg = 1) => [lat, h, sg * hd * Math.sqrt(Math.max(0, 1 - (lat / hw) ** 2))];
  // an ellipse ring of the body at height h from the left (t = 0) to the right (t = 1) through the front (sg = 1) or the back; screen points
  const ring = (h, hw, hd, sg, n = 7) => { const o = []; for (let i = 0; i <= n; i++) { const a = Math.PI * i / n; o.push(sU([-hw * Math.cos(a), h, sg * hd * Math.sin(a)])); } return o; };
  const facing = Math.cos(yt * D2R);   // > 0: the front of the torso shows
  return { CH, S, yaw, yt, yh, lean, twist, hip, k, U, scr, sU, half, row, surf, ring, facing, wgt };
}
// ---- arms: two-bone in 3D, projected; sleeve + skin tubes; the hand = attachedArm clipped at the wrist
const HOLDPT = { hold: [0, -120], grip: [0, -150], pinch: [-24, -196], palm: [0, -96], open: [0, -110], point: [0, -110] };   // where a held prop sits, hand units
function armSvg(R, side, o) {
  const { CH, S, k } = R, sg = side === "R" ? -1 : 1, id = `${CH.id}.${side}`;
  const S3 = R.U([sg * (CH.shW / 2 - (o.armW ?? [3.5])[0] + 0.5), CH.shH - 2.6, 0]);
  const rest = [sg * (CH.shW / 2 + 1.5), CH.shH - (CH.lu + CH.lf) * 0.985, 3.5];
  const tgt = (S.W && S.W[side]) ? S.W[side] : rest;
  const pole = (S.E && S.E[side]) ? S.E[side] : [sg * 0.55, -0.9, -0.6];
  const r = ik3(S3, tgt, CH.lu, CH.lf, pole);
  const s2 = R.scr(S3), e2 = R.scr(r.E), w2 = R.scr(r.W), dep = proj(S3, R.yaw).d;
  const fa = len2(sub2(w2, e2)), ua = len2(sub2(e2, s2));
  let dir = fa > 1.2 ? mul2(sub2(w2, e2), 1 / fa) : (len2(sub2(w2, s2)) > 1 ? mul2(sub2(w2, s2), 1 / len2(sub2(w2, s2))) : [0, 1]);
  const ha = (S.HA && S.HA[side]) ?? 0, a0 = Math.atan2(dir[0], -dir[1]) + ha * D2R, ang = a0 * R2D;
  const dirH = [Math.sin(a0), -Math.cos(a0)];
  const wd = o.armW ?? [3.5, 3.1, 2.6];   // half widths (sleeve): shoulder, elbow, wrist
  const sl = o.sleeveEnd ?? 1;   // share of the forearm the sleeve covers
  const wS = sl < 1 ? mid2(e2, w2, sl) : w2;
  let svg = "";
  if (sl < 1) svg += merged([{ d: tube([mid2(e2, w2, sl * 0.6), w2], [wd[1] * 0.62, wd[2] * 0.55], { cap: 0.2 }), fill: o.skin }], { shade: o.skinS, ink: 1.1 });
  svg += merged([{ d: tube([s2, mid2(s2, e2), e2, mid2(e2, wS), wS], [wd[0], (wd[0] + wd[1]) / 2, wd[1], (wd[1] + wd[2]) / 2, wd[2]], { cap: 0.35 }), fill: o.sleeve, shade: o.sleeveS }], { ink: 1.15 });
  if (o.cuff) svg += o.cuff(wS, dirH, wd[2]);
  if (o.sleeveDeco) svg += o.sleeveDeco({ s2, e2, w2, wS, dirH });
  // the prop in the hand and the hand
  const hs = S.hs ?? CH.hs, H = (S.H && S.H[side]) ?? "open", hand = S.hand ?? (k < 7 ? "mitt" : "simple"), Lr = Math.max(13, fa), rt = [w2[0] - dirH[0] * Lr, w2[1] - dirH[1] * Lr];
  const hp = HOLDPT[H] ?? HOLDPT.open, ca = Math.cos(a0), sa = Math.sin(a0), sc = hs * 0.2;
  const hx = w2[0] + (hp[0] * ca - hp[1] * sa) * sc * 1 - 0, hy = w2[1] + (hp[0] * sa + hp[1] * ca) * sc;
  const hold2 = [hx, hy];
  const pr = S.prop && S.prop[side];
  const pOff = pr && pr.off ? ` translate(${f(pr.off[0])},${f(pr.off[1])})` : "";
  if (pr && pr.under !== false && H !== "palm") svg += `<g transform="translate(${f(hold2[0])},${f(hold2[1])}) rotate(${f(pr.rot ?? 0)})${pOff}">${pr.svg}</g>`;
  const ao = { root: { x: rt[0] * 5, y: rt[1] * 5 }, hand: { x: w2[0] * 5, y: w2[1] * 5 }, scale: hs, sleeve: o.skin, skin: o.skin, pose: H === "palm" || H === "open" || H === "pinch" || H === "grip" || H === "point" ? H : "hold", look: "simple", mitt: hand === "mitt", owner: id + ".hand", headH: 24 * 5 };
  if (H === "hold" || H === "grip" && pr) { ao.pose = "hold"; ao.bar = { d: (pr?.bar ?? 1.4) * 5, fill: pr?.barFill ?? "#8d87a6" }; }
  if (H === "hold" && !pr) ao.bar = { d: 1.8 * 5, fill: "#00000000" };
  const cid = uid("hc");
  const hsvg = attachedArm(ao);
  svg += `<clipPath id="${cid}"><rect x="-40" y="-45" width="80" height="45.3" transform="translate(${f(w2[0])},${f(w2[1])}) rotate(${f(ang)})"/></clipPath><g clip-path="url(#${cid})"><g transform="scale(0.2)">${hsvg}</g></g>`;
  if (pr && (pr.under === false || H === "palm")) svg += `<g transform="translate(${f(hold2[0])},${f(hold2[1])}) rotate(${f(pr.rot ?? 0)})${pOff}">${pr.svg}</g>`;
  // arm log for armcheck
  const trueU = CH.lu, trueF = CH.lf, foreU = ua / trueU, foreF = fa / trueF;
  const ent = logArm({ owner: id, shoulder: [...s2], elbow: Math.min(foreU, foreF) < 0.8 ? null : [...e2], wrist: [...w2], k, headH: 24, headW: 20, handLen: 13.5, sleeveW: wd[0] * 2, cuff: [...wS], glove: [...w2], midX: R.sU([0, CH.shH, 0])[0], side: Math.abs(Math.sin(R.yt * D2R)) > 0.9, holding: !!pr, fore: Math.min(1, (ua + fa) / (trueU + trueF)), under: undefined });
  return { svg, dep, s2, e2, w2, ang, hold: hold2, sg, E3: r.E, W3: r.W, ent };
}

// ---- legs and feet
const hull = (P) => { const p = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = []; for (const q of p) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); } for (const q of p.slice().reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); } return lo.slice(0, -1).concat(up.slice(0, -1)); };
function footSvg(R, A, out, sg, o) {
  const { CH } = R, raise = Math.max(0, A[1] - CH.ankle), oa = (out ?? 12) * D2R, d = [sg * Math.sin(oa), 0, Math.cos(oa)], pp = [d[2], 0, -d[0]], Lf = CH.footL;
  const at = (a, b, up = 0) => R.scr([A[0] + d[0] * a + pp[0] * b, up, A[2] + d[2] * a + pp[2] * b]);
  const w = o.shoe ? 3.5 : 3.1, hgt = (a) => a < 0 ? 3.9 : a < 4 ? lerp(3.9, 3.0, a / 4) : lerp(3.0, 1.1, clamp((a - 4) / (Lf - 8)));
  const sole = [[-4.4, 0], [-4.2, 1.9], [0, 3.2], [7, 3.4], [Lf - 7, 2.7], [Lf - 3.8, 1], [Lf - 3.2, 0], [Lf - 3.8, -1], [Lf - 7, -2.7], [7, -3.4], [0, -3.2], [-4.2, -1.9]].map(([a, b]) => [a, b * (w / 3.2)]);
  const bot = sole.map(([a, b]) => at(a, b, (a < 0 ? raise : a < 4 ? raise * (1 - a / 4) : 0))), top = sole.map(([a, b]) => at(a, b * 0.82, (a < 0 ? raise : a < 4 ? raise * (1 - a / 4) : 0) + hgt(a)));
  const hl = hull([...bot, ...top]), d0 = smoothD(hl, true);
  let s = form(d0, o.fill, o.shade, { sw: 1.1, frac: 0.3, rim: false });
  s += lineP(smoothD(top, true), o.shade, 0.5, `opacity="0.75"`);
  if (o.toeCap) s += lineP(smoothD([at(Lf - 8.5, -w * 0.8, 0.9), at(Lf - 6.2, -w * 0.9, 1.9), at(Lf - 4.2, 0, 1.9), at(Lf - 6.2, w * 0.9, 1.9), at(Lf - 8.5, w * 0.8, 0.9)]), o.toeCap, 0.7);
  if (o.toes) for (let i = 0; i < 4; i++) s += lineP(`M${pt(at(Lf - 5.3, -w * 0.6 + i * 1.3, 0.9))} l0.01,0.01`, o.shade, 0.55, `opacity="0.8"`);
  return { svg: s, pts: hl };
}
function legSvg(R, side, o) {
  const { CH, S } = R, sg = side === "R" ? -1 : 1, Lg = (S.legs && S.legs[side]) || {};
  const Hj = [sg * CH.hipW + R.hip[0], CH.hipH + R.hip[1], R.hip[2]];
  const A = Lg.A ?? [sg * 7 + (S.stance ?? 0) * sg, CH.ankle, 0];
  const r = ik3(Hj, A, CH.thigh, CH.shin, Lg.pole ?? [sg * 0.12, 0.05, 1]);
  const hj2 = R.scr(Hj), k2 = R.scr(r.E), a2 = R.scr(r.W);
  const col = o.leg, colS = o.legS;
  let s = merged([{ d: tube([hj2, mid2(hj2, k2), k2, mid2(k2, a2, 0.55), a2], [4.9, 4.4, 3.5, 2.7, 2.15], { cap: 0.1 }), fill: col, shade: colS }], { ink: 1.1 });
  const ft = footSvg(R, r.W, Lg.out ?? (S["foot" + side] ?? 12), sg, o);
  return { svg: s + ft.svg, dep: proj(Hj, R.yaw).d, a2, k2 };
}
function headBlock(R, P, who, S, neckSkin, neckSkinS) {
  const { CH } = R, D = HD[who], k = R.k;
  const Hc3 = R.U([0, CH.head + (S.headUp ?? 0), CH.headFwd + (S.headFwd ?? 0)]);
  let pos = R.scr(Hc3);
  const nod = S.headNod ?? 0, tilt = S.headTilt ?? 0, rot0 = tilt + nod * Math.sin(R.yh * D2R);
  pos = [pos[0], pos[1] + nod * 0.12 * Math.abs(Math.cos(R.yh * D2R))];
  const bs0 = R.scr(R.U([0, CH.collar, 0])), nAng = Math.atan2(pos[0] - bs0[0], -(pos[1] - bs0[1])) * R2D;   // a leaning neck carries the head over with it (headcheck HEAD_TILT)
  const follow = Math.sign(nAng) * Math.max(0, Math.abs(nAng) - 12) * 0.95, rot = rot0 + follow;
  const e = faceFrom(who, S);
  const hp = headParts(who, { ...S, yaw: R.yh, e, hairSwing: S.hairSwing ?? 0 }, P);
  const base = R.scr(R.U([0, CH.collar, 0]));
  const view = Math.abs(Math.sin(R.yh * D2R)) > 0.95 ? "side" : Math.abs(R.yh) > 118 ? "back" : "front";
  const neck = attachedNeck({ base: { x: base[0], y: base[1] }, head: { x: pos[0], y: pos[1] }, rot, scale: 1, jaw: D.ry * D.chin * 0.9, wTop: CH.nW[0], wBot: CH.nW[1], skin: neckSkin, skinS: neckSkinS, lw: 1.1, owner: CH.id, headH: D.ry * (1.05 + D.chin), headW: 20, k, view, hidden: false });
  const tf = `translate(${f(pos[0])},${f(pos[1])}) rotate(${f(rot)})`;
  return { neck, back: `<g transform="${tf}">${hp.back}</g>`, front: `<g transform="${tf}">${hp.front}</g>`, pos, rot, hp };
}
// expression: a key / object / loose face fields in st
const FACE_KEYS = Object.keys(FACE_DEF).concat(["look", "lookY"]);
function faceFrom(who, S) {
  const tab = who === "nora" ? NORA_KEYS : GRANNY_KEYS;
  let base = typeof S.expr === "string" ? tab[S.expr] : S.expr;
  if (Array.isArray(base)) base = base[S.exprState ?? 0];
  const e = { ...(who === "granny" ? GRANNY_DEF : FACE_DEF), ...(base || {}) };
  for (const kk of FACE_KEYS) if (S[kk] !== undefined) e[kk] = S[kk];
  if (S.blink) e.open *= 1 - clamp(S.blink);
  if (S.talk != null) { e.talk = S.talk; }
  return e;
}
const finishFigure = (S, body, A) => {
  const k = S.k ?? 10, sx = S.flip ? -1 : 1;
  const px = (p) => ({ x: +(((S.x ?? 0) + sx * p[0] * k)).toFixed(1), y: +(((S.y ?? 0) + p[1] * k)).toFixed(1) });
  const out = {};
  for (const key of Object.keys(A)) { const v = A[key]; out[key] = v && v.w2 ? { ...px(v.w2), ang: sx < 0 ? -v.ang : v.ang, hold: px(v.hold) } : v && Array.isArray(v) ? px(v) : v; }
  return { svg: `<g class="bp-${S._id}" transform="translate(${f(S.x ?? 0)},${f(S.y ?? 0)}) scale(${f(sx * k)},${f(k)})">${body}</g>`, A: out };
};

// ================================================================== NORA
const rowAt = (rows, h) => { for (let i = 1; i < rows.length; i++) if (h >= rows[i][0]) { const a = rows[i - 1], b = rows[i], u = (h - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * u; } return rows[rows.length - 1][1]; };
const NR_NIGHT = [[109, 14.5], [100, 15.4], [90, 16.4], [80, 17.4], [70, 18.4], [60, 19.2], [50, 19.9], [40, 20.4], [30, 20.8], [22, 21]];
const NR_BOD = [[109, 14.5], [100, 13.2], [92, 11.2], [84, 9.9]], NR_SKIRT = [[84, 9.9], [78, 12.2], [66, 14], [50, 15.6], [38, 16.8], [26, 17.6]];
const hdOf = (hw, base = 0.5, add = 1.7) => hw * base + add;
// stitch rows (V marks) along an edge polyline (screen points), offset toward `toward`
function vMarks(edge, toward, offs, step = 2.1) {
  let s = "";
  for (const off of offs) {
    let d = "", acc = 0;
    for (let i = 1; i < edge.length; i++) {
      const a = edge[i - 1], b = edge[i], L = len2(sub2(b, a)), u = mul2(sub2(b, a), 1 / (L || 1)); let n = [-u[1], u[0]];
      if (v2dot(n, sub2(toward, a)) < 0) n = [-n[0], -n[1]];
      for (let t = acc; t < L; t += step) { const c = add2(add2(a, mul2(u, t)), mul2(n, off)); d += `M${pt(add2(add2(c, mul2(u, -0.5)), mul2(n, 0.5)))} L${pt(add2(c, mul2(n, -0.35)))} L${pt(add2(add2(c, mul2(u, 0.5)), mul2(n, 0.5)))} `; }
      acc = ((acc + Math.ceil((L - acc) / step) * step) - L);
    }
    s += d;
  }
  return s;
}
const v2dot = (a, b) => a[0] * b[0] + a[1] * b[1];
function bowSvg(c, rot, col, colS, size = 1) {
  const l = (a) => `<ellipse cx="0" cy="0" rx="${f(1.5 * size)}" ry="${f(0.8 * size)}" transform="translate(${f(Math.cos(a * D2R) * 1.4 * size)},${f(Math.sin(a * D2R) * 1.4 * size - 0.2)}) rotate(${f(a)})" fill="${col}" stroke="${INK}" stroke-width="0.45"/>`;
  return `<g transform="translate(${f(c[0])},${f(c[1])}) rotate(${f(rot)})">${l(-20)}${l(200)}${lineP(`M0,0.2 Q-0.8,2.4 -1.6,${f(3.6 * size)} M0,0.2 Q0.9,2.4 1.5,${f(3.8 * size)}`, col, 0.5 * size)}${circ(0, 0, 0.55 * size, colS, `stroke="${INK}" stroke-width="0.35"`)}</g>`;
}
function noraBody(R, P, S, costume) {
  const day = costume === "day", facing = R.facing, sgF = facing >= 0 ? 1 : -1;
  const hwOf = (h) => rowAt(day ? (h >= 84 ? NR_BOD : NR_SKIRT) : NR_NIGHT, h);
  const F = (lat, h, extraW = 0, extraD = 0, sg = 1) => { const hw = hwOf(h) + extraW; return R.scr(R.U(R.surf(lat, h, hw, hdOf(hwOf(h)) + extraD, sg))); };
  let dress = "", over = "", under = "";
  const parts = [];
  if (!day) {
    if (S.seated) {
      const rr = NR_NIGHT.filter(([h]) => h >= 70), L = rr.map(([h, hw]) => R.row(h, hw, hdOf(hw)).L), Rr = rr.map(([h, hw]) => R.row(h, hw, hdOf(hw)).R).reverse();
      dress += merged([{ d: smoothD([...L, ...Rr, R.sU([0, 111.3, 0])], true), fill: P.gown, shade: P.gownS }], { ink: 1.25 });
    } else {
      const L = NR_NIGHT.map(([h, hw]) => R.row(h, hw, hdOf(hw)).L), Rr = NR_NIGHT.map(([h, hw]) => R.row(h, hw, hdOf(hw)).R).reverse();
      const hem = R.ring(22, 21, hdOf(21), sgF, 8).slice(1, -1);
      const top = [R.sU([0, 111.3, 0])];
      parts.push({ d: smoothD([...L, ...hem, ...Rr, ...top], true), fill: P.gown, shade: P.gownS, frac: 0.34 });
      dress += merged(parts, { ink: 1.25 });
      const tuck = R.ring(28, 20.4, hdOf(20.4), sgF, 8);
      dress += lineP(smoothD(tuck), P.gownS, 0.6) + lineP(smoothD(R.ring(26.6, 20.6, hdOf(20.6), sgF, 8)), P.gownS, 0.35, `opacity="0.7"`);
    }
    if (facing > 0.1) dress += bowSvg(F(0, 108.2, 0.2, 0.4), 0, P.gown, P.gownS);
    // shawl
    const dep = (h) => 2.6;
    const panel = (m) => [[-4.8, 112.8], [-10, 111.8], [-15.8, 108.4], [-17.7, 102.5], [-14.8, 97.4], [-8.4, 94.6], [-2, 96.6], [0, 99.2], [-2, 102.4], [-4.1, 107.4]].map(([la, h]) => F(m * la, h, 2.6, 1.0));
    if (facing > -0.2) {
      for (const m of [1, -1]) {   // m = +1: the right panel (her right, lat < 0)
        const pts = panel(m), d = smoothD(pts, true);
        over += form(d, P.shawl, P.shawlS, { sw: 1.2, frac: 0.36 });
        const edge = [F(m * -17.7, 102.5, 2.6, 1.0), F(m * -14.8, 97.4, 2.6, 1.0), F(m * -8.4, 94.6, 2.6, 1.0), F(m * -2, 96.6, 2.6, 1.0)];
        over += lineP(vMarks(edge, F(m * -9, 106, 2.6, 1.0), [0.9, 2.0, 3.1]), P.shawlS, 0.3, `opacity="0.9"`);
      }
      const kn = F(0, 98.4, 2.6, 1.6), t1 = [kn, F(-1.4, 92.6, 2.6, 1.8), F(-2.4, 86.4, 2.6, 1.6)], t2 = [kn, F(1.3, 92.2, 2.6, 1.8), F(2.6, 86, 2.6, 1.6)];
      for (const tl of [t1, t2]) over += merged([{ d: tube(tl, [0.9, 0.85, 0.7], { cap: 0.5 }), fill: P.shawl, shade: P.shawlS }], { ink: 0.8 });
      over += form(`M${f(kn[0] - 2.1)},${f(kn[1])} a2.1,1.8 0 1 1 4.2,0 a2.1,1.8 0 1 1 -4.2,0 Z`, P.shawl, P.shawlS, { sw: 0.9, frac: 0.4 });
      const dn = F(9.3, 105.2, 2.6, 1.2);
      over += `<g transform="translate(${f(dn[0])},${f(dn[1])}) rotate(-20)"><rect x="-2" y="-1.5" width="4" height="3" fill="${P.darn}" stroke="${INK}" stroke-width="0.3"/>${lineP("M-1.5,-0.7 L1.5,-0.7 M-1.5,0 L1.5,0 M-1.5,0.7 L1.5,0.7", P.shawlS, 0.2)}</g>`;
    }
    if (facing < 0.25) {
      const bp = [[-17.2, 106.6], [-9, 111.8], [0, 112.8], [9, 111.8], [17.2, 106.6], [10, 96], [0, 78], [-10, 96]];
      const back = bp.map(([la, h]) => F(la, h, 2.4, 1.0, -1)), d = smoothD([back[0], back[1], back[2], back[3], back[4], R.scr(R.U(R.surf(7, 92, 12, 6, -1))), back[6], R.scr(R.U(R.surf(-7, 92, 12, 6, -1)))], true);
      over += form(d, P.shawl, P.shawlS, { sw: 1.2, frac: 0.36 });
      const e1 = [back[4], F(10.5, 94, 2.4, 1, -1), back[6]], e2 = [back[6], F(-10.5, 94, 2.4, 1, -1), back[0]];
      if (Math.abs(Math.sin(R.yt * D2R)) < 0.8) over += lineP(vMarks(e1, back[2], [1, 2.2, 3.4]) + vMarks(e2, back[2], [1, 2.2, 3.4]), P.shawlS, 0.3, `opacity="0.9"`);
    }
  } else {
    const bodL = NR_BOD.map(([h, hw]) => R.row(h, hw, hdOf(hw, 0.5, 1.2)).L), bodR = NR_BOD.map(([h, hw]) => R.row(h, hw, hdOf(hw, 0.5, 1.2)).R).reverse();
    parts.push({ d: smoothD([...bodL, ...bodR, R.sU([0, 111.3, 0])], true), fill: P.dress, shade: P.dressS, frac: 0.34 });
    const skL = NR_SKIRT.map(([h, hw]) => R.row(h, hw, hdOf(hw, 0.5, 1.6)).L), skR = NR_SKIRT.map(([h, hw]) => R.row(h, hw, hdOf(hw, 0.5, 1.6)).R).reverse();
    const hem = R.ring(26, 17.6, hdOf(17.6, 0.5, 1.6), sgF, 8).slice(1, -1);
    parts.push({ d: smoothD([...skL, ...hem, ...skR], true), fill: P.dress, shade: P.dressS, frac: 0.34 });
    dress += merged(parts, { ink: 1.25 });
    if (facing > -0.1) for (const la of [-7, -3.4, 0, 3.4, 7]) dress += lineP(`M${pt(F(la, 83, 0, 0.4))} L${pt(F(la * 1.2, 74, 0, 0.4))}`, P.dressS, 0.45, `opacity="0.85"`);
    dress += lineP(smoothD(R.ring(84, 9.9, hdOf(9.9, 0.5, 1.4), sgF, 6)), P.dressS, 0.5);
    // apron (front panel) + patch pocket on her right hip
    const apH = [[83.6, 10.9], [81, 11], [60, 13.2], [37, 14.8]];
    if (facing > -0.15) {
      const ap = [...apH.map(([h, w]) => F(-w, h, 0.5, 0.9)), ...Array.from({ length: 7 }, (_, i) => F(lerp(-14.8, 14.8, (i + 1) / 8), 37, 0.5, 0.9)), ...apH.slice().reverse().map(([h, w]) => F(w, h, 0.5, 0.9))];
      over += form(smoothD(ap, true), P.apron, P.apronS, { sw: 1.15, frac: 0.34 });
      if (S.comb) { const p0 = F(-6.5, 62.6, 0.8, 1.5); over += `<g transform="translate(${f(p0[0])},${f(p0[1] + 0.5)}) scale(${f(Math.max(0.55, Math.abs(Math.cos(R.yt * D2R))) * 0.9)},0.9)">${silverComb({ light: "D" })}</g>`; }
      over += lineP(smoothD([F(-10.9, 81, 0.5, 1), F(0, 81, 0.5, 1.2), F(10.9, 81, 0.5, 1)]), P.apronS, 0.55);
      const pk = [F(-13.4, 62, 0.8, 1.3), F(-6, 62.6, 0.8, 1.5), F(1.4, 62, 0.8, 1.3), F(1.9, 49.3, 0.8, 1.3), F(-6, 48.6, 0.8, 1.5), F(-13.5, 49.3, 0.8, 1.3)];
      over += form(smoothD(pk, true), mix(P.apron, "#c9b58a", 0.22), P.apronS, { sw: 0.85, frac: 0.34 }) + lineP(smoothD([F(-12.4, 60.6, 0.8, 1.4), F(-6, 61.2, 0.8, 1.6), F(0.4, 60.6, 0.8, 1.4)]), P.apronS, 0.35, `stroke-dasharray="0.5 0.5"`);
    }
    if (facing < 0.3) over += bowSvg(F(0, 82, 0, 0.4, -1), 0, P.apron, P.apronS, 1.1);
  }
  return { dress, over, under, F };
}

function wrap(S, t) {   // wrist tremble (old hands / fear): deterministic 6 Hz offsets on the wrist targets
  const tr_ = S.tremble ?? 0; if (!tr_ || !S.W) return S.W;
  const W = {}; for (const sd of Object.keys(S.W)) { const w = S.W[sd], ph = t * Math.PI * 2 * 6 + (sd === "R" ? 0 : 1.7); W[sd] = [w[0] + Math.sin(ph) * 0.5 * tr_, w[1] + Math.cos(ph * 1.3) * 0.4 * tr_, w[2]]; }
  return W;
}
export function nora(st = {}, t = 0) {
  const S = { ...(NORA_POSES[st.pose] || {}), ...st }; S.t = st.t ?? t; S._id = "nora";
  if (Array.isArray(S.expr)) { S.exprState = S.expr[1]; S.expr = S.expr[0]; }
  const costume = S.costume ?? (S.light === "D" ? "day" : "night"), light = S.light ?? (costume === "day" ? "D" : "W");
  S.light = light; S.k = S.k ?? 10; S.W = wrap(S, S.t); resolveProps(S);
  const P = palNora(light, costume), day = costume === "day";
  setLight(light, S.key ?? -1, !!S.flip);
  const bre = (S.breathe ?? 0) * Math.sin(S.t * Math.PI * 2 / 3.2) * 0.4; S.hip = [(S.hip ?? [0, 0, 0])[0], (S.hip ?? [0, 0, 0])[1] + bre, (S.hip ?? [0, 0, 0])[2]];
  const R = rig(CHR.nora, S), Hd = headBlock(R, P, "nora", S, P.skin, P.skinS);
  const body = noraBody(R, P, S, costume);
  // arms
  const sleeve = day ? { sleeve: P.dress, sleeveS: P.dressS, skin: P.skin, skinS: P.skinS, sleeveEnd: 0.91, armW: [3.4, 3.0, 2.6] } : { sleeve: P.gown, sleeveS: P.gownS, skin: P.skin, skinS: P.skinS, armW: [3.5, 3.1, 2.7] };
  const cuffN = (side) => (wS, dir, w) => { const pp = [-dir[1], dir[0]]; let c = ""; for (const o of [0.7, 1.5, 2.3]) { const q = sub2(wS, mul2(dir, o)); c += `M${pt(add2(q, mul2(pp, w * 0.92)))} L${pt(sub2(q, mul2(pp, w * 0.92)))} `; } c = lineP(c, P.gownS, 0.35, `opacity="0.9"`); if (side === "R") c += lineP(`M${pt(add2(wS, mul2(pp, w * 0.7)))} q${f(pp[0] * 0.8 + dir[0] * 1.8)},${f(pp[1] * 0.8 + dir[1] * 1.8 + 1.6)} ${f(pp[0] * 0.3 + dir[0] * 0.5)},${f(pp[1] * 0.3 + dir[1] * 0.5 + 4)}`, P.gown, 0.4) + inkP(`M${pt(add2(wS, mul2(pp, w * 0.7)))} q${f(pp[0] * 0.8 + dir[0] * 1.8)},${f(pp[1] * 0.8 + dir[1] * 1.8 + 1.6)} ${f(pp[0] * 0.3 + dir[0] * 0.5)},${f(pp[1] * 0.3 + dir[1] * 0.5 + 4)}`, 0.2); return c; };
  const arms = ["R", "L"].map((sd) => armSvg(R, sd, { ...sleeve, cuff: day ? undefined : cuffN(sd) }));
  arms.forEach((a, i) => { a.under = a.dep < -2 && !(S.over && S.over[i ? "L" : "R"]); if (S.under && S.under[i ? "L" : "R"] != null) a.under = !!S.under[i ? "L" : "R"]; if (a.ent) a.ent.under = a.under; });
  // legs
  const legC = day ? { leg: P.sock, legS: P.sockS, shoe: true, fill: P.boot, shade: P.bootS, toeCap: mix(P.boot, "#c9a07a", 0.35) } : { leg: P.skin, legS: P.skinS, fill: P.skin, shade: P.skinS, toes: true };
  const legs = ["R", "L"].map((sd) => legSvg(R, sd, legC)).sort((a, b) => a.dep - b.dep);
  let boots = "";
  if (day) for (const sd of ["R", "L"]) { const sg = sd === "R" ? -1 : 1, Lg = (S.legs && S.legs[sd]) || {}, A = Lg.A ?? [sg * 7, CHR.nora.ankle, 0]; const a3 = R.scr(A), up = R.scr([A[0], A[1] + 9, A[2]]); boots += merged([{ d: tube([up, a3], [3.0, 3.3], { cap: 0.3 }), fill: P.boot, shade: P.bootS }], { ink: 1 }) + lineP(`M${pt(add2(mid2(up, a3), [-1.4, 0]))} l2.8,0.3 M${pt(add2(mid2(up, a3, 0.3), [-1.4, 0]))} l2.8,0.3`, P.apronS, 0.45); }
  const shad = S.shadow ? `<ellipse cx="0" cy="0.4" rx="${f(22)}" ry="${f(3.6)}" fill="#000" opacity="0.2"/>` : "";
  const drape = S.seated ? seatedDrape(R, P, S, { fill: day ? P.dress : P.gown, shade: day ? P.dressS : P.gownS, wT: [6.2, 5.6, 5.0], wS: [4.8, 5.4, 5.9], hemF: 0.8, hipRows: [[86, 12, 7], [74, 12.5, 7.5]] }) : "";
  let svg = shad + Hd.back + arms.filter((a) => a.under).map((a) => a.svg).join("") + legs.map((l) => l.svg).join("") + boots + body.dress + drape + Hd.neck + body.over + Hd.front + arms.filter((a) => !a.under).sort((a, b) => a.dep - b.dep).map((a) => a.svg).join("");
  if (S.extra) svg += S.extra;
  return finishFigure(S, svg, { R: arms[0], L: arms[1], head: Hd.pos });
}


// ================================================================== GRANNY
const GR_BOD = [[117, 16.5], [111, 16.4], [105, 15.8], [96, 15.3], [88, 15]], GR_SKIRT = [[88, 15], [70, 17.6], [50, 20.6], [30, 23.8], [8, 27]];
const grHw = (h) => rowAt(h >= 88 ? GR_BOD : GR_SKIRT, h), grHd = (h) => grHw(h) * 0.52 + 1.4;
const grFb = (h) => -1.4 * sm01((h - 98) / 18);   // the rounded upper back
// the plait: a 3D chain (rest frame) sampled by arc length; returns screen points with the body transform applied
function plaitPath(R, S) {
  const pts = S.plaitPts ?? [[8.0, 130.5, 0.3], [8.6, 123, 1.0], [11.4, 117.8, 3.4], [10.8, 111.4, 8.4], [10.8, 100, 9.6]];
  const L = 82, sw = S.plaitSwing ?? 0, down = S.plaitDir ?? [0, -1, 0.05];
  let P3 = pts.map((p) => p.slice());
  let acc = 0; for (let i = 1; i < P3.length; i++) acc += v3.len(v3.sub(P3[i], P3[i - 1]));
  const n = 7, rem = Math.max(2, L - acc);
  const dn = rotLean([0, 0, 0].map((_, i) => down[i]), [0, 0, 0], sw, 0);
  const d = v3.nrm(dn), last = P3[P3.length - 1];
  for (let i = 1; i <= n; i++) {
    const u = i / n, bend = (S.plaitBendTo ? v3.nrm(v3.sub(S.plaitBendTo, last)) : d), dir = v3.nrm(v3.add(v3.mul(d, 1 - u * (S.plaitBendTo ? 1 : 0)), v3.mul(bend, u * (S.plaitBendTo ? 1 : 0))));
    const prev = P3[P3.length - 1]; P3.push(v3.add(prev, v3.mul(dir, rem / n)));
  }
  return P3;
}
function plaitSvg(R, P, S) {
  if (S.plait === false) return { svg: "", back: "" };
  const P3 = plaitPath(R, S), scrP = P3.map((p) => R.scr(R.U(p)));
  // arc-length resample in screen space
  const cum = [0]; for (let i = 1; i < scrP.length; i++) cum.push(cum[i - 1] + len2(sub2(scrP[i], scrP[i - 1])));
  const at = (s) => { s = clamp(s / cum[cum.length - 1]) * cum[cum.length - 1]; let i = 1; while (i < cum.length - 1 && cum[i] < s) i++; const u = (s - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1); return mid2(scrP[i - 1], scrP[i], u); };
  const T = cum[cum.length - 1], un = clamp(S.unbind ?? 0), braidEnd = T * (76 / 82) * (1 - un) + 6 * 0, N = 14;
  const braid = [], W = [];
  const Lb = Math.max(4, braidEnd);
  for (let i = 0; i <= N; i++) { const s = Lb * i / N; braid.push(at(s)); W.push(lerp(2.75, 1.55, s / (T * 76 / 82))); }
  let s = "";
  const tubeD = tube(braid, W, { cap: 0.5 });
  s += merged([{ d: tubeD, fill: P.hair, shade: P.hairS }], { ink: 1.05 });
  // eleven bulges: chevron notches across the braid
  let chev = "";
  for (let i = 1; i <= 11; i++) {
    const u = i / 12 * (Lb / (T * 76 / 82)) * 0 + (i / 12), sPos = Lb * u, a = at(Math.max(0, sPos - 0.4)), b = at(sPos + 0.4), c = at(sPos), dd = sub2(b, a), l = len2(dd) || 1, tn = [dd[0] / l, dd[1] / l], nn = [-tn[1], tn[0]], w = lerp(2.75, 1.55, sPos / (T * 76 / 82)) * 0.8;
    chev += `M${pt(add2(c, add2(mul2(nn, w), mul2(tn, -0.7))))} L${pt(add2(c, mul2(tn, 0.45)))} L${pt(add2(c, add2(mul2(nn, -w), mul2(tn, -0.7))))} `;
  }
  s += lineP(chev, P.hairS, 0.5, `opacity="0.95"`);
  // streaks of lighter hair along the braid
  s += lineP(smoothD(braid.filter((_, i) => i % 2 === 0).map((p, i, a) => add2(p, [0.4, 0]))), P.streak, 0.35, `opacity="0.8"`);
  const endP = at(Lb), tipDir = (() => { const a = at(Math.max(0, Lb - 1)); const d = sub2(endP, a), l = len2(d) || 1; return [d[0] / l, d[1] / l]; })();
  if (un < 0.02) {   // the red thread: a small bow, then a 6 cm brush tip
    const tie = at(T * 76 / 82), nn = [-tipDir[1], tipDir[0]];
    s += lineP(`M${pt(add2(tie, mul2(nn, -1.9)))} L${pt(add2(tie, mul2(nn, 1.9)))}`, P.wool, 1.5) + inkP(`M${pt(add2(tie, mul2(nn, -2)))} L${pt(add2(tie, mul2(nn, 2)))}`, 0.25, `opacity="0.5"`) + bowSvg(add2(tie, mul2(nn, 1.9)), Math.atan2(nn[1], nn[0]) * R2D + 90, P.wool, P.woolS, 0.7);
    const tp = at(T);
    let br = ""; for (let i = -2; i <= 2; i++) br += `M${pt(add2(tie, mul2(nn, i * 0.5)))} L${pt(add2(tp, add2(mul2(nn, i * 0.9), mul2(tipDir, 0.5 - Math.abs(i) * 0.3))))} `;
    s = lineP(br, P.hair, 1.0) + lineP(br, P.hairS, 0.25) + s;
  } else {
    // the freed hair: crimped waves (5 cm crest to crest, 0.6 high), seven locks fanning from the end of the braid
    const fanW = lerp(2.4, 14, un), Lf = T * 0.62 * un + 12;
    const base = at(Lb), dir = tipDir, nn = [-dir[1], dir[0]];
    const mass = [add2(base, mul2(nn, -2.6)), add2(add2(base, mul2(dir, Lf * 0.5)), mul2(nn, -fanW * 0.7)), add2(add2(base, mul2(dir, Lf)), mul2(nn, -fanW)), add2(add2(base, mul2(dir, Lf + 1.8)), mul2(nn, -fanW * 0.4)), add2(add2(base, mul2(dir, Lf + 2.6)), mul2(nn, fanW * 0.3)), add2(add2(base, mul2(dir, Lf + 1.6)), mul2(nn, fanW * 0.8)), add2(add2(base, mul2(dir, Lf)), mul2(nn, fanW)), add2(add2(base, mul2(dir, Lf * 0.5)), mul2(nn, fanW * 0.7)), add2(base, mul2(nn, 2.6))];
    let fan = form(smoothD(mass, true), P.hair, P.hairS, { sw: 1.1, frac: 0.34 });
    for (let i = 0; i < 7; i++) { const off = (i - 3) / 3 * fanW, Pl = []; for (let j = 0; j <= 10; j++) { const u = j / 10, along = Lf * u, wob = Math.sin(u * Lf / 5 * Math.PI * 2 + i) * 0.6; Pl.push(add2(add2(base, mul2(dir, along)), mul2(nn, off * u + wob * u))); } fan += lineP(smoothD(Pl), i % 2 ? P.streak : P.hairS, 0.35, `opacity="0.85"`); }
    s = fan + s;
  }
  return { svg: s, back: "" };
}
function fringe(edge, outward, P, L = 6) {   // knotted cream fringe: ticks hanging off an edge polyline
  let d = "", dd = "";
  for (let i = 1; i < edge.length; i++) { const a = edge[i - 1], b = edge[i], l = len2(sub2(b, a)); for (let t = 0.5; t < l; t += 1.5) { const c = add2(a, mul2(sub2(b, a), t / l)); d += `M${pt(c)} L${pt(add2(c, mul2(outward, L * (0.7 + 0.3 * ((Math.floor(t * 3)) % 2)))))} `; } }
  return lineP(d, INK, 0.75) + lineP(d, P.check, 0.4);
}
function grannyBody(R, P, S) {
  const frontC = (h, la0, la1, ew, ed, n = 8) => { const o = []; for (let i = 0; i <= n; i++) o.push(R.scr(R.U(R.surf(lerp(la0, la1, i / n), h, grHw(h) + ew, grHd(h) + ed, 1)))); return o; };
  const facing = R.facing, sgF = facing >= 0 ? 1 : -1, seated = !!S.seated;
  const F = (lat, h, ew = 0, ed = 0, sg = 1) => R.scr(R.U(R.surf(lat, h, grHw(h) + ew, grHd(h) + ed, sg)));
  const rowG = (h, fb = true) => R.row(h, grHw(h), grHd(h), fb ? grFb(h) : 0);
  let dress = "", over = "", mid = "";
  const bodL = GR_BOD.map(([h]) => rowG(h).L), bodR = GR_BOD.map(([h]) => rowG(h).R).reverse();
  const parts = [{ d: smoothD([...bodL, ...bodR, R.sU([0, 118.4, grFb(118)])], true), fill: P.dress, shade: P.dressS, frac: 0.34 }];
  if (!seated) {
    const skL = GR_SKIRT.map(([h]) => rowG(h).L), skR = GR_SKIRT.map(([h]) => rowG(h).R).reverse(), hem = R.ring(8, 27, grHd(8), sgF, 9).slice(1, -1);
    parts.push({ d: smoothD([...skL, ...hem, ...skR], true), fill: P.dress, shade: P.dressS, frac: 0.34 });
  }
  dress += merged(parts, { ink: 1.25 });
  if (!seated) {
    // braid band 3 high set 6 above the hem; five soft fold lines
    const r1 = R.ring(17, grHw(17) + 0.12, grHd(17) + 0.12, sgF, 9), r2 = R.ring(14, grHw(14) + 0.12, grHd(14) + 0.12, sgF, 9);
    dress += `<path d="${smoothD(r1)} L${r2.slice().reverse().map(pt).join(" L")} Z" fill="${P.band}" stroke="${INK}" stroke-width="0.3"/>`;
    if (Math.abs(facing) > 0.12) for (const la of [-20, -10, 0, 10, 20]) dress += lineP(`M${pt(F(la * 0.6, 86, 0, 0.5, sgF))} Q${pt(F(la * 0.9, 50, 0, 0.5, sgF))} ${pt(F(la * 1.05, 20, 0, 0.5, sgF))}`, P.dressS, 0.5, `opacity="0.8"`);
  }
  if (facing > 0.1) for (const h of [110.5, 105.8, 101.1, 96.4, 91.7]) over += circ(...F(0, h, 0.2, 0.5), 0.55, P.horn, `stroke="${INK}" stroke-width="0.25"`);
  // apron
  const apH = [[85, 12], [80, 12.6], [60, 14], [24, 15.2]];
  if (facing > -0.15 && !seated) {
    const ap = [...apH.map(([h, w]) => F(-w, h, 0.4, 0.9)), ...frontC(24, -15.2, 15.2, 0.4, 0.9).slice(1, -1).reverse().reverse(), ...apH.slice().reverse().map(([h, w]) => F(w, h, 0.4, 0.9))];
    over += form(smoothD(ap, true), P.apron, P.apronS, { sw: 1.15, frac: 0.34 });
    over += `<path d="${smoothD([F(-12.1, 85.6, 0.4, 1), F(0, 85.6, 0.4, 1.2), F(12.1, 85.6, 0.4, 1)])} L${pt(F(12.1, 82.4, 0.4, 1))} Q${pt(F(0, 82.4, 0.4, 1.2))} ${pt(F(-12.1, 82.4, 0.4, 1))} Z" fill="${P.apronS}" stroke="${INK}" stroke-width="0.4"/>`;
    for (const h of Math.abs(facing) < 0.25 ? [] : [27, 30]) over += lineP(smoothD(frontC(h, -(rowAt(apH, h) - 0.2), rowAt(apH, h) - 0.2, 0.4, 0.95)), P.stripe, 0.9);
    const pk = [F(-14.2, 56, 0.6, 1.3), F(-8.4, 56.4, 0.6, 1.5), F(-2.4, 56, 0.6, 1.3), F(-2.2, 44, 0.6, 1.3), F(-8.4, 43.5, 0.6, 1.5), F(-14, 44, 0.6, 1.3)];
    if (S.thread) over += lineP(`M${pt(F(-5, 52, 0.6, 1.6))} q${f(-0.4)},3 ${f(0.6)},6.4`, INK, 1.2) + lineP(`M${pt(F(-5, 52, 0.6, 1.6))} q${f(-0.4)},3 ${f(0.6)},6.4`, P.wool, 0.55);
    over += form(smoothD(pk, true), mix(P.apron, "#8a6a3a", 0.12), P.apronS, { sw: 0.85, frac: 0.34 }) + lineP(smoothD([F(-13, 54.6, 0.6, 1.4), F(-8.4, 55, 0.6, 1.6), F(-3.4, 54.6, 0.6, 1.4)]), P.apronS, 0.35, `stroke-dasharray="0.5 0.5"`);
  }
  if (facing < 0.3 && !seated) over += bowSvg(F(0, 84, 0, 0.4, -1), 0, P.apron, P.apronS, 1.2);
  // the shawl: heather plum, cream check, crossed in a V on the chest, ends tucked under the apron band; fringe 6-7 long
  const shw = (la, h, sg = 1) => F(la, h, 3.0, 1.1, sg);
  const checkIn = (d, pts) => { const id = uid("ck"); let c = ""; const b = bbox(d); for (let i = 0; i < 3; i++) { const x = lerp(b.x0, b.x1, (i + 1) / 4), y = lerp(b.y0, b.y1, (i + 1) / 4); c += `M${f(x)},${f(b.y0 - 1)} L${f(x + 0)},${f(b.y1 + 1)} M${f(b.x0 - 1)},${f(y)} L${f(b.x1 + 1)},${f(y)} `; } return clipTo(d, lineP(c, P.check, 0.4, `opacity="0.85"`)); };
  const panel = (m) => [[-5.4, 119.6], [-12.5, 118], [-19.4, 113.2], [-20.4, 105], [-16.5, 97.5], [-9, 91.4], [1.8, 88.6], [7.6, 91.4], [4, 98.4], [-0.6, 106.4], [-3.4, 113.4]].map(([la, h]) => shw(m * la, h));
  if (facing > -0.2) {
    for (const m of [1, -1]) {
      const pts = panel(m), d = smoothD(pts, true);
      over += form(d, P.shawl, P.shawlS, { sw: 1.2, frac: 0.36 }) + checkIn(d);
      const e = [shw(m * -20.4, 105), shw(m * -16.5, 97.5), shw(m * -9, 91.4), shw(m * 1.8, 88.6)];
      over += fringe(e, [0, 1], P, 5.5);
    }
  }
  if (facing < 0.25) {
    const bp = [[-20, 114], [-10, 119.8], [0, 120.4], [10, 119.8], [20, 114], [11, 92], [0, 70], [-11, 92]], back = bp.map(([la, h]) => shw(la, h, -1)), d = smoothD(back, true);
    over += form(d, P.shawl, P.shawlS, { sw: 1.2, frac: 0.36 }) + checkIn(d);
    over += fringe([back[4], back[5], back[6]], [0.5, 1], P, 5) + fringe([back[6], back[7], back[0]], [-0.5, 1], P, 5);
  }
  return { dress, over, F };
}
export function granny(st = {}, t = 0) {
  const S = { ...(GRANNY_POSES[st.pose] || {}), ...st }; S.t = st.t ?? t; S._id = "granny";
  if (Array.isArray(S.expr)) { S.exprState = S.expr[1]; S.expr = S.expr[0]; }
  const light = S.light ?? "W"; S.light = light; S.k = S.k ?? 10; S.W = wrap(S, S.t); resolveProps(S);
  S.lean = S.lean ?? 5;
  const P = palGranny(light);
  setLight(light, S.key ?? -1, !!S.flip);
  const bre = (S.breathe ?? 0) * Math.sin(S.t * Math.PI * 2 / 4) * 0.5, h0 = S.hip ?? [0, 0, 0]; S.hip = [h0[0], h0[1] + bre, h0[2]];
  const R = rig(CHR.granny, S), Hd = headBlock(R, P, "granny", S, P.skin, P.skinS), body = grannyBody(R, P, S);
  const sleeve = { sleeve: P.dress, sleeveS: P.dressS, skin: P.skin, skinS: P.skinS, sleeveEnd: 0.92, armW: [3.9, 3.4, 2.9] };
  const arms = ["R", "L"].map((sd) => armSvg(R, sd, sleeve));
  arms.forEach((a, i) => { const sd = i ? "L" : "R"; a.under = a.dep < -2; if (S.under && S.under[sd] != null) a.under = !!S.under[sd]; if (a.ent) a.ent.under = a.under; });
  const legC = { leg: P.sock, legS: P.sockS, shoe: true, fill: P.shoe, shade: P.shoeS };
  const legs = ["R", "L"].map((sd) => legSvg(R, sd, legC)).sort((a, b) => a.dep - b.dep);
  const pl = plaitSvg(R, P, S);
  let drape = "";
  if (S.seated) drape = seatedDrape(R, P, S, { apron: true });
  const shad = S.shadow ? `<ellipse cx="0" cy="0.4" rx="26" ry="4" fill="#000" opacity="0.2"/>` : "";
  let svg = shad + Hd.back + arms.filter((a) => a.under).map((a) => a.svg).join("") + legs.map((l) => l.svg).join("") + body.dress + drape + Hd.neck + body.over + pl.svg + Hd.front + arms.filter((a) => !a.under).sort((a, b) => a.dep - b.dep).map((a) => a.svg).join("");
  if (S.knit) { const m = mid2(arms[0].w2, arms[1].w2); svg += `<g transform="translate(${f(m[0])},${f(m[1] + 1.5)}) scale(0.9)">${knitting({ light: S.light, loop: Math.sin(S.t * Math.PI * 2 * 1.2) * 0.5 })}</g>`; }
  if (S.extra) svg += S.extra;
  return finishFigure(S, svg, { R: arms[0], L: arms[1], head: Hd.pos });
}
// seated: the skirt over the thighs and shins (tubes along the leg bones) with the apron lying on top
function seatedDrape(R, P, S, o = {}) {
  const { CH } = R, fill = o.fill ?? P.dress, shade = o.shade ?? P.dressS, wT = o.wT ?? [8.4, 7.4, 6.6], wS = o.wS ?? [6.4, 7.2, 8.4], hemF = o.hemF ?? 0.78;
  let parts = [];
  const info = ["R", "L"].map((sd) => { const sg = sd === "R" ? -1 : 1, Lg = (S.legs && S.legs[sd]) || {}, Hj = [sg * CH.hipW + R.hip[0], CH.hipH + R.hip[1], R.hip[2]], A = Lg.A ?? [sg * 8, CH.ankle, 30], r = ik3(Hj, A, CH.thigh, CH.shin, Lg.pole ?? [0, 0.1, 1]); return { Hj: R.scr(Hj), K: R.scr(r.E), A: R.scr(r.W), dep: proj(Hj, R.yaw).d }; });
  const hr = o.hipRows ?? [[88, 15, 8.4], [84, 14.6, 8.4]];
  for (const i of info.slice().sort((a, b) => a.dep - b.dep)) { parts.push({ d: tube([i.Hj, mid2(i.Hj, i.K), i.K], wT, { cap: 0.5 }), fill, shade }); parts.push({ d: tube([i.K, mid2(i.K, i.A, 0.5), mid2(i.K, i.A, hemF)], wS, { cap: 0.3 }), fill, shade }); }
  const top = hr.map(([h, hw, hd]) => R.row(h, hw, hd));
  parts.push({ d: smoothD([...top.map((r) => r.L), info[1].Hj, info[0].Hj, ...top.map((r) => r.R).reverse()], true), fill, shade });
  let s = merged(parts, { ink: 1.25 });
  if (o.apron) {
    const a0 = R.row(84, 12, 7).L, a1 = R.row(84, 12, 7).R;
    const ad = smoothD([a0, a1, add2(info[1].K, [0.5, -0.5]), mid2(info[1].K, info[1].A, 0.5), mid2(info[0].K, info[0].A, 0.5), add2(info[0].K, [-0.5, -0.5])], true);
    s += form(ad, P.apron, P.apronS, { sw: 1.0, frac: 0.34 }) + lineP(smoothD([R.row(83, 12, 7).L, R.row(83, 12, 7).R]), P.apronS, 0.4);
  }
  return s;
}
// ---- the head alone (close shots, expression sheets). Origin = head centre; k px per cm (default 20 = a 480 px head)
function headAlone(who, st) {
  const S = { ...st }, costume = S.costume ?? (S.light === "D" ? "day" : "night"), light = S.light ?? (costume === "day" && who === "nora" ? "D" : "W");
  S.light = light; S.costume = costume;
  const P = who === "nora" ? palNora(light, costume) : palGranny(light);
  setLight(light, S.key ?? -1, false);
  const e = faceFrom(who, S), hp = headParts(who, { ...S, yaw: S.yaw ?? 0, e }, P), k = S.k ?? 20;
  const neckD = who === "nora" ? [-3.1, 7.5] : [-3.4, 7.5];
  const neck = `<path d="M${neckD[0]},6 L${neckD[0] - 0.2},20 L${-neckD[0] + 0.2},20 L${-neckD[0]},6 Z" fill="${P.skin}" stroke="${INK}" stroke-width="1"/>`;
  const e2 = S.collar === false ? "" : (who === "nora" ? `<path d="M-9,20 Q0,17.5 9,20 L9,26 L-9,26 Z" fill="${P.gown}" stroke="${INK}" stroke-width="1"/>` : `<path d="M-10,20 Q0,17.5 10,20 L10,26 L-10,26 Z" fill="${P.shawl}" stroke="${INK}" stroke-width="1"/>`);
  const mirror = false;
  return { svg: `<g transform="translate(${f(S.x ?? 0)},${f(S.y ?? 0)}) scale(${f(k)})">${hp.back}${neck}${e2}${hp.front}</g>`, e };
}
export const noraHead = (st = {}) => headAlone("nora", st);
export const grannyHead = (st = {}) => headAlone("granny", st);

// ================================================================== EXPRESSION KEYS (spec sections 2 and 3; a key with several states is an array)
export const NORA_KEYS = {
  "N-frozen": [{ open: 1.35, look: 0, brIn: 0.55, mouth: "press", crease: 1, mw: 2.2 }, { open: 1.35, look: 0.8, brIn: 0.55, mouth: "press", crease: 1, mw: 2.2 }],
  "N-tears": [{ open: 1.3, wet: 1, lowerUp: 0.15, brIn: 0.6, brKnit: 0.7, mouth: "press", tears: 0.9 }, { open: 1.3, wet: 1, lowerUp: 0.15, brIn: 0.6, brKnit: 0.7, mouth: "tremble", mw: 1.0, tears: 1 }],
  "N-beam": { open: 1.0, lowerUp: 0.9, wet: 1, brIn: 0.3, mouth: "smile", mw: 3.2, teeth: 1, blush: 1.2 },
  "N-admire": { open: 0.95, cross: 0.3, look: 0.1, brL: 0.4, mouth: "rest", mw: 2.2, tongue: 1 },
  "N-guilty": [{ open: 1.0, look: 0.6, lookY: -0.7, brIn: 0.4, brOut: -0.3, mouth: "bite", mw: 2.2 }, { open: 1.0, look: 0, lookY: 0.8, brIn: 0.4, brOut: -0.3, mouth: "bite", mw: 2.2 }],
  "N-listen": [{ open: 1.0, look: 0.5, brIn: 0.3, brOut: 0.3, mouth: "open", mw: 0.8, mh: 0.3 }, { open: 1.0, lookY: 0.8, brIn: 0.3, brOut: 0.3, mouth: "open", mw: 0.8, mh: 0.3 }],
  "N-gasp": { open: 1.4, look: 0.5, brIn: 0.6, brOut: 0.6, mouth: "open", mw: 2.2, mh: 1.55 },
  "N-brave": [{ open: 1.15, look: 0.2, lookY: 0.4, brIn: -0.2, brOut: 0.3, mouth: "press", mw: 2.2 }, { open: 1.15, lowerUp: 0.5, look: 0.2, lookY: 0.4, brIn: -0.2, brOut: 0.3, mouth: "press", mw: 2.0 }],
  "N-terror": { open: 1.45, pupil: 0.35, brIn: 0.8, brOut: 0.8, mouth: "open", mw: 3.1, mh: 2.4 },
  "N-hollow": [{ open: 1.2, look: 0, lookY: 0.5, brIn: 0.3, brOut: 0.3, mouth: "open", mw: 1.0, mh: 0.5 }, { open: 0.2, brIn: 0.3, brOut: 0.3, mouth: "open", mw: 1.0, mh: 0.5 }],
  "N-relief": { open: 0.9, wet: 1, lowerUp: 0.3, tears: 0.5, brIn: 0.2, mouth: "wobble", mw: 2.6, mh: 1.0, look: -0.3 },
  "N-protest": { open: 1.35, look: -0.6, brIn: 0.6, brR: 0.3, mouth: "wide", mw: 2.6, mh: 2.0 },
  "N-dread": { open: 1.2, lookY: 0.9, brIn: 0.5, mouth: "tremble", mw: 1.8 },
  "N-caught": [{ open: 1.45, look: 0.4, brIn: 0.7, brOut: 0.7, mouth: "press", mw: 2.0 }, { open: 1.45, look: 0.4, brIn: 0.7, brOut: 0.7, brR: -0.9, mouth: "press", mw: 2.0 }],
  "N-no": [{ open: 1.1, wet: 1, tears: 1, brIn: 0.7, brKnit: 0.8, mouth: "down", mw: 2.4 }, { open: 1.1, wet: 1, tears: 1, brIn: 0.7, brKnit: 0.8, mouth: "sob", mw: 2.0, mh: 1.2 }],
  "N-guard": { open: 1.0, look: 0.7, brIn: -0.3, brOut: 0.1, mouth: "press", mw: 2.2 },
  "N-vigil": [{ open: 0.9, blush: 1.2, mouth: "press" }, { open: 0.6, blush: 1.2, mouth: "press" }, { open: 0.3, blush: 1.2, mouth: "press" }],
  "N-asleep": { open: 0, shut: "down", mouth: "open", mw: 0.8, mh: 0.4, wet: 1 },
  "N-wake": [{ open: 0.4, mouth: "press" }, { open: 1.0, lookY: 0.6, brIn: 0.5, mouth: "open", mw: 1.0, mh: 0.4 }, { open: 1.25, look: 0.3, brIn: 0.5, mouth: "open", mw: 1.2, mh: 0.5 }],
};
export const GRANNY_KEYS = {
  "G-knit": { open: 0.7, lookY: 0.9, mouth: "rest", mw: 2.8 },
  "G-hears": { open: 0.95, look: 0.6, brIn: 0.3, mouth: "press", mw: 2.6 },
  "G-asks": { open: 0.9, look: 0.3, brIn: -0.1, brKnit: 0.2, talk: 0.4, mouth: "rest", mw: 2.8, corner: -0.5 },
  "G-burned": { open: 1.2, brIn: 0.5, brOut: 0.5, talk: 0.5, mouth: "rest", mw: 2.6 },
  "G-warns": { open: 1.0, brIn: -0.4, brKnit: 0.8, mouth: "open", mw: 2.4, mh: 0.5, teeth: 1 },
  "G-jump": { open: 1.15, lowerUp: 0.5, look: 0.7, mouth: "press", mw: 2.6 },
  "G-quick": { open: 0.9, look: 0.8, brIn: -0.3, brKnit: 0.3, mouth: "press", mw: 2.6, corner: -0.4 },
  "G-steady": { open: 0.85, lookY: 0.8, talk: 0.35, mouth: "rest", mw: 2.2 },
  "G-strain": { open: 0.3, mouth: "open", mw: 2.4, mh: 0.8, teeth: 1, brIn: 0.2 },
  "G-relief": { open: 0, shut: "up", mouth: "wide", mw: 2.6, mh: 1.2, blush: 1.2 },
  "G-knows": [{ open: 0.85, look: 0.7, mouth: "rest", mw: 2.8 }, { open: 0.85, lookY: 0.9, mouth: "rest", mw: 2.8, corner: -0.2 }],
  "G-calm": { open: 0.7, lookY: 0.9, mouth: "rest", mw: 2.8 },
  "G-smile": { open: 0.8, lowerUp: 0.8, wet: 1, look: -0.3, mouth: "closedSmile", mw: 3.0, corner: 0.4 },
  "G-fond": { open: 0.55, look: 0.3, mouth: "closedSmile", mw: 2.4, corner: 0.3 },
  "G-peace": { open: 0.85, wet: 1, tears: 0.35, brIn: 0.2, look: -0.3, mouth: "closedSmile", mw: 2.8, corner: 0.35 },
  "G-rest": [{ open: 0.5, mouth: "closedSmile", mw: 2.4, corner: 0.2 }, { open: 0, shut: "down", mouth: "rest", mw: 2.6 }],
};

// ================================================================== POSES BY SHOT (spec "Poses by shot"; W/E are 3D body-frame targets [lat (+ = her left), up (cm above the floor), fwd])
const KN = (rot, off) => ({ make: "silverComb", rot, off });
export const NORA_POSES = {
  stand: {},
  "n7-pick": { view: "3q", costume: "day", light: "D", lean: 10, expr: "N-beam", hand: "simple", headNod: 6, W: { R: [-9, 108, 27], L: [10, 80, 26] }, H: { R: "pinch", L: "palm" }, E: { R: [-0.3, -1, -0.2], L: [0.5, -1, -0.3] }, legs: { L: { A: [8, 9, -4] } }, prop: { R: { make: "silverComb", rot: 12, off: [5, 1.7], glint: 0.35 } } },
  "n8-admire": { view: "3q", costume: "day", light: "D", lean: 4, expr: "N-admire", hand: "simple", headNod: 8, W: { R: [-8, 111, 24], L: [13, 66, 6] }, H: { R: "hold", L: "open" }, E: { R: [-0.4, -1, -0.3] }, prop: { R: { make: "silverComb", rot: 28, off: [0, 1.4], glint: 0.6, sparkle: 0 } } },
  "n9-skip": { view: "3q", costume: "day", light: "D", lean: 5, expr: "N-beam", comb: true, hairSwing: 14, hip: [0, 2.5, 0], W: { R: [-13, 70, 17], L: [13, 68, -9] }, legs: { R: { A: [-7, 19, 15] }, L: { A: [7, 4.5, -3] } } },
  "n12-hold-out": { view: "3q", seated: true, hip: [0, -12, 2], lean: 4, expr: "N-guilty", headNod: 8, hand: "simple", W: { R: [-4, 86, 36], L: [4, 82, 28] }, H: { R: "palm", L: "palm" }, E: { R: [-0.3, -1, 0.1], L: [0.3, -1, 0.1] }, legs: { R: { A: [-7, 22, 31], out: 4 }, L: { A: [7, 22, 31], out: 4 } }, prop: { R: { make: "silverComb", rot: 0, off: [0, 0], under: false, hairs: "white", hairLen: 22 } } },
  "n14-fist": { view: "3q", expr: "N-listen", hand: "simple", light: "W", W: { R: [-4, 95, 23], L: [4, 92, 20] }, H: { R: "hold", L: "grip" }, E: { R: [-0.3, -1, -0.2], L: [0.3, -1, -0.2] }, prop: { R: { make: "silverComb", rot: 90, off: [0, 1.4] } } },
  "n15-jump": { view: "3q", light: "W", lean: -5, twist: -10, headTurn: 55, hairSwing: 24, expr: "N-gasp", hand: "simple", W: { R: [-5, 94, 14], L: [8, 72, 8] }, H: { R: "grip", L: "open" }, E: { R: [-0.4, -1, -0.1] }, prop: { R: { make: "silverComb", rot: 90, off: [0, 1.4] } } },
  "n16-watch": { view: "3q", light: "F", expr: "N-gasp", hand: "simple", headTurn: 25, W: { R: [-4, 96, 16], L: [11, 74, 6] }, H: { R: "grip", L: "open" }, E: { R: [-0.4, -1, -0.1] }, legs: { R: { A: [-7, 4.5, -6] } }, prop: { R: { make: "silverComb", rot: 90, off: [0, 1.4] } } },
  "n19-tongs": { view: "side", light: "F", expr: "N-brave", hand: "simple", W: { R: [-5, 90, 34], L: [4, 80, 34] }, H: { R: "hold", L: "grip" }, E: { R: [-0.2, -1, 0], L: [0.2, -1, 0] }, lean: 4, prop: { R: { make: "tongs", rot: -90, o: { heat: 0.8, squeeze: 0 }, bar: 3.2, barFill: "#cfae7c" } } },
  "n20-inch": { view: "side", light: "F", expr: ["N-brave", 1], hand: "simple", lean: -12, headTurn: -20, headNod: -8, headFwd: -1.5, hairSwing: 6, W: { R: [-11.5, 109, 44], L: [11.5, 108, 44] }, H: { R: "hold", L: "grip" }, E: { R: [0, -1, 0], L: [0, -1, 0] }, legs: { R: { A: [-7, 4.5, 17] }, L: { A: [7, 4.5, -17], out: 70 } }, prop: { R: { make: "tongs", rot: -90, o: { heat: 0.6 }, bar: 3.2, barFill: "#cfae7c" } } },
  "n21-pulled": { view: "side", light: "F", expr: "N-terror", hand: "simple", lean: 35, hip: [0, -3, 8], hairSwing: -30, headNod: -6, W: { R: [-11.5, 96, 45], L: [11.5, 94, 45] }, H: { R: "open", L: "open" }, E: { R: [0, -1, 0], L: [0, -1, 0] }, legs: { R: { A: [-7, 11, 6] }, L: { A: [7, 11, -4] } } },
  "n24-kneel": { view: "3q", light: "F", seated: true, expr: "N-hollow", hand: "simple", hip: [0, -48, -8], lean: 12, headNod: 22, tremble: 0.5, W: { R: [-9, 46, 30], L: [10, 46, 12] }, H: { R: "open", L: "grip" }, E: { R: [-0.3, -1, 0.1], L: [0.3, -1, 0] }, legs: { R: { A: [-7, 4.5, -12] }, L: { A: [7, 4.5, -12] } } },
  "n25-hug": { view: "3q", light: "E", expr: "N-relief", lean: 6, hand: "simple", headTurn: -35, W: { R: [-10, 86, 27], L: [10, 86, 27] }, H: { R: "open", L: "open" }, E: { R: [-0.5, -0.6, -0.5], L: [0.5, -0.6, -0.5] } },
  "n27-protest": { view: "3q", light: "F", lean: 10, headTurn: 25, hairSwing: 8, expr: "N-protest", hand: "simple", W: { R: [-14, 68, 20], L: [14, 68, 20] }, H: { R: "palm", L: "palm" }, E: { R: [-0.6, -1, -0.2], L: [0.6, -1, -0.2] } },
  "n28-dread": { view: "3q", light: "F", expr: "N-dread", hand: "simple", headNod: 25, lean: 4, hairSwing: -10, W: { R: [-3, 93, 22], L: [3, 93, 22] }, H: { R: "palm", L: "palm" }, E: { R: [-0.2, -1, -0.2], L: [0.2, -1, -0.2] } },
  "n30-caught": { view: 150, light: "E", expr: ["N-caught", 0], hand: "simple", headTurn: -15, W: { R: [-3, 93, 22], L: [3, 93, 22] }, H: { R: "palm", L: "palm" }, E: { R: [-0.2, -1, -0.2], L: [0.2, -1, -0.2] } },
  "n33-no": { view: "3q", light: "F", expr: "N-no", hand: "simple", headTurn: -12, W: { R: [-15.5, 62, 3], L: [15.5, 62, 3] }, H: { R: "grip", L: "grip" } },
  "n35-run": { view: "3q", light: "E", lean: 12, expr: "N-no", hand: "simple", hairSwing: -24, hip: [0, 1.5, 0], W: { R: [-13, 80, -4], L: [13, 76, 20] }, E: { R: [-0.6, -1, -1], L: [0.6, -1, 0.4] }, legs: { R: { A: [-6, 17, 21] }, L: { A: [6, 4.5, -19] } } },
  "n36-floor": { view: "3q", light: "E", seated: true, expr: "N-guard", hand: "simple", hip: [0, -61, 0], lean: 8, W: { R: [-6, 26, 22], L: [8, 28, 16] }, H: { R: "grip", L: "grip" }, legs: { R: { A: [11, 4.5, 14] }, L: { A: [17, 4.5, 4] } } },
  "n37-asleep": { view: "3q", light: "E", seated: true, expr: "N-asleep", hand: "simple", hip: [0, -61, 0], lean: 14, headNod: 18, headTilt: -8, W: { R: [-6, 26, 22], L: [8, 28, 16] }, H: { R: "grip", L: "grip" }, legs: { R: { A: [11, 4.5, 14] }, L: { A: [17, 4.5, 4] } } },
};
const KNIT = true;
export const GRANNY_POSES = {
  stand: {},
  "g10-knit": { view: "3q", seated: true, hip: [0, -28, 0], lean: 8, expr: "G-knit", thread: true, knit: true, hand: "simple", W: { R: [-6, 62, 21], L: [6, 62, 21] }, H: { R: "grip", L: "grip" }, E: { R: [-0.3, -1, -0.5], L: [0.3, -1, -0.5] }, legs: { R: { A: [-8, 4.5, 30] }, L: { A: [8, 4.5, 30] } } },
  "g11-turn": { view: "3q", seated: true, hip: [0, -28, 0], lean: 8, twist: 20, headTurn: 35, expr: "G-asks", thread: true, hand: "simple", W: { R: [-6, 60, 22], L: [8, 60, 20] }, H: { R: "grip", L: "open" }, E: { R: [-0.3, -1, -0.5], L: [0.3, -1, -0.5] }, legs: { R: { A: [-8, 4.5, 30] }, L: { A: [8, 4.5, 30] } } },
  "g12-recoil": { view: "3q", seated: true, hip: [0, -28, -2], lean: -6, headNod: 12, expr: "G-burned", thread: true, hand: "simple", W: { R: [-6, 88, 12], L: [7, 88, 12] }, H: { R: "grip", L: "grip" }, E: { R: [-0.1, -1, -0.8], L: [0.1, -1, -0.8] }, HA: { R: -50, L: 50 }, legs: { R: { A: [-8, 4.5, 30] }, L: { A: [8, 4.5, 30] } } },
  "g12-point": { view: "3q", seated: true, hip: [0, -28, 0], lean: 4, headNod: 6, expr: "G-burned", thread: true, hand: "simple", W: { R: [-8, 68, 38], L: [8, 62, 14] }, H: { R: "point", L: "grip" }, E: { R: [-0.3, -1, -0.2], L: [0.3, -1, -0.4] }, legs: { R: { A: [-8, 4.5, 30] }, L: { A: [8, 4.5, 30] } } },
  "g14-lean": { view: "3q", seated: true, hip: [0, -28, 2], lean: 25, expr: "G-warns", thread: true, hand: "simple", W: { R: [-4, 68, 40], L: [4, 68, 40] }, H: { R: "grip", L: "grip" }, E: { R: [-0.2, -1, 0], L: [0.2, -1, 0] }, legs: { R: { A: [-8, 4.5, 30] }, L: { A: [8, 4.5, 30] } } },
  "g16-hearth": { view: "3q", light: "F", lean: 45, hip: [0, -5, -10], expr: "G-quick", thread: true, plaitSwing: 30, hand: "simple", W: { R: [-5, 38, 50], L: [11, 52, 22] }, H: { R: "hold", L: "palm" }, E: { R: [-0.1, -1, 0.2], L: [0.5, -0.5, -1] }, legs: { R: { A: [-7, 4.5, 8] }, L: { A: [7, 4.5, -4] } }, prop: { R: { make: "tongs", rot: -130, o: { heat: 1 }, bar: 3.2, barFill: "#cfae7c" } } },
  "g19-stoop": { view: "side", light: "F", lean: 25, hip: [0, -4, -6], expr: "G-steady", thread: true, plaitSwing: 20, hand: "simple", W: { R: [-6, 82, 36], L: [6, 80, 36] }, H: { R: "hold", L: "grip" }, E: { R: [-0.2, -1, 0], L: [0.2, -1, 0] }, prop: { R: { make: "tongs", rot: -90, o: { heat: 0.8 }, bar: 3.2, barFill: "#cfae7c" } } },
  "g20-behind": { view: "3q", light: "F", lean: 8, expr: "G-steady", thread: true, hand: "simple", W: { R: [-12, 90, 16], L: [8, 106, 18] }, H: { R: "open", L: "grip" }, E: { R: [-0.5, -1, -0.2], L: [0.4, -0.8, -0.6] } },
  "g21-strain": { view: "3q", light: "F", lean: -25, hip: [0, -8, -9], expr: "G-strain", thread: true, plaitSwing: 38, hand: "simple", W: { R: [-4, 80, 24], L: [4, 80, 24] }, H: { R: "grip", L: "grip" }, E: { R: [-0.4, -0.8, 0.3], L: [0.4, -0.8, 0.3] }, legs: { R: { A: [-7, 4.5, 9] }, L: { A: [7, 4.5, 6] } } },
  "g25-hug": { view: "3q", light: "E", lean: 12, headTilt: 8, expr: "G-relief", thread: true, hand: "simple", W: { R: [-11, 88, 28], L: [11, 88, 28] }, H: { R: "open", L: "open" }, E: { R: [-0.5, -0.6, -0.5], L: [0.5, -0.6, -0.5] } },
  "g26-latch": { view: 145, light: "F", lean: 6, headTurn: -10, expr: ["G-knows", 0], thread: true, hand: "simple", W: { R: [-8, 112, 32], L: [10, 70, 6] }, H: { R: "palm", L: "open" }, E: { R: [-0.2, -0.6, -0.5] } },
  "g27-pocket": { view: "3q", light: "F", expr: ["G-knows", 0], thread: true, hand: "simple", W: { R: [-9, 54, 10], L: [15, 64, 2] }, H: { R: "pinch", L: "open" }, E: { R: [-0.5, -1, -0.8] } },
  "g32-unbind": { view: "3q", light: "F", seated: true, hip: [0, -28, 0], lean: 8, unbind: 0.6, expr: "G-calm", hand: "simple", W: { R: [-5, 70, 24], L: [4, 60, 20] }, H: { R: "pinch", L: "pinch" }, E: { R: [-0.3, -1, -0.4], L: [0.3, -1, -0.4] }, plaitPts: [[8.0, 130.5, 0.3], [8.6, 123, 1.0], [11.4, 117.8, 3.4], [10.8, 108, 8.4], [10.8, 92, 12], [10, 76, 16]], plaitDir: [0, -0.5, 1], legs: { R: { A: [-8, 4.5, 30] }, L: { A: [8, 4.5, 30] } } },
  "g33-comb": { view: "3q", light: "F", seated: true, hip: [0, -28, 0], lean: 8, headTurn: 30, unbind: 1, expr: "G-smile", hand: "simple", W: { R: [-6, 74, 24], L: [6, 62, 18] }, H: { R: "hold", L: "grip" }, E: { R: [-0.3, -1, -0.4], L: [0.3, -1, -0.4] }, plaitPts: [[8.0, 130.5, 0.3], [8.6, 123, 1.0], [11.4, 117.8, 3.4], [10.8, 108, 8.4], [10.8, 92, 12], [10, 76, 16]], plaitDir: [0, -0.5, 1], legs: { R: { A: [-8, 4.5, 30] }, L: { A: [8, 4.5, 30] } }, prop: { R: { make: "woodenComb", rot: 70, off: [-0.5, 1.0] } } },
  "g34-combing": { view: "3q", light: "F", seated: true, hip: [0, -28, 0], lean: 8, headTilt: 10, unbind: 1, expr: "G-fond", hand: "simple", W: { R: [-5, 104, 26], L: [9, 92, 26] }, H: { R: "hold", L: "pinch" }, E: { R: [-0.3, -1, -0.3], L: [0.5, -1, -0.2] }, plaitPts: [[8.0, 130.5, 0.3], [8.6, 123, 1.0], [11.4, 117.8, 3.4], [10.8, 108, 8.4], [10.8, 92, 12], [10, 76, 16]], plaitDir: [0, -0.5, 1], legs: { R: { A: [-8, 4.5, 30] }, L: { A: [8, 4.5, 30] } }, prop: { R: { make: "woodenComb", rot: 20, off: [-0.5, 1.0] } } },
  "g35-hold": { view: "3q", light: "F", seated: true, hip: [0, -28, 2], lean: 14, unbind: 1, expr: "G-peace", hand: "simple", W: { R: [-6, 58, 24], L: [8, 62, 32] }, H: { R: "hold", L: "grip" }, E: { R: [-0.3, -1, -0.3], L: [0.3, -1, 0] }, plaitPts: [[8.0, 130.5, 0.3], [8.6, 123, 1.0], [11.4, 117.8, 3.4], [10.8, 108, 8.4], [10.8, 92, 12], [10, 76, 16]], plaitDir: [0, -0.5, 1], legs: { R: { A: [-8, 4.5, 30] }, L: { A: [8, 4.5, 30] } }, prop: { R: { make: "woodenComb", rot: 100, off: [-0.5, 1.0] } } },
  "g36-rest": { view: "3q", light: "F", seated: true, hip: [0, -28, -2], lean: -5, headNod: -12, headTurn: 25, unbind: 1, expr: ["G-rest", 1], hand: "simple", W: { R: [-8, 56, 18], L: [10, 56, 20] }, H: { R: "open", L: "grip" }, E: { R: [-0.3, -1, -0.3], L: [0.3, -1, -0.3] }, plaitPts: [[8.0, 130.5, 0.3], [8.6, 123, 1.0], [11.4, 117.8, 3.4], [10.8, 108, 8.4], [10.8, 92, 12], [10, 76, 16]], plaitDir: [0, -0.5, 1], legs: { R: { A: [-8, 4.5, 30] }, L: { A: [8, 4.5, 30] } } },
};
const PROPMAKE = { silverComb, woodenComb, tongs, knitting };
function resolveProps(S) {
  if (!S.prop) return;
  const lg = ({ W: "W", F: "F", E: "N", M: "M", D: "D" })[S.light] ?? "W", out = {};
  for (const sd of Object.keys(S.prop)) { const p = S.prop[sd]; if (p.svg) { out[sd] = p; continue; } out[sd] = { ...p, svg: PROPMAKE[p.make]({ light: p.make === "tongs" ? (lg === "N" ? "E" : "W") : lg, ...(p.o || {}), ...Object.fromEntries(["glint", "sparkle", "hairs", "hairLen", "reach", "reachDeg", "wet", "thread"].filter((kk) => p[kk] !== undefined).map((kk) => [kk, p[kk]])) }) }; }
  S.prop = out;
}

// ================================================================== NORA IN BED (shots 1, 2, 5): origin = her head centre on the pillow, + x toward the foot of the bed, y down, cm
export function noraBed(st = {}, t = 0) {
  const S = { ...st }; S.k = S.k ?? 10; S.t = st.t ?? t;
  const light = S.light ?? "W", P = palNora(light, "night"); setLight(light, S.key ?? -1, false);
  const e = faceFrom("nora", S), kk = S.k, hp = headParts("nora", { ...S, yaw: S.yaw ?? 25, e, hairSwing: 0 }, P);
  const rot = -70 + (S.tilt ?? 0);
  let s = "";
  if (S.quilt) s += `<rect x="-24" y="-9" width="46" height="26" rx="9" fill="#a9a0b8" stroke="${INK}" stroke-width="1.1"/>`;   // pillow stand-in (the sets library owns the real one): not white
  // hair fanned on the pillow behind her head: three broad wave lobes
  const fan = [[-3, -10], [-12, -17], [-22, -14.5], [-30, -8], [-25, -3], [-19, 2], [-24, 9], [-14, 12], [-6, 10]];
  s += form(smoothD(fan, true), P.hair, P.hairS, { sw: 1.15, frac: 0.35 }) + lineP(smoothD([[-8, -9], [-17, -12], [-25, -9]]), P.sheen, 0.6);
  s += `<g transform="rotate(${f(rot)})">${hp.back}</g>`;
  // neck + near shoulder under the shawl
  const sh = [[9.8, 6.8], [17, 8], [25, 3.5]];
  s += merged([{ d: tube([[9.2, 5.6], [14, 7.6]], [2.9, 3.3], { cap: 0.4 }), fill: P.skin, shade: P.skinS }], { ink: 1.0 });
  s += merged([{ d: smoothD([[12, 3.5], [20, -2], [30, -3.5], [38, 2], [38, 20], [14, 20], [10, 12]], true), fill: P.shawl, shade: P.shawlS }], { ink: 1.15 });
  s += `<g transform="rotate(${f(rot)})">${hp.front}</g>`;
  if (S.quilt) {
    const q = [[4, 17], [9, 11.8], [15, 10.2], [21, 11.4], [27, 7], [34, 1.8], [44, 1.2], [60, 4], [60, 36], [4, 36]];
    s += `<path d="${smoothD(q, true)}" fill="#5a6aa0" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/><path d="M26,22 Q36,18 46,24 M30,30 Q42,26 56,31" stroke="#44528a" stroke-width="0.8" fill="none"/>`;
  }
  // left hand holds the shawl knot at her throat, above the quilt (H2); drawstring bow behind the quilt hem
  const w2 = [14.6, 9.2], e2 = [26, 15], sl = merged([{ d: tube([[34, 9], e2, w2], [3.2, 3.0, 2.7], { cap: 0.4 }), fill: P.gown, shade: P.gownS }], { ink: 1.1 });
  s += sl;
  const knot = `<circle cx="12.8" cy="8.2" r="2" fill="${P.shawl}" stroke="${INK}" stroke-width="0.7"/>` + lineP("M12.4,9.6 Q11,13 10.6,15.5 M13.6,9.8 Q14.2,13 13.4,15.8", P.shawl, 1.2);
  s += knot;
  const root = [26, 14], dir = sub2(w2, e2), L = len2(dir), a0 = Math.atan2(dir[0], -dir[1]), ang = a0 * R2D;
  const ao = { root: { x: (w2[0] - Math.sin(a0) * 13) * 5, y: (w2[1] + Math.cos(a0) * 13) * 5 }, hand: { x: w2[0] * 5, y: w2[1] * 5 }, scale: 0.21, sleeve: P.skin, skin: P.skin, pose: "grip", look: "simple", owner: "nora.bed", headH: 120 };
  const cid = uid("bh");
  s += `<clipPath id="${cid}"><rect x="-40" y="-45" width="80" height="45.3" transform="translate(${f(w2[0])},${f(w2[1])}) rotate(${f(ang)})"/></clipPath><g clip-path="url(#${cid})"><g transform="scale(0.2)">${attachedArm(ao)}</g></g>`;
  if (S.quilt) s += `<path d="M-1,16 Q2,12 7,13" stroke="#3a1f4a" stroke-width="0.6" fill="none" opacity="0.5"/>`;
  return { svg: `<g transform="translate(${f(S.x ?? 0)},${f(S.y ?? 0)}) scale(${f(kk)})">${s}</g>`, A: {} };
}

// ================================================================== NORA'S PALMS (shot 29): both palms up, wrists and cuffs from the bottom edge; origin = between the wrists (cm)
export function noraPalms(st = {}) {
  const S = { ...st }, k = S.k ?? 30, light = S.light ?? "F", P = palNora(light, "night"); setLight(light, S.key ?? -1, false);
  const hs = 0.22, marks = S.palmMarks ?? 1;
  const hand = (cx, flip, nd, left) => {
    const w = [cx, -17], root = [cx - 0.6 * (flip ? -1 : 1), 14];
    const ao = { root: { x: root[0] * 5, y: root[1] * 5 }, hand: { x: w[0] * 5, y: w[1] * 5 }, scale: hs, sleeve: P.gown, skin: P.skin, pose: "open", look: "simple", owner: left ? "nora.palmL" : "nora.palmR", headH: 120 };
    let s = attachedArm(ao).replace(/<g transform="translate\(([^)]*)\) rotate\(([^)]*)\) scale\(([^)]*)\)">/, (m, a, b, c) => m);
    const cid = uid("pm");
    s = `<g transform="scale(0.2)">${s}</g>`;
    // the comb's print: arch + row of dents in the palm, tooth 4 missing on the right palm; tear on the right palm
    const u = hs * 0.2, g = (x, y) => `translate(${f(w[0] + x * u)},${f(w[1] + y * u)})`;
    let m = "";
    const dents = nd.map((i) => `<rect x="${-62 + i * 30}" y="-120" width="12" height="30" rx="5" fill="${P.marks}" opacity="${f(0.6 * marks)}"/>`).join("");
    const arch = nd.length > 5 ? `<path d="M-70,-160 Q-10,-186 60,-160" stroke="${P.marks}" stroke-width="9" fill="none" stroke-linecap="round" opacity="${f(0.6 * marks)}"/>` : "";
    m += `<g transform="translate(${f(w[0])},${f(w[1])}) scale(${f(u)})">${arch}${dents}</g>`;
    if (!left) m += `<g transform="translate(${f(w[0])},${f(w[1])}) scale(${f(u)})"><path d="M-8,-60 q10,18 4,48 q-14,-22 -4,-48 Z" fill="#cfe6ff" opacity="0.85"/><path d="M0,-50 Q4,-30 6,-10" stroke="#fff" stroke-width="3" fill="none" opacity="0.7"/></g>`;
    return s + m;
  };
  const sv = hand(-6.2, false, [0, 1, 2, 4, 5, 6, 7, 8, 9].map((i) => i * 0.95 - 0.1), false) + hand(6.2, true, [0, 1, 2, 3, 4].map((i) => i * 1.1), true);
  return { svg: `<g transform="translate(${f(S.x ?? 0)},${f(S.y ?? 0)}) scale(${f(k)})">${sv}</g>`, A: {} };
}

// ================================================================== YOU (feet only, shots 40-41): the viewer's trainers seen from above; origin = between the feet, up the screen = forward
export function feet(st = {}) {
  const S = { ...st }, k = S.k ?? 20, step = clamp(S.step ?? 0), c = { can: "#2a2f4a", canS: "#1a1e36", rub: "#f0d9b0", rubS: "#b9a27c", den: "#27336b", denS: "#1a2250" };
  const foot = (x, y, rot, lead) => {
    const o = [[0, 13.5], [-3.6, 12.4], [-4.6, 8], [-4.6, 0], [-5.1, -5], [-4.6, -9.5], [-2.8, -12.7], [0, -13.5], [2.8, -12.7], [4.6, -9.5], [5.1, -5], [4.6, 0], [4.6, 8], [3.6, 12.4]];
    const d = smoothD(o, true), id = uid("ft");
    let s = `<g transform="translate(${f(x)},${f(y)}) rotate(${f(rot)})">`;
    s += `<path d="${smoothD(o.map(([a, b]) => [a * 1.07, b * 1.03]), true)}" fill="${c.rub}" stroke="${INK}" stroke-width="1"/>`;   // the sole's edge, pale rubber
    s += `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${c.can}" stroke="${INK}" stroke-width="0.8"/><g clip-path="url(#${id})"><path d="M0,-14 L5.5,-14 L5.5,14 L2,14 Q2.4,0 0,-14 Z" fill="${c.canS}"/><path d="M-6,-13.4 L6,-13.4 L6,-6.3 Q0,-7.4 -6,-6.3 Z" fill="${c.rub}"/></g>`;   // toe cap: pale rubber
    s += `<path d="M-6,-6.3 Q0,-7.5 6,-6.3" stroke="${INK}" stroke-width="0.5" fill="none" opacity="0.8"/>`;
    s += `<path d="M-2.6,-4.4 Q0,-3.4 2.6,-4.4 L2.2,5 Q0,5.8 -2.2,5 Z" fill="${c.canS}" stroke="${INK}" stroke-width="0.5"/>`;   // tongue
    for (let i = 0; i < 5; i++) { const yy = -3.6 + i * 2.1; s += `<path d="M-3.2,${f(yy + 0.3)} L3.2,${f(yy - 0.4)}" stroke="${INK}" stroke-width="1.3" stroke-linecap="round"/><path d="M-3.2,${f(yy + 0.3)} L3.2,${f(yy - 0.4)}" stroke="${c.rub}" stroke-width="0.8" stroke-linecap="round"/>`; }   // flat laces
    s += `<path d="M-4.3,7.4 Q0,9.6 4.3,7.4" stroke="${INK}" stroke-width="0.5" fill="none" opacity="0.7"/>`;
    // denim: the hem turned up once, wet at the edge; the leg runs off the bottom of the frame
    s += `<path d="M-6.8,6.5 L6.8,6.5 L7.4,34 L-7.4,34 Z" fill="${c.den}" stroke="${INK}" stroke-width="1.1"/><path d="M3.4,6.5 L6.8,6.5 L7.4,34 L2.8,34 Z" fill="${c.denS}"/><path d="M-6.9,6.5 Q0,8.8 6.9,6.5 L7.1,11.4 Q0,13.8 -7.1,11.4 Z" fill="#33449a" stroke="${INK}" stroke-width="0.9"/><path d="M-7.1,11.4 Q0,13.8 7.1,11.4" stroke="${c.denS}" stroke-width="1.3" fill="none" opacity="0.9"/>`;
    return s + `</g>`;
  };
  let s = "";
  if (S.pose === "stop") s = foot(-6.5, -6, -2, true) + foot(6.5, 5, 4, false);
  else { const a = step * 2 - 1; s = foot(-6, 9 + 11 * a, -2 * a, true) + foot(6, 9 - 11 * a, 2 * a, false); }
  return { svg: `<g transform="translate(${f(S.x ?? 0)},${f(S.y ?? 0)}) scale(${f(k)})">${s}</g>`, A: {} };
}

// ================================================================== THE BANSHEE: GREY STAND-IN (section 1 of the spec is built in round 2, after Jonny picks her reference sheet)
// 212 cm upright (bent double when st.bend > 0), head 20.5 x 30 (41 with the jaw fully dropped: st.jaw 0-1), neck 12, hair 270, arm 36 / 44 / 27. Origin = between the (hidden) feet.
export function banshee(st = {}) {
  const S = { ...st }, k = S.k ?? 8, jaw = clamp(S.jaw ?? 0), bend = clamp(S.bend ?? 0), g = "#8f8d9a", gs = "#6e6c7c";
  const hh = 30 + 11 * jaw;
  const up = (x, y) => [x, y];
  let s = `<g transform="rotate(${f(bend * -40)} 0 -104)">`;
  s += `<path d="M-4,-104 Q-6,-30 -12,0 L12,0 Q6,-30 4,-104 Z" fill="${gs}" stroke="${INK}" stroke-width="1.1"/>`;   // hair behind: hangs far too long
  s += `<path d="M-22,0 Q-20,-80 -17,-166 L17,-166 Q20,-80 22,0 Z" fill="${g}" stroke="${INK}" stroke-width="1.2"/>`;   // cloak
  s += `<path d="M-3.2,-166 L-4,-178 L4,-178 L3.2,-166 Z" fill="${g}" stroke="${INK}" stroke-width="1"/>`;
  s += `<ellipse cx="0" cy="${f(-178 - 14)}" rx="10.25" ry="15" fill="${g}" stroke="${INK}" stroke-width="1.2"/>`;
  if (jaw > 0.02) s += `<path d="M-6,-182 L6,-182 L5,${f(-182 + 11 * jaw + 6)} L-5,${f(-182 + 11 * jaw + 6)} Z" fill="#3a3744" stroke="${INK}" stroke-width="0.8"/>`;
  s += `<path d="M-16,-160 Q-34,-110 -36,-62 L-30,-60 Q-24,-110 -12,-150 Z" fill="${gs}" stroke="${INK}" stroke-width="1"/>`;   // the long arm
  s += `</g>`;
  return { svg: `<g class="banshee-standin" transform="translate(${f(S.x ?? 0)},${f(S.y ?? 0)}) scale(${f(k)})">${s}</g>`, A: {} };
}
