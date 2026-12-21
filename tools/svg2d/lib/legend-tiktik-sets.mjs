// Legend channel, Tiktik (Philippine folklore): the SETS, PROPS and LIGHT (prefix TS). Typed from
// storyboards/series/legend/tiktik/DESIGN-SETS.md; pattern of lib/legend-mexico.mjs (MOODS + mood(threat), sky, room() -> {back, light, front}).
// World: metres, X right, Y up, Z into the picture; camera c = {x, y, z, f?, h0?} as in legend.mjs (P(c, X, Y, Z)).
// Props are drawn in LOCAL CENTIMETRES (origin named below, +y DOWN like the cast), placed with prop(kind, x, y, pxPerCm, st, t).
// Every wobble, flicker and flake is seeded (hash) or a function of t: same t gives the same frame.
//
// ============================== USAGE ==============================
// CALL ORDER PER FRAME: resetIds(); mood(threat | "day" | "morn") FIRST (or lightState(name)); then defs() once in the <svg>;
//   scene = room(...) / cutaway(...) / exterior(...) / porch(...) / gate(...) / yourRoom(...)  (each returns { back, light, front, ... });
//   draw order: back -> people (Lia, Ben, creature) -> front -> light (screen blend) -> grade() -> vignette().
//   The people layer sits BETWEEN back and front: front holds what must cover people (net front + top, blanket, fan, falling dust).
// mood(threat = 0)         threat -1 warm .. 0 calm night .. 1 threat (blends the MOODS table; returns M). mood("day") = DAY table, mood("morn") = MORN table.
// lightState(name, over)   "night-calm" | "night-threat" | "silence" | "salt-flash" | "warm": sets the mood, returns the room() params
//                          (lamp, flame, bend, rim, flash, sun) to spread into room(): room(c, t, { ...lightState("silence"), gap: 0.4 }).
// defs()                   gradients (sky, lamp pool, halo, vignette), 6 px net mesh pattern, blur filters. Call after mood().
// grade()                  full-frame colour grade (cold multiply at threat > 0, warm screen at threat < 0). vignette(). resetIds().
// sky(c, t, o)             o = { moon: [x, y, r] px (default [800, 330, 150]), horizon px (default c.h0), stars: bool }.
// saltLine, saltJar        re-exported from legend-mexico.
// ---- SET 1 room(c, t, st): the BEDROOM inside the stilt house. st (defaults):
//   gap 0 (0 closed, 0.4 finger-wide eye glint 8 x 2 cm, 0.7 = about 22 x 14 cm, 1 = 40 x 30 cm), dip 0 (leaves around the gap press down 6 cm),
//   dust 0 (0..1: of 12 dry-leaf flakes falling from the gap), sway 1 (net breath, 1.5 cm at 0.3 Hz), salt 0 (0..1 how far the line is poured),
//   garlic 0 (0 = not hung yet, rises onto the nail by 1), flame 1 (0..1), bend 0 (-1..1, + leans toward the gap = to +X), lamp 1 (0..1 pool + flame),
//   cradle 4 (swing amplitude in degrees; 0 = still, as in shot 24), flash 0 (0..1 white sparkle band from the stool to the gap), sun 0 (0..1 gold shaft
//   from the window), opening 1 (1 = net front panel tied back, 0 = closed), rim (default = max(0, threat): cold rim on gap + window), base true.
//   ADDED 2 Dec 2026 (MISSING 2, 7, 8; all off by default): blood 0 (0..1: a dried smear, #a3122e mixed toward nipaS, on the gap leaf at the gap's left edge (-X), over the rim
//   and a drip streak onto the thatch; needs gap > 0; the board keeps passing it in later shots), winMoon 0 (0..1: the moon disc crosses the window sky left -> right behind the tree line;
//   0 = not drawn, night only), flashFrom null ([X, Y, Z] metres: where the salt band starts; default the stool side [-1.2, 1.0, 2.9]; Lia's hand about [-0.25, 1.0, 3.0]).
//   Returns { back, light, front, flame:{x,y,s} } ; the room is open on the camera side (Z < 1.0).
// ---- SET 2 cutaway(c, t, st): section through the house (frame 0). st as room() + moon [x,y,r]. CAM.cutaway. Returns { back (sky + section + room), light, front,
//   ridge: {x, y} screen px of the thatch top where the creature crouches (feet; y 603), ridgeUnder: {x, y 728} the ridge line under the thatch, gapPx: {x, y} the gap }.
//   CAM.cutaway: 227 px/m at the section plane, floor line y 1500, house 1000 px wide, moon default [560, 430, 300]. Net tent: see TENT (ring X 0.1, Y 2.6, Z 3.0, r 0.35).
// ---- SET 3 exterior(c, t, st): st = { lights 0..1 (village lamps, one by one), creature 0..1 (flight silhouette crossing the moon), tik 0..1 (the far
//   40 px hunched silhouette on the acacia, rim-lit), glow 1 (house window/door lamp), moon [x,y,r] (default [600, 560, 300]) }. CAM.exterior.
//   Returns { back, light, front, moon:{x,y,r}, acacia:{x,y} }.
// ---- SET 4 porch(c, t, st): st = { view: "porch" | "path" } (path = shot 9 insert: dirt path to the neighbour's gate). CAM.porch / CAM.path. Day table.
// ---- SET 5 gate(c, t, st): st = { swing 0..1 (gate opens) , u }. gateCam(u): u 0..1 pushes from the wide (full figure ~45 % of frame height) to the hand. MORN table.
// ---- SET 6 yourRoom(c?, t, st): the pillow POV bedroom. st = { dropY (1000: scene y where the fall ends), drop 0..1 (0..0.7 forms on the crack, 0.7..1 falls to camera, grows to 90 px), dropDt 0.04
//   (drop units per frame, for the 3-frame motion-blur trail) }. No camera needed (screen space).
// ---- SET 7 roofClose(t, o): screen-space close-up of the thatch underside (night-1 attack, shots 3, 4, 22-24, 29): o { gap, dip, dust, blood, eye, lamp }; usage block at the end of the file.
// ---- PROPS prop(kind, x, y, pxPerCm, st, t): kinds and ORIGIN (local cm, +y down), st keys:
//   "bowl"    coconut-shell salt bowl 16 cm wide: origin bottom centre.            st {}
//   "garlic"  braid, 6 bulbs, 45 cm long: origin = the nail (top centre).           st { sway deg }
//   "bolo"    45 cm bolo, blade +x: origin = GRIP CENTRE of the handle (hand holds there; handle -7..+7 cm, blade +7..+38 cm, wide belly down).
//   "pot"     clay soup pot with lid and ladle handle, steam: origin bottom centre; 26 cm wide, 22 cm tall.   st { steam 0..1 }
//   "lamp"    gasera, 24 cm tall: origin bottom centre; flame 5 cm.                  st { flame 0..1, bend -1..1, lamp 0..1 }
//   "cradle"  empty duyan: origin = the HOOK on the rafter, basket 170 cm below; 56 cm wide.   st { swing deg, len cm }
//   "santo"   Santo Nino with red cape and a tiny plastic flower, 26 cm: origin bottom centre.
//   "bandage" white wrapped hand, wrist at origin (bottom centre), hand 22 cm tall, 3 wraps, loose end, faint red spot.
//   "drop"    glistening drop, origin centre, st { r: radius cm }.   (hero sizes small 1.2 / medium 3.5 / large 8 cm)
// ---- WORLD COORDINATES (metres) so people can be placed: see ROOM, BED, NET, GAP, WINDOW, SILL, LAMP, CRADLE, STOOL, SANTO, TRUNK, FAN below, and
//   STAND / HAND / POSE in the exports. Bed head (pillows) is at -X, belly at X 0.2, feet at +X. Cameras: CAM.{bedroom, cutaway, exterior, porch, path, gate}.
import { W, H, INK, P, n, ns, mix, lerp, clamp, ease, tr, hash } from "./legend.mjs";
import { saltLine, saltJar } from "./legend-mexico.mjs";
export { saltLine, saltJar };

// ---------------------------------------------------------------- world coordinates (metres)
export const ROOM = { x0: -2.2, x1: 2.2, front: 1.0, back: 4.6, ridge: 3.4, eaves: 2.1, floorY: 0 };
export const BED = { x0: -1.0, x1: 1.2, y: 0.45, matY: 0.47, z0: 2.4, z1: 3.6, head: { X: -0.65, Y: 0.55, Z: 3.0 }, belly: { X: 0.2, Y: 0.6, Z: 3.0 }, feet: { X: 1.1 } };
export const NET = { x0: -1.05, x1: 1.25, z0: 2.3, z1: 3.7, y0: 0.45, top: 1.7, opening: { x0: -1.05, x1: 0.85, Z: 2.3 }, bellyOpening: { X: 0.2, Y: 0.7, Z: 3.0 }, strings: { X: [-0.9, 0.9], Y: 2.868 } };
export const GAP = { X: 0.1, Y: 3.05, Z: 3.0, surfaceY: 3.34, note: "opening centre on the roof underside at (0.1, 3.34, 3.0); the hanging face reaches down to Y 3.05" };
export const WINDOW = { x0: 1.0, x1: 1.8, y0: 0.78, y1: 1.48, Z: 4.6 };   // sill 0.78 m (the people lib's height)
export const SILL = { Y: 0.78, Z: 4.5, X0: 1.0, X1: 1.8, salt: { from: 1.58, to: 1.02 }, bowl: { X: 1.7, Y: 0.78, Z: 4.5 }, nail: { X: 0.82, Y: 1.38, Z: 4.57 } };
export const LAMP = { X: -1.85, Y: 1.1, Z: 4.42, shelf: { x0: -2.15, x1: -1.55, z0: 4.22, z1: 4.6, brackets: [-2.05, -1.65] }, flameY: 1.1 + 0.15, h: 0.32 };   // gasera 0.32 m tall on a wall shelf (no legs)
export const CRADLE = { X: -1.3, Y: 1.2, Z: 4.0, w: 0.55, hook: { X: -1.3, Y: 3.4 - 1.3 * 1.3 / 2.2, Z: 4.0 }, len: 3.4 - 1.3 * 1.3 / 2.2 - 1.2 };   // basket 0.55 m wide, rim Y 1.2, right edge X -1.025
export const STOOL = { X: -1.6, Y: 0.24, Z: 2.6, w: 0.34 };   // seat top 0.24 m
export const SANTO = { X: -1.95, Y: 1.8, Z: 4.42 };
export const TRUNK = { x0: 1.35, x1: 1.95, y1: 0.4, z0: 2.5, z1: 3.3 };
export const FAN = { X: 0.85, Y: 0.56, Z: 2.75 };
export const BLANKET = { x0: 0.55, x1: 1.2, y: 0.55 };
export const STAND = { gate: { X: 0.0, Z: 2.4 } };

// ---------------------------------------------------------------- cameras
export const CAM = {
  bedroom: { x: 0, y: 1.2, z: -1.3, f: 1300, h0: 1300 },
  cutaway: { x: 0, y: 1.7, z: -34.2, f: 8000, h0: 1414 },   // house 300 px down: floor line y 1800
  exterior: { x: 0, y: 1.5, z: 0, f: 1300, h0: 1160 },
  porch: { x: -0.15, y: 1.3, z: 0, f: 1600, h0: 1032 },   // floor line y 1480 (PORCH in this file)
  path: { x: 0, y: 1.25, z: 0, f: 2600, h0: 560 },
  gate: { x: 0, y: 1.1, z: 0, f: 1300, h0: 1150 },
};
// the gate push: u 0 = wide (her full figure ~45 % of frame height), u 1 = her raised bandaged hand (>= 150 px)
export const HAND = { X: 0.32, Y: 1.62, Z: 2.4 };
export function gateCam(u = 0) { const e = ease(u); return { x: lerp(0, HAND.X, e), y: lerp(1.1, HAND.Y - 0.02, e), z: lerp(0, 1.45, e), f: 1300, h0: lerp(1150, 960, e) }; }

// ---------------------------------------------------------------- small helpers
const pt = (p) => `${n(p.x)},${n(p.y)}`;
const pts = (a) => a.map(pt).join(" ");
const poly = (a, fill, extra = "") => `<polygon points="${pts(a)}" fill="${fill}" ${extra}/>`;
const lineD = (a, close = false) => "M" + a.map(pt).join(" L") + (close ? " Z" : "");
const jit = (seed, amp = 1) => (hash(seed) * 2 - 1) * amp;
const ik = (s) => Math.max(1.5, Math.min(3, s / 80));            // ink px from the local scale: 3 px near, 1.5 far
const sk = (w) => `stroke="${INK}" stroke-width="${n(w)}" stroke-linejoin="round" stroke-linecap="round"`;
const blob = (a) => { const m = a.map((p, i) => { const q = a[(i + 1) % a.length]; return { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }; }); return `M${pt(m[m.length - 1])} ` + a.map((p, i) => `Q${pt(p)} ${pt(m[i])}`).join(" ") + " Z"; };
const quadPt = (q, u, v) => { const a = { x: lerp(q[0].x, q[1].x, u), y: lerp(q[0].y, q[1].y, u) }, b = { x: lerp(q[3].x, q[2].x, u), y: lerp(q[3].y, q[2].y, u) }; return { x: lerp(a.x, b.x, v), y: lerp(a.y, b.y, v) }; };
const sub = (q, u0, u1, v0, v1) => [quadPt(q, u0, v0), quadPt(q, u1, v0), quadPt(q, u1, v1), quadPt(q, u0, v1)];
// a world polygon with hand-wobbled edges (seeded). pts3 [[X,Y,Z],...]; amp metres; per = metres between wobble points
function wpoly(c, pts3, seed, amp = 0.012, per = 0.4) {
  const out = [];
  pts3.forEach((a, i) => {
    const b = pts3[(i + 1) % pts3.length], len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), k = Math.max(1, Math.round(len / per));
    for (let j = 0; j < k; j++) { const u = j / k, id = seed * 131 + i * 17 + j; out.push(P(c, lerp(a[0], b[0], u) + (j ? jit(id, amp) : 0), lerp(a[1], b[1], u) + (j ? jit(id + 0.5, amp) : 0), lerp(a[2], b[2], u))); }
  });
  return out;
}
// a filled, inked world polygon
const shape = (c, pts3, fill, seed, amp = 0.01, sw = 3, per = 0.4, extra = "") => `<path d="${lineD(wpoly(c, pts3, seed, amp, per), true)}" fill="${fill}" ${sk(sw)} ${extra}/>`;
// a round pole between two world points: ink edge, fill, one shade stripe, node rings
function tube(c, a, b, rad, o = {}) {
  const A = P(c, a[0], a[1], a[2]), B = P(c, b[0], b[1], b[2]);
  const dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, ra = rad * A.s, rb = rad * B.s;
  const q = (k, pa, pb) => [{ x: A.x + nx * ra * pa, y: A.y + ny * ra * pa }, { x: B.x + nx * rb * pb, y: B.y + ny * rb * pb }];
  const e1 = q(0, 1, 1), e2 = q(0, -1, -1), sh = q(0, -0.15, -0.15), sh2 = q(0, -0.75, -0.75);
  let s = `<path d="M${pt(e1[0])} L${pt(e1[1])} L${pt(e2[1])} L${pt(e2[0])} Z" fill="${o.fill || M.bamboo}" ${sk(o.sw || ik((A.s + B.s) / 2))}/>`;
  s += `<path d="M${pt(sh[0])} L${pt(sh[1])} L${pt(sh2[1])} L${pt(sh2[0])} Z" fill="${o.shade || M.bambooS}" opacity="0.9"/>`;
  const nodes = o.nodes ?? Math.max(0, Math.floor(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 0.55));
  for (let i = 1; i <= nodes; i++) { const u = (i - 0.35 + jit((o.seed || 1) * 7 + i, 0.25)) / (nodes + 1), p = { x: lerp(A.x, B.x, u), y: lerp(A.y, B.y, u) }, r = lerp(ra, rb, u) * 1.12; s += `<path d="M${n(p.x + nx * r)},${n(p.y + ny * r)} L${n(p.x - nx * r)},${n(p.y - ny * r)}" ${sk(Math.max(1.4, (o.sw || ik(A.s)) * 0.8))} fill="none"/>`; }
  return s;
}
// an axis-aligned box: draws the faces the camera sees. cols { front, top, side }
function box(c, x0, x1, y0, y1, z0, z1, cols, seed = 1, sw = 3) {
  let s = "";
  const f = (pts3, col, sd) => shape(c, pts3, col, seed * 10 + sd, 0.004, sw, 0.5);
  if (c.x < x0) s += f([[x0, y1, z0], [x0, y1, z1], [x0, y0, z1], [x0, y0, z0]], cols.side || cols.front, 1);
  if (c.x > x1) s += f([[x1, y1, z0], [x1, y1, z1], [x1, y0, z1], [x1, y0, z0]], cols.side || cols.front, 2);
  if (c.z < z0) s += f([[x0, y1, z0], [x1, y1, z0], [x1, y0, z0], [x0, y0, z0]], cols.front, 3);
  if (c.y > y1) s += f([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], cols.top || cols.front, 4);
  return s;
}
let UID = 0;
export function resetIds() { UID = 0; }

// ---------------------------------------------------------------- colour: one MOODS table, threat -1 (warm) .. 0 (calm night) .. 1 (threat)
const MOODS = {
  sky0: ["#3a1f6a", "#0d0b2e", "#050a1e"], sky1: ["#7a3a8f", "#24206a", "#0e1f4a"], sky2: ["#d0608a", "#5a3a96", "#1a3f6a"], sky3: ["#ff9a6a", "#a04f9a", "#2a6a7a"], sky4: ["#ffd08a", "#e0708a", "#3a8a80"],
  moon: ["#fff0c8", "#fff4d8", "#e8fff4"], bamboo: ["#e0a050", "#b0606a", "#3a5a70"], bambooS: ["#a05a3a", "#6a3a6a", "#1f3550"], nipa: ["#c8803a", "#8a4a6a", "#2a4a5a"], nipaS: ["#8a4a2a", "#4a2a5a", "#142a3a"],
  room: ["#ffb030", "#ff9a24", "#ff7a24"], rim: ["#8ad0ff", "#6ab8ff", "#5affd0"], foliage: ["#2f8a5a", "#23346a", "#0f3a40"],
};
const DAY = { sky0: "#ffd27a", sky1: "#ffc46a", sky2: "#ffb25a", sky3: "#ffa650", sky4: "#ff9a4a", moon: "#fff6d8", bamboo: "#f0b860", bambooS: "#c07a40", nipa: "#e0a050", nipaS: "#a0602a", room: "#ffb030", rim: "#8ad0ff", foliage: "#4ab86a", foliageS: "#2a7a4a", shadow: "#b05a6a" };
const MORN = { sky0: "#ffb0a0", sky1: "#ffbfa8", sky2: "#ffcdae", sky3: "#ffd8b0", sky4: "#ffe0b0", moon: "#fff6d8", bamboo: "#f0c080", bambooS: "#c08070", nipa: mix("#e0a050", "#ffb0a0", 0.35), nipaS: mix("#a0602a", "#ffb0a0", 0.35), room: "#ffb030", rim: "#8ad0ff", foliage: "#5ab87a", foliageS: "#3a8a6a", shadow: mix("#b05a6a", "#ffb0a0", 0.3) };
export const M = {};
let TH = 0, MODE = "night";
export function mood(arg = 0) {
  if (arg === "day" || arg === "morn") {
    MODE = arg; TH = 0; const T = arg === "day" ? DAY : MORN;
    for (const k in MOODS) M[k] = T[k];
    M.foliageS = T.foliageS; M.shadow = T.shadow;
  } else {
    MODE = "night"; TH = Math.max(-1, Math.min(1, arg));
    for (const k in MOODS) { const m = MOODS[k]; M[k] = TH < 0 ? mix(m[1], m[0], -TH) : mix(m[1], m[2], TH); }
    M.foliageS = mix(M.foliage, INK, 0.45); M.shadow = mix(M.bambooS, INK, 0.5);
  }
  // derived (not in the table): mixes of table colours only
  M.dark = mix(M.bambooS, INK, 0.6); M.ground = MODE === "night" ? mix(M.bambooS, M.foliage, 0.35) : mix(M.bambooS, M.bamboo, 0.5); M.groundS = mix(M.ground, INK, 0.4); M.white = "#fff4f0"; M.cream = "#fff0d8";
  M.cloud = mix(M.sky3, M.sky1, 0.35); M.clay = mix(M.nipa, M.room, 0.35); M.clayS = mix(M.clay, INK, 0.4); M.brass = mix(M.room, INK, 0.4); M.brassS = mix(M.room, INK, 0.65);
  M.skin = mix(M.bamboo, M.cream, 0.45); M.skinS = mix(M.skin, M.bambooS, 0.4);
  return M;
}
mood(0);
export const isNight = () => MODE === "night";
export const threat = () => TH;
export const LIGHT_STATES = {
  "night-calm": { threat: 0, p: { lamp: 1, flame: 1, bend: 0, rim: 0 } },
  "night-threat": { threat: 0.8, p: { lamp: 0.7, flame: 0.85, bend: 0.3, rim: 1 } },
  "silence": { threat: 1, p: { lamp: 0.55, flame: 0.55, bend: 1, rim: 1 } },
  "salt-flash": { threat: 0, p: { lamp: 1, flame: 1, bend: 0, rim: 0, flash: 1 } },
  "warm": { threat: -1, p: { lamp: 1, flame: 1, bend: 0, rim: 0, sun: 1 } },
};
// sets the mood and returns the room() params of that light state
export function lightState(name, over = {}) { const s = LIGHT_STATES[name]; mood(s.threat); return { ...s.p, ...over }; }
export function defs() {
  const sky = [M.sky0, M.sky1, M.sky2, M.sky3, M.sky4];
  return `<defs>
  <radialGradient id="tsPool"><stop offset="0" stop-color="${M.room}" stop-opacity="1"/><stop offset="0.45" stop-color="${M.room}" stop-opacity="0.45"/><stop offset="1" stop-color="${M.room}" stop-opacity="0"/></radialGradient>
  <radialGradient id="tsGlow"><stop offset="0" stop-color="#fff3b8" stop-opacity="0.9"/><stop offset="0.3" stop-color="${M.room}" stop-opacity="0.4"/><stop offset="1" stop-color="${M.room}" stop-opacity="0"/></radialGradient>
  <radialGradient id="tsCold"><stop offset="0" stop-color="${M.rim}" stop-opacity="0.5"/><stop offset="1" stop-color="${M.rim}" stop-opacity="0"/></radialGradient>
  <radialGradient id="tsVig" cx="0.5" cy="0.5" r="0.8"><stop offset="0.55" stop-color="#05030f" stop-opacity="0"/><stop offset="1" stop-color="#05030f" stop-opacity="0.34"/></radialGradient>
  <linearGradient id="tsSky" x1="0" y1="0" x2="0" y2="1">${sky.map((c, i) => `<stop offset="${[0, 0.3, 0.55, 0.78, 1][i]}" stop-color="${c}"/>`).join("")}</linearGradient>
  <pattern id="tsMesh" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0,0 H6 M0,0 V6" stroke="#ffffff" stroke-opacity="0.15" stroke-width="1" fill="none"/></pattern>
  <filter id="tsBlur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="9"/></filter>
  <filter id="tsBlur2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.4"/></filter>
</defs>`;
}
export function grade() {
  if (TH > 0.02) return `<rect width="${W}" height="${H}" fill="${mix("#ffffff", "#c4e0f4", TH)}" style="mix-blend-mode:multiply"/>`;
  if (TH < -0.02) return `<rect width="${W}" height="${H}" fill="#ff7a1a" opacity="${n(-TH * 0.2)}" style="mix-blend-mode:screen"/>`;
  return "";
}
export const vignette = () => `<rect width="${W}" height="${H}" fill="url(#tsVig)"/>`;

// a vertical sky gradient on a rect (own gradient id, so every use sets its own horizon)
const skyRect = (x, y, w, h, y0 = y, y1 = y + h) => { const id = `tsg${UID++}`; return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${n(y0)}" x2="0" y2="${n(y1)}">${[M.sky0, M.sky1, M.sky2, M.sky3, M.sky4].map((c, i) => `<stop offset="${[0, 0.3, 0.55, 0.78, 1][i]}" stop-color="${c}"/>`).join("")}</linearGradient><rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="url(#${id})"/>`; };
const star4 = (x, y, r, col, op, rot = 0) => { const q = r * 0.28; return `<path d="M0,${n(-r)} L${n(q)},${n(-q)} L${n(r)},0 L${n(q)},${n(q)} L0,${n(r)} L${n(-q)},${n(q)} L${n(-r)},0 L${n(-q)},${n(-q)} Z" fill="${col}" opacity="${n(op)}" transform="translate(${n(x)},${n(y)}) rotate(${n(rot)})"/>`; };
// ---------------------------------------------------------------- SKY: flat gradient, stars, flat clouds, the moon (or the day sun)
export function sky(c, t, o = {}) {
  const hz = o.horizon ?? (c.h0 ?? 1140), dy = (c.y - 1.3) * 30, [mx0, my0, R] = o.moon || [800, 330, 150], mx = mx0 - c.x * 20, my = my0 + dy * 0.5;
  let s = skyRect(0, -20, W, o.full ? H + 40 : hz + 80, -20, hz + 60);
  if (MODE === "night" && o.stars !== false) for (let i = 0; i < 46; i++) { const x = hash(i) * W, y = hash(i + 50) * hz * 0.7, r = 1.6 + hash(i + 99) ** 2 * 4, tw = 0.6 + 0.4 * Math.sin(t * (1.5 + hash(i + 3) * 3) + i); s += star4(x, y, r, "#fff6e0", (0.3 + 0.6 * hash(i + 7)) * tw, jit(i + 7, 20)); }
  if (MODE === "night") for (let i = 0; i < 4; i++) { const y = 150 + i * 130 + 40 * hash(i + 9) + dy, x = ((hash(i + 13) * 1500 + t * (8 + 5 * hash(i))) % 1700) - 350, w = 340 + 260 * hash(i + 4); s += `<path d="M${n(x)},${n(y)} q${n(w * 0.2)},-30 ${n(w * 0.45)},-10 q${n(w * 0.18)},-26 ${n(w * 0.4)},-2 q${n(w * 0.1)},10 ${n(w * 0.15)},18 q${n(-w * 0.5)},14 ${n(-w)},-6 Z" fill="${M.cloud}" opacity="${n(0.5 + 0.25 * hash(i + 2))}"/>`; }
  const ring = (r, seed) => blob(Array.from({ length: 22 }, (_, i) => { const a = i / 22 * Math.PI * 2, rr = r * (1 + jit(seed + i, 0.016)); return { x: mx + Math.cos(a) * rr, y: my + Math.sin(a) * rr }; }));
  if (MODE === "night") {
    s += `<path d="${ring(R * 2.3, 11)}" fill="${M.moon}" opacity="0.04"/><path d="${ring(R * 1.7, 14)}" fill="${M.moon}" opacity="0.05"/><path d="${ring(R * 1.3, 12)}" fill="${M.moon}" opacity="0.07"/><path d="${ring(R, 13)}" fill="${M.moon}"/>`;
    const moonS = mix(M.moon, M.sky3, 0.3);
    s += `<path d="M${n(mx + R * 0.2)},${n(my - R * 0.97)} Q${n(mx + R * 1.3)},${n(my)} ${n(mx + R * 0.15)},${n(my + R * 0.98)} Q${n(mx + R * 0.8)},${n(my)} ${n(mx + R * 0.2)},${n(my - R * 0.97)} Z" fill="${moonS}" opacity="0.7"/>`;
    for (const [ax, ay, r] of [[-0.32, -0.3, 0.17], [0.2, 0.34, 0.12], [-0.42, 0.36, 0.08], [0.32, -0.46, 0.07], [-0.08, 0.08, 0.06]]) s += `<ellipse cx="${n(mx + ax * R)}" cy="${n(my + ay * R)}" rx="${n(r * R)}" ry="${n(r * R * 0.85)}" fill="${moonS}" opacity="0.8"/>`;
  } else {
    s += `<path d="${ring(R * 1.5, 11)}" fill="#ffffff" opacity="0.18"/><path d="${ring(R, 13)}" fill="${M.moon}" opacity="0.95"/>`;
  }
  return s;
}

// ================================================================ PROPS (local cm, +y down; see the usage header for each origin)
const lw = (k, px = 3) => ns(Math.min(px, Math.max(1.3, k * 1.2)) / k);   // ink width in local units: 3 px at k >= 2.5
const PROPS = {
  // coconut-shell bowl of salt; origin bottom centre
  bowl(k, st = {}) {
    const w = lw(k), shell = "#6a3a2a", rim = mix(shell, "#ffffff", 0.32), hp = st.salt ?? 1;   // SOL R1 FIX 21: st.salt 0..1 = how much of the heap is left (1 = the approved bowl, exactly as before)
    let s = `<path d="M-8.4,-6.4 Q-8.6,0.2 0,0.2 Q8.6,0.2 8.4,-6.4 Z" fill="${shell}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
    s += `<path d="M3,-6.2 Q7.2,-5.6 6.6,-1.6 Q4.6,1 1.2,0.2 Q5,-2 3,-6.2 Z" fill="${mix(shell, INK, 0.4)}" opacity="0.85"/>`;
    for (let i = 0; i < 7; i++) s += `<path d="M${n(-6.5 + i * 2.1)},${n(-4.6 + jit(i, 0.8))} l${n(jit(i + 9, 1))},${n(2 + hash(i))}" stroke="${mix(shell, INK, 0.5)}" stroke-width="${n(0.35)}" fill="none" stroke-linecap="round"/>`;
    if (hp > 0.02) {   // the heap: its height shrinks with st.salt (hp 1 draws the same numbers as before)
      const hq = (y) => n(-6.6 + (y + 6.6) * hp);
      s += `<path d="M-6.4,-6.6 Q-3,${hq(-13.2)} 0.4,${hq(-12.8)} Q4,${hq(-13)} 6.4,-6.6 Q0,-5.2 -6.4,-6.6 Z" fill="#ffffff" stroke="${INK}" stroke-width="${w * 0.7}" stroke-linejoin="round"/>`;
      for (let i = 0; i < 8; i++) s += `<circle cx="${n(-4.5 + i * 1.3)}" cy="${n(-8.6 - 2.2 * Math.sin(i / 7 * Math.PI) + jit(i + 3, 0.5))}" r="0.35" fill="${mix("#ffffff", M.sky1, 0.25)}"${hp < 1 ? ` transform="translate(0,${n((1 - hp) * 6)})" opacity="${n(Math.min(1, hp * 2))}"` : ""}/>`;
    }
    s += `<ellipse cx="0" cy="-6.4" rx="8.5" ry="2" fill="none" stroke="${INK}" stroke-width="${w}"/><path d="M-8.2,-6.8 Q0,-4.4 8.2,-6.8" stroke="${rim}" stroke-width="1.5" fill="none" stroke-linecap="round"/>`;
    return s;
  },
  // garlic braid, 6 bulbs, 45 cm; origin = the nail (top centre)
  garlic(k, st = {}) {
    const w = lw(k), sw = st.sway || 0, rope = mix(M.cream, M.bambooS, 0.35);
    let s = `<g transform="rotate(${n(sw)} 0 0)"><circle cx="0" cy="0" r="1.2" fill="${INK}"/><path d="M0,0 q-2,6 0,12 t0,12 t0,12 t0,9" stroke="${rope}" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M0,0 q2,6 0,12 t0,12 t0,12 t0,9" stroke="${mix(rope, INK, 0.35)}" stroke-width="1" fill="none" stroke-linecap="round"/>`;
    for (let i = 0; i < 6; i++) {
      const y = 7 + i * 7, x = (i % 2 ? 1 : -1) * 3.6, sc = 0.95 + 0.1 * hash(i + 4), r = jit(i + 20, 10);
      s += `<g transform="translate(${n(x)},${n(y)}) rotate(${n(r)}) scale(${n(sc)})"><path d="M0,-5.4 Q-5.2,-1 -4.6,3 Q-3.6,6.6 0,6.2 Q3.6,6.6 4.6,3 Q5.2,-1 0,-5.4 Z" fill="${M.cream}" stroke="${INK}" stroke-width="${n(w / sc)}" stroke-linejoin="round"/>
        <path d="M-2.6,-2.6 Q-3.6,1.5 -1.6,5.4 M0.2,-3.8 Q-0.5,1.5 0.2,6 M2.8,-2 Q3.6,1.8 1.8,5.2" stroke="#8a5ac8" stroke-width="0.7" fill="none" stroke-linecap="round" opacity="0.85"/><path d="M-0.8,-5 l-0.4,-2.4 M0.8,-5 l0.9,-2.2" stroke="${INK}" stroke-width="0.6"/><path d="M-1.8,6.2 l-0.6,1.4 M0,6.4 l0,1.6 M1.8,6.2 l0.6,1.4" stroke="${mix(M.cream, INK, 0.5)}" stroke-width="0.5"/></g>`;
    }
    return s + `</g>`;
  },
  // bolo knife: handle -7.4..+7 cm, blade 45 cm long (x 7..52), 7 cm at its widest, blade +x, PALE EDGE DOWN; origin = GRIP CENTRE of the handle
  bolo(k) {
    const w = lw(k), wood = "#6a3a2a", blade = "#c8d0e0";
    let s = `<path d="M7,-2.2 L14,-3 L36,-3.6 Q48,-3.6 52,-0.8 Q49,1.8 40,3.4 L24,3.7 L7,2.7 Z" fill="${blade}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
    s += `<path d="M7.6,-2 L14,-2.8 L36,-3.4 Q47,-3.4 50.6,-1 Q38,-0.6 24,-0.2 L8,0.6 Z" fill="${mix(blade, INK, 0.24)}" opacity="0.8"/>`;
    s += `<path d="M9,2.4 L24,3.2 L40,3 Q46,0.8 49.6,-0.2" stroke="#f4f8ff" stroke-width="1.5" fill="none" stroke-linecap="round" opacity="0.95"/>`;
    s += `<path d="M-7.4,-2.6 Q-8.6,0 -7.4,2.6 L7,2.4 L7,-2.4 Z" fill="${wood}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
    for (const x of [-4.6, -1.2, 2.2, 5.4]) s += `<path d="M${x},-2.2 L${x + 0.6},2.2" stroke="${mix(wood, INK, 0.55)}" stroke-width="0.8"/>`;
    s += `<path d="M-6.4,-1.2 L6.4,-1.4" stroke="${mix(wood, "#ffffff", 0.3)}" stroke-width="0.7" opacity="0.7"/><path d="M7,-3 L7.8,-3 L7.8,3.4 L7,3.4 Z" fill="${INK}"/>`;
    return s;
  },
  // clay soup pot with lid, ladle handle and steam; origin bottom centre
  pot(k, st = {}, t = 0) {
    const w = lw(k), steam = st.steam ?? 1, clay = M.clay, clayS = M.clayS;
    let s = "";
    for (let i = 0; i < 3 && steam > 0.02; i++) { const x = -5 + i * 5, ph = (t * 0.5 + i / 3) % 1, a = 0.5 * steam * (1 - ph) * (0.6 + 0.4 * hash(i + 3)); s += `<path d="M${n(x)},${n(-28 - ph * 14)} q${n(3 * Math.sin(t * 2 + i))},-5 0,-9 t0,-9 t0,-8" stroke="${M.cream}" stroke-width="2.4" fill="none" stroke-linecap="round" opacity="${n(a)}"/>`; }
    s += `<path d="M10,-17 Q16,-24 24,-35" stroke="#6a3a2a" stroke-width="3.4" stroke-linecap="round" fill="none"/><path d="M10,-17 Q16,-24 24,-35" stroke="${INK}" stroke-width="${w * 0.9}" stroke-linecap="round" fill="none" opacity="0.55"/><ellipse cx="25.4" cy="-36.6" rx="3.2" ry="2.2" fill="#6a3a2a" stroke="${INK}" stroke-width="${w * 0.8}" transform="rotate(-50 25.4 -36.6)"/>`;
    s += `<path d="M-13,-18 Q-15.4,-5 -9.4,0 L9.4,0 Q15.4,-5 13,-18 Z" fill="${clay}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
    s += `<path d="M5,-17.6 Q10.4,-9 8.6,-0.4 L9.4,0 Q15.4,-5 13,-18 Z" fill="${clayS}" opacity="0.9"/>`;
    s += `<path d="M-13.6,-12 Q0,-9.4 13.6,-12" stroke="${M.cream}" stroke-width="1.6" fill="none" stroke-dasharray="3 2"/><ellipse cx="0" cy="-18" rx="13.4" ry="2.5" fill="${clayS}" stroke="${INK}" stroke-width="${w}"/>`;
    s += `<path d="M-11.4,-19.2 Q-7,-26 -2,-26.6 L2,-26.6 Q7,-26 11.4,-19.2 Q0,-16.4 -11.4,-19.2 Z" fill="${mix(clay, M.cream, 0.18)}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/><path d="M3,-25.8 Q8,-24 10.4,-19.6 Q6,-18.6 2,-19 Z" fill="${clayS}" opacity="0.8"/><circle cx="0" cy="-28" r="2.1" fill="${clayS}" stroke="${INK}" stroke-width="${w * 0.8}"/>`;
    return s;
  },
  // gasera: small tin kerosene lamp with cloth wick; origin bottom centre; flame 5 cm
  lamp(k, st = {}) {
    const w = lw(k), fl = clamp(st.flame ?? 1), bend = st.bend || 0, b = M.brass, bS = M.brassS;
    let s = `<path d="M-5.8,-13 Q-12.4,-20 -8.4,-26" stroke="${bS}" stroke-width="1.1" fill="none" stroke-linecap="round"/>`;
    s += `<path d="M-6.6,0 L6.6,0 Q8.4,-3.4 6.2,-7.2 L-6.2,-7.2 Q-8.4,-3.4 -6.6,0 Z" fill="${b}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/><path d="M2.4,-7 Q6,-6.6 6.8,-3.6 Q7,-1.4 6,0 L3.6,0 Z" fill="${bS}" opacity="0.85"/>`;
    s += `<rect x="-4.2" y="-9.6" width="8.4" height="2.6" fill="${bS}" stroke="${INK}" stroke-width="${w * 0.9}"/>`;
    s += `<path d="M-3.8,-9.6 Q-7.2,-14.4 -5.2,-19.6 L-3.4,-26 L3.4,-26 L5.2,-19.6 Q7.2,-14.4 3.8,-9.6 Z" fill="#fff0c0" fill-opacity="${n(0.2 + 0.25 * fl)}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
    s += `<path d="M-1,-9.6 l0.2,-1.4 l1.6,0 l0.2,1.4 Z" fill="${INK}"/>`;
    if (fl > 0.03) { const h = 5 * fl, tx = bend * 2.6 * fl; s += `<path d="M0,-11 Q${n(-2.1 * fl)},${n(-11 - h * 0.45)} ${n(tx)},${n(-11 - h)} Q${n(2 * fl + tx * 0.4)},${n(-11 - h * 0.45)} 0,-11 Z" fill="${M.room}"/><path d="M0,-11.2 Q${n(-1 * fl)},${n(-11 - h * 0.35)} ${n(tx * 0.6)},${n(-11 - h * 0.7)} Q${n(1 * fl)},${n(-11 - h * 0.3)} 0,-11.2 Z" fill="#fff3b0"/>`; }
    s += `<path d="M-2.6,-24 Q-3,-21 -2.6,-17" stroke="#ffffff" stroke-width="0.8" fill="none" opacity="0.7" stroke-linecap="round"/>`;
    return s;
  },
  // empty duyan: woven rattan basket on 4 ropes; origin = hook on the rafter; basket st.len cm below (default 170), st.w cm wide (default 55)
  cradle(k, st = {}) {
    const w = lw(k), L = st.len ?? 170, sw = st.swing || 0, rope = mix(M.bamboo, M.nipa, 0.5), bk = M.bamboo, bS = M.bambooS, rimC = mix(M.bamboo, M.cream, 0.28), y = L, id = `tscr${UID++}`;
    const hw = (st.w ?? 55) / 2, q = hw / 27.5, dp = 27 * Math.max(q, 0.9) * 0.75;   // half width, scale vs the 55 cm basket, bowl depth
    const bowl = `M${n(-hw)},${y} Q${n(-hw * 0.96)},${n(y + dp)} 0,${n(y + dp + 1)} Q${n(hw * 0.96)},${n(y + dp)} ${n(hw)},${y} Z`;
    let s = `<g transform="rotate(${n(sw)} 0 0)">`;
    const rp4 = [[-hw * 0.96, y], [hw * 0.96, y], [0, y - 6.5], [0, y + 6.5]];     // 4 ropes to one hook: ends, back, front
    for (const [x, yy] of rp4.slice(0, 3)) s += `<path d="M0,0 L${n(x)},${n(yy)}" stroke="${INK}" stroke-width="${n(2.6 + w)}" stroke-linecap="round"/><path d="M0,0 L${n(x)},${n(yy)}" stroke="${rope}" stroke-width="2.2" stroke-linecap="round"/>`;
    // the bowl: two-tone diagonal weave clipped to it
    s += `<clipPath id="${id}"><path d="${bowl}"/></clipPath><path d="${bowl}" fill="${bk}"/><g clip-path="url(#${id})">`;
    for (let i = -14; i <= 14; i++) s += `<path d="M${n(i * 6 * q - 12 * q)},${y} L${n(i * 6 * q + 12 * q)},${n(y + dp + 2)}" stroke="${bS}" stroke-width="2.2" opacity="0.85"/><path d="M${n(i * 6 * q + 12 * q)},${y} L${n(i * 6 * q - 12 * q)},${n(y + dp + 2)}" stroke="${mix(bk, M.cream, 0.4)}" stroke-width="1.5" opacity="0.8"/>`;
    s += `<path d="M${n(hw * 0.37)},${y} Q${n(hw * 0.96)},${n(y + dp)} 0,${n(y + dp + 1)} Q${n(hw * 0.64)},${n(y + dp * 0.6)} ${n(hw)},${y} Z" fill="${mix(bS, INK, 0.3)}" opacity="0.45"/></g><path d="M${n(-hw)},${y} Q${n(-hw * 0.96)},${n(y + dp)} 0,${n(y + dp + 1)} Q${n(hw * 0.96)},${n(y + dp)} ${n(hw)},${y}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
    // thick rim, the dark inside, a folded cloth lying in it
    s += `<ellipse cx="0" cy="${y}" rx="${n(hw + 1)}" ry="${n(7.4 * Math.max(q, 0.8))}" fill="${rimC}" stroke="${INK}" stroke-width="${w}"/><ellipse cx="0" cy="${y}" rx="${n(hw - 3)}" ry="${n(5.2 * Math.max(q, 0.8))}" fill="${mix(bS, INK, 0.55)}" stroke="${INK}" stroke-width="${w * 0.7}"/>`;
    s += `<path d="M${n(-hw * 0.8)},${y + 1} Q${n(-hw * 0.7)},${y - 5} ${n(-hw * 0.32)},${y - 4} Q${n(hw * 0.1)},${y - 6} ${n(hw * 0.5)},${y - 4} Q${n(hw * 0.8)},${y - 3} ${n(hw * 0.8)},${y + 1} Q${n(hw * 0.26)},${y + 5} ${n(-hw * 0.8)},${y + 1} Z" fill="${M.cream}" stroke="${INK}" stroke-width="${w * 0.8}" stroke-linejoin="round"/><path d="M${n(-hw * 0.6)},${y - 1} Q0,${y - 3} ${n(hw * 0.64)},${y - 1} M${n(-hw * 0.7)},${y + 2} Q0,${y + 0.5} ${n(hw * 0.7)},${y + 2}" stroke="${mix(M.cream, M.bambooS, 0.4)}" stroke-width="1" fill="none"/>`;
    for (let i = -5; i <= 5; i++) s += `<path d="M${n(i * 5 * q)},${n(y + 6.2 * Math.max(q, 0.8) - Math.abs(i) * 0.15)} l1.2,1.8" stroke="${mix(rimC, INK, 0.45)}" stroke-width="0.8"/>`;
    for (const [x, yy] of rp4.slice(2)) s += `<path d="M0,0 L${n(x)},${n(yy)}" stroke="${INK}" stroke-width="${n(2.6 + w)}" stroke-linecap="round"/><path d="M0,0 L${n(x)},${n(yy)}" stroke="${rope}" stroke-width="2.2" stroke-linecap="round"/>`;
    s += `<circle cx="0" cy="0" r="3" fill="${rope}" stroke="${INK}" stroke-width="${w}"/><path d="M-3,-1 q3,-6 6,0" stroke="${INK}" stroke-width="${w}" fill="none"/>`;
    return s + `</g>`;
  },
  // Santo Nino with a red cape and a tiny plastic flower; origin bottom centre; 26 cm
  santo(k) {
    const w = lw(k), red = "#e04050", gold = "#ffc040", gown = M.cream;
    let s = `<path d="M-9,-3 Q-10,-14 -6,-22 L6,-22 Q10,-14 9,-3 Z" fill="${red}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
    s += `<path d="M-5.6,0 L-6.4,-16 Q0,-19 6.4,-16 L5.6,0 Z" fill="${gown}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/><path d="M2,-16.6 Q6,-16 6.4,-14 L5.6,0 L2.4,0 Z" fill="${mix(gown, M.bambooS, 0.35)}" opacity="0.9"/><path d="M-5.8,-9 Q0,-7.6 5.8,-9" stroke="${gold}" stroke-width="1.1" fill="none"/>`;
    s += `<path d="M-6.4,-16 Q-10,-14 -9,-9" stroke="${gown}" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M6.4,-16 Q10.4,-17 10.6,-22" stroke="${gown}" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="10.6" cy="-23" r="1.5" fill="${M.skin}" stroke="${INK}" stroke-width="${w * 0.6}"/>`;
    s += `<circle cx="0" cy="-21.4" r="4.6" fill="${M.skin}" stroke="${INK}" stroke-width="${w}"/><path d="M-4.4,-22.6 Q-3,-27 0,-26.6 Q3.4,-27 4.4,-22.6 Q2,-25 0,-24.4 Q-2.6,-25 -4.4,-22.6 Z" fill="${INK}"/><circle cx="-1.7" cy="-21.2" r="0.5" fill="${INK}"/><circle cx="1.7" cy="-21.2" r="0.5" fill="${INK}"/><path d="M-1,-19.6 q1,0.7 2,0" stroke="${INK}" stroke-width="0.4" fill="none"/>`;
    s += `<path d="M-3.8,-25.4 L-3.2,-29.4 L-1.6,-27.4 L0,-30.4 L1.6,-27.4 L3.2,-29.4 L3.8,-25.4 Z" fill="${gold}" stroke="${INK}" stroke-width="${w * 0.8}" stroke-linejoin="round"/>`;
    s += `<g transform="translate(-14,0)"><path d="M-2,0 L-1.6,-4.4 L1.6,-4.4 L2,0 Z" fill="${M.bambooS}" stroke="${INK}" stroke-width="${w * 0.7}"/><path d="M0,-4.4 L0,-11" stroke="${M.foliage}" stroke-width="0.9"/>${[0, 1, 2, 3, 4].map((i) => { const a = i / 5 * 6.283; return `<ellipse cx="${n(Math.cos(a) * 2.2)}" cy="${n(-12.2 + Math.sin(a) * 2.2)}" rx="1.5" ry="1.2" fill="#e05a7a" stroke="${INK}" stroke-width="0.35"/>`; }).join("")}<circle cx="0" cy="-12.2" r="1" fill="${gold}"/></g>`;
    return s;
  },
  // white bandage on a hand; wrist at the origin (bottom centre); 22 cm tall
  bandage(k) {
    const w = lw(k), wh = "#ffffff", sh = mix("#ffffff", M.sky1, 0.22);
    let s = `<path d="M-5.4,0 L-5.6,-6 Q-9.4,-8.6 -9.2,-12.6 Q-8.6,-14.6 -6.4,-13.4 Q-7.6,-18 -6.6,-21.4 Q-5,-23.4 -3.4,-21.6 Q-3,-24.6 -1,-24.4 Q0.6,-24.2 0.8,-22 Q2.2,-24.4 4.2,-23.4 Q6,-22 5.4,-19.4 Q7,-17 6.4,-12 Q6,-8 5.6,-6 L5.4,0 Z" fill="${wh}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
    s += `<path d="M2.8,-22 Q6.4,-20 6.2,-12 Q5.8,-7 5.6,-6 L5.4,0 L2.2,0 Q3,-10 2.8,-22 Z" fill="${sh}" opacity="0.9"/>`;
    for (const [y, a] of [[-4.2, -0.9], [-10.2, 0.8], [-16.4, -0.7]]) s += `<path d="M-6.4,${y + a * 3} Q0,${y - a * 2} 6.6,${y + a * 2.6}" stroke="${INK}" stroke-width="${w * 0.8}" fill="none" stroke-linecap="round"/><path d="M-6.2,${y + a * 3 + 1.6} Q0,${y - a * 2 + 1.6} 6.4,${y + a * 2.6 + 1.6}" stroke="${sh}" stroke-width="1.5" fill="none" stroke-linecap="round"/>`;
    s += `<path d="M5.4,-9 Q11,-9.4 14,-5.4 Q13.4,-4 12,-4.8 L11.4,-3.2 Q9.6,-5 7.6,-5.2 Z" fill="${wh}" stroke="${INK}" stroke-width="${w * 0.8}" stroke-linejoin="round"/><path d="M8.4,-8.4 Q11,-7.6 12.4,-5.4" stroke="${sh}" stroke-width="0.7" fill="none"/>`;
    s += `<path d="M-4.6,-12.8 Q-4,-15 -2,-15 Q0.2,-14.8 -0.2,-12.6 Q-0.4,-10.6 -2.6,-10.4 Q-4.8,-10.8 -4.6,-12.8 Z" fill="#c9785f" opacity="0.6"/>`;   // one soft blot
    return s;
  },
  // THE drop (tongue tip, shot 5, SET 6: one drawing): body #dfeeff at 0.85, shade crescent #9fb8e8, highlight #ffffff, 2 px rim #ffc9c9; origin centre; st.r = radius in cm
  drop(k, st = {}) {
    const r = st.r ?? 3.5, rim = 2 / Math.max(k, 0.01), body = "#dfeeff", crescent = "#9fb8e8";
    const d = `M0,${n(-r * 1.55)} C${n(r * 0.3)},${n(-r * 0.7)} ${n(r)},${n(-r * 0.25)} ${n(r)},${n(r * 0.35)} C${n(r)},${n(r * 0.95)} ${n(r * 0.5)},${n(r * 1.12)} 0,${n(r * 1.12)} C${n(-r * 0.5)},${n(r * 1.12)} ${n(-r)},${n(r * 0.95)} ${n(-r)},${n(r * 0.35)} C${n(-r)},${n(-r * 0.25)} ${n(-r * 0.3)},${n(-r * 0.7)} 0,${n(-r * 1.55)} Z`;
    let s = `<path d="${d}" fill="${body}" fill-opacity="0.85"/>`;
    s += `<path d="M${n(r * 0.55)},${n(-r * 0.1)} C${n(r * 0.9)},${n(r * 0.5)} ${n(r * 0.5)},${n(r * 1.0)} 0,${n(r * 1.08)} C${n(r * 0.7)},${n(r * 0.8)} ${n(r * 0.8)},${n(r * 0.3)} ${n(r * 0.55)},${n(-r * 0.1)} Z" fill="${crescent}"/>`;
    s += `<ellipse cx="${n(-r * 0.36)}" cy="${n(r * 0.05)}" rx="${n(r * 0.2)}" ry="${n(r * 0.36)}" fill="#ffffff" transform="rotate(14 ${n(-r * 0.36)} ${n(r * 0.05)})"/><circle cx="${n(r * 0.3)}" cy="${n(r * 0.62)}" r="${n(r * 0.1)}" fill="#ffffff"/>`;
    s += `<path d="${d}" fill="none" stroke="#ffc9c9" stroke-width="${n(rim)}" stroke-linejoin="round"/>`;
    return s;
  },
};
// place a prop: x, y screen px (origin of the prop), k px per cm
export function prop(kind, x, y, k, st = {}, t = 0) { return `<g transform="translate(${n(x)},${n(y)}) scale(${ns(k)})">${PROPS[kind](k, st, t)}</g>`; }
// a prop at a world point (scale from the projection: 1 m = p.s px)
const at = (c, kind, X, Y, Z, st = {}, t = 0, mul = 1) => { const p = P(c, X, Y, Z); return prop(kind, p.x, p.y, p.s / 100 * mul, st, t); };

// ================================================================ plants (shared: window view, exterior, porch)
// a leaf blade along a quadratic curve: base (cx,cy), angle a (rad), length len px, droop, half width wd px, jag = torn edge amount
function blade(cx, cy, a, len, droop, wd, fill, sw, seed = 1, jag = 0) {
  const c1 = { x: cx + Math.cos(a) * len * 0.5, y: cy + Math.sin(a) * len * 0.5 }, c2 = { x: cx + Math.cos(a) * len, y: cy + Math.sin(a) * len + droop * len };
  const L = [], R = [], N = 16;
  for (let i = 0; i <= N; i++) {
    const u = i / N, x = (1 - u) ** 2 * cx + 2 * (1 - u) * u * c1.x + u * u * c2.x, y = (1 - u) ** 2 * cy + 2 * (1 - u) * u * c1.y + u * u * c2.y;
    const dx = 2 * (1 - u) * (c1.x - cx) + 2 * u * (c2.x - c1.x), dy = 2 * (1 - u) * (c1.y - cy) + 2 * u * (c2.y - c1.y), d = Math.hypot(dx, dy) || 1;
    const w = wd * Math.sin(Math.PI * Math.min(1, u * 0.92 + 0.04)) * (1 - jag * (i % 2) * (0.5 + 0.5 * hash(seed * 9 + i)));
    L.push({ x: x - dy / d * w, y: y + dx / d * w }); R.push({ x: x + dy / d * w, y: y - dx / d * w });
  }
  return `<path d="${lineD(L.concat(R.reverse()), true)}" fill="${fill}" ${sk(sw)}/>`;
}
function palm(x, y, h, col, colS, sw, seed = 1, lean = 0.12) {
  const top = { x: x + lean * h, y: y - h }, tw = Math.max(2, h * 0.035);
  let s = `<path d="M${n(x - tw)},${n(y)} Q${n(x + lean * h * 0.2)},${n(y - h * 0.5)} ${n(top.x - tw * 0.55)},${n(top.y)} L${n(top.x + tw * 0.55)},${n(top.y)} Q${n(x + lean * h * 0.2 + tw)},${n(y - h * 0.5)} ${n(x + tw)},${n(y)} Z" fill="${colS}" ${sk(sw)}/>`;
  const fl = h * 0.3;
  for (let i = 0; i < 9; i++) { const a = -Math.PI + (i + 0.5) / 9 * Math.PI + jit(seed * 20 + i, 0.18); s += blade(top.x, top.y, a, fl * (0.8 + 0.4 * hash(seed * 30 + i)), 0.5, fl * 0.09, i % 3 ? col : colS, sw, seed * 5 + i, 0.7); }
  return s + `<circle cx="${n(top.x)}" cy="${n(top.y + 3)}" r="${n(tw * 1.3)}" fill="${colS}" ${sk(sw)}/>`;
}
function banana(x, y, h, col, colS, sw, seed = 1) {
  let s = `<path d="M${n(x - h * 0.05)},${n(y)} Q${n(x - h * 0.04)},${n(y - h * 0.5)} ${n(x - h * 0.03)},${n(y - h * 0.9)} L${n(x + h * 0.03)},${n(y - h * 0.9)} Q${n(x + h * 0.045)},${n(y - h * 0.5)} ${n(x + h * 0.05)},${n(y)} Z" fill="${colS}" ${sk(sw)}/>`;
  for (let i = 0; i < 6; i++) { const a = -Math.PI + (i + 0.5) / 6 * Math.PI + jit(seed * 7 + i, 0.2); s += blade(x, y - h * 0.9, a, h * (0.5 + 0.25 * hash(seed * 11 + i)), 0.4, h * 0.11, i % 2 ? col : mix(col, colS, 0.45), sw, seed * 3 + i, 0.35); }
  return s;
}
// a far-away flat tree line with seeded bumps (y base, amp px)
function treeLine(x0, x1, yb, amp, col, seed) { let d = `M${n(x0)},${n(yb + 80)} L${n(x0)},${n(yb)}`; for (let x = x0; x <= x1; x += 18) d += ` L${n(x)},${n(yb - amp * (0.3 + 0.7 * hash(seed + Math.floor(x / 18))) - amp * 0.35 * Math.sin(x / 90 + seed))}`; return `<path d="${d} L${n(x1)},${n(yb + 80)} Z" fill="${col}"/>`; }
// the night seen through a window opening wq (screen polygon)
function outsideView(wq, t, moon = 0) {
  const xs = wq.map((p) => p.x), ys = wq.map((p) => p.y), bx0 = Math.min(...xs), bx1 = Math.max(...xs), by0 = Math.min(...ys), by1 = Math.max(...ys), w = bx1 - bx0, h = by1 - by0;
  let s = skyRect(bx0 - 2, by0 - 2, w + 4, h + 4);
  if (MODE === "night") for (let i = 0; i < 9; i++) s += star4(bx0 + hash(i + 40) * w, by0 + hash(i + 60) * h * 0.55, 2 + 3 * hash(i + 80), "#fff6e0", 0.35 + 0.5 * hash(i + 70));
  // winMoon (MISSING 7): the moon disc crosses the window sky left -> right (0 = not drawn, > 0 = centre at that fraction of the window width + one radius each side), behind the tree line
  if (MODE === "night" && moon > 0.001) {
    const R = h * 0.2, u = clamp(moon), mx = lerp(bx0 - R * 1.3, bx1 + R * 1.3, u), my = by0 + h * (0.5 - 0.22 * Math.sin(Math.PI * u)), ms = mix(M.moon, M.sky3, 0.3);
    const ring = (r, seed) => blob(Array.from({ length: 18 }, (_, i) => { const a = i / 18 * Math.PI * 2, rr = r * (1 + jit(seed + i, 0.016)); return { x: mx + Math.cos(a) * rr, y: my + Math.sin(a) * rr }; }));
    s += `<path d="${ring(R * 1.7, 31)}" fill="${M.moon}" opacity="0.05"/><path d="${ring(R * 1.3, 32)}" fill="${M.moon}" opacity="0.08"/><path d="${ring(R, 33)}" fill="${M.moon}"/>`;
    s += `<path d="M${n(mx + R * 0.2)},${n(my - R * 0.97)} Q${n(mx + R * 1.3)},${n(my)} ${n(mx + R * 0.15)},${n(my + R * 0.98)} Q${n(mx + R * 0.8)},${n(my)} ${n(mx + R * 0.2)},${n(my - R * 0.97)} Z" fill="${ms}" opacity="0.7"/>`;
    for (const [ax, ay, r] of [[-0.32, -0.3, 0.17], [0.2, 0.34, 0.12], [-0.42, 0.36, 0.08]]) s += `<ellipse cx="${n(mx + ax * R)}" cy="${n(my + ay * R)}" rx="${n(r * R)}" ry="${n(r * R * 0.85)}" fill="${ms}" opacity="0.8"/>`;
  }
  s += treeLine(bx0 - 4, bx1 + 4, by1 - h * 0.26, h * 0.14, mix(M.foliage, M.sky3, 0.22), 5);
  s += palm(bx0 + w * 0.28, by1 + 4, h * 0.95, M.foliage, M.foliageS, 2, 3, 0.1);
  s += palm(bx0 + w * 0.78, by1 + 4, h * 0.62, M.foliage, M.foliageS, 2, 7, -0.12);
  return s;
}

// ================================================================ SET 1: the bedroom (see the header)
const slopeY = (X) => ROOM.ridge - Math.abs(X) * (ROOM.ridge - ROOM.eaves) / 2.2;
const rp = (sgn, u, Z) => [sgn * 2.2 * u, ROOM.ridge - 1.3 * u, Z];
// diagonal twill on a vertical side wall (plane X): bands of 6 cm, alternating bamboo / bambooS, second family fainter
function twillWall(c, X, zn, zb, h, seed) {
  const id = `tsc${UID++}`, q = [P(c, X, h, zn), P(c, X, h, zb), P(c, X, 0, zb), P(c, X, 0, zn)], pitch = 0.085;
  let s = `<clipPath id="${id}"><polygon points="${pts(q)}"/></clipPath><polygon points="${pts(q)}" fill="${mix(M.bamboo, M.bambooS, 0.18)}"/><g clip-path="url(#${id})">`;
  for (let m = 0, a = zn; a < zb + h; m++, a += pitch) if (m % 2) s += poly([P(c, X, 0, a), P(c, X, h, a - h), P(c, X, h, a + pitch - h), P(c, X, 0, a + pitch)], M.bambooS, `opacity="0.75"`);
  for (let m = 0, b = zn - h; b < zb; m++, b += pitch) if (m % 2) s += poly([P(c, X, 0, b), P(c, X, h, b + h), P(c, X, h, b + pitch + h), P(c, X, 0, b + pitch)], M.bambooS, `opacity="0.32"`);
  return s + `</g><path d="${lineD(q, true)}" fill="none" ${sk(3)}/>`;
}
// the roof underside: overlapping rows of nipa, leaf tips down. gp = the gap opening params
function thatch(c, o, zn, zb) {
  let s = "";
  const du = 0.12 / 2.555, N = Math.ceil(1 / du), pitch = 0.055, cnt = Math.max(2, Math.round((zb - zn) / pitch));
  const dip = (X, Y, Z) => { const d = Math.hypot(Z - GAP.Z, (X - GAP.X) * 1.2), f = clamp(1 - d / 0.42); return Y - 0.06 * o.dip * f * f * (3 - 2 * f); };
  const tn = [mix(mix(M.nipaS, M.nipa, 0.08), M.dark, 0.15), mix(mix(M.nipaS, M.nipa, 0.32), M.dark, 0.15), mix(mix(M.nipaS, M.nipa, 0.5), M.dark, 0.1)];   // 55 / 35 / 10 %, low contrast
  const P3 = (sgn, u, Z) => { const q = rp(sgn, u, Z); return P(c, q[0], dip(...q), q[2]); };
  for (const sgn of [-1, 1]) for (let j = N - 1; j >= 0; j--) {
    const u0 = j * du, seed = j * 97 + (sgn > 0 ? 500 : 0), d = ["", "", ""];
    for (let i = 0; i < cnt; i++) {
      const h = hash(seed + i * 3), tone = h < 0.55 ? 0 : h < 0.9 ? 1 : 2, Zc = lerp(zn, zb, (i + 0.5) / cnt) + jit(seed + i * 5 + 1, 0.012), w = 0.04 + 0.02 * hash(seed + i * 7 + 2), Lu = (0.25 + 0.1 * hash(seed + i * 11 + 3)) / 2.555, jt = jit(seed + i * 13 + 4, 0.015), u1 = Math.min(1, u0 + Lu);
      const pts5 = [P3(sgn, u0, Zc - w / 2), P3(sgn, u0, Zc + w / 2), P3(sgn, u0 + Lu * 0.62, Zc + w * 0.42 + jt * 0.5), P3(sgn, u1, Zc + jt), P3(sgn, u0 + Lu * 0.55, Zc - w * 0.46)];
      d[tone] += `M${pts5.map(pt).join(" L")} Z `;
    }
    const base = [P3(sgn, u0, zn), P3(sgn, u0, zb), P3(sgn, u0 + du * 1.6, zb), P3(sgn, u0 + du * 1.6, zn)];
    s += poly(base, tn[0]);
    d.forEach((dd, t) => { if (dd) s += `<path d="${dd}" fill="${tn[t]}" stroke="${mix(tn[0], INK, 0.55)}" stroke-width="1.5" stroke-opacity="0.32" stroke-linejoin="round"/>`; });
  }
  return s;
}
// the gap: sized by o.gap (see header). returns { svg, pts } ; pts = screen polygon
export function gapSize(g) { g = clamp(g); return g <= 0 ? { w: 0, h: 0 } : g <= 0.4 ? { w: lerp(0, 0.08, g / 0.4), h: lerp(0, 0.02, g / 0.4) } : { w: lerp(0.08, 0.4, (g - 0.4) / 0.6), h: lerp(0.02, 0.3, (g - 0.4) / 0.6) }; }
// a dried smear on one gap leaf (A, B = the two ring points, T = the leaf tip, screen px): a crust blob across the leaf that runs over the rim onto the thatch,
// a darker core, 3 hairline cracks and a thin drip streak. Colour #a3122e mixed toward nipaS. k 0..1 = size and strength.
function bloodSmear(A, B, T, k) {
  const BL = mix("#a3122e", M.nipaS, 0.35), BD = mix(BL, M.dark, 0.4), g = 0.55 + 0.45 * k;
  const lp = (u, v) => ({ x: lerp(lerp(A.x, B.x, u), T.x, v), y: lerp(lerp(A.y, B.y, u), T.y, v) });
  const outer = [[-0.15, -0.5], [0.3, -0.8], [0.8, -0.55], [1.12, -0.05], [1.0, 0.5], [0.72, 0.8], [0.42, 0.62], [0.12, 0.42], [-0.2, 0.0]];
  const inner = [[0.12, -0.3], [0.55, -0.4], [0.86, -0.1], [0.78, 0.3], [0.5, 0.42], [0.2, 0.18]];
  const shp = (pts, seed, sc) => blob(pts.map(([u, v], j) => lp(0.5 + (u - 0.5) * sc + jit(seed + j, 0.04), v * sc + jit(seed + j + 0.5, 0.04))));
  let s = `<path d="${shp(outer, 900, g)}" fill="${BL}" opacity="${n(0.5 + 0.5 * k)}"/><path d="${shp(inner, 920, g)}" fill="${BD}" opacity="${n(0.55 + 0.4 * k)}"/>`;
  for (let j = 0; j < 3; j++) { const a = lp(0.35 + 0.15 * j + jit(940 + j, 0.04), -0.1 * g), b = lp(0.38 + 0.15 * j + jit(950 + j, 0.05), 0.26 * g); s += `<path d="M${pt(a)} L${pt(b)}" stroke="${mix(BD, INK, 0.5)}" stroke-width="1.1" stroke-linecap="round" opacity="${n(0.7 * k)}"/>`; }
  const d0 = lp(0.5, -0.5 * g), d1 = lp(0.47 + jit(960, 0.04), -0.8 - 0.9 * g);
  return s + `<path d="M${pt(d0)} L${pt(d1)}" stroke="${BL}" stroke-width="${n(2.2 + 1.6 * k)}" stroke-linecap="round" opacity="${n(0.6 * k)}"/>`;
}
function gapShape(c, o, t) {
  const { w, h } = gapSize(o.gap); if (w < 0.004) return { svg: "", poly: null };
  const N = 14, ring = [], w3 = (a, b) => { const X = GAP.X + b * 0.861; return P(c, X, slopeY(X), GAP.Z + a); };
  for (let i = 0; i < N; i++) { const an = i / N * Math.PI * 2, r = 1 + jit(i + 400, 0.16); ring.push({ a: Math.cos(an) * w / 2 * r, b: Math.sin(an) * h / 2 * r }); }
  const tw = (k) => 0.012 * Math.sin(t * 7 + k * 2.3) * Math.min(1, w * 12);       // leaves twitching
  const poly3 = ring.map((r, i) => w3(r.a, r.b));
  let s = `<path d="${lineD(poly3, true)}" fill="${M.sky2}" ${sk(3)}/>`;
  const dipk = 0.06 * o.dip;
  for (let i = 0; i < N; i += 2) {
    const r = ring[i], q = ring[(i + 1) % N], tip = { a: lerp(r.a, 0, 0.5) + tw(i), b: lerp(r.b, 0, 0.5) + tw(i + 1) };
    const A = w3(r.a, r.b), B = w3(q.a, q.b), Tp = w3(tip.a, tip.b), dd = dipk * 100 * 0.01 * P(c, 0, 0, GAP.Z).s * 0.01;
    const T2 = { x: Tp.x, y: Tp.y + dipk * Tp.s };
    s += poly([A, B, T2], (i / 2) % 2 ? M.nipaS : M.nipa, sk(1.8));
    if (i === 10 && o.blood > 0.01) s += bloodSmear(A, B, T2, clamp(o.blood));   // MISSING 2: leaf at the gap's left edge (-X)
  }
  if (o.rim > 0.02) s += `<path d="${lineD(poly3.slice(2, 9))}" fill="none" stroke="${M.rim}" stroke-width="${n(3 + o.rim)}" stroke-linecap="round" opacity="${n(0.9 * o.rim)}"/>`;
  return { svg: s, poly: poly3 };
}

// the mosquito net as a tent: one ring (r 0.35) hung from the ridge at (X 0.1, Y 2.6), cloth in soft folds to the four bed corners, the front gathered and
// tied open at the right so the belly spot (X 0.2, Z 3.0) is clear. Returns { back, front } (front = the panels that face the camera).
export const TENT = { X: 0.1, Y: 2.6, Z: 3.0, r: 0.35, tie: { X: 1.05, Y: 1.0, Z: 2.36 } };
function netTent(c, t, o) {
  const N = 28, T = TENT, a = 1.12, bz = 0.6, bY = BED.matY + 0.012, open = clamp(o.opening), amp = 0.015 * o.sway * Math.sin(Math.PI * 2 * 0.3 * t);
  const smooth = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, mk = (A, B, u) => [lerp(A[0], B[0], u), lerp(A[1], B[1], u), lerp(A[2], B[2], u)];
  const ring = [], mid = [], bot = [], fr = [];
  for (let i = 0; i <= N; i++) {
    const ph = (i % N) / N * Math.PI * 2 - Math.PI / 2, cx = Math.cos(ph), sz = Math.sin(ph), tt = Math.min(a / Math.max(1e-3, Math.abs(cx)), bz / Math.max(1e-3, Math.abs(sz))) * 1.07;
    const g = open * smooth((-sz - 0.05) / 0.55), rg = [T.X + T.r * cx, T.Y, T.Z + T.r * sz], base = [T.X + tt * cx, bY, T.Z + tt * sz + 0.0];
    const bt = mk(base, [T.tie.X + 0.1 * (cx - 0.3), T.tie.Y - 0.35 * (1 - g) - 0.05 * Math.sin(i), T.tie.Z], g);
    const md = mk(rg, bt, 0.5); md[0] += (cx * 0.07 + amp) * (1 - g * 0.7); md[2] += sz * 0.07 * (1 - g);
    ring.push(rg); mid.push(md); bot.push(bt); fr.push(sz < -0.2);
  }
  const Pp = (q) => P(c, q[0], q[1], q[2]);
  const fillC = M.white, lite = "#ffffff", dark = mix(M.white, M.bambooS, 0.55);
  let Bk = "", Fr = "";
  for (let i = 0; i < N; i++) {
    const quads = [[ring[i], ring[i + 1], mid[i + 1], mid[i]], [mid[i], mid[i + 1], bot[i + 1], bot[i]]], front = ((fr[i] ? 1 : 0) + (fr[i + 1] ? 1 : 0)) >= 1, shade = i % 3 === 0 ? 0.07 : i % 3 === 1 ? 0.03 : 0;
    for (const q of quads) { const pp = q.map(Pp), e = `<polygon points="${pts(pp)}" fill="${fillC}" fill-opacity="${n(0.32 - shade)}"/><polygon points="${pts(pp)}" fill="url(#tsMesh)" opacity="0.55"/>`; if (front) Fr += e; else Bk += e; }
  }
  // fold lines (10): lighter and darker, from the ring to the hem
  const folds = [1, 3, 5, 7, 9, 11, 14, 17, 20, 23, 25].filter((_, k) => k < 10);
  for (const [k, i] of folds.entries()) { const col = k % 2 ? dark : lite, e = `<path d="M${pt(Pp(ring[i]))} L${pt(Pp(mid[i]))} L${pt(Pp(bot[i]))}" fill="none" stroke="${col}" stroke-width="${k % 2 ? 2.4 : 2.8}" opacity="${k % 2 ? 0.55 : 0.85}" stroke-linecap="round" stroke-linejoin="round"/>`; if (fr[i]) Fr += e; else Bk += e; }
  // the hem pooling on the mat, the top disc, the ring, the hang string to the ridge
  const hemB = `<path d="${lineD(bot.slice(0, 14).map(Pp))}" fill="none" stroke="${dark}" stroke-width="2" opacity="0.5"/>`, hemF = `<path d="${lineD(bot.slice(14).map(Pp))}" fill="none" stroke="${dark}" stroke-width="2" opacity="0.5"/>`;
  Bk += hemB; Fr += hemF;
  Bk += `<polygon points="${pts(ring.slice(0, N).map(Pp))}" fill="${fillC}" fill-opacity="0.32"/>`;
  const apex = [T.X, 3.38, T.Z];
  for (const k of [0, 9, 18]) Bk += `<path d="M${pt(Pp(ring[k]))} L${pt(Pp(apex))}" stroke="${dark}" stroke-width="1.6" opacity="0.8"/>`;
  Bk += `<path d="${lineD(ring.map(Pp), true)}" fill="none" stroke="${mix(M.bamboo, M.cream, 0.3)}" stroke-width="3.4"/><path d="${lineD(ring.map(Pp), true)}" fill="none" stroke="${INK}" stroke-width="1.2" opacity="0.6"/><circle cx="${n(Pp(apex).x)}" cy="${n(Pp(apex).y)}" r="${n(Math.max(4, 0.03 * Pp(apex).s))}" fill="none" ${sk(2.4)}/>`;
  // the gathered front: tie band and the bunch falling to the mat
  const tp = Pp([T.tie.X, T.tie.Y, T.tie.Z]), tw = 0.06 * tp.s;
  const bunch = [[T.tie.X - 0.07, T.tie.Y, T.tie.Z], [T.tie.X + 0.07, T.tie.Y, T.tie.Z], [T.tie.X + 0.22, bY, T.tie.Z - 0.06], [T.tie.X - 0.2, bY, T.tie.Z - 0.06]].map(Pp);
  Fr += `<polygon points="${pts(bunch)}" fill="${fillC}" fill-opacity="0.34"/>` + [0.2, 0.45, 0.7].map((u, k) => `<path d="M${pt(quadPt([bunch[0], bunch[1], bunch[2], bunch[3]], u, 0))} L${pt(quadPt([bunch[0], bunch[1], bunch[2], bunch[3]], u, 1))}" stroke="${k % 2 ? dark : lite}" stroke-width="1.8" opacity="0.5"/>`).join("");
  Fr += `<rect x="${n(tp.x - tw)}" y="${n(tp.y - 0.02 * tp.s)}" width="${n(2 * tw)}" height="${n(0.04 * tp.s)}" rx="3" fill="${mix(M.white, M.bambooS, 0.3)}" ${sk(2.4)}/><path d="M${n(tp.x)},${n(tp.y)} q${n(-0.03 * tp.s)},${n(0.1 * tp.s)} ${n(-0.012 * tp.s)},${n(0.2 * tp.s)}" stroke="${mix(M.white, M.bambooS, 0.3)}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  return { back: Bk, front: Fr };
}

export function room(c, t, st = {}) {
  const o = { gap: 0, dip: 0, dust: 0, sway: 1, salt: 0, garlic: 0, flame: 1, bend: 0, lamp: 1, cradle: 4, flash: 0, sun: 0, opening: 1, rim: Math.max(0, TH), base: true, blood: 0, winMoon: 0, flashFrom: null, ...st };
  const R = ROOM, zn = o.zn ?? Math.max(c.z + 0.35, -3), zb = R.back, sb = P(c, 0, 0, zb).s;
  const flick = 0.94 + 0.06 * hash(Math.floor(t * 12) + 11), lamp = clamp(o.lamp) * flick;
  // interior base is warm (walls #c87a40, shade #8a4a2a, floor #b0683a) in calm + threat; violet/teal only enters through the window and the gap
  const wb = MODE !== "night" || TH < 0 ? 0 : TH <= 0.8 ? 1 : 1 - 0.5 * clamp((TH - 0.8) / 0.2), sv = { b: M.bamboo, s: M.bambooS };
  M.bamboo = mix(sv.b, "#c87a40", wb); M.bambooS = mix(sv.s, "#8a4a2a", wb); const ifloor = mix(sv.b, "#b0683a", wb);
  const poolBlend = MODE !== "night" || TH <= 0 ? 0.55 : TH <= 0.8 ? lerp(0.55, 0.3, TH / 0.8) : lerp(0.3, 0.18, (TH - 0.8) / 0.2);
  let B = o.base === false ? "" : `<rect width="${W}" height="${H}" fill="${M.dark}"/>`, F = "", L = "";
  // ---- back wall (gable): woven sawali in a pattern tile (12 cm tile, diagonal twill)
  const bw = [P(c, -2.2, 0, zb), P(c, 2.2, 0, zb), P(c, 2.2, 2.1, zb), P(c, 0, 3.4, zb), P(c, -2.2, 2.1, zb)], T = 0.12 * sb, pid = `tsp${UID++}`;
  B += `<pattern id="${pid}" x="${n(bw[0].x)}" y="${n(bw[0].y)}" width="${n(T)}" height="${n(T)}" patternUnits="userSpaceOnUse"><rect width="${n(T)}" height="${n(T)}" fill="${mix(M.bamboo, M.bambooS, 0.12)}"/>
    <polygon points="${n(T / 2)},0 ${n(T)},0 0,${n(T)} ${n(-T / 2)},${n(T)}" fill="${M.bambooS}" opacity="0.75"/><polygon points="${n(1.5 * T)},0 ${n(2 * T)},0 ${n(T)},${n(T)} ${n(T / 2)},${n(T)}" fill="${M.bambooS}" opacity="0.75"/>
    <path d="M0,0 L${n(T)},${n(T)} M${n(T / 2)},0 L${n(T * 1.5)},${n(T)} M${n(-T / 2)},0 L${n(T / 2)},${n(T)}" stroke="${M.bambooS}" stroke-width="1.2" opacity="0.3"/></pattern>`;
  B += `<polygon points="${pts(bw)}" fill="url(#${pid})"/>` + poly([P(c, -2.2, 2.1, zb), P(c, 0, 3.4, zb), P(c, 2.2, 2.1, zb), P(c, 2.2, 1.85, zb), P(c, -2.2, 1.85, zb)], M.dark, `opacity="0.28"`) + `<polygon points="${pts(bw)}" fill="none" ${sk(3)}/>`;
  // ---- floor: split-bamboo slats front to back, 9 cm wide, 1.5 cm dark gaps, seeded width variation
  B += poly([P(c, R.x0, 0, zn), P(c, R.x1, 0, zn), P(c, R.x1, 0, zb), P(c, R.x0, 0, zb)], M.bambooS);
  for (let x = R.x0, i = 0; x < R.x1 - 0.03; i++) {
    const w = 0.09 * (1 + jit(i + 300, 0.14)), a = x + 0.0075, b = Math.min(R.x1, x + w) - 0.0075;
    B += poly([P(c, a, 0, zn), P(c, b, 0, zn), P(c, b, 0, zb), P(c, a, 0, zb)], mix(ifloor, M.bambooS, 0.2 + 0.28 * hash(i + 310))); x += w + 0.015;
  }
  // ---- side walls and roof underside
  B += twillWall(c, R.x0, zn, zb, 2.1, 1) + twillWall(c, R.x1, zn, zb, 2.1, 2);
  B += thatch(c, o, zn, zb);
  for (const xr of [-1.8, -1.3, -0.9, 0, 0.9, 1.8]) B += tube(c, [xr, slopeY(xr) - 0.045, zn], [xr, slopeY(xr) - 0.045, zb], 0.04, { seed: xr * 3 + 20 });
  const gp = gapShape(c, o, t); B += gp.svg;
  for (const Z of [1.6, 3.1, 4.55]) B += tube(c, [R.x0, 2.1, Z], [R.x1, 2.1, Z], 0.04, { seed: Z * 5 });
  // ---- window (back wall right): the night outside, frame, propped shutter stick, sill, salt line + bowl, garlic braid on a nail
  { const Wn = WINDOW, wq = [P(c, Wn.x0, Wn.y1, zb), P(c, Wn.x1, Wn.y1, zb), P(c, Wn.x1, Wn.y0, zb), P(c, Wn.x0, Wn.y0, zb)], id = `tsw${UID++}`;
    B += `<clipPath id="${id}"><polygon points="${pts(wq)}"/></clipPath><g clip-path="url(#${id})">${outsideView(wq, t, o.winMoon)}`;
    { const a = P(c, 1.75, 0.78, 4.55), b = P(c, 1.75, 1.78, 5.3); B += `<path d="M${pt(a)} L${pt(b)}" stroke="${INK}" stroke-width="${n(0.05 * a.s + 3)}" stroke-linecap="round"/><path d="M${pt(a)} L${pt(b)}" stroke="${M.bamboo}" stroke-width="${n(0.05 * a.s)}" stroke-linecap="round"/>`; }
    B += `</g>`;
    for (const [x0, x1, y0, y1, sd] of [[Wn.x0 - 0.06, Wn.x0, Wn.y0 - 0.04, Wn.y1 + 0.06, 1], [Wn.x1, Wn.x1 + 0.06, Wn.y0 - 0.04, Wn.y1 + 0.06, 2], [Wn.x0, Wn.x1, Wn.y1, Wn.y1 + 0.06, 3]]) B += shape(c, [[x0, y1, zb - 0.02], [x1, y1, zb - 0.02], [x1, y0, zb - 0.02], [x0, y0, zb - 0.02]], M.bamboo, sd + 600, 0.004, 3, 0.4);
    if (o.rim > 0.02) B += `<path d="M${pt(wq[3])} L${pt(wq[0])} L${pt(wq[1])} L${pt(wq[2])}" fill="none" stroke="${M.rim}" stroke-width="${n(3 + o.rim)}" opacity="${n(0.85 * o.rim)}" stroke-linejoin="round"/>`;
    B += box(c, SILL.X0 - 0.05, SILL.X1 + 0.05, 0.73, 0.78, 4.33, 4.6, { front: M.bamboo, top: mix(M.bamboo, M.cream, 0.15) }, 7);
    B += saltLine(c, SILL.salt.from, SILL.salt.to, SILL.Y + 0.004, SILL.Z, o.salt, 9);
    if (o.sillBowl !== false) B += at(c, "bowl", SILL.bowl.X, SILL.bowl.Y, SILL.bowl.Z, {}, t);   // SOL R1 FIX 6: sillBowl false = no second bowl on the sill (default true = as before)
    if (o.garlic > 0.01) { const g = clamp(o.garlic), lift = (1 - g) * 0.3, nl = P(c, SILL.nail.X, SILL.nail.Y + lift, SILL.nail.Z); B += `<g opacity="${n(clamp(g * 3))}">${prop("garlic", nl.x, nl.y, nl.s / 100, { sway: 2 * Math.sin(t * 1.3) * (1 - g * 0.5) }, t)}</g>`; }
  }
  // ---- Santo Nino on a corner shelf; the lamp stand with the gasera
  B += shape(c, [[-2.2, 1.84, 4.12], [-1.72, 1.84, 4.6], [-1.72, 1.8, 4.6], [-2.2, 1.8, 4.12]], M.bamboo, 41, 0.004, 3, 0.4) + poly([P(c, -2.2, 1.8, 4.12), P(c, -1.72, 1.8, 4.6), P(c, -2.2, 1.8, 4.6)], M.bambooS, sk(2));
  B += at(c, "santo", SANTO.X, SANTO.Y + 0.04, SANTO.Z, {}, t);
  { const S = LAMP.shelf;   // wall shelf on the back wall: a plank on two bamboo brackets, the gasera on it (no legs)
    for (const X of S.brackets) B += tube(c, [X, 0.8, S.z1 - 0.01], [X, 1.07, S.z0 + 0.03], 0.025, { seed: X * 9, nodes: 0 }) + tube(c, [X, 1.0, S.z1 - 0.01], [X, 1.07, S.z0 + 0.05], 0.015, { seed: X * 5, nodes: 0 });
    B += box(c, S.x0, S.x1, 1.07, 1.1, S.z0, S.z1, { front: M.bamboo, top: mix(M.bamboo, M.cream, 0.12) }, 9);
    B += at(c, "lamp", LAMP.X, LAMP.Y, LAMP.Z, { flame: o.flame * (0.97 + 0.03 * hash(Math.floor(t * 9))), bend: o.bend }, t, LAMP.h / 0.27); }
  // ---- the empty cradle on the X -1.3 rafter (swing in degrees)
  { const hk = CRADLE.hook; B += at(c, "cradle", hk.X, hk.Y, hk.Z, { swing: o.cradle * Math.sin(Math.PI * 2 * 0.35 * t), len: CRADLE.len * 100, w: CRADLE.w * 100 }, t); }
  // ---- the net tent: back + side panels now, the front panels after the people
  const tent = netTent(c, t, o); B += tent.back;
  // ---- the bed (papag), mat (banig), pillows
  { const b = BED, dark = M.dark;
    B += poly([P(c, b.x0, 0.4, b.z0), P(c, b.x1, 0.4, b.z0), P(c, b.x1, 0.06, b.z0), P(c, b.x0, 0.06, b.z0)], dark);
    for (const [X, Z] of [[b.x0 + 0.05, b.z0 + 0.05], [b.x1 - 0.05, b.z0 + 0.05], [b.x0 + 0.05, b.z1 - 0.05], [b.x1 - 0.05, b.z1 - 0.05]]) B += tube(c, [X, 0, Z], [X, b.y, Z], 0.04, { seed: X * 7 + Z });
    B += tube(c, [b.x0, 0.08, b.z0 + 0.03], [b.x1, 0.08, b.z0 + 0.03], 0.03, { seed: 31 }) + box(c, b.x0 - 0.02, b.x1 + 0.02, 0.38, b.y, b.z0 - 0.02, b.z1, { front: M.bamboo, top: M.bamboo }, 13);
    const sc = ["#e04050", "#ffc040", "#3aa070"], nb = 24;
    for (let i = 0; i < nb; i++) { const z0 = lerp(b.z0, b.z1, i / nb), z1 = lerp(b.z0, b.z1, (i + 1) / nb); B += poly([P(c, b.x0 + 0.02, b.matY, z0), P(c, b.x1 - 0.02, b.matY, z0), P(c, b.x1 - 0.02, b.matY, z1), P(c, b.x0 + 0.02, b.matY, z1)], mix(sc[i % 3], M.bambooS, 0.12 + 0.12 * hash(i + 120))); }
    B += `<path d="${lineD([P(c, b.x0 + 0.02, b.matY, b.z0), P(c, b.x1 - 0.02, b.matY, b.z0), P(c, b.x1 - 0.02, b.matY, b.z1), P(c, b.x0 + 0.02, b.matY, b.z1)], true)}" fill="none" ${sk(3)}/>`;
    for (const Z of [2.75, 3.25]) { const mk = (Y, rx, rz, k) => Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2, r = 1 + jit(i + k, 0.05); return P(c, -0.78 + Math.cos(a) * rx * r, Y, Z + Math.sin(a) * rz * r); });
      const lo = mk(b.matY + 0.01, 0.26, 0.23, Z * 9), hi = mk(b.matY + 0.15, 0.22, 0.19, Z * 7), shd = mix("#ffffff", M.bambooS, 0.07);
      for (let i = 0; i < 12; i++) B += poly([hi[i], hi[(i + 1) % 12], lo[(i + 1) % 12], lo[i]], i > 3 && i < 9 ? mix(shd, M.bambooS, 0.15) : shd);
      B += `<path d="${blob(hi)}" fill="#ffffff" ${sk(3)}/><path d="${lineD(lo.slice(6).concat([lo[0]]))}" fill="none" ${sk(2.4)}/>`; } }
  // ---- trunk with the stack of tiny folded baby clothes; the stool for Ben
  { const k = TRUNK; B += box(c, k.x0, k.x1, 0, k.y1, k.z0, k.z1, { front: mix(M.bamboo, M.bambooS, 0.35), top: M.bamboo, side: M.bambooS }, 17);
    for (const X of [k.x0 + 0.08, k.x1 - 0.08]) B += poly([P(c, X - 0.02, k.y1, k.z0), P(c, X + 0.02, k.y1, k.z0), P(c, X + 0.02, 0, k.z0), P(c, X - 0.02, 0, k.z0)], M.bambooS, sk(1.5));
    ["#fff4f0", "#f7c4d4", "#a8c8f0", "#ffe8a0"].forEach((col, i) => { B += box(c, k.x0 + 0.2 + 0.01 * i, k.x0 + 0.38 + 0.01 * i, k.y1 + i * 0.035, k.y1 + (i + 1) * 0.035, k.z0 + 0.3, k.z0 + 0.45, { front: col, top: mix(col, "#ffffff", 0.3) }, 50 + i, 1.8); }); }
  { const S = STOOL; for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) B += tube(c, [S.X + dx * 0.13, 0, S.Z + dz * 0.13], [S.X + dx * 0.13, S.Y, S.Z + dz * 0.13], 0.02, { seed: dx * 3 + dz, nodes: 0 });
    B += box(c, S.X - 0.17, S.X + 0.17, S.Y, S.Y + 0.04, S.Z - 0.17, S.Z + 0.17, { front: M.bamboo, top: mix(M.bamboo, M.cream, 0.12) }, 19); }
  // ================= FRONT (after the people): blanket, fan, net top + front panel (tied back), falling dust
  { const b = BLANKET, y = b.y, z0 = BED.z0, z1 = BED.z1, q = [P(c, b.x0, y, z1), P(c, b.x1, y, z1), P(c, b.x1, y, z0), P(c, b.x0, y, z0)], pc = ["#e05a7a", "#ffb040", "#3aa0a0", "#8a5ac8", "#f07a3a"].map((x) => mix(x, M.bambooS, 0.08));
    F += poly([P(c, b.x0, y, z0), P(c, b.x1, y, z0), P(c, b.x1, y - 0.08, z0), P(c, b.x0, y - 0.08, z0)], pc[0]);
    const dq = [P(c, b.x0, y, z0), P(c, b.x1, y, z0), P(c, b.x1, y - 0.08, z0), P(c, b.x0, y - 0.08, z0)];
    F += poly(sub(dq, 0.4, 0.7, 0, 1), pc[2]) + poly(sub(dq, 0.7, 1, 0, 1), pc[4]);
    for (const [u0, u1, v0, v1, i] of [[0, 0.4, 0, 1, 0], [0.4, 1, 0, 0.5, 1], [0.4, 0.7, 0.5, 1, 2], [0.7, 1, 0.5, 0.75, 3], [0.7, 1, 0.75, 1, 4]]) F += poly(sub(q, u0, u1, v0, v1), pc[i]);
    for (const [a, bb] of [[[0.4, 0], [0.4, 1]], [[0.4, 0.5], [1, 0.5]], [[0.7, 0.5], [0.7, 1]], [[0.7, 0.75], [1, 0.75]]]) F += `<path d="M${pt(quadPt(q, a[0], a[1]))} L${pt(quadPt(q, bb[0], bb[1]))}" stroke="${M.cream}" stroke-width="1.6" stroke-dasharray="5 4" fill="none" opacity="0.85"/>`;
    F += `<path d="${lineD([q[0], q[1], q[2], q[3]], true)}" fill="none" ${sk(3)}/><path d="${lineD([dq[0], dq[3], dq[2]])} M${pt(dq[1])} L${pt(dq[2])}" fill="none" ${sk(2.4)}/>`;
    const fp = P(c, FAN.X, FAN.Y, FAN.Z), fk = fp.s / 100, fan = Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2; return P(c, FAN.X + Math.cos(a) * 0.12, FAN.Y, FAN.Z + Math.sin(a) * 0.1); });
    F += `<path d="M${pt(P(c, FAN.X, FAN.Y, FAN.Z - 0.08))} L${pt(P(c, FAN.X, FAN.Y, FAN.Z - 0.22))}" stroke="${INK}" stroke-width="${n(0.035 * fp.s + 3)}" stroke-linecap="round"/><path d="M${pt(P(c, FAN.X, FAN.Y, FAN.Z - 0.08))} L${pt(P(c, FAN.X, FAN.Y, FAN.Z - 0.22))}" stroke="${M.bambooS}" stroke-width="${n(0.035 * fp.s)}" stroke-linecap="round"/>`;
    F += `<path d="${lineD(fan, true)}" fill="${mix(M.bamboo, M.cream, 0.6)}" ${sk(3)}/>` + [0, 1, 2, 3, 4, 5].map((i) => `<path d="M${pt(P(c, FAN.X - 0.11 + i * 0.044, FAN.Y, FAN.Z - 0.07))} L${pt(P(c, FAN.X - 0.11 + i * 0.044, FAN.Y, FAN.Z + 0.07))}" stroke="${M.bambooS}" stroke-width="1.2" opacity="0.6"/>`).join("") + `<path d="${lineD(fan.slice(8, 15))}" fill="none" stroke="${M.bambooS}" stroke-width="2.4" opacity="0.7"/>`; }
  F += tent.front;
  // dust: dry leaf bits falling from the gap (12 seeded flakes)
  for (let i = 0; i < 12; i++) {
    if (i >= Math.round(12 * clamp(o.dust)) || gapSize(o.gap).w < 0.004) continue;
    const ph = (t * 0.45 + hash(i + 500)) % 1, X = GAP.X + jit(i + 510, 0.18) + Math.sin(t * 2 + i) * 0.04 + ph * jit(i + 520, 0.25), Y = GAP.surfaceY - 0.05 - ph * 2.1, Z = GAP.Z + jit(i + 530, 0.15), p = P(c, X, Y, Z), r = (0.012 + 0.012 * hash(i + 540)) * p.s, a = (t * 90 + i * 40) % 360;
    F += `<path d="M0,${n(-r * 1.4)} L${n(r * 0.6)},0 L0,${n(r * 1.4)} L${n(-r * 0.6)},0 Z" fill="${i % 2 ? M.nipa : M.nipaS}" stroke="${INK}" stroke-width="1.2" opacity="${n(0.95 - ph * 0.5)}" transform="translate(${n(p.x)},${n(p.y)}) rotate(${n(a)})"/>`;
  }
  // ================= LIGHT (screen blend): the lamp pool ~250 px, flat core, floor ellipse 2:1, motes, salt sparkles, flash, sun, cold glow
  const fl0 = P(c, LAMP.X, LAMP.flameY, LAMP.Z), flr = P(c, LAMP.X + 0.4, 0, LAMP.Z - 0.4), scr = `style="mix-blend-mode:screen"`;
  const rad = 250 * (0.75 + 0.25 * lamp), fh = P(c, LAMP.X, LAMP.Y + 0.17, LAMP.Z);
  L += `<circle cx="${n(fl0.x)}" cy="${n(fl0.y)}" r="${n(rad)}" fill="url(#tsPool)" opacity="${n(poolBlend * lamp * 1.15)}" ${scr}/><ellipse cx="${n(flr.x)}" cy="${n(flr.y)}" rx="${n(rad)}" ry="${n(rad / 2)}" fill="url(#tsPool)" opacity="${n(poolBlend * lamp)}" ${scr}/><circle cx="${n(fl0.x)}" cy="${n(fl0.y)}" r="${n(0.55 * fh.s)}" fill="url(#tsGlow)" opacity="${n(lamp * clamp(o.flame * 1.5))}" ${scr}/><circle cx="${n(fl0.x)}" cy="${n(fl0.y)}" r="${n(0.3 * fh.s)}" fill="url(#tsGlow)" opacity="${n(0.8 * lamp * clamp(o.flame * 1.5))}" ${scr}/>`;
  for (let i = 0; i < 20; i++) { const a = hash(i + 870) * 6.28 + t * (0.1 + 0.15 * hash(i + 880)), rr = 0.15 + 0.8 * hash(i + 890), p = P(c, LAMP.X + Math.cos(a) * rr * 1.4 + Math.sin(t * 0.5 + i) * 0.04, LAMP.Y + 0.3 + Math.sin(a * 1.3 + i) * rr * 0.7 - ((t * 0.03 * (0.5 + hash(i))) % 0.3), LAMP.Z - 0.2 - 0.9 * hash(i + 900)); L += `<circle cx="${n(p.x)}" cy="${n(p.y)}" r="${n(Math.max(1.1, (0.004 + 0.006 * hash(i + 910)) * p.s))}" fill="${M.room}" opacity="${n(lamp * (0.25 + 0.5 * hash(i + 920)) * (0.6 + 0.4 * Math.sin(t * 2 + i)))}" ${scr}/>`; }
  { const from = SILL.salt.from, to = SILL.salt.to, N = 36; for (let i = 0; i <= N * o.salt; i += 2) { const X = lerp(from, to, i / N) + jit(i + 600, 0.006), p = P(c, X, SILL.Y + 0.01, SILL.Z), tw = 0.5 + 0.5 * Math.sin(t * 5 + i * 1.7); L += star4(p.x, p.y - 2, 2.5 + 4 * hash(i + 610) * tw, "#fff3d0", lamp * (0.35 + 0.65 * tw) * (i % 4 ? 0.6 : 1), 0).replace("<path ", `<path ${scr} `); } }
  if (o.flash > 0.01) {
    const S = o.flashFrom ?? [-1.2, 1.0, 2.9], G = [GAP.X, GAP.Y, GAP.Z], band = [];   // flashFrom [X, Y, Z] (MISSING 8): where the band starts (default: the stool side)
    for (let u = 0; u <= 1.001; u += 0.1) { const wd = 0.1 + 0.32 * Math.sin(Math.PI * Math.min(1, u * 1.1)); band.push([lerp(S[0], G[0], u), lerp(S[1], G[1], u) + wd, lerp(S[2], G[2], u) - wd * 0.4]); }
    const lo = []; for (let u = 1; u >= -0.001; u -= 0.1) { const wd = 0.1 + 0.32 * Math.sin(Math.PI * Math.min(1, Math.max(0, u) * 1.1)); lo.push([lerp(S[0], G[0], u), lerp(S[1], G[1], u) - wd, lerp(S[2], G[2], u) + wd * 0.4]); }
    L += `<polygon points="${pts(band.concat(lo).map((p) => P(c, p[0], p[1], p[2])))}" fill="#ffffff" opacity="${n(0.22 * o.flash)}" ${scr}/>`;
    for (let i = 0; i < 46; i++) { const u = hash(i + 700) ** 1.2, sp = 0.35 * Math.sin(Math.PI * Math.min(1, u * 1.1)) + 0.04, p = P(c, lerp(S[0], G[0], u) + jit(i + 710, sp), lerp(S[1], G[1], u) + jit(i + 720, sp), lerp(S[2], G[2], u) + jit(i + 730, sp * 0.4)); L += star4(p.x, p.y, 4 + 11 * hash(i + 740), "#ffffff", o.flash * (0.6 + 0.4 * hash(i + 750)), jit(i + 760, 30)).replace("<path ", `<path ${scr} `); }
  }
  if (o.sun > 0.01) {
    const Wn = WINDOW, hit = (X, Y) => [X - Y * 0.45, 0, zb - Y * 1.7], A = [Wn.x0, Wn.y1], Bq = [Wn.x1, Wn.y1], C = [Wn.x1, Wn.y0], D = [Wn.x0, Wn.y0], ha = hit(...A), hb = hit(...Bq), hc = hit(...C), hd = hit(...D), g3 = (p, Y) => P(c, p[0], Y, p[1]);
    const wp = (X, Y) => P(c, X, Y, zb);
    L += poly([wp(...A), wp(...Bq), P(c, ...hb), P(c, ...ha)], "#ffd060", `opacity="${n(0.2 * o.sun)}" ${scr}`) + poly([wp(...D), wp(...C), P(c, ...hc), P(c, ...hd)], "#ffd060", `opacity="${n(0.12 * o.sun)}" ${scr}`) + poly([P(c, ...ha), P(c, ...hb), P(c, ...hc), P(c, ...hd)], "#ffd060", `opacity="${n(0.4 * o.sun)}" ${scr}`);
    for (let i = 0; i < 18; i++) { const u = hash(i + 800), v = hash(i + 810), p = P(c, lerp(hd[0], hb[0], u) + lerp(0, 0, v), lerp(0.1, 1.2, v), lerp(hd[2], zb - 0.1, u * 0.6 + v * 0.3) + 0 * u); L += `<circle cx="${n(p.x + Math.sin(t + i) * 4)}" cy="${n(p.y - ((t * 8 * (0.5 + hash(i))) % 40))}" r="${n(1.4 + 2 * hash(i + 820))}" fill="#fff0b0" opacity="${n(o.sun * 0.5)}" ${scr}/>`; }
  }
  if (o.rim > 0.02 && gp.poly) { const g = P(c, GAP.X, GAP.surfaceY, GAP.Z); L += `<circle cx="${n(g.x)}" cy="${n(g.y)}" r="${n(160 + 120 * clamp(o.gap))}" fill="url(#tsCold)" opacity="${n(0.45 * o.rim)}" ${scr}/>`; }
  M.bamboo = sv.b; M.bambooS = sv.s;
  return { back: B, light: L, front: F, flame: { x: fl0.x, y: fl0.y, s: fl0.s } };
}

// ================================================================ SET 2: the cutaway section (frame 0)
// the OUTER thatch line (SET 2 + SET 3): straight 30.6 deg slopes, and a ROUND crown: an arc (R about 2.26 m) tangent to both slopes at X = +-1.15 m,
// its top 0.37 m under the old apex (0.18 m of thatch left over the ridge pole). Underside, rafters unchanged.
const CROWN = (() => { const slope = 1.3 / 2.2, th = Math.atan(slope), R = 1.15 / Math.sin(th), yt = ROOM.ridge + 0.55 - 1.15 * slope; return { R, Xt: 1.15, yc: yt - R * Math.cos(th), slope }; })();
export const crownY = (X, dy = 0) => { const a = Math.abs(X); return dy + (a >= CROWN.Xt ? ROOM.ridge + 0.55 - a * CROWN.slope : CROWN.yc + Math.sqrt(CROWN.R * CROWN.R - a * a)); };
const crownSlope = (X) => { const a = Math.abs(X); return a >= CROWN.Xt ? CROWN.slope : a / Math.sqrt(CROWN.R * CROWN.R - a * a); };   // |dY/dX| of the outer line
// the roof in section at plane Z: thatch in 4 scalloped layers (thinner under the crown), a clean ink line on the underside. dy lifts the roof (exterior: floor height)
function roofSection(c, Z, dy = 0, xmax = 2.7, sw = 3) {
  const slope = CROWN.slope, Yu = (X) => ROOM.ridge + dy - Math.abs(X) * slope, Yo = (X) => crownY(X, dy), bands = 4, thick = (X) => Yo(X) - Yu(X);
  const xs = [-xmax]; for (let X = -CROWN.Xt; X <= CROWN.Xt + 1e-6; X += CROWN.Xt / 10) xs.push(X); xs.push(xmax);
  const bnd = (b) => xs.map((X) => P(c, X, Yu(X) + b / bands * thick(X), Z));
  const tone = [M.nipa, M.nipaS, mix(M.nipa, "#ffffff", 0.15)];
  let s = "";
  for (let b = 0; b < bands; b++) { const lo = bnd(b), hi = bnd(b + 1); s += `<path d="${lineD(lo.concat(hi.slice().reverse()), true)}" fill="${b % 2 ? M.nipaS : M.nipa}"/>`; }
  // rows of long thin blades hanging down the local slope, upper rows over lower rows, ragged tips (55 / 35 / 10 % nipa / nipaS / highlight)
  const d = ["", "", ""], step = 0.052, len0 = 0.42;
  for (let b = 0; b <= bands; b++) for (const sg of [-1, 1]) {
    for (let a = 0.0, i = 0; a < xmax / 0.86 + 0.2; a += step, i++) {
      const X0 = sg * a * 0.86, seed = b * 311 + (sg > 0 ? 7000 : 0) + i, h = hash(seed), tn = h < 0.55 ? 0 : h < 0.9 ? 1 : 2, w = 0.018 + 0.01 * hash(seed + 1), L = len0 * (0.8 + 0.5 * hash(seed + 2)), top = b === bands;
      const sl = crownSlope(X0), cx_ = 1 / Math.hypot(1, sl), sn_ = sl * cx_, inCrown = Math.abs(X0) < CROWN.Xt;
      const base = [X0, Yu(X0) + b / bands * thick(X0)], dir = top ? [sg * cx_ * 0.9, -sn_ * 0.9 + (inCrown ? 0.16 : 0.35)] : [sg * cx_, -sn_], nx = [-dir[1], dir[0]];
      const at = (u, v) => P(c, base[0] + dir[0] * u + nx[0] * v, base[1] + dir[1] * u + nx[1] * v, Z);
      d[tn] += `M${[at(0, -w), at(0, w), at(L * 0.6, w * 0.45 + jit(seed + 3, 0.012)), at(L, jit(seed + 4, 0.015)), at(L * 0.55, -w * 0.5)].map(pt).join(" L")} Z `;
    }
  }
  d.forEach((dd, t) => { s += `<path d="${dd}" fill="${tone[t]}" stroke="${mix(M.nipaS, INK, 0.5)}" stroke-width="1.5" stroke-opacity="0.45" stroke-linejoin="round"/>`; });
  const lo = bnd(0);
  s += `<path d="${lineD(lo)}" fill="none" ${sk(sw)}/>`;
  // the crown: 8 % lighter patch, the 3 px cold rim on its top, 4 crossed bamboo pegs (0.3 m) and 2 lashings (Sol's painting)
  const cr = []; for (let X = -CROWN.Xt; X <= CROWN.Xt + 1e-6; X += CROWN.Xt / 10) cr.push([X, Yo(X)]);
  const lens = (X) => 0.2 * (1 - (X / CROWN.Xt) ** 2);   // the pale patch is a lens, 0.2 m deep in the middle and 0 at the tangent points
  s += `<path d="${lineD(cr.map(([X, Y]) => P(c, X, Y - 0.02, Z)).concat(cr.slice().reverse().map(([X, Y]) => P(c, X, Y - 0.02 - lens(X), Z))), true)}" fill="#ffffff" opacity="0.1"/>`;
  s += `<path d="${lineD(cr.map(([X, Y]) => P(c, X, Y + 0.01, Z)))}" fill="none" stroke="${M.rim}" stroke-width="3" stroke-linecap="round" opacity="0.85"/>`;
  for (const X of [-0.9, -0.3, 0.3, 0.9]) {
    const dY = -Math.sign(X) * crownSlope(X), tl = Math.hypot(1, dY), t = [1 / tl, dY / tl], nn = [-t[1], t[0]], C = [X, Yo(X)], ang = 22 * Math.PI / 180;
    for (const sg of [-1, 1]) {   // two sticks crossing 0.15 m above the thatch: each starts 0.06 m to one side and leans over to the other
      const dd = [nn[0] * Math.cos(ang) - sg * t[0] * Math.sin(ang), nn[1] * Math.cos(ang) - sg * t[1] * Math.sin(ang)], b0 = [C[0] + sg * t[0] * 0.06 - nn[0] * 0.03, C[1] + sg * t[1] * 0.06 - nn[1] * 0.03];
      s += tube(c, [b0[0], b0[1], Z - 0.05], [b0[0] + dd[0] * 0.3, b0[1] + dd[1] * 0.3, Z - 0.05], 0.014, { nodes: 0, fill: M.bamboo, shade: M.bambooS });
    }
    if (Math.abs(X) < 0.5) { const m = P(c, C[0] + nn[0] * 0.14, C[1] + nn[1] * 0.14, Z - 0.05), k = m.s / 100; s += `<path d="M${n(m.x - 9)},${n(m.y - 1)} L${n(m.x + 9)},${n(m.y + 1)}" stroke="${INK}" stroke-width="${n(5.6 * k * 0.9 + 3)}" stroke-linecap="round"/><path d="M${n(m.x - 9)},${n(m.y - 1)} L${n(m.x + 9)},${n(m.y + 1)}" stroke="${M.cream}" stroke-width="${n(5.6 * k * 0.9)}" stroke-linecap="round"/>`; }
  }
  return { svg: s, ridge: P(c, 0, crownY(0, dy), Z), ridgeUnder: P(c, 0, ROOM.ridge + dy, Z), under: lo };
}
export function cutaway(c, t, st = {}) {
  const o = { moon: [500, 794, 365], ...st }, zs = ROOM.front;   // moon centre (500, 800): sky() lifts the centre 6 px at this camera
  let B = sky(c, t, { moon: o.moon, horizon: 1400, full: true });
  const r = room(c, t, { ...o, zn: zs, base: false });
  B += r.back;
  // stilts + the dark ground in the last 22 %, the floor in section, the corner posts and beams, the ladder
  const fz = [P(c, -2.35, 0, zs), P(c, 2.35, 0, zs), P(c, 2.35, -0.14, zs), P(c, -2.35, -0.14, zs)], dk = { fill: mix(M.bamboo, M.dark, 0.45), shade: M.dark, nodes: 0 };
  B += poly([{ x: -20, y: fz[2].y }, { x: W + 20, y: fz[2].y }, { x: W + 20, y: H + 20 }, { x: -20, y: H + 20 }], mix(M.dark, M.sky0, 0.5));
  for (const X of [-2.0, -0.7, 0.7, 2.0]) B += tube(c, [X, -0.14, zs + 0.2], [X, -2.0, zs + 0.2], 0.075, { fill: mix(M.bambooS, M.dark, 0.3), shade: M.dark, nodes: 0 });
  for (const [x0, x1] of [[-2.0, -0.7], [2.0, 0.7]]) B += tube(c, [x0, -0.9, zs + 0.2], [x1, -0.1, zs + 0.2], 0.04, dk);
  B += poly(fz, mix(M.bamboo, M.bambooS, 0.45), sk(3)) + Array.from({ length: 48 }, (_, i) => { const a = P(c, -2.35 + i * 0.098, 0, zs), b = P(c, -2.35 + i * 0.098, -0.14, zs); return `<path d="M${pt(a)} L${pt(b)}" stroke="${INK}" stroke-width="1.2" opacity="0.5"/>`; }).join("");
  B += tube(c, [-2.4, -0.07, zs - 0.1], [2.4, -0.07, zs - 0.1], 0.07, { seed: 5 });
  for (const X of [-2.25, 2.25]) B += tube(c, [X, -0.9, zs - 0.1], [X, 2.15, zs - 0.1], 0.075, { seed: X * 3 });
  B += tube(c, [-2.3, 2.1, zs - 0.1], [2.3, 2.1, zs - 0.1], 0.06, { seed: 8 });
  for (const X of [1.55, 2.0]) B += tube(c, [X, -0.1, 0.85], [X, -2.1, 0.1], 0.035, { nodes: 0 });
  for (let i = 0; i < 6; i++) { const u = (i + 0.5) / 6; B += tube(c, [1.55, lerp(-0.1, -2.1, u), lerp(0.85, 0.1, u)], [2.0, lerp(-0.1, -2.1, u), lerp(0.85, 0.1, u)], 0.025, { nodes: 0, sw: 2.4 }); }
  const rs = roofSection(c, zs, 0, 2.75);
  B += rs.svg;
  const g = P(c, GAP.X, GAP.surfaceY, GAP.Z);
  return { back: B, light: r.light, front: r.front, ridge: { x: rs.ridge.x, y: rs.ridge.y }, ridgeUnder: { x: rs.ridgeUnder.x, y: rs.ridgeUnder.y }, gapPx: { x: g.x, y: g.y }, flame: r.flame };
}

// ================================================================ SET 3: the exterior at night (stilt house, village, tree line, fireflies)
const fadeFar = (col, Z) => mix(col, M.sky3, clamp((Z - 8) / 70) * 0.6);
function hutFar(c, X, Z, lit, seed) {
  const p = P(c, X, 0, Z), k = p.s, sw = ik(k * 4), col = fadeFar(mix(M.bamboo, M.bambooS, 0.5), Z), roof = fadeFar(M.nipaS, Z);
  const x = p.x, y = p.y;
  let s = `<path d="M${n(x - 1.0 * k)},${n(y)} L${n(x - 1.0 * k)},${n(y - 1 * k)} M${n(x + 1.0 * k)},${n(y)} L${n(x + 1.0 * k)},${n(y - 1 * k)}" stroke="${INK}" stroke-width="${n(0.08 * k + 1.5)}"/>`;
  s += `<path d="M${n(x - 1.6 * k)},${n(y - 1 * k)} L${n(x + 1.6 * k)},${n(y - 1 * k)} L${n(x + 1.6 * k)},${n(y - 2.6 * k)} L${n(x - 1.6 * k)},${n(y - 2.6 * k)} Z" fill="${col}" ${sk(sw)}/>`;
  s += `<path d="M${n(x - 2.3 * k)},${n(y - 2.45 * k)} L${n(x)},${n(y - 4.3 * k)} L${n(x + 2.3 * k)},${n(y - 2.45 * k)} Z" fill="${roof}" ${sk(sw)}/>`;
  const wx = x + 0.5 * k, wy = y - 2.1 * k, lt = clamp(lit);
  s += `<rect x="${n(wx - 0.4 * k)}" y="${n(wy - 0.3 * k)}" width="${n(0.8 * k)}" height="${n(0.6 * k)}" fill="${mix(M.dark, M.room, lt)}" ${sk(sw * 0.7)}/>`;
  return { svg: s, glow: lt > 0.02 ? `<circle cx="${n(wx)}" cy="${n(wy)}" r="${n(Math.max(14, 1.6 * k))}" fill="url(#tsGlow)" opacity="${n(lt)}" style="mix-blend-mode:screen"/>` : "" };
}
export function exterior(c, t, st = {}) {
  const o = { lights: 0, creature: 0, tik: 0, glow: 1, moon: [600, 560, 300], ...st }, hz = c.h0, zh = 8, k = P(c, 0, 0, zh).s;
  let B = sky(c, t, { moon: o.moon, horizon: hz + 40 }), L = "", F = "";
  const scr = `style="mix-blend-mode:screen"`, dk = mix(M.foliage, INK, 0.35);
  // the creature is the PEOPLE lib's flyer (430 px wide, 40 % of the frame) drawn by the caller at the returned creature point: o.creature 0..1 = flight across the moon
  const cu = o.creature, creatureAt = cu > 0.001 ? { x: o.moon[0] - 440 + 880 * cu, y: o.moon[1] - 100 + 110 * (cu - 0.5) ** 2 * 4 - 60 * Math.sin(cu * Math.PI) } : null;
  // far tree line (Z 60) with one tall acacia where the far TIK TIK shape sits
  const g60 = P(c, 0, 0, 60);
  if (o.tik > 0.01) { const a0 = P(c, -19, 0, 60); B += `<rect x="${n(a0.x - 150)}" y="${n(a0.y - 9.3 * a0.s - 170)}" width="420" height="${n(9.3 * a0.s + 200)}" fill="${M.sky4}" opacity="${n(0.55 * o.tik)}" filter="url(#tsBlur)"/>`; }   // the pale horizon band behind the acacia
  B += treeLine(-20, W + 20, g60.y, 30, fadeFar(M.foliage, 60), 3) + treeLine(-20, W + 20, g60.y + 14, 18, fadeFar(M.foliageS, 40), 11);
  const ac = P(c, -19, 0, 60), cs = ac.s;
  B += `<path d="M${n(ac.x - 0.5 * cs)},${n(ac.y)} Q${n(ac.x)},${n(ac.y - 4 * cs)} ${n(ac.x + 0.3 * cs)},${n(ac.y - 8 * cs)} L${n(ac.x + 1 * cs)},${n(ac.y - 8 * cs)} Q${n(ac.x + 0.6 * cs)},${n(ac.y - 4 * cs)} ${n(ac.x + 0.7 * cs)},${n(ac.y)} Z" fill="${fadeFar(M.foliageS, 60)}"/>` + `<path d="${blob(Array.from({ length: 14 }, (_, i) => { const a = i / 14 * 6.283; return { x: ac.x + 0.6 * cs + Math.cos(a) * 3.3 * cs * (1 + jit(i + 77, 0.1)), y: ac.y - 8.6 * cs + Math.sin(a) * 0.95 * cs * (1 + jit(i + 97, 0.15)) }; }))}" fill="${mix(M.foliageS, M.sky3, 0.2)}"/>`;
  const tipP = { x: ac.x + 0.6 * cs, y: ac.y - 9.3 * cs };
  // the far TIK TIK: a pale horizon band behind the acacia; the people lib's crouch silhouette (110 px tall, both wing peaks) is drawn by the caller at the returned tik point
  // the village: 3 huts far left (Z 20-30), tiny lamp windows that light one by one
  [[-9.5, 22, 0], [-6.2, 26, 1], [-3.2, 30, 2]].forEach(([X, Z, i]) => { const h = hutFar(c, X, Z, clamp(o.lights * 3 - i), i + 1); B += h.svg; L += h.glow; });
  // ground: packed earth, a dirt path from the ladder, scattered patches
  const gy = hz + 33;
  B += `<rect x="0" y="${n(g60.y)}" width="${W}" height="${H}" fill="${mix(M.ground, M.sky4, 0.12)}"/>`;
  for (let i = 0; i < 26; i++) { const Z = 3 + hash(i + 40) * 45, X = jit(i + 90, 14), p = P(c, X, 0, Z); B += `<ellipse cx="${n(p.x)}" cy="${n(p.y)}" rx="${n(p.s * (0.8 + 1.4 * hash(i + 70)))}" ry="${n(p.s * 0.1)}" fill="${i % 2 ? M.groundS : mix(M.ground, M.moon, 0.1)}" opacity="0.7"/>`; }
  { const left = [], right = []; for (let Z = 7.2; Z > 1.2; Z -= 0.4) { const X = 1.35 - (7.2 - Z) * 0.2 + Math.sin(Z * 1.3) * 0.12, wd = 0.5 + (7.2 - Z) * 0.2; left.push(P(c, X - wd, 0, Z)); right.push(P(c, X + wd, 0, Z)); } B += `<path d="${lineD(left.concat(right.reverse()), true)}" fill="${mix(M.ground, M.moon, 0.1)}" opacity="0.9"/>`; }
  // the house on bamboo stilts
  const HZ = zh, FY = 1.6, gx = (X, Y) => P(c, X, Y, HZ);
  for (const X of [-2.0, -0.7, 0.7, 2.0]) B += tube(c, [X, 0, HZ], [X, FY, HZ], 0.075, { seed: X * 5 });
  B += tube(c, [-2.0, 0.55, HZ], [-0.7, 1.35, HZ], 0.04, { nodes: 0 }) + tube(c, [2.0, 0.55, HZ], [0.7, 1.35, HZ], 0.04, { nodes: 0 }) + tube(c, [-2.3, 1.45, HZ], [2.3, 1.45, HZ], 0.075, { seed: 3 });
  B += box(c, -0.55, 0.55, 0, 0.7, HZ - 0.4, HZ, { front: mix(M.bamboo, M.bambooS, 0.4), top: M.bamboo }, 5) + `<rect x="${n(gx(-0.3, 0.45).x)}" y="${n(gx(-0.3, 0.45).y)}" width="${n(0.6 * k)}" height="${n(0.3 * k)}" fill="${M.dark}"/>` + [0, 1, 2, 3, 4].map((i) => `<path d="M${pt(gx(-0.5 + i * 0.25, 0.05))} L${pt(gx(-0.5 + i * 0.25, 0.65))}" stroke="${INK}" stroke-width="2" opacity="0.7"/>`).join("");
  // wall (woven gable end), door and window with the lamp inside
  const wallPts = [[-2.2, FY], [2.2, FY], [2.2, FY + 2.1], [0, FY + 3.4], [-2.2, FY + 2.1]], wq = wallPts.map(([X, Y]) => gx(X, Y)), wid = `tse${UID++}`;
  B += `<clipPath id="${wid}"><polygon points="${pts(wq)}"/></clipPath><polygon points="${pts(wq)}" fill="${mix(M.bamboo, M.bambooS, 0.2)}"/><g clip-path="url(#${wid})">`;
  for (let m = 0, a = -6; a < 8; m++, a += 0.17) if (m % 2) B += poly([gx(a, FY), gx(a + 4.2, FY + 4.2), gx(a + 4.2 + 0.17, FY + 4.2), gx(a + 0.17, FY)], M.bambooS, `opacity="0.7"`);
  B += `</g><polygon points="${pts(wq)}" fill="none" ${sk(3)}/>`;
  const dr = [gx(0.9, FY + 1.7), gx(1.8, FY + 1.7), gx(1.8, FY), gx(0.9, FY)], wn = [gx(-1.7, FY + 1.5), gx(-0.9, FY + 1.5), gx(-0.9, FY + 0.8), gx(-1.7, FY + 0.8)], gl = clamp(o.glow);
  const warm = mix(M.dark, M.room, gl * 0.85);
  B += poly(dr, warm, sk(3)) + poly(wn, warm, sk(3)) + `<path d="M${pt(quadPt(wn, 0.5, 0))} L${pt(quadPt(wn, 0.5, 1))} M${pt(quadPt(wn, 0, 0.5))} L${pt(quadPt(wn, 1, 0.5))}" stroke="${INK}" stroke-width="3"/>`;
  L += `<circle cx="${n(quadPt(wn, 0.5, 0.5).x)}" cy="${n(quadPt(wn, 0.5, 0.5).y)}" r="${n(210)}" fill="url(#tsPool)" opacity="${n(gl * 0.8)}" ${scr}/><circle cx="${n(quadPt(dr, 0.5, 0.5).x)}" cy="${n(quadPt(dr, 0.5, 0.6).y)}" r="${n(240)}" fill="url(#tsPool)" opacity="${n(gl * 0.7)}" ${scr}/>`;
  // ladder to the door, then the thatch roof in section (steep, big against the moon)
  for (const X of [1.05, 1.65]) B += tube(c, [X, 0, HZ - 1.3], [X, FY + 0.05, HZ - 0.1], 0.03, { nodes: 0 });
  for (let i = 1; i <= 6; i++) { const u = i / 7; B += tube(c, [1.05, lerp(0, FY, u), lerp(HZ - 1.3, HZ - 0.1, u)], [1.65, lerp(0, FY, u), lerp(HZ - 1.3, HZ - 0.1, u)], 0.022, { nodes: 0, sw: 2 }); }
  const rs = roofSection(c, HZ, FY, 3.0);
  B += rs.svg;
  // foliage: banana plants (3), two coconut palms
  const bn = (X, Z, h, sd) => { const p = P(c, X, 0, Z); return banana(p.x, p.y, h * p.s, M.foliage, M.foliageS, ik(p.s), sd); }, pm = (X, Z, h, sd, ln) => { const p = P(c, X, 0, Z); return palm(p.x, p.y, h * p.s, M.foliage, M.foliageS, ik(p.s), sd, ln); };
  B += pm(-5.4, 11, 7.2, 4, 0.1) + bn(-4.6, 8.5, 3.3, 2) + pm(4.5, 9.5, 8.4, 5, -0.12) + bn(-3.6, 6.2, 3.1, 1) + bn(3.5, 6.6, 2.8, 3);
  // fireflies: 8, seeded slow drift
  for (let i = 0; i < 8; i++) { const X = -4.5 + 9 * hash(i + 300) + Math.sin(t * 0.5 + i * 2.1) * 0.35, Y = 0.6 + 1.6 * hash(i + 320) + Math.sin(t * 0.7 + i) * 0.2, Z = 3 + 6 * hash(i + 340), p = P(c, X, Y, Z), a = 0.55 + 0.45 * Math.sin(t * 2.2 + i * 1.9); L += `<circle cx="${n(p.x)}" cy="${n(p.y)}" r="${n(16)}" fill="#ffe880" opacity="${n(0.28 * a)}" ${scr}/><circle cx="${n(p.x)}" cy="${n(p.y)}" r="${n(3.4)}" fill="#ffe880" opacity="${n(a)}"/>`; }
  return { back: B, light: L, front: F, moon: { x: o.moon[0], y: o.moon[1], r: o.moon[2] }, acacia: tipP, tik: tipP, creatureAt };
}

// ================================================================ shared day-set parts
// woven wall on a frontal plane Z: diagonal bands of 6 cm (bamboo / bambooS)
function twillQuad(c, x0, x1, y0, y1, Z, seed = 1) {
  const id = `tsq${UID++}`, q = [P(c, x0, y1, Z), P(c, x1, y1, Z), P(c, x1, y0, Z), P(c, x0, y0, Z)], pitch = 0.085, hh = y1 - y0;
  let s = `<clipPath id="${id}"><polygon points="${pts(q)}"/></clipPath><polygon points="${pts(q)}" fill="${mix(M.bamboo, M.bambooS, 0.15)}"/><g clip-path="url(#${id})">`;
  for (let m = 0, a = x0 - hh; a < x1; m++, a += pitch) if (m % 2) s += poly([P(c, a, y0, Z), P(c, a + hh, y1, Z), P(c, a + hh + pitch, y1, Z), P(c, a + pitch, y0, Z)], M.bambooS, `opacity="0.7"`);
  return s + `</g><path d="${lineD(q, true)}" fill="none" ${sk(3)}/>`;
}
// slatted platform floor (slats along Z)
function slats(c, x0, x1, Y, z0, z1, seed) {
  let s = poly([P(c, x0, Y, z0), P(c, x1, Y, z0), P(c, x1, Y, z1), P(c, x0, Y, z1)], M.bambooS);
  for (let x = x0, i = 0; x < x1 - 0.03; i++) { const w = 0.09 * (1 + jit(i + seed, 0.14)), a = x + 0.0075, b = Math.min(x1, x + w) - 0.0075; s += poly([P(c, a, Y, z0), P(c, b, Y, z0), P(c, b, Y, z1), P(c, a, Y, z1)], mix(M.bamboo, M.bambooS, 0.15 + 0.25 * hash(i + seed + 10))); x += w + 0.015; }
  return s;
}
// a row of pointed pickets (bamboo fence) between x0 and x1 at plane Z, height h
function pickets(c, x0, x1, Z, h, seed, gaps = []) {
  let s = "";
  for (let X = x0, i = 0; X < x1; X += 0.115, i++) {
    if (gaps.some(([a, b]) => X > a - 0.05 && X < b + 0.05)) continue;
    const hh = h * (0.92 + 0.12 * hash(seed + i)), w = 0.045, a = P(c, X - w, 0, Z), b = P(c, X + w, 0, Z), t0 = P(c, X, hh + 0.05, Z), t1 = P(c, X - w, hh, Z), t2 = P(c, X + w, hh, Z);
    s += poly([a, b, t2, t0, t1], i % 3 ? M.bamboo : mix(M.bamboo, M.bambooS, 0.4), sk(ik(a.s * 0.6)));
  }
  return s;
}
const fdot = (x, y, r, fill, extra = "") => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}" ${extra}/>`;
// bougainvillea: bract clusters (magenta) with green leaves
function bougain(c, pts3, seed, size = 1) {
  let s = "", mag = "#ff3a9a";
  pts3.forEach(([X, Y, Z], i) => {
    const p = P(c, X, Y, Z), r = 0.05 * p.s * size * (0.8 + 0.5 * hash(seed + i));
    s += fdot(p.x + jit(seed + i * 3, r), p.y + jit(seed + i * 5, r), r * 1.2, i % 3 ? M.foliage : M.foliageS, sk(Math.min(2, ik(p.s))));
    for (let j = 0; j < 4; j++) { const a = j / 4 * 6.283 + hash(seed + i + j) * 2, qx = p.x + Math.cos(a) * r * 0.9, qy = p.y + Math.sin(a) * r * 0.8; s += `<ellipse cx="${n(qx)}" cy="${n(qy)}" rx="${n(r * 0.75)}" ry="${n(r * 0.6)}" fill="${j % 2 ? mag : mix(mag, INK, 0.22)}" stroke="${INK}" stroke-width="1.6" transform="rotate(${n(a * 57)} ${n(qx)} ${n(qy)})"/>`; }
    s += fdot(p.x, p.y, r * 0.22, M.cream);
  });
  return s;
}
// ================================================================ SET 4: the day porch (batalan) and the dirt path insert
function laundry(c, t, Z, Y, x0, x1) {
  let s = "";
  const sag = (X) => Y - 0.12 * (1 - ((X - (x0 + x1) / 2) / ((x1 - x0) / 2)) ** 2) + 0.12, pts_ = []; for (let X = x0; X <= x1 + 1e-6; X += 0.3) pts_.push(P(c, X, sag(X), Z));
  s += `<path d="${lineD(pts_)}" stroke="${INK}" stroke-width="2.4" fill="none"/>`;
  const wv = Math.sin(t * 1.3) * 0.015;
  const cloth = (X, w, h, fill, extra = "") => { const top = sag(X), q = [P(c, X - w / 2, top, Z), P(c, X + w / 2, top, Z), P(c, X + w / 2 + wv, top - h, Z), P(c, X - w / 2 + wv, top - h, Z)]; return poly(q, fill, sk(3)) + extra; };
  { const X = -1.6, top = sag(X), sh = [[-0.3, 0], [-0.12, 0], [-0.08, -0.06], [0.08, -0.06], [0.12, 0], [0.3, 0], [0.38, -0.3], [0.2, -0.36], [0.2, -0.8], [-0.2, -0.8], [-0.2, -0.36], [-0.38, -0.3]].map(([dx, dy]) => P(c, X + dx + (dy < -0.5 ? wv : 0), top + dy, Z)); s += poly(sh, "#ffffff", sk(3)) + `<path d="${lineD(sh.slice(5, 9))}" fill="none" stroke="${mix("#ffffff", M.bambooS, 0.3)}" stroke-width="2"/>`; }
  { const X = -0.15, w = 0.5, h = 0.55, top = sag(X); s += cloth(X, w, h, "#6a9ae0") + `<path d="${lineD([P(c, X - 0.2, top - 0.05, Z), P(c, X + 0.2, top - 0.05, Z), P(c, X + 0.2 + wv, top - h + 0.05, Z), P(c, X - 0.2 + wv, top - h + 0.05, Z)], true)}" fill="none" stroke="#ffffff" stroke-width="1.6" stroke-dasharray="5 4"/>`; }
  { const X = 1.35, top = sag(X), dr = [[-0.18, 0], [0.18, 0], [0.16, -0.25], [0.3, -0.95], [-0.3, -0.95], [-0.16, -0.25]].map(([dx, dy]) => P(c, X + dx + (dy < -0.5 ? wv : 0), top + dy, Z)); s += poly(dr, "#e8708a", sk(3)); for (let i = 0; i < 9; i++) { const q = quadPt([dr[5], dr[2], dr[3], dr[4]], 0.1 + 0.8 * hash(i + 3), 0.1 + 0.8 * hash(i + 9)); s += fdot(q.x, q.y, 5, i % 2 ? "#ffe0a0" : "#ffffff"); } }
  return s;
}
// a hen (local cm, origin between the feet), faces +x: body, tail fan, neck, head, comb, beak, legs
const hen = (x, y, k, dir, col, seed) => {
  const w = ns(1.6 / k), dark = mix(col, INK, 0.35), peck = 3 * Math.sin(seed * 2.3);
  return `<g transform="translate(${n(x)},${n(y)}) scale(${ns(k * dir)},${ns(k)})"><path d="M-2,-9 L-2,0 M5,-9 L5,0 M-5,0 l4,0 M2,0 l4,0" stroke="${INK}" stroke-width="${n(2.2 * w)}" stroke-linecap="round" fill="none"/><path d="M-2,-9 L-2,0 M5,-9 L5,0 M-5,0 l4,0 M2,0 l4,0" stroke="#d8a03a" stroke-width="${n(1.1 * w)}" stroke-linecap="round" fill="none"/>`
    + `<path d="M-16,-26 Q-26,-38 -20,-44 Q-17,-34 -12,-30 Q-18,-44 -9,-46 Q-8,-34 -6,-28 Z" fill="${dark}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`
    + `<path d="M-16,-22 Q-18,-12 -2,-10 Q16,-8 20,-20 Q22,-30 14,-34 Q6,-38 -6,-34 Q-14,-30 -16,-22 Z" fill="${col}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`
    + `<path d="M-10,-22 Q0,-14 12,-24 Q4,-30 -6,-28 Z" fill="${dark}" opacity="0.8"/>`
    + `<path d="M14,-32 Q18,-42 20,${n(-44 + peck)} L25,${n(-44 + peck)} Q24,-36 21,-30 Z" fill="${col}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`
    + `<circle cx="22.4" cy="${n(-46 + peck)}" r="4" fill="${col}" stroke="${INK}" stroke-width="${w}"/><path d="M20,${n(-50 + peck)} q1,-4 3,-1 q2,-3 3,1 Z" fill="#d83a3a" stroke="${INK}" stroke-width="${n(w * 0.7)}"/><path d="M26,${n(-46 + peck)} l5,1.5 l-5,1.5 Z" fill="#e8b030" stroke="${INK}" stroke-width="${n(w * 0.6)}"/><circle cx="23.6" cy="${n(-46.6 + peck)}" r="0.9" fill="${INK}"/></g>`;
};
// SET 4 porch: a LOW batalan (platform top 0.46 m) so the people can be big: the floor line at y 1480, a 160 px under-floor band (2 posts, 2 hens), a 10 % ground strip.
// Layout (CAM.porch, f 1600, x -0.15): the ladder (centre X -0.65) at the front edge on the left, the bench (X 0.1..0.8, seat top 0.40 m above the floor) on the right at the front edge, the stove between them behind.
export const PORCH = { PL: 0.46, zf: 3.0, ladder: { X: -0.65, w: 0.44, z0: 2.5, z1: 3.05, rungs: [0.15, 0.3] }, bench: { x0: 0.1, x1: 0.8, z0: 3.15, z1: 3.55, seat: 0.4 }, stove: { X: -0.2, Z: 3.8 } };
export const porchLadderZ = (Y) => PORCH.ladder.z0 + (PORCH.ladder.z1 - PORCH.ladder.z0) * clamp(Y / (PORCH.PL + 0.1));
function porchView(c, t, o) {
  const { PL, zf } = PORCH, zb = 6.5, hy = c.h0, sunDir = { x: 0.5, z: -0.4 }, LD = PORCH.ladder, BN = PORCH.bench;
  let B = sky(c, t, { moon: [210, 250, 110], horizon: hy + 120 }), L = "";
  const scr = `style="mix-blend-mode:screen"`, g60 = P(c, 0, 0, 60);
  // the yard beyond the open half: tree line, a banana, palm, ground
  B += treeLine(-20, W + 20, g60.y, 40, mix(M.foliage, M.sky3, 0.3), 3) + `<rect x="0" y="${n(g60.y)}" width="${W}" height="${H}" fill="${mix(M.ground, M.foliage, 0.25)}"/>`;
  B += palm(P(c, 3.4, 0, 14).x, P(c, 3.4, 0, 14).y, 6 * P(c, 3.4, 0, 14).s, M.foliage, M.foliageS, 2.4, 6, -0.1) + banana(P(c, 2.2, 0, 9).x, P(c, 2.2, 0, 9).y, 2.6 * P(c, 2.2, 0, 9).s, M.foliage, M.foliageS, 2.6, 4);
  // back wall (left half, woven), posts
  B += twillQuad(c, -2.6, 0.1, PL, 3.4, zb, 1);
  for (const X of [-2.6, 0.1, 2.6]) B += tube(c, [X, PL, zb], [X, 3.5, zb], 0.05, { seed: X * 3 });
  B += tube(c, [-2.6, 2.0, zb], [2.6, 2.0, zb], 0.04, { nodes: 4, seed: 9 });
  // ground in front of and under the platform (a 10 % strip), then the shaded under-floor band with 2 posts and 2 hens
  const fy = P(c, 0, PL, zf).y, gz0 = P(c, 0, 0, zf).y, ud = P(c, 0, PL - 0.16, zf).y;
  B += `<rect x="0" y="${n(gz0)}" width="${W}" height="${n(H - gz0 + 4)}" fill="${M.ground}"/>`;
  for (let i = 0; i < 16; i++) { const X = -1.4 + 2.7 * hash(i + 400), Z = 1.9 + 1.0 * hash(i + 410), p = P(c, X, 0, Z); B += `<ellipse cx="${n(p.x)}" cy="${n(p.y)}" rx="${n(p.s * (0.12 + 0.2 * hash(i + 420)))}" ry="${n(p.s * 0.025)}" fill="${i % 2 ? M.groundS : mix(M.ground, M.cream, 0.2)}" opacity="0.6"/>`; }
  B += poly([{ x: 0, y: ud }, { x: W, y: ud }, { x: W, y: gz0 }, { x: 0, y: gz0 }], mix(M.shadow, INK, 0.5));
  for (const X of [-1.0, 0.45]) B += tube(c, [X, 0, zf + 0.15], [X, PL - 0.1, zf + 0.15], 0.05, { seed: X * 9 });
  { const hs = [[-0.25, 3.06, 1, mix(M.clay, M.cream, 0.15), 1], [0.85, 3.04, -1, mix(M.cream, M.bambooS, 0.1), 2]];
    for (const [X, Z, dir, col, sd] of hs) { const p = P(c, X, 0, Z); B += `<ellipse cx="${n(p.x)}" cy="${n(p.y + 2)}" rx="${n(p.s * 0.14)}" ry="${n(p.s * 0.025)}" fill="${INK}" opacity="0.3"/>` + hen(p.x, p.y, p.s / 100 * 0.58, dir, col, sd); } }
  B += slats(c, -2.7, 2.7, PL, zf, zb, 700) + box(c, -2.75, 2.75, PL - 0.16, PL, zf - 0.03, zf, { front: M.bamboo, top: M.bamboo }, 7);
  B += tube(c, [-2.75, PL - 0.08, zf - 0.04], [2.75, PL - 0.08, zf - 0.04], 0.05, { seed: 4 });
  // the ladder: 2 rails from the ground to the platform edge, 2 rungs 15 cm apart
  for (const X of [LD.X - LD.w / 2, LD.X + LD.w / 2]) B += tube(c, [X, 0, LD.z0], [X, PL + 0.1, LD.z1], 0.035, { nodes: 0 });
  for (const Y of LD.rungs) B += tube(c, [LD.X - LD.w / 2, Y, porchLadderZ(Y)], [LD.X + LD.w / 2, Y, porchLadderZ(Y)], 0.026, { nodes: 0, sw: 2.4 });
  // laundry line behind (shirt, the little blue baby blanket, a floral dress)
  B += laundry(c, t, 5.9, 3.05, -2.5, 2.5);
  // sun shadows (warm #b05a6a) on the platform: the sun is upper left, shadows fall right and toward the camera
  const sh = (X, Z, w, len, h) => poly([P(c, X - w, PL, Z), P(c, X + w, PL, Z), P(c, X + w + len * sunDir.x * h, PL, Z + len * sunDir.z * h), P(c, X - w + len * sunDir.x * h, PL, Z + len * sunDir.z * h)], M.shadow, `opacity="0.55"`);
  // stove (dalikan) 0.5 m with the set's pot, water jar (banga), mango basket, bench (seat top 0.40 m)
  const stoveX = PORCH.stove.X, stoveZ = PORCH.stove.Z;
  B += sh(stoveX, stoveZ, 0.3, 0.6, 1) + box(c, stoveX - 0.32, stoveX + 0.32, PL, PL + 0.5, stoveZ - 0.3, stoveZ + 0.3, { front: M.clay, top: mix(M.clay, M.cream, 0.15), side: M.clayS }, 31) + poly([P(c, stoveX - 0.12, PL + 0.02, stoveZ - 0.3), P(c, stoveX + 0.12, PL + 0.02, stoveZ - 0.3), P(c, stoveX + 0.12, PL + 0.22, stoveZ - 0.3), P(c, stoveX - 0.12, PL + 0.22, stoveZ - 0.3)], mix(M.dark, M.room, 0.4), sk(2.4));
  B += at(c, "pot", stoveX, PL + 0.5, stoveZ - 0.05, { steam: 1 }, t, 1.6);
  { const jX = -1.05, jZ = 4.7, p = P(c, jX, PL, jZ), k = p.s / 100; B += sh(jX, jZ, 0.28, 0.7, 1) + `<g transform="translate(${n(p.x)},${n(p.y)}) scale(${ns(k)})"><path d="M-14,0 Q-30,-14 -26,-34 Q-22,-46 -12,-52 L-12,-60 L12,-60 L12,-52 Q22,-46 26,-34 Q30,-14 14,0 Z" fill="${M.clay}" stroke="${INK}" stroke-width="${lw(k)}" stroke-linejoin="round"/><path d="M8,-58 Q22,-48 24,-34 Q26,-12 12,-2 Q18,-22 8,-58 Z" fill="${M.clayS}" opacity="0.9"/><path d="M-26,-30 q8,3 16,0 t16,0 t16,-1" stroke="${M.cream}" stroke-width="2" fill="none"/><ellipse cx="0" cy="-60" rx="12.4" ry="3" fill="${M.clayS}" stroke="${INK}" stroke-width="${lw(k)}"/></g>`; }
  { const bX = 0.6, bZ = 5.0, p = P(c, bX, PL, bZ), k = p.s / 100; B += sh(bX, bZ, 0.3, 0.4, 1) + `<g transform="translate(${n(p.x)},${n(p.y)}) scale(${ns(k)})"><path d="M-28,-20 Q-30,0 -22,0 L22,0 Q30,0 28,-20 Z" fill="${M.bamboo}" stroke="${INK}" stroke-width="${lw(k)}" stroke-linejoin="round"/>${Array.from({ length: 8 }, (_, i) => `<circle cx="${n(-22 + i * 6.4 + jit(i, 1.5))}" cy="${n(-24 + 3 * Math.sin(i * 1.7))}" r="${n(7 + hash(i + 5) * 1.5)}" fill="${i % 2 ? M.foliage : mix(M.foliage, M.cream, 0.18)}" stroke="${INK}" stroke-width="${lw(k)}"/>`).join("")}<path d="M-28,-20 Q0,-12 28,-20 L26,-12 Q0,-4 -26,-12 Z" fill="${M.bambooS}" stroke="${INK}" stroke-width="${lw(k)}"/>${[-16, -4, 8, 20].map((x) => `<path d="M${x},-19 L${x + 1},-3" stroke="${M.bambooS}" stroke-width="1.2" opacity="0.8"/>`).join("")}</g>`; }
  { const sy = PL + BN.seat - 0.05;
    B += sh((BN.x0 + BN.x1) / 2, (BN.z0 + BN.z1) / 2, 0.4, 0.6, 1);
    for (const [X, Z] of [[BN.x0 + 0.06, BN.z0 + 0.06], [BN.x1 - 0.06, BN.z0 + 0.06], [BN.x0 + 0.06, BN.z1 - 0.06], [BN.x1 - 0.06, BN.z1 - 0.06]]) B += tube(c, [X, PL, Z], [X, sy, Z], 0.035, { nodes: 0 });
    B += box(c, BN.x0, BN.x1, sy, sy + 0.05, BN.z0, BN.z1, { front: M.bamboo, top: mix(M.bamboo, M.cream, 0.12) }, 33); }
  // roof overhang: the top 20 % in shade, a scalloped fringe
  { const yf = 372, rows = 8, rh = yf / rows; for (let j = 0; j < rows; j++) { let d = `M-10,${n(j * rh)} L${W + 10},${n(j * rh)} L${W + 10},${n((j + 1) * rh)}`; for (let x = W + 10, i = 0; x > -10; x -= 34, i++) d += ` L${n(x - 17)},${n((j + 1) * rh + 14 + 14 * hash(j * 60 + i))} L${n(x - 34)},${n((j + 1) * rh - 2)}`; B += `<path d="${d} Z" fill="${mix(j % 2 ? M.nipaS : M.nipa, M.shadow, 0.45)}" ${sk(1.6)}/>`; } B += `<rect x="0" y="0" width="${W}" height="${yf}" fill="${M.shadow}" opacity="0.18"/>`; for (const X of [-2.0, 2.0]) B += tube(c, [X, 3.1, 2.9], [X, 3.3, zb], 0.05, { nodes: 0 }); }
  // light: sun from upper left: warm patches on the platform and the yard, dust motes
  L += poly([P(c, 0.1, PL, 4.0), P(c, 2.6, PL, 3.0), P(c, 2.6, PL, 6.5), P(c, 0.1, PL, 6.5)], "#ffd070", `opacity="0.2" ${scr}`) + poly([{ x: 0, y: g60.y }, { x: W, y: g60.y }, { x: W, y: fy }, { x: 0, y: fy }], "#ffd070", `opacity="0.07" ${scr}`);
  for (let i = 0; i < 28; i++) { const p = P(c, -1.5 + 4 * hash(i + 3) + Math.sin(t * 0.6 + i) * 0.1, PL + 0.2 + 1.8 * hash(i + 30) - ((t * 0.05 * (0.5 + hash(i))) % 0.4), 3.2 + 3 * hash(i + 60)); L += fdot(p.x, p.y, 1.8 + 2.4 * hash(i + 90), "#fff0b0", `opacity="${n(0.35 + 0.4 * hash(i + 100))}" ${scr}`); }
  return { back: B, light: L, front: "" };
}
// SET 4 path insert (shot 9): the house at x 720, the fence with 3 pickets missing, two curved ruts, pebbles, grass tufts, 2 palms and a second roof on the horizon,
// 2 torn banana leaves 420 px long from the top-left and right edges, 2 cloud bands. Horizon at 29 % of the height.
function pathView(c, t, o) {
  let B = sky(c, t, { moon: [260, 190, 100], horizon: c.h0 + 20 }), L = "";
  const scr = `style="mix-blend-mode:screen"`, y40 = P(c, 0, 0, 40).y, hz = 22, gz = 13.5, dx = (720 - 540) / P(c, 0, 0, hz).s;
  // two cloud bands (flat, warm cream)
  for (const [y, x0, w, sd] of [[150, -80, 620, 1], [330, 520, 700, 2]]) B += `<path d="M${n(x0)},${n(y)} q${n(w * 0.2)},-34 ${n(w * 0.42)},-12 q${n(w * 0.2)},-30 ${n(w * 0.38)},-4 q${n(w * 0.12)},12 ${n(w * 0.2)},22 q${n(-w * 0.5)},16 ${n(-w)},-6 Z" fill="${mix(M.cream, M.sky3, 0.35)}" opacity="0.8"/>`;
  B += treeLine(-20, W + 20, y40, 60, mix(M.foliage, M.sky3, 0.3), 5) + `<rect x="0" y="${n(y40)}" width="${W}" height="${H}" fill="${mix(M.foliage, M.ground, 0.45)}"/>`;
  // the horizon: a second roof (far left) and 2 coconut palms
  { const hx = -6.5, hZ = 36, p = P(c, hx, 0, hZ), k = p.s; B += twillQuad(c, hx - 1.6, hx + 1.6, 0.5, 2.0, hZ, 7) + poly([P(c, hx - 2.1, 1.9, hZ), P(c, hx, 3.3, hZ), P(c, hx + 2.1, 1.9, hZ)], mix(M.nipa, M.sky3, 0.25), sk(1.8));
    for (const [X, Z, h, sd, ln] of [[5.6, 28, 6.5, 9, -0.1], [-4.0, 26, 7.2, 11, 0.12]]) { const q = P(c, X, 0, Z); B += palm(q.x, q.y, h * q.s, mix(M.foliage, M.sky3, 0.2), mix(M.foliageS, M.sky3, 0.2), 2, sd, ln); } }
  // the neighbour's house across the road (at x 720), then the fence + gate, the road, the path
  B += twillQuad(c, -3.4 + dx, 2.6 + dx, 0.7, 2.5, hz, 3) + poly([P(c, -3.9 + dx, 2.4, hz), P(c, -0.4 + dx, 4.0, hz), P(c, 3.1 + dx, 2.4, hz)], M.nipa, sk(2));
  B += poly([P(c, -1.9 + dx, 0.8, hz - 0.02), P(c, -0.9 + dx, 0.8, hz - 0.02), P(c, -0.9 + dx, 2.0, hz - 0.02), P(c, -1.9 + dx, 2.0, hz - 0.02)], mix(M.bambooS, INK, 0.4), sk(2)) + poly([P(c, 0.4 + dx, 1.5, hz - 0.02), P(c, 1.4 + dx, 1.5, hz - 0.02), P(c, 1.4 + dx, 2.2, hz - 0.02), P(c, 0.4 + dx, 2.2, hz - 0.02)], mix(M.bambooS, M.cream, 0.3), sk(2));
  const miss = [[-5.5, -5.45], [-2.6, -2.55], [3.2, 3.25]];   // 3 pickets missing
  B += pickets(c, -9, -0.55, gz, 1.1, 20, miss) + pickets(c, 0.55, 9, gz, 1.1, 40, miss) + tube(c, [-0.6, 0, gz], [-0.6, 1.5, gz], 0.06, { nodes: 0 }) + tube(c, [0.6, 0, gz], [0.6, 1.5, gz], 0.06, { nodes: 0 });
  B += poly([P(c, -0.55, 1.1, gz), P(c, 0.55, 1.1, gz), P(c, 0.55, 0.05, gz), P(c, -0.55, 0.05, gz)], mix(M.bamboo, M.bambooS, 0.2), sk(2));
  B += bougain(c, Array.from({ length: 40 }, (_, i) => [lerp(-0.7, 0.7, hash(i + 5)), 1.4 + 0.35 * Math.sin(hash(i + 5) * 3.14) + 0.2 * hash(i + 9), gz - 0.1]), 70, 0.8);
  B += poly([P(c, -14, 0, 11.2), P(c, 14, 0, 11.2), P(c, 14, 0, 13.3), P(c, -14, 0, 13.3)], mix(M.ground, M.cream, 0.15));
  const left = [], right = []; for (let Z = 3.2; Z <= 11.3; Z += 0.5) { const wd = 0.4 + (11.3 - Z) * 0.17, mx = Math.sin(Z * 0.7) * 0.18; left.push(P(c, -wd + mx, 0, Z)); right.push(P(c, wd + mx, 0, Z)); }
  B += `<path d="${lineD(left.concat(right.reverse()), true)}" fill="${mix(M.ground, M.cream, 0.22)}"/>`;
  // two curved ruts (#c98a4a, 14 px at the lens end, tapering), 10 pebbles, 6 grass tufts
  for (const off of [-0.22, 0.22]) for (let Z = 3.3; Z < 11.0; Z += 0.4) { const mx = Math.sin(Z * 0.7) * 0.18 + off * (1 + (11.3 - Z) * 0.12), mx2 = Math.sin((Z + 0.4) * 0.7) * 0.18 + off * (1 + (11.3 - Z - 0.4) * 0.12), a = P(c, mx, 0, Z), b = P(c, mx2, 0, Z + 0.4); B += `<path d="M${pt(a)} L${pt(b)}" stroke="#c98a4a" stroke-width="${n(14 * (0.3 + 0.7 * (1 - (Z - 3.3) / 7.7)))}" stroke-linecap="round"/>`; }
  for (let i = 0; i < 10; i++) { const Z = 3.6 + 6.5 * hash(i + 700), wd = 0.35 + (11.3 - Z) * 0.14, X = Math.sin(Z * 0.7) * 0.18 + jit(i + 710, wd), p = P(c, X, 0, Z); B += `<ellipse cx="${n(p.x)}" cy="${n(p.y)}" rx="${n(0.045 * p.s * (0.7 + hash(i + 720)))}" ry="${n(0.026 * p.s * (0.7 + hash(i + 720)))}" fill="${i % 2 ? M.groundS : mix(M.ground, M.cream, 0.55)}" ${sk(1.4)}/>`; }
  for (let i = 0; i < 6; i++) { const Z = 4 + 6 * hash(i + 740), X = (i % 2 ? 1 : -1) * (0.7 + (11.3 - Z) * 0.17 + 0.4 * hash(i + 750)), p = P(c, X, 0, Z); B += Array.from({ length: 5 }, (_, j) => `<path d="M${n(p.x + (j - 2) * 0.03 * p.s)},${n(p.y)} q${n((j - 2) * 0.04 * p.s)},${n(-0.2 * p.s)} ${n((j - 2) * 0.1 * p.s)},${n(-(0.3 + 0.1 * hash(i * 5 + j)) * p.s)}" stroke="${j % 2 ? M.foliage : M.foliageS}" stroke-width="${n(Math.max(2, 0.025 * p.s))}" fill="none" stroke-linecap="round"/>`).join(""); }
  for (let i = 0; i < 40; i++) { const Z = 4 + 8 * hash(i + 3), X = jit(i + 8, 6), p = P(c, X, 0, Z); if (Math.abs(X) < 0.5 + (11.3 - Z) * 0.19) continue; B += `<path d="M${n(p.x)},${n(p.y)} q${n(-3)},${n(-0.25 * p.s)} ${n(-6)},${n(-0.4 * p.s)} M${n(p.x)},${n(p.y)} q${n(2)},${n(-0.25 * p.s)} ${n(5)},${n(-0.3 * p.s)}" stroke="${M.foliageS}" stroke-width="3" fill="none" stroke-linecap="round"/>`; }
  for (let i = 0; i < 22; i++) { const Z = 2.6 + 2.2 * hash(i + 800), X = -2.2 + 4.4 * hash(i + 810), p = P(c, X, 0, Z); if (Math.abs(X) < 0.5 + (11.3 - Z) * 0.19) continue; B += `<ellipse cx="${n(p.x)}" cy="${n(p.y)}" rx="${n(p.s * (0.12 + 0.25 * hash(i + 820)))}" ry="${n(p.s * 0.03)}" fill="${i % 2 ? M.foliageS : mix(M.foliage, M.cream, 0.18)}" opacity="0.55"/>`; }
  // torn banana leaves: 2 of 420 px entering from the top-left and the right edge, 2 smaller at the foot
  const ba = (x, y, a, len, wd, sd, f) => blade(x, y, a, len, 0.3, wd, f, 3, sd, 0.22);
  B += ba(-24, 30, 0.98, 420, 84, 1, M.foliage) + ba(-24, 20, 0.55, 300, 64, 2, M.foliageS) + ba(W + 24, 60, Math.PI - 0.92, 420, 84, 4, M.foliage) + ba(W + 24, 50, Math.PI - 0.5, 300, 64, 5, M.foliageS) + ba(-30, 1780, -0.7, 330, 70, 3, M.foliage) + ba(W + 30, 1780, Math.PI + 0.7, 330, 70, 6, M.foliage);
  for (let i = 0; i < 24; i++) { const p = P(c, -1.5 + 3 * hash(i + 3) + Math.sin(t * 0.6 + i) * 0.1, 0.3 + 1.8 * hash(i + 30), 3 + 8 * hash(i + 60)); L += fdot(p.x, p.y, 1.6 + 2 * hash(i + 90), "#fff0b0", `opacity="${n(0.35 + 0.4 * hash(i + 100))}" ${scr}`); }
  return { back: B, light: L, front: "" };
}
export function porch(c, t, st = {}) { const o = { view: "porch", ...st }; return o.view === "path" ? pathView(c, t, o) : porchView(c, t, o); }

// ================================================================ SET 5: the morning gate (MORN table)
export function gate(c, t, st = {}) {
  const o = { swing: 0.7, ...st }, GZ = 2.5, hz = c.h0;
  let B = sky(c, t, { moon: [250, 760, 80], horizon: hz + 60 }), L = "";
  const scr = `style="mix-blend-mode:screen"`, pink = "#ff9ab0", g40 = P(c, 0, 0, 40);
  B += treeLine(-20, W + 20, g40.y, 60, mix(M.foliage, M.sky3, 0.35), 2) + treeLine(-20, W + 20, g40.y + 20, 36, mix(M.foliageS, M.sky3, 0.2), 9) + `<rect x="0" y="${n(g40.y + 20)}" width="${W}" height="${H}" fill="${mix(M.ground, M.foliage, 0.3)}"/>`;
  // her house across the dirt road, pink morning light
  const HZ = 6, wallC = mix(M.bamboo, pink, 0.3);
  B += tube(c, [-3.2, 0, HZ], [-3.2, 0.8, HZ], 0.06, { nodes: 0 }) + tube(c, [2.4, 0, HZ], [2.4, 0.8, HZ], 0.06, { nodes: 0 }) + twillQuad(c, -3.4, 2.6, 0.8, 2.7, HZ, 5);
  B += poly([P(c, -3.4, 0.8, HZ), P(c, 2.6, 0.8, HZ), P(c, 2.6, 2.7, HZ), P(c, -3.4, 2.7, HZ)], pink, `opacity="0.16"`);
  B += poly([P(c, -4.0, 2.55, HZ - 0.3), P(c, -0.4, 4.1, HZ), P(c, 3.2, 2.55, HZ - 0.3), P(c, 3.0, 2.4, HZ - 0.3), P(c, -0.4, 3.9, HZ), P(c, -3.8, 2.4, HZ - 0.3)], M.nipa, sk(3)) + poly([P(c, -3.9, 2.5, HZ - 0.3), P(c, -0.4, 4.0, HZ), P(c, 3.1, 2.5, HZ - 0.3)], M.nipa, sk(3));
  B += poly([P(c, -1.9, 0.8, HZ - 0.02), P(c, -0.9, 0.8, HZ - 0.02), P(c, -0.9, 2.0, HZ - 0.02), P(c, -1.9, 2.0, HZ - 0.02)], mix(M.bambooS, INK, 0.4), sk(3)) + poly([P(c, 0.4, 1.5, HZ - 0.02), P(c, 1.4, 1.5, HZ - 0.02), P(c, 1.4, 2.2, HZ - 0.02), P(c, 0.4, 2.2, HZ - 0.02)], mix(M.bambooS, M.cream, 0.3), sk(3));
  B += `<polygon points="${pts([P(c, -4.3, 0, 6.5), P(c, 4.3, 0, 6.5), P(c, 4.3, 0, 40), P(c, -4.3, 0, 40)])}" fill="none"/>`;
  // the dirt road in front, wheel ruts
  { const rd = [P(c, -30, 0, 0.2), P(c, 30, 0, 0.2), P(c, 30, 0, GZ), P(c, -30, 0, GZ)]; B += poly(rd, mix(M.ground, M.cream, 0.2));
    for (const X of [-0.8, 0.9]) { const a = []; for (let Z = 0.3; Z < GZ; Z += 0.2) a.push(P(c, X + Math.sin(Z * 2) * 0.05, 0, Z)); B += `<path d="${lineD(a)}" stroke="${M.groundS}" stroke-width="3" fill="none" opacity="0.5"/>`; } }
  // the fence with the swing gate; bougainvillea over the gate and along the top
  B += pickets(c, -7, -0.6, GZ, 1.1, 80) + pickets(c, 0.6, 7, GZ, 1.1, 120);
  B += tube(c, [-7, 0.35, GZ], [-0.62, 0.35, GZ], 0.03, { nodes: 8, sw: 2.4 }) + tube(c, [-7, 0.8, GZ], [-0.62, 0.8, GZ], 0.03, { nodes: 8, sw: 2.4 }) + tube(c, [0.62, 0.35, GZ], [7, 0.35, GZ], 0.03, { nodes: 8, sw: 2.4 }) + tube(c, [0.62, 0.8, GZ], [7, 0.8, GZ], 0.03, { nodes: 8, sw: 2.4 });
  for (const X of [-0.62, 0.62]) B += tube(c, [X, 0, GZ], [X, 1.55, GZ], 0.07, { seed: X * 4 });
  { const a = o.swing * 80 * Math.PI / 180, hx = 0.55, ex = hx - Math.cos(a) * 1.0, ez = GZ + Math.sin(a) * 1.0, gq = [P(c, hx, 1.15, GZ), P(c, ex, 1.15, ez), P(c, ex, 0.05, ez), P(c, hx, 0.05, GZ)];
    B += poly(gq, mix(M.bamboo, M.bambooS, 0.2), sk(3)); for (let i = 1; i < 6; i++) B += `<path d="M${pt(quadPt(gq, i / 6, 0))} L${pt(quadPt(gq, i / 6, 1))}" stroke="${M.bambooS}" stroke-width="3" opacity="0.8"/>`; for (const v of [0.25, 0.7]) B += `<path d="M${pt(quadPt(gq, 0, v))} L${pt(quadPt(gq, 1, v))}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M${pt(quadPt(gq, 0, v))} L${pt(quadPt(gq, 1, v))}" stroke="${M.bamboo}" stroke-width="2.6" stroke-linecap="round"/>`; }
  const arch = []; for (let i = 0; i < 90; i++) { const u = i / 89, X = lerp(-0.7, 0.7, u), Y = 1.5 + 0.5 * Math.sin(u * Math.PI) + 0.12 * Math.sin(u * 17), s = hash(i + 200); arch.push([X + jit(i + 210, 0.08), Y + jit(i + 220, 0.08), GZ - 0.1 - 0.1 * s]); }
  for (let i = 0; i < 50; i++) { const side = i % 2 ? 1 : -1, u = hash(i + 230); arch.push([side * (0.55 + 0.25 * u) + jit(i + 240, 0.06), 1.5 - 0.9 * hash(i + 250) * u, GZ - 0.12]); }
  for (let i = 0; i < 70; i++) { const side = i % 2 ? 1 : -1, X = side * (0.8 + 1.8 * hash(i + 260)); arch.push([X, 1.05 + 0.25 * hash(i + 270), GZ - 0.1]); }
  B += `<path d="${lineD(Array.from({ length: 30 }, (_, i) => { const u = i / 29; return P(c, lerp(-0.62, 0.62, u), 1.52 + 0.4 * Math.sin(u * Math.PI), GZ - 0.08); }))}" stroke="${INK}" stroke-width="12" fill="none" stroke-linecap="round"/><path d="${lineD(Array.from({ length: 30 }, (_, i) => { const u = i / 29; return P(c, lerp(-0.62, 0.62, u), 1.52 + 0.4 * Math.sin(u * Math.PI), GZ - 0.08); }))}" stroke="${M.foliageS}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  B += bougain(c, arch, 300, 0.6);
  // potted plant in front of the fence
  { const p = P(c, 1.6, 0, 2.2), k = p.s / 100; B += `<g transform="translate(${n(p.x)},${n(p.y)}) scale(${ns(k)})">${Array.from({ length: 7 }, (_, i) => blade(0, -28, -Math.PI / 2 + (i - 3) * 0.38, 42 + 12 * hash(i + 3), 0.3, 6, i % 2 ? M.foliage : M.foliageS, lw(k), i + 20, 0)).join("")}<path d="M-16,-28 L-12,0 L12,0 L16,-28 Z" fill="${M.clay}" stroke="${INK}" stroke-width="${lw(k)}" stroke-linejoin="round"/><path d="M5,-28 L8,0 L12,0 L16,-28 Z" fill="${M.clayS}" opacity="0.9"/><rect x="-18" y="-33" width="36" height="8" rx="2" fill="${M.clay}" stroke="${INK}" stroke-width="${lw(k)}"/></g>`; }
  // morning light: pink wash and a low gold sun glow, mist
  L += `<rect width="${W}" height="${H}" fill="${pink}" opacity="0.1" ${scr}/><circle cx="250" cy="${n(P(c, 0, 0, 30).y - 120)}" r="520" fill="url(#tsGlow)" opacity="0.28" ${scr}/>`;
  for (let i = 0; i < 20; i++) { const p = P(c, -3 + 6 * hash(i + 3) + Math.sin(t * 0.5 + i) * 0.1, 0.4 + 1.6 * hash(i + 30) - ((t * 0.03 * (0.5 + hash(i))) % 0.3), 1.2 + 2 * hash(i + 60)); L += fdot(p.x, p.y, 1.6 + 2 * hash(i + 90), "#fff0d0", `opacity="${n(0.3 + 0.3 * hash(i + 100))}" ${scr}`); }
  return { back: B, light: L, front: "", stand: STAND.gate, hand: HAND };
}

// ================================================================ SET 6: your bedroom, POV from the pillow looking up at the CEILING (screen space)
// A ceiling seen from below: two wall bands (top and right, 120 px, #2a3460) meeting in a corner, the blinds' top and a curtain rail on the right wall (the edge the
// 5 moonlight stripes come from), the wardrobe top whole in the lower-left corner, a round glass shade with a rose and 2 screws (off-centre), one crack with 2 branches,
// a stain with a tide line, ONE drop. Colours: shadow ceiling #34446e, lit #44588a, stripes #b9cdf0 at 0.45. Phone glow: a soft radial from the bottom edge.
export function yourRoom(c, t, st = {}) {
  const o = { drop: 0, ...st }, shd = "#34446e", lit = "#44588a", wall = "#2a3460", stripe = "#b9cdf0", scr = `style="mix-blend-mode:screen"`;
  let B = `<rect width="${W}" height="${H}" fill="${shd}"/>`;
  // lit ceiling: a soft wash from the window side (right), fading to shadow on the left
  B += `<ellipse cx="780" cy="900" rx="620" ry="900" fill="${lit}" opacity="0.8" filter="url(#tsBlur)"/>`;
  // the two wall bands and their corner lines (perspective: the corner at the upper right)
  const cor = { x: 972, y: 128 };
  B += `<path d="M-20,-20 L${W + 20},-20 L${W + 20},${cor.y - 8} L${cor.x},${cor.y} L-20,${cor.y + 22} Z" fill="${wall}"/><path d="M${cor.x},${cor.y} L${W + 20},${cor.y - 8} L${W + 20},${H + 20} L${cor.x - 36},${H + 20} Z" fill="${wall}"/>`;
  B += `<path d="M-20,${cor.y + 22} L${cor.x},${cor.y} L${cor.x - 36},${H + 20}" stroke="${INK}" stroke-width="3" fill="none" stroke-linejoin="round"/><path d="M-20,${cor.y + 44} L${cor.x - 14},${cor.y + 20}" stroke="#1c2440" stroke-width="6" opacity="0.4"/>`;
  // right wall: the blinds' top (a dark box with slats seen from below) and the curtain rail with 7 rings along the corner line
  B += `<path d="M${cor.x + 4},${cor.y + 150} L${W + 20},${cor.y + 140} L${W + 20},${cor.y + 700} L${cor.x - 12},${cor.y + 724} Z" fill="${mix(wall, INK, 0.35)}" ${sk(3)}/>` + [1, 2, 3, 4, 5, 6].map((i) => `<path d="M${cor.x - 2 - i * 1.5},${cor.y + 150 + i * 96} L${W + 20},${cor.y + 140 + i * 96}" stroke="${INK}" stroke-width="2.4" opacity="0.6"/>`).join("");
  B += `<path d="M${cor.x - 26},${cor.y + 40} L${cor.x - 30},${H - 600}" stroke="${INK}" stroke-width="9" stroke-linecap="round" fill="none"/><path d="M${cor.x - 26},${cor.y + 40} L${cor.x - 30},${H - 600}" stroke="#7a88b8" stroke-width="5" stroke-linecap="round" fill="none"/>` + Array.from({ length: 7 }, (_, i) => `<ellipse cx="${n(cor.x - 27 - i * 0.6)}" cy="${n(cor.y + 90 + i * 190)}" rx="9" ry="14" fill="none" stroke="#7a88b8" stroke-width="3"/>`).join("");
  // 5 moonlight stripes from the blinds, slanting down-left across the ceiling
  for (let i = 0; i < 5; i++) { const y0 = 330 + i * 250; B += `<path d="M${cor.x - 20},${y0 - 70} L-40,${y0 + 160} L-40,${y0 + 230} L${cor.x - 20},${y0 + 10} Z" fill="${stripe}" opacity="0.45" filter="url(#tsBlur2)"/>`; }
  // the lamp: a round glass shade 300 px with a ceiling rose and 2 screws, a soft shadow offset 24 px (light off)
  { const lx = 300, ly = 520;
    B += `<circle cx="${lx + 24}" cy="${ly + 24}" r="150" fill="${wall}" opacity="0.5" filter="url(#tsBlur)"/><circle cx="${lx}" cy="${ly}" r="150" fill="${mix(lit, "#ffffff", 0.5)}" ${sk(3)}/><circle cx="${lx}" cy="${ly}" r="128" fill="${mix(lit, "#ffffff", 0.66)}" opacity="0.8"/><path d="M${lx - 100},${ly - 60} Q${lx - 60},${ly - 108} ${lx},${ly - 112}" stroke="#ffffff" stroke-width="7" fill="none" stroke-linecap="round" opacity="0.7"/>`;
    B += `<circle cx="${lx}" cy="${ly}" r="34" fill="${mix(lit, wall, 0.25)}" ${sk(3)}/><circle cx="${lx}" cy="${ly}" r="14" fill="none" stroke="${INK}" stroke-width="2.4"/><circle cx="${lx - 22}" cy="${ly - 22}" r="3.4" fill="${INK}"/><circle cx="${lx + 22}" cy="${ly + 22}" r="3.4" fill="${INK}"/>`; }
  // the wardrobe top whole in the lower-left corner: lit top face, dark front
  B += `<path d="M-10,1500 L250,1462 L334,1552 L-10,1606 Z" fill="${mix(lit, "#ffffff", 0.28)}" ${sk(3)}/><path d="M-10,1606 L334,1552 L350,${H + 20} L-10,${H + 20} Z" fill="${wall}" ${sk(3)}/><path d="M250,1462 L334,1552" stroke="${INK}" stroke-width="3"/><path d="M20,1520 L240,1488" stroke="#ffffff" stroke-width="5" opacity="0.5" stroke-linecap="round"/>`;
  // the stain with a tide line, and the crack (260 px, 7 px, 2 branches) at (640,860) inside a moon stripe
  const sx = 650, sy = 880;
  B += `<path d="${blob(Array.from({ length: 14 }, (_, i) => { const a = i / 14 * 6.283, r = 120 * (0.82 + 0.36 * hash(i + 600)); return { x: sx + Math.cos(a) * r * 1.15, y: sy + Math.sin(a) * r * 0.8 }; }))}" fill="${wall}" opacity="0.4"/><path d="${blob(Array.from({ length: 14 }, (_, i) => { const a = i / 14 * 6.283, r = 120 * (0.82 + 0.36 * hash(i + 600)); return { x: sx + Math.cos(a) * r * 1.15, y: sy + Math.sin(a) * r * 0.8 }; }))}" fill="none" stroke="#1c2440" stroke-width="3" opacity="0.45" stroke-dasharray="26 8"/>`;
  const crack = [[550, 810], [595, 836], [626, 884], [676, 906], [722, 952], [750, 968]], tip = { x: 750, y: 968 };
  B += `<path d="M${crack.map((q) => q.join(",")).join(" L")}" stroke="#1c2440" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M626,884 l-40,26 l-10,34 M676,906 l18,36 l-4,34" stroke="#1c2440" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  // ONE drop: forms on the crack tip 0 -> 70 px tall (drop 0..0.7), then falls to the lens 70 -> 420 px tall by 0.98
  const cen = { x: 540, y: o.dropY ?? 1000 };   // SOL R1 FIX 26: dropY (1000) = the scene y where the drop ends its fall (shot 42 puts it on the bottom edge of the frame)
  const dropAt = (d) => { if (d <= 0.01) return null; if (d <= 0.7) { const u = ease(d / 0.7); return { x: tip.x, y: tip.y + 40 * u * 0.4, h: lerp(8, 70, u) }; } const u = ease(clamp((d - 0.7) / 0.28), "in"); return { x: lerp(tip.x, cen.x, u * 0.8), y: lerp(tip.y + 18, cen.y, u), h: lerp(70, 420, u ** 1.3) }; };
  const dpt = dropAt(o.drop);
  if (dpt) B += prop("drop", dpt.x, dpt.y, dpt.h / 2.67, { r: 1 }, t);
  // phone glow: a soft radial from the bottom edge (5 stops, no edge)
  const L = `<radialGradient id="tsPhone" cx="0.5" cy="1" r="1" fx="0.5" fy="1"><stop offset="0" stop-color="#a0c8ff" stop-opacity="0.25"/><stop offset="0.25" stop-color="#a0c8ff" stop-opacity="0.17"/><stop offset="0.5" stop-color="#a0c8ff" stop-opacity="0.09"/><stop offset="0.75" stop-color="#a0c8ff" stop-opacity="0.03"/><stop offset="1" stop-color="#a0c8ff" stop-opacity="0"/></radialGradient><circle cx="540" cy="${H}" r="420" fill="url(#tsPhone)" ${scr}/>`;
  return { back: B, light: L, front: "", stain: { x: sx, y: sy }, crackTip: tip, crack: { x: 640, y: 860 } };
}

// ---------------------------------------------------------------- SET 7 roofClose(t, o): the roof underside close-up (screen space, 1080 x 1920, NO camera maths)
// Night-1 attack shots 3, 4, 22, 23, 24, 29 (FIX 1, 2 Dec 2026). Call mood() / lightState() first, defs() once, then:
//   const r = roofClose(t, o);   scene = r.back + (your hand / tongue, clipped with r.clip) + r.front;  then grade(), vignette().
//   o (defaults): gap 0 (0 = closed seam, 0.4 = a 170 x 55 px slit, 1 = a 460 x 320 px torn hole showing the night sky), dip 0 (0..1: the leaves around the gap press
//   down 40 px; the bulge also shows as a soft lobe), dust 0 (0..1 of 14 flakes 8-14 px falling from the gap; falls also at gap 0 from the seam), blood 0 (0..1: a smear
//   on the left torn leaf, 120 px, and a drip streak), eye 0 (0..1: a yellow eye in the slit: iris 46 px, pinpoint pupil, glow 80 px; needs gap > 0), lamp 1 (0..1 warm light
//   from below on the lowest rows), hooks [] (SOL R1 FIX 9: [{ x, y, dx, dy, r }] px: every leaf tip within r px of (x, y) follows the claw, displaced by (dx, dy) with a smooth falloff).
//   Layout: thatch 9 overlapping rows of nipa leaves (scalloped tips down, nipa / nipaS alternating) over y 0..1340, 2 bamboo rafters (60 px) and 1 purlin; the
//   mosquito net top (pale mesh, 2 tie strings up to the purlin) in the bottom 30 %. The gap centre is GX 540, GY 640 (r.hole = { x, y, w, h }).
//   Returns { back, front, clip, hole, GX, GY, holeD }: holeD = the hole polygon path ("" when closed); clip = svg for a clipPath body (the hole + everything below its lower edge): put a hand / tongue that comes down
//   through the gap in <clipPath id="..">r.clip</clipPath>. Deterministic: seeded by hash, animated only by t.
export const ROOF = { GX: 540, GY: 640, bottom: 1340 };
export function roofClose(t, o = {}) {
  const gap = clamp(o.gap ?? 0), dip = clamp(o.dip ?? 0), dust = clamp(o.dust ?? 0), blood = clamp(o.blood ?? 0), eye = clamp(o.eye ?? 0), lamp = clamp(o.lamp ?? 1), hooks = o.hooks ?? [];
  const { GX, GY } = ROOF, hw = gap <= 0 ? 0 : gap <= 0.4 ? lerp(40, 170, gap / 0.4) : lerp(170, 460, (gap - 0.4) / 0.6), hh = gap <= 0 ? 0 : gap <= 0.4 ? lerp(10, 55, gap / 0.4) : lerp(55, 320, (gap - 0.4) / 0.6);
  const pull = (x, y) => dip * 40 * Math.exp(-(((x - GX) / 250) ** 2 / 2 + ((y - GY) / 230) ** 2 / 2));   // px a leaf point sinks near the gap
  const id = (k) => `rc${k}${UID++}`;
  let B = `<rect width="${W}" height="${H}" fill="#1a1020"/>`;
  // ---- thatch rows, drawn bottom row first so each upper row's tips hang over the one below
  const rows = 9, sp = 96;
  for (let i = rows - 1; i >= 0; i--) {
    const yb = -12 + i * 150, nCol = Math.ceil((W + 200) / sp);
    B += `<rect x="-20" y="${n(yb)}" width="${W + 40}" height="120" fill="${M.nipaS}"/>`;
    for (let k = 0; k < nCol; k++) {
      const sd = i * 61 + k, x = -80 + k * sp + (i % 2) * sp / 2 + jit(sd, 5), L = 176 + jit(sd + 0.3, 14), tx0 = x + jit(sd + 0.6, 12) + 8, ty = yb + L;
      let tx = tx0, dy = pull(tx0, ty), ty2 = ty + dy;
      for (const hk of hooks) { const dd = Math.hypot(tx0 - hk.x, ty2 - hk.y), w0 = clamp(1 - dd / hk.r), w = w0 * w0 * (3 - 2 * w0); tx += hk.dx * w; ty2 += hk.dy * w; }
      if (hooks.length) dy = ty2 - ty;   // SOL R1 FIX 9: a hooked leaf tip follows the claw (the hand's pull vector, smooth falloff); no hooks = as before
      const mx = (x + tx) / 2;
      const lit = (i / (rows - 1)) ** 1.2, col = mix((k + i) % 2 ? M.nipa : M.nipaS, "#e0903c", 0.6 * lit * lamp), pth = `M${n(x - sp / 2 - 3)},${n(yb)} L${n(x + sp / 2 + 3)},${n(yb)} L${n(x + sp / 2 - 6 + (tx - x) * 0.3)},${n(yb + L * 0.62 + dy * 0.5)} L${n(tx)},${n(ty2)} L${n(x - sp / 2 + 6 + (tx - x) * 0.3)},${n(yb + L * 0.62 + dy * 0.5)} Z`;
      B += `<path d="${pth}" fill="${INK}" opacity="0.4" transform="translate(3,9)"/>`;
      B += `<path d="M${n(x - sp / 2 - 3)},${n(yb)} L${n(x + sp / 2 + 3)},${n(yb)} L${n(x + sp / 2 - 6 + (tx - x) * 0.3)},${n(yb + L * 0.62 + dy * 0.5)} L${n(tx)},${n(ty2)} L${n(x - sp / 2 + 6 + (tx - x) * 0.3)},${n(yb + L * 0.62 + dy * 0.5)} Z" fill="${col}" stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-opacity="0.75"/>`;
      if ((k + i) % 2 === 0) B += `<path d="M${n(x + 4)},${n(yb + 14)} L${n(tx)},${n(ty2 - 6)}" stroke="#ffb45a" stroke-width="3" opacity="${n(0.35 * (0.3 + 0.7 * lamp) * (0.4 + 0.6 * i / (rows - 1)))}" fill="none" stroke-linecap="round"/>`;
    }
  }
  // ---- 2 rafters (60 px) and 1 purlin, in front of the leaves
  const tube2 = (x0, y0, x1, y1, w, seed) => {
    const a = Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI, Ln = Math.hypot(x1 - x0, y1 - y0);
    let s = `<g transform="translate(${n(x0)},${n(y0)}) rotate(${n(a)})"><rect x="0" y="${n(-w / 2)}" width="${n(Ln)}" height="${w}" fill="${M.bamboo}" ${sk(4)}/><rect x="0" y="${n(w * 0.05)}" width="${n(Ln)}" height="${n(w * 0.38)}" fill="${M.bambooS}" opacity="0.9"/>`;
    for (let j = 1; j * 230 < Ln; j++) s += `<path d="M${n(j * 230 + jit(seed + j, 18))},${n(-w / 2)} L${n(j * 230 + jit(seed + j, 18))},${n(w / 2)}" ${sk(3)} fill="none"/>`;
    return s + `</g>`;
  };
  B += tube2(150, -40, 205, 1400, 60, 3) + tube2(935, -40, 880, 1400, 60, 8) + tube2(-40, 1008, 1120, 996, 44, 13);
  // ---- light: dark at the top, the lamp's amber on the lowest rows
  const gd = id("g"), ga = id("g");
  B += `<linearGradient id="${gd}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${ROOF.bottom}"><stop offset="0" stop-color="#1a1020" stop-opacity="0.82"/><stop offset="0.55" stop-color="#1a1020" stop-opacity="0.28"/><stop offset="1" stop-color="#1a1020" stop-opacity="0"/></linearGradient>`
    + `<linearGradient id="${ga}" gradientUnits="userSpaceOnUse" x1="0" y1="${ROOF.bottom * 0.35}" x2="0" y2="${ROOF.bottom + 40}"><stop offset="0" stop-color="#ff9a24" stop-opacity="0"/><stop offset="1" stop-color="#ff9a24" stop-opacity="${n(0.35 * lamp)}"/></linearGradient>`
    + `<rect width="${W}" height="${ROOF.bottom + 40}" fill="url(#${gd})"/><rect width="${W}" height="${ROOF.bottom + 40}" fill="url(#${ga})" style="mix-blend-mode:screen"/>`;
  // the soft lobe where the leaves bulge down
  if (dip > 0.02) B += `<ellipse cx="${GX}" cy="${n(GY + 40 * dip)}" rx="250" ry="${n(130 + 60 * dip)}" fill="#ff9a24" opacity="${n(0.16 * dip * (0.5 + 0.5 * lamp))}" filter="url(#tsBlur)"/>`;
  // ---- the room below the thatch and the net top (pale mesh, 2 tie strings up to the purlin)
  const nid = id("n");
  B += `<rect y="${ROOF.bottom + 10}" width="${W}" height="${H - ROOF.bottom - 10}" fill="#1a1020"/>`
    + `<radialGradient id="${nid}" cx="0.12" cy="0.6" r="0.9"><stop offset="0" stop-color="#ff9a24" stop-opacity="${n(0.38 * lamp)}"/><stop offset="1" stop-color="#ff9a24" stop-opacity="0"/></radialGradient><rect y="${ROOF.bottom}" width="${W}" height="${H - ROOF.bottom}" fill="url(#${nid})"/>`;
  const netTop = `M-60,${H + 20} L-60,1620 Q-20,1410 300,1388 Q540,1372 780,1388 Q1100,1410 1140,1620 L1140,${H + 20} Z`;
  B += `<path d="${netTop}" fill="#e8f0f8" opacity="0.26"/><path d="${netTop}" fill="url(#tsMesh)"/><path d="${netTop}" fill="url(#tsMesh)"/>`
    + `<path d="M-20,1560 Q-6,1420 300,1396 Q540,1380 780,1396 Q1086,1420 1100,1560" fill="none" stroke="#ffffff" stroke-width="4" opacity="0.5" stroke-linecap="round"/>`
    + `<path d="M420,1392 Q470,1200 490,1000 M660,1392 Q610,1200 590,1000" fill="none" stroke="#f4f8ff" stroke-width="4" opacity="0.7" stroke-linecap="round"/>`
    + `<circle cx="490" cy="1000" r="7" fill="#f4f8ff" opacity="0.8"/><circle cx="590" cy="1000" r="7" fill="#f4f8ff" opacity="0.8"/>`;
  // ---- the hole
  const hole = [];
  if (gap > 0) {
    const N = 22;
    for (let k = 0; k < N; k++) {
      const a = k / N * Math.PI * 2, tooth = k % 2 ? 1.12 + jit(k + 40, 0.07) : 0.9 + jit(k + 70, 0.06), tear = gap > 0.45 ? tooth : 1 + (tooth - 1) * 0.35;
      hole.push({ x: GX + Math.cos(a) * hw / 2 * tear, y: GY + 10 * dip + Math.sin(a) * hh / 2 * tear });
    }
  }
  const holeD = hole.length ? lineD(hole, true) : "";
  if (hole.length) {
    const sid = id("s"), cl = id("c");
    B += `<clipPath id="${cl}"><path d="${holeD}"/></clipPath><path d="${holeD}" fill="${M.sky1}"/><g clip-path="url(#${cl})"><radialGradient id="${sid}"><stop offset="0" stop-color="${M.rim}" stop-opacity="0.35"/><stop offset="1" stop-color="${M.rim}" stop-opacity="0"/></radialGradient>`
      + `<ellipse cx="${GX + 40}" cy="${GY}" rx="${n(hw * 0.7)}" ry="${n(hh * 0.8)}" fill="url(#${sid})"/>`
      + Array.from({ length: 9 }, (_, i) => star4(GX + (hash(i + 300) - 0.5) * hw * 0.8, GY + (hash(i + 320) - 0.5) * hh * 0.7, 2 + 4 * hash(i + 340), "#fff6e0", 0.4 + 0.5 * hash(i + 360))).join("");
    if (eye > 0.02) {   // the yellow eye in the slit: glow 80 px, iris 46 px, pinpoint pupil
      const eid = id("e"), ey = GY + 10 * dip, op = n(eye);
      B += `<radialGradient id="${eid}"><stop offset="0" stop-color="#ffd84a" stop-opacity="0.55"/><stop offset="1" stop-color="#ffd84a" stop-opacity="0"/></radialGradient><circle cx="${GX}" cy="${n(ey)}" r="80" fill="url(#${eid})" opacity="${op}"/>`
        + `<ellipse cx="${GX}" cy="${n(ey)}" rx="23" ry="${n(Math.min(23, hh / 2 + 4))}" fill="#e8b820" stroke="#a87a10" stroke-width="3" opacity="${op}"/><ellipse cx="${GX}" cy="${n(ey)}" rx="3" ry="${n(Math.min(11, hh / 2))}" fill="#120a12" opacity="${op}"/><circle cx="${GX - 8}" cy="${n(ey - 6)}" r="3.4" fill="#fff6a8" opacity="${op}"/>`;
    }
    B += `</g>`;
  } else {
    B += `<path d="M${GX - 100},${GY + 2} Q${GX - 50},${GY - 8} ${GX},${GY + 3} Q${GX + 55},${GY + 12} ${GX + 100},${GY} " stroke="#0a0510" stroke-width="8" fill="none" stroke-linecap="round" opacity="0.95"/><path d="M${GX - 100},${GY - 5} Q${GX - 50},${GY - 15} ${GX},${GY - 4} Q${GX + 55},${GY + 5} ${GX + 100},${GY - 7}" stroke="${M.rim}" stroke-width="3.5" fill="none" opacity="0.6"/>`;
  }
  // ---- front: torn leaf edge (teal rim on the tips), hanging leaf ends, blood, dust
  let F = "";
  if (hole.length) {
    F += `<path d="${holeD}" fill="none" stroke="${M.rim}" stroke-width="5" stroke-linejoin="round" opacity="${n(0.55 + 0.4 * gap)}"/>`;
    for (let k = 1; k < hole.length; k += 2) { const p = hole[k], q = hole[(k + 1) % hole.length]; F += `<path d="M${pt(p)} L${pt(q)}" stroke="${M.rim}" stroke-width="7" stroke-linecap="round" opacity="0.8"/>`; }
    // leaf ends hanging from the upper edge into the hole (grow with the gap), nipa colours, rim on the tips
    const hang = [[-0.32, 0.55], [-0.12, 0.8], [0.14, 0.62], [0.34, 0.5]];
    hang.forEach(([fx, fl], i) => {
      const bx = GX + fx * hw, by = GY + 10 * dip - hh / 2 * Math.sqrt(Math.max(0, 1 - fx * fx / 0.25)) - 6, len = (30 + 90 * fl) * gap * (0.6 + 0.4 * gap), w = 26 + 8 * hash(i + 400);
      if (len < 10) return;
      F += `<path d="M${n(bx - w / 2)},${n(by)} L${n(bx + w / 2)},${n(by)} L${n(bx + 5 + jit(i + 420, 6))},${n(by + len)} Z" fill="${i % 2 ? M.nipa : M.nipaS}" stroke="${INK}" stroke-width="2" stroke-opacity="0.5"/><path d="M${n(bx + 5)},${n(by + len - 14)} L${n(bx + 5)},${n(by + len)}" stroke="${M.rim}" stroke-width="5" stroke-linecap="round" opacity="0.8"/>`;
    });
  }
  if (blood > 0.02) {
    const bx = GX - hw / 2 - 14, by = GY - 20, r = "#a3122e", rr = mix(r, M.nipaS, 0.2);
    F += `<path d="M${n(bx + 6)},${n(by - 50)} Q${n(bx - 16)},${n(by - 10)} ${n(bx + 2)},${n(by + 18)} Q${n(bx + 16)},${n(by + 45)} ${n(bx - 4)},${n(by + 70)}" stroke="${rr}" stroke-width="${n(16 * blood)}" fill="none" stroke-linecap="round" opacity="${n(0.9 * blood)}"/>`
      + `<path d="M${n(bx - 6)},${n(by + 40)} L${n(bx - 10)},${n(by + 40 + 95 * blood)}" stroke="${rr}" stroke-width="5" stroke-linecap="round" opacity="${n(0.85 * blood)}"/><ellipse cx="${n(bx - 10)}" cy="${n(by + 44 + 95 * blood)}" rx="5" ry="8" fill="${rr}" opacity="${n(0.85 * blood)}"/>`;
  }
  const nd = Math.round(14 * dust);
  for (let i = 0; i < nd; i++) {
    const ph = ((t * (0.22 + 0.2 * hash(i + 200)) + hash(i + 210)) % 1 + 1) % 1, sz = 8 + 6 * hash(i + 220), spread = Math.max(120, hw * 0.8);
    const x = GX + (hash(i + 230) - 0.5) * spread + Math.sin(t * 2 + i * 1.7) * 16, y = GY + hh / 2 * 0.6 + ph * 780, op = Math.sin(Math.PI * Math.min(1, ph * 1.15)) * 0.9;
    F += `<rect x="${n(-sz / 2)}" y="${n(-sz / 4)}" width="${n(sz)}" height="${n(sz / 2)}" rx="2" fill="${mix(M.nipa, "#fff0d8", 0.35)}" opacity="${n(op)}" transform="translate(${n(x)},${n(y)}) rotate(${n(t * 110 * (hash(i + 240) - 0.5) + i * 40)})"/>`;
  }
  const clip = `<path d="M-40,${n(GY + hh / 2 + 4 + 10 * dip)} L${W + 40},${n(GY + hh / 2 + 4 + 10 * dip)} L${W + 40},${H + 40} L-40,${H + 40} Z"/>${holeD ? `<path d="${holeD}"/>` : ""}`;
  return { back: B, front: F, clip, hole: { x: GX, y: GY + 10 * dip, w: hw, h: hh }, GX, GY, holeD };
}
