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
import { INK, lerp, clamp, mix, ease, tr, hash, headPath as headPath0, talkMouth, limb } from "./legend.mjs";
import { attachedArm, attachedNeck, neckPoints, logArm, logHead } from "./limbs.mjs";
export { lerp, clamp, mix, ease, tr, hash, INK };

const f = (v) => +(+v).toFixed(2);
let ID = 0;
export const resetIds = () => { ID = 0; };
const uid = (p) => `${p}${ID++}`;
const R2D = 180 / Math.PI, D2R = Math.PI / 180;
const Z = { sh: 1, rim: null, rimSide: -1, k: 0 };   // k: px per cm of the people figure being drawn (rim width in px; 0 = the Banshee, 2.4 cm)   // per call: shade side on screen (+1 = right), rim colour
const pt = (a) => `${f(a[0])},${f(a[1])}`;
const cl = (v, a, b) => Math.max(a, Math.min(b, v));

// ------------------------------------------------------------------ line weight in SCREEN px (FABLE-CHECK B1): the art is drawn in cm, so every ink stroke is
// rewritten at the end of a figure from the figure's k: outer contour 3.5 px, inner lines 2-2.8 px, finest lines 1.8 px, at any k (close-ups too).
// Strokes already fixed (hands, drawn in their own scale) carry INK2 so the second pass skips them.
const INK2 = "#1a1329", OUT_PX = 3.5;
const tierPx = (v) => v >= 1.0 ? OUT_PX : v >= 0.7 ? 2.8 : v >= 0.4 ? 2.2 : 1.8;
export function inkPx(svg, k, o = {}) {   // k = px per unit of this svg; o.hand: the svg is a hand from attachedArm (units of 1/5 cm times its own scale)
  return svg.replace(/<(?:path|ellipse|circle|rect|line)\b[^>]*>/g, (tag) => {
    if (!tag.includes(`stroke="${INK}"`) && !tag.includes(`stroke="#14100c"`)) return tag;
    const m = /stroke-width="([\d.]+)"/.exec(tag); if (!m) return tag;
    const v = +m[1], under = tag.includes(`fill="${INK}"`) || tag.includes(`fill="#14100c"`);
    let w;
    if (o.hand) { const t = OUT_PX / k; w = v >= 20 ? (v - 6) + 2 * t : under ? 2 * t : v >= 2.4 ? t : (1.8 / k); }
    else w = under ? 2 * OUT_PX / k : tierPx(v) / k;
    return tag.replace(m[0], `stroke-width="${f(w)}"`).replace(/stroke="(#1a1328|#14100c)"/, o.hand ? `stroke="${INK2}"` : `stroke="${INK}"`);
  });
}
// a rounder head than legend.mjs headPath: the jaw closes in a chin of radius ~3 (no V-spike)
function headPath(hx, hy, rx, ry, fx, chin = 1, sq = 0) {
  const jx = hx + fx * rx * 0.38, n = (v) => +(+v).toFixed(2), by = hy + ry * chin;
  return `M${n(hx - rx)},${n(hy - ry * 0.15)} C${n(hx - rx * 1.05)},${n(hy - ry * 1.35)} ${n(hx + rx * 1.05)},${n(hy - ry * 1.35)} ${n(hx + rx)},${n(hy - ry * 0.15)} C${n(hx + rx * (0.98 + 0.1 * sq) - (fx < 0 ? 0 : fx * 1.5))},${n(hy + ry * 0.5)} ${n(jx + rx * (0.7 + 0.12 * sq))},${n(by - 0.1)} ${n(jx + 1.6 + sq)},${n(by)} Q${n(jx)},${n(by + 0.5)} ${n(jx - 1.6 - sq)},${n(by)} C${n(jx - rx * (0.7 + 0.12 * sq))},${n(by - 0.1)} ${n(hx - rx * (0.98 + 0.1 * sq) - (fx > 0 ? 0 : fx * 1.5))},${n(hy + ry * 0.5)} ${n(hx - rx)},${n(hy - ry * 0.15)} Z`;
}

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
      s += `<clipPath id="${id2}"><path d="M${f(out)},${f(b.y0 - 2)} L${f(xe)},${f(b.y0 - 2)} L${f(xe)},${f(b.y1 + 2)} L${f(out)},${f(b.y1 + 2)} Z"/></clipPath><g clip-path="url(#${id})"><g clip-path="url(#${id2})"><path d="${d}" fill="none" stroke="${rimC}" stroke-width="${f(Z.k ? 5 / Z.k : 2.4)}"/></g></g>`;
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
    // D1 fix 5 (3 Dec 2026): her hair stays auburn in every light state: the cold E / N column is at most 25 % of the purple tint over her own warm colours
    hair: g(["#a8452a", mix("#a8452a", "#6e3f70", 0.25), "#b3573a", "#9a4630"]), hairS: g(["#74291f", mix("#74291f", "#4c2a58", 0.25), "#84382a", "#6c2c24"], 1), sheen: g(["#e0824e", mix("#e0824e", "#9a6aa2", 0.25), "#e8a070", "#c97a58"]),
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
    brow: g(["#cfc6bc", "#c9cff0"]), lips: g(["#8a4a44", "#7a4a6e"]), blush: g(["#e08a80", "#c97aa8"]), blushA: light === "E" ? 0.2 : 0.28, white: g(["#f3ede6", "#dfe6fa"]), iris: g(["#5d7352", "#4a6070"]),
    mouthIn: "#4a1f28", teeth: "#efe6d8", gap: "#3a1a1c",
  };
}
const palComb = (light) => ({ W: { f: "#f1e2c6", s: "#b08e74", e: "#6a5560", h: "#fff6dc" }, F: { f: "#f1e2c6", s: "#b08e74", e: "#6a5560", h: "#fff6dc" },
  N: { f: "#dfe6f2", s: "#8c9bc4", e: "#4d5a84", h: "#ffffff" }, E: { f: "#dfe6f2", s: "#8c9bc4", e: "#4d5a84", h: "#ffffff" }, S: { f: "#dfe6f2", s: "#8c9bc4", e: "#4d5a84", h: "#ffc46b" },
  D: { f: "#e3e8e4", s: "#9aa6a4", e: "#5a6664", h: "#ffffff" }, M: { f: "#f2ecdc", s: "#b9ae98", e: "#6a6258", h: "#fffbe8" } }[light] ?? { f: "#f1e2c6", s: "#b08e74", e: "#6a5560", h: "#fff6dc" });
export const PAL = { nora: palNora, granny: palGranny, comb: palComb };
const setLight = (light, key, flip, k) => { Z.k = k || 0; Z.sh = (key < 0 ? 1 : -1) * (flip ? -1 : 1); Z.rim = RIMS[light] ?? null; };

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
    const ti = o.hairs === "grey" ? [0, 1, 3, 4, 6, 8, 9][i] : [0, 2, 4, 6, 8][i], P = strandPts(tipX(ti), 4.6, dir + (o.hairs === "grey" ? (i - hairs / 2) * 1.2 : [-1, 3.5, -3.5, 1, 0][i]), hairLen * (1 - 0.12 * (i % 3)), i, { reach: o.reach, reachDeg: o.reachDeg, crimp: o.hairs === "grey", sway: o.hairs === "grey" ? 0.8 : 1.4 });
    strands.push(P);
  }
  if (o.hairs === "white") s += strands.map((P) => lineP(smoothD(P), HAIRS.whiteEdge, 0.3) + lineP(smoothD(P), HAIRS.white, 0.15)).join("");
  if (o.hairs === "grey") s += strands.map((P) => lineP(smoothD(P), HAIRS.grey, 0.28) + lineP(smoothD(P), HAIRS.greyLight, 0.1, `transform="translate(${-0.12 * sh},0)"`)).join("");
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
  const ragSvg = () => {   // 7.2 wide (1 wider than the bow): three slanting turns, a knot with two tails, one scorched edge
    let r = form(`M-3.6,-1.8 Q0,-2.8 3.6,-1.8 Q3.9,2 3.5,6 Q0,7 -3.5,6 Q-3.9,2 -3.6,-1.8 Z`, "#cfae7c", "#a8844e", { sw: 0.5, frac: 0.3, rim: false });
    for (const y of [0.4, 2.5, 4.6]) r += lineP(`M-3.7,${y + 1.3} Q0,${y + 0.1} 3.7,${y - 1.1}`, "#a8844e", 0.38) + lineP(`M-3.7,${y + 1.65} Q0,${y + 0.45} 3.7,${y - 0.75}`, "#e3c898", 0.2, `opacity="0.8"`);
    r += lineP(`M-3.4,5.7 Q0,6.8 3.4,5.7`, "#5a3a26", 0.8, `opacity="0.9"`);   // scorched along the lower edge
    r += circ(2.2, 2.4, 0.85, "#cfae7c", `stroke="${INK}" stroke-width="0.4"`) + lineP(`M2.0,3 Q1.2,5 1.6,7.4 M2.5,3.1 Q3.4,5.2 3.1,7.1`, "#a8844e", 0.45) + inkP(`M2.0,3 Q1.2,5 1.6,7.4 M2.5,3.1 Q3.4,5.2 3.1,7.1`, 0.25);
    return r;
  };
  const ring = inkP(`M-1.85,-5.4 a1.85,1.85 0 1 0 3.7,0 a1.85,1.85 0 1 0 -3.7,0`, 2.1) + lineP(`M-1.85,-5.4 a1.85,1.85 0 1 0 3.7,0 a1.85,1.85 0 1 0 -3.7,0`, I.f, 0.9) + lineP(`M-1.4,-6.4 a1.85,1.85 0 0 1 2,-0.3`, I.g, 0.25, `opacity="0.7"`) + `<ellipse cx="1" cy="-3.6" rx="1.1" ry="0.6" fill="${rust}" opacity="0.75"/>`;
  const bow = inkP(`M-3.1,2.5 Q-3.1,-2.9 0,-2.9 Q3.1,-2.9 3.1,2.5`, 3.3) + lineP(`M-3.1,2.5 Q-3.1,-2.9 0,-2.9 Q3.1,-2.9 3.1,2.5`, I.f, 2.4);
  const armPoly = (sgn, y0, y1, tipHalf) => { const xa = (y) => sgn * (3 + (tipHalf - 3) * clamp((y - 1.5) / 57.5)), wd = (y) => 1.3 - 0.3 * clamp((y - 1.5) / 57.5); return `M${f(xa(y0) - wd(y0))},${f(y0)} L${f(xa(y1) - wd(y1))},${f(y1)} L${f(xa(y1) + wd(y1))},${f(y1)} L${f(xa(y0) + wd(y0))},${f(y0)} Z`; };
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
  const NL = [[24.4, 3.2], [28.6, 3.2], [32.8, 3.2]], NRr = [[37.4, 2.6]];   // grooves: scallops pressed into the EDGES (three of 3.2 on one, one of 2.6 on the other), 0.9 deep
  let rd = `M-3.1,16.8 L3.1,16.8 Q2.4,19.6 2.2,21.5`;
  for (const [y0, L] of NRr) rd += ` L2.2,${y0} Q0.4,${f(y0 + L / 2)} 2.2,${f(y0 + L)}`;
  rd += ` L2.2,44.8 L-2.2,44.8`;
  for (const [y0, L] of NL.slice().reverse()) rd += ` L-2.2,${f(y0 + L)} Q-0.4,${f(y0 + L / 2)} -2.2,${y0}`;
  rd += ` L-2.2,21.5 Q-2.4,19.6 -3.1,16.8 Z`;
  s += form(rd, I.f, I.s, { sw: 0.5, frac: 0.38, rim: false });
  if (rag) s += ragSvg();
  for (const [list, ex, dir] of [[NL, -2.2, 1], [NRr, 2.2, -1]]) for (const [y0, L] of list) {
    const dd = `M${ex},${y0} Q${f(ex + dir * 1.8)},${f(y0 + L / 2)} ${ex},${f(y0 + L)} Z`;
    s += `<path d="${dd}" fill="${glowE}" opacity="0.95"/><path d="M${ex},${f(y0 + 0.35)} Q${f(ex + dir * 1.15)},${f(y0 + L / 2)} ${ex},${f(y0 + L - 0.35)} Z" fill="${glow}" opacity="0.95"/>` + lineP(`M${ex},${y0} Q${f(ex + dir * 1.8)},${f(y0 + L / 2)} ${ex},${f(y0 + L)}`, "#14100c", 0.3, `opacity="0.85"`);   // a dark crescent with the glow inside
  }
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
  if (o.hairs !== false) s += hw.map((P) => lineP(smoothD(P), HAIRS.whiteEdge, 0.3) + lineP(smoothD(P), HAIRS.white, 0.15)).join("");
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
  nora:   { rx: 10,    chin: 1.08, ry: 24 / 2.13,   ew: 2.2, eh: 2.0, ey: -1.0, edx: 4.4, by: -5.4, ny: 3.4, my: 7.4, bw: 0.9, sq: 0 },
  granny: { rx: 10.25, chin: 0.98, ry: 25.5 / 2.03, ew: 1.9, eh: 1.9, ey: -0.8, edx: 4.4, by: -3.7, ny: 3.9, my: 8.0, bw: 0.4, sq: 1 },
};
let EID = 0;
// the house almond eye (legend.mjs eye()) with lookY, wet dots, a lower-lid crescent and shut shapes; dir = -1 for the screen-left eye
function eyeB(x, y, w, h0, o) {
  const dir = o.dir, open = o.open, hh = h0 * Math.max(0.08, open), dotS = -Z.sh;
  const ox = x + w * dir, oy = y - hh * 0.25, a0 = [x - w * dir, y + hh * 0.1];
  if (o.shut === "up") return `<path d="M${f(x - w)},${f(y + 0.5)} Q${f(x)},${f(y - 1.7)} ${f(x + w)},${f(y + 0.5)}" stroke="${INK}" stroke-width="0.95" fill="none" stroke-linecap="round"/>`;
  if (o.shut === "down") return `<path d="M${f(x - w)},${f(y - 0.3)} Q${f(x)},${f(y + 1.5)} ${f(x + w)},${f(y - 0.3)}" stroke="${INK}" stroke-width="0.95" fill="none" stroke-linecap="round"/>`;
  if (open < 0.22) return `<path d="M${f(x - w * dir)},${f(y)} Q${f(x)},${f(y + 0.8)} ${f(ox)},${f(y - 0.3)}" stroke="${INK}" stroke-width="0.95" fill="none" stroke-linecap="round"/>`;
  const id = `e${EID++}`, up = `M${f(a0[0])},${f(a0[1])} Q${f(x - w * 0.25 * dir)},${f(y - hh * 1.05)} ${f(ox)},${f(oy)}`;
  const shape = `${up} Q${f(x + w * 0.2 * dir)},${f(y + hh * 0.75)} ${f(a0[0])},${f(a0[1])} Z`;
  const ir = Math.min(w * 0.42, 2.6), ix = x + (o.look ?? 0) * w * 0.45, cy = y - h0 * 0.15 + (o.lookY ?? 0) * 0.9;
  let s = `<clipPath id="${id}"><path d="${shape}"/></clipPath><path d="${shape}" fill="${o.white}"/>`;
  s += `<g clip-path="url(#${id})">${circ(ix, cy, ir, o.iris)}${circ(ix, cy, ir * (o.pupil ?? 0.45), "#0b0710")}${circ(ix + ir * 0.35 * dotS, cy - ir * 0.35, ir * 0.28, "#fff")}`;
  if (o.wet) s += circ(ix - ir * 0.3 * dotS, cy + ir * 0.4, ir * 0.18, "#fff", `opacity="0.9"`);
  if (o.lowerUp > 0.02) s += `<path d="M${f(a0[0])},${f(a0[1])} Q${f(x)},${f(y + h0 * 0.1 - o.lowerUp * h0 * 0.95)} ${f(ox)},${f(oy + 0.2)} L${f(ox)},${f(y + h0)} L${f(a0[0])},${f(y + h0)} Z" fill="${o.skin}"/><path d="M${f(a0[0])},${f(a0[1])} Q${f(x)},${f(y + h0 * 0.1 - o.lowerUp * h0 * 0.95)} ${f(ox)},${f(oy + 0.2)}" stroke="${o.skinS}" stroke-width="0.4" fill="none"/>`;
  if (o.lidDrop > 0.02) s += `<path d="${up} L${f(ox)},${f(y - h0 * 2)} L${f(a0[0])},${f(y - h0 * 2)} Z" fill="${o.skin}"/>`;   // (unused hook)
  if (o.heavy) {   // Granny: a heavy upper lid over the top quarter of the iris, a second fold line 0.6 above the lid
    const lowC = y - hh * 0.5 - h0 * 0.1;
    s += `<path d="M${f(a0[0])},${f(a0[1])} Q${f(x)},${f(lowC)} ${f(ox)},${f(oy)} L${f(ox)},${f(y - h0 * 2)} L${f(a0[0])},${f(y - h0 * 2)} Z" fill="${o.skin}"/><path d="M${f(a0[0])},${f(a0[1])} Q${f(x)},${f(lowC)} ${f(ox)},${f(oy)}" stroke="${INK}" stroke-width="0.5" fill="none"/>`;
  }
  s += `</g>`;
  if (o.heavy) s += `<path d="M${f(x - w * 0.8)},${f(y - hh * 1.0 - 0.3)} Q${f(x)},${f(y - hh * 1.75 - 0.4)} ${f(x + w * 0.9)},${f(y - hh * 0.7 - 0.2)}" stroke="${o.skinS}" stroke-width="0.35" fill="none" stroke-linecap="round" opacity="0.9"/>`;
  s += `<path d="${up} l${f(0.25 * dir)},-0.15" stroke="${INK}" stroke-width="${o.lid ?? 0.85}" fill="none" stroke-linecap="round"/>`;
  if (o.wet) s += `<path d="M${f(x - w * 0.7)},${f(y + hh * 0.38)} Q${f(x)},${f(y + hh * 0.5)} ${f(x + w * 0.7)},${f(y + hh * 0.3)}" stroke="#fff" stroke-width="0.25" fill="none" opacity="0.7"/>`;
  return s;
}
const FACE_DEF = { open: 1, pupil: 0.46, look: 0, lookY: 0, lowerUp: 0, shut: null, brIn: 0, brOut: 0, brKnit: 0, brL: 0, brR: 0, mouth: "rest", mw: 2.2, mh: 1, corner: 0, teeth: 0, tears: 0, wet: 0, blush: 1, crease: 0, talk: 0, swallow: 0 };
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
  const bRx = g ? 2.2 : 2.1, bRy = g ? 2.2 : 1.2, bCy = g ? my - 1.6 : my - 2.6;
  s.push(`<ellipse cx="${f(ex - 6.4)}" cy="${f(bCy)}" rx="${bRx}" ry="${bRy}" fill="${P.blush}" opacity="${f(bl)}"/><ellipse cx="${f(ex + 6.4)}" cy="${f(bCy)}" rx="${bRx}" ry="${bRy}" fill="${P.blush}" opacity="${f(bl)}"/>`);
  if (!g) {
    const fr = (cx, cy) => circ(cx, cy, 0.2, P.frk, `opacity="0.85"`);
    [[-8.1, 3.2], [-7, 4.2], [-5.9, 3.0], [-7.4, 2.1], [-5.4, 4.5], [-8.4, 4.6]].forEach(([a, b]) => s.push(fr(ex + a * 0.95, b)));
    [[8.1, 3.2], [7, 4.2], [5.9, 3.0], [7.4, 2.1], [5.4, 4.5], [8.4, 4.6]].forEach(([a, b]) => s.push(fr(ex + a * 0.95, b)));
    [[-0.9, 0.4], [0.2, 0.9], [1.1, 0.3]].forEach(([a, b]) => s.push(fr(ex + a, b)));
  } else {
    const ln = (d, w = 0.45) => s.push(lineP(d, P.skinS, w, `opacity="0.9"`));
    for (const sg of [-1, 1]) {
      const x0 = ex + sg * (D.edx + ew + 0.5);
      for (const a of [-40, 0, 40]) ln(`M${f(x0)},${f(D.ey)} l${f(sg * 1.2 * Math.cos(a * D2R))},${f(1.2 * Math.sin(a * D2R))}`, 0.35);   // crow's feet: 3 lines 1.2 long inside 40 deg, shade tone
      ln(`M${f(ex + sg * 3.9)},${f(D.ny + 0.5)} Q${f(ex + sg * 5.1)},${f(D.ny + 3.2)} ${f(ex + sg * (e.mw / 2 + 1.0))},${f(my + 0.5)}`, 0.5);   // ONE line from the nose wing to 1 outside the mouth corner
      ln(`M${f(ex + sg * 0.5)},${f(my - 2.1)} l${f(sg * 0.05)},1.2`, 0.35);   // the two short upright lines above the lip
    }
    ln(`M${f(ex - 3.8)},${f(my + 3.1)} Q${f(ex)},${f(my + 4.1)} ${f(ex + 3.8)},${f(my + 3.1)}`, 0.45);   // one fold under the jaw
    ln(`M${f(ex - 4.6)},-8.6 Q${f(ex)},-9.6 ${f(ex + 4.6)},-8.6`, 0.35);
  }
  // nose
  s.push(lineP(`M${f(ex + fx * 0.8 + 0.4)},${f(D.ey + 1.2)} Q${f(ex + fx * 0.8 + 2.2)},${f(D.ny + (g ? 0.4 : -0.2))} ${f(ex + fx * 0.8 + 0.1)},${f(D.ny + (g ? 1.3 : 0.9))}`, P.skinS, 0.75) + (fx < 0.3 && fx > -0.3 ? lineP(`M${f(ex - 1.2)},${f(D.ny + 1.1)} Q${f(ex)},${f(D.ny + 1.8)} ${f(ex + 1.2)},${f(D.ny + 1.1)}`, P.skinS, 0.7) : ""));
  // brows
  const bi = e.brIn, bo = e.brOut, bk = e.brKnit, bwid = D.bw, bc = P.brow, by = D.by;
  const brow = (sg, extra) => { const xo = ex + sg * (D.edx + ew * 0.95) * (fx * sg > 0.3 ? 0.88 : 1), xi = ex + sg * (1.0 + 0.3 - bk), xm = (xo + xi) / 2; return lineP(`M${f(xo)},${f(by + 0.5 - bo - extra)} Q${f(xm)},${f(by - 0.5 - (bi + bo) / 2 - extra)} ${f(xi)},${f(by - bi - extra)}`, bc, bwid); };
  s.push(brow(-1, e.brL) + brow(1, e.brR));
  // eyes
  const eo = { open: e.open, look: e.look, lookY: e.lookY, iris: P.iris, white: P.white, pupil: e.pupil, wet: e.wet, lowerUp: e.lowerUp, shut: e.shut, skin: P.skin, skinS: P.skinS, heavy: g };
  const farL = fx < -0.3, farR = fx > 0.3, eh = D.eh, ey = D.ey;
  s.push(eyeB(ex - D.edx, ey, ew * (farL ? 0.85 : 1), eh, { ...eo, dir: -1, look: e.look + (e.cross || 0) }) + eyeB(ex + D.edx, ey, ew * (farR ? 0.85 : 1), eh, { ...eo, dir: 1, look: e.look - (e.cross || 0) }));
  // tears: a track and a highlight only (never a drop standing on the cheek)
  if (e.tears > 0.02) for (const sg of [-1, 1]) {
    const x0 = ex + sg * (D.edx - 0.4), L = 5.2 * e.tears;
    s.push(lineP(`M${f(x0)},${f(ey + 1.4)} Q${f(x0 + sg * 0.5)},${f(ey + 1.4 + L * 0.5)} ${f(x0 + sg * 0.1)},${f(ey + 1.4 + L)}`, P.skinS, 0.5, `opacity="0.85"`) + lineP(`M${f(x0 - sg * 0.12)},${f(ey + 1.6)} Q${f(x0 + sg * 0.38)},${f(ey + 1.4 + L * 0.5)} ${f(x0 - sg * 0.02)},${f(ey + 1.4 + L * 0.9)}`, "#ffffff", 0.2, `opacity="0.9"`));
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
const MASS_L = [[-9.8, -3], [-13.4, 0.5], [-15.4, 6], [-14.4, 11.5], [-15.6, 17.5], [-14.2, 22.5], [-15.6, 26], [-15.2, 27.6], [-14.5, 25.0], [-13.6, 30.0], [-12.7, 25.6], [-11.8, 28.2], [-10.9, 25.2], [-10.0, 30.4], [-9.2, 25.8], [-8.4, 27.4], [-8.0, 23.5], [-9.2, 17], [-8.3, 11], [-9.3, 5], [-9.7, 0]];   // B6: an S-curve from temple to tip (3 lobes, widest ~6 beyond the cheek), five uneven tips at h 100
const MASS_S = [[-11.6, -1], [-13.6, 4], [-12.4, 10], [-13.2, 17], [-12.0, 23], [-12.8, 28.4]];   // the line the three strands follow
const massStrands = (sg, P, dx = 0, kx = 1) => [-1.6, 0, 1.6].map((o, i) => lineP(smoothD(MASS_S.map(([x, y]) => [sg * (x * kx + o * (1 - i * 0.12)) + dx, y - (i === 1 ? 0.5 : 0)])), P.hairS, 0.4, `opacity="0.85"`)).join("") + lineP(smoothD(MASS_S.slice(0, 5).map(([x, y]) => [sg * (x * kx - 0.9) + dx, y + 0.8])), P.sheen, 0.5, `opacity="0.8"`);
const BACK_MASS = [[-10.6, -4], [-12.8, 8], [-13.4, 18], [-13.1, 28.5], [-9.5, 25.4], [-6, 29.6], [-2.5, 26], [1, 29.9], [4.5, 25.9], [8, 29.5], [11, 25.7], [13.4, 28.6], [13.2, 18], [12.8, 8], [10.6, -4], [0, -13]];
function capClip(D, fx, hairline, rx, ry, P, bumps = false) {   // the cap: an enlarged skull outline cut at the hairline polygon (its first 3 and last points are the cut-off box); bumps: the crown stands 2.5 off the skull in three soft bumps
  const hd = headPath(fx * 2, -0.7, rx + 0.75, ry + 0.45, fx, D.chin, D.sq), id = uid("cap"), hx = fx * 2;
  const bump = (cx, cy, a, b) => smoothD(Array.from({ length: 10 }, (_, i) => [cx + Math.cos(i / 10 * Math.PI * 2) * a, cy + Math.sin(i / 10 * Math.PI * 2) * b]), true);
  const inner = bumps
    ? merged([{ d: bump(hx - 5.4, -11.2, 4.2, 2.1), fill: P.hair, shade: P.hairS, frac: 0.3 }, { d: bump(hx + 5.6, -11.0, 4.2, 2.1), fill: P.hair, shade: P.hairS, frac: 0.3 }, { d: bump(hx + 0.2, -12.4, 4.8, 2.3), fill: P.hair, shade: P.hairS, frac: 0.3 }, { d: hd, fill: P.hair, shade: P.hairS, frac: 0.3 }], { ink: 1.1 })
    : form(hd, P.hair, P.hairS, { sw: 1.1, frac: 0.3 });
  return `<clipPath id="${id}"><path d="${polyD(hairline)}"/></clipPath><g clip-path="url(#${id})">${inner}</g>` + inkP(smoothD(hairline.slice(3, hairline.length - 1)), 0.8);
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
      const aN = clamp((Math.abs(fx) - 0.1) / 0.5), nr = fx > 0 ? -1 : 1;   // Sol r1 item 6 (31b): the far lock dissolves from in front of the shoulder to behind it over fx 0.1-0.6 (was a one-frame switch at 0.3)
      if (aN > 0.001 && aN < 0.999) {
        const nearM = nr < 0 ? Lm : Rm, farM = nr < 0 ? Rm : Lm;
        // Sol r2 item 8 (31b): no fade: the far lock MOVES on a path (shifted + narrowed toward its behind-the-shoulder place), drawn in front until half way, then behind the shawl
        const sc = lerp(1, 0.82, ease(aN)), far = mass(sh(farM.map(([x, y]) => [x * sc, y]), fx * 2.6 * ease(aN)));
        if (aN >= 0.5) back += far;
        front += mass(sh(nearM, fx * 1.2 * aN)) + massStrands(-nr, P, fx * 1.2 * aN) + (aN < 0.5 ? far + massStrands(nr, P, fx * 2.6 * ease(aN)) : "");
      } else if (near === 0 || aN <= 0.001) front += mass(sh(Lm, 0)) + massStrands(1, P) + mass(sh(Rm, 0)) + massStrands(-1, P);
      else { const nearM = near < 0 ? Lm : Rm, farM = near < 0 ? Rm : Lm; back += mass(sh(farM.map(([x, y]) => [x * 0.82, y]), fx * 2.6)); front += mass(sh(nearM, fx * 1.2)) + massStrands(-near, P, fx * 1.2); }
    } else {
      // the tail tied at the nape: behind, tie strip in green, loose tail to h 100
      const tx = -fx * 7.5, tail = [[tx - 2.6, 5], [tx - 3.4, 14], [tx - 3.8, 23], [tx - 1.4, 29.5], [tx + 0.6, 24], [tx + 1.4, 15], [tx + 2.4, 6]];
      back += hairForm(shearPts(tail, sw, 6), P) + lineP(`M${f(tx - 2.9)},6.8 L${f(tx + 2.9)},6.2`, P.tie, 1.5) + inkP(`M${f(tx - 2.9)},6.8 L${f(tx + 2.9)},6.2`, 0.4, `opacity="0.5"`);
    }
    const hl = day
      ? [[-14, -16], [14, -16], [14, 2.2], [hx + 10.8, 2.2], [hx + 10.2, -2], [hx + 8, -5.2], [hx + 3.5, -7.4], [hx - 3, -7.4], [hx - 8, -5.2], [hx - 10.4, -2], [hx - 10.8, 2.2], [-14, 2.2]]
      : [[-14, -16], [14, -16], [14, 2], [hx + 10.6, 2], [hx + 9.8, -1.4], [hx + 7.8, -5.2], [hx + 3.3, -9.4], [hx - 1, -9.1], [hx - 5, -7.8], [hx - 8.4, -4.2], [hx - 10.4, 1], [hx - 10.6, 2], [-14, 2]];
    // the right ear (screen-left) shows, a lock tucked behind it; the left ear is covered
    if (fx > -0.3) front += `<g class="ear"><ellipse cx="${f(hx - rx * (fx > 0.3 ? 0.9 : 0.99))}" cy="1.9" rx="1.15" ry="1.6" fill="${P.skin}" stroke="${INK}" stroke-width="0.7"/>${lineP(`M${f(hx - rx * (fx > 0.3 ? 0.9 : 0.99) - 0.2)},1 Q${f(hx - rx * 0.9 + 0.5)},1.9 ${f(hx - rx * 0.9 - 0.2)},3.2`, P.skinS, 0.4)}</g>`;
    front += capClip(D, fx, hl, rx, ry, P, true);
    if (!day) {
      const px = hx + 3.3;
      front += lineP(`M${f(px)},-9.4 Q${f(px + 0.7)},-11.8 ${f(px + 0.2)},-14.2`, P.hairS, 0.6);   // the side parting on her left, 3 from the centre
      front += sheenL(hx - 6.5, -9.6, hx - 1.5, -12.4, hx + 1.6, -11.2) + sheenL(hx + 4.2, -11.6, hx + 6.6, -10.4, hx + 8, -7.8);
      front += [[-8.0, -12.6, -5.7, -14.2], [-2.4, -15.0, 0.1, -15.9], [3.6, -14.8, 6.0, -14.3]].map(([a, b, c, d]) => lineP(`M${f(hx + a)},${f(b)} q${f((c - a) * 0.5)},${f(d - b - 0.6)} ${f(c - a)},${f(d - b)}`, P.hair, 0.3)).join("");   // wisps: 3 curved hairs 2.5 long, 0.3 thick, within 30 deg of the cap
      if (fx > -0.3) front += lineP(`M${f(hx - rx * 0.9 + 0.2)},-1.8 Q${f(hx - rx * 1.0)},0.4 ${f(hx - rx * 0.95)},3.6`, P.hair, 1.1);   // the tucked lock
    } else {
      front += sheenL(hx - 6, -9.4, hx - 1, -12.3, hx + 4, -11.2);
      for (const sg of [-1, 1]) front += lineP(`M${f(hx + sg * 9.3)},-3.4 Q${f(hx + sg * 10.4)},4 ${f(hx + sg * 9.6)},${f(10.5 + sw * 0.1)}`, P.hair, 1.0);   // two side locks escaped
    }
  } else if (view === "side") {
    const pts = [[9.0, -5.0], [7.6, -9.9], [2.5, -12.6], [-3.5, -12.7], [-8.8, -10], [-11.2, -3.5], [-13.6, 2], [-14.6, 8], [-13.2, 14], [-14.4, 20], [-13, 25], [-14, 28], [-12.6, 30], [-11.4, 26.6], [-10, 30.2], [-8.6, 26.8], [-7, 29], [-5.6, 24], [-6, 17], [-5.8, 10], [-6.4, 3.2], [-4.6, -1.5], [-1, -3.4], [3.5, -5.2]];
    const dpts = [[9.0, -5.0], [7.6, -9.9], [2.5, -12.6], [-3.5, -12.7], [-8.8, -10], [-11.2, -3.5], [-11.6, 3], [-10.4, 8.5], [-6.3, 7.4], [-5.8, 3.2], [-4.6, -1.5], [-1, -3.4], [3.5, -5.2]];
    if (!day) front += hairForm(shearPts(pts, sw), P) + [-1.6, 0, 1.6].map((o) => lineP(smoothD([[-9.4, -3], [-12, 3], [-10.8, 9], [-11.8, 16], [-10.6, 22], [-11.2, 27]].map(([x, y]) => [x + o, y])), P.hairS, 0.4, `opacity="0.85"`)).join("") + sheenL(-6, -10, -1, -12.2, 4, -10.6);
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
      const gr = headPath(0, -0.7, rx + 0.9, ry + 0.5, 0, D.chin, D.sq);
      front += form(gr, P.hair, P.hairS, { sw: 1.1, frac: 0.3 }) + lineP(`M3.2,-12.2 Q3.8,-6 3.3,2`, P.hairS, 0.55);
      front += [[-9, 4, -10, 13], [-5, 6, -5.6, 17], [-0.5, 7, -0.2, 20], [4, 6, 4.8, 17], [8.2, 4, 9.2, 14]].map(([a, b, c, d]) => lineP(`M${a},${b} Q${f((a + c) / 2 - 0.8)},${f((b + d) / 2)} ${c},${d}`, P.hairS, 0.5, `opacity="0.8"`)).join("") + sheenL(-6, -8, -1, -11.4, 4, -9.2);
    } else {
      const tail = [[-2.6, 6], [-3.4, 14], [-3.8, 23], [-1.4, 29.5], [0.6, 24], [1.4, 15], [2.4, 6]];
      const gr = headPath(0, -0.7, rx + 0.9, ry + 0.5, 0, D.chin, D.sq);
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
    // only the ear LOBES show (1.6), flat to the head: drawn behind the skull
    for (const sg of [-1, 1]) { const vis = fx * sg < 0.55; if (vis) back += `<ellipse cx="${f(hx + sg * (rx - 0.15) * (Math.abs(fx) > 0.3 && fx * sg < 0 ? 0.9 : 1.0))}" cy="5.2" rx="0.8" ry="0.95" fill="${P.skin}" stroke="${INK}" stroke-width="0.7"/>`; }
    // the outline: two soft lobes, a notch at the centre parting
    const lobes = [[hx - 10.9, -0.5], [hx - 10.7, -7], [hx - 7.8, -12.4], [hx - 5, -13.9], [hx - 2.2, -13.2], [hx, -12.5], [hx + 2.2, -13.2], [hx + 5, -13.9], [hx + 7.8, -12.4], [hx + 10.7, -7], [hx + 10.9, -0.5], [hx, -1]];
    back += hairForm(lobes, P);
    front += capClip(D, fx, hl, rx, ry, P);
    front += lineP(`M${f(hx)},-8.7 Q${f(hx + 0.3)},-11 ${f(hx)},-12.6`, P.hairS, 0.5);
    // 7 comb lines a side sweeping back from the parting, then 5-6 lighter streaks
    for (const sg of [-1, 1]) for (let i = 0; i < 7; i++) front += lineP(`M${f(hx + sg * (0.5 + i * 0.45))},${f(-12.2 + i * 0.45)} Q${f(hx + sg * (6.2 + i * 0.5))},${f(-12.2 + i * 0.7)} ${f(hx + sg * (10.5 - i * 0.12))},${f(-4.4 + i * 1.15)}`, P.hairS, 0.28, `opacity="0.8"`);
    front += streaks([[hx + 0.8, -9.2, hx + 6.2, -10.1, hx + 9.8, -3.8], [hx - 0.8, -9.3, hx - 5.8, -10.2, hx - 9.8, -3.9], [hx + 2, -12.6, hx + 7.2, -11.6, hx + 9.4, -6.6], [hx - 2, -12.6, hx - 7.2, -11.6, hx - 9.4, -6.8], [hx + 3, -10.8, hx + 7.6, -8.2, hx + 9.0, -4.8], [hx - 3, -10.9, hx - 7.6, -8.4, hx - 9.0, -5.0]]);
    back += `<path d="M${f(hx - 6)},4 Q${f(hx)},7 ${f(hx + 6)},4 L${f(hx + 4)},9.8 Q${f(hx)},11 ${f(hx - 4)},9.8 Z" fill="${P.hair}"/>`;
  } else if (view === "side") {
    const pts = [[8.8, -5.6], [7.6, -10.2], [2.5, -13.2], [-4, -13.2], [-9.6, -9.8], [-11.4, -2], [-10.4, 6.4], [-7.2, 10], [-5.4, 7.6], [-4.2, 2.4], [-2.8, -0.8], [2, -3.8], [6, -5]];
    front += `<ellipse cx="-1.9" cy="2.8" rx="1.25" ry="1.8" fill="${P.skin}" stroke="${INK}" stroke-width="0.7"/>` + hairForm(pts, P) + streaks([[6, -7, 1, -11.8, -6, -10], [4, -5.6, -3, -10, -9, -5], [-3, -3, -6.5, 0, -9.4, 5.4]]);
  } else {
    const gr = headPath(0, -0.7, rx + 0.9, ry + 0.4, 0, D.chin, D.sq);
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
    const hx = fx * 2, hd = headPath(hx, 0, rx, ry, fx, D.chin, D.sq), dS = Z.sh, edge = dS > 0 ? hx + rx : hx - rx, ex = fx * 5 * (rx / 10), wC = clamp(Math.abs(edge - (ex + dS * (D.edx + D.ew + 0.7))), 0.5, 4.5);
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
    front += `<path d="${headPath(0, 0, rx, ry, 0, D.chin, D.sq)}" fill="${P.skin}"/>` + hr.front;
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
  nora:   { id: "nora", hipH: 68, ankle: 4, collar: 112, shH: 109, shW: 29, head: 128.2, neck: 4, lu: 23, lf: 23, hs: 0.176, thigh: 33.5, shin: 30.5, hipW: 6, footL: 17, nW: [2.9, 3.3], headFwd: 0, fwdLean: 0 },
  granny: { id: "granny", hipH: 72, ankle: 4.5, collar: 120, shH: 117, shW: 33, head: 135.4, neck: 4.5, lu: 25, lf: 25, hs: 0.206, thigh: 35, shin: 33, hipW: 6.5, footL: 22, nW: [3.1, 3.5], headFwd: 3.4 },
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
  const wd = o.armW ?? [3.5, 3.1, 2.6], wp = o.armWP ?? [wd[0], (wd[0] + wd[1]) / 2, wd[1], (wd[1] + wd[2]) / 2, wd[2]];   // half widths (sleeve): shoulder, elbow, wrist (armWP: the five tube stations)
  const sl = o.sleeveEnd ?? 1;   // share of the forearm the sleeve covers
  const wS = sl < 1 ? mid2(e2, w2, sl) : w2;
  let svg = "";
  if (sl < 1) svg += merged([{ d: tube([mid2(e2, w2, sl * 0.6), w2], [wd[1] * 0.62, wd[2] * 0.55], { cap: 0.2 }), fill: o.skin }], { shade: o.skinS, ink: 1.1 });
  svg += merged([{ d: tube([s2, mid2(s2, e2), e2, mid2(e2, wS), wS], wp, { cap: 0.35 }), fill: o.sleeve, shade: o.sleeveS }], { ink: 1.15 });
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
  const hsvg = inkPx(attachedArm(ao), R.k * 0.2 * clamp(hs, 0.15, Math.max(0.15, Lr * 5 / 300)), { hand: true });
  svg += `<clipPath id="${cid}"><rect x="-40" y="-45" width="80" height="45.3" transform="translate(${f(w2[0])},${f(w2[1])}) rotate(${f(ang)})"/></clipPath><g clip-path="url(#${cid})"><g transform="scale(0.2)">${hsvg}</g></g>`;
  if (pr && (pr.under === false || H === "palm")) svg += `<g transform="translate(${f(hold2[0])},${f(hold2[1])}) rotate(${f(pr.rot ?? 0)})${pOff}">${pr.svg}</g>`;
  // arm log for armcheck
  const trueU = CH.lu, trueF = CH.lf, foreU = ua / trueU, foreF = fa / trueF;
  const ent = logArm({ owner: id, shoulder: [...s2], elbow: Math.min(foreU, foreF) < 0.8 ? null : [...e2], wrist: [...w2], k, headH: 24, headW: 20, handLen: 13.5, sleeveW: wd[0] * 2, cuff: [...(sl < 1 ? w2 : wS)], glove: [...w2], midX: R.sU([0, CH.shH, 0])[0], side: Math.abs(Math.sin(R.yt * D2R)) > 0.9, holding: !!pr, fore: Math.min(1, (ua + fa) / (trueU + trueF)), under: undefined });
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
  let s = merged([{ d: tube([hj2, mid2(hj2, k2), k2, mid2(k2, a2, 0.55), a2], [4.4, 3.6, 2.6, 2.25, 1.65], { cap: 0.1 }), fill: col, shade: colS }], { ink: 1.1 });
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
  return { svg: `<g class="bp-${S._id}" transform="translate(${f(S.x ?? 0)},${f(S.y ?? 0)}) scale(${f(sx * k)},${f(k)})">${inkPx(body, k)}</g>`, A: out };
};

// ================================================================== NORA
const rowAt = (rows, h) => { for (let i = 1; i < rows.length; i++) if (h >= rows[i][0]) { const a = rows[i - 1], b = rows[i], u = (h - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * u; } return rows[rows.length - 1][1]; };
const NR_NIGHT = [[109, 14.5], [100, 14.3], [92, 13.6], [84, 14.4], [76, 16.2], [66, 17.8], [56, 19.0], [46, 19.9], [36, 20.5], [28, 20.8], [22, 21]];   // B7: the sides run 1.5 in at the waist
const NR_BOD = [[109, 14.5], [100, 13.2], [92, 11.2], [84, 9.9]], NR_SKIRT = [[84, 9.9], [78, 12.6], [66, 15.4], [50, 18.4], [38, 21], [26, 23]];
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
      const top = [R.sU([8, 111.6, 0]), R.sU([3.6, 112.8, 0]), R.sU([-3.6, 112.8, 0]), R.sU([-8, 111.6, 0])].reverse().reverse();   // shoulders slope 15 deg to the neck
      parts.push({ d: smoothD([...L, ...hem, ...Rr, ...top], true), fill: P.gown, shade: P.gownS, frac: 0.34 });
      dress += merged(parts, { ink: 1.25 });
      const tuck = R.ring(28, 20.4, hdOf(20.4), sgF, 8);
      dress += lineP(smoothD(tuck), P.gownS, 0.6) + lineP(smoothD(R.ring(26.6, 20.6, hdOf(20.6), sgF, 8)), P.gownS, 0.35, `opacity="0.7"`);
      if (Math.abs(facing) > 0.12) for (const la of [-9, -3, 3, 9]) dress += lineP(`M${pt(F(la * 0.8, 100, 0, 0.5, sgF))} Q${pt(F(la * 1.2, 66, 0, 0.5, sgF))} ${pt(F(la * 1.75, 30, 0, 0.5, sgF))}`, P.gownS, 0.45, `opacity="0.8"`);   // four soft fold lines from the yoke
    }
    if (facing > 0.1) dress += bowSvg(F(0, 108.2, 0.2, 0.4), 0, P.gown, P.gownS);
    // shawl
    const dep = (h) => 2.6;
    const panel = (m) => [[-4.8, 112.8], [-10, 111.8], [-14.6, 108.8], [-16.6, 101.5], [-14.8, 94.4], [-9.4, 90.6], [-2.4, 93.6], [0, 98.2], [-2, 102.4], [-4.1, 107.4]].map(([la, h]) => F(m * la, h, 2.6, 1.0));
    if (facing > -0.2) {
      for (const m of [1, -1]) {   // m = +1: the right panel (her right, lat < 0)
        const pts = panel(m), d = smoothD(pts, true);
        over += form(d, P.shawl, P.shawlS, { sw: 1.2, frac: 0.36 });
        const edge = [F(m * -16.6, 101.5, 2.6, 1.0), F(m * -14.8, 94.4, 2.6, 1.0), F(m * -9.4, 90.6, 2.6, 1.0), F(m * -2.4, 93.6, 2.6, 1.0)];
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
    const hem = R.ring(26, 23, hdOf(23, 0.5, 1.6), sgF, 8).slice(1, -1);
    parts.push({ d: smoothD([...skL, ...hem, ...skR], true), fill: P.dress, shade: P.dressS, frac: 0.34 });
    dress += merged(parts, { ink: 1.25 });
    if (facing > -0.1) for (const la of [-7, -3.4, 0, 3.4, 7]) dress += lineP(`M${pt(F(la, 83, 0, 0.4))} Q${pt(F(la * 1.5, 56, 0, 0.4))} ${pt(F(la * 2.4, 28, 0, 0.4))}`, P.dressS, 0.45, `opacity="0.85"`);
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
  if (S.lying === "wake") return noraWake(S);   // n38-wake: lying on the floor (MISSING API 3), drawn by its own function below
  const costume = S.costume ?? (S.light === "D" ? "day" : "night"), light = S.light ?? (costume === "day" ? "D" : "W");
  S.light = light; S.k = S.k ?? 10; S.W = wrap(S, S.t); resolveProps(S);
  const P = palNora(light, costume), day = costume === "day";
  setLight(light, S.key ?? -1, !!S.flip, S.k);
  const bre = (S.breathe ?? 0) * Math.sin(S.t * Math.PI * 2 / 3.2) * 0.4; S.hip = [(S.hip ?? [0, 0, 0])[0], (S.hip ?? [0, 0, 0])[1] + bre, (S.hip ?? [0, 0, 0])[2]];
  const R = rig(CHR.nora, S), Hd = headBlock(R, P, "nora", S, P.skin, P.skinS);
  const body = noraBody(R, P, S, costume);
  // arms
  const sleeve = day ? { sleeve: P.dress, sleeveS: P.dressS, skin: P.skin, skinS: P.skinS, sleeveEnd: 1, armW: [3.4, 3.0, 2.6], armWP: [3.4, 3.2, 3.5, 3.9, 2.7] } : { sleeve: P.gown, sleeveS: P.gownS, skin: P.skin, skinS: P.skinS, armW: [3.3, 3.2, 2.75], armWP: [3.3, 3.2, 3.4, 4.1, 2.75] };
  const cuffN = (side) => (wS, dir, w) => { const pp = [-dir[1], dir[0]]; let c = ""; for (const o of [0.7, 1.5, 2.3]) { const q = sub2(wS, mul2(dir, o)); c += `M${pt(add2(q, mul2(pp, w * 0.92)))} L${pt(sub2(q, mul2(pp, w * 0.92)))} `; } c = lineP(c, day ? P.dressS : P.gownS, 0.35, `opacity="0.9"`); if (side === "R" && !day) c += lineP(`M${pt(add2(wS, mul2(pp, w * 0.7)))} q${f(pp[0] * 0.8 + dir[0] * 1.8)},${f(pp[1] * 0.8 + dir[1] * 1.8 + 1.6)} ${f(pp[0] * 0.3 + dir[0] * 0.5)},${f(pp[1] * 0.3 + dir[1] * 0.5 + 4)}`, P.gown, 0.4) + inkP(`M${pt(add2(wS, mul2(pp, w * 0.7)))} q${f(pp[0] * 0.8 + dir[0] * 1.8)},${f(pp[1] * 0.8 + dir[1] * 1.8 + 1.6)} ${f(pp[0] * 0.3 + dir[0] * 0.5)},${f(pp[1] * 0.3 + dir[1] * 0.5 + 4)}`, 0.2); return c; };
  const arms = ["R", "L"].map((sd) => armSvg(R, sd, { ...sleeve, cuff: cuffN(sd) }));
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
const GR_BOD = [[114, 16.5], [108, 16.2], [100, 15.4], [93, 15.5], [88, 16]], GR_SKIRT = [[88, 16], [80, 17.6], [70, 18.8], [50, 21.6], [30, 24.6], [8, 27]];   // B4: shoulders 33, waistband h 88 32 wide, belly 35 at h 80, a bell skirt 54 at the hem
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
  for (let i = 0; i <= N; i++) { const s = Lb * i / N; braid.push(at(s)); W.push(lerp(3.5, 2.0, s / (T * 76 / 82))); }
  let s = "";
  const tubeD = tube(braid, W, { cap: 0.5 });
  s += merged([{ d: tubeD, fill: P.hair, shade: P.hairS }], { ink: 1.05 });
  // eleven bulges: chevron notches across the braid
  let chev = "";
  for (let i = 1; i <= 11; i++) {
    const u = i / 12 * (Lb / (T * 76 / 82)) * 0 + (i / 12), sPos = Lb * u, a = at(Math.max(0, sPos - 0.4)), b = at(sPos + 0.4), c = at(sPos), dd = sub2(b, a), l = len2(dd) || 1, tn = [dd[0] / l, dd[1] / l], nn = [-tn[1], tn[0]], w = lerp(3.5, 2.0, sPos / (T * 76 / 82)) * 0.8;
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
    // MISSING 7: S.hairComb { at 0-1 (the comb's place along the hair, root -> tip), smooth 0-1 }: the 10 cm behind the comb lie smooth, drawn together and sheened; the hair just ahead of it is pushed up
    // and ruffled; smooth 1 -> 0 after the stroke lets it spring back to its waves. No hairComb = unchanged.
    const hc = S.hairComb, cA = hc ? clamp(hc.at ?? 0) : 0, cS = hc ? clamp(hc.smooth ?? 0) : 0, zw = (u) => (cS > 0 ? cS * sm01((u - (cA - 10 / Lf)) / 0.05) * (1 - sm01((u - cA) / 0.04)) : 0), ahead = (u) => (cS > 0 ? cS * sm01((u - cA) / 0.04) * (1 - sm01((u - cA - 0.3) / 0.12)) : 0);
    const strandAt = (off, i, j) => { const u = j / 10, along = Lf * u, wob = Math.sin(u * Lf / 5 * Math.PI * 2 + i) * (0.6 * (1 - zw(u)) + 1.5 * ahead(u)); return add2(add2(base, mul2(dir, along)), mul2(nn, (off * u + wob * u) * (1 - 0.3 * zw(u)))); };
    for (let i = 0; i < 7; i++) { const off = (i - 3) / 3 * fanW, Pl = []; for (let j = 0; j <= 10; j++) Pl.push(strandAt(off, i, j)); fan += lineP(smoothD(Pl), i % 2 ? P.streak : P.hairS, 0.35, `opacity="0.85"`); }
    if (cS > 0.02) {   // the freshly combed ribbon: a pale sheen over the smooth zone and one bright line down its middle
      const j0 = Math.max(0, Math.floor((cA - 10 / Lf) * 10)), j1 = Math.min(10, Math.ceil(cA * 10)), L1 = [], R1 = [], M1 = [];
      for (let j = j0; j <= j1; j++) { L1.push(strandAt(-fanW, 0, j)); R1.push(strandAt(fanW, 6, j)); M1.push(strandAt(0, 3, j)); }
      if (L1.length > 1) fan += fillP(smoothD([...L1, ...R1.reverse()], true), P.streak, `opacity="${f(0.4 * cS)}"`) + lineP(smoothD(M1), "#ffffff", 0.5, `opacity="${f(0.75 * cS)}"`);
    }
    s = fan + s;
  }
  return { svg: s, back: "" };
}
function fringe(edge, outward, P, L = 6) {   // knotted cream fringe: ticks hanging off an edge polyline
  let d = "", dd = "";
  for (let i = 1; i < edge.length; i++) { const a = edge[i - 1], b = edge[i], l = len2(sub2(b, a)); for (let t = 0.5; t < l; t += 2.3) { const c = add2(a, mul2(sub2(b, a), t / l)); d += `M${pt(c)} L${pt(add2(c, mul2(outward, L * (0.7 + 0.3 * ((Math.floor(t * 3)) % 2)))))} `; } }
  return lineP(d, INK, 0.9) + lineP(d, P.check, 0.5);
}
function grannyBody(R, P, S) {
  const frontC = (h, la0, la1, ew, ed, n = 8) => { const o = []; for (let i = 0; i <= n; i++) o.push(R.scr(R.U(R.surf(lerp(la0, la1, i / n), h, grHw(h) + ew, grHd(h) + ed, 1)))); return o; };
  const facing = R.facing, sgF = facing >= 0 ? 1 : -1, seated = !!S.seated;
  const F = (lat, h, ew = 0, ed = 0, sg = 1) => R.scr(R.U(R.surf(lat, h, grHw(h) + ew, grHd(h) + ed, sg)));
  const rowG = (h, fb = true) => R.row(h, grHw(h), grHd(h), fb ? grFb(h) : 0);
  let dress = "", over = "", mid = "";
  const bodL = GR_BOD.map(([h]) => rowG(h).L), bodR = GR_BOD.map(([h]) => rowG(h).R).reverse();
  const topS = [[11.5, 117.4], [5.6, 120.4], [-5.6, 120.4], [-11.5, 117.4]].map(([la, h]) => R.sU([la, h, grFb(h)]));   // shoulders slope 25 deg to the neck
  const parts = [{ d: smoothD([...bodL, ...bodR, ...topS], true), fill: P.dress, shade: P.dressS, frac: 0.34 }];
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
  const panel = (m) => [[-5.0, 121.8], [-12.5, 119.6], [-18.8, 113.2], [-19.6, 104], [-16.4, 96.5], [-9, 91.4], [1.8, 88.6], [7.6, 91.4], [4, 98.4], [-0.6, 106.4], [-3.0, 114.4]].map(([la, h]) => shw(m * la, h));
  if (facing > -0.2) {
    for (const m of [1, -1]) {
      const pts = panel(m), d = smoothD(pts, true);
      over += form(d, P.shawl, P.shawlS, { sw: 1.2, frac: 0.36 }) + checkIn(d);
      const e = [shw(m * -19.6, 104), shw(m * -16.4, 96.5), shw(m * -9, 91.4), shw(m * 1.8, 88.6)];
      over += fringe(e, [0, 1], P, 7);
    }
  }
  if (facing < 0.25) {
    const bp = [[-20, 114], [-10, 119.8], [0, 120.4], [10, 119.8], [20, 114], [11, 92], [0, 70], [-11, 92]], back = bp.map(([la, h]) => shw(la, h, -1)), d = smoothD(back, true);
    over += form(d, P.shawl, P.shawlS, { sw: 1.2, frac: 0.36 }) + checkIn(d);
    if (Math.abs(Math.sin(R.yt * D2R)) < 0.8) over += fringe([back[4], back[5], back[6]], [0.5, 1], P, 7) + fringe([back[6], back[7], back[0]], [-0.5, 1], P, 7);
  }
  return { dress, over, F };
}
export function granny(st = {}, t = 0) {
  const S = { ...(GRANNY_POSES[st.pose] || {}), ...st }; S.t = st.t ?? t; S._id = "granny";
  if (Array.isArray(S.expr)) { S.exprState = S.expr[1]; S.expr = S.expr[0]; }
  const light = S.light ?? "W"; S.light = light; S.k = S.k ?? 10; S.W = wrap(S, S.t); resolveProps(S);
  S.lean = S.lean ?? 5;
  const P = palGranny(light);
  setLight(light, S.key ?? -1, !!S.flip, S.k);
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
  setLight(light, S.key ?? -1, false, S.k ?? 20);
  const e = faceFrom(who, S), hp = headParts(who, { ...S, yaw: S.yaw ?? 0, e }, P), k = S.k ?? 20;
  const neckD = who === "nora" ? [-3.1, 7.5] : [-3.4, 7.5];
  const neck = `<path d="M${neckD[0]},6 L${neckD[0] - 0.2},20 L${-neckD[0] + 0.2},20 L${-neckD[0]},6 Z" fill="${P.skin}" stroke="${INK}" stroke-width="1"/>`;
  const e2 = S.collar === false ? "" : (who === "nora" ? `<path d="M-9,20 Q0,17.5 9,20 L9,26 L-9,26 Z" fill="${P.gown}" stroke="${INK}" stroke-width="1"/>` : `<path d="M-10,20 Q0,17.5 10,20 L10,26 L-10,26 Z" fill="${P.shawl}" stroke="${INK}" stroke-width="1"/>`);
  const mirror = false;
  return { svg: `<g transform="translate(${f(S.x ?? 0)},${f(S.y ?? 0)}) scale(${f(k)})">${inkPx(hp.back + neck + e2 + hp.front, k)}</g>`, e };
}
export const noraHead = (st = {}) => headAlone("nora", st);
export const grannyHead = (st = {}) => headAlone("granny", st);

// ================================================================== EXPRESSION KEYS (spec sections 2 and 3; a key with several states is an array)
export const NORA_KEYS = {
  "N-frozen": [{ open: 1.35, look: 0, brIn: 0.55, mouth: "press", crease: 1, mw: 2.0 }, { open: 1.35, look: 0.8, brIn: 0.55, mouth: "press", crease: 1, mw: 2.0 }],
  "N-tears": [{ open: 1.3, wet: 1, lowerUp: 0.15, brIn: 0.6, brKnit: 0.7, mouth: "press", tears: 0.9 }, { open: 1.3, wet: 1, lowerUp: 0.15, brIn: 0.6, brKnit: 0.7, mouth: "tremble", mw: 1.0, tears: 1 }],
  "N-beam": { open: 1.0, lowerUp: 0.9, wet: 1, brIn: 0.3, mouth: "smile", mw: 3.2, teeth: 1, blush: 1.2 },
  "N-admire": { open: 0.95, cross: 0.3, look: 0.1, brL: 0.4, mouth: "rest", mw: 2.2, tongue: 1 },
  "N-guilty": [{ open: 1.0, look: 0.6, lookY: -0.7, brIn: 0.4, brOut: -0.3, mouth: "bite", mw: 2.2 }, { open: 1.0, look: 0, lookY: 0.8, brIn: 0.4, brOut: -0.3, mouth: "bite", mw: 2.2 }],
  "N-listen": [{ open: 1.0, look: 0.5, brIn: 0.3, brOut: 0.3, mouth: "open", mw: 0.8, mh: 0.3 }, { open: 1.0, lookY: 0.8, brIn: 0.3, brOut: 0.3, mouth: "open", mw: 0.8, mh: 0.3 }],
  "N-gasp": { open: 1.4, look: 0.5, brIn: 0.6, brOut: 0.6, mouth: "open", mw: 2.2, mh: 1.55 },
  "N-brave": [{ open: 1.15, look: 0.2, lookY: 0.4, brIn: -0.2, brOut: 0.3, mouth: "press", mw: 2.2 }, { open: 1.15, lowerUp: 0.5, look: 0.2, lookY: 0.4, brIn: -0.2, brOut: 0.3, mouth: "press", mw: 2.0 }],
  "N-terror": { open: 1.45, pupil: 0.36, brIn: 0.8, brOut: 0.8, mouth: "open", mw: 3.1, mh: 2.4, teeth: 1 },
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
  "n36-floor": { view: "3q", light: "E", seated: true, expr: "N-guard", hand: "simple", hip: [0, -61, 0], lean: 8, W: { R: [-7.5, 26, 22], L: [8, 28, 16] }, H: { R: "grip", L: "grip" }, legs: { R: { A: [11, 4.5, 14] }, L: { A: [17, 4.5, 4] } } },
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
export function noraBed(st = {}, t = 0) {   // FABLE B2 / F0: head tilted 20 deg, sunk 30 % in the pillow, neck 4 + the drawstring bow behind the quilt, a shallow-U hem, the near shoulder lifts the quilt 7, the left fist 7.2 wide over the green knot
  const S = { ...st }; S.k = S.k ?? 10; S.t = st.t ?? t;
  const light = S.light ?? "W", P = palNora(light, "night"); setLight(light, S.key ?? -1, false, S.k);
  const e = faceFrom("nora", S), kk = S.k, hp = headParts("nora", { ...S, yaw: S.yaw ?? 25, e, hairSwing: 0 }, P);
  const sit = clamp(S.sit ?? 0), hdx = 7 * sit, hdy = -12 * sit, rot = -20 + (S.tilt ?? 0) + 16 * sit, sh = (w) => [hdx * 0.6 * w, hdy * 0.6 * w];   // sit 0-1 (MISSING 10): the head rises 12 and moves 7 toward the foot, the shoulders follow at 60 %
  const sp = ([x, y], w) => [x + sh(w)[0], y + sh(w)[1]];
  let s = "";
  if (S.quilt) {
    s += `<rect x="-20" y="-8" width="43" height="29" rx="9" fill="#d9b98a" stroke="${INK}" stroke-width="1.1"/>`;   // pillow stand-in (the sets library owns the real one)
    s += `<ellipse cx="1.5" cy="2.5" rx="13.5" ry="14.5" fill="#b8956a" opacity="0.55"/>`;   // the dent: her head sunk 30 % into it
  }
  // hair fanned on the pillow behind her head: three broad wave lobes
  const fan = [[-3, -10], [-11, -14.5], [-17, -10], [-17.5, -2], [-15, 4], [-17, 11], [-10, 15], [-4, 12], [2, 14], [12, 10], [14, 2], [12, -8], [6, -12]];
  s += form(smoothD(fan, true), P.hair, P.hairS, { sw: 1.15, frac: 0.35 }) + lineP(smoothD([[-5, -10], [-12, -11], [-15.5, -5]]), P.sheen, 0.6) + lineP(smoothD([[-9, -3], [-13, 3], [-11, 9]]), P.hairS, 0.4, `opacity="0.8"`);
  s += `<g transform="translate(${f(hdx)},${f(hdy)}) rotate(${f(rot)})">${hp.back}</g>`;
  // neck 4 wide + the drawstring bow, both BEHIND the quilt; the near shoulder under the shawl
  s += merged([{ d: tube([[2.4 + hdx, 9 + hdy], sp([4.6, 16.5], 1)], [2.0, 2.2], { cap: 0.3 }), fill: P.skin, shade: P.skinS }], { ink: 1.0 });
  s += merged([{ d: smoothD([sp([-8, 20], 0.5), sp([-3, 15.5], 0.9), sp([4, 15], 1), sp([12, 13.5], 1), sp([20, 16], 0.8), sp([24, 26], 0.3), [-8, 30]], true), fill: P.gown, shade: P.gownS }], { ink: 1.1 });
  s += bowSvg(sp([4.8, 17.6], 1), 8, P.gown, P.gownS, 0.9);
  s += `<g transform="translate(${f(hdx)},${f(hdy)}) rotate(${f(rot)})">${hp.front}</g>`;
  // the green shawl over the near shoulder, its knot at the throat
  s += merged([{ d: smoothD([sp([-5, 20.5], 0.5), sp([0, 16.6], 0.9), sp([8, 15.2], 1), sp([14, 16.5], 1), sp([17, 21], 0.8), sp([12, 29], 0.4), [-3, 28]], true), fill: P.shawl, shade: P.shawlS }], { ink: 1.15 });
  s += lineP(vMarks([[-3, 27], [3, 28.4], [10, 27.6], [15.6, 23]], [6, 20], [0.9, 2.0]), P.shawlS, 0.3, `opacity="0.9"`);
  if (S.quilt) {   // grey stand-in for the sets' quilt: a shallow-U hem round the neck (0.55 head wide, 0.07 deep), the near shoulder lifts it 7
    const q = [[-20, 31], [-9, 25], [-3, 20.5], [0, 20.8], [3, 21.6], [6, 20.8], [9, 16.8], [13.5, 14.2], [19, 11.8], [25, 8.4], [32, 6], [42, 5], [42, 44], [-20, 44]].map(([x, y], i) => i < 12 ? [x + 14 * sit * (1 - Math.max(0, x) / 60), y + 15 * sit * (i > 1 ? 1 : 0.4)] : [x, y]);   // sit: the stand-in's edge slides down to the lap
    s += `<path d="${smoothD(q, true)}" fill="#5a6aa0" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/><path d="M26,24 Q36,20 46,26 M30,32 Q42,28 56,33" stroke="#44528a" stroke-width="0.8" fill="none"/>`;
  }
  // her left hand: a fist 7.2 wide, three lobes curled over the knot, the thumb across the top; the knot shows on both sides; the sleeve's cuff band in its shade
  const fc = sp([10.2, 17.2], 0.9);   // the left fist rides up with the shoulder
  s += merged([{ d: tube([[26, 28], sp([18, 23.6], 0.5), sp([12.8, 21], 0.9)], [3.4, 3.4, 2.8], { cap: 0.3 }), fill: P.gown, shade: P.gownS }], { ink: 1.1 });
  s += `<g transform="translate(${f(12.4 + sh(0.9)[0])},${f(21.4 + sh(0.9)[1])}) rotate(-32)"><rect x="-3.1" y="-1" width="6.2" height="2.1" rx="0.8" fill="${P.gownS}" stroke="${INK}" stroke-width="0.6"/></g>`;
  s += `<ellipse cx="${fc[0]}" cy="${fc[1] + 0.2}" rx="5.4" ry="2.6" fill="${P.shawl}" stroke="${INK}" stroke-width="0.8"/>` + lineP(`M${fc[0] - 4},${fc[1] + 1.6} q-1,2.4 -1.6,4.6 M${fc[0] + 4},${fc[1] + 1.6} q1.2,2.2 1.4,4.2`, P.shawl, 1.5) + lineP(`M${fc[0] - 5.2},${fc[1] + 0.4} l0.6,0.6 M${fc[0] + 5.2},${fc[1] + 0.4} l-0.6,0.6`, P.shawlS, 0.35);
  s += form(smoothD([[fc[0] - 3.6, fc[1] + 1.6], [fc[0] - 3.7, fc[1] - 1.2], [fc[0] - 1.8, fc[1] - 3.1], [fc[0] + 1.4, fc[1] - 3.2], [fc[0] + 3.6, fc[1] - 1.4], [fc[0] + 3.5, fc[1] + 1.8], [fc[0] + 0.2, fc[1] + 3.4]], true), P.skin, P.skinS, { sw: 1.0, frac: 0.35, rim: false });
  s += lineP(`M${fc[0] - 2.2},${fc[1] + 3} Q${fc[0] - 1.6},${fc[1] + 0.8} ${fc[0] - 2},${fc[1] - 1.4} M${fc[0] + 0.4},${fc[1] + 3.2} Q${fc[0] + 0.9},${fc[1] + 1} ${fc[0] + 0.4},${fc[1] - 1.2}`, P.skinS, 0.4);   // two inner lobe lines
  s += form(smoothD([[fc[0] - 3.8, fc[1] - 0.4], [fc[0] - 1.6, fc[1] - 2.6], [fc[0] + 2.2, fc[1] - 2.4], [fc[0] + 2.6, fc[1] - 1.2], [fc[0] - 1, fc[1] - 0.6]], true), P.skin, P.skinS, { sw: 0.8, frac: 0.3, rim: false });   // the thumb across the top
  if (S.lap && sit > 0.02) {   // the patchwork quilt slid to her lap: a bulge of 14 cm squares (the sets lib's colours) over her hips, dashed stitches, a hem fold
    const cols = ["#d99a3a", "#6a4a7a", "#3f5f9a", "#b8452f", "#cfae7c"], bx = 24 + 10 * sit, lapD = smoothD([[bx - 8, 40], [bx - 6, 26], [bx + 2, 19], [bx + 16, 17.5], [bx + 32, 19.5], [bx + 44, 26], [bx + 46, 40]], true), id = uid("lq");
    s += `<g opacity="${f(clamp(sit * 3))}"><clipPath id="${id}"><path d="${lapD}"/></clipPath><g clip-path="url(#${id})">` + [0, 1, 2, 3].flatMap((i) => [0, 1].map((j) => `<rect x="${f(bx - 10 + i * 14.5)}" y="${f(14 + j * 14.5)}" width="14.5" height="14.5" fill="${cols[(i + 2 * j) % 5]}" stroke="#f0dcb0" stroke-width="0.35" stroke-dasharray="1.3 1" stroke-opacity="0.75"/>`)).join("") + `<path d="${smoothD([[bx - 8, 30], [bx + 12, 27], [bx + 46, 31]])} L${f(bx + 46)},40 L${f(bx - 8)},40 Z" fill="#000" opacity="0.16"/></g><path d="${lapD}" fill="none" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/></g>`;
  }
  return { svg: `<g transform="translate(${f(S.x ?? 0)},${f(S.y ?? 0)}) scale(${f(kk)})">${inkPx(s, kk)}</g>`, A: {} };
}

// ================================================================== NORA'S PALMS (shot 29): both palms up, wrists and cuffs from the bottom edge; origin = between the wrists (cm)
export function noraPalms(st = {}) {
  const S = { ...st }, k = S.k ?? 30, light = S.light ?? "F", P = palNora(light, "night"); setLight(light, S.key ?? -1, false, k);
  const hs = 0.22, marks = S.palmMarks ?? 1;
  const hand = (cx, flip, nd, left) => {
    const w = [cx, -17], root = [cx - 0.6 * (flip ? -1 : 1), 14];
    const ao = { root: { x: root[0] * 5, y: root[1] * 5 }, hand: { x: w[0] * 5, y: w[1] * 5 }, scale: hs, sleeve: P.gown, skin: P.skin, pose: "open", look: "simple", owner: left ? "nora.palmL" : "nora.palmR", headH: 120 };
    let s = inkPx(attachedArm(ao), k * 0.2 * hs, { hand: true }).replace(/<g transform="translate\(([^)]*)\) rotate\(([^)]*)\) scale\(([^)]*)\)">/, (m, a, b, c) => m);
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
  return { svg: `<g transform="translate(${f(S.x ?? 0)},${f(S.y ?? 0)}) scale(${f(k)})">${inkPx(sv, k)}</g>`, A: {} };
}

// ================================================================== YOU (feet only, shots 40-41): the viewer's trainers seen from above; origin = between the feet, up the screen = forward
export function feet(st = {}) {
  const S = { ...st }, k = S.k ?? 20, step = clamp(S.step ?? 0), c = { can: "#2a2f4a", canS: "#1a1e36", rub: "#f0d9b0", rubS: "#b9a27c", den: "#27336b", denS: "#1a2250" };
  const foot = (x, y, rot, lead, sc = 1) => {
    const o = [[0, 13.5], [-3.6, 12.4], [-4.6, 8], [-4.6, 0], [-5.1, -5], [-4.6, -9.5], [-2.8, -12.7], [0, -13.5], [2.8, -12.7], [4.6, -9.5], [5.1, -5], [4.6, 0], [4.6, 8], [3.6, 12.4]];
    const d = smoothD(o, true), id = uid("ft");
    let s = `<g transform="translate(${f(x)},${f(y)}) rotate(${f(rot)})${sc !== 1 ? ` scale(${f(sc)})` : ""}">`;
    s += `<path d="${smoothD(o.map(([a, b]) => [a * 1.07, b * 1.03]), true)}" fill="${c.rub}" stroke="${INK}" stroke-width="1"/>`;   // the sole's edge, pale rubber
    s += `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${c.can}" stroke="${INK}" stroke-width="0.8"/><g clip-path="url(#${id})"><path d="M0,-14 L5.5,-14 L5.5,14 L2,14 Q2.4,0 0,-14 Z" fill="${c.canS}"/><path d="M-6,-13.4 L6,-13.4 L6,-6.3 Q0,-7.4 -6,-6.3 Z" fill="${c.rub}"/></g>`;   // toe cap: pale rubber
    s += `<path d="M-6,-6.3 Q0,-7.5 6,-6.3" stroke="${INK}" stroke-width="0.5" fill="none" opacity="0.8"/>`;
    s += `<path d="M-2.6,-4.4 Q0,-3.4 2.6,-4.4 L2.2,5 Q0,5.8 -2.2,5 Z" fill="${c.canS}" stroke="${INK}" stroke-width="0.5"/>`;   // tongue
    for (let i = 0; i < 5; i++) { const yy = -3.6 + i * 2.1; s += `<path d="M-3.2,${f(yy + 0.3)} L3.2,${f(yy - 0.4)}" stroke="${INK}" stroke-width="1.3" stroke-linecap="round"/><path d="M-3.2,${f(yy + 0.3)} L3.2,${f(yy - 0.4)}" stroke="${c.rub}" stroke-width="0.8" stroke-linecap="round"/>`; }   // flat laces
    s += `<path d="M-4.3,7.4 Q0,9.6 4.3,7.4" stroke="${INK}" stroke-width="0.5" fill="none" opacity="0.7"/>`;
    // denim: the hem turned up once, wet at the edge; the leg runs off the bottom of the frame
    s += `<path d="M-6.8,6.5 L6.8,6.5 L7.4,34 L-7.4,34 Z" fill="${c.den}" stroke="${INK}" stroke-width="1.1"/><path d="M3.4,6.5 L6.8,6.5 L7.4,34 L2.8,34 Z" fill="${c.denS}"/><path d="M-6.9,6.5 Q0,8.8 6.9,6.5 L7.1,11.4 Q0,13.8 -7.1,11.4 Z" fill="#33449a" stroke="${INK}" stroke-width="0.9"/>`;
    return s + `</g>`;
  };
  let s = "";
  if (S.fy) s = foot(-6, S.fy[0], S.rot?.[0] ?? 0, true, 1 + 0.1 * (S.lift?.[0] ?? 0)) + foot(6, S.fy[1], S.rot?.[1] ?? 0, false, 1 + 0.1 * (S.lift?.[1] ?? 0));   // Sol r1 item 4 (shot 40): fy [left, right] = each shoe's y in cm (planted shoes slide back with the pavement), lift [l, r] 0-1 swells the shoe in the swing
  else if (S.pose === "stop") s = foot(-6.5, -6, -2, true) + foot(6.5, 5, 4, false);
  else { const a = step * 2 - 1; s = foot(-6, 9 + 11 * a, -2 * a, true) + foot(6, 9 - 11 * a, 2 * a, false); }
  return { svg: `<g transform="translate(${f(S.x ?? 0)},${f(S.y ?? 0)}) scale(${f(k)})">${inkPx(s, k)}</g>`, A: {} };
}

// ================================================================== THE BANSHEE (spec section 1; round 2 + FABLE-CHECK sections C / F0, 3 Dec 2026). Prefix BB.
// USAGE (the director reads this block, not the code). Units cm; line widths are screen px turned into cm by the figure's k (thin ink at any size).
//   light   'S' sheet | 'N' night outside, moon | 'G' at the glass from inside (fire from below: the third tone) | 'D' day mist | 'O' the open gap
//           (fire straight on her: fill #ddd6c6, light #ffd89a, shade #6f6a9c) | 'X' the far shape (two tones: pale #c9d6ea + cloak #7f93c8, no face)
//   face fields (any call that draws her face): wail 0-1 (0 shut, .33 upper teeth, .5 lower teeth, 1 the scream), eyeOpen (1.0 = rest: 1.9 high;
//           the wail adds up to 0.45: 1.25 at wail .5, 1.45 at 1), look -1..1, lookY -1..1, lowerUp 0-1, tear [ph, ph] (running tear per eye, 0-1,
//           -1 = none; default runs from t), expr 'B-watch' | 'B-keen' | 'B-wail' | 'B-scream' (wail 0 / .15 / .5 / 1)
//   HAIR (C1 / C2): every hair is a MASS in flat fill: ink only on its outline and on the 5-7 loose locks breaking away at its outer and lower edge,
//           strand lines inside (2 px, the strand colour, unevenly spaced so they cluster), shade = long tapering wedges (about 30 %), loose locks
//           taper 2.5-4 -> 0.6 with one bead 0.8 x 1.3; everything hangs plumb; hairDrift bends it as a smooth wave only.
//   banshee(st)      the whole figure. ORIGIN = the hem's BACK point on the ground (screen px st.x, st.y), k px per cm (default 4).
//                    state: 'sheet' (default, turnaround only) | 'window' (shot 3) | 'glide' (13, 27) | 'far' (26, 42): FABLE C5 side-view targets,
//                    x = cm ahead of the hem's back point, h = height: BANSHEE_STATES[state] = { hump: [x, h], col: [x, h] (collar + brooch),
//                    neck: deg (- = below level; drawn 12 long, 9 -> 6.5 wide), head: [x, h] (centre), crown: h, headTilt }; posture: {...} overrides.
//                    view 'front' | '3q' | 'side' | 'back' | yaw deg (0 = at the camera, 90 = facing screen-right: her RIGHT side is near);
//                    trueSide true: profile distances stay true at any yaw (x = fwd + lat cos yaw; shot 3: 20 deg behind profile = yaw 110).
//                    W { R, L } wrist targets [lat (+ = her left), h, x]  (default: hanging, sheet fingertips h 55); E { R, L } elbow pole hints;
//                    hand { R, L } BH1-BH9 (BH9); handTurn { R: { yaw, pitch, roll } }; HA { R, L } wrist bend deg; curl { R: [3] }.
//                    headTurn, headTilt (deg), t, hairDrift 0-1 (1), warmRim colour (+ warmSide +-1: rims forehead, nose, the front curtain, the
//                    forearms), moon rim on the hump and back in 'N', mist 0-1 (bands over her lowest part), owner (armcheck / headcheck).
//                    Arms 36 / 44, hand 27, the elbow bends back; a raised arm is drawn over the cape. Hair, front head: two plumb curtains (9 wide
//                    each at the chest, 45 % of her width at most) + two thin locks over the near shoulder; side / back head (face yaw 62-180): ONE
//                    mass from the skull behind the ear, plumb to the ground, parted into wet locks below, the face clear (closes over it 118-136).
//                    Cape and cloak hems: uneven tongues (fixed counts); the cloak's dark tears rise from the hem; the hump and back are clean cloak.
//                    Returns { svg, A: { head, R, L (wrists, screen px), m: measures in cm: hump, crown, face, collar, tips (fingertip h) } }.
//   bansheeFar(st)   = banshee({ state: 'far', light: 'X', mist: 0.35 }): 220 px tall = k 1.07.
//   bansheeHead(st)  head + neck + collar + brooch (close shots, sheets). ORIGIN = head centre. k (12), view / yaw, headTilt, light, hairLen
//                    (62: cm below the skull top), body (true: the cloak's shoulders and the hood roll), faceLock (+1: the lock over the screen-right brow).
//   bansheeGlass(st) her face pressed on the window glass seen from inside (frame 0; shots 1, 2, 30-37). ORIGIN = the face centre, k (17 = frame 0:
//                    the face 349 x 510 px). pane { x0, y0, x1, y1 } screen px of the clear pane (or win = room().window), sillY (screen px of the
//                    sill's top edge, default pane y1 - 3.5 cm), press 0-1, fog 0-1 (the ring round the lips), hairSpread 0-1 (only the curtain's
//                    lower corners: 18 cm out at the sill at 0.55, 21 at 0.7, 20 cm per unit, the pane edge at 1.0), tendrils (shot 30 ONLY: 6-8
//                    thin tendrils creep sideways, grown by spread 0.2-1), faceLock (+1), recede 0-1, glassLight 0-1, headTilt deg (frame 0: -12).
//                    Draw it inside the window's aperture clip, between r.outside and r.back.
//   bansheeHand(st)  a close hand: x, y (screen px of the wrist), k (14), ang (deg the fingers point, 0 = up the screen), pose BH1-BH9, light, ts
//                    (thumb side -1 / +1), flip, fore (cm of bare forearm, 14), sleeve (torn strips), curl [3], lift [3], arch, snap 0-1 (BH4 -> BH5),
//                    comb (silverComb options) + combRot, press 0-1 (pale pads, no outline), rose, turn { yaw, pitch, roll }.
//                    Palm 10 x 11 (6.5 at the wrist), lobes 16 / 17 / 15 (3.2 -> 2.4, touching 5.5, 4 deg apart, soft bends 8 / 12 / 15 deg),
//                    thumb 9 x 2.6 at 20-30 deg; forearm 5 at the wrist -> 7.5 at 15 up with a wrist bump. GRIP: BH5 holds the comb at its back.
//   bansheeDay(st)   the day lure (shot 8): seated on the 40 cm stone, back to us. ORIGIN = the ground under the stone's centre. rake 0-1 (BH7 at the
//                    temple -> hip), headTurn 0-30, sheet (80: cm of hair across the bank), t, hairDrift, mist.
const BBC = {
  S: { skin: "#d4dcd6", skinS: "#8ea0a6", hair: "#eef3f8", hairS: "#b4c2de", strand: "#8d9cc4", hl: "#ffffff", cloak: "#75808f", cloakS: "#4b5368", soak: "#3b4258", gown: "#b9c2bd", gownS: "#8794a0",
    ball: "#c58a8a", wedge: "#8f2630", lid: "#a3202b", iris: "#f3f8f2", ring: "#4d6a70", pupil: "#0b0710", halo: 0, lips: "#8b7a8e", gums: "#4a1f30", inside: "#170a1e", teeth: "#cfc9b4", teethS: "#8f8a7c", tongue: "#6b4a66",
    nail: "#5b6472", crack: "#1f2430", chip: "#aab3bf", brooch: "#c9d2de", broochS: "#6f7c98", glint: "#ffffff", tear: "#ffffff", moon: null, thin: null },
  N: { skin: "#c6d3ea", skinS: "#7f8fc2", hair: "#e6efff", hairS: "#a3b3e6", strand: "#7686c8", hl: "#ffffff", cloak: "#667bb0", cloakS: "#3c4a84", soak: "#2a3468", gown: "#a9b8de", gownS: "#7383bf",
    ball: "#b97f95", wedge: "#84264a", lid: "#9a2040", iris: "#f4f9ff", ring: "#4a5c8c", pupil: "#0b0710", halo: 0.22, lips: "#7d78a8", gums: "#3a1a44", inside: "#120a22", teeth: "#b9c0d8", teethS: "#7e86ac", tongue: "#5a4878",
    nail: "#4f5c8a", crack: "#1a2048", chip: "#a3b3e6", brooch: "#bccaf0", broochS: "#6272b0", glint: "#ffffff", tear: "#e6f2ff", moon: "#e6f2ff", thin: "#b8798c" },
  G: { skin: "#c9d2dc", skinS: "#6f7fb4", skinL: "#dfe6ff", hair: "#e9eef6", hairS: "#9aa8d8", hairL: "#e8eeff", strand: "#7686c8", hl: "#f4f7ff", cloak: "#5c6fa6", cloakS: "#34407a", cloakL: "#b98a66", soak: "#2a3468",
    gown: "#a9b8de", gownS: "#7383bf", gownL: "#e6c9a0", ball: "#cf8f86", wedge: "#962a2e", lid: "#b3262a", iris: "#fff6e0", ring: "#5a5a70", pupil: "#0b0710", halo: 0.22, lips: "#a8838a", gums: "#5a2030", inside: "#1a0a1c",
    teeth: "#e0cfa8", teethS: "#9a8a78", tongue: "#70485e", nail: "#4f5c8a", crack: "#1a2048", chip: "#a3b3e6", nailL: "#b98a66", brooch: "#bccaf0", broochS: "#6272b0", glint: "#ffe2b0", tear: "#ffe2b0", moon: "#bfe0ff", thin: "#b8798c" },
};
BBC.D = { ...BBC.S, skin: "#dfe3d8", skinS: "#aab5a8", hair: "#f3f4ec", hairS: "#c9cfc4", strand: "#aab3a6", hl: "#ffffff", cloak: "#8f9a90", cloakS: "#69766e", soak: "#69766e", gown: "#cfd5c8", gownS: "#a3ad9f",
  nail: "#6b7470", crack: "#2a302c", chip: "#b9c0b4", brooch: "#d5dad2", broochS: "#8f9a90", tear: "#ffffff" };
export function bansheePal(light = "S", o = {}) {
  const base = light === "O" ? "G" : light === "X" ? "N" : light;
  const P = { ...(BBC[base] ?? BBC.S), light };
  if (light === "O") Object.assign(P, { skin: "#ddd6c6", skinS: "#6f6a9c", skinL: "#ffd89a", hair: "#f1ead8", hairS: "#9a98c0", hairL: "#ffe6b8", strand: "#8a86b4" });
  if (light === "X") { const pa = "#c9d6ea", cl = "#7f93c8"; Object.assign(P, { skin: pa, skinS: pa, hair: pa, hairS: pa, strand: pa, hl: pa, gown: pa, gownS: pa, cloak: cl, cloakS: cl, soak: cl, nail: pa, crack: pa, chip: pa, brooch: cl, broochS: cl, moon: null, thin: null, far: true }); }
  if (light === "D" && o.wet) Object.assign(P, { soak: "#55615a", hairS: "#b9c1b6" });
  const gl = clamp(o.glassLight ?? 1);
  if (P.skinL) { P.skinL = mix(P.skin, P.skinL, gl); P.hairL = mix(P.hair, P.hairL, gl); if (P.gownL) P.gownL = mix(P.gown, P.gownL, gl); if (P.cloakL) P.cloakL = mix(P.cloak, P.cloakL, gl); }
  if (gl < 1 && P.skinL && light !== "O") P.glassLight = gl;
  P.fog = "#dfe9f5";
  P.press = light === "G" ? "#dfe6ee" : mix(P.skin, "#ffffff", 0.4);   // pressed patches: 18 % lighter than the skin
  return P;
}
PAL.banshee = bansheePal;
// the spec's face keys and the FABLE C5 posture states (side view: x = cm ahead of the hem's back point, h = height)
export const BANSHEE_KEYS = {
  "B-watch": { wail: 0, eyeOpen: 1 }, "B-keen": { wail: 0.15, eyeOpen: 1 }, "B-wail": { wail: 0.5, eyeOpen: 1 }, "B-scream": { wail: 1, eyeOpen: 1 },
};
export const BANSHEE_STATES = {
  sheet: { hump: [22, 171], col: [33, 157], neck: -15, head: [50, 157], crown: 172 },
  window: { hump: [40, 158], col: [52, 136], neck: -72, head: [61, 127], crown: 142 },
  glide: { hump: [26, 168], col: [37, 154], neck: 0, head: [54, 157], crown: 172 },
  far: { hump: [14, 178], col: [22, 168], neck: 75, head: [30, 190.9], crown: 205, headTilt: 20 },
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
const resample = (P, n) => { const L = plen(P), tot = L[L.length - 1] || 1e-6, o = []; for (let j = 0; j < n; j++) o.push(atLen(P, L, tot * j / (n - 1))[0]); return o; };
const smC = (P) => smoothD(P).replace(/^M[^C]*/, "");   // the C-segments of an open spline through P (no M)
const interpY = (pts, y) => { for (let i = 1; i < pts.length; i++) if (pts[i][1] >= y) { const a = pts[i - 1], b = pts[i], u = (y - a[1]) / Math.max(1e-6, b[1] - a[1]); return lerp(a[0], b[0], clamp(u)); } return pts[pts.length - 1][0]; };
// a drop (r cm) hanging or falling; the wet highlight on the light side
function dropSvg(x, y, r, P, C, fall = 0) {
  const ry = r * (1.25 + 0.6 * fall);
  return `<path d="M${f(x)},${f(y - ry * 1.5)} Q${f(x + r * 1.05)},${f(y - ry * 0.1)} ${f(x)},${f(y + ry)} Q${f(x - r * 1.05)},${f(y - ry * 0.1)} ${f(x)},${f(y - ry * 1.5)} Z" fill="${mix(P.hair, "#ffffff", 0.4)}" stroke="${P.strand}" stroke-width="${f(C.iw * 0.6)}" opacity="0.95"/>` + circ(x - r * 0.3 * Z.sh, y - ry * 0.05, r * 0.28, P.hl);
}
// one bead on a lock's tip: 0.8 x 1.3 (s scales it)
const beadSvg = (x, y, P, C, s = 1) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(0.4 * s)}" ry="${f(0.65 * s)}" fill="${mix(P.hair, "#ffffff", 0.5)}" stroke="${P.strand}" stroke-width="${f(Math.min(0.12 * s, C.iw * 0.7))}"/>` + circ(x - 0.13 * s, y - 0.2 * s, 0.13 * s, "#ffffff");
// a loose lock: tapered (w0 -> w1 full widths), ink outline, one strand line, a bead on the pointed tip
function looseLock(pts, w0, w1, P, C, o = {}) {
  const n = pts.length; if (n < 2) return "";
  const W = pts.map((_, i) => lerp(w0 / 2, w1 / 2, 1 - Math.pow(1 - i / (n - 1), 2.6)));
  W[n - 1] = Math.max(0.04, w1 * 0.2);
  const d = tube(pts, W, { cap: 0.3 });
  let s = `<path d="${d}" fill="${o.fill ?? P.hair}" stroke="${INK}" stroke-width="${f(o.ink ?? C.iw)}" stroke-linejoin="round"/>`;
  if (n > 2) s += lineP(smoothD(pts.slice(0, n - 1).map((p, i) => [p[0] + W[i] * 0.3, p[1]])), o.strand ?? P.strand, Math.max(0.05, 1.6 / C.k), `opacity="0.85"`);
  if (o.bead !== false) { const e = pts[n - 1], dv = nrm2(sub2(pts[n - 1], pts[n - 2])); s += beadSvg(e[0] + dv[0] * 0.45, e[1] + dv[1] * 0.45 + 0.35, P, C, o.beadK ?? 1); }
  return s;
}
// ONE wet hair mass (FABLE C2). A0 = the inner edge, B0 = the outer edge, both top -> bottom (cm); the top closes straight (or both start at one
// point: the parting). o: n strand lines (14-18 close, 6-8 full figure), seed, tips (bottom tips, true), nTips, tipLen, beads (beads on the
// longest bottom tips), breaks (loose locks at the outer and lower edge, 6), breakLen, breakFrom (0.4 of the edge), breakK, light { y, col }
// (the warm band below y: one shape with a wavy top), fill, shade, strand, inkTop (true), sway (loose-lock drift, cm), t, notch (cm: the gaps between
// the bottom tips rise this far, 0.45-1.25 x, so the lower mass parts into separate wet locks; default 0).
// Returns { svg, tips: [bottom tip points], ends: [loose-lock tips] }.
function curtainSvg(A0, B0, P, C, o = {}) {
  const N = o.N ?? 40, A = resample(A0, N), Bo = resample(B0, N), sd = o.seed ?? 1, px = 1 / C.k;
  const fill = o.fill ?? P.hair, shade = o.shade ?? P.hairS, strand = o.strand ?? P.strand;
  const a = A[N - 1], b = Bo[N - 1], tl0 = o.tipLen ?? 4, tips = [], ends = [];
  let bot = "";
  if (o.tips === false) bot = ` L${pt(b)}`;
  else {
    const m = o.nTips ?? 6, us = []; let acc0 = 0;
    for (let i = 0; i < m; i++) { acc0 += 0.55 + hash(sd * 3.1 + i) * 0.9; us.push(acc0); }
    const tot0 = acc0 + 0.5, dn = o.tipDir ?? (() => [0, 1]);
    let prev = a;
    us.forEach((uu, i) => {
      const u = uu / tot0, p = mid2(a, b, u), tl = tl0 * (0.2 + 1.5 * Math.pow(hash(sd * 7.7 + i), 1.6)), dv = dn(u), q = [p[0] + dv[0] * tl, p[1] + dv[1] * tl];
      const nU = (uu + (i + 1 < m ? us[i + 1] : tot0)) / 2 / tot0, notch = mid2(a, b, nU), nq = [notch[0], notch[1] - tl0 * 0.08 * hash(sd + i * 4.3) - (o.notch ? o.notch * (0.45 + 0.8 * hash(sd * 9.1 + i)) : 0)];   // o.notch: deep gaps that split the mass into locks (the figure)
      const c1 = [lerp(prev[0], q[0], 0.75), lerp(prev[1], q[1], 0.35)], c2 = [lerp(q[0], nq[0], 0.25), lerp(q[1], nq[1], 0.65)];
      bot += ` Q${pt(c1)} ${pt(q)} Q${pt(c2)} ${pt(nq)}`; tips.push(q); prev = nq;
    });
    bot += ` L${pt(b)}`;
  }
  const Br = Bo.slice().reverse();
  const open = `M${pt(A[0])} ${smC(A)}${bot} ${smC(Br)}`, d = open + " Z";
  const id = uid("bh");
  let s = `<path d="${d}" fill="${fill}"/><clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">`, pre = "";
  const xs = [...A, ...Bo].map((p) => p[0]), xa = Math.min(...xs) - 6, xb = Math.max(...xs) + 6;
  if (o.light) { const { y, col } = o.light, w = []; for (let x = xa; x <= xb; x += 1.2) w.push([x, y + 0.9 * Math.sin(x * 0.45 + sd) + 0.5 * Math.sin(x * 1.17 + 2 * sd)]); s += fillP(`M${w.map(pt).join(" L")} L${f(xb)},${f(y + 900)} L${f(xa)},${f(y + 900)} Z`, col); }
  // strand positions: uneven gaps (0.6 .. 2.4) so the lines cluster into locks
  const nS = o.n ?? 16, g = [];
  for (let i = 0; i <= nS; i++) g.push(0.6 + 1.8 * Math.pow(hash(sd * 11.3 + i * 1.7), 1.7));
  const gt = g.reduce((x, y) => x + y, 0), qs = []; let acc = 0;
  for (let i = 0; i < nS; i++) { acc += g[i]; qs.push(acc / gt); }
  const at = (q, j) => mid2(A[j], Bo[j], q);
  // shade: long tapering wedges in the widest gaps (about 30 % of the area)
  g.map((v, i) => [v, i]).sort((x, y) => y[0] - x[0]).slice(0, Math.max(1, Math.round((nS + 1) * (o.shadeFrac ?? 0.4)))).forEach(([, i]) => {
    const qa = i ? qs[i - 1] : 0, qb = i < nS ? qs[i] : 1, qc = (qa + qb) / 2, hw = (qb - qa) / 2 * 0.98;
    const j0 = Math.round(N * (0.02 + 0.2 * hash(sd * 4.4 + i))), j1 = Math.min(N - 1, Math.round(N * (0.74 + 0.3 * hash(sd * 6.6 + i))));
    if (j1 - j0 < 4) return;
    const L = [], R = [];
    for (let j = j0; j <= j1; j++) { const v = (j - j0) / (j1 - j0), wv = Math.pow(Math.sin(Math.PI * Math.min(v, j1 === N - 1 ? 0.5 + v * 0.5 : v)), 0.5) * hw; L.push(at(qc - wv, j)); R.push(at(qc + wv, j)); }
    s += fillP(smoothD([...L, ...R.reverse()], true), shade);
  });
  const sw = Math.max(0.05, (o.strandPx ?? 2) * px);
  qs.forEach((q, i) => {
    const j0 = hash(sd * 2.3 + i) < 0.3 ? Math.round(N * 0.3 * hash(sd + i * 3.7)) : 0, pts = [];
    for (let j = j0; j < N; j++) pts.push(at(q, j));
    const e = pts[pts.length - 1], near = tips.find((tp) => Math.abs(tp[0] - e[0]) < 1.4);
    if (near) pts.push(near);
    s += lineP(smoothD(pts), strand, sw, `opacity="${o.strandOp ?? 0.9}"`);
  });
  s += `</g>`;
  s += o.inkTop === false ? inkP(open, o.ow ?? C.ow) : o.inkSides ? inkP(`M${pt(A[0])} ${smC(A)}`, o.ow ?? C.ow) + inkP(`M${pt(b)} ${smC(Br)}`, o.ow ?? C.ow) : inkP(d, o.ow ?? C.ow);
  // beads on the longest bottom tips
  if (o.beads) tips.slice().sort((p, q) => q[1] - p[1]).slice(0, o.beads).forEach((q) => { s += beadSvg(q[0], q[1] + 0.45, P, C, o.beadK ?? 1); ends.push([q[0], q[1] + 1.1]); });
  // loose locks: 2 of 3 from the outer edge (its lower part), the rest from the bottom tips; each hangs plumb from where it leaves
  const nb = o.breaks ?? 6;
  for (let i = 0; i < nb; i++) {
    const edge = i % 3 !== 2 || !tips.length;
    let root, out;
    if (edge) {
      const ne = Math.ceil(nb * 2 / 3), j = Math.min(N - 3, Math.round(lerp(N * (o.breakFrom ?? 0.4), N - 3, (Math.floor(i * 2 / 3) + 0.15 + 0.7 * hash(sd + i * 2.1)) / ne)));
      root = Bo[j]; const tv = nrm2(sub2(Bo[Math.min(N - 1, j + 1)], Bo[Math.max(0, j - 1)])); out = [-tv[1], tv[0]];
      if (v2dot(out, sub2(Bo[j], A[j])) < 0) out = [-out[0], -out[1]];
    } else { const tp = tips[(i * 2 + 1) % tips.length]; root = [tp[0], tp[1] - tl0 * 0.5]; out = [0, 0]; }
    const L = (o.breakLen ?? 9) * (0.55 + 0.9 * hash(sd * 5.5 + i)), w0 = lerp(2.5, 4, hash(sd + i * 9.1)) * (o.breakK ?? 1);
    const p0 = [root[0] - out[0] * 2.2, root[1] - 2.5], p1 = [root[0] + out[0] * 0.5, root[1] + 0.8], pts = [p0, p1];
    for (let q = 1; q <= 7; q++) { const v = q / 7, sw2 = (o.sway ?? 0) * Math.sin(2 * Math.PI * ((o.t ?? 0) / 5.5 + hash(sd + i)) + v * 2.2) * v; pts.push([p1[0] + out[0] * (0.5 + (o.breakLean ?? 0.08) * L) * v * v + sw2, p1[1] + L * v]); }
    pre += looseLock(pts, w0, 0.6 * (o.breakK ?? 1), P, C, { fill: o.light && pts[pts.length - 1][1] > o.light.y + 2 ? o.light.col : i % 3 === 1 ? mix(fill, shade, 0.6) : mix(fill, shade, 0.25), beadK: o.beadK, strand });
    ends.push(pts[pts.length - 1]);
  }
  return { svg: pre + s, tips, ends, d };
}
// the slow travelling wave with no wind (hairDrift): offset (cm) at arc length s of lock i; amplitude 0 at the root, 5 at mid, 9 near the ground
function driftAt(i, s, L, t, amt, seed = 0) {
  const ph = hash(i * 17.3 + seed) * Math.PI * 2, A = s < L / 2 ? 5 * (s / (L / 2)) : 5 + 4 * ((s - L / 2) / (L / 2));
  return amt * A * Math.sin(2 * Math.PI * (s / 90 - t / 6) + ph);
}

// ---------------------------------------------------------------- the face (front / 3q), skull-top coords: x right, y down from the skull top (chin 30 shut, 41 at wail 1)
// wail 1 (C4): 20.5 at the cheekbones, 15 at the mouth corners, 9.5 at the jaw corners, chin an arc of radius 4.5, cheekbone -> chin slightly HOLLOW
const BB_OUT0 = [[0, 0], [5.4, 0.9], [8.5, 3.2], [9.9, 7], [10.2, 11], [10.25, 15], [10.0, 17.5], [9.3, 20.0], [8.4, 22.4], [7.4, 24.6], [6.2, 26.6], [4.8, 28.2], [2.7, 29.5]];
const BB_OUT1 = [[0, 0], [5.4, 0.9], [8.5, 3.2], [9.9, 7], [10.2, 11], [10.25, 15], [9.75, 17.5], [8.6, 20.5], [7.55, 23], [6.6, 26], [5.7, 29.5], [4.75, 35.5], [2.9, 39.6]];
const bbHalf = (w) => [...BB_OUT0.map((p, i) => [lerp(p[0], BB_OUT1[i][0], w), lerp(p[1], BB_OUT1[i][1], w)]), [0, 30 + 11 * w]];
const faceHalf = (y, w) => interpY(bbHalf(w), y);
function bbOutline(w, s) {
  const as = Math.abs(s), sh = (x, y) => [x * (x * s > 0 ? 1 - 0.14 * as : 1 + 0.03 * as) + 3.2 * s * clamp((y - 15) / 15), y];
  const R = bbHalf(w).slice(0, -1);
  return [...R.map(([x, y]) => sh(x, y)), sh(0, 30 + 11 * w), ...R.slice(1).reverse().map(([x, y]) => sh(-x, y))];
}
// the eye (C3): a shade socket 7.5 x 4.6 from the brow to 1.2 under the lower lid; opening 1.9 x open; iris r 1.05 with a 0.36 ring, pupil 0.28
function bbEye(cx, cy, hw, side, e, P, C, G) {
  const op = Math.max(0.45, e.open), H = 1.9 * op, up = H * 0.55, dn = H * 0.45 + 0.2 * e.wail - 0.1 * (e.lowerUp ?? 0) * (side * (e.look ?? 0) > 0 ? 1 : 0.4);
  const xi = cx - side * hw, xo = cx + side * hw, yi = cy - 0.15, yo = cy + 0.15, kU = 1.33, kD = 1.33;
  const upper = `M${f(xi)},${f(yi)} C${f(xi + side * hw * 0.45)},${f(cy - up * kU)} ${f(xo - side * hw * 0.6)},${f(cy - up * kU)} ${f(xo)},${f(yo)}`;
  const lower = `M${f(xo)},${f(yo)} C${f(xo - side * hw * 0.45)},${f(cy + dn * kD)} ${f(xi + side * hw * 0.55)},${f(cy + dn * kD)} ${f(xi)},${f(yi)}`;
  const almond = upper + " " + lower.replace(/^M[^C]*/, "") + " Z";
  let s = "";
  const lidLow = cy + dn, sb = lidLow + 1.2, st = sb - 4.6 - 0.3 * e.wail, sx = cx + side * 0.25;
  const sock = smoothD([[sx - side * 3.55, cy - 0.2], [sx - side * 2.9, st + 1.0], [sx - side * 0.6, st], [sx + side * 2.2, st + 0.35], [sx + side * 3.75, cy - 0.5], [sx + side * 3.3, cy + 1.0], [sx + side * 1.4, sb], [sx - side * 1.2, sb - 0.1], [sx - side * 3.1, cy + 1.1]], true);
  s += fillP(sock, G ? P.skinS : mix(P.skin, P.skinS, 0.85));
  s += fillP(`M${f(xi - side * 0.3)},${f(yi + 0.3)} C${f(xi + side * hw * 0.5)},${f(cy + dn * kD + 0.6)} ${f(xo - side * hw * 0.25)},${f(cy + dn * kD + 0.5)} ${f(xo + side * 0.4)},${f(yo + 0.25)} C${f(xo - side * hw * 0.3)},${f(cy + dn * kD + 0.15)} ${f(xi + side * hw * 0.5)},${f(cy + dn * kD + 0.15)} ${f(xi - side * 0.3)},${f(yi + 0.3)} Z`, mix(P.lid, P.skinS, 0.35));   // raw rim under the eye
  const lk = cl(e.look ?? 0, -1, 1), ix = cx + lk * (hw - 1.25), iy = cy - cl(e.lookY ?? 0, -1, 1) * 0.42;
  if ((P.halo ?? 0) > 0 && (e.glow ?? 1) > 0) s += circ(ix, iy, 1.75, P.iris, `opacity="${f(0.22 * (e.glow ?? 1))}"`);
  const id = uid("be");
  s += `<clipPath id="${id}"><path d="${almond}"/></clipPath><g clip-path="url(#${id})">`;
  s += fillP(almond, P.ball);
  s += fillP(`M${f(xi)},${f(yi)} L${f(xi + side * hw * 0.42)},${f(cy - 2)} L${f(xi + side * hw * 0.42)},${f(cy + 2)} Z`, P.wedge) + fillP(`M${f(xo)},${f(yo)} L${f(xo - side * hw * 0.42)},${f(cy - 2)} L${f(xo - side * hw * 0.42)},${f(cy + 2)} Z`, P.wedge);
  s += circ(ix, iy, 1.05, P.ring) + circ(ix, iy, 0.69, P.iris) + circ(ix, iy, 0.28, P.pupil) + circ(ix - 0.3, iy - 0.32, 0.12, "#ffffff");
  s += lineP(upper, P.wedge, 0.5, `opacity="0.5" transform="translate(0,0.22)"`);
  s += `</g>`;
  s += lineP(upper, P.lid, 0.4) + lineP(lower, P.lid, 0.42) + lineP(lower, "#ffffff", 0.1, `opacity="0.7" transform="translate(0,-0.18)"`);
  s += inkP(upper, C.iw * 1.15) + inkP(lower, C.iw * 0.55, `opacity="0.7"`);
  return s;
}
// the mouth opening (C4): an arch. Top = the upper lip, a shallow curve 9 wide narrowing to 7; bulging sides; bottom = the lower lip, a U of radius 3.5.
const bbMouthG = (w) => { const a = lerp(9, 7, clamp(w / 0.8)) / 2, yt = 23.25 - 1.6 * w, h = 13 * w; return { a, yt, h, yb: yt + h }; };
function bbMouthPts(a, yt, yb, X, grow = 0) {
  const A = a + grow, t = yt - grow, b = yb + grow, h = Math.max(0.2, b - t), r = Math.min(3.5 + grow, h * 0.62);
  const R = [[0, t - 0.45], [A * 0.55, t - 0.3], [A * 0.93, t + Math.min(0.5, h * 0.2)], [A * 1.05, t + Math.max(Math.min(0.7, h * 0.3), (h - r) * 0.55)], [A * 1.0, b - r]];
  for (const ang of [25, 55, 80]) R.push([A * Math.cos(ang * D2R), b - r + r * Math.sin(ang * D2R)]);
  const L = R.slice(1).reverse().map(([x, y]) => [-x, y]);
  return [...R, [0, b], ...L.slice(0, 3), ...L.slice(3)].map(([x, y]) => [X(x, y), y]);
}
function bbMouth(w, P, C, X, G, o) {
  const { a, yt, h, yb } = bbMouthG(w), lipL = G ? mix(P.lips, P.skinL, 0.45) : mix(P.lips, "#ffffff", 0.12);
  let s = "";
  if (w < 0.03) {
    s += fillP(`M${f(X(-4.5, 23))},23.6 Q${f(X(-2.2, 23))},22.55 ${f(X(0, 23))},22.95 Q${f(X(2.2, 23))},22.55 ${f(X(4.5, 23))},23.6 Q${f(X(2, 23))},23.2 ${f(X(0, 23))},23.32 Q${f(X(-2, 23))},23.2 ${f(X(-4.5, 23))},23.6 Z`, P.lips);
    s += fillP(`M${f(X(-4.5, 23))},23.6 Q${f(X(-2, 23))},23.45 ${f(X(0, 23))},23.4 Q${f(X(2, 23))},23.45 ${f(X(4.5, 23))},23.6 Q${f(X(2.2, 24))},24.5 ${f(X(0, 24))},24.6 Q${f(X(-2.2, 24))},24.5 ${f(X(-4.5, 23))},23.6 Z`, P.lips);
    if (G) s += fillP(`M${f(X(-3.0, 23.7))},23.75 Q${f(X(0, 23.6))},23.62 ${f(X(3.0, 23.7))},23.75 Q${f(X(0, 24.4))},24.35 ${f(X(-3.0, 23.7))},23.75 Z`, lipL);   // the lower lip's top plane catches the fire
    s += inkP(`M${f(X(-4.6, 23))},23.72 Q${f(X(-2, 23))},23.25 ${f(X(0, 23))},23.35 Q${f(X(2, 23))},23.25 ${f(X(4.6, 23))},23.72`, C.iw);
    return s;
  }
  const M = smoothD(bbMouthPts(a, yt, yb, X), true);
  // the lips round the opening: thin above, a fuller lower lip whose top plane takes the light
  s += `<path d="${smoothD(bbMouthPts(a, yt, yb, X, 0.55), true)}" fill="${P.lips}"/>`;
  s += `<path d="M${f(X(-a * 0.75, yb - 0.6))},${f(yb + 0.1)} Q${f(X(0, yb + 1.0))},${f(yb + 1.0)} ${f(X(a * 0.75, yb - 0.6))},${f(yb + 0.1)}" fill="none" stroke="${lipL}" stroke-width="0.55"/>`;
  const id = uid("bm");
  s += `<clipPath id="${id}"><path d="${M}"/></clipPath><g clip-path="url(#${id})">` + fillP(M, P.inside);
  s += fillP(`M${f(X(-a - 1, yt))},${f(yt - 1)} L${f(X(a + 1, yt))},${f(yt - 1)} L${f(X(a + 1, yt))},${f(yt + 0.6)} Q${f(X(0, yt))},${f(yt + 0.2)} ${f(X(-a - 1, yt))},${f(yt + 0.6)} Z`, P.gums);   // the gum band 0.6
  if (w > 0.7) { const ap = clamp((w - 0.7) / 0.1); s += ellp(X(0, yb), yb - 1.1 * ap, a * 0.6, 1.5 * ap, P.tongue); }
  // teeth: rounded-square ends (r 0.25), never pointed. Upper 8 x (0.7 x 1.5 +- 0.2, gaps 0.15); lower 6 x (0.6 x 1.0) on their own gum band
  const tooth = (x0, wd, y0, len, down) => { const r = 0.25, y1 = y0 + (down ? len : -len), sg = down ? 1 : -1; return `<path d="M${f(X(x0, y0))},${f(y0 - sg * 0.3)} L${f(X(x0, y0))},${f(y1 - sg * r)} Q${f(X(x0, y1))},${f(y1)} ${f(X(x0 + r, y1))},${f(y1)} L${f(X(x0 + wd - r, y1))},${f(y1)} Q${f(X(x0 + wd, y1))},${f(y1)} ${f(X(x0 + wd, y1))},${f(y1 - sg * r)} L${f(X(x0 + wd, y0))},${f(y0 - sg * 0.3)} Z" fill="${P.teeth}" stroke="${INK}" stroke-width="${f(C.iw * 0.4)}"/>`; };
  if (w > 0.5) {
    const ap = clamp((w - 0.5) / 0.1), gy = yb - 0.55;
    s += fillP(`M${f(X(-a - 1, yb))},${f(yb + 1)} L${f(X(a + 1, yb))},${f(yb + 1)} L${f(X(a + 1, yb))},${f(gy)} Q${f(X(0, yb))},${f(gy - 0.15)} ${f(X(-a - 1, yb))},${f(gy)} Z`, P.gums);
    for (let j = 0; j < 6; j++) s += tooth(-2.175 + j * 0.75, 0.6, gy + 0.05, (0.85 + 0.15 * hash(j + 40)) * ap, false);
  }
  if (w > 0.3) {
    const ap = clamp((w - 0.3) / 0.1), top = yt + 0.6 - 0.15 * Math.abs(0);
    for (let j = 0; j < 8; j++) { const x0 = -3.325 + j * 0.85, curve = 0.12 * ((j - 3.5) / 3.5) ** 2; s += tooth(x0, 0.7, top - curve, (1.4 + 0.2 * (hash(j + 20) - 0.5) * 2) * ap, true) + fillP(`M${f(X(x0 + 0.5, top))},${f(top)} L${f(X(x0 + 0.66, top))},${f(top)} L${f(X(x0 + 0.64, top))},${f(top + 1.1 * ap)} Z`, P.teethS); }
  }
  s += `</g>` + inkP(M, C.iw);
  // one wet strand between the lips at her left mouth corner, snapping at wail 0.7
  const sx = X(a * 0.7, yt), sy = yt + 0.25, ex = X(a * 0.6, yb), ey = yb - 0.4;
  if (w < 0.7) s += lineP(`M${f(sx)},${f(sy)} Q${f(lerp(sx, ex, 0.5) + 0.5)},${f(lerp(sy, ey, 0.55))} ${f(ex)},${f(ey)}`, "#eef6ff", 0.18, `opacity="0.85"`);
  return s;
}
function bbFaceFront(e, P, C, o) {
  const w = clamp(e.wail ?? 0), s = Math.sin((o.yaw ?? 0) * D2R), as = Math.abs(s), G = !!P.skinL && !P.far, O = P.light === "O", sh = Z.sh;
  const X = (x, y = 15) => x * (1 - 0.1 * as) * (x * s > 0 ? 0.86 : 1) + s * (4.2 + 0.6 * clamp((y - 17) / 8));
  const out = bbOutline(w, s), d = smoothD(out, true), cid = uid("bf"), chin = 30 + 11 * w;
  let b = `<clipPath id="${cid}"><path d="${d}"/></clipPath>` + fillP(d, P.skin), inn = "";
  if (P.far) return b + inkP(d, C.ow);
  const shC = O ? P.skinS : G ? P.skinS : mix(P.skin, P.skinS, 0.85);
  if (!G) inn += fillP(`M${f(sh * 6.2 + s * 3)},-2 Q${f(sh * 4.6 + s * 4)},16 ${f(sh * 5.0 + s * 4)},50 L${f(sh * 16)},50 L${f(sh * 16)},-2 Z`, mix(P.skin, P.skinS, 0.55));
  // shade (one tone): the temples, the hollows under the cheekbones
  for (const sg of [-1, 1]) {
    inn += fillP(smoothD([[X(sg * 11, 3), 3], [X(sg * 8.7, 5.5), 5.5], [X(sg * 8.4, 9.5), 9.5], [X(sg * 9.6, 12.6), 12.6], [X(sg * 11, 12), 12]], true), shC);
    inn += fillP(smoothD([[X(sg * 10.1, 15.4), 15.4], [X(sg * 7.6, 17.4), 17.4 + 0.8 * w], [X(sg * 6.2, 21.5), 21.6 + 3.5 * w], [X(sg * 7.4, 22.4), 22.6 + 4 * w], [X(sg * 9.2, 19.4), 19.6 + 1.5 * w]], true), shC);
    if (w > 0.6) { const op = clamp((w - 0.6) / 0.2); inn += lineP(`M${f(X(sg * 8.9, 17.4))},17.4 Q${f(X(sg * 7.0, 24))},${f(23 + 5 * w)} ${f(X(sg * 6.0, 28))},${f(25 + 7 * w)}`, shC, 0.4, `opacity="${f(op)}"`); }
  }
  // the third tone (G, O): five curved shapes, 22 % of the face at most (35 % in the open gap); its edge never makes one line across the face
  if (G) {
    const L = O ? 1.6 : 1, jaw = [];
    for (const p of bbHalf(w)) if (p[1] > 24 + 3 * w) jaw.push(p);
    const inner = [...jaw.slice().reverse().map(([x, y]) => [-x, y]), ...jaw.slice(1)].map(([x, y]) => [X(x, y), y - 2.5 * L * Math.pow(clamp((y - 24 - 3 * w) / (chin - 24 - 3 * w)), 1.2)]);
    inn += fillP(`M${inner.map(pt).join(" L")} L${f(X(12, 60))},60 L${f(X(-12, 60))},60 Z`, P.skinL);   // the crescent under the jaw (2.5 high at the chin)
    for (const sg of [-1, 1]) {
      const cx = X(sg * (7.0 - 0.6 * w), 21), cy = 21.2 + 3.0 * w;   // a leaf 3 x 5 on each lower cheek, ending under the cheek hollow
      inn += `<path d="${smoothD([[cx, cy - 2.6 * L], [cx + sg * 1.5 * L, cy - 0.4], [cx + sg * 0.6, cy + 2.4 * L], [cx - sg * 1.3 * L, cy + 0.6]], true)}" fill="${P.skinL}"/>`;
      inn += fillP(smoothD([[X(sg * 2.6, 10.9), 10.9 - 0.9 * w], [X(sg * 4.6, 10.6), 10.65 - 0.5 * w], [X(sg * 6.6, 11.0), 11.0], [X(sg * 4.6, 11.15), 11.1 - 0.45 * w]], true), mix(P.skin, P.skinL, 0.75));   // a sliver under each brow
    }
  }
  // tear tracks (C3): 0.8 wide, along the side of the nose, round the mouth corner, to the jaw; shade at 60 %, one 0.25 highlight
  const { a: ma, yt: myt } = bbMouthG(w);
  const tracks = [-1, 1].map((sg) => [[X(sg * 2.3, 13.9), 14.0], [X(sg * 2.15, 17), 17.2], [X(sg * 2.9, 20.4), 20.6], [X(sg * (Math.max(4.9, ma + 0.9)), myt), myt + 0.3], [X(sg * (Math.max(5.0, ma + 1.0)), myt + 3), myt + 3.6 + 4 * w], [X(sg * 4.6, chin - 3), chin - 2.4]]);
  tracks.forEach((T) => { const q = smoothD(T); inn += lineP(q, P.skinS, 0.8, `opacity="0.3"`) + lineP(q, mix(P.skin, "#ffffff", 0.6), 0.2, `opacity="0.75" transform="translate(${f(-0.2 * sh)},-0.1)"`); });
  b += `<g clip-path="url(#${cid})">${inn}</g>`;
  if (P.moon && !G) b += rimOn(d, P.moon, -sh, 0, 0.75);
  if (o.warmRim) b += rimOn(d, o.warmRim, o.warmSide ?? 1, 0, 0.75);
  if (G && P.moon && (o.moonRim ?? 0) > 0) b += rimOn(d, P.moon, 0, -1, 0.5 * o.moonRim);
  b += inkP(d, C.ow);
  // tear beads at the jaw end of each track
  tracks.forEach((T) => { const e2 = T[T.length - 1]; b += beadSvg(e2[0], e2[1] + 0.3, { ...P, hair: P.tear === "#ffe2b0" ? "#f6efe2" : P.skin }, C, 0.7); });
  // eyes (centres 12.8 down, 4.6 either side): open 1.0 at rest, + 0.5 x wail up to .5, then 0.4 (1.25 at .5, 1.45 at 1)
  const open = (e.eyeOpen ?? 1) + 0.5 * Math.min(w, 0.5) + 0.4 * Math.max(0, w - 0.5), ee = { ...e, open, wail: w };
  for (const sg of [-1, 1]) b += bbEye(X(sg * 4.6, 12.8), 12.8, 2.7 * (sg * s > 0 ? 0.85 : 1) * (1 - 0.1 * as), sg, ee, P, C, G);
  // brows (C3): 6 long, 1.1 at the inner end tapering to 0.4, white, a 2 px line on the shade side; inner ends up 1.2 at rest, 2.0 in the wail
  const up = 1.2 + 0.8 * clamp(w / 0.6);
  for (const sg of [-1, 1]) {
    const p0 = [X(sg * 1.75, 10), 10.3 - up], p1 = [X(sg * 4.6, 10), 9.85 - up * 0.42], p2 = [X(sg * 7.6, 10), 10.25];
    const bd = tube([p0, p1, p2], [0.55, 0.38, 0.2], { cap: 0.5 });
    b += fillP(bd, mix(P.hair, "#ffffff", 0.35)) + lineP(`M${pt([p0[0], p0[1] + 0.5])} Q${pt([p1[0], p1[1] + 0.4])} ${pt([p2[0], p2[1] + 0.18])}`, P.strand, Math.max(0.06, 2 / C.k), `opacity="0.9"`);
  }
  if (w > 0.3) { const op = clamp((w - 0.3) / 0.15); b += lineP(`M${f(X(-0.6, 9))},${f(8.3)} L${f(X(-0.45, 9))},${f(9.7)} M${f(X(0.6, 9))},${f(8.3)} L${f(X(0.45, 9))},${f(9.7)}`, P.skinS, 0.3, `opacity="${f(op)}"`); }
  // nose (C3): one bridge line on the shade side 6.7 long into a rounded tip 2.4 wide; nostril commas 0.9 tucked under the wings 2.6 apart; a shade wedge 1 wide
  const fl = 1 + 0.25 * w, ns = -sh;   // the bridge line sits on the side away from the key
  b += fillP(`M${f(X(ns * 0.6, 12.5))},12.5 L${f(X(ns * 0.75, 15))},15 Q${f(X(ns * 1.6, 18))},18.4 ${f(X(ns * 1.55, 19.2))},19.2 L${f(X(ns * 0.6, 18.6))},18.6 Z`, shC, `opacity="0.85"`);
  b += lineP(`M${f(X(ns * 0.75, 12.6))},12.6 Q${f(X(ns * 0.95, 16.5))},16.5 ${f(X(ns * 1.35, 18.9))},19.0`, INK, C.iw * 0.75, `opacity="0.8"`);
  b += fillP(`M${f(X(-1.2, 19))},19.3 Q${f(X(-1.25, 18.3))},18.35 ${f(X(0, 18.1))},18.1 Q${f(X(1.25, 18.3))},18.35 ${f(X(1.2, 19))},19.3 Q${f(X(0.6, 20.1))},20.1 ${f(X(0, 20.15))},20.15 Q${f(X(-0.6, 20.1))},20.1 ${f(X(-1.2, 19))},19.3 Z`, G ? mix(P.skin, "#ffffff", 0.1) : mix(P.skin, "#ffffff", 0.12));
  if (G) b += fillP(`M${f(X(-1.1, 20.3))},20.3 Q${f(X(0, 20.05))},20.05 ${f(X(1.1, 20.3))},20.3 Q${f(X(0, 21.1))},21.1 ${f(X(-1.1, 20.3))},20.3 Z`, P.skinL);   // the wedge under the tip 2.2 x 0.8
  b += inkP(`M${f(X(-1.85 * fl, 18.9))},18.75 Q${f(X(-2.0 * fl, 19.8))},19.85 ${f(X(-1.1, 20.05))},20.05 Q${f(X(0, 20.4))},20.35 ${f(X(1.1, 20.05))},20.05 Q${f(X(2.0 * fl, 19.8))},19.85 ${f(X(1.85 * fl, 18.9))},18.75`, C.iw);
  for (const sg of [-1, 1]) b += `<path d="M${f(X(sg * 1.75, 19.5))},19.55 Q${f(X(sg * 1.3, 19.95))},19.95 ${f(X(sg * 0.95, 19.75))},19.75" fill="none" stroke="${mix(P.inside, P.skinS, 0.25)}" stroke-width="${f(0.32 * fl)}" stroke-linecap="round"/>`;
  b += bbMouth(w, P, C, X, G, o);
  // the running tear: a brighter streak travelling down the track, then a drop off the jaw
  const tp = e.tear ?? [frac((o.t ?? 0) / 4.6 + 0.15), frac((o.t ?? 0) / 5.4 + 0.62)];
  tracks.forEach((T, i) => {
    const ph = Array.isArray(tp) ? tp[i] : tp; if (ph == null || ph < 0) return;
    const L = plen(T), tot = L[L.length - 1];
    if (ph < 0.12) { const r = 0.45 * ph / 0.12; b += ellp(T[0][0], T[0][1] + 0.2, r * 0.9, r, P.tear, `opacity="0.9"`); }
    else if (ph < 0.88) { const u = (ph - 0.12) / 0.76, p1 = atLen(T, L, tot * u)[0], p0 = atLen(T, L, tot * Math.max(0, u - 0.12))[0]; b += lineP(`M${pt(p0)} L${pt(p1)}`, P.tear, 0.5, `opacity="0.95"`) + circ(p1[0], p1[1], 0.33, P.tear); }
    else { const u = (ph - 0.88) / 0.12, e2 = T[T.length - 1]; b += dropSvg(e2[0], e2[1] + 0.8 + u * u * 8, 0.42, P, C, u); }
  });
  return b;
}
// profile (facing +x; the caller mirrors): high flat forehead, long straight nose 3.2 out, thin lips. C11: at wail 1 the jaw is a curved line 9.5 long from
// the jaw corner to a chin ball r 2.2 at 38 deg; the mouth a tall dark D 4.5 deep with 3 upper + 3 lower teeth; the cheek one hollow contour.
function bbFaceSide(e, P, C, o) {
  const w = clamp(e.wail ?? 0), G = !!P.skinL && !P.far;
  const UP = [[-6.2, 0.6], [-1, 0], [3.5, 0.6], [7.2, 2.6], [9.2, 6], [9.9, 9.4], [10.15, 10.8], [9.5, 12.4], [10.6, 14.6], [11.6, 16.8], [12.6, 18.9], [12.3, 19.6], [10.6, 19.8], [9.9, 20.4], [10.15, 22.4], [9.75, 23.2]];
  const lip = [lerp(9.75, 7.4, w), lerp(23.45, 34.2, w)], chinC = [lerp(7.4, 4.7, w), lerp(28.1, 38.8, w)], corner = [lerp(-1.6, -2.6, w), lerp(26.2, 33.2, w)];
  const ja = lerp(17, 38, w) * D2R, cb = [corner[0] + 9.5 * Math.cos(ja), corner[1] + 9.5 * Math.sin(ja)];
  const cc = [lerp(chinC[0], cb[0], 0.5), lerp(chinC[1], cb[1], 0.5)];
  const JAW = [lip, [lip[0] + 0.35, lip[1] + 0.85], [lip[0] - 0.35, lip[1] + 2.0], ...[-25, 20, 60, 100].map((g) => [cc[0] + 2.2 * Math.cos(g * D2R), cc[1] + 2.2 * Math.sin(g * D2R)]), [lerp(cc[0], corner[0], 0.5) - 0.2, lerp(cc[1], corner[1], 0.5) + 0.35], corner, [-3.4, lerp(24.4, 28, w)]];
  const BACK = [[-3.8, 21.0], [-6.5, 18.5], [-10.2, 14], [-11.6, 8.4], [-10.2, 3.6]];
  const out = [...UP, ...JAW, ...BACK], d = smoothD(out, true), cid = uid("bs"), shC = G ? P.skinS : mix(P.skin, P.skinS, 0.85);
  let b = `<clipPath id="${cid}"><path d="${d}"/></clipPath>` + fillP(d, P.skin), inn = "";
  if (P.far) return b + inkP(d, C.ow);
  inn += fillP(`M-14,-2 L-3.5,-2 Q-5,12 -3,50 L-14,50 Z`, shC);
  if (G) inn += fillP(smoothD([[14, 20.4], [lip[0], lip[1] + 1.4], [cc[0] - 1, cc[1] - 0.6], [corner[0] + 2, corner[1] - 1.4], [-6, 30], [-14, 34], [-14, 60], [14, 60]], true), P.skinL);
  // the cheek: one hollow contour from the cheekbone to the lower lip, a shade wedge behind it
  inn += fillP(smoothD([[7.6, 15.0], [5.2, 15.8], [3.0, 20 + 4 * w], [lerp(5.5, 5, w), lip[1] - 0.5], [lerp(6.6, 5.6, w), 19 + 3 * w]], true), shC);
  inn += lineP(smoothD([[8.6, 15.4], [6.8, 19.5 + 3 * w], [lip[0] - 0.8, lip[1] - 0.2]]), P.skinS, 0.42, `opacity="0.9"`);
  const tr = [[8.4, 13.9], [7.4, 18.5], [lip[0] - 1.2, lip[1] - 1], [cc[0] - 1.5, cc[1] - 1]];
  inn += lineP(smoothD(tr), P.skinS, 0.8, `opacity="0.6"`) + lineP(smoothD(tr), P.tear, 0.22, `opacity="0.85"`);
  b += `<g clip-path="url(#${cid})">${inn}</g>`;
  if (o.warmRim) b += rimOn(d, o.warmRim, 1, 0, 0.75);
  if (P.moon && !G) b += rimOn(d, P.moon, -1, 0, 0.7);
  // the mouth: a tall dark D between the fixed upper lip and the dropped lower lip, 4.5 deep
  if (w > 0.03) {
    const top = [9.75, 23.25], bk = 4.5 * clamp(w / 0.4), m = `M${pt(top)} L${pt([top[0] - 1.2, top[1] - 0.15])} C${pt([top[0] - bk - 0.6, top[1] + 0.2])} ${pt([lip[0] - bk - 0.4, lip[1] - 0.3])} ${pt([lip[0] - 1.0, lip[1] + 0.05])} L${pt(lip)} Z`;
    b += fillP(m, P.inside);
    const id = uid("bm"); b += `<clipPath id="${id}"><path d="${m}"/></clipPath><g clip-path="url(#${id})">`;
    if (w > 0.6) b += ellp(lip[0] - 2.4, lip[1] - 0.9, 2.4, 1.1, P.tongue);
    const ap = clamp((w - 0.25) / 0.15);
    for (let j = 0; j < 3; j++) { const x0 = top[0] - 0.75 - j * 0.85; b += `<rect x="${f(x0)}" y="${f(top[1] - 0.2)}" width="0.65" height="${f((1.35 + 0.15 * hash(j + 5)) * ap)}" rx="0.25" fill="${P.teeth}" stroke="${INK}" stroke-width="${f(C.iw * 0.4)}"/>`; }
    const ap2 = clamp((w - 0.45) / 0.15);
    for (let j = 0; j < 3; j++) { const x0 = lip[0] - 1.0 - j * 0.8, h2 = (0.9 + 0.1 * hash(j + 9)) * ap2; b += `<rect x="${f(x0)}" y="${f(lip[1] - h2 + 0.1)}" width="0.58" height="${f(h2)}" rx="0.22" fill="${P.teeth}" stroke="${INK}" stroke-width="${f(C.iw * 0.4)}"/>`; }
    b += `</g>` + `<path d="${m}" fill="none" stroke="${P.lips}" stroke-width="0.55"/>` + inkP(m, C.iw * 0.8);
  } else b += inkP(`M9.75,23.3 L6.4,23.55`, C.iw);
  b += inkP(d, C.ow);
  // the eye from the side in its socket, the silver disc a sliver at its front, raw red rims; the brow; the comma nostril
  const op = Math.max(0.6, (e.eyeOpen ?? 1) + 0.5 * Math.min(w, 0.5) + 0.4 * Math.max(0, w - 0.5)), up = 0.95 * op, dn = 0.8 * op;
  const al = `M6.3,12.6 Q7.6,${f(12.7 - up * 1.3)} 9.0,12.75 Q7.8,${f(12.8 + dn * 1.2)} 6.3,12.6 Z`;
  b += fillP(`M5.2,12.4 Q7.4,${f(12.6 - up * 1.3 - 1.8)} 9.8,12.4 Q7.8,${f(12.8 + dn * 1.2 + 1.3)} 5.2,12.4 Z`, shC);
  const id = uid("be");
  b += `<clipPath id="${id}"><path d="${al}"/></clipPath><g clip-path="url(#${id})">` + fillP(al, P.ball) + fillP(`M6.3,12.6 L7.2,11 L7.2,14 Z`, P.wedge) + `<ellipse cx="${f(8.3 + 0.25 * (e.look ?? 0))}" cy="${f(12.75 - 0.4 * (e.lookY ?? 0))}" rx="0.4" ry="1.0" fill="${P.iris}" stroke="${P.ring}" stroke-width="0.3"/></g>`;
  b += `<path d="${al}" fill="none" stroke="${P.lid}" stroke-width="0.42"/>` + inkP(`M6.3,12.6 Q7.6,${f(12.7 - up * 1.3)} 9.0,12.75`, C.iw);
  b += `<path d="${tube([[6.4, 10.4 - 0.25 * w], [8.2, 9.6 - 0.5 * w], [9.8, 9.95 - 0.4 * w]], [0.25, 0.4, 0.5], { cap: 0.5 })}" fill="${mix(P.hair, "#ffffff", 0.35)}"/>`;
  b += `<ellipse cx="10.75" cy="19.45" rx="${f(0.6 * (1 + 0.3 * w))}" ry="0.3" fill="${mix(P.inside, P.skinS, 0.3)}" transform="rotate(-15 10.75 19.45)"/>`;
  b += inkP(`M10.6,15.2 Q11.4,17.4 12.2,19.0`, C.iw * 0.7, `opacity="0.55"`);
  return b;
}
// ---------------------------------------------------------------- hair on the head (skull-top coords). C1: one wet curtain each side from the centre parting.
// frontal edges for side sg: inner = the face window (16 wide at the eyes, then just outside the jaw), outer = 10.5 at the crown, 12.5 at the brows,
// 14 at the eyes, 17 at the mouth, 19 at the chin, then `corner` at yBot (the glass) or plumb. narrow (the figure): 13.2 / 14.4 / 15 below the eyes.
function bbHairFront(sg, w, o = {}) {
  const yB = o.yBot ?? 62, chin = 30 + 11 * w, nar = !!o.narrow, X = o.X ?? ((x) => x);
  const inner = [[0.25, -0.75], [2.2, 0.15], [4.6, 1.9], [6.6, 4.5], [7.8, 7.6], [8.3, 10.2], [8.0, 12.8], [8.5, 16]];
  for (const y of [18.5, 21, 23.5, 26, 28.5, 31, 34]) if (y < chin - 2) inner.push([faceHalf(y, w) + 0.5, y]);
  const il = o.innerLow ?? (nar ? 7.5 : 3.2);
  inner.push([Math.max(il, faceHalf(chin - 2, w) + 0.2), chin], [il, Math.min(yB - 0.5, chin + 3.5)]);
  if (yB > chin + 4) inner.push([il, yB]);
  const outer = nar ? [[0.25, -0.75], [5.6, -0.15], [9.0, 2.0], [10.6, 5], [11.8, 8], [12.4, 10.2], [13.2, 12.8], [13.8, 18], [14.4, 23.3], [15, 30], [15, Math.max(31, yB)]]
    : [[0.25, -0.75], [5.6, -0.15], [9.0, 2.0], [10.5, 5], [11.6, 7.8], [12.5, 10.2], [14, 12.8], [15.5, 18], [17, 23.3], [19, 30]];
  if (!nar) { const cn = o.corner ?? 19.6; for (let i = 1; i <= 4; i++) { const v = i / 4; outer.push([lerp(19, cn, Math.pow(v, 1.4)), lerp(30, Math.max(31, yB), v)]); } }
  const T = (pts) => pts.filter((p) => p[1] <= Math.max(yB, 0)).map(([x, y]) => [X(sg * x, y), y]);
  return { inner: T(inner), outer: T(outer) };
}
// the head's hair by view: { back (behind the head: the dark mass between the curtains), cap (over the skull, behind the face lock), front (curtains + face lock) }
// o: yaw, yBot, figure (narrow, no tips, no back mass, sides inked only), light ({ y, col }), faceLock (+1 / -1 / 0), t, drift, k
function bbHeadHair(P, C, o) {
  const yaw = o.yaw ?? 0, s = Math.sin(yaw * D2R), as = Math.abs(s), side = Math.abs(yaw) > 62 && Math.abs(yaw) < 118, back = Math.abs(yaw) >= 118, fig = !!o.figure, w = o.wail ?? 0;
  const yB = o.yBot ?? 62, X = (x, y) => x * (1 - 0.1 * as) * (x * s > 0 ? 0.86 : 1) + s * (4.2 + 0.6 * clamp((y - 17) / 8));
  const base = { n: fig ? 7 : 16, tips: !fig, nTips: 5, tipLen: 3.5, breaks: fig ? 0 : 6, breakLen: 8, inkSides: fig, light: o.light, beads: fig ? 0 : 3, t: o.t, sway: (o.drift ?? 1) * 0.6 };
  let bk = "", fr = "";
  if (fig) {
    const fl = o.faceLock ?? 1;
    if (fl && !side && !back) fr += looseLock([[0.25 * fl, -0.6], [2.9 * fl, 3.4], [5.3 * fl, 8.2], [6.3 * fl, 11.2], [6.55 * fl, 14.5], [6.3 * fl, 19.5], [6.8 * fl, 24.5]].map(([x, y]) => [X(x, y), y]), 1.2, 0.5, P, C, { beadK: 0.8, ink: C.iw * 0.6 });
    return { back: "", cap: "", front: fr };
  }
  if (side) {
    // profile: ONE mass over the skull from the forehead hairline, plumb in front of the ear and behind the skull (the caller mirrors for yaw < 0)
    const inner = [[6.9, 2.1], [4.6, 4.8], [2.7, 8.4], [1.5, 12], [0.9, 16], [0.6, 20], [0.3, 25], [0, Math.max(26, yB)]], outer = [[6.9, 2.1], [4.2, -0.7], [0, -1.5], [-4.6, -1.15], [-8.8, 1.4], [-11.6, 5.6], [-12.6, 11], [-12.9, 17], [-13, 24], [-13.1, Math.max(26, yB)]];
    fr += curtainSvg(inner, outer, P, C, { ...base, seed: 31 }).svg;
    return { back: bk, cap: "", front: fr };
  }
  if (back) {
    for (const sg of [-1, 1]) fr += curtainSvg([[sg * 0.3, -1.0], [sg * 0.3, 6], [sg * 0.3, 20], [sg * 0.3, yB]], [[sg * 0.3, -1.0], [sg * 5.4, -0.4], [sg * 9.2, 2.4], [sg * 11.2, 7], [sg * 12, 14], [sg * 12.4, 22], [sg * 12.8, yB]], P, C, { ...base, seed: 40 + sg }).svg;
    return { back: bk, cap: "", front: fr };
  }
  if (!fig) bk += curtainSvg([[X(-9.5, 6), 6], [X(-10.6, 14), 14], [X(-11.2, yB), yB]], [[X(9.5, 6), 6], [X(10.6, 14), 14], [X(11.2, yB), yB]], P, C, { n: 7, tips: true, nTips: 4, tipLen: 3, breaks: 0, fill: mix(P.hair, P.hairS, 0.6), shade: mix(P.hairS, INK, 0.15), light: o.light ? { y: o.light.y, col: mix(o.light.col, P.hairS, 0.35) } : null, seed: 50 }).svg;
  for (const sg of [-1, 1]) { const E = bbHairFront(sg, w, { yBot: yB, narrow: fig, X, corner: o.corner?.[sg > 0 ? 1 : 0] }); fr += curtainSvg(E.inner, E.outer, P, C, { ...base, seed: 10 + sg * 3 }).svg; }
  // the face lock (C1): 1.2 wide from the parting over the far brow just outside that iris; the near eye wholly clear
  const fl = o.faceLock ?? 1;
  if (fl) { const pts = [[0.25 * fl, -0.6], [2.9 * fl, 3.4], [5.3 * fl, 8.2], [6.3 * fl, 11.2], [6.55 * fl, 14.5], [6.3 * fl, 19.5], [6.8 * fl, 24.5]].map(([x, y]) => [X(x, y), y]); fr += looseLock(pts, 1.2, 0.5, P, C, { beadK: 0.8 }); }
  return { back: bk, cap: "", front: fr };
}
// one head in skull-top coords: { back (hair behind), face (skin + features), front (the curtains + the face lock) }
function bbHeadParts(e, P, C, o) {
  const yaw = o.yaw ?? 0, ay = Math.abs(yaw), hr = bbHeadHair(P, C, { ...o, wail: e.wail });
  if (ay >= (o.figure ? 136 : 118)) return { back: "", face: fillP(smoothD(bbOutline(0, 0), true), P.skin), front: hr.front };   // the figure keeps the profile to 136: its hair closes over the face from 118 (no pop)
  if (ay > 62) { const m = yaw < 0 ? -1 : 1, z0 = Z.sh; Z.sh = z0 * m; const face = `<g transform="scale(${m},1)">${bbFaceSide(e, P, C, o)}</g>`, front = `<g transform="scale(${m},1)">${hr.front}</g>`; Z.sh = z0; return { back: "", face, front }; }
  return { back: hr.back, face: bbFaceFront(e, P, C, o), front: hr.front };
}
// the face state from st: wail, eyeOpen, look, lookY, lowerUp, tear, glow (irisGlow / 0.22)
const bbFaceState = (S) => { const K = typeof S.expr === "string" ? BANSHEE_KEYS[S.expr] ?? {} : S.expr ?? {}; const g = (k, d) => S[k] ?? K[k] ?? d; return { wail: clamp(g("wail", 0)), eyeOpen: g("eyeOpen", 1), look: g("look", 0), lookY: g("lookY", 0), lowerUp: g("lowerUp", 0), tear: S.tear, glow: S.irisGlow != null ? S.irisGlow / 0.22 : 1 }; };
// the neck (C3): two slightly hollow contours 6.5 apart flaring to 9 at the collar, two tendon lines meeting at the throat, a curved shade shape 2.5 deep
// under the chin (chinAt = cm from the top end down the neck where the jaw's edge crosses it; null = none). base / top: cm points in the caller's frame.
function bbNeck(base, top, P, C, o = {}) {
  const dx = top[0] - base[0], dy = top[1] - base[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const at = (u, sd) => [base[0] + dx * u + nx * sd, base[1] + dy * u + ny * sd], wB = o.wBot ?? 4.5, wT = o.wTop ?? 3.25;
  const sL = [at(0, wB), at(0.5, (wB + wT) / 2 - 0.45), at(1, wT)], sR = [at(1, -wT), at(0.5, -(wB + wT) / 2 + 0.45), at(0, -wB)];
  const d = `M${pt(sL[0])} Q${pt(sL[1])} ${pt(sL[2])} L${pt(sR[0])} Q${pt(sR[1])} ${pt(sR[2])} Z`, id = uid("bn");
  let s = fillP(d, P.skin) + `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">`;
  if (!P.far) {
    s += fillP(`M${pt(at(0, Z.sh * wB))} Q${pt(at(0.5, Z.sh * 2.2))} ${pt(at(1, Z.sh * wT))} L${pt(at(1, Z.sh * 6))} L${pt(at(0, Z.sh * 6))} Z`, mix(P.skin, P.skinS, 0.6));
    if (o.chinAt != null) { const u0 = 1 - (o.chinAt - 0.6) / L, u1 = 1 - (o.chinAt + 2.5) / L, u2 = 1 - (o.chinAt + 1.0) / L; s += fillP(`M${pt(at(u0, 8))} L${pt(at(u0, -8))} L${pt(at(u2, -8))} Q${pt(at(u1 - 0.02, 0))} ${pt(at(u2, 8))} Z`, P.skinS, `opacity="0.85"`); }
    const tw = Math.max(0.12, 0.32 + 0.25 * (o.wail ?? 0));
    for (const sg of [-1, 1]) s += lineP(`M${pt(at(0.95, sg * 2.6))} Q${pt(at(0.5, sg * 1.8))} ${pt(at(0.08, sg * 0.35))}`, P.skinS, tw, `opacity="0.95"`);
    s += fillP(`M${pt(at(0.0, -1.0))} Q${pt(at(0.12, 0))} ${pt(at(0.0, 1.0))} Z`, P.skinS);
  }
  s += `</g>` + inkP(`M${pt(sL[0])} Q${pt(sL[1])} ${pt(sL[2])}`, C.ow) + inkP(`M${pt(sR[0])} Q${pt(sR[1])} ${pt(sR[2])}`, C.ow);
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
  const e = bbFaceState(S), ay = Math.abs(yaw), sgn = yaw < 0 ? -1 : 1, side = ay > 62 && ay < 118, yB = S.hairLen ?? 62;
  const hp = bbHeadParts(e, P, C, { yaw, t, yBot: yB, drift: S.hairDrift ?? 1, warmRim: S.warmRim, moonRim: S.moonRim ?? 1, faceLock: S.faceLock ?? 1, light: P.hairL && !P.far ? { y: yB - 8, col: P.hairL } : null });
  let s = "";
  // the cloak's shoulders and the wet hood roll round the neck's base; the collar point is 1 below the chin at wail 1 (27 below the centre)
  const col = [side ? -3 * sgn : 0, 27];
  if (S.body !== false) {
    const yoke = smoothD([[-24, 52], [-22.5, 38], [-15, 31.5], [-6.5, 27.5], [0, 27], [6.5, 27.5], [15, 31.5], [22.5, 38], [24, 52]].map(([x, y]) => [x * (1 - 0.25 * Math.abs(Math.sin(yaw * D2R))) + col[0], y]), true);
    s += crescent(yoke, P.cloak, P.cloakS, Z.sh * 5, 0) + inkP(yoke, C.ow);
    s += `<path d="M${f(col[0] - 9)},31 Q${f(col[0])},${f(24.5)} ${f(col[0] + 9)},31" fill="none" stroke="${INK}" stroke-width="${f(4.4 + C.iw * 2)}" stroke-linecap="round"/><path d="M${f(col[0] - 9)},31 Q${f(col[0])},${f(24.5)} ${f(col[0] + 9)},31" fill="none" stroke="${P.soak}" stroke-width="4.4" stroke-linecap="round"/>`;
    for (let i = 0; i < 5; i++) s += lineP(`M${f(col[0] + (i - 2) * 4.2)},31 L${f(col[0] + (i - 2) * 6.5)},52`, P.cloakS, C.iw * 0.8, `opacity="0.8"`);
  }
  const R = (p) => { const a = tilt * D2R; return [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)]; };
  const jaw = R(side ? [-4.2 * sgn, 6.5] : [0, 8.4]), base = [col[0], col[1] + 1.5];
  s += hp.back.length ? `<g transform="rotate(${f(tilt)}) translate(0,-15)">${hp.back}</g>` : "";
  s += bbNeck(base, jaw, P, C, { chinAt: side ? null : 15 + 11 * e.wail - 8.4, wail: e.wail });
  logHead({ owner: S.owner ?? "banshee.head", head: [(S.x ?? 0), (S.y ?? 0)], rot: tilt, headH: 30 * k, headW: 20.5 * k, jaw: [(S.x ?? 0) + jaw[0] * k, (S.y ?? 0) + jaw[1] * k], neckTop: [(S.x ?? 0) + jaw[0] * k, (S.y ?? 0) + jaw[1] * k], neckBase: [(S.x ?? 0) + base[0] * k, (S.y ?? 0) + base[1] * k], k: 1, view: side ? "side" : ay >= 118 ? "back" : "front" });
  if (S.body !== false && ay < 118) s += bbBrooch(col[0], col[1] + 2.2, P, C, 1);
  s += `<g transform="rotate(${f(tilt)}) translate(0,-15)">${hp.face}${hp.front}</g>`;
  return { svg: `<g class="banshee-head" transform="translate(${f(S.x ?? 0)},${f(S.y ?? 0)}) scale(${f(S.flip ? -k : k)},${f(k)})">${s}</g>`, A: { head: { x: S.x ?? 0, y: S.y ?? 0 } } };
}

// ================================================================== bansheeGlass(st): her face pressed to the window glass seen from inside (frame 0; shots 1, 2, 30-37)
// (keys: the usage block above). The face is drawn in the head's frame (tilted); the hair curtain's top follows the head, below the chin it hangs plumb.
export const bbCorner = (spread) => spread <= 0.55 ? lerp(16.5, 18, spread / 0.55) : 18 + 20 * (spread - 0.55);   // cm out from the face centre at the sill
export function bansheeGlass(st = {}) {
  const S = { ...st }, rec = clamp(S.recede ?? 0), k0 = S.k ?? 17, k = k0 * (1 - 0.28 * rec), C = bbC(k), light = S.light ?? "G", t = S.t ?? 0;
  const gl = (S.glassLight ?? 1) * (1 - clamp(rec / 0.6)), P = bansheePal(light, { glassLight: gl });
  setLight(light, S.key ?? -1, false);
  const tilt = S.headTilt ?? 0, e = bbFaceState(S), w = e.wail, press = clamp(S.press ?? 0) * (1 - rec), spread = clamp(S.hairSpread ?? 0), fog = clamp(S.fog ?? 0);
  const ox = S.x ?? 0, oy = S.y ?? 0, win = S.win;
  const ap = S.pane ?? (win ? (() => { const A = win.glass ?? win.aperture; return { x0: Math.min(...A.map((p) => p.x)), x1: Math.max(...A.map((p) => p.x)), y0: Math.min(...A.map((p) => p.y)), y1: Math.max(...A.map((p) => p.y)) }; })() : { x0: ox - 22 * k, x1: ox + 22 * k, y0: oy - 18 * k, y1: oy + 27 * k });
  const lx0 = (ap.x0 - ox) / k, lx1 = (ap.x1 - ox) / k, sill = ((S.sillY ?? ap.y1 - 3.5 * k) - oy) / k;   // plumb frame: cm from the face centre, y down
  // head frame (skull-top coords) -> plumb frame: the top follows the tilt, below the chin the hair hangs plumb
  const rot = (p, deg) => { const a = deg * D2R; return [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)]; };
  const T = (p) => rot([p[0], p[1] - 15], tilt * (1 - sm01((p[1] - 14) / 18)));
  const yBot = sill - 4.5 + 15, gw = !!P.hairL && gl > 0.05, lightB = gw ? { y: sill - 8, col: P.hairL } : null;
  let back = "", hair = "", tips = [];
  // the mass behind the head (hair in shadow) between the curtains below the chin
  { const r = curtainSvg([[-9.5, -6], [-10.5, 2], [-11, sill + 3]], [[9.5, -6], [10.5, 2], [11, sill + 3]], P, C, { n: 8, tips: false, breaks: 0, fill: mix(P.hair, P.hairS, 0.6), shade: mix(P.hairS, INK, 0.15), light: lightB ? { y: lightB.y, col: mix(lightB.col, P.hairS, 0.35) } : null, seed: 50 }); back += r.svg; }
  // the two curtains: pressed flat on the pane, the lower corners out to bbCorner(spread) (never past the pane edge)
  for (const sg of [-1, 1]) {
    const edge = sg < 0 ? -lx0 : lx1, cn = Math.min(bbCorner(spread), edge + 1.5);
    const E = bbHairFront(sg, w, { yBot, corner: cn });
    const r = curtainSvg(E.inner.map(T), E.outer.map(T), P, C, { n: 17, seed: 10 + sg * 3, nTips: 4, tipLen: 3.6, beads: 4, breaks: 5, breakLen: 10, breakFrom: 0.72, breakLean: 0.04, breakK: 0.85, light: lightB, t, sway: 0 });
    hair += r.svg; tips = tips.concat(r.tips);
  }
  // shot 30 only: 6-8 thin tendrils leave the curtain's outer edges at or below eye level and creep sideways (up to 30 deg above level), one fork each
  if (S.tendrils && spread > 0.2) {
    const g = clamp((spread - 0.2) / 0.8);
    for (let i = 0; i < 7; i++) {
      const sg = i % 2 ? 1 : -1, y0 = -1.5 + [0, 3.5, 6.5, 10.5, 13, 17.5, 21][i] + 2.2 * hash(i + 3), E = bbHairFront(sg, w, { yBot, corner: Math.min(bbCorner(spread), (sg < 0 ? -lx0 : lx1) + 1.5) }), r0 = T([interpY(E.outer.map(([x, y]) => [Math.abs(x), y]), y0 + 15) * sg, y0 + 15]);
      const ang = (-22 + 45 * hash(i * 2.7)) * D2R, L = (8 + 13 * hash(i + 11)) * g, dir = [sg * Math.cos(ang), Math.sin(ang)], nrm = [-dir[1], dir[0]];
      // one smooth curve: a sideways arc that droops at the end (wet weight); the bend side that keeps every segment within 30 deg above level
      const mk = (bA) => { const q9 = []; for (let q = 0; q <= 8; q++) { const v = q / 8, bend = bA * Math.sin(Math.PI * v * 0.85); q9.push([r0[0] - sg * 1 + dir[0] * L * v + nrm[0] * bend, r0[1] + dir[1] * L * v + nrm[1] * bend + 2.4 * v * v * g]); } return q9; };
      const up = (q9) => Math.max(...q9.slice(1).map((p, j) => Math.atan2(q9[j][1] - p[1], Math.abs(p[0] - q9[j][0]) + 1e-6) / D2R));
      const bA = (0.24 + 0.12 * hash(i + 5)) * L * (hash(i * 1.9) < 0.5 ? -1 : 1);
      let pts = mk(bA); if (up(pts) > 30) pts = mk(-bA); if (up(pts) > 30) pts = mk(0);
      hair += looseLock(pts, 1.2, 0.3, P, C, { beadK: 0.6 });
      const fp = pts[4], fa = ang + 0.45 + 0.25 * hash(i + 7), fd = [sg * Math.cos(fa), Math.sin(fa)], fl = L * (0.3 + 0.12 * hash(i + 9));   // the one fork, below the main line
      hair += looseLock([0, 1, 2, 3].map((q) => { const v = q / 3; return [fp[0] + fd[0] * fl * v, fp[1] + fd[1] * fl * v + 0.8 * v * v]; }), 0.8, 0.25, P, C, { beadK: 0.5 });
    }
  }
  // water trails 0.3 wide (#dfe9f5 at 50 %) from 3-4 tips down the glass to the sill
  const trails = tips.slice().sort((p, q) => hash(p[0] * 3.1) - hash(q[0] * 3.1)).slice(0, 4).map((q, i) => lineP(`M${f(q[0])},${f(q[1] + 1.2)} Q${f(q[0] + 0.3 * (hash(i) - 0.5))},${f((q[1] + sill) / 2)} ${f(q[0] + 0.2)},${f(sill + 0.5)}`, P.fog, 0.3, `opacity="0.5"`)).join("");
  // the face, pressed: pale flattened patches (#dfe6ee on #c9d2dc), crisp, no outline, a fog ring 1 wide round each
  const hp = bbHeadParts(e, P, C, { yaw: 0, t, yBot: 40, faceLock: 0, moonRim: S.moonRim ?? 1 });
  let face = hp.face;
  if (press > 0.01) {
    const ring = (cx, cy, rx, ry) => `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx + 0.5)}" ry="${f(ry + 0.5)}" fill="none" stroke="${P.fog}" stroke-width="1" opacity="${f(0.35 * press)}"/>` + `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="${P.press}" opacity="${f(press)}"/>`;
    face += ring(0, 6.0, 3.6 * press, 1.7 * press) + ring(0, 19.2, 1.2 * press, 0.7 * press);
    const ls = tilt < 0 ? -1 : 1; face += ring(ls * 7.6, 16.2, 1.9 * press, 1.4 * press);
  }
  const fl = S.faceLock ?? 1, lock = fl ? looseLock([[0.25 * fl, -0.6], [2.9 * fl, 3.4], [5.3 * fl, 8.2], [6.3 * fl, 11.2], [6.55 * fl, 14.5], [6.3 * fl, 19.5], [6.8 * fl, 24.5]], 1.2, 0.5, P, C, { beadK: 0.8, ink: C.iw * 0.6 }) : "";
  // fog on the glass (C4): a ring 2.5 wide, #dfe9f5 at 35 %, its inner edge 0.8 outside the lips; never over the eyes or the open dark of the mouth
  let fogS = "";
  if (fog > 0.01) { const { a, yt, yb } = bbMouthG(w), gr = 0.55 + 0.8 + 1.25 * (0.6 + 0.4 * fog); fogS = `<path d="${smoothD(bbMouthPts(a, Math.min(yt, 23.0), Math.max(yb, 24.6), (x) => x, gr), true)}" fill="none" stroke="${P.fog}" stroke-width="${f(2.5 * (0.6 + 0.4 * fog))}" opacity="${f(0.35 * fog)}"/>`; }
  // the neck from below the sill to inside the head (hidden under the curtains but between them under the chin)
  const nTop = T([0, 23.4]), nBase = [0, sill + 6];
  const neck = bbNeck(nBase, nTop, P, C, { chinAt: (30 + 11 * w) - 23.4, wail: w });
  logHead({ owner: S.owner ?? "banshee.glass", head: [ox, oy], rot: tilt, headH: 30 * k, headW: 20.5 * k, jaw: [ox + nTop[0] * k, oy + nTop[1] * k], neckTop: [ox + nTop[0] * k, oy + nTop[1] * k], neckBase: [ox + nBase[0] * k, oy + nBase[1] * k], k: 1, view: "front", hidden: true });
  const HG = (x) => `<g transform="rotate(${f(tilt)}) translate(0,-15)">${x}</g>`;
  const s = neck + back + HG(face) + hair + HG(lock + fogS) + trails;
  return { svg: `<g class="banshee-glass" transform="translate(${f(ox)},${f(oy)}) scale(${f(k)})">${s}</g>`, A: { head: { x: ox, y: oy }, k, sill: oy + sill * k } };
}

// ================================================================== hands (C7): one silhouette, a palm 10 x 11 (a rounded trapezoid 6.5 wide at the wrist), a thumb 9 x 2.6 on the
// side at 20-30 deg off the palm's axis, three lobes 16 / 17 / 15 (3.2 -> 2.4 wide, touching for their first 5.5, 4 deg apart at rest, one soft bend at
// 45 % of 8 / 12 / 15 deg so they are never parallel rods), long cracked square grey nails. No knuckles, veins, creases, no outlined circle on the palm.
const BB_HAND = {   // lobes [spread deg, flex at the root, flex at the bend] x3 (first lobe = the thumb side); thumb [angle out, flex, flex]; turn { yaw, pitch, roll }
  BH1: { l: [[4, 0, 0], [0, 0, 0], [-4, 0, 0]], th: [26, 0, 5], turn: { yaw: 180 }, pads: true },
  BH2: { l: [[3, 72, 18], [0, 74, 18], [-3, 72, 18]], th: [30, 30, 40], turn: { yaw: 180, pitch: -62 } },
  BH3: { l: [[4, 0, 6], [0, 0, 8], [-4, 0, 6]], th: [26, 0, 5], turn: { yaw: 0, pitch: 0 } },
  BH4: { l: [[5, 16, 26], [0, 16, 26], [-5, 16, 26]], th: [32, 8, 10], turn: { yaw: 180, pitch: 50 } },
  BH5: { l: [[2, 85, 105], [0, 88, 108], [-2, 85, 105]], th: [10, 38, 30], turn: { yaw: 160, pitch: 10 }, fist: true },
  BH6: { l: [[3, 38, 62], [0, 42, 66], [-3, 40, 62]], th: [22, 18, 14], turn: { yaw: 165 } },
  BH7: { l: [[4, 14, 30], [0, 14, 32], [-4, 14, 30]], th: [26, 6, 10], turn: { yaw: 0 } },
  BH8: { l: [[2, 48, 70], [0, 88, 108], [-2, 86, 106]], th: [12, 40, 28], turn: { yaw: 20 } },
  BH9: { l: [[2, 8, 18], [0, 8, 20], [-2, 8, 18]], th: [22, 8, 10], turn: { yaw: 30 } },
};
const BB_BEND = [8, 12, 15];   // the in-plane soft bend at 45 % of each lobe (deg, away from the thumb); the roots lean 6 toward the thumb to balance it
const rotAx = (v, a, deg) => { const th = deg * D2R, c = Math.cos(th), s = Math.sin(th), d = v3.dot(a, v), cr = v3.cross(a, v); return [v[0] * c + cr[0] * s + a[0] * d * (1 - c), v[1] * c + cr[1] * s + a[1] * d * (1 - c), v[2] * c + cr[2] * s + a[2] * d * (1 - c)]; };
const handXf = (tn) => { const ry = (tn.yaw ?? 0) * D2R, rx = (tn.pitch ?? 0) * D2R, rz = (tn.roll ?? 0) * D2R; return (p) => { let [x, y, z] = p; const x1 = x * Math.cos(ry) + z * Math.sin(ry), z1 = -x * Math.sin(ry) + z * Math.cos(ry); const y2 = y * Math.cos(rx) - z1 * Math.sin(rx), z2 = y * Math.sin(rx) + z1 * Math.cos(rx); return [x1 * Math.cos(rz) - y2 * Math.sin(rz), x1 * Math.sin(rz) + y2 * Math.cos(rz), z2]; }; };
const lerpPose = (A, B, u) => ({ l: A.l.map((r, i) => r.map((v, j) => lerp(v, B.l[i][j], u))), th: A.th.map((v, j) => lerp(v, B.th[j], u)), turn: { yaw: lerp(A.turn.yaw ?? 0, B.turn.yaw ?? 0, u), pitch: lerp(A.turn.pitch ?? 0, B.turn.pitch ?? 0, u), roll: lerp(A.turn.roll ?? 0, B.turn.roll ?? 0, u) }, pads: u < 0.5 ? A.pads : B.pads, fist: u > 0.5 ? B.fist : A.fist });
// the bare forearm outline (C7): 5 wide at the wrist widening to 7.5 at 15 up, both contours curved, a 0.8 bump at the wrist. O = wrist, U = unit
// along the forearm toward the elbow, V = across (both 2D, may be foreshortened), L = cm drawn
function forearmD(O, U, V, L, bump = 1) {
  const hw = (y) => y < 15 ? lerp(2.5, 3.75, sm01(y / 15) * 0.85 + 0.15 * (y / 15)) : 3.75 - 0.3 * clamp((y - 15) / 25), Ls = [], Rs = [];
  for (const y of [-0.6, 0.6, 1.7, 3, 5, 7.5, 10, 13, 16, 20, 25, 31, 38].filter((y) => y < L - 0.5).concat([L])) {
    const b = 0.8 * Math.exp(-(((y - 1.8) / 1.1) ** 2)), at = (x) => [O[0] + U[0] * y + V[0] * x, O[1] + U[1] * y + V[1] * x];
    Ls.push(at(-(hw(y) + (bump < 0 ? b : 0)))); Rs.push(at(hw(y) + (bump >= 0 ? b : 0)));
  }
  return smoothD([...Ls, ...Rs.reverse()], true);
}
// the hand in cm, wrist at the origin, fingers up (-y) before o.turn. o: pose, ts (thumb side on screen before turning: -1 left, +1 right), curl [3] 0-1 extra flex,
// lift [3] cm (BH3 feeling), arch 0-1 (BH1 lobes arch so the nails ride the glass), snap 0-1 (BH4 -> BH5 in 3 frames), turn override, P, C, comb (a silverComb o) in BH5/BH6,
// fore (cm of bare forearm drawn back from the wrist, with the torn sleeve strips at its end when o.sleeve or fore >= 20), rose, press (pale pads)
function bbHandSvg(o, P, C) {
  let pose = BB_HAND[o.pose ?? "BH9"] ?? BB_HAND.BH9;
  if (o.snap != null && o.snap > 0) pose = lerpPose(BB_HAND.BH4, BB_HAND.BH5, clamp(o.snap));
  if (o.arch) pose = { ...pose, l: pose.l.map(([a, b, c]) => [a, b + 22 * o.arch, c + 26 * o.arch]) };
  if (o.curl) pose = { ...pose, l: pose.l.map(([a, b, c], i) => [a, b + 60 * (o.curl[i] ?? 0), c + 70 * (o.curl[i] ?? 0)]) };
  if (o.lift) pose = { ...pose, l: pose.l.map(([a, b, c], i) => [a, b - 18 * (o.lift[i] ?? 0), c + 4 * (o.lift[i] ?? 0)]) };
  const tn = { ...pose.turn, ...(o.turn ?? {}) }, X = handXf(tn), ts = o.ts ?? -1, sd = o.sd ?? [Z.sh, 0];
  const pr = (p) => X(p);
  // palm: a rounded trapezoid, 6.5 wide at the wrist, 10 at the lobes' roots, 11 long
  const palm3 = [[-3.25, 0.5], [-3.9, -2.4], [-4.6, -6], [-5.0, -9.6], [-4.3, -11.1], [0, -11.5], [4.3, -11.1], [5.0, -9.6], [4.6, -6], [3.9, -2.4], [3.25, 0.5], [0, 0.9]].map(([x, y]) => pr([x, y, 0]));
  const bn = pr([0, 0, 1]), backVis = bn[2] > 0, pz = pr([0, -6, 0])[2];
  const palmD = smoothD(palm3.map((p) => [p[0], p[1]]), true);
  const L = [16, 17, 15], xs = [3.25 * ts, 0, -3.25 * ts], ry = [-10.3, -10.9, -10.1], bendOn = !pose.fist;
  const lobes = pose.l.map(([sp, a1, a2], i) => {
    const th = (sp + (bendOn ? 6 : 0)) * ts * D2R, d0 = [Math.sin(th), -Math.cos(th), 0], ax = [Math.cos(th), Math.sin(th), 0];
    const R0 = [xs[i], ry[i], 0], d1 = rotAx(d0, ax, a1); let d2 = rotAx(d0, ax, a1 + a2); const n2 = rotAx([0, 0, 1], ax, a1 + a2);
    if (bendOn) d2 = rotAx(d2, n2, BB_BEND[i] * ts);
    const P1 = v3.add(R0, v3.mul(d1, L[i] * 0.45)), P2 = v3.add(P1, v3.mul(d2, L[i] * 0.55));
    return { i, R0, P1, P2, d2, n2, a1, a2, s: [pr(R0), pr(P1), pr(P2)] };
  });
  // the thumb: rooted on the SIDE of the palm 3 from the wrist, 20-30 deg off the palm's axis
  const [ta, tf1, tf2] = pose.th, tth = Math.min(35, ta) * D2R, td0 = [ts * Math.sin(tth), -Math.cos(tth), 0], tax = [Math.cos(tth), ts * Math.sin(tth), 0];
  const T0 = [ts * 4.0, -3.2, -0.6], T1 = v3.add(T0, v3.mul(rotAx(td0, tax, tf1), 4.1)), td2 = rotAx(td0, tax, tf1 + tf2), T2 = v3.add(T1, v3.mul(td2, 4.9)), tn2 = rotAx([0, 0, 1], tax, tf1 + tf2);
  const thumb = { s: [pr(T0), pr(T1), pr(T2)], d2: td2, n2: tn2, P2: T2 };
  const W3 = [1.6, 1.4, 1.2], TW = [1.3, 1.25, 1.0];
  const tubeOf = (sg, W) => tube(sg.map((p) => [p[0], p[1]]), W, { cap: 0.85 });
  const flat = [], sep = [];
  lobes.forEach((lb) => { if (lb.a1 < 35 && lb.a1 + lb.a2 < 75) flat.push(tubeOf(lb.s, W3)); else { if (lb.a1 < 35) flat.push(tubeOf(lb.s.slice(0, 2), W3.slice(0, 2))); sep.push({ d: lb.a1 < 35 ? tubeOf(lb.s.slice(1), W3.slice(1)) : tubeOf(lb.s, W3), z: (lb.s[1][2] + lb.s[2][2]) / 2, lb }); } });
  const thumbFlat = tf1 < 30 && tf1 + tf2 < 60;
  if (thumbFlat) flat.push(tubeOf(thumb.s, TW)); else sep.push({ d: tubeOf(thumb.s, TW), z: (thumb.s[1][2] + thumb.s[2][2]) / 2 + 0.6, thumb: true });
  const skin = P.skin, skinS = P.skinS, ink = (d, w2) => `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${f(w2)}" stroke-linejoin="round"/>`;
  const shadeOf = (d, k2 = 1) => crescent(d, skin, skinS, sd[0] * 1.1 * k2, sd[1] * 1.1 * k2);
  let s = "";
  // the forearm (bare, long) back from the wrist: torn wet sleeve strips at its end, one wet highlight, three beads
  if (o.fore) {
    const O = pr([0, 0, 0]), U3 = sub2(pr([0, 1, 0]), O), V3 = sub2(pr([1, 0, 0]), O), fd = forearmD([O[0], O[1]], U3, V3, o.fore, -ts);
    s += ink(fd, C.ow * 2) + crescent(fd, skin, skinS, sd[0] * 1.5, sd[1] * 1.5);
    const at = (y, x) => { const q = pr([x, y, 0]); return [q[0], q[1]]; };
    s += lineP(smoothD([at(1.5, 0.6), at(o.fore * 0.35, 1.0), at(o.fore * 0.75, 0.9)]), P.hl, 0.32, `opacity="0.85"`);
    [0.22, 0.5, 0.78].forEach((u, j) => { const q = at(o.fore * u, (hash(j + 4) - 0.5) * 3); s += beadSvg(q[0], q[1], { ...P, hair: P.skin }, C, 0.6); });
    if (o.sleeve || o.fore >= 20) { const fa = at(o.fore, 0); for (let j = 0; j < 4; j++) { const u = (j - 1.5) / 1.5, base = at(o.fore - 0.3, u * 3.2), ln = 4 + 4 * hash(j + 9), dir = o.stripDir ?? [0, 1]; const tip = [base[0] + dir[0] * ln + u * 0.6, base[1] + dir[1] * ln]; s += `<path d="M${f(base[0] - 1.0)},${f(base[1])} Q${f((base[0] + tip[0]) / 2 + 0.6)},${f((base[1] + tip[1]) / 2)} ${f(tip[0])},${f(tip[1])} L${f(base[0] + 1.0)},${f(base[1])} Z" fill="${P.gown}" stroke="${INK}" stroke-width="${f(C.iw)}" stroke-linejoin="round"/>` + (j % 2 ? "" : dropSvg(tip[0], tip[1] + 0.5, 0.35, P, C)); } void fa; }
  }
  const behind = sep.filter((q) => q.z < pz - 0.2).sort((a, b) => a.z - b.z), front = sep.filter((q) => q.z >= pz - 0.2).sort((a, b) => a.z - b.z);
  const sepSvg = (q) => ink(q.d, C.ow * 2) + shadeOf(q.d, 0.8);
  // nails: a tapered cap 4.5 long (3 on the lobe, 1.5 beyond), 2.4 -> 1.6 chipped square end; each crack different; the thumb's short and split
  const nailSvg = (lb, which) => {
    const isT = which === 3, len = isT ? 2.6 : 4.5, on = isT ? 1.9 : 3, P2 = lb.P2, d2 = lb.d2, n2 = lb.n2, side = v3.nrm(v3.cross(d2, n2));
    const lift = 0.85, base = v3.add(v3.add(P2, v3.mul(d2, -on)), v3.mul(n2, lift)), end = v3.add(v3.add(P2, v3.mul(d2, len - on)), v3.mul(n2, lift * 0.6));
    const wB = isT ? 1.0 : 1.2, wE = isT ? 0.75 : 0.8, vis = (pr(v3.add(P2, n2))[2] - pr(P2)[2]) > 0;
    const q = [v3.add(base, v3.mul(side, wB)), v3.add(end, v3.mul(side, wE)), v3.add(end, v3.mul(side, -wE)), v3.add(base, v3.mul(side, -wB))].map(pr);
    if (which === 2) q.splice(2, 0, pr(v3.add(v3.add(end, v3.mul(d2, -0.7)), v3.mul(side, -wE * 0.1))));
    const dq = `M${pt(q[0])} L${pt(q[1])} ${q.slice(2).map((p) => "L" + pt(p)).join(" ")} Z`;
    if (!vis) { const tq = [pr(v3.add(P2, v3.mul(side, wE))), q[1], q[q.length - 2], pr(v3.add(P2, v3.mul(side, -wE)))]; return `<path d="M${tq.map(pt).join(" L")} Z" fill="${mix(P.nail, INK, 0.25)}" stroke="${INK}" stroke-width="${f(C.iw * 0.8)}" stroke-linejoin="round"/>`; }
    let n = `<path d="${dq}" fill="${P.nail}" stroke="${INK}" stroke-width="${f(C.iw * 0.9)}" stroke-linejoin="round"/>`;
    const e0 = mid2(q[1], q[q.length - 2], 0.5), bm = mid2(q[0], q[q.length - 1], 0.5);
    n += lineP(`M${pt(q[1])} L${pt(q[q.length - 2])}`, P.chip, Math.max(0.3, C.iw * 0.9));
    n += lineP(`M${pt(mid2(q[0], q[1], 0.25))} L${pt(mid2(q[0], q[1], 0.8))}`, mix(P.nail, "#ffffff", 0.35), Math.max(0.2, C.iw * 0.6), `opacity="0.8"`);
    if (which === 0) n += lineP(`M${pt(mid2(bm, e0, 0.25))} L${pt(mid2(bm, e0, 0.95))}`, P.crack, 0.3);
    if (which === 1) n += lineP(`M${pt(mid2(q[0], q[1], 0.45))} L${pt(mid2(q[3], q[2], 0.85))}`, P.crack, 0.3);
    if (which === 2) n += lineP(`M${pt(mid2(q[3] ?? q[2], q[4] ?? q[3], 0.3))} L${pt(mid2(bm, e0, 0.6))}`, P.crack, 0.25);
    if (which === 3) n += lineP(`M${pt(e0)} L${pt(mid2(bm, e0, 0.35))}`, P.crack, 0.3);
    if (P.nailL && o.fireNails) n += lineP(`M${pt(q[0])} L${pt(q[1])}`, P.nailL, 0.35);
    return n;
  };
  const nails = [...lobes.map((lb, i) => ({ lb, i })), { lb: thumb, i: 3 }];
  behind.forEach((q) => { s += sepSvg(q); });
  nails.filter((n) => behind.some((q) => q.lb === n.lb || (q.thumb && n.i === 3))).forEach((n) => { s += nailSvg(n.lb, n.i); });
  const all = [palmD, ...flat];
  s += all.map((d) => ink(d, C.ow * 2)).join("") + all.map((d) => fillP(d, skin)).join("");
  const sil = uid("bh");
  s += `<clipPath id="${sil}">${all.map((d) => `<path d="${d}"/>`).join("")}</clipPath><g clip-path="url(#${sil})">${all.map((d) => `<path d="${d}" fill="${skinS}" transform="translate(${f(sd[0] * 1.6)},${f(sd[1] * 1.6)})"/>`).join("")}${all.map((d) => `<path d="${d}" fill="${skin}" transform="translate(${f(-sd[0] * 0.4)},${f(-sd[1] * 0.4)})"/>`).join("")}</g>`;
  // the lobes lie side by side and touch for their first 5.5: one fine line between them there
  lobes.slice(0, 2).forEach((lb, i) => { const nb2 = lobes[i + 1]; if (lb.a1 < 35 && nb2.a1 < 35) { const a = mid2(lb.s[0], nb2.s[0]), b = mid2(lb.s[1], nb2.s[1], 0.5), c = mid2(a, b, 0.72); s += inkP(`M${pt(mid2(a, b, 0.05))} L${pt(c)}`, C.iw * 0.8); } });
  if (backVis && !o.noWet) s += lineP(`M${pt(pr([-2.5 * ts, -1.5, 0.3]))} Q${pt(pr([0.4 * ts, -6, 0.3]))} ${pt(pr([1.6 * ts, -9.6, 0.3]))}`, P.hl, 0.35, `opacity="0.9"`);
  // pressed pads: paler patches, NO outline
  if (o.press && pose.pads) { const pale = P.press ?? mix(skin, "#ffffff", 0.4); s += [[0, -4.2, 3.4, 2.6], ...lobes.map((lb) => [lb.s[2][0], lb.s[2][1] + 1.2, 1.1, 1.7]), [thumb.s[2][0], thumb.s[2][1] + 0.8, 1.0, 1.4]].map(([x, y, rx, ry], j) => { const c = j ? [x, y] : pr([x, y, 0]); return `<ellipse cx="${f(c[0])}" cy="${f(c[1])}" rx="${f(rx * o.press)}" ry="${f(ry * o.press)}" fill="${pale}" opacity="0.9"/>`; }).join(""); }
  if (o.comb) {
    if (pose.fist) { const hp = pr([ts * 4.2, -6.6, -2.2]); s += `<g transform="translate(${f(hp[0])},${f(hp[1])}) rotate(${f(o.combRot ?? 0)})">${silverComb(o.comb)}</g>`; }
    else { const c0 = pr([0, -7.2, -1.4]), ax = sub2(pr([1, -7.2, -1.4]), c0), ay = sub2(pr([0, -8.2, -1.4]), c0); s += `<g transform="matrix(${f(ax[0])},${f(ax[1])},${f(ay[0])},${f(ay[1])},${f(c0[0])},${f(c0[1])})">${silverComb(o.comb)}</g>`; }
  }
  front.forEach((q) => { s += sepSvg(q); });
  nails.forEach((n) => { if (!behind.some((q) => q.lb === n.lb || (q.thumb && n.i === 3))) s += nailSvg(n.lb, n.i); });
  if (o.rose && P.thin) [lobes[0], lobes[2]].forEach((lb) => { s += `<g opacity="0.75">${rimOn(tubeOf(lb.s, W3), P.thin, lb.s[2][0] > 0 ? 1 : -1, 0, 0.32)}</g>`; });
  return s;
}
// bansheeHand(st): a close hand (keys: the usage block above)
export function bansheeHand(st = {}) {
  const S = { ...st }, k = S.k ?? 14, C = bbC(k), light = S.light ?? "S", P = bansheePal(light, S);
  setLight(light, S.key ?? -1, !!S.flip);
  const a = (S.ang ?? 0) * D2R, sd = [Z.sh * Math.cos(-a) * (S.flip ? -1 : 1), Z.sh * Math.sin(-a)];
  const svg = bbHandSvg({ ...S, fore: S.fore ?? 14, sd }, P, C);
  return { svg: `<g class="banshee-hand" transform="translate(${f(S.x ?? 0)},${f(S.y ?? 0)}) rotate(${f(S.ang ?? 0)}) scale(${f(S.flip ? -k : k)},${f(k)})">${svg}</g>`, A: { wrist: { x: S.x ?? 0, y: S.y ?? 0 } } };
}

// ================================================================== banshee(st): the whole figure (keys: the usage block above). 3D frame [lat (+ = her left), up, fwd], fwd = x of C5.
export function bansheePosture(st = {}) {
  const base = BANSHEE_STATES[st.state ?? "sheet"] ?? BANSHEE_STATES.sheet, Q = { ...base, ...(st.posture ?? {}) }, a = Q.neck * D2R;
  const col = [0, Q.col[1], Q.col[0]], nt = [0, Q.col[1] + 12 * Math.sin(a), Q.col[0] + 12 * Math.cos(a)], hc = [0, Q.head[1], Q.head[0]], hump = [0, Q.hump[1], Q.hump[0]];
  // the back: ONE curve up from the hem, leaning from h 60, over the hump
  const p0 = [1.6, 60], p2 = [Q.hump[0] - 3, Q.hump[1] - 1.2], c = [2 + 0.1 * Q.hump[0], lerp(60, Q.hump[1], 0.45)], back = [[0, 0], [0.5, 20], [1.0, 40]];
  for (let i = 0; i <= 12; i++) { const u = i / 12; back.push([(1 - u) ** 2 * p0[0] + 2 * u * (1 - u) * c[0] + u * u * p2[0], (1 - u) ** 2 * p0[1] + 2 * u * (1 - u) * c[1] + u * u * p2[1]]); }
  back.push([Q.hump[0], Q.hump[1]]);
  return { Q, col, nt, hc, hump, back, crown: Q.crown, face: Q.head[1], headTilt: Q.headTilt ?? 0 };
}
const backXat = (BC, h) => { for (let i = 1; i < BC.length; i++) if (BC[i][1] >= h) { const a = BC[i - 1], b = BC[i], u = (h - a[1]) / Math.max(1e-6, b[1] - a[1]); return lerp(a[0], b[0], clamp(u)); } return BC[BC.length - 1][0]; };
const LATW = [[0, 32], [30, 28.5], [60, 25.5], [100, 22], [140, 20.5], [220, 19]];
const latW = (h) => { for (let i = 1; i < LATW.length; i++) if (h <= LATW[i][0]) { const a = LATW[i - 1], b = LATW[i]; return lerp(a[1], b[1], (h - a[0]) / (b[0] - a[0])); } return 19; };
// irregular ragged edge along a hull polygon: between two flagged points insert uneven tears (dir +1 down = points, -1 up = notches); never a regular zigzag
function ragged(H, amp, seed, dir) {
  const o = [];
  for (let i = 0; i < H.length; i++) {
    const a = H[i], b = H[(i + 1) % H.length]; o.push([a[0], a[1]]);
    if (!(a[2] && b[2])) continue;
    const span = Math.abs(b[0] - a[0]), n = Math.max(2, Math.round(span / 4.2));
    let u = 0;
    for (let j = 0; j < n; j++) {
      u += (0.6 + 0.8 * hash(seed + i * 3.1 + j * 1.7)) / n; if (u >= 0.97) break;
      const q = hash(seed + i * 7.3 + j * 2.9), big = q > 0.62, dd = dir > 0 ? amp * (big ? 0.9 + 1.4 * q : 0.15 + 0.5 * q) : -amp * (0.2 + 0.8 * q);
      o.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u) + (j % 2 || big ? dd : dd * 0.2)]);
    }
  }
  return o;
}
// a closed outline from a hull whose hem points are flagged (p[2]): smooth along the rest, pointed tears along the hem run (fix 3 Dec: the cloak and
// the cape were flat polygons with a short sawtooth). o: step (cm between tears), down [min, max] (tips hang below the hem), up [min, max] (notches rise
// into the cloth), n (a fixed tear count: use it on anything that moves), seed. Returns { d, pts } (pts = the polygon, for spanAt).
function hemD(H, o = {}) {
  const n = H.length, fl = H.map((p) => !!p[2]), s0 = fl.findIndex((v, i) => v && !fl[(i - 1 + n) % n]);
  if (s0 < 0) return { d: smoothD(H, true), pts: H };
  const R = [...H.slice(s0), ...H.slice(0, s0)], m0 = R.findIndex((p) => !p[2]), m = m0 < 2 ? 2 : m0;
  const hem = R.slice(0, m), top = R.slice(m), sd = o.seed ?? 1, L = plen(hem), tot = L[L.length - 1] || 1e-6;
  const nT = o.n ?? Math.max(2, Math.round(tot / (o.step ?? 6))),   /* o.n: a fixed count, so tears never pop in or out as the outline moves */ pts = [hem[0]], [d0, d1] = o.down ?? [2, 8], [u0, u1] = o.up ?? [1, 4];
  // uneven strips, never a sawtooth: each tear is a tongue (near-parallel sides, then a point off-centre), its length from a skewed hash
  let acc = 0; const cuts = [0];
  for (let j = 0; j < nT; j++) { acc += 0.45 + 1.1 * hash(sd * 1.9 + j * 3.7); cuts.push(acc); }
  for (let j = 0; j < nT; j++) {
    const a = cuts[j] / acc, b = cuts[j + 1] / acc, q = hash(sd * 3.3 + j * 2.1), dn = lerp(d0, d1, Math.pow(q, 1.4)), at = (u) => atLen(hem, L, tot * clamp(u, 0, 0.999))[0];
    const pl = at(lerp(a, b, 0.12)), pr = at(lerp(a, b, 0.88)), tip = at(lerp(a, b, 0.3 + 0.4 * hash(sd + j * 5.3))), sl = at(lerp(a, b, 0.22)), sr = at(lerp(a, b, 0.74));
    pts.push(pl, [sl[0], sl[1] + dn * 0.55], [tip[0], tip[1] + dn], [sr[0], sr[1] + dn * (0.35 + 0.3 * hash(sd + j))], pr);
    if (j < nT - 1) { const pn = at(b); pts.push([pn[0], pn[1] - lerp(u0, u1, hash(sd * 5.1 + j))]); }
  }
  const last = hem[hem.length - 1]; pts.push(last);
  return { d: `M${pt(last)} ${smC([last, ...top, hem[0]])} ${pts.slice(1).map((p) => "L" + pt(p)).join(" ")} Z`, pts: [...pts, ...top] };
}
// [min x, max x] where a polygon crosses the screen row y (null when it does not)
const spanAt = (P, y) => { let a = 1e9, b = -1e9; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; if (p[1] !== q[1] && (p[1] - y) * (q[1] - y) <= 0) { const x = lerp(p[0], q[0], (y - p[1]) / (q[1] - p[1])); a = Math.min(a, x); b = Math.max(b, x); } } return a < b ? [a, b] : null; };
export function banshee(st = {}) {
  const S0 = { ...st }, B = bansheePosture(S0), Q = B.Q, S = { headTilt: B.headTilt, ...S0 }, k = S.k ?? 4, C = bbC(k), light = S.light ?? "S", P = bansheePal(light, S), t = S.t ?? 0, far = light === "X";
  setLight(light, S.key ?? -1, !!S.flip);
  const yaw = viewYaw(S.view ?? "front"), cy = Math.cos(yaw * D2R), sy = Math.sin(yaw * D2R), yawN = ((yaw % 360) + 540) % 360 - 180, facing = Math.abs(yawN) < 90, sideV = Math.abs(sy) > 0.85;
  const headTurn = S.headTurn ?? 0, tilt = S.headTilt ?? 0, hyaw = yaw + headTurn, dr = S.hairDrift ?? 1;
  const scr = (p) => { const r = proj(p, yaw), x = S.trueSide ? p[2] * Math.sign(sy || 1) + p[0] * cy : r.x; return [x, r.y + PITCH * r.d * (p[1] < 40 ? 1 - p[1] / 40 : 0)]; };
  const dep = (p) => proj(p, yaw).d;
  const sh = Z.sh, out = { tat: "", tatF: "", curtB: "", armsBack: "", cloak: "", gown: "", armsFront: "", armsUp: "", cape: "", hood: "", neck: "", head: "", curtF: "", locks: "", armsTop: "", mist: "" };
  const fwdSg = Math.sign(sy) || 1, backDir = [-fwdSg * (sideV ? 1 : Math.abs(sy)), -0.6];   // screen direction of her back (for the moon rim)
  // ---- arms: two bones 36 / 44, hand 27; the elbow bends back (mantis)
  const shJ = (sg) => [sg * 15, Q.col[1] + 3, Q.col[0] - 2.5];
  const defW = (sg) => S.state === "window" ? [sg * 15, Q.col[1] + 3 - 79, Q.col[0] - 1.5] : S.state === "glide" ? [sg * 17, Q.col[1] + 3 - 77, Q.col[0] - 7] : S.state === "far" ? [sg * 18.5, Q.col[1] + 3 - 78, Q.col[0] + 1] : [sg * 19.5, 82, Q.col[0] + 7];
  const arm = (sg) => {
    const key = sg < 0 ? "R" : "L", Sj = shJ(sg), tgt = S.W?.[key] ?? defW(sg), pole = S.E?.[key] ?? [sg * 0.3, 0.1, -1];
    const r = ik3(Sj, tgt, 36, 44, pole), dirW = v3.nrm(v3.sub(r.W, r.E));
    return { key, sg, S: Sj, E: r.E, W: r.W, dirW, tip: v3.add(r.W, v3.mul(dirW, 27)), hand: S.hand?.[key] ?? S.H?.[key] ?? "BH9" };
  };
  const arms = [arm(-1), arm(1)];
  // ---- the cloak: rings [centre fwd, h, lat half, fwd half] from the C5 back curve and the front edge hanging plumb from the collar
  const frontX = (h) => Q.col[0] + 1.5 + 2.5 * clamp(1 - h / Q.col[1]) + 7 * Math.pow(clamp(1 - h / 45), 1.6);   // plumb from the collar, the hem spreading on the ground
  const topH = Math.min(Q.col[1] - 2, Q.hump[1] - 8), hs = [0, 12, 30, 60, lerp(60, topH, 1 / 3), lerp(60, topH, 2 / 3), topH];
  const ring = (h, extraLat = 0, extraF = 0) => { const b = backXat(B.back, h), fr = Math.max(b + 10, frontX(h)); return [(b + fr) / 2, h, latW(h) + extraLat, (fr - b) / 2 + extraF]; };
  const R = hs.map((h) => ring(h));
  const shH = Math.min(Q.col[1] + 2, Q.hump[1] - 3), shR = [(backXat(B.back, shH) + Q.col[0] + 1) / 2, shH, 20, Math.max(6, (Q.col[0] + 1 - backXat(B.back, shH)) / 2)];
  const humpR = [Q.hump[0] - 4, Q.hump[1] - 6, 13, 7];
  const ringPts = (r, n = 20, flag = 0, a0 = 0) => { const o = []; for (let i = 0; i < n; i++) { const a = a0 + i / n * Math.PI * 2, q = scr([r[2] * Math.cos(a), r[1], r[0] + r[3] * Math.sin(a)]); q.push(flag); o.push(q); } return o; };
  const clPts = [...ringPts(R[0], 30, 1), ...R.slice(1).flatMap((r) => ringPts(r)), ...ringPts(shR), ...ringPts(humpR), ...ringPts([Q.hump[0] - 3, Q.hump[1] - 1.5, 9, 4.5], 12)];   // the hump crest as a small round ring: a single top point drew an ear
  const CK = hemD(hull(clPts), { n: far ? 7 : 12, down: [0.4, 2.5], up: far ? [2, 6] : [6, 24], seed: 3 }), cloakD = CK.d;
  // the shoulder cape (C9) hangs to the elbows; a raised elbow (shot 3) is left out of it, so the cape never climbs the reaching arm
  const hang = arms.filter((a) => a.E[1] < a.S[1] - 8), elH = Math.max(70, Math.min(Q.col[1] - 26, hang.length ? hang.reduce((s, a) => s + a.E[1], 0) / hang.length - 4 : Q.col[1] - 34)), elR = ring(elH, 1, 1);
  const capPts = [...ringPts([shR[0], shR[1] + 1, 19.5, shR[3] + 1.5]), ...ringPts([humpR[0], humpR[1] + 1, 13.5, 8]), ...ringPts([Q.hump[0] - 3, Q.hump[1], 10, 5], 12), ...ringPts(elR, 24, 1), ...hang.map((a) => [...scr(v3.add(a.E, [a.sg * 2.2, 0, -2])), 1])];
  const CP = hemD(hull(capPts), { n: far ? 5 : 7, down: far ? [3, 8] : [3, 30], up: [0.5, 4], seed: 11 }), capD = CP.d;
  // tatters (C9): seven, 20-45 long, 4-12 wide, uneven, hanging plumb from the cloak's lower part, trailing on the ground; the ends darkest
  [[-150, 0], [-110, 1], [-70, 2], [180, 3], [70, 4], [115, 5], [155, 6]].forEach(([ad, i]) => {
    const a = (ad + 10 * (hash(i + 5) - 0.5)) * D2R, ln = 20 + 25 * hash(i + 77), wd = 4 + 8 * hash(i + 33), top = ln * 0.75, rT = ring(top), r0 = R[0];
    const base = [rT[2] * Math.sin(a) * 1.01, top, rT[0] + rT[3] * Math.cos(a) * 1.01], gp = [r0[2] * Math.sin(a) * 1.03, 0.5, r0[0] + r0[3] * Math.cos(a) * 1.03];
    const tr = ln * (Math.cos(a) < -0.3 ? 0.9 : 0.3), dirG = v3.nrm([Math.sin(a), 0, Math.cos(a)]), end = v3.add(gp, v3.mul(dirG, tr));
    const q = [scr(base), scr([lerp(base[0], gp[0], 0.5), lerp(base[1], gp[1], 0.5), lerp(base[2], gp[2], 0.5)]), scr(gp), scr(end)];
    const d = tube(q, [wd / 2, wd * 0.42, wd * 0.32, 0.4], { cap: 0.4 }), d2 = tube(q.slice(2), [wd * 0.32, 0.4], { cap: 0.4 });
    const sv = `<path d="${d}" fill="${far ? P.cloak : mix(P.soak, P.cloakS, 0.45)}" stroke="${INK}" stroke-width="${f(C.iw * 0.8)}" stroke-linejoin="round"/>` + (far ? "" : `<path d="${d2}" fill="${mix(P.soak, INK, 0.35)}"/>`);
    if (dep(gp) > dep([0, 0, r0[0]])) out.tatF += sv; else out.tat += sv;
  });
  // cloak: flat fill + one shade; the soaked lowest 30 cm with a ragged tide line; long plumb folds; the moon rim on the hump and back
  const cid = uid("bk"), bb = bbox(cloakD);
  let cl = `<path d="${cloakD}" fill="${P.cloak}"/><clipPath id="${cid}"><path d="${cloakD}"/></clipPath><g clip-path="url(#${cid})">`;
  { const xe = sh > 0 ? bb.x1 - (bb.x1 - bb.x0) * 0.5 : bb.x0 + (bb.x1 - bb.x0) * 0.5; cl += `<path d="M${f(xe)},${f(bb.y0 - 5)} Q${f(xe - sh * 4)},${f((bb.y0 + bb.y1) / 2)} ${f(xe + sh * 3)},${f(bb.y1 + 5)} L${f(sh > 0 ? bb.x1 + 5 : bb.x0 - 5)},${f(bb.y1 + 5)} L${f(sh > 0 ? bb.x1 + 5 : bb.x0 - 5)},${f(bb.y0 - 5)} Z" fill="${P.cloakS}"/>`; }
  if (!far) { const tp = []; for (let x = bb.x0 - 4; x <= bb.x1 + 4; x += 2.2) tp.push([x, -30 + 3.2 * (hash(Math.round(x * 3) + 7) - 0.5) + 2.2 * Math.sin(x * 0.31) + (hash(Math.round(x / 2.2) + 41) > 0.8 ? -4 * hash(x) : 0)]); cl += fillP(`M${tp.map(pt).join(" L")} L${f(bb.x1 + 4)},40 L${f(bb.x0 - 4)},40 Z`, P.soak); }
  // long wet tears (fix 3 Dec): dark slits up from the hem between the panels, each panel with a pale wet edge; plumb fold lines from the cape down
  if (!far) {
    const yTop = bb.y0 + 0.18 * (bb.y1 - bb.y0);
    for (let j = 0; j < 6; j++) {
      const u = (j + 0.5 + 0.5 * (hash(j + 211) - 0.5)) / 6, top = -lerp(55, 118, hash(j * 1.3 + 230)), w0 = lerp(2.2, 4.2, hash(j + 250)), L2 = [], R2 = [];
      for (let i = 0; i <= 8; i++) { const v = i / 8, y = lerp(Math.max(top, yTop), 2, v), sp = spanAt(CK.pts, y); if (!sp) continue; const x = lerp(sp[0], sp[1], u), w = w0 * Math.pow(v, 0.8) / 2; L2.push([x - w, y]); R2.push([x + w * 0.7, y]); }
      if (L2.length < 3) continue;
      cl += fillP(smoothD([...L2, ...R2.reverse()], true), mix(P.soak, INK, 0.5)) + lineP(smoothD(L2.map((p) => [p[0] - 0.5, p[1]])), mix(P.cloak, "#ffffff", 0.22), C.iw * 0.9, `opacity="0.75"`);
    }
    for (let j = 0; j < 4; j++) { const u = (j + 0.2 + 0.6 * hash(j + 270)) / 4, pts = []; for (let i = 0; i <= 6; i++) { const y = lerp(yTop, -6, i / 6), sp = spanAt(CK.pts, y); if (sp) pts.push([lerp(sp[0], sp[1], u), y]); } if (pts.length > 2) cl += inkP(smoothD(pts), C.iw * 0.75, `opacity="0.55"`); }
  }
  if (P.moon && !far) cl += rimOn(cloakD, P.moon, backDir[0], backDir[1], 1.5);
  cl += `</g>` + inkP(cloakD, C.ow);
  out.cloak = cl;
  // the gown strip down the front (10-14 wide), ragged above the hem; facing views
  if (facing && !far) {
    const hsG = [Q.col[1] - 2, lerp(Q.col[1], 0, 0.3), lerp(Q.col[1], 0, 0.6), 8], fp = (h, lat) => { const r = ring(h); return scr([lat, h, r[0] + r[3] * Math.sqrt(Math.max(0, 1 - (lat / r[2]) ** 2)) + 0.6]); };
    const Lf = hsG.map((h, i) => fp(h, -lerp(5, 7, i / 3))), Rt = hsG.map((h, i) => fp(h, lerp(5, 7, i / 3))), hem = [];
    for (let j = 0; j <= 5; j++) { const p = mid2(Lf[3], Rt[3], j / 5); hem.push([p[0], p[1] + (j % 2 ? 4 + 3 * hash(j + 70) : 1)]); }
    const gd = `M${pt(Lf[0])} ${Lf.slice(1).map((p) => "L" + pt(p)).join(" ")} ${hem.map((p) => "L" + pt(p)).join(" ")} ${Rt.slice().reverse().map((p) => "L" + pt(p)).join(" ")} Z`;
    out.gown = crescent(gd, P.gown, P.gownS, sh * 3.2, 0) + inkP(gd, C.iw * 1.2);
    [0.35, 0.7].forEach((u, j) => { const a2 = mid2(Lf[1], Rt[1], u), b2 = mid2(Lf[3], Rt[3], u + 0.08 * (j ? 1 : -1)); out.gown += lineP(`M${pt(a2)} Q${pt([lerp(a2[0], b2[0], 0.5) + 1.2, lerp(a2[1], b2[1], 0.5)])} ${pt([b2[0], b2[1] + 3])}`, P.gownS, C.iw * 1.1, `opacity="0.85"`); });
  }
  // arms: the gown sleeve to the tear at mid-forearm (3-4 wet strips 4-8 long), the bare forearm (5 -> 7.5, wrist bump), the hand
  const armSvg = (a) => {
    const s2 = scr(a.S), e2 = scr(a.E), w2 = scr(a.W), T = v3.add(a.E, v3.mul(v3.sub(a.W, a.E), 0.5)), t2 = scr(T);
    let s = "";
    const U = nrm2(sub2(e2, w2)), V = [-U[1], U[0]], Ls = len2(sub2(t2, w2)) + 2;
    const fa = forearmD(w2, U, V, Ls, a.sg);
    s += `<path d="${fa}" fill="${INK}" stroke="${INK}" stroke-width="${f(C.ow * 2)}"/>` + crescent(fa, P.skin, P.skinS, sh * 1.4, 0);
    if (!far) s += lineP(`M${pt(mid2(t2, w2, 0.2))} L${pt(mid2(t2, w2, 0.75))}`, P.hl, Math.max(0.3, 1.2 / k), `opacity="0.85" transform="translate(${f(-sh * 0.9)},0)"`);
    if (!far) [0.3, 0.55, 0.8].forEach((u, j) => { const q = mid2(t2, w2, u); s += beadSvg(q[0] + V[0] * (hash(j + a.sg) - 0.5) * 3, q[1] + V[1] * (hash(j + a.sg) - 0.5) * 3, { ...P, hair: P.skin }, C, 0.7); });
    if (S.warmRim && (S.warmArms ?? ["R", "L"]).includes(a.key)) s += rimOn(fa, S.warmRim, S.warmSide ?? fwdSg, 0, 0.75);
    const sl = tube([s2, mid2(s2, e2), mid2(s2, e2, 0.88), e2, mid2(e2, t2, 0.14), mid2(e2, t2), t2], [2.9, 2.6, 2.6, 2.7, 2.7, 3.1, 3.9], { cap: 0.5 });   // a thin arm in a sleeve that bells at the tear
    s += `<path d="${sl}" fill="${INK}" stroke="${INK}" stroke-width="${f(C.ow * 2)}"/>` + crescent(sl, P.gown, P.gownS, sh * 1.8, 0);
    const u = nrm2(sub2(w2, e2)), nx = -u[1], ny = u[0];
    for (let j = 0; j < 4; j++) { const q = (j - 1.5) / 1.5, b0 = [t2[0] + nx * q * 3, t2[1] + ny * q * 3], ln = 5 + 5 * hash(j + a.sg * 3 + 20), tip = [b0[0] + u[0] * ln * 0.5, b0[1] + ln]; s += `<path d="M${f(b0[0] - nx * 1.0 - u[0])},${f(b0[1] - ny * 1.0 - u[1])} Q${f(lerp(b0[0], tip[0], 0.5) + 0.5)},${f(lerp(b0[1], tip[1], 0.5))} ${f(tip[0])},${f(tip[1])} L${f(b0[0] + nx * 1.0 - u[0])},${f(b0[1] + ny * 1.0 - u[1])} Z" fill="${P.gown}" stroke="${INK}" stroke-width="${f(C.iw)}" stroke-linejoin="round"/>`; if (!far && j % 2 === 0) s += dropSvg(tip[0], tip[1] + 0.5, 0.42, P, C); }
    const ang = Math.atan2(w2[0] - e2[0], -(w2[1] - e2[1])) * R2D + (S.HA?.[a.key] ?? 0), loc = -ang * D2R, hsd = [sh * Math.cos(loc), sh * Math.sin(loc)];
    const hb = S.handTurn?.[a.key] ?? (a.hand === "BH9" ? { yaw: facing ? a.sg * (cy > 0 ? 1 : -1) * 35 : 180 - a.sg * 35 } : undefined);
    s += `<g transform="translate(${pt(w2)}) rotate(${f(ang)})">${bbHandSvg({ pose: a.hand, ts: a.sg * (facing ? 1 : -1), turn: hb, sd: hsd, noWet: far, curl: S.curl?.[a.key] }, P, C)}</g>`;
    logArm({ owner: `${S.owner ?? "banshee"}.${a.key}`, shoulder: [s2[0] * k, s2[1] * k], elbow: [e2[0] * k, e2[1] * k], wrist: [w2[0] * k, w2[1] * k], k: 1, headH: 30 * k, headW: 20.5 * k, handLen: 27 * k, sleeveW: 6.6 * k, cuff: [w2[0] * k, w2[1] * k], glove: [w2[0] * k, w2[1] * k], midX: scr(B.col)[0] * k, side: sideV, fore: 1, under: dep(a.W) < dep(B.col) - 20 });
    return s;
  };
  const nearArm = arms.slice().sort((p, q) => dep(q.S) - dep(p.S));
  const raised = (a) => a.E[1] > a.S[1] - 8;   // a raised arm is drawn over the cape (it lifts out of it); a hanging one under it
  if (sideV) { out.armsBack = armSvg(nearArm[1]); if (raised(nearArm[0])) out.armsUp = armSvg(nearArm[0]); else out.armsTop = armSvg(nearArm[0]); }
  else if (facing) arms.forEach((a) => { out.armsFront += armSvg(a); });
  else arms.forEach((a) => { out.armsBack += armSvg(a); });
  // the shoulder cape (C9): to the elbows, its own ragged edge, over the cloak
  { const id = uid("bk"); let c = `<path d="${capD}" fill="${P.cloak}"/><clipPath id="${id}"><path d="${capD}"/></clipPath><g clip-path="url(#${id})">`; const cb = bbox(capD), xe = sh > 0 ? cb.x1 - (cb.x1 - cb.x0) * 0.45 : cb.x0 + (cb.x1 - cb.x0) * 0.45; c += `<path d="M${f(xe)},${f(cb.y0 - 5)} L${f(xe + sh * 2)},${f(cb.y1 + 5)} L${f(sh > 0 ? cb.x1 + 5 : cb.x0 - 5)},${f(cb.y1 + 5)} L${f(sh > 0 ? cb.x1 + 5 : cb.x0 - 5)},${f(cb.y0 - 5)} Z" fill="${P.cloakS}"/>`; if (!far) c += fillP(`M${f(cb.x0 - 5)},${f(cb.y1 - 6)} ${[0, 1, 2, 3, 4, 5, 6].map((j) => `L${f(lerp(cb.x0, cb.x1, j / 6))},${f(cb.y1 - 7 - 2.5 * hash(j + 90))}`).join(" ")} L${f(cb.x1 + 5)},${f(cb.y1 - 6)} L${f(cb.x1 + 5)},${f(cb.y1 + 9)} L${f(cb.x0 - 5)},${f(cb.y1 + 9)} Z`, mix(P.cloakS, P.soak, 0.5)); if (P.moon && !far) c += rimOn(capD, P.moon, backDir[0], backDir[1], 1.3); c += `</g>` + inkP(capD, C.ow); out.cape = c; }
  // the hood, down: a wet roll at the nape, 5 thick, 14 wide, where the back curve ends
  { const nape = [0, lerp(Q.hump[1], Q.col[1], 0.5) + 3, lerp(Q.hump[0], Q.col[0], 0.62) - 1.5], pts = []; for (let i = 0; i <= 8; i++) { const a = (i / 8 - 0.5) * Math.PI * 0.95; pts.push(scr([Math.sin(a) * 7, nape[1] + 1.2 * Math.cos(a), nape[2] - 3.2 * Math.cos(a)])); }
    out.hood = `<path d="${smoothD(pts)}" fill="none" stroke="${INK}" stroke-width="${f(5 + C.iw * 2)}" stroke-linecap="round"/><path d="${smoothD(pts)}" fill="none" stroke="${far ? P.cloak : mix(P.cloak, P.cloakS, 0.6)}" stroke-width="5" stroke-linecap="round"/>` + (P.moon && !far ? lineP(smoothD(pts.map((p) => [p[0], p[1] - 1.6])), P.moon, 0.6, `opacity="0.7"`) : ""); }
  // ---- neck (12 long, 9 -> 6.5) from the collar point, and the head (counter-turned so the face stays upright)
  const hc2 = scr(B.hc), col2 = scr(B.col), nt2 = scr(B.nt), faceYaw = ((hyaw % 360) + 540) % 360 - 180, fa = Math.abs(faceYaw), hview = fa > 62 && fa < 136 ? "side" : fa >= 136 ? "back" : "front";
  out.neck = bbNeck(col2, nt2, P, C, { wail: 0 });
  if (facing && fa < 118) out.neck += bbBrooch(col2[0], col2[1] + 1.0, P, C, 1);
  logHead({ owner: S.owner ?? "banshee", head: [(S.x ?? 0) + hc2[0] * k, (S.y ?? 0) + hc2[1] * k], rot: tilt, headH: 30 * k, headW: 20.5 * k, jaw: [(S.x ?? 0) + nt2[0] * k, (S.y ?? 0) + nt2[1] * k], neckTop: [(S.x ?? 0) + nt2[0] * k, (S.y ?? 0) + nt2[1] * k], neckBase: [(S.x ?? 0) + col2[0] * k, (S.y ?? 0) + col2[1] * k], k: 1, view: hview, hidden: hview === "back" });
  const e = bbFaceState(S), hp = bbHeadParts(e, P, C, { yaw: faceYaw, t, yBot: 34, figure: true, drift: dr, warmRim: S.warmRim, warmSide: S.warmSide, moonRim: S.moonRim ?? 1, faceLock: S.faceLock ?? 1 });
  out.head = `<g transform="translate(${pt(hc2)}) rotate(${f(tilt)}) translate(0,-15)">${hp.back}${hp.face}${hp.front}</g>`;
  // ---- the hair below the head (C5): two plumb curtains (cross-section arcs per level), pooled and fanned on the ground
  const hh = Q.head[1], hx = Q.head[0], lv = [[14.9, 0.8, 1.2, -0.5, 10, 180], [13.8, 5.6, 7.0, -1.0, 26, 180], [11.0, 9.3, 10.8, -1.4, 38, 180], [7.0, 10.9, 11.0, -1.8, 46, 180], [2.2, 11.6, 10.0, -2.0, 46, 178], [-3.0, 12.0, 10.0, -2.3, 47, 175], [-8.0, 12.6, 10.0, -2.8, 46, 170], [-13.0, 13.6, 9.4, -4.0, 40, 160], [-19, 14.6, 7.8, -6.0, 34, 150]].map(([dh, ...r]) => [hh + dh, ...r]);
  for (let h = hh - 26; h > 7; h -= 10) { const u = clamp((hh - 26 - h) / 120); lv.push([h, lerp(15.6, 17.6, u), lerp(6.6, 7.2, u), lerp(-4.2, -3.2, u), 28, 150]); }
  lv.push([5, 18.5, 8.5, -2, 24, 155], [2.2, 21, 12, 2, 18, 162], [0.3, 23.5, 16, 5, 14, 166]);
  const curtain = (sg) => {
    const Aa = [], Bb = [];
    lv.forEach(([h, rl, rf, cxo, t0, t1], li) => {
      const drop = Math.max(0, hh - 19 - h), dl = driftAt(sg * 3 + 7, drop, 200, t, dr * 0.35), df = driftAt(sg * 5 + 2, drop, 200, t, dr * 0.2) * 0.5, ptsL = [];
      const wg = 1 - sm01((hh - h - 12) / 16), ta = tilt * wg * D2R, rt = (p) => { const dx = p[0] - hc2[0], dy = p[1] - hc2[1]; return [hc2[0] + dx * Math.cos(ta) - dy * Math.sin(ta), hc2[1] + dx * Math.sin(ta) + dy * Math.cos(ta)]; };
      const dH = dep(B.hc), keep = [];
      for (let j = 0; j <= 10; j++) { const th = lerp(t0, t1, j / 10) * D2R, p3 = [sg * rl * Math.sin(th) + dl * (1 - wg), h, hx + cxo + rf * Math.cos(th) + df * (1 - wg)], q = rt(scr(p3)); ptsL.push(q); if (h < hh - 16 || dep(p3) >= dH - 1 || Math.abs(q[0] - hc2[0]) > 10.8) keep.push(q); }
      const ptsK = keep.length >= 2 ? keep : ptsL, xsL = ptsK.map((p) => p[0]), pin = ptsL[0], mn = Math.min(...xsL), mx = Math.max(...xsL), yL = ptsL[5][1];
      const innerIsMin = Math.abs(pin[0] - mn) <= Math.abs(pin[0] - mx); Aa.push([innerIsMin ? mn : mx, yL]); Bb.push([innerIsMin ? mx : mn, yL]); void li;
    });
    const r = curtainSvg(Aa, Bb, P, C, { n: 7, seed: 60 + sg, tips: true, nTips: 5, tipLen: 5.5, tipDir: (u) => nrm2([(u - 0.5) * 1.4 * (Bb[Bb.length - 1][0] > Aa[Aa.length - 1][0] ? 1 : -1), 0.45]), breaks: far ? 0 : 3, breakLen: 16, breakFrom: 0.42, breakLean: 0.02, breakK: 0.8, inkTop: false, t, sway: dr * 1.5, beads: far ? 0 : 3, beadK: 1.2, strandOp: far ? 0 : 0.9, shadeFrac: far ? 0 : 0.4, fill: P.hair });
    return { svg: r.svg, cd: r.d, d: dep([sg * 16, hh - 40, hx - 4]) };
  };
  const frontHair = hview === "front" && !sideV;
  if (frontHair) {
    const cur = [curtain(-1), curtain(1)], frontish = facing;
    if (!frontish) out.curtB = cur[0].svg + cur[1].svg;
    else out.curtF = cur[0].svg + cur[1].svg;
    if (S.warmRim && !far && out.curtF) { const nc = cur.slice().sort((p, q) => q.d - p.d)[0]; out.curtF += rimOn(nc.cd, S.warmRim, S.warmSide ?? fwdSg, 0, 0.5); }
  } else {
    // a side or back head (fix 3 Dec: the curtains were a tube round the head): ONE wet mass from the skull (hairline over the crown, behind the
    // ear) hanging plumb to the ground and pooling there; the face stays clear in front of it; a darker far mass behind it. Drift = a slow wave.
    const ta = tilt * D2R, hm = faceYaw < 0 ? -1 : 1;
    const hang = (E, side, sdi, off) => {
      const P0 = E.map(([x, y]) => { const X = hm * x * 1.06, Y = y * 1.04 - 15; return [hc2[0] + X * Math.cos(ta) - Y * Math.sin(ta) + off[0], hc2[1] + X * Math.sin(ta) + Y * Math.cos(ta) + off[1]]; });
      const e0 = P0[P0.length - 1], y0 = e0[1], o = [...P0];
      for (let i = 1; i <= 14; i++) { const v = i / 14, y = lerp(y0, -0.4, v), dv = driftAt(61 + sdi, y - y0, 200, t, dr * 0.35) * (1 - sm01((v - 0.85) / 0.15)); o.push([e0[0] + side * (2.4 * v + 15 * Math.pow(clamp((v - 0.86) / 0.14), 1.6)) + dv, y]); }
      return o;
    };
    const mass = (A, Bq, sd, o2 = {}) => curtainSvg(A, Bq, P, C, { n: 11, seed: sd, tips: true, nTips: 4, tipLen: 7, notch: far ? 0 : 42, tipDir: (u) => nrm2([(u - 0.5) * 2.2 * (Bq[Bq.length - 1][0] > A[A.length - 1][0] ? 1 : -1), 0.3]), breaks: far ? 0 : 4, breakLen: 22, breakFrom: 0.35, breakLean: 0.03, breakK: 0.9, t, sway: dr * 1.5, beads: far ? 0 : 4, beadK: 1.2, strandOp: far ? 0 : 0.9, shadeFrac: far ? 0 : 0.35, fill: P.hair, ...o2 });
    // side -> back (fix 3 Dec): from face yaw 118 to 136 the side mass turns into the back mass, its front edge closing over the face (no pop)
    const FR = [[6.9, 2.1], [4.6, 4.8], [2.7, 8.4], [1.4, 12], [0.6, 16], [0.2, 19]], BK = [[6.9, 2.1], [4.2, -0.7], [0, -1.5], [-4.6, -1.15], [-8.8, 1.4], [-11.6, 5.6], [-12.6, 11], [-12.9, 16], [-12.6, 19]];
    const L0 = [[0, -1.6], [-5.5, -0.6], [-9.5, 2.8], [-11.5, 8], [-12, 14], [-11.6, 19]], R0 = L0.map(([x, y]) => [-x, y]), ub = sm01((fa - 118) / 18);
    const lp = (P1, P2, n) => { const a1 = resample(P1, n), a2 = resample(P2, n); return a1.map((p, i) => mid2(p, a2[i], ub)); };
    const FRu = lp(FR, R0, 9), BKu = lp(BK, L0, 11), fo = [-hm * 4.5 * (1 - ub), 1.5 * (1 - ub)];
    if (ub < 0.98) out.curtB = mass(hang(FRu, hm, 4, fo), hang(BKu, -hm, 5, fo), 66, { breaks: 0, beads: 0, fill: mix(P.hair, P.hairS, 0.55), shade: mix(P.hairS, INK, 0.2), strandOp: 0.5 }).svg;
    const near = hm > 0 ? mass(hang(FRu, hm, 0, [0, 0]), hang(BKu, -hm, 1, [0, 0]), 62) : mass(hang(BKu, -hm, 0, [0, 0]), hang(FRu, hm, 1, [0, 0]), 62);   // A = the screen-right edge either way: no mirror pop when the head passes straight back (180)
    out.curtF = near.svg;
    if (ub > 0.5) out.curtF += lineP(smoothD([[0, -1.6], [0.2, 3], [0, 8]].map(([x, y]) => { const Y = y * 1.04 - 15; return [hc2[0] + hm * x - Y * Math.sin(ta), hc2[1] + Y * Math.cos(ta)]; })), P.hairS, C.iw * 1.2, `opacity="${f(clamp((ub - 0.5) * 2))}"`);
    if (S.warmRim && !far) out.curtF += rimOn(near.d, S.warmRim, S.warmSide ?? fwdSg, 0, 0.5);
  }
  // ---- two thin locks (3 wide at most) caught over the near shoulder, then plumb down the cape
  const sgN = Math.abs(sy) < 0.3 ? -1 : (sy > 0 ? -1 : 1);
  for (let j = 0; j < (frontHair ? 2 : 0); j++) {
    const p3 = [[sgN * (10.5 + 0.8 * j), hh - 4, hx - 7 - 1.5 * j], [sgN * (15 + j), Q.col[1] + 4.5, Q.col[0] - 2], [sgN * (19.8 + j * 1.2), Q.col[1] + 0.5, Q.col[0] - 3 - j]];
    for (let q = 1; q <= 4; q++) { const h = Q.col[1] - 12 * q - 8 * j; p3.push([sgN * (21.5 + j * 1.2) + driftAt(80 + j, 12 * q, 200, t, dr * 0.2), h, Q.col[0] - 3.5 - j]); }
    out.locks += looseLock(p3.map(scr), 2.6 - 0.6 * j, 0.6, P, C, { beadK: 1.1, fill: P.hair });
  }
  // ---- mist bands in front of her lowest part (she is opaque; the mist is drawn over her)
  if (S.mist) { const top = S.mist * 212, mc = S.mistColor ?? (light === "D" ? "#e9ece4" : light === "X" ? "#b9c6e6" : "#8fa2d6"); for (let j = 0; j < 3; j++) { const y0 = -top + j * top / 3, pts = []; for (let x = -420; x <= 420; x += 12) pts.push([x, y0 + 4 * Math.sin(x * 0.035 + j * 1.7 + t * 0.3) + 2 * Math.sin(x * 0.11 + j)]); out.mist += `<path d="${smoothD([...pts, [420, y0 + top / 3 + 40], [-420, y0 + top / 3 + 40]], true)}" fill="${mc}" opacity="${f(0.42 + 0.14 * j)}"/>`; } }
  const backView = !facing && !sideV;
  const order = backView ? ["curtB", "head", "curtF", "neck", "armsBack", "armsFront", "tatF", "cloak", "cape", "hood", "tat", "locks", "mist"]
    : sideV ? ["tat", "armsBack", "cloak", "tatF", "armsTop", "neck", "cape", "hood", "armsUp", "curtB", "head", "curtF", "locks", "mist"]
    : ["tat", "armsBack", "cloak", "tatF", "gown", "armsFront", "cape", "hood", "neck", "curtB", "head", "curtF", "locks", "mist"];
  const body = order.map((key) => out[key]).join("");
  const A = { head: { x: (S.x ?? 0) + hc2[0] * k, y: (S.y ?? 0) + hc2[1] * k }, R: { x: (S.x ?? 0) + scr(arms[0].W)[0] * k, y: (S.y ?? 0) + scr(arms[0].W)[1] * k }, L: { x: (S.x ?? 0) + scr(arms[1].W)[0] * k, y: (S.y ?? 0) + scr(arms[1].W)[1] * k },
    m: { hump: Q.hump[1], crown: Q.crown, face: Q.head[1], collar: Q.col[1], tips: Math.min(...arms.map((a) => a.tip[1])), elbowR: arms[0].E, wristR: arms[0].W } };
  return { svg: `<g class="banshee" transform="translate(${f(S.x ?? 0)},${f(S.y ?? 0)}) scale(${f(S.flip ? -k : k)},${f(k)})">${body}</g>`, A };
}
// the far shape (shots 26, 42): two tones, no face, mist over her lowest 35 %; 220 px tall at k 1.07
export const bansheeFar = (st = {}) => banshee({ state: "far", light: "X", mist: 0.35, ...st });

// ================================================================== bansheeDay(st): the day lure (shot 8). D colours, wet 0, combed. Seated on a 40 cm stone, back to us, back
// straight, crown h 148. C8: the hair is a RIBBON (22 wide at the shoulders, 26 at the seat, over the stone's edge, 24 -> 14 across the bank in one S-curve,
// five strands drifting upstream); the head round with the parting, a neck narrower than the head; the stone shows under her; the raking arm's elbow
// out at shoulder height, the bare forearm from the torn sleeve, BH7 at the temple with the wrist in the hair.
export function bansheeDay(st = {}) {
  const S = { ...st }, k = S.k ?? 4, C = bbC(k), P = bansheePal("D", { wet: S.wet }), t = S.t ?? 0, rake = clamp(S.rake ?? 0.3), turn = clamp((S.headTurn ?? 0) / 30), dr = S.hairDrift ?? 1;
  setLight("D", S.key ?? -1, !!S.flip);
  const sh = Z.sh, seat = 40, hipH = 46, colH = 112, hcH = 133, tw = -turn * 3.2, W2 = S.sheet ?? 80;
  let s = "";
  // the body from behind (dry cloak over the gown): shoulders level and 34 wide, the back straight, the seat narrower than the stone (it shows either side)
  const bodyD = smoothD([[-8, -colH - 2.5], [-15.5, -colH - 0.5], [-17.4, -colH + 4], [-16.6, -colH + 18], [-14.2, -78], [-15.2, -60], [-19.5, -hipH - 2], [-23.5, -seat + 1], [-24, -seat + 4], [24, -seat + 4], [23.5, -seat + 1], [19.5, -hipH - 2], [15.2, -60], [14.2, -78], [16.6, -colH + 18], [17.4, -colH + 4], [15.5, -colH - 0.5], [8, -colH - 2.5]], true);
  s += crescent(bodyD, P.cloak, P.cloakS, sh * 8, 0) + inkP(bodyD, C.ow);
  // the ribbon: centreline + half widths; down her back, over the stone's edge, then across the bank in one S into the water
  const wv = (i) => 2.2 * Math.sin(t * 0.5 * dr + i * 0.9) * dr;
  const bankL = W2 / 80;
  const CL = [[tw * 0.6, -hcH + 14], [0, -colH + 3], [0, -100], [0, -82], [0, -60], [0, -seat - 1], [0.5, -seat + 3], [0.5, -20], [0.5, -3], [8 * bankL, 4], [14 * bankL + wv(1) * 0.3, 10], [6 * bankL + wv(2) * 0.4, 16], [-8 * bankL + wv(3) * 0.6, 21], [-18 * bankL + wv(4), 26]];
  const HW = [4.6, 11, 11, 11.4, 12.2, 13, 13.3, 12, 12, 11, 9.8, 8.8, 7.8, 7];
  const Le = [], Re = [];
  CL.forEach((p, i) => { const a = CL[Math.max(0, i - 1)], b = CL[Math.min(CL.length - 1, i + 1)], u = nrm2(sub2(b, a)), n = [-u[1], u[0]]; Le.push([p[0] - n[0] * HW[i], p[1] - n[1] * HW[i]]); Re.push([p[0] + n[0] * HW[i], p[1] + n[1] * HW[i]]); });
  const rib = curtainSvg(Le, Re, P, C, { n: 11, seed: 70, tips: false, breaks: 0, strand: P.strand, shade: P.hairS, shadeFrac: 0.33, strandPx: 1.6 * k / 4 });
  s += rib.svg;
  // the sheen band across the shoulder blades
  { const id = uid("bd"), dd = `M${pt(Le[0])} ${smC(Le)} L${pt(Re[Re.length - 1])} ${smC(Re.slice().reverse())} Z`; s += `<clipPath id="${id}"><path d="${dd}"/></clipPath><g clip-path="url(#${id})">${fillP(`M-30,-99 Q0,-101.5 30,-99 L30,-95.5 Q0,-97.5 -30,-95.5 Z`, P.hl, `opacity="0.85"`)}</g>`; }
  // five strands drifting upstream (screen-left) from the band's end in the water
  const end = CL[CL.length - 1];
  for (let j = 0; j < 5; j++) { const x0 = end[0] + (j - 2) * 2.6, y0 = end[1] + 1.5, pts = [[x0 + 2, y0 - 2.5]]; for (let q = 1; q <= 5; q++) pts.push([x0 - q * 3.4, y0 + q * 0.8 + 1.4 * Math.sin(q * 1.3 + j + t * 0.8 * dr)]); s += looseLock(pts, 2.2, 0.5, P, C, { bead: false }); }
  // the head from behind: round, 20.5 wide under the hair, the parting; turning: the jaw edge at most
  if (turn > 0.2) s += fillP(`M${f(-9.2 + tw)},${f(-hcH + 2)} Q${f(-11.6 + tw)},${f(-hcH + 8)} ${f(-7.6 + tw)},${f(-hcH + 13.5)} L${f(-5.6 + tw)},${f(-hcH + 10)} Z`, P.skin, `stroke="${INK}" stroke-width="${f(C.iw)}" opacity="${f(clamp((turn - 0.2) / 0.5))}"`);
  const dome = smoothD([[tw, -hcH - 15.5], [7.6 + tw, -hcH - 13], [10.7 + tw, -hcH - 4], [10.0 + tw, -hcH + 6], [7.0 + tw * 0.7, -hcH + 12.5], [4.6 + tw * 0.5, -hcH + 15], [-4.6 + tw * 0.5, -hcH + 15], [-7.0 + tw * 0.7, -hcH + 12.5], [-10.0 + tw, -hcH + 6], [-10.7 + tw, -hcH - 4], [-7.6 + tw, -hcH - 13]], true);
  s += crescent(dome, P.hair, P.hairS, sh * 3, 0) + inkP(dome, C.ow);
  { const id = uid("bd"); s += `<clipPath id="${id}"><path d="${dome}"/></clipPath><g clip-path="url(#${id})">`; for (let i = 0; i < 8; i++) { const u = (i + 0.5) / 8 - 0.5; s += lineP(smoothD([[tw + u * 1.5, -hcH - 14.5], [tw + u * 15, -hcH - 6], [tw * 0.6 + u * 11, -hcH + 15]]), P.strand, C.iw * 0.8, `opacity="0.8"`); } s += `</g>`; }
  s += lineP(`M${f(tw)},${f(-hcH - 15.3)} L${f(tw)},${f(-hcH - 9)}`, mix(P.skin, P.skinS, 0.3), 0.55);   // the parting
  // her right arm (screen right): the elbow out at shoulder height, the forearm up to the temple, raking down to hip height in the hair
  const Sh = [16, -colH + 1], wrist = [lerp(10.8, 12, rake), lerp(-hcH + 6, -hipH - 14, ease(rake))], el = [lerp(32, 29, rake), lerp(-colH, -colH + 30, rake)];
  const T = mid2(el, wrist, 0.35), U = nrm2(sub2(el, wrist)), V = [-U[1], U[0]];
  const fa = forearmD(wrist, U, V, len2(sub2(T, wrist)) + 2, 1);
  s += `<path d="${fa}" fill="${INK}" stroke="${INK}" stroke-width="${f(C.ow * 2)}"/>` + crescent(fa, P.skin, P.skinS, sh, 0);
  const ang = Math.atan2(wrist[0] - el[0], -(wrist[1] - el[1])) * R2D;
  const hand = bbHandSvg({ pose: "BH7", ts: -1, sd: [sh, 0], turn: { yaw: 10 } }, P, C), hid = uid("bd");
  s += `<clipPath id="${hid}"><path d="M-9,4 L9,4 L9,-15.5 L-9,-15.5 Z"/></clipPath><g transform="translate(${pt(wrist)}) rotate(${f(ang)})"><g clip-path="url(#${hid})">${hand}</g>${lineP("M-5.4,-15.6 Q0,-17.2 5.4,-15.6", P.strand, C.iw, `opacity="0.8"`)}</g>`;
  const sl = tube([Sh, mid2(Sh, el), el, T], [3.6, 3.4, 3.3, 3.6], { cap: 0.5 });
  s += `<path d="${sl}" fill="${INK}" stroke="${INK}" stroke-width="${f(C.ow * 2)}"/>` + crescent(sl, P.cloak, P.cloakS, sh * 1.6, 0);
  { const u = nrm2(sub2(wrist, el)), nx = -u[1], ny = u[0]; for (let j = 0; j < 3; j++) { const q = (j - 1) / 1, b0 = [T[0] + nx * q * 3, T[1] + ny * q * 3], ln = 4 + 3 * hash(j + 61), tip = [b0[0] + u[0] * ln * 0.4, b0[1] + ln * 0.9]; s += `<path d="M${f(b0[0] - nx)},${f(b0[1] - ny)} L${f(tip[0])},${f(tip[1])} L${f(b0[0] + nx)},${f(b0[1] + ny)} Z" fill="${P.gown}" stroke="${INK}" stroke-width="${f(C.iw)}" stroke-linejoin="round"/>`; } }
  // the hair over the lobes: the wrist deep in the hair
  const over = smoothD([[wrist[0] - 4.5, wrist[1] - 13], [wrist[0] + 0.5, wrist[1] - 14], [wrist[0] - 0.2, wrist[1] - 4], [wrist[0] - 2, wrist[1] + 3], [wrist[0] - 6, wrist[1] + 1]], true);
  s += fillP(over, P.hair) + lineP(smoothD([[wrist[0] - 2, wrist[1] - 14], [wrist[0] - 1, wrist[1] - 6], [wrist[0] - 2.5, wrist[1] + 2]]), P.strand, C.iw * 0.75, `opacity="0.6"`);
  logArm({ owner: "banshee.day.R", shoulder: [Sh[0] * k, Sh[1] * k], elbow: [el[0] * k, el[1] * k], wrist: [wrist[0] * k, wrist[1] * k], k: 1, headH: 30 * k, headW: 20.5 * k, handLen: 27 * k, sleeveW: 7.2 * k, cuff: [wrist[0] * k, wrist[1] * k], glove: [wrist[0] * k, wrist[1] * k], midX: 0, holding: true, fore: 0.8 });
  logHead({ owner: "banshee.day", head: [tw * k, -hcH * k], rot: 0, headH: 30 * k, headW: 20.5 * k, jaw: [tw * k, (-hcH + 8.4) * k], neckTop: [tw * k, (-hcH + 6) * k], neckBase: [0, -colH * k], k: 1, view: "back", hidden: true });
  if (S.mist) { const top = S.mist * 148; for (let j = 0; j < 3; j++) { const y0 = -top + j * top / 3, pts = []; for (let x = -300; x <= 300; x += 12) pts.push([x, y0 + 3 * Math.sin(x * 0.04 + j * 1.7 + t * 0.3)]); s += `<path d="${smoothD([...pts, [300, y0 + top / 3 + 30], [-300, y0 + top / 3 + 30]], true)}" fill="#eef0ea" opacity="${f(0.36 + 0.12 * j)}"/>`; } }
  return { svg: `<g class="banshee-day" transform="translate(${f(S.x ?? 0)},${f(S.y ?? 0)}) scale(${f(S.flip ? -k : k)},${f(k)})">${s}</g>`, A: { head: { x: (S.x ?? 0) + tw * k, y: (S.y ?? 0) - hcH * k } } };
}

// ================================================================== MISSING API (3 Dec 2026; SHOT-SPEC "MISSING API" 2, 3, 5, 7, 10). Nothing above this line is restyled.
// USAGE (the director reads this block, not the code). cm, +y down; every function wraps itself: x, y = screen px, k = px per cm. Deterministic: t in, no clock.
//   noraFist(st)   MISSING 2, shot 5: her RIGHT hand under the lifted pillow corner, wrist + 8 cm cuff coming from below. ORIGIN = the palm centre (the fist slot),
//                  k 30 (the comb 11 cm = 330 px). open 0-1 (0 closed fist, back of the hand up; the palm turns up over 0-0.6, the lobes open 4th, 3rd, 2nd, 1st
//                  from 0.12 to 0.67, the thumb last 0.68-0.94), comb true | false | { silverComb options } (default white hairs 30 cm, wet, glint 0.4, reach 0.3
//                  leaning to reachDeg -60 on screen; across the palm, teeth toward the lobes, shown from open 0.3), palmMarks 0-1 (comb dents + arch), tremble 0-1
//                  (6 Hz, default 0.3), armLen (8.6: the sleeve's length past the wrist, cm; the set's board hides its end), pillowY (-8: the lifted corner's edge, cm from the origin; the corner is 3 cm up, its cave shadow on the hand), ang (deg, 0 =
//                  fingers up the screen), light 'W' | 'F' | 'E' (night shades of the straw), t, owner. Returns { svg, A: { wrist, palm, comb } } (screen px).
//   nora({ pose: "n38-wake", x, y, k, lift, grip, palmMarks, expr, exprState })   MISSING 3, shot 38a: she lies on her LEFT side on the floor against the chair's front leg,
//                  the camera behind her feet; ORIGIN = the floor point under her head; the head sits 11.3 cm above it (the spec's (530, 1518) at at(K38a, -0.8, 3.2)) and
//                  turned 70 deg, her body runs to screen-right (out of frame), the right arm up with the open palm at hand = [-4.3, -45.8] (the seat edge, cm from the
//                  origin), the left elbow braced on the floor. lift 0-1 (head up 7 cm + turns 38 deg toward the chair, shoulder rises 4), grip 0-1 (the lobes close on
//                  nothing, 4th lobe first), palmMarks 0-1 (0.2), face: expr "N-wake" exprState 0 | 1 | 2 (or the face fields), light 'M'. A: { R, L, head }.
//   noraBed({ ..., sit })   MISSING 10, shot 11b: sit 0-1 (default 0 = the unchanged lying bed pose): the head lifts (up 13, toward the foot 7) and uprights (tilt -20 -> -4),
//                  the neck lengthens, the shoulders and the green shawl rise, the left fist rides up with them over its knot, the right elbow braces on the mattress (its
//                  fist stays under the pillow), and quilt true draws the patchwork quilt SLIDING to her lap (sit 0 = tucked at the chin, sit 1 = at the hip: lapQuilt false
//                  hides it so the set's own quilt stays). The set's quilt is drawn by the sets lib in front of the people when quiltFront is true: use quiltFront false.

// ---- Nora's simple hand in cm (the house look: ONE merged silhouette, palm + four short joined lobes + a thumb, no knuckle lines). Origin = the palm centre, fingers up (-y),
// a right hand seen from its back: thumb on the screen-left. o { curl (0-1 or [4]; lobe 0 = beside the thumb), thumb 0 (out) - 1 (across the front), roll 0 (back of the hand) - 1 (palm up,
// the hand mirrors through edge-on at 0.5), flip (a left hand), marks 0-1 (comb dents, palm up only), pose 'open' | 'palm' (lobe lengths) }.
const HL = { open: [3.0, 3.7, 3.4, 2.5], palm: [3.5, 3.9, 3.7, 3.1], fist: [0.7, 1.0, 0.85, 0.5] };
function nrHand(o, P) {
  const cu = (i) => clamp(Array.isArray(o.curl) ? (o.curl[i] ?? 0) : (o.curl ?? 0)), th = clamp(o.thumb ?? 0), roll = clamp(o.roll ?? 0), sx = Math.cos(Math.PI * roll) * (o.flip ? -1 : 1);
  const X = (p) => [p[0] * sx, p[1]], parts = [], len = HL[o.pose === "palm" ? "palm" : "open"];
  parts.push({ d: smoothD([[-3.1, 3.5], [-3.3, 0.5], [-3.2, -2.6], [-1.6, -3.1], [0, -3.2], [1.6, -3.1], [3.2, -2.6], [3.3, 0.5], [3.1, 3.5], [0, 4.1]].map(X), true), fill: P.skin, shade: P.skinS, frac: 0.34 });
  const T0 = [[-2.6, 1.2], [-4.3, -0.4], [-5.6, -1.9]], T1 = [[-2.7, 1.6], [-2.2, -0.8], [-0.4, -1.3]], tp = T0.map((p, i) => [lerp(p[0], T1[i][0], th), lerp(p[1], T1[i][1], th)]);
  const thumb = { d: tube(tp.map(X), [0.9, 0.85, 0.75], { cap: 0.9 }), fill: P.skin, shade: th < 0.5 ? P.skinS : null };
  if (th < 0.5) parts.push(thumb);
  const tips = [];
  [-2.3, -0.77, 0.77, 2.3].forEach((x, i) => {
    const c = ease(cu(i)), L = lerp(len[i], HL.fist[i], c), a = [-8, -2, 3, 9][i] * (1 - c) * D2R, tip = [x + Math.sin(a) * L, -2.5 - Math.cos(a) * L];
    parts.push({ d: tube([X([x, -2.3]), X(tip)], [0.8, 0.76], { cap: 0.9 }), fill: P.skin, shade: null }); tips.push(X(tip));
  });
  if (th >= 0.5) parts.push(thumb);
  let s = merged(parts, { ink: 1.05 });
  if (roll > 0.5) {   // palm up: one crease and the comb's print
    s += lineP(smoothD([[-2.3, -0.1], [-0.6, 0.9], [2.2, 0.1]].map(X)), P.skinS, 0.3, `opacity="0.7"`);
    const m = clamp(o.marks ?? 0) * clamp((roll - 0.5) * 4);
    if (m > 0.01) {
      s += `<g opacity="${f(0.6 * m)}">` + lineP(smoothD([[-3.0, -1.5], [0, -2.4], [3.0, -1.5]].map(X)), P.marks, 0.3) + [-2.6, -1.9, -1.2, -0.5, 0.2, 0.9, 1.6, 2.3].map((x) => `<rect x="${f(x * sx - 0.17)}" y="-1.5" width="0.34" height="0.95" rx="0.15" fill="${P.marks}"/>`).join("") + `</g>`;
    }
  } else s += lineP(smoothD([[-2.4, -2.4], [0, -2.0], [2.6, -2.5]].map(X)), P.skinS, 0.28, `opacity="0.5"`);
  return { svg: s, tips };
}
// a night shade of the straw pillow (the sets lib's #e6b866 / #c48f4e)
const strawLight = (light) => { const m = light === "E" ? 0.55 : light === "F" ? 0.28 : 0; return [mix("#e6b866", "#3a3a78", m), mix("#c48f4e", "#2c2c60", m), mix("#5a3a2a", "#1a1a40", m)]; };
export function noraFist(st = {}) {
  const S = { ...st }, k = S.k ?? 30, light = S.light ?? "W", P = palNora(light, "night"), t = S.t ?? 0, open = clamp(S.open ?? 0), tre = S.tremble ?? 0.3, ang = S.ang ?? 0;
  setLight(light, S.key ?? -1, false, k);
  const roll = clamp(open / 0.6), cur = (i) => 1 - ease(clamp((open - (0.12 + 0.11 * (3 - i))) / 0.22)), thumb = 1 - ease(clamp((open - 0.68) / 0.26));
  const dx = Math.sin(t * Math.PI * 2 * 6) * 0.12 * tre, dy = Math.cos(t * Math.PI * 2 * 7.8) * 0.1 * tre;
  const hand = nrHand({ curl: [0, 1, 2, 3].map(cur), thumb, roll, marks: S.palmMarks ?? 0, pose: "open" }, P);
  let g = "";
  // the sleeve: the wrist at y 3.9, a gathered cuff 8 cm long (three fine gathers at 0.7 / 1.5 / 2.3 as Nora's cuffs, a hem line at 8); armLen (8.6 cm past the wrist) ends under the bed board / quilt, 50 runs off the frame
  const aL = S.armLen ?? 8.6, arm = tube([[0, 3.7], [0, 3.7 + aL * 0.5], [0.1, 3.7 + aL]], [2.6, 2.8, 3.0], { cap: 0.2 });
  g += merged([{ d: arm, fill: P.gown, shade: P.gownS, frac: 0.34 }], { ink: 1.1 });
  g += lineP([0.7, 1.5, 2.3].map((o) => `M-2.9,${f(3.9 + o)} Q0,${f(3.9 + o + 0.25)} 2.9,${f(3.9 + o)}`).join(" "), P.gownS, 0.3, `opacity="0.9"`) + lineP(`M-3.2,${f(3.9 + 8)} Q0,${f(3.9 + 8.5)} 3.3,${f(3.9 + 8)}`, P.gownS, 0.5, `opacity="0.85"`);
  g += hand.svg;
  // a few wet white hair ends escaping between the lobes of the closed fist (they fade as the comb shows)
  const peek = 0;   // Sol r1 item 5: the comb's own long hairs show from frame 1 (clipped to the fist's width until it opens), no separate short tufts
  if (peek > 0.02) g += [[-1.4, -3.6, -2.6, -6.6], [-0.2, -3.9, -0.9, -7.4], [1.0, -3.8, 1.6, -6.9], [2.2, -3.4, 3.6, -5.8]].map(([a, b, c, d], i) => { const p = `M${a},${b} Q${f((a + c) / 2 + 0.6)},${f((b + d) / 2)} ${c},${d}`; return `<g opacity="${f(peek)}">` + lineP(p, HAIRS.whiteEdge, 0.34) + lineP(p, HAIRS.white, 0.18) + `</g>`; }).join("");
  // the lifted pillow corner: straw cloth, edge curve, the cloth's thickness, the cave shadow on the hand and the sheet under it
  const e = S.pillowY ?? -8, [fS, fD, fK] = strawLight(light), edge = [[-34, e + 3.2], [-20, e + 1.5], [-8, e - 0.4], [2, e - 1.2], [12, e - 0.3], [22, e + 1.7], [34, e + 3.6]];
  if (S.pillow !== false) {
    const gid = uid("pg"), up = edge.map(([x, y]) => [x, y - 36]);
    g += `<linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a0c18" stop-opacity="0.5"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>`;
    g += `<path d="${smoothD(edge)} L34,${f(e + 9)} L-34,${f(e + 9)} Z" fill="url(#${gid})" transform="translate(0,${f(0)})" clip-path="url(#${gid}c)"/><clipPath id="${gid}c"><rect x="-34" y="${f(e - 0.5)}" width="68" height="9.5"/></clipPath>`;
    const lip = edge.map(([x, y]) => [x, y + 1.0]);
    g += `<path d="${smoothD(edge)} L${pt(lip[lip.length - 1])} ${smC(lip.slice().reverse())} Z" fill="${fD}" stroke="${INK}" stroke-width="0.7" stroke-linejoin="round"/>`;
    g += `<path d="${smoothD(edge)} L34,${f(e - 40)} L-34,${f(e - 40)} Z" fill="${fS}" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>`;
    const cid = uid("pc");
    g += `<clipPath id="${cid}"><path d="${smoothD(edge)} L34,${f(e - 40)} L-34,${f(e - 40)} Z"/></clipPath><g clip-path="url(#${cid})">` + [3.2, 6.4, 9.6].map((o) => lineP(smoothD(edge.map(([x, y]) => [x, y - o])), fD, 0.55, `opacity="0.85"`)).join("") + `</g>`;
  }
  // the comb across the palm, teeth toward the lobes (rot 180), the white hairs leaning to the window
  const combRot = 180 + (S.combTilt ?? -6), cs = roll > 0.5 ? 1 : 0   /* Sol r2 item 5: no dissolve: the comb is there as the palm turns face-up (hard switch on a moving frame) */, cp = [0.05, 0.9];
  if (S.comb !== false && cs > 0.01) {
    const co = { light: ({ W: "W", F: "W", E: "N" })[light] ?? "W", hairs: "white", hairLen: 30, wet: 1, glint: 0.4, reach: 0.3, reachDeg: (S.reachDeg ?? -60) - combRot - ang, ...(typeof S.comb === "object" ? S.comb : {}) };
    g += `<g opacity="${f(cs)}" transform="translate(${f(cp[0])},${f(cp[1])}) rotate(${f(combRot)})">${silverComb(co)}</g>`;
  }
  if (S.comb !== false && S.hairsFrom1 && open < 0.6) {   // closed fist: the comb's hairs rise out of the fist from frame 1 (clip: fist width, above its top), the body stays hidden; the clip opens with the hand
    const oo = ease(clamp((open - 0.15) / 0.35)), cid2 = uid("hc"), co = { light: ({ W: "W", F: "W", E: "N" })[light] ?? "W", hairs: "white", hairLen: 30, wet: 1, glint: 0.4, reach: 0.3, reachDeg: (S.reachDeg ?? -60) - combRot - ang, ...(typeof S.comb === "object" ? S.comb : {}) };
    g += `<clipPath id="${cid2}"><rect x="${f(-lerp(2.6, 40, oo))}" y="-70" width="${f(2 * lerp(2.6, 40, oo))}" height="${f(70 + lerp(-3.4, 20, oo))}"/></clipPath><g clip-path="url(#${cid2})"><g transform="translate(${f(cp[0])},${f(cp[1])}) rotate(${f(combRot)})">${silverComb(co)}</g></g>`;
  }
  const R = ang * D2R, to = (p) => ({ x: +((S.x ?? 0) + (p[0] * Math.cos(R) - p[1] * Math.sin(R) + dx) * k).toFixed(1), y: +((S.y ?? 0) + (p[0] * Math.sin(R) + p[1] * Math.cos(R) + dy) * k).toFixed(1) });
  const wr = to([0, 3.9]);
  logArm({ owner: S.owner ?? "nora.fist", shoulder: [wr.x - Math.sin(R) * 46 * k, wr.y + Math.cos(R) * 46 * k], elbow: null, wrist: [wr.x, wr.y], k: 1, headH: null, handLen: 10 * k, sleeveW: 6 * k, cuff: [wr.x, wr.y], glove: [wr.x, wr.y], holding: false, edge: true });
  return { svg: `<g class="nora-fist" transform="translate(${f((S.x ?? 0) + dx * k)},${f((S.y ?? 0) + dy * k)}) scale(${f(k)}) rotate(${f(ang)})">${inkPx(g, k)}</g>`, A: { wrist: wr, palm: to([0, 0]), comb: to(cp) } };
}

// ---- MISSING 3: n38-wake. A 2D two-bone solve in cm (shoulder S, wrist W, the elbow on the `pole` side)
function ik2(Sh, W, a, b, pole) {
  const d = sub2(W, Sh), L = Math.min(len2(d), a + b - 0.02), u = mul2(d, 1 / (len2(d) || 1)), x = (a * a - b * b + L * L) / (2 * L), h = Math.sqrt(Math.max(0, a * a - x * x));
  let n = [-u[1], u[0]]; if (n[0] * pole[0] + n[1] * pole[1] < 0) n = [-n[0], -n[1]];
  return { E: add2(add2(Sh, mul2(u, x)), mul2(n, h)), W: add2(Sh, mul2(u, L)) };
}
NORA_POSES["n38-wake"] = { lying: "wake", light: "M", expr: ["N-wake", 0], palmMarks: 0.2, lift: 0, grip: 0 };
function noraWake(S) {
  const k = S.k ?? 17, light = S.light ?? "M", P = palNora(light, "night"), t = S.t ?? 0, lift = clamp(S.lift ?? 0), grip = clamp(S.grip ?? 0), sx = S.flip ? -1 : 1;
  setLight(light, S.key ?? -1, !!S.flip, k);
  const e = faceFrom("nora", S), hp = headParts("nora", { ...S, yaw: S.yaw ?? 28, e, hairSwing: 0 }, P);
  const hc = [0.6 + 2.5 * lift, -11.3 - 7 * lift], rot = -70 + 38 * lift, shY = -25 - 4 * lift, br = Math.sin(t * Math.PI * 2 / 3.2) * (S.breathe ?? 0) * 0.25;
  let s = `<ellipse cx="14" cy="0.4" rx="38" ry="3.2" fill="#000" opacity="0.2"/>`;
  // the red hair spilled on the floor behind her head (the top of her head points to screen-left), strands in the shade tone
  const hair = [[hc[0] - 3, hc[1] - 8], [hc[0] - 15, hc[1] - 6], [hc[0] - 29, hc[1] + 1], [hc[0] - 40, -3.5], [hc[0] - 27, -0.4], [hc[0] - 12, 0.2], [hc[0] - 2, hc[1] + 9], [hc[0] + 4, hc[1] + 2]];
  s += form(smoothD(hair, true), P.hair, P.hairS, { sw: 1.1, frac: 0.35 }) + [[-9, -4.5, -26, -2.4], [-8, -7.5, -32, -2.8], [-6, -2, -20, -0.9]].map(([a, b, c, d]) => lineP(`M${f(hc[0] + a)},${f(hc[1] + b + 2)} Q${f(hc[0] + (a + c) / 2)},${f(hc[1] * 0.4 + d)} ${f(hc[0] + c)},${f(d)}`, P.sheen, 0.5, `opacity="0.85"`)).join("");
  // the left arm braces on the floor (under her): the elbow far back, the forearm along the floor to the hand, flat; drawn after the torso
  const eL = [30 - 2 * lift, -3.2], wL = [13 + 2 * lift, -2.9], handL = nrHand({ curl: 0, thumb: 0, roll: 0, flip: true, pose: "open" }, P);
  const aL = Math.atan2(wL[0] - eL[0], -(wL[1] - eL[1])) * R2D;
  const armL = merged([{ d: tube([eL, mid2(eL, wL), wL], [3.3, 3.1, 2.7], { cap: 0.4 }), fill: P.gown, shade: P.gownS }], { ink: 1.1 }) + `<g transform="translate(${pt(wL)}) rotate(${f(aL)}) translate(0,-3.9)">${handL.svg}</g>`;
  const top = shY + br;
  const dn = [-Math.sin(rot * D2R), Math.cos(rot * D2R)], base = [hc[0] + 14.5 * dn[0], hc[1] + 14.5 * dn[1]], neckS = attachedNeck({ base: { x: base[0], y: base[1] }, head: { x: hc[0], y: hc[1] }, rot, scale: 1, jaw: HD.nora.ry * HD.nora.chin * 0.9, wTop: 2.9, wBot: 3.3, skin: P.skin, skinS: P.skinS, lw: 1.1, owner: S.owner ?? "nora.wake", headH: 24, headW: 20, k, view: "front", hidden: false });
  s += neckS;   // under the torso: the torso's edge covers its base
  // the torso on its side: the shoulder rises, the back runs to screen-right and out of the frame
  const tors = [[hc[0] + 6, hc[1] + 7], [hc[0] + 8, top + 8], [hc[0] + 14, top], [26, top - 0.5], [42, top + 2.5], [60, top + 5], [80, top + 6], [80, 0], [hc[0] + 14, 0], [hc[0] + 8, -4]];
  s += merged([{ d: smoothD(tors, true), fill: P.gown, shade: P.gownS, frac: 0.3 }], { ink: 1.25 });
  s += lineP(smoothD([[hc[0] + 12, -3.5], [22, top + 11], [34, top + 13]]), P.gownS, 0.5, `opacity="0.8"`) + lineP(smoothD([[40, -4], [48, top + 12], [58, top + 14]]), P.gownS, 0.45, `opacity="0.7"`);
  // the green shawl over the shoulder
  const shw = [[hc[0] + 7, top + 10], [hc[0] + 10, top + 1.5], [hc[0] + 18, top - 1], [hc[0] + 27, top + 1.5], [hc[0] + 29, top + 9], [hc[0] + 22, top + 13], [hc[0] + 13, top + 13]];
  s += form(smoothD(shw, true), P.shawl, P.shawlS, { sw: 1.15, frac: 0.36 }) + lineP(vMarks([shw[3], shw[4], shw[5]], [hc[0] + 18, top + 5], [0.9, 2.0]), P.shawlS, 0.3, `opacity="0.9"`);
  s += armL;   // the braced forearm lies along the floor in front of the torso
  // the neck, then the head (turned 70 -> 32 deg, face up toward the chair)
  // (the neck is drawn under the torso above)
  s += `<g transform="translate(${pt(hc)}) rotate(${f(rot)})">${hp.back}${hp.front}</g>`;
  // the right arm (the upper one): up over her head, the open empty palm on the seat edge; the lobes close on nothing, the 4th lobe first
  const hand = S.hand ?? [-4.3, -45.8], shR = [hc[0] + 14, top + 3.5], fdir = [0.2, -1], wR0 = [hand[0] - fdir[0] * 3.7, hand[1] - fdir[1] * 3.7];
  const iz = ik2(shR, wR0, CHR.nora.lu, CHR.nora.lf, S.pole ?? [0.8, -0.5]), ang = Math.atan2(iz.W[0] - iz.E[0], -(iz.W[1] - iz.E[1])) * R2D;
  const cur = (i) => ease(clamp((grip - (3 - i) * 0.1) / 0.6)), hR = nrHand({ curl: [0, 1, 2, 3].map(cur), thumb: ease(clamp((grip - 0.2) / 0.8)) * 0.6, roll: 0.82, marks: S.palmMarks ?? 0.2, pose: "palm" }, P);
  s += merged([{ d: tube([shR, mid2(shR, iz.E), iz.E, mid2(iz.E, iz.W, 0.5), iz.W], [3.3, 3.2, 3.4, 3.5, 2.75], { cap: 0.35 }), fill: P.gown, shade: P.gownS }], { ink: 1.15 });
  s += lineP([0.7, 1.5, 2.3].map((o) => { const u = nrm2(sub2(iz.W, iz.E)), c = sub2(iz.W, mul2(u, o)), nn = [-u[1], u[0]]; return `M${pt(add2(c, mul2(nn, 2.6)))} L${pt(sub2(c, mul2(nn, 2.6)))}`; }).join(" "), P.gownS, 0.35, `opacity="0.9"`);
  s += `<g transform="translate(${pt(iz.W)}) rotate(${f(ang)}) translate(0,-3.9)">${hR.svg}</g>`;
  const px = (p) => ({ x: +((S.x ?? 0) + sx * p[0] * k).toFixed(1), y: +((S.y ?? 0) + p[1] * k).toFixed(1) });
  logArm({ owner: "nora.wake.R", shoulder: [...shR], elbow: [...iz.E], wrist: [...iz.W], k, headH: 24, headW: 20, handLen: 13.5, sleeveW: 6.6, cuff: [...iz.W], glove: [...iz.W], side: true, holding: false, fore: 1 });
  logArm({ owner: "nora.wake.L", shoulder: [hc[0] + 14, -8], elbow: [...eL], wrist: [...wL], k, headH: 24, headW: 20, handLen: 13.5, sleeveW: 6.6, cuff: [...wL], glove: [...wL], side: true, holding: false, fore: 0.6, under: true });
  return { svg: `<g class="bp-nora-wake" transform="translate(${f(S.x ?? 0)},${f(S.y ?? 0)}) scale(${f(sx * k)},${f(k)})">${inkPx(s, k)}</g>`, A: { R: { ...px(iz.W), ang }, L: px(wL), head: px(hc) } };
}

// ================================================================== MISSING 5: bansheeLocks(st): loose wet locks coming through the window gap (shots 17, 20b, 22)
//   bansheeLocks({ from: [[x0, y0], [x1, y1]] (screen px: the gap line the locks pass; they are drawn only on the room side of it), dir: [dx, dy] (unit screen vector INTO the room,
//     default: the line's normal pointing to `toward`, else to screen-left), toward: { x, y } (screen px of what they lean to: the comb), n (1: how many; spread along the line), len (cm of
//     one lock, 40: the rest is outside the wall), reach (cm of the lock inside the room: 0 = not in, 8 = shot 17's slide, 25-60 = a whip), lean 0-1 (hairReach: the free end turns up to
//     60 deg toward `toward`), whip 0-1 (the lash: an S-wave of up to 7 cm runs along the lock, phase = whip, strongest mid-lash), droop (0.045: wet weight, how fast the free end turns down), w (3.0: cm across at the root),
//     k (px per cm at the gap, 17), light "O" (the gap colours), t, seed, locks: [{ at 0-1 along the line, reach, lean, whip, len, w }] overrides n })
//   Each lock tapers 2.4 -> 0.6 cm with one bead and a strand line (the Banshee's loose lock, the same look as her hair). Returns { svg, A: { tips: [{ x, y }] } } (screen px).
export function bansheeLocks(st = {}) {
  const S = { ...st }, k = S.k ?? 17, C = bbC(k), light = S.light ?? "O", P = bansheePal(light, S);
  setLight(light, S.key ?? -1, false);
  const [a, b] = S.from ?? [[0, 0], [0, 100]], ll = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / ll, uy = (b[1] - a[1]) / ll;
  let d = S.dir;
  if (!d) { let nx = -uy, ny = ux; const tw = S.toward ? [S.toward.x - a[0], S.toward.y - a[1]] : [-1, 0]; if (nx * tw[0] + ny * tw[1] < 0) { nx = -nx; ny = -ny; } d = [nx, ny]; }
  const dl = Math.hypot(d[0], d[1]) || 1; d = [d[0] / dl, d[1] / dl];
  const list = S.locks ?? Array.from({ length: S.n ?? 1 }, (_, i) => ({ at: (i + 0.5) / (S.n ?? 1) })), fill = mix(P.hair, P.hairL ?? P.hair, 0.4), tips = [], N = 14, th0 = Math.atan2(d[1], d[0]);
  const adiff = (x, y) => Math.atan2(Math.sin(x - y), Math.cos(x - y));
  let out = "";
  list.forEach((L, i) => {
    const sd = (S.seed ?? 0) + i * 3.7, reach = L.reach ?? S.reach ?? 8, len = L.len ?? S.len ?? 40, lean = clamp(L.lean ?? S.lean ?? 0), whip = clamp(L.whip ?? S.whip ?? 0), w0 = L.w ?? S.w ?? 3.0;
    if (reach <= 0.05) return;
    const droop = (S.droop ?? 0.045) * (1 - 0.85 * Math.sin(Math.PI * whip)), at = L.at ?? 0.5, root = [a[0] + (b[0] - a[0]) * at, a[1] + (b[1] - a[1]) * at];
    let dTh = 0;
    if (S.toward) dTh = clamp(adiff(Math.atan2(S.toward.y - root[1], S.toward.x - root[0]), th0), -1.05, 1.05);   // the free end turns up to 60 deg
    const s0 = -Math.min(8, Math.max(0, len - reach)), ds = (reach - s0) / N, ph = hash(sd) * 6.28, pts = [[d[0] * s0, d[1] * s0]];
    let ang = th0, p = pts[0];
    for (let j = 1; j <= N; j++) {
      const s = s0 + ds * j, u1 = clamp(s / reach), u0 = clamp((s - ds) / reach);
      ang += lean * dTh * (Math.pow(u1, 1.5) - Math.pow(u0, 1.5));
      if (s > 0) ang += adiff(Math.PI / 2, ang) * clamp(droop * 0.3 * s * ds, 0, 0.3);
      p = [p[0] + Math.cos(ang) * ds, p[1] + Math.sin(ang) * ds];
      let q = p;
      if (whip > 0) { const wv = 7 * Math.pow(Math.sin(Math.PI * whip), 0.7) * Math.sin(2 * Math.PI * (s / 22) - 2 * Math.PI * 1.5 * whip + ph) * clamp(s / 10); q = [p[0] - Math.sin(ang) * wv, p[1] + Math.cos(ang) * wv]; }
      pts.push(q);
    }
    out += `<g transform="translate(${f(root[0])},${f(root[1])}) scale(${f(k)})">${looseLock(pts, w0, 0.6, P, C, { fill, strand: P.strand, beadK: 1.1 })}</g>`;
    const e = pts[pts.length - 1]; tips.push({ x: +(root[0] + e[0] * k).toFixed(1), y: +(root[1] + e[1] * k).toFixed(1) });
  });
  const big = 4000, cid = uid("bl"), quad = [[a[0] - ux * big, a[1] - uy * big], [b[0] + ux * big, b[1] + uy * big], [b[0] + ux * big + d[0] * big, b[1] + uy * big + d[1] * big], [a[0] - ux * big + d[0] * big, a[1] - uy * big + d[1] * big]];
  return { svg: `<clipPath id="${cid}"><path d="${polyD(quad)}"/></clipPath><g class="banshee-locks" clip-path="url(#${cid})">${out}</g>`, A: { tips } };
}

// ================================================================== MISSING 7: the Banshee combs at the window (shot 34b) + Granny's hair answering her stroke (shot 34a)
//   bansheeCombing(st)   drawn on top of bansheeGlass(...) in the same aperture clip, SAME x, y, k, recede, headTilt as that call (origin = the face centre): her right hand (BH6) draws the
//                        silver comb down ONE lock of the screen-side curtain while her left hand (BH8) holds the lock taut at the temple. stroke 0-1 (the comb from the temple to the sill),
//                        smooth 0-1 (the lock behind the comb is a smooth bright ribbon, 1; 0 = it has sprung back to its crimped, beaded strands: set smooth 1 -> 0 over the lift),
//                        side +1 | -1 (the combed curtain on screen; +1 = screen-right, the side of Granny's comb), sill (27: cm from the face centre to the sill), comb { silverComb options },
//                        light 'G', glassLight, t. Returns { svg, A: { comb, R, L } } (screen px). armcheck: both arms are logged (edge: they come from below / outside the pane).
//   granny({ ..., hairComb: { at 0-1, smooth 0-1 } })   Granny's freed hair (unbind 1) answers the comb: at = where the comb is along the hair (0 root, 1 tip: stroke 1 = 0.15 -> 0.75 as W.R
//                        goes from the temple to the chest), smooth = the 10 cm behind the comb lie smooth, drawn together and sheened, the hair ahead of it is pushed up and ruffled; 1 -> 0 on
//                        the lift lets it spring back. The same stroke number drives both (the match cut of 34a -> 34b).
export function bansheeCombing(st = {}) {
  const S = { ...st }, rec = clamp(S.recede ?? 0), k = (S.k ?? 17) * (1 - 0.28 * rec), C = bbC(k), light = S.light ?? "G", P = bansheePal(light, { glassLight: (S.glassLight ?? 1) * (1 - clamp(rec / 0.6)) }), t = S.t ?? 0;
  setLight(light, S.key ?? -1, false);
  const sg = S.side ?? 1, stroke = clamp(S.stroke ?? 0), smooth = clamp(S.smooth ?? 1), sill = S.sill ?? 27, ox = S.x ?? 0, oy = S.y ?? 0;
  const yo = S.yOff ?? 0, path = [[sg * 11.5, -6 + yo], [sg * 15.5, 0 + yo], [sg * 17.6, 9], [sg * 18.6, 19], [sg * 19.2, sill + 1]], pts = [];   // yOff (cm, default 0): where the stroke starts below the temple (Sol r2: hands below the eye line)
  for (let i = 0; i < path.length - 1; i++) for (let j = 0; j < 6; j++) pts.push(mid2(path[i], path[i + 1], j / 6)); pts.push(path[path.length - 1]);
  const L = plen(pts), tot = L[L.length - 1], sc = stroke * tot, c = atLen(pts, L, sc)[0], up = pts.filter((_, i) => L[i] <= sc).concat([c]), dn = [c].concat(pts.filter((_, i) => L[i] > sc));
  let g = "";
  // beyond the comb: the crimped strands, three thin wavy lines with a bead each (what has not been combed yet)
  if (dn.length > 1) {
    const crimp = 1 - 0.85 * smooth * 0, Ld = plen(dn), td = Ld[Ld.length - 1];
    for (let q = -1; q <= 1; q++) {
      const w = [];
      for (let j = 0; j <= 16; j++) { const [p, dv] = atLen(dn, Ld, td * j / 16), n = nrm2(dv), off = q * 0.9 + 0.8 * crimp * Math.sin(j * 1.1 + q * 2 + sc * 0.3) * (j / 16 + 0.2); w.push([p[0] - n[1] * off, p[1] + n[0] * off]); }
      g += lineP(smoothD(w), INK, C.ow * 1.3) + lineP(smoothD(w), q ? P.strand : P.hair, 0.55);
      const e = w[w.length - 1]; g += beadSvg(e[0], e[1] + 0.5, P, C, 1);
    }
  }
  // behind the comb: one smooth ribbon (the lock combed flat), a bright line down it
  if (up.length > 1 && smooth > 0.02) {
    const Lu = plen(up), tu = Lu[Lu.length - 1], rib = [];
    for (let j = 0; j <= 10; j++) rib.push(atLen(up, Lu, tu * j / 10)[0]);
    const wd = rib.map((_, j) => lerp(1.9, 1.5, j / 10) * (0.55 + 0.45 * smooth));
    g += `<path d="${tube(rib, wd, { cap: 0.4 })}" fill="${mix(P.hair, "#ffffff", 0.35 * smooth)}" stroke="${INK}" stroke-width="${f(C.iw)}" stroke-linejoin="round"/>` + lineP(smoothD(rib.map(([x, y]) => [x - 0.35 * sg, y])), "#ffffff", 0.4, `opacity="${f(0.85 * smooth)}"`) + lineP(smoothD(rib.map(([x, y]) => [x + 0.5 * sg, y])), P.strand, 0.18, `opacity="0.8"`);
  }
  g = `<g transform="translate(${f(ox)},${f(oy)}) scale(${f(k)})">${g}</g>`;
  // the hands: right (the comb) from the outside of the pane and below, left holding the lock at the temple
  const angR = sg * -70, fd = (a) => [Math.sin(a * D2R), -Math.cos(a * D2R)], fR = fd(angR), wR = [c[0] - fR[0] * 7.5, c[1] - fR[1] * 7.5];
  const angL = sg * -105, fL = fd(angL), wL = [path[0][0] - fL[0] * 8.5, path[0][1] - fL[1] * 8.5];
  const px = (p) => ({ x: +(ox + p[0] * k).toFixed(1), y: +(oy + p[1] * k).toFixed(1) });
  const hR = bansheeHand({ pose: "BH6", light, ts: -sg, fore: 24, sleeve: true, k, x: px(wR).x, y: px(wR).y, ang: angR, comb: { light: "G", hairs: "white", hairLen: 10, wet: 1, glint: 0.3, ...(S.comb ?? {}) }, combRot: S.combRot ?? 0, glassLight: S.glassLight });
  const hL = bansheeHand({ pose: "BH8", light, ts: -sg, fore: 24, sleeve: true, k, x: px(wL).x, y: px(wL).y, ang: angL, glassLight: S.glassLight });
  for (const [o, w, sh] of [["banshee.comb.R", wR, wR[1] + 24], ["banshee.comb.L", wL, wL[1] + 24]]) { const wp = px(w); logArm({ owner: o, shoulder: [wp.x + sg * 20 * k, wp.y + (sh - w[1]) * k], elbow: null, wrist: [wp.x, wp.y], k: 1, headH: 30 * k, handLen: 27 * k, sleeveW: 7.5 * k, cuff: [wp.x, wp.y], glove: [wp.x, wp.y], holding: o.endsWith("R"), edge: true }); }
  void t;
  return { svg: g + hR.svg + hL.svg, A: { comb: px(c), R: px(wR), L: px(wL) } };
}
