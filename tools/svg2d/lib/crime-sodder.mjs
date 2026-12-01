// SomeOnesCrime ep 6, "The Sodder children" (Fayetteville, West Virginia, Christmas Eve 1945): set + prop + people design in
// the old hand-inked cel look (Fable design, 30 Nov 2026). Brief: storyboards/series/crime/sodder/SHOTS.md (S01a-S27).
// Architecture = ./crime-walls.mjs (the shared 3D helpers below are lifted from it): kit ./oldcel.mjs (ink) + ./oldcel3d.mjs
// (pinhole 3D) + ./crime-hk-rooms.mjs (lit-room kit) + ./limbs.mjs (attachedArm: EVERY hand in this file is drawn through
// arm() / arm2(), from a shoulder point or a frame edge, + small nails) + the channel cat (the Witness, on the porch).
// Every 3D set is fn(K, t, o) -> SVG for camera K = mkCam(C, T, f3); every close-up is fn(t, o) -> SVG in frame px
// (1080 x 1920) with its own 2D camera (o.cam = { x, y, z }: the frame point (x, y) goes to the centre, zoom z).
// Deterministic: seeds + h2() hashes + t only. NO LETTERING anywhere except the back of the photo (S26, photoClose flip > 0.5):
// "Louis Sodder" / "I love brother Frankie" / "Ilil Boys" / "A90132 or 35" in a stroke-drawn 1960s hand (script()).
// Life: setTime(t) (shot() sets it) drives blinks, breathing, eye darts, hair + robe-belt sway per person; sets: flame
// flicker, layered smoke ropes, snow, curtain sway, the clock's pendulum + second hand, bulb twinkle, embers.
// Night = deep blue with warm lamp / orange fire pools, never black.
//
// PEOPLE (cards, design px, feet at y 0, MPP = 0.0021 m/px; fig() rig: shoes -> legs / skirt -> torso -> neck -> head):
//   jennie (about 40; o.wear "robe" quilted rose robe over a nightgown | "apron" green dress + mustard cardigan + flowered
//   apron | "coat" dawn | "old" 1960s black dress, grey bun), george (o.wear "night" henley + braces hanging | "day" plaid
//   work shirt + braces; o.cut = the dark red stain on the torn sleeve), marion 19, maurice 14, martha 12, louis 9 (THE
//   PLANT: cowlick + gap-tooth grin), jennieJr 8, betty 5, john / georgeJr (the sons who got out), man (fedora + overcoat,
//   the face in the brim's shadow, e.talk moves the mouth), young (the man in the photo: Louis's cowlick + grin, grown).
//   Common opts: pose "stand" | "sit" (on the floor) | "walk" (walk = phase), back, e { look, blink, lid, mouth "line" |
//   "smile" | "grin" | "o" | "open" | "tight", brow -1..1, shock, fire 0..1 (orange light from below) }, arms [l, r]
//   ("down" | { to: [x, y], elbow, pose, bend }), reachW / armsW (world points, in a set's people list), fire (0..1 body
//   under-light), blur (px), dark.
// WORLDS (metres, x right, y up, z into the set):
//   DOWN (down3): the hall x -1..1, z 0..5 (front door at z 0, the stairs along the right wall from z 1.4 up to the
//     gallery at y 2.6, the WALL PHONE on the left wall at z 3.25, the lamp table at z 0.75, five doors on the gallery)
//     + the parlor x -5.2..-1, z 0..4.6 through the wide doorway (z 1.6..3.0): the tree at DOWN.tree, the window on the
//     back wall, the coal heater on the left wall, the rag rug + the toys.
//   BED (bed3): Jennie's room x -1.8..1.8, z 0..3.4: the iron bed (head at the back wall), the nightstand + wind-up clock,
//     the window on the right wall, the door on the back wall right.
//   HOUSE (house3): the farmhouse outside, facade z 0 (x -5..5), porch in front, the side wall x 5 (THE LADDER STRIPE at
//     HOUSE.stripe), rain barrel, the telephone pole, the road at z -11. state "calm" | "fire" | "ash" (dawn) | "oct".
// Close-ups: truckClose (S16), climbClose (S17), barrelClose (S18), ashClose (S20), poleClose (S21), kitchenClose (S25),
//   photoClose (S26 / S27), lineup (the cast).
//
// SHOTS: CAMS[id] = { set, from: { C, T, f3 }, to, o } (3D) or { set, o: { cam: (u) => ({ x, y, z }) } } (close-ups);
// shot(id, u, t, over, which) draws shot id at camera progress u (0..1, linear: ease it in the board; every preset's camera
// moves over the whole u range) and time t. over = option overrides (a [a, b] number pair is lerped by u, a function
// (u, t) -> value is called; over.cam = { C, T, f3 } (3D) or { x, y, z } (close-up) replaces the camera).
// Override keys per shot (defaults keyed on u / t):
//   S01a  hall fire, Jennie at the wall phone: hook (0..1 the hook pressed; default rattles from t 0.3), flame (0..1 fire light),
//         fireSide (0..1 the orange spill + the foreground flames at the right edge), stairFlame, smoke (0..1), sparks, e (her face)
//   S01b  the same set, close on the hook: hook, sparks (0..1)
//   S02   flame (0..1 how far up the stairs the fire has climbed; default 0.35 -> 1), smoke, truck (false hides the toy)
//   S02b  close on the toy truck on its step as the flames reach it: flame (default 0.12 -> 0.7), smoke, sparks
//   S03b  close on George's face shouting up, orange-lit (camera from the house side): people
//   S04b  close on Betty lifting the doll over her head: lift (0..1), people
//   S03   house fire: people (George, back to us, hands cupped), burn (0..1), breath
//   S04   parlor eve: people (u, t) (Marion hands the doll down, Betty lifts it, LOUIS grins at the lens with the truck); lift (Betty's doll 0..1)
//   S05   people (the five on the rug, Jennie in the doorway: nod 0..1, leave 0..1 = she walks off to the hall), cat
//   S06   hall night: ring (0..1 the bells shake; default on), jennieAt (0..1 her walk down the hall; default = u)
//   S07   close on Jennie: e (default a frown that deepens), ring 0
//   S08a  the lamp (lamp 0..1)   S08b the curtains (curtain = open share 0..1, snow)   S08c door (0..1 of 90 deg; default ajar 0.035 + a breath of wind)
//   S09   turn (0..1 the lock's thumb-turn; default turns at u 0.25-0.6), hand (false hides her arm)
//   S10   bedroom night: eyes (1 open .. 0 shut; default open), up 0
//   S11a  house calm night: ball (0..1 the dark round thing: lands at 0, bounces, rolls to the gutter at 1; null = none)
//   S11b  eyes (default snap open at u 0.12)     S12 eyes (default close over u 0.3..0.8)
//   S13   smoke (0..1 under the door + filling), up (0..1 she bolts upright; default at u 0.55)
//   S14a  house fire: people (the family), burn      S14b stairs: flame 1
//   S15   people (George, back to us, both palms on the stripe; pat 0..1), ladder (true = the ladder still there)
//   S16   truckClose: choke (0..1 pull), key (0..1), shake (0..1 the starter grinding), e
//   S17   climbClose: punch (0..1 the fist through the pane; default at u 0.45), glass (0..1 spray)
//   S18   barrelClose: knock (0..1 hands down on the ice)        S19 house ash dawn: people (Jennie), truck (0..1 the fire truck arriving)
//   S20   ashClose: sift (0..1)     S21 poleClose: swing     S22 / S23 house oct: people, point (0..1 his arm comes up), talk (0..1)
//   S24   house fire, road: car (0..1 the sedan's pass; default = u), faces (0..1)
//   S25   kitchenClose: open (0..1 the flap), slide (0..1 the photo out)     S26 photoClose: flip (0 face .. 1 back; default at u 0.42-0.6)
//   S27d  detectiveClose (profile, sideFig): read / tuck / go (0..1): he reads the print, slides it into his hip pocket, walks behind his car and out
//   S08c / S09 latchClose: gap, bolt, hand (the door's latch insert). sideFig(o) = a profile figure (people: { side: 1 | -1 })
//   S27   photoClose alone: 1 (the print by itself, after the last word), flip 0, a push to the eyes
//   S27m  Louis, 9, grinning: opens matched to S27's last frame (eyes, grin, cowlick), then widens to the toy truck
//   round-3 presets: S04m (the doll handed down), S06b (Jennie off the stairs to the phone), S16b / S16c (starterClose truck 0 / 1)
import { PAL, n, lerp, clamp, mix, rng, pp, ell, g, ink, fine, shape, poly, tube, dots, glint, setInk, smooth } from "./oldcel.mjs";
import { mkCam, toCam, scrK, proj, P3, L3, onScr, pth, h2, cen, vsub, vdot, vnorm, vadd, vcross, face3, card } from "./oldcel3d.mjs";
import * as R from "./crime-hk-rooms.mjs";
import { arm as wlArm, witnessCat } from "./crime-walls.mjs";
import { rootPoint } from "./limbs.mjs";
export { mkCam };
PAL.ink = "#241a24";   // this episode: a warm plum-black ink (process-local, set after the imports so it wins)
export const SC = {
  paper: "#ead9b2", paperH: "#d9dcc0", flower: "#b8506a", leaf: "#5a7a4a", pine: "#b9824e", pineD: "#8a5a36", trim: "#efe6d0", ceil: "#eee4cc",
  floor: "#a8703f", floorD: "#855030", clap: "#e4e2dc", clapD: "#b9b8b6", roof: "#5a5c68", brick: "#9a4a3a", snow: "#eef2fb", snowS: "#b4c2e4",
  skin: "#f0bf9f", fire: "#ff8a2a", fireH: "#ffd24a", fireD: "#e8401c", smoke: "#6a6488", smokeH: "#b8b2cc", night: "#232a5c",
  robe: "#b8627a", robeT: "#f2e2cc", gown: "#f4efe4",
};
const SK = SC.skin;
export const MODES = {
  eve: { hot: "#ffd690", dark: "#4a3a6a", amb: 0.1, grade: "#6a5890", amt: 0.2, glow: "#ffb35a" },
  night: { hot: "#ffd890", dark: "#232e6a", amb: 0.05, grade: "#4a5cb0", amt: 0.7, glow: "#ffb35a" },
  fire: { hot: "#ffa050", dark: "#2e2c6c", amb: 0.06, grade: "#5a4ea6", amt: 0.5, glow: "#ff8a3a" },
  out: { hot: "#dfe8ff", dark: "#27336c", amb: 0.16, grade: "#4a5cb0", amt: 0.4, glow: "#ffb35a" },
  fireOut: { hot: "#ffc078", dark: "#2a3470", amb: 0.12, grade: "#4a55aa", amt: 0.36, glow: "#ff8a3a" },
  dawn: { hot: "#f4f6ff", dark: "#56648e", amb: 0.3, grade: "#8a98c4", amt: 0.2, glow: "#ffffff" },
  oct: { hot: "#fff0c8", dark: "#6a4c48", amb: 0.24, grade: "#8a7a8a", amt: 0.05, glow: "#ffd08a" },
};
let TT = 0;
const PI = Math.PI;
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const ramp = (v, a, b) => clamp((v - a) / (b - a));
const lerp3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
const vscale = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const pxAt = (K, p) => { const c = toCam(K, p); return c[2] > 0.25 ? K.f3 / c[2] : 0; };
const circ3 = (Cn, U, V, r, k = 18, ry = r) => Array.from({ length: k }, (_, i) => { const a = i / k * 2 * PI; return vadd(vadd(Cn, U, Math.cos(a) * r), V, Math.sin(a) * ry); });
const sortB = (a, b) => [[Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.min(a[2], b[2])], [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.max(a[2], b[2])]];
const cp = (x, y, r) => `M${n(x - r)},${n(y)}a${n(r)},${n(r)} 0 1,0 ${n(2 * r)},0a${n(r)},${n(r)} 0 1,0 ${n(-2 * r)},0Z`;
const op_ = (svg, o) => svg.replace("<path", `<path opacity="${o}"`);

// ================================================================ shared 3D helpers
let WID = 0, DEPTH = 0;
const uid = (p) => `sd${p}${WID++}`;
const enter = () => { if (DEPTH++ === 0) WID = 0; };
const leave = (s) => { DEPTH--; return s; };
function bin(K) {
  const it = [];
  return {
    add(p, svg, bias = 0) { if (svg) it.push([toCam(K, p)[2] + bias, svg]); },
    card(c, bias = 0) { if (c) it.push([c.z + bias, c.svg]); },
    put(z, svg) { if (svg) it.push([z, svg]); },
    out() { return it.sort((a, b) => b[0] - a[0]).map((x) => x[1]).join(""); },
  };
}
const ink3 = R.ink3;
const Lt = (mode, pos, o = {}) => R.light(pos, { R: 2.2, k: 1, amb: MODES[mode].amb, hot: MODES[mode].hot, dark: MODES[mode].dark, gr: 420, ...o });
const fq = (K, Ls, P, nr, col, seed, o = {}) => face3(K, P, o.flat ? col : R.tone(Ls, col, P, nr), { seed, nr: o.cull === false ? null : nr, w: o.w ?? 2.4, line: o.line ?? true });
const bx = (K, Ls, a, b, col, seed, o = {}) => R.boxL(K, Ls, ...sortB(a, b), col, seed, { w: o.w ?? 2.4, ...o });
// oriented slab (door leaf, tilted hatch): corner O, edges U, V, Wv; faces culled + sorted
function slab(K, Ls, O, U, V, Wv, col, seed, o = {}) {
  const c = vadd(vadd(vadd(O, U, 0.5), V, 0.5), Wv, 0.5), F = [[O, V, Wv], [vadd(O, U), V, Wv], [O, U, Wv], [vadd(O, V), U, Wv], [O, U, V], [vadd(O, Wv), U, V]];
  return F.map(([A, e1, e2], i) => { const P = [A, vadd(A, e1), vadd(vadd(A, e1), e2), vadd(A, e2)]; let nr = vnorm(vcross(e1, e2)); if (vdot(nr, vsub(cen(P), c)) < 0) nr = nr.map((v) => -v); return [toCam(K, cen(P))[2], fq(K, Ls, P, nr, (o.cols && o.cols[i]) || col, seed + i, o), P, nr]; })
    .sort((a, b) => b[0] - a[0]).map((f) => f[1]).join("");
}
// light -> brightness for flat cards (people, small props) so they sit in the room light; never below 0.62 (faces read)
const litK = (Ls, p, lo = 0.62) => clamp(0.52 + 0.62 * R.lum(Ls, p, null), lo, 1.1);
const dimG = (svg, k) => (Math.abs(k - 1) < 0.02 ? svg : `<g style="filter:brightness(${n(k * 100) / 100})">${svg}</g>`);
let AK = 1;   // design px per screen px inside the card being built (keeps the arm ink as thick as the rest)
const cardAt = (S, K, Ls, pos, mpp, build, bias = 0, o = {}) => { const k = o.lit ?? (Ls ? litK(Ls, vadd(pos, [0, 1.1, 0]), o.lo) : 1); const c = card(K, pos, mpp, (S_, kk) => { AK = clamp(1 / kk, 0.3, 5); const s = build(S_, kk); AK = 1; return dimG(s, k); }, o); S.card(c, bias); return c; };
const decalAt = (S, K, Ls, O, U, V, mpp, build, bias = 0, o = {}) => { const d = R.decal(K, O, U, V, mpp, build, o); if (d) S.add(O, Ls ? dimG(d.svg, litK(Ls, O, o.lo ?? 0.55)) : d.svg, bias); };
// screen projection of world point p into the design px of a card standing at pos (for an arm that must reach p)
const toCardPx = (K, pos, mpp, p) => { const a = proj(K, pos), b = proj(K, p), c = toCam(K, pos); if (!a || !b) return null; const k = K.f3 / c[2] * mpp; return [(b[0] - a[0]) / k, (b[1] - a[1]) / k]; };
// the grade: multiply everywhere except hard rings round the lights (+ a soft glow there)
function grade(K, Ls, mode, amt, holes = []) {
  const M = MODES[mode] || MODES.day; amt = amt ?? M.amt; if (amt <= 0) return "";
  const lights = R.gradeLights(K, Ls.filter((L) => L.k > 0.3)), id = uid("gr"); let mask = `<mask id="${id}"><rect width="1080" height="1920" fill="#fff"/>`, gl = "";
  lights.forEach((L, i) => { [[1.0, 0.3], [0.66, 0.6], [0.38, 1]].forEach(([rr, o], j) => { mask += shape(ell(L.x, L.y, L.r * rr, L.r * rr * 0.92, 18), "#000", { seed: 24000 + i * 7 + j, jit: L.r * 0.02, line: false }).replace("/>", ` opacity="${n(o * L.k)}"/>`); }); gl += shape(ell(L.x, L.y, L.r * 0.36, L.r * 0.33, 14), M.glow, { seed: 24050 + i, jit: L.r * 0.02, line: false }).replace("/>", ` opacity="${n(0.2 * L.k)}" style="mix-blend-mode:soft-light"/>`); });
  for (const [p, rM] of holes) { const c = toCam(K, p); if (c[2] < 0.3) continue; const q = proj(K, p), r = rM * K.f3 / c[2]; mask += `<ellipse cx="${n(q[0])}" cy="${n(q[1])}" rx="${n(r)}" ry="${n(r * 1.3)}" fill="#000" opacity="0.9" filter="blur(${n(r * 0.25)}px)"/>`; }
  return `<defs>${mask}</mask></defs><rect width="1080" height="1920" fill="${mix("#ffffff", M.grade, clamp(amt))}" mask="url(#${id})" style="mix-blend-mode:multiply"/>` + gl;
}
const halo = (x, y, r, col, k = 1, seed = 1) => [[1, 0.1], [0.62, 0.16], [0.34, 0.26]].map(([rr, op], j) => shape(ell(x, y, r * rr, r * rr * 0.92, 18), col, { seed: seed + j, jit: r * 0.02, line: false }).replace("/>", ` opacity="${n(op * k)}" style="mix-blend-mode:screen"/>`)).join("");
const halo3 = (K, p, rM, col, k = 1, seed = 1) => { const c = toCam(K, p); if (c[2] < 0.3) return ""; const q = proj(K, p); return halo(q[0], q[1], clamp(rM * K.f3 / c[2], 6, 1400), col, k, seed); };
function beam3(K, from, to, r, col = "#eef2ff", op = 0.24) {
  const a = proj(K, from), c = toCam(K, to); if (!a || c[2] < 0.3) return "";
  const b = proj(K, to), rr = clamp(r * K.f3 / c[2], 10, 900), ang = Math.atan2(b[1] - a[1], b[0] - a[0]), nx = -Math.sin(ang), ny = Math.cos(ang);
  const wedge = pp(a[0] + nx * 6, a[1] + ny * 6, b[0] + nx * rr, b[1] + ny * rr, b[0] - nx * rr, b[1] - ny * rr, a[0] - nx * 6, a[1] - ny * 6);
  return `<path d="${pth(wedge)}Z" fill="${col}" opacity="${n(op * 0.5)}" style="mix-blend-mode:screen"/>` + [[1, 0.35], [0.6, 0.5]].map(([k, o_], j) => shape(ell(b[0], b[1], rr * k, rr * k * 0.8, 16), col, { seed: 777 + j, jit: rr * 0.03, line: false }).replace("/>", ` opacity="${n(op * o_ * 2)}" style="mix-blend-mode:screen"/>`)).join("");
}
// many world segments -> one stroked path (grout, seams, clapboard, joints)
function segs3(K, S, col, wM, op = 1) {
  let d = "", zs = 0, k = 0;
  for (const [a, b] of S) { const l = L3(K, a, b); if (!l) continue; if (Math.max(l[0][0], l[1][0]) < -50 || Math.min(l[0][0], l[1][0]) > 1130 || Math.max(l[0][1], l[1][1]) < -50 || Math.min(l[0][1], l[1][1]) > 1970) continue; d += `M${n(l[0][0])},${n(l[0][1])}L${n(l[1][0])},${n(l[1][1])}`; zs += Math.max(0.3, toCam(K, lerp3(a, b, 0.5))[2]); k++; }
  return d ? `<path d="${d}" fill="none" stroke="${col}" stroke-width="${n(clamp(wM * K.f3 / (zs / k), 0.6, 5))}" stroke-linecap="round" opacity="${op}"/>` : "";
}
// small flowers on wallpaper (screen-space sprigs at projected grid points, multiplied so the light pools show through)
function sprigs(K, Fr, u0, u1, y0, y1, d, o = {}) {
  const sp = o.sp || 0.2; let dp = "", dl = "";
  for (let j = 0, y = y0 + sp * 0.5; y < y1 - 0.03; y += sp, j++) for (let u = u0 + (j % 2 ? sp * 0.5 : 0.08); u < u1 - 0.03; u += sp) {
    const c = toCam(K, Fr.P(u, y, d)); if (c[2] < 0.3) continue; const q = scrK(K, c); if (q[0] < -30 || q[0] > 1110 || q[1] < -30 || q[1] > 1950) continue;
    const r = clamp(0.011 * K.f3 / c[2], 0.7, 12); for (let k = 0; k < 4; k++) { const a = k * PI / 2 + 0.5; dp += cp(q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r, r * 0.62); }
    dl += `M${n(q[0] + r * 0.4)},${n(q[1] + r)}q${n(r * 0.5)},${n(r * 1.2)} ${n(r * 1.7)},${n(r * 1.2)}`;
  }
  const lw = n(clamp(0.004 * K.f3 / 2, 0.6, 3));
  return (dp ? `<path d="${dp}" fill="${o.col || SC.flower}" opacity="0.55" style="mix-blend-mode:multiply"/>` : "") + (dl ? `<path d="${dl}" fill="none" stroke="${o.leaf || SC.leaf}" stroke-width="${lw}" opacity="0.55"/>` : "");
}

// ================================================================ ROOM SHELL (every interior is a box: x0..x1, z0..z1, floor y0, ceiling Y)
// walls: 0 back (z1, faces -z), 1 front (z0, faces +z), 2 left (x0, faces +x), 3 right (x1, faces -x); u runs along U.
const wallsOf = (Rm) => { const { x0, x1, z0, z1 } = Rm, y = Rm.y0 || 0; return [
  { O: [x0, y, z1], U: [1, 0, 0], n: [0, 0, -1], w: x1 - x0 }, { O: [x1, y, z0], U: [-1, 0, 0], n: [0, 0, 1], w: x1 - x0 },
  { O: [x0, y, z0], U: [0, 0, 1], n: [1, 0, 0], w: z1 - z0 }, { O: [x1, y, z1], U: [0, 0, -1], n: [-1, 0, 0], w: z1 - z0 }]; };
const FrW = (W) => ({ P: (u, y, d = 0) => vadd(vadd(vadd(W.O, W.U, u), [0, y - W.O[1], 0]), W.n, d), n: W.n, U: W.U, w: W.w });
const seen = (K, W, p) => vdot(W.n, vsub(K.C, p)) > 0;
function cutWall(w, y0, y1, holes) { const hs = holes.slice().sort((a, b) => a[0] - b[0]), out = []; let u = 0; for (const [a, b, c, d] of hs) { if (a > u + 0.001) out.push([u, a, y0, y1]); if (c > y0 + 0.001) out.push([a, b, y0, c]); if (d < y1 - 0.001) out.push([a, b, d, y1]); u = b; } if (u < w - 0.001) out.push([u, w, y0, y1]); return out; }
// one covered wall piece: paper (flowers), pine (knotty boards), panel (dark grooved sheet), tile, stone, clap, plain
function cover(K, Ls, Fr, a, b, c, d, sp, seed) {
  const P = [Fr.P(a, c), Fr.P(b, c), Fr.P(b, d), Fr.P(a, d)]; let s = R.litPlane(K, Ls, P, Fr.n, sp.col, seed, { w: 2.2 }); if (!s) return "";
  const k = sp.cover, S = [];
  if (k === "paper") s += sprigs(K, Fr, a, b, c, d, 0.003, { col: sp.flower, sp: sp.sp });
  if (k === "pine" || k === "panel") { const st = k === "pine" ? 0.15 : 0.2; for (let u = a + st; u < b - 0.01; u += st) S.push([Fr.P(u, c, 0.003), Fr.P(u, d, 0.003)]); s += segs3(K, S, mix(sp.col, "#2a1a12", 0.55), 0.006, 0.8);
    if (k === "pine") for (let i = 0; i < Math.round((b - a) * (d - c) * 3); i++) { const p = Fr.P(lerp(a, b, h2(seed, i, 1)), lerp(c, d, h2(seed, i, 2)), 0.004), cc = toCam(K, p); if (cc[2] < 0.3) continue; const q = scrK(K, cc), r = clamp(0.014 * K.f3 / cc[2], 1, 16); s += shape(ell(q[0], q[1], r * 0.7, r, 9), mix(sp.col, "#4a2a18", 0.5), { seed: seed + i, w: 1.4 }); } }
  if (k === "tile") { const st = sp.st || 0.15; for (let u = a + st; u < b; u += st) S.push([Fr.P(u, c, 0.003), Fr.P(u, d, 0.003)]); for (let y = c + st; y < d; y += st) S.push([Fr.P(a, y, 0.003), Fr.P(b, y, 0.003)]); s += segs3(K, S, "#ffffff", 0.005, 0.7); }
  if (k === "stone") { let r = 0; for (let y = c; y < d; y += 0.26, r++) { S.push([Fr.P(a, y, 0.003), Fr.P(b, y, 0.003)]); for (let u = a + (r % 2) * 0.22 + 0.1 * h2(seed, r); u < b; u += 0.38 + 0.2 * h2(seed, r, u * 10)) S.push([Fr.P(u, y, 0.003), Fr.P(u, Math.min(d, y + 0.26), 0.003)]); } s += segs3(K, S, "#3e3630", 0.01, 0.75); }
  if (k === "clap") { for (let y = c + 0.18; y < d; y += 0.18) S.push([Fr.P(a, y, 0.004), Fr.P(b, y, 0.004)]); s += segs3(K, S, mix(sp.col, "#3a3a5a", 0.5), 0.008, 0.85); }
  return s;
}
// shell(K, Ls, Rm, walls[4], o): walls[i] = { col, cover, flower, wain: { h, col, cover }, holes: [[u0, u1, y0, y1]], skirt }
function shell(K, Ls, Rm, walls, o = {}) {
  const y0 = Rm.y0 || 0, Y = Rm.Y || 2.4; let s = "";
  wallsOf(Rm).forEach((W, i) => {
    const sp = walls[i] || { col: SC.paper }, Fr = FrW(W); if (!seen(K, W, Fr.P(W.w / 2, 1.2))) return;
    for (const [a, b, c, d] of cutWall(W.w, y0, Y, sp.holes || [])) {
      const wh = sp.wain ? y0 + sp.wain.h : y0;
      if (sp.wain && c < wh) s += cover(K, Ls, Fr, a, b, c, Math.min(d, wh), sp.wain, 40000 + i * 31 + Math.round(a * 10));
      if (d > wh) s += cover(K, Ls, Fr, a, b, Math.max(c, wh), d, sp, 40100 + i * 31 + Math.round(a * 10));
      if (sp.wain && c < wh && d > wh) s += fq(K, Ls, [Fr.P(a, wh - 0.02, 0.02), Fr.P(b, wh - 0.02, 0.02), Fr.P(b, wh + 0.03, 0.02), Fr.P(a, wh + 0.03, 0.02)], W.n, sp.wain.rail || SC.pineD, 40200 + i, { w: 1.6 });
      if (c <= y0 + 0.01 && sp.skirt !== false) s += fq(K, Ls, [Fr.P(a, y0, 0.015), Fr.P(b, y0, 0.015), Fr.P(b, y0 + 0.1, 0.015), Fr.P(a, y0 + 0.1, 0.015)], W.n, sp.skirt || SC.trim, 40300 + i + a, { w: 1.6 });
    }
  });
  if (o.ceil !== false) s += R.litPlane(K, o.ceilLs || Ls, [[Rm.x0, Y, Rm.z0], [Rm.x1, Y, Rm.z0], [Rm.x1, Y, Rm.z1], [Rm.x0, Y, Rm.z1]], [0, -1, 0], o.ceil || SC.ceil, 40500, { w: 2.4 });
  const fl = o.floor || "boards", FP = [[Rm.x0, y0, Rm.z0], [Rm.x1, y0, Rm.z0], [Rm.x1, y0, Rm.z1], [Rm.x0, y0, Rm.z1]];
  if (fl === "boards") s += R.boards3(K, Ls, { x0: Rm.x0, x1: Rm.x1, z0: Rm.z0, z1: Rm.z1, y: y0, w: 0.11, ax: o.floorAx || "z", up: true, col: o.floorCol || SC.floor, colD: SC.floorD, seed: 40600, seg: 0.6, knots: true, edge: 1.3, gap: 0.003, gapCol: "#3a2216" });
  else { s += R.litPlane(K, Ls, FP, [0, 1, 0], o.floorCol || "#9a948a", 40610, { w: 2 }); if (fl === "lino") { const S = [], st = 0.3; for (let x = Rm.x0 + st; x < Rm.x1; x += st) S.push([[x, y0 + 0.002, Rm.z0], [x, y0 + 0.002, Rm.z1]]); for (let z = Rm.z0 + st; z < Rm.z1; z += st) S.push([[Rm.x0, y0 + 0.002, z], [Rm.x1, y0 + 0.002, z]]); s += segs3(K, S, "#5a4a3a", 0.006, 0.5); } if (fl === "tile") { const S = [], st = 0.12; for (let x = Rm.x0 + st; x < Rm.x1; x += st) S.push([[x, y0 + 0.002, Rm.z0], [x, y0 + 0.002, Rm.z1]]); for (let z = Rm.z0 + st; z < Rm.z1; z += st) S.push([[Rm.x0, y0 + 0.002, z], [Rm.x1, y0 + 0.002, z]]); s += segs3(K, S, "#ffffff", 0.004, 0.7); } }
  return s;
}
// a braided rag rug: concentric ovals on the floor
function ragRug(K, Ls, c, rx, rz, cols, seed = 40700) { let s = ""; const N = 7; for (let i = 0; i < N; i++) { const k = 1 - i / N, P = circ3([c[0], (c[1] || 0) + 0.006 + i * 0.0005, c[2]], [1, 0, 0], [0, 0, 1], rx * k, 26, rz * k); s += fq(K, Ls, P, [0, 1, 0], cols[i % cols.length], seed + i, { w: i ? 1.2 : 2.2, cull: false }); } return s; }
// a door / window casing round a hole in a wall frame
function casing(K, Ls, Fr, u0, u1, y0, y1, o = {}) {
  const c = o.col || SC.trim, t = o.t || 0.07, d = 0.02; let s = "";
  const bar = (a, b, cc, dd, sd) => fq(K, Ls, [Fr.P(a, cc, d), Fr.P(b, cc, d), Fr.P(b, dd, d), Fr.P(a, dd, d)], Fr.n, c, sd, { w: 1.8 });
  s += bar(u0 - t, u0, y0, y1 + t, 41100) + bar(u1, u1 + t, y0, y1 + t, 41101) + bar(u0 - t, u1 + t, y1, y1 + t, 41102); if (o.sill) s += bar(u0 - t - 0.03, u1 + t + 0.03, y0 - 0.05, y0, 41103);
  const rv = (P, nr, sd) => fq(K, Ls, P, nr, mix(c, "#6a6a80", 0.15), sd, { w: 1.4 });
  const D = -(o.depth || 0.14);
  s += rv([Fr.P(u0, y0, 0), Fr.P(u0, y0, D), Fr.P(u0, y1, D), Fr.P(u0, y1, 0)], Fr.U, 41104) + rv([Fr.P(u1, y0, D), Fr.P(u1, y0, 0), Fr.P(u1, y1, 0), Fr.P(u1, y1, D)], vscale(Fr.U, -1), 41105) + rv([Fr.P(u0, y1, 0), Fr.P(u0, y1, D), Fr.P(u1, y1, D), Fr.P(u1, y1, 0)], [0, -1, 0], 41106);
  return s;
}
// a 4-panel colonial door leaf on hinge H (world), width w, height h, opening angle a (rad, toward the wall normal),
// U0 = the closed direction along the wall from the hinge, nr = the wall normal (the side it opens to)
function doorLeaf(K, Ls, H, U0, nr, w, h, a, col, seed, o = {}) {
  const U = vadd(vscale(U0, Math.cos(a) * w), nr, Math.sin(a) * w), N = vnorm(vcross([0, 1, 0], U)), T = 0.04;
  let s = slab(K, Ls, H, U, [0, h, 0], vscale(N, T), col, seed);
  const Nn = vdot(N, vsub(K.C, H)) > 0 ? N : vscale(N, -1), off = Nn === N ? T + 0.003 : -0.003, Uh = vnorm(U);
  const P = (u, y) => vadd(vadd(vadd(H, Uh, u), [0, y, 0]), N, off);
  const S = [];
  for (const [a0, a1, b0, b1] of [[0.12, 0.45, 0.12, 0.85], [0.55, 0.88, 0.12, 0.85], [0.12, 0.45, 1.05, 1.85], [0.55, 0.88, 1.05, 1.85]]) { const A = w * a0, B = w * a1, C = Math.min(h - 0.1, b0 * h / 2), D = Math.min(h - 0.1, b1 * h / 2); S.push([P(A, C), P(B, C)], [P(B, C), P(B, D)], [P(B, D), P(A, D)], [P(A, D), P(A, C)]); }
  s += segs3(K, S, mix(col, "#2a1a20", 0.5), 0.008, 0.8);
  if (o.knob !== false) { const kp = P(w - 0.07, 0.95), c = toCam(K, kp); if (c[2] > 0.3) { const q = scrK(K, c), r = clamp(0.03 * K.f3 / c[2], 2, 40), ta = (o.turn || 0) * PI * 0.4; s += shape(ell(q[0], q[1], r, r, 10), "#d8b45a", { seed: seed + 9, w: 2 }) + `<circle cx="${n(q[0] - r * 0.3 * Math.cos(ta) + r * 0.3 * Math.sin(ta))}" cy="${n(q[1] - r * 0.3)}" r="${n(r * 0.3)}" fill="#fff4c8"/>`;
    if (o.turn) s += ink(pp(q[0] - r * 0.8 * Math.cos(ta), q[1] - r * 0.8 * Math.sin(ta), q[0] + r * 0.8 * Math.cos(ta), q[1] + r * 0.8 * Math.sin(ta)), { w: Math.max(1.5, r * 0.18), col: "#6a4a20" }); } }
  return s;
}

export const setTime = (t) => { TT = +t || 0; };
function idle(seed) {
  const p = 3.1 + 1.5 * h2(seed, 1), ph = h2(seed, 2) * p, k = Math.floor((TT + h2(seed, 4) * 2) / 1.7);
  return { blink: ((TT + ph) % p) < 0.13 ? 1 : 0, breath: Math.sin(2 * PI * TT / (3.4 + 0.8 * h2(seed, 3)) + seed), sway: Math.sin(TT * 1.1 + seed * 0.7), dart: [(h2(seed, k, 5) - 0.5) * 0.3, (h2(seed, k, 6) - 0.5) * 0.12] };
}
// a face's e with the idle life folded in (an explicit e.blink / o.still wins; the boy never blinks or darts: he stares)
const lifeE = (seed, e = {}, o = {}, stare = false) => { const L = idle(seed), lk = e.look || [0, 0]; if (o.still || stare) return { ...e, back: o.back, sway: stare ? 0.3 * L.sway : 0 }; return { ...e, back: o.back, blink: e.blink ?? L.blink, look: [lk[0] + L.dart[0], lk[1] + L.dart[1]], sway: L.sway }; };
function headBase(hw, hh, sk, seed, o = {}) {
  const jw = o.jaw ?? 0.82, sks = mix(sk, "#8a4a60", 0.3); let h = "";
  for (const sd of [-1, 1]) h += shape(ell(sd * hw * 0.98, hh * 0.04, hw * 0.16, hh * 0.21, 10), sd > 0 ? sks : sk, { seed: seed + 1 + sd, w: 2.6 }) + fine(pp(sd * hw * 1.0, -hh * 0.08, sd * hw * 1.06, hh * 0.04, sd * hw * 1.0, hh * 0.14), { w: 1.6, op: 0.6 });
  h += shape(pp(0, -hh, -hw * 0.84, -hh * 0.8, -hw, -hh * 0.12, -hw * jw, hh * 0.5, -hw * 0.5, hh * 0.95, 0, hh * 1.04, hw * 0.5, hh * 0.95, hw * jw, hh * 0.5, hw, -hh * 0.12, hw * 0.84, -hh * 0.8), sk, { seed, jit: 1.5, w: 3.4 });
  h += op_(shape(pp(hw * 0.42, -hh * 0.86, hw * 0.84, -hh * 0.8, hw, -hh * 0.12, hw * jw, hh * 0.5, hw * 0.5, hh * 0.95, hw * 0.3, hh * 0.86, hw * 0.56, hh * 0.2, hw * 0.46, -hh * 0.4), sks, { line: false }), 0.45);
  h += op_(shape(pp(-hw * 0.5, hh * 0.9, 0, hh * 1.0, hw * 0.5, hh * 0.9, hw * 0.3, hh * 0.98, 0, hh * 1.04, -hw * 0.3, hh * 0.98), sks, { line: false }), 0.5);
  if (o.bones) h += fine(pp(hw * 0.62, hh * 0.12, hw * 0.5, hh * 0.38), { w: 1.6, op: 0.45 }) + fine(pp(-hw * 0.62, hh * 0.12, -hw * 0.52, hh * 0.36), { w: 1.4, op: 0.3 });
  return h;
}
// one eye: the white, a coloured iris (clipped to the white), pupil + catch-light, the upper lid with its lash line, lashes
// at the outer corner (o.lashes), a lid crease, the lower lid; closed (blink) = a lid curve with lashes; shock = wide + small pupil
function eye2(x, y, r, e, o = {}) {
  const ry = r * 0.64, lk = e.look || [0, 0], sd = o.side || 1, lidC = o.lidCol || mix(o.sk || SK, "#8a4a60", 0.18), wht = o.white || "#f6f2ea"; let s = "";
  if (e.blink) { s += shape(pp(x - r * 1.18, y + 1, x - r * 0.6, y - ry * 1.2, x + r * 0.6, y - ry * 1.25, x + r * 1.2, y, x + r * 0.5, y + ry * 0.5, x - r * 0.5, y + ry * 0.5), lidC, { line: false }) + ink(pp(x - r * 1.15, y, x - r * 0.4, y + ry * 0.55, x + r * 0.4, y + ry * 0.55, x + r * 1.15, y), { w: r * 0.16 + 2.4, taper: 0.3 });
    for (let i = 0; i < (o.lashes || 0); i++) { const k = 0.35 + i * 0.22, px = x + sd * r * k, py = y + ry * 0.5 * (1 - k * k * 0.6); s += ink(pp(px, py, px + sd * r * 0.12, py + r * 0.28), { w: 1.6 }); }
    return s + fine(pp(x - r * 0.8, y - ry * 1.3, x, y - ry * 1.55, x + r * 0.85, y - ry * 1.25), { w: 1.4, op: 0.45 }); }
  const sh = e.shock || 0, rr = r * (1 + 0.15 * sh), lid = clamp((e.lid ?? 0.3) * (1 - sh)), yl = lerp(y - ry * 1.05, y + ry * 0.55, lid), id = uid("ey");
  const W = pp(x - rr * 1.1, y, x - rr * 0.5, y - ry * (1 + 0.3 * sh), x + rr * 0.5, y - ry * (1.02 + 0.3 * sh), x + rr * 1.12, y - ry * 0.08, x + rr * 0.5, y + ry * (0.8 + 0.2 * sh), x - rr * 0.5, y + ry * (0.78 + 0.2 * sh));
  s += `<clipPath id="${id}"><path d="${pth(W)}Z"/></clipPath>` + shape(W, wht, { w: Math.min(3, 1.4 + r * 0.05) });
  const ix = x + lk[0] * r * 0.45, iy = y + ry * 0.1 + lk[1] * ry * 0.3, ir = r * (0.52 - 0.12 * sh);
  s += `<g clip-path="url(#${id})"><circle cx="${n(ix)}" cy="${n(iy)}" r="${n(ir)}" fill="${o.iris || "#6a4a30"}"/><circle cx="${n(ix)}" cy="${n(iy)}" r="${n(ir * (0.5 - 0.15 * sh))}" fill="#120c0e"/><circle cx="${n(ix + ir * 0.35)}" cy="${n(iy - ir * 0.35)}" r="${n(ir * 0.22)}" fill="#ffffff"/></g>`;
  s += shape(pp(x - r * 1.22, y + 1, x - r * 0.9, y - ry * 1.5, x, y - ry * 1.75, x + r * 0.9, y - ry * 1.5, x + r * 1.24, y - ry * 0.05, x + r * 0.5, yl, x - r * 0.5, yl), lidC, { line: false });
  s += ink(pp(x - r * 1.18, y + 0.5, x - r * 0.5, yl, x + r * 0.5, yl, x + r * 1.22, y - ry * 0.12), { w: r * 0.17 + 2.2, taper: 0.3 });
  for (let i = 0; i < (o.lashes || 0); i++) { const k = 0.45 + i * 0.25, px = x + sd * r * k, py = lerp(yl, y - ry * 0.12, k * 0.9); s += ink(pp(px, py, px + sd * r * 0.22, py - r * 0.2), { w: 1.6 }); }
  s += fine(pp(x - r * 0.8, y - ry * 1.4, x, y - ry * 1.65, x + r * 0.85, y - ry * 1.35), { w: 1.4, op: 0.5 }) + fine(pp(x - r * 0.85, y + ry * 0.75, x, y + ry * 0.98, x + r * 0.9, y + ry * 0.7), { w: 1.4, op: 0.55 });
  for (let i = 1; i <= (o.bags || 0); i++) s += fine(pp(x - r * (0.9 - i * 0.1), y + ry + i * r * 0.32, x, y + ry + i * r * 0.48, x + r * (0.86 - i * 0.1), y + ry + i * r * 0.28), { w: 1.6, op: 0.7 });
  return s;
}
function faceF(e, hw, hh, seed, o = {}) {
  const lk = e.look || [0, 0], er = o.er || hw * 0.2, ex = hw * 0.37, ey = o.ey ?? -hh * 0.06, br = e.brow || 0, sk = o.sk || SK, skS = mix(sk, "#8a4a60", 0.32); let h = "";
  // cheek shading under the cheekbone (both sides, deeper on the shadow side), blush
  h += op_(shape(ell(hw * 0.56, hh * 0.34, hw * 0.24, hh * 0.13, 10), skS, { line: false }), 0.35) + op_(shape(ell(-hw * 0.56, hh * 0.34, hw * 0.2, hh * 0.1, 10), skS, { line: false }), 0.18);
  if (o.blush) for (const sd of [-1, 1]) h += op_(shape(ell(sd * hw * 0.56, hh * 0.3, hw * 0.17, hh * 0.09, 10), "#e88a8a", { line: false }), 0.45);
  for (const sd of [-1, 1]) {
    h += eye2(sd * ex + lk[0] * 3, ey, er, e, { side: sd, sk, lashes: o.lashes || 0, bags: o.bags ?? 1, iris: o.iris, white: o.white, lidCol: o.lidCol });
    const bi = [sd * ex * 0.35, ey - er * 1.75 + (br < 0 ? -er * 0.5 : br > 0 ? er * 0.35 : 0)], bm = [sd * ex, ey - er * 2.1], bo = [sd * ex * 1.62, ey - er * 1.72 + (br < 0 ? er * 0.5 : 0)], bw_ = (o.browW || 5) * 1.7;
    h += tube(pp(bi[0], bi[1], bm[0], bm[1], bo[0], bo[1]), [bw_, bw_ * 0.95, bw_ * 0.35], o.browCol || PAL.ink, { line: false }) + fine(pp(bi[0] + sd * 3, bi[1] + 2, bi[0] + sd * 6, bi[1] - 4), { w: 1.4, col: o.browCol || PAL.ink, op: 0.7 });
  }
  // the nose: a bridge line on the shadow side, the tip with a shadow side, nostrils
  const ny = hh * 0.27, nx = lk[0] * 6;
  h += fine(pp(hw * 0.07, ey + er * 0.4, hw * 0.1 + nx * 0.5, ny - hh * 0.06), { w: 1.8, op: 0.6 });
  h += shape(pp(nx - hw * 0.12, ny - hh * 0.04, nx - hw * 0.17, ny + hh * 0.06, nx - hw * 0.07, ny + hh * 0.11, nx, ny + hh * 0.09, nx + hw * 0.07, ny + hh * 0.11, nx + hw * 0.17, ny + hh * 0.06, nx + hw * 0.12, ny - hh * 0.04), mix(sk, "#ffffff", 0.12), { seed: seed + 9, w: 2.2 });
  h += op_(shape(pp(nx + hw * 0.02, ny - hh * 0.03, nx + hw * 0.12, ny - hh * 0.04, nx + hw * 0.17, ny + hh * 0.06, nx + hw * 0.07, ny + hh * 0.11, nx + hw * 0.02, ny + hh * 0.08), skS, { line: false }), 0.55);
  for (const sd of [-1, 1]) h += shape(ell(nx + sd * hw * 0.06, ny + hh * 0.085, hw * 0.035, hh * 0.018, 6), mix(skS, "#2a1018", 0.4), { line: false });
  // lips (an upper lip, a fuller lower lip with a highlight), the philtrum, the chin
  const my = o.my ?? hh * 0.58, m = e.mouth || "line", mx = lk[0] * 5, lip = o.lip || mix(sk, "#b8505a", 0.42), lipD = mix(lip, "#4a1020", 0.3), lw = hw * (m === "tight" ? 0.2 : 0.25);
  h += fine(pp(mx - hw * 0.04, ny + hh * 0.13, mx - hw * 0.05, my - hh * 0.06), { w: 1.4, op: 0.4 }) + fine(pp(mx + hw * 0.04, ny + hh * 0.13, mx + hw * 0.05, my - hh * 0.06), { w: 1.4, op: 0.4 });
  if (m === "grin") h += grinMouth(mx, my, hw, hh, lip, seed + 10, o); else if (m === "o" || m === "open") {
    const ow = m === "o" ? hw * 0.12 : hw * 0.2, oh = m === "o" ? hh * 0.11 : hh * 0.15;
    h += shape(ell(mx, my + oh * 0.4, ow + 4, oh + 4, 10), lip, { seed: seed + 10, w: 2.4 }) + shape(ell(mx, my + oh * 0.4, ow, oh, 10), PAL.mouth, { seed: seed + 11, w: 1.6 });
    if (m === "open") h += poly(pp(mx - ow * 0.7, my - oh * 0.4, mx + ow * 0.7, my - oh * 0.4, mx + ow * 0.6, my - oh * 0.15, mx - ow * 0.6, my - oh * 0.15), "#f6f2ea", { line: false });
  } else {
    const cu = m === "smile" ? -6 : m === "tight" ? 2 : 1;
    h += shape(pp(mx - lw, my + cu, mx - lw * 0.4, my - hh * 0.05, mx, my - hh * 0.03, mx + lw * 0.4, my - hh * 0.05, mx + lw, my + cu, mx, my + 1), lipD, { seed: seed + 10, w: 1.6 });
    if (m !== "tight") h += shape(pp(mx - lw * 0.9, my + cu + 1, mx, my + hh * 0.09, mx + lw * 0.9, my + cu + 1, mx, my + 2), lip, { seed: seed + 12, w: 1.6 }) + ink(pp(mx - lw * 0.3, my + hh * 0.05, mx + lw * 0.2, my + hh * 0.05), { w: 2, col: mix(lip, "#ffffff", 0.4), op: 0.7 });
    h += ink(pp(mx - lw - 1, my + cu, mx - lw * 0.4, my + 2 + (m === "smile" ? 4 : 0), mx, my + 2 + (m === "smile" ? 5 : 0), mx + lw * 0.4, my + 2 + (m === "smile" ? 4 : 0), mx + lw + 1, my + cu), { seed: seed + 13, w: m === "tight" ? 3.4 : 2.6 });
    if (m === "smile") for (const sd of [-1, 1]) h += fine(pp(mx + sd * (lw + 4), my - 10, mx + sd * (lw + 8), my - 2), { w: 1.6, op: 0.6 });
  }
  h += fine(pp(mx - hw * 0.12, hh * 0.82, mx, hh * 0.86, mx + hw * 0.12, hh * 0.82), { w: 1.4, op: 0.4 });
  if (o.lines) for (const sd of [-1, 1]) h += fine(pp(sd * hw * 0.2, ny + hh * 0.06, sd * hw * 0.3, my - 2, sd * hw * 0.28, my + hh * 0.1), { w: 1.6, op: 0.45 });
  return h;
}
// hair helpers: a mass, strand lines that follow it, a highlight sheen
const hairBack = (hw, hh, col, seed, low = 0.5) => shape(pp(-hw * 1.04, hh * 0.15, -hw * 1.06, -hh * 0.5, -hw * 0.62, -hh * 1.06, 0, -hh * 1.13, hw * 0.62, -hh * 1.06, hw * 1.06, -hh * 0.5, hw * 1.04, hh * 0.15, hw * 0.7, hh * low, 0, hh * (low + 0.08), -hw * 0.7, hh * low), col, { seed, jit: 2, w: 3.4 }) + strands((u) => pp(-hw * 0.9 + u * hw * 1.8, -hh * 1.0, -hw * 0.95 + u * hw * 1.9, hh * low * 0.9), mix(col, "#000000", 0.35), seed + 50, 7) + sheen(hw, hh, col, seed);
// the back of a head: ears either side (drawn under the back hair), so the hair-less nape never reads as a blank face
const backEars = (hw, hh, seed) => [-1, 1].map((sd) => shape(ell(sd * hw * 1.04, -hh * 0.05, hw * 0.2, hh * 0.28, 10), mix(SK, "#a05040", 0.12), { seed: seed + sd, w: 2.4 })).join("");
const strands = (pts, col, seed, k = 5) => { let s = ""; for (let i = 0; i < k; i++) s += ink(pts(i / (k - 1)), { seed: seed + i, w: 2, col, op: 0.7 }); return s; };
const sheen = (hw, hh, col, seed, y = -0.78) => op_(shape(pp(-hw * 0.55, -hh * (y - 0.05) * -1, -hw * 0.2, -hh * (-y + 0.14), hw * 0.25, -hh * (-y + 0.12), hw * 0.55, -hh * (-y + 0.02), hw * 0.3, -hh * (-y + 0.06), -hw * 0.2, -hh * (-y + 0.08)), mix(col, "#ffffff", 0.35), { line: false, seed }), 0.55);
function winView(K, Ls, Fr, u0, u1, y0, y1, view, o = {}) {
  const G = [Fr.P(u0, y0, -0.06), Fr.P(u1, y0, -0.06), Fr.P(u1, y1, -0.06), Fr.P(u0, y1, -0.06)], gq = P3(K, G); if (!gq || !seen(K, Fr, cen(G))) return "";
  const id = uid("wv"); let s = `<clipPath id="${id}"><path d="${pth(gq)}Z"/></clipPath><g clip-path="url(#${id})"><path d="${pth(gq)}Z" fill="${o.sky || "#a9cde9"}"/>${view ? view(K) : ""}<path d="${pth(gq)}Z" fill="#ffffff" opacity="0.08"/></g>`;
  const um = (u0 + u1) / 2, ym = (y0 + y1) / 2, S = [[Fr.P(um, y0, -0.05), Fr.P(um, y1, -0.05)], [Fr.P(u0, ym, -0.05), Fr.P(u1, ym, -0.05)]];
  s += segs3(K, S, SC.trim, 0.03, 1) + casing(K, Ls, Fr, u0, u1, y0, y1, { sill: true, depth: 0.06 });
  if (o.curtain) { const cc = o.curtain, sw = o.t != null ? 0.03 * Math.sin(o.t * 0.9) + 0.015 * Math.sin(o.t * 2.1) : 0, open = (o.open ?? 0.25) + sw * 0.3; for (const [a, b] of [[u0 - 0.15, u0 + (u1 - u0) * open], [u1 - (u1 - u0) * open, u1 + 0.15]]) { const P = [Fr.P(a, y1 + 0.12, 0.06), Fr.P(b, y1 + 0.12, 0.06), Fr.P(b + (a < u0 ? -0.04 : 0.04) + sw, y0 - 0.2, 0.07 + Math.abs(sw)), Fr.P(a + sw * 0.6, y0 - 0.2, 0.07)]; s += fq(K, Ls, P, Fr.n, cc, 55100 + a * 10, { w: 2 }); const F = []; for (let k = 1; k < 4; k++) { const u = lerp(a, b, k / 4); F.push([Fr.P(u, y1 + 0.1, 0.065), Fr.P(u + (a < u0 ? -0.02 : 0.02) * k + sw * (0.6 + 0.1 * k), y0 - 0.18, 0.075)]); } s += segs3(K, F, mix(cc, "#2a1a30", 0.45), 0.006, 0.8); }
    s += fq(K, Ls, [Fr.P(u0 - 0.2, y1 + 0.1, 0.05), Fr.P(u1 + 0.2, y1 + 0.1, 0.05), Fr.P(u1 + 0.2, y1 + 0.16, 0.05), Fr.P(u0 - 0.2, y1 + 0.16, 0.05)], Fr.n, "#c9a46a", 55120, { w: 1.6 }); }
  return s;
}
// screen-space falling snow / blowing leaves (deterministic from t)
function flakes(t, k = 70, o = {}) { const { col = "#ffffff", seed = 55200, speed = 90, r0 = 3, leaves = false } = o; let s = "";
  for (let i = 0; i < k; i++) { const x = (h2(seed, i) * 1180 + (leaves ? t * 160 : Math.sin(t * 0.8 + i) * 20)) % 1180 - 50, y = (h2(seed, i, 2) * 2000 + t * speed * (0.6 + h2(seed, i, 3))) % 2000 - 40, r = r0 * (0.6 + 1.2 * h2(seed, i, 4));
    s += leaves ? g(shape(pp(-r * 3, 0, 0, -r * 1.6, r * 3, 0, 0, r * 1.6), ["#d8682a", "#f2a03a", "#a8402a"][i % 3], { seed: seed + i, w: 1.4 }), { x, y, r: (t * 90 + i * 37) % 360 }) : `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${col}" opacity="0.85"/>`; }
  return s; }
// patchwork top of a quilt (rows x cols squares)
function patchTop(K, Ls, x0, x1, z0, z1, y, cols, seed) { let s = ""; const nx = 3, nz = 5; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const a = lerp(x0, x1, i / nx), b = lerp(x0, x1, (i + 1) / nx), c = lerp(z0, z1, j / nz), d = lerp(z0, z1, (j + 1) / nz); s += fq(K, Ls, [[a, y, c], [b, y, c], [b, y, d], [a, y, d]], [0, 1, 0], cols[(i + j * 2) % cols.length], seed + i * 7 + j, { w: 1.2 }); }
  const T = []; for (let i = 1; i < nx; i++) T.push([[lerp(x0, x1, i / nx) - 0.012, y + 0.002, z0], [lerp(x0, x1, i / nx) - 0.012, y + 0.002, z1]]); for (let j = 1; j < nz; j++) T.push([[x0, y + 0.002, lerp(z0, z1, j / nz) - 0.012], [x1, y + 0.002, lerp(z0, z1, j / nz) - 0.012]]); return s + segs3(K, T, "#f8f4ea", 0.003, 0.7); }
// a single bed (head at z1): frame, headboard, mattress, quilt (o.stripped = bare mattress), pillow, occupant card
const flick = (t, seed = 0) => 0.92 + 0.05 * Math.sin(t * 7.3 + seed) * Math.sin(t * 2.3 + seed * 0.7) + 0.03 * Math.sin(t * 17.1 + seed);
function motes(K, t, C, R, N = 26, seed = 59000, col = "#fff4d0") {
  let a = "", b = "";
  for (let i = 0; i < N; i++) { const H = 2 * R[1], p = [C[0] + (h2(seed, i, 1) - 0.5) * 2 * R[0] + 0.04 * Math.sin(t * 0.37 + i * 1.7), C[1] - R[1] + ((h2(seed, i, 2) * H - t * 0.025 * (0.5 + h2(seed, i, 5))) % H + H) % H, C[2] + (h2(seed, i, 3) - 0.5) * 2 * R[2] + 0.04 * Math.cos(t * 0.29 + i)];
    const c = toCam(K, p); if (c[2] < 0.3) continue; const q = proj(K, p); if (!q || q[0] < -10 || q[0] > 1090 || q[1] < -10 || q[1] > 1930) continue; const r = clamp(0.0035 * K.f3 / c[2], 0.9, 4.5);
    if (((h2(seed, i, 7) + t * 0.35) % 1) < 0.55) a += cp(q[0], q[1], r); else b += cp(q[0], q[1], r * 0.8); }
  return (a ? `<path d="${a}" fill="${col}" opacity="0.75"/>` : "") + (b ? `<path d="${b}" fill="${col}" opacity="0.35"/>` : "");
}
function floorShadow(K, c, rx, rz, op = 0.3) { let s = ""; for (const [k, o] of [[1.35, 0.4], [1, 1]]) { const P = P3(K, circ3([c[0], (c[1] || 0) + 0.004, c[2]], [1, 0, 0], [0, 0, 1], rx * k, 16, rz * k)); if (P) s += `<path d="${pth(P)}Z" fill="#1a1030" opacity="${n(op * o)}"/>`; } return s; }
function shadowRect(K, x0, x1, z0, z1, op = 0.28, y = 0.004) { let s = ""; for (const [e, o] of [[0.08, 0.45], [0.02, 1]]) { const P = P3(K, [[x0 - e, y, z0 - e], [x1 + e, y, z0 - e], [x1 + e, y, z1 + e], [x0 - e, y, z1 + e]]); if (P) s += `<path d="${pth(P)}Z" fill="#1a1030" opacity="${n(op * o)}"/>`; } return s; }

// ================================================================ FX: fire, smoke ropes, embers, breath (all keyed on t)
// a flame cluster, base centre (x, y), w wide, h tall: four nested tongue layers (deep red -> white-yellow), each tongue
// licking on its own phase. k scales the whole thing from its base.
export function flame(x, y, w, h, t, seed = 1, o = {}) {
  const N = o.n || Math.max(2, Math.round(w / (h * 0.3))); let s = "";
  for (const [ci, col, sc] of [[0, SC.fireD, 1], [1, SC.fire, 0.76], [2, SC.fireH, 0.5], [3, "#fff6cc", 0.24]]) {
    let d = "";
    for (let i = 0; i < N; i++) {
      const px = x + (N > 1 ? (i / (N - 1) - 0.5) * w * 0.8 : 0), ph = t * (5.5 + 3 * h2(seed, i)) + i * 2.1 + seed, hh = h * sc * (0.62 + 0.38 * h2(seed, i, 2)) * (0.8 + 0.2 * Math.sin(ph) + 0.1 * Math.sin(ph * 2.7)), ww = Math.max(w / N * 0.75, h * 0.1) * (0.55 + 0.45 * sc), ln = Math.sin(ph * 0.6 + ci) * ww * 0.7;
      d += `M${n(px - ww)},${n(y)}Q${n(px - ww * 1.15)},${n(y - hh * 0.4)} ${n(px + ln * 0.4 - ww * 0.3)},${n(y - hh * 0.7)}Q${n(px + ln)},${n(y - hh * 0.92)} ${n(px + ln * 1.4)},${n(y - hh)}Q${n(px + ln * 0.6 + ww * 0.55)},${n(y - hh * 0.66)} ${n(px + ww * 0.9)},${n(y - hh * 0.36)}Q${n(px + ww * 1.15)},${n(y - hh * 0.12)} ${n(px + ww)},${n(y)}Z`;
    }
    s += `<path d="${d}" fill="${col}"${ci === 0 ? ` stroke="${mix(SC.fireD, "#5a1408", 0.5)}" stroke-width="${n(Math.max(1.2, h * 0.012))}" stroke-linejoin="round"` : ""}/>`;
  }
  // loose licks that tear off the top
  for (let i = 0; i < (o.licks ?? 3); i++) { const a = (t * (0.9 + 0.4 * h2(seed, i, 5)) + h2(seed, i, 6)) % 1, px = x + (h2(seed, i, 7) - 0.5) * w * 0.7 + Math.sin(a * 5 + i) * h * 0.05, py = y - h * (0.78 + 0.5 * a), r = h * 0.034 * (1 - a); s += `<path d="M${n(px - r)},${n(py)}Q${n(px)},${n(py - r * 3.4)} ${n(px + r * 0.6)},${n(py - r * 4)}Q${n(px + r * 1.3)},${n(py - r * 1.4)} ${n(px + r)},${n(py)}Q${n(px)},${n(py + r)} ${n(px - r)},${n(py)}Z" fill="${a < 0.5 ? SC.fireH : SC.fire}" opacity="${n(1 - a)}"/>`; }
  return s;
}
const flame3 = (K, p, wM, hM, t, seed, o = {}) => { const c = toCam(K, p); if (c[2] < 0.3) return ""; const q = scrK(K, c), k = K.f3 / c[2]; if (q[0] < -600 || q[0] > 1680) return ""; return flame(q[0], q[1], wM * k, hM * k, t, seed, o); };
// ONE smoke rope through screen points: three layers (a wide dark body, a mid tone, a pale lit core) + a broken ink line
// on its upper edge; the rope breathes + crawls along itself with t. w = body width px (or a list along the rope).
export function rope(pts, w, t, seed = 1, o = {}) {
  const W = Array.isArray(w) ? w : [w * 0.5, w, w * 1.15, w * 0.9, w * 0.4], a = o.op ?? 1, P = pts.map(([x, y], i) => [x + Math.sin(t * 0.9 + i * 1.3 + seed) * W[0] * 0.3, y + Math.cos(t * 0.7 + i * 1.7 + seed * 2) * W[0] * 0.36]);
  const body = o.col || SC.smoke, hi = o.hi || SC.smokeH, puff = (k) => W.map((v, i) => v * k * (0.85 + 0.3 * Math.sin(t * 1.1 + i * 2.2 + seed)));
  let s = (o.glow ? op_(tube(P.map(([x, y]) => [x, y + W[1] * 0.3]), puff(0.9), o.glow, { line: false }), n(0.22 * a)).replace("/>", ' style="mix-blend-mode:screen"/>') : "") + op_(tube(P, puff(1), body, { line: false }), n(0.62 * a)) + op_(tube(P.map(([x, y]) => [x, y - W[1] * 0.1]), puff(0.66), mix(body, hi, 0.5), { line: false }), n(0.5 * a)) + op_(tube(P.map(([x, y]) => [x, y - W[1] * 0.2]), puff(0.3), hi, { line: false }), n(0.5 * a));
  // curls budding off the top of the rope
  for (let i = 1; i < P.length - 1; i += 2) { const r = W[Math.min(W.length - 1, i)] * (0.34 + 0.2 * h2(seed, i)) * (0.8 + 0.2 * Math.sin(t * 1.3 + i)), cx = P[i][0] + Math.sin(t * 0.5 + i) * r * 0.4, cy = P[i][1] - W[1] * 0.42; s += op_(shape(ell(cx, cy, r, r * 0.86, 9), mix(body, hi, 0.35), { line: false, seed: seed + i, jit: r * 0.08 }), n(0.5 * a)) + ink(ell(cx, cy, r * 0.62, r * 0.5, 7).slice(0, 5), { w: 1.8, col: mix(body, "#1a1030", 0.4), op: n(0.5 * a), seed: seed + i }); }
  return s + ink(P.map(([x, y]) => [x, y - W[1] * 0.46]), { w: 2, col: mix(body, "#1a1030", 0.45), op: n(0.45 * a), seed, taper: 0.3 });
}
// smoke ropes rolling across a screen band (y0..y1), k ropes, drifting to the right; dens 0..1
export function smokeBand(t, y0, y1, k = 5, dens = 1, seed = 70000, o = {}) {
  if (dens <= 0.02) return ""; let s = "";
  for (let i = 0; i < k; i++) { const yb = lerp(y0, y1, (i + 0.5) / k) + 20 * Math.sin(t * 0.4 + i), w = (o.w || 120) * (0.7 + 0.6 * h2(seed, i)) * (0.5 + 0.5 * dens), ph = t * (0.5 + 0.3 * h2(seed, i, 2)) + i * 1.9, pts = [];
    for (let x = -160; x <= 1240; x += 140) pts.push([x + ((t * 26 * (0.6 + h2(seed, i, 3))) % 140), yb + Math.sin(x * 0.006 + ph) * w * 0.55 + Math.sin(x * 0.013 - ph * 1.7) * w * 0.25]);
    s += rope(pts, [w * 0.8, w, w * 1.1, w, w * 1.15, w * 0.9, w], t, seed + i * 13, { op: (o.op ?? 0.9) * (0.55 + 0.45 * dens), col: i % 2 ? SC.smoke : mix(SC.smoke, "#3a3058", 0.35), hi: o.hi, glow: o.glow }); }
  return s;
}
// a rising smoke column from a world point: ropes that widen + lean with the wind as they climb (screen px)
function column(x, y, h, w, t, seed, o = {}) {
  const lean = o.lean ?? 0.35, N = o.n || 13, a_ = o.op ?? 0.9, F = t * 0.16, fr = F % 1, f0 = Math.floor(F); let A = "", B = "", C = "", D = "";
  for (let i = N - 1; i >= 0; i--) { const u = (i + fr) / N, id = i - f0, r = w * (0.4 + 1.7 * u) * (0.8 + 0.4 * h2(seed, id)), xx = x + lean * h * u * u + Math.sin(u * 6 + seed) * w * 0.5 * u + (h2(seed, id, 2) - 0.5) * r * 0.9, yy = y - h * u, op = n(a_ * Math.min(1, u * 5) * (1 - u) ** 0.7);
    if (o.glow && u < 0.4) D += `<circle cx="${n(xx)}" cy="${n(yy + r * 0.3)}" r="${n(r * 1.1)}" fill="${o.glow}" opacity="${n(0.3 * (1 - u / 0.4))}"/>`;
    A += `<circle cx="${n(xx + r * 0.22)}" cy="${n(yy + r * 0.16)}" r="${n(r * 1.08)}" fill="${mix(SC.smoke, "#2a2248", 0.5)}" opacity="${op}"/>`; B += `<circle cx="${n(xx)}" cy="${n(yy)}" r="${n(r)}" fill="${SC.smoke}" opacity="${op}"/>`; C += `<circle cx="${n(xx - r * 0.26)}" cy="${n(yy - r * 0.26)}" r="${n(r * 0.6)}" fill="${o.hi || SC.smokeH}" opacity="${n(op * 0.75)}"/><path d="M${n(xx - r * 0.8)},${n(yy - r * 0.2)}a${n(r * 0.8)},${n(r * 0.8)} 0 0,1 ${n(r * 0.9)},${n(-r * 0.66)}" fill="none" stroke="#2a2248" stroke-width="${n(clamp(r * 0.05, 1.2, 3))}" opacity="${n(op * 0.6)}" stroke-linecap="round"/>`; }
  return D + A + B + C;
}
// heavy smoke with volume: three soft (blurred) banks of billows hanging from the top of the frame down to y1, dark
// grey-brown, the lowest bank warm from the fire under it, rolling slowly; a few inked scallops keep it a cel
export function smokeMass(t, y1, dens = 1, seed = 70500, o = {}) {
  if (dens <= 0.02) return ""; let s = ""; const cols = o.cols || ["#9a7460", "#5e4a46", "#342a30"], y0 = o.y0 ?? -120;
  for (let L = 0; L < 3; L++) { const yb = lerp(y1, lerp(y0, y1, 0.42), L / 2), N = 7 + L, sp = 1400 / N, dr = (t * (14 + 9 * L) * (L % 2 ? -1 : 1)) % sp; let c = "", sc = "", gl = "";
    for (let i = -1; i <= N + 1; i++) { const id = i, r = sp * (0.62 + 0.3 * h2(seed + L, id)), cx = -160 + i * sp + dr + sp * 0.3 * h2(seed + L, id, 2), cy = yb - r * 0.62 + 34 * Math.sin(t * 0.5 + id * 1.7 + L);
      c += `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}"/>`;
      if (L === 0 && o.glow) gl += `<ellipse cx="${n(cx)}" cy="${n(cy + r * 0.72)}" rx="${n(r * 0.8)}" ry="${n(r * 0.3)}" fill="${o.glow}" opacity="${n(0.3 * dens)}"/>`;
      if (L < 2 && (id & 1) === 0) sc += `<path d="M${n(cx - r * 0.72)},${n(cy + r * 0.62)} a${n(r)},${n(r)} 0 0,0 ${n(r * 1.44)},${n(-r * 0.04)}" fill="none" stroke="#241a22" stroke-width="${3.4 - L}" stroke-linecap="round" opacity="${n(0.3 * dens)}"/>`; }
    s += `<g fill="${cols[L]}" opacity="${n(clamp(dens * (0.78 + 0.1 * L)))}" style="filter:blur(${12 + 5 * L}px)">${c}<rect x="-200" y="${n(y0 - 300)}" width="1500" height="${n(Math.max(0, yb - sp * 0.9 - y0 + 300))}"/></g>` + (gl ? `<g style="filter:blur(22px);mix-blend-mode:screen">${gl}</g>` : "") + sc; }
  return s;
}
function columnRopes(x, y, h, w, t, seed, o = {}) {
  let s = ""; const lean = o.lean ?? 0.35;
  for (let j = 0; j < (o.k || 3); j++) { const pts = [], off = (j - 1) * w * 0.5; for (let i = 0; i <= 7; i++) { const a = i / 7, yy = y - h * a; pts.push([x + off * (0.4 + a) + lean * h * a * a + Math.sin(a * 5 + t * 0.6 + j * 2) * w * 0.3 * a, yy]); }
    s += rope(pts, [w * 0.3, w * 0.5, w * 0.8, w * 1.1, w * 1.4, w * 1.7, w * 1.9, w * 2.1], t, seed + j * 17, { op: o.op ?? 0.9, col: j === 1 ? mix(SC.smoke, "#3a3058", 0.3) : SC.smoke, hi: o.hi, glow: o.glow }); }
  return s;
}
// embers: sparks rising + drifting (screen space), k of them, from a source band
export function embers(t, k = 40, o = {}) {
  const { seed = 71000, x0 = 0, x1 = 1080, y0 = 1920, rise = 1500, drift = 120, r0 = 4 } = o; let a = "", b = "";
  for (let i = 0; i < k; i++) { const life = (t * (0.22 + 0.25 * h2(seed, i)) + h2(seed, i, 2)) % 1, x = lerp(x0, x1, h2(seed, i, 3)) + Math.sin(life * 7 + i) * 40 + drift * life, y = y0 - rise * life * (0.5 + 0.5 * h2(seed, i, 4)), r = r0 * (0.5 + h2(seed, i, 5)) * (1 - life * 0.6);
    if (life < 0.55) a += cp(x, y, r); else b += cp(x, y, r * 0.8); }
  return `<path d="${a}" fill="#ffd66a"/><path d="${a}" fill="#ff7a1e" opacity="0.5" transform="translate(2 3)"/><path d="${b}" fill="#ff8a2a" opacity="0.7"/>`;
}
// warm light thrown up from below over a card (masked by the card itself): the fire on faces, robes, snow clothes
function underLit(svg, k, y0, y1, col = "#ff8a2a") {
  if (k <= 0.02) return svg; const id = uid("ul"), gid = uid("ug");
  return svg + `<defs><linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="0" y1="${n(y0)}" x2="0" y2="${n(y1)}"><stop offset="0" stop-color="${col}" stop-opacity="${n(0.92 * k)}"/><stop offset="0.6" stop-color="${col}" stop-opacity="${n(0.6 * k)}"/><stop offset="1" stop-color="#ffb060" stop-opacity="${n(0.28 * k)}"/></linearGradient><mask id="${id}"><g style="filter:brightness(0) invert(1)">${svg}</g></mask></defs><rect x="-1400" y="${n(Math.min(y0, y1) - 200)}" width="2800" height="${n(Math.abs(y1 - y0) + 400)}" fill="url(#${gid})" mask="url(#${id})" style="mix-blend-mode:soft-light"/><rect x="-1400" y="${n(Math.min(y0, y1) - 200)}" width="2800" height="${n(Math.abs(y1 - y0) + 400)}" fill="url(#${gid})" mask="url(#${id})" opacity="0.4" style="mix-blend-mode:screen"/>`;
}

// ================================================================ PEOPLE (cards, design px, feet at y 0, MPP metres per px)
export const MPP = 0.0021;
// an arm: ONLY limbs.mjs attachedArm (through crime-walls arm()), ink weight kept, + small nails on the open fingers
// the hand itself (in attachedArm's hand space: wrist at 0,0, fingers toward -y, the back of the hand to us): a tapered
// palm, four separate tapered fingers (two joints each, a knuckle crease, a small nail), the thumb low on the side
function hand2(pose, skin, sw) {
  const sS = mix(skin, "#7a3a50", 0.42), nail = mix(skin, "#ffffff", 0.5), ik = PAL.ink, st = (w) => n(w * sw);
  const cup = pose === "cup", grip = pose === "grip", palm = pose === "palm", point = pose === "point";
  const SP = cup ? [-9, -3, 3, 9] : palm ? [-5, -1, 2, 7] : grip ? [-3, -1, 1, 4] : point ? [-2, -1, 1, 4] : [-11, -3, 4, 13];
  const BX = [-52, -18, 17, 49], BY = [-150, -163, -159, -144], FL = [134, 154, 142, 108], FW = [33, 35, 33, 28];
  const fing = (L, w, curled) => { const a = w / 2, b = w * 0.36, d = `M${n(-a)},12 L${n(-a * 0.96)},${n(-L * 0.5)} L${n(-b)},${n(-L + b)} Q${n(-b)},${n(-L)} 0,${n(-L)} Q${n(b)},${n(-L)} ${n(b)},${n(-L + b)} L${n(a * 0.96)},${n(-L * 0.5)} L${n(a)},12`;
    let f = `<path d="${d}Z" fill="${skin}"/><path d="${d}" fill="none" stroke="${ik}" stroke-width="${st(2.6)}" stroke-linejoin="round" stroke-linecap="round"/>`;
    f += `<path d="M${n(-a * 0.55)},2 q${n(a * 0.55)},-9 ${n(a * 1.1)},0" fill="none" stroke="${sS}" stroke-width="${st(2.2)}" stroke-linecap="round"/>`;
    if (curled) return f + `<path d="M${n(-a * 0.7)},${n(-L * 0.62)} q${n(a * 0.7)},7 ${n(a * 1.4)},0" fill="none" stroke="${sS}" stroke-width="${st(2.4)}" stroke-linecap="round"/><path d="M${n(-b)},${n(-L + b)} Q0,${n(-L + b * 2.4)} ${n(b)},${n(-L + b)} Q${n(b)},${n(-L)} 0,${n(-L)} Q${n(-b)},${n(-L)} ${n(-b)},${n(-L + b)}Z" fill="${sS}" opacity="0.35"/>`;
    f += `<path d="M${n(-a * 0.6)},${n(-L * 0.42)} q${n(a * 0.6)},6 ${n(a * 1.2)},0 M${n(-a * 0.5)},${n(-L * 0.7)} q${n(a * 0.5)},5 ${n(a)},0" fill="none" stroke="${sS}" stroke-width="${st(2)}" stroke-linecap="round" opacity="0.8"/>`;
    return f + `<path d="M${n(-b * 0.7)},${n(-L + b * 2.2)} L${n(-b * 0.72)},${n(-L + b * 0.8)} Q0,${n(-L + 3)} ${n(b * 0.72)},${n(-L + b * 0.8)} L${n(b * 0.7)},${n(-L + b * 2.2)} Q0,${n(-L + b * 2.6)} ${n(-b * 0.7)},${n(-L + b * 2.2)}Z" fill="${nail}" stroke="${sS}" stroke-width="${st(1.5)}"/>`; };
  const ta = palm ? -60 : grip ? -26 : point ? -22 : -46, tl = grip || point ? 88 : 114;
  let s = `<g transform="translate(-50,-38) rotate(${ta})">${fing(tl, 42, false)}</g>`;
  s += `<path d="M-56,16 C-64,-30 -76,-96 -70,-144 Q-40,-176 0,-178 Q40,-176 66,-140 C72,-90 62,-30 56,16 Q0,30 -56,16Z" fill="${skin}" stroke="${ik}" stroke-width="${st(2.8)}" stroke-linejoin="round"/>`;
  s += `<path d="M30,14 C40,-40 52,-100 48,-150 L66,-140 C72,-90 62,-30 56,16Z" fill="${sS}" opacity="0.3"/><path d="M-18,-146 L-12,-70 M17,-144 L12,-70" fill="none" stroke="${sS}" stroke-width="${st(2)}" stroke-linecap="round" opacity="0.4"/><path d="M-40,2 q40,12 82,0" fill="none" stroke="${sS}" stroke-width="${st(2)}" opacity="0.5"/>`;
  for (let i = 3; i >= 0; i--) { const cur = grip || (point && i > 0), L = FL[i] * (cur ? 0.46 : point ? 1.12 : 1); s += `<g transform="translate(${BX[i]},${BY[i]}) rotate(${SP[i]})">${fing(L, FW[i], cur)}</g>`; }
  if (cup) return `<g transform="scale(0.6,1)">${s}</g>`;   // a hand seen edge-on, curved round the mouth
  return s;
}
// an arm: limbs.mjs attachedArm (through crime-walls arm()) draws the sleeve, the cuff and places the hand; the hand's
// fingers are redrawn by hand2 in the same wrist space. o.side (-1 | 1 = the body's left / right arm) or the frame side
// puts the thumb on the inside; o.mirror forces it.
export function arm(root, hand, o = {}) {
  const r = rootPoint(root), dx = hand.x - r.x, dy = hand.y - r.y, len = Math.hypot(dx, dy), k = clamp(o.scale ?? 0.2, 0.15, Math.max(0.15, len / 300));
  let s = wlArm(root, hand, { skin: SK, ...o, scale: k, inkW: (o.inkW ?? 3.2) * (o.frame ? 1 : AK) });
  const pose = o.pose || "open", cut = s.indexOf('<path d="M-72,-40'); if (cut < 0) return s;
  const m = /stroke-width="([\d.]+)"/.exec(s), sw = m ? +m[1] / 3 : 1, a = Math.atan2(dx, -dy), want = o.side != null ? -o.side : (hand.x > 540 ? -1 : 1);
  const mir = o.mirror ?? (Math.abs(Math.cos(a)) > 0.3 ? Math.sign(-Math.cos(a)) !== want : Math.sin(a) < 0);
  let nn = "";
  if (o.stain) nn += `<path d="M-70,${n(o.stain * 1)}l30,-26 22,30 30,-34 24,36 34,-22 6,150q-90,40 -176,-6z" fill="#5a1418" opacity="0.92"/><path d="M-84,${n(o.stain - 6)}l34,-30 26,34 30,-38 28,40 40,-26" fill="none" stroke="${mix(o.sleeve || "#888888", "#ffffff", 0.5)}" stroke-width="7" stroke-linejoin="round"/><path d="M-40,${n(o.stain + 60)}q30,40 10,90M20,${n(o.stain + 40)}q20,50 50,60" fill="none" stroke="#3a0c10" stroke-width="6" opacity="0.6"/>`;
  return s.slice(0, cut) + (mir ? `<g transform="scale(-1,1)">` : "<g>") + hand2(pose, o.skin || SK, sw) + "</g>" + nn + "</g>";
}
// a bent arm: the upper arm (a sleeve tube, shoulder -> elbow) + arm() from the elbow (the forearm + the hand)
export function arm2(root, elbow, hand, o = {}) {
  const len = Math.hypot(hand.x - elbow.x, hand.y - elbow.y), k = clamp(o.scale ?? 0.2, 0.15, Math.max(0.15, len / 300)), w = 236 * k;
  return tube(pp(root.x, root.y, lerp(root.x, elbow.x, 0.55), lerp(root.y, elbow.y, 0.55), elbow.x, elbow.y), [w * 1.12, w * 1.04, w], o.sleeve || "#7a5a4a", { seed: o.seed || 51900, w: 3 }) + arm(elbow, hand, o) + elbowFolds(root, elbow, hand, w, o.sleeve || "#7a5a4a");
}
function elbowFolds(r, e, h, w, col) { const ux = e.x - r.x, uy = e.y - r.y, L = Math.hypot(ux, uy) || 1, vx = h.x - e.x, vy = h.y - e.y, M = Math.hypot(vx, vy) || 1, c = mix(col, "#1a1030", 0.5); let s = "";
  for (const [k, q] of [[-0.16, 0.42], [-0.05, 0.3], [0.08, 0.36]]) { const cx = e.x + (k < 0 ? ux / L * k * L : vx / M * k * M), cy = e.y + (k < 0 ? uy / L * k * L : vy / M * k * M), nx = k < 0 ? -uy / L : -vy / M, ny = k < 0 ? ux / L : vx / M; s += `<path d="M${n(cx - nx * w * q)},${n(cy - ny * w * q)} Q${n(cx + (ux / L) * w * 0.12)},${n(cy + (uy / L) * w * 0.12)} ${n(cx + nx * w * q * 0.6)},${n(cy + ny * w * q * 0.6)}" fill="none" stroke="${c}" stroke-width="${n(clamp(w * 0.035, 1.2, 4))}" stroke-linecap="round" opacity="0.6"/>`; }
  return s; }
// a patterned cloth shape: fill + a clipped pattern (quilt diamonds, dots, stripes, plaid, small flowers) + ink + folds
function cloth(pts, fill, o = {}) {
  const d = smooth(o.jit ? pts.map(([x, y], i) => [x + (h2(o.seed || 1, i) - 0.5) * 2 * o.jit, y + (h2(o.seed || 1, i, 2) - 0.5) * 2 * o.jit]) : pts, true), path = "M" + d.map((q) => `${n(q[0])},${n(q[1])}`).join("L") + "Z";
  let s = `<path d="${path}" fill="${fill}"/>`; const pt = o.pat;
  if (pt) {
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const q of d) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    const id = uid("ct"), gp = pt.gap || 26, a = pt.a || mix(fill, "#000000", 0.25), b = pt.b || mix(fill, "#ffffff", 0.4); let p = "";
    if (pt.kind === "quilt") { let dd = ""; for (let x = x0 - (y1 - y0); x < x1 + (y1 - y0); x += gp) dd += `M${n(x)},${n(y0)}l${n(y1 - y0)},${n(y1 - y0)}M${n(x)},${n(y0)}l${n(-(y1 - y0))},${n(y1 - y0)}`; p = `<path d="${dd}" fill="none" stroke="${a}" stroke-width="2" opacity="0.7"/>`; let dt = ""; for (let y = y0, j = 0; y < y1; y += gp / 2, j++) for (let x = x0 + (j % 2 ? gp / 2 : 0); x < x1; x += gp) dt += cp(x, y + gp / 2, 1.6); p += `<path d="${dt}" fill="${b}" opacity="0.8"/>`; }
    else if (pt.kind === "dots") { let dt = ""; for (let y = y0, j = 0; y < y1; y += gp * 0.7, j++) for (let x = x0 + (j % 2 ? gp / 2 : 0); x < x1; x += gp) dt += cp(x, y, pt.r || 3.2); p = `<path d="${dt}" fill="${b}" opacity="0.9"/>`; }
    else if (pt.kind === "stripe") { let dd = ""; if (pt.h) for (let y = y0; y < y1; y += gp) dd += `M${n(x0)},${n(y)}H${n(x1)}`; else for (let x = x0; x < x1; x += gp) dd += `M${n(x)},${n(y0)}V${n(y1)}`; p = `<path d="${dd}" fill="none" stroke="${a}" stroke-width="${pt.w || gp * 0.4}" opacity="0.75"/>`; }
    else if (pt.kind === "plaid") { let dd = "", de = ""; for (let x = x0; x < x1; x += gp) { dd += `M${n(x)},${n(y0)}V${n(y1)}`; de += `M${n(x + gp * 0.55)},${n(y0)}V${n(y1)}`; } for (let y = y0; y < y1; y += gp) { dd += `M${n(x0)},${n(y)}H${n(x1)}`; de += `M${n(x0)},${n(y + gp * 0.55)}H${n(x1)}`; } p = `<g transform="rotate(${pt.ang ?? -5} ${n((x0 + x1) / 2)} ${n((y0 + y1) / 2)})"><path d="${dd}" fill="none" stroke="${a}" stroke-width="${n(gp * 0.34)}" opacity="0.5"/><path d="${de}" fill="none" stroke="${b}" stroke-width="2" opacity="0.75"/></g>`; }
    else if (pt.kind === "floral") { let dp = "", dc = ""; for (let y = y0, j = 0; y < y1; y += gp * 0.8, j++) for (let x = x0 + (j % 2 ? gp / 2 : 0); x < x1; x += gp) { for (let q = 0; q < 4; q++) dp += cp(x + Math.cos(q * PI / 2 + j) * 3.4, y + Math.sin(q * PI / 2 + j) * 3.4, 2.4); dc += cp(x, y, 1.5); } p = `<path d="${dp}" fill="${a}" opacity="0.85"/><path d="${dc}" fill="${b}"/>`; }
    s += `<clipPath id="${id}"><path d="${path}"/></clipPath><g clip-path="url(#${id})">${p}</g>`;
  }
  return s + (o.line === false ? "" : ink(d, { w: o.w ?? 3.4, seed: o.seed || 1, closed: true, raw: true }));
}
const foldsV = (x0, x1, y0, y1, k, seed, sway = 0, op = 0.5) => { let s = ""; for (let i = 0; i < k; i++) { const u = (i + 0.5) / k, a = lerp(x0, x1, u) * 0.55, b = lerp(x0, x1, u) + sway * (0.5 + u); s += fine(pp(a, lerp(y0, y1, 0.12 + 0.2 * h2(seed, i)), lerp(a, b, 0.6), lerp(y0, y1, 0.6), b, y1 - 6), { seed: seed + i, w: 1.8, op }); } return s; };

// ---- THE CAST's heads. One parametric head: skull + ears (headBase), the face (faceF: eyes with lids + lashes + iris,
// brows, nose, lips; mouths incl. the gap-tooth "grin"), then the hair by style, age lines, the fire's under-light.
const HD = {
  jennie: { hw: 54, hh: 70, hair: "#3b2a30", style: "pin", seed: 61000, lashes: 2, bags: 1, iris: "#5a4030", age: 1, lipK: 0.45 },
  jennieOld: { hw: 54, hh: 70, hair: "#bdb9c2", style: "pin", seed: 61100, lashes: 1, bags: 2, iris: "#5a4030", age: 2, sk: "#ecc6ae", lipK: 0.3 },
  george: { hw: 62, hh: 78, hair: "#3a3036", style: "short", seed: 61200, bags: 2, iris: "#4a3a2a", mous: 1, grey: 1, bones: true, age: 1, sk: "#e6ae8a", jaw: 0.88, lipK: 0.3 },
  marion: { hw: 52, hh: 68, hair: "#4c3028", style: "waves", seed: 61300, lashes: 3, bags: 0, iris: "#5a4030", blush: true, lipK: 0.6, jaw: 0.78 },
  maurice: { hw: 52, hh: 67, hair: "#3a2a28", style: "side", seed: 61400, bags: 0, iris: "#4a3a2a", lipK: 0.3, jaw: 0.8 },
  martha: { hw: 50, hh: 64, hair: "#5c3a28", style: "braids", seed: 61500, lashes: 2, bags: 0, iris: "#5a4030", blush: true, lipK: 0.42, jaw: 0.78 },
  louis: { hw: 50, hh: 61, hair: "#2e2228", style: "cow", seed: 61600, bags: 0, iris: "#4a3626", blush: true, freckles: true, gap: true, lipK: 0.34, jaw: 0.8, browW: 3.4 },
  jennieJr: { hw: 48, hh: 59, hair: "#3b2a30", style: "bob", seed: 61700, lashes: 2, bags: 0, iris: "#5a4030", blush: true, lipK: 0.42, jaw: 0.78 },
  betty: { hw: 47, hh: 56, hair: "#6e4830", style: "curls", seed: 61800, lashes: 2, bags: 0, iris: "#5a4030", blush: true, lipK: 0.45, jaw: 0.76 },
  john: { hw: 58, hh: 74, hair: "#3a2a28", style: "side", seed: 61900, bags: 1, iris: "#4a3a2a", lipK: 0.3, jaw: 0.86 },
  georgeJr: { hw: 54, hh: 70, hair: "#4a342a", style: "short", seed: 62000, bags: 0, iris: "#4a3a2a", lipK: 0.3, jaw: 0.82 },
  man: { hw: 60, hh: 78, hair: "#2a2428", style: "hat", seed: 62100, bags: 2, iris: "#3a3030", age: 1, sk: "#dcae90", jaw: 0.9, lipK: 0.2 },
  detective: { hw: 58, hh: 76, hair: "#5a5048", style: "hat", seed: 62300, bags: 1, iris: "#3a4a5a", age: 1, sk: "#e6bea0", jaw: 0.84, lipK: 0.2 },
  young: { hw: 57, hh: 75, hair: "#2e2228", style: "cow", seed: 62200, cow: 0.85, browW: 4, bags: 0, iris: "#4a3626", gap: true, lipK: 0.3, jaw: 0.86, bones: true },
};
function grinMouth(mx, my, hw, hh, lip, seed, o = {}) {
  const k = o.grinK ?? 1, w = hw * 0.36 * (0.8 + 0.2 * k), hg = hh * 0.22 * k, top = (x) => my - hg * (0.02 + 0.3 * ((x - mx) / w) ** 2);
  let s = shape(pp(mx - w, top(mx - w), mx - w * 0.5, top(mx - w * 0.5), mx, top(mx), mx + w * 0.5, top(mx + w * 0.5), mx + w, top(mx + w), mx + w * 0.66, my + hg * 0.62, mx, my + hg, mx - w * 0.66, my + hg * 0.62), PAL.mouth, { seed, w: 2.6 });
  s += shape(ell(mx, my + hg * 0.72, w * 0.42, hg * 0.24, 9), "#c8586a", { line: false });
  // the upper teeth, one by one; the two front ones stand apart (the gap) when o.gap
  const tw = w * 0.25, gp = o.gap ? tw * 0.34 : tw * 0.06;
  for (const [i, x0, x1] of [[2, mx - gp / 2 - tw * 1.9, mx - gp / 2 - tw * 1.06], [3, mx + gp / 2 + tw * 1.06, mx + gp / 2 + tw * 1.9], [0, mx - gp / 2 - tw, mx - gp / 2], [1, mx + gp / 2, mx + gp / 2 + tw]]) { const th = hg * (i < 2 ? 0.46 : 0.34), y0 = Math.max(top(x0), top(x1)) - 1; s += shape(pp(x0, y0, x1, y0, x1 + 0.5, y0 + th * 0.7, x1 - 2.5, y0 + th, x0 + 2.5, y0 + th, x0 - 0.5, y0 + th * 0.7), "#f8f4ec", { seed: seed + 3 + i, w: 1.4 }); }
  s += ink(pp(mx - w - 2, top(mx - w) - 1, mx - w * 0.5, top(mx - w * 0.5) - 1, mx, top(mx) - 1, mx + w * 0.5, top(mx + w * 0.5) - 1, mx + w + 2, top(mx + w) - 1), { seed: seed + 1, w: 3, col: mix(lip, "#4a1020", 0.45) });
  s += ink(pp(mx - w * 0.5, my + hg * 1.12, mx, my + hg * 1.2, mx + w * 0.5, my + hg * 1.12), { w: 2.4, col: lip, op: 0.8 });
  for (const sd of [-1, 1]) s += fine(pp(mx + sd * (w + 5), top(mx + w) - 9, mx + sd * (w + 10), top(mx + w) + 2, mx + sd * (w + 5), top(mx + w) + 12), { w: 1.8, op: 0.6 });
  return s;
}
const capPts = (hw, hh, line) => pp(-hw * 1.04, -hh * 0.02, -hw * 1.05, -hh * 0.6, -hw * 0.62, -hh * 1.07, 0, -hh * 1.15, hw * 0.62, -hh * 1.07, hw * 1.05, -hh * 0.6, hw * 1.04, -hh * 0.04, ...line);
export function head(who, e = {}) {
  const d = HD[who], { hw, hh, hair, seed } = d, sk = d.sk || SK, hd = mix(hair, "#000000", 0.38), sw = (e.sway || 0) * 3, st = d.style, lip = mix(sk, "#b8505a", d.lipK ?? 0.42); let h = "";
  // --- hair behind the skull
  if (st === "waves") { h += shape(pp(-hw * 1.1, -hh * 0.6, -hw * 1.28 + sw, hh * 0.5, -hw * 1.2 + sw, hh * 1.18, -hw * 0.6, hh * 1.3, hw * 0.6, hh * 1.3, hw * 1.2 + sw, hh * 1.18, hw * 1.28 + sw, hh * 0.5, hw * 1.1, -hh * 0.6, 0, -hh * 1.16), mix(hair, "#000000", 0.12), { seed, jit: 2, w: 3.4 }); for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) h += shape(ell(sd * hw * (1.22 - i * 0.24) + sw, hh * (1.14 + 0.06 * (i % 2)), hw * 0.2, hh * 0.17, 9), hair, { seed: seed + 3 + i + sd, w: 2.4 }) + fine(ell(sd * hw * (1.22 - i * 0.24) + sw, hh * 1.14, hw * 0.1, hh * 0.08, 7).slice(0, 5), { w: 1.6, col: hd }); }
  if (st === "braids") for (const sd of [-1, 1]) { const ax = pp(sd * hw * 0.92, hh * 0.1, sd * hw * 1.12 + sw * 0.5, hh * 0.9, sd * hw * 1.02 + sw, hh * 1.9); h += tube(ax, [hw * 0.4, hw * 0.42, hw * 0.3], hair, { seed: seed + 3 + sd, w: 3 }); for (let i = 0; i < 6; i++) { const y = hh * (0.3 + i * 0.26), x = sd * hw * (0.97 + 0.1 * Math.sin(i)) + sw * i / 6; h += fine(pp(x - hw * 0.17, y, x, y + hh * 0.1, x + hw * 0.17, y), { w: 1.8, col: hd, op: 0.8 }); } h += shape(pp(sd * hw * 1.02 + sw - 22, hh * 1.84, sd * hw * 1.02 + sw, hh * 1.92, sd * hw * 1.02 + sw + 22, hh * 1.84, sd * hw * 1.02 + sw + 18, hh * 2.06, sd * hw * 1.02 + sw, hh * 1.98, sd * hw * 1.02 + sw - 18, hh * 2.06), "#c83a3a", { seed: seed + 6 + sd, w: 2.2 }) + tube(pp(sd * hw * 1.02 + sw, hh * 2.0, sd * hw * 1.0 + sw * 1.3, hh * 2.3), [hw * 0.22, 4], hair, { seed: seed + 8 + sd, w: 2.4 }); }
  if (st === "pin") h += shape(ell(0, -hh * 1.08, hw * 0.5, hh * 0.3, 11), hair, { seed: seed + 2, w: 3 }) + strands((u) => pp(-hw * 0.4 + u * hw * 0.8, -hh * 1.3, -hw * 0.3 + u * hw * 0.6, -hh * 0.95), hd, seed + 3, 4) + (d.age < 2 ? ink(pp(hw * 0.2, -hh * 1.3, hw * 0.5, -hh * 1.12), { w: 3, col: "#c9a64a" }) : "");
  if (st === "bob") h += shape(pp(-hw * 1.12, -hh * 0.6, -hw * 1.22 + sw, hh * 0.56, -hw * 0.9 + sw, hh * 0.74, hw * 0.9 + sw, hh * 0.74, hw * 1.22 + sw, hh * 0.56, hw * 1.12, -hh * 0.6, 0, -hh * 1.16), hair, { seed, jit: 2, w: 3.4 }) + strands((u) => pp((u < 0.5 ? -1 : 1) * hw * (1.02 + 0.1 * u), -hh * 0.2, (u < 0.5 ? -1 : 1) * hw * (1.1 + 0.06 * u) + sw, hh * 0.62), hd, seed + 3, 6);
  if (st === "curls") for (let i = 0; i < 9; i++) { const a = PI * (0.08 + i / 8 * 0.84), x = -Math.cos(a) * hw * 1.12 + sw * 0.4, y = -Math.sin(a) * hh * 0.86 - hh * 0.1 + (i === 0 || i === 8 ? hh * 0.5 : 0); h += shape(ell(x, y, hw * 0.3, hh * 0.27, 9), i % 2 ? hair : mix(hair, "#000000", 0.14), { seed: seed + 3 + i, w: 2.6 }); }
  h += headBase(hw, hh, sk, seed, { jaw: d.jaw, bones: d.bones });
  if (e.back) {
    // a 3/4 back view (e.turn): the far cheek, brow, nose tip, open mouth + chin show past the hair on that side
    if (e.turn) { const sd = e.turn > 0 ? 1 : -1, P = pp(sd * hw * 0.60, -hh * 0.4, sd * hw * 1.14, -hh * 0.34, sd * hw * 1.26, -hh * 0.08, sd * hw * 1.23, hh * 0.04, sd * hw * 1.43, hh * 0.24, sd * hw * 1.26, hh * 0.33, sd * hw * 1.29, hh * 0.44, sd * hw * 1.22, hh * 0.56, sd * hw * 1.26, hh * 0.68, sd * hw * 1.14, hh * 0.9, sd * hw * 0.60, hh * 1.0, sd * hw * 0.50, 0);
      h += shape(P, sk, { seed: seed + 60, w: 3 }) + (e.fire ? op_(shape(P, "#ff9a4a", { line: false }), 0.7 * clamp(e.fire)).replace("/>", ' style="mix-blend-mode:multiply"/>') : "");
      h += ink(pp(sd * hw * 1.02, -hh * 0.16, sd * hw * 1.22, -hh * 0.12), { w: 4, seed: seed + 61 }) + ink(pp(sd * hw * 1.06, -hh * 0.02, sd * hw * 1.18, 0), { w: 2.4, seed: seed + 62 });
      if (e.mouth === "open" || e.mouth === "o") h += shape(pp(sd * hw * 1.02, hh * 0.46, sd * hw * 1.28, hh * 0.42, sd * hw * 1.24, hh * 0.62, sd * hw * 1.06, hh * 0.6), "#4a1a22", { seed: seed + 63, w: 2 }); else h += ink(pp(sd * hw * 1.06, hh * 0.52, sd * hw * 1.26, hh * 0.5), { w: 2.4, seed: seed + 63 });
      if (d.mous) h += shape(pp(sd * hw * 0.96, hh * 0.34, sd * hw * 1.30, hh * 0.32, sd * hw * 1.34, hh * 0.44, sd * hw * 1.02, hh * 0.44), mix(hair, "#8a8088", 0.3), { seed: seed + 64, w: 2.2 }); }
    h += backEars(hw, hh, seed + 7) + g(hairBack(hw, hh, hair, seed + 5, st === "short" || st === "side" || st === "cow" ? 0.72 : 0.92), { x: e.turn ? -(e.turn > 0 ? 1 : -1) * hw * 0.22 : 0 });
    if (st === "pin") h += shape(ell(0, -hh * 0.2, hw * 0.46, hh * 0.36, 11), mix(hair, "#ffffff", 0.06), { seed: seed + 8, w: 3 }) + strands((u) => pp(-hw * 0.34, -hh * (0.4 - u * 0.4), 0, -hh * (0.5 - u * 0.44), hw * 0.34, -hh * (0.4 - u * 0.4)), hd, seed + 9, 4);
    if (st === "cow") h += cowlick(hw, hh, hair, hd, seed, sw, d.cow ?? 0.8);
    if (st === "hat") h += hat(hw, hh, seed, true);
    if (d.grey) for (const sd of [-1, 1]) h += ink(pp(sd * hw * 0.98, -hh * 0.4, sd * hw * 0.94, hh * 0.1), { w: 5, col: "#a8a0a0", op: 0.8 });
    return h;
  }
  const trn = clamp(e.turn || 0, -1, 1);
  h += g(faceF(e, hw, hh, seed + 10, { sk, blush: d.blush, bags: d.bags ?? 0, lashes: d.lashes || 0, iris: d.iris, lip, lines: d.age > 1 || !!d.mous, browW: d.browW ?? (d.lashes ? 2.1 : 4.2), bones: d.bones, gap: d.gap, grinK: e.grinK, my: d.mous ? hh * 0.66 : undefined }), { x: trn * hw * 0.14 });
  if (d.age) { for (const sd of [-1, 1]) for (let i = 0; i < d.age + 1; i++) h += fine(pp(sd * hw * 0.74, -hh * 0.1 + i * 7, sd * hw * 0.86, -hh * 0.06 + i * 10), { w: 1.4, op: 0.5 }); for (let i = 0; i < d.age; i++) h += fine(pp(-hw * 0.4, -hh * (0.5 - i * 0.09), 0, -hh * (0.54 - i * 0.09), hw * 0.4, -hh * (0.5 - i * 0.09)), { seed: seed + 30 + i, w: 1.6, op: 0.5 }); }
  if (d.age > 1) for (const sd of [-1, 1]) h += fine(pp(sd * hw * 0.5, hh * 0.52, sd * hw * 0.46, hh * 0.78), { w: 1.6, op: 0.5 }) + fine(pp(sd * hw * 0.2, hh * 0.06, sd * hw * 0.42, hh * 0.2, sd * hw * 0.6, hh * 0.22), { w: 1.4, op: 0.4 });
  if (d.freckles) h += dots(-hw * 0.66, hh * 0.1, hw * 1.32, hh * 0.18, 18, { seed: seed + 11, col: "#b87050", r0: 1.5, op: 0.7 });
  if (d.mous) h += shape(pp(-hw * 0.46, hh * 0.58, -hw * 0.12, hh * 0.42, 0, hh * 0.46, hw * 0.12, hh * 0.42, hw * 0.46, hh * 0.58, hw * 0.3, hh * 0.63, 0, hh * 0.55, -hw * 0.3, hh * 0.63), mix(hair, "#8a8088", 0.3), { seed: seed + 32, w: 2.6 }) + strands((u) => pp(-hw * 0.36 + u * hw * 0.72, hh * 0.46, -hw * 0.4 + u * hw * 0.8, hh * 0.6), hd, seed + 34, 6);
  // the shadow side of the face (a soft plane down the far cheek to the jaw) + a light rim on the near side
  { const sdw = trn > 0.05 ? -1 : 1, shc = mix(sk, "#6a3a70", 0.5); h += op_(shape(pp(sdw * hw * 0.6, -hh * 0.5, sdw * hw * 0.9, -hh * 0.3, sdw * hw * 0.9, hh * 0.18, sdw * hw * 0.64, hh * 0.62, sdw * hw * 0.26, hh * 0.86, sdw * hw * 0.06, hh * 0.88, sdw * hw * 0.36, hh * 0.64, sdw * hw * 0.58, hh * 0.3, sdw * hw * 0.64, -hh * 0.1), shc, { line: false }), 0.26).replace("/>", ' style="mix-blend-mode:multiply"/>') + op_(shape(pp(-sdw * hw * 0.84, -hh * 0.3, -sdw * hw * 0.9, hh * 0.1, -sdw * hw * 0.7, hh * 0.5, -sdw * hw * 0.78, hh * 0.1), "#ffffff", { line: false }), 0.16); }
  // --- the hair in front
  if (st === "pin") {
    h += shape(capPts(hw, hh, [hw * 0.9, -hh * 0.4, hw * 0.4, -hh * 0.66, hw * 0.12, -hh * 0.78, -hw * 0.3, -hh * 0.62, -hw * 0.88, -hh * 0.38]), hair, { seed: seed + 33, jit: 1.5, w: 3.4 });
    for (const sd of [-1, 1]) h += shape(ell(sd * hw * 0.52, -hh * 0.88, hw * 0.42, hh * 0.25, 11), mix(hair, "#ffffff", 0.05), { seed: seed + 35 + sd, w: 2.8 }) + fine(ell(sd * hw * 0.52, -hh * 0.88, hw * 0.24, hh * 0.12, 9).slice(0, 7), { w: 1.8, col: hd }) + strands((u) => pp(sd * hw * (0.2 + u * 0.7), -hh * 1.08, sd * hw * (0.3 + u * 0.66), -hh * 0.7), hd, seed + 37 + sd, 4);
    h += sheen(hw, hh, hair, seed + 36, -0.98) + fine(pp(hw * 0.1, -hh * 1.1, hw * 0.12, -hh * 0.78), { w: 1.6, col: hd });
    if (e.loose) for (const sd of [-1, 1]) h += ink(pp(sd * hw * 0.9, -hh * 0.4, sd * hw * 1.02 + sw, hh * 0.1, sd * hw * 0.92 + sw * 1.6, hh * 0.52), { w: 2.6, col: hair, seed: seed + 40 + sd }) + ink(pp(sd * hw * 0.8, -hh * 0.5, sd * hw * 0.96 + sw * 0.6, -hh * 0.06, sd * hw * 1.05 + sw * 1.3, hh * 0.3), { w: 2, col: hair, seed: seed + 42 + sd });
  } else if (st === "short" || st === "side") {
    const part = st === "side";
    h += shape(capPts(hw, hh, part ? [hw * 0.92, -hh * 0.42, hw * 0.5, -hh * 0.6, hw * 0.1, -hh * 0.52, -hw * 0.4, -hh * 0.74, -hw * 0.9, -hh * 0.4] : [hw * 0.88, -hh * 0.44, hw * 0.3, -hh * 0.7, 0, -hh * 0.6, -hw * 0.3, -hh * 0.7, -hw * 0.86, -hh * 0.42]), hair, { seed: seed + 33, jit: 1.5, w: 3.4 });
    h += strands((u) => pp(-hw * 0.8 + u * hw * 1.5, -hh * 1.02, -hw * 0.7 + u * hw * 1.5 + (part ? 14 : 6), -hh * 0.66), hd, seed + 35, 7) + sheen(hw, hh, hair, seed + 36, -0.94);
    if (part) h += fine(pp(-hw * 0.42, -hh * 1.1, -hw * 0.36, -hh * 0.76), { w: 1.8, col: hd }) + tube(pp(-hw * 0.3, -hh * 0.9, hw * 0.3, -hh * 0.78, hw * 0.62 + sw, -hh * 0.5), [hw * 0.34, hw * 0.3, 6], hair, { seed: seed + 38, w: 2.6 });
    if (d.grey) for (const sd of [-1, 1]) h += ink(pp(sd * hw * 0.99, -hh * 0.52, sd * hw * 0.96, -hh * 0.12), { w: 5, col: "#b0a8a8", op: 0.85 }) + ink(pp(sd * hw * 0.86, -hh * 0.72, sd * hw * 0.84, -hh * 0.46), { w: 2.4, col: "#b0a8a8", op: 0.7 });
  } else if (st === "cow") {
    h += shape(capPts(hw, hh, [hw * 0.9, -hh * 0.4, hw * 0.62, -hh * 0.52, hw * 0.44, -hh * 0.4, hw * 0.2, -hh * 0.56, -hw * 0.02, -hh * 0.42, -hw * 0.3, -hh * 0.6, -hw * 0.56, -hh * 0.46, -hw * 0.9, -hh * 0.36]), hair, { seed: seed + 33, jit: 1.5, w: 3.4 });
    h += strands((u) => pp(-hw * 0.8 + u * hw * 1.6, -hh * 1.04, -hw * 0.74 + u * hw * 1.5 + 8, -hh * 0.6), hd, seed + 35, 8) + sheen(hw, hh, hair, seed + 36, -0.9) + cowlick(hw, hh, hair, hd, seed, sw, d.cow ?? 0.8);
  } else if (st === "waves") {
    h += shape(capPts(hw, hh, [hw * 0.96, -hh * 0.2, hw * 0.74, -hh * 0.56, hw * 0.2, -hh * 0.5, -hw * 0.3, -hh * 0.74, -hw * 0.92, -hh * 0.3]), hair, { seed: seed + 33, jit: 1.5, w: 3.4 });
    h += shape(pp(-hw * 0.5, -hh * 1.0, -hw * 0.1, -hh * 1.24, hw * 0.5, -hh * 1.2, hw * 0.86, -hh * 0.9, hw * 0.8, -hh * 0.54, hw * 0.3, -hh * 0.6, -hw * 0.2, -hh * 0.76), mix(hair, "#ffffff", 0.06), { seed: seed + 34, w: 3 }) + strands((u) => pp(-hw * 0.3 + u * hw * 0.3, -hh * (1.04 + u * 0.12), hw * (0.2 + u * 0.3), -hh * (1.14 - u * 0.1), hw * (0.6 + u * 0.2), -hh * (0.86 - u * 0.2)), hd, seed + 35, 5) + sheen(hw, hh, hair, seed + 36, -1.04);
    for (const sd of [-1, 1]) h += strands((u) => pp(sd * hw * (0.9 + u * 0.1), -hh * 0.4, sd * hw * (1.1 + u * 0.12) + sw, hh * 0.3, sd * hw * (1.0 + u * 0.2) + sw, hh * 0.9), hd, seed + 40 + sd, 3);
  } else if (st === "braids") {
    h += shape(capPts(hw, hh, [hw * 0.9, -hh * 0.3, hw * 0.5, -hh * 0.66, 0, -hh * 0.84, -hw * 0.5, -hh * 0.66, -hw * 0.9, -hh * 0.3]), hair, { seed: seed + 33, jit: 1.5, w: 3.4 }) + fine(pp(0, -hh * 1.14, 0, -hh * 0.84), { w: 2, col: hd });
    for (const sd of [-1, 1]) h += strands((u) => pp(sd * hw * 0.06, -hh * (1.1 - u * 0.2), sd * hw * (0.5 + u * 0.3), -hh * (0.86 - u * 0.2), sd * hw * 0.98, -hh * (0.3 - u * 0.2)), hd, seed + 35 + sd, 5); h += sheen(hw, hh, hair, seed + 36, -0.96);
  } else if (st === "bob") {
    h += shape(capPts(hw, hh, [hw * 0.98, -hh * 0.3, hw * 0.8, -hh * 0.34, hw * 0.4, -hh * 0.36, 0, -hh * 0.34, -hw * 0.4, -hh * 0.36, -hw * 0.8, -hh * 0.34, -hw * 0.98, -hh * 0.3]), hair, { seed: seed + 33, jit: 1.5, w: 3.4 }) + strands((u) => pp(-hw * 0.8 + u * hw * 1.6, -hh * 1.0, -hw * 0.82 + u * hw * 1.64, -hh * 0.4), hd, seed + 35, 9) + sheen(hw, hh, hair, seed + 36, -0.9);
    h += shape(pp(hw * 0.34, -hh * 1.06, hw * 0.1, -hh * 1.3, hw * 0.4, -hh * 1.16, hw * 0.7, -hh * 1.32, hw * 0.52, -hh * 1.04, hw * 0.42, -hh * 1.1), "#d84a4a", { seed: seed + 39, w: 2.4 });
  } else if (st === "curls") {
    for (let i = 0; i < 5; i++) h += shape(ell(-hw * 0.72 + i * hw * 0.36, -hh * (0.62 + 0.12 * Math.sin(i * 1.6)), hw * 0.26, hh * 0.24, 9), i % 2 ? mix(hair, "#ffffff", 0.07) : hair, { seed: seed + 33 + i, w: 2.6 }) + fine(ell(-hw * 0.72 + i * hw * 0.36, -hh * 0.62, hw * 0.12, hh * 0.1, 7).slice(0, 5), { w: 1.6, col: hd });
    h += shape(pp(-hw * 0.2, -hh * 1.12, -hw * 0.56, -hh * 1.42, -hw * 0.1, -hh * 1.24, 0, -hh * 1.3, hw * 0.1, -hh * 1.24, hw * 0.56, -hh * 1.42, hw * 0.2, -hh * 1.12, 0, -hh * 1.08), "#7fa8d8", { seed: seed + 39, w: 2.4 });
  } else if (st === "hat") h += hat(hw, hh, seed, false);
  // loose wisps at the temples + a flyaway on the crown (they sway with the head)
  if (st !== "hat") { for (const sd of [-1, 1]) h += ink(pp(sd * hw * 0.84, -hh * 0.44, sd * hw * 0.99 + sw, -hh * 0.2, sd * hw * 0.93 + sw * 1.4, hh * 0.04), { w: 1.7, col: hair, seed: seed + 50 + sd, op: 0.9 }) + ink(pp(sd * hw * 0.76, -hh * 0.54, sd * hw * 0.92 + sw * 0.6, -hh * 0.34, sd * hw * 1.01 + sw, -hh * 0.12), { w: 1.3, col: hd, seed: seed + 52 + sd, op: 0.7 });
    h += ink(pp(-hw * 0.1, -hh * 1.1, hw * 0.04 + sw, -hh * 1.24, hw * 0.22 + sw * 2, -hh * 1.2), { w: 1.4, col: hair, seed: seed + 54, op: 0.8 }) + ink(pp(hw * 0.3, -hh * 1.04, hw * 0.44 + sw, -hh * 1.16, hw * 0.6 + sw * 2, -hh * 1.08), { w: 1.2, col: hair, seed: seed + 55, op: 0.7 }); }
  // the fire from below: warm planes under the jaw, the cheeks, the nose, the brow ridges; a cool shade on the brow above
  if (e.fire) { const k = clamp(e.fire), wm = (P, o_) => op_(shape(P, "#ff9a4a", { line: false }), n(o_ * k)).replace("/>", ' style="mix-blend-mode:multiply"/>') + op_(shape(P, "#ffd070", { line: false }), n(o_ * k * 0.3)).replace("/>", ' style="mix-blend-mode:screen"/>');
    h += wm(pp(-hw * 0.78, hh * 0.34, -hw * 0.5, hh * 0.9, 0, hh * 1.0, hw * 0.5, hh * 0.9, hw * 0.78, hh * 0.34, hw * 0.45, hh * 0.66, 0, hh * 0.8, -hw * 0.45, hh * 0.66), 0.6) + wm(pp(-hw * 0.82, hh * 0.1, -hw * 0.5, hh * 0.22, -hw * 0.3, hh * 0.5, -hw * 0.62, hh * 0.52), 0.4) + wm(pp(hw * 0.82, hh * 0.1, hw * 0.5, hh * 0.22, hw * 0.3, hh * 0.5, hw * 0.62, hh * 0.52), 0.32) + wm(ell(0, hh * 0.39, hw * 0.17, hh * 0.05, 8), 0.7) + wm(ell(-hw * 0.37, -hh * 0.3, hw * 0.24, hh * 0.05, 8), 0.5) + wm(ell(hw * 0.37, -hh * 0.3, hw * 0.24, hh * 0.05, 8), 0.5);
    h += op_(shape(pp(-hw * 0.8, -hh * 0.78, 0, -hh * 0.96, hw * 0.8, -hh * 0.78, hw * 0.96, -hh * 0.36, hw * 0.5, -hh * 0.46, 0, -hh * 0.5, -hw * 0.5, -hh * 0.46, -hw * 0.96, -hh * 0.36), "#6a5ab0", { line: false }), n(0.5 * k)).replace("/>", ' style="mix-blend-mode:multiply"/>'); }
  return h;
}
// LOUIS'S COWLICK (the plant): three pointed locks standing up off the crown, right of centre; they sway
function cowlick(hw, hh, hair, hd, seed, sw, k = 1) {
  let s = ""; for (const [i, x, l0, a] of [[0, 0.3, 0.52, 0.5], [1, 0.42, 0.44, 0.9], [2, 0.18, 0.34, 0.1]]) { const l = l0 * k, bx = hw * x, by = -hh * 1.08, tx = bx + hw * a * 0.55 * (0.5 + 0.5 * k) + sw * 1.4, ty = by - hh * l; s += shape(pp(bx - hw * 0.13, by + 6, bx - hw * 0.04, by - hh * l * 0.5, tx, ty, bx + hw * 0.16 + (tx - bx) * 0.5, by - hh * l * 0.4, bx + hw * 0.15, by + 6), hair, { seed: seed + 44 + i, w: 2.8 }) + fine(pp(bx + 2, by, bx + (tx - bx) * 0.6, by - hh * l * 0.6), { w: 1.6, col: hd }); }
  return s;
}
// the man's fedora: the brim hides the eyes; under it the face is in shadow down to the mouth
function hat(hw, hh, seed, back) {
  const lite = seed === 62300, felt = lite ? "#6e665c" : "#3a3440", band = lite ? "#3a342e" : "#18141c"; let s = "";   // the detective's grey fedora shades his brow only lightly
  if (!back) s += `<g opacity="${lite ? 0.3 : 1}">` + (op_(shape(pp(-hw * 1.0, -hh * 0.5, hw * 1.0, -hh * 0.5, hw * 0.96, hh * 0.1, hw * 0.7, hh * 0.44, 0, hh * 0.36, -hw * 0.7, hh * 0.44, -hw * 0.96, hh * 0.1), "#241a38", { line: false }), 0.86) + op_(shape(pp(-hw * 0.9, hh * 0.3, 0, hh * 0.3, hw * 0.9, hh * 0.3, hw * 0.6, hh * 0.9, 0, hh * 1.02, -hw * 0.6, hh * 0.9), "#3a2a50", { line: false }), 0.3)) + "</g>";
  s += shape(pp(-hw * 1.78, -hh * 0.4, -hw * 1.2, -hh * 0.62, 0, -hh * 0.7, hw * 1.2, -hh * 0.62, hw * 1.78, -hh * 0.4, hw * 1.3, -hh * 0.2, 0, -hh * 0.1, -hw * 1.3, -hh * 0.2), felt, { seed: seed + 50, w: 3.6 });
  s += shape(pp(-hw * 1.02, -hh * 0.56, -hw * 0.98, -hh * 1.3, -hw * 0.5, -hh * 1.62, 0, -hh * 1.48, hw * 0.5, -hh * 1.62, hw * 0.98, -hh * 1.3, hw * 1.02, -hh * 0.56, 0, -hh * 0.46), mix(felt, "#ffffff", 0.06), { seed: seed + 51, w: 3.6 });
  s += shape(pp(-hw * 1.02, -hh * 0.56, -hw * 1.0, -hh * 0.82, 0, -hh * 0.72, hw * 1.0, -hh * 0.82, hw * 1.02, -hh * 0.56, 0, -hh * 0.46), band, { seed: seed + 52, w: 2.4 }) + fine(pp(-hw * 0.2, -hh * 1.44, 0, -hh * 1.2, hw * 0.16, -hh * 1.44), { w: 2, col: "#18141c", op: 0.7 });
  return s + op_(shape(pp(hw * 0.3, -hh * 1.5, hw * 0.98, -hh * 1.3, hw * 1.02, -hh * 0.82, hw * 0.5, -hh * 0.78), "#1a1430", { line: false }), 0.35);
}

// THE RIG. o: who (head), H (height px), bw (shoulder width), kind "skirt" | "long" (robe, gown, coat: hem at the ankles) |
// "pants", col (garment), pat, skirtCol / skirtPat, legs (trouser / stocking colour), shoe ("bare" = bare feet), pose "stand" |
// "sit" | "walk", walk (phase), back, arms [l, r], sleeve, extras: robe (shawl collar + belt + tassels), apron, cardigan,
// collar ("peter" | "shirt" | "bow"), braces ("on" | "down"), bib (overalls), coat (lapels + buttons), buttons, belt, tie,
// prop (svg behind the hands), front (svg over everything), e (face), fire (0..1), cut (the stained sleeve arm index)
export function fig(o) {
  const d = HD[o.who], seed = o.seed || d.seed + 500, { H = 760, bw = 112, kind = "skirt", col = "#7a8a6a", back = false, walk = 0 } = o, hh = d.hh, hw = d.hw;
  const L = idle(seed), br = o.still ? 0 : L.breath, sit = o.pose === "sit", sw = walk ? Math.sin(walk * 2 * PI) : 0, sway = o.still ? 0 : L.sway;
  const dy = sit ? H * 0.4 : 0, bob = walk ? Math.abs(Math.cos(walk * 2 * PI)) * 11 : 0;
  const hc = -(H - hh * 1.13) + dy + bob, chin = hc + hh * 1.02, shY = chin + 20 - br * 2.2, tH = H * (sit ? 0.27 : 0.29), waist = shY + tH + br * 2.2, sho = bw * 0.58, hip = bw * (kind === "pants" ? 0.5 : 0.56);
  const hem = sit ? -8 : kind === "long" ? -H * (o.hem ?? 0.065) : kind === "skirt" ? -H * (o.hem ?? 0.27) : 0, skc = o.skirtCol || col, sk = d.sk || SK, legs = o.legs || "#e8d8c8", shoe = o.shoe || "#3a2a22", shd = mix(col, "#1a1440", 0.35);
  let s = "";
  // ---- feet + legs
  const foot = (fx, lift, sd) => (shoe === "bare" ? shape(pp(fx - bw * 0.13, -34 - lift, fx + bw * 0.13, -34 - lift, fx + bw * 0.2 + sd * bw * 0.06, -8 - lift, fx + sd * bw * 0.06, 3 - lift, fx - bw * 0.2 + sd * bw * 0.06, -6 - lift), sk, { seed: seed + 16 + sd, w: 2.8 }) + [0, 1, 2, 3].map((i) => fine(pp(fx + sd * bw * 0.06 - bw * 0.1 + i * bw * 0.065, -6 - lift, fx + sd * bw * 0.06 - bw * 0.1 + i * bw * 0.065, 1 - lift), { w: 1.4, op: 0.6 })).join("")
    : shape(pp(fx - bw * 0.2, -40 - lift, fx + bw * 0.2, -40 - lift, fx + bw * 0.25 + sd * bw * 0.05, -6 - lift, fx + sd * bw * 0.06, 5 - lift, fx - bw * 0.25 + sd * bw * 0.05, -4 - lift), shoe, { seed: seed + 16 + sd, w: 3 }) + ink(pp(fx - bw * 0.24 + sd * bw * 0.05, -3 - lift, fx + sd * bw * 0.06, 4 - lift, fx + bw * 0.24 + sd * bw * 0.05, -4 - lift), { w: 4.4, col: mix(shoe, "#ffffff", 0.35) }) + (back ? "" : fine(pp(fx - bw * 0.1, -30 - lift, fx + bw * 0.1, -30 - lift), { w: 1.6, col: mix(shoe, "#ffffff", 0.5) })));
  if (sit) {   // cross-legged on the floor: ONE lap shape hips -> knees, the shins crossing in front, a shoe tucked under each knee
    const pants = kind === "pants", lc = pants ? legs : skc, shc = pants ? legs : mix(o.socks || legs, "#a8826a", 0.3), lap = pp(-hip, waist - 6, hip, waist - 6, bw * 0.98, -60, bw * 1.04, -26, bw * 0.8, -4, 0, 0, -bw * 0.8, -4, -bw * 1.04, -26, -bw * 0.98, -60);
    for (const sd of [-1, 1]) s += g(foot(0, 0, sd), { x: sd * bw * 0.56, y: -14, r: sd * 78 });
    s += (pants ? shape(lap, lc, { seed: seed + 9, w: 3.2 }) : cloth(lap, lc, { seed: seed + 9, w: 3.2, pat: o.skirtPat ?? o.pat })) + op_(shape(pp(-bw * 0.7, -30, 0, -44, bw * 0.7, -30, bw * 0.8, -4, 0, 0, -bw * 0.8, -4), mix(lc, "#1a1440", 0.5), { line: false }), 0.3);
    for (const sd of [1, -1]) s += tube(pp(sd * bw * 0.86, -40, sd * bw * 0.3, -34 + sd * 4, -sd * bw * 0.36, -20), [bw * 0.36, bw * 0.31, bw * 0.25], shc, { seed: seed + 10 + sd, w: 3 }) + fine(pp(sd * bw * 0.78, -62, sd * bw * 0.94, -40, sd * bw * 0.8, -22), { w: 1.8, op: 0.5 });
    for (const sd of [-1, 1]) s += fine(pp(sd * hip * 0.7, waist + 8, sd * bw * 0.72, -54), { w: 1.6, op: 0.4 });
    if (!pants && o.trim) s += ink(pp(-bw * 0.96, -52, -bw * 0.5, -46, 0, -50, bw * 0.5, -46, bw * 0.96, -52), { w: 4, col: o.trim, seed: seed + 36, taper: 0.02 });
  } else for (const sd of [-1, 1]) {
    const st = sd * sw * bw * 0.36, lift = (walk ? Math.max(0, -sd * sw) * 34 : 0) + (o.step && o.step.sd === sd ? o.step.lift : 0), fx = sd * bw * (kind === "pants" ? 0.3 : 0.2) + st;
    if (kind === "pants") { const kx = sd * bw * 0.3 + st * 0.5, ky = waist * 0.5 - lift * 0.5; s += tube(pp(sd * bw * 0.27, waist + 10, kx, ky, fx, -28 - lift), [bw * 0.5, bw * 0.43, bw * 0.35], legs, { seed: seed + 10 + sd, w: 3.2 }) + op_(shape(pp(kx + sd * bw * 0.04, ky + waist * 0.3, kx + sd * bw * 0.2, ky - 10, fx + sd * bw * 0.16, -60 - lift, fx + sd * bw * 0.06, -60 - lift, kx + sd * bw * 0.04, ky), mix(legs, "#0a0818", 0.4), { line: false }), 0.35) + fine(pp(kx - bw * 0.1, ky - 8, kx, ky - 2, kx + bw * 0.1, ky - 10), { seed: seed + 15 + sd, w: 1.8, op: 0.55 }) + fine(pp(fx - bw * 0.14, -70 - lift, fx, -62 - lift, fx + bw * 0.14, -72 - lift), { w: 1.6, op: 0.5 }) + fine(pp(sd * bw * 0.3, waist + 60, kx + sd * 4, ky - 40), { w: 1.6, op: 0.4 }); }
    else if (hem < -50) s += tube(pp(fx * 0.8, hem - 20, fx, -30 - lift), [bw * 0.24, bw * 0.17], legs, { seed: seed + 10 + sd, w: 2.8 }) + (o.socks ? poly(pp(fx - bw * 0.1, -78 - lift, fx + bw * 0.1, -78 - lift, fx + bw * 0.1, -36 - lift, fx - bw * 0.1, -36 - lift), o.socks, { seed: seed + 12 + sd, w: 2 }) : "");
    s += foot(fx, lift, sd);
  }
  // ---- the skirt / robe / coat below the waist
  if (kind !== "pants" && !sit) {
    const hw_ = sit ? bw * 1.1 : kind === "long" ? bw * 0.66 : bw * (o.flare ?? 0.78), sx = sway * 4 + sw * 15, P = [[-hip, waist - 8]];
    const K_ = 6; for (let i = 0; i <= K_; i++) { const u = i / K_; P.push([lerp(-hw_, hw_, u) + sx, hem + (i % 2 ? 7 : -3) + (sit ? -Math.sin(u * PI) * 16 : 0)]); } P.push([hip, waist - 8]);
    if (sit) { P.splice(1, 0, [-hw_ * 1.04, hem - H * 0.1]); P.splice(P.length - 1, 0, [hw_ * 1.04, hem - H * 0.1]); }
    s += cloth(P, skc, { seed: seed + 30, pat: o.skirtPat ?? o.pat, w: 3.4 }) + op_(shape(pp(hip * 0.5, waist, hip, waist - 6, hw_ + sx, hem, hw_ * 0.45 + sx, hem + 4), mix(skc, "#1a1440", 0.4), { line: false }), 0.4) + foldsV(-hw_ * 0.8, hw_ * 0.8, waist + 10, hem, sit ? 4 : 5, seed + 32, sx);
    if (o.trim) s += ink(P.slice(sit ? 2 : 1, sit ? -2 : -1).map(([x, y]) => [x, y - 12]), { w: 5, col: o.trim, seed: seed + 36, taper: 0.02 });
  } else if (!sit) s += shape(pp(-hip, waist - 6, hip, waist - 6, hip * 1.04, waist + 56, hip * 0.5, waist + 86, 0, waist + 66, -hip * 0.5, waist + 86, -hip * 1.04, waist + 56), legs, { seed: seed + 19, w: 3 }) + fine(pp(4, waist + 26, 6, waist + 58), { w: 1.8, op: 0.5 });
  // ---- arms
  const spec = o.arms || ["down", "down"], ak = tH * 1.1, hsc = o.hand ?? clamp(bw / 540, 0.15, 0.24), sleeve = o.sleeve || col;
  const arms = [-1, 1].map((sd, i) => {
    const a = spec[i], S0 = { x: sd * sho * 0.9, y: shY + 30 }; let W_, E_ = null, pose = "open";
    if (a && a.to) { W_ = { x: a.to[0], y: a.to[1] }; pose = a.pose || "open"; if (a.elbow) E_ = { x: a.elbow[0], y: a.elbow[1] }; else if (a.bend) { const dx = W_.x - S0.x, dy_ = W_.y - S0.y, L_ = Math.hypot(dx, dy_) || 1; let px = -dy_ / L_, py = dx / L_; if (py < 0) { px = -px; py = -py; } E_ = { x: (S0.x + W_.x) / 2 + px * a.bend * L_, y: (S0.y + W_.y) / 2 + py * a.bend * L_ }; } }
    else if (a === "lap") { E_ = { x: sd * (sho + 16), y: shY + 30 + ak * 0.5 }; W_ = { x: sd * bw * 0.22, y: waist + 26 }; pose = "grip"; }
    else if (a === "hip") { E_ = { x: sd * (sho + ak * 0.5), y: shY + ak * 0.62 }; W_ = { x: sd * hip * 0.92, y: waist + 4 }; pose = "grip"; }
    else { const lf = Math.abs(sw) * 12; E_ = { x: sd * (sho + 20) - sd * sw * 10, y: shY + 30 + ak * 0.5 }; W_ = { x: sd * (sho + 10) + sd * sw * sd * 20, y: shY + 30 + ak - lf }; }
    const behind = a == null || a === "down" || (back && a !== "down" && Math.abs(W_.x) < sho);
    const ao = { sleeve, skin: sk, pose, scale: hsc, seed: seed + 40 + sd, stain: o.cut === i ? 260 : 0, side: back ? -sd : sd };
    return { behind, sd, svg: E_ ? arm2(S0, E_, W_, ao) : arm(S0, W_, ao) };
  });
  if (o.part === "arms") return arms.map((A) => A.svg).join("");
  for (const A of arms) if (A.behind && o.part !== "body") s += A.svg;
  // ---- neck + torso
  s += tube(pp(0, shY + 36, 0, chin - 24), [bw * 0.32, bw * 0.29], sk, { seed: seed + 20, w: 3 }) + op_(shape(pp(-bw * 0.14, chin - 22, bw * 0.14, chin - 22, bw * 0.12, chin + 4, -bw * 0.12, chin), mix(sk, "#7a3a50", 0.35), { line: false }), 0.55);
  const tor = pp(-sho * 0.8, shY, -sho - 4, shY + 30, -bw * 0.53, shY + tH * 0.3, -bw * 0.46, shY + tH * 0.66, -hip, waist, -hip * 1.02, waist + 20, hip * 1.02, waist + 20, hip, waist, bw * 0.46, shY + tH * 0.66, bw * 0.53, shY + tH * 0.3, sho + 4, shY + 30, sho * 0.8, shY);
  s += cloth(tor, col, { seed: seed + 21, jit: 2, w: 3.6, pat: o.pat });
  s += op_(shape(pp(sho * 0.3, shY, sho + 4, shY + 30, bw * 0.53, shY + tH * 0.3, bw * 0.46, shY + tH * 0.66, hip, waist, hip * 1.02, waist + 20, hip * 0.45, waist + 20, bw * 0.34, shY + tH * 0.5), shd, { line: false }), 0.45);
  for (const sd of [-1, 1]) s += fine(pp(sd * bw * 0.5, shY + tH * 0.34, sd * bw * 0.36, shY + tH * 0.44), { w: 1.8, op: 0.5 }) + fine(pp(sd * bw * 0.43, waist - 30, sd * bw * 0.3, waist - 12), { w: 1.8, op: 0.5 }) + fine(pp(sd * bw * 0.22, shY + 2, sd * sho * 0.95, shY + 26), { w: 1.6, op: 0.45 });
  { const fc = mix(col, "#1a1030", 0.55); for (const sd of [-1, 1]) s += ink(pp(sd * bw * 0.44, shY + tH * 0.24, sd * bw * 0.3, shY + tH * 0.38, sd * bw * 0.12, shY + tH * 0.44), { w: 2, col: fc, op: 0.5, seed: seed + 91 + sd, taper: 0.4 }) + ink(pp(sd * bw * 0.4, waist - 6, sd * bw * 0.26, waist - 26, sd * bw * 0.08, waist - 34), { w: 2, col: fc, op: 0.5, seed: seed + 93 + sd, taper: 0.4 }) + ink(pp(sd * bw * 0.46, shY + tH * 0.62, sd * bw * 0.34, shY + tH * 0.7, sd * bw * 0.3, shY + tH * 0.86), { w: 1.8, col: fc, op: 0.45, seed: seed + 95 + sd, taper: 0.4 }); }
  if (back) { s += fine(pp(0, shY + 20, 2, waist + 10), { seed: seed + 25, w: 2, op: 0.4 }) + fine(pp(-bw * 0.44, shY + tH * 0.2, 0, shY + tH * 0.25, bw * 0.44, shY + tH * 0.2), { w: 1.8, op: 0.45 }); if (o.braces === "on") for (const sd of [-1, 1]) s += ink(pp(sd * bw * 0.3, shY + 2, sd * bw * 0.08, shY + tH * 0.55, sd * bw * 0.26, waist + 4), { w: 9, col: "#5a3a2a", taper: 0.02, seed: seed + 70 + sd }); if (o.belt) s += poly(pp(-hip * 1.02, waist + 2, hip * 1.02, waist + 2, hip * 1.02, waist + 22, -hip * 1.02, waist + 22), o.belt, { seed: seed + 23, w: 2.4 }); }
  else {
    const nk = [0, shY + 4];
    if (o.robe) {   // shawl collar crossing in a V over the nightgown, piped; belt + knot + two tassel ends that sway
      s += shape(pp(-bw * 0.2, shY - 4, bw * 0.2, shY - 4, bw * 0.05, shY + tH * 0.5, -bw * 0.04, shY + tH * 0.5), SC.gown, { seed: seed + 60, w: 2 }) + fine(pp(-bw * 0.1, shY + 20, 0, shY + 30, bw * 0.1, shY + 20), { w: 1.6, op: 0.5 }) + dots(-bw * 0.08, shY + 10, bw * 0.16, tH * 0.3, 5, { seed: seed + 61, col: "#c8b8c8", r0: 1.6, op: 0.8 });
      for (const sd of [-1, 1]) s += shape(pp(sd * bw * 0.34, shY - 6, sd * bw * 0.16, shY - 8, -sd * bw * 0.06, shY + tH * 0.56, sd * bw * 0.1, shY + tH * 0.62, sd * bw * 0.36, shY + tH * 0.3), o.robe, { seed: seed + 62 + sd, w: 2.8 }) + ink(pp(sd * bw * 0.18, shY - 4, -sd * bw * 0.03, shY + tH * 0.54), { w: 3, col: mix(o.robe, "#ffffff", 0.5), seed: seed + 64 + sd });
      s += poly(pp(-hip * 1.02, waist - 12, hip * 1.02, waist - 12, hip * 1.02, waist + 12, -hip * 1.02, waist + 12), o.robe, { seed: seed + 23, w: 2.4 }) + shape(ell(-bw * 0.12, waist, 15, 13, 8), o.robe, { seed: seed + 24, w: 2.4 });
      for (const [i, lx] of [[0, -0.2], [1, -0.06]]) { const tx = bw * lx + sway * (6 + i * 3) + sw * 6, ty = waist + H * (0.13 + i * 0.03); s += tube(pp(-bw * 0.12, waist + 6, bw * lx * 0.9, waist + H * 0.06, tx, ty), [12, 10, 9], o.robe, { seed: seed + 26 + i, w: 2.2 }) + shape(pp(tx - 8, ty - 4, tx + 8, ty - 4, tx + 11, ty + 26, tx - 11, ty + 26), mix(o.robe, "#ffffff", 0.45), { seed: seed + 28 + i, w: 1.8 }) + fine(pp(tx - 4, ty + 6, tx - 5, ty + 24), { w: 1.2 }) + fine(pp(tx + 4, ty + 6, tx + 5, ty + 24), { w: 1.2 }); }
      s += fine(pp(-bw * 0.03, waist + 20, -bw * 0.05 + sway * 3, hem - 10), { w: 2.2, op: 0.6 });
    }
    if (o.collar === "peter") for (const sd of [-1, 1]) s += shape(pp(sd * 2, shY - 2, sd * bw * 0.3, shY - 8, sd * bw * 0.36, shY + 22, sd * bw * 0.2, shY + 36, sd * 4, shY + 22), "#f6f0e2", { seed: seed + 60 + sd, w: 2.4 });
    if (o.collar === "shirt" || o.collar === "bow") { for (const sd of [-1, 1]) s += shape(pp(sd * 2, shY + 12, sd * bw * 0.26, shY - 10, sd * bw * 0.3, shY + 20, sd * bw * 0.1, shY + 40), o.collarCol || mix(col, "#ffffff", 0.25), { seed: seed + 60 + sd, w: 2.4 }); s += shape(pp(-bw * 0.1, shY - 4, bw * 0.1, shY - 4, 0, shY + 16), sk, { line: false }); }
    if (o.collar === "bow") s += shape(pp(0, shY + 26, -bw * 0.26, shY + 10, -bw * 0.28, shY + 50, 0, shY + 34, bw * 0.28, shY + 50, bw * 0.26, shY + 10), o.bowCol || "#c83a4a", { seed: seed + 63, w: 2.4 }) + shape(ell(0, shY + 30, 9, 9, 7), mix(o.bowCol || "#c83a4a", "#000000", 0.2), { seed: seed + 64, w: 2 });
    if (o.henley) { s += shape(pp(-bw * 0.2, shY - 2, bw * 0.2, shY - 2, bw * 0.12, shY + 18, 0, shY + 24, -bw * 0.12, shY + 18), sk, { seed: seed + 60, w: 2.2 }) + fine(pp(0, shY + 24, 0, shY + tH * 0.5), { w: 2, op: 0.6 }); for (let i = 0; i < 3; i++) s += `<circle cx="${n(bw * 0.035)}" cy="${n(shY + 40 + i * tH * 0.13)}" r="${n(bw * 0.03)}" fill="#e8e0d0" stroke="${PAL.ink}" stroke-width="1"/>`; }
    if (o.buttons) { s += fine(pp(bw * 0.04, shY + 36, bw * 0.04, waist + 14), { w: 1.8, op: 0.55 }); for (let i = 0; i < 4; i++) s += `<circle cx="${n(bw * 0.04 + 6)}" cy="${n(shY + 60 + i * tH * 0.2)}" r="${n(bw * 0.034)}" fill="${o.buttons}" stroke="${PAL.ink}" stroke-width="1"/>`; }
    if (o.tie) s += shape(pp(-8, shY + 14, 8, shY + 14, 13, shY + tH * 0.6, 0, shY + tH * 0.7, -13, shY + tH * 0.6), o.tie, { seed: seed + 70, w: 2 });
    if (o.vest) { for (const sd of [-1, 1]) s += cloth(pp(sd * bw * 0.06, shY + tH * 0.34, sd * bw * 0.3, shY + 2, sd * sho * 0.86, shY + 14, sd * bw * 0.5, shY + tH * 0.34, sd * bw * 0.45, waist + 6, sd * bw * 0.05, waist + 16), o.vest, { seed: seed + 66 + sd, w: 2.6, pat: o.vestPat }); }
    if (o.cardigan) { for (const sd of [-1, 1]) s += cloth(pp(sd * bw * 0.14, shY + 4, sd * sho * 0.84, shY + 2, sd * (sho + 4), shY + 30, sd * bw * 0.53, shY + tH * 0.3, sd * bw * 0.46, shY + tH * 0.66, sd * hip, waist, sd * hip * 1.02, waist + 26, sd * bw * 0.2, waist + 30, sd * bw * 0.12, shY + tH * 0.5), o.cardigan, { seed: seed + 66 + sd, w: 2.8 }) + [0, 1, 2].map((i) => fine(pp(sd * bw * 0.22, shY + tH * (0.3 + i * 0.24), sd * bw * 0.44, shY + tH * (0.3 + i * 0.24)), { w: 1.4, op: 0.35 })).join(""); for (let i = 0; i < 3; i++) s += `<circle cx="${n(bw * 0.17)}" cy="${n(shY + tH * (0.55 + i * 0.16))}" r="${n(bw * 0.032)}" fill="#f2e2b0" stroke="${PAL.ink}" stroke-width="1"/>`; }
    if (o.apron) {   // a bib + a skirt panel, flowered, a pocket, the waist tie
      s += cloth(pp(-bw * 0.2, shY + tH * 0.36, bw * 0.2, shY + tH * 0.36, bw * 0.3, waist, -bw * 0.3, waist), o.apron, { seed: seed + 80, w: 2.4, pat: { kind: "floral", a: "#c8485a", b: "#f2c84a", gap: 22 } });
      if (!sit) s += cloth(pp(-bw * 0.36, waist, bw * 0.36, waist, bw * 0.44 + sway * 3, hem - 14, bw * 0.2 + sway * 3, hem - 4, -bw * 0.2 + sway * 3, hem - 12, -bw * 0.44 + sway * 3, hem - 6), o.apron, { seed: seed + 81, w: 2.6, pat: { kind: "floral", a: "#c8485a", b: "#f2c84a", gap: 22 } }) + poly(pp(bw * 0.06, waist + 50, bw * 0.3, waist + 50, bw * 0.3, waist + 96, bw * 0.06, waist + 96), mix(o.apron, "#d8c8a0", 0.3), { seed: seed + 82, w: 2 }) + foldsV(-bw * 0.3, bw * 0.3, waist + 20, hem - 10, 3, seed + 84, sway * 3, 0.35);
      for (const sd of [-1, 1]) s += ink(pp(sd * bw * 0.2, shY + tH * 0.36, sd * bw * 0.26, shY + 4), { w: 5, col: o.apron, seed: seed + 85 + sd }); s += ink(pp(-hip, waist, 0, waist + 3, hip, waist), { w: 6, col: mix(o.apron, "#b8a880", 0.3), seed: seed + 87, taper: 0.03 });
    }
    if (o.bib) {   // denim overalls: bib + straps + buttons + a chest pocket
      for (const sd of [-1, 1]) s += ink(pp(sd * bw * 0.3, shY + 2, sd * bw * 0.24, shY + tH * 0.4), { w: 11, col: o.bib, taper: 0.02, seed: seed + 70 + sd }) + `<circle cx="${n(sd * bw * 0.24)}" cy="${n(shY + tH * 0.42)}" r="5" fill="#d8b45a" stroke="${PAL.ink}" stroke-width="1"/>`;
      s += poly(pp(-bw * 0.3, shY + tH * 0.38, bw * 0.3, shY + tH * 0.38, bw * 0.44, waist + 18, -bw * 0.44, waist + 18), o.bib, { seed: seed + 72, w: 2.8 }) + poly(pp(-bw * 0.13, shY + tH * 0.5, bw * 0.13, shY + tH * 0.5, bw * 0.13, shY + tH * 0.74, 0, shY + tH * 0.8, -bw * 0.13, shY + tH * 0.74), mix(o.bib, "#ffffff", 0.1), { seed: seed + 73, w: 2 }) + fine(pp(-bw * 0.27, shY + tH * 0.42, bw * 0.27, shY + tH * 0.42), { w: 1.6, col: "#e8d8a0", op: 0.8 });
    }
    if (o.braces === "on") for (const sd of [-1, 1]) s += ink(pp(sd * bw * 0.32, shY + 2, sd * bw * 0.26, shY + tH * 0.5, sd * bw * 0.3, waist + 4), { w: 9, col: "#5a3a2a", taper: 0.02, seed: seed + 70 + sd }) + `<rect x="${n(sd * bw * 0.3 - 6)}" y="${n(waist - 8)}" width="12" height="16" fill="#c9a64a" stroke="${PAL.ink}" stroke-width="1"/>`;
    if (o.braces === "down" && !sit) for (const sd of [-1, 1]) s += ink(pp(sd * hip * 0.7, waist + 8, sd * (hip + 30) + sway * 4, waist + H * 0.12, sd * hip * 0.86, waist + H * 0.2), { w: 8, col: "#5a3a2a", taper: 0.04, seed: seed + 70 + sd });
    if (o.coat) { for (const sd of [-1, 1]) s += shape(pp(sd * bw * 0.34, shY - 6, sd * bw * 0.12, shY - 8, sd * 2, shY + tH * 0.46, sd * bw * 0.16, shY + tH * 0.5, sd * bw * 0.44, shY + tH * 0.2, sd * bw * 0.3, shY + tH * 0.14), mix(col, "#ffffff", 0.07), { seed: seed + 62 + sd, w: 2.8 }); for (let i = 0; i < 3; i++) for (const sd of [-1, 1]) s += `<circle cx="${n(sd * bw * 0.13)}" cy="${n(shY + tH * (0.62 + i * 0.2))}" r="${n(bw * 0.04)}" fill="${mix(col, "#000000", 0.4)}" stroke="${PAL.ink}" stroke-width="1"/>`; s += fine(pp(bw * 0.02, shY + tH * 0.5, bw * 0.03 + sway * 2, hem - 6), { w: 2.2, op: 0.6 }) + (o.under ? shape(pp(-bw * 0.12, shY - 4, bw * 0.12, shY - 4, 0, shY + tH * 0.42), o.under, { seed: seed + 65, w: 2 }) : ""); }
    if (o.belt) s += poly(pp(-hip * 1.02, waist + 2, hip * 1.02, waist + 2, hip * 1.02, waist + 22, -hip * 1.02, waist + 22), o.belt, { seed: seed + 23, w: 2.4 }) + poly(pp(-12, waist, 12, waist, 12, waist + 24, -12, waist + 24), "#c9a64a", { seed: seed + 24, w: 1.8 });
  }
  if (o.prop) s += o.prop;
  for (const A of arms) if (!A.behind && o.part !== "body" && !o.armsOver) { s += A.svg; if (!back) { const sd = A.sd; s += cloth(pp(sd * bw * 0.2, shY - 1, sd * sho * 0.8, shY, sd * (sho + 4), shY + 30, sd * (sho + 1), shY + 66, sd * sho * 0.45, shY + 72, sd * bw * 0.22, shY + 40), o.cardigan || (o.robe ? col : sleeve), { seed: seed + 90 + sd, line: false, pat: o.cardigan ? null : o.pat }) + ink(pp(sd * sho * 0.8, shY, sd * (sho + 4), shY + 30, sd * (sho + 1), shY + 66), { w: 3.2, seed: seed + 92 + sd }); } }
  // ---- the head on the neck (tilt about the chin)
  const e = lifeE(seed, { ...(o.e || {}), fire: (o.e && o.e.fire) ?? o.fire }, o);
  s += g(head(o.who, { ...e, back }), { x: (o.headX || 0) + sway * 1.2, y: hc - br * 2.2 + (o.headY || 0), r: (o.tilt || 0) + sway * 0.8, px: 0, py: 0, sx: o.hs || 1 });
  if (o.mid) s += o.mid;
  if (o.armsOver) for (const A of arms) if (!A.behind && o.part !== "body") s += A.svg;
  if (o.front) s += o.front;
  return o.fire ? underLit(s, o.fire * (o.flick ?? 1), -H * (o.fireFrom || 0), -H * (o.fireFrom ? 1.6 : 1)) : s;
}
// geometry of a figure (card px): head centre, shoulder y, waist y, for props + reach targets
export const figGeo = (who, H = 760, sit = false) => { const d = HD[who], hc = -(H - d.hh * 1.13) + (sit ? H * 0.4 : 0), chin = hc + d.hh * 1.02, shY = chin + 20, tH = H * (sit ? 0.27 : 0.29); return { hc, chin, shY, waist: shY + tH, tH, hw: d.hw, hh: d.hh }; };

// ---- wardrobe: who -> fig options (o.wear picks the outfit)
const W_ = {
  jennie: (o) => { const w = o.wear || "robe"; return w === "robe" ? { H: 760, bw: 114, kind: "long", col: SC.robe, pat: { kind: "quilt", gap: 30, a: mix(SC.robe, "#3a1030", 0.35), b: SC.robeT }, robe: mix(SC.robe, "#3a1030", 0.25), trim: SC.robeT, shoe: "#7a4a5a", e: { loose: true } }
    : w === "apron" ? { H: 760, bw: 114, kind: "skirt", hem: 0.2, col: "#5f7a5a", cardigan: "#c9963a", apron: "#f4ecd8", collar: "peter", legs: "#d8b89a", shoe: "#4a3028" }
    : w === "coat" ? { H: 760, bw: 120, kind: "long", col: "#5a4038", coat: true, under: SC.gown, shoe: "#3a2a22", skirtCol: "#5a4038", e: { loose: true } }
    : { who: "jennieOld", H: 750, bw: 112, kind: "skirt", hem: 0.16, col: "#221c26", collar: "peter", buttons: "#3a3440", legs: "#4a4048", shoe: "#18141a" }; },
  george: (o) => (o.wear === "day" ? { H: 835, bw: 136, kind: "pants", col: "#8a4a3a", pat: { kind: "plaid", gap: 34, a: "#3a1a18", b: "#e8c890" }, collar: "shirt", braces: "on", legs: "#4a4452", shoe: "#2a2220", buttons: "#e8e0d0", belt: null }
    : { H: 835, bw: 136, kind: "pants", col: "#cfc6b4", henley: true, braces: "down", legs: "#4a4452", shoe: o.shoe || "#2a2220", sleeve: "#cfc6b4" }),
  marion: (o) => (o.wear === "night" ? { H: 770, bw: 106, kind: "long", col: "#dfe4f0", pat: { kind: "dots", gap: 28, b: "#9ab0d8" }, collar: "peter", shoe: "bare" } : { H: 770, bw: 106, kind: "skirt", hem: 0.24, col: "#f0e6d0", pat: { kind: "dots", gap: 24, b: "#c8586a", r: 2.6 }, collar: "bow", bowCol: "#c83a4a", skirtCol: "#3f4a78", skirtPat: null, belt: "#2a2a40", legs: "#d8b89a", shoe: "#3a2a30" }),
  maurice: () => ({ H: 750, bw: 108, kind: "pants", col: "#e8e2d2", collar: "shirt", vest: "#7a3a34", vestPat: { kind: "plaid", gap: 22, a: "#3a1a18", b: "#e8c890" }, legs: "#5a5448", shoe: "#3a2a22" }),
  martha: () => ({ H: 700, bw: 98, kind: "skirt", hem: 0.25, col: "#a03a3a", pat: { kind: "plaid", gap: 30, a: "#3a1420", b: "#f0d890" }, collar: "peter", legs: "#f0e8d8", socks: "#f6f2ea", shoe: "#3a2a22" }),
  louis: () => ({ H: 625, bw: 92, kind: "pants", col: "#c8483a", pat: { kind: "stripe", h: true, gap: 22, w: 9, a: "#f2e6c8" }, bib: "#4a5f8a", legs: "#4a5f8a", shoe: "#5a3a26" }),
  jennieJr: () => ({ H: 590, bw: 86, kind: "skirt", hem: 0.27, col: "#e8c24a", pat: { kind: "dots", gap: 22, b: "#fff6d8" }, collar: "peter", legs: "#f0e8d8", socks: "#f6f2ea", shoe: "#3a2a22" }),
  betty: () => ({ H: 505, bw: 78, kind: "skirt", hem: 0.25, flare: 0.9, col: "#f2f0ea", sleeve: "#7fa8d8", skirtCol: "#7fa8d8", skirtPat: { kind: "floral", gap: 20, a: "#f6f2ea", b: "#f2c84a" }, collar: "peter", legs: "#f0e8d8", socks: "#f6f2ea", shoe: "#8a2a2a" }),
  john: () => ({ H: 840, bw: 130, kind: "pants", col: "#9ab0c8", pat: { kind: "stripe", gap: 18, w: 4, a: "#5a6a9a" }, collar: "shirt", legs: "#9ab0c8", shoe: "bare" }),
  georgeJr: () => ({ H: 800, bw: 118, kind: "pants", col: "#d8d0c0", henley: true, legs: "#6a6a7a", shoe: "bare" }),
  man: () => ({ H: 850, bw: 140, kind: "long", hem: 0.2, col: "#3f3a48", skirtCol: "#3f3a48", coat: true, under: "#e8e2d8", tie: "#6a1a22", belt: "#2a2630", legs: "#2a2630", shoe: "#18141a" }),
  detective: () => ({ H: 850, bw: 134, kind: "long", hem: 0.24, col: "#b89a6a", skirtCol: "#b89a6a", coat: true, under: "#e8e2d8", tie: "#2a3a5a", belt: "#8a6e44", legs: "#4a4650", shoe: "#2a1e1a" }),
  young: () => ({ H: 840, bw: 132, kind: "pants", col: "#e8e4dc", collar: "shirt", legs: "#4a4a54", shoe: "#2a2220" }),
};
export function cast(who, o = {}) { const w = W_[who](o); return fig({ who, ...w, ...o, e: { ...(w.e || {}), ...(o.e || {}) } }); }
export const castH = (who, o = {}) => W_[who](o).H;

// ---- toys + small props (design px, base at y 0)
export function toyTruck(o = {}) { const { seed = 63000 } = o; let s = "";   // a wooden toy coal truck: red cab, green bed, yellow wheels
  s += poly(pp(-120, -44, 40, -44, 40, -112, -120, -112), "#5a8a5a", { seed, w: 3 }) + fine(pp(-112, -90, 32, -90), { w: 1.8, op: 0.5 }) + fine(pp(-112, -66, 32, -66), { w: 1.8, op: 0.5 }) + shape(pp(-110, -112, -70, -134, -20, -128, 30, -112), "#2a2630", { seed: seed + 1, w: 2.4 });
  s += shape(pp(40, -44, 40, -130, 96, -130, 128, -92, 132, -44), "#c8402e", { seed: seed + 2, w: 3 }) + poly(pp(56, -120, 92, -120, 110, -94, 56, -94), "#cfe2ee", { seed: seed + 3, w: 2 }) + poly(pp(-130, -52, 140, -52, 140, -36, -130, -36), "#8a5a34", { seed: seed + 4, w: 2.4 });
  for (const x of [-76, 84]) s += shape(ell(x, -26, 30, 30, 12), "#e8b83a", { seed: seed + 5 + x, w: 3 }) + shape(ell(x, -26, 9, 9, 8), "#8a5a34", { seed: seed + 6 + x, w: 2 }) + fine(pp(x - 20, -26, x + 20, -26), { w: 1.4, op: 0.4 });
  return s + ink(pp(-116, -114, -40, -118, 30, -114), { w: 2, col: "#ffffff", op: 0.3 }); }
export function doll(o = {}) { const { seed = 63100 } = o; let s = "";   // a new cloth doll: bonnet, yarn hair, rosy cheeks, a flowered dress, stitched hands
  for (const sd of [-1, 1]) s += tube(pp(sd * 26, -150, sd * 62, -110, sd * 70, -84), [20, 18, 15], "#f4d8c0", { seed: seed + sd, w: 2.4 }) + tube(pp(sd * 18, -40, sd * 24, 0), [22, 20], "#f4d8c0", { seed: seed + 3 + sd, w: 2.4 }) + shape(ell(sd * 25, 2, 15, 9, 8), "#3a2a30", { seed: seed + 5 + sd, w: 2 });
  s += cloth(pp(-30, -160, 30, -160, 62, -36, 30, -28, 0, -34, -30, -28, -62, -36), "#e86a7a", { seed: seed + 7, w: 2.8, pat: { kind: "floral", gap: 20, a: "#fff0e0", b: "#f2c84a" } }) + shape(pp(-30, -160, 0, -150, 30, -160, 22, -144, 0, -136, -22, -144), "#fff6ea", { seed: seed + 8, w: 2 });
  s += shape(ell(0, -206, 52, 56, 12), "#fff6ea", { seed: seed + 9, w: 2.8 }) + shape(ell(0, -196, 40, 42, 12), "#f8dcc6", { seed: seed + 10, w: 2.6 });
  for (const sd of [-1, 1]) s += shape(ell(sd * 24, -180, 9, 7, 7), "#f08a8a", { line: false }) + `<circle cx="${sd * 15}" cy="-200" r="4.5" fill="${PAL.ink}"/>` + shape(ell(sd * 34, -222, 12, 10, 7), "#d8903a", { seed: seed + 11 + sd, w: 2 });
  return s + ink(pp(-9, -180, 0, -174, 9, -180), { w: 2.4, col: "#b8404a" }) + shape(pp(-10, -150, 0, -146, 10, -150, 14, -138, 0, -142, -14, -138), "#7fa8d8", { seed: seed + 14, w: 1.8 }); }
export function spinTop(o = {}) { const { seed = 63200, t = 0 } = o; let s = shape(pp(-50, -70, 50, -70, 30, -40, 0, 0, -30, -40), "#e8b83a", { seed, w: 2.8 }) + poly(pp(-50, -86, 50, -86, 50, -70, -50, -70), "#c8402e", { seed: seed + 1, w: 2.4 }) + poly(pp(-6, -120, 6, -120, 6, -86, -6, -86), "#8a5a34", { seed: seed + 2, w: 2 }); for (let i = 0; i < 3; i++) { const x = ((i / 3 + t * 0.2) % 1) * 80 - 40; s += fine(pp(x, -68, x * 0.6, -42), { w: 3, col: "#3f6a9a", op: 0.9 }); } return s; }
export function blocks(o = {}) { const { seed = 63300 } = o; let s = ""; [["#c8402e", -70, 0, 0], ["#3f6a9a", 0, 0, 1], ["#e8b83a", -36, -62, 2], ["#5a8a5a", 78, 0, 3]].forEach(([c, x, y, i]) => { s += poly(pp(x, y, x + 62, y, x + 62, y - 62, x, y - 62), c, { seed: seed + i, w: 2.8 }) + poly(pp(x + 62, y, x + 74, y - 12, x + 74, y - 72, x + 62, y - 62), mix(c, "#1a1030", 0.3), { seed: seed + 5 + i, w: 2 }) + poly(pp(x, y - 62, x + 62, y - 62, x + 74, y - 72, x + 12, y - 72), mix(c, "#ffffff", 0.3), { seed: seed + 9 + i, w: 2 }) + (i % 2 ? shape(ell(x + 31, y - 31, 16, 16, 9), "#fff6d8", { seed: seed + 13 + i, w: 1.8 }) : glint(x + 31, y - 31, 20, "#fff6d8")); }); return s; }
export function giftWrap(o = {}) { const { seed = 63400, col = "#3f8a6a" } = o; return shape(pp(-110, 0, -90, -14, -20, -6, 40, -22, 110, -8, 120, 0), col, { seed, w: 2.4, jit: 2 }) + dots(-90, -14, 180, 10, 8, { seed: seed + 1, col: "#fff6d8", r0: 2.4, op: 0.9 }) + ink(pp(-60, -10, -20, -40, 10, -16, 50, -44, 70, -12), { w: 5, col: "#c83a3a", seed: seed + 2 }); }

// ---- A PROFILE FIGURE (facing +x; origin = the feet; the same height scale as fig()). Used where a body must read side-on:
// the detective (S27d), the two men in the yard (S23). o: who (colours from the wardrobe + head sheet), H, walk (phase, cycles;
// null = standing), near / far = { to: [x, y], pose: "point" | "open" } (arm targets in figure px, default hanging / swinging),
// tilt (deg), nod (deg, the head down), talk (0|1), pocket (true = a flap pocket on the hip), prop (svg at the near hand, under it)
export function sideFig(o = {}) {
  const who = o.who || "man", Wd = W_[who](o), hd = HD[who], H = o.H || Wd.H || 850, sk = hd.sk || SK, col = Wd.col, long = !!Wd.coat, legC = Wd.legs || "#3a3640", shoe = Wd.shoe === "bare" ? sk : (Wd.shoe || "#2a2220"), seed = hd.seed + 900;
  const ph = o.walk, wk = ph != null, f = wk ? ph * 2 * PI : 0, A = 0.36, hem = long ? -300 : -430, bob = wk ? -9 * Math.abs(Math.cos(f)) : 0;
  const leg = (phi, dark) => { const th = wk ? A * Math.sin(phi) : (dark ? -0.06 : 0.05), kb = wk ? 0.75 * Math.max(0, Math.cos(phi)) * (Math.sin(phi) < 0.6 ? 1 : 0.4) : 0, hp = [dark ? 6 : -4, -440], kn = [hp[0] + 205 * Math.sin(th), hp[1] + 205 * Math.cos(th)], ft = [kn[0] + 222 * Math.sin(th - kb), kn[1] + 222 * Math.cos(th - kb)], c = dark ? mix(legC, "#000000", 0.2) : legC;
    return tube([hp, kn], [112, 92], c, { seed: seed + (dark ? 1 : 2), w: 3.2 }) + tube([kn, ft], [88, 66], c, { seed: seed + (dark ? 3 : 4), w: 3.2 }) + shape(pp(ft[0] - 30, ft[1] - 16, ft[0] + 50, ft[1] - 18, ft[0] + 84, ft[1] + 4, ft[0] + 80, ft[1] + 16, ft[0] - 32, ft[1] + 16), shoe, { seed: seed + (dark ? 5 : 6), w: 2.8 }); };
  const armS = (spec, dark) => { const S0 = [dark ? 10 : -6, -650], sw = wk ? 0.5 * Math.sin(f + (dark ? 0 : PI)) : 0, T = spec && spec.to ? spec.to : [S0[0] + 310 * Math.sin(sw) + (dark ? 0 : 6), S0[1] + 316 * Math.cos(sw)], a = 168, b = 160;
    let dx = T[0] - S0[0], dy = T[1] - S0[1], d = Math.min(Math.hypot(dx, dy) || 1, a + b - 2); const ux = dx / (Math.hypot(dx, dy) || 1), uy = dy / (Math.hypot(dx, dy) || 1), x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x));
    let E = [S0[0] + ux * x - uy * h, S0[1] + uy * x + ux * h]; const E2 = [S0[0] + ux * x + uy * h, S0[1] + uy * x - ux * h]; if (E2[1] > E[1] || (Math.abs(E2[1] - E[1]) < 4 && E2[0] < E[0])) E = E2;
    const Hn = [S0[0] + ux * d, S0[1] + uy * d], c = dark ? mix(col, "#000000", 0.22) : mix(col, "#000000", 0.06), fx = (Hn[0] - E[0]) / b, fy = (Hn[1] - E[1]) / b;
    let r = tube([S0, E], [84, 68], c, { seed: seed + (dark ? 10 : 11), w: 3.2 }) + tube([E, Hn], [66, 54], c, { seed: seed + (dark ? 12 : 13), w: 3.2 });
    if (spec && spec.pose === "point") r += tube([[Hn[0] + fx * 20, Hn[1] + fy * 20], [Hn[0] + fx * 78, Hn[1] + fy * 78]], [20, 16], sk, { seed: seed + 14, w: 2.4 });
    return r + shape(ell(Hn[0] + fx * 16, Hn[1] + fy * 16, 27, 25, 10), sk, { seed: seed + (dark ? 15 : 16), w: 2.6 }) + tube([[Hn[0] + fx * 6 - fy * 16, Hn[1] + fy * 6 + fx * 16], [Hn[0] + fx * 34 - fy * 24, Hn[1] + fy * 34 + fx * 24]], [16, 13], sk, { seed: seed + 17, w: 2.2 }); };
  let s = armS(o.far, true) + leg(f + PI, true) + leg(f, false);
  // the body: one coat / shirt silhouette, chest forward, the back straight; lapel, belt, the hip pocket
  s += shape(pp(-70, -612, -62, -690, -18, -708, 40, -694, 66, -640, 64, -520, 60, -430, long ? 76 : 58, hem, long ? -80 : -60, hem, -64, -430), col, { seed: seed + 20, w: 3.4 });
  if (long) s += ink(pp(-64, -440, 62, -436), { w: 13, col: Wd.belt || mix(col, "#000000", 0.3), taper: 0.01 }) + ink(pp(30, -694, 56, -610, 34, -540), { w: 3, op: 0.6 }) + ink(pp(0, -420, 4, hem + 6), { w: 2.4, op: 0.35 });
  else s += ink(pp(-60, -432, 58, -430), { w: 11, col: mix(legC, "#000000", 0.3), taper: 0.01 }) + ink(pp(34, -690, 46, -600), { w: 3, op: 0.5 });
  if (o.pocket) s += poly(pp(-6, -400, 62, -398, 60, -372, -4, -374), mix(col, "#000000", 0.14), { seed: seed + 21, w: 2.4 });
  // a solid neck into the collar, then the head in profile: skull, brow, nose, lips, chin, ear; hair or the hat
  s += tube([[2, -736], [4, -682]], [54, 58], sk, { seed: seed + 22, w: 3 }) + shape(pp(-22, -700, 34, -696, 46, -672, -26, -676), Wd.under || mix(col, "#ffffff", 0.2), { seed: seed + 23, w: 2.4 });
  let h = shape(pp(-56, -6, -50, -44, -20, -64, 22, -62, 44, -42, 50, -16, 66, 8, 50, 16, 52, 28, 45, 34, 47, 48, 32, 62, 2, 62, -28, 50, -50, 26), sk, { seed: seed + 30, w: 3.2 });
  h += shape(ell(-12, 4, 10, 15, 8), mix(sk, "#7a3a50", 0.18), { seed: seed + 31, w: 2 }) + shape(ell(30, -8, 9, 7, 8), "#ffffff", { seed: seed + 32, w: 1.6 }) + `<circle cx="33" cy="-8" r="4.4" fill="${PAL.ink}"/>` + ink(pp(16, -26, 44, -22 - (o.brow || 0) * 8), { w: 5, col: hd.hair }) + (o.talk ? shape(ell(40, 40, 9, 7, 7), "#5a1a22", { seed: seed + 33, w: 1.8 }) : ink(pp(32, 41, 48, 39), { w: 3 }));
  if (hd.style === "hat") { const felt = hd.seed === 62300 ? "#6e665c" : "#3a3440", band = hd.seed === 62300 ? "#3a342e" : "#18141c"; h += shape(pp(-60, 0, -58, -30, -20, -34, -30, 10, -50, 22), hd.hair, { seed: seed + 34, w: 2.4 }) + shape(pp(-58, -40, -56, -96, -22, -112, 28, -108, 52, -92, 56, -42), felt, { seed: seed + 35, w: 3.2 }) + shape(pp(-58, -40, -57, -60, 55, -62, 56, -42), band, { seed: seed + 36, w: 2 }) + shape(pp(-88, -36, 0, -46, 98, -34, 92, -24, 0, -32, -84, -26), felt, { seed: seed + 37, w: 3 }); }
  else h += shape(pp(-60, 0, -58, -48, -22, -72, 26, -68, 46, -46, 22, -50, -8, -40, -22, -12, -30, 22, -52, 26), hd.hair, { seed: seed + 34, w: 2.8 });
  s += g(h, { x: 8, y: -772, r: o.nod || 0 });
  s += (o.prop || "") + armS(o.near, false);
  return g(s, { y: bob, sx: H / 850, r: o.tilt || 0 });
}
// ---- people in a set: o.people = [{ who, pos, wear, pose, e, arms, reachW (world point for arm 0 / reachSide), armsW
// [l, r] (world points), blur, lit, lo, bias, noShadow, fire }] -> cards (returned by index, for cords + props)
function castIn(K, S, Ls, list, def = {}) {
  const out = [];
  for (const p0 of list || []) { const p = { ...def, ...p0 }, o = { ...p };
    if (p.armsW) { const A = o.arms || ["down", "down"]; o.arms = p.armsW.map((w, i) => { const r = w && toCardPx(K, p.pos, MPP, w); return r ? { to: r, pose: (p.armsPose && p.armsPose[i]) || "palm", bend: p.armsBend ?? 0.16 } : A[i]; }); }
    let sxk = 1;   // turnK 0..1: a turn on the spot, front -> profile (the card narrows, the face slides to the side) -> back
    if (p.turnK != null) { const a = clamp(p.turnK), dir = p.turnDir || 1; o.back = a > 0.5; o.e = { ...(o.e || {}), turn: dir * Math.sin(a * PI) * (a > 0.5 ? 1 : 1) }; sxk = Math.max(0.5, Math.abs(Math.cos(a * PI))); }
    if (!p.noShadow && Math.abs(p.pos[1] || 0) < 0.02) { if (p.pose === "sit") { const dx = p.pos[0] - K.C[0], dz = p.pos[2] - K.C[2], dl = Math.hypot(dx, dz) || 1, q = vadd(p.pos, [dx / dl * 0.07, 0, dz / dl * 0.07]); S.add(p.pos, floorShadow(K, q, 0.36, 0.13, 0.36) + floorShadow(K, q, 0.24, 0.08, 0.5), 2.5); } else S.add(p.pos, floorShadow(K, p.pos, 0.26, 0.15, 0.28), 2.5); }
    const c = cardAt(S, K, Ls, p.pos, MPP, () => { let s = p.side ? `<g transform="scale(${p.side < 0 ? -1 : 1},1)">${sideFig(o)}</g>` : cast(p.who, o); if (sxk < 0.999) s = `<g transform="scale(${n(sxk)},1)">${s}</g>`; return p.blur ? `<g style="filter:blur(${n(p.blur * AK)}px)">${s}</g>` : s; }, p.bias || 0, { lit: p.lit, lo: p.lo ?? 0.7, flip: p.flip ? -1 : 1 });
    out.push(c); }
  return out;
}
const cardPt = (c, x, y) => (c ? [c.S[0] + c.k * x, c.S[1] + c.k * y] : null);
// a hanging cord between two screen points: a sagging curve that swings (sw px)
const cordS = (a, b, sag, sw = 0, w = 5, col = "#2a2228") => { const mx = (a[0] + b[0]) / 2 + sw, my = Math.max(a[1], b[1]) + sag; return ink([a, [lerp(a[0], mx, 0.5) + sw * 0.4, lerp(a[1], my, 0.8)], [mx, my], [lerp(b[0], mx, 0.5) + sw * 0.4, lerp(b[1], my, 0.8)], b], { w, col, taper: 0.02, seed: 64001 }) + ink([a, [lerp(a[0], mx, 0.5) + sw * 0.4 - 1, lerp(a[1], my, 0.8) - 1], [mx, my - 1]], { w: w * 0.3, col: "#8a8090", op: 0.6, taper: 0.2 }); };
// paper chain / garland between two world points (a sagging row of links)
function chain3(K, A, B, sag, N, seed, cols = ["#c8402e", "#3f8a5a", "#e8b83a", "#3f6a9a", "#f2e6c8"]) {
  let s = ""; const pts = [];
  for (let i = 0; i <= N; i++) { const u = i / N, p = [lerp(A[0], B[0], u), lerp(A[1], B[1], u) - sag * 4 * u * (1 - u), lerp(A[2], B[2], u)], c = toCam(K, p); pts.push(c[2] > 0.3 ? [scrK(K, c), K.f3 / c[2]] : null); }
  for (let i = 0; i < N; i++) { const a = pts[i], b = pts[i + 1]; if (!a || !b) continue; const mx = (a[0][0] + b[0][0]) / 2, my = (a[0][1] + b[0][1]) / 2; if (mx < -40 || mx > 1120 || my < -40 || my > 1960) continue; const L = Math.hypot(b[0][0] - a[0][0], b[0][1] - a[0][1]) * 0.72 + 1, r = Math.atan2(b[0][1] - a[0][1], b[0][0] - a[0][0]) * 180 / PI, col = cols[(i + seed) % cols.length];
    s += g(`<ellipse rx="${n(L)}" ry="${n(Math.max(1.2, L * (i % 2 ? 0.28 : 0.5)))}" fill="none" stroke="${PAL.ink}" stroke-width="${n(Math.max(1.6, L * 0.34 + 1.6))}"/><ellipse rx="${n(L)}" ry="${n(Math.max(1.2, L * (i % 2 ? 0.28 : 0.5)))}" fill="none" stroke="${col}" stroke-width="${n(Math.max(1, L * 0.34))}"/>`, { x: mx, y: my, r }); }
  return s;
}
// lace curtains on a wall frame Fr (u along the wall, y up): two panels drawn back to the sides (open 0..1), a dotted
// lace pattern, scalloped hems, a valance; they breathe with t (wind 0..1 billows them in)
function lace(K, Ls, Fr, u0, u1, y0, y1, open, t, o = {}) {
  let s = ""; const wd = o.wind || 0, wv = 0.02 * Math.sin(t * 0.9) + 0.012 * Math.sin(t * 2.3) + wd * 0.1 * Math.sin(t * 1.7), w = u1 - u0, pw = w * 0.5 * (1 - 0.72 * clamp(open)), N = 6;
  for (const sd of [-1, 1]) { const e0 = sd < 0 ? u0 - 0.08 : u1 + 0.08, top = [], bot = [];
    for (let i = 0; i <= N; i++) { const u = i / N, x = e0 - sd * (pw + 0.08) * u, bil = Math.sin(u * PI) * (0.04 + wd * 0.16) + wv * u; top.push(Fr.P(x, y1 + 0.1, 0.07 + 0.012 * (i % 2))); bot.push(Fr.P(x + sd * (clamp(open) * 0.06 - wv) * u, y0 - 0.16 + 0.03 * (i % 2), 0.08 + bil)); }
    const P = top.concat(bot.slice().reverse()), q = P3(K, P); if (!q) continue;
    s += `<path d="${pth(q)}Z" fill="${o.col || "#f6f2e6"}" opacity="0.86"/>`;
    const F = [], D = []; for (let i = 0; i <= N; i++) F.push([top[i], bot[i]]);
    s += segs3(K, F, "#b8b0c0", 0.006, 0.7);
    for (let i = 0; i < N; i++) for (let j = 1; j < 9; j++) { const a = lerp3(top[i], bot[i], j / 9), b = lerp3(top[i + 1], bot[i + 1], j / 9), m = lerp3(a, b, 0.5), c = toCam(K, m); if (c[2] < 0.3) continue; const pq = scrK(K, c), r = clamp(0.012 * K.f3 / c[2], 0.8, 9); if (pq[0] < -20 || pq[0] > 1100 || pq[1] < -20 || pq[1] > 1940) continue; D.push(cp(pq[0], pq[1], r) + cp(pq[0] + r * 1.9, pq[1] + r * 1.6, r * 0.5) + cp(pq[0] - r * 1.9, pq[1] + r * 1.6, r * 0.5)); }
    s += `<path d="${D.join("")}" fill="none" stroke="#c9c2d2" stroke-width="1.3" opacity="0.9"/>` + R.ink3(K, bot, { w: 2.6, col: "#8a8298", seed: 64100 + sd }) + R.ink3(K, [top[0], bot[0]], { w: 2.4, seed: 64102 + sd }) + R.ink3(K, [top[N], bot[N]], { w: 2.4, seed: 64104 + sd }); }
  return s + fq(K, Ls, [Fr.P(u0 - 0.16, y1 + 0.08, 0.09), Fr.P(u1 + 0.16, y1 + 0.08, 0.09), Fr.P(u1 + 0.16, y1 + 0.2, 0.09), Fr.P(u0 - 0.16, y1 + 0.2, 0.09)], Fr.n, "#f6f2e6", 64110, { w: 2 }) + segs3(K, Array.from({ length: 9 }, (_, i) => [Fr.P(lerp(u0 - 0.14, u1 + 0.14, i / 8), y1 + 0.08, 0.095), Fr.P(lerp(u0 - 0.14, u1 + 0.14, i / 8), y1 + 0.2, 0.095)]), "#b8b0c0", 0.005, 0.7);
}

// ================================================================ PROPS of 1945 (design px)
// THE WALL PHONE: an oak crank wall telephone. (0,0) = top centre of the backboard, 260 x 560. Two nickel bells (o.ring
// shakes them + the clapper), the black mouthpiece on its arm, the crank on the left, the fork HOOK on the right (o.hook
// 0 up .. 1 pressed), the writing shelf. o.recv = the receiver hanging on the hook. PHONE.hook / PHONE.cord = design points.
export const PHONE = { hook: [192, 214], cord: [96, 548], mpp: 0.001 };
export function wallPhone(o = {}) {
  const { seed = 64200, t = 0, ring = 0, hook = 0, recv = false } = o, oak = "#a8703c", oakD = "#7a4a26", nk = "#c8ccd4", sh = ring ? Math.sin(t * 75) * 3.4 * ring : 0; let s = "";
  s += op_(shape(pp(-118, 16, 150, 16, 156, 590, -112, 590), "#1a1030", { line: false }), 0.3);
  s += shape(pp(-130, 20, -100, 0, 0, -14, 100, 0, 130, 20, 130, 540, 100, 560, -100, 560, -130, 540), oakD, { seed, w: 3.6 }) + poly(pp(-112, 40, 112, 40, 112, 376, -112, 376), oak, { seed: seed + 1, w: 3 });
  for (let i = 0; i < 16; i++) { const x = -100 + h2(seed, i) * 200, y = 60 + h2(seed, i, 2) * 280; s += fine(pp(x, y, x + 3, y + 30 + 40 * h2(seed, i, 3)), { w: 1.6, op: 0.4, seed: seed + i }); }
  s += shape(ell(40, 300, 10, 14, 8), mix(oak, "#3a1a0a", 0.4), { seed: seed + 3, w: 1.6 });
  for (const [x, y] of [[-116, 30], [116, 30], [-116, 530], [116, 530]]) s += `<circle cx="${x}" cy="${y}" r="5" fill="#d8b45a" stroke="${PAL.ink}" stroke-width="1.4"/><path d="M${x - 3},${y - 3}l6,6" stroke="${PAL.ink}" stroke-width="1.2"/>`;
  // the bells + the clapper between them
  for (const sd of [-1, 1]) s += g(shape(ell(0, 0, 40, 38, 14), nk, { seed: seed + 5 + sd, w: 3.2 }) + shape(ell(-10, -10, 16, 13, 9), "#f4f6fa", { line: false }) + shape(ell(0, 0, 9, 9, 8), "#6a6e78", { seed: seed + 7 + sd, w: 2 }) + op_(shape(pp(4, 30, 30, 20, 38, -4, 22, 28), "#4a4a70", { line: false }), 0.4), { x: sd * 46 + sh * sd, y: 92 + Math.abs(sh) * 0.4 });
  s += ink(pp(0, 150, sh * 4, 96), { w: 4.6, col: "#3a3a44", seed: seed + 9 }) + shape(ell(sh * 4.4, 94, 8, 8, 7), "#3a3a44", { seed: seed + 10, w: 1.6 });
  if (ring) for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) s += ink(ell(sd * 46, 92, 56 + i * 18, 52 + i * 16, 12, sd > 0 ? -1.0 : 2.1).slice(0, 5), { w: 3, col: "#fff2c0", op: n((0.8 - i * 0.2) * ring * (0.6 + 0.4 * Math.sin(t * 40 + i))), seed: seed + 60 + i });
  // the mouthpiece: a round plate, the arm, the black horn (seen from the front: rings)
  s += shape(ell(0, 236, 50, 50, 14), "#b8bcc6", { seed: seed + 11, w: 3 }) + shape(ell(0, 240, 38, 38, 12), "#201a22", { seed: seed + 12, w: 3 }) + shape(ell(0, 242, 24, 24, 10), "#3a323c", { seed: seed + 13, w: 2 }) + shape(ell(0, 243, 10, 10, 8), "#0e0a10", { line: false }) + ink(ell(-6, 232, 28, 28, 10, 2.6).slice(0, 4), { w: 2.4, col: "#8a8894", op: 0.8 });
  // the crank (left side)
  s += poly(pp(-150, 250, -130, 250, -130, 274, -150, 274), "#8a8e98", { seed: seed + 14, w: 2.4 }) + ink(pp(-150, 262, -176, 262, -176, 306), { w: 7, col: "#6a6e78", seed: seed + 15 }) + shape(ell(-176, 318, 11, 16, 8), "#2a2228", { seed: seed + 16, w: 2.2 });
  // the hook (right side): a nickel fork on a lever; pressed = down
  const hy = 214 + hook * 36;
  s += poly(pp(130, 206, 142, 206, 142, 232, 130, 232), "#8a8e98", { seed: seed + 17, w: 2.2 }) + ink(pp(136, 220, 166, hy + 4, 214, hy), { w: 16, col: PAL.ink, seed: seed + 18, taper: 0.03 }) + ink(pp(136, 220, 166, hy + 4, 214, hy), { w: 10, col: "#b0b4be", seed: seed + 18, taper: 0.03 }) + ink(pp(162, hy - 44, 170, hy + 6, 214, hy + 6, 226, hy - 46), { w: 15, col: PAL.ink, seed: seed + 19, taper: 0.04 }) + ink(pp(162, hy - 44, 170, hy + 6, 214, hy + 6, 226, hy - 46), { w: 9, col: "#d0d4dc", seed: seed + 19, taper: 0.05 }) + ink(pp(166, hy - 36, 172, hy), { w: 2.4, col: "#ffffff", op: 0.8 });
  if (recv) s += cordS([192, hy + 92], [PHONE.cord[0], PHONE.cord[1]], 150, Math.sin(t * 1.3) * 4, 6) + receiver({ x: 192, y: hy + 16, r: 0 });
  // the writing shelf + its front drawer, wear marks, a pencil on a string
  s += poly(pp(-122, 392, 122, 392, 146, 444, -146, 444), mix(oak, "#ffffff", 0.1), { seed: seed + 20, w: 3 }) + poly(pp(-146, 444, 146, 444, 140, 470, -140, 470), oakD, { seed: seed + 21, w: 2.6 }) + poly(pp(-100, 476, 100, 476, 100, 528, -100, 528), oak, { seed: seed + 22, w: 2.6 }) + shape(ell(0, 502, 9, 9, 8), "#d8b45a", { seed: seed + 23, w: 1.8 });
  s += fine(pp(-90, 410, -30, 414), { w: 1.6, op: 0.4 }) + fine(pp(20, 426, 100, 422), { w: 1.6, op: 0.4 }) + ink(pp(-120, 400, -136, 470, -128 + Math.sin(t * 1.3) * 3, 560), { w: 1.6, col: "#c8b890" }) + g(poly(pp(-4, 0, 4, 0, 4, 44, 0, 54, -4, 44), "#e8b83a", { seed: seed + 24, w: 1.4 }), { x: -128 + Math.sin(t * 1.3) * 3, y: 560, r: Math.sin(t * 1.3) * 5 });
  return s;
}
// the receiver: a black trumpet earpiece (cap at the top = the ear end), 0,0 = the middle of its neck
export function receiver(o = {}) { const { x = 0, y = 0, r = 0, k = 1, seed = 64300 } = o; return g(shape(pp(-24, -64, 24, -64, 26, -44, 12, -30, 11, 40, 20, 70, -20, 70, -11, 40, -12, -30, -26, -44), "#241c26", { seed, w: 3 }) + poly(pp(-27, -72, 27, -72, 27, -60, -27, -60), "#3a323e", { seed: seed + 1, w: 2.2 }) + ink(pp(-6, -26, -6, 36), { w: 3, col: "#8a8094", op: 0.7 }) + poly(pp(-16, 66, 16, 66, 14, 78, -14, 78), "#8a8e98", { seed: seed + 2, w: 1.8 }), { x, y, r, sx: k }); }
// THE TREE (design px, base centre 0,0, ~900 tall at 0.0024 m/px): tiers of boughs, a tin star, tinsel swags, paper chains,
// glass balls, icicles, the C7 bulbs (TREE.bulbs = [x, y, colour index] for the glow pass), parcels round the bucket.
const BULBC = ["#ff3a2a", "#34c860", "#3a7aff", "#ffb22a", "#ff5ab0", "#fff0b0"];
export const TREE = { mpp: 0.0024, bulbs: (() => { const B = []; for (let i = 0; i < 30; i++) { const tier = i % 6, y = -170 - tier * 112 - h2(64500, i) * 60, hw = 300 - (-y - 120) * 0.31, x = (h2(64500, i, 2) - 0.5) * 2 * hw * 0.86; B.push([x, y, i % BULBC.length]); } return B; })() };
export function xmasTree(o = {}) {
  const { seed = 64500, t = 0, on = 1 } = o, gr = ["#1f4a3a", "#2a5e44", "#34704c", "#3f8256", "#2a5e44", "#34704c"]; let s = "";
  // parcels + the bucket wrapped in a cloth
  s += poly(pp(-250, 0, -110, 0, -110, -86, -250, -86), "#c8402e", { seed: seed + 80, w: 3 }) + ink(pp(-180, 0, -180, -86), { w: 9, col: "#f2e6c8", taper: 0.02 }) + ink(pp(-250, -44, -110, -44), { w: 9, col: "#f2e6c8", taper: 0.02 }) + shape(pp(-180, -86, -214, -116, -190, -90, -180, -124, -170, -90, -146, -116), "#f2e6c8", { seed: seed + 81, w: 2 });
  s += poly(pp(120, 0, 270, 0, 270, -64, 120, -64), "#3f6a9a", { seed: seed + 82, w: 3 }) + dots(124, -60, 142, 56, 16, { seed: seed + 83, col: "#f2e6c8", r0: 3, op: 0.9 }) + ink(pp(196, 0, 196, -64), { w: 7, col: "#e8b83a", taper: 0.02 }) + poly(pp(150, -64, 236, -64, 236, -112, 150, -112), "#5a8a5a", { seed: seed + 84, w: 2.6 }) + ink(pp(150, -88, 236, -88), { w: 6, col: "#c8402e", taper: 0.02 });
  s += poly(pp(-22, -150, 22, -150, 20, -60, -20, -60), "#6a4426", { seed: seed + 1, w: 3 }) + shape(pp(-84, -84, 84, -84, 70, 0, -70, 0), "#8a8e98", { seed: seed + 2, w: 3.2 }) + shape(pp(-96, -92, -40, -70, 0, -96, 40, -70, 96, -92, 90, -40, 40, -22, 0, -44, -40, -22, -90, -40), "#f2ecdc", { seed: seed + 3, w: 2.6 }) + fine(pp(-60, -70, -50, -36), { w: 1.6, op: 0.5 }) + fine(pp(50, -72, 44, -34), { w: 1.6, op: 0.5 });
  // tiers, the widest at the bottom, each a jagged skirt of boughs with needle ticks + a shadow underneath
  for (let k = 0; k < 6; k++) { const y0 = -120 - k * 112, y1 = y0 - 250 + k * 14, hw = 300 - k * 40, P = [[0, y1]]; const J = 5;
    for (let i = 0; i <= J; i++) P.push([lerp(hw * 0.22, hw, i / J) + (i % 2 ? 26 : 0), lerp(y1 + 50, y0, i / J) + (i % 2 ? 26 : -12)]);
    for (let i = J; i >= -J; i--) P.push([i / J * hw * 0.86, y0 + 34 + (Math.abs(i) % 2 ? -26 : 14)]);
    for (let i = J; i >= 0; i--) P.push([-(lerp(hw * 0.22, hw, i / J) + (i % 2 ? 26 : 0)), lerp(y1 + 50, y0, i / J) + (i % 2 ? 26 : -12)]);
    s += poly(P, gr[k], { seed: seed + 10 + k, w: 3, jit: 5 }) + op_(shape(pp(-hw * 0.8, y0 + 20, 0, y0 - 30, hw * 0.8, y0 + 20, 0, y0 + 44), "#0e2a26", { line: false }), 0.4);
    for (let i = 0; i < 26; i++) { const u = h2(seed + k, i) * 2 - 1, v = h2(seed + k, i, 2), x = u * hw * (0.2 + 0.7 * v), y = lerp(y1 + 60, y0 + 10, v); s += ink(pp(x, y, x + u * 16, y + 20), { w: 2.2, col: i % 3 ? "#16382e" : "#5a9a68", op: 0.8, seed: seed + k * 31 + i }); } }
  // tinsel swags + a paper chain wound round
  for (let k = 0; k < 5; k++) { const y = -220 - k * 118, hw = 268 - k * 42, P = []; for (let i = 0; i <= 8; i++) { const u = i / 8; P.push([lerp(-hw, hw, u), y + Math.sin(u * PI) * 44 + (k % 2 ? 1 : -1) * (u - 0.5) * 50]); }
    if (k % 2) { for (let i = 0; i < 8; i++) { const a = P[i], b = P[i + 1]; s += g(`<ellipse rx="19" ry="${i % 2 ? 7 : 11}" fill="none" stroke="${PAL.ink}" stroke-width="9"/><ellipse rx="19" ry="${i % 2 ? 7 : 11}" fill="none" stroke="${["#c8402e", "#e8b83a", "#f2e6c8", "#3f6a9a"][(i + k) % 4]}" stroke-width="6"/>`, { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, r: Math.atan2(b[1] - a[1], b[0] - a[0]) * 57.3 }); } }
    else { s += ink(P, { w: 9, col: "#dfe6f2", seed: seed + 40 + k, taper: 0.04 }); for (let i = 0; i < 26; i++) { const u = i / 25, j = Math.min(7, Math.floor(u * 8)), f = u * 8 - j, x = lerp(P[j][0], P[j + 1][0], f), y = lerp(P[j][1], P[j + 1][1], f), tw = 0.5 + 0.5 * Math.sin(t * 3 + i * 1.7 + k); s += ink(pp(x - 5, y - 9, x + 4, y + 10), { w: 2.2, col: tw > 0.7 ? "#ffffff" : "#a8b4cc", seed: seed + i }); } } }
  // icicle strands + glass balls
  for (let i = 0; i < 22; i++) { const k = i % 6, x = (h2(seed, i, 7) - 0.5) * (520 - k * 76), y = -140 - k * 112 - h2(seed, i, 8) * 50, sw = Math.sin(t * 1.2 + i) * 2; s += ink(pp(x, y, x + sw, y + 50 + 30 * h2(seed, i, 9)), { w: 2, col: "#e8eef8", op: 0.85, seed: seed + i }); }
  for (let i = 0; i < 9; i++) { const k = i % 5, x = (h2(seed, i, 11) - 0.5) * (440 - k * 70), y = -200 - k * 120 - h2(seed, i, 12) * 40, c = ["#c8402e", "#e8b83a", "#7fa8d8", "#c85a9a"][i % 4]; s += ink(pp(x, y - 34, x, y - 18), { w: 1.8, col: "#d8b45a" }) + shape(ell(x, y, 19, 19, 10), c, { seed: seed + 50 + i, w: 2.4 }) + shape(ell(x - 6, y - 7, 6, 5, 7), "#ffffff", { line: false }) + op_(shape(ell(x + 5, y + 6, 10, 9, 7), "#2a1040", { line: false }), 0.25); }
  // the C7 bulbs: socket + a pointed glass bulb (dark glass when off)
  for (const [x, y, ci] of TREE.bulbs) { const c = on ? BULBC[ci] : mix(BULBC[ci], "#2a2440", 0.6), r = (h2(seed, x, y) - 0.5) * 70; s += g(poly(pp(-6, -8, 6, -8, 6, 6, -6, 6), "#3a4a3a", { seed: seed + 70, w: 1.6 }) + shape(pp(-11, 6, -13, 22, 0, 44, 13, 22, 11, 6), c, { seed: seed + 71, w: 2 }) + (on ? shape(pp(-5, 10, -6, 22, 0, 34, 6, 22, 5, 10), mix(c, "#ffffff", 0.7), { line: false }) : "") + `<circle cx="-5" cy="14" r="3" fill="#ffffff" opacity="0.9"/>`, { x, y, r }); }
  // the tin star
  s += g(shape(pp(0, -70, 16, -22, 66, -22, 26, 8, 42, 58, 0, 28, -42, 58, -26, 8, -66, -22, -16, -22), "#f2c84a", { seed: seed + 90, w: 3 }) + fine(pp(0, -60, 0, 20), { w: 1.6, op: 0.5 }) + glint(-10, -14, 26 + 8 * Math.sin(t * 2.4)), { x: 0, y: -900, r: 4 });
  return s;
}
// the coal heater (design px, base centre 0,0, 560 tall): a round cast-iron parlor stove, nickel trim, mica windows that glow
export function coalStove(o = {}) {
  const { seed = 64700, t = 0, on = 1 } = o, iron = "#2e2a34", ironL = "#4a4654", nk = "#c8ccd4", fl = flick(t, 3); let s = "";
  s += poly(pp(-56, -560, 56, -560, 56, -1200, -56, -1200), "#3a3640", { seed: seed + 30, w: 3 }) + fine(pp(-56, -800, 56, -800), { w: 2.4, col: "#18141c", op: 0.8 }) + fine(pp(-56, -1010, 56, -1010), { w: 2.4, col: "#18141c", op: 0.8 }) + ink(pp(-30, -590, -30, -1190), { w: 4, col: "#6a6674", op: 0.6 });
  for (const sd of [-1, 1]) s += shape(pp(sd * 120, -60, sd * 150, 0, sd * 176, 0, sd * 150, -70), iron, { seed: seed + sd, w: 3 });
  s += shape(pp(-170, -60, 170, -60, 180, -100, -180, -100), nk, { seed: seed + 2, w: 3 }) + shape(pp(-150, -100, 150, -100, 176, -300, 150, -470, 96, -548, -96, -548, -150, -470, -176, -300), iron, { seed: seed + 3, w: 3.6 }) + op_(shape(pp(-150, -100, -110, -100, -134, -300, -110, -470, -96, -548, -150, -470, -176, -300), ironL, { line: false }), 0.8);
  s += shape(pp(-150, -476, 150, -476, 138, -500, -138, -500), nk, { seed: seed + 4, w: 2.6 }) + shape(pp(-110, -548, 110, -548, 70, -600, -70, -600), iron, { seed: seed + 5, w: 3 }) + shape(pp(-24, -600, 0, -640, 24, -600), nk, { seed: seed + 6, w: 2.4 });
  // the door with its mica panes (a grid of small windows), the coals behind
  s += shape(pp(-96, -150, 96, -150, 108, -300, 92, -430, -92, -430, -108, -300), ironL, { seed: seed + 7, w: 3 });
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const x = -66 + i * 46, y = -400 + j * 76, c = on ? mix("#ff7a1e", "#ffd24a", clamp(0.5 + 0.5 * Math.sin(t * 5 + i * 2 + j * 3)) * fl) : "#4a4050"; s += poly(pp(x, y, x + 40, y, x + 40, y + 66, x, y + 66), c, { seed: seed + 10 + i * 3 + j, w: 2.2 }) + (on ? shape(pp(x + 6, y + 60, x + 14, y + 30 + 10 * Math.sin(t * 7 + i + j), x + 22, y + 50, x + 30, y + 26, x + 36, y + 60), "#fff2a8", { line: false }) : ""); }
  s += shape(ell(118, -290, 11, 11, 8), nk, { seed: seed + 20, w: 2 }) + poly(pp(-70, -140, 70, -140, 66, -108, -66, -108), "#18141c", { seed: seed + 21, w: 2.4 }) + dots(-60, -136, 120, 22, 9, { seed: seed + 22, col: on ? "#ff8a2a" : "#4a4050", r0: 2.4, op: 0.9 });
  for (const sd of [-1, 1]) s += fine(pp(sd * 130, -180, sd * 152, -300, sd * 130, -440), { w: 2, col: "#6a6674", op: 0.7 });
  // the coal scuttle + shovel beside it
  s += shape(pp(210, 0, 196, -120, 230, -150, 330, -150, 350, -120, 336, 0), "#3a3640", { seed: seed + 40, w: 3 }) + shape(pp(206, -124, 270, -168, 344, -124, 270, -110), "#18141c", { seed: seed + 41, w: 2.4 }) + ink(pp(214, -130, 270, -230, 330, -130), { w: 4, col: "#8a8e98", seed: seed + 42 }) + ink(pp(300, -150, 350, -330), { w: 7, col: "#8a5a34", seed: seed + 43 });
  return s;
}
// the radio console (base centre 0,0; 440 x 900): walnut cabinet, an arched grille cloth, a lit dial, knobs; a doily + a
// framed photo + a candy dish on top
export function radio(o = {}) {
  const { seed = 64900, t = 0, on = 1 } = o, wal = "#7a4a2c", walL = "#9a6238"; let s = "";
  s += shape(pp(-220, 0, -220, -860, -180, -900, 180, -900, 220, -860, 220, 0), wal, { seed, w: 3.6 }) + poly(pp(-196, -40, 196, -40, 196, -400, -196, -400), walL, { seed: seed + 1, w: 2.6 }) + shape(pp(-150, -60, -150, -300, -90, -372, 90, -372, 150, -300, 150, -60), "#c8a468", { seed: seed + 2, w: 2.8 });
  for (let i = -3; i <= 3; i++) s += ink(pp(i * 38, -64, i * 38, -350 + Math.abs(i) * 22), { w: 5, col: wal, taper: 0.02, seed: seed + 4 + i }); for (let y = -90; y > -330; y -= 14) s += fine(pp(-144, y, 144, y), { w: 1.2, col: "#8a6a3a", op: 0.5 });
  s += poly(pp(-196, -430, 196, -430, 196, -830, -196, -830), walL, { seed: seed + 12, w: 2.6 }) + shape(ell(0, -640, 120, 120, 18), "#18141c", { seed: seed + 13, w: 3 }) + shape(ell(0, -640, 104, 104, 18), on ? mix("#ffb84a", "#fff0b0", 0.4 + 0.2 * flick(t, 5)) : "#6a6048", { seed: seed + 14, w: 2 });
  for (let i = 0; i < 24; i++) { const a = i / 24 * 2 * PI; s += ink(pp(Math.cos(a) * 80, -640 + Math.sin(a) * 80, Math.cos(a) * (i % 4 ? 92 : 100), -640 + Math.sin(a) * (i % 4 ? 92 : 100)), { w: 2, col: "#3a2a1a" }); }
  s += ink(pp(0, -640, 60, -700), { w: 4, col: "#c8402e" }) + shape(ell(0, -640, 12, 12, 8), "#3a2a1a", { seed: seed + 15, w: 1.6 });
  for (const x of [-130, -44, 44, 130]) s += shape(ell(x, -474, 22, 22, 10), "#2a2228", { seed: seed + 16 + x, w: 2.4 }) + ink(pp(x, -474, x + 8, -490), { w: 2.4, col: "#e8e0d0" });
  for (let i = 0; i < 12; i++) { const x = -190 + h2(seed, i) * 380, y = -420 - h2(seed, i, 2) * 400; s += fine(pp(x, y, x + 2, y - 40), { w: 1.4, op: 0.35 }); }
  s += shape(pp(-200, -900, -160, -916, 0, -906, 160, -916, 200, -900, 160, -890, 0, -896, -160, -890), "#f6f2e6", { seed: seed + 30, w: 2 }) + poly(pp(-150, -910, -50, -910, -50, -1050, -150, -1050), "#c9a64a", { seed: seed + 31, w: 2.6 }) + poly(pp(-138, -922, -62, -922, -62, -1038, -138, -1038), "#d8d0c0", { seed: seed + 32, w: 1.6 }) + shape(ell(-100, -994, 20, 24, 9), "#8a7a6a", { line: false }) + shape(pp(-130, -924, -116, -966, -84, -966, -70, -924), "#6a5a50", { line: false });
  return s + shape(pp(60, -906, 50, -940, 150, -940, 140, -906), "#c8dcd8", { seed: seed + 33, w: 2.2 }) + [0, 1, 2, 3].map((i) => shape(ell(74 + i * 20, -948 - (i % 2) * 8, 11, 11, 7), ["#c8402e", "#f2e6c8", "#3f8a5a", "#e8b83a"][i], { seed: seed + 34 + i, w: 1.6 })).join("");
}
// the armchair (base centre 0,0; 560 x 640): rolled arms, a flowered slip-cover, a lace antimacassar, a knitted cushion
export function armchair(o = {}) {
  const { seed = 65000, col = "#7a8a9a" } = o, pat = { kind: "floral", gap: 44, a: "#c8586a", b: "#f2e6c8" }; let s = "";
  for (const sd of [-1, 1]) s += poly(pp(sd * 200, 0, sd * 230, 0, sd * 226, -50, sd * 204, -50), "#4a2e1c", { seed: seed + sd, w: 2.6 });
  s += cloth(pp(-210, -330, -190, -610, -100, -650, 100, -650, 190, -610, 210, -330), col, { seed: seed + 2, w: 3.6, pat }) + cloth(pp(-230, -50, 230, -50, 236, -260, -236, -260), mix(col, "#1a1440", 0.2), { seed: seed + 3, w: 3.4, pat });
  s += cloth(pp(-190, -250, 190, -250, 200, -320, -200, -320), mix(col, "#ffffff", 0.1), { seed: seed + 4, w: 3, pat });
  for (const sd of [-1, 1]) s += cloth(pp(sd * 180, -60, sd * 280, -60, sd * 290, -380, sd * 240, -420, sd * 186, -390), col, { seed: seed + 5 + sd, w: 3.4, pat }) + shape(ell(sd * 238, -392, 52, 36, 12), mix(col, "#ffffff", 0.12), { seed: seed + 7 + sd, w: 3 }) + fine(ell(sd * 238, -392, 26, 18, 9).slice(0, 7), { w: 1.8, op: 0.5 });
  s += shape(pp(-110, -650, 110, -650, 120, -540, 60, -520, 0, -536, -60, -520, -120, -540), "#f6f2e6", { seed: seed + 10, w: 2.4 }) + dots(-100, -640, 200, 100, 30, { seed: seed + 11, col: "#b8b0c0", r0: 2.4, op: 0.9 });
  return s + cloth(pp(-150, -320, -20, -330, 0, -450, -130, -460), "#c8483a", { seed: seed + 12, w: 2.8, pat: { kind: "stripe", gap: 18, w: 6, a: "#f2e6c8" } });
}
// the hall lamp (base centre 0,0; 420 tall): a glass-font table lamp, a frilled silk shade; o.on
export function hallLamp(o = {}) {
  const { seed = 65100, on = 1, t = 0 } = o, sh = on ? mix("#ffd88a", "#fff2c8", 0.3 * flick(t, 9)) : "#b8a888"; let s = "";
  s += shape(pp(-70, 0, 70, 0, 56, -24, -56, -24), "#c9a64a", { seed, w: 3 }) + shape(pp(-40, -24, -58, -90, -40, -150, 40, -150, 58, -90, 40, -24), "#7fa8a0", { seed: seed + 1, w: 3 }) + shape(ell(-18, -100, 12, 30, 8), "#c8e6de", { line: false }) + poly(pp(-12, -150, 12, -150, 10, -230, -10, -230), "#c9a64a", { seed: seed + 2, w: 2.4 });
  s += shape(pp(-84, -400, 84, -400, 150, -220, -150, -220), sh, { seed: seed + 3, w: 3.2 });
  for (let i = -5; i <= 5; i++) s += fine(pp(i * 15, -396, i * 27, -224), { w: 1.6, col: "#b8863a", op: 0.5 });
  for (let i = -7; i <= 7; i++) s += shape(pp(i * 20 - 10, -220, i * 20 + 10, -220, i * 20, -196), mix(sh, "#c8863a", 0.3), { seed: seed + 10 + i, w: 1.6 });
  s += ink(pp(-84, -400, 84, -400), { w: 5, col: "#c8863a", taper: 0.03 }) + ink(pp(40, -226, 46, -150), { w: 1.6, col: "#c9a64a" }) + shape(ell(46, -146, 5, 5, 6), "#c9a64a", { line: false });
  return s;
}
const frameOval = (seed, tone = "#8a7a6a") => shape(ell(0, 0, 110, 140, 16), "#c9a64a", { seed, w: 3.2 }) + shape(ell(0, 0, 90, 120, 16), "#e8dcc4", { seed: seed + 1, w: 2 }) + shape(ell(0, -24, 34, 40, 10), tone, { line: false }) + shape(pp(-70, 90, -50, 30, -20, 12, 20, 12, 50, 30, 70, 90, 0, 118), mix(tone, "#2a2030", 0.3), { line: false }) + fine(ell(0, 0, 100, 130, 16), { w: 1.6, col: "#8a6a2a", op: 0.7, closed: true });
const frameRect = (seed, w = 150, h = 110, kind = 0) => poly(pp(-w, -h, w, -h, w, h, -w, h), "#6a4426", { seed, w: 3.2 }) + poly(pp(-w + 16, -h + 16, w - 16, -h + 16, w - 16, h - 16, -w + 16, h - 16), kind ? "#c8d8e0" : "#e8dcc4", { seed: seed + 1, w: 2 }) + (kind ? shape(pp(-w + 16, h - 16, -w * 0.3, -h * 0.1, 0, h * 0.3, w * 0.4, -h * 0.4, w - 16, h - 16), "#7a8a6a", { line: false }) + shape(ell(w * 0.5, -h * 0.5, 14, 14, 8), "#f2e6c8", { line: false }) : shape(pp(-w * 0.6, h - 16, -w * 0.5, 0, -w * 0.2, -h * 0.3, w * 0.2, -h * 0.3, w * 0.5, 0, w * 0.6, h - 16), "#8a7a6a", { line: false }) + [-0.34, 0, 0.34].map((x) => shape(ell(x * w, -h * 0.36, 16, 19, 8), "#6a5a50", { line: false })).join(""));
// a coat on a hook (0,0 = the hook), a hat, a small scarf: the hall rail
function coatHung(i) { const c = ["#5a4038", "#3f4a78", "#8a3a34", "#6a7a5a"][i % 4], sm = i > 1 ? 0.7 : 1; return ink(pp(0, -6, 0, 26), { w: 6, col: "#8a8e98" }) + g(shape(pp(-70, 26, 70, 26, 96, 140, 84, 600, -84, 600, -96, 140), c, { seed: 65200 + i, w: 3.2 }) + ink(pp(0, 40, 4, 590), { w: 2.4, col: mix(c, "#000000", 0.4) }) + shape(pp(-70, 26, 0, 60, 70, 26, 40, 150, 0, 96, -40, 150), mix(c, "#ffffff", 0.1), { seed: 65210 + i, w: 2.4 }) + fine(pp(-60, 200, -50, 560), { w: 1.8, op: 0.4 }) + fine(pp(56, 220, 50, 560), { w: 1.8, op: 0.4 }) + [0, 1, 2].map((k) => `<circle cx="16" cy="${200 + k * 110}" r="9" fill="${mix(c, "#000000", 0.4)}" stroke="${PAL.ink}" stroke-width="1.4"/>`).join(""), { sx: sm }); }
const bootPair = (i) => { const c = ["#4a2e1c", "#2a2228", "#6a3a26", "#3a2a22", "#8a2a2a"][i % 5], k = 1 - i * 0.1; return g([-1, 1].map((sd) => shape(pp(sd * 34 - 22, -150, sd * 34 + 22, -150, sd * 34 + 24, -40, sd * 34 + 52, -26, sd * 34 + 54, 0, sd * 34 - 24, 0), c, { seed: 65300 + i + sd, w: 2.8 }) + ink(pp(sd * 34 - 24, -4, sd * 34 + 54, -4), { w: 5, col: mix(c, "#ffffff", 0.3) }) + fine(pp(sd * 34 - 10, -120, sd * 34 + 12, -110), { w: 1.6, col: "#e8e0d0", op: 0.7 }) + fine(pp(sd * 34 - 10, -96, sd * 34 + 12, -86), { w: 1.6, col: "#e8e0d0", op: 0.7 })).join(""), { sx: k }); };
const stocking = (i) => { const c = ["#c8402e", "#3f8a5a", "#c8402e", "#3f6a9a", "#e8b83a"][i % 5], k = 1 - i * 0.07; return g(ink(pp(0, -10, 0, 14), { w: 3, col: "#8a8e98" }) + shape(pp(-40, 10, 40, 10, 38, 170, 96, 196, 104, 236, 70, 262, -10, 250, -38, 200), c, { seed: 65400 + i, w: 3 }) + poly(pp(-46, 6, 46, 6, 46, 56, -46, 56), "#f6f2e6", { seed: 65410 + i, w: 2.4 }) + dots(-40, 12, 80, 40, 8, { seed: 65420 + i, col: "#c8c0d0", r0: 2, op: 0.9 }) + fine(pp(-30, 110, 30, 116), { w: 2.4, col: "#f6f2e6", op: 0.8 }) + fine(pp(-30, 140, 34, 148), { w: 2.4, col: "#f6f2e6", op: 0.8 }) + shape(ell(16, -4 + i % 2 * 6, 20, 16, 8), i % 2 ? "#e8a03a" : "#c8dcd8", { seed: 65430 + i, w: 1.8 }), { sx: k }); };
const door4 = (seed, col = "#c9a878", w = 380, h = 980) => { let s = poly(pp(0, 0, w, 0, w, -h, 0, -h), col, { seed, w: 3.4 }); for (const [a, b, c, d] of [[0.1, 0.45, 0.05, 0.42], [0.55, 0.9, 0.05, 0.42], [0.1, 0.45, 0.5, 0.94], [0.55, 0.9, 0.5, 0.94]]) s += poly(pp(w * a, -h * c, w * b, -h * c, w * b, -h * d, w * a, -h * d), mix(col, "#3a2018", 0.16), { seed: seed + a * 10 + c * 7, w: 2 }); return s + shape(ell(w * 0.9, -h * 0.46, 16, 16, 9), "#d8b45a", { seed: seed + 9, w: 2 }); };

// ================================================================ DOWN: the hall + the parlor
export const DOWN = { hall: { x0: -1, x1: 1, z0: 0, z1: 6, Y: 5.2 }, par: { x0: -5.2, x1: -1, z0: 0, z1: 4.6, Y: 2.6 }, way: [1.6, 3.0], door: [-0.45, 0.45], phone: [-0.988, 1.75, 3.25], lamp: [-0.74, 1.12, 0.72], tree: [-3.0, 0, 3.6], win: [-2.45, -1.35, 0.75, 2.05], pend: [-3.1, 2.12, 2.3], stove: [-4.82, 0, 2.2],
  steps: { N: 13, z0: 2.6, run: 0.22, rise: 0.2, x0: 0.2, x1: 1 }, lock: [-0.36, 1.08, 0.06], fire: [0.62, 0.5, 3.5] };
export const phoneHook = () => [DOWN.phone[0] + 0.05, DOWN.phone[1] - PHONE.hook[1] * PHONE.mpp, DOWN.phone[2] + PHONE.hook[0] * PHONE.mpp];
function parlor(K, t, o, Ls, mode, fromHall) {
  const Rm = DOWN.par, W4 = wallsOf(Rm), Fb = FrW(W4[0]), Ff = FrW(W4[1]), Fl = FrW(W4[2]), Fr = FrW(W4[3]), [w0, w1, wy0, wy1] = DOWN.win, wu0 = w0 - Rm.x0, wu1 = w1 - Rm.x0, on = o.tree ?? 1;
  const paper = { col: SC.paper, cover: "paper", flower: SC.flower, sp: 0.26 }; let s = "";
  // the yard through the window: deep blue night, the porch rail, snow, the Witness on the rail
  const view = (K2) => { const z = Rm.z1 + 0.06; let v = fq(K2, Ls, [[-9, -1, z + 12], [9, -1, z + 12], [9, 7, z + 12], [-9, 7, z + 12]], [0, 0, -1], "#2a3572", 66000, { flat: true, cull: false, line: false }) + fq(K2, Ls, [[-9, 0.2, z + 1.2], [9, 0.2, z + 1.2], [9, 0.2, z + 12], [-9, 0.2, z + 12]], [0, 1, 0], "#8fa0d6", 66001, { flat: true, cull: false, line: false });
    for (let i = 0; i < 5; i++) { const x = -4.4 + i * 1.3 + h2(66002, i), c = card(K2, [x, 0.2, z + 5 + 3 * h2(66003, i)], 0.004, () => bareTree(66010 + i, "#1a2050")); if (c) v += c.svg; }
    v += bx(K2, Ls, [-6, 0.62, z + 1.0], [1, 0.7, z + 1.1], "#c8cce0", 66020, { flat: true }) + bx(K2, Ls, [-6, 0.7, z + 0.98], [1, 0.76, z + 1.12], "#eef2fb", 66021); for (let x = -5.8; x < 1; x += 0.22) v += bx(K2, Ls, [x, 0, z + 1.02], [x + 0.05, 0.62, z + 1.07], "#aab2d0", 66022 + Math.round(x * 10), { w: 1.4 });
    if (o.cat !== false) { const c = card(K2, [-2.05, 0.76, z + 1.05], 0.00055, () => witnessCat({ t, dim: 0.8 })); if (c) v += c.svg; }
    return v + flakes(t, 46, { seed: 66030, r0: 2.2, speed: 60 }); };
  s += shell(K, Ls, Rm, [{ ...paper, holes: [[wu0, wu1, wy0, wy1]] }, paper, paper, { ...paper, holes: [[Rm.z1 - DOWN.way[1], Rm.z1 - DOWN.way[0], 0, 2.1]] }], { floor: "boards", floorAx: "x" });
  s += winView(K, Ls, Fb, wu0, wu1, wy0, wy1, view, { sky: "#232a5c" }) + lace(K, Ls, Fb, wu0, wu1, wy0, wy1, o.curtain ?? 0.55, t, { wind: o.wind || 0 });
  // picture rail all round + its shadow line
  for (const F of [Fb, Fl, Fr, Ff]) s += fq(K, Ls, [F.P(0, 2.16, 0.02), F.P(F.w, 2.16, 0.02), F.P(F.w, 2.22, 0.02), F.P(0, 2.22, 0.02)], F.n, SC.pineD, 66040, { w: 1.6 });
  s += ragRug(K, Ls, [-3.0, 0, 2.35], 1.3, 0.95, ["#8a3a3a", "#c9963a", "#3f5a7a", "#e8dcc0", "#5a7a5a", "#c8586a", "#3a3a5a"], 66050) + (fromHall ? "" : casing(K, Ls, Fr, Rm.z1 - DOWN.way[1], Rm.z1 - DOWN.way[0], 0, 2.1, { col: SC.pineD, t: 0.1 }));
  const S = bin(K), [tx, , tz] = DOWN.tree;
  // the five stockings on the back wall, left of the tree
  for (let i = 0; i < 5; i++) decalAt(S, K, Ls, Fb.P(0.2 + i * 0.2, 1.62, 0.02), [1, 0, 0], [0, -1, 0], 0.0011, () => stocking(i), 0.2);
  decalAt(S, K, Ls, Fl.P(3.5, 1.7, 0.02), Fl.U, [0, -1, 0], 0.0013, () => frameRect(66060, 150, 110, 1), 0.2); decalAt(S, K, Ls, Fr.P(0.55, 1.62, 0.02), Fr.U, [0, -1, 0], 0.0011, () => frameOval(66062), 0.2); decalAt(S, K, Ls, Fr.P(1.02, 1.56, 0.02), Fr.U, [0, -1, 0], 0.0009, () => frameOval(66064, "#7a6a70"), 0.2); decalAt(S, K, Ls, Fb.P(1.55, 1.66, 0.02), [1, 0, 0], [0, -1, 0], 0.0012, () => frameRect(66066, 130, 100, 0), 0.2);
  // the heater on the left wall (a tin sheet behind it), the armchair + the radio console by the doorway, the couch
  S.add([Rm.x0 + 0.02, 1, DOWN.stove[2]], fq(K, Ls, [Fl.P(1.7, 0.1, 0.012), Fl.P(2.7, 0.1, 0.012), Fl.P(2.7, 1.5, 0.012), Fl.P(1.7, 1.5, 0.012)], Fl.n, "#9aa0a8", 66070, { w: 1.6 }), 0.3);
  cardAt(S, K, Ls, DOWN.stove, 0.0019, () => coalStove({ t, on: 1 }), 0, { lo: 0.75 });
  cardAt(S, K, Ls, [-1.34, 0, 3.55], 0.00125, () => radio({ t }), 0, { lo: 0.7 });
  cardAt(S, K, Ls, [-1.75, 0, 0.75], 0.0016, () => armchair(), 0, { lo: 0.7 });
  S.add([-3.9, 0.3, 0.5], bx(K, Ls, [-4.9, 0, 0.12], [-2.9, 0.42, 0.9], "#6a4a5a", 66080) + bx(K, Ls, [-4.9, 0.42, 0.12], [-2.9, 0.95, 0.36], "#7a5668", 66081) + bx(K, Ls, [-5.0, 0, 0.1], [-4.82, 0.66, 0.92], "#6a4a5a", 66082) + bx(K, Ls, [-2.98, 0, 0.1], [-2.8, 0.66, 0.92], "#6a4a5a", 66083) + patchTop(K, Ls, -4.6, -3.5, 0.3, 0.92, 0.426, ["#c85a5a", "#e8c070", "#7a9ac8", "#f0e0c8", "#6a8a5a"], 66084));
  // the tree: a shadow pool, the card, then (o.tree) the bulbs' glow on top
  S.add([tx, 0, tz], floorShadow(K, [tx, 0, tz], 0.75, 0.5, 0.3), 3);
  const tc = cardAt(S, K, Ls, DOWN.tree, TREE.mpp, () => xmasTree({ t, on }), 0, { lit: 1 });
  // the toys on the rug (o.toys = false hides the loose ones the children hold)
  const toys = o.toys ?? [["truck", [-2.75, 0, 1.75]], ["top", [-3.5, 0, 1.9]], ["blocks", [-2.2, 0, 2.2]], ["wrap", [-3.75, 0, 2.7]], ["wrap2", [-2.4, 0, 2.95]]];
  for (const [k, p] of toys) cardAt(S, K, Ls, p, 0.0011, () => (k === "truck" ? toyTruck() : k === "top" ? g(spinTop({ t }), { r: 24 }) : k === "blocks" ? blocks() : k === "doll" ? doll() : giftWrap({ col: k === "wrap" ? "#3f8a6a" : "#c8586a", seed: 63400 + k.length })), -0.02, { lo: 0.8 });
  castIn(K, S, Ls, (o.people || []).filter((p) => p.pos[0] < -1.02));
  s += S.out();
  // the pendant lamp (a milk-glass shade on a cord) + the paper chains strung from it to the corners
  const pd = DOWN.pend, pc = card(K, pd, 0.0012, () => ink(pp(0, -400, 0, -110), { w: 4, col: "#2a2228" }) + shape(pp(-30, -110, 30, -110, 130, 0, -130, 0), "#f6efd8", { seed: 66100, w: 3 }) + shape(ell(0, 6, 56, 20, 10), "#fff6c8", { seed: 66101, w: 2 }) + fine(pp(-60, -60, -100, -6), { w: 1.6, op: 0.4 }) + fine(pp(60, -60, 100, -6), { w: 1.6, op: 0.4 }));
  for (const [i, B] of [[0, [Rm.x0 + 0.05, 2.5, Rm.z1 - 0.05]], [1, [Rm.x1 - 0.05, 2.5, Rm.z1 - 0.05]], [2, [Rm.x0 + 0.05, 2.5, 0.05]], [3, [Rm.x1 - 0.05, 2.5, 0.05]]]) s += chain3(K, [pd[0], 2.56, pd[2]], B, 0.38, 30, i);
  s += chain3(K, [w0 - 0.3, 2.14, Rm.z1 - 0.04], [w1 + 0.3, 2.14, Rm.z1 - 0.04], 0.22, 16, 2, ["#3f8a5a", "#c8402e"]);
  if (pc) s += pc.svg;
  // glow: the bulbs, the stove's mica, the radio dial
  let gl = ""; if (on && tc) { for (const [x, y, ci] of TREE.bulbs) { const q = cardPt(tc, x, y + 24), r = clamp(tc.k * 46, 5, 120) * (0.94 + 0.06 * Math.sin(t * 2.1 + x)); gl += `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="${n(r)}" fill="${BULBC[ci]}" opacity="0.2" style="mix-blend-mode:screen"/><circle cx="${n(q[0])}" cy="${n(q[1])}" r="${n(r * 0.42)}" fill="${mix(BULBC[ci], "#ffffff", 0.5)}" opacity="0.42" style="mix-blend-mode:screen"/>`; } gl += halo3(K, [tx, 1.1, tz], 1.15, "#ffb86a", 0.5 * on, 66110); }
  gl += halo3(K, vadd(DOWN.stove, [0.05, 0.5, 0]), 0.5, "#ff8a3a", 0.7 * flick(t, 3), 66112) + halo3(K, [pd[0], pd[1], pd[2]], 0.55, "#ffe0a0", (o.lampP ?? 1) * 0.9, 66114);
  return { s, gl };
}
// a bare winter tree silhouette (design px, base 0,0, ~900 tall)
function bareTree(seed, col = "#2a2a4a", snow = false) { let s = tube(pp(0, 0, 6, -300, -4, -560), [44, 30, 14], col, { seed, line: false }); const br = (x, y, a, L, d) => { const x2 = x + Math.cos(a) * L, y2 = y + Math.sin(a) * L; s += ink(pp(x, y, (x + x2) / 2 + 6, (y + y2) / 2 - 8, x2, y2), { w: 4 + d * 5, col, seed: seed + d + Math.round(x), taper: 0.3 }) + (snow && d > 0 ? ink(pp(x, y - 4, (x + x2) / 2 + 6, (y + y2) / 2 - 13, x2, y2 - 3), { w: 2.4, col: "#eef2fb", op: 0.9, seed: seed + d, taper: 0.4 }) : ""); if (d > 0) { br(x2, y2, a - 0.5 - 0.3 * h2(seed, d, x2), L * 0.66, d - 1); br(x2, y2, a + 0.45 + 0.3 * h2(seed, d, y2), L * 0.62, d - 1); } };
  br(0, -280, -2.2, 230, 3); br(2, -380, -0.9, 210, 3); br(-2, -540, -1.6, 220, 3); return s; }
// the stairs: 13 steps up the right wall to the gallery; a red runner with brass rods, turned balusters, the newel post.
// o.flame 0..1 = how far up the fire has climbed (flames on the treads + along the rail)
function stairs3(K, Ls, S, o, t) {
  const { N, z0, run, rise, x0, x1 } = DOWN.steps, fl = o.flame || 0, rail = [];
  for (let i = 0; i < N; i++) { const za = z0 + i * run, zb = za + run, y = (i + 1) * rise; let s = bx(K, Ls, [x0, 0, za], [x1, y, zb], SC.pine, 66200 + i * 7, { cols: { front: SC.trim, left: "#7a4e30" }, w: 2 });
    s += fq(K, Ls, [[x0 + 0.2, y + 0.003, za], [x1 - 0.2, y + 0.003, za], [x1 - 0.2, y + 0.003, zb], [x0 + 0.2, y + 0.003, zb]], [0, 1, 0], "#9a2e34", 66300 + i, { w: 1.4 }) + fq(K, Ls, [[x0 + 0.2, y - rise, za - 0.003], [x1 - 0.2, y - rise, za - 0.003], [x1 - 0.2, y, za - 0.003], [x0 + 0.2, y, za - 0.003]], [0, 0, -1], "#7a2028", 66320 + i, { w: 1.4 }) + segs3(K, [[[x0 + 0.16, y - rise + 0.012, za - 0.01], [x1 - 0.16, y - rise + 0.012, za - 0.01]]], "#d8b45a", 0.014, 1) + segs3(K, [[[x0 + 0.26, y + 0.004, za], [x0 + 0.26, y + 0.004, zb]], [[x1 - 0.26, y + 0.004, za], [x1 - 0.26, y + 0.004, zb]]], "#e8c070", 0.008, 0.8);
    S.add([0.6, y - 0.1, za + run / 2], s);
    const b0 = [x0 + 0.02, y, za + run / 2], b1 = [x0 + 0.02, y + 0.86, za + run / 2]; rail.push(b1);
    S.add(b0, segs3(K, [[b0, b1]], SC.trim, 0.034, 1) + segs3(K, [[vadd(b0, [0, 0.3, 0]), vadd(b0, [0, 0.5, 0])]], "#fffaf0", 0.05, 1) + segs3(K, [[b0, b1]], PAL.ink, 0.004, 0.5), -0.02);
    if (fl > 0 && i / N < fl && i >= 2 && i % 2 === 0) { const k = clamp((fl - i / N) * 5), hgt = (0.42 + 0.4 * h2(66400, i)) * k * (1 + 0.3 * fl); S.add([0.6, y, za + run / 2], flame3(K, [0.6 + 0.12 * Math.sin(i * 2.3), y, za + run / 2], 0.5, hgt, t, 66400 + i, { n: 2 }), -0.06); if (i % 2 === 0) S.add(b1, flame3(K, b1, 0.2, 0.42 * k, t, 66450 + i, { n: 1, licks: 1 }), -0.08); } }
  // the newel post + the handrail
  if (!o.noNewel) S.add([x0, 0.6, z0 - 0.06], bx(K, Ls, [x0 - 0.05, 0, z0 - 0.12], [x0 + 0.07, 1.16, z0], "#7a4e30", 66500, { grain: true }) + (() => { const c = toCam(K, [x0 + 0.01, 1.24, z0 - 0.06]); if (c[2] < 0.3) return ""; const q = scrK(K, c), r = 0.09 * K.f3 / c[2]; return shape(ell(q[0], q[1], r, r, 12), "#8a5a36", { seed: 66501, w: 2.6 }) + `<circle cx="${n(q[0] - r * 0.3)}" cy="${n(q[1] - r * 0.3)}" r="${n(r * 0.22)}" fill="#e8c090" opacity="0.7"/>`; })(), -0.03);
  const rl = [[x0 + 0.02, 1.1, z0 - 0.06], ...rail, [x0 + 0.02, 2.6 + 0.9, z0 + N * run + 0.1]];
  S.add(rail[6], R.ink3(K, rl, { w: 13, col: PAL.ink, taper: 0.01 }) + R.ink3(K, rl, { w: 8.6, col: "#8a5a36", taper: 0.01 }) + R.ink3(K, rl.map((p) => vadd(p, [0, 0.012, 0])), { w: 2, col: "#e8c090", op: 0.6, taper: 0.1 }), -0.1);
}
export function down3(K, t = 0, o = {}) {
  enter(); const mode = o.mode || "eve", H = DOWN.hall, fire = mode === "fire", fl = o.flame ?? (fire ? 0.5 : 0), fk = flick(t * 1.6, 1) * (0.9 + 0.1 * Math.sin(t * 9.1)), lampK = o.lamp ?? 1, inHall = K.C[0] > -1;
  const Ls = [];
  if (fire) Ls.push(Lt(mode, DOWN.fire, { R: 1.5, k: 2.0 * fk * (0.6 + 0.6 * fl), gr: 640, hot: "#ff9c4c" }));
  if (inHall) Ls.push(Lt(mode, DOWN.lamp, { R: 2.2, k: (fire ? 0.3 : 1.05) * lampK, gr: 420 }), Lt(mode, [DOWN.pend[0], 1.9, DOWN.pend[2]], { R: 3, k: fire ? 0.42 : mode === "night" ? 0.8 : 1, gr: 520 }));
  else Ls.push(Lt(mode, [DOWN.pend[0], 1.9, DOWN.pend[2]], { R: 3.2, k: 1.15 * (o.lampP ?? 1), gr: 560 }), Lt(mode, DOWN.lamp, { R: 2.2, k: lampK, gr: 420 }));
  Ls.push(Lt(mode, [DOWN.tree[0], 1.1, DOWN.tree[2] - 0.3], { R: 1.5, k: 0.55 * (o.tree ?? 1), hot: "#ffc890", gr: 420 }), Lt(mode, vadd(DOWN.stove, [0.3, 0.5, 0]), { R: 1.2, k: 0.5, hot: "#ff9a50", glow: 0 }));
  if (mode === "night") Ls.push(Lt(mode, [0, 1.6, -0.6], { R: 1.6, k: 0.35, hot: "#c8d8ff", glow: 0 }));
  let s = `<rect width="1080" height="1920" fill="${mode === "eve" ? "#3a3058" : SC.night}"/>`;
  const par = parlor(K, t, o, Ls, mode, inHall), paper = { col: SC.paperH, cover: "paper", flower: "#7a8a5a", leaf: "#8a6a4a", sp: 0.3, wain: { h: 0.95, col: "#8a5a36", cover: "panel", rail: "#6a4024" } };
  const W4 = wallsOf(H), Fb = FrW(W4[0]), Ff = FrW(W4[1]), Fl = FrW(W4[2]), Fr = FrW(W4[3]), [d0, d1] = DOWN.door, da = clamp(o.door ?? 0) * PI * 0.5;
  // ---- the hall
  let hs = "";
  // outside the front door: the porch boards, the snow, the night
  hs += fq(K, Ls, [[-3, 0, -6], [3, 0, -6], [3, 4, -6], [-3, 4, -6]], [0, 0, 1], "#2a3572", 67000, { flat: true, line: false }) + fq(K, Ls, [[-3, -0.02, -6], [3, -0.02, -6], [3, -0.02, 0], [-3, -0.02, 0]], [0, 1, 0], "#aab8e2", 67001, { flat: true, line: false }) + bx(K, Ls, [-0.2, 0, -1.7], [-0.08, 2.4, -1.58], "#c8cce0", 67002, { flat: true });
  hs += shell(K, Ls, H, [paper, { ...paper, holes: [[H.x1 - d1, H.x1 - d0, 0, 2.05]] }, { ...paper, holes: [[DOWN.way[0], DOWN.way[1], 0, 2.1]] }, paper], { floor: "boards", ceil: "#d8cdb4" });
  // the runner
  hs += fq(K, Ls, [[-0.5, 0.004, 0.25], [0.1, 0.004, 0.25], [0.1, 0.004, 5.7], [-0.5, 0.004, 5.7]], [0, 1, 0], "#7a2a34", 67010, { w: 2 }) + fq(K, Ls, [[-0.42, 0.005, 0.33], [0.02, 0.005, 0.33], [0.02, 0.005, 5.62], [-0.42, 0.005, 5.62]], [0, 1, 0], "#b8863a", 67011, { w: 1.4 });
  { const T = []; for (let z = 0.6; z < 5.5; z += 0.4) T.push([[-0.42, 0.006, z], [-0.2, 0.006, z + 0.14]], [[-0.2, 0.006, z + 0.14], [0.02, 0.006, z]]); hs += segs3(K, T, "#7a2a34", 0.02, 0.85); }
  hs += casing(K, Ls, Fl, DOWN.way[0], DOWN.way[1], 0, 2.1, { col: "#7a4e30", t: 0.1 }) + casing(K, Ls, Ff, H.x1 - d1, H.x1 - d0, 0, 2.05, { col: "#7a4e30", t: 0.09 });
  // the gallery: walkway along the left wall + across the back, its rail, FIVE DOORS up there
  const S = bin(K);
  S.add([-0.7, 2.54, 2.5], bx(K, Ls, [-1, 2.48, 0], [-0.4, 2.6, 6], "#b89a70", 67020, { cols: { bottom: "#d8cdb4" } }), 0.4); S.add([0.3, 2.54, 5.7], bx(K, Ls, [-0.4, 2.48, 5.4], [1, 2.6, 6], "#b89a70", 67021, { cols: { bottom: "#d8cdb4" } }), 0.4);
  { const B = []; for (let z = 0.1; z < 5.4; z += 0.14) B.push([[-0.4, 2.6, z], [-0.4, 3.46, z]]); for (let x = -0.4; x < 0.18; x += 0.14) B.push([[x, 2.6, 5.4], [x, 3.46, 5.4]]); S.add([-0.4, 3, 2.8], segs3(K, B, SC.trim, 0.03, 1) + R.ink3(K, [[-0.4, 3.48, 0], [-0.4, 3.48, 5.4], [0.2, 3.48, 5.4]], { w: 9, col: "#7a4e30", taper: 0.01 }), 0.2); }
  for (const [i, z] of [[0, 0.6], [1, 2.4], [2, 4.2]]) decalAt(S, K, Ls, [-0.985, 2.6, z], [0, 0, 1], [0, -1, 0], 0.0021, () => door4(67030 + i), 0.5, { lo: 0.5 });
  for (const [i, x] of [[3, -0.3], [4, 0.2]]) decalAt(S, K, Ls, [x, 2.6, 5.985], [1, 0, 0], [0, -1, 0], 0.0021, () => door4(67040 + i), 0.5, { lo: 0.5 });
  decalAt(S, K, Ls, [-0.3, 0, 5.985], [1, 0, 0], [0, -1, 0], 0.0021, () => door4(67050, "#b89468"), 0.4, { lo: 0.55 });
  // the front door (o.door 0..1 of 90 deg), its lock: a rim lock box with a thumb-turn (o.turn) + a chain
  const lockT = o.turn || 0;
  S.add([0, 1, 0.02], doorLeaf(K, Ls, [d1, 0, 0.0], [-1, 0, 0], [0, 0, 1], d1 - d0, 2.04, da, "#6a4a34", 67060, { turn: 0 }) + (() => { const U = vadd(vscale([-1, 0, 0], Math.cos(da)), [0, 0, 1], Math.sin(da)), N = vnorm(vcross([0, 1, 0], U)), P = (u, y) => vadd(vadd(vadd([d1, 0, 0], U, u), [0, y, 0]), N, K.C[2] > 0 ? -0.05 : 0.01);
    const d = R.decal(K, P(0.86, 1.2), vscale(U, -1), [0, -1, 0], 0.001, () => poly(pp(0, 0, 150, 0, 150, 110, 0, 110), "#2e2a34", { seed: 67061, w: 3 }) + fine(pp(10, 12, 140, 12), { w: 1.6, col: "#6a6674", op: 0.8 }) + g(shape(pp(-8, -30, 8, -30, 10, 30, -10, 30), "#d8b45a", { seed: 67062, w: 2.4 }) + `<circle r="13" fill="#c9a64a" stroke="${PAL.ink}" stroke-width="2"/>`, { x: 60, y: 56, r: -70 + lockT * 90 }) + shape(ell(118, 56, 8, 12, 7), "#0e0a10", { line: false }) + poly(pp(-60, 20, 0, 20, 0, 90, -60, 90), "#2e2a34", { seed: 67063, w: 2.4 }) + (lockT > 0.5 ? poly(pp(-30, 44, 20, 44, 20, 66, -30, 66), "#c8ccd4", { seed: 67064, w: 1.6 }) : "")); return d ? d.svg : ""; })());
  // the lamp table by the door (a doily, the lamp, a dish of keys), the coat rail + the row of boots
  S.add([-0.78, 0.4, 0.72], bx(K, Ls, [-0.98, 0.7, 0.45], [-0.55, 0.76, 1.0], "#7a4e30", 67070, { grain: true }) + bx(K, Ls, [-0.96, 0, 0.47], [-0.9, 0.7, 0.53], "#7a4e30", 67071) + bx(K, Ls, [-0.63, 0, 0.47], [-0.57, 0.7, 0.53], "#7a4e30", 67072) + bx(K, Ls, [-0.63, 0, 0.92], [-0.57, 0.7, 0.98], "#7a4e30", 67073) + bx(K, Ls, [-0.96, 0.52, 0.5], [-0.58, 0.68, 0.96], "#8a5a36", 67074) + fq(K, Ls, circ3([-0.76, 0.762, 0.72], [1, 0, 0], [0, 0, 1], 0.17, 14, 0.2), [0, 1, 0], "#f6f2e6", 67075, { w: 1.4, cull: false }));
  cardAt(S, K, Ls, [DOWN.lamp[0], 0.765, DOWN.lamp[2]], 0.00105, () => hallLamp({ on: lampK > 0.3, t }), -0.05, { lit: 1 });
  S.add([0.98, 1.74, 0.75], fq(K, Ls, [Fr.P(H.z1 - 1.25, 1.7, 0.02), Fr.P(H.z1 - 0.2, 1.7, 0.02), Fr.P(H.z1 - 0.2, 1.8, 0.02), Fr.P(H.z1 - 1.25, 1.8, 0.02)], Fr.n, "#7a4e30", 67080, { w: 1.8 }), 0.3);
  for (let i = 0; i < 4; i++) decalAt(S, K, Ls, [0.975, 1.74, 1.14 - i * 0.26], [0, 0, -1], [0, -1, 0], 0.0013, () => coatHung(i), 0.25, { lo: 0.6 });
  for (let i = 0; i < 5; i++) cardAt(S, K, Ls, [0.84, 0, 1.2 - i * 0.2], 0.0011, () => bootPair(i), 0, { lo: 0.6 });
  // family pictures up the stair wall, the garland + red bow over the parlor doorway
  for (let i = 0; i < 4; i++) decalAt(S, K, Ls, [0.985, 1.95 + i * 0.5, 3.2 + i * 0.55], [0, 0, -1], [0, -1, 0], 0.0009, () => (i % 2 ? frameOval(67090 + i) : frameRect(67090 + i, 130, 100, 0)), 0.3, { lo: 0.55 });
  { const G = []; for (let i = 0; i <= 14; i++) { const u = i / 14; G.push([-0.97, 2.2 - Math.abs(Math.sin(u * PI * 2)) * 0.14, lerp(DOWN.way[0] - 0.14, DOWN.way[1] + 0.14, u)]); }
    let gs = R.ink3(K, G, { w: 20, col: "#1f4a3a", taper: 0.03, wob: 3 }) + R.ink3(K, G.map((p) => vadd(p, [0.01, 0.02, 0])), { w: 9, col: "#3f8256", taper: 0.1, wob: 3 });
    for (const i of [0, 7, 14]) { const c = toCam(K, G[i]); if (c[2] > 0.3) { const q = scrK(K, c), r = 0.11 * K.f3 / c[2]; gs += shape(pp(q[0], q[1], q[0] - r, q[1] - r * 0.6, q[0] - r * 0.9, q[1] + r * 0.5, q[0], q[1] + r * 0.15, q[0] + r * 0.9, q[1] + r * 0.5, q[0] + r, q[1] - r * 0.6), "#c8402e", { seed: 67100 + i, w: 2.2 }) + ink(pp(q[0] - r * 0.2, q[1] + r * 0.1, q[0] - r * 0.4, q[1] + r * 1.2), { w: r * 0.24, col: "#c8402e" }) + ink(pp(q[0] + r * 0.2, q[1] + r * 0.1, q[0] + r * 0.36, q[1] + r * 1.1), { w: r * 0.24, col: "#c8402e" }); } }
    S.add([-0.97, 2.15, 2.3], gs, -0.3); }
  // THE PHONE on the left wall (o.ring, o.hook), the receiver on the hook unless someone holds it (o.recv === false)
  decalAt(S, K, Ls, DOWN.phone, [0, 0, 1], [0, -1, 0], PHONE.mpp, () => wallPhone({ t, ring: o.ring || 0, hook: o.hook || 0, recv: o.recv !== false }), -0.05, { lo: fire ? 0.9 : 0.72 });
  stairs3(K, Ls, S, { flame: o.stairFlame ?? fl, noNewel: o.noNewel }, t);
  if (o.truck) cardAt(S, K, Ls, [0.5, 0.2, 2.72], 0.001, () => g(toyTruck(), { r: -4 }), -0.2, { lit: 1 });
  if (fire) { if (o.footFlame !== false) S.add([0.85, 0.3, 2.3], flame3(K, [0.86, 0, 2.35], 0.5, 1.0 * (0.5 + fl), t, 67200, { n: 2 }), -0.2); S.add([0.7, 0.3, 4.3], flame3(K, [0.5, 0, 4.3], 0.6, 2.6 * fl, t, 67210, { n: 3 }), -0.2); }
  const cards = castIn(K, S, Ls, (o.people || []).filter((p) => p.pos[0] >= -1.02), fire ? { lit: 1 } : {});
  // a cord that runs BEHIND its holder (people[i].cordBack): phone base -> down behind the body -> up to the receiver
  (o.people || []).filter((p) => p.pos[0] >= -1.02).forEach((p, i) => { if (!p.cord || !p.cordBack || !cards[i]) return; const a = proj(K, vadd(DOWN.phone, [0.03, -PHONE.cord[1] * PHONE.mpp, PHONE.cord[0] * PHONE.mpp])), b = cardPt(cards[i], p.cord[0], p.cord[1]), dv = vnorm(vsub(p.pos, K.C)); if (a && b) S.add(vadd(p.pos, [dv[0] * 0.12, 0.8, dv[2] * 0.12]), cordS(a, b, 170 * cards[i].k * 2, Math.sin(t * 2.6) * 10 * cards[i].k * 2 * (1 + 2 * (o.hook || 0)), clamp(cards[i].k * 9, 3, 12)), 0); });
  hs += S.out();
  // the receiver's cord: from the phone's base to the hand that holds it (people[i].cord = [card x, card y])
  (o.people || []).filter((p) => p.pos[0] >= -1.02).forEach((p, i) => { if (!p.cord || p.cordBack || !cards[i]) return; const a = proj(K, vadd(DOWN.phone, [0.03, -PHONE.cord[1] * PHONE.mpp, PHONE.cord[0] * PHONE.mpp])), b = cardPt(cards[i], p.cord[0], p.cord[1]); if (a && b) hs += cordS(a, b, Math.abs(b[0] - a[0]) * 0.5 + 60 * cards[i].k * 2, Math.sin(t * 2.6) * 16 * cards[i].k * 2 * (1 + 2 * (o.hook || 0)), clamp(cards[i].k * 9, 3, 12)); });
  // S01b: the receiver dropped, swinging on its cord under the phone; S01b / S09: a hand from the frame edge (attachedArm) on a world point
  if (o.dangle) { const a = proj(K, vadd(DOWN.phone, [0.03, -PHONE.cord[1] * PHONE.mpp, PHONE.cord[0] * PHONE.mpp])), k = pxAt(K, DOWN.phone); if (a) { const sw = (0.22 * Math.sin(t * 2.6) + 0.06 * Math.sin(t * 6.1)) * (o.dangle === true ? 1 : o.dangle), L = 0.3 * k, b = [a[0] + Math.sin(sw) * L, a[1] + Math.cos(sw) * L], sc = k * PHONE.mpp; hs += ink([a, [lerp(a[0], b[0], 0.35) + sc * 26, lerp(a[1], b[1], 0.35)], [lerp(a[0], b[0], 0.7) - sc * 18, lerp(a[1], b[1], 0.7)], b], { w: clamp(sc * 9, 3, 16), col: "#2a2228", taper: 0.01, seed: 67250 }) + receiver({ x: b[0] - Math.sin(sw) * 74 * sc * -1, y: b[1] + Math.cos(sw) * 74 * sc, r: 180 - sw * 57.3, k: sc }); } }
  if (o.cordOff) { const a = proj(K, vadd(DOWN.phone, [0.03, -PHONE.cord[1] * PHONE.mpp, PHONE.cord[0] * PHONE.mpp])), k = pxAt(K, DOWN.phone); if (a) hs += cordS(a, [1180, a[1] - 0.2 * k + 10 * Math.sin(t * 5)], 0.16 * k, Math.sin(t * 2.6) * 8, clamp(k * PHONE.mpp * 9, 3, 16)); }
  if (o.edgeHand) { const E = o.edgeHand, q = proj(K, E.to); if (q) { const r = rootPoint(E.root || "right"), sc = E.scale ?? 1, dx = q[0] - r.x, dy = q[1] - r.y, L = Math.hypot(dx, dy) || 1, bk = (E.back ?? 250) * sc; hs += arm(E.root || "right", { x: q[0] - dx / L * bk + (E.dx || 0), y: q[1] - dy / L * bk + (E.dy || 0) }, { frame: true, scale: sc, pose: E.pose || "grip", sleeve: E.sleeve || SC.robe, skin: SK }); } }
  // order: the room the camera is NOT in first (seen through the doorway), then the camera's room
  const glowClip = (svg) => { if (!inHall) return svg; const q = P3(K, [[-1, 0, DOWN.way[0]], [-1, 0, DOWN.way[1]], [-1, 2.1, DOWN.way[1]], [-1, 2.1, DOWN.way[0]]]); if (!q) return ""; const id = uid("gc"); return `<clipPath id="${id}"><path d="${pth(q)}Z"/></clipPath><g clip-path="url(#${id})">${svg}</g>`; };
  s += inHall ? par.s + glowClip(par.gl) + hs : hs + par.s + par.gl;
  s += grade(K, Ls, mode, o.amt);
  // light halos: the hall lamp; the fire: a hot pool + flicker; smoke ropes under the gallery + across the top; embers
  if (lampK > 0.3) s += halo3(K, vadd(DOWN.lamp, [0, 0.02, 0]), 0.42, "#ffe0a0", 0.9 * lampK, 67300);
  if (fire) { s += halo3(K, DOWN.fire, 1.5, "#ff8a3a", 0.5 * fk, 67310); const sm = o.smoke ?? 0.8, fs = o.fireSide || 0;
    if (fs > 0) { const id = uid("fs"); s += `<defs><radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="1220" cy="1560" r="1500"><stop offset="0" stop-color="#ffb04a" stop-opacity="${n(Math.min(1, 1.0 * fs * fk))}"/><stop offset="0.45" stop-color="#ff6a1a" stop-opacity="${n(0.62 * fs * fk)}"/><stop offset="1" stop-color="#ff5a10" stop-opacity="0"/></radialGradient></defs><rect width="1080" height="1920" fill="url(#${id})" style="mix-blend-mode:screen"/><rect width="1080" height="1920" fill="url(#${id})" opacity="0.5" style="mix-blend-mode:multiply"/>`;
      s += `<g style="filter:blur(5px)">` + flame(1120, 1990, 340, 1150 * fs, t, 67350, { n: 3 }) + flame(900, 2000, 300, 820 * fs, t, 67360, { n: 2 }) + flame(690, 2010, 260, 420 * fs, t, 67370, { n: 2 }) + `</g>`; }
    s += smokeMass(t, 430 * sm + 90, sm, 67320, { glow: "#ff8a3a" }) + embers(t, Math.round(34 * (o.sparks ?? 1)), { seed: 67330, x0: 500, x1: 1200, drift: -260 }); }
  else if (o.smoke) s += smokeBand(t, -40, 420 * o.smoke, 4, o.smoke, 67320, { w: 120 });
  if (!fire) s += motes(K, t, [DOWN.lamp[0] + 0.3, 1.3, 1.0], [0.6, 0.6, 0.6], 16, 67340);
  return leave(s);
}

// ================================================================ BED: Jennie's bedroom (downstairs)
// the wind-up alarm clock (design px, base centre 0,0; 300 tall): twin bells + hammer, a cream face with tick marks (no
// numerals), the hands at half past one, a second hand that ticks once a second, the winding key
export function alarmClock(o = {}) {
  const { seed = 68000, t = 0 } = o, br = "#c9a64a", sec = Math.floor(t) * 6 + Math.min(1, (t % 1) * 8) * 6; let s = "";
  for (const sd of [-1, 1]) s += ink(pp(sd * 60, -30, sd * 84, 0), { w: 9, col: br, seed: seed + sd }) + shape(ell(sd * 62, -246, 44, 30, 10), br, { seed: seed + 3 + sd, w: 2.8 }) + shape(ell(sd * 70, -254, 14, 9, 7), "#fff2c0", { line: false }) + ink(pp(sd * 62, -222, sd * 50, -196), { w: 5, col: "#8a6a2a" });
  s += ink(pp(0, -238, 0, -284), { w: 5, col: "#8a6a2a" }) + shape(ell(0, -286, 9, 9, 7), "#8a6a2a", { seed: seed + 6, w: 1.6 }) + ink(pp(-30, -262, 0, -296, 30, -262), { w: 4, col: br });
  s += shape(ell(0, -120, 112, 112, 20), br, { seed: seed + 7, w: 3.4 }) + shape(ell(0, -120, 94, 94, 20), "#f4ecd4", { seed: seed + 8, w: 2.2 });
  for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI, r0 = i % 3 ? 78 : 70; s += ink(pp(Math.sin(a) * r0, -120 - Math.cos(a) * r0, Math.sin(a) * 86, -120 - Math.cos(a) * 86), { w: i % 3 ? 2.4 : 4.4, col: "#3a2a22" }); }
  const hand = (deg, L, w, col) => ink(pp(-Math.sin(deg * PI / 180) * 10, -120 + Math.cos(deg * PI / 180) * 10, Math.sin(deg * PI / 180) * L, -120 - Math.cos(deg * PI / 180) * L), { w, col, taper: 0.05 });
  s += hand(45, 46, 7, "#2a2228") + hand(180 + (t / 60) * 6, 70, 5, "#2a2228") + hand(sec, 76, 2, "#c8402e") + shape(ell(0, -120, 7, 7, 7), "#2a2228", { line: false });
  return s + ink(ell(-30, -150, 70, 70, 12, 3.4).slice(0, 4), { w: 4, col: "#ffffff", op: 0.5 }) + op_(shape(pp(40, -40, 90, -80, 104, -150, 80, -60), "#3a2a50", { line: false }), 0.3);
}
// the brass-and-iron bed's head / foot board in 3D: two posts with brass balls, a bowed top rail, upright bars
function ironBoard(K, Ls, x0, x1, z, h, seed) {
  const col = "#e8e2d2", S = [], top = []; for (let i = 0; i <= 12; i++) { const u = i / 12; top.push([lerp(x0, x1, u), h - 0.12 + Math.sin(u * PI) * 0.16, z]); }
  for (let i = 1; i < 8; i++) { const u = i / 8; S.push([[lerp(x0, x1, u), 0.42, z], [lerp(x0, x1, u), h - 0.12 + Math.sin(u * PI) * 0.16, z]]); }
  let s = segs3(K, S, PAL.ink, 0.03, 1) + segs3(K, S, col, 0.02, 1) + R.ink3(K, top, { w: 9, col: PAL.ink, taper: 0.01 }) + R.ink3(K, top, { w: 5.6, col, taper: 0.01 }) + R.ink3(K, [[x0, 0.42, z], [x1, 0.42, z]], { w: 8, col: PAL.ink, taper: 0.01 }) + R.ink3(K, [[x0, 0.42, z], [x1, 0.42, z]], { w: 5, col, taper: 0.01 });
  for (const x of [x0, x1]) { s += bx(K, Ls, [x - 0.025, 0, z - 0.025], [x + 0.025, h, z + 0.025], col, seed + x * 10, { w: 2 }); const c = toCam(K, [x, h + 0.04, z]); if (c[2] > 0.3) { const q = scrK(K, c), r = 0.05 * K.f3 / c[2]; s += shape(ell(q[0], q[1], r, r, 10), "#d8b45a", { seed: seed + 5, w: 2.2 }) + `<circle cx="${n(q[0] - r * 0.3)}" cy="${n(q[1] - r * 0.3)}" r="${n(r * 0.26)}" fill="#fff2c0"/>`; } }
  return s;
}
export const BED = { x0: -1.8, x1: 1.8, z0: 0, z1: 3.4, Y: 2.5, bed: [-1.38, 0.02, 1.35, 3.3], door: [0.95, 1.7], win: [1.5, 2.5, 0.8, 2.0], stand: [0.5, 0.66, 3.1], head: [-0.68, 0.62, 2.84] };
// Jennie in bed (card px; 0,0 = the base of her neck on the pillow line): the head on the pillow, the nightgown's yoke
function jennieAbed(o = {}) {
  const d = HD.jennie, e = lifeE(d.seed + 700, { loose: true, ...(o.e || {}) }, o), L = idle(d.seed + 700).breath; let s = "";
  s += shape(pp(-150, 40, -120, -14, -40, -34, 40, -34, 120, -14, 150, 40, 120, 80, -120, 80), SC.gown, { seed: 68100, w: 3.2 }) + dots(-110, -10, 220, 70, 16, { seed: 68101, col: "#b8c0dc", r0: 2.2, op: 0.9 }) + shape(pp(-40, -36, 0, -22, 40, -36, 30, -12, 0, 2, -30, -12), "#fffaf0", { seed: 68102, w: 2 });
  s += tube(pp(0, -20, 0, -70), [40, 36], SK, { seed: 68103, w: 3 }) + g(head("jennie", e), { x: 0, y: -122 - L * 1.5, r: o.tilt ?? -5 });
  return s;
}
export function bed3(K, t = 0, o = {}) {
  enter(); const mode = "night", Rm = BED, smoke = o.smoke || 0, [bx0, bx1, bz0, bz1] = BED.bed, up = clamp(o.up || 0), fk = flick(t * 1.7, 4);
  const Ls = [Lt(mode, [1.0, 1.5, 2.0], { R: 1.5, k: 0.95, hot: "#cfdcff", gr: 520 }), Lt(mode, [-0.6, 1.3, 2.4], { R: 1.2, k: 0.42, hot: "#cfdcff", glow: 0 })];
  if (smoke > 0.05) Ls.push(Lt(mode, [1.32, 0.12, 3.05], { R: 1.3, k: 1.5 * smoke * fk, hot: "#ff9c4c", gr: 360 }));
  const W4 = wallsOf(Rm), Fb = FrW(W4[0]), Ff = FrW(W4[1]), Fl = FrW(W4[2]), Fr = FrW(W4[3]), [wz0, wz1, wy0, wy1] = BED.win, wu0 = Rm.z1 - wz1, wu1 = Rm.z1 - wz0, [d0, d1] = BED.door;
  const paper = { col: "#d4dbe8", cover: "paper", flower: "#8a7aa8", leaf: "#6a8a7a", sp: 0.24, wain: { h: 0.9, col: "#e8e4da", cover: "panel", rail: "#c8c0b0" } };
  let s = `<rect width="1080" height="1920" fill="${SC.night}"/>`;
  // behind the door: the hall, orange when the fire is out there
  s += fq(K, Ls, [[d0, 0, Rm.z1 + 0.3], [d1, 0, Rm.z1 + 0.3], [d1, 2.05, Rm.z1 + 0.3], [d0, 2.05, Rm.z1 + 0.3]], [0, 0, -1], smoke > 0.05 ? mix("#3a2a50", "#ff8a2a", 0.7 * smoke) : "#2a2a54", 68200, { flat: true, line: false });
  const view = (K2) => { const x = Rm.x1 + 0.06; let v = fq(K2, Ls, [[x + 12, -1, -8], [x + 12, -1, 12], [x + 12, 7, 12], [x + 12, 7, -8]], [-1, 0, 0], "#2a3572", 68210, { flat: true, cull: false, line: false }) + fq(K2, Ls, [[x + 1, 0.3, -8], [x + 12, 0.3, -8], [x + 12, 0.3, 12], [x + 1, 0.3, 12]], [0, 1, 0], "#93a6de", 68211, { flat: true, cull: false, line: false });
    for (let i = 0; i < 3; i++) { const c = card(K2, [x + 4 + i, 0.3, 0.8 + i * 1.3], 0.0045, () => bareTree(68220 + i, "#1a2050", true)); if (c) v += c.svg; } return v + flakes(t, 40, { seed: 68230, r0: 2.4, speed: 70 }); };
  s += shell(K, Ls, Rm, [{ ...paper, holes: [[d0 - Rm.x0, d1 - Rm.x0, 0, 2.05]] }, paper, paper, { ...paper, holes: [[wu0, wu1, wy0, wy1]] }], { floor: "boards" });
  s += winView(K, Ls, Fr, wu0, wu1, wy0, wy1, view, { sky: "#232a5c" }) + lace(K, Ls, Fr, wu0, wu1, wy0, wy1, 0.5, t) + casing(K, Ls, Fb, d0 - Rm.x0, d1 - Rm.x0, 0, 2.05, { col: "#e8e4da" });
  // the window's light lying on the floor + the quilt (a pale parallelogram with the cross of the sash)
  { const P = P3(K, [[0.2, 0.006, 1.5], [1.2, 0.006, 1.35], [1.25, 0.006, 2.3], [0.25, 0.006, 2.5]]); if (P) s += `<path d="${pth(P)}Z" fill="#cfdcff" opacity="0.2" style="mix-blend-mode:screen"/>`; }
  s += ragRug(K, Ls, [0.55, 0, 1.9], 0.55, 0.38, ["#3f5a7a", "#e8dcc0", "#8a3a3a", "#c9963a", "#5a7a5a", "#e8dcc0", "#3a3a5a"], 68240);
  const S = bin(K);
  // the door leaf (closed), the glow under it, a hook with her apron + cardigan, a small holy picture over the bed
  S.add([(d0 + d1) / 2, 1, Rm.z1], doorLeaf(K, Ls, [d1, 0, Rm.z1 - 0.004], [-1, 0, 0], [0, 0, -1], d1 - d0, 2.04, 0, "#d8c8a8", 68250) + (smoke > 0.05 ? (() => { const q = P3(K, [[d0 + 0.02, 0.0, Rm.z1 - 0.05], [d1 - 0.02, 0.0, Rm.z1 - 0.05], [d1 - 0.02, 0.035, Rm.z1 - 0.05], [d0 + 0.02, 0.035, Rm.z1 - 0.05]]); return q ? `<path d="${pth(q)}Z" fill="${mix("#ff8a2a", "#fff0a0", 0.4 * fk)}" opacity="${n(clamp(smoke * 1.4))}"/>` : ""; })() : ""), 0.3);
  decalAt(S, K, Ls, [-0.68, 1.95, Rm.z1 - 0.015], [1, 0, 0], [0, -1, 0], 0.0009, () => R.holyPic({}), 0.2, { lo: 0.7 });
  decalAt(S, K, Ls, [0.4, 1.7, Rm.z1 - 0.015], [1, 0, 0], [0, -1, 0], 0.001, () => frameOval(68260), 0.2, { lo: 0.6 });
  decalAt(S, K, Ls, [-1.785, 1.8, 0.9], [0, 0, 1], [0, -1, 0], 0.0013, () => coatHung(3) + g(coatHung(1), { x: 230, sx: 0.8 }), 0.2, { lo: 0.6 });
  // the nightstand: a lace runner, THE CLOCK, a lamp (off), a glass of water, her glasses on a book
  const [nx, ny, nz] = BED.stand;
  S.add([nx, 0.3, nz], bx(K, Ls, [nx - 0.25, 0, nz - 0.22], [nx + 0.25, ny, nz + 0.22], "#8a5a36", 68270, { grain: true }) + fq(K, Ls, [[nx - 0.2, 0.36, nz - 0.222], [nx + 0.2, 0.36, nz - 0.222], [nx + 0.2, 0.58, nz - 0.222], [nx - 0.2, 0.58, nz - 0.222]], [0, 0, -1], "#9a683e", 68271, { w: 1.8 }) + halo3(K, [nx, 0.47, nz - 0.23], 0.022, "#d8b45a", 3, 68272) + fq(K, Ls, [[nx - 0.27, ny + 0.003, nz - 0.16], [nx + 0.27, ny + 0.003, nz - 0.16], [nx + 0.27, ny + 0.003, nz + 0.16], [nx - 0.27, ny + 0.003, nz + 0.16]], [0, 1, 0], "#f6f2e6", 68273, { w: 1.4 }));
  cardAt(S, K, Ls, [nx - 0.06, ny + 0.005, nz - 0.04], 0.00062, () => alarmClock({ t }), -0.3, { lit: 0.98 });
  cardAt(S, K, Ls, [nx + 0.16, ny + 0.005, nz + 0.08], 0.0009, () => hallLamp({ on: 0, seed: 68280 }), -0.25, { lo: 0.7 });
  cardAt(S, K, Ls, [nx - 0.2, ny + 0.005, nz - 0.1], 0.0007, () => poly(pp(-36, 0, 36, 0, 42, -130, -42, -130), "#cfe2ee", { seed: 68290, w: 2.4 }) + poly(pp(-36, 0, 36, 0, 39, -70, -39, -70), "#a8c8e0", { seed: 68291, line: false }) + ink(pp(-28, -120, -24, -20), { w: 3, col: "#ffffff", op: 0.7 }), -0.32, { lo: 0.75 });
  // a chair with tomorrow's clothes over its back, slippers by the bed
  S.add([1.25, 0.5, 0.85], bx(K, Ls, [1.02, 0.44, 0.62], [1.48, 0.49, 1.06], "#8a5a36", 68300) + [[1.04, 0.64], [1.46, 0.64], [1.04, 1.04], [1.46, 1.04]].map(([x, z], i) => bx(K, Ls, [x - 0.02, 0, z - 0.02], [x + 0.02, i > 1 ? 1.02 : 0.44, z + 0.02], "#7a4e30", 68301 + i)).join("") + bx(K, Ls, [1.02, 0.6, 1.02], [1.48, 1.06, 1.07], "#c9963a", 68306) + bx(K, Ls, [1.08, 0.5, 0.98], [1.42, 0.9, 1.02], "#f4ecd8", 68307));
  for (const dx of [0, 0.13]) cardAt(S, K, Ls, [0.2 + dx, 0, 2.2], 0.001, () => shape(pp(-44, 0, -50, -30, -20, -58, 30, -52, 52, -20, 46, 0), "#7a4a5a", { seed: 68310, w: 2.6 }) + shape(ell(8, -44, 22, 12, 8), "#f2e2cc", { seed: 68311, w: 1.8 }), 0, { lo: 0.7 });
  // THE BED: head board, mattress + pillow, Jennie, the patchwork quilt (her body's rise under it), foot board
  const mx = BED.head[0], hb = ironBoard(K, Ls, bx0, bx1, bz1, 1.38, 68320), fb = ironBoard(K, Ls, bx0, bx1, bz0, 0.95, 68330);
  let mid = bx(K, Ls, [bx0, 0.2, bz0], [bx1, 0.34, bz1], "#7a5a48", 68340) + bx(K, Ls, [bx0 + 0.01, 0.34, bz0 + 0.02], [bx1 - 0.01, 0.56, bz1 - 0.02], "#e8e2d4", 68341);
  mid += bx(K, Ls, [bx0 + 0.1, 0.56, bz1 - 0.5], [bx1 - 0.1, 0.68, bz1 - 0.06], "#f8f4ea", 68342) + segs3(K, [[[bx0 + 0.12, 0.682, bz1 - 0.47], [bx1 - 0.12, 0.682, bz1 - 0.47]], [[bx0 + 0.12, 0.682, bz1 - 0.09], [bx1 - 0.12, 0.682, bz1 - 0.09]]], "#c8c0d0", 0.012, 0.9);
  // Jennie: asleep on the pillow (up 0), or rising / sitting (up > 0): the seated figure comes up out of the quilt (head lift, shoulders,
  // torso), an elbow braces, then the hand comes up; the quilt's top edge slides down to her lap as she rises (S13; S10 runs it backwards)
  const ue = ease(up), GJ = figGeo("jennie", 760), sink = clamp(0.7 + (GJ.waist + 6 - GJ.shY) * MPP - (BED.head[1] + 0.02), 0.2, 0.7) * (1 - ue), jz = lerp(BED.head[2], bz1 - 0.95, ue);
  const jc = up < 0.02 ? card(K, vadd(BED.head, [0, 0.02, 0.0]), MPP, (S_, kk) => { AK = clamp(1 / kk, 0.3, 5); const r = jennieAbed({ e: o.e, tilt: o.tilt }); AK = 1; return r; })
    : card(K, [mx, 0.7 - sink, jz], MPP, (S_, kk) => { AK = clamp(1 / kk, 0.3, 5); const G = figGeo("jennie", 760), id = uid("jb"), hu = ease(ramp(up, 0.6, 1)), r = `<clipPath id="${id}"><rect x="-600" y="-1200" width="1200" height="${n(1200 + Math.max(-18 - sink / MPP, G.shY - G.waist + 72))}"/></clipPath><g clip-path="url(#${id})"><g transform="translate(0 ${n(-G.waist - 6)})">${cast("jennie", { wear: "robe", robe: null, col: SC.gown, pat: { kind: "dots", gap: 30, b: "#b8c0dc" }, sleeve: SC.gown, collar: "peter", tilt: lerp(-12, 0, ue), e: { loose: true, ...(o.e || {}) }, arms: [{ to: [-150, G.waist - 30], bend: 0.2, pose: "palm" }, { to: [lerp(150, 120, hu), lerp(G.waist - 30, G.waist - 190, hu)], elbow: [190, lerp(G.waist - 110, G.waist - 80, hu)], pose: hu > 0.5 ? "open" : "palm" }], fire: 0.5 * smoke })}</g></g>`; AK = 1; return r; });
  if (jc) mid += dimG(jc.svg, o.lit ?? 0.96);
  const qz1 = bz1 - lerp(0.6, 1.05, ue);
  mid += bx(K, Ls, [bx0 - 0.06, 0.4, bz0 + 0.04], [bx1 + 0.06, 0.6, qz1], "#b8505a", 68350) + patchTop(K, Ls, bx0 - 0.06, bx1 + 0.06, bz0 + 0.04, qz1, 0.602, ["#c85a5a", "#e8c070", "#7a9ac8", "#f0e0c8", "#6a8a5a", "#c88aa0", "#3f5a7a"], 68351);
  mid += bx(K, Ls, [mx - 0.28, 0.6, bz0 + 0.3], [mx + 0.28, 0.72, qz1 - 0.02], "#c85a5a", 68360) + patchTop(K, Ls, mx - 0.28, mx + 0.28, bz0 + 0.3, qz1 - 0.02, 0.722, ["#e8c070", "#7a9ac8", "#c85a5a", "#f0e0c8", "#6a8a5a"], 68361);
  // the sheet turned back over the quilt's top edge
  mid += bx(K, Ls, [bx0 - 0.07, 0.56, qz1 - 0.02], [bx1 + 0.07, 0.625, qz1 + 0.16], "#f8f4ea", 68370);
  S.add([(bx0 + bx1) / 2, 0.5, (bz0 + bz1) / 2], K.C[2] < bz1 ? hb + mid + fb : fb + mid + hb);
  s += S.out();
  s += grade(K, Ls, mode, o.amt ?? 0.66, [[BED.head, 0.3]]);
  s += motes(K, t, [0.8, 1.2, 2.0], [0.6, 0.6, 0.5], 14, 68380, "#dfe8ff");
  // smoke: ropes crawling out from under the door, rising, curling into the room
  if (smoke > 0.05) { const base = [[d0 + 0.1, 0.03, Rm.z1 - 0.06], [(d0 + d1) / 2, 0.03, Rm.z1 - 0.06], [d1 - 0.1, 0.03, Rm.z1 - 0.06], [d0 + 0.3, 0.03, Rm.z1 - 0.06], [d1 - 0.3, 0.03, Rm.z1 - 0.06]];
    base.forEach((b, i) => { const len = clamp(smoke * 0.95 - i * 0.1), pts = []; if (len < 0.08) return; for (let j = 0; j <= 7; j++) { const a = j / 7 * len, p = [b[0] - a * (0.5 + 0.5 * i) * 0.9 + Math.sin(a * 11 + t * 0.8 + i * 2) * 0.22 * a, b[1] + a * a * 1.9 + 0.04 * Math.sin(t + j), b[2] - a * (0.9 + 0.2 * i)], c = toCam(K, p); if (c[2] > 0.3) pts.push([...scrK(K, c), K.f3 / c[2]]); }
      if (pts.length > 2) s += rope(pts.map((p) => [p[0], p[1]]), pts.map((p, j) => p[2] * (0.03 + 0.11 * j / 7) * (0.6 + 0.6 * smoke)), t, 68400 + i * 7, { op: clamp(smoke * 1.3), glow: "#ff8a3a" }); });
    s += halo3(K, [(d0 + d1) / 2, 0.05, Rm.z1 - 0.1], 0.5, "#ff8a3a", smoke * fk, 68420) + smokeMass(t, 220 + 420 * clamp(smoke - 0.4), clamp(smoke * 1.4 - 0.4), 68430, { glow: "#ff8a3a", cols: ["#8a7a84", "#5a4e5c", "#352e3c"] }); }
  return leave(s);
}

// ================================================================ HOUSE: the farmhouse outside (calm night / fire / ash at dawn / October)
// yard props (design px, base centre 0,0)
export function rainBarrel(o = {}) { const { seed = 69000, snow = 1 } = o; let s = shape(pp(-120, 0, -140, -150, -124, -300, 124, -300, 140, -150, 120, 0), "#7a5234", { seed, w: 3.6 }); for (let i = -3; i <= 3; i++) s += fine(pp(i * 34, -296, i * 39, -150, i * 34, -4), { w: 2, op: 0.55, seed: seed + i }); for (const y of [-40, -150, -260]) s += ink(pp(-128 - (y === -150 ? 12 : 0), y, 0, y + 12, 128 + (y === -150 ? 12 : 0), y), { w: 9, col: "#3a3640", taper: 0.02, seed: seed + y }); s += shape(ell(0, -300, 124, 30, 16), snow ? "#dfe8f8" : "#3a4a6a", { seed: seed + 9, w: 3 }); if (snow) s += shape(pp(-124, -300, -90, -330, -30, -318, 40, -336, 124, -300, 60, -290, -60, -290), SC.snow, { seed: seed + 10, w: 2.4 }); return s; }
export function coalTruck(o = {}) {   // a 1940s stake-bed coal truck, side view facing left, 1100 long
  const { seed = 69100, col = "#3a5a48", snow = 1 } = o; let s = "";
  s += poly(pp(-60, -150, 520, -150, 520, -360, -60, -360), "#5a4030", { seed, w: 3.4 }); for (let x = -20; x < 520; x += 76) s += ink(pp(x, -360, x, -150), { w: 7, col: "#3a2a20", taper: 0.02, seed: seed + x }); s += fine(pp(-56, -220, 516, -220), { w: 2, op: 0.5 }) + fine(pp(-56, -290, 516, -290), { w: 2, op: 0.5 });
  s += shape(pp(-50, -360, 40, -420, 180, -400, 300, -430, 420, -396, 510, -360), "#1c1a22", { seed: seed + 1, w: 3 }) + (snow ? shape(pp(-30, -374, 40, -424, 180, -404, 300, -434, 420, -400, 490, -372, 300, -412, 180, -384, 40, -402), SC.snow, { seed: seed + 2, w: 2 }) : "");
  s += shape(pp(-70, -150, -76, -420, -110, -470, -330, -470, -366, -330, -380, -150), col, { seed: seed + 3, w: 3.6 }) + shape(pp(-300, -444, -130, -444, -116, -330, -340, -330), "#8fb0cc", { seed: seed + 4, w: 2.6 }) + ink(pp(-220, -444, -224, -330), { w: 4, col }) + fine(pp(-330, -300, -80, -300), { w: 2, op: 0.5 }) + shape(ell(-110, -270, 12, 6, 6), "#c8ccd4", { line: false });
  s += shape(pp(-380, -150, -374, -320, -560, -300, -590, -250, -596, -150), mix(col, "#ffffff", 0.06), { seed: seed + 5, w: 3.4 }); for (let i = 0; i < 6; i++) s += fine(pp(-420 - i * 26, -300, -424 - i * 26, -180), { w: 2, col: "#18141c", op: 0.6 });
  s += shape(ell(-596, -230, 26, 30, 10), "#e8e2c8", { seed: seed + 6, w: 2.6 }) + poly(pp(-610, -160, 540, -160, 540, -130, -610, -130), "#2a2228", { seed: seed + 7, w: 2.6 }) + shape(pp(-560, -150, -520, -214, -400, -214, -370, -150), "#2a2228", { seed: seed + 8, w: 2.6 });
  for (const x of [-466, 300, 410]) s += shape(ell(x, -76, 78, 78, 16), "#1c1a22", { seed: seed + 9 + x, w: 3.4 }) + shape(ell(x, -76, 36, 36, 12), col, { seed: seed + 10 + x, w: 2.4 }) + shape(ell(x, -76, 10, 10, 7), "#c8ccd4", { line: false });
  if (snow) s += shape(pp(-330, -470, -110, -470, -100, -486, -220, -500, -340, -486), SC.snow, { seed: seed + 20, w: 2 }) + shape(pp(-596, -250, -560, -300, -380, -320, -380, -334, -570, -318), SC.snow, { seed: seed + 21, w: 2 });
  return s;
}
// the dark sedan (side view facing right, 1150 long): o.faces 0..1 = small pale faces in the rear window
export function sedan(o = {}) {
  const { seed = 69200, faces = 1, t = 0 } = o, c = "#1c1a26", cl = "#34304a"; let s = "";
  s += shape(pp(-560, -150, -570, -250, -520, -300, -330, -330, -230, -470, 150, -480, 280, -340, 520, -300, 570, -230, 566, -150), c, { seed, w: 3.8 }) + op_(shape(pp(-520, -296, -330, -326, -230, -462, 150, -472, 270, -340, 100, -350, -200, -350, -340, -300), cl, { line: false }), 0.9);
  const rw = pp(-300, -340, -216, -448, -60, -452, -60, -340), fw = pp(-30, -340, -30, -452, 136, -452, 236, -340);
  s += shape(rw, "#3a4470", { seed: seed + 1, w: 2.6 }) + shape(fw, "#3a4470", { seed: seed + 2, w: 2.6 });
  if (faces > 0.02) { const id = uid("sw"); s += `<clipPath id="${id}"><path d="${pth(rw)}Z"/></clipPath><g clip-path="url(#${id})" opacity="${n(clamp(faces))}">`;
    for (const [i, x, y, r] of [[0, -230, -388, 27], [1, -172, -396, 25], [2, -116, -390, 24], [3, -86, -420, 20]]) { const bl = ((t + i * 0.9) % 3.2) < 0.12; s += shape(ell(x, y, r * 0.86, r, 10), "#e8dcd0", { seed: seed + 10 + i, w: 2 }) + shape(pp(x - r, y - r * 0.3, x - r * 0.8, y - r * 1.1, x, y - r * 1.3, x + r * 0.8, y - r * 1.1, x + r, y - r * 0.3, x + r * 0.5, y - r * 0.7, x - r * 0.5, y - r * 0.7), "#2a2228", { line: false }) + (bl ? "" : `<circle cx="${n(x - r * 0.3)}" cy="${n(y)}" r="${n(r * 0.11)}" fill="#18141c"/><circle cx="${n(x + r * 0.3)}" cy="${n(y)}" r="${n(r * 0.11)}" fill="#18141c"/>`) + fine(pp(x - r * 0.2, y + r * 0.45, x + r * 0.2, y + r * 0.45), { w: 1.6, op: 0.7 }); }
    for (const [i, x, y, r] of [[0, -230, -388, 27], [1, -172, -396, 25], [2, -116, -390, 24]]) s += shape(pp(x - r * 1.3, y + r * 2.6, x - r * 1.2, y + r * 1.3, x - r * 0.4, y + r * 0.95, x + r * 0.4, y + r * 0.95, x + r * 1.2, y + r * 1.3, x + r * 1.3, y + r * 2.6), ["#3a3448", "#4a3a40", "#2e3450"][i], { seed: seed + 20 + i, w: 1.8 });
    const rx = ((t * 150) % 420) - 330; s += `<path d="${pth(rw)}Z" fill="#ff8a3a" opacity="0.2"/><path d="M${n(rx)},-330l-60,-140h34l60,140z M${n(rx + 90)},-330l-60,-140h14l60,140z M${n(rx + 240)},-330l-60,-140h26l60,140z" fill="#ffe2b0" opacity="0.3"/></g>`; }
  s += ink(pp(-290, -350, -210, -440), { w: 3, col: "#8a94c8", op: 0.6 }) + ink(pp(-45, -340, -45, -160), { w: 3, col: "#0e0c14" }) + shape(ell(40, -300, 16, 7, 6), "#c8ccd4", { line: false }) + shape(ell(-110, -300, 16, 7, 6), "#c8ccd4", { line: false });
  s += shape(pp(-560, -180, -620, -190, -624, -150, -560, -140), "#c8ccd4", { seed: seed + 3, w: 2.4 }) + shape(pp(560, -180, 620, -190, 624, -150, 560, -140), "#c8ccd4", { seed: seed + 4, w: 2.4 }) + shape(ell(556, -252, 22, 26, 9), "#ffe9a0", { seed: seed + 5, w: 2.4 }) + shape(ell(-560, -262, 12, 18, 8), "#c8302a", { seed: seed + 6, w: 2 });
  for (const x of [-360, 380]) s += shape(pp(x - 130, -150, x - 110, -250, x, -290, x + 110, -250, x + 130, -150), "#0e0c14", { seed: seed + 7 + x, w: 3 }) + g(shape(ell(0, 0, 84, 84, 16), "#16141c", { seed: seed + 8, w: 3.4 }) + shape(ell(0, 0, 44, 44, 12), "#c8ccd4", { seed: seed + 9, w: 2.4 }) + [0, 1, 2].map((i) => ink(pp(-40, 0, 40, 0), { w: 3, col: "#6a6e78" }).replace("<path", `<path transform="rotate(${i * 60})"`)).join(""), { x, y: -84, r: (t * 400) % 360 });
  return s + shape(pp(-560, -306, -330, -336, -300, -350, -540, -322), SC.snow, { seed: seed + 30, w: 1.8 }) + shape(pp(-226, -474, 150, -484, 160, -494, -220, -488), SC.snow, { seed: seed + 31, w: 1.8 });
}
// a 1940s pumper (side view, facing right, ~640 long): open cab, a driver + two firemen riding (leather helmets, dark coats), the wooden
// ladder on its side rack, hose reel, bell, lamp; roll = wheel turn (deg), bob = the crew's sway
const fireman = (x, y, k, seed, sway = 0) => g(shape(pp(-26, 0, -30, -70, -18, -96, 18, -96, 30, -70, 26, 0), "#2a2a34", { seed, w: 2.6 }) + ink(pp(-26, -40, 26, -40), { w: 5, col: "#e8c84a" }) + shape(ell(0, -116, 20, 22, 9), SK, { seed: seed + 1, w: 2.2 }) + shape(pp(-30, -122, -22, -146, 0, -154, 22, -146, 30, -122, 44, -116, -34, -116), "#8a2a22", { seed: seed + 2, w: 2.2 }) + `<circle cx="7" cy="-114" r="2.6" fill="${PAL.ink}"/>`, { x, y, sx: k, r: sway });
const fireTruck = (seed = 69300, roll = 0, bob = 0) => { let s = shape(pp(-320, -44, -320, -150, -250, -196, -40, -196, -40, -150, 150, -150, 170, -210, 280, -206, 318, -150, 322, -44), "#b8302a", { seed, w: 3.4 });
  s += op_(shape(pp(-320, -90, 322, -90, 322, -44, -320, -44), "#7a1c1a", { line: false }), 0.55) + poly(pp(250, -196, 316, -150, 316, -70, 250, -70), "#c8ccd4", { seed: seed + 1, w: 2.4 }); for (let i = 0; i < 5; i++) s += ink(pp(260 + i * 12, -180 + i * 7, 260 + i * 12, -76), { w: 3, col: "#5a5e6a" });
  s += fireman(100, -150, 1, seed + 40, bob * 3) + fireman(-150, -196, 1, seed + 50, -bob * 4) + fireman(-286, -80, 1.05, seed + 60, bob * 5);
  s += poly(pp(40, -150, 150, -150, 168, -206, 60, -206), "#b8302a", { seed: seed + 3, w: 2.6 }) + ink(pp(150, -150, 176, -236), { w: 6, col: "#c8ccd4" }) + shape(ell(196, -236, 12, 12, 8), "#ffe9a0", { seed: seed + 4, w: 2 });
  s += ink(pp(-300, -212, 120, -212), { w: 8, col: "#c9963a", taper: 0.01 }) + ink(pp(-300, -236, 120, -236), { w: 8, col: "#c9963a", taper: 0.01 }); for (let i = 0; i < 12; i++) s += ink(pp(-290 + i * 36, -212, -290 + i * 36, -236), { w: 4, col: "#8a5a34" });
  s += shape(ell(-70, -120, 50, 50, 14), "#3a3640", { seed: seed + 5, w: 3 }) + shape(ell(-70, -120, 34, 34, 12), "#d8ccb0", { seed: seed + 6, w: 2 }) + shape(ell(-70, -120, 12, 12, 8), "#3a3640", { line: false }) + shape(ell(30, -226, 16, 18, 8), "#d8b45a", { seed: seed + 7, w: 2.2 }) + shape(ell(232, -226, 13, 13, 8), "#ff5a3a", { seed: seed + 8, w: 2 });
  for (const x of [-210, 220]) s += g(shape(ell(0, 0, 56, 56, 14), "#1c1a22", { seed: seed + 9, w: 3.4 }) + shape(ell(0, 0, 30, 30, 10), "#b8302a", { seed: seed + 10, w: 2 }) + [0, 1, 2].map((i) => ink(pp(-28, 0, 28, 0), { w: 3, col: "#e8c84a" }).replace("<path", `<path transform="rotate(${i * 60})"`)).join(""), { x, y: -44, r: roll });
  return s + shape(pp(-320, -150, -250, -196, -40, -196, -60, -188, -240, -186, -300, -150), SC.snow, { seed: seed + 20, w: 1.6 }); };
// an autumn / winter tree card: the bare tree + (leaves 0..1) blobs of orange crown
const yardTree = (seed, o = {}) => { const { leaves = 0, col = "#2a2a4a", snow = false } = o; let s = bareTree(seed, col, snow); if (leaves > 0) for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI, r = 150 + 130 * h2(seed, i), x = Math.cos(a) * r * 1.2 + (h2(seed, i, 2) - 0.5) * 80, y = -560 + Math.sin(a) * r * 0.8; s += shape(ell(x, y, 120 + 50 * h2(seed, i, 3), 96 + 40 * h2(seed, i, 4), 10), ["#d8682a", "#f2a03a", "#b8482a", "#e8b83a"][i % 4], { seed: seed + i, w: 2.6, jit: 10 }) + dots(x - 80, y - 60, 160, 120, 7, { seed: seed + 50 + i, col: "#8a3018", r0: 5, op: 0.5 }); } return s; };
export const HOUSE = { x0: -5, x1: 5, z1: 7, eave: 5.4, ridge: 7.4, rz: 3.5, upWin: [-3.5, -1.2, 1.2, 3.5], loWin: [-3.4, -1.8, 1.8, 3.4], stripe: [1.62, 2.06], pole: [-7.6, 0, -3.2], barrel: [5.7, 0, -0.55], trucks: [[10.4, 0, -4.4], [13.4, 0, -1.8]], roadZ: [-12.5, -9.5] };
const slopeP = (x, s, h = 0) => [x, lerp(HOUSE.ridge, 5.3, s) + 0.878 * h, lerp(HOUSE.rz, -0.4, s) - 0.479 * h];
// the dark round thing on the roof (S11a): b 0..1 -> { s (0 ridge .. 1 gutter), h (m off the roof), x }
export function ballAt(b) { b = clamp(b); const hop = (u, H) => (u <= 0 || u >= 1 ? 0 : 4 * u * (1 - u) * H); return { s: 0.22 + 0.8 * (b < 0.5 ? b * 0.9 : 0.45 + (b - 0.5) * 1.1), h: b <= 0 ? 0 : hop(b / 0.22, 0.55) + hop((b - 0.22) / 0.16, 0.24) + hop((b - 0.38) / 0.1, 0.09) - Math.max(0, b - 0.94) * 30 * (b - 0.94), x: 1.6 - b * 1.1 }; }
// a window on a wall: origin O (bottom-left), U along the wall, w x h, wall normal nr. glass colour, 2-over-2 sash,
// casing + sill; o.shut (shutters), o.curt (curtains), o.glow (inner bright quad), o.snow (snow on the sill)
function winQ(K, Ls, O, U, w, h, nr, glass, seed, o = {}) {
  const P = (u, y, d = 0.01) => vadd(vadd(vadd(O, U, u), [0, y, 0]), nr, d), q4 = (a, b, c, d, dd) => [P(a, c, dd), P(b, c, dd), P(b, d, dd), P(a, d, dd)], tr = o.trim || "#f4f0e4"; let s = "";
  if (o.shut) for (const sd of [0, 1]) { const a = sd ? w + 0.05 : -0.05 - w * 0.42; s += fq(K, Ls, q4(a, a + w * 0.42, -0.02, h + 0.02, 0.015), nr, o.shut, seed + 20 + sd, { w: 1.8 }) + segs3(K, Array.from({ length: 7 }, (_, i) => [P(a + 0.04, lerp(0.06, h - 0.06, i / 6), 0.02), P(a + w * 0.42 - 0.04, lerp(0.06, h - 0.06, i / 6), 0.02)]), mix(o.shut, "#000000", 0.4), 0.012, 0.8); }
  s += fq(K, Ls, q4(0, w, 0, h, 0.012), nr, glass, seed, { flat: true, w: 1.6 });
  if (o.glow) s += fq(K, Ls, q4(w * 0.12, w * 0.88, h * 0.06, h * 0.8, 0.014), nr, o.glow, seed + 1, { flat: true, line: false });
  if (o.curt) { s += fq(K, Ls, [P(0, h, 0.016), P(w * 0.46, h, 0.016), P(w * 0.16, h * 0.35, 0.016), P(0, h * 0.2, 0.016)], nr, o.curt, seed + 2, { flat: true, w: 1.2 }) + fq(K, Ls, [P(w, h, 0.016), P(w * 0.54, h, 0.016), P(w * 0.84, h * 0.35, 0.016), P(w, h * 0.2, 0.016)], nr, o.curt, seed + 3, { flat: true, w: 1.2 }); }
  s += segs3(K, [[P(w / 2, 0, 0.02), P(w / 2, h, 0.02)], [P(0, h / 2, 0.02), P(w, h / 2, 0.02)]], tr, 0.045, 1);
  s += fq(K, Ls, q4(-0.09, 0, -0.02, h + 0.09, 0.03), nr, tr, seed + 4, { w: 1.6 }) + fq(K, Ls, q4(w, w + 0.09, -0.02, h + 0.09, 0.03), nr, tr, seed + 5, { w: 1.6 }) + fq(K, Ls, q4(-0.12, w + 0.12, h, h + 0.11, 0.035), nr, tr, seed + 6, { w: 1.6 }) + fq(K, Ls, q4(-0.14, w + 0.14, -0.09, 0, 0.06), nr, tr, seed + 7, { w: 1.8 });
  if (o.snow) s += fq(K, Ls, q4(-0.12, w + 0.12, -0.02, 0.05, 0.08), nr, SC.snow, seed + 8, { flat: true, w: 1.4 });
  return s;
}
export function house3(K, t = 0, o = {}) {
  enter(); const st = o.state || "calm", fire = st === "fire", ash = st === "ash", oct = st === "oct", snow = !oct, mode = fire ? "fireOut" : ash ? "dawn" : oct ? "oct" : "out", burn = fire ? (o.burn ?? 1) : 0, fk = flick(t * 1.5, 2) * (0.92 + 0.08 * Math.sin(t * 11));
  const H = HOUSE, Ls = fire ? [Lt(mode, [0, 3.2, -2.6], { R: 7, k: 1.7 * fk * (0.5 + 0.5 * burn), gr: 900, hot: "#ffb060" }), Lt(mode, [-12, 14, -14], { R: 30, k: 0.5, hot: "#cfdcff", glow: 0 })]
    : oct ? [Lt(mode, [-18, 26, -22], { R: 60, k: 2.0, glow: 0 })] : ash ? [Lt(mode, [14, 20, -20], { R: 60, k: 1.5, glow: 0 })] : [Lt(mode, [-12, 16, -14], { R: 34, k: 1.15, glow: 0 }), Lt(mode, [0, 1.6, -1.2], { R: 2.6, k: 0.8, hot: "#ffd890", glow: 0 })];
  const sky = fire ? ["#1c2256", "#2a2f6a", "#4a3a78", "#8a4a6a"] : ash ? ["#7d8fb8", "#9aa8c8", "#c8c8d6", "#f0d8c8"] : oct ? ["#7fb4e0", "#9cc6e8", "#c4dcee", "#e8ecdc"] : ["#1a2052", "#232a62", "#2c3674", "#3a4686"];
  let s = sky.map((c, i) => `<rect y="${i * 480}" width="1080" height="481" fill="${c}"/>`).join("");
  // sky furniture: stars (night), the horizon line, hills
  const hz = proj(K, [K.C[0] + K.f[0] * 500, 0, K.C[2] + K.f[2] * 500]), hy = hz ? hz[1] : 900;
  s += sky.map((c, i) => `<rect y="${n(hy - 1100 + i * 280)}" width="1080" height="281" fill="${c}"/>`).join("") + `<rect y="${n(hy - 1900)}" width="1080" height="${n(801)}" fill="${sky[0]}"/>`;
  if (!oct && !ash) { let d = ""; for (let i = 0; i < 70; i++) { const x = h2(69400, i) * 1080, y = hy - 60 - h2(69400, i, 2) * 1300, r = 1.2 + 2 * h2(69400, i, 3) * (0.7 + 0.3 * Math.sin(t * 2 + i)); d += cp(x, y, r); } s += `<path d="${d}" fill="#e8eeff" opacity="${fire ? 0.5 : 0.85}"/>`; }
  if (oct) for (let i = 0; i < 4; i++) { const x = ((h2(69410, i) * 1400 + t * 6) % 1400) - 160, y = hy - 420 - i * 190; s += shape(pp(x, y, x + 60, y - 40, x + 150, y - 54, x + 230, y - 30, x + 300, y, x + 150, y + 14), "#f6f8fc", { seed: 69410 + i, w: 2, col: "#b8c8de" }); }
  const hill = (zf, hgt, col, seed) => { const P = []; for (let i = 0; i <= 12; i++) { const x = -90 + i * 15; P.push([x, hgt * (0.45 + 0.55 * h2(seed, i)) * (1 + 0.3 * Math.sin(i * 0.9 + seed)), zf]); } P.push([90, -1, zf], [-90, -1, zf]); const q = P3(K, P); return q ? shape(q, col, { seed, w: 2.2, col: mix(col, "#000000", 0.3) }) : ""; };
  s += hill(90, 16, fire ? "#3a3a78" : ash ? "#8a98bc" : oct ? "#8a9a6a" : "#2e3876", 69420) + hill(60, 9, fire ? "#4a4484" : ash ? "#a4b0cc" : oct ? "#a8843a" : "#3a468a", 69421);
  // the ground: snow (pools of fire light) / October grass; the road with ruts; the path to the porch
  const gcol = snow ? (ash ? "#e4e8f4" : SC.snow) : "#8a9a52";
  s += R.litPlane(K, Ls, [[-60, 0, -40], [60, 0, -40], [60, 0, 58], [-60, 0, 58]], [0, 1, 0], gcol, 69430, { line: false });
  for (let i = 0; i < 26; i++) { const x = -22 + h2(69440, i) * 44, z = -16 + h2(69440, i, 2) * 30, P = P3(K, circ3([x, 0.01, z], [1, 0, 0], [0, 0, 1], 1.2 + 2 * h2(69440, i, 3), 12, 0.5 + 0.6 * h2(69440, i, 4))); if (P && !(x > -5.5 && x < 5.5 && z > -2 && z < 7.5)) s += `<path d="${pth(P)}Z" fill="${snow ? (i % 2 ? "#ffffff" : SC.snowS) : i % 2 ? "#a0aa5a" : "#74864a"}" opacity="${snow ? (i % 2 ? 0.55 : 0.3) : 0.5}"/>`; }
  s += fq(K, Ls, [[-60, 0.012, H.roadZ[0]], [60, 0.012, H.roadZ[0]], [60, 0.012, H.roadZ[1]], [-60, 0.012, H.roadZ[1]]], [0, 1, 0], snow ? "#b9c2de" : "#9a7a54", 69450, { w: 1.8, cull: false }) + segs3(K, [-11.6, -10.4].flatMap((z) => Array.from({ length: 30 }, (_, i) => [[-60 + i * 4, 0.02, z + 0.1 * Math.sin(i)], [-57 + i * 4, 0.02, z + 0.1 * Math.sin(i + 1)]])), snow ? "#8a94b8" : "#6a5038", 0.16, 0.6);
  s += fq(K, Ls, [[-0.6, 0.014, -2.6], [0.6, 0.014, -2.6], [0.9, 0.014, H.roadZ[1]], [-0.9, 0.014, H.roadZ[1]]], [0, 1, 0], snow ? "#cdd6ee" : "#a88a5c", 69451, { w: 1.4, cull: false });
  if (o.prints) s += segs3(K, o.prints.map(([x, z]) => [[x, 0.02, z], [x + 0.06, 0.02, z - 0.2]]), "#8a98c8", 0.12, 0.8);
  const S = bin(K), HS = bin(K);
  // trees behind + beside, the fence along the road
  for (let i = 0; i < 9; i++) { const p = [[-13, 0, 9], [-8, 0, 12], [-2, 0, 14], [5, 0, 13], [10, 0, 10], [15, 0, 5], [-15, 0, 2], [-11, 0, -6], [17, 0, -5]][i]; cardAt(S, K, null, p, 0.008 + 0.002 * h2(69460, i), () => yardTree(69460 + i * 13, { leaves: oct ? 1 : 0, col: fire ? "#241c4a" : ash ? "#4a4a64" : oct ? "#5a3a26" : "#1c2250", snow: snow && !fire }), 0, { lit: 1 }); }
  { const F = [], Pp = []; for (let x = -40; x <= 40; x += 2.2) { Pp.push([[x, 0, -9.1], [x, 1.0, -9.1]]); if (x < 40 - 2 && !(x > -2 && x < 1)) F.push([[x, 0.8, -9.1], [x + 2.2, 0.76, -9.1]], [[x, 0.45, -9.1], [x + 2.2, 0.42, -9.1]]); } S.add([0, 0.5, -9.1], segs3(K, Pp, "#5a4636", 0.1, 1) + segs3(K, F, "#6a5240", 0.07, 1) + (snow ? segs3(K, F.filter((_, i) => i % 2 === 0).map(([a, b]) => [vadd(a, [0, 0.05, 0]), vadd(b, [0, 0.05, 0])]), SC.snow, 0.04, 1) : "")); }
  // the telephone pole + its wire to the house (o.wire === "cut": the house end hangs loose from the pole)
  { const [px, , pz] = H.pole, top = [px, 7.2, pz]; S.add([px, 3.5, pz], bx(K, Ls, [px - 0.11, 0, pz - 0.11], [px + 0.11, 7.5, pz + 0.11], "#5a4636", 69470, { grain: true }) + bx(K, Ls, [px - 0.9, 6.9, pz - 0.06], [px + 0.9, 7.05, pz + 0.06], "#5a4636", 69471) + [-0.7, -0.25, 0.25, 0.7].map((dx) => bx(K, Ls, [px + dx - 0.05, 7.05, pz - 0.05], [px + dx + 0.05, 7.22, pz + 0.05], "#6aa8a0", 69472 + dx * 10, { w: 1.4 })).join("") + (snow ? bx(K, Ls, [px - 0.9, 7.05, pz - 0.07], [px + 0.9, 7.1, pz + 0.07], SC.snow, 69476, { w: 1.2 }) : ""));
    const wire = (A, B, sag, col = "#18141c") => { const P = []; for (let i = 0; i <= 12; i++) { const u = i / 12; P.push([lerp(A[0], B[0], u), lerp(A[1], B[1], u) - sag * 4 * u * (1 - u), lerp(A[2], B[2], u)]); } return R.ink3(K, P, { w: 2.6, col, taper: 0.02, wob: 0.4 }); };
    let ws = wire(vadd(top, [-0.7, 0.05, 0]), [-40, 7.4, pz - 2], 1.2) + wire(vadd(top, [-0.25, 0.05, 0]), [-40, 7.4, pz - 1.6], 1.3);
    if (!ash) ws += o.wire === "cut" ? wire(vadd(top, [0.7, 0.05, 0]), [px + 0.9 + 0.2 * Math.sin(t * 1.4), 3.4, pz + 0.3], -0.2) : wire(vadd(top, [0.7, 0.05, 0]), [H.x0 + 0.05, 5.0, 0.2], 0.7);
    S.add([px + 2, 6, pz + 1], ws, -1); }
  if (!ash) {
    // ---- THE HOUSE: side wall, facade, roof, chimney, porch
    const clap = fire ? mix(SC.clap, "#8a8494", 0.3) : oct ? "#ecebe4" : SC.clap, trim = "#f4f0e4", shut = "#3a5a48"; let hs = "";
    const wallClap = (P, nr, seed, x0, x1, y1, ax) => { let w = fq(K, Ls, P, nr, clap, seed, { w: 2.4 }); if (!w) return ""; const T = []; for (let y = 0.5; y < y1; y += 0.19) T.push(ax === "x" ? [[x0, y, P[0][2] - 0.004], [x1, y, P[0][2] - 0.004]] : [[P[0][0] + 0.004, y, x0], [P[0][0] + 0.004, y, x1]]); return w + segs3(K, T, mix(clap, "#3a3a5a", 0.5), 0.012, 0.75); };
    // the side wall (x = 5) with its gable, one window up + one down, THE LADDER STRIPE (or o.ladder: the ladder itself)
    if (K.C[0] > H.x1) {
      hs += wallClap([[H.x1, 0, 0], [H.x1, 0, H.z1], [H.x1, H.eave, H.z1], [H.x1, H.eave, 0]], [1, 0, 0], 69500, 0, H.z1, H.eave, "z") + fq(K, Ls, [[H.x1, H.eave, -0.1], [H.x1, H.eave, H.z1 + 0.1], [H.x1, H.ridge, H.rz]], [1, 0, 0], clap, 69501, { w: 2.4 }) + segs3(K, Array.from({ length: 9 }, (_, i) => { const y = H.eave + 0.2 + i * 0.21, k = (y - H.eave) / (H.ridge - H.eave); return [[H.x1 + 0.004, y, lerp(0, H.rz, k)], [H.x1 + 0.004, y, lerp(H.z1, H.rz, k)]]; }), mix(clap, "#3a3a5a", 0.5), 0.012, 0.75);
      hs += fq(K, Ls, [[H.x1 + 0.01, 0, -0.02], [H.x1 + 0.01, 0, 0.14], [H.x1 + 0.01, H.eave, 0.14], [H.x1 + 0.01, H.eave, -0.02]], [1, 0, 0], trim, 69502, { w: 1.6 }) + fq(K, Ls, [[H.x1 + 0.005, 0, 0], [H.x1 + 0.005, 0, H.z1], [H.x1 + 0.005, 0.42, H.z1], [H.x1 + 0.005, 0.42, 0]], [1, 0, 0], "#8a8690", 69503, { w: 1.8 });
      hs += winQ(K, Ls, [H.x1, 3.4, 3.2], [0, 0, 1], 0.95, 1.35, [1, 0, 0], fire ? "#ffb44a" : "#2a3260", 69510, { glow: fire ? "#fff0a0" : null, curt: fire ? null : "#b8c0dc", snow }) + winQ(K, Ls, [H.x1, 1.0, 4.6], [0, 0, 1], 0.95, 1.4, [1, 0, 0], fire ? "#ff9a3a" : oct ? "#a8c8e0" : "#ffd890", 69520, { glow: fire ? "#ffe080" : null, curt: fire ? null : "#f6f2e6", snow, shut });
      // soot + weather on the clapboard round the place the ladder always leaned; the clean stripe = the ladder's ghost
      const [sz0, sz1] = H.stripe, lean = 0.5, LP = (u, y) => [H.x1 + 0.008, y, lerp(sz0, sz1, u) + lean * (1 - y / 4.5) - lean * 0.5];
      { const q = P3(K, [[H.x1 + 0.006, 0.42, sz0 - 1.1], [H.x1 + 0.006, 0.42, sz1 + 1.1], [H.x1 + 0.006, 4.9, sz1 + 0.8], [H.x1 + 0.006, 4.9, sz0 - 0.8]]); if (q && !oct) hs += `<path d="${pth(q)}Z" fill="#4a4460" opacity="0.42" style="mix-blend-mode:multiply"/>`; }
      if (o.ladder) { hs += R.ink3(K, [LP(0, 0).map((v, i) => v + (i === 0 ? 0.5 : 0)), vadd(LP(0, 4.5), [0.03, 0, 0])], { w: 11, col: "#8a6a44", taper: 0.01 }) + R.ink3(K, [LP(1, 0).map((v, i) => v + (i === 0 ? 0.5 : 0)), vadd(LP(1, 4.5), [0.03, 0, 0])], { w: 11, col: "#8a6a44", taper: 0.01 }); for (let i = 1; i < 13; i++) { const y = i * 0.34, off = 0.5 * (1 - y / 4.5); hs += R.ink3(K, [vadd(LP(0, y), [off, 0, 0]), vadd(LP(1, y), [off, 0, 0])], { w: 7, col: "#7a5a38", taper: 0.02 }); } }
      else if (!oct) { const stp = mix(clap, "#ffffff", 0.5);   // the ladder's ghost: where it leaned the boards stayed cleaner. Short broken pale dashes ALONG the clapboard grain inside the leaning band, no rail or rung edges
        for (let r = 0; r < 26; r++) { const y = 0.5 + r * 0.155; for (let c = 0; c < 2; c++) { if (h2(69535, r, c) < 0.3) continue; const u0 = c * 0.5 + 0.1 * h2(69536, r, c) - 0.12, u1 = u0 + 0.3 + 0.3 * h2(69537, r, c), q = P3(K, [LP(u0, y), LP(u1, y), vadd(LP(u1, y), [0, 0.085, 0]), vadd(LP(u0, y), [0, 0.085, 0])].map((p, k) => [p[0], k < 2 ? y : y + 0.085, p[2]])); if (q) hs += `<path d="${pth(q)}Z" fill="${stp}" opacity="${n(0.12 + 0.14 * h2(69538, r, c))}"/>`; } }
        // where its feet stood: two bare patches in the snow + the dent of the rails
        for (const u of [0, 1]) { const q = P3(K, circ3([H.x1 + 0.62, 0.02, lerp(sz0, sz1, u) - lean * 0.5 + 0.2 * (u - 0.5)], [1, 0, 0], [0, 0, 1], 0.13, 10, 0.1)); if (q) hs += `<path d="${pth(q)}Z" fill="#5a5870"/>` + shape(q, "none", { seed: 69540 + u, w: 2 }).replace(/<path d="[^"]*" fill="none"\/>/, ""); } }
    }
    // the facade (z = 0): clapboard, corner boards, stone footing, 4 windows up (where the five slept) + 4 down, the door
    hs += wallClap([[H.x0, 0, 0], [H.x1, 0, 0], [H.x1, H.eave, 0], [H.x0, H.eave, 0]], [0, 0, -1], 69550, H.x0, H.x1, H.eave, "x");
    hs += fq(K, Ls, [[H.x0, 0, -0.005], [H.x1, 0, -0.005], [H.x1, 0.42, -0.005], [H.x0, 0.42, -0.005]], [0, 0, -1], "#8a8690", 69551, { w: 1.8 }) + [H.x0, H.x1 - 0.14].map((x, i) => fq(K, Ls, [[x, 0, -0.01], [x + 0.14, 0, -0.01], [x + 0.14, H.eave, -0.01], [x, H.eave, -0.01]], [0, 0, -1], trim, 69552 + i, { w: 1.6 })).join("");
    const upG = fire ? mix("#ff9a2a", "#ffd24a", 0.5 * fk) : "#232a5a", loG = fire ? "#ff8a2a" : oct ? "#a8c8e0" : st === "calm" && o.lights === 0 ? "#232a5a" : "#ffd890";
    H.upWin.forEach((x, i) => { hs += winQ(K, Ls, [x - 0.48, 3.4, 0], [1, 0, 0], 0.96, 1.35, [0, 0, -1], upG, 69560 + i * 10, { glow: fire ? "#fff4b0" : null, curt: fire ? null : oct ? "#f6f2e6" : "#aab4d8", shut, snow }); });
    H.loWin.forEach((x, i) => { hs += winQ(K, Ls, [x - 0.48, 1.0, 0], [1, 0, 0], 0.96, 1.4, [0, 0, -1], loG, 69600 + i * 10, { glow: fire ? "#ffe080" : null, curt: fire ? null : "#f6f2e6", shut, snow }); });
    hs += fq(K, Ls, [[-0.5, 0.3, -0.012], [0.5, 0.3, -0.012], [0.5, 2.4, -0.012], [-0.5, 2.4, -0.012]], [0, 0, -1], fire ? "#ff9a3a" : "#5a3a2a", 69640, { flat: fire, w: 2.2 }) + (fire ? "" : fq(K, Ls, [[-0.3, 1.4, -0.02], [0.3, 1.4, -0.02], [0.3, 2.2, -0.02], [-0.3, 2.2, -0.02]], [0, 0, -1], oct ? "#a8c8e0" : "#ffd890", 69641, { flat: true, w: 1.6 })) + fq(K, Ls, [[-0.62, 0.3, -0.02], [-0.5, 0.3, -0.02], [-0.5, 2.5, -0.02], [-0.62, 2.5, -0.02]], [0, 0, -1], trim, 69642, { w: 1.4 }) + fq(K, Ls, [[0.5, 0.3, -0.02], [0.62, 0.3, -0.02], [0.62, 2.5, -0.02], [0.5, 2.5, -0.02]], [0, 0, -1], trim, 69643, { w: 1.4 });
    if (snow && !fire) { const c = toCam(K, [0, 1.75, -0.04]); if (c[2] > 0.3) { const q = scrK(K, c), r = 0.26 * K.f3 / c[2]; hs += `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="${n(r)}" fill="none" stroke="${PAL.ink}" stroke-width="${n(r * 0.5 + 2)}"/><circle cx="${n(q[0])}" cy="${n(q[1])}" r="${n(r)}" fill="none" stroke="#2a5e44" stroke-width="${n(r * 0.5)}" stroke-dasharray="${n(r * 0.3)} ${n(r * 0.1)}"/>` + shape(pp(q[0], q[1] + r, q[0] - r * 0.5, q[1] + r * 0.6, q[0] - r * 0.4, q[1] + r * 1.4, q[0], q[1] + r * 1.1, q[0] + r * 0.4, q[1] + r * 1.4, q[0] + r * 0.5, q[1] + r * 0.6), "#c8402e", { seed: 69650, w: 1.6 }); } }
    // fire in the windows: flames licking out of the top sashes, the glow
    if (fire) { H.upWin.forEach((x, i) => { hs += flame3(K, [x, 4.2, -0.1], 0.9, (1.3 + 0.8 * h2(69700, i)) * burn, t, 69700 + i * 3, { n: 3 }); }); H.loWin.forEach((x, i) => { if (i % 2 === 0 || burn > 0.7) hs += flame3(K, [x, 1.9, -0.1], 0.8, 1.0 * burn, t, 69720 + i * 3, { n: 2 }); }); }
    // the roof: the front slope (shingles under snow), icicles, the brick chimney; fire: flames through the ridge
    const rc = snow ? (fire ? "#b8b4d0" : SC.snow) : SC.roof;
    hs += fq(K, Ls, [slopeP(H.x0 - 0.3, 1), slopeP(H.x1 + 0.3, 1), slopeP(H.x1 + 0.3, 0), slopeP(H.x0 - 0.3, 0)], [0, 0.878, -0.479], rc, 69750, { w: 2.6 }) + fq(K, Ls, [slopeP(H.x0 - 0.3, 1), slopeP(H.x1 + 0.3, 1), vadd(slopeP(H.x1 + 0.3, 1), [0, -0.14, 0]), vadd(slopeP(H.x0 - 0.3, 1), [0, -0.14, 0])], [0, 0, -1], trim, 69751, { w: 1.8 });
    { const T = []; for (let i = 1; i < 9; i++) T.push([slopeP(H.x0 - 0.3, i / 9, 0.01), slopeP(H.x1 + 0.3, i / 9, 0.01)]); hs += segs3(K, T, snow ? "#b4c2e4" : "#3a3c48", 0.02, snow ? 0.5 : 0.8);
      if (snow) for (let i = 0; i < 9; i++) { const x = H.x0 + 0.6 + h2(69760, i) * 9, sv = 0.2 + h2(69760, i, 2) * 0.7, q = P3(K, [slopeP(x, sv, 0.012), slopeP(x + 0.7 + h2(69760, i, 3), sv, 0.012), slopeP(x + 0.9, sv + 0.07, 0.012), slopeP(x + 0.1, sv + 0.08, 0.012)]); if (q) hs += `<path d="${pth(q)}Z" fill="${SC.roof}" opacity="0.55"/>`; }
      if (snow && !fire) for (let i = 0; i < 26; i++) { const x = H.x0 + i * 0.4 + 0.2 * h2(69770, i), L = 0.12 + 0.3 * h2(69770, i, 2), a = vadd(slopeP(x, 1), [0, -0.14, 0]), q = P3(K, [vadd(a, [-0.035, 0, 0]), vadd(a, [0.035, 0, 0]), vadd(a, [0, -L, 0])]); if (q) hs += `<path d="${pth(q)}Z" fill="#dfe8fa" stroke="#8a98c8" stroke-width="1"/>`; } }
    hs += bx(K, Ls, [3.0, 6.9, 3.15], [3.7, 8.7, 3.85], SC.brick, 69780) + bx(K, Ls, [2.94, 8.7, 3.09], [3.76, 8.86, 3.91], "#7a3a2e", 69781) + segs3(K, Array.from({ length: 8 }, (_, i) => [[3.0, 7.0 + i * 0.22, 3.145], [3.7, 7.0 + i * 0.22, 3.145]]), "#d8b8a0", 0.012, 0.6) + (snow ? bx(K, Ls, [2.94, 8.86, 3.09], [3.76, 8.93, 3.91], SC.snow, 69782, { w: 1.4 }) : "");
    if (fire) for (let i = 0; i < 4; i++) hs += flame3(K, slopeP(-3.6 + i * 2.1, 0.12 + 0.2 * h2(69790, i)), 1.9, (2.0 + 1.6 * h2(69790, i, 2)) * burn, t, 69790 + i * 5, { n: 4, licks: 4 });
    // the dark round thing on the roof (S11a): its track in the snow, its shadow, the thing
    if (o.ball != null) { const inb = Math.max(0, -o.ball), B0 = ballAt(o.ball), B = inb > 0 ? { s: B0.s, h: inb * 11, x: B0.x + inb * 5 } : B0, T = []; for (let b = 0.02; b < o.ball; b += 0.02) { const A = ballAt(b); if (A.h < 0.03) T.push(slopeP(A.x, A.s, 0.015)); } 
      if (o.ball >= 0 && o.ball < 0.14) { const pc = toCam(K, slopeP(1.6, 0.22, 0.06)); if (pc[2] > 0.3) { const pq = scrK(K, pc), pr = 0.17 * K.f3 / pc[2], a = o.ball / 0.14; for (let i = 0; i < 7; i++) { const an = PI * (0.1 + 0.8 * i / 6); hs += `<circle cx="${n(pq[0] + Math.cos(an) * pr * (1 + 3.4 * a))}" cy="${n(pq[1] - Math.sin(an) * pr * (0.4 + 2.2 * a) + pr * 1.5 * a * a)}" r="${n(pr * (0.5 + 0.5 * h2(i, 7)) * (1 - 0.4 * a))}" fill="#ffffff" opacity="${n(0.95 * (1 - a))}"/>`; } } }
      const p = slopeP(B.x, B.s, 0.17 + B.h), g0 = slopeP(B.x, B.s, 0.02), c = toCam(K, p), cg = toCam(K, g0); if (c[2] > 0.3) { const q = scrK(K, c), qg = scrK(K, cg), r = 0.17 * K.f3 / c[2]; hs += `<ellipse cx="${n(qg[0])}" cy="${n(qg[1])}" rx="${n(r * 1.1)}" ry="${n(r * 0.4)}" fill="#3a4a8a" opacity="0.5"/>` + shape(ell(q[0], q[1], r, r * 0.96, 11), "#1c1826", { seed: 69800, w: 2.6 }) + `<circle cx="${n(q[0] - r * 0.3)}" cy="${n(q[1] - r * 0.35)}" r="${n(r * 0.2)}" fill="#6a6a9a" opacity="0.7"/>` + (B.h < 0.04 && o.ball > 0.01 && o.ball < 0.9 ? [0, 1, 2].map((i) => `<circle cx="${n(q[0] + r * (1.2 + i * 0.7))}" cy="${n(q[1] - r * (0.3 + 0.5 * h2(i, 3)))}" r="${n(r * 0.16)}" fill="#ffffff" opacity="0.9"/>`).join("") : ""); } }
    // the porch: floor, steps, 4 posts, the roof with snow, a rail
    hs += bx(K, Ls, [-3.2, 0, -1.9], [3.2, 0.3, 0], "#9a8a78", 69810, { cols: { top: snow ? "#d8dcec" : "#a89a86" } }) + bx(K, Ls, [-0.8, 0, -2.3], [0.8, 0.15, -1.9], "#9a8a78", 69811, { cols: { top: snow ? SC.snow : "#a89a86" } });
    for (const x of [-3.1, -1.05, 1.05, 3.1]) hs += bx(K, Ls, [x - 0.07, 0.3, -1.85], [x + 0.07, 2.7, -1.71], trim, 69820 + x * 10, { w: 2 });
    hs += segs3(K, [[[-3.1, 1.05, -1.78], [-1.05, 1.05, -1.78]], [[1.05, 1.05, -1.78], [3.1, 1.05, -1.78]]], trim, 0.07, 1) + segs3(K, [-1, 1].flatMap((sd) => Array.from({ length: 9 }, (_, i) => [[sd * (1.25 + i * 0.22), 0.34, -1.78], [sd * (1.25 + i * 0.22), 1.03, -1.78]])), trim, 0.035, 1);
    hs += fq(K, Ls, [[-3.4, 2.72, -2.15], [3.4, 2.72, -2.15], [3.4, 3.05, 0], [-3.4, 3.05, 0]], [0, 0.99, -0.15], rc, 69830, { w: 2.4, cull: false }) + fq(K, Ls, [[-3.4, 2.6, -2.15], [3.4, 2.6, -2.15], [3.4, 2.74, -2.15], [-3.4, 2.74, -2.15]], [0, 0, -1], trim, 69831, { w: 1.8 });
    if (o.cat) { const c = card(K, [-2.3, 0.3, -1.5], 0.0006, () => witnessCat({ t, dim: fire ? 1 : 0.8 })); if (c) hs += c.svg; }
    if (fire) hs += flame3(K, [0, 0.4, -0.1], 0.9, 1.7 * burn, t, 69840, { n: 3 }) + flame3(K, [2.2, 3.0, -1.2], 1.6, 1.0 * burn, t, 69845, { n: 3 });
    S.add([0, 2.5, 1.5], hs, 0);
  } else {
    // ---- DAWN: the ash heap, the chimney standing, charred beams, iron bed frames, thin smoke
    let hs = fq(K, Ls, [[H.x0 - 0.2, 0.02, -0.2], [H.x1 + 0.2, 0.02, -0.2], [H.x1 + 0.2, 0.02, H.z1 + 0.2], [H.x0 - 0.2, 0.02, H.z1 + 0.2]], [0, 1, 0], "#6a6a78", 69900, { w: 2.4, cull: false });
    hs += segs3(K, [[[H.x0, 0.2, 0], [H.x1, 0.2, 0]], [[H.x1, 0.2, 0], [H.x1, 0.2, H.z1]], [[H.x0, 0.2, 0], [H.x0, 0.2, H.z1]]], "#8a8690", 0.4, 1);
    hs += bx(K, Ls, [3.0, 0, 3.15], [3.7, 8.7, 3.85], mix(SC.brick, "#2a2228", 0.35), 69910) + bx(K, Ls, [2.94, 8.7, 3.09], [3.76, 8.86, 3.91], "#4a2e2a", 69911) + bx(K, Ls, [2.7, 0, 3.0], [4.0, 1.5, 3.9], mix(SC.brick, "#2a2228", 0.4), 69912) + segs3(K, Array.from({ length: 30 }, (_, i) => [[3.0, 0.3 + i * 0.28, 3.145], [3.7, 0.3 + i * 0.28, 3.145]]), "#b8a090", 0.012, 0.5);
    const mounds = [[-3.2, 1.2, 1.5, 1.0], [-1.0, 1.6, 2.2, 1.3], [1.4, 1.0, 1.9, 0.9], [3.6, 1.0, 1.2, 0.7], [-2.2, 4.4, 2.3, 1.1], [0.8, 4.6, 2.5, 1.4], [3.2, 5.2, 1.6, 0.8], [-4.0, 3.0, 1.2, 0.6]];
    for (const [i, [x, z, r, hh]] of mounds.entries()) { const c = toCam(K, [x, 0, z]); if (c[2] < 0.5) continue; const q = scrK(K, c), k = K.f3 / c[2], P = []; for (let a = 0; a <= 10; a++) { const u = a / 10; P.push([q[0] + (u - 0.5) * 2 * r * k, q[1] - Math.sin(u * PI) * hh * k * (0.8 + 0.3 * h2(69920 + i, a))]); } HS.put(c[2], shape(P.concat([[q[0] + r * k, q[1] + 0.1 * k], [q[0] - r * k, q[1] + 0.1 * k]]), i % 2 ? "#5e5c6c" : "#74727e", { seed: 69920 + i, w: 2.6 }) + dots(q[0] - r * k * 0.8, q[1] - hh * k * 0.7, r * k * 1.6, hh * k * 0.7, 14, { seed: 69930 + i, col: "#2a2830", r0: clamp(k * 0.02, 1, 5), op: 0.6 }) + dots(q[0] - r * k * 0.7, q[1] - hh * k * 0.9, r * k * 1.4, hh * k * 0.5, 8, { seed: 69940 + i, col: "#e8ecf6", r0: clamp(k * 0.025, 1, 6), op: 0.8 })); }
    const beam = (A, B, seed) => HS.put(toCam(K, lerp3(A, B, 0.5))[2], R.ink3(K, [A, B], { w: clamp(0.2 * pxAt(K, A), 4, 60), col: "#18141c", taper: 0.04, seed }) + R.ink3(K, [vadd(A, [0, 0.05, 0]), vadd(lerp3(A, B, 0.6), [0, 0.06, 0])], { w: 2.4, col: "#5a5868", op: 0.8, seed: seed + 1 }));
    beam([-4.2, 0.2, 0.6], [-1.8, 2.6, 2.0], 69950); beam([0.2, 0.3, 0.9], [2.6, 1.9, 2.2], 69952); beam([-1.2, 0.4, 3.9], [1.8, 0.7, 5.6], 69954); beam([-3.8, 0.2, 5.2], [-2.2, 1.5, 4.4], 69956);
    // the iron bed frames in the ash (bowed head rails + bars), nothing else
    for (const [i, [x, z, w]] of [[-2.9, 2.4, 1.1], [0.2, 2.9, 1.2], [1.9, 1.5, 1.0]].entries()) { const top = [], B = []; for (let a = 0; a <= 8; a++) { const u = a / 8; top.push([x + u * w, 1.0 + Math.sin(u * PI) * 0.22 + 0.1 * i, z + u * 0.3]); if (a % 2 === 0) B.push([[x + u * w, 0.5, z + u * 0.3], top[a]]); } HS.put(toCam(K, [x + w / 2, 1, z])[2] - 0.3, R.ink3(K, top, { w: 6, col: "#2a2630", taper: 0.02 }) + segs3(K, B, "#2a2630", 0.035, 1) + R.ink3(K, [[x + w, 0.6, z + 0.3], [x + w + 0.9, 0.5, z - 1.2]], { w: 5, col: "#2a2630", taper: 0.03 })); }
    S.add([0, 1, 3.5], hs + HS.out());
  }
  // rain barrel at the corner, the two coal trucks, the ladder-less wall is in the house block
  if (!ash) cardAt(S, K, Ls, H.barrel, 0.0034, () => rainBarrel({ snow }), 0, { lo: 0.75 });
  if (!oct || true) H.trucks.forEach((p, i) => { const d = i ? -1 : 1; S.add(p, floorShadow(K, p, 2.5, 0.42, 0.34) + [-1.75, 1.5, 1.95].map((x) => floorShadow(K, [p[0] + x * d, 0, p[2] - 0.05], 0.44, 0.2, 0.5)).join("") + segs3(K, [[[p[0] + d * 2.4, 0.012, p[2] - 0.16], [p[0] + d * 9, 0.012, p[2] - 0.16]], [[p[0] + d * 2.4, 0.012, p[2] + 0.3], [p[0] + d * 9, 0.012, p[2] + 0.3]]], "#8a94c4", 0.16, 0.55), 3); cardAt(S, K, Ls, p, 0.0048, () => coalTruck({ col: i ? "#5a3a34" : "#3a5a48", snow, seed: 69100 + i * 40 }), 0, { lo: 0.7, flip: i ? -1 : 1 }); });
  if (o.fireTruck != null) { const a = clamp(o.fireTruck), e = 1 - (1 - a) ** 2.2, x = lerp(15.5, 1.4, e); cardAt(S, K, Ls, [x, 0, -2.3], 0.01, () => fireTruck(69300, -x * 180, Math.sin(t * 9) * (1 - e)), 0, { lit: 1, flip: -1 }); }
  if (o.car != null) { const cx = lerp(-16, 16, o.car); cardAt(S, K, Ls, [cx, 0, o.carZ ?? -11], 0.0041, () => sedan({ faces: o.faces ?? 1, t }), -4, { lit: 1.0 }); }
  const cards = castIn(K, S, Ls, o.people, fire ? { lo: 0.85 } : {});
  s += S.out();
  s += grade(K, Ls, mode, o.amt);
  if (fire) { s += halo3(K, [0, 4, -0.5], 6.5, "#ff8a3a", 0.75 * fk * burn, 69960); const a = proj(K, [0, 7.6, 3]); if (a) { const k = pxAt(K, [0, 7.6, 3]); s += column(a[0], a[1] + 0.6 * k, 12 * k, 1.5 * k, t, 69970, { lean: 0.22, n: 16, glow: "#ff8a3a" }); } s += embers(t, 46, { seed: 69980, y0: hy, rise: 1300, r0: 3.4 }); }
  if (ash) for (const [i, p] of [[-2, 0.8, 2], [1.2, 0.9, 4.4], [3.3, 8.8, 3.5]].entries()) { const a = proj(K, p), k = pxAt(K, p); if (a) s += column(a[0], a[1], 6 * k, 0.32 * k, t, 69990 + i * 9, { lean: 0.3, n: 10, op: 0.55 }); }
  // breath in the cold: people[i].breath = 0..1 -> puffs off the head
  (o.people || []).forEach((p, i) => { if (!p.breath || !cards[i]) return; const hd = cardPt(cards[i], 0, -castH(p.who, p) + 90), k = cards[i].k; for (let j = 0; j < 4; j++) { const a = (t * 0.7 + j / 4) % 1; s += `<ellipse cx="${n(hd[0] + (p.breathX ?? (p.back ? 0 : 30)) * k + a * (p.breathDX ?? 90) * k)}" cy="${n(hd[1] + (p.breathY || 0) * k - a * 70 * k)}" rx="${n((20 + 46 * a) * k)}" ry="${n((14 + 30 * a) * k)}" fill="#e8eeff" opacity="${n(0.4 * p.breath * (1 - a))}"/>`; } });
  if (snow && !ash) s += flakes(t, fire ? 50 : 80, { seed: 69995, speed: 80 }); if (ash) s += flakes(t, 26, { seed: 69996, speed: 30, col: "#c8c8d4", r0: 2.4 });
  if (oct) s += flakes(t, 14, { seed: 69997, leaves: true, speed: 60, r0: 4 });
  return leave(s);
}

// ================================================================ CLOSE-UPS (frame px; each has a 2D camera o.cam = { x, y, z })
const cam2 = (o, def, s, bg = "#232a5c") => { const c = { ...def, ...(o.cam || {}) }; return `<rect width="1080" height="1920" fill="${bg}"/><g transform="translate(540 960) scale(${n(c.z * 1000) / 1000}) translate(${n(-c.x)} ${n(-c.y)})">${s}</g>`; };
const clipTo = (pts, inner, extra = "") => { const id = uid("cl"); return `<clipPath id="${id}"><path d="${pth(pts)}Z"/></clipPath><g clip-path="url(#${id})" ${extra}>${inner}</g>`; };
const clapWall = (x0, y0, x1, y1, col, seed, gap = 64) => { let s = `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="${col}"/>`, d = "", e = ""; for (let y = y0 + gap, j = 0; y < y1; y += gap, j++) { d += `M${x0},${y}H${x1}`; e += `M${x0},${y + 5}H${x1}`; for (let i = 0; i < 5; i++) { const x = x0 + h2(seed, j, i) * (x1 - x0); s += fine(pp(x, y - gap * 0.7, x + 60 + 80 * h2(seed, i, j), y - gap * 0.66), { w: 1.6, op: 0.3, seed: seed + j * 7 + i }); } } return s + `<path d="${e}" stroke="#ffffff" stroke-width="3" opacity="0.25" fill="none"/><path d="${d}" stroke="${mix(col, "#2a1a3a", 0.55)}" stroke-width="5" fill="none"/>`; };
// S16: through the coal truck's windscreen. Left pane = the burning house mirrored in the glass; right pane = George at
// the wheel. o.choke (0..1 his arm yanks the knob), o.key, o.shake (0..1 the starter grinding: the whole cab shudders)
export function truckClose(t = 0, o = {}) {
  enter(); const shake = o.shake || 0, sx = Math.sin(t * 41) * 5 * shake, sy = Math.cos(t * 37) * 3 * shake, fk = flick(t * 1.6, 6), col = "#3a5a48", colD = "#28402f", choke = clamp(o.choke || 0);
  let s = `<rect x="-400" y="-500" width="1900" height="1700" fill="#1e2456"/><rect x="-400" y="1200" width="1900" height="1300" fill="#8fa0d6"/>` + shape(pp(-400, 1260, 100, 1180, 500, 1230, 900, 1170, 1500, 1250, 1500, 2500, -400, 2500), "#b9c6ea", { seed: 73000, w: 2 });
  let tr = "";
  // the stake bed + the coal heap behind the cab
  tr += poly(pp(40, 120, 1040, 120, 1040, 470, 40, 470), "#5a4030", { seed: 73010, w: 3.6 }); for (let x = 90; x < 1040; x += 120) tr += ink(pp(x, 120, x, 470), { w: 9, col: "#3a2a20", taper: 0.02, seed: 73011 + x }); tr += shape(pp(60, 124, 200, 30, 420, 70, 640, 10, 860, 60, 1020, 124), "#1c1a22", { seed: 73012, w: 3 }) + shape(pp(110, 96, 200, 34, 420, 74, 640, 14, 860, 64, 960, 100, 640, 44, 420, 100, 200, 62), SC.snow, { seed: 73013, w: 2 }) + dots(120, 60, 840, 60, 30, { seed: 73014, col: "#3a3644", r0: 7, op: 0.9 });
  // the cab: roof, pillars, the split windscreen
  tr += shape(pp(96, 1010, 100, 520, 150, 400, 320, 350, 760, 350, 930, 400, 980, 520, 984, 1010), col, { seed: 73020, w: 4 }) + shape(pp(150, 400, 320, 350, 760, 350, 930, 400, 900, 380, 760, 338, 320, 338, 180, 380), SC.snow, { seed: 73021, w: 2.4 }) + op_(shape(pp(820, 370, 930, 400, 980, 520, 984, 1010, 930, 1010, 930, 480), colD, { line: false }), 0.7);
  const pL = pp(160, 470, 518, 470, 518, 950, 140, 950), pR = pp(562, 470, 920, 470, 940, 950, 562, 950);
  // left pane: the night + the house on fire, mirrored
  let refl = `<rect x="100" y="430" width="460" height="560" fill="#27306a"/>` + shape(pp(180, 950, 180, 700, 300, 610, 420, 700, 420, 950), "#16183a", { seed: 73030, line: false }) + [[220, 760], [320, 760], [220, 860], [320, 860]].map(([x, y], i) => `<rect x="${x}" y="${y}" width="56" height="64" fill="${mix("#ff8a2a", "#ffd24a", 0.5 + 0.5 * Math.sin(t * 6 + i))}"/>`).join("") + flame(300, 700, 240, 300 * fk, t, 73031, { n: 4 }) + flame(248, 800, 70, 110, t, 73032, { n: 2 }) + flame(348, 800, 70, 120, t, 73033, { n: 2 }) + column(310, 520, 320, 44, t, 73034, { lean: 0.4, n: 9, op: 0.7 });
  tr += clipTo(pL, refl + `<path d="M100,430H560V990H100Z" fill="#3a4a8a" opacity="0.25"/><path d="M380,430L470,430L330,990L240,990Z" fill="#ffffff" opacity="0.1"/>`) + shape(pL, "none", { seed: 73035, w: 4 }).replace(/<path d="[^"]*" fill="none"\/>/, "");
  // right pane: George behind the wheel (his body through fig, part "body"; the hands through arm() in frame px)
  const k = 1.9, Y0 = 2059 + sy * 0.6 + (o.lean || 0) * 20, gx = 745 + (o.lean || 0) * -16, e = { brow: -0.8, mouth: "tight", look: [-0.5, 0.5], lid: 0.2, fire: 0.75 * fk, ...(o.e || {}) };
  let inr = `<rect x="540" y="430" width="440" height="560" fill="#262c5e"/>` + poly(pp(590, 520, 900, 520, 900, 760, 590, 760), "#1c2250", { seed: 73040, w: 2 }) + `<rect x="620" y="560" width="250" height="150" fill="#34407e"/>`;
  inr += g(cast("george", { wear: "night", part: "body", e, fire: 0.4, tilt: -4 + 3 * shake * Math.sin(t * 30) }), { x: gx, y: Y0, sx: k });
  const shL = { x: gx - 150, y: Y0 - k * 560 }, shR = { x: gx + 150, y: Y0 - k * 560 };
  inr += `<ellipse cx="756" cy="960" rx="170" ry="80" fill="none" stroke="${PAL.ink}" stroke-width="30"/><ellipse cx="756" cy="960" rx="170" ry="80" fill="none" stroke="#3a2e2a" stroke-width="21"/>`;
  inr += arm(shR, { x: 884, y: 936 }, { frame: true, scale: 0.5, pose: "grip", sleeve: "#cfc6b4", skin: HD.george.sk }) + arm(shL, { x: 628 - choke * 14, y: 934 + choke * 26 }, { frame: true, scale: 0.5, pose: "grip", sleeve: "#cfc6b4", skin: HD.george.sk });
  // his breath on the cold glass, the fire's sheen
  inr += `<ellipse cx="${n(690 + 14 * Math.sin(t * 2))}" cy="820" rx="${n(70 + 20 * Math.sin(t * 2.4))}" ry="34" fill="#dfe8ff" opacity="0.22"/><path d="M800,430L900,430L760,990L660,990Z" fill="#ff9a3a" opacity="${n(0.12 * fk)}"/><path d="M540,430H980V990H540Z" fill="#ff8a2a" opacity="${n(0.08 * fk)}" style="mix-blend-mode:screen"/>`;
  tr += clipTo(pR, inr) + shape(pR, "none", { seed: 73041, w: 4 }).replace(/<path d="[^"]*" fill="none"\/>/, "") + poly(pp(518, 462, 562, 462, 562, 956, 518, 956), col, { seed: 73042, w: 3 });
  for (const [x0, x1] of [[200, 470], [610, 880]]) tr += ink(pp(x1, 944, x0 + 40, 800), { w: 6, col: "#18141c", seed: 73043 + x0 }) + ink(pp(x0, 790, x0 + 90, 812), { w: 9, col: "#18141c", seed: 73045 + x0 });
  tr += shape(pp(140, 950, 940, 950, 930, 1000, 150, 1000), SC.snow, { seed: 73046, w: 2 });
  // the hood, the grille, the lamps, the fenders, snow on all of it
  tr += shape(pp(110, 1000, 970, 1000, 900, 1500, 180, 1500), mix(col, "#ffffff", 0.05), { seed: 73050, w: 4 }) + ink(pp(540, 1004, 540, 1498), { w: 4, col: colD }) + shape(pp(170, 1010, 910, 1010, 880, 1130, 700, 1090, 540, 1150, 380, 1100, 200, 1140), SC.snow, { seed: 73051, w: 2.4 }) + op_(shape(pp(760, 1140, 960, 1010, 900, 1500, 760, 1500), colD, { line: false }), 0.6);
  for (let i = 0; i < 6; i++) tr += ink(pp(220 + i * 26, 1220, 232 + i * 26, 1460), { w: 5, col: colD, seed: 73052 + i }) + ink(pp(860 - i * 26, 1220, 848 - i * 26, 1460), { w: 5, col: colD, seed: 73060 + i });
  tr += shape(pp(240, 1500, 840, 1500, 800, 2000, 280, 2000), "#2a2630", { seed: 73070, w: 4 }); for (let i = 0; i < 11; i++) tr += ink(pp(290 + i * 50, 1520, 300 + i * 46, 1990), { w: 12, col: "#b8bcc8", taper: 0.02, seed: 73071 + i });
  for (const sd of [-1, 1]) { const x = 540 + sd * 440; tr += shape(pp(x - 170, 2100, x - 190, 1640, x - 110, 1470, x + 60, 1440, x + 160, 1560, x + 170, 2100), col, { seed: 73080 + sd, w: 4 }) + shape(ell(x, 1600, 96, 100, 16), "#2a2630", { seed: 73082 + sd, w: 3.4 }) + shape(ell(x, 1600, 76, 80, 14), mix("#fff0b0", "#8a7a48", 0.55 + 0.4 * shake * (0.5 + 0.5 * Math.sin(t * 23))), { seed: 73084 + sd, w: 2.4 }) + shape(pp(x - 110, 1474, x + 60, 1444, x + 110, 1490, x, 1470, x - 80, 1500), SC.snow, { seed: 73086 + sd, w: 2 }); }
  s += g(tr, { x: sx, y: sy }) + flakes(t, 40, { seed: 73090, speed: 110 });
  s += `<rect x="-400" y="-500" width="1900" height="3000" fill="#3a44a0" opacity="0.2" style="mix-blend-mode:multiply"/>` + halo(250, 800, 520, "#ff8a3a", 0.5 * fk, 73091) + embers(t, 16, { seed: 73092, x0: -100, x1: 500, y0: 1400, rise: 1300, drift: 300 });
  return leave(cam2(o, { x: 560, y: 900, z: 1 }, s));
}
// S17: George from behind on the clapboard, an upstairs window blazing above him. o.punch 0..1 = his bare fist goes
// through the lower pane (glass 0..1 = the spray of shards), then the torn sleeve shows the dark red stain
export function climbClose(t = 0, o = {}) {
  enter(); const pn = clamp(o.punch || 0), fk = flick(t * 1.6, 8), wall = "#c99a84", [wx0, wy0, wx1, wy1] = [290, 120, 790, 800];
  let s = clapWall(-400, -900, 1500, 2700, wall, 74000) + `<rect x="-400" y="-900" width="1900" height="1400" fill="#3a2a50" opacity="0.4" style="mix-blend-mode:multiply"/>`;
  s += op_(shape(pp(250, 130, 330, -260, 540, -420, 760, -260, 830, 130), "#2a2030", { line: false }), 0.5);
  // the window: the room behind it is fire
  let w = `<rect x="${wx0}" y="${wy0}" width="${wx1 - wx0}" height="${wy1 - wy0}" fill="#ff9a2a"/><rect x="${wx0 + 40}" y="${wy0 + 150}" width="${wx1 - wx0 - 80}" height="${wy1 - wy0 - 150}" fill="#ffc94a"/>` + flame(540, wy1 + 20, 520, 620 * fk, t, 74010, { n: 5, licks: 5 }) + flame(380, wy1 + 20, 200, 380, t, 74011, { n: 2 }) + flame(700, wy1 + 20, 200, 420, t, 74012, { n: 2 });
  s += clipTo(pp(wx0, wy0, wx1, wy0, wx1, wy1, wx0, wy1), w);
  // the punched pane (lower right): once the fist has gone through (pn >= 0.55) the hole + cracks STAY
  const hx = 660, hy = 640, hitP = pn >= 0.55;
  if (hitP) s += shape(pp(hx - 90, hy - 20, hx - 40, hy - 50, hx - 20, hy - 110, hx + 20, hy - 56, hx + 86, hy - 70, hx + 50, hy - 6, hx + 100, hy + 60, hx + 30, hy + 44, hx - 6, hy + 110, hx - 30, hy + 40, hx - 100, hy + 50, hx - 50, hy), "#a83a1a", { seed: 74020, w: 3 }) + [[-120, -90], [110, -120], [124, 30], [-110, 130], [20, 150], [-20, -150]].map(([dx, dy], i) => ink(pp(hx + dx * 0.4, hy + dy * 0.4, hx + dx * 0.8, hy + dy * 0.7, hx + dx, hy + dy), { w: 2.6, col: "#fff6d8", seed: 74021 + i, op: 0.9 })).join("");
  s += ink(pp(wx0, (wy0 + wy1) / 2, wx1, (wy0 + wy1) / 2), { w: 22, col: "#4a2a20", taper: 0.01 }) + ink(pp(540, wy0, 540, wy1), { w: 16, col: "#4a2a20", taper: 0.01 });
  s += poly(pp(wx0 - 44, wy0 - 50, wx1 + 44, wy0 - 50, wx1 + 44, wy0, wx0 - 44, wy0), "#e8d8c8", { seed: 74030, w: 3.4 }) + poly(pp(wx0 - 34, wy0, wx0, wy0, wx0, wy1, wx0 - 34, wy1), "#e8d8c8", { seed: 74031, w: 3.4 }) + poly(pp(wx1, wy0, wx1 + 34, wy0, wx1 + 34, wy1, wx1, wy1), "#e8d8c8", { seed: 74032, w: 3.4 }) + poly(pp(wx0 - 60, wy1, wx1 + 60, wy1, wx1 + 70, wy1 + 44, wx0 - 70, wy1 + 44), "#f2e6d8", { seed: 74033, w: 3.6 }) + shape(pp(wx0 - 60, wy1, wx0 + 60, wy1 - 20, wx0 + 200, wy1, wx0 + 60, wy1 + 8), SC.snow, { seed: 74034, w: 2 });
  // smoke rolling out over the lintel
  s += rope(pp(360, wy0 + 60, 330, -40, 420, -240, 380, -520, 470, -800), [70, 110, 150, 190, 230], t, 74040, { glow: "#ff8a3a" }) + rope(pp(660, wy0 + 60, 720, -60, 660, -300, 760, -560, 720, -840), [70, 120, 160, 200, 240], t, 74041, { glow: "#ff8a3a", col: mix(SC.smoke, "#3a3058", 0.4) });
  // the stone footing he steps up on (a ledge along the wall's foot) + snow on it
  s += poly(pp(-400, 2010, 1500, 2010, 1500, 2700, -400, 2700), "#8a8690", { seed: 74044, w: 4 }) + poly(pp(-400, 1990, 1500, 1990, 1500, 2030, -400, 2030), "#a8a4ae", { seed: 74045, w: 3 }) + shape(pp(-400, 1992, 200, 1976, 700, 1990, 1500, 1974, 1500, 2000, -400, 2004), SC.snow, { seed: 74046, w: 2 });
  // George, back to us. climb 0..1: both palms on the wall, one boot comes up onto the footing (step), his weight rises onto it,
  // the left hand takes the sill, then the free right hand. punch 0..1: the bare fist cocks back (0-0.4), goes through the pane (0.55), recoils.
  const cl = clamp(o.climb ?? 1), c1 = ease(ramp(cl, 0.04, 0.38)), c2 = ease(ramp(cl, 0.36, 0.86)), hl = ease(ramp(cl, 0.4, 0.66)), hr = ease(ramp(cl, 0.62, 0.92));
  const k = 1.5, RISE = 196, gx = 470 + 10 * Math.sin(c2 * PI), gy = 2310 - RISE * k * c2 - 14 * Math.sin(clamp(pn / 0.55) * PI), cp_ = (x, y) => [(x - gx) / k, (y - gy) / k];
  const cock = ease(ramp(pn, 0, 0.4)), thr = ramp(pn, 0.4, 0.55) ** 2, rec = ease(ramp(pn, 0.55, 1));
  const fx = lerp(lerp(lerp(lerp(760, 730, hr), 860, cock), hx - 8, thr), 800, rec), fy = lerp(lerp(lerp(lerp(1330, wy1 + 86, hr), 1010, cock), hy + 30, thr), 930, rec);
  const lx = lerp(330, 350, hl), ly = lerp(1300, wy1 + 86, hl);
  { const G = figGeo("george", 835), lc = W_.george({ wear: "night" }).legs || "#6a6a7a", wy = gy + G.waist * k, kn = c1 * (1 - 0.8 * c2), hip = [gx - 70, wy + 50], knee = [gx - 210 - 50 * kn, wy + lerp(360, -70, kn)];
    s += tube([knee, [knee[0] + 50, knee[1] + 220], [knee[0] + 60, knee[1] + 460]], [150, 130, 120], mix(lc, "#000000", 0.12), { seed: 74047, w: 4 }) + tube([hip, [(hip[0] + knee[0]) / 2 - 16 * kn, (hip[1] + knee[1]) / 2], knee], [190, 176, 156], lc, { seed: 74048, w: 4 }) + ink(pp(knee[0] + 40, knee[1] + 16, knee[0] - 10, knee[1] + 40), { w: 3, op: 0.5 }); }
  s += g(cast("george", { wear: "night", back: true, cut: pn >= 0.55 ? 1 : -1, fire: 0.5 * fk, hand: 0.25, tilt: -8 + 5 * c1 - 5 * c2, step: { sd: 1, lift: RISE * (c1 - c2) }, arms: [{ to: cp_(lx, ly), elbow: cp_(lerp(230, 250, hl), lerp(1500, 1160, hl) - RISE * k * 0 ), pose: hl > 0.6 ? "grip" : "palm" }, { to: cp_(fx, fy), elbow: cp_(lerp(lerp(860, 840, hr), lerp(930, 800, thr), clamp(pn * 4)), lerp(lerp(1560, 1200, hr), lerp(1280, 1010, thr), clamp(pn * 4))), pose: hr > 0.6 || pn > 0 ? "grip" : "palm" }] }), { x: gx, y: gy, sx: k });
  // the glass: one burst at the hit, then it FALLS out of frame (nothing hangs)
  if (hitP && rec < 0.98) { const a = rec; for (let i = 0; i < 22; i++) { const an = -2.6 + h2(74050, i) * 4.2, d = (60 + 380 * h2(74050, i, 2)) * Math.min(1, a * 3.2), x = hx + Math.cos(an) * d, y = hy + Math.sin(an) * d * 0.8 + a * a * (1500 + 900 * h2(74050, i, 3)), r = 10 + 22 * h2(74050, i, 4); s += g(shape(pp(-r, r * 0.4, 0, -r, r * 0.8, r * 0.6), i % 3 ? "#fff0c0" : "#ffd27a", { seed: 74060 + i, w: 1.8 }), { x, y, r: i * 47 + a * 500 }); } }
  s += halo(540, 460, 760, "#ff8a3a", 0.6 * fk, 74070) + embers(t, 26, { seed: 74071, y0: 900, rise: 1500, x0: 200, x1: 900 });
  return leave(cam2(o, { x: 540, y: 1000, z: 1 }, s, "#3a2a50"));
}
// S18: the rain barrel from above. o.knock 0..1 = both fists come down on the ice (a dull knock, frost chips)
// S16b / S16c: a cab's dashboard, close: a hand on the starter button. o.truck 0 | 1 (two different cabs: colour + layout mirrored),
// o.press 0..1 (the finger down on the button), o.crank 0..1 (the engine turning over: the whole dash shudders, the needle kicks),
// o.stall 0..1 (it dies: the needle falls, the lamp fades). No lettering: the gauges carry ticks only.
export function starterClose(t = 0, o = {}) {
  enter(); const tk = o.truck ? 1 : 0, pr = clamp(o.press || 0), cr = clamp(o.crank || 0) * (1 - clamp(o.stall || 0)), stl = clamp(o.stall || 0), fk = flick(t * 1.6, 7 + tk), col = tk ? "#6a3a34" : "#3a5a48", colD = mix(col, "#0a0818", 0.45), colH = mix(col, "#ffffff", 0.14);
  const sx = Math.sin(t * 43) * 9 * cr, sy = Math.cos(t * 37) * 6 * cr, M = (x) => (tk ? 1080 - x : x);
  let s = `<rect x="-400" y="-600" width="1900" height="3200" fill="#1e2456"/>`, d = "";
  // the windscreen's lower edge: the night, snow on the hood, the fire's glow far off on one side
  d += `<rect x="-400" y="-600" width="1900" height="1000" fill="#27306a"/>` + shape(pp(-400, 330, 200, 250, 700, 300, 1500, 240, 1500, 420, -400, 420), "#aab6de", { seed: 73200 + tk, w: 2 }) + flame(M(190), 300, 260, 300 * fk, t, 73201, { n: 3 }) + halo(M(190), 200, 520, "#ff8a3a", 0.5 * fk, 73202) + flakes(t, 24, { seed: 73203, speed: 90 });
  d += poly(pp(-400, 380, 1500, 380, 1500, 470, -400, 470), "#18141c", { seed: 73204, w: 4 }) + ink(pp(M(540), -600, M(548), 380), { w: 26, col: colD, taper: 0.01 });
  // the dash panel: painted steel, a rolled top edge, rivets, wear
  d += shape(pp(-400, 440, 1500, 440, 1500, 2700, -400, 2700), col, { seed: 73210 + tk, w: 4 }) + shape(pp(-400, 440, 1500, 440, 1500, 520, -400, 540), colH, { seed: 73211, w: 2.4 }) + op_(shape(pp(-400, 1500, 1500, 1380, 1500, 2700, -400, 2700), colD, { line: false }), 0.5);
  for (let i = 0; i < 9; i++) d += `<circle cx="${n(-60 + i * 150)}" cy="600" r="9" fill="${colD}" stroke="${PAL.ink}" stroke-width="2"/>`;
  d += dots(-100, 560, 1300, 1200, 40, { seed: 73212 + tk, col: colD, r0: 4, op: 0.35 });
  // the big dial (ticks, a needle that kicks while it cranks, falls when it dies) + a small one + a dim lamp
  const dial = (cx, cy, r, ang, seed) => { let q = shape(ell(cx, cy, r, r, 22), "#c8ccd4", { seed, w: 4 }) + shape(ell(cx, cy, r * 0.86, r * 0.86, 20), "#f0ead8", { seed: seed + 1, w: 2.4 }); for (let i = 0; i <= 10; i++) { const a = PI * (0.85 + 1.3 * i / 10); q += ink(pp(cx + Math.cos(a) * r * 0.62, cy + Math.sin(a) * r * 0.62, cx + Math.cos(a) * r * 0.78, cy + Math.sin(a) * r * 0.78), { w: i % 5 ? 3 : 6, seed: seed + 3 + i }); } const a = PI * (0.85 + 1.3 * ang); return q + ink(pp(cx - Math.cos(a) * r * 0.16, cy - Math.sin(a) * r * 0.16, cx + Math.cos(a) * r * 0.7, cy + Math.sin(a) * r * 0.7), { w: 7, col: "#c8402e", taper: 0.3, seed: seed + 20 }) + shape(ell(cx, cy, r * 0.1, r * 0.1, 8), "#2a2630", { seed: seed + 21, w: 2 }) + `<path d="M${n(cx - r * 0.6)},${n(cy - r * 0.5)}q${n(r * 0.5)},${n(-r * 0.4)} ${n(r * 1.0)},${n(-r * 0.1)}" fill="none" stroke="#ffffff" stroke-width="5" opacity="0.5" stroke-linecap="round"/>`; };
  const nd = clamp((0.08 + 0.5 * cr * (0.7 + 0.3 * Math.sin(t * 31))) * (1 - stl) + 0.02);
  d += dial(M(300), 900, 210, nd, 73220) + dial(M(690), 800, 110, clamp(0.5 - 0.4 * cr * (0.6 + 0.4 * Math.sin(t * 27))), 73250);
  d += shape(ell(M(900), 760, 44, 44, 12), "#3a3640", { seed: 73280, w: 3 }) + shape(ell(M(900), 760, 30, 30, 10), mix("#3a2a20", "#ffb040", clamp(0.15 + 0.8 * cr * (0.6 + 0.4 * Math.sin(t * 23)))), { seed: 73281, w: 2 });
  // the choke knob (pulled) + THE STARTER BUTTON: a chrome collar, a black button that sinks under the finger
  const bx_ = M(760), by_ = 1190, kn = M(960);
  d += ink(pp(kn, 1080, kn + (tk ? -30 : 30), 1150), { w: 16, col: "#8a8e98", taper: 0.01 }) + shape(ell(kn + (tk ? -36 : 36), 1160, 46, 46, 12), "#18141c", { seed: 73290, w: 3 }) + `<circle cx="${n(kn + (tk ? -46 : 26))}" cy="1146" r="12" fill="#ffffff" opacity="0.3"/>`;
  d += shape(ell(bx_, by_, 96, 92, 18), "#b8bcc8", { seed: 73300, w: 4 }) + shape(ell(bx_, by_, 74, 70, 16), "#5a5e6a", { seed: 73301, w: 3 }) + shape(ell(bx_, by_ + 6 * pr, 58 - 4 * pr, 54 - 4 * pr, 14), "#18141c", { seed: 73302, w: 3 }) + `<path d="M${n(bx_ - 34)},${n(by_ - 26 + 6 * pr)}q${n(30)},-22 62,-6" fill="none" stroke="#ffffff" stroke-width="6" opacity="${n(0.45 * (1 - pr * 0.6))}" stroke-linecap="round"/>`;
  // the steering column + the rim of the wheel, low in the frame
  d += ink(pp(M(250), 2100, M(330), 1500), { w: 90, col: "#2a2630", taper: 0.01, seed: 73310 }) + `<ellipse cx="${n(M(210))}" cy="2060" rx="560" ry="330" fill="none" stroke="${PAL.ink}" stroke-width="74"/><ellipse cx="${n(M(210))}" cy="2060" rx="560" ry="330" fill="none" stroke="#3a2e2a" stroke-width="58"/><ellipse cx="${n(M(210))}" cy="2046" rx="552" ry="322" fill="none" stroke="#6a5a50" stroke-width="6" opacity="0.6"/>`;
  s += g(d, { x: sx, y: sy });
  // the hand (an arm from the bottom edge): the index finger on the button, pressing; it shudders with the dash, lets go when it dies
  const off = (1 - pr) * 46, hx = bx_ + sx * 0.8 + (tk ? -26 : 26), hy = by_ + sy * 0.8 + 318 + off;
  s += arm({ x: M(1010), y: 2330 }, { x: hx, y: hy }, { frame: true, scale: 1.0, pose: "point", sleeve: "#cfc6b4", skin: HD.george.sk, mirror: !tk });
  s += `<rect x="-400" y="-600" width="1900" height="3200" fill="#3a44a0" opacity="0.26" style="mix-blend-mode:multiply"/><rect x="-400" y="-600" width="1900" height="3200" fill="#ff8a2a" opacity="${n(0.07 * fk)}" style="mix-blend-mode:screen"/>`;
  return leave(cam2(o, { x: 540, y: 1000, z: 1 }, s, "#1e2456"));
}
export function barrelClose(t = 0, o = {}) {
  enter(); const kn = clamp(o.knock || 0), e = ease(clamp(kn / 0.85)), hit = clamp((kn - 0.85) / 0.15), fk = flick(t * 1.5, 9);
  let s = `<rect x="-400" y="-600" width="1900" height="3200" fill="#aab6de"/>` + shape(pp(-400, 700, 200, 640, 700, 700, 1500, 650, 1500, 2600, -400, 2600), "#c6d0ee", { seed: 75000, w: 2 }) + clapWall(-400, -600, 1500, 560, "#c9a08c", 75001, 70) + `<rect x="-400" y="430" width="1900" height="130" fill="#8a8690"/>` + ink(pp(-400, 430, 1500, 430), { w: 5 }) + shape(pp(-400, 560, 300, 540, 900, 566, 1500, 548, 1500, 620, -400, 620), SC.snow, { seed: 75002, w: 2 });
  // the downspout with its icicles
  s += poly(pp(810, -600, 880, -600, 880, 470, 810, 470), "#8a8e98", { seed: 75010, w: 3.4 }) + ink(pp(828, -590, 828, 460), { w: 4, col: "#c8ccd4", op: 0.7 }) + shape(pp(800, 470, 890, 470, 870, 560, 760, 640, 720, 600, 810, 530), "#8a8e98", { seed: 75011, w: 3.4 }); for (let i = 0; i < 4; i++) s += shape(pp(726 + i * 14, 610, 744 + i * 14, 620, 738 + i * 14, 690 + i * 26), "#dfe8fa", { seed: 75012 + i, w: 1.6 });
  // the barrel: staves + hoops, the snow on its rim, THE ICE
  s += shape(pp(150, 1000, 110, 1500, 170, 2300, 910, 2300, 970, 1500, 930, 1000), "#7a5234", { seed: 75020, w: 4.4 }); for (let i = -4; i <= 4; i++) s += fine(pp(540 + i * 86, 1180, 540 + i * 94, 1560, 540 + i * 84, 2290), { w: 2.6, op: 0.55, seed: 75021 + i }); for (const y of [1330, 1900]) s += ink(pp(118 - (y > 1500 ? -20 : 0), y, 540, y + 110, 962 + (y > 1500 ? -20 : 0), y), { w: 26, col: "#3a3640", taper: 0.01, seed: 75030 + y }) + ink(pp(160, y - 6, 540, y + 100, 920, y - 6), { w: 3, col: "#8a8894", op: 0.6 });
  s += shape(ell(540, 1000, 400, 250, 22), "#5a3c26", { seed: 75040, w: 4.4 }) + shape(ell(540, 1010, 356, 214, 22), "#cfe2f6", { seed: 75041, w: 3.4 });
  s += clipTo(ell(540, 1010, 356, 214, 22), shape(ell(420, 950, 180, 80, 12), "#eef4ff", { line: false, seed: 75042, jit: 12 }) + shape(ell(690, 1090, 150, 60, 12), "#e4eeff", { line: false, seed: 75043, jit: 10 }) + `<ellipse cx="560" cy="1040" rx="250" ry="120" fill="#ff9a3a" opacity="${n(0.22 * fk)}"/><ellipse cx="620" cy="1070" rx="110" ry="50" fill="#ffd27a" opacity="${n(0.2 * fk)}"/>` + [[300, 960, 520, 1030, 640, 1000], [640, 1000, 760, 1090, 860, 1060], [520, 1030, 480, 1130, 540, 1210]].map((p, i) => fine(pp(...p), { w: 2, col: "#8aa0d0", op: 0.7, seed: 75044 + i })).join("") + shape(pp(700, 930, 760, 920, 770, 940, 716, 950), "#6a4a2a", { seed: 75047, w: 1.6 }) + dots(220, 830, 640, 360, 40, { seed: 75048, col: "#ffffff", r0: 3, op: 0.8 }));
  s += shape(pp(150, 990, 220, 900, 380, 800, 540, 770, 700, 800, 860, 900, 930, 990, 880, 930, 700, 842, 540, 810, 380, 842, 200, 930), SC.snow, { seed: 75050, w: 2.6 }) + shape(pp(160, 1040, 240, 1150, 400, 1230, 380, 1210, 250, 1130), "#eef2fb", { seed: 75051, w: 2 });
  // the two fists (arms from the bottom edge). o.knock = strikes so far (0..n, continuous): each one is a raise (0-0.55), the blow
  // (0.55-0.7, lands at 0.7) and a recoil. The hairline cracks appear at the first blow and STAY (longer with each blow); the frost
  // chips fly once, at the first blow, and settle on the ice.
  const KN = Math.max(0, o.knock || 0), ph = KN % 1, done = Math.floor(KN) + (ph >= 0.7 ? 1 : 0);
  const hy = ph < 0.55 ? lerp(1110, 1500, ease(ph / 0.55)) : ph < 0.7 ? lerp(1500, 1085, ((ph - 0.55) / 0.15) ** 2) : lerp(1085, 1170, ease((ph - 0.7) / 0.3)) ;
  if (done > 0) { for (const hx of [420, 660]) for (let i = 0; i < 7; i++) { const a = i / 7 * 2 * PI + hx, L = (50 + 70 * h2(75060, i, hx)) * (0.7 + 0.35 * Math.min(done, 3)); s += ink(pp(hx, 1040, hx + Math.cos(a) * L * 0.5, 1040 + Math.sin(a) * L * 0.3, hx + Math.cos(a) * L, 1040 + Math.sin(a) * L * 0.5), { w: 3, col: "#6a86c4", seed: 75061 + i }); }
    const age = clamp((KN - 0.7) / 0.55); for (let i = 0; i < 14; i++) { const a = -PI * h2(75070, i), d = 250 * (0.4 + h2(75070, i, 2)), x = 540 + (h2(75070, i, 3) - 0.5) * 360 + Math.cos(a) * d * 0.5 * age, y = 1010 + (h2(75070, i, 5) - 0.5) * 150 * age - Math.sin(age * PI) * d * 0.9; s += g(shape(pp(-9, 6, 0, -10, 10, 7), "#ffffff", { seed: 75071 + i, w: 1.4 }), { x, y, r: i * 50 + age * 200 }); } }
  for (const [i, hx] of [[0, 420], [1, 660]]) s += arm({ edge: "bottom", at: i ? 0.8 : 0.2 }, { x: hx, y: hy + 150 }, { frame: true, scale: 1.0, pose: "grip", sleeve: "#cfc6b4", skin: HD.george.sk, stain: i ? 330 : 0 });
  s += `<rect x="-400" y="-600" width="1900" height="3200" fill="#3a44a0" opacity="0.22" style="mix-blend-mode:multiply"/>` + halo(1000, 300, 800, "#ff8a3a", 0.45 * fk, 75080) + flakes(t, 30, { seed: 75081, speed: 90 });
  return leave(cam2(o, { x: 540, y: 1000, z: 1 }, s, "#aab6de"));
}
// S20: the ashes at dawn. Two hands (from the bottom edge): one rakes, one lifts a handful and lets it run through the
// fingers (o.sift 0..1). Iron bed frames, a spring, charred wood. Nothing else.
export function ashClose(t = 0, o = {}) {
  enter(); const sf = clamp(o.sift ?? 1); let s = `<rect x="-400" y="-600" width="1900" height="3200" fill="#8e8e9c"/>`;
  for (let i = 0; i < 30; i++) { const x = -300 + h2(76000, i) * 1700, y = -300 + h2(76000, i, 2) * 2500, r = 120 + 200 * h2(76000, i, 3); s += shape(ell(x, y, r, r * 0.5, 12), i % 3 === 0 ? "#a4a4b0" : i % 3 === 1 ? "#7c7c8a" : "#6a6a78", { seed: 76001 + i, jit: 14, line: i % 4 === 0, w: 2, col: "#4a4a5a" }); }
  s += dots(-300, -300, 1700, 2500, 260, { seed: 76040, col: "#2a2830", r0: 4, op: 0.7 }) + dots(-300, -300, 1700, 2500, 120, { seed: 76041, col: "#e8ecf6", r0: 5, op: 0.8 });
  s += shape(pp(-400, -600, 300, -600, 180, -260, -400, -100), SC.snow, { seed: 76042, w: 2.4 }) + shape(pp(900, 2600, 1500, 1900, 1500, 2600), SC.snow, { seed: 76043, w: 2.4 });
  // charred beams
  for (const [i, P] of [pp(-200, 300, 500, 40, 760, -60), pp(700, 1500, 1100, 1250, 1500, 1160)].entries()) s += ink(P, { w: 70, col: "#18141c", seed: 76050 + i, taper: 0.06 }) + ink(P.map(([x, y]) => [x, y - 16]), { w: 5, col: "#5a5868", op: 0.8, seed: 76052 + i }) + dots(Math.min(...P.map((p) => p[0])), Math.min(...P.map((p) => p[1])) - 20, 600, 280, 10, { seed: 76054 + i, col: "#ff7a2a", r0: 3, op: 0.5 + 0.3 * Math.sin(t * 2) });
  // an iron bed head: bowed top rail, bars, half buried; a spring
  const top = pp(180, 520, 300, 300, 560, 220, 820, 290, 950, 500); s += ink(top, { w: 30, col: PAL.ink, taper: 0.02 }) + ink(top, { w: 20, col: "#3a3644", taper: 0.02 }) + ink(top.map(([x, y]) => [x - 4, y - 5]), { w: 3, col: "#8a8898", op: 0.7 });
  for (let i = 0; i < 6; i++) { const x = 280 + i * 116; s += ink(pp(x, 300 - Math.sin((i + 0.5) / 6 * PI) * 70 + 40, x + 6, 640 + 20 * h2(76060, i)), { w: 15, col: PAL.ink, taper: 0.02, seed: 76061 + i }) + ink(pp(x, 300 - Math.sin((i + 0.5) / 6 * PI) * 70 + 40, x + 6, 640 + 20 * h2(76060, i)), { w: 9, col: "#3a3644", taper: 0.02, seed: 76061 + i }); }
  s += shape(pp(120, 640, 400, 600, 700, 650, 1000, 610, 1040, 720, 100, 730), "#7c7c8a", { seed: 76070, w: 2.4, jit: 6 });
  { let d = "M150,1500"; for (let i = 0; i < 9; i++) d += `q30,-70 60,0q-20,50 -30,0`; s += `<path d="${d}" fill="none" stroke="${PAL.ink}" stroke-width="9"/><path d="${d}" fill="none" stroke="#5a5664" stroke-width="5"/>`; }
  // the hands (o.scoop 0..1 across the shot): the left rakes through the ash, fingers closing as it drags; the right digs in,
  // lifts a handful, the fingers part and the clump crumbles away through them. Arms bend at the elbow, the wrists follow.
  const sc = clamp(o.scoop ?? ((t * 0.4) % 1)), rk = Math.sin(sc * 2 * PI * 1.5) * 70, drag = Math.cos(sc * 2 * PI * 1.5) < 0, sl = { frame: true, scale: 0.95, sleeve: "#3a3a48", skin: "#e0b090" };
  s += arm2({ x: 250, y: 2760 }, { x: 110 + rk * 0.3, y: 2060 }, { x: 330 + rk, y: 1560 - Math.abs(rk) * 0.5 }, { ...sl, pose: drag ? "grip" : "open" });
  for (let i = 0; i < 4; i++) s += fine(pp(250 + i * 50 + rk, 1300, 250 + i * 50 + rk * 0.3, 1170), { w: 4, col: "#5a5a68", op: 0.5, seed: 76080 + i });
  const dig = ease(ramp(sc, 0, 0.22)), up = ease(ramp(sc, 0.24, 0.5)), cr = ramp(sc, 0.5, 0.98), hx = lerp(700, 760, up) + 30 * Math.sin(cr * PI), hy = lerp(1560 + 40 * dig, 1150, up) - 20 * Math.sin(cr * PI * 2);
  let fall = ""; const sfk = sf * (up > 0.3 ? 0.25 + 0.75 * Math.sin(Math.min(1, cr * 1.3) * PI) : 0); for (let i = 0; i < 70 * sfk; i++) { const a = (t * (0.9 + 0.5 * h2(76090, i)) + h2(76090, i, 2)) % 1, x = hx - 70 + h2(76090, i, 3) * 150 + Math.sin(a * 5 + i) * 12, y = hy - 120 + a * 620, r = 4 + 9 * h2(76090, i, 4); fall += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${i % 3 ? "#4a4a56" : "#dcdce6"}" opacity="${n(0.95 - 0.5 * a)}"/>`; }
  s += op_(shape(ell(hx, 1560, 150 + 20 * Math.sin(t * 2), 46, 12), "#b8b8c4", { line: false, jit: 8, seed: 76095 }), 0.6 * sfk);
  const ck = up > 0.02 ? 1 - ease(cr) : 0;
  s += arm2({ x: 900, y: 2760 }, { x: 1010 - 40 * up, y: lerp(2100, 1900, up) }, { x: hx + 30, y: hy + 60 }, { ...sl, pose: up < 0.9 ? "grip" : cr > 0.12 ? "open" : "palm" });
  if (ck > 0.03) s += g(shape(pp(-80, 30, -30, -24, 50, -14, 90, 34, 40, 56, -40, 54), "#6a6a78", { seed: 76096, w: 2.4, jit: 5 }), { x: hx + 6, y: hy - 150, sx: 0.35 + 0.65 * ck, sy: 0.35 + 0.65 * ck });
  s += fall;
  s += column(240, 300, 900, 50, t, 76097, { lean: 0.3, k: 2, op: 0.5 }) + `<rect x="-400" y="-600" width="1900" height="3200" fill="#7a8ac0" opacity="0.2" style="mix-blend-mode:multiply"/>`;
  return leave(cam2(o, { x: 540, y: 960, z: 1 }, s, "#8e8e9c"));
}
// S21: the telephone pole against the dawn; THE CUT WIRE hangs from its insulator and swings (a clean cut, bright copper)
export function poleClose(t = 0, o = {}) {
  enter(); const sw = (o.swing ?? 1) * (0.1 * Math.sin(t * 1.5) + 0.03 * Math.sin(t * 3.7)); let s = "";
  ["#6f82b0", "#8898c0", "#a8b4d0", "#c8cade", "#ecd8cc", "#dfe4f2"].forEach((c, i) => { s += `<rect x="-400" y="${-900 + i * 520}" width="1900" height="521" fill="${c}"/>`; });
  s += shape(pp(-400, 1900, -100, 1700, 300, 1790, 700, 1660, 1100, 1760, 1500, 1680, 1500, 2700, -400, 2700), "#8a98bc", { seed: 77000, w: 2.2 }) + shape(pp(-400, 2060, 200, 1980, 800, 2040, 1500, 1960, 1500, 2700, -400, 2700), SC.snow, { seed: 77001, w: 2.4 });
  s += g(bareTree(77002, "#4a4a6a", true), { x: 120, y: 2080, sx: 0.9 }) + g(bareTree(77003, "#5a5a78", true), { x: 980, y: 2040, sx: 0.6 });   // director: the distant smoke column read as a trail of grey dots beside the pole, removed
  // wires that still run (to the next pole, far left)
  const wire = (P, w = 5) => ink(P, { w, col: "#18141c", taper: 0.01, wob: 0.5, seed: 77010 });
  s += wire(pp(330, -300, -100, -120, -400, -160)) + wire(pp(470, -300, 60, -80, -400, -100)) + wire(pp(740, -300, 1100, -150, 1500, -200));
  // the pole: grain, checks, climbing pegs, a blank tin tag, snow cap
  s += poly(pp(566, -560, 654, -560, 672, 2400, 548, 2400), "#6a5440", { seed: 77020, w: 4.2 }) + op_(shape(pp(626, -560, 654, -560, 672, 2400, 630, 2400), "#2a2040", { line: false }), 0.35);
  for (let i = 0; i < 40; i++) { const y = -500 + h2(77021, i) * 2800, x = 560 + h2(77021, i, 2) * 90; s += fine(pp(x, y, x + 3, y + 90 + 120 * h2(77021, i, 3)), { w: 2, op: 0.45, seed: 77022 + i }); }
  for (let i = 0; i < 9; i++) { const y = 120 + i * 250, sd = i % 2 ? 1 : -1; s += ink(pp(610 + sd * 50, y, 610 + sd * 110, y - 6), { w: 10, col: "#3a3640", seed: 77030 + i }) + (sd < 0 ? "" : ink(pp(664, y - 12, 714, y - 16), { w: 4, col: SC.snow })); }
  s += poly(pp(580, 900, 640, 904, 638, 960, 578, 956), "#c8ccd4", { seed: 77040, w: 2.4 }) + `<circle cx="609" cy="912" r="4" fill="#3a3640"/>` + shape(pp(560, -560, 660, -560, 650, -600, 610, -616, 570, -600), SC.snow, { seed: 77041, w: 2.4 });
  // crossarms + braces + glass insulators
  for (const [y, x0, x1] of [[-300, 270, 950], [-60, 330, 890]]) { s += poly(pp(x0, y, x1, y, x1, y + 52, x0, y + 52), "#5a4636", { seed: 77050 + y, w: 3.8 }) + shape(pp(x0, y, x0 + 100, y - 20, x1 - 120, y - 16, x1, y, x1 - 60, y + 6, x0 + 60, y + 6), SC.snow, { seed: 77051 + y, w: 2.2 }) + ink(pp(x0 + 90, y + 52, 600, y + 200), { w: 8, col: "#3a3640", taper: 0.03 }) + ink(pp(x1 - 90, y + 52, 620, y + 200), { w: 8, col: "#3a3640", taper: 0.03 });
    for (const x of [x0 + 60, x0 + 200, x1 - 200, x1 - 60]) s += poly(pp(x - 8, y - 30, x + 8, y - 30, x + 8, y, x - 8, y), "#3a3640", { seed: 77052 + x, w: 2 }) + shape(pp(x - 26, y - 34, x - 30, y - 62, x - 16, y - 84, x + 16, y - 84, x + 30, y - 62, x + 26, y - 34), "#6ab0a8", { seed: 77053 + x, w: 2.8 }) + shape(ell(x - 8, y - 66, 7, 10, 6), "#d8f2ee", { line: false }) + fine(pp(x - 28, y - 50, x + 28, y - 50), { w: 2, col: "#2a6a64", op: 0.8 }); }
  // a crow on the arm (it turns its head)
  { const cx = 420, cy = -300, hd = Math.sin(t * 0.9) > 0.3 ? 1 : -1; s += shape(pp(cx - 60, cy - 30, cx - 20, cy - 70, cx + 30, cy - 76, cx + 50, cy - 40, cx + 30, cy - 4, cx - 30, cy - 6, cx - 100, cy + 10), "#1c1826", { seed: 77060, w: 2.6 }) + shape(ell(cx + 36 * 1, cy - 92, 24, 22, 9), "#1c1826", { seed: 77061, w: 2.4 }) + shape(pp(cx + 36 + hd * 20, cy - 98, cx + 36 + hd * 56, cy - 90, cx + 36 + hd * 20, cy - 84), "#3a3644", { seed: 77062, w: 1.6 }) + `<circle cx="${cx + 36 + hd * 8}" cy="${cy - 96}" r="3.4" fill="#e8e0d0"/>` + ink(pp(cx, cy - 6, cx - 4, cy + 4), { w: 3 }) + ink(pp(cx + 14, cy - 6, cx + 12, cy + 4), { w: 3 }); }
  // THE CUT WIRE: from the right-hand insulator, hanging, swinging; the clean bright end
  const ax = 890, ay = -350, L = 900, P = []; for (let i = 0; i <= 10; i++) { const u = i / 10, a = sw * u * (1.2 - 0.2 * u) + 0.05 * u; P.push([ax + Math.sin(a) * L * u + 14 * Math.sin(u * 5) * (1 - u), ay + Math.cos(a) * L * u]); }
  const E = P[10], D = [E[0] - P[9][0], E[1] - P[9][1]], dl = Math.hypot(D[0], D[1]), nx = -D[1] / dl, ny = D[0] / dl;
  s += ink(P, { w: 8, col: "#18141c", taper: 0.005, seed: 77070, wob: 0.6 }) + ink(P.map(([x, y]) => [x - 2, y]), { w: 2, col: "#6a6a80", op: 0.6, taper: 0.1, seed: 77071 });
  // THE CUT END: the sheath sliced square (no fraying, no burn), five bright copper strands standing out of it
  { const ux = D[0] / dl, uy = D[1] / dl; s += poly([[E[0] + nx * 7, E[1] + ny * 7], [E[0] - nx * 7, E[1] - ny * 7], [E[0] - nx * 7 + ux * 7, E[1] - ny * 7 + uy * 7], [E[0] + nx * 7 + ux * 7, E[1] + ny * 7 + uy * 7]], "#3a3644", { seed: 77072, w: 1.6 });
    for (let i = 0; i < 5; i++) { const f = (i - 2) / 2, bx0 = E[0] + nx * f * 5 + ux * 6, by0 = E[1] + ny * f * 5 + uy * 6, L2 = 22 + 6 * h2(77074, i); s += ink(pp(bx0, by0, bx0 + ux * L2 * 0.5 + nx * f * 4, by0 + uy * L2 * 0.5 + ny * f * 4, bx0 + ux * L2 + nx * f * 11, by0 + uy * L2 + ny * f * 11), { w: 2.6, col: i % 2 ? "#e8a060" : "#f6c078", seed: 77075 + i }); } }
  // the stub left on the far insulator side, also cut
  s += ink(pp(830, -350, 800, -250, 790, -180), { w: 7, col: "#18141c", seed: 77073 }) + `<circle cx="790" cy="-178" r="5" fill="#e8a060"/>`;
  s += flakes(t, 26, { seed: 77080, speed: 40, r0: 2.6 });
  return leave(cam2(o, { x: 620, y: 1300, z: 1 }, s, "#8898c0"));
}
// ---- the handwriting on the back of the photo: a stroke-drawn 1960s ballpoint hand (the ONLY lettering in the film)
const GLY = {
  o: [0.95, pp(0.5, -1, 0.14, -0.78, 0.12, -0.25, 0.42, 0, 0.76, -0.22, 0.8, -0.75, 0.5, -1, 0.95, -0.86)], u: [1, pp(0.06, -1, 0.1, -0.3, 0.32, 0, 0.6, -0.2, 0.74, -1), pp(0.74, -1, 0.76, -0.15, 1, 0)], i: [0.52, pp(0.15, -1, 0.19, -0.15, 0.45, 0), pp(0.14, -1.5, 0.19, -1.42)],
  s: [0.78, pp(0.62, -0.85, 0.32, -1, 0.14, -0.74, 0.5, -0.45, 0.62, -0.2, 0.36, 0, 0.05, -0.15)], d: [1, pp(0.7, -0.8, 0.4, -1, 0.13, -0.6, 0.16, -0.15, 0.4, 0, 0.7, -0.3), pp(0.73, -1.9, 0.73, -0.2, 0.98, 0)], e: [0.86, pp(0.13, -0.5, 0.6, -0.56, 0.7, -0.85, 0.42, -1, 0.15, -0.7, 0.15, -0.25, 0.42, 0, 0.8, -0.2)],
  r: [0.72, pp(0.1, -1, 0.15, 0), pp(0.15, -0.6, 0.36, -0.95, 0.7, -0.88)], l: [0.46, pp(0.15, -1.9, 0.19, -0.15, 0.42, 0)], v: [0.9, pp(0.05, -1, 0.38, 0, 0.72, -1, 0.9, -0.94)], b: [0.9, pp(0.12, -1.9, 0.15, 0), pp(0.15, -0.6, 0.45, -1, 0.75, -0.65, 0.7, -0.2, 0.4, 0, 0.15, -0.14)],
  t: [0.66, pp(0.3, -1.7, 0.33, -0.15, 0.58, 0), pp(0.04, -1, 0.64, -1.03)], h: [0.9, pp(0.12, -1.9, 0.15, 0), pp(0.15, -0.6, 0.45, -1, 0.7, -0.8, 0.73, 0)], a: [1, pp(0.7, -0.8, 0.4, -1, 0.13, -0.6, 0.16, -0.15, 0.4, 0, 0.7, -0.3), pp(0.73, -1, 0.75, -0.15, 0.98, 0)],
  n: [0.88, pp(0.1, -1, 0.14, 0), pp(0.14, -0.6, 0.42, -1, 0.68, -0.8, 0.71, 0)], k: [0.84, pp(0.12, -1.9, 0.15, 0), pp(0.68, -1, 0.17, -0.45, 0.72, 0)], y: [0.9, pp(0.05, -1, 0.1, -0.3, 0.32, 0, 0.6, -0.25, 0.7, -1), pp(0.7, -1, 0.68, 0.4, 0.4, 0.85, 0.1, 0.6)],
  L: [1, pp(0.3, -1.9, 0.22, -0.1, 0.1, 0, 0.9, -0.03)], S: [0.98, pp(0.82, -1.7, 0.5, -1.9, 0.18, -1.6, 0.3, -1.1, 0.72, -0.8, 0.84, -0.35, 0.5, 0, 0.1, -0.25)], I: [0.8, pp(0.4, -1.9, 0.4, 0), pp(0.14, -1.9, 0.66, -1.9), pp(0.14, 0, 0.66, 0)], F: [0.92, pp(0.26, -1.9, 0.26, 0), pp(0.2, -1.9, 0.92, -1.93), pp(0.26, -1, 0.7, -1.03)],
  B: [0.98, pp(0.2, -1.9, 0.2, 0), pp(0.2, -1.9, 0.6, -1.85, 0.76, -1.45, 0.55, -1.05, 0.22, -1), pp(0.22, -1, 0.72, -0.9, 0.86, -0.45, 0.6, -0.05, 0.2, 0)], A: [0.98, pp(0.05, 0, 0.46, -1.9, 0.87, 0), pp(0.22, -0.7, 0.72, -0.7)],
  9: [0.92, pp(0.76, -1.5, 0.5, -1.9, 0.18, -1.55, 0.4, -1.05, 0.76, -1.4, 0.77, -1.85, 0.72, 0)], 0: [0.96, pp(0.5, -1.9, 0.16, -1.4, 0.16, -0.5, 0.5, 0, 0.82, -0.5, 0.82, -1.4, 0.5, -1.9)], 1: [0.7, pp(0.2, -1.5, 0.5, -1.9, 0.5, 0)],
  3: [0.92, pp(0.15, -1.7, 0.5, -1.9, 0.78, -1.5, 0.45, -1, 0.8, -0.6, 0.5, 0, 0.12, -0.25)], 2: [0.92, pp(0.15, -1.5, 0.45, -1.9, 0.78, -1.5, 0.15, 0, 0.86, -0.03)], 5: [0.92, pp(0.78, -1.9, 0.26, -1.88, 0.2, -1.1, 0.55, -1.2, 0.82, -0.7, 0.55, 0, 0.12, -0.2)],
};
export function script(text, x, y, size, seed = 1, o = {}) {
  let s = "", cx = x; const col = o.col || "#27356e", sl = o.slant ?? 0.26;
  [...text].forEach((ch, i) => { if (ch === " ") { cx += size * 0.6; return; } const G = GLY[ch]; if (!G) return; const jy = (h2(seed, i) - 0.5) * size * 0.1, js = 1 + (h2(seed, i, 2) - 0.5) * 0.12;
    for (let k = 1; k < G.length; k++) s += ink(G[k].map(([gx, gy]) => [cx + (gx * js - gy * sl) * size, y + jy + gy * size * js]), { w: Math.max(2.2, size * 0.085) * (o.wk || 1), col, seed: seed * 31 + i * 7 + k, taper: 0.12, wob: size * 0.012, press: 0.5 });
    cx += G[0] * size * js + size * 0.08; });
  return s;
}
// THE PHOTO (centre 0,0; 640 x 860): a deckle-edged black-and-white snapshot of a young man, mid-20s: dark hair, Louis's
// cowlick, a slight gap-toothed grin. face = false -> the back (cream paper, foxing, the handwriting).
export function photo(o = {}) {
  const { seed = 78000, t = 0, back = false } = o, w = 320, hgt = 430, edge = []; for (let i = 0; i < 40; i++) { const u = i / 10, sd = Math.floor(u), f = u - sd, j = 9 * (i % 2) + 3 * (i % 3); edge.push(sd === 0 ? [lerp(-w, w, f), -hgt - j] : sd === 1 ? [w + j, lerp(-hgt, hgt, f)] : sd === 2 ? [lerp(w, -w, f), hgt + j] : [-w - j, lerp(hgt, -hgt, f)]); }
  let s = op_(shape(edge.map(([x, y]) => [x + 14, y + 20]), "#0e0a1a", { line: false }), 0.4) + poly(edge, back ? "#efe6d0" : "#f4efe2", { seed, w: 2.6, over: 0 });
  if (back) {
    s += dots(-w + 20, -hgt + 20, 2 * w - 40, 2 * hgt - 40, 40, { seed: seed + 1, col: "#b89a68", r0: 3.4, op: 0.35 }) + op_(shape(ell(200, 300, 90, 60, 10), "#c8a878", { line: false, jit: 12, seed: seed + 2 }), 0.3) + fine(pp(-w + 30, hgt - 60, -w + 110, hgt - 30), { w: 2, op: 0.3 }) + op_(shape(pp(-w, -hgt, -w + 80, -hgt, -w, -hgt + 80), "#d8ccb0", { line: false }), 0.8);
    s += script("Louis Sodder", -280, -200, 50, 11, { col: "#141c4a", wk: 1.25 }) + script("I love brother", -262, -56, 39, 12, { col: "#141c4a", wk: 1.25 }) + script("Frankie", -262, 40, 39, 15, { col: "#141c4a", wk: 1.25 }) + script("Ilil Boys", -230, 190, 26, 13) + script("A90132 or 35", -210, 280, 24, 14);
    return s;
  }
  const fr = pp(-w + 36, -hgt + 36, w - 36, -hgt + 36, w - 36, hgt - 70, -w + 36, hgt - 70);
  let im = `<rect x="${-w}" y="${-hgt}" width="${2 * w}" height="${2 * hgt}" fill="#8a8a8a"/>` + shape(pp(-w, 40, -120, -20, 60, 20, w, -40, w, hgt, -w, hgt), "#6e6e6e", { line: false }) + shape(ell(-200, -260, 150, 110, 10), "#a4a4a4", { line: false, jit: 10, seed: seed + 3 }) + shape(ell(210, -200, 120, 150, 10), "#767676", { line: false, jit: 10, seed: seed + 4 });
  // shoulders: a dark jacket, a white open-collar shirt
  im += shape(pp(-330, 400, -300, 150, -150, 60, 0, 90, 150, 60, 300, 150, 330, 400), "#2a2a30", { seed: seed + 5, w: 4 }) + shape(pp(-70, 60, 0, 200, 70, 60, 110, 90, 0, 330, -110, 90), "#f0f0ee", { seed: seed + 6, w: 3 }) + shape(pp(-150, 60, -40, 40, -20, 250, -110, 400, -180, 180), "#3a3a42", { seed: seed + 7, w: 3 }) + shape(pp(150, 60, 40, 40, 20, 250, 110, 400, 180, 180), "#34343c", { seed: seed + 8, w: 3 });
  im += tube(pp(0, 110, 0, 10), [130, 118], HD.young.sk || SK, { seed: seed + 9, w: 3.4 }) + op_(shape(pp(-60, 10, 60, 10, 50, 60, -50, 50), "#5a3a40", { line: false }), 0.5);
  const e = { look: [0.05, 0.02], lid: 0.2, brow: -0.2, mouth: "grin", grinK: 0.55, blink: ((t + 1.3) % 4.7) < 0.12 ? 1 : 0, sway: 0.2 * Math.sin(t * 0.7), ...(o.e || {}) };
  im += g(head("young", e), { x: 0, y: -128, sx: 2.5 });
  im += `<g fill="#000" style="filter:blur(9px)"><ellipse cx="-53" cy="-152" rx="44" ry="20" opacity="0.2"/><ellipse cx="53" cy="-152" rx="44" ry="20" opacity="0.26"/><ellipse cx="20" cy="-92" rx="13" ry="40" opacity="0.26"/><ellipse cx="0" cy="-50" rx="30" ry="9" opacity="0.3"/><ellipse cx="0" cy="22" rx="34" ry="9" opacity="0.24"/><ellipse cx="98" cy="-70" rx="38" ry="96" opacity="0.34"/><ellipse cx="-112" cy="-40" rx="20" ry="70" opacity="0.16"/><ellipse cx="0" cy="78" rx="112" ry="24" opacity="0.5"/><ellipse cx="104" cy="-190" rx="30" ry="56" opacity="0.28"/></g><g fill="#fff" style="filter:blur(8px)"><ellipse cx="-40" cy="-226" rx="46" ry="20" opacity="0.3"/><ellipse cx="-66" cy="-84" rx="24" ry="30" opacity="0.28"/><ellipse cx="-4" cy="-104" rx="7" ry="30" opacity="0.4"/></g>`;
  // a studio portrait: one soft key light from the upper left (a highlight on the brow + cheek, the far side falling
  // into shadow), a vignette, then the print itself: silver-grey, a little sepia, grain, dust, scratches, a crease
  const gid = uid("pg"), vid = uid("pv"); let wear = dots(-w, -hgt, 2 * w, 2 * hgt, 150, { seed: seed + 10, col: "#ffffff", r0: 1.5, op: 0.3 }) + dots(-w, -hgt, 2 * w, 2 * hgt, 110, { seed: seed + 12, col: "#1a1a1a", r0: 1.4, op: 0.22 });
  for (let i = 0; i < 7; i++) { const x = -w + 2 * w * h2(seed, i, 31), y = -hgt + 2 * hgt * h2(seed, i, 32), l = 60 + 220 * h2(seed, i, 33), a = (h2(seed, i, 34) - 0.5) * 0.5; wear += `<path d="M${n(x)},${n(y)} q${n(l * 0.5 * Math.sin(a) + 6)},${n(l * 0.5)} ${n(l * Math.sin(a))},${n(l)}" fill="none" stroke="#ffffff" stroke-width="${n(0.8 + 1.2 * h2(seed, i, 35))}" opacity="${n(0.25 + 0.3 * h2(seed, i, 36))}" stroke-linecap="round"/>`; }
  wear += `<path d="M${-w},${n(hgt * 0.34)} L${w},${n(hgt * 0.3)}" stroke="#ffffff" stroke-width="2.4" opacity="0.3"/><path d="M${-w},${n(hgt * 0.34 + 3)} L${w},${n(hgt * 0.3 + 3)}" stroke="#000000" stroke-width="1.6" opacity="0.2"/>`;
  s += clipTo(fr, `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="0.25"><stop offset="0.3" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.5"/></linearGradient><radialGradient id="${vid}" cx="0.46" cy="0.4" r="0.75"><stop offset="0.5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.55"/></radialGradient></defs><g style="filter:grayscale(1) contrast(1.2) brightness(1.02)">${im}</g><ellipse cx="-58" cy="-170" rx="70" ry="110" fill="#ffffff" opacity="0.22" style="filter:blur(26px)"/><rect x="${-w}" y="${-hgt}" width="${2 * w}" height="${2 * hgt}" fill="url(#${gid})" style="mix-blend-mode:multiply"/><rect x="${-w}" y="${-hgt}" width="${2 * w}" height="${2 * hgt}" fill="url(#${vid})"/><rect x="${-w}" y="${-hgt}" width="${2 * w}" height="${2 * hgt}" fill="#d8c8a0" opacity="0.22" style="mix-blend-mode:multiply"/>` + wear);
  return s + shape(fr, "none", { seed: seed + 11, w: 2.2, op: 0.7 }).replace(/<path d="[^"]*" fill="none"\/>/, "") + op_(shape(pp(-w, hgt - 40, -w + 50, hgt, -w, hgt), "#d8ccb0", { line: false }), 0.9);
}
// S08c / S09: THE FRONT DOOR'S LATCH, close. o.gap 0..1 = the door stands off the jamb (the night shows through the slit),
// o.bolt 0 (drawn back: a stub at the door's edge, the strike empty) .. 1 (thrown across into the strike),
// o.hand 0..1 = Jennie's hand comes in and pinches the thumbturn (thumb + forefinger on opposite sides; they turn with it)
export function latchClose(t = 0, o = {}) {
  enter(); const gap = clamp(o.gap || 0), bolt = clamp(o.bolt || 0), hd = clamp(o.hand || 0), gx = gap * 86, ex = 700 - gx, ky = 980, kx = ex - 150, an = bolt * PI / 2;
  let s = `<rect x="-400" y="-500" width="1900" height="3000" fill="#454a78"/>`;
  // the night through the slit: cold blue, snow blowing past, a pale strip of it on the floorboards
  s += `<rect x="${n(ex - 4)}" y="-500" width="${n(gx + 30)}" height="3000" fill="#8fa4dc"/>` + clipTo(pp(ex - 4, -500, 726, -500, 726, 2500, ex - 4, 2500), flakes(t, 40, { seed: 68800, speed: 260, r0: 5 }));
  // the jamb + casing (right), the brass strike plate with its dark mortise
  s += poly(pp(722, -500, 1500, -500, 1500, 2500, 722, 2500), "#4e4a78", { seed: 68810, w: 4 }) + poly(pp(722, -500, 830, -500, 830, 2500, 722, 2500), "#6a5a6a", { seed: 68811, w: 3.4 }) + ink(pp(790, -500, 790, 2500), { w: 3, op: 0.5, taper: 0.01 });
  s += poly(pp(724, ky - 110, 772, ky - 110, 772, ky + 110, 724, ky + 110), "#c9a64a", { seed: 68812, w: 2.6 }) + poly(pp(726, ky - 34, 762, ky - 34, 762, ky + 34, 726, ky + 34), "#14101e", { seed: 68813, w: 2 }) + [-84, 84].map((d) => `<circle cx="748" cy="${ky + d}" r="8" fill="#8a6a2a" stroke="${PAL.ink}" stroke-width="1.6"/>`).join("");
  // the door: stiles + a panel, its edge; it swings to (the slit narrows)
  let d = poly(pp(-400, -500, 700, -500, 700, 2500, -400, 2500), "#7a5240", { seed: 68820, w: 4 }) + poly(pp(-400, 340, 430, 340, 430, 1700, -400, 1700), "#6a4636", { seed: 68821, w: 3 }) + poly(pp(-400, 400, 370, 400, 370, 1640, -400, 1640), "#84594a", { seed: 68822, w: 2.4 });
  for (let i = 0; i < 26; i++) { const x = -380 + h2(68823, i) * 1060, y = -480 + h2(68823, i, 2) * 2900; d += fine(pp(x, y, x + 5, y + 90 + 160 * h2(68823, i, 3)), { w: 2, op: 0.3, seed: 68824 + i }); }
  d += poly(pp(690, -500, 700, -500, 700, 2500, 690, 2500), "#3a2a2a", { line: false });
  // the lock: a brass plate, THE BOLT (nickel; a stub when drawn back, a full bar across when thrown), the thumbturn
  const bl = lerp(10, 86, bolt);
  d += poly(pp(480, ky - 150, 700, ky - 150, 700, ky + 150, 480, ky + 150), "#c9a64a", { seed: 68830, w: 3 }) + poly(pp(496, ky - 134, 684, ky - 134, 684, ky + 134, 496, ky + 134), "#d8b85a", { seed: 68831, w: 1.8 }) + [[510, -120], [670, -120], [510, 120], [670, 120]].map(([x, y]) => `<circle cx="${x}" cy="${ky + y}" r="7" fill="#8a6a2a" stroke="${PAL.ink}" stroke-width="1.6"/>`).join("");
  d += poly(pp(640, ky - 26, 700 + bl, ky - 26, 700 + bl, ky + 26, 640, ky + 26), "#d0d4dc", { seed: 68832, w: 2.6 }) + ink(pp(646, ky - 14, 696 + bl, ky - 14), { w: 3, col: "#ffffff", op: 0.8 }) + ink(pp(640, ky - 40, 640, ky + 40), { w: 6, col: "#8a6a2a" });
  const wing = g(shape(ell(0, 0, 66, 22, 12), "#b8862e", { seed: 68833, w: 3 }) + shape(ell(0, 0, 26, 26, 10), "#d8b45a", { seed: 68834, w: 2.6 }) + ink(pp(-52, -6, 52, -6), { w: 3, col: "#f6e6a8", op: 0.8 }), { x: 550, y: ky, r: an * 180 / PI });
  d += shape(ell(550, ky, 44, 44, 12), "#a8822e", { seed: 68835, w: 2.6 }) + wing;
  s += g(d, { x: -gx, y: 0 });
  s += `<rect x="-400" y="-500" width="1900" height="3000" fill="#232a5c" opacity="0.3" style="mix-blend-mode:multiply"/>` + `<rect x="${n(ex - 10)}" y="-500" width="${n(gx + 20)}" height="3000" fill="#dfe8ff" opacity="${n(0.35 * gap)}" style="filter:blur(18px)"/>`;
  // her hand: the fist comes in from the lower right; thumb above and forefinger below the turn's wing, and they swing round with it
  if (hd > 0.01) { const off = (1 - ease(hd)) * 420, K0 = [550 - gx, ky], H = [K0[0] + 190 + off, ky + 200 + off * 0.9], ca = Math.cos(an), sa = Math.sin(an), wr = -30 * bolt;
    const tipA = [K0[0] - 26 * sa + 50 * ca * 0 + off, K0[1] - 30 * ca - 30 * sa + off * 0.9], tipB = [K0[0] + 26 * sa + off, K0[1] + 30 * ca + 30 * sa + off * 0.9];
    s += arm({ x: 1180, y: 2300 }, { x: H[0] + 60, y: H[1] + 90 }, { frame: true, scale: 1.0, pose: "grip", sleeve: SC.robe, skin: SK });
    s += tube([[H[0] - 10, H[1] + 40], [lerp(H[0], tipB[0], 0.5) + 30, lerp(H[1], tipB[1], 0.5) + 44], tipB], [62, 54, 44], SK, { seed: 68840, w: 3.2 });
    s += tube([[H[0] + 30, H[1] - 20], [lerp(H[0], tipA[0], 0.45) + 60 + wr, lerp(H[1], tipA[1], 0.45) - 60], tipA], [66, 56, 46], SK, { seed: 68841, w: 3.2 }) + shape(ell(tipA[0] + 4, tipA[1] + 4, 13, 10, 8), "#f6e2d4", { seed: 68842, w: 1.6 }); }
  return leave(cam2(o, { x: 560, y: 980, z: 1 }, s, "#454a78"));
}
// S26 / S27: the photo in Jennie's hands. o.flip 0 (the face) .. 1 (the back, the handwriting); the hands turn it over
export function photoClose(t = 0, o = {}) {
  enter(); const fl = clamp(o.flip || 0), sx = Math.cos(fl * PI), back = fl > 0.5, det = !!o.det, tr = 0.6 * Math.sin(t * 2.3) + 0.4 * Math.sin(t * 5.1), lift = Math.sin(fl * PI), aw = clamp(o.away ?? (0.5 - 0.5 * Math.cos(fl * 2 * PI))), tilt = (det ? 2 : -3) * (1 - fl) + tr * 0.5 * (1 - fl * 0.6) + lift * 4;
  let s;
  if (det) { // S27: the print in the detective's gloved hand, against his coat (soft)
    s = `<rect x="-500" y="-700" width="2100" height="3400" fill="#a88c5e"/><g style="filter:blur(6px)">` + shape(pp(-500, -700, 380, -700, 620, 900, 300, 2700, -500, 2700), "#b89a6a", { seed: 78120, w: 5 }) + shape(pp(380, -700, 900, -700, 700, 500, 620, 900), "#e8e2d8", { seed: 78121, w: 4 }) + shape(pp(560, -700, 700, -700, 660, 500, 610, 700), "#2a3a5a", { seed: 78122, w: 3 }) + shape(pp(900, -700, 1600, -700, 1600, 2700, 760, 2700, 640, 900), "#b89a6a", { seed: 78123, w: 5 }) + [0, 1, 2].map((i) => shape(ell(420, 1300 + i * 420, 26, 26, 8), "#6a5030", { seed: 78124 + i, w: 2.4 })).join("") + `</g><rect x="-500" y="-700" width="2100" height="3400" fill="#3a3050" opacity="0.26" style="mix-blend-mode:multiply"/>`;
  } else { // the kitchen table under it: oilcloth checks, the envelope, a coffee cup's rim, soft
    s = `<rect x="-500" y="-700" width="2100" height="3400" fill="#e8dcae"/>`; { let d = ""; for (let i = -6; i < 22; i++) d += `M${-500 + i * 110},-700V2700M-500,${-700 + i * 160}H1600`; s += `<g transform="rotate(-8 540 960)"><path d="${d}" stroke="#c8402e" stroke-width="36" opacity="0.3" fill="none"/></g>`; }
    s += `<g style="filter:blur(5px)">` + g(poly(pp(-300, -190, 300, -190, 300, 190, -300, 190), "#f2ecdc", { seed: 78100, w: 3 }) + ink(pp(-300, -190, 0, 30, 300, -190), { w: 3, op: 0.6 }) + `<circle cx="190" cy="-90" r="56" fill="none" stroke="#4a4a6a" stroke-width="4" opacity="0.6"/>` + poly(pp(210, -170, 280, -170, 280, -86, 210, -86), "#9a4a4a", { seed: 78101, w: 2 }), { x: 900, y: 300, r: 24 }) + shape(ell(120, 1780, 190, 170, 18), "#f6f2ea", { seed: 78102, w: 4 }) + shape(ell(120, 1780, 150, 132, 16), "#5a3a26", { seed: 78103, w: 3 }) + `</g><rect x="-500" y="-700" width="2100" height="3400" fill="#5a4a6a" opacity="0.22" style="mix-blend-mode:multiply"/>`; }
  // the print PIVOTS on its left edge, where her left hand keeps the corner pinched the whole time; the right hand lets
  // go, swings clear while the print turns edge-on, and catches the far edge as it opens again (the back, square to camera)
  const ax = Math.max(0.03, Math.abs(sx)), HW = 320 * 1.12, pcx = 182 + HW * ax, ph = g(photo({ t, back, e: o.e }), { x: pcx, y: 880 + tr * 2, r: tilt, sx: ax * 1.12, sy: 1.12 });
  const skin = det ? "#4a3a30" : "#e8c4ac", sleeve = det ? "#b89a6a" : "#221c26", ox = aw * 110, oy = aw * 130, ty = 1500 + tr * 2;
  const thumb = (sd, x, y, sd0) => tube(pp(x - sd * 30, y - 80, x + sd * 30, y - 170, x + sd * 70, y - 230), [70, 64, 50], skin, { seed: 78110 + sd, w: 3.4 }) + (det ? "" : shape(pp(x + sd * 44, y - 204, x + sd * 78, y - 238, x + sd * 90, y - 216, x + sd * 62, y - 184), "#f6e2d4", { seed: 78112 + sd, w: 1.8 })) + fine(pp(x - sd * 6, y - 120, x + sd * 14, y - 134), { w: 2, op: 0.5 });
  if (o.alone) s += ph;
  else { if (!det) s += arm({ x: 60, y: 2700 }, { x: 250, y: ty }, { frame: true, scale: 1.0, pose: "open", sleeve, skin });
    s += arm({ x: 1010, y: 2700 }, { x: 830 + ox, y: ty + oy }, { frame: true, scale: 1.0, pose: "open", sleeve, skin }) + ph;
    if (!det) s += thumb(-1, 268, ty);
    s += thumb(1, 812 + ox, ty + oy); }
  return leave(cam2(o, { x: 540, y: 900, z: 1 }, s, det ? "#a88c5e" : "#e8dcae"));
}
// S27d: the detective (hat, tan overcoat; no face detail beyond the cast head) on a 1960s roadside. o.read 0..1 = he looks down
// at the print in his hand, o.tuck 0..1 = slips it inside his coat, o.go 0..1 = turns and walks off to the car parked up the road
export function detectiveClose(t = 0, o = {}) {
  enter(); const rd = clamp(o.read ?? 1), tk = clamp(o.tuck || 0), go = clamp(o.go || 0), k = 1.4, FY = 1650;
  let s = `<rect x="-600" y="-500" width="3400" height="3000" fill="#c9d6e2"/>` + shape(pp(-600, 1010, 0, 930, 500, 990, 1100, 920, 1800, 980, 2800, 930, 2800, 1300, -600, 1300), "#9aa8a0", { line: false }) + shape(pp(-600, 1240, 2800, 1230, 2800, 2500, -600, 2500), "#a8a48c", { seed: 78200, w: 3 });
  for (let i = 0; i < 6; i++) { const x = -300 + i * 560; s += ink(pp(x, 1420, x + 4, 760), { w: 13, col: "#5a4a40", seed: 78210 + i }) + ink(pp(x - 70, 800, x + 78, 792), { w: 8, col: "#5a4a40", seed: 78216 + i }) + fine(pp(x - 66, 800, x + 220, 880, x + 494, 800), { w: 2.4, op: 0.6, col: "#3a3440" }); }
  // the road (side on) with its centre dashes; his shadow on it
  s += poly(pp(-600, 1440, 2800, 1440, 2800, 1760, -600, 1760), "#77747e", { seed: 78220, w: 3.4 }); for (let i = 0; i < 12; i++) s += poly(pp(-500 + i * 290, 1592, -340 + i * 290, 1592, -340 + i * 290, 1606, -500 + i * 290, 1606), "#e8e2c8", { seed: 78222 + i, w: 1.4 });
  // him: he reads the print (tipped up to his eyes: we see it almost edge-on, its pale back), slides it into his hip pocket, walks to the car
  const wk = go * 2.6, X = 400 + go * 2.6 * 2 * 2 * 415 * Math.sin(0.36) * k / 2, rdn = rd * (1 - tk), hx = lerp(lerp(60, 170, rd), 36, tk), hy = lerp(lerp(-360, -640, rd), -386, tk), tkp = ease(ramp(tk, 0.55, 1));
  const print = clipTo(pp(-300, -1200, 400, -1200, 400, -398, -300, -398), g(poly(pp(-26, -150, 30, -138, 30, 138, -26, 150), "#efe6d0", { seed: 78230, w: 2.8 }) + poly(pp(30, -138, 40, -134, 40, 134, 30, 138), "#8a8a8a", { seed: 78231, w: 1.6 }) + fine(pp(-14, -60, 14, -56), { w: 2, op: 0.4 }) + fine(pp(-14, -30, 10, -27), { w: 2, op: 0.4 }), { x: hx + 26, y: hy - 90 + tkp * 150, r: lerp(lerp(30, -8, rd), 4, tk) }));
  const body = go > 0.001 ? sideFig({ who: "detective", walk: wk, pocket: true, tilt: 2 }) : sideFig({ who: "detective", pocket: true, nod: 16 * rdn, tilt: 1.5 * rdn, near: { to: [hx, hy] }, prop: tkp < 0.98 ? print : "" });
  s += op_(shape(ell(X + 20, FY + 6, 210, 24, 14), "#3a3848", { line: false }), 0.32) + g(body, { x: X, y: FY, sx: k });
  // the car, parked ahead on the near side of the road (he passes behind it); it idles
  s += g(sedan({ faces: 0, t }), { x: 1520, y: 1700, sx: 1.0 }) + [0, 1, 2].map((i) => { const a = (t * 0.6 + i / 3) % 1; return op_(shape(ell(1040 - a * 110, 1640 - a * 70, 16 + 34 * a, 14 + 28 * a, 8), "#f2f2f2", { line: false }), 0.5 * (1 - a)); }).join("");
  // the verge in front: dry grass to the ankle (his shoes + the car's tyres stand in it)
  s += shape(pp(-600, 1592, -200, 1572, 300, 1590, 800, 1568, 1300, 1588, 1900, 1570, 2800, 1586, 2800, 2500, -600, 2500), "#948e68", { seed: 78240, w: 3 });
  for (let i = 0; i < 90; i++) { const x = -580 + i * 37 + 20 * h2(78241, i), y = 1590 + 14 * h2(78241, i, 2), sw = Math.sin(t * 1.6 + i) * 6; s += ink(pp(x, y + 26, x + 6 + sw * 0.4, y - 10, x + 10 + sw, y - 40 - 30 * h2(78241, i, 3)), { w: 5, col: i % 3 ? "#7a7450" : "#b0a878", seed: 78242 + i }); }
  s += `<path d="M-600,-500H2800V2500H-600Z" fill="#ffd9a8" opacity="0.14" style="mix-blend-mode:multiply"/>`;
  return leave(cam2(o, { x: 540, y: 960, z: 1 }, s, "#c9d6e2"));
}
// S25: the 1960s kitchen. Jennie, grey, in black, opens an envelope at the table (o.open 0..1 the flap, o.slide 0..1 the photo out)
export function kitchenClose(t = 0, o = {}) {
  enter(); const op = clamp(o.open ?? 1), sl = clamp(o.slide || 0), tn = clamp(o.turn ?? 1), envK = Math.max(0.04, Math.abs(Math.cos(tn * PI))), envB = tn > 0.5; let s = `<rect x="-400" y="-500" width="1900" height="3000" fill="#f0e4b4"/>`;
  // the wall: pale yellow, a tile dado, the window with gingham half-curtains + a geranium, a sunburst clock, FIVE small ovals
  for (let i = 0; i < 24; i++) for (let j = 0; j < 4; j++) s += poly(pp(-400 + i * 80, 820 + j * 80, -324 + i * 80, 820 + j * 80, -324 + i * 80, 896 + j * 80, -400 + i * 80, 896 + j * 80), (i + j) % 2 ? "#f6f0d8" : "#bcd8c8", { seed: 79000 + i * 5 + j, w: 1.6 });
  s += ink(pp(-400, 816, 1500, 816), { w: 7, col: "#7a9a8a", taper: 0.01 });
  s += `<rect x="-140" y="60" width="460" height="640" fill="#dfeefc"/>` + shape(pp(-140, 520, 0, 430, 120, 480, 320, 400, 320, 700, -140, 700), "#b8d8a8", { line: false }) + shape(ell(40, 180, 80, 36, 10), "#ffffff", { line: false }) + poly(pp(-160, 40, 340, 40, 340, 720, -160, 720), "none", { seed: 79100, w: 5 }) + ink(pp(90, 40, 90, 720), { w: 14, col: "#f6f2e6", taper: 0.01 }) + ink(pp(-160, 380, 340, 380), { w: 14, col: "#f6f2e6", taper: 0.01 }) + poly(pp(-190, 720, 370, 720, 380, 760, -200, 760), "#f6f2e6", { seed: 79101, w: 3.4 });
  for (const [x0, x1] of [[-170, 90], [90, 350]]) { const sw = Math.sin(t * 0.8 + x0) * 5; s += cloth(pp(x0, 380, x1, 380, x1 + sw, 690, (x0 + x1) / 2 + sw, 704, x0 + sw, 690), "#f6f2e6", { seed: 79110 + x0, w: 3, pat: { kind: "plaid", gap: 40, a: "#d8a03a", b: "#ffffff", ang: 0 } }) + foldsV(x0 + 20, x1 - 20, 390, 690, 4, 79112, sw, 0.4); }
  s += ink(pp(-190, 380, 370, 380), { w: 8, col: "#c9a64a", taper: 0.01 }) + poly(pp(180, 660, 290, 660, 276, 720, 194, 720), "#c8683a", { seed: 79120, w: 3 }) + [[200, 620], [240, 590], [276, 626], [226, 640]].map(([x, y], i) => shape(ell(x, y, 26, 22, 8), i % 2 ? "#4a8a4a" : "#3a7a44", { seed: 79121 + i, w: 2 })).join("") + [[214, 566], [262, 578]].map(([x, y], i) => shape(ell(x, y, 15, 13, 7), "#d8403a", { seed: 79126 + i, w: 1.8 })).join("") + `<path d="M-140,60L320,60L60,820L-400,820Z" fill="#fff6d0" opacity="0.14"/>`;
  { const cx = 860, cy = 200; for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; s += ink(pp(cx + Math.cos(a) * 60, cy + Math.sin(a) * 60, cx + Math.cos(a) * (i % 2 ? 150 : 120), cy + Math.sin(a) * (i % 2 ? 150 : 120)), { w: 7, col: "#c9a64a", seed: 79130 + i }) + (i % 2 ? "" : shape(ell(cx + Math.cos(a) * 126, cy + Math.sin(a) * 126, 9, 9, 6), "#8a5a34", { line: false })); } const sa = Math.floor(t) * 6 * PI / 180; s += shape(ell(cx, cy, 62, 62, 14), "#f6f0d8", { seed: 79140, w: 3.4 }) + ink(pp(cx, cy, cx + 26, cy - 22), { w: 5 }) + ink(pp(cx, cy, cx - 10, cy + 44), { w: 4 }) + ink(pp(cx, cy, cx + Math.sin(sa) * 50, cy - Math.cos(sa) * 50), { w: 2, col: "#c8402e" }); }
  for (let i = 0; i < 5; i++) s += g(frameOval(79150 + i * 3, ["#8a7a6a", "#7a6a70", "#8a7a6a", "#6a6a78", "#8a7068"][i]), { x: 560 + i * 118, y: 560 + (i % 2) * 14, sx: 0.44 });
  // Jennie (the body through fig part "body", cut at the table; then the table; then her forearms + hands on it)
  const k = 1.55, jx = 560, Y0 = 1700, G = figGeo("jennieOld", 750), cpx = (x, y) => [(x - jx) / k, (y - Y0) / k], br = idle(HD.jennieOld.seed + 500).breath * 2;
  const ex = 550, ey = 1200, rch = ease(clamp(op / 0.28)), opf = ease(clamp((op - 0.28) / 0.72)), pin = ease(clamp(sl / 0.16)), slf = ease(clamp((sl - 0.16) / 0.84));
  // her left hand braces the envelope the whole time; her right goes to the flap, lifts it, dips in, pinches the print's top edge and draws it out
  const fp = [lerp(ex + 168, ex + 24, rch), lerp(ey + 20, ey - 118, rch) - opf * 72], pp2 = [ex + 34, ey - 150 - slf * 198], rh = [lerp(fp[0], pp2[0], pin), lerp(fp[1], pp2[1], pin) + 26 * Math.sin(pin * PI) * (1 - slf)];
  const jo = { wear: "old", e: { look: [0, 0.9], lid: lerp(0.42, 0.22, slf), brow: lerp(-0.3, 0.45, slf), mouth: slf > 0.7 ? "o" : "line", ...(o.e || {}) }, tilt: 3 - 2 * slf, headY: 5 * slf, arms: [{ to: cpx(ex - 168 * envK - 24 * (1 - envK), ey + 50 - br), elbow: cpx(290, 1050), pose: "grip" }, { to: cpx(tn < 1 ? ex + 168 * envK + 24 * (1 - envK) : rh[0], rh[1] - br), elbow: cpx(lerp(800, 770, pin), lerp(1040, 1010, slf)), pose: "grip" }] };
  s += clipTo(pp(-400, -500, 1500, -500, 1500, 1215, -400, 1215), g(cast("jennie", { ...jo, part: "body" }), { x: jx, y: Y0, sx: k }));
  // the table: oilcloth (yellow gingham + cherries), its edge, the things on it
  s += cloth(pp(-400, 1200, 1500, 1200, 1500, 2500, -400, 2500), "#f4ecd0", { seed: 79200, w: 4, pat: { kind: "plaid", gap: 110, a: "#d8a03a", b: "#ffffff", ang: -3 } }) + ink(pp(-400, 1204, 1500, 1204), { w: 7, taper: 0.01 }) + `<rect x="-400" y="1204" width="1900" height="40" fill="#8a6a2a" opacity="0.18"/>`;
  for (let i = 0; i < 9; i++) { const x = -300 + i * 220 + (i % 2) * 60, y = 1330 + (i % 3) * 300; s += shape(ell(x, y, 13, 13, 7), "#c8303a", { seed: 79210 + i, w: 1.6 }) + shape(ell(x + 22, y + 8, 13, 13, 7), "#c8303a", { seed: 79220 + i, w: 1.6 }) + fine(pp(x, y - 12, x + 10, y - 34, x + 22, y - 5), { w: 1.8, col: "#3a7a44", op: 1 }); }
  // a coffee cup (steam), her reading glasses, the rest of the post (plain), a sugar bowl
  s += shape(ell(160, 1640, 150, 46, 14), "#f6f2ea", { seed: 79230, w: 3 }) + shape(pp(80, 1540, 240, 1540, 226, 1640, 94, 1640), "#f6f2ea", { seed: 79231, w: 3.4 }) + shape(ell(160, 1540, 80, 22, 12), "#5a3a26", { seed: 79232, w: 2.6 }) + ink(pp(240, 1560, 290, 1570, 284, 1612, 232, 1620), { w: 9, col: "#f6f2ea", seed: 79233 }) + ink(pp(86, 1580, 234, 1580), { w: 5, col: "#7fa8d8" });
  for (let i = 0; i < 2; i++) { const a = (t * 0.35 + i * 0.5) % 1; s += ink(pp(140 + i * 40, 1520 - a * 60, 150 + i * 40 + Math.sin(t + i) * 14, 1460 - a * 120, 136 + i * 40, 1400 - a * 170), { w: 7, col: "#ffffff", op: n(0.5 * (1 - a)), seed: 79240 + i }); }
  s += g(poly(pp(-150, -90, 150, -90, 150, 90, -150, 90), "#f2ecdc", { seed: 79250, w: 3 }) + ink(pp(-150, -90, 0, 10, 150, -90), { w: 2.4, op: 0.6 }), { x: 960, y: 1560, r: 14 }) + g(poly(pp(-150, -90, 150, -90, 150, 90, -150, 90), "#e8e4dc", { seed: 79251, w: 3 }), { x: 990, y: 1600, r: -6 });
  s += g(shape(ell(-46, 0, 40, 30, 10), "none", { seed: 79260, w: 6 }).replace(/<path d="[^"]*" fill="none"\/>/, "") + shape(ell(46, 0, 40, 30, 10), "none", { seed: 79261, w: 6 }).replace(/<path d="[^"]*" fill="none"\/>/, "") + ink(pp(-8, -4, 0, -10, 8, -4), { w: 5 }) + ink(pp(84, -6, 150, -40), { w: 4 }) + ink(pp(-84, -6, -130, -60), { w: 4 }), { x: 880, y: 1820, r: -12 });
  // THE ENVELOPE in her hands: the torn flap, a blank postmark ring + wavy cancel, a plain stamp; the photo sliding out
  let env = "";
  if (sl > 0.01 && envB) env += g(photo({ t }), { x: 10, y: -30 - slf * 320, r: -4, sx: 0.5 });
  env += poly(pp(-250, -150, 250, -150, 250, 150, -250, 150), "#f2ead6", { seed: 79300, w: 3.6 });
  if (!envB) {
  env += `<circle cx="120" cy="-60" r="50" fill="none" stroke="#3a3a5a" stroke-width="3.4" opacity="0.7"/><circle cx="120" cy="-60" r="36" fill="none" stroke="#3a3a5a" stroke-width="2" opacity="0.6"/><path d="M-10,-84q20,-12 40,0t40,0M-10,-64q20,-12 40,0t40,0M-10,-44q20,-12 40,0t40,0" fill="none" stroke="#3a3a5a" stroke-width="3" opacity="0.6"/>` + poly(pp(170, -138, 238, -138, 238, -56, 170, -56), "#7a9ac8", { seed: 79301, w: 2.2 }) + shape(ell(204, -100, 16, 20, 8), "#e8dcc8", { line: false }) + shape(pp(184, -62, 192, -84, 216, -84, 224, -62), "#e8dcc8", { line: false });
  for (let i = 0; i < 3; i++) env += fine(pp(-200, 30 + i * 30, -60 + i * 20, 32 + i * 30), { w: 2.4, col: "#5a5a78", op: 0.35 });
  } else {
  env += ink(pp(-250, 150, -20, 10), { w: 2.4, op: 0.5 }) + ink(pp(250, 150, 20, 10), { w: 2.4, op: 0.5 });
  env += shape(pp(-250, -150, -180, -160 - opf * 60, -90, -150 - opf * 110, 0, -168 - opf * 120, 100, -150 - opf * 100, 190, -164 - opf * 50, 250, -150, 180, -140, 0, -132, -180, -142), "#e8dfc8", { seed: 79302, w: 2.8, jit: 3 });
  }
  s += g(env, { x: ex + 6, y: ey - 20 - br, r: -5 + op * 2, sx: 0.62 * envK, sy: 0.62 });
  s += g(cast("jennie", { ...jo, part: "arms" }), { x: jx, y: Y0, sx: k });
  s += `<path d="M-400,-500H1500V2500H-400Z" fill="#ffe9a0" opacity="0.1" style="mix-blend-mode:multiply"/>`;
  return leave(cam2(o, { x: 540, y: 960, z: 1 }, s, "#f0e4b4"));
}
// the cast in a row (design sheet)
export function lineup(t = 0, o = {}) {
  enter(); setTime(t); const who = o.who || [["jennie", 150, { wear: "robe" }], ["george", 400, { wear: "night" }], ["marion", 640], ["maurice", 870], ["martha", 170, {}, 1], ["louis", 380, { e: { mouth: "grin" } }, 1], ["jennieJr", 560, {}, 1], ["betty", 720, {}, 1], ["man", 930, {}, 1]];
  let s = `<rect width="1080" height="1920" fill="#d9cfae"/><rect y="900" width="1080" height="60" fill="#b8a888"/><rect y="1800" width="1080" height="120" fill="#b8a888"/>`;
  for (const [w, x, oo = {}, row = 0] of who) s += g(cast(w, oo), { x, y: row ? 1830 : 920, sx: 1.0 });
  return leave(s);
}

// ================================================================ SHOTS
const C_ = (C, T, f3) => ({ C, T, f3 });
const wristFor = (el, tg, back = 46) => { const dx = tg[0] - el[0], dy = tg[1] - el[1], L = Math.hypot(dx, dy) || 1; return [tg[0] - dx / L * back, tg[1] - dy / L * back]; };
const JPOS = [-0.6, 0, 3.72];
// Jennie AT the wall phone (it hangs beside her head): the receiver pressed to her (screen-right) ear in a fist, elbow
// bent down; her other hand on the hook lever (hook 0..1 pressed); the cord runs behind her
function jennieAtPhone(K, t, o = {}) {
  const G = figGeo("jennie", 760), hk = K ? toCardPx(K, JPOS, MPP, phoneHook()) : null, hp = o.hook || 0, rx = G.hw * 0.98, ry = G.hc + 4, onHook = o.onHook !== false && hk;
  const elL = hk ? [Math.min(-150, hk[0] * 0.5 - 40), G.shY + 96] : [-170, G.shY + 120], gr = o.grip || 0, tn = o.tense || 0, hx = rx + 18 + 4 * gr, hy = ry + 92 + 16 * gr - 8 * tn, cl = o.clutch || 0;
  // the receiver sits UNDER her fist (prop: behind the arm, its cap tucked against the ear behind the hair), so one whole hand wraps the grip
  const left = onHook ? { to: wristFor(elL, [hk[0] + 4, hk[1] + 14 + hp * 8], 40), elbow: elL, pose: "grip" } : cl > 0.01 ? { to: [lerp(-76, -22, cl), lerp(G.shY + 272, G.shY + 104, cl)], elbow: [lerp(-86, -128, cl), lerp(G.shY + 151, G.shY + 168, cl)], pose: "grip" } : "down";
  return { who: "jennie", wear: "robe", pos: JPOS, e: { turn: -0.8, loose: 1, ...(o.e || {}) }, fire: o.fire, flick: o.flick, tilt: o.tilt ?? -5, headY: 7 * tn, cord: [rx + 18, ry + 80], cordBack: true,
    arms: [left, { to: [hx, hy], elbow: [176 - 14 * tn, G.shY + 190 - 22 * tn], pose: "grip" }],
    prop: receiver({ x: rx + 14 + 3 * gr, y: ry + 10 + 6 * gr, r: 7 + 6 * gr, k: 0.82 }) };
}
const rattle = (t) => (t < 0.3 ? 0 : 0.5 + 0.5 * Math.sin((t - 0.3) * 24) * (0.7 + 0.3 * Math.sin(t * 5)));
const scared = (t) => ({ shock: 0.75, brow: -0.9, mouth: "o", look: [0.55 + 0.2 * Math.sin(t * 3), 0.25], fire: 0.8 + 0.2 * flick(t * 1.6, 1) });
const sitG = (who) => figGeo(who, castH(who), true);
// Christmas Eve on the rug: where each child sits (S04 / S05 / S27m share it, so Louis's face matches)
const KIDS = { louis: [-2.7, 0, 2.3], betty: [-3.4, 0, 2.75], jennieJr: [-3.95, 0, 2.2], martha: [-2.15, 0, 2.95], maurice: [-4.25, 0, 3.05], marion: [-3.0, 0, 3.2] };
// o.give 0..2: THE DOLL comes down from Marion (0 = at her waist, 1 = in Betty's raised hands over her head, 1..2 = Marion's hand
// goes back); o.lift (0..1, once Betty has it): 0 = hugged at her chest, 1 = held up over her head (it never crosses her face).
// o.plead 0..1: all five look up at their mother, lean in and beg with staggered gestures (S05). Returns the kids + Marion (o.marion !== false).
function eveKids(u, t, o = {}, K = null) {
  const L = sitG("louis"), B = sitG("betty"), M = figGeo("marion", 770), give = o.give ?? 2, lift = o.lift ?? 1, grin = o.grin ?? 1, pl = o.plead || 0, wig = Math.sin(t * 3.2) * 5;
  const topB = B.hc - 1.2 * (B.chin - B.hc), upY = topB - 14 + wig * 0.8, hugY = B.shY + 96, has = give >= 1, dy = has ? lerp(hugY, upY, lift) : upY, reach = has ? 1 : ease(ramp(give, 0.25, 0.95));
  const bh = (sd) => (has || reach > 0.02 ? { to: [sd * (has && lift < 0.5 ? 40 : 54), lerp(B.waist - 20, dy, has ? 1 : reach)], elbow: [sd * 108, lerp(B.shY + 80, lerp(B.shY + 96, B.hc + 6, has ? lift : 1), has ? 1 : reach)], pose: "grip" } : "lap");
  // the hand-over point (the doll's feet) in Marion's card: the same world point as Betty's raised hands
  const Wd = [KIDS.betty[0], -upY * MPP, KIDS.betty[2]], md = (K && toCardPx(K, KIDS.marion, MPP, Wd)) || [-190, upY], kq = K ? toCam(K, KIDS.marion)[2] / toCam(K, KIDS.betty)[2] : 1.2;
  const m0 = [-64, M.waist + 70], gg = ease(clamp(give)), dm = [lerp(m0[0], md[0], gg), lerp(m0[1], md[1], gg)], back = ease(clamp(give - 1)), mh = has ? [lerp(md[0] + 10, -112, back), lerp(md[1] - 60, M.waist + 44, back)] : [dm[0] + 6, dm[1] - 58 * lerp(1, kq, gg)];
  const dollM = has ? "" : g(doll(), { x: dm[0], y: dm[1], sx: 0.5 * lerp(1, kq, gg), r: -6 + 5 * Math.sin(t * 2.1) });
  const beg = (i, G, sd = 1) => { const a = t * 3.4 + i * 1.7, y = G.shY + 64 + 9 * Math.sin(a); return i % 3 === 1 ? [{ to: [-G.hw * 1.5, G.hc - 30 + 16 * Math.sin(a)], elbow: [-112, G.shY + 30], pose: "open" }, "lap"] : [{ to: [-16, y], elbow: [-96, G.shY + 96], pose: "palm" }, { to: [16, y + 4], elbow: [96, G.shY + 96], pose: "palm" }]; };
  const pe = (i, e) => (pl > 0.02 ? { ...e, turn: 0.8 * ease(ramp(u, 0.02 + i * 0.08, 0.2 + i * 0.08)), look: [0.85, -0.6], brow: -0.6, mouth: Math.sin(t * 5.2 + i * 2.1) > -0.2 ? "open" : "smile" } : e), lean = (i) => (pl > 0.02 ? 7 * pl + 3 * Math.sin(t * 2.6 + i * 1.3) : 0);
  const kids = [
    { who: "louis", pose: "sit", pos: KIDS.louis, lit: 1.04, tilt: 3 + 2 * Math.sin(t * 1.3) + lean(0), e: pe(0, { mouth: grin > 0.5 ? "grin" : "smile", look: [0, 0], lid: 0.12, brow: -0.25, ...(o.louisE || {}) }), arms: [o.truckDown ? "lap" : { to: [-74, L.waist - 34 + wig * 0.3], elbow: [-112, L.waist - 30], pose: "grip" }, pl > 0.02 ? { to: [L.hw * 1.7, L.hc - 10 + 18 * Math.sin(t * 3.4)], elbow: [118, L.shY + 40], pose: "open" } : { to: [74, L.waist - 40 - wig * 0.3], elbow: [112, L.waist - 32], pose: "grip" }], ...(o.truckDown ? { front: `<ellipse cx="0" cy="2" rx="150" ry="16" fill="#1a1030" opacity="0.5"/>` + g(toyTruck(), { x: 0, y: -6, sx: 0.66 }) } : { prop: g(toyTruck(), { x: 0, y: L.waist - 2, sx: 0.62, r: -3 + wig * 0.3 }) }) },
    { who: "betty", pose: "sit", pos: KIDS.betty, lit: 1.04, tilt: -6 + lean(1) + (has ? 2 * Math.sin(t * 2.4) : 0), e: pe(1, { mouth: "grin", look: has && lift < 0.5 ? [0.2, 0.3] : [0.3, -0.9], brow: -0.3 }), arms: [bh(-1), bh(1)], prop: has ? g(doll(), { x: 0, y: dy + 2 - (o.bump || 0) * 22, sx: 0.5, r: wig * 0.6 }) : "", front: g(lapBox("#3f6a9a", "#f2e6c8", 63500, 0.8), { x: 4, y: 0 }) },
    { who: "jennieJr", pose: "sit", pos: KIDS.jennieJr, tilt: lean(2), e: pe(2, { mouth: "smile", look: [0.6, -0.2] }), arms: pl > 0.02 ? beg(2, sitG("jennieJr")) : ["lap", "lap"] },
    { who: "martha", pose: "sit", pos: KIDS.martha, tilt: lean(3), e: pe(3, { mouth: "smile", look: [-0.6, 0.1] }), arms: pl > 0.02 ? beg(3, sitG("martha")) : ["lap", "lap"] },
    { who: "maurice", pose: "sit", pos: KIDS.maurice, tilt: lean(4), e: pe(4, { mouth: "smile", look: [0.5, 0.2] }), arms: pl > 0.02 ? beg(4, sitG("maurice")) : ["lap", "down"] },
  ];
  if (o.marion === false) return kids;
  return [...kids, { who: "marion", pos: KIDS.marion, e: { mouth: "smile", look: [-0.4, 0.8] }, tilt: 6 + 7 * Math.sin(Math.min(give, 1) * PI * 0.5) - 5 * back, arms: [back > 0.97 ? "down" : { to: mh, bend: has ? 0.12 : -0.1, pose: has ? "open" : "grip" }, "down"], front: dollM }];
}
// the baby (Sylvia, 2) in Marion's arms: a bright blue blanket bundle held high on her chest, a round head with a white bonnet over her shoulder
const lapBox = (col, rib, seed, k = 1) => g(`<ellipse cx="0" cy="2" rx="118" ry="16" fill="#1a1030" opacity="0.5"/>` + poly(pp(-96, 0, 96, 0, 96, -104, -96, -104), col, { seed, w: 3 }) + shape(pp(-96, -104, -80, -124, 108, -124, 96, -104), mix(col, "#ffffff", 0.22), { seed: seed + 1, w: 2.4 }) + shape(pp(96, -104, 108, -124, 108, -18, 96, 0), mix(col, "#000000", 0.2), { seed: seed + 2, w: 2.4 }) + ink(pp(-4, 0, -4, -104, 8, -124), { w: 15, col: rib, taper: 0.01 }) + ink(pp(-96, -54, 96, -54), { w: 15, col: rib, taper: 0.01 }) + shape(pp(-4, -116, -40, -150, -50, -122), rib, { seed: seed + 3, w: 2 }) + shape(pp(-4, -116, 34, -152, 46, -124), rib, { seed: seed + 4, w: 2 }), { sx: k });
const babyBundle = (shY) => shape(pp(-78, shY + 70, -50, shY + 20, 30, shY + 26, 76, shY + 90, 84, shY + 200, 30, shY + 262, -56, shY + 236, -84, shY + 150), "#5a86c8", { seed: 80001, w: 3.4 }) + ink(pp(-60, shY + 110, 0, shY + 150, 70, shY + 120), { w: 3, col: "#2a4a8a", seed: 80004 }) + ink(pp(-66, shY + 176, 0, shY + 214, 76, shY + 180), { w: 3, col: "#2a4a8a", seed: 80005 }) + shape(pp(-70, shY + 70, -40, shY + 96, 30, shY + 60, 20, shY + 30, -50, shY + 22), "#f6f2e6", { seed: 80006, w: 2.4 })
  + shape(ell(-26, shY + 6, 50, 48, 12), SK, { seed: 80002, w: 3 }) + shape(pp(-76, shY + 4, -62, shY - 36, -20, shY - 50, 22, shY - 34, 28, shY - 4, 0, shY - 26, -40, shY - 28), "#fffaf0", { seed: 80003, w: 2.4 }) + `<circle cx="-40" cy="${n(shY + 8)}" r="5" fill="${PAL.ink}"/><circle cx="-10" cy="${n(shY + 8)}" r="5" fill="${PAL.ink}"/><ellipse cx="-25" cy="${n(shY + 28)}" rx="8" ry="6" fill="#7a2a30"/><circle cx="-52" cy="${n(shY + 22)}" r="9" fill="#e88a8a" opacity="0.45"/><circle cx="2" cy="${n(shY + 22)}" r="9" fill="#e88a8a" opacity="0.45"/>`;
const TOYS5 = [["top", [-3.2, 0, 1.95]], ["blocks", [-2.15, 0, 2.2]], ["wrap", [-3.75, 0, 2.7]], ["wrap2", [-2.5, 0, 2.95]]];
const runAt = (a, b, u) => lerp3(a, b, clamp(u));
const famE = (t, i) => ({ shock: 0.5, brow: -0.7, mouth: i % 2 ? "o" : "open", look: [0.3 * Math.sin(t * 2 + i), -0.2] });
export const CAMS = {
  S01a: { set: "down", from: C_([0.72, 1.42, 1.15], [-1.02, 1.1, 3.3], 1620), to: C_([0.62, 1.42, 1.4], [-0.84, 1.14, 3.32], 1950), o: { mode: "fire", flame: 0.6, stairFlame: 0, fireSide: (u, t) => 0.85 + 0.15 * Math.sin(t * 7), smoke: 0.95, sparks: 1.5, recv: false, noNewel: true, hook: (u, t) => rattle(t), people: (u, t, o, K) => [jennieAtPhone(K, t, { hook: o.hook, e: o.e || scared(t), fire: 1, fireFrom: 0.5, flick: 0.8 + 0.2 * flick(t * 1.6, 1) })] } },
  S01b: { set: "down", from: C_([-0.12, 1.5, 2.62], [-0.99, 1.52, 3.4], 1900), to: C_([-0.22, 1.5, 2.74], [-0.99, 1.53, 3.42], 2300), o: { mode: "fire", flame: 0.5, smoke: 0.3, sparks: 1.6, recv: false, noNewel: true, cordOff: true, hook: (u, t) => { const p = (t * 2.1) % 1; return p < 0.3 ? ease(p / 0.3) : p < 0.55 ? 1 : p < 0.7 ? 1 - ease((p - 0.55) / 0.15) : 0; }, edgeHand: (u, t, o) => ({ to: vadd(phoneHook(), [0.02, -0.004 - 0.036 * (o.hook ?? 0), 0.02]), root: { x: 1620, y: 1320 }, pose: "point", scale: 1.0, back: 215, dy: 46, sleeve: SC.robe }) } },
  S02: { set: "down", from: C_([0.42, 0.42, 1.3], [0.62, 1.7, 4.6], 700), to: C_([0.48, 0.95, 1.7], [0.62, 2.6, 5.0], 760), o: { mode: "fire", flame: [0.35, 1], smoke: [0.5, 1], truck: true } },
  S03: { set: "house", from: C_([-1.8, 1.5, -9.8], [0.3, 3.0, 0], 760), to: C_([-0.6, 1.55, -9.0], [0.5, 3.2, 0], 840), o: { state: "fire", burn: 1, people: (u, t) => { const G = figGeo("george", 835); return [{ who: "george", wear: "night", back: true, pos: [-0.9, 0, -6.6], breath: 1, fire: 0.6, lit: 0.95, tilt: -8, e: { turn: 1, fire: 1, mouth: "open" }, arms: [{ to: [-G.hw * 2.3, G.hc - 150 + 14 * Math.sin(t * 6)], elbow: [-190, G.shY - 10], pose: "open" }, { to: [G.hw * 1.5, G.hc + 118 + 5 * Math.sin(t * 3)], elbow: [170, G.shY + 150], pose: "palm" }] }]; } } },
  S04: { set: "down", from: C_([-3.55, 1.0, 1.35], [-3.35, 0.82, 2.75], 1150), to: C_([-2.62, 0.72, 1.25], [-2.7, 0.655, 2.3], 1500), o: { mode: "eve", toys: TOYS5, give: 0, people: (u, t, o, K) => eveKids(u, t, { give: o.give, lift: o.lift ?? 1, grin: 1 }, K) } },
  // Marion hands the doll down (her head under the caption band, the wall + the tree over it)
  S04m: { set: "down", from: C_([-3.5, 1.2, 1.2], [-3.18, 1.02, 3.0], 1180), to: C_([-3.4, 1.12, 1.4], [-3.2, 0.98, 3.0], 1320), o: { mode: "eve", toys: TOYS5, give: (u) => ramp(u, 0.05, 0.5) + ramp(u, 0.56, 0.8), people: (u, t, o, K) => eveKids(u, t, { give: o.give, lift: 1, grin: 1, bump: ease(ramp(u, 0.78, 0.98)) }, K) } },
  S05: { set: "down", from: C_([-3.3, 1.3, 0.25], [-3.12, 0.84, 2.8], 800), to: C_([-3.25, 1.26, 0.45], [-3.1, 0.84, 2.8], 850), o: { mode: "eve", toys: TOYS5, plead: (u) => 1 - ramp(u, 0.7, 0.78), nod: (u, t) => ramp(u, 0.7, 0.78) * (0.5 - 0.5 * Math.cos(ramp(u, 0.72, 0.98) * 4 * PI)), people: (u, t, o, K) => [...eveKids(u, t, { give: 2, lift: 0, grin: 0, plead: o.plead, marion: false, truckDown: 1 }, K).map((p) => (o.plead > 0.02 ? p : { ...p, e: { ...p.e, turn: 0.8, look: [0.8, -0.5], mouth: "grin" } })), { who: "marion", pos: [-4.6, 0, 3.6], e: { mouth: "smile", look: [0.6, 0] } },
    { who: "jennie", wear: "apron", pos: [-1.55, 0, 2.75], tilt: 2 + 8 * o.nod, headY: 6 * o.nod, e: { mouth: "smile", look: [-0.6, 0.4 + 0.3 * o.nod], lid: 0.35 + 0.4 * o.nod, turn: -0.5 }, arms: ["hip", "down"] }] } },
  S06: { set: "down", from: C_([-0.14, 1.52, 2.6], [-0.99, 1.56, 3.38], 1500), to: C_([-0.2, 1.52, 2.7], [-0.99, 1.57, 3.4], 1750), o: { mode: "night", ring: 1, amt: 0.42 } },
  // she comes off the last stair and takes two steps to the phone (the camera stands by the phone, looking back down the hall)
  S06b: { set: "down", from: C_([-0.82, 1.55, 4.5], [0.5, 1.72, 2.6], 1250), to: C_([-0.8, 1.55, 4.45], [-0.05, 1.5, 2.9], 1380), o: { mode: "night", ring: 1, jennieAt: [0, 1], people: (u, t, o) => { const a = o.jennieAt, P = [[0.8, 0.2, 2.74], [0.74, 0, 2.36], [0.2, 0, 2.7], [-0.36, 0, 3.3]], q = clamp(a) * 3, i = Math.min(2, Math.floor(q)), f = q - i, p0 = lerp3(P[i], P[i + 1], f), pos = [p0[0], p0[1] + 0.035 * Math.abs(Math.sin(q * PI * 1.5)), p0[2]]; return [{ who: "jennie", wear: "robe", noShadow: true, pos, walk: 0.25 + q * 0.5, pose: "walk", tilt: 2 * Math.sin(q * PI), e: { brow: -0.3, look: [-0.6, 0.1], lid: 0.4, mouth: "line" }, lo: 0.85 }]; } } },
  S07: { set: "down", from: C_([0.25, 1.47, 2.6], [-0.6, 1.4, 3.72], 2000), to: C_([0.21, 1.47, 2.7], [-0.6, 1.42, 3.72], 2400), o: { mode: "night", recv: false, noNewel: true, people: (u, t, o, K) => { const a = ease(ramp(u, 0.22, 0.36)), b = ease(ramp(u, 0.6, 0.72)), sh = b * Math.sin(t * 9) * 0.5; return [jennieAtPhone(K, t, { onHook: false, grip: a, tense: b, clutch: b, tilt: -5 + 9 * a - 3 * b + sh, e: o.e || { brow: -0.1 - 0.5 * a - 0.3 * b, mouth: b > 0.5 ? "tight" : "line", look: [0.5 - 0.9 * a + 0.5 * b, 0.2 - 0.3 * b], lid: 0.3 - 0.2 * b, shock: 0.5 * b } })]; } } },
  S08a: { set: "down", from: C_([0.72, 1.45, 0.15], [-1.0, 1.05, 2.0], 800), to: C_([0.6, 1.4, 0.4], [-1.0, 1.08, 2.1], 900), o: { mode: "night", lamp: 1, lampP: 1.25, amt: 0.5 } },
  S08b: { set: "down", from: C_([-2.75, 1.35, 2.1], [-2.3, 1.4, 4.6], 900), to: C_([-2.5, 1.38, 2.85], [-2.3, 1.42, 4.6], 1020), o: { mode: "night", curtain: 0.9, wind: 0.15, toys: TOYS5 } },
  S08c: { set: "latchClose", o: { cam: (u) => ({ x: lerp(600, 620, u), y: 980, z: lerp(0.92, 1.12, u) }), gap: (u, t) => 0.8 + 0.14 * Math.sin(t * 1.7) + 0.05 * Math.sin(t * 4.3), bolt: 0 } },
  S09: { set: "latchClose", o: { cam: (u) => ({ x: 620, y: 980, z: lerp(1.12, 1.2, u) }), hand: (u) => ramp(u, 0, 0.2) * (1 - ramp(u, 0.8, 1)), gap: (u) => 0.8 * (1 - ease(ramp(u, 0.16, 0.4))), bolt: (u) => ease(ramp(u, 0.46, 0.7)) } },
  S10: { set: "bed", from: C_([0.75, 1.95, 0.7], [-0.55, 0.74, 2.9], 2050), to: C_([0.55, 1.8, 0.95], [-0.58, 0.76, 2.9], 2450), o: { up: (u) => 0.52 * (1 - ease(ramp(u, 0.04, 0.55))), e: (u, t) => ({ lid: 0.3, look: [0.3, -0.4 + 0.2 * Math.sin(t * 0.7)], mouth: "line", brow: -0.2 }) } },
  S11a: { set: "house", from: C_([-3.0, 6.5, -6.2], [0.6, 6.2, 1.5], 950), to: C_([-1.2, 6.3, -5.6], [1.2, 6.0, 1.2], 1120), o: { state: "calm", ball: (u) => (u < 0.04 ? null : u < 0.2 ? -(0.2 - u) / 0.16 * 0.4 : (u - 0.2) / 0.8) } },
  S11b: { set: "bed", from: C_([-0.42, 1.44, 2.02], [-0.68, 0.84, 2.8], 2000), to: C_([-0.46, 1.4, 2.08], [-0.68, 0.85, 2.8], 2300), o: { eyes: (u) => (u < 0.12 ? 0 : 1), e: (u, t, o) => ((o.eyes ?? 1) < 0.5 ? { blink: 1, mouth: "line" } : { blink: 0, shock: 0.75, brow: -0.6, look: [0.1 + 0.5 * Math.sin(t * 2.2), -0.7], mouth: "line" }) } },
  S12: { set: "bed", from: C_([-0.46, 1.4, 2.08], [-0.68, 0.85, 2.8], 2300), to: C_([-0.5, 1.36, 2.16], [-0.68, 0.84, 2.8], 2800), o: { eyes: (u) => 1 - ease(ramp(u, 0.3, 0.8)), e: (u, t, o) => ((o.eyes ?? 0) < 0.08 ? { blink: 1, mouth: "line", brow: -0.3 } : { blink: 0, lid: lerp(0.95, 0.3, o.eyes), look: [0, -0.5 * o.eyes], brow: -0.3, mouth: "line" }) } },
  S13: { set: "bed", from: C_([-1.4, 1.5, 0.4], [1.0, 0.75, 3.3], 760), to: C_([-1.25, 1.42, 0.62], [0.72, 0.74, 3.3], 800), o: { smoke: [0.3, 1], up: (u) => ramp(u, 0.42, 0.74), e: (u, t, o) => (u > 0.42 ? { shock: 0.8, brow: -0.8, mouth: "o", look: [0.7, 0.2], blink: 0 } : { blink: 1 }) } },
  S14a: { set: "house", from: C_([0.5, 1.2, -8.6], [0, 1.75, -2], 900), to: C_([0.4, 1.4, -9.0], [0, 1.8, -2.2], 940), o: { state: "fire", burn: 1, run: [0, 1], people: (u, t, o) => { const r = o.run, M = figGeo("marion", 770); return [
    { who: "georgeJr", tilt: 3 * Math.sin(t * 2.3), pos: [1.55, 0, -4.7], fire: 0.5, e: famE(t, 1) },
    { who: "john", tilt: 3 * Math.sin(t * 2.0 + 1), pos: [-1.75, 0, -4.4], fire: 0.5, e: famE(t, 2) },
    { who: "marion", wear: "night", tilt: 2.5 * Math.sin(t * 2.6 + 2), pos: [-0.75, 0, -5.3], fire: 0.5, e: famE(t, 3), arms: [{ to: [-30, M.shY + 120], elbow: [-110, M.shY + 150], pose: "grip" }, { to: [40, M.shY + 170], elbow: [112, M.shY + 160], pose: "grip" }], front: babyBundle(M.shY) },
    { who: "jennie", wear: "robe", pos: [0.75, 0, -5.7], fire: 0.6, e: { ...famE(t, 4), look: [0, -0.9] }, back: false, tilt: -8, arms: ["down", { to: [150, figGeo("jennie").shY - 60], elbow: [170, figGeo("jennie").shY + 120], pose: "open" }] },
    { who: "george", wear: "night", pos: [-0.1, 0, -3.6], back: true, fire: 0.5, shoe: "bare" }]; } } },
  S14b: { set: "down", from: C_([-0.4, 0.6, 1.1], [0.5, 1.5, 3.9], 760), to: C_([-0.28, 1.2, 1.55], [0.5, 2.4, 4.3], 820), o: { mode: "fire", flame: 1, smoke: 1 } },
  S15: { set: "house", from: C_([8.7, 1.5, -2.6], [5, 1.6, 0.4], 800), to: C_([8.2, 1.62, 1.9], [5, 1.95, 1.84], 1000), o: { state: "fire", burn: 1, pat: (u, t) => (u < 0.7 ? 0 : 0.5 + 0.5 * Math.sin((u - 0.7) * 40)), people: (u, t, o) => { const r = ease(ramp(u, 0, 0.46)), z = lerp(0.35, 1.84, r), x = lerp(5.72, 5.4, ease(ramp(u, 0.3, 0.5))), q = ease(ramp(u, 0.46, 0.64)), p = o.pat, rc = Math.sin(PI * ramp(u, 0.72, 0.9)), A = (zz, y1, qq) => lerp3([x + (zz < 1.84 ? 0.02 : -0.02), 0.86, zz < 1.84 ? z - 0.2 : z + 0.2], [5.02, y1, zz], qq); return [{ who: "george", wear: "night", back: true, pos: [x, 0, z], shoe: "bare", pose: r < 1 ? "walk" : "stand", walk: r < 1 ? u * 5 : 0, fire: 0.5, lit: 0.95, breath: 1, tilt: -6 * q, armsW: q <= 0 ? null : [A(1.62, 1.5, q), A(2.06, 1.66 - 0.2 * ramp(u, 0.8, 0.9), q * (1 - 0.6 * rc))], armsPose: ["palm", "palm"], armsBend: lerp(0.34, 0.08, q) }]; } } },
  S16: { set: "house", from: C_([10.6, 4.4, -13.6], [11.9, 0.9, -3], 880), to: C_([11.2, 4.0, -12.6], [11.9, 1.0, -3], 960), o: { state: "fire", burn: 1, people: (u, t) => [{ who: "george", wear: "night", back: true, pos: lerp3([7.6, 0, -7.4], [8.6, 0, -5.4], ease(u)), pose: "walk", walk: u * 4.5, shoe: "bare", fire: 0.5, breath: 1 }] } },
  S16b: { set: "starterClose", o: { truck: 0, cam: (u) => ({ x: lerp(600, 680, u), y: lerp(1060, 1120, u), z: lerp(1.0, 1.16, u) }), press: (u) => ease(ramp(u, 0.08, 0.22)) * (1 - ease(ramp(u, 0.82, 0.96))), crank: (u) => ramp(u, 0.22, 0.3), stall: (u) => ease(ramp(u, 0.66, 0.84)) } },
  S16c: { set: "starterClose", o: { truck: 1, cam: (u) => ({ x: lerp(480, 400, u), y: lerp(1060, 1120, u), z: lerp(1.0, 1.16, u) }), press: (u) => ease(ramp(u, 0.06, 0.2)) * (1 - ease(ramp(u, 0.84, 0.97))), crank: (u) => ramp(u, 0.2, 0.28), stall: (u) => ease(ramp(u, 0.6, 0.8)) } },
  S17: { set: "climbClose", o: { cam: (u) => ({ x: 540, y: lerp(850, 560, ease(ramp(u, 0.14, 0.46))), z: lerp(1, 1.08, u) }), climb: (u) => ramp(u, 0.02, 0.44), punch: (u) => ramp(u, 0.42, 0.84) } },
  S18: { set: "barrelClose", o: { cam: (u) => ({ x: 540, y: lerp(880, 1030, u), z: lerp(1, 1.24, u) }), knock: (u) => 0.3 + u * 2.55 } },
  S19: { set: "house", from: C_([-4.4, 1.5, -7.8], [0.6, 2.2, 3], 800), to: C_([-3.4, 1.55, -7.2], [0.9, 2.3, 3], 850), o: { state: "ash", fireTruck: (u) => ramp(u, 0.02, 0.8), people: (u, t) => [{ who: "jennie", wear: "coat", back: true, pos: [-2.9, 0, -5.6], breath: 0.8, e: { turn: 0.9 * ease(ramp(u, 0.2, 0.5)) + 0.001 }, tilt: 3 + 4 * ease(ramp(u, 0.2, 0.5)) }] } },
  S20: { set: "ashClose", o: { cam: (u) => ({ x: lerp(520, 600, u), y: lerp(1220, 1040, u), z: lerp(1, 1.22, u) }), sift: 1, scoop: (u) => u } },
  S21: { set: "poleClose", o: { swing: 0.35, cam: (u) => { const a = ease(ramp(u, 0, 0.5)), b = ease(ramp(u, 0.45, 1)); return { x: lerp(lerp(640, 760, a), 892, b), y: lerp(lerp(1350, -60, a), 520, b), z: lerp(lerp(1, 1.2, a), 3.4, b) }; } } },
  S22: { set: "house", from: C_([8.8, 1.6, -11.6], [2.4, 1.9, -3], 840), to: C_([7.8, 1.6, -10.4], [2.5, 1.8, -3], 920), o: { state: "oct", ladder: true, walk: [0, 1], people: (u, t, o) => [{ who: "george", wear: "day", pos: [0.4, 0, -2.6], e: { brow: -0.4, look: [0.6, 0], mouth: "line" }, arms: ["hip", "down"] }, { who: "man", back: true, pos: runAt([7.4, 0, -7.6], [4.6, 0, -4.6], o.walk), pose: "walk", walk: o.walk * 2.5 }] } },
  S23: { set: "house", from: C_([3.0, 1.56, -8.9], [2.72, 1.4, -5.3], 1000), to: C_([2.95, 1.58, -8.4], [2.76, 1.44, -5.3], 1220), o: { state: "oct", point: (u) => ease(ramp(u, 0.2, 0.44)), talk: 1, people: (u, t, o) => { const pt = o.point, wag = pt > 0.9 ? 8 * Math.sin(t * 7) : 0, back = ease(ramp(u, 0.4, 0.6)); return [{ who: "george", wear: "day", side: 1, pos: [2.05 - 0.1 * back, 0, -5.2], lit: 0.95, tilt: -1 - 3 * back, nod: -6 * back, brow: 1 }, { who: "man", side: -1, pos: [3.4, 0, -5.2], lit: 0.98, tilt: 3, talk: Math.sin(t * 9) > 0.1 ? 1 : 0, near: { to: [lerp(40, 270, pt), lerp(-340, -790, pt) + wag], pose: "point" } }]; } } },
  S24: { set: "house", from: C_([-6.2, 1.55, -15.2], [-6.9, 1.62, -11], 1500), to: C_([2.6, 1.55, -15.2], [1.9, 1.62, -11], 1560), o: { state: "fire", burn: 1, car: (u) => (lerp(-6.2, 2.6, u) - 0.1 + 0.5 * u + 9.5 * ramp(u, 0.56, 1) ** 2 + 16) / 32, faces: 1 } },
  S25: { set: "kitchenClose", o: { cam: (u) => ({ x: lerp(540, 552, u), y: lerp(930, 985, u), z: lerp(1, 1.13, u) }), turn: (u) => ease(ramp(u, 0.05, 0.2)), open: (u) => ramp(u, 0.22, 0.5), slide: (u) => ramp(u, 0.52, 0.95) } },
  S26: { set: "photoClose", o: { cam: (u) => ({ x: 540, y: lerp(900, 850, u), z: lerp(1, 1.3, u) }), flip: (u) => ease(ramp(u, 0.42, 0.6)) } },
  S27d: { set: "detectiveClose", o: { cam: (u) => ({ x: lerp(520, 1060, ease(ramp(u, 0.36, 1))), y: 980, z: 1.15 }), read: (u) => ease(ramp(u, 0, 0.1)), tuck: (u) => ease(ramp(u, 0.18, 0.4)), go: (u) => ramp(u, 0.42, 1) } },
  S27: { set: "photoClose", o: { alone: 1, cam: (u) => { const a = 1 - (1 - u) ** 2; return { x: lerp(540, 538, a), y: lerp(870, 800, a), z: lerp(1.2, 1.62, a) }; }, flip: 0 } },
  // second framings for the first ten seconds (a new angle every <= 2.5 s)
  S02b: { set: "down", from: C_([-0.2, 0.62, 1.95], [0.5, 0.34, 2.72], 1600), to: C_([-0.08, 0.52, 2.08], [0.5, 0.33, 2.72], 1900), o: { mode: "fire", flame: [0.12, 0.7], smoke: 0.6, sparks: 1.6, truck: true, noNewel: true, footFlame: false } },
  S03b: { set: "house", from: C_([-0.72, 2.05, -5.55], [-0.9, 1.5, -6.6], 2300), to: C_([-0.76, 2.0, -5.68], [-0.9, 1.53, -6.6], 2650), o: { state: "fire", burn: 1, people: (u, t) => { const G = figGeo("george", 835), yv = 0.5 + 0.5 * Math.sin(t * 2 * PI * 1.4), sh = 9 * yv, yell = yv > 0.22; return [{ who: "george", wear: "night", pos: [-0.9, 0, -6.6], breath: 1, breathX: 0, breathY: -150, breathDX: 20, fire: 1, fireFrom: 0.5, flick: 0.8 + 0.2 * flick(t * 1.6, 1), lit: 1, tilt: 3 * Math.sin(t * 2.2), headY: -6 * yv, armsOver: true, e: { mouth: yell ? "open" : "o", shock: yell ? 0.6 : 0.3, brow: -0.9, look: [0.1, -0.9], fire: 1, loose: 1 }, arms: [{ to: [-G.hw * (1.0 + 0.1 * yv), G.hc + G.hh * 1.0 - sh], elbow: [-176 - 34 * yv, G.shY + 104 - 22 * yv], pose: "cup" }, { to: [G.hw * (1.0 + 0.1 * yv), G.hc + G.hh * 1.0 - sh], elbow: [176 + 34 * yv, G.shY + 104 - 22 * yv], pose: "cup" }] }]; } } },
  S04b: { set: "down", from: C_([-3.3, 0.78, 1.5], [-3.4, 0.74, 2.75], 1700), to: C_([-3.36, 0.76, 1.62], [-3.4, 0.76, 2.75], 1950), o: { mode: "eve", toys: TOYS5, lift: (u, t) => 1 - 0.1 * (0.5 + 0.5 * Math.sin(t * 5)), people: (u, t, o, K) => eveKids(u, t, { give: 2, lift: o.lift, grin: 1 }, K) } },
  S27m: { set: "down", from: C_([-2.62, 0.72, 1.25], [-2.7, 0.608, 2.3], 2745), to: C_([-2.62, 0.72, 1.25], [-2.7, 0.64, 2.3], 1800), o: { mode: "eve", toys: TOYS5, people: (u, t, o, K) => eveKids(1, t, { give: 2, lift: 1, grin: 1 }, K) } },
};
export const SHOT_IDS = Object.keys(CAMS);
const SETS = { down: down3, bed: bed3, house: house3 };
const CLOSE = { truckClose, starterClose, climbClose, barrelClose, ashClose, poleClose, kitchenClose, photoClose, detectiveClose, latchClose, lineup };
const preset = (id, which) => CAMS[which ? id + which : id] || null;
// a preset's camera at u (0..1, straight lerp: the builder eases u)
export function shotCam(id, u = 0, which = null) { const P = preset(id, which); if (P && P.camAt) { const c = P.camAt(u); return mkCam(c.C, c.T, c.f3 || 800); } if (!P || !P.from) return null; const A = P.from, B = P.to || P.from; return mkCam(lerp3(A.C, B.C, u), lerp3(A.T, B.T, u), lerp(A.f3, B.f3, u)); }
// render any preset at u with option overrides: the builder's one-liner. t = the time used for life (blinks, flames, smoke).
// shot("S08", u, t, {}, "a") === shot("S08a", u, t). over.cam = { C, T, f3 } (3D sets) / { x, y, z } (close-ups) replaces the camera.
export function shot(id, u = 0, t = 0, over = {}, which = null) {
  setTime(t); const P = preset(id, which); if (!P) throw new Error(`crime-sodder: no preset ${id}${which || ""}`);
  const o = { ...(P.o || {}), ...over }, oo = { u, t }, close = CLOSE[P.set], K = close ? null : over.cam ? mkCam(over.cam.C, over.cam.T, over.cam.f3 || 800) : shotCam(id, u, which);
  const late = ["people", "edgeHand", "e"], keys = Object.keys(o).sort((a, b) => late.indexOf(a) - late.indexOf(b));   // people / e last: they may read the other resolved options
  for (const k of keys) { const v = o[k]; oo[k] = typeof v === "function" ? v(u, t, oo, K) : Array.isArray(v) && v.length === 2 && typeof v[0] === "number" && typeof v[1] === "number" && k !== "look" ? lerp(v[0], v[1], u) : v; }
  return close ? close(t, oo) : SETS[P.set](K, t, oo);
}
export const SD = { shot, shotCam, CAMS, SHOT_IDS, MODES, DOWN, BED, HOUSE, cast, head, fig, lineup, setTime };
