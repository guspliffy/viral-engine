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
// pose extras (beside the kit pose): hands[S].flat 0..1 (the hand lies flat on the floor), hands[S].front (a far hand drawn over the body),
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
//   PS.slideOff(her, crone, t, at, o) -> svg   shot 28 from the sword's landing + 4 f (t 0 = wipe start): 0-10 f the edge runs head to floor,
//        the demon ABOVE it rising out of her hunch (+0.6 hh), the crone below it; the skin falls behind her like a coat off the shoulders
//        (a cream silk cuff hangs inside out under the edge and grows) and settles as the pile 10-16 f (skinCloth "pile", sliding to 1.5 hh
//        behind her). t < 0 = the crone whole. crone = ANY stock person; at = the crone's at; her arms stay inside the skin until f 7.
//        o = { pose (crone pose), drawSkin (as drawGirl), f, face ("grind"), pileDx (hh, default -1.5 x facing), girl: stock person for the lining face }.
//        Returns the svg; PS.last is the demon's.
//   PS.wipe(topSvg, botSvg, edgeY px, [x0, x1] px, k, o) -> svg   the bare clip edge: topSvg above, botSvg below, rim on the edge
//        (o = { ph: wave phase rad, bow: hh the middle hangs, rim: false to hide, yMin, yMax: px limits of the lower figure's window }).
//   PS.smokeBurst(her, pose, t, at, o) -> svg   fx. 0-8 f her silhouette (o.st) breaks into 9 flat shapes (#5f8a66 / #3f5f4f / #8db07a), which
//        roll 1.2 hh/s along the floor (o.dir 1 = screen right). With o.to = [x, y] px and o.streamAt (s, default 14 f): one stream into that
//        point, 0.5 -> 0.06 hh wide, 30 f; nothing is left after streamAt + 30 f. PS.smokeDur(o) -> s. No limb logs.
//   PS.shadow(her, pose, at, st, { col "#1b1838", op 0.85 }) -> svg   her REAL pose as one fill (hair spikes, lobes and nail-tips stay in the
//        outline; in profile 3 + 3 saw teeth stand out of the mouth line so the grind reads). Give it to paperShadow; scale by at.k (1.0 on the door, 1.15 on the screen). Logs limbs (o.silent: true = none).
//   PS.girlShadow(person, pose, at, { col, op, draw }) -> svg     any stock person as one fill (the girl with her two loops + pin).
//   PS.faceMix(a, b, u) -> st.face blend;  PS.lag(f, t, yaw, P) -> the move f(t) with st.lag filled;  PS.blinkAt(t)
//   PS.headXY(her, pose, at, st) -> [x, y] px of the head centre (no draw); PS.atForHead(her, pose, at, [cx, cy], st) -> the `at` that puts it there.
// Size (hh): H 7.0 (head centre 6.5, neck 5.8, shoulder 5.5, hip 3.5, knee 1.9); head 1.0 high, 0.70 wide at the cheekbones, chin 0.22; ears 0.16 out;
//   eye 0.19 x 0.085 at +-0.18; arms 1.5 + 1.4 + hand 0.8 (tips at the knee); hair to 1.9 above the floor (4.6 below the head centre), mass 1.9 wide;
//   belt at 3.6; hem 9 torn points between 1.0 and 1.7. Rest (hunch 0.35) she stands ~6.8 high. All fours: 2.5 high, 4.2 long.
//   Phone sizes: face-state shots k >= 470 (head 330 px wide), shots 3 and 5 k >= 890 (620 px); whole figure 700 px = k 100.
// Hands: thumb + 3 pointed lobes, one dark nail-tip each. Feet: 3 blunt lobes, dark tips. No toes, no red anywhere on her.
// Layers far to near: far arm, back hair, legs + feet, o.under, hem, neck, shift + belt, head (skin, ears, face), cap + crown spikes, front hair
//   (the face is never covered: centre gap 0.5), near arm, o.over. Back views: the hair covers head and back.
// Logs: arms, hands, legs, feet through folkFigure (stock limb code), one head (logHead, 0.70 wide) per draw. Deterministic: hashes only.
// Gates (proof/creature-board.mjs, --every 0.1): clean except speed pops at the DESIGN timings (drop 18 f, lunge 12 f, wipe at k 890), ARM_RATIO
//   in skinWipe (upper arms foreshortened toward the camera, declared `fore`), KNEE_BACK / FOOT_OFF on all fours (level trunk: the checks'
//   "forward" points at the floor; the hands carry her), FACE_CROSS where an arm is hidden inside the skin.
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
const F30 = 1 / 30;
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

// ---------------------------------------------------------------- hair: 7 strands per side + 5 back shapes, hung along gravity
const STRANDS = [];
for (const sd of [-1, 1]) for (let i = 0; i < 7; i++) STRANDS.push({ phi: sd * (72 + i * 13), len: 3.1 + 1.5 * hash(i, sd + 2), w: 0.16 + 0.07 * hash(i, sd + 5), top: -0.4 + 0.04 * hash(i, sd + 7), spread: 0.5 + 0.18 * hash(i, sd + 9), chev: i === 0 || i === 2, ph: 6.28 * hash(i, sd + 11), id: i + (sd > 0 ? 7 : 0) });
for (let j = 0; j < 5; j++) STRANDS.push({ phi: 180 + (j - 2) * 14, len: 3.9 + 0.7 * hash(j, 31), w: 0.36, top: -0.36, spread: 0.28, chev: j === 1 || j === 3, ph: 6.28 * hash(j, 33), id: 14 + j, backShape: true });
for (let j = 0; j < 8; j++) { const sd = j % 2 ? 1 : -1; STRANDS.push({ phi: sd * (84 + 9 * j), len: 1.6 + 2.2 * hash(j, 61), w: 0.05, top: -0.3, spread: 0.75 + 0.35 * hash(j, 62), chev: false, ph: 6.28 * hash(j, 63), id: 19 + j, fly: true }); }
function ribbon(axis, widths) {
  const L = [], Rr = [];
  for (let i = 0; i < axis.length; i++) {
    const a = axis[Math.max(0, i - 1)], b = axis[Math.min(axis.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1, nx = -dy / m, ny = dx / m, w = widths[i] / 2;
    L.push([axis[i][0] + nx * w, axis[i][1] + ny * w]); Rr.push([axis[i][0] - nx * w, axis[i][1] - ny * w]);
  }
  return L.concat(Rr.reverse());
}
function strandList(F, st, floorY, win) {
  const k = F.k, lag = st.lag ?? [0, 0], sw = st.t != null ? st.t * 2.1 : st.sway ?? 0, back = [], front = [];
  for (const sp of STRANDS) {
    const A = (F.yaw + sp.phi) * D2R, sA = Math.sin(A), cA = Math.cos(A), N = 6, axis = [];
    for (let j = 0; j <= N; j++) {
      const v = j / N;
      let x = sA * (0.2 + 0.13 * clamp(v * 8) + sp.spread * Math.pow(v, 0.55)) + (sp.backShape ? -0.1 * F.s * v : 0) + lag[0] * v * v + 0.06 * Math.sin(sw + sp.ph) * v * v + 0.05 * Math.sin(v * 8 + sp.ph) * clamp(v * 3), y = sp.top + (sp.len - sp.top) * v + lag[1] * v * v;
      // the face stays free: at head level a strand never enters the face window
      if (win && sp.fly && y > -0.36 && y < 0.62 && x > win[0] - 0.05 && x < win[1] + 0.05) { axis.length = 0; break; }
      if (win && !sp.fly && y > -0.36 && y < 0.62) { const h = sp.w * 0.42, lo = win[0] - h, hi = win[1] + h; if (x > lo && x < hi) x = (x - lo < hi - x && lo > -0.6) || hi > 0.6 ? lo : hi; }
      let px = F.x + x * k, py = F.y + y * k;
      if (py > floorY - 0.04 * k) { const ex = py - (floorY - 0.04 * k); py = floorY - (0.04 + 0.03 * hash(sp.id, 3)) * k; px += (Math.abs(lag[0]) > 0.05 ? sgn(lag[0]) : sgn(sA || hash(sp.id, 4) - 0.5)) * ex * 0.85; }
      axis.push([px, py]);
    }
    if (axis.length < N + 1) continue;
    const w = sp.w * k, it = { axis, widths: [w * 0.5, w * 0.95, w * 1.05, w, w * 0.8, w * 0.45, w * 0.03], chev: sp.chev, z: cA, id: sp.id };
    it.pts = ribbon(axis, it.widths); it.d = smoothD(it.pts, true, 0.25);
    (cA < -0.25 ? back : front).push(it);
  }
  back.sort((a, b) => a.z - b.z); front.sort((a, b) => a.z - b.z);
  return { back, front };
}
const hairInk = (k) => Math.max(1.2, 0.02 * k);
const strandInk = (list, k) => list.map((it) => `<path d="${it.d}" fill="none" stroke="${INK}" stroke-width="${n(2 * hairInk(k))}" stroke-linejoin="round"/>`).join("");
function strandFill(list, k, c) {
  let s = "";
  for (const it of list) {
    s += `<path d="${it.d}" fill="${it.id % 3 === 1 ? c.hairS : c.hair}"/>`;
    if (k < 45) continue;
    const ax = it.axis, at = (v) => { const f = v * (ax.length - 1), i = Math.min(ax.length - 2, Math.floor(f)); return [lerp2(ax[i], ax[i + 1], f - i), [ax[i + 1][0] - ax[i][0], ax[i + 1][1] - ax[i][1]]]; };
    if (it.chev) {   // chevron rows: V marks down the lock
      let d = ""; const w = it.widths[2] * 0.36;
      for (let v = 0.14; v < 0.8; v += 0.058) { const [p, t] = at(v), m = Math.hypot(t[0], t[1]) || 1, u = [t[0] / m, t[1] / m], q = [-u[1], u[0]], dn = 0.075 * k;
        d += `M${n(p[0] + q[0] * w - u[0] * dn)},${n(p[1] + q[1] * w - u[1] * dn)}L${n(p[0])},${n(p[1])}L${n(p[0] - q[0] * w - u[0] * dn)},${n(p[1] - q[1] * w - u[1] * dn)}`; }
      s += `<path d="${d}" fill="none" stroke="${c.chev}" stroke-width="${n(Math.max(1, 0.03 * k))}" stroke-linejoin="miter"/>`;
    } else if (it.id % 2 === 0) s += line([at(0.1)[0], at(0.3)[0], at(0.5)[0], at(0.68)[0]], c.sheen, Math.max(0.8, 0.014 * k), { smooth: true });
  }
  return s;
}
// the cap: the skull's hair with 9 crown spikes; win = the face window it leaves free (null: back view, all hair)
function capPts(F, win) {
  const pts = [], N = 36, RX = F.rx * 1.12, RY = 1.05 * F.ry * 1.1, xb = win ? win[1] : 9, xa = win ? win[0] : -9, side = 0.16;
  const sp = Array.from({ length: 9 }, (_, i) => ({ a: Math.PI * (1.14 + 0.72 * (i / 8)), h: 0.12 + 0.08 * hash(i, 21) }));
  const top = [];
  for (let i = 0; i <= N; i++) { const a = Math.PI + (i / N) * Math.PI; top.push({ a, r: 1 }); }
  sp.forEach((q, i) => top.push({ a: q.a + 0.07 * (hash(i, 23) - 0.5), r: 1 + (q.h * 1.5) / RY }, { a: q.a - 0.1, r: 1 }, { a: q.a + 0.1, r: 1 }));
  top.sort((p, q) => p.a - q.a);
  pts.push([-RX * 1.0, side]);
  for (const q of top) pts.push([RX * Math.cos(q.a) * (q.r > 1 ? 1 + (q.r - 1) * 0.9 : 1) - 0.03 * F.s, RY * Math.sin(q.a) * q.r]);
  pts.push([RX, side]);
  if (!win) { pts.push([RX * 0.8, 0.42], [0.3, 0.56], [0, 0.6], [-0.3, 0.56], [-RX * 0.8, 0.42]); return pts; }
  // the hairline: down the temple, a widow's peak in the middle of the window
  const a = Math.max(xa, -RX), b = Math.min(xb, RX), m = (Math.max(xa, -0.3) + Math.min(xb, 0.3)) / 2;
  const hl = [[b, side], [b, -0.16], [b - 0.07, -0.3], [lerp(b, m, 0.55), -0.345], [m, -0.27], [lerp(a, m, 0.55), -0.345], [a + 0.07, -0.3], [a, -0.16], [a, side]];
  return pts.map((p) => [clamp(p[0], xa > -RX ? -RX : -RX, 9), p[1]]).map((p) => (p[0] > b && xb < RX ? [b, p[1]] : p[0] < a && xa > -RX ? [a, p[1]] : p)).concat(hl);
}

// ---------------------------------------------------------------- hands (thumb + 3 pointed lobes) and feet (3 blunt lobes)
function claw(el, wr, size, hp, ts, k, c, ang = null, lenK = 1) {
  const a = ang ?? Math.atan2(wr[1] - el[1], wr[0] - el[0]), co = Math.cos(a), si = Math.sin(a), grip = hp === "grip" || hp === "hold" || hp === "pinch" || hp === "point";
  const g = (grip ? 0.72 : 1) * lenK, L = size * 0.88, W = size * 0.3, cu = grip ? 0.3 * W : 0;
  const loc = (u, v) => [wr[0] + co * u - si * v * ts, wr[1] + si * u + co * v * ts];
  const tips = [loc(0.86 * L * g, -0.6 * W + cu), loc(1.0 * L * g, -0.04 * W + cu), loc(0.9 * L * g, 0.5 * W + cu)], th = loc(0.62 * L * (grip ? 0.85 : 1), 1.12 * W);
  const notch = [loc(0.5 * L * g, -0.24 * W), loc(0.52 * L * g, 0.16 * W)], pts = [loc(-0.05 * L, -0.42 * W), loc(0.3 * L, -0.52 * W), loc(0.5 * L * g, -0.6 * W), tips[0], notch[0], tips[1], notch[1], tips[2],
    loc(0.44 * L * g, 0.52 * W), loc(0.4 * L, 0.74 * W), th, loc(0.2 * L, 0.56 * W), loc(-0.05 * L, 0.42 * W)];
  const d = smoothD(pts, true, 0.12), hw = Math.max(1.5, 0.02 * k);
  let fill = shape(d, pts, c.skin, c.skinS, k, { ink: false, band: 0.35 });
  const nail = (T, B, len) => { const m = Math.hypot(B[0] - T[0], B[1] - T[1]) || 1, r = Math.min(0.6, (len * k) / m), q = lerp2(T, B, r), px = -(B[1] - T[1]) / m, py = (B[0] - T[0]) / m, w = 0.028 * k; return `<path d="M${n(T[0])},${n(T[1])}L${n(q[0] + px * w)},${n(q[1] + py * w)}L${n(q[0] - px * w)},${n(q[1] - py * w)}Z" fill="${c.nail}"/>`; };
  const bases = [loc(0.5 * L * g, -0.42 * W), loc(0.5 * L * g, -0.04 * W), loc(0.5 * L * g, 0.34 * W)];
  tips.forEach((T, i) => { fill += nail(T, bases[i], 0.1); });
  fill += nail(th, loc(0.3 * L, 0.65 * W), 0.08);
  if (k >= 60) for (const b of bases) fill += ellipse(lerp2(b, loc(0.3 * L, 0), 0.25), 0.03 * k, 0.022 * k, c.light, { op: 0.7 });
  return { ink: `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${n(2 * hw)}" stroke-linejoin="round"/>`, fill, tip: tips[1], grip: loc(0.5 * L, 0), ang: a };
}
function armDraw(ctx, S, o) {
  const { R, k, P, c, pose } = ctx, sh = P2(R.P["shoulder" + S]), el = P2(R.P["elbow" + S]), wr = P2(R.P["wrist" + S]), aw = P.armW * k, h = pose.hands?.[S] ?? {};
  const ts = (S === "L" ? 1 : -1) * (Math.cos(R.Y * D2R) >= 0 ? 1 : -1), sY = Math.sin(R.Y * D2R);
  // a hand flat on the floor lies along the floor toward where she faces (h.flat), foreshortened front-on
  const flat = h.flat ? clamp(h.flat === true ? 1 : h.flat) : 0, fa0 = Math.atan2(wr[1] - el[1], wr[0] - el[0]);
  let ang = null, lenK = 1;
  if (flat) { const ta = Math.atan2(0.1 + 0.5 * (1 - Math.abs(sY)), sY || 0.001), d = Math.atan2(Math.sin(ta - fa0), Math.cos(ta - fa0)); ang = fa0 + d * flat; lenK = lerp(1, lerp(0.62, 1, Math.abs(sY)), flat); }
  const cl = claw(el, wr, P.hand * k, h.pose ?? "open", ts, k, c, ang, lenK);
  const tb = { axis: [sh, el, wr], widths: [aw * 1.0, aw * 0.86, aw * 0.62] }, d = smoothD(tubeOutline(tb.axis, tb.widths), true, 0.2);
  let s = cl.ink + `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${n(2 * inkW(k))}" stroke-linejoin="round"/>` + cl.fill + `<path d="${d}" fill="${c.skin}"/>` + tubeShade(tb.axis, tb.widths, c.skinS);
  if (k >= 60) s += ellipse(el, aw * 0.2, aw * 0.2, c.light, { op: 0.6 });
  ctx.hands[S] = { wrist: wr, ang: cl.ang, k, grip: cl.grip, tip: cl.tip };
  if (h.lay2d || flat) { const HL = globalThis.__HANDLOG, own = `${ctx.owner}.${S}`; if (Array.isArray(HL)) for (let i = HL.length - 1; i >= 0; i--) if (HL[i].owner === own) { Object.assign(HL[i], { tip: cl.tip, grip: cl.grip }); break; } }
  return s + (o.held?.[S] ? o.held[S](ctx.hands[S]) : "");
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

// ---------------------------------------------------------------- the shift: sleeveless, V neck, rope belt + 2 tails, 9 torn hem points
function shiftSvg(ctx, st) {
  const { R, k, P, B, c, F } = ctx, fw = B.fw, bp = (d, W, D, sg, sh = 0) => B.at(d, sh * fw + sg * B.wid(W, D)), back = F.back, as = Math.abs(Math.sin(R.Y * D2R));
  // skin yoke (bare shoulders), then the shift over it
  const yoke = B.rows([[0.0, 0.09, 0.09], [0.16, 0.3, 0.13], [0.3, 0.5, 0.17], [0.55, 0.44, 0.2, 0.03], [0.9, 0.36, 0.2]], 0);
  let top = poly(yoke, c.skin, c.skinS, k);
  const body = [bp(0.24, 0.2, 0.15, 1), bp(0.36, 0.36, 0.17, 1), bp(0.62, 0.42, 0.2, 1, 0.04), bp(1.2, 0.33, 0.19, 1, 0.03), bp(1.75, 0.28, 0.17, 1), bp(2.2, 0.3, 0.18, 1), bp(2.45, 0.35, 0.2, 1),
    bp(2.45, 0.35, 0.2, -1), bp(2.2, 0.3, 0.18, -1), bp(1.75, 0.28, 0.17, -1), bp(1.2, 0.33, 0.19, -1, 0.03), bp(0.62, 0.42, 0.2, -1, 0.04), bp(0.36, 0.36, 0.17, -1), bp(0.24, 0.2, 0.15, -1)];
  if (!back && as < 0.8) body.push(B.at(0.24, -0.13 * (1 - as) + fw * 0.1), B.at(0.62, fw * 0.16), B.at(0.24, 0.13 * (1 - as) + fw * 0.1));   // the V, 0.3+ below the neck
  top += poly(body, c.shift, c.shiftS, k, { tension: 0.12 });
  if (k >= 50) {
    if (!back && as < 0.8) top += line([B.at(0.12, -0.2 + fw * 0.05), B.at(0.17, -0.07 + fw * 0.08)], c.skinS, lineW(k)) + line([B.at(0.12, 0.2 + fw * 0.05), B.at(0.17, 0.07 + fw * 0.08)], c.skinS, lineW(k));
    top += line([bp(0.8, 0.2, 0.1, -1), bp(1.5, 0.14, 0.08, -1), bp(2.05, 0.18, 0.1, -1)], c.shiftS, lineW(k), { smooth: true }) + line([bp(0.9, 0.16, 0.1, 1), bp(1.6, 0.1, 0.06, 1)], c.shiftS, lineW(k), { smooth: true });
  }
  // the hem follows the legs: 9 torn points 1.8 .. 2.5 hh below the hips (1.7 .. 1.0 above the floor standing)
  const leg = (S) => { const a = P2(R.P["hip" + S]), b = P2(R.P["knee" + S]), e = P2(R.P["ankle" + S]), l1 = P.thigh * k; return (d) => (d * k <= l1 ? lerp2(a, b, (d * k) / l1) : lerp2(b, e, clamp((d * k - l1) / (P.shin * k)))); };
  const [lo, hi] = R.P.kneeL[0] + R.P.ankleL[0] <= R.P.kneeR[0] + R.P.ankleR[0] ? [leg("L"), leg("R")] : [leg("R"), leg("L")];
  const m = (0.2 + 0.1 * as) * k, sw = (st.hem ?? 0) * k, hem = [], TIP = [2.42, 1.95, 2.3, 1.82, 2.5, 1.9, 2.36, 1.84, 2.45];
  const hp = (u, d) => { const a = lo(d), b = hi(d), q = lerp2(a, b, u), f = clamp(d / 2.5); return [q[0] + (u - 0.5) * 2 * m * (0.5 + 0.5 * f) + sw * f * f, q[1]]; };
  for (let i = 0; i < 9; i++) { hem.push(hp(i / 8, TIP[i])); if (i < 8) hem.push(hp((i + 0.5) / 8, Math.min(TIP[i], TIP[i + 1]) - 0.3 - 0.16 * hash(i, 41))); }
  const sk = [bp(2.1, 0.3, 0.18, -1), bp(2.45, 0.36, 0.21, -1), hp(0, 1.0), ...hem, hp(1, 1.0), bp(2.45, 0.36, 0.21, 1), bp(2.1, 0.3, 0.18, 1)];
  let skirt = poly(sk, c.shift, c.shiftS, k, { smooth: false, band: 0.3 });
  if (k >= 50) for (const i of [2, 4, 6]) { const h = hp(i / 8, TIP[i] - 0.35), t = hp(lerp(i / 8, 0.5, 0.25), 0.7); skirt += line([h, t], c.shiftS, lineW(k)); }
  // rope belt at 3.6 (0.1 above the hip joints), knot left of centre, 2 tails 0.6 with a frayed end
  const b0 = 2.12, b1 = 2.26, belt = [bp(b0, 0.31, 0.19, -1), bp(b0, 0.31, 0.19, 1), bp(b1, 0.32, 0.19, 1), bp(b1, 0.32, 0.19, -1)];
  let rope = poly(belt, c.rope, c.ropeS, k, { smooth: false });
  if (k >= 50) for (let i = 1; i < 7; i++) { const u = i / 7, a = lerp2(belt[0], belt[1], u), b = lerp2(belt[3], belt[2], u - 0.05); rope += line([a, b], c.ropeS, lineW(k)); }
  if (!back || as > 0.3) {
    const ox = back ? -0.2 * fw : -0.12 * (1 - Math.abs(fw)) + 0.24 * fw, K = B.at((b0 + b1) / 2, ox), tw = 0.05 * k;
    for (const [dx, len] of [[-0.07, 0.6], [0.06, 0.52]]) { const e = [K[0] + dx * k + sw * 0.3, K[1] + len * k];
      rope += `<path d="${smoothD(tubeOutline([K, lerp2(K, e, 0.5), e], [tw, tw, tw * 0.9]), true, 0.2)}" fill="${c.rope}" stroke="${INK}" stroke-width="${n(Math.max(1, 0.018 * k))}"/>`;
      rope += `<path d="M${n(e[0] - tw * 0.6)},${n(e[1] - 0.02 * k)}L${n(e[0] + tw * 0.6)},${n(e[1] - 0.02 * k)}L${n(e[0] + tw * 1.1)},${n(e[1] + 0.16 * k)}L${n(e[0])},${n(e[1] + 0.12 * k)}L${n(e[0] - tw * 1.1)},${n(e[1] + 0.16 * k)}Z" fill="${c.rope}" stroke="${INK}" stroke-width="${n(Math.max(1, 0.018 * k))}" stroke-linejoin="round"/>`;
      if (k >= 50) rope += line([lerp2(K, e, 0.2), lerp2(K, e, 0.8)], c.ropeS, lineW(k)); }
    rope += ellipse(K, 0.075 * k, 0.06 * k, c.rope, { stroke: INK, sw: Math.max(1, 0.018 * k) });
  }
  return { skirt, top: top + rope };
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
    const wf = M.W(sd * EX), W = EW * wf, H = EH * (1 - 0.92 * fs.blink), up = 0.028, lo = H * 0.5 * (1 - fs.lid * 0.75);
    const e = (dx, dy) => FP(sd * (EX + dx * wf), EY + dy);   // dx + = outward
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
  const tMin = M.prof ? (F.f > 0 ? -1 : -0.28) : -1, tMax = M.prof ? (F.f > 0 ? 0.28 : 1) : 1, NS = 14, U = [], D = [];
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
  // profile: saw teeth cut the outline (they read in a shadow) when the mouth shows teeth
  if (sil && M.prof && fs.teeth > 0.3 && fs.open > 0.03) {
    const f = F.f, ex = (y) => edgeX(F, y) + fs.jawF * (y > my ? 1 : 0), col = sil ? c.hair : c.teeth; let d = "";
    for (let i = 0; i < 3; i++) { const x0 = ex(my) - 0.02 - i * 0.055, yU = up(0) - 0.012, yD = dn(0) + 0.012; d += `M${F.p(f * x0, yU + nodY).map(n)}L${F.p(f * (x0 + 0.03), yU + 0.075 + nodY).map(n)}L${F.p(f * (x0 + 0.055), yU + nodY).map(n)}Z`;
      d += `M${F.p(f * (x0 - 0.02 + xs), yD + nodY).map(n)}L${F.p(f * (x0 + 0.008 + xs), yD - 0.07 + nodY).map(n)}L${F.p(f * (x0 + 0.035 + xs), yD + nodY).map(n)}Z`; }
    void col; s += `<path d="${d}" fill="${c.teeth}" stroke="${c.lid}" stroke-width="${n(lw * 0.6)}" stroke-linejoin="round"/>`;
  }
  return s;
}
function earSvg(F, c, k, sd) {
  const A = (F.yaw + sd * 90) * D2R, sA = Math.sin(A), cA = Math.cos(A); if (cA < -0.45) return "";
  const ex = F.rx * 0.96 * sA, fl = Math.abs(sA), tip = [ex + lerp(-F.f * 0.13, sgn(sA) * 0.15, fl), -0.06 - lerp(0.17, 0.1, fl)], pts = [[ex - 0.02 * sgn(sA || 1) * fl - (1 - fl) * 0.045, -0.06], [lerp(ex, tip[0], 0.5) - 0.02 * (1 - fl), -0.13 - 0.03 * (1 - fl)], tip, [lerp(ex, tip[0], 0.6) + 0.03 * (1 - fl), 0.0], [ex + (1 - fl) * 0.04, 0.09], [ex - 0.03 * sgn(sA || 1) * fl, 0.07]];
  const sc = toScreen(F, pts);
  return shape(smoothD(sc, true, 0.18), sc, c.skin, c.skinS, k, { w: Math.max(1.5, 0.022 * k) }) + (k >= 60 ? line(toScreen(F, [lerp2(pts[0], pts[4], 0.5), lerp2(lerp2(pts[0], pts[4], 0.5), tip, 0.6)]), c.skinS, lineW(k)) : "");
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
  F.nod = (pose0.head?.nod ?? 0) * 0.5 + fs.jerk * 1.5; F.jaw = HEAD.jaw;
  const M = faceMap(F), ctx = { R, k, P, F, B, c, id: person.id, pose, owner: person.owner, at: at2, hands: {} };
  for (const S of ["L", "R"]) { const ly = pose.hands?.[S]?.lay2d; if (!ly) continue;   // pose.hands[S].lay2d = { el: [dx, dy] hh from the wrist to the elbow on screen (+x right, +y down) }
    const wr = R.P["wrist" + S], sh = R.P["shoulder" + S], el = [wr[0] + ly.el[0] * k, wr[1] + ly.el[1] * k, wr[2]]; R.P["elbow" + S] = el;
    const AL = globalThis.__ARMLOG, own = `${person.owner}.${S}`; if (Array.isArray(AL)) for (let i = AL.length - 1; i >= 0; i--) if (AL[i].owner === own) { Object.assign(AL[i], { elbow: P2(el), fore: +Math.min(1, Math.hypot(el[0] - sh[0], el[1] - sh[1]) / (P.ua * k)).toFixed(3), under: false }); break; } }
  const front = Math.abs(Math.sin(R.Y * D2R)) < 0.3, armP = (S) => R.parts.find((p) => p.name === "arm" + S);
  const isFar = (S) => (front ? R.P["wrist" + S][2] < R.P.chest[2] - 0.2 && !pose.hands?.[S]?.front : R.far(armP(S)) && !pose.hands?.[S]?.front);
  const legOrder = R.parts.filter((p) => p.name.startsWith("leg")).map((p) => p.side), floorY = at2.y, win = faceWindow(F), hair = strandList(F, st, floorY, win), sh = shiftSvg(ctx, st);
  let svg = "";
  if (o.only === "arms") { for (const S of ["L", "R"].sort((a, b) => armP(a).depth - armP(b).depth)) svg += armDraw(ctx, S, o); last = { head: [F.x, F.y], hands: ctx.hands, floor: floorY, F }; return st.sil ? silOf(svg, st.sil) : svg; }
  for (const S of ["L", "R"].filter(isFar).sort((a, b) => armP(a).depth - armP(b).depth)) svg += armDraw(ctx, S, o);
  svg += strandInk(hair.back, k) + strandFill(hair.back, k, c);
  for (const S of legOrder) svg += footDraw(ctx, S) + _internal.legSvg(ctx, S, { legs: "skin" }, null);
  svg += (o.under ?? "") + sh.skirt;
  const nk = P2(R.torso.neck), sb = F.p(0, 0.3), nw = P.neckW * k;
  svg += `<path d="${smoothD(tubeOutline([[nk[0], nk[1] + 0.08 * k], sb], [nw * 1.15, nw]), true, 0.2)}" fill="${c.skinS}" stroke="${INK}" stroke-width="${n(inkW(k))}"/>`;
  svg += sh.top;
  // ---- head
  const jd = fs.drop + fs.open * 0.25, Fh = { ...F, chin: F.chin + jd / F.ry }, hl = headLocal(Fh).map((q) => (q[1] > MY - 0.05 ? [q[0] + F.f * F.as * fs.jawF, q[1]] : q)), hs = toScreen(F, hl), hd = smoothD(hs, true, 0.35);
  logHead({ owner: person.owner, head: [F.x, F.y], rot: F.tilt, headH: k, headW: HEAD.w * k, jaw: F.p(0, F.chin * F.ry + jd), neckTop: sb, neckBase: nk, k: 1, view: F.back ? "back" : F.as > 0.7 ? "side" : "front" });
  const cap = toScreen(F, capPts(F, win)), capD = pathD(cap);
  svg += shape(hd, hs, c.skin, null, k);
  if (!F.back) svg += faceSvg(F, M, fs, k, c, hd, !!st.sil);
  svg += strandInk(hair.front, k) + `<path d="${capD}" fill="none" stroke="${INK}" stroke-width="${n(2 * hairInk(k))}" stroke-linejoin="round"/>` + shape(capD, cap, c.hair, c.hairS, k, { ink: false, band: 0.2 });
  if (k >= 60 && !F.back && win) { const m = (Math.max(win[0], -0.3) + Math.min(win[1], 0.3)) / 2; svg += line(toScreen(F, [[m - 0.12, -0.36], [m - 0.2, -0.46], [m - 0.22, -0.52]]), c.sheen, lineW(k) * 1.2, { smooth: true }) + line(toScreen(F, [[m + 0.1, -0.37], [m + 0.17, -0.47]]), c.sheen, lineW(k), { smooth: true }); }
  svg += earSvg(F, c, k, -1) + earSvg(F, c, k, 1) + strandFill(hair.front, k, c);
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
    const cs = clamp((tt - drop) / stepT, 0, steps), lu = ease((tt - lungeAt) / lungeT), zB = SL * cs + 1.6 * lu;
    const stepOf = (first) => { let z = 0, lift = 0; for (let i = 0; i < steps; i++) { const mine = (i % 2 === 0) === first, u = clamp(cs - i); if (mine) { z += SL * 2 * ease(u) * (steps === 1 ? 0.5 : 1) * (i >= steps - 1 && steps % 2 === 1 ? 0.5 : 1); lift = Math.max(lift, Math.sin(Math.PI * u)); } } return [Math.min(z, SL * steps), lift]; };
    const [zA, lA] = stepOf(true), [zC, lC] = stepOf(false);
    p.root = [lerp(r0[0], 0, d), lerp(r0[1], 2.2 - 0.35 * lu, ease(Math.min(1, (tt / drop) * 1.35))) + 0.25 * air, lerp(r0[2], z0 + 0.3, d) + zB];
    p.pitch = lerp(0, 98 - 10 * lu, d); p.bend = lerp(0, 14, d) - 12 * lu; p.side = (p.side ?? 0) * (1 - d); p.roll = (p.roll ?? 0) * (1 - d); p.twist = 0;
    p.head = { yaw: 0, tilt: 0, nod: lerp(p.head?.nod ?? 0, -5 - 25 * lu, d), dy: 0 };
    const hd = ease((tt - 2 * F30) / (8 * F30));   // the hands are down at 10 f
    const hz = z0 + 0.3 + 2.7, hand = (sd, z, lift) => ({ at: [sd * 0.42, lerp(2.4, 0.1 + 0.3 * lift, hd), lerp(0.6, hz + z + 1.6 * ease((tt - lungeAt) / (lungeT * 0.75)) + (lu > 0 && lu < 1 ? 0 : 0), hd)], elbow: [sd * 1.9, 2.6, z0 + 1.1 + zB], pose: "open", flat: hd * (1 - lift), planted: true });
    p.hands = { L: hand(1, zA, lA), R: hand(-1, zC, lC) };
    if (lu > 0 && lu < 1) { const up = Math.sin(Math.PI * clamp((tt - lungeAt) / (lungeT * 0.75))); for (const S of ["L", "R"]) { p.hands[S].at[1] += 0.55 * up; p.hands[S].flat = 1 - up; } }
    const foot = (sd, z, lift) => { const b = sd > 0 ? fL : fR; return { ball: [b[0], 0.28 * lift + 0.3 * air, b[2] + z + 1.75 * lu], pitch: lerp(0, 86, d) + 4 * lift, planted: lift < 0.05 && air < 0.02, yaw: 0 }; };
    p.feet = { L: foot(1, zC, lC), R: foot(-1, zA, lA) };
    p.legPoles = { L: [0.5, 1.4, z0 + 2.4 + zB], R: [-0.5, 1.4, z0 + 2.4 + zB] };
    p.blink = 0;
    return { pose: p, yaw, st: { face: tt < drop ? faceMix("grind", "grunt", (tt - drop + 4 * F30) / (4 * F30)) : "grunt", hunch: REST_HUNCH * (1 - d), t: tt, lag: [0, 0] }, dur, phase: tt < drop ? "drop" : tt < crawlEnd ? "crawl" : lu > 0 ? "lunge" : "hold" };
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
  const GF = 0.3 * Math.sin(Y) * (girl.def.heads?.[girl.id.head]?.w ?? 0.8), cf = 1 - 0.55 * Math.abs(Math.sin(Y)), holes = K.holes > 0.01 && K.e < 0.06;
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
  const f = o.f ?? t / F30, k = at.k ?? 100, yaw = at.yaw ?? 35, dir = Math.sin(yaw * D2R) < 0 ? -1 : 1, u = clamp(f / 10), c = person.colours, x = at.x ?? 0, y = at.y ?? 0;
  const cp = clone(o.pose ?? girlRest(crone, 0, dir)), T = torso(cp, crone.fig.P), Y = yaw * D2R, top = T.head[1] + 0.62;
  const edgeH = lerp(top + 0.12, -0.15, ease(u) * 0.6 + u * 0.4), edgeY = y - edgeH * k, x0 = x - 2.4 * k, x1 = x + 2.4 * k;
  // the demon: her head starts on the crone's head (hunch 1, knees deep), she rises +0.6 hh and more as the skin leaves her
  const in0 = inSkin(person, 0, { yaw, dir }), hIn = torso(hunched(in0.pose, 1, { low: 0, jerk: 0 }), person.fig.P).head[1], sink = Math.max(0, hIn - T.head[1]);
  const rs = lag((tt) => { const w = ease(tt / (10 * F30)), q = stand(person, tt, { yaw, dir, hunch: lerp(1, 0.45, w) }); q.pose.root = [q.pose.root[0], q.pose.root[1] - (0.2 + sink) * (1 - w), q.pose.root[2]];
    const inn = 1 - ease((tt / F30 - 7) / 8); if (inn > 0) for (const [S, sd] of [["L", 1], ["R", -1]]) { const h = q.pose.hands?.[S]; if (h?.at) { h.at = lerp3(h.at, [q.pose.root[0] + sd * 0.26, q.pose.root[1] - 0.75, q.pose.root[2] + 0.3], inn); h.elbow = lerp3(h.elbow ?? h.at, [q.pose.root[0] + sd * 0.5, q.pose.root[1] + 0.6, q.pose.root[2] - 0.6], inn); } }
    return q; }, Math.max(0, t), yaw);
  const dst = { ...rs.st, face: o.face ?? "grind", t }, chx = x + (T.head[0] * Math.cos(Y) + T.head[2] * Math.sin(Y)) * k;
  const dAt = { x: atForHead(person, in0.pose, { k, yaw }, [chx, 0], { hunch: 1 }).x, y, k, yaw, on: at.on };
  const pileX = x + (o.pileDx ?? -1.5 * dir) * k, pu = clamp((f - 10) / 6);
  let s = "";
  if (f >= 10) s += skinCloth(crone, "pile", pu, { at: { x: lerp(x, pileX, ease(pu)), y, k }, lining: o.girl, dir: -dir });
  const demonSvg = draw(person, rs.pose, dAt, dst, o.demon ?? {}), keep = last;
  if (f < 0) s += (o.drawSkin ?? drawAny)(crone, cp, { ...at, k });
  else if (u < 1) {
    const croneSvg = (o.drawSkin ?? drawAny)(crone, cp, { ...at, k });
    s += wipe(demonSvg, croneSvg, edgeY, [x0, x1], k, { ph: f * 0.5, bow: 0.04, rim: false });
    // the peeled part hangs inside out over what is left of the skin: a cream silk cuff under the edge, growing as it falls
    const peeled = top - edgeH, hw = lerp(0.42, 0.95, clamp(peeled / 2.2)) * k, ch = Math.min(edgeH + 0.1, 0.16 + 0.2 * peeled, 0.62) * k, e = [], lo = [];
    for (let i = 0; i <= 24; i++) { const xx = lerp(chx - hw, chx + hw, i / 24); e.push([xx, waveY(xx, x0, x1, edgeY, k, f * 0.5, 0.04)]); }
    for (let i = 24; i >= 0; i--) { const v = i / 24, xx = lerp(chx - hw * 1.12, chx + hw * 1.12, v); lo.push([xx, e[i][1] + ch * (0.82 + 0.18 * Math.sin(v * 15 + f * 0.7))]); }
    const cuff = e.concat(lo), cd = smoothD(cuff, true, 0.25);
    s += `<path d="${cd}" fill="${c.rim}" stroke="${INK}" stroke-width="${n(Math.max(1.5, 0.03 * k))}" stroke-linejoin="round"/>`;
    for (const v of [0.2, 0.42, 0.63, 0.82]) { const a = lerp2(e[0], e[24], v), b2 = [a[0] + (v - 0.5) * 0.2 * k, a[1] + ch * 0.62]; s += line([[a[0], a[1] + 0.05 * k], b2], c.rimS, Math.max(1, 0.02 * k)); }
    s += `<path d="${smoothD(e, false, 0.4)}" fill="none" stroke="${c.rimS}" stroke-width="${n(0.035 * k)}" stroke-linecap="round"/>`;
  } else s += demonSvg;
  last = keep;
  return s;
}

// ---------------------------------------------------------------- smoke (fx) and shadows
export const smokeDur = (o = {}) => (o.to ? (o.streamAt ?? 14 * F30) + 30 * F30 : Infinity);
export function smokeBurst(person, pose, t, at, o = {}) {
  if (t < 0) return ""; const k = at.k ?? 100, f = t / F30, c = person.colours, dir = o.dir ?? 1, st = o.st ?? {}, x = at.x ?? 0, y = at.y ?? 0, cols = [c.smoke1, c.smoke2, c.smoke3];
  const u = clamp(f / 8), sA = o.streamAt ?? 14 * F30, su = o.to ? clamp((t - sA) / (30 * F30)) : 0;
  if (o.to && su >= 1) return "";
  const hd = quiet(() => headXY(person, pose, at, st)), Ht = Math.max(1.2 * k, y - hd[1] + 0.4 * k), cx0 = (hd[0] + x) / 2;
  let s = "";
  if (u < 1) s += `<g opacity="${n((1 - u) * 100) / 100}" transform="translate(${n(cx0)} ${n(y)}) scale(${n(1 + 0.08 * u)} ${n(1 - 0.22 * ease(u))}) translate(${n(-cx0)} ${n(-y)})">${draw(person, pose, at, { ...st, sil: c.smoke1 }, { silent: true })}</g>`;
  // 9 flat shapes: born inside the figure, they sink to the floor and roll along it
  const roll = 1.2 * k * Math.max(0, t - 4 * F30) * dir, blobs = [];
  for (let i = 0; i < 9; i++) {
    const h0 = (0.08 + 0.92 * hash(i, 51)) * Ht, bx0 = cx0 + (hash(i, 52) - 0.5) * 0.9 * k, r = (0.34 + 0.3 * hash(i, 53)) * k * (0.35 + 0.65 * ease(u));
    const fy = y - r * 0.55 - hash(i, 54) * 0.5 * k, bx = bx0 + roll * (0.7 + 0.6 * hash(i, 55)) + (hash(i, 56) - 0.5) * 1.4 * k * ease(u), by = lerp(y - h0, fy, ease(clamp(f / (8 + 6 * hash(i, 57)))));
    blobs.push({ x: bx, y: by, r, i, rot: (roll / Math.max(1, r)) * 0.6 + i });
  }
  const blob = (b, sc = 1) => { const pts = []; for (let j = 0; j < 10; j++) { const a = (j / 10) * 2 * Math.PI + b.rot, rr = b.r * sc * (0.78 + 0.3 * hash(b.i * 10 + j, 58)); pts.push([b.x + rr * Math.cos(a), b.y + rr * 0.72 * Math.sin(a)]); } return `<path d="${smoothD(pts, true, 0.45)}" fill="${cols[b.i % 3]}"/>`; };
  if (!o.to || su <= 0) { for (const b of blobs) s += blob(b); return s; }
  // the stream: the cloud's centre runs into the point, 0.5 -> 0.06 wide; the blobs shrink into its tail
  const cxm = blobs.reduce((a, b) => a + b.x, 0) / 9, cym = blobs.reduce((a, b) => a + b.y, 0) / 9, A = [cxm, cym], Z = o.to, C = [lerp(A[0], Z[0], 0.45), Math.min(A[1], Z[1]) - 1.1 * k];
  const bz = (v) => { const w = 1 - v; return [w * w * A[0] + 2 * w * v * C[0] + v * v * Z[0], w * w * A[1] + 2 * w * v * C[1] + v * v * Z[1]]; };
  const head = ease(clamp(su / 0.4)), tail = ease(clamp((su - 0.45) / 0.55)), N = 16, ax = [], wd = [];
  for (let i = 0; i <= N; i++) { const v = lerp(tail, head, i / N); ax.push(bz(v)); wd.push(lerp(0.5, 0.06, v) * k * (i === 0 ? 0.5 : 1) * (0.85 + 0.15 * Math.sin(i * 1.7 + f * 0.6))); }
  for (const b of blobs) { const sc = 1 - tail; if (sc > 0.04) s += blob({ ...b, x: lerp(b.x, A[0], tail), y: lerp(b.y, A[1], tail) }, sc); }
  if (head > tail + 0.01) { const d = smoothD(ribbon(ax, wd), true, 0.3); s += `<path d="${d}" fill="${c.smoke1}"/><path d="${smoothD(ribbon(ax, wd.map((w) => w * 0.4)), true, 0.3)}" fill="${c.smoke3}"/>`; }
  return s;
}
export function shadow(person, pose, at, st = {}, o = {}) {
  const col = o.col ?? "#1b1838";
  return `<g opacity="${o.op ?? 0.85}">${draw(person, pose, at, { hunch: 0.6, ...st, sil: col }, { silent: o.silent })}</g>`;
}
export function girlShadow(girl, pose, at, o = {}) {
  const col = o.col ?? "#1b1838", f = () => (o.draw ?? drawAny)(girl, pose, at), svg = o.silent ? quiet(f) : f();
  return `<g opacity="${o.op ?? 0.85}">${silOf(svg, col)}</g>`;
}
