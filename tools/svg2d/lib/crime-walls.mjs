// SomeOnesCrime ep 5, "The boy in the walls" (Pepperell, Massachusetts, autumn-December 1986): set + prop + people design
// in the old-cel look (Opus design, 30 Nov 2026). Brief: storyboards/series/crime/walls/SHOTS.md (sets 1-13, shots S1-S22).
// Kit: ./oldcel.mjs (ink) + ./oldcel3d.mjs (pinhole 3D) + ./crime-hk-rooms.mjs (lit-room kit: light bands, litPlane, boards,
// decals, dust) + ./crime-watcher.mjs (leafBlob) + the channel cat (../channel/someonescrime/hosts.mjs) + ./limbs.mjs
// (attachedArm: EVERY hand in this file is drawn through it, from a shoulder point or a frame edge).
// Every 3D set is fn(K, t, o) -> SVG for camera K = mkCam(C, T, f3); every close-up is fn(t, o) -> SVG in frame px
// (1080 x 1920). Deterministic: seeds + h2() hashes + t only (no Math.random, no wall clock). NO LETTERING ANYWHERE except the one
// approved by Jonny: S16's ketchup message (ketchupSmear: "I'M STILL / HERE. / COME / FIND ME."). The TV shows colour bars
// / a blurred picture, cereal boxes, posters, the calendar and photos are plain. v3 life: setTime(t) (shot/lineup set it)
// drives blinks, breathing, eye darts, head + hair sway per person (idle(seed)); sets: curtains, motes, flicker, steam, static.
// Night = deep blue (MODES.night.dark) with warm night-light / lamp pools, never black; the danger colour (the gap) is
// WL.gap, a deep plum.
//
// PEOPLE (cards, design px, feet at y 0, MPP = 0.0021 m/px; person() rig: shoes on the floor -> legs -> torso -> neck ->
// head; arms only via arm() = limbs.attachedArm from the shoulder points). father / older (15) / younger (~12) / boy (17) /
// officer (o): pose "stand" | "walk" | "run" | "sit" | "up" (backing away, hands up, palms out) | "hold" | "reach" |
// "drop" (falling, arms up) | "lap"; back (seen from behind), walk (phase), e { look, blink, lid, mouth "line" | "smile" |
// "o" | "open" | "tight", brow -1..1, shock }, reach [x, y] card px (or reachW, a world point, in a set's people list) +
// reachSide 0 (screen-left arm) | 1, night (girls in pyjamas), dark (silhouette 0..1). Holds: holdHatchet("boy") (both
// hands on the handle, the red mark below the lower hand), holdBox(who), holdTorch(who). inBed({ who: [{ kind, x, e }],
// torch, photo }) = girls in bed under the quilt (the body cut by the covers). In a set: o.people = [{ who, pos, ...,
// hatchet: {}, box: true, torch: 1 }].
// PROPS (design px): hatchet (grip 0,0; red paint band = THE PLANT), pegboard ({ hatchet: false } = the hook EMPTY),
// tvScreen, torch, revolver, momPhoto, schoolPhotos, poster, wallPhone, toaster, cereal, toastPlate, mug, nightLight,
// tableLamp, cardboardBox, jarRow, toilet ({ up }), macrame, mailbox, maple, witnessCat, vent ({ pale }), fridgeInside,
// ketchupSmear, teddy, policeCar.
//
// WORLDS (metres, x right, y up, z forward/into the room; each set has its own world, see the block above each set):
//   BED (bedroom3)  x -2..2, z 0..3.6: back wall = older's bed | night-light | THE CLOSET (x -0.85..-0.1, door hinged at
//                   the right jamb, gap at the left) | dresser + lamp | younger's bed. Left wall: the knot hole + crack.
//                   Right wall: the window. Front wall: the hall door (x -1.35..-0.55); the hall z < 0.
//   KIT (kitchen3)  x -2..2, z 0..4: counter + sink + window (cat outside on the porch roof) at the back, fridge back-right,
//                   table centre, the mother's photo + THE VENT on the left wall, the phone on the right wall.
//   LIV (living3)   x -2.4..2.4, z 0..4.2: TV at the back, plaid sofa left, ketchup smear on the right wall (LIV.smear).
//   BATH (bathroom3) x -1..1, z 0..2.4: the toilet at the back.  CEL (cellar3) x -2.5..2.5, z 0..4: bench + THE PEGBOARD.
//   HALL (hall3)    up: x -0.7..0.7, z 0..6 (switch, girls' door, ceiling hatch, banister); down ("entry"): the front
//                   door at z 0 (porch + snow outside, the camera may start out there), cellar door, stairs.
//   HOUSE (house3)  the colonial outside: facade z 0 (street at z < -16), the girls' window on the right side wall x 5.
//   court3 (courthouse door), ranch3 (the next-town house at dusk), walls3 (the cutaway between the walls).
// Close-ups: boyClose (S10 THE MOMENT), markClose (S10b, the red mark), panelClose (S17), lineup (design sheet).
//
// SHOTS: CAMS[id] = { set, from: { C, T, f3 }, to, o }; shot(id, u, t, over, which) draws shot id at camera progress u
// (0..1, linear: ease it in the board) and time t (life: smoke, torches, breath); over = option overrides (a [a, b]
// number pair is lerped by u, a function (u, t) -> value is called; over.cam = { C, T, f3 } replaces the camera).
// shot("S05", u, t, {}, "c") is shot("S05c", u, t). Override keys per shot (defaults keyed on u / t):
//   S01  bedroom night: closet (0..1 of 90 deg; default 0.2 + 60 px at t 0.4-0.9), boy { pos, e, gl, ang, gy, gx } (his eye slides
//        to her at t 0.4-0.9), fgGirl { x, y, sc, e } (her face in the near foreground, frame px), lift [world pts] (grade lifted)
//   S02  knot (0 light .. 1 dark; default dark for u 0.42..0.78), sleepers
//   S03  kitchen day: insert ("toastClose" = the close-up of his hands scraping the toast over the sink; default for u < 0.3,
//        null = the wide), people (father at the counter, girls at the table; they laugh after u 0.32), smoke, cat
//   S04  pale (0..1 = the pass of a pale shape sliding left to right behind the slats, seen only through the slits; 0 and 1 = gone; default ramp(u, 0.5, 0.82))
//   S05a channel (0 bars .. 1 picture; default flips at u 0.5)   S05b fridge (0..1 open), gap (1 = food gone + crumbs)
//   S05c seat (1 up)   S05d hatchetBack (false = THE EMPTY HOOK)
//   S06  dust (0..1 plaster dust from the crack; default on at u > 0.55), dustAt (absolute t: dust ramps in over 0.35 s, wins over dust), crack, sleepers { older, younger }
//   S07  sleepers { together, older, younger, torch, photo }, nightLight (0..1 night-light strength; S07 default 0.3)
//   S08  hall up: light (1 on .. 0 off; default off at u 0.7), hatch (0..1 crack), girlsDoor, people (father at the switch)
//   S09  bedroom eve: closet (default opens from u 0.45), people (father's hand on the knob: reachW = knob(closet)), boy
//   S10  boyClose: swing (0 = 10 cm open .. 1; linear over u 0..0.24, eased inside), zoom (0.62 door .. 1 close-up .. 1.08 his half step; push 0..1
//        still works), rise (0..1 hatchet up 12 cm, u 0.82..1), look (his eyes, -1..1)
//   S10b markClose: push      S11 over the boy's shoulder: people (back off as a group, no stepping legs), door, hallLight,
//        fg ({ blur, back: { x, y } } his head + shoulders hide their legs; hatchet false drops the hatchet arm)
//   S12a door (0..0.48 open; shut by u 0.24), people (his back to us, both palms on the leaf; a push on each knob turn),
//        hallBoy, knobTurn (0..1; twice, u 0.52-0.91)
//   S12b house night snow: camAt = escapeCam(u): sill + drop out of frame (u < ESC.cut 0.42), then a cut to high + wide behind
//        her running knee-deep in snow to the neighbour's lit back door; people = [escapeAt(u)], runPrints, sash, chimney
//   S13  entry torch: police (0..1 blue light), front (door open), torches [{ pos, at }] (sweep with t), people, porchPeople
//   S14  bedroom torch: closet 1, emptyCloset, smear, torches, torchAt, closetLit
//   S15  house snowday: people (father + officer, boxes on their forearms), prints, curtain (0..1; drops shut at u 0.6)
//   S16  living eve: smear (1/true = the whole message, already there; <1 writes it word by word), msgLight (0..1: the lamp light
//        comes up on it), drip (0..1)     S17 panelClose: act (0..1 the whole beat; preset = u), reach (0..1 the pull when act
//        is absent), push; panel is ignored now (the hole is open from the start)
//   S18  walls: (camera only; a knot hole shows the girls' room)     S19 court: door (0.5 open .. 0 shut)     S20 ranch: win (1 lit .. 0 dark; off at u 0.6)
//   S21  bedroom day, stripped, knot (camAt: wide on both bare beds, then the push to the knot from u 0.38)     S22 bedroom night, stripped, closet 0.2, emptyCloset (S01's camera + gap, empty)
import { PAL, n, lerp, clamp, mix, rng, pp, ell, g, ink, fine, shape, poly, tube, dots, dashRow, glint, setInk, eye } from "./oldcel.mjs";
import { mkCam, toCam, scrK, proj, P3, L3, onScr, pth, h2, cen, vsub, vdot, vnorm, vadd, vcross, face3, card } from "./oldcel3d.mjs";
import * as R from "./crime-hk-rooms.mjs";
import { leafBlob } from "./crime-watcher.mjs";
import { cat as hostCat } from "../channel/someonescrime/hosts.mjs";
import { attachedArm } from "./limbs.mjs";
export { mkCam };
PAL.ink = "#231a2a";   // this episode: a cool plum-black ink (process-local, set after the imports so it wins)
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

// ================================================================ colour script
// Fall day = warm amber light, orange maples. Night = deep blue + warm night-light / lamp pools (never black). December =
// snow, cold blue-white outside, warm yellow windows. Torches = white beams in the blue. Danger = the gap, deep plum.
export const WL = {
  gap: "#1a0d1a", gapHi: "#2c1630",
  paper: "#efe2c2", paperB: "#dfe6f0", flower: "#b8506a", leaf: "#5a7a4a", pine: "#c98f55", pineD: "#a8703e", trim: "#f2ead8", ceil: "#efe8d8",
  floor: "#b47c4a", floorD: "#8f5c34", harvest: "#d6a032", clap: "#eeeae0", shutter: "#2f4a38", roof: "#5e5f6a", brick: "#9a4a3a", snow: "#f4f6fc", snowS: "#b9c6e6",
  skin: "#f2c0a0", skinS: "#d49880",
  cast: { flF: "#9a3a2c", plF: "#3a1a18", jeans: "#4a5a84", sweat: "#b0607a", pjO: "#7f9ed4", pjY: "#f0b8c8", flB: "#5c6a48", plB: "#2a2e22", blue: "#1f2b52", blueS: "#141c38", hairF: "#6a4a30", hairO: "#6a3e24", hairY: "#8a5a32", hairB: "#241c22" },
};
const SK = WL.skin, CA = WL.cast;
export const MODES = {
  day: { hot: "#fff0c8", dark: "#6a4c48", amb: 0.1, grade: "#7a6a8a", amt: 0.08, glow: "#ffd08a" },
  night: { hot: "#ffd890", dark: "#28356e", amb: 0.05, grade: "#4a5cb0", amt: 0.58, glow: "#ffb35a" },
  eve: { hot: "#ffcf86", dark: "#3e3a74", amb: 0.06, grade: "#5a4c90", amt: 0.32, glow: "#ffb35a" },
  torch: { hot: "#f2f4ff", dark: "#24306a", amb: 0.05, grade: "#3c4ca8", amt: 0.58, glow: "#dfe6ff" },
  snowday: { hot: "#ffffff", dark: "#6a7298", amb: 0.14, grade: "#8a94c0", amt: 0.06, glow: "#ffffff" },
  dusk: { hot: "#ffc89a", dark: "#3a3670", amb: 0.1, grade: "#5a4a8a", amt: 0.22, glow: "#ffb35a" },
};

// ================================================================ shared 3D helpers
let WID = 0, DEPTH = 0;
const uid = (p) => `wl${p}${WID++}`;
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
  return (dp ? `<path d="${dp}" fill="${o.col || WL.flower}" opacity="0.55" style="mix-blend-mode:multiply"/>` : "") + (dl ? `<path d="${dl}" fill="none" stroke="${o.leaf || WL.leaf}" stroke-width="${lw}" opacity="0.55"/>` : "");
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
    const sp = walls[i] || { col: WL.paper }, Fr = FrW(W); if (!seen(K, W, Fr.P(W.w / 2, 1.2))) return;
    for (const [a, b, c, d] of cutWall(W.w, y0, Y, sp.holes || [])) {
      const wh = sp.wain ? y0 + sp.wain.h : y0;
      if (sp.wain && c < wh) s += cover(K, Ls, Fr, a, b, c, Math.min(d, wh), sp.wain, 40000 + i * 31 + Math.round(a * 10));
      if (d > wh) s += cover(K, Ls, Fr, a, b, Math.max(c, wh), d, sp, 40100 + i * 31 + Math.round(a * 10));
      if (sp.wain && c < wh && d > wh) s += fq(K, Ls, [Fr.P(a, wh - 0.02, 0.02), Fr.P(b, wh - 0.02, 0.02), Fr.P(b, wh + 0.03, 0.02), Fr.P(a, wh + 0.03, 0.02)], W.n, sp.wain.rail || WL.pineD, 40200 + i, { w: 1.6 });
      if (c <= y0 + 0.01 && sp.skirt !== false) s += fq(K, Ls, [Fr.P(a, y0, 0.015), Fr.P(b, y0, 0.015), Fr.P(b, y0 + 0.1, 0.015), Fr.P(a, y0 + 0.1, 0.015)], W.n, sp.skirt || WL.trim, 40300 + i + a, { w: 1.6 });
    }
  });
  if (o.ceil !== false) s += R.litPlane(K, o.ceilLs || Ls, [[Rm.x0, Y, Rm.z0], [Rm.x1, Y, Rm.z0], [Rm.x1, Y, Rm.z1], [Rm.x0, Y, Rm.z1]], [0, -1, 0], o.ceil || WL.ceil, 40500, { w: 2.4 });
  const fl = o.floor || "boards", FP = [[Rm.x0, y0, Rm.z0], [Rm.x1, y0, Rm.z0], [Rm.x1, y0, Rm.z1], [Rm.x0, y0, Rm.z1]];
  if (fl === "boards") s += R.boards3(K, Ls, { x0: Rm.x0, x1: Rm.x1, z0: Rm.z0, z1: Rm.z1, y: y0, w: 0.11, ax: o.floorAx || "z", up: true, col: o.floorCol || WL.floor, colD: WL.floorD, seed: 40600, seg: 0.6, knots: true, edge: 1.3, gap: 0.003, gapCol: "#3a2216" });
  else { s += R.litPlane(K, Ls, FP, [0, 1, 0], o.floorCol || "#9a948a", 40610, { w: 2 }); if (fl === "lino") { const S = [], st = 0.3; for (let x = Rm.x0 + st; x < Rm.x1; x += st) S.push([[x, y0 + 0.002, Rm.z0], [x, y0 + 0.002, Rm.z1]]); for (let z = Rm.z0 + st; z < Rm.z1; z += st) S.push([[Rm.x0, y0 + 0.002, z], [Rm.x1, y0 + 0.002, z]]); s += segs3(K, S, "#5a4a3a", 0.006, 0.5); } if (fl === "tile") { const S = [], st = 0.12; for (let x = Rm.x0 + st; x < Rm.x1; x += st) S.push([[x, y0 + 0.002, Rm.z0], [x, y0 + 0.002, Rm.z1]]); for (let z = Rm.z0 + st; z < Rm.z1; z += st) S.push([[Rm.x0, y0 + 0.002, z], [Rm.x1, y0 + 0.002, z]]); s += segs3(K, S, "#ffffff", 0.004, 0.7); } }
  return s;
}
// a braided rag rug: concentric ovals on the floor
function ragRug(K, Ls, c, rx, rz, cols, seed = 40700) { let s = ""; const N = 7; for (let i = 0; i < N; i++) { const k = 1 - i / N, P = circ3([c[0], (c[1] || 0) + 0.006 + i * 0.0005, c[2]], [1, 0, 0], [0, 0, 1], rx * k, 26, rz * k); s += fq(K, Ls, P, [0, 1, 0], cols[i % cols.length], seed + i, { w: i ? 1.2 : 2.2, cull: false }); } return s; }
// a door / window casing round a hole in a wall frame
function casing(K, Ls, Fr, u0, u1, y0, y1, o = {}) {
  const c = o.col || WL.trim, t = o.t || 0.07, d = 0.02; let s = "";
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

// ================================================================ PEOPLE (cards, design px, feet at y 0, MPP metres per px)
export const MPP = 0.0021;
// an arm: ONLY limbs.mjs attachedArm (root = a shoulder point or a frame edge, the hand on the wrist), its ink thickened
// to the card's line weight. o: sleeve, skin, pose ("open" | "grip" | "palm" | "point"), scale (hand size), frame (true =
// drawn in frame px, not in a card), W, H
export function arm(root, hand, o = {}) {
  const r = typeof root === "object" && root.x != null ? root : null, len = r ? Math.hypot(hand.x - r.x, hand.y - r.y) : 400, k = clamp(o.scale ?? 0.2, 0.15, Math.max(0.15, len / 300));
  const s = attachedArm({ root, hand, scale: k, sleeve: o.sleeve || "#7a5a4a", skin: o.skin || SK, pose: o.pose || "open", look: "detailed", W: o.W ?? 1080, H: o.H ?? 1920 });
  const f = (o.inkW ?? 3.2) * (o.frame ? 1 : AK) / (3 * k);
  const out = s.replace(/stroke-width="([\d.]+)"/g, (_, v) => `stroke-width="${n(+v * f)}"`);
  return o.cap === "ball" ? out : out.replace(/(<circle [^>]*?) stroke="[^"]*" stroke-width="[^"]*"\/>/, "$1/>");
}
// a bent arm: the upper arm (a sleeve tube, shoulder -> elbow) + arm() from the elbow (the forearm + the hand). The hand is
// still only drawn by attachedArm, its root the elbow on the upper arm.
export function arm2(root, elbow, hand, o = {}) {
  const len = Math.hypot(hand.x - elbow.x, hand.y - elbow.y), k = clamp(o.scale ?? 0.2, 0.15, Math.max(0.15, len / 300)), w = 236 * k;
  return tube(pp(root.x, root.y, lerp(root.x, elbow.x, 0.55), lerp(root.y, elbow.y, 0.55), elbow.x, elbow.y), [w * 1.12, w * 1.04, w], o.sleeve || "#7a5a4a", { seed: o.seed || 51900, w: 3 }) + arm(elbow, hand, o);
}
// ---- IDLE LIFE (v3): deterministic, keyed on the shot time TT (shot() / lineup() set it from t). Per person (by seed):
// a blink every 3.1-4.6 s (4 frames), breathing (shoulders + head rise ~2 px), eye darts every 1.7 s, a slow head sway.
let TT = 0;
export const setTime = (t) => { TT = +t || 0; };
function idle(seed) {
  const p = 3.1 + 1.5 * h2(seed, 1), ph = h2(seed, 2) * p, k = Math.floor((TT + h2(seed, 4) * 2) / 1.7);
  return { blink: ((TT + ph) % p) < 0.13 ? 1 : 0, breath: Math.sin(2 * PI * TT / (3.4 + 0.8 * h2(seed, 3)) + seed), sway: Math.sin(TT * 1.1 + seed * 0.7), dart: [(h2(seed, k, 5) - 0.5) * 0.3, (h2(seed, k, 6) - 0.5) * 0.12] };
}
// a face's e with the idle life folded in (an explicit e.blink / o.still wins; the boy never blinks or darts: he stares)
const lifeE = (seed, e = {}, o = {}, stare = false) => { const L = idle(seed), lk = e.look || [0, 0]; if (o.still || stare) return { ...e, back: o.back, sway: stare ? 0.3 * L.sway : 0 }; return { ...e, back: o.back, blink: e.blink ?? L.blink, look: [lk[0] + L.dart[0], lk[1] + L.dart[1]], sway: L.sway }; };

// THE RIG. Shoes on the floor line -> legs -> hips -> torso -> neck -> head; arms only through arm() / arm2() from the
// shoulders (hanging arms bend a little at the elbow). o: bw (body width), bh (torso), legH, top (shirt colour), topS,
// plaid { a, b, gap }, legs, shoe, back, walk (phase, 0 = standing), stride (1 walk, 1.8 run), sit (seat height px),
// head (svg), hh (head half height), hs (head scale), arms [left, right]: "down" | "up" | "surrender" | "brace" | "hold" |
// "table" | "lap" | { to: [x, y], elbow?, bend?, pose }, sleeve, hand (hand scale), prop (svg over the torso, under the
// hands), front (svg over everything), dark (0..1), lean, knee (0..1 bent), headTilt, pockets (0 | 1 | 2 chest pockets),
// officer (tie, epaulettes, name bar, holster), dirt (the boy), pj (pyjama piping colour), still (no idle life)
export function person(o) {
  const { seed = 51000, bw = 110, bh = 300, legH = 330, top: shirt = "#8a3a2c", plaid = null, legs = CA.jeans, shoe = "#3a2a22", back = false, walk = 0, stride = 1, sit = 0, hh = 76, hs = 1 } = o;
  const L = idle(seed), br = o.still ? 0 : L.breath, kn = o.knee || 0, base = sit || legH * (1 - 0.12 * kn), top = -(base + bh) - br * 2.2, sho = bw * 0.58, sw = walk ? Math.sin(walk * 2 * PI) : 0, hip = bw * 0.5, waist = -base, tuck = !!o.belt;
  const shade = o.topS || mix(shirt, "#1a1440", 0.35), legD = mix(legs, "#0a0818", 0.4), legL = mix(legs, "#ffffff", 0.16);
  const plaidF = () => (plaid ? { id: uid("pl"), a: plaid.a, b: plaid.b, gap: plaid.gap || 40, x0: -500, x1: 500, y0: top - 200, y1: 200, cx: 0, cy: top } : undefined);
  let s = "";
  // legs: jeans / pyjama legs with an outer seam, knee creases, a hem; shoes with a sole and laces
  for (const sd of [-1, 1]) {
    let fx = sd * bw * 0.3, lift = 0;
    if (sit) { const kx = sd * bw * 0.44, ky = -sit + 40; fx = sd * bw * 0.42; s += tube(pp(sd * bw * 0.28, -sit - 10, kx, ky, fx, -30), [bw * 0.5, bw * 0.48, bw * 0.36], legs, { seed: seed + 10 + sd, w: 3.2 }) + shape(ell(kx, ky - 6, bw * 0.27, bw * 0.24, 10), legL, { seed: seed + 12 + sd, w: 2.6 }) + fine(pp(kx - bw * 0.12, ky + 16, kx, ky + 26, kx + bw * 0.12, ky + 16), { seed: seed + 13 + sd, w: 1.8, op: 0.6 }); }
    else {
      const st = sd * sw * bw * 0.4 * stride; lift = walk ? Math.max(0, -sd * sw) * 24 * stride : 0; fx = sd * bw * 0.3 + st;
      const kx = sd * bw * (0.3 + 0.22 * kn) + st * 0.5, ky = -base * 0.5 - lift * 0.5;
      s += tube(pp(sd * bw * 0.28, -base - 14, kx, ky, fx, -28 - lift), [bw * 0.5, bw * 0.42, bw * 0.34], legs, { seed: seed + 10 + sd, w: 3.2 });
      s += op_(shape(pp(kx + sd * bw * 0.04, ky - base * 0.3, kx + sd * bw * 0.2, ky - 10, fx + sd * bw * 0.16, -60 - lift, fx + sd * bw * 0.06, -60 - lift, kx + sd * bw * 0.04, ky), legD, { line: false }), 0.35);
      s += fine(pp(sd * bw * 0.48, -base + 30, kx + sd * bw * 0.19, ky, fx + sd * bw * 0.15, -52 - lift), { seed: seed + 14 + sd, w: 1.6, op: 0.45 });
      s += fine(pp(kx - bw * 0.1, ky - 8, kx, ky - 2, kx + bw * 0.1, ky - 10), { seed: seed + 15 + sd, w: 1.8, op: 0.55 }) + fine(pp(kx - bw * 0.08, ky + 10, kx + 2, ky + 15, kx + bw * 0.08, ky + 8), { seed: seed + 17 + sd, w: 1.6, op: 0.45 });
      s += poly(pp(fx - bw * 0.18, -66 - lift, fx + bw * 0.18, -66 - lift, fx + bw * 0.19, -44 - lift, fx - bw * 0.19, -44 - lift), legL, { seed: seed + 18 + sd, w: 2 });
    }
    const S0 = pp(fx - bw * 0.22, -40 - lift, fx + bw * 0.22, -40 - lift, fx + bw * 0.26 + sd * bw * 0.05, -6 - lift, fx + sd * bw * 0.06, 5 - lift, fx - bw * 0.26 + sd * bw * 0.05, -4 - lift);
    s += shape(S0, shoe, { seed: seed + 16 + sd, w: 3 }) + ink(pp(fx - bw * 0.25 + sd * bw * 0.05, -3 - lift, fx + sd * bw * 0.06, 4 - lift, fx + bw * 0.25 + sd * bw * 0.05, -4 - lift), { w: 5, col: mix(shoe, "#ffffff", 0.4) });
    if (!back) for (let i = 0; i < 3; i++) s += fine(pp(fx - bw * 0.07, -36 + i * 7 - lift, fx + bw * 0.07, -32 + i * 7 - lift), { w: 1.6, col: mix(shoe, "#ffffff", 0.55) });
  }
  // the hips: the jeans top (a belt sits on it), the fly, the pockets (back pockets from behind)
  if (tuck) { s += shape(pp(-hip * 1.04, waist - 6, hip * 1.04, waist - 6, hip * 1.06, waist + 60, hip * 0.5, waist + 90, 0, waist + 70, -hip * 0.5, waist + 90, -hip * 1.06, waist + 60), legs, { seed: seed + 19, line: false }) + ink(pp(-hip * 1.04, waist - 6, -hip * 1.06, waist + 60), { w: 3.2 }) + ink(pp(hip * 1.04, waist - 6, hip * 1.06, waist + 60), { w: 3.2 }) + op_(shape(pp(hip * 0.4, waist, hip * 1.04, waist, hip * 1.06, waist + 60, hip * 0.5, waist + 80), legD, { line: false }), 0.35);
    for (const sd of [-1, 1]) s += back ? poly(pp(sd * hip * 0.2, waist + 36, sd * hip * 0.8, waist + 36, sd * hip * 0.76, waist + 66, sd * hip * 0.24, waist + 66), mix(legs, "#000000", 0.12), { seed: seed + 9 + sd, w: 1.6 }) : fine(pp(sd * hip * 0.98, waist + 30, sd * hip * 0.6, waist + 44, sd * hip * 0.52, waist + 30), { w: 1.8, op: 0.6 });
    if (!back) s += fine(pp(4, waist + 30, 6, waist + 62), { w: 1.8, op: 0.55 }); }
  const tor = pp(-sho * 0.8, top, -sho - 4, top + 30, -bw * 0.54, top + bh * 0.28, -bw * 0.47, top + bh * 0.62, -hip, waist + (tuck ? 6 : 26), -hip * 1.03, waist + (tuck ? 16 : 52), hip * 1.03, waist + (tuck ? 16 : 52), hip, waist + (tuck ? 6 : 26), bw * 0.47, top + bh * 0.62, bw * 0.54, top + bh * 0.28, sho + 4, top + 30, sho * 0.8, top);
  const armSpec = o.arms || ["down", "down"], ak = bh * 0.84, hsc = o.hand ?? clamp(bw / 560, 0.15, 0.22), sleeve = o.sleeve || shirt;
  const arms = [-1, 1].map((sd, i) => {
    const a = armSpec[i], S0 = { x: sd * sho * 0.9, y: top + 30 }; let W_, pose = "open", E_ = null;
    if (a === "up") { W_ = { x: sd * (sho + ak * 0.42), y: top + 30 - ak * 0.78 }; pose = "palm"; }
    else if (a === "surrender") { E_ = { x: sd * (sho + ak * 0.36), y: top + ak * 0.42 }; W_ = { x: sd * (sho + ak * 0.3), y: top - ak * 0.02 }; pose = "palm"; }
    else if (a === "brace") { E_ = { x: sd * (sho + ak * 0.22), y: top + ak * 0.5 }; W_ = { x: sd * (bw * 0.66), y: top + ak * 0.98 }; pose = "palm"; }
    else if (a && a.elbow) { E_ = { x: a.elbow[0], y: a.elbow[1] }; W_ = { x: a.to[0], y: a.to[1] }; pose = a.pose || "open"; }
    else if (a === "hold") { W_ = { x: sd * bw * 0.24, y: top + bh * 0.52 }; pose = "grip"; }
    else if (a === "table") { W_ = { x: sd * bw * 0.42, y: top + bh * 0.66 }; pose = "grip"; }
    else if (a === "lap") { W_ = { x: sd * bw * 0.3, y: waist - 6 }; pose = "grip"; }
    else if (a && a.to) { W_ = { x: a.to[0], y: a.to[1] }; pose = a.pose || "open"; if (a.bend) { const dx = W_.x - S0.x, dy = W_.y - S0.y, L_ = Math.hypot(dx, dy) || 1; let px = -dy / L_, py = dx / L_; if (py < 0) { px = -px; py = -py; } E_ = { x: (S0.x + W_.x) / 2 + px * a.bend * L_, y: (S0.y + W_.y) / 2 + py * a.bend * L_ }; } }
    else { const lift_ = Math.abs(sw) * 14 * stride; E_ = { x: sd * (sho + 20), y: top + 30 + ak * 0.5 }; W_ = { x: sd * (sho + 12) - sd * 4, y: top + 30 + ak - lift_ }; pose = "open"; }
    const behind = (back && Math.abs(W_.x) < sho * 0.95) || (a === "down" || a == null || (!(a && (a.elbow || a.to)) && Math.abs(W_.x) >= sho && W_.y > top + 40 && a !== "surrender" && a !== "brace"));
    const ao = { sleeve, skin: o.sk || SK, pose, scale: hsc, seed: seed + 40 + sd };
    return { behind, sd, svg: E_ ? arm2(S0, E_, W_, ao) : arm(S0, W_, ao) };
  });
  for (const A of arms) if (A.behind) s += A.svg;
  // the neck (a shadow under the jaw), the torso with its shadow side, seams, folds, pockets, the tuck at the belt
  s += tube(pp(0, top + 36, 0, top - 28 - (o.neckUp || 0)), [bw * (o.neckW || 0.34), bw * (o.neckW || 0.34) * 0.9], o.sk || SK, { seed: seed + 20, w: 3 }) + op_(shape(pp(-bw * 0.15, top - 26, bw * 0.15, top - 26, bw * 0.13, top - 6, -bw * 0.13, top - 10), mix(o.sk || SK, "#7a3a50", 0.35), { line: false }), 0.55);
  s += shape(tor, shirt, { seed: seed + 21, jit: 2, w: 3.6, plaid: plaidF() });
  if (o.officer) s += shape(pp(-bw * 0.31, top + 16, -bw * 0.28, top - 18, -bw * 0.1, top - 12, bw * 0.1, top - 12, bw * 0.28, top - 18, bw * 0.31, top + 16), "#3a4c86", { seed: seed + 26, w: 2.6 });   // the shirt's stand collar round the neck
  s += op_(shape(pp(sho * 0.3, top, sho + 4, top + 30, bw * 0.54, top + bh * 0.28, bw * 0.47, top + bh * 0.62, hip, waist + (tuck ? 6 : 26), hip * 1.03, waist + (tuck ? 16 : 52), hip * 0.45, waist + (tuck ? 16 : 52), bw * 0.36, top + bh * 0.5), shade, { line: false }), 0.5);
  for (const sd of [-1, 1]) s += fine(pp(sd * bw * 0.5, top + bh * 0.33, sd * bw * 0.36, top + bh * 0.42), { w: 1.8, op: 0.5 }) + fine(pp(sd * bw * 0.44, waist - 34, sd * bw * 0.3, waist - 14, sd * bw * 0.36, waist + 4), { w: 1.8, op: 0.5 }) + fine(pp(sd * bw * 0.22, top + 2, sd * sho * 0.95, top + 26), { w: 1.6, op: 0.45 });
  if (!back) {
    s += fine(pp(bw * 0.05, top + 40, bw * 0.05, waist + (tuck ? 4 : 44)), { w: 1.8, op: 0.55 });
    for (let p = 0; p < (o.pockets || 0); p++) { const sd = p ? 1 : -1, x0 = sd * bw * 0.12, x1 = sd * bw * 0.38, y0 = top + bh * 0.2, y1 = top + bh * 0.38; s += poly(pp(x0, y0, x1, y0, x1, y1, (x0 + x1) / 2, y1 + 8, x0, y1), mix(shirt, "#000000", 0.08), { seed: seed + 60 + p, w: 2, plaid: plaidF() }) + poly(pp(x0 - sd * 2, y0 - 4, x1 + sd * 2, y0 - 4, x1 + sd * 2, y0 + 16, (x0 + x1) / 2, y0 + 24, x0 - sd * 2, y0 + 16), mix(shirt, "#ffffff", 0.05), { seed: seed + 62 + p, w: 2 }) + `<circle cx="${n((x0 + x1) / 2)}" cy="${n(y0 + 14)}" r="${n(bw * 0.028)}" fill="${o.buttons || "#e8e0d0"}"/>`; }
    if (o.buttons) for (let i = 0; i < 4; i++) s += `<circle cx="${n(bw * 0.05 + 6)}" cy="${n(top + 76 + i * bh * 0.17)}" r="${n(bw * 0.04)}" fill="${o.buttons}" stroke="${PAL.ink}" stroke-width="1"/>`;
    if (o.pj) { s += ink(pp(-bw * 0.47, waist - 8, 0, waist - 2, bw * 0.47, waist - 8), { w: 3, col: o.pj, op: 0.9 }); for (let i = 0; i < 3; i++) s += `<circle cx="${n(bw * 0.06)}" cy="${n(top + 70 + i * bh * 0.2)}" r="${n(bw * 0.035)}" fill="${o.pj}"/>`; }
    if (o.belt) s += poly(pp(-hip * 1.03, waist + 4, hip * 1.03, waist + 4, hip * 1.03, waist + 26, -hip * 1.03, waist + 26), o.belt, { seed: seed + 23, w: 2.4 }) + poly(pp(-14, waist + 2, 14, waist + 2, 14, waist + 28, -14, waist + 28), "#c9a64a", { seed: seed + 24, w: 1.8 }) + poly(pp(-8, waist + 8, 8, waist + 8, 8, waist + 22, -8, waist + 22), o.belt, { line: false }) + ink(pp(-hip, waist + 1, -hip * 0.5, waist - 4, 0, waist + 2, hip * 0.5, waist - 3, hip, waist + 1), { w: 2, col: shade, op: 0.7 });
    if (o.officer) {
      s += shape(pp(-9, top + 34, 9, top + 34, 13, top + bh * 0.58, 0, top + bh * 0.64, -13, top + bh * 0.58), "#111118", { seed: seed + 70, w: 2 }) + poly(pp(-10, top + 30, 10, top + 30, 8, top + 46, -8, top + 46), "#111118", { seed: seed + 71, w: 1.6 });
      for (const sd of [-1, 1]) s += poly(pp(sd * bw * 0.2, top + 1, sd * sho * 0.95, top + 22, sd * sho * 0.92, top + 34, sd * bw * 0.2, top + 13), mix(shirt, "#000000", 0.25), { seed: seed + 72 + sd, w: 1.8 }) + `<circle cx="${n(sd * bw * 0.26)}" cy="${n(top + 9)}" r="3.5" fill="#c9a64a"/>`;
      s += poly(pp(bw * 0.14, top + bh * 0.42, bw * 0.36, top + bh * 0.42, bw * 0.36, top + bh * 0.42 + 12, bw * 0.14, top + bh * 0.42 + 12), "#c8ccd4", { seed: seed + 75, w: 1.4 });
      s += shape(pp(-hip * 1.02, waist + 20, -hip * 0.62, waist + 20, -hip * 0.58, waist + 110, -hip * 0.78, waist + 122, -hip * 1.04, waist + 108), "#18140f", { seed: seed + 76, w: 2.4 }) + shape(pp(-hip * 0.98, waist + 4, -hip * 0.66, waist - 6, -hip * 0.62, waist + 22, -hip * 0.96, waist + 24), "#3a2c22", { seed: seed + 77, w: 2 }) + `<circle cx="${n(-hip * 0.8)}" cy="${n(waist + 60)}" r="4" fill="#8a8e96"/>`;
      s += fine(pp(-bw * 0.3, top + bh * 0.66, -bw * 0.18, top + bh * 0.72), { w: 1.6, op: 0.5 }) + fine(pp(bw * 0.3, top + bh * 0.7, bw * 0.2, top + bh * 0.76), { w: 1.6, op: 0.5 });
    }
  } else s += fine(pp(0, top + 20, 2, waist + 30), { seed: seed + 25, w: 2, op: 0.4 }) + fine(pp(-bw * 0.45, top + bh * 0.18, 0, top + bh * 0.22, bw * 0.45, top + bh * 0.18), { w: 1.8, op: 0.45 }) + (o.officer && o.belt ? poly(pp(-hip * 1.03, waist + 4, hip * 1.03, waist + 4, hip * 1.03, waist + 26, -hip * 1.03, waist + 26), o.belt, { seed: seed + 23, w: 2.4 }) + shape(pp(hip * 0.62, waist + 20, hip * 1.02, waist + 20, hip * 1.04, waist + 108, hip * 0.78, waist + 122, hip * 0.58, waist + 110), "#18140f", { seed: seed + 76, w: 2.4 }) : "");
  if (o.dirt) { for (let i = 0; i < 9; i++) s += op_(shape(ell(-bw * 0.45 + h2(seed, i) * bw * 0.9, top + 50 + h2(seed, i, 2) * (bh + base * 0.7), 10 + 12 * h2(seed, i, 3), 7 + 9 * h2(seed, i, 4), 8), i % 3 ? "#3a2a1a" : "#6a5a48", { line: false, seed: seed + 30 + i, jit: 4 }), 0.42); s += shape(pp(bw * 0.12, -base * 0.52, bw * 0.3, -base * 0.55, bw * 0.28, -base * 0.44, bw * 0.14, -base * 0.42), "#1a1418", { seed: seed + 45, w: 1.6 }) + fine(pp(bw * 0.12, -base * 0.48, bw * 0.3, -base * 0.5), { w: 1.4, col: "#e8e0d0", op: 0.6 }); }
  if (o.prop) s += o.prop;
  for (const A of arms) if (!A.behind) {
    s += A.svg;
    if (!back) { const sd = A.sd, Y = pp(sd * bw * 0.2, top - 1, sd * sho * 0.8, top, sd * (sho + 4), top + 30, sd * (sho + 1), top + 68, sd * sho * 0.45, top + 74, sd * bw * 0.2, top + 40);   // the yoke: the shirt over the arm's root
      s += shape(Y, shirt, { line: false, seed: seed + 26 + sd, plaid: plaidF() });
      if (sd > 0) s += op_(shape(pp(sho * 0.3, top, sho + 4, top + 30, sho + 1, top + 68, sho * 0.5, top + 72), shade, { line: false }), 0.5);
      s += ink(pp(sd * sho * 0.8, top, sd * (sho + 4), top + 30, sd * (sho + 1), top + 68), { seed: seed + 28 + sd, w: 3.6 }); }
  }
  if (!back && o.collar !== false) { const cc = o.collarCol || mix(shirt, "#ffffff", 0.12); for (const sd of [-1, 1]) s += shape(pp(sd * 4, top + 36, sd * bw * 0.3, top - 4, sd * bw * 0.34, top + 14, sd * bw * 0.22, top + 50), cc, { seed: seed + 22 + sd, w: 2.6, plaid: o.officer ? undefined : plaidF() }); if (o.pj) for (const sd of [-1, 1]) s += ink(pp(sd * bw * 0.3, top - 2, sd * bw * 0.33, top + 14, sd * bw * 0.22, top + 48), { w: 2.4, col: o.pj }); }
  if (o.head) s += g(o.head, { x: (o.still ? 0 : L.sway * 2), y: top - 20 - hh * hs, sx: hs, r: (o.headTilt || 0) + (o.still ? 0 : L.sway * 1.4) });
  if (o.front) s += o.front;
  if (o.lean) s = `<g transform="rotate(${n(o.lean)})">${s}</g>`;
  if (o.turn != null && o.turn < 0.999) s = `<g transform="scale(${n(Math.max(0.04, o.turn))},1)">${s}</g>`;
  if (o.bob) s = `<g transform="translate(0,${n(-o.bob)})">${s}</g>`;
  return o.dark ? `<g style="filter:brightness(${n(1 - 0.82 * o.dark)}) saturate(${n(1 - 0.5 * o.dark)})">${s}</g>` : s;
}

// ---- heads (centre 0,0, chin at about +hh). e = { look: [x, y], blink, mouth: "line" | "smile" | "o" | "open" | "tight",
// brow (-1 worried .. 1 hard), shock, lid, back, sway }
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
  if (m === "o" || m === "open") {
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
// THE FATHER (40s): tired kind face, eye bags, stubble, short brown hair greying at the temples, a moustache
export function fatherHead(e = {}) {
  const hw = 62, hh = 80, hair = CA.hairF, seed = 52000; let h = headBase(hw, hh, SK, seed, { bones: true });
  if (e.back) return h + backEars(hw, hh, seed + 7) + hairBack(hw, hh, hair, seed + 5, 0.78) + strands((u) => pp(-hw * 0.7 + u * hw * 1.4, -hh * 0.9, -hw * 0.6 + u * hw * 1.2, hh * 0.3), mix(hair, "#000000", 0.3), seed + 6);
  h += op_(shape(pp(-hw * 0.8, hh * 0.3, -hw * 0.5, hh * 0.9, 0, hh * 1.02, hw * 0.5, hh * 0.9, hw * 0.8, hh * 0.3, hw * 0.5, hh * 0.6, 0, hh * 0.72, -hw * 0.5, hh * 0.6), "#6a6a88", { line: false }), 0.16) + dots(-hw * 0.78, hh * 0.32, hw * 1.56, hh * 0.62, 110, { seed: seed + 40, col: "#5a4a48", r0: 0.75, op: 0.5, inside: (x, y) => Math.abs(x) / (hw * 0.82) + Math.max(0, y - hh * 0.6) / (hh * 0.45) < 1 && !(Math.abs(x) < hw * 0.3 && y < hh * 0.75) });
  h += faceF(e, hw, hh, seed + 10, { bags: 2, my: hh * 0.66, lines: true, iris: "#5a6a7a", lip: mix(SK, "#a04a4a", 0.32) });
  h += fine(pp(-hw * 0.4, -hh * 0.5, 0, -hh * 0.54, hw * 0.4, -hh * 0.5), { seed: seed + 30, w: 1.8 }) + fine(pp(-hw * 0.3, -hh * 0.4, 0, -hh * 0.43, hw * 0.3, -hh * 0.4), { seed: seed + 31, w: 1.6 });
  h += shape(pp(-hw * 0.46, hh * 0.58, -hw * 0.12, hh * 0.42, 0, hh * 0.46, hw * 0.12, hh * 0.42, hw * 0.46, hh * 0.58, hw * 0.3, hh * 0.63, 0, hh * 0.55, -hw * 0.3, hh * 0.63), hair, { seed: seed + 32, w: 2.6 }) + strands((u) => pp(-hw * 0.36 + u * hw * 0.72, hh * 0.46, -hw * 0.4 + u * hw * 0.8, hh * 0.6), mix(hair, "#000000", 0.4), seed + 34, 6);
  h += shape(pp(-hw * 1.03, -hh * 0.02, -hw * 1.02, -hh * 0.62, -hw * 0.6, -hh * 1.05, 0, -hh * 1.13, hw * 0.62, -hh * 1.05, hw * 1.03, -hh * 0.62, hw * 1.02, -hh * 0.04, hw * 0.88, -hh * 0.44, hw * 0.3, -hh * 0.7, -hw * 0.15, -hh * 0.62, -hw * 0.86, -hh * 0.42), hair, { seed: seed + 33, jit: 1.5, w: 3.4 });
  h += strands((u) => pp(-hw * 0.8 + u * hw * 1.5, -hh * 1.0, -hw * 0.7 + u * hw * 1.5 + 6, -hh * 0.66), mix(hair, "#000000", 0.35), seed + 35, 6) + sheen(hw, hh, hair, seed + 36, -0.92);
  for (const sd of [-1, 1]) h += ink(pp(sd * hw * 0.98, -hh * 0.5, sd * hw * 0.96, -hh * 0.15), { w: 4, col: "#b8a898", op: 0.8 });
  return h;
}
// THE OLDER SISTER (15): long feathered brown hair (the 1986 wings), a side part, lashes
export function olderHead(e = {}) {
  const hw = 54, hh = 70, hair = CA.hairO, seed = 52100, sw = (e.sway || 0) * 3, hd = mix(hair, "#000000", 0.35);
  let h = shape(pp(-hw * 1.08, -hh * 0.6, -hw * 1.1 + sw, hh * 0.4, -hw * 0.8 + sw, hh * 0.95, hw * 0.8 + sw, hh * 0.95, hw * 1.1 + sw, hh * 0.4, hw * 1.08, -hh * 0.6, 0, -hh * 1.16), mix(hair, "#000000", 0.15), { seed, jit: 2, w: 3.4 });
  // two long locks fall over the shoulders, layered, tapering to feathered tips
  for (const sd of [-1, 1]) { const tip = sw * (1 + 0.3 * sd); h += tube(pp(sd * hw * 0.98, -hh * 0.4, sd * hw * 1.2 + tip * 0.5, hh * 0.5, sd * hw * 1.14 + tip, hh * 1.3, sd * hw * 0.92 + tip, hh * 1.9), [hw * 0.55, hw * 0.62, hw * 0.5, 10], hair, { seed: seed + 7 + sd, w: 3.2 });
    h += strands((u) => pp(sd * hw * (0.82 + u * 0.3), -hh * 0.2, sd * hw * (1.0 + u * 0.38) + tip * 0.5, hh * 0.6, sd * hw * (0.94 + u * 0.36) + tip, hh * (1.4 + 0.3 * u)), hd, seed + 9 + sd, 4);
    for (let i = 0; i < 3; i++) h += ink(pp(sd * hw * (0.9 + i * 0.12) + tip, hh * 1.6, sd * hw * (0.84 + i * 0.14) + tip, hh * (1.95 + 0.06 * i)), { w: 2.4, col: hair }); }
  h += headBase(hw, hh, SK, seed + 1, { jaw: 0.78 });
  if (e.back) return h + shape(pp(-hw * 1.1, -hh * 0.6, -hw * 1.22 + sw, hh * 0.9, -hw * 1.1 + sw, hh * 2.1, hw * 1.1 + sw, hh * 2.1, hw * 1.22 + sw, hh * 0.9, hw * 1.1, -hh * 0.6, 0, -hh * 1.16), hair, { seed: seed + 2, jit: 2, w: 3.4 }) + strands((u) => pp(-hw + u * hw * 2, -hh * 0.9, -hw * 1.05 + u * hw * 2.1 + sw, hh * 1.9), hd, seed + 3, 9) + sheen(hw, hh, hair, seed + 4, -0.7);
  h += faceF(e, hw, hh, seed + 10, { blush: true, bags: 0, lashes: 3, iris: "#5a3a26", lip: mix(SK, "#c8586a", 0.45) });
  // the feathered wings: a side part, the front hair swept back off the face on both sides
  h += shape(pp(-hw * 1.08, hh * 0.3, -hw * 1.1, -hh * 0.6, -hw * 0.6, -hh * 1.08, hw * 0.25, -hh * 1.12, hw * 1.0, -hh * 0.76, hw * 1.1, hh * 0.3, hw * 0.96, -hh * 0.1, hw * 0.74, -hh * 0.52, hw * 0.3, -hh * 0.72, -hw * 0.12, -hh * 0.66, -hw * 0.66, -hh * 0.5, -hw * 0.9, -hh * 0.1), hair, { seed: seed + 4, jit: 1.5, w: 3.2 });
  for (const sd of [-1, 1]) h += strands((u) => pp(sd * hw * (0.2 + u * 0.5), -hh * (0.95 - u * 0.1), sd * hw * (0.75 + u * 0.25), -hh * (0.6 - u * 0.4), sd * hw * (1.0 + u * 0.06), hh * 0.2), hd, seed + 20 + sd, 4);
  return h + sheen(hw, hh, hair, seed + 5, -0.86) + fine(pp(hw * 0.22, -hh * 1.1, hw * 0.12, -hh * 0.8), { w: 1.6, col: hd });
}
// THE YOUNGER SISTER (~12): a high ponytail with a pink scrunchie (it sways), a fringe, freckles
export function youngerHead(e = {}) {
  const hw = 50, hh = 64, hair = CA.hairY, seed = 52200, sw = (e.sway || 0) * 5, hd = mix(hair, "#000000", 0.35);
  let h = tube(pp(hw * 0.5, -hh * 0.95, hw * 1.25 + sw * 0.4, -hh * 0.7, hw * 1.42 + sw, hh * 0.2, hw * 1.25 + sw * 1.4, hh * 1.0), [44, 52, 40, 16], hair, { seed, w: 3.2 }) + strands((u) => pp(hw * (0.9 + u * 0.3), -hh * 0.75, hw * (1.3 + u * 0.15) + sw, hh * 0.2, hw * (1.15 + u * 0.15) + sw * 1.4, hh * 0.9), hd, seed + 30, 3);
  h += headBase(hw, hh, SK, seed + 1, { jaw: 0.8 });
  if (e.back) return h + hairBack(hw, hh, hair, seed + 2, 0.5) + shape(ell(hw * 0.62, -hh * 0.9, 18, 14, 9), "#e86a9a", { seed: seed + 3, w: 2.4 });
  h += faceF(e, hw, hh, seed + 10, { blush: true, bags: 0, lashes: 2, iris: "#6a5030", lip: mix(SK, "#d0606a", 0.4) });
  h += dots(-hw * 0.62, hh * 0.12, hw * 1.24, hh * 0.16, 14, { seed: seed + 11, col: "#b87050", r0: 1.4, op: 0.65 });
  h += shape(pp(-hw * 1.02, -hh * 0.1, -hw * 1.0, -hh * 0.66, -hw * 0.5, -hh * 1.06, hw * 0.4, -hh * 1.1, hw * 1.0, -hh * 0.7, hw * 1.02, -hh * 0.1, hw * 0.86, -hh * 0.5, hw * 0.5, -hh * 0.42, hw * 0.25, -hh * 0.5, 0, -hh * 0.4, -hw * 0.3, -hh * 0.48, -hw * 0.55, -hh * 0.4, -hw * 0.86, -hh * 0.46), hair, { seed: seed + 4, jit: 1.5, w: 3.2 });
  h += strands((u) => pp(-hw * 0.7 + u * hw * 1.4, -hh * 0.95, -hw * 0.6 + u * hw * 1.3, -hh * 0.5), hd, seed + 6, 6) + sheen(hw, hh, hair, seed + 7, -0.9);
  return h + shape(ell(hw * 0.62, -hh * 0.92, 18, 14, 9), "#e86a9a", { seed: seed + 5, w: 2.4 }) + fine(pp(hw * 0.5, -hh * 0.98, hw * 0.74, -hh * 0.86), { w: 1.4, op: 0.6 });
}
// THE BOY (17): thin face, matted dark hair in clumps over the eyes, a cracked white face-paint mask, dark grey round the
// eyes, dark red streaks from under each eye (paint, not blood: no gore), staring eyes (he never blinks). e.paint 0..1
export function boyHead(e = {}) {
  const hw = 52, hh = 76, hair = CA.hairB, seed = 52300, pt = e.paint ?? 1, sw = (e.sway || 0) * 2; let h = "";
  h += tube(pp(-hw * 0.9, -hh * 0.6, -hw * 1.12, hh * 0.1, -hw * 1.02 + sw, hh * 0.5), [40, 34, 14], hair, { seed: seed + 40, w: 3 }) + tube(pp(hw * 0.9, -hh * 0.6, hw * 1.14, hh * 0.05, hw * 1.04 + sw, hh * 0.46), [40, 34, 14], hair, { seed: seed + 41, w: 3 });
  h += headBase(hw, hh, "#e8c0a8", seed, { jaw: 0.68, bones: true });
  if (e.back) return h + hairBack(hw, hh, hair, seed + 1, 0.6) + strands((u) => pp(-hw + u * hw * 2, -hh, -hw * 1.1 + u * hw * 2.2 + sw, hh * 0.6), "#000000", seed + 2, 8);
  if (pt > 0) {
    h += shape(pp(-hw * 0.94, -hh * 0.5, -hw * 0.62, -hh * 0.84, 0, -hh * 0.9, hw * 0.6, -hh * 0.86, hw * 0.96, -hh * 0.48, hw * 0.88, hh * 0.22, hw * 0.62, hh * 0.56, hw * 0.24, hh * 0.72, -hw * 0.2, hh * 0.64, -hw * 0.56, hh * 0.5, -hw * 0.9, hh * 0.18), "#f4f2ec", { seed: seed + 3, jit: 4, w: 2.6 });
    for (const sd of [-1, 1]) h += ink(pp(sd * hw * 0.9, -hh * 0.3, sd * hw * 0.98, hh * 0.05, sd * hw * 0.8, hh * 0.34), { seed: seed + 4 + sd, w: 9, col: "#ece8e0", op: 0.85, taper: 0.5 });
    // the paint has dried and cracked: hairline cracks, a flake gone at the cheek (skin shows)
    for (let i = 0; i < 7; i++) { const x0 = (h2(seed, i, 1) - 0.5) * hw * 1.5, y0 = (h2(seed, i, 2) - 0.6) * hh * 1.2; h += ink(pp(x0, y0, x0 + (h2(seed, i, 3) - 0.5) * 14, y0 + 8, x0 + (h2(seed, i, 4) - 0.5) * 18, y0 + 16), { w: 1.2, col: "#8a8478", op: 0.75 }); }
    h += shape(pp(-hw * 0.62, hh * 0.3, -hw * 0.5, hh * 0.24, -hw * 0.42, hh * 0.34, -hw * 0.52, hh * 0.42), "#e8c0a8", { seed: seed + 8, w: 1.2 });
    for (const sd of [-1, 1]) h += op_(shape(ell(sd * hw * 0.37, -hh * 0.06, hw * 0.3, hh * 0.22, 12), "#5a5462", { line: false, seed: seed + 10 + sd, jit: 3 }), 0.75);
  }
  h += faceF({ lid: 0.12, ...e }, hw, hh, seed + 20, { sk: "#f0eee8", bags: 0, er: hw * 0.19, browCol: "#1a1418", iris: "#3a3a40", lidCol: "#8a8494", lip: "#c8b8b8" });
  if (pt > 0) for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) { const x0 = sd * hw * (0.25 + k * 0.1); h += ink(pp(x0, hh * 0.08, x0 + sd * 2, hh * (0.3 + 0.08 * k), x0 + sd * 4, hh * (0.46 + 0.12 * h2(seed, k, sd))), { seed: seed + 30 + k * 2 + sd, w: k === 1 ? 7 : 5, col: "#7a1622", taper: 0.55 }); }
  // matted hair: a mass, then clumps hanging over the brow, strands, a dull sheen
  h += shape(pp(-hw * 1.04, -hh * 0.2, -hw * 1.1, -hh * 0.7, -hw * 0.7, -hh * 1.1, -hw * 0.2, -hh * 1.24, hw * 0.3, -hh * 1.16, hw * 0.8, -hh * 1.12, hw * 1.1, -hh * 0.66, hw * 1.04, -hh * 0.18, hw * 0.8, -hh * 0.5, hw * 0.56, -hh * 0.3, hw * 0.4, -hh * 0.56, hw * 0.1, -hh * 0.36, -hw * 0.16, -hh * 0.58, -hw * 0.46, -hh * 0.34, -hw * 0.7, -hh * 0.56), hair, { seed: seed + 50, jit: 3, w: 3.2 });
  for (const [x0, x1, y1, w] of [[-0.62, -0.7, -0.12, 10], [-0.3, -0.36, -0.2, 9], [0.08, 0.16, -0.16, 9], [0.42, 0.52, -0.06, 10], [0.74, 0.86, -0.2, 8]]) h += tube(pp(hw * x0, -hh * 0.6, hw * (x0 + x1) / 2 + sw, -hh * 0.4, hw * x1 + sw, hh * y1), [w, w * 0.7, 1.5], hair, { seed: seed + 60 + x0 * 10, w: 1.6 });
  return h + strands((u) => pp(-hw * 0.8 + u * hw * 1.6, -hh * 1.1, -hw * 0.7 + u * hw * 1.5 + sw, -hh * 0.36), "#000000", seed + 51, 8) + sheen(hw, hh, mix(hair, "#ffffff", 0.12), seed + 52, -1.0);
}
// THE OFFICER (1986 Massachusetts): navy cap (crown, band, black peak with a shine, gold badge), short hair, steady face
export function officerHead(e = {}) {
  const hw = 60, hh = 78, seed = 52400; let h = headBase(hw, hh, SK, seed, { bones: true });
  if (e.back) h += backEars(hw, hh, seed + 13) + hairBack(hw, hh, "#4a3a30", seed + 14, 0.74);
  if (!e.back) h += faceF(e, hw, hh, seed + 10, { bags: 1, lines: true, iris: "#4a5a6a", lip: mix(SK, "#a04a4a", 0.3) }) + shape(pp(-hw * 1.02, -hh * 0.1, -hw * 1.0, -hh * 0.5, -hw * 0.8, -hh * 0.4, -hw * 0.86, -hh * 0.06), "#4a3a30", { seed: seed + 11, w: 2 }) + shape(pp(hw * 1.02, -hh * 0.1, hw * 1.0, -hh * 0.5, hw * 0.8, -hh * 0.4, hw * 0.86, -hh * 0.06), "#4a3a30", { seed: seed + 12, w: 2 });
  else h += hairBack(hw, hh, "#4a3a30", seed + 12, 0.35);
  h += shape(pp(-hw * 1.08, -hh * 0.5, -hw * 1.2, -hh * 1.02, -hw * 0.5, -hh * 1.26, hw * 0.5, -hh * 1.26, hw * 1.2, -hh * 1.02, hw * 1.08, -hh * 0.5), CA.blue, { seed: seed + 13, w: 3.2 }) + op_(shape(pp(hw * 0.3, -hh * 1.24, hw * 1.18, -hh * 1.0, hw * 1.06, -hh * 0.62, hw * 0.4, -hh * 0.66), "#0a1028", { line: false }), 0.5) + fine(pp(-hw * 0.9, -hh * 1.02, 0, -hh * 1.12, hw * 0.9, -hh * 1.02), { w: 1.6, op: 0.5 });
  h += poly(pp(-hw * 1.08, -hh * 0.64, hw * 1.08, -hh * 0.64, hw * 1.08, -hh * 0.48, -hw * 1.08, -hh * 0.48), "#111118", { seed: seed + 14, w: 2.4 }) + ink(pp(-hw * 1.0, -hh * 0.56, hw * 1.0, -hh * 0.56), { w: 1.4, col: "#c9a64a", op: 0.8 });
  if (!e.back) h += shape(pp(-hw * 1.06, -hh * 0.5, hw * 1.06, -hh * 0.5, hw * 0.86, -hh * 0.3, -hw * 0.86, -hh * 0.3), "#0e0e14", { seed: seed + 15, w: 2.6 }) + ink(pp(-hw * 0.7, -hh * 0.42, hw * 0.2, -hh * 0.44), { w: 3, col: "#5a5e70", op: 0.8 }) + shape(pp(0, -hh * 1.1, hw * 0.18, -hh * 0.92, 0, -hh * 0.7, -hw * 0.18, -hh * 0.92), "#e3b84a", { seed: seed + 16, w: 2 }) + `<circle cx="0" cy="${n(-hh * 0.9)}" r="${n(hw * 0.06)}" fill="#a8842a"/>`;
  return h;
}
// a kind woman's head for the framed photo of the mother
function motherHead() { const hw = 54, hh = 70, seed = 52500; return shape(pp(-hw * 1.2, -hh * 0.5, -hw * 1.35, hh * 0.9, -hw * 1.1, hh * 1.5, hw * 1.1, hh * 1.5, hw * 1.35, hh * 0.9, hw * 1.2, -hh * 0.5, 0, -hh * 1.2), "#7a4a2a", { seed, jit: 3, w: 3 }) + headBase(hw, hh, SK, seed + 1, { jaw: 0.8 }) + faceF({ mouth: "smile", lid: 0.5, look: [0, 0.1] }, hw, hh, seed + 10, { blush: true, bags: 0, lashes: 2 }) + shape(pp(-hw * 1.05, 0, -hw * 0.9, -hh * 0.8, 0, -hh * 1.12, hw * 0.9, -hh * 0.8, hw * 1.05, 0, hw * 0.7, -hh * 0.6, 0, -hh * 0.72, -hw * 0.7, -hh * 0.6), "#7a4a2a", { seed: seed + 20, jit: 2, w: 3 }) + sheen(hw, hh, "#7a4a2a", seed + 21, -0.9); }

// ---- the cast. o: pose ("stand" | "walk" | "run" | "sit" | "up" (palms out) | "hold" | "reach" | "drop" | "brace"),
// back, walk (phase), e (head: look, blink, mouth, brow, shock), arms (explicit), reach ([x, y] card px), prop / front
// (svg), dark (silhouette 0..1), night (pyjamas for the girls), still (no idle life)
const ARMS = { stand: ["down", "down"], walk: ["down", "down"], run: ["down", "down"], up: ["surrender", "surrender"], cheer: ["up", "up"], brace: ["brace", "brace"], hold: ["hold", "hold"], sit: ["table", "table"], drop: ["up", "up"], lap: ["lap", "lap"] };
function castP(def, o) {
  const pose = o.pose || "stand", walk = pose === "walk" || pose === "run" ? (o.walk ?? 0.25) || 0.01 : 0;
  let arms = o.arms || ARMS[pose] || ARMS.stand;
  if (pose === "run" && !o.arms) { const ph = Math.sin(walk * 2 * PI), kn = 0.45, top = -(def.legH * (1 - 0.12 * kn) + def.bh), ak = def.bh * 0.84, sho = def.bw * 0.58;
    arms = [-1, 1].map((sd) => { const w_ = sd * ph; return { elbow: [sd * (sho + 22), top + 30 + ak * 0.45 - w_ * 14], to: [sd * (sho - 4), top + 30 + ak * 0.66 - w_ * ak * 0.22], pose: "grip" }; }); }
  if (pose === "reach" || o.reach) { const r = { to: o.reach || [def.bw * 1.1, -(def.legH + def.bh * 0.7)], pose: o.reachPose || "palm", bend: o.reachBend ?? 0.2 }; const keep = (a) => (a === "up" || (a && typeof a === "object") ? a : "down"); arms = o.reachSide === 0 ? [r, keep(arms[1])] : [keep(arms[0]), r]; }
  return person({ ...def, back: o.back, walk, stride: pose === "run" ? 1.8 : 1, sit: pose === "sit" ? def.seat : 0, arms, prop: o.prop, front: def.front || o.front, dark: o.dark, hand: o.hand, lean: o.lean ?? (pose === "run" ? 0 : undefined), knee: o.knee ?? (pose === "run" ? 0.45 : undefined), headTilt: o.headTilt, still: o.still, turn: o.turn, bob: o.bob ?? (pose === "run" ? Math.abs(Math.sin(walk * 2 * PI)) * 18 : 0) });
}
export const father = (o = {}) => castP({ seed: 52600, bw: 116, bh: 300, legH: 345, seat: 205, top: CA.flF, plaid: { a: CA.plF, b: "#e0b080", gap: 44 }, legs: CA.jeans, shoe: "#4a3020", head: fatherHead(lifeE(52600, o.e, o)), hh: 80, hs: 1.05, buttons: "#e6d6b8", belt: "#3a2a20", pockets: 2 }, o);
export const older = (o = {}) => castP({ seed: 52700, bw: 94, bh: 262, legH: 318, seat: 190, top: o.night ? CA.pjO : CA.sweat, legs: o.night ? CA.pjO : CA.jeans, shoe: o.night ? "#e6d6d0" : "#e8e4dc", collar: !o.night ? false : undefined, pj: o.night ? "#f4f0f8" : null, head: olderHead(lifeE(52700, o.e, o)), hh: 70, hs: 1.0 }, o);
export const younger = (o = {}) => castP({ seed: 52800, bw: 82, bh: 228, legH: 276, seat: 175, top: o.night !== false ? CA.pjY : "#7ab08a", legs: o.night !== false ? CA.pjY : CA.jeans, shoe: "#f0e0e8", pj: o.night !== false ? "#ffffff" : null, head: youngerHead(lifeE(52800, o.e, o)), hh: 64, hs: 1.0 }, o);
export const boy = (o = {}) => castP({ seed: 52900, bw: 88, bh: 292, legH: 345, seat: 205, top: CA.flB, plaid: { a: CA.plB, b: "#a8b088", gap: 38 }, legs: "#2e3448", shoe: "#5a5450", dirt: true, head: boyHead(lifeE(52900, o.e, o, true)), hh: 76, hs: 1.0, buttons: "#c8c0a8", pockets: 2 }, o);
export const officer = (o = {}) => castP({ seed: 53000, bw: 122, bh: 306, legH: 345, seat: 205, neckW: 0.46, neckUp: 14, top: CA.blue, topS: CA.blueS, legs: "#18203c", shoe: "#0e0e14", head: officerHead(lifeE(53000, o.e, o)), hh: 78, hs: 1.05, buttons: "#c9a64a", belt: "#111118", pockets: 2, officer: true, front: o.back ? "" : shape(pp(-56, -560, -40, -575, -24, -560, -30, -535, -50, -535), "#e3b84a", { seed: 53010, w: 2 }) + (o.front || "") }, o);
export const CAST = { father, older, younger, boy, officer };
// girls in bed (card at the pillow's front edge, y 0 = the mattress top): the pillow behind the head, the head on a neck,
// a pyjama collar, both shoulders above the quilt; the quilt = a sheet turned down over it, draped to the foot (the 3D body
// box carries it on). o.who = [{ kind: "older" | "younger", x, e, tilt }], quilt colour; S07: torch (held in the younger
// girl's fist, her arm from her shoulder), photo (laid flat on the quilt). Nothing stands on the quilt by itself.
export function inBed(o = {}) {
  const who = o.who || [{ kind: "older", x: 0 }], qc = o.quilt || "#c85a5a"; let s = "", hands = "";
  for (const w of who) s += shape(ell(w.x, -196, 205, 88, 16), "#f4f0e6", { seed: 53100 + w.x, w: 3 }) + fine(pp(w.x - 150, -230, w.x - 60, -214, w.x + 20, -222), { w: 2, op: 0.4 }) + fine(pp(w.x + 120, -150, w.x + 170, -170), { w: 2, op: 0.4 });
  for (const w of who) { const old = w.kind === "older", col = old ? CA.pjO : CA.pjY, hy = old ? -205 : -196, cy = hy + (old ? 70 : 64) * 1.02;
    s += tube(pp(w.x, cy + 34, w.x, cy - 20), [46, 42], SK, { seed: 53130 + w.x, w: 2.8 }) + op_(shape(pp(w.x - 20, cy - 4, w.x + 20, cy - 4, w.x + 18, cy + 14, w.x - 18, cy + 14), mix(SK, "#8a4a60", 0.35), { line: false }), 0.6);
    s += shape(pp(w.x - 158, 20, w.x - 160, -54, w.x - 134, -92, w.x - 70, cy + 16, w.x - 24, cy + 6, w.x + 24, cy + 6, w.x + 70, cy + 16, w.x + 134, -92, w.x + 160, -54, w.x + 158, 20), col, { seed: 53120 + w.x, w: 3.2 });
    s += ink(pp(w.x - 120, -80, w.x - 96, -52), { w: 2, col: mix(col, "#000000", 0.35), op: 0.7 }) + ink(pp(w.x + 120, -80, w.x + 96, -52), { w: 2, col: mix(col, "#000000", 0.35), op: 0.7 });
    for (const sd of [-1, 1]) s += shape(pp(w.x + sd * 6, cy + 4, w.x + sd * 30, cy - 2, w.x + sd * 74, cy + 16, w.x + sd * 58, cy + 40, w.x + sd * 16, cy + 36), "#f6eef0", { seed: 53125 + sd, w: 2.4 });
    s += g(old ? olderHead(lifeE(52700, w.e || {})) : youngerHead(lifeE(52800, w.e || {})), { x: w.x, y: hy, r: w.tilt || 0 }); }
  const QW = who.length > 1 ? 360 : 230;
  // the quilt: draped from the shoulders to the foot of the bed (it widens and runs off the card bottom), then the sheet
  // turned down over its top edge
  s += shape(pp(-QW, -36, -QW * 0.5, -44, 0, -38, QW * 0.5, -44, QW, -34, QW + 40, 60, QW + 52, 150, -QW - 52, 150, -QW - 40, 60), qc, { seed: 53140, jit: 2, w: 3.4 });
  // patchwork: two rows of squares (alternating prints: a gingham, a dot, plain), hand stitching round each patch
  { const pc = qc === "#c85a5a" ? ["#e8c070", "#7a9ac8", "#f0e0c8", "#6a8a5a"] : ["#f0e0c8", "#e88aa8", "#8ab07a", "#e8c070"], n_ = Math.floor((2 * QW - 40) / 82);
    for (let r = 0; r < 2; r++) for (let i = 0; i < n_; i++) { if ((i + r) % 2) continue; const x = -QW + 24 + i * 82 + r * 6, y = -8 + r * 76, c = pc[(i + r * 3) % pc.length], P = pp(x, y, x + 74, y - 2, x + 76 + r * 8, y + 70, x + 2 + r * 6, y + 72);
      s += poly(P, c, { seed: 53150 + i + r * 20, w: 1.8 }) + dashRow(P.concat([P[0]]), { seed: 53180 + i + r * 20, gap: 9, len: 6, ang: 0, col: "#f8f4ea", tw: 1.8, op: 0.85 });
      if (i % 3 === 0) s += dots(x + 6, y + 6, 64, 60, 9, { seed: 53190 + i + r, col: mix(c, "#ffffff", 0.55), r0: 4, op: 0.8 }); else if (i % 3 === 1) s += `<path d="M${x + 18},${y + 2}v68M${x + 38},${y + 1}v70M${x + 58},${y}v70M${x + 2},${y + 18}h74M${x + 2},${y + 36}h75M${x + 3},${y + 54}h75" stroke="${mix(c, "#ffffff", 0.45)}" stroke-width="7" opacity="0.5"/>`; } }
  s += fine(pp(-QW * 0.5, -40, -QW * 0.56, 60, -QW * 0.6, 140), { w: 2.4, op: 0.5 }) + fine(pp(QW * 0.4, -40, QW * 0.46, 60, QW * 0.5, 140), { w: 2.4, op: 0.5 });
  s += shape(pp(-QW - 6, -50, -QW * 0.5, -60, 0, -54, QW * 0.5, -60, QW + 6, -48, QW + 10, -18, QW * 0.5, -24, 0, -18, -QW * 0.5, -24, -QW - 10, -20), "#f6f2ea", { seed: 53145, jit: 2, w: 3 });
  s += dashRow(pp(-QW + 14, -30, 0, -28, QW - 14, -30), { seed: 53141, gap: 14, len: 8, col: "#c8b8a0", op: 0.8 });
  // (the photo lies flat on the quilt top: bed3 draws it as a decal on the 3D quilt, o.photo here is ignored)
  if (o.torch) { const w = who[who.length - 1], S0 = { x: w.x + 92, y: -98 }, W_ = { x: w.x + 126, y: -58 }, AD = -52, A = AD * Math.PI / 180, ca = Math.cos(A), sa = Math.sin(A), TS = 0.85;
    // the torch body in her fist (no glow on it), the lens, then a beam cone up-right and the pool it throws
    const T0 = { x: W_.x + 14 * ca, y: W_.y + 14 * sa }, Lx = T0.x + 122 * TS * ca, Ly = T0.y + 122 * TS * sa, at = (d, q) => [Lx + d * ca - q * sa, Ly + d * sa + q * ca];
    s += op_(shape([at(0, -22), at(430, -120), at(470, 0), at(430, 120), at(0, 22)], "#fff4c8", { line: false }), 0.26) + op_(shape([at(0, -12), at(380, -50), at(400, 0), at(380, 50), at(0, 12)], "#ffffff", { line: false }), 0.22) + halo(at(420, 0)[0], at(420, 0)[1], 110, "#fff4c8", 0.8, 53170);
    s += g(torch({ on: 0 }) + shape(ell(122, 0, 12, 38, 10), "#ffffff", { seed: 53171, w: 2.2 }), { x: T0.x, y: T0.y, r: AD, sx: TS, sy: TS }) + glint(Lx, Ly, 34);
    hands += arm(S0, W_, { sleeve: CA.pjY, skin: SK, pose: "grip", scale: 0.24, seed: 53175 }); }
  return s + hands;
}
// ================================================================ PROPS (design px; origin noted per prop)
// THE HATCHET (the father's): grip at (0,0), handle up (-y), the grey head at the top pointing +x, a little red paint
// band on the handle below the grip (the plant mark). o: mark, gl (head glint 0..1)
export function hatchet(o = {}) {
  const { mark = true, gl = 0.6, seed = 54000 } = o;
  let s = tube(pp(0, 170, 3, 0, 0, -300), [32, 28, 26], "#b98852", { seed, w: 3.2 }) + fine(pp(-6, 140, -4, 20, -6, -260), { seed: seed + 1, w: 1.8, op: 0.5 }) + fine(pp(6, 120, 7, -100), { seed: seed + 2, w: 1.6, op: 0.4 });
  if (mark) s += shape(pp(-16, 56, 16, 50, 17, 92, 6, 98, 4, 112, -2, 98, -16, 96), "#b3201c", { seed: seed + 3, w: 2.2 });
  s += shape(pp(-40, -352, 40, -358, 118, -398, 150, -386, 154, -252, 126, -246, 42, -284, -40, -278), "#8c929c", { seed: seed + 4, w: 3.4 }) + poly(pp(120, -392, 150, -386, 154, -252, 124, -250), "#dfe4ea", { seed: seed + 5, w: 2 }) + shape(pp(-40, -352, -62, -346, -62, -284, -40, -278), "#6a707a", { seed: seed + 6, w: 2.6 });
  return s + (gl ? glint(142, -330, 24 + 34 * gl) : "");
}
// the pegboard over the cellar workbench, (0,0) = top-left, 1000 x 560: tools hanging in their painted outlines; the
// hatchet's outline (o.hatchet false = its two hooks EMPTY: the plant)
export function pegboard(o = {}) {
  const { hatchet: hasH = false, seed = 54100 } = o; let s = poly(pp(0, 0, 1000, 0, 1000, 560, 0, 560), "#b8905c", { seed, w: 3.6 }), d = "";
  for (let y = 24; y < 560; y += 34) for (let x = 24; x < 1000; x += 34) d += cp(x, y, 4);
  s += `<path d="${d}" fill="#5a3a22" opacity="0.75"/>`;
  const out = (svg) => `<g style="filter:brightness(0) invert(1)" opacity="0.8">${svg}</g>`;
  const hook = (x, y) => tube(pp(x, y, x, y + 20, x + 8, y + 26), [9, 8, 7], "#9aa0a8", { seed: seed + x, w: 2 });
  const tools = [
    [140, 110, 0, tube(pp(0, 0, 0, 300), [34, 30], "#a8743e", { seed: seed + 1 }) + poly(pp(-70, -30, 70, -30, 70, 20, -70, 20), "#6a707a", { seed: seed + 2 })],
    [330, 90, 0, poly(pp(-50, 0, 50, 0, 50, 70, -50, 70), "#a8743e", { seed: seed + 3 }) + poly(pp(-40, 70, 40, 70, 30, 360, -20, 360), "#c4c8cc", { seed: seed + 4 })],
    [820, 90, 0, tube(pp(0, 0, 0, 260), [36, 30], "#8a9098", { seed: seed + 5 }) + shape(ell(0, 0, 40, 36, 10), "#8a9098", { seed: seed + 6 })],
    [900, 100, 0, tube(pp(0, 0, 0, 120), [36, 30], "#c84a3a", { seed: seed + 7 }) + tube(pp(0, 120, 0, 260), [10, 8], "#c4c8cc", { seed: seed + 8 })],
  ];
  for (const [x, y, r, t] of tools) s += g(out(t), { x: x - 6, y: y - 6, sx: 1.06 }) + g(t, { x, y }) + hook(x - 20, y - 28) + hook(x + 20, y - 28);
  // the hatchet's place: a painted red-brown silhouette + two hooks, empty (o.hatchet: the hatchet hangs there)
  const hx = 580, hy = 140, HS_ = 0.74, sil = g(hatchet({ mark: false, gl: 0 }), { x: hx, y: hy + 268, sx: HS_ }), fid = uid("pf");   // sized to sit inside the board (head under the hooks, handle end above the bottom edge)
  s += `<defs><filter id="${fid}a"><feMorphology in="SourceAlpha" operator="dilate" radius="10" result="d"/><feFlood flood-color="#9a2a1a"/><feComposite in2="d" operator="in"/></filter><filter id="${fid}b"><feFlood flood-color="#b8905c"/><feComposite in2="SourceAlpha" operator="in"/></filter></defs>`;
  if (!hasH) { s += `<g filter="url(#${fid}a)">${sil}</g><g filter="url(#${fid}b)">${sil}</g>` + g(shape(pp(-16, 56, 16, 50, 17, 92, -16, 96), "#b3201c", { seed: seed + 40, w: 2 }) + ink(pp(-4, 96, -2, 124), { w: 5, col: "#b3201c", taper: 0.5 }), { x: hx, y: hy + 268, sx: HS_ }); let d2 = ""; for (let y = 24; y < 560; y += 34) for (let x = 24; x < 1000; x += 34) if (x > hx - 56 && x < hx + 126 && y > hy - 30 && y < hy + 400) d2 += cp(x, y, 4); s += `<g clip-path="none"><path d="${d2}" fill="#5a3a22" opacity="0.5"/></g>`; }
  s += hook(hx - 30, hy - 40) + hook(hx + 30, hy - 40);
  if (hasH) s += sil;
  return s;
}
// boxy CRT TV screen content in a 400 x 300 box centred at 0,0: ch < 0.5 colour bars, else a blurry picture
export function tvScreen(ch = 0, t = 0, id = "tv") {
  let s = "";
  if (ch < 0.5) { ["#e8e8e8", "#e8e040", "#40d8e0", "#40d040", "#d040d0", "#e03030", "#3040d8"].forEach((c, i) => { s += `<rect x="${-200 + i * 57.2}" y="-150" width="58" height="210" fill="${c}"/>`; }); ["#3040d8", "#1a1a1a", "#d040d0", "#1a1a1a", "#40d8e0", "#1a1a1a", "#e8e8e8"].forEach((c, i) => { s += `<rect x="${-200 + i * 57.2}" y="60" width="58" height="90" fill="${c}"/>`; }); }
  else s += `<rect x="-200" y="-150" width="400" height="300" fill="#6a9ad8"/><g style="filter:blur(9px)"><rect x="-200" y="40" width="400" height="110" fill="#5a8a4a"/>${shape(ell(-40 + 10 * Math.sin(t * 3), -10, 60, 80, 12), "#e8b090", { line: false })}${shape(ell(-40 + 10 * Math.sin(t * 3), 110, 90, 70, 12), "#c84a3a", { line: false })}${shape(ell(120, -60, 50, 40, 10), "#f4f0d0", { line: false })}</g>`;
  s += dots(-200, -150, 400, 300, 140, { seed: 1 + Math.floor(t * 15), col: "#ffffff", r0: 1.6, op: 0.4 }) + dots(-200, -150, 400, 300, 90, { seed: 7 + Math.floor(t * 15), col: "#000000", r0: 1.6, op: 0.3 }) + `<rect x="-200" y="${n(-150 + ((t * 70) % 300))}" width="400" height="26" fill="#ffffff" opacity="0.12"/>`;
  let sl = ""; for (let y = -150; y < 150; y += 8) sl += `M-200,${y}h400`;
  return s + `<path d="${sl}" stroke="#000000" stroke-width="2" opacity="0.18"/>`;
}
export function torch(o = {}) { const { on = 1, seed = 54500 } = o; return tube(pp(-90, 0, 60, 0), [44, 44], "#3a4a6a", { seed, w: 3 }) + poly(pp(60, -32, 120, -40, 120, 40, 60, 32), "#c4c8cc", { seed: seed + 1, w: 3 }) + (on ? shape(ell(122, 0, 10, 36, 10), "#fbfbff", { seed: seed + 2, w: 2 }) + halo(130, 0, 80, "#eef2ff", 0.8 * Math.min(1, on), seed + 3) : ""); }
export function revolver(o = {}) { const { seed = 54520 } = o; return shape(pp(-20, 40, 24, 40, 30, -30, 10, -40, -16, -20), "#5a3a2a", { seed, w: 3 }) + poly(pp(-10, -40, 40, -44, 44, -70, -6, -70), "#3a3e48", { seed: seed + 1, w: 3 }) + shape(ell(18, -56, 22, 18, 10), "#4a4e58", { seed: seed + 2, w: 2.6 }) + poly(pp(30, -70, 200, -80, 200, -60, 34, -50), "#3a3e48", { seed: seed + 3, w: 3 }) + glint(150, -74, 10); }
export function momPhoto(o = {}) { const { seed = 54540 } = o; return poly(pp(-120, -150, 120, -150, 120, 150, -120, 150), "#6a4026", { seed, w: 3.4 }) + poly(pp(-100, -130, 100, -130, 100, 130, -100, 130), "#f2dcb0", { seed: seed + 1, w: 2 }) + poly(pp(-80, -110, 80, -110, 80, 110, -80, 110), "#e8b88a", { seed: seed + 2, w: 2 }) + shape(pp(-80, 110, -70, 50, -30, 30, 30, 30, 70, 50, 80, 110), "#5a8ac8", { seed: seed + 3, w: 2.4 }) + g(motherHead(), { x: 0, y: -24, sx: 0.78 }); }
// school photos (no faces readable): soft blobs in little frames. (0,0) = centre of the row
export function schoolPhotos(o = {}) { const { k = 3, seed = 54560 } = o; let s = ""; for (let i = 0; i < k; i++) { const x = (i - (k - 1) / 2) * 150; s += poly(pp(x - 60, -75, x + 60, -75, x + 60, 75, x - 60, 75), "#c9a46a", { seed: seed + i, w: 2.6 }) + poly(pp(x - 48, -62, x + 48, -62, x + 48, 62, x - 48, 62), "#8aa8c8", { seed: seed + 10 + i, w: 1.4 }) + `<g style="filter:blur(4px)">${shape(ell(x, -6, 24, 30, 10), "#e8b898", { line: false })}${shape(ell(x, 46, 40, 22, 10), i % 2 ? "#c84a3a" : "#4a6a3a", { line: false })}${shape(ell(x, -30, 28, 16, 10), ["#6a3e24", "#8a5a32", "#3a2a22"][i % 3], { line: false })}</g>`; } return s; }
export function poster(o = {}) { const { col = "#f2c84a", seed = 54580, kind = 0 } = o; let s = poly(pp(-160, -220, 160, -220, 160, 220, -160, 220), col, { seed, w: 3 }); if (kind === 0) ["#e84a4a", "#f29a3a", "#f2e04a", "#5ab05a", "#4a7ad8"].forEach((c, i) => { s += shape(pp(-130 + i * 16, 120, -130 + i * 16, 20 - i * 6, 0, -110 + i * 16, 130 - i * 16, 20 - i * 6, 130 - i * 16, 120, 114 - i * 16, 120, 114 - i * 16, 30, 0, -94 + i * 16, -114 + i * 16, 30, -114 + i * 16, 120), c, { line: false }); }); else if (kind === 2) { s += poly(pp(-140, -200, 140, -200, 140, 40, -140, 40), "#9ad0e8", { line: false }) + shape(ell(80, -130, 40, 40, 12), "#fff0a0", { line: false }) + shape(pp(-140, 40, -60, -20, 40, 10, 140, -40, 140, 200, -140, 200), "#7ab05a", { seed: seed + 1, w: 2 });
    s += shape(pp(-80, 60, -70, -20, 40, -30, 70, -80, 96, -70, 80, -10, 60, 60, 46, 60, 40, 10, -40, 14, -54, 60), "#8a5a3a", { seed: seed + 2, w: 2.6 }) + tube(pp(70, -78, 50, -50), [14, 10], "#3a2a20", { line: false }) + tube(pp(-76, -16, -110, 20), [14, 6], "#3a2a20", { line: false }); }
  else if (kind === 3) { s += poly(pp(-140, -200, 140, -200, 140, 200, -140, 200), "#3a2a6a", { line: false }); for (const [x, c] of [[-80, "#ff6ab0"], [0, "#6ad8ff"], [80, "#ffe06a"]]) s += op_(shape(pp(x - 10, -200, x + 10, -200, x + 60, 120, x - 60, 120), c, { line: false }), 0.35) + shape(pp(x - 30, 140, x - 26, 40, x - 16, 20, x, 0, x + 16, 20, x + 26, 40, x + 30, 140), "#1a1430", { seed: seed + x, line: false }) + shape(ell(x, -14, 18, 22, 10), "#1a1430", { line: false }) + shape(ell(x, -30, 26, 20, 10), c, { line: false }); s += poly(pp(-140, 140, 140, 140, 140, 200, -140, 200), "#1a1430", { line: false }); }
  else { s += shape(pp(-90, 120, -60, -40, 0, -120, 60, -40, 90, 120), "#ffffff", { seed: seed + 1, w: 2.6 }); for (let i = 0; i < 6; i++) s += glint(-120 + h2(seed, i) * 240, -190 + h2(seed, i, 2) * 120, 12, "#ffffff"); } return s + `<circle cx="-146" cy="-206" r="5" fill="#d84a3a"/><circle cx="146" cy="-206" r="5" fill="#4a8ad8"/>`; }
export function wallPhone(o = {}) { const { seed = 54600 } = o; let s = poly(pp(-70, 0, 70, 0, 70, 240, -70, 240), "#e8dcc0", { seed, w: 3.2 }); for (let i = 0; i < 12; i++) s += `<circle cx="${-30 + (i % 3) * 30}" cy="${110 + Math.floor(i / 3) * 28}" r="8" fill="#c8bca0" stroke="${PAL.ink}" stroke-width="1.5"/>`; s += tube(pp(-60, 30, -80, 120, -60, 210), [52, 40, 52], "#e2d4b4", { seed: seed + 1, w: 3 }); let c = ""; for (let i = 0; i <= 40; i++) { const y = 210 + i * 9, x = -70 + 14 * Math.sin(i * 1.4) + (i > 25 ? (i - 25) * 6 : 0); c += `${i ? "L" : "M"}${n(x)},${n(y)}`; } return s + `<path d="${c}" fill="none" stroke="#d8c8a8" stroke-width="7"/><path d="${c}" fill="none" stroke="${PAL.ink}" stroke-width="2" opacity="0.6"/>`; }
export function toaster(o = {}) { const { seed = 54620, smoke = 0, t = 0 } = o; let s = shape(pp(-130, 0, -140, -150, -110, -180, 110, -180, 140, -150, 130, 0), "#c8ccd4", { seed, w: 3.4 }) + poly(pp(-90, -182, -10, -182, -10, -170, -90, -170), "#3a3036", { seed: seed + 1, w: 2 }) + poly(pp(10, -182, 90, -182, 90, -170, 10, -170), "#3a3036", { seed: seed + 2, w: 2 }) + poly(pp(130, -100, 160, -100, 160, -80, 130, -80), "#3a3036", { seed: seed + 3, w: 2 }) + glint(-80, -120, 16); for (let i = 0; i < 3 && smoke; i++) s += op_(shape(ell(-50 + i * 40 + 10 * Math.sin(t * 2 + i), -230 - i * 50 - (t * 30 % 40), 30 + i * 10, 24 + i * 8, 10), "#9a9aa8", { line: false }), n(0.35 * smoke)); return s; }
export function cereal(o = {}) { const { col = "#e84a3a", seed = 54640 } = o; return poly(pp(-70, 0, 70, 0, 70, -280, -70, -280), col, { seed, w: 3 }) + poly(pp(-70, -280, 70, -280, 56, -296, -84, -296), mix(col, "#ffffff", 0.3), { seed: seed + 1, w: 2 }) + shape(ell(0, -120, 46, 26, 12), "#f4e6c6", { seed: seed + 2, w: 2.4 }) + dots(-30, -150, 60, 24, 8, { seed: seed + 3, col: "#c8903a", r0: 5 }) + poly(pp(-70, -250, 70, -250, 70, -210, -70, -210), mix(col, "#ffffff", 0.5), { seed: seed + 4, w: 1.6 }); }
export function toastPlate(o = {}) { const { seed = 54660, burnt = 1 } = o; return shape(ell(0, 0, 150, 40, 16), "#f2f0e8", { seed, w: 3 }) + shape(pp(-90, -10, -96, -130, -70, -160, 70, -160, 96, -130, 90, -10), mix("#d8a058", "#2a1a12", 0.75 * burnt), { seed: seed + 1, w: 3 }) + op_(shape(pp(-60, -40, -40, -120, 30, -130, 60, -60, 0, -30), "#120a08", { line: false, seed: seed + 2, jit: 6 }), n(0.7 * burnt)) + dots(-120, 0, 240, 20, 9, { seed: seed + 3, col: "#2a1a12", r0: 3 }); }
// the black toast (S03), held up by its corner: a charred slice, a crust, a thread of smoke
export function burntToast(o = {}) { const { seed = 54670 } = o; return shape(pp(-62, 0, -70, -96, -50, -126, 0, -134, 50, -126, 70, -96, 62, 0), "#4a2a1a", { seed, w: 3 }) + shape(pp(-50, -10, -56, -92, -38, -114, 0, -120, 38, -114, 56, -92, 50, -10), "#1e1612", { seed: seed + 1, w: 1.6 }) + ink(pp(-10, -140, 6, -180, -8, -220, 10, -260), { w: 6, col: "#b8b4b0", op: 0.6, taper: 0.4 }); }
export function mug(o = {}) { const { col = "#e8d070", seed = 54680, steam = 0, t = 0 } = o; let st = ""; if (steam) for (let k = 0; k < 2; k++) { const ph = t * 1.6 + k * 2.1, P = []; for (let j = 0; j <= 6; j++) P.push([(k - 0.5) * 30 + 14 * Math.sin(ph + j * 0.9), -130 - j * 26]); st += ink(P, { w: 7, col: "#ffffff", op: n(0.35 * steam * (0.7 + 0.3 * Math.sin(ph))), taper: 0.5 }); } return st + shape(pp(-50, 0, -56, -110, 56, -110, 50, 0), col, { seed, w: 3 }) + tube(pp(54, -90, 86, -70, 80, -30, 52, -24), [16, 16, 16, 16], col, { seed: seed + 1, w: 2.4 }) + shape(ell(0, -110, 56, 14, 12), "#6a3a1a", { seed: seed + 2, w: 2 }); }
export function nightLight(o = {}) { const { on = 1, seed = 54700 } = o; return poly(pp(-40, -40, 40, -40, 40, 40, -40, 40), "#f2f0e8", { seed, w: 2.4 }) + shape(pp(-30, 10, -34, -40, 0, -64, 34, -40, 30, 10), "#7ab0e8", { seed: seed + 1, w: 2.4 }) + (on ? halo(0, -20, 120 * (0.9 + 0.1 * on), "#ffe4a0", on, seed + 2) : ""); }
export function tableLamp(o = {}) { const { on = 1, seed = 54720 } = o; return shape(pp(-60, 0, -40, -120, 40, -120, 60, 0), "#c87a4a", { seed, w: 3 }) + tube(pp(0, -120, 0, -220), [14, 14], "#d8b45a", { seed: seed + 1, w: 2 }) + shape(pp(-120, -200, -80, -330, 80, -330, 120, -200), on ? "#fff0c0" : "#e8dcc0", { seed: seed + 2, w: 3 }) + (on ? halo(0, -260, 300, "#ffd890", 1, seed + 3) : ""); }
export function cardboardBox(o = {}) { const { seed = 54740, w = 260, h = 200 } = o; return poly(pp(-w / 2, 0, w / 2, 0, w / 2, -h, -w / 2, -h), "#c8964e", { seed, w: 3 }) + poly(pp(-w / 2, -h, w / 2, -h, w / 2 - 20, -h - 30, -w / 2 + 20, -h - 30), "#d8a860", { seed: seed + 1, w: 2.4 }) + poly(pp(-18, -h - 30, 18, -h - 30, 18, -h * 0.55, -18, -h * 0.55), "#e0c890", { seed: seed + 2, w: 1.6 }); }
export function jarRow(o = {}) { const { seed = 54760, k = 5 } = o; let s = ""; for (let i = 0; i < k; i++) { const x = -k * 45 + i * 90, c = ["#c84a2a", "#e0a030", "#7a9a3a", "#a83a5a", "#e8c850"][i % 5]; s += shape(pp(x - 32, 0, x - 36, -100, x - 26, -112, x + 26, -112, x + 36, -100, x + 32, 0), c, { seed: seed + i, w: 2.6 }) + poly(pp(x - 26, -112, x + 26, -112, x + 26, -128, x - 26, -128), "#c8c8d0", { seed: seed + 10 + i, w: 2 }) + glint(x - 16, -70, 8); } return s; }
export function toilet(o = {}) { const { up = 1, seed = 54780 } = o; let s = poly(pp(-130, -560, 130, -560, 130, -380, -130, -380), "#f4f2ee", { seed, w: 3.4 }) + poly(pp(-140, -580, 140, -580, 140, -560, -140, -560), "#e8e6e2", { seed: seed + 1, w: 2.6 }); s += shape(pp(-70, 0, -90, -150, 90, -150, 70, 0), "#eeece8", { seed: seed + 2, w: 3 }) + shape(ell(0, -170, 170, 56, 18), "#f4f2ee", { seed: seed + 3, w: 3.4 }) + shape(ell(0, -170, 120, 34, 16), "#9ab8c8", { seed: seed + 4, w: 2.4 }); if (up) s += shape(pp(-150, -200, -150, -520, 150, -520, 150, -200, 110, -210, 110, -490, -110, -490, -110, -210), "#f0d8e0", { seed: seed + 5, w: 3 }); else s += shape(ell(0, -184, 170, 50, 18), "#f0d8e0", { seed: seed + 6, w: 3 }); return s; }
export function macrame(o = {}) { const { seed = 54800 } = o; let s = tube(pp(-160, 0, 160, 0), [16, 16], "#a8743e", { seed, w: 2.4 }); for (let i = 0; i < 8; i++) { const x = -140 + i * 40; s += ink(pp(x, 0, x + (i % 2 ? 20 : -20), 120, x, 240, x + (i % 2 ? -10 : 10), 380), { w: 6, col: "#e8dcc0", seed: seed + i }); if (i % 2) s += shape(ell(x - 10, 130, 14, 12, 8), "#d8c8a8", { seed: seed + 20 + i, w: 2 }); } return s + shape(ell(0, 260, 70, 50, 12), "#8a5a3a", { seed: seed + 40, w: 2.6 }) + leafBlob(0, 200, 70, { L: "#7ab05a", M: "#5a8a3a", D: "#3a6a2a" }, seed + 41); }
export function mailbox(o = {}) { const { seed = 54820, snow = false } = o; return tube(pp(0, 0, 0, -330), [34, 30], "#6a4a30", { seed, w: 3 }) + shape(pp(-110, -330, -110, -420, -80, -460, 80, -460, 110, -420, 110, -330), "#3a3e48", { seed: seed + 1, w: 3.2 }) + poly(pp(110, -440, 124, -440, 124, -380, 110, -380), "#c83a2a", { seed: seed + 2, w: 2 }) + (snow ? shape(pp(-114, -430, -80, -476, 80, -476, 114, -430, 60, -444, -60, -444), "#f4f6fc", { seed: seed + 3, w: 2 }) : ""); }
// the Witness cat (channel host), sitting; (0,0) = its feet. One gold eye glints.
export function witnessCat(o = {}) { const { t = 0, dim = 0.75 } = o, bl = 0.5 + 0.5 * Math.sin(t * 2.2); return `<g style="filter:brightness(${dim})">${g(hostCat({ look: [-0.4, 0.2] }), { y: -600 })}</g>` + shape(ell(-114, -648, 64, 60, 12), "#f5c542", { seed: 54840, w: 4 }) + shape(pp(-106, -700, -96, -648, -106, -596, -116, -648), PAL.ink, { line: false }) + glint(-114, -648, 50 + 24 * bl, "#fff3b0"); }
// a maple: trunk + branches, leaf blobs (o.leaves 0..1 orange fall crown; 0 = bare), snow on the branches
export function maple(o = {}) {
  const { seed = 54860, leaves = 1, snow = false, night = false } = o, r = rng(seed); let s = tube(pp(0, 0, -6, -300, 10, -620), [110, 84, 64], night ? "#3a3040" : "#5a4030", { seed, w: 3.6 });
  for (let i = 0; i < 7; i++) { const a = -PI / 2 + (r() - 0.5) * 2.2, y0 = -360 - r() * 260, L = 220 + r() * 220; const p = pp(0, y0, Math.cos(a) * L * 0.6, y0 + Math.sin(a) * L * 0.6, Math.cos(a) * L, y0 + Math.sin(a) * L); s += tube(p, [34, 22, 10], night ? "#3a3040" : "#5a4030", { seed: seed + i, w: 2.6 }); if (snow) s += ink(pp(p[0][0], p[0][1] - 10, p[2][0], p[2][1] - 8), { w: 8, col: WL.snow, seed: seed + 40 + i }); }
  if (leaves > 0) { const C = night ? { L: "#8a5a5a", M: "#6a3a4a", D: "#4a2a3a" } : { L: "#f2a03a", M: "#d8682a", D: "#a8402a" }; for (let i = 0; i < Math.round(9 * leaves); i++) s += leafBlob(-260 + r() * 520, -980 + r() * 420, 120 + r() * 70, C, seed + 60 + i); }
  return s;
}

// ================================================================ shared set pieces
// people in a set: [{ who: "father" | "older" | "younger" | "boy" | "officer", pos, back, pose, e, walk, reachW (a world
// point the right hand goes to), reach (card px), prop, front, dark, bias, lit }]
function castIn(K, S, Ls, list) {
  for (const p of list || []) { const fn = CAST[p.who]; if (!fn) continue; const o = { ...p };
    if (p.reachW) { let r = toCardPx(K, p.pos, MPP, p.reachW); if (r && p.reachTo) r = [lerp(r[0], p.reachTo[0], p.reachK || 0), lerp(r[1], p.reachTo[1], p.reachK || 0)]; if (r) o.reach = r; }
    if (p.armsW) { const A = o.arms || ARMS[o.pose || "stand"] || ARMS.stand; o.arms = p.armsW.map((w, i) => { const r = w && toCardPx(K, p.pos, MPP, w); return r ? { to: r, pose: p.armsPose || "palm", bend: p.armsBend ?? 0.15 } : A[i]; }); }
    if (p.hatchet) Object.assign(o, holdHatchet(p.who, p.hatchet));
    if (p.box) Object.assign(o, holdBox(p.who));
    if (p.torch != null) Object.assign(o, holdTorch(p.who, p.torch));
    if (!p.noShadow && Math.abs(p.pos[1] || 0) < 0.02) S.add(p.pos, floorShadow(K, p.pos, p.who === "younger" ? 0.2 : 0.26, 0.16, 0.3 * (1 - 0.6 * (o.dark || 0))), 2.5);
    if (p.snowFeet) { const q = proj(K, [p.pos[0], p.snowFeet.depth ?? 0.3, p.pos[2]]); if (q) { const id = uid("sf"), k = p.lit ?? litK(Ls, vadd(p.pos, [0, 1.1, 0]), p.lo), c = card(K, p.pos, MPP, (S_, kk) => { AK = clamp(1 / kk, 0.3, 5); const r = fn(o); AK = 1; return dimG(r, k); }, {}); if (c) { c.svg = `<defs><clipPath id="${id}"><rect x="-3000" y="-3000" width="7000" height="${n(q[1] + 3000)}"/></clipPath></defs><g clip-path="url(#${id})">${c.svg}</g>`; S.card(c, p.bias || 0); }
      S.add(p.pos, snowFeet(K, Ls, p.pos, p.snowFeet), (p.bias || 0) - 0.05); continue; } }
    cardAt(S, K, Ls, p.pos, MPP, () => fn(o), p.bias || 0, { lit: p.lit, lo: p.lo }); }
}
// deep snow round a person's feet (S12b): a low drift hiding the shoes + a few clumps kicked up on the stride
function snowFeet(K, Ls, pos, o = {}) {
  const yd = o.depth ?? 0.3, c = toCam(K, [pos[0], yd, pos[2]]); if (c[2] < 0.4) return ""; const q = proj(K, [pos[0], yd, pos[2]]), k = K.f3 / c[2], rx = 0.3 * k, ry = 0.05 * k, ph = o.ph || 0;
  let s = shape(pp(q[0] - rx, q[1] + ry * 0.6, q[0] - rx * 0.6, q[1] - ry * 0.2, q[0] - rx * 0.25, q[1] - ry * (0.7 + 0.4 * Math.sin(ph * 6.28)), q[0] + rx * 0.25, q[1] - ry * (0.7 + 0.4 * Math.cos(ph * 6.28)), q[0] + rx * 0.6, q[1] - ry * 0.2, q[0] + rx, q[1] + ry * 0.6, q[0], q[1] + ry * 1.4), "#c8d0ec", { line: false });
  for (let i = 0; i < 7; i++) { const a = ((ph * 2 + i / 7) % 1), x = q[0] + (h2(58201, i) - 0.5) * rx * 1.5, y = q[1] - ry - Math.sin(a * PI) * 0.28 * k * (o.kick ?? 0.6), r = (0.022 + 0.02 * h2(58202, i)) * k; s += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="#eef2fa" opacity="${n(0.9 * (1 - a))}"/>`; }
  return s;
}
const DIMS = { father: [116, 300, 345], older: [94, 262, 318], younger: [82, 228, 276], boy: [88, 292, 345], officer: [122, 306, 345] };
// the boy's grip: both hands on the handle at chest height, the head up by his right shoulder, the red mark below the
// lower hand. o = { gl } glint, { up } (raised a little higher)
export function holdHatchet(who = "boy", o = {}) {
  const [bw, bh, legH] = DIMS[who], top = -(legH + bh), a = (o.ang ?? 28) * PI / 180, G = [o.gx || 0, top + bh * (o.gy ?? (o.up ? 0.4 : 0.5))], U = [Math.sin(a), -Math.cos(a)];
  const at = (s) => [G[0] + U[0] * s, G[1] + U[1] * s];
  return { arms: [{ to: at(-12), pose: "grip" }, { to: at(62), pose: "grip" }], prop: g(hatchet({ gl: o.gl ?? 0.7 }), { x: G[0], y: G[1], r: a * 180 / PI, sx: o.flip ? -1 : 1, sy: 1 }) };
}
export function holdBox(who) { const [bw, bh, legH] = DIMS[who], top = -(legH + bh), by = top + bh * 0.84; return { arms: [{ elbow: [-bw * 0.86, top + bh * 0.5], to: [-bw * 0.6, by - 10], pose: "open" }, { elbow: [bw * 0.86, top + bh * 0.5], to: [bw * 0.6, by - 10], pose: "open" }], prop: g(cardboardBox({ w: bw * 1.4, h: bh * 0.46 }), { x: 0, y: by }) }; }
export function holdTorch(who, on = 1) { const [bw, bh, legH] = DIMS[who], top = -(legH + bh), w = [bw * 0.95, top + bh * 0.4]; return { arms: ["down", { to: w, pose: "grip" }], front: g(torch({ on }), { x: w[0] + 6, y: w[1] + 30, r: -35, sx: 0.75 }) }; }
// a window with a view: the glass is clipped and filled by view(K) (world things outside, drawn with proj), curtains
function winView(K, Ls, Fr, u0, u1, y0, y1, view, o = {}) {
  const G = [Fr.P(u0, y0, -0.06), Fr.P(u1, y0, -0.06), Fr.P(u1, y1, -0.06), Fr.P(u0, y1, -0.06)], gq = P3(K, G); if (!gq || !seen(K, Fr, cen(G))) return "";
  const id = uid("wv"); let s = `<clipPath id="${id}"><path d="${pth(gq)}Z"/></clipPath><g clip-path="url(#${id})"><path d="${pth(gq)}Z" fill="${o.sky || "#a9cde9"}"/>${view ? view(K) : ""}<path d="${pth(gq)}Z" fill="#ffffff" opacity="0.08"/></g>`;
  const um = (u0 + u1) / 2, ym = (y0 + y1) / 2, S = [[Fr.P(um, y0, -0.05), Fr.P(um, y1, -0.05)], [Fr.P(u0, ym, -0.05), Fr.P(u1, ym, -0.05)]];
  s += segs3(K, S, WL.trim, 0.03, 1) + casing(K, Ls, Fr, u0, u1, y0, y1, { sill: true, depth: 0.06 });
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
function bed3(K, Ls, S, x0, x1, z0, z1, o = {}) {
  const mx = (x0 + x1) / 2, seed = o.seed || 55300, far = K.C[2] < z1; let a = "", b = "";
  const head = bx(K, Ls, [x0 - 0.04, 0, z1 - 0.05], [x1 + 0.04, 1.0, z1], WL.pineD, seed, { grain: true }) + bx(K, Ls, [x0 - 0.06, 0, z1 - 0.07], [x0 + 0.02, 1.1, z1], WL.pineD, seed + 2) + bx(K, Ls, [x1 - 0.02, 0, z1 - 0.07], [x1 + 0.06, 1.1, z1], WL.pineD, seed + 3);
  const foot = bx(K, Ls, [x0 - 0.04, 0, z0], [x1 + 0.04, 0.6, z0 + 0.05], WL.pineD, seed + 4, { grain: true });
  let mid = bx(K, Ls, [x0, 0.12, z0 + 0.05], [x1, 0.32, z1 - 0.05], WL.pine, seed + 5) + bx(K, Ls, [x0 + 0.01, 0.32, z0 + 0.06], [x1 - 0.01, 0.5, z1 - 0.06], o.stripped ? "#e8e2d0" : "#f0ece0", seed + 6);
  if (o.stripped) { const T = []; for (let z = z0 + 0.2; z < z1 - 0.1; z += 0.2) T.push([[x0 + 0.02, 0.502, z], [x1 - 0.02, 0.502, z]]); mid += segs3(K, T, "#b8b0a0", 0.004, 0.7); }
  else { mid += bx(K, Ls, [x0 - 0.05, 0.4, z0 + 0.08], [x1 + 0.05, 0.56, z1 - 0.42], o.quilt || "#c85a5a", seed + 7) + patchTop(K, Ls, x0 - 0.05, x1 + 0.05, z0 + 0.08, z1 - 0.42, 0.562, o.patches || ["#c85a5a", "#e8c070", "#7a9ac8", "#f0e0c8", "#6a8a5a"], seed + 20);
    if (o.who) mid += bx(K, Ls, [x0 + 0.12, 0.56, z0 + 0.4], [x1 - 0.12, 0.7, z1 - 0.5], o.quilt || "#c85a5a", seed + 8);
    mid += bx(K, Ls, [x0 + 0.07, 0.5, z1 - 0.42], [x1 - 0.07, 0.64, z1 - 0.08], "#f6f2ea", seed + 9); }
  if (o.who) { const c = card(K, [mx, 0.55, z1 - 0.46], MPP, (S_, kk) => { AK = clamp(1 / kk, 0.3, 5); const r = inBed({ who: o.who, quilt: o.quilt, torch: o.torch }); AK = 1; return dimG(r, o.lit ?? litK(Ls, [mx, 0.9, z1 - 0.4], 0.7)); }); if (c) mid += c.svg; }
  // S07: the mother's photo lying face-up on the quilt top (head of the photo toward the pillow)
  if (o.photo && o.who) { const sh = R.decal(K, [mx + 0.12, 0.702, z1 - 0.78], [1, 0, 0], [0, 0, -1], 0.00058, () => `<g style="filter:blur(6px)"><path d="M-118,-142H140V170H-118Z" fill="#1a1020" opacity="0.45"/></g>`); if (sh) mid += sh.svg;
    const d = R.decal(K, [mx + 0.12, 0.704, z1 - 0.78], [1, 0, 0], [0, 0, -1], 0.00058, () => momPhoto()); if (d) mid += dimG(d.svg, o.lit ?? litK(Ls, [mx, 0.9, z1 - 0.6], 0.7)); }
  if (o.teddy) { const c = card(K, [x1 - 0.2, 0.56, z0 + 0.25], 0.0012, () => teddy()); if (c) mid += c.svg; }
  S.add([mx, 0.4, (z0 + z1) / 2], far ? head + mid + foot : foot + mid + head);
}
export function teddy(o = {}) { const { seed = 55400 } = o; let s = shape(ell(0, -120, 110, 120, 14), "#a8743e", { seed, w: 3 }); for (const sd of [-1, 1]) s += shape(ell(sd * 90, -40, 50, 40, 10), "#a8743e", { seed: seed + sd, w: 2.6 }) + shape(ell(sd * 110, -200, 40, 36, 10), "#a8743e", { seed: seed + 3 + sd, w: 2.6 }) + shape(ell(sd * 60, -350, 34, 34, 10), "#a8743e", { seed: seed + 5 + sd, w: 2.6 }); s += shape(ell(0, -280, 90, 84, 14), "#b8844e", { seed: seed + 8, w: 3 }) + shape(ell(0, -255, 36, 28, 10), "#e8c8a0", { seed: seed + 9, w: 2 }); for (const sd of [-1, 1]) s += `<circle cx="${sd * 30}" cy="-300" r="8" fill="${PAL.ink}"/>`; return s; }

// ================================================================ v3: set life + lived-in clutter (all keyed on t)
// a night-light / bulb flicker factor (0.86..1), motes drifting in a light (3D box round C, half sizes R), floor shadows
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
// a 1986 cassette radio (origin bottom centre, 440 px wide): two speakers with grilles, the tape door with reels, keys, handle
export function boombox(o = {}) { const { seed = 59100, t = 0 } = o; let s = tube(pp(-150, -230, -150, -280, 150, -280, 150, -230), [16, 16, 16, 16], "#2a2a30", { seed, w: 2.4 });
  s += poly(pp(-220, 0, 220, 0, 220, -230, -220, -230), "#8a8e98", { seed: seed + 1, w: 3.2 }) + poly(pp(-220, -230, 220, -230, 212, -246, -212, -246), "#a8acb4", { seed: seed + 2, w: 2 });
  for (const sd of [-1, 1]) { s += shape(ell(sd * 140, -110, 72, 72, 16), "#2a2a30", { seed: seed + 3 + sd, w: 2.6 }) + shape(ell(sd * 140, -110, 30, 30, 12), "#4a4a52", { seed: seed + 5 + sd, w: 1.6 }); for (let k = 1; k <= 3; k++) s += fine(ell(sd * 140, -110, 18 * k + 6, 18 * k + 6, 16).concat([[sd * 140 + 18 * k + 6, -110]]), { w: 1, col: "#6a6a74", op: 0.7 }); }
  s += poly(pp(-60, -40, 60, -40, 60, -150, -60, -150), "#3a3a42", { seed: seed + 8, w: 2.2 }) + poly(pp(-46, -70, 46, -70, 46, -130, -46, -130), "#c84a3a", { seed: seed + 9, w: 1.6 });
  for (const sd of [-1, 1]) { const a = t * 2.4 * sd; s += `<circle cx="${sd * 22}" cy="-100" r="12" fill="#f0e8d8"/>` + ink(pp(sd * 22 + 10 * Math.cos(a), -100 + 10 * Math.sin(a), sd * 22 - 10 * Math.cos(a), -100 - 10 * Math.sin(a)), { w: 2, col: "#3a3a42" }); }
  for (let i = 0; i < 6; i++) s += poly(pp(-66 + i * 22, -168, -50 + i * 22, -168, -50 + i * 22, -186, -66 + i * 22, -186), i === 1 ? "#e84a3a" : "#d8d8dc", { seed: seed + 10 + i, w: 1.4 });
  return s + poly(pp(-200, -200, -80, -200, -80, -214, -200, -214), "#c8a050", { seed: seed + 20, w: 1.4 }) + glint(-180, -216, 8); }
// a stack of books lying flat (origin bottom centre)
export function books(o = {}) { const { k = 4, seed = 59200 } = o; let s = "", y = 0; for (let i = 0; i < k; i++) { const h = 34 + 18 * h2(seed, i), w = 200 + 70 * h2(seed, i, 2), x = (h2(seed, i, 3) - 0.5) * 50, c = ["#a83a3a", "#3a6a8a", "#d8a03a", "#5a7a4a", "#7a4a8a"][i % 5];
  s += poly(pp(x - w / 2, y, x + w / 2, y, x + w / 2, y - h, x - w / 2, y - h), c, { seed: seed + i, w: 2.4 }) + poly(pp(x + w / 2 - 12, y - 5, x + w / 2 - 2, y - 5, x + w / 2 - 2, y - h + 5, x + w / 2 - 12, y - h + 5), "#f2ead8", { line: false }) + ink(pp(x - w / 2 + 24, y - h * 0.5, x - w / 2 + 70, y - h * 0.5), { w: 3, col: "#f2e0a0", op: 0.8 }); y -= h; } return s; }
// a cardigan dropped over a chair back (origin = the fold on the chair rail): the back hangs behind, a sleeve and the front
export function cardigan(o = {}) { const { seed = 59300, col = "#d8a03a" } = o, cd = mix(col, "#3a2010", 0.35); let s = shape(pp(-170, 0, 170, 0, 190, 300, 120, 330, -110, 320, -190, 290), cd, { seed, w: 3 });
  s += shape(pp(-180, -6, -120, -24, 120, -26, 180, -6, 176, 30, -176, 30), col, { seed: seed + 1, w: 3 }) + shape(pp(-150, 20, 150, 20, 160, 250, 60, 270, -40, 260, -150, 240), col, { seed: seed + 2, w: 3 });
  s += tube(pp(130, 10, 196, 120, 186, 300, 200, 380), [80, 74, 66, 60], col, { seed: seed + 3, w: 3 }) + ink(pp(160, 360, 240, 360), { w: 3, col: cd, op: 0.8 });
  for (let i = 0; i < 6; i++) s += fine(pp(-140 + i * 50, 236, -136 + i * 50, 262), { w: 1.6, col: cd, op: 0.7 }); s += fine(pp(-10, 24, -20, 250), { w: 2, col: cd, op: 0.8 });
  for (let i = 0; i < 4; i++) s += `<circle cx="${-2 - i * 3}" cy="${50 + i * 52}" r="7" fill="#f2ead8" stroke="${PAL.ink}" stroke-width="1.4"/>`; return s; }
// the fruit bowl (origin bottom centre): apples, an orange, bananas
export function fruitBowl(o = {}) { const { seed = 59400 } = o; let s = "";
  for (const [x, y, r, c] of [[-70, -90, 46, "#c83a2a"], [10, -104, 48, "#e8901a"], [80, -88, 44, "#8ab03a"], [-20, -70, 44, "#d84a32"]]) s += shape(ell(x, y, r, r * 0.95, 12), c, { seed: seed + x, w: 2.6 }) + op_(shape(ell(x - r * 0.35, y - r * 0.35, r * 0.25, r * 0.18, 8), "#ffffff", { line: false }), 0.5) + ink(pp(x, y - r, x + 4, y - r - 14), { w: 3, col: "#4a3a20" });
  s += tube(pp(-110, -110, -40, -150, 40, -150, 110, -120), [36, 40, 40, 30], "#f2d04a", { seed: seed + 9, w: 2.6 });
  s += shape(pp(-150, -70, 150, -70, 120, 0, -120, 0), "#5a8ab0", { seed: seed + 10, w: 3 }) + shape(ell(0, -70, 150, 22, 16), "#4a7aa0", { seed: seed + 11, w: 2 }) + ink(pp(-130, -40, 130, -40), { w: 3, col: "#e8e0d0", op: 0.7 });
  return s; }
// a wire dish rack by the sink with plates on edge and a cup (origin bottom centre)
export function dishRack(o = {}) { const { seed = 59500 } = o; let s = poly(pp(-170, 0, 170, 0, 170, -26, -170, -26), "#c8ccd4", { seed, w: 2.4 });
  for (let i = 0; i < 4; i++) s += shape(ell(-100 + i * 48, -110, 18, 100, 14), ["#f2f0e8", "#e8e0c8", "#f2f0e8", "#c8d8e0"][i], { seed: seed + 1 + i, w: 2.4 }) + ink(pp(-100 + i * 48, -200, -100 + i * 48, -20), { w: 1.4, col: "#a8a8a0", op: 0.7 });
  s += shape(pp(70, -20, 66, -110, 150, -110, 146, -20), "#d85a4a", { seed: seed + 8, w: 2.4 });
  for (let i = 0; i < 8; i++) s += ink(pp(-160 + i * 44, -26, -160 + i * 44, -90), { w: 2, col: "#a8acb4" }); return s; }
// a hanging calendar with a picture (a lake, hills, pines; no lettering) over an empty grid with one ringed day
export function calendar(o = {}) { const { seed = 59600 } = o; let s = ink(pp(0, -30, -60, 20), { w: 2, col: "#6a6a6a" }) + ink(pp(0, -30, 60, 20), { w: 2, col: "#6a6a6a" }) + `<circle cx="0" cy="-32" r="6" fill="#8a8a8a"/>`;
  s += poly(pp(-150, 20, 150, 20, 150, 480, -150, 480), "#f6f2e6", { seed, w: 3 }) + poly(pp(-134, 36, 134, 36, 134, 230, -134, 230), "#8ac0e0", { seed: seed + 1, w: 2 });
  s += shape(pp(-134, 160, -70, 100, -20, 140, 40, 80, 134, 150, 134, 230, -134, 230), "#6a8a5a", { seed: seed + 2, line: false }) + poly(pp(-134, 196, 134, 186, 134, 230, -134, 230), "#4a7ab0", { seed: seed + 3, line: false }) + shape(ell(80, 70, 22, 22, 10), "#f2d070", { line: false });
  for (const x of [-110, -86, 100]) s += shape(pp(x, 196, x + 12, 140, x + 24, 196), "#2a4a2a", { seed: seed + x, line: false });
  for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) s += `<rect x="${-130 + c * 37}" y="${262 + r * 42}" width="33" height="38" fill="none" stroke="#b8b0a0" stroke-width="1.5"/>`;
  return s + ink(ell(-130 + 3 * 37 + 16, 262 + 2 * 42 + 19, 22, 22, 12).concat([[-130 + 3 * 37 + 40, 262 + 2 * 42 + 12]]), { w: 3, col: "#d83a2a" }); }
// a coat rail: a board with hooks, two coats and a scarf (origin = the board's left end)
export function coatRail(o = {}) { const { seed = 59700, k = 3 } = o; let s = poly(pp(0, -20, 420, -20, 420, 20, 0, 20), "#8a5a34", { seed, w: 2.6 });
  for (let i = 0; i < k; i++) s += g(coat(i), { x: 70 + i * 140, y: 10, sx: 0.55 }); s += tube(pp(380, 10, 400, 140, 384, 300), [40, 36, 32], "#c84a5a", { seed: seed + 5, w: 2.4 }) + dashRow(pp(370, 290, 400, 300), { len: 14, gap: 6, col: "#c84a5a", tw: 3 });
  return s; }
// framed family photos on the hall wall (soft blobs, no readable faces): a wedding, the girls, a dog
export function familyPhotos(o = {}) { const { seed = 59800 } = o; let s = "";
  for (const [x, y, w, h, kind] of [[0, 0, 150, 190, 0], [190, 30, 130, 110, 1], [190, -100, 90, 110, 2], [-170, 40, 110, 140, 1]]) { s += poly(pp(x - w / 2, y - h / 2, x + w / 2, y - h / 2, x + w / 2, y + h / 2, x - w / 2, y + h / 2), kind === 2 ? "#3a3a3a" : "#a8743e", { seed: seed + x + y, w: 2.6 }) + poly(pp(x - w / 2 + 12, y - h / 2 + 12, x + w / 2 - 12, y - h / 2 + 12, x + w / 2 - 12, y + h / 2 - 12, x - w / 2 + 12, y + h / 2 - 12), kind === 0 ? "#e8e0d0" : "#a8c0d0", { seed: seed + x + y + 1, w: 1.4 });
    s += `<g style="filter:blur(3px)">` + (kind === 0 ? shape(ell(x - 22, y - 30, 16, 20, 8), "#e8b898", { line: false }) + shape(ell(x + 22, y - 34, 16, 20, 8), "#e8b898", { line: false }) + shape(pp(x - 46, y + 80, x - 30, y - 6, x - 10, y + 80), "#3a3a4a", { line: false }) + shape(pp(x + 6, y + 80, x + 22, y - 10, x + 48, y + 80), "#f6f6f6", { line: false })
      : kind === 1 ? shape(ell(x - 20, y - 6, 14, 17, 8), "#e8b898", { line: false }) + shape(ell(x + 20, y + 2, 12, 15, 8), "#e8b898", { line: false }) + shape(ell(x - 20, y + 34, 22, 16, 8), "#b0607a", { line: false }) + shape(ell(x + 20, y + 36, 20, 14, 8), "#7ab08a", { line: false })
      : shape(ell(x, y + 10, 26, 20, 8), "#c8a060", { line: false }) + shape(ell(x + 14, y - 12, 14, 12, 8), "#c8a060", { line: false })) + `</g>`; }
  return s; }
// ================================================================ 6. THE GIRLS' BEDROOM (+ the closet, + the hall outside its door)
// World: x -2..2 (left wall x -2 = the house's side), z 0..3.6 (front wall z 0 with the hall door, back wall z 3.6),
// floor y 0, ceiling 2.4. Back wall left to right: the older girl's bed (x -1.9..-1.0, head at the wall), the blue
// night-light (BED.nl), THE CLOSET (x -0.85..-0.1, h 2.0, 0.62 deep, its door hinged at the RIGHT jamb x -0.1 so the gap
// opens at the left jamb, toward her bed), the dresser with the lamp and a mirror, the younger girl's bed (x 1.08..1.92).
// Left wall (knotty pine to 0.9, flower paper above): THE KNOT HOLE at z 3.0, y 0.8 beside her pillow, the crack above
// it (BED.crack). Right wall: the window (z 0.45..1.35, y 0.85..2.0) with curtains. Front wall: the hall door x -1.35..-0.55
// (hinged at x -1.35, opens into the room). The hall outside: z -2.6..0, a lamp at the ceiling.
export const BED = { x0: -2, x1: 2, z0: 0, z1: 3.6, Y: 2.4, closet: [-0.85, -0.1, 2.0, 0.62], bedO: [-1.95, -1.08, 1.7, 3.6], bedY: [1.08, 1.92, 1.75, 3.6], dresser: [0.12, 0.72], nl: [-0.99, 0.13, 3.6], knot: [3.2, 1.3], crack: [2.95, 1.05], win: [0.45, 1.35, 0.85, 2.0], door: [-1.35, -0.55, 2.05], lamp: [0.42, 0.86, 3.36], boyIn: [-0.6, 0, 3.92] };
// THE KNOT HOLE (S02, S21, the same hole): a dark knot in the pine with grain rings round it, the hole recessed (a shadow
// crescent at its top rim, a lit lower lip); kn 0 = a dim hole, kn 1 = an EYE fills it (white, brown iris, pupil, catch-light)
function knotHole(kn = 0) {
  let s = ""; for (let k = 3; k >= 1; k--) s += ink(ell(0, 4, 70 + k * 26, 50 + k * 16, 18).concat([[70 + k * 26, 4]]), { w: 2.2, col: "#7a4a28", op: 0.55 });
  s += shape(ell(0, 0, 74, 54, 14), "#6a4024", { seed: 56100, w: 3 }) + shape(ell(0, 2, 50, 38, 14), "#3a2016", { seed: 56102, w: 2, line: false });
  s += shape(ell(0, 4, 44, 32, 14), WL.gap, { seed: 56101, w: 2.6 });
  if (kn > 0.5) { s += shape(pp(-40, 6, -18, -12, 18, -14, 40, 4, 18, 20, -18, 20), "#efe8e4", { seed: 56103, w: 2 }) + `<circle cx="4" cy="4" r="15" fill="#6a4a30"/><circle cx="4" cy="4" r="7.5" fill="#120c0e"/><circle cx="9" cy="-1" r="3.5" fill="#ffffff"/>` + shape(pp(-44, 4, -20, -18, 20, -20, 44, 2, 20, -8, -20, -6), WL.gap, { seed: 56104, line: false }); }
  else s += op_(shape(ell(0, 10, 30, 18, 12), "#5a4a5a", { line: false }), 0.6);
  return s + op_(shape(pp(-46, -2, -30, -26, 0, -34, 30, -26, 46, -2, 30, -16, 0, -22, -30, -16), "#000000", { line: false }), 0.45) + ink(pp(-38, 26, 0, 36, 38, 26), { w: 3, col: "#a8784a", op: 0.8 });
}
function bedLights(mode, o) {
  const Ls = [];
  if (mode === "eve") Ls.push(Lt("eve", [0.42, 1.35, 3.25], { R: 2.8, k: 1.3 }));
  if (mode === "day") Ls.push(Lt("day", [2.9, 1.7, 0.9], { R: 4.8, k: 1.25, amb: 0.14 }));
  if (mode === "torch") Ls.push(Lt("torch", o.torchAt || [-0.2, 1.0, 3.4], { R: 1.7, k: 1.4 }));
  if (mode !== "day") { const nl = o.nightLight ?? 1; Ls.push(Lt(mode, [-0.97, 0.26, 3.5], { R: 0.8 * (0.5 + 0.5 * nl), k: (mode === "night" ? 1.05 : 0.5) * flick(o.t || 0, 3) * nl, hot: "#ffd890", dark: MODES[mode].dark, gr: 320 * nl })); }
  if (mode !== "day") Ls.push(Lt(mode, [2.5, 1.5, 0.9], { R: 2.0, k: 0.3, hot: "#c8d8ff", glow: 0 }));
  if (o.hallLight) Ls.push(Lt(mode, [-0.95, 2.2, -1.0], { R: 2.4, k: o.hallLight, hot: "#ffcf86", glow: 0 }));
  return Ls;
}
function closetIn(K, Ls, o, t) {
  const [c0, c1, cH, cD] = BED.closet, z0 = BED.z1, z1 = z0 + cD, Lc = [Lt("night", [(c0 + c1) / 2, 1.3, z0 + 0.05], { R: 0.8, k: o.closetLit ?? 0.55, hot: "#b88a9a", dark: WL.gap, amb: 0.05, glow: 0 })];
  let s = fq(K, Lc, [[c0, 0, z1], [c1, 0, z1], [c1, cH, z1], [c0, cH, z1]], [0, 0, -1], WL.gapHi, 55500) + fq(K, Lc, [[c0, 0, z0], [c0, 0, z1], [c0, cH, z1], [c0, cH, z0]], [1, 0, 0], WL.gapHi, 55501) + fq(K, Lc, [[c1, 0, z1], [c1, 0, z0], [c1, cH, z0], [c1, cH, z1]], [-1, 0, 0], WL.gapHi, 55502) + fq(K, Lc, [[c0, 0.001, z0], [c1, 0.001, z0], [c1, 0.001, z1], [c0, 0.001, z1]], [0, 1, 0], WL.gap, 55503);
  const S = bin(K);
  S.add([c0, 1.8, z1], ink3(K, [[c0, 1.8, z0 + 0.3], [c1, 1.8, z0 + 0.3]], { w: 3, col: "#4a3a48" }));
  if (!o.emptyCloset) for (let i = 0; i < 4; i++) { const x = lerp(c0 + 0.08, c1 - 0.1, i / 3); if (o.boy && Math.abs(x - (o.boy.pos || BED.boyIn)[0]) < 0.16) continue; cardAt(S, K, null, [x, 0.95, z0 + 0.34 + 0.02 * i], 0.0016, () => shape(pp(-100, -520, 100, -520, 140, -420, 120, 0, -120, 0, -140, -420), ["#3a2a40", "#2e3a4a", "#4a2a30", "#2a3438"][i], { seed: 55510 + i, w: 2.4 }) + ink(pp(0, -520, 0, -560), { w: 4, col: "#6a6a72" }), 0, { lit: 1 }); }
  S.add([c0 + 0.2, 0.1, z1 - 0.1], bx(K, Lc, [c0 + 0.05, 0, z1 - 0.3], [c0 + 0.4, 0.22, z1 - 0.02], "#5a4040", 55520));
  if (o.boy) { const b = o.boy; cardAt(S, K, null, b.pos || BED.boyIn, MPP, () => boy({ pose: "hold", ...b, ...holdHatchet("boy", { gl: b.gl ?? 0.9, up: b.up, ang: b.ang, gy: b.gy, gx: b.gx, flip: b.flip }) }), -0.05, { lit: b.lit ?? 0.86 }); }
  return s + S.out();
}
function closetSmear() {
  // (round 2) a face-paint transfer: an irregular white smudge with a hard dark edge, a broad red band dragged through it
  // and two red drag tails below (paint wiped off a cheek onto the jamb); reads through the torch light
  const P = pp(-70, -120, -20, -136, 40, -118, 74, -70, 60, -10, 78, 52, 46, 118, 4, 98, -36, 130, -64, 70, -82, 10, -60, -40);
  let s = shape(P, "#f2efe8", { seed: 55530, w: 5, jit: 6 }) + dashRow(P.concat([P[0]]), { seed: 55531, gap: 7, len: 4, col: "#8a8478", op: 0.6 });
  s += shape(pp(-52, -70, 20, -84, 58, -52, 44, 10, 10, 30, -40, 18, -60, -20), "#b3201c", { seed: 55532, w: 3, jit: 5 });
  s += ink(pp(-20, 20, -26, 90, -18, 170), { w: 16, col: "#9a1a20", taper: 0.6 }) + ink(pp(30, 0, 36, 70, 30, 140), { w: 11, col: "#9a1a20", taper: 0.6 });
  return s + ink(pp(-40, -96, 30, -104), { w: 6, col: "#ffffff", op: 0.8 });
}
// the hall behind the bedroom door: backdrop (camera inside) or the hall side + floor (camera out in the hall)
function hallBits(K, Ls, o, t, inside) {
  const [d0, d1, dH] = BED.door, x0 = -2.6, x1 = 0.6, z0 = -2.6, HP = "#e8d8b4", Lh = [Lt(o.mode === "day" ? "day" : "eve", [-0.95, 2.3, -1.2], { R: 2.4, k: o.hallLight ?? 0.9, hot: "#ffcf86", dark: MODES[o.mode || "night"].dark })];
  let s = "";
  s += R.litPlane(K, Lh, [[x0, 0, z0], [x1, 0, z0], [x1, 2.4, z0], [x0, 2.4, z0]], [0, 0, 1], HP, 55600, { w: 2 }) + sprigs(K, FrW({ O: [x0, 0, z0], U: [1, 0, 0], n: [0, 0, 1], w: x1 - x0 }), 0, x1 - x0, 0, 2.4, 0.003, { col: "#8a6a9a" });
  s += R.boards3(K, Lh, { x0, x1, z0, z1: 0, y: 0, w: 0.11, ax: "z", up: true, col: WL.floor, colD: WL.floorD, seed: 55610, seg: 0.6, edge: 1.2, gap: 0.003 });
  s += R.litPlane(K, Lh, [[x0, 2.4, z0], [x0, 2.4, 0], [x1, 2.4, 0], [x1, 2.4, z0]], [0, -1, 0], WL.ceil, 55620, { w: 2 });
  for (const [x, nr] of [[x0, [1, 0, 0]], [x1, [-1, 0, 0]]]) s += R.litPlane(K, Lh, nr[0] > 0 ? [[x, 0, z0], [x, 0, 0], [x, 2.4, 0], [x, 2.4, z0]] : [[x, 0, 0], [x, 0, z0], [x, 2.4, z0], [x, 2.4, 0]], nr, HP, 55630 + x, { w: 2 });
  s += halo3(K, [-0.95, 2.3, -1.2], 0.4, "#ffe0a0", (o.hallLight ?? 0.9), 55640);
  const S = bin(K);
  if (o.hallBoy) castIn(K, S, Lh, [{ who: "boy", pos: [-0.95, 0, -0.7], dark: 0.85, lit: 1, hatchet: { gl: 0.9 }, ...o.hallBoy }]);
  s += S.out();
  if (!inside) { const Fh = FrW({ O: [BED.x0, 0, -0.001], U: [1, 0, 0], n: [0, 0, -1], w: 4 }); for (const [a, b, c, d] of cutWall(4, 0, 2.4, [[d0 - BED.x0, d1 - BED.x0, 0, dH]])) s += cover(K, Lh, Fh, a, b, c, d, { col: HP, cover: "paper", flower: "#8a6a9a" }, 55650 + a); s += casing(K, Lh, Fh, d0 - BED.x0, d1 - BED.x0, 0, dH, {}); }
  return s;
}
export function bedroom3(K, t = 0, o = {}) {
  enter(); const mode = o.mode || "night", B = BED, Rm = { x0: B.x0, x1: B.x1, z0: B.z0, z1: B.z1, Y: B.Y }, Ls = bedLights(mode, { ...o, t }), inside = K.C[2] > 0.02;
  const paper = { col: o.stripped ? "#e6e0d0" : "#f0dcd8", cover: "paper", flower: "#c0607a", wain: { h: 0.9, col: WL.pine, cover: "pine" } };
  const [c0, c1, cH] = B.closet, [d0, d1, dH] = B.door, [w0, w1, wy0, wy1] = B.win, W4 = wallsOf(Rm), Fb = FrW(W4[0]), Ff = FrW(W4[1]), Fl = FrW(W4[2]), Fr = FrW(W4[3]);
  let s = `<rect width="1080" height="1920" fill="${mode === "day" ? "#6a5a60" : "#262c58"}"/>`;
  if (inside) s += hallBits(K, Ls, o, t, true);
  s += closetIn(K, Ls, o, t);
  s += shell(K, Ls, Rm, [{ ...paper, holes: [[c0 - B.x0, c1 - B.x0, 0, cH]] }, { ...paper, holes: [[B.x1 - d1, B.x1 - d0, 0, dH]] }, paper, { ...paper, holes: [[B.z1 - w1, B.z1 - w0, wy0, wy1]] }]);
  if (!o.stripped) s += ragRug(K, Ls, [0.1, 0, 1.55], 1.0, 0.7, ["#7a5a8a", "#c86a5a", "#e8c070", "#5a7aa8"]);
  s += casing(K, Ls, Fb, c0 - B.x0, c1 - B.x0, 0, cH, {}) + casing(K, Ls, Ff, B.x1 - d1, B.x1 - d0, 0, dH, {});
  const snowy = o.snow ?? (mode === "eve" || mode === "torch");
  s += winView(K, Ls, Fr, B.z1 - w1, B.z1 - w0, wy0, wy1, (K_) => { let v = ""; for (let i = 0; i < 4; i++) { const c = card(K_, [4.5 + i * 1.2, 0, -1.5 + i * 1.8], 0.004, () => maple({ seed: 56000 + i, leaves: mode === "day" ? 0.6 : 0, night: mode !== "day", snow: snowy })); if (c) v += c.svg; } return v; }, { sky: mode === "day" ? "#bcd6ea" : "#3a4a8a", curtain: "#e8b8c0", open: o.curtainOpen ?? 0.28, t });
  // wall decals: knot hole, crack, posters, mirror, night-light, smear
  const S = bin(K);
  const kn = o.knot ?? 0, kp = Fl.P(B.knot[0], B.knot[1], 0.006);
  decalAt(S, K, null, kp, Fl.U, [0, -1, 0], 0.0015, () => knotHole(kn), 0.2, { lit: 1 });
  if (o.crack || o.dust) decalAt(S, K, Ls, Fl.P(B.crack[0], B.crack[1], 0.006), Fl.U, [0, -1, 0], 0.001, () => ink(pp(-120, -60, -60, -20, 0, -30, 50, 10, 120, 0), { w: 5, col: "#4a2a1a" }) + ink(pp(0, -30, 20, -80), { w: 3, col: "#4a2a1a" }), 0.2);
  if (!o.stripped) { decalAt(S, K, Ls, Fl.P(2.2, 1.85, 0.006), Fl.U, [0, -1, 0], 0.0013, () => poster({ col: "#7ab0e0", kind: 0 }), 0.2); decalAt(S, K, Ls, Fb.P(B.bedY[0] - B.x0 + 0.42, 1.75, 0.006), Fb.U, [0, -1, 0], 0.0012, () => poster({ col: "#e88aa8", kind: 1, seed: 54590 }), 0.2); }
  decalAt(S, K, Ls, Fb.P(0.42 - B.x0, 1.5, 0.008), Fb.U, [0, -1, 0], 0.0012, () => shape(ell(0, 0, 160, 200, 18), "#a8743e", { seed: 56110, w: 3.4 }) + shape(ell(0, 0, 130, 170, 18), "#c8d4e0", { seed: 56111, w: 2.4 }) + op_(shape(pp(-60, -120, 0, -150, -20, 60, -80, 40), "#ffffff", { line: false }), 0.4), 0.2);
  decalAt(S, K, null, Fb.P(B.nl[0] - B.x0, B.nl[1], 0.01), Fb.U, [0, -1, 0], 0.0008, () => nightLight({ on: mode === "day" ? 0 : flick(t, 3) }), 0.1, { lit: 1 });
  if (o.smear) decalAt(S, K, null, Fb.P(c0 - B.x0 + 0.01, 1.2, 0.035), Fb.U, [0, -1, 0], 0.001, () => closetSmear(), -0.1, { lit: 0.85 });   // on the closet's left jamb, clear of the bedpost
  // closet door
  const ca = clamp(o.closet ?? 0.05) * PI * 0.5;
  S.add([lerp(c0, c1, 0.5), 1.0, B.z1 - Math.sin(ca) * 0.35], doorLeaf(K, Ls, [c1, 0, B.z1 - 0.005], [-1, 0, 0], [0, 0, -1], c1 - c0, cH - 0.01, ca, "#d9b080", 56200), -0.02);
  // bedroom door
  const da = clamp(o.door ?? 0) * PI * 0.55;
  S.add([lerp(d0, d1, 0.5), 1.0, Math.sin(da) * 0.4], doorLeaf(K, Ls, [d0, 0, 0.005], [1, 0, 0], [0, 0, 1], d1 - d0, dH - 0.01, da, "#d9b080", 56210, { turn: o.knobTurn || 0 }), 0);
  // beds
  const bO = B.bedO, bY = B.bedY, sl = o.sleepers || {};
  bed3(K, Ls, S, bO[0], bO[1], bO[2], bO[3], { seed: 56300, quilt: "#c85a5a", stripped: o.stripped, who: sl.together ? [{ kind: "older", x: -70, e: sl.older || {} }, { kind: "younger", x: 80, e: sl.younger || {}, tilt: -6 }] : sl.older ? [{ kind: "older", x: 0, e: sl.older }] : null, torch: sl.torch, photo: sl.photo });
  bed3(K, Ls, S, bY[0], bY[1], bY[2], bY[3], { seed: 56400, quilt: "#5a7aa8", patches: ["#5a7aa8", "#f0e0c8", "#e88aa8", "#8ab07a", "#e8c070"], stripped: o.stripped, who: !sl.together && sl.younger ? [{ kind: "younger", x: 0, e: sl.younger }] : null, teddy: !o.stripped });
  // dresser + lamp
  const [r0, r1] = B.dresser;
  let dr = bx(K, Ls, [r0, 0, 3.15], [r1, 0.86, 3.6], WL.pine, 56500, { grain: true }); const DS = []; for (const y of [0.3, 0.58]) DS.push([[r0 + 0.02, y, 3.148], [r1 - 0.02, y, 3.148]]); dr += segs3(K, DS, WL.pineD, 0.008, 0.9);
  S.add([(r0 + r1) / 2, 0.43, 3.35], dr);
  if (!o.stripped) { cardAt(S, K, null, B.lamp, 0.0011, () => tableLamp({ on: mode === "eve" ? 1 : 0 }), -0.05, { lit: mode === "eve" ? 1 : 0.8 }); cardAt(S, K, Ls, [0.62, 0.86, 3.3], 0.0008, () => schoolPhotos({ k: 1 }), -0.04); }
  if (!o.stripped) {
    decalAt(S, K, Ls, Ff.P(B.x1 - 0.55, 1.6, 0.006), Ff.U, [0, -1, 0], 0.0012, () => poster({ col: "#f2e8d0", kind: 3, seed: 54595 }), 0.2);
    decalAt(S, K, Ls, Fr.P(B.z1 - 2.45, 1.55, 0.006), Fr.U, [0, -1, 0], 0.0011, () => poster({ col: "#f6f0e0", kind: 2, seed: 54598 }), 0.2);
    S.add([1.68, 0.5, 1.0], shadowRect(K, 1.44, 1.92, 0.76, 1.24, 0.3) + chair3(K, Ls, 1.68, 1.0, 1, 59010), 0.02);
    cardAt(S, K, Ls, [1.86, 0.93, 1.0], 0.0011, () => cardigan(), -0.06);
    cardAt(S, K, Ls, [0.24, 0.86, 3.3], 0.0006, () => boombox({ t }), -0.06);
    cardAt(S, K, Ls, [0.92, 0, 3.25], 0.0011, () => books({ k: 4 }), -0.02);
    cardAt(S, K, Ls, [1.5, 0, 1.45], 0.0008, () => shape(pp(-60, 0, -50, -24, 40, -30, 70, -10, 60, 0), "#f2f0f0", { seed: 59020, w: 2.2 }) + dashRow(pp(-50, -12, 50, -16), { len: 6, gap: 10, col: "#e88aa8", tw: 3 }), -0.02);
    S.add([0.42, 0.01, 3.3], shadowRect(K, B.dresser[0], B.dresser[1], 3.1, 3.6, 0.32), 2); S.add([-1.5, 0.01, 2.6], shadowRect(K, B.bedO[0], B.bedO[1], B.bedO[2], B.bedO[3], 0.34), 2.5); S.add([1.5, 0.01, 2.6], shadowRect(K, B.bedY[0], B.bedY[1], B.bedY[2], B.bedY[3], 0.34), 2.5); }
  if (o.slippers !== false && !o.stripped) cardAt(S, K, Ls, [-0.75, 0, 2.0], 0.0007, () => shape(ell(-60, -20, 50, 24, 10), "#e88aa8", { seed: 56510, w: 2.4 }) + shape(ell(60, -16, 50, 24, 10), "#e88aa8", { seed: 56511, w: 2.4 }));
  castIn(K, S, Ls, o.people);
  if (o.boyOut) castIn(K, S, Ls, [{ who: "boy", hatchet: { gl: 0.8 }, pose: "hold", ...o.boyOut }]);
  s += S.out();
  if (!o.stripped && mode === "eve") s += motes(K, t, [0.42, 1.4, 3.0], [0.5, 0.45, 0.4], 22, 59030);
  if (mode === "day") s += motes(K, t, [1.5, 1.4, 1.0], [0.4, 0.5, 0.45], 26, 59031);
  if (o.dust) { const cp_ = Fl.P(B.crack[0], B.crack[1] - 0.02, 0.03); s += halo3(K, cp_, 0.16, "#f6ebd2", 0.55 * o.dust, 56601) + R.dustFall(K, t, cp_, { amt: o.dust, len: 1.0, N: 34, seed: 56600, col: "#f6ebd2", thick: 3, spread: 0.11, rate: 0.7 }); }
  if (!inside) s += hallBits(K, Ls, o, t, false);
  s += grade(K, Ls.concat(inside ? [] : [Lt("eve", [-0.95, 2.3, -1.2], { k: 0.9 })]), mode, undefined, (o.lift || []).map((p) => [p, 0.1]));
  for (const tc of o.torches || []) s += beam3(K, tc.pos, tc.at, tc.r || 0.3, "#f2f4ff", tc.op || 0.28);
  // S01: the older girl's face in the near foreground (frame px; her pillow, neck, shoulders, the quilt cut by the frame)
  if (o.fgGirl) { const f = o.fgGirl; setInk(clamp(1 / f.sc, 0.3, 5)); AK = 1 / f.sc; s += dimG(g(inBed({ who: [{ kind: "older", x: 0, e: f.e || {}, tilt: f.tilt || 0 }], quilt: "#c85a5a" }), { x: f.x, y: f.y, sx: f.sc }), f.lit ?? 0.74); AK = 1; setInk(1);}
  return leave(s);
}

// ================================================================ 2. KITCHEN (fall morning; the vent, the mother's photo)
// World: x -2..2, z 0..4, floor y 0, ceiling 2.4. Back wall (z 4): counter + sink (x -2..1.1, top 0.9), the window over
// the sink (x -0.55..0.55, y 1.05..1.85; outside: the porch roof, a maple, THE CAT on the roof at KIT.cat), the toaster,
// cereal boxes. Back-right corner: the harvest-gold fridge (x 1.2..1.9, z 3.3..3.98, door hinged at its right edge, o.fridge
// 0..1). Left wall (x -2): the framed photo of the mother (z 2.4, y 1.6), THE VENT low on the wall (z 1.2, y 0.22, 0.36 x
// 0.2). Right wall (x 2): the wall phone (z 2.6). Table at (0, 0, 1.9) with three chairs. Lino floor, yellow flower paper.
export const KIT = { x0: -2, x1: 2, z0: 0, z1: 4, win: [-0.55, 0.55, 1.05, 1.85], fridge: [1.2, 1.9, 3.3, 3.98, 1.72], table: [0, 0.74, 1.9], vent: [1.5, 0.22], photo: [2.4, 1.6], phone: [2.6, 1.2], cat: [0.3, 1.35, 5.4], toaster: [-1.25, 0.9, 3.72], father: [-0.15, 0, 3.25], chairs: [[-0.33, 2.6, 0], [0.36, 2.6, 0], [0, 1.2, 2]] };
export function kitchen3(K, t = 0, o = {}) {
  enter(); const mode = o.mode || "day", B = KIT, Rm = { x0: B.x0, x1: B.x1, z0: B.z0, z1: B.z1, Y: 2.4 };
  const Ls = [Lt(mode, [0, 1.6, 5.2], { R: 4.6, k: 1.25, amb: 0.14, gr: 600 }), Lt(mode, [0, 2.3, 1.9], { R: 2.4, k: 0.5, glow: 0 })];
  if (o.fridge) Ls.push(Lt(mode, [1.55, 1.0, 3.1], { R: 1.0 + 0.6 * o.fridge, k: 1.4 * o.fridge, hot: "#f4fff4", glow: 0 }));
  const W4 = wallsOf(Rm), Fb = FrW(W4[0]), Fl = FrW(W4[2]), Fr = FrW(W4[3]), [w0, w1, wy0, wy1] = B.win;
  const paper = { col: "#f2e2a8", cover: "paper", flower: "#c8703a", wain: { h: 0.9, col: WL.pine, cover: "pine" } };
  let s = `<rect width="1080" height="1920" fill="#5a4a40"/>`;
  s += shell(K, Ls, Rm, [{ col: "#f2e2a8", cover: "paper", flower: "#c8703a", wain: { h: 1.35, col: "#e8f0dc", cover: "tile" }, holes: [[w0 - B.x0, w1 - B.x0, wy0, wy1]] }, { ...paper, holes: [[1.4, 2.3, 0, 2.05]] }, paper, { ...paper, holes: [[3.0, 3.85, 0, 2.05]] }], { floor: "lino", floorCol: "#c8b890" });
  s += winView(K, Ls, Fb, w0 - B.x0, w1 - B.x0, wy0, wy1, (K_) => { let v = ""; const roof = P3(K_, [[-3, 1.05, 4.3], [3, 1.05, 4.3], [3, 1.6, 6.2], [-3, 1.6, 6.2]]); if (roof) v += poly(roof, "#6a6a72", { seed: 56700, w: 2 }) + segs3(K_, [0, 1, 2, 3, 4, 5].map((i) => [[-3, 1.05 + i * 0.1, 4.3 + i * 0.36], [3, 1.05 + i * 0.1, 4.3 + i * 0.36]]), "#4a4a52", 0.01, 0.8); for (let i = 0; i < 3; i++) { const c = card(K_, [-2.5 + i * 2.6, -1, 9 + i], 0.006, () => maple({ seed: 56710 + i, leaves: 1 })); if (c) v += c.svg; } const c = card(K_, B.cat, 0.0011, () => witnessCat({ t, dim: 0.9 })); if (c && o.cat !== false) v += c.svg; return v; }, { sky: "#f2d8a8", curtain: "#f2f0e0", open: 0.18, t });
  const S = bin(K);
  // counter run + sink + upper cabinets
  let ct = bx(K, Ls, [B.x0, 0, 3.4], [1.12, 0.86, 4.0], WL.pine, 56800, { grain: true }) + bx(K, Ls, [B.x0, 0.86, 3.36], [1.14, 0.92, 4.0], "#d8a058", 56801);
  const DS = []; for (let x = -1.6; x < 1.1; x += 0.45) DS.push([[x, 0.05, 3.398], [x, 0.8, 3.398]]); ct += segs3(K, DS, WL.pineD, 0.008, 0.8);
  const sq = P3(K, [[-0.4, 0.921, 3.5], [0.4, 0.921, 3.5], [0.4, 0.921, 3.9], [-0.4, 0.921, 3.9]]); if (sq) ct += poly(sq, "#9aa4ae", { seed: 56802, w: 2 });
  ct += ink3(K, [[0, 0.92, 3.95], [0, 1.15, 3.95], [0, 1.18, 3.78]], { w: clamp(pxAt(K, [0, 1, 3.9]) * 0.025, 2, 9), col: "#b8c0c8" });
  S.add([-0.4, 0.5, 3.7], ct);
  S.add([-1.3, 1.85, 3.85], bx(K, Ls, [B.x0, 1.5, 3.65], [-0.75, 2.2, 4.0], WL.pine, 56803, { grain: true }) + bx(K, Ls, [0.75, 1.5, 3.65], [1.12, 2.2, 4.0], WL.pine, 56804, { grain: true }));
  cardAt(S, K, Ls, B.toaster, 0.0011, () => toaster({ smoke: o.smoke ?? 0.8, t }), -0.05);
  for (let i = 0; i < 3; i++) cardAt(S, K, Ls, [-1.85 + i * 0.16, 0.92, 3.8], 0.0011, () => cereal({ col: ["#e84a3a", "#f2c84a", "#4a8ad8"][i], seed: 54640 + i * 5 }), -0.04);
  if (o.plate !== false) cardAt(S, K, Ls, [-0.75, 0.92, 3.6], 0.0011, () => toastPlate({ burnt: 1 }), -0.06);
  // fridge
  const [f0, f1, fz0, fz1, fH] = B.fridge, fo = clamp(o.fridge || 0);
  let fr = bx(K, Ls, [f0, 0, fz0 + 0.04], [f1, fH, fz1], WL.harvest, 56810, { skip: fo > 0.05 ? ["front"] : [] });
  if (fo > 0.05) { const id = uid("fi"), Q = P3(K, [[f0 + 0.02, 0.05, fz0 + 0.04], [f1 - 0.02, 0.05, fz0 + 0.04], [f1 - 0.02, fH - 0.05, fz0 + 0.04], [f0 + 0.02, fH - 0.05, fz0 + 0.04]]); const d = R.decal(K, [f0 + 0.02, fH - 0.05, fz0 + 0.04], [1, 0, 0], [0, -1, 0], 0.001, () => fridgeInside({ gap: o.gap ?? 1 })); if (Q && d) fr += `<clipPath id="${id}"><path d="${pth(Q)}Z"/></clipPath><g clip-path="url(#${id})">${d.svg}</g>`; }
  else { decalAt(S, K, Ls, [f0 + 0.08, 1.45, fz0 + 0.035], [1, 0, 0], [0, -1, 0], 0.0009, () => magnets(), -0.3); }
  fr += slab(K, Ls, [f1, 0.02, fz0 + 0.04], vadd(vscale([-1, 0, 0], Math.cos(fo * 1.9) * (f1 - f0)), [0, 0, -1], Math.sin(fo * 1.9) * (f1 - f0)), [0, fH - 0.04, 0], [0, 0, -0.04], WL.harvest, 56820);
  S.add([(f0 + f1) / 2, 0.9, fz0 + 0.3], fr);
  // table + chairs + breakfast
  const [tx, ty, tz] = B.table;
  let tb = ""; for (const [a, b] of [[-0.56, -0.42], [0.56, -0.42], [-0.56, 0.42], [0.56, 0.42]]) tb += bx(K, Ls, [tx + a - 0.03, 0, tz + b - 0.03], [tx + a + 0.03, ty - 0.04, tz + b + 0.03], WL.pineD, 56831 + a * 10 + b);
  tb += bx(K, Ls, [tx - 0.62, ty - 0.04, tz - 0.48], [tx + 0.62, ty, tz + 0.48], WL.pine, 56830, { grain: true });   // the top AFTER the legs: a far leg was painting over the tabletop
  S.add([tx, ty, tz], tb, -0.02);
  for (const [cx, cz, side] of B.chairs) if (!(side === 2 && o.frontChair === false)) S.add([cx, 0.5, cz], chair3(K, Ls, cx, cz, side, 56840 + cx * 10));
  for (const [i, x] of [[0, -0.35], [1, 0.3]]) { cardAt(S, K, Ls, [x, ty, tz - 0.1 + i * 0.1], 0.0008, () => mug({ col: i ? "#d85a4a" : "#e8d070", steam: 1, t: t + i * 1.3 }), -0.3); }
  cardAt(S, K, Ls, [0.05, ty, tz + 0.2], 0.001, () => cereal({ col: "#f2c84a" }), -0.3);
  cardAt(S, K, Ls, [-0.3, ty, tz + 0.28], 0.0008, () => fruitBowl(), -0.25);
  S.add([tx, 0.01, tz], shadowRect(K, tx - 0.62, tx + 0.62, tz - 0.48, tz + 0.48, 0.3), 2.5);
  cardAt(S, K, Ls, [0.72, 0.92, 3.72], 0.0009, () => dishRack(), -0.05);
  decalAt(S, K, Ls, Fl.P(3.15, 1.75, 0.008), Fl.U, [0, -1, 0], 0.0009, () => calendar(), 0.1);
  decalAt(S, K, Ls, Fr.P(2.35, 1.82, 0.01), Fr.U, [0, -1, 0], 0.0012, () => coatRail(), 0.1, { lo: 0.7 });
  // left wall: the mother's photo + THE VENT; right wall: the phone
  decalAt(S, K, Ls, Fl.P(B.photo[0], B.photo[1], 0.01), Fl.U, [0, -1, 0], 0.0011, () => momPhoto(), 0.1, { lo: 0.75 });
  decalAt(S, K, null, Fl.P(B.vent[0], B.vent[1], 0.005), Fl.U, [0, -1, 0], 0.0013, () => vent({ pale: o.pale || 0, t }), 0.1, { lit: 0.95 });
  decalAt(S, K, Ls, Fr.P(B.z1 - B.phone[0], 1.75, 0.01), Fr.U, [0, -1, 0], 0.0011, () => wallPhone(), 0.1);
  castIn(K, S, Ls, o.people);
  s += S.out() + motes(K, t, [0, 1.3, 3.0], [0.6, 0.5, 0.7], 26, 59040) + grade(K, Ls, mode);
  return leave(s);
}
function chair3(K, Ls, cx, cz, side, seed) { const w = 0.22, b = side ? [cx + side * 0.2, cz] : [cx, cz + 0.2]; let s = ""; for (const [a, c] of [[-w, -w], [w, -w], [-w, w], [w, w]]) s += bx(K, Ls, [cx + a - 0.02, 0, cz + c - 0.02], [cx + a + 0.02, 0.45, cz + c + 0.02], WL.pineD, seed + a * 10 + c); s += bx(K, Ls, [cx - w, 0.45, cz - w], [cx + w, 0.49, cz + w], WL.pine, seed + 5); s += side === 2 ? bx(K, Ls, [cx - w, 0.49, cz - 0.22], [cx + w, 0.95, cz - 0.18], WL.pine, seed + 6) : side ? bx(K, Ls, [b[0] - 0.02 * side, 0.49, cz - w], [b[0] + 0.02 * side, 0.95, cz + w], WL.pine, seed + 6) : bx(K, Ls, [cx - w, 0.49, b[1] - 0.02], [cx + w, 0.95, b[1] + 0.02], WL.pine, seed + 6); return s; }
// the vent: the pale shape (o.pale) sits BEHIND an opaque plate cut by the slots, so it only shows through them
export function vent(o = {}) { const { pale = 0, t = 0, seed = 56900 } = o; let s = poly(pp(-180, -100, 180, -100, 180, 100, -180, 100), "#e8e2d0", { seed, w: 3.4 }); const id = uid("vt"); let slots = ""; for (let i = 0; i < 6; i++) slots += `M-150,${-76 + i * 28}h300v14h-300Z`; s += `<path d="${slots}" fill="${WL.gap}"/>`; if (pale > 0.001 && pale < 0.999) { const cx = lerp(-260, 260, pale), RX = 72, RY = 90; let d = ""; for (let i = 0; i < 6; i++) { const y0 = -76 + i * 28, ym = y0 + 7, q = 1 - (ym / RY) ** 2; if (q <= 0) continue; const hw = RX * Math.sqrt(q), a = Math.max(-150, cx - hw), b = Math.min(150, cx + hw); if (b > a) d += `M${n(a)},${y0}H${n(b)}v14H${n(a)}Z`; } if (d) s += `<path d="${d}" fill="#e8e0e6" opacity="0.88"/>`; } for (let i = 0; i < 6; i++) s += ink(pp(-150, -76 + i * 28, 150, -76 + i * 28), { w: 2.6, col: "#b8b0a0" }); for (const [x, y] of [[-162, -84], [162, -84], [-162, 84], [162, 84]]) s += `<circle cx="${x}" cy="${y}" r="6" fill="#a8a090" stroke="${PAL.ink}" stroke-width="1.5"/>`; return s; }
function magnets() { let s = ""; [["#e84a3a", 0, 0], ["#4a8ad8", 160, 40], ["#5ab05a", 60, 160], ["#f2c84a", 220, 220]].forEach(([c, x, y], i) => { s += i % 2 ? shape(ell(x, y, 30, 30, 8), c, { seed: 56950 + i, w: 2 }) : poly(pp(x - 30, y - 30, x + 30, y - 30, x + 30, y + 30, x - 30, y + 30), c, { seed: 56950 + i, w: 2 }); }); return s + poly(pp(80, 60, 200, 60, 200, 200, 80, 200), "#f6f2e6", { seed: 56960, w: 2 }) + shape(pp(110, 170, 140, 100, 170, 170), "#5a9a4a", { seed: 56961, w: 1.6 }); }
// the fridge inside (design px, 660 wide, from the top): shelves, jars, milk, and THE GAP where food was + crumbs
// inside the fridge (decal px, 660 x 1620, origin top-left): full shelves, and on the middle shelf ONE cleared spot (o.gap):
// a clean ring where a plate stood, big crumbs and a crust, the packed food right beside it
export function fridgeInside(o = {}) { const { gap = 1, seed = 57000 } = o; let s = `<rect x="0" y="0" width="660" height="1620" fill="#eef6f2"/>`;
  for (const y of [380, 760, 1140]) s += poly(pp(10, y, 650, y, 650, y + 16, 10, y + 16), "#c8d8e0", { seed: seed + y, w: 2 });
  s += g(jarRow({ k: 3 }), { x: 200, y: 376 }) + poly(pp(470, 376, 600, 376, 600, 160, 535, 110, 470, 160), "#f6f6f0", { seed: seed + 1, w: 3 }) + poly(pp(470, 250, 600, 250, 600, 300, 470, 300), "#4a8ad8", { seed: seed + 2, w: 2 });
  s += poly(pp(440, 756, 620, 756, 620, 680, 440, 680), "#f2d04a", { seed: seed + 3, w: 3 }) + dots(450, 690, 160, 50, 6, { seed: seed + 4, col: "#e0b030", r0: 6 }) + poly(pp(440, 680, 620, 680, 640, 660, 460, 660), "#f8e070", { seed: seed + 5, w: 2 });
  s += poly(pp(330, 756, 430, 756, 430, 700, 330, 700), "#f6f2e0", { seed: seed + 6, w: 2.4 }) + poly(pp(330, 700, 430, 700, 420, 680, 340, 680), "#e8c84a", { seed: seed + 7, w: 2 });
  if (gap > 0.5) s += op_(shape(ell(170, 746, 120, 16, 14), "#c8c0b0", { line: false }), 0.7) + ink(ell(170, 744, 120, 16, 16).concat([[290, 744]]), { w: 2.4, col: "#a89a80", op: 0.8 }) + dots(60, 726, 230, 26, 18, { seed: seed + 8, col: "#b8802a", r0: 7, op: 0.95 }) + shape(pp(120, 742, 160, 732, 210, 736, 202, 748, 130, 750), "#a8702a", { seed: seed + 9, w: 2 });
  else s += g(toastPlate({ burnt: 0 }), { x: 170, y: 746, sx: 0.7 });
  s += g(mug({ col: "#e6e0d0" }), { x: 110, y: 1136 }) + g(cereal({ col: "#f6f6f0" }), { x: 300, y: 1136, sx: 0.9 }) + shape(ell(500, 1110, 110, 30, 14), "#e8e0d0", { seed: seed + 10, w: 2.4 }) + shape(ell(500, 1100, 90, 20, 12), "#c84a3a", { seed: seed + 11, w: 1.6 });
  for (const x of [20, 340]) s += poly(pp(x, 1180, x + 300, 1180, x + 300, 1600, x, 1600), "#dde8e4", { seed: seed + x, w: 2.4 }) + ink(pp(x + 100, 1220, x + 200, 1220), { w: 6, col: "#b8c8c0" }) + shape(ell(x + 150, 1440, 70, 50, 10), x < 100 ? "#7ab05a" : "#e8702a", { seed: seed + x + 1, w: 2, jit: 4 });
  return s + op_(shape(pp(0, 0, 660, 0, 660, 1620, 0, 1620), "#ffffff", { line: false }), 0.12); }

// ================================================================ 3. LIVING ROOM (wood panelling, the TV)
// World: x -2.4..2.4, z 0..4.2. Back wall (z 4.2, dark panelling): THE TV (cabinet x -0.1..0.7 on a stand, screen facing
// -z at z 3.55, rabbit ears), macrame to its left, the window (x -2.0..-1.0) with curtains. Left wall: the plaid sofa
// (x -2.4..-1.55, z 1.1..3.2). Right wall (x 2.4: flower paper over pine): school photos, THE KETCHUP SMEAR at LIV.smear,
// the lamp on its side table at (1.9, 0, 3.5). Rag rug in the middle.
export const LIV = { x0: -2.4, x1: 2.4, z0: 0, z1: 4.2, tv: [-0.1, 0.7, 3.55, 4.0], smear: [2.0, 1.35], sofa: [-2.4, -1.55, 1.1, 3.2], lamp: [1.9, 0, 3.5] };
export function living3(K, t = 0, o = {}) {
  enter(); const mode = o.mode || "day", B = LIV, Rm = { x0: B.x0, x1: B.x1, z0: B.z0, z1: B.z1, Y: 2.4 }, [t0, t1, tz0, tz1] = B.tv, ch = o.channel ?? 0;
  const Ls = [mode === "day" ? Lt("day", [-1.5, 1.6, 5.4], { R: 4.8, k: 1.15, amb: 0.14 }) : Lt(mode, [1.9, 1.3, 3.5], { R: 2.6, k: 1.2 }), Lt(mode, [(t0 + t1) / 2, 0.75, tz0 - 0.3], { R: 1.2, k: 0.7, hot: ch < 0.5 ? "#e8f0ff" : "#bcd8ff", glow: 0 })];
  const W4 = wallsOf(Rm), Fb = FrW(W4[0]), Fr = FrW(W4[3]);
  const panel = { col: "#9a6a42", cover: "panel" }, paper = { col: "#eee0c0", cover: "paper", flower: "#b8506a", wain: { h: 0.9, col: WL.pine, cover: "pine" } };
  let s = `<rect width="1080" height="1920" fill="#4a3a34"/>` + shell(K, Ls, Rm, [{ ...panel, holes: [[0.4, 1.4, 0.9, 1.95]] }, { ...panel, holes: [[0.3, 1.2, 0, 2.05]] }, panel, paper], { floor: "boards" });
  s += winView(K, Ls, Fb, 0.4, 1.4, 0.9, 1.95, (K_) => { let v = ""; for (let i = 0; i < 3; i++) { const c = card(K_, [-3 + i * 2, -0.5, 8 + i], 0.005, () => maple({ seed: 57200 + i, leaves: mode === "day" ? 1 : 0, night: mode !== "day", snow: o.snow })); if (c) v += c.svg; } return v; }, { sky: mode === "day" ? "#f2d8a8" : "#3a4a8a", curtain: "#c8a050", open: 0.2, t });
  s += ragRug(K, Ls, [0.1, 0, 2.0], 1.3, 0.9, ["#8a4a3a", "#e8c070", "#5a6a8a", "#c86a5a", "#6a8a5a"]);
  const S = bin(K);
  // TV on its stand
  let tv = bx(K, Ls, [t0 + 0.05, 0, tz0 + 0.05], [t1 - 0.05, 0.42, tz1], "#6a4428", 57300) + bx(K, Ls, [t0, 0.42, tz0], [t1, 1.02, tz1], "#8a5a34", 57301, { grain: true });
  const scr = R.decal(K, [t0 + 0.06, 0.96, tz0 - 0.003], [1, 0, 0], [0, -1, 0], 0.0013, () => `<rect x="0" y="0" width="420" height="380" rx="26" fill="#1a1a22"/>` + g(tvScreen(ch, t), { x: 210, y: 180, sx: 0.95, sy: 1.08 }) + `<rect x="12" y="10" width="396" height="350" rx="40" fill="none" stroke="#2a2a30" stroke-width="16"/>`);
  if (scr) tv += scr.svg;
  for (let i = 0; i < 2; i++) { const p = proj(K, [t1 - 0.09, 0.85 - i * 0.12, tz0 - 0.004]), c = toCam(K, [t1 - 0.09, 0.8, tz0]); if (p && c[2] > 0.3) tv += shape(ell(p[0], p[1], 0.022 * K.f3 / c[2], 0.022 * K.f3 / c[2], 10), "#c8c0b0", { seed: 57310 + i, w: 2 }); }
  for (const sd of [-1, 1]) tv += ink3(K, [[(t0 + t1) / 2, 1.02, (tz0 + tz1) / 2], [(t0 + t1) / 2 + sd * 0.28, 1.62, (tz0 + tz1) / 2 + 0.05]], { w: clamp(pxAt(K, [0.3, 1.3, 3.8]) * 0.008, 1.5, 5), col: "#c8ccd4" }) + halo3(K, [(t0 + t1) / 2 + sd * 0.28, 1.62, (tz0 + tz1) / 2 + 0.05], 0.015, "#ffffff", 1, 57320);
  S.add([(t0 + t1) / 2, 0.6, tz0 + 0.2], tv);
  if (mode !== "day" || ch >= 0) s += "";
  // sofa (plaid), side table + lamp, coffee table
  const [s0, s1, sz0, sz1] = B.sofa, pc = "#7a3a2a"; let so = bx(K, Ls, [s0 + 0.05, 0, sz0], [s1, 0.42, sz1], pc, 57400) + bx(K, Ls, [s0, 0, sz0], [s0 + 0.25, 0.92, sz1], pc, 57401) + bx(K, Ls, [s0, 0, sz0 - 0.18], [s1, 0.62, sz0], pc, 57402) + bx(K, Ls, [s0, 0, sz1], [s1, 0.62, sz1 + 0.18], pc, 57403);
  for (let i = 0; i < 3; i++) so += bx(K, Ls, [s0 + 0.25, 0.42, lerp(sz0, sz1, i / 3) + 0.01], [s1 + 0.02, 0.55, lerp(sz0, sz1, (i + 1) / 3) - 0.01], "#8a4a32", 57410 + i);
  const PL = []; for (let z = sz0 + 0.08; z < sz1; z += 0.16) PL.push([[s1 + 0.021, 0.02, z], [s1 + 0.021, 0.55, z]], [[s0 + 0.26, 0.551, z], [s1 + 0.02, 0.551, z]]); for (let y = 0.08; y < 0.55; y += 0.14) PL.push([[s1 + 0.021, y, sz0], [s1 + 0.021, y, sz1]]); so += segs3(K, PL, "#e8c070", 0.012, 0.55);
  S.add([(s0 + s1) / 2, 0.45, (sz0 + sz1) / 2], so);
  S.add([1.9, 0.3, 3.5], bx(K, Ls, [1.7, 0, 3.3], [2.1, 0.6, 3.7], WL.pineD, 57420));
  cardAt(S, K, null, [1.9, 0.6, 3.5], 0.0012, () => tableLamp({ on: mode === "day" ? 0 : 1 }), -0.05, { lit: 0.95 });
  S.add([0.1, 0.2, 1.8], bx(K, Ls, [-0.4, 0.36, 1.5], [0.6, 0.42, 2.1], WL.pine, 57430) + bx(K, Ls, [-0.35, 0, 1.55], [0.55, 0.36, 2.05], WL.pineD, 57431));
  decalAt(S, K, Ls, Fb.P(1.75, 2.1, 0.01), Fb.U, [0, -1, 0], 0.0018, () => macrame(), 0.1);
  decalAt(S, K, Ls, Fr.P(B.z1 - 3.2, 1.75, 0.01), Fr.U, [0, -1, 0], 0.0012, () => schoolPhotos({ k: 3 }), 0.1);
  if (o.smear != null && o.smear !== false) { decalAt(S, K, null, Fr.P(B.z1 - B.smear[0], B.smear[1], 0.006), Fr.U, [0, -1, 0], 0.0011, () => ketchupSmear({ drip: o.drip ?? 1, smear: o.smear, t }), 0.05, { lit: 0.4 + 0.55 * clamp(o.msgLight ?? 1) }); if ((o.msgLight ?? 1) > 0.02) S.add(Fr.P(B.z1 - B.smear[0], B.smear[1] + 0.2, 0.05), halo3(K, Fr.P(B.z1 - B.smear[0], B.smear[1] + 0.2, 0.05), 0.55, "#ffcf86", 0.6 * clamp(o.msgLight ?? 1), 57590), -0.2); cardAt(S, K, null, Fr.P(B.z1 - B.smear[0] + 0.12, 0.93, 0.07), 0.00085, () => ketchupBottle(), -0.1, { lit: 0.95 }); }
  castIn(K, S, Ls, o.people);
  s += S.out() + (mode === "day" ? motes(K, t, [-0.2, 1.3, 2.8], [0.6, 0.5, 0.8], 26, 59050) : motes(K, t, [1.85, 1.25, 3.3], [0.35, 0.4, 0.35], 18, 59051)) + grade(K, Ls, mode);
  return leave(s);
}
// THE KETCHUP MESSAGE (Jonny's approved exception to the no-lettering rule; nothing else in the episode carries letters):
// "I'M STILL / HERE. / COME / FIND ME." finger-painted in ketchup on the flowered paper: big uneven capitals, a dark
// under-edge, a wet highlight, finger-press blobs at stroke starts, drips running from the low strokes, a few smudges.
// o.smear 0..1 writes it word by word (true = all), o.drip 0..1 the drips' length. Origin = the block's centre; letters
// are H = 148 px tall (0.163 m at the living-room decal scale).
const KFONT = {
  I: [0.16, [[[0.06, 0], [0.08, 1]]]], "'": [0.14, [[[0.06, 0], [0.04, 0.28]]]], ".": [0.2, [[[0.08, 0.93], [0.1, 0.97]]]],
  M: [0.86, [[[0.02, 1], [0.05, 0.02], [0.43, 0.64], [0.8, 0.02], [0.84, 1]]]],
  S: [0.72, [[[0.68, 0.12], [0.44, 0], [0.16, 0.04], [0.05, 0.24], [0.22, 0.44], [0.52, 0.54], [0.7, 0.74], [0.6, 0.94], [0.3, 1], [0.03, 0.88]]]],
  T: [0.8, [[[0, 0.03], [0.8, 0]], [[0.41, 0.02], [0.43, 1]]]], L: [0.64, [[[0.03, 0], [0.04, 1], [0.64, 0.97]]]],
  H: [0.7, [[[0.03, 0], [0.02, 1]], [[0.67, 0], [0.68, 1]], [[0.03, 0.5], [0.67, 0.47]]]],
  E: [0.64, [[[0.62, 0.02], [0.03, 0], [0.04, 1], [0.64, 0.98]], [[0.04, 0.5], [0.5, 0.49]]]],
  R: [0.68, [[[0.03, 1], [0.03, 0], [0.4, 0.01], [0.6, 0.12], [0.62, 0.32], [0.42, 0.48], [0.04, 0.5]], [[0.3, 0.5], [0.68, 1]]]],
  C: [0.74, [[[0.7, 0.16], [0.5, 0.01], [0.22, 0.04], [0.04, 0.36], [0.05, 0.72], [0.28, 0.99], [0.58, 0.98], [0.74, 0.82]]]],
  O: [0.82, [Array.from({ length: 13 }, (_, i) => { const a = -PI / 2 - 0.3 + i / 12 * 2 * PI; return [0.41 + 0.4 * Math.cos(a), 0.5 + 0.5 * Math.sin(a)]; })]],
  F: [0.62, [[[0.62, 0.02], [0.03, 0], [0.04, 1]], [[0.04, 0.48], [0.5, 0.47]]]],
  N: [0.72, [[[0.03, 1], [0.03, 0], [0.68, 1], [0.7, 0]]]],
  D: [0.7, [[[0.03, 0], [0.03, 1], [0.36, 0.98], [0.62, 0.76], [0.68, 0.46], [0.56, 0.14], [0.3, 0], [0.03, 0]]]],
};
const KLINES = [["I'M", "STILL"], ["HERE."], ["COME"], ["FIND", "ME."]];
const cutPts = (P, f) => { if (f >= 1) return P; const L = [0]; for (let i = 1; i < P.length; i++) L[i] = L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); const T = L[L.length - 1] * f, o = [P[0]]; for (let i = 1; i < P.length; i++) { if (L[i] <= T) { o.push(P[i]); continue; } const k = (T - L[i - 1]) / ((L[i] - L[i - 1]) || 1); o.push([lerp(P[i - 1][0], P[i][0], k), lerp(P[i - 1][1], P[i][1], k)]); break; } return o; };
export function ketchupSmear(o = {}) {
  const { drip = 1, seed = 57500 } = o, sm = o.smear === undefined || o.smear === true ? 1 : clamp(+o.smear || 0), H = 148, lead = H * 1.36, gap = H * 0.2, spc = H * 0.44;
  const words = []; KLINES.forEach((ws, li) => { let w = 0; ws.forEach((wd, k) => { for (const ch of wd) w += KFONT[ch][0] * H + gap; if (k < ws.length - 1) w += spc - gap; }); let x = -w / 2 + (h2(seed, li, 1) - 0.5) * H * 0.5; const y0 = -lead * 1.5 + li * lead + (li >= 2 ? H * 0.12 : 0) - H / 2 - 190;
    ws.forEach((wd) => { const strokes = []; for (const ch of wd) { const [adv, S] = KFONT[ch], ci = words.length * 10 + strokes.length, sc = 1 + (h2(seed, ci, 2) - 0.5) * 0.12, dy = (h2(seed, ci, 3) - 0.5) * H * 0.1, sl = (h2(seed, ci, 4) - 0.5) * 0.1;
        for (const st of S) strokes.push({ ch, pts: st.map(([u, v], j) => [x + (u + sl * (1 - v)) * H * sc + (h2(seed, ci, j, 5) - 0.5) * 7, y0 + dy + v * H * sc + (h2(seed, ci, j, 6) - 0.5) * 7]) });
        x += adv * H + gap; } words.push(strokes); x += spc - gap; }); });
  let under = "", main = "", hi = "", drips = "", blobs = ""; const nw = words.length, wv = sm * nw;
  words.forEach((strokes, wi) => { const f = clamp(wv - wi); if (f <= 0) return; const tot = strokes.length;
    strokes.forEach((st, si) => { const fs = clamp(f * tot - si); if (fs <= 0) return; const P = cutPts(st.pts, fs), sd = seed + wi * 40 + si, w = H * (0.16 + 0.04 * h2(sd, 1)), dot = st.ch === "." || st.ch === "'";
      if (dot) { const [x, y] = P[0]; under += shape(ell(x + 2, y + 3, w * 0.62, w * 0.66, 9), "#7a160c", { line: false, seed: sd, jit: 2 }); main += shape(ell(x, y, w * 0.55, w * 0.6, 9), "#d8431f", { line: false, seed: sd + 1, jit: 2 }); hi += `<circle cx="${n(x - w * 0.15)}" cy="${n(y - w * 0.2)}" r="${n(w * 0.14)}" fill="#ff9a78" opacity="0.7"/>`; return; }
      under += ink(P.map(([x, y]) => [x + 2.5, y + 3.5]), { w: w + 7, col: "#7a160c", seed: sd, taper: 0.08, wob: 2.4 });
      main += ink(P, { w, col: "#d8431f", seed: sd + 1, taper: 0.12, wob: 2.6, press: 0.5 });
      if (P.length > 1) { hi += ink(P.map(([x, y]) => [x - w * 0.18, y - w * 0.16]), { w: w * 0.22, col: "#ff9a78", seed: sd + 2, op: 0.55, taper: 0.5 }); blobs += shape(ell(P[0][0], P[0][1], w * 0.62, w * 0.56, 9), "#c8381a", { line: false, seed: sd + 3, jit: 2 }); }
      // drips: from the lowest point of some strokes, once the stroke is complete; the board's o.drip grows them
      if (fs >= 1 && h2(sd, 7) > 0.55) { const lo = P.reduce((a, b) => (b[1] > a[1] ? b : a)), L = H * (0.25 + 0.9 * h2(sd, 8)) * clamp(drip) * clamp(f * 1.4 - 0.2), x = lo[0] + (h2(sd, 9) - 0.5) * w * 0.5;
        if (L > 3) drips += ink(pp(x, lo[1], x + 1.5, lo[1] + L * 0.6, x + 0.5, lo[1] + L), { w: w * 0.34, col: "#c03a1a", taper: 0.25 }) + `<circle cx="${n(x + 0.5)}" cy="${n(lo[1] + L)}" r="${n(w * 0.22)}" fill="#c03a1a"/>`; }
    }); });
  // smudges: a wiped finger beside the words and a palm drag at the end (faint, under the letters)
  let smg = ""; if (sm > 0.2) for (const [x, y, a, k] of [[-430, -420, 0.3, 0], [380, -150, -0.2, 1], [-400, 140, 0.15, 2]]) { if (sm < 0.2 + k * 0.3) continue; smg += op_(shape(pp(x - 60, y - 14, x + 50, y - 30 + a * 60, x + 70, y + 4 + a * 60, x - 50, y + 22), "#c8381a", { line: false, seed: seed + 90 + k, jit: 8 }), 0.32) + ink(pp(x - 50, y - 6, x + 60, y - 18 + a * 60), { w: 5, col: "#8a1e10", op: 0.35 }); }
  return smg + under + blobs + main + drips + hi;
}
// the squeezed ketchup bottle lying on its side (no label): origin at its lower side, nozzle to the left
export function ketchupBottle(o = {}) { const { seed = 57560 } = o; return shape(pp(-120, -10, -80, -4, 90, -6, 150, -16, 160, -60, 140, -96, 80, -88, 20, -70, -40, -92, -80, -86, -120, -70), "#cc3a1c", { seed, w: 3.2 }) + poly(pp(-150, -60, -120, -70, -120, -12, -150, -22), "#f0ece0", { seed: seed + 1, w: 2.6 }) + poly(pp(-178, -46, -150, -52, -150, -30, -178, -36), "#f0ece0", { seed: seed + 2, w: 2.2 }) + ink(pp(-60, -78, 40, -64, 120, -80), { w: 5, col: "#ffe0d0", op: 0.6 }) + shape(ell(-196, -30, 14, 10, 8), "#D8431F", { seed: seed + 3, line: false }); }
export const BATH = { x0: -1, x1: 1, z0: 0, z1: 2.4, toilet: [0, 0, 2.2] };
export function bathroom3(K, t = 0, o = {}) {
  enter(); const mode = o.mode || "day", B = BATH, Rm = { x0: B.x0, x1: B.x1, z0: B.z0, z1: B.z1, Y: 2.4 };
  const Ls = [Lt(mode, [0, 2.3, 1.3], { R: 2.6, k: 1.2, amb: 0.14, hot: mode === "day" ? "#fff6e0" : undefined }), Lt(mode, [0, 2.0, 3.0], { R: 2, k: 0.4, glow: 0 })];
  const tiles = { col: "#e8e8e0", cover: "paper", flower: "#6aa88a", sp: 0.26, wain: { h: 1.2, col: "#f2c8cc", cover: "tile" } }, W4 = wallsOf(Rm), Fb = FrW(W4[0]), Fl = FrW(W4[2]), Fr = FrW(W4[3]);
  let s = `<rect width="1080" height="1920" fill="#5a4a50"/>` + shell(K, Ls, Rm, [{ ...tiles, holes: [[0.7, 1.3, 1.6, 2.1]] }, { ...tiles, holes: [[0.6, 1.4, 0, 2.05]] }, tiles, tiles], { floor: "tile", floorCol: "#b8e0d0" });
  s += winView(K, Ls, Fb, 0.7, 1.3, 1.6, 2.1, null, { sky: "#e8f0f4" });
  const S = bin(K);
  cardAt(S, K, Ls, B.toilet, 0.0011, () => toilet({ up: o.seat ?? 1 }), 0, { lo: 0.8 });
  cardAt(S, K, Ls, [0.42, 1.12, 2.36], 0.0009, () => tube(pp(-20, 0, -20, -100, 20, -100, 20, 0), [80, 80, 80, 80], "#f4f0e6", { seed: 57600, w: 2.4 }), 0.1);
  S.add([-0.8, 0.5, 1.3], tube3s(K, Ls, -0.85, 1.3) + bx(K, Ls, [-1.0, 0.78, 1.05], [-0.6, 0.9, 1.55], "#f4f2ee", 57610));
  decalAt(S, K, Ls, Fl.P(1.0, 1.85, 0.01), Fl.U, [0, -1, 0], 0.001, () => poly(pp(0, 0, 500, 0, 500, 560, 0, 560), "#e8eef2", { seed: 57620, w: 3.4 }) + poly(pp(24, 24, 476, 24, 476, 536, 24, 536), "#b8ccd8", { seed: 57621, w: 2 }) + op_(shape(pp(80, 60, 200, 60, 90, 300), "#ffffff", { line: false }), 0.5), 0.1, { minZ: 0.9 });   // minZ: the mirror beside the S05c camera projected as a blue wedge
  S.add([0.62, 0.3, 0.85], bx(K, Ls, [0.25, 0, 0.1], [1.0, 0.55, 1.6], "#f4f2ee", 57630) + bx(K, Ls, [0.3, 0.42, 0.15], [0.95, 0.56, 1.55], "#c8dce8", 57631));
  S.add([0.25, 1.3, 0.85], fq(K, Ls, [[0.25, 0.5, 0.1], [0.25, 0.5, 1.0], [0.25, 2.1, 1.0], [0.25, 2.1, 0.1]], [-1, 0, 0], "#f0e0f0", 57640, { cull: false }) + segs3(K, [0.25, 0.4, 0.55, 0.7, 0.85].map((z) => [[0.248, 0.5, z], [0.248, 2.1, z]]), "#c8a8d0", 0.006, 0.7));
  decalAt(S, K, Ls, Fr.P(0.35, 1.25, 0.03), Fr.U, [0, -1, 0], 0.001, () => tube(pp(-200, 0, 200, 0), [16, 16], "#c8ccd4", { seed: 57650, w: 2 }) + poly(pp(-150, 0, 150, 0, 140, 400, -140, 400), "#8ab8d8", { seed: 57651, w: 3 }) + dashRow(pp(-130, 360, 130, 360), { col: "#ffffff", gap: 12, len: 8 }), 0.1, { minZ: 0.9 });
  castIn(K, S, Ls, o.people);
  s += S.out() + grade(K, Ls, mode);
  return leave(s);
}
function tube3s(K, Ls, x, z) { return bx(K, Ls, [x - 0.06, 0, z - 0.06], [x + 0.06, 0.78, z + 0.06], "#f4f2ee", 57660); }

// ================================================================ 5. CELLAR (stone, the workbench, THE PEGBOARD: the hatchet's hook EMPTY)
// World: x -2.5..2.5, z 0..4, ceiling 2.2 (bare joists). Back wall (z 4): the workbench (x -1.0..1.2, top 0.9) with a vice,
// over it THE PEGBOARD (CEL.peg: 1.9 x 1.06 m, top-left corner) with tools in painted outlines and the hatchet's
// painted outline + its two hooks EMPTY (o.hatchetBack = true hangs it back). Right: the furnace (cold) with ducts. Left
// wall: shelves of jars. A bare bulb on a cord (CEL.bulb), warm.
export const CEL = { x0: -2.5, x1: 2.5, z0: 0, z1: 4, Y: 2.2, peg: [-0.9, 2.02], bulb: [0.1, 1.85, 2.6] };
export function cellar3(K, t = 0, o = {}) {
  enter(); const mode = o.mode || "eve", B = CEL, Rm = { x0: B.x0, x1: B.x1, z0: B.z0, z1: B.z1, Y: B.Y };
  const Ls = [Lt(mode, B.bulb, { R: 2.6, k: 1.35, gr: 380 }), Lt(mode, [-2.3, 2.0, 0.5], { R: 1.6, k: 0.4, hot: "#c8d8ff", glow: 0 })];
  const stone = { col: "#9a8e7a", cover: "stone", skirt: false };
  let s = `<rect width="1080" height="1920" fill="#3a3238"/>` + shell(K, Ls, Rm, [stone, stone, stone, stone], { floor: "concrete", floorCol: "#a8a296", ceil: "#7a6248" });
  const J = []; for (let x = B.x0 + 0.4; x < B.x1; x += 0.4) J.push([[x, B.Y - 0.002, B.z0], [x, B.Y - 0.002, B.z1]]); s += segs3(K, J, "#4a3a28", 0.05, 0.9);
  const S = bin(K);
  // the legs + the shelf first, the top (with its front lip) last, so no post pokes through the work surface
  let wb = ""; for (const x of [-0.95, 1.1]) for (const z of [3.45, 3.92]) wb += bx(K, Ls, [x, 0, z], [x + 0.07, 0.84, z + 0.07], "#8a5a34", 57701 + x * 10 + z); wb += bx(K, Ls, [-0.95, 0.2, 3.45], [1.15, 0.24, 3.98], "#8a5a34", 57709) + bx(K, Ls, [-1.0, 0.84, 3.4], [1.2, 0.92, 4.0], "#a8743e", 57700, { grain: true });
  S.add([0.1, 0.5, 3.7], wb);
  cardAt(S, K, Ls, [0.8, 0.92, 3.6], 0.0011, () => poly(pp(-120, 0, 120, 0, 120, -60, -120, -60), "#4a6a8a", { seed: 57710, w: 3 }) + poly(pp(-40, -60, 40, -60, 40, -150, -40, -150), "#4a6a8a", { seed: 57711, w: 3 }) + tube(pp(-160, -110, 160, -110), [20, 20], "#9aa0a8", { seed: 57712, w: 2 }), -0.05);
  cardAt(S, K, Ls, [-0.5, 0.92, 3.7], 0.0011, () => jarRow({ k: 2, seed: 57720 }), -0.05);
  decalAt(S, K, null, [B.peg[0], B.peg[1], B.z1 - 0.01], [1, 0, 0], [0, -1, 0], 0.0019, () => pegboard({ hatchet: !!o.hatchetBack }), 0.2, { lit: litK(Ls, [0.05, 1.5, 3.9], 0.75) });
  // furnace + ducts
  S.add([1.9, 0.8, 2.6], bx(K, Ls, [1.5, 0, 2.0], [2.3, 1.55, 3.2], "#5a6a5e", 57730) + bx(K, Ls, [1.75, 1.55, 2.3], [2.05, B.Y, 2.6], "#9aa0a8", 57731) + bx(K, Ls, [1.6, 1.85, 2.3], [2.3, 2.1, 2.6], "#9aa0a8", 57732) + bx(K, Ls, [1.55, 0.2, 1.98], [2.25, 0.5, 2.0], "#3a4a40", 57733));
  // shelves of jars (left wall)
  for (const y of [0.5, 1.0, 1.5]) { S.add([-2.35, y, 2.0], bx(K, Ls, [-2.5, y - 0.03, 0.9], [-2.15, y, 3.1], "#a8743e", 57740 + y * 10)); for (let i = 0; i < 3; i++) cardAt(S, K, Ls, [-2.32, y, 1.15 + i * 0.7], 0.0008, () => jarRow({ k: 3, seed: 57750 + i + y * 10 }), -0.1); }
  // the bulb on its cord
  s += ""; S.add(B.bulb, ink3(K, [[B.bulb[0], B.Y, B.bulb[2]], vadd(B.bulb, [0, 0.06, 0])], { w: 2, col: "#2a2226" }) + halo3(K, B.bulb, 0.05, "#fff4c8", 1, 57760) + (() => { const c = toCam(K, B.bulb); if (c[2] < 0.3) return ""; const q = proj(K, B.bulb), r = 0.04 * K.f3 / c[2]; return shape(ell(q[0], q[1], r, r * 1.2, 10), "#fff6d0", { seed: 57761, w: 2 }); })());
  castIn(K, S, Ls, o.people);
  s += S.out() + grade(K, Ls, mode);
  s += halo3(K, B.bulb, 0.5, "#ffd890", 0.6, 57770);
  return leave(s);
}

// ================================================================ 8. HALLWAY + STAIRS (o.floor "up": the upstairs hall, "down": the front hall)
// UP world: x -0.7..0.7, z 0..6, ceiling 2.4. Left wall: the light switch (z 1.9, y 1.25), school photos, THE GIRLS' DOOR
// (z 4.4..5.2, o.girlsDoor 0..1, its dark gap). Right wall: the bathroom door (z 2.6..3.4, shut); the banister + spindles
// over the stairwell (z 0..1.8, a deep blue drop behind). THE CEILING HATCH (x -0.3..0.3, z 3.5..4.2): o.hatch 0..1 =
// open a crack (dark plum slit). Ceiling light at HALL.lamp (o.light 0..1). Runner rug.
// DOWN world (the same corridor, x -0.9..0.9, floor y 0): the front door in the front wall (x -0.45..0.45, o.front 0..1
// open), coats on hooks (left wall z 0.4..1.3), the cellar door (left wall z 2.4..3.2, open, dark), the stairs up along
// the right wall (z 1.6..4.6), a closet door (left wall z 4.2..5.0, ajar). The porch outside: snow, the blue police light
// (o.police 0..1 strength, pulsing). The camera may start outside on the porch (z < 0): the facade + door then frame it.
export const HALL = { up: { x0: -0.7, x1: 0.7, z0: 0, z1: 6, switch: [1.9, 1.25], girls: [4.4, 5.2], bath: [2.6, 3.4], hatch: [-0.3, 0.3, 3.5, 4.2], lamp: [0, 2.32, 2.6] }, down: { x0: -0.9, x1: 0.9, z0: 0, z1: 6, door: [-0.45, 0.45], cellar: [2.4, 3.2], closet: [4.2, 5.0], lamp: [0, 2.32, 2.2] } };
export function hall3(K, t = 0, o = {}) {
  enter(); const down = o.floor === "down", B = down ? HALL.down : HALL.up, mode = o.mode || "night", Rm = { x0: B.x0, x1: B.x1, z0: B.z0, z1: B.z1, Y: 2.4 }, lit = o.light ?? 1;
  const Ls = [Lt(mode, B.lamp, { R: 2.4 * Math.max(0.35, lit), k: 0.25 + 1.0 * lit, gr: 380 }), Lt(mode, [0, 1.4, B.z1 + 0.5], { R: 1.6, k: 0.5, hot: "#c8d8ff", glow: 0 })];
  if (down && o.police) Ls.push(Lt(mode, [0, 1.2, -3], { R: 3.2, k: o.police * (0.6 + 0.4 * Math.sin(t * 9)), hot: "#7aa0ff", glow: 0 }));
  for (const tc of o.torches || []) Ls.push(Lt(mode, tc.at, { R: 1.2, k: 1.3, hot: "#f2f4ff", glow: 0 }));
  const paper = { col: "#e8d8b4", cover: "paper", flower: "#8a6a9a", wain: { h: 0.9, col: "#f0ece0", cover: "panel" } }, W4 = wallsOf(Rm), Ff = FrW(W4[1]), Fl = FrW(W4[2]), Fr = FrW(W4[3]);
  const inside = K.C[2] > 0.02;
  let s = `<rect width="1080" height="1920" fill="#262c58"/>`;
  const walls = down ? [{ ...paper, holes: [[0.4, 1.4, 0.9, 1.9]] }, { ...paper, holes: [[B.x1 - B.door[1], B.x1 - B.door[0], 0, 2.1]] }, { ...paper, holes: [[B.cellar[0], B.cellar[1], 0, 2.0]] }, paper] : [paper, paper, { ...paper, holes: [[B.girls[0], B.girls[1], 0, 2.05]] }, { ...paper, holes: [[B.z1 - 1.8, B.z1, 0, 2.4]] }];
  // behind the holes: the dark beyond (girls' door gap / cellar stairwell / stairwell drop / the porch outside)
  if (!down) { s += fq(K, Ls, [[B.x0 - 0.8, 0, B.girls[0]], [B.x0 - 0.8, 0, B.girls[1]], [B.x0 - 0.8, 2.05, B.girls[1]], [B.x0 - 0.8, 2.05, B.girls[0]]], [1, 0, 0], WL.gapHi, 57800) + fq(K, Ls, [[B.x1 + 2, -2.6, 0], [B.x1 + 2, -2.6, 1.8], [B.x1 + 2, 2.4, 1.8], [B.x1 + 2, 2.4, 0]], [-1, 0, 0], "#3a4478", 57801) + fq(K, Ls, [[B.x1, -0.01, 0], [B.x1 + 2, -0.01, 0], [B.x1 + 2, -0.01, 1.8], [B.x1, -0.01, 1.8]], [0, 1, 0], "#2a3060", 57802, { cull: false }); }
  else { s += fq(K, Ls, [[B.x0 - 1.2, -1.5, B.cellar[0]], [B.x0 - 1.2, -1.5, B.cellar[1]], [B.x0 - 1.2, 2.0, B.cellar[1]], [B.x0 - 1.2, 2.0, B.cellar[0]]], [1, 0, 0], WL.gapHi, 57803); if (inside) s += porchView(K, Ls, t, o); }
  s += shell(K, Ls, Rm, walls, { floor: "boards" });
  // runner rug
  s += fq(K, Ls, [[-0.35, 0.004, 0.3], [0.35, 0.004, 0.3], [0.35, 0.004, B.z1 - 0.3], [-0.35, 0.004, B.z1 - 0.3]], [0, 1, 0], "#8a3a3a", 57810) + fq(K, Ls, [[-0.27, 0.005, 0.38], [0.27, 0.005, 0.38], [0.27, 0.005, B.z1 - 0.38], [-0.27, 0.005, B.z1 - 0.38]], [0, 1, 0], "#c8904a", 57811);
  { const T = []; for (let z = 0.7; z < B.z1 - 0.5; z += 0.45) T.push([[-0.27, 0.006, z], [0.27, 0.006, z]]); s += segs3(K, T, "#8a3a3a", 0.02, 0.8); const Fg = []; for (const z0 of [0.3, B.z1 - 0.3]) for (let x = -0.33; x <= 0.33; x += 0.04) Fg.push([[x, 0.006, z0], [x, 0.006, z0 + (z0 < 1 ? -0.05 : 0.05)]]); s += segs3(K, Fg, "#e8dcc0", 0.004, 0.9); }
  const S = bin(K);
  if (!down) {
    s += casing(K, Ls, Fl, B.girls[0], B.girls[1], 0, 2.05, {});
    S.add([B.x0, 1, (B.girls[0] + B.girls[1]) / 2], doorLeaf(K, Ls, [B.x0 + 0.005, 0, B.girls[1]], [0, 0, -1], [1, 0, 0], B.girls[1] - B.girls[0], 2.04, clamp(o.girlsDoor ?? 0.08) * PI * 0.5, "#d9b080", 57820));
    S.add([B.x1, 1, 3.0], casing(K, Ls, Fr, B.z1 - B.bath[1], B.z1 - B.bath[0], 0, 2.05, {}) + doorLeaf(K, Ls, [B.x1 - 0.005, 0, B.bath[0]], [0, 0, 1], [-1, 0, 0], B.bath[1] - B.bath[0], 2.04, 0, "#d9b080", 57821), 0.05);
    decalAt(S, K, null, Fl.P(B.switch[0], B.switch[1], 0.008), Fl.U, [0, -1, 0], 0.0013, () => poly(pp(-50, -80, 50, -80, 50, 80, -50, 80), "#fbf8ee", { seed: 57830, w: 3 }) + `<circle cx="0" cy="-58" r="5" fill="#b8b0a0"/><circle cx="0" cy="58" r="5" fill="#b8b0a0"/>` + poly(pp(-12, lit > 0.5 ? -30 : 0, 12, lit > 0.5 ? -30 : 0, 12, lit > 0.5 ? 0 : 30, -12, lit > 0.5 ? 0 : 30), "#e8e0d0", { seed: 57831, w: 2 }), 0.1);
    decalAt(S, K, Ls, Fl.P(3.2, 1.55, 0.008), Fl.U, [0, -1, 0], 0.0011, () => schoolPhotos({ k: 3, seed: 54570 }), 0.1);
    decalAt(S, K, Ls, Fr.P(B.z1 - 4.6, 1.55, 0.008), Fr.U, [0, -1, 0], 0.0011, () => familyPhotos(), 0.1);
    decalAt(S, K, Ls, Fl.P(1.2, 1.5, 0.008), Fl.U, [0, -1, 0], 0.0012, () => familyPhotos({ seed: 59810 }), 0.1);
    // banister + spindles
    let bn = bx(K, Ls, [B.x1 - 0.06, 0.9, 0], [B.x1, 0.96, 1.8], "#8a5a34", 57840) + bx(K, Ls, [B.x1 - 0.08, 0, 1.76], [B.x1 + 0.02, 1.05, 1.86], "#8a5a34", 57841);
    for (let z = 0.08; z < 1.76; z += 0.13) bn += bx(K, Ls, [B.x1 - 0.045, 0, z], [B.x1 - 0.015, 0.9, z + 0.03], WL.trim, 57842 + z * 100);
    S.add([B.x1, 0.5, 0.9], bn);
    // the ceiling hatch: a dark slit along its far edge (o.hatch), the panel tilted down a crack
    const [h0, h1, hz0, hz1] = B.hatch, hk = clamp(o.hatch ?? 0.6), Y = 2.4;
    s += fq(K, Ls, [[h0, Y - 0.002, hz0], [h0, Y - 0.002, hz1], [h1, Y - 0.002, hz1], [h1, Y - 0.002, hz0]], [0, -1, 0], WL.gap, 57850, { flat: true });
    const ang = hk * 0.12; S.add([0, Y, (hz0 + hz1) / 2], slab(K, Ls, [h0 + 0.01, Y - 0.004, hz0 + 0.01], [h1 - h0 - 0.02, 0, 0], vadd([0, -Math.sin(ang) * (hz1 - hz0 - 0.02), 0], [0, 0, 1], Math.cos(ang) * (hz1 - hz0 - 0.02)), [0, 0.02, 0], "#efe6d0", 57851) + segs3(K, [[[h0 - 0.04, Y - 0.003, hz0 - 0.04], [h1 + 0.04, Y - 0.003, hz0 - 0.04]], [[h0 - 0.04, Y - 0.003, hz1 + 0.04], [h1 + 0.04, Y - 0.003, hz1 + 0.04]], [[h0 - 0.04, Y - 0.003, hz0 - 0.04], [h0 - 0.04, Y - 0.003, hz1 + 0.04]], [[h1 + 0.04, Y - 0.003, hz0 - 0.04], [h1 + 0.04, Y - 0.003, hz1 + 0.04]]], WL.trim, 0.03, 1), 0.3);
  } else {
    s += casing(K, Ls, Fl, B.cellar[0], B.cellar[1], 0, 2.0, {});
    S.add([B.x0 - 0.3, 1, B.cellar[1]], doorLeaf(K, Ls, [B.x0 - 0.005, 0, B.cellar[1]], [0, 0, -1], [-1, 0, 0], B.cellar[1] - B.cellar[0], 1.99, PI * 0.42, "#c9a070", 57860));
    S.add([B.x0, 1, 4.6], casing(K, Ls, Fl, B.closet[0], B.closet[1], 0, 2.05, {}) + doorLeaf(K, Ls, [B.x0 + 0.005, 0, B.closet[1]], [0, 0, -1], [1, 0, 0], B.closet[1] - B.closet[0], 2.04, 0.12, "#d9b080", 57861), 0.05);
    let st = ""; for (let i = 0; i < 12; i++) { const z = 1.6 + i * 0.25, y = (i + 1) * 0.2; st += bx(K, Ls, [0.05, y - 0.2, z], [B.x1, y, z + 0.27], i % 2 ? "#a8743e" : "#b8844e", 57870 + i, { skip: ["back"] }); }
    // (round 2) a closed balustrade: a panelled knee wall on the open side of the stairs, its top a steady 0.92 m above the
    // treads, a cap rail along it, a newel post at the foot (no free-standing posts to read wrong at a close camera)
    { const XK = 0.045, top = (z) => Math.min(2.4, 0.92 + (z - 1.6) * 0.8), zc = 1.6 + (2.4 - 0.92) / 0.8;
      const zw = Math.max(1.56, K.C[2] + 0.3); st += R.litPlane(K, Ls, zw < zc ? [[XK, 0, zw], [XK, top(zw), zw], [XK, 2.4, zc], [XK, 2.4, 4.6], [XK, 0, 4.6]] : [[XK, 0, zw], [XK, 2.4, zw], [XK, 2.4, 4.6], [XK, 0, 4.6]], [-1, 0, 0], WL.pine, 57889, { w: 2.4 });
      const T = []; for (let z = 1.9; z < zc; z += 0.42) T.push([[XK - 0.004, 0.08, z], [XK - 0.004, top(z) - 0.08, z]]); st += segs3(K, T, WL.pineD, 0.012, 0.7);
      st += bx(K, Ls, [0.0, 0, 1.5], [0.1, 1.08, 1.6], "#8a5a34", 57888);
      const z0 = Math.max(1.6, K.C[2] + 0.45); if (z0 < zc) st += ink3(K, [[XK - 0.01, top(z0) + 0.02, z0], [XK - 0.01, 2.39, zc]], { w: clamp(pxAt(K, [XK, 1.9, 2.8]) * 0.06, 4, 18), col: "#8a5a34" }); }
    S.add([0.5, 0.8, 4.4], st, 0.3);   /* sorted behind anyone in the walkway (x < 0) */
    for (let i = 0; i < 3; i++) cardAt(S, K, Ls, [B.x0 + 0.12, 1.75, 0.5 + i * 0.35], 0.0013, () => coat(i), 0, { lo: 0.6 });
    S.add([0, 1, 0], casing(K, Ls, Ff, B.x1 - B.door[1], B.x1 - B.door[0], 0, 2.1, {}) + doorLeaf(K, Ls, [B.door[0], 0, 0.005], [1, 0, 0], [0, 0, 1], B.door[1] - B.door[0], 2.09, clamp(o.front ?? 1) * PI * 0.5, "#4a6a4a", 57900), 0.6);
  }
  castIn(K, S, Ls, o.people);
  s += S.out();
  if (lit > 0.05) s += halo3(K, B.lamp, 0.12 + 0.4 * lit, "#ffe8b0", lit, 57910); { const c = toCam(K, B.lamp); if (c[2] > 0.3) { const q = proj(K, B.lamp), r = 0.12 * K.f3 / c[2]; s += shape(ell(q[0], q[1], r, r * 0.45, 12), lit > 0.5 ? "#fff6d8" : "#d8d0c0", { seed: 57911, w: 2.4 }); } }
  if (down && !inside) s = porchOut(K, Ls, t, o, s);
  s += grade(K, Ls, mode);
  for (const tc of o.torches || []) s += beam3(K, tc.pos, tc.at, tc.r || 0.3, "#f2f4ff", tc.op || 0.3);
  if (down && o.police) s += halo(o.policeX ?? 300, 300, 900, "#5a7aff", 0.35 * o.police * (0.5 + 0.5 * Math.sin(t * 9)), 57920);
  return leave(s);
}
function coat(i) { const c = ["#5a3a2a", "#3a4a6a", "#8a2a2a"][i]; return ink(pp(0, 0, 0, 30), { w: 6, col: "#9aa0a8" }) + shape(pp(-60, 30, 60, 30, 130, 120, 120, 620, -120, 620, -130, 120), c, { seed: 57930 + i, w: 3 }) + ink(pp(0, 60, 0, 600), { w: 2.4, col: mix(c, "#000000", 0.4) }); }
// the porch + snowy yard seen through the open front door (camera inside)
function porchView(K, Ls, t, o) { const L = [Lt("night", [0, 2.6, -1.0], { R: 3, k: 1, hot: "#ffd890", dark: "#3a4a8a" })]; let s = R.litPlane(K, L, [[-6, 0, -12], [6, 0, -12], [6, 6, -12], [-6, 6, -12]], [0, 0, 1], "#2a3670", 57940, { line: false }) + R.litPlane(K, L, [[-3, 0, -12], [3, 0, -12], [3, 0, 0], [-3, 0, 0]], [0, 1, 0], WL.snow, 57941, { line: false }); s += R.boards3(K, L, { x0: -1.5, x1: 1.5, z0: -2.2, z1: 0, y: 0.002, w: 0.12, ax: "z", up: true, col: "#8a8a90", colD: "#6a6a74", seed: 57942, seg: 0.6, edge: 1.2 }); if (o.police) { const c = card(K, [1.5, 0, -9], 0.004, () => policeCar({ t })); if (c) s += c.svg; } return s; }
// the facade round the front door when the camera is still on the porch (outside): clapboard, the door casing, porch
// floor with snow, a porch light; the hall drawn inside the door hole only
function porchOut(K, Ls, t, o, inner) {
  const B = HALL.down, L = [Lt("night", [0.75, 2.2, -0.3], { R: 2.4, k: 1.2, hot: "#ffd890", dark: "#2c3a78", gr: 300 })];
  if (o.police) L.push(Lt("night", [0, 1.2, -6], { R: 5, k: o.police * (0.5 + 0.5 * Math.sin(t * 9)), hot: "#7aa0ff", glow: 0 }));
  const hole = P3(K, [[B.door[0], 0, 0], [B.door[1], 0, 0], [B.door[1], 2.1, 0], [B.door[0], 2.1, 0]]), id = uid("po");
  let s = `<rect width="1080" height="1920" fill="#2a3670"/>` + porchView(K, L, t, o);
  const Fo = FrW({ O: [-3, 0, -0.001], U: [1, 0, 0], n: [0, 0, -1], w: 6 });
  for (const [a, b, c, d] of cutWall(6, 0, 3.2, [[B.door[0] + 3, B.door[1] + 3, 0, 2.1]])) s += cover(K, L, Fo, a, b, c, d, { col: WL.clap, cover: "clap" }, 57950 + a);
  s += casing(K, L, Fo, B.door[0] + 3, B.door[1] + 3, 0, 2.1, { col: "#f4f2ea", t: 0.12 });
  for (const sd of [-1, 1]) s += fq(K, L, [[sd * 1.6, 0, -0.06], [sd * 2.0, 0, -0.06], [sd * 2.0, 2.0, -0.06], [sd * 1.6, 2.0, -0.06]], [0, 0, -1], WL.shutter, 57960 + sd);
  s += halo3(K, [0.75, 2.2, -0.05], 0.5, "#ffd890", 1, 57970);
  if (hole) s += `<clipPath id="${id}"><path d="${pth(hole)}Z"/></clipPath><g clip-path="url(#${id})">${inner}</g>`;
  const S = bin(K); castIn(K, S, L, o.porchPeople); s += S.out();
  return s;
}
export function policeCar(o = {}) { const { t = 0, seed = 57980 } = o, on = Math.sin(t * 9) > 0; return shape(pp(-520, -40, -500, -200, -300, -220, -200, -360, 220, -360, 320, -220, 520, -200, 540, -40), "#e8eaf0", { seed, w: 4 }) + poly(pp(-180, -340, 200, -340, 280, -230, -260, -230), "#2a3048", { seed: seed + 1, w: 3 }) + poly(pp(-80, -380, 80, -380, 80, -360, -80, -360), on ? "#3a6aff" : "#8a1a2a", { seed: seed + 2, w: 2.4 }) + halo(on ? -40 : 40, -370, 260, on ? "#5a8aff" : "#ff4a5a", 1, seed + 3) + poly(pp(-500, -150, 520, -150, 520, -110, -500, -110), "#22305a", { seed: seed + 4, w: 2 }) + shape(ell(-320, -30, 80, 80, 12), "#1a1a22", { seed: seed + 5, w: 3 }) + shape(ell(320, -30, 80, 80, 12), "#1a1a22", { seed: seed + 6, w: 3 }); }

// ================================================================ 1. THE HOUSE outside (white clapboard colonial)
// World: ground y 0, the front (facade) z 0 facing the street (z < 0), house x -5..5, z 0..8, first floor y 0.6, second
// floor y 3.3, eaves 6.0, ridge 8.6 (along x at z 4). Front door x -0.5..0.5 (y 0.6..2.8) behind the porch (x -2.6..2.6,
// z -2.2..0, floor 0.6, roof 2.85..3.15), the porch light at (0.8, 2.3). Dark green shutters. RIGHT side wall (x 5): THE
// GIRLS' WINDOW on the 2nd floor (z 2.4..3.3, y 4.0..5.2; o.sash 0..1 open). Brick chimney on the right side (x 5..5.7,
// z 4.6..5.4). Drive x 6..9 with the station wagon at HOUSE.wagon; maples; the mailbox; street z < -16. The neighbour's
// house far right (HOUSE.neigh) with its porch light. o.season "fall" (leaves) | "snow"; mode day | night | snowday.
export const HOUSE = { door: [-0.5, 0.5], porchLight: [0.8, 2.3, -0.05], win2: [2.4, 3.3, 4.0, 5.2], wagon: [-7.6, 0, -2.5], neigh: [13, 0, -17], cat: [-1.6, 3.05, -1.2], mail: [5.4, 0, -14] };
export function house3(K, t = 0, o = {}) {
  enter(); const mode = o.mode || "day", snow = o.season === "snow" || mode === "snowday", night = mode === "night" || mode === "eve";
  const Ls = night ? [Lt(mode, [-25, 30, -25], { R: 46, k: 0.75, hot: "#c8d8ff", amb: 0.16, glow: 0 }), Lt(mode, HOUSE.porchLight, { R: 2.6, k: 1.2, hot: "#ffd890", gr: 300 })] : [Lt(mode, [-30, 40, -35], { R: 70, k: 1.25, amb: 0.16, glow: 0 })];
  if (o.police) Ls.push(Lt(mode, [3, 1.2, -16], { R: 9, k: o.police * (0.6 + 0.4 * Math.sin(t * 9)), hot: "#7aa0ff", glow: 0 }));
  const sky = night ? ["#2a3672", "#46559a"] : snow ? ["#b8c8e0", "#e8eef6"] : ["#8ab4e0", "#f2d8a8"], id = uid("sk");
  let s = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs><rect width="1080" height="1920" fill="url(#${id})"/>`;
  if (night) for (let i = 0; i < 40; i++) s += `<circle cx="${n(h2(i, 1, 9) * 1080)}" cy="${n(h2(i, 2, 9) * 800)}" r="1.6" fill="#e8ecff" opacity="0.7"/>`;
  const ground = snow ? WL.snow : "#8a8a4a", S = bin(K);
  s += R.litPlane(K, Ls, [[-60, 0, -60], [60, 0, -60], [60, 0, 60], [-60, 0, 60]], [0, 1, 0], ground, 58000, { line: false });
  if (!snow) for (let i = 0; i < 120; i++) { const p = [-14 + h2(i, 3, 58) * 30, 0.01, -18 + h2(i, 4, 58) * 26], c = toCam(K, p); if (c[2] < 0.5) continue; const q = proj(K, p), r = clamp(0.06 * K.f3 / c[2], 1, 14); s += `<ellipse cx="${n(q[0])}" cy="${n(q[1])}" rx="${n(r)}" ry="${n(r * 0.45)}" fill="${["#d8682a", "#f2a03a", "#a8402a"][i % 3]}"/>`; }
  s += R.litPlane(K, Ls, [[-60, 0.005, -26], [60, 0.005, -26], [60, 0.005, -16], [-60, 0.005, -16]], [0, 1, 0], snow ? "#d8dcea" : "#5a5a66", 58001, { line: false });
  s += R.litPlane(K, Ls, [[5.9, 0.006, -16], [9.2, 0.006, -16], [9.2, 0.006, 6], [5.9, 0.006, 6]], [0, 1, 0], snow ? "#e6eaf4" : "#a8a090", 58002, { line: false }) + R.litPlane(K, Ls, [[-0.6, 0.007, -16], [0.6, 0.007, -16], [0.6, 0.007, -2.2], [-0.6, 0.007, -2.2]], [0, 1, 0], snow ? "#dfe4f0" : "#b8b0a0", 58003, { line: false });
  if (o.prints) { const P = o.prints === true ? Array.from({ length: 18 }, (_, i) => [(i % 2 ? 0.15 : -0.15) + 0.4 * Math.sin(i * 0.3), -2.6 - i * 0.6]) : o.prints; for (const [x, z] of P) { const c = toCam(K, [x, 0, z]); if (c[2] < 0.4) continue; const q = proj(K, [x, 0.01, z]), r = 0.12 * K.f3 / c[2]; s += `<ellipse cx="${n(q[0])}" cy="${n(q[1])}" rx="${n(r * 0.5)}" ry="${n(r * 0.3)}" fill="#8a9ac8" opacity="0.8"/>`; } }
  // the house body (drawn by faces, then windows/door details)
  const clap = { col: WL.clap, cover: "clap" }, Ff = FrW({ O: [-5, 0, 0], U: [1, 0, 0], n: [0, 0, -1], w: 10 }), Fs = FrW({ O: [5, 0, 0], U: [0, 0, 1], n: [1, 0, 0], w: 8 }), Fw = FrW({ O: [-5, 0, 8], U: [0, 0, -1], n: [-1, 0, 0], w: 8 });
  const fw = [[1.3, 2.3, 1.3, 2.7], [7.7, 8.7, 1.3, 2.7], [1.3, 2.3, 3.9, 5.3], [4.5, 5.5, 3.9, 5.3], [7.7, 8.7, 3.9, 5.3]], sw_ = [[HOUSE.win2[0], HOUSE.win2[1], HOUSE.win2[2], HOUSE.win2[3]], [4.6, 5.6, 1.4, 2.7], [1.0, 1.9, 1.4, 2.7]];
  const lit = o.lit || (night ? [1, 3, "s0", "s1"] : []), glass = (Fr, h, key, i) => { const on = lit.includes(key); return fq(K, Ls, [Fr.P(h[0], h[2], -0.12), Fr.P(h[1], h[2], -0.12), Fr.P(h[1], h[3], -0.12), Fr.P(h[0], h[3], -0.12)], Fr.n, on ? "#ffd27a" : night ? "#2a3060" : "#7a90a8", 58010 + i, { flat: on || night }); };
  const body = (Fr, holes, w, key, gable) => { let b = ""; if (!seen(K, Fr, Fr.P(w / 2, 3))) return ""; holes.forEach((h, i) => { b += glass(Fr, h, key + i, i); }); b += R.litPlane(K, Ls, [Fr.P(0, 0), Fr.P(w, 0), Fr.P(w, 0.6), Fr.P(0, 0.6)], Fr.n, "#8a8690", 58020, { w: 2 }); for (const [a, bb, c, d] of cutWall(w, 0.6, 6.0, holes.concat(key === "f" ? [[4.5, 5.5, 0.6, 2.8]] : []))) b += cover(K, Ls, Fr, a, bb, c, d, clap, 58030 + a); if (gable) { const P = [Fr.P(0, 6), Fr.P(w, 6), Fr.P(w / 2, 8.6)]; b += R.litPlane(K, Ls, P, Fr.n, WL.clap, 58040, { w: 2.4 }); } holes.forEach((h, i) => { b += casing(K, Ls, Fr, h[0], h[1], h[2], h[3], { sill: true, depth: 0.1 }) + segs3(K, [[Fr.P((h[0] + h[1]) / 2, h[2], -0.1), Fr.P((h[0] + h[1]) / 2, h[3], -0.1)], [Fr.P(h[0], (h[2] + h[3]) / 2, -0.1), Fr.P(h[1], (h[2] + h[3]) / 2, -0.1)]], WL.trim, 0.04, 1); for (const sd of [-1, 1]) { const u0 = sd < 0 ? h[0] - 0.5 : h[1] + 0.1, u1 = u0 + 0.4; b += fq(K, Ls, [Fr.P(u0, h[2], 0.03), Fr.P(u1, h[2], 0.03), Fr.P(u1, h[3], 0.03), Fr.P(u0, h[3], 0.03)], Fr.n, WL.shutter, 58050 + i * 3 + sd, { w: 1.8 }) + segs3(K, [0.25, 0.5, 0.75].map((k) => [Fr.P(u0 + 0.04, lerp(h[2], h[3], k), 0.035), Fr.P(u1 - 0.04, lerp(h[2], h[3], k), 0.035)]), "#1a2a20", 0.01, 0.8); } }); return b; };
  s += body(Fw, [], 8, "w", true) + body(Ff, fw, 10, "f", false) + body(Fs, sw_, 8, "s", true);
  // roof (front + back slopes) + snow
  const rc = snow ? WL.snow : WL.roof, RF = [[-5.3, 5.95, -0.35], [5.3, 5.95, -0.35], [5.3, 8.6, 4], [-5.3, 8.6, 4]], RB = [[5.3, 5.95, 8.35], [-5.3, 5.95, 8.35], [-5.3, 8.6, 4], [5.3, 8.6, 4]];
  for (const [P, sd] of [[RB, 1], [RF, -1]]) { const nr = vnorm(vcross(vsub(P[1], P[0]), vsub(P[3], P[0]))); s += R.litPlane(K, Ls, P, vdot(nr, [0, 1, 0]) > 0 ? nr : vscale(nr, -1), rc, 58060 + sd, { w: 3 }); if (!snow) s += segs3(K, [0.15, 0.3, 0.45, 0.6, 0.75, 0.9].map((k) => [lerp3(P[0], P[3], k), lerp3(P[1], P[2], k)]), "#3e3f48", 0.02, 0.8); }
  // chimney (right side), porch, steps, posts, porch roof, light
  if (o.chimney !== false) S.add([5.35, 4, 5.0], bx(K, Ls, [5.0, 0, 4.6], [5.7, 9.6, 5.4], WL.brick, 58070) + segs3(K, Array.from({ length: 30 }, (_, i) => [[5.701, i * 0.32, 4.6], [5.701, i * 0.32, 5.4]]), "#d8c8b8", 0.012, 0.6) + (snow ? bx(K, Ls, [4.98, 9.6, 4.58], [5.72, 9.7, 5.42], WL.snow, 58071) : ""));
  const fs = seen(K, Ff, Ff.P(5, 3));   // the front face (porch, door, porch light) is hidden from the side yard (S12b)
  let po = bx(K, Ls, [-2.6, 0, -2.2], [2.6, 0.6, 0], "#9a9aa2", 58080, { cols: { top: snow ? WL.snow : "#8a8a92" } });
  for (let i = 0; i < 3; i++) po += bx(K, Ls, [-0.8, 0, -2.2 - (3 - i) * 0.3], [0.8, 0.6 - (i + 1) * 0.2 + 0.2, -2.2 - (2 - i) * 0.3], snow ? WL.snow : "#a8a8b0", 58081 + i);
  if (fs) S.add([0, 0.3, -1.1], po);
  if (fs) for (const x of [-2.45, -0.95, 0.95, 2.45]) S.add([x, 1.7, -2.1], bx(K, Ls, [x - 0.07, 0.6, -2.17], [x + 0.07, 2.88, -2.03], WL.trim, 58090 + x * 10), -0.05);
  const PR = [[-2.75, 2.85, -2.35], [2.75, 2.85, -2.35], [2.75, 3.2, 0], [-2.75, 3.2, 0]], prn = vnorm(vcross(vsub(PR[1], PR[0]), vsub(PR[3], PR[0])));
  if (fs) S.add([0, 3.0, -1.2], R.litPlane(K, Ls, PR, prn[1] > 0 ? prn : vscale(prn, -1), snow ? WL.snow : WL.roof, 58095, { w: 3 }) + R.litPlane(K, Ls, [[-2.75, 2.7, -2.35], [2.75, 2.7, -2.35], [2.75, 2.86, -2.35], [-2.75, 2.86, -2.35]], [0, 0, -1], WL.trim, 58096, { w: 2 }), -0.4);
  if (o.cat) cardAt(S, K, null, HOUSE.cat, 0.0011, () => witnessCat({ t, dim: night ? 0.5 : 0.85 }), -0.6, { lit: 1 });
  if (fs) S.add([0, 1.7, 0], (() => { let d = fq(K, Ls, [Ff.P(4.5, 0.6, -0.02), Ff.P(5.5, 0.6, -0.02), Ff.P(5.5, 2.8, -0.02), Ff.P(4.5, 2.8, -0.02)], [0, 0, -1], o.doorOpen ? "#3a2a30" : "#4a6a4a", 58100); d += casing(K, Ls, Ff, 4.5, 5.5, 0.6, 2.8, { t: 0.12 }); return d; })(), 0.1);
  if (fs) S.add(HOUSE.porchLight, (() => { const c = toCam(K, HOUSE.porchLight); if (c[2] < 0.3) return ""; const q = proj(K, HOUSE.porchLight), r = 0.09 * K.f3 / c[2]; return shape(ell(q[0], q[1], r * 0.6, r, 10), night ? "#fff2c0" : "#e8e0c0", { seed: 58110, w: 2 }) + (night ? halo(q[0], q[1], r * 8, "#ffd890", 1, 58111) : ""); })(), -0.1);
  // the wagon, maples, the mailbox, the neighbour
  const [wx, , wz] = HOUSE.wagon; S.add([wx, 0.7, wz], bx(K, Ls, [wx - 0.9, 0.3, wz - 2.5], [wx + 0.9, 1.0, wz + 2.5], "#6a7a5a", 58120, { cols: { top: snow ? WL.snow : "#6a7a5a" } }) + bx(K, Ls, [wx - 0.8, 1.0, wz - 1.2], [wx + 0.8, 1.5, wz + 2.3], "#3a4060", 58121, { cols: { top: snow ? WL.snow : "#6a7a5a" } }) + fq(K, Ls, [[wx - 0.905, 0.45, wz - 2.2], [wx - 0.905, 0.45, wz + 2.3], [wx - 0.905, 0.9, wz + 2.3], [wx - 0.905, 0.9, wz - 2.2]], [-1, 0, 0], "#a8743e", 58122) + [-1.7, 1.7].map((dz) => bx(K, Ls, [wx - 0.95, 0, wz + dz - 0.32], [wx - 0.85, 0.62, wz + dz + 0.32], "#1a1a22", 58123 + dz)).join(""));
  for (const [x, z, sd] of [[-7.6, -5.5, 58130], [8.6, -10, 58131], [-9.5, 6, 58132], [15, 9, 58133]]) cardAt(S, K, null, [x, 0, z], 0.0062, () => maple({ seed: sd, leaves: snow ? 0 : 1, night, snow }), 0, { lit: night ? 0.75 : 1 });
  cardAt(S, K, Ls, HOUSE.mail, 0.0028, () => mailbox({ snow }), 0);
  const [nx_, , nz_] = HOUSE.neigh; S.add([nx_, 2, nz_], bx(K, Ls, [nx_ - 3, 0, nz_ - 1], [nx_ + 3, 4.2, nz_ + 6], "#d8d0c0", 58140) + R.litPlane(K, Ls, [[nx_ - 3.2, 4.2, nz_ - 1.2], [nx_ + 3.2, 4.2, nz_ - 1.2], [nx_ + 3.2, 6, nz_ + 2.5], [nx_ - 3.2, 6, nz_ + 2.5]], [0, 0.9, -0.4], snow ? WL.snow : WL.roof, 58141) + (night ? halo3(K, [nx_ - 1, 2.2, nz_ - 1.05], 0.7, "#ffd890", 1, 58142) + fq(K, Ls, [[nx_ + 0.6, 1.2, nz_ - 1.01], [nx_ + 1.6, 1.2, nz_ - 1.01], [nx_ + 1.6, 2.2, nz_ - 1.01], [nx_ + 0.6, 2.2, nz_ - 1.01]], [0, 0, -1], "#ffd27a", 58143, { flat: true }) : ""));
  // the neighbour's back door (its face toward our side yard): a lit doorway, a step, a lamp + a little roof (S12b runs to it)
  { const zf = nz_ + 6.01, dx = ESC.D[0]; if (toCam(K, [dx, 1, zf])[2] > 0.5 && K.C[2] > zf) S.add([dx, 1.1, zf + 0.2], fq(K, Ls, [[dx - 0.5, 0.25, zf], [dx + 0.5, 0.25, zf], [dx + 0.5, 2.3, zf], [dx - 0.5, 2.3, zf]], [0, 0, 1], night ? "#ffd27a" : "#6a5040", 58144, { flat: night }) + casing(K, Ls, FrW({ O: [dx + 2, 0, zf], U: [-1, 0, 0], n: [0, 0, 1], w: 4 }), 1.5, 2.5, 0.25, 2.3, { t: 0.12 }) + bx(K, Ls, [dx - 0.8, 0, zf], [dx + 0.8, 0.25, zf + 0.7], snow ? WL.snow : "#9a9aa2", 58145) + R.litPlane(K, Ls, [[dx - 0.9, 2.55, zf], [dx + 0.9, 2.55, zf], [dx + 0.9, 2.4, zf + 0.8], [dx - 0.9, 2.4, zf + 0.8]], [0, 0.98, 0.2], snow ? WL.snow : WL.roof, 58146, { w: 2.4 }) + (night ? halo3(K, [dx + 0.75, 2.05, zf + 0.12], 0.9, "#ffd890", 1, 58147) + halo3(K, [dx, 0.05, zf + 1.2], 1.2, "#ffd890", 0.7, 58148) : ""), -0.2); }
  if (o.police) cardAt(S, K, null, [3, 0, -20], 0.0042, () => policeCar({ t }), 0, { lit: 0.9 });
  // the girls' window: sash up (o.sash), the warm room light behind
  if (o.sash) { const h = HOUSE.win2; S.add(Fs.P(h[0], h[2]), fq(K, Ls, [Fs.P(h[0] + 0.05, h[2] + 0.05, -0.11), Fs.P(h[1] - 0.05, h[2] + 0.05, -0.11), Fs.P(h[1] - 0.05, h[2] + 0.6 * o.sash, -0.11), Fs.P(h[0] + 0.05, h[2] + 0.6 * o.sash, -0.11)], [1, 0, 0], "#e8b060", 58150, { flat: true }) + halo3(K, Fs.P((h[0] + h[1]) / 2, h[2] + 0.5, 0.1), 0.6, "#ffd890", 0.8, 58151), 0.6); }
  if (o.curtain != null) { const h = fw[3], c = clamp(o.curtain), cy = lerp(h[3] - 0.25, h[2] + 0.05, c); S.add(Ff.P((h[0] + h[1]) / 2, h[2]), fq(K, Ls, [Ff.P(h[0] + 0.05, h[3] - 0.05, -0.115), Ff.P(h[1] - 0.05, h[3] - 0.05, -0.115), Ff.P(h[1] - 0.05, cy, -0.115), Ff.P(h[0] + 0.05, cy, -0.115)], Ff.n, "#e8d8c0", 58155, { flat: true }) + (c < 0.98 ? fq(K, Ls, [Ff.P(h[0] + 0.32, cy - 0.02, -0.118), Ff.P(h[0] + 0.62, cy - 0.02, -0.118), Ff.P(h[0] + 0.62, Math.max(h[2] + 0.1, cy - 0.42), -0.118), Ff.P(h[0] + 0.32, Math.max(h[2] + 0.1, cy - 0.42), -0.118)], Ff.n, "#d8d2c8", 58156, { flat: true }) : ""), -0.3); }
  if (o.runPrints) for (const [x, z] of o.runPrints) { const c = toCam(K, [x, 0, z]); if (c[2] < 0.4) continue; const q = proj(K, [x, 0.01, z]), r = 0.1 * K.f3 / c[2]; s += `<ellipse cx="${n(q[0])}" cy="${n(q[1])}" rx="${n(r * 0.45)}" ry="${n(r * 0.25)}" fill="#7a8ac0" opacity="0.85"/>`; }
  castIn(K, S, Ls, o.people);
  s += S.out() + grade(K, Ls, mode);
  if (snow && o.falling !== false) s += flakes(t, night ? 80 : 50, { speed: 80 });
  if (o.police) s += halo(o.policeX ?? 900, 1500, 1000, "#5a7aff", 0.3 * o.police * (0.5 + 0.5 * Math.sin(t * 9)), 58160);
  return leave(s);
}
// S12b (round 2 restage, two set-ups): (1) outside the lit upstairs window, a little below it: she sits on the sill
// facing us gripping it, pushes off and drops straight out of the frame bottom (no hanging); (2) a hard cut to high and
// wide behind her: she comes up out of a crouch in the deep snow and runs for the neighbour's lit back door (in frame
// ahead of her); the snow is shin deep, so her feet stay in a drift that kicks up as she runs.
export const ESC = { cut: 0.42, A: [5.7, 0, 2.6], D: [11.4, 0, -10.75], run: 0.48, B: [8.55, 0, -4.05] };
export function escapeCam(u) {
  const h = HOUSE.win2, wz = (h[0] + h[1]) / 2;
  if (u < ESC.cut) { const k = u / ESC.cut; return { C: [7.35 - 0.1 * k, 3.25, wz + 1.0], T: [5.2, 4.05, wz + 0.05 * k], f3: 950 }; }
  const k = ease(ramp(u, ESC.cut, 1)), C = vadd([6.6, 3.8, 6.4], vscale(vsub(ESC.B, ESC.A), 0.45 * k));
  return { C, T: lerp3([8.3, 0.5, -3.5], [9.8, 0.7, -7.5], k), f3: 820 };
}
export function escapePrints(u) { const k = ramp(u, ESC.run, 1); if (u < ESC.cut) return []; const out = [[5.55, 2.5], [5.85, 2.72]]; const N = 16; for (let i = 0; i < Math.floor(k * N); i++) { const p = lerp3(ESC.A, ESC.B, (i + 0.5) / N); out.push([p[0] + (i % 2 ? 0.1 : -0.1), p[2]]); } return out; }
export function escapeAt(u) {
  const h = HOUSE.win2, wz = (h[0] + h[1]) / 2, [bw] = DIMS.older, base = { who: "older", night: true, lit: 0.85, noShadow: true };
  if (u < ESC.cut) { const a = ease(ramp(u, 0.3, 0.35)), f = ramp(u, 0.35, ESC.cut), y = h[2] - 0.4 - 4.6 * f * f;
    const L = [lerp(-bw * 0.78, -bw * 1.05, a), lerp(-190, -560, a)], Rr = [lerp(bw * 0.78, bw * 1.05, a), lerp(-190, -560, a)];
    return { ...base, pos: [5.16 + 0.12 * a, y, wz], pose: "sit", arms: [{ to: L, pose: a > 0.5 ? "palm" : "grip", bend: 0.08 }, { to: Rr, pose: a > 0.5 ? "palm" : "grip", bend: 0.08 }], e: { look: [0.3, 0.6 - 0.8 * a], brow: -0.8, mouth: a > 0.3 ? "open" : "o" }, lean: 6 * a }; }
  if (u < ESC.run) { const k = ease(ramp(u, ESC.cut, ESC.run)); return { ...base, pos: ESC.A, pose: "stand", back: true, arms: ["down", "down"], knee: 1 - 0.55 * k, snowFeet: { ph: k * 0.3, kick: 1 - k, depth: 0.5 } }; }
  const k = ramp(u, ESC.run, 1), w = (k * 5.5) % 1 || 0.01, ph = Math.sin(w * 2 * PI), [, bh, legH] = DIMS.older, top = -(legH * (1 - 0.054) + bh), sho = bw * 0.58, ak = bh * 0.84;
  // arms swing wide of the body (seen from behind): one hand up at the chest while the other is back at the hip
  const arms = [-1, 1].map((sd) => { const w_ = sd * ph; return { elbow: [sd * (sho + 40), top + 30 + ak * 0.42 - w_ * 40], to: [sd * (sho + 30), top + 30 + ak * 0.62 - w_ * ak * 0.45], pose: "grip" }; });
  return { ...base, pos: lerp3(ESC.A, ESC.B, k), pose: "run", back: true, walk: w, arms, snowFeet: { ph: w, kick: 0.6, depth: 0.5 } };
}

// ================================================================ 9. COURTHOUSE door (autumn)
// World: stone facade z 0 (x -7..7, y 0..9), the steps z -2.4..0 (six 0.2 m risers up to y 1.2), the heavy wooden doors
// x -1..1, y 1.2..4.0 (o.door 1 open .. 0 shut, swinging in), four square columns, a bare tree at (-5.5, 0, -5), leaves.
export function court3(K, t = 0, o = {}) {
  enter(); const mode = o.mode || "day", Ls = [Lt(mode, [-25, 30, -30], { R: 60, k: 1.15, amb: 0.15, hot: "#fff0d8", dark: "#5a5068", glow: 0 })], id = uid("cs");
  let s = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9ab0cc"/><stop offset="1" stop-color="#e8dcc8"/></linearGradient></defs><rect width="1080" height="1920" fill="url(#${id})"/>`;
  s += R.litPlane(K, Ls, [[-40, 0, -40], [40, 0, -40], [40, 0, 0], [-40, 0, 0]], [0, 1, 0], "#b8b0a4", 58200, { line: false }) + segs3(K, Array.from({ length: 30 }, (_, i) => [[-15, 0.004, -i * 0.8], [15, 0.004, -i * 0.8]]), "#8a8478", 0.01, 0.6);
  const Fc = FrW({ O: [-7, 0, 0], U: [1, 0, 0], n: [0, 0, -1], w: 14 }), dop = clamp(o.door ?? 0.5);
  s += fq(K, Ls, [[-1, 1.2, 0.8], [1, 1.2, 0.8], [1, 4.0, 0.8], [-1, 4.0, 0.8]], [0, 0, -1], "#2a2030", 58205, { flat: true });
  for (const [a, b, c, d] of cutWall(14, 0, 9, [[6, 8, 1.2, 4.0], [2.2, 3.2, 3.0, 6.0], [10.8, 11.8, 3.0, 6.0]])) s += cover(K, Ls, Fc, a, b, c, d, { col: "#c8bca8", cover: "stone" }, 58210 + a);
  for (const u of [2.2, 10.8]) s += fq(K, Ls, [Fc.P(u, 3, -0.1), Fc.P(u + 1, 3, -0.1), Fc.P(u + 1, 6, -0.1), Fc.P(u, 6, -0.1)], [0, 0, -1], "#3a4058", 58220 + u) + casing(K, Ls, Fc, u, u + 1, 3, 6, { col: "#d8ccb8", sill: true });
  const S = bin(K);
  for (let i = 0; i < 6; i++) S.add([0, i * 0.2, -2.4 + i * 0.4], bx(K, Ls, [-3.2, 0, -2.4 + i * 0.4], [3.2, (i + 1) * 0.2, 0], "#c0b6a6", 58230 + i), 0.2 - i * 0.05);
  for (const sd of [-1, 1]) { const H = [sd * 1, 1.2, 0.02], U0 = [-sd, 0, 0], a = dop * PI * 0.45, E = vadd(H, vadd(vscale(U0, Math.cos(a) * 0.85), [0, 0, 1], Math.sin(a) * 0.85)); S.add([sd * 0.5, 2.6, 0.2], doorLeaf(K, Ls, H, U0, [0, 0, 1], 1.0, 2.8, a, "#6a3a22", 58240 + sd, { knob: false }) + ink3(K, [vadd(E, [0, 1.3, -0.05]), vadd(E, [0, 1.6, -0.05])], { w: 6, col: "#c9a64a" }), 0.1); }
  s += casing(K, Ls, Fc, 6, 8, 1.2, 4.0, { col: "#b8ac98", t: 0.22 });
  for (const x of [-3.4, -2.0, 2.0, 3.4]) S.add([x, 4, -0.5], bx(K, Ls, [x - 0.22, 1.2, -0.72], [x + 0.22, 7.0, -0.28], "#d8ceba", 58250 + x * 10) + segs3(K, [-0.11, 0, 0.11].map((d) => [[x + d, 1.4, -0.721], [x + d, 6.8, -0.721]]), "#a89c88", 0.01, 0.7) + bx(K, Ls, [x - 0.3, 6.9, -0.8], [x + 0.3, 7.2, -0.2], "#d8ceba", 58260 + x * 10), -0.2);
  S.add([0, 7.5, -0.5], bx(K, Ls, [-4, 7.2, -0.85], [4, 7.9, -0.1], "#d0c6b2", 58270) + fq(K, Ls, [[-4, 7.9, -0.5], [4, 7.9, -0.5], [0, 9.4, -0.5]], [0, 0, -1], "#d8ceba", 58271), -0.3);
  for (const sd of [-1, 1]) S.add([sd * 1.6, 0.9, -1.3], ink3(K, [[sd * 1.6, 0.05, -2.4], [sd * 1.6, 1.25, -2.4], [sd * 1.6, 2.15, 0]], { w: clamp(pxAt(K, [sd * 1.6, 1, -1.2]) * 0.03, 2, 10), col: "#b8964a" }), -0.3);
  cardAt(S, K, null, [-5.5, 0, -5], 0.0065, () => maple({ seed: 58280, leaves: 0.25 }), 0, { lit: 1 });
  castIn(K, S, Ls, o.people);
  s += S.out() + grade(K, Ls, mode) + flakes(t, 18, { leaves: true, speed: 60, r0: 7, seed: 58290 });
  return leave(s);
}

// ================================================================ 10. THE NEXT-TOWN HOUSE (a quiet ranch house at dusk)
// World: the house x -6..6, z 0..7 (front z 0), walls to 2.6, a low roof (ridge 3.9 at z 3.5); THE PICTURE WINDOW x -3.2..-1.2,
// y 0.8..2.0 (o.win 1 warm .. 0 dark); garage door x 1.5..4.8; the street z -16..-8 in front; a young tree.
export function ranch3(K, t = 0, o = {}) {
  enter(); const mode = o.mode || "dusk", win = clamp(o.win ?? 1), Ls = [Lt(mode, [-30, 12, -40], { R: 50, k: 0.9, amb: 0.14, hot: "#ffc89a", glow: 0 })];
  if (win > 0.05) Ls.push(Lt(mode, [-2.2, 1.4, -0.6], { R: 2.4, k: 1.2 * win, hot: "#ffd890", gr: 300 }));
  const id = uid("rs"); let s = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3a7a"/><stop offset="0.55" stop-color="#8a6a9a"/><stop offset="1" stop-color="#f2a07a"/></linearGradient></defs><rect width="1080" height="1920" fill="url(#${id})"/>`;
  s += R.litPlane(K, Ls, [[-60, 0, -60], [60, 0, -60], [60, 0, 60], [-60, 0, 60]], [0, 1, 0], "#5a6a4a", 58300, { line: false }) + R.litPlane(K, Ls, [[-60, 0.004, -16], [60, 0.004, -16], [60, 0.004, -8], [-60, 0.004, -8]], [0, 1, 0], "#4a4a58", 58301, { line: false }) + R.litPlane(K, Ls, [[-60, 0.006, -8], [60, 0.006, -8], [60, 0.006, -7.6], [-60, 0.006, -7.6]], [0, 1, 0], "#9a9aa8", 58302, { line: false }) + R.litPlane(K, Ls, [[1.5, 0.008, -7.6], [4.8, 0.008, -7.6], [4.8, 0.008, 0], [1.5, 0.008, 0]], [0, 1, 0], "#8a8a92", 58303, { line: false });
  const Ff = FrW({ O: [-6, 0, 0], U: [1, 0, 0], n: [0, 0, -1], w: 12 }), Fs = FrW({ O: [6, 0, 0], U: [0, 0, 1], n: [1, 0, 0], w: 7 }), Fw = FrW({ O: [-6, 0, 7], U: [0, 0, -1], n: [-1, 0, 0], w: 7 });
  s += fq(K, Ls, [Ff.P(2.8, 0.8, -0.1), Ff.P(4.8, 0.8, -0.1), Ff.P(4.8, 2.0, -0.1), Ff.P(2.8, 2.0, -0.1)], [0, 0, -1], win > 0.5 ? "#ffcf7a" : "#2a2c50", 58310, { flat: true });
  for (const [Fr, w, holes] of [[Fw, 7, []], [Fs, 7, []], [Ff, 12, [[2.8, 4.8, 0.8, 2.0], [5.4, 6.4, 0, 2.05], [7.5, 10.8, 0, 2.2]]]]) if (seen(K, Fr, Fr.P(w / 2, 1.3))) for (const [a, b, c, d] of cutWall(w, 0, 2.6, holes)) s += cover(K, Ls, Fr, a, b, c, d, { col: "#d8c8a8", cover: "clap" }, 58320 + a);
  s += fq(K, Ls, [Ff.P(5.4, 0, -0.03), Ff.P(6.4, 0, -0.03), Ff.P(6.4, 2.05, -0.03), Ff.P(5.4, 2.05, -0.03)], [0, 0, -1], "#6a3a2a", 58330) + fq(K, Ls, [Ff.P(7.5, 0, -0.03), Ff.P(10.8, 0, -0.03), Ff.P(10.8, 2.2, -0.03), Ff.P(7.5, 2.2, -0.03)], [0, 0, -1], "#e8e0d0", 58331) + segs3(K, [0.55, 1.1, 1.65].map((y) => [Ff.P(7.5, y, -0.035), Ff.P(10.8, y, -0.035)]), "#8a8478", 0.02, 0.8);
  s += casing(K, Ls, Ff, 2.8, 4.8, 0.8, 2.0, { sill: true }) + (win > 0.5 ? halo3(K, Ff.P(3.8, 1.4, -0.2), 1.6, "#ffd890", win, 58340) : "");
  const RF = [[-6.5, 2.6, -0.5], [6.5, 2.6, -0.5], [6.5, 3.9, 3.5], [-6.5, 3.9, 3.5]];
  s += R.litPlane(K, Ls, RF, vnorm([0, 0.95, -0.31]), "#5a5260", 58350, { w: 3 }) + segs3(K, [0.2, 0.4, 0.6, 0.8].map((k) => [lerp3(RF[0], RF[3], k), lerp3(RF[1], RF[2], k)]), "#3a3440", 0.02, 0.8);
  const S = bin(K);
  cardAt(S, K, null, [-4.5, 0, -2.5], 0.004, () => maple({ seed: 58360, leaves: 0.3, night: true }), 0, { lit: 0.9 });
  cardAt(S, K, Ls, [0.8, 0, -7.4], 0.0028, () => mailbox({}), 0);
  castIn(K, S, Ls, o.people);
  s += S.out() + grade(K, Ls, mode);
  return leave(s);
}

// ================================================================ 7. THE SPACES BETWEEN THE WALLS (cutaway; never shows him)
// World: a narrow cavity x -4..4 between two walls: the near wall is CUT AWAY at z 0 (doll's-house section: plaster +
// lath band at the floor and the top plate), the far wall's back (lath + plaster keys, some pink insulation) at z 0.42.
// Studs every 0.4 m. Floor y 0 (subfloor boards), top plate y 2.4. Cracks in the far wall (WALLS.cracks) leak warm room
// light (the family's rooms behind). The nest: blankets, a rolled jacket pillow, food wrappers, a flashlight (lit), a
// stolen jacket on a nail. Below y 0: the section through the floor joists, then a glimpse of the lit room below.
export const WALLS = { cracks: [-2.7, -0.7, 1.9, 3.3], nest: [0.2, 1.5], jacket: -1.5, torch: [1.65, 0.05, 0.2] };
export function walls3(K, t = 0, o = {}) {
  enter(); const mode = "night", Z = 0.42, Ls = [Lt(mode, vadd(WALLS.torch, [0.25, 0.15, 0]), { R: 1.3, k: 1.3, hot: "#fff0c0", gr: 300 }), ...WALLS.cracks.map((x) => Lt(mode, [x, 1.3, Z - 0.05], { R: 0.6, k: 0.7, hot: "#ffcf86", glow: 0 }))];
  let s = `<rect width="1080" height="1920" fill="#2a2a50"/>`;
  // the room below (seen under the cut floor): warm paper wall + a lamp
  const Lb = [Lt("eve", [0.5, -1.2, 1.2], { R: 2.6, k: 1.3 })]; s += R.litPlane(K, Lb, [[-6, -3, 2], [6, -3, 2], [6, -0.3, 2], [-6, -3 + 2.7, 2]], [0, 0, -1], "#efe2c2", 58400, { w: 2 }) + sprigs(K, FrW({ O: [-6, -3, 2], U: [1, 0, 0], n: [0, 0, -1], w: 12 }), 0, 12, 0, 2.7, 0.003, { col: "#b8506a" }) + halo3(K, [0.5, -1.2, 1.9], 0.8, "#ffd890", 1, 58401);
  // the far wall's back: lath strips + plaster keys
  s += R.litPlane(K, Ls, [[-4.2, 0, Z], [4.2, 0, Z], [4.2, 2.4, Z], [-4.2, 2.4, Z]], [0, 0, -1], "#8a7a62", 58410, { w: 2 });
  s += segs3(K, Array.from({ length: 34 }, (_, i) => [[-4.2, 0.04 + i * 0.07, Z - 0.004], [4.2, 0.04 + i * 0.07, Z - 0.004]]), "#b89a6a", 0.022, 0.9);
  for (let i = 0; i < 70; i++) { const p = [-4 + h2(i, 1, 84) * 8, 0.1 + h2(i, 2, 84) * 2.2, Z - 0.008], c = toCam(K, p); if (c[2] < 0.3) continue; const q = proj(K, p), r = clamp(0.02 * K.f3 / c[2], 1, 12); s += shape(ell(q[0], q[1], r * 1.3, r * 0.8, 8), "#c8c0b0", { seed: 58420 + i, w: 1.2 }); }
  // cracks: warm slits, a sliver of the room behind (flowers, a lamp)
  for (const [i, x] of WALLS.cracks.entries()) { const y0 = 0.7 + 0.25 * h2(i, 5, 84), P = [[x - 0.012, y0, Z - 0.01], [x + 0.016, y0 + 0.05, Z - 0.01], [x + 0.01, y0 + 0.62, Z - 0.01], [x - 0.016, y0 + 0.56, Z - 0.01]], q = P3(K, P); if (q) s += poly(q, "#ffd890", { seed: 58430 + i, w: 1.6 }) + halo3(K, [x, y0 + 0.3, Z - 0.02], 0.25, "#ffcf86", 0.9, 58440 + i); }
  // insulation batts between some studs
  for (let x = -4; x < 4; x += 0.4) { if (WALLS.cracks.some((c) => c > x && c < x + 0.4) || (x < 0.9 && x + 0.4 > 0.9) || h2(x * 10, 3, 84) < 0.35) continue; const P = [[x + 0.03, 0.1, Z - 0.03], [x + 0.37, 0.1, Z - 0.03], [x + 0.37, 2.3, Z - 0.03], [x + 0.03, 2.3, Z - 0.03]]; s += fq(K, Ls, P, [0, 0, -1], "#e8a0a8", 58450 + x * 10, { w: 1.8 }) + segs3(K, Array.from({ length: 8 }, (_, k) => [[x + 0.05, 0.3 + k * 0.26, Z - 0.035], [x + 0.35, 0.36 + k * 0.26, Z - 0.035]]), "#c87a88", 0.006, 0.7); }
  // (round 2) a knot hole through to the girls' room, by the nest: pink flowered paper and the edge of their red
  // patchwork quilt, warm light (the one bedroom detail that reads through the wall)
  { const d = R.decal(K, [0.9, 0.62, Z - 0.012], [1, 0, 0], [0, -1, 0], 0.00042, () => { let h = shape(ell(0, 0, 230, 200, 18), "#5a3a22", { seed: 58436, w: 4 }) + shape(ell(0, 0, 190, 165, 18), "#f0dcd8", { seed: 58437, w: 3 }); for (const [x, y] of [[-110, -80], [-20, -110], [80, -70], [-60, -20], [40, -30], [120, -10]]) h += `<circle cx="${x}" cy="${y}" r="11" fill="#c0607a"/>`; h += shape(pp(-178, 30, -120, 10, 0, 4, 120, 12, 178, 34, 150, 100, 60, 150, -60, 150, -150, 100), "#c85a5a", { seed: 58438, w: 3 }) + poly(pp(-90, 40, -30, 38, -28, 96, -88, 98), "#e8c070", { seed: 58439, w: 2 }) + poly(pp(30, 40, 90, 42, 92, 100, 32, 98), "#7a9ac8", { seed: 58440, w: 2 }) + shape(pp(-178, 28, -110, 0, 0, -8, 110, 2, 178, 30, 160, 44, 0, 20, -160, 44), "#f6f2ea", { seed: 58441, w: 2 }); return h + glint(-120, -120, 26); }); if (d) s += d.svg + halo3(K, [0.9, 0.62, Z - 0.03], 0.16, "#ffcf86", 0.7, 58442); }
  const S = bin(K);
  s += R.boards3(K, Ls, { x0: -4.2, x1: 4.2, z0: 0, z1: Z, y: 0, w: 0.14, ax: "x", up: true, col: "#a8743e", colD: "#8a5a34", seed: 58460, seg: 0.5, edge: 1.2 });
  // (round 2) the far studs + their sill plate are drawn over the bedding (it lies in the bays, behind them); every stud
  // stands on the plate
  S.add([0, 0.03, Z - 0.05], bx(K, Ls, [-4.2, 0, Z - 0.1], [4.2, 0.05, Z], "#b8844e", 58469), -0.12);
  for (let x = -4; x <= 4.01; x += 0.4) { S.add([x, 1.2, Z - 0.05], bx(K, Ls, [x - 0.02, 0.05, Z - 0.09], [x + 0.02, 2.4, Z], "#c8945a", 58470 + x * 10), -0.12); S.add([x, 0.1, 0.05], bx(K, Ls, [x - 0.02, 0, 0], [x + 0.02, 0.18 + 0.08 * h2(x * 10, 7, 84), 0.09], "#c8945a", 58480 + x * 10)); }
  // the section: floor joists cut (y -0.3..0), the near wall's cut plaster + lath band at the bottom and top
  s += fq(K, Ls, [[-4.2, -0.3, 0], [4.2, -0.3, 0], [4.2, 0, 0], [-4.2, 0, 0]], [0, 0, -1], "#6a4a30", 58490, { flat: true }) + segs3(K, Array.from({ length: 22 }, (_, i) => [[-4.2 + i * 0.4, -0.3, -0.001], [-4.2 + i * 0.4, 0, -0.001]]), "#3a2a1a", 0.02, 0.9);
  s += fq(K, Ls, [[-4.2, 2.4, 0], [4.2, 2.4, 0], [4.2, 2.6, 0], [-4.2, 2.6, 0]], [0, 0, -1], "#e8dcc0", 58491) + fq(K, Ls, [[-4.2, 2.6, 0], [4.2, 2.6, 0], [4.2, 3.4, 0], [-4.2, 3.4, 0]], [0, 0, -1], "#3a3050", 58492, { flat: true });
  // the nest
  const [n0, n1] = WALLS.nest;
  cardAt(S, K, Ls, [(n0 + n1) / 2, 0.01, 0.24], 0.0013, () => nest(), -0.02, { lo: 0.75 });
  cardAt(S, K, Ls, [WALLS.jacket, 1.55, Z - 0.1], 0.0013, () => jacket(), -0.02, { lo: 0.7 });
  cardAt(S, K, null, WALLS.torch, 0.0008, () => torch({ on: 1 }), -0.05, { lit: 1 });
  for (let i = 0; i < 6; i++) cardAt(S, K, Ls, [-0.8 + i * 0.5 + 0.1 * h2(i, 1, 85), 0.01, 0.12 + 0.2 * h2(i, 2, 85)], 0.0007, () => wrapper(i), -0.05, { lo: 0.8 });
  castIn(K, S, Ls, o.people);
  s += S.out() + grade(K, Ls, mode, 0.22);
  return leave(s);
}
function nest() { let s = shape(pp(-520, 0, -500, -120, -300, -200, -60, -170, 120, -230, 380, -160, 520, -60, 500, 0), "#6a4a7a", { seed: 58500, jit: 4, w: 3.4 }); s += shape(pp(-400, -10, -360, -150, -100, -150, 60, -110, 40, -10), "#c85a5a", { seed: 58501, jit: 4, w: 3, plaid: { id: uid("np"), a: "#4a2a2a", b: "#e8c070", gap: 30, x0: -600, x1: 600, y0: -400, y1: 100, cx: 0, cy: -100 } }); s += shape(pp(160, -140, 260, -240, 420, -200, 440, -120), "#3a5a8a", { seed: 58502, w: 3 }); for (let i = 0; i < 5; i++) s += ink(pp(-450 + i * 200, -60, -380 + i * 200, -130), { w: 2.4, col: "#2a1a2a", op: 0.5 }); return s; }
function jacket() { return ink(pp(0, -20, 0, 10), { w: 6, col: "#9aa0a8" }) + shape(pp(-150, 20, 150, 20, 230, 120, 210, 520, -210, 520, -230, 120), "#4a6a9a", { seed: 58510, w: 3.2 }) + ink(pp(0, 40, 0, 500), { w: 3, col: "#2a3a5a" }) + dashRow(pp(-180, 500, 180, 500), { gap: 12, len: 7, col: "#e8e0d0" }) + shape(pp(-60, 20, 0, 90, 60, 20), "#c8b48a", { seed: 58511, w: 2 }); }
function wrapper(i) { const c = ["#e84a3a", "#f2c84a", "#4a8ad8", "#e8e0d0", "#5ab05a", "#d84a8a"][i % 6]; return i % 3 === 0 ? shape(pp(-60, 0, -40, -30, 40, -36, 66, -4, 30, 6), c, { seed: 58520 + i, w: 2.4 }) + ink(pp(-30, -16, 30, -20), { w: 2, col: "#ffffff", op: 0.6 }) : i % 3 === 1 ? poly(pp(-40, 0, 40, 0, 36, -90, -36, -90), c, { seed: 58520 + i, w: 2.4 }) + shape(ell(0, -90, 36, 10, 10), "#c8ccd4", { seed: 58530 + i, w: 2 }) : shape(ell(0, -8, 60, 14, 10), c, { seed: 58520 + i, w: 2.2 }); }

// ================================================================ CLOSE-UPS (frame px, 1080 x 1920)
// THE MOMENT (S10). Drawn in close-up space (CS: the framing at full push, face 60 % of the frame width, eyes 36 % from the
// top), then zoomed about the eyes: o.zoom 0.62 (the door) .. 1 (the close-up) .. 1.08 (his half step). o.swing 0 = the
// door 10 cm open (one eye + the blade glint in the plum slit) .. 1 = swung out of frame; o.rise 0..1 = the hatchet up
// 12 cm. He is not a doll: head forward + tilted, chin down, eyes up under heavy lids (small pupils, no blink), one
// shoulder high, loose strands over the shadowed eye, the paint dragged by fingers (skin at the jaw), two uneven red
// streaks. The lamp lights the left 55 %, the rest is plum with only the eye white showing. No halo, no ball joints.
function momentEye(sd, ex, ey, er, o = {}) {
  const cx = sd * ex, cy = ey, lk = o.look ?? 0; let h = "";
  h += shape(pp(cx - er * 1.25, cy, cx - er * 0.5, cy - er * 0.78, cx + er * 0.5, cy - er * 0.82, cx + er * 1.25, cy, cx + er * 0.5, cy + er * 0.68, cx - er * 0.5, cy + er * 0.64), o.white || "#f6f2ea", { seed: 58650 + sd, w: 3 });
  h += `<circle cx="${n(cx + lk * er * 0.3)}" cy="${n(cy - er * 0.3)}" r="${n(er * 0.56)}" fill="${o.iris || "#4a3a34"}" stroke="${PAL.ink}" stroke-width="2.4"/><circle cx="${n(cx + lk * er * 0.3)}" cy="${n(cy - er * 0.3)}" r="${n(er * 0.17)}" fill="#0e0a0c"/>`;
  if (o.catch !== false) h += `<circle cx="${n(cx + lk * er * 0.3 + er * 0.2)}" cy="${n(cy - er * 0.4)}" r="${n(er * 0.11)}" fill="#ffffff"/>`;
  h += shape(pp(cx - er * 1.34, cy + 2, cx - er * 0.62, cy - er * 1.05, cx + er * 0.62, cy - er * 1.1, cx + er * 1.34, cy + 2, cx + er * 0.6, cy - er * 0.36, cx - er * 0.6, cy - er * 0.34), o.lid || "#9c96a2", { line: false, seed: 58652 + sd });
  h += ink(pp(cx - er * 1.28, cy + 1, cx - er * 0.6, cy - er * 0.36, cx + er * 0.6, cy - er * 0.38, cx + er * 1.28, cy), { w: 5, seed: 58654 + sd }) + fine(pp(cx - er * 0.9, cy + er * 0.5, cx, cy + er * 0.7, cx + er * 0.9, cy + er * 0.45), { w: 2, op: 0.6 });
  return h;
}
export function boyMomentHead(o = {}) {
  const hw = 52, hh = 76, seed = 58660, ex = hw * 0.37, ey = -hh * 0.06, er = hw * 0.19, hair = CA.hairB; let h = "";
  h += tube(pp(-hw * 0.9, -hh * 0.6, -hw * 1.12, hh * 0.1, -hw * 1.02, hh * 0.5), [40, 34, 14], hair, { seed: seed + 1, w: 3 }) + tube(pp(hw * 0.9, -hh * 0.6, hw * 1.14, hh * 0.05, hw * 1.04, hh * 0.46), [40, 34, 14], hair, { seed: seed + 2, w: 3 });
  h += headBase(hw, hh, "#e8c0a8", seed + 3, { jaw: 0.66 });
  // the paint: dragged on with fingers, stopping short of the jaw on his right (skin shows), four drag marks down the cheek
  h += shape(pp(-hw * 0.94, -hh * 0.5, -hw * 0.62, -hh * 0.84, 0, -hh * 0.9, hw * 0.6, -hh * 0.86, hw * 0.96, -hh * 0.48, hw * 0.9, hh * 0.3, hw * 0.6, hh * 0.62, hw * 0.2, hh * 0.7, -hw * 0.12, hh * 0.46, -hw * 0.5, hh * 0.3, -hw * 0.92, hh * 0.08), "#f2efe8", { seed: seed + 4, jit: 4, w: 2.2 });
  for (let i = 0; i < 4; i++) { const x = -hw * (0.78 - i * 0.16); h += ink(pp(x, hh * 0.05, x + 2, hh * (0.35 + 0.05 * i), x + 5, hh * (0.62 + 0.04 * (i % 2))), { seed: seed + 10 + i, w: 7 - i * 0.6, col: "#ece8e0", op: 0.95, taper: 0.7 }); }
  for (const sd of [-1, 1]) h += op_(shape(ell(sd * ex, ey, hw * 0.31, hh * 0.21, 12), "#5a5462", { line: false, seed: seed + 20 + sd, jit: 3 }), 0.7);
  for (const sd of [-1, 1]) { const cx = sd * ex; h += ink(pp(sd * (ex + er * 1.5), ey - er * 1.9, cx, ey - er * 1.55, sd * (ex - er * 1.1), ey - er * 1.05), { seed: seed + 24 + sd, w: 6, col: "#1a1418", taper: 0.35 }); }
  h += momentEye(-1, ex, ey, er, { look: o.look ?? 0 }) + momentEye(1, ex, ey, er, { look: o.look ?? 0 });
  // the two streaks, uneven (2 : 1): a long one under his right eye (screen left), a short one under the other
  h += ink(pp(-ex - 2, ey + er * 0.75, -ex - 4, hh * 0.3, -ex + 1, hh * 0.52, -ex - 3, hh * 0.78), { seed: seed + 30, w: 6, col: "#7a1622", taper: 0.5 });
  h += ink(pp(ex + 3, ey + er * 0.75, ex + 1, hh * 0.22, ex + 4, hh * 0.38), { seed: seed + 31, w: 5, col: "#7a1622", taper: 0.55 });
  h += shape(pp(-hw * 0.07, ey + er * 0.7, -hw * 0.15, hh * 0.3, 0, hh * 0.37, hw * 0.13, hh * 0.3, hw * 0.05, ey + er * 0.7), "#f6f4ee", { seed: seed + 32, w: 2.4 });
  h += ink(pp(-hw * 0.24, hh * 0.6, -hw * 0.05, hh * 0.57, hw * 0.12, hh * 0.58, hw * 0.24, hh * 0.62), { seed: seed + 33, w: 3.6 });
  // messy hair, low on the brow; loose strands over his left eye (screen right)
  h += shape(pp(-hw * 1.04, -hh * 0.2, -hw * 1.1, -hh * 0.7, -hw * 0.7, -hh * 1.1, -hw * 0.2, -hh * 1.22, hw * 0.3, -hh * 1.16, hw * 0.8, -hh * 1.12, hw * 1.1, -hh * 0.66, hw * 1.04, -hh * 0.18, hw * 0.86, -hh * 0.42, hw * 0.62, -hh * 0.3, hw * 0.4, -hh * 0.46, hw * 0.12, -hh * 0.34, -hw * 0.16, -hh * 0.46, -hw * 0.46, -hh * 0.3, -hw * 0.72, -hh * 0.42), hair, { seed: seed + 40, jit: 3, w: 3.2 });
  for (const [x0, x1, y1, w] of [[0.2, 0.32, 0.12, 9], [0.36, 0.5, 0.2, 8], [0.5, 0.7, 0.06, 7], [-0.3, -0.38, -0.12, 6]]) h += tube(pp(hw * x0, -hh * 0.42, hw * (x0 + x1) / 2 + 3, -hh * 0.16, hw * x1, hh * y1), [w, w * 0.7, 1.5], hair, { seed: seed + 50 + x0 * 10, w: 1.6 });
  for (const [x0, x1, y1] of [[-0.62, -0.5, 0.04], [-0.48, -0.3, 0.0], [-0.3, -0.2, -0.04]]) h += ink(pp(hw * x0, -hh * 0.4, hw * (x0 + x1) / 2 - 2, -hh * 0.2, hw * x1, hh * y1), { seed: seed + 70 + x0 * 10, w: 2.2, col: hair, taper: 0.5 });
  return h + strands((u) => pp(-hw * 0.8 + u * hw * 1.6, -hh * 1.1, -hw * 0.7 + u * hw * 1.5, -hh * 0.36), "#000000", seed + 60, 7);
}
export function boyClose(t = 0, o = {}) {
  enter(); const sw = ease(clamp(o.swing ?? 1)), Z = o.zoom ?? (o.push != null ? lerp(0.62, 1, clamp(o.push)) : 1), rise = ease(clamp(o.rise ?? 0)), HS = 6.25, FX = 540, FY = 720;
  let c = `<rect x="-1400" y="-1400" width="3900" height="4800" fill="${WL.gap}"/><rect x="-1400" y="-1400" width="3900" height="4800" fill="${WL.gapHi}" opacity="0.55"/>`;
  for (let i = 0; i < 6; i++) { const x = -700 + i * 420; c += shape(pp(x, -200, x + 260, -200, x + 330, 100, x + 300, 2600, x - 40, 2600, x - 70, 100), ["#3a2a40", "#2e3a4a", "#4a2a30", "#2a3438", "#3a2a40", "#2e3a4a"][i], { seed: 58600 + i, w: 3 }); }
  // the body: thin shoulders (his left one high), the flannel, the neck
  const LS = { x: -330, y: 1290 }, RS = { x: 1420, y: 1440 };
  c += shape(pp(-900, 2600, -760, 1420, LS.x - 80, LS.y - 40, 300, 1250, 780, 1270, RS.x + 60, RS.y - 40, 1900, 1520, 2000, 2600), CA.flB, { seed: 58670, w: 4, plaid: { id: uid("bm"), a: CA.plB, b: "#a8b088", gap: 170, x0: -1000, x1: 2200, y0: 1000, y1: 2700, cx: 540, cy: 1300 } });
  c += tube(pp(560, 1400, 548, 1190), [310, 290], "#e2b8a0", { seed: 58671, w: 4 }) + ink(pp(380, 1330, 560, 1420, 740, 1340), { w: 5 });
  // the head: forward (big), tilted 8 degrees, chin down
  if (o.look == null && o.e && o.e.look) o.look = o.e.look[0];
  c += g(boyMomentHead({ look: o.look ?? 0 }), { x: FX, y: FY, sx: HS, r: -8 });
  // the hatchet in both hands at chest height, the head up beside his high shoulder, its edge toward the lens
  const up = -150 * rise, A = [800, 1960 + up], B = [380, 1450 + up], hd = [B[0] - 40, B[1] - 40];   // B moved in: the whole head stays in frame at the end of the push
  let hx = tube(pp(A[0] + 40, A[1] + 50, (A[0] + B[0]) / 2, (A[1] + B[1]) / 2, B[0], B[1]), [64, 58, 54], "#b98852", { seed: 58680, w: 4 }) + shape(pp(A[0] - 6, A[1] - 52, A[0] + 36, A[1] - 78, A[0] + 52, A[1] - 34, A[0] + 12, A[1] - 12), "#b3201c", { seed: 58681, w: 3 });
  const [X, Y] = hd; hx += shape(pp(X + 70, Y - 70, X - 60, Y - 84, X - 150, Y - 130, X - 200, Y - 150, X - 222, Y + 40, X - 176, Y + 30, X - 80, Y + 16, X + 70, Y + 40), "#8c929c", { seed: 58682, w: 4.4 }) + poly(pp(X - 200, Y - 150, X - 164, Y - 122, X - 184, Y + 26, X - 222, Y + 40), "#eef2f6", { seed: 58683, w: 2.6 }) + poly(pp(X + 70, Y - 70, X + 96, Y - 62, X + 96, Y + 34, X + 70, Y + 40), "#6a707a", { seed: 58684, w: 3 }) + glint(X - 196, Y - 70, 60);
  c += hx;
  { const SA = Math.atan2(A[0] - B[0], -(A[1] - B[1])) * 180 / PI, ca = Math.cos(SA * PI / 180), sa = Math.sin(SA * PI / 180), at = (f) => [lerp(A[0], B[0], f), lerp(A[1], B[1], f)], U_ = at(0.74), L_ = at(0.2), FK = 1.35, palm = (P_, w) => ({ x: P_[0] + w * 95 * FK * ca, y: P_[1] + w * 95 * FK * sa });
    // the arms end at the backs of the fists; the fists (curled fingers, opposed thumbs) close round the shaft (FIX 22)
    c += arm2(LS, { x: -240, y: 1900 + up * 0.5 }, palm(U_, 1), { sleeve: CA.flB, skin: "#e8c0a8", pose: "grip", scale: 0.8, frame: true, inkW: 5, seed: 58690 });
    c += arm2(RS, { x: 1300, y: 2100 + up * 0.5 }, palm(L_, -1), { sleeve: CA.flB, skin: "#e8c0a8", pose: "grip", scale: 0.8, frame: true, inkW: 5, seed: 58692 });
    c += fistAround(U_[0], U_[1], SA, 1, FK, "#e8c0a8", 59820) + fistAround(L_[0], L_[1], SA, -1, FK, "#e8c0a8", 59830); }
  for (const [x, y] of [[B[0] + 180, B[1] + 180], [A[0] + 150, A[1] - 90]]) c += ink(pp(x - 40, y - 10, x - 6, y + 4, x + 36, y - 6), { w: 14, col: "#e8e4dc", op: 0.7, taper: 0.6 }) + ink(pp(x - 30, y + 16, x + 20, y + 22), { w: 8, col: "#e8e4dc", op: 0.55, taper: 0.6 });   // paint on the knuckles
  // the light: the lamp warms the left 55 %, the rest drops into plum (only his eye white still reads)
  const sx = FX + 0.1 * 52 * HS;
  c += `<path d="M-1400,-1400L${n(sx + 40)},-1400L${n(sx - 60)},3400L-1400,3400Z" fill="#ffcf86" opacity="0.2" style="mix-blend-mode:screen"/>`;
  c += `<path d="M${n(sx + 40)},-1400L2600,-1400L2600,3400L${n(sx - 60)},3400Z" fill="#2a1830" opacity="0.5"/>` + `<path d="M${n(sx + 40)},-1400L${n(sx + 240)},-1400L${n(sx + 140)},3400L${n(sx - 60)},3400Z" fill="#2a1830" opacity="0.15"/>`;   // lifted: his wrist + grip read in the shade
  c += g(`<g style="filter:brightness(0.7)">${momentEye(1, 52 * 0.37, -76 * 0.06, 52 * 0.19, { look: o.look ?? 0, lid: "#3a2a40", catch: false })}</g>`, { x: FX, y: FY, sx: HS, r: -8 });
  // the doorway: the wall + the left casing; the door leaf hinged at the right, 10 cm open at swing 0
  c += `<rect x="-1400" y="-1400" width="1220" height="4800" fill="#b89aa8"/>` + `<rect x="-1400" y="-1400" width="1220" height="4800" fill="#ffcf86" opacity="0.25"/>`;
  c += poly(pp(-180, -1400, -20, -1400, -20, 3400, -180, 3400), "#efe6d2", { seed: 58620, w: 4 }) + ink(pp(-150, -1400, -150, 3400), { w: 2.4, op: 0.5 });
  const fx = lerp(520, 2400, sw), grow = 1 + 0.6 * sw;
  if (sw < 0.99) { const top = -1400 - 200 * grow, bot = 3400 + 200 * grow, pw = 1600 * grow; c += poly(pp(fx, top, fx + pw, top - 120, fx + pw, bot + 120, fx, bot), "#d9b080", { seed: 58630, w: 5 }); for (const [a, b] of [[0.1, 0.42], [0.55, 0.88]]) c += poly(pp(fx + pw * a, -600, fx + pw * b, -600, fx + pw * b, 900, fx + pw * a, 900), "#c9a070", { seed: 58631 + a * 10, w: 3 }) + poly(pp(fx + pw * a, 1200, fx + pw * b, 1200, fx + pw * b, 2900, fx + pw * a, 2900), "#c9a070", { seed: 58633 + a * 10, w: 3 }); c += shape(ell(fx + 90, 1500, 46, 52, 10), "#d8b45a", { seed: 58635, w: 3 }) + poly(pp(fx - 40, top, fx, top, fx, bot, fx - 40, bot), "#a8804e", { seed: 58636, w: 4 }); c += `<rect x="${n(fx)}" y="-1400" width="2600" height="4800" fill="#2a1830" opacity="${n(0.25 * (1 - sw))}"/>`; }
  const s = `<rect width="1080" height="1920" fill="${WL.gap}"/>` + g(c, { x: FX, y: 691, sx: Z, px: FX, py: 691 });
  return leave(s);
}
// the match close-up (S10b): the hatchet handle with its red paint mark, his hand round the handle (arm from the right
// frame edge, flannel sleeve). The same hatchet as the cellar outline. o.push 0..1
// a fist closed round a shaft (round 2, FIX 22): the shaft runs along local y; the back of the hand on the wrist side w
// (+1 = wrist to local +x), four curled fingers crossing in front of the shaft with creases, the thumb over the top
// finger, opposed. Drawn over the rig's hand at the end of an arm() so the grip reads at close range.
export function fistAround(x, y, r, w, k = 1, skin = "#e8c0a8", seed = 59800) {
  const D = mix(skin, "#7a3a2a", 0.35); let f = shape(pp(w * 10, -86, w * 120, -80, w * 150, -20, w * 140, 70, w * 100, 92, w * 10, 84), skin, { seed, w: 3.4 });
  for (let i = 0; i < 4; i++) { const y0 = -78 + i * 40, L = -w * (64 - (i === 3 ? 10 : 0)); f += shape(pp(w * 40, y0, L + w * 6, y0 + 2, L - w * 8, y0 + 14, L - w * 6, y0 + 30, L + w * 8, y0 + 38, w * 40, y0 + 38), skin, { seed: seed + 1 + i, w: 2.8 }) + ink(pp(L + w * 2, y0 + 8, L + w * 10, y0 + 30), { w: 2.4, col: D, op: 0.7 }); }
  for (let i = 1; i < 4; i++) f += ink(pp(w * 36, -78 + i * 40, -w * 40, -78 + i * 40), { w: 2.2, col: D, op: 0.6 });
  f += shape(pp(w * 120, -84, w * 60, -110, -w * 10, -104, -w * 30, -88, -w * 8, -74, w * 60, -78), skin, { seed: seed + 6, w: 3 }) + ink(pp(-w * 18, -98, -w * 6, -82), { w: 2.2, col: D, op: 0.7 });
  return g(f, { x, y, r, sx: k });
}
export function markClose(t = 0, o = {}) {
  // matches S10: the shaft leans up-LEFT, the head (edge out to the left) at the top, his upper hand from the left (his
  // left arm), the lower from the right; the whole head and the red mark below the lower hand stay in frame through the push
  enter(); const push = clamp(o.push ?? 0); let s = `<rect width="1080" height="1920" fill="${WL.gapHi}"/>`;
  s += shape(pp(-100, 1100, 700, 900, 1200, 1300, 1200, 2100, -100, 2100), CA.flB, { seed: 58700, w: 4, plaid: { id: uid("mp"), a: CA.plB, b: "#a8b088", gap: 110, x0: -200, x1: 1400, y0: 700, y1: 2200, cx: 540, cy: 1400 } });
  const GX = 760, GY = 1230, SC = 1.9, A = 24 * PI / 180, P = (y) => ({ x: GX + Math.sin(A) * SC * y, y: GY + Math.cos(A) * SC * y });
  let d = g(hatchet({ gl: 0.6 }), { x: GX, y: GY, sx: -SC, sy: SC, r: -24 });
  for (const [y, edge, at, w] of [[-150, "left", 0.5, -1], [10, "right", 0.62, 1]]) { const H = P(y), nx = Math.cos(A), ny = -Math.sin(A); d += arm({ edge, at }, { x: H.x + w * nx * 150, y: H.y + w * ny * 150 }, { sleeve: CA.flB, skin: "#e8c0a8", pose: "grip", scale: 0.8, frame: true, inkW: 4.2 }); d += fistAround(H.x, H.y, -24, w, 1.15, "#e8c0a8", 59800 + (w + 1) * 10); d += ink(pp(H.x + w * 60 - 30, H.y - 40, H.x + w * 60, H.y - 28, H.x + w * 60 + 30, H.y - 36), { w: 12, col: "#eeeae2", op: 0.75, taper: 0.6 }); }
  s += g(d, { x: 540, y: 1100, sx: 1 + 0.12 * push, px: 540, py: 1100 });
  s += `<path d="M0,0L700,0L300,1920L0,1920Z" fill="#ffcf86" opacity="0.14" style="mix-blend-mode:screen"/>`;
  return leave(s);
}
// S17: the hall wall, a panel pulled away (o.panel 0..1), the boy in the dark gap: his shoulder + a sliver of painted
// cheek, ONE arm out sideways at 1 m (o.reach 0..1), the hand up, palm open to the lens, fingers together. The officer:
// a navy forearm from the bottom-right frame edge, the support hand from the bottom edge under the grip, a revolver
// (cylinder, barrel 12 % of the frame width). No other hand in frame. o.push 0..1
export function revolver2(o = {}) {
  const { seed = 54530 } = o, M = "#3a3e48", L = "#6a707c"; let s = "";
  s += shape(pp(-4, 6, 20, -6, 34, 8, 26, 100, 4, 112, -22, 98), "#5a3a2a", { seed, w: 3 }) + fine(pp(-6, 40, 16, 34), { w: 1.6, op: 0.5 }) + fine(pp(-8, 64, 14, 58), { w: 1.6, op: 0.5 });
  s += shape(pp(-12, -34, 110, -40, 112, -6, 60, 4, 30, 10, -10, 8), M, { seed: seed + 1, w: 3 });
  s += shape(pp(46, -52, 104, -52, 108, 10, 44, 10), L, { seed: seed + 2, w: 3 }) + ink(pp(60, -48, 60, 6), { w: 2.2, col: "#2a2e36" }) + ink(pp(76, -50, 76, 8), { w: 2.2, col: "#2a2e36" }) + ink(pp(92, -48, 92, 6), { w: 2.2, col: "#2a2e36" });
  s += poly(pp(108, -38, 242, -38, 242, -18, 108, -18), M, { seed: seed + 3, w: 3 }) + poly(pp(108, -18, 200, -18, 200, -6, 108, -6), L, { seed: seed + 4, w: 2.4 }) + poly(pp(230, -48, 240, -48, 240, -38, 230, -38), M, { seed: seed + 5, w: 2 });
  s += shape(pp(28, 8, 50, 8, 58, 30, 40, 44, 22, 38), "none", { seed: seed + 6, w: 3 }) + ink(pp(40, 10, 42, 26), { w: 3 }) + shape(pp(-14, -34, -26, -50, -14, -54, 0, -36), M, { seed: seed + 7, w: 2.4 });
  return s + ink(pp(120, -34, 236, -34), { w: 2, col: "#c8ccd4", op: 0.7 });
}
export function panelClose(t = 0, o = {}) {
  // S17 (round 2 restage, o.act 0..1; the preset runs it with u): chest-up on the opened wall: the hole runs off the
  // frame bottom, so his legs never come into it. The boy stands dark in the hole; the officer's revolver rises from below
  // (0..0.16), the boy's hands come up (0.1..0.3); the officer's free arm (already in frame at the left edge) reaches in
  // (0.28..0.46), takes the boy's sleeve, and pulls him toward the camera and a little left into the light (0.5..0.95).
  // His head stays below the top quarter (caption room). Old keys: reach (0..1) still drives the pull; panel is ignored.
  enter(); const A = clamp(o.act ?? 1), push = clamp(o.push ?? 0);
  const gun = ease(ramp(A, 0, 0.16)), hands = ease(ramp(A, 0.1, 0.3)), reach = ease(ramp(A, 0.28, 0.46)), pull = o.reach != null && o.act == null ? ease(clamp(o.reach)) : ease(ramp(A, 0.5, 0.95));
  const wallCam = mkCam([0, 0, -1], [0, 0, 0], 1000), wallFr = FrW({ O: [-0.6, -1, 0], U: [1, 0, 0], n: [0, 0, -1], w: 1.2 });
  let s = `<rect width="1080" height="1920" fill="#d8c8a4"/>` + sprigs(wallCam, wallFr, 0, 1.2, 0, 2, 0, { col: "#8a6a9a", sp: 0.09 });
  const G0 = 150, G1 = 930, GY0 = 430, GY1 = 2000;
  // the hole: torn plaster edges (lath ends), dark inside with two studs
  s += poly(pp(G0, GY0, G1, GY0, G1, GY1, G0, GY1), WL.gap, { seed: 58802, w: 4 }) + `<rect x="${G0 + 10}" y="${GY0 + 10}" width="${G1 - G0 - 20}" height="${GY1 - GY0 - 20}" fill="${WL.gapHi}" opacity="0.5"/>`;
  for (const x of [G0 + 60, G1 - 110]) s += poly(pp(x, GY0 + 10, x + 46, GY0 + 10, x + 46, GY1, x, GY1), "#3a2a30", { seed: 58803 + x, w: 2 });
  for (let i = 0; i < 9; i++) { const x = G0 + 40 + i * 88; s += poly(pp(x, GY0 - 6, x + 60, GY0 - 4, x + 58, GY0 + 16 + (i % 3) * 8, x + 2, GY0 + 14), "#b8905c", { seed: 58830 + i, w: 2 }); }
  // the boy: chest-up, scaled about the top of his head (so the head never rises into the caption area)
  const [bw, bh, legH] = DIMS.boy, top = -(legH + bh), ak = bh * 0.84, sho = bw * 0.58, HT = top - 150;
  const sc = lerp(2.9, 3.35, pull), hx_ = lerp(540, 470, pull), hy_ = lerp(660, 650, pull), bx_ = hx_, by_ = hy_ - HT * sc, bright = lerp(0.5, 0.95, pull);
  const up = (sd) => ({ elbow: [sd * (sho + ak * lerp(0.1, 0.34, hands)), top + ak * lerp(0.62, 0.42, hands)], to: [sd * (sho + ak * lerp(0.02, 0.26, hands)), top + ak * lerp(1.0, 0.02, hands)], pose: hands > 0.5 ? "palm" : "open" });
  const lit = (svg) => `<g style="filter:brightness(${n(bright)}) saturate(${n(lerp(0.7, 1, pull))})">${svg}</g>`;
  const B = g(boy({ pose: "stand", arms: [up(-1), up(1)], e: { look: [0, 0.05], mouth: pull > 0.3 ? "o" : "line", lid: 0.1, brow: pull > 0.3 ? -0.6 : 0 } }), { x: bx_, y: by_, sx: sc });
  const cid = uid("gp");
  s += pull > 0 ? lit(B) : `<defs><clipPath id="${cid}"><rect x="${G0 + 6}" y="${GY0 + 6}" width="${G1 - G0 - 12}" height="${GY1 - GY0}"/></clipPath></defs><g clip-path="url(#${cid})">${lit(B)}</g>`;
  // his sleeve (screen-left forearm) in frame px: the officer's hand takes it
  const ua = up(-1), SL = { x: bx_ + lerp(ua.elbow[0], ua.to[0], 0.45) * sc, y: by_ + lerp(ua.elbow[1], ua.to[1], 0.45) * sc };
  const H0 = { x: 70, y: 1180 }, LH = { x: lerp(H0.x, SL.x, reach), y: lerp(H0.y, SL.y, reach) };
  s += arm({ edge: "left", at: 0.66 }, LH, { sleeve: CA.blue, skin: SK, pose: reach > 0.85 ? "grip" : "open", scale: 0.74, frame: true, inkW: 4.5 });
  // the officer's revolver hand: raised from below the frame into aim (right frame edge)
  const hx = 840, hy = lerp(2000, 1540, gun);
  s += g(revolver2(), { x: hx - 30, y: hy - 40, sx: -1.35, sy: 1.35, r: lerp(60, 28, gun) });
  s += arm({ edge: "right", at: lerp(0.99, 0.9, gun) }, { x: hx + 40, y: hy + 10 }, { sleeve: CA.blue, skin: SK, pose: "grip", scale: 0.66, frame: true, inkW: 4.5 });
  s += `<path d="M1080,1920L1080,1500L${G1},860L${G0 + 80},1120Z" fill="#f2f4ff" opacity="${n(0.14 * gun)}" style="mix-blend-mode:screen"/>` + halo(lerp(G1 - 120, bx_, pull), 1100, 380, "#eef2ff", 0.45 * gun, 58820);
  s = g(s, { x: 540, y: 1000, sx: 1 + 0.08 * push, px: 540, py: 1000 });
  return leave(`<rect width="1080" height="1920" fill="#d8c8a4"/>` + s + `<rect width="1080" height="1920" fill="#6a78b8" opacity="0.28" style="mix-blend-mode:multiply"/>`);
}
// S03 insert (round 2): close on the sink: his left hand holds the black toast over the basin, his right hand (from the
// right edge) scrapes it with a knife, black crumbs fall into the steel sink. Both arms from the bottom / right frame edge.
export function toastClose(t = 0, o = {}) {
  enter(); const sc = Math.sin(t * 9), sc2 = Math.sin(t * 9 + 0.6);
  let s = `<rect width="1080" height="1920" fill="#e3ece4"/>`; let gl = ""; for (let x = 0; x <= 1080; x += 135) gl += `M${x},0V990`; for (let y = 0; y <= 990; y += 135) gl += `M0,${y}H1080`; s += `<path d="${gl}" stroke="#c2cec6" stroke-width="5"/>`;
  s += poly(pp(-20, 980, 1100, 980, 1100, 1940, -20, 1940), "#d8c49a", { seed: 59700, w: 3 }) + poly(pp(-20, 965, 1100, 965, 1100, 995, -20, 995), "#b89a6a", { seed: 59701, w: 2.6 });
  // the faucet + the sink
  s += tube(pp(560, 1000, 560, 760, 600, 720, 680, 720, 700, 800), [44, 40, 36, 34, 32], "#b8c0c8", { seed: 59702, w: 3 }) + shape(ell(560, 1000, 70, 22, 12), "#a8b0b8", { seed: 59703, w: 2.6 });
  s += shape(pp(90, 1080, 990, 1080, 1010, 1100, 1010, 1640, 990, 1660, 90, 1660, 70, 1640, 70, 1100), "#c8ced6", { seed: 59704, w: 4 }) + shape(pp(140, 1130, 940, 1130, 950, 1150, 950, 1600, 940, 1612, 140, 1612, 130, 1600, 130, 1150), "#8e969e", { seed: 59705, w: 3 }) + op_(shape(pp(140, 1130, 940, 1130, 950, 1150, 950, 1260, 130, 1340, 130, 1150), "#6e767e", { line: false }), 0.5);
  s += shape(ell(560, 1470, 44, 20, 12), "#4a5058", { seed: 59706, w: 2.4 }) + glint(900, 1170, 26);
  // crumbs that already fell (more as time goes), then the ones falling now
  let cd = ""; const N = Math.min(60, 8 + Math.floor(t * 9)); for (let i = 0; i < N; i++) cd += `<circle cx="${n(330 + h2(59710, i) * 360)}" cy="${n(1200 + h2(59711, i) * 300)}" r="${n(3 + 4 * h2(59712, i))}"/>`; s += `<g fill="#1e1612">${cd}</g>`;
  // the left hand + toast (held up over the basin, a little tipped)
  const T = { x: 470, y: 1120 };
  s += g(burntToast(), { x: T.x, y: T.y, sx: 2.7, r: -8 });
  const K = { x: 800 + 80 * sc, y: 900 + 20 * sc2 }, tip = { x: K.x - 380, y: K.y - 40 };
  for (let i = 0; i < 9; i++) { const ph = (t * 1.8 + i / 9) % 1, x0 = lerp(tip.x, K.x - 90, h2(59720, i)), y0 = lerp(tip.y, K.y - 30, h2(59721, i)); s += `<circle cx="${n(x0 + 20 * Math.sin(i * 1.7) * ph)}" cy="${n(y0 + 520 * ph * ph)}" r="${n(6 - 3 * ph)}" fill="#1e1612" opacity="${n(1 - 0.6 * ph)}"/>`; }
  s += arm({ edge: "bottom", at: 0.2 }, { x: T.x - 20, y: T.y + 20 }, { sleeve: CA.flF, skin: SK, pose: "grip", scale: 0.5, frame: true, inkW: 4.5 });
  // the knife: blade flat on the toast face, handle in the right fist
  s += poly(pp(tip.x, tip.y, K.x - 70, K.y - 36, K.x - 64, K.y - 8, tip.x + 8, tip.y + 12), "#d8dce2", { seed: 59730, w: 2.6 }) + ink(pp(tip.x + 20, tip.y + 2, K.x - 80, K.y - 28), { w: 2, col: "#ffffff", op: 0.8 }) + tube(pp(K.x - 70, K.y - 22, K.x + 40, K.y + 6), [26, 28], "#5a3a2a", { seed: 59731, w: 2.6 });
  s += arm({ edge: "right", at: 0.6 }, { x: K.x + 10, y: K.y }, { sleeve: CA.flF, skin: SK, pose: "grip", scale: 0.5, frame: true, inkW: 4.5 });
  return leave(s);
}
// S11 foreground: the boy's arm + hatchet from the right frame edge, dark and blurred (he stands at the camera)
export function fgHatchet(o = {}) { const { blur = 0, x = 880, y = 1300 } = o; let d = "";
  // o.back: over the boy's shoulder (S11): the back of his head (right) and his shoulders across the frame bottom hide
  // the family's legs, so only their upper bodies + raised hands play
  if (o.back) { const bx_ = o.back.x ?? 1090, by = o.back.y ?? 1200, cl = CA.flB, dk = CA.plB;
    d += shape(pp(-60, 1980, -60, by + 75, 200, by + 45, 520, by + 18, bx_ - 190, by - 10, bx_ + 260, by + 40, 1160, by + 60, 1160, 1980), cl, { seed: 59500, w: 5 });
    let pl = ""; for (let i = 0; i < 12; i++) { const xx = -40 + i * 110; pl += `M${xx},${n(by + 330 - i * 26)}L${xx + 30},1990`; } d += `<path d="${pl}" stroke="${dk}" stroke-width="22" opacity="0.55" fill="none"/>`;
    for (let i = 0; i < 6; i++) d += `<path d="M-60,${n(by + 420 + i * 95)}L1160,${n(by + 230 + i * 95)}" stroke="${dk}" stroke-width="16" opacity="0.45"/>`;
    d += shape(pp(bx_ - 110, by + 120, bx_ + 110, by + 120, bx_ + 120, by + 40, bx_ - 120, by + 40), "#c09a86", { seed: 59501, w: 4 });
    d += shape(ell(bx_, by - 110, 190, 215, 18), CA.hairB, { seed: 59502, w: 5, jit: 4 }) + shape(pp(bx_ - 180, by - 60, bx_ - 200, by + 60, bx_ - 120, by + 70, bx_ - 60, by + 10, bx_ + 20, by + 80, bx_ + 120, by + 40, bx_ + 200, by + 70, bx_ + 185, by - 60), CA.hairB, { seed: 59503, w: 4, jit: 5 });
    for (let i = 0; i < 7; i++) d += fine(pp(bx_ - 150 + i * 48, by - 260 + (i % 2) * 20, bx_ - 140 + i * 46, by - 40), { w: 3, col: "#4a3a40", op: 0.6 }); }
  if (o.hatchet === false) return `<g style="filter:${blur ? `blur(${blur}px) ` : ""}brightness(0.6)">${d}</g>`;
  d += g(hatchet({ gl: 1 }), { x, y, sx: 2.6, r: 18 }) + arm({ edge: "right", at: 0.8 }, { x: x + 70, y: y + 60 }, { sleeve: CA.flB, skin: "#e8c0a8", pose: "grip", scale: 1.1, frame: true, inkW: 4.5 }); return `<g style="filter:${blur ? `blur(${blur}px) ` : ""}brightness(0.6)">${d}</g>`; }
// the cast line-up for the design sheet (every person whole, feet on one floor line; o.pose)
export function lineup(t = 0, o = {}) {
  setTime(t); enter(); const pose = o.pose || "stand"; let s = `<rect width="1080" height="1920" fill="#e8dcc0"/><rect y="1500" width="1080" height="420" fill="#b47c4a"/>` + ink(pp(0, 1500, 1080, 1500), { w: 4 });
  const L = o.who || [["father", 150], ["older", 340], ["younger", 510], ["boy", 700], ["officer", 920]], sc = o.sc ?? 1.0;
  AK = 1 / sc;
  for (const [w, x, extra] of L) { const p = { pose: o.poses ? o.poses[w] : pose, e: { mouth: "line", look: [0, 0.05] }, ...(extra || {}) }; if (w === "boy" && p.pose === "hold") Object.assign(p, holdHatchet("boy")); if (w === "officer" && p.pose === "stand") Object.assign(p, holdTorch("officer", 1)); s += g(CAST[w](p), { x, y: 1500, sx: sc }); }
  AK = 1;
  return leave(s);
}

// ================================================================ CAMERA PRESETS (one per shot of SHOTS.md)
// 3D sets: { set, from: { C, T, f3 }, to: { C, T, f3 }, o } (shotCam(id, u) lerps from -> to with u 0..1). Close-ups:
// { set: "boyClose" | "markClose" | "panelClose" | "lineup", o }. In o a [a, b] number pair is lerped by u, and a
// function (u, t) -> value is called (that is how the defaults key the action on u / t). Override any key in shot().
const C_ = (C, T, f3) => ({ C, T, f3 });
const knob = (ang) => { const [c0, c1] = BED.closet, a = clamp(ang) * PI * 0.5, w = c1 - c0 - 0.07; return [c1 - Math.cos(a) * w, 0.95, BED.z1 - Math.sin(a) * w - 0.05]; };
const doorEdge = (ang) => { const [d0, d1] = BED.door, a = clamp(ang) * PI * 0.55, w = d1 - d0 - 0.1; return [d0 + Math.cos(a) * w, 1.15, Math.sin(a) * w + 0.05]; };
const OLDER_AWAKE = { look: [0.35, 0.05], lid: 0.15, brow: -0.7, mouth: "tight" };
// frame 0 and its rhyme (S22): 1.2 m from the closet, close to square on to the gap, 0.9 m up, over the older girl's pillow
const S01CAM = { from: C_([-1.72, 0.92, 2.85], [-0.62, 0.98, 3.55], 950), to: C_([-1.62, 0.93, 2.93], [-0.6, 0.99, 3.57], 990), door: 0.2 };
// S11: he forces them back: three staggered steps backward (each person on their own beat), the girls spread wide of the
// father so both faces and both pairs of raised hands read; the younger girl stands on the floor in front of the bed foot
// (round 2 restage) over the boy's shoulder: his back hides their legs, so no stepping legs: they back away as a group,
// each with a small bob on their own beat; the father's right hand is low and out to the side, clear of the older girl's
function s11People(u) {
  const back = (k0) => { const k = ease(ramp(u, k0, k0 + 0.6)); return { dz: 0.42 * k, bob: Math.abs(Math.sin(k * PI * 3)) * 14 * (k > 0 && k < 1 ? 1 : 0) }; };
  const F = back(0.04), O = back(0.12), Y = back(0.2);
  return [{ who: "father", pos: [-0.95, 0, 1.2 + F.dz], pose: "stand", bob: F.bob, still: true, arms: [{ elbow: [-150, -540], to: [-130, -660], pose: "palm" }, { elbow: [150, -470], to: [205, -505], pose: "palm" }], lean: -3 - 3 * ramp(u, 0.04, 0.3), e: { shock: 0.6, mouth: "open", brow: -1, look: [0, 0.05] } },
    { who: "older", pos: [-0.22, 0, 1.6 + O.dz], pose: "stand", bob: O.bob, arms: ["surrender", "surrender"], lean: 4, night: true, e: { shock: 0.9, mouth: "o", brow: -1, look: [-0.3, 0] } },
    { who: "younger", pos: [-1.68, 0, 1.42 + Y.dz * 0.6], pose: "stand", bob: Y.bob, arms: ["surrender", "surrender"], lean: -5, e: { shock: 0.9, mouth: "open", brow: -1, look: [0.3, 0] } }];
}
// S12a: the slam. His right palm stays on ONE spot of the door leaf (half way out, at chest height) while he walks it shut
// (he steps with the door); then a side step to the middle of the door, knees giving, and he leans his back on it, both
// palms flat on the door at his hips. Every arm and the step are interpolated: no pose snaps.
const s12aDoor = (u) => 0.48 * (1 - ease(ramp(u, 0.04, 0.24)));
const doorPalm = (d, f = 0.5, y = 1.12) => { const [d0, d1] = BED.door, a = clamp(d) * PI * 0.55, w = (d1 - d0) * f; return [d0 + Math.cos(a) * w, y, Math.sin(a) * w + 0.02]; };
// (round 2 restage) he is already at the door, back to us, both palms flat on the leaf (left near the hinge, right
// by the knob) and he shoves it shut, stepping in with it; then he holds it, pushing harder (a dip) each time the
// knob turns
function s12aPeople(u) {
  const d = s12aDoor(u), kd = 1 - d / 0.48, push = Math.max(0, Math.sin(PI * ramp(u, 0.52, 0.66))) + Math.max(0, Math.sin(PI * ramp(u, 0.76, 0.91)));
  const pos = [-0.95, 0, lerp(0.66, 0.42, kd)];
  const father = { who: "father", pos, pose: "stand", back: true, still: true, armsW: [doorPalm(d, 0.86, 1.22), doorPalm(d, 0.14, 1.3)], armsBend: 0.12, knee: 0.25 + 0.25 * push, bob: -10 * push, lean: 0 };
  return [father, { who: "older", pos: [1.25, 0, 1.0], night: true, e: { shock: 0.8, mouth: "o", brow: -1 } }, { who: "younger", pos: [1.55, 0, 1.4], e: { shock: 0.8, mouth: "o", brow: -1 } }];
}
// S03: the father at the counter by the sink scrapes the black toast with a knife (crumbs fall into the sink) from the
// start; the girls watch, then laugh (u > 0.32: smiles, the younger one's open laugh, a little bounce)
function s03People(u, t) {
  const sc = Math.sin(t * 11), lf = u > 0.32 ? ease(ramp(u, 0.32, 0.42)) : 0, bob = lf * Math.abs(Math.sin(t * 9)) * 3;
  const T0 = [-44, -452], K0 = [44 + 26 * sc, -470 + 10 * sc];
  let crumbs = ""; for (let i = 0; i < 7; i++) { const ph = (t * 1.6 + i / 7) % 1; crumbs += `<circle cx="${n(T0[0] - 10 + 22 * Math.sin(i * 2.3) + 10 * ph)}" cy="${n(T0[1] + 40 + ph * 150)}" r="${n(4 - 2 * ph)}" fill="#1e1612" opacity="${n(1 - ph)}"/>`; }
  const front = g(burntToast(), { x: T0[0] - 6, y: T0[1] + 46, sx: 0.62, r: 12 }) + crumbs + g(poly(pp(-6, 0, 6, 0, 5, 60, -5, 60), "#5a3a2a", { seed: 59910, w: 1.6 }) + poly(pp(-5, 0, 5, 0, 8, -70, 0, -84, -8, -70), "#d8dce2", { seed: 59911, w: 1.6 }), { x: K0[0] + 4, y: K0[1] + 18, r: -62 });
  return [{ who: "father", pos: [0.0, 0, 3.22], arms: [{ elbow: [-118, -500], to: T0, pose: "grip" }, { elbow: [116, -505], to: K0, pose: "grip" }], front, headTilt: 4, e: { mouth: u < 0.3 ? "tight" : "smile", look: [u < 0.3 ? -0.3 : 0.5, 0.35 - 0.3 * lf], brow: u < 0.3 ? -0.4 : 0.2 } },
    { who: "older", pos: [-0.33, 0, 2.6], bias: -0.45, pose: "sit", headTilt: bob, arms: [{ elbow: [-66, -392], to: [-26, -366], pose: "grip" }, { elbow: [66, -392], to: [26, -366], pose: "grip" }], e: { mouth: lf > 0.5 ? "smile" : "line", lid: 0.55 - 0.2 * lf, look: [-0.4, 0] }, night: false },
    { who: "younger", pos: [0.36, 0, 2.6], bias: -0.45, pose: "sit", headTilt: -bob * 1.5, arms: [{ elbow: [-58, -362], to: [-22, -360], pose: "grip" }, { elbow: [58, -362], to: [22, -360], pose: "grip" }], e: { mouth: lf > 0.5 ? "open" : "line", lid: 0.6 - 0.3 * lf, look: [-0.5, 0] }, night: false }];
}
export const CAMS = {
  S01: { set: "bedroom", from: S01CAM.from, to: S01CAM.to, o: { mode: "night", closet: (u, t) => S01CAM.door + 0.06 * ease(ramp(t, 0.4, 0.9)), lift: [[-0.58, 1.52, 3.74], [-0.58, 1.3, 3.74]], fgGirl: (u) => ({ x: 250, y: 2400, sc: 4.6 * (1 + 0.04 * u), e: { look: [0.05, -0.05], lid: 0.2, brow: -0.7, mouth: "tight" }, tilt: 8 }), boy: (u, t) => { const k = ease(ramp(t, 0.4, 0.9)); return { pos: [-0.6, 0, 3.74], lit: 1.15, gl: 0.25, ang: -8, gy: 0.95, gx: -40, e: { look: [-0.7 * k, 0.1 * k], lid: 0.2 - 0.1 * k, brow: 0.2, mouth: "line" } }; } } },
  S02: { set: "bedroom", from: C_([-1.0, 0.92, 2.3], [-1.75, 0.82, 3.2], 820), to: C_([-1.4, 1.08, 2.7], [-2.0, 1.24, 3.2], 1100), o: { mode: "night", knot: (u) => (u > 0.42 && u < 0.78 ? 1 : 0), sleepers: { older: { ...OLDER_AWAKE, look: [-0.6, 0] } } } },
  S03: { set: "kitchen", from: C_([0.55, 1.25, 0.9], [-0.75, 0.62, 2.7], 860), to: C_([0.45, 1.22, 1.15], [-0.65, 0.64, 2.7], 900), o: { mode: "day", smoke: 0.8, frontChair: false, insert: (u) => (u < 0.3 ? "toastClose" : null), people: (u, t) => s03People(u, t) } },
  S04: { set: "kitchen", from: C_([-1.05, 0.95, 1.85], [-2.0, 0.3, 1.5], 800), to: C_([-1.62, 0.26, 1.5], [-2.0, 0.22, 1.5], 900), o: { mode: "day", pale: (u) => ramp(u, 0.5, 0.82), smoke: 0 } },
  S05a: { set: "living", from: C_([1.7, 1.1, 0.5], [0.3, 0.8, 3.8], 780), to: C_([0.95, 0.95, 2.0], [0.3, 0.75, 3.8], 820), o: { mode: "day", channel: (u) => (u < 0.5 ? 0 : 1) } },
  S05b: { set: "kitchen", from: C_([0.35, 1.25, 1.6], [1.55, 1.0, 3.4], 780), to: C_([1.25, 1.22, 2.45], [1.52, 0.98, 3.6], 820), o: { mode: "day", fridge: 0.9, gap: 1, smoke: 0, plate: false } },
  S05c: { set: "bathroom", from: C_([0.0, 1.05, 1.12], [0, 0.42, 2.2], 820), to: C_([0.05, 0.95, 1.4], [0, 0.4, 2.2], 860), o: { mode: "day", seat: 1 } },
  S05d: { set: "cellar", from: C_([-0.7, 1.4, 1.5], [0.05, 1.5, 4.0], 760), to: C_([0.15, 1.5, 2.7], [0.05, 1.55, 4.0], 800), o: { mode: "eve", hatchetBack: false } },
  S06: { set: "bedroom", from: C_([0.15, 2.0, 0.45], [-0.25, 0.5, 3.3], 640), to: C_([0.0, 1.85, 0.95], [-0.4, 0.55, 3.3], 680), o: { mode: "night", crack: true, dust: (u) => (u > 0.55 ? 1 : 0), sleepers: { older: OLDER_AWAKE, younger: { blink: 1 } } } },
  S07: { set: "bedroom", from: C_([-1.3, 1.0, 1.7], [-1.5, 0.78, 3.3], 800), to: C_([-1.48, 0.9, 2.35], [-1.52, 0.75, 3.3], 840), o: { mode: "night", nightLight: 0.3, sleepers: { together: true, older: { look: [0.6, 0.1], mouth: "o", brow: -0.4 }, younger: { look: [-0.6, 0], mouth: "line", brow: -0.5 }, torch: true, photo: true } } },
  S08: { set: "hall", from: C_([0.28, 1.2, -0.05], [-0.1, 1.95, 3.2], 880), to: C_([0.22, 1.18, 0.2], [-0.1, 2.0, 3.2], 900), o: { mode: "night", light: (u) => (u < 0.2 ? 1 : 0.12), hatch: 0.6, girlsDoor: 0.1, people: (u, t) => [{ who: "father", pos: [-0.25, 0, 1.75], lo: 0.82, reachW: [-0.69, 1.25, 1.9], reachSide: 0, reachBend: lerp(0.28, 0.06, ease(ramp(u, 0.24, 0.42))), reachPose: "open", reachTo: [-75, -363], reachK: ease(ramp(u, 0.24, 0.42)), e: { mouth: "smile", look: [0.5 * Math.sin(t * 5), 0.05], lid: 0.4 } }] } },
  S09: { set: "bedroom", from: C_([-1.25, 1.25, 2.6], [-0.74, 0.98, 3.5], 920), to: C_([-1.18, 1.22, 2.7], [-0.75, 0.97, 3.5], 960), o: { mode: "eve", snow: true, closet: (u) => lerp(0.028, 0.075, ease(ramp(u, 0.3, 1))), boy: { pos: [-0.62, 0, 3.86] }, people: (u) => [{ who: "father", pos: [-0.55, 0, 3.05], back: true, dark: 0.55, lit: 0.9, reachW: knob(lerp(0.028, 0.075, ease(ramp(u, 0.3, 1)))), reachSide: 0, reachPose: "grip", reachBend: 0.15 }] } },
  S10: { set: "boyClose", o: { swing: (u) => ramp(u, 0.0, 0.24), zoom: (u) => lerp(0.62, 1, ease(ramp(u, 0.12, 0.8))) * (1 + 0.08 * ease(ramp(u, 0.82, 1))), rise: (u) => ramp(u, 0.82, 1), look: 0 } },
  S10b: { set: "markClose", o: { push: [0, 1] } },
  S11: { set: "bedroom", from: C_([-0.72, 1.5, -0.3], [-0.95, 1.1, 2.6], 780), to: C_([-0.76, 1.48, -0.02], [-0.97, 1.1, 2.6], 800), o: { mode: "eve", door: 1, hallLight: 1, fg: { blur: 0, back: {} }, people: (u) => s11People(u) } },
  S12a: { set: "bedroom", from: C_([-0.45, 1.3, 1.85], [-0.95, 1.05, 0], 760), to: C_([-0.55, 1.28, 1.6], [-0.95, 1.05, 0], 780), o: { mode: "eve", hallLight: 1, door: (u) => s12aDoor(u), hallBoy: {}, knobTurn: (u) => Math.max(0, Math.sin(PI * ramp(u, 0.52, 0.66))) + Math.max(0, Math.sin(PI * ramp(u, 0.76, 0.91))), people: (u) => s12aPeople(u) } },
  S12b: { set: "house", camAt: (u) => escapeCam(u), o: { mode: "night", season: "snow", sash: 1, chimney: false, people: (u) => [escapeAt(u)], runPrints: (u) => escapePrints(u) } },
  S13: { set: "entry", from: C_([-0.72, 1.45, 1.75], [-0.3, 1.1, 4.6], 760), to: C_([-0.72, 1.42, 2.0], [-0.3, 1.05, 4.6], 780), o: { mode: "torch", police: 1, front: 1, light: 0, torches: (u, t) => [{ pos: [-0.12, 1.1, 3.4], at: [0.03, 1.3 + 0.15 * Math.sin(t * 1.3), 3.05 + 0.4 * Math.sin(t * 0.9)], r: 0.16, op: 0.5 }], people: [{ who: "officer", pos: [-0.45, 0, 3.4], back: true, lit: 1.08, arms: ["down", { to: [84, -522], pose: "grip" }], front: g(torch({ on: 0 }), { x: 92, y: -500, r: -8, sx: 0.6, sy: 0.75 }) }] } },
  S14: { set: "bedroom", from: C_([-0.2, 1.3, 1.6], [-0.62, 1.1, 3.9], 780), to: C_([-0.5, 1.2, 2.75], [-0.72, 1.12, 3.8], 820), o: { mode: "torch", torchAt: [-0.5, 1.0, 3.7], closet: 1, emptyCloset: true, closetLit: 1.4, smear: true, snow: true, torches: [{ pos: [0.6, 1.5, 1.4], at: [-0.48, 1.0, 3.95], r: 0.32 }] } },
  S15: { set: "house", from: C_([0.3, 1.5, -4.4], [0.1, 2.55, 0], 790), to: C_([0.15, 1.5, -4.0], [0.1, 2.55, 0], 810), o: { mode: "snowday", season: "snow", prints: true, curtain: (u) => ease(ramp(u, 0.56, 0.64)), people: [{ who: "father", pos: [-0.35, 0.6, -0.75], box: true, bias: -0.9, e: { look: [0.5, 0], mouth: "line", brow: -0.4 } }, { who: "officer", pos: [0.75, 0.6, -0.95], box: true, bias: -0.9, e: { look: [-0.5, 0], mouth: "line" } }] } },
  S16: { set: "living", from: C_([0.7, 1.45, 2.7], [2.4, 1.45, 2.1], 800), to: C_([1.55, 1.55, 2.02], [2.4, 1.56, 2.0], 840), o: { mode: "eve", smear: 1, msgLight: (u) => ease(ramp(u, 0.02, 0.5)), drip: [0.75, 1] } },
  S17: { set: "panelClose", o: { act: (u) => u, push: [0, 0.6] } },
  S18: { set: "walls", from: C_([-3.1, 0.55, -0.55], [-3.0, 0.32, 0.4], 900), to: C_([1.5, 0.55, -0.5], [1.2, 0.32, 0.4], 900), o: {} },
  S19: { set: "court", from: C_([0.4, 6.0, -9.5], [0, 2.4, 0], 760), to: C_([0.2, 1.2, -6.2], [0, 2.5, 0], 760), o: { door: (u) => 0.5 * (1 - ease(u)) } },
  S20: { set: "ranch", from: C_([0.0, 1.45, -14], [-1.4, 1.4, 0], 900), to: C_([-0.8, 1.4, -9.5], [-2.0, 1.3, 0], 940), o: { win: (u) => (u < 0.6 ? 1 : 0) } },
  // S21 (round 2): opens wide on BOTH bare beds (held), then pushes in to the knot hole
  S21: { set: "bedroom", from: C_([0.15, 1.95, 0.5], [-0.3, 0.55, 3.3], 640), to: C_([-1.45, 1.1, 2.82], [-2.0, 1.25, 3.2], 950), camAt: (u) => { const A = C_([0.15, 1.95, 0.5], [-0.3, 0.55, 3.3], 640), B = C_([-1.45, 1.1, 2.82], [-2.0, 1.25, 3.2], 950), k = ease(ramp(u, 0.38, 1)); return { C: lerp3(A.C, B.C, k), T: lerp3(A.T, B.T, k), f3: lerp(A.f3, B.f3, k) }; }, o: { mode: "day", stripped: true, knot: 0, snow: false } },
  S22: { set: "bedroom", from: S01CAM.from, to: S01CAM.to, o: { mode: "night", stripped: true, closet: S01CAM.door, emptyCloset: true, lift: [] } },
};
CAMS.S05 = CAMS.S05a; CAMS.S12 = CAMS.S12a;
const SETS = { bedroom: bedroom3, kitchen: kitchen3, living: living3, bathroom: bathroom3, cellar: cellar3, hall: hall3, entry: (K, t, o) => hall3(K, t, { ...o, floor: "down" }), house: house3, court: court3, ranch: ranch3, walls: walls3 };
const CLOSE = { boyClose, markClose, panelClose, lineup, toastClose };
const preset = (id, which) => CAMS[which ? id + which : id] || (which && CAMS[id] && CAMS[id][which]) || null;
// a preset's camera at u (0..1, straight lerp: the builder eases u)
export function shotCam(id, u = 0, which = null) { const P = preset(id, which); if (P && P.camAt) { const c = P.camAt(u); return mkCam(c.C, c.T, c.f3 || 800); } if (!P || !P.from) return null; const A = P.from, B = P.to || P.from; return mkCam(lerp3(A.C, B.C, u), lerp3(A.T, B.T, u), lerp(A.f3, B.f3, u)); }
// render any preset at u with option overrides: the builder's one-liner. t = the time used for life (breath, smoke, torches).
// shot("S05", u, t, {}, "c") === shot("S05c", u, t). over.cam = { C, T, f3 } replaces the camera.
export function shot(id, u = 0, t = 0, over = {}, which = null) {
  setTime(t); const P = preset(id, which); if (!P) throw new Error(`crime-walls: no preset ${id}${which || ""}`);
  const o = { ...(P.o || {}), ...over }, oo = {};
  for (const [k, v] of Object.entries(o)) oo[k] = typeof v === "function" ? v(u, t) : Array.isArray(v) && v.length === 2 && typeof v[0] === "number" && typeof v[1] === "number" && k !== "look" ? lerp(v[0], v[1], u) : v;
  // o.dustAt (absolute t): the plaster dust ramps in over 0.35 s from then (S06; overrides dust)
  if (typeof oo.dustAt === "number") oo.dust = clamp((t - oo.dustAt) / 0.35, 0, 1);
  if (CLOSE[P.set]) return CLOSE[P.set](t, oo);
  // o.insert: a close set name (e.g. "toastClose") cuts the shot to that close-up while it is set (S03 opens on it)
  if (oo.insert && CLOSE[oo.insert]) return CLOSE[oo.insert](t, oo);
  const K = over.cam ? mkCam(over.cam.C, over.cam.T, over.cam.f3 || 800) : shotCam(id, u, which);
  let s = SETS[P.set](K, t, oo);
  if (oo.fg) s += fgHatchet(typeof oo.fg === "object" ? oo.fg : {});
  return s;
}
export const SHOT_IDS = ["S01", "S02", "S03", "S04", "S05a", "S05b", "S05c", "S05d", "S06", "S07", "S08", "S09", "S10", "S10b", "S11", "S12a", "S12b", "S13", "S14", "S15", "S16", "S17", "S18", "S19", "S20", "S21", "S22"];
