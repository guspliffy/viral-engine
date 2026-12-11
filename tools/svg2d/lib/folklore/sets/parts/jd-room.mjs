// Set part: jdRoom, THE FRAME COMPOSER of the Jersey Devil's room (S0, 11 Dec 2026). Every slice calls it; nobody re-implements the room, the hearth, the door or the storm.
// ============================== USAGE ==============================
//   import { jdRoom, jdState, FRAMINGS } from "./folklore/sets/parts/jd-room.mjs";
//   resetIds() (stock) first, then
//   const R = jdRoom(view, t, { sets, over, p, seed, ...state });
//     view   a base view of the bank ("JD-BED", "JD-MOTHER", ..., 11 names) OR a framing name of the shot specs ("F-MSIT", "F-DOOR", ...: FRAMINGS below carries its base, its camera over,
//            its placement: bed at the true plan, no chair); both go through the same camera model (RS.cam(view, p, over)).
//     t      BOARD seconds (1x). Every set state is read from `sets` = timing.json `sets` at t: hearth, flash, shutter, slat, stool, bar, barBounce, barJump, shoe, doorBow, doorJump,
//            gapLight, threat[seed]. Nothing is typed in a slice. No `sets`: the defaults of the bank (fire .45, nothing else).
//     over   camera override on top of the framing, e.g. { push: [1300, 1380] } or { pitch: -8 } (same keys as RS.cam: C, yaw, pitch, F, cx, cy, push, drift)
//     p      0..1 push / drift progress of that camera (default 0)
//     seed   the SHOT NUMBER n (1..29): threat[n] -> LK.mood, particle seeds, grain. (default 1)
//     state  any of these overrides the timing: hearthState, fire, flash, shutter, slat, stool, doorBar, doorBounce, doorJump (leaf swing), shoe, bow, gapLight, threat, storm, chair (0), place, T
//   Returns strings in PAINTING ORDER (concatenate; people go in between, as the shot spec's "Frame call order"):
//     back     wall + room shell + painted fire light on the S wall + rug                 | floor   painted floor light, slat bands on the boards, the fire's floor pool (his floor shadow goes after it)
//     mid      storm window + shutter leaf + dresser + HEARTH + stool + beam herbs + door hardware + fire pool + moon pool   (door hardware = bar, brackets, nail, shoe, gap strip)
//     bedBack  the box bed (back, pillow at the W end, headboard) + room inside           | people IN BED: headInBed heads go here
//     cover    the bed cover (quilt, drawn over the sleepers) + quilt / slat light + door leaf | people ON THE FLOOR / bed edge go after it
//     over     hearth.over: steam, ash puff, sparks, soot snow, ceiling dust (+ the insert)   | after people and his body
//     front    near-wall shell + flash wash + cold sky fill + the cold moon lift (o.lift, auto from the fire level: luminance >= 22 %)  | then S9 light on people (bodyLight, faceBoxes)  | tail = LK.grade + vignette + grain(seed): LAST
//   Also: cam (the STAGING camera: plan points of the specs land on the drawn furniture; project / depth / poly; in views with the bed drawn view-locally (JD-BED, JD-WINDOW) it already
//     carries the bed's shift, so the pillow (325, 362, 36) and the girl's E end (440, 352, 36) are right), camRoom (the true camera: hearth, window, door, rug points),
//     bedDx (the view's bed shift, 0 or -100), hearth (h = hearth(): svg, over, light, flame {x,y,s}, mouth, flue), door (anchors barGrip, barW, barE, nail, hole, shoeL, shoeR, shoeTop, gapMid...),
//     shutterEdge ({x,y,s}: screen px of the shutter leaf's free edge at h 122 for the girl's reach in 14: follows sets.shutter), light, state (the resolved set state: for the slice's own cues),
//     poolAt(plan [x, y], { r cm = 55, a = .28 }) -> a floorPool under a person (warm from the fire while it is lit, cold slat colour after), draw it after R.floor and before the people.
//     light = { level (the fire's light 0..1), fire: { from [x, y] px, col, a } -> bodyLight opts while level > 0.02 (to 59.33), cold: { from, col "#9fb0e6", a } from the slat bands (after 59.33),
//               flash 0..1, slat 0..1, threat }. A slice never types a level.
//   Cull any sprite with depth < 40 cm (R.cam.depth).
// jdState(sets, t, shot) -> the resolved state alone (no drawing): { hearthState, flash, shutter, slat, stool, doorBar, doorBounce, doorJump, shoe, bow, gapLight, threat, fire }.
// FRAMINGS = { name: { base, over, place?, ... } } the named framings of SHOT-SPEC-P1/P2/P3 (calc px in the specs); JD_BASE = the 11 base views.
// Conventions of the sets block (timing.json `_about`): a level [a, b, d] ramps a -> b over d s from its key (smoothstep); flash [t, peak] = 3 frames .5 / 1 / .5 x peak at 30 fps; bar / shutter / slat / bow / gapLight
//   keys are linear between keys (gapLight 0 before its first key); barBounce [t, deg, dur] and barJump [t, cm, dur] and doorJump [t, amount, dur] are one half-sine hump (0 -> peak -> 0 over dur);
//   shoe keys step, slip ramps between two numeric keys, swing [deg, decay s] = a damped pendulum from its key (amplitude deg x exp(-3 dt / decay), period 0.45 s); dust [t, pts] runs 1.2 s (dustAmt 1 -> 0).
// Deterministic: no random, no clock.
import { SETS, JD_VIEWS } from "../bank/rawhead.mjs";
import { LK } from "../../../legend-rawhead-look.mjs";
import { doorHardware } from "./door.mjs";
import { floorPool } from "../../light.mjs";
import * as STM from "./storm.mjs";

const room = SETS.find((e) => e.id === "rawhead-room");
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const E = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
export const JD_BASE = Object.keys(JD_VIEWS);
// the framings of the shot specs (base view + camera over). Specs P1/P2/P3 "Framings" tables. place = view-local placement of the bank (the specs' calc px assume the bed at its TRUE plan: place {} ), chair 0 everywhere
const TRUE = { place: {} };
export const FRAMINGS = {
  "F-WIDE2": { base: "JD-BED", over: { push: [JD_VIEWS["JD-BED"].push[1] * 0.88, JD_VIEWS["JD-BED"].push[1] * 0.9] } },
  "F-MPIL": { base: "JD-MOTHER", over: { C: [390, 270, 80], yaw: 118, pitch: -6, F: 1150 }, ...TRUE },
  "F-LOWBED": { base: "JD-BUNDLE", over: { C: [430, 250, 70], yaw: 90, pitch: -18, F: 1100 }, ...TRUE, noHearth: true },   // C (430, 250) is INSIDE the hearth breast (x 430-480, y 120-300): the breast is not drawn
  "F-HEADS": { base: "JD-BUNDLE", over: { C: [425, 215, 105], yaw: 90, pitch: 0, F: 700 }, ...TRUE, noHearth: true },   // C 5 cm from the breast face: not drawn (a black slab over the bed otherwise)
  "F-FLOOR": { base: "JD-FLOOR", over: { C: [330, 190, 120], yaw: 52, pitch: 14, F: 620 }, ...TRUE },
  "F-MSIT": { base: "JD-BED", over: { C: [360, 230, 115], yaw: 55, pitch: 4, F: 1300, push: null }, ...TRUE },
  "F-TWO": { base: "JD-BED", over: { C: [300, 170, 120], yaw: 70, pitch: 6, F: 900, push: null }, ...TRUE },
  "F-MCL2": { base: "JD-ROOM", over: { C: [330, 240, 118], yaw: 41, pitch: 4, F: 1200 } },
  "F-DOOR": { base: "JD-DOOR", over: { F: 840 } },
  "F-HEARTHTWO": { base: "JD-ROOM", over: { C: [230, 170, 130], yaw: 35, pitch: 10, F: 900 } },
  "F-BEDDOOR": { base: "JD-ROOM", over: { C: [440, 170, 165], yaw: 150, pitch: 16, F: 850, cx: 690 } },
  "F-GBED": { base: "JD-ROOM", over: { C: [380, 250, 105], yaw: 110, pitch: 28, F: 1300 } },
  "F-REV": { base: "JD-DOOR-REV", over: { C: [110, 370, 110], yaw: -30, pitch: 4, F: 950 } },
  "F-MDOOR": { base: "JD-DOOR-REV", over: { C: [300, 280, 115], yaw: 18, pitch: 2, F: 1250 } },
  "F-BUCKET": { base: "JD-HEARTH", over: { C: [310, 150, 100], yaw: 40, pitch: 4, F: 680 } },
  "F-GIRLDOOR": { base: "JD-DOOR", over: { C: [200, 250, 115], yaw: 130, pitch: 2, F: 1500 } },
  "F-MDARK": { base: "JD-HEARTH", over: { C: [320, 150, 95], yaw: 45, pitch: 0, F: 1300 } },
  "F-CLX": { base: "JD-ROOM", over: { C: [380, 40, 115], yaw: 90, pitch: 8, F: 800 } },
  "F-CLXC": { base: "JD-ROOM", over: { C: [385, 90, 120], yaw: 90, pitch: 0, F: 1300 } },
  "F-CRY": { base: "JD-ROOM", over: { C: [385, 90, 120], yaw: 90, pitch: 0, F: 1500 } },
  "F-27": { base: "JD-ROOM", over: { C: [350, 100, 110], yaw: 90, pitch: 2, F: 1350 } },
  "F-LAPW": { base: "JD-LAP", over: { C: [250, 330, 80], yaw: -50, pitch: 6, F: 620, push: null } },
  "F-LAP": { base: "JD-LAP", over: { C: [250, 330, 80], yaw: -50, pitch: 4, F: 1300, push: [1300, 1380] } },
};

// ---------------------------------------------------------------- the timing.json `sets` block at board time t
const keysAt = (k, t, before) => { if (!k?.length) return before; if (t <= k[0][0]) return before ?? k[0][1]; for (let i = 1; i < k.length; i++) if (t <= k[i][0]) return k[i - 1][1] + (k[i][1] - k[i - 1][1]) * (t - k[i - 1][0]) / (k[i][0] - k[i - 1][0] || 1); return k.at(-1)[1]; };
const stepAt = (k, t, dflt) => { let v = dflt; for (const e of k ?? []) if (e[0] <= t + 1e-9) v = e[1]; return v; };
const hump = (list, t) => { let v = 0; for (const [t0, amt, dur] of list ?? []) { const d = t - t0; if (d >= 0 && d <= dur) v += amt * Math.sin(Math.PI * d / dur); } return v; };

function hearthAt(S, t) {
  const keys = S.hearth ?? [[0, "fire", { level: 0.45 }]];
  let e = keys[0]; for (const k of keys) if (k[0] <= t + 1e-9) e = k;
  const [t0, state, o = {}] = e, ramp = (v) => (Array.isArray(v) ? v[0] + (v[1] - v[0]) * E((t - t0) / (v[2] || 1)) : v);
  const u = state === "wet" || state === "ashBurst" ? t - (o.u0 ?? t0) : t - t0;
  const h = { state, u: Math.max(0, u) }, lv = ramp(o.level), sp = ramp(o.sparks);
  if (lv !== undefined) h.level = lv; if (sp !== undefined) h.sparks = sp; if (o.soot !== undefined) h.soot = o.soot;
  for (const [d0, pts] of S.dust ?? []) if (t >= d0 && t < d0 + 1.2) { h.dust = pts; h.dustAmt = 1 - (t - d0) / 1.2; }
  return h;
}
function shoeAt(S, t) {
  const k = S.shoe; if (!k?.length) return undefined;
  let i = -1; for (let j = 0; j < k.length; j++) if (k[j][0] <= t + 1e-9) i = j;
  if (i < 0) return { off: true };
  const cur = k[i][1]; if (cur.off) return { off: true };
  let slip = cur.slip ?? 0; const nx = k[i + 1];
  if (nx && nx[1].slip !== undefined && cur.slip !== undefined && nx[1].slip !== cur.slip) slip = cur.slip + (nx[1].slip - cur.slip) * E((t - k[i][0]) / (nx[0] - k[i][0]));
  let swing = 0; for (let j = 0; j <= i; j++) if (k[j][1].swing) { const [deg, dec] = k[j][1].swing, d = t - k[j][0]; swing = deg * Math.exp(-3 * d / dec) * Math.cos(2 * Math.PI * d / 0.45); }
  return { slip, swing };
}
export function jdState(S = {}, t = 0, shot = 1) {
  const hs = hearthAt(S, t);
  let flash = 0; for (const [f0, pk] of S.flash ?? []) { const d = t - f0; if (d >= -1e-6 && d < 0.1) { const f = [0.5, 1, 0.5][Math.floor(d * 30 + 1e-6)]; if (f !== undefined) flash = Math.max(flash, f * pk); } }
  const fireLv = hs.state === "wet" ? 0 : hs.level ?? (hs.state === "embers" ? 0.25 : hs.state === "flare" ? 1 : hs.state === "ashBurst" ? 0.3 : 0.45);
  return { hearthState: hs, fire: fireLv, flash, shutter: keysAt(S.shutter, t, 0), slat: keysAt(S.slat, t, 0), stool: stepAt(S.stool, t, "hearth"),
    doorBar: keysAt(S.bar, t, 0), doorBounce: hump(S.barBounce, t), doorJump: hump(S.doorJump, t), barJump: hump(S.barJump, t), shoe: shoeAt(S, t), bow: keysAt(S.doorBow, t, 0), gapLight: keysAt(S.gapLight, t, 0),
    threat: S.threat?.[String(shot)] };
}

// ---------------------------------------------------------------- the composer
const shiftCam = (c, dx = 0, dy = 0) => { const m = (p) => [p[0] + dx, p[1] + dy, p[2]]; return { ...c, C: [c.C[0] - dx, c.C[1] - dy, c.C[2]], project: (p) => c.project(m(p)), depth: (p) => c.depth(m(p)), poly: (P, zn) => c.poly(P.map(m), zn) }; };

export function jdRoom(view, t = 0, o = {}) {
  const F = FRAMINGS[view], base = F ? F.base : view;
  if (!JD_VIEWS[base]) throw new Error(`jdRoom: no view "${view}" (have ${JD_BASE.join(", ")}, ${Object.keys(FRAMINGS).join(", ")})`);
  const shot = o.shot ?? o.seed ?? 1, st = jdState(o.sets ?? {}, t, shot), has = !!o.sets;
  const over = { ...(F?.over ?? {}), ...(o.over ?? {}) }, place = o.place ?? F?.place ?? JD_VIEWS[base].place ?? {};
  const hso = o.hearthState !== undefined ? (typeof o.hearthState === "string" ? { state: o.hearthState } : o.hearthState) : st.hearthState;
  const fire = o.fire ?? (has || o.hearthState ? st.fire : 0.45);
  const opt = { T: o.T ?? t, p: o.p ?? 0, over, place, chair: o.chair ?? 0, seed: shot, fire, hearthState: hso, storm: o.storm ?? 1, flash: o.flash ?? st.flash, shutter: o.shutter ?? st.shutter, slat: o.slat ?? st.slat,
    stool: o.stool ?? st.stool, doorBar: o.doorBar ?? st.doorBar, doorBounce: o.doorBounce ?? st.doorBounce, doorJump: o.doorJump ?? st.doorJump, shoe: o.shoe ?? st.shoe, bow: o.bow ?? st.bow,
    gapLight: o.gapLight ?? st.gapLight, noHearth: o.noHearth ?? F?.noHearth, threat: o.threat ?? st.threat ?? 0.45, firelight: o.firelight ?? 1 };
  if (opt.shoe === undefined) delete opt.shoe;
  const { P, c, H, D, bdx } = room.parts(base, t, opt);
  const cam = bdx ? shiftCam(c, bdx, 0) : c;
  // the door anchors exist in every view (hands: barGrip, shoeL / shoeR, nail, gapMid): the part itself is drawn only where the door is in frame
  const door = D ? D : doorHardware(c, { bar: opt.doorBar, bounce: opt.doorBounce, jump: st.barJump, shoe: opt.shoe, bow: opt.bow, gapLight: opt.gapLight, T: opt.T, seed: shot });
  // the shutter leaf's free edge (plan: hinge (189, 400), leaf 62 cm swung a = 100 deg x (1 - ease(shutter)) into the room), at h 122
  const a = 100 * (1 - E(clamp((opt.shutter - 0) / 1))) * Math.PI / 180, edgeP = [STM.SHUT.hx + STM.SHUT.w * Math.cos(a), STM.SHUT.y - STM.SHUT.w * Math.sin(a), 122];
  const shutterEdge = c.depth(edgeP) > 14 ? c.project(edgeP) : null;
  const lvl = H.light.level, coldA = clamp(opt.slat * 0.5) * clamp((opt.shutter - 0.6) / 0.4);
  const light = { level: lvl, fire: lvl > 0.02 && H.flame ? { from: [H.flame.x, H.flame.y], col: LK.M.glowFire, a: 0.3 * lvl } : null,
    cold: coldA > 0.01 ? { from: [cam.project([220, 400, 122]).x, cam.project([220, 400, 122]).y], col: "#9fb0e6", a: coldA } : null, flash: opt.flash, slat: opt.slat, threat: opt.threat };
  const poolAt = (plan, q = {}) => {
    const pq = cam.depth([plan[0], plan[1], 0]) > 14 ? cam.project([plan[0], plan[1], 0]) : null; if (!pq) return "";
    const warm = lvl > 0.02, r = (q.r ?? 55) * pq.s;
    return floorPool({ x: pq.x, y: pq.y, rx: Math.min(900, r), ry: Math.min(330, r * 0.36), col: warm ? "#FF9A40" : "#7F90D0", a: (q.a ?? 0.28) * (warm ? clamp(lvl / 0.45, 0.3, 1.4) : 0.6) });
  };
  // the storm's cold moon lift (S0: mean luminance >= 22 % in every frame, 25-40 % in shots 1-5): a screen wash, stronger the less the fire lights the room; o.lift overrides (0 = none)
  const liftA = o.lift ?? ((lvl < 0.05 ? 0.24 : lvl < 0.35 ? 0.14 : 0.06) + (shot <= 5 ? 0.06 : 0)), liftSvg = liftA > 0.005 ? `<rect width="1080" height="1920" fill="#8D9CD6" opacity="${liftA.toFixed(3)}" style="mix-blend-mode:screen"/>` : "";
  return {
    cam, camRoom: c, bedDx: bdx || 0, view: base, framing: F ? view : null, state: st,
    back: `${P.head}${P.rBack}${P.flWall}${P.rug}`, floor: `${P.flFloor}${P.bandsFloor}${P.floorPool}`,
    mid: `${P.glass}${P.leaf}${P.furn}${P.pool}${P.moon}${P.hw}`, bedBack: `${P.bed}${P.rInside}`, cover: `${P.cover}${P.flQuilt}${P.bandsBed}${P.rLeaf}`,
    over: `${P.hOver}${P.insert}`, front: `${P.rFront}${P.wash}${P.fill}${liftSvg}`, tail: P.tail,
    hearth: H, door, shutterEdge, light, poolAt,
  };
}
