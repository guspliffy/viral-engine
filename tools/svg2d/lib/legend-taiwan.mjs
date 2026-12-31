// Legend (Ghost Month night, Taiwan): the old lane in the seventh month (qilou arcades, tangled wires, red lanterns,
// offering tables, the gold-paper burner, the gate of the underworld far down the lane in the fog), Ah-ma's front room
// with the family altar, the river bank on lantern night, the grown narrator's desk; the boy (three little fires),
// Ah-ma, the girl in red, the good brothers, the narrator, the pale hand in the red sleeve, props (red envelope, flames).
// Design by Opus 5.5 (29 Nov, Jonny: "Opus does the design, Fable reviews"), built on Fable's conventions in
// legend-korea.mjs: metres, X right, Y up, Z into the picture, P(c, X, Y, Z); characters in cm, feet at 0, up = -y.
// Every frame: L.resetIds(); TW.resetIds(); TW.mood(m); then TW.defs(), layers, TW.grade(), TW.vignette().
// Nothing uses Math.random or a clock: all flicker is seeded by t, frames render in any order.
// Colour: set colours are multiplied by the mood's set light, cast colours by its key light; light sources (lanterns,
// fire, the three fires, altar lamps, monitor) keep their own colour. Warm gold = the living, cold jade = the dead.
//
// API
//   MOOD { night: 0, inside: 1, river: 2, dawn: 3, modern: 4 }; mood(m) a name or number (fractions blend), mood(a, b, u)
//   defs(), grade(), vignette(), resetIds()
//   lane(c, t, { gate 0..1 (the far gate opens), ghosts [{ X, Z, ph, bow, a }], burner 0..1 (fire in the barrel),
//                table 0|1 (the offering table on the left), env: null | { X, Z, hair 0..1, lift 0..1 }, steps 0..1 (wet
//                footprints glint behind the boy), fog 0..1, lanterns 0..1 }) -> { back, front }
//     LANE = places + cam.back (FRAME 0, low behind the boy), wide, table, ground (the envelope close), behind (looking
//            back up the lane: the empty street behind him)
//   home(c, t, { lamps 0..1 (red altar lamps), dawn 0..1 (grey window light), door 0..1 (iron door open), smoke 0..1,
//                env 0|1 (the envelope on the altar), food 0|1 }) -> { back, front }   HOME cam.room, door, altar, close
//   river(c, t, { lanterns 0..1, down 0|1 (camera looks down into the water), reflect: null | { boy 0..1, girl 0..1 } })
//       -> { back, front }   RIVER cam.bank, down
//   room(c, t, { monitor 0..1, lamp 0..1, env 0|1 (the old red envelope on the desk) }) -> { back, front }   ROOM cam.desk, close
//   boy(c, st, t) -> { svg, face, head, fires { head, l, r } (screen px), hand, k }
//     st: { X, Y, Z, dir 1|-1, view 0 (back) .. 1 (front 3/4; between = the whole body turning), head 0..1 (back view:
//           head turned to profile over the shoulder), fires [head, left, right] each 0..1, out [h, l, r] 0..1 (a fire
//           just went out: smoke curls up), walk phase | run phase, stop 0..1 (frozen mid-step), pick 0..1 (crouches,
//           hand to the ground), hold 0|1 (envelope in hand), shock, worry, talk, blink, look, whistle 0..1, grin }
//   ahma(c, st, t) -> { svg, face, hand, k }   st: { X, Z, dir, talk, blink, look, count 0..4 (fingers raised),
//           incense 0..1 (three sticks held in both hands), bow 0..1, env 0..1 (envelope in her hands), stern, smile }
//   girl(c, st, t) -> { svg, face, hand, k }   st: { X, Z, dir, bow 0..1, reach 0..1 (arm out to tap), fade 0..1,
//           part 0..1 (the hair parts: one eye shows), glow 0..1 (cold rim), hover cm }
//   ghosts(c, list, t) -> svg (the good brothers: pale, faceless, quiet)
//   narrator(c, st, t) -> { svg, face, shoulder { l, r } (screen px), k }   st: { X, Z, fire 0..1 (right shoulder), head 0..1 }
//   hand(x, y, k, { tap 0..1, rot deg, sleeve cm, fade }) the pale hand in the red sleeve, k px per cm, origin = fingertip
//   fire(x, y, k, size 0..1, t, seed) one little fire (k px per cm), smoke(x, y, k, u, seed) the curl after it goes out
//   envelope(x, y, k, { rot, hair 0..1, open 0..1, old 0..1 })   k px per cm, origin = the middle
import { W, H, INK, n, lerp, clamp, hash, mix, P, PAL, defs as baseDefs, place, toScreen, limb, eye, headPath, talkMouth } from "./legend.mjs";

const NEAR = 0.3;
const vis = (c, Z) => Z - c.z > NEAR;
const pt = (p) => `${n(p.x)},${n(p.y)}`;
const jit = (seed, amp = 1) => (hash(seed) * 2 - 1) * amp;
const LW = (k) => n(Math.min(3, Math.max(0.7, k * 0.011)));
const blob = (a) => { const m = a.map((p, i) => { const q = a[(i + 1) % a.length]; return { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }; }); return `M${pt(m[m.length - 1])} ` + a.map((p, i) => `Q${pt(p)} ${pt(m[i])}`).join(" ") + " Z"; };
const ring = (x, y, r, seed, wob = 0.07, N = 16, sq = 1) => blob(Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2, rr = r * (1 + jit(seed + i, wob)); return { x: x + Math.cos(a) * rr, y: y + Math.sin(a) * rr * sq }; }));
const shp = (d, fill, lw = 1, extra = "") => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${lw}" stroke-linejoin="round" ${extra}/>`;
const flat = (d, fill, extra = "") => `<path d="${d}" fill="${fill}" stroke="none" ${extra}/>`;
const ln = (d, col, w, extra = "") => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const ell = (x, y, rx, ry, fill, extra = "") => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}" ${extra}/>`;
function board(c, X, Y, Z, size = 1) { const p = P(c, X, Y, Z), k = p.s * size; return { p, k, lw: LW(k), x: (x) => p.x + x * k, y: (y) => p.y - y * k, pt: (x, y) => `${n(p.x + x * k)},${n(p.y - y * k)}` }; }
const rect = (b, x0, y0, x1, y1) => `M${b.pt(x0, y0)} L${b.pt(x1, y0)} L${b.pt(x1, y1)} L${b.pt(x0, y1)} Z`;
// a quad on a side wall (plane X = const) from Z0..Z1, Y0..Y1, projected
const sideQ = (c, X, Z0, Z1, Y0, Y1) => { const a = P(c, X, Y0, Z0), b = P(c, X, Y0, Z1), d = P(c, X, Y1, Z1), e = P(c, X, Y1, Z0); return `M${pt(a)} L${pt(b)} L${pt(d)} L${pt(e)} Z`; };
const floorQ = (c, X0, X1, Z0, Z1, Y = 0) => `M${pt(P(c, X0, Y, Z0))} L${pt(P(c, X1, Y, Z0))} L${pt(P(c, X1, Y, Z1))} L${pt(P(c, X0, Y, Z1))} Z`;
function lightBlobs(x, y, radii, col, alphas, seed, sq = 1) { return radii.map((r, j) => flat(ring(x, y, r, seed + j * 31, 0.08, 18, sq), col, `opacity="${n(alphas[j])}" style="mix-blend-mode:screen"`)).join(""); }
function spline(a, closed = true) {
  const N = a.length, g = (i) => closed ? a[(i + N) % N] : a[Math.max(0, Math.min(N - 1, i))];
  let d = `M${n(a[0][0])},${n(a[0][1])}`;
  for (let i = 0; i < (closed ? N : N - 1); i++) { const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2); d += ` C${n(p1[0] + (p2[0] - p0[0]) / 6)},${n(p1[1] + (p2[1] - p0[1]) / 6)} ${n(p2[0] - (p3[0] - p1[0]) / 6)},${n(p2[1] - (p3[1] - p1[1]) / 6)} ${n(p2[0])},${n(p2[1])}`; }
  return d + (closed ? " Z" : "");
}
function ribbon(cs, ws) {
  const A = [], B = [];
  cs.forEach((p, i) => { const a = cs[Math.max(0, i - 1)], b = cs[Math.min(cs.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = ws[i] / 2; A.push([p[0] - dy / l * w, p[1] + dx / l * w]); B.push([p[0] + dy / l * w, p[1] - dx / l * w]); });
  return spline([...A, ...B.reverse()], true);
}
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mul = (a, b) => { const A = hex(a), B = hex(b); return "#" + A.map((v, i) => Math.round(v * B[i] / 255).toString(16).padStart(2, "0")).join(""); };
const fl = (t, seed = 0, amt = 1) => 1 + amt * (0.06 * Math.sin(t * 9 + seed) + 0.045 * Math.sin(t * 14.3 + 1 + seed * 2) + 0.03 * Math.sin(t * 23.1 + 2 + seed * 3));

// ---------------------------------------------------------------- colour: one mood
// Ghost Month night is NOT the usual blue: a sickly jade-teal night (the dead) cut by lantern red and fire gold (the living).
export const MOOD = { night: 0, inside: 1, river: 2, dawn: 3, modern: 4 };
const MD = [
  { sky: ["#03121a", "#072630", "#0e3a40", "#1b5050"], far: ["#0b2a30", "#081e24"], light: "#9cc4c8", set: "#6f9aa6", tint: "#cfe9e4", vig: "#010a0c", fog: "#5fa89a", fogA: 0.22, star: 0.25, dark: 1 },
  { sky: ["#12060a", "#1e0a0e", "#2a0e12", "#361418"], far: ["#2a0e12", "#1e0a0e"], light: "#f0a28e", set: "#b8706a", tint: "#ffd4c6", vig: "#120204", fog: "#c0504a", fogA: 0.06, star: 0, dark: 0.9 },
  { sky: ["#060a20", "#10163a", "#1e2456", "#2e3270"], far: ["#141a40", "#0c1230"], light: "#a6acd8", set: "#6670a8", tint: "#d8dcff", vig: "#020312", fog: "#7a80c0", fogA: 0.14, star: 0.6, dark: 1 },
  { sky: ["#3c4a6a", "#6a7896", "#b8a6b4", "#e8c6bc"], far: ["#7c8aa6", "#5e6c8c"], light: "#efdcd6", set: "#d8c6c4", tint: "#fff0ec", vig: "#20202e", fog: "#e8d8d8", fogA: 0.12, star: 0, dark: 0.25 },
  { sky: ["#05070e", "#0a0e1c", "#10162a", "#161e38"], far: ["#101626", "#0a0e1a"], light: "#9eb0e0", set: "#5c6894", tint: "#d8e2ff", vig: "#020308", fog: "#4c5a8c", fogA: 0.05, star: 0, dark: 0.9 },
];
export const M = {};
let UID = 0;
export function resetIds() { UID = 0; }
const mixV = (a, b, u) => Array.isArray(a) ? a.map((x, i) => mixV(x, b[i], u)) : typeof a === "number" ? lerp(a, b, u) : mix(a, b, u);
export function mood(m = 0, to = null, u = 0) {
  const ix = (v) => Math.max(0, Math.min(4, typeof v === "string" ? MOOD[v] : v));
  let a = ix(m), b, f;
  if (to != null) { b = ix(to); f = clamp(u); } else { f = a - Math.floor(a); a = Math.floor(a); b = Math.min(4, a + 1); }
  for (const k in MD[0]) M[k] = mixV(MD[a][k], MD[b][k], f);
  PAL.tw = { sky: [M.sky[0], M.sky[1], M.sky[2], M.sky[3], M.sky[3]], fog: M.far[0], fogC: M.fog, hills: M.far, pag: M.far, moon: false, stars: false };
  return M;
}
mood(0);
export const LIGHT = { fire: "#ffb04a", fireL: "#ffe9a8", gold: "#ffcf6a", lantern: "#ff4a36", lanternL: "#ff9a6a", jade: "#8fe8cc", jadeL: "#d8fff0", altar: "#ff3a2a", screen: "#bcd4ff" };
const S_ = (col) => mul(col, M.set);
const T_ = (col, warm = 0) => mul(col, warm > 0 ? mix(M.light, "#ffc89a", warm) : M.light);
export function defs() {
  return baseDefs("tw") + `<defs>
  <radialGradient id="vgt" cx="0.5" cy="0.5" r="0.8"><stop offset="0.45" stop-color="${M.vig}" stop-opacity="0"/><stop offset="1" stop-color="${M.vig}" stop-opacity="0.72"/></radialGradient>
  <radialGradient id="softt"><stop offset="0" stop-color="#02060a" stop-opacity="0.6"/><stop offset="1" stop-color="#02060a" stop-opacity="0"/></radialGradient>
  <radialGradient id="fireg"><stop offset="0" stop-color="#fff2c0" stop-opacity="0.9"/><stop offset="0.25" stop-color="#ffc65a" stop-opacity="0.45"/><stop offset="1" stop-color="#ff8a2a" stop-opacity="0"/></radialGradient>
  <radialGradient id="redg"><stop offset="0" stop-color="#ff7a5a" stop-opacity="0.7"/><stop offset="0.35" stop-color="#ff3a2a" stop-opacity="0.28"/><stop offset="1" stop-color="#ff2a1a" stop-opacity="0"/></radialGradient>
  <radialGradient id="jadeg"><stop offset="0" stop-color="#d8fff0" stop-opacity="0.75"/><stop offset="0.35" stop-color="#8fe8cc" stop-opacity="0.3"/><stop offset="1" stop-color="#5fc8a8" stop-opacity="0"/></radialGradient>
  <radialGradient id="scrg"><stop offset="0" stop-color="#dfe8ff" stop-opacity="0.6"/><stop offset="1" stop-color="#9ab4ff" stop-opacity="0"/></radialGradient>
  <linearGradient id="smokeg" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#d8d4cc" stop-opacity="0.55"/><stop offset="1" stop-color="#d8d4cc" stop-opacity="0"/></linearGradient>
  <linearGradient id="ghostf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd8c8"/><stop offset="0.55" stop-color="#9fd8c8"/><stop offset="0.86" stop-color="#9fd8c8" stop-opacity="0"/></linearGradient>
  <filter id="gblur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter>
  <filter id="gblur2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.4"/></filter>
  <filter id="ripple" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.004 0.06" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="26"/></filter>
</defs>`;
}
export const grade = () => `<rect width="${W}" height="${H}" fill="${mix("#ffffff", M.tint, 0.45)}" style="mix-blend-mode:multiply"/>`;
export const vignette = () => `<rect width="${W}" height="${H}" fill="url(#vgt)"/>`;
const shadow = (p, w) => `<ellipse cx="${n(p.x)}" cy="${n(p.y)}" rx="${n(w * p.s)}" ry="${n(w * 0.2 * p.s)}" fill="url(#softt)"/>`;
export const glowAt = (x, y, r, id, a = 1) => glow(x, y, r, id, a);
const glow = (x, y, r, id, a = 1) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="url(#${id})" opacity="${n(a)}" style="mix-blend-mode:screen"/>`;

// ---------------------------------------------------------------- the three little fires
// one fire, k px per cm, origin = its base; size 0..1 (0 = out). Gold, alive, a white heart; it leans and licks.
// o.min = smallest height in px (Fable: 110 px everywhere, so a fire reads even in a wide), o.lean = deg it leans
// away (from a reaching hand), o.jade 0..1 = its base turns cold jade (something takes it)
export function fire(x, y, k, size = 1, t = 0, seed = 0, o = {}) {
  const s = clamp(size); if (s < 0.03) return "";
  k = Math.max(k, (o.min ?? 0) / 9);
  const h = 9 * s * fl(t * 1.3, seed, 1.6), w = 3.4 * s, lean = Math.sin(t * 3.1 + seed * 2) * 1.2 * s, lick = Math.sin(t * 11 + seed) * 0.6 * s, jd = clamp(o.jade || 0);
  const P2 = (px, py) => `${n(x + px * k)},${n(y + py * k)}`;
  if (o.lean) return `<g transform="rotate(${n(o.lean)} ${n(x)} ${n(y)})">` + fire(x, y, k, s, t, seed, { min: 0, jade: jd }) + `</g>`;
  const outer = `M${P2(0, 0.6)} C${P2(-w * 1.1, 0.4)} ${P2(-w * 1.05, -h * 0.45)} ${P2(-w * 0.35 + lean * 0.4, -h * 0.72)} C${P2(-w * 0.1 + lean, -h * 0.88)} ${P2(lean * 1.2 + lick, -h * 0.98)} ${P2(lean * 1.4 + lick, -h)} C${P2(lean * 0.9, -h * 0.82)} ${P2(w * 0.5 + lean * 0.5, -h * 0.68)} ${P2(w * 0.8, -h * 0.4)} C${P2(w * 1.15, -h * 0.1)} ${P2(w * 0.9, 0.5)} ${P2(0, 0.6)} Z`;
  const inner = `M${P2(0, 0.2)} C${P2(-w * 0.55, 0.1)} ${P2(-w * 0.5, -h * 0.35)} ${P2(lean * 0.6, -h * 0.62)} C${P2(w * 0.45 + lean * 0.3, -h * 0.35)} ${P2(w * 0.5, 0.1)} ${P2(0, 0.2)} Z`;
  return glow(x, y - h * 0.4 * k, 16 * s * k, "fireg", 0.9) + (jd > 0.02 ? glow(x, y, 9 * s * k, "jadeg", jd) : "") + `<path d="${outer}" fill="#ffb02e" stroke="#c2581e" stroke-width="${n(Math.max(0.6, 0.25 * k))}" stroke-linejoin="round"/>` +
    `<path d="${inner}" fill="#fff3c4"/>` + (jd > 0.02 ? ell(x, y - 0.2 * k * s, w * 0.85 * k, w * 0.5 * k, "#7fd6c2", `opacity="${n(0.9 * jd)}"`) : "") + ell(x, y - 0.6 * k * s, w * 0.28 * k, w * 0.38 * k, "#ffffff", `opacity="0.85"`);
}
// the thin grey curl after a fire goes out, u 0..1 (rises, thins, fades)
export function smoke(x, y, k, u, seed = 0) {
  const a = clamp(1 - u); if (u <= 0 || a < 0.03) return "";
  const pts = Array.from({ length: 2 + Math.min(5, Math.ceil(u * 14)) }, (_, i) => [x + Math.sin(i * 1.3 + seed + u * 4) * (1.5 + i * 0.8) * k, y - (i * 3.4 + u * 10) * k]);
  return ln(spline(pts, false), "#d8d8d4", Math.max(1.2, 0.7 * k), `opacity="${n(0.75 * a)}"`) + ln(spline(pts.slice(2), false), "#ffffff", Math.max(0.6, 0.3 * k), `opacity="${n(0.4 * a)}"`);
}

// ---------------------------------------------------------------- props
// the red envelope (hongbao): plain red, a thin gold border, no writing; banknote corners and one long black hair
export function envelope(x, y, k, o = {}) {
  const rot = o.rot ?? 0, old = clamp(o.old || 0), red = mix(mix("#d8202a", "#8a2a2a", old), "#000000", 0), gold = mix("#f2c24a", "#b08a4a", old), hair = clamp(o.hair ?? 1), op = clamp(o.open || 0);
  let s = `<g transform="translate(${n(x)},${n(y)}) rotate(${n(rot)}) scale(${n(k * 100) / 100})">`;
  if (op > 0.02 || o.notes) s += `<path d="M-5.6,-5 L5.8,-5.6 L6.2,${n(-5.6 - 4 * Math.max(op, 0.5))} L-5.2,${n(-5 - 4.6 * Math.max(op, 0.5))} Z" fill="#3a6ea8" stroke="${INK}" stroke-width="0.25"/><path d="M-3.6,${n(-6 - 3 * Math.max(op, 0.5))} l2.4,0 M1.2,${n(-6.4 - 3 * Math.max(op, 0.5))} l3,0" stroke="#4a6a8a" stroke-width="0.35"/>`;
  s += `<path d="M-6.4,-8.2 L6.4,-8.2 L6.4,8.2 L-6.4,8.2 Z" fill="${red}" stroke="${INK}" stroke-width="0.35" stroke-linejoin="round"/>` +
    `<path d="M-5.6,-7.4 L5.6,-7.4 L5.6,7.4 L-5.6,7.4 Z" fill="none" stroke="${gold}" stroke-width="0.3"/>` +
    `<path d="M-6.4,-8.2 L0,-3.4 L6.4,-8.2" fill="${mix(red, "#000000", 0.18)}" stroke="${INK}" stroke-width="0.3" stroke-linejoin="round"/>` +
    `<circle cx="0" cy="1.6" r="2" fill="none" stroke="${gold}" stroke-width="0.3"/>` + (old ? `<path d="M-6,3 Q-2,2.4 2,3.6 M-4,-1 L-1,-0.4" stroke="${mix(red, "#000000", 0.35)}" stroke-width="0.25" fill="none"/>` : "");
  if (hair > 0.02) s += `<path d="M2.2,-3.6 C8,-2.4 10.6,2.6 9.4,6.6 C8.6,9.4 11.6,11.2 13.6,9.6 C15.2,8.2 14,5.8 ${n(12.4 - hair)},${n(6.8 + hair)}" stroke="#0a0808" stroke-width="${o.hairW ?? 0.32}" fill="none" stroke-linecap="round" opacity="${n(hair)}"/>`;
  // shine: a thin wet highlight along the hair so it reads on red (Sol r1)
  if (hair > 0.02 && o.shine) s += `<path d="M2.6,-3.9 C8.2,-2.8 10.8,2.2 9.7,6.3 C9,9 11.6,10.7 13.4,9.2" stroke="#c8c4d8" stroke-width="${n((o.hairW ?? 0.32) * 0.45)}" fill="none" stroke-linecap="round" opacity="${n(hair * o.shine)}"/>`;
  return s + `</g>`;
}
// incense: n sticks from (x, y) up at angle; ember tips glow; smoke ribbons
function incense(x, y, k, o = {}) {
  const N = o.n ?? 3, len = (o.len ?? 26) * k, ang = (o.rot ?? 0) * Math.PI / 180, t = o.t || 0;
  let s = "";
  for (let i = 0; i < N; i++) {
    const a = ang + (i - (N - 1) / 2) * 0.09, ex = x + Math.sin(a) * len, ey = y - Math.cos(a) * len;
    s += ln(`M${n(x)},${n(y)} L${n(ex)},${n(ey)}`, "#b05a36", Math.max(1, 0.45 * k)) + ln(`M${n(x)},${n(y)} L${n(lerp(x, ex, 0.3))},${n(lerp(y, ey, 0.3))}`, "#d8a040", Math.max(1.2, 0.6 * k)) +
      `<circle cx="${n(ex)}" cy="${n(ey)}" r="${n(Math.max(1.4, 0.5 * k))}" fill="#ff7a3a"/>` + glow(ex, ey, 3 * k, "fireg", 0.6);
    if (o.smoke !== 0) { const pts = Array.from({ length: 6 }, (_, j) => [ex + Math.sin(j * 0.9 + t * 1.4 + i * 2) * (j * 1.1 + 0.4) * k, ey - (j * 7 + ((t * 6 + i * 3) % 7)) * k]); s += ln(spline(pts, false), "#e8e4dc", Math.max(1, 0.5 * k), `opacity="${n(0.35 * (o.smoke ?? 1))}"`); }
  }
  return s;
}

// ---------------------------------------------------------------- sky strip, wires, lanterns
function skyBack(c, t) {
  const hy = P(c, 0, 0, 4000).y;
  let s = `<rect width="${W}" height="${H}" fill="${M.sky[0]}"/>`;
  [0.35, 0.62, 0.86].forEach((f, i) => { s += `<rect x="0" y="${n(hy * f)}" width="${W}" height="${n(H)}" fill="${M.sky[i + 1]}"/>`; });
  if (M.star > 0.02) for (let i = 0; i < 40; i++) s += `<circle cx="${n(hash(i * 3.1) * W)}" cy="${n(hash(i * 7.7 + 2) * hy * 0.8)}" r="${n(0.8 + hash(i + 0.4) * 1.4)}" fill="#e6fff8" opacity="${n((0.4 + 0.5 * Math.sin(t * 1.3 + i)) * M.star)}"/>`;
  // low cloud lit from below by the city: jade at night, rose at dawn
  [[0.25, 0.5, 300], [0.75, 0.7, 380], [0.5, 0.3, 240]].forEach(([fx, fy, r], i) => { s += flat(ring(((fx * W + t * 5 * (i + 1)) % (W + 700)) - 150, hy * fy, r, 20 + i, 0.16, 14, 0.14), mix(M.sky[3], M.fog, 0.4), `opacity="0.45"`); });
  return { svg: s, hy };
}
function pot(p, kk, seed, big = 1) {
  const w = 12 * big, h = 13 * big, x = p.x, y = p.y, lw = n(Math.max(0.5, 0.35 * kk));
  let s = `<path d="M${n(x - w * 0.5 * kk)},${n(y - h * kk)} L${n(x + w * 0.5 * kk)},${n(y - h * kk)} L${n(x + w * 0.36 * kk)},${n(y)} L${n(x - w * 0.36 * kk)},${n(y)} Z" fill="${S_("#a8583a")}" stroke="${INK}" stroke-width="${lw}"/>` + flat(`M${n(x - w * 0.55 * kk)},${n(y - h * kk)} L${n(x + w * 0.55 * kk)},${n(y - h * kk)} L${n(x + w * 0.55 * kk)},${n(y - (h - 2.4 * big) * kk)} L${n(x - w * 0.55 * kk)},${n(y - (h - 2.4 * big) * kk)} Z`, S_("#c06a46"));
  const N = 7 + Math.floor(hash(seed) * 4);
  for (let i = 0; i < N; i++) { const a = -80 + (i / (N - 1)) * 160 + jit(seed + i, 12), L = (14 + hash(seed * 3 + i) * 14) * big, r = a * Math.PI / 180, ex = x + Math.sin(r) * L * kk, ey = y - h * kk - Math.cos(r) * L * kk;
    s += `<path d="M${n(x)},${n(y - h * kk)} Q${n((x + ex) / 2 - Math.cos(r) * 4 * big * kk)},${n((y - h * kk + ey) / 2 - Math.sin(r) * 2 * big * kk)} ${n(ex)},${n(ey)} Q${n((x + ex) / 2 + Math.cos(r) * 4 * big * kk)},${n((y - h * kk + ey) / 2 + Math.sin(r) * 2 * big * kk)} ${n(x)},${n(y - h * kk)} Z" fill="${S_(i % 2 ? "#3e7a4a" : "#56925a")}" stroke="${INK}" stroke-width="${lw}"/>`; }
  return s;
}
function shirt(c, X, Y, Z, col, seed, t) {
  if (!vis(c, Z)) return "";
  const b = board(c, X, Y, Z), k = b.k / 100, sw = Math.sin(t * 1.3 + seed) * 2, x = (v) => n(b.p.x + (v + sw * 0.3) * k), y = (v) => n(b.p.y + v * k);
  return `<path d="M${x(-10)},${y(0)} L${x(-22)},${y(8)} L${x(-18)},${y(16)} L${x(-12)},${y(12)} L${n(b.p.x + (-12 + sw) * k)},${y(48)} L${n(b.p.x + (12 + sw) * k)},${y(48)} L${x(12)},${y(12)} L${x(18)},${y(16)} L${x(22)},${y(8)} L${x(10)},${y(0)} Q${x(0)},${y(5)} ${x(-10)},${y(0)} Z" fill="${S_(col)}" stroke="${INK}" stroke-width="${n(Math.max(0.5, 0.4 * k))}"/>`;
}
// a sagging cable between two world points
function cable(c, A, B, sag, col, w) {
  const a = P(c, ...A), b = P(c, ...B); if (!vis(c, Math.min(A[2], B[2]))) return "";
  const m = P(c, (A[0] + B[0]) / 2, (A[1] + B[1]) / 2 - sag, (A[2] + B[2]) / 2);
  return ln(`M${pt(a)} Q${n(2 * m.x - (a.x + b.x) / 2)},${n(2 * m.y - (a.y + b.y) / 2)} ${pt(b)}`, col, w);
}
// one red paper lantern, world point = its top
function lantern(c, X, Y, Z, t, seed, on = 1) {
  if (!vis(c, Z)) return "";
  const b = board(c, X, Y, Z), k = b.k / 100, sw = Math.sin(t * 1.1 + seed) * 2.5, r = 16, h = 30;
  const cx = b.p.x + sw * k, top = b.p.y, f = fl(t, seed, 0.8) * on, red = mix("#4a100e", "#a81c1a", 0.35 + 0.65 * on), lit = mix(red, "#ff8a6a", 0.35 * on);
  const body = `M${n(cx - r * 0.55 * k)},${n(top + 4 * k)} C${n(cx - r * 1.1 * k)},${n(top + 9 * k)} ${n(cx - r * 1.1 * k)},${n(top + (h - 6) * k)} ${n(cx - r * 0.55 * k)},${n(top + (h - 2) * k)} L${n(cx + r * 0.55 * k)},${n(top + (h - 2) * k)} C${n(cx + r * 1.1 * k)},${n(top + (h - 6) * k)} ${n(cx + r * 1.1 * k)},${n(top + 9 * k)} ${n(cx + r * 0.55 * k)},${n(top + 4 * k)} Z`;
  let s = glow(cx, top + h * 0.5 * k, 80 * k * f, "redg", 0.42 * on) + `<path d="${body}" fill="${red}" stroke="${INK}" stroke-width="${n(Math.max(0.6, 0.6 * k))}"/>` +
    flat(`M${n(cx - r * 0.25 * k)},${n(top + 6 * k)} C${n(cx - r * 0.6 * k)},${n(top + 11 * k)} ${n(cx - r * 0.6 * k)},${n(top + (h - 8) * k)} ${n(cx - r * 0.2 * k)},${n(top + (h - 4) * k)} L${n(cx + r * 0.3 * k)},${n(top + (h - 4) * k)} C${n(cx + r * 0.65 * k)},${n(top + (h - 8) * k)} ${n(cx + r * 0.65 * k)},${n(top + 11 * k)} ${n(cx + r * 0.3 * k)},${n(top + 6 * k)} Z`, lit, `opacity="${n(0.85 * on)}"`);
  for (let i = 1; i < 4; i++) { const yy = top + (4 + i * (h - 6) / 4) * k; s += ln(`M${n(cx - r * 1.02 * k)},${n(yy)} Q${n(cx)},${n(yy + 2.4 * k)} ${n(cx + r * 1.02 * k)},${n(yy)}`, mix(red, "#000000", 0.35), Math.max(0.5, 0.4 * k), `opacity="0.7"`); }
  s += `<rect x="${n(cx - r * 0.6 * k)}" y="${n(top)}" width="${n(r * 1.2 * k)}" height="${n(4 * k)}" fill="#c89a3a" stroke="${INK}" stroke-width="${n(Math.max(0.5, 0.4 * k))}"/><rect x="${n(cx - r * 0.6 * k)}" y="${n(top + (h - 2) * k)}" width="${n(r * 1.2 * k)}" height="${n(4 * k)}" fill="#c89a3a" stroke="${INK}" stroke-width="${n(Math.max(0.5, 0.4 * k))}"/>` +
    ln(`M${n(cx)},${n(top + (h + 2) * k)} l0,${n(9 * k)}`, "#e8b04a", Math.max(0.8, 1.2 * k));
  return s;
}

// ---------------------------------------------------------------- THE LANE (old town, seventh month)
// The lane runs into the picture (+Z). Arcade fronts (qilou) at X = +-LANE.wall, shop backs at +-LANE.shop.
export const LANE = { wall: 3.4, shop: 5.6, floorH: 3.2, table: { X: -2.15, Z: 7.6 }, burner: { X: -1.05, Z: 9.8 }, boy: { X: 0.15, Z: 2.3 }, env: { X: 0.55, Z: 4.2 }, gateZ: 52,
  cam: { back: { x: 0.12, y: 1.3, z: -0.1, h0: 760 }, wide: { x: 0, y: 1.7, z: -3.5, h0: 1020 }, table: { x: -1.2, y: 1.25, z: 4.4, h0: 960 }, ground: { x: 0.55, y: 0.62, z: 3.35, h0: 700 }, behind: { x: 0.2, y: 1.5, z: -1.2, h0: 1000 }, gate: { x: 0, y: 2.0, z: 34, h0: 1240 } } };
const WALLC = ["#c8b8a0", "#9fb4a8", "#b0a6a0", "#d0c4b0", "#8e9ea4", "#c4ae98"];
function building(c, side, z0, z1, seed, t) {
  const g = side, X = g * LANE.wall, XS = g * LANE.shop, fh = LANE.floorH, nF = 2 + Math.floor(hash(seed) * 2.6), top = fh * (nF + 1) + 0.6, col = S_(WALLC[Math.floor(hash(seed + 1) * WALLC.length)]);
  let s = "";
  // the arcade: the dark shop back (a rolling shutter or a lit shop), the arcade ceiling, the floor step
  const lit = hash(seed + 3) > 0.55, shutter = S_("#7c8488");
  s += flat(sideQ(c, XS, z0, z1, 0, fh), lit ? mix(S_("#3a3026"), "#ffcf8a", 0.35 * M.dark) : S_("#1a2024"));
  if (!lit) for (let i = 1; i < 14; i++) s += ln(`M${pt(P(c, XS, i * 0.2, z0))} L${pt(P(c, XS, i * 0.2, z1))}`, shutter, 1.2, `opacity="0.35"`);
  else s += lightBlobs(P(c, XS, 1.4, (z0 + z1) / 2).x, P(c, XS, 1.4, (z0 + z1) / 2).y, [P(c, XS, 0, (z0 + z1) / 2).s * 1.6], "#ffcf8a", [0.12 * M.dark], seed);
  s += flat(`M${pt(P(c, X, fh, z0))} L${pt(P(c, XS, fh, z0))} L${pt(P(c, XS, fh, z1))} L${pt(P(c, X, fh, z1))} Z`, S_("#2a3034"));
  s += flat(`M${pt(P(c, X, 0.14, z0))} L${pt(P(c, XS, 0.14, z0))} L${pt(P(c, XS, 0.14, z1))} L${pt(P(c, X, 0.14, z1))} Z`, S_("#5c6260"));
  // the upper facade
  s += shp(sideQ(c, X, z0, z1, fh, top), col, 1);
  for (let f = 0; f < nF; f++) {
    const y0 = fh + f * fh + 0.9, y1 = y0 + 1.5, wl = hash(seed * 7 + f) > 0.62;
    [[0.15, 0.45], [0.55, 0.85]].forEach(([a, b2], j) => {
      const za = lerp(z0, z1, a), zb = lerp(z0, z1, b2), on = wl && j === (f % 2);
      s += shp(sideQ(c, X, za, zb, y0, y1), on ? mix("#ffd08a", "#ffb060", hash(seed + f)) : S_("#24343a"), 0.8);
      if (on) s += lightBlobs(P(c, X, (y0 + y1) / 2, (za + zb) / 2).x, P(c, X, (y0 + y1) / 2, (za + zb) / 2).y, [P(c, X, 0, za).s * 0.8], "#ffc070", [0.14], seed + f);
      // iron window grille (the curly kind every old Taiwanese window has)
      for (let i = 1; i < 5; i++) s += ln(`M${pt(P(c, X - g * 0.06, y0, lerp(za, zb, i / 5)))} L${pt(P(c, X - g * 0.06, y1, lerp(za, zb, i / 5)))}`, S_("#3a4446"), 1.1);
      s += ln(`M${pt(P(c, X - g * 0.06, (y0 + y1) / 2, za))} L${pt(P(c, X - g * 0.06, (y0 + y1) / 2, zb))}`, S_("#3a4446"), 1.1);
      for (let q = 0; q < 3; q++) { const zq = lerp(za, zb, 0.15 + q * 0.35 + jit(seed * 5 + f * 3 + j + q, 0.06)); s += ln(`M${pt(P(c, X, y0 - 0.02, zq))} L${pt(P(c, X, y0 - 0.5 - hash(seed + f * 7 + q + j * 3) * 1.1, zq + jit(seed + q * 2, 0.04)))}`, mix(col, "#000000", 0.38), Math.max(1, P(c, X, y0, zq).s * 0.025), `opacity="0.45"`); }
      if (hash(seed * 11 + f * 3 + j) > 0.55) for (let q = 0; q < 3; q++) { const zq = lerp(za, zb, 0.2 + q * 0.3); if (vis(c, zq)) { const p = P(c, X - g * 0.12, y0 + 0.02, zq); s += pot(p, p.s / 100, seed * 17 + f * 5 + q, 0.9); } }
    });
    if (hash(seed * 13 + f) > 0.5) { const zc = lerp(z0, z1, 0.5), yp = y0 + 1.75; s += ln(`M${pt(P(c, X, yp, zc))} L${pt(P(c, X - g * 1.3, yp, zc))}`, S_("#8a9096"), Math.max(1.2, P(c, X, yp, zc).s * 0.02));
      [0.3, 0.65, 1.0].forEach((u, q) => { s += shirt(c, X - g * 1.3 * u, yp, zc, ["#d8d4c8", "#4a6a9a", "#c8a03a", "#9a3a3a", "#e8e0e8"][Math.floor(hash(seed * 7 + f + q) * 5)], seed + q, t); }); }
    for (let q = 0; q < 2; q++) { const zq = lerp(z0, z1, hash(seed * 19 + f + q)), yq = fh + f * fh + 0.3 + hash(seed + q * 5 + f) * 2.4; if (vis(c, zq)) { const p = P(c, X - g * 0.01, yq, zq); s += ell(p.x, p.y, p.s * 0.06, p.s * 0.16, mix(col, "#ffffff", 0.25), `opacity="0.45"`); } }
    // an air conditioner box under one window
    if (hash(seed * 3 + f) > 0.45) { const za = lerp(z0, z1, 0.2), zb = za + 0.7, yb = y0 - 0.75; s += shp(`M${pt(P(c, X, yb, za))} L${pt(P(c, X - g * 0.55, yb, za))} L${pt(P(c, X - g * 0.55, yb + 0.5, za))} L${pt(P(c, X, yb + 0.5, za))} Z`, S_("#b8bcb8"), 0.8) + shp(`M${pt(P(c, X - g * 0.55, yb, za))} L${pt(P(c, X - g * 0.55, yb, zb))} L${pt(P(c, X - g * 0.55, yb + 0.5, zb))} L${pt(P(c, X - g * 0.55, yb + 0.5, za))} Z`, S_("#9a9e9c"), 0.8); }
    s += ln(`M${pt(P(c, X, fh * (f + 2) - 0.05, z0))} L${pt(P(c, X, fh * (f + 2) - 0.05, z1))}`, mix(col, "#000000", 0.3), 2);
  }
  // a vertical shop sign sticking out into the lane (plain coloured boards, no lettering)
  if (hash(seed + 9) > 0.35) {
    const zs = lerp(z0, z1, 0.1), sc = ["#d8342a", "#f0c040", "#e8e4d8", "#2a7a5a"][Math.floor(hash(seed + 11) * 4)], ya = fh + 0.6, yb2 = ya + 2.6 + hash(seed) * 1.6, xi = X - g * 0.15, xo = X - g * 1.0;
    s += shp(`M${pt(P(c, xi, ya, zs))} L${pt(P(c, xo, ya, zs))} L${pt(P(c, xo, yb2, zs))} L${pt(P(c, xi, yb2, zs))} Z`, mix(S_(sc), sc, 0.35), 1);
    { const q = P(c, (xi + xo) / 2, (ya + yb2) / 2 + 0.4, zs), r = Math.abs(P(c, xo, ya, zs).x - P(c, xi, ya, zs).x) * 0.3, ic = mix(S_(sc), "#000000", 0.5), kind = Math.floor(hash(seed + 13) * 3);
      if (kind === 0) s += flat(`M${n(q.x - r)},${n(q.y)} Q${n(q.x - r)},${n(q.y - r * 1.1)} ${n(q.x)},${n(q.y - r * 1.1)} Q${n(q.x + r)},${n(q.y - r * 1.1)} ${n(q.x + r)},${n(q.y)} Z M${n(q.x + r * 0.9)},${n(q.y - r * 0.6)} l${n(r * 0.6)},${n(-r * 0.5)} l${n(-r * 0.1)},${n(r * 0.3)} Z M${n(q.x - r * 0.25)},${n(q.y - r * 1.1)} l${n(r * 0.5)},0 l${n(-r * 0.25)},${n(-r * 0.3)} Z`, ic);
      else if (kind === 1) s += flat(`M${n(q.x - r)},${n(q.y - r * 0.4)} Q${n(q.x)},${n(q.y + r * 0.9)} ${n(q.x + r)},${n(q.y - r * 0.4)} Z`, ic) + ln(`M${n(q.x - r * 0.3)},${n(q.y - r * 0.5)} l${n(r * 0.5)},${n(-r * 1.2)} M${n(q.x)},${n(q.y - r * 0.5)} l${n(r * 0.6)},${n(-r * 1.1)}`, ic, Math.max(1, r * 0.1));
      else s += flat(`M${n(q.x)},${n(q.y + r)} Q${n(q.x - r * 1.1)},${n(q.y)} ${n(q.x)},${n(q.y - r)} Q${n(q.x + r * 1.1)},${n(q.y)} ${n(q.x)},${n(q.y + r)} Z`, ic) + ln(`M${n(q.x)},${n(q.y + r * 1.2)} L${n(q.x)},${n(q.y - r * 0.6)}`, mix(S_(sc), sc, 0.35), Math.max(1, r * 0.08)); }
  }
  if (hash(seed + 21) > 0.35 && vis(c, z1 - 0.5)) { const p = P(c, X - g * 0.45, 0, z1 - 0.5); s += pot(p, p.s / 100, seed * 3, 2.6); }
  // arcade pillars at both ends of the bay
  [z0, z1].forEach((z) => { const w = 0.28; s += shp(`M${pt(P(c, X - g * 0.02, 0, z - w))} L${pt(P(c, X - g * 0.02, 0, z + w))} L${pt(P(c, X - g * 0.02, fh, z + w))} L${pt(P(c, X - g * 0.02, fh, z - w))} Z`, mix(col, "#000000", 0.12), 1) + shp(`M${pt(P(c, X - g * 0.02, 0, z - w))} L${pt(P(c, X - g * 0.5, 0, z - w))} L${pt(P(c, X - g * 0.5, fh, z - w))} L${pt(P(c, X - g * 0.02, fh, z - w))} Z`, mix(col, "#000000", 0.32), 1); });
  return s;
}
function scooter(c, X, Z, seed) {
  if (!vis(c, Z)) return "";
  const b = board(c, X, 0, Z), k = b.k / 100, x = (v) => n(b.p.x + v * k), y = (v) => n(b.p.y - v * k), col = S_(["#c8ccc8", "#3a6ab8", "#d8342a", "#e8e0c8"][Math.floor(hash(seed) * 4)]), lw = n(Math.max(0.6, 0.5 * k));
  return shadow(b.p, 0.35) + `<path d="M${x(-4)},${y(0)} L${x(-4)},${y(26)} Q${x(0)},${y(30)} ${x(4)},${y(26)} L${x(4)},${y(0)} Z" fill="${S_("#1a1a1e")}" stroke="${INK}" stroke-width="${lw}"/>` +
    `<path d="M${x(-20)},${y(22)} Q${x(-24)},${y(60)} ${x(-14)},${y(86)} L${x(14)},${y(86)} Q${x(24)},${y(60)} ${x(20)},${y(22)} Q${x(0)},${y(16)} ${x(-20)},${y(22)} Z" fill="${col}" stroke="${INK}" stroke-width="${lw}"/>` +
    `<path d="M${x(-30)},${y(100)} L${x(30)},${y(100)}" stroke="${S_("#2a2a2e")}" stroke-width="${n(Math.max(1, 3 * k))}" stroke-linecap="round"/><path d="M${x(-26)},${y(100)} l${n(-4 * k)},${n(-16 * k)} M${x(26)},${y(100)} l${n(4 * k)},${n(-16 * k)}" stroke="${S_("#2a2a2e")}" stroke-width="${n(Math.max(0.8, 1.2 * k))}"/>` +
    ell(+x(-31), +y(118), 4 * k, 3 * k, S_("#3a4448"), `stroke="${INK}" stroke-width="${lw}"`) + ell(+x(31), +y(118), 4 * k, 3 * k, S_("#3a4448"), `stroke="${INK}" stroke-width="${lw}"`) +
    `<path d="M${x(-14)},${y(86)} L${x(-10)},${y(98)} L${x(10)},${y(98)} L${x(14)},${y(86)} Z" fill="${mix(col, "#000000", 0.25)}" stroke="${INK}" stroke-width="${lw}"/>` + ell(+x(0), +y(70), 7 * k, 5 * k, S_("#e8e4d0"), `stroke="${INK}" stroke-width="${lw}"`);
}
// an offering table (pudu): red cloth, fruit, rice, drinks, cup noodles, candles, incense stuck in a cup of rice
function table(c, X, Z, t) {
  if (!vis(c, Z)) return "";
  const W0 = X - 0.62, W1 = X + 0.62, Z0 = Z - 0.32, Z1 = Z + 0.32, TH = 0.76, cloth = S_("#c8242a"), clothD = S_("#8a161c");
  let s = "";
  { const b = board(c, X + 0.95, 0, Z - 0.15), k = b.k / 100, x = (v) => n(b.p.x + v * k), y = (v) => n(b.p.y - v * k), lw = n(Math.max(0.5, 0.4 * k));
    s += shadow(b.p, 0.3) + `<path d="M${x(-17)},${y(42)} L${x(17)},${y(42)} L${x(14)},${y(0)} L${x(10)},${y(0)} L${x(8)},${y(30)} L${x(-8)},${y(30)} L${x(-10)},${y(0)} L${x(-14)},${y(0)} Z" fill="${S_("#d8342a")}" stroke="${INK}" stroke-width="${lw}"/>` +
      `<path d="M${x(-20)},${y(54)} L${x(20)},${y(54)} L${x(15)},${y(42)} L${x(-15)},${y(42)} Z" fill="${S_("#e88aa0")}" stroke="${INK}" stroke-width="${lw}"/>` + ell(+x(0), +y(54), 19.5 * k, 3 * k, mix(S_("#9ac8d8"), "#ffffff", 0.15), `stroke="${INK}" stroke-width="${lw}"`) +
      `<path d="M${x(14)},${y(55)} Q${x(22)},${y(56)} ${x(23)},${y(48)} L${x(24)},${y(22)} L${x(17)},${y(23)} L${x(16)},${y(46)} Z" fill="${S_("#f0ece0")}" stroke="${INK}" stroke-width="${lw}"/>` + ln(`M${x(17)},${y(27)} L${x(24)},${y(26)} M${x(17)},${y(30)} L${x(24)},${y(29)}`, S_("#6a9ad0"), Math.max(0.8, 1.2 * k)); }
  s += shadow(P(c, X, 0, Z), 0.9) + shp(floorQ(c, W0, W1, Z0, Z1, TH), mix(cloth, "#ff7a5a", 0.12), 1);
  const fA = P(c, W0, TH, Z0), fB = P(c, W1, TH, Z0), fC = P(c, W1, 0.1, Z0), fD = P(c, W0, 0.1, Z0);
  s += shp(`M${pt(fA)} L${pt(fB)} L${pt(fC)} Q${n((fC.x + fD.x) / 2)},${n(fC.y + 6)} ${pt(fD)} Z`, cloth, 1);
  for (let i = 1; i < 6; i++) { const u = i / 6; s += ln(`M${n(lerp(fA.x, fB.x, u))},${n(lerp(fA.y, fB.y, u))} L${n(lerp(fD.x, fC.x, u))},${n(lerp(fD.y, fC.y, u))}`, clothD, 1.2, `opacity="0.6"`); }
  if (c.x > W1) s += shp(`M${pt(P(c, W1, TH, Z0))} L${pt(P(c, W1, TH, Z1))} L${pt(P(c, W1, 0.1, Z1))} L${pt(P(c, W1, 0.1, Z0))} Z`, clothD, 1);
  // things on the table, back to front
  const item = (x, z, fn) => { const b = board(c, x, TH, z); return fn(b.p.x, b.p.y, b.k / 100); };
  const pine = (x, y, k) => shp(`M${n(x - 6 * k)},${n(y)} Q${n(x - 8 * k)},${n(y - 12 * k)} ${n(x)},${n(y - 16 * k)} Q${n(x + 8 * k)},${n(y - 12 * k)} ${n(x + 6 * k)},${n(y)} Z`, S_("#e0a83a"), Math.max(0.5, 0.4 * k)) + ln(`M${n(x - 5 * k)},${n(y - 4 * k)} L${n(x + 4 * k)},${n(y - 13 * k)} M${n(x + 5 * k)},${n(y - 4 * k)} L${n(x - 4 * k)},${n(y - 13 * k)}`, S_("#9a6a1a"), Math.max(0.5, 0.4 * k)) + [-1, 0, 1].map((g) => shp(`M${n(x)},${n(y - 15 * k)} L${n(x + g * 6 * k)},${n(y - 27 * k)} L${n(x + g * 1.6 * k)},${n(y - 16 * k)} Z`, S_("#4a8a3a"), Math.max(0.5, 0.4 * k))).join("");
  const apple = (x, y, k) => shp(`M${n(x)},${n(y - 7 * k)} C${n(x - 6 * k)},${n(y - 10 * k)} ${n(x - 8 * k)},${n(y)} ${n(x)},${n(y)} C${n(x + 8 * k)},${n(y)} ${n(x + 6 * k)},${n(y - 10 * k)} ${n(x)},${n(y - 7 * k)} Z`, S_("#d8303a"), Math.max(0.5, 0.4 * k));
  const can = (x, y, k, col) => shp(`M${n(x - 3.3 * k)},${n(y)} L${n(x - 3.3 * k)},${n(y - 12 * k)} L${n(x + 3.3 * k)},${n(y - 12 * k)} L${n(x + 3.3 * k)},${n(y)} Z`, S_(col), Math.max(0.5, 0.4 * k)) + ln(`M${n(x - 3.3 * k)},${n(y - 4 * k)} L${n(x + 3.3 * k)},${n(y - 4 * k)}`, S_("#e8e8e8"), Math.max(0.6, 1.2 * k));
  const bowl = (x, y, k) => shp(`M${n(x - 7 * k)},${n(y - 5 * k)} Q${n(x)},${n(y + 2 * k)} ${n(x + 7 * k)},${n(y - 5 * k)} Z`, S_("#e8eef0"), Math.max(0.5, 0.4 * k)) + shp(`M${n(x - 6.6 * k)},${n(y - 5 * k)} Q${n(x)},${n(y - 10 * k)} ${n(x + 6.6 * k)},${n(y - 5 * k)} Z`, S_("#fbfaf4"), Math.max(0.5, 0.4 * k)) + ln(`M${n(x - 5 * k)},${n(y - 3.2 * k)} L${n(x + 5 * k)},${n(y - 3.2 * k)}`, S_("#4a7ab0"), Math.max(0.5, 0.6 * k));
  const noodle = (x, y, k) => shp(`M${n(x - 4.5 * k)},${n(y - 10 * k)} L${n(x - 3.4 * k)},${n(y)} L${n(x + 3.4 * k)},${n(y)} L${n(x + 4.5 * k)},${n(y - 10 * k)} Z`, S_("#f0e6c8"), Math.max(0.5, 0.4 * k)) + flat(`M${n(x - 4.1 * k)},${n(y - 6 * k)} L${n(x + 4.1 * k)},${n(y - 6 * k)} L${n(x + 3.9 * k)},${n(y - 3.4 * k)} L${n(x - 3.9 * k)},${n(y - 3.4 * k)} Z`, S_("#d8342a"));
  const candle = (x, y, k, seed) => shp(`M${n(x - 2 * k)},${n(y)} L${n(x - 2 * k)},${n(y - 14 * k)} L${n(x + 2 * k)},${n(y - 14 * k)} L${n(x + 2 * k)},${n(y)} Z`, S_("#d8202a"), Math.max(0.5, 0.4 * k)) + fire(x, y - 14 * k, k * 0.6, 0.8, t, seed);
  s += item(X - 0.42, Z + 0.18, (x, y, k) => candle(x, y, k, 3)) + item(X + 0.44, Z + 0.18, (x, y, k) => candle(x, y, k, 5));
  s += item(X - 0.15, Z + 0.15, pine) + item(X + 0.22, Z + 0.12, (x, y, k) => noodle(x, y, k) + noodle(x + 9 * k, y + 1 * k, k));
  s += item(X - 0.38, Z - 0.05, (x, y, k) => can(x, y, k, "#c8303a") + can(x + 7 * k, y + 0.6 * k, k, "#3a8a4a"));
  s += item(X + 0.05, Z - 0.12, (x, y, k) => apple(x, y, k) + apple(x + 8 * k, y + 0.5 * k, k) + apple(x + 4 * k, y - 6 * k, k));
  s += item(X + 0.35, Z - 0.15, (x, y, k) => bowl(x, y, k) + incense(x + 2 * k, y - 8 * k, k, { n: 1, len: 20, rot: 8, t, smoke: 0.5 })) + item(X - 0.16, Z - 0.2, (x, y, k) => bowl(x, y, k) + incense(x - 1 * k, y - 8 * k, k, { n: 1, len: 18, rot: -10, t, smoke: 0.5 }));
  s += item(X - 0.05, Z - 0.02, (x, y, k) => shp(`M${n(x - 3 * k)},${n(y)} L${n(x - 3.4 * k)},${n(y - 7 * k)} L${n(x + 3.4 * k)},${n(y - 7 * k)} L${n(x + 3 * k)},${n(y)} Z`, S_("#b8a070"), Math.max(0.5, 0.4 * k)) + incense(x, y - 7 * k, k, { n: 3, len: 26, rot: 2, t }));
  // candle light on the cloth and the wet street
  const cp = P(c, X, TH + 0.2, Z);
  s += glow(cp.x, cp.y, cp.s * 1.1, "fireg", 0.55 * M.dark) + glow(P(c, X, 0, Z - 0.6).x, P(c, X, 0, Z - 0.6).y, cp.s * 0.9, "fireg", 0.3 * M.dark);
  return s;
}
// the gold-paper burner: a rusty perforated barrel, a real fire, sparks and black ash rising
function burner(c, X, Z, t, on = 1) {
  if (!vis(c, Z)) return "";
  const b = board(c, X, 0, Z), k = b.k, r = 0.34, h = 0.86, rx = r * k, ry = r * k * 0.28, rust = S_("#6a3a26"), rustL = S_("#9a5a36");
  let s = shadow(b.p, 0.6) + shp(`M${n(b.p.x - rx)},${n(b.y(h))} L${n(b.p.x - rx)},${n(b.p.y)} A${n(rx)},${n(ry)} 0 0 0 ${n(b.p.x + rx)},${n(b.p.y)} L${n(b.p.x + rx)},${n(b.y(h))} Z`, rust, b.lw);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) { const x = b.p.x + (j - 2) * rx * 0.36, y = b.y(0.18 + i * 0.17), a = 1 - Math.abs(j - 2) * 0.25; s += ell(x, y, rx * 0.035 * a, rx * 0.045, mix("#1a0a06", "#ff9a30", on * (0.6 + 0.4 * Math.sin(t * 8 + i * 3 + j))), `opacity="${n(0.85 * a)}"`); }
  s += ln(`M${n(b.p.x - rx * 0.7)},${n(b.y(h * 0.15))} L${n(b.p.x - rx * 0.7)},${n(b.y(h * 0.95))}`, rustL, Math.max(1, k * 0.012), `opacity="0.6"`);
  s += shp(`M${n(b.p.x - rx)},${n(b.y(h))} A${n(rx)},${n(ry)} 0 0 0 ${n(b.p.x + rx)},${n(b.y(h))} A${n(rx)},${n(ry)} 0 0 0 ${n(b.p.x - rx)},${n(b.y(h))} Z`, mix("#2a0a04", "#ff8a2a", on * 0.8), b.lw);
  if (on > 0.02) {
    const fx = b.p.x, fy = b.y(h), kk = k / 100;
    s += glow(fx, fy - 30 * kk, 170 * kk * fl(t, 4), "fireg", on) + glow(fx, b.p.y, 220 * kk, "fireg", 0.35 * on * M.dark);
    [[-12, 1.3, 1], [8, 1.6, 2], [0, 2.1, 3], [-4, 1.1, 4], [14, 1.0, 5]].forEach(([dx, sz, sd]) => { s += fire(fx + dx * kk, fy + 2 * kk, kk * 3.2, on * sz * 0.55, t * 1.2, sd); });
    for (let i = 0; i < 14; i++) { const u = (t * (0.35 + hash(i) * 0.3) + hash(i * 3)) % 1, x = fx + (hash(i * 5) - 0.5) * 60 * kk + Math.sin(u * 6 + i) * 18 * kk * u, y = fy - u * 260 * kk;
      s += i % 3 ? `<circle cx="${n(x)}" cy="${n(y)}" r="${n(Math.max(1, 1.3 * kk * (1 - u) * 2))}" fill="#ffd27a" opacity="${n(on * (1 - u))}"/>` : flat(`M${n(x)},${n(y)} l${n(5 * kk)},${n(-2 * kk)} l${n(-1 * kk)},${n(4 * kk)} Z`, "#1a1414", `opacity="${n(on * (1 - u) * 0.8)}" transform="rotate(${n(u * 400 + i * 40)} ${n(x)} ${n(y)})"`); }
  }
  return s;
}
// the gate of the underworld: two huge dark red leaves studded with gold, far down the lane, swinging in; jade light behind
function gate(c, t, op) {
  const Z = LANE.gateZ; if (!vis(c, Z)) return "";
  const hw = 4.2, h = 11, a = clamp(op) * 1.25, lip = P(c, 0, 0, Z);
  let s = flat(`M${pt(P(c, -hw, 0, Z))} L${pt(P(c, hw, 0, Z))} L${pt(P(c, hw, h, Z))} L${pt(P(c, -hw, h, Z))} Z`, mix("#0a1a1a", LIGHT.jade, 0.15 + 0.7 * op));
  if (op > 0.02) { s += glow(lip.x, P(c, 0, h * 0.4, Z).y, lip.s * 9 * op, "jadeg", 0.9) + lightBlobs(lip.x, P(c, 0, h * 0.4, Z).y, [lip.s * 3, lip.s * 1.8], LIGHT.jadeL, [0.25 * op, 0.35 * op], 81, 1.6);
    for (let i = 0; i < 7; i++) { const x = (i - 3) * 0.9 + Math.sin(t * 0.7 + i) * 0.1, zz = Z + 2 + hash(i) * 3, p = P(c, x, 0, zz), hh = 1.6 * p.s; s += flat(`M${n(p.x - 0.22 * p.s)},${n(p.y)} Q${n(p.x - 0.3 * p.s)},${n(p.y - hh * 0.7)} ${n(p.x)},${n(p.y - hh)} Q${n(p.x + 0.3 * p.s)},${n(p.y - hh * 0.7)} ${n(p.x + 0.22 * p.s)},${n(p.y)} Z`, "#0e2a28", `opacity="${n(0.7 * op)}"`); } }
  [-1, 1].forEach((g) => {
    const hx = g * hw, ex = g * (hw - hw * Math.cos(a)), ez = Z + hw * Math.sin(a);
    const q = [P(c, hx, 0, Z), P(c, ex, 0, ez), P(c, ex, h, ez), P(c, hx, h, Z)];
    s += shp(`M${q.map(pt).join(" L")} Z`, S_("#7a1a16"), 1.4);
    for (let i = 1; i < 6; i++) for (let j = 1; j < 9; j++) { const u = i / 6, v = j / 9, x = lerp(hx, ex, u), z = lerp(Z, ez, u), p = P(c, x, v * h, z); s += `<circle cx="${n(p.x)}" cy="${n(p.y)}" r="${n(Math.max(1, 0.06 * p.s))}" fill="${S_("#e8b84a")}"/>`; }
  });
  const lin = [P(c, -hw - 0.8, h, Z), P(c, hw + 0.8, h, Z), P(c, hw + 0.8, h + 1.2, Z), P(c, -hw - 0.8, h + 1.2, Z)];
  s += shp(`M${lin.map(pt).join(" L")} Z`, S_("#3a1210"), 1.2) + flat(`M${pt(P(c, -hw - 1.6, h + 1.2, Z))} L${pt(P(c, hw + 1.6, h + 1.2, Z))} L${pt(P(c, 0, h + 3.2, Z))} Z`, S_("#2a1210"));
  return s;
}
// the good brothers: pale, faceless, robed; they drift, some bow toward the food. Never monsters.
export function ghosts(c, list = [], t = 0) {
  let s = "";
  [...list].sort((a, b) => b.Z - a.Z).forEach((g, i) => {
    if (!vis(c, g.Z)) return;
    const kind = g.kind ?? (i % 3), H0 = g.h ?? (kind === 2 ? 115 : kind === 1 ? 150 : 165), w = kind === 2 ? 0.8 : 1;
    const p = P(c, g.X + Math.sin(t * 0.6 + i) * 0.04, 0.04 + Math.sin(t * 1.4 + i * 2) * 0.02, g.Z), a = (g.a ?? 0.42) * (0.88 + 0.12 * Math.sin(t * 2 + i * 1.7)), bw = (g.bow ?? 0.35) * 22 * (g.dir ?? (g.X > LANE.table.X ? -1 : 1)), y = (f) => n(-H0 * f);
    // shoulders, hanging arms, the robe/trousers fading out below the knee
    const body = `M${-15 * w},${y(0.8)} Q${-19 * w},${y(0.6)} ${-18 * w},${y(0.42)} L${-14 * w},${y(0.4)} Q${-13 * w},${y(0.2)} ${-12 * w},0 L${12 * w},0 Q${13 * w},${y(0.2)} ${14 * w},${y(0.4)} L${18 * w},${y(0.42)} Q${19 * w},${y(0.6)} ${15 * w},${y(0.8)} Q0,${y(0.84)} ${-15 * w},${y(0.8)} Z`;
    let head = `<ellipse cx="0" cy="${y(0.89)}" rx="${n(9 * w)}" ry="${n(10.5 * w)}" fill="#9fd8c8"/>`;
    if (kind === 0) head += `<path d="M-26,${y(0.92)} L0,${y(1.04)} L26,${y(0.92)} Q0,${y(0.9)} -26,${y(0.92)} Z" fill="#8cc8b6"/>`;          // bamboo hat
    if (kind === 1) head += `<circle cx="${-5}" cy="${y(0.95)}" r="5.5" fill="#8cc8b6"/>`;                                                        // a bun
    if (kind === 2) head += `<path d="M-2,${y(0.97)} q2,-5 5,-3" stroke="#8cc8b6" stroke-width="2" fill="none"/>`;
    s += `<g transform="${place(p)}" opacity="${n(Math.min(0.55, a * 0.85))}">` + glow(0, -H0 * 0.55, H0 * 0.6, "jadeg", 0.45) +
      `<g transform="rotate(${n(bw * 0.35)} 0 ${y(0.45)})"><path d="${body}" fill="url(#ghostf)"/><g transform="rotate(${n(bw)} 0 ${y(0.82)})">${head}</g></g></g>`;
  });
  return s;
}
export function lane(c, t = 0, o = {}) {
  const sk = skyBack(c, t);
  let back = sk.svg;
  // the far end of the lane: fog, the gate
  back += gate(c, t, o.gate ?? 0);
  // the road surface, wet
  const road = S_("#22292c");
  back += flat(`M${pt(P(c, -LANE.wall, 0, c.z + NEAR + 0.05))} L${pt(P(c, LANE.wall, 0, c.z + NEAR + 0.05))} L${pt(P(c, LANE.wall, 0, 400))} L${pt(P(c, -LANE.wall, 0, 400))} Z`, road);
  for (let i = 0; i < 26; i++) { const x = (hash(i * 3) - 0.5) * 6, z = c.z + 1 + hash(i * 7) * 30; if (!vis(c, z)) continue; const p = P(c, x, 0, z); back += ell(p.x, p.y, p.s * (0.4 + hash(i) * 0.9), p.s * 0.05, S_("#3a4648"), `opacity="0.45" filter="url(#gblur2)"`); }
  // reflections of the lanterns in the wet street
  const L0 = o.lanterns ?? 1, ROWS = [5.2, 9.4, 13.8, 18.5, 24, 31, 39];
  ROWS.forEach((z, ri) => { if (!vis(c, z)) return; for (let j = 0; j < 5; j++) { const x = -2.3 + j * 1.15, p = P(c, x, 0, z + 0.4), q = P(c, x, 0, z - 1.6); back += flat(`M${n(p.x - p.s * 0.1)},${n(p.y)} L${n(p.x + p.s * 0.1)},${n(p.y)} L${n(q.x + q.s * 0.05)},${n(q.y)} L${n(q.x - q.s * 0.05)},${n(q.y)} Z`, "#a81c1a", `opacity="${n(0.1 * L0 * M.dark)}" filter="url(#gblur)" style="mix-blend-mode:screen"`); } });
  // long wet streaks on the road: the lit shops and the burner, stretched toward us
  [[-2.9, 6.5, "#ffcf8a"], [2.9, 11, "#ffcf8a"], [-1.05, 9.8, "#ffb04a"], [-2.9, 17, "#ffcf8a"], [2.9, 22, "#ffcf8a"]].forEach(([x, z, col], i) => { if (!vis(c, z - 3)) return; const p = P(c, x, 0, z), q = P(c, x * 0.8, 0, Math.max(c.z + NEAR + 0.2, z - 4.5)); back += flat(`M${n(p.x - p.s * 0.12)},${n(p.y)} L${n(p.x + p.s * 0.12)},${n(p.y)} L${n(q.x + q.s * 0.05)},${n(q.y)} L${n(q.x - q.s * 0.05)},${n(q.y)} Z`, col, `opacity="${n(0.14 * M.dark)}" filter="url(#gblur)" style="mix-blend-mode:screen"`); });
  // buildings, far to near, both sides
  const segs = []; let z = 70, sd = 1; while (z > c.z - 1) { const L = 3.6 + hash(sd * 1.7) * 2.2; segs.push([z - L, z, sd]); z -= L; sd++; }
  segs.forEach(([z0, z1, sd2]) => { if (z1 < c.z + NEAR) return; const za = Math.max(z0, c.z + NEAR + 0.05); back += building(c, -1, za, z1, sd2 * 2, t) + building(c, 1, za, z1, sd2 * 2 + 1, t); });
  // fog down the lane (jade)
  const hz = P(c, 0, 1.5, 30);
  back += `<g filter="url(#gblur)">` + lightBlobs(W / 2, hz.y, [700, 460, 260], M.fog, [M.fogA * (o.fog ?? 1), M.fogA * 1.3 * (o.fog ?? 1), M.fogA * 1.5 * (o.fog ?? 1)], 41, 0.3) + `</g>`;
  for (let i = 0; i < 46; i++) { const x = -2.9 + hash(i * 5.3) * 3.6, z = 4.5 + hash(i * 2.9 + 1) * 11; if (!vis(c, z)) continue; const p = P(c, x, 0.005, z), r = p.s * 0.055, a = hash(i * 7.1) * 180, burnt = hash(i * 3.7) > 0.7;
    back += `<path d="M${n(p.x - r)},${n(p.y - r * 0.3)} L${n(p.x + r)},${n(p.y - r * 0.35)} L${n(p.x + r * 0.9)},${n(p.y + r * 0.3)} L${n(p.x - r * 0.95)},${n(p.y + r * 0.35)} Z" fill="${burnt ? "#1a1614" : mix(S_("#e8c060"), "#ffd27a", 0.3)}" transform="rotate(${n(a * 0.15)} ${n(p.x)} ${n(p.y)})" opacity="0.85"/>` + (burnt ? "" : `<path d="M${n(p.x - r * 0.4)},${n(p.y - r * 0.12)} L${n(p.x + r * 0.4)},${n(p.y - r * 0.14)}" stroke="${S_("#c8962e")}" stroke-width="${n(Math.max(0.5, r * 0.15))}"/>`); }
  // wires and poles
  const wc = mix(S_("#0a1012"), "#000000", 0.4);
  [7, 19, 33].forEach((zp, i) => { if (!vis(c, zp)) return; [-1, 1].forEach((g) => { const a = P(c, g * 3.0, 0, zp), b2 = P(c, g * 3.0, 9.5, zp); back += ln(`M${pt(a)} L${pt(b2)}`, S_("#4a5052"), Math.max(2, a.s * 0.12)) + ln(`M${pt(P(c, g * 2.6, 8.8, zp))} L${pt(P(c, g * 3.4, 8.8, zp))}`, S_("#4a5052"), Math.max(1.5, a.s * 0.05)); }); });
  for (let w = 0; w < 3; w++) { const y = 7.8 + w * 0.4; back += cable(c, [-3.0, y, 7], [-3.0, y - 0.1, 19], 0.5 + w * 0.15, wc, 1.4) + cable(c, [3.0, y, 7], [3.0, y, 19], 0.45 + w * 0.1, wc, 1.3) + cable(c, [-3.0, y, 19], [-3, y, 33], 0.5, wc, 1.1) + cable(c, [3.0, y, 19], [3, y, 33], 0.5, wc, 1.1); }
  back += cable(c, [-3.0, 8.4, 7], [3.0, 8.0, 19], 0.9, wc, 1.3);
  // lantern strings across the lane
  ROWS.slice().reverse().forEach((zr, ri) => { if (!vis(c, zr)) return; back += cable(c, [-LANE.wall, 4.9, zr], [LANE.wall, 4.9, zr], 0.35, wc, 1.2); for (let j = 0; j < 5; j++) { const x = -2.3 + j * 1.15, sag = 0.35 * (1 - ((x / LANE.wall) ** 2)); back += lantern(c, x, 4.9 - sag - 0.05, zr, t, ri * 5 + j, L0); } });
  // scooters parked under the arcades (right side, two), nose out
  if (o.scooters !== 0) back += scooter(c, 2.75, 13.5, 3) + scooter(c, 2.75, 12.6, 4) + scooter(c, -2.85, 15, 5);
  // the offering table + burner (left), the good brothers among them
  const gl = (o.ghosts || []).slice(), far = gl.filter((g) => g.Z > LANE.burner.Z), near = gl.filter((g) => g.Z <= LANE.burner.Z);
  back += ghosts(c, far, t);
  if (o.burner !== 0) back += burner(c, LANE.burner.X, LANE.burner.Z, t, o.burner ?? 1);
  if (o.table !== 0) back += table(c, LANE.table.X, LANE.table.Z, t);
  back += ghosts(c, near, t);
  // the red envelope on the street
  if (o.env) { const e = o.env, p = P(c, e.X, 0.01, e.Z), k = p.s / 100, sq = clamp((c.y - 0.01) / Math.max(0.3, e.Z - c.z)) * 0.9 + 0.1, lift = clamp(e.lift || 0);
    back += `<g transform="translate(${n(p.x)},${n(p.y - lift * 50 * k)}) scale(1,${n(lerp(sq, 1, lift))}) translate(${n(-p.x)},${n(-p.y)})">` + envelope(p.x, p.y, k, { rot: -14 + lift * 10, hair: e.hair ?? 1, notes: 1 }) + `</g>` + glow(p.x, p.y, 30 * k, "redg", 0.35); }
  let front = "";
  if (o.dust !== 0) for (let i = 0; i < 34; i++) { const x = (hash(i * 9.1) * W + Math.sin(t * 0.35 + i) * 26) % W, y = ((hash(i * 4.3) * H - t * (10 + hash(i) * 14)) % H + H) % H, r = 1.2 + hash(i * 2.2) * 2.4, ash = i % 4 === 0;
    front += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${ash ? "#2a2422" : "#ffe0a8"}" opacity="${n((ash ? 0.5 : 0.28) * (0.6 + 0.4 * Math.sin(t * 1.7 + i)))}"/>`; }
  return { back, front };
}

// ---------------------------------------------------------------- THE CAST
// the boy (~10, summer in Taiwan): white tee with a blue band, navy shorts, blue-and-white plastic slippers; spiky black
// hair. Two drawings: back view (frame 0) and a 3/4 front; "view" between them squashes one into the other (the turn).
const BOY = { skin: "#f1c9a4", skinS: "#d4a280", hair: "#15121c", tee: "#eef0ec", teeS: "#c4ccd0", band: "#3a6ab8", shorts: "#2a3456", shortsS: "#1c2440", sole: "#f4f4f0", strap: "#2a5ab8", iris: "#2a1c16" };
const ik = (w = 0.6) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"`;
function boyBody(C, st, t, front, d) {
  const walk = st.run ?? st.walk, mv = walk == null ? 0 : 1, run = st.run != null, ph = (walk || 0) * Math.PI * 2, sw = mv ? Math.sin(ph) * (1 - clamp(st.stop || 0)) : 0, stride = run ? 1 : 0.55;
  const pk = clamp(st.pick || 0), squat = pk * 30, lean = (front ? d : 0) * pk * 38;
  let s = "";
  // legs: hip -> knee -> ankle
  const leg = (g, back) => {
    // he only ever walks toward us or away (front/back views): a step is a foot that LIFTS (knee bends up and a little out)
    // and lands nearer or farther, never a sideways scissor. fz: +1 = this foot is forward, lift: 0..1 while it swings.
    const s2 = 0, am = mv * (1 - clamp(st.stop || 0)), phL = ph + (g > 0 ? 0 : Math.PI), fz = Math.cos(phL) * am, lift = Math.max(0, Math.sin(phL)) * am, dir2 = front ? 1 : -1;
    const hip = [g * 5.5, -58 + squat], knee = pk > 0.02 ? [g * 5 + d * 16 * pk, -30 + squat * 0.35] : [g * (5.5 + lift * 1.6), -30 - lift * 9 * stride * 1.4 + fz * dir2 * 1.2], foot = pk > 0.02 ? [g * 5 + d * 2 * pk, -1] : [g * (5.2 + lift * 0.6), -1 - lift * 11 * stride * 1.4 + fz * dir2 * 3 * stride];
    const col = back ? C.skinS : C.skin, md = (a, b, u, off = 0) => [lerp(a[0], b[0], u) + off, lerp(a[1], b[1], u)];
    // thigh, a knee, the calf swelling behind, a thin ankle
    const calf = front ? -d * 0.9 : g * 0.5;
    let o = `<path d="${ribbon([hip, md(hip, knee, 0.5), knee, md(knee, foot, 0.3, calf), md(knee, foot, 0.75), foot], [10, 9.2, 7.2, 8.4, 6, 5.2])}" fill="${col}" ${ik()}/>` +
      ln(`M${n(knee[0] - 2.4)},${n(knee[1] + 0.6)} q2.4,1.6 4.8,0`, C.skinS, 0.6);
    // shorts leg over the thigh
    o += limb([hip, md(hip, knee, 0.5)], 13, back ? C.shortsS : C.shorts);
    // the slipper
    const fx = foot[0] + (front ? d * 0.8 : 0), fy = foot[1] + 1;
    o += front ? `<path d="M${n(fx - 4.6)},${n(fy - 2.6)} Q${n(fx - 5.2)},${n(fy + 1.4)} ${n(fx)},${n(fy + 1.8)} Q${n(fx + 5.2)},${n(fy + 1.4)} ${n(fx + 4.6)},${n(fy - 2.6)} Z" fill="${C.sole}" ${ik(0.5)}/><path d="M${n(fx - 4)},${n(fy - 2.4)} Q${n(fx)},${n(fy - 6.4)} ${n(fx + 4)},${n(fy - 2.4)}" stroke="${C.strap}" stroke-width="2.6" fill="none"/>` :
      `<path d="M${n(fx - 4.5)},${n(fy)} L${n(fx + 4.5)},${n(fy)} L${n(fx + 4.5)},${n(fy - 2.4)} L${n(fx - 4.5)},${n(fy - 2.4)} Z" fill="${C.sole}" ${ik(0.5)}/>`;
    o += (front ? "" : `<path d="M${n(fx - 4.5)},${n(fy - 2.4)} L${n(fx + 4.5)},${n(fy - 2.4)} L${n(fx + 3.6)},${n(fy - 4)} L${n(fx - 3.6)},${n(fy - 4)} Z" fill="${C.strap}" ${ik(0.4)}/>`);
    return o;
  };
  if (st.envGround && front) s += `<ellipse cx="${d * 31 + 1}" cy="0.4" rx="4.6" ry="1.3" fill="#000" opacity="0.45"/><g transform="translate(${d * 31},-1) scale(1,0.38) translate(${-d * 31},1)">` + envelope(d * 31, -1, 0.62, { rot: d * -12, hair: 0.8, notes: 1 }) + `</g>`;
  s += leg(front ? -d : -1, true) + leg(front ? d : 1, false);
  // torso (tee) leans from the hip when he picks something up
  const arm = (g, near) => {
    // arms swing forward/back too: the forward hand rises a little and comes in toward the body
    const sh = [g * 12.5, -106], sf = -Math.cos(ph + (g > 0 ? 0 : Math.PI)) * (mv ? 1 - clamp(st.stop || 0) : 0) * stride;
    let J = [sh, [g * (14.5 - Math.max(0, sf) * 1.2), -88 - Math.max(0, sf) * 2], [g * (13.5 - Math.max(0, sf) * 2.4), -70 - Math.max(0, sf) * 9 + Math.max(0, -sf) * 1.5]];
    if (st.run != null) J = [sh, [g * (16 + Math.max(0, -sf) * 2), -88 + sf * 6], [g * (10.5 - Math.max(0, sf) * 4), -92 - sf * 15]];
    if (st.armsUp && near) J = [sh, [g * 20, -96], [g * 15, -116]];
    if (st.hold && near && front) J = [sh, [g * 16, -90], [g * 14 + d * 8, -80]];
    if (pk > 0.02 && near && front) J = [sh, [lerp(J[1][0], d * 26, pk), lerp(J[1][1], -74, pk)], [lerp(J[2][0], d * 44, pk), lerp(J[2][1], -56, pk)]];
    const hand = J[2], col = near ? C.skin : C.skinS, ha = Math.atan2(hand[1] - J[1][1], hand[0] - J[1][0]) * 180 / Math.PI - 90, th = -g * (front ? -d : 1);
    return limb(J, 8, col) + `<g transform="translate(${n(hand[0])},${n(hand[1])}) rotate(${n(ha)}) scale(${th},1)"><path d="M-3.4,-1 Q-4,4.4 -1.6,6.4 Q0.6,7.4 2.6,6 Q4.2,4 3.6,-1 Z" fill="${col}" ${ik()}/><path d="M-3.2,0.6 Q-6,1.2 -5.6,3.6 Q-4.8,4.8 -2.8,3.4" fill="${col}" ${ik(0.5)}/><path d="M-0.2,3.4 L-0.3,6.2 M1.7,3.2 L1.8,5.8" stroke="${C.skinS}" stroke-width="0.5"/></g>` + limb([sh, [lerp(sh[0], J[1][0], 0.45), lerp(sh[1], J[1][1], 0.45)]], 10.5, near ? C.tee : C.teeS) +
      (st.hold && near && front ? envelope(hand[0] + d * 2, hand[1] - 4, 0.62, { rot: d * 8, hair: 0.6 }) : "") + (st.hold && !near && !front ? envelope(hand[0] - 1, hand[1] + 4, 0.5, { rot: 6, hair: 0 }) : "");
  };
  const torso = `M-12.5,-108 Q-15,-90 -11.5,-64 L11.5,-64 Q15,-90 12.5,-108 Q6,-111.5 0,-111.5 Q-6,-111.5 -12.5,-108 Z`;
  let up = arm(front ? -d : -1, false) + `<path d="${torso}" fill="${C.tee}" ${ik()}/>` + flat(`M${front ? d * 5 : 6},-109 Q${front ? d * 13.5 : 13.5},-92 ${front ? d * 11 : 11},-65 L${front ? d * 5 : 6},-65 Z`, C.teeS, `opacity="0.7"`);
  if (front) up += flat(`M-13.2,-96 L13.2,-96 L13,-91 L-13,-91 Z`, C.band) + `<path d="M-4.2,-110.8 Q0,-106.5 4.2,-110.8" stroke="${INK}" stroke-width="0.6" fill="${C.skinS}"/>`;
  else up += flat(`M-13.2,-96 L13.2,-96 L13,-91 L-13,-91 Z`, C.band) + ln(`M0,-111 L0,-104`, C.teeS, 0.8);
  up += `<path d="M-11.5,-66 L11.5,-66 L12.4,-54 L-12.4,-54 Z" fill="${C.shorts}" ${ik()}/>`;
  up += arm(front ? d : 1, true);
  s += `<g transform="rotate(${n(lean)} 0 ${n(-64 + squat)}) translate(0,${n(squat)})">${up}</g>`;
  return { svg: s, lean, squat };
}
function boyHead(C, st, front, d, t) {
  const hx = 0, hy = -124, sh = st.shock || 0, worry = st.worry || 0, open = (1 - (st.blink || 0)) * lerp(1, 1.35, sh) * (st.down ? 0.5 : 1);
  if (!front) {
    const turn = clamp(st.head || 0), kx = turn * 4.5;
    let s = `<g transform="translate(${n(kx)},0)">`;
    // ears, the back of the head, spiky hair
    s += `<ellipse cx="-10.8" cy="-122" rx="2.4" ry="3.6" fill="${C.skinS}" ${ik()}/><ellipse cx="10.8" cy="-122" rx="2.4" ry="3.6" fill="${C.skinS}" ${ik()}/>`;
    s += `<path d="M-10.8,-121 C-12.4,-138 12.4,-138 10.8,-121 C10.4,-112 5,-108.5 0,-108.5 C-5,-108.5 -10.4,-112 -10.8,-121 Z" fill="${C.skin}" ${ik()}/>`;
    const u = turn;
    if (turn > 0.05) s += `<path d="M${n(2 + u * 2)},-128 Q${n(11 + u * 6)},${n(-130)} ${n(11 + u * 7.5)},-118 Q${n(10 + u * 5)},-111 ${n(3 + u)},-109.5 Q${n(-2)},-118 ${n(2 + u * 2)},-128 Z" fill="${C.skin}"/>` +
      `<path d="M${n(9 + u * 5)},-129 Q${n(11 + u * 6)},${n(-129)} ${n(11 + u * 7.5)},-118 Q${n(10 + u * 5)},-111 ${n(4 + u)},-110" stroke="${INK}" stroke-width="0.6" fill="none"/>` + ell(8 + u * 5, -115.6, 1.8, 1, "#f08a96", `opacity="${n(0.45 * u)}"`);
    s += `<path d="M-11.4,-122 C-13,-140 13,-140 11.4,-122 Q9,-116 5,-114.6 L3.4,-117 L1.2,-114 L-1.2,-117 L-3.4,-114.2 L-5.2,-117 Q-9,-116.4 -11.4,-122 Z" fill="${C.hair}" ${ik()}/>` +
      `<path d="M-2.4,-134.6 C-3.6,-143 2.4,-146.4 5.4,-142.6 C3.2,-143.8 0.6,-142.8 2,-134.8 Z" fill="${C.hair}" ${ik(0.5)}/>` + `<path d="M-1,-130 q2,2 1,5 M4,-131 q1,3 -1,6" stroke="#3a3448" stroke-width="0.6" fill="none"/>`;
    if (turn > 0.05) {   // the head turns: the cheek (drawn under the hair above), the tip of the nose, one eye over the shoulder
      if (u > 0.35) s += `<path d="M${n(12 + u * 5)},-121.5 l${n(2.6 * u)},2.4 l${n(-2.2 * u)},0.8" fill="${C.skin}" ${ik(0.5)}/>` + eye(9.6 + u * 3.6, -123, 2.1 * u + 0.4, 2.8, 0.8, open, 1, C.iris) + `<path d="M${n(7.6 + u * 3.4)},-128.2 q2.4,-1.1 4.6,0.2" stroke="${INK}" stroke-width="0.8" fill="none"/>`;
    }
    return s + `</g>`;
  }
  const fx = d * 0.7, ex = hx + fx * 4.2, look = st.look ?? fx;
  let mouth;
  if ((st.whistle || 0) > 0.2) mouth = ell(ex + d * 0.6, hy + 8.4, 1.3, 1.5, "#5a1f30", ik(0.5));
  else if (sh > 0.4 && !((st.talk || 0) > 0.12)) mouth = ell(ex, hy + 8.6, 1.8, 1.4 + sh * 1.4, "#5a1f30");
  else if ((st.talk || 0) > 0.12) mouth = talkMouth(ex, hy + 8.2, 2.2, st.talk);
  else mouth = `<path d="M${n(ex - 2.4)},${n(hy + 8)} Q${n(ex)},${n(hy + 8 + 1.6 * (st.grin ?? 0.2) - worry * 1.8)} ${n(ex + 2.4)},${n(hy + 7.8)}" stroke="#6a2a38" stroke-width="0.9" fill="none" stroke-linecap="round"/>`;
  const bY = hy - 7.2 - sh * 1.8;
  let s = `<ellipse cx="${n(hx - fx * 11)}" cy="${n(hy + 1)}" rx="2.6" ry="3.8" fill="${C.skin}" ${ik()}/>` + `<path d="${headPath(hx, hy, 10.8, 12, fx, 1.02)}" fill="${C.skin}" ${ik()}/>`;
  s += `<path d="M${n(hx - 11.4)},${n(hy + 1)} Q${n(hx - 13)},${n(hy - 17)} ${n(hx - 1)},${n(hy - 18.6)} Q${n(hx + 11)},${n(hy - 19)} ${n(hx + 11.6)},${n(hy - 3)} Q${n(hx + 8 - fx * 3)},${n(hy - 9.5)} ${n(hx + fx * 4)},${n(hy - 11)} Q${n(hx - 6)},${n(hy - 10)} ${n(hx - 11.4)},${n(hy + 1)} Z" fill="${C.hair}" ${ik()}/>` +
    [-7, -3, 1, 5].map((x, i) => `<path d="M${n(hx + x + fx * 3)},${n(hy - 10.5)} l1.6,${n(3.4 + (i % 2) * 1.2)} l1.8,-3.8 Z" fill="${C.hair}"/>`).join("") + `<path d="M${n(hx + fx * 3 - 2)},${n(hy - 17.8)} C${n(hx + fx * 3 - 3.6)},${n(hy - 23.4)} ${n(hx + fx * 3 + 2.4)},${n(hy - 26.6)} ${n(hx + fx * 3 + 5.4)},${n(hy - 22.8)} C${n(hx + fx * 3 + 3.2)},${n(hy - 24)} ${n(hx + fx * 3 + 0.6)},${n(hy - 23)} ${n(hx + fx * 3 + 1.6)},${n(hy - 17.8)} Z" fill="${C.hair}" ${ik(0.5)}/>`;
  s += `<path d="M${n(ex - 6.8)},${n(bY + worry * 1.4)} Q${n(ex - 4.6)},${n(bY - 1)} ${n(ex - 2)},${n(bY - worry * 1.6)} M${n(ex + 2)},${n(bY - worry * 1.6)} Q${n(ex + 4.6)},${n(bY - 1)} ${n(ex + 6.8)},${n(bY + worry * 1.4)}" stroke="${INK}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
  s += eye(ex - 4.3, hy - 1.2, fx < 0 ? 2.6 : 3.1, 3.1, look, open, -1, C.iris) + eye(ex + 4.3, hy - 1.2, fx > 0 ? 2.6 : 3.1, 3.1, look, open, 1, C.iris);
  s += `<path d="M${n(ex + fx * 1.5)},${n(hy + 1.8)} q${n(fx * 1.3)},2.3 ${n(-fx * 0.6)},3.1" stroke="${C.skinS}" stroke-width="0.8" fill="none" stroke-linecap="round"/>` + mouth +
    ell(ex - 6.6, hy + 4.6, 2.1, 1.2, "#f08a96", `opacity="0.45"`) + ell(ex + 6.6, hy + 4.6, 2.1, 1.2, "#f08a96", `opacity="0.45"`);
  return s;
}
export function boy(c, st = {}, t = 0) {
  const Z = st.Z ?? 3; if (!vis(c, Z)) return { svg: "", face: null };
  const C = {}; for (const k in BOY) C[k] = T_(BOY[k], st.warm ?? 0.45);
  for (const k of ["tee", "teeS", "sole"]) C[k] = mix(C[k], BOY[k], 0.45);
  const p = P(c, st.X ?? 0, st.Y ?? 0, Z), k = p.s / 100, S = st.size ?? 1, v = clamp(st.view ?? 1), front = v >= 0.5, d = (st.dir ?? 1) < 0 ? -1 : 1, sx = Math.max(0.62, Math.abs(Math.cos(v * Math.PI)));
  const bob = (st.run != null || st.walk != null) ? Math.abs(Math.cos((st.run ?? st.walk) * Math.PI * 2)) * (st.run != null ? 3 : 1.2) * (1 - clamp(st.stop || 0)) : 0;
  const body = boyBody(C, st, t, front, d), hd = boyHead(C, st, front, d, t), tilt = (st.tilt || 0) - body.lean * 0.35;   // the head rides on the bent torso and lifts a little to look ahead
  const HS = st.headK ?? 1.28, HU = (st.hunch || 0) + (st.run != null ? 2.5 : 0), inner = body.svg + `<g transform="rotate(${n(body.lean)} 0 ${n(-64 + body.squat)}) translate(0,${n(body.squat)})"><g transform="translate(0,${n(HU)}) rotate(${n(tilt)} 0 -108) translate(0,-110) scale(${HS}) translate(0,110)">${hd}</g></g>`;
  let svg = (st.shadow === false ? "" : shadow(p, 0.26)) + `<g class="ol" transform="${place(p)} translate(0,${n(-bob * k)}) scale(${n(S * sx * 1000) / 1000},${n(S)})">${inner}</g>`;
  // where the three fires sit (screen px): top of the head, each shoulder (his left = screen left in the back view)
  const scr = (lx, ly) => ({ x: p.x + lx * k * S * sx, y: p.y + (ly - bob) * k * S });
  const bl = (x, y) => { const a = body.lean * Math.PI / 180, yy = y + 64; return scr(x * Math.cos(a) - yy * Math.sin(a), -64 + body.squat + x * Math.sin(a) + yy * Math.cos(a)); };
  const hr = (x, y) => { const a = tilt * Math.PI / 180; y = -110 + (y + 110) * HS + HU; x *= HS; const yy = y + 108; return bl(x * Math.cos(a) - yy * Math.sin(a), -108 + x * Math.sin(a) + yy * Math.cos(a)); };
  const side = front ? -1 : 1, F = { head: hr(0, -141), l: bl(-13.5 * side, -110), r: bl(13.5 * side, -110) };
  const fires = st.fires || [1, 1, 1], outs = st.out || [0, 0, 0], fk = k * S * (st.fireK ?? 1.35);
  const rim = [[hr(-10.5, -134), hr(0, -141.5), hr(10.5, -134)], [bl(-4 * side, -110), bl(-12.5 * side, -112), bl(-16 * side, -103)], [bl(4 * side, -110), bl(12.5 * side, -112), bl(16 * side, -103)]];
  rim.forEach(([a, m, b2], i) => { const f = clamp(fires[i]); if (f > 0.03 && st.rim !== false) svg += ln(`M${pt(a)} Q${n(2 * m.x - (a.x + b2.x) / 2)},${n(2 * m.y - (a.y + b2.y) / 2)} ${pt(b2)}`, LIGHT.gold, Math.max(3, Math.min(6, 6 * k * S / 2.4)), `opacity="${n(0.85 * f)}" filter="url(#gblur2)"`); });
  [["head", 0], ["l", 1], ["r", 2]].forEach(([key, i]) => { svg += fire(F[key].x, F[key].y, fk, fires[i], t, i * 3 + 1, { min: st.fireMin ?? 80, lean: (st.lean || [])[i], jade: (st.jade || [])[i] }) + smoke(F[key].x, F[key].y, Math.max(fk, 9), outs[i], i); });
  const fc = hr(0, -124);
  return { svg, p, k, face: { x: fc.x, y: fc.y, r: 14 * k * S * HS }, head: fc, fires: F, hand: scr(d * 24, -48 + body.squat) };
}

// Ah-ma: short, a little stooped, grey permed curls, round glasses, a lavender blouse with small pink flowers, dark
// loose trousers, the same blue-and-white slippers. Warm but she does not smile when she gives a rule.
const AHMA = { skin: "#e8c0a0", skinS: "#c89878", hair: "#c8c4cc", hairS: "#9a96a2", top: "#b8a6d8", topS: "#8e7cb4", flower: "#f4a6c4", flowerC: "#fff4d8", pants: "#2a2e40", pantsS: "#1c1f2e", sole: "#f4f4f0", strap: "#2a5ab8", iris: "#2a1c16", glass: "#6a5a4a" };
export function ahma(c, st = {}, t = 0) {
  const Z = st.Z ?? 4; if (!vis(c, Z)) return { svg: "", face: null };
  const C = {}; for (const k in AHMA) C[k] = T_(AHMA[k], st.warm ?? 0);
  const p = P(c, st.X ?? 0, 0, Z), k = p.s / 100, d = (st.dir ?? 1) < 0 ? -1 : 1, fx = d * 0.65, bow = clamp(st.bow || 0), cntF = st.count || 0, cnt = Math.ceil(cntF - 1e-6), rz = clamp(st.raise ?? (cntF > 0 ? 1 : 0)), inc = clamp(st.incense || 0), env = clamp(st.env || 0);
  const sc = st.size ?? 1.12;
  let s = shadow(p, 0.3 * sc);
  let body = "";
  // legs + slippers (wide trousers)
  [-1, 1].forEach((g) => { body += `<path d="M${g * 2},-62 L${g * 12},-62 L${g * 11.5},-4 L${g * 3},-4 Z" fill="${g === d ? C.pants : C.pantsS}" ${ik()}/>` + `<path d="M${g * 3 - 1},-1 L${g * 12 + d * 5},-1 L${g * 12 + d * 5},-3 L${g * 3 - 1},-3 Z" fill="${C.sole}" ${ik(0.5)}/><path d="M${g * 5},-3 Q${g * 7.5 + d * 2},-7 ${g * 10 + d * 3},-3" stroke="${C.strap}" stroke-width="2.2" fill="none"/>`; });
  // upper body (bows from the hip)
  const arm = (g, near) => {
    let J = [[g * 14, -100], [g * 16, -82], [g * 13, -64]];
    if (near && rz > 0.01) J = [[g * 14, -100], [lerp(g * 16, g * 25, rz), lerp(-82, -90, rz)], [lerp(g * 13, g * 31, rz), lerp(-64, -104, rz)]];
    if (inc > 0.02) J = [[g * 14, -100], [lerp(g * 16, g * 9, inc), lerp(-82, -86, inc)], [lerp(g * 13, g * 2.5, inc), lerp(-64, -80, inc)]];
    if (env > 0.02) J = [[g * 14, -100], [lerp(g * 16, g * 12 + d * 8, env), lerp(-82, -86, env)], [lerp(g * 13, g * 3 + d * 15, env), lerp(-64, -88, env)]];   // both hands hold it OUT to her
    const h = J[2];
    let o = limb(J, 9, near ? C.top : C.topS) + `<circle cx="${n(h[0])}" cy="${n(h[1])}" r="3.3" fill="${near ? C.skin : C.skinS}" ${ik()}/>`;
    if (near && cnt > 0 && inc < 0.02) for (let i = 0; i < cnt; i++) { const a = (-0.5 + i * 0.32) * d, L = 5.4 * clamp(cntF - i) * rz; if (L < 0.3) continue; o += `<path d="M${n(h[0] + Math.sin(a) * 1.6)},${n(h[1] - 2)} l${n(Math.sin(a) * L)},${n(-Math.cos(a) * L)}" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/><path d="M${n(h[0] + Math.sin(a) * 1.6)},${n(h[1] - 2)} l${n(Math.sin(a) * L)},${n(-Math.cos(a) * L)}" stroke="${C.skin}" stroke-width="1.6" stroke-linecap="round"/>`; }
    return o;
  };
  let up = arm(-d, false);
  up += `<path d="M-14.5,-100 Q-17,-82 -14,-58 Q0,-55 14,-58 Q17,-82 14.5,-100 Q7,-104 0,-104 Q-7,-104 -14.5,-100 Z" fill="${C.top}" ${ik()}/>` + flat(`M${d * 6},-103 Q${d * 15.5},-84 ${d * 13.5},-59 L${d * 7},-58 Z`, C.topS, `opacity="0.6"`);
  for (let i = 0; i < 16; i++) { const x = -11 + hash(i * 3.3) * 22, y = -98 + hash(i * 5.1) * 38; up += [0, 1, 2, 3, 4].map((j) => `<circle cx="${n(x + Math.cos(j * 1.256) * 1.3)}" cy="${n(y + Math.sin(j * 1.256) * 1.3)}" r="0.9" fill="${C.flower}"/>`).join("") + `<circle cx="${n(x)}" cy="${n(y)}" r="0.6" fill="${C.flowerC}"/>`; }
  up += `<path d="M-4,-103.6 L0,-96 L4,-103.6" fill="none" stroke="${INK}" stroke-width="0.6"/>` + [-90, -80, -70].map((y) => `<circle cx="${n(d * 1)}" cy="${y}" r="0.8" fill="#f4f0e8" ${ik(0.4)}/>`).join("");
  // head
  const hx = d * 1, hy = -114, ex = hx + fx * 4, open = (1 - (st.blink || 0)) * 0.8, stern = clamp(st.stern ?? 0.4);
  let hd = `<path d="M-3.4,-104.5 L3.4,-104.5 L3,-99 L-3,-99 Z" fill="${C.skinS}" ${ik()}/>`;
  // the perm: a crown of small curls
  const curls = Array.from({ length: 15 }, (_, i) => { const a = Math.PI * (1.05 + i / 14 * 0.9) + 0.0, r = 12.6; return [hx + Math.cos(a) * r * 1.02, hy - 1 + Math.sin(a) * r * 1.05]; });
  hd += curls.map(([x, y], i) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(3.6 + hash(i) * 0.8)}" fill="${C.hair}" ${ik(0.5)}/>`).join("");
  hd += `<path d="${headPath(hx, hy, 10.2, 11.4, fx, 1.0)}" fill="${C.skin}" ${ik()}/>`;
  hd += curls.slice(3, 12).map(([x, y], i) => `<circle cx="${n(lerp(x, hx, 0.18))}" cy="${n(lerp(y, hy - 12, 0.25))}" r="${n(3.2 + hash(i + 5) * 0.6)}" fill="${C.hair}" ${ik(0.5)}/>`).join("") + curls.slice(4, 11).map(([x, y]) => `<path d="M${n(lerp(x, hx, 0.18) - 1.4)},${n(lerp(y, hy - 12, 0.25))} q1.4,-1.6 2.8,0" stroke="${C.hairS}" stroke-width="0.6" fill="none"/>`).join("");
  hd += `<path d="M${n(ex - 6.6)},${n(hy - 6.2 + stern * 0.8)} Q${n(ex - 4.4)},${n(hy - 7.4)} ${n(ex - 2)},${n(hy - 6.4 + stern * 1.2)} M${n(ex + 2)},${n(hy - 6.4 + stern * 1.2)} Q${n(ex + 4.4)},${n(hy - 7.4)} ${n(ex + 6.6)},${n(hy - 6.2 + stern * 0.8)}" stroke="${C.hairS}" stroke-width="1.2" fill="none" stroke-linecap="round"/>`;
  hd += eye(ex - 4.2, hy - 1, 2.2, 2, st.look ?? fx, open, -1, C.iris) + eye(ex + 4.2, hy - 1, 2.2, 2, st.look ?? fx, open, 1, C.iris);
  hd += `<circle cx="${n(ex - 4.2)}" cy="${n(hy - 1)}" r="3.6" fill="#ffffff" fill-opacity="0.08" stroke="${C.glass}" stroke-width="0.8"/><circle cx="${n(ex + 4.2)}" cy="${n(hy - 1)}" r="3.6" fill="#ffffff" fill-opacity="0.08" stroke="${C.glass}" stroke-width="0.8"/><path d="M${n(ex - 0.6)},${n(hy - 1.6)} l1.2,0" stroke="${C.glass}" stroke-width="0.8"/>`;
  hd += `<path d="M${n(ex - 7.4)},${n(hy + 2.6)} q1.4,1.6 3.2,1.2 M${n(ex + 4.4)},${n(hy + 3.8)} q1.8,0.4 3,-1.2 M${n(ex - 5)},${n(hy - 9.4)} q4,-1 9,0" stroke="${C.skinS}" stroke-width="0.6" fill="none" stroke-linecap="round"/>`;
  hd += `<path d="M${n(ex + fx * 1.5)},${n(hy + 1.6)} q${n(fx * 1.4)},2.4 ${n(-fx * 0.6)},3.1" stroke="${C.skinS}" stroke-width="0.8" fill="none" stroke-linecap="round"/>`;
  hd += (st.talk || 0) > 0.12 ? talkMouth(ex, hy + 7.4, 2.1, st.talk) : `<path d="M${n(ex - 2.4)},${n(hy + 7.6)} Q${n(ex)},${n(hy + 7.6 + 1.8 * (st.smile ?? 0) - stern * 1.2)} ${n(ex + 2.4)},${n(hy + 7.4)}" stroke="#6a2a38" stroke-width="0.9" fill="none" stroke-linecap="round"/>`;
  hd += `<path d="M${n(ex - 3.4)},${n(hy + 10.4)} q3.4,1 6.8,0" stroke="${C.skinS}" stroke-width="0.6" fill="none"/>`;
  up += `<g transform="rotate(${n(d * 4 + (st.nod || 0))} 0 -100)">${hd}</g>`;
  if (inc > 0.02) up += incense(d * 2.5, -80, 1, { n: 3, len: 17 * inc, rot: d * 14, t });
  if (env > 0.02) up += envelope(d * 16 * env, lerp(-82, -89, env), 0.82, { rot: d * 6, hair: 0.5 * env });
  up += arm(d, true);
  body += `<g transform="rotate(${n(d * (5 + bow * 32))} 0 -60)">${up}</g>`;
  s += `<g class="ol" transform="${place(p)} scale(${sc})">${body}</g>`;
  const a = d * (5 + bow * 32) * Math.PI / 180, hl = (x, y) => { const yy = y + 60; return { x: p.x + (x * Math.cos(a) - yy * Math.sin(a)) * k * sc, y: p.y + (-60 + x * Math.sin(a) + yy * Math.cos(a)) * k * sc }; };
  const fc = hl(hx, hy);
  return { svg: s, p, k, face: { x: fc.x, y: fc.y, r: 14 * k * sc }, hand: hl(d * 17, -112) };
}

// the girl in red: a bride's red jacket and long skirt (gold trim, cloud hems), long straight black hair over her face,
// pale cold hands. She hovers a little (no feet ever show), and she is sad, not monstrous.
const GIRL = { skin: "#c9d6da", skinS: "#9fb0b6", hair: "#08070c", hairL: "#24222e", red: "#b8141e", redS: "#7a0a12", redL: "#e0303a", gold: "#e8b84a", lip: "#6a1a22" };
export function girl(c, st = {}, t = 0) {
  const Z = st.Z ?? 4; if (!vis(c, Z)) return { svg: "", face: null };
  const C = {}; for (const k in GIRL) C[k] = mix(T_(GIRL[k]), GIRL[k], 0.35);   // she keeps more of her own colour: the red must burn in any light
  const fade = clamp(st.fade || 0), hov = (st.hover ?? 6) + Math.sin(t * 1.3) * 1.2, p = P(c, st.X ?? 0, 0, Z), k = p.s / 100, d = (st.dir ?? 1) < 0 ? -1 : 1, bow = clamp(st.bow || 0), rc = clamp(st.reach || 0), part = clamp(st.part || 0), gl = st.glow ?? 0.6;
  let s = `<g opacity="${n(1 - fade)}">` + (fade < 0.6 ? shadow(p, 0.2) : "");
  let g = "";
  // skirt (to the ground, hem lifted off it), then the long jacket with wide sleeves
  const sway = Math.sin(t * 0.9) * 2;
  g += `<path d="M-14,-92 C-18,-60 -22,-24 ${n(-24 + sway)},${n(-hov)} Q${n(-12 + sway)},${n(-hov + 3)} ${n(sway)},${n(-hov + 1)} Q${n(12 + sway)},${n(-hov + 3)} ${n(24 + sway)},${n(-hov)} C22,-24 18,-60 14,-92 Z" fill="${C.redS}" ${ik()}/>`;
  g += [-14, -7, 0, 7, 14].map((x, i) => ln(`M${x * 0.62},-90 Q${n(x * 0.85 + sway * 0.3)},-50 ${n(x * 1.02 + sway)},${n(-hov - 2)}`, mix(C.redS, "#000000", 0.35), 0.7)).join("") +
    `<path d="M${n(-23 + sway)},${n(-hov - 9)} Q${n(sway)},${n(-hov - 6)} ${n(23 + sway)},${n(-hov - 9)} L${n(24 + sway)},${n(-hov - 1)} Q${n(sway)},${n(-hov + 2)} ${n(-24 + sway)},${n(-hov - 1)} Z" fill="${mix(C.redS, "#000000", 0.3)}"/>` +
    Array.from({ length: 11 }, (_, i) => { const x = lerp(-21, 21, i / 10) + sway; return `<path d="M${n(x - 1.8)},${n(-hov - 5)} q0.9,-1.8 1.8,0 q0.9,1.8 1.8,0" stroke="${C.gold}" stroke-width="0.55" fill="none"/>`; }).join("") +
    `<path d="M${n(-23 + sway)},${n(-hov - 9)} Q${n(sway)},${n(-hov - 6)} ${n(23 + sway)},${n(-hov - 9)}" stroke="${C.gold}" stroke-width="0.9" fill="none"/>` +
    // the front panel of the wedding skirt: gold border, three phoenix-tail plumes, a row of gold dots
    `<path d="M-6.4,-88 L6.4,-88 L${n(8 + sway * 0.9)},${n(-hov - 9.5)} L${n(-8 + sway * 0.9)},${n(-hov - 9.5)} Z" fill="${C.red}" stroke="${C.gold}" stroke-width="0.8"/>` +
    `<g fill="none" stroke="${C.gold}" stroke-width="0.6" stroke-linecap="round"><path d="M${n(sway * 0.7)},-46 C${n(-4 + sway * 0.7)},-38 ${n(-2 + sway * 0.8)},-28 ${n(-4.4 + sway * 0.8)},-20 M${n(sway * 0.7)},-46 C${n(sway * 0.7)},-36 ${n(1 + sway * 0.8)},-28 ${n(sway * 0.8)},-19 M${n(sway * 0.7)},-46 C${n(4 + sway * 0.7)},-38 ${n(2 + sway * 0.8)},-28 ${n(4.4 + sway * 0.8)},-20"/><path d="M${n(-2 + sway * 0.7)},-50 q2,-3 4,0 q-2,2 -4,0"/></g>` +
    Array.from({ length: 6 }, (_, i) => `<circle cx="${n(sway * 0.5 + (i % 2 ? 3.4 : -3.4))}" cy="${-82 + i * 5}" r="0.55" fill="${C.gold}"/>`).join("") +
    // two tassels on gold cords from the sash
    [-1, 1].map((g2, i) => { const sw4 = Math.sin(t * 1.4 + i) * 1.4; return ln(`M${g2 * 10},-58 Q${n(g2 * 11 + sw4 * 0.5)},-48 ${n(g2 * 11.6 + sw4)},-40`, C.gold, 0.5) + `<circle cx="${n(g2 * 11.6 + sw4)}" cy="-40" r="1.1" fill="${C.gold}"/><path d="M${n(g2 * 11.6 + sw4 - 1.4)},-39.4 L${n(g2 * 11.6 + sw4 * 1.2 - 1.8)},-31 L${n(g2 * 11.6 + sw4 * 1.2 + 1.8)},-31 L${n(g2 * 11.6 + sw4 + 1.4)},-39.4 Z" fill="${mix(C.red, "#e8202a", 0.4)}" ${ik(0.3)}/>`; }).join("");
  const sleeve = (gg, near) => {
    let J = [[gg * 13, -128], [gg * 17, -104], [gg * 15, -82]];
    if (near && rc > 0.02) J = [[gg * 13, -128], [lerp(gg * 17, gg * 26 + d * 6, rc), lerp(-104, -122, rc)], [lerp(gg * 15, gg * 32 + d * 22, rc), lerp(-82, -128, rc)]];
    const h = J[2], e = J[1], ang = Math.atan2(h[1] - e[1], h[0] - e[0]);
    const cuff = `<path d="M${n(h[0] - Math.cos(ang) * 4 - Math.sin(ang) * 9)},${n(h[1] - Math.sin(ang) * 4 + Math.cos(ang) * 9)} L${n(h[0] - Math.cos(ang) * 4 + Math.sin(ang) * 9)},${n(h[1] - Math.sin(ang) * 4 - Math.cos(ang) * 9)} L${n(h[0] + Math.cos(ang) * 5 + Math.sin(ang) * 7)},${n(h[1] + Math.sin(ang) * 5 - Math.cos(ang) * 7)} L${n(h[0] + Math.cos(ang) * 5 - Math.sin(ang) * 7)},${n(h[1] + Math.sin(ang) * 5 + Math.cos(ang) * 7)} Z" fill="${near ? C.red : C.redS}" ${ik()}/>`;
    const fingers = `<g transform="translate(${n(h[0] + Math.cos(ang) * 5)},${n(h[1] + Math.sin(ang) * 5)}) rotate(${n(ang * 180 / Math.PI)})"><path d="M0,-2.6 L10,-2.1 Q15,-1.7 17,-0.7 Q15,0.4 10,0.6 L6,2 Q2,3 0,2.6 Z" fill="${mix(C.skin, "#7a90a8", 0.3)}" ${ik(0.5)}/><path d="M16,-1.4 L23.5,-0.9 L16,0.1 Z M9.6,0.4 L14.6,2.2 L9.4,1.4 Z" fill="#14101a"/><path d="M5,-1.4 L12,-1 M5,0.4 L10,0.6 M2,-1.8 q1,1.2 0,2.6 M8,-2.3 q0.6,0.8 0,1.6 M12.2,-2 q0.5,0.7 0,1.4" stroke="${C.skinS}" stroke-width="0.5" fill="none"/></g>`;
    const cb = [lerp(e[0], h[0], 0.78), lerp(e[1], h[1], 0.78)], cbn = [-Math.sin(ang) * 6.6, Math.cos(ang) * 6.6];
    return limb(J, 13, near ? C.red : C.redS) + ln(`M${n(cb[0] - cbn[0])},${n(cb[1] - cbn[1])} L${n(cb[0] + cbn[0])},${n(cb[1] + cbn[1])}`, C.gold, 2.2) + ln(`M${n(cb[0] - cbn[0])},${n(cb[1] - cbn[1])} L${n(cb[0] + cbn[0])},${n(cb[1] + cbn[1])}`, mix(C.red, "#000000", 0.2), 0.6, `stroke-dasharray="0.8 0.8"`) + fingers + cuff + `<path d="M${n(lerp(J[0][0], J[1][0], 0.5) - 5)},${n(lerp(J[0][1], J[1][1], 0.5))} q5,2 10,0" stroke="${C.gold}" stroke-width="0.7" fill="none"/>`;
  };
  let up = sleeve(-d, false);
  up += `<path d="M-13,-130 Q-18,-110 -19,-74 Q-20,-62 -18,-56 Q0,-52 18,-56 Q20,-62 19,-74 Q18,-110 13,-130 Q6,-134 0,-134 Q-6,-134 -13,-130 Z" fill="${C.red}" ${ik()}/>`;
  up += flat(`M${d * 6},-133 Q${d * 17},-110 ${d * 17.5},-57 L${d * 9},-55 Z`, C.redS, `opacity="0.55"`);
  up += `<path d="M-18.6,-80 Q0,-76 18.6,-80 L18.8,-74 Q0,-70 -18.8,-74 Z" fill="${C.gold}" ${ik(0.5)}/><path d="M${d * 4},-78 l${d * 3},12 l${d * 2.6},-1 l${-d * 1.6},-11 Z" fill="${C.gold}" ${ik(0.4)}/>` +
    // the phoenix: a curled crest, a long S neck, a spread wing of five feathers, three trailing tail plumes
    `<g transform="translate(${-d * 6},-104) scale(${d},1)" fill="none" stroke="${C.gold}" stroke-width="0.75" stroke-linecap="round"><path d="M0,-12 q2,-3 4,-1 q-1,2 -3,1 M1,-11 C3,-6 -2,-4 0,0 C2,4 6,4 7,8"/><path d="M0,0 q-6,-3 -9,-9 M0,0 q-7,-1 -11,-5 M0,0 q-7,1 -11,-1 M0,0 q-6,3 -10,3"/><path d="M7,8 q2,6 -2,12 M7,8 q5,5 4,12 M7,8 q-3,6 -6,9"/><circle cx="2" cy="-10.6" r="0.5" fill="${C.gold}"/></g>`;
  // the cloud collar (yunjian): four gold-edged lobes over the shoulders, beads on each point
  up += `<path d="M-17,-122 Q-20,-129 -13,-130 Q-11,-137 -4,-134 Q0,-139 4,-134 Q11,-137 13,-130 Q20,-129 17,-122 Q14,-115 8,-118 Q5,-111 0,-115 Q-5,-111 -8,-118 Q-14,-115 -17,-122 Z" fill="${C.redS}" stroke="${C.gold}" stroke-width="0.9" stroke-linejoin="round"/>` +
    `<path d="M-13,-124 Q-9,-127 -6,-124 M6,-124 Q9,-127 13,-124 M-3,-121 Q0,-124 3,-121" stroke="${C.gold}" stroke-width="0.5" fill="none"/>` + [[-17, -122], [-8, -118], [0, -115], [8, -118], [17, -122]].map(([x, y]) => `<circle cx="${x}" cy="${y + 1.6}" r="0.9" fill="#f4eee0"/>`).join("");
  // gold trim: the curved overlap, the hem, little cloud scrolls
  up += `<path d="M-3,-133 Q4,-120 ${d * 10},-112 L${d * 10},-56" stroke="${C.gold}" stroke-width="1.2" fill="none"/><path d="M-18,-58 Q0,-54 18,-58" stroke="${C.gold}" stroke-width="1.2" fill="none"/>` +
    [[-9, -66], [0, -63], [9, -66], [-6, -96], [5, -84]].map(([x, y]) => `<path d="M${x - 3},${y} q1.5,-2.6 3,0 q1.5,-2.6 3,0" stroke="${C.gold}" stroke-width="0.7" fill="none"/>`).join("");
  // head: the face is mostly hidden behind two curtains of hair; "part" opens a gap where one eye looks out
  const hx = 0, hy = -146;
  let hd = `<path d="M-3.4,-134 L3.4,-134 L3,-128 L-3,-128 Z" fill="${C.skinS}" ${ik()}/>`;
  hd += `<path d="M-13,-150 C-15,-170 15,-170 13,-150 L16,-74 Q0,-68 -16,-74 Z" fill="${C.hair}" ${ik()}/>`;
  hd += `<path d="${headPath(hx, hy, 9.6, 11.6, 0, 1.06)}" fill="${C.skin}" ${ik()}/>`;
  const veil = st.veil ?? 1, lift = clamp(st.lift || 0), sc0 = st.size ?? 1, L = Math.min(12, lift * 40 / Math.max(0.01, k * sc0));
  if (veil > 0.5) { const fx3 = d * 1.4;
    hd += [-1, 1].map((g2) => `<ellipse cx="${n(fx3 + g2 * 3.9)}" cy="${n(hy - 1.6)}" rx="2.7" ry="2.3" fill="#0a0408" filter="url(#gblur2)"/><ellipse cx="${n(fx3 + g2 * 3.9)}" cy="${n(hy - 1.6)}" rx="1.9" ry="1.6" fill="#050204"/><circle cx="${n(fx3 + g2 * 3.9 + d * 0.4)}" cy="${n(hy - 1.4)}" r="0.42" fill="#e8fff4"/>` +
      `<path d="M${n(fx3 + g2 * 3.9 - 0.4)},${n(hy + 0.6)} Q${n(fx3 + g2 * 4.3)},${n(hy + 4)} ${n(fx3 + g2 * 4.6)},${n(hy + 8.6)}" stroke="#0a0408" stroke-width="0.55" fill="none" opacity="0.8"/>`).join("") +
      `<ellipse cx="${n(fx3)}" cy="${n(hy + 7.6)}" rx="2.6" ry="1.5" fill="#12040a"/><path d="M${n(fx3 - 2.8)},${n(hy + 7.4)} Q${n(fx3)},${n(hy + 6.2)} ${n(fx3 + 2.8)},${n(hy + 7.4)}" stroke="#2a0a12" stroke-width="0.6" fill="none"/>`; }
  if (veil > 0.5 && lift > 0.02) hd += `<path d="M${n(hx - 2)},${n(hy + 8.4)} q2,0.6 4,0" stroke="${C.lip}" stroke-width="1.1" fill="none" stroke-linecap="round"/><path d="M${n(hx + 4)},${n(hy + 5)} q-1.2,2.3 0,3.2 q1.2,-0.9 0,-3.2 Z" fill="#eef8ff" stroke="${INK}" stroke-width="0.3" opacity="${n(lift)}"/>`;
  if (part > 0.05 && veil < 0.5) hd += `<g>${eye(hx + 3.8, hy - 0.6, 2.3, 2.1, -0.2, 1, 1, "#0a0a0a", 0.9)}<path d="M${n(hx + 1)},${n(hy - 4.4)} q3,-1.4 6,0" stroke="${C.skinS}" stroke-width="0.6" fill="none"/></g><path d="M${n(hx - 2)},${n(hy + 8.4)} q2,0.6 4,0" stroke="${C.lip}" stroke-width="1.1" fill="none" stroke-linecap="round"/>`;
  const gap = veil > 0.5 ? 9 : lerp(0.6, 6.4, part);   // under the veil the hair is parted: the face shows through the cloth
  hd += `<path d="M${n(-gap * 0.3)},-160 C-8,-158 -12,-150 -12.6,-136 L-15,-76 Q-6,-74 -2,-78 C${n(-gap * 0.4)},-110 ${n(-gap * 0.8)},-140 ${n(-gap * 0.3)},-160 Z" fill="${C.hair}" ${ik()}/>` +
    `<path d="M${n(gap * 0.3 + gap)},-160 C8,-158 12,-150 12.6,-136 L15,-76 Q6,-74 2,-78 C${n(gap)},-110 ${n(gap * 1.4)},-140 ${n(gap * 0.3 + gap)},-160 Z" fill="${C.hair}" ${ik()}/>` +
    [[-9, -150, -12, -90], [-5, -154, -6, -82], [6, -154, 7, -84], [10, -148, 12, -92]].map(([a, b2, c2, d2]) => `<path d="M${a},${b2} Q${n((a + c2) / 2 + 1)},${n((b2 + d2) / 2)} ${c2},${d2}" stroke="${C.hairL}" stroke-width="0.7" fill="none"/>`).join("");
  // the bridal veil (Fable): red from the crown to the collarbone, a gold fringe; it hides the face. "lift" raises its hem ~40 px:
  // a pale chin, one tear. Her hair falls below it to the hip.
  if (veil > 0.5) { const vb = -127 - L, sw2 = Math.sin(t * 0.8) * 0.8, vr = mix(T_("#a3161c"), "#a3161c", 0.45);
    const fxv = d * 1.4, hiV = mix(vr, "#ff8a7a", 0.3), loV = mix(vr, "#000000", 0.4);
    hd += `<path d="M-11.6,-158 C-13,-171 13,-171 11.6,-158 C13.4,-150 15.6,-142 ${n(18.5 + sw2)},${n(vb)} Q0,${n(vb + 4)} ${n(-18.5 + sw2)},${n(vb)} C-15.6,-142 -13.4,-150 -11.6,-158 Z" fill="${vr}" fill-opacity="0.66" ${ik()}/>` +
      // wet strands of her hair lie over the cloth
      `<path d="M-6,-165 C-9,-152 -4,-146 -8,-136 C-10,-131 -9,${n(vb + 2)} -11,${n(vb + 9)} M4,-166 C7,-156 2,-149 5,-141 C7,-136 6,${n(vb)} 8,${n(vb + 11)} M-1,-166 C-2,-158 1,-152 -1,-146" stroke="${C.hair}" stroke-width="0.6" fill="none" opacity="0.9"/>` +
      // the face under the cloth: a lit brow and cheek, the ridge of the nose, a hollow under it; the cloth pulls from the nose and chin
      flat(`M${n(fxv - 7)},-152 Q${n(fxv)},-156 ${n(fxv + 7)},-152 Q${n(fxv + 8)},-144 ${n(fxv + 5)},-139 Q${n(fxv)},-136.5 ${n(fxv - 5)},-139 Q${n(fxv - 8)},-144 ${n(fxv - 7)},-152 Z`, hiV, `opacity="0.22"`) +
      ln(`M${n(fxv + 0.6)},-150 Q${n(fxv + 1.6)},-146 ${n(fxv + 0.4)},-143`, loV, 0.8) + flat(`M${n(fxv - 4)},-149.5 q2,-1.2 3.4,0 q-1.7,1 -3.4,0 Z M${n(fxv + 1.6)},-149.5 q2,-1.2 3.4,0 q-1.7,1 -3.4,0 Z`, loV, `opacity="0.55"`) +
      `<path d="M${n(fxv - 4)},-139 Q-9,-134 -11,${n(vb + 2)} M${n(fxv)},-137 Q${n(fxv + 1)},-133 ${n(fxv + 1.4)},${n(vb + 3.6)} M${n(fxv + 4)},-139 Q10,-134 12.6,${n(vb + 2)} M-8,-166 Q-12,-152 -15,${n(vb + 1)}" stroke="${loV}" stroke-width="0.7" fill="none"/>` +
      Array.from({ length: 9 }, (_, i) => { const u = i / 8, xx = lerp(-17, 17, u) + sw2; return `<circle cx="${n(xx)}" cy="${n(vb + 4 * Math.sin(u * Math.PI) + 1.4)}" r="0.9" fill="${C.gold}"/>`; }).join(""); }
  hd += `<path d="M-10,-161 Q0,-167 10,-161 L8,-156 Q0,-159 -8,-156 Z" fill="${C.redS}" ${ik(0.5)}/><circle cx="${d * 9}" cy="-158" r="1.6" fill="${C.gold}" ${ik(0.4)}/>`;
  if (veil > 0.5) {
    // a bridal phoenix crown: a low rounded gold band, kingfisher-blue inlay, red silk pompoms on wires, a gold phoenix head at the front
    hd += `<path d="M-12.4,-162.6 Q-13.4,-170.4 0,-171.4 Q13.4,-170.4 12.4,-162.6 Q0,-166.4 -12.4,-162.6 Z" fill="${C.gold}" ${ik(0.5)}/>` + [-7, -2.4, 2.4, 7].map((x) => `<path d="M${x - 1.6},-165 q1.6,-2.6 3.2,0 q-1.6,1.4 -3.2,0 Z" fill="${mix(T_("#2a8aa0"), "#2a8aa0", 0.5)}"/>`).join("") +
      [[-10, -171, 1.8], [-5, -174.4, 2.1], [0, -175.6, 2.3], [5, -174.4, 2.1], [10, -171, 1.8]].map(([x, y, r], i) => ln(`M${x * 0.8},-169.6 L${x},${y + r}`, C.gold, 0.35) + `<circle cx="${x + Math.sin(t * 1.3 + i) * 0.3}" cy="${y}" r="${r}" fill="${mix(C.red, "#e8202a", 0.5)}" ${ik(0.3)}/>`).join("") +
      `<path d="M${d * -1},-171 q${d * 2},-4 ${d * 4.4},-2.6 q${d * 1.2},1 ${d * 2.6},0.4 l${d * -1.6},1.6 q${d * -2},0.4 ${d * -2.4},2 Z" fill="${C.gold}" ${ik(0.35)}/>` +
      Array.from({ length: 9 }, (_, i) => { const x = lerp(-11, 11, i / 8), L2 = 6 + (i % 2) * 3 + Math.sin(i * 1.7) * 1.2, sw3 = Math.sin(t * 1.1 + i * 0.6) * 0.5; return ln(`M${n(x)},-164 L${n(x + sw3)},${n(-164 + L2)}`, C.gold, 0.3) + `<circle cx="${n(x + sw3)}" cy="${n(-164 + L2)}" r="0.8" fill="#f4eee0"/>`; }).join("");
    // the eye hollows read THROUGH the cloth: dark, soft, with two pale pinpricks
    { const fx3 = d * 1.4; hd += [-1, 1].map((g2) => `<ellipse cx="${n(fx3 + g2 * 3.9)}" cy="${n(hy - 1.4)}" rx="3.4" ry="3" fill="#0a0204" opacity="0.5" filter="url(#gblur2)"/><ellipse cx="${n(fx3 + g2 * 3.9)}" cy="${n(hy - 1.6)}" rx="2.5" ry="2.1" fill="#0a0204" opacity="0.82"/><circle cx="${n(fx3 + g2 * 3.9 + d * 0.4)}" cy="${n(hy - 1.4)}" r="0.5" fill="#f0fff8" opacity="0.9"/>`).join(""); }
    // the mouth pulls the cloth in: a wide dark hollow low on the face, soft-edged
    const mo = clamp(st.mouth ?? 0.35) * (1 - lift), mx2 = d * 1.4, my = -139.4; hd += `<ellipse cx="${n(mx2)}" cy="${n(my + mo * 1.2)}" rx="${n(3.6 + mo * 0.8)}" ry="${n(1.2 + mo * 2.2)}" fill="#1a0206" opacity="${n(0.2 + 0.5 * mo)}" filter="url(#gblur2)"/>`;
  }
  up += `<g transform="rotate(${n(d * 3 + (st.tilt ?? 14) * -d + d * bow * 18)} 0 -130)">${hd}</g>` + sleeve(d, true);
  g += `<g transform="rotate(${n(d * bow * 26)} 0 -80)">${up}</g>`;
  const sc = st.size ?? 1;
  s += (gl > 0 ? glow(p.x, p.y - 90 * k * sc, 120 * k * sc, "jadeg", 0.35 * gl) : "") + `<g class="ol" transform="${place(p)} scale(${sc})">${g}</g></g>`;
  const a = d * bow * 26 * Math.PI / 180, R = (x, y) => { const yy = y + 80; return { x: p.x + (x * Math.cos(a) - yy * Math.sin(a)) * k * sc, y: p.y + (-80 + x * Math.sin(a) + yy * Math.cos(a)) * k * sc }; };
  const fc = R(0, -146);
  return { svg: s, p, k, face: { x: fc.x, y: fc.y, r: 16 * k * sc }, hand: R(rc > 0.5 ? (d * 32 + d * 22) + d * 12 : d * 15, rc > 0.5 ? -128 : -82) };
}
// the pale hand in the red sleeve, in screen space: origin = the fingertip; rot = direction the finger points (deg, 0 = right)
export function hand(x, y, k, o = {}) {
  const tap = Math.sin(clamp(o.tap || 0) * Math.PI) * 2.4, sl = o.sleeve ?? 90, f = clamp(o.fade || 0), t = o.t || 0, wv = Math.sin(t * 1.1) * 0.8, dr = o.drop ?? 12, id = "slv" + (UID++);
  const skin = mix(mix(T_("#d5e0da"), "#d5e0da", 0.7), "#9aaab0", 0.28), skinS = mix(skin, "#4a5a68", 0.45), lw = n(Math.max(0.12, 0.7 / k));
  const S2 = `stroke="${INK}" stroke-width="${lw}" stroke-linejoin="round"`;
  const bell = `M-20.5,-3.6 C-26,-4.6 -${n(sl * 0.45)},${n(-6 + wv)} -${sl},${n(-7.5 + wv)} L-${sl},${n(dr + 8 + wv)} C-${n(sl * 0.5)},${n(dr + 6 + wv)} -34,${n(dr + 1)} -27,${n(dr * 0.55)} C-24,${n(dr * 0.2)} -22,4.6 -20.5,3.8 Z`;
  return `<g transform="translate(${n(x)},${n(y)}) rotate(${n(o.rot ?? 0)}) scale(${n(k * 100) / 100}) translate(${n(-tap)},0)" opacity="${n(1 - f)}">` +
    `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="-21" y1="0" x2="-${sl}" y2="0"><stop offset="0" stop-color="#8c1218"/><stop offset="0.55" stop-color="#5a0a10"/><stop offset="1" stop-color="#2a0608"/></linearGradient></defs>` +
    glow(-8, 0, 16, "jadeg", 0.45 * (o.glow ?? 1)) +
    `<path d="${bell}" fill="url(#${id})" ${S2}/>` +
    `<path d="M-27,-3 C-36,-3.6 -${n(sl * 0.5)},${n(-4 + wv)} -${sl},${n(-4.6 + wv)} M-28,${n(dr * 0.45)} C-38,${n(dr * 0.75)} -${n(sl * 0.5)},${n(dr + 2 + wv)} -${sl},${n(dr + 3.4 + wv)} M-26,1 C-38,1.6 -${n(sl * 0.5)},${n(dr * 0.4 + wv)} -${sl},${n(dr * 0.42 + wv)}" stroke="#2a0608" stroke-width="${n(Math.max(0.3, 1.2 / k))}" fill="none" opacity="0.7"/>` +
    `<path d="M-21.6,-4 L-18.4,-3.2 L-18.4,3.4 L-21.6,4.2 Z" fill="${mix(T_("#e8b84a"), "#c8962e", 0.5)}" ${S2}/>` +
    // palm (7) + fingers (11): the index points and taps, the others curl back; a thumb on top
    `<path d="M-18.6,-2.8 Q-14.4,-3.5 -11,-3.1 L-11,3.2 Q-14.4,3.7 -18.6,3 Z" fill="${skin}" ${S2}/>` +
    `<path d="M-15.4,-2.9 Q-12.8,-5.8 -9.8,-5.5 Q-8.9,-5.1 -9.6,-4.5 Q-11.8,-4.1 -13.4,-2.7 Z" fill="${skin}" ${S2}/>` +
    `<path d="M-11.4,3.1 Q-9,3.6 -8,4.6 Q-7.8,5.4 -8.7,5.6 Q-9.7,5.4 -11.8,4.6 Z" fill="${skinS}" ${S2}/>` +
    `<path d="M-11.2,1.3 Q-7.4,1.8 -5.4,3 Q-4.7,3.8 -5.6,4.3 Q-6.5,4.5 -7.1,4 Q-9,3.4 -11.2,3.2 Z" fill="${skin}" ${S2}/>` +
    `<path d="M-11.2,-0.7 Q-6,-0.3 -3.2,1 Q-2.3,1.8 -3,2.5 Q-3.9,2.9 -4.7,2.3 Q-7,1.6 -11.2,1.4 Z" fill="${skin}" ${S2}/>` +
    `<path d="M-11.4,-3.1 Q-5,-3 -0.8,-2.1 Q0.5,-1.5 0,-0.6 Q-0.6,0 -1.5,-0.2 Q-5,-0.6 -11.4,-0.8 Z" fill="${skin}" ${S2}/>` +
    `<path d="M-18.4,1.2 Q-14.4,2.6 -11.2,2.2 L-11.2,3.2 Q-14.4,3.7 -18.6,3 Z M-11.2,-0.1 Q-6,0.6 -3.4,1.6 L-3.6,2.4 Q-7,1.7 -11.2,1.4 Z" fill="${skinS}" opacity="0.55"/>` +
    `<path d="M-1.6,-2 Q-0.2,-1.6 0,-0.8 Q-0.6,-0.3 -1.6,-0.4 Z M-3.4,1.2 Q-2.4,1.8 -3,2.5 Q-3.6,2.4 -3.8,1.8 Z M-5.6,3.2 Q-4.8,3.8 -5.6,4.3 Q-6,4 -6,3.6 Z" fill="#1a1620"/>` +
    `<path d="M-17,-1.8 L-12,-2.2 M-17,0 L-12,-0.4 M-17,1.6 L-12,1.4 M-1.9,-2.1 Q-0.6,-1.8 -0.4,-0.8 M-7,-2.6 q0.4,1 0,2 M-8,-0.1 q0.4,0.9 0,1.8 M-15,-1 Q-13.6,0 -12.2,-0.4" stroke="${skinS}" stroke-width="${n(Math.max(0.12, 0.5 / k))}" fill="none"/>` +
    // two strands of her hair fall across the sleeve: she is right there, just out of the frame
    `<path d="M-${n(sl * 0.42)},-16 C-${n(sl * 0.4)},-4 -${n(sl * 0.48)},6 -${n(sl * 0.45)},${n(dr + 12 + wv)} M-${n(sl * 0.56)},-16 C-${n(sl * 0.53)},-2 -${n(sl * 0.62)},8 -${n(sl * 0.58)},${n(dr + 14 + wv)}" stroke="#08070c" stroke-width="${n(Math.max(0.3, 1.2 / k))}" fill="none" opacity="0.85"/></g>`;
}
// the narrator, grown up, from behind in his desk chair: short hair, a charcoal hoodie. One fire left on his left shoulder.
export function narrator(c, st = {}, t = 0) {
  const Z = st.Z ?? 2.4; if (!vis(c, Z)) return { svg: "", face: null };
  const C = { skin: T_("#e8c0a0"), skinS: T_("#c49878"), hair: T_("#141018"), hood: T_("#3a3c46"), hoodS: T_("#24262e"), chair: S_("#1c1e24"), chairL: S_("#3a3e48") };
  const p = P(c, st.X ?? 0, 0, Z), k = p.s / 100, turn = clamp(st.head || 0);
  let g = "";
  // the chair back, low: he sits, so his shoulders are ~125 cm up
  g += `<path d="M-26,-70 Q-28,-96 -22,-108 L22,-108 Q28,-96 26,-70 Z" fill="${C.chair}" ${ik()}/><path d="M-20,-104 L20,-104" stroke="${C.chairL}" stroke-width="1" fill="none"/>`;
  g += `<path d="M-24,-124 Q-27,-100 -24,-66 L24,-66 Q27,-100 24,-124 Q12,-131 0,-131 Q-12,-131 -24,-124 Z" fill="${C.hood}" ${ik()}/>` + flat(`M8,-130 Q24,-120 23,-68 L14,-67 Z`, C.hoodS, `opacity="0.6"`);
  g += `<path d="M-14,-131 Q-16,-122 -10,-117 Q0,-114 10,-117 Q16,-122 14,-131 Q0,-136 -14,-131 Z" fill="${C.hoodS}" ${ik()}/><path d="M-9,-124 Q0,-121 9,-124" stroke="${INK}" stroke-width="0.5" fill="none"/>`;
  const kx = turn * 3;
  g += `<g transform="translate(${n(kx)},0)"><ellipse cx="-9.6" cy="-146" rx="2.2" ry="3.4" fill="${C.skinS}" ${ik()}/><ellipse cx="9.6" cy="-146" rx="2.2" ry="3.4" fill="${C.skinS}" ${ik()}/>` +
    `<path d="M-9.6,-145 C-11,-164 11,-164 9.6,-145 C9.2,-136 4.6,-132.5 0,-132.5 C-4.6,-132.5 -9.2,-136 -9.6,-145 Z" fill="${C.skin}" ${ik()}/>` +
    `<path d="M-10.2,-146 C-11.6,-166 11.6,-166 10.2,-146 Q8,-140.5 4,-139.5 Q0,-140.6 -4,-139.5 Q-8,-140.5 -10.2,-146 Z" fill="${C.hair}" ${ik()}/>` +
    (turn > 0.3 ? `<path d="M${n(5 + turn * 2)},-146 Q${n(10 + turn * 3)},-148 ${n(9.6 + turn * 4)},-141 Q${n(9 + turn * 3)},-136 ${n(5)},-135 Z" fill="${C.skin}" ${ik()}/>` + eye(8.6 + turn * 2.6, -147, 1.8 * turn + 0.3, 2.2, 0.9, 1, 1) : "") + `</g>`;
  const dip = (st.dip || 0) * 1.6, svg = `<g class="ol" transform="${place(p)}"><g transform="rotate(${n(-dip * 0.8)} 0 -66)">${g}</g></g>`;
  const sh = (x, y) => ({ x: p.x + x * k, y: p.y + (y + (x < 0 ? dip : -dip * 0.3)) * k });
  const out = { svg, p, k, face: { ...sh(0, -146), r: 14 * k }, shoulder: { l: sh(-19, -127), r: sh(19, -127) } };
  out.svg += fire(out.shoulder.l.x, out.shoulder.l.y, k * 1.3, st.fire ?? 0.55, t, 7, { min: 110, lean: st.lean || 0, jade: st.jade || 0 });
  return out;
}

// ---------------------------------------------------------------- AH-MA'S FRONT ROOM (the family altar)
// Back wall at HOME.z: the iron front door on the left, a louvred window, the red altar table on the right.
export const HOME = { z: 6, door: { x0: -2.15, x1: -0.95, y1: 2.05 }, win: { x0: -0.6, x1: 0.05, y0: 1.25, y1: 1.95 }, altar: { x0: 0.25, x1: 2.15, top: 1.02, z0: 5.42 },
  ahma: { X: -0.45, Z: 4.3 }, boy: { X: 0.55, Z: 4.05 }, mid: { X: -0.4, Z: 3.9 },
  cam: { room: { x: 0.35, y: 1.15, z: 1.3, h0: 1060 }, door: { x: -1.3, y: 1.2, z: 2.2, h0: 990 }, altar: { x: 1.1, y: 1.35, z: 2.7, h0: 940 }, tap: { x: -0.5, y: 1.25, z: 1.9, h0: 960 }, close: { x: -0.45, y: 1.2, z: 2.9, h0: 900 } } };
export function home(c, t = 0, o = {}) {
  const K = HOME, b = board(c, 0, 0, K.z), lamps = o.lamps ?? 1, dawn = clamp(o.dawn || 0), f = fl(t, 2, 0.6) * lamps, A = K.altar;
  const redAt = (x, y) => clamp(1 - Math.hypot(x - 1.2, y - 1.3) / 3.4);
  const lit = (col, x, y, amt = 0.55) => mix(mix(col, "#0c0406", 0.55 * (1 - redAt(x, y)) * (1 - dawn * 0.7)), "#ff5a42", f * amt * redAt(x, y) * (1 - dawn * 0.5));
  let s = `<rect width="${W}" height="${H}" fill="${lit(S_("#3a2a26"), c.x, 2.6)}"/>`;
  // ceiling edge + a dark fluorescent tube
  s += flat(rect(b, c.x - 6, 2.75, c.x + 6, 4), lit(S_("#cfc6b2"), c.x, 2.8, 0.25)) + shp(rect(b, -0.6, 2.62, 0.9, 2.68), mix(S_("#e8eef0"), "#ffffff", 0.2 * dawn), b.lw);
  // plaster above, the tiled dado below (small square tiles every old Taiwanese house has)
  s += flat(rect(b, c.x - 6, 1.1, c.x + 6, 2.75), lit(S_("#d6ceb4"), 0.6, 1.9)) + flat(rect(b, c.x - 6, 0, c.x + 6, 1.1), lit(S_("#8eb0a2"), 0.6, 0.6));
  for (let i = -30; i <= 30; i++) { const x = c.x + i * 0.2; s += ln(`M${b.pt(x, 0)} L${b.pt(x, 1.1)}`, lit(S_("#6a8a7e"), x, 0.6), 0.8, `opacity="0.6"`); }
  for (let j = 1; j < 6; j++) s += ln(`M${b.pt(c.x - 6, j * 0.2)} L${b.pt(c.x + 6, j * 0.2)}`, lit(S_("#6a8a7e"), c.x, 0.6), 0.8, `opacity="0.6"`);
  s += shp(rect(b, c.x - 6, 1.08, c.x + 6, 1.14), lit(S_("#a8a090"), c.x, 1.1), b.lw);
  // water stains + a long crack (old house)
  s += flat(ring(b.x(-0.3), b.y(2.5), b.k * 0.35, 5, 0.25, 12, 0.6), lit(S_("#b0a68c"), -0.3, 2.5), `opacity="0.5"`) + ln(`M${b.pt(2.5, 2.7)} L${b.pt(2.42, 2.3)} L${b.pt(2.55, 2.0)} L${b.pt(2.47, 1.7)}`, lit(S_("#8a8270"), 2.5, 2.2), 1);
  // the iron door: dark green steel, a grille window in its upper half (bars + curls), a mail flap
  const D = K.door, dop = clamp(o.door || 0);
  s += shp(rect(b, D.x0 - 0.08, 0, D.x1 + 0.08, D.y1 + 0.08), lit(S_("#2a2a2a"), -1.5, 1), b.lw);
  if (dop > 0.02) { const night = mix("#04161a", LIGHT.jade, 0.12); s += flat(rect(b, D.x0, 0, D.x1, D.y1), night) + lightBlobs(b.x((D.x0 + D.x1) / 2), b.y(1), [b.k * 0.5], LIGHT.jade, [0.25 * dop], 91, 2); }
  const dx1 = lerp(D.x1, D.x0 + 0.08, dop);
  s += shp(`M${b.pt(D.x0, 0)} L${b.pt(dx1, 0 - dop * 0.05)} L${b.pt(dx1, D.y1 + dop * 0.05)} L${b.pt(D.x0, D.y1)} Z`, lit(S_("#3e5a52"), -1.5, 1, 0.3), b.lw);
  if (dop < 0.5) {
    const gx0 = D.x0 + 0.14, gx1 = D.x1 - 0.14, gy0 = 1.15, gy1 = 1.85, gl = mix("#0a1412", "#9ac0d8", dawn * 0.8);
    s += flat(rect(b, gx0, gy0, gx1, gy1), gl);
    for (let i = 1; i < 7; i++) { const x = lerp(gx0, gx1, i / 7); s += ln(`M${b.pt(x, gy0)} L${b.pt(x, gy1)}`, lit(S_("#26302e"), x, 1.5), Math.max(2, b.k * 0.018)); }
    [0.33, 0.66].forEach((v) => { const y = lerp(gy0, gy1, v); s += ln(`M${b.pt(gx0, y)} L${b.pt(gx1, y)}`, lit(S_("#26302e"), -1.5, y), Math.max(2, b.k * 0.018)); });
    for (let i = 0; i < 3; i++) { const cx = b.x(lerp(gx0, gx1, (i + 0.5) / 3)), cy = b.y(1.5), r = b.k * 0.07; s += ln(`M${n(cx - r)},${n(cy)} a${n(r)},${n(r)} 0 1 1 ${n(r)},${n(r)} M${n(cx + r)},${n(cy)} a${n(r)},${n(r)} 0 1 1 ${n(-r)},${n(-r)}`, lit(S_("#26302e"), -1.5, 1.5), Math.max(1.5, b.k * 0.012)); }
    s += shp(rect(b, D.x1 - 0.2, 0.95, D.x1 - 0.1, 1.08), lit(S_("#c8b070"), -1.1, 1), b.lw) + shp(rect(b, (D.x0 + D.x1) / 2 - 0.15, 0.62, (D.x0 + D.x1) / 2 + 0.15, 0.68), lit(S_("#24302c"), -1.5, 0.6), b.lw);
    if (dawn > 0.02) s += lightBlobs(b.x(-1.55), b.y(1.5), [b.k * 0.6], "#c8dcff", [0.18 * dawn], 93, 1.2);
  }
  s += lightBlobs(b.x(-1.55), b.y(1.0), [b.k * 1.2], "#ff5a42", [0.06 * f], 95, 1.3);
  // the louvred window (dark glass at night, grey-blue at dawn)
  const Wn = K.win;
  s += shp(rect(b, Wn.x0, Wn.y0, Wn.x1, Wn.y1), mix(lit(S_("#0e1418"), -0.3, 1.6, 0.2), "#a8c0e0", dawn * 0.85), b.lw);
  for (let i = 1; i < 8; i++) { const y = lerp(Wn.y0, Wn.y1, i / 8); s += ln(`M${b.pt(Wn.x0, y)} L${b.pt(Wn.x1, y - 0.03)}`, lit(S_("#4a5458"), -0.3, y, 0.3), Math.max(1.4, b.k * 0.01)); }
  if (dawn > 0.02) s += lightBlobs(b.x((Wn.x0 + Wn.x1) / 2), b.y(1.6), [b.k * 0.8, b.k * 0.45], "#d8e6ff", [0.15 * dawn, 0.22 * dawn], 97, 1.1);
  { const cx = b.x(-0.35), cy = b.y(2.32), r = b.k * 0.15; s += `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r * 1.12)}" fill="${lit(S_("#6a4a2a"), -0.35, 2.3)}" stroke="${INK}" stroke-width="${b.lw}"/><circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="${lit(S_("#f2ecd8"), -0.35, 2.3)}" stroke="${INK}" stroke-width="${b.lw}"/>` +
      Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2; return ln(`M${n(cx + Math.sin(a) * r * 0.82)},${n(cy - Math.cos(a) * r * 0.82)} L${n(cx + Math.sin(a) * r * 0.92)},${n(cy - Math.cos(a) * r * 0.92)}`, INK, Math.max(1, r * 0.04)); }).join("") +
      ln(`M${n(cx)},${n(cy)} L${n(cx)},${n(cy - r * 0.72)} M${n(cx)},${n(cy)} L${n(cx + r * 0.5)},${n(cy)}`, INK, Math.max(1.4, r * 0.06)) + `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r * 0.06)}" fill="${INK}"/>`; }
  [[0.6, 2.45, 0.22], [2.0, 0.9, 0.16], [-2.6, 1.6, 0.2], [0.15, 1.3, 0.1]].forEach(([x, y, r], i) => { s += flat(ring(b.x(x), b.y(y), b.k * r, 60 + i, 0.3, 11, 0.8), lit(S_("#e8e0cc"), x, y), `opacity="0.55"`) + ln(`M${b.pt(x - r * 0.6, y + r * 0.2)} q${n(b.k * r * 0.3)},${n(b.k * r * 0.2)} ${n(b.k * r * 0.8)},${n(-b.k * r * 0.1)}`, lit(S_("#9a9078"), x, y), 1); });
  { const tb = board(c, -0.25, 0, 5.75), k = tb.k / 100, x = (v) => n(tb.p.x + v * k), y = (v) => n(tb.p.y - v * k), lw = n(Math.max(0.5, 0.4 * k)), wood = lit(S_("#7a4a2a"), -0.25, 0.4);
    s += `<path d="M${x(-30)},${y(46)} L${x(30)},${y(46)} L${x(30)},${y(41)} L${x(-30)},${y(41)} Z M${x(-27)},${y(41)} L${x(-24)},${y(41)} L${x(-24)},${y(0)} L${x(-27)},${y(0)} Z M${x(24)},${y(41)} L${x(27)},${y(41)} L${x(27)},${y(0)} L${x(24)},${y(0)} Z" fill="${wood}" stroke="${INK}" stroke-width="${lw}"/>` +
      `<path d="M${x(-16)},${y(46)} L${x(-16)},${y(78)} Q${x(-16)},${y(84)} ${x(-10)},${y(85)} L${x(-2)},${y(85)} Q${x(4)},${y(84)} ${x(4)},${y(78)} L${x(4)},${y(46)} Z" fill="${lit(S_("#d8282a"), -0.3, 0.6, 0.3)}" stroke="${INK}" stroke-width="${lw}"/>` +
      [[-12, 60], [-6, 70], [0, 56], [-9, 78], [-2, 64]].map(([px, py]) => [0, 1, 2, 3, 4].map((j) => `<circle cx="${n(tb.p.x + (px + Math.cos(j * 1.256) * 1.6) * k)}" cy="${n(tb.p.y - (py + Math.sin(j * 1.256) * 1.6) * k)}" r="${n(1.1 * k)}" fill="${lit(S_("#f4e8d8"), -0.3, 0.6)}"/>`).join("")).join("") +
      `<path d="M${x(-14)},${y(85)} L${x(2)},${y(85)} L${x(1)},${y(90)} L${x(-13)},${y(90)} Z M${x(4)},${y(74)} Q${x(11)},${y(74)} ${x(10)},${y(62)} L${x(4)},${y(60)}" fill="${lit(S_("#c8c4bc"), -0.3, 0.6)}" stroke="${INK}" stroke-width="${lw}"/>` +
      [12, 21].map((cx2) => `<path d="M${x(cx2 - 4)},${y(46)} L${x(cx2 - 3.4)},${y(54)} L${x(cx2 + 3.4)},${y(54)} L${x(cx2 + 4)},${y(46)} Z" fill="${lit(S_("#f0f0ea"), 0, 0.6)}" stroke="${INK}" stroke-width="${lw}"/>`).join(""); }
  [[-1.75, 5.55], [-1.45, 5.6]].forEach(([x0, z0], i) => { if (!vis(c, z0)) return; const b2 = board(c, x0, 0, z0), k = b2.k / 100; [-1, 1].forEach((g) => { const x = b2.p.x + g * 5 * k; s += ell(x, b2.p.y, 4.2 * k, 1.6 * k, lit(S_("#f4f4f0"), x0, 0), `stroke="${INK}" stroke-width="${n(Math.max(0.4, 0.3 * k))}"`) + ln(`M${n(x - 3 * k)},${n(b2.p.y - 0.6 * k)} Q${n(x)},${n(b2.p.y - 3.4 * k)} ${n(x + 3 * k)},${n(b2.p.y - 0.6 * k)}`, lit(S_(i ? "#c83a3a" : "#2a5ab8"), x0, 0), Math.max(1, 1.6 * k)); }); });
  // a tear-off calendar (red top, blank pages) + an old framed portrait above the altar
  s += shp(rect(b, 2.3, 1.45, 2.62, 1.95), lit(S_("#f2eee4"), 2.4, 1.7), b.lw) + flat(rect(b, 2.3, 1.82, 2.62, 1.95), lit(S_("#c8282a"), 2.4, 1.9)) + [1.55, 1.62, 1.69].map((y) => ln(`M${b.pt(2.36, y)} L${b.pt(2.56, y)}`, lit(S_("#a8a49c"), 2.4, y), 1)).join("");
  { const px = 1.85, py = 1.95; s += shp(rect(b, px - 0.17, py - 0.22, px + 0.17, py + 0.22), lit(S_("#2a1a12"), px, py), b.lw) + flat(rect(b, px - 0.13, py - 0.18, px + 0.13, py + 0.18), lit(S_("#cfc8b8"), px, py)) +
    flat(ring(b.x(px), b.y(py + 0.03), b.k * 0.065, 3, 0.05, 12, 1.15), lit(S_("#5a5450"), px, py)) + flat(`M${b.pt(px - 0.12, py - 0.18)} Q${b.pt(px, py - 0.02)} ${b.pt(px + 0.12, py - 0.18)} Z`, lit(S_("#3a3634"), px, py)); }
  // THE ALTAR TABLE: tall red lacquer, carved apron, a back tier; the ancestor tablet, two red lamps, the incense burner
  const ab = board(c, 0, 0, A.z0), red = lit(S_("#8a1c16"), 1.2, 0.8, 0.4), redL = lit(S_("#b8322a"), 1.2, 1, 0.5), gold = mix(lit(S_("#c89a3a"), 1.2, 1), "#ffd27a", 0.2 * f);
  s += shp(rect(b, A.x0 + 0.1, A.top, A.x1 - 0.1, A.top + 0.42), red, b.lw) + shp(rect(b, A.x0 + 0.06, A.top + 0.4, A.x1 - 0.06, A.top + 0.46), redL, b.lw);
  // back tier: the tablet in its shrine box
  { const tx = 1.2, tb = board(c, tx, A.top + 0.42, K.z - 0.05); s += shp(`M${tb.pt(-0.32, 0)} L${tb.pt(0.32, 0)} L${tb.pt(0.32, 0.62)} L${tb.pt(0, 0.74)} L${tb.pt(-0.32, 0.62)} Z`, lit(S_("#6a1410"), tx, 1.7, 0.4), tb.lw) + shp(rect(tb, -0.24, 0.04, 0.24, 0.58), lit(S_("#2a0a08"), tx, 1.7, 0.6), tb.lw) +
    shp(`M${tb.pt(-0.08, 0.08)} L${tb.pt(0.08, 0.08)} L${tb.pt(0.08, 0.46)} Q${tb.pt(0, 0.54)} ${tb.pt(-0.08, 0.46)} Z`, mix(gold, "#e8c060", 0.3), tb.lw) + ln(`M${tb.pt(0, 0.14)} L${tb.pt(0, 0.42)}`, lit(S_("#8a5a1a"), tx, 1.7), Math.max(1, tb.k * 0.012)); }
  // the front deck
  s += shp(`M${pt(P(c, A.x0, A.top, A.z0))} L${pt(P(c, A.x1, A.top, A.z0))} L${pt(P(c, A.x1, A.top, K.z))} L${pt(P(c, A.x0, A.top, K.z))} Z`, redL, b.lw);
  s += shp(rect(ab, A.x0, 0, A.x1, A.top), red, ab.lw) + shp(rect(ab, A.x0, A.top - 0.2, A.x1, A.top), redL, ab.lw);
  for (let i = 0; i < 5; i++) { const x = lerp(A.x0 + 0.15, A.x1 - 0.15, (i + 0.5) / 5); s += shp(`M${ab.pt(x - 0.12, A.top - 0.05)} Q${ab.pt(x, A.top - 0.2)} ${ab.pt(x + 0.12, A.top - 0.05)}`, "none", Math.max(1, ab.k * 0.008)).replace('fill="none"', `fill="none" stroke="${gold}"`); }
  s += shp(rect(ab, A.x0 + 0.12, 0.08, A.x1 - 0.12, A.top - 0.26), lit(S_("#6a1410"), 1.2, 0.5, 0.3), ab.lw) + shp(rect(ab, A.x0 + 0.2, 0.16, (A.x0 + A.x1) / 2 - 0.04, A.top - 0.34), lit(S_("#7a1812"), 1.0, 0.5, 0.3), ab.lw) + shp(rect(ab, (A.x0 + A.x1) / 2 + 0.04, 0.16, A.x1 - 0.2, A.top - 0.34), lit(S_("#7a1812"), 1.4, 0.5, 0.3), ab.lw);
  [(A.x0 + A.x1) / 2 - 0.1, (A.x0 + A.x1) / 2 + 0.1].forEach((x) => { s += `<circle cx="${n(ab.x(x))}" cy="${n(ab.y(0.55))}" r="${n(Math.max(2, ab.k * 0.02))}" fill="${gold}"/>`; });
  // things on the deck
  const on = (x, z, fn) => { const q = board(c, x, A.top, z); return fn(q.p.x, q.p.y, q.k / 100); };
  // the two red lamps (lotus base, red glass flame shape)
  const lamp = (x, y, k) => shp(`M${n(x - 5 * k)},${n(y)} L${n(x + 5 * k)},${n(y)} L${n(x + 3 * k)},${n(y - 4 * k)} L${n(x - 3 * k)},${n(y - 4 * k)} Z`, gold, Math.max(0.6, 0.35 * k)) + ln(`M${n(x)},${n(y - 4 * k)} L${n(x)},${n(y - 22 * k)}`, gold, Math.max(1.4, 1.4 * k)) +
    shp(`M${n(x - 6 * k)},${n(y - 22 * k)} Q${n(x - 8 * k)},${n(y - 27 * k)} ${n(x - 4 * k)},${n(y - 28 * k)} Q${n(x)},${n(y - 24 * k)} ${n(x + 4 * k)},${n(y - 28 * k)} Q${n(x + 8 * k)},${n(y - 27 * k)} ${n(x + 6 * k)},${n(y - 22 * k)} Z`, gold, Math.max(0.6, 0.35 * k)) +
    shp(`M${n(x)},${n(y - 44 * k)} C${n(x - 7 * k)},${n(y - 38 * k)} ${n(x - 6 * k)},${n(y - 28 * k)} ${n(x)},${n(y - 27 * k)} C${n(x + 6 * k)},${n(y - 28 * k)} ${n(x + 7 * k)},${n(y - 38 * k)} ${n(x)},${n(y - 44 * k)} Z`, mix("#6a0a08", LIGHT.altar, 0.3 + 0.7 * lamps), Math.max(0.6, 0.35 * k)) +
    ell(x - 1.5 * k, y - 36 * k, 1.6 * k, 3 * k, "#ffd0c0", `opacity="${n(0.7 * lamps)}"`) + glow(x, y - 35 * k, 120 * k * f, "redg", lamps);
  s += on(A.x0 + 0.22, A.z0 + 0.3, lamp) + on(A.x1 - 0.22, A.z0 + 0.3, lamp);
  // the incense burner (bronze, three feet), the sticks, the smoke
  s += on(1.2, A.z0 + 0.22, (x, y, k) => shp(`M${n(x - 11 * k)},${n(y - 4 * k)} Q${n(x - 12 * k)},${n(y - 14 * k)} ${n(x - 9 * k)},${n(y - 15 * k)} L${n(x + 9 * k)},${n(y - 15 * k)} Q${n(x + 12 * k)},${n(y - 14 * k)} ${n(x + 11 * k)},${n(y - 4 * k)} Q${n(x)},${n(y)} ${n(x - 11 * k)},${n(y - 4 * k)} Z`, mix(gold, "#8a6a2a", 0.4), Math.max(0.6, 0.4 * k)) +
    ell(x, y - 15 * k, 9 * k, 2.2 * k, lit(S_("#7a7268"), 1.2, 1.1)) + [-8, 0, 8].map((dx) => ln(`M${n(x + dx * k)},${n(y - 2 * k)} l0,${n(3 * k)}`, mix(gold, "#8a6a2a", 0.4), Math.max(1, 1.6 * k))).join("") + (o.smoke !== 0 ? incense(x, y - 15 * k, k, { n: 3, len: 30, rot: 0, t, smoke: o.smoke ?? 1 }) : ""));
  // fruit plate + tea cups; at dawn, the food Ah-ma sets out + the envelope
  const plate = (x, y, k, col) => ell(x, y - 1 * k, 12 * k, 3 * k, lit(S_("#e8e4dc"), 1.2, 1.1), ik(Math.max(0.5, 0.35 * k))) + [[-6, -4], [0, -5], [6, -4], [-3, -10], [3, -10]].map(([dx, dy]) => `<circle cx="${n(x + dx * k)}" cy="${n(y + dy * k)}" r="${n(4 * k)}" fill="${lit(S_(col), 1.2, 1.1, 0.3)}" ${ik(Math.max(0.5, 0.35 * k))}/>`).join("");
  s += on(0.62, A.z0 + 0.18, (x, y, k) => plate(x, y, k, "#f09a2a")) + on(1.78, A.z0 + 0.18, (x, y, k) => [-5, 5].map((dx) => shp(`M${n(x + dx * k - 3 * k)},${n(y - 5 * k)} L${n(x + dx * k - 2.4 * k)},${n(y)} L${n(x + dx * k + 2.4 * k)},${n(y)} L${n(x + dx * k + 3 * k)},${n(y - 5 * k)} Z`, lit(S_("#f2f0ea"), 1.7, 1.1), Math.max(0.5, 0.35 * k))).join(""));
  if (o.food) s += on(0.9, A.z0 + 0.06, (x, y, k) => ell(x, y - 2 * k, 9 * k, 3 * k, lit(S_("#f4f2ec"), 0.9, 1.1), ik(0.5)) + ell(x, y - 5 * k, 7 * k, 3.4 * k, lit(S_("#fbfaf4"), 0.9, 1.1))) + on(1.55, A.z0 + 0.06, (x, y, k) => plate(x, y, k, "#e0b84a"));
  if (o.env) s += on(1.2, A.z0 + 0.08, (x, y, k) => ell(x + 1.5 * k, y - 2.2 * k, 7.6 * k, 2.2 * k, "#000", `opacity="0.4"`) + `<g transform="translate(${n(x)},${n(y - 3 * k)}) scale(1,0.3) translate(${n(-x)},${n(-y + 3 * k)})">` + envelope(x, y - 3 * k, k * 1.0, { rot: 0, hair: 0.8 }) + `</g>`);
  // red light pooling on the floor in front of the altar
  const fp = P(c, 1.2, 0, 4.6);
  // the floor: terrazzo with tile seams
  let fl0 = flat(`M${pt(P(c, c.x - 8, 0, K.z))} L${pt(P(c, c.x + 8, 0, K.z))} L${pt(P(c, c.x + 8, 0, c.z + NEAR + 0.05))} L${pt(P(c, c.x - 8, 0, c.z + NEAR + 0.05))} Z`, lit(S_("#9a948a"), c.x, 0, 0.3));
  for (let i = -12; i <= 12; i++) fl0 += ln(`M${pt(P(c, c.x + i * 0.5, 0, K.z))} L${pt(P(c, c.x + i * 0.5, 0, c.z + NEAR + 0.05))}`, lit(S_("#7a746c"), c.x, 0), 0.9, `opacity="0.6"`);
  [5.5, 5.0, 4.5, 4.0, 3.5, 3.0, 2.5, 2.0].forEach((z) => { if (vis(c, z)) fl0 += ln(`M${pt(P(c, c.x - 8, 0, z))} L${pt(P(c, c.x + 8, 0, z))}`, lit(S_("#7a746c"), c.x, 0), 0.9, `opacity="0.6"`); });
  fl0 += glow(fp.x, fp.y, fp.s * 1.6, "redg", 0.5 * f);
  s = s.replace(/^(<rect[^>]*\/>)/, (m) => m + fl0);
  // a red plastic stool + a blue standing fan (left, by the door)
  let front = "";
  if (vis(c, 4.9)) { const st = board(c, -0.75, 0, 5.2); front += shp(`M${st.pt(-0.17, 0.42)} L${st.pt(0.17, 0.42)} L${st.pt(0.14, 0)} L${st.pt(0.1, 0)} L${st.pt(0.08, 0.3)} L${st.pt(-0.08, 0.3)} L${st.pt(-0.1, 0)} L${st.pt(-0.14, 0)} Z`, lit(S_("#d8342a"), -0.75, 0.3, 0.3), st.lw) + flat(`M${st.pt(-0.18, 0.42)} L${st.pt(0.18, 0.42)} L${st.pt(0.16, 0.47)} L${st.pt(-0.16, 0.47)} Z`, lit(S_("#e8483a"), -0.75, 0.4, 0.3)); }
  if (vis(c, 5.4)) { const fn = board(c, -2.5, 0, 5.4), spin = t * 14; front += ln(`M${fn.pt(0, 0.04)} L${fn.pt(0, 0.95)}`, lit(S_("#d8dce0"), -2.5, 0.5), Math.max(2, fn.k * 0.03)) + ell(fn.x(0), fn.y(0.02), fn.k * 0.18, fn.k * 0.04, lit(S_("#3a6ab8"), -2.5, 0), ik(fn.lw)) +
    `<circle cx="${n(fn.x(0))}" cy="${n(fn.y(1.12))}" r="${n(fn.k * 0.2)}" fill="${lit(S_("#5a8ad8"), -2.5, 1.1, 0.3)}" fill-opacity="0.55" ${ik(fn.lw)}/>` + [0, 1, 2].map((i) => { const a = spin + i * 2.09; return flat(ring(fn.x(0) + Math.cos(a) * fn.k * 0.09, fn.y(1.12) + Math.sin(a) * fn.k * 0.09, fn.k * 0.07, i, 0.2, 8, 0.6), lit(S_("#8ab4f0"), -2.5, 1.1), `opacity="0.7"`); }).join("") + `<circle cx="${n(fn.x(0))}" cy="${n(fn.y(1.12))}" r="${n(fn.k * 0.03)}" fill="${lit(S_("#d8dce0"), -2.5, 1.1)}"/>`; }
  return { back: s + front, front: "" };   // the stool + fan stand behind every spot the cast uses
}

// ---------------------------------------------------------------- THE RIVER on lantern night
export const RIVER = { bank: 3.2, water: -1.1, boy: { X: 0.1, Z: 2.5 }, girl: { X: -0.55, Z: 1.7 },
  cam: { bank: { x: 0.25, y: 1.4, z: -0.6, h0: 1020 }, low: { x: 0.0, y: 0.6, z: 1.2, h0: 1180 } } };
function paperHouse(c, X, Z, t, seed, col) {
  if (!vis(c, Z)) return { svg: "", refl: "" };
  const Y = RIVER.water + 0.02 + Math.sin(t * 1.6 + seed) * 0.015, b = board(c, X, Y, Z), w = 0.34, h = 0.22, bob = Math.sin(t * 1.3 + seed * 2) * 3;
  const body = rect(b, -w / 2, 0, w / 2, h), roof = `M${b.pt(-w / 2 - 0.04, h)} L${b.pt(0, h + 0.14)} L${b.pt(w / 2 + 0.04, h)} Z`, wn = rect(b, -0.06, 0.05, 0.06, 0.16);
  const g = (s) => `<g transform="translate(0,${n(bob)})">${s}</g>`;
  const svg = g(glow(b.x(0), b.y(h * 0.5), b.k * 0.75 * fl(t, seed), "fireg", 0.8) + shp(body, mix(col, "#fff0c0", 0.45), b.lw) + shp(roof, mix(col, "#000000", 0.15), b.lw) + flat(wn, "#fff4c0") + ln(`M${b.pt(-w / 2, h * 0.5)} L${b.pt(w / 2, h * 0.5)}`, mix(col, "#000000", 0.25), b.lw));
  const rp = P(c, X, RIVER.water, Z), q = P(c, X, RIVER.water - 1.4, Z + 0.4);
  const refl = flat(`M${n(rp.x - rp.s * 0.14)},${n(rp.y)} L${n(rp.x + rp.s * 0.14)},${n(rp.y)} L${n(q.x + q.s * 0.05)},${n(q.y)} L${n(q.x - q.s * 0.05)},${n(q.y)} Z`, "#ffc870", `opacity="0.32"`);
  return { svg, refl };
}
export function river(c, t = 0, o = {}) {
  const sk = skyBack(c, t), R = RIVER, lan = o.lanterns ?? 1;
  let s = sk.svg;
  // far bank: a dark tree line, a row of town lights, a bridge with lamps
  const fz = 70, fb = board(c, 0, 0, fz);
  s += flat(`M-40,${n(fb.y(-0.5))} ` + Array.from({ length: 40 }, (_, i) => { const x = -40 + i * 30; return `L${x},${n(fb.y(3 + Math.sin(i * 1.7) * 0.8 + hash(i) * 1.2))}`; }).join(" ") + ` L${W + 40},${n(fb.y(-0.5))} Z`, M.far[1]);
  for (let i = 0; i < 46; i++) { const x = -40 + hash(i * 2.3) * (W + 80), y = fb.y(0.6 + hash(i * 4.1) * 3); s += `<rect x="${n(x)}" y="${n(y)}" width="${n(2 + hash(i) * 4)}" height="${n(2 + hash(i + 3) * 3)}" fill="${hash(i + 7) > 0.3 ? "#ffd08a" : "#cfe8ff"}" opacity="0.75"/>`; }
  { const bz = 40, y0 = 2.2; let d = ""; for (let i = 0; i <= 24; i++) { const x = -30 + i * 2.5, y = y0 + Math.sin(i / 24 * Math.PI) * 1.4; d += (i ? " L" : "M") + pt(P(c, x, y, bz)); }
    s += ln(d, M.far[0], 6) + Array.from({ length: 9 }, (_, i) => { const x = -24 + i * 6; return ln(`M${pt(P(c, x, R.water, bz))} L${pt(P(c, x, y0 + Math.sin((x + 30) / 60 * Math.PI) * 1.4, bz))}`, M.far[0], 4); }).join("") +
      Array.from({ length: 12 }, (_, i) => { const x = -27 + i * 5, p = P(c, x, y0 + 0.25 + Math.sin((x + 30) / 60 * Math.PI) * 1.4, bz); return `<circle cx="${n(p.x)}" cy="${n(p.y)}" r="2.6" fill="#ffe0a0"/>` + glow(p.x, p.y, 14, "fireg", 0.6); }).join(""); }
  // the water: dark, ripple lines, the lights' long reflections
  const wy = P(c, 0, R.water, fz).y;
  s += `<rect x="0" y="${n(wy)}" width="${W}" height="${n(H - wy)}" fill="${S_("#0c1430")}"/>`;
  s += `<g filter="url(#gblur2)">` + Array.from({ length: 30 }, (_, i) => { const x = hash(i * 5.3) * W, y = wy + 4, l = 60 + hash(i) * 160; return `<rect x="${n(x)}" y="${n(y)}" width="${n(2 + hash(i) * 3)}" height="${n(l)}" fill="${hash(i + 7) > 0.3 ? "#ffd08a" : "#cfe8ff"}" opacity="0.35"/>`; }).join("") + `</g>`;
  for (let i = 0; i < 40; i++) { const z = R.bank + 0.4 + (i / 40) ** 1.6 * 60; if (!vis(c, z)) continue; const p = P(c, 0, R.water, z), x0 = (hash(i * 3) - 0.5) * W * 1.6 + W / 2 + Math.sin(t * 0.8 + i) * 20; s += ln(`M${n(x0 - p.s * 1.4)},${n(p.y)} L${n(x0 + p.s * 1.4)},${n(p.y)}`, S_("#3a4a7a"), Math.max(1, p.s * 0.02), `opacity="0.55"`); }
  // the girl in red, reflected where she stands behind him (only her reflection: the bank is empty)
  if (o.reflectGirl) { const g = o.reflectGirl; s += `<g opacity="${n(g.a ?? 0.8)}" filter="url(#ripple)">${g.svg}</g>`; }
  // the floating lanterns, drifting left to right
  const cols = ["#e8483a", "#f0c040", "#f4ece0", "#e86a4a", "#f0a040"];
  const L2 = Array.from({ length: 14 }, (_, i) => ({ X: ((hash(i * 7.7) * 16 + t * (0.18 + hash(i) * 0.1)) % 16) - 8, Z: R.bank + 1.2 + hash(i * 3.1) * 18, i })).sort((a, b) => b.Z - a.Z);
  let refl = "", lanterns = "";
  L2.forEach((q) => { const r = paperHouse(c, q.X, q.Z, t, q.i, cols[q.i % 5]); refl += r.refl; lanterns += r.svg; });
  s += `<g filter="url(#gblur2)" style="mix-blend-mode:screen" opacity="${n(lan)}">${refl}</g><g opacity="${n(lan)}">${lanterns}</g>`;
  // the near bank: concrete edge + steps down to the water, a railing post, weeds
  const eA = P(c, -8, 0, R.bank), eB = P(c, 8, 0, R.bank);
  s += flat(`M${pt(eA)} L${pt(eB)} L${pt(P(c, 8, R.water, R.bank + 0.05))} L${pt(P(c, -8, R.water, R.bank + 0.05))} Z`, S_("#3a404a"));
  for (let i = 1; i < 5; i++) { const y = -i * 0.22, z = R.bank + i * 0.0; s += ln(`M${pt(P(c, -8, y, z))} L${pt(P(c, 8, y, z))}`, S_("#5a6068"), 1.4, `opacity="0.7"`); }
  s += flat(`M${pt(P(c, -8, 0, c.z + NEAR + 0.05))} L${pt(P(c, 8, 0, c.z + NEAR + 0.05))} L${pt(eB)} L${pt(eA)} Z`, S_("#4a505a"));
  for (let i = -6; i <= 6; i++) s += ln(`M${pt(P(c, i * 1.2, 0, c.z + NEAR + 0.05))} L${pt(P(c, i * 1.2, 0, R.bank))}`, S_("#3a404a"), 1, `opacity="0.6"`);
  s += ln(`M${pt(eA)} L${pt(eB)}`, S_("#8a909a"), 2.4);
  for (let i = 0; i < 12; i++) { const x = (hash(i * 9) - 0.5) * 10, p = P(c, x, 0, R.bank - 0.05); if (!vis(c, R.bank)) continue; s += [0, 1, 2, 3].map((j) => ln(`M${n(p.x + (j - 1.5) * p.s * 0.03)},${n(p.y)} q${n((j - 1.5) * p.s * 0.04)},${n(-p.s * 0.12)} ${n((j - 1.5) * p.s * 0.08 + Math.sin(t + i) * 2)},${n(-p.s * (0.18 + hash(i + j) * 0.12))}`, S_("#2a4a3a"), Math.max(1, p.s * 0.012))).join(""); }
  return { back: s, front: "" };
}
// looking straight down into the black water: lanterns drift through, and his reflection looks back up.
// boySvg / girlSvg are drawn by the board with a plain camera; this flips them and lets the water move them.
export function water(t = 0, o = {}) {
  let s = `<rect width="${W}" height="${H}" fill="${S_("#08102a")}"/>`;
  for (let i = 0; i < 26; i++) { const y = (hash(i * 3.3) * H + t * 6) % H; s += ln(`M-20,${n(y)} Q${n(W / 2)},${n(y + Math.sin(t + i) * 10)} ${W + 20},${n(y)}`, S_("#1a2a5a"), 2 + hash(i) * 3, `opacity="0.5"`); }
  const flip = (svg, a) => `<g opacity="${n(a)}" filter="url(#ripple)">${svg}</g>`;
  if (o.girlSvg) s += flip(o.girlSvg, o.girlA ?? 0.85);
  if (o.boySvg) s += flip(o.boySvg, o.boyA ?? 0.9);
  // lantern lights sliding past on the surface
  for (let i = 0; i < 5; i++) { const x = ((hash(i * 7) * W + t * 40 * (0.6 + hash(i))) % (W + 400)) - 200, y = 200 + hash(i * 5) * (H - 400); s += glow(x, y, 160, "fireg", 0.55) + flat(ring(x, y, 26, i, 0.1, 10, 0.7), "#ffd08a", `opacity="0.7" filter="url(#gblur2)"`); }
  return s;
}

// ---------------------------------------------------------------- THE DESK, today
export const ROOM = { z: 3.4, desk: { x0: -1.0, x1: 1.4, y: 0.76, z0: 2.4 }, nar: { X: 0.15, Z: 1.95 },
  cam: { desk: { x: 0.2, y: 1.38, z: 0.35, h0: 980 }, close: { x: 0.55, y: 1.15, z: 1.6, h0: 760 } } };
export function room(c, t = 0, o = {}) {
  const K = ROOM, b = board(c, 0, 0, K.z), D = K.desk, mon = o.monitor ?? 1, lampOn = o.lamp ?? 1;
  const lit = (col, x, y) => mix(mix(col, "#05060c", 0.5), "#9ab8ff", 0.25 * mon * clamp(1 - Math.hypot(x - 0.25, y - 1.1) / 2.2));
  let s = `<rect width="${W}" height="${H}" fill="${lit(S_("#2a2c38"), 0, 2)}"/>`;
  s += flat(rect(b, c.x - 6, 0, c.x + 6, 3), lit(S_("#4a4e60"), 0.2, 1.4));
  // the window: blinds half open, the city at night behind
  const wx0 = -1.15, wx1 = -0.15, wy0 = 1.05, wy1 = 2.3;
  s += shp(rect(b, wx0, wy0, wx1, wy1), "#0a1430", b.lw);
  for (let i = 0; i < 18; i++) { const x = b.x(lerp(wx0, wx1, hash(i * 3))), y = b.y(lerp(wy0, wy0 + 0.6, hash(i * 5))); s += `<rect x="${n(x)}" y="${n(y)}" width="4" height="5" fill="${hash(i) > 0.4 ? "#ffd08a" : "#cfe0ff"}" opacity="0.8"/>`; }
  for (let i = 0; i < 14; i++) { const y = lerp(wy1 - 0.02, wy0 + 0.55, i / 13); s += flat(rect(b, wx0, y - 0.035, wx1, y), lit(S_("#b8bcc8"), -0.6, y)); }
  s += ln(`M${b.pt(wx1 - 0.08, wy1)} L${b.pt(wx1 - 0.08, wy0 + 0.7)}`, lit(S_("#d8dce4"), -0.2, 1.6), 1.2);
  // the desk
  s += shp(`M${pt(P(c, D.x0, D.y, D.z0))} L${pt(P(c, D.x1, D.y, D.z0))} L${pt(P(c, D.x1, D.y, K.z))} L${pt(P(c, D.x0, D.y, K.z))} Z`, lit(S_("#6a5040"), 0.3, 0.8), 1.2);
  s += shp(rect(board(c, 0, 0, D.z0), D.x0, D.y - 0.04, D.x1, D.y), lit(S_("#4a3828"), 0.3, 0.7), 1.2) + flat(`M${pt(P(c, D.x0, D.y - 0.04, D.z0))} L${pt(P(c, D.x1, D.y - 0.04, D.z0))} L${pt(P(c, D.x1, 0, D.z0))} L${pt(P(c, D.x0, 0, D.z0))} Z`, lit(S_("#121318"), 0.3, 0.3));
  // the monitor (no words on it: soft shapes of a page), the keyboard, a mug
  { const mb = board(c, 0.3, D.y, 3.15), sw2 = 0.66, sh2 = 0.4; s += shp(rect(mb, -0.06, 0, 0.06, 0.16), lit(S_("#1a1c22"), 0.3, 0.8), mb.lw) + shp(rect(mb, -sw2 / 2 - 0.02, 0.14, sw2 / 2 + 0.02, 0.16 + sh2 + 0.02), S_("#101116"), mb.lw) +
    flat(rect(mb, -sw2 / 2, 0.16, sw2 / 2, 0.16 + sh2), mix("#1a2448", LIGHT.screen, 0.55 * mon)) + [0.46, 0.4, 0.34, 0.28].map((y, i) => flat(rect(mb, -sw2 / 2 + 0.05, y, -sw2 / 2 + 0.05 + 0.18 + hash(i) * 0.3, y + 0.025), "#e8f0ff", `opacity="${n(0.35 * mon)}"`)).join("") + glow(mb.x(0), mb.y(0.36), mb.k * 1.3, "scrg", 0.7 * mon); }
  { const kb = board(c, 0.3, D.y, 2.75); s += shp(`M${pt(P(c, 0.05, D.y + 0.01, 2.7))} L${pt(P(c, 0.55, D.y + 0.01, 2.7))} L${pt(P(c, 0.55, D.y + 0.01, 2.86))} L${pt(P(c, 0.05, D.y + 0.01, 2.86))} Z`, lit(S_("#2a2c34"), 0.3, 0.8), kb.lw); }
  { const mg = board(c, 0.95, D.y, 2.95); s += shp(rect(mg, -0.04, 0, 0.04, 0.1), lit(S_("#c8c4bc"), 0.9, 0.8), mg.lw) + ln(`M${mg.pt(0.04, 0.08)} q${n(mg.k * 0.03)},0 ${n(mg.k * 0.03)},${n(mg.k * 0.03)} q0,${n(mg.k * 0.03)} ${n(-mg.k * 0.03)},${n(mg.k * 0.03)}`, lit(S_("#c8c4bc"), 0.9, 0.8), Math.max(1, mg.k * 0.012)); }
  // a small framed photo of Ah-ma, propped by the monitor
  { const ph = board(c, -0.35, D.y, 3.1), C2 = lit(S_("#d8d0c0"), -0.3, 0.9); s += shp(rect(ph, -0.09, 0, 0.09, 0.22), lit(S_("#5a3a22"), -0.3, 0.9), ph.lw) + flat(rect(ph, -0.075, 0.015, 0.075, 0.205), C2) +
    Array.from({ length: 7 }, (_, i) => `<circle cx="${n(ph.x(-0.04 + i * 0.013))}" cy="${n(ph.y(0.165 + Math.sin(i) * 0.006))}" r="${n(ph.k * 0.013)}" fill="${lit(S_("#a8a4ac"), -0.3, 0.9)}"/>`).join("") + `<circle cx="${n(ph.x(0))}" cy="${n(ph.y(0.13))}" r="${n(ph.k * 0.035)}" fill="${lit(S_("#e8c0a0"), -0.3, 0.9)}"/>` + flat(`M${ph.pt(-0.05, 0.015)} Q${ph.pt(0, 0.1)} ${ph.pt(0.05, 0.015)} Z`, lit(S_("#b8a6d8"), -0.3, 0.9)); }
  // the desk lamp, warm
  if (vis(c, 3.0)) { const lb = board(c, -0.75, D.y, 3.0); s += ln(`M${lb.pt(0, 0)} L${lb.pt(0.08, 0.38)} L${lb.pt(0.26, 0.46)}`, lit(S_("#2a2a2e"), -0.7, 0.9), Math.max(2, lb.k * 0.02)) + shp(`M${lb.pt(0.2, 0.5)} L${lb.pt(0.36, 0.42)} L${lb.pt(0.3, 0.34)} L${lb.pt(0.16, 0.42)} Z`, lit(S_("#2a2a2e"), -0.7, 0.9), lb.lw) + glow(lb.x(0.28), lb.y(0.3), lb.k * 0.8, "fireg", 0.6 * lampOn) + glow(lb.x(0.32), lb.y(0.02), lb.k * 0.7, "fireg", 0.35 * lampOn); }
  // the old red envelope
  if (o.env) { const e = P(c, 0.72, D.y + 0.005, 2.62); s += `<g transform="translate(${n(e.x)},${n(e.y)}) scale(1,0.42) translate(${n(-e.x)},${n(-e.y)})">` + envelope(e.x, e.y, e.s / 100, { rot: -8, hair: 0.7, old: 0.6 }) + `</g>`; }
  return { back: s, front: "" };
}
