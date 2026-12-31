// Legend channel, "The Hidebehind" (USA lumberjack lore; a log house at the edge of the Wisconsin pine woods, winter
// night): the designs, code-drawn, prefix HB. Screen space 1080 x 1920; figures are rigs in local cm (feet at 0, up = -y,
// facing +x), placed with st { x, y (floor point, px), k (px per cm), flip 1|-1 }. All motion comes from t and params,
// every wobble is seeded with hash(). Never near-black: night is deep blue, lamps and fire are orange. No lettering.
//
// BASICS  defs()  resetIds()  vignette(a)  view(svg, {x, y, z, rot})  glow(x, y, r, "warm"|"hot"|"cool"|"eye"|"white", a)
//         dark(x, y, r, a)  tint(a, col)  C = palette  camera(o) -> { P, poly, beam }  ST = stair numbers (metres)
// CREATURE (never whole: draw it BEHIND its cover, the cover hides the rest)
//         hbFace(st, t)     st { x, y (the cover's edge at eye height), k, side 1|-1 (which way it leans out), peek 0..1,
//                           blink 0..1, look [x, y] -1..1 (the pupil tracks Eli), retreat 0..1 (snaps back into the dark),
//                           hiss 0..1 (the sliver of mouth opens), tilt deg, glow 0..1, fade { x0, x1 } (screen x: hidden -> shown) }
//                           -> { svg, glow (draw late), eye }
//         hbHold(st, t)     the hand round a post FROM BEHIND: st { root, at {x, y}, w px, k, side, ext 0..1 | [3], thumb, elbow,
//                           retreat } -> { back (draw before the cover), front (draw after it) }
//         hbArm(st, t)      bent arm (root -> elbow -> wrist) + hand (3 long lobes + a thumb). st { root, wrist {x, y}, k, curl 0..1 | [3],
//                           elbow {x, y} | bendArm (signed sag, 0.22), hand 0 (arm only), hideX (hand hidden past this screen x), fade,
//                           bend 1|-1 (which way the fingers hook), wrapAt px (fingers go round a cover's far edge there),
//                           flipY, retreat 0..1, shadow 0..1 } -> { svg, tip }
//         hbFingers(st, t)  fingers only, coming over an edge (draw AFTER the cover). st { x, y, rot deg, k, ext 0..1 | [3], droop }
// CAST    eli(st, t)        st { x, y, k, flip, view "front"|"side"|"back", fx, look, lookY, open, blink, fear, talk, smile,
//                           hairLift 0..1 (hair lifts in a breath), nape 0..1 (neck hairs rise), hunch 0..1, tilt, lean,
//                           step (gait phase, rad; null = standing), gait "climb"|"run"|"walk", tip 0..1 (tiptoe),
//                           arms "down"|"freeze"|"hug", reachTo {x, y} (screen point a hand goes to), wL / wR / wN / wF [x, y]
//                           (wrist, local cm), handL / handR / handN / handF (pose), hold "jug", cork 0..1 }
//                           -> { svg, head, top, nape, shL, shR, handL, handR, handN, handF, mouth, k }
//         grandpa(st, t)    side view. st { x, y, k, flip, pose "stand"|"sit"|"bend", bend 0..1, talk, blink, look, wN, wF,
//                           handN, handF, prop (svg between body and near arm) } -> { svg, head, handN, handF, mouth }
// PROPS   jug(st) st { x, y (base), k, rot, cork 0..1 (0 = in the neck, 1 = out), marks 0|1 } -> { svg, mouth, neck }
//         cork(x, y, k, rot)  wisps(x, y, r, t, a)  breath(x, y, r, t, a)  coat(x, y, k, o)  sconce(x, y, k, on, t)
//         toggle(x, y, k, on)  armchair(x, y, k, flip) -> { back, front }  windowNight(x, y, w, h, t, o)  logWall(x0, y0, x1, y1, o)
// SETS    stairDown(t, o { light 0..1, coats deg, cam }) from the top looking down -> { cm, back, steps, rail, newel, spots, light }
//         stairUp(t, o { lamp 0..1, cam "low"|"high"|{..} }) from the bottom / over the shoulder -> { cm, back, steps, rail, spots, light }
//         stairSide(t, o { m px per metre, ox, oy, light }) side view -> { back, stairs, rail, light, step(i), railAt(x) }
//         stepClose(t, o { jug, ring 0..1, fingers 0..1, curl, light })   landingWindow(t, o { shape 0..1, look })
//         livingRoom(t, o) -> { back, front, light, spots }   grandpaRoom(t, o { jug, lamp, snore }) -> { back, bed, front, light, spots }
//         hall(t, o { m, cx, lamp }) -> { back, light, floorY, X(m) }
// HERO    frame0(t, o)  F1, self-animating      shadowWall(t, o { second 0..1, tilt, reach 0..1, step })
//         mirrorShot(t, o { peek 0..1, blink, look, hiss, eli {..} })      neckClose(t, o { lift 0..1, nape 0..1, breath 0..1 })
//         snapBack(t, o { retreat 0..1, hiss 0..1 })
import { attachedArm, attachedNeck } from "./limbs.mjs";
import { W, H, n, lerp, clamp, ease, hash, mix, headPath } from "./legend.mjs";
import { fire as yoFire, snow as yoSnow } from "./legend-yuki.mjs";

export const INK = "#1b1a38";
const AINK = "#14100c";   // limbs.mjs' own ink (the upper arm matches its forearm)
const TAU = Math.PI * 2, rad = (d) => d * Math.PI / 180;
const f = (v) => Math.round(v * 100) / 100;
const op = (v) => Math.round(clamp(v) * 100) / 100;
const jit = (seed, amp = 1) => (hash(seed) * 2 - 1) * amp;
const pp = (p) => `${f(p[0])},${f(p[1])}`;
const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
const rot2 = (p, d) => { const a = rad(d), c = Math.cos(a), s = Math.sin(a); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };
const SCR = `style="mix-blend-mode:screen"`;
const SK = `stroke="${INK}" stroke-width="0.3" stroke-linejoin="round" stroke-linecap="round"`;
const rect = (x, y, w, h, fill, extra = "") => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}" ${extra}/>`;
const strokeP = (d, w, col, extra = "") => `<path d="${d}" stroke="${col}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round" fill="none" ${extra}/>`;
const lim = (pts, w, col, ink = 0.5) => { const d = "M" + pts.map(pp).join(" L"); return strokeP(d, w + ink, INK) + strokeP(d, w, col); };
// two-bone IK: the joint between a and b (b is pulled in if out of reach); dir picks the side
function ik2(a, b, l1, l2, dir = 1) {
  let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1e-6; const m = l1 + l2 - 0.02;
  if (d > m) { b = [a[0] + dx / d * m, a[1] + dy / d * m]; dx = b[0] - a[0]; dy = b[1] - a[1]; d = m; }
  const A = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - A * A));
  return { j: [a[0] + dx / d * A - dy / d * h * dir, a[1] + dy / d * A + dx / d * h * dir], b };
}
let UID = 0;
export function resetIds() { UID = 0; }

export const C = {
  night: "#1f2756", night2: "#2c3a78", night3: "#44579c", moon: "#a9c4f2", moonHi: "#e6f0ff", warm: "#ffb45a", warmHi: "#ffe6ad",
  log: "#8b5e3c", logHi: "#ad7c4e", logS: "#674227", chink: "#cdbf9e", bark: "#4f3524",
  tread: "#9a6a42", treadHi: "#bb8956", treadS: "#70482c", runner: "#8c2f38", runnerS: "#6a2230", runnerC: "#e3cfa0", runnerB: "#2f3d6e",
  skin: "#f4ceb2", skinS: "#dba98c", hair: "#70401f", hairS: "#4f2a17", hairHi: "#9a6234",
  rust: "#c5582d", rustS: "#9c3f22", rustHi: "#dd7a45", cream: "#f0e2c4", pj: "#6f88bd", pjS: "#566ea3", pjHi: "#b9c9ea", sock: "#ece0c6", sockS: "#c9b998", sockR: "#b8433a",
  gSkin: "#e2b192", gSkinS: "#c28e72", gHair: "#f1f2f7", gHairS: "#c3c9dc", flan: "#b8342f", flanS: "#8f2630", flanD: "#2b2a4e", susp: "#5b4632", trou: "#55607e", trouS: "#414a66", boot: "#6b4a34",
  hb: "#a89a86", hbS: "#7b6d5e", hbHi: "#d6cab2", hbLine: "#4a3d33", hbHair: "#3f2c22", hbHairHi: "#7a5a40", hbMoss: "#6f8a4e", hbMossHi: "#8fa862", hbLichen: "#c9d1ad", hbEye: "#f0f4ee", hbIris: "#c9dcc6", hbRing: "#6f8f8c",
  jugC: "#e8dbb8", jugCS: "#c9b88e", jugB: "#7a4a2a", jugBS: "#5c3520", jugBHi: "#a2683a", cork: "#c9a06a", cobalt: "#3b5a9c",
  stone: "#8d8a96", stoneS: "#6c6a7c", stoneHi: "#aeaab4",
};

// ---------------------------------------------------------------- light
const G = (id, c, a0, a1 = 0.4) => `<radialGradient id="hb-${id}"><stop offset="0" stop-color="${c}" stop-opacity="${a0}"/><stop offset="0.45" stop-color="${c}" stop-opacity="${a0 * a1}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
const BL = (id, sd) => `<filter id="hb-${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${sd}"/></filter>`;
export function defs() {
  return `<defs>${G("warm", "#ffb45a", 0.85)}${G("hot", "#fff0c0", 0.95, 0.3)}${G("cool", "#a9c8ff", 0.7)}${G("eye", "#e6f6dc", 0.85, 0.3)}${G("white", "#ffffff", 0.9)}
  <radialGradient id="hb-vig" cx="0.5" cy="0.5" r="0.8"><stop offset="0.45" stop-color="#141c4a" stop-opacity="0"/><stop offset="1" stop-color="#141c4a" stop-opacity="0.8"/></radialGradient>
  <radialGradient id="hb-soft"><stop offset="0" stop-color="#1a1f4a" stop-opacity="0.5"/><stop offset="1" stop-color="#1a1f4a" stop-opacity="0"/></radialGradient>
  ${BL("b2", 2)}${BL("b6", 6)}${BL("b14", 14)}${BL("b30", 30)}
  <filter id="hb-sil" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 0.17  0 0 0 0 0.14  0 0 0 0 0.36  0 0 0 0.66 0"/><feGaussianBlur stdDeviation="3.5"/></filter>
  <pattern id="hb-plaid" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="4" height="8" fill="${C.flanD}" opacity="0.5"/><rect width="8" height="4" fill="${C.flanD}" opacity="0.5"/><path d="M6,0 V8 M0,6 H8" stroke="#f0d9a0" stroke-width="0.3" opacity="0.45"/></pattern>
  <pattern id="hb-plaidG" width="9" height="9" patternUnits="userSpaceOnUse"><rect width="4.5" height="9" fill="#1d2c4a" opacity="0.5"/><rect width="9" height="4.5" fill="#1d2c4a" opacity="0.5"/><path d="M6.8,0 V9 M0,6.8 H9" stroke="#e6c25a" stroke-width="0.35" opacity="0.55"/></pattern>
  <pattern id="hb-knit" width="2.4" height="2" patternUnits="userSpaceOnUse"><path d="M0,0.2 L1.2,1.5 L2.4,0.2" stroke="#7d2f18" stroke-width="0.28" fill="none" opacity="0.4"/></pattern>
  <pattern id="hb-pj" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="1.2" cy="1.2" r="0.55" fill="${C.pjHi}" opacity="0.8"/><circle cx="3.7" cy="3.7" r="0.55" fill="${C.pjHi}" opacity="0.8"/></pattern>
  <pattern id="hb-grain" width="240" height="46" patternUnits="userSpaceOnUse"><path d="M0,9 Q60,4 120,10 T240,9 M0,24 Q70,30 130,23 T240,24 M0,38 Q50,34 110,39 T240,38" stroke="#4a2f1c" stroke-width="1.6" fill="none" opacity="0.28"/><path d="M0,16 Q80,13 160,17 T240,16" stroke="#e6c08a" stroke-width="1.2" fill="none" opacity="0.2"/></pattern></defs>`;
}
export const glow = (x, y, r, g, a = 1, sq = 1) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(r)}" ry="${n(r * sq)}" fill="url(#hb-${g})" opacity="${op(a)}" ${SCR}/>`;
// a pool of light: everything outside it falls off to deep blue (never black)
export function dark(x, y, r, a = 0.75, col = C.night) { const id = `hbd${UID++}`; return `<defs><radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${n(x)}" cy="${n(y)}" r="${n(r)}"><stop offset="0.2" stop-color="${col}" stop-opacity="0"/><stop offset="0.65" stop-color="${col}" stop-opacity="${op(a * 0.55)}"/><stop offset="1" stop-color="${col}" stop-opacity="${op(a)}"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#${id})"/>`; }
export const tint = (a, col = C.night) => a > 0.005 ? rect(0, 0, W, H, col, `opacity="${op(a)}"`) : "";
export const vignette = (a = 0.8) => `<rect width="${W}" height="${H}" fill="url(#hb-vig)" opacity="${op(a)}"/>`;
export const view = (svg, v = {}) => `<g transform="translate(${W / 2},${H / 2}) rotate(${n(v.rot || 0)}) scale(${(v.z ?? 1).toFixed(4)}) translate(${n(-(v.x ?? W / 2))},${n(-(v.y ?? H / 2))})">${svg}</g>`;
const shadowE = (x, y, rx) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(rx * 0.2)}" fill="url(#hb-soft)"/>`;

// ---------------------------------------------------------------- 3D helper: a pinhole camera (metres; X right, Y up, Z away at yaw 0)
export function camera(o) {
  const ya = rad(o.yaw || 0), pi = rad(o.pitch || 0), cy = Math.cos(ya), sy = Math.sin(ya), cp = Math.cos(pi), sp = Math.sin(pi);
  const R = [cy, 0, -sy], U = [sy * sp, cp, cy * sp], Fw = [sy * cp, -sp, cy * cp], fl = o.f || 1500, cx = o.cx ?? W / 2, cyy = o.cy ?? H / 2, NEAR = 0.15;
  const cs = (p) => { const d = [p[0] - o.x, p[1] - o.y, p[2] - o.z]; return [d[0] * R[0] + d[2] * R[2], d[0] * U[0] + d[1] * U[1] + d[2] * U[2], d[0] * Fw[0] + d[1] * Fw[1] + d[2] * Fw[2]]; };
  const sc = (c) => ({ x: cx + fl * c[0] / c[2], y: cyy - fl * c[1] / c[2], s: fl / c[2], z: c[2] });
  const P = (X, Y, Z) => { const c = cs([X, Y, Z]); c[2] = Math.max(NEAR, c[2]); return sc(c); };
  const poly = (pts, fill, extra = "") => {
    const v = pts.map(cs), out = [];
    for (let i = 0; i < v.length; i++) {
      const a = v[i], b = v[(i + 1) % v.length], ia = a[2] >= NEAR, ib = b[2] >= NEAR;
      if (ia) out.push(a);
      if (ia !== ib) { const u = (NEAR - a[2]) / (b[2] - a[2]); out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, NEAR]); }
    }
    if (out.length < 3) return "";
    return `<polygon points="${out.map((c) => { const q = sc(c); return `${n(q.x)},${n(q.y)}`; }).join(" ")}" fill="${fill}" ${extra}/>`;
  };
  // a bar between two points, w metres wide (screen-facing)
  const beam = (A, B, w, fill, extra = "") => { const a = P(...A), b = P(...B), dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, wa = w * a.s / 2, wb = w * b.s / 2;
    return `<polygon points="${n(a.x + nx * wa)},${n(a.y + ny * wa)} ${n(b.x + nx * wb)},${n(b.y + ny * wb)} ${n(b.x - nx * wb)},${n(b.y - ny * wb)} ${n(a.x - nx * wa)},${n(a.y - ny * wa)}" fill="${fill}" ${extra}/>`; };
  return { P, poly, beam, o };
}

// ---------------------------------------------------------------- wood, walls, windows
// a log wall in screen space: round courses with bark strips, knots, grain and pale chinking between them
export function logWall(x0, y0, x1, y1, o = {}) {
  const { lh = 100, seed = 1 } = o; let s = rect(x0, y0, x1 - x0, y1 - y0, C.chink), j = 0;
  for (let y = y0; y < y1 - 2; y += lh, j++) {
    const h = Math.min(lh, y1 - y) - 9, yy = y + 4.5, c = mix(C.log, hash(seed + j * 3.1) > 0.5 ? C.logHi : C.logS, 0.22 * hash(seed + j * 7.7));
    s += `<rect x="${n(x0 - 30)}" y="${n(yy)}" width="${n(x1 - x0 + 60)}" height="${n(h)}" rx="${n(h * 0.3)}" fill="${c}"/>`;
    s += rect(x0, yy + h * 0.1, x1 - x0, h * 0.2, C.logHi, `opacity="0.5" rx="${n(h * 0.1)}"`) + rect(x0, yy + h * 0.66, x1 - x0, h * 0.34, C.logS, `opacity="0.5" rx="${n(h * 0.17)}"`);
    for (let g = 0; g < 2; g++) { const gy = yy + h * (0.4 + 0.18 * g), a = jit(seed + j * 5 + g, h * 0.05); s += `<path d="M${n(x0)},${n(gy)} Q${n(lerp(x0, x1, 0.25))},${n(gy + a)} ${n(lerp(x0, x1, 0.5))},${n(gy)} T${n(x1)},${n(gy - a)}" stroke="${C.logS}" stroke-width="2" fill="none" opacity="0.35"/>`; }
    for (let q = 0; q < 3; q++) {
      const u = hash(seed + j * 11.3 + q * 4.1), bx = lerp(x0, x1, u), bw = (x1 - x0) * (0.07 + 0.1 * hash(seed + j + q * 9));
      if (q < 2) s += `<path d="M${n(bx)},${n(yy + h)} q${n(bw * 0.2)},${n(-h * 0.3)} ${n(bw * 0.5)},${n(-h * 0.26)} t${n(bw * 0.5)},${n(h * 0.26)} Z" fill="${C.bark}" opacity="0.55"/>`;
      else if (hash(seed + j * 2.9) > 0.35) s += `<ellipse cx="${n(bx)}" cy="${n(yy + h * 0.5)}" rx="${n(h * 0.17)}" ry="${n(h * 0.12)}" fill="${C.logS}"/><ellipse cx="${n(bx)}" cy="${n(yy + h * 0.5)}" rx="${n(h * 0.08)}" ry="${n(h * 0.05)}" fill="${C.bark}"/><path d="M${n(bx - h * 0.4)},${n(yy + h * 0.5)} q${n(h * 0.4)},${n(-h * 0.36)} ${n(h * 0.8)},0 M${n(bx - h * 0.4)},${n(yy + h * 0.5)} q${n(h * 0.4)},${n(h * 0.36)} ${n(h * 0.8)},0" stroke="${C.logS}" stroke-width="2" fill="none" opacity="0.5"/>`;
    }
  }
  return s;
}
// the same wall on a plane in 3D: from (ax, az) along (dx, dz) for len metres, between y0 and y1
function logs3(cm, ax, az, dx, dz, len, y0, y1, seed = 1, lh = 0.24) {
  const pt = (u, y) => [ax + dx * u, y, az + dz * u]; let s = cm.poly([pt(0, y0), pt(len, y0), pt(len, y1), pt(0, y1)], C.chink), j = 0;
  for (let y = y0; y < y1 - 0.02; y += lh, j++) {
    const yb = y + 0.012, yt = Math.min(y1, y + lh) - 0.012, c = mix(C.log, hash(seed + j * 3.1) > 0.5 ? C.logHi : C.logS, 0.22 * hash(seed + j * 7.7));
    const q = (a, b, f0, f1, fill, ex) => cm.poly([pt(a, lerp(yb, yt, f1)), pt(b, lerp(yb, yt, f1)), pt(b, lerp(yb, yt, f0)), pt(a, lerp(yb, yt, f0))], fill, ex);
    s += q(0, len, 0, 1, c) + q(0, len, 0.68, 0.9, C.logHi, 'opacity="0.5"') + q(0, len, 0, 0.32, C.logS, 'opacity="0.5"') + q(0, len, 0.46, 0.49, C.logS, 'opacity="0.35"');
    for (let k = 0; k < 3; k++) { const u = hash(seed + j * 11.3 + k * 4.1) * len * 0.9, bw = 0.12 + 0.3 * hash(seed + j + k * 9); s += k < 2 ? q(u, Math.min(len, u + bw), 0, 0.26, C.bark, 'opacity="0.5"') : q(u, Math.min(len, u + 0.07), 0.38, 0.62, C.logS, 'opacity="0.9"'); }
  }
  return s;
}
const pine = (x, y, w, h, col) => { let s = rect(x - w * 0.06, y - h * 0.12, w * 0.12, h * 0.14, "#2b2a4a"); for (let i = 0; i < 4; i++) { const yy = y - h * 0.1 - i * h * 0.2, ww = w * (1 - i * 0.2), hh = h * 0.34; s += `<path d="M${n(x - ww / 2)},${n(yy)} L${n(x)},${n(yy - hh)} L${n(x + ww / 2)},${n(yy)} Q${n(x)},${n(yy + hh * 0.12)} ${n(x - ww / 2)},${n(yy)} Z" fill="${col}"/><path d="M${n(x - ww * 0.2)},${n(yy - hh * 0.55)} L${n(x)},${n(yy - hh)} L${n(x + ww * 0.24)},${n(yy - hh * 0.5)} Q${n(x)},${n(yy - hh * 0.64)} ${n(x - ww * 0.2)},${n(yy - hh * 0.55)} Z" fill="#dfe8fb" opacity="0.85"/>`; } return s; };
// a window to the winter night: moon, black-blue pines with snow on the boughs, falling snow, frost growing in from the pane edges
export function windowNight(x, y, w, h, t = 0, o = {}) {
  const { cols = 2, rows = 3, frost = 0.7, seed = 1, moon = 1, frame = "#6a4630", reflect = "" } = o, id = `hbw${UID++}`, gy = y + h * 0.8;
  let s = `<clipPath id="${id}"><rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"/></clipPath><g clip-path="url(#${id})">` + rect(x, y, w, h, "#22346e") + rect(x, y + h * 0.4, w, h * 0.6, "#3a55a0", 'opacity="0.55"');
  if (moon) s += `<circle cx="${n(x + w * 0.7)}" cy="${n(y + h * 0.17)}" r="${n(w * 0.55)}" fill="url(#hb-cool)" opacity="0.7"/><circle cx="${n(x + w * 0.7)}" cy="${n(y + h * 0.17)}" r="${n(w * 0.08)}" fill="#f2f6ff"/>`;
  s += `<path d="M${n(x)},${n(gy - h * 0.12)} ${Array.from({ length: 9 }, (_, i) => `L${n(x + w * (i + 0.5) / 8)},${n(gy - h * (0.14 + 0.1 * hash(seed + i * 1.7)))} L${n(x + w * (i + 1) / 8)},${n(gy - h * 0.1)}`).join(" ")} V${n(y + h)} H${n(x)} Z" fill="#263a72"/>`;
  for (let i = 0; i < 6; i++) { const px = x + w * (0.06 + 0.18 * i + 0.05 * jit(seed + i)), ph = h * (0.3 + 0.3 * hash(seed + i * 2.3)); s += pine(px, gy + h * 0.04 * hash(seed + i * 5), ph * 0.34, ph, i % 2 ? "#1c2b52" : "#22365f"); }
  s += `<path d="M${n(x)},${n(gy)} Q${n(x + w * 0.3)},${n(gy - h * 0.035)} ${n(x + w * 0.6)},${n(gy + h * 0.01)} T${n(x + w)},${n(gy - h * 0.02)} V${n(y + h)} H${n(x)} Z" fill="#c9d8f4"/><path d="M${n(x)},${n(gy + h * 0.07)} Q${n(x + w * 0.5)},${n(gy + h * 0.03)} ${n(x + w)},${n(gy + h * 0.08)} V${n(y + h)} H${n(x)} Z" fill="#a9bde6"/>`;
  s += yoSnow(t, { cnt: 30, seed: seed * 7, x0: x, y0: y, x1: x + w, y1: y + h, r: Math.max(2, w * 0.012), speed: 70, wind: -16 }) + reflect;
  const pw = w / cols, ph = h / rows;
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) for (const [cx, cy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
    const r = Math.min(pw, ph) * frost * (0.24 + 0.2 * hash(seed + i * 3 + j * 7 + cx * 11 + cy * 13)), fx = x + (i + cx) * pw, fy = y + (j + cy) * ph;
    s += `<circle cx="${n(fx)}" cy="${n(fy)}" r="${n(r)}" fill="url(#hb-white)" opacity="0.55"/>`;
    for (let q = 0; q < 3; q++) { const a2 = Math.atan2((cy ? -1 : 1) * Math.sin(0.3 + q * 0.5), (cx ? -1 : 1) * Math.cos(0.3 + q * 0.5)); s += `<path d="M${n(fx)},${n(fy)} L${n(fx + Math.cos(a2) * r * 1.15)},${n(fy + Math.sin(a2) * r * 1.15)}" stroke="#ffffff" stroke-width="${n(Math.max(1, w * 0.006))}" opacity="0.5" stroke-linecap="round"/>`; }
  }
  s += `</g>`;
  const mw = Math.max(5, w * 0.035);
  for (let i = 1; i < cols; i++) s += rect(x + i * pw - mw / 2, y, mw, h, frame);
  for (let j = 1; j < rows; j++) s += rect(x, y + j * ph - mw / 2, w, mw, frame);
  s += `<rect x="${n(x - mw)}" y="${n(y - mw)}" width="${n(w + 2 * mw)}" height="${n(h + 2 * mw)}" fill="none" stroke="${frame}" stroke-width="${n(mw * 2)}"/><rect x="${n(x - mw * 2)}" y="${n(y - mw * 2)}" width="${n(w + 4 * mw)}" height="${n(h + 4 * mw)}" fill="none" stroke="${INK}" stroke-width="2" opacity="0.6"/>`;
  s += rect(x - mw * 3, y + h + mw, w + mw * 6, mw * 1.6, mix(frame, "#ffffff", 0.12)) + rect(x - mw * 3, y + h + mw * 2.6, w + mw * 6, mw * 0.6, C.logS, 'opacity="0.6"');
  return s;
}

// ---------------------------------------------------------------- props
// a plaid wool coat on its hook (x, y = the hook)
export function coat(x, y, k, o = {}) {
  const { col = C.flan, colS = C.flanS, plaid = "hb-plaid", sway = 0, len = 92 } = o, body = `M-9,2 Q-20,5 -23,14 L-26,${len - 6} Q-12,${len + 3} 0,${len} Q12,${len + 3} 25,${len - 6} L23,14 Q20,5 9,2 Q0,7 -9,2 Z`;
  return `<g transform="translate(${n(x)},${n(y)}) rotate(${f(sway)}) scale(${f(k)})"><path d="M0,-4 v7" stroke="#3a3350" stroke-width="1.8" stroke-linecap="round"/><path d="${body}" fill="${col}" ${SK}/>` + (plaid ? `<path d="${body}" fill="url(#${plaid})"/>` : "") +
    `<path d="M22.6,13 Q31,20 30.5,${len * 0.62} L24.5,${len * 0.64} L21,24 Z" fill="${colS}" ${SK}/><path d="M-22.6,13 Q-30,20 -29.5,${len * 0.6} L-24.5,${len * 0.62} L-21,24 Z" fill="${colS}" ${SK}/><path d="M-9,2 Q0,8 9,2 L6.5,-1.5 Q0,3 -6.5,-1.5 Z" fill="${colS}" ${SK}/>` +
    `<path d="M0,7 V${len}" stroke="${colS}" stroke-width="0.9"/><path d="M-12,20 Q-13,50 -15,${len - 8} M11,24 Q13,54 14,${len - 10}" stroke="${colS}" stroke-width="0.8" fill="none" opacity="0.7"/>` +
    [20, 36, 52].map((by) => `<circle cx="2.4" cy="${by}" r="1.3" fill="#3a3350"/>`).join("") + `<path d="M7,${len * 0.62} h12 v3 h-12 Z" fill="${colS}" ${SK}/></g>`;
}
// the old wall lamp (brass arm, glass shade); on = 0..1
export function sconce(x, y, k, on = 1, t = 0, dir = 1) {
  const fl = clamp(on) * (0.94 + 0.06 * Math.sin(t * 13) * Math.sin(t * 7.3)), sx = dir * 13, shade = mix("#8b96bd", "#ffe9b0", fl);
  return `<g transform="translate(${n(x)},${n(y)}) scale(${f(k)})"><ellipse rx="3.2" ry="5.8" fill="#b08a3c" ${SK}/><path d="M0,1 Q${sx * 0.5},10 ${sx},3" stroke="${INK}" stroke-width="2.1" fill="none" stroke-linecap="round"/><path d="M0,1 Q${sx * 0.5},10 ${sx},3" stroke="#b08a3c" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M${sx - 5.5},-9.5 Q${sx - 7.5},1 ${sx - 3},2.6 L${sx + 3},2.6 Q${sx + 7.5},1 ${sx + 5.5},-9.5 Q${sx},-11.5 ${sx - 5.5},-9.5 Z" fill="${shade}" ${SK}/><path d="M${sx - 3.6},-8 Q${sx - 5},-1 ${sx - 2.4},1" stroke="#ffffff" stroke-width="0.7" fill="none" opacity="0.6"/><ellipse cx="${sx}" cy="2.8" rx="3.5" ry="1.1" fill="#b08a3c" ${SK}/></g>` +
    (fl > 0.03 ? glow(x + sx * k, y - 4 * k, 40 * k, "hot", fl * 0.9) + glow(x + sx * k, y - 4 * k, 150 * k, "warm", fl * 0.6) : "");
}
// the old round toggle switch (sq squashes it when its wall is seen at an angle)
export function toggle(x, y, k, on = 1, sq = 1) { return `<g transform="translate(${n(x)},${n(y)}) scale(${f(k * sq)},${f(k)})"><circle r="4.8" fill="#efe6d2" ${SK}/><circle r="3.2" fill="#d9ccb0"/><circle r="1.6" fill="#b08a3c" ${SK}/><path d="M0,0 L0,${on > 0.5 ? -3 : 3}" stroke="#7a5a24" stroke-width="1.4" stroke-linecap="round"/></g>`; }
export const cork = (x, y, k, rot = 0) => `<g transform="translate(${n(x)},${n(y)}) rotate(${f(rot)}) scale(${f(k)})"><path d="M-2,0 L-2.6,-4 Q0,-4.8 2.6,-4 L2,0 Q0,0.6 -2,0 Z" fill="${C.cork}" ${SK}/><path d="M-1.4,-1 h1 M0.6,-2.6 h1.2" stroke="#9a7444" stroke-width="0.35"/></g>`;
// the brown-and-cream stoneware whiskey jug (30 cm). cork 0 = in the neck, 1 = out (draw cork() in the hand)
export function jug(st = {}) {
  const { x = 540, y = 960, k = 8, rot = 0, marks = 0 } = st, ck = st.cork ?? 0;
  const body = `M-9.6,0 Q-10.6,-0.6 -10.6,-3 L-10.6,-17 Q-10.6,-25 -3.3,-28.6 L-3.1,-32.6 Q-3.1,-33.8 -2,-33.8 L2,-33.8 Q3.1,-33.8 3.1,-32.6 L3.3,-28.6 Q10.6,-25 10.6,-17 L10.6,-3 Q10.6,-0.6 9.6,0 Z`;
  let s = `<g transform="translate(${n(x)},${n(y)}) rotate(${f(rot)}) scale(${f(k)})">`;
  s += `<path d="M2.8,-32 Q11,-33.5 9.6,-24.5" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M2.8,-32 Q11,-33.5 9.6,-24.5" stroke="${C.jugB}" stroke-width="2.3" fill="none" stroke-linecap="round"/>`;
  s += `<path d="${body}" fill="${C.jugC}" ${SK}/><path d="M-10.6,-16.5 Q-10.6,-25 -3.3,-28.6 L-3.1,-32.6 Q-3.1,-33.8 -2,-33.8 L2,-33.8 Q3.1,-33.8 3.1,-32.6 L3.3,-28.6 Q10.6,-25 10.6,-16.5 Q6,-14.6 3,-16 Q1,-13.2 -1.6,-15.6 Q-6,-14.4 -10.6,-16.5 Z" fill="${C.jugB}" ${SK}/>`;
  s += `<path d="M4.6,-0.6 L4.6,-15.6 Q8,-15.6 10.4,-16.6 L10.4,-3 Q10.4,-0.8 9.4,-0.4 Z" fill="${C.jugCS}" opacity="0.6"/><path d="M4,-27.8 Q9.6,-24.6 10.2,-17.4 Q7,-16.2 5,-16.6 Z" fill="${C.jugBS}" opacity="0.6"/><path d="M-7.4,-4 L-7.4,-14.4" stroke="#fffaf0" stroke-width="1.5" stroke-linecap="round" opacity="0.6"/><path d="M-6.4,-18.8 Q-6,-24 -2.6,-26.6" stroke="${C.jugBHi}" stroke-width="1.5" fill="none" stroke-linecap="round"/>`;
  if (marks) s += `<path d="M-4.6,-11 l3.4,4.6 M-1.2,-11 l-3.4,4.6 M0.8,-11 l3.4,4.6 M4.2,-11 l-3.4,4.6" stroke="${C.cobalt}" stroke-width="1" stroke-linecap="round" opacity="0.8"/>`;
  s += `<path d="M-3.4,-33 Q0,-31.8 3.4,-33" stroke="${C.jugBS}" stroke-width="0.9" fill="none"/>`;
  if (ck < 0.5) s += `<g transform="translate(0,${f(-33.6 - ck * 8)})"><path d="M-2,0 L-2.6,-3.6 Q0,-4.4 2.6,-3.6 L2,0 Z" fill="${C.cork}" ${SK}/></g>`;
  else s += `<ellipse cx="0" cy="-33.6" rx="2.2" ry="0.8" fill="${C.jugBS}"/>`;
  s += `</g>`;
  const pt = (lx, ly) => { const p = rot2([lx * k, ly * k], rot); return { x: x + p[0], y: y + p[1] }; };
  return { svg: s, mouth: pt(0, -34), neck: pt(0, -30), mid: pt(0, -14) };
}
// the smell out of the open jug: thin pale-amber curls (draw late)
export function wisps(x, y, r, t = 0, a = 1, seed = 1) {
  let s = "";
  for (let i = 0; i < 5; i++) { const u = (t * 0.35 + hash(seed + i * 2.3)) % 1, sx = x + jit(seed + i, r * 0.25) + Math.sin(t * 1.8 + i * 2) * r * 0.2 * u, yy = y - u * r * 1.5, c = r * 0.22 * (0.5 + u);
    s += `<path d="M${n(sx)},${n(yy + c)} q${n(c)},${n(-c * 0.5)} 0,${n(-c)} t0,${n(-c)}" stroke="#ffe7b8" stroke-width="${n(3 + 5 * u)}" fill="none" stroke-linecap="round" opacity="${op(a * 0.5 * Math.sin(u * Math.PI))}"/>`; }
  return `<g filter="url(#hb-b2)" ${SCR}>${s}</g>`;
}
// a cold breath from behind (draw late)
export function breath(x, y, r, t = 0, a = 1, seed = 1) {
  let s = "";
  for (let i = 0; i < 7; i++) { const u = (t * 0.5 + hash(seed + i * 1.9)) % 1; s += `<ellipse cx="${n(x + jit(seed + i * 3, r * 0.5) + Math.sin(t * 1.3 + i) * r * 0.1)}" cy="${n(y - u * r * 1.3)}" rx="${n(r * (0.3 + u * 0.4))}" ry="${n(r * (0.2 + u * 0.25))}" fill="#dfeaff" opacity="${op(a * 0.4 * Math.sin(u * Math.PI))}"/>`; }
  return `<g filter="url(#hb-b30)" ${SCR}>${s}</g>`;
}
// the worn armchair by the fire, side view, the sitter faces +x (flip -1 = faces left)
export function armchair(x, y, k, flip = 1) {
  const g = `transform="translate(${n(x)},${n(y)}) scale(${f(flip * k)},${f(k)})"`, lea = "#4f6b58", leaS = "#3c5346", leaHi = "#6a8a72";
  const back = `<g ${g}><path d="M-34,-8 L-37,-96 Q-37,-110 -25,-110 Q-14,-110 -13,-98 L-10,-48 L30,-48 Q34,-48 34,-42 L33,-8 Z" fill="${lea}" ${SK}/><path d="M-34,-10 L-36.6,-90 Q-30,-80 -28,-10 Z" fill="${leaS}" opacity="0.7"/><path d="M-9,-52 L28,-52 Q33,-51 33,-46 L33,-40 L-9,-40 Z" fill="${leaHi}" ${SK}/>` +
    `<path d="M-37,-99 Q-36,-112 -24,-111.5 Q-13,-111 -12.6,-98 L-12,-78 Q-24,-74 -36.4,-80 Z" fill="${C.flan}" ${SK}/><path d="M-37,-99 Q-36,-112 -24,-111.5 Q-13,-111 -12.6,-98 L-12,-78 Q-24,-74 -36.4,-80 Z" fill="url(#hb-plaid)"/>` +
    [-90, -72].map((yy) => `<circle cx="-23" cy="${yy}" r="1.1" fill="${leaS}"/>`).join("") + `<path d="M-33,-8 L-33,0 L-28,0 L-28,-8 Z M27,-8 L27,0 L32,0 L32,-8 Z" fill="#4a3324" ${SK}/></g>`;
  const front = `<g ${g}><path d="M-30,-70 Q-30,-77 -22,-77 L22,-77 Q31,-77 31,-69 Q31,-62 23,-62 L21,-10 L-30,-10 Z" fill="${lea}" ${SK}/><path d="M-28,-73 Q0,-76.5 26,-73" stroke="${leaHi}" stroke-width="1.6" fill="none" stroke-linecap="round"/><circle cx="23.6" cy="-69.6" r="5.6" fill="${leaHi}" ${SK}/><circle cx="23.6" cy="-69.6" r="2.4" fill="${lea}"/><path d="M-30,-10 L21,-10 L21,-6 L-30,-6 Z" fill="${leaS}" ${SK}/></g>`;
  return { back, front };
}

// ---------------------------------------------------------------- arms (limbs.mjs: the approved simple hand, always on its arm)
const PLAID_TILE = `<rect width="4" height="8" fill="${C.flanD}" opacity="0.5"/><rect width="8" height="4" fill="${C.flanD}" opacity="0.5"/><path d="M6,0 V8 M0,6 H8" stroke="#f0d9a0" stroke-width="0.3" opacity="0.45"/>`;
// a whole arm in screen px: upper arm (shoulder -> elbow) + attachedArm (elbow -> wrist + hand) as one silhouette
function armS(sh, el, wr, o = {}) {
  const len = Math.hypot(wr.x - el.x, wr.y - el.y), sc = o.scale ?? 0.3, ke = Math.max(0.15, Math.min(sc, Math.max(0.15, len / 300))), w = 236 * ke, sleeve = o.sleeve ?? C.rust, up = `M${f(sh.x)},${f(sh.y)} L${f(el.x)},${f(el.y)}`;
  const mel = o.mirror ? { x: 2 * wr.x - el.x, y: el.y } : el;
  let fore = attachedArm({ root: mel, hand: wr, scale: sc, sleeve, skin: o.skin ?? C.skin, pose: o.pose || "open", bar: o.bar, look: "simple" });
  if (o.mirror) fore = `<g transform="translate(${f(2 * wr.x)},0) scale(-1,1)">${fore}</g>`;
  let s = strokeP(up, w + 5 * ke, AINK) + fore + strokeP(up, w - 1, sleeve);
  if (o.plaid) {
    const id = `hbp${UID++}`, P = o.plaid, ux = el.x - sh.x, uy = el.y - sh.y, ul = Math.hypot(ux, uy) || 1, hw = w / 2 - 1, nx = -uy / ul * hw, ny = ux / ul * hw;
    const fx = wr.x - el.x, fy = wr.y - el.y, fl = len || 1, cut = clamp(1 - 70 * ke / fl), cx = el.x + fx * cut, cy = el.y + fy * cut, mx = -fy / fl, my = fx / fl, r0 = 116 * ke, r1 = lerp(116, 86, cut) * ke;
    s += `<defs><pattern id="${id}p" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="translate(${f(P.x)},${f(P.y)}) scale(${f(P.k)})">${PLAID_TILE}</pattern><clipPath id="${id}"><polygon points="${f(sh.x + nx)},${f(sh.y + ny)} ${f(el.x + nx)},${f(el.y + ny)} ${f(el.x - nx)},${f(el.y - ny)} ${f(sh.x - nx)},${f(sh.y - ny)}"/><circle cx="${f(el.x)}" cy="${f(el.y)}" r="${f(hw)}"/><circle cx="${f(sh.x)}" cy="${f(sh.y)}" r="${f(hw)}"/><polygon points="${f(el.x + mx * r0)},${f(el.y + my * r0)} ${f(cx + mx * r1)},${f(cy + my * r1)} ${f(cx - mx * r1)},${f(cy - my * r1)} ${f(el.x - mx * r0)},${f(el.y - my * r0)}"/></clipPath></defs><rect width="${W}" height="${H}" fill="url(#${id}p)" clip-path="url(#${id})"/>`;
  }
  return s;
}

// ================================================================ ELI (10): tousled chestnut hair, a too-big rust sweater, dotted pajama pants, wool socks
const E = { hip: 60, sh: 104, shW: 13.6, up: 16, fo: 15 };
const eyeBig = (cx, cy, rx, ry, open, lx, ly, fear) => {
  if (open < 0.22) return `<path d="M${f(cx - rx)},${f(cy + 0.4)} Q${f(cx)},${f(cy + 1.8)} ${f(cx + rx)},${f(cy + 0.4)}" stroke="${C.hairS}" stroke-width="0.75" fill="none" stroke-linecap="round"/>`;
  const id = `hbe${UID++}`, ry2 = ry * Math.min(1.3, open), ir = rx * (0.8 - 0.16 * fear), ix = cx + lx * rx * 0.34, iy = cy + ly * ry * 0.3 + 0.15;
  return `<clipPath id="${id}"><ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry2)}"/></clipPath><ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry2)}" fill="#fdf9f2"/><g clip-path="url(#${id})"><circle cx="${f(ix)}" cy="${f(iy)}" r="${f(ir)}" fill="#7a4a26"/><circle cx="${f(ix)}" cy="${f(iy)}" r="${f(ir * 0.52)}" fill="#2a1a22"/><circle cx="${f(ix + ir * 0.4)}" cy="${f(iy - ir * 0.42)}" r="${f(ir * 0.32)}" fill="#fff"/><circle cx="${f(ix - ir * 0.36)}" cy="${f(iy + ir * 0.42)}" r="${f(ir * 0.15)}" fill="#fff" opacity="0.8"/></g><path d="M${f(cx - rx * 1.1)},${f(cy - ry2 * 0.1)} Q${f(cx)},${f(cy - ry2 * 1.6)} ${f(cx + rx * 1.1)},${f(cy - ry2 * 0.1)}" stroke="${C.hairS}" stroke-width="0.8" fill="none" stroke-linecap="round"/>`;
};
function eliHeadFront(o, t) {
  const fx = o.fx || 0, fear = o.fear || 0, open = (o.open ?? 1) * (1 + 0.25 * fear) * (1 - (o.blink || 0)), lift = o.hairLift || 0, sw = Math.sin(t * 1.6) * 0.3 + lift * Math.sin(t * 11) * 0.5;
  const ex = fx * 3.4, look = o.look ?? fx * 0.5, ly = o.lookY || 0, by = -5.4 - fear * 1.3, talk = o.talk || 0, smile = o.smile || 0, hx = fx * 1.6;
  let s = `<path d="M-14.4,2 C-17.4,-14 -9,-20.4 0,-20.4 C9,-20.4 17.4,-14 14.4,2 C13.4,7.6 10,9.8 7.5,9.8 L-7.5,9.8 C-10,9.8 -13.4,7.6 -14.4,2 Z" fill="${C.hair}" ${SK}/>`;
  s += `<path d="M${f(1 + hx)},-19.6 Q${f(2.4 + sw + lift)},${f(-22.3 - lift * 1.6)} ${f(5.4 + sw * 1.5)},${f(-21.3 - lift)} Q4.8,-20.5 ${f(5.2 + hx)},-19 Z" fill="${C.hair}" ${SK}/>`;
  for (const d of [-1, 1]) s += `<ellipse cx="${f(d * 12.5 - fx * 1.5)}" cy="1.9" rx="${f(2.5 - d * fx * 0.9)}" ry="3.5" fill="${C.skin}" ${SK}/><path d="M${f(d * 12.7 - fx * 1.5)},0.4 q${d * 1.1},1.6 0,3" stroke="${C.skinS}" stroke-width="0.5" fill="none"/>`;
  s += `<path d="${headPath(fx * 1.1, 0, 12.3, 12.4, fx, 1.02)}" fill="${C.skin}" ${SK}/>`;
  for (const d of [-1, 1]) s += `<ellipse cx="${f(ex + d * 7.3)}" cy="4.6" rx="2.5" ry="1.6" fill="#f08f7a" opacity="0.36"/>` + [[-1, 3.2], [0.4, 2.6], [1.6, 3.5]].map(([a, b]) => `<circle cx="${f(ex + d * (6.4 + a))}" cy="${b}" r="0.3" fill="#c98a6a" opacity="0.6"/>`).join("");
  s += eyeBig(ex - 5.3, 0.7, 2.9 * (fx > 0.3 ? 0.85 : 1), 3.5, open, look, ly, fear) + eyeBig(ex + 5.3, 0.7, 2.9 * (fx < -0.3 ? 0.85 : 1), 3.5, open, look, ly, fear);
  s += `<path d="M${f(ex * 1.15 - 0.9)},3.7 q0.9,0.9 1.8,0" stroke="#c98a6a" stroke-width="0.6" fill="none" stroke-linecap="round"/>`;
  const mx = ex * 1.05, my = 7.1;
  if (talk > 0.1) s += `<path d="M${f(mx - 2)},${my} Q${f(mx)},${my - 0.5} ${f(mx + 2)},${my} Q${f(mx)},${f(my + 1 + talk * 3)} ${f(mx - 2)},${my} Z" fill="#7a3038"/>`;
  else if (fear > 0.5) s += `<ellipse cx="${f(mx)}" cy="${f(my + 0.5)}" rx="1.5" ry="${f(0.9 + fear * 0.9)}" fill="#7a3038"/>`;
  else s += `<path d="M${f(mx - 2.1)},${my} Q${f(mx)},${f(my + 0.4 + smile * 1.7 - fear * 1.4)} ${f(mx + 2.1)},${my}" stroke="#9a4a40" stroke-width="0.7" fill="none" stroke-linecap="round"/>`;
  const tf = [[11, -7.4], [8.4, -4], [6, -8.2], [3, -4.4], [0.4, -8.6], [-2.6, -4.6], [-5.6, -8.2], [-8.2, -4.2], [-10.8, -7.4]].map(([a, b], i) => `L${f(a + hx + (i % 2 ? sw : 0))},${f(b - lift * (i % 2 ? 1.6 : 0.4))}`).join(" ");
  s += `<path d="M-12.9,-2 Q-14.4,-15.4 0,-16 Q14.4,-15.4 12.9,-2 ${tf} Z" fill="${C.hair}" ${SK}/><path d="M${f(-7 + hx)},-13.6 Q${f(-2 + hx)},-11.4 ${f(5 + hx)},-13.8" stroke="${C.hairHi}" stroke-width="1" fill="none" stroke-linecap="round" opacity="0.8"/>`;
  for (const d of [-1, 1]) s += `<path d="M${f(ex + d * 7.9)},${f(by + 0.5 + fear * 0.3)} Q${f(ex + d * 5.2)},${f(by - 1.1)} ${f(ex + d * 2.6)},${f(by - fear * 1.7 + 0.2)}" stroke="${C.hairS}" stroke-width="0.95" fill="none" stroke-linecap="round"/>`;
  return s;
}
const napeHairs = (x0, x1, y0, nape, dir = 0) => Array.from({ length: 9 }, (_, i) => { const u = i / 8, hx = lerp(x0, x1, u), hy = y0 + 1.4 * hash(i * 3.3), sd = dir || (u < 0.5 ? -1 : 1), vx = lerp(0, sd * 0.55, nape), vy = lerp(1, -0.85, nape), vl = Math.hypot(vx, vy) || 1, L = 0.8 + nape * (1.7 + hash(i * 1.7));
  return `<path d="M${f(hx)},${f(hy)} l${f(vx / vl * L)},${f(vy / vl * L)}" stroke="${C.hairHi}" stroke-width="0.32" stroke-linecap="round" opacity="${op(0.45 + 0.55 * nape)}"/>`; }).join("");
function eliHeadBack(o, t) {
  const lift = o.hairLift || 0, nape = o.nape || 0, sw = Math.sin(t * 1.6) * 0.3, lw = lift * (0.75 + 0.25 * Math.sin(t * 9));
  let s = napeHairs(-4.6, 4.6, 12.2, nape);
  for (const d of [-1, 1]) s += `<ellipse cx="${d * 12.6}" cy="1.9" rx="2.4" ry="3.5" fill="${C.skin}" ${SK}/>`;
  const tips = [[10.2, 10.4], [7.6, 8.2], [5.4, 11.8], [3, 8.6], [0.8, 12.4], [-1.6, 8.6], [-4, 12], [-6.2, 8.4], [-8.6, 11]].map(([a, b], i) => `L${f(a + (i % 2 ? 0 : lw * (2.2 + i * 0.25)))},${f(b - (i % 2 ? lw * 0.8 : lw * 4.6))}`).join(" ");
  s += `<path d="M-14.3,0 C-16.9,-15 -8,-20.4 0,-20.4 C8,-20.4 16.9,-15 14.3,0 C14,5.4 12.6,8.4 11,9.6 ${tips} C-12.4,8.6 -14,5.4 -14.3,0 Z" fill="${C.hair}" ${SK}/>`;
  s += `<path d="M1,-19.6 Q${f(2.4 + sw)},-22.2 ${f(5.2 + sw * 1.5)},-21.2 Q4.7,-20.5 5,-19.2 Z" fill="${C.hair}" ${SK}/>`;
  s += `<path d="M2.4,-9.6 q1.6,-1.6 3,0 q0.4,2.4 -2,2.6 q-3.2,-0.4 -3,-3.6" stroke="${C.hairS}" stroke-width="0.5" fill="none" stroke-linecap="round"/>`;
  for (const [a, b, c, d] of [[-2, -6, -9, 4], [4, -4, 9.6, 5], [0.6, -3, 1, 7.6], [-5, -11, -12.6, -6], [7, -10, 13, -5], [-3, -1, -5.6, 7], [5, 0, 6, 7.4]]) s += `<path d="M${a},${b} Q${f((a + c) / 2 + 1.2)},${f((b + d) / 2)} ${c},${d}" stroke="${C.hairS}" stroke-width="0.45" fill="none" stroke-linecap="round" opacity="0.7"/>`;
  s += `<path d="M-9,-13 Q-4,-17.6 3,-17" stroke="${C.hairHi}" stroke-width="1" fill="none" stroke-linecap="round" opacity="0.7"/>`;
  return s;
}
function eliHeadSide(o, t) {
  const fear = o.fear || 0, open = (o.open ?? 1) * (1 + 0.25 * fear) * (1 - (o.blink || 0)), lift = o.hairLift || 0, nape = o.nape || 0, sw = Math.sin(t * 1.6) * 0.3, lw = lift * (0.75 + 0.25 * Math.sin(t * 9)), talk = o.talk || 0, smile = o.smile || 0, by = -5.2 - fear * 1.3;
  let s = napeHairs(-7.6, -5.4, 10.6, nape, -1);
  s += `<path d="M3,-13.6 C8.6,-13.4 11.6,-9.6 11.9,-5.4 L11.5,-2.6 C12.4,-1.4 14.3,1 14.5,2.5 C14.6,3.6 13.2,3.9 12,3.8 L12.2,5.6 L11.5,6.6 L11.9,7.9 C11.9,10.6 9.6,12.6 6.4,12.6 C1.6,12.6 -3.4,11.4 -6,7.6 C-9,3.4 -8.6,-4 -6,-9 C-4,-12.4 -0.6,-13.8 3,-13.6 Z" fill="${C.skin}" ${SK}/>`;
  s += `<ellipse cx="7.2" cy="4.8" rx="2.5" ry="1.6" fill="#f08f7a" opacity="0.36"/>` + [[5.6, 3.2], [7.2, 2.7], [8.6, 3.5]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="0.3" fill="#c98a6a" opacity="0.6"/>`).join("");
  s += eyeBig(7.7, 0.6, 2.1, 3.4, open, 0.5 + (o.look ?? 0.3), o.lookY || 0, fear);
  s += `<path d="M4.6,${f(by + 0.6)} Q7.4,${f(by - 1.2)} 10.6,${f(by - fear * 1.5 + 0.4)}" stroke="${C.hairS}" stroke-width="0.95" fill="none" stroke-linecap="round"/>`;
  if (talk > 0.1 || fear > 0.5) s += `<ellipse cx="10.9" cy="7.7" rx="1.15" ry="${f(0.7 + Math.max(talk * 1.6, fear * 0.7))}" fill="#7a3038"/>`;
  else s += `<path d="M9.4,7.4 Q10.8,${f(7.7 + smile * 1.2)} 11.9,7.2" stroke="#9a4a40" stroke-width="0.7" fill="none" stroke-linecap="round"/>`;
  s += `<path d="M-13.6,6.4 C-17.8,-9 -11,-20.4 0.5,-20.4 C8,-20.4 13.2,-15.4 13,-8.4 L10.2,-5 L9.4,-9.2 L6.4,-4.6 L4.6,-9.4 L1.6,-5.6 C-1,-7 -4.6,-4 -4.8,0.6 L-5.8,5 L${f(-7.4 - lw * 2.4)},${f(8.6 - lw * 3)} L-8.4,5.6 L${f(-10.6 - lw * 3)},${f(9.8 - lw * 4.2)} L-11.2,6 Z" fill="${C.hair}" ${SK}/>`;
  s += `<path d="M1,-19.6 Q${f(0.2 + sw - lift)},${f(-22.4 - lift * 1.6)} ${f(-3 + sw * 1.5)},${f(-21.4 - lift)} Q-2.4,-20.6 -2.8,-19.2 Z" fill="${C.hair}" ${SK}/><path d="M-9,-10 Q-4,-16.6 4,-16.4" stroke="${C.hairHi}" stroke-width="1" fill="none" stroke-linecap="round" opacity="0.7"/>`;
  s += `<ellipse cx="-1.6" cy="1.7" rx="2.3" ry="3.4" fill="${C.skin}" ${SK}/><path d="M-1.2,0.2 q-1.4,1.5 -0.2,3" stroke="${C.skinS}" stroke-width="0.5" fill="none"/>`;
  return s;
}
const sweaterBand = (x0, x1, y) => { let d = `M${f(x0)},${f(y + 1.4)}`, dots = ""; const nz = Math.round((x1 - x0) / 2.6); for (let i = 0; i < nz; i++) { d += ` l${f((x1 - x0) / nz / 2)},-2.8 l${f((x1 - x0) / nz / 2)},2.8`; dots += `<circle cx="${f(x0 + (i + 0.5) * (x1 - x0) / nz)}" cy="${f(y + 3.6)}" r="0.45" fill="${C.cream}"/><circle cx="${f(x0 + (i + 0.5) * (x1 - x0) / nz)}" cy="${f(y - 3.4)}" r="0.45" fill="${C.cream}"/>`; } return strokeP(d, 0.8, C.cream) + dots; };
function eliFB(st, t) {
  const { x = 540, y = 1500, k = 6, flip = 1 } = st, back = st.view === "back", fear = st.fear || 0, S = (p) => ({ x: x + flip * k * p[0], y: y + k * p[1] });
  const br = Math.sin(t * (2.2 + 3 * fear)) * 0.45 * (st.breathe ?? 1), hunch = st.hunch || 0, ph = st.step, climb = st.gait === "climb", cyc = ph == null ? 0 : Math.sin(ph), tipv = (st.tip || 0) * 3.4;
  const rise = climb ? 16 : st.gait === "run" ? 10 : 5, by = (ph == null ? 0 : -Math.abs(Math.cos(ph)) * (climb ? 2.5 : 1.5)) - tipv;
  const shY = -E.sh - hunch * 3.2 - br + by, tilt = st.tilt || 0, hc = [st.headX || 0, -124.5 - br * 0.6 + by - hunch * 0.8];
  const leg = (sx, lift) => { const hp = [sx * 6, -E.hip + by], an = [sx * 6.6, -5 - lift - tipv], kn = [sx * (6.3 + lift * 0.1), Math.min(hp[1] + 6, an[1] - 29)], d = "M" + [hp, kn, an].map(pp).join(" L");
    return lim([hp, kn, an], 8.8, C.pj, 0.45) + strokeP(d, 8.8, "url(#hb-pj)") + `<g transform="translate(${pp(an)})">` +
      (back ? `<path d="M-4.4,-3 L4.4,-3 L4.6,${f(3 + tipv)} Q0,${f(5.4 + tipv)} -4.6,${f(3 + tipv)} Z" fill="${C.sock}" ${SK}/><path d="M-3.2,${f(2.4 + tipv)} Q0,${f(0.4 + tipv)} 3.2,${f(2.4 + tipv)} Q0,${f(5.2 + tipv)} -3.2,${f(2.4 + tipv)} Z" fill="${C.sockS}"/>`
        : `<path d="M-4.4,-3 L4.4,-3 L5.6,${f(2.6 + tipv)} Q5.4,${f(5.2 + tipv)} 0,${f(5.2 + tipv)} Q-5.4,${f(5.2 + tipv)} -5.6,${f(2.6 + tipv)} Z" fill="${C.sock}" ${SK}/><path d="M-4.2,${f(3.2 + tipv)} Q0,${f(1.6 + tipv)} 4.2,${f(3.2 + tipv)}" stroke="${C.sockS}" stroke-width="0.6" fill="none"/>`) +
      `<path d="M-4.6,-3.3 h9.2 v2.2 h-9.2 Z" fill="${C.sockR}" ${SK}/></g>`; };
  const liftL = ph == null ? 0 : Math.max(0, cyc) * rise, liftR = ph == null ? 0 : Math.max(0, -cyc) * rise, hemY = by;
  const sw8 = `M-13.6,${f(shY - 1)} Q-8,${f(shY - 5.4)} -4.6,${f(shY - 4.6)} L4.6,${f(shY - 4.6)} Q8,${f(shY - 5.4)} 13.6,${f(shY - 1)} Q17.6,${f(shY + 12)} 17,${f(-73 + hemY)} L18.2,${f(-55 + hemY)} Q9,${f(-51 + hemY)} 0,${f(-51.6 + hemY)} Q-9,${f(-51 + hemY)} -18.2,${f(-55 + hemY)} L-17,${f(-73 + hemY)} Q-17.6,${f(shY + 12)} -13.6,${f(shY - 1)} Z`;
  let body = (liftL > liftR ? leg(1, liftR) + leg(-1, liftL) : leg(-1, liftL) + leg(1, liftR));
  body += `<path d="${sw8}" fill="${C.rust}" ${SK}/><path d="${sw8}" fill="url(#hb-knit)"/><path d="M8,${f(shY - 5)} Q13.6,${f(shY - 3)} 13.6,${f(shY - 1)} Q17.6,${f(shY + 12)} 17,${f(-73 + hemY)} L18.2,${f(-55 + hemY)} Q13,${f(-52.4 + hemY)} 9.6,${f(-52 + hemY)} Q12,${f(-80 + hemY)} 8,${f(shY - 5)} Z" fill="${C.rustS}" opacity="0.45"/>`;
  body += `<path d="M-18.2,${f(-55 + hemY)} Q-9,${f(-51 + hemY)} 0,${f(-51.6 + hemY)} Q9,${f(-51 + hemY)} 18.2,${f(-55 + hemY)} L17.8,${f(-59.4 + hemY)} Q9,${f(-55.6 + hemY)} 0,${f(-56.2 + hemY)} Q-9,${f(-55.6 + hemY)} -17.8,${f(-59.4 + hemY)} Z" fill="${C.rustS}" ${SK}/>` + sweaterBand(-16.4, 16.4, shY + 19);
  body += attachedNeck({ base: { x: 0, y: shY - 3 }, head: { x: hc[0], y: hc[1] }, rot: tilt, jaw: 11, wTop: 3.4, wBot: 4.4, skin: C.skin, skinS: C.skinS, lw: 0.35 });
  body += back ? `<path d="M-5.4,${f(shY - 5.8)} Q0,${f(shY - 3.6)} 5.4,${f(shY - 5.8)} L5.6,${f(shY - 3.2)} Q0,${f(shY - 0.8)} -5.6,${f(shY - 3.2)} Z" fill="${C.rustS}" ${SK}/>` : `<path d="M-5.6,${f(shY - 4.6)} Q0,${f(shY + 1.8)} 5.6,${f(shY - 4.6)} L4.3,${f(shY - 6.2)} Q0,${f(shY - 1.2)} -4.3,${f(shY - 6.2)} Z" fill="${C.rustS}" ${SK}/>`;
  const shL = [-E.shW, shY + 2.6], shR = [E.shW, shY + 2.6];
  let wL = [-17.5, -73 + by], wR = [17.5, -73 + by], pL = st.handL || "open", pR = st.handR || "open";
  if (st.arms === "freeze") { wL = [-20.5, -76 + by]; wR = [20.5, -76 + by]; pL = st.handL || "grip"; pR = st.handR || "grip"; }
  if (st.hold === "jug" || st.arms === "hug") { wL = [-8.5, -72 + by]; wR = [9, -67 + by]; pL = st.handL || "palm"; pR = st.handR || "palm"; }
  if (st.reachTo) { const tl = [(st.reachTo.x - x) / (flip * k), (st.reachTo.y - y) / k], left = tl[0] < 0, sh = left ? shL : shR, d = [tl[0] - sh[0], tl[1] - sh[1]], L = Math.hypot(d[0], d[1]) || 1, w = [tl[0] - d[0] / L * 8.5, tl[1] - d[1] / L * 8.5]; if (left) { wL = w; pL = st.handL || "point"; } else { wR = w; pR = st.handR || "point"; } }
  if (st.wL) wL = st.wL; if (st.wR) wR = st.wR;
  const elbow = (sh, w, side) => { const a = ik2(sh, w, E.up, E.fo, 1), b = ik2(sh, w, E.up, E.fo, -1); return (a.j[1] + side * a.j[0] * 0.6 >= b.j[1] + side * b.j[0] * 0.6) ? a : b; };
  const arm = (sh, w, side, pose) => { const e = elbow(sh, w, side); return armS(S(sh), S(e.j), S(e.b), { scale: 7.2 * k / 176, sleeve: C.rust, skin: C.skin, pose, mirror: ((side * flip > 0) !== (w[1] < sh[1] - 2)) }); };
  const G = `transform="translate(${f(x)},${f(y)}) scale(${f(flip * k)},${f(k)})"`, hs = S(hc);
  const headSvg = `<g transform="translate(${f(hs.x)},${f(hs.y)}) rotate(${f(flip * tilt)}) scale(${f(flip * k)},${f(k)})">${back ? eliHeadBack(st, t) : eliHeadFront(st, t)}</g>`;
  let prop = "";
  if (st.hold === "jug") prop = jug({ x: S([0.5, -58 + by]).x, y: S([0.5, -58 + by]).y, k, rot: flip * 5, cork: st.cork ?? 0 }).svg;
  const svg = (st.shadow === 0 ? "" : shadowE(x, y + 2, 26 * k)) + `<g ${G}>${body}</g>` + headSvg + prop + arm(shL, wL, -1, pL) + arm(shR, wR, 1, pR);
  return { svg, head: hs, top: S([hc[0], hc[1] - 21]), nape: S([hc[0], hc[1] + 12]), shL: S(shL), shR: S(shR), handL: S(wL), handR: S(wR), handN: S(wR), handF: S(wL), mouth: S([hc[0], hc[1] + 7]), k };
}

// ---- side rigs (Eli and Grandpa share the skeleton)
function sideRig(sp, st, t) {
  const { x = 540, y = 1500, k = 6, flip = 1 } = st, S = (p) => ({ x: x + flip * k * p[0], y: y + k * p[1] });
  const g = sp.gait(st, t), fear = st.fear || 0, br = Math.sin(t * (sp.breath + 3 * fear)) * 0.45 * (st.breathe ?? 1), hunch = st.hunch || 0;
  const hip = st.hip ?? g.hip, lean = st.lean ?? g.lean, T = (p) => add(hip, rot2(p, lean));
  const sh = T([sp.shX, -sp.torso + 4.5 - hunch * 2.5 - br]), nk = T([sp.neckX, -sp.torso - br]), tilt = (st.tilt || 0) + lean * 0.3, hc = add(nk, rot2([sp.headDX, -sp.headDY + hunch * 1.2], tilt));
  const fA = st.fA ?? g.fA, fB = st.fB ?? g.fB;
  const legSvg = (ft, rot, far) => { const r = ik2(hip, [ft[0], ft[1]], sp.thigh, sp.shin, -1), p = [hip, r.j, r.b], d = "M" + p.map(pp).join(" L");
    return lim(p, sp.legW, far ? sp.legS : sp.leg, 0.45) + (sp.legPat ? strokeP(d, sp.legW, `url(#${sp.legPat})`) : "") + `<g transform="translate(${pp(p[2])}) rotate(${f(rot || 0)})">${sp.foot(far)}</g>`; };
  const wN = st.wN ?? add(sh, g.wN), wF = st.wF ?? add(sh, g.wF);
  const el = (w) => { const a = ik2(sh, w, sp.up, sp.fo, 1), b = ik2(sh, w, sp.up, sp.fo, -1); return (a.j[1] - a.j[0] * 0.5 >= b.j[1] - b.j[0] * 0.5) ? a : b; };
  const arm = (w, pose, far, bar) => { const e = el(w); return armS(S(sh), S(e.j), S(e.b), { scale: sp.palm * k / 176, sleeve: far ? sp.sleeveS : sp.sleeve, skin: far ? sp.skinS : sp.skin, pose, bar, mirror: flip < 0, plaid: sp.plaid ? { x, y, k } : null }); };
  const G = `transform="translate(${f(x)},${f(y)}) scale(${f(flip * k)},${f(k)})"`, hs = S(hc);
  const headSvg = `<g transform="translate(${f(hs.x)},${f(hs.y)}) rotate(${f(flip * tilt)}) scale(${f(flip * k)},${f(k)})">${sp.head(st, t)}</g>`;
  const neck = attachedNeck({ base: { x: nk[0], y: nk[1] + 2 }, head: { x: hc[0], y: hc[1] }, rot: tilt, jaw: sp.jaw, wTop: sp.neckW[0], wBot: sp.neckW[1], skin: sp.skin, skinS: sp.skinS, lw: 0.35 });
  const torso = `<g transform="translate(${pp(hip)}) rotate(${f(lean)})">${sp.torsoSvg(st, t, br)}</g>`;
  const svg = (st.shadow === 0 ? "" : shadowE(x, y + 2, sp.torso * 0.5 * k)) + (st.noFar ? "" : arm(wF, st.handF || "open", true)) + `<g ${G}>${legSvg(fB, g.rB, true)}${legSvg(fA, g.rA, false)}${neck}${torso}</g>` + (st.prop || "") + headSvg + arm(wN, st.handN || "open", false, st.barN);
  const hp = (lx, ly) => S(add(hc, rot2([lx, ly], tilt)));
  return { svg, head: hs, top: hp(0, -sp.headTop), nape: hp(-sp.napeX, sp.jaw - 1), sh: S(sh), handN: S(wN), handF: S(wF), mouth: hp(sp.mouthX, 7.4), hip: S(hip), k };
}
const sockSide = () => `<path d="M-3.4,-4.4 L3.2,-4.4 L3.6,0.4 Q10.6,1 11,4 Q11,5.2 9.4,5.2 L-3,5.2 Q-4.8,5.2 -4.5,3 Z" fill="${C.sock}" ${SK}/><path d="M6.6,1.6 Q10.4,2.2 10.8,4.6 Q8,5.4 6,5 Z" fill="${C.sockS}"/><path d="M-3.6,-4.6 h7 v2.2 h-7 Z" fill="${C.sockR}" ${SK}/>`;
function gaitEli(st) {
  const ph = st.step, g = st.gait || (ph == null ? "stand" : "walk"), L = E.up + E.fo - 5;
  if (ph == null || g === "stand") return { hip: [0, -58.5], fA: [3.6, -5.2], fB: [-3.6, -5.2], rA: 0, rB: 0, lean: 0, wN: [1.5, L], wF: [3, L] };
  const foot = (p) => { const u = ((p / TAU) % 1 + 1) % 1, v = u < 0.5 ? u * 2 : (u - 0.5) * 2, sw = u >= 0.5, e = ease(v);
    if (g === "climb") return sw ? [lerp(-13, 13, e), lerp(10, -10, e) - 5.2 - Math.sin(v * Math.PI) * 9, Math.sin(v * Math.PI) * 22] : [lerp(13, -13, v), lerp(-10, 10, v) - 5.2, 0];
    const A = g === "run" ? 17 : 9, Lf = g === "run" ? 15 : 4.5; return sw ? [lerp(-A, A, e), -5.2 - Math.sin(v * Math.PI) * Lf, Math.sin(v * Math.PI) * (g === "run" ? 35 : 14)] : [lerp(A, -A, v), -5.2, 0]; };
  const a = foot(ph), b = foot(ph + Math.PI), bob = Math.abs(Math.sin(ph)), sw = Math.cos(ph), run = g === "run";
  return { hip: g === "climb" ? [2, -49 - bob * 2] : run ? [0, -54 - bob * 3] : [0, -57.5 - bob * 1.2], fA: a, fB: b, rA: a[2], rB: b[2], lean: g === "climb" ? 12 : run ? 17 : 3,
    wN: run ? [-sw * 11 + 9, 15 - Math.abs(sw) * 3] : [-sw * 9 + 2, L - 1], wF: run ? [sw * 11 + 9, 15 - Math.abs(sw) * 3] : [sw * 9 + 2, L - 1] };
}
const ELI_SIDE = { torso: 46, shX: 0.4, neckX: 1.2, headDX: 1.2, headDY: 17.2, thigh: 27.6, shin: 27.6, legW: 8.6, up: E.up, fo: E.fo, palm: 7.2, sleeve: C.rust, sleeveS: C.rustS, skin: C.skin, skinS: C.skinS, leg: C.pj, legS: C.pjS, legPat: "hb-pj",
  foot: sockSide, head: eliHeadSide, jaw: 11, neckW: [3.2, 4.2], gait: gaitEli, breath: 2.2, headTop: 21, napeX: 6.5, mouthX: 11,
  torsoSvg: () => `<path d="M-7,-3 L7,-3 L7.6,6 L-7.6,6 Z" fill="${C.pj}" ${SK}/><path d="M-9.6,3 C-11.6,-18 -10.6,-36 -6.6,-45 Q-2,-49.4 3,-48.8 Q8,-47.4 9,-40 C11.6,-22 11.2,-8 10.6,3 Q0,7 -9.6,3 Z" fill="${C.rust}" ${SK}/><path d="M-9.6,3 C-11.6,-18 -10.6,-36 -6.6,-45 Q-2,-49.4 3,-48.8 Q8,-47.4 9,-40 C11.6,-22 11.2,-8 10.6,3 Q0,7 -9.6,3 Z" fill="url(#hb-knit)"/><path d="M-9.6,3 C-11.6,-18 -10.6,-36 -6.6,-45 Q-5,-30 -5.6,4.6 Z" fill="${C.rustS}" opacity="0.45"/><path d="M-9.9,-1.4 Q0,2.8 10.8,-1.4 L10.6,3 Q0,7 -9.6,3 Z" fill="${C.rustS}" ${SK}/>` + sweaterBand(-10.2, 10, -30) + `<path d="M-3.4,-47.6 Q1.4,-45 5.8,-48 L6.2,-45.6 Q1.4,-42.8 -3.6,-45 Z" fill="${C.rustS}" ${SK}/>` };
export function eli(st = {}, t = 0) {
  if (st.view !== "side") return eliFB(st, t);
  let prop = "", d = {};
  if (st.hold === "jug") { const k = st.k ?? 6, fl = st.flip ?? 1, bx = (st.x ?? 540) + fl * k * 11, byy = (st.y ?? 1500) - k * 62; prop = jug({ x: bx, y: byy, k, rot: fl * 8, cork: st.cork ?? 0 }).svg; d = { wN: [16, -74], wF: [20, -80], handN: "palm", noFar: 1 }; }
  if (st.hold === "uncork") { const k = st.k ?? 6, fl = st.flip ?? 1, x0 = st.x ?? 540, y0 = st.y ?? 1500, c = clamp(st.cork ?? 0), w = [lerp(9.5, 20, c), lerp(-93, -100, c)];
    prop = jug({ x: x0 + fl * k * 10, y: y0 - k * 57, k, rot: fl * 6, cork: c > 0.12 ? 1 : 0 }).svg + (c > 0.12 ? cork(x0 + fl * k * (w[0] + 3), y0 + k * (w[1] - 3), k, fl * (20 + 30 * c)) : "");
    d = { wN: [12, -72], wF: w, handN: "palm", handF: "grip" }; }
  return sideRig(ELI_SIDE, { ...d, ...st, prop: (st.prop || "") + prop }, t);
}

// ================================================================ GRANDPA (~75): big old logger, white stubble, red plaid flannel, suspenders (side view)
function gpHeadSide(o, t) {
  const talk = o.talk || 0, sleep = o.sleep || 0, open = (o.open ?? 1) * (1 - (o.blink || 0)) * (1 - sleep), snore = sleep ? 0.5 + 0.5 * Math.sin(t * 1.4 - 1) : 0, mo = Math.max(talk, snore * 0.8);
  let s = `<path d="M-10,-3 C-10.6,-11 -4,-13.6 2,-13 C7,-12.6 10.2,-9.6 10.6,-5.6 L10.2,-3.2 C11.6,-2.4 14.8,0.8 15.2,2.9 C15.4,4.3 13.2,4.5 11.7,4.2 L11.9,6.2 L11.1,7.4 L${f(11.5)},${f(8.8 + mo * 1.2)} C11.5,${f(11.8 + mo * 1.5)} 8.6,${f(13.4 + mo * 1.5)} 5.5,${f(13.2 + mo * 1.5)} C1,13 -3,11.6 -5.6,8 C-8.6,5.6 -9.8,1 -10,-3 Z" fill="${C.gSkin}" ${SK}/>`;
  s += `<path d="M-4.4,8.8 C0,12.6 5,${f(13.1 + mo * 1.5)} 8.5,${f(12.8 + mo * 1.5)} C10.9,${f(12.4 + mo * 1.5)} 11.5,${f(10.6 + mo * 1.3)} 11.4,${f(9 + mo * 1.2)} L11.1,7.6 C9,8.8 5,8.6 2,6 C0,7.2 -2,8.2 -4.4,8.8 Z" fill="${C.gHair}" opacity="0.7"/>` + Array.from({ length: 14 }, (_, i) => `<circle cx="${f(-2 + hash(i * 3.1) * 12)}" cy="${f(7.6 + hash(i * 5.7) * 4.6)}" r="0.22" fill="${C.gHairS}"/>`).join("");
  s += `<ellipse cx="8.4" cy="4.2" rx="2.6" ry="1.6" fill="#e8846e" opacity="0.35"/><ellipse cx="13.6" cy="2.6" rx="1.7" ry="1.4" fill="#e8846e" opacity="0.4"/>`;
  s += mo > 0.1 ? `<path d="M8.8,7.6 Q10.4,7.2 11.3,7.5 Q11.4,${f(8.6 + mo * 2.2)} 9.6,${f(8.8 + mo * 2.4)} Q8.4,8.6 8.8,7.6 Z" fill="#7a3038"/>` : `<path d="M8.6,7.8 Q10,8 11.2,7.5" stroke="#9a5a4a" stroke-width="0.7" fill="none" stroke-linecap="round"/>`;
  s += open < 0.25 ? `<path d="M6,-1.4 Q7.6,-0.2 9.3,-1.4" stroke="${INK}" stroke-width="0.6" fill="none" stroke-linecap="round"/>` : `<ellipse cx="7.7" cy="-1.5" rx="1.6" ry="${f(1.5 * open)}" fill="#fdf9f2"/><circle cx="${f(8.1 + (o.look ?? 0.3) * 0.5)}" cy="-1.4" r="1.05" fill="#3a3a5a"/><circle cx="${f(8.5 + (o.look ?? 0.3) * 0.5)}" cy="-1.8" r="0.35" fill="#fff"/><path d="M5.9,-2 Q7.7,-3.6 9.5,-2" stroke="${INK}" stroke-width="0.55" fill="none" stroke-linecap="round"/>`;
  s += `<path d="M4.4,-1 l-1.6,-0.6 M4.5,-0.2 l-1.7,0.3" stroke="${C.gSkinS}" stroke-width="0.4" stroke-linecap="round"/><path d="M4.6,-4.4 Q7.6,-7 11,-4.6 Q8,-5 4.6,-3.2 Z" fill="${C.gHair}" ${SK}/>`;
  s += `<path d="M-10.4,-4 C-11.6,2 -9,7.4 -5.4,8.4 C-6.4,4 -5.8,0.4 -4.2,-2.4 C-5.6,-6.6 -1,-10.6 3,-11.4 C-2,-14.6 -9.6,-12 -10.4,-4 Z" fill="${C.gHair}" ${SK}/><path d="M-8.6,-2 Q-8.4,3 -6.4,6 M-6.4,-7 Q-4,-10 -0.6,-11" stroke="${C.gHairS}" stroke-width="0.5" fill="none" stroke-linecap="round"/>`;
  s += `<ellipse cx="-2.6" cy="0.6" rx="2.6" ry="3.8" fill="${C.gSkin}" ${SK}/><path d="M-2.2,-1.2 q-1.6,1.8 -0.2,3.6" stroke="${C.gSkinS}" stroke-width="0.5" fill="none"/>`;
  return s;
}
const bootSide = () => `<path d="M-5.4,-9 L5.4,-9 L5.8,0 Q14.6,1.2 15.4,5 L15.4,7 L-5.6,7 Q-6.8,7 -6.4,4 Z" fill="${C.boot}" ${SK}/><path d="M-6,5.4 H15.4 V7 H-5.6 Q-6.6,7 -6,5.4 Z" fill="#3e2a22"/><path d="M5,-6 l2.6,0.8 M5.2,-3 l2.8,0.8" stroke="#d9c7a0" stroke-width="0.5" stroke-linecap="round"/>`;
const GP_TORSO = `M-13,3 C-16.6,-28 -13,-52 -9.6,-59 Q-4,-65.6 3,-64.6 Q9.6,-63 11.6,-54 C17.6,-32 16.4,-10 15,3 Q0,8 -13,3 Z`;
const GP = { torso: 61, shX: 0.5, neckX: 2, headDX: 1.6, headDY: 16, thigh: 43, shin: 43, legW: 12.6, up: 31, fo: 27, palm: 10.2, sleeve: C.flan, sleeveS: C.flanS, plaid: true, skin: C.gSkin, skinS: C.gSkinS, leg: C.trou, legS: C.trouS,
  foot: bootSide, head: gpHeadSide, jaw: 11.6, neckW: [4.8, 6.2], breath: 1.5, headTop: 14, napeX: 8, mouthX: 11,
  gait: () => ({ hip: [0, -91], fA: [5, -7], fB: [-4, -7], rA: 0, rB: 0, lean: 0, wN: [3, 53], wF: [5, 53] }),
  torsoSvg: (st, t, br) => `<path d="M-9,-4 L10,-4 L11,8 L-10,8 Z" fill="${C.trou}" ${SK}/><path d="${GP_TORSO}" fill="${C.flan}" ${SK}/><path d="${GP_TORSO}" fill="url(#hb-plaid)"/><path d="M-13,3 C-16.6,-28 -13,-52 -9.6,-59 Q-7,-30 -8,5 Z" fill="${C.flanS}" opacity="0.4"/>` +
    `<path d="M2.6,-64 C9.6,-50 12.6,-24 9.6,4.6" stroke="${INK}" stroke-width="4" fill="none"/><path d="M2.6,-64 C9.6,-50 12.6,-24 9.6,4.6" stroke="${C.susp}" stroke-width="3.3" fill="none"/><rect x="9.4" y="-22" width="3.6" height="2.8" rx="0.5" fill="#c9a24a" ${SK}/>` +
    `<path d="M-13.2,-0.6 Q0,4.4 15.2,-0.6 L15,3 Q0,8 -13,3 Z" fill="#4a3324" ${SK}/><path d="M-2.4,-63 Q3,-60 8.4,-63.6 L9,-60.4 Q3,-57 -2.8,-60 Z" fill="${C.flanS}" ${SK}/>` + [-50, -38, -26, -14].map((yy) => `<circle cx="${f(14.2 + (yy + 50) * 0.02)}" cy="${yy}" r="0.8" fill="#f0e2c4" ${SK}/>`).join("") };
export function grandpa(st = {}, t = 0) {
  const pose = st.pose || "stand", b = clamp(st.bend ?? (pose === "bend" ? 1 : 0));
  let d = {};
  if (pose === "sit") d = { hip: [0, -47], lean: -9, fA: [41, -7], fB: [35, -7], wN: [28, -58], wF: [25, -62] };
  else if (b > 0) d = { hip: [lerp(0, -10, b), lerp(-91, -74, b)], lean: lerp(0, 62, b), fA: [8, -7], fB: [-6, -7], wN: [lerp(8, 46, b), lerp(-50, -50, b)], wF: [lerp(4, 40, b), lerp(-50, -34, b)] };
  return sideRig(GP, { ...d, ...st }, t);
}

// ================================================================ THE HIDEBEHIND: only ever pieces, peeking from behind something
// the face: draw it BEHIND its cover.
// ragged fur: a jagged outline of tufts that point away from c and droop a little
const furPath = (pts, c, l0, l1, seed, sway = 0, droop = 0.45, close = " Z") => { let d = `M${pp(pts[0])}`;
  for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], o = [m[0] - c[0], m[1] - c[1]], ol = Math.hypot(o[0], o[1]) || 1, L = l0 + l1 * hash(seed + i * 2.7), tip = [m[0] + o[0] / ol * L + sway * (0.4 + hash(seed + i)) * L / 5, m[1] + o[1] / ol * L + L * droop];
    d += ` Q${f(a[0] + o[0] / ol * L * 0.5)},${f(a[1] + o[1] / ol * L * 0.5 + L * 0.12)} ${pp(tip)} L${pp(b)}`; }
  return d + close; };
const HB_MANE = [[-8.6, 15], [-9.8, 9], [-10.4, 3], [-10.6, -3], [-10.4, -9], [-9.4, -14.5], [-7, -18.8], [-3.4, -21.6], [0.6, -22.6], [4.6, -21.6], [8, -18.6], [10, -14], [10.8, -8.5], [10.8, -2.5], [10.2, 3.5], [9.2, 9.5], [8, 15]];
const HB_RUFF = [[-5, 16], [-8.5, 22], [-11, 28], [-12.6, 34], [-13.4, 40], [-8, 42.5], [-2.6, 43.4], [2.8, 43.4], [8, 42.5], [13, 40], [12, 34], [10.4, 28], [8, 22], [5, 16]];
const HB_FRINGE = [[-9.6, -11.6], [-7.4, -13.4], [-4.6, -13], [-1.6, -14.2], [1.4, -13.2], [4.4, -14], [7.2, -13], [9.8, -11.8]];
// a thing of the pine woods: a narrow long face of grey-brown bark (grooves, a little moss and lichen), ragged dark-brown fur, short to
// mid; ONE big pale eye (a second one only hinted in the shadowed half). body 1 = the shaggy ruff of its shoulders below the face
export function hbFace(st = {}, t = 0) {
  const { x = 540, y = 960, k = 8, side = 1, blink = 0, hiss = 0, fade = null, hairLen: hl = 1, body = 1 } = st, retreat = clamp(st.retreat || 0), lk = st.look || [0, 0], pk = clamp(st.peek ?? 1) * (1 - retreat), tilt = (st.tilt ?? 9) * pk, gl = (st.glow ?? 1) * (1 - retreat);
  const dx = lerp(-12.5, 5.6, ease(pk)) - retreat * 10, sway = Math.sin(t * 1.1) * 0.5, id = `hbf${UID++}`, ex = 3.1, ey = -2.2, FS = `fill="${C.hbHair}" stroke="${INK}" stroke-width="0.3" stroke-linejoin="round"`;
  const hi = (L) => L.map(([a, b, c, d]) => strokeP(`M${a},${b} Q${f((a + c) / 2 + 0.8)},${f((b + d) / 2)} ${c},${d}`, 0.45, C.hbHairHi, 'opacity="0.75"')).join("");
  let hair = `<path d="M-2.8,21 L-4.2,33 L4,33 L2.8,21 Z" fill="${C.hbS}" ${SK}/>`;
  if (body) hair += `<path d="${furPath(HB_RUFF, [0, 26], 2 * hl, 3.4 * hl, 31, sway)}" ${FS}/>` + hi([[-7, 27, -8.4, 33], [-1, 30, -1.6, 38], [5, 27, 6.4, 34], [9, 33, 10, 38]]);
  hair += `<path d="${furPath(HB_MANE, [0, -7], 2.4 * hl, 3.8 * hl, 1, sway)}" ${FS}/>` + hi([[-9.6, -6, -11.4, 1], [9.8, -9, 12, -3], [9.6, 2, 11, 9], [-9, 6, -10.4, 12]]);
  const hairF = `<path d="${furPath(HB_FRINGE, [0, -40], 1.4 * hl, 2.6 * hl, 17, sway, 0.2, " L9.4,-18.4 Q0,-24.4 -9.4,-18.4 Z")}" fill="${C.hbHair}"/>` + hi([[-6, -19, -7.2, -13.8], [-1.6, -21, -2.2, -15], [3.4, -20.6, 3.6, -14.8], [7.4, -17.6, 8.2, -13.2]]);
  const faceD = `M-7.6,-12 C-7.8,-19.6 7.8,-19.6 7.6,-12 C8.3,-3 7.3,7 5.2,15 C3.9,20.6 1.9,24 0,24 C-1.9,24 -3.9,20.6 -5.2,15 C-7.2,7 -8,-3 -7.6,-12 Z`;
  const eyeD = `M-1.1,${f(ey + 0.9)} Q${f(ex - 0.4)},${f(ey - 5.6)} 7.4,${f(ey - 0.9)} Q${f(ex + 0.6)},${f(ey + 4.6)} -1.1,${f(ey + 0.9)} Z`;
  const ix = ex + clamp((lk[0] + 1) / 2) * 3 - 1.5, iy = ey - 0.3 + (clamp((lk[1] + 1) / 2) * 2 - 1), lidY = lerp(ey - 5.7, ey + 3.8, clamp(blink));
  let face = `<path d="${faceD}" fill="${C.hb}" ${SK}/><clipPath id="${id}f"><path d="${faceD}"/></clipPath><g clip-path="url(#${id}f)"><rect x="-9" y="-21" width="6.4" height="46" fill="${C.hbS}" opacity="0.75"/><rect x="-2.6" y="-21" width="2.6" height="46" fill="${C.hbS}" opacity="0.35"/><path d="M-9,15 Q0,21 9,14 V26 H-9 Z" fill="${C.hbS}" opacity="0.4"/>`;
  for (let i = 0; i < 7; i++) { const gx = -6.6 + i * 2.15 + jit(i * 3.1, 0.5); let yy = -19 + 3 * hash(i * 1.3), q = 0;
    while (yy < 22 && q++ < 8) { const y1 = Math.min(23.5, yy + 4 + 7 * hash(i * 5.1 + q)); face += `<path d="M${f(gx)},${f(yy)} Q${f(gx + jit(i + q * 1.9, 0.8))},${f((yy + y1) / 2)} ${f(gx + jit(i * 2 + q, 0.4))},${f(y1)}" stroke="${C.hbLine}" stroke-width="${f(0.28 + 0.24 * hash(i + q * 3))}" fill="none" stroke-linecap="round" opacity="0.75"/>`; yy = y1 + 1 + 2 * hash(i * 7 + q); } }
  face += `<path d="M-5.2,-8.6 l1.7,0.5 M3.8,9.6 l1.5,-0.4 M-3.8,14.2 l1.5,0.4 M1.4,18 l1.2,-0.3" stroke="${C.hbLine}" stroke-width="0.3" stroke-linecap="round" opacity="0.7"/>`;
  const moss = (mx, my, sd, m = 5) => Array.from({ length: m }, (_, i) => `<circle cx="${f(mx + jit(sd + i * 1.7, 1.5))}" cy="${f(my + jit(sd + i * 2.9, 1))}" r="${f(0.5 + 0.6 * hash(sd + i))}" fill="${i % 2 ? C.hbMoss : C.hbMossHi}" opacity="0.9"/>`).join("") + `<circle cx="${f(mx + 1.2)}" cy="${f(my - 0.6)}" r="0.32" fill="${C.hbLichen}"/><circle cx="${f(mx - 0.9)}" cy="${f(my + 0.7)}" r="0.26" fill="${C.hbLichen}"/>`;
  face += moss(-4.8, -8.6, 3) + moss(4.6, 10.6, 9) + moss(-3, 18, 15, 3);
  face += `<ellipse cx="-4.5" cy="${f(ey + 0.5)}" rx="2.2" ry="1.25" fill="#2e2623" opacity="0.75"/><ellipse cx="-4.2" cy="${f(ey + 0.5)}" rx="1" ry="${f(0.6 * (1 - clamp(blink)))}" fill="#d5dfc8" opacity="0.5"/>`;
  face += `</g><path d="M7.6,-12 C8.3,-3 7.3,7 5.2,15" stroke="${C.hbHi}" stroke-width="0.8" fill="none" stroke-linecap="round" opacity="0.9"/>`;
  face += `<ellipse cx="${ex}" cy="${ey}" rx="5.7" ry="5.2" fill="#3a302c" opacity="0.5"/><clipPath id="${id}"><path d="${eyeD}"/></clipPath><path d="${eyeD}" fill="${C.hbEye}"/><g clip-path="url(#${id})"><circle cx="${f(ix)}" cy="${f(iy)}" r="2.9" fill="${C.hbIris}" stroke="${C.hbRing}" stroke-width="0.55"/><circle cx="${f(ix)}" cy="${f(iy)}" r="1.75" fill="#e6f0de"/><ellipse cx="${f(ix)}" cy="${f(iy)}" rx="0.9" ry="1.5" fill="#1d1b3a"/><circle cx="${f(ix + 1)}" cy="${f(iy - 1.15)}" r="0.72" fill="#fff"/><circle cx="${f(ix - 0.95)}" cy="${f(iy + 1)}" r="0.3" fill="#fff" opacity="0.85"/><path d="M-1.1,${f(ey + 0.9)} Q${f(ex + 0.6)},${f(ey + 4.6)} 7.4,${f(ey - 0.9)}" stroke="#dfeaff" stroke-width="0.6" fill="none" opacity="0.85"/><rect x="-3" y="${f(ey - 9)}" width="13" height="${f(lidY - ey + 9)}" fill="${C.hbS}"/><path d="M-3,${f(lidY)} h13" stroke="${INK}" stroke-width="0.35"/></g>`;
  face += `<path d="M-1.1,${f(ey + 0.9)} Q${f(ex - 0.4)},${f(ey - 5.6)} 7.4,${f(ey - 0.9)}" stroke="${C.hbHair}" stroke-width="0.75" fill="none" stroke-linecap="round"/><path d="M-1.1,${f(ey + 0.9)} Q${f(ex + 0.6)},${f(ey + 4.6)} 7.4,${f(ey - 0.9)}" stroke="${INK}" stroke-width="0.3" fill="none"/>`;
  face += `<path d="M0.3,2.4 Q-0.9,7.4 0,10.8 Q0.9,11.6 1.9,10.8" stroke="${C.hbLine}" stroke-width="0.45" fill="none" stroke-linecap="round"/>`;
  face += hiss > 0.05 ? `<path d="M-2.4,16.1 Q0.6,${f(15.3 - hiss * 0.6)} 3.8,15.7 Q0.8,${f(16.5 + hiss * 3.6)} -2.4,16.1 Z" fill="#2a1d1c" ${SK}/>` : `<path d="M-2.2,16.1 Q0.6,15.5 3.6,15.8" stroke="${C.hbLine}" stroke-width="0.5" fill="none" stroke-linecap="round"/>`;
  const X = x + side * dx * k, tf = `translate(${f(X)},${f(y)}) scale(${f(side * k)},${f(k)}) rotate(${f(tilt)} 0 24)`, ep = add(rot2([ex, ey - 24], tilt), [0, 24]), eye = { x: X + side * k * ep[0], y: y + k * ep[1] };
  let svg = `<g transform="${tf}" opacity="${op((1 - retreat * 0.92) * clamp(pk * 6))}">${hair}${face}${hairF}</g>`;
  if (fade) { const lo = Math.min(fade.x0, fade.x1), hi2 = Math.max(fade.x0, fade.x1), rev = fade.x0 > fade.x1; svg = `<defs><linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="${f(lo)}" y1="0" x2="${f(hi2)}" y2="0"><stop offset="0" stop-color="${rev ? "#fff" : "#000"}"/><stop offset="1" stop-color="${rev ? "#000" : "#fff"}"/></linearGradient><mask id="${id}m" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="url(#${id}g)"/></mask></defs><g mask="url(#${id}m)">${svg}</g>`; }
  return { svg, eye, glow: gl > 0.02 ? glow(eye.x, eye.y, 13 * k, "eye", gl * clamp((pk - 0.42) * 3.5) * (1 - clamp(blink)) * 0.55) : "" };
}
const HBL = [19, 21.5, 18], HBY = [-2.7, 0, 2.7];
// the arm: a long thin forearm + a hand of 3 long lobes and a thumb, ONE silhouette (ink first, then skin)
export function hbArm(st = {}, t = 0) {
  const { root = { x: 0, y: 960 }, k = 8, bend = 1, wrapAt = null, flipY = 1, shadow = 0.3 } = st, retreat = clamp(st.retreat || 0), id = `hba${UID++}`, showHand = st.hand !== 0;
  const w0 = st.wrist || { x: 540, y: 960 }, wr = { x: lerp(w0.x, root.x, retreat * 0.85), y: lerp(w0.y, root.y, retreat * 0.85) }, rx = wr.x - root.x, ry = wr.y - root.y, rd = Math.hypot(rx, ry) || 1, off = (Math.hypot(w0.x - root.x, w0.y - root.y) || 1) * (st.bendArm ?? 0.22);
  const el = st.elbow ? { x: lerp(st.elbow.x, root.x, retreat * 0.6), y: lerp(st.elbow.y, root.y, retreat * 0.6) } : { x: (root.x + wr.x) / 2 - ry / rd * off, y: (root.y + wr.y) / 2 + rx / rd * off };
  const dx = wr.x - el.x, dy = wr.y - el.y, Lf = Math.hypot(dx, dy) / k, ang = Math.atan2(dy, dx) * 180 / Math.PI;
  const wrapX = st.wrapX ?? null, wrapOn = wrapAt != null || wrapX != null, clipX = st.hideX ?? wrapX, ar = rad(ang), toL = (px, py) => { const ax = (px - wr.x) / k, ay = (py - wr.y) / k; return [ax * Math.cos(ar) + ay * Math.sin(ar), (-ax * Math.sin(ar) + ay * Math.cos(ar)) * flipY]; };
  const cs = Array.isArray(st.curl) ? st.curl : [st.curl ?? 0.3, st.curl ?? 0.3, st.curl ?? 0.3];
  const fing = HBY.map((fy, i) => { const L = HBL[i], c = clamp(cs[i]);
    if (wrapOn) return `M9,${fy} L${f(9 + L * (0.4 + 0.5 * c))},${f(fy + (i - 1) * 0.5)}`;
    const a1 = rad(bend * c * 38 + (i - 1) * 5 * (1 - c)), a2 = rad(bend * c * 112 + (i - 1) * 5 * (1 - c)), m = [9 + L * 0.58 * Math.cos(a1), fy + L * 0.58 * Math.sin(a1)], tp = [m[0] + L * 0.42 * Math.cos(a2), m[1] + L * 0.42 * Math.sin(a2)];
    return `M9,${fy} Q${pp(m)} ${pp(tp)}`; });
  const c0 = clamp(cs[1]), thumb = `M3.4,${f(bend * 3)} Q${f(7.4)},${f(bend * 7.6)} ${f(11.6 - c0 * 1.6)},${f(bend * (8.4 + c0 * 1.6))}`, back = `M0,-2.3 L9,-4.2 Q10.6,0 9,4.2 L0,2.3 Z`, fore = `M${f(-Lf)},-3 L0,-2.3 L0,2.3 L${f(-Lf)},3 Z`;
  const hand = (col, ex) => !showHand ? "" : fing.map((d) => strokeP(d, 2.5 + ex, col)).join("") + strokeP(thumb, 2.5 + ex, col) + `<path d="${back}" fill="${col}" stroke="${col}" stroke-width="${f(ex + 0.6)}" stroke-linejoin="round"/>`;
  const farX = clipX != null ? (dx >= 0 ? clipX - 4000 : clipX + 4000) : 0;
  const clipA = clipX != null ? `<clipPath id="${id}"><polygon points="${[[farX, -4000], [clipX, -4000], [clipX, 6000], [farX, 6000]].map((q) => pp(toL(q[0], q[1]))).join(" ")}"/></clipPath>` : wrapAt != null ? `<clipPath id="${id}"><rect x="-4" y="-40" width="${f(wrapAt / k + 4)}" height="80"/></clipPath>` : "", cl = clipA ? `clip-path="url(#${id})"` : "";
  // the upper arm (screen space), a knobby elbow, then the forearm + hand in the hand's own frame
  const ux = el.x - root.x, uy = el.y - root.y, ul = Math.hypot(ux, uy) || 1, px = -uy / ul, py = ux / ul, h0 = 3.3 * k, h1 = 2.9 * k, q4 = (a, b) => `M${f(root.x + px * h0 * a)},${f(root.y + py * h0 * a)} L${f(el.x + px * h1 * a)},${f(el.y + py * h1 * a)} L${f(el.x + px * h1 * b)},${f(el.y + py * h1 * b)} L${f(root.x + px * h0 * b)},${f(root.y + py * h0 * b)} Z`;
  let s = `<g opacity="${op(1 - retreat * retreat)}"><circle cx="${f(el.x)}" cy="${f(el.y)}" r="${f(3.6 * k)}" fill="${INK}"/><path d="${q4(1, -1)}" fill="${C.hb}" stroke="${INK}" stroke-width="${f(0.55 * k)}" stroke-linejoin="round"/><path d="${q4(1, 0.3)}" fill="${C.hbS}" opacity="0.7"/>`;
  for (let i = 0; i < 4; i++) { const u = 0.14 + 0.2 * i, o2 = jit(i * 4.3, 1.5) * k; s += `<path d="M${f(root.x + ux * u + px * o2)},${f(root.y + uy * u + py * o2)} l${f(ux * 0.1)},${f(uy * 0.1)}" stroke="${C.hbLine}" stroke-width="${f(0.32 * k)}" stroke-linecap="round" opacity="0.7"/>`; }
  s += `<g transform="translate(${f(wr.x)},${f(wr.y)}) rotate(${f(ang)}) scale(${f(k)},${f(k * flipY)})">${clipA}`;
  if (shadow > 0 && showHand) s += `<g ${cl} transform="translate(0.7,1.1)" opacity="${op(shadow)}">${hand(C.night, 0.4)}</g>`;
  s += `<path d="${fore}" fill="${INK}" stroke="${INK}" stroke-width="0.55" stroke-linejoin="round"/><g ${cl}>${hand(INK, 0.55)}</g><path d="${fore}" fill="${C.hb}"/><path d="M${f(-Lf)},0.9 L0,0.6 L0,2.3 L${f(-Lf)},3 Z" fill="${C.hbS}" opacity="0.7"/><g ${cl}>${hand(C.hb, 0)}`;
  if (showHand) s += fing.map((d, i) => `<g transform="translate(0,-0.55)">${strokeP(d, 0.5, C.hbHi, 'opacity="0.8"')}</g>`).join("");
  s += `</g>`;
  for (let i = 0; i < 5; i++) { const a = -Lf * (0.12 + 0.17 * i), yy = jit(i * 3.3, 1.5); s += `<path d="M${f(a)},${f(yy)} q${f(Lf * 0.05)},${f(jit(i, 0.6))} ${f(Lf * 0.1)},0" stroke="${C.hbLine}" stroke-width="0.32" fill="none" stroke-linecap="round" opacity="0.7"/>`; }
  s += `<ellipse cx="${f(-Lf * 0.42)}" cy="-1.5" rx="1.5" ry="0.6" fill="${C.hbMoss}" opacity="0.85"/><circle cx="${f(-Lf * 0.42 + 1)}" cy="-1.3" r="0.3" fill="${C.hbLichen}"/>`;
  if (showHand) s += `<path d="M1.4,-0.8 q2.6,-0.6 5,0 M2,1.2 q2,0.4 4,-0.1" stroke="${C.hbLine}" stroke-width="0.3" fill="none" stroke-linecap="round" opacity="0.6"/>`;
  if (wrapOn && showHand) s += HBY.map((fy) => { const xi = wrapX != null ? ((wrapX - wr.x) / k + fy * flipY * Math.sin(ar)) / (Math.cos(ar) || 1e-6) : wrapAt / k; return `<path d="M${f(xi - 0.25)},${f(fy - 1.2)} v2.4" stroke="${INK}" stroke-width="0.4" stroke-linecap="round" opacity="0.7"/>`; }).join("");
  s += `</g><circle cx="${f(el.x)}" cy="${f(el.y)}" r="${f(3.25 * k)}" fill="${C.hb}"/><path d="M${f(el.x - 1.7 * k)},${f(el.y + 0.4 * k)} q${f(1.7 * k)},${f(-1.7 * k)} ${f(3.4 * k)},0 M${f(el.x - 0.9 * k)},${f(el.y + 1.3 * k)} q${f(0.9 * k)},${f(-0.8 * k)} ${f(1.8 * k)},0" stroke="${C.hbLine}" stroke-width="${f(0.34 * k)}" fill="none" stroke-linecap="round" opacity="0.7"/></g>`;
  if (st.fade) { const F = st.fade, lo = Math.min(F.x0, F.x1), hi = Math.max(F.x0, F.x1), rev = F.x0 > F.x1; s = `<defs><linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="${f(lo)}" y1="0" x2="${f(hi)}" y2="0"><stop offset="0" stop-color="${rev ? "#fff" : "#000"}"/><stop offset="1" stop-color="${rev ? "#000" : "#fff"}"/></linearGradient><mask id="${id}m" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="url(#${id}g)"/></mask></defs><g mask="url(#${id}m)">${s}</g>`; }
  const a = rad(ang), tl = 9 + HBL[1];
  return { svg: s, wrist: wr, elbow: el, tip: { x: wr.x + Math.cos(a) * tl * k, y: wr.y + Math.sin(a) * tl * k } };
}
// the hand closed round a bar or post: at = a point on the cover's middle line, w = the cover's width there (px), ang = the way the arm
// runs (deg, 0 = to the right), reach = forearm length (px). The fingers go round the far edge (curl 0..1 creeps them round).
export function hbGrip(st = {}, t = 0) { const { at = { x: 540, y: 960 }, w = 80, ang = 0, reach = 500, k = 8 } = st, a = rad(ang), c = Math.cos(a), sn = Math.sin(a), bk = w / 2 + 9.5 * k; return hbArm({ ...st, root: { x: at.x - c * (bk + reach), y: at.y - sn * (bk + reach) }, wrist: { x: at.x - c * bk, y: at.y - sn * bk }, wrapAt: 9.5 * k + w }, t); }
// fingers only, coming over an edge at (x, y): draw AFTER the cover (their roots stay behind it)
export function hbFingers(st = {}, t = 0) {
  const { x = 540, y = 960, k = 8, rot = 0, droop = 0.5, shadow = 0.3 } = st, id = `hbg${UID++}`, ex = Array.isArray(st.ext) ? st.ext : [st.ext ?? 1, st.ext ?? 1, st.ext ?? 1], retreat = clamp(st.retreat || 0), on = HBY.map((_, i) => clamp(ex[i]) * (1 - retreat) > 0.02);
  const fing = HBY.map((fy, i) => { const L = [13, 15, 12][i] * clamp(ex[i]) * (1 - retreat); return `M-4,${f(fy * 1.1)} Q${f(L * 0.5)},${f(fy * 1.1 - 0.4)} ${f(L)},${f(fy * 1.1 + droop * (1 + i * 0.3))}`; }).filter((_, i) => on[i]);
  if (!fing.length) return "";
  const lay = (col, e) => fing.map((d) => strokeP(d, 2.6 + e, col)).join("");
  return `<g transform="translate(${f(x)},${f(y)}) rotate(${f(rot)}) scale(${f(k)})" opacity="${op(1 - retreat * retreat)}"><clipPath id="${id}"><rect x="0" y="-30" width="60" height="60"/></clipPath><g clip-path="url(#${id})">` + (shadow > 0 ? `<g transform="translate(0.5,1.1)" opacity="${op(shadow)}">${lay(C.night, 0.4)}</g>` : "") + lay(INK, 0.55) + lay(C.hb, 0) +
    fing.map((d) => `<g transform="translate(0,-0.6)">${strokeP(d, 0.5, C.hbHi, 'opacity="0.8"')}</g>`).join("") + `</g>` + HBY.filter((_, i) => on[i]).map((fy) => `<path d="M0.2,${f(fy * 1.1 - 1.3)} v2.6" stroke="${INK}" stroke-width="0.45" stroke-linecap="round" opacity="0.7"/>`).join("") + `</g>`;
}
// the hand round a post or trunk FROM BEHIND it: the bent arm comes from root, passes behind the cover; the three long fingers come
// round its far edge and the thumb round the near edge. at = the cover's middle at grip height, w = its width (px), side 1 = the arm
// comes from the left. Draw .back BEFORE the cover and .front AFTER it. ext 0..1 | [3] creeps the fingers round; retreat pulls it all back.
export function hbHold(st = {}, t = 0) {
  const { at = { x: 540, y: 960 }, w = 100, k = 8, side = 1 } = st, root = st.root || { x: at.x - side * 420, y: at.y + 60 }, ret = clamp(st.retreat || 0), ex = Array.isArray(st.ext) ? st.ext : [st.ext ?? 0.7, st.ext ?? 0.7, st.ext ?? 0.7], pull = 1 - clamp(ret * 4);
  const arm = hbArm({ root, wrist: { x: at.x - side * w * 0.1, y: at.y }, elbow: st.elbow, bendArm: st.bendArm ?? side * 0.24, k, curl: 0.9, bend: side, hideX: at.x - side * w / 2, retreat: ret, fade: st.fade, shadow: 0 }, t);
  const front = hbFingers({ x: at.x + side * w / 2, y: at.y - 0.4 * k, rot: side > 0 ? 180 : 0, k, ext: ex.map((v) => v * pull), droop: side > 0 ? -0.5 : 0.5 }, t) + hbFingers({ x: at.x - side * w / 2, y: at.y + 5.4 * k, rot: side > 0 ? 0 : 180, k, ext: [0, (st.thumb ?? 0.4) * pull, 0], droop: 0 }, t);
  return { back: arm.svg, front, svg: arm.svg + front, elbow: arm.elbow };
}

// ================================================================ SETS
// the old oval hall mirror: carved wooden frame, slightly foxed glass. content = the reflection (clipped to the glass)
export function ovalMirror(cx, cy, rx, ry, content = "", o = {}) {
  const id = `hbo${UID++}`, fw = rx * 0.2, seed = o.seed ?? 5, lw = Math.max(1.2, fw * 0.07);
  let s = `<path d="M${n(cx - fw * 1.7)},${n(cy - ry - fw * 0.7)} Q${n(cx - fw * 1.2)},${n(cy - ry - fw * 2.6)} ${n(cx)},${n(cy - ry - fw * 3)} Q${n(cx + fw * 1.2)},${n(cy - ry - fw * 2.6)} ${n(cx + fw * 1.7)},${n(cy - ry - fw * 0.7)} Z" fill="#7b5334" stroke="${INK}" stroke-width="${n(lw)}"/><circle cx="${n(cx)}" cy="${n(cy - ry - fw * 1.7)}" r="${n(fw * 0.5)}" fill="#9a6c42" stroke="${INK}" stroke-width="${n(lw)}"/>`;
  s += `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx + fw)}" ry="${n(ry + fw)}" fill="#5e3d27" stroke="${INK}" stroke-width="${n(lw)}"/><ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx + fw * 0.84)}" ry="${n(ry + fw * 0.84)}" fill="#7b5334"/>`;
  for (let i = 0; i < 32; i++) { const a = i / 32 * TAU, px = cx + Math.cos(a) * (rx + fw * 0.52), py = cy + Math.sin(a) * (ry + fw * 0.52); s += `<ellipse cx="${n(px)}" cy="${n(py)}" rx="${n(fw * 0.3)}" ry="${n(fw * 0.2)}" transform="rotate(${n(Math.atan2(Math.sin(a) * rx, Math.cos(a) * ry) * 180 / Math.PI + 90)} ${n(px)} ${n(py)})" fill="${i % 2 ? "#a2744a" : "#93663e"}"/>`; }
  s += `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx + fw * 0.14)}" ry="${n(ry + fw * 0.14)}" fill="#b08a44" stroke="${INK}" stroke-width="${n(lw * 0.7)}"/><clipPath id="${id}"><ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}"/></clipPath><g clip-path="url(#${id})">` + rect(cx - rx, cy - ry, rx * 2, ry * 2, o.glass ?? "#4a5d8c") + content;
  for (let i = 0; i < 50; i++) { const a = hash(seed + i * 1.7) * TAU, d = 1 - 0.22 * hash(seed + i * 3.1) ** 2, r = rx * (0.01 + 0.028 * hash(seed + i * 5.3)); s += `<circle cx="${n(cx + Math.cos(a) * rx * d)}" cy="${n(cy + Math.sin(a) * ry * d)}" r="${n(r)}" fill="#3a3550" opacity="${op(0.16 + 0.3 * hash(seed + i))}"/>`; }
  s += `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" fill="none" stroke="#cfd6e6" stroke-width="${n(rx * 0.1)}" opacity="0.2"/><path d="M${n(cx - rx)},${n(cy - ry * 0.25)} L${n(cx - rx * 0.1)},${n(cy - ry)} L${n(cx + rx * 0.25)},${n(cy - ry)} L${n(cx - rx)},${n(cy + ry * 0.3)} Z" fill="#ffffff" opacity="0.07"/></g>`;
  return s;
}
// ---- the stairwell (metres): 13 steps up along +Z, the log wall at X = w, the banister at X = 0, the front door wall at Z = doorZ
export const ST = { n: 13, rise: 0.2, run: 0.26, w: 0.95, doorZ: -1.7, hallX: -1.5, topZ: 3.38, landZ: 4.78, top: 2.6, ceil: 5.3 };
const stepY = (i) => i * ST.rise, stepZ = (i) => (i - 1) * ST.run, railY = (z) => 1.02 + (z + 0.06) * (ST.rise / ST.run);
const WOOD = "#7a5236", WOODHI = "#a2744a", WOODS = "#573823";
function tread(cm, i) {
  const y = stepY(i), z0 = stepZ(i) - 0.03, z1 = stepZ(i) + ST.run, w = ST.w, c = mix(C.tread, i % 2 ? C.treadHi : C.treadS, 0.1 + 0.12 * hash(i * 3.3)), r0 = w * 0.2, r1 = w * 0.8;
  const q = (a, b, u0, u1, fill, ex) => cm.poly([[a, y, lerp(z0, z1, u0)], [b, y, lerp(z0, z1, u0)], [b, y, lerp(z0, z1, u1)], [a, y, lerp(z0, z1, u1)]], fill, ex);
  let s = q(0, w, 0, 1, c) + q(0, w, 0.32, 0.35, C.treadS, 'opacity="0.35"') + q(0, w, 0.62, 0.65, C.treadS, 'opacity="0.3"') + q(0, w, 0, 0.12, C.treadHi, 'opacity="0.75"');
  s += q(r0, r1, 0, 1, C.runner) + q(r0 + 0.02, r0 + 0.045, 0, 1, C.runnerC) + q(r1 - 0.045, r1 - 0.02, 0, 1, C.runnerC) + q(r0 + 0.06, r0 + 0.075, 0, 1, C.runnerB) + q(r1 - 0.075, r1 - 0.06, 0, 1, C.runnerB);
  s += q(w * 0.36, w * 0.64, 0.04, 0.62, "#b0626a", 'opacity="0.5"');   // worn pale where the feet land
  const zc = lerp(z0, z1, 0.78), d = 0.045; s += cm.poly([[w / 2 - d, y, zc], [w / 2, y, zc - d * 0.7], [w / 2 + d, y, zc], [w / 2, y, zc + d * 0.7]], C.runnerC, 'opacity="0.7"');
  return s;
}
function riser(cm, i) {
  const z = stepZ(i), y0 = stepY(i - 1), y1 = stepY(i), w = ST.w, r0 = w * 0.2, r1 = w * 0.8;
  const q = (a, b, ya, yb, fill, ex = "", zz = z) => cm.poly([[a, ya, zz], [b, ya, zz], [b, yb, zz], [a, yb, zz]], fill, ex);
  return q(0, w, y0, y1 - 0.03, C.treadS) + q(r0, r1, y0, y1 - 0.03, C.runnerS) + q(r0 + 0.02, r0 + 0.045, y0, y1 - 0.03, C.runnerC, 'opacity="0.7"') + q(r1 - 0.045, r1 - 0.02, y0, y1 - 0.03, C.runnerC, 'opacity="0.7"') +
    q(0, w, y1 - 0.035, y1, C.tread, "", z - 0.03) + q(r0, r1, y1 - 0.035, y1, C.runner, "", z - 0.03);
}
function banister(cm, desc) {
  const x = 0.03, zt = ST.topZ - 0.08, ol = `stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`; let sp = "";
  const spin = (i) => [0.2, 0.07].map((dz) => { const z = stepZ(i) + dz; return cm.beam([x, stepY(i), z], [x, railY(z) - 0.02, z], 0.036, WOOD) + cm.beam([x - 0.008, stepY(i), z], [x - 0.008, railY(z) - 0.02, z], 0.01, WOODHI, 'opacity="0.7"'); }).join("");
  if (desc) for (let i = ST.n; i >= 1; i--) sp += spin(i); else for (let i = 1; i <= ST.n; i++) sp += spin(i);
  const rail = cm.beam([x, railY(-0.06), -0.06], [x, railY(zt), zt], 0.08, WOODS, ol) + cm.beam([x, railY(-0.06) + 0.022, -0.06], [x, railY(zt) + 0.022, zt], 0.024, WOODHI, 'opacity="0.8"');
  const post = (z, y0, h) => { const b = cm.P(x, y0 + h, z); return cm.beam([x, y0, z], [x, y0 + h, z], 0.13, WOOD, ol) + cm.beam([x + 0.04, y0, z], [x + 0.04, y0 + h, z], 0.04, WOODS, 'opacity="0.55"') + cm.beam([x - 0.04, y0, z], [x - 0.04, y0 + h, z], 0.022, WOODHI, 'opacity="0.8"') + cm.beam([x, y0 + h - 0.01, z], [x, y0 + h + 0.05, z], 0.18, WOODS, ol) +
    `<circle cx="${n(b.x)}" cy="${n(b.y - 0.12 * b.s)}" r="${n(0.075 * b.s)}" fill="${WOOD}" ${ol}/><circle cx="${n(b.x - 0.02 * b.s)}" cy="${n(b.y - 0.14 * b.s)}" r="${n(0.028 * b.s)}" fill="${WOODHI}" opacity="0.8"/>`; };
  const pb = post(-0.06, 0, 1.2), pt = post(zt + 0.04, ST.top, 1.1);
  return { svg: desc ? pt + sp + rail + pb : pb + sp + rail + pt, at: (Y) => cm.P(x, Y, -0.06) };
}
const plank = (cm, y, x0, x1, z0, z1, seed) => { let s = cm.poly([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], "#6a472e"); for (let i = 0, X = x0; X < x1 - 0.01; X += 0.17, i++) s += cm.poly([[X, y, z0], [Math.min(x1, X + 0.16), y, z0], [Math.min(x1, X + 0.16), y, z1], [X, y, z1]], mix("#7e5536", "#94663f", hash(seed + i * 3.7))); return s; };
function doorOn(cm, Z, x0, x1, y0, lampLine = 0) {
  const q = (a, b, ya, yb, fill, ex) => cm.poly([[a, ya, Z], [b, ya, Z], [b, yb, Z], [a, yb, Z]], fill, ex), np = 5, pw = (x1 - x0) / np; let s = q(x0 - 0.07, x1 + 0.07, y0, y0 + 2.14, "#4f3524");
  for (let i = 0; i < np; i++) s += q(x0 + i * pw + 0.006, x0 + (i + 1) * pw - 0.006, y0 + 0.03, y0 + 2.05, i % 2 ? "#7b5436" : "#6f4a30");
  s += q(x0, x1, y0 + 0.28, y0 + 0.4, "#5d3d27") + q(x0, x1, y0 + 1.72, y0 + 1.84, "#5d3d27");
  if (lampLine > 0) s += q(x0, x1, y0, y0 + 0.03, mix("#4a3324", "#ffdf96", lampLine));
  const kb = cm.P(lerp(x0, x1, 0.86), y0 + 1.02, Z); return s + `<circle cx="${n(kb.x)}" cy="${n(kb.y)}" r="${n(0.036 * kb.s)}" fill="#c9a24a" stroke="${INK}" stroke-width="1.2"/>`;
}
// from the top of the stairs looking down (F1): the front door with its dark pane, coats on hooks, the switch and the wall lamp on the
// log wall (screen left), the newel post (screen right). light 1 = lamp on, 0 = clicked off (moon through the door pane).
export function stairDown(t = 0, o = {}) {
  const cm = camera({ x: 0.5, y: 4.1, z: 4.6, yaw: 180, pitch: 33, f: 4500, cy: 930, ...(o.cam || {}) }), w = ST.w, dz = ST.doorZ, hx = ST.hallX, sway = o.coats || 0;
  let back = rect(0, 0, W, H, C.night2) + plank(cm, 0, hx, -0.01, dz, 4.4, 1) + plank(cm, 0, -0.01, w, dz, 0.02, 9);
  back += cm.poly([[0.12, 0.004, dz + 0.08], [0.9, 0.004, dz + 0.08], [0.9, 0.004, dz + 0.52], [0.12, 0.004, dz + 0.52]], "#a58a5c") + cm.poly([[0.17, 0.006, dz + 0.13], [0.85, 0.006, dz + 0.13], [0.85, 0.006, dz + 0.47], [0.17, 0.006, dz + 0.47]], "#8c7248");
  back += logs3(cm, hx, dz, 1, 0, w - hx, 0, 3.4, 3) + doorOn(cm, dz + 0.01, 0.2, 0.9, 0);
  const pq = (a, b, ya, yb, fill, ex) => cm.poly([[a, ya, dz + 0.02], [b, ya, dz + 0.02], [b, yb, dz + 0.02], [a, yb, dz + 0.02]], fill, ex);
  back += pq(0.4, 0.75, 1.2, 1.66, "#4f3524") + pq(0.43, 0.72, 1.23, 1.63, "#4466b8") + pq(0.43, 0.72, 1.23, 1.38, "#86a6e6", 'opacity="0.5"') + pq(0.568, 0.582, 1.23, 1.63, "#4f3524") + pq(0.43, 0.72, 1.42, 1.436, "#4f3524");
  const pane = cm.P(0.575, 1.43, dz); for (const [a, b] of [[0.43, 1.23], [0.72, 1.23], [0.43, 1.63], [0.72, 1.63]]) { const p = cm.P(a, b, dz + 0.02); back += `<circle cx="${n(p.x)}" cy="${n(p.y)}" r="${n(0.085 * p.s)}" fill="url(#hb-white)" opacity="0.6"/>`; }
  back += pq(-0.62, 0.1, 1.56, 1.66, WOODS);
  const c1 = cm.P(-0.06, 1.6, dz + 0.06), c2 = cm.P(-0.42, 1.6, dz + 0.06);
  back += coat(c2.x, c2.y, c2.s / 100, { col: "#3f6b5c", colS: "#2f5246", plaid: "hb-plaidG", sway: sway * 0.7, len: 86 }) + coat(c1.x, c1.y, c1.s / 100, { sway });
  back += logs3(cm, w, dz, 0, 1, 6.6, 0, 5.4, 11);
  const scP = cm.P(w - 0.02, 1.76, -0.9), swP = cm.P(w - 0.01, 1.32, -0.42);
  const stepArr = []; for (let i = 1; i <= ST.n; i++) stepArr.push(tread(cm, i));
  const steps = stepArr.join(""), ban = banister(cm, false), eliP = cm.P(0.58, 0, -0.38), gripP = ban.at(0.98);
  const light = (on = o.light ?? 1) => cm.poly([[0.44, 0.01, dz + 0.3], [0.72, 0.01, dz + 0.3], [0.95, 0.01, -0.05], [0.2, 0.01, -0.05]], C.moon, `opacity="${op(0.08 + 0.2 * (1 - on))}" filter="url(#hb-b14)" ${SCR}`) +
    dark(lerp(pane.x, scP.x + 220, on), lerp(pane.y + 620, 700, on), lerp(1500, 1650, on), lerp(0.42, 0.6, on)) + tint((1 - on) * 0.24) + glow(pane.x, pane.y, 560, "cool", 0.2 + 0.7 * (1 - on)) + glow(pane.x, pane.y + 760, 1000, "cool", 0.3 * (1 - on));
  return { cm, back, lamp: (on = o.light ?? 1) => sconce(scP.x, scP.y, scP.s / 100, on, t, 1) + toggle(swP.x + 0.02 * swP.s, swP.y, swP.s / 100, on, 0.6), steps, stepArr, rail: ban.svg, light, stepAt: (i, X = 0.5) => { const q = cm.P(X, stepY(i), stepZ(i) + ST.run * 0.5); return { x: q.x, y: q.y, k: q.s / 100 * 0.94 }; },
    spots: { eli: { x: eliP.x, y: eliP.y, k: eliP.s / 100 * 0.94 }, switch: { x: swP.x + 0.03 * swP.s, y: swP.y }, grip: { x: gripP.x, y: gripP.y, w: 0.13 * gripP.s, k: gripP.s / 100 }, pane, lampAt: scP } };
}
const CAMS = { low: { x: 0.45, y: 1.25, z: -1.5, yaw: 0, pitch: -22, f: 1500, cy: 960 }, high: { x: 0.5, y: 3.5, z: 0.2, yaw: -8, pitch: 4, f: 1500, cy: 900 } };
// from the bottom looking up ("low"), or over the shoulder near the top ("high"): the landing wall with Grandpa's door (a lamp line
// under it), the hall lamp, the oval mirror, the tall window to the pines
export function stairUp(t = 0, o = {}) {
  const cm = camera(typeof o.cam === "object" ? { ...CAMS.low, ...o.cam } : { ...CAMS[o.cam || "low"] }), co = cm.o, w = ST.w, hx = ST.hallX, lz = ST.landZ, top = ST.top, ceil = ST.ceil, lamp = o.lamp ?? 1, dz = ST.doorZ, hi = co.y > top;
  let back = rect(0, 0, W, H, "#4a3f5e") + logs3(cm, hx, lz, 1, 0, w - hx, top, ceil, 21) + doorOn(cm, lz - 0.01, -1.4, -0.65, top, lamp);
  const wa = cm.P(0.25, top + 2.25, lz), wb = cm.P(0.85, top + 0.55, lz), mp = cm.P(-0.12, top + 1.52, lz), sp = cm.P(-0.46, top + 1.72, lz);
  back += windowNight(wa.x, wa.y, wb.x - wa.x, wb.y - wa.y, t, { seed: 3, frost: 0.75 }) + ovalMirror(mp.x, mp.y, 0.19 * mp.s, 0.29 * mp.s, "", { glass: "#566c9c" }) + sconce(sp.x, sp.y, sp.s / 100, lamp, t, 1);
  back += logs3(cm, w, dz, 0, 1, lz - dz, 0, ceil, 11) + logs3(cm, hx, dz, 0, 1, lz - dz, 0, ceil, 31);
  if (hi) back += plank(cm, top, hx, 0.0, dz, lz, 5) + plank(cm, top, 0, w, ST.topZ + 0.2, lz, 7) + cm.poly([[-1.4, top + 0.004, lz - 0.6], [-0.65, top + 0.004, lz - 0.6], [-0.65, top + 0.004, lz], [-1.4, top + 0.004, lz]], "#ffcf7a", `opacity="${op(0.4 * lamp)}" filter="url(#hb-b6)"`);
  else back += plank(cm, 0, hx, 0, dz, lz, 1) + cm.poly([[hx, top - 0.2, dz], [0, top - 0.2, dz], [0, top - 0.2, lz], [hx, top - 0.2, lz]], "#54415a") + [0.2, 1.2, 2.2, 3.2, 4.2].map((z) => cm.poly([[hx, top - 0.22, z], [0, top - 0.22, z], [0, top - 0.22, z + 0.14], [hx, top - 0.22, z + 0.14]], "#6a5060")).join("");
  back += cm.poly([[0, top - 0.2, dz], [0, top - 0.2, ST.topZ], [0, top, ST.topZ], [0, top, dz]], WOODS) + cm.poly([[0, top - 0.04, dz], [0, top - 0.04, ST.topZ], [0, top, ST.topZ], [0, top, dz]], WOODHI, 'opacity="0.7"');
  let steps = "";
  for (let i = ST.n; i >= 1; i--) if (stepZ(i) + ST.run > co.z + 0.3) steps += (co.y > stepY(i) ? tread(cm, i) : "") + riser(cm, i);
  const ban = banister(cm, true);
  const light = (on = lamp) => dark(sp.x + 60, sp.y + (hi ? 260 : 120), hi ? 1500 : 1250, 0.64) + tint((1 - on) * 0.3) + glow((wa.x + wb.x) / 2, (wa.y + wb.y) / 2, 300, "cool", 0.45);
  return { cm, back, steps, rail: ban.svg, light, railAt: (z) => cm.P(0.03, railY(z) + 0.04, z), stepAt: (i, X = 0.55) => { const p = cm.P(X, stepY(i), stepZ(i) + ST.run * 0.5); return { x: p.x, y: p.y, k: p.s / 100 }; }, spots: { lamp: sp, mirror: mp, door: cm.P(-1.02, top, lz) } };
}
// side view, the flight climbs to the right; the banister is on the FAR side (the dark hall is behind it). m = px per metre
export function stairSide(t = 0, o = {}) {
  const { m = 560, ox = 150, oy = 1700, light = 0, coats = 0 } = o, run = ST.run * m, rise = ST.rise * m, sx = (i) => ox + (i - 1) * run, sy = (i) => oy - i * rise, rl = (x) => oy - ((x - ox) / m * (ST.rise / ST.run) + 1.1) * m;
  let back = logWall(0, oy - Math.ceil(oy / (0.24 * m) + 0.2) * 0.24 * m, W, oy, { lh: 0.24 * m, seed: 41 }) + rect(0, oy, W, H - oy, "#7e5536") + rect(0, oy, W, H - oy, "url(#hb-grain)") + rect(0, oy, W, 10, C.logS, 'opacity="0.5"');
  back += rect(ox - 1.25 * m, oy - 1.66 * m, 0.95 * m, 0.09 * m, WOODS) + coat(ox - 1.0 * m, oy - 1.6 * m, m / 100, { col: "#3f6b5c", colS: "#2f5246", plaid: "hb-plaidG", sway: coats * 0.7, len: 86 }) + coat(ox - 0.52 * m, oy - 1.6 * m, m / 100, { sway: coats });
  back += rect(0, 0, W, H, C.night, `opacity="${op(lerp(0.5, 0.2, light))}"`);
  let d = `M${n(ox)},${n(oy)}`; for (let i = 1; i <= ST.n; i++) d += ` L${n(sx(i))},${n(sy(i))} L${n(sx(i + 1))},${n(sy(i))}`; d += ` L${n(sx(ST.n + 1) + 900)},${n(sy(ST.n))} L${n(sx(ST.n + 1) + 900)},${n(oy)} Z`;
  let stairs = `<path d="${d}" fill="${WOOD}"/>`;
  for (let i = 1; i <= ST.n; i++) { for (let v = 0.12; v < 1; v += 0.3) stairs += rect(sx(i) + run * v, sy(i) + 0.05 * m, 3, oy - sy(i), WOODS, 'opacity="0.35"');
    stairs += rect(sx(i), sy(i) + 0.04 * m, run, 0.035 * m, WOODS, 'opacity="0.55"') + rect(sx(i) - 0.03 * m, sy(i), run + 0.03 * m, 0.04 * m, C.treadHi, `rx="${n(0.012 * m)}" stroke="${INK}" stroke-width="1.5"`) + rect(sx(i) - 0.032 * m, sy(i) - 0.014 * m, run + 0.032 * m, 0.016 * m, C.runner) + rect(sx(i) - 0.016 * m, sy(i) + 0.04 * m, 0.016 * m, rise - 0.054 * m, C.runnerS); }
  let rail = "";
  for (let i = 1; i <= ST.n; i++) for (const v of [0.28, 0.78]) { const x = sx(i) + run * v, y1 = rl(x); rail += rect(x - 0.018 * m, y1, 0.036 * m, sy(i) - y1 - 0.014 * m, WOOD, `stroke="${INK}" stroke-width="1.2"`) + rect(x - 0.012 * m, y1, 0.008 * m, sy(i) - y1 - 0.014 * m, WOODHI, 'opacity="0.7"') + `<ellipse cx="${n(x)}" cy="${n(lerp(y1, sy(i), 0.55))}" rx="${n(0.03 * m)}" ry="${n(0.07 * m)}" fill="${WOOD}" stroke="${INK}" stroke-width="1.2"/>`; }
  const nx = ox - 0.1 * m, xe = sx(ST.n + 1) + 400;
  rail += `<polygon points="${n(nx)},${n(rl(nx) - 0.04 * m)} ${n(xe)},${n(rl(xe) - 0.04 * m)} ${n(xe)},${n(rl(xe) + 0.04 * m)} ${n(nx)},${n(rl(nx) + 0.04 * m)}" fill="${WOODS}" stroke="${INK}" stroke-width="1.5"/><polygon points="${n(nx)},${n(rl(nx) - 0.03 * m)} ${n(xe)},${n(rl(xe) - 0.03 * m)} ${n(xe)},${n(rl(xe) - 0.012 * m)} ${n(nx)},${n(rl(nx) - 0.012 * m)}" fill="${WOODHI}" opacity="0.8"/>`;
  const nt = oy - 1.2 * m;
  rail += rect(nx - 0.065 * m, nt, 0.13 * m, 1.2 * m, WOOD, `stroke="${INK}" stroke-width="1.5"`) + rect(nx + 0.02 * m, nt, 0.045 * m, 1.2 * m, WOODS, 'opacity="0.55"') + rect(nx - 0.05 * m, nt, 0.022 * m, 1.2 * m, WOODHI, 'opacity="0.8"') + rect(nx - 0.09 * m, nt - 0.05 * m, 0.18 * m, 0.06 * m, WOODS, `stroke="${INK}" stroke-width="1.5"`) + rect(nx - 0.08 * m, oy - 0.09 * m, 0.16 * m, 0.09 * m, WOODS, `stroke="${INK}" stroke-width="1.5"`) + `<circle cx="${n(nx)}" cy="${n(nt - 0.12 * m)}" r="${n(0.075 * m)}" fill="${WOOD}" stroke="${INK}" stroke-width="1.5"/><circle cx="${n(nx - 0.02 * m)}" cy="${n(nt - 0.14 * m)}" r="${n(0.028 * m)}" fill="${WOODHI}" opacity="0.8"/>`;
  const lightF = (on = light) => dark(lerp(900, 300, on), lerp(520, 700, on), 1500, lerp(0.66, 0.5, on)) + tint((1 - on) * 0.3) + glow(lerp(980, 240, on), lerp(260, 420, on), 640, on > 0.5 ? "warm" : "cool", 0.5);
  return { back, stairs, rail, light: lightF, m, step: (i) => ({ x: sx(i) + run / 2, y: sy(i) }), railAt: rl, newel: { x: nx, top: nt, w: 0.13 * m } };
}
// the bottom step, close: where the jug stands (o.jug 0|1), the wet ring it leaves (o.ring 0..1), and long fingers reaching in between the
// spindles to lie on the tread (o.fingers 0..1, o.curl, o.retreat). light 1 = lamp on, 0 = night
export function stepClose(t = 0, o = {}) {
  const { ring = 0, fingers = 0, light = 0 } = o, T = C.treadHi, R = C.treadS;
  const run2 = (pts, fill, ex = "") => `<polygon points="${pts.map((p) => p.join(",")).join(" ")}" fill="${fill}" ${ex}/>`;
  const stripes = (xa, xb, y0, y1, ya, yb) => [[0.03, 0.07, C.runnerC], [0.09, 0.11, C.runnerB], [0.89, 0.91, C.runnerB], [0.93, 0.97, C.runnerC]].map(([u0, u1, c]) => run2([[lerp(xa[0], xa[1], u0), y0], [lerp(xa[0], xa[1], u1), y0], [lerp(xb[0], xb[1], u1), y1], [lerp(xb[0], xb[1], u0), y1]], c)).join("");
  const diamond = (x, y, r) => run2([[x - r, y], [x, y - r * 0.8], [x + r, y], [x, y + r * 0.8]], C.runnerC, 'opacity="0.75"') + run2([[x - r * 0.45, y], [x, y - r * 0.36], [x + r * 0.45, y], [x, y + r * 0.36]], C.runnerB);
  let back = rect(0, 0, W, 470, R) + rect(250, 0, 580, 470, C.runnerS) + stripes([250, 830], [250, 830], 0, 470) + diamond(540, 250, 60);
  back += run2([[40, 470], [1040, 470], [1100, 600], [-20, 600]], T) + run2([[262, 470], [818, 470], [840, 600], [240, 600]], C.runner) + stripes([262, 818], [240, 840], 470, 600) + rect(-20, 600, 1140, 34, C.tread, `stroke="${INK}" stroke-width="2"`) + rect(240, 600, 600, 34, C.runner);
  back += rect(0, 634, W, 296, R) + rect(0, 634, W, 30, C.night, 'opacity="0.3"') + rect(250, 634, 580, 296, C.runnerS) + stripes([250, 830], [250, 830], 634, 930) + diamond(540, 790, 64);
  back += rect(160, -10, 36, 520, WOOD, `stroke="${INK}" stroke-width="2"`) + rect(166, -10, 8, 520, WOODHI, 'opacity="0.7"');
  back += run2([[30, 930], [1050, 930], [1140, 1150], [-60, 1150]], T) + rect(0, 930, W, 220, "url(#hb-grain)") + run2([[256, 930], [824, 930], [858, 1150], [222, 1150]], C.runner) + stripes([256, 824], [222, 858], 930, 1150) + `<ellipse cx="540" cy="1050" rx="200" ry="66" fill="#b0626a" opacity="0.5"/>`;
  back += rect(-60, 1150, 1200, 40, C.tread, `stroke="${INK}" stroke-width="2"`) + rect(222, 1150, 636, 40, C.runner) + rect(0, 1190, W, 330, R) + rect(0, 1190, W, 34, C.night, 'opacity="0.3"') + rect(232, 1190, 616, 330, C.runnerS) + stripes([232, 848], [232, 848], 1190, 1520) + diamond(540, 1350, 68);
  back += rect(0, 1520, W, 400, "#8a5c3a") + rect(0, 1520, W, 400, "url(#hb-grain)") + rect(0, 1520, W, 16, C.night, 'opacity="0.35"') + [1650, 1790].map((y) => rect(0, y, W, 5, C.logS, 'opacity="0.6"')).join("");
  back += rect(172, -10, 40, 990, WOOD, `stroke="${INK}" stroke-width="2"`) + rect(179, -10, 9, 990, WOODHI, 'opacity="0.7"') + `<ellipse cx="192" cy="978" rx="30" ry="9" fill="${WOODS}"/>`;
  const jp = { x: 650, y: 1068, k: 11 };
  if (ring > 0) back += `<ellipse cx="${jp.x}" cy="${jp.y - 4}" rx="118" ry="40" fill="none" stroke="#5a2f2c" stroke-width="15" opacity="${op(0.45 * ring)}"/><ellipse cx="${jp.x}" cy="${jp.y - 4}" rx="104" ry="34" fill="#6a2a30" opacity="${op(0.25 * ring)}"/><path d="M${jp.x - 106},${jp.y - 16} Q${jp.x - 60},${jp.y - 46} ${jp.x + 20},${jp.y - 44}" stroke="#ffe9d0" stroke-width="5" fill="none" stroke-linecap="round" opacity="${op(0.5 * ring)}"/>`;
  let mid = "";
  if (fingers > 0) mid = hbArm({ root: { x: -260, y: 985 }, wrist: { x: lerp(40, 250, ease(fingers)), y: 1052 }, k: 10.5, curl: o.curl ?? [0.5, 0.35, 0.6], bend: 1, bendArm: 0.1, retreat: o.retreat || 0, shadow: 0.4 }, t).svg;
  let front = rect(138, -10, 44, 1118, WOOD, `stroke="${INK}" stroke-width="2"`) + rect(146, -10, 10, 1118, WOODHI, 'opacity="0.7"') + `<ellipse cx="160" cy="1106" rx="34" ry="10" fill="${WOODS}"/>`;
  front += rect(-60, -10, 170, 1580, WOOD, `stroke="${INK}" stroke-width="2.5"`) + rect(-60, -10, 170, 1580, "url(#hb-grain)") + rect(74, -10, 36, 1580, WOODS, 'opacity="0.5"') + rect(-70, 1470, 196, 110, WOODS, `stroke="${INK}" stroke-width="2.5"`) + rect(-70, 1470, 196, 16, WOODHI, 'opacity="0.6"');
  const lightF = (on = light) => dark(lerp(760, 600, on), lerp(760, 900, on), 1400, lerp(0.5, 0.45, on)) + tint((1 - on) * 0.2) + glow(lerp(900, 620, on), lerp(520, 760, on), 760, on > 0.5 ? "warm" : "cool", lerp(0.6, 0.5, on));
  return { back, mid, front, light: lightF, spots: { jug: jp } };
}
// the landing window: black pines and snow outside, frost at the pane edges; in the glass, the stairs behind him and a shape (o.shape 0..1)
export function landingWindow(t = 0, o = {}) {
  const shape = clamp(o.shape ?? 0), wx = 250, wy = 300, ww = 580, wh = 1160, lk = o.look || [0, 0];
  let ref = `<g opacity="0.2">` + Array.from({ length: 7 }, (_, i) => `<path d="M${wx + 40 + i * 62},${wy + 1090 - i * 96} h70 v-96" stroke="#dbe6ff" stroke-width="7" fill="none"/>`).join("") + `<path d="M${wx + 20},${wy + 820} L${wx + 480},${wy + 110}" stroke="#dbe6ff" stroke-width="12"/></g>`;
  if (shape > 0.01) { const sx = wx + 150, sy0 = wy + lerp(560, 430, ease(shape)); ref += `<g opacity="${op(shape * 0.85)}"><path d="M${sx - 60},${wy + wh} Q${sx - 96},${sy0 + 140} ${sx - 56},${sy0 - 40} Q${sx},${sy0 - 130} ${sx + 50},${sy0 - 40} Q${sx + 92},${sy0 + 150} ${sx + 70},${wy + wh} Z" fill="#141c4c" filter="url(#hb-b2)"/>` + Array.from({ length: 6 }, (_, i) => `<path d="M${sx - 50 + i * 20},${sy0 - 60} q${-8 + i * 3},120 ${-14 + i * 5 + Math.sin(t * 1.1 + i) * 6},${190 + 40 * hash(i * 2.1)}" stroke="#141c4c" stroke-width="13" fill="none" stroke-linecap="round"/>`).join("") + `<ellipse cx="${sx + 16 + lk[0] * 5}" cy="${sy0 + lk[1] * 4}" rx="15" ry="${n(11 * (1 - (o.blink || 0)))}" fill="#eef4ea"/><ellipse cx="${sx + 16 + lk[0] * 9}" cy="${sy0 + lk[1] * 6}" rx="4" ry="${n(6.5 * (1 - (o.blink || 0)))}" fill="#1d1b3a"/></g>` + glow(sx + 16, sy0, 90, "eye", shape * 0.5 * (1 - (o.blink || 0))); }
  let back = logWall(0, -30, W, H, { lh: 128, seed: 51 }) + windowNight(wx, wy, ww, wh, t, { cols: 2, rows: 3, frost: 0.85, seed: 5, reflect: ref });
  const cur = (sd) => { const x0 = sd < 0 ? wx - 96 : wx + ww + 96, x1 = sd < 0 ? wx + 64 : wx + ww - 64, d = `M${x0},${wy - 66} L${x1},${wy - 66} Q${x1 + sd * 30},${wy + 420} ${lerp(x0, x1, 0.15)},${wy + 640} Q${x0 + sd * 26},${wy + 900} ${lerp(x0, x1, 0.5)},${wy + wh + 60} L${x0},${wy + wh + 70} Z`; return `<path d="${d}" fill="${C.flan}" stroke="${INK}" stroke-width="2.5"/><g transform="translate(${x0},${wy}) scale(11)"><path d="M0,-6 L${f((x1 - x0) / 11)},-6 Q${f((x1 - x0 + sd * 30) / 11)},38.2 ${f((lerp(x0, x1, 0.15) - x0) / 11)},58.2 Q${f(sd * 26 / 11)},81.8 ${f((lerp(x0, x1, 0.5) - x0) / 11)},${f((wh + 60) / 11)} L0,${f((wh + 70) / 11)} Z" fill="url(#hb-plaid)"/></g><rect x="${Math.min(x0, lerp(x0, x1, 0.3))}" y="${wy + 624}" width="${Math.abs(lerp(x0, x1, 0.3) - x0)}" height="28" rx="10" fill="#e3cfa0" stroke="${INK}" stroke-width="2"/>`; };
  back += cur(-1) + cur(1) + rect(wx - 130, wy - 96, ww + 260, 30, WOODS, `rx="12" stroke="${INK}" stroke-width="2.5"`);
  const light = () => dark(540, 900, 1500, 0.66) + glow(540, 760, 820, "cool", 0.5);
  return { back, light, win: { x: wx, y: wy, w: ww, h: wh } };
}
function fireplace(x, fy, w, t, amt = 1) {
  const cx = x + w / 2, id = `hbs${UID++}`; let s = `<clipPath id="${id}"><rect x="${x}" y="-20" width="${w}" height="${fy + 20}"/></clipPath><g clip-path="url(#${id})">` + rect(x, -20, w, fy + 20, "#5d5a6e"), row = 0;
  for (let y = -20; y < fy; row++) { const h = 74 + 30 * hash(row * 3.7); let xx = x - 60 * hash(row * 1.3);
    for (let j = 0; xx < x + w; j++) { const sw = 90 + 90 * hash(row * 17 + j * 3.1), c = mix(mix(C.stone, C.stoneHi, hash(row * 5 + j)), "#a58a78", 0.4 * hash(row * 9 + j * 2)); s += `<rect x="${n(xx + 4)}" y="${n(y + 4)}" width="${n(sw - 8)}" height="${n(h - 8)}" rx="${n(16 + 10 * hash(row + j * 7))}" fill="${c}"/><rect x="${n(xx + 12)}" y="${n(y + 10)}" width="${n(sw * 0.5)}" height="${n(h * 0.13)}" rx="6" fill="#ffffff" opacity="0.14"/><rect x="${n(xx + 4)}" y="${n(y + h * 0.66)}" width="${n(sw - 8)}" height="${n(h * 0.34 - 4)}" rx="12" fill="${C.stoneS}" opacity="0.4"/>`; xx += sw; }
    y += h; }
  s += `</g>` + rect(x, -20, w, fy + 20, "none", `stroke="${INK}" stroke-width="3"`);
  const bw = w * 0.56, bh = 330, bx = cx - bw / 2, by = fy - 36, my = by - bh - 76;
  s += `<path d="M${bx},${by} V${by - bh * 0.6} Q${bx},${by - bh} ${cx},${by - bh} Q${bx + bw},${by - bh} ${bx + bw},${by - bh * 0.6} V${by} Z" fill="#4a2a30" stroke="${INK}" stroke-width="3"/><ellipse cx="${cx}" cy="${by - 70}" rx="${bw * 0.46}" ry="170" fill="url(#hb-warm)"/>`;
  s += `<g transform="rotate(-7 ${cx} ${by - 34})"><rect x="${cx - 128}" y="${by - 58}" width="256" height="42" rx="19" fill="#5a3a26" stroke="${INK}" stroke-width="2.5"/><ellipse cx="${cx + 122}" cy="${by - 37}" rx="9" ry="19" fill="#c79a62" stroke="${INK}" stroke-width="2"/></g><g transform="rotate(9 ${cx} ${by - 60})"><rect x="${cx - 104}" y="${by - 90}" width="208" height="36" rx="16" fill="#6a452c" stroke="${INK}" stroke-width="2.5"/></g>`;
  s += yoFire(cx, by - 62, 118, t, amt) + rect(bx + 18, by - 96, 12, 96, "#3a3a58") + rect(bx + bw - 30, by - 96, 12, 96, "#3a3a58") + `<circle cx="${bx + 24}" cy="${by - 102}" r="11" fill="#3a3a58"/><circle cx="${bx + bw - 24}" cy="${by - 102}" r="11" fill="#3a3a58"/>`;
  s += rect(x - 30, fy - 36, w + 60, 46, "#77748a", `rx="6" stroke="${INK}" stroke-width="2.5"`) + rect(x - 26, my, w + 52, 56, WOOD, `rx="8" stroke="${INK}" stroke-width="2.5"`) + rect(x - 26, my, w + 52, 56, "url(#hb-grain)", 'rx="8"') + rect(x - 18, my + 5, w + 36, 9, WOODHI, 'opacity="0.7" rx="4"');
  // on the mantel: an oil lamp, a tin cup, pine cones, a small carved bear; stag horns above
  s += `<g transform="translate(${cx - 170},${my})"><path d="M-26,0 Q-30,-30 0,-34 Q30,-30 26,0 Z" fill="#b08a3c" stroke="${INK}" stroke-width="2"/><path d="M-13,-34 Q-22,-70 -9,-100 L9,-100 Q22,-70 13,-34 Z" fill="#c9d6f0" opacity="0.6" stroke="${INK}" stroke-width="2"/><rect x="-9" y="-44" width="18" height="12" fill="#8a6a2c"/></g>`;
  s += `<g transform="translate(${cx + 30},${my})"><path d="M-20,0 L-22,-40 L22,-40 L20,0 Z" fill="#aab4cc" stroke="${INK}" stroke-width="2"/><path d="M22,-32 q18,2 16,16 q-2,10 -18,8" stroke="${INK}" stroke-width="5" fill="none"/><path d="M-14,-34 v28" stroke="#e6ecf8" stroke-width="4" opacity="0.7"/></g>`;
  s += `<g transform="translate(${cx + 170},${my})"><path d="M-44,0 Q-50,-30 -30,-40 Q-34,-58 -16,-56 Q-6,-66 6,-54 Q30,-56 36,-36 Q52,-30 44,-12 L42,0 L26,0 L24,-12 L-18,-12 L-22,0 Z" fill="#8a5c3a" stroke="${INK}" stroke-width="2"/><circle cx="34" cy="-36" r="3" fill="${INK}"/><circle cx="24" cy="-56" r="7" fill="#8a5c3a" stroke="${INK}" stroke-width="2"/></g>`;
  for (const px of [cx - 80, cx + 96]) s += `<ellipse cx="${px}" cy="${my - 15}" rx="13" ry="17" fill="#6a452c" stroke="${INK}" stroke-width="2"/><path d="M${px - 10},${my - 20} q10,8 20,0 M${px - 11},${my - 10} q11,8 22,0" stroke="#4a2f1c" stroke-width="2.5" fill="none"/>`;
  const ay = my - 250, horn = (sd) => { const d = `M${cx + sd * 16},${ay + 60} Q${cx + sd * 70},${ay + 50} ${cx + sd * 120},${ay - 20} Q${cx + sd * 150},${ay - 80} ${cx + sd * 132},${ay - 150} M${cx + sd * 76},${ay + 34} Q${cx + sd * 70},${ay - 20} ${cx + sd * 50},${ay - 70} M${cx + sd * 124},${ay - 30} Q${cx + sd * 170},${ay - 40} ${cx + sd * 196},${ay - 96} M${cx + sd * 140},${ay - 96} Q${cx + sd * 176},${ay - 130} ${cx + sd * 180},${ay - 176}`; return strokeP(d, 21, INK) + strokeP(d, 15, "#e6d8b8"); };
  s += horn(-1) + horn(1) + `<path d="M${cx - 44},${ay + 30} Q${cx},${ay + 6} ${cx + 44},${ay + 30} L${cx + 34},${ay + 104} Q${cx},${ay + 128} ${cx - 34},${ay + 104} Z" fill="${WOOD}" stroke="${INK}" stroke-width="2.5"/>`;
  return s;
}
// the living room by the fire (earlier tonight; warm, calm)
export function livingRoom(t = 0, o = {}) {
  const fy = 1540;
  let back = logWall(0, -20, W, fy, { lh: 104, seed: 61 }) + windowNight(800, 560, 220, 320, t, { cols: 2, rows: 2, frost: 0.85, seed: 9 });
  back += `<g transform="rotate(-4 800 420)"><path d="M610,395 L990,380 L996,440 L610,440 Z" fill="#aab4cc" stroke="${INK}" stroke-width="2.5"/><path d="M610,440 ${Array.from({ length: 19 }, (_, i) => `l10,14 l10,-14`).join(" ")}" fill="#aab4cc" stroke="${INK}" stroke-width="2"/><rect x="570" y="384" width="46" height="66" rx="12" fill="${WOOD}" stroke="${INK}" stroke-width="2.5"/><rect x="990" y="370" width="46" height="78" rx="12" fill="${WOOD}" stroke="${INK}" stroke-width="2.5"/></g>`;
  back += rect(0, fy, W, H - fy, "#8a5c3a") + rect(0, fy, W, H - fy, "url(#hb-grain)") + rect(0, fy, W, 12, C.logS, 'opacity="0.5"') + [fy + 120, fy + 260].map((y) => rect(0, y, W, 5, C.logS, 'opacity="0.5"')).join("");
  back += fireplace(40, fy, 520, t, o.fire ?? 1);
  back += [[470, 100, C.runnerB], [410, 84, C.runnerC], [350, 68, C.flan], [270, 50, "#c9a24a"], [180, 32, C.runnerB], [90, 15, C.runnerC]].map(([rx, ry, c]) => `<ellipse cx="610" cy="${fy + 190}" rx="${rx}" ry="${ry}" fill="${c}" stroke="${INK}" stroke-width="1.5"/>`).join("");
  back += `<g transform="translate(600,${fy + 6})">` + [[0, 0], [58, 0], [29, -44]].map(([a, b]) => `<circle cx="${a}" cy="${b - 26}" r="27" fill="#c79a62" stroke="${INK}" stroke-width="2.5"/><circle cx="${a}" cy="${b - 26}" r="15" fill="none" stroke="#9a7444" stroke-width="2.5"/><circle cx="${a}" cy="${b - 26}" r="5" fill="#9a7444"/>`).join("") + `</g>`;
  const light = () => dark(300, 1280, 1500, 0.6) + glow(300, 1330, 700, "warm", 0.75) + glow(300, 1400, 280, "hot", 0.5);
  return { back, light, floorY: fy, spots: { chair: { x: 830, y: fy + 150 }, rug: { x: 560, y: fy + 200 }, hearth: { x: 300, y: fy } } };
}
// Grandpa's room: the bed (he sleeps, the chest rises, he snores), the jug on the floor by the bed, moonlight through the window
export function grandpaRoom(t = 0, o = {}) {
  const fy = 1500, lampA = o.lamp ?? 0.35, m0 = fy - 290, kg = 5.4, br = Math.sin(t * 1.4), id = `hbq${UID++}`;
  let back = logWall(0, -20, W, fy, { lh: 100, seed: 81 }) + windowNight(590, 330, 340, 450, t, { cols: 2, rows: 2, frost: 0.85, seed: 13 }) + sconce(170, fy - 700, 4.6, lampA, t, 1);
  back += rect(0, fy, W, H - fy, "#7e5536") + rect(0, fy, W, H - fy, "url(#hb-grain)") + rect(0, fy, W, 12, C.logS, 'opacity="0.5"') + [[430, 70, C.runnerB], [370, 56, C.runnerC], [300, 42, C.flan], [200, 26, "#c9a24a"]].map(([rx, ry, c]) => `<ellipse cx="640" cy="${fy + 170}" rx="${rx}" ry="${ry}" fill="${c}" stroke="${INK}" stroke-width="1.5"/>`).join("");
  let bed = rect(44, fy - 560, 48, 560, WOOD, `rx="8" stroke="${INK}" stroke-width="2.5"`) + `<circle cx="68" cy="${fy - 580}" r="30" fill="${WOOD}" stroke="${INK}" stroke-width="2.5"/>` + rect(92, fy - 500, 20, 230, WOODS) + rect(898, fy - 390, 44, 390, WOOD, `rx="8" stroke="${INK}" stroke-width="2.5"`) + `<circle cx="920" cy="${fy - 408}" r="26" fill="${WOOD}" stroke="${INK}" stroke-width="2.5"/>`;
  bed += rect(88, m0, 815, 110, "#e6dcc8", `rx="22" stroke="${INK}" stroke-width="2.5"`) + rect(84, fy - 186, 822, 62, WOOD, `stroke="${INK}" stroke-width="2.5"`) + rect(84, fy - 186, 822, 62, "url(#hb-grain)") + `<ellipse cx="196" cy="${m0 - 26}" rx="118" ry="46" fill="#f3eee2" stroke="${INK}" stroke-width="2.5"/><path d="M96,${m0 - 14} Q196,${m0 + 26} 300,${m0 - 12}" stroke="#cfc6b2" stroke-width="4" fill="none"/>`;
  const hx = 208, hy = m0 - 86;
  bed += attachedNeck({ base: { x: 300, y: m0 - 50 }, head: { x: hx, y: hy }, rot: -80, scale: kg, jaw: 11.6, wTop: 4.8 * kg, wBot: 6.2 * kg, skin: C.gSkin, skinS: C.gSkinS, lw: 1.8 });
  bed += `<g transform="translate(${hx},${hy}) rotate(-80) scale(${kg})">${gpHeadSide({ sleep: 1 }, t)}</g>`;
  const quilt = `M262,${m0 + 12} Q262,${m0 - 62} 312,${f(m0 - 92 - 6 * br)} Q400,${f(m0 - 128 - 11 * br)} 500,${f(m0 - 92 - 4 * br)} Q620,${m0 - 58} 780,${m0 - 56} Q830,${m0 - 110} 870,${m0 - 70} Q900,${m0 - 30} 902,${m0 + 40} L902,${fy - 120} Q880,${fy - 96} 850,${fy - 118} Q820,${fy - 92} 790,${fy - 116} Q760,${fy - 92} 730,${fy - 116} Q700,${fy - 92} 670,${fy - 116} Q640,${fy - 92} 610,${fy - 116} Q580,${fy - 92} 550,${fy - 116} Q520,${fy - 92} 490,${fy - 116} Q460,${fy - 92} 430,${fy - 116} Q400,${fy - 92} 370,${fy - 116} Q340,${fy - 92} 310,${fy - 116} Q284,${fy - 96} 262,${fy - 120} Z`;
  const qc = ["#b8342f", "#e3cfa0", "#2f3d6e", "#c9a24a", "#3f6b5c", "#d9b79c"]; let sq = "";
  for (let i = 0; i < 12; i++) for (let j = 0; j < 6; j++) sq += rect(250 + i * 56, m0 - 150 + j * 56, 57, 57, qc[(i * 2 + j * 3 + (i * j) % 3) % 6]) + (((i + j) % 2) ? `<path d="M${250 + i * 56},${m0 - 150 + j * 56} l56,56 M${306 + i * 56},${m0 - 150 + j * 56} l-56,56" stroke="#f0e2c4" stroke-width="2" opacity="0.5"/>` : `<rect x="${264 + i * 56}" y="${m0 - 136 + j * 56}" width="28" height="28" fill="none" stroke="#f0e2c4" stroke-width="2" opacity="0.5"/>`);
  bed += `<path d="M256,${m0 - 30} Q270,${m0 - 80} 322,${f(m0 - 96 - 6 * br)} L330,${m0 - 40} Z" fill="${C.flan}" stroke="${INK}" stroke-width="2"/><clipPath id="${id}"><path d="${quilt}"/></clipPath><g clip-path="url(#${id})">${sq}<path d="M262,${m0 + 44} H902 V${m0 + 60} H262 Z" fill="${C.night}" opacity="0.25"/></g><path d="${quilt}" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`;
  bed += `<path d="M330,${f(m0 - 70 - 6 * br)} Q400,${f(m0 - 104 - 11 * br)} 480,${f(m0 - 72 - 4 * br)}" stroke="#fff6e0" stroke-width="5" fill="none" opacity="0.25" stroke-linecap="round"/>` + rect(96, fy - 124, 30, 124, WOODS, `stroke="${INK}" stroke-width="2"`) + rect(870, fy - 124, 30, 124, WOODS, `stroke="${INK}" stroke-width="2"`);
  bed += `<g transform="translate(330,${fy + 40}) scale(5.4)">${bootSide()}</g><g transform="translate(240,${fy + 52}) scale(5.4) rotate(-6)">${bootSide()}</g>`;
  const jp = { x: 690, y: fy + 150, k: 8.4 };
  const light = () => `<polygon points="590,330 930,330 1010,${fy + 330} 430,${fy + 330}" fill="${C.moon}" opacity="0.13" filter="url(#hb-b30)" ${SCR}/>` + dark(700, 1250, 1500, 0.62) + tint(0.22) + glow(760, 560, 620, "cool", 0.55) + glow(jp.x, jp.y - 120, 300, "cool", 0.3);
  return { back, bed, light, floorY: fy, spots: { jug: jp, eli: { x: 900, y: fy + 190 }, head: { x: hx, y: hy } } };
}
// the upstairs hall, flat on: Grandpa's door (lamp line), the hall lamp, the oval mirror, the tall window. m = px per metre
export function hall(t = 0, o = {}) {
  const { m = 560, cx = -0.05, lamp = 1 } = o, fy = o.fy ?? 1600, X = (v) => 540 + (v - cx) * m, Y = (v) => fy - v * m;
  let back = logWall(0, fy - Math.ceil(fy / (0.24 * m) + 0.2) * 0.24 * m, W, fy, { lh: 0.24 * m, seed: 71 }) + rect(0, fy, W, H - fy, "#7e5536") + rect(0, fy, W, H - fy, "url(#hb-grain)") + rect(0, fy, W, 10, C.logS, 'opacity="0.5"');
  back += rect(0, fy + 70, W, 150, C.runner) + rect(0, fy + 82, W, 12, C.runnerC) + rect(0, fy + 102, W, 6, C.runnerB) + rect(0, fy + 196, W, 12, C.runnerC) + rect(0, fy + 182, W, 6, C.runnerB) + Array.from({ length: 9 }, (_, i) => `<polygon points="${i * 140 + 20},${fy + 145} ${i * 140 + 60},${fy + 122} ${i * 140 + 100},${fy + 145} ${i * 140 + 60},${fy + 168}" fill="${C.runnerC}" opacity="0.7"/>`).join("");
  const dx0 = X(-1.4), dx1 = X(-0.65), dt = Y(2.05), pw = (dx1 - dx0) / 5;
  back += rect(dx0 - 0.07 * m, dt - 0.08 * m, dx1 - dx0 + 0.14 * m, fy - dt + 0.08 * m, "#4f3524", `stroke="${INK}" stroke-width="2"`) + Array.from({ length: 5 }, (_, i) => rect(dx0 + i * pw + 3, dt, pw - 6, fy - dt - 0.03 * m, i % 2 ? "#7b5436" : "#6f4a30")).join("") + rect(dx0, Y(0.4), dx1 - dx0, 0.12 * m, "#5d3d27") + rect(dx0, Y(1.84), dx1 - dx0, 0.12 * m, "#5d3d27") + rect(dx0, fy - 0.03 * m, dx1 - dx0, 0.03 * m, mix("#4a3324", "#ffdf96", lamp)) + `<circle cx="${n(lerp(dx0, dx1, 0.86))}" cy="${n(Y(1.02))}" r="${n(0.036 * m)}" fill="#c9a24a" stroke="${INK}" stroke-width="2"/>`;
  back += `<ellipse cx="${n((dx0 + dx1) / 2)}" cy="${fy + 30}" rx="${n((dx1 - dx0) * 0.6)}" ry="46" fill="#ffcf7a" opacity="${op(0.4 * lamp)}" filter="url(#hb-b14)"/>`;
  back += windowNight(X(0.25), Y(2.25), 0.6 * m, 1.7 * m, t, { seed: 3, frost: 0.75 }) + ovalMirror(X(-0.12), Y(1.52), 0.19 * m, 0.29 * m, o.mirror || "", { glass: "#566c9c" }) + sconce(X(-0.46), Y(1.72), m / 100, lamp, t, 1);
  const light = (on = lamp) => dark(X(-0.3), Y(1.3), 1450, 0.62) + tint((1 - on) * 0.3);
  return { back, light, floorY: fy, X, Y, m };
}

// ================================================================ HERO SHOTS
// F1, frame 0, self-animating (0-2.2 s): Eli at the foot of the stairs reaches up and clicks the light off (o.click s); right behind his
// back the long fingers creep round the newel post and the one eye peeks out beside his shoulder. Moves from the first frame.
export function frame0(t = 0, o = {}) {
  const tc = o.click ?? 1.15, on = o.light ?? (t < tc ? 1 - 0.4 * Math.max(0, 1 - Math.abs(t - 0.36) / 0.07) : 0), sd = stairDown(t, { light: on, coats: Math.sin(t * 2.2) * 1.4 * Math.exp(-t * 0.8) }), sp = sd.spots, e = sp.eli, k = e.k;
  const press = Math.max(0, 1 - Math.abs(t - tc) / 0.12), reach = (1 + 0.05 * press) * (1 - ease(clamp((t - tc - 0.25) / 0.5))), after = ease(clamp((t - tc - 0.1) / 0.6)), rest = { x: e.x - 17 * k, y: e.y - 66 * k }, glance = ease(clamp((t - 0.55) / 0.22)) * (1 - ease(clamp((t - 0.95) / 0.2)));
  const el = eli({ x: e.x, y: e.y, k, view: "front", wR: [18.6, -75.5], handR: "grip", fx: lerp(-0.6, -0.05, after) + 0.3 * glance, look: lerp(lerp(-0.8, 0.8, glance), 0, after), lookY: lerp(-0.5, -0.2, after), reachTo: reach > 0.02 ? { x: lerp(rest.x, sp.switch.x, reach), y: lerp(rest.y, sp.switch.y, reach) } : null, tip: Math.min(1, reach) * 0.6,
    blink: clamp(1 - Math.abs(t - 1.02) / 0.08), fear: lerp(0.38, 0.6, after), tilt: lerp(-4, 0, after) }, t);
  const kc = k * 1.18, g = sp.grip, pk = o.peek ?? lerp(0.62, 0.92, ease(clamp(t / 1.4))), lk = ease(clamp((t - 0.7) / 0.4));
  const face = hbFace({ x: e.x + 10.5 * k, y: e.y - 121 * k, k: kc, side: 1, peek: pk, blink: o.blink ?? Math.max(clamp(1 - Math.abs(t - 0.62) / 0.09), clamp(1 - Math.abs(t - 2.0) / 0.1)), look: [lerp(-0.2, -1, lk), lerp(0, 0.6, lk)], tilt: 10 }, t);
  // its arm comes from behind his back, sags at the elbow and goes BEHIND the newel post; the long fingers creep round the post's far edge
  const ext = [0, 1, 2].map((i) => 0.62 + 0.18 * ease(clamp((t - 0.05 - i * 0.12) / 0.45)) - 0.14 * Math.max(0, Math.sin(t * 3.4 - i * 0.9 - 2.4)) * clamp((t - 1) / 0.3));
  const hold = hbHold({ root: { x: e.x + 5 * k, y: e.y - 63 * k }, elbow: { x: lerp(e.x + 17 * k, g.x - g.w / 2, 0.52), y: e.y - 43 * k + Math.sin(t * 2.1) * 4 }, at: { x: g.x, y: g.y }, w: g.w, k: kc * 1.08, ext, thumb: 0.32 + 0.12 * ease(clamp(t / 0.5)) }, t);
  return sd.back + sd.lamp(on) + sd.steps + face.svg + hold.back + sd.rail + hold.front + el.svg + sd.light(on) + face.glow;
}
// "His shadow had two heads": the hall lamp throws Eli's shadow big on the log wall; for a moment a second, narrow, shaggy head rises
// beside his (o.second 0..1) and long fingers lift behind his shoulder (o.reach 0..1). The shadow is the same rig as Eli, so it acts with him.
export function shadowWall(t = 0, o = {}) {
  const second = clamp(o.second ?? 1), e2 = ease(second), reach = clamp(o.reach ?? 0), fy = 1790, sk = 12.4;
  const es = { x: 880, y: fy + 66, k: 5, view: "side", flip: 1, step: o.step ?? 2.3, gait: "walk", fear: 0.4 + 0.6 * second, hunch: second, ...(o.eli || {}) };
  let s = logWall(0, -30, W, fy, { lh: 150, seed: 101 }) + rect(0, fy, W, H - fy, "#7e5536") + rect(0, fy, W, H - fy, "url(#hb-grain)") + rect(0, fy, W, 12, C.logS, 'opacity="0.5"') + rect(0, fy + 44, W, 86, C.runner) + rect(0, fy + 54, W, 9, C.runnerC) + rect(0, fy + 112, W, 9, C.runnerC);
  const sh = eli({ ...es, x: 590, y: fy + 330, k: sk, shadow: 0 }, t);
  let cr = "";
  if (second > 0.03) { const kf = sk * 0.92, hx = sh.head.x, hy = sh.head.y, cx = hx - lerp(4, 22, e2) * sk, cy = hy - lerp(0, 8, e2) * sk, nb = { x: hx - 3 * sk, y: hy + 17 * sk };
    cr += `<path d="M${f(cx + 1.5 * sk)},${f(cy + 12 * sk)} Q${f((cx + nb.x) / 2 - 3 * sk)},${f(nb.y - sk)} ${f(nb.x)},${f(nb.y)}" stroke="#000" stroke-width="${f(8.5 * sk)}" stroke-linecap="round" fill="none"/>` + hbFace({ x: cx + 5.6 * kf, y: cy, k: kf, side: -1, peek: 1, tilt: (o.tilt ?? 16) * e2, glow: 0, body: 0, hairLen: 0.7 }, t).svg; }
  if (reach > 0.03) cr += hbArm({ root: { x: sh.head.x - 8 * sk, y: sh.head.y + 30 * sk }, wrist: { x: sh.head.x + lerp(-2, 8.5, ease(reach)) * sk, y: sh.head.y + lerp(26, 19, ease(reach)) * sk }, k: sk * 0.9, curl: 0.62 + 0.2 * Math.sin(t * 2.4), bend: 1, shadow: 0 }, t).svg;
  s += `<g transform="skewX(-4)"><g filter="url(#hb-sil)">${cr}${sh.svg}</g></g>`;
  return s + eli(es, t).svg + dark(1000, 1150, 1500, 0.55) + glow(1140, 900, 900, "warm", 0.55);
}
// the old hall mirror: Eli from behind, his face in the glass, the empty hall behind him; then one pale eye leans out from behind his own
// head (o.peek 0..1). o { blink, look [x, y], hiss, eli { fear, look, blink, open } }
export function mirrorShot(t = 0, o = {}) {
  const peek = clamp(o.peek ?? 0), mx = 570, my = 690, rx = 330, ry = 470, rk = 10.4, es = o.eli || {}, fear = es.fear ?? ease(clamp((peek - 0.45) / 0.4)), hxr = mx - 44, hyr = my + 76;
  let ref = rect(mx - rx, my - ry, rx * 2, ry * 2, "#35467f");
  ref += `<polygon points="${mx - rx},${my - ry} ${mx - 112},${my - 230} ${mx - 112},${my + 130} ${mx - rx},${my + ry}" fill="#3b4d88"/><polygon points="${mx + rx},${my - ry} ${mx + 112},${my - 230} ${mx + 112},${my + 130} ${mx + rx},${my + ry}" fill="#2f3f76"/>`;
  for (let i = 1; i < 7; i++) { const v = i / 7; ref += `<path d="M${mx - rx},${n(lerp(my - ry, my + ry, v))} L${mx - 112},${n(lerp(my - 230, my + 130, v))} M${mx + rx},${n(lerp(my - ry, my + ry, v))} L${mx + 112},${n(lerp(my - 230, my + 130, v))}" stroke="#27336a" stroke-width="3" opacity="0.6"/>`; }
  ref += rect(mx - 112, my - 230, 224, 360, "#40539a") + windowNight(mx - 46, my - 180, 92, 170, t, { cols: 2, rows: 2, frost: 0.6, seed: 17 }) + `<polygon points="${mx - 112},${my + 130} ${mx + 112},${my + 130} ${mx + rx + 140},${my + ry} ${mx - rx - 140},${my + ry}" fill="#4a4878"/><polygon points="${mx - 40},${my + 130} ${mx + 40},${my + 130} ${mx + 170},${my + ry} ${mx - 170},${my + ry}" fill="#6a3a62"/>`;
  ref += `<polygon points="${mx + 170},${my - 262} ${mx + 262},${my - 330} ${mx + 262},${my + 330} ${mx + 170},${my + 190}" fill="#232c60"/>` + glow(mx, my - 100, 260, "cool", 0.35);
  let fg = "";
  if (peek > 0.01) { const fc = hbFace({ x: hxr + 12.2 * rk, y: hyr - 6 * rk, k: 11.8, side: 1, peek, blink: o.blink || 0, look: o.look || [-0.9, 0.3], hiss: o.hiss || 0, tilt: 9 }, t); ref += fc.svg; fg = fc.glow; }
  ref += eli({ x: hxr, y: hyr + 124.5 * rk, k: rk, view: "front", fx: 0.1, look: es.look ?? lerp(0.5 * Math.sin(t * 1.3), 0.95, clamp(peek * 2)), lookY: -0.1, fear, blink: es.blink ?? 0, open: es.open ?? 1, hunch: fear * 0.7, shadow: 0 }, t).svg + fg + rect(mx - rx, my - ry, rx * 2, ry * 2, "#8fa6d8", 'opacity="0.1"');
  let s = logWall(0, -30, W, H, { lh: 150, seed: 91 }) + sconce(70, 520, 9.5, 1, t, 1) + ovalMirror(mx, my, rx, ry, ref, {});
  s += eli({ x: 500, y: 1440 + 124.5 * 17.5, k: 17.5, view: "back", shadow: 0, hunch: fear * 0.8, nape: fear, hairLift: fear * 0.3 }, t).svg;
  return s + dark(420, 760, 1500, 0.6) + glow(200, 500, 640, "warm", 0.4);
}
// ECU, the back of his neck: the hair lifts in a breath from behind, the neck hairs rise
export function neckClose(t = 0, o = {}) {
  const lift = o.lift ?? 0.8, nape = o.nape ?? 1, k = 25;
  const e = eli({ x: 540, y: 840 + 124.5 * k, k, view: "back", hairLift: lift, nape, hunch: 0.5 * nape, shadow: 0, fear: 0.6 }, t);
  return logWall(0, -30, W, H, { lh: 220, seed: 111 }) + tint(0.5) + e.svg + dark(760, 760, 1500, 0.6) + glow(960, 360, 760, "cool", 0.5) + breath(e.nape.x - 60, e.nape.y + 150, 250, t, (o.breath ?? 1) * 0.4, 3);
}
// "Something hissed... and let go": Eli in Grandpa's doorway with the open jug; the long fingers snap back off his shoulder into the dark
// stairwell (o.retreat 0..1), the sliver of mouth hisses (o.hiss 0..1)
export function snapBack(t = 0, o = {}) {
  const ret = clamp(o.retreat ?? 0), hiss = o.hiss ?? 1, fy = 1680, k = 7.4, ex = 770, id = `hbk${UID++}`, dkc = "#232c5e";
  let s = logWall(0, -30, W, fy, { lh: 110, seed: 121 }) + rect(0, fy, W, H - fy, "#7e5536") + rect(0, fy, W, H - fy, "url(#hb-grain)") + rect(0, fy, W, 12, C.logS, 'opacity="0.5"');
  s += rect(96, 236, 498, fy - 236, "#4f3524", `stroke="${INK}" stroke-width="3"`) + rect(136, 276, 418, fy - 276, dkc) + rect(136, fy - 150, 418, 150, "#2c3668") + glow(240, 520, 230, "cool", 0.4);
  s += `<path d="M150,${fy - 420} L420,${fy - 760} L420,${fy - 700} L150,${fy - 360} Z" fill="#2f3a70"/>` + [200, 270, 340].map((x) => rect(x, fy - 420 - (x - 150) * 1.26 + 40, 14, 330, "#2f3a70")).join("");
  const face = hbFace({ x: 232, y: 720, k: 9.6, side: 1, peek: 0.85, blink: 0.3, hiss, look: [1, 0.3], retreat: ret, fade: { x0: 176, x1: 300 } }, t);
  const el = eli({ x: ex, y: fy + 120, k, view: "front", hold: "jug", cork: 1, fear: 0.8, fx: -0.3, look: -0.9, hunch: 0.7 }, t);
  const arm = hbArm({ root: { x: 150, y: el.shL.y + 30 }, wrist: { x: el.shL.x - 3 * k, y: el.shL.y - 3 * k }, k: 9.4, curl: 0.4, bend: 1, bendArm: -0.22, retreat: ret, shadow: 0 }, t);
  s += face.svg + arm.svg + `<defs><linearGradient id="${id}" x1="0" x2="1"><stop offset="0.2" stop-color="${dkc}"/><stop offset="1" stop-color="${dkc}" stop-opacity="0"/></linearGradient></defs>` + rect(136, 276, 418, fy - 276, `url(#${id})`);
  s += el.svg + hbFingers({ x: el.shL.x + 2.5 * k, y: el.shL.y - 6.6 * k, rot: 78, k: 9.4, ext: 1, retreat: ret, droop: -0.6 }, t);
  return s + dark(760, 1050, 1500, 0.6) + glow(1000, 700, 800, "warm", 0.45) + face.glow + wisps(ex + 3.5 * k, fy + 120 - 93 * k, 210, t, 1);
}
