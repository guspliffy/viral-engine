// Legend (La Llorona, "the baby monitor"): a Mexican-American home in the US Southwest at Christmas, by a concrete
// flood wash. Sets: the living room (couch, the tree, the family altar with the Virgen de Guadalupe, papel picado, a
// sarape on the couch, conchas on the table) and its TV side (the dark hallway opening), the nursery (white crib,
// Grandma's wooden rosary on the rail, the back window over the wash), the hallway to the nursery door, the front door,
// the back yard and the wash (dry / running in rain), and the painted memory river (María's story). The baby monitor:
// the parent unit in a hand (sound bars 0..5, the green power light, the grille) and its night-vision picture of the crib.
// Cast: me (19, home from college, maroon hoodie), Mom (wine going-out coat; a soft cardigan version for the memory),
// Mateo (baby), little me (6, in bed), La Llorona (tall, soaked white dress, hair over the face, NEVER a face), María
// with her two boys, the man riding away with the young bride.
// Design by Opus 5.5 (29 Nov), on the conventions of legend-taiwan.mjs: metres, X right, Y up, Z into the picture,
// P(c, X, Y, Z); characters in cm, feet at 0, up = -y. No Math.random, no clock: everything is seeded by hash(), and
// every movement is a pure function of t (frames render in any order). No lettering anywhere (screens, phones, photos).
// Every frame: L.resetIds(); LL.resetIds(); LL.mood(m); then LL.defs(), layers, LL.grade(), LL.vignette().
// Colour: set colours are multiplied by the mood's set light, cast colours by its key light; light sources (tree
// lights, the monitor, the heater, the hallway lamp, the IR picture) keep their own colour. Warm gold = the family,
// cold white-blue = her.
//
// API
//   MOOD { day, night, nv, memory, dawn, dusk }; mood(m) a name or number (fractions blend), mood(a, b, u)
//   defs(), grade(), vignette(), resetIds(), LIGHT (named light colours), rain(t, o) screen rain { n, a, slant, speed }
//   walkPhase: st.walk / st.run on every walking character = METRES TRAVELLED (pass the same distance you move X by):
//     the planted foot then stays put on the floor (no sliding). Gait: stance 62 % walk, 38 % run.
//   SETS (each returns { back, front }: draw back, then the cast, then front)
//   living(c, t, { tree 0..1 (lights), monitor 0..1 (green glow on the couch arm), rain 0..1, day 0..1 (sun in the
//          window), lamp 0..1, conchas 0|1, phone: null | { lit 0..1 (a text bubble shape, no letters) } })
//     LIVING = places + cam.couch (me on the couch), wide (warm day), tree, window
//   livingTV(c, t, { tree, hall 0..1 (how dark the hallway mouth is), tvOn 0 }) the other side of the room: the TV,
//          the hallway arch to the nursery. cam.pov (frame 0, behind the monitor)
//   nursery(c, t, { open 0..1 (window sash), wet 0..1 (curtain soaked), blow 0..1, rain 0..1, puddle 0..1,
//          hand 0..1 (wet handprint on the rail), prints 0..1 (wet footprints window -> crib, 1 = all), heater 0..1,
//          nightlight 0..1, hallLight 0..1 (door open behind us), baby 0|1 (Mateo asleep), dawn 0..1,
//          kid 0|1 (memory: a real kid's bed, little me under the quilt to the nose), rosary 0|1, nv 0|1 (IR),
//          rosaryK (size), rosaryWarm 0|1 (dry warm beads + a glint on the medal), printSq, printDrop 0..1,
//          herHand null | { back m } (her real hand on the rail, slid back from the print) })
//     NURSERY = crib, window, rosary + cam.wide (the whole room), hand (the rail close: print, beads, Mateo's face),
//               crib, monitor (the baby camera: frame 0 framing), window, bedside (memory)
//   hall(c, t, { water 0..1 (a threshold leak, then one thin glossy irregular sheet spreading out under the nursery door, flat on the
//          boards: bright rim, the gap light streaked in it, grit, a leaf, two rimmed wet footprints), under 0..1 (the cold light line in the gap, flickering), lamp 0..1 }) HALL cam.run,
//          door (30 cm off the floor, the door bottom a third from the top)
//   frontDoor(c, t, { open 0..1, car 0..1 (headlights at the curb) })  FRONT cam.door
//   yard(c, t, { water 0..1 (the wash running), rain 0..1, night 0|1, windowLit 0..1 }) YARD cam.yard, wash (across
//          the channel: she walks the water), her (low, near her), low; -> { back, front = wash + ground + props }
//   river(c, t, {}) the painted memory river (use mood("memory") and paint(...)) RIVER cam.wide
//   paint(svg, seed) wraps any layers in the painted-memory treatment (wobbled edges, canvas grain, ochre)
//   THE MONITOR
//   parentUnit(x, y, k, { screen: svg (NV_W x NV_H), on 0..1, bars 0..5 (fractional), power 0..1, rot deg, hand 0|1,
//          sleeve 0|1, glow 0..1, dim 0|1 (casing + LEDs at half so the screen leads) }) k = px per cm, origin = screen
//          centre (screen 9 x 12.07 cm); the hand: palm + cuff at the bottom-left, a two-joint thumb, an index finger round
//          the left edge. -> { svg, bars:[{x,y}], power {x,y}, grille {x,y} } screen px
//   unitBack(x, y, k, { on 0..1 (screen glow spilling past the front edge), power 0..1, rot }) the unit three-quarter
//          away (my face shots L15 / L31): back shell, side edge + power light, my fingers across the back
//   nvScreen(t, { state "empty"|"prints"|"step"|"bend"|"tilt"|"close", u 0..1 (inside the state), noise 0..1,
//          prints 0..1 (6 prints; 1/6 = the first, at the window), open / wet / blow / puddle (override the state's room), drop 0..1 (frame 0: a big drop from her longest rope onto the blanket by his head) }) -> svg in
//          a NV_W x NV_H box. bend = frame 0: she fills ~35 % of the frame, one long hand on the near rail, hair ropes
//          ending just above Mateo, the rosary on the rail with a cross glint; she blooms, the room is dimmed.
//          close = the push-in (L02 / L19): lloronaClose, the head turned to the lens, a glint in a gap of her hair
//   CAST (world placed; each returns { svg, p, k, face, hand })
//   me(c, st, t)    st: { X, Y, Z, dir 1|-1, view 1 front 3/4 | 0 back, walk m | run m, sit 0..1, talk, blink,
//                         look -1..1, worry, shock, smile, eyeroll 0..1, tilt deg, lean deg, hands { near, far } (local cm
//                         targets), hold "monitor" (back view: it swings in the hand, bars st.bars lit) | "baby" (on my
//                         shoulder, my hand on his back) | "cradle" (across my lap) | null, floorSit 0|1 (on the floor,
//                         knees up), glow { x, y local cm, r, a, col, under 0|1 (light from below, shadow up the face) },
//                         eyeGlint { col } (a screen rectangle in the pupils) | { kind: "dots" } (tree lights) }
//   mom(c, st, t)   st: same + { coat 0|1 (going-out coat, clutch), point 0..1 (near arm points back at the hall),
//                         soft 0|1 (memory cardigan, hair down), rosary 0..1 (open hands lower a big rosary loop) }
//   baby(x, y, k, { pose "crib"|"held", sleep 1, rot }) screen space (k px per cm); littleMe(x, y, k, { look, worry })
//   llorona(c, st, t) st: { X, Y, Z, dir, pose "stand"|"step"|"bend"|"walk", u 0..1 (step progress / bend depth),
//                         walk m, tilt 0..1 (head tilts toward the camera), reach 0..1 (near hand to st.handAt [x, y]
//                         local cm), glow 0..1, drip 0..1, wet 1, nv 0|1 (IR: she burns white), lean (bend, 40),
//                         hairTo (local y where the longest wet rope ends), pool 0..1 (the wet pool round her feet),
//                         handPose "long"|"rail", handSize, oneArm 0|1, split 0|1 (-> .arm: the near arm to draw
//                         after the set's front layer) } -> also hairTips [{x, y, f}], head, shoulder, local(x, y)
//   lloronaClose(x, y, k, { nv, turn deg, t }) her head and shoulders from the front, hair over everything
//   maria(c, st, t) (painted; back view, braid, rebozo) + boys; rider(c, st, t) the man + the bride on the horse
//   PROPS: rosary(x, y, k, o), handprint(x, y, k, o) (wet print on paint: rim, drops, mud), herHand(x, y, k, o) (her
//          real hand, same frame as the print), footprint(c, X, Z, o), tree(c, X, Z, h, t, o), guadalupe(...)
//   Light pools (pool / lightBlobs) are smooth radial gradients.
//   v4 (Sol round 1, SHOTS.md "Sol round 1"): NURSERY.cam.monitor is a wider FIXED feed (sill, floor, crib) and Mateo is
//   drawn babyK 1.45 in NV; nvScreen states + "hand" (her hand plants on the rail, u), opts tilt / grip (bend), feed 0..1
//   (to black), open / wet / blow / puddle / prints overrides; close parts the ropes mid-turn (lloronaClose { gap });
//   prints are dark rimmed heel-and-toe marks; NURSERY.cam.crib sits above the rail; nursery opts babyK, breath,
//   printRake 0..1, herHand { back, peel } (the sleeve runs out of frame) -> also kidHead {x, y, k} (memory bed);
//   curtains are pinned at the rod and bend; the handprint is a translucent decal (smears, rake, drops on one clock);
//   hall water leaks from the threshold; me({ rosary 0..1 }) (loop over the crown -> collar; -> rosaryGrip [near, far]
//   screen points for Mom's hands while held), me hold "cradle" in the crook of the near arm (cradleAt, cradleRot;
//   hands.near under his head ~[-4, -32]); back-view walk/run with planted feet + bent knees; wade(c, figSvg,
//   { X, Z, Y (water surface), walk, dir, reflect, paint }, t) a figure in water; localOf(c, st, {x, y}) screen -> local cm.
//   v5/v6 (SHOTS.md v6, Sol's viral review): lloronaCrib(c, t, { nv, grip, reach, touch, recoil, scream, stick, drip,
//   tilt, dx, lean, babyK }) -> { back, front, head, hand } (her at the crib in any camera; draw back after the room's back,
//   front after its front); reachClose(t, { reach, drip, spot, pull, taut, click, recoil }) the full-frame reach close
//   (REACH = its points); lloronaExit(c, t, u, { open }) out through the sash; lloronaClose({ scream }); llorona({ scream })
//   (profile: a pale jaw edge drops through the hair, a black opening); baby({ wet }); rosary({ flare });
//   footprint({ fill, t }); nvScreen state "reach" (the tight hook feed NURSERY.cam.hook) + opts cam, meter 0..5,
//   lurk / lurkEdge, printFill, babyK; NURSERY.cam.hook / corner; nursery opts lurk / lurkEdge (her behind the left
//   curtain at LURK), printFill (the newest print still filling), printPath "straight" (else the open-floor track via
//   PRINTS_MID), blanketWet, hallKey (one warm sliver over the crib), rim (cold window rim), latch 0..1 (sash lock,
//   window closed), rosaryFlare, rosaryKick, herHand { back, peel, lift } (drawn without the print when hand is 0).
import { W, H, INK, n, lerp, clamp, hash, mix, P, PAL, defs as baseDefs, place, eye, headPath, talkMouth } from "./legend.mjs";

const NEAR = 0.25;
const vis = (c, Z) => Z - c.z > NEAR;
const pt = (p) => `${n(p.x)},${n(p.y)}`;
const jit = (seed, amp = 1) => (hash(seed) * 2 - 1) * amp;
const LW = (k) => n(Math.min(3, Math.max(0.7, k * 0.011)));
const blob = (a) => { const m = a.map((p, i) => { const q = a[(i + 1) % a.length]; return { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }; }); return `M${pt(m[m.length - 1])} ` + a.map((p, i) => `Q${pt(p)} ${pt(m[i])}`).join(" ") + " Z"; };
const ring = (x, y, r, seed, wob = 0.07, N = 16, sq = 1) => blob(Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2, rr = r * (1 + jit(seed + i, wob)); return { x: x + Math.cos(a) * rr, y: y + Math.sin(a) * rr * sq }; }));
const shp = (d, fill, lw = 1, extra = "") => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${lw}" stroke-linejoin="round" ${extra}/>`;
const flat = (d, fill, extra = "") => `<path d="${d}" fill="${fill}" stroke="none" ${extra}/>`;
const ln = (d, col, w, extra = "") => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const ell = (x, y, rx, ry, fill, extra = "") => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(Math.abs(rx))}" ry="${n(Math.abs(ry))}" fill="${fill}" ${extra}/>`;
function board(c, X, Y, Z, size = 1) { const p = P(c, X, Y, Z), k = p.s * size; return { p, k, lw: LW(k), x: (x) => p.x + x * k, y: (y) => p.y - y * k, pt: (x, y) => `${n(p.x + x * k)},${n(p.y - y * k)}` }; }
const rect = (b, x0, y0, x1, y1) => `M${b.pt(x0, y0)} L${b.pt(x1, y0)} L${b.pt(x1, y1)} L${b.pt(x0, y1)} Z`;
const sideQ = (c, X, Z0, Z1, Y0, Y1) => `M${pt(P(c, X, Y0, Z0))} L${pt(P(c, X, Y0, Z1))} L${pt(P(c, X, Y1, Z1))} L${pt(P(c, X, Y1, Z0))} Z`;
const floorQ = (c, X0, X1, Z0, Z1, Y = 0) => `M${pt(P(c, X0, Y, Z0))} L${pt(P(c, X1, Y, Z0))} L${pt(P(c, X1, Y, Z1))} L${pt(P(c, X0, Y, Z1))} Z`;
const quad = (c, a, b, d, e) => `M${pt(P(c, ...a))} L${pt(P(c, ...b))} L${pt(P(c, ...d))} L${pt(P(c, ...e))} Z`;
// a world polygon with hand-wobbled edges: pts3 [[X, Y, Z], ...], amp metres, per = metres between wobble points
function wq(c, pts3, seed, amp = 0.008, per = 0.35) {
  const out = [];
  pts3.forEach((a, i) => {
    const b = pts3[(i + 1) % pts3.length], len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), k = Math.max(1, Math.round(len / per));
    for (let j = 0; j < k; j++) { const u = j / k, id = seed * 131 + i * 17 + j; out.push(P(c, lerp(a[0], b[0], u) + (j ? jit(id, amp) : 0), lerp(a[1], b[1], u) + (j ? jit(id + 0.5, amp) : 0), lerp(a[2], b[2], u))); }
  });
  return "M" + out.map(pt).join(" L") + " Z";
}
// a screen polygon with wobbled edges (px)
function wob(a, seed, amp = 1.5, per = 40) {
  const out = [];
  a.forEach((p, i) => { const q = a[(i + 1) % a.length], len = Math.hypot(q[0] - p[0], q[1] - p[1]), k = Math.max(1, Math.round(len / per));
    for (let j = 0; j < k; j++) { const u = j / k, id = seed * 97 + i * 13 + j; out.push([lerp(p[0], q[0], u) + (j ? jit(id, amp) : 0), lerp(p[1], q[1], u) + (j ? jit(id + 0.3, amp) : 0)]); } });
  return "M" + out.map(([x, y]) => `${n(x)},${n(y)}`).join(" L") + " Z";
}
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
const frac = (v) => v - Math.floor(v);
const rot = (p, o, deg) => { const a = deg * Math.PI / 180, x = p[0] - o[0], y = p[1] - o[1]; return [o[0] + x * Math.cos(a) - y * Math.sin(a), o[1] + x * Math.sin(a) + y * Math.cos(a)]; };
const ik = (A, B, l1, l2, sgn) => { const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.max(0.01, Math.min(Math.hypot(dx, dy), l1 + l2 - 0.2)); const a = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + L * L - l2 * l2) / (2 * l1 * L)))), b = Math.atan2(dy, dx) + sgn * a; return [A[0] + Math.cos(b) * l1, A[1] + Math.sin(b) * l1]; };
const md = (a, b, u, off = 0) => [lerp(a[0], b[0], u) + off, lerp(a[1], b[1], u)];
const ik_ = (w = 0.6) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"`;

// ---------------------------------------------------------------- colour: one mood
export const MOOD = { day: 0, night: 1, nv: 2, memory: 3, dawn: 4, dusk: 5 };
const MD = [
  // day: Christmas afternoon, warm and clean
  { sky: ["#8fc0e6", "#b8d8ee", "#e8eef0", "#f6e6cc"], set: "#fff6ea", light: "#fff4e8", tint: "#fff2e0", vig: "#2a1a10", vigA: 0.4, dark: 0, out: "#bfd8ea" },
  // night: the house asleep, deep blue; the tree and the monitor are the light
  { sky: ["#04060e", "#080c1c", "#0e1428", "#141c36"], set: "#4c5680", light: "#7884b4", tint: "#d4dcff", vig: "#020308", vigA: 0.75, dark: 1, out: "#0c1428" },
  // nv: rendered neutral, the IR filter makes it grey-green
  { sky: ["#141414", "#1a1a1a", "#202020", "#262626"], set: "#565656", light: "#6a6a6a", tint: "#ffffff", vig: "#000000", vigA: 0.6, dark: 0.3, out: "#1a1a1a" },
  // memory: sepia / ochre, painted
  { sky: ["#c8783a", "#e09a52", "#f0c07a", "#f8deaa"], set: "#f6dcae", light: "#f8e0b8", tint: "#f2d2a0", vig: "#3a1e08", vigA: 0.55, dark: 0.15, out: "#e8b878" },
  // dawn: grey-blue, washed out, the long night over
  { sky: ["#4a5670", "#76849c", "#a8b0c0", "#d0ccd0"], set: "#aab2c4", light: "#c4cad8", tint: "#e2e6ee", vig: "#14182a", vigA: 0.55, dark: 0.45, out: "#8a96ac" },
  // dusk: the back yard, rose and violet, the wash already in shadow
  { sky: ["#2e2e60", "#6a4a7a", "#c46e6e", "#f4a868"], set: "#c8a6aa", light: "#e6c2b4", tint: "#ffdcc8", vig: "#1a0c1a", vigA: 0.55, dark: 0.45, out: "#a06a7a" },
];
export const M = {};
let UID = 0;
export function resetIds() { UID = 0; }
const mixV = (a, b, u) => Array.isArray(a) ? a.map((x, i) => mixV(x, b[i], u)) : typeof a === "number" ? lerp(a, b, u) : mix(a, b, u);
export function mood(m = 0, to = null, u = 0) {
  const ix = (v) => Math.max(0, Math.min(5, typeof v === "string" ? MOOD[v] : v));
  let a = ix(m), b, f;
  if (to != null) { b = ix(to); f = clamp(u); } else { f = a - Math.floor(a); a = Math.floor(a); b = Math.min(5, a + 1); }
  for (const k in MD[0]) M[k] = mixV(MD[a][k], MD[b][k], f);
  M.name = f < 0.5 ? a : b;
  PAL.ll = { sky: [M.sky[0], M.sky[1], M.sky[2], M.sky[3], M.sky[3]], fog: M.sky[1], fogC: M.sky[2], hills: [M.sky[1], M.sky[0]], pag: [M.sky[1], M.sky[0]], moon: false, stars: false };
  return M;
}
mood(1);
export const LIGHT = { gold: "#ffc864", bulb: "#ffd88a", tree: ["#ffd060", "#ff8a4a", "#ff5a6a", "#8ad0ff", "#b8ff8a"], monitor: "#86ffa0", power: "#4aff7a", heater: "#ff7a2a", lamp: "#ffcf86", ghost: "#e4f2ff", ghostL: "#9ccaff", window: "#6a8ac8", candle: "#ffb848" };
const S_ = (col) => mul(col, M.set);
const T_ = (col, warm = 0) => mul(col, warm > 0 ? mix(M.light, "#ffc89a", warm) : M.light);
export function defs() {
  return baseDefs("ll") + `<defs>
  <radialGradient id="vgl" cx="0.5" cy="0.5" r="0.8"><stop offset="0.42" stop-color="${M.vig}" stop-opacity="0"/><stop offset="1" stop-color="${M.vig}" stop-opacity="${n(M.vigA)}"/></radialGradient>
  <radialGradient id="softl"><stop offset="0" stop-color="#02040a" stop-opacity="0.6"/><stop offset="1" stop-color="#02040a" stop-opacity="0"/></radialGradient>
  <radialGradient id="goldg"><stop offset="0" stop-color="#fff0c0" stop-opacity="0.85"/><stop offset="0.3" stop-color="#ffc864" stop-opacity="0.35"/><stop offset="1" stop-color="#ff9a3a" stop-opacity="0"/></radialGradient>
  <radialGradient id="greeng"><stop offset="0" stop-color="#d8ffe0" stop-opacity="0.8"/><stop offset="0.3" stop-color="#86ffa0" stop-opacity="0.3"/><stop offset="1" stop-color="#3aff6a" stop-opacity="0"/></radialGradient>
  <radialGradient id="ghostg"><stop offset="0" stop-color="#ffffff" stop-opacity="0.8"/><stop offset="0.35" stop-color="#cfe6ff" stop-opacity="0.3"/><stop offset="1" stop-color="#9ccaff" stop-opacity="0"/></radialGradient>
  <radialGradient id="heatg"><stop offset="0" stop-color="#ffd08a" stop-opacity="0.8"/><stop offset="0.3" stop-color="#ff7a2a" stop-opacity="0.32"/><stop offset="1" stop-color="#ff4a1a" stop-opacity="0"/></radialGradient>
  <linearGradient id="hairsh" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5a6a8a" stop-opacity="0"/><stop offset="0.5" stop-color="#8aa0c8" stop-opacity="0.55"/><stop offset="1" stop-color="#5a6a8a" stop-opacity="0"/></linearGradient>
  <filter id="nvbloom" x="-30%" y="-30%" width="160%" height="160%" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 0.86  0 0 0 0 1  0 0 0 0 0.9  0.25 0.6 0.15 0 -0.25"/><feGaussianBlur stdDeviation="12"/></filter>
  <filter id="lblur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3"/></filter>
  <filter id="lblur8" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8"/></filter>
  <filter id="nvf" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0.2 0.55 0.1 0 0.02  0.32 0.86 0.16 0 0.05  0.22 0.6 0.11 0 0.03  0 0 0 1 0"/><feComponentTransfer><feFuncR type="gamma" exponent="0.8" amplitude="1.05"/><feFuncG type="gamma" exponent="0.8" amplitude="1.08"/><feFuncB type="gamma" exponent="0.8" amplitude="1.0"/></feComponentTransfer></filter>
  <filter id="paintf" x="-2%" y="-2%" width="104%" height="104%"><feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="3" seed="11" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="9" xChannelSelector="R" yChannelSelector="G"/></filter>
  <filter id="grainf" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.85 0.6" numOctaves="2" seed="4"/><feColorMatrix type="matrix" values="0 0 0 0 0.45  0 0 0 0 0.32  0 0 0 0 0.16  0 0 0 0.9 -0.32"/></filter>
  <filter id="canvasf" x="0" y="0" width="100%" height="100%"><feTurbulence type="turbulence" baseFrequency="0.012 0.05" numOctaves="2" seed="21"/><feColorMatrix type="matrix" values="0 0 0 0 0.55  0 0 0 0 0.38  0 0 0 0 0.2  0 0 0 0.55 -0.12"/></filter>
</defs>`;
}
export const grade = () => `<rect width="${W}" height="${H}" fill="${mix("#ffffff", M.tint, 0.5)}" style="mix-blend-mode:multiply"/>`;
export const vignette = () => `<rect width="${W}" height="${H}" fill="url(#vgl)"/>`;
const shadow = (p, w, a = 1) => `<ellipse cx="${n(p.x)}" cy="${n(p.y)}" rx="${n(w * p.s)}" ry="${n(w * 0.18 * p.s)}" fill="url(#softl)" opacity="${n(a)}"/>`;
const glow = (x, y, r, id, a = 1) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(Math.max(0, r))}" fill="url(#${id})" opacity="${n(clamp(a))}" style="mix-blend-mode:screen"/>`;
export const glowAt = glow;
// light pools: one smooth radial gradient (the outer radius, the summed strength), squashed by sq, screen blend
function lightBlobs(x, y, radii, col, alphas, seed, sq = 1) {
  const R0 = Math.max(...radii), A = Math.min(1, alphas.reduce((a, b2) => a + b2, 0) * 1.6), id = "lg" + (UID++);
  if (!(R0 > 0) || A < 0.005) return "";
  return `<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${n(A)}"/><stop offset="0.35" stop-color="${col}" stop-opacity="${n(A * 0.55)}"/><stop offset="0.7" stop-color="${col}" stop-opacity="${n(A * 0.18)}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>` +
    `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(R0)}" ry="${n(R0 * sq)}" fill="url(#${id})" style="mix-blend-mode:screen"/>`;
}
export const pool = lightBlobs;

// ---------------------------------------------------------------- rain
// screen rain: seeded streaks falling with t (o.n streaks, o.a alpha, o.slant px per px, o.speed px/s, o.col)
export function rain(t, o = {}) {
  const N = o.n ?? 140, a = o.a ?? 0.5, sl = o.slant ?? 0.18, sp = o.speed ?? 2600, col = o.col ?? "#c8d8f0", x0 = o.x0 ?? 0, x1 = o.x1 ?? W, y0 = o.y0 ?? 0, y1 = o.y1 ?? H;
  if (a <= 0.01) return "";
  let d = "", d2 = "";
  for (let i = 0; i < N; i++) {
    const L = 30 + 60 * hash(i * 3.3 + 1), v = sp * (0.75 + 0.5 * hash(i * 1.7)), span = y1 - y0 + L;
    const y = y0 + frac(hash(i * 5.1 + 2) + t * v / span) * span - L, x = x0 + frac(hash(i * 2.9) - (y - y0) * sl / (x1 - x0)) * (x1 - x0);
    const seg = `M${n(x)},${n(y)} l${n(-L * sl)},${n(L)} `; if (i % 3) d += seg; else d2 += seg;
  }
  return ln(d, col, o.w ?? 1.4, `opacity="${n(a * 0.7)}"`) + ln(d2, col, (o.w ?? 1.4) * 1.6, `opacity="${n(a)}"`);
}
// rain on a pane: still drops + rivulets that run down (screen rect)
function glassRain(x0, y0, x1, y1, t, seed, a = 1, k = 1) {
  if (a <= 0.01) return "";
  let s = "";
  const w = x1 - x0, h = y1 - y0;
  for (let i = 0; i < 46; i++) { const x = x0 + hash(seed + i * 1.3) * w, y = y0 + hash(seed + i * 2.1 + 5) * h, r = (1.2 + 2.6 * hash(seed + i * 0.7)) * k;
    s += ell(x, y, r * 0.8, r, "#0a1020", `opacity="${n(0.35 * a)}"`) + ell(x - r * 0.25, y - r * 0.3, r * 0.3, r * 0.35, "#dfeaff", `opacity="${n(0.55 * a)}"`); }
  for (let i = 0; i < 9; i++) { const x = x0 + hash(seed + i * 4.7 + 9) * w, v = 0.08 + 0.12 * hash(seed + i), y = y0 + frac(hash(seed + i * 3) + t * v) * h * 1.2, len = (30 + 50 * hash(seed + i * 9)) * k;
    if (y - len > y1) continue;
    const pts = Array.from({ length: 5 }, (_, j) => [x + Math.sin(j * 1.7 + seed + i) * 2.4 * k, Math.max(y0, Math.min(y1, y - len + j * len / 4))]);
    s += ln(spline(pts, false), "#c8d8f4", 1.4 * k, `opacity="${n(0.45 * a)}"`) + (y < y1 ? ell(x, Math.min(y1, y), 2.2 * k, 2.8 * k, "#e8f0ff", `opacity="${n(0.6 * a)}"`) : ""); }
  return s;
}
// one falling drop (screen), u 0..1 of its fall from y0 to y1; a splash ring when it lands
export function drop(x, y0, y1, u, k = 1, col = "#dfeaff") {
  if (u <= 0) return ell(x, y0 + 2 * k, 1.6 * k, 2.4 * k, col, `opacity="0.85"`);
  if (u < 1) { const y = lerp(y0, y1, u * u); return `<path d="M${n(x)},${n(y - 4 * k)} Q${n(x + 2 * k)},${n(y + 1 * k)} ${n(x)},${n(y + 2 * k)} Q${n(x - 2 * k)},${n(y + 1 * k)} ${n(x)},${n(y - 4 * k)} Z" fill="${col}" opacity="0.9"/>`; }
  const v = clamp((u - 1) * 3);
  return v >= 1 ? "" : ell(x, y1, (3 + 10 * v) * k, (1 + 3 * v) * k, "none", `stroke="${col}" stroke-width="${n(1.2 * k)}" opacity="${n(0.8 * (1 - v))}"`) +
    [-1, 1].map((g) => ell(x + g * (3 + 6 * v) * k, y1 - (5 * Math.sin(v * Math.PI)) * k, 0.9 * k, 1.2 * k, col, `opacity="${n(1 - v)}"`)).join("");
}

// ---------------------------------------------------------------- props
// Grandma's wooden rosary hanging from a rail: (x, y) = where it hangs over the rail, k px per cm, o { sway deg, len cm,
// wet 0..1, glint 0..1 }. Wooden beads in five decades, a carved medallion, a wooden cross with a thin brass Christ.
export function rosary(x, y, k, o = {}) {
  const sw = o.sway ?? 0, L = o.len ?? 22, wood = o.col ?? "#8a5530", woodL = mix(wood, "#e8b880", 0.45), woodD = mix(wood, "#1a0a04", 0.5);
  let s = `<g transform="translate(${n(x)},${n(y)}) rotate(${n(sw)}) scale(${n(k * 100) / 100})">`;
  // two strands from the rail down to the medallion: a U loop
  const mY = L, side = 3.2, bead = (bx, by, r, i) => `<circle cx="${n(bx)}" cy="${n(by)}" r="${n(r)}" fill="${wood}" stroke="${woodD}" stroke-width="0.12"/><circle cx="${n(bx - r * 0.3)}" cy="${n(by - r * 0.35)}" r="${n(r * 0.32)}" fill="${woodL}" opacity="0.85"/>`;
  const strand = (g) => Array.from({ length: 26 }, (_, i) => { const u = i / 25, bx = g * side * Math.sin(u * Math.PI * 0.95) * (1 - u * 0.4) + g * 0.6 * (1 - u), by = -0.6 + u * (mY + 0.6), big = i % 11 === 0 && i > 0; return { bx, by, r: big ? 0.62 : 0.42 }; });
  const all = [...strand(-1), ...strand(1)];
  s += ln(`M-0.6,-0.6 ${all.slice(0, 26).map((b) => `L${n(b.bx)},${n(b.by)}`).join(" ")} M0.6,-0.6 ${all.slice(26).map((b) => `L${n(b.bx)},${n(b.by)}`).join(" ")}`, "#3a2a1a", 0.12);
  all.forEach((b, i) => { s += bead(b.bx, b.by, b.r, i); });
  // medallion (Guadalupe in relief: just a soft figure shape), tail, cross
  s += `<ellipse cx="0" cy="${n(mY + 1)}" rx="1.2" ry="1.5" fill="#b89048" stroke="${INK}" stroke-width="0.15"/><path d="M0,${n(mY + 0.1)} q-0.6,0.8 -0.4,2 l0.8,0 q0.2,-1.2 -0.4,-2 Z" fill="#7a5a28"/>`;
  [3.4, 5.2, 7.0, 9.6].forEach((yy, i) => { s += bead(0, mY + yy, i === 0 || i === 3 ? 0.62 : 0.45, i); });
  const cy = mY + 11.4;
  s += `<path d="M-0.5,${n(cy)} L0.5,${n(cy)} L0.5,${n(cy + 1.4)} L1.9,${n(cy + 1.4)} L1.9,${n(cy + 2.4)} L0.5,${n(cy + 2.4)} L0.5,${n(cy + 5.6)} L-0.5,${n(cy + 5.6)} L-0.5,${n(cy + 2.4)} L-1.9,${n(cy + 2.4)} L-1.9,${n(cy + 1.4)} L-0.5,${n(cy + 1.4)} Z" fill="${wood}" stroke="${INK}" stroke-width="0.18"/>` +
    ln(`M0,${n(cy + 1.6)} L0,${n(cy + 4)} M-1,${n(cy + 1.9)} L1,${n(cy + 1.9)}`, "#d8b060", 0.28) + ln(`M-0.25,${n(cy + 0.4)} L-0.25,${n(cy + 5)}`, woodL, 0.14, `opacity="0.7"`);
  if (o.medal) s += `<path d="M0.3,${n(mY - 0.2)} L0.6,${n(mY + 0.6)} L1.5,${n(mY + 0.9)} L0.6,${n(mY + 1.2)} L0.3,${n(mY + 2)} L0,${n(mY + 1.2)} L-0.9,${n(mY + 0.9)} L0,${n(mY + 0.6)} Z" fill="#fff2c0" opacity="0.95"/>` + `<circle cx="0.3" cy="${n(mY + 0.9)}" r="2.6" fill="#ffd27a" opacity="0.25" filter="url(#lblur)"/>`;
  // v5: o.flare 0..1 = her fingers touched it: a warm gold burst from the medal (the family's light), six soft rays
  if ((o.flare ?? 0) > 0.01) { const f = clamp(o.flare); s += `<circle cx="0.3" cy="${n(mY + 0.9)}" r="${n(4 + 10 * f)}" fill="#ffd27a" opacity="${n(0.45 * f)}" filter="url(#lblur)"/>` + `<circle cx="0.3" cy="${n(mY + 0.9)}" r="${n(1.6 + 2 * f)}" fill="#fff6d8" opacity="${n(0.9 * f)}"/>` +
    [0, 1, 2, 3, 4, 5].map((i) => { const a = i * Math.PI / 3 + 0.3, L2 = (4 + 9 * f) * (i % 2 ? 0.7 : 1); return `<path d="M0.3,${n(mY + 0.9)} L${n(0.3 + Math.cos(a - 0.05) * L2)},${n(mY + 0.9 + Math.sin(a - 0.05) * L2)} L${n(0.3 + Math.cos(a + 0.05) * L2)},${n(mY + 0.9 + Math.sin(a + 0.05) * L2)} Z" fill="#ffe6a0" opacity="${n(0.4 * f)}" filter="url(#lblur)"/>`; }).join(""); }
  if (o.glint) s += `<path d="M0,${n(cy + 2 - 3.2)} L0.5,${n(cy + 1.5)} L3.2,${n(cy + 2)} L0.5,${n(cy + 2.5)} L0,${n(cy + 5.2)} L-0.5,${n(cy + 2.5)} L-3.2,${n(cy + 2)} L-0.5,${n(cy + 1.5)} Z" fill="#ffffff" opacity="${n(o.glint)}"/>`;
  if (o.wet) s += [[-2.6, 8], [2.2, 14], [0, cy + 6.4]].map(([dx, dy]) => ell(dx, dy + 0.8, 0.3, 0.45, "#e4f0ff", `opacity="${n(0.8 * o.wet)}"`)).join("");
  return s + `</g>`;
}
// a wet handprint (screen), origin = the heel of the palm, fingers point along rot (deg, 0 = right). k px per cm.
// Long fingers (hers): palm 9 cm, fingers 11-13 cm. o { a 0..1 (how wet), sq vertical squash (on a rail top), drips 0..1, t }
export function handprint(x, y, k, o = {}) {
  const a = clamp(o.a ?? 1); if (a < 0.02) return "";
  const sq = o.sq ?? 1, nv = !!o.nv, wetC = nv ? "#000000" : "#3a4c62", rimC = nv ? "#ffffff" : "#e6f1ff", t = o.t || 0;
  let s = `<g transform="translate(${n(x)},${n(y)}) rotate(${n(o.rot ?? 0)}) scale(${n(k)},${n(k * sq)})" opacity="${n(a)}">`;
  // the shape: palm 9 cm, fingers 14-17 cm (twice a hand's), the thumb; translucent wet paint
  const fing = [[-3.4, 14.2, 1.0], [-1.2, 16.6, 1.05], [1.1, 16, 1.0], [3.2, 12.8, 0.9]];
  let d = `M0,-3.6 C2,-4.6 6,-4.8 9,-4.2 L9.4,4.2 C6,4.8 2,4.6 0,3.4 C-1,1.2 -1,-1.4 0,-3.6 Z `;
  fing.forEach(([fy, L, w], i) => { d += ribbon([[8.4, fy * 0.9], [8.6 + L * 0.5, fy + jit(i + 3, 0.2)], [8.6 + L, fy * 1.08]], [w * 2.1, w * 1.8, w * 1.4]) + " "; });
  d += ribbon([[2, -3.8], [4.2, -7], [7.4, -9.2]], [2.4, 2, 1.6]);
  // v4 (Sol R1 #27): a translucent DECAL, no neon outline: smears dragged back from the palm (her hand slid back), a
  // faint rim, the wetter fingertips; o.rake 0..1 = a raking light band crossing it (on "a wet handprint")
  const cid = "hp" + (UID++);
  s += [[-1.2, 0.9], [0.6, 1.2], [2.2, 0.8], [-2.6, 0.7]].map(([sy, w], i) => `<path d="${ribbon([[2, sy], [-2.5, sy + jit(i + 9, 0.4)], [-6 - 2 * hash(i), sy * 1.1]], [w * 2.2, w * 1.6, 0.3])}" fill="${wetC}" opacity="${nv ? 0.35 : 0.22}"/>`).join("");
  s += `<path d="${d}" fill="${wetC}" opacity="${nv ? 0.6 : 0.42}"/>` + `<path d="${d}" fill="none" stroke="${rimC}" stroke-width="${n(0.1 / Math.max(0.5, sq))}" opacity="0.16"/>`;
  const rk = o.rake;
  if (rk != null && rk > 0 && rk < 1) { const bx = lerp(-8, 32, rk);
    s += `<clipPath id="${cid}"><path d="${d}"/></clipPath><g clip-path="url(#${cid})"><rect x="${n(bx - 3)}" y="-12" width="6" height="24" fill="${rimC}" opacity="${n(0.45 * Math.sin(rk * Math.PI))}" filter="url(#lblur)"/></g>`; }
  // the fingertips wetter (darker pads), a glint along the top edge, beads of water, mud specks
  fing.forEach(([fy, L, w]) => { s += ell(8.6 + L - 0.9, fy * 1.08, 1.1 * w, 0.85 * w, wetC, `opacity="${nv ? 0.8 : 0.42}"`); });
  s += ln(`M0.6,-3.2 C2.4,-4.2 6,-4.3 8.8,-3.8 L${n(8.6 + 15)},-3.6`, rimC, 0.22, `opacity="0.45"`) + [[5, 1.2], [16, 1.6], [24, -1]].map(([bx, by]) => ell(bx, by, 0.35, 0.3, rimC, `opacity="0.5"`)).join("");
  for (let i = 0; i < 9; i++) s += ell(2 + 20 * hash(i * 2.7), -3 + 6 * hash(i * 4.1), 0.25 + 0.2 * hash(i), 0.22, nv ? "#000000" : "#4a3624", `opacity="0.75"`);
  // 4-5 drops running down the rail and on down the bars (o.drop scales how far)
  const dr = clamp(o.drop ?? 1);
  if (dr > 0.02) [[3, 0.5], [9, 0.9], [13.6, 0.6], [18, 1.0], [22, 0.45]].forEach(([dx, sp], i) => { const L2 = (4 + 26 * sp) * dr / Math.max(0.3, sq), ph = frac(t * 0.35 + i / 5), yb = 3.5 + L2 * (0.6 + 0.4 * ph);
    // one clock (pass the VIDEO time t), staggered by i/5: the drops never move in step and never reset at a cut
    s += ln(`M${dx},3.4 Q${n(dx + 0.3)},${n(3.5 + L2 * 0.4)} ${n(dx + 0.15)},${n(yb)}`, wetC, 0.5, `opacity="${nv ? 0.7 : 0.38}"`) + ln(`M${n(dx - 0.15)},3.6 L${n(dx - 0.05)},${n(yb - 1)}`, rimC, 0.14, `opacity="0.35"`) + ell(dx + 0.15, yb + 0.6, 0.5, 0.8 / Math.max(0.5, sq) * 0.6, wetC, `opacity="${nv ? 0.8 : 0.5}"`) + ell(dx, yb + 0.4, 0.18, 0.18, rimC, `opacity="0.55"`); });
  return s + `</g>`;
}
// HER REAL HAND (screen space, same frame as handprint: origin = the heel of the palm, fingers along rot): cold
// blue-white, long thin fingers (2x) with knuckles and dark-bedded nails, tendons on the back, water beading and
// running; the soaked sleeve stops short of the wrist. o { rot, sq, t }
export function herHand(x, y, k, o = {}) {
  const sk = "#cfe2f4", skS = "#8aa0bc", skL = "#f4faff", nail = "#5a6070", sq = o.sq ?? 1, t = o.t || 0;
  let s = `<g transform="translate(${n(x)},${n(y)}) rotate(${n(o.rot ?? 0)}) scale(${n(k)},${n(k * Math.max(0.75, sq))})">`;
  // sleeve (wet white, torn) + the bare wrist
  // (v4, Sol R1 #28) the sleeve runs on out of frame (-90): the hand is never a detached thing; o.peel 0..1 lifts the
  // fingertips off the rail one by one (index first), curling them back
  s += `<path d="M-90,-7 L-30,-6.4 L-11,-5.4 L-9.6,-3 L-11.4,-0.6 L-9.4,2 L-11,5.2 L-30,6.6 L-90,7.4 Z" fill="#dfe6ee" ${ik_(0.35)}/>` + flat(`M-30,1 L-12,2.6 L-11,5 L-30,6.4 Z`, "#7a8ea6", `opacity="0.5"`) + ln(`M-26,-3 Q-20,-2 -14,-3.4 M-28,3.2 Q-20,4 -13,3`, "#9aa8b8", 0.25);
  s += `<path d="M-11.6,-3.6 Q-6,-4.4 0,-4 L0.4,3.6 Q-6,4.4 -11.6,3.4 Z" fill="${sk}" ${ik_(0.35)}/>` + ln(`M-8,-1 L-2,-1.2`, skS, 0.2, `opacity="0.6"`);
  // palm/back of the hand + tendons
  s += `<path d="M-0.6,-4.2 C2,-5 6,-5.2 9.4,-4.6 Q10.2,0 9.6,4.6 C6,5.2 2,5 -0.4,3.8 Q-1.4,0 -0.6,-4.2 Z" fill="${sk}" ${ik_(0.35)}/>`;
  s += [-3.2, -1.1, 1.1, 3.1].map((fy) => ln(`M1,${n(fy * 0.4)} Q5,${n(fy * 0.7)} 9,${n(fy * 0.92)}`, skS, 0.22, `opacity="0.55"`)).join("");
  // fingers: three segments each, knuckle bumps + creases, the nail
  [[-3.4, 14.2, 0.95], [-1.2, 16.6, 1.0], [1.1, 16, 0.95], [3.2, 12.8, 0.85]].forEach(([fy, L, w], i) => {
    const pk = clamp((o.peel ?? 0) * 1.6 - (3 - i) * 0.2), Lc = L * (1 - 0.42 * pk), lift = -pk * 2.2;
    const p0 = [8.8, fy * 0.92], p1 = [8.8 + Lc * 0.42, fy + jit(i + 3, 0.2) + lift * 0.4], p2 = [8.8 + Lc * 0.72, fy * 1.04 + lift * 0.8], p3 = [8.6 + Lc, fy * 1.08 + lift];
    s += `<path d="${ribbon([p0, p1, p2, p3], [w * 2.1, w * 1.75, w * 1.5, w * 1.15])}" fill="${sk}" ${ik_(0.3)}/>`;
    s += ell(p0[0] + 0.3, p0[1], w * 0.9, w * 0.75, skL, `opacity="0.6"`) + [p1, p2].map((q) => ln(`M${n(q[0] - 0.2)},${n(q[1] - w * 0.75)} q0.6,${n(w * 0.75)} 0,${n(w * 1.5)}`, skS, 0.2)).join("");
    s += `<path d="M${n(p3[0] - 2.4)},${n(p3[1] - w * 0.55)} L${n(p3[0] - 0.2)},${n(p3[1] - w * 0.45)} Q${n(p3[0] + 0.5)},${n(p3[1])} ${n(p3[0] - 0.2)},${n(p3[1] + w * 0.45)} L${n(p3[0] - 2.4)},${n(p3[1] + w * 0.55)} Z" fill="#b8c8dc" stroke="${skS}" stroke-width="0.15"/>` + `<path d="M${n(p3[0] - 2.4)},${n(p3[1] - w * 0.55)} L${n(p3[0] - 1.6)},${n(p3[1] - w * 0.5)} L${n(p3[0] - 1.6)},${n(p3[1] + w * 0.5)} L${n(p3[0] - 2.4)},${n(p3[1] + w * 0.55)} Z" fill="${nail}" opacity="0.85"/>`;
    s += ln(`M${n(p0[0] + 1)},${n(p0[1] - w * 0.7)} L${n(p2[0])},${n(p2[1] - w * 0.6)}`, skL, 0.25, `opacity="0.8"`); });
  // the thumb (under, toward us), wet highlights, water beading + one drop running off
  s += `<path d="${ribbon([[1.6, -4], [4.4, -7.4], [8.2, -9.4], [10.4, -9.6]], [2.4, 2, 1.6, 1.2])}" fill="${sk}" ${ik_(0.3)}/>` + ln(`M3.6,-6.8 q0.6,0.4 0.4,1.2`, skS, 0.2);
  s += [[3, -2], [6.6, 1.6], [14, -2.8], [19, 0.6], [22.6, -1.6]].map(([bx, by]) => ell(bx, by, 0.45, 0.42, "#ffffff", `opacity="0.9"`)).join("") + ln(`M0.6,-3.6 C3,-4.4 6,-4.6 9,-4.2`, "#ffffff", 0.3, `opacity="0.7"`);
  const ph = frac(t * 0.6); s += drop(20, 1.8, 14, ph * 1.3, 0.25, "#e6f1ff");
  return s + `</g>`;
}
// one wet bare footprint on the floor (world, Y = 0), heading deg (0 = +X), side -1 left / 1 right, o { a, col }
export function footprint(c, X, Z, o = {}) {
  if (!vis(c, Z)) return "";
  const hd = (o.heading ?? 0) * Math.PI / 180, sd = o.side ?? 1, a = clamp(o.a ?? 1), col = o.col ?? "#18222e";
  if (a < 0.02) return "";
  const F = (fx, fz) => { const lx = fx * 0.27, lz = fz * 0.1 * sd; return P(c, X + lx * Math.cos(hd) - lz * Math.sin(hd), 0.002, Z + lx * Math.sin(hd) + lz * Math.cos(hd)); };
  const sole = [[0.05, 0], [0.12, -0.3], [0.45, -0.38], [0.72, -0.42], [0.84, -0.2], [0.8, 0.3], [0.62, 0.38], [0.42, 0.16], [0.2, 0.3], [0.06, 0.22]].map(([u, v]) => F(u, v));
  const op = o.op ?? 0.6;
  let s = flat(blob(sole), col, `opacity="${n(op * a)}"` + (o.rim ? ` stroke="${o.rim}" stroke-width="1.6" stroke-opacity="0.7"` : ""));
  [[0.95, -0.36, 0.09], [0.97, -0.05, 0.075], [0.93, 0.18, 0.065], [0.88, 0.36, 0.06], [0.82, 0.5, 0.05]].forEach(([u, v, r], i) => { const q = F(u, v), q2 = F(u + r, v); const rr = Math.max(1, Math.hypot(q2.x - q.x, q2.y - q.y)); s += ell(q.x, q.y, rr, rr * 0.55, col, `opacity="${n(op * a)}"`); });
  const g = F(0.5, -0.3);
  // v6: o.fill 0..1 = this print is still filling with water: the wet edge creeps out (a pale moving rim) and a pale
  // reflection streak slides across it on o.t
  if ((o.fill ?? 0) > 0.01) { const fl = clamp(o.fill), tt = o.t || 0, gr = 1 + 0.12 * fl + 0.04 * Math.sin(tt * 3), m0 = F(0.45, 0);
    const edge = sole.map((q) => ({ x: m0.x + (q.x - m0.x) * gr, y: m0.y + (q.y - m0.y) * gr }));
    s += flat(blob(edge), "none", `stroke="${o.rim ?? "#dfeaff"}" stroke-width="2.2" stroke-opacity="${n(0.75 * fl)}"`);
    const ph = frac(tt * 0.6), q1 = F(lerp(0.1, 0.8, ph), -0.2), q2 = F(lerp(0.2, 0.9, ph), 0.15);
    s += ln(`M${pt(q1)} L${pt(q2)}`, "#f2f8ff", 2.4, `opacity="${n(0.7 * fl * Math.sin(ph * Math.PI))}"`); }
  return s + ell(g.x, g.y, Math.max(1, F(0.62, -0.3).x - g.x), 1.2, "#b8cce4", `opacity="${n(0.35 * a)}"`);
}

// ---------------------------------------------------------------- decor (all hand-placed, seeded)
// the Christmas tree at (X, 0, Z), h metres tall: drooping tiers, warm string lights (twinkle by t), tin ornaments
// (hojalata stars), red and gold balls, tinsel, a gold star, a sarape tree skirt, presents. o { lights 0..1, presents 0|1 }
export function tree(c, X, Z, h, t, o = {}) {
  if (!vis(c, Z)) return "";
  const b = board(c, X, 0, Z), on = o.lights ?? 1, seed = o.seed ?? 7, wB = h * 0.3;
  let s = shadow(b.p, wB * 1.4, 0.8);
  // presents + tree skirt
  const skirt = [];
  for (let i = 0; i < 20; i++) { const a = Math.PI * (i / 19), r = wB * (1.2 + jit(seed + i, 0.04)); skirt.push({ x: b.x(Math.cos(a) * r), y: b.y(0.02) + Math.sin(a) * r * b.k * 0.16 - (i % 2) * 2 }); }
  const sk = blob([...skirt, { x: b.x(-wB * 1.2), y: b.y(0.04) }, { x: b.x(wB * 1.2), y: b.y(0.04) }]);
  s += flat(sk, S_("#b83a2a")) + ["#f2c23a", "#2a8a5a", "#e8e0d0", "#2a5aa8"].map((col, i) => ln(`M${b.pt(-wB * (1.1 - i * 0.12), 0.02 - i * 0.004)} Q${b.pt(0, -0.09 + i * 0.02)} ${b.pt(wB * (1.1 - i * 0.12), 0.02 - i * 0.004)}`, S_(col), Math.max(1, b.k * 0.012), `opacity="0.9"`)).join("");
  if (o.presents !== 0) [[-0.42, 0.22, 0.24, "#c82a3a", "#f2d24a"], [0.3, 0.26, 0.2, "#2a6ab8", "#e8e8f0"], [-0.05, 0.16, 0.34, "#e8d8a8", "#c82a3a"], [0.62, 0.14, 0.18, "#3a9a6a", "#f2c23a"]].forEach(([dx, hh, ww, col, rib], i) => {
    const x0 = dx * h * 0.6 - ww / 2, x1 = x0 + ww;
    s += shp(rect(b, x0, 0, x1, hh), S_(col), b.lw) + flat(rect(b, x0 + ww * 0.44, 0, x0 + ww * 0.56, hh), S_(rib)) + flat(rect(b, x0, hh * 0.42, x1, hh * 0.54), S_(rib)) +
      shp(`M${b.pt(x0 + ww / 2, hh)} q${n(-0.08 * b.k)},${n(-0.07 * b.k)} ${n(-0.1 * b.k)},${n(-0.01 * b.k)} q${n(0.02 * b.k)},${n(0.05 * b.k)} ${n(0.1 * b.k)},${n(0.01 * b.k)} q${n(0.08 * b.k)},${n(-0.07 * b.k)} ${n(0.1 * b.k)},${n(-0.01 * b.k)} q${n(-0.02 * b.k)},${n(0.05 * b.k)} ${n(-0.1 * b.k)},${n(0.01 * b.k)} Z`, S_(rib), b.lw * 0.6);
  });
  // trunk + tiers (top tier last)
  s += shp(rect(b, -0.05, 0.12, 0.05, 0.4), S_("#4a2e1a"), b.lw);
  const tiers = 7;
  for (let i = 0; i < tiers; i++) {
    const u = i / (tiers - 1), yb = lerp(0.3, h * 0.78, u), yt = lerp(h * 0.42, h, Math.pow(u, 0.9)), w = lerp(wB * 1.0, wB * 0.16, u) * (1 + jit(seed + i, 0.05));
    const N = 9, pts = [];
    pts.push([b.x(0), b.y(yt)]);
    for (let j = 0; j <= N; j++) { const v = j / N, xx = lerp(w, -w, v), droop = Math.sin(v * Math.PI) * 0.03 * h; pts.push([b.x(xx * 1.02), b.y(yb - droop + (j % 2 ? 0.05 * h * (1 - u * 0.5) : 0))]); }
    const d = "M" + pts.map(([x, y]) => `${n(x)},${n(y)}`).join(" L") + " Z";
    const g0 = S_(mix("#1e4a2e", "#2e6a3a", u * 0.4));
    s += shp(d, g0, b.lw) + flat(`M${n(b.x(0))},${n(b.y(yt))} L${n(b.x(w * 0.95))},${n(b.y(yb + 0.02))} L${n(b.x(w * 0.25))},${n(b.y(yb + 0.03))} Z`, S_("#163a24"), `opacity="0.6"`);
    for (let j = 0; j < 7; j++) { const xx = lerp(-w * 0.8, w * 0.7, hash(seed * 3 + i * 7 + j)), yy = lerp(yb + 0.02, yt - 0.04, hash(seed + i * 5 + j * 3) * 0.7); s += ln(`M${b.pt(xx, yy)} l${n(jit(i + j, 0.06) * b.k)},${n(0.08 * b.k)}`, S_("#3e7a48"), Math.max(1, b.k * 0.008), `opacity="0.7"`); }
    // tinsel garland: a gold arc across the tier
    if (i < tiers - 1) s += ln(`M${b.pt(-w * 0.85, yb + 0.12 * h * 0.3)} Q${b.pt(0, yb - 0.02)} ${b.pt(w * 0.85, yb + 0.08 * h * 0.3)}`, S_("#e8c050"), Math.max(1.2, b.k * 0.014), `stroke-dasharray="${n(b.k * 0.01)} ${n(b.k * 0.012)}" opacity="0.85"`);
    // ornaments
    for (let j = 0; j < 4; j++) { const xx = lerp(-w * 0.75, w * 0.75, (j + 0.5 + jit(seed + i * 9 + j, 0.25)) / 4), yy = yb + 0.03 + 0.06 * hash(seed + i + j * 13), r = 0.032 * h * (0.9 + 0.3 * hash(i * 3 + j)), kind = (i * 4 + j + seed) % 5;
      if (kind === 4) { const q = [b.x(xx), b.y(yy)], R = r * b.k * 1.4; s += ln(`M${n(q[0])},${n(q[1] - R * 1.5)} L${n(q[0])},${n(q[1] - R)}`, "#c8b080", 0.8) + shp(Array.from({ length: 10 }, (_, m) => { const a = -Math.PI / 2 + m * Math.PI / 5, rr = m % 2 ? R * 0.45 : R; return `${m ? "L" : "M"}${n(q[0] + Math.cos(a) * rr)},${n(q[1] + Math.sin(a) * rr)}`; }).join(" ") + " Z", S_("#d8d4c8"), 0.6) + ell(q[0], q[1], R * 0.25, R * 0.25, S_(["#d82a3a", "#2a8ad8", "#f2c23a"][j % 3])); }
      else { const col = ["#c8202e", "#e8b040", "#c8202e", "#2a5ab0"][kind]; s += shp(`M${n(b.x(xx) - r * b.k)},${n(b.y(yy))} a${n(r * b.k)},${n(r * b.k)} 0 1 0 ${n(2 * r * b.k)},0 a${n(r * b.k)},${n(r * b.k)} 0 1 0 ${n(-2 * r * b.k)},0 Z`, S_(col), Math.max(0.5, b.lw * 0.6)) + ell(b.x(xx) - r * b.k * 0.35, b.y(yy) - r * b.k * 0.35, r * b.k * 0.3, r * b.k * 0.25, "#ffffff", `opacity="${n(0.35 + 0.4 * on)}"`) + flat(rect(b, xx - r * 0.3, yy + r, xx + r * 0.3, yy + r * 1.4), S_("#c8a040")); }
    }
  }
  // the lights: little warm bulbs on drooping strings, each with its own twinkle
  let bulbs = "", glows = "";
  for (let i = 0; i < 64; i++) {
    const u = hash(seed * 7 + i * 1.3), yy = lerp(0.36, h * 0.95, u), w = lerp(wB * 1.0, wB * 0.12, (yy - 0.3) / (h * 0.7)), xx = lerp(-w * 0.85, w * 0.85, hash(seed + i * 2.7));
    const col = LIGHT.tree[i % 5], tw = on * (0.65 + 0.35 * Math.sin(t * (1.1 + hash(i) * 1.8) + i * 2.1));
    const q = [b.x(xx), b.y(yy)], r = Math.max(1.4, b.k * 0.011);
    bulbs += ell(q[0], q[1], r, r * 1.3, mix(S_(col), col, on * tw), `stroke="${INK}" stroke-width="0.4"`) + ell(q[0], q[1] - r * 0.3, r * 0.45, r * 0.5, "#ffffff", `opacity="${n(0.8 * tw)}"`);
    if (on > 0.02) glows += `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="${n(r * 5)}" fill="${col}" opacity="${n(0.22 * tw)}" style="mix-blend-mode:screen"/>`;
  }
  s += bulbs + glows;
  // the star
  const st = [b.x(0), b.y(h + 0.06)], R = 0.085 * b.k;
  s += shp(Array.from({ length: 10 }, (_, m) => { const a = -Math.PI / 2 + m * Math.PI / 5, rr = m % 2 ? R * 0.45 : R; return `${m ? "L" : "M"}${n(st[0] + Math.cos(a) * rr)},${n(st[1] + Math.sin(a) * rr)}`; }).join(" ") + " Z", mix(S_("#f2c23a"), "#ffe08a", on * 0.8), b.lw) + glow(st[0], st[1], R * 3, "goldg", 0.7 * on);
  // the whole tree glows warm on the room (stepped)
  if (on > 0.02) s += lightBlobs(b.x(0), b.y(h * 0.5), [h * 0.62 * b.k, h * 0.44 * b.k, h * 0.3 * b.k], LIGHT.gold, [0.035 * on * M.dark, 0.045 * on * M.dark, 0.06 * on * M.dark], seed + 3, 1.25);
  return s;
}
// a picture on a wall board b, rect in board metres, kind: "guadalupe" | "abuela" | "wedding" | "grad" | "kids" | "hills"
export function picture(b, x0, y0, x1, y1, kind, seed = 1, o = {}) {
  const fr = o.frame ?? (kind === "guadalupe" ? "#b8902e" : "#5a3a22"), m = (x1 - x0) * 0.09;
  const R = (u, v) => [b.x(lerp(x0 + m, x1 - m, u)), b.y(lerp(y1 - m, y0 + m, v))], Rp = (u, v) => { const q = R(u, v); return `${n(q[0])},${n(q[1])}`; };
  const iw = (x1 - x0 - 2 * m) * b.k, ih = (y1 - y0 - 2 * m) * b.k;
  let s = shp(rect(b, x0, y0, x1, y1), S_(fr), b.lw) + ln(`M${b.pt(x0 + m * 0.4, y0 + m * 0.4)} L${b.pt(x0 + m * 0.4, y1 - m * 0.4)} L${b.pt(x1 - m * 0.4, y1 - m * 0.4)}`, S_(mix(fr, "#ffffff", 0.35)), Math.max(0.6, b.k * 0.006));
  if (kind === "guadalupe") {
    s += flat(rect(b, x0 + m, y0 + m, x1 - m, y1 - m), S_("#e8d8b0"));
    // the rays: a mandorla of gold spikes
    const c0 = R(0.5, 0.5), rx = iw * 0.36, ry = ih * 0.42;
    s += flat(Array.from({ length: 48 }, (_, i) => { const a = i / 48 * Math.PI * 2, rr = i % 2 ? 1.18 : 0.92; return `${i ? "L" : "M"}${n(c0[0] + Math.cos(a) * rx * rr)},${n(c0[1] + Math.sin(a) * ry * rr)}`; }).join(" ") + " Z", S_("#e8b43a")) + ell(c0[0], c0[1], rx * 0.9, ry * 0.9, S_("#f4d27a"));
    // the mantle (teal, gold stars) over the head and down to the feet; the rose dress; praying hands; the dark moon; the angel
    s += flat(`M${Rp(0.5, 0.12)} C${Rp(0.36, 0.13)} ${Rp(0.33, 0.3)} ${Rp(0.32, 0.5)} C${Rp(0.3, 0.7)} ${Rp(0.33, 0.84)} ${Rp(0.4, 0.86)} L${Rp(0.62, 0.86)} C${Rp(0.68, 0.84)} ${Rp(0.7, 0.66)} ${Rp(0.67, 0.46)} C${Rp(0.66, 0.28)} ${Rp(0.62, 0.13)} ${Rp(0.5, 0.12)} Z`, S_("#2a7a72"));
    s += flat(`M${Rp(0.5, 0.26)} C${Rp(0.44, 0.3)} ${Rp(0.43, 0.5)} ${Rp(0.45, 0.84)} L${Rp(0.58, 0.84)} C${Rp(0.6, 0.5)} ${Rp(0.57, 0.3)} ${Rp(0.5, 0.26)} Z`, S_("#d87066"));
    for (let i = 0; i < 6; i++) s += ell(...R(0.47 + 0.07 * hash(seed + i), 0.36 + 0.4 * hash(seed + i * 3)), iw * 0.012, iw * 0.012, S_("#f2d27a"));
    for (let i = 0; i < 12; i++) s += ell(...R(i % 2 ? 0.36 + 0.06 * hash(i) : 0.6 + 0.06 * hash(i + 4), 0.2 + 0.6 * hash(i * 7 + seed)), iw * 0.011, iw * 0.011, S_("#f2d27a"));
    s += ell(...R(0.51, 0.2), iw * 0.05, ih * 0.045, S_("#c89670")) + ell(...R(0.505, 0.36), iw * 0.025, ih * 0.035, S_("#e0b090"));
    s += flat(`M${Rp(0.36, 0.86)} Q${Rp(0.5, 0.97)} ${Rp(0.66, 0.86)} Q${Rp(0.5, 0.92)} ${Rp(0.36, 0.86)} Z`, S_("#2a2622"));
    s += flat(`M${Rp(0.5, 0.9)} L${Rp(0.3, 0.86)} L${Rp(0.34, 0.95)} Z`, S_("#c8302a")) + flat(`M${Rp(0.5, 0.9)} L${Rp(0.7, 0.86)} L${Rp(0.66, 0.95)} Z`, S_("#2a8a4a")) + ell(...R(0.5, 0.93), iw * 0.03, ih * 0.025, S_("#c89670"));
    [[0.1, 0.92], [0.9, 0.92], [0.12, 0.08], [0.88, 0.08]].forEach(([u, v], i) => { s += ell(...R(u, v), iw * 0.05, iw * 0.045, S_("#c8202e")) + ell(...R(u, v), iw * 0.022, iw * 0.02, S_("#8a1018")); });
  } else if (kind === "hills") {
    s += flat(rect(b, x0 + m, y0 + m, x1 - m, y1 - m), S_("#e8b070")) + flat(`M${Rp(0, 0.6)} Q${Rp(0.3, 0.35)} ${Rp(0.55, 0.55)} Q${Rp(0.8, 0.4)} ${Rp(1, 0.5)} L${Rp(1, 1)} L${Rp(0, 1)} Z`, S_("#8a5a6a")) + flat(`M${Rp(0, 0.78)} Q${Rp(0.5, 0.65)} ${Rp(1, 0.8)} L${Rp(1, 1)} L${Rp(0, 1)} Z`, S_("#5a4a5a")) + ell(...R(0.7, 0.3), iw * 0.08, iw * 0.08, S_("#fff0c0"));
  } else {
    // a family photo: a soft backdrop, people as simple painted shapes (no faces at this size, no writing)
    const bg = { abuela: "#a8b8c0", wedding: "#d8d0c4", grad: "#3a5a9a", kids: "#9ac8a8" }[kind] || "#b0a090";
    s += flat(rect(b, x0 + m, y0 + m, x1 - m, y1 - m), S_(bg));
    const person = (u, v, sc, top, skin, hair, extra = "") => { const q = R(u, v), r = iw * 0.09 * sc; return flat(`M${n(q[0] - r * 1.5)},${n(q[1] + r * 3.6)} Q${n(q[0] - r * 1.5)},${n(q[1] + r * 1.4)} ${n(q[0])},${n(q[1] + r * 1.2)} Q${n(q[0] + r * 1.5)},${n(q[1] + r * 1.4)} ${n(q[0] + r * 1.5)},${n(q[1] + r * 3.6)} Z`, S_(top)) + ell(q[0], q[1], r * 0.8, r, S_(skin)) + flat(`M${n(q[0] - r * 0.85)},${n(q[1])} Q${n(q[0])},${n(q[1] - r * 1.6)} ${n(q[0] + r * 0.85)},${n(q[1])} Q${n(q[0])},${n(q[1] - r * 0.7)} ${n(q[0] - r * 0.85)},${n(q[1])} Z`, S_(hair)) + extra; };
    if (kind === "abuela") s += person(0.5, 0.36, 1.6, "#3a3a4a", "#c8956a", "#d8d4d0", "") + ell(...R(0.5, 0.17), iw * 0.08, iw * 0.06, S_("#d8d4d0"));
    else if (kind === "wedding") s += person(0.36, 0.34, 1.2, "#22222a", "#c08a62", "#141018") + person(0.64, 0.36, 1.15, "#f4f0ea", "#d4a07a", "#2a1a14") + flat(`M${Rp(0.52, 0.22)} Q${Rp(0.8, 0.3)} ${Rp(0.82, 0.95)} L${Rp(0.66, 0.95)} Z`, S_("#ffffff"), `opacity="0.5"`);
    else if (kind === "grad") s += person(0.5, 0.38, 1.5, "#6a1a2a", "#c8956a", "#141018") + flat(`M${Rp(0.3, 0.2)} L${Rp(0.5, 0.12)} L${Rp(0.7, 0.2)} L${Rp(0.5, 0.27)} Z`, S_("#141018")) + ln(`M${Rp(0.66, 0.2)} L${Rp(0.68, 0.34)}`, S_("#f2c23a"), Math.max(0.8, iw * 0.015));
    else s += person(0.3, 0.42, 1.1, "#d83a3a", "#c8956a", "#141018") + person(0.62, 0.5, 0.9, "#3a6ac8", "#c8956a", "#2a1a14") + person(0.8, 0.56, 0.7, "#f2c23a", "#c8956a", "#141018");
  }
  // glass glint
  return s + ln(`M${b.pt(x0 + m * 1.2, y1 - m * 2)} L${b.pt(x0 + (x1 - x0) * 0.35, y1 - m * 1.2)}`, "#ffffff", Math.max(0.8, b.k * 0.006), `opacity="${n(0.18 + 0.2 * (1 - M.dark))}"`);
}
// papel picado strung across a wall (world X0..X1 at height Y, depth Z): cut-paper flags, each with a flower and
// diamonds cut out, a scalloped hem, a little flutter by t
export function papel(c, X0, X1, Y, Z, t, o = {}) {
  if (!vis(c, Z)) return "";
  const cols = o.cols ?? ["#e83a5a", "#2aa86a", "#f2c23a", "#e8e4dc", "#e86a2a", "#8a4ac8", "#2a8ad8"], N = Math.max(2, Math.round((X1 - X0) / 0.3)), sag = o.sag ?? 0.12, seed = o.seed ?? 3;
  let s = "", str = [];
  for (let i = 0; i <= 24; i++) { const u = i / 24, X = lerp(X0, X1, u), Y2 = Y - sag * 4 * u * (1 - u); str.push(P(c, X, Y2, Z)); }
  s += ln("M" + str.map(pt).join(" L"), S_("#d8d0c0"), 1);
  for (let i = 0; i < N; i++) {
    const u = (i + 0.5) / N, X = lerp(X0, X1, u), Yt = Y - sag * 4 * u * (1 - u) - 0.01, fw = 0.22, fh = 0.27, sw = Math.sin(t * 2.1 + i * 1.7) * 0.012 * (o.flutter ?? 1);
    const b = board(c, X, Yt, Z), col = S_(cols[(i + seed) % cols.length]), cut = mix(col, M.dark > 0.5 ? "#000000" : S_("#f0e4d0"), 0.55);
    const sc = Array.from({ length: 7 }, (_, j) => { const v = j / 6; return `L${b.pt(lerp(fw / 2, -fw / 2, v) + sw, -fh - (j % 2 ? 0.02 : 0))}`; }).join(" ");
    s += `<path d="M${b.pt(-fw / 2, 0)} L${b.pt(fw / 2, 0)} L${b.pt(fw / 2 + sw, -fh)} ${sc} Z" fill="${col}" stroke="${mix(col, "#000000", 0.3)}" stroke-width="0.6" opacity="0.95"/>`;
    // cut-outs: a flower, four diamonds, a border of dots
    const fc = [b.x(sw * 0.5), b.y(-fh * 0.48)], r = fw * 0.2 * b.k;
    for (let p2 = 0; p2 < 6; p2++) { const a = p2 / 6 * Math.PI * 2 + i; s += ell(fc[0] + Math.cos(a) * r * 0.7, fc[1] + Math.sin(a) * r * 0.7, r * 0.42, r * 0.3, cut, `transform="rotate(${n(a * 57.3)} ${n(fc[0] + Math.cos(a) * r * 0.7)} ${n(fc[1] + Math.sin(a) * r * 0.7)})"`); }
    s += ell(fc[0], fc[1], r * 0.32, r * 0.32, cut);
    [[-0.3, -0.18], [0.3, -0.18], [-0.3, -0.8], [0.3, -0.8]].forEach(([dx, dy]) => { const q = [b.x(dx * fw + sw * 0.5), b.y(dy * fh)], rr = fw * 0.06 * b.k; s += flat(`M${n(q[0])},${n(q[1] - rr)} L${n(q[0] + rr * 0.7)},${n(q[1])} L${n(q[0])},${n(q[1] + rr)} L${n(q[0] - rr * 0.7)},${n(q[1])} Z`, cut); });
    for (let j = 0; j < 5; j++) s += ell(b.x(lerp(-fw * 0.38, fw * 0.38, j / 4) + sw * 0.8), b.y(-fh * 0.93), fw * 0.025 * b.k, fw * 0.025 * b.k, cut);
  }
  return s;
}
// a sarape (woven striped blanket) filling a screen quad [tl, tr, br, bl] (stripes run tl->tr), with fringe at both ends
export function sarape(q, seed = 1, o = {}) {
  const cols = ["#c8202e", "#f2a23a", "#f2d24a", "#2a9a6a", "#2a6ac8", "#e8509a", "#1a1420", "#e8e4dc"];
  const L = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
  let s = "", v = 0, i = 0;
  while (v < 1) { const w = (i % 3 === 2 ? 0.012 : 0.03 + 0.05 * hash(seed + i)), v1 = Math.min(1, v + w), col = i % 3 === 2 ? cols[7] : cols[Math.floor(hash(seed * 3 + i) * 7)];
    const a = L(q[0], q[3], v), b2 = L(q[1], q[2], v), c2 = L(q[1], q[2], v1), d = L(q[0], q[3], v1);
    s += flat(`M${n(a[0])},${n(a[1])} L${n(b2[0])},${n(b2[1])} L${n(c2[0])},${n(c2[1])} L${n(d[0])},${n(d[1])} Z`, S_(col));
    if (i % 4 === 1) for (let j = 0; j < 14; j++) { const u = (j + 0.5) / 14, m2 = L(L(q[0], q[3], (v + v1) / 2), L(q[1], q[2], (v + v1) / 2), u), hh = Math.hypot(d[0] - a[0], d[1] - a[1]) * 0.4; s += flat(`M${n(m2[0])},${n(m2[1] - hh)} L${n(m2[0] + hh)},${n(m2[1])} L${n(m2[0])},${n(m2[1] + hh)} L${n(m2[0] - hh)},${n(m2[1])} Z`, S_(cols[(i + j) % 7]), `opacity="0.8"`); }
    v = v1; i++; }
  s += `<path d="M${n(q[0][0])},${n(q[0][1])} L${n(q[1][0])},${n(q[1][1])} L${n(q[2][0])},${n(q[2][1])} L${n(q[3][0])},${n(q[3][1])} Z" fill="none" stroke="${INK}" stroke-width="${o.lw ?? 1}"/>`;
  if (o.fringe !== 0) for (const [A, B2] of [[q[1], q[2]], [q[0], q[3]]]) { const dir = A === q[1] ? 1 : -1; for (let j = 0; j <= 10; j++) { const m2 = L(A, B2, j / 10); s += ln(`M${n(m2[0])},${n(m2[1])} l${n(dir * (6 + 3 * hash(seed + j)))},${n(4 + 4 * hash(j * 3))}`, S_("#e8e0d0"), 1.2); } }
  return s;
}
// conchas on a plate (screen; k px per cm): pink, yellow, chocolate shells of sugar paste
function conchas(x, y, k) {
  let s = ell(x, y, 16 * k, 4.2 * k, S_("#e8e6e0"), ik_(Math.max(0.5, 0.2 * k))) + ell(x, y - 0.4 * k, 12 * k, 3 * k, S_("#d8d4cc"));
  [[-6, -1, "#f0a0b0"], [5, -1.4, "#f2d27a"], [0, 0.8, "#7a4a2a"], [-1, -3.4, "#f0a0b0"]].forEach(([dx, dy, col], i) => {
    const cx = x + dx * k, cy = y + dy * k, r = 5 * k;
    s += shp(`M${n(cx - r)},${n(cy)} Q${n(cx - r)},${n(cy - r * 1.0)} ${n(cx)},${n(cy - r * 1.05)} Q${n(cx + r)},${n(cy - r * 1.0)} ${n(cx + r)},${n(cy)} Q${n(cx)},${n(cy + r * 0.3)} ${n(cx - r)},${n(cy)} Z`, S_("#d8a060"), Math.max(0.5, 0.2 * k)) +
      flat(`M${n(cx - r * 0.92)},${n(cy - r * 0.2)} Q${n(cx - r * 0.9)},${n(cy - r * 1.0)} ${n(cx)},${n(cy - r * 1.02)} Q${n(cx + r * 0.9)},${n(cy - r * 1.0)} ${n(cx + r * 0.92)},${n(cy - r * 0.2)} Q${n(cx)},${n(cy - r * 0.05)} ${n(cx - r * 0.92)},${n(cy - r * 0.2)} Z`, S_(col)) +
      [-0.55, -0.2, 0.2, 0.55].map((u) => ln(`M${n(cx + u * r * 1.4)},${n(cy - r * 0.18)} Q${n(cx + u * r * 0.6)},${n(cy - r * 0.8)} ${n(cx)},${n(cy - r * 0.98)}`, mix(S_(col), "#5a3018", 0.5), Math.max(0.5, 0.35 * k))).join("");
  });
  return s;
}
// a phone lying screen up (screen space), o { lit 0..1 (a message bubble: a shape, never letters), rot }
export function phone(x, y, k, o = {}) {
  const lit = clamp(o.lit || 0);
  let s = `<g transform="translate(${n(x)},${n(y)}) rotate(${n(o.rot ?? 0)}) scale(${n(k)},${n(k * (o.sq ?? 1))})">` + `<rect x="-3.6" y="-7.4" width="7.2" height="14.8" rx="1" fill="#14161c" stroke="${INK}" stroke-width="0.25"/>` +
    `<rect x="-3.2" y="-6.9" width="6.4" height="13.8" rx="0.6" fill="${mix("#0a0c12", "#2a3a5a", lit)}"/>`;
  if (lit > 0.02) s += `<rect x="-2.6" y="-3.2" width="4.6" height="2.2" rx="1" fill="#6aa8ff" opacity="${n(lit)}"/><path d="M-2.4,-1.2 l-0.6,0.9 l1.4,-0.5 Z" fill="#6aa8ff" opacity="${n(lit)}"/><rect x="-2" y="-2.5" width="2.2" height="0.5" rx="0.25" fill="#eaf2ff" opacity="${n(lit * 0.9)}"/><rect x="0.6" y="-2.5" width="0.8" height="0.8" rx="0.4" fill="#eaf2ff" opacity="${n(lit * 0.9)}"/>` +
    `<circle cx="-1.8" cy="-5.2" r="0.7" fill="#c8a080" opacity="${n(lit)}"/>`;
  return s + `</g>` + (lit > 0.05 ? glow(x, y, 26 * k, "goldg", 0.25 * lit) : "");
}

// ---------------------------------------------------------------- THE BABY MONITOR (parent unit)
// Screen space. Origin = the centre of the screen; k px per cm. The screen is 9 x 12.07 cm (NV_W x NV_H inside).
// Body: off-white plastic, a stub antenna top left, under the screen the five sound bars (green -> red), the round
// talk button with a mic icon, the green power light, the speaker grille. My left hand holds it from below: the thumb
// over the left bezel, fingertips round the right edge, the hoodie cuff stops before the wrist.
export const NV_W = 1080, NV_H = 1448;
const BARC = ["#4aff6a", "#7aff5a", "#d8ff4a", "#ffb43a", "#ff4a3a"];
export function parentUnit(x, y, k, o = {}) {
  const on = clamp(o.on ?? 1), lv = o.bars ?? 0, pw = clamp(o.power ?? 1), r = o.rot ?? 0, id = "pu" + (UID++), sg = clamp(o.glow ?? 1);
  const dim = o.dim ? 0.55 : 1, plastic = mix(mix(S_("#e8e4dc"), "#e8e4dc", 0.18), "#000000", 1 - dim), plasticS = mix(plastic, "#000000", 0.35), plasticL = mix(plastic, "#ffffff", 0.3);
  const lit = (col) => mix(col, "#7aff9a", 0.16 * on * sg * M.dark);
  let g = "";
  // the antenna, the body, a bevel on the right side, the bezel
  g += `<path d="M-5.1,-7 L-5.1,-10.4 Q-5.1,-11.2 -4.3,-11.2 L-3.7,-11.2 Q-2.9,-11.2 -2.9,-10.4 L-2.9,-7 Z" fill="${lit(plasticS)}" ${ik_(0.12)}/>` + ln(`M-4.6,-10.6 L-4.6,-7.6`, lit(plasticL), 0.18, `opacity="0.5"`);
  g += `<rect x="-5.8" y="-7.6" width="11.6" height="18.4" rx="1.7" fill="${lit(plastic)}" ${ik_(0.14)}/>` + flat(`M4.4,-7.4 Q5.8,-7.4 5.8,-5.8 L5.8,9.1 Q5.8,10.8 4.1,10.8 L3.4,10.8 Q4.9,10.4 5,9 L5,-5.8 Q5,-7.1 4.4,-7.4 Z`, lit(plasticS), `opacity="0.7"`) +
    ln(`M-5.2,-6.4 Q-5.4,2 -5.2,9.6`, lit(plasticL), 0.22, `opacity="0.6"`);
  g += `<rect x="-5.05" y="-6.75" width="10.1" height="13.5" rx="0.7" fill="#0a0c0c" ${ik_(0.1)}/>`;
  // the screen
  g += `<clipPath id="${id}"><rect x="-4.5" y="-6.035" width="9" height="12.07" rx="0.25"/></clipPath><g clip-path="url(#${id})">`;
  if (on > 0.02 && o.screen) g += `<svg x="-4.5" y="-6.035" width="9" height="12.07" viewBox="0 0 ${NV_W} ${NV_H}" preserveAspectRatio="none" overflow="hidden"><g opacity="${n(on)}">${o.screen}</g></svg>`;
  else g += `<rect x="-4.5" y="-6.035" width="9" height="12.07" fill="#040706"/>` + (o.reflect ? o.reflect : "");
  g += `<path d="M-4.5,-6.035 L-0.5,-6.035 L-4.5,0.5 Z" fill="#ffffff" opacity="${n(0.05 + 0.03 * on)}"/><path d="M1.6,6.035 L4.5,1.2 L4.5,6.035 Z" fill="#ffffff" opacity="0.025"/></g>`;
  // controls: sound bars, talk button, power light, the grille
  const bars = [];
  for (let i = 0; i < 5; i++) {
    const bx = -4.4 + i * 0.66, hh = 0.5 + i * 0.22, a = clamp(lv - i), by = 8.05;
    bars.push([bx + 0.24, by - hh / 2]);
    g += `<rect x="${n(bx)}" y="${n(by - hh)}" width="0.48" height="${n(hh)}" rx="0.12" fill="${mix("#2a302c", mix(BARC[i], "#1a201c", 1 - dim), a)}" stroke="${INK}" stroke-width="0.06"/>`;
    if (a > 0.02) g += `<rect x="${n(bx - 0.35)}" y="${n(by - hh - 0.35)}" width="1.18" height="${n(hh + 0.7)}" rx="0.5" fill="${BARC[i]}" opacity="${n(0.35 * a * dim)}" filter="url(#lblur)" style="mix-blend-mode:screen"/>` + `<rect x="${n(bx + 0.08)}" y="${n(by - hh + 0.06)}" width="0.14" height="${n(hh * 0.5)}" rx="0.07" fill="#ffffff" opacity="${n(0.6 * a)}"/>`;
  }
  g += `<circle cx="0.9" cy="7.55" r="0.78" fill="${lit(plasticS)}" ${ik_(0.08)}/><circle cx="0.9" cy="7.5" r="0.62" fill="${lit(plastic)}"/><rect x="0.72" y="7.02" width="0.36" height="0.62" rx="0.18" fill="none" stroke="${lit(plasticS)}" stroke-width="0.09"/><path d="M0.6,7.5 Q0.9,8.0 1.2,7.5 M0.9,7.86 L0.9,8.04" fill="none" stroke="${lit(plasticS)}" stroke-width="0.09"/>`;
  g += `<circle cx="2.7" cy="7.55" r="0.5" fill="${lit(plasticS)}" ${ik_(0.06)}/><path d="M2.5,7.35 L2.5,7.75 L2.62,7.75 L2.86,7.92 L2.86,7.18 L2.62,7.35 Z" fill="${lit(plastic)}"/>`;
  const pl = [4.45, 7.5];
  g += `<circle cx="${pl[0]}" cy="${pl[1]}" r="0.26" fill="${mix("#1a2a1e", LIGHT.power, pw * (0.5 + 0.5 * dim))}" stroke="${INK}" stroke-width="0.05"/>` + (pw > 0.02 ? `<circle cx="${pl[0]}" cy="${pl[1]}" r="1.1" fill="${LIGHT.power}" opacity="${n(0.45 * pw * dim)}" filter="url(#lblur)" style="mix-blend-mode:screen"/><circle cx="${pl[0] - 0.08}" cy="${pl[1] - 0.08}" r="0.08" fill="#ffffff" opacity="${n(0.9 * pw)}"/>` : "");
  for (let row = 0; row < 3; row++) for (let j = 0; j < 15; j++) { const hx = -4.2 + j * 0.6 + (row % 2) * 0.3, hy = 8.95 + row * 0.42; if (hx > 4.3) continue; g += `<circle cx="${n(hx)}" cy="${n(hy)}" r="0.13" fill="${lit(mix(plasticS, "#000000", 0.4))}"/><circle cx="${n(hx + 0.04)}" cy="${n(hy + 0.05)}" r="0.07" fill="${lit(plasticL)}" opacity="0.4"/>`; }
  // the hand (my left): the palm and wrist come up from the bottom-left corner behind the device, the hoodie cuff
  // stops before the wrist; the thumb (two joints, a nail) lies on the left bezel; the index finger wraps the left
  // edge from behind; the fingertips of the other fingers show round the right edge.
  let hand = "", handB = "";
  if (o.hand !== 0) {
    const skin = mix(T_("#c48a5e", 0.2), "#000000", o.dim ? 0.25 : 0), skinS = mix(skin, "#3a1a10", 0.38), skinL = mix(skin, "#ffe0c8", 0.25), nail = mix(skin, "#ffe6dc", 0.45), hood = T_("#8a2e3a"), hoodS = mix(hood, "#000000", 0.35);
    handB += `<path d="M-6.4,5.6 Q-7.8,8.4 -7.9,10.6 L-8.4,16 L-1.8,16 L-1.6,11.6 Q-1.4,10.8 -2.2,10.2 L-4,8.4 Z" fill="${skin}" ${ik_(0.12)}/>` + ln(`M-7.4,11.2 Q-5.4,11.7 -3.2,11.3`, skinS, 0.12, `opacity="0.7"`);
    if (o.sleeve !== 0) handB += `<path d="M-8.9,11.7 Q-5.4,11.2 -1.3,11.9 L-0.9,17 L-9.6,17 Z" fill="${hood}" ${ik_(0.14)}/>` + ln(`M-8.8,12.5 Q-5.4,12.1 -1.2,12.7 M-8.9,13.3 Q-5.4,12.9 -1.1,13.5`, hoodS, 0.12, `opacity="0.7"`);
    // the index finger round the left edge (a knuckle, the pad, no nail: it comes from behind)
    hand += `<path d="${ribbon([[-7.2, 4.6], [-6.4, 3.1], [-5.3, 2.7]], [1.5, 1.35, 1.1])}" fill="${skin}" ${ik_(0.12)}/>` + ln(`M-6.9,3.5 q0.35,0.5 0.2,1.1`, skinS, 0.1);
    // v6f: a visible side rocker (volume) on the left edge; o.thumbPress 0..1 = the thumb rolls onto it and presses it in
    const tp = clamp(o.thumbPress || 0);
    hand += `<path d="M${n(-8.3 + 0.25 * tp)},5.0 L-7.2,5.0 L-7.2,8.6 L${n(-8.3 + 0.25 * tp)},8.6 Z" fill="${plasticS}" ${ik_(0.12)}/>` + ln(`M${n(-8.1 + 0.25 * tp)},6.8 L-7.4,6.8`, plasticL, 0.1);
    const thS = hand.length;
    // the thumb: proximal segment, a joint crease, the distal segment with its nail
    hand += `<path d="${ribbon([[-7.4, 11.2], [-6.9, 8.8], [-6.2, 6.6]], [1.9, 1.75, 1.55])}" fill="${skin}" ${ik_(0.13)}/>` + `<path d="${ribbon([[-6.25, 6.8], [-5.75, 5.2], [-5.2, 3.9]], [1.5, 1.38, 1.15])}" fill="${skin}" ${ik_(0.13)}/>` +
      ln(`M-6.95,6.9 Q-6.3,6.5 -5.55,6.9`, skinS, 0.12) + ln(`M-7.1,8.4 Q-6.9,7.9 -6.6,7.7`, skinS, 0.08, `opacity="0.6"`) +
      `<path d="M-5.95,4.9 Q-5.85,4.1 -5.3,3.95 Q-4.75,4.05 -4.75,4.75 Q-4.95,5.25 -5.45,5.25 Q-5.9,5.2 -5.95,4.9 Z" fill="${nail}" stroke="${skinS}" stroke-width="0.06"/>` + ln(`M-6.6,9.8 Q-6.3,8.4 -6.1,7.6`, skinL, 0.14, `opacity="0.55"`);
    hand = hand.slice(0, thS) + `<g transform="translate(${n(-0.5 * tp)},${n(-0.9 * tp)}) rotate(${n(-10 * tp)} -6.5 8)">` + hand.slice(thS) + `</g>`;
    // fingertips round the right edge (pads + a crease)
    [[-0.6, 0.9], [1.6, 1.0], [3.8, 0.95], [5.8, 0.85]].forEach(([fy, w], i) => { hand += `<path d="M5.4,${n(fy - w)} Q6.9,${n(fy - w * 1.05)} 7.0,${n(fy)} Q6.9,${n(fy + w * 1.05)} 5.4,${n(fy + w)} Z" fill="${i % 2 ? skin : mix(skin, skinS, 0.2)}" ${ik_(0.12)}/>` + ln(`M6.2,${n(fy - w * 0.55)} Q6.6,${n(fy)} 6.2,${n(fy + w * 0.55)}`, skinL, 0.12); });
  }
  // the screen lights the hand + the room in front of it (stepped)
  const scrLight = on > 0.02 ? lightBlobs(0, 0, [12, 8.5, 6.5], o.light ?? "#9affb0", [0.05, 0.06, 0.07].map((a) => a * on * sg * M.dark), 77, 1.2) : "";
  const T = `translate(${n(x)},${n(y)}) rotate(${n(r)}) scale(${n(k)})`;
  const svg = `<g transform="${T}">${scrLight}${handB}${g}${hand}</g>`;
  const S = (lx, ly) => { const a = r * Math.PI / 180; return { x: x + k * (lx * Math.cos(a) - ly * Math.sin(a)), y: y + k * (lx * Math.sin(a) + ly * Math.cos(a)) }; };
  return { svg, bars: bars.map(([bx, by]) => S(bx, by)), power: S(...pl), grille: S(0, 9.4), screen: S(0, 0), k };
}
// THE PARENT UNIT FROM BEHIND, three-quarter away (my face shots, L15 / L31): the back shell with its belt clip and
// battery door, the side edge (thickness) with the power light, the antenna; the screen faces me, so only its glow
// spills out past the front edge onto my face. My left hand: four fingers across the back (knuckles, nails), the thumb
// on the side edge (two joints), the hoodie cuff before the wrist. Screen space, origin = the middle, k px per cm.
// o { on 0..1 (screen glow), power 0..1, rot, turn (+1: the front faces up-left) }
export function unitBack(x, y, k, o = {}) {
  const on = clamp(o.on ?? 1), pw = clamp(o.power ?? 1), r = o.rot ?? 0, pl = T_("#cfcac0"), plS = mix(pl, "#000000", 0.38), plD = mix(pl, "#000000", 0.55);
  const skin = T_("#c48a5e", 0.2), skinS = mix(skin, "#3a1a10", 0.38), skinL = mix(skin, "#ffe0c8", 0.3), nail = mix(skin, "#ffe6dc", 0.45), hood = T_("#8a2e3a"), hoodS = mix(hood, "#000000", 0.35);
  let g = "";
  if (on > 0.02) g += lightBlobs(-9, -6, [26], "#7dffa0", [0.22 * on], 3, 1);
  // the side edge (the front is to the left, facing me), then the back shell
  g += `<path d="M-6.6,-8.6 L-4.6,-9.4 L-4.6,9.8 L-6.6,10.8 Z" fill="${plS}" ${ik_(0.14)}/>` + (on > 0.02 ? `<path d="M-6.6,-8.6 L-6.2,-8.7 L-6.2,10.6 L-6.6,10.8 Z" fill="#9dffb8" opacity="${n(0.8 * on)}"/>` : "");
  g += `<rect x="-4.6" y="-9.4" width="10.6" height="19.2" rx="1.8" fill="${pl}" ${ik_(0.16)}/>` + flat(`M3.6,-9.2 Q6,-9.2 6,-7 L6,8 Q6,9.8 3.8,9.8 L3,9.8 Q5.2,9.4 5.2,7.6 L5.2,-7 Q5.2,-8.8 3.6,-9.2 Z`, plS, `opacity="0.7"`);
  g += `<path d="M-3.2,-12.6 L-3.2,-9.4 L-1.2,-9.4 L-1.2,-12.6 Q-1.2,-13.4 -2.2,-13.4 Q-3.2,-13.4 -3.2,-12.6 Z" fill="${plS}" ${ik_(0.12)}/>`;
  g += `<rect x="-2.6" y="-6.6" width="6" height="7.6" rx="1.2" fill="${mix(pl, "#000000", 0.18)}" ${ik_(0.12)}/>` + ln(`M-2,-5.4 L2.8,-5.4`, plD, 0.15) + `<rect x="-3.4" y="2.6" width="7.6" height="5.4" rx="0.6" fill="none" stroke="${plS}" stroke-width="0.14"/>` + ell(0.4, 7.2, 0.5, 0.25, plD);
  for (let i = 0; i < 4; i++) g += ln(`M${n(-2.6 + i * 1.6)},8.9 l0.9,0`, plD, 0.18);
  // the power light on the side edge near the top
  g += `<circle cx="-5.6" cy="-6.4" r="0.32" fill="${mix("#1a2a1e", LIGHT.power, pw)}" stroke="${INK}" stroke-width="0.05"/>` + (pw > 0.02 ? `<circle cx="-5.6" cy="-6.4" r="1.2" fill="${LIGHT.power}" opacity="${n(0.5 * pw)}" filter="url(#lblur)" style="mix-blend-mode:screen"/>` : "");
  // the hand: wrist + cuff below, four fingers across the back, the thumb on the edge
  let h = `<path d="M-3.6,9 Q-4.6,12.4 -4.2,15.4 L3.6,16.2 Q4.6,12.6 4,9.4 Z" fill="${skin}" ${ik_(0.14)}/>` + `<path d="M-4.8,14.6 Q0,13.6 4.8,15.2 L5.6,21 L-5.6,21 Z" fill="${hood}" ${ik_(0.14)}/>` + ln(`M-4.6,15.8 Q0,14.8 4.8,16.4`, hoodS, 0.14);
  [[3.6, 1.3], [5.5, 1.35], [7.3, 1.25], [8.9, 1.05]].forEach(([fy, w], i) => {
    const x0 = 6.4, x1 = -1.4 - i * 0.4, mx = lerp(x0, x1, 0.45);
    h += `<path d="${ribbon([[x0, fy + 0.4], [mx, fy], [x1, fy - 0.1]], [w * 1.7, w * 1.6, w * 1.35])}" fill="${i % 2 ? skin : mix(skin, skinS, 0.15)}" ${ik_(0.13)}/>`;
    h += ln(`M${n(x0 - 0.4)},${n(fy - w * 0.7)} q-0.5,${n(w * 0.7)} 0,${n(w * 1.4)}`, skinS, 0.12) + ln(`M${n(mx + 0.3)},${n(fy - w * 0.7)} q-0.4,${n(w * 0.7)} 0,${n(w * 1.4)}`, skinS, 0.1);
    h += `<path d="M${n(x1 + 1.8)},${n(fy - w * 0.48)} L${n(x1 + 0.3)},${n(fy - w * 0.42)} Q${n(x1 - 0.2)},${n(fy - 0.1)} ${n(x1 + 0.3)},${n(fy + w * 0.3)} L${n(x1 + 1.8)},${n(fy + w * 0.36)} Z" fill="${nail}" stroke="${skinS}" stroke-width="0.06"/>` + ln(`M${n(x0)},${n(fy - w * 0.4)} L${n(mx)},${n(fy - w * 0.45)}`, skinL, 0.12, `opacity="0.6"`); });
  h += `<path d="${ribbon([[-4.4, 10.2], [-5.6, 7.4], [-5.9, 5]], [2, 1.8, 1.55])}" fill="${skin}" ${ik_(0.13)}/>` + `<path d="${ribbon([[-5.9, 5.2], [-6.1, 3.2], [-5.8, 1.6]], [1.55, 1.4, 1.15])}" fill="${skin}" ${ik_(0.13)}/>` + ln(`M-6.6,5.3 Q-5.9,4.9 -5.2,5.3`, skinS, 0.12) + `<path d="M-6.3,2.6 Q-6.3,1.5 -5.8,1.4 Q-5.2,1.5 -5.25,2.5 Z" fill="${nail}" stroke="${skinS}" stroke-width="0.06"/>`;
  if (on > 0.02) h += lightBlobs(-6, 4, [6], "#7dffa0", [0.18 * on], 4, 1.2);
  return `<g transform="translate(${n(x)},${n(y)}) rotate(${n(r)}) scale(${n(k)})">${g}${h}</g>`;
}
// the night-vision picture (NV_W x NV_H): the nursery from the camera high in the corner, grey-green IR, scanlines,
// seeded noise (changes 12 times a second), the IR falloff at the corners, the little camera icons (no numbers).
// o.state: "empty" | "prints" (wet footprints window -> crib) | "step" (u: she steps in from the window) |
//          "bend" (frame 0: bent over the crib, hair into it, a hand on the rail) | "tilt" (her head turns toward us)
export function nvScreen(t, o = {}) {
  const st = o.state ?? "bend", u = clamp(o.u ?? 1), id = "nv" + (UID++), fr = Math.floor(t * 12);
  const keep = {}; for (const k in M) keep[k] = M[k];
  mood("nv");
  // o.oldFeed 1 = the draft-1 feed framing (closer, Mateo 1x) if the hook must match draft 1 exactly
  // o.cam overrides the feed camera (v6: NURSERY.cam.hook = the tight hook feed, NURSERY.cam.corner = the plant / last-shot feed)
  const c = o.cam ?? (st === "close" ? { x: 0.2, y: 1.6, z: 3.0, h0: 520, f: 1100 } : st === "reach" ? NURSERY.cam.hook : o.oldFeed ? { x: 0.5, y: 2.2, z: 2.0, h0: 17, f: 1100 } : NURSERY.cam.monitor), K = NURSERY;
  // o.open / wet / blow / puddle / prints override the state's room (v3: on the "empty" screen the curtain stirs and the
  // first print appears at the window while I am not looking: { state: "empty", blow: 0.25, prints: 1 / 6 })
  const E = st === "empty", prints = o.prints ?? (E ? 0 : 1);
  const room = nursery(c, t, { open: o.open ?? (E ? 0.15 : 0.9), wet: o.wet ?? (E ? 0 : 0.8), blow: o.blow ?? (E ? 0 : 0.5), rain: 1, prints, puddle: o.puddle ?? (E ? 0 : 0.7), baby: 1, babyK: o.babyK ?? (st === "reach" ? 1.5 : o.oldFeed ? 1 : 1.45), nv: 1, heater: 0.25, rosary: o.rosary ?? 1, rosaryK: 1.5, lurk: o.lurk, lurkEdge: o.lurkEdge });
  let her = "";
  // step (Sol R1 #2): a full shoulder enters at the window side of the fixed feed and walks to the crib end
  if (st === "step") { const X = lerp(K.window.x0 + 0.05, -0.3, u); her = llorona(c, { X, Z: lerp(4.18, 3.98, u), dir: 1, pose: "walk", walk: X - K.window.x0 - 0.05, nv: 1, glow: 1, drip: 1 }, t).svg; }
  let arm = "", fx = "";
  if (st === "close") {
    // pushed in on her: head and shoulders fill the screen, the head turned toward the lens; the room soft behind
    const kc = 15 + 1.2 * u, cx = NV_W * 0.5, cy = NV_H * 0.38;
    her = lloronaClose(cx, cy, kc, { nv: 1, t, turn: lerp(4, 14, u), yaw: clamp(u / 0.8), gap: clamp((u - 0.4) / 0.35) });
    fx = `<g filter="url(#nvbloom)" opacity="0.6" style="mix-blend-mode:screen">${her}</g>`;
  }
  if (st === "hand") {
    // (Sol R1 #2) she stands at the crib end, the near hand comes down and PLANTS on the rail by the rosary (u 0..1)
    const Cr = K.crib, rp = P(c, K.rosaryX - 0.1, Cr.yR + 0.075, Cr.z0);
    const base = { ...K.her, pose: "step", u: 1, dir: 1, nv: 1, glow: 1, drip: 1, pool: 0.6, split: 1, oneArm: 1, handPose: "rail", handSize: 11 };
    const hl = llorona(c, base, t).local(rp.x, rp.y), H2 = llorona(c, { ...base, reach: u, handAt: [hl.x - 2, hl.y - 9 + 4 * (1 - u)] }, t);
    her = H2.svg; arm = H2.arm;
    fx = `<g filter="url(#nvbloom)" opacity="0.7" style="mix-blend-mode:screen">${her}${arm}</g>`;
  }
  if (st === "reach") {
    // v6 hook (frame 0): the tight feed on the crib; she is bent over it and her white arm comes OVER the rail (u 0..1:
    // the hand leaves the rail at 0, is over his chest at 1, never touching); drops from the ropes onto the blanket
    const H2 = lloronaCrib(c, t, { nv: 1, reach: u, grip: o.grip ?? 1, drip: o.drip ?? 1, babyK: 1.5 });
    her = H2.back; arm = `<g transform="translate(0,${n(-34 * (1 - u * 0.5))})">${H2.front}</g>`;   // v6f (Sol r2 #1): the elbow and wrist ride above the top rail
    fx = `<g filter="url(#nvbloom)" opacity="0.8" style="mix-blend-mode:screen">${her}${arm}</g>`;
  }
  if (st === "bend" || st === "tilt") {
    // she grips the near top rail (left of the rosary); her longest rope ends just above Mateo's face
    const Cr = K.crib, rp = P(c, K.rosaryX - 0.1, Cr.yR + 0.075, Cr.z0), bp = P(c, Cr.x0 + 0.62, Cr.yM + 0.03, (Cr.z0 + Cr.z1) / 2), face = { x: bp.x - 11 * bp.s / 100, y: bp.y - 9 * bp.s / 100 };
    const base = { ...K.her, pose: "bend", u: 1, tilt: st === "tilt" ? u : (o.tilt ?? 0), nv: 1, glow: 0, drip: 1, pool: 1, split: 1, handPose: "rail", handSize: 11 };
    const probe = llorona(c, base, t), hl = probe.local(rp.x, rp.y), ht = probe.local(face.x, face.y - 34);
    const gr = clamp(o.grip || 0), H2 = llorona(c, { ...base, oneArm: 1, reach: 1, handAt: [hl.x - 2, hl.y - 9 + 2.5 * gr], hairTo: ht.y, handSize: 11 + 0.8 * gr }, t);
    her = H2.svg; arm = H2.arm;
    // her bloom (soft, blurred) + a faint IR streak through her
    fx = `<g filter="url(#nvbloom)" opacity="0.8" style="mix-blend-mode:screen">${her}${arm}</g>` + `<rect x="${n(H2.head.x - 10)}" y="0" width="20" height="${NV_H}" fill="#e8fff0" opacity="0.05" filter="url(#lblur8)"/>`;
    // the drop from her longest rope onto the blanket next to his head (frame 0 onset)
    if (o.drop != null) { const tip = H2.hairTips.reduce((a2, q) => (q.f > a2.f ? q : a2)); fx += drop(tip.x, tip.y, face.y + 16, o.drop * 1.4, 4.6, "#ffffff"); }
  }
  let s = st === "close" ? `<g filter="url(#nvf)"><g filter="url(#lblur8)" opacity="0.7">${room.back}${room.front}</g>${her}</g>${fx}` : `<g filter="url(#nvf)">${room.back}${her}${room.front}${arm}</g>${fx}`;
  // IR falloff: bright centre, dark corners; scanlines; seeded noise; a faint roll bar
  s += `<rect width="${NV_W}" height="${NV_H}" fill="url(#${id}v)"/>`;
  s += `<defs><radialGradient id="${id}v" cx="${o.fc ?? 0.45}" cy="0.5" r="0.8"><stop offset="0.4" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.82"/></radialGradient>` +
    `<pattern id="${id}s" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="2" fill="#000" opacity="0.32"/></pattern>` +
    `<filter id="${id}n" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed="${fr % 97}"/><feColorMatrix type="matrix" values="0 0 0 0 0.6  0 0 0 0 1  0 0 0 0 0.65  0 0 0 ${n(1.6 * (o.noise ?? 1))} -0.75"/></filter></defs>`;
  s += `<rect width="${NV_W}" height="${NV_H}" fill="url(#${id}s)"/><rect width="${NV_W}" height="${NV_H}" filter="url(#${id}n)" opacity="${n(0.55 * (o.noise ?? 1))}" style="mix-blend-mode:screen"/>`;
  const ry = frac(t * 0.23) * (NV_H + 300) - 150;
  s += `<rect x="0" y="${n(ry)}" width="${NV_W}" height="90" fill="#bfffc8" opacity="0.05"/>`;
  // camera icons: a blinking dot, signal bars, a battery (shapes only)
  s += `<circle cx="70" cy="66" r="14" fill="#ff5a4a" opacity="${n(Math.floor(t * 1.5) % 2 ? 0.9 : 0.35)}"/>` + [0, 1, 2, 3].map((i) => `<rect x="${910 + i * 18}" y="${n(80 - 10 - i * 9)}" width="11" height="${10 + i * 9}" fill="#c8ffd0" opacity="0.75"/>`).join("") +
    `<rect x="980" y="${NV_H - 86}" width="54" height="26" rx="4" fill="none" stroke="#c8ffd0" stroke-width="3" opacity="0.7"/><rect x="1034" y="${NV_H - 78}" width="6" height="10" fill="#c8ffd0" opacity="0.7"/><rect x="985" y="${NV_H - 81}" width="34" height="16" fill="#c8ffd0" opacity="0.7"/>` +
    ln(`M40,40 l0,40 M40,40 l40,0 M${NV_W - 40},40 l0,40 M${NV_W - 40},40 l-40,0 M40,${NV_H - 40} l0,-40 M40,${NV_H - 40} l40,0 M${NV_W - 40},${NV_H - 40} l0,-40 M${NV_W - 40},${NV_H - 40} l-40,0`, "#c8ffd0", 4, `opacity="0.55"`);
  // v6: o.meter 0..5 = the on-screen sound meter (five small bars, bottom left of the picture, shapes only): the plant
  // and the last shot show it, the last shot drops it to zero while the picture stays live
  if (o.meter != null) { const mv = Math.max(0, Math.min(5, o.meter)); for (let i = 0; i < 5; i++) { const on = clamp(mv - i); s += `<rect x="${70 + i * 36}" y="${n(NV_H - 96 - i * 16)}" width="26" height="${24 + i * 16}" fill="#eaffea" stroke="#eaffea" stroke-width="2" fill-opacity="${n(0.05 + 0.95 * on)}" stroke-opacity="${n(0.35 + 0.65 * on)}"/>`; } }   // v6f: bigger and brighter, empty bars stay outlined so the drop to zero reads
  // feed 0..1 (Sol R1 #3): the picture dims to black (the unit's power light is the parentUnit's, it stays)
  if (o.feed != null && o.feed < 1) s += `<rect width="${NV_W}" height="${NV_H}" fill="#000" opacity="${n(1 - clamp(o.feed))}"/>`;
  for (const k in keep) M[k] = keep[k];
  return s;
}

// ---------------------------------------------------------------- shared set pieces
// the outside seen through a window at night/day/dawn (screen rect x0..x1, y0..y1): sky, the far city glow, a power pole,
// the back fence, the wash glinting wet; rain; o { rain 0..1, wash 0..1 (running water glint), t }
function outside(x0, y0, x1, y1, t, o = {}) {
  const w = x1 - x0, h = y1 - y0, R = (u, v) => `${n(x0 + u * w)},${n(y0 + v * h)}`, day = M.dark < 0.3;
  let s = `<rect x="${n(x0)}" y="${n(y0)}" width="${n(w)}" height="${n(h)}" fill="${M.sky[0]}"/>` + [0.3, 0.55, 0.72].map((v, i) => `<rect x="${n(x0)}" y="${n(y0 + v * h)}" width="${n(w)}" height="${n(h * (1 - v))}" fill="${M.sky[i + 1]}"/>`).join("");
  // far mountains + the city glow under the clouds
  s += flat(`M${R(0, 0.62)} L${R(0.15, 0.5)} L${R(0.3, 0.57)} L${R(0.48, 0.44)} L${R(0.7, 0.58)} L${R(0.86, 0.5)} L${R(1, 0.56)} L${R(1, 1)} L${R(0, 1)} Z`, mix(M.sky[1], "#000000", 0.35));
  if (!day) s += `<rect x="${n(x0)}" y="${n(y0 + 0.58 * h)}" width="${n(w)}" height="${n(0.08 * h)}" fill="#ff9a5a" opacity="${n(0.12 * M.dark)}"/>` + Array.from({ length: 9 }, (_, i) => ell(x0 + hash(i * 3.7) * w, y0 + (0.64 + 0.04 * hash(i)) * h, 1.5, 1.5, i % 3 ? "#ffd08a" : "#cfe0ff", `opacity="${n(0.7 * M.dark)}"`)).join("");
  // neighbour roofs + a power pole with wires
  s += flat(`M${R(0, 0.72)} L${R(0.12, 0.66)} L${R(0.3, 0.72)} L${R(0.55, 0.7)} L${R(0.62, 0.64)} L${R(0.8, 0.7)} L${R(1, 0.69)} L${R(1, 1)} L${R(0, 1)} Z`, mix(M.sky[0], "#000000", 0.3));
  s += ln(`M${R(0.78, 0.15)} L${R(0.78, 0.8)} M${R(0.7, 0.22)} L${R(0.86, 0.22)}`, mix(M.sky[0], "#000000", 0.5), Math.max(2, w * 0.012)) + ln(`M${R(0, 0.3)} Q${R(0.4, 0.38)} ${R(0.78, 0.22)} Q${R(0.9, 0.26)} ${R(1, 0.24)} M${R(0, 0.36)} Q${R(0.4, 0.44)} ${R(0.78, 0.26)}`, mix(M.sky[0], "#000000", 0.5), 1);
  // the wash: a pale concrete lip and a glint of water, the chain fence in front of it
  s += flat(`M${R(0, 0.8)} L${R(1, 0.78)} L${R(1, 0.86)} L${R(0, 0.88)} Z`, mix(M.sky[2], "#8a8a90", 0.4), `opacity="0.7"`);
  if ((o.wash ?? 0) > 0.02) s += ln(`M${R(0, 0.84)} L${R(1, 0.82)}`, day ? "#ffffff" : "#9ab8e8", Math.max(1.5, h * 0.012), `opacity="${n(0.6 * o.wash)}"`);
  s += flat(`M${R(0, 0.88)} L${R(1, 0.86)} L${R(1, 1)} L${R(0, 1)} Z`, mix(M.sky[0], "#000000", 0.45));
  let fence = "";
  for (let i = 0; i <= 14; i++) { const u = i / 14; fence += `M${R(u, 0.76)} L${R(u + 0.05, 0.9)} M${R(u + 0.05, 0.76)} L${R(u, 0.9)} `; }
  s += ln(fence, mix(M.sky[2], "#b8c0c8", 0.3), 0.6, `opacity="0.5"`) + ln(`M${R(0, 0.76)} L${R(1, 0.75)}`, mix(M.sky[2], "#b8c0c8", 0.3), 1.4, `opacity="0.7"`);
  s += rain(t, { n: 30, a: 0.55 * (o.rain ?? 0), x0, x1, y0, y1, speed: 900, slant: 0.12, w: 1 });
  return s;
}
// a single-hung window on a wall board b: frame, the lower sash slides up by open 0..1; the outside behind the glass
function windowOn(b, x0, x1, y0, y1, t, o = {}) {
  const id = "w" + (UID++), open = clamp(o.open || 0), mid = (y0 + y1) / 2, lift = open * (mid - y0 - 0.02), frame = S_("#f0ece4"), frameS = S_("#c8c4bc");
  const X0 = b.x(x0), X1 = b.x(x1), Y0 = b.y(y1), Y1 = b.y(y0);
  let s = `<clipPath id="${id}"><rect x="${n(X0)}" y="${n(Y0)}" width="${n(X1 - X0)}" height="${n(Y1 - Y0)}"/></clipPath><g clip-path="url(#${id})">${outside(X0, Y0, X1, Y1, t, o)}</g>`;
  if (o.nv) s += `<rect x="${n(X0)}" y="${n(Y0)}" width="${n(X1 - X0)}" height="${n(Y1 - Y0)}" fill="#1a1a1a" opacity="0.6"/>`;
  else if (open > 0.5) { const yo = b.y(y0 + lift + (mid - y0)); s += `<rect x="${n(X0)}" y="${n(yo)}" width="${n(X1 - X0)}" height="${n(Y1 - yo)}" fill="#020308" opacity="${n(0.75 * open)}"/>` + `<g clip-path="url(#${id})">${rain(t + 1.3, { n: 30, a: 0.8 * (o.rain ?? 0), x0: X0, x1: X1, y0: yo, y1: Y1, slant: -0.2, speed: 1800, w: 1.4, col: "#dfeaff" })}</g>`; }
  // the upper sash (fixed) and lower sash (rises); glass glare + rain drops on the panes
  const pane = (ya, yb2, front) => { const gx0 = x0 + 0.05, gx1 = x1 - 0.05; let p = flat(rect(b, gx0, ya + 0.05, gx1, yb2 - 0.05), "#9ab8e0", `opacity="${n(0.08 + 0.06 * (1 - M.dark))}"`) +
      flat(`M${b.pt(gx0, yb2 - 0.05)} L${b.pt(gx0 + 0.18, yb2 - 0.05)} L${b.pt(gx0, yb2 - 0.3)} Z`, "#ffffff", `opacity="0.08"`) + glassRain(b.x(gx0), b.y(yb2 - 0.05), b.x(gx1), b.y(ya + 0.05), t, front ? 11 : 23, o.rain ?? 0, b.k / 300);
    return p + shp(`${rect(b, x0 + 0.01, ya, x1 - 0.01, yb2)} ${rect(b, x0 + 0.05, ya + 0.05, x1 - 0.05, yb2 - 0.05)}`, frame, b.lw, `fill-rule="evenodd"`); };
  s += pane(mid - 0.02, y1, false);
  s += pane(y0 + lift, mid + lift, true) + ln(`M${b.pt((x0 + x1) / 2 - 0.06, mid + lift - 0.03)} L${b.pt((x0 + x1) / 2 + 0.06, mid + lift - 0.03)}`, frameS, Math.max(1.5, b.k * 0.012));
  // v6: the sash lock on the meeting rail (o.latch 0 open .. 1 locked: the crescent cam turns into its keeper)
  if (o.latch != null && open < 0.02) { const lx = (x0 + x1) / 2, ly = mid - 0.005, kk = b.k / 100, cx = b.x(lx), cy = b.y(ly), ang = lerp(-80, 0, clamp(o.latch)), brass = S_("#c8a050"), brassD = mix(brass, "#000000", 0.4);
    s += shp(`M${n(cx - 4.5 * kk)},${n(cy - 1.2 * kk)} L${n(cx + 1 * kk)},${n(cy - 1.2 * kk)} L${n(cx + 1 * kk)},${n(cy + 1.6 * kk)} L${n(cx - 4.5 * kk)},${n(cy + 1.6 * kk)} Z`, brass, Math.max(0.6, kk * 0.15)) +
      shp(`M${n(cx + 1.6 * kk)},${n(cy - 1 * kk)} L${n(cx + 5 * kk)},${n(cy - 1 * kk)} L${n(cx + 5 * kk)},${n(cy + 1.4 * kk)} L${n(cx + 1.6 * kk)},${n(cy + 1.4 * kk)} Z`, brass, Math.max(0.6, kk * 0.15)) +
      `<g transform="translate(${n(cx - 1.8 * kk)},${n(cy)}) rotate(${n(ang)})"><path d="M0,${n(-2.6 * kk)} A${n(2.6 * kk)},${n(2.6 * kk)} 0 0 1 ${n(2.6 * kk)},0 L${n(1.4 * kk)},0 A${n(1.4 * kk)},${n(1.4 * kk)} 0 0 0 0,${n(-1.4 * kk)} Z" fill="${brass}" stroke="${brassD}" stroke-width="${n(Math.max(0.6, kk * 0.12))}"/><path d="M0,0 L${n(-3.6 * kk)},${n(-0.8 * kk)} L${n(-3.6 * kk)},${n(0.8 * kk)} Z" fill="${brassD}"/></g>` +
      ell(cx - 1.8 * kk, cy, 0.6 * kk, 0.6 * kk, mix(brass, "#ffffff", 0.5)); }
  s += shp(`${rect(b, x0 - 0.05, y0 - 0.03, x1 + 0.05, y1 + 0.05)} ${rect(b, x0, y0, x1, y1)}`, frame, b.lw, `fill-rule="evenodd"`) + shp(rect(b, x0 - 0.1, y0 - 0.07, x1 + 0.1, y0 - 0.01), mix(frame, "#ffffff", 0.2), b.lw);
  return s;
}
// a curtain panel hanging from a rod (world, plane Z), X range xa..xb (gathered), top Y yt to hem yh. wet 0..1 (darker,
// heavy, clinging, dripping), blow 0..1 (billows into the room toward dirX, hem lifts), col
function curtain(c, xa, xb, yt, yh, Z, t, o = {}) {
  // v4 (Sol R1 #25): the fabric is PINNED at the rod and bends: every column is a curve whose offset grows with the
  // square of the drop (v = 0 rod .. 1 hem), the hem lifts and ripples, the far edge leads, folds follow the columns
  const wet = clamp(o.wet || 0), bl = clamp(o.blow || 0), dirX = o.dirX ?? 1, seed = o.seed ?? 1, col0 = S_(o.col ?? "#efe6d6"), col = mix(col0, S_("#7a8aa0"), wet * 0.55), colS = mix(col, "#000000", 0.28 + wet * 0.15);
  const N = 7, V = 6, heavy = 1 - 0.45 * wet;
  const g = (u, v) => {  // world point of the cloth at column u (0..1 across), drop v (0 rod .. 1 hem)
    const ph = t * 2.3 + seed + u * 1.7 - v * 1.2, wave = bl * heavy * (0.62 + 0.38 * Math.sin(ph)), bend = v * v, X0 = lerp(xa, xb, u);
    const sw = wave * (0.18 + 0.75 * u) * dirX * bend, zIn = -wave * 0.75 * (0.25 + u) * bend, lift = wave * 0.42 * (0.3 + u) * v * v * v;
    const ripple = bl * 0.025 * Math.sin(t * 5.1 + u * 9 + seed) * bend;
    return P(c, X0 + sw + jit(seed + u * 13 + v, 0.006) * v, lerp(yt, yh, v) + lift + ripple - wet * 0.02 * v, Z + zIn); };
  const col_ = (u) => Array.from({ length: V + 1 }, (_, j) => g(u, j / V));
  const left = col_(0), right = col_(1), hem = Array.from({ length: N + 1 }, (_, i) => g(i / N, 1));
  const top = Array.from({ length: N + 1 }, (_, i) => g(i / N, 0));
  const sm = (a) => a.map((p) => [p.x, p.y]);
  // outline: rod (straight, pinned) -> right edge down -> scalloped hem -> left edge up
  let d = `M${pt(top[0])} L${pt(top[N])} ` + spline(sm(right), false).replace(/^M[^C]*/, "") + " ";
  hem.slice(0, N).reverse().forEach((q, i) => { const m2 = hem[N - i]; d += `Q${n((q.x + m2.x) / 2)},${n(Math.max(q.y, m2.y) + 5 + 3 * bl)} ${pt(q)} `; });
  d += spline(sm(left.slice().reverse()), false).replace(/^M[^C]*/, "") + " Z";
  let s = shp(d, col, LW(top[0].s));
  // folds: shade bands that follow the bent columns from the rod to the hem; wet folds cling and are darker
  for (let i = 0; i < N; i++) { if (i % 2) continue; const a = col_(i / N), b2 = col_((i + 1) / N);
    s += flat(spline([...sm(a), ...sm(b2).reverse()], true), colS, `opacity="${n(0.5 + wet * 0.3)}"`); }
  // a tiny star print (nursery), riding the cloth
  for (let i = 0; i < 16; i++) { const q = g(hash(seed + i * 1.1), 0.05 + 0.9 * hash(seed + i * 2.3)); s += ell(q.x, q.y, 2, 2, mix(S_("#8ab0d8"), col, wet * 0.6), `opacity="0.7"`); }
  // the rod rings pin it
  for (let i = 0; i <= N; i++) s += ell(top[i].x, top[i].y, 2.4, 2.4, S_("#c8b89a"), `stroke="${INK}" stroke-width="0.6"`);
  if (wet > 0.05) { const up = Array.from({ length: N + 1 }, (_, i) => g(i / N, 0.86));
    s += flat(`M${pt(hem[0])} ` + hem.slice(1).map((p) => `L${pt(p)}`).join(" ") + " " + up.slice().reverse().map((p) => `L${pt(p)}`).join(" ") + " Z", "#1a2638", `opacity="${n(0.35 * wet)}"`);
    // drops off the hem on one clock, staggered
    for (let i = 0; i < 6; i++) { const q = hem[1 + (i % (N - 1))], fall = frac(t * 1.3 + i / 6); s += drop(q.x + jit(i, 3), q.y + 2, q.y + 60 + 40 * hash(i), fall * 1.2, 1.3); } }
  return s;
}

// ---------------------------------------------------------------- THE NURSERY
// Back wall at NURSERY.z. Window back-left over the wash; the white crib against the back wall, its left end toward
// the window; Grandma's rosary on the front rail by Mateo's head; a dresser with the moon nightlight and a Guadalupe
// candle; a little heater by the window; the rocking chair with an embroidered Otomi blanket; the baby camera high on
// the right wall. She stands at NURSERY.her (the left end of the crib, facing +X) and bends over him.
export const PRINTS_MID = [-0.75, 2.75];   // v6: the wet track bows out into the open floor (quadratic control point)
export const LURK = { X: -1.39, Z: 4.37, tilt: 0.25 };   // v6: her spot for the rewatch plant: standing just behind the left curtain's inner edge (a narrow sliver of hair + shoulder shows)
export const NURSERY = { z: 4.4, x0: -2.1, x1: 2.1, top: 2.55, window: { x0: -1.4, x1: -0.45, y0: 0.86, y1: 2.02 },
  crib: { x0: 0.0, x1: 1.3, z0: 3.66, z1: 4.32, yR: 0.98, yM: 0.46 }, rosaryX: 0.34, her: { X: -0.1, Z: 3.98 }, herHand: [40, -97],
  cam: { wide: { x: 0.02, y: 1.3, z: 1.0, h0: 780, f: 1000 }, hand: { x: 0.25, y: 1.36, z: 3.0, h0: 380, f: 1100 }, crib: { x: 0.55, y: 1.55, z: 2.85, h0: -250 }, monitor: { x: 0.0, y: 2.1, z: 1.6, h0: -20, f: 1000 }, hook: { x: 0.55, y: 1.7, z: 2.65, h0: 260, f: 1000 }, corner: { x: -0.45, y: 2.1, z: 1.6, h0: -20, f: 1000 },
    window: { x: -0.9, y: 1.25, z: 2.2, h0: 960 }, door: { x: 0.4, y: 1.5, z: -0.6, h0: 980 }, bedside: { x: 0.35, y: 1.0, z: 1.9, h0: 1000 } } };
function railBar(c, X, Z, y0, y1, w, col) { if (!vis(c, Z)) return ""; const a = P(c, X, y0, Z), b2 = P(c, X, y1, Z), ww = Math.max(1.2, w * a.s); return ln(`M${pt(a)} L${pt(b2)}`, INK, ww + 1.4) + ln(`M${pt(a)} L${pt(b2)}`, col, ww) + ln(`M${n(a.x - ww * 0.2)},${n(a.y)} L${n(b2.x - ww * 0.2)},${n(b2.y)}`, "#ffffff", ww * 0.3, `opacity="0.35"`); }
// a crib side between world points A [X, Z] and B [X, Z]: top rail (a box), bottom rail, bars
function cribSide(c, A, B, yb, yt, nb, col, colS, endTop = 0) {
  if (!vis(c, Math.min(A[1], B[1]))) return "";
  const lwv = LW(P(c, A[0], yt, A[1]).s);
  let s = "";
  for (let i = 1; i < nb; i++) { const u = i / nb; s += railBar(c, lerp(A[0], B[0], u), lerp(A[1], B[1], u), yb + 0.05, yt + (endTop ? endTop * Math.sin(u * Math.PI) : 0), 0.024, col); }
  s += shp(quad(c, [A[0], yb, A[1]], [B[0], yb, B[1]], [B[0], yb + 0.06, B[1]], [A[0], yb + 0.06, A[1]]), colS, lwv);
  if (endTop) { const pts = Array.from({ length: 9 }, (_, i) => { const u = i / 8; return P(c, lerp(A[0], B[0], u), yt + endTop * Math.sin(u * Math.PI), lerp(A[1], B[1], u)); }); const pts2 = pts.map((p, i) => { const u = i / 8; return P(c, lerp(A[0], B[0], u), yt + endTop * Math.sin(u * Math.PI) + 0.07, lerp(A[1], B[1], u)); });
    s += shp("M" + pts.map(pt).join(" L") + " L" + pts2.reverse().map(pt).join(" L") + " Z", col, lwv); }
  else s += shp(quad(c, [A[0], yt, A[1]], [B[0], yt, B[1]], [B[0], yt + 0.06, B[1]], [A[0], yt + 0.06, A[1]]), col, lwv) + flat(quad(c, [A[0], yt + 0.06, A[1]], [B[0], yt + 0.06, B[1]], [B[0], yt + 0.06, B[1] + 0.04], [A[0], yt + 0.06, A[1] + 0.04]), mix(col, "#ffffff", 0.3));
  return s;
}
export function nursery(c, t = 0, o = {}) {
  let kidHead = null;
  const K = NURSERY, Cr = K.crib, Wn = K.window, b = board(c, 0, 0, K.z), nv = !!o.nv, dawn = clamp(o.dawn || 0), kidRoom = !!o.kid;
  let pre = "";
  const wall = S_(kidRoom ? "#8aa6c8" : "#c8d8c0"), wallS = mix(wall, "#000000", 0.25), floorC = S_("#b88a5a"), white = S_("#f4f2ec"), whiteS = mix(white, "#5a6a8a", 0.3);
  let s = `<rect width="${W}" height="${H}" fill="${mix(wall, "#000000", 0.5)}"/>`;
  // ceiling, side walls, floor, back wall
  s += flat(quad(c, [K.x0, K.top, c.z + 0.3], [K.x1, K.top, c.z + 0.3], [K.x1, K.top, K.z], [K.x0, K.top, K.z]), mix(S_("#e8e4dc"), "#000000", 0.15));
  s += flat(sideQ(c, K.x0, c.z + 0.3, K.z, 0, K.top), mix(wall, "#000000", 0.12)) + flat(sideQ(c, K.x1, c.z + 0.3, K.z, 0, K.top), mix(wall, "#000000", 0.18));
  s += flat(floorQ(c, K.x0, K.x1, c.z + 0.3, K.z), floorC);
  for (let i = 0; i < 26; i++) { const X = K.x0 + i * 0.16; s += ln(`M${pt(P(c, X, 0, c.z + 0.35))} L${pt(P(c, X, 0, K.z))}`, mix(floorC, "#3a2010", 0.35), 1, `opacity="0.55"`); }
  for (let j = 0; j < 30; j++) { const Z = 1.0 + j * 0.31 + hash(j) * 0.2, X0 = K.x0 + hash(j * 3) * 3.6; if (Z > K.z || Z < c.z + 0.5) continue; s += ln(`M${pt(P(c, X0, 0, Z))} L${pt(P(c, X0 + 0.16, 0, Z))}`, mix(floorC, "#3a2010", 0.4), 1, `opacity="0.5"`); }
  s += flat(rect(b, K.x0, 0, K.x1, K.top), wall);
  // painted wall: soft clouds and gold stars over the crib; a moon decal (kid room: planets)
  for (let i = 0; i < 5; i++) { const q = [b.x(lerp(-0.2, 1.8, hash(i * 2.2))), b.y(1.7 + 0.6 * hash(i * 3.1))], r = b.k * (0.12 + 0.08 * hash(i)); s += flat(ring(q[0], q[1], r, 40 + i, 0.06, 14, 0.45), mix(wall, "#ffffff", nv ? 0.1 : 0.35)); }
  for (let i = 0; i < 14; i++) { const q = [b.x(lerp(-0.3, 2.0, hash(i * 5.7))), b.y(1.25 + 1.2 * hash(i * 1.9))], r = b.k * 0.03; s += flat(Array.from({ length: 10 }, (_, m) => { const a = -Math.PI / 2 + m * Math.PI / 5, rr = m % 2 ? r * 0.45 : r; return `${m ? "L" : "M"}${n(q[0] + Math.cos(a) * rr)},${n(q[1] + Math.sin(a) * rr)}`; }).join(" ") + " Z", S_("#e8c25a"), `opacity="0.85"`); }
  { const q = [b.x(0.65), b.y(2.15)], r = b.k * 0.16; s += flat(`M${n(q[0] - r)},${n(q[1])} A${n(r)},${n(r)} 0 1 0 ${n(q[0] + r * 0.2)},${n(q[1] - r * 0.98)} A${n(r * 0.8)},${n(r * 0.8)} 0 1 1 ${n(q[0] - r)},${n(q[1])} Z`, S_("#f2d27a")); }
  s += flat(rect(b, K.x0, 0, K.x1, 0.1), white) + ln(`M${b.pt(K.x0, 0.1)} L${b.pt(K.x1, 0.1)}`, whiteS, 1.2);
  // the window (+ the outside) and the curtain rod
  s += windowOn(b, Wn.x0, Wn.x1, Wn.y0, Wn.y1, t, { open: o.open, rain: o.rain ?? 0, wash: o.rain ? 0.8 : 0.2, nv, latch: o.latch });
  s += ln(`M${b.pt(Wn.x0 - 0.35, Wn.y1 + 0.14)} L${b.pt(Wn.x1 + 0.35, Wn.y1 + 0.14)}`, S_("#8a6a4a"), Math.max(2, b.k * 0.022)) + [Wn.x0 - 0.36, Wn.x1 + 0.36].map((x) => ell(b.x(x), b.y(Wn.y1 + 0.14), b.k * 0.025, b.k * 0.025, S_("#6a4a2a"))).join("");
  // rain blowing in through the open window
  const op = clamp(o.open || 0), rn = o.rain ?? 0;
  if (op > 0.2 && rn > 0.1) { const wx0 = b.x(Wn.x0 + 0.05), wx1 = b.x(Wn.x1 - 0.05), wy = b.y(Wn.y0 + 0.05); s += rain(t + 3, { n: 26, a: 0.5 * rn * op, x0: wx0 - 30, x1: wx1 + 40, y0: wy - 200 * op, y1: P(c, 0, 0, 3.6).y, slant: -0.25, speed: 1400, w: 1.2 }); }
  // curtains: left panel gathered by the left wall side, right panel; blowing in when the window is open in the storm
  const wt = clamp(o.wet || 0), blw = clamp(o.blow || 0) * clamp(o.open || 0) * 1.0;
  // v6 rewatch plant: o.lurk 0..1 = her, standing between the glass and the left curtain (LURK): the curtain hides most
  // of her, a narrow sliver of wet hair, shoulder and sleeve shows past its inner edge; o.lurkEdge 0..1 brightens the
  // sleeve edge (the last shot: readable on first view). Same spot, same pose every time.
  if ((o.lurk ?? 0) > 0.005) { const lk = llorona(c, { X: LURK.X, Z: LURK.Z, dir: 1, pose: "stand", tilt: LURK.tilt, nv: nv ? 1 : 0, glow: 0.5 + 0.5 * (o.lurkEdge || 0), drip: 0.6, shadow: false }, t);
    s += `<g opacity="${n(clamp(o.lurk))}">${lk.svg}</g>`;
    if ((o.lurkEdge ?? 0) > 0.01) { const a = lk.shoulder, h2 = lk.hand; s += ln(`M${n(a.x + 6 * lk.k)},${n(a.y)} L${n(h2.x + 4 * lk.k)},${n(h2.y)}`, nv ? "#ffffff" : "#e6f1ff", Math.max(2, 2.2 * lk.k), `opacity="${n(0.8 * o.lurkEdge * clamp(o.lurk))}" filter="url(#lblur)"`); } }
  s += curtain(c, Wn.x0 - 0.34, Wn.x0 + 0.06, Wn.y1 + 0.13, 0.12, K.z - 0.06, t, { wet: wt, blow: blw * 0.6, dirX: 1, seed: 3 }) + curtain(c, Wn.x1 - 0.06, Wn.x1 + 0.34, Wn.y1 + 0.13, 0.12, K.z - 0.06, t, { wet: wt, blow: blw, dirX: 1, seed: 8 });
  // the heater by the window (orange grille), it glows white in IR
  { const hb = board(c, Wn.x0 - 0.3, 0, K.z - 0.25), hh = o.heater ?? 1;
    s += shadow(hb.p, 0.25) + shp(rect(hb, -0.16, 0.02, 0.16, 0.46), S_("#e8e4dc"), hb.lw) + shp(rect(hb, -0.12, 0.08, 0.12, 0.38), mix(S_("#3a2a24"), nv ? "#ffffff" : "#ff7a2a", 0.85 * hh), hb.lw * 0.8);
    for (let i = 1; i < 7; i++) s += ln(`M${hb.pt(-0.12, 0.08 + i * 0.043)} L${hb.pt(0.12, 0.08 + i * 0.043)}`, mix("#5a2a1a", nv ? "#ffffff" : "#ffd08a", hh * 0.7), Math.max(1, hb.k * 0.006));
    s += ell(hb.x(0.1), hb.y(0.42), hb.k * 0.012, hb.k * 0.012, "#ff4a3a", `opacity="${n(hh)}"`);
    if (hh > 0.02) s += nv ? glow(hb.x(0), hb.y(0.24), hb.k * 0.6, "ghostg", 0.6 * hh) : lightBlobs(hb.x(0), hb.y(0.2), [hb.k * 0.9, hb.k * 0.55, hb.k * 0.3], LIGHT.heater, [0.06, 0.08, 0.1].map((a) => a * hh * M.dark), 13, 0.8); }
  // the dresser: the moon nightlight, a Guadalupe candle (veladora), lotion, a framed photo
  { const X0 = 1.45, X1 = 2.06, Z0 = K.z - 0.48, Hd = 0.92;
    s += shp(quad(c, [X0, Hd, Z0], [X1, Hd, Z0], [X1, Hd, K.z], [X0, Hd, K.z]), mix(white, "#ffffff", 0.1), LW(P(c, X0, Hd, Z0).s)) + shp(quad(c, [X0, 0.05, Z0], [X1, 0.05, Z0], [X1, Hd, Z0], [X0, Hd, Z0]), white, LW(P(c, X0, Hd, Z0).s));
    if (c.x < X0) s += shp(sideQ(c, X0, Z0, K.z, 0.05, Hd), whiteS, 1);
    const fb = board(c, 0, 0, Z0);
    for (let i = 0; i < 3; i++) { const y0 = 0.12 + i * 0.27; s += shp(rect(fb, X0 + 0.04, y0, X1 - 0.04, y0 + 0.23), mix(white, "#d8d4cc", 0.4), fb.lw * 0.8) + ell(fb.x((X0 + X1) / 2), fb.y(y0 + 0.13), fb.k * 0.025, fb.k * 0.018, S_("#c8a060")); }
    const nl = board(c, 1.62, Hd, K.z - 0.2), nlOn = o.nightlight ?? 1;
    s += shp(`M${nl.pt(-0.09, 0.06)} A${n(nl.k * 0.1)},${n(nl.k * 0.1)} 0 1 1 ${nl.pt(0.06, 0.2)} A${n(nl.k * 0.075)},${n(nl.k * 0.075)} 0 1 0 ${nl.pt(-0.09, 0.06)} Z`, mix(S_("#f2d27a"), "#ffe8a8", nv ? 0 : 0.9 * nlOn), nl.lw) + shp(rect(nl, -0.08, 0, 0.08, 0.03), S_("#8a6a4a"), nl.lw);
    if (!nv && nlOn > 0.02) s += lightBlobs(nl.x(0), nl.y(0.12), [nl.k * 0.9, nl.k * 0.5, nl.k * 0.25], LIGHT.lamp, [0.06, 0.08, 0.12].map((a) => a * nlOn * M.dark), 21);
    const vc = board(c, 1.88, Hd, K.z - 0.22);
    s += shp(rect(vc, -0.035, 0, 0.035, 0.18), S_("#e8e0d0"), vc.lw) + flat(rect(vc, -0.03, 0.03, 0.03, 0.15), S_("#2a7a72")) + flat(`M${vc.pt(0, 0.14)} L${vc.pt(-0.018, 0.05)} L${vc.pt(0.018, 0.05)} Z`, S_("#d87066"));
    if (!nv) s += `<path d="M${vc.pt(0, 0.2)} q${n(-vc.k * 0.012)},${n(-vc.k * 0.02)} 0,${n(-vc.k * 0.045)} q${n(vc.k * 0.012)},${n(vc.k * 0.025)} 0,${n(vc.k * 0.045)} Z" fill="#ffd27a"/>` + glow(vc.x(0), vc.y(0.21), vc.k * 0.2, "goldg", 0.6 * M.dark);
    const lo = board(c, 1.75, Hd, K.z - 0.3); s += shp(rect(lo, -0.025, 0, 0.025, 0.12), S_("#f0f0f8"), lo.lw) + shp(rect(lo, -0.012, 0.12, 0.012, 0.15), S_("#6ab0d8"), lo.lw);
    s += picture(board(c, 0, 0, K.z), 1.55, 1.25, 1.95, 1.75, kidRoom ? "kids" : "abuela", 5); }
  // floor things: braided rug, stacking rings, a stuffed lamb, blocks
  { const rg = P(c, 0.35, 0.003, 2.9), rr = 0.85 * rg.s; for (let i = 0; i < 6; i++) s += ell(rg.x, rg.y, rr * (1 - i * 0.15), rr * 0.2 * (1 - i * 0.15) * (rg.y > 0 ? Math.min(1.6, 900 / Math.max(300, rg.y)) : 1), S_(["#c86a4a", "#e8c070", "#6a9ab8", "#d8a0a0", "#8ab08a", "#e8d8b8"][i]), i ? "" : ik_(1)); }
  if (!kidRoom) { const tb = board(c, -0.75, 0, 3.0, 0.01); pre += shadow(tb.p, 0.12) + [["#c82a3a", 0.05], ["#f2a23a", 0.042], ["#f2d24a", 0.034], ["#3a9a6a", 0.026]].map(([col, r], i) => shp(`M${tb.pt(-r * 100, i * 3)} Q${tb.pt(-r * 100, i * 3 + 4)} ${tb.pt(0, i * 3 + 4)} Q${tb.pt(r * 100, i * 3 + 4)} ${tb.pt(r * 100, i * 3)} Z`, S_(col), tb.lw)).join("") + shp(rect(tb, -0.8, 12, 0.8, 16), S_("#e8d8b8"), tb.lw);
    const lb = board(c, 1.05, 0, 2.75, 0.01); s += shadow(lb.p, 0.16) + shp(ring(lb.x(0), lb.y(9), lb.k * 9, 61, 0.12, 14, 0.7), S_("#f4f0e8"), lb.lw) + shp(ring(lb.x(9), lb.y(15), lb.k * 5, 62, 0.08, 12), S_("#f4f0e8"), lb.lw) + ell(lb.x(11.5), lb.y(15.5), lb.k * 1.6, lb.k * 1, S_("#2a2a2a")) + ell(lb.x(7), lb.y(14.6), lb.k * 0.6, lb.k * 0.6, S_("#1a1a1a")) + ell(lb.x(6), lb.y(18), lb.k * 2.2, lb.k * 1.2, S_("#e8c0b8"));
    [[-0.3, 2.62, "#c82a3a"], [-0.18, 2.58, "#2a6ac8"], [-0.24, 2.68, "#f2c23a"]].forEach(([X, Z, col], i) => { const kb = board(c, X, 0, Z, 0.01); pre += shp(rect(kb, -4, 0, 4, 8), S_(col), kb.lw) + flat(rect(kb, -4, 8, 4, 9.5), mix(S_(col), "#ffffff", 0.3)) + ell(kb.x(0), kb.y(4), kb.k * 1.8, kb.k * 1.8, mix(S_(col), "#ffffff", 0.45)); }); }
  // the rocking chair (front left) with the embroidered blanket
  { const rb = board(c, -1.55, 0, 2.6), k2 = rb.k / 100;
    pre += shadow(rb.p, 0.4) + ln(`M${rb.pt(-0.32, 0.02)} Q${rb.pt(0, -0.06)} ${rb.pt(0.32, 0.02)}`, S_("#7a5030"), Math.max(2, 3.2 * k2));
    pre += [-0.22, 0.2].map((x) => ln(`M${rb.pt(x, 0.0)} L${rb.pt(x, 0.42)}`, S_("#7a5030"), Math.max(2, 3 * k2))).join("") + ln(`M${rb.pt(0.2, 0.42)} L${rb.pt(0.24, 1.05)} M${rb.pt(-0.22, 0.42)} L${rb.pt(-0.2, 1.05)}`, S_("#6a4428"), Math.max(2, 3 * k2));
    pre += shp(rect(rb, -0.26, 0.4, 0.26, 0.46), S_("#8a5a36"), rb.lw) + shp(rect(rb, -0.22, 0.6, 0.24, 1.02), S_("#7a5030"), rb.lw) + [0, 1, 2, 3].map((i) => ln(`M${rb.pt(-0.12 + i * 0.1, 0.64)} L${rb.pt(-0.12 + i * 0.1, 0.98)}`, S_("#5a3a20"), Math.max(1, 1.5 * k2))).join("");
    // the Otomi blanket: white cloth, a deer, birds and flowers stitched in bright colours
    const q0 = [rb.x(-0.24), rb.y(0.98)], q1 = [rb.x(0.26), rb.y(0.96)], q2 = [rb.x(0.3), rb.y(0.3)], q3 = [rb.x(-0.27), rb.y(0.34)];
    pre += shp(`M${n(q0[0])},${n(q0[1])} L${n(q1[0])},${n(q1[1])} L${n(q2[0])},${n(q2[1])} Q${n((q2[0] + q3[0]) / 2)},${n(q2[1] + 10 * k2)} ${n(q3[0])},${n(q3[1])} Z`, S_("#f2ede4"), rb.lw);
    const oc = ["#e83a5a", "#2a8ad8", "#f2a23a", "#2aa86a", "#8a4ac8"];
    for (let i = 0; i < 7; i++) { const u = 0.15 + 0.7 * hash(i * 3.3), v = 0.12 + 0.75 * hash(i * 1.7 + 2), x = lerp(lerp(q0[0], q1[0], u), lerp(q3[0], q2[0], u), v), y = lerp(lerp(q0[1], q1[1], u), lerp(q3[1], q2[1], u), v), r = 4.5 * k2;
      if (i % 3 === 0) pre += flat(`M${n(x - r)},${n(y)} q${n(r * 0.5)},${n(-r * 0.8)} ${n(r * 1.4)},${n(-r * 0.3)} l${n(r * 0.5)},${n(-r * 0.9)} l${n(r * 0.1)},${n(r * 1.0)} q${n(-r * 0.3)},${n(r * 0.9)} ${n(-r * 1.4)},${n(r * 0.6)} Z`, S_(oc[i % 5]));
      else pre += Array.from({ length: 6 }, (_, m) => { const a = m / 6 * Math.PI * 2; return ell(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.35, r * 0.35, S_(oc[(i + m) % 5])); }).join("") + ell(x, y, r * 0.3, r * 0.3, S_("#f2d24a")); } }
  // the baby camera on its shelf (high on the right wall), its IR ring
  { const cb = board(c, K.x1 - 0.05, 2.05, 1.2); if (vis(c, 1.2)) s += shp(sideQ(c, K.x1, 0.95, 1.45, 1.98, 2.0), white, 1) + shp(rect(cb, -0.09, 0.0, 0.03, 0.1), white, cb.lw) + ell(cb.x(-0.04), cb.y(0.05), cb.k * 0.03, cb.k * 0.03, "#141820") + ell(cb.x(-0.04), cb.y(0.05), cb.k * 0.045, cb.k * 0.045, "none", `stroke="${nv ? "#ffffff" : "#5a1a1a"}" stroke-width="${n(cb.k * 0.008)}" stroke-dasharray="${n(cb.k * 0.01)} ${n(cb.k * 0.01)}"`) + ell(cb.x(0.0), cb.y(0.09), cb.k * 0.008, cb.k * 0.008, LIGHT.power); }
  // puddle under the window + the wet footprints from the window to the crib
  const pu = clamp(o.puddle || 0);
  if (pu > 0.02) { const pp = P(c, (Wn.x0 + Wn.x1) / 2, 0.003, K.z - 0.2), rx = 0.5 * pp.s * pu, ry = 0.1 * pp.s * pu * Math.min(1.6, (pp.y - c.h0) / 400 + 0.4);
    s += flat(ring(pp.x, pp.y, rx * 1.3, 91, 0.12, 18, ry / rx), "#0c1422", `opacity="0.75"`) + flat(ring(pp.x - rx * 0.2, pp.y - ry * 0.2, rx * 0.6, 92, 0.15, 14, (ry / rx) * 0.5), nv ? "#ffffff" : "#7a9ad0", `opacity="0.35"`) +
      ln(`M${n(pp.x - rx * 0.7)},${n(pp.y - ry * 0.1)} Q${n(pp.x)},${n(pp.y - ry * 0.4)} ${n(pp.x + rx * 0.6)},${n(pp.y + ry * 0.1)}`, "#dfeaff", 2.2, `opacity="0.6"`) + [0, 1, 2].map((i) => { const v = frac(t * 0.8 + i / 3); return ell(pp.x + jit(i * 5, rx * 0.5), pp.y + jit(i * 7, ry * 0.4), rx * 0.15 * (0.3 + v), ry * 0.15 * (0.3 + v), "none", `stroke="#cfe2f4" stroke-width="1.2" opacity="${n(0.6 * (1 - v))}"`); }).join(""); }
  const prn = clamp(o.prints || 0);
  if (prn > 0.01 && !kidRoom) {
    // v6 (Sol: prints in the open floor): the track bows out from the window into the open floor toward us, then to the
    // crib end (quadratic through PRINTS_MID); the newest print can still be filling (o.printFill)
    const A0 = [Wn.x0 + 0.45, K.z - 0.18], B0 = [K.her.X, K.her.Z], C0 = o.printPath === "straight" ? [(A0[0] + B0[0]) / 2, (A0[1] + B0[1]) / 2] : PRINTS_MID, N = 6, newest = Math.min(N - 1, Math.ceil(prn * N - 1e-6) - 1);
    const Q = (u) => [(1 - u) * (1 - u) * A0[0] + 2 * u * (1 - u) * C0[0] + u * u * B0[0], (1 - u) * (1 - u) * A0[1] + 2 * u * (1 - u) * C0[1] + u * u * B0[1]];
    for (let i = 0; i < N; i++) { const u = (i + 0.5) / N, p0 = Q(u), p1 = Q(u + 0.02), hd = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]), off = i % 2 ? 0.07 : -0.07, a = clamp(prn * N - i);
      s += footprint(c, p0[0] - Math.sin(hd) * off, p0[1] + Math.cos(hd) * off, { heading: hd * 180 / Math.PI, side: i % 2 ? -1 : 1, a, col: nv ? "#000000" : "#121a26", op: nv ? 0.95 : 0.6, rim: nv ? "#d8ffe0" : null, fill: i === newest ? o.printFill : 0, t }); } }
  // the crib: back side + far end + mattress + Mateo, then (front) the near end + the front rail + the rosary + the handprint
  let back = "", front = "";
  if (!kidRoom) {
    const cribBack = cribSide(c, [Cr.x0, Cr.z1], [Cr.x1, Cr.z1], 0.2, Cr.yR, 16, white, whiteS);
    back += [[Cr.x0, Cr.z1], [Cr.x1, Cr.z1]].map(([X, Z]) => railBar(c, X, Z, 0, Cr.yR + 0.12, 0.05, white)).join("") + cribBack;
    const mT = Cr.yM, mq = [[Cr.x0 + 0.03, mT, Cr.z0 + 0.03], [Cr.x1 - 0.03, mT, Cr.z0 + 0.03], [Cr.x1 - 0.03, mT, Cr.z1 - 0.03], [Cr.x0 + 0.03, mT, Cr.z1 - 0.03]];
    back += shp(quad(c, [Cr.x0 + 0.03, mT - 0.12, Cr.z0 + 0.03], [Cr.x1 - 0.03, mT - 0.12, Cr.z0 + 0.03], [Cr.x1 - 0.03, mT, Cr.z0 + 0.03], [Cr.x0 + 0.03, mT, Cr.z0 + 0.03]), mix(white, S_("#a8c8e8"), 0.4), 1) + shp(quad(c, ...mq), mix(white, S_("#cfe0f0"), 0.35), 1);
    for (let i = 0; i < 18; i++) { const q = P(c, lerp(Cr.x0 + 0.08, Cr.x1 - 0.08, hash(i * 2.1)), mT + 0.002, lerp(Cr.z0 + 0.08, Cr.z1 - 0.08, hash(i * 3.9))); back += ell(q.x, q.y, 1.6, 1.1, S_("#e8c25a"), `opacity="0.8"`); }
    // Mateo: head by the rosary end, under his blanket
    if (o.baby !== 0) { const bp = P(c, Cr.x0 + 0.62, mT + 0.03, (Cr.z0 + Cr.z1) / 2), k2 = bp.s / 100 * (o.babyK ?? 1); back += baby(bp.x, bp.y, k2, { pose: "crib", t, nv, breath: o.breath ?? 1, wet: o.blanketWet }); }
    // the mobile over the crib: felt moon, stars and clouds turning slowly
    { const top = P(c, Cr.x1 - 0.05, Cr.yR + 0.75, Cr.z1 - 0.05), hub = P(c, (Cr.x0 + Cr.x1) / 2 + 0.2, Cr.yR + 0.7, (Cr.z0 + Cr.z1) / 2), k2 = hub.s / 100;
      back += ln(`M${pt(P(c, Cr.x1 - 0.05, Cr.yR, Cr.z1 - 0.05))} L${pt(top)} Q${n((top.x + hub.x) / 2)},${n(top.y - 12 * k2)} ${pt(hub)}`, white, Math.max(1.5, 1.6 * k2));
      for (let i = 0; i < 5; i++) { const a = t * 0.4 + i * 1.2566, X = (Cr.x0 + Cr.x1) / 2 + 0.2 + Math.cos(a) * 0.22, Z = (Cr.z0 + Cr.z1) / 2 + Math.sin(a) * 0.15, L2 = 0.18 + 0.08 * (i % 2), q = P(c, X, Cr.yR + 0.7 - L2, Z), kk = q.s / 100;
        back += ln(`M${pt(hub)} L${pt(P(c, X, Cr.yR + 0.7, Z))} L${pt(q)}`, S_("#d8d4cc"), 0.6);
        const col = S_(["#f2d27a", "#a8c8e8", "#f2d27a", "#f4f0e8", "#e8a8b8"][i]);
        back += i % 2 ? shp(ring(q.x, q.y + 3 * kk, 5 * kk, 70 + i, 0.15, 10, 0.6), col, 0.6) : shp(Array.from({ length: 10 }, (_, m) => { const a2 = -Math.PI / 2 + m * Math.PI / 5, rr = (m % 2 ? 2.2 : 5) * kk; return `${m ? "L" : "M"}${n(q.x + Math.cos(a2) * rr)},${n(q.y + 5 * kk + Math.sin(a2) * rr)}`; }).join(" ") + " Z", col, 0.6); } }
    const nearEnd = (X) => cribSide(c, [X, Cr.z0], [X, Cr.z1], 0.2, Cr.yR, 6, white, whiteS, 0.1) + railBar(c, X, Cr.z0, 0, Cr.yR + 0.12, 0.05, white);
    (c.x > Cr.x0 ? (front += nearEnd(Cr.x0), 0) : (back += nearEnd(Cr.x0), 0));
    (c.x < Cr.x1 ? (front += nearEnd(Cr.x1), 0) : (back += nearEnd(Cr.x1), 0));
    front += cribSide(c, [Cr.x0, Cr.z0], [Cr.x1, Cr.z0], 0.2, Cr.yR, 16, white, whiteS);
    if (o.rosary !== 0) { const rp = P(c, K.rosaryX, Cr.yR + 0.06, Cr.z0 - 0.012); const rf = clamp(o.rosaryFlare || 0); front += rosary(rp.x, rp.y, rp.s / 100 * (o.rosaryK ?? 1), { sway: Math.sin(t * 0.9) * 2 + (o.rosaryKick ?? 0), flare: rf, wet: rf > 0 ? 0.6 : 0, col: nv ? "#2a1a10" : o.rosaryWarm ? "#c98a3c" : undefined, glint: nv ? 0.9 : 0, medal: o.rosaryWarm ? 1 : 0 }); }
    const hd = clamp(o.hand || 0);
    if (hd > 0.01 || o.herHand) { const rk = o.rosaryK ?? 1, reach = 0.25 * 0.95, xb = K.rosaryX - 0.034 * rk - 0.015, a = P(c, xb - reach, Cr.yR + 0.03, Cr.z0 - 0.01), e = P(c, xb, Cr.yR + 0.03, Cr.z0 - 0.01), ang = Math.atan2(e.y - a.y, e.x - a.x) * 180 / Math.PI;
      if (hd > 0.01) front += handprint(a.x, a.y, Math.hypot(e.x - a.x, e.y - a.y) / 25, { a: hd, rot: ang, sq: o.printSq ?? 0.55, t, nv, drop: o.printDrop ?? 1, rake: o.printRake });
      if (o.herHand) { const hb = P(c, xb - reach - (o.herHand.back ?? 0.06), Cr.yR + 0.06 + (o.herHand.lift ?? 0), Cr.z0 - 0.02); front += herHand(hb.x, hb.y, Math.hypot(e.x - a.x, e.y - a.y) / 25, { rot: ang, t, sq: o.printSq ?? 0.55, peel: o.herHand.peel ?? 0 }); } }
  } else {
    // the kid's bed (memory): a wooden bed (headboard with a rounded top, footboard, legs), a white sheet, the patchwork
    // quilt in squares, a big pillow; little me under the quilt up to the nose. Everything is in back: whoever sits on
    // the edge is drawn in front of it.
    const X0 = -0.3, X1 = 1.7, Z0 = 3.4, Z1 = 4.35, yT = 0.5, wood = S_("#9a6a3a"), woodS = mix(wood, "#000000", 0.3);
    back += shp(quad(c, [X1, 0, Z1], [X1, 1.05, Z1], [X1, 1.05, Z0], [X1, 0, Z0]), wood, 1);
    { const hb = [P(c, X1, 0.6, Z0), P(c, X1, 1.0, Z0), P(c, X1, 1.12, (Z0 + Z1) / 2), P(c, X1, 1.0, Z1), P(c, X1, 0.6, Z1)]; back += shp(`M${pt(hb[0])} L${pt(hb[1])} Q${pt(hb[2])} ${pt(hb[3])} L${pt(hb[4])} Z`, mix(wood, "#ffffff", 0.08), 1) + ln(`M${pt(P(c, X1, 0.95, Z0 + 0.1))} Q${pt(P(c, X1, 1.04, (Z0 + Z1) / 2))} ${pt(P(c, X1, 0.95, Z1 - 0.1))}`, woodS, 1.2); }
    [[X0, Z0], [X1, Z0]].forEach(([X, Z]) => { back += railBar(c, X, Z, 0, X === X1 ? 1.08 : 0.72, 0.05, wood); });
    back += shp(quad(c, [X0, 0.2, Z0], [X1, 0.2, Z0], [X1, 0.36, Z0], [X0, 0.36, Z0]), woodS, 1);
    back += shp(quad(c, [X0, yT, Z0], [X1, yT, Z0], [X1, yT, Z1], [X0, yT, Z1]), S_("#ece8e0"), 1) + shp(quad(c, [X0, 0.36, Z0], [X1, 0.36, Z0], [X1, yT, Z0], [X0, yT, Z0]), S_("#f4f0e8"), 1);
    back += shp(quad(c, [X0, 0, Z0], [X0, 0.72, Z0], [X0, 0.72, Z1], [X0, 0, Z1]), mix(wood, "#000000", 0.12), 1) + shp(quad(c, [X0 - 0.02, 0.7, Z0 - 0.02], [X0 - 0.02, 0.76, Z0 - 0.02], [X0 - 0.02, 0.76, Z1], [X0 - 0.02, 0.7, Z1]), mix(wood, "#ffffff", 0.1), 1);
    const pl = P(c, X1 - 0.28, yT + 0.1, (Z0 + Z1) / 2); back += shp(ring(pl.x, pl.y, pl.s * 0.32, 81, 0.05, 14, 0.42), S_("#f4f2ec"), 1) + ln(`M${n(pl.x - pl.s * 0.2)},${n(pl.y + pl.s * 0.02)} Q${n(pl.x)},${n(pl.y + pl.s * 0.08)} ${n(pl.x + pl.s * 0.22)},${n(pl.y)}`, S_("#c8c0b4"), 1);
    const lk = pl.s / 50, lx = pl.x - pl.s * 0.1, ly = pl.y - pl.s * 0.05;
    back += littleMe(lx, ly, lk, { look: o.look ?? -0.6, worry: o.worry ?? 0.4, t, blink: o.blink || 0 });
    kidHead = { x: lx, y: ly - 6 * lk, k: lk };   // the crown of little me's head (screen): Mom's palm anchors here
    const qd = [[X0 + 0.02, yT + 0.14, Z0 - 0.03], [X1 - 0.3, yT + 0.2, Z0 - 0.03], [X1 - 0.3, yT + 0.1, Z1], [X0 + 0.02, yT + 0.05, Z1]];
    back += shp(wq(c, qd, 33, 0.01, 0.3), S_("#c86a4a"), 1);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { const u = i / 6, v = j / 3; const A = [lerp(qd[0][0], qd[1][0], u), lerp(qd[0][1], qd[1][1], u), lerp(qd[0][2], qd[3][2], v)]; if ((i + j) % 2) back += flat(quad(c, A, [A[0] + 0.3, A[1], A[2]], [A[0] + 0.3, A[1] - 0.03, A[2] + 0.31], [A[0], A[1] - 0.03, A[2] + 0.31]), S_(["#e8c070", "#6a9ab8", "#8ab08a"][(i + j) % 3]), `opacity="0.85"`); }
    back += shp(quad(c, [X0, yT + 0.14, Z0 - 0.03], [X1 - 0.3, yT + 0.2, Z0 - 0.03], [X1 - 0.3, 0.3, Z0 - 0.04], [X0, 0.28, Z0 - 0.04]), S_("#b85a3a"), 1);
    // the quilt's folded top edge pulled up to his nose
    { const e0 = [lx - 14 * lk, ly - 1 * lk], e1 = [lx + 13 * lk, ly - 1.6 * lk]; back += shp(`M${n(e0[0])},${n(e0[1])} Q${n(lx)},${n(ly - 3.4 * lk)} ${n(e1[0])},${n(e1[1])} L${n(e1[0] + 4 * lk)},${n(ly + 16 * lk)} L${n(e0[0] - 6 * lk)},${n(ly + 16 * lk)} Z`, S_("#c86a4a"), 1) + ln(`M${n(e0[0])},${n(e0[1] + 2.4 * lk)} Q${n(lx)},${n(ly - 1 * lk)} ${n(e1[0])},${n(e1[1] + 2.4 * lk)}`, S_("#f4ece0"), Math.max(2, 1.6 * lk)) + [[-8, 6], [2, 8], [9, 5]].map(([dx, dy], i) => flat(`M${n(lx + dx * lk)},${n(ly + dy * lk)} l${n(5 * lk)},${n(-0.3 * lk)} l0,${n(4 * lk)} l${n(-5 * lk)},${n(0.3 * lk)} Z`, S_(["#e8c070", "#6a9ab8", "#8ab08a"][i]), `opacity="0.85"`)).join(""); }
  }
  // light: the cold window spill on the floor, the warm hallway wedge (door open behind us), dawn grey
  if (!nv) {
    const wp = P(c, (Wn.x0 + Wn.x1) / 2 + 0.2, 0.002, K.z - 0.7); s += lightBlobs(wp.x, wp.y, [wp.s * 0.9, wp.s * 0.55], dawn > 0.3 ? "#c8d0e0" : LIGHT.window, [0.07, 0.08].map((a) => a * (M.dark * 0.7 + dawn)), 31, 0.25);
    // v6 (Sol): o.hallKey 0..1 = ONE warm key from the hall: a narrow sliver across the crib (rail, bead loop, his
    // face); o.rim 0..1 = a cold rim from the window: the window-side edges of the crib and the curtain hem go cold-bright
    const hk = clamp(o.hallKey || 0), rm = clamp(o.rim || 0);
    if (hk > 0.01) { const q = [P(c, -0.1, 0.0, 3.3), P(c, 0.25, 0.0, 3.3), P(c, 1.0, Cr.yR + 0.5, Cr.z1), P(c, 0.55, Cr.yR + 0.5, Cr.z1)];
      front += `<path d="M${pt(q[0])} L${pt(q[1])} L${pt(q[2])} L${pt(q[3])} Z" fill="${LIGHT.lamp}" opacity="${n(0.12 * hk)}" style="mix-blend-mode:screen" filter="url(#lblur8)"/>`; }
    if (rm > 0.01) { const w0 = P(c, Wn.x1 + 0.05, Wn.y0, K.z), w1 = P(c, Wn.x1 + 0.05, Wn.y1, K.z), ce = [P(c, Cr.x0, Cr.yR + 0.12, Cr.z0), P(c, Cr.x0, 0, Cr.z0)];
      s += ln(`M${pt(w0)} L${pt(w1)}`, "#bcd6ff", Math.max(2, w0.s * 0.012), `opacity="${n(0.6 * rm)}" filter="url(#lblur)"`);
      front += ln(`M${pt(ce[0])} L${pt(ce[1])}`, "#bcd6ff", Math.max(1.5, ce[0].s * 0.008), `opacity="${n(0.55 * rm)}"`) + lightBlobs(w0.x, (w0.y + w1.y) / 2, [w0.s * 0.9, w0.s * 0.5], "#8ab0e8", [0.05 * rm, 0.06 * rm], 41, 0.7); }
    const hl = clamp(o.hallLight || 0);
    if (hl > 0.02) front += flat(`M${pt(P(c, -0.75, 0.003, c.z + 0.35))} L${pt(P(c, 0.25, 0.003, c.z + 0.35))} L${pt(P(c, 1.4, 0.003, 3.5))} L${pt(P(c, -0.6, 0.003, 3.5))} Z`, LIGHT.lamp, `opacity="${n(0.24 * hl)}" style="mix-blend-mode:screen"`) + flat(`M${pt(P(c, -0.75, 0.003, c.z + 0.35))} L${pt(P(c, 0.25, 0.003, c.z + 0.35))} L${pt(P(c, 0.9, 0.003, 2.6))} L${pt(P(c, -0.6, 0.003, 2.6))} Z`, LIGHT.lamp, `opacity="${n(0.12 * hl)}" style="mix-blend-mode:screen"`);
  }
  return { back: s + back, front: front + pre, kidHead };
}

// ---------------------------------------------------------------- THE CAST: one rig, real proportions
// Every body is computed facing +x (d = 1) and mirrored for d = -1. Near side = -x (toward the camera in the 3/4 view).
// st.walk / st.run = metres travelled: the stance foot moves back exactly as fast as the body moves on, so feet stay
// planted. Heel rises at push-off, the toe lifts at heel strike, arms swing against the legs, the body bobs.
const DIM = {
  me: { hip: 93, thigh: 44, shin: 43, ank: 8, sh: 147, shW: 21, hipW: 9, armU: 30, armF: 27, neck: 151, head: 164, stride: 142 },
  mom: { hip: 84, thigh: 39, shin: 38.3, ank: 7, sh: 134, shW: 18, hipW: 10, armU: 27, armF: 24, neck: 139, head: 151, stride: 120 },
  llo: { hip: 107, thigh: 51, shin: 50, ank: 8, sh: 162, shW: 17, hipW: 8, armU: 35, armF: 34, neck: 168, head: 181, stride: 96, hang: 1.2, shN: 5.5 },
  boy: { hip: 52, thigh: 24, shin: 23, ank: 5, sh: 84, shW: 12, hipW: 6, armU: 17, armF: 15, neck: 87, head: 98, stride: 70 },
  maria: { hip: 82, thigh: 39, shin: 38, ank: 7, sh: 132, shW: 17, hipW: 10, armU: 26, armF: 24, neck: 137, head: 149, stride: 110 },
};
export const STRIDE = Object.fromEntries(Object.entries(DIM).map(([k, v]) => [k, v.stride / 100]));
function rig(st, D) {
  const run = st.run != null, mv = run || st.walk != null, away = !!st.away;
  const S = D.stride * (run ? 1.55 : 1) * (st.strideK ?? 1), beta = run ? 0.38 : 0.62, ph = mv ? (run ? st.run : st.walk) * 100 / S : 0, fs = clamp(st.floorSit || 0), sit = Math.max(clamp(st.sit || 0), fs);
  const bob = mv ? (run ? 3 - Math.abs(Math.sin(ph * 2 * Math.PI)) * 7 : Math.cos(ph * 4 * Math.PI) * 1.5) : 0;
  const uo = bob + (fs > 0.5 ? D.hip - 16 : sit * (D.hip - 50)) + (st.crouch || 0) * 20, hipY = -D.hip + uo;
  const legs = [0, 1].map((g) => {
    const side = g ? 1 : -1, hp = [side * D.hipW * 0.5, hipY];
    let ank, knee, rotF = 0, lift = 0, fx = 0;
    if (fs > 0.5) { knee = [hp[0] + 22 + side * 3, hipY - 36 + side * 2]; ank = [knee[0] + 20, -D.ank]; return { hp, knee, ank, rotF: 0, lift: 0, fx: 0, side }; }
    if (sit > 0.5) { knee = [hp[0] + 32 + side * 1.5, hipY - 3]; ank = [knee[0] + 4, -D.ank]; return { hp, knee, ank, rotF: 0, lift: 0, fx: 0, side }; }
    if (mv) {
      const phi = frac(ph + g * 0.5);
      if (phi < beta) { fx = S * (beta / 2 - phi); const pu = phi / beta; rotF = pu > 0.72 ? (pu - 0.72) / 0.28 * 24 : 0; }
      else { const u = (phi - beta) / (1 - beta); fx = lerp(-beta * S / 2, beta * S / 2, u * u * (3 - 2 * u)); lift = Math.sin(Math.PI * u) * (run ? 26 : 10); rotF = lerp(24, -16, u); }
    } else fx = side * -1.5 + (st.stepF ?? 0) * (g ? 1 : -1);
    if (away) {
      // back view (v4, Sol R1 #23): the planted foot stays on the floor and sits lower the nearer it is to us (fx < 0),
      // the knees bend (stance flex with the hip dip, the swing heel kicks up behind), feet stay under the hips
      const lf = lift * 1.7, flex = mv ? (run ? 7 : 3) : 0, ay = mv && lift === 0 ? -D.ank - fx * (run ? 0.32 : 0.22) : -D.ank - lf * 0.55;
      ank = [hp[0] + side * 0.6, Math.min(-D.ank + 6, ay)];
      const kneeY = lerp(hipY, ank[1], D.thigh / (D.thigh + D.shin)) - lf * 0.18 + (lift === 0 ? flex * 0.4 : 0);
      knee = [hp[0] + side * (1.4 + flex * 0.25 + lf * 0.05), kneeY];
      return { hp, knee, ank, rotF: 0, lift: lf, fx: 0, side };
    }
    ank = [hp[0] + fx, -D.ank - lift - (rotF > 0 && lift === 0 ? Math.sin(rotF * Math.PI / 180) * 12 : 0)];
    knee = ik(hp, ank, D.thigh, D.shin, -1);
    return { hp, knee, ank, rotF, lift, fx, side };
  });
  // seen from behind a forward lean does not tilt the body sideways: only a small shoulder counter-swing
  const lean = away ? (mv ? Math.sin(ph * 2 * Math.PI) * (run ? 3 : 1.5) : 0) : (st.lean || 0) + (run ? 9 : mv ? 2 : 0), H = [0, hipY];
  const U = (p) => rot([p[0], p[1] + uo], H, lean);           // unrotated upper body point -> final
  const Ui = (p) => { const q = rot(p, H, -lean); return [q[0], q[1] - uo]; };   // final -> unrotated
  const arms = [0, 1].map((g) => {
    const side = g ? 1 : -1, sh = [g ? D.shW * 0.42 : -(D.shN ?? D.shW * 0.5), -D.sh], other = legs[1 - g];
    let hand;
    const tgt = (st.hands || {})[g ? "far" : "near"];
    if (tgt) hand = Ui(tgt);
    else if (run) { const sw = -legs[g].fx / (S * 0.19); hand = [sh[0] + 9 + sw * 10, sh[1] + D.armU * 0.95 - Math.max(0, sw) * 8]; }
    else if (sit > 0.5) hand = [sh[0] + 24, -D.sh + D.armU + 14];
    else { const sw = mv ? other.fx * 0.32 : 0; hand = [sh[0] + sw + side * 1.5 + 1, sh[1] + D.armU + D.armF - (D.hang ?? 4) - Math.abs(sw) * 0.15]; }
    const el = ik(sh, hand, D.armU, D.armF, st.elbow?.[g] ?? 1);
    return { sh, el, hand, side };
  });
  return { legs, arms, H, hipY, bob: uo, lean, U, Ui, mv, run, ph, sit, away };
}
// a hand: wrist w [x, y], pointing ang (rad), size cm (palm length), pose "relax" | "open" | "point" | "grip" | "long"
function handShape(w, ang, sz, col, colS, pose = "relax", lw = 0.6) {
  const a = ang * 180 / Math.PI;
  let g = `<g transform="translate(${n(w[0])},${n(w[1])}) rotate(${n(a - 90)}) scale(${n(sz / 8)})">`;
  if (pose === "long" || pose === "rail") {
    // her hands: thin and living, long fingers (1.5x), knuckles, nails dark at the bed; "rail" = palm on a rail top,
    // the fingers spread and draped down over its front edge
    const rl = pose === "rail", F = rl ? [[-3.2, 13.4, -0.26], [-1.1, 15.2, -0.09], [1.1, 14.8, 0.08], [3.1, 12.4, 0.24]] : [[-2.6, 13.6, -0.1], [-0.8, 15.4, 0], [1.0, 15, 0.04], [2.6, 12.6, 0.1]];
    g += `<path d="M-3.6,0 Q-4.4,4.6 -3.6,8.2 Q0,9 3.6,8.2 Q4.4,4.6 3.4,0 Z" fill="${col}" ${ik_(lw)}/>` + ln(`M-2.2,1.6 L-2.6,7.4 M0,1.4 L-0.4,7.6 M2,1.6 L1.8,7.4`, colS, 0.28, `opacity="0.5"`);
    F.forEach(([fx, L, sp], i) => { const k1 = [fx + sp * L * 0.42, 7.6 + L * 0.42 * (rl ? 0.8 : 1)], tip = [fx + sp * L, 7.6 + L * (rl ? 0.86 : 1)], curl = rl ? [tip[0] + sp * 1.2, tip[1] + 1.6] : tip;
      g += `<path d="${ribbon([[fx, 7.4], k1, [lerp(k1[0], tip[0], 0.55), lerp(k1[1], tip[1], 0.55)], curl], [2.0, 1.55, 1.3, 0.95])}" fill="${col}" ${ik_(lw * 0.8)}/>` +
        ln(`M${n(k1[0] - 0.7)},${n(k1[1] - 0.2)} q0.7,0.5 1.4,0`, colS, 0.3) + ell(curl[0], curl[1] - 0.7, 0.55, 0.85, "#3a3a44", `opacity="0.85"`); });
    g += `<path d="${ribbon([[-3.2, 2], [-5.8, 5.6], [-6.8, 10.2]], [2.2, 1.7, 1.2])}" fill="${col}" ${ik_(lw * 0.8)}/>` + ell(-6.8, 10, 0.5, 0.7, "#3a3a44", `opacity="0.8"`);
    return g + `</g>`;
  }
  if (pose === "point") return g + `<path d="M-3.4,0 Q-4.2,5 -3,8.6 Q0,10.4 3,8.6 Q4,5 3.2,0 Z" fill="${col}" ${ik_(lw)}/><path d="M-1.2,8 L-1.4,17 Q-0.2,18.2 1,17 L1.2,8 Z" fill="${col}" ${ik_(lw)}/><path d="M-3.4,2.4 Q-6,4 -5.6,6.4 Q-4.4,7.4 -3,6" fill="${col}" ${ik_(lw * 0.8)}/>` + ln(`M1.6,8.6 q1,1.4 0,2.2 M-2.6,8.4 q0.6,1.2 0,2`, colS, 0.5) + `</g>`;
  if (pose === "open") return g + `<path d="M-3.6,0 Q-4.4,5 -3.6,8 L3.6,8 Q4.4,5 3.6,0 Z" fill="${col}" ${ik_(lw)}/>` + [-2.7, -0.9, 0.9, 2.7].map((fx, i) => `<path d="M${n(fx - 0.9)},7.6 L${n(fx * 1.25 - 0.8)},${n(13.6 - Math.abs(fx) * 0.6)} Q${n(fx * 1.25)},${n(14.6 - Math.abs(fx) * 0.6)} ${n(fx * 1.25 + 0.8)},${n(13.6 - Math.abs(fx) * 0.6)} L${n(fx + 0.9)},7.6 Z" fill="${col}" ${ik_(lw * 0.8)}/>`).join("") + `<path d="M-3.4,1.6 Q-7,3.6 -7.2,7 Q-6,7.8 -4.6,6.4 Q-3.6,4.6 -3,4" fill="${col}" ${ik_(lw * 0.8)}/></g>`;
  if (pose === "grip") return g + `<path d="M-3.6,0 Q-4.4,5 -3.8,8 Q0,11.6 3.8,8 Q4.4,5 3.6,0 Z" fill="${col}" ${ik_(lw)}/>` + ln(`M-2.6,8.6 Q-3.2,6.6 -1.6,6 M0,9.4 Q-0.6,7.2 0.8,6.6 M2.4,8.8 Q2,6.8 3,6.4`, colS, 0.55) + `<path d="M-3.2,1.8 Q-6,3.6 -5.2,6.2 Q-3.6,6.8 -2.4,5.4" fill="${col}" ${ik_(lw * 0.8)}/></g>`;
  return g + `<path d="M-3.4,0 Q-4.2,5 -3.4,8.4 Q-1,11.4 2,10.8 Q4.2,9 3.6,4.6 L3.2,0 Z" fill="${col}" ${ik_(lw)}/><path d="M-3.2,2.2 Q-6,4 -5.4,6.8 Q-4,7.6 -2.8,6.2" fill="${col}" ${ik_(lw * 0.8)}/>` + ln(`M-1.2,7.6 L-1.4,10.2 M0.8,7.8 L0.8,10.4 M2.4,7.4 L2.6,9.4`, colS, 0.5) + `</g>`;
}
// an eye that can look up/down too (eyeroll), built like legend.mjs eye()
function eye2(x, y, w, h, lx, ly, open, dir, iris = "#2a1810") {
  h *= Math.max(0.08, open); const id = `ll${UID++}`;
  const shape = `M${n(x - w * dir)},${n(y + h * 0.1)} Q${n(x - w * 0.25 * dir)},${n(y - h * 1.05)} ${n(x + w * dir)},${n(y - h * 0.25)} Q${n(x + w * 0.2 * dir)},${n(y + h * 0.75)} ${n(x - w * dir)},${n(y + h * 0.1)} Z`;
  if (open < 0.25) return ln(`M${n(x - w * dir)},${n(y)} Q${n(x)},${n(y + 1)} ${n(x + w * dir)},${n(y - 0.3)}`, INK, 0.9);
  const ix = x + lx * w * 0.45, iy = y - h * 0.15 + ly * h * 0.45, ir = Math.min(w * 0.44, 2.7);
  return `<clipPath id="${id}"><path d="${shape}"/></clipPath><path d="${shape}" fill="#f3ede6"/><g clip-path="url(#${id})"><circle cx="${n(ix)}" cy="${n(iy)}" r="${n(ir)}" fill="${iris}"/><circle cx="${n(ix)}" cy="${n(iy)}" r="${n(ir * 0.45)}" fill="#0b0710"/><circle cx="${n(ix + ir * 0.35)}" cy="${n(iy - ir * 0.35)}" r="${n(ir * 0.3)}" fill="#fff"/></g>` +
    ln(`M${n(x - w * dir)},${n(y + h * 0.1)} Q${n(x - w * 0.25 * dir)},${n(y - h * 1.05)} ${n(x + w * dir)},${n(y - h * 0.25)} l${n(0.9 * dir)},-0.7`, INK, 1.2);
}
// pants / skin leg as a ribbon hip -> knee -> ankle
const legRib = (L, w) => ribbon([L.hp, md(L.hp, L.knee, 0.5), L.knee, md(L.knee, L.ank, 0.35, 0.6), md(L.knee, L.ank, 0.8), L.ank], w);
// a sleeve that stops before the wrist + the bare wrist + the hand
function armDraw(A, C, o = {}) {
  const sl = o.sleeve ?? 0.84, cuff = md(A.el, A.hand, sl), ang = Math.atan2(A.hand[1] - A.el[1], A.hand[0] - A.el[0]);
  const wU = o.wU ?? 11, wF = o.wF ?? 9;
  let s = `<path d="${ribbon([A.sh, md(A.sh, A.el, 0.5), A.el, md(A.el, cuff, 0.5), cuff], [wU, wU * 0.95, wF * 1.05, wF, wF * 0.95])}" fill="${o.col}" ${ik_()}/>`;
  s += `<path d="${ribbon([md(A.el, A.hand, sl - 0.02), A.hand], [4.6, 4])}" fill="${C.skin}" ${ik_(0.5)}/>` + handShape(A.hand, ang, o.hand ?? 7.6, C.skin, C.skinS, o.pose ?? "relax");
  if (o.cuffCol) { const nx = -Math.sin(ang) * wF * 0.5, ny = Math.cos(ang) * wF * 0.5, bx = Math.cos(ang) * 2.6, by = Math.sin(ang) * 2.6; s += `<path d="M${n(cuff[0] - nx - bx)},${n(cuff[1] - ny - by)} L${n(cuff[0] + nx - bx)},${n(cuff[1] + ny - by)} L${n(cuff[0] + nx)},${n(cuff[1] + ny)} L${n(cuff[0] - nx)},${n(cuff[1] - ny)} Z" fill="${o.cuffCol}" ${ik_(0.5)}/>`; }
  if (o.fold) s += ln(`M${n(lerp(A.sh[0], A.el[0], 0.6) - 3)},${n(lerp(A.sh[1], A.el[1], 0.6))} q3,1.5 6,0 M${n(A.el[0] - 3)},${n(A.el[1] + 1)} q3,1.6 5.6,-0.4`, o.fold, 0.6);
  return s;
}
// light on a face from a screen point: stepped shapes clipped to the head (st.glow = { x, y local cm, col, a })
function faceGlow(head, gl, id) {
  if (!gl || !(gl.a > 0)) return "";
  const col = gl.col ?? "#7dffa0", g2 = id + "g";
  return `<radialGradient id="${g2}"><stop offset="0" stop-color="${col}" stop-opacity="${n(Math.min(1, gl.a * 1.1))}"/><stop offset="0.45" stop-color="${col}" stop-opacity="${n(gl.a * 0.55)}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>` +
    `<clipPath id="${id}"><path d="${head}"/></clipPath><g clip-path="url(#${id})"><circle cx="${n(gl.x)}" cy="${n(gl.y)}" r="${n(gl.r ?? 24)}" fill="url(#${g2})" stroke="none" style="mix-blend-mode:screen"/>` +
    (gl.under ? `<path d="M${n(gl.x - 30)},${n(gl.y - 40)} L${n(gl.x + 30)},${n(gl.y - 40)} L${n(gl.x + 30)},${n(gl.y - 22)} Q${n(gl.x)},${n(gl.y - 19)} ${n(gl.x - 30)},${n(gl.y - 22)} Z" fill="#02040a" stroke="none" opacity="${n(0.3 * gl.a)}" filter="url(#lblur8)"/>` : "") + `</g>`;   // soft (Sol R1 #20: no hard dark band)
}
function wrap(c, st, inner, sc = 1) {
  const p = P(c, st.X ?? 0, st.Y ?? 0, st.Z ?? 3), k = p.s / 100, d = (st.dir ?? 1) < 0 ? -1 : 1;
  return { p, k, d, svg: (st.shadow === false ? "" : shadow(p, 0.28 * sc)) + `<g class="ol" transform="${place(p)} scale(${n(d * sc * 1000) / 1000},${n(sc)})">${inner}</g>`,
    S: (lx, ly) => ({ x: p.x + lx * k * d * sc, y: p.y + ly * k * sc }) };
}
// WADE (v4, Sol R1 #13/#14): a figure standing in water. figSvg = the figure's svg (drawn as usual, feet below the
// surface); o { X, Z (where the figure stands), Y (world height of the water SURFACE), walk (m travelled: each step
// sends out a ring + feeds the wake), dir 1|-1 (travel direction for the V wake), reflect 0|1 (a reflection broken into
// horizontal bands that slide), col (water highlight), paint 0|1 (memory: softer, ochre highlights) }.
// The waterline is a broken, rippling edge (never a ruler line); under it the figure shows faintly, refracted.
export function wade(c, figSvg, o = {}, t = 0) {
  const X = o.X ?? 0, Z = o.Z ?? 4, q = P(c, X, o.Y ?? 0, Z), k = q.s / 100, wy = q.y, id = "wd" + (UID++);
  const col = o.col ?? (o.paint ? "#f2dca0" : "#dfeaff"), amp = Math.max(1.2, k * 1.6), half = k * 34;
  const yAt = (x) => wy + amp * (0.6 * Math.sin(x * 0.045 + t * 2.1) + 0.4 * Math.sin(x * 0.11 - t * 3.3 + 1)) + (Math.abs(x - q.x) < half ? -amp * 0.8 * Math.cos((x - q.x) / half * Math.PI / 2) : 0);
  const xs = Array.from({ length: 49 }, (_, i) => i * W / 48), line = xs.map((x) => `${n(x)},${n(yAt(x))}`).join(" L");
  let s = `<clipPath id="${id}a"><path d="M0,-2000 L${W},-2000 L${W},${n(yAt(W))} L${line.split(" L").reverse().join(" L")} Z"/></clipPath>` +
    `<clipPath id="${id}b"><path d="M0,${n(yAt(0))} L${line} L${W},4000 L0,4000 Z"/></clipPath>`;
  // under water: faint, shifted (refraction), cut off a little below the surface
  s += `<g clip-path="url(#${id}b)" opacity="0.2"><g transform="translate(${n(2 * Math.sin(t * 1.7))},${n(k * 3)})">${figSvg}</g></g>`;
  s += `<g clip-path="url(#${id}a)">${figSvg}</g>`;
  // reflection: flipped about the surface, in sliding horizontal bands, fading down
  if (o.reflect) { const bh = Math.max(6, k * 5);
    for (let j = 0; j < 14; j++) { const y0 = wy + j * bh, dx = 5 * Math.sin(t * 2.2 + j * 1.3) * (1 + j * 0.15);
      s += `<clipPath id="${id}r${j}"><rect x="0" y="${n(y0)}" width="${W}" height="${n(bh * 0.82)}"/></clipPath><g clip-path="url(#${id}r${j})" opacity="${n(0.3 * (1 - j / 14))}"><g transform="translate(${n(dx)},${n(2 * wy)}) scale(1,-1)">${figSvg}</g></g>`; } }
  // the surface line at the body: a bright broken rim where the water meets her
  s += ln(`M${n(q.x - half * 1.2)},${n(yAt(q.x - half * 1.2))} Q${n(q.x)},${n(wy - amp * 1.6)} ${n(q.x + half * 1.2)},${n(yAt(q.x + half * 1.2))}`, col, Math.max(1, k * 0.7), `opacity="0.75" stroke-dasharray="${n(k * 6)} ${n(k * 2.5)}"`);
  // step rings (one per step, from the walk distance) + a V wake trailing behind
  const wk = o.walk ?? 0, ph = wk / 0.55, d = (o.dir ?? 1) < 0 ? -1 : 1;
  for (let j = 0; j < 3; j++) { const age = frac(ph + j / 3), r = half * (0.8 + 2.6 * age); s += `<ellipse cx="${n(q.x)}" cy="${n(wy + amp)}" rx="${n(r)}" ry="${n(r * 0.16)}" fill="none" stroke="${col}" stroke-width="${n(Math.max(0.8, k * 0.5))}" opacity="${n(0.5 * (1 - age))}"/>`; }
  if (wk > 0.01) for (let j = 1; j <= 4; j++) { const bx = q.x - d * half * (0.8 + j * 1.3), sp = half * 0.35 * j; s += ln(`M${n(q.x - d * half * 0.6)},${n(wy + amp)} L${n(bx)},${n(wy + amp - sp * 0.12)} M${n(q.x - d * half * 0.6)},${n(wy + amp * 1.5)} L${n(bx)},${n(wy + amp + sp * 0.16)}`, col, Math.max(0.7, k * 0.35), `opacity="${n(0.4 * (1 - j / 5))}"`); }
  return s;
}
// screen point -> a character's local cm (for hands targets on another character's points, e.g. Mom's hands on
// me().rosaryGrip): localOf(c, { X, Y, Z, dir, size }, { x, y }) -> [lx, ly]
export function localOf(c, st, q) { const p = P(c, st.X ?? 0, st.Y ?? 0, st.Z ?? 3), k = p.s / 100 * (st.size ?? 1), d = (st.dir ?? 1) < 0 ? -1 : 1; return [(q.x - p.x) / (k * d), (q.y - p.y) / k]; }
const sneaker = (L, C) => { const a = L.ank, r = L.rotF; return `<g transform="translate(${n(a[0])},${n(a[1] + 8)}) rotate(${n(r)} 0 -6)"><path d="M-5.5,-0.6 Q-6.6,-7.4 -2,-9 L4,-8.6 Q9,-6.4 13.4,-4.2 Q16.4,-2.8 15.4,0 L-5.4,0 Z" fill="${C.shoe}" ${ik_()}/><path d="M-5.6,-1.8 L15.6,-1.8 L15.4,0 L-5.4,0 Z" fill="${C.sole}" ${ik_(0.5)}/>` + ln(`M2,-7.6 L7,-5.6 M3.4,-8.2 L8.4,-6 M-1,-7 Q-3,-4 -4.4,-2.6`, C.shoeS, 0.6) + `</g>`; };

// ME: 19, home from college. Medium-brown skin, short black hair (faded sides, a wavy top), thick brows, a little fuzz on
// the lip; a maroon hoodie (no print), dark jeans, white sneakers. view 1 = 3/4 front, 0 = from behind (running away).
const ME = { skin: "#c48a5e", skinS: "#9a6440", hair: "#16110f", hairF: "#4a3a32", hood: "#8a2e3a", hoodS: "#5e1c28", hoodL: "#a8424e", pants: "#3a4458", pantsS: "#262c3a", shoe: "#eeeae2", sole: "#c8c0b4", shoeS: "#b8b0a4", iris: "#2a1810" };
export function me(c, st = {}, t = 0) {
  if (!vis(c, st.Z ?? 3)) return { svg: "", face: null };
  const C = {}; for (const k in ME) C[k] = T_(ME[k], st.warm ?? 0);
  const R = rig(st, DIM.me), back = (st.view ?? 1) < 0.5, D = DIM.me;
  let g = "";
  const legDraw = (L, far) => `<path d="${legRib(L, [16, 15, 12.5, 12, 11, 10])}" fill="${far ? C.pantsS : C.pants}" ${ik_()}/>` + ln(`M${n(L.knee[0] - 3)},${n(L.knee[1])} q3,1.4 6,0`, C.pantsS, 0.6) + sneaker(L, C);
  const armOf = (A, far) => armDraw(A, { skin: far ? C.skinS : C.skin, skinS: C.skinS }, { col: far ? C.hoodS : C.hood, cuffCol: far ? C.hoodS : mix(C.hood, C.hoodS, 0.5), wU: 11.5, wF: 9.5, pose: st.pose?.[far ? 1 : 0] ?? (st.hold === "monitor" && !far ? "grip" : "relax"), fold: C.hoodS });
  const hipY = R.hipY;
  // torso (in the unrotated upper frame), hood bunched at the neck, pocket, strings
  const torso = `M-11.5,-149 C-15.5,-147 -16.5,-140 -16,-130 L-15.6,-102 Q-16,${n(-94 + R.sit * 10)} -14.6,${n(-88 + R.sit * 6)} Q0,${n(-84 + R.sit * 6)} 13.6,${n(-88 + R.sit * 6)} Q15,${n(-94 + R.sit * 10)} 14.4,-102 L14,-130 C14.6,-140 13,-147 9,-149 Q-1,-152.5 -11.5,-149 Z`;
  let up = "";
  if (!back) {
    up += armOf(R.arms[1], true);
    up += `<path d="M-12,-148 Q-9,-160 -1,-160.5 Q8,-160 11,-148 Q0,-151 -12,-148 Z" fill="${C.hoodS}" ${ik_()}/>`;
    up += `<path d="${torso}" fill="${C.hood}" ${ik_()}/>` + flat(`M5,-150 Q14,-146 14,-130 L14.4,-102 Q15,-94 13.6,-88 L8,-87 Q9,-120 5,-150 Z`, C.hoodS, `opacity="0.55"`) + flat(`M-14.6,-140 Q-16,-120 -15.2,-102 L-12.6,-102 Q-13.4,-122 -12.2,-140 Z`, C.hoodL, `opacity="0.5"`);
    up += `<path d="M-15.8,${n(-93 + R.sit * 9)} Q0,${n(-89 + R.sit * 7)} 14.6,${n(-93 + R.sit * 9)} L13.6,${n(-87 + R.sit * 6)} Q0,${n(-83.5 + R.sit * 6)} -14.6,${n(-87 + R.sit * 6)} Z" fill="${C.hoodS}" ${ik_(0.5)}/>`;
    up += `<path d="M-9,-112 L9,-112 L10.6,${n(-96 + R.sit * 7)} L-10.6,${n(-96 + R.sit * 7)} Z" fill="${mix(C.hood, C.hoodS, 0.25)}" ${ik_(0.55)}/>` + ln(`M-9,-112 Q-12,-104 -10.6,${n(-96 + R.sit * 7)} M9,-112 Q12,-104 10.6,${n(-96 + R.sit * 7)}`, C.hoodS, 0.9);
    up += `<path d="M-3.4,-150.5 Q0,-147 3.4,-150.5 L3,-155 L-3,-155 Z" fill="${C.skinS}" ${ik_(0.5)}/>`;
    up += ln(`M-3.6,-148 Q-4.6,-138 -3.4,-129 M2.6,-148 Q3.6,-139 2.8,-131`, mix(C.shoe, C.hood, 0.3), 0.9) + ell(-3.4, -128.4, 0.9, 1.4, mix(C.shoe, C.hood, 0.2)) + ell(2.8, -130.4, 0.9, 1.4, mix(C.shoe, C.hood, 0.2));
  } else {
    up += armOf(R.arms[0], true) + armOf(R.arms[1], true);
    const hb2 = R.run ? Math.sin((R.ph || 0) * Math.PI * 4) * 2.4 : 0;
    up += `<path d="${torso}" fill="${C.hood}" ${ik_()}/>` + `<path d="M-11,-150 Q-12.6,${n(-136 + hb2)} -1,${n(-130 + hb2)} Q10.6,${n(-136 + hb2)} 10,-150 Q0,-154 -11,-150 Z" fill="${C.hoodS}" ${ik_()}/>` + ln(`M-6,-146 Q-1,${n(-138 + hb2)} 5,-146`, mix(C.hoodS, "#000000", 0.3), 0.6) + ln(`M-1,${n(-130 + hb2)} L-0.6,-100`, C.hoodS, 0.7);
    up += `<path d="M-15.8,-93 Q0,-89 14.6,-93 L13.6,-87 Q0,-83.5 -14.6,-87 Z" fill="${C.hoodS}" ${ik_(0.5)}/>`;
  }
  // head
  const hx = back ? 0 : 1.6, hy = -D.head, fx = back ? 0 : 0.62, ex = hx + fx * 4.2, open = (1 - (st.blink || 0)) * lerp(1, 1.3, st.shock || 0), worry = st.worry || 0, sh = st.shock || 0, roll = clamp(st.eyeroll || 0);
  const head = headPath(hx, hy, 10, 12, fx, 1.04);
  let hd = "";
  if (!back) {
    hd += ell(hx - fx * 10.8, hy + 0.6, 2.4, 3.6, C.skin, ik_()) + ln(`M${n(hx - fx * 11)},${n(hy - 1)} q-0.8,1.4 0,2.8`, C.skinS, 0.5);
    hd += `<path d="${head}" fill="${C.skin}" ${ik_()}/>` + flat(`M${n(hx + 6)},${n(hy - 6)} Q${n(hx + 10.5)},${n(hy + 2)} ${n(hx + 6.4)},${n(hy + 10)} Q${n(hx + 8.4)},${n(hy + 2)} ${n(hx + 6)},${n(hy - 6)} Z`, C.skinS, `opacity="0.35"`);
    // hair: faded sides, wavy top swept forward
    hd += flat(`M${n(hx - 10.4)},${n(hy - 1)} Q${n(hx - 10.8)},${n(hy - 9)} ${n(hx - 6)},${n(hy - 11)} L${n(hx - 5)},${n(hy - 5)} Q${n(hx - 8)},${n(hy - 4)} ${n(hx - 9.4)},${n(hy + 1)} Z`, mix(C.hairF, C.skin, 0.25), `opacity="0.85"`);
    hd += `<path d="M${n(hx - 10.6)},${n(hy - 4)} C${n(hx - 12.4)},${n(hy - 16)} ${n(hx - 4)},${n(hy - 21)} ${n(hx + 3)},${n(hy - 19.6)} C${n(hx + 9)},${n(hy - 19)} ${n(hx + 12.4)},${n(hy - 14)} ${n(hx + 11)},${n(hy - 7)} Q${n(hx + 8)},${n(hy - 12)} ${n(hx + 4)},${n(hy - 11.6)} Q${n(hx + 5)},${n(hy - 9.6)} ${n(hx + 3)},${n(hy - 9)} Q${n(hx)},${n(hy - 11.6)} ${n(hx - 4)},${n(hy - 10.6)} Q${n(hx - 7)},${n(hy - 10)} ${n(hx - 8)},${n(hy - 6.4)} Z" fill="${C.hair}" ${ik_()}/>` +
      ln(`M${n(hx - 6)},${n(hy - 16)} Q${n(hx - 1)},${n(hy - 19)} ${n(hx + 4)},${n(hy - 17)} M${n(hx - 3)},${n(hy - 13)} Q${n(hx + 2)},${n(hy - 16)} ${n(hx + 7)},${n(hy - 13.4)}`, mix(C.hair, "#8a90b0", 0.3), 0.7);
    // brows, eyes, nose, mouth, fuzz
    const bY = hy - 6.8 - sh * 1.6 - roll * 1;
    hd += `<path d="M${n(ex - 7.4)},${n(bY + 0.6 + worry * 1.2)} Q${n(ex - 4.6)},${n(bY - 1.4)} ${n(ex - 1.6)},${n(bY - worry * 1.4)} L${n(ex - 1.8)},${n(bY + 1.2 - worry * 1.2)} Q${n(ex - 4.6)},${n(bY + 0.2)} ${n(ex - 7.2)},${n(bY + 1.8 + worry * 1.2)} Z M${n(ex + 1.8)},${n(bY - worry * 1.4)} Q${n(ex + 4.4)},${n(bY - 1.4)} ${n(ex + 6.6)},${n(bY + 0.4 + worry * 1.2)} L${n(ex + 6.4)},${n(bY + 1.6 + worry * 1.2)} Q${n(ex + 4.2)},${n(bY + 0.2)} ${n(ex + 1.8)},${n(bY + 1.2 - worry * 1.2)} Z" fill="${C.hair}"/>`;
    const ly = roll > 0.1 ? -roll : (st.lookY ?? 0), lx = st.look ?? fx * 0.6;
    hd += eye2(ex - 4.3, hy - 1.4, fx > 0 ? 2.7 : 3.1, 2.8, lx, ly, open * (1 - roll * 0.3), -1, C.iris) + eye2(ex + 4.1, hy - 1.4, fx > 0 ? 2.3 : 3.1, 2.8, lx, ly, open * (1 - roll * 0.3), 1, C.iris);
    hd += ln(`M${n(ex + fx * 1.4)},${n(hy + 0.8)} q${n(fx * 1.8)},2.8 ${n(-fx * 0.6)},3.8 q-0.8,0.2 -1.6,-0.2`, C.skinS, 0.8);
    let mouth;
    if ((st.talk || 0) > 0.12) mouth = talkMouth(ex + 0.3, hy + 7.8, 2.4, st.talk, "#5a2a24");
    else if (sh > 0.4) mouth = ell(ex + 0.3, hy + 8, 1.6, 1.3 + sh * 1.2, "#3a1814");
    else mouth = ln(`M${n(ex - 2.4)},${n(hy + 7.8)} Q${n(ex)},${n(hy + 7.8 + 1.4 * (st.smile ?? 0.1) - worry * 1.2)} ${n(ex + 2.6)},${n(hy + 7.5 - (st.smile ?? 0) * 0.6)}`, "#5a2a24", 0.9);
    hd += mouth + flat(`M${n(ex - 3)},${n(hy + 6.2)} Q${n(ex)},${n(hy + 5.4)} ${n(ex + 3)},${n(hy + 6)} L${n(ex + 2.6)},${n(hy + 6.7)} Q${n(ex)},${n(hy + 6.1)} ${n(ex - 2.6)},${n(hy + 6.8)} Z`, C.hair, `opacity="0.25"`);
    hd += faceGlow(head, st.glow, "fg" + (UID++));
  } else {
    hd += ell(hx - 10.2, hy + 0.6, 2.2, 3.4, C.skinS, ik_()) + ell(hx + 10.2, hy + 0.6, 2.2, 3.4, C.skinS, ik_());
    hd += `<path d="M${n(hx - 10.2)},${n(hy)} C${n(hx - 11.6)},${n(hy - 20)} ${n(hx + 11.6)},${n(hy - 20)} ${n(hx + 10.2)},${n(hy)} C${n(hx + 9.6)},${n(hy + 9)} ${n(hx + 5)},${n(hy + 12)} ${n(hx)},${n(hy + 12)} C${n(hx - 5)},${n(hy + 12)} ${n(hx - 9.6)},${n(hy + 9)} ${n(hx - 10.2)},${n(hy)} Z" fill="${C.skin}" ${ik_()}/>`;
    hd += `<path d="M${n(hx - 10.6)},${n(hy - 2)} C${n(hx - 12)},${n(hy - 21)} ${n(hx + 12)},${n(hy - 21)} ${n(hx + 10.6)},${n(hy - 2)} Q${n(hx + 6)},${n(hy + 4)} ${n(hx)},${n(hy + 4.4)} Q${n(hx - 6)},${n(hy + 4)} ${n(hx - 10.6)},${n(hy - 2)} Z" fill="${C.hair}" ${ik_()}/>` + flat(`M${n(hx - 9)},${n(hy + 2)} Q${n(hx)},${n(hy + 8)} ${n(hx + 9)},${n(hy + 2)} Q${n(hx)},${n(hy + 5)} ${n(hx - 9)},${n(hy + 2)} Z`, mix(C.hairF, C.skin, 0.3), `opacity="0.8"`);
  }
  const tilt = st.tilt || 0;
  // Grandma's rosary going over my head (v4, Sol R1 #30): st.rosary 0..1. 0..0.8 = Mom holds the loop open above my
  // crown and lowers it (the back strand behind my head, the front strand in front), 0.8..1 = released, it settles on
  // my collar; 1 = worn (the same neck anchor in every later shot), the medal and the cross on my chest.
  // -> rosaryGrip [near, far] screen points where Mom's hands hold the loop (null once released)
  let rosB = "", rosF = "", rosGrip = null;
  if (st.rosary != null && !back) {
    const ru = clamp(st.rosary), down = ru < 0.8 ? ru / 0.8 : 1, sm = down * down * (3 - 2 * down), rel = clamp((ru - 0.8) / 0.2);
    const cy = lerp(hy - 30, -151, sm), rx = lerp(15.5, 12.5, rel), ryB = lerp(4.2, 3.4, rel), ryF = lerp(4.2, 15, rel), cx = hx * 0.5;
    const beadsOn = (pts) => pts.map(([bx, by], i) => `<circle cx="${n(bx)}" cy="${n(by)}" r="${i % 11 === 0 ? 1.15 : 0.85}" fill="${T_("#a86a34")}" stroke="${INK}" stroke-width="0.18"/><circle cx="${n(bx - 0.25)}" cy="${n(by - 0.3)}" r="0.28" fill="${T_("#e8b880")}"/>`).join("");
    const arc = (a0, a1, ry, N) => Array.from({ length: N + 1 }, (_, i) => { const a = lerp(a0, a1, i / N); return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry * (Math.sin(a) > 0 && rel > 0 ? 1 : 1)]; });
    const back_ = arc(Math.PI, 2 * Math.PI, ryB, 18), front_ = arc(0, Math.PI, ryF, 22);
    rosB = beadsOn(back_);
    rosF = beadsOn(front_);
    if (rel > 0.5) { const bot = [cx, cy + ryF]; rosF += rosary(bot[0], bot[1] - 0.8, 0.95, { len: 0.4 }); }
    if (ru < 0.8) { const rt = (q) => { const r2 = rot(q, [0, -D.neck], tilt); return R.U(r2); }; rosGrip = [rt([cx - rx, cy]), rt([cx + rx, cy])]; }
    if (ru < 0.8) { rosB = `<g transform="rotate(${n(tilt)} 0 ${-D.neck})">${rosB}</g>`; rosF = `<g transform="rotate(${n(tilt)} 0 ${-D.neck})">${rosF}</g>`; }
  }
  up += rosB + `<g transform="rotate(${n(tilt)} 0 ${-D.neck})">${hd}</g>` + rosF;
  // Mateo: "baby" = upright, his head on my near shoulder, my forearm under him, my other hand on his back;
  // "cradle" = asleep across my lap in the crook of my near arm
  if (st.hold === "baby" && !back) up += baby(7, -140, 0.95, { pose: "held", t, sleep: 1 });
  // cradle (v4, Sol R1 #29): in the crook of my near arm, head up on the forearm, the swaddle across my lap
  // (the near forearm is drawn BEHIND him: his head rests on it; hands.near goes under his head)
  const crad = st.hold === "cradle" && !back ? `<g transform="translate(${n(st.cradleAt?.[0] ?? 12)},${n(st.cradleAt?.[1] ?? -112)}) rotate(${n(st.cradleRot ?? -22)})">${baby(0, 0, 0.95, { pose: "crib", t, fist: 0 })}</g>` : "";
  if (!back) up += crad ? armOf(R.arms[0], false) + crad : armOf(R.arms[0], false);
  if (st.hold === "baby" && !back) up += handShape([8, -116], -2.3, 7.6, C.skinS, C.skinS, "open");
  if (st.eyeGlint && !back) { const lx = st.look ?? fx * 0.6, ly = st.lookY ?? 0, gl = st.eyeGlint; [ex - 4.3, ex + 4.1].forEach((x0, i) => { const ix = x0 + lx * 1.2, iy = hy - 1.4 - 0.4 + ly * 1.2; up += gl.kind === "dots" ? `<circle cx="${n(ix - 0.5)}" cy="${n(iy - 0.4)}" r="0.42" fill="#ffb347"/><circle cx="${n(ix + 0.4)}" cy="${n(iy + 0.1)}" r="0.32" fill="#ff6a5a"/><circle cx="${n(ix - 0.1)}" cy="${n(iy + 0.6)}" r="0.3" fill="#ffd27a"/>` : `<rect x="${n(ix - 0.7)}" y="${n(iy + 0.1)}" width="1.3" height="0.85" fill="${gl.col ?? "#9dffb8"}" opacity="0.95"/>`; }); }
  // the held things: the monitor (its back toward us; a green glow on his face), Mateo on his shoulder
  if (st.hold === "monitor") { const h = R.arms[0].hand; up += `<g transform="translate(${n(h[0] + 2)},${n(h[1] - 7)}) rotate(-8)"><rect x="-5.4" y="-8" width="10.8" height="16" rx="1.6" fill="${T_("#d8d4cc")}" ${ik_()}/><rect x="-4.6" y="-9.6" width="2" height="2.4" rx="0.6" fill="${T_("#b8b4ac")}" ${ik_(0.4)}/><circle cx="3.6" cy="5.6" r="0.6" fill="${LIGHT.power}"/></g>` + glow(h[0] + 2, h[1] - 7, 24, "greeng", 0.35 * M.dark); }
  g += legDraw(R.legs[1], true) + legDraw(R.legs[0], false);
  g += `<g transform="translate(0,${n(R.bob)}) rotate(${n(R.lean)} 0 ${n(R.hipY - R.bob)})">${up}</g>`;
  // running from behind: the monitor swings in my hand, its face toward us, the sound bars lit
  if (st.hold === "monitor" && back) { const h = R.U(R.arms[0].hand), sw = Math.sin((R.ph || 0) * Math.PI * 2) * 12, lv = st.bars ?? 3;
    let m = `<g transform="translate(${n(h[0])},${n(h[1] + 2)}) rotate(${n(sw - 6)})"><rect x="-5.4" y="-2" width="10.8" height="16.5" rx="1.6" fill="${T_("#cfcac0")}" ${ik_()}/><rect x="-4.4" y="-0.8" width="8.8" height="9" rx="0.5" fill="#0a1a10"/><rect x="-4" y="-0.4" width="8" height="8.2" fill="#4aff7a" opacity="0.35"/>`;
    for (let i = 0; i < 5; i++) m += `<rect x="${n(-4.2 + i * 1.3)}" y="${n(12.6 - i * 0.55)}" width="0.9" height="${n(0.8 + i * 0.55)}" rx="0.2" fill="${mix("#2a302c", BARC[i], clamp(lv - i))}" ${ik_(0.15)}/>`;
    m += `<circle cx="3.6" cy="13.6" r="0.55" fill="${LIGHT.power}"/></g>`;
    g += m + glow(h[0], h[1] + 8, 30, "greeng", 0.6) + `<g transform="translate(${n(h[0])},${n(h[1])})">${handShape([0, -2], Math.PI / 2 + sw * Math.PI / 180, 7.6, C.skin, C.skinS, "grip")}</g>`; }
  const w = wrap(c, st, g);
  const fc = R.U([hx, hy]);
  return { svg: w.svg, p: w.p, k: w.k, face: { ...w.S(fc[0], fc[1]), r: 14 * w.k }, hand: w.S(...R.U(R.arms[0].hand)), rig: R, rosaryGrip: rosGrip ? rosGrip.map((q) => w.S(q[0], q[1])) : null };
}

// MOM: 40s, warm and worried; dark wavy hair to the shoulders, gold hoops and a small gold cross; the going-out coat
// (wine wool, notch lapels, belted, to the knee) over an emerald dress, dark tights, low heels, a gold clutch.
// soft: the memory version (a camel cardigan, a cream top, hair in a loose braid over the shoulder, at a bedside).
const MOM = { skin: "#d09a72", skinS: "#a87452", hair: "#2a1812", hairL: "#5a3a2a", coat: "#7a2234", coatS: "#521624", coatL: "#9a3a4a", dress: "#1f5a4a", tights: "#2e2630", shoe: "#1a1418", gold: "#e8c060", lip: "#a8404a", iris: "#3a2016", card: "#c8a27a", cardS: "#9a7a58", top: "#ece2d0", pants: "#4a5068" };
export function mom(c, st = {}, t = 0) {
  if (!vis(c, st.Z ?? 3)) return { svg: "", face: null };
  const C = {}; for (const k in MOM) C[k] = T_(MOM[k], st.warm ?? 0.15);
  const soft = !!st.soft, D = DIM.mom, pnt = clamp(st.point || 0), ros = clamp(st.rosary || 0);
  const hands = { ...(st.hands || {}) };
  if (pnt > 0.02 && !hands.near) hands.near = [lerp(-12, -50, pnt), lerp(-84, -128, pnt)];
  if (ros > 0.02) { hands.near = hands.near ?? [lerp(-10, 30, ros), lerp(-84, -112, ros)]; hands.far = hands.far ?? [lerp(8, 44, ros), lerp(-84, -114, ros)]; }
  const R = rig({ ...st, hands }, D);
  const top = soft ? C.card : C.coat, topS = soft ? C.cardS : C.coatS;
  let g = "";
  const legDraw = (L, far) => { const a = L.ank; return `<path d="${legRib(L, [13, 12, 9.6, 9.4, 7.6, 6.4])}" fill="${soft ? (far ? mix(C.pants, "#000000", 0.25) : C.pants) : (far ? mix(C.tights, "#000000", 0.2) : C.tights)}" ${ik_()}/>` +
    (soft ? `<g transform="translate(${n(a[0])},${n(a[1] + 7)}) rotate(${n(L.rotF)} 0 -5)"><path d="M-4.6,-0.4 Q-5.4,-5.6 -1.6,-6.4 L5,-6 Q11,-4 12.4,-1.6 Q12.6,0 11,0 L-4.6,0 Z" fill="${T_("#e8e0d4")}" ${ik_()}/></g>`
      : `<g transform="translate(${n(a[0])},${n(a[1] + 7)}) rotate(${n(L.rotF)} 0 -5)"><path d="M-3.6,-4 Q-4.4,-6.6 -1,-6.6 L4,-5.6 Q10,-3 12,-1.2 Q12.4,0 10.6,0 L3,0 Q1,-2.4 -2.2,-2.6 L-2.6,1.6 L-4,1.6 Z" fill="${C.shoe}" ${ik_()}/></g>`); };
  const armOf = (A, far, pose) => armDraw(A, { skin: far ? C.skinS : C.skin, skinS: C.skinS }, { col: far ? topS : top, cuffCol: soft ? null : (far ? topS : mix(top, topS, 0.4)), wU: soft ? 9.5 : 10.5, wF: soft ? 8 : 9, hand: 7, pose, sleeve: soft ? 0.8 : 0.86, fold: topS });
  let up = "";
  up += armOf(R.arms[1], true, ros > 0.5 ? "open" : "relax");
  // the coat (to the knee: drawn in the upper frame so it leans with her; its hem follows the knees)
  const kn = R.legs[0].knee, kf = R.legs[1].knee, hemY = soft ? -76 : Math.max(kn[1], kf[1]) - 4, hemN = Math.min(kn[0], kf[0]) - 10, hemF = Math.max(kn[0], kf[0]) + 8;
  if (!soft) {
    up += `<path d="M-9.5,-137 C-14,-135 -15,-128 -14.6,-120 L-13.6,-104 Q-12.6,-101 -13.2,-96 Q-16,-80 ${n(hemN)},${n(hemY)} Q${n((hemN + hemF) / 2)},${n(hemY + 3)} ${n(hemF)},${n(hemY - 1)} Q16,-80 13,-96 Q12.6,-101 13,-104 L13.4,-120 C13.8,-128 12.6,-135 8.6,-137 Q-0.6,-140 -9.5,-137 Z" fill="${C.coat}" ${ik_()}/>` +
      flat(`M5,-138 Q13,-134 13.4,-120 L13,-104 Q12.6,-100 13,-96 Q16,-80 ${n(hemF)},${n(hemY - 1)} L${n(hemF - 8)},${n(hemY)} Q8,-90 5,-138 Z`, C.coatS, `opacity="0.55"`);
    up += `<path d="M-3,-137 L2.6,-137 L4,-112 L-1,-104 L-3.6,-112 Z" fill="${C.dress}" ${ik_(0.5)}/>`;
    up += `<path d="M-9,-137 L-3.6,-112 L-7.6,-114 L-10.4,-122 L-12.4,-127 Z" fill="${C.coatL}" ${ik_(0.6)}/><path d="M8.4,-137 L4,-112 L7,-114 L9.6,-122 L11.4,-127 Z" fill="${C.coatS}" ${ik_(0.6)}/>`;
    up += `<path d="M-14,-101 Q0,-97 13.2,-101 L13,-96.4 Q0,-92.6 -13.6,-96.4 Z" fill="${C.coatS}" ${ik_(0.5)}/><path d="M-4,-101 L1.6,-100.6 L1,-95.8 L-4.4,-96.2 Z" fill="${C.coatS}" ${ik_(0.5)}/><path d="M-1.6,-96 L-4,-86 L-1.4,-86.6 L0.2,-95.6 Z" fill="${C.coatS}" ${ik_(0.4)}/>`;
    [-108, -88, -78].forEach((y) => { up += ell(-1.2, y, 1, 1, C.coatS, ik_(0.3)) + ell(5.4, y + 0.6, 1, 1, C.coatS, ik_(0.3)); });
    up += ln(`M${n(-2)},-92 Q${n(1)},${n(-70)} ${n((hemN + hemF) / 2 + 2)},${n(hemY)}`, C.coatS, 0.7);
  } else {
    up += `<path d="M-7,-136 Q0,-138 7,-136 L9,-100 Q0,-96 -9,-100 Z" fill="${C.top}" ${ik_()}/>` + `<path d="M-10,-137 C-14,-135 -15,-128 -14.6,-120 L-14,-90 Q-14,-78 -12.6,${hemY} L-3,${hemY + 1} L-3.6,-110 L-6,-134 Z" fill="${C.card}" ${ik_()}/><path d="M9.6,-137 C13.6,-135 14.4,-128 14,-120 L13.6,-90 Q13.6,-78 12.4,${hemY} L5.4,${hemY + 1} L5,-110 L6,-134 Z" fill="${C.cardS}" ${ik_()}/>` +
      [-122, -112, -102, -92].map((y) => ell(-3.2, y, 0.8, 0.8, C.cardS)).join("") + Array.from({ length: 6 }, (_, i) => ln(`M${-13 + i * 1.6},-118 L${-12.6 + i * 1.6},${hemY + 2}`, C.cardS, 0.3, `opacity="0.4"`)).join("");
  }
  // the gold cross on its thin chain
  up += `<path d="M-3.2,-137.4 Q-1,-130.6 1.4,-137.6" fill="${C.skin}" ${ik_(0.4)}/>` + ln(`M-2.6,-136.6 Q-0.8,-131.8 1,-136.8`, C.gold, 0.35) + `<path d="M-0.95,-131.8 L-0.45,-131.8 L-0.45,-130.6 L0.4,-130.6 L0.4,-130.1 L-0.45,-130.1 L-0.45,-128.4 L-0.95,-128.4 L-0.95,-130.1 L-1.8,-130.1 L-1.8,-130.6 L-0.95,-130.6 Z" fill="${C.gold}"/>`;
  // head: hair behind, face, hair front
  const hx = 1.4, hy = -D.head, fx = 0.6, ex = hx + fx * 4, open = (1 - (st.blink || 0)), worry = st.worry ?? 0.5;
  const head = headPath(hx, hy, 9.4, 11.4, fx, 1.04);
  let hd = `<path d="M-3,-137.6 L3.2,-137.6 L3,-144 L-3,-144 Z" fill="${C.skinS}" ${ik_(0.5)}/>`;
  if (!soft) hd += `<path d="M${n(hx - 11)},${n(hy - 6)} C${n(hx - 16)},${n(hy + 6)} ${n(hx - 15)},${n(hy + 16)} ${n(hx - 9)},${n(hy + 19)} Q${n(hx - 4)},${n(hy + 16)} ${n(hx - 6)},${n(hy + 6)} L${n(hx + 10)},${n(hy + 4)} Q${n(hx + 12)},${n(hy + 14)} ${n(hx + 8)},${n(hy + 18)} Q${n(hx + 15)},${n(hy + 14)} ${n(hx + 12)},${n(hy - 6)} Z" fill="${C.hair}" ${ik_()}/>`;
  else hd += `<path d="M${n(hx - 10.6)},${n(hy - 6)} C${n(hx - 13)},${n(hy + 4)} ${n(hx - 12)},${n(hy + 10)} ${n(hx - 8)},${n(hy + 12)} L${n(hx + 10)},${n(hy + 4)} Q${n(hx + 12)},${n(hy - 6)} ${n(hx + 10)},${n(hy - 8)} Z" fill="${C.hair}" ${ik_()}/>`;
  hd += ell(hx - fx * 10, hy + 0.6, 2.1, 3.2, C.skin, ik_());
  if (!soft) hd += `<circle cx="${n(hx - fx * 10.2)}" cy="${n(hy + 5.2)}" r="1.8" fill="none" stroke="${C.gold}" stroke-width="0.55"/>`;
  hd += `<path d="${head}" fill="${C.skin}" ${ik_()}/>` + flat(`M${n(hx + 5.6)},${n(hy - 5)} Q${n(hx + 9.6)},${n(hy + 2)} ${n(hx + 5.6)},${n(hy + 9.4)} Q${n(hx + 7.6)},${n(hy + 2)} ${n(hx + 5.6)},${n(hy - 5)} Z`, C.skinS, `opacity="0.3"`);
  hd += `<path d="M${n(hx - 10)},${n(hy - 1)} C${n(hx - 12)},${n(hy - 15)} ${n(hx - 3)},${n(hy - 20)} ${n(hx + 3)},${n(hy - 19)} C${n(hx + 10)},${n(hy - 18)} ${n(hx + 12)},${n(hy - 10)} ${n(hx + 10.4)},${n(hy - 2)} Q${n(hx + 8.6)},${n(hy - 11)} ${n(hx + 1)},${n(hy - 12)} Q${n(hx - 3)},${n(hy - 9)} ${n(hx - 6.6)},${n(hy - 10)} Q${n(hx - 9)},${n(hy - 7)} ${n(hx - 10)},${n(hy - 1)} Z" fill="${C.hair}" ${ik_()}/>` +
    ln(`M${n(hx - 6)},${n(hy - 15)} Q${n(hx)},${n(hy - 18.5)} ${n(hx + 6)},${n(hy - 15)} M${n(hx - 9)},${n(hy - 8)} Q${n(hx - 6)},${n(hy - 14)} ${n(hx - 1)},${n(hy - 14.6)}`, C.hairL, 0.7);
  if (soft) hd += `<path d="${ribbon([[hx + 8, hy + 2], [hx + 9, hy + 10], [hx + 7, hy + 18], [hx + 8, hy + 26]], [5, 4.6, 4, 2.4])}" fill="${C.hair}" ${ik_()}/>` + [10, 15, 20].map((y) => ln(`M${n(hx + 6)},${n(hy + y)} q2,1.4 4,-0.2`, C.hairL, 0.5)).join("") + ell(hx + 8, hy + 26.6, 1.4, 1, T_("#c83a4a"));
  const bY = hy - 6.4;
  hd += ln(`M${n(ex - 7)},${n(bY + worry * 1.2)} Q${n(ex - 4.4)},${n(bY - 1.4 + worry * 0.2)} ${n(ex - 1.8)},${n(bY - worry * 1.6)} M${n(ex + 1.8)},${n(bY - worry * 1.6)} Q${n(ex + 4.2)},${n(bY - 1.4 + worry * 0.2)} ${n(ex + 6.4)},${n(bY + worry * 1.2)}`, C.hair, 1.2);
  hd += eye2(ex - 4, hy - 1.2, 2.6, 2.7, st.look ?? 0.4, st.lookY ?? 0, open, -1, C.iris) + eye2(ex + 3.9, hy - 1.2, 2.2, 2.7, st.look ?? 0.4, st.lookY ?? 0, open, 1, C.iris) + ln(`M${n(ex - 6.8)},${n(hy - 2.6)} l-1,-0.8 M${n(ex + 6.2)},${n(hy - 2.8)} l1,-0.8`, INK, 0.7);
  hd += ln(`M${n(ex + fx * 1.4)},${n(hy + 0.8)} q${n(fx * 1.6)},2.6 ${n(-fx * 0.5)},3.4`, C.skinS, 0.75) + ell(ex - 6, hy + 4.4, 2, 1.1, "#e87a7a", `opacity="0.3"`) + ell(ex + 5.6, hy + 4.2, 1.6, 1, "#e87a7a", `opacity="0.25"`);
  hd += (st.talk || 0) > 0.12 ? talkMouth(ex + 0.2, hy + 7.4, 2.4, st.talk, C.lip) : ln(`M${n(ex - 2.4)},${n(hy + 7.4)} Q${n(ex)},${n(hy + 7.4 + (st.smile ?? 0) * 1.6 - worry * 0.8)} ${n(ex + 2.4)},${n(hy + 7.2)}`, C.lip, 1.1);
  hd += faceGlow(head, st.glow, "fg" + (UID++));
  up += `<g transform="rotate(${n(st.tilt || 0)} 0 ${-D.neck})">${hd}</g>`;
  up += armOf(R.arms[0], false, pnt > 0.5 ? "point" : ros > 0.5 ? "open" : "relax");
  if (!soft && st.clutch !== 0 && ros < 0.1) { const h = R.arms[1].hand; up += `<path d="M${n(h[0] - 6)},${n(h[1] - 3)} L${n(h[0] + 7)},${n(h[1] - 3)} L${n(h[0] + 6)},${n(h[1] + 4)} L${n(h[0] - 5)},${n(h[1] + 4)} Z" fill="${C.gold}" ${ik_()}/>` + ln(`M${n(h[0] - 6)},${n(h[1] - 0.6)} L${n(h[0] + 6.8)},${n(h[1] - 0.6)}`, mix(C.gold, "#000000", 0.3), 0.6); }
  if (ros > 0.3) { const a = R.arms[0].hand, b2 = R.arms[1].hand, sag = Math.max(a[1], b2[1]) + 34, mx = (a[0] + b2[0]) / 2;
    for (let i = 0; i <= 22; i++) { const v = i / 22, bx = lerp(a[0], b2[0], v), by = lerp(a[1], b2[1], v) + (sag - Math.max(a[1], b2[1])) * Math.sin(v * Math.PI) + 4; up += `<circle cx="${n(bx)}" cy="${n(by)}" r="${i % 11 === 0 ? 1.8 : 1.35}" fill="${T_("#a86a34")}" stroke="${INK}" stroke-width="0.2"/><circle cx="${n(bx - 0.3)}" cy="${n(by - 0.35)}" r="0.32" fill="${T_("#e8b880")}"/>`; }
    up += rosary(mx, sag + 3, 2, { len: 0.5 }); }
  g += legDraw(R.legs[1], true) + legDraw(R.legs[0], false);
  if (!soft) g += `<path d="M${n(Math.min(kn[0], kf[0]) - 6)},${n(Math.max(kn[1], kf[1]) - 8)} L${n(Math.max(kn[0], kf[0]) + 4)},${n(Math.max(kn[1], kf[1]) - 8)} L${n(Math.max(kn[0], kf[0]) + 3)},${n(Math.max(kn[1], kf[1]) + 3)} L${n(Math.min(kn[0], kf[0]) - 5)},${n(Math.max(kn[1], kf[1]) + 3)} Z" fill="${C.dress}" ${ik_(0.5)}/>`;
  g += `<g transform="translate(0,${n(R.bob)}) rotate(${n(R.lean)} 0 ${n(R.hipY - R.bob)})">${up}</g>`;
  const w = wrap(c, st, g);
  const fc = R.U([hx, hy]);
  return { svg: w.svg, p: w.p, k: w.k, face: { ...w.S(fc[0], fc[1]), r: 13 * w.k }, hand: w.S(...R.U(R.arms[0].hand)), rig: R };
}

// LA LLORONA: tall (head ~1.93 m), thin; a soaked white gown that clings to her legs, darker where the water soaks
// through, the hem torn and dragging; long sleeves that stop short of the wrist; long pale fingers; bare feet with
// long toes. Her hair: very long, black, wet, in clumps; it falls with gravity from her scalp, so it always covers the
// face (standing it is a curtain; bent over the crib it hangs straight down into it). There is NO face: none is drawn.
// Water drips from her hair, fingers and hem all the time (seeded by t).
const LLO = { dress: "#eef0ee", dressS: "#a8b4c0", wet: "#6e8298", hem: "#8a9088", skin: "#bccad6", skinS: "#8494a6", nail: "#4a4a54", hair: "#07070b", hairL: "#3a4660" };
export function llorona(c, st = {}, t = 0) {
  if (!vis(c, st.Z ?? 4)) return { svg: "", hairTips: [] };
  const nvm = !!st.nv, C = {};
  for (const k in LLO) C[k] = nvm ? LLO[k] : mix(T_(LLO[k]), LLO[k], k.startsWith("hair") ? 0.2 : 0.55);   // she keeps her own pale: the cold light is hers
  if (nvm) { C.dress = "#ffffff"; C.dressS = "#d8dcdc"; C.wet = "#9aa0a0"; C.skin = "#f4f4f4"; C.skinS = "#c8c8c8"; }
  const D = DIM.llo, pose = st.pose ?? "stand", u = clamp(st.u ?? 1);
  let rs = { ...st };
  if (pose === "bend") rs.lean = (st.lean ?? 40) * u;
  if (pose === "stand") rs.lean = (st.lean ?? 4);
  if (pose === "step") { rs.walk = u * DIM.llo.stride / 100 * 0.42; }
  let R = rig(rs, D);
  const hands = { ...(st.hands || {}) };
  if (st.reach && st.handAt) hands.near = [lerp(R.U(R.arms[0].hand)[0], st.handAt[0], clamp(st.reach)), lerp(R.U(R.arms[0].hand)[1], st.handAt[1], clamp(st.reach))];
  if (pose === "bend") { const sf = R.U(R.arms[1].sh); hands.far = hands.far ?? [sf[0] + 3, sf[1] + D.armU + D.armF - 8]; if (!hands.near) { const sn = R.U(R.arms[0].sh); hands.near = [sn[0] + 4, sn[1] + D.armU + D.armF - 8]; } }
  R = rig({ ...rs, hands }, D);
  let g = "";
  const sway = Math.sin(t * 0.7) * 1.2;
  // far arm
  const armOf = (A, far, hp) => armDraw(A, { skin: far ? C.skinS : C.skin, skinS: C.skinS }, { col: far ? C.dressS : C.dress, cuffCol: far ? C.dressS : C.wet, wU: 7.6, wF: 6.4, hand: st.handSize ?? 9.5, pose: hp ?? "long", sleeve: 0.78 });
  const farArm = armOf(R.arms[1], true);
  let up = "";
  // the gown: a narrow bodice (high neck), a waist that joins the skirt when she bends, the skirt long and heavy with
  // water, the hem torn and dragging; darker where it is soaked through
  const ln0 = R.legs[0], lf = R.legs[1];
  up += `<path d="M-7.6,-163 C-11,-161 -11.6,-154 -11,-146 Q-10.6,-132 -8.6,-122 Q-9.6,-112 -10.6,-102 L10.4,-102 Q9.4,-112 8.4,-122 Q10.4,-132 10.6,-146 C11,-154 10.4,-161 6.8,-163 Q-0.4,-166 -7.6,-163 Z" fill="${C.dress}" ${ik_()}/>` +
    flat(`M3.6,-164 Q10.6,-160 10.6,-146 Q10.4,-132 8.4,-122 Q9.4,-112 10.4,-102 L5.4,-102 Q7,-132 3.6,-164 Z`, C.dressS, `opacity="0.6"`) +
    flat(`M-5.4,-150 Q-1.8,-140 -4.4,-128 Q-7,-122 -5.6,-112 L-8.4,-112 Q-9,-130 -5.4,-150 Z M1.8,-138 Q4.6,-130 2.8,-118 L5.4,-110 Q7.4,-126 1.8,-138 Z`, C.wet, `opacity="0.42"`) +
    `<path d="M-3.4,-163.6 Q0,-160.4 3.4,-163.6 L3.2,-169 L-3.2,-169 Z" fill="${C.skinS}" ${ik_(0.5)}/>` + ln(`M-5.6,-163 Q0,-158.6 5.6,-163`, C.dressS, 0.7) +
    [-150, -140, -130].map((y, i) => ln(`M${-8 + i},${y} q2,6 0,${10 + i}`, C.dressS, 0.45, `opacity="0.6"`)).join("") +
    `<ellipse cx="0" cy="-104" rx="11.2" ry="8.6" fill="${C.dress}" stroke="none"/>`;
  const hemY = -2.5, aN = ln0.ank, aF = lf.ank, kN = ln0.knee, kF = lf.knee, fwd = Math.max(aN[0], aF[0]), bwd = Math.min(aN[0], aF[0]);
  const hx0 = bwd - 13 + sway, hx1 = fwd + 15 + sway;
  const hemPts = Array.from({ length: 15 }, (_, i) => { const v = i / 14, x = lerp(hx0, hx1, v + jit(i * 3.7, 0.02)); return [x, hemY + (i % 2 ? -2 - 7 * hash(i + 7) : 0.6 - 2 * hash(i * 1.3)) + Math.sin(t * 1.1 + i) * 0.5]; });
  const skirtD = `M-11.6,-106 C-13.6,-80 ${n(Math.min(kN[0], kF[0]) - 9)},-60 ${n(Math.min(kN[0], kF[0]) - 10)},-40 Q${n(hx0 + 1)},-18 ${n(hx0)},${n(hemY)} ` + hemPts.map(([x, y]) => `L${n(x)},${n(y)}`).join(" ") + ` Q${n(hx1 - 2)},-22 ${n(Math.max(kN[0], kF[0]) + 9)},-44 C${n(Math.max(kN[0], kF[0]) + 9)},-62 13.6,-80 11.6,-106 Z`;
  // bare feet: only the toes and the front of the foot show under the hem
  const foot = (L, far) => { const a = L.ank, col = far ? C.skinS : C.skin; return `<g transform="translate(${n(a[0])},${n(a[1] + 8)}) rotate(${n(L.rotF)} 0 -6)"><path d="M-4.4,-1 Q-5.6,-6.4 -1.4,-8.4 L4,-7 Q11,-3.6 16.4,-2 Q18.4,-0.6 16.6,0.4 L-3.6,0.4 Z" fill="${col}" ${ik_(0.55)}/>` + [10.4, 12.6, 14.6, 16.4].map((x, i) => ln(`M${n(x)},${n(-2.6 + i * 0.5)} l1.4,${n(1.6 - i * 0.2)}`, C.skinS, 0.45)).join("") + `</g>`; };
  const feet = foot(lf, true) + foot(ln0, false);
  const lowerSkirt = `<path d="${skirtD}" fill="${C.dress}" ${ik_()}/>` +
    flat(`M${n(kF[0] + 1)},-60 Q${n(kF[0] + 7)},-30 ${n(hx1 - 3)},${hemY - 3} L${n(hx1 - 9)},${hemY - 2} Q${n(kF[0] + 1)},-30 ${n(kF[0] + 1)},-60 Z`, C.dressS, `opacity="0.7"`) +
    ln(`M${n(kN[0] - 1)},-70 Q${n(kN[0] + 1)},-36 ${n(aN[0])},${hemY - 6}`, C.dressS, 0.7, `opacity="0.7"`) + ln(`M2,-100 Q4,-60 ${n(lerp(hx0, hx1, 0.6))},${hemY - 4}`, C.dressS, 0.6, `opacity="0.6"`) +
    flat(`M${n(hx0 + 1)},${hemY - 26} ` + hemPts.map(([x, y], i) => `L${n(x)},${n(y - 4 - 16 * hash(i * 3.3) - (i % 3 ? 10 : 0))}`).join(" ") + ` L${n(hx1 - 1)},${hemY - 2} ` + hemPts.slice().reverse().map(([x, y]) => `L${n(x)},${n(y - 0.6)}`).join(" ") + " Z", C.wet, `opacity="0.55"`) +
    flat(`M-8,-100 Q-6,-80 -9,-58 Q-6,-50 -4,-58 Q-3,-78 -5,-100 Z M4,-98 Q8,-70 5,-40 L8,-42 Q10,-70 7,-98 Z`, C.wet, `opacity="0.32"`);
  // head + hair: computed in the final frame so the hair hangs with gravity; nothing of a face is ever drawn
  const tiltA = (pose === "bend" ? 24 * u : 6) + (st.tilt || 0) * 30, neck = [0, -D.neck], hc0 = [2, -D.head];
  const lean = R.lean, hcU = R.U(rot(hc0, neck, tiltA)), ah = lean + tiltA, rx = 9.2, ry = 11.4;
  const HP = (a, rr = 1) => { const p = [Math.cos(a) * rx * rr, Math.sin(a) * ry * rr]; return rot([hcU[0] + p[0], hcU[1] + p[1]], hcU, ah); };
  const headBlob = "M" + Array.from({ length: 24 }, (_, i) => { const a = i / 24 * Math.PI * 2, q = HP(a, 1.02 + (Math.sin(a) < -0.2 ? 0.05 * Math.sin(i * 2.7) : 0)); return `${n(q[0])},${n(q[1])}`; }).join(" L") + " Z";
  // the hair: wet ropes. Each rope: a root on the scalp, out to the side of the skull, then it falls straight down
  // (gravity, final frame). Near the head the ropes lie together as one heavy curtain (a sheet under them); lower
  // down they split into separate ropes of different length, tapering, with water running down them.
  // st.hairTo = local y where the longest rope ends (else Lh below the skull), st.groundY = the floor.
  const groundY = (st.groundY ?? 0) - 2, Lh = st.hairLen ?? 118, tips = [], sheen = nvm ? "#b8c8d8" : mix(C.hairL, "#c8d8f0", 0.4);
  const rope = (i, xs, rootA, f, w, sw, top) => { const root = HP(rootA, 0.88), side = [xs, Math.max(root[1] + 3, hcU[1] + ry * 0.2)];
    const span = st.hairTo != null ? st.hairTo - side[1] : Lh, fall = Math.min(groundY, side[1] + span * f), sp = side[1] + Math.min(span * 0.34, (fall - side[1]) * 0.6), swayI = Math.sin(t * 0.8 + i * 0.7) * sw;
    const pts = [root, [lerp(root[0], xs, 0.7), lerp(root[1], side[1], 0.55)], side, [xs + swayI * 0.3, sp], [xs + swayI * 0.6 + jit(i, 1.4), lerp(sp, fall, 0.55)], [xs + swayI + jit(i + 9, 2), fall]];
    tips.push({ q: pts[5], f }); return { pts, w, top }; };
  const back = [], front = [];
  const fB = [0.8, 0.96, 0.7, 1.0, 0.86, 0.74], fF = [0.6, 0.86, 1.0, 0.7, 0.92, 0.56, 0.78];
  for (let i = 0; i < 6; i++) { const v = i / 5; back.push(rope(i, hcU[0] + lerp(-rx * 1.2, rx * 0.25, v), lerp(-Math.PI * 1.05, -Math.PI * 0.6, v), fB[i] * 0.95, 5.4 + 1.4 * hash(i * 2.3), 1.4)); }
  for (let i = 0; i < 7; i++) { const v = i / 6; front.push(rope(i + 20, hcU[0] + lerp(-rx * (pose === "bend" ? 0.75 : 0.35), rx * 1.22, v), lerp(-Math.PI * 0.62, Math.PI * 0.05, v), fF[i], 5.2 + 1.6 * hash(i * 4.3), 1.0)); }
  const drawR = (list, sh) => { let o2 = "";
    // the curtain: one sheet from the skull to the split
    const L2 = list[0].pts, R2 = list[list.length - 1].pts;
    o2 += `<path d="M${n(L2[1][0])},${n(L2[1][1])} L${n(L2[2][0] - 1)},${n(L2[2][1])} L${n(L2[3][0] - 1.5)},${n(L2[3][1] + 2)} ` + list.map((r2) => `L${n(r2.pts[3][0])},${n(r2.pts[3][1] + 4)}`).join(" ") + ` L${n(R2[3][0] + 1.5)},${n(R2[3][1] + 2)} L${n(R2[2][0] + 1)},${n(R2[2][1])} L${n(R2[1][0])},${n(R2[1][1])} Z" fill="${C.hair}" stroke="${C.hair}" stroke-width="0.8"/>`;
    list.forEach((r2, i) => { o2 += `<path d="${ribbon(r2.pts, [r2.w * 0.9, r2.w * 1.2, r2.w * 1.3, r2.w * 1.15, r2.w * 0.7, 0.45])}" fill="${C.hair}" stroke="${C.hair}" stroke-width="0.5"/>`; });
    // the cold sheen down a few ropes + water running down them
    list.forEach((r2, i) => { if (!sh || i % 2 === 0) return; const q = r2.pts; o2 += ln(spline([[q[2][0] + 1, q[2][1] + 2], [q[3][0] + 1.2, q[3][1]], [q[4][0] + 0.8, q[4][1]]], false), sheen, 0.45, `opacity="${n(0.55 + 0.25 * hash(i * 7))}"`);
      const ph = frac(t * 0.5 + hash(i * 3.1)), y = lerp(q[3][1], q[5][1], ph), x = lerp(q[3][0], q[5][0], ph); o2 += ell(x + 0.6, y, 0.55, 0.85, sheen, `opacity="${n(0.8 * Math.sin(ph * Math.PI))}"`); });
    return o2; };
  const hairB = drawR(back, false);
  const hairF = drawR(front, true);
  // the crown: clumps break the outline, two wet arcs follow the skull (not a helmet)
  const crown = `<path d="${headBlob}" fill="${C.hair}" stroke="${C.hair}" stroke-width="0.6"/>` +
    [[-0.95, 0.9], [-0.75, 1.0], [-0.5, 0.95], [-0.25, 0.9]].map(([a, r2], i) => { const q0 = HP(a * Math.PI, 0.95), q1 = HP(a * Math.PI + 0.25, 1.12 + 0.05 * i); return `<path d="M${n(q0[0])},${n(q0[1])} Q${n(q1[0])},${n(q1[1])} ${n(HP(a * Math.PI + 0.5, 1.0)[0])},${n(HP(a * Math.PI + 0.5, 1.0)[1])} Z" fill="${C.hair}"/>`; }).join("") +
    ln(`M${n(HP(-Math.PI * 0.9, 0.78)[0])},${n(HP(-Math.PI * 0.9, 0.78)[1])} Q${n(HP(-Math.PI * 0.62, 0.92)[0])},${n(HP(-Math.PI * 0.62, 0.92)[1])} ${n(HP(-Math.PI * 0.35, 0.8)[0])},${n(HP(-Math.PI * 0.35, 0.8)[1])}`, sheen, 0.7, `opacity="0.6"`) +
    ln(`M${n(HP(-Math.PI * 0.8, 0.5)[0])},${n(HP(-Math.PI * 0.8, 0.5)[1])} Q${n(HP(-Math.PI * 0.55, 0.62)[0])},${n(HP(-Math.PI * 0.55, 0.62)[1])} ${n(HP(-Math.PI * 0.3, 0.52)[0])},${n(HP(-Math.PI * 0.3, 0.52)[1])}`, sheen, 0.45, `opacity="0.45"`);
  let hd = crown + hairF;
  // v6: st.scream 0..1 (the in-room scream, profile): at the front-low edge of the head a narrow pale edge of jaw shows
  // through the wet hair and drops away, leaving a black opening; two ropes stay across it. No lips, teeth, eyes.
  const scr = clamp(st.scream || 0);
  if (scr > 0.01) { const dj = 6.5 * scr, J = (a, rr, dy = 0) => { const q = HP(a, rr); return [q[0], q[1] + dy]; };
    const top = [J(0.05, 1.04), J(0.35, 1.06), J(0.7, 1.0)], jaw = [J(0.25, 1.02, dj * 0.6), J(0.65, 1.04, dj), J(1.05, 0.94, dj * 0.7), J(1.35, 0.85, dj * 0.3)];
    hd += `<path d="M${n(top[0][0])},${n(top[0][1])} Q${n(top[1][0] + 2)},${n(top[1][1])} ${n(top[2][0])},${n(top[2][1])} L${n(jaw[2][0])},${n(jaw[2][1])} Q${n(jaw[1][0] + 2)},${n(jaw[1][1] + 1)} ${n(jaw[0][0])},${n(jaw[0][1])} Z" fill="#000000"/>`;
    hd += `<path d="M${n(jaw[0][0])},${n(jaw[0][1])} Q${n(jaw[1][0] + 2.4)},${n(jaw[1][1] + 1.6)} ${n(jaw[2][0])},${n(jaw[2][1])} Q${n(jaw[3][0] + 1)},${n(jaw[3][1] + 1)} ${n(jaw[3][0])},${n(jaw[3][1])} Q${n(jaw[1][0])},${n(jaw[1][1] + 0.4)} ${n(jaw[0][0])},${n(jaw[0][1])} Z" fill="${C.skin}" stroke="${C.skinS}" stroke-width="0.3"/>`;
    hd += ln(`M${n(top[0][0] - 1)},${n(top[0][1] - 3)} Q${n(top[1][0] + 1)},${n(top[1][1] + 4)} ${n(jaw[1][0] - 1)},${n(jaw[1][1] + 7)}`, C.hair, 1.6) + ln(`M${n(top[1][0] - 2)},${n(top[1][1] - 4)} Q${n(top[2][0] + 1)},${n(top[2][1] + 3)} ${n(jaw[2][0] + 0.5)},${n(jaw[2][1] + 8)}`, C.hair, 1.3); }
  const UG = (x) => `<g transform="translate(0,${n(R.bob)}) rotate(${n(R.lean)} 0 ${n(R.hipY - R.bob)})">${x}</g>`;
  // the waist: one smooth back line from the skirt into the bent bodice (no hinge)
  const Uq = (x, y) => { const q = R.U([x, y]); return `${n(q[0])},${n(q[1])}`; };
  const waist = R.lean > 3 ? `<path d="M-13.2,-74 C-13.4,-92 ${Uq(-12.6, -98)} ${Uq(-10.4, -112)} L${Uq(-8.6, -122)} L${Uq(9, -116)} L${Uq(10.4, -102)} C12.4,-98 13.4,-86 13.2,-74 Z" fill="${C.dress}"/>` + ln(`M-13.2,-74 C-13.4,-92 ${Uq(-12.6, -98)} ${Uq(-10.4, -112)} L${Uq(-8.6, -122)}`, INK, 0.6) +
    flat(`M-8,-80 C-8,-92 ${Uq(-8, -100)} ${Uq(-6, -114)} L${Uq(-3, -114)} C${Uq(-5, -100)} -5,-92 -5,-80 Z`, C.dressS, `opacity="0.45"`) : "";
  // shoulders: a clear shoulder line, narrow back, the blades under the wet cloth
  const shoulders = `<path d="M-9.6,-160 Q-4,-166 6.4,-164 Q10.6,-162 10.8,-156" fill="none" stroke="${C.dressS}" stroke-width="0.9" opacity="0.8"/>` + flat(`M-9.4,-150 Q-6,-158 -1,-152 Q-4,-146 -9.4,-150 Z`, C.wet, `opacity="0.35"`) + ell(-6.2, -161, 4.6, 3.2, C.dress, ik_(0.5));
  const nearArm = UG(armOf(R.arms[0], false, st.handPose));
  g += hairB + (st.oneArm ? "" : UG(farArm)) + feet + lowerSkirt + waist + UG(up + shoulders);
  g += hd + (st.split ? "" : nearArm);
  // drips: from rope tips, fingertips and the hem, falling to the floor (seeded, loop by t)
  if ((st.drip ?? 1) > 0.02) {
    const src = [...tips.filter((_, i) => i % 3 === 1).map((q) => q.q), R.U(R.arms[0].hand), R.U(R.arms[1].hand), [hemPts[3][0], hemPts[3][1]], [hemPts[9][0], hemPts[9][1]]];
    src.forEach((q, i) => { const per = 0.9 + 0.7 * hash(i * 5.1), ph = frac(t / per + hash(i * 2.3)), y1 = groundY + 2; if (q[1] < y1 - 2) g += drop(q[0], q[1], y1, ph * 1.35, 1.1, nvm ? "#ffffff" : "#cfe2f4"); });
  }
  // the wet pool spreading round her feet
  if ((st.pool ?? 0) > 0.02) { const pr = 34 * st.pool; g = `<path d="${blob(Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2, r2 = pr * (0.8 + 0.35 * hash(i * 3.3)); return { x: Math.cos(a) * r2 + 6, y: Math.sin(a) * r2 * 0.22 - 1 }; }))}" fill="${nvm ? "#050806" : "#101826"}" opacity="0.75"/>` + ln(`M${n(-pr * 0.5)},${n(-pr * 0.12)} Q6,${n(-pr * 0.3)} ${n(pr * 0.8)},${n(-pr * 0.1)}`, nvm ? "#d8f0dc" : "#bcd6f0", 0.8, `opacity="0.7"`) + g; }
  const w = wrap(c, st, g, st.size ?? 1);
  const gl = st.glow ?? 0.7, mid = w.S(R.U([0, -110])[0], R.U([0, -110])[1]);
  const aura = gl > 0.02 ? (nvm ? glow(mid.x, mid.y, 110 * w.k, "ghostg", 0.55 * gl) : lightBlobs(mid.x, mid.y, [120 * w.k, 85 * w.k, 55 * w.k], LIGHT.ghost, [0.05, 0.06, 0.07].map((a) => a * gl), 17, 1.5)) : "";
  const arm = st.split ? `<g transform="${place(w.p)} scale(${n(w.d * (st.size ?? 1) * 1000) / 1000},${n(st.size ?? 1)})">${nearArm}</g>` : "";
  return { svg: aura + w.svg, arm, p: w.p, k: w.k, hairTips: tips.map((q) => ({ ...w.S(q.q[0], q.q[1]), f: q.f })), hand: w.S(...R.U(R.arms[0].hand)), head: w.S(hcU[0], hcU[1]), shoulder: w.S(...R.U(R.arms[0].sh)), rig: R, local: (x, y) => ({ x: (x - w.p.x) / (w.k * w.d * (st.size ?? 1)), y: (y - w.p.y) / (w.k * (st.size ?? 1)) }) };
}

// LA LLORONA CLOSE (the NV push-in, L02 / L19): head and shoulders from the front, the head turned toward the lens
// (o.turn deg). The hair covers everything: a heavy curtain from the crown that splits into wet ropes over the
// shoulders; between two ropes at eye height a black gap with ONE small white glint in it: no features, ever. Water
// runs down the ropes and drips off. Screen space: (x, y) = the middle of the head, k px per cm. o { nv, turn, t }
export function lloronaClose(x, y, k, o = {}) {
  // v5: o.scream 0..1 (the recoil-scream, L41): the head snaps back and up, the ropes fling outward, and between the
  // two middle ropes a tall black opening tears open low on the head (the mouth: a hole in the hair, rimmed only by wet
  // sheen; no lips, no teeth, no skin), cold breath and spray blast out of it; no eye glint while she screams.
  const sc = clamp(o.scream || 0);
  if (sc > 0) { y -= 6 * k * sc; }
  const nv = !!o.nv, t = o.t || 0, turn = (o.turn ?? 10) - 16 * sc, dress = nv ? "#ffffff" : "#eef0ee", dressS = nv ? "#c8cccc" : "#a8b4c0", wet = nv ? "#8a9090" : "#6e8298", hair = nv ? "#050806" : "#07070b", sheen = nv ? "#c8d8d0" : "#9ab0d0";
  let s = `<g transform="translate(${n(x)},${n(y)}) scale(${n(k)})">`;
  // shoulders and the high-necked gown, soaked through in patches
  s += `<path d="M-30,70 Q-30,34 -22,26 Q-14,20 -7,17 L-6,11 L6,11 L7,17 Q14,20 22,26 Q30,34 30,70 Z" fill="${dress}" ${ik_(0.35)}/>` +
    flat(`M8,18 Q20,22 26,32 Q30,44 30,70 L18,70 Q20,40 8,18 Z`, dressS, `opacity="0.6"`) + flat(`M-20,30 Q-16,44 -18,60 L-24,62 Q-26,44 -20,30 Z M2,34 Q6,48 3,66 L8,66 Q11,48 6,34 Z`, wet, `opacity="0.45"`) +
    ln(`M-7,17 Q0,21 7,17`, dressS, 0.4) + [[-14, 34], [-2, 40], [12, 36]].map(([fx, fy]) => ln(`M${fx},${fy} q1.4,10 0,20`, dressS, 0.3, `opacity="0.7"`)).join("");
  // the head, turned (only hair is ever seen)
  // v6f (Sol r2 #8): o.yaw 0..1: 0 = bowed, turned three-quarter toward the baby (right, down), 1 = square to the lens; the head
  // turns on a FIXED neck pivot (0, 11): a horizontal squash + a bow, never a sideways tilt of the hair
  const yw = o.yaw, ysm = yw == null ? null : yw * yw * (3 - 2 * yw);
  s += yw == null ? `<g transform="rotate(${n(turn)})">` : `<g transform="translate(0,11) rotate(${n(lerp(16, 0, ysm))}) scale(${n(lerp(0.66, 1, ysm))},1) translate(${n(lerp(3, 0, ysm))},-11)">`;
  s += ell(0, -1, 10.6, 13.6, hair);
  // the ropes: from the crown down over the face and the shoulders, each its own length; a gap at eye height
  const ropes = [[-12.5, 64, 3.6], [-9.4, 80, 3.8], [-6.2, 58, 3.6], [-3, 90, 3.4], [3.6, 84, 3.4], [6.6, 62, 3.8], [9.6, 76, 3.6], [12.6, 54, 3.4]];
  let body = "";
  ropes.forEach(([rx, L, w], i) => { const fl = 1 + sc * (0.5 + 0.5 * hash(i * 1.7)) * (Math.abs(rx) < 5 ? 1.6 : 1), sw = Math.sin(t * 0.7 + i) * 0.8 + sc * Math.sin(t * 23 + i * 2.1) * 1.4, top = [rx * 0.35, -14.4], side = [rx * 1.02, -4], low = [rx * 1.15 * fl + sw * 0.4, 20 - 4 * sc], tip = [rx * 1.25 * fl * fl + sw, L - 14 - 10 * sc * hash(i)];
    body += `<path d="${ribbon([top, side, [rx * 1.06, 8], low, tip], [w * 0.8, w * 1.25, w * 1.3, w * 1.1, 0.5])}" fill="${hair}" stroke="${hair}" stroke-width="0.4"/>`; });
  // the curtain behind the ropes (no skin shows anywhere) down to the split
  body = `<path d="M-11,-10 Q-14,4 -14.6,22 L14.6,22 Q14,4 11,-10 Q0,-17 -11,-10 Z" fill="${hair}"/>` + body;
  s += body;
  // the gap: two ropes part a little at eye height; inside it is black, and one small white glint
  // o.gap 0..1 (Sol R1 #2): the ropes part DURING the turn and the glint shows only once they have (gap > 0.5)
  const gp = clamp(o.gap ?? 1) * (1 - sc), gw = 0.15 + 0.85 * gp, ga = clamp((gp - 0.5) * 2);
  s += `<path d="M0.2,-6.2 Q${n(0.2 + 1.4 * gw)},-1 0.4,4.8 Q${n(0.2 - 1.0 * gw)},-1 0.2,-6.2 Z" fill="#000000"/>` + ln(`M${n(0.2 - 0.8 * gw)},-6 Q${n(0.2 - 1.4 * gw)},-1 ${n(0.2 - 0.6 * gw)},4.6`, sheen, 0.22, `opacity="0.8"`) + ln(`M${n(0.2 + 0.8 * gw)},-6 Q${n(0.2 + 2 * gw)},-1 ${n(0.2 + gw)},4.6`, sheen, 0.22, `opacity="0.8"`) +
    `<ellipse cx="0.55" cy="-1.4" rx="0.28" ry="1.15" fill="#ffffff" opacity="${n(ga)}"/>` + `<ellipse cx="0.55" cy="-1.4" rx="0.9" ry="2.2" fill="#ffffff" opacity="${n(0.14 * ga)}"/>`;
  if (sc > 0.02) {
    // the mouth: a tall black tear in the hair between the middle ropes, from just under the eye gap to the chin line
    const mh = 4 + 16 * sc, mw = 2 + 5.5 * sc, my0 = 4.5, my1 = my0 + mh, wob2 = 0.6 * Math.sin(t * 31);
    const mouth = `M${n(-mw * 0.35)},${n(my0)} Q${n(-mw - wob2)},${n(my0 + mh * 0.45)} ${n(-mw * 0.45)},${n(my1)} Q0,${n(my1 + 2 * sc)} ${n(mw * 0.45)},${n(my1)} Q${n(mw + wob2)},${n(my0 + mh * 0.45)} ${n(mw * 0.35)},${n(my0)} Q0,${n(my0 - 1.2)} ${n(-mw * 0.35)},${n(my0)} Z`;
    s += `<path d="${mouth}" fill="#000000"/>` + `<path d="${mouth}" fill="none" stroke="${sheen}" stroke-width="0.35" opacity="${n(0.85 * sc)}"/>`;
    // two wet strands still hanging across the hole (it is a hole in the hair, not a face)
    s += ln(`M${n(-mw * 0.2)},${n(my0 - 1)} Q${n(-mw * 0.5 + wob2)},${n(my0 + mh * 0.5)} ${n(-mw * 0.15)},${n(my1 + 3)}`, hair, 0.9) + ln(`M${n(mw * 0.3)},${n(my0 - 1)} Q${n(mw * 0.1 - wob2)},${n(my0 + mh * 0.6)} ${n(mw * 0.4)},${n(my1 + 4)}`, hair, 0.7);
    // cold breath pouring out + spray flung off the ropes
    s += `<ellipse cx="0" cy="${n(my1 + 6 + 10 * sc)}" rx="${n(6 + 14 * sc)}" ry="${n(4 + 12 * sc)}" fill="${nv ? "#e8fff0" : "#cfe2f4"}" opacity="${n(0.22 * sc)}" filter="url(#lblur8)"/>`;
    for (let i = 0; i < 14; i++) { const a = -Math.PI * (0.05 + 0.9 * hash(i * 2.3)), r0 = 14 + 6 * hash(i), r = r0 + 30 * sc * (0.4 + 0.6 * frac(t * 2.2 + hash(i * 7.1)));
      s += ell(Math.cos(a) * r * 1.3, 10 + Math.sin(a) * r * 0.8, 0.5, 0.5, nv ? "#ffffff" : "#e6f1ff", `opacity="${n(0.8 * sc * (1 - (r - r0) / (30 * sc + 0.01) * 0.7))}"`); }
  }
  // wet sheen down a few ropes, water running down them, drips falling off the tips
  ropes.forEach(([rx, L, w], i) => { if (i % 2 === 0) s += ln(`M${n(rx * 0.6)},-11 Q${n(rx * 1.06 + 0.6)},2 ${n(rx * 1.14 + 0.5)},${n(Math.min(L - 20, 40))}`, sheen, 0.3, `opacity="${n(0.5 + 0.3 * hash(i))}"`);
    const ph = frac(t * 0.45 + hash(i * 2.9)), yy = lerp(-2, L - 16, ph), xx = rx * lerp(1.04, 1.24, ph); s += ell(xx + 0.4, yy, 0.45, 0.8, sheen, `opacity="${n(0.85 * Math.sin(ph * Math.PI))}"`);
    const dp = frac(t * 0.9 + hash(i * 5.3)); s += drop(rx * 1.25, L - 13, L + 30, dp * 1.3, 0.35, nv ? "#ffffff" : "#cfe2f4"); });
  s += `</g>`;
  return s + `</g>`;
}

// HER AT THE CRIB, in the real room (v5 climax: L23 door reveal, L38-L41). The bend pose at NURSERY.her: the near hand
// grips the front rail left of the rosary, the longest wet rope ends just above Mateo's face; any camera, colour or IR.
// o { nv, tilt 0..1, grip 0..1, reach 0..1 (the near hand leaves the rail and comes down INTO the crib over his chest;
//   it stops ~14 cm above the blanket: threat, never contact), touch 0..1 (instead the hand goes along the rail to the
//   beads: fingertips on the medal at 1), recoil 0..1 (she jerks upright and back: lean 40 -> -8, 0.22 m back, head
//   thrown back, the near hand flung up), drip 0..1 (drops from the rope tips onto the blanket; pair with nursery
//   blanketWet), glow, babyK (as the nursery's), scream 0..1 (v6: with recoil, the head up in profile, the jaw drops:
//   llorona st.scream), stick 0..1 (v6: wet hair clumps stuck across the rail, released by the recoil), dx (m, default 0.1: her ropes hang over his blanket, not his face), lean (deg, 46) }
// -> { back (draw right after the room's back), front (after the room's front: the near arm while its hand is above
//   the rail, the drops), head, hand, tips }. Ease reach / touch / recoil yourself.
export function lloronaCrib(c, t = 0, o = {}) {
  const K = NURSERY, Cr = K.crib, nvm = !!o.nv, rc = clamp(o.recoil || 0), mz = (Cr.z0 + Cr.z1) / 2;
  const rp = P(c, K.rosaryX - 0.1, Cr.yR + 0.075, Cr.z0), inC = P(c, Cr.x0 + 0.8, Cr.yM + 0.24, mz), ro = P(c, K.rosaryX - 0.03, Cr.yR + 0.05, Cr.z0 - 0.01), tipW = P(c, Cr.x0 + 0.5, Cr.yM + 0.2, mz);
  const X0 = K.her.X + (o.dx ?? 0.1), ln0 = o.lean ?? 46;
  const base = { X: X0 - 0.22 * rc, Z: K.her.Z + 0.06 * rc, dir: 1, pose: "bend", u: 1, lean: lerp(ln0, -8, rc), tilt: lerp(o.tilt ?? 0, -0.7, rc), nv: nvm ? 1 : 0, glow: o.glow ?? (nvm ? 0 : 0.8), drip: 0, pool: 0.5, split: 1, oneArm: 1, handPose: "rail", handSize: 11 };
  const p0 = llorona(c, { ...base, X: X0, Z: K.her.Z, lean: ln0, tilt: o.tilt ?? 0 }, t), probe = rc > 0 ? llorona(c, base, t) : p0;
  const L0 = p0.local, Lp = probe.local, hl = Lp(rp.x, rp.y), ic = Lp(inC.x, inC.y), rl = Lp(ro.x, ro.y), sh = Lp(probe.shoulder.x, probe.shoulder.y);
  const gr = clamp(o.grip || 0), rch = clamp(o.reach || 0), tch = clamp(o.touch || 0);
  let ha = [hl.x - 2, hl.y - 9 + 2.5 * gr];
  ha = [lerp(ha[0], ic.x, rch), lerp(ha[1], ic.y, rch) - 10 * Math.sin(rch * Math.PI)];   // over the rail, then down
  ha = [lerp(ha[0], rl.x - 4, tch), lerp(ha[1], rl.y - 3, tch)];
  ha = [lerp(ha[0], sh.x - 8, rc), lerp(ha[1], sh.y + 34, rc)];   // the arm jerks back down to her side (her profile stays clear)
  // the ropes keep their length: they rise with the head when she straightens
  const ht0 = L0(tipW.x, tipW.y).y, dH = Lp(probe.head.x, probe.head.y).y - L0(p0.head.x, p0.head.y).y;
  const H2 = llorona(c, { ...base, reach: 1, handAt: ha, scream: o.scream, hairTo: ht0 + dH - 30 * rc, handPose: rch > 0.3 || rc > 0.3 ? "long" : "rail", handSize: 11 + 0.8 * gr }, t);
  const railY = rp.y, inside = rch > 0.5 && H2.hand.y > railY;
  let drops = "";
  const dr = clamp(o.drip ?? 1);
  if (dr > 0.01) { const bp = P(c, Cr.x0 + 0.62, Cr.yM + 0.03, mz), k2 = bp.s / 100 * (o.babyK ?? 1), yb = bp.y - 7 * k2;
    const fx = bp.x - 4 * k2;   // drops only land on the blanket, right of his face (never on him)
    H2.hairTips.forEach((q, i) => { if (q.f < 0.7 || q.y > yb - 4 || q.x < fx) return; const per = 1.1 + 0.6 * hash(i * 5.1), ph = frac(t / per + hash(i * 2.3)); drops += drop(q.x, q.y, yb + 3 * k2 * hash(i), ph * 1.35, bp.s / 100 * 0.9, nvm ? "#ffffff" : "#cfe2f4"); }); }
  // v6 (Sol): o.stick 0..1 = two clumps of wet hair lie stuck across the rail top by her hand (dark, glossy); they peel
  // up and away with the recoil
  let stuck = "";
  const sk = 0 * clamp(o.stick ?? 0) * (1 - clamp(rc * 2.5));   // v6b: the rail clumps read as glitches at phone size: off (o.stick is accepted and ignored)
  if (sk > 0.01) { const hk = rp.s / 100, hairC = nvm ? "#050806" : "#07070b", shn = nvm ? "#c8d8d0" : "#9ab0d0";
    // v6b: each clump = a flat wet ribbon from her head down onto the rail top, lying along it, then hanging over the
    // rail's front edge in a tapered point with a drop on it (no thin strokes)
    [[0.06, 0.13, 3.2, 9], [0.15, 0.22, 2.6, 7]].forEach(([d0, d1, w, hang], i) => { const a = P(c, K.rosaryX - 0.1 + d0, Cr.yR + 0.075, Cr.z0), b2 = P(c, K.rosaryX - 0.1 + d1, Cr.yR + 0.075, Cr.z0);
      const top = { x: lerp(a.x, H2.head.x, 0.3), y: lerp(a.y, H2.head.y, 0.3) }, e2 = [lerp(a.x, b2.x, sk), lerp(a.y, b2.y, sk)], tipP = [e2[0] + 1.5 * hk, e2[1] + hang * hk * sk];
      const pts = [[top.x, top.y], [lerp(top.x, a.x, 0.7) - 1.5 * hk, lerp(top.y, a.y, 0.7)], [a.x, a.y - 0.6 * hk], [lerp(a.x, e2[0], 0.6), lerp(a.y, e2[1], 0.6) - 0.4 * hk], [e2[0], e2[1] + 1.2 * hk], tipP];
      stuck += `<path d="${ribbon(pts, [w * 1.1, w * 1.2, w * 1.3, w * 1.2, w * 0.9, 0.3].map((v) => v * hk))}" fill="${hairC}" opacity="${n(sk)}"/>` +
        ln(`M${n(pts[1][0] + 0.4 * hk)},${n(pts[1][1])} Q${n(a.x + 0.3 * hk)},${n(a.y - 1.2 * hk)} ${n(pts[3][0])},${n(pts[3][1] - 0.5 * hk)}`, shn, Math.max(0.8, 0.45 * hk), `opacity="${n(0.75 * sk)}"`) +
        drop(tipP[0], tipP[1], tipP[1] + 30 * hk, frac(t * 0.8 + i * 0.4) * 1.3, Math.max(0.6, hk * 0.5), nvm ? "#ffffff" : "#cfe2f4"); }); }
  return { back: H2.svg + (inside ? H2.arm : ""), front: (inside ? "" : H2.arm) + stuck + drops, head: H2.head, hand: H2.hand, tips: H2.hairTips, rig: H2 };
}
// HER EXIT through the cracked window (v5, L42), in a camera that sees the nursery window. u 0..1: 0-0.35 she goes
// from the crib end to the window (walk, back to us), 0.35-0.7 her whole shape pours into the sash gap like water
// (squashed toward the gap line, stretched along it, the hem last), 0.7-1 outside: a pale streak drops beyond the glass
// into the wash band with a splash glint. o { open (the sash, as the nursery), nv } -> svg (draw after the room's
// back: the curtains are in the back, so she passes in front of them; the room's front stays in front of her)
export function lloronaExit(c, t, u, o = {}) {
  // v6f: she walks to the window (back to us), then goes OUT through the LOWER opening (the gap between the sill and the raised sash)
  // head first: the figure is clipped to that opening, so only the slice of her that is passing through shows (head, shoulders, the
  // dress, the hem last); the sill and the sash occlude what is not through yet / has already gone. A splash ring far below.
  const K = NURSERY, Wn = K.window, b = board(c, 0, 0, K.z), mid = (Wn.y0 + Wn.y1) / 2, lift = clamp(o.open ?? 0.15) * (mid - Wn.y0 - 0.02);
  const wu = clamp(u / 0.35), pu = clamp((u - 0.35) / 0.5), ou = clamp((u - 0.85) / 0.15), id = "lx" + (UID++);
  const X = lerp(K.her.X - 0.22, (Wn.x0 + Wn.x1) / 2 + 0.05, wu), Z = lerp(K.her.Z + 0.06, K.z - 0.22, wu);
  const ox0 = b.x(Wn.x0), ox1 = b.x(Wn.x1), oy0 = b.y(Wn.y0 + lift), oy1 = b.y(Wn.y0), oc = [(ox0 + ox1) / 2, (oy0 + oy1) / 2];
  let s = "";
  if (pu < 1) {
    const fig = llorona(c, { X, Z, dir: -1, pose: "walk", walk: Math.hypot(X - K.her.X, Z - K.her.Z), nv: o.nv ? 1 : 0, glow: 0.9, drip: 1, groundY: 0 }, t);
    const hp = P(c, X, 1.6, Z), fp = P(c, X, 0.05, Z), e1 = pu * pu * (3 - 2 * pu), m = clamp(pu / 0.3), m2 = m * m * (3 - 2 * m);
    const A = [lerp(hp.x, fp.x, e1), lerp(hp.y, fp.y, e1)], T = [lerp(A[0], oc[0], m2), lerp(A[1], oc[1] - 6 * pu, m2)], sc = lerp(1, 0.55, m2) * lerp(1, 0.7, e1), sx = lerp(1, 0.8, m2);
    const q = clamp(pu * 4), cl = { x: lerp(0, ox0, q), y: lerp(0, oy0, q), w: lerp(W, ox1 - ox0, q), h: lerp(H, oy1 - oy0, q) };
    s += `<clipPath id="${id}"><rect x="${n(cl.x)}" y="${n(cl.y)}" width="${n(cl.w)}" height="${n(cl.h)}"/></clipPath>`;
    s += `<g clip-path="url(#${id})" opacity="${n(1 - 0.8 * clamp((pu - 0.85) / 0.15))}"><g transform="translate(${n(T[0])},${n(T[1])}) scale(${n(sx * sc)},${n(sc)}) translate(${n(-A[0])},${n(-A[1])})">${fig.svg}</g></g>`;
  }
  if (ou > 0) { const hx = (ox0 + ox1) / 2, hy = oy1 + b.k * 0.05; s += ell(hx, hy, b.k * (0.05 + 0.2 * ou), b.k * (0.012 + 0.04 * ou), "none", `stroke="#e6f1ff" stroke-width="${n(Math.max(1.5, b.k * 0.01))}" opacity="${n(0.8 * (1 - ou))}"`); }
  return s;
}

// HER HAND, CLOSE (v6b, screen space): long cold fingers that bend at two joints, wet highlights (no bone lines). The
// group is placed so the INDEX FINGERTIP sits on (tx, ty); rot deg turns the whole hand (0 = the forearm runs in from
// the left, the fingers point right and curl down). k px per cm. o { bend 0..1 (the index + middle hook at both joints),
// dark (v6c: backlit), curl 0..1 (ring + pinky fold in), point 0..1 (the middle folds in too: one reaching finger), spread (deg between fingers), t, sleeve (colour), drip 0..1 (a drop off the index) }
export function clawHand(tx, ty, rot, k, o = {}) {
  const t = o.t || 0, bd = clamp(o.bend ?? 0.5), cl = clamp(o.curl ?? 0.7), spr = o.spread ?? 0, pnt = clamp(o.point ?? 0);   // point 1: only the index reaches (the middle folds in with the others)
  const dk = !!o.dark;   // v6c: backlit (a dark hand, the wet highlights become the cold rim)
  const sk = dk ? "#1c2434" : "#d6e6f6", skS = dk ? "#0c1018" : "#8aa0bc", skD = dk ? "#0a0e16" : "#6a7e98", nail = dk ? "#04060a" : "#46505e", wetL = dk ? "#c4dcff" : "#ffffff", slv = o.sleeve ?? (dk ? "#161d2c" : "#e4eaf0"), slvS = dk ? "#0d121c" : "#8a9cb4";
  // [knuckle y, segment lengths, base angle, bend at joint 1, bend at joint 2, width]
  const F = [[3.5, [4.8, 3.4, 2.8], 10 + spr * 1.5, 38 + 52 * cl, 46 + 40 * cl, 1.3], [1.2, [6.4, 4.4, 3.4], 5 + spr * 0.5, 28 + 54 * cl, 34 + 46 * cl, 1.5],
    [-1.1, [7.2, 5.0, 3.8], 0 - spr * 0.5, lerp(12 + 34 * bd, 30 + 50 * cl, pnt), lerp(16 + 36 * bd, 40 + 44 * cl, pnt), 1.55], [-3.3, [6.8, 4.7, 3.7], -5 - spr * 1.5, 10 + 30 * bd, 14 + 34 * bd, 1.5]];
  const fk = ([y0, L, a0, b1, b2]) => { const pts = [[10, y0]], ang = [a0, a0 + b1, a0 + b1 + b2]; let p = pts[0];
    L.forEach((l, i) => { const a = ang[i] * Math.PI / 180; p = [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l]; pts.push(p); }); return { pts, ang }; };
  const fingers = F.map((f) => ({ ...fk(f), w: f[5] * (dk ? 0.72 : 1) }));   // backlit: thinner, longer-looking
  const tip = fingers[3].pts[3];
  let s = `<g transform="translate(${n(tx)},${n(ty)}) rotate(${n(rot)}) scale(${n(k)}) translate(${n(-tip[0])},${n(-tip[1])})">`;
  // the soaked sleeve, out of frame to the left (she is never a detached hand)
  s += `<path d="M-120,-8 L-24,-7 Q-8,-6.6 -1.4,-5 L-1.4,5 Q-8,6.6 -24,7.2 L-120,8.6 Z" fill="${slv}" ${ik_(0.3)}/>` + flat(`M-120,3 L-24,3.4 Q-10,4 -1.4,4.6 L-1.4,5 Q-8,6.6 -24,7.2 L-120,8.6 Z`, slvS, `opacity="0.55"`) +
    ln(`M-60,-6 Q-40,-3 -22,-5.6 M-50,5 Q-34,2 -16,4.6`, slvS, 0.3, `opacity="0.7"`) + ln(`M-100,-7.2 L-26,-6.4`, wetL, 0.35, `opacity="0.5"`);
  const finger = (f, shade) => { const q = f.pts, col = shade ? mix(sk, skD, 0.3) : sk;
    let g = `<path d="${ribbon(q, [f.w * 2.1, f.w * 1.95, f.w * 1.7, f.w * 1.25])}" fill="${col}" ${ik_(0.28)}/>` + ell(q[3][0], q[3][1], f.w * 0.62, f.w * 0.62, col);
    // the nail on the back of the last segment, dark-bedded
    const a = f.ang[2] * Math.PI / 180, nx = Math.sin(a), ny = -Math.cos(a), cx = q[3][0] - Math.cos(a) * 0.9 + nx * f.w * 0.32, cy = q[3][1] - Math.sin(a) * 0.9 + ny * f.w * 0.32;
    g += `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="1.05" ry="${n(f.w * 0.42)}" transform="rotate(${n(f.ang[2])} ${n(cx)} ${n(cy)})" fill="${nail}" opacity="0.9"/>`;
    // wet light along the back of each segment, broken at the joints (water, not bones)
    for (let i = 0; i < 3; i++) { const aa = f.ang[i] * Math.PI / 180, bx = Math.sin(aa) * f.w * 0.62, by = -Math.cos(aa) * f.w * 0.62, A = q[i], B = q[i + 1];
      g += ln(`M${n(lerp(A[0], B[0], dk ? 0 : 0.18) + bx)},${n(lerp(A[1], B[1], dk ? 0 : 0.18) + by)} L${n(lerp(A[0], B[0], dk ? 1 : 0.78) + bx)},${n(lerp(A[1], B[1], dk ? 1 : 0.78) + by)}`, wetL, dk ? 0.22 : 0.3 + 0.1 * (2 - i), `opacity="${dk ? 0.6 : shade ? 0.45 : 0.85}"`); }
    if (!dk) g += ell(lerp(q[1][0], q[2][0], 0.5), lerp(q[1][1], q[2][1], 0.5), 0.42, 0.42, wetL, `opacity="0.9"`);
    return g; };
  s += finger(fingers[0], true) + finger(fingers[1], true);
  // the back of the hand: smooth, two soft tendon shadows, beads of water
  s += `<path d="M-1.6,-4.6 C2,-5.4 7,-5.4 10.6,-4.6 Q11.6,0 10.8,4.8 C7,5.6 2,5.4 -1.6,4.4 Q-2.6,0 -1.6,-4.6 Z" fill="${sk}" ${ik_(0.3)}/>` +
    ln(`M1,-2.2 Q5,-2.6 9.6,-3.2 M1,1 Q5,1.2 9.6,1.4`, skS, 0.5, `opacity="0.28"`) + ln(`M-0.6,-4.2 C3,-5 7,-5 10.2,-4.3`, wetL, 0.4, `opacity="0.75"`) +
    (dk ? "" : [[2.4, -2.6], [5.8, 0.4], [8.4, -3], [3.6, 2.6]].map(([bx, by]) => ell(bx, by, 0.5, 0.44, wetL, `opacity="0.9"`)).join(""));
  s += finger(fingers[2], false) + finger(fingers[3], false);
  // the thumb, tucked under
  s += `<path d="${ribbon([[2, -4], [5, -7.2], [8.4, -8.6], [10.6, -8.6]], [2.6, 2.2, 1.8, 1.3])}" fill="${mix(sk, skD, 0.2)}" ${ik_(0.28)}/>` + ln(`M4,-6.6 Q6.6,-8.4 9.6,-8.8`, wetL, 0.3, `opacity="0.6"`);
  if ((o.drip ?? 0) > 0) { const ph = frac(t * 0.7); s += drop(tip[0], tip[1] + 1.2, tip[1] + 12, ph * 1.2 * o.drip, 0.22, "#e6f1ff"); }
  return s + `</g>`;
}

// THE REACH, CLOSE (v6b: Sol section 9, the coordinator's sheet notes): tight and low beside the crib. Mateo's head lies
// turned on the mattress (one cheek up), the blanket mound breathes to the right. Her hand comes down from the upper
// left, the index hooked at two joints; its tip stops ONE BEAD above his cheek. My hand comes in from the right with
// Grandma's beads: the strand runs SIDEWAYS, taut, from the rail (out left) under her fingertip to my fist (right);
// one bead catches under the tip and clicks. o { reach, drip (a drop off her hair onto the blanket), spot (the cloth
// darkens), pull (my hand + strand in), taut, click, recoil }. All three (fingertip, bead, cheek) inside x 300-700.
export const REACH = { baby: [700, 1440], babyK: 24, k: 18, rot: 40, gap: 62, anchor: [-40, 1050], hand: [850, 1030], spot: [830, 1215] };
// the up-facing side of his turned head (the top of the head blob rotated -75 deg) and her fingertip one bead above it
REACH.cheek = [REACH.baby[0] - 10.5 * REACH.babyK - 1.0 * REACH.babyK, REACH.baby[1] - 6.5 * REACH.babyK - 6.64 * REACH.babyK];
REACH.tip = [REACH.cheek[0], REACH.cheek[1] - REACH.gap];
export function reachClose(t, o = {}) {
  const R0 = REACH, rch = clamp(o.reach ?? 1), pul = clamp(o.pull || 0), tt = clamp(o.taut || 0), rc = clamp(o.recoil || 0), sp = clamp(o.spot || 0), ck = clamp(o.click || 0);
  const wall = S_("#c8d8c0"), white = S_("#f4f2ec"), sheet = S_("#e8e4f0");
  let s = `<rect width="${W}" height="${H}" fill="${mix(wall, "#000000", 0.5)}"/>`;
  // the crib's far side, soft: bars + the far rail, out of focus
  let far = flat(`M0,470 L${W},440 L${W},468 L0,500 Z`, white);
  for (let i = 0; i < 14; i++) { const x = 30 + i * 80; far += flat(`M${x},${n(485 - x * 0.03)} L${x + 26},${n(485 - x * 0.03)} L${x + 26},1500 L${x},1500 Z`, mix(white, wall, 0.3)); }
  s += `<g filter="url(#lblur8)" opacity="0.6">${far}</g>`;
  // the mattress (low, close) + the fitted sheet
  const br = Math.sin(t * 1.7) * 6;
  s += flat(`M0,1180 Q400,1150 ${W},1170 L${W},${H} L0,${H} Z`, mix(sheet, "#000000", 0.22));
  // Mateo: asleep, head turned on the mattress, the blanket mound to the right
  s += baby(R0.baby[0], R0.baby[1] - br * 0.3, R0.babyK, { pose: "crib", t, fist: 0, headRot: -75 });
  // the wet spot on the blanket (right of his face), where her hair drips
  if (sp > 0.01) { const [sx, sy] = R0.spot; s += ell(sx, sy - br * 0.5, 30 + 90 * sp, 14 + 34 * sp, "#1a263e", `opacity="${n(0.78 * Math.min(1, sp * 3))}"`) + ell(sx - 20, sy - 12 - br * 0.5, 14 + 30 * sp, 4 + 7 * sp, "#e6f1ff", `opacity="${n(0.55 * sp)}"`); }
  // her hair: two clumped wet ropes hanging in from the top, over the blanket; they swing out left with the recoil
  const hx = lerp(R0.spot[0] - 40, -260, rc), ropes = [[hx, 0, hx + 40, 700, 30], [hx + 96, 0, hx + 120, 600, 22]];
  ropes.forEach(([x0, y0, x1, y1, w], i) => { const sw = Math.sin(t * 0.9 + i) * 8; s += `<path d="${ribbon([[x0, y0 - 40], [x0 + 8 + sw * 0.3, (y0 + y1) * 0.45], [x1 + sw, y1 - 40], [x1 + sw + 4, y1]], [w * 1.25, w * 1.05, w * 0.6, 3])}" fill="#07070b"/>` +
    ln(`M${n(x0 + 8)},${n(y0 + 40)} Q${n(x0 + 12 + sw * 0.3)},${n(y1 * 0.5)} ${n(x1 + sw - 4)},${n(y1 - 60)}`, "#9ab0d0", 2.2, `opacity="0.6"`);
    if (i === 0 && o.drip != null) { const dd = clamp(o.drip), yy = R0.spot[1] - br * 0.5;
      if (dd < 0.75) s += `<path d="M${n(x1 + sw + 4)},${n(lerp(y1, yy, dd / 0.75) - 18)} Q${n(x1 + sw + 12)},${n(lerp(y1, yy, dd / 0.75) + 4)} ${n(x1 + sw + 4)},${n(lerp(y1, yy, dd / 0.75) + 8)} Q${n(x1 + sw - 4)},${n(lerp(y1, yy, dd / 0.75) + 4)} ${n(x1 + sw + 4)},${n(lerp(y1, yy, dd / 0.75) - 18)} Z" fill="#cfe2f4" opacity="0.9"/>`;
      else { const ag = clamp((dd - 0.75) / 0.25); s += ell(R0.spot[0] + 4, yy, 14 + 40 * ag, 4 + 9 * ag, "none", `stroke="#e6f1ff" stroke-width="3" opacity="${n(0.8 * (1 - ag))}"`); } }
    else { const ph = frac(t * 0.8 + i * 0.37), yy = lerp(y1, y1 + 140, ph); s += `<path d="M${n(x1 + sw + 4)},${n(yy - 14)} Q${n(x1 + sw + 10)},${n(yy + 2)} ${n(x1 + sw + 4)},${n(yy + 6)} Q${n(x1 + sw - 2)},${n(yy + 2)} ${n(x1 + sw + 4)},${n(yy - 14)} Z" fill="#cfe2f4" opacity="${n(0.8 * (1 - ph))}"/>`; } });   // v6f: no ring in midair
  // her hand: down from the upper left; the creep stops at the bead (the strand holds it); recoil jerks it up and out
  const creep = 14 * Math.sin(Math.min(1, rch) * Math.PI * 0.5) * (1 - tt);
  const tip = [R0.tip[0] - 360 * (1 - rch) - 640 * rc, R0.tip[1] - 330 * (1 - rch) - 560 * rc - creep];
  const hand = clawHand(tip[0], tip[1], R0.rot - 14 * rc, R0.k, { bend: 0.45 + 0.2 * tt - 0.3 * rc, curl: 0.85, point: 1, t });
  // the strand: from the rail (out of frame, left) to my fist (right); slack it sags a little, taut it runs straight
  // and kinks under her fingertip where ONE bead catches
  let strand = "", mine = "";
  if (pul > 0.01) { const mh = [lerp(1260, R0.hand[0], pul), lerp(1010, R0.hand[1], pul) - 14 * tt], A = R0.anchor, kp = [tip[0] + 3, tip[1] + 9];
    const sag = (1 - tt) * 70, mid = [(A[0] + mh[0]) / 2, (A[1] + mh[1]) / 2 + sag];
    const path = (u) => { if (tt > 0.5) { const L1 = Math.hypot(kp[0] - A[0], kp[1] - A[1]), L2 = Math.hypot(mh[0] - kp[0], mh[1] - kp[1]), d = u * (L1 + L2); return d < L1 ? [lerp(A[0], kp[0], d / L1), lerp(A[1], kp[1], d / L1)] : [lerp(kp[0], mh[0], (d - L1) / L2), lerp(kp[1], mh[1], (d - L1) / L2)]; }
      return [(1 - u) * (1 - u) * A[0] + 2 * u * (1 - u) * mid[0] + u * u * mh[0], (1 - u) * (1 - u) * A[1] + 2 * u * (1 - u) * mid[1] + u * u * mh[1]]; };
    const wood = S_("#a8682e"), woodL = mix(wood, "#f0c890", 0.5), woodD = mix(wood, "#1a0a04", 0.5), NB = 40;
    const u0 = 1 - clamp(pul * 1.8);   // v6f: the strand comes in with the fist (revealed from the fist end), never before it
    strand += ln(Array.from({ length: 61 }, (_, i) => { const q = path(lerp(u0, 1, i / 60)); return `${i ? "L" : "M"}${n(q[0])},${n(q[1])}`; }).join(" "), "#3a2a1a", 2.4);
    let caught = null;
    for (let i = 0; i <= NB; i++) { if (i / NB < u0) continue; const q = path(i / NB), big = i % 11 === 5, r = big ? 14 : 10; strand += `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="${r}" fill="${wood}" stroke="${woodD}" stroke-width="1.5"/><circle cx="${n(q[0] - r * 0.3)}" cy="${n(q[1] - r * 0.35)}" r="${n(r * 0.32)}" fill="${woodL}" opacity="0.85"/>`;
      if (tt > 0.5 && (!caught || Math.hypot(q[0] - kp[0], q[1] - kp[1]) < Math.hypot(caught[0] - kp[0], caught[1] - kp[1]))) caught = q; }
    if (caught && tt > 0.5) strand += `<circle cx="${n(caught[0])}" cy="${n(caught[1])}" r="${n(16 + 4 * tt)}" fill="${wood}" stroke="${woodD}" stroke-width="2"/><circle cx="${n(caught[0] - 5)}" cy="${n(caught[1] - 6)}" r="5" fill="${woodL}"/>`;
    if (caught && ck > 0.01) strand += `<circle cx="${n(caught[0])}" cy="${n(caught[1])}" r="${n(18 + 34 * ck)}" fill="#ffd27a" opacity="${n(0.5 * ck)}" filter="url(#lblur)"/>` + `<circle cx="${n(caught[0])}" cy="${n(caught[1])}" r="12" fill="#fff2c0" opacity="${n(0.9 * ck)}"/>`;
    // the medal + cross hang from my fist, over the blanket
    const mq = [mh[0] + 6, mh[1] + 70 + 16 * (1 - tt)]; strand += ln(`M${n(mh[0] - 6)},${n(mh[1] + 16)} L${n(mq[0])},${n(mq[1] - 18)}`, "#3a2a1a", 2.2) + ell(mq[0], mq[1], 15, 19, "#c8a050", `stroke="${INK}" stroke-width="1.4"`) + `<path d="M${n(mq[0] - 3)},${n(mq[1] + 19)} l6,0 l0,16 l12,0 l0,7 l-12,0 l0,34 l-6,0 l0,-34 l-12,0 l0,-7 l12,0 Z" fill="${wood}" stroke="${INK}" stroke-width="1.2"/>`;
    // my hand: the maroon hoodie cuff in from the right edge, a fist round the strand, knuckles up, thumb over it
    const sk2 = T_("#c48a5e", 0.3), skS2 = T_("#9a6440", 0.3), hood = T_("#8a2e3a", 0.2);
    mine += `<path d="${ribbon([[W + 140, mh[1] + 150], [mh[0] + 170, mh[1] + 40], [mh[0] + 64, mh[1] + 4]], [130, 120, 100])}" fill="${hood}" ${ik_(3)}/>` + ln(`M${n(mh[0] + 70)},${n(mh[1] - 44)} Q${n(mh[0] + 86)},${n(mh[1] + 6)} ${n(mh[0] + 74)},${n(mh[1] + 50)}`, mix(hood, "#000000", 0.35), 4);
    mine += `<path d="M${n(mh[0] + 70)},${n(mh[1] - 40)} Q${n(mh[0] + 10)},${n(mh[1] - 58)} ${n(mh[0] - 34)},${n(mh[1] - 34)} Q${n(mh[0] - 56)},${n(mh[1])} ${n(mh[0] - 38)},${n(mh[1] + 34)} Q${n(mh[0] + 10)},${n(mh[1] + 54)} ${n(mh[0] + 70)},${n(mh[1] + 40)} Z" fill="${sk2}" ${ik_(3)}/>` +
      [-20, 2, 24].map((dx) => ln(`M${n(mh[0] + dx)},${n(mh[1] - 40)} Q${n(mh[0] + dx - 10)},${n(mh[1] - 10)} ${n(mh[0] + dx - 4)},${n(mh[1] + 30)}`, skS2, 2.6)).join("") +
      `<path d="M${n(mh[0] + 40)},${n(mh[1] - 44)} Q${n(mh[0] - 20)},${n(mh[1] - 70)} ${n(mh[0] - 44)},${n(mh[1] - 30)} Q${n(mh[0] - 10)},${n(mh[1] - 20)} ${n(mh[0] + 40)},${n(mh[1] - 22)} Z" fill="${sk2}" ${ik_(2.5)}/>`; }
  s += hand + strand + mine;
  // light: the warm hall sliver across his face and the beads, the cold rim from the window on the left
  s += `<path d="M260,${H} L640,${H} L1080,760 L1080,520 Z" fill="${LIGHT.lamp}" opacity="0.16" style="mix-blend-mode:screen" filter="url(#lblur8)"/>`;
  s += `<rect x="0" y="0" width="160" height="${H}" fill="#8ab0e8" opacity="0.08" filter="url(#lblur8)"/>`;
  return s;
}

// THE SCREAM, CLOSE (v6c, shot 20): in the real room beside the crib, BACKLIT: the cold window is behind her, she is a
// dark silhouette with a thin cold rim. o.jerk 0..1 snaps the head UP and back (neck stretched, shoulders rising), water
// flies off the hair; the wet black clumps over her face part as the head goes back (o.scream 0..1 widens the gap) and
// through the gap only a pale, stretched jaw and a TALL, irregular black mouth (narrow at the top, too long for a human
// jaw). No eyes, no ring, no lips or teeth. One hand claws up beside her (dark, rim-lit). o.recoil 0..1 pulls her up and
// out of frame left. The crib rail + the rosary loop run along the bottom.
export function screamClose(t, o = {}) {
  const jk = clamp(o.jerk ?? 1), sc = clamp(o.scream ?? 1), rc = clamp(o.recoil || 0);
  const rimC = "#c4dcff", dark = "#0d121c", darkB = "#161d2c", hairC = "#040406", sheen = "#7a90b4", jawC = "#8e9cb2", jawS = "#4a5870";
  const rimmed = (d, fill, w = 7, op = 0.9) => `<path d="${d}" fill="none" stroke="${rimC}" stroke-width="${w}" stroke-linejoin="round" opacity="${op}"/><path d="${d}" fill="${fill}"/>`;
  let s = `<rect width="${W}" height="${H}" fill="#05070d"/>`;
  // the window BEHIND her: cold glass glowing, rain running, the cross bars; a bloom where her head cuts it
  const wx0 = 200, wx1 = 940, wy0 = 150, wy1 = 1420;
  s += `<rect x="${wx0}" y="${wy0}" width="${wx1 - wx0}" height="${wy1 - wy0}" fill="#3a5488"/>` + `<ellipse cx="560" cy="620" rx="420" ry="560" fill="#8eb2ec" opacity="0.55" filter="url(#lblur8)"/>` +
    `<ellipse cx="560" cy="600" rx="240" ry="300" fill="#d4e6ff" opacity="0.35" filter="url(#lblur8)"/>` +
    rain(t, { n: 60, a: 0.9, x0: wx0, x1: wx1, y0: wy0, y1: wy1, slant: -0.15, speed: 1800, w: 2, col: "#e6f0ff" });
  for (let i = 0; i < 30; i++) { const x = wx0 + 20 + (wx1 - wx0 - 40) * hash(i * 1.9), y = wy0 + (wy1 - wy0) * frac(hash(i * 3.7) + t * (0.05 + 0.1 * hash(i))); s += ln(`M${n(x)},${n(y - 40)} L${n(x + 1)},${n(y)}`, "#eef4ff", 2, `opacity="0.5"`) + ell(x + 1, y + 4, 5, 6, "#f4f8ff", `opacity="0.6"`); }
  s += flat(`M${wx0},${wy0} L${wx1},${wy0} L${wx1},${wy1} L${wx0},${wy1} Z M${wx0 + 26},${wy0 + 26} L${wx0 + 26},${wy1 - 26} L${wx1 - 26},${wy1 - 26} L${wx1 - 26},${wy0 + 26} Z`, "#0a0e18", `fill-rule="evenodd"`) +
    flat(`M${wx0},770 L${wx1},770 L${wx1},810 L${wx0},810 Z M555,${wy0} L585,${wy0} L585,${wy1} L555,${wy1} Z`, "#0a0e18");
  // her: the figure moves as one; the jerk throws the head back and lifts the shoulders, the recoil pulls her up-left
  // out of frame. Almost frontal (a few degrees to the right), so the hair hangs IN FRONT of the face.
  const ox = lerp(40, 0, jk) - 700 * rc, oy = lerp(170, 0, jk) - 300 * rc, sh = 60 * jk, hc = [540 + ox, 620 + oy], tilt = lerp(10, -9, jk) - 6 * rc;
  const sw = jk * (1 - rc * 0.4), gap = sc * (1 - 0.3 * rc), j2 = 80 * sc;
  let her = "";
  // shoulders + the gown, dark against the window, cold rim along the edge; they rise with the jerk
  const by = 1030 + oy - sh, bx = ox;
  her += rimmed(`M${n(bx + 40)},${H} Q${n(bx + 60)},${n(by + 220)} ${n(bx + 200)},${n(by + 70)} Q${n(bx + 320)},${n(by - 20)} ${n(bx + 440)},${n(by - 40)} L${n(bx + 640)},${n(by - 40)} Q${n(bx + 760)},${n(by - 20)} ${n(bx + 860)},${n(by + 70)} Q${n(bx + 1000)},${n(by + 220)} ${n(bx + 1020)},${H} Z`, darkB, 8);
  // the back hair: long wet ropes behind the shoulders, flung out to both sides by the jerk
  let hd = "";
  for (let i = 0; i < 10; i++) { const side = i < 5 ? -1 : 1, v = (i % 5) / 4, r0 = [side * (60 + 80 * v), -110 + 50 * v], f2 = 1 + 0.45 * sw, wv = Math.sin(t * 1.3 + i) * 10;
    const pts = [r0, [side * (130 + 60 * v) * (1 + 0.25 * sw), r0[1] + 140], [side * (170 + 70 * v) * f2 + wv, r0[1] + 380 + 50 * hash(i)], [side * (180 + 80 * v) * f2 + wv * 1.5, r0[1] + 640 + 140 * hash(i * 3.1)]];
    hd += rimmed(ribbon(pts, [64, 58, 40, 5]), hairC, v > 0.9 ? 5 : 2.5, v > 0.9 ? 0.9 : 0.35); }
  // the stretched throat under the jaw (dark, a rim on its right edge)
  hd += `<path d="M-60,200 L60,200 Q70,${n(330 + j2)} 120,${n(470 + j2)} L-120,${n(470 + j2)} Q-70,${n(330 + j2)} -60,200 Z" fill="${dark}"/>`;
  // the skull (all hair)
  hd += rimmed(`M-150,0 A150,170 0 1 1 150,0 A150,170 0 1 1 -150,0 Z`, hairC, 6);
  // behind the face hair: the pale stretched jaw (long, narrow, dim in the backlight) and the mouth (tall, irregular,
  // narrow at the top, far too long for a jaw); they only show through the gap
  hd += `<path d="M-50,30 Q0,18 50,30 Q74,130 70,${n(220 + j2 * 0.5)} Q60,${n(340 + j2)} 0,${n(430 + j2)} Q-60,${n(340 + j2)} -70,${n(220 + j2 * 0.5)} Q-74,130 -50,30 Z" fill="${mix(jawC, "#000000", 0.45)}"/>` +
    ln(`M-62,${n(300 + j2 * 0.8)} Q-40,${n(395 + j2)} 0,${n(432 + j2)} Q40,${n(395 + j2)} 66,${n(290 + j2 * 0.8)}`, "#dce8ff", 4, `opacity="0.85"`);   // v6f: a thin lower jaw edge only, no pale crescent
  const mw = 8 + 46 * sc, kk = 12 * sc * Math.sin(t * 5), mp = [[0, 78], [4, 104], [mw * 0.3 + kk * 0.3, 150], [mw * 0.55 - 10 * sc, 196], [mw * 1.0 + kk, 238 + j2 * 0.4], [mw * 0.62, 292 + j2 * 0.75], [mw * 0.12, 338 + j2 * 0.95], [-mw * 0.25, 340 + j2 * 0.95], [-mw * 0.7, 290 + j2 * 0.75], [-mw * 0.9 - kk * 0.5, 232 + j2 * 0.4], [-mw * 0.3 + 14 * sc, 186], [-mw * 0.18, 140], [-5, 100]].map(([x, y], i) => [x - 10 + jit(i * 2.3, 2.5 * sc), lerp(150, y, 0.35 + 0.65 * sc)]);   // v6f: tapered to a point at the top, kinked, no oval/eye-socket
  hd += `<path d="${spline(mp, true)}" fill="#000000"/>`;
  // the wet clumps hanging over the face from the crown: the middle ones part as the head goes back (the gap)
  for (let i = 0; i < 9; i++) { const x = lerp(-130, 130, i / 8), sd = x === 0 ? (i % 2 ? 1 : -1) : Math.sign(x), mid = 1 - Math.min(1, Math.abs(x) / 110), wv = Math.sin(t * 2.3 + i * 1.7) * 6 * (1 + sw);
    const part = sd * gap * (70 + 40 * mid) * (0.3 + 0.7 * mid) * (sd < 0 ? 0.62 : 1), L2 = 380 + 90 * hash(i * 5.3) + 40 * (1 - mid);
    const pts = [[x * 0.7, -150 + 30 * Math.abs(x) / 130], [x * 0.95 + part * 0.25, -20], [x + part * 0.8 + wv * 0.5, 180], [x + part + wv, 330], [x + part * 1.1 + wv * 1.4, L2]], w = 44 + 14 * hash(i * 2.1);
    hd += rimmed(ribbon(pts, [w * 0.9, w * 1.05, w, w * 0.75, 4]), hairC, 2.5, 0.35);
    if (i % 3 === 1) hd += ln(spline(pts.slice(0, 4).map(([px, py]) => [px - w * 0.25, py]), false), sheen, 2.5, `opacity="0.45"`);
    const ph = frac(t * 0.7 + hash(i * 3.3)); hd += drop(pts[4][0], pts[4][1], pts[4][1] + 1400, ph * 0.95, 4, "#dce8ff"); }   // they fall out of frame (no splash rings on her)
  // water flying off the hair on the jerk: streaks thrown out to the sides and up, bright in the window light
  for (let i = 0; i < 26; i++) { const side = i % 2 ? 1 : -1, a = -Math.PI / 2 + side * Math.PI * (0.2 + 0.4 * hash(i * 2.3)), r0 = 160 + 40 * hash(i), u = frac(t * 2.4 + hash(i * 7.1)), r = r0 + 300 * sw * u, L3 = 30 * sw;
    const x = Math.cos(a) * r, y = Math.sin(a) * r * 0.8 + 80, op = 0.9 * sw * (1 - u);
    hd += ln(`M${n(x)},${n(y)} L${n(x - Math.cos(a) * L3)},${n(y - Math.sin(a) * L3)}`, "#eef4ff", 4, `opacity="${n(op)}"`) + ell(x, y, 5, 5, "#f4f8ff", `opacity="${n(op)}"`); }
  her += `<g transform="translate(${n(hc[0])},${n(hc[1])}) rotate(${n(tilt)}) scale(1.05)">${hd}</g>`;
  // the clawed hand beside her, dark, rim-lit, fingers hooked
  her += clawHand(bx + 930, by - 120 + 80 * (1 - jk), -84, 19, { bend: 1, curl: 1, spread: 14, t, drip: 1, dark: 1 });
  s += her;
  // the crib rail across the bottom (dark against the light, cold rim on its top), the rosary loop over it
  for (let i = 0; i < 8; i++) { const x = 40 + i * 140; s += flat(`M${x},1600 L${x + 34},1598 L${x + 34},${H} L${x},${H} Z`, "#1a2236"); }
  s += flat(`M-10,1540 L${W + 10},1505 L${W + 10},1585 L-10,1620 Z`, "#1e2840") + ln(`M-10,1542 L${W + 10},1507`, rimC, 5, `opacity="0.8"`);
  { const ss = Math.max(0, o.since ?? 9); s += rosary(760, 1522, 9, { sway: 3 * Math.sin(t * 0.9) + 34 * Math.exp(-ss * 1.4) * Math.cos(ss * 8.5), len: 26 }); }   // the loop her pull released swings and settles
  return s;
}

// THE SASH, CLOSE (v6b, shot 05): the lower sash of his window, straight on and close. o.lift 0..1 = the sash rises
// (1 = the story's "cracked", open 0.15): MY hand (maroon cuff, from the lower right) is under the bottom rail pushing
// it up; through the gap: rain, the dark wash rushing past below the fence, its pale flow lines racing left to right.
export function sashClose(t, o = {}) {
  const lf = clamp(o.lift ?? 1), hand = clamp(o.hand ?? 1), frame = S_("#f0ece4"), frameS = mix(frame, "#3a4a70", 0.4), wallC = mix(S_("#3a4878"), "#000000", 0.4);
  const X0 = 90, X1 = 990, sill = 1660, rise = 360 * lf, sb = sill - rise;   // sb = the bottom of the lower sash
  let s = `<rect width="${W}" height="${H}" fill="${wallC}"/>`;
  // outside, behind everything inside the frame: night sky, rain, the far bank, the wash (dark, fast, pale flow lines)
  const id = "sc" + (UID++);
  let out = `<rect x="${X0}" y="0" width="${X1 - X0}" height="${sill}" fill="#070b16"/>`;
  out += flat(`M${X0},1430 Q400,1400 640,1420 Q820,1436 ${X1},1410 L${X1},1480 L${X0},1480 Z`, "#0e1424");   // the far bank
  out += [[160, 1404], [300, 1398], [440, 1402], [580, 1406], [720, 1410], [860, 1404]].map(([x, y]) => flat(`M${x},${y} L${x + 8},${y} L${x + 8},${y + 60} L${x},${y + 60} Z`, "#161e30")).join("") + ln(`M${X0},1420 L${X1},1424`, "#161e30", 6);   // the fence
  out += flat(`M${X0},1478 L${X1},1474 L${X1},${sill} L${X0},${sill} Z`, "#15233e") + flat(`M${X0},1478 L${X1},1474 L${X1},1496 L${X0},1500 Z`, "#2a3e64", `opacity="0.8"`);   // the water (lighter than the night)
  for (let i = 0; i < 18; i++) { const y = 1490 + (i % 6) * 28 + 8 * hash(i), L2 = 80 + 120 * hash(i * 3.3), x = X0 + frac(t * (0.55 + 0.4 * hash(i * 1.7)) + hash(i * 5.1)) * (X1 - X0 + 300) - 200;
    out += ln(`M${n(x)},${n(y)} Q${n(x + L2 * 0.5)},${n(y - 6)} ${n(x + L2)},${n(y + 2)}`, i % 3 ? "#8aa8d8" : "#e6f0ff", 3 + 3 * hash(i), `opacity="${n(0.6 + 0.35 * hash(i * 2.2))}"`); }
  out += Array.from({ length: 10 }, (_, i) => { const x = X0 + frac(t * 0.9 + hash(i * 4.4)) * (X1 - X0 + 100) - 50; return ell(x, 1486 + 6 * hash(i), 14, 4, "#dfeaff", `opacity="0.4"`); }).join("");
  out += rain(t, { n: 60, a: 0.9, x0: X0, x1: X1, y0: 0, y1: sill, slant: -0.18, speed: 1900, w: 1.8, col: "#cfe0ff" });
  s += `<clipPath id="${id}"><rect x="${X0}" y="0" width="${X1 - X0}" height="${sill}"/></clipPath><g clip-path="url(#${id})">${out}</g>`;
  // the upper sash (fixed) and the lower sash: glass darkened by the room's reflection, rain running down the panes
  const pane = (ya, yb, seed) => { let p = flat(`M${X0 + 40},${ya + 40} L${X1 - 40},${ya + 40} L${X1 - 40},${yb - 40} L${X0 + 40},${yb - 40} Z`, "#1a2440", `opacity="0.55"`);
    for (let i = 0; i < 26; i++) { const x = X0 + 60 + (X1 - X0 - 120) * hash(seed + i * 1.3), y = ya + 60 + (yb - ya - 120) * frac(hash(seed + i * 2.1) + t * (0.05 + 0.15 * hash(i)));
      p += ln(`M${n(x)},${n(y - 30)} L${n(x + 1)},${n(y)}`, "#cfe0ff", 1.5, `opacity="0.35"`) + ell(x + 1, y + 3, 4, 5, "#e6f1ff", `opacity="0.7"`); }
    p += flat(`M${X0 + 40},${ya + 40} L${X0 + 260},${ya + 40} L${X0 + 40},${ya + 320} Z`, "#ffffff", `opacity="0.06"`);
    return p + shp(`M${X0},${ya} L${X1},${ya} L${X1},${yb} L${X0},${yb} Z M${X0 + 40},${ya + 40} L${X0 + 40},${yb - 40} L${X1 - 40},${yb - 40} L${X1 - 40},${ya + 40} Z`, frame, 3, `fill-rule="evenodd"`); };
  s += pane(80, 900, 3);
  s += pane(sb - 760, sb, 17) + flat(`M${X0},${sb - 54} L${X1},${sb - 54} L${X1},${sb} L${X0},${sb} Z`, frame) + ln(`M${X0},${sb - 2} L${X1},${sb - 2}`, frameS, 6) + ln(`M${X0 + 10},${sb - 50} L${X1 - 10},${sb - 50}`, "#ffffff", 3, `opacity="0.5"`);
  // the outer frame + the sill (wet: drops land on it once the gap is open)
  s += shp(`M0,0 L${W},0 L${W},${H} L0,${H} Z M${X0},40 L${X0},${sill} L${X1},${sill} L${X1},40 Z`, mix(frame, wallC, 0.25), 3, `fill-rule="evenodd"`);
  s += ln(`M${X1 + 4},60 L${X1 + 4},${sill}`, "#a8c8ff", 5, `opacity="0.6"`);
  s += shp(`M30,${sill} L${W - 30},${sill} L${W - 10},${sill + 70} L10,${sill + 70} Z`, frame, 3) + ln(`M40,${sill + 4} L${W - 40},${sill + 4}`, "#a8c8ff", 4, `opacity="${n(0.3 + 0.5 * lf)}"`);
  if (lf > 0.2) for (let i = 0; i < 6; i++) { const x = 180 + i * 140 + 30 * hash(i), ph = frac(t * 1.1 + hash(i * 3.3)); s += drop(x, sb + 10, sill + 20, ph * 1.3, 3.2, "#cfe2f4"); }
  s += `<rect x="${X0}" y="${n(sb)}" width="${X1 - X0}" height="${n(rise)}" fill="#8ab0e8" opacity="${n(0.06 * lf)}" filter="url(#lblur8)"/>`;
  // my hand under the bottom rail, fingers hooked over its front edge, pushing up; the arm from the lower right
  if (hand > 0.01) { const hx = 600, hy = sb + 6 + 200 * (1 - hand), sk2 = T_("#c48a5e", 0.3), skS2 = T_("#9a6440", 0.3), hood = T_("#8a2e3a", 0.2);
    s += `<path d="${ribbon([[W + 160, H + 120], [hx + 260, hy + 420], [hx + 70, hy + 150]], [210, 190, 150])}" fill="${hood}" ${ik_(3)}/>` + ln(`M${hx + 150},${n(hy + 230)} Q${hx + 210},${n(hy + 300)} ${hx + 300},${n(hy + 330)}`, mix(hood, "#000000", 0.35), 5);
    s += `<path d="M${hx - 110},${n(hy - 30)} Q${hx - 130},${n(hy + 40)} ${hx - 60},${n(hy + 110)} Q${hx + 40},${n(hy + 190)} ${hx + 140},${n(hy + 150)} Q${hx + 150},${n(hy + 60)} ${hx + 90},${n(hy + 10)} Q${hx},${n(hy - 20)} ${hx - 110},${n(hy - 30)} Z" fill="${sk2}" ${ik_(3)}/>`;
    // four fingertips hooked up over the rail's front edge
    [-100, -60, -20, 20].forEach((dx, i) => { s += `<path d="M${hx + dx},${n(hy + 4)} Q${hx + dx - 4},${n(hy - 40)} ${hx + dx + 16},${n(hy - 46)} Q${hx + dx + 34},${n(hy - 40)} ${hx + dx + 32},${n(hy + 6)} Z" fill="${sk2}" ${ik_(2.4)}/>` + ln(`M${hx + dx + 8},${n(hy - 36)} Q${hx + dx + 18},${n(hy - 42)} ${hx + dx + 26},${n(hy - 34)}`, skS2, 2.4); });
    s += `<path d="M${hx + 100},${n(hy + 30)} Q${hx + 140},${n(hy - 10)} ${hx + 120},${n(hy - 46)} Q${hx + 96},${n(hy - 52)} ${hx + 80},${n(hy - 20)} Z" fill="${sk2}" ${ik_(2.4)}/>` + ln(`M${hx - 90},${n(hy + 60)} Q${hx},${n(hy + 120)} ${hx + 110},${n(hy + 100)}`, "#a8c8ff", 4, `opacity="0.5"`); }
  return s;
}

// THE LATCH, CLOSE (v6b, shot 27): the meeting rails of his window, straight on: rain running down the glass above and
// below, the cold window light on the white wood. The brass crescent lock, big: MY hand (maroon cuff, from the lower
// right) turns its lever; o.turn 0..1 = the crescent swings from open (-90 deg) into the keeper (locked at 1).
export function latchClose(t, o = {}) {
  const tu = clamp(o.turn ?? 1), frame = S_("#f0ece4"), frameS = mix(frame, "#3a4a70", 0.45), brass = "#d8ac52", brassD = "#6a4a1a", brassL = "#fff2c4", cold = "#a8c8ff";   // the brass is NOT night-tinted: it must read
  let s = `<rect width="${W}" height="${H}" fill="#060a14"/>`;
  // through the glass: night, rain falling, one cold light far off; drops and runs on the panes
  s += `<ellipse cx="820" cy="380" rx="260" ry="200" fill="#6a8ac8" opacity="0.18" filter="url(#lblur8)"/>` + rain(t, { n: 70, a: 0.8, x0: 0, x1: W, y0: 0, y1: H, slant: -0.16, speed: 1800, w: 1.6, col: "#bcd0f0" });
  for (let i = 0; i < 40; i++) { const x = 40 + 1000 * hash(i * 1.7), y0 = (i % 2 ? 1150 : 60) + 650 * frac(hash(i * 2.9) + t * (0.04 + 0.12 * hash(i))), L2 = 30 + 80 * hash(i * 3.1);
    s += ln(`M${n(x)},${n(y0 - L2)} Q${n(x + 3)},${n(y0 - L2 * 0.4)} ${n(x + 1)},${n(y0)}`, "#cfe0ff", 2, `opacity="0.4"`) + ell(x + 1, y0 + 5, 6, 8, "#e6f1ff", `opacity="0.75"`) + ell(x - 1, y0 + 3, 2, 2.5, "#ffffff", `opacity="0.9"`); }
  // the two meeting rails (upper sash bottom rail, lower sash top rail), cold light along their top edges
  s += shp(`M-10,780 L${W + 10},780 L${W + 10},930 L-10,930 Z`, frame, 3) + shp(`M-10,930 L${W + 10},930 L${W + 10},1100 L-10,1100 Z`, mix(frame, frameS, 0.15), 3);
  s += ln(`M-10,784 L${W + 10},784`, cold, 6, `opacity="0.8"`) + ln(`M-10,934 L${W + 10},934`, cold, 5, `opacity="0.7"`) + flat(`M-10,1060 L${W + 10},1060 L${W + 10},1100 L-10,1100 Z`, frameS, `opacity="0.5"`);
  // the keeper (on the upper rail) and the lock body (on the lower rail), brass, screws
  const scw = (x, y) => ell(x, y, 9, 9, brassD) + ln(`M${x - 6},${y} L${x + 6},${y}`, brassL, 2);
  s += shp(`M560,836 L760,836 Q780,836 780,856 L780,928 L560,928 Z`, brass, 3) + flat(`M570,842 L770,842 L770,856 L570,856 Z`, brassL, `opacity="0.6"`) + flat(`M580,880 L700,880 L700,928 L580,928 Z`, "#1a1006") + scw(600, 858) + scw(740, 858);
  const px = 470, py = 1000;
  s += shp(`M330,950 L610,950 Q630,950 630,970 L630,1040 Q630,1060 610,1060 L330,1060 Q310,1060 310,1040 L310,970 Q310,950 330,950 Z`, brass, 3) + flat(`M330,956 L610,956 L610,972 L330,972 Z`, brassL, `opacity="0.6"`) + scw(345, 1030) + scw(595, 1030);
  // the crescent cam + lever: rotates about the pivot; at 1 the crescent sits in the keeper, the lever points left
  const ang = lerp(-100, -14, tu);
  s += `<g transform="translate(${px},${py}) rotate(${n(ang)})"><path d="M0,-40 A150,150 0 0 1 150,-40 Q170,-30 170,-10 Q120,-80 20,-40 Z M-10,-30 A40,40 0 1 1 -10,30 A40,40 0 1 1 -10,-30 Z" fill="${brass}" stroke="${INK}" stroke-width="3" fill-rule="nonzero"/>` +
    `<path d="M10,-48 A150,150 0 0 1 150,-48" fill="none" stroke="${brassL}" stroke-width="5" opacity="0.8"/>` + `<path d="M-30,-14 L-210,-26 Q-250,-28 -252,0 Q-250,28 -210,26 L-30,14 Z" fill="${brass}" stroke="${INK}" stroke-width="3"/>` +
    ell(-232, 0, 34, 34, brass, `stroke="${INK}" stroke-width="3"`) + ell(-240, -10, 12, 10, brassL, `opacity="0.8"`) + ln(`M-200,-18 L-50,-10`, brassL, 4, `opacity="0.7"`) + ell(0, 0, 22, 22, brassD, `stroke="${INK}" stroke-width="2"`) + ell(-4, -4, 6, 6, brassL) + `</g>`;
  // the keeper's front lip over the crescent's tip (it goes IN) + a glint when it seats
  s += shp(`M560,912 L780,912 L780,930 L560,930 Z`, brass, 2.4) + `<circle cx="640" cy="918" r="${n(30 * clamp((tu - 0.9) * 10))}" fill="${brassL}" opacity="0.5" filter="url(#lblur)"/>`;
  // cold light catching the brass edge
  s += `<ellipse cx="${px}" cy="${py - 40}" rx="200" ry="60" fill="${cold}" opacity="0.12" filter="url(#lblur8)"/>`;
  // my hand: thumb + index pinch the lever's knob; the arm from the lower right
  const ka = ang * Math.PI / 180, kx = px + Math.cos(ka) * -232, ky = py + Math.sin(ka) * -232, sk2 = T_("#c48a5e", 0.3), skS2 = T_("#9a6440", 0.3), hood = T_("#8a2e3a", 0.2);
  s += `<path d="${ribbon([[W + 200, H + 100], [kx + 420, ky + 560], [kx + 150, ky + 170]], [230, 200, 160])}" fill="${hood}" ${ik_(3)}/>` + ln(`M${n(kx + 220)},${n(ky + 300)} Q${n(kx + 300)},${n(ky + 380)} ${n(kx + 380)},${n(ky + 420)}`, mix(hood, "#000000", 0.35), 5);
  s += `<path d="M${n(kx + 30)},${n(ky + 20)} Q${n(kx + 10)},${n(ky + 120)} ${n(kx + 110)},${n(ky + 200)} Q${n(kx + 220)},${n(ky + 230)} ${n(kx + 250)},${n(ky + 140)} Q${n(kx + 230)},${n(ky + 40)} ${n(kx + 120)},${n(ky + 10)} Z" fill="${sk2}" ${ik_(3)}/>`;
  s += `<path d="M${n(kx + 40)},${n(ky + 30)} Q${n(kx - 10)},${n(ky - 10)} ${n(kx + 6)},${n(ky - 44)} Q${n(kx + 30)},${n(ky - 60)} ${n(kx + 56)},${n(ky - 30)} Q${n(kx + 70)},${n(ky)} ${n(kx + 70)},${n(ky + 30)} Z" fill="${sk2}" ${ik_(2.6)}/>` + ln(`M${n(kx + 16)},${n(ky - 40)} Q${n(kx + 34)},${n(ky - 50)} ${n(kx + 48)},${n(ky - 34)}`, skS2, 2.6);
  s += `<path d="M${n(kx + 60)},${n(ky + 40)} Q${n(kx + 50)},${n(ky + 70)} ${n(kx - 10)},${n(ky + 52)} Q${n(kx - 40)},${n(ky + 36)} ${n(kx - 20)},${n(ky + 20)} Q${n(kx + 20)},${n(ky + 24)} ${n(kx + 60)},${n(ky + 40)} Z" fill="${sk2}" ${ik_(2.4)}/>`;
  s += ln(`M${n(kx + 20)},${n(ky + 10)} Q${n(kx + 120)},${n(ky)} ${n(kx + 230)},${n(ky + 60)}`, cold, 5, `opacity="0.55"`);
  return s;
}

// MATEO (about 8 months), screen space: (x, y) = his middle, k px per cm. pose "crib": on his back under the blanket,
// head toward -x (by the rosary), asleep (curved lashes), one fist by his cheek, the blanket rises as he breathes.
// pose "held": upright on a shoulder, cheek squashed, asleep.
export function baby(x, y, k, o = {}) {
  const t = o.t || 0, br = Math.sin(t * 1.7) * 0.85 * (o.breath ?? 1), nv = !!o.nv, sk = nv ? "#ffffff" : T_("#e0a880", 0.3), skS = nv ? "#a0a0a0" : T_("#b8805a", 0.3), hair = nv ? "#202020" : T_("#2a1a14"), onesie = T_("#a8c8e8"), blank = nv ? "#bcbcbc" : T_("#f2ead8"), blankB = nv ? "#6a6a6a" : T_("#6a9ac8");
  if (o.pose === "held") {
    const f = o.flip ? -1 : 1;
    let s = `<g transform="translate(${n(x)},${n(y)}) scale(${n(k * f)},${n(k)})">`;
    s += `<path d="M-9,4 Q-12,18 -8,30 Q0,34 9,30 Q12,18 8,4 Q0,0 -9,4 Z" fill="${onesie}" ${ik_()}/>` + [[-3, 12], [4, 20], [-4, 24], [3, 8]].map(([sx, sy]) => `<path d="M${sx},${sy - 1.2} l0.4,0.9 l1,0.1 l-0.8,0.6 l0.3,1 l-0.9,-0.6 l-0.9,0.6 l0.3,-1 l-0.8,-0.6 l1,-0.1 Z" fill="${T_("#f2d27a")}"/>`).join("");
    s += `<path d="M-8,-12 C-9,-3 -4,4 1,4 C7,4 9,-4 8,-11 C7,-18 -6,-19 -8,-12 Z" fill="${sk}" ${ik_()}/>` + `<path d="M-6,-14 Q-2,-19 4,-17 Q1,-15.6 -1,-14.4 Q-3,-16 -6,-14 Z" fill="${hair}"/>` + ln(`M0,-18 q2,-3 4,-1.4`, hair, 0.8);
    s += ln(`M-3.6,-6 q1.6,1 3,0 M2.2,-6.2 q1.4,0.9 2.6,0`, INK, 0.7) + ell(-4.2, -2.6, 1.8, 1.1, "#f08a8a", `opacity="0.45"`) + ell(4.6, -2.8, 1.6, 1, "#f08a8a", `opacity="0.4"`) + ln(`M-0.4,-0.6 q1,0.6 2,0`, "#8a3a3a", 0.6);
    return s + `</g>`;
  }
  let s = `<g transform="translate(${n(x)},${n(y)}) scale(${n(k)})">`;
  // the blanket over his body (a soft mound, blue border, one stitched star), a fist out by his cheek
  s += `<path d="M-14,2 Q-16,${n(-7 - br)} -6,${n(-9 - br)} Q10,${n(-10 - br)} 22,-5 Q27,-1 25,4 Q6,7 -14,2 Z" fill="${blank}" ${ik_()}/>` + ln(`M-14,1.4 Q-12,${n(-6 - br)} -6,${n(-8 - br)}`, blankB, 1.6) + ln(`M2,-6 q4,2 8,0 M12,-4 q3,2 6,0`, mix(blank, "#000000", 0.18), 0.6);
  const star = (sx, sy, r, col) => `<path d="${Array.from({ length: 10 }, (_, m) => { const a = -Math.PI / 2 + m * Math.PI / 5, rr = m % 2 ? r * 0.45 : r; return `${m ? "L" : "M"}${n(sx + Math.cos(a) * rr)},${n(sy + Math.sin(a) * rr)}`; }).join(" ")} Z" fill="${col}"/>`;
  s += [[8, -2.6, 1.9], [16, -3, 1.5], [1.5, -1.5, 1.4], [12, 1.4, 1.3], [20, 0.4, 1.2]].map(([sx, sy, r]) => star(sx, sy, r, nv ? "#a8a8a8" : T_("#f2c23a"))).join("");
  // v5: o.wet 0..1 = her drips soaking into the blanket (dark round blotches that spread, a wet sheen); never on his face
  const wt = clamp(o.wet || 0);
  if (wt > 0.01) [[6, -6.4, 0], [13, -5.6, 0.2], [2, -3.4, 0.4], [18, -2.4, 0.55], [9.5, -1, 0.7]].forEach(([wx, wy, at], i) => { const g = clamp((wt - at) / 0.3); if (g <= 0) return; const r = (1.2 + 1.6 * hash(i * 3.1)) * (0.4 + 0.6 * g);
    s += ell(wx, wy - br * 0.6, r, r * 0.62, nv ? "#3a3a3a" : "#5a6a80", `opacity="${n(0.5 * g)}"`) + ell(wx - r * 0.3, wy - br * 0.6 - r * 0.25, r * 0.35, r * 0.18, nv ? "#ffffff" : "#e6f1ff", `opacity="${n(0.55 * g)}"`); });
  if (o.fist !== 0) s += `<path d="M-4.6,-6 Q-5.4,-10 -4.2,-13.4 Q-3.2,-14.4 -2.4,-13.2 Q-2.6,-9.6 -2.4,-6.4 Z" fill="${blank}" ${ik_(0.4)}/>` + `<path d="M-4.9,-13.2 Q-5.4,-15.8 -3.6,-16.4 Q-1.6,-16.4 -1.6,-14.4 Q-1.8,-12.6 -3.4,-12.4 Q-4.6,-12.4 -4.9,-13.2 Z" fill="${sk}" ${ik_(0.4)}/>` + ln(`M-4.4,-15 q0.8,0.4 1.8,0`, skS, 0.3);
  // v6: o.headRot deg turns his head on the mattress about its middle (the reach close: his head lies sideways, one
  // cheek up toward her finger)
  if (o.headRot) s += `<g transform="rotate(${n(o.headRot)} -10.5 -6.5)">`;
  s += `<path d="M-17,-6 C-17.4,-12 -13,-15 -9,-14 C-4.6,-13 -3,-8 -4,-4 C-5,0 -9,1.6 -12.4,0.6 C-15.4,-0.4 -16.8,-3 -17,-6 Z" fill="${sk}" ${ik_()}/>` + `<path d="M-16.4,-9 Q-14,-15 -8.6,-14 Q-11,-12.4 -12,-10.6 Q-14,-11.6 -16.4,-9 Z" fill="${hair}"/>` + ln(`M-12,-14.6 q1,-2.6 3.4,-2`, hair, 0.7);
  s += ln(`M-13.6,-6.2 q1.2,0.9 2.4,0.1 M-9.6,-6.4 q1.1,0.8 2.2,0`, INK, 0.6) + ln(`M-13,-5.9 l-0.3,0.7 M-12.2,-5.6 l-0.1,0.7 M-8.8,-6 l-0.2,0.7`, INK, 0.3) + ell(-14.2, -3.2, 1.4, 0.9, "#f08a8a", `opacity="${o.nv ? 0 : 0.45}"`) + ell(-11, -2.8, 0.7, 0.4, "#8a3a3a", `opacity="0.7"`);
  s += `<path d="M-6.6,-4.4 Q-5,-6.6 -3.2,-5.2 Q-2.6,-3.2 -4.4,-2.4 Q-6.4,-2.4 -6.6,-4.4 Z" fill="${sk}" ${ik_(0.5)}/>` + ln(`M-5.6,-4.6 q0.8,0.6 1.4,0.4`, skS, 0.35);
  if (o.headRot) s += `</g>`;
  return s + `</g>`;
}
// LITTLE ME (6, memory): head on the pillow, eyes open, worried; messy black hair, pyjamas with little rockets
export function littleMe(x, y, k, o = {}) {
  const sk = T_("#c8906a", 0.2), skS = T_("#a06a48", 0.2), hair = T_("#14100e"), pj = T_("#4a6ab8"), worry = o.worry ?? 0.4, open = 1 - (o.blink || 0);
  let s = `<g transform="translate(${n(x)},${n(y)}) scale(${n(k)})">`;
  s += `<path d="M-14,14 Q-14,6 -6,4.6 L6,4.6 Q14,6 14,14 Z" fill="${pj}" ${ik_()}/>` + `<path d="M-4.6,4.6 L0,9 L4.6,4.6" fill="${T_("#e8e4dc")}" ${ik_(0.5)}/>` + `<path d="M-9,10 l1.4,-3 l1.4,3 Z M7,9.6 l1.2,-2.6 l1.2,2.6 Z" fill="${T_("#f2c23a")}"/>`;
  s += `<path d="${headPath(0, -6, 9, 10.4, 0.15, 1)}" fill="${sk}" ${ik_()}/>` + ell(-9, -5, 1.8, 2.6, sk, ik_(0.5));
  s += `<path d="M-9.6,-6 C-11,-16 -4,-19.4 1,-18.6 C7,-18 10.6,-14 9.4,-6.6 Q7,-12 2,-11.4 Q3,-13.6 0,-14 Q-1,-11 -4,-11.6 Q-5,-9.6 -9.6,-6 Z" fill="${hair}" ${ik_()}/>` + `<path d="M-1,-18.6 q-1,-4 2.6,-5 q-1,2.4 0.2,4.6 Z M4,-18 q1.6,-3 4,-2.4 q-2,1 -2.4,3 Z" fill="${hair}"/>`;
  const bY = -11.6;
  s += ln(`M-6.6,${n(bY + worry * 1.2)} Q-4.4,${n(bY - 1.2)} -1.6,${n(bY - worry * 1.4)} M1.8,${n(bY - worry * 1.4)} Q4.2,${n(bY - 1.2)} 6.4,${n(bY + worry * 1.2)}`, hair, 1.1);
  s += eye2(-3.8, -6.4, 2.6, 3, o.look ?? -0.6, 0, open, -1, "#2a1810") + eye2(3.6, -6.4, 2.6, 3, o.look ?? -0.6, 0, open, 1, "#2a1810");
  s += ln(`M0.4,-4.4 q0.8,1.8 -0.4,2.6`, skS, 0.7) + ell(0.2, 2, 1.2, 0.9, "#5a2a24") + ell(-5.4, -1.4, 1.6, 0.9, "#f08a8a", `opacity="0.4"`) + ell(5.6, -1.4, 1.6, 0.9, "#f08a8a", `opacity="0.4"`);
  return s + `</g>`;
}

// ---------------------------------------------------------------- the painted memory cast
// MARÍA, seen from behind (her face is never shown: she is who La Llorona was): a white blouse with embroidered
// shoulders, a long deep-red skirt, a blue striped rebozo, a long braid tied with red ribbon, bare feet.
// boys: { X, Z, size, hat } two little boys in white manta clothes, from behind.
export function maria(c, st = {}, t = 0) {
  if (!vis(c, st.Z ?? 4)) return { svg: "" };
  const C = { skin: T_("#b87a52"), skinS: T_("#8a5a3a"), hair: T_("#14100e"), blouse: T_("#f2ece0"), emb: ["#c8202e", "#2a8a5a", "#e8a02a", "#3a5ab8"].map((x) => T_(x)), skirt: T_("#8a2228"), skirtS: T_("#5e161a"), reb: T_("#2a4a8a"), rebL: T_("#8ab0d8"), ribbon: T_("#c8202e") };
  const D = DIM.maria, R = rig({ ...st, hands: st.hands ?? { near: [-18, -78] } }, D);
  let g = "";
  const sw = Math.sin(t * 0.9) * 1.5;
  g += [R.legs[1], R.legs[0]].map((L) => `<path d="${ribbon([[L.ank[0], L.ank[1] - 8], L.ank], [6, 5.4])}" fill="${C.skinS}" ${ik_(0.5)}/><path d="M${n(L.ank[0] - 4)},${n(L.ank[1] + 7)} Q${n(L.ank[0] - 4)},${n(L.ank[1] + 2)} ${n(L.ank[0])},${n(L.ank[1] + 1)} Q${n(L.ank[0] + 4)},${n(L.ank[1] + 2)} ${n(L.ank[0] + 4)},${n(L.ank[1] + 7)} Z" fill="${C.skinS}" ${ik_(0.5)}/>`).join("");
  let up = armDraw(R.arms[1], { skin: C.skinS, skinS: C.skinS }, { col: C.blouse, wU: 9.5, wF: 8, hand: 7, sleeve: 0.55 });
  up += `<path d="M-10,-134 C-14,-132 -15,-124 -14.4,-116 L-13.4,-96 L13.4,-96 L14,-116 C14.6,-124 13.6,-132 9.6,-134 Q0,-137 -10,-134 Z" fill="${C.blouse}" ${ik_()}/>`;
  for (let i = 0; i < 9; i++) up += ell(-12 + i * 3, -128 + (i % 2) * 2, 1.4, 1.4, C.emb[i % 4]) + ell(-12 + i * 3, -124.6, 0.7, 0.7, C.emb[(i + 2) % 4]);
  up += `<path d="M-15,-130 Q-18,-112 -14,-96 L-8,-94 Q-10,-112 -6,-130 Z" fill="${C.reb}" ${ik_()}/><path d="M14,-130 Q18,-110 15,-92 L9,-90 Q11,-112 6,-130 Z" fill="${C.reb}" ${ik_()}/>` + [-126, -118, -110, -102].map((y) => ln(`M-15,${y} L-8,${y + 1} M15,${y + 1} L8,${y + 2}`, C.rebL, 0.6)).join("") +
    Array.from({ length: 6 }, (_, i) => ln(`M${-14 + i * 1.2},-95 l${n(sw * 0.2)},6 M${9 + i * 1.2},-91 l${n(sw * 0.2)},6`, C.rebL, 0.4)).join("");
  up += `<path d="M-3,-134 L3,-134 L3,-139 L-3,-139 Z" fill="${C.skinS}" ${ik_(0.5)}/>` + ell(-9.4, -149, 2, 3.2, C.skinS, ik_(0.5)) + ell(9.4, -149, 2, 3.2, C.skinS, ik_(0.5));
  up += `<path d="M-9.6,-148 C-11,-168 11,-168 9.6,-148 C9,-140 4,-137 0,-137 C-4,-137 -9,-140 -9.6,-148 Z" fill="${C.hair}" ${ik_()}/>` + ln(`M0,-164 L0,-140 M-5,-160 Q-3,-150 -1,-140 M5,-160 Q3,-150 1,-140`, mix(C.hair, "#5a4a5a", 0.5), 0.5);
  const br = Array.from({ length: 9 }, (_, i) => [sw * (i / 8) * 1.4, -138 + i * 7.2]);
  up += `<path d="${ribbon(br, br.map((_, i) => 5 - i * 0.35))}" fill="${C.hair}" ${ik_(0.5)}/>` + br.slice(0, 8).map(([x, y]) => ln(`M${n(x - 2)},${n(y + 1)} q2,2.6 4,0`, mix(C.hair, "#5a4a5a", 0.6), 0.5)).join("") + `<path d="M${n(br[8][0] - 2)},${n(br[8][1])} l-2,7 M${n(br[8][0] + 2)},${n(br[8][1])} l2,7" stroke="${C.ribbon}" stroke-width="1.6" fill="none"/>`;
  up += armDraw(R.arms[0], C, { col: C.blouse, wU: 9.5, wF: 8, hand: 7, sleeve: 0.55 });
  g += `<path d="M-14,-98 Q-17,-60 ${n(-21 + sw)},-8 Q0,-4 ${n(21 + sw)},-8 Q17,-60 14,-98 Z" fill="${C.skirt}" ${ik_()}/>` + [-8, -2, 4, 10].map((x) => ln(`M${x * 0.8},-96 Q${n(x * 1.1 + sw * 0.4)},-50 ${n(x * 1.5 + sw)},-8`, C.skirtS, 0.8)).join("") + flat(`M${n(-20 + sw)},-14 Q0,-10 ${n(20 + sw)},-14 L${n(21 + sw)},-8 Q0,-4 ${n(-21 + sw)},-8 Z`, C.skirtS) + Array.from({ length: 10 }, (_, i) => ell(-18 + i * 4 + sw, -11, 0.8, 0.8, C.emb[i % 4])).join("");
  g += `<g transform="translate(0,${n(R.bob)}) rotate(${n(R.lean)} 0 ${n(R.hipY - R.bob)})">${up}</g>`;
  return { svg: wrap(c, st, g).svg };
}
export function boy(c, st = {}, t = 0) {
  if (!vis(c, st.Z ?? 4)) return { svg: "" };
  const C = { skin: T_("#b87a52"), skinS: T_("#8a5a3a"), hair: T_("#14100e"), manta: T_("#efe8d8"), mantaS: T_("#c8bea8"), hat: T_("#d8b870"), hatS: T_("#a88a48"), sash: T_("#c8202e") };
  const D = DIM.boy, R = rig(st, D);
  let g = [R.legs[1], R.legs[0]].map((L, i) => `<path d="${legRib(L, [8, 7.4, 6.4, 6, 5, 4.4])}" fill="${i ? C.manta : C.mantaS}" ${ik_()}/><path d="M${n(L.ank[0] - 3)},${n(L.ank[1] + 5)} Q${n(L.ank[0] - 3)},${n(L.ank[1])} ${n(L.ank[0])},${n(L.ank[1] - 1)} Q${n(L.ank[0] + 3)},${n(L.ank[1])} ${n(L.ank[0] + 3)},${n(L.ank[1] + 5)} Z" fill="${C.skinS}" ${ik_(0.5)}/>`).join("");
  let up = armDraw(R.arms[1], { skin: C.skinS, skinS: C.skinS }, { col: C.mantaS, wU: 6.4, wF: 5.4, hand: 4.6, sleeve: 0.7 });
  up += `<path d="M-7.6,-83 Q-9.4,-70 -8.6,-50 L8.6,-50 Q9.4,-70 7.6,-83 Q0,-85.6 -7.6,-83 Z" fill="${C.manta}" ${ik_()}/>` + `<path d="M-8.8,-56 L8.8,-56 L8.8,-52 L-8.8,-52 Z" fill="${C.sash}" ${ik_(0.4)}/>`;
  up += `<path d="M-6.4,-96 C-7.6,-110 7.6,-110 6.4,-96 C6,-90 3,-87 0,-87 C-3,-87 -6,-90 -6.4,-96 Z" fill="${C.hair}" ${ik_()}/>` + ell(-6.6, -96, 1.4, 2.2, C.skinS, ik_(0.4)) + ell(6.6, -96, 1.4, 2.2, C.skinS, ik_(0.4));
  if (st.hat) up += `<path d="M-15,-101 Q0,-96 15,-101 Q12,-104 7,-104 Q6,-112 0,-112 Q-6,-112 -7,-104 Q-12,-104 -15,-101 Z" fill="${C.hat}" ${ik_()}/>` + ln(`M-7,-104 Q0,-102 7,-104`, C.hatS, 0.8) + ln(`M-12,-102 Q0,-99 12,-102`, C.hatS, 0.4);
  up += armDraw(R.arms[0], C, { col: C.manta, wU: 6.4, wF: 5.4, hand: 4.6, sleeve: 0.7 });
  g += `<g transform="translate(0,${n(R.bob)}) rotate(${n(R.lean)} 0 ${n(R.hipY - R.bob)})">${up}</g>`;
  return { svg: wrap(c, st, g, st.size ?? 1).svg };
}
// the man riding away with the young bride: a bay horse at a walk (real proportions, hocks bend back), the man in a
// dark charro jacket and a wide sombrero, the bride side-saddle behind him, her veil streaming back. Facing +x.
export function rider(c, st = {}, t = 0) {
  if (!vis(c, st.Z ?? 12)) return { svg: "" };
  const C = { horse: T_("#7a4426"), horseS: T_("#552c18"), horseL: T_("#9a5a32"), mane: T_("#1a1210"), hoof: T_("#2a2420"), man: T_("#2a2228"), manL: T_("#c8a860"), hat: T_("#c8a878"), skin: T_("#b87a52"), bride: T_("#f4f0e8"), brideS: T_("#c8c0b0"), veil: T_("#ffffff"), saddle: T_("#5a3018") };
  const w0 = (st.walk ?? 0) * 3.2, lg = (ph) => Math.sin(w0 + ph);
  let g = "";
  // legs: far pair first (darker)
  const fleg = (x0, ph, far) => { const s2 = lg(ph) * 12, lift = Math.max(0, -lg(ph + 1.2)) * 8, k = [x0 + 2 + s2 * 0.4, -56 - lift], f = [x0 + 4 + s2, -16 - lift * 1.4], h2 = [x0 + 6 + s2 * 1.1, -2 - lift]; return `<path d="${ribbon([[x0, -104], k, f, h2], [15, 8, 6, 6.6])}" fill="${far ? C.horseS : C.horse}" ${ik_()}/><path d="M${n(h2[0] - 4)},${n(h2[1] - 3)} L${n(h2[0] + 4)},${n(h2[1] - 3)} L${n(h2[0] + 5)},${n(h2[1] + 2)} L${n(h2[0] - 4)},${n(h2[1] + 2)} Z" fill="${C.hoof}" ${ik_(0.5)}/>`; };
  const hleg = (x0, ph, far) => { const s2 = lg(ph) * 12, lift = Math.max(0, -lg(ph + 1.2)) * 8, st2 = [x0 + 12, -88], hk = [x0 - 6 + s2 * 0.4, -54 - lift], f = [x0 - 2 + s2, -16 - lift * 1.4], h2 = [x0 + s2 * 1.1, -2 - lift]; return `<path d="${ribbon([[x0, -122], st2, hk, f, h2], [26, 16, 8, 6, 6.6])}" fill="${far ? C.horseS : C.horse}" ${ik_()}/><path d="M${n(h2[0] - 4)},${n(h2[1] - 3)} L${n(h2[0] + 4)},${n(h2[1] - 3)} L${n(h2[0] + 5)},${n(h2[1] + 2)} L${n(h2[0] - 4)},${n(h2[1] + 2)} Z" fill="${C.hoof}" ${ik_(0.5)}/>`; };
  g += fleg(46, Math.PI, true) + hleg(-58, 0, true);
  // tail, body, neck, head
  g += `<path d="M-80,-138 Q-96,-120 -92,-84 Q-90,-72 -84,-70 Q-86,-96 -74,-126 Z" fill="${C.mane}" ${ik_()}/>`;
  g += `<path d="M40,-150 Q62,-170 74,-200 Q78,-210 86,-212 Q92,-212 96,-204 L118,-168 Q121,-160 114,-157 Q106,-155 98,-162 L86,-176 Q78,-166 72,-134 Q70,-114 60,-104 Q30,-94 0,-96 Q-40,-96 -58,-104 Q-80,-112 -84,-134 Q-84,-150 -66,-156 Q-30,-150 0,-148 Q22,-148 40,-150 Z" fill="${C.horse}" ${ik_()}/>` +
    flat(`M-60,-110 Q-20,-100 40,-102 Q58,-104 64,-112 L66,-104 Q40,-94 0,-96 Q-40,-96 -60,-104 Z`, C.horseS, `opacity="0.6"`) + flat(`M-70,-150 Q-40,-148 0,-146 L0,-142 Q-40,-144 -70,-146 Z`, C.horseL, `opacity="0.6"`);
  g += `<path d="M44,-150 Q64,-174 76,-204 Q80,-214 86,-214 Q84,-204 78,-190 Q70,-170 54,-152 Z" fill="${C.mane}"/>` + `<path d="M86,-212 L84,-222 L91,-212 Z" fill="${C.horse}" ${ik_(0.5)}/>` + ell(95, -196, 1.6, 1.4, "#0a0806") + ell(114, -163, 1.4, 1, "#1a1210") + ln(`M98,-184 L112,-168 M92,-196 L104,-196 L112,-168`, C.saddle, 1);
  g += fleg(56, 0, false) + hleg(-48, Math.PI, false);
  // saddle, the bride (side-saddle, behind), the man, his sombrero
  g += `<path d="M-14,-152 Q0,-160 30,-156 L32,-146 Q8,-144 -14,-144 Z" fill="${C.saddle}" ${ik_()}/>` + ln(`M12,-146 L14,-116 M10,-114 l8,0`, C.saddle, 1.4);
  g += `<path d="M-30,-152 Q-38,-128 -30,-104 Q-12,-98 2,-104 Q2,-130 -6,-152 Z" fill="${C.bride}" ${ik_()}/>` + ln(`M-24,-148 Q-28,-126 -22,-106 M-14,-150 Q-16,-126 -12,-104`, C.brideS, 0.7);
  g += `<path d="M-24,-154 Q-28,-176 -20,-190 L-6,-190 Q-2,-176 -6,-154 Z" fill="${C.bride}" ${ik_()}/>` + ell(-13, -198, 6, 7.4, C.skin, ik_()) + `<path d="M-19,-202 Q-13,-210 -7,-202 Q-14,-206 -19,-202 Z" fill="${T_("#2a1a14")}"/>`;
  const vw = Math.sin(t * 1.2) * 3;
  g += `<path d="M-18,-206 Q-40,-200 ${n(-62 + vw)},-182 Q${n(-74 + vw)},-170 ${n(-80 + vw)},-150 Q${n(-60 + vw)},-160 -40,-168 Q-26,-176 -10,-196 Z" fill="${C.veil}" opacity="0.85" ${ik_(0.5)}/>` + ln(`M-30,-196 Q-50,-186 ${n(-70 + vw)},-160`, C.brideS, 0.5);
  g += `<path d="M2,-152 L22,-150 L26,-126 L18,-104 L12,-104 L16,-126 L6,-140 Z" fill="${C.man}" ${ik_()}/>` + `<path d="M4,-154 Q2,-180 8,-196 L24,-196 Q30,-180 26,-154 Z" fill="${C.man}" ${ik_()}/>` + [-188, -180, -172].map((y) => ell(20, y, 0.9, 0.9, C.manL)).join("") + ln(`M6,-160 L26,-160`, C.manL, 0.8);
  g += `<path d="M-6,-180 Q-12,-170 -2,-166 Q4,-168 6,-176" fill="${C.bride}" ${ik_(0.5)}/>` + ell(16, -204, 6, 7.4, C.skin, ik_()) + `<path d="M-6,-210 Q16,-206 38,-210 Q32,-214 24,-214 Q24,-228 16,-230 Q8,-228 8,-214 Q0,-214 -6,-210 Z" fill="${C.hat}" ${ik_()}/>` + ln(`M8,-215 Q16,-213 24,-215`, C.man, 1.2);
  return { svg: wrap(c, st, g, st.size ?? 1).svg };
}

// ---------------------------------------------------------------- THE LIVING ROOM (the couch side)
// Cream walls, dark wood vigas, a Saltillo tile floor; the couch under the back window (rain), a sarape over its back,
// the tree on the left, the family altar shelf on the right (the Virgen de Guadalupe, veladoras, Grandma and
// Grandpa's photos, marigolds, a little nacimiento), papel picado across the wall, the coffee table with conchas.
export const LIVING = { z: 5.2, x0: -2.4, x1: 2.6, top: 2.7, window: { x0: -0.55, x1: 0.65, y0: 1.0, y1: 2.0 },
  couch: { x0: -0.65, x1: 1.3, z0: 4.3, z1: 5.05, seat: 0.46, back: 0.92, arm: 0.64 }, tree: { X: -1.2, Z: 4.6, h: 2.0 }, altar: { x0: 0.86, x1: 1.52, y: 1.22 },
  me: { X: -0.15, Z: 4.55 }, monitor: { X: 1.22, Z: 4.6 }, table: { x0: -0.4, x1: 0.95, z0: 3.4, z1: 3.9, y: 0.42 },
  cam: { couch: { x: 0.3, y: 1.0, z: 2.0, h0: 1060 }, wide: { x: 0.25, y: 1.35, z: -0.4, h0: 1000 }, tree: { x: -0.7, y: 1.2, z: 2.6, h0: 980 }, window: { x: 0.05, y: 1.5, z: 3.4, h0: 920 }, arm: { x: 1.35, y: 0.95, z: 3.7, h0: 900 } } };
function tileFloor(c, x0, x1, z0, z1, col, seed) {
  let s = flat(floorQ(c, x0, x1, Math.max(z0, c.z + 0.3), z1), col);
  const T = 0.4;
  for (let X = Math.ceil(x0 / T) * T; X <= x1; X += T) s += ln(`M${pt(P(c, X, 0.001, Math.max(z0, c.z + 0.35)))} L${pt(P(c, X, 0.001, z1))}`, mix(col, "#ffffff", 0.25), 1.4, `opacity="0.6"`);
  for (let Z = Math.ceil(Math.max(z0, c.z + 0.35) / T) * T; Z <= z1; Z += T) s += ln(`M${pt(P(c, x0, 0.001, Z))} L${pt(P(c, x1, 0.001, Z))}`, mix(col, "#ffffff", 0.25), 1.4, `opacity="0.6"`);
  for (let i = 0; i < 40; i++) { const X = lerp(x0, x1, hash(seed + i * 1.3)), Z = lerp(Math.max(z0, c.z + 0.5), z1, hash(seed + i * 2.9)), q = P(c, X, 0.001, Z); s += ell(q.x, q.y, q.s * 0.09, q.s * 0.02, mix(col, i % 2 ? "#8a3a1a" : "#f0b080", 0.3), `opacity="0.35"`); }
  return s;
}
function vigas(c, x0, x1, top, z0, z1) {
  let s = flat(quad(c, [x0, top, z0], [x1, top, z0], [x1, top, z1], [x0, top, z1]), S_("#e8dcc8"));
  for (let Z = z1; Z > Math.max(z0, c.z + 0.5); Z -= 0.7) s += shp(quad(c, [x0, top - 0.14, Z - 0.1], [x1, top - 0.14, Z - 0.1], [x1, top - 0.14, Z + 0.1], [x0, top - 0.14, Z + 0.1]), S_("#5a3a22"), 1) + flat(quad(c, [x0, top - 0.14, Z - 0.1], [x1, top - 0.14, Z - 0.1], [x1, top, Z - 0.1], [x0, top, Z - 0.1]), S_("#3a2414"));
  return s;
}
// a veladora (tall glass candle) at (X, Y, Z): coloured glass, a saint's image as a soft shape, a flame (night)
function veladora(c, X, Y, Z, t, col, seed) {
  const b = board(c, X, Y, Z); let s = shp(rect(b, -0.03, 0, 0.03, 0.2), S_("#f0ece4"), b.lw) + flat(rect(b, -0.027, 0.02, 0.027, 0.17), S_(col), `opacity="0.85"`) + flat(`M${b.pt(0, 0.15)} Q${b.pt(-0.02, 0.1)} ${b.pt(-0.015, 0.04)} L${b.pt(0.015, 0.04)} Q${b.pt(0.02, 0.1)} ${b.pt(0, 0.15)} Z`, S_("#f2e0b0"), `opacity="0.8"`);
  const f = fl(t, seed, 1.4), on = M.dark > 0.3;
  s += `<path d="M${b.pt(0, 0.19)} q${n(-b.k * 0.012)},${n(-b.k * 0.02)} 0,${n(-b.k * 0.05 * f)} q${n(b.k * 0.012)},${n(b.k * 0.028)} 0,${n(b.k * 0.05 * f)} Z" fill="#ffd27a"/>`;
  if (on) s += glow(b.x(0), b.y(0.2), b.k * 0.35 * f, "goldg", 0.55 * M.dark) + lightBlobs(b.x(0), b.y(0.12), [b.k * 0.5], LIGHT.candle, [0.08 * M.dark], seed, 1.2);
  return s;
}
export function living(c, t = 0, o = {}) {
  const K = LIVING, Cc = K.couch, Wn = K.window, b = board(c, 0, 0, K.z), tr0 = o.tree ?? 1, day = clamp(o.day ?? (M.dark < 0.3 ? 1 : 0)), rn = o.rain ?? 0;
  const wall = S_("#ead8b8"), wallS = mix(wall, "#000000", 0.2);
  let s = `<rect width="${W}" height="${H}" fill="${mix(wall, "#000000", 0.5)}"/>` + vigas(c, K.x0, K.x1, K.top, c.z + 0.3, K.z);
  s += flat(sideQ(c, K.x0, c.z + 0.3, K.z, 0, K.top), mix(wall, "#000000", 0.12)) + flat(sideQ(c, K.x1, c.z + 0.3, K.z, 0, K.top), mix(wall, "#000000", 0.16));
  s += tileFloor(c, K.x0, K.x1, c.z + 0.3, K.z, S_("#c06a3e"), 4);
  s += flat(rect(b, K.x0, 0, K.x1, K.top), wall) + flat(rect(b, K.x0, 0, K.x1, 0.12), S_("#8a5a3a"));
  // plaster texture: a few hand dabs
  for (let i = 0; i < 26; i++) { const q = [b.x(lerp(K.x0, K.x1, hash(i * 3.1))), b.y(lerp(0.3, K.top, hash(i * 1.9)))]; s += ell(q[0], q[1], b.k * (0.08 + 0.1 * hash(i)), b.k * 0.025, mix(wall, i % 2 ? "#ffffff" : "#c8a880", 0.3), `opacity="0.35"`); }
  // the window + sheer curtains tied back
  s += windowOn(b, Wn.x0, Wn.x1, Wn.y0, Wn.y1, t, { open: 0, rain: rn, wash: rn > 0.3 ? 0.8 : 0.1 });
  s += ln(`M${b.pt(Wn.x0 - 0.3, Wn.y1 + 0.15)} L${b.pt(Wn.x1 + 0.3, Wn.y1 + 0.15)}`, S_("#3a2a1a"), Math.max(2, b.k * 0.02));
  [[Wn.x0 - 0.28, Wn.x0 + 0.02], [Wn.x1 - 0.02, Wn.x1 + 0.28]].forEach(([a, e], i) => { const m2 = (a + e) / 2; s += flat(`M${b.pt(a, Wn.y1 + 0.14)} L${b.pt(e, Wn.y1 + 0.14)} Q${b.pt(m2 + (i ? -0.02 : 0.02), 1.3)} ${b.pt(e - (i ? 0.08 : -0.02), 0.95)} L${b.pt(e - (i ? 0.02 : -0.06), 0.5)} L${b.pt(a, 0.5)} Q${b.pt(a - 0.02, 1.2)} ${b.pt(a, Wn.y1 + 0.14)} Z`, S_("#f4ecdc"), `opacity="0.75"`) + ln(`M${b.pt(m2 - 0.07, 1.02)} Q${b.pt(m2, 0.98)} ${b.pt(m2 + 0.07, 1.02)}`, S_("#c8202e"), 2); });
  // papel picado across the wall
  s += papel(c, K.x0 + 0.2, K.x1 - 0.2, 2.5, K.z - 0.04, t, { seed: 2 });
  // the altar shelf: Guadalupe, veladoras, photos, marigolds, a little nacimiento, a rosary over the frame corner
  const A = K.altar;
  s += picture(b, A.x0 + 0.08, A.y + 0.22, A.x1 - 0.08, A.y + 0.95, "guadalupe", 3);
  s += shp(quad(c, [A.x0, A.y, K.z - 0.2], [A.x1, A.y, K.z - 0.2], [A.x1, A.y, K.z], [A.x0, A.y, K.z]), S_("#7a4a2a"), 1) + shp(quad(c, [A.x0, A.y - 0.04, K.z - 0.2], [A.x1, A.y - 0.04, K.z - 0.2], [A.x1, A.y, K.z - 0.2], [A.x0, A.y, K.z - 0.2]), S_("#5a3418"), 1);
  s += flat(`M${b.pt(A.x0 - 0.02, A.y - 0.04)} L${b.pt(A.x1 + 0.02, A.y - 0.04)} L${b.pt(A.x1 - 0.02, A.y - 0.22)} L${b.pt(A.x0 + 0.02, A.y - 0.22)} Z`, S_("#e8e0d0"), `opacity="0.95"`) + Array.from({ length: 8 }, (_, i) => flat(`M${b.pt(A.x0 + i * 0.085, A.y - 0.2)} l${n(b.k * 0.04)},${n(b.k * 0.05)} l${n(b.k * 0.04)},${n(-b.k * 0.05)} Z`, S_("#c8202e"))).join("");
  const sb = board(c, 0, A.y, K.z - 0.1);
  s += picture(sb, A.x0 + 0.02, 0, A.x0 + 0.16, 0.2, "abuela", 2) + picture(sb, A.x1 - 0.16, 0, A.x1 - 0.02, 0.18, "wedding", 4);
  s += veladora(c, A.x0 + 0.24, A.y, K.z - 0.1, t, "#c8202e", 1) + veladora(c, A.x1 - 0.24, A.y, K.z - 0.1, t, "#2a7a72", 2) + veladora(c, (A.x0 + A.x1) / 2, A.y, K.z - 0.16, t, "#e8a02a", 3);
  { const mb = board(c, A.x0 + 0.36, A.y, K.z - 0.14); s += shp(`M${mb.pt(-0.035, 0)} L${mb.pt(0.035, 0)} L${mb.pt(0.03, 0.1)} L${mb.pt(-0.03, 0.1)} Z`, S_("#8ab0c8"), mb.lw);
    for (let i = 0; i < 7; i++) { const q = [mb.x(-0.06 + 0.12 * hash(i * 2.2)), mb.y(0.12 + 0.08 * hash(i * 3.3))]; s += ln(`M${mb.pt(0, 0.08)} L${n(q[0])},${n(q[1])}`, S_("#3a7a3a"), 1) + flat(ring(q[0], q[1], mb.k * 0.025, 80 + i, 0.2, 10), S_("#f29a1a")) + ell(q[0], q[1], mb.k * 0.01, mb.k * 0.01, S_("#c86a0a")); } }
  // the couch: back, seat, arms; the sarape over its back; two pillows (one embroidered)
  { const lwc = LW(P(c, Cc.x0, 0.5, Cc.z0).s), cc = S_("#6a7a5a"), ccS = mix(cc, "#000000", 0.3), ccL = mix(cc, "#ffffff", 0.15);
    s += shadow(P(c, (Cc.x0 + Cc.x1) / 2, 0, (Cc.z0 + Cc.z1) / 2), 1.3, 0.9);
    s += shp(quad(c, [Cc.x0, Cc.back, Cc.z1 - 0.18], [Cc.x1, Cc.back, Cc.z1 - 0.18], [Cc.x1, 0.3, Cc.z1 - 0.12], [Cc.x0, 0.3, Cc.z1 - 0.12]), cc, lwc);
    const sq = [P(c, Cc.x0 + 0.5, Cc.back + 0.03, Cc.z1 - 0.18), P(c, Cc.x1 - 0.3, Cc.back + 0.03, Cc.z1 - 0.18), P(c, Cc.x1 - 0.5, Cc.seat + 0.15, Cc.z1 - 0.15), P(c, Cc.x0 + 0.3, Cc.seat + 0.15, Cc.z1 - 0.15)];
    s += sarape(sq.map((q) => [q.x, q.y]), 5, { lw: lwc });
    s += shp(quad(c, [Cc.x0 + 0.15, Cc.seat, Cc.z0 + 0.05], [Cc.x1 - 0.15, Cc.seat, Cc.z0 + 0.05], [Cc.x1 - 0.15, Cc.seat, Cc.z1 - 0.15], [Cc.x0 + 0.15, Cc.seat, Cc.z1 - 0.15]), ccL, lwc) + ln(`M${pt(P(c, (Cc.x0 + Cc.x1) / 2, Cc.seat, Cc.z0 + 0.05))} L${pt(P(c, (Cc.x0 + Cc.x1) / 2, Cc.seat, Cc.z1 - 0.15))}`, ccS, 1);
    s += shp(quad(c, [Cc.x0 + 0.1, Cc.seat, Cc.z0], [Cc.x1 - 0.1, Cc.seat, Cc.z0], [Cc.x1 - 0.1, 0.08, Cc.z0], [Cc.x0 + 0.1, 0.08, Cc.z0]), cc, lwc) + [Cc.x0 + 0.1, Cc.x1 - 0.1].map((X) => flat(quad(c, [X - 0.03, 0.08, Cc.z0], [X + 0.03, 0.08, Cc.z0], [X + 0.03, 0, Cc.z0], [X - 0.03, 0, Cc.z0]), S_("#3a2414"))).join("");
    for (const [xa, xb] of [[Cc.x0 - 0.05, Cc.x0 + 0.15], [Cc.x1 - 0.15, Cc.x1 + 0.05]]) { s += shp(quad(c, [xa, Cc.arm, Cc.z0], [xb, Cc.arm, Cc.z0], [xb, Cc.arm, Cc.z1], [xa, Cc.arm, Cc.z1]), ccL, lwc) + shp(quad(c, [xa, Cc.arm, Cc.z0], [xb, Cc.arm, Cc.z0], [xb, 0.08, Cc.z0], [xa, 0.08, Cc.z0]), ccS, lwc); }
    const pl = (X, col, emb) => { const q = P(c, X, Cc.seat + 0.22, Cc.z1 - 0.22), r = q.s * 0.2; return shp(`M${n(q.x - r)},${n(q.y - r)} Q${n(q.x)},${n(q.y - r * 0.8)} ${n(q.x + r)},${n(q.y - r)} Q${n(q.x + r * 0.8)},${n(q.y)} ${n(q.x + r)},${n(q.y + r)} Q${n(q.x)},${n(q.y + r * 0.8)} ${n(q.x - r)},${n(q.y + r)} Q${n(q.x - r * 0.8)},${n(q.y)} ${n(q.x - r)},${n(q.y - r)} Z`, S_(col), lwc) + (emb ? Array.from({ length: 6 }, (_, m) => { const a = m / 6 * Math.PI * 2; return ell(q.x + Math.cos(a) * r * 0.35, q.y + Math.sin(a) * r * 0.35, r * 0.18, r * 0.18, S_(["#e83a5a", "#2a8ad8", "#f2a23a"][m % 3])); }).join("") + ell(q.x, q.y, r * 0.15, r * 0.15, S_("#2aa86a")) : ""); };
    s += pl(Cc.x0 + 0.32, "#f2ede4", 1) + pl(Cc.x1 - 0.3, "#c8502a", 0); }
  // the monitor on the couch arm: standing on its foot, its picture glowing green
  const mo = clamp(o.monitor ?? 1);
  let monitor = "";
  if (o.monitorOnArm !== 0) { const mp = P(c, K.monitor.X, Cc.arm + 0.12, K.monitor.Z), pu = parentUnit(mp.x, mp.y, mp.s / 100, { screen: mo > 0.02 ? nvScreen(t, { state: o.nvState ?? "empty", noise: 0.6 }) : null, on: mo, bars: o.bars ?? 0.6, rot: -6, hand: 0, glow: 1 });
    monitor = pu.svg + (mo > 0.02 ? lightBlobs(mp.x, mp.y + mp.s * 0.1, [mp.s * 0.7, mp.s * 0.42, mp.s * 0.22], LIGHT.monitor, [0.07, 0.09, 0.1].map((a) => a * mo * M.dark), 41, 0.8) : ""); }
  // a floor lamp at the right, a poinsettia, the tree
  { const lb = board(c, 1.75, 0, 4.75); s += ln(`M${lb.pt(0, 0)} L${lb.pt(0, 1.55)}`, S_("#2a2220"), Math.max(2, lb.k * 0.02)) + shp(`M${lb.pt(-0.18, 1.5)} L${lb.pt(0.18, 1.5)} L${lb.pt(0.13, 1.78)} L${lb.pt(-0.13, 1.78)} Z`, mix(S_("#f2e6c8"), "#ffe0a0", (o.lamp ?? 0) * 0.8), lb.lw) + ell(lb.x(0), lb.y(0.01), lb.k * 0.16, lb.k * 0.03, S_("#2a2220"));
    if ((o.lamp ?? 0) > 0.02) s += lightBlobs(lb.x(0), lb.y(1.6), [lb.k * 1.2, lb.k * 0.7, lb.k * 0.4], LIGHT.lamp, [0.06, 0.08, 0.1].map((a) => a * o.lamp), 51); }
  { const pb = board(c, 1.62, 0, 4.4), k2 = pb.k / 100; s += shp(`M${pb.pt(-0.13, 0.3)} L${pb.pt(0.13, 0.3)} L${pb.pt(0.1, 0)} L${pb.pt(-0.1, 0)} Z`, S_("#b8582e"), pb.lw) + flat(rect(pb, -0.135, 0.26, 0.135, 0.31), S_("#c8202e"));
    for (let i = 0; i < 9; i++) { const a = -Math.PI * 0.9 + i / 8 * Math.PI * 0.8, L2 = 0.2 + 0.08 * hash(i), q = [pb.x(Math.cos(a) * L2 * 1.2), pb.y(0.42 - Math.sin(a) * L2 * 0.8)]; s += shp(`M${pb.pt(0, 0.42)} Q${n((pb.x(0) + q[0]) / 2 + 6 * k2)},${n((pb.y(0.42) + q[1]) / 2 - 6 * k2)} ${n(q[0])},${n(q[1])} Q${n((pb.x(0) + q[0]) / 2 - 6 * k2)},${n((pb.y(0.42) + q[1]) / 2 + 6 * k2)} ${pb.pt(0, 0.42)} Z`, S_(i % 3 ? "#c81e2a" : "#2a6a3a"), Math.max(0.5, pb.lw * 0.6)); }
    s += ell(pb.x(0), pb.y(0.42), pb.k * 0.025, pb.k * 0.025, S_("#f2d24a")); }
  s += tree(c, K.tree.X, K.tree.Z, K.tree.h, t, { lights: tr0 });
  // the coffee table (in front of the couch) with the conchas, a mug of champurrado, my phone
  let front = "";
  { const T = K.table, lwt = LW(P(c, T.x0, T.y, T.z0).s);
    front += shadow(P(c, (T.x0 + T.x1) / 2, 0, (T.z0 + T.z1) / 2), 0.8, 0.8) + shp(quad(c, [T.x0, T.y, T.z0], [T.x1, T.y, T.z0], [T.x1, T.y, T.z1], [T.x0, T.y, T.z1]), S_("#8a5a36"), lwt) + shp(quad(c, [T.x0, T.y, T.z0], [T.x1, T.y, T.z0], [T.x1, T.y - 0.06, T.z0], [T.x0, T.y - 0.06, T.z0]), S_("#5a3418"), lwt);
    for (const X of [T.x0 + 0.05, T.x1 - 0.05]) front += shp(quad(c, [X - 0.025, T.y - 0.06, T.z0 + 0.03], [X + 0.025, T.y - 0.06, T.z0 + 0.03], [X + 0.025, 0, T.z0 + 0.03], [X - 0.025, 0, T.z0 + 0.03]), S_("#4a2a14"), lwt);
    for (let i = 0; i < 5; i++) front += ln(`M${pt(P(c, T.x0 + 0.05, T.y + 0.001, lerp(T.z0, T.z1, (i + 0.5) / 5)))} L${pt(P(c, T.x1 - 0.05, T.y + 0.001, lerp(T.z0, T.z1, (i + 0.5) / 5 + 0.05)))}`, S_("#6a4024"), 1, `opacity="0.5"`);
    if (o.conchas !== 0) { const q = P(c, T.x0 + 0.35, T.y + 0.02, (T.z0 + T.z1) / 2); front += conchas(q.x, q.y, q.s / 100); }
    { const q = board(c, T.x1 - 0.25, T.y, T.z0 + 0.2); front += shp(rect(q, -0.045, 0, 0.045, 0.1), S_("#3a6ab8"), q.lw) + ell(q.x(0), q.y(0.1), q.k * 0.045, q.k * 0.012, S_("#5a2a18")) + ln(`M${q.pt(0.045, 0.08)} q${n(q.k * 0.03)},0 ${n(q.k * 0.03)},${n(q.k * 0.03)} q0,${n(q.k * 0.03)} ${n(-q.k * 0.03)},${n(q.k * 0.03)}`, S_("#3a6ab8"), Math.max(1, q.k * 0.01)) + (day ? "" : ln(`M${q.pt(0, 0.12)} q${n(q.k * 0.02)},${n(-q.k * 0.04)} 0,${n(-q.k * 0.08)}`, "#e8e4dc", 1.2, `opacity="0.25"`)); }
    const php = P(c, T.x1 - 0.5, T.y + 0.005, T.z0 + 0.25); front += phone(php.x, php.y, php.s / 100, { lit: o.phone?.lit ?? 0, rot: 12, sq: 0.45 }); }
  // light: the tree's warm pool on the floor + couch, the window's cold light, day sun patches
  if (day > 0.02) { const sp = P(c, (Wn.x0 + Wn.x1) / 2 + 0.3, 0.002, 3.6); s += lightBlobs(sp.x, sp.y, [sp.s * 0.9, sp.s * 0.55], "#fff0c8", [0.1 * day, 0.1 * day], 61, 0.3); }
  else { const tp = P(c, K.tree.X + 0.4, 0.002, K.tree.Z - 0.6); s += lightBlobs(tp.x, tp.y, [tp.s * 1.6, tp.s * 1.0, tp.s * 0.6], LIGHT.gold, [0.05, 0.06, 0.07].map((a) => a * tr0 * M.dark), 63, 0.35); }
  return { back: s + monitor, front };
}
// THE OTHER SIDE of the living room (seen from the couch): the TV wall, the dark hallway arch to the nursery on the
// left (a thin cold line of light under the far door), the tree on the right, papel picado. cam.pov = frame 0.
export const LIVTV = { z: 4.2, x0: -2.4, x1: 2.4, top: 2.7, arch: { x0: -1.9, x1: -0.95, y1: 2.15 }, tree: { X: 1.45, Z: 3.7, h: 2.0 },
  cam: { pov: { x: 0.1, y: 1.05, z: 0, h0: 940 }, wide: { x: 0, y: 1.3, z: -0.6, h0: 980 } } };
export function livingTV(c, t = 0, o = {}) {
  const K = LIVTV, b = board(c, 0, 0, K.z), wall = S_("#ead8b8"), A = K.arch;
  let s = `<rect width="${W}" height="${H}" fill="${mix(wall, "#000000", 0.5)}"/>` + vigas(c, K.x0, K.x1, K.top, c.z + 0.3, K.z);
  s += tileFloor(c, K.x0, K.x1, c.z + 0.3, K.z, S_("#c06a3e"), 9) + flat(rect(b, K.x0, 0, K.x1, K.top), wall) + flat(rect(b, K.x0, 0, K.x1, 0.12), S_("#8a5a3a"));
  // the hallway arch: a dark tunnel, the nursery door far down it
  const archD = `M${b.pt(A.x0, 0)} L${b.pt(A.x0, A.y1 - 0.4)} Q${b.pt(A.x0, A.y1)} ${b.pt((A.x0 + A.x1) / 2, A.y1)} Q${b.pt(A.x1, A.y1)} ${b.pt(A.x1, A.y1 - 0.4)} L${b.pt(A.x1, 0)} Z`;
  const hd = o.hall ?? 1;
  s += shp(archD, mix(S_("#2a2622"), "#000000", 0.5 * hd), b.lw * 1.6);
  { const far = board(c, (A.x0 + A.x1) / 2, 0, K.z + 5.5); s += flat(rect(far, -0.38, 0, 0.38, 2.0), mix(S_("#d8d4cc"), "#000000", 0.55 * hd)) + flat(rect(far, -0.38, 0, 0.38, 0.012), LIGHT.ghostL, `opacity="${n(0.9 * hd)}"`) + glow(far.x(0), far.y(0.01), far.k * 0.5, "ghostg", 0.45 * hd);
    s += flat(`M${b.pt(A.x0 + 0.02, 0)} L${pt(P(c, (A.x0 + A.x1) / 2 - 0.62, 0, K.z + 5.5))} L${pt(P(c, (A.x0 + A.x1) / 2 + 0.62, 0, K.z + 5.5))} L${b.pt(A.x1 - 0.02, 0)} Z`, mix(S_("#5a4a3a"), "#000000", 0.6 * hd)); }
  s += ln(`M${b.pt(A.x0 - 0.05, 0)} L${b.pt(A.x0 - 0.05, A.y1 - 0.4)} Q${b.pt(A.x0 - 0.05, A.y1 + 0.05)} ${b.pt((A.x0 + A.x1) / 2, A.y1 + 0.05)} Q${b.pt(A.x1 + 0.05, A.y1 + 0.05)} ${b.pt(A.x1 + 0.05, A.y1 - 0.4)} L${b.pt(A.x1 + 0.05, 0)}`, S_("#c8b89a"), Math.max(2, b.k * 0.04));
  s += papel(c, K.x0 + 0.1, K.x1 - 0.1, 2.48, K.z - 0.04, t, { seed: 5 });
  // the TV on a low console; its black glass holds the tree's lights
  { const tv = board(c, 0.1, 0.55, K.z - 0.08); s += shp(rect(board(c, 0, 0, K.z - 0.25), -0.8, 0.05, 0.95, 0.55), S_("#6a4428"), b.lw) + [[-0.75, -0.2], [-0.15, 0.4], [0.45, 0.9]].map(([a, e]) => shp(rect(board(c, 0, 0, K.z - 0.25), a, 0.12, e, 0.48), S_("#7a5434"), b.lw * 0.7) + ell(board(c, 0, 0, K.z - 0.25).x((a + e) / 2), board(c, 0, 0, K.z - 0.25).y(0.3), 3, 3, S_("#c8a060"))).join("");
    s += shp(rect(tv, -0.66, 0.08, 0.66, 0.84), "#07080b", tv.lw) + flat(`M${tv.pt(-0.62, 0.8)} L${tv.pt(-0.2, 0.8)} L${tv.pt(-0.62, 0.3)} Z`, "#ffffff", `opacity="0.04"`) + Array.from({ length: 9 }, (_, i) => ell(tv.x(0.2 + 0.4 * hash(i * 2.1)), tv.y(0.2 + 0.55 * hash(i * 3.7)), 2, 2, LIGHT.tree[i % 5], `opacity="${n(0.5 * (o.tree ?? 1))}"`)).join("") + shp(rect(tv, -0.08, 0, 0.08, 0.08), "#14161a", tv.lw); }
  // shelves with books (colour spines, no lettering) and family photos
  { const sh = board(c, 0, 0, K.z - 0.02); [1.55, 1.95].forEach((y, r2) => { s += shp(rect(sh, -0.3, y, 0.95, y + 0.03), S_("#6a4428"), sh.lw); let x = -0.27; for (let i = 0; i < 12 && x < 0.55; i++) { const w2 = 0.025 + 0.02 * hash(i * 3 + r2), h2 = 0.18 + 0.08 * hash(i + r2 * 7); s += shp(rect(sh, x, y + 0.03, x + w2, y + 0.03 + h2), S_(["#8a2a2a", "#2a4a7a", "#c8a050", "#3a6a4a", "#e8dcc0"][i % 5]), sh.lw * 0.5); x += w2 + 0.004; } s += picture(sh, 0.6, y + 0.03, 0.9, y + 0.3, r2 ? "grad" : "kids", 8 + r2); }); }
  s += picture(b, 1.0, 1.35, 1.35, 1.8, "wedding", 3);
  s += tree(c, K.tree.X, K.tree.Z, K.tree.h, t, { lights: o.tree ?? 1, seed: 11 });
  if ((o.tree ?? 1) > 0.02) { const tp = P(c, K.tree.X - 0.4, 0.002, K.tree.Z - 0.4); s += lightBlobs(tp.x, tp.y, [tp.s * 1.5, tp.s * 0.9], LIGHT.gold, [0.07, 0.08].map((a) => a * M.dark), 65, 0.35); }
  return { back: s, front: "" };
}

// ---------------------------------------------------------------- THE HALLWAY (to the nursery door)
// A narrow hall, family photos on the left wall, a nicho with a candle on the right, a woven runner, a nightlight low
// on the wall. The nursery door at the end: o.under = the cold line of light in the gap, o.water = a line of water
// seeping out under it and creeping toward us (fingers of it, glinting).
export const HALL = { w: 0.62, door: 6.0, top: 2.45, cam: { run: { x: 0, y: 1.45, z: 0.2, h0: 930 }, door: { x: 0.0, y: 0.3, z: 3.8, h0: 435, f: 1500 }, mid: { x: -0.1, y: 1.3, z: 2.6, h0: 960 } } };
export function hall(c, t = 0, o = {}) {
  const K = HALL, X0 = -K.w, X1 = K.w, Zd = K.door, b = board(c, 0, 0, Zd), wl = S_("#e2d2b4"), under = o.under ?? 1, wat = clamp(o.water || 0), lamp = o.lamp ?? 0;
  let s = `<rect width="${W}" height="${H}" fill="${mix(wl, "#000000", 0.6)}"/>`;
  s += flat(quad(c, [X0, K.top, c.z + 0.3], [X1, K.top, c.z + 0.3], [X1, K.top, Zd], [X0, K.top, Zd]), mix(S_("#e8e0d0"), "#000000", 0.2));
  s += flat(sideQ(c, X0, c.z + 0.3, Zd, 0, K.top), mix(wl, "#000000", 0.1)) + flat(sideQ(c, X1, c.z + 0.3, Zd, 0, K.top), mix(wl, "#000000", 0.22));
  s += flat(sideQ(c, X0, c.z + 0.3, Zd, 0, 0.1), S_("#8a5a3a")) + flat(sideQ(c, X1, c.z + 0.3, Zd, 0, 0.1), S_("#6a4428"));
  s += flat(floorQ(c, X0, X1, c.z + 0.3, Zd), S_("#a87a4a"));
  for (let i = 1; i < 8; i++) { const X = lerp(X0, X1, i / 8); s += ln(`M${pt(P(c, X, 0, c.z + 0.35))} L${pt(P(c, X, 0, Zd))}`, S_("#6a4428"), 1, `opacity="0.5"`); }
  // the runner: woven stripes
  if (c.y > 0.5) { const rx0 = -0.36, rx1 = 0.36, rEnd = Zd - 1.3; s += flat(floorQ(c, rx0, rx1, Math.max(0.6, c.z + 0.35), rEnd, 0.004), S_("#8a2a2a"));
    [[-0.3, -0.26, "#f2c23a"], [-0.2, -0.17, "#2a8a6a"], [0.17, 0.2, "#2a8a6a"], [0.26, 0.3, "#f2c23a"], [-0.03, 0.03, "#e8e4dc"]].forEach(([a, e, col]) => { s += flat(floorQ(c, a, e, Math.max(0.6, c.z + 0.35), rEnd, 0.005), S_(col)); });
    for (let Z = 1; Z < rEnd - 0.1; Z += 0.45) if (Z > c.z + 0.4) s += flat(floorQ(c, rx0, rx1, Z, Z + 0.06, 0.006), S_("#1a1420"), `opacity="0.6"`); }
  // photos on the left wall (family, quinceañera, a baby picture), the nicho + candle and the nightlight on the right
  [[1.6, 1.3, 1.75, "kids"], [2.4, 1.45, 1.9, "wedding"], [3.3, 1.2, 1.6, "grad"], [4.1, 1.45, 1.85, "abuela"], [4.9, 1.25, 1.6, "kids"]].forEach(([Z, y0, y1, kind], i) => {
    if (!vis(c, Z)) return; const z0 = Z - 0.16, z1 = Z + 0.16, fr = mix(S_(["#5a3a22", "#c8a050", "#2a2a2a"][i % 3]), "#000000", 0.1), bg = S_({ kids: "#9ac8a8", wedding: "#d8d0c4", grad: "#3a5a9a", abuela: "#a8b8c0" }[kind]);
    s += shp(sideQ(c, X0 + 0.01, z0, z1, y0, y1), fr, 1) + flat(sideQ(c, X0 + 0.012, z0 + 0.03, z1 - 0.03, y0 + 0.04, y1 - 0.04), bg);
    const hp = P(c, X0 + 0.015, lerp(y0, y1, 0.62), Z), hb = P(c, X0 + 0.015, lerp(y0, y1, 0.3), Z); s += ell(hp.x, hp.y, hp.s * 0.02, hp.s * 0.04, S_("#c8956a")) + ell(hb.x, hb.y, hb.s * 0.025, hb.s * 0.06, S_(["#d83a3a", "#22222a", "#6a1a2a", "#3a3a4a"][i % 4]));
  });
  if (vis(c, 3.6)) { s += shp(`M${pt(P(c, X1, 1.2, 3.45))} L${pt(P(c, X1, 1.2, 3.75))} L${pt(P(c, X1, 1.55, 3.75))} Q${pt(P(c, X1, 1.72, 3.6))} ${pt(P(c, X1, 1.55, 3.45))} Z`, mix(S_("#4a3a2a"), "#000000", 0.4), 1);
    const cp = P(c, X1 - 0.02, 1.22, 3.6); s += veladora(c, X1 - 0.06, 1.2, 3.6, t, "#c8202e", 7); }
  if (vis(c, 2.8)) { const nl = P(c, X1 - 0.01, 0.3, 2.8); s += ell(nl.x, nl.y, nl.s * 0.02, nl.s * 0.035, "#ffe0a0") + lightBlobs(nl.x, nl.y, [nl.s * 0.5, nl.s * 0.25], LIGHT.lamp, [0.08, 0.1].map((a) => a * M.dark), 71, 0.9); }
  // the nursery door: six panels, a felt star wreath on a hook, the knob
  const dx0 = -0.43, dx1 = 0.43, dy = 2.04, dcol = S_("#f0ece4");
  s += shp(rect(b, dx0 - 0.06, 0, dx1 + 0.06, dy + 0.06), S_("#e0dcd2"), b.lw);
  const swing = clamp(o.swing || 0);
  if (swing > 0) {   // v6e: the door swings open IN PERSPECTIVE (hinge on the left jamb, the far edge sweeping away from us), the room beyond (o.beyond, drawn with a camera that matches) shows in the doorway
    const cid = "ds" + (UID++), Ld = dx1 - dx0, th = swing * 1.75, ca = Math.cos(th), sa = Math.sin(th);
    s += `<clipPath id="${cid}"><path d="${rect(b, dx0, 0.012, dx1, dy)}"/></clipPath><g clip-path="url(#${cid})"><rect width="${W}" height="${H}" fill="#05070d"/>${o.beyond || ""}</g>`;
    const Q = (u, y) => P(c, dx0 + u * Ld * ca, y, Zd + u * Ld * sa), shade = mix(dcol, "#000000", 0.45 * swing);
    s += shp(`M${pt(Q(0, 0.012))} L${pt(Q(1, 0.012))} L${pt(Q(1, dy))} L${pt(Q(0, dy))} Z`, shade, b.lw);
    [[0.08, 0.47], [0.53, 0.95]].forEach(([u0, u1]) => [[0.12, 0.62], [0.72, 1.35], [1.45, 1.95]].forEach(([y0, y1]) => { s += shp(`M${pt(Q(u0, y0))} L${pt(Q(u1, y0))} L${pt(Q(u1, y1))} L${pt(Q(u0, y1))} Z`, mix(shade, "#000000", 0.06), b.lw * 0.6); }));
    const kq = Q(0.92, 1.0); s += ell(kq.x, kq.y, Math.max(2, b.k * 0.03 * ca), b.k * 0.03, S_("#c8a060"), ik_(b.lw * 0.6));
  } else {
  s += shp(rect(b, dx0, 0.012, dx1, dy), dcol, b.lw);
    [[0.08, 0.95, 0.12, 0.62], [0.08, 0.95, 0.72, 1.35], [0.08, 0.95, 1.45, 1.95]].forEach(([u0, u1, y0, y1]) => { s += shp(rect(b, lerp(dx0, dx1, u0), y0, lerp(dx0, dx1, 0.47), y1), mix(dcol, "#000000", 0.06), b.lw * 0.6) + shp(rect(b, lerp(dx0, dx1, 0.53), y0, lerp(dx0, dx1, u1), y1), mix(dcol, "#000000", 0.06), b.lw * 0.6); });
    s += ell(b.x(dx1 - 0.08), b.y(1.0), b.k * 0.03, b.k * 0.03, S_("#c8a060"), ik_(b.lw * 0.6));
    { const q = [b.x(0), b.y(1.62)], r = b.k * 0.12; s += ln(`M${n(q[0])},${n(q[1] - r * 1.6)} L${n(q[0])},${n(q[1] - r)}`, S_("#c8202e"), Math.max(1, b.k * 0.006)) + ell(q[0], q[1], r, r, "none", `stroke="${S_("#d8d0c0")}" stroke-width="${n(b.k * 0.03)}"`) + Array.from({ length: 7 }, (_, i) => { const a = i / 7 * Math.PI * 2; return ell(q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r, r * 0.22, r * 0.22, S_(["#f2d27a", "#a8c8e8", "#e8a8b8"][i % 3])); }).join(""); }
  }
  // the gap under the door: a thin cold light line (flickering); the water coming out of it in rounded tongues that
  // creep toward us along the boards (dark, glossy, a pale rim catching the gap light), grit and a leaf carried in it,
  // two bare wet footprints inside the spill
  if (wat > 0.01) {
    // one thin sheet, flat on the boards: an irregular edge (seeded lobes, a slow creep with t), wider than the door
    // where it has spread, darker where it is deep, a bright rim along the edge, the gap light reflected as a streak
    // v4 (Sol R1 #24): it LEAKS from the threshold gap (a thin dark band the width of the door) and spreads from there;
    // no wings past the jamb, a softer rim
    const R = 0.03 + 1.5 * wat, N = 30, edge = [], inner = [];
    for (let i = 0; i <= N; i++) { const u = i / N, a2 = lerp(-1, 1, u), lob = 0.62 + 0.22 * Math.sin(u * 11.3 + 1.7) + 0.12 * Math.sin(u * 29.1 + 0.4) + 0.06 * Math.sin(u * 53 + t * 0.6);
      const reach = R * Math.pow(Math.max(0, 1 - a2 * a2), 0.55) * lob * (1 + 0.025 * Math.sin(t * 0.9 + i)), X = Math.max(X0 + 0.03, Math.min(X1 - 0.03, a2 * (dx1 - 0.02) * (0.75 + 0.25 * Math.min(1, wat * 2) + 0.35 * wat * Math.min(1, R / 0.6) * (1 - Math.abs(a2))) + jit(i * 3.3, 0.02 * wat)));
      edge.push(P(c, X, 0.002, Zd - 0.01 - reach)); inner.push(P(c, X * 0.82, 0.003, Zd - 0.01 - reach * 0.55)); }
    const close = [P(c, dx1 - 0.02, 0.002, Zd - 0.005), P(c, dx0 + 0.02, 0.002, Zd - 0.005)];
    const sm = (pts) => `M${pt(pts[0])} ` + pts.slice(1).map((q, i) => { const p0 = pts[i]; return `Q${pt(p0)} ${n((p0.x + q.x) / 2)},${n((p0.y + q.y) / 2)}`; }).join(" ") + ` L${pt(pts[pts.length - 1])}`;
    const sheet = sm(edge) + ` L${pt(close[0])} L${pt(close[1])} Z`, deep = sm(inner) + ` L${pt(close[0])} L${pt(close[1])} Z`, wid = "ws" + (UID++), gid = "wg" + (UID++);
    const g0 = P(c, 0, 0.002, Zd), g1 = P(c, 0, 0.002, Zd - R * 0.9);
    s += `<path d="${sheet}" fill="#0e1830" opacity="0.82"/>` + `<path d="${deep}" fill="#060c1c" opacity="0.5"/>`;
    s += `<linearGradient id="${gid}" x1="0" y1="${n(g0.y)}" x2="0" y2="${n(g1.y)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#9fc4e8" stop-opacity="${n(0.55 * under)}"/><stop offset="1" stop-color="#9fc4e8" stop-opacity="0"/></linearGradient>` +
      `<clipPath id="${wid}"><path d="${sheet}"/></clipPath><g clip-path="url(#${wid})">` + `<path d="M${pt(P(c, dx0 + 0.04, 0.002, Zd))} L${pt(P(c, dx1 - 0.04, 0.002, Zd))} L${pt(P(c, (dx1 - 0.04) * 0.6, 0.002, Zd - R))} L${pt(P(c, (dx0 + 0.04) * 0.6, 0.002, Zd - R))} Z" fill="url(#${gid})"/>` +
      [0.2, 0.42, 0.66].map((v, i) => { const Zr = Zd - R * v - 0.02 * Math.sin(t * 2 + i), q1 = P(c, -0.25 + 0.1 * i, 0.003, Zr), q2 = P(c, 0.1 + 0.08 * i, 0.003, Zr); return ln(`M${pt(q1)} L${pt(q2)}`, "#dfeaff", 1.4, `opacity="${n(0.4 * under)}"`); }).join("") + `</g>`;
    s += ln(sm(edge), "#bcd6f0", 1.5, `opacity="0.55"`) + edge.filter((_, i) => i % 5 === 2).map((q) => ell(q.x, q.y - 1, 2.4, 0.9, "#f2f8ff", `opacity="0.5"`)).join("");
    // the threshold leak: a thin wet band under the whole door, glinting where the gap light hits it
    { const a0 = P(c, dx0 + 0.01, 0.002, Zd), a1 = P(c, dx1 - 0.01, 0.002, Zd), b0 = P(c, dx0 + 0.02, 0.002, Zd - 0.035), b1 = P(c, dx1 - 0.02, 0.002, Zd - 0.035);
      s += `<path d="M${pt(a0)} L${pt(a1)} L${pt(b1)} L${pt(b0)} Z" fill="#060c1c" opacity="0.85"/>` + ln(`M${pt(b0)} L${pt(b1)}`, "#9fc4e8", 1.2, `opacity="${n(0.5 * under)}"`); }
    // grit + a mesquite leaf riding the water, two bare wet footprints inside the spill
    for (let i = 0; i < 9; i++) { const X = lerp(-0.32, 0.32, hash(i * 3.7)), Z = Zd - 0.05 - R * 0.6 * hash(i * 1.9) - 0.02 * frac(t * 0.3 + hash(i)), q = P(c, X, 0.004, Z); s += ell(q.x, q.y, Math.max(1.2, q.s * 0.004), Math.max(0.8, q.s * 0.0025), "#3a2a1a", `opacity="0.8"`); }
    { const q = P(c, 0.08, 0.005, Zd - R * 0.45 - 0.03 * Math.sin(t)), r = q.s * 0.03; s += `<path d="M${n(q.x - r)},${n(q.y)} Q${n(q.x)},${n(q.y - r * 0.5)} ${n(q.x + r)},${n(q.y)} Q${n(q.x)},${n(q.y + r * 0.4)} ${n(q.x - r)},${n(q.y)} Z" fill="#5a6a3a" ${ik_(0.6)}/>`; }
    if (wat > 0.3) s += footprint(c, -0.07, Zd - 0.3, { heading: -90, side: 1, a: 1, col: "#02040a", rim: "#9fc4e8" }) + footprint(c, 0.06, Zd - 0.3 - R * 0.42, { heading: -90, side: -1, a: clamp((wat - 0.4) * 3), col: "#02040a", rim: "#9fc4e8" });
  }
  if (under > 0.02) { const fl = 0.75 + 0.25 * Math.sin(t * 13) * Math.sin(t * 7.3 + 1), g0 = P(c, dx0, 0, Zd), g1 = P(c, dx1, 0, Zd), gh = Math.max(4, Math.min(9, 0.012 * g0.s));
    s += `<rect x="${n(g0.x)}" y="${n(g0.y - gh)}" width="${n(g1.x - g0.x)}" height="${n(gh)}" fill="#9fc4e8" opacity="${n(under * fl)}"/>` + lightBlobs((g0.x + g1.x) / 2, g0.y, [(g1.x - g0.x) * 0.75], "#9fc4e8", [0.16 * under * fl], 73, 0.16); }
  // a low camera: the boards run all the way down to the bottom of the frame; their seams and end joints, a dull sheen
  if (c.y < 0.5) { for (let i = -9; i <= 9; i++) { const X = i * 0.075; s += ln(`M${pt(P(c, X, 0.001, c.z + 0.27))} L${pt(P(c, X, 0.001, Zd))}`, "#140c08", 1.4, `opacity="0.55"`); for (let j = 0; j < 6; j++) { const Z = c.z + 0.4 + j * 0.42 + hash(i * 3.1 + j) * 0.35; if (Z < Zd - 0.1) s += ln(`M${pt(P(c, X, 0.001, Z))} L${pt(P(c, X + 0.075, 0.001, Z))}`, "#140c08", 1.2, `opacity="0.5"`); } }
    s += lightBlobs(P(c, 0, 0, Zd - 0.9).x, P(c, 0, 0, Zd - 0.9).y, [520], "#7a90b8", [0.05 * under], 5, 0.5); }
  if (c.y < 0.5) { const ne = P(c, 0, 0, c.z + 0.26); s = s.replace(/^(<rect[^>]*\/>)/, `$1<rect x="0" y="${n(ne.y - 2)}" width="${W}" height="${n(H - ne.y + 2)}" fill="${S_("#a87a4a")}"/>`); }
  if (lamp > 0.02) s += lightBlobs(W / 2, P(c, 0, K.top, 1.5).y, [500, 300], LIGHT.lamp, [0.05 * lamp, 0.06 * lamp], 75, 0.5);
  return { back: s, front: "" };
}

// ---------------------------------------------------------------- THE FRONT DOOR (Mom leaving)
// The entry: the front door open on the night porch (porch light, the neighbour's Christmas lights on the eaves, the
// car at the curb with its headlights on, a wet street), a wreath on the door, coat hooks, a mirror, a little table with
// a key bowl and a Guadalupe candle, a woven mat. Mom stands just inside.
export const FRONT = { z: 4.0, door: { x0: -0.48, x1: 0.48, y1: 2.06 }, mom: { X: 0.05, Z: 3.25 }, cam: { door: { x: 0.15, y: 1.32, z: 0.9, h0: 1000 }, close: { x: 0.25, y: 1.4, z: 2.0, h0: 900 } } };
export function frontDoor(c, t = 0, o = {}) {
  const K = FRONT, Dd = K.door, b = board(c, 0, 0, K.z), wall = S_("#ead8b8"), op = clamp(o.open ?? 1), car = clamp(o.car ?? 1);
  let s = `<rect width="${W}" height="${H}" fill="${mix(wall, "#000000", 0.5)}"/>` + vigas(c, -2.4, 2.4, 2.7, c.z + 0.3, K.z);
  s += tileFloor(c, -2.4, 2.4, c.z + 0.3, K.z, S_("#c06a3e"), 12) + flat(rect(b, -2.4, 0, 2.4, 2.7), wall) + flat(rect(b, -2.4, 0, 2.4, 0.12), S_("#8a5a3a"));
  // the outside through the doorway: porch, yard, street, the car with headlights, the neighbour's lights
  const X0 = b.x(Dd.x0), X1 = b.x(Dd.x1), Y0 = b.y(Dd.y1), Y1 = b.y(0), id = "fd" + (UID++), w = X1 - X0, h = Y1 - Y0, R = (u, v) => `${n(X0 + u * w)},${n(Y0 + v * h)}`;
  let out = `<rect x="${n(X0)}" y="${n(Y0)}" width="${n(w)}" height="${n(h)}" fill="${M.out}"/>` + `<rect x="${n(X0)}" y="${n(Y0)}" width="${n(w)}" height="${n(h * 0.45)}" fill="${M.sky[1]}"/>`;
  out += flat(`M${R(-0.1, 0.42)} L${R(0.3, 0.3)} L${R(0.7, 0.42)} L${R(0.7, 0.62)} L${R(-0.1, 0.62)} Z`, mix(M.sky[0], "#000000", 0.2)) + flat(`M${R(0.05, 0.48)} L${R(0.2, 0.48)} L${R(0.2, 0.58)} L${R(0.05, 0.58)} Z`, "#ffc870", `opacity="0.8"`);
  out += Array.from({ length: 10 }, (_, i) => ell(X0 + w * lerp(-0.08, 0.68, i / 9), Y0 + h * (0.31 + Math.abs(i / 9 - 0.5) * 0.2), 2.4, 2.4, LIGHT.tree[i % 5])).join("");
  out += flat(`M${R(0, 0.66)} L${R(1, 0.66)} L${R(1, 1)} L${R(0, 1)} Z`, mix(M.sky[0], "#2a2a34", 0.4)) + ln(`M${R(0, 0.72)} L${R(1, 0.71)}`, mix(M.sky[2], "#ffffff", 0.2), 1.4, `opacity="0.5"`);
  if (car > 0.02) { out += flat(`M${R(0.38, 0.66)} L${R(0.48, 0.56)} L${R(0.92, 0.56)} L${R(1.05, 0.62)} L${R(1.08, 0.7)} L${R(0.38, 0.7)} Z`, "#12141c") + flat(`M${R(0.5, 0.57)} L${R(0.6, 0.57)} L${R(0.6, 0.61)} L${R(0.48, 0.61)} Z`, "#3a4a6a", `opacity="0.7"`) + ell(X0 + w * 0.4, Y0 + h * 0.66, 5, 3.5, "#fff6d0") + glow(X0 + w * 0.36, Y0 + h * 0.66, w * 0.35, "goldg", 0.9 * car) + flat(`M${R(0.4, 0.66)} L${R(-0.2, 0.62)} L${R(-0.2, 0.74)} Z`, "#fff0c0", `opacity="${n(0.18 * car)}"`) + ln(`M${R(0.4, 0.71)} L${R(0.42, 0.95)}`, "#fff0c0", 3, `opacity="${n(0.25 * car)}"`); }
  out += flat(`M${R(0, 0.86)} L${R(1, 0.86)} L${R(1, 1)} L${R(0, 1)} Z`, S_("#7a6a5a")) + rain(t, { n: 20, a: 0.35 * (o.rain ?? 0), x0: X0, x1: X1, y0: Y0, y1: Y1, speed: 900, w: 1 });
  s += `<clipPath id="${id}"><rect x="${n(X0)}" y="${n(Y0)}" width="${n(w)}" height="${n(h)}"/></clipPath><g clip-path="url(#${id})">${out}</g>`;
  // the porch light spills in on the tiles
  s += flat(`M${b.pt(Dd.x0, 0.002)} L${b.pt(Dd.x1, 0.002)} L${pt(P(c, Dd.x1 + 0.5, 0.002, K.z - 1.6))} L${pt(P(c, Dd.x0 - 0.2, 0.002, K.z - 1.6))} Z`, LIGHT.lamp, `opacity="${n(0.16 * op * M.dark)}" style="mix-blend-mode:screen"`);
  // the door trim first: the leaf swung into the room is NEARER than the trim, so its top edge may rise above it in one
  // piece (v4, Sol R1 #5: no detached triangle over the door)
  s += ln(`M${b.pt(Dd.x0 - 0.06, 0)} L${b.pt(Dd.x0 - 0.06, Dd.y1 + 0.06)} L${b.pt(Dd.x1 + 0.06, Dd.y1 + 0.06)} L${b.pt(Dd.x1 + 0.06, 0)}`, S_("#e8e0d0"), Math.max(2, b.k * 0.05));
  // the door leaf swung in (hinged left), the wreath on it
  { const ang = op * 1.25, hx = Dd.x0, L2 = Dd.x1 - Dd.x0, ex = hx + Math.cos(ang) * L2, ez = K.z - Math.sin(ang) * L2;
    s += shp(quad(c, [hx, 0.01, K.z], [ex, 0.01, ez], [ex, Dd.y1, ez], [hx, Dd.y1, K.z]), S_("#7a4a2a"), 1.2) + flat(quad(c, [lerp(hx, ex, 0.12), 0.15, lerp(K.z, ez, 0.12)], [lerp(hx, ex, 0.88), 0.15, lerp(K.z, ez, 0.88)], [lerp(hx, ex, 0.88), 0.95, lerp(K.z, ez, 0.88)], [lerp(hx, ex, 0.12), 0.95, lerp(K.z, ez, 0.12)]), S_("#6a3e22")) + flat(quad(c, [lerp(hx, ex, 0.12), 1.08, lerp(K.z, ez, 0.12)], [lerp(hx, ex, 0.88), 1.08, lerp(K.z, ez, 0.88)], [lerp(hx, ex, 0.88), 1.9, lerp(K.z, ez, 0.88)], [lerp(hx, ex, 0.12), 1.9, lerp(K.z, ez, 0.12)]), S_("#6a3e22"));
    const wc = P(c, lerp(hx, ex, 0.5), 1.5, lerp(K.z, ez, 0.5)), r = wc.s * 0.2, sqz = Math.max(0.3, Math.cos(ang));
    s += Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2; return ell(wc.x + Math.cos(a) * r * sqz, wc.y + Math.sin(a) * r, r * 0.32 * sqz, r * 0.32, S_(i % 2 ? "#2a6a3a" : "#3a7a42")); }).join("") + [0, 5, 10].map((i) => { const a = i / 16 * Math.PI * 2; return ell(wc.x + Math.cos(a) * r * sqz, wc.y + Math.sin(a) * r, r * 0.12 * sqz, r * 0.12, S_("#c8202e")); }).join("") + flat(`M${n(wc.x)},${n(wc.y + r * 0.9)} l${n(-r * 0.3 * sqz)},${n(r * 0.5)} l${n(r * 0.3 * sqz)},${n(-r * 0.15)} l${n(r * 0.3 * sqz)},${n(r * 0.15)} Z`, S_("#c8202e")); }
  // coat hooks (Dad's jacket gone, my hoodie, a scarf), a mirror, the table with keys + candle, the nicho, the mat
  { const hb = board(c, 0, 0, K.z - 0.02); s += shp(rect(hb, 0.75, 1.62, 1.45, 1.7), S_("#5a3a22"), hb.lw) + [0.85, 1.1, 1.35].map((x) => ln(`M${hb.pt(x, 1.62)} q${n(hb.k * 0.02)},${n(hb.k * 0.05)} ${n(hb.k * 0.04)},${n(hb.k * 0.03)}`, S_("#c8a060"), Math.max(1.5, hb.k * 0.012))).join("");
    s += shp(`M${hb.pt(0.98, 1.6)} Q${hb.pt(0.94, 1.3)} ${hb.pt(0.98, 0.95)} L${hb.pt(1.24, 0.95)} Q${hb.pt(1.26, 1.3)} ${hb.pt(1.2, 1.6)} Z`, S_("#8a2e3a"), hb.lw) + ln(`M${hb.pt(1.0, 1.02)} L${hb.pt(1.22, 1.02)}`, S_("#5e1c28"), Math.max(1.5, hb.k * 0.01));
    s += shp(`M${hb.pt(0.8, 1.6)} L${hb.pt(0.76, 1.05)} L${hb.pt(0.86, 1.05)} L${hb.pt(0.9, 1.6)} Z`, S_("#d8a83a"), hb.lw) + [1.45, 1.3, 1.15].map((y) => ln(`M${hb.pt(0.775, y)} L${hb.pt(0.885, y)}`, S_("#a8202e"), Math.max(1, hb.k * 0.008))).join("");
    s += shp(`M${hb.pt(-1.55, 1.15)} a${n(hb.k * 0.28)},${n(hb.k * 0.4)} 0 1 0 ${n(hb.k * 0.56)},0 a${n(hb.k * 0.28)},${n(hb.k * 0.4)} 0 1 0 ${n(-hb.k * 0.56)},0 Z`, S_("#c8a050"), hb.lw) + ell(hb.x(-1.27), hb.y(1.15), hb.k * 0.24, hb.k * 0.35, mix(S_("#5a6a7a"), M.out, 0.3)) + ln(`M${hb.pt(-1.42, 1.38)} L${hb.pt(-1.3, 1.46)}`, "#ffffff", 2, `opacity="0.25"`);
    const tb = 0.82; s += shp(quad(c, [-1.6, tb, K.z - 0.35], [-0.95, tb, K.z - 0.35], [-0.95, tb, K.z - 0.02], [-1.6, tb, K.z - 0.02]), S_("#7a4a2a"), 1) + shp(quad(c, [-1.6, tb, K.z - 0.35], [-0.95, tb, K.z - 0.35], [-0.95, tb - 0.1, K.z - 0.35], [-1.6, tb - 0.1, K.z - 0.35]), S_("#5a3418"), 1) + [-1.56, -0.99].map((X) => ln(`M${pt(P(c, X, tb - 0.1, K.z - 0.33))} L${pt(P(c, X, 0, K.z - 0.33))}`, S_("#4a2a14"), 3)).join("");
    { const kb = P(c, -1.4, tb + 0.01, K.z - 0.18); s += ell(kb.x, kb.y, kb.s * 0.1, kb.s * 0.035, S_("#2a7a9a"), ik_(1)) + ln(`M${n(kb.x - kb.s * 0.04)},${n(kb.y - 2)} l${n(kb.s * 0.05)},-3`, S_("#d8d4c8"), 2); }
    s += veladora(c, -1.12, tb, K.z - 0.15, t, "#2a7a72", 9);
    s += flat(floorQ(c, Dd.x0 - 0.05, Dd.x1 + 0.05, K.z - 0.7, K.z - 0.05, 0.004), S_("#8a5a3a")) + [0.15, 0.35, 0.55].map((v) => flat(floorQ(c, Dd.x0, Dd.x1, lerp(K.z - 0.7, K.z - 0.05, v), lerp(K.z - 0.7, K.z - 0.05, v) + 0.06, 0.005), S_("#c8202e"))).join(""); }
  return { back: s, front: "" };
}

// ---------------------------------------------------------------- THE BACK YARD + THE WASH
// From the back patio: clay pots (agave, a prickly pear, geraniums), the grill, a plastic chair, string lights on the
// patio beam, the dry yard and a mesquite, the chain-link fence, the concrete wash (trapezoid channel, expansion
// joints, a low-flow strip), the far fences of the next street's yards, power poles, the mountains.
// o.water 0..1 brown water running fast (streaks moving +X by t), o.rain, o.night 0|1. cam.wash looks down into it.
// Returns { back, front } and the front split as wash (the water over her), ground (our yard + fence), props: someone
// standing in our yard goes between ground and props (s.back + s.wash + s.ground + figure + s.props).
export const YARD = { fence: 9.0, lip: 9.6, bot0: 11.0, bot1: 15.6, lip2: 17.0, fence2: 17.5, depth: 1.7,
  cam: { yard: { x: 0.2, y: 2.5, z: 1.6, h0: 700 }, wash: { x: 0, y: 2.3, z: 7.8, h0: 560 }, her: { x: -0.6, y: 1.0, z: 9.3, h0: 820 }, low: { x: -0.4, y: 0.9, z: 4.5, h0: 930 } }, her: { Z: 13.4 } };
export function yard(c, t = 0, o = {}) {
  const K = YARD, wat = clamp(o.water || 0), rn = o.rain ?? 0, night = !!o.night, hz = P(c, 0, 0, 400).y;
  let s = `<rect width="${W}" height="${H}" fill="${M.sky[0]}"/>` + [0.35, 0.6, 0.85].map((v, i) => `<rect x="0" y="${n(hz * v)}" width="${W}" height="${n(H)}" fill="${M.sky[i + 1]}"/>`).join("");
  if (!night) s += ell(760, hz - 60, 90, 90, "#ffd8a0", `opacity="0.55"`) + lightBlobs(760, hz - 60, [260, 160], "#ffc890", [0.12, 0.14], 3);
  for (let i = 0; i < 5; i++) s += flat(ring(hash(i * 3.3) * W, hz * (0.25 + 0.4 * hash(i)), 160 + 120 * hash(i * 2), 90 + i, 0.18, 14, 0.18), mix(M.sky[2], night ? "#000000" : "#ffffff", 0.2), `opacity="0.5"`);
  // mountains (Franklin / Organ style), far houses with tile roofs, palms, poles
  s += flat(`M0,${n(hz)} L80,${n(hz - 90)} L160,${n(hz - 60)} L260,${n(hz - 170)} L330,${n(hz - 120)} L420,${n(hz - 210)} L520,${n(hz - 140)} L640,${n(hz - 180)} L760,${n(hz - 100)} L880,${n(hz - 150)} L1080,${n(hz - 70)} L1080,${n(hz + 10)} L0,${n(hz + 10)} Z`, mix(M.sky[1], "#3a2a4a", 0.4));
  for (let i = 0; i < 9; i++) { const X = -9 + i * 2.3 + jit(i, 0.4), Z = 24 + 3 * hash(i), bb = board(c, X, 0, Z), hh = 2.6 + 0.6 * hash(i * 3); s += flat(rect(bb, -1.0, 0, 1.0, hh), mix(S_(["#d8b890", "#c8a8a0", "#e0c8a0"][i % 3]), M.sky[1], 0.35)) + flat(`M${bb.pt(-1.15, hh)} L${bb.pt(0, hh + 0.8)} L${bb.pt(1.15, hh)} Z`, mix(S_("#a8502e"), M.sky[1], 0.35));
    if (night || M.dark > 0.3) s += flat(rect(bb, -0.5, 1.0, -0.1, 1.6), "#ffc870", `opacity="${n(0.7 * (hash(i * 7) > 0.4 ? 1 : 0.2))}"`) + (i % 3 === 0 ? Array.from({ length: 8 }, (_, j) => ell(bb.x(-1 + j * 0.28), bb.y(hh - 0.05), 1.8, 1.8, LIGHT.tree[j % 5])).join("") : ""); }
  [[-3.5, 21], [4.2, 22.5]].forEach(([X, Z], i) => { const pb = board(c, X, 0, Z); s += ln(`M${pb.pt(0, 0)} Q${pb.pt(0.2, 4)} ${pb.pt(0.1, 8)}`, mix(S_("#5a4a3a"), M.sky[1], 0.3), Math.max(2, pb.k * 0.15)) + Array.from({ length: 7 }, (_, j) => { const a = -Math.PI * 0.95 + j * Math.PI * 0.15; const tip = [Math.cos(a) * 2.2, 8 - 0.9 - Math.abs(Math.cos(a)) * 0.9], mid = [Math.cos(a) * 1.1, 8 + 0.5 - Math.abs(Math.cos(a)) * 0.2], col = mix(S_("#3a5a3a"), M.sky[1], 0.3); let fr = ln(`M${pb.pt(0.1, 8)} Q${pb.pt(...mid)} ${pb.pt(...tip)}`, col, Math.max(1, pb.k * 0.04)); for (let q = 1; q < 9; q++) { const u = q / 9, px = lerp(lerp(0.1, mid[0], u), lerp(mid[0], tip[0], u), u), py = lerp(lerp(8, mid[1], u), lerp(mid[1], tip[1], u), u); fr += ln(`M${pb.pt(px, py)} l${n(-pb.k * 0.08 * Math.sign(Math.cos(a) || 1) * 0.3)},${n(pb.k * (0.35 - u * 0.15))}`, col, Math.max(1, pb.k * 0.03)); } return fr; }).join(""); });
  for (const X of [-6, 6.5]) { const pb = board(c, X, 0, 19); s += ln(`M${pb.pt(0, 0)} L${pb.pt(0, 9)} M${pb.pt(-0.9, 8.4)} L${pb.pt(0.9, 8.4)}`, mix("#1a1620", M.sky[1], 0.2), Math.max(2, pb.k * 0.06)); }
  s += ln(`M${pt(P(c, -6, 8.3, 19))} Q${pt(P(c, 0, 7.4, 19))} ${pt(P(c, 6.5, 8.3, 19))} M${pt(P(c, -6, 8.0, 19))} Q${pt(P(c, 0, 7.1, 19))} ${pt(P(c, 6.5, 8.0, 19))} M${pt(P(c, -6, 8.3, 19))} L${pt(P(c, -40, 8.0, 19))} M${pt(P(c, 6.5, 8.3, 19))} L${pt(P(c, 40, 8.0, 19))}`, "#14121a", 1.2);
  // the far side: back fences of the next street (wood, block wall), dry brush
  s += flat(floorQ(c, -40, 40, K.lip2, 22), S_("#b89a70"));
  for (let i = 0; i < 12; i++) { const X0 = -14 + i * 2.4, X1 = X0 + 2.4, kind = i % 3, Z = K.fence2 + 0.6 + 0.3 * hash(i), hgt = kind === 1 ? 1.8 : 1.6, col = S_(["#a87a50", "#c8b8a0", "#8a6a48"][kind]);
    s += shp(quad(c, [X0, 0, Z], [X1, 0, Z], [X1, hgt, Z], [X0, hgt, Z]), col, 0.8);
    for (let j = 1; j < (kind === 1 ? 6 : 12); j++) s += ln(`M${pt(P(c, lerp(X0, X1, j / (kind === 1 ? 6 : 12)), 0, Z))} L${pt(P(c, lerp(X0, X1, j / (kind === 1 ? 6 : 12)), kind === 1 ? 0.3 * (j % 2) + 0.01 : hgt, Z))}`, mix(col, "#000000", 0.25), 0.8);
    if (kind === 1) for (let r = 1; r < 9; r++) s += ln(`M${pt(P(c, X0, r * 0.2, Z))} L${pt(P(c, X1, r * 0.2, Z))}`, mix(col, "#000000", 0.2), 0.7); }
  // the wash: far slope, bottom, water, near slope
  const Y0 = -K.depth;
  s += shp(quad(c, [-40, 0, K.lip2], [40, 0, K.lip2], [40, Y0, K.bot1], [-40, Y0, K.bot1]), S_("#b8b4aa"), 1);
  for (let X = -20; X <= 20; X += 2.5) s += ln(`M${pt(P(c, X, 0, K.lip2))} L${pt(P(c, X, Y0, K.bot1))}`, S_("#8a8680"), 1, `opacity="0.7"`);
  s += flat(floorQ(c, -40, 40, K.bot0, K.bot1, Y0), S_("#a8a49a")) + flat(floorQ(c, -40, 40, 13.0, 13.6, Y0 - 0.01), S_("#8a867c"));
  for (let X = -20; X <= 20; X += 2.5) s += ln(`M${pt(P(c, X, Y0, K.bot0))} L${pt(P(c, X, Y0, K.bot1))}`, S_("#8a8680"), 1, `opacity="0.6"`);
  if (wat < 0.1) { // dry: sand drifts, dry leaves, a tumbleweed, a shopping cart on its side, a trickle in the low-flow strip
    for (let i = 0; i < 30; i++) { const q = P(c, -12 + 24 * hash(i * 1.7), Y0 + 0.01, lerp(K.bot0, K.bot1, hash(i * 2.9))); s += ell(q.x, q.y, q.s * 0.05, q.s * 0.015, S_(i % 2 ? "#a87a3a" : "#c8a060"), `opacity="0.8"`); }
    { const q = P(c, 2.4, Y0 + 0.35, 14.2); s += shp(ring(q.x, q.y, q.s * 0.35, 51, 0.2, 18, 0.9), "none", 1.4, `stroke="${S_("#8a6a3a")}"`) + Array.from({ length: 10 }, (_, j) => ln(`M${n(q.x + jit(j, q.s * 0.3))},${n(q.y + jit(j + 3, q.s * 0.3))} q${n(jit(j + 5, q.s * 0.2))},${n(jit(j + 7, q.s * 0.2))} ${n(jit(j + 9, q.s * 0.3))},${n(jit(j + 11, q.s * 0.25))}`, S_("#9a7a4a"), 1)).join(""); }
    { const q = board(c, -3.6, Y0, 12.6); s += shp(`M${q.pt(-0.4, 0)} L${q.pt(0.45, 0)} L${q.pt(0.5, 0.5)} L${q.pt(-0.48, 0.42)} Z`, "none", Math.max(1.5, q.k * 0.012), `stroke="${S_("#8a8a90")}"`) + Array.from({ length: 6 }, (_, j) => ln(`M${q.pt(-0.4 + j * 0.17, 0)} L${q.pt(-0.46 + j * 0.19, 0.45)}`, S_("#8a8a90"), 1)).join("") + ell(q.x(-0.3), q.y(0), q.k * 0.05, q.k * 0.05, S_("#2a2a2a")); }
    s += ln(`M${pt(P(c, -30, Y0 + 0.005, 13.3))} L${pt(P(c, 30, Y0 + 0.005, 13.3))}`, M.dark > 0.3 ? "#8aa8d8" : "#c8d8e8", 1.6, `opacity="0.5"`);
  } else { // running water: brown-grey, fast; streaks race along +X, foam lines, standing waves, a branch
    const lvl = Y0 + 1.05 * wat, wcol = mix(S_("#6a5a44"), night ? "#1a2230" : "#7a6a50", 0.4), wl = mix(wcol, "#ffffff", 0.35), zN = lerp(K.bot0, K.lip, (lvl - Y0) / (-Y0) * 0), zF = lerp(K.bot1, K.lip2, (lvl - Y0) / -Y0);
    s += flat(floorQ(c, -40, 40, K.bot0 - (lvl - Y0) * 0.8, zF, lvl), wcol);
    for (let i = 0; i < 46; i++) { const Z = lerp(K.bot0, zF - 0.1, hash(i * 2.3)), sp = 2.2 + 1.4 * hash(i), X = frac(hash(i * 1.1) + t * sp / 30) * 30 - 15, L3 = 0.6 + 1.2 * hash(i * 3), a = P(c, X, lvl + 0.01, Z), e = P(c, X + L3, lvl + 0.01, Z); s += ln(`M${pt(a)} L${pt(e)}`, i % 4 ? wl : "#e8e4dc", Math.max(1, a.s * 0.012), `opacity="${n(0.35 + 0.35 * hash(i * 5))}"`); }
    for (let i = 0; i < 7; i++) { const X = -8 + i * 2.6 + Math.sin(t * 2 + i) * 0.1, q = P(c, X, lvl + 0.04, 13.2), r = q.s * 0.35; s += flat(`M${n(q.x - r)},${n(q.y)} Q${n(q.x)},${n(q.y - r * 0.3)} ${n(q.x + r)},${n(q.y)} Q${n(q.x)},${n(q.y - r * 0.12)} ${n(q.x - r)},${n(q.y)} Z`, "#efe8dc", `opacity="0.6"`); }
    { const X = frac(t * 0.08 + 0.3) * 24 - 12, q = P(c, X, lvl + 0.03, 12.4); s += ln(`M${n(q.x - q.s * 0.5)},${n(q.y)} L${n(q.x + q.s * 0.5)},${n(q.y - q.s * 0.05)} M${n(q.x)},${n(q.y - q.s * 0.02)} l${n(q.s * 0.15)},${n(-q.s * 0.12)}`, S_("#3a2a1a"), Math.max(1.5, q.s * 0.03)); }
  }
  // the near slope (partly seen from high) + lip
  s += shp(quad(c, [-40, 0, K.lip], [40, 0, K.lip], [40, Y0, K.bot0], [-40, Y0, K.bot0]), mix(S_("#c8c4b8"), "#000000", 0.12), 1);
  for (let X = -20; X <= 20; X += 2.5) s += ln(`M${pt(P(c, X, 0, K.lip))} L${pt(P(c, X, Y0, K.bot0))}`, S_("#8a8680"), 1, `opacity="0.6"`);
  let front = "";
  if (wat >= 0.1) { const lvl = Y0 + 1.05 * wat; front += flat(floorQ(c, -40, 40, K.bot0 - (lvl - Y0) * 0.75, K.her.Z - 0.02, lvl + 0.002), mix(S_("#6a5a44"), night ? "#1a2230" : "#7a6a50", 0.4), `opacity="0.86"`);
    for (let i = 0; i < 16; i++) { const Z = lerp(K.bot0, K.her.Z - 0.1, hash(i * 4.3)), X = frac(hash(i * 2.1) + t * (2.6 + hash(i)) / 30) * 30 - 15, a = P(c, X, lvl + 0.01, Z), e = P(c, X + 1, lvl + 0.01, Z); front += ln(`M${pt(a)} L${pt(e)}`, "#e8e4dc", Math.max(1, a.s * 0.012), `opacity="0.45"`); } }
  // our side: ground, the chain-link fence, the mesquite, the patio and its things (front layer = in front of the wash)
  const wash = front; front = flat(floorQ(c, -40, 40, Math.max(c.z + 0.3, 0.3), K.lip), S_("#a8885a"));
  for (let i = 0; i < 70; i++) { const q = P(c, -6 + 12 * hash(i * 1.9), 0.01, lerp(2, K.lip, hash(i * 3.7))); if (q.y > H + 20) continue; front += ell(q.x, q.y, q.s * 0.06, q.s * 0.012, S_(["#8a7a4a", "#c8a870", "#6a7a3a"][i % 3]), `opacity="0.7"`); }
  { const F = K.fence, Fh = 1.5; let mesh = ""; for (let X = -12; X < 12; X += 0.12) mesh += `M${pt(P(c, X, 0, F))} L${pt(P(c, X + 0.12, Fh, F))} M${pt(P(c, X + 0.12, 0, F))} L${pt(P(c, X, Fh, F))} `;
    front += ln(mesh, mix(S_("#b8bcc0"), "#000000", 0.1), 0.6, `opacity="0.5"`) + ln(`M${pt(P(c, -12, Fh, F))} L${pt(P(c, 12, Fh, F))}`, S_("#a8acb0"), 2.2);
    for (let X = -12; X <= 12; X += 2.4) front += ln(`M${pt(P(c, X, 0, F))} L${pt(P(c, X, Fh + 0.05, F))}`, S_("#9a9ea4"), Math.max(1.5, P(c, X, 0, F).s * 0.05)); }
  const ground = front; front = "";
  { const mb = board(c, -2.6, 0, 6.5); front += shadow(mb.p, 1.4) + ln(`M${mb.pt(0, 0)} Q${mb.pt(-0.1, 1.2)} ${mb.pt(0.3, 2.0)} M${mb.pt(0.05, 1.0)} Q${mb.pt(-0.6, 1.6)} ${mb.pt(-1.1, 2.2)} M${mb.pt(0.2, 1.7)} Q${mb.pt(0.9, 2.1)} ${mb.pt(1.3, 2.4)}`, S_("#4a3424"), Math.max(2, mb.k * 0.07));
    for (let i = 0; i < 22; i++) { const q = [mb.x(-1.6 + 3.2 * hash(i * 1.3)), mb.y(1.8 + 1.0 * hash(i * 2.7))]; front += flat(ring(q[0], q[1], mb.k * (0.3 + 0.2 * hash(i)), 120 + i, 0.25, 10, 0.5), S_(i % 2 ? "#5a7a3a" : "#6a8a44"), `opacity="0.9"`); } }
  // patio: concrete slab, clay pots (agave, nopal, geraniums), the grill, a chair, string lights
  front += flat(floorQ(c, -3, 3, Math.max(c.z + 0.3, 0.3), 2.8, 0.01), S_("#b8b0a0"));
  for (let Z = 1; Z < 2.8; Z += 0.9) if (Z > c.z + 0.4) front += ln(`M${pt(P(c, -3, 0.012, Z))} L${pt(P(c, 3, 0.012, Z))}`, S_("#8a8478"), 1);
  const pot = (X, Z, kind) => { const pb = board(c, X, 0, Z); let p2 = shp(`M${pb.pt(-0.16, 0.32)} L${pb.pt(0.16, 0.32)} L${pb.pt(0.12, 0)} L${pb.pt(-0.12, 0)} Z`, S_("#b8582e"), pb.lw) + flat(rect(pb, -0.17, 0.28, 0.17, 0.33), S_("#c86a3a"));
    if (kind === 0) for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.28, L3 = 0.55 + 0.15 * hash(i); p2 += shp(`M${pb.pt(-0.03, 0.32)} L${pb.pt(Math.sin(a + Math.PI / 2) * L3 * 0.6, 0.32 + Math.cos(a + Math.PI / 2) * -L3 + 0.0 + L3 * 1.6)} L${pb.pt(0.03, 0.32)} Z`, S_("#6a9a8a"), pb.lw * 0.6); }
    else if (kind === 1) [[0, 0.55, 0.13, 0.2], [-0.15, 0.78, 0.1, 0.15], [0.14, 0.8, 0.1, 0.15]].forEach(([x, y, rx, ry], i) => { p2 += shp(ring(pb.x(x), pb.y(y), pb.k * rx, 140 + i, 0.06, 12, ry / rx), S_("#5a8a4a"), pb.lw) + Array.from({ length: 5 }, (_, j) => ell(pb.x(x + jit(j + i, rx * 0.6)), pb.y(y + jit(j + i + 4, ry * 0.6)), 1.2, 1.2, S_("#e8e0a0"))).join(""); }) + ell(pb.x(0.1), pb.y(0.75), pb.k * 0.03, pb.k * 0.025, S_("#c82a5a"));
    else for (let i = 0; i < 6; i++) { const q = [pb.x(-0.15 + 0.3 * hash(i * 2.1)), pb.y(0.42 + 0.2 * hash(i * 3.1))]; p2 += flat(ring(q[0], q[1], pb.k * 0.07, 150 + i, 0.2, 10), S_("#3a7a3a")) + (i % 2 ? Array.from({ length: 4 }, (_, j) => ell(q[0] + Math.cos(j * 1.57) * pb.k * 0.02, q[1] - pb.k * 0.05 + Math.sin(j * 1.57) * pb.k * 0.02, pb.k * 0.018, pb.k * 0.018, S_("#e8304a"))).join("") : ""); }
    return shadow(pb.p, 0.2) + p2; };
  front += pot(-1.6, 2.2, 0) + pot(1.7, 2.4, 1) + pot(2.2, 2.0, 2) + pot(-1.2, 2.5, 2);
  { const gb = board(c, 1.05, 0, 3.2); front += shadow(gb.p, 0.3) + ln(`M${gb.pt(-0.2, 0)} L${gb.pt(-0.15, 0.7)} M${gb.pt(0.2, 0)} L${gb.pt(0.15, 0.7)}`, S_("#2a2a2a"), Math.max(1.5, gb.k * 0.02)) + shp(`M${gb.pt(-0.3, 0.7)} Q${gb.pt(0, 0.5)} ${gb.pt(0.3, 0.7)} L${gb.pt(0.3, 0.78)} L${gb.pt(-0.3, 0.78)} Z`, S_("#1e1e22"), gb.lw) + shp(`M${gb.pt(-0.3, 0.78)} Q${gb.pt(0, 1.02)} ${gb.pt(0.3, 0.78)} Z`, S_("#2a2a30"), gb.lw); }
  { const cb = board(c, -0.9, 0, 3.4); front += shadow(cb.p, 0.25) + shp(`M${cb.pt(-0.22, 0.45)} L${cb.pt(0.22, 0.45)} L${cb.pt(0.25, 0)} L${cb.pt(0.18, 0)} L${cb.pt(0.15, 0.38)} L${cb.pt(-0.15, 0.38)} L${cb.pt(-0.18, 0)} L${cb.pt(-0.25, 0)} Z`, S_("#e8e4dc"), cb.lw) + shp(rect(cb, -0.2, 0.45, 0.2, 0.85), S_("#e8e4dc"), cb.lw); }
  if (c.z < 1) { const y0 = 2.5; let sl = ""; for (let i = 0; i <= 18; i++) { const u = i / 18, X = lerp(-2.8, 2.8, u), q = P(c, X, y0 - 0.25 * Math.sin(u * Math.PI), 1.4); sl += ell(q.x, q.y + 6, 4, 5, i % 2 ? "#ffe0a0" : "#fff2c8") + (M.dark > 0.3 ? `<circle cx="${n(q.x)}" cy="${n(q.y + 6)}" r="16" fill="#ffc864" opacity="0.25" style="mix-blend-mode:screen"/>` : ""); }
    front += ln(`M${pt(P(c, -2.8, y0, 1.4))} Q${pt(P(c, 0, y0 - 0.5, 1.4))} ${pt(P(c, 2.8, y0, 1.4))}`, "#1a1620", 1.2) + sl; }
  if (rn > 0.02) front += rain(t, { n: 170, a: 0.55 * rn, speed: 2400, slant: 0.14 });
  return { back: s, front: wash + ground + front, wash, ground, props: front };
}

// ---------------------------------------------------------------- THE PAINTED MEMORY: the river, long ago
// A wide river at sunset, an old ahuehuete (cypress) on the near bank with hanging moss, reeds, the road along the
// bank, a white village with a domed church on the far side, blue hills. Draw with mood("memory") and wrap in paint().
export const RIVER = { water0: 7.5, water1: 26, road: 6.6, maria: { X: -0.55, Z: 3.0 }, rider: { X: 2.2, Z: 9.5 }, cam: { wide: { x: 0, y: 1.55, z: 0, h0: 860 }, kneel: { x: 0.4, y: 0.8, z: 2.0, h0: 900 } } };
export function river(c, t = 0, o = {}) {
  const K = RIVER, hz = P(c, 0, 0, 600).y;
  let s = `<rect width="${W}" height="${H}" fill="${M.sky[0]}"/>` + [0.25, 0.5, 0.78].map((v, i) => `<rect x="0" y="${n(hz * v)}" width="${W}" height="${n(H)}" fill="${M.sky[i + 1]}"/>`).join("");
  // brush clouds and the low sun
  for (let i = 0; i < 18; i++) { const x = hash(i * 2.3) * W, y = hz * (0.1 + 0.6 * hash(i * 1.7)), L3 = 120 + 220 * hash(i * 3.1); s += ln(`M${n(x)},${n(y)} q${n(L3 * 0.5)},${n(-8 - 10 * hash(i))} ${n(L3)},0`, mix(M.sky[2], i % 3 ? "#ffffff" : "#c86a5a", 0.35), 10 + 16 * hash(i * 5), `opacity="${n(0.35 + 0.3 * hash(i))}"`); }
  s += ell(300, hz - 40, 70, 70, "#fff0c0", `opacity="0.85"`) + lightBlobs(300, hz - 40, [240, 150], "#ffd890", [0.14, 0.16], 7);
  // hills, the village with the church
  s += flat(`M0,${n(hz + 5)} Q150,${n(hz - 120)} 320,${n(hz - 60)} Q480,${n(hz - 160)} 640,${n(hz - 70)} Q820,${n(hz - 130)} 1080,${n(hz - 50)} L1080,${n(hz + 10)} L0,${n(hz + 10)} Z`, mix(S_("#6a7aa8"), M.sky[2], 0.45));
  const vb = (X, Z) => board(c, X, 0, Z);
  for (let i = 0; i < 10; i++) { const bb = vb(-12 + i * 2.6 + jit(i, 0.5), K.water1 + 2 + 2 * hash(i)), w2 = 0.9 + 0.6 * hash(i * 3), h2 = 1.6 + 0.8 * hash(i); s += shp(rect(bb, -w2, 0, w2, h2), S_(["#f2e6d0", "#e8c8a0", "#f0dcc0"][i % 3]), 0.8) + flat(rect(bb, -w2 * 0.3, 0, w2 * 0.1, h2 * 0.55), S_("#6a4a3a")) + flat(`M${bb.pt(-w2 - 0.1, h2)} L${bb.pt(w2 + 0.1, h2)} L${bb.pt(w2, h2 + 0.25)} L${bb.pt(-w2, h2 + 0.25)} Z`, S_("#b8603a")); }
  { const cb = vb(2.5, K.water1 + 4); s += shp(rect(cb, -2.2, 0, 2.2, 3.4), S_("#f2e2c8"), 1) + shp(`M${cb.pt(-1.2, 3.4)} Q${cb.pt(-1.2, 5.2)} ${cb.pt(0, 5.4)} Q${cb.pt(1.2, 5.2)} ${cb.pt(1.2, 3.4)} Z`, S_("#e8b860"), 1) + shp(rect(cb, -0.12, 5.4, 0.12, 5.9), S_("#e8b860"), 0.8) + ln(`M${cb.pt(0, 5.9)} L${cb.pt(0, 6.5)} M${cb.pt(-0.2, 6.25)} L${cb.pt(0.2, 6.25)}`, S_("#3a2a1a"), 1.6) +
    shp(rect(cb, 2.2, 0, 3.4, 6.2), S_("#f2e2c8"), 1) + flat(`M${cb.pt(2.4, 4.6)} L${cb.pt(3.2, 4.6)} L${cb.pt(3.2, 5.4)} Q${cb.pt(2.8, 5.8)} ${cb.pt(2.4, 5.4)} Z`, S_("#4a3a2a")) + shp(`M${cb.pt(2.1, 6.2)} L${cb.pt(3.5, 6.2)} L${cb.pt(2.8, 7.2)} Z`, S_("#b8603a"), 0.8) + flat(`M${cb.pt(-0.5, 0)} L${cb.pt(-0.5, 1.6)} Q${cb.pt(0, 2.2)} ${cb.pt(0.5, 1.6)} L${cb.pt(0.5, 0)} Z`, S_("#5a3a2a")); }
  // the river: sky in it, painted ripples, the sun's track
  s += flat(floorQ(c, -60, 60, K.water0, K.water1, -0.25), mix(M.sky[2], S_("#4a6a8a"), 0.45));
  for (let i = 0; i < 60; i++) { const Z = lerp(K.water0 + 0.3, K.water1, Math.pow(hash(i * 1.9), 1.6)), X = -15 + 30 * hash(i * 2.7) + Math.sin(t * 0.5 + i) * 0.2, q = P(c, X, -0.25, Z), L3 = q.s * (0.4 + 0.8 * hash(i * 3.3)); s += ln(`M${n(q.x - L3)},${n(q.y)} q${n(L3)},${n(-2)} ${n(L3 * 2)},0`, i % 3 ? mix(M.sky[3], "#ffffff", 0.3) : mix(M.sky[1], "#2a3a5a", 0.4), Math.max(1.5, q.s * 0.03), `opacity="${n(0.4 + 0.4 * hash(i))}"`); }
  for (let i = 0; i < 12; i++) { const q = P(c, -4.2 + jit(i, 0.5), -0.25, lerp(K.water1 - 1, K.water0 + 1, i / 11)); s += ln(`M${n(q.x - q.s * 0.3)},${n(q.y)} L${n(q.x + q.s * 0.3)},${n(q.y)}`, "#fff0c0", Math.max(2, q.s * 0.05), `opacity="0.6"`); }
  // the near bank: grass, the road, reeds, the ahuehuete with moss
  s += flat(floorQ(c, -60, 60, Math.max(0.3, c.z + 0.3), K.water0), S_("#8a8a4a")) + flat(floorQ(c, -60, 60, K.road - 0.6, K.road + 0.6, 0.005), S_("#c8a070"));
  for (let i = 0; i < 70; i++) { const q = P(c, -8 + 16 * hash(i * 2.1), 0, lerp(1.2, K.water0, hash(i * 1.3))); s += ln(`M${n(q.x)},${n(q.y)} q${n(jit(i, 3))},${n(-q.s * 0.15)} ${n(jit(i + 1, 6))},${n(-q.s * (0.2 + 0.25 * hash(i * 4)))}`, S_(i % 3 ? "#6a7a3a" : "#a89a4a"), Math.max(1.5, q.s * 0.012)); }
  for (let i = 0; i < 26; i++) { const q = P(c, 1.0 + 6 * hash(i * 3.1), 0, K.water0 - 0.2 + 0.3 * hash(i)), L3 = q.s * (0.8 + 0.6 * hash(i * 2)); s += ln(`M${n(q.x)},${n(q.y)} q${n(jit(i, 4))},${n(-L3 * 0.5)} ${n(jit(i + 2, 10))},${n(-L3)}`, S_("#5a6a2a"), Math.max(1.5, q.s * 0.015)) + (i % 4 === 0 ? ell(q.x + jit(i + 2, 10), q.y - L3, q.s * 0.015, q.s * 0.05, S_("#6a4a2a")) : ""); }
  { const tb = board(c, -3.6, 0, 6.0); s += shp(`M${tb.pt(-0.6, 0)} Q${tb.pt(-0.3, 1.5)} ${tb.pt(-0.4, 3.2)} L${tb.pt(0.4, 3.2)} Q${tb.pt(0.3, 1.5)} ${tb.pt(0.7, 0)} Z`, S_("#5a4030"), tb.lw) + ln(`M${tb.pt(-0.1, 0.4)} Q${tb.pt(0, 1.6)} ${tb.pt(-0.1, 3)} M${tb.pt(0.2, 0.3)} Q${tb.pt(0.15, 1.6)} ${tb.pt(0.25, 3)}`, S_("#3a2a1a"), 1.5);
    for (let i = 0; i < 30; i++) { const q = [tb.x(-2.6 + 5.2 * hash(i * 1.7)), tb.y(3.0 + 2.2 * hash(i * 2.9))]; s += flat(ring(q[0], q[1], tb.k * (0.5 + 0.4 * hash(i)), 200 + i, 0.2, 12, 0.6), S_(i % 3 ? "#3a5a32" : "#4a6a3a"), `opacity="0.95"`); }
    for (let i = 0; i < 14; i++) { const x = tb.x(-2.2 + 4.4 * hash(i * 4.1)), y = tb.y(3.0 + 1.0 * hash(i * 1.1)), L3 = tb.k * (0.6 + 0.9 * hash(i * 5)); s += ln(`M${n(x)},${n(y)} q${n(4)},${n(L3 * 0.5)} ${n(Math.sin(t * 0.6 + i) * 4)},${n(L3)}`, S_("#9aa080"), Math.max(2, tb.k * 0.04), `opacity="0.8"`); } }
  return { back: s, front: "" };
}
// the painted-memory treatment: soft wobbled edges, canvas weave + grain, an ochre wash; seed changes the brush
export function paint(svg, seed = 0) {
  return `<g filter="url(#paintf)">${svg}</g><rect width="${W}" height="${H}" filter="url(#canvasf)" opacity="0.5" style="mix-blend-mode:multiply"/><rect width="${W}" height="${H}" filter="url(#grainf)" opacity="0.6" style="mix-blend-mode:multiply"/><rect width="${W}" height="${H}" fill="#e8b878" opacity="0.18" style="mix-blend-mode:multiply"/>`;
}

// ---------------------------------------------------------------------------------------------------------------- draft 3 fix round 1
// MY HAND (screen space), the same maroon cuff + skin as sashClose / latchClose. The wrist sits on (tx, ty); the hand is
// drawn pointing UP (fingers toward -y) and the whole group is turned by rot deg (negative = tilted left, so the forearm
// runs down to the lower right) and scaled by k (1 = a 190 px wide palm). o { curl 0..1 (0 = open, flat; 1 = a loose
// grip), thumb 0..1 (tucked in .. out), len (forearm length px) }
export function meHand(tx, ty, rot = -28, k = 1, o = {}) {
  const cl = clamp(o.curl ?? 0), th = clamp(o.thumb ?? 0.5), len = o.len ?? 1500, sk = T_("#c48a5e", 0.3), skS = T_("#9a6440", 0.3), hood = T_("#8a2e3a", 0.2), hoodS = mix(hood, "#000000", 0.35);
  let s = `<g transform="translate(${n(tx)},${n(ty)}) rotate(${n(rot)}) scale(${n(k)})">`;
  s += `<path d="M-85,10 L85,10 L110,${len} L-110,${len} Z" fill="${hood}" ${ik_(3)}/>` + `<path d="M-90,26 Q0,48 90,26 L92,62 Q0,84 -92,62 Z" fill="${mix(hood, "#ffffff", 0.08)}" ${ik_(2.4)}/>`;
  s += ln(`M-40,160 Q-50,420 -70,720 M44,220 Q54,520 70,860`, hoodS, 5, `opacity="0.7"`);
  // the thumb (behind the palm)
  const ty0 = -40 - 30 * th;
  s += `<path d="M-72,-40 Q${n(-150 - 20 * th)},${n(-60 - 40 * th)} ${n(-150 - 10 * th)},${n(ty0 - 70)} Q${n(-120)},${n(ty0 - 90)} ${n(-96)},${n(ty0 - 40)} Q-70,-10 -60,6 Z" fill="${sk}" ${ik_(2.6)}/>`;
  // the palm
  s += `<path d="M-88,6 Q-102,-80 -88,-170 L88,-170 Q104,-80 86,6 Q0,34 -88,6 Z" fill="${sk}" ${ik_(3)}/>` + ln(`M-56,-30 Q-4,-6 48,-28`, skS, 3, `opacity="0.6"`);
  // four fingers: open = long, straight; curl = short, folded over
  [[-66, 1.0], [-22, 1.12], [22, 1.04], [64, 0.84]].forEach(([fx, f], i) => {
    const L2 = (150 * f) * (1 - 0.55 * cl), w = 38 - (i === 3 ? 6 : 0), tipY = -170 - L2, bend = 28 * cl;
    s += `<path d="M${fx - w / 2},-160 L${fx - w / 2 - 2},${n(tipY + w / 2)} Q${fx - w / 2},${n(tipY - 6)} ${n(fx + bend * 0.3)},${n(tipY - 8)} Q${n(fx + w / 2 + 2)},${n(tipY - 6)} ${fx + w / 2 + 2},${n(tipY + w / 2)} L${fx + w / 2},-160 Z" fill="${sk}" ${ik_(2.6)}/>`;
    s += ln(`M${fx - w / 2 + 3},${n(-170 - L2 * 0.45)} L${fx + w / 2 - 3},${n(-170 - L2 * 0.45)}`, skS, 2.2, `opacity="0.7"`);
  });
  s += ln(`M-70,-168 L-70,-150 M-26,-168 L-26,-150 M20,-168 L20,-150 M62,-168 L62,-150`, skS, 3, `opacity="0.5"`);
  return s + "</g>";
}

// THE FLOOD, A WASH SCENE (draft 3 fix 1: shots 06, 22): a pale flooded surface with racing flow lines, rain rings, the
// fence half under the water and a cold light lying on it; no room, no sets. o { fence 0..1 (default 1), fig 0..1 (HER: a
// big white dress in the current), sink 0..1 (she goes under), wl (her waterline y, 1180) }
export function floodScene(t, o = {}) {
  const id = "fl" + (UID++), HZ = 560, fence = o.fence ?? 1, fig = o.fig ?? 0, sink = clamp(o.sink ?? 0), WLY = o.wl ?? 1180, FY = 900;
  let s = `<defs><linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070c1a"/><stop offset="1" stop-color="#24365c"/></linearGradient>` +
    `<linearGradient id="${id}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a8c0e2"/><stop offset="0.35" stop-color="#6f8fbd"/><stop offset="1" stop-color="#2a3f6a"/></linearGradient>` +
    `<radialGradient id="${id}m" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#f2f8ff" stop-opacity="0.9"/><stop offset="1" stop-color="#c8deff" stop-opacity="0"/></radialGradient></defs>`;
  s += `<rect width="${W}" height="${HZ + 2}" fill="url(#${id}s)"/>` + `<rect y="${HZ}" width="${W}" height="${H - HZ}" fill="url(#${id}w)"/>`;
  // the far bank: dark roofs, one warm window
  let bank = flat(`M0,${HZ} L0,${HZ - 40} L${W},${HZ - 40} L${W},${HZ} Z`, "#0d1426");
  for (let i = 0; i < 9; i++) { const x = i * 130 - 20 + 20 * hash(i), w = 90 + 30 * hash(i + 5), h = 40 + 50 * hash(i + 9); bank += flat(`M${n(x)},${HZ - 40} L${n(x)},${n(HZ - 40 - h)} L${n(x + w / 2)},${n(HZ - 70 - h)} L${n(x + w)},${n(HZ - 40 - h)} L${n(x + w)},${HZ - 40} Z`, i % 2 ? "#101a30" : "#0b1224"); }
  bank += ell(610, HZ - 66, 6, 8, "#e8b868", `opacity="0.8"`);
  s += bank;
  // the cold light on the water (a long pale pool + glints) and the horizon haze
  s += `<ellipse cx="700" cy="${HZ + 150}" rx="520" ry="150" fill="url(#${id}m)" opacity="0.55"/><rect x="0" y="${HZ}" width="${W}" height="40" fill="#dfeaff" opacity="0.25" filter="url(#lblur8)"/>`;
  // flow lines racing left to right, faster and fatter the nearer they are
  for (let i = 0; i < 70; i++) { const d = Math.pow(hash(i * 1.7 + 3), 0.8), y = HZ + 30 + (H - HZ - 60) * d, sp = 0.18 + 0.9 * d, L2 = 50 + 330 * d, x = frac(t * sp * 0.55 + hash(i * 2.9)) * (W + 700) - 350, w = 2 + 8 * d;
    s += ln(`M${n(x)},${n(y)} Q${n(x + L2 * 0.5)},${n(y - 5 * d - 2)} ${n(x + L2)},${n(y + 2)}`, i % 4 ? "#e6f0ff" : "#ffffff", w, `opacity="${n(0.3 + 0.45 * d)}"`); }
  // glints on the lit pool
  for (let i = 0; i < 18; i++) { const x = 300 + 420 * hash(i * 3.1), y = HZ + 60 + 200 * hash(i * 4.7), ph = 0.5 + 0.5 * Math.sin(t * (3 + 3 * hash(i)) + i); s += ln(`M${n(x)},${n(y)} l${n(24 + 30 * hash(i))},0`, "#ffffff", 3, `opacity="${n(0.7 * ph)}"`); }
  // the fence: posts and two rails standing in the water, half under, a wake streaming right of each post
  if (fence > 0.01) {
    const post = (x, up) => { const w = 36; let p = `<g opacity="${n(fence)}">`;
      p += flat(`M${x - w / 2},${FY - 300 * up} L${x + w / 2},${FY - 300 * up} L${x + w / 2},${FY} L${x - w / 2},${FY} Z`, "#121a2e") + flat(`M${x - w / 2},${FY - 300 * up} L${x - w / 2 + 7},${FY - 300 * up} L${x - w / 2 + 7},${FY} L${x - w / 2},${FY} Z`, "#7a98c8", `opacity="0.7"`);
      p += flat(`M${x - w / 2},${FY} L${x + w / 2},${FY} L${x + w / 2 - 4},${FY + 120} L${x - w / 2 + 4},${FY + 120} Z`, "#1c2a4a", `opacity="0.35"`);   // under the surface, refracted, faint
      for (let j = 0; j < 3; j++) { const q = frac(t * 0.7 + j / 3 + hash(x)); p += ln(`M${n(x + w / 2)},${n(FY + 6 + j * 5)} L${n(x + w / 2 + 40 + 200 * q)},${n(FY + 8 + j * 5)}`, "#eaf4ff", 3, `opacity="${n(0.6 * (1 - q))}"`); }
      p += ell(x, FY + 4, w * 1.1, 7, "none", `stroke="#eaf4ff" stroke-width="3" opacity="0.8"`);
      return p + "</g>"; };
    s += flat(`M0,${FY - 230} L${W},${FY - 242} L${W},${FY - 214} L0,${FY - 202} Z`, "#141c30", `opacity="${n(fence)}"`) + flat(`M0,${FY - 120} L${W},${FY - 128} L${W},${FY - 100} L0,${FY - 92} Z`, "#141c30", `opacity="${n(fence)}"`);
    for (let i = 0; i < 6; i++) s += post(40 + i * 215, 0.92 + 0.08 * hash(i));
    s += `<rect x="0" y="${FY - 6}" width="${W}" height="14" fill="#dfeaff" opacity="${n(0.25 * fence)}" filter="url(#lblur)"/>`;
  }
  // HER: a big white dress in the current, sinking
  if (fig > 0.01) {
    const cx = 600 + 16 * Math.sin(t * 0.9), dy = sink * 760, sw = 5 * Math.sin(t * 1.3), id2 = id + "f";
    const dress = (extra) => { let g = "";
      g += `<path d="M${cx - 70 + sw},-540 Q${cx - 100},-380 ${cx - 120},-260 Q${cx - 160},-100 ${cx - 210},40 L${cx + 220},40 Q${cx + 170},-100 ${cx + 120},-260 Q${cx + 96},-380 ${cx + 70 + sw},-540 Z" fill="#eef2f8" ${ik_(3)}/>`;
      g += flat(`M${cx + 20},-500 Q${cx + 60},-300 ${cx + 110},-200 Q${cx + 150},-90 ${cx + 214},40 L${cx + 220},40 Q${cx + 170},-100 ${cx + 120},-260 Q${cx + 96},-380 ${cx + 70},-540 Z`, "#9fb0cc", `opacity="0.55"`);
      g += [[-60, -420, -90, -120], [-20, -440, -40, -60], [30, -430, 60, -80]].map(([x0, y0, x1, y1]) => ln(`M${cx + x0},${y0} Q${cx + (x0 + x1) / 2 - 8},${(y0 + y1) / 2} ${cx + x1},${y1}`, "#aab9d2", 3, `opacity="0.6"`)).join("");
      g += `<path d="M${cx - 66},-520 Q${cx - 118},-420 ${cx - 128},-300 Q${cx - 122},-240 ${cx - 104},-236 Q${cx - 100},-330 ${cx - 56},-430 Z" fill="#dfe8f2" ${ik_(2.4)}/><path d="M${cx + 66},-520 Q${cx + 120},-420 ${cx + 130},-300 Q${cx + 124},-240 ${cx + 106},-236 Q${cx + 100},-330 ${cx + 56},-430 Z" fill="#dfe8f2" ${ik_(2.4)}/>`;
      g += `<path d="M${cx - 40},-560 Q${cx},-540 ${cx + 40},-560 L${cx + 44},-600 L${cx - 44},-600 Z" fill="#dfe8f2" ${ik_(2.2)}/>`;
      // hair: a black mass over the head, wet ropes hanging past the shoulders; no face
      g += `<path d="M${cx - 62},-640 Q${cx - 70},-700 ${cx},-712 Q${cx + 70},-700 ${cx + 62},-640 Q${cx + 80},-520 ${cx + 92},-380 Q${cx + 70},-330 ${cx + 56},-420 Q${cx + 44},-540 ${cx},-548 Q${cx - 44},-540 ${cx - 56},-420 Q${cx - 70},-330 ${cx - 92},-380 Q${cx - 80},-520 ${cx - 62},-640 Z" fill="#06070c"/>`;
      for (let j = 0; j < 7; j++) { const hx = cx - 60 + j * 20; g += ln(`M${hx},-600 Q${hx + 8 * Math.sin(j + t)},-480 ${hx + (j - 3) * 6},-330`, "#1a2236", 2.4, `opacity="0.7"`); }
      g += ln(`M${cx - 50},-640 Q${cx - 20},-690 ${cx + 30},-690`, "#9ab4dc", 3, `opacity="0.55"`);
      return g + extra; };
    s += `<clipPath id="${id2}a"><rect x="0" y="0" width="${W}" height="${WLY}"/></clipPath><clipPath id="${id2}b"><rect x="0" y="${WLY}" width="${W}" height="${H}"/></clipPath>`;
    s += `<g clip-path="url(#${id2}b)" opacity="${n(0.3 * (1 - clamp(sink / 0.85)))}"><g transform="translate(${n(14 * Math.sin(t * 1.4))},${WLY + dy}) skewX(-10)">${dress("")}</g></g>`;
    s += `<g clip-path="url(#${id2}a)"><g transform="translate(0,${n(WLY + dy)})">${dress("")}</g></g>`;
    // the water closing round her: a bright broken rim, wake rings, a V wake streaming right
    const wr = 190 + 120 * sink;
    s += ell(cx, WLY + 6, wr, 30, "none", `stroke="#eaf4ff" stroke-width="5" stroke-dasharray="46 20" opacity="0.9"`);
    for (let j = 0; j < 3; j++) { const ag = frac(t * 0.6 + j / 3), r = wr * (1 + 0.9 * ag); s += ell(cx, WLY + 10, r, r * 0.17, "none", `stroke="#eaf4ff" stroke-width="3" opacity="${n(0.6 * (1 - ag))}"`); }
    for (let j = 1; j <= 4; j++) s += ln(`M${cx + wr * 0.7},${WLY + 10} L${n(cx + wr * (1.1 + j * 0.5))},${n(WLY + 4 + j * 9)}`, "#dfeaff", 3, `opacity="${n(0.5 - j * 0.09)}"`);
    s += `<rect x="${cx - wr}" y="${WLY - 8}" width="${2 * wr}" height="20" fill="#ffffff" opacity="0.18" filter="url(#lblur)"/>`;
  }
  // rain rings over the whole surface + the rain
  for (let i = 0; i < 22; i++) { const d = hash(i * 2.3), y = HZ + 60 + (H - HZ - 120) * d, x = W * hash(i * 5.9), ag = frac(t * 0.8 + hash(i * 7.1)), r = (14 + 70 * d) * (0.3 + ag); s += ell(x, y, r, r * 0.22, "none", `stroke="#f2f8ff" stroke-width="${n(1.5 + 2.5 * d)}" opacity="${n(0.7 * (1 - ag))}"`); }
  s += rain(t, { n: 80, a: 0.75, x0: 0, x1: W, y0: 0, y1: H, slant: -0.18, speed: 1900, w: 1.8, col: "#cfe0ff" });
  return s;
}

// THE PRINT, CLOSE (draft 3 fix 1: shot 24): the top of the crib rail seen from above and close, a dark WET handprint on
// it (palm at the left, the long fingers and the thumb pointing right), a glistening edge, drips running over the front
// of the rail, Grandma's beads lying just beyond the fingertips (a few mm). o { rake 0..1 (the cold light sweeps across
// the print), push 0..1 (the camera runs along the fingers toward the beads) }
export function printClose(t, o = {}) {
  const rk = clamp(o.rake ?? 0), ps = clamp(o.push ?? 0), id = "pc" + (UID++), wall = mix(S_("#3a4878"), "#000000", 0.5), rail = T_("#c4d0ea", 0), railF = T_("#7d8fb8", 0), gold = "#e8b25a";
  const cx = lerp(420, 780, ps), cy = lerp(900, 1250, ps), sc = lerp(1, 1.5, ps);
  let s = `<rect width="${W}" height="${H}" fill="${wall}"/>`;
  s += `<g transform="translate(540,960) scale(${n(sc)}) translate(${n(-cx)},${n(-cy)})">`;
  // rail top face, the front face, the slats under it
  s += `<defs><linearGradient id="${id}r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(rail, "#000000", 0.25)}"/><stop offset="0.5" stop-color="${rail}"/><stop offset="1" stop-color="${mix(rail, "#000000", 0.1)}"/></linearGradient></defs>`;
  s += `<rect x="-600" y="560" width="2400" height="680" fill="url(#${id}r)"/>` + `<rect x="-600" y="1240" width="2400" height="110" fill="${railF}"/>` + ln(`M-600,1240 L1800,1240`, "#f2f6ff", 4, `opacity="0.5"`) + ln(`M-600,1352 L1800,1352`, "#10162a", 5);
  s += `<rect x="-600" y="1352" width="2400" height="700" fill="#0b1024"/>`;
  for (let i = -4; i < 14; i++) s += `<rect x="${i * 150 + 10}" y="1352" width="48" height="700" fill="${T_("#8497bd")}"/><rect x="${i * 150 + 10}" y="1352" width="9" height="700" fill="#dfeaff" opacity="0.35"/>`;
  // grain/streaks on the painted rail
  for (let i = 0; i < 14; i++) s += ln(`M-600,${640 + i * 40 + 6 * hash(i)} L1800,${640 + i * 40 + 6 * hash(i) - 8}`, "#ffffff", 1.4, `opacity="0.08"`);
  // the print, derived from her grip (v6f): the palm lies on the TOP of the rail and the four long fingers wrap OVER the front
  // edge and down its face, fanning toward the beads; the thumb lies back along the top. Dark and wet.
  const tipX = [330, 520, 700, 880], baseX = [205, 295, 385, 475];
  const shapes = [`M122,780 Q106,860 142,950 Q220,1030 335,1000 Q415,960 420,890 L420,760 Q300,700 186,730 Z`,
    ...baseX.map((bx, i) => ribbon([[bx, 950], [lerp(bx, tipX[i], 0.5), 1130], [tipX[i], 1326]], [i === 3 ? 56 : 66, i === 3 ? 50 : 62, 44])),
    ribbon([[240, 740], [300, 676], [380, 636]], [74, 64, 48])];
  const dark = "#070d1c", ldx = lerp(-300, 1500, rk);
  shapes.forEach((d) => { s += `<path d="${d}" fill="${dark}" opacity="0.94"/>`; });
  // the glistening edge: a cold line along every part, brighter where the light has swept
  shapes.forEach((d, i) => { const cxp = i === 0 ? 270 : i === 5 ? 320 : 330 + 140 * i; s += `<path d="${d}" fill="none" stroke="#cfe4ff" stroke-width="3.5" stroke-linejoin="round" opacity="${n(0.4 + 0.5 * Math.exp(-Math.pow((cxp - ldx) / 260, 2)))}" transform="translate(-3,-4)"/>`; });
  s += ln(`M150,760 Q200,730 300,736`, "#ffffff", 5, `opacity="0.35"`);
  baseX.forEach((bx, i) => { s += ln(`M${bx - 8},990 Q${lerp(bx, tipX[i], 0.5) - 8},1150 ${tipX[i] - 8},1300`, "#ffffff", 3, `opacity="0.32"`); });
  for (let i = 0; i < 9; i++) s += ell(150 + 300 * hash(i * 3.3), 760 + 230 * hash(i * 5.1), 7 + 6 * hash(i), 4 + 3 * hash(i), "#e6f1ff", `opacity="0.25"`);
  // the light sweeping across
  s += `<path d="M${n(ldx - 90)},560 L${n(ldx + 70)},560 L${n(ldx - 120)},1240 L${n(ldx - 280)},1240 Z" fill="#ffffff" opacity="${n(0.14 * Math.sin(Math.PI * clamp(rk * 1.05)))}" filter="url(#lblur8)"/>`;
  // drips off the fingertips, running down the front of the rail
  tipX.forEach((x, i) => {
    const y0 = 1322, len = 150 + 140 * hash(i * 2.2), head = y0 + len * (0.55 + 0.45 * Math.sin(t * 0.4 + i)), fall = frac(t * 0.35 + hash(i));
    s += `<path d="M${x - 4},${y0} L${x + 4},${y0} L${x + 3},${n(head)} L${x - 3},${n(head)} Z" fill="${dark}" opacity="0.9"/>` + ln(`M${x - 4},${y0 + 8} L${x - 3},${n(head)}`, "#cfe4ff", 2, `opacity="0.5"`) + `<ellipse cx="${x}" cy="${n(head + 8)}" rx="6" ry="9" fill="${dark}"/>` + ell(x - 2, head + 6, 2, 3, "#ffffff", `opacity="0.7"`);
    if (i % 2 === 0) s += ell(x, n(head + 30 + 180 * fall), 4, 6, "#cfe4ff", `opacity="${n(0.7 * (1 - fall))}"`);
  });
  // Grandma's beads: a loose strand lying on the rail just beyond the fingertips, the loop dropping over the front edge to the cross
  const pts = [[1180, 760], [1090, 800], [1030, 870], [1000, 960], [1010, 1060], [1020, 1160], [1000, 1250], [972, 1325], [962, 1400], [966, 1480]];
  const smp = (u) => { const k = u * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(k)), f = k - i, g = (j) => pts[Math.max(0, Math.min(pts.length - 1, j))]; const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2); const ff = f * f, f3 = ff * f; return [0, 1].map((a) => 0.5 * ((2 * p1[a]) + (-p0[a] + p2[a]) * f + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * ff + (-p0[a] + 3 * p1[a] - 3 * p2[a] + p3[a]) * f3)); };
  s += ln("M" + Array.from({ length: 40 }, (_, i) => smp(i / 39).map(n).join(",")).join(" L"), "#7a5420", 3, `opacity="0.8"`);
  for (let i = 0; i < 38; i++) { const [x, y] = smp(i / 37); s += ell(x + 3, y + 4, 17, 17, "#3a2808", `opacity="0.5"`) + ell(x, y, 16, 16, gold, ik_(1.6)) + ell(x - 5, y - 6, 5, 4, "#fff2c8", `opacity="0.85"`); }
  const [kx, ky] = smp(1); s += `<path d="M${kx - 11},${ky - 20} L${kx + 11},${ky - 20} L${kx + 11},${ky + 16} L${kx + 44},${ky + 16} L${kx + 44},${ky + 38} L${kx + 11},${ky + 38} L${kx + 11},${ky + 100} L${kx - 11},${ky + 100} L${kx - 11},${ky + 38} L${kx - 44},${ky + 38} L${kx - 44},${ky + 16} L${kx - 11},${ky + 16} Z" fill="${gold}" ${ik_(2)}/>`;
  s += `</g>`;
  return s;
}
