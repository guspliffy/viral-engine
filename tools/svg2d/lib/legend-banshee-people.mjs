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
import { attachedArm, attachedNeck, neckPoints, logArm, logHead } from "./limbs.mjs";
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

// ================================================================== THE BANSHEE (spec section 1; round 2, 3 Dec 2026). Prefix BB.
// Usage and every key: the file header (THE BANSHEE). Units cm. Line widths are screen px turned into cm by the figure's k (thin ink at any size).
const BBC = {
  S: { skin: "#d4dcd6", skinS: "#8ea0a6", hair: "#eef3f8", hairS: "#b4c2de", strand: "#8d9cc4", hl: "#ffffff", cloak: "#75808f", cloakS: "#4b5368", soak: "#3b4258", gown: "#b9c2bd", gownS: "#8794a0",
    ball: "#c58a8a", wedge: "#8f2630", lid: "#a3202b", iris: "#f3f8f2", ring: "#4d6a70", pupil: "#0b0710", halo: 0, lips: "#8b7a8e", gums: "#4a1f30", inside: "#170a1e", teeth: "#cfc9b4", teethS: "#8f8a7c", tongue: "#6b4a66",
    nail: "#5b6472", crack: "#1f2430", chip: "#aab3bf", brooch: "#c9d2de", broochS: "#6f7c98", glint: "#ffffff", tear: "#ffffff", moon: null, thin: null },
  N: { skin: "#c6d3ea", skinS: "#7f8fc2", hair: "#e6efff", hairS: "#a3b3e6", strand: "#7686c8", hl: "#ffffff", cloak: "#667bb0", cloakS: "#3c4a84", soak: "#2a3468", gown: "#a9b8de", gownS: "#7383bf",
    ball: "#b97f95", wedge: "#84264a", lid: "#9a2040", iris: "#f4f9ff", ring: "#4a5c8c", pupil: "#0b0710", halo: 0.22, lips: "#7d78a8", gums: "#3a1a44", inside: "#120a22", teeth: "#b9c0d8", teethS: "#7e86ac", tongue: "#5a4878",
    nail: "#4f5c8a", crack: "#1a2048", chip: "#a3b3e6", brooch: "#bccaf0", broochS: "#6272b0", glint: "#ffffff", tear: "#e6f2ff", moon: "#e6f2ff", thin: "#b8798c" },
  G: { skin: "#c9d2dc", skinS: "#6f7fb4", skinL: "#f2cf9f", hair: "#e9eef6", hairS: "#9aa8d8", hairL: "#f8dfb4", strand: "#7686c8", hl: "#fff1d0", cloak: "#5c6fa6", cloakS: "#34407a", cloakL: "#b98a66", soak: "#2a3468",
    gown: "#a9b8de", gownS: "#7383bf", gownL: "#e6c9a0", ball: "#cf8f86", wedge: "#962a2e", lid: "#b3262a", iris: "#fff6e0", ring: "#5a5a70", pupil: "#0b0710", halo: 0.22, lips: "#a8838a", gums: "#5a2030", inside: "#1a0a1c",
    teeth: "#e0cfa8", teethS: "#9a8a78", tongue: "#70485e", nail: "#4f5c8a", crack: "#1a2048", chip: "#a3b3e6", nailL: "#b98a66", brooch: "#bccaf0", broochS: "#6272b0", glint: "#ffe2b0", tear: "#ffe2b0", moon: "#bfe0ff", thin: "#b8798c" },
};
BBC.D = { ...BBC.S, skin: "#dfe3d8", skinS: "#aab5a8", hair: "#f3f4ec", hairS: "#c9cfc4", strand: "#aab3a6", hl: "#ffffff", cloak: "#8f9a90", cloakS: "#69766e", soak: "#69766e", gown: "#cfd5c8", gownS: "#a3ad9f",
  nail: "#6b7470", crack: "#2a302c", chip: "#b9c0b4", brooch: "#d5dad2", broochS: "#8f9a90", tear: "#ffffff" };
// light: 'S' sheet | 'N' night outside, moon | 'G' at the glass from inside (fire from below: the third tone) | 'D' day mist | 'O' the open gap (fire straight on her) | 'X' the far shape (two tones)
export function bansheePal(light = "S", o = {}) {
  const base = light === "O" ? "G" : light === "X" ? "N" : light;
  const P = { ...(BBC[base] ?? BBC.S), light };
  if (light === "O") Object.assign(P, { skin: "#ddd6c6", skinS: "#6f6a9c", skinL: "#ffd89a", hair: "#f1ead8", hairS: "#9a98c0", hairL: "#ffe6b8" });
  if (light === "X") { const pa = "#c9d6ea", cl = "#7f93c8"; Object.assign(P, { skin: pa, skinS: pa, hair: pa, hairS: pa, strand: pa, hl: pa, gown: pa, gownS: pa, cloak: cl, cloakS: cl, soak: cl, nail: pa, crack: pa, chip: pa, brooch: cl, broochS: cl, moon: null, thin: null, far: true }); }
  if (light === "D" && o.wet) Object.assign(P, { soak: "#55615a", hairS: "#b9c1b6" });
  const gl = clamp(o.glassLight ?? 1);
  if (P.skinL) { P.skinL = mix(P.skin, P.skinL, gl); P.hairL = mix(P.hair, P.hairL, gl); if (P.gownL) P.gownL = mix(P.gown, P.gownL, gl); if (P.cloakL) P.cloakL = mix(P.cloak, P.cloakL, gl); }
  if (gl < 1 && P.skinL && light !== "O") P.glassLight = gl;
  P.fog = "#dfe9f5";
  return P;
}
PAL.banshee = bansheePal;
// the spec's face keys (section 1 table) and posture states
export const BANSHEE_KEYS = {
  "B-watch": { wail: 0, eyeOpen: 0.8 }, "B-keen": { wail: 0.15, eyeOpen: 0.8 }, "B-wail": { wail: 0.5, eyeOpen: 0.8 }, "B-scream": { wail: 1, eyeOpen: 0.8 },
};
export const BANSHEE_STATES = {
  sheet: { stoop: 0.3, crouch: 0 }, window: { stoop: 0.6, crouch: 0.1 }, glide: { stoop: 0.4, crouch: 0, lean: 8 }, far: { stoop: 0.15, crouch: 0, headTilt: 20 }, gap: { stoop: 0.9, crouch: 0.5 },
};
export const BANSHEE_HANDS = ["BH1", "BH2", "BH3", "BH4", "BH5", "BH6", "BH7", "BH8", "BH9"];

// ---------------------------------------------------------------- small helpers (C = { k: px per cm, ow: outer ink cm, iw: inner ink cm })
const bbC = (k) => { const ow = (2.2 + 0.06 * k) / k; return { k, ow, iw: ow * 0.6 }; };
const frac = (v) => v - Math.floor(v);
const crescent = (d, fill, shade, dx, dy, extra = "") => { const id = uid("bc"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})" ${extra}><path d="${d}" fill="${shade}"/><path d="${d}" fill="${fill}" transform="translate(${f(-dx)},${f(-dy)})"/></g>`; };
const rimOn = (d, col, dx, dy, w) => {
  const id = uid("br"), id2 = uid("bq"), b = bbox(d), cx = (b.x0 + b.x1) / 2 + dx * (b.x1 - b.x0) * 0.12, cy = (b.y0 + b.y1) / 2 + dy * (b.y1 - b.y0) * 0.12, R = 4 * Math.max(b.x1 - b.x0, b.y1 - b.y0) + 10, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l;
  const hp = `M${f(cx - uy * R)},${f(cy + ux * R)} L${f(cx - uy * R + ux * R)},${f(cy + ux * R + uy * R)} L${f(cx + uy * R + ux * R)},${f(cy - ux * R + uy * R)} L${f(cx + uy * R)},${f(cy - ux * R)} Z`;
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><clipPath id="${id2}"><path d="${hp}"/></clipPath><g clip-path="url(#${id})"><g clip-path="url(#${id2})"><path d="${d}" fill="none" stroke="${col}" stroke-width="${f(w * 2)}"/></g></g>`;
};
const plen = (P) => { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + len2(sub2(P[i], P[i - 1]))); return L; };
const atLen = (P, L, s) => { for (let i = 1; i < P.length; i++) if (L[i] >= s) { const u = (s - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]); return [mid2(P[i - 1], P[i], u), sub2(P[i], P[i - 1])]; } const n = P.length; return [P[n - 1], sub2(P[n - 1], P[n - 2])]; };
const nrm2 = (v) => { const l = len2(v) || 1; return [v[0] / l, v[1] / l]; };
const offsetPts = (P, o) => P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], t = nrm2(sub2(b, a)), oo = typeof o === "function" ? o(i) : o; return [p[0] - t[1] * oo, p[1] + t[0] * oo]; });
// a drop (r cm) hanging or falling; the wet highlight on the light side
function dropSvg(x, y, r, P, C, fall = 0) {
  const ry = r * (1.25 + 0.6 * fall);
  return `<path d="M${f(x)},${f(y - ry * 1.5)} Q${f(x + r * 1.05)},${f(y - ry * 0.1)} ${f(x)},${f(y + ry)} Q${f(x - r * 1.05)},${f(y - ry * 0.1)} ${f(x)},${f(y - ry * 1.5)} Z" fill="${mix(P.hair, "#ffffff", 0.4)}" stroke="${P.strand}" stroke-width="${f(C.iw * 0.6)}" opacity="0.95"/>` + circ(x - r * 0.3 * Z.sh, y - ry * 0.05, r * 0.28, P.hl);
}
// ONE wet lock = a bundle of thin strands along centreline P (cm), w0 wide at the root: each strand a tapered ribbon with its own ink, so the
// overlaps give the strand lines; they clump into 2-3 wet points (fan < 0) or open out like frost on the pane (fan > 0); the longest carry a drop.
function lockSvg(P, w0, w1, Pal, C, o = {}) {
  if (P.length < 2) return "";
  const L = plen(P), tot = L[L.length - 1];
  if (tot < 0.5) return "";
  const seed = o.seed ?? 0, n = Math.max(1, Math.min(o.n ?? 5, Math.round(w0 * C.k / 8))), fan = o.fan ?? -0.75, N = Math.max(8, Math.min(44, Math.round(tot / 3.2)));
  const samp = []; for (let j = 0; j <= N; j++) { const [p, tv] = atLen(P, L, tot * j / N); samp.push([p, nrm2(tv)]); }
  const sd = o.sd ?? [Z.sh, 0], hl = o.hl ?? Pal.hl, base = o.fill ?? Pal.hair, dark = o.shade ?? mix(Pal.hair, Pal.hairS, 0.62), lightC = o.light;
  const order = [...Array(n).keys()].sort((a, b) => hash(seed * 5.3 + a) - hash(seed * 5.3 + b));
  const ends = [], parts = [];
  let s = "";
  for (const i of order) {
    const q = n === 1 ? 0 : i / (n - 1) - 0.5, lf = o.full ? 1 : (i === (n >> 1) ? 1 : 0.62 + 0.38 * hash(seed * 7.1 + i)), ph2 = hash(seed * 9.1 + i) * 6.28, ph = hash(seed * 3.7 + i) * 6.28, amp = (o.wob ?? 0.3) * (0.5 + hash(seed + i * 1.3)), fq = 4 + 4 * hash(seed + i * 0.7);
    const jEnd = Math.max(2, Math.round(N * lf)), pts = [], W = [];
    for (let j = 0; j <= jEnd; j++) {
      const u = j / N, [p, t] = samp[j], nx = -t[1], ny = t[0];
      const spr = fan >= 0 ? lerp(1, 1 + 2.4 * fan, Math.pow(u, 0.8)) : lerp(1, 0.3, Math.pow(u, 0.9) * -fan) + (u > 0.82 ? (u - 0.82) * 3.2 * Math.abs(fan) : 0);
      const rt = o.rootTaper ? clamp(0.25 + u / o.rootTaper) : 1, off = q * w0 * 0.78 * spr * rt * (1 + 0.38 * Math.sin(u * 2.6 + ph2)) + Math.sin(u * fq + ph) * amp * Math.min(1, u * 5);
      pts.push([p[0] + nx * off, p[1] + ny * off]);
      const v = j / jEnd, rt2 = o.rootTaper ? clamp(0.35 + 0.65 * u / o.rootTaper) : 1; W.push(rt2 * Math.max(0.05, (w0 / n) * 0.66 * lerp(1, o.tipW ?? 0.45, Math.pow(v, 1.2)) * (v > 0.8 ? 1 - 0.85 * ((v - 0.8) / 0.2) ** 1.4 : 1)));
    }
    W[W.length - 1] = 0.03;
    const d = tube(pts, W, { cap: 0.25 }), shadeSide = (q * (sd[0] || 1)) > 0.18 && !o.flat;
    parts.push({ d, pts, W, i, q, jEnd, shadeSide, fill: shadeSide ? dark : (lightC && hash(seed + i * 2.2) > 0.4 ? lightC : base) });
    ends.push({ p: pts[pts.length - 1], lf, i });
  }
  // one ink outline round the lock (all ink first, then all fills), the strand separations as fine lines inside, one wet highlight
  const inkW = Math.min(C.iw * (o.inkK ?? 1.2), w0 * 0.12);
  if (!o.noInk) s += parts.map((q) => `<path d="${q.d}" fill="${INK}" stroke="${INK}" stroke-width="${f(inkW * 2)}" stroke-linejoin="round"/>`).join("");
  s += parts.map((q) => `<path d="${q.d}" fill="${q.fill}"/>`).join("");
  if (!o.flat) {
    const sc = o.strand ?? Pal.strand, lw = Math.max(C.iw * 0.55, 0.12);
    s += parts.map((q) => `<path d="${q.d}" fill="none" stroke="${sc}" stroke-width="${f(lw)}" stroke-linejoin="round" opacity="0.8"/>`).join("");
    parts.filter((q) => !q.shadeSide && hash(seed * 2.9 + q.i) > 0.3).slice(0, 2).forEach((q) => { const a = Math.round(q.jEnd * (0.04 + 0.12 * hash(seed + q.i))), b = Math.round(q.jEnd * (0.35 + 0.35 * hash(seed + q.i + 0.5))); s += lineP(smoothD(q.pts.slice(a, b + 1).map((p, j) => [p[0] - sd[0] * q.W[a + j] * 0.2, p[1]])), hl, Math.max(C.iw * 0.8, q.W[a] * 0.5), `opacity="0.95"`); });
  }
  // drops: one hangs at each of the 2-3 longest points; drip: it grows, falls (deterministic phase from t and the seed)
  if (o.drops !== false) ends.sort((a, b) => b.lf - a.lf).slice(0, o.tips ?? 2).forEach(({ p: e }, j) => {
    const sd2 = seed * 13 + j * 5.1, per = 1.2 + 0.8 * hash(sd2), ph = frac((o.t ?? 0) / per + hash(sd2 + 0.7)), r = Math.max(0.36, (o.dropPx ?? 1.6) / C.k) * (o.dropK ?? 1);
    if (ph < 0.7) s += dropSvg(e[0], e[1] + r * 0.9, r * (0.55 + 0.45 * ph / 0.7), Pal, C);
    else { const fu = (ph - 0.7) / 0.3; s += dropSvg(e[0], e[1] + r + fu * fu * (o.fallCm ?? 14), r * 0.9, Pal, C, fu); }
  });
  return s;
}
// the slow travelling wave with no wind (hairDrift): offset at arc length s of lock i; amplitude 0 at the root, 5 at mid, 9 near the ground
function driftAt(i, s, L, t, amt, seed = 0) {
  const ph = hash(i * 17.3 + seed) * Math.PI * 2, A = s < L / 2 ? 5 * (s / (L / 2)) : 5 + 4 * ((s - L / 2) / (L / 2));
  const wave = A * Math.sin(2 * Math.PI * (s / 90 - t / 6) + ph);
  // at any time 2 of the 11 locks float 10-20 off plumb at mid-length and sink again (staggered windows of an 11 s cycle)
  const cyc = frac(t / 11 + ((i * 5) % 11) / 11), win = Math.max(0, 1 - Math.abs(cyc - 0.5) / (1.1 / 11)), fl = (10 + 10 * hash(i + seed * 3)) * sm01(win) * Math.sin(Math.PI * clamp(s / (L * 0.9)));
  return amt * (wave + fl);
}

// ---------------------------------------------------------------- the face (front / 3q), skull-top coords: x right, y down from the skull top (chin 30 shut, 41 at wail 1)
const BB_OUT0 = [[0, 0], [5.4, 0.9], [8.5, 3.2], [9.9, 7], [10.2, 11], [10.25, 15], [9.9, 17.2], [9.3, 19.6], [8.4, 22.0], [7.2, 24.5], [5.4, 26.8], [3.0, 28.9]];
const BB_OUT1 = [[0, 0], [5.4, 0.9], [8.5, 3.2], [9.9, 7], [10.2, 11], [10.25, 15], [9.9, 17.2], [9.27, 19.8], [8.62, 23.0], [7.6, 28.0], [5.6, 33.8], [3.1, 39.6]];
function bbOutline(w, s) {
  const as = Math.abs(s), sh = (x, y) => [x * (x * s > 0 ? 1 - 0.14 * as : 1 + 0.03 * as) + 3.2 * s * clamp((y - 15) / 15), y];
  const R = BB_OUT0.map((p, i) => [lerp(p[0], BB_OUT1[i][0], w), lerp(p[1], BB_OUT1[i][1], w)]);
  return [...R.map(([x, y]) => sh(x, y)), sh(0, 30 + 11 * w), ...R.slice(1).reverse().map(([x, y]) => sh(-x, y))];
}
function bbEye(cx, cy, hw, side, e, P, C, G) {
  const op = Math.max(0.6, e.open), up = 1.9 * op * 0.55, dn = 1.9 * op * 0.45 + 0.3 * e.wail - 0.1 * (e.lowerUp ?? 0) * (side * (e.look ?? 0) > 0 ? 1 : 0.4);
  const xi = cx - side * hw, xo = cx + side * hw, yi = cy - 0.2, yo = cy + 0.2;
  const almond = `M${f(xi)},${f(yi)} C${f(xi + side * hw * 0.45)},${f(cy - up * 1.3)} ${f(xo - side * hw * 0.6)},${f(cy - up * 1.25)} ${f(xo)},${f(yo)} C${f(xo - side * hw * 0.45)},${f(cy + dn * 1.25)} ${f(xi + side * hw * 0.55)},${f(cy + dn * 1.3)} ${f(xi)},${f(yi)} Z`;
  const upper = `M${f(xi)},${f(yi)} C${f(xi + side * hw * 0.45)},${f(cy - up * 1.3)} ${f(xo - side * hw * 0.6)},${f(cy - up * 1.25)} ${f(xo)},${f(yo)}`;
  const lower = `M${f(xo)},${f(yo)} C${f(xo - side * hw * 0.45)},${f(cy + dn * 1.25)} ${f(xi + side * hw * 0.55)},${f(cy + dn * 1.3)} ${f(xi)},${f(yi)}`;
  let s = "";
  // deep-set: the socket in a darker skin tone; at the glass the under-brow catches the fire
  const so = `M${f(xi - side * 0.7)},${f(yi + 0.1)} C${f(xi + side * hw * 0.3)},${f(cy - up * 1.3 - 2.0)} ${f(xo - side * hw * 0.3)},${f(cy - up * 1.3 - 1.7)} ${f(xo + side * 1.0)},${f(yo + 0.1)} C${f(xo - side * hw * 0.3)},${f(cy + dn * 1.3 + 1.1)} ${f(xi + side * hw * 0.4)},${f(cy + dn * 1.3 + 1.2)} ${f(xi - side * 0.7)},${f(yi + 0.1)} Z`;
  s += fillP(so, mix(mix(G ? P.skinS : P.skin, P.skinS, G ? 0.35 : 0.5), P.lid, 0.18));
  s += fillP(`M${f(xi - side * 0.4)},${f(yi + 0.35)} C${f(xi + side * hw * 0.5)},${f(cy + dn * 1.3 + 0.9)} ${f(xo - side * hw * 0.2)},${f(cy + dn * 1.3 + 0.8)} ${f(xo + side * 0.6)},${f(yo + 0.3)} C${f(xo - side * hw * 0.3)},${f(cy + dn * 1.3 + 0.2)} ${f(xi + side * hw * 0.5)},${f(cy + dn * 1.3 + 0.2)} ${f(xi - side * 0.4)},${f(yi + 0.35)} Z`, mix(P.lid, P.skin, 0.42));   // raw under the eye
  if (G) s += fillP(`M${f(xi - side * 0.2)},${f(yi - 1.0)} C${f(xi + side * hw * 0.4)},${f(cy - up * 1.3 - 2.3)} ${f(xo - side * hw * 0.3)},${f(cy - up * 1.3 - 2.1)} ${f(xo + side * 0.9)},${f(yo - 0.8)} C${f(xo - side * hw * 0.4)},${f(cy - up * 1.3 - 1.0)} ${f(xi + side * hw * 0.4)},${f(cy - up * 1.3 - 1.1)} ${f(xi - side * 0.2)},${f(yi - 1.0)} Z`, P.skinL);
  const lk = clamp(e.look ?? 0, -1, 1), ix = cx + lk * (hw - 1.15), iy = cy - clamp(e.lookY ?? 0, -1, 1) * 0.5;
  if ((P.halo ?? 0) > 0 && (e.glow ?? 1) > 0) s += circ(ix, iy, 1.6, P.iris, `opacity="${f(P.halo * (e.glow ?? 1) / 0.22 * 0.22)}"`);
  const id = uid("be");
  s += `<clipPath id="${id}"><path d="${almond}"/></clipPath><g clip-path="url(#${id})">`;
  s += fillP(almond, P.ball);
  s += fillP(`M${f(xi)},${f(yi)} L${f(xi + side * hw * 0.5)},${f(cy - 2)} L${f(xi + side * hw * 0.5)},${f(cy + 2)} Z`, P.wedge) + fillP(`M${f(xo)},${f(yo)} L${f(xo - side * hw * 0.5)},${f(cy - 2)} L${f(xo - side * hw * 0.5)},${f(cy + 2)} Z`, P.wedge);
  s += circ(ix, iy, 0.92, P.ring) + circ(ix, iy, 0.72, P.iris) + circ(ix, iy, 0.2, P.pupil);
  s += lineP(upper, P.wedge, 0.55, `opacity="0.55" transform="translate(0,0.25)"`);
  s += `</g>`;
  s += lineP(upper, P.lid, 0.45) + lineP(lower, P.lid, 0.45) + lineP(lower, "#ffffff", 0.12, `opacity="0.75" transform="translate(0,-0.2)"`);
  s += inkP(upper, C.iw * 1.1) + inkP(lower, C.iw * 0.55, `opacity="0.7"`);
  return s;
}
function bbFaceFront(e, P, C, o) {
  const w = clamp(e.wail ?? 0), s = Math.sin((o.yaw ?? 0) * D2R), as = Math.abs(s), G = !!P.skinL && !P.far, sh = Z.sh;
  const X = (x, y = 15) => x * (1 - 0.1 * as) * (x * s > 0 ? 0.86 : 1) + s * (4.2 + 0.6 * clamp((y - 17) / 8));
  const out = bbOutline(w, s), d = smoothD(out, true), cid = uid("bf");
  let b = `<clipPath id="${cid}"><path d="${d}"/></clipPath>` + fillP(d, P.skin), inn = "";
  if (P.far) return b + inkP(d, C.ow);
  if (G) {
    inn += fillP(smoothD([[-13, -2], [13, -2], [13, 16.5], [9.8, 15.6], [8.6, 11.8], [6.4, 9.8], [3, 9.2], [0, 8.8], [-3, 9.2], [-6.4, 9.8], [-8.6, 11.8], [-9.8, 15.6], [-13, 16.5]].map(([x, y]) => [x + s * 3 * clamp((y - 4) / 12), y]), true), P.skinS);
    inn += fillP(smoothD([[-13, 17.4], [-10.1, 17.6], [-8.2, 19.3], [-6.0, 20.9], [-3.6, 21.0], [-2.1, 20.3], [0, 20.5], [2.1, 20.3], [3.6, 21.0], [6.0, 20.9], [8.2, 19.3], [10.1, 17.6], [13, 17.4], [13, 50], [-13, 50]].map(([x, y]) => [x * (1 - 0.1 * as) + s * 4, y]), true), P.skinL);
  } else {
    inn += fillP(`M${f(sh * 3.8 + s * 3)},-2 Q${f(sh * 2.2 + s * 4)},16 ${f(sh * 3.2 + s * 4)},50 L${f(sh * 16)},50 L${f(sh * 16)},-2 Z`, P.skinS);
  }
  // cheek hollows (one shade wedge each) and, from wail 0.6, the stretch lines
  for (const sg of [-1, 1]) {
    inn += fillP(smoothD([[X(sg * 9.95, 15.6), 15.6], [X(sg * 7.6, 17.8), 17.8 + 1.5 * w], [X(sg * 6.5, 22), 22.2 + 4 * w], [X(sg * 8.4, 19.6), 19.8 + 2 * w]], true), G ? mix(P.skinL, P.skinS, 0.5) : P.skinS);
    if (w > 0.6) { const op = clamp((w - 0.6) / 0.2); inn += lineP(`M${f(X(sg * 8.9, 17.4))},17.4 L${f(X(sg * 7.0, 27))},${f(24 + 6 * w)} M${f(X(sg * 7.8, 18.6))},18.6 L${f(X(sg * 5.6, 28))},${f(24.6 + 7.5 * w)}`, P.skinS, 0.4, `opacity="${f(op)}"`); }
  }
  // tear tracks: a wet track 0.8 wide from each eye's inner lower rim down to the jaw (shade tone + one thin highlight)
  const tracks = [-1, 1].map((sg) => { const a = [X(sg * 2.4, 13.8), 13.9], c = [X(sg * 3.3, 19), 19], e2 = [X(sg * 4.0, 27), 27.6 + 9.5 * w]; return [a, c, e2]; });
  tracks.forEach(([a, c, e2]) => { const q = `M${pt(a)} Q${pt(c)} ${pt(e2)}`; inn += lineP(q, mix(P.skin, P.skinS, 0.3), 0.8, `opacity="0.75"`) + lineP(q, P.tear, 0.12, `opacity="0.7" transform="translate(${f(-0.18 * sh)},0)"`); });
  b += `<g clip-path="url(#${cid})">${inn}</g>`;
  if (P.moon && !G) b += rimOn(d, P.moon, -sh, 0, 0.75);
  if (o.warmRim) b += rimOn(d, o.warmRim, o.warmSide ?? 1, 0, 0.75);
  if (G && P.moon && (o.moonRim ?? 0) > 0) b += rimOn(d, P.moon, 0, -1, 0.6 * o.moonRim);
  b += inkP(d, C.ow);
  // eyes (centres 12.8 down, 4.6 either side), brows, nose, mouth
  const open = (e.eyeOpen ?? 0.8) + 0.5 * w, ee = { ...e, open, wail: w };
  for (const sg of [-1, 1]) b += bbEye(X(sg * 4.6, 12.8), 12.8, 2.7 * (sg * s > 0 ? 0.85 : 1) * (1 - 0.1 * as), sg, ee, P, C, G);
  const brIn = 0.5 + 0.4 * Math.min(1, w);
  for (const sg of [-1, 1]) b += lineP(`M${f(X(sg * 2.0, 10))},${f(10.2 - brIn)} Q${f(X(sg * 4.6, 9.6))},${f(9.55 - brIn * 0.4)} ${f(X(sg * 7.0, 10.3))},10.35`, mix(P.hair, "#ffffff", 0.3), 0.5, `opacity="0.92"`);
  if (w > 0.4) b += lineP(`M${f(X(-0.7, 9.5))},8.9 L${f(X(-0.55, 9.5))},10.3 M${f(X(0.7, 9.5))},8.9 L${f(X(0.55, 9.5))},10.3`, P.skinS, 0.32, `opacity="${f(clamp((w - 0.4) / 0.2))}"`);
  // nose: long, one bridge line on the shade side, comma nostrils that flare x1.3 in the wail
  const fl = 1 + 0.3 * w;
  b += fillP(`M${f(X(sh * 0.7, 12))},12.4 Q${f(X(sh * 1.4, 16))},16 ${f(X(sh * 1.9, 18.8))},18.9 L${f(X(sh * 0.9, 19.2))},19.2 Q${f(X(sh * 0.8, 16))},15.6 ${f(X(sh * 0.7, 12))},12.4 Z`, mix(P.skin, P.skinS, G ? 0.55 : 0.8), `opacity="0.85"`);
  b += lineP(`M${f(X(sh * 0.95, 12.3))},12.5 Q${f(X(sh * 1.25, 16))},16 ${f(X(sh * 1.55, 18.4))},18.6`, INK, C.iw * 0.75, `opacity="0.7"`);
  if (G) b += ellp(X(0, 20.5), 20.5, 1.8, 0.4, P.skinL);
  b += fillP(`M${f(X(-0.9, 18))},18.2 Q${f(X(0, 17.4))},17.5 ${f(X(0.9, 18))},18.2 Q${f(X(1.3, 19.4))},19.7 ${f(X(0, 20.1))},20.1 Q${f(X(-1.3, 19.4))},19.7 ${f(X(-0.9, 18))},18.2 Z`, G ? mix(P.skin, P.skinL, 0.35) : mix(P.skin, "#ffffff", 0.12));   // the tip catches light
  b += inkP(`M${f(X(-2.1 * fl, 19))},18.7 Q${f(X(-2.3 * fl, 19.6))},19.75 ${f(X(-1.2, 20))},19.95 Q${f(X(0, 20.5))},20.25 ${f(X(1.2, 20))},19.95 Q${f(X(2.3 * fl, 19.6))},19.75 ${f(X(2.1 * fl, 19))},18.7`, C.iw);
  b += inkP(`M${f(X(-1.0, 18))},18.4 Q${f(X(-1.2, 19.3))},19.5 M${f(X(1.0, 18))},18.4 Q${f(X(1.2, 19.3))},19.5`, C.iw * 0.6, `opacity="0.6"`);
  for (const sg of [-1, 1]) b += `<ellipse cx="${f(X(sg * 1.05, 19.6))}" cy="19.6" rx="${f(0.55 * fl)}" ry="${f(0.28 * fl)}" fill="${mix(P.inside, P.skinS, 0.3)}" transform="rotate(${f(sg * 18)} ${f(X(sg * 1.05, 19.6))} 19.6)"/>`;
  b += bbMouth(w, P, C, X, G, o);
  // the running tear (no teardrops standing on the face): a brighter streak travelling down the track, then a drop off the chin
  const tp = e.tear ?? [frac((o.t ?? 0) / 4.6 + 0.15), frac((o.t ?? 0) / 5.4 + 0.62)];
  tracks.forEach(([a, c, e2], i) => {
    const ph = Array.isArray(tp) ? tp[i] : tp; if (ph == null || ph < 0) return;
    const q = (u) => [lerp(lerp(a[0], c[0], u), lerp(c[0], e2[0], u), u), lerp(lerp(a[1], c[1], u), lerp(c[1], e2[1], u), u)];
    if (ph < 0.15) { const r = 0.45 * ph / 0.15; b += ellp(a[0], a[1] + 0.2, r * 0.9, r, P.tear, `opacity="0.9"`); }
    else if (ph < 0.85) { const u = (ph - 0.15) / 0.7, p0 = q(Math.max(0, u - 0.12)), p1 = q(u); b += lineP(`M${pt(p0)} L${pt(p1)}`, P.tear, 0.55, `opacity="0.95"`) + circ(p1[0], p1[1], 0.33, P.tear); }
    else { const u = (ph - 0.85) / 0.15; b += dropSvg(e2[0], e2[1] + 0.6 + u * u * 8, 0.42, P, C, u); }
  });
  return b;
}
function bbMouth(w, P, C, X, G, o) {
  const mw = w < 0.15 ? lerp(9, 6, w / 0.15) : w < 0.5 ? lerp(6, 8, (w - 0.15) / 0.35) : lerp(8, 7, (w - 0.5) / 0.5);
  const a = mw / 2, yt = 23.25 - 1.6 * w, h = 13 * w, yb = yt + h;
  let s = "";
  const lipL = G ? mix(P.lips, P.skinL, 0.25) : mix(P.lips, "#ffffff", 0.1);
  if (w < 0.03) {
    s += fillP(`M${f(X(-4.5, 23))},23.6 Q${f(X(-2.2, 23))},22.55 ${f(X(0, 23))},22.95 Q${f(X(2.2, 23))},22.55 ${f(X(4.5, 23))},23.6 Q${f(X(2, 23))},23.2 ${f(X(0, 23))},23.32 Q${f(X(-2, 23))},23.2 ${f(X(-4.5, 23))},23.6 Z`, P.lips);
    s += fillP(`M${f(X(-4.5, 23))},23.6 Q${f(X(-2, 23))},23.45 ${f(X(0, 23))},23.4 Q${f(X(2, 23))},23.45 ${f(X(4.5, 23))},23.6 Q${f(X(2.2, 24))},24.5 ${f(X(0, 24))},24.6 Q${f(X(-2.2, 24))},24.5 ${f(X(-4.5, 23))},23.6 Z`, lipL);
    s += inkP(`M${f(X(-4.6, 23))},23.72 Q${f(X(-2, 23))},23.25 ${f(X(0, 23))},23.35 Q${f(X(2, 23))},23.25 ${f(X(4.6, 23))},23.72`, C.iw);
    return s;
  }
  const M = `M${f(X(-a, yt))},${f(yt)} C${f(X(-a * 0.4, yt))},${f(yt - 0.7)} ${f(X(a * 0.4, yt))},${f(yt - 0.7)} ${f(X(a, yt))},${f(yt)} C${f(X(a * 1.05, yt + h * 0.45))},${f(yt + h * 0.45)} ${f(X(a * 0.8, yb))},${f(yb)} ${f(X(0, yb))},${f(yb)} C${f(X(-a * 0.8, yb))},${f(yb)} ${f(X(-a * 1.05, yt + h * 0.45))},${f(yt + h * 0.45)} ${f(X(-a, yt))},${f(yt)} Z`;
  // the lips: thin, round the opening, the corners still out at 9 wide
  s += lineP(`M${f(X(-4.5, 23))},23.6 L${f(X(-a, yt))},${f(yt + 0.2)} M${f(X(4.5, 23))},23.6 L${f(X(a, yt))},${f(yt + 0.2)}`, P.lips, 0.9);
  s += `<path d="${M}" fill="none" stroke="${P.lips}" stroke-width="1.6"/>`;
  s += `<path d="M${f(X(-a * 0.8, yb))},${f(yb + 0.15)} Q${f(X(0, yb))},${f(yb + 1.05)} ${f(X(a * 0.8, yb))},${f(yb + 0.15)}" fill="none" stroke="${lipL}" stroke-width="0.9"/>`;
  const id = uid("bm");
  s += `<clipPath id="${id}"><path d="${M}"/></clipPath><g clip-path="url(#${id})">` + fillP(M, P.inside);
  s += fillP(`M${f(X(-a - 1, yt))},${f(yt - 1)} L${f(X(a + 1, yt))},${f(yt - 1)} L${f(X(a + 1, yt))},${f(yt + 0.75)} Q${f(X(0, yt))},${f(yt + 0.95)} ${f(X(-a - 1, yt))},${f(yt + 0.75)} Z`, P.gums);
  if (w > 0.7) { const ap = clamp((w - 0.7) / 0.1); s += ellp(X(0, yb), yb - 1.3 * ap, a * 0.62, 1.4 * ap, P.tongue); }
  if (w > 0.5) {
    const ap = clamp((w - 0.5) / 0.08);
    s += fillP(`M${f(X(-a - 1, yb))},${f(yb + 1)} L${f(X(a + 1, yb))},${f(yb + 1)} L${f(X(a + 1, yb))},${f(yb - 0.55)} Q${f(X(0, yb))},${f(yb - 0.85)} ${f(X(-a - 1, yb))},${f(yb - 0.55)} Z`, P.gums);
    for (let j = 0; j < 6; j++) { const x0 = -2.175 + j * 0.75, bot = yb - 0.5, top = bot - (0.9 + 0.2 * hash(j + 40)) * ap; s += `<path d="M${f(X(x0, bot))},${f(bot)} L${f(X(x0, bot))},${f(top + 0.2)} Q${f(X(x0 + 0.3, bot))},${f(top - 0.15)} ${f(X(x0 + 0.6, bot))},${f(top + 0.2)} L${f(X(x0 + 0.6, bot))},${f(bot)} Z" fill="${P.teeth}" stroke="${INK}" stroke-width="${f(C.iw * 0.4)}"/>`; }
  }
  if (w > 0.3) {
    const ap = clamp((w - 0.3) / 0.08);
    for (let j = 0; j < 8; j++) { const x0 = -3.325 + j * 0.85, top = yt + 0.55, bot = top + (1.25 + 0.25 * hash(j + 20)) * ap; s += `<path d="M${f(X(x0, top))},${f(top - 0.3)} L${f(X(x0, top))},${f(bot - 0.12)} Q${f(X(x0 + 0.05, top))},${f(bot)} ${f(X(x0 + 0.2, top))},${f(bot)} L${f(X(x0 + 0.5, top))},${f(bot)} Q${f(X(x0 + 0.65, top))},${f(bot)} ${f(X(x0 + 0.7, top))},${f(bot - 0.12)} L${f(X(x0 + 0.7, top))},${f(top - 0.3)} Z" fill="${P.teeth}" stroke="${INK}" stroke-width="${f(C.iw * 0.4)}"/>` + fillP(`M${f(X(x0 + 0.48, top))},${f(top)} L${f(X(x0 + 0.68, top))},${f(top)} L${f(X(x0 + 0.66, top))},${f(bot - 0.3)} Z`, P.teethS); }
  }
  s += `</g>` + inkP(M, C.iw);
  // one wet strand between the lips at her left mouth corner, snapping at wail 0.7
  const sx = X(a * 0.72, yt), sy = yt + 0.25, ex = X(a * 0.6, yb), ey = yb - 0.25;
  if (w < 0.7) s += lineP(`M${f(sx)},${f(sy)} Q${f(lerp(sx, ex, 0.5) + 0.5)},${f(lerp(sy, ey, 0.55))} ${f(ex)},${f(ey)}`, "#eef6ff", 0.2, `opacity="0.9"`) + circ(lerp(sx, ex, 0.55) + 0.35, lerp(sy, ey, 0.6), 0.22, "#eef6ff");
  else s += lineP(`M${f(sx)},${f(sy)} Q${f(sx + 0.3)},${f(sy + 0.8)} ${f(sx + 0.1)},${f(sy + 1.4)}`, "#eef6ff", 0.2) + lineP(`M${f(ex)},${f(ey)} Q${f(ex + 0.25)},${f(ey - 0.4)} ${f(ex + 0.05)},${f(ey - 0.8)}`, "#eef6ff", 0.2);
  return s;
}
// profile (facing +x; the caller mirrors): high flat forehead, long straight nose 3.2 out, thin lips, a long chin. The jaw: 38 deg about the hinge + 1.2 forward
function bbFaceSide(e, P, C, o) {
  const w = clamp(e.wail ?? 0), Hn = [-2.2, 17], rot = 38 * w * D2R, G = !!P.skinL && !P.far;
  const R = (p) => { const x = p[0] - Hn[0], y = p[1] - Hn[1]; return [Hn[0] + x * Math.cos(rot) - y * Math.sin(rot) + 1.2 * w, Hn[1] + x * Math.sin(rot) + y * Math.cos(rot) + 8.4 * w]; };
  const UP = [[-6.2, 0.6], [-1, 0], [3.5, 0.6], [7.2, 2.6], [9.2, 6], [9.9, 9.4], [10.15, 10.8], [9.5, 12.4], [10.6, 14.6], [11.6, 16.8], [12.6, 18.9], [12.3, 19.6], [10.6, 19.8], [9.9, 20.4], [10.15, 22.4], [9.75, 23.2]];
  const JAW = [[9.75, 23.45], [10.05, 24.3], [9.35, 25.4], [9.0, 26.4], [9.7, 28.3], [8.8, 29.7], [6.5, 30.3], [2.5, 29.3], [-1.6, 27.3], [-3.4, 24.4]].map(R);
  const BACK = [[-3.8, 21.0], [-6.5, 18.5], [-10.2, 14], [-11.6, 8.4], [-10.2, 3.6]];
  const out = [...UP, ...JAW, ...BACK], d = smoothD(out, true), cid = uid("bs");
  let b = `<clipPath id="${cid}"><path d="${d}"/></clipPath>` + fillP(d, P.skin), inn = "";
  if (P.far) return b + inkP(d, C.ow);
  if (G) { inn += fillP(`M-14,-2 L14,-2 L14,13 L8.6,12 L4,11 L-14,12 Z`, P.skinS) + fillP(smoothD([[14, 19.6], [9.4, 20.8], [5, 20], [1, 21], [-6, 24], [-14, 30], [-14, 60], [14, 60]], true), P.skinL); }
  else inn += fillP(`M-14,-2 L-1.5,-2 Q-3,15 -1,50 L-14,50 Z`, P.skinS);
  inn += fillP(smoothD([[7.2, 15.6], [4.2, 16.8], [2.8, 22.0 + 2 * w], [5.6, 19.6]], true), G ? mix(P.skinS, P.skinL, 0.25) : P.skinS);
  const tr0 = [8.4, 13.9], tr1 = [7.6, 19.5], tr2 = R([7.4, 27.6]);
  inn += lineP(`M${pt(tr0)} Q${pt(tr1)} ${pt(tr2)}`, mix(P.skin, P.skinS, 0.55), 0.8) + lineP(`M${pt(tr0)} Q${pt(tr1)} ${pt(tr2)}`, P.tear, 0.14, `opacity="0.9"`);
  if (w > 0.6) inn += lineP(`M5.8,17.4 L${pt(R([4.6, 26.5]))}`, P.skinS, 0.4, `opacity="${f(clamp((w - 0.6) / 0.2))}"`);
  b += `<g clip-path="url(#${cid})">${inn}</g>`;
  if (o.warmRim) b += rimOn(d, o.warmRim, 1, 0, 0.75);
  if (P.moon && !G) b += rimOn(d, P.moon, -1, 0, 0.7);
  // the mouth: the dark between the fixed upper lip and the dropped mandible
  if (w > 0.03) {
    const m = [[9.75, 23.2], [8.2, 23.0], [5.9, 23.5], R([6.0, 23.7]), R([8.6, 23.7]), R([9.75, 23.45])];
    b += fillP(polyD(m), P.inside) + `<path d="${polyD(m)}" fill="none" stroke="${P.lips}" stroke-width="0.7"/>`;
    if (w > 0.3) b += fillP(`M8.0,23.2 L9.35,23.2 L9.3,${f(23.2 + 1.5 * clamp((w - 0.3) / 0.08))} Q8.7,${f(23.4 + 1.5 * clamp((w - 0.3) / 0.08))} 8.1,${f(23.2 + 1.4 * clamp((w - 0.3) / 0.08))} Z`, P.teeth, `stroke="${INK}" stroke-width="${f(C.iw * 0.4)}"`);
    if (w > 0.5) { const q = [R([8.2, 23.9]), R([9.3, 23.9]), R([9.25, 23.0]), R([8.3, 23.0])]; b += fillP(polyD(q), P.teeth, `stroke="${INK}" stroke-width="${f(C.iw * 0.4)}"`); }
    b += inkP(polyD(m), C.iw * 0.8);
  } else b += inkP(`M9.75,23.3 L6.4,23.55`, C.iw);
  b += inkP(d, C.ow);
  // the eye from the side: an almond wedge, the silver disc a sliver at its front, raw red rims; the brow; the comma nostril
  const op = Math.max(0.6, (e.eyeOpen ?? 0.8) + 0.5 * w), up = 0.95 * op, dn = 0.8 * op;
  const al = `M6.3,12.6 Q7.6,${f(12.7 - up * 1.3)} 9.0,12.75 Q7.8,${f(12.8 + dn * 1.2)} 6.3,12.6 Z`;
  b += fillP(`M5.6,12.6 Q7.6,${f(12.7 - up * 1.3 - 1.4)} 9.6,12.6 Q7.8,${f(12.8 + dn * 1.2 + 0.9)} 5.6,12.6 Z`, mix(G ? P.skinS : P.skin, P.skinS, 0.45));
  const id = uid("be");
  b += `<clipPath id="${id}"><path d="${al}"/></clipPath><g clip-path="url(#${id})">` + fillP(al, P.ball) + fillP(`M6.3,12.6 L7.2,11 L7.2,14 Z`, P.wedge) + `<ellipse cx="${f(8.35 + 0.25 * (e.look ?? 0))}" cy="${f(12.75 - 0.4 * (e.lookY ?? 0))}" rx="0.34" ry="0.86" fill="${P.iris}" stroke="${P.ring}" stroke-width="0.2"/></g>`;
  b += `<path d="${al}" fill="none" stroke="${P.lid}" stroke-width="0.42"/>` + inkP(`M6.3,12.6 Q7.6,${f(12.7 - up * 1.3)} 9.0,12.75`, C.iw);
  b += lineP(`M6.7,${f(10.3 - 0.3 * w)} Q8.2,${f(9.8 - 0.4 - 0.4 * w)} 9.7,9.95`, mix(P.hair, "#ffffff", 0.3), 0.5);
  b += `<ellipse cx="10.75" cy="19.45" rx="${f(0.6 * (1 + 0.3 * w))}" ry="0.3" fill="${mix(P.inside, P.skinS, 0.3)}" transform="rotate(-15 10.75 19.45)"/>`;
  b += inkP(`M10.6,15.2 Q11.4,17.4 12.2,19.0`, C.iw * 0.7, `opacity="0.55"`);
  return b;
}
// hair on the head (skull-top coords): no helmet: a dark base under bundles of strands that start at the centre parting, lie flat over the skull,
// cover the temples and hang plumb (face locks in front of the cheek edge, side locks outside them), the mass behind in the shade tone.
// o.locks false (the figure): the skull bundles stop at h 16 below the skull top, where the figure's 3D locks take over.
function bbHeadHair(P, C, o) {
  const yaw = o.yaw ?? 0, s = Math.sin(yaw * D2R), as = Math.abs(s), LH = o.len ?? 70, t = o.t ?? 0, dr = o.drift ?? 1, side = Math.abs(yaw) > 62 && Math.abs(yaw) < 118, back = Math.abs(yaw) >= 118;
  const X = (x) => x * (1 - 0.1 * as) * (x * s > 0 ? 0.86 : 1) + s * 3.6;
  const sd = [Z.sh, 0], G = !!P.hairL && !P.far, light = null, figure = o.locks === false;
  const stop = figure ? 17 : LH;
  let bk = "", cap = "", fr = "";
  // the mass behind the head and neck: bundles in the shade tone
  if (!o.noBack && !figure) {
    const xs = side ? [-11.5, -8.5, -5.5] : back ? [] : [-14.5, -11.5, 11.5, 14.5, -8, 8];
    xs.forEach((x0, i) => { const pts = []; for (let j = 0; j <= 10; j++) { const y = lerp(2 + Math.abs(x0) * 0.2, figure ? 34 : LH, j / 10); pts.push([(side ? x0 : X(x0)) + Math.sign(x0) * 1.6 * Math.min(1, j / 3) + driftAt(i + 30, y, 200, t, dr * 0.25), y]); } bk += lockSvg(pts, 4.2, 1, P, C, { seed: 90 + i, t, sd, fill: mix(P.hairS, P.hair, 0.25), shade: mix(P.hairS, INK, 0.18), hl: P.strand, drops: false, n: 4, fan: -0.2, full: true }); });
  }
  // the base under the strands (shade tone, so the gaps read as hair in shadow, never as skin)
  let capPts;
  if (back) capPts = [[-11.2, 16], [-11.6, 8], [-9.2, 2.2], [-4.8, -0.6], [0, -1.2], [4.8, -0.6], [9.2, 2.2], [11.6, 8], [11.2, 16], [6, 21], [0, 22], [-6, 21]];
  else if (side) capPts = [[8.6, 4.4], [6.6, 1.2], [2, -0.9], [-3.6, -0.9], [-8.8, 1.6], [-11.9, 7], [-12.6, 14], [-12.4, 22], [-8, 21], [-3.4, 16], [-1.6, 10.5], [2.2, 6.6], [6, 5.4]];
  else capPts = [[-11.0, 16], [-11.2, 7.4], [-9.2, 2.2], [-4.9, -0.7], [X(0) - s * 3.6 + s * 1.6, -1.0], [4.9, -0.7], [9.2, 2.2], [11.2, 7.4], [11.0, 16], [10.0, 13.6], [9.0, 9.2], [6.8, 6.3], [3.2, 4.9], [X(0), 4.55], [-3.2, 4.9], [-6.8, 6.3], [-9.0, 9.2], [-10.0, 13.6]].map(([x, y], i) => [i === 4 || i === 13 ? x : x * (x * s > 0 ? 1 - 0.12 * as : 1 + 0.03 * as) + s * (i > 8 ? 3.4 : 1.6), y]);
  const dc = smoothD(capPts, true);
  cap += `<path d="${dc}" fill="${mix(P.hairS, P.hair, 0.2)}" stroke="${INK}" stroke-width="${f(C.iw)}"/>`;
  // bundles from the parting: over the skull, over the temples, then plumb
  const px = back || side ? 0 : X(0);
  const sk = (sg, j) => {
    if (side) { const a = [[8.2, 4.4], [4, 0.2], [-2, -0.6], [-7.5, 1.6], [-10.8, 6.5]][Math.min(4, j)]; return a; }
    return null;
  };
  const bundles = [];
  if (back) {
    for (let j = 0; j < 7; j++) { const x1 = lerp(-10.5, 10.5, j / 6), pts = [[x1 * 0.15, -0.6], [x1 * 0.7, 3], [x1 * 1.02, 9]]; for (let q = 1; q <= 8; q++) { const y = lerp(12, stop, q / 8); pts.push([x1 * 1.05 + Math.sign(x1) * 0.8 * q / 8 + driftAt(j + 50, y, 200, t, dr * 0.3), y]); } bundles.push([pts, 4.2, j]); }
  } else if (side) {
    for (let j = 0; j < 4; j++) { const r0 = [8.0 - j * 0.6, 4.3 + j * 0.5], pts = [r0, [3 - j * 1.5, 0.1 + j * 0.9], [-3.5 - j * 1.2, 0.6 + j * 1.6], [-8 - j * 1.2, 4.5 + j * 2], [-10.8 - j * 0.6, 10 + j * 2]]; for (let q = 1; q <= 8; q++) { const y = lerp(15 + j * 2, figure ? 30 : stop, q / 8); pts.push([-11.8 - j * 0.8 + driftAt(j + 60, y, 200, t, dr * 0.3), y]); } bundles.push([pts, 3.6, j, true]); }
    // the lock in front of the ear, plumb, the jaw corner behind it
    if (!figure) { const pts = [[2.6, 1.0], [0.4, 4.2], [-0.6, 9]]; for (let q = 1; q <= 10; q++) { const y = lerp(11, stop, q / 10); pts.push([-0.4 + driftAt(70, y, 200, t, dr * 0.35), y]); } fr += lockSvg(pts, 3.6, 1, P, C, { seed: 71, t, sd, light, drops: false, n: 4 }); }
  } else {
    for (const sg of [-1, 1]) for (let j = 2; j >= 0; j--) {
      const pts = j === 0 ? [[px + sg * 0.3, 0.6], [X(sg * 2.6), 3.7], [X(sg * 6.4), 5.7], [X(sg * 8.9), 8.6]] : [[px + sg * 0.3, 0.1 + 0.25 * j], [X(sg * (3.2 + 1.5 * j)), 0.6 + 0.9 * j], [X(sg * (7.0 + 1.4 * j)), 3.0 + 1.6 * j], [X(sg * (9.2 + 1.3 * j)), 7.6 + 1.6 * j]];
      const xh = X(sg * (9.9 + 1.7 * j)), lean = sg * (0.5 + 0.6 * j);
      for (let q = 1; q <= 10; q++) { const y = lerp(12 + 1.6 * j, stop, q / 10), sa = y; pts.push([xh + lean * Math.min(1, q / 3) + (figure ? 0 : driftAt(sg * 3 + j + 3, sa + 30, 240, t, dr * 0.35)), y]); }
      bundles.push([pts, 3.6 - 0.15 * j, (sg + 1) * 2 + j, j === 0]);
    }
  }
  if (figure) { cap = crescent(dc, back ? mix(P.hair, P.hairS, 0.35) : P.hair, P.hairS, sd[0] * 3, 0) + inkP(dc, C.ow); for (let i = 0; i < 4; i++) for (const sg of [-1, 1]) cap += lineP(`M${f(px + sg * 0.5)},${f(back ? 0.6 + i * 2 : 0.3)} Q${f(px + sg * (3 + i * 1.6))},${f(back ? 4 + 2 * i : 1 + i)} ${f(back ? sg * (6 + 1.4 * i) : X(sg * (6 + 1.5 * i)))},${f(back ? 15 + i : 7 + 2.6 * i)}`, P.strand, C.iw * 0.9, `opacity="0.9"`); bundles.length = 0; }
  bundles.forEach(([pts, w0, i, front]) => { const sv = lockSvg(pts, w0, 1, P, C, { seed: i + 1, t, sd, light, drops: !figure && !back ? false : false, n: 4, wob: 0.25, fan: -0.35 }); if (front && !back && !side) fr += sv; else cap += sv; });
  if (G) cap += rimOn(dc, P.moon ?? "#bfe0ff", 0, -1, 0.7);
  else if (P.moon) cap += rimOn(dc, P.moon, -Z.sh, -0.5, 0.7);
  if (!side) cap += lineP(`M${f(px)},${f(back ? -0.8 : -0.6)} L${f(px)},${f(back ? 3.2 : 4.4)}`, mix(P.skin, P.skinS, 0.3), 0.5);
  // close views: wet forks off the face locks, each ending in a drop
  if (!figure && !back) {
    const fx = side ? [[-0.4, 1]] : [[X(-10.6), -1], [X(10.6), 1], [X(-13), -1], [X(13), 1]];
    fx.forEach(([x0, out2], i) => { for (let q = 0; q < 2; q++) {
      const fy = 26 + q * 13 + 7 * hash(i * 3 + q), len = 3 + 3 * hash(i + q * 7), p = [x0 + driftAt(i, fy, 200, t, dr * 0.3) * 0.5, fy], tip = [p[0] + out2 * 2.4, p[1] + len];
      const d = `M${f(p[0])},${f(p[1] - 3)} Q${f(p[0] + out2 * 1.8)},${f(p[1] + len * 0.3)} ${f(tip[0])},${f(tip[1])}`;
      fr += `<path d="${tube([[p[0], p[1] - 3], [p[0] + out2 * 1.5, p[1] + len * 0.35], tip], [0.32, 0.22, 0.04], { cap: 0.3 })}" fill="${P.hair}" stroke="${INK}" stroke-width="${f(C.iw * 0.8)}"/>`; void d;
      const ph = frac(t / (1.3 + 0.7 * hash(i + q)) + hash(i * 5 + q));
      fr += dropSvg(tip[0], tip[1] + 0.5 + (ph > 0.7 ? ((ph - 0.7) / 0.3) ** 2 * 10 : 0), 0.42 * (ph < 0.7 ? 0.6 + 0.4 * ph / 0.7 : 0.9), P, C, ph > 0.7 ? (ph - 0.7) / 0.3 : 0);
    } });
  }
  return { back: bk, cap, front: fr };
}
// one head in skull-top coords: { back (hair behind), face (skin + features + cap), front (near locks) }
function bbHeadParts(e, P, C, o) {
  const yaw = o.yaw ?? 0, ay = Math.abs(yaw), hr = bbHeadHair(P, C, o);
  let face;
  if (ay >= 118) face = "";
  else if (ay > 62) { const m = yaw < 0 ? -1 : 1; const z0 = Z.sh; Z.sh = z0 * m; face = `<g transform="scale(${m},1)">${bbFaceSide(e, P, C, o)}${hr.cap}</g>`; Z.sh = z0; return { back: `<g transform="scale(${m},1)">${hr.back}</g>`, face, front: `<g transform="scale(${m},1)">${hr.front}</g>` }; }
  else face = bbFaceFront(e, P, C, o);
  return { back: hr.back, face: face + hr.cap, front: hr.front };
}
// the face state from st: wail, eyeOpen, look, lookY, lowerUp, tear, glow (irisGlow / 0.22)
const bbFaceState = (S) => { const K = typeof S.expr === "string" ? BANSHEE_KEYS[S.expr] ?? {} : S.expr ?? {}; const g = (k, d) => S[k] ?? K[k] ?? d; return { wail: clamp(g("wail", 0)), eyeOpen: g("eyeOpen", 0.8), look: g("look", 0), lookY: g("lookY", 0), lowerUp: g("lowerUp", 0), tear: S.tear, glow: S.irisGlow != null ? S.irisGlow / 0.22 : 1 }; };
// the neck (attachedNeck: drawn first, the head over it), two tendon lines in the shade tone (they stand out in the wail), the ring brooch
function bbNeck(base, hc, rot, jawOff, P, C, o) {
  const head = { x: hc[0] + Math.cos(rot * D2R) * jawOff, y: hc[1] + Math.sin(rot * D2R) * jawOff };
  let s = attachedNeck({ base: { x: base[0], y: base[1] }, head, rot, scale: 1, jaw: o.jaw ?? 8.4, wTop: 3.25, wBot: 3.6, skin: P.skin, skinS: P.skinS, lw: C.ow, owner: o.owner, headH: 30, headW: 20.5, k: o.k, view: o.view, hidden: !!o.hidden });
  const np = neckPoints({ base: { x: base[0], y: base[1] }, head, rot, scale: 1, jaw: o.jaw ?? 8.4 }), dx = np.tx - np.bx, dy = np.ty - np.by, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, tw = 0.35 + 0.25 * (o.wail ?? 0);
  if (!P.far) {
    const at = (u, side) => [np.bx + dx * u + nx * side, np.by + dy * u + ny * side], sh2 = Z.sh;
    s += fillP(`M${pt(at(0, sh2 * 3.6))} Q${pt(at(0.5, sh2 * 2.6))} ${pt(at(1, sh2 * 3.25))} L${pt(at(1, sh2 * 1.4))} Q${pt(at(0.5, sh2 * 1.2))} ${pt(at(0.12, sh2 * 1.1))} Z`, P.skinS, `opacity="0.8"`);
    for (const sg of [-1, 1]) s += lineP(`M${pt(at(1.05, sg * 2.7))} Q${pt(at(0.45, sg * 1.9))} ${pt(at(0.06, sg * 0.55))}`, P.skinS, tw * 1.25, `opacity="0.95"`);
    s += fillP(`M${pt(at(0.02, -1.0))} Q${pt(at(0.16, 0))} ${pt(at(0.02, 1.0))} Z`, P.skinS);
  }
  return s;
}
function bbBrooch(x, y, P, C, sc = 1) {
  // a tarnished silver ring brooch 4.5 across with a pin 7 long; one spiral cut into each end of the ring (the comb's spiral)
  let s = `<g transform="translate(${f(x)},${f(y)}) scale(${f(sc)})">`;
  s += lineP(`M-3.3,-2.6 L3.6,1.8`, INK, 0.75) + lineP(`M-3.3,-2.6 L3.6,1.8`, P.broochS, 0.45);
  s += `<path d="M-1.2,1.95 A2.25,2.25 0 1 1 1.2,1.95" fill="none" stroke="${INK}" stroke-width="1.25" stroke-linecap="round"/><path d="M-1.2,1.95 A2.25,2.25 0 1 1 1.2,1.95" fill="none" stroke="${P.brooch}" stroke-width="0.75" stroke-linecap="round"/>`;
  s += `<path d="M-1.6,1.3 A1.9,1.9 0 0 1 -1.9,-0.4" fill="none" stroke="${P.broochS}" stroke-width="0.25"/>`;
  for (const sg of [-1, 1]) s += circ(sg * 1.35, 2.05, 0.62, P.brooch, `stroke="${INK}" stroke-width="0.22"`) + lineP(`M${f(sg * 1.35)},2.05 m0.22,0 a0.22,0.22 0 1 1 -0.3,0.18`, P.broochS, 0.12);
  s += circ(-0.9, -1.75, 0.32, P.glint);
  return s + `</g>`;
}

// ================================================================== bansheeHead(st): the head alone with its neck, collar and brooch (close shots, sheets). Origin = head centre.
export function bansheeHead(st = {}) {
  const S = { ...st }, k = S.k ?? 12, C = bbC(k), light = S.light ?? "S", P = bansheePal(light, S), yaw = S.yaw ?? viewYaw(S.view ?? "front"), tilt = S.headTilt ?? S.tilt ?? 0, t = S.t ?? 0;
  setLight(light, S.key ?? -1, !!S.flip);
  const e = bbFaceState(S), hp = bbHeadParts(e, P, C, { yaw, t, len: S.hairLen ?? 62, drift: S.hairDrift ?? 1, warmRim: S.warmRim, moonRim: S.moonRim ?? 1 });
  const ay = Math.abs(yaw), sgn = yaw < 0 ? -1 : 1, jaw = ay > 62 && ay < 118 ? -4.5 * sgn : ay < 62 ? -2.2 * Math.sin(yaw * D2R) : 0;
  let s = "";
  // the cloak's shoulders and the wet hood roll round the neck's base, under the hair; the collar point is 1 below the chin at wail 1 (27 below the centre)
  const col = [ay > 62 && ay < 118 ? -3 * sgn : 0, 27];
  if (S.body !== false) {
    const yoke = smoothD([[-24, 52], [-22.5, 38], [-15, 31.5], [-6.5, 27.5], [0, 27], [6.5, 27.5], [15, 31.5], [22.5, 38], [24, 52]].map(([x, y]) => [x * (1 - 0.25 * Math.abs(Math.sin(yaw * D2R))) + col[0], y]), true);
    s += crescent(yoke, P.cloak, P.cloakS, Z.sh * 5, 0) + inkP(yoke, C.ow);
    s += `<path d="M${f(col[0] - 9)},31 Q${f(col[0])},${f(24.5)} ${f(col[0] + 9)},31" fill="none" stroke="${INK}" stroke-width="${f(4.4 + C.iw * 2)}" stroke-linecap="round"/><path d="M${f(col[0] - 9)},31 Q${f(col[0])},${f(24.5)} ${f(col[0] + 9)},31" fill="none" stroke="${P.soak}" stroke-width="4.4" stroke-linecap="round"/>`;
    for (let i = 0; i < 5; i++) s += lineP(`M${f(col[0] + (i - 2) * 4.2)},31 L${f(col[0] + (i - 2) * 6.5)},52`, P.cloakS, C.iw * 0.8, `opacity="0.8"`);
  }
  const hc = [0, 0];
  s += hp.back.length ? `<g transform="rotate(${f(tilt)}) translate(0,-15)">${hp.back}</g>` : "";
  s += bbNeck([col[0], col[1] + 1.5], hc, tilt, jaw, P, C, { owner: S.owner ?? "banshee.head", k, view: ay > 62 && ay < 118 ? "side" : ay >= 118 ? "back" : "front", wail: e.wail, jaw: 8.6 + 2 * e.wail * 0 });
  if (S.body !== false && ay < 118) s += bbBrooch(col[0], col[1] + 2.2, P, C, 1);
  let warm = "";
  if (P.hairL && !P.far && ay < 118) { const PW = { ...P, hair: P.hairL, hairS: mix(P.hairL, P.hairS, 0.55), hl: "#fff6e4" }, wf = bbHeadParts(e, PW, C, { yaw, t, len: S.hairLen ?? 62, drift: S.hairDrift ?? 1, noBack: true }).front, id = uid("bw"), w = e.wail; warm = `<clipPath id="${id}"><path d="M-60,${f(25 + 5 * w)} Q-20,${f(22 + 5 * w)} 0,${f(24 + 5 * w)} Q20,${f(26 + 5 * w)} 60,${f(23 + 5 * w)} L60,200 L-60,200 Z"/></clipPath><g clip-path="url(#${id})">${wf}</g>`; }
  s += `<g transform="rotate(${f(tilt)}) translate(0,-15)">${hp.face}${hp.front}${warm}</g>`;
  return { svg: `<g class="banshee-head" transform="translate(${f(S.x ?? 0)},${f(S.y ?? 0)}) scale(${f(S.flip ? -k : k)},${f(k)})">${s}</g>`, A: { head: { x: S.x ?? 0, y: S.y ?? 0 } } };
}

// ================================================================== bansheeGlass(st): her face pressed to the window glass seen from inside (frame 0; shots 1, 2, 30-37)
// Origin = the face centre (screen px x, y), k px per cm. st.pane = { x0, y0, x1, y1 } screen px of the whole aperture (the spread locks reach for its
// edges and corners; default from st.win = room().window). press 0-1, fog 0-1, hairSpread 0-1, recede 0-1 (scale 1 -> 0.72 at 1), glassLight 0-1, headTilt deg.
// Draw it inside the window's aperture clip, between r.outside and r.back (the set's glass, gloss and sash go over her).
export function bansheeGlass(st = {}) {
  const S = { ...st }, rec = clamp(S.recede ?? 0), k0 = S.k ?? 15.9, k = k0 * (1 - 0.28 * rec), C = bbC(k), light = S.light ?? "G", t = S.t ?? 0;
  const P = bansheePal(light, { glassLight: (S.glassLight ?? 1) * (1 - clamp(rec / 0.6)) });
  setLight(light, S.key ?? -1, false);
  const tilt = S.headTilt ?? 0, e = bbFaceState(S), w = e.wail, press = clamp(S.press ?? 0) * (1 - rec), spread = clamp(S.hairSpread ?? 0), fog = clamp(S.fog ?? 0);
  const win = S.win, ap = S.pane ?? (win ? (() => { const A = win.aperture ?? win.glass; return { x0: Math.min(...A.map((p) => p.x)), x1: Math.max(...A.map((p) => p.x)), y0: Math.min(...A.map((p) => p.y)), y1: Math.max(...A.map((p) => p.y)) }; })() : { x0: (S.x ?? 0) - 30 * k, x1: (S.x ?? 0) + 30 * k, y0: (S.y ?? 0) - 40 * k, y1: (S.y ?? 0) + 30 * k });
  const L = (px, py) => { const x = (px - (S.x ?? 0)) / k, y = (py - (S.y ?? 0)) / k, c = Math.cos(-tilt * D2R), s = Math.sin(-tilt * D2R); return [x * c - y * s, x * s + y * c + 15]; };   // screen px -> skull-top coords
  const hp = bbHeadParts(e, P, C, { yaw: 0, t, len: L(0, ap.y1 + 40)[1], drift: S.hairDrift ?? 1, moonRim: S.moonRim ?? 1 });
  let s = "";
  // behind: the night shows; her hair falls behind the head; the cloak's shoulders far below and behind the pane
  s += hp.back;
  // the neck to below the pane (her body is bent: the collar is far below, out of the pane)
  const bot = L(S.x ?? 0, ap.y1 + 60)[1];
  s += `<path d="M-26,${f(bot)} L-20,40 Q-8,33 0,33 Q8,33 20,40 L26,${f(bot)} Z" fill="${P.cloakS}" stroke="${INK}" stroke-width="${f(C.ow)}"/>`;
  s += bbNeck([0, 47], [0, 15], 0, 0, P, C, { owner: S.owner ?? "banshee.glass", k, view: "front", wail: w, hidden: true });
  // the spread: locks flat on the pane creeping out to its edges and corners, branching once or twice like frost or roots
  const tgt = [[ap.x0, ap.y0], [ap.x1, ap.y0], [ap.x0, lerp(ap.y0, ap.y1, 0.45)], [ap.x1, lerp(ap.y0, ap.y1, 0.42)], [ap.x0, ap.y1], [ap.x1, ap.y1]].map(([x, y]) => L(x, y));
  const roots = [[-4.6, 0.6], [4.6, 0.6], [-9.9, 6.6], [9.9, 6.6], [-10.6, 15.5], [10.6, 15.5]];
  const sp = [];
  const reach = clamp(spread / 0.6), extra = clamp((spread - 0.6) / 0.4);
  if (spread > 0.01) roots.forEach((r, i) => {
    const T = tgt[i], sg = i % 2 ? 1 : -1, D = len2(sub2(T, r)), Ls = D * (0.25 + 0.8 * reach), M = i < 2 ? [r[0] + sg * 13, r[1] - 3] : i < 4 ? [r[0] + sg * 10, r[1] + 4] : [r[0] + sg * 5, r[1] + 14];
    const bez = (q) => [lerp(lerp(r[0], M[0], q), lerp(M[0], T[0], q), q), lerp(lerp(r[1], M[1], q), lerp(M[1], T[1], q), q)], qEnd = clamp(Ls / D * 0.98 + 0.02);
    const path = []; for (let j = 0; j <= 14; j++) { const q = qEnd * j / 14, p = bez(q), nd = driftAt(i + 20, q * D, D, t, (S.hairDrift ?? 1) * 0.12); path.push([p[0] + nd * 0.3, p[1] + nd * 0.2]); }
    const u = nrm2(sub2(path[path.length - 1], path[path.length - 2]));
    sp.push(lockSvg(path, 3.8, 1.2, P, C, { seed: 40 + i, t, sd: [Z.sh, 0], tips: 3, dropK: 0.8, fallCm: 0, n: 5, fan: 0.22, wob: 0.45, light: path[0][1] > 15 ? P.hairL : null }));
    // branches at 45 % and 70 % of the way
    [[0.45, 0.42, 1], [0.7, 0.34, -1]].forEach(([at, lf, sg], j) => {
      if (reach < at + 0.05) return;
      const [p, tv] = atLen(path, plen(path), plen(path)[path.length - 1] * at), q = nrm2(tv), ang = sg * 0.55 * (i % 2 ? 1 : -1), dir = [q[0] * Math.cos(ang) - q[1] * Math.sin(ang), q[0] * Math.sin(ang) + q[1] * Math.cos(ang)], Lb = Ls * lf * (0.6 + 0.4 * extra + 0.4 * reach) * 0.7;
      const bp = []; for (let m = 0; m <= 5; m++) bp.push([p[0] + dir[0] * Lb * m / 5, p[1] + dir[1] * Lb * m / 5 + 0.0]);
      sp.push(lockSvg(bp, 2.0, 0.8, P, C, { seed: 60 + i * 3 + j, t, sd: [Z.sh, 0], tips: 2, dropK: 0.7, fallCm: 0, n: 3, fan: 0.15, wob: 0.4 }));
    });
  });
  s += sp.join("");
  // the face, pressed: pale flattened patches (skin lightened 18 %, crisp, no outline), a 1-wide fog ring round each
  s += hp.face;
  if (press > 0.01) {
    const pale = mix(P.skin, "#ffffff", 0.18), ring = (cx, cy, rx, ry) => `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx + 0.5)}" ry="${f(ry + 0.5)}" fill="none" stroke="${P.fog}" stroke-width="1" opacity="${f(0.35 * press)}"/>` + `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="${pale}" opacity="${f(press)}"/>`;
    s += ring(0, 6.2, 3.5 * press, 1.75 * press) + ring(0, 19.3, 1.3 * press, 0.75 * press);
    const ls = tilt < 0 ? -1 : 1; s += ring(ls * 7.4, 15.8, 2 * press, 1.5 * press);
    if (w < 0.15) s += `<ellipse cx="0" cy="23.7" rx="${f(4.9 * press)}" ry="${f(0.95 * press)}" fill="${mix(P.lips, P.skin, 0.45)}" opacity="${f(0.8 * press * (1 - w / 0.15))}"/>`;
  }
  s += hp.front;
  // the fire reaches the hanging locks from below: the same locks again in the hair's light tone, below the mouth
  if (P.hairL && (S.glassLight ?? 1) * (1 - clamp(rec / 0.6)) > 0.05) {
    const PW = { ...P, hair: P.hairL, hairS: mix(P.hairL, P.hairS, 0.55), hl: "#fff6e4" }, wf = bbHeadHair(PW, C, { yaw: 0, t, len: L(0, ap.y1 + 40)[1], drift: S.hairDrift ?? 1, noBack: true }).front, id = uid("bw");
    s += `<clipPath id="${id}"><path d="M-60,${f(24 + 5 * w)} Q-20,${f(21 + 5 * w)} 0,${f(23 + 5 * w)} Q20,${f(25 + 5 * w)} 60,${f(22 + 5 * w)} L60,200 L-60,200 Z"/></clipPath><g clip-path="url(#${id})">${wf}</g>`;
  }
  // fog: a flat #dfe9f5 ring round the mouth at 35 %, crisp scalloped edge; never over the eyes or the open dark of the mouth
  if (fog > 0.01) {
    const cy = 23.3 + 5.5 * w, rx = lerp(5, 8, w) * (0.7 + 0.3 * fog), ry = lerp(7, 11, w) * (0.7 + 0.3 * fog), N = 22, pts = [];
    for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, rr = 1 + 0.07 * Math.sin(i * 2.3 + t * 0.6) + (i % 2 ? 0.05 : -0.03); pts.push([Math.cos(a) * rx * rr, cy + Math.sin(a) * ry * rr]); }
    const top = Math.max(15.2, cy - ry);
    const ringD = smoothD(pts.map(([x, y]) => [x, Math.max(top, y)]), true), mw = w < 0.15 ? lerp(9, 6, w / 0.15) : w < 0.5 ? lerp(6, 8, (w - 0.15) / 0.35) : lerp(8, 7, (w - 0.5) / 0.5), yt = 23.25 - 1.6 * w, yb = yt + 13 * w;
    const hole = w > 0.03 ? `M${f(-mw / 2 - 0.6)},${f(yt - 0.4)} L${f(mw / 2 + 0.6)},${f(yt - 0.4)} L${f(mw / 2 * 0.9)},${f(yb + 0.6)} L${f(-mw / 2 * 0.9)},${f(yb + 0.6)} Z` : "";
    s += `<path d="${ringD} ${hole}" fill="${P.fog}" fill-rule="evenodd" opacity="${f(0.35 * fog)}"/>`;
  }
  return { svg: `<g class="banshee-glass" transform="translate(${f(S.x ?? 0)},${f(S.y ?? 0)}) scale(${f(k)}) rotate(${f(tilt)}) translate(0,-15)">${s}</g>`, A: { head: { x: S.x ?? 0, y: S.y ?? 0 }, k } };
}

// ================================================================== hands: one silhouette, a broad palm 10 x 11, a thumb lobe 9 x 2.6 on the side, three lobes 16 / 17 / 15
// (3.2 -> 2.4 wide, touching for their first third, one soft bend at 45 %), long cracked square grey nails. A 3D hand (x across, y along the
// fingers = -y, z out of the back) turned to the camera and drawn flat: no knuckles, veins or creases.
const BB_HAND = {   // lobes [spread deg, flex at the root, flex at the bend] x3 (first lobe = the thumb side); thumb [angle out, flex, flex]; turn { yaw, pitch, roll }
  BH1: { l: [[5, 0, 0], [0, 0, 0], [-5, 0, 0]], th: [38, 0, 5], turn: { yaw: 180 }, pads: true },
  BH2: { l: [[3, 72, 18], [0, 74, 18], [-3, 72, 18]], th: [48, 30, 40], turn: { yaw: 180, pitch: -62 } },
  BH3: { l: [[4, 0, 6], [0, 0, 8], [-4, 0, 6]], th: [34, 0, 5], turn: { yaw: 0, pitch: 0 } },
  BH4: { l: [[6, 16, 26], [0, 16, 26], [-6, 16, 26]], th: [50, 8, 10], turn: { yaw: 180, pitch: 50 } },
  BH5: { l: [[2, 85, 105], [0, 88, 108], [-2, 85, 105]], th: [10, 38, 30], turn: { yaw: 160, pitch: 10 }, fist: true },
  BH6: { l: [[3, 38, 62], [0, 42, 66], [-3, 40, 62]], th: [22, 18, 14], turn: { yaw: 165 } },
  BH7: { l: [[4, 14, 30], [0, 14, 32], [-4, 14, 30]], th: [28, 6, 10], turn: { yaw: 0 } },
  BH8: { l: [[2, 48, 70], [0, 88, 108], [-2, 86, 106]], th: [12, 40, 28], turn: { yaw: 20 } },
  BH9: { l: [[1.5, 8, 18], [0, 8, 20], [-1.5, 8, 18]], th: [16, 8, 10], turn: { yaw: 30 } },
};
const rotAx = (v, a, deg) => { const th = deg * D2R, c = Math.cos(th), s = Math.sin(th), d = v3.dot(a, v), cr = v3.cross(a, v); return [v[0] * c + cr[0] * s + a[0] * d * (1 - c), v[1] * c + cr[1] * s + a[1] * d * (1 - c), v[2] * c + cr[2] * s + a[2] * d * (1 - c)]; };
const handXf = (tn) => { const ry = (tn.yaw ?? 0) * D2R, rx = (tn.pitch ?? 0) * D2R, rz = (tn.roll ?? 0) * D2R; return (p) => { let [x, y, z] = p; const x1 = x * Math.cos(ry) + z * Math.sin(ry), z1 = -x * Math.sin(ry) + z * Math.cos(ry); const y2 = y * Math.cos(rx) - z1 * Math.sin(rx), z2 = y * Math.sin(rx) + z1 * Math.cos(rx); return [x1 * Math.cos(rz) - y2 * Math.sin(rz), x1 * Math.sin(rz) + y2 * Math.cos(rz), z2]; }; };
const lerpPose = (A, B, u) => ({ l: A.l.map((r, i) => r.map((v, j) => lerp(v, B.l[i][j], u))), th: A.th.map((v, j) => lerp(v, B.th[j], u)), turn: { yaw: lerp(A.turn.yaw ?? 0, B.turn.yaw ?? 0, u), pitch: lerp(A.turn.pitch ?? 0, B.turn.pitch ?? 0, u), roll: lerp(A.turn.roll ?? 0, B.turn.roll ?? 0, u) }, pads: u < 0.5 ? A.pads : B.pads, fist: u > 0.5 ? B.fist : A.fist });
// the hand in cm, wrist at the origin, fingers up (-y) before o.turn. o: pose, ts (thumb side on screen before turning: -1 left, +1 right), curl [3] 0-1 extra flex,
// lift [3] cm (BH3 feeling), arch 0-1 (BH1 lobes arch so the nails ride the glass), snap 0-1 (BH4 -> BH5 in 3 frames), turn override, P, C, comb (a silverComb o) in BH5/BH6,
// fore (cm of bare forearm drawn back from the wrist, with the torn sleeve strips at its end when o.sleeve), rose (thin-edge rim against the moon), press (pads)
function bbHandSvg(o, P, C) {
  let pose = BB_HAND[o.pose ?? "BH9"] ?? BB_HAND.BH9;
  if (o.snap != null && o.snap > 0) pose = lerpPose(BB_HAND.BH4, BB_HAND.BH5, clamp(o.snap));
  if (o.arch) pose = { ...pose, l: pose.l.map(([a, b, c]) => [a, b + 22 * o.arch, c + 26 * o.arch]) };
  if (o.curl) pose = { ...pose, l: pose.l.map(([a, b, c], i) => [a, b + 60 * (o.curl[i] ?? 0), c + 70 * (o.curl[i] ?? 0)]) };
  if (o.lift) pose = { ...pose, l: pose.l.map(([a, b, c], i) => [a, b - 18 * (o.lift[i] ?? 0), c + 4 * (o.lift[i] ?? 0)]) };
  const tn = { ...pose.turn, ...(o.turn ?? {}) }, X = handXf(tn), ts = o.ts ?? -1, sd = o.sd ?? [Z.sh, 0];
  const pr = (p) => { const q = X(p); return [q[0], q[1], q[2]]; };
  const parts = [];   // { d, z, kind, ... }
  // palm outline (z = 0) and the back normal
  const palm3 = [[-2.5, 0.6], [-4.4, -2.5], [-5.0, -6], [-4.9, -10.2], [-3.8, -11.4], [0, -11.7], [3.8, -11.4], [4.9, -10.2], [5.0, -6], [4.4, -2.5], [2.5, 0.6], [0, 1.2]].map(([x, y]) => pr([x, y, 0]));
  const bn = pr([0, 0, 1]), backVis = bn[2] > 0, pz = pr([0, -6, 0])[2];
  const palmD = smoothD(palm3.map((p) => [p[0], p[1]]), true);
  const L = [16, 17, 15], xs = [3.25 * ts, 0, -3.25 * ts], ry = [-10.3, -10.9, -10.1];
  const lobes = pose.l.map(([sp, a1, a2], i) => {
    const th = sp * ts * D2R * (i === 1 ? 0 : 1), d0 = [Math.sin(th), -Math.cos(th), 0], ax = [Math.cos(th), Math.sin(th), 0];
    const R0 = [xs[i], ry[i], 0], d1 = rotAx(d0, ax, a1), d2 = rotAx(d0, ax, a1 + a2), n2 = rotAx([0, 0, 1], ax, a1 + a2);
    const P1 = v3.add(R0, v3.mul(d1, L[i] * 0.45)), P2 = v3.add(P1, v3.mul(d2, L[i] * 0.55));
    return { i, R0, P1, P2, d2, n2, a1, a2, s: [pr(R0), pr(P1), pr(P2)], nd: pr(v3.add(P2, d2)), nb: pr(v3.add(P2, n2)) };
  });
  // the thumb: rooted on the SIDE of the palm 3 from the wrist
  const [ta, tf1, tf2] = pose.th, tth = ta * D2R, td0 = [ts * Math.sin(tth), -Math.cos(tth), 0], tax = [Math.cos(tth), ts * Math.sin(tth), 0];
  const T0 = [ts * 4.4, -3.2, -0.6], T1 = v3.add(T0, v3.mul(rotAx(td0, tax, tf1), 4.1)), td2 = rotAx(td0, tax, tf1 + tf2), T2 = v3.add(T1, v3.mul(td2, 4.9)), tn2 = rotAx([0, 0, 1], tax, tf1 + tf2);
  const thumb = { s: [pr(T0), pr(T1), pr(T2)], d2: td2, n2: tn2, P2: T2 };
  const W3 = [1.6, 1.45, 1.2], TW = [1.3, 1.25, 1.0];
  const tubeOf = (sg, W) => tube(sg.map((p) => [p[0], p[1]]), W, { cap: 0.85 });
  // flat parts merge with the palm into one silhouette (ink first, then fills); bent parts get their own outline in depth order
  const flat = [], sep = [];
  lobes.forEach((lb) => { if (lb.a1 < 35 && lb.a1 + lb.a2 < 75) flat.push(tubeOf(lb.s, W3)); else { if (lb.a1 < 35) flat.push(tubeOf(lb.s.slice(0, 2), W3.slice(0, 2))); sep.push({ d: lb.a1 < 35 ? tubeOf(lb.s.slice(1), W3.slice(1)) : tubeOf(lb.s, W3), z: (lb.s[1][2] + lb.s[2][2]) / 2, lb }); } });
  const thumbFlat = tf1 < 30 && tf1 + tf2 < 60;
  if (thumbFlat) flat.push(tubeOf(thumb.s, TW)); else sep.push({ d: tubeOf(thumb.s, TW), z: (thumb.s[1][2] + thumb.s[2][2]) / 2 + 0.6, thumb: true });
  const skin = P.skin, skinS = P.skinS, ink = (d, w2) => `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${f(w2)}" stroke-linejoin="round"/>`;
  const shadeOf = (d, k2 = 1) => crescent(d, skin, skinS, sd[0] * 1.1 * k2, sd[1] * 1.1 * k2);
  let s = "";
  // the forearm (bare, long) back from the wrist, the torn wet sleeve strips at its end
  if (o.fore) {
    const fa = pr([0, o.fore, 0]), fw = [pr([0, 0.2, 0]), pr([0, o.fore * 0.5, 0]), fa];
    const fd = tube(fw.map((p) => [p[0], p[1]]), [2.55, 2.75, 2.95], { cap: 0.3 });
    s += ink(fd, C.ow * 2) + crescent(fd, skin, skinS, sd[0] * 1.4, sd[1] * 1.4);
    s += lineP(`M${pt(mid2(fw[0], fw[1], 0.2))} Q${pt([fw[1][0] - 0.6 * sd[0], fw[1][1]])} ${pt(mid2(fw[1], fw[2], 0.7))}`, P.hl, 0.3, `opacity="0.85"`);
    if (o.sleeve) for (let j = 0; j < 4; j++) { const u = (j - 1.5) / 1.5, base = [fa[0] + u * 2.6, fa[1] - 0.4], ln = 4 + 4 * hash(j + 9); const tip = [base[0] + (o.stripDir?.[0] ?? 0) * ln + u * 0.6, base[1] + (o.stripDir?.[1] ?? 1) * ln]; s += `<path d="M${f(base[0] - 0.9)},${f(base[1])} L${f(tip[0])},${f(tip[1])} L${f(base[0] + 0.9)},${f(base[1])} Z" fill="${P.gown}" stroke="${INK}" stroke-width="${f(C.iw)}" stroke-linejoin="round"/>` + dropSvg(tip[0], tip[1] + 0.5, 0.35, P, C); }
  }
  const behind = sep.filter((q) => q.z < pz - 0.2).sort((a, b) => a.z - b.z), front = sep.filter((q) => q.z >= pz - 0.2).sort((a, b) => a.z - b.z);
  const sepSvg = (q) => ink(q.d, C.ow * 2) + shadeOf(q.d, 0.8);
  // nails: a tapered cap 4.5 long (3 on the lobe, 1.5 beyond), 2.4 -> 1.6 chipped square end; each crack different; the thumb's short and split
  const nailSvg = (lb, which) => {
    const isT = which === 3, len = isT ? 2.6 : 4.5, on = isT ? 1.9 : 3, P2 = lb.P2 ?? lb.P2, d2 = lb.d2, n2 = lb.n2, side = v3.nrm(v3.cross(d2, n2));
    const lift = 0.85, base = v3.add(v3.add(P2, v3.mul(d2, -on)), v3.mul(n2, lift)), end = v3.add(v3.add(P2, v3.mul(d2, len - on)), v3.mul(n2, lift * 0.6));
    const wB = isT ? 1.0 : 1.2, wE = isT ? 0.75 : 0.8, vis = (pr(v3.add(P2, n2))[2] - pr(P2)[2]) > 0;
    const q = [v3.add(base, v3.mul(side, wB)), v3.add(end, v3.mul(side, wE)), v3.add(end, v3.mul(side, -wE)), v3.add(base, v3.mul(side, -wB))].map(pr);
    if (which === 2) q.splice(2, 0, pr(v3.add(v3.add(end, v3.mul(d2, -0.7)), v3.mul(side, -wE * 0.1))));   // the third lobe: a missing corner
    const dq = `M${pt(q[0])} Q${pt(mid2(q[0], q[1], 0.5).map((v, j) => v + (j === 0 ? 0 : 0)))} ${pt(q[1])} ${q.slice(2).map((p) => "L" + pt(p)).join(" ")} Z`;
    if (!vis) { const tq = [pr(v3.add(P2, v3.mul(side, wE))), q[1], q[q.length - 2], pr(v3.add(P2, v3.mul(side, -wE)))]; return `<path d="M${tq.map(pt).join(" L")} Z" fill="${mix(P.nail, INK, 0.25)}" stroke="${INK}" stroke-width="${f(C.iw * 0.8)}" stroke-linejoin="round"/>`; }
    let n = `<path d="${dq}" fill="${P.nail}" stroke="${INK}" stroke-width="${f(C.iw * 0.9)}" stroke-linejoin="round"/>`;
    const e0 = mid2(q[1], q[q.length - 2], 0.5), bm = mid2(q[0], q[q.length - 1], 0.5);
    n += lineP(`M${pt(q[1])} L${pt(q[q.length - 2])}`, P.chip, Math.max(0.3, C.iw * 0.9));   // the paler chipped edge
    n += lineP(`M${pt(mid2(q[0], q[1], 0.25))} L${pt(mid2(q[0], q[1], 0.8))}`, mix(P.nail, "#ffffff", 0.35), Math.max(0.2, C.iw * 0.6), `opacity="0.8"`);
    if (which === 0) n += lineP(`M${pt(mid2(bm, e0, 0.25))} L${pt(mid2(bm, e0, 0.95))}`, P.crack, 0.3);
    if (which === 1) n += lineP(`M${pt(mid2(q[0], q[1], 0.45))} L${pt(mid2(q[3], q[2], 0.85))}`, P.crack, 0.3);
    if (which === 2) n += lineP(`M${pt(mid2(q[3] ?? q[2], q[4] ?? q[3], 0.3))} L${pt(mid2(bm, e0, 0.6))}`, P.crack, 0.25);
    if (which === 3) n += lineP(`M${pt(e0)} L${pt(mid2(bm, e0, 0.35))}`, P.crack, 0.3);
    if (P.nailL && o.fireNails) n += lineP(`M${pt(q[0])} L${pt(q[1])}`, P.nailL, 0.35);
    return n;
  };
  const nails = [...lobes.map((lb, i) => ({ lb, i, z: lb.s[2][2] })), { lb: thumb, i: 3, z: thumb.s[2][2] }];
  // draw: behind parts, the merged palm silhouette, the comb (in the fist, between palm and lobes), the front parts, nails
  behind.forEach((q) => { s += sepSvg(q); });
  nails.filter((n) => behind.some((q) => q.lb === n.lb || (q.thumb && n.i === 3))).forEach((n) => { s += nailSvg(n.lb, n.i); });
  const all = [palmD, ...flat];
  s += all.map((d) => ink(d, C.ow * 2)).join("") + all.map((d) => fillP(d, skin)).join("");
  const sil = uid("bh");
  s += `<clipPath id="${sil}">${all.map((d) => `<path d="${d}"/>`).join("")}</clipPath><g clip-path="url(#${sil})">${all.map((d) => `<path d="${d}" fill="${skinS}" transform="translate(${f(sd[0] * 1.6)},${f(sd[1] * 1.6)})"/>`).join("")}${all.map((d) => `<path d="${d}" fill="${skin}" transform="translate(${f(-sd[0] * 0.4)},${f(-sd[1] * 0.4)})"/>`).join("")}</g>`;
  // the lobes lie side by side and touch for their first third: one fine line between them there
  lobes.slice(0, 2).forEach((lb, i) => { const nb2 = lobes[i + 1]; if (lb.a1 < 35 && nb2.a1 < 35) { const a = mid2(lb.s[0], nb2.s[0]), b = mid2(lb.s[1], nb2.s[1], 0.5), c = mid2(a, b, 0.75); s += inkP(`M${pt(mid2(a, b, 0.05))} L${pt(c)}`, C.iw * 0.8); } });
  if (backVis && !o.noWet) s += lineP(`M${pt(pr([-2.5 * ts, -1.5, 0.3]))} Q${pt(pr([0.4 * ts, -6, 0.3]))} ${pt(pr([1.6 * ts, -9.6, 0.3]))}`, P.hl, 0.35, `opacity="0.9"`);
  if (o.press && pose.pads) { const pale = mix(skin, "#ffffff", 0.18); s += [[0, -3.2, 3.6, 2.4], ...lobes.map((lb) => [lb.s[2][0], lb.s[2][1] + 1.2, 1.1, 1.7]), [thumb.s[2][0], thumb.s[2][1] + 0.8, 1.0, 1.4]].map(([x, y, rx, ry], j) => `<ellipse cx="${f(j ? x : pr([x, y, 0])[0])}" cy="${f(j ? y : pr([x, y, 0])[1])}" rx="${f(rx * o.press)}" ry="${f(ry * o.press)}" fill="${pale}"/><ellipse cx="${f(j ? x : pr([x, y, 0])[0])}" cy="${f(j ? y : pr([x, y, 0])[1])}" rx="${f(rx * o.press + 0.5)}" ry="${f(ry * o.press + 0.5)}" fill="none" stroke="${P.fog ?? "#dfe9f5"}" stroke-width="0.5" opacity="0.3"/>`).join(""); }
  if (o.comb) {
    if (pose.fist) { const hp = pr([ts * 4.2, -6.6, -2.2]); s += `<g transform="translate(${f(hp[0])},${f(hp[1])}) rotate(${f(o.combRot ?? 0)})">${silverComb(o.comb)}</g>`; }
    else { const c0 = pr([0, -7.2, -1.4]), ax = sub2(pr([1, -7.2, -1.4]), c0), ay = sub2(pr([0, -8.2, -1.4]), c0); s += `<g transform="matrix(${f(ax[0])},${f(ax[1])},${f(ay[0])},${f(ay[1])},${f(c0[0])},${f(c0[1])})">${silverComb(o.comb)}</g>`; }
  }
  front.forEach((q) => { s += sepSvg(q); });
  nails.forEach((n) => { if (!behind.some((q) => q.lb === n.lb || (q.thumb && n.i === 3))) s += nailSvg(n.lb, n.i); });
  // light through a thin edge: a dull rose inner rim on the lobes against the moon
  if (o.rose && P.thin) [lobes[0], lobes[2]].forEach((lb) => { s += `<g opacity="0.75">${rimOn(tubeOf(lb.s, W3), P.thin, lb.s[2][0] > 0 ? 1 : -1, 0, 0.32)}</g>`; });
  return s;
}
// bansheeHand(st): a close hand. st: x, y (screen px of the wrist), k, ang (deg the fingers point, 0 = up the screen), pose BH1-BH9, light, ts, flip,
// fore (cm of bare forearm, default 14: the wrist and >= 10 cm of forearm always show), sleeve (torn strips at the forearm's end), curl [3], lift [3], arch,
// snap 0-1, comb (silverComb options: the comb in BH5 / BH6), combRot, press 0-1 (BH1 pads), rose, turn {yaw, pitch, roll} override
export function bansheeHand(st = {}) {
  const S = { ...st }, k = S.k ?? 14, C = bbC(k), light = S.light ?? "S", P = bansheePal(light, S);
  setLight(light, S.key ?? -1, !!S.flip);
  const a = (S.ang ?? 0) * D2R, sdScreen = [Z.sh, 0], sd = [sdScreen[0] * Math.cos(-a) * (S.flip ? -1 : 1), sdScreen[0] * Math.sin(-a)];
  const svg = bbHandSvg({ ...S, fore: S.fore ?? 14, sd }, P, C);
  return { svg: `<g class="banshee-hand" transform="translate(${f(S.x ?? 0)},${f(S.y ?? 0)}) rotate(${f(S.ang ?? 0)}) scale(${f(S.flip ? -k : k)},${f(k)})">${svg}</g>`, A: { wrist: { x: S.x ?? 0, y: S.y ?? 0 } } };
}

// ================================================================== banshee(st): the whole figure. Origin = between the hidden feet (cm, up = -y), k px per cm (default 4).
function bbChain(sp, hipH, lean) {
  const a1 = sp * 60 + lean, a2 = a1 + 15, a3 = a2 + 30 + 35 * sp, cs = (a) => [Math.cos(a * D2R), Math.sin(a * D2R)];
  const hip = [0, hipH, 0], mid = [0, hipH + 30 * cs(a1)[0], 30 * cs(a1)[1]], col = [0, mid[1] + 36 * cs(a2)[0], mid[2] + 36 * cs(a2)[1]], nt = [0, col[1] + 12 * cs(a3)[0], col[2] + 12 * cs(a3)[1]];
  return { a1, a2, a3, hip, mid, col, nt, hc: [0, nt[1] + 9, nt[2] + 4] };
}
export function bansheePosture(st = {}) {
  const base = BANSHEE_STATES[st.state ?? "sheet"] ?? BANSHEE_STATES.sheet, stoop = st.stoop ?? base.stoop, crouch = st.crouch ?? base.crouch, lean = st.lean ?? base.lean ?? 0, hipH = 104 - 40 * crouch;
  let sp = stoop, K = bbChain(sp, hipH, lean);
  if (st.headLock && st.headLock.h != null) { let lo = 0, hi = 1.5; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (bbChain(m, hipH, lean).hc[1] > st.headLock.h) lo = m; else hi = m; } sp = (lo + hi) / 2; K = bbChain(sp, hipH, lean); }
  const d2 = [0, Math.cos(K.a2 * D2R), Math.sin(K.a2 * D2R)], nb = [0, Math.sin(K.a2 * D2R), -Math.cos(K.a2 * D2R)];
  const hump = v3.add(v3.add(K.col, v3.mul(nb, 12)), v3.mul(d2, 2));
  return { ...K, stoop: sp, crouch, hipH, lean, d2, nb, hump, crown: K.hc[1] + 15, face: K.hc[1] };
}
export function banshee(st = {}) {
  const S = { ...(BANSHEE_STATES[st.state ?? "sheet"] ?? {}), ...st }, k = S.k ?? 4, C = bbC(k), light = S.light ?? "S", P = bansheePal(light, S), t = S.t ?? 0, far = light === "X";
  setLight(light, S.key ?? -1, !!S.flip);
  const yaw = viewYaw(S.view ?? "front"), cy = Math.cos(yaw * D2R), yawN = ((yaw % 360) + 540) % 360 - 180, facing = Math.abs(yawN) < 90;   // yawN 0 = at the camera
  const B = bansheePosture(S), headTurn = S.headTurn ?? 0, tilt = (S.headTilt ?? 0), hyaw = yaw + headTurn;
  const scr = (p) => { const r = proj(p, yaw); return [r.x, r.y + PITCH * r.d * (p[1] < 40 ? 1 - p[1] / 40 : 0)]; };
  const dep = (p) => proj(p, yaw).d;
  const sh = Z.sh, sdv = [sh, 0];
  // ---- arms: two bones 36 / 44 (the forearm 1.22 x: the elbow sits high), hand 27; the elbow bends back (mantis)
  const shJ = (sg) => v3.add(v3.add(B.col, [sg * 16, 0, 0]), v3.add(v3.mul(B.nb, 5), v3.mul(B.d2, -2)));
  const arm = (sg) => {
    const key = sg < 0 ? "R" : "L", Sj = shJ(sg), tgt = S.W?.[key] ?? [sg * 20, Sj[1] - 77, Sj[2] + 3], pole = S.E?.[key] ?? [sg * 0.35, 0, -1];
    const r = ik3(Sj, tgt, 36, 44, pole), dirW = v3.nrm(v3.sub(r.W, r.E));
    return { key, sg, S: Sj, E: r.E, W: r.W, dirW, hand: S.hand?.[key] ?? (S.H?.[key]) ?? "BH9" };
  };
  const arms = [arm(-1), arm(1)];
  // ---- cloak rings [centre fwd, up, half across, half deep]
  const elUp = (arms[0].E[1] + arms[1].E[1]) / 2;
  const R = [[B.col[2] - 7, B.col[1] - 1, 18, 9], [lerp(0, B.col[2], 0.45) - 5, elUp, 22, 13], [-2, B.hipH, 23, 15], [-6, 50, 28, 19], [-10, 0, 35, 25]];
  const ringPts = (r, n = 20, flag = 0) => { const o = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; const p = [r[2] * Math.cos(a), r[1], r[0] + r[3] * Math.sin(a)]; const q = scr(p); q.push(flag); o.push(q); } return o; };
  const shP = (sg) => v3.add(v3.add(B.col, [sg * 18.5, -0.5, 0]), v3.mul(B.nb, 6));
  const clPts = [...R.slice(0, 4).flatMap((r) => ringPts(r)), ...ringPts(R[4], 28, 1), [...scr(shP(-1)), 0], [...scr(shP(1)), 0], [...scr(v3.add(B.hump, v3.mul(B.nb, 1))), 0]];
  const jag = (H, amp, seed, down = false) => { const o = []; for (let i = 0; i < H.length; i++) { const a = H[i], b = H[(i + 1) % H.length]; o.push([a[0], a[1]]); if (a[2] && b[2]) { const n = Math.max(3, Math.round(Math.abs(b[0] - a[0]) / (down ? 3.4 : 2.6))) | 1; for (let j = 1; j <= n; j++) { const u = (j + (hash(seed + i + j * 2.3) - 0.5) * 0.5) / (n + 1), q = hash(seed + i * 3 + j * 1.7); o.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u) + (j % 2 ? (down ? 1 : -1) * amp * (down ? 0.2 + 1.6 * q * q : 0.35 + q) : 0)]); } } } return o; };
  const cloakD = polyD(jag(hull(clPts), 5, 3));
  const capR = [R[0], [R[1][0] + 1, elUp - 3, 24, 15]];
  const capPts = [...ringPts(capR[0], 16), ...ringPts(capR[1], 22, 1), [...scr(shP(-1)), 0], [...scr(shP(1)), 0], [...scr(v3.add(B.hump, v3.mul(B.nb, 1.5))), 0], ...arms.map((a) => [...scr(v3.add(a.E, [a.sg * 2.2, 0, -4])), 0])];
  const capD = polyD(jag(hull(capPts), 7, 11, true));
  // ---- the parts
  const out = { tat: "", locksBack: "", armsBack: "", cloak: "", gown: "", armsFront: "", cape: "", hood: "", neck: "", headBack: "", head: "", locksFront: "", mist: "" };
  // tatters: 7 long tatters 20-45 trailing on the ground, darkest ends
  const tatA = [-150, -118, -78, 180, 78, 118, 150];
  tatA.forEach((ad, i) => { const a = (ad + 6 * (hash(i + 5) - 0.5)) * D2R, base = [R[4][2] * Math.sin(a) * 0.95, 0, R[4][0] + R[4][3] * Math.cos(a) * 0.95], ln = 20 + 25 * hash(i + 77), dir = [Math.sin(a), 0, Math.cos(a) - 0.6], dl = v3.nrm(dir), tip = v3.add(base, v3.mul(dl, ln)), m = v3.add(base, v3.mul(dl, ln * 0.5)), q = [scr(base), scr(m), scr(tip)]; out.tat += `<path d="${tube(q, [4.6, 3.0, 0.5], { cap: 0.3 })}" fill="${mix(P.soak, P.cloakS, 0.5)}" stroke="${INK}" stroke-width="${f(C.iw * 0.8)}" stroke-linejoin="round"/>`; });
  // cloak: flat fill + one shade; the soaked lowest 30 cm with a ragged tide line; two straight wet folds each side
  const cid = uid("bk");
  let cl = `<path d="${cloakD}" fill="${P.cloak}"/><clipPath id="${cid}"><path d="${cloakD}"/></clipPath><g clip-path="url(#${cid})">`;
  { const bb = bbox(cloakD), xe = sh > 0 ? bb.x1 - (bb.x1 - bb.x0) * 0.33 : bb.x0 + (bb.x1 - bb.x0) * 0.33; cl += `<path d="M${f(xe)},${f(bb.y0 - 5)} L${f(xe + sh * 3)},${f(bb.y1 + 5)} L${f(sh > 0 ? bb.x1 + 5 : bb.x0 - 5)},${f(bb.y1 + 5)} L${f(sh > 0 ? bb.x1 + 5 : bb.x0 - 5)},${f(bb.y0 - 5)} Z" fill="${P.cloakS}"/>`; }
  { const tp = []; for (let x = -70; x <= 70; x += 4) tp.push([x, -(30 + 2.5 * Math.sin(x * 0.7) + 1.6 * Math.sin(x * 1.9 + 1)) + 2]); cl += fillP(`M${tp.map(pt).join(" L")} L70,40 L-70,40 Z`, P.soak); }
  const folds = (sgn) => [0.42, 0.74].map((u) => { const pts = R.slice(1).map((r) => { const lat = sgn * r[2] * u, z = r[0] + (facing ? 1 : -1) * r[3] * Math.sqrt(Math.max(0, 1 - u * u)); return scr([lat, r[1], z]); }); return pts; });
  [-1, 1].forEach((sg) => folds(sg).forEach((pts) => { const wd = pts.map((p, j) => 0.4 + 1.3 * j); cl += fillP(tube(pts, wd, { cap: 0.2 }), P.cloakS, `opacity="0.85" transform="translate(${f(sg * 1.2)},0)"`) + inkP(polyD(pts, false), C.iw * 0.8, `opacity="0.8"`); }));
  if (P.moon && !far) cl += rimOn(cloakD, P.moon, -sh, 0, 1.5 / k * 3);
  if (S.warmRim) cl += rimOn(cloakD, S.warmRim, S.warmSide ?? 1, 0, 1.5);
  cl += `</g>` + inkP(cloakD, C.ow);
  out.cloak = cl;
  // the gown in the cloak's front opening (a strip 10-14 wide), ragged above the hem
  if (facing && !far) {
    const fp = (r, lat) => scr([lat, r[1], r[0] + r[3] * Math.sqrt(Math.max(0, 1 - (lat / r[2]) ** 2)) + 0.5]);
    const ws = [1.2, 3.4, 4.6, 5.6, 6.6], Lf = R.map((r, i) => fp(r, -ws[i] * (i === 4 ? 1 : 1))), Rt = R.map((r, i) => fp(r, ws[i]));
    Lf[4] = fp([R[4][0], 6, R[4][2], R[4][3]], -6.6); Rt[4] = fp([R[4][0], 6, R[4][2], R[4][3]], 6.6);
    const hemG = []; for (let j = 0; j <= 6; j++) { const p = mid2(Lf[4], Rt[4], j / 6); hemG.push([p[0], p[1] + (j % 2 ? 3.5 : 0.5)]); }
    const gd = `M${pt(Lf[0])} ${Lf.slice(1).map((p) => "L" + pt(p)).join(" ")} ${hemG.map((p) => "L" + pt(p)).join(" ")} ${Rt.slice(0, 4).reverse().map((p) => "L" + pt(p)).join(" ")} Z`;
    out.gown = crescent(gd, P.gown, P.gownS, sh * 2.6, 0) + inkP(gd, C.iw * 1.2);
  }
  // arms: one continuous gown sleeve to the tear at mid-forearm (3-4 wet strips 4-8 long), then the long bare forearm; the hand
  const armSvg = (a) => {
    const s2 = scr(a.S), e2 = scr(a.E), w2 = scr(a.W), T = v3.add(a.E, v3.mul(v3.sub(a.W, a.E), 0.5)), t2 = scr(T);
    let s = "";
    const sl = tube([s2, mid2(s2, e2), e2, t2], [3.3, 3.2, 3.0, 2.9], { cap: 0.5 }), fa = tube([mid2(e2, t2, 0.6), t2, mid2(t2, w2, 0.45), mid2(t2, w2, 0.85), w2], [3.0, 3.05, 2.75, 2.45, 2.5], { cap: 0.4 });
    s += `<path d="${fa}" fill="${INK}" stroke="${INK}" stroke-width="${f(C.ow * 2)}"/>` + crescent(fa, P.skin, P.skinS, sh * 1.6, 0);
    s += `<path d="${sl}" fill="${INK}" stroke="${INK}" stroke-width="${f(C.ow * 2)}"/>` + crescent(sl, P.gown, P.gownS, sh * 1.8, 0);
    const u = nrm2(sub2(w2, e2)), nx = -u[1], ny = u[0];
    for (let j = 0; j < 4; j++) { const q = (j - 1.5) / 1.5, b0 = [t2[0] + nx * q * 2.7, t2[1] + ny * q * 2.7], ln = 4 + 4 * hash(j + a.sg * 3 + 20), tip = [b0[0] + u[0] * ln * 0.6, b0[1] + ln]; s += `<path d="M${f(b0[0] - nx * 0.9 - u[0])},${f(b0[1] - ny * 0.9 - u[1])} L${f(tip[0])},${f(tip[1])} L${f(b0[0] + nx * 0.9 - u[0])},${f(b0[1] + ny * 0.9 - u[1])} Z" fill="${P.gown}" stroke="${INK}" stroke-width="${f(C.iw)}" stroke-linejoin="round"/>`; if (!far && j % 2 === 0) s += dropSvg(tip[0], tip[1] + Math.max(0.42, 1.6 / k), Math.max(0.42, 1.6 / k) * 0.8, P, C); }
    if (!far) s += lineP(`M${pt(mid2(t2, w2, 0.15))} L${pt(mid2(t2, w2, 0.7))}`, P.hl, Math.max(0.35, 1.2 / k), `opacity="0.85" transform="translate(${f(-sh * 1)},0)"`);
    // the hand at the wrist, pointing on along the forearm (+ the wrist bend HA)
    const ang = Math.atan2(w2[0] - e2[0], -(w2[1] - e2[1])) * R2D + (S.HA?.[a.key] ?? 0), loc = -ang * D2R, hsd = [sh * Math.cos(loc), sh * Math.sin(loc)];
    const hb = S.handTurn?.[a.key] ?? { yaw: facing ? a.sg * (cy > 0 ? 1 : -1) * 35 : 180 - a.sg * 35 };
    s += `<g transform="translate(${pt(w2)}) rotate(${f(ang)})">${bbHandSvg({ pose: a.hand, ts: a.sg * (facing ? 1 : -1), turn: S.handTurn?.[a.key] ?? (a.hand === "BH9" ? hb : undefined), sd: hsd, noWet: far, curl: S.curl?.[a.key] }, P, C)}</g>`;
    logArm({ owner: `banshee.${a.key}`, shoulder: [s2[0] * k, s2[1] * k], elbow: [e2[0] * k, e2[1] * k], wrist: [w2[0] * k, w2[1] * k], k: 1, headH: 30 * k, headW: 20.5 * k, handLen: 27 * k, sleeveW: 6.6 * k, cuff: [w2[0] * k, w2[1] * k], glove: [w2[0] * k, w2[1] * k], midX: scr(B.col)[0] * k, side: Math.abs(Math.sin(yaw * D2R)) > 0.85, fore: 1, under: dep(a.W) < dep(B.mid) - 8 });
    return s;
  };
  arms.forEach((a) => { const sv = armSvg(a); if (facing || Math.abs(Math.sin(yaw * D2R)) > 0.85 && dep(a.S) > dep(B.col)) out.armsFront += sv; else out.armsBack += sv; });
  if (Math.abs(Math.sin(yaw * D2R)) > 0.85) { const near = arms.slice().sort((p, q) => dep(q.S) - dep(p.S)); out.armsFront = armSvg(near[0]); out.armsBack = armSvg(near[1]); }
  // the capelet over the upper arms, ragged at elbow height; the elbows push it out into points
  { const id = uid("bk"); let c = `<path d="${capD}" fill="${P.cloak}"/><clipPath id="${id}"><path d="${capD}"/></clipPath><g clip-path="url(#${id})">`; const bb = bbox(capD), xe = sh > 0 ? bb.x1 - (bb.x1 - bb.x0) * 0.33 : bb.x0 + (bb.x1 - bb.x0) * 0.33; c += `<path d="M${f(xe)},${f(bb.y0 - 5)} L${f(xe + sh * 2)},${f(bb.y1 + 5)} L${f(sh > 0 ? bb.x1 + 5 : bb.x0 - 5)},${f(bb.y1 + 5)} L${f(sh > 0 ? bb.x1 + 5 : bb.x0 - 5)},${f(bb.y0 - 5)} Z" fill="${P.cloakS}"/>`; c += [-1, 1].map((sg) => { const p = scr(shP(sg)); return `<ellipse cx="${f(p[0])}" cy="${f(p[1] + 3)}" rx="7" ry="5" fill="${P.soak}" opacity="0.8"/>`; }).join(""); if (P.moon && !far) c += rimOn(capD, P.moon, -sh, 0, 1.2); if (S.warmRim) c += rimOn(capD, S.warmRim, S.warmSide ?? 1, 0, 1.5); c += `</g>` + inkP(capD, C.ow); if (facing && !far) { const a = scr(v3.add(B.col, [0, -1, 1])), b = scr([0, elUp - 4, R[1][0] + R[1][3] + 1]); c += lineP(`M${pt(a)} L${pt(b)}`, INK, C.iw); } out.cape = c; }
  // the hood, down: a wet roll at the nape (an empty bump under the back hair)
  { const pts = []; for (let i = 0; i <= 8; i++) { const a = (i / 8 - 0.5) * Math.PI * 1.1; pts.push(scr(v3.add(v3.add(B.col, v3.mul(B.nb, 7 + 3 * Math.cos(a))), [Math.sin(a) * 9, 2.5, 0]))); } out.hood = `<path d="${smoothD(pts)}" fill="none" stroke="${INK}" stroke-width="${f(5 + C.ow * 2)}" stroke-linecap="round"/><path d="${smoothD(pts)}" fill="none" stroke="${P.soak}" stroke-width="5" stroke-linecap="round"/>`; }
  // ---- neck and head (the neck first, from the collar point; the head counter-turned so the face stays upright)
  const hc2 = scr(B.hc), col2 = scr(B.col), faceYaw = ((hyaw % 360) + 540) % 360 - 180;   // 0 at the camera, + to screen-right
  const e = bbFaceState(S), hp = bbHeadParts(e, P, C, { yaw: faceYaw, t, len: 34, drift: S.hairDrift ?? 1, locks: false, warmRim: S.warmRim, moonRim: S.moonRim ?? 1 });
  const fa = Math.abs(faceYaw), jawOff = fa > 62 && fa < 118 ? -4.5 * Math.sign(faceYaw) : fa < 62 ? -2.2 * Math.sin(faceYaw * D2R) : 0;
  out.neck = bbNeck(col2, hc2, tilt, jawOff, P, C, { owner: S.owner ?? "banshee", k, view: fa > 62 && fa < 118 ? "side" : fa >= 118 ? "back" : "front", wail: e.wail, hidden: fa >= 118 });
  if (facing && fa < 118) out.neck += bbBrooch(col2[0], col2[1] + 1.2, P, C, 1);
  out.headBack = `<g transform="translate(${pt(hc2)}) rotate(${f(tilt)}) translate(0,-15)">${hp.back}</g>`;
  out.head = `<g transform="translate(${pt(hc2)}) rotate(${f(tilt)}) translate(0,-15)">${hp.face}${hp.front}</g>`;
  // ---- the 11 locks: 2 face locks, 3 each side (plumb from the head, air between them and the chest), 3 behind (over the nape and hump, trailing 60)
  const hrot = (p) => { const a = headTurn * D2R, c = Math.cos(a), s = Math.sin(a), tr2 = tilt * D2R; let q = [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c]; q = [q[0] * Math.cos(tr2) + q[1] * Math.sin(tr2) * 0, q[1], q[2]]; return v3.add(B.hc, [q[0] - Math.sin(tr2) * (q[1]) * 0, q[1], q[2]]); };
  const ROOTS = [[-8.6, 5.5, 4.5, "f"], [8.6, 5.5, 4.5, "f"], [-10.0, 8, 0.5, "s"], [10.0, 8, 0.5, "s"], [-10.6, 4.5, -3.5, "s"], [10.6, 4.5, -3.5, "s"], [-9.6, 1, -7, "s"], [9.6, 1, -7, "s"], [-4.5, 6, -9.5, "b"], [0, 7, -10.5, "b"], [4.5, 6, -9.5, "b"]];
  const hairLen = 270, dr = S.hairDrift ?? 1, backZ = (up) => { const rs = R.slice(1); for (let i = 1; i < rs.length; i++) if (up >= rs[i][1]) { const a = rs[i - 1], b = rs[i], u = (up - b[1]) / Math.max(1e-6, a[1] - b[1]); return lerp(b[0] - b[3], a[0] - a[3], u); } return rs[rs.length - 1][0] - rs[rs.length - 1][3]; };
  const reachT = S.hairReach ? S.reachTo : null;
  ROOTS.forEach(([lx, up, fz, kind], i) => {
    const r3 = hrot([lx, up, fz]), sg = Math.sign(lx) || 1, P3 = [];
    const dAng = hash(i * 3.3 + 1) * Math.PI * 2, dv = [Math.cos(dAng), 0, Math.sin(dAng) * 0.6];
    const part = hrot([sg * 0.4, 14.6, 1.5]), over = hrot([lx * 0.62, 11.5 + up * 0.15, fz * 0.75 + (kind === "b" ? -2 : 1.5)]);
    P3.push(part, over);
    if (kind !== "b") {
      // out from the skull, then plumb to the ground, then fanned on the ground like roots
      const out0 = v3.add(r3, [sg * (kind === "f" ? 1.2 : 2.2), -5, kind === "f" ? 0.8 : 0]);
      P3.push(r3, out0);
      const drop = out0[1], steps = Math.max(6, Math.round(drop / 9));
      for (let j = 1; j <= steps; j++) { const yv = drop * (1 - j / steps), sA = 5 + (drop - yv), dd = driftAt(i, sA, hairLen, t, dr); P3.push(v3.add([out0[0], yv, out0[2]], v3.mul(dv, dd * (yv > 4 ? 1 : 0.4)))); }
      const used = drop + 5, rest = Math.min(hairLen - used, 60 + 30 * hash(i + 31)), g = v3.nrm([out0[0] * 1.2 + sg * 6, 0, out0[2] - R[4][0] + (kind === "f" ? 8 : 0)]), cu = (15 * Math.sin(2 * Math.PI * t / 4 + i)) * D2R * dr, gd = [g[0] * Math.cos(cu) - g[2] * Math.sin(cu), 0, g[0] * Math.sin(cu) + g[2] * Math.cos(cu)];
      const last = P3[P3.length - 1], gn = [-gd[2], 0, gd[0]]; for (let j = 1; j <= 6; j++) P3.push(v3.add(v3.add(last, v3.mul(gd, rest * j / 6)), v3.mul(gn, 4 * Math.sin(j * 1.3 + i) * (j / 6))));
    } else {
      // over the nape, onto the hump, down the back line, then 60 trailing behind
      const nape = v3.add(v3.add(B.col, v3.mul(B.nb, 10)), [lx * 0.9, 3, 0]), hmp = v3.add(B.hump, [lx * 1.6, 2, -1.5]);
      P3.push(r3, nape, hmp);
      for (let up2 = hmp[1] - 12; up2 > 2; up2 -= 14) { const dd = driftAt(i, hmp[1] - up2, hairLen, t, dr * 0.35); P3.push([lx * (1.6 + (hmp[1] - up2) / 60) + dd * 0.4, up2, backZ(up2) - 1.5 + 0]); }
      P3.push([lx * 2.6, 0, backZ(0) - 2]); for (let j = 1; j <= 3; j++) P3.push([lx * (2.6 + j * 0.5), 0, backZ(0) - 2 - 20 * j]);
    }
    if (reachT && S.hairReach > 0) { const n = P3.length; for (let j = 0; j < n; j++) { const u = (j / (n - 1)) ** 2 * S.hairReach * 0.5; P3[j] = v3.add(P3[j], v3.mul(v3.sub(reachT, P3[j]), u * 0.3)); } }
    const P2 = P3.map(scr), wR = kind === "b" ? 7 : kind === "f" ? 4.6 : 4.2;
    const svg = lockSvg(P2, wR, 1, P, C, { seed: i + 1, t, sd: sdv, tips: 2 + (i % 2), dropPx: 2.2, flat: far, fill: kind === "b" ? mix(P.hair, P.hairS, 0.35) : P.hair, n: 4, wob: 0.6, fan: -0.5, rootTaper: 0.06 });
    const front = kind !== "b" ? (facing || Math.abs(Math.sin(yaw * D2R)) > 0.85) : !facing && Math.abs(Math.sin(yaw * D2R)) < 0.85;
    if (kind === "b") { if (front || Math.abs(Math.sin(yaw * D2R)) > 0.5) out.locksFront += svg; else out.locksBack += svg; }
    else if (front) out.locksFront += svg; else out.locksBack += svg;
  });
  // the back view: the locks hang over the back (drawn last); the front locks hide behind the body
  // ---- mist bands in front of her lowest part (she is opaque; the mist is drawn over her)
  if (S.mist) { const top = S.mist * 212, mc = S.mistColor ?? (light === "D" ? "#e9ece4" : light === "X" ? "#b9c6e6" : "#8fa2d6"); for (let j = 0; j < 3; j++) { const y0 = -top + j * top / 3, pts = []; for (let x = -420; x <= 420; x += 12) pts.push([x, y0 + 4 * Math.sin(x * 0.035 + j * 1.7 + t * 0.3) + 2 * Math.sin(x * 0.11 + j)]); out.mist += `<path d="${smoothD([...pts, [420, y0 + top / 3 + 40], [-420, y0 + top / 3 + 40]], true)}" fill="${mc}" opacity="${f(0.42 + 0.14 * j)}"/>`; } }
  const backView = !facing && Math.abs(Math.sin(yaw * D2R)) < 0.85;
  const order = backView ? ["locksBack", "armsBack", "armsFront", "tat", "cloak", "cape", "hood", "headBack", "head", "locksFront", "mist"]
    : ["locksBack", "tat", "armsBack", "cloak", "gown", "armsFront", "cape", "hood", "neck", "headBack", "head", "locksFront", "mist"];
  const body = order.map((key) => out[key]).join("");
  const A = { head: { x: (S.x ?? 0) + hc2[0] * k, y: (S.y ?? 0) + hc2[1] * k }, R: { x: (S.x ?? 0) + scr(arms[0].W)[0] * k, y: (S.y ?? 0) + scr(arms[0].W)[1] * k }, L: { x: (S.x ?? 0) + scr(arms[1].W)[0] * k, y: (S.y ?? 0) + scr(arms[1].W)[1] * k },
    m: { hump: B.hump[1], crown: B.crown, face: B.face, collar: B.col[1], stoop: B.stoop, headAhead: B.hc[2] - B.col[2], hemFront: R[4][0] + R[4][3], headOverHem: B.hc[2] - (R[4][0] + R[4][3]), tips: Math.min(...arms.map((a) => a.W[1])) - 27 } };
  return { svg: `<g class="banshee" transform="translate(${f(S.x ?? 0)},${f(S.y ?? 0)}) scale(${f(S.flip ? -k : k)},${f(k)})">${body}</g>`, A };
}
// the far shape (shots 26, 42): two tones, no face, mist over her lowest 35 %
export const bansheeFar = (st = {}) => banshee({ state: "far", light: "X", mist: 0.35, ...st });

// ================================================================== bansheeDay(st): the day lure (shot 8). D colours, wet 0, combed 1. Seated on a 40 cm stone, back to us
// (view 'back' or yaw 150..210), back straight, crown h 148. Origin = the ground under the stone's centre. rake 0-1 (BH7 temple -> hip in the hair),
// headTurn 0..30 (the shoulders never move; the sheet twists with it), sheet (cm the hair runs across the bank, 80), t, hairDrift (0 for the 6-frame stop).
export function bansheeDay(st = {}) {
  const S = { ...st }, k = S.k ?? 4, C = bbC(k), P = bansheePal("D", { wet: S.wet }), t = S.t ?? 0, rake = clamp(S.rake ?? 0.3), turn = clamp((S.headTurn ?? 0) / 30), dr = S.hairDrift ?? 1;
  setLight("D", S.key ?? -1, !!S.flip);
  const sh = Z.sh, seat = 40, hipH = 46, colH = 112, hcH = 133, tw = -turn * 3.2;   // back view: her right = screen right; the head turns toward screen-left
  let s = "";
  // the body from behind (dry cloak over the gown): shoulders level and 34 wide, the back straight, sitting on the stone the way a person sits
  const bodyD = smoothD([[-8, -colH - 2.5], [-15.5, -colH - 0.5], [-18.2, -colH + 4], [-17.2, -colH + 18], [-14.6, -78], [-15.6, -60], [-21, -hipH - 2], [-30, -seat + 1], [-31, -seat + 6], [31, -seat + 6], [30, -seat + 1], [21, -hipH - 2], [15.6, -60], [14.6, -78], [17.2, -colH + 18], [18.2, -colH + 4], [15.5, -colH - 0.5], [8, -colH - 2.5]], true);
  s += crescent(bodyD, P.cloak, P.cloakS, sh * 8, 0) + inkP(bodyD, C.ow);
  s += lineP(`M-12,${-colH + 10} L-11,${-hipH} M12,${-colH + 10} L11,${-hipH}`, P.cloakS, C.iw * 1.2, `opacity="0.8"`);
  // the head from behind under the hair (the skull 20.5 wide), turning: no face; the jaw edge at most
  const headD = smoothD([[tw, -hcH - 15], [7.4 + tw, -hcH - 12.5], [10.3 + tw, -hcH - 4], [9.6 + tw, -hcH + 6], [6.5 + tw * 0.6, -hcH + 13], [0, -hcH + 15], [-6.5 + tw * 0.6, -hcH + 13], [-9.6 + tw, -hcH + 6], [-10.3 + tw, -hcH - 4], [-7.4 + tw, -hcH - 12.5]], true);
  if (turn > 0.2) s += fillP(`M${f(-9.2 + tw)},${f(-hcH + 2)} Q${f(-11.6 + tw)},${f(-hcH + 8)} ${f(-7.6 + tw)},${f(-hcH + 13.5)} L${f(-5.6 + tw)},${f(-hcH + 10)} Z`, P.skin, `stroke="${INK}" stroke-width="${f(C.iw)}" opacity="${f(clamp((turn - 0.2) / 0.5))}"`);
  // the hair: ONE smooth bright sheet from the parting, over the head, narrow at the nape, down her back, over the stone and 80 across the bank;
  // its ends drift (upstream) in the water. It twists with the head.
  const W2 = S.sheet ?? 80, wv = (i) => 2.5 * Math.sin(t * 0.5 * dr + i);
  const sheet = smoothD([[tw, -hcH - 15.6], [8 + tw, -hcH - 13], [11.1 + tw, -hcH - 3], [10.4 + tw * 0.7, -hcH + 8], [8.6, -colH - 2], [11.5, -colH + 12], [13.2, -82], [14.5, -58], [19, -seat - 2], [W2 * 0.42, -6], [W2 * 0.5 + wv(1), 2], [W2 * 0.25 + wv(2), 5], [-W2 * 0.1 + wv(3), 6], [-W2 * 0.5 + wv(4), 3], [-W2 * 0.42, -6], [-19, -seat - 2], [-14.5, -58], [-13.2, -82], [-11.5, -colH + 12], [-8.6, -colH - 2], [-10.4 + tw * 0.7, -hcH + 8], [-11.1 + tw, -hcH - 3], [-8 + tw, -hcH - 13]], true);
  s += crescent(sheet, P.hair, P.hairS, sh * 3.5, 0) + inkP(sheet, C.ow);
  void headD;
  for (let i = 0; i < 9; i++) { const u = i / 8 - 0.5, x0 = u * 18 + tw; s += lineP(smoothD([[tw + u * 2, -hcH - 14], [x0, -hcH + 4], [u * 18, -colH + 6], [u * 24, -80], [u * 30, -seat], [u * W2 * 0.9 + wv(i) * 0.6, 3]]), P.strand, C.iw * 0.75, `opacity="0.55"`); }
  s += lineP(smoothD([[tw - 2.6, -hcH - 13], [tw - 3.6, -hcH + 2], [-3.4, -colH + 4], [-4.6, -82], [-7, -seat], [-W2 * 0.18, 2]]), P.hl, 2.2, `opacity="0.9"`);   // the single sheen band
  s += lineP(`M${f(tw)},${f(-hcH - 15.4)} L${f(tw)},${f(-hcH - 11)}`, mix(P.skin, P.skinS, 0.4), 0.5);   // the parting
  // her right arm: the elbow out, the forearm up into the hair at the temple, raking down to hip height in it (BH7, the lobes like a comb's teeth)
  const Sh = [16.5, -colH + 2], wrist = [lerp(9.5, 12, rake), lerp(-hcH + 2, -hipH - 14, ease(rake))], el = [lerp(33, 30, rake), lerp(-colH + 12, -colH + 36, rake)];
  const sl = tube([Sh, mid2(Sh, el), el, mid2(el, wrist, 0.45)], [3.6, 3.3, 3.1, 2.9], { cap: 0.5 }), fa = tube([mid2(el, wrist, 0.4), mid2(el, wrist, 0.7), wrist], [2.9, 2.7, 2.5], { cap: 0.4 });
  const ang = Math.atan2(wrist[0] - el[0], -(wrist[1] - el[1])) * R2D;
  s += `<path d="${fa}" fill="${INK}" stroke="${INK}" stroke-width="${f(C.ow * 2)}"/>` + crescent(fa, P.skin, P.skinS, sh, 0);
  const hand = bbHandSvg({ pose: "BH7", ts: -1, sd: [sh, 0], turn: { yaw: 10 } }, P, C), hid = uid("bd");
  // the lobes go into the hair: only the back of the hand and the lobes' roots show, the sheet's top layer over the rest
  s += `<clipPath id="${hid}"><path d="M-9,4 L9,4 L9,-15.5 L-9,-15.5 Z"/></clipPath><g transform="translate(${pt(wrist)}) rotate(${f(ang)})"><g clip-path="url(#${hid})">${hand}</g>${lineP("M-5.4,-15.6 Q0,-17.2 5.4,-15.6", P.strand, C.iw, `opacity="0.8"`)}</g>`;
  s += `<path d="${sl}" fill="${INK}" stroke="${INK}" stroke-width="${f(C.ow * 2)}"/>` + crescent(sl, P.cloak, P.cloakS, sh * 1.6, 0);
  // the top layer of the sheet over the lobes: the wrist deep in the hair
  const over = smoothD([[wrist[0] - 4.5, wrist[1] - 13], [wrist[0] + 0.5, wrist[1] - 14], [wrist[0] - 0.2, wrist[1] - 4], [wrist[0] - 2, wrist[1] + 4], [wrist[0] - 6, wrist[1] + 2]], true);
  s += fillP(over, P.hair) + lineP(smoothD([[wrist[0] - 2, wrist[1] - 14], [wrist[0] - 1, wrist[1] - 6], [wrist[0] - 2.5, wrist[1] + 3]]), P.strand, C.iw * 0.75, `opacity="0.6"`);
  logArm({ owner: "banshee.day.R", shoulder: [Sh[0] * k, Sh[1] * k], elbow: [el[0] * k, el[1] * k], wrist: [wrist[0] * k, wrist[1] * k], k: 1, headH: 30 * k, headW: 20.5 * k, handLen: 27 * k, sleeveW: 7.2 * k, cuff: [wrist[0] * k, wrist[1] * k], glove: [wrist[0] * k, wrist[1] * k], midX: 0, holding: true, fore: 0.8 });
  logHead({ owner: "banshee.day", head: [tw * k, -hcH * k], rot: 0, headH: 30 * k, headW: 20.5 * k, jaw: [tw * k, (-hcH + 8.4) * k], neckTop: [tw * k, (-hcH + 6) * k], neckBase: [0, -colH * k], k: 1, view: "back", hidden: true });
  if (S.mist) { const top = S.mist * 148; for (let j = 0; j < 3; j++) { const y0 = -top + j * top / 3, pts = []; for (let x = -300; x <= 300; x += 12) pts.push([x, y0 + 3 * Math.sin(x * 0.04 + j * 1.7 + t * 0.3)]); s += `<path d="${smoothD([...pts, [300, y0 + top / 3 + 30], [-300, y0 + top / 3 + 30]], true)}" fill="#eef0ea" opacity="${f(0.36 + 0.12 * j)}"/>`; } }
  return { svg: `<g class="banshee-day" transform="translate(${f(S.x ?? 0)},${f(S.y ?? 0)}) scale(${f(S.flip ? -k : k)},${f(k)})">${s}</g>`, A: { head: { x: (S.x ?? 0) + tw * k, y: (S.y ?? 0) - hcH * k } } };
}
