// SomeOnesCrime, "The Phantom Barber" (Pascagoula, Mississippi, June-August 1942): set + prop + people design in the
// old-cel look (Fable design, 30 Nov 2026). Brief: storyboards/series/crime/barber/SHOTS.md (sets 1-9, shots S01a-S18c).
// Same architecture + API as ./crime-walls.mjs (its generic helpers, room shell and person() rig are carried over below,
// up to the "THE PHANTOM BARBER" rule; everything after it is drawn for this story).
// Kit: ./oldcel.mjs (ink) + ./oldcel3d.mjs (pinhole 3D) + ./crime-hk-rooms.mjs (lit-room kit) + the channel cat
// (../channel/someonescrime/hosts.mjs) + ./limbs.mjs (attachedArm: EVERY hand here is drawn through it via arm() /
// arm2() / cuffArm() / shearsHand(), from a shoulder or a frame edge, with its opt-in detail: tapered fingers, joint
// creases, nails, knuckles).
// Every 3D set is fn(K, t, o) -> SVG for camera K = mkCam(C, T, f3); every close-up is fn(t, o) -> SVG in frame px
// (1080 x 1920). Deterministic: seeds + h2() hashes + t only (no Math.random, no wall clock). NO LETTERING anywhere
// (tags, papers, pictures are blank). No violence is drawn, only the threat. Life: setTime(t) (shot / lineup set it)
// drives blinks, breathing, eye darts, head + hair sway per person (idle(seed)); sets: lace curtains, moths, fireflies,
// Spanish moss, motes, lamp flicker, the fan. Night = deep blue moonlight + warm lamp / porch pools, never black;
// morning = gold; danger = BB.plum (the slit in a screen). THE SHEARS are redrawn above the night grade in the
// close-ups, so they stay the coldest, brightest thing in the frame. Scales in transforms use ns() (5 decimals).
//
// PEOPLE (cards, design px, feet at y 0, MPP = 0.0021 m/px; person() rig: shoes -> legs -> torso -> neck -> head, the head
// pivots on its chin). CAST: barber (short, stocky, white sweatshirt, head ALWAYS in shadow: head("barber") has no face),
// girlA (braid, freckles), girlB (bob; hx.cut), nun, mother (victory roll, print dress + apron), twinG (ringlets + THE
// CURL; hx.curl false = cut), twinB, husband, wife (pin curls), man1 / man2 / man3 (town men), taylor (perm; hx.chunk),
// mrTaylor, dau1, dau2, police1 (wide brim) / police2 (peaked cap), dolan (wire glasses; hx.glint), kid.
// Options as in crime-walls: pose "stand" | "walk" | "sit" | "reach" | "up" | "hold", back, walk, e { look, blink, lid,
// mouth, brow, shock }, arms, headTilt, lean, turn, dark, hx (head extras). In a set's people list also: armsW (an arm
// reaches a world point), held (a prop at that hand), shears { open, gl }, bar (the raised iron bar), size, r.
// inBed({ who: [{ c, x, e, tilt, up, grip, touch, hx }], cover }) = sleepers cut cleanly by the covers.
// PROPS (design px): shears ({ open, gl, part }), shearsHand (his fist on them), cuffArm, theCurl, ringlet, braid, lock,
// bundle ({ curl, lit }), ironBar ({ tag }), cloth, footprint ({ spill }), moth, tableLamp, deskFan, hairbrush, ragDoll,
// toyPlane, jugBowl, crucifix, curlers, purseCoins, gavel, flash, shotgun, rocker, hound, oak (+ moss), witnessCat.
//
// WORLDS (metres, x right, y up, z forward; each set has its own, see the block above each):
//   DORM (dorm3)     x -2.6..2.6, z 0..4.2: bed A | the tall window (lace, wire screen, slit) | bed B at the back wall.
//   TWIN (twins3)    x -2..2, z 0..3.6: the girl's bed | lamp table | window | the boy's bed; the dresser on the right.
//   COUP (couple3)   x -2..2, z 0..3.8: lamp table | the double bed | window; dresser + purse on the right wall.
//   TAY (taylor3)    x -2.6..2.6, z 0..3.8: the double bed | lamp | window | the girls' bed; fan (right), vanity (left).
//   STREET (street3) the dirt road along x, picket fence z 3.3, porches z 4.3..6 (STREET.cott), lamp poles z 2.6.
//   dolan3           his unpainted house front at z 6, the sandy yard + weeds.     JAIL (jail3) x -1.4..1.4, z 0..2.5.
// Close-ups (frame px): braidClose (S01a), eyeClose (S01b), yardView (S02), lockClose (S03), printClose (S08),
// taylorClose (S14a/b), bundleClose (S16b), curlClose (S17), tableClose (S18b), shearsClose (S18c); lineup, propSheet.
//
// SHOTS: CAMS[id] = { set, from: { C, T, f3 }, to, o }; shot(id, u, t, over, which) draws shot id at camera progress u
// (0..1, linear: ease it in the board) and absolute time t (life); over = option overrides (a [a, b] number pair is
// lerped by u, a function (u, t) -> value is called; over.cam = { C, T, f3 } replaces a 3D shot's camera). The defaults
// below already play the action of SHOTS.md from u / t, the builder only times it. SHOT_IDS lists them all.
//   NECKS (v4): every head sits on limbs.attachedNeck (collar point -> the jaw of the head as posed), in person(), inBed
//   and each close-up, so a turn / tilt can never leave a head floating; the close-up heads now turn a little too.
//   v5 (Sol round 1, FIX 1-33; ids and old keys kept). NEW keys, all optional: preset ck (u -> camera progress: S06, S09,
//   S15 hold wide, then push); person / cast o.glow (svg over the shadow grade), o.feet (seated feet apart); castIn
//   p.shears now sits IN the fist (fistShears: loops under the fingers, blades relit), p.held { tip: true (at the pinched
//   fingertips), glow: true, side }; inBed entry clutch 0..1 (both hands bunch the sheet to her chest); twins3 o.props,
//   o.litB, o.pov as a number (the foreground's zoom); dorm3 diver / enterer are masked by the window opening; cottage
//   / dolan3 o.door fractional (a leaf closes the rest of the doorway); street3 near.strike 0..1 (strike, lift, lower
//   the match); ringlet(..., turns); theCurl = 5 turns + HER pale-blue ribbon (head, S09 foreground, bundle S16b / S17).
//   Changed defaults: S01a hand from the right edge under the captions; S04a he starts at bed B (as S03b) carrying the
//   lock; S06 from the room's right (both twins, the mother's feet on the boards; brush -> table -> curl -> kiss ->
//   lamp); S08 the girl low in frame (head under y 430 all shot), sheet over her lap, one whole print; S09 ends on the
//   boy's sleeping face; S11b no foreground hand (grab still works if passed); S11c window + purse only; S13 both beds;
//   S15 pushes in on Mrs Taylor's cut side; S16a the door opens; S18a hands on knees, opening; S18b the fist round the bar.
//   v3 additions (all optional, defaults play them): head extra hx.hero (lashes, iris, nose / cheek / lip shading, loose
//   strands: the face close-ups set it); inBed entry handsUp 0..1; cast pose "sit" now draws a lap (skirtSit for gowns);
//   v6 (Sol round 2, FIX 1-18; ids and old keys kept). HANDS: mittens everywhere (limbs o.mitt / mittHand: thumb + one
//   finger mass + two lines); arm / cuffArm o.detail true only on the hero close-ups (lockClose, big shearsHand). arm2 =
//   ONE continuous sleeve (round-jointed when folded). NEW keys: hx.lift (S05: the cut end held out), S05 / S16a preset ck.
//   Restaged: S04b diver + S02b enterer are masked by the slit's lens (dorm3 wpx -> { d, cx, y0, y1, w }); S04a goes
//   friend's bed -> the braided girl's pillow -> window; S14b his fingers pinch the cloth's corner at the frame edge;
//   street lamps = a glow on the bulb + a pool on the road; morning slit shows the yard through the gap.
//   limbs pose "pinch"; twins3 o.doll "chest" + o.pov (S09: her quilt + fist in the foreground, her bed not drawn);
//   street3 o.near { x, flare } (S12a: the nearest porch man, half body, shotgun on his knees, lit by his match).
//   S01a braidClose: slide (0..1 the hand's travel; default by t, in frame at t 0), blades (0..1 open; default opens at
//        t 0.3-0.9), push (default u), lid (her closed eye)
//   S01b eyeClose: open (0..1; default snaps at u 0.2), look (pupil toward the sound, u 0.3-0.55), lean (the white
//        sweatshirt shape bending in), push
//   S02  yardView: crane (0..1 up the wall; default ease(u)), in (how far he leans in; default breathes with t)
//   S02  (v4) act 0..1 (default u): the slit gapes as his right hand pushes the flap in (0.05-0.35), head + shoulders go
//        through into the dark (0.3-0.75), his right knee comes up onto the sill (0.62-1)
//   S02b dorm night, from inside, low by girl A's bed: enter (0..1: his shadowed head, then the sweatshirt shoulders, rise
//        over the sill, fists on it), slit, flap (the cut screen bending inward), billow, A, B
//   S03b dorm night, from the foot of girl B's bed (she is the one cut in S03 / S05): people (the Barber bent over her,
//        his left hand lifting the cut lock, u 0.05-0.8), props [{ pos, svg, mpp, lit, bias, unlit }] (the lock, moonlit)
//   S03  lockClose: lift (u 0-0.36), snip (blades shut, u 0.42-0.5), away (the cut lock leaves, u 0.56-1), push
//   S04a dorm night: A / B (inBed entries: up, e, grip), people (the Barber walking to the window, shears), slit, moths
//   S04b dorm night: dive (0..1 his back going out over the sill; default u 0-0.72), flap (the cut screen swinging),
//        billow (0..1 the lace curtain), slit, A, B
//   S05  dorm morning: B (up, touch [x, y], hx.cut), A, overB (cut hairs on the pillow), people (the nun), slit
//   S06  twins lamp: lamp (1 .. 0.4; turned down from u 0.86), G, people (the mother: brush strokes -> THE CURL set with
//        a finger u 0.36-0.58 -> the kiss u 0.58-0.82), moths
//   S07  twins morning: slit (0..1 gape; default 0.3), flap, moths, G (hx.curl false)
//   S08  printClose: drift (0..1 from her to the footprint; default u), touch (her hand to the cut place), sand (0..1
//        grains spilled), held (true = breath held), look
//   S09  twins night: people (the Barber over her bed: dark, shears { open, gl }), slit
//   S10  couple night: people (the stocky shape at the foot of the bed), slit
//   S11a couple night: husband (e: eyes snap open at u 0.25), people (bar: true = the bar raised, a silhouette)
//   S11b couple: lampFall (0..1: topples, falls, smashes at 0.86, the light goes), grab (0..1 the wife's hand on the
//        quilt, foreground), wife, husband
//   S11c couple night: slit, billow, flap, bedEmpty, lampFall 1 (the lamp lies broken)
//   S12a street: lamps 0, porch { cottage index: [items] }, yard (the bloodhound + handler), leash
//   S12b street: lamps (0..1: the streetlamps come on one by one; default u 0.1-0.8), porch (the family on the swing
//        exhales from u 0.45), porchLight
//   S13  taylor night: billow, moths, mr / mrs (inBed entries)
//   S14a taylorClose: wrinkle (0..1 her nose), flutter (0..1 her lids), push
//   S14b taylorClose: cloth (0..1 his hand + the white cloth come over her face), wide (her eyes), claw (her fingers
//        in the sheet), push
//   S15  taylor lamp: mrs (up, touch, hx.chunk), mr, girlsUp, people (the daughters), slit, billow
//   S16a dolan: door (1 = the lit doorway), people (Dolan + the police), beams [{ from, to, r }]
//   S16b bundleClose: beam (0..1 the torch pool's sweep; 1 = it rests on THE BUNDLE), push
//   S17  curlClose: push, shine (0..1 a glint runs down THE CURL)
//   S18a jail: people (Dolan on the cot, hands open)
//   S18b tableClose: set (0..1 the bar is set down and the hand lets go), push
//   S18c shearsClose: beam (0 = the pool on the shears .. 1 = slid off), glint (0..1 the one glint), push
import { PAL, n, lerp, clamp, mix, rng, pp, ell, g, ink, fine, shape, poly, tube, dots, dashRow, glint, setInk, eye, smooth, ticks } from "./oldcel.mjs";
import { mkCam, toCam, scrK, proj, P3, L3, onScr, pth, h2, cen, vsub, vdot, vnorm, vadd, vcross, face3, card } from "./oldcel3d.mjs";
import * as R from "./crime-hk-rooms.mjs";
import { cat as hostCat } from "../channel/someonescrime/hosts.mjs";
import { attachedArm, attachedNeck, mittHand } from "./limbs.mjs";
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
const WL = {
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
const uid = (p) => `bb${p}${WID++}`;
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
  const s = attachedArm({ root, hand, scale: k, sleeve: o.sleeve || "#7a5a4a", skin: o.skin || SK, pose: o.pose || "open", bar: o.bar, W: o.W ?? 1080, H: o.H ?? 1920, detail: !!o.detail, mitt: !o.detail, thick: o.thick });
  const f = (o.inkW ?? 3.2) * (o.frame ? 1 : AK) / (3 * k);
  const out = s.replace(/stroke-width="([\d.]+)"/g, (_, v) => `stroke-width="${n(+v * f)}"`);
  return o.cap === "ball" ? out : out.replace(/(<circle [^>]*?) stroke="[^"]*" stroke-width="[^"]*"\/>/, "$1/>");
}
// a bent arm: the upper arm (a sleeve tube, shoulder -> elbow) + arm() from the elbow (the forearm + the hand). The hand is
// still only drawn by attachedArm, its root the elbow on the upper arm.
export function arm2(root, elbow, hand, o = {}) {
  const dx = hand.x - elbow.x, dy = hand.y - elbow.y, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len, k = clamp(o.scale ?? 0.2, 0.15, Math.max(0.15, len / 300)), w = 236 * k, sl = o.sleeve || "#7a5a4a", f = (o.inkW ?? 3.2) * (o.frame ? 1 : AK) / (3 * k);
  // v6: ONE continuous sleeve, shoulder -> elbow -> wrist (a smooth tube, no joint between two pieces), a cuff line, then
  // the mitten hand (limbs.mittHand) on the wrist, turned along the forearm
  const sharp = (elbow.x - root.x) * dx + (elbow.y - root.y) * dy < 0, pl = `M${n(root.x)},${n(root.y)}L${n(elbow.x)},${n(elbow.y)}L${n(hand.x)},${n(hand.y)}`, lw_ = 3.2 * (o.frame ? 1 : AK);
  // a folded arm (the forearm doubling back past 90 degrees): the same sleeve as ONE round-jointed stroke (a tube spikes there)
  let s = sharp ? `<path d="${pl}" fill="none" stroke="${PAL.ink}" stroke-width="${n(w * 0.92 + 2 * lw_)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${pl}" fill="none" stroke="${sl}" stroke-width="${n(w * 0.92)}" stroke-linecap="round" stroke-linejoin="round"/>` : tube([[root.x, root.y], [lerp(root.x, elbow.x, 0.6), lerp(root.y, elbow.y, 0.6)], [elbow.x, elbow.y], [lerp(elbow.x, hand.x, 0.55), lerp(elbow.y, hand.y, 0.55)], [hand.x + ux * 6 * k, hand.y + uy * 6 * k]], [w * 1.08, w * 1.06, w, w * 0.84, w * 0.72], sl, { seed: o.seed || 51900, w: 3 });
  const cx = hand.x - ux * 34 * k, cy = hand.y - uy * 34 * k; s += ink(pp(cx - uy * 80 * k, cy + ux * 80 * k, cx + ux * 8 * k, cy + uy * 8 * k, cx + uy * 80 * k, cy - ux * 80 * k), { w: 2.2, col: mix(sl, "#1a1440", 0.55), op: 0.8 });
  return s + mittHand({ hand, ang: Math.atan2(dx, -dy) * 180 / PI, scale: k, skin: o.skin || SK, pose: o.pose || "open", bar: o.bar }).replace(/stroke-width="([\d.]+)"/g, (_, v) => `stroke-width="${n(+v * f)}"`);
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
  let s = "", lap = "";   // lap: the seated thighs, drawn over the shirt hem (they come toward us)
  // legs: jeans / pyjama legs with an outer seam, knee creases, a hem; shoes with a sole and laces
  for (const sd of [-1, 1]) {
    let fx = sd * bw * 0.3, lift = 0;
    if (sit) { const kx = sd * bw * 0.6, ky = -sit + Math.max(46, sit * 0.34); fx = sd * bw * (0.5 + (o.feet || 0));
      s += tube(pp(kx, ky - 4, (kx + fx) / 2, (ky - 30) / 2, fx, -30), [bw * 0.46, bw * 0.4, bw * 0.34], legs, { seed: seed + 10 + sd, w: 3.2 }) + op_(shape(pp(kx + bw * 0.06, ky, kx + bw * 0.22, ky, fx + bw * 0.16, -52, fx + bw * 0.04, -52), legD, { line: false }), 0.4) + poly(pp(fx - bw * 0.18, -62, fx + bw * 0.18, -62, fx + bw * 0.19, -42, fx - bw * 0.19, -42), legL, { seed: seed + 18 + sd, w: 2 });
      lap += shape(pp(sd * bw * 0.04, -sit - 18, sd * bw * 0.58, -sit - 18, kx + sd * bw * 0.28, ky - 14, kx + sd * bw * 0.24, ky + 16, kx, ky + 26, kx - sd * bw * 0.24, ky + 16, kx - sd * bw * 0.3, ky - 14), legL, { seed: seed + 12 + sd, w: 3 }) + op_(shape(pp(kx - sd * bw * 0.26, ky + 4, kx, ky + 24, kx + sd * bw * 0.24, ky + 6, kx, ky + 12), legD, { line: false }), 0.35) + fine(pp(sd * bw * 0.3, -sit - 10, kx - sd * bw * 0.02, ky - 20), { seed: seed + 13 + sd, w: 1.8, op: 0.5 }) + fine(pp(kx - bw * 0.14, ky - 4, kx, ky + 6, kx + bw * 0.14, ky - 4), { seed: seed + 14 + sd, w: 1.8, op: 0.6 }) + op_(shape(ell(kx, ky - 2, bw * 0.17, bw * 0.12, 9), "#ffffff", { line: false }), 0.14); }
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
    const ao = { sleeve, skin: o.sk || SK, pose, scale: hsc, seed: seed + 40 + sd, thick: o.thick };
    return { behind, sd, svg: E_ ? arm2(S0, E_, W_, ao) : arm(S0, W_, ao) };
  });
  for (const A of arms) if (A.behind) s += A.svg;
  // the neck (a shadow under the jaw), the torso with its shadow side, seams, folds, pockets, the tuck at the belt
  { const hr = (o.headTilt || 0) + (o.still ? 0 : L.sway * 1.4), ha = hr * PI / 180, nw = bw * (o.neckW || 0.34) * 0.5;   // the neck: limbs.attachedNeck, collar -> the jaw of the head as it is posed (the head pivots on its chin)
    s += attachedNeck({ base: { x: 0, y: top + 36 }, head: { x: (o.still ? 0 : L.sway * 2) + Math.sin(ha) * hh * hs, y: top - 20 - (o.neckUp || 0) - Math.cos(ha) * hh * hs }, rot: hr, scale: hs, jaw: hh, wTop: nw * 0.9, wBot: nw, skin: o.neckSk || o.sk || SK, skinS: mix(o.neckSk || o.sk || SK, "#7a3a50", 0.4), lw: 3 * AK }); }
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
  if (lap) s += op_(shape(pp(-bw * 0.5, -sit - 30, bw * 0.5, -sit - 30, bw * 0.56, -sit - 8, -bw * 0.56, -sit - 8), "#1a1440", { line: false }), 0.3) + lap;
  if (o.prop) s += o.prop;
  for (const A of arms) if (!A.behind) {
    s += A.svg;
    if (!back) { const sd = A.sd, Y = pp(sd * bw * 0.2, top - 1, sd * sho * 0.8, top, sd * (sho + 4), top + 30, sd * (sho + 1), top + 68, sd * sho * 0.45, top + 74, sd * bw * 0.2, top + 40);   // the yoke: the shirt over the arm's root
      s += shape(Y, shirt, { line: false, seed: seed + 26 + sd, plaid: plaidF() });
      if (sd > 0) s += op_(shape(pp(sho * 0.3, top, sho + 4, top + 30, sho + 1, top + 68, sho * 0.5, top + 72), shade, { line: false }), 0.5);
      s += ink(pp(sd * sho * 0.8, top, sd * (sho + 4), top + 30, sd * (sho + 1), top + 68), { seed: seed + 28 + sd, w: 3.6 }); }
  }
  if (!back && o.collar !== false) { const cc = o.collarCol || mix(shirt, "#ffffff", 0.12); for (const sd of [-1, 1]) s += shape(pp(sd * 4, top + 36, sd * bw * 0.3, top - 4, sd * bw * 0.34, top + 14, sd * bw * 0.22, top + 50), cc, { seed: seed + 22 + sd, w: 2.6, plaid: o.officer ? undefined : plaidF() }); if (o.pj) for (const sd of [-1, 1]) s += ink(pp(sd * bw * 0.3, top - 2, sd * bw * 0.33, top + 14, sd * bw * 0.22, top + 48), { w: 2.4, col: o.pj }); }
  if (o.head) s += g(o.head, { x: (o.still ? 0 : L.sway * 2), y: top - 20 - (o.neckUp || 0), sx: hs, px: 0, py: hh, r: (o.headTilt || 0) + (o.still ? 0 : L.sway * 1.4) });   // the head pivots on its chin = on the neck
  if (o.front) s += o.front;
  if (o.dark) s = `<g style="filter:brightness(${n(1 - 0.82 * o.dark)}) saturate(${n(1 - 0.5 * o.dark)})">${s}</g>`;
  if (o.glow) s += o.glow;   // over the shadow grade: what the moon catches (the blades, a cut lock)
  if (o.lean) s = `<g transform="rotate(${n(o.lean)})">${s}</g>`;
  if (o.turn != null && o.turn < 0.999) s = `<g transform="scale(${n(Math.max(0.04, o.turn))},1)">${s}</g>`;
  if (o.bob) s = `<g transform="translate(0,${n(-o.bob)})">${s}</g>`;
  return s;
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
    if (o.hero) { for (let i = 0; i < 9; i++) { const k = -0.9 + i * 0.225, px = x + k * r * 1.05, py = y + ry * 0.55 * (1 - k * k), L_ = r * (0.2 + 0.14 * Math.max(0, k * sd)); s += ink(pp(px, py, px + (k * 0.4 + sd * 0.25) * L_, py + L_ * 0.6, px + (k * 0.6 + sd * 0.5) * L_, py + L_), { w: 1.5, taper: 0.5 }); }
      s += op_(shape(ell(x, y - ry * 0.5, r * 0.8, ry * 0.42, 10), "#ffffff", { line: false }), 0.16); }
    return s + fine(pp(x - r * 0.8, y - ry * 1.3, x, y - ry * 1.55, x + r * 0.85, y - ry * 1.25), { w: 1.4, op: 0.45 }); }
  const sh = e.shock || 0, rr = r * (1 + 0.15 * sh), lid = clamp((e.lid ?? 0.3) * (1 - sh)), yl = lerp(y - ry * 1.05, y + ry * 0.55, lid), id = uid("ey");
  const W = pp(x - rr * 1.1, y, x - rr * 0.5, y - ry * (1 + 0.3 * sh), x + rr * 0.5, y - ry * (1.02 + 0.3 * sh), x + rr * 1.12, y - ry * 0.08, x + rr * 0.5, y + ry * (0.8 + 0.2 * sh), x - rr * 0.5, y + ry * (0.78 + 0.2 * sh));
  s += `<clipPath id="${id}"><path d="${pth(W)}Z"/></clipPath>` + shape(W, wht, { w: Math.min(3, 1.4 + r * 0.05) });
  const ix = x + lk[0] * r * 0.45, iy = y + ry * 0.1 + lk[1] * ry * 0.3, ir = r * (0.52 - 0.12 * sh);
  const irc = o.iris || "#6a4a30";
  if (o.hero) { let rd = ""; for (let i = 0; i < 16; i++) { const a = i * PI / 8 + 0.2; rd += `M${n(ix + Math.cos(a) * ir * 0.52)},${n(iy + Math.sin(a) * ir * 0.52)}L${n(ix + Math.cos(a) * ir * 0.9)},${n(iy + Math.sin(a) * ir * 0.9)}`; }
    s += `<g clip-path="url(#${id})"><circle cx="${n(ix)}" cy="${n(iy)}" r="${n(ir)}" fill="${irc}"/><ellipse cx="${n(ix)}" cy="${n(iy + ir * 0.42)}" rx="${n(ir * 0.8)}" ry="${n(ir * 0.5)}" fill="${mix(irc, "#ffffff", 0.42)}" opacity="0.6"/><path d="${rd}" stroke="${mix(irc, "#ffffff", 0.5)}" stroke-width="${n(ir * 0.05)}" opacity="0.6" fill="none"/><circle cx="${n(ix)}" cy="${n(iy)}" r="${n(ir * 0.94)}" fill="none" stroke="${mix(irc, "#0a0612", 0.6)}" stroke-width="${n(ir * 0.13)}"/><circle cx="${n(ix)}" cy="${n(iy)}" r="${n(ir * (0.48 - 0.15 * sh))}" fill="#120c0e"/><circle cx="${n(ix + ir * 0.36)}" cy="${n(iy - ir * 0.36)}" r="${n(ir * 0.24)}" fill="#ffffff"/><circle cx="${n(ix - ir * 0.34)}" cy="${n(iy + ir * 0.4)}" r="${n(ir * 0.1)}" fill="#ffffff" opacity="0.75"/><rect x="${n(x - r * 1.3)}" y="${n(y - ry * 1.6)}" width="${n(r * 2.6)}" height="${n(yl - (y - ry * 1.6) + ry * 0.36)}" fill="#4a3a6a" opacity="0.2"/><ellipse cx="${n(x - sd * r * 1.02)}" cy="${n(y + ry * 0.12)}" rx="${n(r * 0.16)}" ry="${n(ry * 0.22)}" fill="#e8a4a0" opacity="0.8"/></g>`; }
  else s += `<g clip-path="url(#${id})"><circle cx="${n(ix)}" cy="${n(iy)}" r="${n(ir)}" fill="${irc}"/><circle cx="${n(ix)}" cy="${n(iy)}" r="${n(ir * (0.5 - 0.15 * sh))}" fill="#120c0e"/><circle cx="${n(ix + ir * 0.35)}" cy="${n(iy - ir * 0.35)}" r="${n(ir * 0.22)}" fill="#ffffff"/></g>`;
  s += shape(pp(x - r * 1.22, y + 1, x - r * 0.9, y - ry * 1.5, x, y - ry * 1.75, x + r * 0.9, y - ry * 1.5, x + r * 1.24, y - ry * 0.05, x + r * 0.5, yl, x - r * 0.5, yl), lidC, { line: false });
  s += ink(pp(x - r * 1.18, y + 0.5, x - r * 0.5, yl, x + r * 0.5, yl, x + r * 1.22, y - ry * 0.12), { w: r * 0.17 + 2.2, taper: 0.3 });
  for (let i = 0; i < (o.lashes || 0); i++) { const k = 0.45 + i * 0.25, px = x + sd * r * k, py = lerp(yl, y - ry * 0.12, k * 0.9); s += ink(pp(px, py, px + sd * r * 0.22, py - r * 0.2), { w: 1.6 }); }
  if (o.hero) { for (let i = 0; i < 9; i++) { const k = -0.92 + i * 0.23, px = x + k * r * 1.08, py = lerp(yl, y - (k > 0 ? ry * 0.12 : 0), k * k), L_ = r * (0.24 + 0.2 * Math.max(0, k * sd)); s += ink(pp(px, py, px + (k * 0.35 + sd * 0.2) * L_, py - L_ * 0.6, px + (k * 0.6 + sd * 0.55) * L_, py - L_), { w: 1.6, taper: 0.5 }); }
    for (let i = 0; i < 4; i++) { const k = 0.2 + i * 0.2, px = x + sd * k * r, py = y + ry * (0.8 - 0.25 * k * k); s += fine(pp(px, py, px + sd * r * 0.08, py + r * 0.12), { w: 1.2, op: 0.7 }); } }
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
    if (o.hero) h += op_(shape(ell(sd * ex, ey - er * 1.15, er * 1.3, er * 0.6, 10), skS, { line: false }), 0.22);
    h += eye2(sd * ex + lk[0] * 3, ey, er, e, { hero: o.hero, side: sd, sk, lashes: o.lashes || 0, bags: o.bags ?? 1, iris: o.iris, white: o.white, lidCol: o.lidCol });
    const bi = [sd * ex * 0.35, ey - er * 1.75 + (br < 0 ? -er * 0.5 : br > 0 ? er * 0.35 : 0)], bm = [sd * ex, ey - er * 2.1], bo = [sd * ex * 1.62, ey - er * 1.72 + (br < 0 ? er * 0.5 : 0)], bw_ = (o.browW || 5) * 1.7;
    h += tube(pp(bi[0], bi[1], bm[0], bm[1], bo[0], bo[1]), [bw_, bw_ * 0.95, bw_ * 0.35], o.browCol || PAL.ink, { line: false }) + fine(pp(bi[0] + sd * 3, bi[1] + 2, bi[0] + sd * 6, bi[1] - 4), { w: 1.4, col: o.browCol || PAL.ink, op: 0.7 });
    if (o.hero) { for (let i = 0; i < 9; i++) { const u = i / 8, px = u < 0.5 ? lerp(bi[0], bm[0], u * 2) : lerp(bm[0], bo[0], u * 2 - 1), py = u < 0.5 ? lerp(bi[1], bm[1], u * 2) : lerp(bm[1], bo[1], u * 2 - 1); h += fine(pp(px, py + bw_ * 0.3, px + sd * er * 0.14, py - bw_ * (0.75 - 0.4 * u)), { w: 1.2, col: o.browCol || PAL.ink, op: 0.75 }); }
      h += fine(pp(sd * ex * 0.5, ey + er * 1.0, sd * ex * 1.1, ey + er * 1.28, sd * ex * 1.6, ey + er * 0.95), { w: 1.3, op: 0.22 }); }
  }
  // the nose: a bridge line on the shadow side, the tip with a shadow side, nostrils
  const ny = hh * 0.27, nx = lk[0] * 6;
  h += fine(pp(hw * 0.07, ey + er * 0.4, hw * 0.1 + nx * 0.5, ny - hh * 0.06), { w: 1.8, op: 0.6 });
  h += shape(pp(nx - hw * 0.12, ny - hh * 0.04, nx - hw * 0.17, ny + hh * 0.06, nx - hw * 0.07, ny + hh * 0.11, nx, ny + hh * 0.09, nx + hw * 0.07, ny + hh * 0.11, nx + hw * 0.17, ny + hh * 0.06, nx + hw * 0.12, ny - hh * 0.04), mix(sk, "#ffffff", 0.12), { seed: seed + 9, w: 2.2 });
  h += op_(shape(pp(nx + hw * 0.02, ny - hh * 0.03, nx + hw * 0.12, ny - hh * 0.04, nx + hw * 0.17, ny + hh * 0.06, nx + hw * 0.07, ny + hh * 0.11, nx + hw * 0.02, ny + hh * 0.08), skS, { line: false }), 0.55);
  for (const sd of [-1, 1]) h += shape(ell(nx + sd * hw * 0.06, ny + hh * 0.085, hw * 0.035, hh * 0.018, 6), mix(skS, "#2a1018", 0.4), { line: false });
  if (o.hero) { h += op_(shape(pp(hw * 0.06, ey - er * 0.7, hw * 0.16, ey + er * 0.6, hw * 0.2 + nx, ny + hh * 0.03, hw * 0.1 + nx, ny - hh * 0.03, hw * 0.05, ey + er * 0.6), skS, { line: false }), 0.32) + op_(shape(ell(nx - hw * 0.03, ny + hh * 0.015, hw * 0.05, hh * 0.035, 8), "#ffffff", { line: false }), 0.4) + ink(pp(-hw * 0.035, ey + er * 0.2, -hw * 0.04 + nx * 0.5, ny - hh * 0.07), { w: 2.4, col: "#ffffff", op: 0.3 });
    for (const sd of [-1, 1]) h += fine(pp(nx + sd * hw * 0.13, ny - hh * 0.02, nx + sd * hw * 0.19, ny + hh * 0.05, nx + sd * hw * 0.13, ny + hh * 0.1), { w: 1.5, op: 0.5 });
    h += op_(shape(ell(-hw * 0.52, hh * 0.2, hw * 0.2, hh * 0.1, 10), "#ffffff", { line: false }), 0.18) + op_(shape(ell(hw * 0.3, -hh * 0.5, hw * 0.4, hh * 0.2, 10), skS, { line: false }), 0.14) + op_(shape(ell(-hw * 0.2, -hh * 0.5, hw * 0.3, hh * 0.12, 10), "#ffffff", { line: false }), 0.14); }
  // lips (an upper lip, a fuller lower lip with a highlight), the philtrum, the chin
  const my = o.my ?? hh * 0.58, m = e.mouth || "line", mx = lk[0] * 5, lip = o.lip || mix(sk, "#b8505a", 0.42), lipD = mix(lip, "#4a1020", 0.3), lw = hw * (m === "tight" ? 0.2 : 0.25);
  h += fine(pp(mx - hw * 0.04, ny + hh * 0.13, mx - hw * 0.05, my - hh * 0.06), { w: 1.4, op: 0.4 }) + fine(pp(mx + hw * 0.04, ny + hh * 0.13, mx + hw * 0.05, my - hh * 0.06), { w: 1.4, op: 0.4 });
  if (m === "o" || m === "open") {
    const ow = m === "o" ? hw * 0.12 : hw * 0.2, oh = m === "o" ? hh * 0.11 : hh * 0.15;
    h += shape(ell(mx, my + oh * 0.4, ow + 4, oh + 4, 10), lip, { seed: seed + 10, w: 2.4 }) + shape(ell(mx, my + oh * 0.4, ow, oh, 10), PAL.mouth, { seed: seed + 11, w: 1.6 });
    if (m === "open") h += poly(pp(mx - ow * 0.7, my - oh * 0.4, mx + ow * 0.7, my - oh * 0.4, mx + ow * 0.6, my - oh * 0.15, mx - ow * 0.6, my - oh * 0.15), "#f6f2ea", { line: false });
    if (o.hero) h += shape(ell(mx, my + oh * 1.0, ow * 0.62, oh * 0.34, 8), "#c8586a", { line: false }) + (m === "o" ? shape(pp(mx - ow * 0.6, my - oh * 0.42, mx, my - oh * 0.58, mx + ow * 0.6, my - oh * 0.42, mx + ow * 0.5, my - oh * 0.3, mx - ow * 0.5, my - oh * 0.3), "#f6f2ea", { line: false }) : "") + ink(pp(mx - ow * 0.6, my - oh * 0.72, mx - ow * 0.15, my - oh * 0.86, mx, my - oh * 0.76, mx + ow * 0.15, my - oh * 0.86, mx + ow * 0.6, my - oh * 0.72), { w: 2.4, col: mix(lip, "#ffffff", 0.45), op: 0.75 }) + ink(pp(mx - ow * 0.5, my + oh * 1.52, mx + ow * 0.3, my + oh * 1.52), { w: 2.6, col: mix(lip, "#ffffff", 0.5), op: 0.7 });
  } else {
    const cu = m === "smile" ? -6 : m === "tight" ? 2 : 1;
    if (o.hero) h += shape(pp(mx - lw, my + cu, mx - lw * 0.55, my - hh * 0.045, mx - lw * 0.2, my - hh * 0.07, mx, my - hh * 0.04, mx + lw * 0.2, my - hh * 0.07, mx + lw * 0.55, my - hh * 0.045, mx + lw, my + cu, mx, my + 1), lipD, { seed: seed + 10, w: 1.6 });
    else h += shape(pp(mx - lw, my + cu, mx - lw * 0.4, my - hh * 0.05, mx, my - hh * 0.03, mx + lw * 0.4, my - hh * 0.05, mx + lw, my + cu, mx, my + 1), lipD, { seed: seed + 10, w: 1.6 });
    if (m !== "tight") h += shape(pp(mx - lw * 0.9, my + cu + 1, mx, my + hh * 0.09, mx + lw * 0.9, my + cu + 1, mx, my + 2), lip, { seed: seed + 12, w: 1.6 }) + ink(pp(mx - lw * 0.3, my + hh * 0.05, mx + lw * 0.2, my + hh * 0.05), { w: 2, col: mix(lip, "#ffffff", 0.4), op: 0.7 });
    h += ink(pp(mx - lw - 1, my + cu, mx - lw * 0.4, my + 2 + (m === "smile" ? 4 : 0), mx, my + 2 + (m === "smile" ? 5 : 0), mx + lw * 0.4, my + 2 + (m === "smile" ? 4 : 0), mx + lw + 1, my + cu), { seed: seed + 13, w: m === "tight" ? 3.4 : 2.6 });
    if (m === "smile") for (const sd of [-1, 1]) h += fine(pp(mx + sd * (lw + 4), my - 10, mx + sd * (lw + 8), my - 2), { w: 1.6, op: 0.6 });
  }
  h += fine(pp(mx - hw * 0.12, hh * 0.82, mx, hh * 0.86, mx + hw * 0.12, hh * 0.82), { w: 1.4, op: 0.4 });
  if (o.hero) { const ly = my + hh * (m === "o" ? 0.3 : m === "open" ? 0.36 : 0.15); h += op_(shape(ell(mx, ly, hw * 0.17, hh * 0.035, 8), skS, { line: false }), 0.4) + op_(shape(ell(mx - hw * 0.04, hh * 0.9, hw * 0.12, hh * 0.05, 8), "#ffffff", { line: false }), 0.2);
    if (m !== "o" && m !== "open" && m !== "tight") for (const k of [-0.3, 0.1, 0.4]) h += fine(pp(mx + lw * k, my + hh * 0.02, mx + lw * k * 1.1, my + hh * 0.07), { w: 1.1, col: lipD, op: 0.5 }); }
  if (o.lines) for (const sd of [-1, 1]) h += fine(pp(sd * hw * 0.2, ny + hh * 0.06, sd * hw * 0.3, my - 2, sd * hw * 0.28, my + hh * 0.1), { w: 1.6, op: 0.45 });
  return h;
}
// hair helpers: a mass, strand lines that follow it, a highlight sheen
const hairBack = (hw, hh, col, seed, low = 0.5) => shape(pp(-hw * 1.04, hh * 0.15, -hw * 1.06, -hh * 0.5, -hw * 0.62, -hh * 1.06, 0, -hh * 1.13, hw * 0.62, -hh * 1.06, hw * 1.06, -hh * 0.5, hw * 1.04, hh * 0.15, hw * 0.7, hh * low, 0, hh * (low + 0.08), -hw * 0.7, hh * low), col, { seed, jit: 2, w: 3.4 }) + strands((u) => pp(-hw * 0.9 + u * hw * 1.8, -hh * 1.0, -hw * 0.95 + u * hw * 1.9, hh * low * 0.9), mix(col, "#000000", 0.35), seed + 50, 7) + sheen(hw, hh, col, seed);
// the back of a head: ears either side (drawn under the back hair), so the hair-less nape never reads as a blank face
const backEars = (hw, hh, seed) => [-1, 1].map((sd) => shape(ell(sd * hw * 1.04, -hh * 0.05, hw * 0.2, hh * 0.28, 10), mix(SK, "#a05040", 0.12), { seed: seed + sd, w: 2.4 })).join("");
const strands = (pts, col, seed, k = 5) => { let s = ""; for (let i = 0; i < k; i++) s += ink(pts(i / (k - 1)), { seed: seed + i, w: 2, col, op: 0.7 }); return s; };
const sheen = (hw, hh, col, seed, y = -0.78) => op_(shape(pp(-hw * 0.55, -hh * (y - 0.05) * -1, -hw * 0.2, -hh * (-y + 0.14), hw * 0.25, -hh * (-y + 0.12), hw * 0.55, -hh * (-y + 0.02), hw * 0.3, -hh * (-y + 0.06), -hw * 0.2, -hh * (-y + 0.08)), mix(col, "#ffffff", 0.35), { line: false, seed }), 0.55);
const ARMS = { stand: ["down", "down"], walk: ["down", "down"], run: ["down", "down"], up: ["surrender", "surrender"], cheer: ["up", "up"], brace: ["brace", "brace"], hold: ["hold", "hold"], sit: ["table", "table"], drop: ["up", "up"], lap: ["lap", "lap"] };
function castP(def, o) {
  const pose = o.pose || "stand", walk = pose === "walk" || pose === "run" ? (o.walk ?? 0.25) || 0.01 : 0;
  let arms = o.arms || ARMS[pose] || ARMS.stand;
  if (pose === "run" && !o.arms) { const ph = Math.sin(walk * 2 * PI), kn = 0.45, top = -(def.legH * (1 - 0.12 * kn) + def.bh), ak = def.bh * 0.84, sho = def.bw * 0.58;
    arms = [-1, 1].map((sd) => { const w_ = sd * ph; return { elbow: [sd * (sho + 22), top + 30 + ak * 0.45 - w_ * 14], to: [sd * (sho - 4), top + 30 + ak * 0.66 - w_ * ak * 0.22], pose: "grip" }; }); }
  if (pose === "reach" || o.reach) { const r = { to: o.reach || [def.bw * 1.1, -(def.legH + def.bh * 0.7)], pose: o.reachPose || "palm", bend: o.reachBend ?? 0.2 }; const keep = (a) => (a === "up" || (a && typeof a === "object") ? a : "down"); arms = o.reachSide === 0 ? [r, keep(arms[1])] : [keep(arms[0]), r]; }
  return person({ ...def, back: o.back, walk, stride: pose === "run" ? 1.8 : 1, sit: pose === "sit" ? def.seat : 0, arms, prop: o.prop, front: def.front || o.front, glow: o.glow, dark: o.dark, hand: o.hand, feet: o.feet, lean: o.lean ?? (pose === "run" ? 0 : undefined), knee: o.knee ?? (pose === "run" ? 0.45 : undefined), headTilt: o.headTilt, still: o.still, turn: o.turn, bob: o.bob ?? (pose === "run" ? Math.abs(Math.sin(walk * 2 * PI)) * 18 : 0) });
}
function patchTop(K, Ls, x0, x1, z0, z1, y, cols, seed) { let s = ""; const nx = 3, nz = 5; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const a = lerp(x0, x1, i / nx), b = lerp(x0, x1, (i + 1) / nx), c = lerp(z0, z1, j / nz), d = lerp(z0, z1, (j + 1) / nz); s += fq(K, Ls, [[a, y, c], [b, y, c], [b, y, d], [a, y, d]], [0, 1, 0], cols[(i + j * 2) % cols.length], seed + i * 7 + j, { w: 1.2 }); }
  const T = []; for (let i = 1; i < nx; i++) T.push([[lerp(x0, x1, i / nx) - 0.012, y + 0.002, z0], [lerp(x0, x1, i / nx) - 0.012, y + 0.002, z1]]); for (let j = 1; j < nz; j++) T.push([[x0, y + 0.002, lerp(z0, z1, j / nz) - 0.012], [x1, y + 0.002, lerp(z0, z1, j / nz) - 0.012]]); return s + segs3(K, T, "#f8f4ea", 0.003, 0.7); }
// a single bed (head at z1): frame, headboard, mattress, quilt (o.stripped = bare mattress), pillow, occupant card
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

// ================================================================================================================
// ================================================================ THE PHANTOM BARBER (everything below is this episode's)
// colour script: night = deep blue moon (never black) + warm lamp / porch pools; morning = soft gold; danger = deep plum
// (the slit in a screen, his shadow); the shears = the coldest, brightest silver in any frame they are in.
export const BB = { plum: "#1a0d1a", plumHi: "#3a1c40", moon: "#cfe0ff", steel: "#f2f7ff", steelM: "#b9c8e6", steelD: "#6f80a8", linen: "#f4f1e8", linenS: "#c4c9e4", sweat: "#f2eee4", sweatS: "#b4b8d4", sand: "#d2b872", sandD: "#94793e", lamp: "#ffcf7a", iron: "#2c2c38", brass: "#d8b45a", board: "#ece8dc", honey: "#f0bc48", sky: "#27357a", skyHi: "#4a66b4", clap: "#e4e2da", dirt: "#a08458", khaki: "#b8a070" };
Object.assign(MODES, {
  night: { hot: "#dfe8ff", dark: "#2e3c7c", amb: 0.1, grade: "#4a5cc4", amt: 0.8, glow: "#cfe0ff" },
  lamp: { hot: "#ffd890", dark: "#3a3870", amb: 0.08, grade: "#7466ac", amt: 0.3, glow: "#ffb35a" },
  morning: { hot: "#fff4d0", dark: "#8a6c5c", amb: 0.18, grade: "#f2cc98", amt: 0.1, glow: "#ffe2a4" },
  torch: { hot: "#f4f6ff", dark: "#2a3672", amb: 0.08, grade: "#5464b8", amt: 0.46, glow: "#e4eaff" },
});
const ns = (v) => Math.round(v * 1e5) / 1e5;   // precise: for scale() (n() rounds to 0.1 and makes a push-in jump)
// a 2D camera for the close-ups: zoom z about the frame point (cx, cy), roll r
const cam2 = (inner, z = 1, cx = 540, cy = 960, r = 0) => `<g transform="translate(540 960) rotate(${ns(r)}) scale(${ns(z)}) translate(${ns(-cx)} ${ns(-cy)})">${inner}</g>`;
const at2 = (inner, x, y, sc = 1, r = 0) => `<g transform="translate(${ns(x)} ${ns(y)}) rotate(${ns(r)}) scale(${ns(sc)})">${inner}</g>`;
// draw card art big in frame px with its ink kept at screen weight
const big = (build, x, y, sc, r = 0) => { setInk(clamp(1 / sc, 0.2, 5)); const a = AK; AK = 1 / sc; const s = at2(build(), x, y, sc, r); AK = a; setInk(1); return s; };
const HAIRC = { a: "#3e2818", b: "#7a4e2a", honey: "#eebc4a", sandy: "#c9a064", black: "#241c22", auburn: "#9a4424", grey: "#b4b4bc", perm: "#4e2c1c", roll: "#5c3622", wife: "#8a5830", man: "#4a3424", man2: "#2e2420", d1: "#6a3e22", d2: "#3a2a20" };
const rad = (d) => d * PI / 180;

// ---------------------------------------------------------------- hair, drawn as locks and strands
// a lock: a tapered tube along the axis + strand lines that follow it + one sheen strand (3 paths)
export function lock(axis, ws, col, seed, o = {}) {
  const d = smooth(axis, false, 14), N = d.length, hd = mix(col, "#0a0612", 0.45), hl = mix(col, "#ffffff", o.hl ?? 0.42), k = o.k ?? 5;
  const wAt = (u) => { const f = u * (ws.length - 1), i = Math.min(ws.length - 2, Math.floor(f)); return lerp(ws[i], ws[i + 1], f - i); };
  let dd = "", dh = "";
  for (let j = 0; j < k; j++) { const off = (j + 0.5) / k - 0.5 + (h2(seed, j) - 0.5) * 0.1, i0 = Math.floor(N * 0.12 * h2(seed, j, 2)), i1 = N - 1 - Math.floor(N * 0.12 * h2(seed, j, 3)); let p = "";
    for (let i = i0; i <= i1; i++) { const a = d[Math.max(0, i - 1)], b = d[Math.min(N - 1, i + 1)], L_ = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = wAt(i / (N - 1)) * off * 0.84; p += (i === i0 ? "M" : "L") + n(d[i][0] - (b[1] - a[1]) / L_ * w) + "," + n(d[i][1] + (b[0] - a[0]) / L_ * w); }
    if (j === (o.hlAt ?? 1)) dh += p; else dd += p; }
  return tube(axis, ws, col, { seed, w: o.w ?? 2.6 }) + `<path d="${dd}" fill="none" stroke="${hd}" stroke-width="${n(1.6 * AK)}" stroke-linecap="round" opacity="0.7"/><path d="${dh}" fill="none" stroke="${hl}" stroke-width="${n(2.6 * AK)}" stroke-linecap="round" opacity="0.85"/>`;
}
// a lock as REAL HAIR: a soft dark mass + many fine strands that follow the axis (each with its own slight wave), tips that
// thin out unevenly, a few flyaways, moon-lit strands. o.blunt "start" | "end" = that end is a clean scissor cut (all the
// strands stop together, the cut face catches the light); o.k strands, o.fly flyaways, o.moon 0..1, o.lw strand width
export function hairLock(axis, ws, col, seed, o = {}) {
  const d = smooth(axis, false, 14), N = d.length, K = o.k ?? 22, lw = (o.lw ?? 2.3) * AK, moon = o.moon ?? 0.6;
  const wAt = (u) => { const f = clamp(u) * (ws.length - 1), i = Math.min(ws.length - 2, Math.floor(f)); return lerp(ws[i], ws[i + 1], f - i); };
  const nr = (i) => { const a = d[Math.max(0, i - 1)], b = d[Math.min(N - 1, i + 1)], L_ = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / L_, (b[0] - a[0]) / L_]; };
  const cols = [mix(col, "#0a0612", 0.42), col, mix(col, "#ffffff", 0.2), mix(col, "#d4e0ff", 0.6)], P = ["", "", "", ""];
  for (let j = 0; j < K; j++) { const off = (j + 0.5) / K - 0.5 + (h2(seed, j) - 0.5) * 0.05, ph = h2(seed, j, 2) * 6.3, i0 = Math.floor(N * (o.blunt === "start" ? 0.01 : 0.1) * h2(seed, j, 3)), i1 = N - 1 - Math.floor(N * (o.blunt === "end" ? 0.012 : 0.2) * h2(seed, j, 4)), ci = moon > 0 && j % 7 === 3 ? 3 : [0, 1, 1, 2, 0, 1, 2][j % 7]; let p = "";
    for (let i = i0; i <= i1; i++) { const u = i / (N - 1), q = nr(i), w = wAt(u) * (off * 0.94 + 0.05 * Math.sin(u * 5 + ph)); p += (i === i0 ? "M" : "L") + n(d[i][0] + q[0] * w) + "," + n(d[i][1] + q[1] * w); }
    P[ci] += p; }
  let s = op_(tube(axis, ws.map((w) => w * 0.84), mix(col, "#0a0612", 0.3), { line: false }), 0.92);
  P.forEach((p, i) => { if (p) s += `<path d="${p}" fill="none" stroke="${cols[i]}" stroke-width="${n(i === 3 ? lw * 1.15 : lw)}" stroke-linecap="round" stroke-linejoin="round" opacity="${i === 3 ? n(0.5 + 0.5 * moon) : 0.95}"/>`; });
  for (let f = 0; f < (o.fly ?? 3); f++) { const i = Math.floor(N * (0.18 + 0.5 * h2(seed, f, 9))), j = Math.min(N - 1, i + Math.floor(N * 0.14)), k = Math.min(N - 1, i + Math.floor(N * 0.3)), sd = f % 2 ? 1 : -1, r = h2(seed, f, 10), q0 = nr(i), q1 = nr(j), q2 = nr(k), w0 = wAt(i / N) * 0.42, w1 = wAt(j / N) * 0.6 + 14 + 22 * r, w2 = wAt(k / N) * 0.6 + 30 + 50 * r;
    s += `<path d="M${n(d[i][0] + q0[0] * w0 * sd)},${n(d[i][1] + q0[1] * w0 * sd)}Q${n(d[j][0] + q1[0] * w1 * sd)},${n(d[j][1] + q1[1] * w1 * sd)} ${n(d[k][0] + q2[0] * w2 * sd)},${n(d[k][1] + q2[1] * w2 * sd)}" fill="none" stroke="${cols[f % 2 ? 2 : 1]}" stroke-width="${n(lw * 0.7)}" stroke-linecap="round" opacity="0.85"/>`; }
  if (o.blunt) { const e = o.blunt === "start" ? 0 : N - 1, q = nr(e), w = wAt(e / (N - 1)) * 0.47; s += `<path d="M${n(d[e][0] - q[0] * w)},${n(d[e][1] - q[1] * w)}L${n(d[e][0] + q[0] * w)},${n(d[e][1] + q[1] * w)}" stroke="${mix(col, "#eef4ff", 0.6)}" stroke-width="${n(lw * 1.5)}" stroke-linecap="round" fill="none"/>`; }
  return s;
}
// a plait: leaf links leaning left / right down the axis (the top link over the next), a tie + a loose tuft at the end
export function braid(axis, w, col, seed, o = {}) {
  const d = smooth(axis, false, 10), N = d.length, hd = mix(col, "#0a0612", 0.5), hl = mix(col, "#ffffff", 0.34), L_ = [0];
  for (let i = 1; i < N; i++) L_[i] = L_[i - 1] + Math.hypot(d[i][0] - d[i - 1][0], d[i][1] - d[i - 1][1]);
  const T = L_[N - 1], st = w * 0.56, K = Math.max(3, Math.floor(T / st));
  const at = (len) => { let i = 1; while (i < N - 1 && L_[i] < len) i++; const f = clamp((len - L_[i - 1]) / ((L_[i] - L_[i - 1]) || 1)), a = d[i - 1], b = d[i], m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return { x: lerp(a[0], b[0], f), y: lerp(a[1], b[1], f), tx: (b[0] - a[0]) / m, ty: (b[1] - a[1]) / m }; };
  let s = "";
  // the loose tuft below the tie
  { const e = at(T), e0 = at(T - st * 0.4); s += lock(pp(e0.x, e0.y, e.x + e.tx * w * 0.5, e.y + e.ty * w * 0.5, e.x + e.tx * w * 1.25 + e.ty * w * 0.12, e.y + e.ty * w * 1.25 - e.tx * w * 0.12), [w * 0.42, w * 0.62, w * 0.12], col, seed + 90, { k: 5 }); }
  for (let k = K - 1; k >= 0; k--) { const P = at((k + 0.5) * T / K), sd = k % 2 ? 1 : -1, tw = w * (1 - 0.34 * k / K), rx = tw * 0.4, ry = T / K * 0.98, ca = Math.cos(sd * 0.5), sa = Math.sin(sd * 0.5);
    const map = (u, v) => { const x = u * ca - v * sa + sd * tw * 0.17, y = u * sa + v * ca; return [P.x - P.ty * x + P.tx * y, P.y + P.tx * x + P.ty * y]; };
    s += shape(ell(0, 0, rx, ry, 10).map(([u, v]) => map(u, v)), col, { seed: seed + k, w: 2.4 });
    s += ink([map(-rx * 0.45, -ry * 0.6), map(-rx * 0.5, 0), map(-rx * 0.3, ry * 0.7)], { w: 1.8, col: hd, op: 0.75 }) + ink([map(rx * 0.5, -ry * 0.5), map(rx * 0.55, 0.1 * ry), map(rx * 0.3, ry * 0.7)], { w: 1.8, col: hd, op: 0.75 }) + ink([map(0, -ry * 0.62), map(sd * rx * 0.1, 0), map(0, ry * 0.5)], { w: 2.4, col: hl, op: 0.85 }); }
  { const e = at(T - st * 0.2); s += shape(ell(e.x, e.y, w * 0.3, w * 0.13, 8).map(([x, y]) => { const u = x - e.x, v = y - e.y; return [e.x - e.ty * u + e.tx * v, e.y + e.tx * u + e.ty * v]; }), o.tie || "#f4f1e8", { seed: seed + 95, w: 2 }); }
  return s;
}
// a ringlet: a corkscrew of stacked coils (the top coil over the next), a pointed tip. hot = THE CURL (brighter sheen)
export function ringlet(x, y, len, w, col, seed, sw = 0, hot = 0, turns = 0) {
  // a corkscrew: the dark inside of the spiral, then each front turn as a slanted band of strands (upper-left -> lower-right)
  const N = turns || Math.max(3, Math.round(len / (w * 0.62))), st = len / N, hd = mix(col, "#5a2c08", 0.5), hd2 = mix(col, "#3a1a06", 0.62), hl = mix(col, "#ffffff", 0.5 + 0.3 * hot); let s = "";
  const ax = (u) => x + sw * u * u, rw = (u) => w * 0.5 * (1 - 0.34 * u);
  s += tube([[ax(0), y + st * 0.2], [ax(0.5), y + len * 0.5], [ax(1), y + len - st * 0.2]], [w * 0.72, w * 0.6, w * 0.4], hd2, { seed: seed + 60, w: 2 });
  // the loose pointed tip, flicking out
  s += shape(pp(ax(1) - rw(1) * 0.7, y + len - st * 0.45, ax(1) + rw(1) * 0.8, y + len - st * 0.3, ax(1) + rw(1) * 0.9, y + len + st * 0.2, ax(1) + rw(1) * 0.1 + sw * 0.1, y + len + st * 0.7, ax(1) - rw(1) * 0.2, y + len + st * 0.1), col, { seed: seed + 50, w: 2.2 }) + ink(pp(ax(1) - rw(1) * 0.2, y + len - st * 0.2, ax(1) + rw(1) * 0.4, y + len + st * 0.1, ax(1) + rw(1) * 0.15 + sw * 0.1, y + len + st * 0.55), { w: 1.6, col: hd, op: 0.8 });
  for (let i = N - 1; i >= 0; i--) { const u = N > 1 ? i / (N - 1) : 0, cx = ax(u), cy = y + st * (i + 0.5), r = rw(u), j = (h2(seed, i) - 0.5) * st * 0.08;
    const P = (a, b) => [cx + a * r, cy + b * st + j];
    s += shape([P(-1.04, -0.5), P(-0.4, -0.5), P(0.5, -0.22), P(1.06, 0.06), P(1.1, 0.42), P(0.86, 0.6), P(0.2, 0.36), P(-0.6, 0.12), P(-1.1, 0.02), P(-1.16, -0.26)], col, { seed: seed + i, w: 2.4 });
    for (const [k, c_, w_, o_] of [[0.2, hd, 1.7, 0.75], [0.62, hd, 1.7, 0.7], [0.82, hd, 1.4, 0.5], [0.4, hl, 2.8 + hot * 1.6, 0.95]]) s += ink([P(-1.0, lerp(-0.44, -0.04, k)), P(-0.3, lerp(-0.44, 0.14, k)), P(0.45, lerp(-0.18, 0.38, k)), P(0.98, lerp(0.1, 0.5, k))], { w: w_, col: c_, op: o_, taper: 0.12 }); }
  // the root: the lock gathers at the top
  s += shape(pp(ax(0) - w * 0.42, y - st * 0.1, ax(0), y - st * 0.34, ax(0) + w * 0.42, y - st * 0.1, ax(0) + w * 0.3, y + st * 0.16, ax(0) - w * 0.36, y + st * 0.08), col, { seed: seed + 70, w: 2.2 }) + ink(pp(ax(0) - w * 0.2, y - st * 0.2, ax(0) - w * 0.1, y + st * 0.06), { w: 1.5, col: hd, op: 0.7 }) + ink(pp(ax(0) + w * 0.12, y - st * 0.22, ax(0) + w * 0.16, y + st * 0.08), { w: 1.5, col: hd, op: 0.7 });
  return s;
}
// a small flat curl (perm / pin curls): a disc with a spiral and a sheen tick
const curlDot = (x, y, r, col, seed, w = 2) => shape(ell(x, y, r, r * 0.94, 9), col, { seed, w }) + ink(pp(x - r * 0.55, y + r * 0.1, x - r * 0.1, y + r * 0.5, x + r * 0.45, y + r * 0.1, x + r * 0.1, y - r * 0.3, x - r * 0.12, y - r * 0.02), { w: 1.6, col: mix(col, "#000000", 0.45), op: 0.8, taper: 0.1 }) + ink(pp(x - r * 0.5, y - r * 0.45, x, y - r * 0.68, x + r * 0.4, y - r * 0.5), { w: 2, col: mix(col, "#ffffff", 0.5), op: 0.85 });
const cap = (hw, hh, col, seed, o = {}) => { const sd = o.side ?? -0.02, p = o.part ?? 0.3, lo = o.lo ?? 0.62;
  return shape(pp(-hw * 1.03, hh * sd, -hw * 1.04, -hh * 0.62, -hw * 0.62, -hh * 1.07, 0, -hh * 1.15, hw * 0.62, -hh * 1.07, hw * 1.04, -hh * 0.62, hw * 1.03, hh * sd, hw * 0.88, -hh * 0.44, hw * p, -hh * (lo + 0.08), -hw * 0.15, -hh * lo, -hw * 0.86, -hh * 0.42), col, { seed, jit: 1.5, w: 3.2 })
    + strands((u) => pp(-hw * 0.8 + u * hw * 1.5, -hh * 1.02, -hw * 0.75 + u * hw * 1.55 + 6, -hh * (lo + 0.05)), mix(col, "#000000", 0.38), seed + 5, o.k ?? 7) + sheen(hw, hh, col, seed + 6, -0.92); };

// ---------------------------------------------------------------- HEADS (centre 0,0; chin at +hh; the rig pivots them on the chin)
// one builder, a style per person. e as in faceF (+ back, sway). c.cut (girl B's bob cut short on one side), c.curl
// (false = THE CURL gone), c.chunk (Mrs Taylor: a chunk of curls missing above the ear), c.wrinkle (nose wrinkle 0..1)
const HEADC = {
  barber: { seed: 60000, hw: 70, hh: 78, style: "shadow", hair: "#1c1a30", jaw: 0.9 },
  girlA: { seed: 60100, hw: 52, hh: 66, style: "braid", hair: HAIRC.a, jaw: 0.78, blush: 1, bags: 0, lashes: 3, iris: "#5a3a26", freckles: 1 },
  girlB: { seed: 60200, hw: 52, hh: 66, style: "bob", hair: HAIRC.b, jaw: 0.8, blush: 1, bags: 0, lashes: 2, iris: "#4a5a3a" },
  nun: { seed: 60300, hw: 54, hh: 72, style: "nun", hair: "#17141c", jaw: 0.8, bags: 1, lines: 1, lashes: 1, iris: "#5a6a7a" },
  mother: { seed: 60400, hw: 54, hh: 72, style: "roll", hair: HAIRC.roll, jaw: 0.8, blush: 1, bags: 1, lashes: 3, iris: "#5a4a30" },
  twinG: { seed: 60500, hw: 50, hh: 60, style: "ringlets", hair: HAIRC.honey, jaw: 0.84, blush: 1, bags: 0, lashes: 3, iris: "#4a6a8a", curl: true },
  twinB: { seed: 60600, hw: 50, hh: 60, style: "short", hair: HAIRC.sandy, jaw: 0.84, blush: 1, bags: 0, iris: "#4a6a8a", freckles: 1, tuft: 1 },
  husband: { seed: 60700, hw: 60, hh: 80, style: "short", hair: HAIRC.man2, jaw: 0.86, bags: 1, lines: 1, stub: 1, iris: "#4a4a3a" },
  wife: { seed: 60800, hw: 54, hh: 72, style: "pincurls", hair: HAIRC.wife, jaw: 0.8, blush: 1, bags: 0, lashes: 3, iris: "#5a4a30" },
  man1: { seed: 60900, hw: 62, hh: 82, style: "fedora", hair: HAIRC.man, jaw: 0.88, bags: 2, lines: 1, stub: 1, hat: "#5a4a3a" },
  man2: { seed: 61000, hw: 60, hh: 80, style: "short", hair: HAIRC.man2, jaw: 0.86, bags: 1, lines: 1, mous: 1 },
  man3: { seed: 61100, hw: 62, hh: 80, style: "short", hair: HAIRC.grey, jaw: 0.9, bags: 2, lines: 1, stub: 1, lo: 0.8 },
  taylor: { seed: 61200, hw: 54, hh: 72, style: "perm", hair: HAIRC.perm, jaw: 0.8, blush: 1, bags: 0, lashes: 3, iris: "#4a5a4a" },
  mrTaylor: { seed: 61300, hw: 60, hh: 80, style: "short", hair: HAIRC.d1, jaw: 0.86, bags: 1, lines: 1, part: -0.3 },
  dau1: { seed: 61400, hw: 50, hh: 63, style: "bob", hair: HAIRC.d1, jaw: 0.82, blush: 1, bags: 0, lashes: 2, iris: "#4a5a4a" },
  dau2: { seed: 61500, hw: 52, hh: 66, style: "braid", hair: HAIRC.d2, jaw: 0.8, blush: 1, bags: 0, lashes: 2, iris: "#4a5a4a", two: 1 },
  police1: { seed: 61600, hw: 62, hh: 80, style: "brim", hair: HAIRC.man, jaw: 0.9, bags: 1, lines: 1, mous: 1, hat: "#b8a070" },
  police2: { seed: 61700, hw: 60, hh: 80, style: "cap", hair: HAIRC.man2, jaw: 0.86, bags: 1, hat: "#8a7850" },
  dolan: { seed: 61800, hw: 55, hh: 82, style: "grey", hair: HAIRC.grey, jaw: 0.72, bags: 2, lines: 1, iris: "#6a7a8a", glasses: 1, lo: 0.82 },
  kid: { seed: 61900, hw: 50, hh: 60, style: "short", hair: HAIRC.man, jaw: 0.84, blush: 1, bags: 0, tuft: 1 },
};
export function head(kind, e = {}, x = {}) {
  const c = { ...HEADC[kind], ...x }, { hw, hh, seed, hair } = c, sk = c.sk || SK, sw = (e.sway || 0), hd = mix(hair, "#000000", 0.38); let h = "";
  const st = c.style;
  if (st === "shadow") {   // THE BARBER: never a face. A dark head, cropped hair, an ear and the jaw line caught by the moon
    const D = "#272a52", D2 = "#1d1f40";
    h += headBase(hw, hh, D, seed, { jaw: c.jaw }).replace(new RegExp(mix(D, "#8a4a60", 0.3), "g"), D2);
    h += shape(pp(-hw * 1.03, -hh * 0.1, -hw * 1.04, -hh * 0.62, -hw * 0.62, -hh * 1.07, 0, -hh * 1.14, hw * 0.62, -hh * 1.07, hw * 1.04, -hh * 0.62, hw * 1.03, -hh * 0.1, hw * 0.86, -hh * 0.5, 0, -hh * 0.66, -hw * 0.86, -hh * 0.5), hair, { seed: seed + 3, jit: 1.5, w: 3.2 });
    if (!e.back) h += op_(shape(pp(-hw * 0.8, -hh * 0.5, 0, -hh * 0.62, hw * 0.8, -hh * 0.5, hw * 0.74, hh * 0.3, 0, hh * 0.5, -hw * 0.74, hh * 0.3), "#14152e", { line: false }), 0.6);
    else h += shape(pp(-hw * 1.03, -hh * 0.1, -hw * 0.9, hh * 0.5, 0, hh * 0.62, hw * 0.9, hh * 0.5, hw * 1.03, -hh * 0.1, 0, -hh * 0.5), hair, { seed: seed + 4, w: 3 });
    // the rim of moonlight: ear + jaw on one side only
    h += ink(pp(-hw * 1.1, -hh * 0.12, -hw * 1.16, hh * 0.02, -hw * 1.08, hh * 0.18), { w: 3, col: "#9fb4ea", op: 0.9 }) + ink(pp(-hw * 0.98, hh * 0.2, -hw * 0.8, hh * 0.56, -hw * 0.5, hh * 0.92), { w: 3, col: "#8aa0dc", op: 0.75 }) + ink(pp(-hw * 0.9, -hh * 0.8, -hw * 0.6, -hh * 1.02, -hw * 0.2, -hh * 1.1), { w: 2.4, col: "#6a80c4", op: 0.6 });
    return h;
  }
  // ---- behind the skull
  if (st === "braid") { h += shape(pp(-hw * 1.1, hh * 0.5, -hw * 1.12, -hh * 0.55, -hw * 0.6, -hh * 1.1, 0, -hh * 1.17, hw * 0.6, -hh * 1.1, hw * 1.12, -hh * 0.55, hw * 1.1, hh * 0.5, 0, hh * 0.7), mix(hair, "#000000", 0.15), { seed, jit: 2, w: 3.2 });
    if (!e.back && !c.noBraid) for (const sd of c.two ? [-1, 1] : [1]) h += braid(pp(sd * hw * 0.92, hh * 0.25, sd * hw * 1.08 + sw * 2, hh * 1.2, sd * hw * 0.9 + sw * 5, hh * 2.3, sd * hw * 0.82 + sw * 8, hh * (c.two ? 2.9 : 3.5)), hw * (c.two ? 0.5 : 0.6), hair, seed + 30 + sd, { tie: c.two ? "#e86a7a" : "#f4f1e8" }); }
  if (st === "bob") h += shape(pp(-hw * 1.26, hh * (c.cut ? 0.05 : 0.66), -hw * 1.24, -hh * 0.4, -hw * 0.7, -hh * 1.1, 0, -hh * 1.18, hw * 0.7, -hh * 1.1, hw * 1.24, -hh * 0.4, hw * 1.26, hh * 0.66, hw * 0.7, hh * 0.72, 0, hh * 0.5, -hw * 0.7, hh * (c.cut ? 0.2 : 0.72)), mix(hair, "#000000", 0.12), { seed, jit: 1.5, w: 3.2 });
  if (st === "ringlets") for (const [fx, len, k] of [[-1.12, 1.5, 0], [-0.78, 1.75, 1], [0.8, 1.75, 2], [1.14, 1.5, 3], [-0.3, 1.6, 4], [0.34, 1.6, 5]]) { if (!c.curl && k >= 2 && k <= 3) continue; h += ringlet(fx * hw + sw * 2, -hh * 0.35, hh * (k >= 2 && k <= 3 ? len * 0.8 : len), hw * 0.46, mix(hair, "#7a4a10", 0.36), seed + 40 + k * 9, sw * 4); }
  if (st === "roll") h += shape(pp(-hw * 1.14, hh * 0.3, -hw * 1.12, -hh * 0.5, -hw * 0.6, -hh * 1.08, 0, -hh * 1.15, hw * 0.6, -hh * 1.08, hw * 1.12, -hh * 0.5, hw * 1.14, hh * 0.3, hw * 0.8, hh * 0.62, 0, hh * 0.5, -hw * 0.8, hh * 0.62), mix(hair, "#000000", 0.14), { seed, jit: 1.5, w: 3.2 }) + [-1, 1].map((sd) => curlDot(sd * hw * 1.02, hh * 0.42, hw * 0.24, hair, seed + 3 + sd, 2.4)).join("");
  if (st === "pincurls") h += shape(pp(-hw * 1.14, hh * 0.2, -hw * 1.12, -hh * 0.5, -hw * 0.6, -hh * 1.1, 0, -hh * 1.17, hw * 0.6, -hh * 1.1, hw * 1.12, -hh * 0.5, hw * 1.14, hh * 0.2, 0, hh * 0.4), mix(hair, "#000000", 0.14), { seed, jit: 1.5, w: 3.2 });
  const permPts = () => { const P = []; for (let i = 0; i < 22; i++) { const a = PI * (0.86 + 1.28 * i / 21), notch = c.chunk && i >= 14 && i <= 19 ? (i === 14 || i === 19 ? 0.8 : 0.6) : 1, rr = (1.36 + 0.07 * (i % 2)) * notch; P.push([Math.cos(a) * hw * rr, -hh * 0.18 + Math.sin(a) * hh * rr * 0.9]); } return P; };
  if (st === "perm") h += shape(permPts().concat([[hw * 0.9, hh * 0.5], [0, hh * 0.4], [-hw * 0.9, hh * 0.5]]), mix(hair, "#000000", 0.18), { seed, jit: 1.5, w: 3.2 });
  if (st === "nun") h += shape(pp(-hw * 1.5, hh * 2.3, -hw * 1.42, hh * 0.2, -hw * 1.2, -hh * 0.8, -hw * 0.5, -hh * 1.3, 0, -hh * 1.36, hw * 0.5, -hh * 1.3, hw * 1.2, -hh * 0.8, hw * 1.42, hh * 0.2, hw * 1.5 + sw * 3, hh * 2.3, 0, hh * 2.0), hair, { seed, jit: 2, w: 3.4 }) + strands((u) => pp((u < 0.5 ? -1 : 1) * hw * (1.22 + 0.1 * (u * 2 % 1)), -hh * 0.2, (u < 0.5 ? -1 : 1) * hw * (1.3 + 0.12 * (u * 2 % 1)) + sw * 2, hh * 2.1), "#3a3648", seed + 2, 4);
  h += headBase(hw, hh, sk, seed + 1, { jaw: c.jaw, bones: !!c.lines });
  if (e.back) {
    if (st === "nun") return h + shape(pp(-hw * 1.5, hh * 2.3, -hw * 1.42, hh * 0.2, -hw * 1.2, -hh * 0.8, -hw * 0.5, -hh * 1.3, 0, -hh * 1.36, hw * 0.5, -hh * 1.3, hw * 1.2, -hh * 0.8, hw * 1.42, hh * 0.2, hw * 1.5, hh * 2.3), hair, { seed, jit: 2, w: 3.4 }) + strands((u) => pp(-hw + u * hw * 2, -hh * 1.0, -hw * 1.2 + u * hw * 2.4, hh * 2.1), "#3a3648", seed + 2, 6);
    h += backEars(hw, hh, seed + 7) + hairBack(hw, hh, hair, seed + 5, st === "short" || st === "grey" || st === "fedora" || st === "cap" || st === "brim" ? 0.74 : 1.0);
    if (st === "braid") h += braid(pp(0, hh * 0.4, sw * 3, hh * 1.6, sw * 8, hh * 3.3), hw * 0.62, hair, seed + 31);
    if (st === "ringlets") for (let i = 0; i < 5; i++) h += ringlet((i - 2) * hw * 0.5 + sw * 2, -hh * 0.2, hh * 1.5, hw * 0.46, hair, seed + 40 + i * 9, sw * 4);
    if (st === "perm") { const r_ = rng(seed + 9); for (let i = 0; i < 26; i++) h += curlDot((r_() - 0.5) * hw * 2.3, -hh * 1.1 + r_() * hh * 1.7, hw * 0.2, hair, seed + 100 + i, 1.8); }
    if (st === "fedora" || st === "brim" || st === "cap") h += hat(c, hw, hh, seed, true);
    return h;
  }
  if (c.stub) h += op_(shape(pp(-hw * 0.8, hh * 0.3, -hw * 0.5, hh * 0.9, 0, hh * 1.02, hw * 0.5, hh * 0.9, hw * 0.8, hh * 0.3, hw * 0.5, hh * 0.6, 0, hh * 0.72, -hw * 0.5, hh * 0.6), "#6a6a88", { line: false }), 0.16) + dots(-hw * 0.78, hh * 0.32, hw * 1.56, hh * 0.62, 90, { seed: seed + 40, col: "#5a4a48", r0: 0.75, op: 0.5, inside: (x_, y_) => Math.abs(x_) / (hw * 0.82) + Math.max(0, y_ - hh * 0.6) / (hh * 0.45) < 1 && !(Math.abs(x_) < hw * 0.3 && y_ < hh * 0.75) });
  h += faceF(e, hw, hh, seed + 10, { hero: !!c.hero, blush: !!c.blush, bags: c.bags ?? 1, lashes: c.lashes || 0, iris: c.iris, lines: !!c.lines, browW: c.lashes ? 3.4 : 5, browCol: c.lashes ? mix(hair, "#1a1014", 0.55) : undefined, lip: c.lashes ? mix(sk, "#c8586a", 0.45) : mix(sk, "#a04a4a", 0.3), my: c.lines ? hh * 0.64 : undefined });
  if (c.freckles) h += dots(-hw * 0.62, hh * 0.1, hw * 1.24, hh * 0.18, 16, { seed: seed + 11, col: "#b87050", r0: 1.3, op: 0.65 });
  if (c.wrinkle) { const k = c.wrinkle; for (const sd of [-1, 1]) h += fine(pp(sd * hw * 0.1, hh * 0.1, sd * hw * 0.17, hh * 0.16), { w: 1.8, op: 0.75 * k }) + fine(pp(sd * hw * 0.08, hh * 0.02, sd * hw * 0.16, hh * 0.06), { w: 1.6, op: 0.6 * k }) + fine(pp(sd * hw * 0.2, hh * 0.3, sd * hw * 0.33, hh * 0.44), { w: 1.8, op: 0.6 * k }); h += fine(pp(-hw * 0.1, -hh * 0.3, 0, -hh * 0.26, hw * 0.1, -hh * 0.3), { w: 1.6, op: 0.6 * k }); }
  if (c.mous) h += shape(pp(-hw * 0.42, hh * 0.56, -hw * 0.12, hh * 0.42, 0, hh * 0.46, hw * 0.12, hh * 0.42, hw * 0.42, hh * 0.56, hw * 0.28, hh * 0.61, 0, hh * 0.54, -hw * 0.28, hh * 0.61), hair, { seed: seed + 32, w: 2.4 });
  // ---- over the face
  if (st === "braid") { h += cap(hw, hh, hair, seed + 4, { part: 0.02, lo: 0.6, side: 0.12 }) + fine(pp(0, -hh * 1.12, hw * 0.02, -hh * 0.68), { w: 1.8, col: hd }); for (const sd of [-1, 1]) h += strands((u) => pp(sd * hw * (0.1 + u * 0.3), -hh * (0.98 - u * 0.1), sd * hw * (0.7 + u * 0.3), -hh * (0.6 - u * 0.3), sd * hw * 1.02, hh * 0.1), hd, seed + 20 + sd, 4); }
  if (st === "bob") { h += shape(pp(-hw * 1.2, hh * (c.cut ? 0.02 : 0.6), -hw * 1.2, -hh * 0.5, -hw * 0.62, -hh * 1.09, 0, -hh * 1.16, hw * 0.62, -hh * 1.09, hw * 1.2, -hh * 0.5, hw * 1.2, hh * 0.6, hw * 0.92, hh * 0.56, hw * 0.9, -hh * 0.3, hw * 0.5, -hh * 0.4, 0, -hh * 0.36, -hw * 0.5, -hh * 0.4, -hw * 0.9, -hh * 0.3, -hw * 0.92, hh * (c.cut ? 0.0 : 0.56)), hair, { seed: seed + 4, jit: 1.2, w: 3.2 });
    h += strands((u) => pp(-hw * 0.85 + u * hw * 1.7, -hh * 1.02, -hw * 0.8 + u * hw * 1.6, -hh * 0.42), hd, seed + 20, 9) + strands((u) => pp(hw * (0.95 + u * 0.2), -hh * 0.4, hw * (0.96 + u * 0.2), hh * 0.5), hd, seed + 22, 3) + strands((u) => pp(-hw * (0.95 + u * 0.2), -hh * 0.4, -hw * (0.96 + u * 0.2), hh * (c.cut ? -0.04 : 0.5)), hd, seed + 23, 3) + sheen(hw, hh, hair, seed + 6, -0.9);
    if (c.cut && c.lift) { const lf = c.lift, ax = pp(-hw * 1.04, -hh * 0.16, -hw * (1.3 + 0.2 * lf), -hh * (0.14 + 0.1 * lf), -hw * (1.5 + 0.42 * lf), -hh * (0.1 + 0.34 * lf)); h += tube(ax, [hw * 0.36, hw * 0.34, hw * 0.3], hair, { seed: seed + 26, w: 2.6 }) + ink(pp(ax[2][0] - hw * 0.02, ax[2][1] - hw * 0.17, ax[2][0] + hw * 0.04, ax[2][1] + hw * 0.17), { w: 4, col: mix(hair, "#ffffff", 0.6) }) + strands((u_) => [[ax[0][0], ax[0][1] + (u_ - 0.5) * hw * 0.28], [ax[1][0], ax[1][1] + (u_ - 0.5) * hw * 0.26], [ax[2][0] + hw * 0.02, ax[2][1] + (u_ - 0.5) * hw * 0.22]], hd, seed + 27, 4); }   // FIX 6: the blunt cut end, held out clear of her cheek
    if (c.cut) { h += ink(pp(-hw * 1.24, hh * 0.03, -hw * 1.06, hh * 0.0, -hw * 0.9, hh * 0.02), { w: 3.4 }); for (let i = 0; i < 5; i++) h += ink(pp(-hw * (1.2 - i * 0.07), hh * 0.02, -hw * (1.22 - i * 0.07), hh * (0.1 + 0.05 * (i % 2))), { w: 1.6, col: hair }); } }
  if (st === "ringlets") { h += cap(hw, hh, hair, seed + 4, { part: 0.0, lo: 0.6, side: -0.2 }); for (let i = 0; i < 5; i++) h += curlDot((i - 2) * hw * 0.36, -hh * (0.6 + 0.06 * (i % 2)), hw * 0.2, hair, seed + 60 + i, 2);
    h += ringlet(-hw * 1.0 + sw * 2, -hh * 0.42, hh * 1.25, hw * 0.44, mix(hair, "#7a4a10", 0.26), seed + 70, sw * 4);
    // THE CURL: one bright ringlet over her left ear (the PLANT). Gone = a blunt stub of cut hair, her ear showing
    if (c.curl) h += theCurl(hw * 1.04 + sw * 3, -hh * 0.44, hh * 1.9, hw * 0.6, sw * 5); else { h += shape(ell(hw * 1.05, hh * 0.04, hw * 0.15, hh * 0.2, 10), sk, { seed: seed + 74, w: 2.4 }) + fine(pp(hw * 1.02, -hh * 0.06, hw * 1.1, hh * 0.02, hw * 1.04, hh * 0.12), { w: 1.6, col: mix(sk, "#8a4a60", 0.5) }) + shape(pp(hw * 0.8, -hh * 0.56, hw * 1.2, -hh * 0.5, hw * 1.26, -hh * 0.2, hw * 0.88, -hh * 0.2), mix(hair, "#7a4a10", 0.2), { seed: seed + 75, w: 2.6 }) + ink(pp(hw * 0.88, -hh * 0.19, hw * 1.26, -hh * 0.19), { w: 3, col: mix(hair, "#ffffff", 0.5) }); for (let i = 0; i < 7; i++) h += ink(pp(hw * (0.9 + i * 0.055), -hh * 0.2, hw * (0.9 + i * 0.06), -hh * (0.1 + 0.04 * (i % 2))), { w: 1.8, col: hair }); } }
  if (st === "short" || st === "fedora" || st === "cap" || st === "brim") { h += cap(hw, hh, hair, seed + 4, { part: c.part ?? 0.3, lo: c.lo ?? 0.62 }); if (c.tuft) h += lock(pp(-hw * 0.1, -hh * 1.08, hw * 0.1, -hh * 1.34, hw * 0.34 + sw * 3, -hh * 1.3), [hw * 0.3, hw * 0.22, 4], hair, seed + 8, { k: 3 }) + lock(pp(-hw * 0.5, -hh * 0.7, -hw * 0.2, -hh * 0.5, hw * 0.1, -hh * 0.56), [hw * 0.26, hw * 0.2, 4], hair, seed + 9, { k: 3 }); }
  if (st === "roll") { h += cap(hw, hh, hair, seed + 4, { part: 0.0, lo: 0.6 }); for (const sd of [-1, 1]) { const cx = sd * hw * 0.48, cy = -hh * 0.98, rx = hw * 0.5, ry = hh * 0.3;
      h += shape(ell(cx, cy, rx, ry, 12), hair, { seed: seed + 50 + sd, w: 3 }) + ink(pp(cx - sd * rx * 0.7, cy + ry * 0.1, cx - sd * rx * 0.2, cy + ry * 0.6, cx + sd * rx * 0.5, cy + ry * 0.2, cx + sd * rx * 0.3, cy - ry * 0.3, cx - sd * rx * 0.1, cy - ry * 0.1), { w: 2, col: hd, taper: 0.1 }) + ink(pp(cx - rx * 0.6, cy - ry * 0.5, cx, cy - ry * 0.78, cx + rx * 0.6, cy - ry * 0.5), { w: 2.8, col: mix(hair, "#ffffff", 0.45), op: 0.85 }); } }
  if (st === "pincurls") { h += cap(hw, hh, hair, seed + 4, { part: 0.0, lo: 0.62 }); for (let i = 0; i < 7; i++) { const a = PI * (1.06 + 0.88 * i / 6), x_ = Math.cos(a) * hw * 0.98, y_ = -hh * 0.3 + Math.sin(a) * hh * 0.7; h += curlDot(x_, y_, hw * 0.2, hair, seed + 60 + i, 2) + ink(pp(x_ - hw * 0.12, y_ + hw * 0.04, x_ + hw * 0.14, y_ - hw * 0.02), { w: 1.6, col: "#2a2a34" }); }
    for (let i = 0; i < 4; i++) h += curlDot((i - 1.5) * hw * 0.4, -hh * 1.0, hw * 0.19, hair, seed + 70 + i, 2); }
  if (st === "perm") { const P = permPts(); for (let i = 0; i < P.length; i++) { if (c.chunk && i >= 14 && i <= 19) continue; h += curlDot(P[i][0] * 0.88, P[i][1] * 0.88 - hh * 0.02, hw * 0.2, hair, seed + 100 + i, 2); }
    for (let i = 0; i < 9; i++) { const a = PI * (1.12 + 0.76 * i / 8); if (c.chunk && i >= 5 && i <= 8) continue; h += curlDot(Math.cos(a) * hw * 0.74, -hh * 0.28 + Math.sin(a) * hh * 0.62, hw * 0.19, mix(hair, "#ffffff", 0.06), seed + 130 + i, 2); }
    for (let i = 0; i < 4; i++) h += curlDot((i - 1.5) * hw * 0.34, -hh * 0.98, hw * 0.18, mix(hair, "#ffffff", 0.08), seed + 150 + i, 2);
    // the missing chunk: blunt, short cut ends above her left ear
    if (c.chunk) { h += shape(pp(hw * 0.5, -hh * 0.9, hw * 0.86, -hh * 0.74, hw * 1.06, -hh * 0.44, hw * 1.08, -hh * 0.06, hw * 0.94, -hh * 0.04, hw * 0.84, -hh * 0.34, hw * 0.62, -hh * 0.6), mix(hair, "#000000", 0.42), { seed: seed + 160, w: 2.6 }) + ink(pp(hw * 0.5, -hh * 0.9, hw * 0.86, -hh * 0.74, hw * 1.06, -hh * 0.44, hw * 1.08, -hh * 0.06), { w: 3, col: mix(hair, "#ffffff", 0.55) }); for (let i = 0; i < 10; i++) h += ink(pp(hw * (0.56 + i * 0.05), -hh * (0.8 - i * 0.07), hw * (0.66 + i * 0.045), -hh * (0.9 - i * 0.08)), { w: 1.8, col: mix(hair, "#ffffff", 0.3) }); } }
  if (st === "grey") { h += cap(hw, hh, hair, seed + 4, { part: 0.1, lo: c.lo ?? 0.8, k: 9 }); for (const sd of [-1, 1]) h += ink(pp(sd * hw * 0.98, -hh * 0.5, sd * hw * 0.96, -hh * 0.1), { w: 4, col: "#d8d8e0", op: 0.8 }); h += fine(pp(-hw * 0.4, -hh * 0.52, 0, -hh * 0.56, hw * 0.4, -hh * 0.52), { w: 1.6 }) + fine(pp(-hw * 0.3, -hh * 0.42, 0, -hh * 0.45, hw * 0.3, -hh * 0.42), { w: 1.4 }); }
  if (st === "nun") { // the white coif round the face, the band over the brow, the black veil's front edge
    h += shape(pp(-hw * 1.2, hh * 1.2, -hw * 1.22, -hh * 0.3, -hw * 0.9, -hh * 1.0, 0, -hh * 1.22, hw * 0.9, -hh * 1.0, hw * 1.22, -hh * 0.3, hw * 1.2, hh * 1.2, hw * 0.7, hh * 1.3, hw * 0.78, hh * 0.56, hw * 0.92, -hh * 0.1, hw * 0.7, -hh * 0.56, 0, -hh * 0.66, -hw * 0.7, -hh * 0.56, -hw * 0.92, -hh * 0.1, -hw * 0.78, hh * 0.56, -hw * 0.7, hh * 1.3), "#f6f3ec", { seed: seed + 4, jit: 1.2, w: 3 });
    h += fine(pp(-hw * 0.86, -hh * 0.52, 0, -hh * 0.8, hw * 0.86, -hh * 0.52), { w: 1.8, col: "#b8b8cc" }) + fine(pp(-hw * 1.02, hh * 0.2, -hw * 0.98, hh * 0.9), { w: 1.6, col: "#b8b8cc" }) + fine(pp(hw * 1.02, hh * 0.2, hw * 0.98, hh * 0.9), { w: 1.6, col: "#b8b8cc" });
    h += shape(pp(-hw * 1.26, hh * 0.1, -hw * 1.2, -hh * 0.76, -hw * 0.5, -hh * 1.27, 0, -hh * 1.33, hw * 0.5, -hh * 1.27, hw * 1.2, -hh * 0.76, hw * 1.26, hh * 0.1, hw * 1.16, -hh * 0.4, hw * 0.86, -hh * 0.98, 0, -hh * 1.2, -hw * 0.86, -hh * 0.98, -hw * 1.16, -hh * 0.4), hair, { seed: seed + 5, jit: 1.2, w: 3.2 }); }
  if (st === "fedora" || st === "brim" || st === "cap") h += hat(c, hw, hh, seed, false);
  if (c.glasses) { for (const sd of [-1, 1]) { const ex = sd * hw * 0.37, ey = -hh * 0.06, r_ = hw * 0.3; h += `<circle cx="${n(ex)}" cy="${n(ey)}" r="${n(r_)}" fill="#dfeaff" opacity="${n(0.16 + 0.3 * (c.glint || 0))}"/>` + ink(ell(ex, ey, r_, r_, 14), { w: 3, col: "#5a5a66", closed: true, taper: 0 }) + ink(pp(ex - r_ * 0.5, ey - r_ * 0.45, ex - r_ * 0.1, ey - r_ * 0.7), { w: 2.4 + 2 * (c.glint || 0), col: "#ffffff", op: 0.9 }) + ink(pp(ex + sd * r_, ey - 2, sd * hw * 1.02, ey - hh * 0.04), { w: 2.4, col: "#5a5a66" }); }
    h += ink(pp(-hw * 0.07, -hh * 0.1, 0, -hh * 0.14, hw * 0.07, -hh * 0.1), { w: 2.6, col: "#5a5a66" }); }
  // hero close-ups: loose strands fallen over the forehead and temples, baby hairs at the hairline
  if (c.hero && st !== "nun" && st !== "grey") { const hl = mix(hair, "#ffffff", 0.35);
    for (const [x0, y0, x1, y1, x2, y2, k] of [[-0.3, -0.62, -0.5, -0.4, -0.36, -0.2, 0], [-0.1, -0.62, 0.0, -0.44, -0.16, -0.3, 1], [0.24, -0.62, 0.4, -0.42, 0.3, -0.26, 0], [0.5, -0.56, 0.64, -0.36, 0.56, -0.18, 1], [-0.84, -0.4, -0.94, -0.1, -0.82, 0.2, 0], [0.86, -0.4, 0.96, -0.06, 0.86, 0.16, 0], [-0.6, -0.56, -0.74, -0.38, -0.66, -0.24, 1]])
      h += tube(pp(x0 * hw + sw, y0 * hh, x1 * hw + sw * 2, y1 * hh, x2 * hw + sw * 3, y2 * hh), [hw * 0.034, hw * 0.028, hw * 0.006], k ? hl : mix(hair, "#ffffff", 0.08), { seed: seed + 400 + Math.round(x0 * 50), line: false });
    for (let i = 0; i < 12; i++) { const u = i / 11, x_ = lerp(-0.72, 0.72, u) * hw; h += fine(pp(x_, -hh * (0.6 + 0.04 * Math.sin(i * 2.3)), x_ + hw * 0.04 * Math.sin(i * 1.7), -hh * 0.5), { w: 1.1, col: hair, op: 0.6 }); } }
  return h;
}
function hat(c, hw, hh, seed, back) { const col = c.hat || "#5a4a3a", cd = mix(col, "#000000", 0.3); let h = "";
  if (c.style === "cap") { h += shape(pp(-hw * 1.08, -hh * 0.56, -hw * 1.2, -hh * 1.02, -hw * 0.7, -hh * 1.36, 0, -hh * 1.42, hw * 0.7, -hh * 1.36, hw * 1.2, -hh * 1.02, hw * 1.08, -hh * 0.56), col, { seed: seed + 80, w: 3.2 }) + poly(pp(-hw * 1.06, -hh * 0.74, hw * 1.06, -hh * 0.74, hw * 1.06, -hh * 0.54, -hw * 1.06, -hh * 0.54), cd, { seed: seed + 81, w: 2.4 });
    if (!back) h += shape(pp(-hw * 0.98, -hh * 0.56, hw * 0.98, -hh * 0.56, hw * 0.8, -hh * 0.36, 0, -hh * 0.3, -hw * 0.8, -hh * 0.36), "#1c1a22", { seed: seed + 82, w: 2.6 }) + shape(pp(0, -hh * 1.2, hw * 0.16, -hh * 1.06, hw * 0.1, -hh * 0.86, 0, -hh * 0.8, -hw * 0.1, -hh * 0.86, -hw * 0.16, -hh * 1.06), "#e3b84a", { seed: seed + 83, w: 2 }); return h; }
  const bw = c.style === "brim" ? 1.75 : 1.5;
  h += shape(ell(0, -hh * 0.58, hw * bw, hh * 0.2, 16), col, { seed: seed + 80, w: 3.2 }) + shape(pp(-hw * 0.98, -hh * 0.6, -hw * 0.92, -hh * 1.28, -hw * 0.4, -hh * 1.46, 0, -hh * (c.style === "brim" ? 1.52 : 1.36), hw * 0.4, -hh * 1.46, hw * 0.92, -hh * 1.28, hw * 0.98, -hh * 0.6, 0, -hh * 0.5), col, { seed: seed + 81, w: 3.2 });
  h += shape(pp(-hw * 0.98, -hh * 0.62, -hw * 0.96, -hh * 0.8, 0, -hh * 0.7, hw * 0.96, -hh * 0.8, hw * 0.98, -hh * 0.62, 0, -hh * 0.5), cd, { seed: seed + 82, w: 2.2 }) + fine(pp(-hw * 0.3, -hh * 1.4, 0, -hh * 1.1, hw * 0.1, -hh * 0.86), { w: 1.8, col: cd });
  if (!back) h += op_(shape(ell(0, -hh * 0.46, hw * 0.9, hh * 0.1, 10), "#2a1a30", { line: false }), 0.3) + (c.style === "brim" ? shape(pp(0, -hh * 0.98, hw * 0.13, -hh * 0.9, 0, -hh * 0.78, -hw * 0.13, -hh * 0.9), "#e3b84a", { seed: seed + 83, w: 1.8 }) : "");
  return h;
}
// THE CURL (design px: top at x, y; hangs len): honey-blond, 5 fat coils, the brightest sheen. The same call draws it in
// the bundle (S17), so it is the same curl.
// THE CURL (FIX 10): everywhere the same silhouette: 5 turns, 3.2 x as long as wide, honey-blond with a hot sheen, a loose
// flicked tip, and HER pale-blue ribbon tied at its root (the plant in S06, the payoff in the bundle S16b / S17)
export function theCurl(x, y, len, w, sw = 0) { const W_ = len / 3.2, rb = "#a9d2f6", rd = "#5f8fc4", k = W_ / 60; let s = ringlet(x, y, len, W_, BB.honey, 60577, sw, 1, 5);
  for (const sd of [-1, 1]) s += shape(pp(x, y - 6 * k, x + sd * 34 * k, y - 30 * k, x + sd * 46 * k, y - 4 * k, x + sd * 30 * k, y + 12 * k), rb, { seed: 60590 + sd, w: 2 }) + ink(pp(x + sd * 6 * k, y - 6 * k, x + sd * 30 * k, y - 12 * k), { w: 1.4, col: rd, op: 0.8 }) + shape(pp(x + sd * 2 * k, y, x + sd * 16 * k, y + 8 * k, x + sd * 22 * k, y + 40 * k, x + sd * 8 * k, y + 34 * k), rb, { seed: 60594 + sd, w: 1.8 });
  return s + shape(ell(x, y - 2 * k, 9 * k, 9 * k, 8), mix(rb, "#ffffff", 0.3), { seed: 60598, w: 1.8 }); }

// ---------------------------------------------------------------- THE CAST (cards; the rig = person() above)
const GOWN = "#f1eff0";
const lifeH = (kind, o = {}) => head(kind, lifeE(HEADC[kind].seed, o.e || {}, o, kind === "barber"), o.hx || {});
const mk = (kind, def, o, prop = "", front = "") => castP({ seed: HEADC[kind].seed + 500, hh: HEADC[kind].hh, hs: 1, neckW: 0.44, head: lifeH(kind, o), front: front || undefined, ...def }, { hand: def.hand, ...o, prop: prop + (o.prop || "") });
// a nightgown / dress skirt over the legs: waist -> shins, folds, a shadow side, a lace hem
function skirt(bw, legH, col, seed, o = {}) {
  const waist = -legH, hem = o.hem ?? -90, wd = bw * (o.flare ?? 0.8), cs = mix(col, "#3a3a7a", 0.32), cd = mix(col, "#1a1440", 0.5);
  let s = shape(pp(-bw * 0.5, waist - 40, bw * 0.5, waist - 40, bw * 0.58, waist + 50, wd, hem, wd * 0.5, hem + 8, 0, hem + 4, -wd * 0.5, hem + 8, -wd, hem, -bw * 0.58, waist + 50), col, { seed, w: 3.2 });
  s += op_(shape(pp(bw * 0.2, waist - 30, bw * 0.5, waist - 40, bw * 0.58, waist + 50, wd, hem, wd * 0.45, hem + 6, bw * 0.3, waist + 80), cs, { line: false }), 0.45);
  for (let i = -2; i <= 2; i++) s += fine(pp(i * bw * 0.17, waist + 10 + Math.abs(i) * 12, i * wd * 0.36, (waist + hem) / 2, i * wd * 0.42, hem - 8), { seed: seed + 3 + i, w: 1.8, col: cd, op: 0.5 });
  if (o.print) s += dots(-wd * 0.9, waist + 20, wd * 1.8, hem - waist - 30, 60, { seed: seed + 9, col: o.print, r0: 3.4, op: 0.8, inside: (x, y) => Math.abs(x) < lerp(bw * 0.52, wd * 0.94, (y - waist) / (hem - waist)) });
  if (o.lace !== false) { let d = ""; for (let x = -wd + 8; x < wd; x += 16) d += cp(x, hem + 3 + 5 * (1 - (x / wd) ** 2), 6.5); s += `<path d="${d}" fill="${mix(col, "#ffffff", 0.5)}" stroke="${cd}" stroke-width="${n(1.2 * AK)}" opacity="0.9"/>`; }
  return s;
}
// the same skirt, seated: the lap toward us (lighter), two knees under the cloth, the folds hanging from them to the hem
function skirtSit(bw, seat, col, seed, o = {}) {
  const w = -seat, hem = o.hem ?? -70, cs = mix(col, "#3a3a7a", 0.32), cd = mix(col, "#1a1440", 0.5), kn = w + 60;
  let s = shape(pp(-bw * 0.52, w - 40, bw * 0.52, w - 40, bw * 0.8, w + 10, bw * 0.86, kn, bw * 0.74, hem, bw * 0.3, hem + 8, 0, hem + 3, -bw * 0.3, hem + 8, -bw * 0.74, hem, -bw * 0.86, kn, -bw * 0.8, w + 10), col, { seed, w: 3.2 });
  s += op_(shape(pp(-bw * 0.84, kn, -bw * 0.5, kn + 16, 0, kn - 6, bw * 0.5, kn + 16, bw * 0.84, kn, bw * 0.74, hem, 0, hem + 3, -bw * 0.74, hem), cs, { line: false }), 0.5) + op_(shape(pp(-bw * 0.5, w - 30, bw * 0.5, w - 30, bw * 0.74, w + 16, bw * 0.5, kn - 4, 0, kn - 22, -bw * 0.5, kn - 4, -bw * 0.74, w + 16), "#ffffff", { line: false }), 0.22);
  s += ink(pp(-bw * 0.86, kn - 2, -bw * 0.52, kn + 18, -bw * 0.16, kn + 2, 0, kn - 8, bw * 0.16, kn + 2, bw * 0.52, kn + 18, bw * 0.86, kn - 2), { seed: seed + 1, w: 2.6, op: 0.8 }) + fine(pp(0, w, 0, kn - 10), { w: 1.8, col: cd, op: 0.4 });
  for (let i = -3; i <= 3; i++) s += fine(pp(i * bw * 0.24, kn + 14 - Math.abs(i) * 3, i * bw * 0.23, (kn + hem) / 2, i * bw * 0.22 + 4, hem - 6), { seed: seed + 3 + i, w: 1.8, col: cd, op: 0.5 });
  if (o.print) s += dots(-bw * 0.8, w - 20, bw * 1.6, hem - w + 10, 54, { seed: seed + 9, col: o.print, r0: 3.4, op: 0.8, inside: (x) => Math.abs(x) < bw * 0.72 });
  if (o.lace !== false) { let d = ""; for (let x = -bw * 0.72; x < bw * 0.72; x += 16) d += cp(x, hem + 5, 6.5); s += `<path d="${d}" fill="${mix(col, "#ffffff", 0.5)}" stroke="${cd}" stroke-width="${n(1.2 * AK)}" opacity="0.9"/>`; }
  return s;
}
const yoke = (bw, top, col, seed) => shape(pp(-bw * 0.3, top - 2, 0, top + 30, bw * 0.3, top - 2, bw * 0.36, top + 22, 0, top + 62, -bw * 0.36, top + 22), mix(col, "#ffffff", 0.4), { seed, w: 2.2 }) + [0, 1, 2].map((i) => `<circle cx="0" cy="${n(top + 76 + i * 26)}" r="4" fill="#d8d0e0" stroke="${PAL.ink}" stroke-width="${n(AK)}"/>`).join("") + dashRow(pp(-bw * 0.36, top + 24, 0, top + 64, bw * 0.36, top + 24), { seed: seed + 1, gap: 9, len: 5, col: "#c0b8d0", tw: 1.6, op: 0.8 });
const braces = (bw, top, waist, col = "#5a3a2a") => [-1, 1].map((sd) => poly(pp(sd * bw * 0.24, top + 2, sd * bw * 0.36, top + 2, sd * bw * 0.4, waist + 14, sd * bw * 0.28, waist + 14), col, { seed: 62000 + sd, w: 2 }) + poly(pp(sd * bw * 0.27, waist - 4, sd * bw * 0.41, waist - 4, sd * bw * 0.41, waist + 16, sd * bw * 0.27, waist + 16), BB.brass, { seed: 62003 + sd, w: 1.6 })).join("");
const gownP = (kind, dims, col = GOWN) => (o = {}) => { const [bw, bh, legH] = dims, st = o.pose === "sit", L = st ? legH * 0.62 : legH, top = -(L + bh), sd = HEADC[kind].seed + 700; return mk(kind, { bw, bh, legH, seat: legH * 0.62, top: col, topS: mix(col, "#5a5aa0", 0.3), legs: SK, shoe: mix(SK, "#ffffff", 0.12), collar: false }, o, (st ? skirtSit(bw, L, col, sd) : skirt(bw, legH, col, sd)) + (o.back ? "" : yoke(bw, top, col, sd + 20))); };
// THE BARBER: short + stocky, a white 1940s sweatshirt (ribbed crew neck, cuffs, hem), dark work trousers, sand on his
// work shoes, thick hands; his head is always in shadow (head("barber")), the neck too.
export const barber = (o = {}) => { const bw = 150, bh = 300, legH = 290, top = -(legH + bh), waist = -legH, c = BB.sweat, rb = mix(c, "#9aa0c8", 0.3), rd = mix(c, "#3a3a7a", 0.5);
  let p = shape(pp(-bw * 0.53, waist + 14, 0, waist + 22, bw * 0.53, waist + 14, bw * 0.5, waist + 56, 0, waist + 62, -bw * 0.5, waist + 56), rb, { seed: 60510, w: 2.8 }) + dashRow(pp(-bw * 0.5, waist + 36, 0, waist + 42, bw * 0.5, waist + 36), { seed: 60511, gap: 9, len: 30, col: rd, tw: 1.6, op: 0.6, jit: 0.05 });
  p += shape(ell(0, top + 4, bw * 0.3, 22, 12), rb, { seed: 60512, w: 2.8 }) + dashRow(ell(0, top + 4, bw * 0.24, 15, 12), { seed: 60513, gap: 8, len: 12, col: rd, tw: 1.6, op: 0.6 }) + shape(pp(-bw * 0.2, top - 46, -bw * 0.215, top - 6, -bw * 0.14, top + 12, 0, top + 17, bw * 0.14, top + 12, bw * 0.215, top - 6, bw * 0.2, top - 46), "#272a52", { seed: 60514, w: 2.6 }) + op_(shape(pp(-bw * 0.2, top - 44, -bw * 0.2, top - 22, 0, top - 14, bw * 0.2, top - 22, bw * 0.2, top - 44), "#14152e", { line: false }), 0.7) + ink(pp(-bw * 0.2, top - 40, -bw * 0.21, top - 8, -bw * 0.14, top + 9), { w: 2.4, col: "#8aa0dc", op: 0.7 });
  p += fine(pp(-bw * 0.4, top + bh * 0.5, -bw * 0.1, top + bh * 0.56, bw * 0.3, top + bh * 0.5), { w: 2, col: rd, op: 0.5 }) + fine(pp(-bw * 0.3, top + bh * 0.72, 0, top + bh * 0.78, bw * 0.4, top + bh * 0.7), { w: 2, col: rd, op: 0.5 }) + fine(pp(-bw * 0.2, top + bh * 0.3, bw * 0.2, top + bh * 0.33), { w: 1.8, col: rd, op: 0.4 });
  p += dots(-bw * 0.6, -44, bw * 1.2, 44, 46, { seed: 60515, col: BB.sand, r0: 2.6, op: 0.9 });
  return mk("barber", { bw, bh, legH, seat: 190, top: c, topS: BB.sweatS, legs: "#2e2c40", shoe: "#3e2e26", collar: false, hand: 0.25, thick: 1.2, neckSk: "#272a52", neckW: 0.52, sk: "#d8a488" }, o, p); };
export const girlA = gownP("girlA", [84, 240, 290]);
export const girlB = gownP("girlB", [86, 244, 296]);
export const twinG = gownP("twinG", [70, 186, 206]);
export const wife = gownP("wife", [98, 276, 330], "#f2dfe2");
export const taylor = gownP("taylor", [98, 276, 330], "#dfe6f4");
export const dau1 = gownP("dau1", [78, 220, 262], "#f4dce2");
export const dau2 = gownP("dau2", [84, 240, 290], GOWN);
export const nun = (o = {}) => { const bw = 104, bh = 290, legH = 335, top = -(legH + bh), waist = -legH, c = "#1e1c28";
  let p = skirt(bw, legH, c, 60890, { hem: -8, flare: 0.92, lace: false }) + poly(pp(-bw * 0.52, waist - 8, bw * 0.52, waist - 8, bw * 0.52, waist + 12, -bw * 0.52, waist + 12), "#3a2c22", { seed: 60891, w: 2 });
  if (!o.back) { p += shape(pp(-bw * 0.56, top + 6, bw * 0.56, top + 6, bw * 0.5, top + bh * 0.36, 0, top + bh * 0.46, -bw * 0.5, top + bh * 0.36), "#f6f3ec", { seed: 60892, w: 3 }) + fine(pp(-bw * 0.3, top + 30, 0, top + bh * 0.3, bw * 0.3, top + 30), { w: 1.6, col: "#b8b8cc" });
    let d = ""; for (let i = 0; i < 12; i++) { const u = i / 11; d += cp(-bw * 0.36 - 22 * Math.sin(u * PI), waist + 8 + u * 190, 5); } p += `<path d="${d}" fill="#5a3a2a" stroke="${PAL.ink}" stroke-width="${n(AK)}"/>` + ink(pp(-bw * 0.36, waist + 204, -bw * 0.36, waist + 250), { w: 5, col: "#5a3a2a" }) + ink(pp(-bw * 0.36 - 14, waist + 220, -bw * 0.36 + 14, waist + 220), { w: 5, col: "#5a3a2a" }); }
  return mk("nun", { bw, bh, legH, seat: 205, top: c, topS: "#0e0c16", legs: c, shoe: "#14121a", collar: false }, o, p); };
export const mother = (o = {}) => { const bw = 100, bh = 276, legH = 330, st = o.pose === "sit", L = st ? 205 : legH, top = -(L + bh), waist = -L, c = "#7f9db8", ab = st ? waist + 150 : -150;
  let p = (st ? skirtSit(bw, L, c, 60990, { print: "#eef2f8", hem: -84, lace: false }) : skirt(bw, legH, c, 60990, { print: "#eef2f8", hem: -110, lace: false })) + dots(-bw * 0.46, top + 40, bw * 0.92, bh - 70, 36, { seed: 60991, col: "#eef2f8", r0: 3.2, op: 0.8 });
  if (!o.back) p += shape(pp(-bw * 0.44, waist - 26, bw * 0.44, waist - 26, bw * (st ? 0.7 : 0.56), ab, 0, ab + 10, -bw * (st ? 0.7 : 0.56), ab), "#f4eede", { seed: 60992, w: 2.8 }) + poly(pp(-bw * 0.26, top + bh * 0.4, bw * 0.26, top + bh * 0.4, bw * 0.34, waist - 24, -bw * 0.34, waist - 24), "#f4eede", { seed: 60993, w: 2.4 }) + poly(pp(bw * 0.08, waist + 40, bw * 0.34, waist + 40, bw * 0.34, waist + 96, bw * 0.08, waist + 96), "#eae2cc", { seed: 60994, w: 1.8 }) + ink(pp(-bw * 0.5, waist - 24, 0, waist - 18, bw * 0.5, waist - 24), { w: 3, col: "#d8ceb4" }) + [-1, 1].map((sd) => ink(pp(sd * bw * 0.24, top + bh * 0.4, sd * bw * 0.2, top + 6), { w: 6, col: "#f4eede" })).join("") + shape(pp(-bw * 0.3, top - 2, 0, top + 34, bw * 0.3, top - 2, bw * 0.4, top + 20, 0, top + 58, -bw * 0.4, top + 20), "#f2f2f4", { seed: 60995, w: 2.2 });
  else p += ink(pp(-bw * 0.5, waist - 24, 0, waist - 18, bw * 0.5, waist - 24), { w: 5, col: "#f4eede" }) + shape(pp(-22, waist - 30, 0, waist - 20, 22, waist - 30, 16, waist + 6, 0, waist - 10, -16, waist + 6), "#f4eede", { seed: 60996, w: 2 });
  return mk("mother", { bw, bh, legH, seat: 205, top: c, topS: mix(c, "#2a2a6a", 0.35), legs: SK, shoe: "#5a3a2a", collar: false }, o, p); };
export const twinB = (o = {}) => mk("twinB", { bw: 70, bh: 186, legH: 206, seat: 130, top: "#a9c2e2", plaid: { a: "#6a8ac4", b: "#eef2fa", gap: 24 }, legs: "#a9c2e2", shoe: mix(SK, "#ffffff", 0.12), pj: "#f4f4fa" }, o);
export const kid = (o = {}) => mk("kid", { bw: 72, bh: 196, legH: 216, seat: 136, top: "#e8d8a0", legs: "#8a7a5a", shoe: mix(SK, "#ffffff", 0.12), collar: false }, o);
const manP = (kind, dims, def, extra) => (o = {}) => { const [bw, bh, legH] = dims, top = -(legH + bh), waist = -legH; return mk(kind, { bw, bh, legH, seat: 205, shoe: "#3a2a22", ...def }, o, extra ? extra(bw, bh, legH, top, waist, o) : ""); };
export const husband = manP("husband", [114, 300, 345], { top: "#eeeae0", topS: "#b8bcd8", sleeve: SK, legs: "#7f8fb6", collar: false, shoe: mix(SK, "#ffffff", 0.1) });
export const mrTaylor = manP("mrTaylor", [112, 300, 345], { top: "#b8c8a8", plaid: { a: "#7a9a78", b: "#eef2e4", gap: 30 }, legs: "#b8c8a8", pj: "#f0f4e8", shoe: mix(SK, "#ffffff", 0.1) });
export const man1 = manP("man1", [118, 300, 345], { top: "#eeeae0", topS: "#b8bcd8", sleeve: SK, legs: "#5a4a3c", collar: false, belt: "#2a2018" }, (bw, bh, legH, top, waist, o) => (o.back ? "" : braces(bw, top, waist)));
export const man2 = manP("man2", [112, 298, 345], { top: "#c9c2a8", sleeve: SK, legs: "#3e4458", buttons: "#f0ead8", belt: "#2a2018", pockets: 1 });
export const man3 = manP("man3", [122, 300, 340], { top: "#e8e4da", topS: "#b8bcd8", sleeve: SK, legs: "#4a4438", collar: false }, (bw, bh, legH, top, waist, o) => (o.back ? "" : braces(bw, top, waist, "#3a3a4a")));
const lawP = (kind) => manP(kind, [120, 304, 345], { top: BB.khaki, topS: "#7a6a50", legs: "#6e5e40", buttons: "#e3c86a", belt: "#2a2018", pockets: 2, collarCol: "#c8b280", shoe: "#2a1e18", neckW: 0.46 }, (bw, bh, legH, top, waist, o) => (o.back ? "" : shape(pp(-8, top + 36, 8, top + 36, 12, top + bh * 0.5, 0, top + bh * 0.56, -12, top + bh * 0.5), "#3a2c22", { seed: 61650, w: 2 }) + shape(pp(-bw * 0.33, top + bh * 0.2, -bw * 0.25, top + bh * 0.15, -bw * 0.17, top + bh * 0.2, -bw * 0.19, top + bh * 0.3, -bw * 0.25, top + bh * 0.34, -bw * 0.31, top + bh * 0.3), "#e8cc6a", { seed: 61651, w: 2 }) + glint(-bw * 0.25, top + bh * 0.23, 9, "#fff8e2")));
export const police1 = lawP("police1"), police2 = lawP("police2");
// WILLIAM DOLAN, 57: thin, round wire glasses, grey hair combed back, white shirt, the dark tie loosened, braces; calm
export const dolan = manP("dolan", [98, 300, 345], { top: "#ecebe6", topS: "#b4b8d4", legs: "#3a3a46", buttons: "#d8d4c8", collarCol: "#f6f5f0", shoe: "#2a2228", seat: 250 }, (bw, bh, legH, top, waist, o) => (o.back ? "" : braces(bw, top, waist, "#4a3a34") + shape(pp(-3, top + 58, 15, top + 54, 24, top + bh * 0.62, 12, top + bh * 0.7, 0, top + bh * 0.62), "#2c2434", { seed: 61850, w: 2.2 }) + shape(pp(-6, top + 44, 16, top + 40, 18, top + 60, -4, top + 64), "#2c2434", { seed: 61851, w: 2 }) + fine(pp(4, top + 80, 14, top + bh * 0.5), { w: 1.6, col: "#5a5068", op: 0.7 })));
export const CAST = { barber, girlA, girlB, nun, mother, twinG, twinB, husband, wife, man1, man2, man3, taylor, mrTaylor, dau1, dau2, police1, police2, dolan, kid };
const DIMS = { barber: [150, 300, 290], girlA: [84, 240, 290], girlB: [86, 244, 296], twinG: [70, 186, 206], twinB: [70, 186, 206], mother: [100, 276, 330], nun: [104, 290, 335], husband: [114, 300, 345], wife: [98, 276, 330], taylor: [98, 276, 330], mrTaylor: [112, 300, 345], man1: [118, 300, 345], man2: [112, 298, 345], man3: [122, 300, 340], police1: [120, 304, 345], police2: [120, 304, 345], dolan: [98, 300, 345], dau1: [78, 220, 262], dau2: [84, 240, 290], kid: [72, 196, 216] };
const topOf = (who) => -(DIMS[who][1] + DIMS[who][2]);

// ---- people in bed (a card at the pillow's front edge, y 0 = the mattress top): pillow (lace edge), head on a neck on
// gown shoulders, the cover (sheet turned down; "linen" = convent white + a grey wool blanket, "quilt" = patchwork)
// running off the card bottom so the body is cut cleanly by the covers. who = [{ c (cast key), x, e, tilt, up 0..1 (sitting
// up), grip (both hands on the sheet edge), touch [x, y] (one hand to her hair, card px), gown, hx (head extras) }]
export function inBed(o = {}) {
  const who = o.who || [], cov = o.cover || {}, kind = cov.kind || "linen", qc = cov.col || (kind === "quilt" ? "#c8605a" : "#eeece6"); let s = "", hands = "";
  const QW = o.qw || (who.length > 1 ? 380 : 240), pl = BB.linen;
  for (const w of who) { s += shape(ell(w.x, -196, 215, 92, 16), pl, { seed: 63100 + w.x, w: 3 }) + op_(shape(ell(w.x + 40, -176, 150, 56, 12), "#c9cde6", { line: false }), 0.35) + fine(pp(w.x - 160, -236, w.x - 60, -216, w.x + 20, -226), { w: 2, op: 0.4 }) + fine(pp(w.x + 120, -150, w.x + 176, -172), { w: 2, op: 0.4 });
    let d = ""; for (let a = 0.12; a < 0.9; a += 0.055) d += cp(w.x + Math.cos(a * PI) * 212, -196 + Math.sin(a * PI) * 90, 7); s += `<path d="${d}" fill="#ffffff" stroke="#a8a8c4" stroke-width="${n(1.1 * AK)}"/>`; }
  for (const w of who) { const hc = HEADC[w.c], hh = hc.hh, k = hc.hw / 54, up = (w.up || 0) * 170, br = idle(hc.seed).breath * 5, hy = -206 - up - br * 0.5, cy = hy + hh * 1.02, col = w.gown || GOWN, SW = 150 * k, x = w.x;
    { const ta = (w.tilt || 0) * PI / 180; s += attachedNeck({ base: { x, y: cy + 36 }, head: { x: x + Math.sin(ta) * hh, y: cy - Math.cos(ta) * hh }, rot: w.tilt || 0, scale: 1, jaw: hh, wTop: 24 * k, wBot: 27 * k, skin: SK, skinS: mix(SK, "#8a4a60", 0.4), lw: 2.8 * AK }); }
    s += shape(pp(x - SW - 8, 30, x - SW - 10, -50 - up - br, x - SW * 0.86, -90 - up - br, x - SW * 0.45, cy + 16, x - 24 * k, cy + 6, x + 24 * k, cy + 6, x + SW * 0.45, cy + 16, x + SW * 0.86, -90 - up - br, x + SW + 10, -50 - up - br, x + SW + 8, 30), col, { seed: 63120 + x, w: 3.2 });
    s += op_(shape(pp(x + SW * 0.3, cy + 14, x + SW * 0.86, -90 - up, x + SW + 10, -50 - up, x + SW + 8, 30, x + SW * 0.5, 30), mix(col, "#5a5aa0", 0.4), { line: false }), 0.4);
    for (const sd of [-1, 1]) s += fine(pp(x + sd * SW * 0.8, -78 - up, x + sd * SW * 0.62, -46 - up), { w: 2, op: 0.5 }) + shape(pp(x + sd * 6, cy + 6, x + sd * 30 * k, cy, x + sd * 74 * k, cy + 18, x + sd * 58 * k, cy + 42, x + sd * 16, cy + 38), mix(col, "#ffffff", 0.5), { seed: 63125 + sd + x, w: 2.2 });
    if (up > 40) s += [0, 1, 2].map((i) => `<circle cx="${n(x)}" cy="${n(cy + 62 + i * 28)}" r="4" fill="#d8d0e0" stroke="${PAL.ink}" stroke-width="${n(AK)}"/>`).join("") + fine(pp(x - SW * 0.5, cy + 80, x - SW * 0.4, -40), { w: 1.8, op: 0.4 }) + fine(pp(x + SW * 0.4, cy + 90, x + SW * 0.46, -40), { w: 1.8, op: 0.4 });
    s += g(head(w.c, lifeE(hc.seed, w.e || {}), w.hx || {}), { x, y: cy, px: 0, py: hh, r: w.tilt || 0 });
    if (w.grip) for (const sd of [-1, 1]) hands += arm({ x: x + sd * SW * 0.9, y: -70 - up }, { x: x + sd * SW * (0.62 + 0.04 * w.grip), y: -70 + 4 * sd }, { sleeve: col, skin: SK, pose: "grip", scale: 0.21 * k + 0.02 });
    if (w.handsUp) for (const sd of [-1, 1]) hands += arm2({ x: x + sd * SW * 0.9, y: -72 - up }, { x: x + sd * SW * 1.34, y: -60 - up }, { x: x + sd * SW * 1.0, y: hy + hh * 0.7 - 50 * w.handsUp }, { sleeve: col, skin: SK, pose: "palm", scale: 0.2 * k + 0.02, seed: 63170 + sd });
    if (w.clutch) { const ck = clamp(w.clutch), tr = 3 * Math.sin(TT * 19) * ck, hy2 = lerp(-54, cy + 112, ck) + tr, hx2 = SW * lerp(0.62, 0.22, ck);   // both hands catch the sheet and bunch it up to her chest
      if (ck > 0.06) { hands += shape(pp(x - SW * 0.92, -40, x - hx2 - 26, hy2 - 16, x - hx2 * 0.4, hy2 + 4, x, hy2 + 18, x + hx2 * 0.4, hy2 + 4, x + hx2 + 26, hy2 - 16, x + SW * 0.92, -40, x, -28), "#f8f5ee", { seed: 63172, w: 2.8 }); for (const [a, b] of [[-0.7, -1], [-0.34, -0.5], [0, 0], [0.34, 0.5], [0.7, 1]]) hands += fine(pp(x + a * SW * 0.8, -40, x + lerp(a * SW * 0.8, b * hx2, 0.6), lerp(-40, hy2, 0.6), x + b * hx2 * 0.9, hy2 + 8), { w: 1.8, col: "#9aa0c4", op: 0.7 }); }
      for (const sd of [-1, 1]) hands += arm2({ x: x + sd * SW * 0.9, y: -72 - up }, { x: x + sd * SW * lerp(1.04, 1.2, ck), y: lerp(-64, (-72 - up + hy2) / 2 + 52, ck) }, { x: x + sd * hx2, y: hy2 }, { sleeve: col, skin: SK, pose: "grip", scale: 0.2 * k + 0.02, seed: 63174 + sd }); }
    if (w.touch) { const sd = w.touch[0] > x ? 1 : -1; hands += arm2({ x: x + sd * SW * 0.9, y: -72 - up }, { x: x + sd * SW * 1.2, y: (w.touch[1] - 70 - up) / 2 + 60 }, { x: w.touch[0], y: w.touch[1] }, { sleeve: col, skin: SK, pose: w.touchPose || "open", scale: 0.2 * k + 0.02, seed: 63160 }); } }
  // the cover: draped from the chest to the foot of the bed (it widens and runs off the card), then the sheet turned down
  s += shape(pp(-QW, -36, -QW * 0.5, -44, 0, -38, QW * 0.5, -44, QW, -34, QW + 40, 60, QW + 52, 150, -QW - 52, 150, -QW - 40, 60), qc, { seed: 63140, jit: 2, w: 3.4 });
  if (kind === "quilt") { const pc = cov.patches || ["#e8c070", "#7a9ac8", "#f0e0c8", "#6a8a5a", "#d88a70"], n_ = Math.floor((2 * QW - 40) / 82);
    for (let r = 0; r < 2; r++) for (let i = 0; i < n_; i++) { const x = -QW + 24 + i * 82 + r * 6, y = -8 + r * 76, c = pc[(i + r * 3) % pc.length], P = pp(x, y, x + 74, y - 2, x + 76 + r * 8, y + 70, x + 2 + r * 6, y + 72); if ((i + r) % 2) { s += dashRow(P.concat([P[0]]), { seed: 63280 + i + r * 20, gap: 9, len: 6, ang: 0, col: "#f8f4ea", tw: 1.6, op: 0.6 }); continue; }
      s += poly(P, c, { seed: 63150 + i + r * 20, w: 1.8 }) + dashRow(P.concat([P[0]]), { seed: 63180 + i + r * 20, gap: 9, len: 6, ang: 0, col: "#f8f4ea", tw: 1.8, op: 0.85 });
      if (i % 3 === 0) s += dots(x + 6, y + 6, 64, 60, 9, { seed: 63190 + i + r, col: mix(c, "#ffffff", 0.55), r0: 4, op: 0.8 }); else if (i % 3 === 1) s += `<path d="M${x + 18},${y + 2}v68M${x + 38},${y + 1}v70M${x + 58},${y}v70M${x + 2},${y + 18}h74M${x + 2},${y + 36}h75M${x + 3},${y + 54}h75" stroke="${mix(c, "#ffffff", 0.45)}" stroke-width="7" opacity="0.5"/>`; else s += shape(pp(x + 38, y + 14, x + 60, y + 36, x + 38, y + 58, x + 16, y + 36), mix(c, "#ffffff", 0.4), { seed: 63195 + i, w: 1.4 }); } }
  else { s += shape(pp(-QW - 30, 40, -QW * 0.4, 30, 0, 36, QW * 0.5, 28, QW + 32, 42, QW + 52, 150, -QW - 52, 150), cov.blanket || "#8f96b4", { seed: 63142, jit: 2, w: 3 }) + dashRow(pp(-QW - 20, 56, 0, 52, QW + 22, 58), { seed: 63143, gap: 16, len: 10, col: "#5a6088", tw: 2, op: 0.7 }) + dashRow(pp(-QW - 30, 76, 0, 70, QW + 30, 78), { seed: 63144, gap: 16, len: 10, col: "#c85a5a", tw: 2.4, op: 0.6, ang: 0 });
    for (let i = 0; i < 6; i++) s += fine(pp(-QW * 0.8 + i * QW * 0.32, -30, -QW * 0.84 + i * QW * 0.335 + 10, 30), { seed: 63146 + i, w: 1.8, col: "#9aa0c4", op: 0.55 }); }
  s += fine(pp(-QW * 0.5, -40, -QW * 0.56, 60, -QW * 0.6, 140), { w: 2.4, op: 0.5 }) + fine(pp(QW * 0.4, -40, QW * 0.46, 60, QW * 0.5, 140), { w: 2.4, op: 0.5 });
  s += shape(pp(-QW - 6, -52, -QW * 0.5, -62, 0, -56, QW * 0.5, -62, QW + 6, -50, QW + 10, -18, QW * 0.5, -24, 0, -18, -QW * 0.5, -24, -QW - 10, -20), "#f8f5ee", { seed: 63145, jit: 2, w: 3 });
  s += dashRow(pp(-QW + 14, -30, 0, -28, QW - 14, -30), { seed: 63141, gap: 14, len: 8, col: "#c0b8d0", op: 0.8 });
  return s + hands + (o.over || "");
}

// ================================================================ PROPS (design px; origin noted per prop)
// THE SHEARS: long polished barber shears, pivot at (0,0), blades up (-y, ~560 px), black finger loops below. open 0..1
// (each blade swings 16 deg), gl = glint strength. The brightest, coldest thing in any frame.
export function shears(o = {}) {
  const { open = 0.3, gl = 1, seed = 64000 } = o, a = clamp(open, 0, 1.2) * 16;
  const half = (sd) => { let b = "";
    b += `<ellipse cx="${-sd * 84}" cy="270" rx="56" ry="80" fill="none" stroke="${PAL.ink}" stroke-width="${n(30 + 5 * AK)}"/><ellipse cx="${-sd * 84}" cy="270" rx="56" ry="80" fill="none" stroke="#1d1a24" stroke-width="26"/><path d="M${-sd * 122},230 Q${-sd * 132},270 ${-sd * 118},318" fill="none" stroke="#5a5870" stroke-width="5" stroke-linecap="round"/>`;
    if (sd > 0) b += tube(pp(-sd * 120, 338, -sd * 150, 372, -sd * 148, 404), [22, 18, 10], "#1d1a24", { seed: seed + 9, w: 2.4 });   // the finger rest
    b += tube(pp(0, 6, -sd * 30, 104, -sd * 64, 196), [36, 28, 22], "#1d1a24", { seed: seed + 5 + sd, w: 3 });
    b += shape(pp(-sd * 8, 34, sd * 38, 14, sd * 46, -110, sd * 32, -370, sd * 4, -562, -sd * 14, -370, -sd * 20, -110), BB.steel, { seed: seed + sd, w: 3 });
    b += op_(shape(pp(-sd * 18, -100, -sd * 12, -370, sd * 4, -556, sd * 10, -370, sd * 6, -100, -sd * 2, 20), BB.steelM, { line: false }), 0.95) + op_(shape(pp(-sd * 14, -60, -sd * 11, -300, -sd * 4, -300, -sd * 6, -60), BB.steelD, { line: false }), 0.5);
    b += ink(pp(sd * 34, -10, sd * 39, -200, sd * 24, -430, sd * 5, -548), { w: 3.4, col: "#ffffff", op: 0.98, taper: 0.1 }) + fine(pp(sd * 18, -40, sd * 20, -330), { w: 1.4, col: BB.steelD, op: 0.5 });
    return g(b, { r: sd * a }); };
  let s = half(-1) + half(1);
  if (o.part === "blades") { const id = uid("sb"); s = `<clipPath id="${id}"><rect x="-700" y="-900" width="1400" height="${n(900 + (o.cut ?? 70))}"/></clipPath><g clip-path="url(#${id})">${s}</g>`; }
  s += shape(ell(0, 0, 15, 15, 10), BB.steelM, { seed: seed + 20, w: 2.4 }) + ink(pp(-8, 4, 8, -4), { w: 2.4, col: BB.steelD }) + `<circle cx="-4" cy="-5" r="4" fill="#ffffff"/>`;
  if (gl > 0) { const tipx = Math.sin(rad(a)) * 430, tipy = -Math.cos(rad(a)) * 430; s += `<g opacity="${n(clamp(gl))}">` + glint(tipx, tipy, 46 * (0.6 + 0.4 * gl), "#ffffff") + glint(-Math.sin(rad(a)) * 180, -Math.cos(rad(a)) * 180, 26, "#eaf2ff") + `</g>`; }
  return s;
}
// his hand on the shears: the arm (attachedArm, a ribbed white cuff) comes from root (a frame edge or a shoulder), the
// fist closes over the loops, the blades run on past the knuckles. o: scale (hand), open, tilt (blade angle off the
// arm, deg), gl, sleeve, skin, frame (true = frame px), ss (shears size factor)
export function shearsHand(root, wrist, o = {}) {
  const fr = o.frame !== false, r = typeof root === "object" && root.x != null ? root : edgePt(root), dx = wrist.x - r.x, dy = wrist.y - r.y, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len;
  const k = clamp(o.scale ?? 1, 0.15, Math.max(0.15, (root.x != null ? len : 400) / 300)), ang = Math.atan2(dx, -dy) * 180 / PI + (o.tilt || 0), ss = 0.86 * k * (o.ss || 1), px = wrist.x + ux * 318 * k, py = wrist.y + uy * 318 * k;
  const a = AK; if (fr) AK = 1; setInk(clamp((fr ? 1 : AK) / ss, 0.2, 5)); const sh = at2(shears({ open: o.open ?? 0.3, gl: o.gl ?? 1, part: o.part, cut: o.cut }), px, py, ss, ang); setInk(fr ? 1 : clamp(AK, 0.3, 5)); AK = a;
  if (o.part === "blades") return sh;
  return sh + cuffArm(root, wrist, { pose: "grip", scale: o.scale ?? 1, sleeve: o.sleeve || BB.sweat, skin: o.skin || "#d8a488", frame: fr, thick: 1.2, detail: fr && (o.scale ?? 1) >= 0.75 });
}
const edgePt = (root) => { const e = typeof root === "string" ? root : root.edge, at = typeof root === "object" ? root.at ?? 0.7 : 0.7; return e === "left" ? { x: -170, y: at * 1920 } : e === "right" ? { x: 1250, y: at * 1920 } : e === "top" ? { x: at * 1080, y: -170 } : { x: at * 1080, y: 2090 }; };
// an arm in the white sweatshirt: arm() + the ribbed knit lines on the cuff (drawn in the arm's own frame)
export function cuffArm(root, wrist, o = {}) {
  const r = typeof root === "object" && root.x != null ? root : edgePt(root), dx = wrist.x - r.x, dy = wrist.y - r.y, len = Math.hypot(dx, dy) || 1, k = clamp(o.scale ?? 0.2, 0.15, Math.max(0.15, (root.x != null ? len : 400) / 300)), ang = Math.atan2(dx, -dy) * 180 / PI;
  let d = ""; for (let i = -4; i <= 4; i++) d += `M${i * 19},${n(32 + 14 * (1 - (i / 4.4) ** 2))}L${i * 20},${n(66 + 14 * (1 - (i / 4.4) ** 2))}`;
  const sl = o.sleeve || BB.sweat, L = len / k; let f = `<path d="${d}" fill="none" stroke="${mix(sl, "#3a3a7a", 0.45)}" stroke-width="${n(2.2 * (o.frame ? 1 : AK) / k)}" stroke-linecap="round" opacity="0.75"/>`;
  f += `<path d="M-30,${n(Math.min(L * 0.5, 420))} Q10,${n(Math.min(L * 0.56, 470))} 60,${n(Math.min(L * 0.5, 430))} M-70,${n(Math.min(L * 0.75, 700))} Q-10,${n(Math.min(L * 0.8, 760))} 50,${n(Math.min(L * 0.74, 690))}" fill="none" stroke="${mix(sl, "#3a3a7a", 0.4)}" stroke-width="${n(3 * (o.frame ? 1 : AK) / k)}" stroke-linecap="round" opacity="0.5"/>`;
  return arm(root, wrist, { ...o, sleeve: sl }) + `<g transform="translate(${n(wrist.x)},${n(wrist.y)}) rotate(${n(ang)}) scale(${ns(k)})">${f}</g>`;
}
// THE BUNDLE: many cut locks (black, brown, auburn, blond) laid together and tied round the middle with string; centre
// (0,0), ~1000 x 620. curl 1 = THE CURL among them (the same theCurl() as on her head). lit 0..1 = strands catch the torch
export function bundle(o = {}) {
  const { seed = 64200, curl = 1, lit = 1 } = o, H = HAIRC, cols = [H.black, H.a, H.auburn, H.grey, H.b, H.black, H.sandy, H.d2, H.auburn, H.black, H.grey, H.a, H.honey, H.d1, H.black, H.b, H.auburn, H.a, H.black, H.sandy, H.d2, H.grey]; let s = "";
  const M = cols.length, lk = (i, x0, y0, r, L1, L2, v, w) => { const r1 = h2(seed, i), r2 = h2(seed, i, 2), r3 = h2(seed, i, 3), bend = (r1 - 0.5) * 170, tail = (r2 - 0.5) * 240, fl = (r3 - 0.5) * 150;
    const wv = 46 * Math.sin(i * 2.1), wv2 = 58 * Math.sin(i * 1.3 + 1);
    return g(hairLock(pp(-L1, v * 2.2 + bend * 1.5 + fl, -L1 * 0.62, v * 1.7 + bend * 0.6 + wv, -L1 * 0.28, v * 1.25 - wv * 0.3, 0, v, L2 * 0.3, v * 1.3 + tail * 0.1 + wv2 * 0.4, L2 * 0.66, v * 1.8 + tail * 0.6 - wv2, L2, v * 2.1 + tail * 1.5 + wv2 * 0.6), [4, w * (0.8 + 0.4 * r2), w, w * 0.66, w * (0.9 + 0.3 * r3), w * (0.7 + 0.3 * r1), 3], mix(cols[i % M], "#ffffff", 0.06 * lit), seed + i * 7, { k: 8, fly: 3, moon: 0.2 + 0.5 * lit, lw: 2.2 }), { x: x0, y: y0, r }); };
  // strands spilled on the dirt round it: thin single hairs + three locks that fell out
  for (let i = 0; i < 26; i++) { const a = h2(seed, i, 20) * 2 * PI, r0 = 150 + 330 * h2(seed, i, 21), x = Math.cos(a) * r0 * 1.35, y = Math.sin(a) * r0 * 0.7, l = 90 + 150 * h2(seed, i, 22), b = (h2(seed, i, 23) - 0.5) * 120, d = a + (h2(seed, i, 24) - 0.5) * 1.6;
    s += ink(pp(x, y, x + Math.cos(d) * l * 0.5 - Math.sin(d) * b, y + Math.sin(d) * l * 0.5 + Math.cos(d) * b, x + Math.cos(d) * l, y + Math.sin(d) * l), { w: 2.2, col: cols[(i * 3) % M], seed: seed + 300 + i, taper: 0.25, op: 0.9 }); }
  s += lk(40, -430, 290, 24, 150, 170, 0, 34) + lk(41, 470, -300, -32, 130, 150, 0, 30) + lk(42, 330, 330, 12, 160, 140, 0, 28) + lk(43, -500, -250, -18, 110, 150, 0, 26);
  // the sheaf: ~22 separate locks lying roughly one way, uneven lengths, gathered (not pinched to a point) at the string
  for (let i = 0; i < 13; i++) { const j = (i * 5) % 13, v = (j / 12 - 0.5) * 200, r1 = h2(seed, i, 5), r2 = h2(seed, i, 6);
    s += lk(i, 0, 0, (h2(seed, i, 7) - 0.5) * 16, 290 + 250 * r1, 270 + 320 * r2, v, 50 + 24 * h2(seed, i, 8)); }
  // THE CURL lies on top, from the string out to the lower right
  if (curl) s += g(theCurl(0, 0, 380, 104, 22), { x: 24, y: 6, r: -62 });
  // the string: five wraps, a small hard knot, two loose ends
  for (let i = 0; i < 5; i++) s += ink(pp(-30 + i * 13, -128, -20 + i * 13 + 4 * Math.sin(i * 2.1), 0, -30 + i * 13, 128), { w: 7, col: "#d8c49a", seed: seed + 60 + i, taper: 0.05 }) + ink(pp(-27 + i * 13, -120, -17 + i * 13, 0, -27 + i * 13, 120), { w: 1.6, col: "#8a744a", seed: seed + 70 + i });
  s += ink(pp(-4, -130, -60, -170, -50, -230, -110, -250), { w: 5, col: "#d8c49a", seed: seed + 82 }) + ink(pp(6, -130, 70, -160, 130, -140, 170, -190), { w: 5, col: "#d8c49a", seed: seed + 83 }) + shape(ell(2, -130, 13, 11, 8), "#c4ae80", { seed: seed + 84, w: 2 });
  return s;
}
// the IRON BAR: a long dark bar, origin at its middle, lying along x (~900 px). tag = a blank paper tag on a string
export function ironBar(o = {}) { const { seed = 64400, tag = false, len = 900 } = o, h = len / 2; let s = tube(pp(-h, 6, -h + 60, 0, h - 90, 0, h - 30, -10, h, -44), [30, 34, 34, 30, 22], "#34343e", { seed, w: 3.2 });
  s += ink(pp(-h + 30, -9, h - 110, -9), { w: 3.4, col: "#8a90a8", op: 0.8 }) + ink(pp(-h + 40, 10, h - 100, 10), { w: 3, col: "#17151c", op: 0.6 }) + dots(-h + 20, -14, len - 120, 28, 30, { seed: seed + 1, col: "#6a4a3a", r0: 2.6, op: 0.6 });
  if (tag) s += ink(pp(-120, 0, -150, 60, -128, 120), { w: 2.4, col: "#c8b890" }) + g(poly(pp(-70, 0, 60, 0, 86, 46, 60, 92, -70, 92), "#f0e4c4", { seed: seed + 5, w: 2.6 }) + `<circle cx="62" cy="46" r="8" fill="#b89a6a" stroke="${PAL.ink}" stroke-width="1.6"/>` + fine(pp(-50, 30, 30, 30), { w: 1.2, col: "#d8c8a0", op: 0.0 }), { x: -190, y: 130, r: 14 });
  return s; }
// the white CLOTH (S14): a folded square of cotton gripped at its middle, the corners hanging; origin = the grip
export function cloth(o = {}) { const { seed = 64500, sw = 0 } = o, c = "#e4e6e6", cs = "#a9b0c4", wet = "#9aa2ae";
  const E = pp(-200, -70, -60, -110, 110, -100, 230, -50, 250 + sw, 120, 170 + sw * 1.4, 260, 60 + sw, 210, -40 + sw * 1.2, 290, -150 + sw, 220, -240 + sw * 0.6, 110);
  let s = shape(E, c, { seed, jit: 2, w: 3.2 });
  // the damp patch (soaked through at the middle), its uneven edge
  s += op_(shape(pp(-150, -40, -40, -84, 90, -70, 170, 0, 150 + sw * 0.5, 120, 60 + sw * 0.6, 170, -60 + sw * 0.6, 190, -150 + sw * 0.4, 110), wet, { line: false, seed: seed + 20, jit: 9 }), 0.55) + op_(shape(pp(-90, -10, 0, -50, 100, -20, 110, 70, 20 + sw * 0.4, 120, -80 + sw * 0.3, 90), "#7e8694", { line: false, seed: seed + 21, jit: 7 }), 0.4);
  // the folds: shaded troughs + lit ridges radiating from the grip, the hanging corners in shade
  s += op_(shape(pp(60, 60, 230, -40, 250 + sw, 120, 170 + sw * 1.4, 258, 70 + sw, 206), cs, { line: false }), 0.55) + op_(shape(pp(-230 + sw * 0.6, 110, -150 + sw, 216, -50 + sw, 280, -90, 120), cs, { line: false }), 0.45);
  for (const [a, b, c_, d, e, f, wd] of [[-30, -60, -70, 70, -60 + sw, 250, 26], [50, -70, 70, 60, 80 + sw, 190, 22], [-130, -50, -170, 60, -170 + sw, 190, 20], [130, -60, 180, 30, 200 + sw, 210, 24], [0, -30, 10, 80, 10 + sw, 230, 18]])
    s += op_(tube(pp(a, b, c_, d, e, f), [3, wd, 4], cs, { line: false }), 0.5) + fine(pp(a, b, c_, d, e, f), { seed: seed + a, w: 2.2, col: "#6a7290", op: 0.7 }) + ink(pp(a + wd * 0.7, b + 10, c_ + wd * 0.8, d, e + wd * 0.6, f - 20), { w: 3, col: "#ffffff", op: 0.6, taper: 0.4 });
  for (const [a, b, c_, d] of [[-190, 20, -110, 0], [-60, 130, 30, 150], [120, 110, 200, 90], [-140, 150, -90, 170], [90, -86, 170, -60]]) s += fine(pp(a, b, (a + c_) / 2, (b + d) / 2 + 8, c_, d), { seed: seed + 40 + a, w: 1.8, col: "#6a7290", op: 0.55 });
  return s + dashRow(pp(-236 + sw * 0.6, 112, -150 + sw, 214, -42 + sw * 1.2, 282, 60 + sw, 204, 168 + sw * 1.4, 252, 246 + sw, 122), { seed: seed + 9, gap: 12, len: 6, ang: 0, col: "#8a90b0", tw: 1.6, op: 0.7 }) + dots(-120, -60, 250, 220, 26, { seed: seed + 50, col: "#6e7686", r0: 1.6, op: 0.5 }); }
// THE SANDY FOOTPRINT: a man's work-shoe print in damp grey-yellow sand; toe up (-y), centre (0,0), ~300 x 760; grains spill
export function footprint(o = {}) { const { seed = 64600, spill = 1 } = o; let s = "";
  const sole = pp(-20, -370, 80, -340, 128, -220, 120, -60, 84, 40, -70, 40, -116, -80, -128, -230, -90, -330), heel = pp(-74, 110, 78, 110, 96, 250, 60, 352, -50, 352, -90, 250);
  for (const P of [sole, heel]) s += op_(shape(P.map(([x, y]) => [x * 1.08, y * 1.02 + 4]), BB.sandD, { line: false, seed: seed + 1, jit: 6 }), 0.35) + op_(shape(P, BB.sand, { line: false, seed: seed + 2, jit: 5 }), 0.92);
  // the tread: bars pressed out of the sand (the sheet shows through), a worn patch at the ball
  for (let i = 0; i < 8; i++) { const y = -320 + i * 44, w = 96 - Math.abs(i - 3.5) * 9; s += ink(pp(-w, y + 8, 0, y, w, y + 8), { w: 9, col: "#f4f1e8", op: 0.8, seed: seed + 10 + i, taper: 0.2 }); }
  for (let i = 0; i < 4; i++) s += ink(pp(-70, 150 + i * 50, 0, 142 + i * 50, 74, 150 + i * 50), { w: 9, col: "#f4f1e8", op: 0.8, seed: seed + 20 + i, taper: 0.2 });
  s += dots(-130, -370, 260, 730, 520, { seed: seed + 3, col: "#8a7848", r0: 2.2, op: 0.7, inside: (x, y) => (y < 44 ? Math.abs(x) < 126 - Math.max(0, -y - 240) * 0.6 : y > 106 && Math.abs(x) < 94) }) + dots(-130, -370, 260, 730, 260, { seed: seed + 4, col: "#fff2c4", r0: 1.8, op: 0.8, inside: (x, y) => (y < 44 ? Math.abs(x) < 122 - Math.max(0, -y - 240) * 0.6 : y > 106 && Math.abs(x) < 90) });
  // spilled grains: dense at the edges, thinning out; a few bigger grains with a shadow
  s += dots(-230, -450, 460, 900, Math.round(360 * spill), { seed: seed + 5, col: BB.sandD, r0: 2.4, op: 0.75, inside: (x, y) => { const d = Math.hypot(x / 190, y / 430); return d < 1 && h2(Math.round(x), Math.round(y), 3) > d * d * 0.9; } }) + dots(-300, -500, 600, 1040, Math.round(120 * spill), { seed: seed + 6, col: BB.sand, r0: 3, op: 0.85 });
  for (let i = 0; i < Math.round(22 * spill); i++) { const a = h2(seed, i, 7) * 2 * PI, d = 150 + 190 * h2(seed, i, 8), x = Math.cos(a) * d * 0.9, y = Math.sin(a) * d * 1.9, r = 4 + 4 * h2(seed, i, 9); s += `<ellipse cx="${n(x + 3)}" cy="${n(y + 3)}" rx="${n(r)}" ry="${n(r * 0.7)}" fill="#8a90b8" opacity="0.5"/><ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(r)}" ry="${n(r * 0.75)}" fill="${i % 3 ? BB.sand : "#f6e6b0"}" stroke="#8a7848" stroke-width="1"/>`; }
  return s; }
// a moth (centre 0,0, ~60 px): the wings beat with t
export const moth = (t = 0, seed = 0, col = "#d8ccb4") => { const f = 0.35 + 0.65 * Math.abs(Math.sin(t * 16 + seed * 2.3)); return [-1, 1].map((sd) => `<path d="M0,-4 Q${sd * 34 * f},-34 ${sd * 40 * f},-6 Q${sd * 30 * f},10 0,6 Q${sd * 20 * f},26 ${sd * 10 * f},30 Z" fill="${col}" stroke="${PAL.ink}" stroke-width="${n(1.4 * AK)}" stroke-linejoin="round"/><circle cx="${n(sd * 22 * f)}" cy="-8" r="3" fill="#8a7a6a"/>`).join("") + `<ellipse cx="0" cy="4" rx="5" ry="18" fill="#8a7a64" stroke="${PAL.ink}" stroke-width="${n(1.2 * AK)}"/><path d="M-2,-12 Q-10,-26 -14,-30 M2,-12 Q10,-26 14,-30" fill="none" stroke="${PAL.ink}" stroke-width="${n(1.2 * AK)}"/>`; };
// a 1940s table lamp (base centre 0,0, ~330 tall): turned wood base, a pleated cloth shade; on 0..1
export function tableLamp(o = {}) { const { on = 1, seed = 64700 } = o, sc = mix("#b89a72", "#ffe6a8", on); let s = shape(ell(0, -8, 70, 16, 12), "#6a4026", { seed, w: 2.6 }) + tube(pp(0, -10, 0, -60, 0, -110, 0, -150), [44, 70, 40, 18], "#a8683a", { seed: seed + 1, w: 2.8 }) + tube(pp(0, -150, 0, -190), [10, 10], BB.brass, { seed: seed + 2, w: 2 });
  s += shape(pp(-66, -320, 66, -320, 112, -186, -112, -186), sc, { seed: seed + 3, w: 3 }); for (let i = -4; i <= 4; i++) s += fine(pp(i * 15, -318, i * 25, -190), { w: 1.6, col: mix(sc, "#7a4a20", 0.5), op: 0.6 });
  return s + ink(pp(-110, -190, 112, -190), { w: 4, col: mix(sc, "#7a4a20", 0.4) }) + (on > 0.05 ? `<ellipse cx="0" cy="-252" rx="76" ry="56" fill="#fff4c8" opacity="${n(0.5 * on)}" style="mix-blend-mode:screen"/>` : ""); }
// a desk fan (base centre 0,0, ~380 tall): wire cage, four blades turning slowly with t
export function deskFan(o = {}) { const { t = 0, seed = 64800 } = o, a = t * 150; let s = shape(pp(-80, 0, -70, -30, 70, -30, 80, 0), "#3a4a44", { seed, w: 2.8 }) + tube(pp(0, -30, 0, -120), [30, 22], "#3a4a44", { seed: seed + 1, w: 2.6 }) + shape(ell(0, -230, 140, 140, 18), "#26303a", { seed: seed + 2, w: 3 }) + shape(ell(0, -230, 128, 128, 18), "#4a5a78", { seed: seed + 3, line: false });
  let b = ""; for (let i = 0; i < 4; i++) b += g(shape(pp(0, -12, 56, -46, 112, -20, 100, 22, 40, 26), "#c9a64a", { seed: seed + 5 + i, w: 2 }), { r: a + i * 90 }); s += g(b, { x: 0, y: -230 });
  let d = ""; for (let i = 0; i < 12; i++) { const an = i * PI / 6; d += `M0,-230L${n(Math.cos(an) * 138)},${n(-230 + Math.sin(an) * 138)}`; } for (const r of [50, 96, 138]) d += cp(0, -230, r);
  return s + `<path d="${d}" fill="none" stroke="#c8ccd8" stroke-width="${n(1.8 * AK)}" opacity="0.9"/>` + shape(ell(0, -230, 22, 22, 10), "#8a8e9a", { seed: seed + 9, w: 2 }); }
export const hairbrush = (o = {}) => tube(pp(-150, 0, -40, 0), [22, 26], "#8a4a2a", { seed: 64900, w: 2.6 }) + shape(ell(40, 0, 86, 40, 12), "#8a4a2a", { seed: 64901, w: 2.8 }) + dashRow(pp(-30, -30, 40, -38, 110, -30), { seed: 64902, gap: 9, len: 24, col: "#e8dcc0", tw: 2.2, op: 0.95, jit: 0.1 }) + ink(pp(-20, 14, 50, 22, 100, 12), { w: 3, col: "#c88a5a", op: 0.8 });
export function ragDoll(o = {}) { const seed = 65000; let s = shape(pp(-50, 0, -60, -150, 0, -170, 60, -150, 50, 0), "#d86a6a", { seed, w: 2.8 }) + dots(-50, -150, 100, 140, 14, { seed: seed + 1, col: "#f8e8d8", r0: 4, op: 0.9 });
  for (const sd of [-1, 1]) s += tube(pp(sd * 50, -140, sd * 100, -90, sd * 110, -40), [26, 22, 20], "#f0d0b0", { seed: seed + 2 + sd, w: 2.4 }) + tube(pp(sd * 26, -6, sd * 40, 60, sd * 60, 110), [30, 26, 24], "#f0d0b0", { seed: seed + 4 + sd, w: 2.4 }) + lock(pp(sd * 50, -250, sd * 86, -200, sd * 80, -150), [30, 26, 8], "#c8502a", seed + 6 + sd, { k: 3 });
  s += shape(ell(0, -226, 62, 60, 12), "#f0d0b0", { seed: seed + 8, w: 2.8 }) + shape(pp(-60, -240, -40, -286, 0, -292, 40, -286, 60, -240, 20, -262, -20, -262), "#c8502a", { seed: seed + 9, w: 2.4 }) + ink(pp(-26, -224, -14, -224), { w: 5 }) + ink(pp(14, -224, 26, -224), { w: 5 }) + ink(pp(-16, -200, 0, -192, 16, -200), { w: 2.6, col: "#a03030" }) + ink(pp(-22, -228, -18, -220), { w: 2, col: "#f8f4ea" });
  return s; }
export function toyPlane(o = {}) { const seed = 65100; return tube(pp(-170, 0, 0, -8, 130, 0, 180, 6), [20, 52, 44, 14], "#c84a3a", { seed, w: 2.8 }) + shape(pp(-40, -10, 30, -12, 70, -150, 10, -150), "#e8c860", { seed: seed + 1, w: 2.6 }) + shape(pp(-30, 10, 34, 8, 60, 120, 6, 120), "#e8c860", { seed: seed + 2, w: 2.6 }) + shape(pp(-170, -4, -140, -6, -120, -70, -160, -70), "#e8c860", { seed: seed + 3, w: 2.4 }) + shape(ell(184, 4, 8, 60, 8), "#8a5a34", { seed: seed + 4, w: 2 }) + `<circle cx="60" cy="-4" r="16" fill="#f4f1e8" stroke="${PAL.ink}" stroke-width="2"/><circle cx="60" cy="-4" r="7" fill="#3a5a9a"/>` + fine(pp(-100, -6, 100, -10), { w: 1.6, col: "#7a2a20" }); }
export function jugBowl(o = {}) { const seed = 65200; return shape(pp(-150, 0, -170, -60, 170, -60, 150, 0), "#eef0f6", { seed, w: 3 }) + ink(pp(-166, -52, 0, -44, 166, -52), { w: 3, col: "#7a9ac8" }) + shape(pp(-60, -60, -84, -160, -40, -250, -52, -300, 60, -310, 46, -250, 84, -160, 60, -60), "#f4f5fa", { seed: seed + 1, w: 3 }) + tube(pp(60, -270, 130, -240, 110, -150, 76, -130), [16, 16, 16, 14], "#f4f5fa", { seed: seed + 2, w: 2.4 }) + ink(pp(-70, -170, 0, -160, 70, -170), { w: 3, col: "#7a9ac8" }) + op_(shape(pp(20, -70, 70, -160, 40, -250, 56, -300, 30, -250, 30, -160), "#b9bfdc", { line: false }), 0.5); }
export const crucifix = () => poly(pp(-14, -150, 14, -150, 14, 150, -14, 150), "#6a4026", { seed: 65300, w: 2.6 }) + poly(pp(-80, -80, 80, -80, 80, -52, -80, -52), "#6a4026", { seed: 65301, w: 2.6 }) + fine(pp(-6, -140, -6, 140), { w: 1.6, col: "#a8744a" }) + ink(pp(0, -70, 0, 40), { w: 9, col: "#d8c49a" }) + ink(pp(-44, -68, 0, -60, 44, -68), { w: 7, col: "#d8c49a" });
export const curlers = () => [0, 1, 2, 3, 4].map((i) => g(tube(pp(-40, 0, 40, 0), [30, 30], ["#e8a8b8", "#a8c8e8", "#e8d8a0"][i % 3], { seed: 65400 + i, w: 2.2 }) + dashRow(pp(-36, 0, 36, 0), { seed: 65410 + i, gap: 9, len: 22, col: "#ffffff", tw: 1.4, op: 0.7 }) + ink(pp(-44, -18, 44, -18), { w: 2, col: "#5a5a66" }), { x: (i - 2) * 70 + (i % 2) * 14, y: -18 - (i % 2) * 34, r: (i * 37) % 50 - 25 })).join("");
// the purse + the coins left untouched (base centre 0,0)
export function purseCoins(o = {}) { const seed = 65500; let s = shape(pp(-150, 0, -170, -110, -120, -170, 60, -170, 110, -110, 96, 0), "#7a3a3a", { seed, w: 3 }) + shape(pp(-150, -110, -120, -172, 60, -172, 96, -110, -20, -90), "#8a4a44", { seed: seed + 1, w: 2.6 }) + tube(pp(-100, -168, -110, -250, 30, -256, 44, -168), [14, 12, 12, 14], "#5a2a2a", { seed: seed + 2, w: 2.4 }) + shape(ell(-24, -106, 16, 14, 8), BB.brass, { seed: seed + 3, w: 2 }) + dashRow(pp(-140, -20, -30, -8, 86, -20), { seed: seed + 4, gap: 12, len: 6, ang: 0, col: "#c89a8a", tw: 1.6 });
  [[150, -8, 0], [210, -4, 1], [182, -22, 2], [262, -10, 3], [236, -28, 4], [300, -2, 5]].forEach(([x, y, i]) => { s += shape(ell(x, y, 30, 11, 10), i % 2 ? "#d8dce6" : "#e8c860", { seed: seed + 10 + i, w: 2 }) + ink(pp(x - 18, y - 3, x + 4, y - 7), { w: 2, col: "#ffffff", op: 0.8 }); });
  s += poly(pp(140, 0, 330, -4, 334, 6, 144, 12), "#9ab890", { seed: seed + 20, w: 1.8 }).replace("<path", `<path transform="translate(40,-40) rotate(-8 200 0)"`);
  return s; }
export const gavel = () => tube(pp(-40, 0, 300, 20), [26, 20], "#8a5028", { seed: 65600, w: 2.8 }) + g(tube(pp(0, -110, 0, 110), [110, 110], "#6a3a1c", { seed: 65601, w: 3 }) + ink(pp(-54, -70, 54, -70), { w: 6, col: BB.brass }) + ink(pp(-54, 70, 54, 70), { w: 6, col: BB.brass }) + ink(pp(-34, -100, -34, 100), { w: 3, col: "#a8683a", op: 0.7 }), { x: -60, y: -4, r: 6 }) + shape(ell(360, 110, 150, 44, 16), "#6a3a1c", { seed: 65602, w: 2.8 }) + shape(ell(360, 100, 130, 34, 16), "#8a5028", { seed: 65603, w: 2 });
// a flashlight (grip at 0,0, the lens toward +x)
export const flash = (on = 1) => tube(pp(-80, 0, 60, 0), [42, 42], "#8a8e9a", { seed: 65700, w: 2.8 }) + poly(pp(60, -30, 124, -44, 124, 44, 60, 30), "#c4c8d4", { seed: 65701, w: 2.6 }) + dashRow(pp(-60, 0, 40, 0), { seed: 65702, gap: 10, len: 30, col: "#5a5e6a", tw: 1.6, op: 0.7 }) + (on ? shape(ell(126, 0, 12, 42, 10), "#ffffff", { seed: 65703, w: 2 }) + glint(130, 0, 60 * on, "#ffffff") : "");
// a double-barrel shotgun lying along x (middle at 0,0, ~620 px)
export const shotgun = () => tube(pp(-60, 0, 310, -6), [16, 12], "#3a3e4a", { seed: 65800, w: 2.4 }) + tube(pp(-60, -12, 310, -18), [14, 12], "#4a4e5c", { seed: 65801, w: 2.2 }) + ink(pp(-40, -20, 290, -25), { w: 2, col: "#b8c0d8", op: 0.8 }) + shape(pp(-60, -24, -50, 16, -130, 30, -300, 70, -310, 10, -150, -10), "#8a5028", { seed: 65802, w: 2.8 }) + fine(pp(-280, 40, -150, 6, -70, -4), { w: 1.6, col: "#5a3018", op: 0.7 }) + ink(pp(-100, 22, -84, 44, -56, 40, -50, 18), { w: 3, col: "#3a3e4a" });
// a rocking chair (side-on-ish front view; seat centre at 0,0 = hip point; floor ~ +205)
export function rocker(o = {}) { const seed = 65900, w = "#7a4a2a"; let s = "";
  for (const sd of [-1, 1]) s += tube(pp(sd * 100, -330, sd * 104, 0, sd * 108, 190), [16, 18, 16], w, { seed: seed + sd, w: 2.6 }) + tube(pp(sd * 128, 20, sd * 132, 196), [16, 14], w, { seed: seed + 3 + sd, w: 2.4 }) + tube(pp(sd * 100, -110, sd * 150, -100, sd * 154, -80), [18, 18, 16], w, { seed: seed + 6 + sd, w: 2.4 });
  for (let i = -2; i <= 2; i++) s += tube(pp(i * 36, -310, i * 36, -30), [14, 14], mix(w, "#ffffff", 0.08), { seed: seed + 10 + i, w: 2 });
  s += tube(pp(-110, -330, 0, -350, 110, -330), [26, 34, 26], w, { seed: seed + 16, w: 2.8 }) + shape(pp(-120, -10, 120, -10, 140, 30, -140, 30), mix(w, "#ffffff", 0.1), { seed: seed + 17, w: 2.8 });
  return s + tube(pp(-170, 190, -120, 208, 0, 214, 120, 208, 170, 190), [14, 16, 16, 16, 14], w, { seed: seed + 18, w: 2.6 }); }
// the BLOODHOUND (feet at y 0, facing -x, nose down on a scent; ~640 px long): long ears, loose skin, the tail up. walk = phase
export function hound(o = {}) { const { walk = 0, seed = 66000, wag = 0 } = o, c = "#a8683a", cd = "#6a3a20", sw = Math.sin(walk * 2 * PI); let s = "";
  s += tube(pp(250, -300, 300, -380, 330 + wag * 30, -470), [30, 20, 8], c, { seed, w: 2.8 });
  for (const [x, ph, far] of [[-150, 0, 1], [190, 0.5, 1], [-190, 0.5, 0], [150, 0, 0]]) { const st = Math.sin((walk + ph) * 2 * PI) * 46, lf = Math.max(0, Math.cos((walk + ph) * 2 * PI)) * 22; s += tube(pp(x, -230, x + st * 0.4, -110, x + st, -14 - lf), [70, 44, 36], far ? cd : c, { seed: seed + 2 + x, w: 2.8 }) + shape(ell(x + st - 12, -8 - lf, 34, 16, 8), far ? cd : c, { seed: seed + 6 + x, w: 2.4 }); }
  s += shape(pp(-230, -330, -120, -372, 80, -360, 250, -340, 290, -250, 240, -170, 60, -150, -130, -160, -240, -210), c, { seed: seed + 10, jit: 2, w: 3.2 }) + shape(pp(-60, -366, 100, -360, 240, -344, 200, -300, 40, -310, -80, -320), cd, { seed: seed + 11, w: 2 });
  s += fine(pp(-170, -300, -150, -250, -170, -200), { w: 2, col: cd }) + fine(pp(-120, -310, -100, -250, -116, -190), { w: 2, col: cd }) + fine(pp(60, -200, 100, -180, 150, -196), { w: 2, col: cd });
  // the neck slopes down to the head, nose on the ground
  s += tube(pp(-200, -290, -300, -220, -370, -130), [130, 110, 90], c, { seed: seed + 12, w: 3 }) + fine(pp(-270, -250, -290, -200, -270, -160), { w: 2, col: cd }) + fine(pp(-310, -230, -330, -180, -312, -140), { w: 2, col: cd });
  s += ink(pp(-250, -272, -290, -216, -300, -160), { w: 10, col: "#8a2a2a" }) + `<circle cx="-296" cy="-168" r="9" fill="${BB.brass}" stroke="${PAL.ink}" stroke-width="1.6"/>`;
  s += shape(pp(-330, -190, -400, -170, -470, -90, -476, -40, -430, -22, -360, -40, -320, -90), c, { seed: seed + 14, w: 3 }) + shape(ell(-470, -52, 20, 16, 8), "#1c1418", { seed: seed + 15, w: 2 }) + ink(pp(-440, -30, -400, -34, -366, -50), { w: 2.4 }) + shape(pp(-420, -40, -386, -34, -380, -4, -410, -10), c, { seed: seed + 16, w: 2.4 });
  s += shape(ell(-398, -120, 10, 8, 8), "#1c1418", { line: false }) + ink(pp(-420, -140, -398, -150, -376, -138), { w: 3 }) + fine(pp(-420, -100, -400, -90, -380, -100), { w: 2, col: cd }) + fine(pp(-450, -110, -440, -80), { w: 2, col: cd });
  s += shape(pp(-350, -200, -300, -190, -280 + sw * 6, -90, -300 + sw * 10, -10, -340 + sw * 10, -4, -360, -80), cd, { seed: seed + 18, w: 3 }) + fine(pp(-330, -170, -320, -90, -326, -30), { w: 1.8, col: "#3a1c10" });
  return s; }
// a live oak with Spanish moss (trunk base at 0,0; ~1500 wide, ~1300 tall), drawn dark for the night; t sways the moss
export function oak(o = {}) { const { t = 0, seed = 66200, col = "#2c3a54", leaf = "#34486a", moss = "#8a9aa8", k = 1 } = o; let s = "";
  s += tube(pp(-20, 0, -30, -260, 10, -470), [170, 120, 110], col, { seed, w: 3.2 }) + fine(pp(-50, -40, -56, -240, -30, -420), { w: 2, col: "#1a2238" }) + fine(pp(10, -20, 0, -260, 30, -440), { w: 2, col: "#1a2238" }) + fine(pp(40, -60, 30, -200), { w: 2, col: "#4a5c84" });
  const limbs = [[10, -430, -260, -560, -560, -520, -760, -560], [10, -450, 240, -600, 520, -560, 740, -620], [0, -470, -120, -760, -320, -900, -420, -1040], [10, -470, 140, -780, 330, -940, 380, -1100], [-10, -380, -300, -400, -520, -330, -700, -350]];
  limbs.forEach((L_, i) => { s += tube(pp(...L_), [90, 60, 36, 14], col, { seed: seed + 2 + i, w: 2.8 }); });
  const r = rng(seed + 9); const blobs = [];
  limbs.forEach((L_, i) => { for (let j = 1; j < 4; j++) for (let q = 0; q < 3; q++) blobs.push([L_[j * 2] + (r() - 0.5) * 260, L_[j * 2 + 1] - 60 - r() * 150, 120 + r() * 110, i * 10 + j * 3 + q]); });
  for (const [x, y, rr, i] of blobs) s += shape(ell(x, y, rr * 1.25, rr * 0.8, 11, i), i % 3 ? leaf : mix(leaf, "#000018", 0.25), { seed: seed + 20 + i, jit: rr * 0.18, w: 2.4 });
  for (const [x, y, rr, i] of blobs) if (i % 2) s += ink(pp(x - rr * 0.7, y - rr * 0.3, x - rr * 0.1, y - rr * 0.55, x + rr * 0.6, y - rr * 0.34), { w: 2.4, col: mix(leaf, "#bcd0ff", 0.4), op: 0.7, seed: seed + i });
  // the moss: grey beards hanging off the limbs, swaying
  let d = ""; limbs.forEach((L_, i) => { for (let j = 0; j < 7 * k; j++) { const u = 0.2 + 0.8 * r(), a = Math.min(2, Math.floor(u * 3)), f = u * 3 - a, x = lerp(L_[a * 2], L_[a * 2 + 2], f), y = lerp(L_[a * 2 + 1], L_[a * 2 + 3], f) + 16, len = 120 + 260 * r(), sw = Math.sin(t * 0.9 + i * 1.3 + j) * 22 + Math.sin(t * 2.1 + j * 0.7) * 6;
    d += `M${n(x - 9)},${n(y)}Q${n(x - 16 + sw * 0.4)},${n(y + len * 0.5)} ${n(x + sw)},${n(y + len)}Q${n(x + 14 + sw * 0.4)},${n(y + len * 0.5)} ${n(x + 9)},${n(y)}Z`; if (j % 2) d += `M${n(x + 18)},${n(y)}Q${n(x + 10 + sw * 0.3)},${n(y + len * 0.3)} ${n(x + 22 + sw * 0.6)},${n(y + len * 0.62)}Q${n(x + 30)},${n(y + len * 0.3)} ${n(x + 28)},${n(y)}Z`; } });
  return s + `<path d="${d}" fill="${moss}" stroke="${PAL.ink}" stroke-width="${n(1.4 * AK)}" stroke-linejoin="round" opacity="0.92"/>`; }
// the WITNESS CAT on a rail (sits at 0,0): one gold eye catching the light
export function witnessCat(o = {}) { const { t = 0, dim = 0.75 } = o, bl = 0.5 + 0.5 * Math.sin(t * 2.2); return `<g style="filter:brightness(${dim})">${g(hostCat({ look: [-0.4, 0.2] }), { y: -600 })}</g>` + shape(ell(-114, -648, 64, 60, 12), "#f5c542", { seed: 54840, w: 4 }) + shape(pp(-106, -700, -96, -648, -106, -596, -116, -648), PAL.ink, { line: false }) + glint(-114, -648, 50 + 24 * bl, "#fff3b0"); }

// ================================================================ SHARED SET PIECES (3D)
const propAt = (S, K, Ls, pos, mpp, build, bias = 0, o = {}) => cardAt(S, K, Ls, pos, mpp, build, bias, o);
// people in a set: [{ who, pos, pose, e, back, dark, armsW: [world point | { at, pose, bend } | null, ...] (an arm reaches
// a world point), held: { arm, svg(), sx, r, dx, dy } (a prop drawn at that hand), shears: { open, gl } (the Barber's
// shears in his right fist), bar (the iron bar raised, a silhouette), size, lit, lo, r (card roll, deg), noShadow }]
// the shears in a card figure's fist: sized like shearsHand (0.86 x the hand), the loops under the closed fingers, the
// blades running on past the knuckles. from = the shoulder / elbow, to = the wrist (card px), hk = the hand scale.
// -> { under (the whole shears: goes UNDER the hand), over (the blades + the glint again: over a shadowed figure) }
function fistShears(from, to, hk, o = {}) { const L_ = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1, ux = (to[0] - from[0]) / L_, uy = (to[1] - from[1]) / L_, ss = 0.86 * hk * (o.ss || 1), ang = Math.atan2(ux, -uy) * 180 / PI + (o.tilt || 0), ra = rad(ang), px = to[0] + ux * 86 * hk + Math.sin(ra) * 270 * ss, py = to[1] + uy * 86 * hk - Math.cos(ra) * 270 * ss;
  const dr = (part, gl) => { setInk(clamp(AK / ss, 0.2, 5)); const a = AK; AK = AK / ss; const r = at2(shears({ open: o.open ?? 0.25, gl, part, cut: 20 }), px, py, ss, ang); AK = a; setInk(clamp(AK, 0.3, 5)); return r; };
  return { under: dr(undefined, 0), over: dr("blades", o.gl ?? 1) }; }
function castIn(K, S, Ls, list) {
  for (const p of list || []) { const fn = CAST[p.who]; if (!fn) continue; const o = { ...p }, mpp = MPP * (p.size || 1), [bw, bh, legH] = DIMS[p.who], top = -(bh + legH);
    if (p.armsW) o.arms = p.armsW.map((w, i) => { if (!w) return (p.arms && p.arms[i]) || "down"; const r = toCardPx(K, p.pos, mpp, w.at || w); return r ? { to: r, pose: w.pose || "open", bend: w.bend ?? 0.18 } : "down"; });
    if (p.shears) { const to = p.shears.to || [bw * 0.98, top + bh * 0.62], S0 = [bw * 0.52, top + 30], L_ = Math.hypot(to[0] - S0[0], to[1] - S0[1]) || 1, ux = (to[0] - S0[0]) / L_, uy = (to[1] - S0[1]) / L_, k = 0.25;
      o.arms = [(o.arms && o.arms[0]) || "down", { to, pose: "grip" }]; const fs = fistShears(S0, to, p.hand ?? (p.who === "barber" ? 0.25 : 0.2), { open: p.shears.open ?? 0.25, gl: p.shears.gl ?? 1, tilt: p.shears.tilt ?? -12 }); o.prop = (o.prop || "") + fs.under; o.glow = (o.glow || "") + fs.over; }
    if (p.bar) { const to = [bw * 0.5, top - 190]; o.arms = [(o.arms && o.arms[0]) || "down", { to, elbow: [bw * 1.0, top - 30], pose: "grip" }]; o.front = (o.front || "") + g(ironBar({ len: 620 }), { x: to[0] - 40, y: to[1] - 100, r: -64 }); }
    if (p.held && p.held.tip && o.arms && o.arms[p.held.arm] && o.arms[p.held.arm].to) { const A_ = o.arms[p.held.arm], sd = p.held.arm ? 1 : -1, hk = p.hand ?? (p.who === "barber" ? 0.25 : 0.2), S0 = [sd * bw * 0.522, top + 30], W_ = A_.to; let E_ = S0; if (A_.bend) { const dx = W_[0] - S0[0], dy = W_[1] - S0[1], L_ = Math.hypot(dx, dy) || 1; let px = -dy / L_, py = dx / L_; if (py < 0) { px = -px; py = -py; } E_ = [(S0[0] + W_[0]) / 2 + px * A_.bend * L_, (S0[1] + W_[1]) / 2 + py * A_.bend * L_]; }
      const fl = Math.hypot(W_[0] - E_[0], W_[1] - E_[1]) || 1, ux = (W_[0] - E_[0]) / fl, uy = (W_[1] - E_[1]) / fl, tp = [W_[0] + ux * 282 * hk + uy * 106 * hk * (p.held.side ?? 1), W_[1] + uy * 282 * hk - ux * 106 * hk * (p.held.side ?? 1)], sv = g(p.held.svg(), { x: tp[0] + (p.held.dx || 0), y: tp[1] + (p.held.dy || 0), sx: p.held.sx || 1, r: p.held.r || 0 }); if (p.held.glow) o.glow = (o.glow || "") + sv; else o.front = (o.front || "") + sv; }
    else if (p.held && o.arms && o.arms[p.held.arm] && o.arms[p.held.arm].to) { const h = o.arms[p.held.arm].to; o.front = (o.front || "") + g(p.held.svg(), { x: h[0] + (p.held.dx || 0), y: h[1] + (p.held.dy || 0), sx: p.held.sx || 1, r: p.held.r || 0 }); }
    if (!p.noShadow && Math.abs(p.pos[1] || 0) < 0.02) S.add(p.pos, floorShadow(K, p.pos, 0.3 * (bw / 110), 0.17, 0.3), 2.5);
    cardAt(S, K, Ls, p.pos, mpp, () => fn(o), p.bias || 0, { lit: p.lit, lo: p.lo ?? 0.7, r: p.r || 0 }); }
}
// a fine pattern for wire mesh / lace, in screen px (one <pattern> per call)
function meshPat(c, ang, col, w = 0.7) { const id = uid("ms"); return [id, `<defs><pattern id="${id}" patternUnits="userSpaceOnUse" width="${n(c)}" height="${n(c)}" patternTransform="rotate(${n(ang)})"><path d="M0,0H${n(c)}M0,0V${n(c)}" stroke="${col}" stroke-width="${n(w)}" fill="none"/></pattern></defs>`]; }
function lacePat(c, col) { const id = uid("lc"), h = c / 2; return [id, `<defs><pattern id="${id}" patternUnits="userSpaceOnUse" width="${n(c)}" height="${n(c)}"><circle cx="${n(h)}" cy="${n(h)}" r="${n(c * 0.2)}" fill="${col}"/><circle cx="0" cy="0" r="${n(c * 0.12)}" fill="${col}"/><circle cx="${n(c)}" cy="0" r="${n(c * 0.12)}" fill="${col}"/><circle cx="0" cy="${n(c)}" r="${n(c * 0.12)}" fill="${col}"/><circle cx="${n(c)}" cy="${n(c)}" r="${n(c * 0.12)}" fill="${col}"/><path d="M${n(h)},0L${n(c)},${n(h)}L${n(h)},${n(c)}L0,${n(h)}Z" fill="none" stroke="${col}" stroke-width="${n(c * 0.05)}"/></pattern></defs>`]; }
// fireflies: world points in a box, each blinking on its own slow clock (a soft halo + a hot core)
function fireflies(K, t, C, Rr, N = 14, seed = 67000) { let s = "";
  for (let i = 0; i < N; i++) { const ph = h2(seed, i, 4) * 9, b = Math.max(0, Math.sin(t * (0.9 + 0.6 * h2(seed, i, 5)) + ph)) ** 3; if (b < 0.05) continue;
    const p = [C[0] + (h2(seed, i, 1) - 0.5) * 2 * Rr[0] + 0.25 * Math.sin(t * 0.5 + i), C[1] + (h2(seed, i, 2) - 0.5) * 2 * Rr[1] + 0.15 * Math.sin(t * 0.7 + i * 2), C[2] + (h2(seed, i, 3) - 0.5) * 2 * Rr[2]], c = toCam(K, p); if (c[2] < 0.4) continue; const q = scrK(K, c), r = clamp(0.03 * K.f3 / c[2], 1.6, 16);
    s += `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="${n(r * 3)}" fill="#d8ff7a" opacity="${n(0.16 * b)}"/><circle cx="${n(q[0])}" cy="${n(q[1])}" r="${n(r)}" fill="#f4ffb0" opacity="${n(0.95 * b)}"/>`; }
  return s; }
// THE WINDOW in a back wall (z = Wn.z, seen from inside): the night / morning outside, the wire SCREEN over the open lower
// sash (o.slit 0..1: a vertical cut gaping into a lens, its edges curled into the room; plum at night, gold in the morning),
// the raised sash, moths on the mesh. Returns [behind (draw before the wall), front (casing, sash: after the wall)].
function screenWin(K, Ls, t, Wn, o = {}) {
  const { x0, x1, y0, y1, z } = Wn, night = o.mode !== "morning", ym = lerp(y0, y1, 0.6), zz = z + 0.1;
  const G = [[x0, y0, zz], [x1, y0, zz], [x1, y1, zz], [x0, y1, zz]], q = P3(K, G); if (!q || K.C[2] > z) return ["", ""];
  const id = uid("sw"), cx = (x0 + x1) / 2; let s = `<clipPath id="${id}"><path d="${pth(q)}Z"/></clipPath><g clip-path="url(#${id})"><path d="${pth(q)}Z" fill="${night ? BB.sky : "#ffe6a8"}"/>`;
  const lo = P3(K, [[x0, y0, zz], [x1, y0, zz], [x1, lerp(y0, y1, 0.45), zz], [x0, lerp(y0, y1, 0.45), zz]]); if (lo) s += `<path d="${pth(lo)}Z" fill="${night ? BB.skyHi : "#fff6d8"}" opacity="0.55"/>`;
  if (night) { const m = proj(K, [cx + 5, 10.5, z + 30]); if (m) { const r = 1.3 * K.f3 / 30; s += `<circle cx="${n(m[0])}" cy="${n(m[1])}" r="${n(r * 2.4)}" fill="#cfe0ff" opacity="0.18"/><circle cx="${n(m[0])}" cy="${n(m[1])}" r="${n(r)}" fill="#f4f8ff"/>`; } }
  for (const [ox, oz, sd] of [[-3.2, 9, 67100], [4.5, 14, 67130]]) { const c = card(K, [cx + ox, -0.8, z + oz], 0.0062, () => oak({ t, seed: sd, col: night ? "#1e2a52" : "#6a6a4a", leaf: night ? "#26386a" : "#8aa05a", moss: night ? "#7084b4" : "#c8cc9a" })); if (c) s += c.svg; }
  if (night) s += fireflies(K, t, [cx, 1.2, z + 4], [3, 1.2, 2.5], 12, 67200);
  const outside = night ? "" : s.slice(s.indexOf("</clipPath>") + 11).replace(/^<g [^>]*>/, ""); s += `</g>`;
  // the mesh over the open lower sash
  const M = [[x0, y0, zz - 0.04], [x1, y0, zz - 0.04], [x1, ym, zz - 0.04], [x0, ym, zz - 0.04]], mq = P3(K, M), px = pxAt(K, [cx, (y0 + ym) / 2, zz]);
  if (mq) { const ang = Math.atan2(mq[1][1] - mq[0][1], mq[1][0] - mq[0][0]) * 180 / PI, [mid, md] = meshPat(clamp(0.012 * px, 2.6, 18), ang, night ? "#c4d2f6" : "#7a6440", clamp(0.0016 * px, 0.5, 2.2));
    s += md + `<path d="${pth(mq)}Z" fill="url(#${mid})" opacity="${night ? 0.62 : 0.5}"/>`;
    const sh = P3(K, [[x0, y0, zz - 0.04], [lerp(x0, x1, 0.3), y0, zz - 0.04], [lerp(x0, x1, 0.75), ym, zz - 0.04], [lerp(x0, x1, 0.4), ym, zz - 0.04]]); if (sh) s += `<path d="${pth(sh)}Z" fill="#ffffff" opacity="${night ? 0.1 : 0.16}"/>`;
    // THE SLIT
    const sl = clamp(o.slit || 0);
    if (sl > 0.01) { const xs = lerp(x0, x1, o.slitAt ?? 0.4), ya = y0 + 0.07, yb = ym - 0.06, w = (0.015 + 0.25 * sl) * Math.min(1, (x1 - x0)), sw = (o.flap || 0) * 0.05, Lp = [], Rp = [], L2 = [], R2 = [], NN = 9;
      for (let i = 0; i <= NN; i++) { const v = i / NN, y = lerp(ya, yb, v), b = Math.sin(PI * v) ** 0.8; Lp.push([xs - w * b * (night ? 0.85 : 0.3), y, zz - 0.045]); Rp.push([xs + w * b * 1.1, y, zz - 0.045]); L2.push([xs - w * b * 1.3 - sw, y, zz - 0.05 - (0.1 + 0.25 * sl) * b]); R2.push([xs + w * b * 1.75 + sw, y, zz - 0.05 - (0.14 + 0.3 * sl) * b - sw]); }
      const lens = P3(K, Lp.concat(Rp.slice().reverse()));
      if (lens && !night) { const li = uid("sl"); s += `<clipPath id="${li}"><path d="${pth(lens)}Z"/></clipPath><g clip-path="url(#${li})">${outside}</g>` + ink3(K, Rp, { w: 2.2, col: "#4a3a20", seed: 67305 }) + ink3(K, Lp, { w: 1.8, col: "#4a3a20", seed: 67306 }); }   // v6 FIX 7: the yard itself shows through the gap (no flat fill)
      if (lens) { if (night) s += `<path d="${pth(lens)}Z" fill="${BB.plum}"/>`; const inner = P3(K, Lp.map((p, i) => lerp3(p, Rp[i], 0.3)).concat(Rp.map((p, i) => lerp3(p, Lp[i], 0.3)).reverse())); if (inner && night) s += `<path d="${pth(inner)}Z" fill="${BB.plumHi}" opacity="0.7"/>`;
        { const T = [], tc_ = night ? "#c4d2f6" : "#5a4a2c"; for (let i = 1; i < NN * 3; i++) { const v = i / (NN * 3), j = Math.min(NN - 1, Math.floor(v * NN)), f_ = v * NN - j, a = lerp3(Lp[j], Lp[j + 1], f_), b = lerp3(Rp[j], Rp[j + 1], f_), k1 = 0.12 + 0.3 * h2(67320, i), k2 = 0.12 + 0.3 * h2(67321, i), dy = 0.012 * (h2(67322, i) - 0.3); if (i % 3 !== 1) T.push([a, vadd(lerp3(a, b, k1), [0, -dy, 0])]); if (i % 3 !== 2) T.push([b, vadd(lerp3(b, a, k2), [0, -dy * 1.4, 0])]); } s += segs3(K, T, tc_, night ? 0.0026 : 0.0032, 0.95); }
        for (const [A, B, sd] of [[Lp, L2, 0], [Rp, R2, 1]]) { const fl = P3(K, A.concat(B.slice().reverse())); if (!night) { if (sd && fl) s += `<path d="${pth(fl)}Z" fill="#c8b078" opacity="0.45"/><path d="${pth(fl)}Z" fill="url(#${mid})" opacity="0.8"/>`; continue; } if (fl) s += `<path d="${pth(fl)}Z" fill="#aab8e4" opacity="0.9"/><path d="${pth(fl)}Z" fill="url(#${mid})" opacity="0.8"/>`; s += ink3(K, B, { w: 2.6, seed: 67310 + sd }) + ink3(K, A, { w: 1.6, col: "#eef4ff", seed: 67312 + sd }); } } }
    // moths on the mesh
    for (let i = 0; i < (o.moths ?? 3); i++) { const mp = [lerp(x0, x1, 0.15 + 0.7 * h2(67400, i)) + 0.03 * Math.sin(t * 0.7 + i * 2), lerp(y0, ym, 0.25 + 0.6 * h2(67400, i, 2)) + 0.02 * Math.sin(t * 1.1 + i), zz - 0.05], c = toCam(K, mp); if (c[2] < 0.3) continue; const qq = scrK(K, c), k = 0.0011 * K.f3 / c[2]; const a = AK; AK = 1 / k; s += at2(moth(t, i, night ? "#d8d4c4" : "#e8dcc0"), qq[0], qq[1], k, (h2(67400, i, 3) - 0.5) * 80 + 8 * Math.sin(t * 1.3 + i)); AK = a; } }
  // the raised sash (glass) + its rails, the casing and the sill
  let f = ""; const Fr = { P: (u, y, d = 0) => [x0 + u, y, z - d], n: [0, 0, -1], U: [1, 0, 0], w: x1 - x0 }, wd = x1 - x0;
  const gl = P3(K, [[x0, ym, zz - 0.02], [x1, ym, zz - 0.02], [x1, y1, zz - 0.02], [x0, y1, zz - 0.02]]); if (gl) f += `<path d="${pth(gl)}Z" fill="#dfe8ff" opacity="${night ? 0.16 : 0.22}"/>`;
  f += segs3(K, [[[x0, ym, zz - 0.02], [x1, ym, zz - 0.02]], [[x0, y1 - 0.02, zz - 0.02], [x1, y1 - 0.02, zz - 0.02]], [[cx, ym, zz - 0.02], [cx, y1, zz - 0.02]], [[x0, (ym + y1) / 2, zz - 0.02], [x1, (ym + y1) / 2, zz - 0.02]]], WL.trim, 0.035, 1) + segs3(K, [[[x0, ym - 0.025, zz - 0.02], [x1, ym - 0.025, zz - 0.02]]], "#8a8478", 0.012, 0.9);
  f += casing(K, Ls, Fr, 0, wd, y0, y1, { sill: true, depth: 0.1 });
  return [s, f];
}
// LACE CURTAINS for that window: two panels on a rod; breathing with t; o.billow 0..1 blows them into the room
function laceCurtains(K, Ls, t, Wn, o = {}) {
  const { x0, x1, y0, y1, z } = Wn, wd = x1 - x0, bl = o.billow || 0, px = pxAt(K, [(x0 + x1) / 2, (y0 + y1) / 2, z]), [lid, ld] = lacePat(clamp(0.05 * px, 5, 60), "#ffffff"); let s = ld;
  for (const sd of [-1, 1]) { const xa = sd < 0 ? x0 - 0.16 : x1 + 0.16, xb = sd < 0 ? x0 + wd * (o.open ?? 0.3) : x1 - wd * (o.open ?? 0.3), N = 6, top = [], bot = [], yb = y0 - 0.3;
    for (let i = 0; i <= N; i++) { const u = i / N, x = lerp(xa, xb, u), br = Math.sin(t * 0.9 + u * 2.4 + sd) * 0.03 + Math.sin(t * 2.0 + u * 5) * 0.012, lift = bl * (0.35 + 0.5 * u) * (1 + 0.2 * Math.sin(t * 5 + u * 3));
      top.push([x, y1 + 0.13, z - 0.07]); bot.push([x - sd * (0.05 * u + bl * 0.25 * u) + br, yb + lift * 0.5 + 0.02 * Math.sin(u * 9), z - 0.08 - Math.abs(br) - lift * 0.9 - 0.05 * Math.sin(u * PI * 3) ** 2]); }
    const P = P3(K, top.concat(bot.slice().reverse())); if (!P) continue;
    s += `<path d="${pth(P)}Z" fill="#f4f1ea" opacity="0.8"/><path d="${pth(P)}Z" fill="url(#${lid})" opacity="0.55"/>`;
    const F = []; for (let i = 1; i < N; i++) F.push([top[i], lerp3(top[i], bot[i], 0.5)], [lerp3(top[i], bot[i], 0.5), bot[i]]); s += segs3(K, F, "#9aa0c4", 0.007, 0.7);
    s += ink3(K, [top[0], bot[0]], { w: 2.2, seed: 67500 + sd }) + ink3(K, [top[N], bot[N]], { w: 2.2, seed: 67502 + sd }) + ink3(K, bot, { w: 2.4, seed: 67504 + sd });
    let d = ""; for (let i = 0; i < N; i++) for (let j = 0; j < 3; j++) { const p = lerp3(bot[i], bot[i + 1], (j + 0.5) / 3), c = toCam(K, p); if (c[2] < 0.3) continue; const qq = scrK(K, c); d += cp(qq[0], qq[1] + 0.012 * K.f3 / c[2], clamp(0.02 * K.f3 / c[2], 1.5, 22)); } if (d) s += `<path d="${d}" fill="#f8f6f0" stroke="#8a90b8" stroke-width="1.2" opacity="0.92"/>`; }
  s += segs3(K, [[[x0 - 0.24, y1 + 0.14, z - 0.06], [x1 + 0.24, y1 + 0.14, z - 0.06]]], "#c9a46a", 0.03, 1) + halo3(K, [x0 - 0.25, y1 + 0.14, z - 0.06], 0.03, "#ffe9a0", 0.0, 1);
  return s;
}
// the moon (or the morning sun) through the window onto the floor: the pool (with the mesh's shadow), then the shaft itself
function moonShaft(K, Wn, o = {}) {
  const { x0, x1, y0, y1, z } = Wn, night = o.mode !== "morning", dir = o.dir || [-0.22, -1, -0.95], hit = (p) => { const k = p[1] / -dir[1]; return [p[0] + dir[0] * k, 0.006, p[2] + dir[2] * k]; };
  const A = [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], F = A.map(hit), fq_ = P3(K, F), col = night ? "#cfe0ff" : "#fff0b8"; let pool = "", beam = "";
  if (fq_) { const px = pxAt(K, cen(F)), [mid, md] = meshPat(clamp(0.03 * px, 4, 30), 18, night ? "#27357a" : "#a8742a", clamp(0.004 * px, 0.8, 3)); pool = md + `<path d="${pth(fq_)}Z" fill="${col}" opacity="${night ? 0.34 : 0.5}" style="mix-blend-mode:screen"/><path d="${pth(P3(K, [F[0], F[1], lerp3(F[1], F[2], 0.6), lerp3(F[0], F[3], 0.6)]) || fq_)}Z" fill="url(#${mid})" opacity="0.35"/>`;
    const bar = P3(K, [lerp3(F[0], F[3], 0.58), lerp3(F[1], F[2], 0.58), lerp3(F[1], F[2], 0.64), lerp3(F[0], F[3], 0.64)]); if (bar) pool += `<path d="${pth(bar)}Z" fill="${night ? "#27357a" : "#a8742a"}" opacity="0.4"/>`; }
  for (const [i, j] of [[0, 3], [1, 2]]) { const P = P3(K, [A[i], A[j], F[j], F[i]]); if (P) beam += `<path d="${pth(P)}Z" fill="${col}" opacity="${night ? 0.07 : 0.1}" style="mix-blend-mode:screen"/>`; }
  { const P = P3(K, [A[3], A[2], F[2], F[3]]); if (P) beam += `<path d="${pth(P)}Z" fill="${col}" opacity="${night ? 0.06 : 0.09}" style="mix-blend-mode:screen"/>`; }
  return [pool, beam];
}
// an iron bedstead (head at z1): posts with brass knobs, rails, bars; ticking mattress, sheet, cover, pillow; the sleepers'
// card. o: who, cover { kind, col, patches }, wood (a wooden cottage bed instead), empty (covers thrown back), over
function bed3(K, Ls, S, x0, x1, z0, z1, o = {}) {
  const mx = (x0 + x1) / 2, seed = o.seed || 68000, cov = o.cover || {}, quilt = cov.kind === "quilt", qc = cov.col || (quilt ? "#c8605a" : "#eeece6"), fr = o.wood ? "#8a5a34" : BB.iron; let head = "", foot = "", mid = "";
  const frame = (zf, h, sd) => { let f = "";
    if (o.wood) { f += bx(K, Ls, [x0 - 0.03, 0, zf - 0.025], [x1 + 0.03, h, zf + 0.025], fr, seed + sd, { grain: true }); for (const x of [x0 - 0.05, x1 + 0.05]) f += bx(K, Ls, [x - 0.04, 0, zf - 0.04], [x + 0.04, h + 0.12, zf + 0.04], mix(fr, "#000000", 0.15), seed + sd + 3 + x); return f; }
    const B = [[[x0, 0, zf], [x0, h, zf]], [[x1, 0, zf], [x1, h, zf]]]; f += segs3(K, B, fr, 0.045, 1);
    const Rl = [[[x0, h - 0.04, zf], [x1, h - 0.04, zf]], [[x0, 0.5, zf], [x1, 0.5, zf]]], N = 6; for (let i = 1; i < N; i++) Rl.push([[lerp(x0, x1, i / N), 0.5, zf], [lerp(x0, x1, i / N), h - 0.04 + 0.1 * Math.sin(PI * i / N), zf]]);
    const arch = []; for (let i = 0; i < 8; i++) arch.push([[lerp(x0, x1, i / 8), h - 0.04 + 0.1 * Math.sin(PI * i / 8), zf], [lerp(x0, x1, (i + 1) / 8), h - 0.04 + 0.1 * Math.sin(PI * (i + 1) / 8), zf]]);
    f += segs3(K, Rl.concat(arch), fr, 0.024, 1) + segs3(K, [[[x0 + 0.012, 0.1, zf], [x0 + 0.012, h - 0.05, zf]], [[x1 + 0.012, 0.1, zf], [x1 + 0.012, h - 0.05, zf]]], "#8a90b8", 0.008, 0.6);
    for (const x of [x0, x1]) { const c = toCam(K, [x, h + 0.04, zf]); if (c[2] > 0.3) { const q = scrK(K, c), r = clamp(0.045 * K.f3 / c[2], 2, 60); f += shape(ell(q[0], q[1], r, r, 10), BB.brass, { seed: seed + 9 + x, w: 2 }) + `<circle cx="${n(q[0] - r * 0.3)}" cy="${n(q[1] - r * 0.3)}" r="${n(r * 0.28)}" fill="#fff4c8"/>`; } }
    return f; };
  head = frame(z1 - 0.04, o.wood ? 1.0 : 1.28, 0); foot = frame(z0 + 0.04, o.wood ? 0.6 : 0.82, 20);
  mid += bx(K, Ls, [x0, 0.26, z0 + 0.05], [x1, 0.34, z1 - 0.05], o.wood ? fr : "#4a4a58", seed + 5) + bx(K, Ls, [x0 + 0.01, 0.34, z0 + 0.06], [x1 - 0.01, 0.52, z1 - 0.06], "#e8e4d8", seed + 6);
  { const T = []; for (let x = x0 + 0.06; x < x1; x += 0.09) T.push([[x, 0.36, z0 + 0.058], [x, 0.5, z0 + 0.058]]); for (let z_ = z0 + 0.12; z_ < z1 - 0.1; z_ += 0.09) { T.push([[x0 + 0.008, 0.36, z_], [x0 + 0.008, 0.5, z_]]); T.push([[x1 - 0.008, 0.36, z_], [x1 - 0.008, 0.5, z_]]); } mid += segs3(K, T, "#7a8ab8", 0.006, 0.6); }
  const zc = o.empty ? z1 - 1.15 : z1 - 0.44;
  mid += bx(K, Ls, [x0 - 0.05, 0.42, z0 + 0.08], [x1 + 0.05, 0.585, zc], qc, seed + 7);
  if (quilt) mid += patchTop(K, Ls, x0 - 0.05, x1 + 0.05, z0 + 0.08, zc, 0.588, cov.patches || ["#c8605a", "#e8c070", "#7a9ac8", "#f0e0c8", "#6a8a5a"], seed + 20);
  else { const T = []; for (let i = 1; i < 4; i++) T.push([[lerp(x0, x1, i / 4) + 0.03 * Math.sin(i * 3), 0.588, z0 + 0.1], [lerp(x0, x1, i / 4) - 0.02 * Math.sin(i * 2), 0.588, zc - 0.05]]); mid += segs3(K, T, "#9aa0c4", 0.008, 0.6) + fq(K, Ls, [[x0 - 0.05, 0.588, z0 + 0.08], [x1 + 0.05, 0.588, z0 + 0.08], [x1 + 0.05, 0.588, z0 + 0.7], [x0 - 0.05, 0.588, z0 + 0.7]], [0, 1, 0], cov.blanket || "#8f96b4", seed + 8, { w: 1.6 }) + segs3(K, [[[x0 - 0.05, 0.59, z0 + 0.62], [x1 + 0.05, 0.59, z0 + 0.62]]], "#c85a5a", 0.02, 0.7); }
  if (o.who && !o.empty) mid += bx(K, Ls, [x0 + 0.12, 0.585, z0 + 0.4], [x1 - 0.12, 0.72, z1 - 0.52], qc, seed + 9, { w: 1.6 }) + (quilt ? patchTop(K, Ls, x0 + 0.12, x1 - 0.12, z0 + 0.4, z1 - 0.52, 0.722, cov.patches || ["#e8c070", "#7a9ac8", "#c8605a", "#f0e0c8", "#6a8a5a"], seed + 40) : "");
  if (o.empty) { mid += bx(K, Ls, [x0 + 0.02, 0.52, zc], [x1 - 0.02, 0.53, z1 - 0.44], "#f4f1e8", seed + 10, { w: 1.4 }) + segs3(K, [[[x0 + 0.2, 0.532, zc + 0.1], [mx, 0.532, zc + 0.5]], [[x1 - 0.2, 0.532, zc + 0.2], [mx + 0.1, 0.532, zc + 0.6]], [[mx - 0.2, 0.532, zc + 0.05], [mx + 0.25, 0.532, zc + 0.3]]], "#9aa0c4", 0.008, 0.7) + bx(K, Ls, [x0 - 0.06, 0.585, zc - 0.12], [x1 + 0.06, 0.66, zc + 0.04], qc, seed + 11, { w: 1.8 }); }
  if (!o.who || o.empty) mid += bx(K, Ls, [mx - (x1 - x0) * 0.38, 0.52, z1 - 0.42], [mx + (x1 - x0) * 0.38, 0.66, z1 - 0.08], "#f6f3ec", seed + 12);
  if (o.who && !o.empty) { const c = card(K, [mx, 0.56, z1 - 0.48], MPP, (S_, kk) => { AK = clamp(1 / kk, 0.3, 5); const r = inBed({ who: o.who, cover: cov, qw: o.qw || Math.round((x1 - x0) / MPP / 2 + 20), over: o.over }); AK = 1; return dimG(r, o.lit ?? litK(Ls, [mx, 0.95, z1 - 0.6], 0.74)); }); if (c) mid += c.svg; }
  if (o.onTop) for (const [dx, dz, mpp, build] of o.onTop) { const c = card(K, [mx + dx, 0.59 + (o.who ? 0.13 : 0), z0 + dz], mpp, (S_, kk) => { AK = clamp(1 / kk, 0.3, 5); const r = build(); AK = 1; return dimG(r, litK(Ls, [mx, 0.9, z0 + dz], 0.72)); }); if (c) mid += c.svg; }
  S.add([mx, 0.4, (z0 + z1) / 2], shadowRect(K, x0, x1, z0, z1, 0.3) + head + mid + foot, o.bias || 0);
}
// a chest of drawers / wash stand: a box with drawer fronts (toward -z) and knobs
function chest3(K, Ls, a, b, col, seed, rows = 3, face = "z") { let s = bx(K, Ls, a, b, col, seed, { grain: true }) + bx(K, Ls, [a[0] - 0.02, b[1], a[2] - 0.02], [b[0] + 0.02, b[1] + 0.03, b[2] + 0.02], mix(col, "#000000", 0.18), seed + 9); const T = [], kn = [];
  for (let i = 0; i < rows; i++) { const ya = lerp(a[1] + 0.08, b[1] - 0.02, i / rows) + 0.02, yb = lerp(a[1] + 0.08, b[1] - 0.02, (i + 1) / rows) - 0.02;
    if (face === "z") { const z = a[2] - 0.004, xa = a[0] + 0.04, xb = b[0] - 0.04; T.push([[xa, ya, z], [xb, ya, z]], [[xb, ya, z], [xb, yb, z]], [[xb, yb, z], [xa, yb, z]], [[xa, yb, z], [xa, ya, z]]); kn.push([lerp(xa, xb, 0.25), (ya + yb) / 2, z - 0.01], [lerp(xa, xb, 0.75), (ya + yb) / 2, z - 0.01]); }
    else { const x = (face === "x-" ? a[0] - 0.004 : b[0] + 0.004), za = a[2] + 0.04, zb = b[2] - 0.04; T.push([[x, ya, za], [x, ya, zb]], [[x, ya, zb], [x, yb, zb]], [[x, yb, zb], [x, yb, za]], [[x, yb, za], [x, ya, za]]); kn.push([x, (ya + yb) / 2, lerp(za, zb, 0.25)], [x, (ya + yb) / 2, lerp(za, zb, 0.75)]); } }
  s += segs3(K, T, mix(col, "#1a0a10", 0.55), 0.008, 0.85);
  for (const p of kn) { const c = toCam(K, p); if (c[2] < 0.3) continue; const q = scrK(K, c), r = clamp(0.022 * K.f3 / c[2], 1.4, 30); s += shape(ell(q[0], q[1], r, r, 8), BB.brass, { seed: seed + 20, w: 1.6 }); }
  return s; }
const chair3 = (K, Ls, cx, cz, seed, col = "#8a5a34") => { let s = ""; for (const [a, c] of [[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]]) s += bx(K, Ls, [cx + a - 0.02, 0, cz + c - 0.02], [cx + a + 0.02, c > 0 ? 0.95 : 0.45, cz + c + 0.02], col, seed + a * 10 + c); return s + bx(K, Ls, [cx - 0.22, 0.43, cz - 0.22], [cx + 0.22, 0.47, cz + 0.22], col, seed + 5, { grain: true }) + bx(K, Ls, [cx - 0.2, 0.7, cz + 0.17], [cx + 0.2, 0.92, cz + 0.2], col, seed + 6) ; };
const table3 = (K, Ls, cx, cz, w, d, h, col, seed) => { let s = ""; for (const [a, c] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) s += bx(K, Ls, [cx + a * (w / 2 - 0.04) - 0.025, 0, cz + c * (d / 2 - 0.04) - 0.025], [cx + a * (w / 2 - 0.04) + 0.025, h - 0.03, cz + c * (d / 2 - 0.04) + 0.025], col, seed + a * 3 + c); return s + bx(K, Ls, [cx - w / 2, h - 0.04, cz - d / 2], [cx + w / 2, h, cz + d / 2], col, seed + 7, { grain: true }); };
const framePic = (col = "#c8d0dc") => poly(pp(-90, -120, 90, -120, 90, 120, -90, 120), "#7a4a26", { seed: 68500, w: 3 }) + poly(pp(-70, -100, 70, -100, 70, 100, -70, 100), col, { seed: 68501, w: 2 }) + shape(ell(0, -20, 30, 36, 10), "#8a8ea0", { seed: 68502, w: 1.6 }) + shape(pp(-50, 100, -40, 40, 0, 20, 40, 40, 50, 100), "#6a6e84", { seed: 68503, w: 1.6 }) + ink(pp(-56, -90, -30, -60), { w: 3, col: "#ffffff", op: 0.7 });
// room lights by mode: night (moon at the window), lamp (a warm lamp + the moon), morning (gold from the window)
function roomLights(mode, D, o, t) {
  const w = D.win, wc = [(w.x0 + w.x1) / 2, (w.y0 + w.y1) / 2, D.Rm.z1], Ls = [], lk = o.lamp ?? 1;
  if (mode === "night") { Ls.push(Lt("night", [wc[0], wc[1] - 0.2, wc[2] - 1.1], { R: 3.6, k: 1.2, gr: 520 })); if (o.lampAt) Ls.push(Lt("night", o.lampAt, { R: 1.8, k: 1.3 * lk * flick(t, 5), hot: "#ffd890", gr: 380 * lk })); Ls.push(Lt("night", [0, 1.7, 0.7], { R: 3.2, k: 0.42, glow: 0 })); }
  if (mode === "lamp") { Ls.push(Lt("lamp", o.lampAt || D.lamp, { R: 2.7, k: (0.35 + 0.95 * lk) * flick(t, 5), gr: 300 + 200 * lk })); Ls.push(Lt("lamp", [wc[0], wc[1], wc[2] - 0.9], { R: 2.6, k: 0.6, hot: "#cfe0ff", glow: 0 })); }
  if (mode === "morning") { Ls.push(Lt("morning", [wc[0], wc[1], wc[2] - 0.7], { R: 5, k: 1.35, gr: 560 })); Ls.push(Lt("morning", [0, 1.9, 0.8], { R: 4, k: 0.7, glow: 0 })); }
  return Ls;
}
// the shared start of every bedroom: sky + window + shell + shaft pool; returns the pieces for the set to finish
function roomOpen(K, t, o, D) {
  const mode = o.mode || "night", Rm = D.Rm, Ls = roomLights(mode, D, o, t), F = wallsOf(Rm).map(FrW), w = D.win, Wn = { ...w, z: Rm.z1 }, S = bin(K);
  let s = `<rect width="1080" height="1920" fill="${mode === "morning" ? "#7a6a5a" : "#232a58"}"/>`;
  const [wb, wf] = screenWin(K, Ls, t, Wn, { ...o, mode }), wl = { ...D.wall, holes: [[w.x0 - Rm.x0, w.x1 - Rm.x0, w.y0, w.y1]] };
  s += wb + shell(K, Ls, Rm, [wl, D.wallF || D.wall, D.wall, D.wall], { ceil: D.ceil, floorCol: D.floorCol }) + wf;
  const [pool, beam] = moonShaft(K, Wn, { mode, dir: D.shaft });
  s += pool;
  if (o.curtain !== false) S.add([(w.x0 + w.x1) / 2, 1.2, Rm.z1 - 0.12], laceCurtains(K, Ls, t, Wn, { billow: o.billow || 0, open: D.curtOpen }), 0);
  return { s, S, Ls, F, mode, Wn, beam };
}
const roomClose = (K, t, R_, D, o = {}) => { const { S, Ls, mode, beam, Wn } = R_; let s = S.out() + beam;
  s += motes(K, t, [(Wn.x0 + Wn.x1) / 2 - 0.2, 1.1, Wn.z - 1.1], [0.6, 0.9, 1.0], mode === "morning" ? 44 : 26, 68600, mode === "morning" ? "#fff4d0" : "#dfe8ff");
  if (o.lampAt && mode !== "morning") s += halo3(K, o.lampAt, 0.42, "#ffcf7a", 0.75 * (o.lamp ?? 1), 68610);
  return s + grade(K, Ls, mode, o.amt) + (o.post || ""); };

// ================================================================ 1. THE CONVENT DORM (S04a, S04b, S05; night / morning)
// World: x -2.6..2.6, z 0..4.2 (the back wall), ceiling 3.1. White painted board walls. Back wall: girl A's iron bed (left,
// under the crucifix) | the tall WINDOW (lace, the wire screen, o.slit) | girl B's iron bed (right, under the holy
// picture). Left wall: the wash stand + jug, two capes on pegs. Right front: the chair with folded clothes.
export const DORM = { Rm: { x0: -2.6, x1: 2.6, z0: 0, z1: 4.2, Y: 3.1 }, win: { x0: -0.55, x1: 0.55, y0: 0.75, y1: 2.5 }, wall: { col: BB.board, cover: "panel", wain: { h: 1.05, col: "#dcd8ca", cover: "panel", rail: "#cdc6b4" } }, ceil: "#f0ece0", floorCol: "#a8794c", bedA: [-2.3, -1.22, 2.15, 4.2], bedB: [1.22, 2.3, 2.15, 4.2], shaft: [-0.08, -1, -0.8], curtOpen: 0.26 };
// the Barber going out through the window (card, origin = the sill centre): crouched on the sill, back to us, then gone
function diver(u, t, L) { const k = clamp(u), a = ease(ramp(k, 0, 0.42)), b = ease(ramp(k, 0.28, 0.8)), c = ramp(k, 0.62, 1), id = uid("dv"), cw = BB.sweat, rd = mix(cw, "#3a3a7a", 0.5), tc = "#2e2c40";
  // v6 (Sol r2 FIX 1, restaged): he is already half out through the cut screen, head first. Inside the slit's lens we
  // see his white back tip away and shorten, the seat of his trousers follow it, then only the two sandy shoe soles, which
  // shrink into the night and drop. No hands, no rising or sinking figure: the slit masks everything.
  const sole = (sd) => shape(pp(-30, 60, -38, 10, -32, -46, 0, -66, 32, -46, 38, 10, 30, 60, 0, 70), "#3e2e26", { seed: 69000 + sd, w: 3 }) + shape(pp(-24, 56, -26, 26, 26, 26, 24, 56, 0, 62), "#2a1e1a", { seed: 69001 + sd, w: 2 }) + [0, 1, 2, 3].map((i) => ink(pp(-24, -30 + i * 15, 24, -30 + i * 15), { w: 2.2, col: "#6a5a4a" })).join("") + dots(-28, -50, 56, 100, 14, { seed: 69003 + sd, col: BB.sand, r0: 2.6, op: 0.9 });
  let tr = shape(pp(-170, -220, -196, -380, -150, -520, 0, -566, 150, -520, 196, -380, 170, -220, 0, -196), cw, { seed: 69030, jit: 2, w: 3.4 }) + op_(shape(pp(40, -210, 170, -220, 196, -380, 150, -520, 60, -556, 110, -380), BB.sweatS, { line: false }), 0.5);
  tr += shape(pp(-168, -232, 0, -206, 168, -232, 162, -262, 0, -240, -162, -262), mix(cw, "#9aa0c8", 0.3), { seed: 69031, w: 2.4 }) + dashRow(pp(-160, -246, 0, -222, 160, -246), { seed: 69032, gap: 10, len: 22, col: rd, tw: 1.6, op: 0.6, jit: 0.05 }) + fine(pp(-110, -300, -20, -330, 100, -300), { w: 2.2, col: rd, op: 0.5 }) + fine(pp(0, -260, 6, -540), { w: 1.8, col: rd, op: 0.35 });
  const seat = shape(pp(-150, -84, 150, -84, 172, -230, 0, -262, -172, -230), tc, { seed: 69010, w: 3.2 }) + fine(pp(0, -94, 4, -250), { w: 2, col: "#14121e" });
  const mid = (L.y0 + L.y1) / 2, sq = Math.max(0.02, 1 - 0.98 * a), ss = 1 - 0.4 * b;
  let body = ""; if (a < 0.97) body += `<g transform="translate(0 -230) scale(${ns(1 - 0.25 * a)} ${ns(sq)}) translate(0 230)">${tr}</g>`;
  body = `<g transform="translate(${n(L.cx)} ${n(mid + 190 - 90 * a + 420 * b * b)}) scale(${ns(ss)})">${body + seat}</g>`;
  if (a > 0.3) { const up = ease(ramp(k, 0.2, 0.55)), sy = mid + lerp(120, -40, up) + 380 * c * c, s2 = lerp(1.05, 0.5, ease(ramp(k, 0.3, 1))); for (const sd of [-1, 1]) body += `<g transform="translate(${n(L.cx + sd * 56 * s2 * 1.2)} ${n(sy + (sd > 0 ? 14 : 0))}) rotate(${n(sd * (8 + 10 * c))}) scale(${ns(s2)})">${tube(pp(0, 40, sd * 6, 150, sd * 10, 240), [84, 92, 100], tc, { seed: 69006 + sd, w: 3 })}${sole(sd)}</g>`; }
  let sand = ""; for (let i = 0; i < 16; i++) { const a_ = (t * 1.4 + h2(69050, i)) % 1; sand += `<circle cx="${n(L.cx - 90 + 180 * h2(69051, i))}" cy="${n(L.y0 + a_ * a_ * 260)}" r="${n(2 + 2.5 * h2(69052, i))}" fill="${BB.sand}" opacity="${n(0.9 * (1 - a_) * (1 - k * 0.6))}"/>`; }
  return `<clipPath id="${id}"><path d="${L.d}"/></clipPath><g clip-path="url(#${id})">${body}</g>` + sand; }
// the Barber coming IN through the window, seen from inside (card, origin = the sill centre): the crown of his shadowed
// head, then the neck and the white sweatshirt shoulders rise over the sill, both fists on it, the shears in the right
function enterer(u, t, L) { const k = ease(clamp(u)), id = uid("en"), py = lerp(590, 452, k), sw = 5 * Math.sin(t * 2.1), hr = ease(ramp(k, 0.45, 0.9));
  // v6 (Sol r2 FIX 2, restaged): he is already in the gap of the cut screen and only LEANS in: his shadowed head and the
  // white shoulders come forward and grow inside the slit's lens (which masks him: nothing of him is ever on the wall or
  // the curtain), then the blades rise in front of his chest. His arms stay outside, below the sill.
  const fig = CAST.barber({ still: true, headTilt: 9 - 12 * k + sw * 0.4, arms: ["down", "down"] });
  let s = `<g transform="translate(${n(L.cx - 16 + 22 * k + sw * 0.3)} ${n(py)}) rotate(${n(9 - 11 * k)} 0 -560) scale(${ns(0.96 + 0.16 * k)})">${fig}</g>`;
  if (hr > 0.02) { const a = AK; setInk(clamp(AK / 0.3, 0.2, 5)); AK = AK / 0.3; s += at2(shears({ open: 0.3 + 0.1 * Math.sin(t * 3), gl: hr, part: "blades", cut: 20 }), L.cx + 52, lerp(L.y0 + 190, L.y0 - 40, hr), 0.3, 10 - 4 * hr); AK = a; setInk(clamp(AK, 0.3, 5)); }
  return `<clipPath id="${id}"><path d="${L.d}"/></clipPath><g clip-path="url(#${id})">${s}</g>`; }
const capeOnPeg = (col) => `<circle cx="0" cy="0" r="12" fill="#6a4026" stroke="${PAL.ink}" stroke-width="2"/>` + shape(pp(-50, 10, 50, 10, 120, 130, 140, 640, -140, 640, -120, 130), col, { seed: 69100, w: 3 }) + fine(pp(-40, 60, -70, 620), { w: 2, col: "#0a0a18", op: 0.5 }) + fine(pp(30, 60, 60, 620), { w: 2, col: "#0a0a18", op: 0.5 }) + shape(pp(-40, 10, 40, 10, 60, 70, 0, 96, -60, 70), "#f4f1e8", { seed: 69101, w: 2.2 });
// o: mode "night" | "morning", slit, flap, billow, A / B (the girls' inBed entries: e, up, grip, touch, hx, hug), overA /
// overB (svg over a bed card: cut hairs), people, dive (0..1: the Barber going out over the sill; null = not there), moths
export function dorm3(K, t = 0, o = {}) {
  enter(); const D = DORM, R_ = roomOpen(K, t, o, D), { S, Ls, F } = R_, [ax0, ax1] = D.bedA, [bx0, bx1] = D.bedB, Rm = D.Rm; let s = R_.s;
  s += ragRug(K, Ls, [0, 0, 2.7], 0.5, 0.8, ["#6a7aa8", "#e8e0c8", "#8a5a5a", "#e8e0c8", "#5a6a98"]);
  decalAt(S, K, Ls, F[0].P((ax0 + ax1) / 2 - Rm.x0, 2.25, 0.012), F[0].U, [0, -1, 0], 0.0012, () => crucifix(), 0.25);
  decalAt(S, K, Ls, F[0].P((bx0 + bx1) / 2 - Rm.x0, 2.45, 0.012), F[0].U, [0, -1, 0], 0.0013, () => R.holyPic(), 0.25);
  for (const [zz, c] of [[2.6, "#1e1c2c"], [3.05, "#2c3050"]]) decalAt(S, K, Ls, F[2].P(zz, 1.85, 0.03), F[2].U, [0, -1, 0], 0.0016, () => capeOnPeg(c), 0.2);
  decalAt(S, K, Ls, F[2].P(2.83, 1.92, 0.012), F[2].U, [0, -1, 0], 0.001, () => poly(pp(-560, -22, 560, -22, 560, 22, -560, 22), "#cdc6b4", { seed: 69110, w: 2.4 }), 0.3);
  const A = { c: "girlA", x: 0, e: { blink: 1 }, tilt: -5, ...(o.A || {}) }, B = { c: "girlB", x: 0, e: { blink: 1 }, tilt: 5, ...(o.B || {}) };
  bed3(K, Ls, S, ...D.bedA, { who: [A], cover: { kind: "linen" }, seed: 68100, over: o.overA });
  bed3(K, Ls, S, ...D.bedB, { who: [B], cover: { kind: "linen" }, seed: 68200, over: o.overB });
  S.add([-2.3, 0.4, 1.25], chest3(K, Ls, [-2.56, 0, 0.9], [-2.08, 0.8, 1.6], "#9a6a3e", 69200, 2, "x+") + shadowRect(K, -2.56, -2.08, 0.9, 1.6, 0.25));
  propAt(S, K, Ls, [-2.32, 0.835, 1.25], 0.0011, () => jugBowl(), -0.3);
  S.add([2.1, 0.4, 1.25], shadowRect(K, 1.88, 2.32, 1.03, 1.47, 0.25) + chair3(K, Ls, 2.1, 1.25, 69300) + bx(K, Ls, [1.93, 0.47, 1.1], [2.27, 0.52, 1.4], "#2c3050", 69310) + bx(K, Ls, [1.95, 0.52, 1.12], [2.25, 0.57, 1.38], "#f1eff0", 69320) + bx(K, Ls, [1.98, 0.57, 1.16], [2.2, 0.6, 1.34], "#1e1c2c", 69330));
  for (const [x, z] of [[-1.5, 2.0], [-1.36, 2.02], [1.42, 2.0], [1.56, 2.03]]) S.add([x, 0.05, z], bx(K, Ls, [x - 0.05, 0, z - 0.13], [x + 0.05, 0.07, z + 0.13], "#2a2228", 69400 + x * 10, { w: 1.6 }));
  S.add([2.34, 1, 0.55], shadowRect(K, 2.08, 2.58, 0.2, 0.95, 0.25) + chest3(K, Ls, [2.1, 0, 0.2], [2.58, 2.0, 0.95], "#8a5a34", 69450, 1, "x-"));
  S.add([-0.95, 0.3, 3.95], table3(K, Ls, -0.95, 3.98, 0.34, 0.34, 0.6, "#8a5a34", 69460)); propAt(S, K, Ls, [-0.95, 0.6, 3.98], 0.0008, () => poly(pp(-90, 0, 90, 0, 90, -44, -90, -44), "#2c3050", { seed: 69461, w: 2.4 }) + poly(pp(-80, -44, 84, -44, 84, -78, -80, -78), "#7a2a2a", { seed: 69462, w: 2.4 }) + ink(pp(-60, -100, 60, -100), { w: 5, col: "#5a3a2a" }) + [0, 1, 2, 3, 4, 5, 6].map((i) => `<circle cx="${-50 + i * 17}" cy="${-96 + 14 * Math.sin(i)}" r="7" fill="#5a3a2a"/>`).join(""), -0.3);
  const wpx = (ox) => { const sl = Math.max(0.5, clamp(o.slit || 0)), m = MPP * 1.02, oy = D.win.y0 + 0.02, ym = lerp(D.win.y0, D.win.y1, 0.6), xs = lerp(D.win.x0, D.win.x1, o.slitAt ?? 0.4), w = (0.015 + 0.25 * sl) * Math.min(1, D.win.x1 - D.win.x0), ya = D.win.y0 + 0.07, yb = ym - 0.06, Lp = [], Rp = [];   // the slit's lens in the card's px (screenWin's own shape)
    for (let i = 0; i <= 12; i++) { const v = i / 12, y = -(lerp(ya, yb, v) - oy) / m, b = Math.sin(PI * v) ** 0.8; Lp.push([(xs - w * b * 0.85 - ox) / m, y]); Rp.push([(xs + w * b * 1.1 - ox) / m, y]); }
    return { d: pth(Lp.concat(Rp.reverse())) + "Z", cx: (xs + w * 0.12 - ox) / m, y0: -(ya - oy) / m, y1: -(yb - oy) / m, w: w / m }; };
  if (o.dive != null && o.dive < 0.98) propAt(S, K, null, [0.02, D.win.y0 + 0.02, Rm.z1 - 0.03], MPP * 1.02, () => diver(o.dive, t, wpx(0.02)), -0.6, { lit: 0.95 });
  if (o.enter != null && o.enter > 0.01) { const ox = lerp(D.win.x0, D.win.x1, o.slitAt ?? 0.4) + 0.03; propAt(S, K, null, [ox, D.win.y0 + 0.02, Rm.z1 - 0.03], MPP * 1.02, () => enterer(o.enter, t, wpx(ox)), -0.6, { lit: 0.9 }); }
  for (const p of o.props || []) propAt(S, K, p.unlit ? null : Ls, p.pos, p.mpp || MPP, p.svg, p.bias ?? -0.4, { lit: p.lit });
  castIn(K, S, Ls, o.people);
  s += roomClose(K, t, R_, D, o); return leave(s);
}

// ================================================================ 3. THE TWINS' ROOM (S06 lamplight, S07 morning, S09 night)
// World: x -2..2, z 0..3.6, ceiling 2.5; faded floral wallpaper over a pine wainscot. Back wall: the girl's bed (left, a
// rose patchwork quilt, the rag doll) | the bedside table + lamp | the WINDOW (screen, moths) | the boy's bed (right, blue
// quilt, his toy plane). Right wall: the dresser (hairbrush, the framed photo). A rag rug, wooden blocks.
export const TWIN = { Rm: { x0: -2, x1: 2, z0: 0, z1: 3.6, Y: 2.5 }, win: { x0: -0.42, x1: 0.48, y0: 0.85, y1: 2.0 }, wall: { col: "#e6d8bc", cover: "paper", flower: "#c08484", sp: 0.22, wain: { h: 0.85, col: "#b88a5a", cover: "pine" } }, ceil: "#e8dfc8", floorCol: "#a87444", bedG: [-1.92, -1.0, 1.7, 3.6], bedB: [1.0, 1.92, 1.7, 3.6], lamp: [-0.74, 1.0, 3.3], shaft: [-0.1, -1, -0.85], curtOpen: 0.22, girlHead: [-1.46, 1.05, 3.1] };
const QUILT_G = { kind: "quilt", col: "#c8687a", patches: ["#f0d8c8", "#e8c070", "#8ab07a", "#f4b0b8", "#7a9ac8"] }, QUILT_B = { kind: "quilt", col: "#5a78a8", patches: ["#e8e0c8", "#c8605a", "#e8c070", "#8ab0d8", "#6a8a5a"] };
// o: mode "lamp" | "morning" | "night", lamp 0..1, slit, G / Bo (inBed entries; G.hx.curl false = THE CURL gone), people,
// moths, billow
export function twins3(K, t = 0, o = {}) {
  enter(); const D = TWIN, mode = o.mode || "lamp", lampAt = mode === "morning" ? null : D.lamp, oo = { ...o, mode, lampAt: mode === "night" ? null : lampAt }, R_ = roomOpen(K, t, oo, D), { S, Ls, F } = R_, Rm = D.Rm; let s = R_.s;
  s += ragRug(K, Ls, [0.05, 0, 1.9], 0.8, 0.6, ["#7a5a8a", "#c86a5a", "#e8c070", "#5a7aa8", "#e8e0c8"]);
  decalAt(S, K, Ls, F[0].P(-1.46 - Rm.x0, 1.85, 0.012), F[0].U, [0, -1, 0], 0.0011, () => framePic("#d8c8b0"), 0.25);
  decalAt(S, K, Ls, F[0].P(1.46 - Rm.x0, 1.85, 0.012), F[0].U, [0, -1, 0], 0.0011, () => poly(pp(-110, -80, 110, -80, 110, 80, -110, 80), "#7a4a26", { seed: 69500, w: 3 }) + poly(pp(-92, -62, 92, -62, 92, 62, -92, 62), "#a8c4dc", { seed: 69501, w: 2 }) + g(toyPlane(), { sx: 0.34, r: -14 }), 0.25);
  const G = { c: "twinG", x: 0, e: { blink: 1, mouth: "smile" }, tilt: 5, ...(o.G || {}) }, Bo = { c: "twinB", x: 0, e: { blink: 1 }, tilt: -7, ...(o.Bo || {}) };
  if (!o.pov) bed3(K, Ls, S, ...D.bedG, { who: [G], cover: QUILT_G, wood: true, seed: 68300, onTop: o.doll === "chest" ? [] : [[0.3, 0.45, 0.0009, () => g(ragDoll(), { r: 24 })]], lit: o.litG });
  S.add([0.03, 0.3, 3.42], shadowRect(K, -0.36, 0.42, 3.22, 3.58, 0.25) + chest3(K, Ls, [-0.36, 0, 3.24], [0.42, 0.56, 3.58], "#9a6a3e", 69650, 2));
  propAt(S, K, Ls, [0.2, 0.6, 3.38], 0.0009, () => hairbrush(), -0.3); S.add([-0.24, 0.62, 3.4], bx(K, Ls, [-0.33, 0.59, 3.32], [-0.13, 0.67, 3.48], "#c8687a", 69660, { w: 1.6 }) + bx(K, Ls, [-0.34, 0.67, 3.31], [-0.12, 0.69, 3.49], "#e8c070", 69661, { w: 1.4 }), -0.25);
  if (o.doll === "chest") propAt(S, K, Ls, [0.0, 0.6, 3.4], 0.001, () => ragDoll(), -0.35);
  bed3(K, Ls, S, ...D.bedB, { who: [Bo], cover: QUILT_B, wood: true, seed: 68400, lit: o.litB, onTop: [[-0.22, 0.75, 0.0009, () => g(toyPlane(), { r: -18 })]] });
  S.add([-0.74, 0.3, 3.4], shadowRect(K, -0.92, -0.56, 3.22, 3.58, 0.25) + table3(K, Ls, -0.74, 3.4, 0.36, 0.36, 0.62, "#8a5a34", 69600));
  propAt(S, K, null, [-0.74, 0.62, 3.4], 0.0011, () => tableLamp({ on: mode === "morning" || mode === "night" ? 0 : o.lamp ?? 1 }), -0.2, { lit: mode === "morning" ? 1 : mode === "night" ? 0.7 : 0.75 + 0.3 * (o.lamp ?? 1) });
  S.add([1.74, 0.4, 1.0], shadowRect(K, 1.5, 1.98, 0.5, 1.5, 0.25) + chest3(K, Ls, [1.5, 0, 0.5], [1.98, 0.85, 1.5], "#9a6a3e", 69700, 3, "x-"));
  propAt(S, K, Ls, [1.78, 0.885, 1.25], 0.0011, () => framePic("#e0d4c0"), -0.3); propAt(S, K, Ls, [1.7, 0.9, 0.8], 0.0009, () => hairbrush(), -0.3);
  [[0.5, 1.2, "#c84a3a"], [0.62, 1.28, "#e8c860"], [0.42, 1.34, "#4a7ab8"], [0.55, 1.24, "#6a9a5a", 0.09]].forEach(([x, z, c, y], i) => S.add([x, 0.05, z], bx(K, Ls, [x - 0.045, y || 0, z - 0.045], [x + 0.045, (y || 0) + 0.09, z + 0.045], c, 69800 + i, { w: 1.6 })));
  for (const p of o.props || []) propAt(S, K, p.unlit ? null : Ls, p.pos, p.mpp || MPP, p.svg, p.bias ?? -0.4, { lit: p.lit });
  castIn(K, S, Ls, o.people);
  s += roomClose(K, t, R_, D, oo); if (o.pov) s += povBed(t, typeof o.pov === "number" ? o.pov : 1); return leave(s);
}
// S09's foreground (frame px, night tones): what she sees from her pillow: the pillow's edge, her quilt pulled up to her
// chin, her small fist gripping its hem. Clean shapes, already in moonlight colours (drawn over the graded room).
function povBed(t, z = 1) { const nt = (c, k = 0.52) => mix(c, "#27348e", k), br = breath(t, 1) * 5, P = QUILT_G.patches; let s = "";
  s += shape(pp(-120, 1560 + br, 140, 1470 + br, 420, 1500 + br, 720, 1600 + br, 1000, 1570 + br, 1220, 1640, 1220, 2100, -120, 2100), nt("#c8687a"), { seed: 87000, w: 3.6 });
  for (let i = 0; i < 10; i++) { const x = -60 + (i % 5) * 236 + (i > 4 ? 90 : 0), y = (i > 4 ? 1800 : 1620) + 40 * Math.sin(i * 1.3) + br * 0.6, Q = pp(x, y, x + 200, y + 18, x + 190, y + 168, x - 12, y + 150); s += poly(Q, nt(P[i % P.length], 0.5), { seed: 87010 + i, w: 2.2 }) + dashRow(Q.concat([Q[0]]), { seed: 87030 + i, gap: 13, len: 8, ang: 0, col: "#c8d0f4", tw: 2, op: 0.7 }); }
  s += shape(pp(-120, 1550 + br, 140, 1458 + br, 420, 1488 + br, 720, 1588 + br, 1000, 1558 + br, 1220, 1628, 1220, 1690, 1000, 1622 + br, 720, 1652 + br, 420, 1550 + br, 140, 1520 + br, -120, 1612 + br), nt("#f8f5ee", 0.4), { seed: 87050, w: 3 }) + dashRow(pp(-100, 1586 + br, 140, 1494 + br, 420, 1524 + br, 720, 1624 + br, 1000, 1594 + br, 1200, 1660), { seed: 87051, gap: 16, len: 9, ang: 0, col: "#8a94d0", tw: 2, op: 0.8 });
  s += op_(shape(pp(-120, 1900, 300, 1840, 700, 1900, 1220, 1860, 1220, 2100, -120, 2100), "#141a50", { line: false }), 0.45);
  // FIX 11: HER shoulder at the frame edge (the gown's puffed sleeve, two ringlets fallen over it: one is THE CURL), the
  // arm bent at the elbow and lying on the quilt, the wrist and the fist following the turned-down hem
  const gw = nt(GOWN, 0.42), gs = nt(mix(GOWN, "#5a5aa0", 0.4), 0.42), tw = 4 * Math.sin(t * 5.2);
  s += shape(pp(-140, 1960, -140, 1650 + br, -40, 1600 + br, 90, 1612 + br, 200, 1680 + br, 250, 1790 + br, 240, 1960), gw, { seed: 87060, w: 3.6 }) + op_(shape(pp(60, 1640 + br, 200, 1690 + br, 250, 1790 + br, 240, 1960, 120, 1960, 150, 1790), gs, { line: false }), 0.6) + fine(pp(-60, 1640 + br, 0, 1720, -30, 1860), { w: 2.4, col: "#5a64a8", op: 0.6 }) + fine(pp(60, 1650 + br, 120, 1740, 110, 1880), { w: 2.4, col: "#5a64a8", op: 0.6 });
  { const a = AK; AK = 1.6; setInk(1.6); s += g(ringlet(0, 0, 250, 74, nt(mix(BB.honey, "#7a4a10", 0.3), 0.4), 87070, 10 + br), { x: -6, y: 1420 + br, r: 8 }) + g(theCurl(0, 0, 300, 88, 14 + br), { x: 104, y: 1392 + br, r: -4, sx: 1 }).replace(/<g /, `<g style="filter:brightness(0.86) saturate(0.8)" `); AK = a; setInk(1); }
  s += arm2({ x: 170, y: 1800 + br }, { x: 360, y: 1846 + br * 0.6 }, { x: 560, y: 1800 + br * 0.4 }, { sleeve: gw, skin: nt(SK, 0.4), pose: "grip", scale: 0.56, frame: true, seed: 87080 });
  return z > 1.001 ? `<g transform="translate(540 ${n(1500 + (z - 1) * 2600)}) scale(${ns(z)}) translate(-540 -1500)">${s}</g>` : s; }
// ================================================================ 4. THE COUPLE'S BEDROOM (S10, S11a, S11b, S11c)
// World: x -2..2, z 0..3.8, ceiling 2.5. Back wall: the bedside table + LAMP (it falls: o.lampFall 0..1) | the iron double
// bed (wife left, husband right) | the WINDOW (right, slit). Right wall: the dresser with the purse and coins, a mirror.
export const COUP = { Rm: { x0: -2, x1: 2, z0: 0, z1: 3.8, Y: 2.5 }, win: { x0: 0.98, x1: 1.78, y0: 0.85, y1: 2.05 }, wall: { col: "#d6dcc6", cover: "paper", flower: "#7a9a86", sp: 0.24, wain: { h: 0.9, col: "#c6c0ac", cover: "panel", rail: "#b0a890" } }, ceil: "#e6e4d4", floorCol: "#9a6c42", bed: [-0.86, 0.72, 1.75, 3.8], lamp: [-1.22, 1.02, 3.4], shaft: [-0.5, -1, -0.8], curtOpen: 0.2 };
export function couple3(K, t = 0, o = {}) {
  enter(); const D = COUP, f = clamp(o.lampFall || 0), smashed = f > 0.86, fe = ease(clamp(f / 0.86)), lp = [-1.22 + 0.42 * fe, 0.62 * (1 - fe * fe) + 0.04, 3.42 - 0.5 * fe];
  const mode = o.mode || (o.lampFall != null && !smashed ? "lamp" : "night"), lampAt = mode === "lamp" ? [lp[0], lp[1] + 0.35, lp[2]] : null, oo = { ...o, mode, lampAt, lamp: (o.lamp ?? 1) * (f > 0.5 ? 0.75 + 0.25 * Math.sin(t * 40) : 1) }, R_ = roomOpen(K, t, oo, D), { S, Ls, F } = R_, Rm = D.Rm; let s = R_.s;
  s += ragRug(K, Ls, [-0.1, 0, 1.2], 0.9, 0.5, ["#5a7a6a", "#e8e0c8", "#a8683a", "#e8c070"]);
  decalAt(S, K, Ls, F[0].P(-0.07 - Rm.x0, 1.95, 0.012), F[0].U, [0, -1, 0], 0.0013, () => framePic("#d0d8c8"), 0.25);
  decalAt(S, K, Ls, F[3].P(Rm.z1 - 2.55, 1.55, 0.012), F[3].U, [0, -1, 0], 0.0012, () => shape(ell(0, 0, 170, 220, 18), "#8a5a34", { seed: 70000, w: 3.4 }) + shape(ell(0, 0, 144, 194, 18), "#b8c8e0", { seed: 70001, w: 2.4 }) + op_(shape(pp(-70, -130, -10, -164, -30, 60, -90, 40), "#ffffff", { line: false }), 0.4), 0.25);
  const Wf = { c: "wife", x: -178, e: { blink: 1 }, tilt: -5, ...(o.wife || {}) }, Hb = { c: "husband", x: 170, e: { blink: 1 }, tilt: 6, ...(o.husband || {}) };
  bed3(K, Ls, S, ...D.bed, { who: [Wf, Hb], cover: { kind: "quilt", col: "#6a8a7a", patches: ["#e8e0c8", "#c8605a", "#e8c070", "#8ab0a8", "#5a6a8a"] }, seed: 68500, qw: 400, empty: !!o.bedEmpty });
  S.add([-1.22, 0.3, 3.45], shadowRect(K, -1.42, -1.02, 3.25, 3.65, 0.25) + table3(K, Ls, -1.22, 3.45, 0.4, 0.4, 0.62, "#7a4e2c", 70100));
  if (!smashed) propAt(S, K, null, lp, 0.0011, () => g(tableLamp({ on: oo.lamp * (mode === "lamp" ? 1 : 0) }), { r: 104 * fe }), -0.25, { lit: mode === "lamp" ? 1.05 : 0.72 });
  else { const k = clamp((f - 0.86) / 0.14); for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.3, d = (0.08 + 0.3 * h2(70200, i)) * (0.4 + 0.6 * k), p = [lp[0] + Math.cos(a) * d, 0.012, lp[2] + Math.sin(a) * d * 0.7]; S.add(p, fq(K, Ls, [[p[0] - 0.05, 0.012, p[2]], [p[0] + 0.03, 0.012, p[2] - 0.04], [p[0] + 0.06, 0.012, p[2] + 0.03]], [0, 1, 0], i % 2 ? "#e8d8a8" : "#a8683a", 70210 + i, { w: 1.4, cull: false }), -0.1); }
    S.add([lp[0], 0.05, lp[2]], bx(K, Ls, [lp[0] - 0.07, 0, lp[2] - 0.05], [lp[0] + 0.07, 0.09, lp[2] + 0.05], "#a8683a", 70230, { w: 1.6 })); }
  S.add([1.74, 0.4, 2.6], shadowRect(K, 1.5, 1.98, 2.1, 3.1, 0.25) + chest3(K, Ls, [1.5, 0, 2.1], [1.98, 0.9, 3.1], "#8a5a34", 70300, 3, "x-"));
  propAt(S, K, Ls, [1.74, 0.935, 2.62], 0.00085, () => purseCoins(), -0.3, { lo: 0.8 });
  S.add([-1.6, 0.4, 0.9], chair3(K, Ls, -1.6, 0.9, 70400) + bx(K, Ls, [-1.78, 0.47, 0.74], [-1.42, 0.53, 1.06], "#5a4a3c", 70410));
  castIn(K, S, Ls, o.people);
  // S11b: the wife's hand grabbing the quilt, close in the foreground (frame px)
  if (o.grab) { const gk = ease(o.grab), qx = 760 - 40 * gk, qy = 1560 - 30 * gk; let p = shape(pp(380, 2000, 470, 1700, 640, 1560 - 30 * gk, 900, 1500, 1180, 1560, 1180, 2000), "#6a8a7a", { seed: 70450, w: 3.6 }) + [0, 1, 2, 3, 4].map((i) => fine(pp(qx + 10, qy + 40, qx - 200 + i * 110, qy + 180 + 40 * gk, qx - 280 + i * 150, 1960), { seed: 70451 + i, w: 2.6, col: "#3a4a4a", op: 0.7 })).join("") + poly(pp(520, 1760, 640, 1740, 660, 1860, 530, 1880), "#e8c070", { seed: 70460, w: 2 }) + poly(pp(900, 1640, 1030, 1650, 1030, 1780, 890, 1770), "#c8605a", { seed: 70461, w: 2 }) + dashRow(pp(470, 1700, 640, 1560 - 30 * gk, 900, 1500, 1180, 1560), { seed: 70462, gap: 14, len: 8, ang: 0, col: "#f8f4ea", tw: 2.2, op: 0.85 });
    p += arm({ edge: "right", at: 0.9 }, { x: qx + 150 - 30 * gk, y: qy + 60 }, { sleeve: "#f2dfe2", skin: SK, pose: gk > 0.5 ? "grip" : "open", scale: 0.8, frame: true }); oo.post = `<g style="filter:brightness(0.86)">${p}</g>`; }
  s += roomClose(K, t, R_, D, oo); return leave(s);
}

// ================================================================ 6. THE TAYLORS' BEDROOM (S13 night, S15 lamp on)
// World: x -2.6..2.6, z 0..3.8, ceiling 2.5. Back wall: the double bed (Mr Taylor left, Mrs Taylor right, nearest the
// window) | the lamp table | the WINDOW (lace breathing, o.slit) | the girls' small bed. Right wall: the dresser with the
// desk FAN (turning slowly). Left wall: the vanity with the perm curlers under an oval mirror.
export const TAY = { Rm: { x0: -2.6, x1: 2.6, z0: 0, z1: 3.8, Y: 2.5 }, win: { x0: 0.0, x1: 0.88, y0: 0.85, y1: 2.05 }, wall: { col: "#cfd8e2", cover: "paper", flower: "#8a7aa8", sp: 0.24, wain: { h: 0.9, col: "#e4e0d4", cover: "panel", rail: "#c8c2b2" } }, ceil: "#e8e8e4", floorCol: "#a07248", bed: [-2.02, -0.42, 1.75, 3.8], bedG: [1.26, 2.24, 1.95, 3.8], lamp: [-0.2, 1.02, 3.4], shaft: [-0.12, -1, -0.85], curtOpen: 0.24 };
export function taylor3(K, t = 0, o = {}) {
  enter(); const D = TAY, mode = o.mode || "night", oo = { ...o, mode, lampAt: mode === "lamp" ? D.lamp : null }, R_ = roomOpen(K, t, oo, D), { S, Ls, F } = R_, Rm = D.Rm; let s = R_.s;
  s += ragRug(K, Ls, [0.4, 0, 1.6], 0.95, 0.6, ["#6a6a9a", "#e8e0c8", "#b8687a", "#e8c070", "#5a7aa8"]);
  decalAt(S, K, Ls, F[0].P(-1.22 - Rm.x0, 1.95, 0.012), F[0].U, [0, -1, 0], 0.0014, () => framePic("#d8d0c0"), 0.25);
  decalAt(S, K, Ls, F[2].P(1.1, 1.5, 0.012), F[2].U, [0, -1, 0], 0.0012, () => shape(ell(0, 0, 170, 220, 18), "#c9a64a", { seed: 70500, w: 3.4 }) + shape(ell(0, 0, 146, 196, 18), "#b8c8e0", { seed: 70501, w: 2.4 }) + op_(shape(pp(-70, -130, -10, -164, -30, 60, -90, 40), "#ffffff", { line: false }), 0.4), 0.25);
  const Mr = { c: "mrTaylor", x: -178, e: { blink: 1 }, tilt: -6, ...(o.mr || {}) }, Mrs = { c: "taylor", x: 172, e: { blink: 1 }, tilt: 5, ...(o.mrs || {}) };
  bed3(K, Ls, S, ...D.bed, { who: [Mr, Mrs], cover: { kind: "quilt", col: "#7a6a9a", patches: ["#e8e0c8", "#b8687a", "#e8c070", "#8ab0d8", "#f4b0b8"] }, seed: 68600, qw: 400 });
  if (o.girlsUp) bed3(K, Ls, S, ...D.bedG, { empty: true, cover: { kind: "quilt", col: "#c8687a", patches: QUILT_G.patches }, wood: true, seed: 68700 });
  else bed3(K, Ls, S, ...D.bedG, { who: [{ c: "dau1", x: -112, e: { blink: 1 }, tilt: -8 }, { c: "dau2", x: 112, e: { blink: 1 }, tilt: 6 }], cover: { kind: "quilt", col: "#c8687a", patches: QUILT_G.patches }, wood: true, seed: 68700, qw: 250 });
  S.add([-0.2, 0.3, 3.5], shadowRect(K, -0.38, -0.02, 3.3, 3.66, 0.25) + table3(K, Ls, -0.2, 3.5, 0.36, 0.36, 0.62, "#7a4e2c", 70600));
  propAt(S, K, null, [-0.2, 0.62, 3.5], 0.0011, () => tableLamp({ on: mode === "lamp" ? 1 : 0 }), -0.2, { lit: mode === "lamp" ? 1.05 : 0.72 });
  S.add([2.34, 0.4, 1.2], shadowRect(K, 2.1, 2.58, 0.7, 1.7, 0.25) + chest3(K, Ls, [2.1, 0, 0.7], [2.58, 0.9, 1.7], "#8a5a34", 70700, 3, "x-"));
  propAt(S, K, Ls, [2.32, 0.935, 1.2], 0.0011, () => jugBowl(), -0.3, { lo: 0.8 });
  // the desk fan on a stand by the window, turning
  S.add([1.06, 0.35, 3.56], shadowRect(K, 0.9, 1.22, 3.4, 3.72, 0.25) + table3(K, Ls, 1.06, 3.56, 0.3, 0.3, 0.72, "#7a4e2c", 70650)); propAt(S, K, Ls, [1.06, 0.72, 3.56], 0.0011, () => deskFan({ t }), -0.2, { lo: 0.82 });
  // her slippers by the bed, his boots; a second picture + a wall calendar's blank leaf on the left wall
  for (const [x, z, c, i] of [[-0.3, 2.3, "#c88a9a", 0], [-0.18, 2.34, "#c88a9a", 1], [-0.28, 2.9, "#4a3a30", 2], [-0.16, 2.92, "#4a3a30", 3]]) S.add([x, 0.04, z], bx(K, Ls, [x - 0.045, 0, z - 0.12], [x + 0.045, i > 1 ? 0.16 : 0.06, z + 0.12], c, 70660 + i, { w: 1.6 }));
  decalAt(S, K, Ls, F[2].P(2.5, 1.72, 0.012), F[2].U, [0, -1, 0], 0.0013, () => framePic("#c8d8c8"), 0.25);
  decalAt(S, K, Ls, F[2].P(1.95, 1.6, 0.012), F[2].U, [0, -1, 0], 0.001, () => poly(pp(-70, -100, 70, -100, 70, 100, -70, 100), "#f0e8d4", { seed: 70670, w: 2.4 }) + poly(pp(-70, -100, 70, -100, 70, -60, -70, -60), "#b8687a", { seed: 70671, w: 2 }) + [0, 1, 2, 3].map((i) => `<path d="M-52,${-36 + i * 30}H52" stroke="#c8bca0" stroke-width="4"/>`).join(""), 0.25);
  S.add([-2.36, 0.4, 1.1], shadowRect(K, -2.58, -2.14, 0.6, 1.6, 0.25) + chest3(K, Ls, [-2.58, 0, 0.6], [-2.14, 0.76, 1.6], "#e4dccc", 70800, 2, "x+"));
  propAt(S, K, Ls, [-2.34, 0.79, 1.1], 0.0009, () => curlers(), -0.3, { lo: 0.8 }); propAt(S, K, Ls, [-2.36, 0.79, 0.78], 0.0008, () => hairbrush(), -0.3);
  S.add([-1.7, 0.3, 1.9], chair3(K, Ls, -1.75, 1.95, 70900, "#e4dccc") + bx(K, Ls, [-1.91, 0.47, 1.82], [-1.59, 0.53, 2.08], "#b8687a", 70910, { w: 1.6 }) + bx(K, Ls, [-1.89, 0.53, 1.84], [-1.61, 0.58, 2.06], "#f1eff0", 70911, { w: 1.6 }) + bx(K, Ls, [-1.86, 0.58, 1.87], [-1.66, 0.61, 2.03], "#8ab0d8", 70912, { w: 1.4 }));
  castIn(K, S, Ls, o.people);
  s += roomClose(K, t, R_, D, oo); return leave(s);
}

// ================================================================ 8. THE JAIL CELL (S18a)
// World: x -1.5..1.5, z 0..3.2, ceiling 2.8; stone. The camera is outside the bars (z 0.45) looking in. The cot along the
// back wall, the high barred window (right) with its moon shaft, a tin cup + plate, a bucket. o.dolan = his card options.
export const JAIL = { Rm: { x0: -1.4, x1: 1.4, z0: 0, z1: 2.5, Y: 2.7 }, win: { x0: 0.35, x1: 1.05, y0: 1.8, y1: 2.35 }, cot: [-1.25, 0.6, 1.72, 2.45] };
export function jail3(K, t = 0, o = {}) {
  enter(); const D = JAIL, Rm = D.Rm, w = D.win, Ls = [Lt("night", [0.3, 1.5, 1.6], { R: 2.6, k: 1.3, gr: 500 }), Lt("night", [0, 1.6, -0.6], { R: 3, k: 0.55, hot: "#ffd890", glow: 0 })], S = bin(K), F = wallsOf(Rm).map(FrW);
  let s = `<rect width="1080" height="1920" fill="#232a58"/>`; const G = [[w.x0, w.y0, Rm.z1 + 0.25], [w.x1, w.y0, Rm.z1 + 0.25], [w.x1, w.y1, Rm.z1 + 0.25], [w.x0, w.y1, Rm.z1 + 0.25]], q = P3(K, G);
  if (q) { s += `<path d="${pth(q)}Z" fill="${BB.skyHi}"/>`; const m = proj(K, [w.x0 + 1.6, 6.2, Rm.z1 + 12]); if (m) s += `<circle cx="${n(m[0])}" cy="${n(m[1])}" r="${n(1.7 * K.f3 / 12)}" fill="#cfe0ff" opacity="0.2"/><circle cx="${n(m[0])}" cy="${n(m[1])}" r="${n(0.7 * K.f3 / 12)}" fill="#f4f8ff"/>`; }
  const stone = { col: "#9a98a4", cover: "stone" };
  s += shell(K, Ls, Rm, [{ ...stone, holes: [[w.x0 - Rm.x0, w.x1 - Rm.x0, w.y0, w.y1]], skirt: false }, { ...stone, skirt: false }, { ...stone, skirt: false }, { ...stone, skirt: false }], { ceil: "#8a8894", floor: "plain", floorCol: "#8a8680" });
  { const T = []; for (let i = 1; i < 5; i++) { const x = lerp(w.x0, w.x1, i / 5); T.push([[x, w.y0, Rm.z1 + 0.1], [x, w.y1, Rm.z1 + 0.1]]); } s += segs3(K, T, "#17151c", 0.035, 1) + casing(K, Ls, { P: (u, y, d = 0) => [w.x0 + u, y, Rm.z1 - d], n: [0, 0, -1], U: [1, 0, 0] }, 0, w.x1 - w.x0, w.y0, w.y1, { col: "#7a7884", depth: 0.25, t: 0.05 }); }
  // the moon shaft: the pool on the floor striped by the bars, the beam
  const dir = [-0.4, -1, -0.5], hit = (p) => { const k = p[1] / -dir[1]; return [p[0] + dir[0] * k, 0.006, p[2] + dir[2] * k]; }, A = [[w.x0, w.y0, Rm.z1], [w.x1, w.y0, Rm.z1], [w.x1, w.y1, Rm.z1], [w.x0, w.y1, Rm.z1]], Fh = A.map(hit), fp = P3(K, Fh);
  if (fp) { s += `<path d="${pth(fp)}Z" fill="#cfe0ff" opacity="0.42" style="mix-blend-mode:screen"/>`; for (let i = 1; i < 5; i++) { const b = P3(K, [lerp3(Fh[0], Fh[1], i / 5 - 0.03), lerp3(Fh[0], Fh[1], i / 5 + 0.03), lerp3(Fh[3], Fh[2], i / 5 + 0.03), lerp3(Fh[3], Fh[2], i / 5 - 0.03)]); if (b) s += `<path d="${pth(b)}Z" fill="#27357a" opacity="0.5"/>`; } }
  // the cot: an iron frame on chains, a thin mattress, a grey blanket folded, a flat pillow
  const [c0, c1, cz0, cz1] = D.cot;
  S.add([(c0 + c1) / 2, 0.3, 2.1], shadowRect(K, c0, c1, cz0, cz1, 0.32) + segs3(K, [[[c0, 0, cz0], [c0, 0.42, cz0]], [[c1, 0, cz0], [c1, 0.42, cz0]], [[c0, 0, cz1], [c0, 0.42, cz1]], [[c1, 0, cz1], [c1, 0.42, cz1]]], BB.iron, 0.04, 1) + bx(K, Ls, [c0, 0.4, cz0], [c1, 0.45, cz1], BB.iron, 71000) + bx(K, Ls, [c0 + 0.02, 0.45, cz0 + 0.02], [c1 - 0.02, 0.55, cz1 - 0.02], "#d8d4c4", 71010) + segs3(K, Array.from({ length: 16 }, (_, i) => [[c0 + 0.08 + i * 0.11, 0.46, cz0 + 0.018], [c0 + 0.08 + i * 0.11, 0.54, cz0 + 0.018]]), "#6a7aa8", 0.008, 0.7) + bx(K, Ls, [c0 + 0.05, 0.55, cz0 + 0.1], [c0 + 0.5, 0.63, cz1 - 0.1], "#f1eee4", 71020) + bx(K, Ls, [c1 - 0.5, 0.55, cz0 + 0.06], [c1 - 0.06, 0.66, cz1 - 0.08], "#7a80a0", 71030) + segs3(K, [[[c1 - 0.5, 0.6, cz0 + 0.058], [c1 - 0.06, 0.6, cz0 + 0.058]]], "#c85a5a", 0.02, 0.8));
  S.add([1.1, 0.1, 1.6], shadowRect(K, 0.96, 1.26, 1.46, 1.76, 0.3) + bx(K, Ls, [0.98, 0, 1.48], [1.24, 0.3, 1.74], "#6a707e", 71100) + segs3(K, [[[0.98, 0.3, 1.48], [1.11, 0.46, 1.61]], [[1.24, 0.3, 1.74], [1.11, 0.46, 1.61]]], "#3a3e4a", 0.012, 1));
  propAt(S, K, Ls, [-0.2, 0.01, 1.7], 0.0009, () => shape(ell(0, -6, 130, 34, 14), "#c8ccd4", { seed: 71200, w: 2.6 }) + shape(ell(0, -10, 96, 22, 12), "#a8acb8", { seed: 71201, w: 1.8 }) + shape(pp(170, 0, 162, -120, 250, -120, 242, 0), "#c8ccd4", { seed: 71202, w: 2.6 }) + tube(pp(250, -100, 290, -80, 250, -40), [12, 12, 12], "#c8ccd4", { seed: 71203, w: 2 }), 0);
  castIn(K, S, Ls, o.people);
  s += S.out();
  for (const [i, j] of [[0, 3], [1, 2], [3, 2]]) { const P = P3(K, [A[i], A[j], Fh[j], Fh[i]]); if (P) s += `<path d="${pth(P)}Z" fill="#cfe0ff" opacity="0.09" style="mix-blend-mode:screen"/>`; }
  s += motes(K, t, [0.2, 1.2, 2.2], [0.5, 1.0, 0.8], 30, 71300, "#dfe8ff");
  // the cell bars between us and him (+ the cross rails), their cold edge highlights
  let bars = ""; for (let i = 0; i <= 9; i++) { const x = Rm.x0 + 0.05 + i * 0.3; bars += bx(K, Ls, [x - 0.02, 0, 0.43], [x + 0.02, Rm.Y, 0.47], "#3a3e52", 71400 + i, { w: 2 }) + segs3(K, [[[x - 0.012, 0.05, 0.428], [x - 0.012, Rm.Y, 0.428]]], "#9aa8d8", 0.006, 0.7); }
  for (const y of [0.25, 1.45, 2.6]) bars += bx(K, Ls, [Rm.x0, y - 0.03, 0.42], [Rm.x1, y + 0.03, 0.48], "#34384a", 71450 + y * 10, { w: 2 });
  s += bars + grade(K, Ls, "night", 0.66); return leave(s);
}

// ================================================================ OUTSIDE (the street, Dolan's house): sky, cottages, oaks
// the night sky behind everything: a deep blue gradient to the horizon, stars, the moon, far roofs + the shipyard cranes
function nightSky(K, t, o = {}) {
  const fh = vnorm([K.f[0], 0, K.f[2]]), hz = proj(K, vadd(K.C, fh, 900)), hy = hz ? clamp(hz[1], -300, 2200) : 900, id = uid("sk");
  let s = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2764"/><stop offset="0.7" stop-color="#3550a0"/><stop offset="1" stop-color="#5a78c4"/></linearGradient></defs><rect width="1080" height="1920" fill="#3a4a7a"/><rect width="1080" height="${n(Math.max(20, hy + 30))}" fill="url(#${id})"/>`;
  let a = "", b = ""; for (let i = 0; i < 70; i++) { const az = h2(73000, i) * 2 * PI, el = 0.06 + 1.1 * h2(73000, i, 2), p = vadd(K.C, [Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el)], 700), q = proj(K, p); if (!q || q[0] < 0 || q[0] > 1080 || q[1] < 0 || q[1] > hy) continue; const r = 1.2 + 2 * h2(73000, i, 3); if (Math.sin(t * (1 + h2(73000, i, 4)) + i) > 0) a += cp(q[0], q[1], r); else b += cp(q[0], q[1], r * 0.8); }
  s += `<path d="${a}" fill="#eef4ff" opacity="0.9"/><path d="${b}" fill="#cfe0ff" opacity="0.55"/>`;
  const md = o.moon || [0.45, 0.5, 0.74], m = proj(K, vadd(K.C, vnorm(md), 700)); if (m) { s += `<circle cx="${n(m[0])}" cy="${n(m[1])}" r="150" fill="#cfe0ff" opacity="0.1"/><circle cx="${n(m[0])}" cy="${n(m[1])}" r="92" fill="#cfe0ff" opacity="0.16"/>` + shape(ell(m[0], m[1], 52, 52, 16), "#f4f8ff", { seed: 73100, w: 2 }) + op_(shape(ell(m[0] - 14, m[1] - 8, 12, 9, 8), "#cfdcf4", { line: false }), 0.8) + op_(shape(ell(m[0] + 16, m[1] + 14, 9, 7, 8), "#cfdcf4", { line: false }), 0.8);
    for (let i = 0; i < 3; i++) { const x = m[0] - 260 + i * 190 + ((t * 6 + i * 50) % 120), y = m[1] + 30 + i * 46; s += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${190 - i * 30}" ry="12" fill="#8aa0dc" opacity="0.22"/>`; } }
  // the town's far roofs and the shipyard cranes against the sky
  const T = [], Rf = o.far || { x0: -60, x1: 90, z: 75 };
  for (let i = 0; i < 16; i++) { const x = lerp(Rf.x0, Rf.x1, i / 15) + 3 * h2(73200, i), w = 3 + 3 * h2(73200, i, 2), h = 3.5 + 3 * h2(73200, i, 3), z = Rf.z + 6 * h2(73200, i, 4), P = P3(K, [[x - w, 0, z], [x + w, 0, z], [x + w, h, z], [x, h + 2.2, z], [x - w, h, z]]); if (P) s += `<path d="${pth(P)}Z" fill="#1d2960"/>`; if (i % 5 === 2) { const c = toCam(K, [x - w * 0.4, h * 0.6, z]); if (c[2] > 1) { const q = scrK(K, c), r = 0.5 * K.f3 / c[2]; s += `<rect x="${n(q[0])}" y="${n(q[1])}" width="${n(r)}" height="${n(r * 1.2)}" fill="#ffcf7a" opacity="0.85"/>`; } } }
  for (const [x, z, h, j] of [[-30, 96, 30, 1], [14, 104, 37, -1], [52, 92, 28, 1]]) { T.push([[x, 0, z], [x, h, z]], [[x + 2.4, 0, z], [x + 2.4, h, z]], [[x - 5 * j, h, z], [x + 24 * j, h + 5, z]], [[x + 1.2, h + 7, z], [x + 24 * j, h + 5, z]], [[x + 1.2, h + 7, z], [x - 5 * j, h, z]], [[x + 1.2, h, z], [x + 1.2, h + 7, z]], [[x + 19 * j, h + 4.2, z], [x + 19 * j, h - 13, z]]); for (let k = 0; k < 6; k++) T.push([[x, k * h / 6, z], [x + 2.4, (k + 1) * h / 6, z]]);
    const q = proj(K, [x + 1.2, h + 7.4, z]); if (q) s += `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="${n(3 + 1.5 * Math.sin(t * 2 + x))}" fill="#ff8a6a" opacity="0.9"/>`; }
  return s + segs3(K, T, "#17225a", 0.55, 1);
}
// short grass / weed strokes round world points (one path). h = height in m
function tufts(K, pts, h, col, seed, wM = 0.012, t = 0) { const S_ = []; pts.forEach(([x, z, hk], i) => { for (let j = 0; j < 4; j++) { const dx = (h2(seed, i, j) - 0.5) * 0.3, lean = (h2(seed, i, j + 9) - 0.5) * 0.3 + 0.03 * Math.sin(t * 1.3 + i), hh = h * (hk || 1) * (0.6 + 0.6 * h2(seed, i, j + 5)); S_.push([[x + dx, 0, z], [x + dx + lean * 0.5, hh * 0.6, z]], [[x + dx + lean * 0.5, hh * 0.6, z], [x + dx + lean * 1.3, hh, z]]); } }); return segs3(K, S_, col, wM, 0.95); }
// a raised wooden Gulf Coast cottage facing the street (-z): piers + lattice, clapboard, two screened windows + the door,
// a tin / shingle roof with a chimney, a deep porch (posts, rail, steps). Returns the svg (o.porchSvg sits on the porch).
// o: w (half width), col, roof, trim, rail, winLit [l, r], door (0 shut .. 1 open, a lit doorway), light (porch bulb 0..1)
function cottage(K, Ls, cx, cz, o = {}) {
  const w = o.w || 2.6, fy = 0.7, wy = 3.45, pd = o.pd ?? 1.7, dp = o.depth || 4.6, col = o.col || BB.clap, roofC = o.roof || "#565a74", seed = o.seed || 72000, trim = o.trim || "#f2ead8", ry = wy + 1.45;
  const Fr = { P: (u, y, d = 0) => [cx - w + u, y, cz - d], n: [0, 0, -1], U: [1, 0, 0], w: 2 * w }; let s = "";
  s += fq(K, Ls, [[cx - w, 0, cz], [cx + w, 0, cz], [cx + w, fy, cz], [cx - w, fy, cz]], [0, 0, -1], "#232848", seed, { flat: true, line: false });
  for (const sd of [-1, 1]) { const x = cx + sd * w, nr = [sd, 0, 0]; if (sd * (K.C[0] - x) <= 0) continue; s += fq(K, Ls, [[x, 0, cz], [x, 0, cz + dp], [x, fy, cz + dp], [x, fy, cz]], nr, "#232848", seed + 2, { flat: true, line: false }) + fq(K, Ls, [[x, fy, cz], [x, fy, cz + dp], [x, wy, cz + dp], [x, ry, cz + dp / 2], [x, wy, cz]], nr, mix(col, "#20204a", 0.14), seed + 3 + sd, {});
    const T = []; for (let y = fy + 0.2; y < wy; y += 0.2) T.push([[x, y, cz], [x, y, cz + dp]]); s += segs3(K, T, mix(col, "#3a3a5a", 0.5), 0.008, 0.8);
    const wq = [[x + sd * 0.01, fy + 0.9, cz + 1.6], [x + sd * 0.01, fy + 0.9, cz + 2.5], [x + sd * 0.01, fy + 2.0, cz + 2.5], [x + sd * 0.01, fy + 2.0, cz + 1.6]], wp = P3(K, wq); if (wp) s += `<path d="${pth(wp)}Z" fill="#27305e"/>` + poly(wp, "none", { seed: seed + 5, w: 2.4 }) + segs3(K, [[wq[0], wq[1]], [wq[1], wq[2]], [wq[2], wq[3]], [wq[3], wq[0]]], trim, 0.07, 1); }
  const dW = [w - 0.44, w + 0.44, fy, fy + 2.06], wins = [[0.5, 1.5, fy + 0.85, fy + 2.02], [2 * w - 1.5, 2 * w - 0.5, fy + 0.85, fy + 2.02]], lit = o.winLit || [0, 0];
  wins.forEach(([a, b, c, d], i) => { const G = [Fr.P(a, c, -0.04), Fr.P(b, c, -0.04), Fr.P(b, d, -0.04), Fr.P(a, d, -0.04)], gq = P3(K, G); if (!gq) return; const px = pxAt(K, cen(G)), [mid, md] = meshPat(clamp(0.014 * px, 2.4, 14), 0, lit[i] ? "#7a5a2a" : "#b8c6ee", clamp(0.002 * px, 0.5, 2));
    s += `<path d="${pth(gq)}Z" fill="${lit[i] ? "#ffd27a" : "#27305e"}"/>`; if (lit[i]) for (const [u0, u1] of [[a, lerp(a, b, 0.3)], [lerp(a, b, 0.7), b]]) { const cq = P3(K, [Fr.P(u0, c, -0.03), Fr.P(u1, c, -0.03), Fr.P(u1, d, -0.03), Fr.P(u0, d, -0.03)]); if (cq) s += `<path d="${pth(cq)}Z" fill="#fff0c8" opacity="0.8"/>`; }
    s += md + `<path d="${pth(gq)}Z" fill="url(#${mid})" opacity="0.6"/>` + segs3(K, [[Fr.P(a, (c + d) / 2, -0.02), Fr.P(b, (c + d) / 2, -0.02)]], trim, 0.04, 1) + casing(K, Ls, Fr, a, b, c, d, { sill: true, depth: 0.05, col: trim });
    if (lit[i]) s += halo3(K, cen(G), 0.9, "#ffcf7a", 0.5, seed + 40 + i); });
  { const [a, b, c, d] = dW, G = [Fr.P(a, c, -0.04), Fr.P(b, c, -0.04), Fr.P(b, d, -0.04), Fr.P(a, d, -0.04)], gq = P3(K, G), op = o.door || 0; if (gq) { s += `<path d="${pth(gq)}Z" fill="${op ? "#ffd890" : "#3a2c2c"}"/>`; if (op > 0.02) { const iq = P3(K, [Fr.P(a + 0.1, c, -0.05), Fr.P(b - 0.3, c, -0.05), Fr.P(b - 0.3, d - 0.5, -0.05), Fr.P(a + 0.1, d - 0.5, -0.05)]); if (iq) s += `<path d="${pth(iq)}Z" fill="#f2b860" opacity="0.6"/>`; s += halo3(K, cen(G), 1.3, "#ffcf7a", 0.6 * op, seed + 50); } else s += segs3(K, [[Fr.P(a + 0.1, c + 0.2, 0.01), Fr.P(b - 0.1, c + 0.2, 0.01)], [Fr.P(a + 0.1, c + 1.0, 0.01), Fr.P(b - 0.1, c + 1.0, 0.01)], [Fr.P(a + 0.1, d - 0.15, 0.01), Fr.P(b - 0.1, d - 0.15, 0.01)], [Fr.P(a + 0.1, c + 0.2, 0.01), Fr.P(a + 0.1, d - 0.15, 0.01)], [Fr.P(b - 0.1, c + 0.2, 0.01), Fr.P(b - 0.1, d - 0.15, 0.01)]], "#6a5a4a", 0.02, 0.9); s += casing(K, Ls, Fr, a, b, c, d, { depth: 0.05, col: trim }); } }
  for (const [a, b, c, d] of cutWall(2 * w, fy, wy, [wins[0], dW, wins[1]])) s += cover(K, Ls, Fr, a, b, c, d, { col, cover: "clap" }, seed + 10 + Math.round(a * 10) + Math.round(c * 7));
  // the roof (front slope), its courses, the chimney
  const e = 0.35, RP = [[cx - w - e, wy - 0.12, cz - 0.3], [cx + w + e, wy - 0.12, cz - 0.3], [cx + w + e, ry, cz + dp / 2], [cx - w - e, ry, cz + dp / 2]];
  s += bx(K, Ls, [cx + w * 0.4, ry - 0.6, cz + dp / 2 - 0.3], [cx + w * 0.4 + 0.5, ry + 0.7, cz + dp / 2 + 0.2], "#8a4a3a", seed + 20, { w: 2 });
  s += fq(K, Ls, RP, vnorm([0, dp / 2 + 0.3, -(ry - wy + 0.12)]), roofC, seed + 21, { w: 2.6, cull: false }); { const T = []; for (let i = 1; i < 7; i++) T.push([lerp3(RP[0], RP[3], i / 7), lerp3(RP[1], RP[2], i / 7)]); for (let i = 1; i < 12; i++) T.push([lerp3(RP[0], RP[1], i / 12), lerp3(lerp3(RP[0], RP[1], i / 12), lerp3(RP[3], RP[2], i / 12), 0.12)]); s += segs3(K, T, mix(roofC, "#0a0a20", 0.5), 0.012, 0.8); }
  // the porch: floor, what stands on it, posts + rail, its roof, the steps
  const pz = cz - pd; s += bx(K, Ls, [cx - w, fy - 0.12, pz], [cx + w, fy, cz], "#9a8468", seed + 30, { w: 2.2 });
  { const T = []; for (let x = cx - w + 0.18; x < cx + w; x += 0.18) T.push([[x, fy + 0.002, pz], [x, fy + 0.002, cz]]); s += segs3(K, T, "#5a4a3a", 0.008, 0.6); }
  s += fq(K, Ls, [[cx - w, 0, pz], [cx + w, 0, pz], [cx + w, fy - 0.12, pz], [cx - w, fy - 0.12, pz]], [0, 0, -1], "#2a2e4e", seed + 31, { flat: true, w: 2 }); { const T = []; for (let x = cx - w; x < cx + w; x += 0.22) { T.push([[x, 0, pz - 0.005], [x + 0.58, fy - 0.12, pz - 0.005]]); T.push([[x + 0.58, 0, pz - 0.005], [x, fy - 0.12, pz - 0.005]]); } s += segs3(K, T, mix(trim, "#3a3a6a", 0.35), 0.014, 0.8); }
  s += o.porchSvg || "";
  { const op = clamp(o.door ?? 1), [a, b, c, d] = dW; if (o.door != null && op < 0.97) { const e = lerp(a, b, op), L = [Fr.P(e, c, 0.012), Fr.P(b, c, 0.012), Fr.P(b, d, 0.012), Fr.P(e, d, 0.012)], lq = P3(K, L);   // the door leaf, still closing the rest of the doorway (in front of whoever stands in it)
      if (lq) { s += `<path d="${pth(lq)}Z" fill="#4a3a30" stroke="${PAL.ink}" stroke-width="2.4" stroke-linejoin="round"/>`; const T = []; for (let x = e + 0.12; x < b - 0.04; x += 0.16) T.push([Fr.P(x, c + 0.06, 0.014), Fr.P(x, d - 0.06, 0.014)]); if (T.length) s += segs3(K, T, "#2a2020", 0.012, 0.8); s += segs3(K, [[Fr.P(e, c, 0.014), Fr.P(e, d, 0.014)]], "#ffe2a0", 0.03, 0.9); } } }
  const posts = [-w + 0.1, -0.78, 0.78, w - 0.1];
  if (o.rail !== false) for (const [a, b] of [[posts[0], posts[1]], [posts[2], posts[3]]]) { const T = [[[cx + a, fy + 0.85, pz + 0.1], [cx + b, fy + 0.85, pz + 0.1]], [[cx + a, fy + 0.14, pz + 0.1], [cx + b, fy + 0.14, pz + 0.1]]], B = []; for (let x = a + 0.14; x < b - 0.05; x += 0.14) B.push([[cx + x, fy + 0.14, pz + 0.1], [cx + x, fy + 0.85, pz + 0.1]]); s += segs3(K, B, trim, 0.028, 1) + segs3(K, T, trim, 0.05, 1); }
  for (const x of posts) s += bx(K, Ls, [cx + x - 0.06, fy, pz + 0.04], [cx + x + 0.06, 3.0, pz + 0.16], trim, seed + 32 + x * 10, { w: 2 });
  for (let i = 0; i < 3; i++) s += bx(K, Ls, [cx - 0.62, 0, pz - 0.84 + i * 0.28], [cx + 0.62, (i + 1) * (fy - 0.12) / 3, pz - 0.56 + i * 0.28], "#8a7458", seed + 34 + i, { w: 2 });
  const PR = [[cx - w - 0.3, 3.32, cz], [cx + w + 0.3, 3.32, cz], [cx + w + 0.3, 2.98, pz - 0.3], [cx - w - 0.3, 2.98, pz - 0.3]], under = K.C[1] < 3.0;
  s += fq(K, Ls, PR, [0, under ? -1 : 1, 0], under ? mix(roofC, "#20204a", 0.35) : roofC, seed + 36, { w: 2.6, cull: false, flat: under }) + fq(K, Ls, [[cx - w - 0.3, 2.84, pz - 0.3], [cx + w + 0.3, 2.84, pz - 0.3], [cx + w + 0.3, 3.0, pz - 0.3], [cx - w - 0.3, 3.0, pz - 0.3]], [0, 0, -1], trim, seed + 37, { w: 2.2 });
  if (o.light) s += halo3(K, [cx, 2.78, cz - 0.9], 0.5, "#ffcf7a", 0.9 * o.light, seed + 38) + (() => { const q = proj(K, [cx, 2.78, cz - 0.9]), c = toCam(K, [cx, 2.78, cz - 0.9]); return q && c[2] > 0.4 ? `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="${n(clamp(0.06 * K.f3 / c[2], 2, 30))}" fill="#fff4c8"/>` : ""; })();
  return s;
}
const flame = (t, k = 1) => { const f = 1 + 0.18 * Math.sin(t * 23) + 0.12 * Math.sin(t * 37), lx = 3 * Math.sin(t * 17); return ink(pp(0, -2, 5, 26, 9, 50), { w: 4.6, col: "#d8c090" }) + shape(ell(0, -3, 4.5, 5.5, 8), "#5a2a22", { seed: 73499, w: 1.4 }) + `<circle cx="0" cy="-16" r="${n(30 * k)}" fill="#ffd27a" opacity="0.28" style="filter:blur(8px)"/>` + shape(pp(0, 2, -8 * k, -8 * f, -5 + lx * 0.5, -22 * f * k, lx, -36 * f * k, 6 + lx * 0.5, -20 * f * k, 8 * k, -7 * f), "#ffb03a", { seed: 73500, w: 1.4 }) + shape(pp(0, 0, -4, -7 * f, lx * 0.5, -19 * f * k, 4, -7 * f), "#fff4c0", { line: false }); };   // v6 FIX 11: a matchstick with a small teardrop flame at its head (no star flare)
function swingBench() { const w = "#e8e2d0", wd = "#8a8478"; let s = ""; for (const sd of [-1, 1]) s += ink(pp(sd * 330, -780, sd * 322, -250), { w: 4, col: "#8a90a8", taper: 0.04 }) + ink(pp(sd * 330, -780, sd * 300, -30), { w: 3, col: "#8a90a8", taper: 0.04 });
  s += poly(pp(-340, -470, 340, -470, 340, -440, -340, -440), w, { seed: 73600, w: 2.4 }); for (let i = -6; i <= 6; i++) s += poly(pp(i * 50 - 16, -440, i * 50 + 16, -440, i * 50 + 16, -210, i * 50 - 16, -210), w, { seed: 73610 + i, w: 1.8 });
  return s + poly(pp(-350, -40, 350, -40, 364, 0, -364, 0), w, { seed: 73630, w: 2.6 }) + poly(pp(-350, 0, 350, 0, 350, 22, -350, 22), wd, { seed: 73631, w: 2 }) + poly(pp(-350, -250, -322, -250, -322, -30, -350, -30), w, { seed: 73632, w: 2 }) + poly(pp(322, -250, 350, -250, 350, -30, 322, -30), w, { seed: 73633, w: 2 }); }
// porch occupants of a cottage -> svg. items: { who, dx, dz, pose, rocker (seated in the rocking chair), gun (the
// shotgun across the knees), match 0..1 (lighting a match at his face), swing (on the porch swing), ... } | { cat: dx } |
// { bench: dx } (the swing itself)
function porchPeople(K, Ls, cx, cz, list, t) { const P = bin(K), fy = 0.7;
  for (const it of list || []) {
    if (it.cat != null) { propAt(P, K, null, [cx + it.cat, fy + 0.87, cz - 1.6], 0.0007, () => witnessCat({ t, dim: 0.8 }), 0, { lit: 1 }); continue; }
    if (it.bench != null) { propAt(P, K, Ls, [cx + it.bench + (it.sway || 0), fy + 0.46, cz - (it.dz ?? 0.75)], MPP, () => swingBench(), 0.05, { lo: 0.75 }); continue; }
    const [bw, bh, legH] = DIMS[it.who], top = -(bh + legH), pos = [cx + it.dx + (it.sway || 0), fy, cz - (it.dz ?? 0.85)], o = { ...it, pos, noShadow: true }, seat = it.who === "kid" ? 136 : 205;
    if (it.gun) { o.arms = [{ to: [-bw * 0.55, -seat - 34], pose: "grip", elbow: [-bw * 0.9, top + bh * 0.6] }, { to: [bw * 0.5, -seat - 40], pose: "grip", elbow: [bw * 0.95, top + bh * 0.6] }]; o.front = g(shotgun(), { x: 10, y: -seat - 46, r: -6, sx: 0.95 }); }
    if (it.match != null) { o.arms = [{ to: [-bw * 0.14, top + bh * 0.06], pose: "open", elbow: [-bw * 0.95, top + bh * 0.5] }, { to: [bw * 0.2, top + bh * 0.1], pose: "grip", elbow: [bw * 1.0, top + bh * 0.52] }]; o.front = g(flame(t, 0.4 + 0.6 * it.match), { x: bw * 0.16, y: top - 26 }); o.lit = 1.12; }
    if (it.rocker) propAt(P, K, Ls, pos, MPP, () => g(rocker(), { y: -205 }), 0.04, { r: it.r || 0, lo: 0.72 });
    castIn(K, P, Ls, [o]); }
  return P.out(); }
// ================================================================ 5. THE STREET AT NIGHT (S12a, S12b)
// World: the dirt road runs along x (z -3..2); a white picket fence at z 3.3; the cottages' porches face it (fronts at
// z 6, centres STREET.cott); wooden power poles with streetlamps at z 2.6 (STREET.poles; o.lamps 0..1 lights them one by
// one down the road); live oaks with Spanish moss behind and between; fireflies; the far roofs + the shipyard cranes.
// o: lamps, porch { cottage index: [items] }, yard [people entries | { hound: { walk }, pos }], leash [a, b] (world),
// porchLight { i: 0..1 }, winLit { i: [l, r] }
export const STREET = { cz: 6, cott: [-12.5, -4.5, 3.5, 11.5, 19.5, 27.5], poles: [-16.5, -8.5, -0.5, 7.5, 15.5, 23.5, 31.5], pz: 2.6 };
export function street3(K, t = 0, o = {}) {
  enter(); const ST = STREET, N = ST.poles.length, lam = o.lamps ?? 0, on = ST.poles.map((_, i) => { const v = clamp(lam * (N + 0.6) - i); return v <= 0 ? 0 : v >= 1 ? 1 : (Math.sin(t * 46 + i * 3) > -0.3 ? 0.85 : 0.12); });
  const pl = (i) => o.porchLight?.[i] ?? (i % 2 ? 0.9 : 0), Ls = [Lt("night", [K.C[0] + 5, 16, K.C[2] - 4], { R: 70, k: 0.42, amb: 0.3, glow: 0 })];
  ST.cott.forEach((cx, i) => { if (pl(i) > 0) Ls.push(Lt("night", [cx, 2.7, ST.cz - 0.9], { R: 2.6, k: 1.2 * pl(i), hot: "#ffd890", gr: 300 })); });
  ST.poles.forEach((px, i) => { if (on[i] > 0) { Ls.push(Lt("night", [px, 4.38, ST.pz - 0.45], { R: 1.5, k: 1.5 * on[i], hot: "#ffd890", gr: 300 })); Ls.push(Lt("night", [px, 0.5, ST.pz - 0.45], { R: 3.4, k: 1.6 * on[i], hot: "#ffd890", gr: 440 })); } });
  let s = nightSky(K, t, o); const S = bin(K);
  s += R.litPlane(K, Ls, [[-70, 0, -30], [90, 0, -30], [90, 0, 70], [-70, 0, 70]], [0, 1, 0], BB.dirt, 73700, { line: false });
  { const T = []; for (const z of [-1.5, -0.7, 0.5, 1.3]) for (let x = -30; x < 44; x += 2) T.push([[x, 0.01, z + 0.12 * Math.sin(x * 0.7 + z)], [x + 1.7, 0.01, z + 0.12 * Math.sin((x + 1.7) * 0.7 + z)]]); s += segs3(K, T, "#8a7048", 0.05, 0.55); }
  { const P = []; for (let x = -30; x < 44; x += 0.55) P.push([x, 3.05 + 0.2 * h2(73800, Math.round(x * 4)), 0.8 + 0.6 * h2(73801, Math.round(x * 4))]); for (let i = 0; i < 60; i++) P.push([-28 + 70 * h2(73802, i), -2.6 - 2 * h2(73803, i), 0.7]); s += tufts(K, P, 0.3, "#5a7a4a", 73810, 0.014, t); }
  // the picket fence (gaps at each gate)
  { const V = [], Rr = []; for (let x = -30; x < 44; x += 0.2) { if (ST.cott.some((c) => Math.abs(x - c) < 0.75)) continue; V.push([[x, 0, 3.3], [x, 0.82 + 0.06 * (Math.round(x * 5) % 2), 3.3]]); } for (const c of [-34].concat(ST.cott)) { const a = c + 0.75, b = (ST.cott.find((q) => q > c) ?? 44) - 0.75; Rr.push([[a, 0.28, 3.3], [b, 0.28, 3.3]], [[a, 0.66, 3.3], [b, 0.66, 3.3]]); } S.add([K.C[0], 0.4, 3.3], segs3(K, Rr, "#d8d4c4", 0.04, 1) + segs3(K, V, "#eeeae0", 0.07, 1)); }
  ST.cott.forEach((cx, i) => { const c = toCam(K, [cx, 1.5, ST.cz]); if (c[2] < -4 || Math.abs(cx - K.C[0]) > 34) return;
    S.add([cx, 1, ST.cz - 0.9], cottage(K, Ls, cx, ST.cz, { seed: 72000 + i * 100, col: [BB.clap, "#d8dcc8", "#e6dcc8", "#d4dce4", BB.clap, "#dcd8c8"][i % 6], roof: ["#565a74", "#6a5a5a", "#4e5a6a"][i % 3], winLit: o.winLit?.[i] ?? [i % 2, (i + 1) % 3 === 0 ? 1 : 0], light: pl(i), porchSvg: porchPeople(K, Ls, cx, ST.cz, o.porch?.[i], t) })); });
  // live oaks + moss (behind the cottages and in the yards), fireflies
  [[-8.5, 13, 0.011, 1], [-0.5, 12, 0.012, 2], [7.5, 14, 0.011, 3], [15.5, 12, 0.012, 4], [23.5, 13, 0.011, 5], [-17, 12.5, 0.011, 6]].forEach(([x, z, mpp, i]) => propAt(S, K, null, [x, 0, z], mpp, () => oak({ t, seed: 66200 + i * 31, col: "#222e5a", leaf: "#2a3c70", moss: "#7488b8" }), 0, { lit: 1 }));
  [[-0.4, 4.3, 0.0055, 9], [15.6, 4.5, 0.005, 10]].forEach(([x, z, mpp, i]) => propAt(S, K, null, [x, 0, z], mpp, () => oak({ t, seed: 66200 + i * 31, col: "#2c3a66", leaf: "#34487c", moss: "#8a9cc8", k: 1.3 }), 0, { lit: 1 }));
  // the power poles: crossarm, insulators, wires, the lamp on its bracket (lit: a warm cone + pool)
  ST.poles.forEach((px, i) => { const z = ST.pz; let p = bx(K, Ls, [px - 0.09, 0, z - 0.09], [px + 0.09, 6.4, z + 0.09], "#6a5440", 73900 + i, { w: 2 }) + bx(K, Ls, [px - 0.9, 5.7, z - 0.05], [px + 0.9, 5.82, z + 0.05], "#6a5440", 73920 + i, { w: 1.8 }) + segs3(K, [[[px, 4.3, z], [px, 4.55, z - 0.45]], [[px, 4.75, z], [px, 4.55, z - 0.45]]], "#3a3a48", 0.06, 1);
    const lp = [px, 4.45, z - 0.45], c = toCam(K, lp); if (c[2] > 0.4) { const q = scrK(K, c), r = clamp(0.24 * K.f3 / c[2], 3, 120); p += shape(pp(q[0] - r, q[1], q[0] - r * 0.45, q[1] - r * 0.5, q[0] + r * 0.45, q[1] - r * 0.5, q[0] + r, q[1]), "#3e4a44", { seed: 73940 + i, w: 2 }) + shape(ell(q[0], q[1] + r * 0.12, r * 0.3, r * 0.26, 8), on[i] ? "#fff4c8" : "#8a90a8", { seed: 73950 + i, w: 1.6 }); }
    S.add([px, 3, z], p); if (on[i] > 0) S.add([px, 0.2, z - 0.45], beam3(K, [px, 4.35, z - 0.45], [px, 0.02, z - 0.45], 2.1, "#ffd890", 0.2 * on[i]) + halo3(K, lp, 0.45, "#ffcf7a", on[i], 73960 + i), -3); });
  { const T = []; for (let i = 0; i < N - 1; i++) for (const dx of [-0.8, 0.8]) for (let k = 0; k < 6; k++) { const a = k / 6, b = (k + 1) / 6, sag = (u) => 5.86 - 0.5 * Math.sin(PI * u); T.push([[lerp(ST.poles[i], ST.poles[i + 1], a) + dx, sag(a), ST.pz], [lerp(ST.poles[i], ST.poles[i + 1], b) + dx, sag(b), ST.pz]]); } s += segs3(K, T, "#141a44", 0.02, 0.9); }
  for (const y of o.yard || []) { if (y.hound) propAt(S, K, Ls, y.pos, 0.0016, () => hound(y.hound), 0, { lo: 0.78, flip: y.flip ? -1 : 1 }); else castIn(K, S, Ls, [y]); }
  if (o.leash) S.add(o.leash[1], segs3(K, [[o.leash[0], lerp3(o.leash[0], o.leash[1], 0.5).map((v, i) => (i === 1 ? v - 0.08 : v))], [lerp3(o.leash[0], o.leash[1], 0.5).map((v, i) => (i === 1 ? v - 0.08 : v)), o.leash[1]]], "#6a3a20", 0.025, 1), -0.2);
  s += S.out() + fireflies(K, t, [K.C[0] + 4, 1.3, 4.2], [14, 1.1, 2.4], 26, 74000);
  s += grade(K, Ls, "night", o.amt ?? 0.62); if (o.near) s += nearMan(t, o.near); return leave(s);
}
// S12a's foreground (frame px): the nearest porch, close: a man sitting behind his porch rail, half in frame, the shotgun
// across his knees, lighting a match: the flame warms his face (o.flare 0..1), the rest of him stays in moonlight blue.
function nearMan(t, o = {}) { const x = o.x ?? 330, sk_ = o.strike ?? 0.5, lit_ = ramp(sk_, 0.07, 0.12) * (1 - ramp(sk_, 0.86, 0.94)), fl = clamp(o.flare ?? 1) * lit_, sc = 2.5, fy = 2190, bw = 118, bh = 300, seat = 205, top = -(seat + bh), id = uid("nm"), idm = uid("nk"), idg = uid("ng"), hx = x + 8, hy = fy + (top - 96) * sc;
  // FIX 24: the shotgun leans from his right thigh up past his left shoulder (the wooden stock toward us, the barrels up),
  // the left fist closed round the fore-end; the right hand strikes the match on the stock, lifts the flame, lowers it
  const GS = 0.95, GR = rad(32), GX = -30, GY = -seat - 168, GP = (lx, ly) => { const a = -GS * lx, b = GS * ly; return [GX + a * Math.cos(GR) - b * Math.sin(GR), GY + a * Math.sin(GR) + b * Math.cos(GR)]; };
  const sup = GP(110, -8), stk = GP(-170, 22), chin = [bw * 0.3, top + bh * 0.16], low = [bw * 0.62, top + bh * 0.62], mh = kf(sk_, [[0, [stk[0] - 26, stk[1] - 4]], [0.1, [stk[0] + 30, stk[1] - 36]], [0.34, chin], [0.66, chin], [0.9, low], [1, low]]);
  const fig = big(() => CAST.man1({ pose: "sit", e: { look: [0.5, 0.35], lid: 0.45, brow: 0.5, mouth: "tight" }, headTilt: 6, lean: 2 * Math.sin(t * 1.3), arms: [{ to: [sup[0] + 22, sup[1] + 26], elbow: [-bw * 1.06, top + bh * 0.66], pose: "hold" }, { to: mh, elbow: [bw * 1.04, lerp(top + bh * 0.58, top + bh * 0.8, ramp(sk_, 0.66, 0.9))], pose: "pinch" }], prop: g(shotgun(), { x: GX, y: GY, r: 32, sx: -GS, sy: GS }), front: lit_ > 0.02 ? g(flame(t, (0.5 + 0.5 * fl) * lit_), { x: mh[0] - 8, y: mh[1] - 44 }) : "" }), x, fy, sc);
  let s = `<defs><filter id="${id}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0.44 0 0 0 0.02  0 0.52 0 0 0.04  0 0 0.9 0 0.1  0 0 0 1 0"/></filter><radialGradient id="${idg}"><stop offset="0" stop-color="#fff"/><stop offset="0.5" stop-color="#fff" stop-opacity="0.85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><mask id="${idm}"><circle cx="${n(hx + 60)}" cy="${n(hy + 130)}" r="430" fill="url(#${idg})"/></mask></defs>`;
  // the porch post + roof edge behind him, the rocker's back
  s += `<rect x="${n(x - 470)}" y="-20" width="74" height="1960" fill="#aab4dc" stroke="${PAL.ink}" stroke-width="3"/><rect x="${n(x - 470)}" y="-20" width="20" height="1960" fill="#6a78b4" opacity="0.6"/>` + poly(pp(x - 190, hy + 40, x + 200, hy + 40, x + 180, fy - 300, x - 170, fy - 300), "#3c3a6a", { seed: 87100, w: 3 }) + [0, 1, 2, 3].map((i) => ink(pp(x - 110 + i * 78, hy + 60, x - 104 + i * 74, fy - 320), { w: 5, col: "#27264e" })).join("");
  s += `<g filter="url(#${id})">${fig}</g><g mask="url(#${idm})" opacity="${n(0.35 + 0.6 * fl)}"><g style="filter:sepia(0.3) saturate(1.35) brightness(1.04)">${fig}</g></g>`;
  s += `<circle cx="${n(hx + 86)}" cy="${n(hy + 150)}" r="${n(300 + 40 * fl)}" fill="#ffb45a" opacity="${n(0.1 + 0.12 * fl)}" style="mix-blend-mode:screen;filter:blur(40px)"/>`;
  // the porch rail in front of his knees
  s += poly(pp(-40, 1764, x + 560, 1730, x + 560, 1784, -40, 1820), "#b4bee6", { seed: 87110, w: 3.4 }); for (let i = 0; i < 9; i++) { const bx_ = -10 + i * 88; s += poly(pp(bx_, 1822 - i * 4, bx_ + 34, 1820 - i * 4, bx_ + 34, 1960, bx_, 1960), "#98a4d4", { seed: 87120 + i, w: 2.6 }); }
  return s; }
// ================================================================ 7. DOLAN'S HOUSE (S16a): small, unpainted, a lit doorway
// World: the house front at z 6 (centre x 0), a sandy yard, tall weeds; the camera comes in behind the police.
// o: door (1 open), people (Dolan in the doorway, the police on the porch / steps), beams [{ from, to, r }]
export function dolan3(K, t = 0, o = {}) {
  enter(); const cz = 6, Ls = [Lt("night", [K.C[0] + 4, 14, K.C[2] - 5], { R: 60, k: 0.42, amb: 0.3, glow: 0 }), Lt("night", [0, 1.9, cz - 0.7], { R: 3.0, k: 1.5 * (o.door ?? 1), hot: "#ffd890", gr: 420 })];
  let s = nightSky(K, t, { moon: [-0.5, 0.55, 0.7], far: { x0: -70, x1: 70, z: 80 } }); const S = bin(K);
  s += R.litPlane(K, Ls, [[-60, 0, -30], [60, 0, -30], [60, 0, 60], [-60, 0, 60]], [0, 1, 0], BB.sand, 74100, { line: false });
  { const P = []; for (let i = 0; i < 150; i++) { const x = -9 + 18 * h2(74200, i), z = -3 + 12 * h2(74201, i); if (Math.abs(x) < 1.0 && z < 4.3) continue; if (Math.abs(x) < 2.3 && z > 4.2) continue; P.push([x, z, 0.5 + h2(74202, i)]); } s += tufts(K, P.filter((p) => p[1] > 4), 0.75, "#5a7a52", 74210, 0.016, t); S.add([0, 0, 3.9], tufts(K, P.filter((p) => p[1] <= 4), 0.8, "#6a8a5a", 74220, 0.018, t), 0); }
  S.add([0, 1, cz - 0.9], cottage(K, Ls, 0, cz, { seed: 74300, w: 2.2, col: "#8f7a5e", roof: "#6e5e5c", trim: "#a8946e", rail: false, winLit: [1, 0], door: o.door ?? 1, light: 0, porchSvg: (() => { const P = bin(K); castIn(K, P, Ls, (o.people || []).filter((p) => p.pos[2] > cz - 1.75)); return P.out(); })() }));
  propAt(S, K, null, [-6.5, 0, 12], 0.011, () => oak({ t, seed: 66500, col: "#222e5a", leaf: "#2a3c70", moss: "#7488b8" }), 0, { lit: 1 }); propAt(S, K, null, [6.2, 0, 10], 0.01, () => oak({ t, seed: 66540, col: "#222e5a", leaf: "#2a3c70", moss: "#7488b8" }), 0, { lit: 1 });
  castIn(K, S, Ls, (o.people || []).filter((p) => p.pos[2] <= cz - 1.75));
  s += S.out() + fireflies(K, t, [0, 1.2, 3], [7, 1, 3], 16, 74400);
  s += grade(K, Ls, "night", 0.6);
  for (const b of o.beams || []) s += beam3(K, b.from, b.to, b.r || 0.45, "#f4f6ff", b.op || 0.26);
  return leave(s);
}

// ================================================================ CLOSE-UPS (frame px, 1080 x 1920; fn(t, o) -> svg)
const mult = (c, o = 1) => `<rect x="-600" y="-600" width="2280" height="3120" fill="${c}" opacity="${n(o * 100) / 100}" style="mix-blend-mode:multiply"/>`;
const vign = (c = "#141a48", o = 0.5) => { const id = uid("vg"); return `<defs><radialGradient id="${id}" cx="0.5" cy="0.5" r="0.78"><stop offset="0.45" stop-color="${c}" stop-opacity="0"/><stop offset="1" stop-color="${c}" stop-opacity="${o}"/></radialGradient></defs><rect width="1080" height="1920" fill="url(#${id})"/>`; };
// white bed linen: a field with soft fold shadows, crease lines and a woven speckle
function linen(seed, o = {}) { const { x = -300, y = -300, w = 1680, h = 2520, col = BB.linen, folds = 8, ang = 0.5 } = o; let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${col}"/>`;
  for (let i = 0; i < folds; i++) { const cx = x + w * h2(seed, i), cy = y + h * h2(seed, i, 2), L = 260 + 420 * h2(seed, i, 3), a = ang + (h2(seed, i, 4) - 0.5) * 0.9, dx = Math.cos(a) * L, dy = Math.sin(a) * L, wd = 30 + 60 * h2(seed, i, 5), nx = -Math.sin(a) * wd, ny = Math.cos(a) * wd;
    s += op_(shape(pp(cx - dx, cy - dy, cx - dx * 0.3 + nx, cy - dy * 0.3 + ny, cx + dx * 0.4 + nx * 1.2, cy + dy * 0.4 + ny * 1.2, cx + dx, cy + dy, cx + dx * 0.3 - nx * 0.3, cy + dy * 0.3 - ny * 0.3, cx - dx * 0.4 - nx * 0.2, cy - dy * 0.4 - ny * 0.2), "#bfc6e6", { line: false, seed: seed + i }), 0.4) + fine(pp(cx - dx, cy - dy, cx - nx * 0.2, cy - ny * 0.2, cx + dx, cy + dy), { seed: seed + 20 + i, w: 2.2, col: "#8a92c0", op: 0.55 }) + ink(pp(cx - dx * 0.8 + nx * 1.1, cy - dy * 0.8 + ny * 1.1, cx + nx * 1.3, cy + ny * 1.3, cx + dx * 0.8 + nx * 1.1, cy + dy * 0.8 + ny * 1.1), { seed: seed + 40 + i, w: 3, col: "#ffffff", op: 0.7 }); }
  return s + dots(x, y, w, h, 260, { seed: seed + 60, col: "#aab0d4", r0: 1.4, op: 0.35 }); }
// a lace edge along a polyline: a band with eyelets + scallops
function laceEdge(pts, wd, seed) { const d = smooth(pts, false, 20); let a = "", b = ""; for (let i = 0; i < d.length - 1; i++) { const p = d[i], q = d[i + 1], m = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / m, ny = (q[0] - p[0]) / m; a += cp(p[0] + nx * wd, p[1] + ny * wd, wd * 0.42); b += cp(p[0] + nx * wd * 0.42, p[1] + ny * wd * 0.42, wd * 0.13); }
  return tube(pts, pts.map(() => wd * 1.5), "#f8f6f0", { seed, w: 2 }).replace("<path", `<path transform="translate(0,0)"`) + `<path d="${a}" fill="#f8f6f0" stroke="#8a90b8" stroke-width="1.6"/><path d="${b}" fill="#aab0d4"/>` + dashRow(pts, { seed: seed + 1, gap: 12, len: 6, ang: 0, col: "#aab0d4", tw: 1.6, op: 0.8 }); }
// a shaft of moon / sun across a close-up, carrying the screen mesh's shadow
function shaft2(P, o = {}) { const [mid, md] = meshPat(o.cell || 26, o.ang ?? 12, o.night === false ? "#a8742a" : "#27357a", 2.2), d = "M" + P.map((p) => `${n(p[0])},${n(p[1])}`).join("L") + "Z"; return md + `<path d="${d}" fill="${o.col || "#dfe8ff"}" opacity="${o.op ?? 0.5}" style="mix-blend-mode:screen;filter:blur(${o.blur ?? 5}px)"/><path d="${d}" fill="url(#${mid})" opacity="${o.mesh ?? 0.07}"/>`; }
const motes2 = (t, seed, N = 30, col = "#fff4d0", box = [0, 0, 1080, 1920]) => { let a = ""; for (let i = 0; i < N; i++) { const x = box[0] + (h2(seed, i) * box[2] + 30 * Math.sin(t * 0.5 + i * 1.7) + t * 8 * (h2(seed, i, 6) - 0.3)) % box[2], y = box[1] + ((h2(seed, i, 2) * box[3] - t * 14 * (0.4 + h2(seed, i, 3))) % box[3] + box[3]) % box[3]; a += cp(x, y, 2 + 3.5 * h2(seed, i, 4)); } return `<path d="${a}" fill="${col}" opacity="0.6"/>`; };
const breath = (t, s = 0) => Math.sin(2 * PI * t / 3.6 + s);
// S01a (FRAME 0, hero): her long dark braid across the white pillow in a moon shaft; his hand brings the open SHEARS in
// from the top edge and the blades open round the braid. o: slide 0..1 (the hand's travel; default by t, already in frame
// at t 0), blades 0..1 (open; default opens at t 0.3-0.9), push 0..1, lid (her closed eye trembles)
export function braidClose(t = 0, o = {}) {
  enter(); const sl = o.slide ?? ease(ramp(t, -0.5, 1.5)), bl = o.blades ?? 0.14 + 0.86 * ease(ramp(t, 0.3, 0.9)), pu = o.push ?? 0, br = breath(t);
  let s = linen(75000, { folds: 9 });
  s += laceEdge(pp(-60, 420, 300, 330, 700, 300, 1140, 360), 30, 75100) + op_(shape(pp(-100, 300, 400, 210, 1180, 250, 1180, 120, -100, 150), "#aab2da", { line: false }), 0.5) + linen(75150, { y: -300, h: 520, folds: 3 }).replace(/<rect[^>]*\/>/, "") ;
  // her nightgown shoulder + the sheet turned down, bottom left
  s += shape(pp(-80, 1990, -60, 1700, 160, 1640, 420, 1760, 560, 1990), GOWN, { seed: 75200, w: 3.4 }) + fine(pp(120, 1700, 260, 1800, 330, 1960), { w: 2.4, col: "#8a92c0", op: 0.6 }) + dashRow(pp(-40, 1730, 170, 1670, 400, 1780), { seed: 75201, gap: 12, len: 6, ang: 0, col: "#b8b0d0", tw: 2, op: 0.8 });
  // her head (cheek + closed eye at the frame edge), then the braid from behind her ear across the pillow
  const hy = 1470 + br * 3, hr0 = 24 + 1.2 * br; s += attachedNeck({ base: { x: -330, y: 2080 }, head: { x: 40, y: hy }, rot: hr0, scale: 6.6, jaw: 66, wTop: 150, wBot: 176, skin: SK, skinS: mix(SK, "#8a4a60", 0.4), lw: 3 }) + big(() => head("girlA", { blink: o.lid ?? 1, mouth: "line", brow: -0.2 }, { noBraid: true }), 40, hy, 6.6, hr0);
  const B = pp(250, 1500 + br * 3, 430, 1330 + br * 2, 660, 1235 + br, 900, 1180, 1160, 1150);
  s += op_(tube(B.map(([x, y]) => [x + 16, y + 26]), [150, 170, 160, 150, 140], "#8088c0", { line: false }), 0.4);
  { const a = AK; AK = 1; s += braid(B, 152, HAIRC.a, 75300, { tie: "#f4f1e8" }); AK = a; }
  // loose hairs on the linen
  for (let i = 0; i < 9; i++) { const x = 300 + 80 * i + 40 * h2(75400, i), y = 1400 - i * 30 + 60 * h2(75401, i); s += ink(pp(x, y, x + 60, y - 40 - 30 * h2(75402, i), x + 150, y - 30 + 40 * h2(75403, i)), { seed: 75410 + i, w: 1.6, col: HAIRC.a, op: 0.7 }); }
  const root = { x: 1250, y: 430 }, wrist = { x: lerp(1150, 1012, sl), y: lerp(562, 744, sl) }, so = { scale: 1.0, open: bl, tilt: lerp(5, -2, sl), ss: 1.12, gl: 0 };   // FIX 33: in from the right edge, the fist and loops below the caption band
  // his shadow falls ahead of the blades
  s += `<g opacity="0.3" transform="translate(46,60)" style="filter:blur(10px) brightness(0)">${shearsHand(root, wrist, { ...so, part: "blades", cut: 300 })}</g>`;
  s += shearsHand(root, wrist, so);
  s += mult("#5566d0", 0.74) + shaft2(pp(230, -100, 760, -100, 1180, 1500, 1180, 2100, 640, 2100), { op: 0.26, cell: 30 });
  // the shears again above the night: the coldest, brightest thing in the frame
  s += shearsHand(root, wrist, { ...so, part: "blades", gl: 0.5 + 0.5 * bl });
  s += motes2(t, 75500, 22, "#dfe8ff", [200, 0, 800, 1900]) + vign("#101848", 0.55);
  return leave(cam2(s, 1.03 + 0.09 * pu, 560, lerp(940, 1060, pu), -1.5 + pu));
}
// S01b: her face on the pillow; her eye snaps open and the pupil slides toward the sound; above her, soft, the white
// sweatshirt shape bends in (his face in shadow). o: open 0..1 (default snaps at u 0.22), look (-1..1), lean 0..1, push
export function eyeClose(t = 0, o = {}) {
  enter(); const op = o.open ?? 0, lk = o.look ?? 0, le = o.lean ?? 0, pu = o.push ?? 0, br = breath(t);
  let s = linen(76000, { folds: 8 }) + shape(ell(520, 1250, 760, 560, 20), "#f8f6f0", { seed: 76100, w: 3.4 }) + op_(shape(ell(600, 1380, 560, 330, 16), "#b8c0e4", { line: false }), 0.4) + laceEdge(pp(-180, 1500, 0, 1690, 300, 1790, 620, 1810, 960, 1740, 1240, 1560), 28, 76110);
  // the braid runs off over the pillow
  { const a = AK; AK = 1; s += braid(pp(760, 1180, 900, 1010, 1010, 760, 1180, 640), 150, HAIRC.a, 76200); AK = a; }
  { const a = AK; AK = 1; const hc = mix(HAIRC.a, "#000000", 0.16); s += shape(pp(170, 1330, 60, 1120, 90, 880, 250, 720, 520, 660, 800, 720, 950, 900, 940, 1140, 860, 1300, 520, 1380), hc, { seed: 76250, jit: 6, w: 3.2 });
    for (let i = 0; i < 16; i++) { const an = PI * (1.02 + 0.96 * i / 15), c_ = Math.cos(an), s_ = Math.sin(an), w_ = 8 * Math.sin(i * 2.7); s += ink(pp(520 + c_ * 300, 1100 + s_ * 330, 520 + c_ * 370 + w_, 1080 + s_ * 380, 520 + c_ * (430 + 20 * Math.sin(i * 1.9)), 1070 + s_ * (420 + 16 * Math.sin(i * 3.1))), { w: 2.2, col: i % 4 === 1 ? mix(HAIRC.a, "#ffffff", 0.3) : mix(HAIRC.a, "#000000", 0.5), seed: 76260 + i, op: 0.8, taper: 0.3 }); }
    for (const [x0, y0, x1, y1, x2, y2, i] of [[110, 930, 30, 880, -30, 900, 0], [90, 1180, 10, 1220, -40, 1190, 1], [300, 720, 260, 640, 300, 590, 2], [930, 960, 1000, 930, 1030, 870, 3]]) s += ink(pp(x0, y0, x1, y1, x2, y2), { w: 3, col: HAIRC.a, seed: 76280 + i, taper: 0.5 }); AK = a; }
  const hr1 = -10 + 7 * lk * op + 0.8 * br; s += attachedNeck({ base: { x: 548, y: 1900 }, head: { x: 520, y: 1180 + br * 2 }, rot: hr1, scale: 6.2, jaw: 66, wTop: 150, wBot: 166, skin: SK, skinS: mix(SK, "#8a4a60", 0.4), lw: 3 });
  s += shape(pp(-100, 2000, -40, 1700, 300, 1600, 540, 1640, 800, 1600, 1140, 1720, 1180, 2000), "#dedcec", { seed: 76300, w: 3.4 }) + laceEdge(pp(290, 1606, 540, 1660, 810, 1606), 16, 76305) + [0, 1].map((i) => fine(pp(300 + i * 420, 1650, 340 + i * 380, 1900), { w: 2.4, col: "#8a92c0", op: 0.5 })).join("");
  s += big(() => head("girlA", { blink: op < 0.5 ? 1 : 0, shock: clamp(op * 1.2 - 0.2), lid: 0.1, look: [lk * 0.95, 0.05], brow: -0.6 * op, mouth: op > 0.6 ? "o" : "line" }, { noBraid: true, hero: true }), 520, 1180 + br * 2, 6.2, hr1);
  // above her: the white sweatshirt bending in, soft, the head a dark shape
  const bx_ = lerp(1180, 900, le), by = lerp(-260, 200, le);
  s += `<g style="filter:blur(7px)">` + op_(shape(pp(bx_ - 670, by - 300, bx_ - 575, by + 225, bx_ - 330, by + 470, bx_ + 30, by + 525, bx_ + 440, by + 350, bx_ + 480, by - 300), "#14164a", { line: false }), 0.55) + shape(pp(bx_ - 620, by - 300, bx_ - 520, by + 200, bx_ - 300, by + 420, bx_ + 40, by + 470, bx_ + 420, by + 300, bx_ + 480, by - 300), "#eef1fb", { seed: 76400, w: 6 }) + op_(shape(pp(bx_ - 300, by + 420, bx_ + 40, by + 470, bx_ + 420, by + 300, bx_ + 300, by + 120, bx_ - 100, by + 260), "#9aa2cc", { line: false }), 0.6) + tube(pp(bx_ - 300, by + 300, bx_ - 190, by + 190, bx_ - 60, by + 110), [210, 230, 300], "#2a2c58", { seed: 76402, w: 4 }) + shape(pp(bx_ - 260, by + 60, bx_ - 60, by + 240, bx_ + 180, by + 260, bx_ + 130, by + 130, bx_ - 80, by + 10), "#d9def2", { seed: 76403, w: 4 }) + shape(ell(bx_ - 330, by + 330, 190, 200, 14), "#1e2046", { seed: 76401, w: 4 }) + ink(pp(bx_ - 500, by + 250, bx_ - 520, by + 340, bx_ - 470, by + 450), { w: 9, col: "#9fb4ea", op: 0.8 }) + `</g>`;
  s += mult("#5566d0", 0.74) + shaft2(pp(60, -100, 560, -100, 1000, 2100, 420, 2100), { op: 0.24, cell: 30 });
  // the tips of the shears by her ear, bright
  s += shearsHand({ x: 1900, y: 830 }, { x: lerp(1590, 1490, le), y: lerp(925, 958, le) }, { scale: 0.8, open: 0.5 + 0.3 * Math.sin(t * 5), tilt: -4, gl: 0.8 });   // FIX 26: the blades are already by her ear on the cut
  s += vign("#101848", 0.5);
  return leave(cam2(s, 1.0 + 0.16 * pu, 540, lerp(1000, 1130, pu), -2 + 2 * pu));
}
// S03 (hero): his thick fingers lift one lock; the blades close on it (the snip); the lock comes away in his fingers.
// o: lift 0..1, snip 0..1 (blades shut), away 0..1 (the cut lock leaves with his hand), push
export function lockClose(t = 0, o = {}) {
  enter(); const lf = o.lift ?? 0, sn = o.snip ?? 0, aw = o.away ?? 0, pu = o.push ?? 0, br = breath(t), hc = HAIRC.b;
  let s = linen(77000, { folds: 9 }) + laceEdge(pp(-80, 1660, 300, 1740, 700, 1720, 1160, 1600), 30, 77100);
  // girl B asleep at the bottom: the crown of her bob spread on the pillow, an ear, a closed eye at the frame edge
  s += attachedNeck({ base: { x: 120, y: 2420 }, head: { x: 250, y: 1790 + br * 3 }, rot: 14 + 0.8 * br, scale: 6.4, jaw: 66, wTop: 150, wBot: 170, skin: SK, skinS: mix(SK, "#8a4a60", 0.4), lw: 3 }) + big(() => head("girlB", { blink: 1 }, { hero: true }), 250, 1790 + br * 3, 6.4, 14 + 0.8 * br);
  const a0 = AK; AK = 1;
  // FIX 14: her hair on the pillow is one soft mass with flowing strands and a few rounded wisps at its edge (no spikes)
  s += shape(pp(40, 1620 + br * 2, 60, 1440, 170, 1310, 330, 1246, 500, 1262, 630, 1330, 706, 1450, 700, 1620 + br * 2), mix(hc, "#000000", 0.14), { seed: 77205, jit: 5, w: 3.2 });
  for (let i = 0; i < 11; i++) { const u = i / 10, x0 = 70 + 630 * u, yt = 1318 - 74 * Math.sin(u * PI); s += ink(pp(x0, yt + 60, x0 + 30 * (u - 0.5), yt + 4, x0 + 70 * (u - 0.5) + 18 * Math.sin(i * 1.9), yt - 30 - 26 * h2(77200, i), x0 + 110 * (u - 0.5) + 40 * Math.sin(i * 2.7), yt - 34 - 20 * h2(77201, i)), { w: 1.8, col: hc, seed: 77210 + i, op: 0.8, taper: 0.6 }); }
  for (let i = 0; i < 22; i++) { const u = i / 21, x0 = 80 + 600 * u; s += ink(pp(x0, 1600, x0 + 12 - 50 * (u - 0.5), 1470, x0 + 40 * (u - 0.5) + 14 * Math.sin(i * 1.9), 1350 - 70 * Math.sin(u * PI)), { w: 2.2, col: i % 4 === 1 ? mix(hc, "#dfe8ff", 0.4) : mix(hc, "#000000", 0.45), seed: 77240 + i, op: 0.75, taper: 0.3 }); }
  // the lock: from her hair up to his fingers; after the snip the top part leaves with the hand
  const cutY = 1120, hx = lerp(560, 600, lf) + aw * 90, hy = lerp(900, 800, ease(lf)) - aw * 330, root = [372, 1430 + br * 2], cut = [lerp(450, 470, lf), cutY];
  if (aw < 0.02) s += lock([root, [lerp(390, 420, lf), 1280], cut, [lerp(520, 540, lf), 960], [hx, hy + 40], [hx + 6, hy + 6]], [70, 66, 58, 50, 40, 26], hc, 77300, { k: 26, fly: 4 });
  else { const dr = ease(aw); const swy = 34 * aw * Math.sin(t * 3.1); s += hairLock([root, [lerp(420, 386, dr), 1310], [lerp(cut[0], 440, dr), lerp(cutY + 10, 1236, dr)]], [70, 66, 62], hc, 77300, { k: 26, fly: 0, blunt: "end", moon: 1 }) + ink(pp(lerp(cut[0], 440, dr) - 30, lerp(cutY + 10, 1236, dr) + 4, lerp(cut[0], 440, dr) + 30, lerp(cutY + 10, 1236, dr) - 10), { w: 5, col: "#eef4ff", op: 0.9 }) + (() => { const hg = ease(ramp(aw, 0, 0.55)), sg = Math.sin(t * 5.2) * 46 * (1 - hg * 0.6) * ramp(aw, 0, 0.2), E = [lerp(cut[0], hx - 26, hg) + sg, lerp(cutY - 14 - aw * 250, hy + 392, hg)], M1 = [lerp((cut[0] + hx) / 2, hx - 34, hg) + sg * 0.55 - 30 * Math.sin(PI * hg), lerp((cutY + hy) / 2 - aw * 200, hy + 262, hg)], M2 = [lerp(lerp(cut[0], hx, 0.78), hx - 12, hg) + sg * 0.2, lerp(lerp(cutY, hy, 0.78) - aw * 80, hy + 140, hg)];   // the cut lock swings down and HANGS from his fingertips: soft, bending, the strands thinning to a wisp
      return hairLock([[hx + 6, hy + 6], [hx, hy + 44], M2, M1, E], [26, 44, 58, 50, lerp(46, 9, hg)], hc, 77301, { k: 24, fly: 5, blunt: hg < 0.3 ? "end" : undefined, moon: 0.9 }); })();
    for (let i = 0; i < 10; i++) { const a = h2(77400, i) * 6.3, d = 30 + 170 * aw * (0.4 + h2(77401, i)), x = cut[0] + Math.cos(a) * d, y = cutY + Math.sin(a) * d * 0.6 + 160 * aw * aw; s += `<g opacity="${n(1 - aw * 0.8)}">` + ink(pp(x, y, x + 16 * Math.cos(a * 3), y + 14), { w: 2.2, col: hc, seed: 77410 + i }) + `</g>`; } }
  AK = a0;
  // his left hand: the fist closed on the lock (thick fingers, the ribbed white cuff), from the top edge
  { const PP = { x: hx + 4, y: hy + 34 }, R0 = edgePt({ edge: "top", at: 0.3 }), kk = 1.12, lx = -106 * kk, ly = -282 * kk; let wq = { x: PP.x - 110, y: PP.y - 300 };
    for (let i = 0; i < 4; i++) { const a = Math.atan2(wq.x - R0.x, -(wq.y - R0.y)); wq = { x: PP.x - (lx * Math.cos(a) - ly * Math.sin(a)), y: PP.y - (lx * Math.sin(a) + ly * Math.cos(a)) }; }
    s += cuffArm({ edge: "top", at: 0.3 }, wq, { pose: "pinch", scale: kk, skin: "#d8a488", frame: true, thick: 1.22, detail: true });
    // the hair ends stick out above his fingertips
    for (let i = 0; i < 5; i++) s += ink(pp(PP.x - 14 + i * 7, PP.y - 4, PP.x - 20 + i * 10, PP.y - 40 - 16 * h2(77350, i)), { w: 3, col: i % 2 ? hc : mix(hc, "#000000", 0.3), seed: 77351 + i, taper: 0.5 }); }
  const sroot = { edge: "right", at: 0.6 }, sw = { x: lerp(1120, 1060, ease(lf)) + aw * 60, y: cutY + 40 }, so = { scale: 1.02, open: 0.85 * (1 - sn) + 0.02, tilt: 2, ss: 1.0, gl: 0 };
  s += shearsHand(sroot, sw, so);
  s += mult("#5566d0", 0.74) + shaft2(pp(120, -100, 700, -100, 1180, 1300, 1180, 2100, 700, 2100), { op: 0.4, cell: 30 });
  s += shearsHand(sroot, sw, { ...so, part: "blades", gl: 0.35 + 0.65 * Math.max(sn, 0) * (1 - aw * 0.6) });
  if (sn > 0.9 && aw < 0.35) s += `<g opacity="${n(1 - aw / 0.35)}">` + glint(cut[0] + 6, cutY, 170, "#ffffff") + `</g>`;
  s += motes2(t, 77500, 18, "#dfe8ff", [200, 0, 800, 1900]) + vign("#101848", 0.55);
  return leave(cam2(s, 1.02 + 0.1 * pu, 540, lerp(1010, 950, pu), 1 - 1.5 * pu));
}
// S08 (SEND MOMENT, hero): morning. She sits up and touches the short cut place over her ear (THE CURL gone); on the white
// sheet beside her, a man's sandy shoe print, grains spilling. o: sand 0..1 (how much has spilled), touch 0..1 (her hand
// comes up), drift 0..1 (the camera's slow drift from her to the print), look
export function printClose(t = 0, o = {}) {
  enter(); const dr = o.drift ?? 0, tc = o.touch ?? 1, sd_ = o.sand ?? 1;
  let s = linen(78000, { folds: 10, col: "#f6f3ea" });
  // the pillow (dented) behind her, the quilt thrown back at the left, the doll
  s += g(shape(pp(60, 120, 420, 60, 800, 110, 860, 420, 480, 500, 90, 440), "#fbf9f3", { seed: 78100, w: 3.4 }) + op_(shape(ell(450, 300, 220, 120, 14), "#b8c0e4", { line: false }), 0.4) + laceEdge(pp(80, 440, 470, 500, 850, 424), 22, 78110), { x: -100, y: 330 });
  s += shape(pp(-200, 700, 40, 640, 210, 860, 250, 1300, 130, 1700, -200, 1800), "#c8687a", { seed: 78200, w: 3.4 }); { const pc = QUILT_G.patches; for (let i = 0; i < 12; i++) { const x = -150 + (i % 3) * 120, y = 760 + Math.floor(i / 3) * 230; s += poly(pp(x, y, x + 100, y + 14, x + 96, y + 196, x - 6, y + 180), pc[i % 5], { seed: 78210 + i, w: 2 }) + dashRow(pp(x, y, x + 100, y + 14, x + 96, y + 196, x - 6, y + 180, x, y), { seed: 78230 + i, gap: 12, len: 7, ang: 0, col: "#f8f4ea", tw: 2, op: 0.85 }); } }
  s += shape(pp(210, 860, 250, 1300, 130, 1700, 190, 1700, 316, 1300, 276, 880), "#f8f5ee", { seed: 78250, w: 3 });
  // the girl, sitting up in her nightgown: shoulders, neck, head; her hand up at the cut place over her left ear. FIX 22:
  // she sits LOW in the frame (her head stays under the caption band for the whole shot; the camera only eases down / in)
  const gx = 350, gy = 880, sc = 3.3, k = sc, br = breath(t, 2) * 3 * (o.held ? 0.2 : 1);
  s += shape(pp(gx - 250, gy + 620, gx - 262, gy + 330 - br, gx - 200, gy + 250 - br, gx - 60, gy + 216, gx + 60, gy + 216, gx + 200, gy + 250 - br, gx + 262, gy + 330 - br, gx + 250, gy + 620, gx, gy + 660), GOWN, { seed: 78400, w: 3.4 }) + op_(shape(pp(gx + 90, gy + 240, gx + 200, gy + 250, gx + 262, gy + 330, gx + 250, gy + 620, gx + 110, gy + 640), "#b9c0e2", { line: false }), 0.45) + big(() => yoke(70, 0, GOWN, 78410), gx, gy + 214, 3.2, 0);
  const hr8 = 3 + 5 * Math.sin(t * 0.8) * (o.held ? 0.5 : 1) - 5 * tc; s += attachedNeck({ base: { x: gx, y: gy + 330 }, head: { x: gx, y: gy + 210 - 60 * k }, rot: hr8, scale: sc, jaw: 60, wTop: 56, wBot: 64, skin: SK, skinS: mix(SK, "#8a4a60", 0.4), lw: 3 });
  s += big(() => head("twinG", { look: o.look || [0.5, 0.9], lid: 0.12, shock: 0.5, brow: -0.8, mouth: "o", sway: 0.2 * Math.sin(t) }, { curl: false, hero: true }), gx, gy + 210 - 60 * k, sc, hr8);
  // FIX 9: the sheet lies across her lap (its turned edge over her gown); ONE whole shoe print, man-sized next to her, in
  // clear fabric beside her, a dent shadow round it, the grains spilling
  s += shape(pp(-140, gy + 560, 120, gy + 500, 420, gy + 520, 640, gy + 470, 900, gy + 400, 1220, gy + 380, 1220, 2100, -140, 2100), "#f6f3ea", { seed: 78440, jit: 3, w: 3.4 }) + shape(pp(-140, gy + 552, 120, gy + 492, 420, gy + 512, 640, gy + 462, 900, gy + 392, 1220, gy + 372, 1220, gy + 420, 900, gy + 444, 640, gy + 516, 420, gy + 566, 120, gy + 546, -140, gy + 606), "#fdfcf8", { seed: 78441, w: 2.8 }) + dashRow(pp(-120, gy + 580, 120, gy + 522, 420, gy + 542, 640, gy + 492, 900, gy + 420, 1200, gy + 398), { seed: 78442, gap: 16, len: 9, ang: 0, col: "#b8b0d0", tw: 2, op: 0.8 });
  for (const [x0, x1, i] of [[160, 120, 0], [470, 520, 1], [620, 700, 2], [1000, 1060, 3]]) s += fine(pp(x0, gy + 580, (x0 + x1) / 2 + 10, gy + 760, x1, gy + 1000), { w: 2.4, col: "#9aa0c4", op: 0.5, seed: 78445 + i });
  s += op_(shape(ell(820, 1560, 150, 268, 16), "#b9c0e2", { line: false, seed: 78300, jit: 10 }), 0.4) + at2(footprint({ spill: sd_ }), 820, 1556, 0.6, 12);
  for (let i = 0; i < 14 * sd_; i++) { const a = (t * 0.25 + h2(78350, i)) % 1; s += `<circle cx="${n(700 + 240 * h2(78351, i) + a * 14)}" cy="${n(1330 + 440 * h2(78352, i) + a * 10)}" r="${n(2.4 + 2 * h2(78353, i))}" fill="${BB.sandD}" opacity="${n(0.8 * Math.sin(a * PI))}"/>`; }
  s += big(() => ragDoll(), 120, 1790, 0.9, -22);
  // FIX 6: her fingertips come up and FEEL the short cut place (the elbow lifts, the wrist turns, the fingers bend in)
  { const feel = tc > 0.96 ? 1 : 0, PP = { x: gx + 50 * k * 1.1 + 5 * Math.sin(t * 3.3) * feel, y: gy + 210 - 60 * k - 60 * k * 0.3 + 9 * Math.sin(t * 2.6) * feel }, E_ = { x: gx + lerp(330, 400, ease(tc)), y: lerp(gy + 520, gy + 450, ease(tc)) }, kk = 0.56, lx = -106 * kk, ly = -282 * kk; let wq = { x: PP.x + 60, y: PP.y + 170 };
    for (let i = 0; i < 4; i++) { const a = Math.atan2(wq.x - E_.x, -(wq.y - E_.y)); wq = { x: PP.x - (lx * Math.cos(a) - ly * Math.sin(a)), y: PP.y - (lx * Math.sin(a) + ly * Math.cos(a)) }; }
    const W_ = { x: lerp(gx + 250, wq.x, ease(tc)), y: lerp(gy + 560, wq.y, ease(tc)) };
    const a = AK; AK = 1; setInk(1); s += arm2({ x: gx + 226, y: gy + 300 }, E_, W_, { sleeve: GOWN, skin: SK, pose: tc > 0.5 ? "grip" : "open", scale: kk, frame: true, seed: 78430 }); AK = a; }
  // gold morning light through the screen, dust
  s += mult("#f6dcb0", 0.3) + shaft2(pp(300, -100, 1180, -100, 1180, 1250, 760, 2100, 60, 2100), { op: 0.2, col: "#fff0c0", night: false, mesh: 0.06, cell: 34, ang: 20 }) + motes2(t, 78500, 34) + vign("#7a5a40", 0.35);
  return leave(cam2(s, lerp(1.0, 1.13, dr), lerp(540, 610, dr), lerp(960, 1090, dr), lerp(-2.5, 1.5, dr)));
}
// S14a / S14b: Mrs Taylor's face on the pillow. S14a: her nose wrinkles, her lids flutter (o.wrinkle 0..1, flutter 0..1).
// S14b (hero): his hand with the white CLOTH comes over her face from the frame edge (o.cloth 0..1); her eyes open wide
// above it (o.wide 0..1); her fingers claw the sheet (o.claw 0..1). No more than the threat is shown.
export function taylorClose(t = 0, o = {}) {
  enter(); const wr = o.wrinkle ?? 0, fl = o.flutter ?? 0, cl = o.cloth ?? 0, wd = o.wide ?? 0, cw = o.claw ?? 0, pu = o.push ?? 0, br = breath(t, 1);
  let s = linen(79000, { folds: 8 }) + shape(ell(540, 1100, 800, 600, 20), "#f8f6f0", { seed: 79100, w: 3.4 }) + op_(shape(ell(620, 1250, 560, 360, 16), "#b8c0e4", { line: false }), 0.4) + laceEdge(pp(-200, 1420, 0, 1640, 320, 1740, 640, 1750, 980, 1680, 1260, 1480), 28, 79110);
  const hr14 = 6 - 4 * wr * Math.sin(t * 2.2) - 7 * wd + 0.8 * br; s += attachedNeck({ base: { x: 524, y: 1840 }, head: { x: 540, y: 1080 + br * 2 }, rot: hr14, scale: 6.2, jaw: 72, wTop: 158, wBot: 174, skin: SK, skinS: mix(SK, "#8a4a60", 0.4), lw: 3 });
  s += shape(pp(-100, 2000, -60, 1660, 280, 1560, 540, 1600, 800, 1560, 1140, 1680, 1180, 2000), "#dfe6f4", { seed: 79200, w: 3.4 }) + laceEdge(pp(300, 1570, 540, 1640, 780, 1570), 16, 79210) + fine(pp(160, 1640, 220, 1900), { w: 2.4, col: "#8a92c0", op: 0.5 }) + fine(pp(900, 1640, 860, 1900), { w: 2.4, col: "#8a92c0", op: 0.5 });
  // the quilt edge + her hand on the sheet (clawing it into creases)
  s += shape(pp(-200, 1840, 200, 1800, 560, 1830, 900, 1790, 1280, 1840, 1280, 2100, -200, 2100), "#7a6a9a", { seed: 79300, w: 3.4 }) + dashRow(pp(-180, 1850, 200, 1812, 560, 1842, 900, 1802, 1260, 1850), { seed: 79301, gap: 14, len: 8, ang: 0, col: "#f8f4ea", tw: 2, op: 0.85 });
  s += shape(pp(-200, 1806, 200, 1764, 560, 1794, 900, 1754, 1280, 1806, 1280, 1850, 900, 1800, 560, 1842, 200, 1812, -200, 1852), "#eef0f8", { seed: 79305, w: 2.8 });   // the sheet's turned edge over the quilt
  const hxw = lerp(250, 290, cw), hyw = lerp(1900, 1868, cw); for (let i = 0; i < 6; i++) { const a = -2.3 + i * 0.36; s += `<g opacity="${n(0.25 + 0.75 * cw)}">` + fine(pp(hxw + 20 + Math.cos(a) * 60, hyw - 120 + Math.sin(a) * 50, hxw + 20 + Math.cos(a) * (150 + 60 * cw), hyw - 120 + Math.sin(a) * (110 + 50 * cw)), { seed: 79310 + i, w: 3, col: "#5a62a8", op: 0.85 }) + `</g>`; }
  s += arm({ edge: "bottom", at: 0.06 }, { x: hxw, y: hyw }, { sleeve: "#dfe6f4", skin: SK, pose: cw > 0.4 ? "grip" : "open", scale: 0.74, frame: true });
  const blinkNow = wd > 0.3 ? 0 : fl > 0 ? (Math.sin(t * 13) * fl > 0.25 ? 0 : 1) : 1;
  s += big(() => head("taylor", { blink: blinkNow, lid: wd > 0.3 ? 0.05 : 0.62, shock: wd, look: wd > 0.3 ? [0.55, 0.25] : [0, 0.2], brow: -0.4 - 0.5 * Math.max(wr, wd), mouth: wr > 0.5 || wd > 0.3 ? "tight" : "line" }, { wrinkle: Math.max(wr, wd * 0.6), hero: true }), 540, 1080 + br * 2, 6.2, hr14);
  // the smell: a faint wavering thread in the air
  for (let i = 0; i < 3; i++) { const x0 = 900 - i * 90 - 120 * cl, ph = t * 1.6 + i * 2; s += `<g opacity="${n(0.16 + 0.2 * Math.max(wr, cl))}">` + ink(pp(x0 + 60, 520 + i * 40, x0 + 20 * Math.sin(ph), 700 + i * 30, x0 - 50 + 24 * Math.sin(ph + 1), 880, x0 - 110 + 20 * Math.sin(ph + 2), 1030), { w: 5, col: "#e8f0e0", seed: 79400 + i, taper: 0.4 }) + `</g>`; }
  // his hand with the cloth, from the right edge, over her mouth and nose
  // v6 (FIX 15): his mitten fingers PINCH the cloth's trailing corner right at the frame edge; the cloth's loose edge
  // sweeps across her nose and mouth, folds as it passes, then hangs by her cheek (never a hand pressing)
  if (cl > 0.01) { const k1 = ease(ramp(cl, 0, 0.5)), k2 = ease(ramp(cl, 0.5, 1)), cs = 0.95, PX = lerp(1700, 790, k1) + 80 * k2 + 10 * Math.sin(t * 2.4) * k2, PY = lerp(900, 1130, k1) + 70 * k2, rot = -8 + 14 * (1 - k1) - 6 * Math.sin(PI * cl), sw = 30 * Math.sin(t * 3.2) * (0.4 + 0.6 * cl) - 70 * Math.sin(PI * ramp(cl, 0.1, 0.9)), ox = PX - 236 * cs, oy = PY + 56 * cs, hk = 0.86;
    s += `<g opacity="0.3" transform="translate(-40,50)" style="filter:blur(12px) brightness(0)">` + at2(cloth({ sw: 0 }), ox, oy, cs, rot) + `</g>`;
    s += at2(cloth({ sw }) + fine(pp(150, -70, 120 + sw * 0.5, 60, 60 + sw, 190), { w: 2.6, col: "#8a92b4", op: 0.7 * Math.sin(PI * clamp(cl)) }) + fine(pp(40, -90, 10 + sw * 0.6, 80, -50 + sw * 1.1, 250), { w: 2.2, col: "#8a92b4", op: 0.5 * Math.sin(PI * clamp(cl)) }), ox, oy, cs, rot) + arm({ x: PX + 282 * hk + 520, y: PY - 106 * hk - 90 }, { x: PX + 282 * hk, y: PY - 106 * hk }, { sleeve: BB.sweat, skin: "#d8a488", pose: "pinch", scale: hk, frame: true }); }
  s += mult("#5566d0", 0.74) + shaft2(pp(-100, 200, 420, -100, 1180, 1500, 1180, 2100, 700, 2100), { op: 0.24, cell: 30 }) + vign("#101848", 0.52);
  return leave(cam2(s, 1.0 + 0.14 * pu, 540, lerp(1020, 1120, pu), 2 - 2 * pu));
}
// weeds for the yard close-ups: blades in a band (one path per tone); sway with t
function weeds2(seed, N, y0, y1, h, col, t = 0, o = {}) { let d = ""; for (let i = 0; i < N; i++) { const x = -60 + 1200 * h2(seed, i), y = lerp(y0, y1, h2(seed, i, 2)), hh = h * (0.5 + h2(seed, i, 3)), ln = (h2(seed, i, 4) - 0.5) * hh * 0.8 + Math.sin(t * 1.2 + i) * hh * 0.05, w = (o.w || 9) * (0.6 + 0.8 * h2(seed, i, 5)); d += `M${n(x - w)},${n(y)}Q${n(x - w * 0.4 + ln * 0.3)},${n(y - hh * 0.6)} ${n(x + ln)},${n(y - hh)}Q${n(x + w * 0.5 + ln * 0.3)},${n(y - hh * 0.55)} ${n(x + w)},${n(y)}Z`; } return `<path d="${d}" fill="${col}" stroke="${PAL.ink}" stroke-width="1.6" stroke-linejoin="round"/>`; }
const sandGround = (seed, col = BB.sand) => `<rect x="-300" y="-300" width="1680" height="2520" fill="${col}"/>` + dots(-100, -100, 1280, 2120, 700, { seed, col: BB.sandD, r0: 3, op: 0.6 }) + dots(-100, -100, 1280, 2120, 300, { seed: seed + 1, col: "#f4e6b4", r0: 2.4, op: 0.7 }) + [0, 1, 2, 3, 4, 5, 6].map((i) => op_(shape(ell(1080 * h2(seed, i, 7), 1920 * h2(seed, i, 8), 120 + 160 * h2(seed, i, 9), 30 + 30 * h2(seed, i, 10), 12), BB.sandD, { line: false, seed: seed + 20 + i, jit: 10 }), 0.3)).join("") + [0, 1, 2, 3, 4].map((i) => shape(ell(100 + 900 * h2(seed, i, 11), 200 + 1600 * h2(seed, i, 12), 16 + 14 * h2(seed, i, 13), 11, 8), "#9a947e", { seed: seed + 40 + i, w: 2 })).join("");
// a torch pool: the lit version of the scene shows inside the pool, the night version outside (the scene is drawn twice)
function pooled(scene, px, py, rx, ry, o = {}) { const id = uid("tp"), id2 = uid("tb"); return scene + mult(o.grade || "#6676c8", o.dark ?? 0.66) + `<defs><clipPath id="${id}"><ellipse cx="${n(px)}" cy="${n(py)}" rx="${n(rx)}" ry="${n(ry)}"/></clipPath><radialGradient id="${id2}"><stop offset="0.7" stop-color="#f4f6ff" stop-opacity="0"/><stop offset="1" stop-color="#f4f6ff" stop-opacity="0.35"/></radialGradient></defs><ellipse cx="${n(px)}" cy="${n(py)}" rx="${n(rx * 1.5)}" ry="${n(ry * 1.5)}" fill="#dfe6ff" opacity="0.14" style="mix-blend-mode:screen;filter:blur(40px)"/><g clip-path="url(#${id})">${scene}<ellipse cx="${n(px)}" cy="${n(py)}" rx="${n(rx)}" ry="${n(ry)}" fill="#fff8e0" opacity="0.12"/><ellipse cx="${n(px)}" cy="${n(py)}" rx="${n(rx)}" ry="${n(ry)}" fill="url(#${id2})"/></g>`; }
// S16b (hero): Dolan's back yard. An officer's torch (his arm from the top edge) sweeps the weeds and stops on THE BUNDLE.
// o: beam 0..1 (the pool's travel to the bundle; 1 = it rests on it), push
export function bundleClose(t = 0, o = {}) {
  enter(); const bm = o.beam ?? 1, pu = o.push ?? 0, bx_ = 560, by = 1210, jit = (1 - bm) * 14 * Math.sin(t * 7) + 3 * Math.sin(t * 2.3);
  const px = lerp(180, bx_, ease(bm)) + jit, py = lerp(560, by, ease(bm)) + 0.5 * jit;
  let sc = sandGround(80000) + weeds2(80100, 60, 200, 760, 230, "#4a6a4a", t) + weeds2(80110, 34, 260, 820, 280, "#5a7a52", t, { w: 11 });
  sc += op_(shape(ell(bx_ + 20, by + 60, 470, 250, 16), "#7a6a4a", { line: false, seed: 80200, jit: 10 }), 0.4);
  { const a = AK; AK = 1 / 0.86; setInk(1 / 0.86); sc += at2(bundle({ curl: 1, lit: 0.6 + 0.4 * bm }), bx_, by, 0.92, -7); AK = a; setInk(1); }
  sc += weeds2(80120, 10, 1760, 1840, 150, "#5a7a52", t, { w: 12 }) + weeds2(80130, 30, 1840, 2040, 230, "#3e5a44", t, { w: 15 });
  let s = pooled(sc, px, py, 420, 310, { dark: 0.7 });
  // the beam itself, from the torch in the officer's fist (top left)
  const T0 = { x: 250 + 40 * ease(bm) + jit * 0.4, y: 150 }, ang = Math.atan2(py - T0.y, px - T0.x), nx = -Math.sin(ang), ny = Math.cos(ang);
  s += `<path d="M${n(T0.x + nx * 20)},${n(T0.y + ny * 20)}L${n(px + nx * 300)},${n(py + ny * 250)}L${n(px - nx * 300)},${n(py - ny * 250)}L${n(T0.x - nx * 20)},${n(T0.y - ny * 20)}Z" fill="#f4f6ff" opacity="0.13" style="mix-blend-mode:screen"/>`;
  s += at2(flash(1), T0.x - Math.cos(ang) * 50, T0.y - Math.sin(ang) * 50, 1.25, ang * 180 / PI) + arm({ edge: "top", at: 0.02 }, { x: T0.x - Math.cos(ang) * 190 - 30, y: T0.y - Math.sin(ang) * 190 + 10 }, { sleeve: BB.khaki, skin: SK, pose: "grip", scale: 0.8, frame: true });
  s += fireflies2(t, 80300, 7) + vign("#0c1440", 0.5);
  return leave(cam2(s, 1.0 + 0.2 * pu, lerp(540, 560, pu), lerp(900, 1130, pu), -1 + pu));
}
const fireflies2 = (t, seed, N) => { let s = ""; for (let i = 0; i < N; i++) { const b = Math.max(0, Math.sin(t * (0.9 + 0.6 * h2(seed, i, 5)) + h2(seed, i, 4) * 9)) ** 3; if (b < 0.05) continue; const x = 60 + 960 * h2(seed, i) + 30 * Math.sin(t * 0.5 + i), y = 120 + 1500 * h2(seed, i, 2) + 20 * Math.sin(t * 0.7 + i * 2); s += `<circle cx="${n(x)}" cy="${n(y)}" r="20" fill="#d8ff7a" opacity="${n(0.16 * b)}"/><circle cx="${n(x)}" cy="${n(y)}" r="6" fill="#f4ffb0" opacity="${n(0.95 * b)}"/>`; } return s; };
// S17 (PAYOFF, hero): macro on the bundle in the torch light: among the dark locks, one honey-blond ringlet: THE CURL.
// o: push 0..1, shine 0..1 (a glint runs down the curl)
export function curlClose(t = 0, o = {}) {
  enter(); const pu = o.push ?? 0, sh = o.shine ?? 0, cx = 560, cy = 980, k = 1.72;
  let sc = sandGround(81000) + weeds2(81100, 22, 200, 520, 380, "#5a7a52", t, { w: 16 });
  sc += op_(shape(ell(cx + 40, cy + 120, 900, 520, 16), "#7a6a4a", { line: false, seed: 81200, jit: 14 }), 0.45);
  { const a = AK; AK = 1 / k; setInk(1 / k); sc += at2(bundle({ curl: 1, lit: 1 }), cx - 120, cy - 30, k, -7); AK = a; setInk(1); }
  sc += weeds2(81110, 12, 1780, 2000, 520, "#3e5a44", t, { w: 22 });
  let s = pooled(sc, 620 + 6 * Math.sin(t * 2.1), 1080 + 4 * Math.sin(t * 1.7), 640, 600, { dark: 0.62 });
  // the glint that runs down THE CURL
  if (sh > 0.01 && sh < 0.99) { const gx = 712, gy = 1040; s += glint(gx, gy, 74 * Math.sin(sh * PI) * (0.9 + 0.1 * Math.sin(t * 9)), "#fff8d8"); }   // v6 FIX 18: it stays on ONE turn of the ringlet and fades there
  s += fireflies2(t, 81300, 4) + vign("#0c1440", 0.5);
  return leave(cam2(s, 1.0 + 0.22 * pu, lerp(560, 690, pu), lerp(960, 1120, pu), -1.5 + 1.5 * pu));
}
// S18b: the evidence table. A hand sets the IRON BAR (a blank tag on a string) down on the courtroom table; the gavel waits.
// o: set 0..1 (the bar comes down and the hand lets go), push
export function tableClose(t = 0, o = {}) {
  enter(); const st = o.set ?? 1, pu = o.push ?? 0, dn = ease(clamp(st / 0.5)), go = ease(clamp((st - 0.55) / 0.45));
  let s = `<rect x="-300" y="-300" width="1680" height="1200" fill="#4a2c1c"/>`;
  for (let i = 0; i < 6; i++) s += poly(pp(-100 + i * 230, 40, 100 + i * 230, 40, 100 + i * 230, 600, -100 + i * 230, 600), i % 2 ? "#5a3622" : "#523020", { seed: 82000 + i, w: 3 }) + poly(pp(-70 + i * 230, 90, 70 + i * 230, 90, 70 + i * 230, 540, -70 + i * 230, 540), "#633c26", { seed: 82010 + i, w: 2 });
  s += poly(pp(-100, 600, 1180, 600, 1180, 690, -100, 690), "#3a2216", { seed: 82020, w: 3 }); for (let i = 0; i < 9; i++) s += tube(pp(40 + i * 130, 700, 40 + i * 130, 760, 40 + i * 130, 860), [26, 44, 26], "#5a3622", { seed: 82030 + i, w: 2.4 });
  s += `<g style="filter:blur(3px)">` + shape(ell(820, 330, 150, 190, 14), "#ffe0a0", { seed: 82040, w: 3 }).replace("/>", ` opacity="0.5"/>`) + `</g>`;
  // the table top, seen from above the near edge: planks running away, grain, a worn edge
  s += poly(pp(-260, 900, 1340, 900, 1500, 2100, -420, 2100), "#b47a44", { seed: 82100, w: 3.6 }); for (let i = 1; i < 6; i++) { const u = i / 6; s += ink(pp(lerp(-260, 1340, u), 900, lerp(-420, 1500, u), 2100), { seed: 82110 + i, w: 3, col: "#5a3418", op: 0.8 }); }
  s += ticks(-200, 930, 1500, 1100, 150, { seed: 82120, len: 70, ang: 1.5, angVar: 0.12, col: "#6a3e1c", tw: 2.4, op: 0.5 }) + [0, 1, 2].map((i) => shape(ell(180 + i * 330, 1040 + i * 260, 26, 40, 9), "#7a4a24", { seed: 82130 + i, w: 2 })).join("") + ink(pp(-260, 906, 1340, 906), { w: 6, col: "#c89058", op: 0.7 });
  // blank papers, the gavel on its block
  s += poly(pp(110, 1010, 430, 980, 470, 1330, 140, 1370), "#efe6cc", { seed: 82200, w: 3 }) + poly(pp(140, 1000, 460, 1000, 470, 1350, 150, 1340), "#f6f0dc", { seed: 82201, w: 3 }) + op_(shape(pp(150, 1340, 470, 1350, 490, 1372, 160, 1366), "#3a2010", { line: false }), 0.35);
  s += op_(shape(ell(800, 1150, 250, 60, 14), "#3a2010", { line: false }), 0.4) + at2(gavel(), 640, 1090, 1.0, -8);
  // the bar: it comes down the last hand's breadth and settles; its shadow closes under it
  const by = lerp(1380, 1610, dn) - 10 * Math.sin(clamp((st - 0.5) / 0.12) * PI) * (st > 0.5 ? 1 : 0), bang = lerp(-15, -9, dn);
  s += `<g opacity="${n(0.25 + 0.3 * dn)}" style="filter:blur(${n(14 - 9 * dn)}px)">` + at2(tube(pp(-450, 0, 450, 0), [40, 40], "#2a1608", { line: false }), 540, 1640, 1, -9) + `</g>`;
  s += at2(ironBar({ tag: true }), 540, by, 1.08, bang);
  { const ba = rad(bang), kk = 0.86, gp = { x: 540 - Math.cos(ba) * 250 * 1.08, y: by - Math.sin(ba) * 250 * 1.08 }, d = { x: Math.sin(ba), y: -Math.cos(ba) }, op = st >= 0.6, back = 150 * go + (op ? 26 : 0), wr = { x: gp.x - d.x * (120 * kk + back), y: gp.y - d.y * (120 * kk + back) }, L_ = (2090 - wr.y) / Math.max(0.2, -d.y), R0 = { x: wr.x - d.x * L_ + 40 * go, y: 2090 };   // FIX 31: the arm comes up from the near edge, square to the bar; the fist is CLOSED round it until it rests, then the fingers open and the hand draws back
    if (go < 0.98) s += arm(R0, wr, { sleeve: "#3a3a4a", skin: SK, pose: op ? "open" : "hold", bar: { d: 37, fill: "#34343e" }, scale: kk, frame: true }); }
  s += mult("#e8c498", 0.2) + `<ellipse cx="560" cy="1500" rx="760" ry="560" fill="#fff0c8" opacity="0.2" style="mix-blend-mode:screen;filter:blur(60px)"/>` + motes2(t, 82300, 20) + vign("#2a1408", 0.6);
  return leave(cam2(s, 1.0 + 0.1 * pu, lerp(500, 580, pu), lerp(1000, 1180, pu), 1.5 - pu));
}
// S18c (LAST SHOT, hero): the barber SHEARS lying open in the sandy weeds; the torch beam slides off them and they glint
// once in the dark. o: beam 0..1 (0 = the pool on the shears .. 1 = gone), glint 0..1 (the one glint), push
export function shearsClose(t = 0, o = {}) {
  enter(); const bm = o.beam ?? 0, gl = o.glint ?? 0, pu = o.push ?? 0, sx = 430, sy = 1250;
  let sc = sandGround(83000) + weeds2(83100, 46, 200, 720, 260, "#4a6a4a", t) + weeds2(83110, 26, 300, 760, 340, "#5a7a52", t, { w: 12 });
  sc += op_(at2(footprint({ spill: 0.5 }), 880, 1560, 0.8, 28), 0.5).replace("<g ", `<g opacity="0.45" `);
  const sh = (part, g_) => { const a = AK; AK = 1 / 1.25; setInk(1 / 1.25); const r = at2(shears({ open: 0.8, gl: g_, part, cut: 500 }), sx, sy, 1.25, 48); AK = a; setInk(1); return r; };
  sc += `<g opacity="0.4" transform="translate(22,30)" style="filter:blur(8px) brightness(0)">${sh(undefined, 0)}</g>` + sh(undefined, 0);
  // sand half over one loop, a few blades of grass across the steel
  sc += dots(140, 1230, 330, 230, 150, { seed: 83200, col: BB.sand, r0: 4, op: 0.95, inside: (x, y) => Math.hypot((x - 300) / 165, (y - 1350) / 110) < 1 }).replace("<path", `<path transform="translate(-60,190)"`) + weeds2(83120, 9, 1320, 1420, 300, "#5a7a52", t, { w: 12 });
  const front = weeds2(83130, 40, 1740, 2000, 400, "#3e5a44", t, { w: 15 });
  const px = lerp(600, 1560, ease(bm)), py = lerp(980, 700, ease(bm));
  let s = pooled(sc + front, px + 4 * Math.sin(t * 2.2), py, 420, 340, { dark: 0.72 });
  // the steel keeps a cold edge of moon in the dark, and glints once
  s += `<g opacity="${n(0.32 + 0.68 * Math.max(gl, 1 - bm))}">${sh("blades", 0)}</g>`;
  if (gl > 0.01) { const a = rad(48 + 13), tx = sx + Math.sin(a) * 600, ty = sy - Math.cos(a) * 600; s += glint(tx, ty, 190 * gl, "#ffffff") + glint(sx + Math.sin(rad(48 - 13)) * 330, sy - Math.cos(rad(48 - 13)) * 330, 90 * gl, "#eaf2ff") + `<circle cx="${n(tx)}" cy="${n(ty)}" r="${n(240 * gl)}" fill="#dfe8ff" opacity="${n(0.16 * gl)}" style="mix-blend-mode:screen"/>`; }
  s += fireflies2(t, 83300, 5) + vign("#0c1440", 0.55);
  return leave(cam2(s, 1.0 + 0.16 * pu, lerp(540, 600, pu), lerp(1000, 1080, pu), -1 + 1.5 * pu));
}
// S02: outside the convent, from the yard. The clapboard wall, the tall window, the SLIT SCREEN with his back half
// through it: the white sweatshirt, dark trousers, his work shoes on a wooden crate (he shifts his weight); his sandy
// prints across the yard; a live oak + Spanish moss; fireflies; the town's roofs and the shipyard cranes far off.
// o: crane 0..1 (the camera climbs the wall from the crate to the window and the sky), in 0..1 (how far he has leaned in)
export function yardView(t = 0, o = {}) {
  enter(); const cr = o.crane ?? 0, inn = o.in ?? 0.6, cy = lerp(1700, 760, cr), par = (k) => (cy - 960) * (1 - k);
  // sky layer (far: moves least)
  const id = uid("ys"); let s = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2764"/><stop offset="1" stop-color="#5a78c4"/></linearGradient></defs><rect x="-300" y="-900" width="1680" height="3600" fill="url(#${id})"/>`;
  let far = ""; { let a = ""; for (let i = 0; i < 60; i++) a += cp(1080 * h2(84000, i), -500 + 1500 * h2(84000, i, 2), 1.5 + 2.4 * h2(84000, i, 3) * (Math.sin(t * (1 + h2(84000, i, 4)) + i) > 0 ? 1 : 0.6)); far += `<path d="${a}" fill="#eef4ff" opacity="0.85"/>`; }
  far += `<circle cx="850" cy="80" r="170" fill="#cfe0ff" opacity="0.12"/>` + shape(ell(850, 80, 64, 64, 16), "#f4f8ff", { seed: 84100, w: 2 }) + op_(shape(ell(832, 66, 15, 11, 8), "#cfdcf4", { line: false }), 0.8);
  for (let i = 0; i < 9; i++) { const x = 560 + i * 74, h = 60 + 70 * h2(84200, i); far += `<path d="M${x - 46},1210V${n(1210 - h)}L${x},${n(1170 - h)}L${x + 46},${n(1210 - h)}V1210Z" fill="#1d2960"/>`; if (i % 3 === 1) far += `<rect x="${x - 14}" y="${n(1190 - h * 0.5)}" width="12" height="16" fill="#ffcf7a" opacity="0.9"/>`; }
  for (const [x, h, j] of [[690, 300, 1], [900, 380, -1], [1040, 260, 1]]) far += `<path d="M${x},1200V${1200 - h}M${x + 18},1200V${1200 - h}M${x - 40 * j},${1200 - h}L${x + 180 * j},${1160 - h}L${x + 9},${1130 - h}L${x - 40 * j},${1200 - h}M${x + 140 * j},${1168 - h}V${1290 - h}" fill="none" stroke="#17225a" stroke-width="6"/><circle cx="${x + 9}" cy="${1126 - h}" r="${n(4 + 1.5 * Math.sin(t * 2 + x))}" fill="#ff8a6a"/>`;
  s += `<g transform="translate(0 ${n(par(0.12))})">${far}</g>`;
  // mid: the oak with its moss, the sandy yard
  let mid = `<rect x="-300" y="1200" width="1680" height="1800" fill="${BB.sand}"/>` + dots(-100, 1220, 1280, 1500, 500, { seed: 84300, col: BB.sandD, r0: 3, op: 0.6 }) + ink(pp(-100, 1204, 400, 1196, 1180, 1206), { w: 4, col: "#8a7848" });
  { const a = AK; AK = 1 / 0.86; setInk(1 / 0.86); mid += at2(oak({ t, seed: 66300, col: "#222e5a", leaf: "#2a3c70", moss: "#7c90c0", k: 1.4 }), 900, 1330, 0.86); AK = a; setInk(1); }
  s += `<g transform="translate(0 ${n(par(0.45))})">${mid}</g>`;
  // near: the wall (clapboard, chipped paint), the window + the slit screen, him, the crate, his prints
  let w = poly(pp(-200, -700, 700, -700, 700, 2130, -200, 2130), BB.clap, { seed: 84400, w: 3.6 }) + op_(shape(pp(520, -700, 700, -700, 700, 2130, 520, 2130), "#aab2d8", { line: false }), 0.5);
  { let d = ""; for (let y = -660; y < 2130; y += 62) d += `M-200,${y}H700`; w += `<path d="${d}" stroke="#8a90b4" stroke-width="3" fill="none" opacity="0.8"/>` + ticks(-180, -680, 860, 2780, 130, { seed: 84410, len: 34, ang: 0, angVar: 0.1, col: "#9aa0c0", tw: 2.2, op: 0.55 }); for (let i = 0; i < 16; i++) { const x = -150 + 800 * h2(84420, i), y = -600 + 2600 * h2(84420, i, 2); w += shape(pp(x, y, x + 30 + 30 * h2(84421, i), y + 4, x + 24, y + 22, x + 4, y + 18), "#b8ae96", { seed: 84430 + i, w: 1.4 }); } }
  w += poly(pp(-200, 2040, 700, 2040, 700, 2140, -200, 2140), "#7a6a58", { seed: 84440, w: 3 }) + poly(pp(60, 2040, 150, 2040, 150, 2400, 60, 2400), "#6a5a4c", { seed: 84441, w: 3 }) + poly(pp(540, 2040, 630, 2040, 630, 2400, 540, 2400), "#6a5a4c", { seed: 84442, w: 3 }) + `<rect x="150" y="2140" width="390" height="300" fill="#1c2244"/>`;
  // the window: casing, the raised sash, the dark room, the screen + THE SLIT
  const wx0 = 110, wx1 = 560, wy0 = 420, wy1 = 1500, wm = 860, [mid_, md] = meshPat(13, 0, "#c4d2f6", 1.3);
  w += poly(pp(wx0 - 44, wy0 - 50, wx1 + 44, wy0 - 50, wx1 + 44, wy1 + 30, wx0 - 44, wy1 + 30), "#f2ead8", { seed: 84500, w: 3.4 }) + `<rect x="${wx0}" y="${wy0}" width="${wx1 - wx0}" height="${wy1 - wy0}" fill="#1c2250"/>` + `<rect x="${wx0}" y="${wy0}" width="${wx1 - wx0}" height="${wm - wy0}" fill="#3a4a8a" opacity="0.6"/><path d="M${wx0 + 30},${wy0 + 40}L${wx0 + 150},${wy0 + 40}L${wx0 + 60},${wm - 40}L${wx0 + 30},${wm - 40}Z" fill="#cfe0ff" opacity="0.2"/>`;
  w += poly(pp(wx0, wm - 16, wx1, wm - 16, wx1, wm + 14, wx0, wm + 14), "#f2ead8", { seed: 84510, w: 2.6 }) + ink(pp((wx0 + wx1) / 2, wy0, (wx0 + wx1) / 2, wm - 16), { w: 9, col: "#f2ead8" }) + md + `<rect x="${wx0}" y="${wm + 14}" width="${wx1 - wx0}" height="${wy1 - wm - 14}" fill="url(#${mid_})" opacity="0.7"/>`;
  const act = o.act ?? 1, gp = ease(ramp(act, 0.05, 0.35)), thr = ease(ramp(act, 0.3, 0.75)), kn = ease(ramp(act, 0.62, 1)), sxm = 340, sw_ = lerp(36, 150 + 24 * inn, gp); w += shape(pp(sxm, wm + 22, sxm - sw_ * 0.72, wm + 90, sxm - sw_, wm + 250, sxm - sw_ * 0.9, wy1 - 150, sxm, wy1 - 12, sxm + sw_ * 0.9, wy1 - 150, sxm + sw_, wm + 250, sxm + sw_ * 0.72, wm + 90), BB.plum, { seed: 84520, w: 3 });
  // the room inside, just readable: a bed rail and a pale pillow deep in the dark
  w += `<g opacity="0.5"><path d="M${sxm - 120},${wm + 330}H${sxm + 120}M${sxm - 120},${wm + 330}V${wm + 420}M${sxm + 120},${wm + 330}V${wm + 420}" stroke="#6a6aa0" stroke-width="5" fill="none"/><ellipse cx="${sxm + 30}" cy="${wm + 400}" rx="80" ry="26" fill="#5a5a92"/></g>`;
  // (v6, FIX 4: the cut mesh folds away INTO the dark room; no flap shapes beside him: they read as second sleeves)
  w += `<path d="M${n(sxm - sw_ * 0.72)},${wm + 90}L${sxm},${wm + 22}L${n(sxm + sw_ * 0.72)},${wm + 90}" fill="none" stroke="#dfe8ff" stroke-width="3" opacity="0.8"/>` + poly(pp(wx0 - 64, wy1 + 26, wx1 + 64, wy1 + 26, wx1 + 64, wy1 + 62, wx0 - 64, wy1 + 62), "#f2ead8", { seed: 84540, w: 3 });
  // HIM, acting (o.act): hunched outside under the slit, his right hand pushes the flap in, his head and shoulders go
  // through into the dark, his right knee comes up onto the sill. Shoes on the crate, sand on them.
  const sh_ = Math.sin(t * 1.3) * 0.5 + 0.5, hun = 124 * (1 - thr) - 30 * kn, lean = inn * 26 * thr, c = BB.sweat, rd = mix(c, "#3a3a7a", 0.5), fy = 1890, hs = hun * 0.45; let m = "";
  m += poly(pp(170, fy, 540, fy, 560, fy + 190, 150, fy + 190), "#a8804e", { seed: 84600, w: 3.4 }) + poly(pp(150, fy - 26, 560, fy - 26, 560, fy + 6, 150, fy + 6), "#b88e58", { seed: 84601, w: 3 }) + [0, 1, 2, 3].map((i) => ink(pp(196 + i * 108, fy + 10, 196 + i * 108, fy + 186), { w: 3, col: "#6a4a26" })).join("") + ticks(170, fy + 10, 380, 170, 22, { seed: 84602, len: 40, ang: 1.57, angVar: 0.06, col: "#6a4a26", tw: 2.2, op: 0.6 }) + ink(pp(160, fy + 100, 550, fy + 96), { w: 5, col: "#6a4a26" });
  const shoe = (sd) => shape(pp(-44, -64, 44, -64, 50, -8, 40, 2, -40, 2, -50, -8), "#3e2e26", { seed: 84620 + sd, w: 3.2 }) + ink(pp(-46, -2, 46, -2), { w: 6, col: "#6a5a4a" }) + dots(-46, -40, 92, 40, 16, { seed: 84625 + sd, col: BB.sand, r0: 3, op: 0.95 });
  for (const sd of [-1, 1]) { const up = sd > 0 ? kn : 0, lift = sd > 0 ? sh_ * 14 * (1 - kn) * (1 - gp * 0.5) : 0, fx0 = sxm + sd * 62, fx = lerp(fx0, sxm + 214, up), fyy = lerp(fy - 56 - lift, 1716, up), kx = lerp(fx0 + sd * 8, sxm + 196, up), ky = lerp(1680 + hs * 0.5, 1506, up);
    m += tube(pp(sxm + sd * 50, 1470 + hs, kx, ky, fx, fyy), [124, lerp(96, 108, up), 74], "#2e2c40", { seed: 84610 + sd, w: 3.4 }) + fine(pp(fx - 20, lerp(1560, 1540, up), kx - 6, ky + 20, fx - 14, fyy - 60), { w: 2.2, col: "#14121e", op: 0.6 });
    if (up > 0.5) m += shape(ell(kx + 4, ky - 4, 62, 50, 12), "#3a3850", { seed: 84615, w: 3 }) + fine(pp(kx - 34, ky + 14, kx, ky + 26, kx + 40, ky + 12), { w: 2.2, col: "#14121e", op: 0.7 });
    m += g(shoe(sd), { x: fx, y: fyy + 30, r: sd > 0 ? -sh_ * 6 * (1 - kn) + 16 * up : 0 }); }
  m += `<g transform="translate(0 ${n(hs)})">` + shape(pp(sxm - 124, 1500, sxm - 136, 1360 - lean, sxm, 1330 - lean, sxm + 136, 1360 - lean, sxm + 124, 1500, sxm, 1530), "#2e2c40", { seed: 84630, w: 3.4 }) + fine(pp(sxm, 1350 - lean, sxm + 4, 1520), { w: 2.2, col: "#14121e" }) + `</g>`;
  let up_ = shape(pp(sxm - 140, 1392 - lean, sxm - 158, 1250 - lean, sxm - 134, 1100 - lean * 1.5, sxm - 90, 1010 - lean * 2, sxm + 90, 1010 - lean * 2, sxm + 134, 1100 - lean * 1.5, sxm + 158, 1250 - lean, sxm + 140, 1392 - lean, sxm, 1414 - lean), c, { seed: 84640, jit: 2, w: 3.6 }) + op_(shape(pp(sxm + 40, 1400 - lean, sxm + 140, 1392 - lean, sxm + 158, 1250 - lean, sxm + 134, 1100 - lean * 1.5, sxm + 90, 1010 - lean * 2, sxm + 50, 1100, sxm + 80, 1260), BB.sweatS, { line: false }), 0.55);
  up_ += shape(pp(sxm - 140, 1376 - lean, sxm, 1400 - lean, sxm + 140, 1376 - lean, sxm + 136, 1412 - lean, sxm, 1436 - lean, sxm - 136, 1412 - lean), mix(c, "#9aa0c8", 0.3), { seed: 84641, w: 2.6 }) + dashRow(pp(-130 + sxm, 1396 - lean, sxm, 1420 - lean, sxm + 130, 1396 - lean), { seed: 84642, gap: 10, len: 24, col: rd, tw: 1.8, op: 0.6, jit: 0.05 }) + fine(pp(sxm - 100, 1280 - lean, sxm, 1310 - lean, sxm + 100, 1276 - lean), { w: 2.4, col: rd, op: 0.5 }) + fine(pp(sxm - 90, 1160 - lean, sxm + 10, 1190 - lean, sxm + 100, 1150 - lean), { w: 2.4, col: rd, op: 0.45 }) + fine(pp(sxm, 1030 - lean * 2, sxm + 6, 1380 - lean), { w: 2, col: rd, op: 0.35 });
  { const sy = 1012 - lean * 2, hy = sy - 150 - inn * 10 * thr, tilt = 5 * Math.sin(t * 0.9) + 8 * (1 - thr) * Math.sin(t * 1.7), L2 = (a, b, u) => ({ x: lerp(a[0], b[0], u), y: lerp(a[1], b[1], u) });
    // the arms (limbs.mjs): the right pushes the flap in, then leads into the room; the left holds the casing, then follows
    // the arms (v6): ONE continuous sleeve each (arm2), from hanging at his sides straight up onto the sash, the elbows
    // swinging out on the way; mitten hands
    const rk = ease(ramp(act, 0.04, 0.42)), lk = ease(ramp(act, 0.2, 0.62)), mk_ = (sd, q) => { const S0 = { x: sxm + sd * 124, y: sy + 44 }, H_ = { x: lerp(sxm + sd * 176, sxm + sd * 112, q), y: lerp(sy + 330, sy - 190, q) }, E_ = { x: (S0.x + H_.x) / 2 + sd * (26 + 70 * Math.sin(PI * q)), y: lerp(sy + 196, sy - 40, q) + 30 * Math.sin(PI * q) }; return arm2(S0, E_, H_, { scale: 0.56, frame: true, sleeve: mix(c, "#5a5a9a", 0.05 + 0.1 * q), skin: mix("#d8a488", "#3a3a7a", 0.2 + 0.3 * q), pose: q > 0.85 ? "grip" : "open", seed: 84670 + sd }); };
    const armR = mk_(1, rk), armL = mk_(-1, lk);
    up_ += armL + armR;
    up_ += shape(pp(sxm - 150, sy + 90, sxm - 140, sy + 16, sxm - 70, sy - 26, sxm + 70, sy - 26, sxm + 140, sy + 16, sxm + 150, sy + 90, sxm, sy + 110), c, { seed: 84660, w: 3.4 }) + op_(shape(pp(sxm + 40, sy - 20, sxm + 140, sy + 16, sxm + 150, sy + 90, sxm + 60, sy + 100), BB.sweatS, { line: false }), 0.55);
    up_ += shape(pp(sxm - 78, sy - 4, sxm, sy + 22, sxm + 78, sy - 4, sxm + 70, sy - 34, sxm, sy - 14, sxm - 70, sy - 34), mix(c, "#9aa0c8", 0.35), { seed: 84661, w: 2.6 }) + dashRow(pp(sxm - 70, sy - 14, sxm, sy + 8, sxm + 70, sy - 14), { seed: 84662, gap: 9, len: 18, col: rd, tw: 1.6, op: 0.6, jit: 0.05 });
    up_ += attachedNeck({ base: { x: sxm, y: sy - 6 }, head: { x: sxm + tilt, y: hy }, rot: tilt, scale: 1.5, jaw: 78, wTop: 48, wBot: 55, skin: "#3a3460", skinS: "#1d1f40", lw: 3.2 }) + fine(pp(sxm - 30, sy - 40, sxm, sy - 30, sxm + 30, sy - 40), { w: 2.4, col: "#1a1830", op: 0.7 });
    const a = AK; AK = 1 / 1.5; setInk(1 / 1.5); up_ += at2(head("barber", { back: true }), sxm + tilt, hy, 1.5, tilt); AK = a; setInk(1);
    up_ += op_(shape(ell(sxm + tilt, hy - 60, 130, 90, 12), BB.plum, { line: false }), 0.42 * thr);
    }
  m += `<g transform="translate(0 ${n(hun)})">${up_}</g>`;
  w += m;
  // his sandy prints, the sand at the wall's foot, weeds
  let gr = `<rect x="-300" y="2130" width="1680" height="700" fill="${BB.sand}"/>` + dots(-100, 2130, 1280, 500, 260, { seed: 84700, col: BB.sandD, r0: 3.4, op: 0.6 });
  for (let i = 0; i < 4; i++) gr += `<g opacity="0.6">` + at2(shape(pp(-20, -60, 22, -56, 30, 0, 18, 40, -18, 40, -30, 0), BB.sandD, { line: false }) + shape(pp(-16, 54, 16, 54, 14, 86, -14, 86), BB.sandD, { line: false }), 640 + i * 110, 2230 + i * 46 + (i % 2) * 50, 0.9, -70 - i * 4) + `</g>`;
  gr += weeds2(84710, 24, 2140, 2200, 150, "#5a7a52", t, { w: 9 });
  s += `<g transform="translate(0 ${n(par(1))})">${gr + w}</g>`;
  s += mult("#5566d0", 0.7);   // (FIX 7: no highlight strokes over him after the grade: his head carries its own moon rim)
  s += `<g transform="translate(0 ${n(par(0.8))})">${fireflies2(t, 84800, 12)}</g>` + `<g transform="translate(0 ${n(par(1.3))})" style="filter:blur(3px)">${weeds2(84720, 16, 2500, 2640, 520, "#27345e", t, { w: 22 })}</g>` + vign("#0c1440", 0.5);
  return leave(cam2(s, 1.0 + 0.05 * cr, 540, 960, 0));
}

// ================================================================ DESIGN SHEET panels (frame px)
// lineup(t, { who: [[cast key, x, opts]], sc, bg }): people standing on a floor line; propSheet(t, { kind }): the key props
export function lineup(t = 0, o = {}) {
  setTime(t); enter(); const sc = o.sc ?? 1, fy = o.fy ?? 1560; let s = `<rect width="1080" height="1920" fill="${o.bg || "#e6dcc4"}"/><rect y="${fy}" width="1080" height="${1920 - fy}" fill="#a8794c"/>` + ink(pp(0, fy, 1080, fy), { w: 4 });
  AK = 1 / sc; setInk(1 / sc);
  for (const [w, x, extra] of o.who || []) { const p = { e: { mouth: "line", look: [0, 0.05] }, ...(extra || {}) }, k = p.sc || 1;
    if (w === "hound") { s += g(hound({ walk: 0.1 }), { x, y: fy, sx: sc * 0.8 }); continue; }
    if (p.shears) { const [bw, bh, legH] = DIMS[w], top = -(bh + legH), to = [bw * 0.98, top + bh * 0.62]; p.arms = ["down", { to, pose: "grip" }]; const fs = fistShears([bw * 0.52, top + 30], to, w === "barber" ? 0.25 : 0.2, { open: 0.5, tilt: -12 }); p.prop = fs.under; p.glow = fs.over; }
    s += g(CAST[w](p), { x, y: fy, sx: sc * k }); }
  AK = 1; setInk(1); return leave(s);
}
export function propSheet(t = 0, o = {}) {
  setTime(t); enter(); const k = o.kind || "shears"; let s = `<rect width="1080" height="1920" fill="${o.bg || "#e6dcc4"}"/>`;
  if (k === "shears") { s = `<rect width="1080" height="1920" fill="#3a4a8a"/>`; s += at2(shears({ open: 0.9 }), 300, 900, 1.2, 0) + at2(shears({ open: 0.05 }), 620, 900, 1.2, 0) + shearsHand({ edge: "bottom", at: 0.82 }, { x: 860, y: 1560 }, { scale: 1.0, open: 0.6, tilt: -6 }); }
  if (k === "curl") { s += at2(theCurl(0, 0, 330, 92, 10), 200, 300, 2.6) ; for (const [yy, e_, x_] of [[520, { mouth: "smile" }, {}], [1380, { mouth: "o", brow: -0.8, shock: 0.4 }, { curl: false }]]) { const tl = 6 * Math.sin(t * 1.3 + yy); s += shape(pp(540, yy + 470, 560, yy + 330, 690, yy + 270, 830, yy + 270, 960, yy + 330, 980, yy + 470), GOWN, { seed: 85000 + yy, w: 3.2 }) + attachedNeck({ base: { x: 760, y: yy + 300 }, head: { x: 760, y: yy }, rot: tl, scale: 3.2, jaw: 60, wTop: 52, wBot: 60, skin: SK, skinS: mix(SK, "#8a4a60", 0.4), lw: 3 }) + big(() => head("twinG", e_, x_), 760, yy, 3.2, tl); } }
  if (k === "bundle") { s = sandGround(85000); AK = 1; s += at2(bundle({ curl: 1 }), 540, 960, 0.95, -80); }
  if (k === "bar") { s = `<rect width="1080" height="1920" fill="#4a64b0"/>`; s += `<g style="filter:brightness(0.12)">` + at2(ironBar({}), 380, 700, 1.3, -62) + `</g>` + at2(ironBar({ tag: true }), 600, 1500, 1.0, -8) + big(() => barber({ back: false, bar: 1, arms: ["down", { to: [75, -780], elbow: [150, -620], pose: "grip" }], front: g(ironBar({ len: 620 }), { x: 35, y: -880, r: -64 }), dark: 0.85, still: true }), 780, 1250, 0.9); }
  if (k === "cloth") { s = linen(85100); s += at2(cloth({}), 420, 760, 1.5, -6) + cuffArm({ edge: "right", at: 0.3 }, { x: 800, y: 640 }, { pose: "grip", scale: 1.1, frame: true, thick: 1.22, skin: "#d8a488" }) + ["open", "palm", "point", "grip"].map((p, i) => arm({ edge: "bottom", at: 0.14 + i * 0.24 }, { x: 150 + i * 260, y: 1560 }, { pose: p, scale: 0.7, frame: true, sleeve: i % 2 ? GOWN : BB.khaki, thick: i === 3 ? 1.22 : 1 })).join(""); }
  if (k === "print") { s = linen(85200, { col: "#f6f3ea" }); s += at2(footprint({}), 540, 960, 1.9, 8); }
  return leave(s);
}

// ================================================================ CAMERA PRESETS + the per-shot acting (SHOTS.md)
const C_ = (C, T, f3) => ({ C, T, f3 });
const bump = (u, a, b) => Math.sin(PI * ramp(u, a, b));
const snap = (u, a) => clamp((u - a) / 0.03);
// the cut lock hanging from his pinched fingertips (S03b, carried off in S04a): soft, tapered, swaying, moonlit
const s03Lock = (t, k = 1) => { const sw = 12 * Math.sin(t * 2.6) * k, ax = pp(0, -6, 15 + sw * 0.2, 26, 22 + sw * 0.5, 62, 12 + sw, 98, -12 + sw * 1.6, 130), ws = [13, 30, 31, 21, 4], c = mix(HAIRC.b, "#dfe8ff", 0.34); return { arm: 0, tip: true, glow: true, sx: 1.2, svg: () => tube(ax, ws.map((w) => w + 5), mix(HAIRC.b, "#0a0612", 0.2), { seed: 86499, w: 2.4 }) + hairLock(ax, ws, c, 86500, { k: 12, fly: 3, blunt: "start", moon: 1, lw: 2.2 }) + glint(14 + sw * 0.3, 40, 11, "#f4f8ff") }; };
const AWAKE_A = { shock: 1, lid: 0, mouth: "open", brow: -1, look: [0.5, 0] };
// S06: the mother at the girl's bedside (brush strokes -> THE CURL set with a finger -> the kiss -> the lamp turned down)
const kf = (u, K_) => { for (let i = 1; i < K_.length; i++) if (u <= K_[i][0]) { const a = K_[i - 1], b = K_[i], k = ease(ramp(u, a[0], b[0])); return a[1].map((v, j) => lerp(v, b[1][j], k)); } return K_[K_.length - 1][1]; };
function s06People(u, t) {
  const H = TWIN.girlHead, kiss = bump(u, 0.6, 0.82), stroke = 0.5 + 0.5 * Math.sin(t * 3.4), tap = 0.014 * Math.sin(t * 5) * (u > 0.46 && u < 0.6 ? 1 : 0);
  const hair = [H[0] + 0.3 + 0.03 * stroke, H[1] + 0.42 - 0.22 * stroke, H[2]], tbl = [-0.64, 0.75, 3.3], curl = [H[0] + 0.25 + tap, H[1] + 0.1 - tap, H[2]], rest = [H[0] + 0.32, H[1] - 0.24, H[2]], lap = [-1.02, 0.62, 2.86];
  const at = kf(u, [[0, hair], [0.26, hair], [0.35, tbl], [0.39, tbl], [0.47, curl], [0.6, curl], [0.68, rest], [0.82, rest], [0.9, lap], [1, lap]]);
  const lamp = ease(ramp(u, 0.82, 0.95)), la = [lerp(-0.84, -0.78, lamp), lerp(0.62, 0.98, lamp), lerp(2.86, 3.3, lamp)];
  return [{ who: "mother", pos: [-0.92, 0, 2.86], pose: "sit", lean: -4 - 7 * kiss + 6 * lamp, headTilt: -8 - 14 * kiss + 14 * lamp, e: { look: [-0.6 + 1.2 * lamp, 0.3], mouth: "smile", lid: 0.4 + 0.5 * kiss }, armsW: [{ at, pose: u > 0.42 && u < 0.62 ? "point" : u < 0.37 ? "grip" : "open", bend: 0.22 }, lamp > 0.02 ? { at: la, pose: "pinch", bend: 0.2 } : null], arms: [null, "lap"], held: u < 0.37 ? { arm: 0, svg: () => hairbrush(), sx: 0.5, r: 60, dx: -6, dy: -40 } : null, bias: -1.6 }];
}
const s12Porch = (u, t) => ({
  1: [{ who: "man1", dx: -1.35, pose: "sit", rocker: true, gun: true, r: 3.5 * Math.sin(t * 1.5), e: { look: [0.5, 0], brow: 0.5, mouth: "tight" } }, { cat: 1.75 }],
  2: [{ who: "man3", dx: -1.4, pose: "sit", rocker: true, gun: true, e: { look: [-0.4, 0.1], brow: 0.4 } }, { who: "man2", dx: 1.3, match: 0.5 + 0.5 * Math.sin(t * 9), e: { look: [0.1, 0.8], lid: 0.5 }, headTilt: 6 }],
  3: [{ bench: -1.2, sway: 0.03 * Math.sin(t * 1.2) }, { who: "mother", dx: -1.55, dz: 0.7, pose: "sit", sway: 0.03 * Math.sin(t * 1.2), e: { look: [0.3, 0.1], mouth: "line" } }, { who: "kid", dx: -0.95, dz: 0.7, pose: "sit", sway: 0.03 * Math.sin(t * 1.2), e: { blink: 1 }, headTilt: -14 }, { who: "man2", dx: 1.4, pose: "sit", rocker: true, gun: true }],
});
const s12bPorch = (u, t) => { const ex = ease(ramp(u, 0.45, 0.8)), sw = 0.035 * Math.sin(t * 1.2); return {
  1: [{ bench: 1.25, sway: sw }, { who: "husband", dx: 0.75, dz: 0.7, pose: "sit", sway: sw, bob: -6 * ex, e: { look: [0.3, -0.2], mouth: ex > 0.5 ? "smile" : "tight", brow: 0.4 * (1 - ex) }, arms: ["lap", "lap"] }, { who: "wife", dx: 1.3, dz: 0.7, pose: "sit", sway: sw, bob: -6 * ex, e: { look: [0.2, -0.3], mouth: ex > 0.5 ? "smile" : "line", lid: 0.3 + 0.3 * ex }, headTilt: -8 * ex }, { who: "kid", dx: 1.8, dz: 0.7, pose: "sit", sway: sw, e: { look: [0.4, -0.4], mouth: "smile" } }, { who: "man1", dx: -1.4, pose: "sit", rocker: true, gun: true, r: 3 * Math.sin(t * 1.3) }, { cat: -0.95 }],
  2: [{ who: "man3", dx: -1.3, pose: "sit", rocker: true, gun: true }], 3: [{ who: "man2", dx: 1.2, e: { look: [-0.4, -0.3] } }] }; };
export const CAMS = {
  S01a: { set: "braidClose", o: { push: (u) => u } },
  S01b: { set: "eyeClose", o: { open: (u) => snap(u, 0.2), look: (u) => ease(ramp(u, 0.3, 0.55)), lean: (u) => ease(ramp(u, 0, 0.85)), push: (u) => u } },
  S02: { set: "yardView", o: { crane: (u) => ease(u), act: (u) => u, in: (u, t) => 0.5 + 0.5 * Math.sin(t * 0.9) } },
  S02b: { set: "dorm", from: C_([-0.85, 0.85, 2.45], [-0.38, 1.5, 4.2], 800), to: C_([-0.8, 0.9, 2.7], [-0.32, 1.55, 4.2], 880), o: { mode: "night", moths: 1, slit: (u) => 0.45 + 0.55 * ease(ramp(u, 0, 0.45)), flap: (u, t) => 0.8 * ease(ramp(u, 0, 0.5)) + 0.25 * Math.sin(t * 6) * ramp(u, 0.1, 0.5), enter: (u) => ramp(u, 0.12, 0.95), billow: (u) => 0.1 + 0.3 * ramp(u, 0.2, 1) } },
  S03: { set: "lockClose", o: { lift: (u) => ramp(u, 0, 0.36), snip: (u) => ramp(u, 0.42, 0.5), away: (u) => ramp(u, 0.56, 1), push: (u) => u } },
  S03b: { set: "dorm", from: C_([1.15, 1.35, 1.15], [1.2, 1.12, 3.9], 760), to: C_([1.2, 1.3, 1.55], [1.15, 1.2, 3.9], 840), o: { mode: "night", slit: 0.85, moths: 2, B: { e: { blink: 1 }, tilt: 8 }, people: (u, t) => { const lf = ease(ramp(u, 0.05, 0.8)), at = [0.74 - 0.3 * lf, 1.22 + 0.5 * lf, 3.46]; return [{ who: "barber", pos: [1.0, 0, 3.4], dark: 0.5, lit: 0.9, lean: 9 - 5 * lf, headTilt: 12 - 22 * lf, armsW: [{ at, pose: "pinch", bend: 0.16 }, null], held: s03Lock(t, 0.3 + lf), shears: { open: 0.1, gl: 0.7, tilt: -14 } }]; } } },
  S04a: { set: "dorm", from: C_([0.2, 1.5, 1.0], [-0.5, 1.0, 4.0], 640), to: C_([-0.35, 1.4, 1.75], [-0.95, 1.08, 4.0], 800), o: { mode: "night", slit: 0.85, moths: 2,
    A: (u) => ({ up: ease(ramp(u, 0.36, 0.56)), e: u > 0.34 ? { ...AWAKE_A, look: [0.8, 0] } : { blink: 1 }, clutch: ease(ramp(u, 0.4, 0.68)), tilt: -5 + 9 * ease(ramp(u, 0.36, 0.6)) }), B: (u) => ({ up: 0.5 * ease(ramp(u, 0.62, 0.9)), e: u > 0.66 ? { shock: 0.8, lid: 0.05, look: [-0.8, 0], mouth: "o", brow: -0.7 } : { blink: 1 }, tilt: 3 }),
    people: (u, t) => { const [x, z] = kf(u, [[0, [0.3, 3.3]], [0.3, [-1.0, 3.44]], [0.52, [-1.0, 3.44]], [1, [-0.14, 3.82]]]), at_ = bump(u, 0.24, 0.58), mv = u < 0.29 || u > 0.53; return [{ who: "barber", pos: [x, 0, z], back: true, pose: mv && u < 0.985 ? "walk" : "stand", walk: (t * 3.2) % 1, lean: -9 * at_ + 5 * ramp(u, 0.8, 1), headTilt: -12 * at_, armsW: [{ at: [x - 0.3, 0.98, z + 0.04], pose: "pinch", bend: 0.14 }, null], held: s03Lock(t, 1), shears: { open: 0.2 + 0.5 * at_, gl: 1 }, lit: 0.95 }]; } } },
  S04b: { set: "dorm", from: C_([-1.3, 1.25, 0.9], [0.0, 1.5, 4.2], 780), to: C_([0.5, 1.3, 1.5], [0.05, 1.55, 4.2], 900), o: { mode: "night", slit: 1, moths: 0, dive: (u) => ramp(u, 0.08, 0.92), flap: (u, t) => Math.sin(t * 9) * Math.exp(-2.5 * Math.max(0, u - 0.55)) * (u > 0.2 ? 1 : 0), billow: (u) => 0.15 + 0.85 * bump(u, 0.2, 1.3), A: { up: 1, e: AWAKE_A, clutch: 1, tilt: 0 }, B: { up: 0.5, e: { shock: 0.7, lid: 0.05, look: [-0.8, 0], mouth: "o", brow: -0.6 } } } },
  S05: { set: "dorm", from: C_([-0.5, 1.3, 0.7], [1.3, 1.0, 3.9], 800), to: C_([1.02, 1.3, 2.25], [1.7, 1.22, 3.72], 1350), ck: (u) => 0.12 * ramp(u, 0, 0.25) + 0.88 * ease(ramp(u, 0.25, 0.6)), o: { mode: "morning", slit: 0.85, moths: 0, billow: 0.1, B: (u, t) => ({ up: 0.9, hx: { cut: true, lift: ease(ramp(u, 0.3, 0.62)) }, e: { look: [-0.5, 0.6], brow: -0.8, mouth: "tight", lid: 0.35 }, touch: [lerp(-120, -110, ease(ramp(u, 0.08, 0.4))) - 26 * ease(ramp(u, 0.3, 0.62)), lerp(-200, -318, ease(ramp(u, 0.08, 0.4))) - 14 * ease(ramp(u, 0.3, 0.62))], touchPose: "pinch", tilt: -2 - 6 * ease(ramp(u, 0.1, 0.45)) }), A: (u) => ({ up: 0.95, grip: 1, e: { look: [0.8, 0.1], brow: -0.9, mouth: u > 0.5 ? "o" : "tight", lid: 0.2 }, tilt: 2 + 6 * ease(ramp(u, 0.2, 0.6)) }), overB: () => [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((i) => { const x = -204 + i * 9 + 60 * h2(86000, i), y = -268 + 76 * h2(86001, i), a = (h2(86002, i) - 0.5) * 2.4; return ink(pp(x, y, x + 20 * Math.cos(a) - 8 * Math.sin(a), y + 20 * Math.sin(a) + 8, x + 44 * Math.cos(a), y + 44 * Math.sin(a)), { w: 3.2, col: i % 3 ? HAIRC.b : mix(HAIRC.b, "#000000", 0.3), seed: 86010 + i, taper: 0.4 }); }).join(""), people: (u, t) => { const ln = ease(ramp(u, 0.05, 0.6)); return [{ who: "nun", pos: [lerp(0.5, 0.72, ln), 0, 3.3], lean: 1 + 7 * ln, headTilt: 3 + 9 * ln, e: { look: [0.6, 0.5], brow: -0.6, mouth: ln > 0.7 ? "o" : "line" }, arms: [{ to: [-12, -474 - 10 * ln], elbow: [-74, -430], pose: "grip" }, { to: [22, -480 - 60 * bump(u, 0.55, 1.4)], elbow: [78, -428], pose: "open" }] }]; } } },
  S06: { set: "twins", from: C_([0.35, 1.3, 0.35], [-0.25, 0.9, 3.3], 600), to: C_([-0.75, 1.15, 1.7], [-1.3, 1.05, 3.1], 1050), ck: (u) => 0.92 * ease(ramp(u, 0.1, 0.42)) + 0.08 * u, o: { mode: "lamp", lamp: (u) => 1 - 0.6 * ease(ramp(u, 0.9, 1)), props: (u) => (u >= 0.37 ? [{ pos: [-0.6, 0.635, 3.3], mpp: 0.0009, svg: () => hairbrush(), bias: -0.3 }] : []), moths: 3, G: (u, t) => ({ up: 0.7, e: { mouth: "smile", lid: 0.35 + 0.4 * ramp(u, 0.5, 1), look: [0.5, 0.1], blink: u > 0.6 && u < 0.8 ? 1 : undefined }, tilt: 4 }), people: (u, t) => s06People(u, t) } },
  S07: { set: "twins", from: C_([0.15, 1.3, 1.5], [0.0, 1.32, 3.6], 900), to: C_([0.06, 1.34, 2.78], [-0.02, 1.3, 3.6], 1000), o: { mode: "morning", doll: "chest", slit: 0.1, flap: (u, t) => 0.3 * Math.sin(t * 1.4), moths: 4, G: { hx: { curl: false }, e: { blink: 1 } } } },
  S08: { set: "printClose", o: { drift: (u) => u, touch: (u) => ramp(u, 0.05, 0.4), held: true } },
  S09: { set: "twins", from: C_([-1.85, 1.0, 3.02], [0.1, 1.36, 2.5], 620), to: C_([-1.85, 1.0, 3.02], [1.46, 1.0, 3.12], 1300), ck: (u) => 0.06 * u + 0.94 * ease(ramp(u, 0.5, 0.9)), o: { mode: "night", pov: (u) => 1 + 1.1 * ease(ramp(u, 0.5, 0.9)), litB: 1.05, Bo: { e: { blink: 1, mouth: "line" }, tilt: -9, up: 0.25 }, slit: 0.3, moths: 2, curtain: true, people: (u, t) => [{ who: "barber", pos: [-0.72, 0, 2.3], dark: 0.5, lit: 0.9, e: {}, headTilt: -6, shears: { open: 0.35 + 0.15 * Math.sin(t * 1.1), gl: 0.6 + 0.4 * Math.sin(t * 2.3), tilt: -30 } }] } },
  S10: { set: "couple", from: C_([0.25, 1.4, 0.15], [0, 1.0, 3.4], 760), to: C_([0.15, 1.35, 0.75], [0, 1.0, 3.4], 860), o: { mode: "night", slit: 0.6, people: (u, t) => [{ who: "barber", pos: [0.12, 0, 1.52], back: true, dark: 0.55, lit: 0.9 }] } },
  S11a: { set: "couple", from: C_([0.1, 1.2, 1.7], [0.62, 1.05, 3.5], 820), to: C_([0.22, 1.12, 2.3], [0.62, 1.06, 3.5], 900), o: { mode: "night", slit: 0.6, husband: (u) => ({ up: 0.25 * ease(ramp(u, 0.25, 0.5)), e: u > 0.25 ? { shock: 1, lid: 0, look: [0.7, -0.4], brow: -0.8, mouth: "o" } : { blink: 1 } }), people: (u, t) => [{ who: "barber", pos: [1.1, 0, 3.3], dark: 0.8, lit: 0.9, bar: true, bob: 6 * ramp(u, 0.3, 1) }] } },
  S11b: { set: "couple", from: C_([-1.85, 0.95, 1.5], [-1.15, 0.7, 3.45], 800), to: C_([-1.8, 0.8, 1.8], [-1.05, 0.45, 3.3], 860), o: { lampFall: (u) => ramp(u, 0.08, 0.7), slit: 0.6, wife: (u) => ({ up: 0.3 + 0.3 * ease(ramp(u, 0.1, 0.5)), clutch: 0.75 * ease(ramp(u, 0.12, 0.5)), e: { shock: 1, lid: 0, mouth: "o", look: [-0.8, 0.3] }, tilt: -5 - 5 * ease(ramp(u, 0.1, 0.5)) }), husband: (u) => ({ up: 0.3 + 0.12 * ease(ramp(u, 0.2, 0.6)), e: { shock: 1, lid: 0, mouth: "o", look: [-0.7, 0.2] } }) } },
  S11c: { set: "couple", from: C_([1.3, 1.3, 2.0], [1.75, 1.15, 3.6], 1000), to: C_([1.36, 1.27, 2.2], [1.8, 1.08, 3.5], 1060), o: { mode: "night", slit: 1, billow: (u, t) => 0.25 + 0.2 * Math.sin(t * 1.6), flap: (u, t) => 0.5 * Math.sin(t * 2), bedEmpty: true, lampFall: 1 } },
  S12a: { set: "street", from: C_([-8.2, 1.5, 1.9], [-3.6, 1.6, 6], 700), to: C_([-0.6, 1.5, 2.0], [4.0, 1.6, 6], 700), o: { lamps: 0, near: (u, t) => ({ x: lerp(380, 270, u), strike: u, flare: 0.72 + 0.28 * Math.sin(t * 7.3) * Math.sin(t * 2.9) }), porch: (u, t) => s12Porch(u, t), yard: (u, t) => { const x = lerp(-2.6, -0.6, u); return [{ hound: { walk: (t * 1.5) % 1, wag: Math.sin(t * 8) }, pos: [x, 0, 4.15], flip: true }, { who: "police2", pos: [x - 1.25, 0, 4.25], pose: "walk", walk: (t * 1.3) % 1, lean: 5, e: { look: [0.6, 0.6] }, armsW: [null, { at: [x - 0.75, 0.95, 4.2], pose: "grip", bend: 0.1 }] }]; }, leash: (u) => { const x = lerp(-2.6, -0.6, u); return [[x - 0.75, 0.95, 4.2], [x + 0.42, 0.46, 4.15]]; } } },
  S12b: { set: "street", from: C_([-9.2, 1.5, 1.6], [0, 1.7, 5.2], 680), to: C_([-10.5, 3.3, 0.2], [4, 1.0, 4.2], 720), o: { lamps: (u) => ramp(u, 0.12, 0.8), porch: (u, t) => s12bPorch(u, t), winLit: (u) => ({ 0: [u > 0.3 ? 1 : 0, 0], 1: [u > 0.2 ? 1 : 0, 0], 2: [0, u > 0.5 ? 1 : 0], 3: [u > 0.6 ? 1 : 0, 0], 4: [0, u > 0.7 ? 1 : 0], 5: [u > 0.8 ? 1 : 0, 0] }), porchLight: (u) => ({ 0: ramp(u, 0.3, 0.42), 1: ramp(u, 0.2, 0.32), 2: ramp(u, 0.45, 0.57), 3: 0.9 * ramp(u, 0.55, 0.67), 4: ramp(u, 0.68, 0.8), 5: 0.9 * ramp(u, 0.78, 0.9) }) } },
  S13: { set: "taylor", from: C_([0.1, 1.5, 0.2], [0.1, 0.95, 3.6], 540), to: C_([0.5, 1.4, 0.9], [0.75, 0.95, 3.6], 600), o: { mode: "night", moths: 2, billow: (u, t) => 0.08 + 0.06 * Math.sin(t * 0.8) } },
  S14a: { set: "taylorClose", o: { wrinkle: (u) => ramp(u, 0.12, 0.45), flutter: (u) => ramp(u, 0.45, 0.6), push: (u) => u } },
  S14b: { set: "taylorClose", o: { wrinkle: 1, cloth: (u) => ramp(u, 0, 0.7), wide: (u) => ramp(u, 0.22, 0.38), claw: (u) => ramp(u, 0.3, 0.6), push: (u) => 0.4 + 0.6 * u } },
  S15: { set: "taylor", from: C_([0.9, 1.35, 0.7], [-0.3, 1.05, 3.5], 780), to: C_([-0.35, 1.42, 1.95], [-0.82, 1.4, 3.32], 1300), ck: (u) => 0.1 * ramp(u, 0, 0.3) + 0.9 * ease(ramp(u, 0.3, 0.62)), o: { mode: "lamp", slit: 1, billow: (u, t) => 0.2 + 0.12 * Math.sin(t * 1.5), girlsUp: true, mrs: (u, t) => ({ up: 0.95, hx: { chunk: true }, e: { shock: 0.5, look: [0.6, 0.2], brow: -0.9, mouth: "o", lid: 0.1 }, touch: [172 + lerp(150, 100, ease(ramp(u, 0.05, 0.3))) + 3 * Math.sin(t * 3), lerp(-150, -318, ease(ramp(u, 0.05, 0.3))) + 5 * Math.sin(t * 3)], touchPose: "open", tilt: -4 - 3 * ease(ramp(u, 0.05, 0.3)) }), mr: (u) => ({ up: 0.7 * ease(ramp(u, 0.1, 0.4)), e: u > 0.1 ? { shock: 0.8, lid: 0, look: [0.7, 0], mouth: "open", brow: -0.5 } : { blink: 1 }, tilt: 4 }), people: (u, t) => { const r = ease(ramp(u, 0.04, 0.3)), ws = Math.sin(t * 1.7), st = ease(ramp(u, 0.08, 0.4)); return [{ who: "dau2", pos: [0.42 - 0.06 * r, 0, 2.75], lean: -2 - 3 * r + 1.2 * ws, bob: 2 + 2 * ws, headTilt: -4 - 6 * r, e: { look: [-0.7, 0.1], brow: -0.8, mouth: "o" }, arms: [{ to: [-20 + 8 * r, -470 - 62 * r + 3 * ws], elbow: [-70, -420 - 12 * r], pose: "grip" }, { to: [20 - 4 * r, -470 - 56 * r - 3 * ws], elbow: [70, -420 - 10 * r], pose: "grip" }] }, { who: "dau1", pos: [0.74, 0, 2.55], pose: "stand", still: true, lean: -5 * st + 1.0 * Math.sin(t * 1.3), e: { look: [-0.8, 0.1 + 0.3 * Math.sin(t * 0.9)], brow: -0.8, mouth: "tight" }, headTilt: -6 + 5 * Math.sin(t * 1.1), arms: [st > 0.5 ? { to: [-96, -400 - 20 * st], elbow: [-84, -330], pose: "open" } : "down", "down"] }]; } } },
  S16a: { set: "dolan", from: C_([1.9, 1.5, -0.6], [0.0, 1.6, 6], 760), to: C_([0.6, 1.7, 3.5], [0.0, 2.12, 5.82], 1450), ck: (u) => 0.4 * ease(ramp(u, 0, 0.6)) + 0.6 * ease(ramp(u, 0.6, 0.86)), o: { door: (u) => ease(ramp(u, 0.05, 0.3)), people: (u, t) => { const hs = ease(ramp(u, 0.3, 0.5)); return [{ who: "dolan", pos: [0.0, 0.7, 5.82], e: { look: [0.2, 0.1], mouth: "line", lid: 0.35 + 0.3 * hs }, headTilt: 5 * hs, hx: { glint: 0.5 + 0.5 * Math.sin(t * 2.4) }, lit: 1.05, arms: ["down", { to: [lerp(60, 70, hs), lerp(-330, -560, hs)], elbow: [110, lerp(-400, -470, hs)], pose: "open" }], noShadow: true }, { who: "police1", pos: [-0.72, 0.7, 4.95], back: true, noShadow: true, arms: [{ to: [-100, -500], pose: "grip" }, "down"], front: g(flash(1), { x: -100, y: -530, r: -70, sx: 0.6 }) }, { who: "police2", pos: [lerp(2.1, 1.85, ease(ramp(u, 0, 0.4))), 0, lerp(2.9, 3.3, ease(ramp(u, 0, 0.4)))], back: true, pose: u < 0.4 ? "walk" : "stand", walk: (t * 1.6) % 1, arms: [{ to: [-96, -480], pose: "grip" }, "down"], front: g(flash(1), { x: -96, y: -510, r: -80, sx: 0.6 }) }]; }, beams: (u, t) => [{ from: [-0.92, 1.85, 4.95], to: [0.0 + 0.1 * Math.sin(t * 1.7), 1.5, 5.9], r: 0.4 }, { from: [lerp(2.1, 1.85, ease(ramp(u, 0, 0.4))) - 0.2, 1.1, lerp(2.9, 3.3, ease(ramp(u, 0, 0.4)))], to: [0.1 + 0.15 * Math.sin(t * 1.3 + 1), 1.4, 5.9], r: 0.5 }] } },
  S16b: { set: "bundleClose", o: { beam: (u) => ramp(u, 0, 0.7), push: (u) => u } },
  S17: { set: "curlClose", o: { push: (u) => u, shine: (u) => ramp(u, 0.35, 0.8) } },
  S18a: { set: "jail", from: C_([0.42, 1.3, -0.75], [-0.3, 1.02, 2.3], 880), to: C_([0.22, 1.2, 0.05], [-0.38, 1.05, 2.3], 980), o: { people: (u, t) => { const g1 = ease(ramp(u, 0.3, 0.55)), g2 = ease(ramp(u, 0.8, 1)), gg = g1 * (1 - 0.6 * g2), sh = 4 * Math.sin(t * 2.3) * gg; return [{ who: "dolan", pos: [-0.3, 0, 1.64], pose: "sit", feet: 0.14, lean: 3 - 5 * gg, headTilt: 4 - 9 * gg + 2 * Math.sin(t * 1.9) * gg, e: { look: [0.1, 0.1], mouth: gg > 0.4 ? "open" : "smile", lid: 0.4, brow: 0.5 * gg }, hx: { glint: 0.3 + 0.3 * Math.sin(t * 1.8) }, arms: [{ to: [-52 - 24 * gg, -180 - 70 * gg + sh], elbow: [-112, -330], pose: gg > 0.3 ? "open" : "grip" }, { to: [52 + 60 * gg, -180 - 150 * gg - sh], elbow: [112 + 20 * gg, -330 + 20 * gg], pose: gg > 0.3 ? "open" : "grip" }], lit: 0.95 }]; } } },
  S18b: { set: "tableClose", o: { set: (u) => ramp(u, 0.05, 0.75), push: (u) => u } },
  S18c: { set: "shearsClose", o: { beam: (u) => ramp(u, 0.1, 0.6), glint: (u) => bump(u, 0.68, 0.92), push: (u) => u } },
};
CAMS.S01 = CAMS.S01a; CAMS.S04 = CAMS.S04a; CAMS.S11 = CAMS.S11a; CAMS.S12 = CAMS.S12a; CAMS.S14 = CAMS.S14a; CAMS.S16 = CAMS.S16a; CAMS.S18 = CAMS.S18a;
const SETS = { dorm: dorm3, twins: twins3, couple: couple3, taylor: taylor3, street: street3, dolan: dolan3, jail: jail3 };
const CLOSE = { braidClose, eyeClose, lockClose, printClose, taylorClose, bundleClose, curlClose, tableClose, shearsClose, yardView, lineup, propSheet };
const preset = (id, which) => CAMS[which ? id + which : id] || null;
// a preset's camera at u (0..1, a straight lerp: the builder eases u); null for the 2D close-ups
export function shotCam(id, u = 0, which = null) { const P = preset(id, which); if (!P || !P.from) return null; const A = P.from, B = P.to || P.from; if (P.ck) u = P.ck(u); return mkCam(lerp3(A.C, B.C, u), lerp3(A.T, B.T, u), lerp(A.f3, B.f3, u)); }
// shot(id, u, t, over, which): draw shot id at camera progress u (0..1) and absolute time t (life). over = option
// overrides (a [a, b] number pair is lerped by u, a function (u, t) -> value is called; over.cam = { C, T, f3 }
// replaces a 3D shot's camera). shot("S04", u, t, {}, "b") === shot("S04b", u, t).
export function shot(id, u = 0, t = 0, over = {}, which = null) {
  setTime(t); const P = preset(id, which); if (!P) throw new Error(`crime-barber: no preset ${id}${which || ""}`);
  const o = { ...(P.o || {}), ...over }, oo = {};
  for (const [k, v] of Object.entries(o)) oo[k] = typeof v === "function" && k !== "overA" && k !== "overB" ? v(u, t) : Array.isArray(v) && v.length === 2 && typeof v[0] === "number" && typeof v[1] === "number" && k !== "look" ? lerp(v[0], v[1], u) : v;
  if (typeof oo.overA === "function") oo.overA = oo.overA(); if (typeof oo.overB === "function") oo.overB = oo.overB();
  if (CLOSE[P.set]) return CLOSE[P.set](t, oo);
  const K = over.cam ? mkCam(over.cam.C, over.cam.T, over.cam.f3 || 800) : shotCam(id, u, which);
  return SETS[P.set](K, t, oo);
}
export const SHOT_IDS = ["S01a", "S01b", "S02", "S02b", "S03", "S03b", "S04a", "S04b", "S05", "S06", "S07", "S08", "S09", "S10", "S11a", "S11b", "S11c", "S12a", "S12b", "S13", "S14a", "S14b", "S15", "S16a", "S16b", "S17", "S18a", "S18b", "S18c"];
