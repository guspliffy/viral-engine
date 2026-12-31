// The PAINTED-SKIN DEMON (legend/painted-skin DESIGN.md sections 1, 2, 5; Fable 5.2, 11 Dec 2026): a thin green demon, 7.0 hh tall, saw teeth,
// amber eyes, knee-long black hair with chevron locks, a torn grey shift with a rope belt. She wears people as costumes (stock/skin.mjs).
// One coded creature, own person file on the stock WOMAN contract (like Kuchisake): the stock actions take her.
//   import * as PS from "./legend-pskin-creature.mjs";
//   import { resetIds } from "./folklore/stock/stock.mjs";
//   import { actor, play } from "./folklore/stock/actions.mjs";
//   const her = PS.demon();                                        // the person (owner "demon"); PS.demon({ owner, colours }) for a second one
//   resetIds();                                                    // once per frame
//   const s = PS.stand(her, t, { yaw: 35 });                       // every move returns { pose, yaw, st }
//   svg += PS.draw(her, s.pose, { x, y, k, yaw: s.yaw, on: "floor" }, s.st, o);
//   const A = actor(her, { dir: 1 }), q = play(t, A.walk(), A.kneel());            // stock actions (ACTIONS.md) work as on a woman:
//   svg += PS.draw(her, q.pose, { x: x0 + q.x * k, y, k, yaw: q.yaw, on: "floor" }, { hunch: 0.8, face: "calm", t });
// at = { x, y (ORIGIN = the floor point under the pelvis), k (px per head height hh), yaw (+90 faces screen right, 0 front, 180 back), on }.
// o  = { under, over (svg), held: { L | R: (h) => svg } (drawn over that hand; h = { wrist, tip, grip, ang (rad), k }), silent: true (no limb logs),
//        only: "arms" (just her two arms, e.g. over a prop she stands behind) }.
// pose extras (beside the kit pose): hands[S].flat 0..1 (the hand lies flat on the floor, lobes spread 20 deg), hands[S].spread (deg between
//   the lobes, default 8), hands[S].splay 0..1 (the elbow out to her side, logs `fore`), hands[S].front (a far hand drawn over the body),
//   hands[S].px [x, y] (a hand target in screen px, stock), hands[S].lay2d { el: [dx, dy] } (elbow laid on screen, hh from the wrist; logs `fore`).
// After each draw PS.last = { head: [x, y], hands: { L, R: { wrist, tip, grip, ang } }, floor } in px.
//
// st (every key optional):
//   face    "calm" (default; closed line 0.30 wide, 2 lower tips) | "grin" (0.44 wide, open 0.16, 9 + 8 teeth, 13 + 12 from k 150, lower lids up)
//           | "grind" (teeth rows edge to edge in a band 0.40 x 0.09, brows 10 deg lower, head 0.1 lower; with st.t the jaw slides +-0.025 on a 5 f cycle)
//           | "grunt" (jaw forward 0.04, open 0.22, wide nostrils; with st.t the head jerks 6 deg on a 10 f cycle: 3 f down, 7 f back)
//           | a blend { calm: 0.3, grin: 0.7 } (PS.faceMix("calm", "grin", u) builds one)
//   t       s: the clock of grind / grunt and of the hair's idle sway (the moves fill it)
//   hunch   0..1 (default 0.35 = her rest; 0 = upright 7.0 hh; 1 = inside a skin): trunk forward 30 deg x hunch, the face stays vertical.
//           Added to the pose inside draw, so stock action poses hunch too.
//   blink   0..1 (default pose.blink)        look  -1..1 pupil slide (default 0)
//   lag     [x, y] hh: how far the hair tips trail the head (PS.lag(f, t, yaw) fills it for any move: head position 5 f ago)
//   hem     hh, + = screen right: the torn hem's swing
//   sil     colour: the whole figure as one flat silhouette (PS.shadow uses it)
//   hang    0..1 (all fours): arched trunk hull, belt 35 % in, hem hanging from the hip line, hair over the back.   pool  hh: hair pooling on the floor
// Moves (t in s from the move's start; o.dir 1 = she faces screen right, -1 left; o.yaw overrides the view):
//   PS.stand(her, t, { yaw, dir, hunch 0.35, face "calm" })   idle: breath, blink every 3.1 s, hair sway. Any yaw (0, +-35, +-90, 180 proven).
//   PS.inSkin(her, t, { yaw, dir })                           hunch 1 + knees 40: her head at a skin's height (head centre 5.6 hh)
//   PS.rise(her, t, { dur 10 f, from 1, to 0, yaw })          out of the hunch to the full 7.0 hh (shot 17: from 0.6; shot 28: from 1)
//   PS.allFours(her, t, { dir, yaw, drop 18 f, steps 2, step 10 f, lunge 12 f, lungeAt })   -> { pose, yaw, st, dur, phase }
//        0 .. drop: from the standing hunch down, both hands land first (at 10 f, 3 hh in front of her feet); the feet never leave their
//        rest points in the drop (4-point lock: hands and feet stay on their floor points while planted, the heels come up); rest pose: back
//        arched, hips 2.2 hh high, head centre 1.4, hair on the floor. Then `steps` crawl steps of `step` f (diagonal pairs; the body goes
//        0.8 hh per step), then (from lungeAt, default right after the crawl; Infinity = never) the lunge: 12 f, a leap, hands 1.6 hh
//        forward, hair streams back. She travels INSIDE the pose (the origin stays): 0.3 (drop) + 0.8 x steps + 1.6 hh; the head ends ~5.6 hh
//        in front of the origin, so leave that room in frame.
//        Face: st.face "grind" during the drop, "grunt" after (override: { ...s.st, face }). Views: profile and 3/4 (|yaw| 35 .. 145).
//        Down, the trunk runs on 3 points (hips 2.2, mid-back 2.45, shoulders 1.7; hull 0.62 -> 0.50, round rump), the belt sits 35 % in from
//        the hips with its tails straight down, the hem hangs 0.5-1.1 below the hip line (lag 4 f), the thighs go 50 deg forward-down (knee 0.9
//        high, toes on the floor), the elbows are out (hands[S].splay), the head is lifted 25 deg with the face 3/4 to camera, her hair lies
//        over 60 % of the back and pools up to 1.2 wide on the floor. s.st carries hang / pool / hem for PS.draw. o.look 0 = no head turn,
//        o.heel (deg, 52), o.pitch (98). Staging: light her at most 60 f in this pose.
//   PS.skinWipe(her, girl, t, at, o) -> svg    shot 3 (72 f): the girl's skin slides down over the demon's face. Two registered figures (both
//        head centres on one point), one clip edge. girl = ANY stock person (preset("girl-loops") drops in); at = the GIRL's at ({ x, y, k, yaw }).
//        0-10 f the hood sits over the crown; 10-46 the edge runs from +0.5 to -0.6 of the head centre (brows 18, eyes 24: amber shows in the
//        eye holes 4 f, then the painted irises set in 3 f; nose 32; mouth 40; the grin closes 40-46, teeth last); 46-52 tuck under the chin;
//        52-58 blink; 52-72 her left hand flattens a 0.3 fold at the cheek. Her two green hands ride the edge beside the cheeks, forearms
//        rising from below (HER arms, logged as demon.L / .R; the girl's own arms hang at her sides and are cut out of the girl layer).
//        Made for a head close-up (k >= 600): wider, her arms come out of the girl's shoulders bare and green.
//        Edge = 3 waves, amplitude 0.03, cream rim 0.05 #f4ead8, shadow line 0.03 #355a3d.
//        o = { pose (the girl's pose; default her stock rest), drawGirl: (person, pose, at) => svg (default drawLayered), f (frame override),
//              hands: "green" (default) | "none" (no hands; the girl's arms hang), back: colour behind the demon head inside the hood (default hair) }.
//        PS.wipeKeys(f) -> { e (edge, hh above the head centre), holes 0..1, grin 0..1, blink 0..1, fold 0..1, hood 0..1 } for a custom staging.
//   PS.slideOff(her, crone, t, at, o) -> svg   shot 28 from the sword's landing + 4 f (t 0 = wipe start): 0-14 f the edge runs head to floor
//        (as wide as the garment at that height + 0.1 per side, 3 waves of 0.03, cream rim 0.05, shadow line 0.03), the demon ABOVE it rising
//        +0.6 hh out of her hunch over f 4-14 (`grind`), the skin below it sagging from f 4 (shoulders drop 0.3, sleeves hang straight down);
//        it settles as the pile f 14-20 (skinCloth "pile", sliding to 1.5 hh behind her); the brush drops f 12-22 beside the pile with one
//        bounce of 0.3. After f 14 she straightens on and looks down at the pile. t < 0 = the crone whole. crone = ANY stock person; at = the
//        crone's at; her arms stay inside the skin until f 9.
//        o = { pose (crone pose), drawSkin (as drawGirl), f, face ("grind"), pileDx (hh, default -1.5 x facing), girl: stock person for the lining face,
//              brush: (b) => svg (the shot draws the prop: b = { x, y px of its grip point, rot deg, k, f }, e.g. PP.brush({ x: b.x, y: b.y,
//              k: b.k / 23, rot: b.rot })), brushDx (hh from her origin, default pileDx - 1.1 x facing), shade: colour of the shadow line }.
//        Returns the svg; PS.last is the demon's, plus PS.last.brush (null before f 12).
//   PS.skinHold(herAt, { side -1, off 0.9, gripH 5.6 }) -> { at, gripH, flop }   shots 1-2: where the held skin hangs (0.9 hh to screen-left of
//        her centre line, hold points 5.6 high, so her head and grin are clear of it): skinCloth(girl, "held", t, { ...H, shake }).
//   PS.wipe(topSvg, botSvg, edgeY px, [x0, x1] px, k, o) -> svg   the bare clip edge: topSvg above, botSvg below, rim on the edge
//        (o = { ph: wave phase rad, bow: hh the middle hangs, rim: false to hide, yMin, yMax: px limits of the lower figure's window }).
//   PS.smokeBurst(her, pose, t, at, o) -> svg   fx. 0-8 f her silhouette (o.st) breaks along 8 cuts into 9 pieces that sink into 9 FLAT banks
//        (3 layers, the DESIGN greens #3f5f4f back / #5f8a66 mid / #8db07a front pulled 40 % to grey; flat foot on the floor line at.y, top of
//        round billows that travel = it rolls; no outline, no inner mark) + 7 round burst puffs (f 1-12). The cloud is low (1.55 hh at most,
//        falling 30 %), spreads along the floor (3.8 hh wide -> 6.2 by 2 s; leading edge 1.2 hh/s, o.dir 1 = screen right), alpha 0.96 ->
//        0.42 over 1.6 s (o.op scales it), and stays inside o.frame ([1080, 1920]) sideways.
//        With o.to = [x, y] px (the gourd's mouth): the cloud SITS IN FRAME (o.cloud [x, y] px = its floor centre, default its own place
//        pulled inside o.frame; o.cloudK px per hh, default max(at.k, 13 % of the frame width); 4.4 hh wide) and from o.streamAt (s,
//        default 14 f) over o.streamDur (s, default 30 f) it shrinks into the mouth: one rope of round puffs 0.5 -> 0.06 hh wide entering
//        from above, 3 gulps at o.gulps (s after streamAt, default [0.15, 0.5, 0.85]): cloud area 1 -> 2/3 -> 1/3 -> 0, a bulge runs up
//        the stream to each. Nothing is left after streamAt + streamDur. PS.smokeDur(o) -> s; PS.smokeGulps(o) -> the 3 gulp times on the
//        burst clock (jump the gourd there); after a call PS.last.smoke = { mouth, cloud [x, y], area 0..1, su 0..1, gulp 0..1 (peaks at
//        each gulp) }. No limb logs.
//   PS.shadow(her, pose, at, st, { col "#1b1838", op 0.85, hands }) -> svg   her REAL pose as one fill, drawn for paper: side-on the muzzle
//        stands 0.12 forward of the brow line and the open mouth is a real notch (0.22 open, 5 + 4 teeth 0.08 x 0.12 standing in it); crown
//        spikes 0.20-0.30; the 14 strands hang apart in a fan (paper between them from the chest down); the hands are held 0.3 off the thighs
//        with the lobes spread 25 deg (hands: false = the pose's own hands); hunch 0.6. Give it to paperShadow; scale by at.k (1.0 on the
//        door, 1.15 on the screen). Logs limbs (o.silent: true = none).
//   PS.girlShadow(person, pose, at, { col, op, draw, skirt }) -> svg     any stock person as one fill (the girl with her two loops + pin); her
//        skirt is closed to 0.15 above the floor and the feet show at most 0.25 past the hem (skirt: false = the bare outline).
//   PS.faceMix(a, b, u) -> st.face blend;  PS.lag(f, t, yaw, P) -> the move f(t) with st.lag filled;  PS.blinkAt(t)
//   PS.headXY(her, pose, at, st) -> [x, y] px of the head centre (no draw); PS.atForHead(her, pose, at, [cx, cy], st) -> the `at` that puts it there.
// Size (hh): H 7.0 (head centre 6.5, neck 5.8, shoulder 5.5, hip 3.5, knee 1.9); head 1.0 high, 0.70 wide at the cheekbones, chin 0.22; ears 0.16 out;
//   eye 0.19 x 0.085 at +-0.18 (3/4: the far eye keeps 62 % of the near one's width); profile: brow ridge 0.05 and muzzle 0.04 proud, pointed ear
//   0.16; arms 1.5 + 1.4 + hand 0.8 (tips at the knee): upper arm 0.19 -> 0.13, forearm 0.15 -> 0.10, thigh 0.26 -> 0.17, shin 0.18 -> 0.12, palm
//   0.30 wide, lobes 0.09 at the base; hair to 1.9 above the floor (4.6 below the head centre), mass 1.9 wide at hip height, outer strands 8 deg
//   out, torn tips, 4 braids (10-12 chevrons, pitch 0.11, 0.16 wide); shift: wrap V 0.3 below the neck, 0.62 chest / 0.56 belt / 0.95 hem;
//   belt at 3.6; hem 9 torn points between 1.0 and 1.7 (3 dark). Rest (hunch 0.35) she stands ~6.8 high. All fours: 2.5 high, 4.2 long.
//   Phone sizes: face-state shots k >= 470 (head 330 px wide), shots 3 and 5 k >= 890 (620 px); whole figure 700 px = k 100.
// Hands: thumb + 3 pointed lobes, one dark nail-tip each. Feet: 3 blunt lobes, dark tips. No toes, no red anywhere on her.
// Layers far to near: far arm, back hair (+ past 20 deg yaw the locks of the far half of the head), legs + feet, o.under, hem, neck, shift + belt,
//   head (skin, ears, face), cap + crown spikes, front hair (the face is never covered: centre gap 0.5), near arm, o.over. Back views: the hair
//   covers head and back. Limbs: one shade band on the rear 35 %, one light on elbow / knee / 4 knuckles; no stripes, no joint dots.
// Logs: arms, hands, legs, feet through folkFigure (stock limb code), one head (logHead, 0.70 wide) per draw. Deterministic: hashes only.
// Gates (proof/creature-board.mjs, --every 0.1): clean except speed pops at the DESIGN timings (drop 18 f, lunge 12 f, wipe at k 890), ARM_RATIO
//   in skinWipe (upper arms foreshortened toward the camera, declared `fore`), KNEE_BACK / FOOT_OFF / FOOT_UP (2 samples in a crawl step) on all
//   fours (level trunk: the checks' "forward" points at the floor; the hands carry her), FACE_CROSS where an arm is hidden inside the skin.
//   After the design fix (11 Dec): limbgate 6 untriaged (8 before), armcheck 8 (9), legcheck 8 (10), headcheck 9 (10).
import { folkFigure, tubeOutline } from "./folklimbs.mjs";
import { logHead } from "./limbs.mjs";
import { _internal, drawStock } from "./folklore/stock/stock.mjs";
import WOMAN from "./folklore/stock/woman.mjs";
import { actor } from "./folklore/stock/actions.mjs";
import { drawLayered } from "./folklore/stock/layers.mjs";
import { skinCloth } from "./folklore/stock/skin.mjs";
import { torso } from "./kit/skeleton.mjs";
import { INK, n, D2R, clamp, lerp, lerp2, mix, uid, pathD, smoothD, shape, poly, line, ellipse, tubeShade, inkW, lineW, P2, sgn, headFrame, headLocal,
  toScreen, bodyFrame } from "./folklore/stock/draw.mjs";

export const PROP = { H: 7.0, head: 6.5, neck: 5.8, shoulder: 5.5, hip: 3.5, knee: 1.9, ankle: 0.26, sw: 0.48, hw: 0.30, ua: 1.5, fa: 1.4, hand: 0.8,
  foot: 1.0, armW: 0.17, legW: 0.22, neckW: 0.15, hunch: 0 };
export const COL = { skin: "#4f7f52", skinS: "#355a3d", light: "#8db07a", ridge: "#24402e", iris: "#e0a63a", irisS: "#b97f24", pupil: "#1e1a22", lid: "#1e1a22",
  teeth: "#efe6d0", inside: "#1c0f1c", hair: "#15111c", hairS: "#0d0a12", sheen: "#3d3560", chev: "#4a3a78", shift: "#5d6f6c", shiftS: "#3f4d4b",
  rope: "#c9a24a", ropeS: "#96772f", nail: "#1e1a22", rim: "#f4ead8", rimS: "#d9cbb2", smoke1: "#5f8a66", smoke2: "#3f5f4f", smoke3: "#8db07a" };
export const IDENTITY = { owner: "demon", head: "oval", hair: "bun", face: "mark", garment: "blouse", palette: "teal" };   // stock slot names only so stock code never chokes; she draws herself
const DEF = { ...WOMAN, prop: PROP };
const HEAD = { w: 0.70, chin: 1.10, jaw: 0.30 };
const EX = 0.18, EY = -0.055, EW = 0.19, EH = 0.085, MY = 0.27, REST_HUNCH = 0.35;
const F30 = 1 / 30, n4 = (v) => Math.round(v * 10000) / 10000;
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const hash = (i, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7 + 17.3) * 43758.5453; return v - Math.floor(v); };
const clone = (o) => JSON.parse(JSON.stringify(o));
const LOGS = ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__HEADLOG", "__FOOTLOG", "__CONTACTLOG"];
const quiet = (fn) => { const sv = LOGS.map((g) => { const v = globalThis[g]; if (v !== undefined) globalThis[g] = null; return v; }); try { return fn(); } finally { LOGS.forEach((g, i) => { if (sv[i] !== undefined) globalThis[g] = sv[i]; }); } };
export let last = null;

export function demon(o = {}) {
  const owner = o.owner ?? IDENTITY.owner;
  return { kind: "woman", owner, def: DEF, id: { ...IDENTITY, owner }, colours: { ...COL, ...(o.colours ?? {}) }, fig: folkFigure({ owner, prop: { ...PROP } }) };
}

// ---------------------------------------------------------------- face states
const FACE = {
  calm: { w: 0.30, open: 0, corner: 0.012, teeth: 0, tips: 1, band: 0, brow: 0, lid: 0, nostril: 0.03, jawF: 0, drop: 0, low: 0 },
  grin: { w: 0.44, open: 0.16, corner: 0.06, teeth: 1, tips: 0, band: 0, brow: 3, lid: 0.5, nostril: 0.032, jawF: 0, drop: 0.05, low: 0 },
  grind: { w: 0.40, open: 0.09, corner: 0.0, teeth: 1, tips: 0, band: 1, brow: 10, lid: 0.3, nostril: 0.036, jawF: 0, drop: 0, low: 0.1 },
  grunt: { w: 0.34, open: 0.22, corner: -0.015, teeth: 1, tips: 0, band: 0.15, brow: 6, lid: 0.2, nostril: 0.045, jawF: 0.04, drop: 0.1, low: 0 },
};
export const faceMix = (a, b, u) => ({ [a]: 1 - clamp(u), [b]: (a === b ? 1 : 0) + clamp(u) });
function faceState(st, pose) {
  const f = st.face ?? "calm", w = typeof f === "string" ? { [FACE[f] ? f : "calm"]: 1 } : f, out = {};
  let sum = 0; for (const key of Object.keys(FACE)) sum += w[key] ?? 0;
  for (const p of Object.keys(FACE.calm)) { out[p] = 0; for (const key of Object.keys(FACE)) out[p] += ((w[key] ?? 0) / (sum || 1)) * FACE[key][p]; }
  const wOf = (key) => (w[key] ?? 0) / (sum || 1), fr = st.t != null ? st.t / F30 : null;
  out.slide = fr == null ? 0 : 0.025 * wOf("grind") * Math.sin((2 * Math.PI * fr) / 5);
  const ph = fr == null ? 0 : ((fr % 10) + 10) % 10; out.jerk = fr == null ? 0 : 6 * wOf("grunt") * (ph < 3 ? ph / 3 : 1 - (ph - 3) / 7);
  out.blink = clamp(st.blink ?? pose.blink ?? 0); out.look = st.look ?? 0;
  return out;
}
// the head contour's half width at local y (headLocal's formulas), for the profile's face edge
function edgeX(F, y) {
  if (y < 0) { const sn = clamp(-y / (1.05 * F.ry)); return F.rx * Math.sqrt(1 - sn * sn); }
  const u = clamp(y / (F.chin * F.ry)), e = Math.max(0.45, 1 - (F.jaw - 0.45) * 3);
  return F.rx * Math.pow(Math.sqrt(1 - u * u), e) * (1 - 0.18 * u * u) + 0.19 * F.as * F.rx * u * u;
}
// face x (hh from the face centre line, + = her left = screen right at yaw 0) -> head-local x
function faceMap(F) {
  const f = F.f;
  if (Math.abs(F.yaw) <= 60) {
    const g = F.yaw * 0.62 * D2R, Rr = 0.37, ph = (x) => Math.asin(clamp(x / Rr, -0.985, 0.985));
    return { prof: false, X: (x) => Rr * Math.sin(ph(x) + g), W: (x) => clamp(Math.cos(ph(x) + g) / Math.cos(ph(x)), 0.3, 1), vis: () => true };
  }
  return { prof: true, X: (x, y = 0) => { const t = -x * f; return f * (edgeX(F, y) - 0.015 - 0.62 * t - 0.9 * t * Math.abs(t)); }, W: () => 0.8, vis: (x) => x * f < 0.06 };
}

// the hair-free window of the head (local x): front +-0.25 (centre gap 0.5), the face half in profile
function faceWindow(F) {
  if (F.back) return null;
  const a = lerp(-0.31, -0.22, F.as), b = lerp(0.31, 0.7, F.as);
  return F.f > 0 ? [a, b] : [-b, -a];
}

// ---------------------------------------------------------------- hair: 7 strands + 2 braids per side, 5 back shapes, 8 wisps, hung along gravity
// The mass is a bell round the head (local hh, y down from the head centre): half width RW(y) = 0.36 at the temples, 0.54 on the shoulders, then
// 8 deg out (0.82 at hip height + half a strand = a mass 1.9 wide in the front view); 0.6 as deep as wide and 0.12 behind her.
const RW = (y) => (y < 0 ? lerp(0.2, 0.36, clamp((y + 0.4) / 0.4)) : y < 0.6 ? lerp(0.36, 0.41, y / 0.6) : y < 1 ? lerp(0.41, 0.54, (y - 0.6) / 0.4) : 0.54 + 0.14 * (y - 1));
const TIPL = 0.25;   // every lock end tapers to 0 over 0.25 hh, in 2-3 jags (never round)
const STRANDS = [];
for (const sd of [-1, 1]) for (let i = 0; i < 7; i++) STRANDS.push({ phi: sd * (58 + i * 14), len: 3.3 + 1.3 * hash(i, sd + 2), w: 0.22 + 0.08 * hash(i, sd + 5), top: -0.4 + 0.04 * hash(i, sd + 7), rad: i === 2 || i === 3 ? 1 : 0.84 + 0.16 * hash(i, sd + 9), ph: 6.28 * hash(i, sd + 11), id: i + (sd > 0 ? 7 : 0) });
for (let j = 0; j < 5; j++) STRANDS.push({ phi: 180 + (j - 2) * 14, len: 3.9 + 0.7 * hash(j, 31), w: 0.4, top: -0.36, rad: 1, ph: 6.28 * hash(j, 33), id: 14 + j, backShape: true });
for (let j = 0; j < 8; j++) { const sd = j % 2 ? 1 : -1; STRANDS.push({ phi: sd * (84 + 9 * j), len: 1.6 + 2.2 * hash(j, 61), w: 0.05, top: -0.3, rad: 1.12 + 0.3 * hash(j, 62), ph: 6.28 * hash(j, 63), id: 19 + j, fly: true }); }
// the 4 braids (the only chevrons): 0.16 wide, 10-12 stacked chevrons at pitch 0.11; the inner pair hangs between trunk and arm, the outer pair on the mass
for (const sd of [-1, 1]) for (let j = 0; j < 2; j++) STRANDS.push({ phi: sd * (j ? 78 : 30), len: j ? 3.5 : 3.1, w: 0.16, top: -0.34, rad: j ? 1.02 : 0.9, ph: 6.28 * hash(j, sd + 71), id: 27 + j + (sd > 0 ? 2 : 0), braid: true, out: j ? 0.19 : 0, chevN: 10 + ((j + (sd > 0 ? 1 : 0)) % 3) });
function ribbon(axis, widths) {
  const L = [], Rr = [];
  for (let i = 0; i < axis.length; i++) {
    const a = axis[Math.max(0, i - 1)], b = axis[Math.min(axis.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1, nx = -dy / m, ny = dx / m, w = widths[i] / 2;
    L.push([axis[i][0] + nx * w, axis[i][1] + ny * w]); Rr.push([axis[i][0] - nx * w, axis[i][1] - ny * w]);
  }
  return L.concat(Rr.reverse());
}
// a lock's outline: smooth sides, then the end torn into 2-3 pointed jags over `tip` px
function lockD(axis, widths, tip, id) {
  const N = axis.length, rb = ribbon(axis, widths), L = rb.slice(0, N), Rr = rb.slice(N), E = axis[N - 1], A = axis[N - 2], tx = E[0] - A[0], ty = E[1] - A[1], m = Math.hypot(tx, ty) || 1, t = [tx / m, ty / m], q = [-t[1], t[0]], hw = widths[N - 1] / 2;
  const jag = (id % 2 ? [[0.62, 0.6], [0.3, 0.14], [-0.02, 1], [-0.36, 0.2], [-0.66, 0.7]] : [[0.42, 1], [-0.08, 0.2], [-0.56, 0.62]]).map(([u, v]) => [E[0] + q[0] * u * hw + t[0] * v * tip, E[1] + q[1] * u * hw + t[1] * v * tip]);
  return smoothD(L, false, 0.25) + jag.map((p) => ` L${n(p[0])},${n(p[1])}`).join("") + smoothD(Rr, false, 0.25).replace(/^M/, " L") + " Z";
}
function strandList(F, st, floorY, win) {
  const k = F.k, lag = st.lag ?? [0, 0], sw = st.t != null ? st.t * 2.1 : st.sway ?? 0, back = [], front = [], cY = Math.cos(F.yaw * D2R), sY = F.s, thin = st.sil ? 0.62 : 1, pool = st.pool ?? 0;
  for (const sp of STRANDS) {
    const A = (F.yaw + sp.phi) * D2R, cA = Math.cos(A), lat = (cY * Math.sin(sp.phi * D2R) + sY * Math.cos(sp.phi * D2R) * 0.6) * sp.rad, N = 10, axis = [];
    // item 14: a lock on the far half of the head hangs BEHIND the head past 20 deg yaw (no bar beside the far cheek, none in front of a profile)
    const far = !F.back && F.as > 0.34 && Math.sin(sp.phi * D2R) * sY > 0.2, isBack = cA < -0.25 || far, body = sp.len - (sp.fly ? 0 : TIPL);
    // a shadow side-on (item 9): the 14 strands hang apart in a fan behind her, 2 deg apart, each 0.55 of its slot wide: paper shows between
    // them (gaps 0.05+ from the chest down); no back shapes, no braids
    const fan = st.sil && F.as > 0.5;
    if (fan && (sp.backShape || sp.braid)) continue;
    if (fan && !sp.fly) {
      const slot = sp.id < 7 ? 6 - sp.id : sp.id, a0 = (2 + 2 * slot) * D2R, len = sp.len - TIPL - 0.5 * hash(sp.id, 91), wd = [];
      for (let j = 0; j <= N; j++) { const v = j / N, y = -0.3 + (len + 0.3) * v, r = y + 0.5, x = -F.f * (0.06 + Math.tan(a0) * r) + lag[0] * v * v + 0.04 * Math.sin(sw + sp.ph) * v * v; let px = F.x + x * k, py = F.y + (y + lag[1] * v * v) * k;
        if (py > floorY - 0.04 * k) { px -= F.f * (py - floorY + 0.04 * k) * 0.85; py = floorY - 0.04 * k; }
        axis.push([px, py]); wd.push(clamp(0.55 * Math.tan(2 * D2R) * r, 0.035, 0.15) * k * (j === 0 ? 0.6 : 1)); }
      back.push({ axis, widths: wd, z: -1, id: sp.id, d: lockD(axis, wd, TIPL * k, sp.id) }); continue;
    }
    let hold = null;
    for (let j = 0; j <= N; j++) {
      const v = Math.pow(j / N, 1.6), y0 = sp.top + (body - sp.top) * v;   // sampled finer round the head
      let x = lat * RW(y0) - sY * 0.12 * clamp(y0 / 1.5) + lag[0] * v * v + 0.06 * Math.sin(sw + sp.ph) * v * v + 0.035 * Math.sin(v * 7 + sp.ph) * clamp(v * 3) * (sp.braid ? 0.3 : 1), y = y0 + lag[1] * v * v;
      if (st.sil && !sp.fly && y0 > 1) x += sgn(lat || 1) * 0.05 * (y0 - 1) * (sp.id % 3);   // shadow: fanned a little wider so every strand shows
      // the face stays free: at head level a near strand never enters the face window, and below it it hangs from where it left the window
      if (win && !isBack && sp.fly && y > -0.36 && y < 0.62 && x > win[0] - 0.05 && x < win[1] + 0.05) { axis.length = 0; break; }
      if (win && !isBack && !sp.fly) {
        if (y > -0.36 && y < 0.62) { const h = sp.w * 0.42 + (sp.out ?? 0), lo = win[0] - h, hi = win[1] + h; if (x > lo && x < hi) { const to = (x - lo < hi - x && lo > -0.6) || hi > 0.6 ? lo : hi; x = lerp(x, to, ease(clamp((y + 0.45) / 0.3))); hold = x; } }   // it comes out from under the cap in a curve
        else if (hold != null) x = hold > 0 ? Math.max(x, hold) : Math.min(x, hold);
      }
      let px = F.x + x * k, py = F.y + y * k;
      if (py > floorY - 0.04 * k) { const ex = py - (floorY - 0.04 * k), run = pool ? Math.min(ex * 0.85, (0.35 + 0.85 * hash(sp.id, 6)) * pool * k) : ex * 0.85; py = floorY - (0.04 + 0.03 * hash(sp.id, 3)) * k; px += (pool ? sgn(hash(sp.id, 4) - 0.5) : Math.abs(lag[0]) > 0.05 ? sgn(lag[0]) : sgn(lat || hash(sp.id, 4) - 0.5)) * run; }
      axis.push([px, py]);
    }
    if (axis.length < N + 1) continue;
    const w = sp.w * k * (sp.fly || sp.braid ? 1 : thin), it = { axis, widths: axis.map((_, j) => { const u = j / N; return w * (u < 0.2 ? lerp(0.4, 1, u / 0.2) : lerp(1, sp.braid ? 0.85 : 0.7, ((u - 0.2) / 0.8) ** 2)); }), braid: sp.braid, chevN: sp.chevN, z: far ? -1 : cA, id: sp.id, fly: sp.fly };
    it.d = sp.fly ? smoothD(ribbon(axis, axis.map((_, j) => w * (j === 0 ? 0.5 : j === N ? 0.03 : 1 - 0.75 * (j / N) ** 2))), true, 0.25) : lockD(axis, it.widths, TIPL * k, sp.id);
    (isBack ? back : front).push(it);
  }
  back.sort((a, b) => a.z - b.z); front.sort((a, b) => a.z - b.z);
  return { back, front };
}
const hairInk = (k) => Math.max(1.2, 0.02 * k);
const strandInk = (list, k) => list.map((it) => `<path d="${it.d}" fill="none" stroke="${INK}" stroke-width="${n(2 * hairInk(k))}" stroke-linejoin="${it.fly ? "round" : "miter"}" stroke-miterlimit="3"/>`).join("");
function strandFill(list, k, c) {
  let s = "";
  for (const it of list) {
    s += `<path d="${it.d}" fill="${it.id % 3 === 1 && !it.braid ? c.hairS : c.hair}"/>`;
    if (k < 45) continue;
    const ax = it.axis, cum = [0]; for (let i = 1; i < ax.length; i++) cum.push(cum[i - 1] + Math.hypot(ax[i][0] - ax[i - 1][0], ax[i][1] - ax[i - 1][1]));
    const atS = (sx) => { let i = 0; while (i < ax.length - 2 && cum[i + 1] < sx) i++; const u = clamp((sx - cum[i]) / ((cum[i + 1] - cum[i]) || 1)), tx = ax[i + 1][0] - ax[i][0], ty = ax[i + 1][1] - ax[i][1], m = Math.hypot(tx, ty) || 1; return [lerp2(ax[i], ax[i + 1], u), [tx / m, ty / m]]; };
    const at = (v) => atS(v * cum[cum.length - 1])[0];
    if (it.braid) {   // a braid = chevrons stacked down the lock, pitch 0.11, 0.16 wide
      let d = ""; const hw = 0.058 * k, dn = 0.07 * k, s0 = 1.15 * k;
      for (let i = 0; i < it.chevN; i++) { const sx = s0 + i * 0.11 * k; if (sx > cum[cum.length - 1] - 0.02 * k) break; const [p, u] = atS(sx), q = [-u[1], u[0]];
        d += `M${n(p[0] + q[0] * hw - u[0] * dn)},${n(p[1] + q[1] * hw - u[1] * dn)}L${n(p[0])},${n(p[1])}L${n(p[0] - q[0] * hw - u[0] * dn)},${n(p[1] - q[1] * hw - u[1] * dn)}`; }
      s += `<path d="${d}" fill="none" stroke="${c.chev}" stroke-width="${n(Math.max(1.2, 0.042 * k))}" stroke-linejoin="miter" stroke-linecap="butt"/>`;
    } else if (it.id % 2 === 0 && !it.fly) s += line([at(0.1), at(0.3), at(0.5), at(0.68)], c.sheen, Math.max(0.8, 0.014 * k), { smooth: true });
  }
  return s;
}
// the cap: the skull's hair with 9 crown spikes; win = the face window it leaves free (null: back view, all hair). On a side where the window
// runs past the skull (3/4 far side, profile face side) the cap ends on the brow line: no flap, no step down the cheek (item 14).
function capPts(F, win) {
  const pts = [], N = 36, RX = F.rx * 1.12, RY = 1.05 * F.ry * 1.1, xb = win ? win[1] : 9, xa = win ? win[0] : -9, side = 0.16;
  const sp = Array.from({ length: 9 }, (_, i) => ({ a: Math.PI * (1.14 + 0.72 * (i / 8)), h: (F.spike ?? 1) * (0.12 + 0.08 * hash(i, 21)) }));
  const top = [];
  for (let i = 0; i <= N; i++) { const a = Math.PI + (i / N) * Math.PI; top.push({ a, r: 1 }); }
  sp.forEach((q, i) => top.push({ a: q.a + 0.07 * (hash(i, 23) - 0.5), r: 1 + (q.h * 1.5) / RY }, { a: q.a - 0.1, r: 1 }, { a: q.a + 0.1, r: 1 }));
  top.sort((p, q) => p.a - q.a);
  if (!win) { pts.push([-RX, side]); for (const q of top) pts.push([RX * Math.cos(q.a) * (q.r > 1 ? 1 + (q.r - 1) * 0.9 : 1) - 0.03 * F.s, RY * Math.sin(q.a) * q.r]); pts.push([RX, side], [RX * 0.8, 0.42], [0.3, 0.56], [0, 0.6], [-0.3, 0.56], [-RX * 0.8, 0.42]); return pts; }
  // per side: how far the flap comes down (0.16 = over the temple at the front, the brow line -0.2 once that side is open)
  const open = clamp((F.as - 0.06) / 0.2), yA = F.f < 0 ? lerp(side, -0.2, open) : side, yB = F.f > 0 ? lerp(side, -0.2, open) : side, a = Math.max(xa, -RX), b = Math.min(xb, RX);
  const arc = top.map((q) => [RX * Math.cos(q.a) * (q.r > 1 ? 1 + (q.r - 1) * 0.9 : 1) - 0.03 * F.s, RY * Math.sin(q.a) * q.r]).filter((p) => p[1] <= Math.min(-0.02, p[0] < 0 ? yA : yB)).map((p) => [clamp(p[0], a, b), p[1]]);
  const m = (Math.max(xa, -0.3) + Math.min(xb, 0.3)) / 2, a2 = Math.max(a, arc[0][0]), b2 = Math.min(b, arc[arc.length - 1][0]);
  const hl = [[b2, yB], [b2, Math.min(yB, -0.16)], [b2 - 0.07, -0.3], [lerp(b2, m, 0.55), -0.345], [m, -0.27], [lerp(a2, m, 0.55), -0.345], [a2 + 0.07, -0.3], [a2, Math.min(yA, -0.16)], [a2, yA]];
  return [[a2, yA], ...arc, ...hl];
}

// ---------------------------------------------------------------- limbs, hands (thumb + 3 pointed lobes) and feet (3 blunt lobes)
// A tapered limb (hh): W = [root, at the joint, below the joint, end]. No centre stripe, no joint dot: ONE shade band on the rear 35 % of its
// width (rear = away from where she faces; the underside when it lies level) and one small light on the bony side of the joint.
function limb(a, j, e, W, k, c, rear) {
  const axis = [a, lerp2(a, j, 0.93), lerp2(j, e, 0.1), e], w = W.map((v) => v * k), d = smoothD(tubeOutline(axis, w), true, 0.2), id = uid("lb");
  const band = (p, q, wp, wq) => { let nx = -(q[1] - p[1]), ny = q[0] - p[0]; const m = Math.hypot(nx, ny) || 1; nx /= m; ny /= m; if (nx * rear + ny * 0.35 < 0) { nx = -nx; ny = -ny; }
    const ex = [(q[0] - p[0]) / m * 0.06 * k, (q[1] - p[1]) / m * 0.06 * k];
    return `<path d="${pathD(tubeOutline([[p[0] - ex[0] + nx * 0.5 * wp, p[1] - ex[1] + ny * 0.5 * wp], [q[0] + ex[0] + nx * 0.5 * wq, q[1] + ex[1] + ny * 0.5 * wq]], [0.7 * wp, 0.7 * wq]))}" fill="${c.skinS}"/>`; };
  let fill = `<path d="${d}" fill="${c.skin}"/><clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${band(a, j, w[0], w[1])}${band(j, e, w[2], w[3])}</g>`;
  if (k >= 60) {   // the light: 0.05 long, on the outside of the bend (straight limb: on the lit side)
    const u1 = [j[0] - a[0], j[1] - a[1]], u2 = [e[0] - j[0], e[1] - j[1]], m1 = Math.hypot(u1[0], u1[1]) || 1, m2 = Math.hypot(u2[0], u2[1]) || 1;
    let ox = u1[0] / m1 - u2[0] / m2, oy = u1[1] / m1 - u2[1] / m2; const om = Math.hypot(ox, oy);
    if (om < 0.2) { ox = u1[1] / m1; oy = -u1[0] / m1; if (ox * rear + oy * 0.35 > 0) { ox = -ox; oy = -oy; } } else { ox /= om; oy /= om; }
    const q = [j[0] + ox * 0.2 * w[1], j[1] + oy * 0.2 * w[1]];
    fill += `<ellipse cx="${n(q[0])}" cy="${n(q[1])}" rx="${n(0.025 * k)}" ry="${n(0.016 * k)}" fill="${c.light}" transform="rotate(${n(Math.atan2(-ox, oy) / D2R)} ${n(q[0])} ${n(q[1])})"/>`;
  }
  return { ink: `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${n(2 * inkW(k))}" stroke-linejoin="round"/>`, fill };
}
// the shade on the rear 35 % of a shape's box (hands, feet)
function rearBand(d, pts, shade, rear) {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  const id = uid("rb"), w = (x1 - x0) * 0.35;
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><rect x="${n(rear > 0 ? x1 - w : x0 - 2)}" y="${n(y0 - 2)}" width="${n(w + 2)}" height="${n(y1 - y0 + 4)}" fill="${shade}" clip-path="url(#${id})"/>`;
}
// the hand, 0.8 long: palm 0.30 wide x 0.42, three pointed lobes 0.09 wide at the base (0.40 / 0.46 / 0.41 long, fanned `spread` deg), a thumb
// 0.27, one dark nail-tip each, one light on each of the 4 knuckles. u runs along the hand, v across it (+ = thumb side).
function claw(el, wr, size, hp, ts, k, c, ang = null, lenK = 1, spread = 8, rear = 1) {
  const a = ang ?? Math.atan2(wr[1] - el[1], wr[0] - el[0]), co = Math.cos(a), si = Math.sin(a), grip = hp === "grip" || hp === "hold" || hp === "pinch" || hp === "point";
  const U = size / 0.8, g = (grip ? 0.72 : 1) * lenK, cu = grip ? 0.03 : 0;
  const loc = (u, v) => [wr[0] + (co * (u > 0.1 ? 0.1 + (u - 0.1) * g : u) - si * v * ts) * U, wr[1] + (si * (u > 0.1 ? 0.1 + (u - 0.1) * g : u) + co * v * ts) * U];
  const LB = 0.42, lobes = [[-0.105, 0.40], [0, 0.46], [0.105, 0.41]].map(([v0, L], i) => {
    const th = ((i - 1) * spread + (grip ? 10 : 0)) * D2R, du = Math.cos(th), dv = Math.sin(th), P = (s, h) => loc(LB + du * s * L - dv * h, v0 + cu + dv * s * L + du * h), nl = 1 - 0.1 / L;
    return { pts: [P(0, -0.045), P(0.5, -0.039), P(0.84, -0.024), P(1, 0), P(0.84, 0.024), P(0.5, 0.039), P(0, 0.045)], tip: P(1, 0), nail: [P(1, 0), P(nl, -0.03), P(nl, 0.03)], kn: P(0.04, 0) };
  });
  const td = [Math.cos(40 * D2R), Math.sin(40 * D2R)], tb = [0.2, 0.135], TL = 0.27 * (grip ? 0.85 : 1), T = (s, h) => loc(tb[0] + td[0] * s * TL - td[1] * h, tb[1] + td[1] * s * TL + td[0] * h), th = T(1, 0);
  const pts = [loc(-0.04, -0.055), loc(0.14, -0.125), loc(0.32, -0.15), ...lobes[0].pts, ...lobes[1].pts, ...lobes[2].pts, loc(0.36, 0.15), T(0.1, -0.05), T(0.6, -0.04), T(0.86, -0.022), th, T(0.86, 0.022), T(0.55, 0.045), T(0, 0.06), loc(0.02, 0.085), loc(-0.04, 0.055)];
  const d = smoothD(pts, true, 0.12), hw = Math.max(1.5, 0.02 * k);
  let fill = `<path d="${d}" fill="${c.skin}"/>` + rearBand(d, pts, c.skinS, rear);
  const tri = (q) => `<path d="M${n(q[0][0])},${n(q[0][1])}L${n(q[1][0])},${n(q[1][1])}L${n(q[2][0])},${n(q[2][1])}Z" fill="${c.nail}"/>`;
  for (const l of lobes) fill += tri(l.nail);
  fill += tri([th, T(0.68, -0.034), T(0.68, 0.034)]);
  if (k >= 60) { for (const l of lobes) fill += ellipse(l.kn, 0.025 * k, 0.018 * k, c.light); fill += ellipse(T(0.08, 0), 0.025 * k, 0.018 * k, c.light); }
  return { ink: `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${n(2 * hw)}" stroke-linejoin="round"/>`, fill, tip: lobes[1].tip, grip: loc(0.1 + 0.34 / g, 0), ang: a };
}
function armDraw(ctx, S, o) {
  const { R, k, P, c, pose } = ctx, sh = P2(R.P["shoulder" + S]), el = P2(R.P["elbow" + S]), wr = P2(R.P["wrist" + S]), h = pose.hands?.[S] ?? {};
  const ts = (S === "L" ? 1 : -1) * (Math.cos(R.Y * D2R) >= 0 ? 1 : -1), sY = Math.sin(R.Y * D2R);
  // a hand flat on the floor lies along the floor toward where she faces (h.flat), foreshortened front-on, its lobes spread 20 deg; never
  // bent more than 72 deg at the wrist
  const flat = h.flat ? clamp(h.flat === true ? 1 : h.flat) : 0, fa0 = Math.atan2(wr[1] - el[1], wr[0] - el[0]);
  let ang = null, lenK = 1;
  if (flat) { const ta = Math.atan2(0.1 + 0.5 * (1 - Math.abs(sY)), sY || 0.001), d = clamp(Math.atan2(Math.sin(ta - fa0), Math.cos(ta - fa0)), -72 * D2R, 72 * D2R); ang = fa0 + d * flat; lenK = lerp(1, lerp(0.62, 1, Math.abs(sY)), flat); }
  const cl = claw(el, wr, P.hand * k, h.pose ?? "open", ts, k, c, ang, lenK, h.spread ?? lerp(ctx.sil ? 25 : 8, 20, flat), ctx.rear);
  const tb = limb(sh, el, wr, [0.19, 0.13, 0.15, 0.10], k, c, ctx.rear);   // upper arm 0.19 -> 0.13 at the elbow, forearm 0.15 -> 0.10 at the wrist
  const s = cl.ink + tb.ink + cl.fill + tb.fill;
  ctx.hands[S] = { wrist: wr, ang: cl.ang, k, grip: cl.grip, tip: cl.tip };
  if (h.lay2d || flat) { const HL = globalThis.__HANDLOG, own = `${ctx.owner}.${S}`; if (Array.isArray(HL)) for (let i = HL.length - 1; i >= 0; i--) if (HL[i].owner === own) { Object.assign(HL[i], { tip: cl.tip, grip: cl.grip }); break; } }
  return s + (o.held?.[S] ? o.held[S](ctx.hands[S]) : "");
}
// thigh 0.26 -> 0.17 at the knee, shin 0.18 -> 0.12 at the ankle
function legDraw(ctx, S) {
  const { R, k, c } = ctx, t = limb(P2(R.P["hip" + S]), P2(R.P["knee" + S]), P2(R.P["ankle" + S]), [0.26, 0.17, 0.18, 0.12], k, c, ctx.rear);
  return t.ink + t.fill;
}
function footDraw(ctx, S) {
  const { R, k, P, c } = ctx, J = R.J, Y = R.Y * D2R, he = P2(R.P["heel" + S]), ba = P2(R.P["ball" + S]), to = P2(R.P["toe" + S]), an = P2(R.P["ankle" + S]);
  const d3 = [J["toe" + S][0] - J["ball" + S][0], J["toe" + S][2] - J["ball" + S][2]], m = Math.hypot(d3[0], d3[1]) || 1, lat3 = [d3[1] / m, -d3[0] / m];
  const lat = [(lat3[0] * Math.cos(Y) + lat3[1] * Math.sin(Y)) * k, 0], fw = [to[0] - ba[0], to[1] - ba[1]], fl = Math.hypot(fw[0], fw[1]) || 1, fu = [fw[0] / fl, fw[1] / fl];
  const fs = Math.abs(lat[0]) / k, r = 0.085 * k, lobes = [];   // fs 1 = the foot points at the camera (3 lobes side by side), 0 = side-on (staggered)
  for (const i of [-1, 0, 1]) lobes.push([to[0] + lat[0] * 0.115 * i + fu[0] * (i === 0 ? 0.05 : -0.02 + 0.075 * i * (1 - fs)) * k, to[1] + (fs > 0.5 ? 0.02 * k * (i === 0 ? 1 : 0) : -0.012 * k * i) - 0.02 * k]);
  const hw = 0.5 * 0.2 * k * lerp(0.55, 1, fs), body = [[an[0] - 0.07 * k, an[1] - 0.08 * k], [an[0] + 0.07 * k, an[1] - 0.08 * k], [ba[0] + lat[0] * 0.16 + fu[0] * 0.02 * k, ba[1] - 0.09 * k], [to[0] + lat[0] * 0.15, to[1] - 0.07 * k], [to[0] + lat[0] * 0.14, to[1] + 0.005 * k],
    [ba[0], ba[1] + 0.012 * k], [he[0], he[1] + 0.012 * k], [he[0] - fu[0] * 0.03 * k - lat[0] * 0.08, he[1] - 0.1 * k], [to[0] - lat[0] * 0.14, to[1] + 0.005 * k].slice(0, 0)].filter((p) => p.length);
  const bl = [[an[0] - hw, an[1] - 0.06 * k], [an[0] + hw, an[1] - 0.06 * k], ...(fs > 0.5 ? [[to[0] + lat[0] * 0.17, to[1] - 0.05 * k], [to[0] + lat[0] * 0.17, to[1] + 0.01 * k], [to[0] - lat[0] * 0.17, to[1] + 0.01 * k], [to[0] - lat[0] * 0.17, to[1] - 0.05 * k]]
    : fu[0] >= 0 ? [[to[0], to[1] - 0.1 * k], [to[0] + 0.02 * k, to[1] + 0.01 * k], [he[0], he[1] + 0.012 * k], [he[0] - 0.04 * k, he[1] - 0.1 * k]] : [[he[0] + 0.04 * k, he[1] - 0.1 * k], [he[0], he[1] + 0.012 * k], [to[0] - 0.02 * k, to[1] + 0.01 * k], [to[0], to[1] - 0.1 * k]])];
  void body;
  const d = smoothD(bl, true, 0.3), iw = n(2 * Math.max(1.5, 0.025 * k));
  let s = "";
  for (const q of lobes) s += `<ellipse cx="${n(q[0])}" cy="${n(q[1])}" rx="${n(r)}" ry="${n(r * 0.8)}" fill="none" stroke="${INK}" stroke-width="${iw}"/>`;
  s += `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${iw}" stroke-linejoin="round"/>`;
  for (const q of lobes) { s += ellipse(q, r, r * 0.8, c.skin);
    const tx = fs > 0.5 ? 0 : fu[0], ty = fs > 0.5 ? 1 : fu[1], t0 = [q[0] + tx * r * 1.02, q[1] + ty * r * 0.82], w = 0.03 * k, b0 = [q[0] + tx * (r - 0.06 * k), q[1] + ty * (r * 0.8 - 0.06 * k)];
    s += `<path d="M${n(t0[0])},${n(t0[1])}L${n(b0[0] - ty * w)},${n(b0[1] + tx * w)}L${n(b0[0] + ty * w)},${n(b0[1] - tx * w)}Z" fill="${c.nail}"/>`; }
  return s + shape(d, bl, c.skin, c.skinS, k, { ink: false, band: 0.35 });
}

// ---------------------------------------------------------------- the shift: sleeveless wrap (left over right), rope belt + 2 tails, 9 torn hem points
// Widths (hh): 0.62 at the chest, 0.56 at the belt (3.6), 0.95 at the hem. The V sits 0.3 below the neck; the top panel's edge runs on from it
// down to the belt on her right. 4 fold lines; 3 of the 9 hem points are the dark tone. st.hang 0..1 (all fours): the cloth leaves the legs and
// hangs straight down from the hip line, the points 0.5-1.1 below it.
function shiftSvg(ctx, st) {
  const { R, k, P, B: B0, c, F } = ctx, fw = B0.fw, back = F.back, as = Math.abs(Math.sin(R.Y * D2R)), cs = 1 - as, hang = clamp(st.hang ?? 0);
  // all fours (hang): the trunk is no box. It runs on 3 points (shoulders, mid-back 0.5 hh above the chord, hips) and its side-on hull goes
  // from 0.62 at the chest to 0.50 at the hips, with a round rump.
  const arch = 0.5 * hang * k, L = B0.L, pv0 = B0.at(L), nk0 = B0.at(0), cx = (pv0[0] - nk0[0]) / L, cy = (pv0[1] - nk0[1]) / L;
  const at = (d, off = 0) => { if (!hang) return B0.at(d, off); const u = d / L, p = B0.at(d, 0), tx = cx, ty = cy - (arch * 4 * (1 - 2 * u)) / L, m = Math.hypot(tx, ty) || 1; let nx = -ty / m, ny = tx / m; if (nx * B0.nrm[0] + ny * B0.nrm[1] < 0) { nx = -nx; ny = -ny; }
    return [p[0] + nx * off * k, p[1] - arch * 4 * u * (1 - u) + ny * off * k]; };
  const B = { ...B0, at }, dh = (d, D) => lerp(D, lerp(0.31, 0.25, clamp((d - 0.6) / 1.6)) * (d < 0.4 ? 0.6 + d : 1), hang), bp = (d, W, D, sg, sh = 0) => at(d, sh * fw + sg * B.wid(W, dh(d, D)));
  const rows = (list) => { const Lp = [], Rp = []; for (const [d, W, D, sh = 0] of list) { Lp.push(bp(d, W, D, -1, sh)); Rp.push(bp(d, W, D, 1, sh)); } return Rp.concat(Lp.reverse()); };
  // bare round shoulders, then the shift over them
  let top = poly(rows([[0.02, 0.1, 0.1], [0.12, 0.24, 0.12], [0.24, 0.45, 0.15], [0.36, 0.55, 0.17], [0.52, 0.5, 0.19, 0.03], [0.75, 0.4, 0.2, 0.03], [1.0, 0.34, 0.2]]), c.skin, c.skinS, k);
  const SIDE = [[0.14, 0.26, 0.13, 0], [0.3, 0.355, 0.16, 0], [0.52, 0.32, 0.18, 0.03], [0.75, 0.31, 0.19, 0.03], [1.5, 0.27, 0.17, 0], [2.2, 0.28, 0.17, 0], [2.45, 0.31, 0.19, 0]];
  if (hang > 0.5) SIDE.push([2.62, 0.26, 0.17, 0], [2.74, 0.14, 0.09, 0]);   // the round rump (radius 0.25)
  const body = [...SIDE.map(([d, W, D, sh]) => bp(d, W, D, 1, sh)), ...SIDE.slice().reverse().map(([d, W, D, sh]) => bp(d, W, D, -1, sh))], vee = !back && as < 0.8;
  const nL = B.at(0.07, -0.13 * cs + fw * 0.08), nR = B.at(0.07, 0.13 * cs + fw * 0.08), X = B.at(0.44, 0.03 * cs + fw * 0.14), W2 = B.at(2.12, -0.2 * cs + fw * 0.2);
  if (vee) body.push(nL, X, nR);
  top += poly(body, c.shift, c.shiftS, k, { tension: 0.2 });
  if (vee) {   // left over right: her left panel lies on top, its edge runs from her left neck side through the V down to the belt
    const sd = [X, W2, [W2[0] - 0.07 * k, W2[1]], [X[0] - 0.012 * k, X[1] + 0.06 * k]];
    top += `<path d="${pathD(sd)}" fill="${c.shiftS}"/>` + line([nR, X, W2], INK, lineW(k) * 1.3) + line([nL, X], INK, lineW(k) * 1.3);
    if (k >= 50) top += line([B.at(0.12, -0.2 + fw * 0.05), B.at(0.17, -0.09 + fw * 0.08)], c.skinS, lineW(k)) + line([B.at(0.12, 0.2 + fw * 0.05), B.at(0.17, 0.09 + fw * 0.08)], c.skinS, lineW(k));
  }
  // the hem follows the legs: 9 torn points 1.8 .. 2.5 hh below the hips (1.7 .. 1.0 above the floor standing), 0.95 wide
  const leg = (S) => { const a = P2(R.P["hip" + S]), b = P2(R.P["knee" + S]), e = P2(R.P["ankle" + S]), l1 = P.thigh * k; return (d) => (d * k <= l1 ? lerp2(a, b, (d * k) / l1) : lerp2(b, e, clamp((d * k - l1) / (P.shin * k)))); };
  const [lo, hi] = R.P.kneeL[0] + R.P.ankleL[0] <= R.P.kneeR[0] + R.P.ankleR[0] ? [leg("L"), leg("R")] : [leg("R"), leg("L")];
  const m = (0.3 + 0.02 * as) * k, sw = (st.hem ?? 0) * k, hem = [], TIP = [2.42, 1.95, 2.3, 1.82, 2.5, 1.9, 2.36, 1.84, 2.45];
  // hanging (all fours): from the belt line along the trunk to the rump, straight down from the hip line
  const hipM = lerp2(P2(R.P.hipL), P2(R.P.hipR), 0.5), bl = at(2.12 - 0.55, 0), rump = at(2.6, 0), hx0 = Math.min(bl[0], rump[0]) - 0.1 * k, hx1 = Math.max(bl[0], rump[0]) + 0.1 * k;
  const hp = (u, d) => { const a = lo(d), b = hi(d), q = lerp2(a, b, u), f = clamp(d / 2.5), leg2 = [q[0] + (u - 0.5) * 2 * m * (0.5 + 0.5 * f) + sw * f * f, q[1]];
    if (!hang) return leg2; const hd = lerp(0.05, 0.5 + 0.6 * ((d - 1.5) / 1.0), clamp(d / 1.6)); return lerp2(leg2, [lerp(hx0, hx1, u) + sw * f * f, hipM[1] + hd * k], hang); };
  for (let i = 0; i < 9; i++) { hem.push(hp(i / 8, TIP[i])); if (i < 8) hem.push(hp((i + 0.5) / 8, Math.min(TIP[i], TIP[i + 1]) - 0.3 - 0.16 * hash(i, 41))); }
  const sk = hang > 0.5 ? [at(2.12 - 0.55, 0), ...(bl[0] <= rump[0] ? hem : hem.slice().reverse()), at(2.6, 0)] : [bp(2.1, 0.28, 0.17, -1), bp(2.45, 0.31, 0.19, -1), hp(0, 1.0), ...hem, hp(1, 1.0), bp(2.45, 0.31, 0.19, 1), bp(2.1, 0.28, 0.17, 1)];
  let skirt = poly(sk, c.shift, c.shiftS, k, { smooth: false, band: 0.3 });
  for (const i of [1, 3, 5]) skirt += `<path d="${pathD([hem[2 * i - 1], hem[2 * i], hem[2 * i + 1], hp((i + 0.3) / 8, TIP[i] - 0.75), hp((i - 0.3) / 8, TIP[i] - 0.75)])}" fill="${c.shiftS}"/>`;   // 3 of the 9 points: the dark tone
  if (k >= 50) for (const [u, d0, d1] of [[0.14, 0.5, 1.7], [0.37, 0.35, 1.9], [0.6, 0.45, 1.75], [0.84, 0.55, 1.6]]) skirt += line([hp(lerp(u, 0.5, 0.3), d0), hp(lerp(u, 0.5, 0.1), (d0 + d1) / 2), hp(u, d1)], c.shiftS, lineW(k) * 1.2, { smooth: true });   // 4 fold lines
  // rope belt at 3.6 (0.1 above the hip joints), knot left of centre, 2 tails 0.6 with a frayed end (they hang straight down in any pose)
  const b0 = 2.12 - 0.55 * hang, b1 = b0 + 0.14, belt = [bp(b0, 0.29, 0.18, -1), bp(b0, 0.29, 0.18, 1), bp(b1, 0.29, 0.18, 1), bp(b1, 0.29, 0.18, -1)];
  let rope = poly(belt, c.rope, c.ropeS, k, { smooth: false });
  if (k >= 50) for (let i = 1; i < 7; i++) { const u = i / 7, a = lerp2(belt[0], belt[1], u), b = lerp2(belt[3], belt[2], u - 0.05); rope += line([a, b], c.ropeS, lineW(k)); }
  if (!back || as > 0.3) {
    const ox = back ? -0.2 * fw : -0.12 * (1 - Math.abs(fw)) + 0.24 * fw, K0 = B.at((b0 + b1) / 2, ox), K = hang ? lerp2(K0, [K0[0], Math.max(belt[0][1], belt[1][1], belt[2][1], belt[3][1])], hang) : K0, tw = 0.05 * k;
    for (const [dx, len] of [[-0.07, 0.6], [0.06, 0.52]]) { const e = [K[0] + dx * k + sw * 0.3, K[1] + len * k];
      rope += `<path d="${smoothD(tubeOutline([K, lerp2(K, e, 0.5), e], [tw, tw, tw * 0.9]), true, 0.2)}" fill="${c.rope}" stroke="${INK}" stroke-width="${n(Math.max(1, 0.018 * k))}"/>`;
      rope += `<path d="M${n(e[0] - tw * 0.6)},${n(e[1] - 0.02 * k)}L${n(e[0] + tw * 0.6)},${n(e[1] - 0.02 * k)}L${n(e[0] + tw * 1.1)},${n(e[1] + 0.16 * k)}L${n(e[0])},${n(e[1] + 0.12 * k)}L${n(e[0] - tw * 1.1)},${n(e[1] + 0.16 * k)}Z" fill="${c.rope}" stroke="${INK}" stroke-width="${n(Math.max(1, 0.018 * k))}" stroke-linejoin="round"/>`;
      if (k >= 50) rope += line([lerp2(K, e, 0.2), lerp2(K, e, 0.8)], c.ropeS, lineW(k)); }
    rope += ellipse(K, 0.075 * k, 0.06 * k, c.rope, { stroke: INK, sw: Math.max(1, 0.018 * k) });
  }
  // all fours: her hair lies over 60 % of the back line and hangs down the flank in 5 torn points
  let mane = "";
  if (hang > 0.3) {
    const sU = at(1, 1)[1] < at(1, 0)[1] ? 1 : -1, d1 = 0.6 * L * hang, T = [], Lo = [], NJ = 5;
    for (let i = 0; i <= 8; i++) { const d = lerp(-0.25, d1, i / 8); T.push(at(d, sU * (B.wid(0.3, dh(d, 0.19)) + 0.07 * (i === 8 ? 0.2 : 1)))); }
    for (let i = NJ; i >= 0; i--) { const d = lerp(-0.2, d1, i / NJ), tip = at(d - 0.1, 0); Lo.push([tip[0], tip[1] + (0.34 + 0.3 * hash(i, 81)) * k]); if (i > 0) Lo.push(at(lerp(-0.2, d1, (i - 0.5) / NJ), sU * 0.12)); }
    const md = pathD([...T, ...Lo]);
    mane = `<path d="${md}" fill="none" stroke="${INK}" stroke-width="${n(2 * hairInk(k))}" stroke-linejoin="miter" stroke-miterlimit="3"/><path d="${md}" fill="${c.hair}"/>`;
    if (k >= 45) mane += line([T[1], T[3], T[5], T[7]].map((p) => [p[0], p[1] + 0.07 * k]), c.sheen, Math.max(0.8, 0.014 * k), { smooth: true });
  }
  return { skirt, top: top + rope, mane };
}

// ---------------------------------------------------------------- the face
function faceSvg(F, M, fs, k, c, hd, sil) {
  const nodY = clamp(F.nod / 18, -1.4, 1.2) * 0.05, FP = (x, y) => F.p(M.X(x, y), y + nodY), cid = uid("pf");
  let s = `<clipPath id="${cid}"><path d="${hd}"/></clipPath><g clip-path="url(#${cid})">`;
  const sides = M.prof ? [-F.f] : [-1, 1], lw = Math.max(1, 0.012 * k);
  // cheek hollows (2 tone patches) and the cheekbone light
  for (const sd of sides) {
    const hp = [FP(sd * 0.3, 0.06), FP(sd * 0.2, 0.13), FP(sd * 0.15, 0.34), FP(sd * 0.21, 0.4), FP(sd * 0.3, 0.26)];
    s += `<path d="${smoothD(hp, true, 0.3)}" fill="${c.skinS}"/>`;
    if (k >= 60) s += `<path d="${smoothD([FP(sd * 0.3, 0.015), FP(sd * 0.21, 0.035), FP(sd * 0.14, 0.085), FP(sd * 0.23, 0.07)], true, 0.3)}" fill="${c.light}" opacity="0.8"/>`;
  }
  // brow ridge: one dark shape, the inner ends 20 deg down (+ fs.brow)
  const tb = Math.tan((20 + fs.brow) * D2R), by = EY - 0.075, ridge = [];
  if (!M.prof) {
    for (const [x, y] of [[-0.33, by - 0.1], [-0.2, by - 0.085 - 0.02], [-0.05, by + 0.2 * tb * 0.9 - 0.075], [0, by + 0.2 * tb - 0.05], [0.05, by + 0.2 * tb * 0.9 - 0.075], [0.2, by - 0.085 - 0.02], [0.33, by - 0.1],
      [0.31, by - 0.035], [0.2, by - 0.02], [0.045, by + 0.2 * tb + 0.005], [0, by + 0.2 * tb + 0.04], [-0.045, by + 0.2 * tb + 0.005], [-0.2, by - 0.02], [-0.31, by - 0.035]]) ridge.push(FP(x, y));
  } else { const sd = -F.f; for (const [x, y] of [[sd * 0.33, by - 0.1], [sd * 0.2, by - 0.105], [sd * 0.03, by + 0.2 * tb - 0.07], [-sd * 0.05, by + 0.2 * tb - 0.04], [-sd * 0.05, by + 0.2 * tb + 0.03], [sd * 0.045, by + 0.2 * tb + 0.005], [sd * 0.2, by - 0.02], [sd * 0.31, by - 0.035]]) ridge.push(FP(x, y)); }
  // eyes: amber fills the eye, small pupil, dark lid line; the lower lid rises with fs.lid
  for (const sd of sides) {
    const farE = !M.prof && sd * F.s > 0.02, wf = M.prof ? M.W(sd * EX) : farE ? Math.max(M.W(sd * EX), 0.62 * M.W(-sd * EX)) : M.W(sd * EX), W = M.prof ? EW * wf : EW, H = EH * (1 - 0.92 * fs.blink), up = 0.028, lo = H * 0.5 * (1 - fs.lid * 0.75);
    // front and 3/4: the eye is laid out in head space round its mapped centre (the far eye is pulled inside the contour); profile: on the face map
    const cxE = M.prof ? 0 : farE ? sd * Math.min(Math.abs(M.X(sd * EX)), edgeX(F, EY) - 0.035 - (EW / 2) * wf) : M.X(sd * EX);
    const e = M.prof ? (dx, dy) => FP(sd * (EX + dx * wf), EY + dy) : (dx, dy) => F.p(cxE + sd * dx * wf, EY + dy + nodY);   // dx + = outward
    const top = [e(-W / 2, 0.022), e(-W * 0.2, -H * 0.42 + 0.01), e(W * 0.15, -H * 0.55 - up * 0.3), e(W / 2, -up)], bot = [e(W * 0.2, lo - up * 0.5), e(-W * 0.15, lo + 0.005), e(-W * 0.38, lo * 0.7 + 0.016)];
    const pts = top.concat(bot), d = smoothD(pts, true, 0.3);
    if (fs.blink > 0.85) { s += line(top, c.lid, Math.max(1.2, 0.022 * k), { smooth: true }); continue; }
    const id = uid("pe"), pc = e(fs.look * 0.045 * sd * (M.prof ? 0 : 1) + (M.prof ? -0.02 : 0), -up * 0.35 + (lo - H * 0.5) * 0.3);
    s += `<path d="${d}" fill="${c.iris}"/><clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">` + `<path d="${smoothD([e(-W / 2, 0.03), e(-W * 0.2, -H * 0.42 + 0.03), e(W * 0.15, -H * 0.55 - up * 0.3 + 0.022), e(W / 2, -up + 0.01), e(W / 2, -up - 0.03), e(0, -H), e(-W / 2, -0.02)], true, 0.3)}" fill="${c.irisS}"/>`
      + ellipse(pc, Math.max(1, 0.015 * k * wf), Math.max(1.5, 0.03 * k), c.pupil) + `</g>`;
    s += line(top, c.lid, Math.max(1.2, 0.024 * k), { smooth: true }) + line([top[3], ...bot, top[0]], c.lid, Math.max(0.8, 0.009 * k), { smooth: true });
  }
  s += `<path d="${smoothD(ridge, true, 0.25)}" fill="${c.ridge}"/>`;
  // nose: two nostril slits under a short bridge line
  const nr = fs.nostril * 0.5 * k;
  if (!M.prof) { for (const sd of [-1, 1]) s += ellipse(FP(sd * 0.032, 0.135), nr * 0.75, nr, c.ridge); if (k >= 60) s += line([FP(0.012, 0.0), FP(0.02, 0.09)], c.skinS, lw * 1.2); }
  else s += ellipse(FP(-F.f * 0.03, 0.135), nr, nr * 0.8, c.ridge);
  // mouth
  const jy = fs.drop * 0.3, w2 = fs.w / 2, xs = fs.slide, my = MY + jy;
  const g = (t) => Math.pow(Math.max(0, 1 - t * t), lerp(0.8, 0.14, clamp(fs.band)));
  const up = (t) => my - fs.corner * t * t - fs.open * 0.14 * g(t), dn = (t) => my - fs.corner * t * t + fs.open * 0.86 * g(t) + (fs.open < 0.01 ? 0 : 0.004);
  if (M.prof) { const pm = profMouth(F, fs, k, c, nodY, sil, lw); s += pm.svg + "</g>"; return { svg: s, notch: pm.notch, teeth: pm.teeth }; }
  const tMin = -1, tMax = 1, NS = 14, U = [], D = [];
  for (let i = 0; i <= NS; i++) { const t = lerp(tMin, tMax, i / NS); U.push(FP(t * w2, up(t))); D.push(FP(t * w2, dn(t))); }
  const md = pathD(U.concat(D.slice().reverse()));
  if (fs.open > 0.012) {
    const id = uid("pm"); s += `<path d="${md}" fill="${c.inside}"/><clipPath id="${id}"><path d="${md}"/></clipPath><g clip-path="url(#${id})">`;
    const nU = k >= 150 ? 13 : 9, nD = nU - 1, th = lerp(Math.min(0.07, fs.open * 0.62), fs.open * 0.56, clamp(fs.band));
    let tu = "", td = "";
    for (let i = 0; i < nU; i++) { const t0 = -1 + (2 * i) / nU, t1 = -1 + (2 * (i + 1)) / nU, tm = (t0 + t1) / 2; if (tm < tMin - 0.1 || tm > tMax + 0.1) continue; const a = FP(t0 * w2, up(t0) - 0.01), b = FP(t1 * w2, up(t1) - 0.01), q = FP(tm * w2, up(tm) + th * (0.75 + 0.25 * g(tm))); tu += `M${n(a[0])},${n(a[1])}L${n(q[0])},${n(q[1])}L${n(b[0])},${n(b[1])}Z`; }
    for (let i = 0; i < nD; i++) { const o2 = xs / w2, t0 = -1 + 1 / nU + (2 * i) / nU + o2, t1 = t0 + 2 / nU, tm = (t0 + t1) / 2; if (tm < tMin - 0.1 || tm > tMax + 0.1) continue; const a = FP(t0 * w2, dn(t0 - o2) + 0.01), b = FP(t1 * w2, dn(t1 - o2) + 0.01), q = FP(tm * w2, dn(tm - o2) - th * (0.75 + 0.25 * g(tm - o2))); td += `M${n(a[0])},${n(a[1])}L${n(q[0])},${n(q[1])}L${n(b[0])},${n(b[1])}Z`; }
    s += `<path d="${td}" fill="${c.teeth}" opacity="${n(clamp(fs.teeth * 1.5) * 10) / 10 || 0.1}"/><path d="${tu}" fill="${c.teeth}" opacity="${n(clamp(fs.teeth * 1.5) * 10) / 10 || 0.1}"/></g>`;
    s += `<path d="${md}" fill="none" stroke="${c.lid}" stroke-width="${n(lw * 1.3)}" stroke-linejoin="round"/>`;
  } else {
    s += line(U, c.lid, Math.max(1.3, 0.02 * k), { smooth: true });
    if (fs.tips > 0.3) for (const t of [-0.42, 0.42]) { if (t < tMin || t > tMax) continue; const a = FP((t - 0.13) * w2, up(t) + 0.004), b = FP((t + 0.13) * w2, up(t) + 0.004), q = FP(t * w2, up(t) - 0.04 * fs.tips); s += `<path d="M${n(a[0])},${n(a[1])}L${n(q[0])},${n(q[1])}L${n(b[0])},${n(b[1])}Z" fill="${c.teeth}" stroke="${c.lid}" stroke-width="${n(lw * 0.7)}" stroke-linejoin="round"/>`; }
  }
  if (!M.prof && k >= 60 && fs.open > 0.05) for (const sd of [-1, 1]) s += line([FP(sd * (w2 + 0.012), my - fs.corner - 0.03), FP(sd * (w2 + 0.03), my - fs.corner + 0.01)], c.skinS, lw * 1.3);
  s += "</g>";
  return { svg: s };
}
const gauss = (y, y0, w) => Math.exp(-(((y - y0) / w) ** 2));
// profile: how far the face front stands proud of the egg at local y: brow ridge 0.05, muzzle / jaw 0.04 (a shadow: 0.12, so the muzzle reads)
const profBump = (y, sil) => 0.05 * gauss(y, EY - 0.09, 0.05) + (sil ? 0.12 : 0.04) * gauss(y, MY + 0.03, sil ? 0.13 : 0.1);
const profK = (F) => clamp((Math.abs(F.yaw) - 55) / 15) * (Math.abs(F.yaw) <= 120 ? 1 : 0);
// the profile mouth: s = 0 at the face front .. 1 at the corner (0.30 back with teeth showing, 0.20 calm); 5 upper + 4 lower teeth.
// A shadow (sil): the mouth is a real notch in the outline, 0.22 open, the teeth 0.08 x 0.12 standing into it.
function profMouth(F, fs, k, c, nodY, sil, lw) {
  const f = F.f, show = fs.teeth > 0.3 && fs.open > 0.03, cut = sil && show, open = cut ? Math.max(fs.open, 0.22) : fs.open, LEN = cut ? 0.42 : lerp(0.2, 0.3, clamp((fs.w - 0.3) / 0.1)), my = MY + fs.drop * 0.3;
  const xF = (y) => edgeX(F, y) + profK(F) * profBump(y, sil) + fs.jawF * (y > my ? 1 : 0), gp = (q) => Math.pow(Math.max(0, 1 - q * q), lerp(0.7, 0.2, clamp(fs.band)));
  const up = (q) => my - fs.corner * 1.4 * q * q - open * 0.3 * gp(q), dn = (q) => my - fs.corner * 1.4 * q * q + open * 0.7 * gp(q) + (open < 0.01 ? 0 : 0.004);
  const P = (q, y) => F.p(f * (xF(my) + 0.03 - (LEN + 0.03) * q), y + nodY), NS = 12, U = [], D = [];
  for (let i = 0; i <= NS; i++) { const q = i / NS; U.push(P(q, up(q))); D.push(P(q, dn(q))); }
  let svg = "", teeth = "", notch = null;
  if (open > 0.012) {
    const md = pathD([P(-0.25, up(0)), ...U, ...D.slice().reverse(), P(-0.25, dn(0))]), th = cut ? 0.12 : lerp(Math.min(0.07, open * 0.62), open * 0.56, clamp(fs.band)), xs = fs.slide / LEN;
    let d = "";
    for (let i = 0; i < 5; i++) { const q0 = 0.04 + i * 0.19, q1 = q0 + 0.19, qm = (q0 + q1) / 2, a = P(q0, up(q0) - 0.012), b = P(q1, up(q1) - 0.012), t = P(qm, up(qm) + th * (0.6 + 0.4 * gp(qm))); d += `M${n(a[0])},${n(a[1])}L${n(t[0])},${n(t[1])}L${n(b[0])},${n(b[1])}Z`; }
    for (let i = 0; i < 4; i++) { const q0 = 0.135 + i * 0.19 + xs, q1 = q0 + 0.19, qm = (q0 + q1) / 2, a = P(q0, dn(q0) + 0.012), b = P(q1, dn(q1) + 0.012), t = P(qm, dn(qm) - th * (0.6 + 0.4 * gp(qm))); d += `M${n(a[0])},${n(a[1])}L${n(t[0])},${n(t[1])}L${n(b[0])},${n(b[1])}Z`; }
    if (cut) { notch = md; teeth = `<path d="${d}" fill="${c.teeth}"/>`; }
    else { const id = uid("pm"); svg += `<path d="${md}" fill="${c.inside}"/><clipPath id="${id}"><path d="${md}"/></clipPath><g clip-path="url(#${id})"><path d="${d}" fill="${c.teeth}" opacity="${n(clamp(fs.teeth * 1.5) * 10) / 10 || 0.1}"/></g>`
      + `<path d="${pathD([...U, ...D.slice().reverse()].slice(0), false)}" fill="none" stroke="${c.lid}" stroke-width="${n(lw * 1.3)}" stroke-linejoin="round"/>`; }
  } else {
    svg += line(U, c.lid, Math.max(1.3, 0.02 * k), { smooth: true });
    if (fs.tips > 0.3) { const a = P(0.2, up(0.2) + 0.004), b = P(0.48, up(0.48) + 0.004), t = P(0.34, up(0.34) - 0.04 * fs.tips); svg += `<path d="M${n(a[0])},${n(a[1])}L${n(t[0])},${n(t[1])}L${n(b[0])},${n(b[1])}Z" fill="${c.teeth}" stroke="${c.lid}" stroke-width="${n(lw * 0.7)}" stroke-linejoin="round"/>`; }
  }
  return { svg, notch, teeth };
}
// the ear: out to the side front-on (0.16); in profile a pointed leaf 0.16 long, 30 deg up and back, in the gap the locks leave behind the face
function earSvg(F, c, k, sd) {
  const A = (F.yaw + sd * 90) * D2R, sA = Math.sin(A), cA = Math.cos(A); if (cA < -0.45) return "";
  const s1 = sgn(sA || 1), fl = Math.abs(sA), ex = F.rx * 0.96 * sA, f = F.f;
  const fr = [[ex - 0.02 * s1, -0.06], [ex + 0.075 * s1, -0.13], [ex + 0.15 * s1, -0.16], [ex + 0.09 * s1, 0.0], [ex, 0.09], [ex - 0.03 * s1, 0.07]];
  const pr = [[f * 0.03, -0.045], [-f * 0.06, -0.105], [-f * 0.168, -0.14], [-f * 0.075, -0.02], [-f * 0.02, 0.075], [f * 0.035, 0.05]];
  const u = ease(clamp((fl - 0.15) / 0.7)), pts = pr.map((p, i) => lerp2(p, fr[i], u)), sc = toScreen(F, pts);
  return shape(smoothD(sc, true, 0.18), sc, c.skin, c.skinS, k, { w: Math.max(1.5, 0.022 * k) }) + (k >= 60 ? line(toScreen(F, [lerp2(pts[0], pts[4], 0.5), lerp2(lerp2(pts[0], pts[4], 0.5), pts[2], 0.6)]), c.skinS, lineW(k)) : "");
}
// ---------------------------------------------------------------- draw
// the hunch goes into the pose here: trunk forward (pitch 10 + spine bend 20 at hunch 1), pelvis 0.22 back, so the stock actions hunch too
function hunched(pose, h, fs) {
  const p = { ...pose, head: { ...(pose.head ?? {}) } }, r = pose.root ?? [0, PROP.hip * 0.98, 0];
  p.pitch = (pose.pitch ?? 0) + 10 * h; p.bend = (pose.bend ?? 0) + 20 * h; p.root = [r[0], r[1] - 0.03 * h, r[2] - 0.22 * h];
  p.head.dy = (p.head.dy ?? 0) - fs.low; p.head.nod = (p.head.nod ?? 0) + fs.jerk;
  return p;
}
const silOf = (svg, col) => svg.replace(/(fill|stroke)="(#[0-9a-fA-F]{3,8})"/g, `$1="${col}"`).replace(/ opacity="[^"]*"/g, "");

export function draw(person, pose0 = {}, at = {}, st = {}, o = {}) {
  if (o.silent) return quiet(() => draw(person, pose0, at, st, { ...o, silent: false }));
  const k = at.k ?? 100, at2 = { ...at, k }, P = person.fig.P, c = person.colours, fs = faceState(st, pose0), h = clamp(st.hunch ?? REST_HUNCH);
  const pose = hunched(pose0, h, fs), R = person.fig.solve(pose, at2), F = headFrame(R, k, HEAD), B = bodyFrame(R, k, P);
  F.nod = (pose0.head?.nod ?? 0) * 0.5 + fs.jerk * 1.5; F.jaw = HEAD.jaw; if (st.sil) F.spike = 1.3;   // a shadow: crown spikes 0.20-0.30
  const M = faceMap(F), ctx = { R, k, P, F, B, c, id: person.id, pose, owner: person.owner, at: at2, hands: {}, rear: (R.fwd?.[0] ?? 0) > 0.3 ? -1 : 1, sil: !!st.sil };
  for (const S of ["L", "R"]) { const hS = pose.hands?.[S], ly = hS?.lay2d, sp = clamp(hS?.splay ?? 0); if (!ly && !sp) continue;
    // pose.hands[S].lay2d = { el: [dx, dy] hh from the wrist to the elbow on screen (+x right, +y down) }; .splay 0..1 = the elbow out to her side
    // (all fours: 25 deg out, so side-on the arm is short and only a little bent instead of folded onto the floor). Both log `fore`.
    const wr = R.P["wrist" + S], sh = R.P["shoulder" + S], e3 = R.P["elbow" + S]; let el;
    if (ly) el = [wr[0] + ly.el[0] * k, wr[1] + ly.el[1] * k, wr[2]];
    else { const dx = wr[0] - sh[0], dy = wr[1] - sh[1], m = Math.hypot(dx, dy) || 1; let px = -dy / m, py = dx / m; if (py < 0) { px = -px; py = -py; }
      // the elbow stays on the line midway between shoulder and wrist (both bones the same length on screen), out by its side's share
      let off = 0.22 * k + (S === "L" ? 1 : -1) * Math.cos(R.Y * D2R) * 0.95 * k * px; if (Math.abs(off) < 0.16 * k) off = 0.16 * k * sgn(off);
      const mx = Math.sqrt(Math.max(0, ((P.ua + P.fa) * k * 0.49) ** 2 - (m / 2) ** 2)); off = clamp(off, -mx, mx);   // never longer than her bones
      el = [lerp(e3[0], (sh[0] + wr[0]) / 2 + px * off, sp), lerp(e3[1], (sh[1] + wr[1]) / 2 + py * off, sp), e3[2]]; }
    R.P["elbow" + S] = el;
    const AL = globalThis.__ARMLOG, own = `${person.owner}.${S}`; if (Array.isArray(AL)) for (let i = AL.length - 1; i >= 0; i--) if (AL[i].owner === own) { Object.assign(AL[i], { elbow: P2(el), fore: +Math.min(1, Math.hypot(el[0] - sh[0], el[1] - sh[1]) / (P.ua * k)).toFixed(3), under: false }); break; } }
  const front = Math.abs(Math.sin(R.Y * D2R)) < 0.3, armP = (S) => R.parts.find((p) => p.name === "arm" + S);
  const isFar = (S) => (front ? R.P["wrist" + S][2] < R.P.chest[2] - 0.2 && !pose.hands?.[S]?.front : R.far(armP(S)) && !pose.hands?.[S]?.front);
  const legOrder = R.parts.filter((p) => p.name.startsWith("leg")).map((p) => p.side), floorY = at2.y, win = faceWindow(F), hair = strandList(F, st, floorY, win), sh = shiftSvg(ctx, st);
  let svg = "";
  if (o.only === "arms") { for (const S of ["L", "R"].sort((a, b) => armP(a).depth - armP(b).depth)) svg += armDraw(ctx, S, o); last = { head: [F.x, F.y], hands: ctx.hands, floor: floorY, F }; return st.sil ? silOf(svg, st.sil) : svg; }
  for (const S of ["L", "R"].filter(isFar).sort((a, b) => armP(a).depth - armP(b).depth)) svg += armDraw(ctx, S, o);
  svg += strandInk(hair.back, k) + strandFill(hair.back, k, c);
  for (const S of legOrder) svg += footDraw(ctx, S) + legDraw(ctx, S);
  svg += (o.under ?? "") + sh.skirt;
  const nk = P2(R.torso.neck), sb = F.p(0, 0.3), nw = P.neckW * k;
  svg += `<path d="${smoothD(tubeOutline([[nk[0], nk[1] + 0.08 * k], sb], [nw * 1.15, nw]), true, 0.2)}" fill="${c.skinS}" stroke="${INK}" stroke-width="${n(inkW(k))}"/>`;
  svg += sh.top + sh.mane;
  // ---- head
  const jd = fs.drop + fs.open * 0.25, Fh = { ...F, chin: F.chin + jd / F.ry }, pk = profK(F), hl0 = headLocal(Fh).map((q) => (q[1] > MY - 0.05 ? [q[0] + F.f * F.as * fs.jawF, q[1]] : q));
  // profile: the face front is not flat: brow ridge, nose (headLocal), muzzle; the contour is sampled 3x finer there so the bumps hold their shape
  const hl = pk > 0 ? hl0.flatMap((q, i) => { const r = hl0[(i + 1) % hl0.length]; return q[0] * F.f > 0.05 || r[0] * F.f > 0.05 ? [q, lerp2(q, r, 1 / 3), lerp2(q, r, 2 / 3)] : [q]; }).map((q) => (q[0] * F.f > 0.05 ? [q[0] + F.f * pk * profBump(q[1], !!st.sil) * clamp((q[0] * F.f - 0.05) / 0.1), q[1]] : q)) : hl0;
  const hs = toScreen(F, hl), hd = smoothD(hs, true, 0.35);
  logHead({ owner: person.owner, head: [F.x, F.y], rot: F.tilt, headH: k, headW: HEAD.w * k, jaw: F.p(0, F.chin * F.ry + jd), neckTop: sb, neckBase: nk, k: 1, view: F.back ? "back" : F.as > 0.7 ? "side" : "front" });
  const cap = toScreen(F, capPts(F, win)), capD = pathD(cap);
  const face = F.back ? null : faceSvg(F, M, fs, k, c, hd, !!st.sil), headSvg = shape(hd, hs, c.skin, null, k) + (face?.svg ?? "");
  if (face?.notch) { const mid = uid("pn"), bx = n(F.x - 3 * k), by = n(F.y - 3 * k), bw = n(6 * k);   // a shadow in profile: the open mouth is a notch in the outline, teeth standing in it
    svg += `<mask id="${mid}" maskUnits="userSpaceOnUse" x="${bx}" y="${by}" width="${bw}" height="${bw}"><rect x="${bx}" y="${by}" width="${bw}" height="${bw}" fill="white"/><path d="${face.notch}" fill="black"/></mask><g mask="url(#${mid})">${headSvg}</g>${face.teeth}`;
  } else svg += headSvg;
  svg += strandInk(hair.front, k) + `<path d="${capD}" fill="none" stroke="${INK}" stroke-width="${n(2 * hairInk(k))}" stroke-linejoin="round"/>` + shape(capD, cap, c.hair, c.hairS, k, { ink: false, band: 0.2 });
  if (k >= 60 && !F.back && win) { const m = (Math.max(win[0], -0.3) + Math.min(win[1], 0.3)) / 2; svg += line(toScreen(F, [[m - 0.12, -0.36], [m - 0.2, -0.46], [m - 0.22, -0.52]]), c.sheen, lineW(k) * 1.2, { smooth: true }) + line(toScreen(F, [[m + 0.1, -0.37], [m + 0.17, -0.47]]), c.sheen, lineW(k), { smooth: true }); }
  svg += F.as > 0.8 ? strandFill(hair.front, k, c) + earSvg(F, c, k, -1) + earSvg(F, c, k, 1) : earSvg(F, c, k, -1) + earSvg(F, c, k, 1) + strandFill(hair.front, k, c);
  for (const S of ["L", "R"].filter((S) => !isFar(S)).sort((a, b) => armP(a).depth - armP(b).depth)) svg += armDraw(ctx, S, o);
  svg += o.over ?? "";
  last = { head: [F.x, F.y], hands: ctx.hands, floor: floorY, F };
  return st.sil ? silOf(svg, st.sil) : svg;
}

export function headXY(person, pose, at, st = {}) {
  const fs = faceState(st, pose), p = hunched(pose, clamp(st.hunch ?? REST_HUNCH), fs), k = at.k ?? 100, Y = ((at.yaw ?? 0) + (pose.yaw ?? 0)) * D2R, h = torso(p, person.fig.P).head;
  return [(at.x ?? 0) + (h[0] * Math.cos(Y) + h[2] * Math.sin(Y)) * k, (at.y ?? 0) - h[1] * k];
}
export function atForHead(person, pose, at, to, st = {}) { const h = headXY(person, pose, { ...at, x: 0, y: 0 }, st); return { ...at, x: to[0] - h[0], y: to[1] - h[1] }; }

// ---------------------------------------------------------------- moves
const ACT = new WeakMap();
const actorOf = (person, dir) => { let m = ACT.get(person); if (!m) ACT.set(person, (m = {})); return (m[dir] ??= actor(person, { dir, blinks: [] })); };
const restPose = (person, t, dir) => clone(actorOf(person, dir).rest(t).pose);
export const blinkAt = (t, T = 3.1, off = 1.1) => { const u = (((t - off) % T) + T) % T; return u < 5 * F30 ? Math.sin((Math.PI * u) / (5 * F30)) : 0; };
const dirOf = (o) => o.dir ?? (o.yaw != null && Math.sin(o.yaw * D2R) < 0 ? -1 : 1);
// the hair tips trail the head by 5 f: fills st.lag from the move f(t) -> { pose, yaw, st }
export function lag(f, t, yaw, P = PROP) {
  const s = f(t), q = f(t - 5 * F30), Y = (yaw ?? s.yaw ?? 0) * D2R, hp = (z) => { const p = hunched(z.pose, clamp(z.st?.hunch ?? REST_HUNCH), { low: 0, jerk: 0 }), h = torso(p, P).head; return [h[0] * Math.cos(Y) + h[2] * Math.sin(Y), -h[1]]; };
  const a = hp(q), b = hp(s);
  s.st = { ...s.st, lag: [clamp(a[0] - b[0], -1.6, 1.6), clamp((a[1] - b[1]) * 0.5, -0.5, 0.15)] };
  return s;
}
export function stand(person, t, o = {}) {
  const dir = dirOf(o), yaw = o.yaw ?? 35 * dir, p = restPose(person, t, dir);
  if (Math.abs(Math.sin(yaw * D2R)) > 0.86 && p.feet?.L?.ball && p.feet?.R?.ball) { const L = p.feet.L.ball, R = p.feet.R.ball, m = (L[2] + R[2]) / 2, s = sgn(L[2] - R[2] || 1); L[2] = m + s * 0.09; R[2] = m - s * 0.09; }
  return { pose: p, yaw, st: { face: o.face ?? "calm", hunch: o.hunch ?? REST_HUNCH, blink: blinkAt(t), t, lag: [0, 0] } };
}
export function inSkin(person, t, o = {}) {
  const s = stand(person, t, { ...o, hunch: 1 }); s.pose.root = [s.pose.root[0], s.pose.root[1] - 0.2, s.pose.root[2]]; return s;
}
export function rise(person, t, o = {}) {
  const dur = o.dur ?? 10 * F30, from = o.from ?? 1, to = o.to ?? 0;
  return lag((tt) => { const u = ease(tt / dur), s = stand(person, tt, { ...o, hunch: lerp(from, to, u) }); if (from >= 1) s.pose.root = [s.pose.root[0], s.pose.root[1] - 0.2 * (1 - u), s.pose.root[2]]; return s; }, t, o.yaw);
}

// all fours: figure space (x her left, y up, z forward). Hands and feet stay on their floor points while planted (4-point lock).
export function allFours(person, t, o = {}) {
  const dir = dirOf(o), yaw = o.yaw ?? 90 * dir, drop = (o.drop ?? 18) * F30, stepT = (o.step ?? 10) * F30, steps = o.steps ?? 2, lungeT = (o.lunge ?? 12) * F30;
  const crawlEnd = drop + steps * stepT, lungeAt = o.lungeAt ?? crawlEnd, dur = Number.isFinite(lungeAt) ? lungeAt + lungeT + 6 * F30 : crawlEnd;
  const f = (tt) => {
    const p = restPose(person, Math.max(0, tt), dir), r0 = p.root, d = ease(tt / drop), SL = 0.8, fL = p.feet.L.ball, fR = p.feet.R.ball, z0 = (fL[2] + fR[2]) / 2, air = (tt - lungeAt) / lungeT > 0 && (tt - lungeAt) / lungeT < 1 ? Math.sin(Math.PI * clamp((tt - lungeAt) / lungeT)) : 0;
    // crawl phase: s = steps done (float); the body glides, diagonal pairs lift in turn (L hand + R foot, then R hand + L foot)
    const cs = clamp((tt - drop) / stepT, 0, steps), lu = ease((tt - lungeAt) / lungeT), zOf = (q) => SL * clamp((q - drop) / stepT, 0, steps) + 1.6 * ease((q - lungeAt) / lungeT), zB = zOf(tt);
    const stepOf = (first) => { let z = 0, lift = 0; for (let i = 0; i < steps; i++) { const mine = (i % 2 === 0) === first, u = clamp(cs - i); if (mine) { z += SL * 2 * ease(u) * (steps === 1 ? 0.5 : 1) * (i >= steps - 1 && steps % 2 === 1 ? 0.5 : 1); lift = Math.max(lift, Math.sin(Math.PI * u)); } } return [Math.min(z, SL * steps), lift]; };
    const [zA, lA] = stepOf(true), [zC, lC] = stepOf(false);
    p.root = [lerp(r0[0], 0, d), lerp(r0[1], 2.2 - 0.35 * lu, ease(Math.min(1, (tt / drop) * 1.35))) + 0.25 * air, lerp(r0[2], z0 + 0.3, d) + zB];
    p.pitch = lerp(0, (o.pitch ?? 98) - 10 * lu, d); p.bend = lerp(0, 14, d) - 12 * lu; p.side = (p.side ?? 0) * (1 - d); p.roll = (p.roll ?? 0) * (1 - d); p.twist = 0;
    p.head = { yaw: clamp(-0.5 * yaw, -50, 50) * d * (o.look ?? 1), tilt: 0, nod: lerp(p.head?.nod ?? 0, -25 - 8 * lu, d), dy: 0 };   // head lifted 25 deg, the face 3/4 to camera
    const hd = ease((tt - 2 * F30) / (8 * F30));   // the hands are down at 10 f
    const hz = z0 + 0.3 + 2.7, hand = (sd, z, lift) => ({ at: [sd * 0.42, lerp(2.4, 0.1 + 0.3 * lift, hd), lerp(0.6, hz + z + 1.6 * ease((tt - lungeAt) / (lungeT * 0.75)) + (lu > 0 && lu < 1 ? 0 : 0), hd)], elbow: [sd * 1.7, 1.3, z0 + 2.5 + zB], pose: "open", flat: hd * (1 - lift), planted: true, splay: hd });   // elbows 25 deg out
    p.hands = { L: hand(1, zA, lA), R: hand(-1, zC, lC) };
    if (lu > 0 && lu < 1) { const up = Math.sin(Math.PI * clamp((tt - lungeAt) / (lungeT * 0.75))); for (const S of ["L", "R"]) { p.hands[S].at[1] += 0.55 * up; p.hands[S].flat = 1 - up; } }
    const foot = (sd, z, lift) => { const b = sd > 0 ? fL : fR; return { ball: [b[0], 0.28 * lift + 0.3 * air, b[2] + z + 1.75 * lu], pitch: lerp(0, o.heel ?? 52, d) + 16 * lift, planted: lift < 0.05 && air < 0.02, yaw: 0 }; };   // toes on the floor, heels up: thigh 50 deg forward-down, knee 0.9 high under the belly
    p.feet = { L: foot(1, zC, lC), R: foot(-1, zA, lA) };
    p.legPoles = { L: [0.5, 1.4, z0 + 2.4 + zB], R: [-0.5, 1.4, z0 + 2.4 + zB] };
    p.blink = 0;
    return { pose: p, yaw, st: { face: tt < drop ? faceMix("grind", "grunt", (tt - drop + 4 * F30) / (4 * F30)) : "grunt", hunch: REST_HUNCH * (1 - d), t: tt, lag: [0, 0], hang: d, pool: 1.2 * d, hem: -sgn(Math.sin(yaw * D2R)) * clamp(zB - zOf(tt - 4 * F30), 0, 0.5) }, dur, phase: tt < drop ? "drop" : tt < crawlEnd ? "crawl" : lu > 0 ? "lunge" : "hold" };
  };
  return lag(f, t, yaw);
}

// ---------------------------------------------------------------- the clip edge (skinWipe / slideOff)
const waveY = (x, x0, x1, y, k, ph, bow) => { const u = (x - x0) / Math.max(1, x1 - x0); return y + 0.03 * k * Math.sin(u * 6 * Math.PI + ph) + bow * k * Math.sin(Math.PI * clamp(u)); };
export function wipe(topSvg, botSvg, edgeY, xr, k, o = {}) {
  const [x0, x1] = xr, ph = o.ph ?? 0, bow = o.bow ?? 0, N = 36, e = [], BIG = 40 * k;
  for (let i = 0; i <= N; i++) { const x = lerp(x0, x1, i / N); e.push([x, waveY(x, x0, x1, edgeY, k, ph, bow)]); }
  const yMin = o.yMin ?? edgeY - BIG, yMax = o.yMax ?? edgeY + BIG, a = uid("wt"), b = uid("wb");
  const up = pathD([[x0, yMin - 0], ...e, [x1, yMin]].map((p, i, arr) => (i === 0 ? [x0, Math.min(yMin, edgeY - BIG)] : i === arr.length - 1 ? [x1, Math.min(yMin, edgeY - BIG)] : p)));
  const dn = pathD([...e, [x1, Math.max(e[N][1], yMax)], [x0, Math.max(e[0][1], yMax)]]);
  let s = `<clipPath id="${b}"><path d="${dn}"/></clipPath><g clip-path="url(#${b})">${botSvg}</g>`;
  s += `<clipPath id="${a}"><path d="${up}"/></clipPath><g clip-path="url(#${a})">${topSvg}</g>`;
  if (o.rim !== false) {
    const cl = o.rimClip ? ` clip-path="url(#${o.rimClip})"` : "", sd = o.rimUp ? -1 : 1;
    s += `<g${cl}><path d="${smoothD(e.map((p) => [p[0], p[1] + sd * 0.062 * k]), false, 0.4)}" fill="none" stroke="${o.shade ?? COL.skinS}" stroke-width="${n(0.03 * k)}"/>`
      + `<path d="${smoothD(e.map((p) => [p[0], p[1] + sd * 0.022 * k]), false, 0.4)}" fill="none" stroke="${INK}" stroke-width="${n(0.05 * k + 2 * Math.max(1, 0.012 * k))}"/><path d="${smoothD(e.map((p) => [p[0], p[1] + sd * 0.022 * k]), false, 0.4)}" fill="none" stroke="${COL.rim}" stroke-width="${n(0.05 * k)}"/></g>`;
  }
  return s;
}
const keyed = (f, keys) => { if (f <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (f <= keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], (f - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0])); return keys.at(-1)[1]; };
export function wipeKeys(f) {
  return { e: keyed(f, [[0, 0.56], [10, 0.5], [18, 0.16], [24, -0.01], [32, -0.17], [40, -0.3], [46, -0.6], [52, -1.02]]), hood: clamp(f / 10),
    holes: 1 - clamp((f - 28) / 3), grin: 1 - ease((f - 40) / 6), blink: f >= 52 && f <= 58 ? Math.sin((Math.PI * (f - 52)) / 6) : 0, fold: 1 - ease((f - 56) / 14), tuck: clamp((f - 46) / 6) };
}
const drawAny = (person, pose, at) => (person.layers?.length ? drawLayered(person, pose, at) : drawStock(person, pose, at));
const girlActor = new WeakMap();
const girlRest = (girl, t, dir) => { let m = girlActor.get(girl); if (!m) girlActor.set(girl, (m = {})); return clone((m[dir] ??= actor(girl, { dir, blinks: [] })).rest(t).pose); };

export function skinWipe(person, girl, t, at, o = {}) {
  const f = o.f ?? t / F30, K = wipeKeys(f), k = at.k ?? 100, yaw = at.yaw ?? 0, dir = Math.sin(yaw * D2R) < 0 ? -1 : 1, c = person.colours, GP = girl.fig.P;
  const gp = clone(o.pose ?? girlRest(girl, 0, dir)); gp.blink = Math.max(gp.blink ?? 0, K.blink); gp.side = 0; gp.roll = 0; gp.root = [0, gp.root[1], gp.root[2]]; gp.head = { yaw: 0, tilt: 0, nod: 0 };
  const T = torso(gp, GP), hy = T.head[1], mode = o.hands ?? "green";
  // the girl's own arms hang at her sides (a head close-up leaves them out of frame); with green hands they are cut out of her layer
  gp.hands = { L: { at: [GP.sw + 0.34, T.sL[1] - (GP.ua + GP.fa) * 0.96, 0.05], pose: "open" }, R: { at: [-GP.sw - 0.34, T.sR[1] - (GP.ua + GP.fa) * 0.96, 0.05], pose: "open" } };
  const gAt = { ...at, k }, Y = yaw * D2R, hx = (at.x ?? 0) + (T.head[0] * Math.cos(Y) + T.head[2] * Math.sin(Y)) * k, hyPx = (at.y ?? 0) - hy * k;
  // the demon under the hood: head centre on the girl's head centre; HER hands ride the edge beside the face (wrists 0.42 below it, tips on it),
  // after the tuck the right one drops and the left one flattens the fold at the cheek
  const ds = inSkin(person, t, { yaw, dir }), dst = { ...ds.st, face: faceMix("calm", "grin", K.grin), blink: 0, t: undefined, sway: 0 };
  ds.pose.side = 0; ds.pose.roll = 0; ds.pose.root = [0, ds.pose.root[1], ds.pose.root[2]];
  const dAt = atForHead(person, ds.pose, { k, yaw }, [hx, hyPx], dst);
  if (mode !== "none") {
    const Td = torso(hunched(ds.pose, 1, { low: 0, jerk: 0 }), person.fig.P), dh = Td.head, ride = Math.max(K.e, -0.3) - 0.45, dn = ease((f - 52) / 10), ck = ease((f - 50) / 6), st0 = 1 - 0.35 * ease((f - 58) / 12);
    const L = lerp3([dh[0] + 0.43, dh[1] + ride, dh[2] + 0.34], [dh[0] + 0.5, dh[1] - 0.7 - 0.12 * (1 - st0), dh[2] + 0.38], ck), Rr = lerp3([dh[0] - 0.43, dh[1] + ride, dh[2] + 0.34], [dh[0] - 1.12, dh[1] - 0.9, dh[2] + 0.3], dn);
    ds.pose.hands = { L: { at: L, elbow: [dh[0] + 1.0, dh[1] - 2.6, dh[2] + 0.2], pose: f < 50 ? "grip" : "open", touch: { id: girl.owner }, front: true, lay2d: { el: [0.3 * Math.cos(Y), 1.36] } }, R: { at: Rr, elbow: [dh[0] - 1.0, dh[1] - 2.6, dh[2] + 0.2], pose: dn > 0.3 ? "open" : "grip", touch: { id: girl.owner }, front: true, lay2d: { el: [-0.3 * Math.cos(Y), 1.36] } } };
  }
  const girlSvg = (o.drawGirl ?? drawAny)(girl, gp, gAt), demonSvg = draw(person, ds.pose, dAt, dst, { silent: true });
  const edgeY = hyPx - K.e * k, x0 = hx - 0.62 * k, x1 = hx + 0.62 * k, yN = hyPx + 1.0 * k, zid = uid("wz"), mid = uid("wm"), hid = uid("wh");
  // zone Z = the head window below the edge and above the collar: there the demon shows, everywhere else the girl
  const e = []; for (let i = 0; i <= 36; i++) { const x = lerp(x0, x1, i / 36); e.push([x, waveY(x, x0, x1, edgeY, k, f * 0.35, 0.05)]); }
  const zone = pathD([...e, [x1, yN], [lerp(x1, hx, 0.35), yN + 0.12 * k], [lerp(x0, hx, 0.35), yN + 0.12 * k], [x0, yN]]), open = K.tuck < 1;
  let s = "";
  if (open) s += `<clipPath id="${zid}"><path d="${zone}"/></clipPath><g clip-path="url(#${zid})"><path d="${zone}" fill="${o.back ?? c.hair}"/>${demonSvg}</g>`;
  // the girl, minus zone Z, minus the two eye holes while they are open (amber shows through), minus her own arms (green hands)
  const GF = 0.3 * Math.sin(Y) * (girl.def.heads?.[girl.id.head]?.w ?? 0.8), cf = 1 - 0.55 * Math.abs(Math.sin(Y)), holes = K.holes > 0.01;   // fix pass (Sol 2): the holes are open from the start, so the eyes change ONCE: amber (bare, then in the holes) -> the painted irises
  const eyeEl = (rx, ry, extra) => [-1, 1].map((sd) => `<ellipse cx="${n(hx + (GF + sd * 0.18 * cf) * k)}" cy="${n(hyPx - 0.058 * k)}" rx="${n(rx * k * cf)}" ry="${n(ry * k)}" ${extra}/>`).join("");
  let m = `<mask id="${mid}" maskUnits="userSpaceOnUse" x="${n(hx - 30 * k)}" y="${n(hyPx - 30 * k)}" width="${n(60 * k)}" height="${n(60 * k)}"><rect x="${n(hx - 30 * k)}" y="${n(hyPx - 30 * k)}" width="${n(60 * k)}" height="${n(60 * k)}" fill="#fff"/>`;
  if (open) m += `<path d="${zone}" fill="#000"/>`;
  if (holes) m += eyeEl(0.1, 0.055, `fill="#000" opacity="${n(K.holes * 100) / 100}"`);
  if (mode === "green") { const Rg = quiet(() => girl.fig.solve(gp, gAt)), aw = GP.armW * k; for (const S of ["L", "R"]) { const sh = P2(Rg.P["shoulder" + S]), el = P2(Rg.P["elbow" + S]), wr = P2(Rg.P["wrist" + S]);
    m += `<path d="${smoothD(tubeOutline([lerp2(sh, el, 0.12), el, lerp2(el, wr, 1.7)], [aw * 1.5, aw * 1.6, aw * 2.4]), true, 0.2)}" fill="#000"/>`; } }
  s += m + `</mask>`;
  if (holes) s += `<clipPath id="${hid}">${eyeEl(0.1, 0.055, "")}</clipPath><g clip-path="url(#${hid})">${demonSvg}</g>`;
  s += `<g mask="url(#${mid})">${girlSvg}</g>`;
  if (holes) s += eyeEl(0.1, 0.055, `fill="none" stroke="${INK}" stroke-width="${n(Math.max(1, 0.014 * k))}" opacity="${n(K.holes * 100) / 100}"`);
  // the rim on the edge (cream 0.05, shadow line 0.03 under it), inside the head window only
  if (open) {
    const rid = uid("wr"), hw = 0.52 * k;
    s += `<clipPath id="${rid}"><rect x="${n(hx - hw)}" y="${n(hyPx - 2 * k)}" width="${n(2 * hw)}" height="${n(2 * k + (yN - hyPx) + 0.1 * k)}"/></clipPath><g clip-path="url(#${rid})">`
      + `<path d="${smoothD(e.map((p) => [p[0], p[1] + 0.065 * k]), false, 0.4)}" fill="none" stroke="${c.skinS}" stroke-width="${n(0.03 * k)}"/>`
      + `<path d="${smoothD(e, false, 0.4)}" fill="none" stroke="${INK}" stroke-width="${n(0.05 * k + 2 * Math.max(1, 0.012 * k))}"/><path d="${smoothD(e, false, 0.4)}" fill="none" stroke="${c.rim}" stroke-width="${n(0.05 * k)}"/></g>`;
  }
  // the fold at her left cheek (0.3 long), flattened by the hand
  if (f >= 46 && K.fold > 0.03) { const a = [hx + (GF + 0.22 * cf) * k, hyPx + 0.04 * k], b = [hx + (GF + 0.27 * cf) * k, hyPx + 0.34 * k], w = 0.035 * k * K.fold, sk = girl.colours.skinS ?? "#d7ab8a";
    s += `<path d="M${n(a[0])},${n(a[1])} Q${n((a[0] + b[0]) / 2 + 2.2 * w)},${n((a[1] + b[1]) / 2)} ${n(b[0])},${n(b[1])} Q${n((a[0] + b[0]) / 2 - 0.6 * w)},${n((a[1] + b[1]) / 2)} ${n(a[0])},${n(a[1])}Z" fill="${sk}" stroke="${INK}" stroke-width="${n(Math.max(0.8, 0.008 * k))}"/>`; }
  // her two arms over everything (logged: these are the arms the gates see)
  if (mode === "green") s += draw(person, ds.pose, dAt, dst, { only: "arms" });
  last = { head: [hx, hyPx], edgeY, f };
  return s;
}
const lerp3 = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);

// shot 28: the old-woman skin slides off her like a coat; cloth only (cream lining), no red, no flesh
export function slideOff(person, crone, t, at, o = {}) {
  const f = o.f ?? t / F30, k = at.k ?? 100, yaw = at.yaw ?? 35, dir = Math.sin(yaw * D2R) < 0 ? -1 : 1, u = clamp(f / 14), c = person.colours, x = at.x ?? 0, y = at.y ?? 0, CP = crone.fig.P;
  const cp = clone(o.pose ?? girlRest(crone, 0, dir)), T = torso(cp, CP), Y = yaw * D2R, top = T.head[1] + 0.62;
  const edgeH = lerp(top + 0.12, -0.15, ease(u) * 0.6 + u * 0.4), edgeY = y - edgeH * k, x0 = x - 2.6 * k, x1 = x + 2.6 * k;
  // the demon: her head starts on the crone's head (hunch 1, knees deep); she rises +0.6 hh over f 4-14 as the skin leaves her, grinding all the way
  const in0 = inSkin(person, 0, { yaw, dir }), hIn = torso(hunched(in0.pose, 1, { low: 0, jerk: 0 }), person.fig.P).head[1], sink = Math.max(0, hIn - T.head[1]);
  const rs = lag((tt) => { const w = ease((tt / F30 - 4) / 10), w2 = ease((tt / F30 - 14) / 12), q = stand(person, tt, { yaw, dir, hunch: lerp(1, 0.45, w) - 0.15 * w2 });
    q.pose.head = { ...(q.pose.head ?? {}), yaw: (q.pose.head?.yaw ?? 0) - dir * 14 * w2, nod: (q.pose.head?.nod ?? 0) + 6 * w2 };   // free: she straightens on and looks down at the pile, never still q.pose.root = [q.pose.root[0], q.pose.root[1] - (0.2 + sink) * (1 - w), q.pose.root[2]];
    const inn = 1 - ease((tt / F30 - 9) / 8); if (inn > 0) for (const [S, sd] of [["L", 1], ["R", -1]]) { const h = q.pose.hands?.[S]; if (h?.at) { h.at = lerp3(h.at, [q.pose.root[0] + sd * 0.26, q.pose.root[1] - 0.75, q.pose.root[2] + 0.3], inn); h.elbow = lerp3(h.elbow ?? h.at, [q.pose.root[0] + sd * 0.5, q.pose.root[1] + 0.6, q.pose.root[2] - 0.6], inn); } }
    return q; }, Math.max(0, t), yaw);
  const dst = { ...rs.st, face: o.face ?? "grind", t }, chx = x + (T.head[0] * Math.cos(Y) + T.head[2] * Math.sin(Y)) * k;
  const dAt = { x: atForHead(person, in0.pose, { k, yaw }, [chx, 0], { hunch: 1 }).x, y, k, yaw, on: at.on };
  const pDx = o.pileDx ?? -1.5 * dir, pileX = x + pDx * k, pu = clamp((f - 14) / 6);
  let s = "";
  if (f >= 14) s += skinCloth(crone, "pile", pu, { at: { x: lerp(x, pileX, ease(pu)), y, k }, lining: o.girl, dir: -dir });
  // the brush falls out of the empty sleeve f 12-22 and lands beside the pile with one bounce of 0.3 hh. The shot draws the prop:
  // o.brush = (b) => svg, b = { x, y (px of its grip point), rot (deg), k, f }; PS.last.brush holds the same b (null before f 12).
  let brush = null;
  if (f >= 12) { const bx = x + (o.brushDx ?? pDx - 1.1 * dir) * k, fall = clamp((f - 12) / 6), bn = f > 18 && f < 22 ? 0.3 * Math.sin((Math.PI * (f - 18)) / 4) : 0;
    brush = { x: lerp(chx - dir * 0.5 * k, bx, ease(clamp((f - 12) / 8))), y: y - (2.3 * (1 - fall * fall) + bn + 0.04) * k, rot: -dir * lerp(25, 90, ease(clamp((f - 12) / 7))) + (f > 18 && f < 22 ? -dir * 14 * Math.sin((Math.PI * (f - 18)) / 4) : 0), k, f };
    if (o.brush) s += o.brush(brush); }
  const demonSvg = draw(person, rs.pose, dAt, dst, o.demon ?? {}), keep = last;
  if (f < 0) s += (o.drawSkin ?? drawAny)(crone, cp, { ...at, k });
  else if (u < 1) {
    // under the edge the skin is no rigid figure: from f 4 its shoulders drop 0.3 and the sleeves hang straight down
    const sag = ease((f - 4) / 4);
    for (const [S, sd] of [["L", 1], ["R", -1]]) { const h = cp.hands?.[S], dn = [sd * (CP.sw + 0.1), CP.shoulder - (CP.ua + CP.fa) * 0.97, 0.04]; cp.hands = { ...(cp.hands ?? {}), [S]: { ...(h ?? {}), at: h?.at ? lerp3(h.at, dn, sag) : dn, pose: "open" } }; delete cp.hands[S].px; }
    const sy = 1 - (0.3 / CP.shoulder) * sag, croneSvg = `<g transform="translate(0 ${n(y)}) scale(1 ${n4(sy)}) translate(0 ${n(-y)})">${quiet(() => (o.drawSkin ?? drawAny)(crone, cp, { ...at, k }))}</g>`;
    // the edge: as wide as the garment at that height + 0.1 per side, 3 waves of 0.03, cream rim 0.05, shadow line 0.03 under it
    const hW = (h) => (h > CP.shoulder + 0.25 ? 0.5 : h > CP.hip ? CP.sw + 0.36 : lerp(CP.hw + 0.42, CP.sw + 0.36, clamp(h / CP.hip))) + 0.1, hw = hW(edgeH) * k, gx0 = chx - hw, gx1 = chx + hw, ph = f * 0.5, e = [], N = 48;
    for (let i = 0; i <= N; i++) { const xx = lerp(x0, x1, i / N); e.push([xx, waveY(xx, gx0, gx1, edgeY, k, ph, 0.03)]); }
    const a = uid("wt"), b = uid("wb"), rc = uid("wr"), BIG = 40 * k;
    s += `<clipPath id="${b}"><path d="${pathD([...e, [x1, edgeY + BIG], [x0, edgeY + BIG]])}"/></clipPath><g clip-path="url(#${b})">${croneSvg}</g>`;
    s += `<clipPath id="${a}"><path d="${pathD([[x0, edgeY - BIG], ...e, [x1, edgeY - BIG]])}"/></clipPath><g clip-path="url(#${a})">${demonSvg}</g>`;
    const er = []; for (let i = 0; i <= 24; i++) { const xx = lerp(gx0, gx1, i / 24); er.push([xx, waveY(xx, gx0, gx1, edgeY, k, ph, 0.03)]); }
    s += `<clipPath id="${rc}"><rect x="${n(gx0 - 0.04 * k)}" y="${n(edgeY - k)}" width="${n(gx1 - gx0 + 0.08 * k)}" height="${n(2 * k)}"/></clipPath><g clip-path="url(#${rc})">`
      + `<path d="${smoothD(er.map((p) => [p[0], p[1] + 0.066 * k]), false, 0.4)}" fill="none" stroke="${o.shade ?? "#3a2a24"}" stroke-width="${n(0.03 * k)}"/>`
      + `<path d="${smoothD(er.map((p) => [p[0], p[1] + 0.02 * k]), false, 0.4)}" fill="none" stroke="${INK}" stroke-width="${n(0.05 * k + 2 * Math.max(1, 0.012 * k))}" stroke-linecap="round"/><path d="${smoothD(er.map((p) => [p[0], p[1] + 0.02 * k]), false, 0.4)}" fill="none" stroke="${c.rim}" stroke-width="${n(0.05 * k)}" stroke-linecap="round"/></g>`;
  } else s += demonSvg;
  last = { ...keep, brush };
  return s;
}
// The held skin (shots 1-2): it hangs 0.9 hh to screen-left of her centre line from two hold points 5.6 hh high, so her head (and grin) is fully
// clear of it and her shift and legs show beside it.  const H = PS.skinHold(herAt, { side: -1 | 1, off: 0.9, gripH: 5.6 });
//   svg += skinCloth(girl, "held", t, { at: H.at, gripH: H.gripH, shake });  then her hands on skinLast().L / .R (pose.hands[S].px).
export const skinHold = (at, o = {}) => ({ at: { x: (at.x ?? 0) + (o.side ?? -1) * (o.off ?? 0.9) * (at.k ?? 100), y: at.y ?? 0, k: at.k ?? 100 }, gripH: o.gripH ?? 5.6, flop: o.side ?? -1 });

// ---------------------------------------------------------------- smoke (fx) and shadows
// Fix pass 11 Dec (Sol 28, 29): the round lobes + light crescents + curls read as lettuce. Now 9 FLAT banks in 3 layers (dark back, mid, light
// front): a flat foot on the floor line, a scalloped top whose humps travel (= it rolls), one fill each, no outline, no inner mark, alpha falling.
const smokeStream = (o = {}) => ({ at: o.streamAt ?? 14 * F30, dur: o.streamDur ?? 30 * F30, gulps: o.gulps ?? [0.15, 0.5, 0.85] });
export const smokeDur = (o = {}) => (o.to ? smokeStream(o).at + smokeStream(o).dur : Infinity);
// the 3 times (s on the burst clock) a gulp of smoke goes into the gourd's mouth: the slice jumps the gourd at each
export const smokeGulps = (o = {}) => { const S = smokeStream(o); return S.gulps.map((g) => S.at + g); };
// layer (0 back .. 2 front), x (hh from the cloud centre), width, height (hh), humps, roll speed (x 1.2 hh/s)
const BANKS = [[0, -0.95, 1.9, 1.3, 3, 0.55], [0, 0.1, 2.2, 1.55, 4, 0.6], [0, 1.05, 1.8, 1.2, 3, 0.5],
  [1, -1.35, 1.7, 0.92, 3, 0.85], [1, -0.2, 2.0, 1.08, 4, 0.9], [1, 0.85, 1.8, 0.88, 3, 0.8],
  [2, -0.7, 1.4, 0.5, 3, 1.2], [2, 0.5, 1.6, 0.58, 3, 1.25], [2, 1.5, 1.2, 0.44, 2, 1.15]];
function bankD(cx, fy, w, h, humps, ph, seed) {
  // round billows: each hump a half circle (as high as half its width at most) on a low dome; sharp valleys, no points
  const N = 14 * humps, pts = [[cx + w / 2, fy], [cx - w / 2, fy]], amp = Math.min(0.55 * h, (0.5 * w) / humps);
  for (let i = 0; i <= N; i++) { const u = i / N, q = u * humps + ph, fr = q - Math.floor(q), env = Math.pow(Math.sin(Math.PI * u), 0.5), semi = Math.sqrt(Math.max(0, 1 - (2 * fr - 1) ** 2));
    pts.push([cx + (u - 0.5) * w, fy - env * (h - amp + amp * (0.7 + 0.3 * hash(Math.floor(q), seed)) * semi)]); }
  return pathD(pts);
}
// green-grey (director, fix pass): the DESIGN greens pulled 40 % to a cool grey, so the cloud never reads as leaves
const smokeCols = (c) => [mix(c.smoke2, "#6f7780", 0.4), mix(c.smoke1, "#9aa3a6", 0.4), mix(c.smoke3, "#c3cac8", 0.4)];
export function smokeBurst(person, pose, t, at, o = {}) {
  if (t < 0) return ""; const k = at.k ?? 100, f = t / F30, c = person.colours, dir = o.dir ?? 1, st = o.st ?? {}, x = at.x ?? 0, y = at.y ?? 0;
  const u = clamp(f / 8), SS = smokeStream(o), sT = o.to ? t - SS.at : -1, su = clamp(sT / SS.dur);
  if (o.to && su >= 1) { last = { smoke: { mouth: o.to, cloud: null, area: 0, su: 1, gulp: 0 } }; return ""; }
  const hd = quiet(() => headXY(person, pose, at, st)), top = Math.min(hd[1] - 0.9 * k, y - 1.2 * k), cx0 = (hd[0] + x) / 2, x0 = Math.min(hd[0], x) - 1.6 * k, x1 = Math.max(hd[0], x) + 1.6 * k;
  // the cloud: low on the floor line, the leading edge runs 1.2 hh/s (centre 0.6 + half width 0.6), the height falls, alpha falls
  const tc = o.to ? Math.min(t, SS.at) : t, tr = Math.min(tc, 2.5), E = o.to ? Math.min(1.15, 1 + 0.32 * tr) : 1 + 0.32 * tr, [FW, FH] = o.frame ?? [1080, 1920], flat = 1 - 0.3 * clamp(tc / 2), pop = ease(clamp((f - 1) / 6)) * (1 + 0.22 * Math.sin(Math.PI * clamp((f - 4) / 10)));
  const kc = o.to ? o.cloudK ?? Math.max(k, 0.13 * FW) : k, half = 1.9 * E * kc + 20, inX = (v) => (FW > 2 * half ? clamp(v, half, FW - half) : FW / 2);
  let cx = inX(cx0 + 0.6 * k * Math.max(0, tr - 4 * F30) * dir), fy = y, area = 1, op = lerp(0.96, 0.42, clamp((t - 10 * F30) / 1.6)) * (o.op ?? 1);
  if (o.to) {
    // into the gourd: the cloud SITS IN FRAME (o.cloud [x, y] px = its floor centre; default its own place pulled inside o.frame), then
    // shrinks into the mouth in 3 gulps (area 1 -> 2/3 -> 1/3 -> 0), each one a bulge that runs up the stream
    if (o.cloud) [cx, fy] = o.cloud; else fy = clamp(fy, 1.8 * kc, FH - 0.1 * kc);
    area = sT <= 0 ? 1 : Math.max(0, 1 - SS.gulps.reduce((p, g) => p + ease((sT - (g - 0.25)) / 0.25), 0) / SS.gulps.length); op = Math.max(op, 0.8 * (o.op ?? 1));
  }
  const lin = Math.sqrt(area), cols = smokeCols(c), banks = BANKS.map(([ly, bx, bw, bh, humps, sp], i) => ({ i, ly, humps, x: cx + bx * E * kc * lin,
    w: bw * (0.75 + 0.25 * E) * kc * lin * pop, h: bh * flat * kc * lin * pop * (1 + 0.05 * Math.sin(f * 0.4 + i * 1.9)), ph: -dir * sp * 1.2 * t * (humps / bw) + i * 0.37 }));
  let s = "";
  // f 0-8: the silhouette breaks along 8 cuts into 9 pieces; each drifts to its bank and shrinks away while the bank grows out of the floor
  if (u < 1) {
    const sid = uid("sm"), wide0 = x1 - x0 > y - top, eu = ease(u);
    s += `<defs><g id="${sid}">${draw(person, pose, at, { ...st, sil: c.smoke2 }, { silent: true })}</g></defs>`;
    const order = banks.slice().sort((p, q) => (wide0 ? p.x - q.x : q.h - p.h));   // piece j (along the long side) goes to the j-th bank that way
    for (let j = 0; j < 9; j++) {
      const a0 = j / 9, a1 = (j + 1) / 9, sk = (q) => (q % 2 ? 1 : -1) * 0.16, cid = uid("sc"); let pts, cen;
      if (wide0) { const W = x1 - x0, hh = y - top + 0.4 * k, xa = x0 + a0 * W, xb = x0 + a1 * W; pts = [[xa - sk(j) * hh, top - 0.2 * k], [xb - sk(j + 1) * hh, top - 0.2 * k], [xb + sk(j + 1) * hh, y + 0.2 * k], [xa + sk(j) * hh, y + 0.2 * k]]; cen = [(xa + xb) / 2, (top + y) / 2 + 0.3 * k]; }
      else { const Hh = y - top, ww = x1 - x0, ya = top + a0 * Hh, yb = top + a1 * Hh; pts = [[x0, ya - sk(j) * ww], [x1, ya + sk(j) * ww], [x1, yb + sk(j + 1) * ww], [x0, yb - sk(j + 1) * ww]]; cen = [cx0, (ya + yb) / 2]; }
      const b = order[j], dx = (b.x - cen[0]) * eu, dy = (fy - 0.4 * BANKS[b.i][3] * kc - cen[1]) * eu, sc = 1 - eu * eu;
      s += `<clipPath id="${cid}"><path d="${pathD(pts)}"/></clipPath><g transform="translate(${n(cen[0] + dx)} ${n(cen[1] + dy)}) rotate(${n((b.i % 2 ? -1 : 1) * 6 * f)}) scale(${n4(sc)}) translate(${n(-cen[0])} ${n(-cen[1])})"><g clip-path="url(#${cid})"><use href="#${sid}"/></g></g>`;
    }
  }
  // the burst (f 1-12): 7 flat round puffs shoot out of the body over the upper half circle, shrink and thin away
  if (f >= 1 && f < 12) { const bu = (f - 1) / 11, R = lerp(0.4, 2.2, 1 - (1 - bu) ** 2) * k, bo = 0.9 * (1 - bu * bu) * (o.op ?? 1), bc = [cx0, (top + y) / 2 + 0.25 * k];
    for (let j = 0; j < 7; j++) { const a = Math.PI * (0.05 + 0.9 * (j + 0.5 * hash(j, 71)) / 6.5), r1 = R * (0.75 + 0.45 * hash(j, 72)), rr = lerp(0.34, 0.12, bu) * k * (0.8 + 0.4 * hash(j, 73));
      s += `<circle cx="${n(bc[0] + Math.cos(a) * r1)}" cy="${n(Math.min(fy - rr, bc[1] - Math.sin(a) * r1 * 0.8))}" r="${n(rr)}" fill="${cols[1 + (j % 2)]}" fill-opacity="${n4(bo)}"/>`; } }
  const bankSvg = () => banks.map((b) => (b.h > 1 && b.w > 2 ? `<path d="${bankD(b.x, fy, b.w, b.h, b.humps, b.ph, 60 + b.i)}" fill="${cols[b.ly]}" fill-opacity="${n4(lerp(op, 1, 0.12 * b.ly))}"/>` : "")).join("");
  if (!o.to) { last = { smoke: { mouth: null, cloud: [cx, fy], area: 1, su: 0, gulp: 0 } }; return s + bankSvg(); }
  // the stream into o.to: one ribbon from the cloud's top into the mouth from above, 2 S-bends (amplitude 0.22 -> 0.03), 0.5 -> 0.06 wide
  const g0 = SS.gulps[0] ?? 0.15, gN = SS.gulps.at(-1) ?? 0.85, A = [cx, fy - 0.75 * kc * lin], Z = o.to, C = [lerp(Z[0], A[0], 0.3), Math.min(A[1], Z[1]) - 1.0 * kc];
  const bz = (v) => { const w = 1 - v; return [w * w * A[0] + 2 * w * v * C[0] + v * v * Z[0], w * w * A[1] + 2 * w * v * C[1] + v * v * Z[1]]; };
  const sP = (v) => { const p = bz(v), q = bz(Math.min(1, v + 0.01)), r = bz(Math.max(0, v - 0.01)), tx = q[0] - r[0], ty = q[1] - r[1], m = Math.hypot(tx, ty) || 1, amp = lerp(0.22, 0.03, v) * kc * Math.sin(v * 4 * Math.PI - sT * 6) * clamp(v * 6) * clamp((1 - v) * 8); return [p[0] - (ty / m) * amp, p[1] + (tx / m) * amp]; };
  const head = sT <= 0 ? 0 : ease(clamp(sT / Math.max(F30, g0 - F30))), tail = ease(clamp((sT - gN) / Math.max(F30, SS.dur - gN))), gulp = sT <= 0 ? 0 : Math.max(0, ...SS.gulps.map((g) => Math.exp(-(((sT - g) / 0.07) ** 2))));
  s += bankSvg();
  if (head > tail + 0.01) {
    const N = 48, ax = [], wd = [];
    for (let i = 0; i <= N; i++) { const v = lerp(tail, head, i / N), bulge = SS.gulps.reduce((p, g) => p + Math.exp(-(((v - (1 - (g - sT) / 0.2)) / 0.09) ** 2)), 0);
      ax.push(sP(v)); wd.push(lerp(0.5, 0.06, v) * kc * (1 + 0.9 * Math.min(1, bulge)) * (i === 0 ? 0.5 : 1) * (0.55 + 0.45 * Math.max(lin, 1 - tail))); }
    // a flat trail: the dark ribbon gets a billowed edge from round puffs that run to the mouth, one smooth mid core on top; not a hose, no beads
    const M = 30, wAt = (q) => wd[Math.round(clamp(q) * N)], pAt = (q) => ax[Math.round(clamp(q) * N)]; let lo = "";
    for (let j = 0; j < M; j++) { const q = (((j + sT * 14) / M) % 1 + 1) % 1, p = pAt(q), r = 0.6 * wAt(q) * (0.8 + 0.45 * hash(j, 77)) * clamp(q * 10 + 0.4), sd = (j % 2 ? 1 : -1) * 0.22 * wAt(q);
      const p2 = pAt(q + 0.02), tx = p2[0] - p[0], ty = p2[1] - p[1], m = Math.hypot(tx, ty) || 1;
      lo += `<circle cx="${n(p[0] - (ty / m) * sd)}" cy="${n(p[1] + (tx / m) * sd)}" r="${n(r)}" fill="${cols[0]}"/>`; }
    s += `<path d="${smoothD(ribbon(ax, wd.map((w) => w * 0.8)), true, 0.3)}" fill="${cols[0]}"/>` + lo + `<path d="${smoothD(ribbon(ax, wd.map((w) => w * 0.5)), true, 0.3)}" fill="${cols[1]}"/>`;
  }
  last = { smoke: { mouth: Z, cloud: [cx, fy], area, su, gulp } };
  return s;
}
// The shadow is drawn for the paper: muzzle 0.12 proud of the brow line, the mouth a real notch 0.22 open with 5 + 4 teeth (0.08 x 0.12) standing
// in it, crown spikes 0.20-0.30, the 14 strands fanned apart, the hands held 0.3 off the thighs (o.hands: false = the pose's own), lobes spread 25 deg.
export function shadow(person, pose, at, st = {}, o = {}) {
  const col = o.col ?? "#1b1838", p = o.hands === false ? pose : { ...pose, hands: Object.fromEntries(Object.entries(pose.hands ?? {}).map(([S, h]) => [S, Array.isArray(h?.at) ? { ...h, at: [h.at[0], h.at[1] + 0.12, h.at[2] + 0.42], spread: 25 } : h])) };
  return `<g opacity="${o.op ?? 0.85}">${draw(person, p, at, { hunch: 0.6, ...st, sil: col }, { silent: o.silent })}</g>`;
}
// Any stock person as one fill. Her skirt is closed to 0.15 hh above the floor and the feet show at most 0.25 past its hem (o.skirt: false = the
// bare outline), so she reads as a slim robed girl, a different class of shape from the demon.
export function girlShadow(girl, pose, at, o = {}) {
  const col = o.col ?? "#1b1838", f = () => (o.draw ?? drawAny)(girl, pose, at), svg = o.silent ? quiet(f) : f(), k = at.k ?? 100;
  let body = silOf(svg, col);
  if (o.skirt !== false) {
    const Rg = quiet(() => girl.fig.solve(pose, { ...at, k })), hL = P2(Rg.P.hipL), hR = P2(Rg.P.hipR), aL = P2(Rg.P.ankleL), aR = P2(Rg.P.ankleR), fy = at.y ?? 0, hemY = fy - 0.15 * k;
    const x0 = Math.min(aL[0], aR[0], hL[0], hR[0]) - 0.3 * k, x1 = Math.max(aL[0], aR[0], hL[0], hR[0]) + 0.3 * k, hy = Math.min(hL[1], hR[1]) - 0.3 * k, hx0 = Math.min(hL[0], hR[0]) - 0.2 * k, hx1 = Math.max(hL[0], hR[0]) + 0.2 * k, id = uid("gs"), B = 40 * k;
    body = `<clipPath id="${id}"><rect x="${n(x0 - B)}" y="${n(hemY - B)}" width="${n(x1 - x0 + 2 * B)}" height="${n(B)}"/><rect x="${n(x0 - 0.25 * k)}" y="${n(hemY - 1)}" width="${n(x1 - x0 + 0.5 * k)}" height="${n(B)}"/></clipPath><g clip-path="url(#${id})">${body}</g>`
      + `<path d="${smoothD([[hx0, hy], [hx1, hy], [lerp(hx1, x1, 0.6), lerp(hy, hemY, 0.5)], [x1, hemY], [x0, hemY], [lerp(hx0, x0, 0.6), lerp(hy, hemY, 0.5)]], true, 0.15)}" fill="${col}"/>`;
  }
  return `<g opacity="${o.op ?? 0.85}">${body}</g>`;
}
