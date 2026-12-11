// El Silbon (Venezuela, Llanos legend): THE SMALL PROPS (builder K7, 11 Dec 2026). The props carry the story: the ají string (slap, shot 7), the candle on its plate (lit 6-18,
// dies in 19), the tin plate the girl pushes (22-26), the bone row he counts (16-26), the bar, tinaja and the wall things (the sack is the creature's alone since 11 Dec: dropped here). Colours = LK.M of legend-silbon-look.mjs (mood(th) FIRST).
// ============================== USAGE ==============================
//   import * as SP from "./legend-silbon-props.mjs";
//   SP.prop(kind, x, y, k, st = {}, t = 0) -> svg string (one <g>, no <svg> wrapper).  x, y = screen px of the prop's ORIGIN, k = px per cm, t = seconds (flicker, swing, shiver only).
//     Every prop is drawn in LOCAL CENTIMETRES (+y down, origin below) and laid with translate(x y) rotate(st.rot) scale(+-k k).  st.flip mirrors left-right.
//     PLACE (first match wins): st.hand (+ st.by "gran.R"): heldProp (contacts.mjs; hand = { wrist, ang, scale, pose } | { grip: [x, y], ang }) puts the prop's GRIP POINT into the hand's grip
//     point, upright (turn false; st.turn true turns it with the hand); st.on (+ st.x | st.s): restOn a contacts.mjs surface; st.tf (+ st.k): a ready SVG transform, see wallMatrix / floorMatrix;
//     else x, y.  Common st keys: id (unique id stem when a kind is drawn twice in one frame), rot, flip, halo false (no flame halo).
//   SP.gripPoint(kind, st, which) -> { p: [x, y] local cm, pose: "hold" | "pinch" | "grip" } for hands: gripTarget({ grip: screenPoint, pose }) -> wrist.  SP.GRIPS = the table (static ones).
//   SP.KINDS = ["aji","nail","plate","candle","bar","bone","tinaja","totuma","saint","hat","cuatro","tapara","taburete"]
//   SP.boneRow(n, view, o) -> svg of bones 1..n, each at boneAt (below).  SP.rowSlot(i) = boneAt(i + 1) (0-based, kept for old readers) -> { kind, len, p3 [x, y, h], ang (deg, |ang| <= 8), line 0, rank, n };
//     SP.ROW_N 206, SP.ROW_CLOSE 30, SP.ROW_TILT 8, SP.RANK2, SP.RANK3, SP.rowCounts() -> kinds tally, SP.BONE_LEN (cm per kind), SP.at(view, P3) -> { x, y, k }.
//   R2 (11 Dec 2026, FIX-PASS Wave A2) - THE ONE SLOT RULE + ONE plate + ONE sack, use these in every shot:
//   SP.boneAt(n) -> { n, rank, kind, len, p3, ang, mirror } for counts 1..206: rank 1 = 1-100 on PLAN.ROW (y -392) from eastX 64 west (4 cm; from the 31st an even 1.32 cm step, the same x as before);
//     rank 2 = 101-198 on y -380 from x 62 west by the same rule (staggered 2 cm against rank 1); rank 3 = 199-204 at x 62, 58 .. 42 on y -392 (midway between rank 1's bones 1-6, his reach);
//     205 at (106, -392); 206 = PLAN.LASTBONE (96, -396) beside the plate.
//   SP.boneDrop(n, u, o) -> { p3, ang, tip (deg), h, phase "fall" | "bounce" | "settle" | "rest", ends [P+, P-] } bone n falling from o.from ([x, y, h], default its slot + 36 cm) into its slot,
//     u 0..1 over 10-12 f: fall to TOUCHDOWN at u .55 (SP.DROP_TOUCH; the low end on the earth), one small bounce (<= 4 cm) to .78, settles FLAT by u 1 (never on a tip).
//   SP.boneDropSvg(n, u, view, o) -> svg of it (+ shadow, + dust 6 f after touchdown); o.fromScreen { x, y } = his fingertip on screen at u 0 (the offset eases out by touchdown), o.frames 11.
//   SP.plate(view, st) -> svg: THE plate (ellipse from the view geometry, moonlit on the floor: no blue outlined disc; st.at plan point (default PLAN.PLATE), st.x / st.y screen override,
//     st.state "floor" | "table" | "held", st.moon 0..1 (floor 1, table 0)).   SP.sack(view, st) -> { back, front, svg, lip, top, inFrame }: THE sack (cast S.sack) at PLAN.SACK on the earth.
//   SP.bone(kind, x, y, rot, k, o) -> svg of ONE bone: THE bone painter of the film (mood-graded: LK.mood(th) first), the signature cast/silbon.mjs takes as o.bone(kind, x, y, rot, k).  Centre (x, y) px, rot 0 = lies along +x, 90 = upright; kind long|mid|short|rib|knuckle; o = { mirror, curve (rib bow 0..1), len cm, shadow 0..1 }.
//   SP.wallMatrix(view, P3, uDir) / SP.floorMatrix(view, P3, rotDeg) -> { tf, k } : lay a flat prop on a wall / the floor in any view of legend-silbon-world.mjs.  SP.LAST = flame / plate points of the last call.
//   SP.candleFromLight(L) -> st for prop("candle", ...) from SW.lightTimeline(shot, t) (lit, flame, bend, smoke).   SP.dropAngle(u, bounce) -> the bar's angle (deg) at u 0..1.
// KINDS (size in cm; px = cm x k; a prop the viewer reads wants k >= 6 for the plate, >= 3 for a bone)
//   aji      THE RED STRING.  Origin = the knot / nail loop at the TOP of the string.  st.state: "onNail" (hangs from the nail on the inner lintel h 175, 25 pods, cord 64 cm long, pods 6.4 cm)
//            | "hung" (same, hung back in 9; never falls) | "held" (the fist holds the top, hangs from it) | "slap" (st.u 0..1 = the 6 f whip: hangs, lashes out sideways to 85 deg at u .55, lies across
//            the fingers, recoils; default 9 pods of 8.2 cm = 0.32 hh) | "nail" (the empty nail after the rip).  st.n pods (25; 9 for slap), st.dir -1/1 (side the slap goes to, default +1),
//            st.swing = deg of the cord from vertical, a number or fn(t) -> deg; the lower cord lags up to 3 f and the PODS swing 3 f later than the cord (0.1 s).  GRIP: held / slap [0, 3.2] "hold".
//   plate    ENAMEL TIN PLATE Ø22, rim blue (chipped, 5 chips show the iron), white well, 1.1 cm high.  Origin = base centre (the surface it stands on).  st.state "table" | "floor" | "held"
//            (no shadow; st.tilt deg).  st.pitch 0.3 = ry / rx of the ellipse (1 = seen from straight above).  st.ring 0..1 = the tiny shiver (0.18 cm, 0.5 deg at full, deterministic in t).
//            GRIPS: rimN (far rim) [0, -1.1 - 11 pitch] | rimS (near rim) [0, -1.1 + 11 pitch] | rimW | rimE (pinch) | c (centre).  gripPoint("plate", st, "rimS").
//   candle   TALLOW CANDLE 7 x 3 cm on the plate (st.plate false: the stub alone, origin = its base).  Origin = plate base centre.  State: "lit" (flicker from t, st.lit 0..1, st.flame x .85..1) |
//            "bend" (st.u 0..1 over 6 f: the flame leans to 28 deg towards st.dir) | "dying" (st.u 0..1 over 8 f: the flame sputters down, still leaning) | "out" (ember, then the smoke curl st.smoke
//            0..1 = age / 1.5 s, or st.age seconds).  Or just pass candleFromLight(L).  Flame tip = 3.4 cm above the wick; LAST.candle = { flame: [x, y] wick, lit } for the light pool.
//   bar      DOOR BAR 130 x 7 x 6 cm, hewn wood.  Origin = bar centre when horizontal.  st.state "brackets" (lies in its two forked brackets at +-55 cm, h 95) | "drop" (st.u 0..1: upright -> falls into
//            the brackets with one bounce, pivot at the st.pivot "W" | "E" end, see dropAngle) | "free" (no brackets; st.ang deg, e.g. carried).  GRIPS: c [0,0], endW [-58, 0], endE [58, 0]
//            ("hold"), rotated with the bar angle.
//   bone     ONE BONE (the film's only painter, SP.bone above).  st.kind "long" 33 | "mid" 23 | "short" 13 | "rib" 20.5 | "knuckle" 6.4 cm.  Colours M.bone (graded #f0e0c0 / #d8d4c8 / #c8d8e0), ink navy.
//            Origin = centre, axis along x.  st.mirror (rib).  GRIP: c [0,0] "pinch"; endW / endE (80 % of the half length).  The SACK is gone: the creature's sack is the only one.
//   tinaja   WATER JAR Ø45 x 52 on its wooden tinajero (3 splayed legs + ring, 36 cm), 90 cm in all, ONE ZIGZAG SLIP BAND #d8b070 6.4 cm (0.25 hh) high round the belly; the totuma cup rides on the mouth (st.totuma false: none).  Origin = floor centre.
//   totuma   HALF-GOURD CUP Ø14 x 7 (alone; origin = base centre; GRIP rim [-7, -6] "hold").
//   saint    VIRGEN DE COROMOTO PRINT 18 x 26 cm in a thin wood frame + a ROSARY (18 beads, cross) from the same nail.  Flat: lay it with wallMatrix.  Origin = the nail (top centre of the frame).  No lettering.
//   hat      FELT LLANERO HAT hung on its nail (brim 38 cm, crown 11).  Origin = the nail.   cuatro: 4-STRING GUITAR 82 cm hung by the neck.  Origin = the nail at the headstock top.  Both flat (wallMatrix).
//   tapara   DRIED GOURD Ø15 (bottle shape, 19 cm) on a cord; st.n 1..3 gourds in a row, 22 cm apart (rafter).  Origin = the hang point (the rafter), first gourd.
//   taburete COWHIDE STOOL 30 x 28 cm (seat 28 cm high).  Origin = floor centre.
// THE BONE ROW (FABLE-CHECK 6; R2: three ranks, see boneAt above, the fold is per rank): boneRow(n, view, o): n = bones laid so far, 0..206.  Rank 1 on the line y of SW.PLAN.ROW, read at run time (y | lines mean, spacing 4, eastX | x[1], h; nothing copied): bone i stands at x = eastX - 4 i
//   (growing WEST), long axis along y = at right angles to the back wall, tilt <= 8 deg (a slow lean + jitter, neighbours differ < 3 deg), none overlapping; bones 0..29 are the close-view window (<= 30 in a frame); from 30 on the row runs on west
//   out of frame at an even, tighter step to the west wall (PLAN.HOUSE.x0 + 14), bone 205 (the 206th) lies at PLAN.LASTBONE.  Seeded kinds (22 long, 16 mid, 12 short, 24 rib pairs bowing apart, 4 clumps of 27 knuckles).
//   Far views (H-WIDE: bone pitch < 3.4 px): the tail (or all) folds into ONE pale striped band wall to wall (its length counts n); the newest bone always draws as a bone.  Bones off frame are culled.
//   o = { id, age: seconds since the newest bone was laid (dust puff while < 0.2 s = 6 f), highlight: true (the newest bone gets a flat pale outline), shadow 0.3, from: first bone to draw (default 0) }.  view = a name or object of legend-silbon-world.mjs.
//   Layers: row (one group) drawn far to near; the newest bone on top.
// Deterministic: hash seeds only, t is the only clock.
import { INK, hash, mix, lerp, clamp as clampN } from "./legend-silbon-look.mjs";
import * as LK from "./legend-silbon-look.mjs";
import * as SW from "./legend-silbon-world.mjs";
import { heldProp, restOn } from "./contacts.mjs";
import * as CAST from "./folklore/cast/silbon.mjs";   // R2: the ONE sack painter (S.sack)

const f2 = (v) => Math.round(v * 100) / 100;
const rad = (d) => d * Math.PI / 180;
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const jit = (seed, a = 1) => (hash(seed) * 2 - 1) * a;
const rot2 = (p, deg) => { const a = rad(deg); return [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)]; };
const lwOf = (k, px = 5) => Math.min(0.5, clamp((px / k - 0.07) / 0.7) * 0.7 + 0.07);   // outline width in cm: ~5 px on screen
export const LAST = { candle: null, plate: null };
export const KINDS = ["aji", "nail", "plate", "candle", "bar", "bone", "tinaja", "totuma", "saint", "hat", "cuatro", "tapara", "taburete"];

// ---------------------------------------------------------------- colours (all from LK.M / LK.E)
const AJI_LIT = "#d2243c", AJI_SHADE = "#a01829", STEM = "#4f7a3a", SLIP = "#d8b070";
function C() {
  const M = LK.M, E = LK.E, wh = (c, a) => mix(c, "#ffffff", a);
  return {
    M, E, aji: AJI_LIT, ajiS: AJI_SHADE, ajiH: wh(AJI_LIT, 0.42), stem: STEM, stemS: mix(STEM, INK, 0.3),   // ají + stems are FIXED hex (FABLE-CHECK 15b): never graded below the calm column
    cord: M.cane, cordS: mix(M.cane, M.caneL, 0.5), tin: M.tin, tinS: mix(M.tin, M.tinL, 0.34), tinH: wh(M.tin, 0.55), rim: M.tinRim, rimS: mix(M.tinRim, M.tinRimL, 0.45), iron: mix(M.pot, M.tinL, 0.35), rust: mix(M.clay, M.pot, 0.4),
    tallow: mix(M.bone, E.candle, 0.4), tallowS: mix(M.bone, M.clay, 0.45), tallowH: wh(mix(M.bone, E.candle, 0.5), 0.3),
    bone: M.bone, boneS: mix(M.bone, M.boneL, 0.38), boneH: wh(M.bone, 0.55), wood: M.wood, woodS: M.woodT, woodH: wh(M.wood, 0.25), clay: M.clay, clayS: mix(M.clay, M.clayL, 0.45), clayH: wh(M.clay, 0.25),
    smoke: mix(E.moonPool, M.under, 0.5), dust: mix(M.earthLit, M.bone, 0.4), shadow: E.shadowGround,
  };
}

// ---------------------------------------------------------------- painter helpers (local cm)
// swelling ink line (a second dashed stroke at 1.9 x), widths kept at 0.01 cm
function inkc(d, w, seed = 1, kd = 0.05, col = INK) {
  const da = Array.from({ length: 6 }, (_, i) => f2((7 + hash(seed * 7 + i) * 30) * kd)).join(" ");
  return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${f2(w)}" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${f2(w * 1.9)}" stroke-dasharray="${da}" stroke-linecap="round" stroke-linejoin="round" opacity="0.5"/>`;
}
// a painted form: shade base, lit shape shifted (side, off cm) inside it, optional extras clipped, swelling ink
function form(pts, fill, shade, lw, seed, o = {}) {
  const d = LK.smoothPath(pts, true, o.ten ?? 0.45), id = LK.uid("k"), off = o.off ?? 0.5, side = o.side ?? -1;
  const sh = LK.smoothPath(pts.map((p) => [p[0] + side * off, p[1] - off * 0.3]), true, o.ten ?? 0.45);
  let s = `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${shade ?? fill}"/><g clip-path="url(#${id})">`;
  if (shade) s += `<path d="${sh}" fill="${fill}"/>`;
  if (o.extra) s += o.extra;
  s += `</g>`;
  if (o.ink !== 0) s += inkc(d, o.ink ?? lw, seed, o.kd ?? 0.05);
  return s;
}
const ell = (cx, cy, rx, ry, fill, extra = "") => `<ellipse cx="${f2(cx)}" cy="${f2(cy)}" rx="${f2(rx)}" ry="${f2(ry)}" fill="${fill}" ${extra}/>`;
const ellInk = (cx, cy, rx, ry, fill, lw) => ell(cx, cy, rx, ry, fill, `stroke="${INK}" stroke-width="${f2(lw)}"`);
const line = (x0, y0, x1, y1, col, w, op = 1) => `<path d="M${f2(x0)},${f2(y0)} L${f2(x1)},${f2(y1)}" stroke="${col}" stroke-width="${f2(w)}" stroke-linecap="round" fill="none" opacity="${op}"/>`;
const blob = (cx, cy, r, fill, op = 1, seed = 1) => { const p = Array.from({ length: 9 }, (_, i) => { const a = i / 9 * 6.2832, rr = r * (1 + jit(seed + i, 0.2)); return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.8]; }); return `<path d="${LK.smoothPath(p, true, 0.5)}" fill="${fill}" opacity="${op}"/>`; };

// ---------------------------------------------------------------- the flame + smoke (as the Rawhead candleStub: flicker 13 / 29 rad per s, lean, halo as nested flat blobs)
function flameSvg(c, wx, wy, lit, lean, t, H, lw, halo = true, sput = 0) {
  if (lit <= 0.02) return "";
  const E = c.E, fl = (0.92 + 0.08 * Math.sin(t * 13) + 0.05 * Math.sin(t * 29)) * lit * (1 - sput * (0.5 + 0.5 * Math.sin(t * 61))), a = rad(lean), sw = Math.sin(t * 6) * 0.1;
  const hh = H * fl, tx = Math.sin(a) * hh * 0.95 + sw, ty = wy - Math.cos(a) * hh, w = 0.78 * Math.min(1, 0.45 + fl * 0.55);
  let s = "";
  if (halo) s += LK.lightBlobs(wx + tx * 0.4, wy - hh * 0.5, [H * 1.1, H * 1.9], E.candlePool, [0.2 * lit, 0.1 * lit], 7, 1);
  s += `<path d="M${f2(wx - w)},${wy} Q${f2(wx - w * 1.3 + tx * 0.25)},${f2(wy - hh * 0.55)} ${f2(wx + tx)},${f2(ty)} Q${f2(wx + w * 1.3 + tx * 0.25)},${f2(wy - hh * 0.5)} ${f2(wx + w)},${wy} Z" fill="${c.M.flame}" stroke="${INK}" stroke-width="${f2(lw * 0.45)}" stroke-linejoin="round"/>`;
  s += `<path d="M${f2(wx - w * 0.5)},${wy} Q${f2(wx - w * 0.55 + tx * 0.12)},${f2(wy - hh * 0.4)} ${f2(wx + tx * 0.55)},${f2(wy - hh * 0.62)} Q${f2(wx + w * 0.55 + tx * 0.12)},${f2(wy - hh * 0.35)} ${f2(wx + w * 0.5)},${wy} Z" fill="${E.candle}"/>`;
  return s;
}
function smokeCurl(c, wx, wy, age, k, rise = 18) {
  if (age <= 0.01 || age >= 1) return "";
  const a = clamp(age), o = 0.8 * Math.sin(Math.PI * Math.pow(a, 0.6)), h = rise * (0.3 + a * 0.7), w = Math.max(0.22, 2.4 / k * 1.4);
  let d = `M${wx},${wy}`; const N = 6;
  for (let i = 1; i <= N; i++) { const u = i / N; d += ` Q${f2(wx + Math.sin(u * 9 + a * 3) * (1.2 + u * 2.4) * (1 - 0.3 * u))},${f2(wy - h * (u - 0.5 / N))} ${f2(wx + Math.sin(u * 9 + a * 3 + 0.8) * (0.8 + u * 2.8))},${f2(wy - h * u)}`; }
  return `<path d="${d}" fill="none" stroke="${c.smoke}" stroke-width="${f2(w * 1.8)}" stroke-linecap="round" opacity="${f2(o * 0.55)}"/><path d="${d}" fill="none" stroke="${mix(c.smoke, "#ffffff", 0.4)}" stroke-width="${f2(w)}" stroke-linecap="round" opacity="${f2(o * 0.7)}"/>`;
}

// ================================================================ AJI (the red string)
const AJI_LEN = 64, AJI_POD = 6.4;
// one pod, pointing +y from its calyx at (0, 0); L long; curl bends the tip
function pod(c, L, curl, seed, lw) {
  const h = L * 0.125;
  const P = [[-h * 0.9, 0], [-h, L * 0.12], [-h * 0.95, L * 0.38], [-h * 0.6, L * 0.68], [-h * 0.1 + curl * 0.4, L * 0.93], [h * 0.1 + curl, L], [h * 0.5 + curl * 0.7, L * 0.9], [h * 0.85, L * 0.62], [h, L * 0.3], [h * 0.9, L * 0.08]];
  const d = LK.smoothPath(P, true, 0.5), sh = LK.smoothPath(P.map((p) => [p[0] - h * 0.32, p[1]]), true, 0.5), id = LK.uid("a");
  let s = line(0, 0, curl * 0.1, -L * 0.2, c.stem, Math.max(0.3, h * 0.32));
  s += `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${c.ajiS}"/><path d="${sh}" fill="${c.aji}" clip-path="url(#${id})"/>`;
  s += `<path d="M${f2(-h * 0.5)},${f2(L * 0.14)} Q${f2(-h * 0.55)},${f2(L * 0.4)} ${f2(-h * 0.25)},${f2(L * 0.62)}" stroke="${c.ajiH}" stroke-width="${f2(h * 0.3)}" fill="none" stroke-linecap="round" opacity="0.85"/>`;
  s += inkc(d, lw * 0.9, seed, 0.05);
  s += ell(0, L * 0.02, h * 1.15, L * 0.06, c.stem, `stroke="${INK}" stroke-width="${f2(lw * 0.5)}"`);
  return s;
}
const swingOf = (st, t) => (typeof st.swing === "function" ? st.swing(t) : (st.swing ?? 0));
function slapBase(u) { u = clamp(u); return u < 0.55 ? 85 * ease(u / 0.55) : 85 - 48 * ease((u - 0.55) / 0.45); }
function ajiNail(c, lw) {
  return `<path d="M0,-0.6 L0,3.4" stroke="${INK}" stroke-width="${f2(0.62 + lw)}" stroke-linecap="round"/><path d="M0,-0.6 L0,3.4" stroke="${c.iron}" stroke-width="0.62" stroke-linecap="round"/>` +
    ellInk(0, -0.7, 1.05, 0.5, mix(c.iron, "#ffffff", 0.25), lw * 0.7);
}
function aji(c, st, t, k) {
  const lw = lwOf(k), state = st.state ?? "onNail", dirS = st.dir ?? 1;
  if (state === "nail") return ajiNail(c, lw);
  const slap = state === "slap", n = st.n ?? (slap ? 9 : 25), L = slap ? 8.2 : AJI_POD, step = slap ? 2.6 : 2.4, Lc = 4 + n * step;
  const u = clamp(st.u ?? 0);
  // cord points: direction angle at arc length s (deg from straight down, + = towards +x)
  const ang = (s, late = 0) => {
    const q = s / Lc;
    if (slap) return dirS * slapBase(u - 0.14 * q - late);
    return swingOf(st, t - 0.1 * q - late);
  };
  const pts = [[0, 0]], N = 16; let cx = 0, cy = 0;
  for (let i = 1; i <= N; i++) { const a = rad(ang((i - 0.5) / N * Lc)); cx += Math.sin(a) * Lc / N; cy += Math.cos(a) * Lc / N; pts.push([cx, cy]); }
  const at = (s) => { const q = clamp(s / Lc) * N, i = Math.min(N - 1, Math.floor(q)), f = q - i; return [lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)]; };
  let s = "";
  if (state === "onNail" || state === "hung") s += ajiNail(c, lw);
  const cd = `M${pts.map((p) => `${f2(p[0])},${f2(p[1])}`).join(" L")}`;
  s += `<path d="${cd}" fill="none" stroke="${INK}" stroke-width="${f2(0.5 + lw)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${cd}" fill="none" stroke="${c.cord}" stroke-width="0.5" stroke-linecap="round" stroke-linejoin="round"/>`;
  // pods: bottom first, so the upper ones lie over the lower; they hang 3 f (0.1 s) later than the cord
  for (let i = n - 1; i >= 0; i--) {
    const sP = 3 + i * step, side = i % 2 ? 1 : -1, a = ang(sP, 0.1) + side * (20 + jit(i * 3 + 1, 8)) * (slap ? 1.1 : 1), p = at(sP), nrm = rad(ang(sP)), off = side * 0.55;
    const px = p[0] + Math.cos(nrm) * off, py = p[1] - Math.sin(nrm) * off, ls = L * (0.9 + 0.2 * hash(i * 5 + 2));
    s += `<g transform="translate(${f2(px)} ${f2(py)}) rotate(${f2(-a)})">${pod(c, ls, side * 0.5 * hash(i + 4), i + 11, lw)}</g>`;
  }
  // the top: the cabuya loop over the nail (hung) or the bunched fist knot (held / slap)
  if (state === "held" || slap) s += ell(0, 1.6, 1.15, 1.7, c.cord, `stroke="${INK}" stroke-width="${f2(lw * 0.8)}"`) + line(-0.9, 1.6, 0.9, 1.9, c.cordS, 0.3) + line(0.2, 0, 0.9, -2.2, c.cord, 0.5);
  else s += `<path d="M-0.9,2.2 Q-1.4,-0.4 0,-0.7 Q1.3,-0.4 0.9,2.2" fill="none" stroke="${INK}" stroke-width="${f2(0.5 + lw)}" stroke-linecap="round"/><path d="M-0.9,2.2 Q-1.4,-0.4 0,-0.7 Q1.3,-0.4 0.9,2.2" fill="none" stroke="${c.cord}" stroke-width="0.5" stroke-linecap="round"/>`;
  return s;
}

// ================================================================ PLATE (enamel, Ø22) and CANDLE
const PR = 11, PT = 1.1;
// R2 moonlit look (st.moon 0..1): the blue rim greys toward the moon pool, the well takes the cold light, the ink line thins (st.ink, default 1 - 0.45 moon) - no blue outlined disc in the moon shots
function moonPlate(c, m) {
  const E = c.E, pool = E.moonPool;
  return { ...c, rim: mix(c.rim, mix(pool, c.tinS, 0.5), 0.55 * m), rimS: mix(c.rimS, mix(pool, INK, 0.55), 0.5 * m), tin: mix(c.tin, pool, 0.35 * m), tinS: mix(c.tinS, mix(pool, INK, 0.35), 0.4 * m), tinH: mix(c.tinH, "#ffffff", 0.3 * m) };
}
function plateSvg(c, st, t, k, withCandle = null) {
  const moon = clamp(st.moon ?? 0); if (moon > 0) c = moonPlate(c, moon);
  const lw = lwOf(k) * (st.ink ?? 1 - 0.45 * moon), p = st.pitch ?? 0.3, state = st.state ?? "table", ring = clamp(st.ring ?? 0);
  const jx = ring * 0.18 * Math.sin(t * 97), jr = ring * 0.5 * Math.sin(t * 71 + 1), ry = PR * p, hh = PT * (0.35 + 0.65 * Math.min(1, p / 0.3));
  let s = "";
  if (state !== "held") s += ell(0.6, 0.15, PR * 1.1, ry * 1.12, c.shadow, `opacity="${state === "floor" ? 0.4 : 0.3}"`);
  const rimR = Math.max(0.5, PR - 1.5), wellR = PR * 0.7;
  // body: the blue side wall (underside ellipse + the band up to the rim), then the top ring, the white well
  let g = `<path d="M${-PR * 0.9},0 A${PR * 0.9},${f2(ry * 0.9)} 0 0 0 ${PR * 0.9},0 L${PR},${f2(-hh)} L${-PR},${f2(-hh)} Z" fill="${c.rimS}" stroke="${INK}" stroke-width="${f2(lw)}" stroke-linejoin="round"/>`;
  g += ellInk(0, -hh, PR, ry, c.rim, lw);
  g += ell(0, -hh - 0.05, rimR, ry * rimR / PR, c.tin);                                                  // the white rim shoulder
  g += ell(0.25, -hh + 0.1, wellR, ry * wellR / PR, c.tinS, `opacity="0.85"`);                           // the well's shade side
  g += ell(-0.1, -hh + 0.05, wellR * 0.97, ry * wellR / PR * 0.9, c.tin);
  g += ell(0, -hh, rimR, ry * rimR / PR, "none", `stroke="${c.tinS}" stroke-width="0.32" opacity="0.8"`);
  // blue edge line + the chips (5, deterministic angles) + the highlight arc
  [0.3, 1.5, 2.55, 3.7, 5.1].forEach((a, i) => { const x = Math.cos(a) * (PR - 0.9), y = -hh + Math.sin(a) * ry * (PR - 0.9) / PR, r = 0.6 + 0.4 * hash(i + 31);
    g += `<path d="${LK.smoothPath([[x - r, y], [x - r * 0.3, y - r * 0.55 * Math.max(p, 0.5)], [x + r * 0.7, y - r * 0.3], [x + r * 0.5, y + r * 0.45], [x - r * 0.4, y + r * 0.4]], true, 0.4)}" fill="${c.rust}" stroke="${c.tinH}" stroke-width="0.16"/>`; });
  g += `<path d="M${f2(-PR * 0.8)},${f2(-hh - ry * 0.5)} Q${f2(-PR * 0.4)},${f2(-hh - ry * 0.92)} ${f2(PR * 0.1)},${f2(-hh - ry * 0.98)}" fill="none" stroke="${c.tinH}" stroke-width="0.5" stroke-linecap="round" opacity="0.9"/>`;
  g += `<path d="M${f2(-wellR * 0.5)},${f2(-hh + ry * 0.35)} Q0,${f2(-hh + ry * 0.55)} ${f2(wellR * 0.45)},${f2(-hh + ry * 0.4)}" fill="none" stroke="${c.tinS}" stroke-width="0.2" opacity="0.7"/>`;
  if (withCandle) g += withCandle(-hh, ry);
  const tilt = (state === "held" ? st.tilt ?? 0 : 0) + jr;
  return s + `<g transform="translate(${f2(jx)} 0) rotate(${f2(tilt)} 0 ${f2(-hh)})">${g}</g>`;
}

const FLAME_H = 3.4;
// the candle stub; base centre at (0, 0) in its own frame (the plate's well), pitch p
function stubSvg(c, st, t, k, p) {
  const lw = lwOf(k), E = c.E;
  let lit = st.lit ?? 1, bend = st.bend ?? 0, smoke = st.smoke ?? (st.age != null ? st.age / 1.5 : 0), sput = 0;
  const state = st.state ?? "lit", u = clamp(st.u ?? 0), dir = st.dir ?? 1;
  if (state === "bend") bend = ease(u);
  if (state === "dying") { bend = 1; lit = 1 - u; sput = 0.6 * Math.sin(u * 3.1416); }
  if (state === "out") { lit = 0; bend = 0; }
  const fm = st.flame ?? 1, lean = bend * 28 * dir;
  const H = 7, R = 1.5, ry = R * p * 1.0;
  let s = ell(0, 0.05, R * 1.55, ry * 1.5, c.tallow, `opacity="0.9"`);                                    // the wax foot on the plate
  const body = [[-R, 0.1], [R, 0.1], [R * 0.95, -H * 0.4], [R, -H + 0.5], [R * 0.7, -H], [-R * 0.7, -H], [-R, -H + 0.5], [-R * 0.95, -H * 0.45]];
  s += form(body, c.tallow, c.tallowS, lw, 5, { ten: 0.3, off: 0.55, side: -1, extra: `<path d="M${f2(-R * 0.35)},${-H + 0.2} Q${f2(-R * 0.4)},${f2(-H * 0.6)} ${f2(-R * 0.2)},${f2(-H * 0.45)}" stroke="${c.tallowH}" stroke-width="0.4" fill="none" stroke-linecap="round" opacity="0.9"/>` });
  s += `<path d="M${f2(R * 0.5)},${-H + 0.3} Q${f2(R * 0.9)},${f2(-H * 0.7)} ${f2(R * 0.6)},${f2(-H * 0.62)}" fill="${c.tallowH}" stroke="${INK}" stroke-width="${f2(lw * 0.5)}" stroke-linecap="round"/>`;   // one drip
  s += ellInk(0, -H + 0.1, R * 0.75, ry * 0.75 + 0.15, c.tallowH, lw * 0.8) + ell(0, -H + 0.15, R * 0.35, ry * 0.4, c.tallowS);   // the melt pool
  const wy = -H - 0.1;
  s += `<path d="M0,${f2(wy + 0.1)} L${f2(0.08 + lean * 0.004)},${f2(wy - 0.75)}" stroke="${INK}" stroke-width="0.28" stroke-linecap="round"/>`;
  const wk = wy - 0.7;
  if (lit > 0.02) s += flameSvg(c, 0.08, wk, lit * fm, lean, t, FLAME_H, lw, st.halo !== false, sput);
  else {
    s += ell(0.08, wk, 0.28, 0.2, c.M.ember, `opacity="${f2(clamp(1.6 - smoke * 5))}"`);
    s += smokeCurl(c, 0.08, wk, smoke, k, 18);
  }
  return { svg: s, wick: [0.08, wk], lit: lit * fm, H };
}

function candle(c, st, t, k) {
  const p = st.pitch ?? 0.3;
  let out = null;
  if (st.plate === false) { out = stubSvg(c, st, t, k, p); LAST.candle = { flame: [0.08, out.wick[1]], lit: out.lit > 0.02 ? out.lit : 0, local: true }; return out.svg; }
  const s = plateSvg(c, { ...st, state: st.plateState ?? "table" }, t, k, (top, ry) => { out = stubSvg(c, st, t, k, p); return `<g transform="translate(${f2(st.cx ?? 0)} ${f2(top + 0.3)})">${out.svg}</g>`; });
  LAST.candle = { flame: [(st.cx ?? 0) + out.wick[0], -PT * (0.35 + 0.65 * Math.min(1, p / 0.3)) + 0.3 + out.wick[1]], lit: out.lit > 0.02 ? out.lit : 0, local: true };
  return s;
}
export function candleFromLight(L, o = {}) {
  return { state: L.candle > 0.02 ? "lit" : "out", lit: L.candle > 0 ? 1 : 0, flame: L.candle > 0 ? L.flame / Math.max(0.01, L.candle) : 1, bend: L.bend, smoke: L.smoke, dir: o.dir ?? 1, pitch: o.pitch ?? 0.3 };
}

// ================================================================ BAR
const BAR_L = 130, BAR_T = 7;
export function dropAngle(u, bounce = 4) {
  u = clamp(u);
  const th = 90 * (1 - ease(Math.pow(u, 0.8)));
  const b = u > 0.9 ? bounce * Math.sin(Math.PI * clamp((u - 0.9) / 0.1)) * (1 - (u - 0.9) * 4) : 0;
  return Math.max(0, th) + Math.max(0, b);
}
function barAngle(st) { const state = st.state ?? "brackets"; return state === "drop" ? dropAngle(st.u ?? 0, st.bounce ?? 4) : state === "free" ? (st.ang ?? 0) : 0; }
function bar(c, st, t, k) {
  const lw = lwOf(k), state = st.state ?? "brackets", a = barAngle(st), pv = (st.pivot ?? "W") === "W" ? -1 : 1, h = BAR_L / 2, hb = BAR_T / 2;
  let s = "";
  if (state !== "free") for (const x of [-55, 55]) {            // the forked brackets at the door: a stem driven into the wall + two prongs
    const f = [[x - 1.7, 17], [x + 1.7, 17], [x + 1.9, 5], [x + 5.2, -6.2], [x + 2.8, -6.6], [x, -0.6], [x - 2.8, -6.6], [x - 5.2, -6.2], [x - 1.9, 5]];
    s += form(f, c.wood, c.woodS, lw, 41 + x, { ten: 0.2, off: 0.5 });
  }
  const body = [[-h, -hb + 1.1], [-h + 1, -hb], [h - 1, -hb], [h, -hb + 1.1], [h, hb - 1.1], [h - 1, hb], [-h + 1, hb], [-h, hb - 1.1]];
  let g = form(body, c.woodH, c.woodS, lw, 17, { ten: 0.12, off: 0.9, side: 0, extra:
    `<path d="M${-h + 2},${hb - 1.4} L${h - 2},${hb - 1.2} L${h - 2},${hb + 1} L${-h + 2},${hb + 1} Z" fill="${c.woodS}" opacity="0.55"/>` +
    [-52, -30, -4, 22, 44].map((x, i) => `<path d="M${x},${f2(-hb + 1.2 + hash(i + 3) * 2)} q${f2(6 + i)},${f2(jit(i + 9, 0.5))} ${f2(14 + i * 2)},${f2(jit(i + 13, 0.5))}" stroke="${c.woodS}" stroke-width="0.28" fill="none" opacity="0.7"/>`).join("") +
    ell(-34, 0.4, 1.4, 0.9, c.woodS, `opacity="0.8"`) + ell(41, -0.7, 1.1, 0.7, c.woodS, `opacity="0.8"`) +
    `<path d="M-14,${-hb + 0.6} L14,${-hb + 0.6}" stroke="${c.woodH}" stroke-width="1.4" opacity="0.65" stroke-linecap="round"/>` });
  const px = pv * h, rt = pv < 0 ? -a : a;
  s += `<g transform="rotate(${f2(rt)} ${px} 0)">${g}</g>`;
  return s;
}

// ================================================================ ONE BONE (THE bone painter of the film, mood-graded, exported as bone(); the creature takes it as o.bone)
const BONE = { long: { len: 33, w: 1.3, r: 1.15 }, mid: { len: 23, w: 1.2, r: 1.05 }, short: { len: 13, w: 1.0, r: 0.9 }, rib: { len: 20.5, w: 1.1, r: 0.6 }, knuckle: { len: 6.4, w: 0.9, r: 0.62 } };
export const BONE_LEN = Object.fromEntries(Object.entries(BONE).map(([k, v]) => [k, v.len]));
function boneSvg(c, kind, lw, o = {}) {
  const B = { ...BONE[kind] }; if (o.len) B.len = Math.max(o.len, B.r * 3); const h = B.len / 2, m = o.mirror ? -1 : 1;
  if (kind === "rib") {
    const cv = o.curve ?? 1, d = `M${-h},${f2(0.9 * m)} Q${f2(-h * 0.2)},${f2((0.9 - (0.9 + B.len * 0.34) * cv) * m)} ${h},${f2(B.len * 0.1 * m * cv)}`;
    return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${f2(B.w + lw * 2)}" stroke-linecap="round"/>` + ell(-h, 0.9 * m, B.r + lw * 0.8, B.r + lw * 0.8, INK) +
      `<path d="${d}" fill="none" stroke="${c.boneS}" stroke-width="${f2(B.w)}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c.bone}" stroke-width="${f2(B.w * 0.62)}" stroke-linecap="round" transform="translate(0 ${f2(-0.18 * m)})"/>` + ell(-h, 0.9 * m, B.r, B.r, c.bone);
  }
  const lobes = (cx, col, grow = 0) => [-1, 1].map((sy) => ell(cx, sy * B.r * 0.62, B.r + grow, B.r + grow, col)).join("");
  let s = `<g stroke="${INK}" stroke-width="${f2(lw * 1.15)}" fill="${INK}"><path d="M${-h},0 L${h},0" stroke-width="${f2(B.w + lw * 2.2)}" stroke-linecap="round"/>${lobes(-h, INK, lw * 1.1)}${lobes(h, INK, lw * 1.1)}</g>`;
  s += `<path d="M${-h},0 L${h},0" stroke="${c.boneS}" stroke-width="${f2(B.w)}" stroke-linecap="round"/>${lobes(-h, c.boneS)}${lobes(h, c.boneS)}`;
  s += `<path d="M${f2(-h)},${f2(-B.w * 0.14)} L${f2(h)},${f2(-B.w * 0.14)}" stroke="${c.bone}" stroke-width="${f2(B.w * 0.7)}" stroke-linecap="round"/>` + [-h, h].map((cx) => ell(cx, -B.r * 0.62 - 0.05, B.r * 0.9, B.r * 0.9, c.bone)).join("");
  s += `<path d="M${f2(-h + 1)},${f2(-B.w * 0.3)} L${f2(h - 1)},${f2(-B.w * 0.3)}" stroke="${c.boneH}" stroke-width="${f2(B.w * 0.2)}" stroke-linecap="round" opacity="0.7"/>`;
  return s;
}
// bone(kind, x, y, rot, k, o) -> svg of ONE bone, centre at (x, y) screen px, k px per cm, rot deg (0 = lying along +x, 90 = upright on screen, as cast/silbon.mjs).  kind: long | mid | short | rib | knuckle.
//   o = { mirror (rib), curve (rib bow 0..1, default 1), len (cm, override), shadow: 0..1 ground shadow under it (default 0) }.  Colours = LK.M at call time: call LK.mood(th) FIRST.
export function bone(kind, x, y, rot, k, o = {}) {
  if (!BONE[kind]) throw new Error(`legend-silbon-props: unknown bone kind "${kind}" (${Object.keys(BONE).join(", ")})`);
  const c = C(), lw = lwOf(k, 3.2), h = (o.len ?? BONE[kind].len) / 2;
  return `<g transform="translate(${f2(x)} ${f2(y)}) rotate(${f2(rot)}) scale(${f2(k)})">${o.shadow ? ell(0.4, 0.9, h + 0.6, 1.2, c.E.shadowGround, `opacity="${o.shadow}"`) : ""}${boneSvg(c, kind, lw, o)}</g>`;
}

function totumaSvg(c, lw, open, seed = 3) {
  const col = mix(c.wood, c.clay, 0.3), colS = mix(col, c.woodS, 0.5);
  const dome = [[-7, 0], [-7.2, -1.8], [-5.8, -5], [-2.6, -6.9], [2.6, -6.9], [5.8, -5], [7.2, -1.8], [7, 0], [0, 0.6]];
  let s = form(dome, col, colS, lw, seed, { ten: 0.45, off: 0.9, extra: `<path d="M-5,-4.6 Q-2,-6.4 1,-6.3" stroke="${mix(col, "#ffffff", 0.4)}" stroke-width="0.6" fill="none" stroke-linecap="round" opacity="0.8"/>` });
  if (open) s += ellInk(0, -6.3, 6.2, 1.5, mix(colS, INK, 0.55), lw * 0.8) + ell(0, -6.1, 5.2, 1.0, mix(colS, INK, 0.75));
  return s;
}
function totuma(c, st, t, k) { return totumaSvg(c, lwOf(k), st.open !== false); }
function tinaja(c, st, t, k) {
  const lw = lwOf(k);
  let s = ell(0, 0.4, 25, 4.4, c.shadow, `opacity="0.34"`);
  // the tinajero: two front legs splayed, a back leg, a ring at 35 cm, a cross brace
  const leg = (x0, x1, seed) => form([[x0 - 1.5, 0], [x0 + 1.5, 0], [x1 + 1.2, -36], [x1 - 1.4, -36]], c.wood, c.woodS, lw, seed, { ten: 0.1, off: 0.5 });
  s += leg(1, 2.2, 61);
  s += `<path d="M-15.6,-35 A15.8,4 0 0 1 15.6,-35" fill="none" stroke="${INK}" stroke-width="${f2(2.4 + lw)}"/><path d="M-15.6,-35 A15.8,4 0 0 1 15.6,-35" fill="none" stroke="${c.woodS}" stroke-width="2.4"/>`;
  s += leg(-19, -13, 62) + leg(19, 13, 63);
  s += `<path d="M-17,-13 L17,-12.2" stroke="${INK}" stroke-width="${f2(1.5 + lw)}" stroke-linecap="round"/><path d="M-17,-13 L17,-12.2" stroke="${c.wood}" stroke-width="1.5" stroke-linecap="round"/>`;
  // the jar: Ø45 belly, narrow neck, lip
  const jar = [[-9, -34], [-16, -39], [-21.5, -48], [-22.5, -57], [-19.5, -66], [-13.5, -74], [-10.5, -80], [-11.4, -85.4], [-9.5, -87.4], [9.5, -87.4], [11.4, -85.4], [10.5, -80], [13.5, -74], [19.5, -66], [22.5, -57], [21.5, -48], [16, -39], [9, -34], [0, -33.4]];
  // the zigzag slip band (FABLE-CHECK 15c): #d8b070, 6.4 cm = 0.25 hh high, bowed like the belly, 6 triangles a side
  const bY = (x, y0) => y0 + 2.4 * (1 - (x / 22) * (x / 22)), zz = []; for (let x = -22, j = 0; x <= 22.01; x += 3.67, j++) zz.push(`${f2(x)},${f2(bY(x, -59 + (j % 2 ? 3.2 : -3.2)))}`);
  const slip = `<path d="M${zz.join(" L")}" fill="none" stroke="${c.clayS}" stroke-width="1.5" stroke-linejoin="round" opacity="0.5" transform="translate(0.3 0.5)"/><path d="M${zz.join(" L")}" fill="none" stroke="${SLIP}" stroke-width="1.35" stroke-linejoin="round"/>` +
    [-62.2, -55.8].map((y0) => `<path d="M-22,${f2(bY(-22, y0))} Q0,${f2(bY(0, y0) + 2.4)} 22,${f2(bY(22, y0))}" fill="none" stroke="${SLIP}" stroke-width="0.7"/>`).join("");
  s += form(jar, c.clay, c.clayS, lw, 71, { ten: 0.5, off: 3.2, side: -1, extra: slip +
    `<path d="M-22,-52 Q0,-47 22,-52" stroke="${c.clayS}" stroke-width="0.7" fill="none" opacity="0.7"/><path d="M-17,-70 Q0,-66 17,-70" stroke="${c.clayS}" stroke-width="0.5" fill="none" opacity="0.6"/>` +
    `<path d="M-17,-45 Q-20.2,-56 -15.6,-68" stroke="${c.clayH}" stroke-width="1.8" fill="none" stroke-linecap="round" opacity="0.7"/>` +
    [[8, -48, 9], [14, -52, 6], [-3, -44, 7]].map(([x, y, l]) => `<path d="M${x},${y} l0.3,${l}" stroke="${c.clayS}" stroke-width="0.9" stroke-linecap="round" opacity="0.5"/>`).join("") });
  s += `<path d="M-15.6,-35 A15.8,4 0 0 0 15.6,-35" fill="none" stroke="${INK}" stroke-width="${f2(2.4 + lw)}"/><path d="M-15.6,-35 A15.8,4 0 0 0 15.6,-35" fill="none" stroke="${c.wood}" stroke-width="2.4"/>`;
  s += ellInk(0, -87.4, 11.4, 2.9, mix(c.clayS, INK, 0.6), lw * 0.8);
  if (st.totuma !== false) s += `<g transform="translate(0 -88)">${totumaSvg(c, lw, false, 5)}</g>`;
  return s;
}

// ================================================================ WALL THINGS (flat): saint + rosary, hat, cuatro
function saint(c, st, t, k) {
  const lw = lwOf(k), M = c.M;
  let s = `<path d="M0,0 L-8.2,4.4 M0,0 L8.2,4.4" stroke="${c.cordS}" stroke-width="0.3" fill="none"/>` + ajiNail(c, lw);
  const fr = [[-9, 4], [9, 4], [9, 30], [-9, 30]];
  s += form(fr, c.wood, c.woodS, lw, 81, { ten: 0.05, off: 0.5 });
  const paper = mix(M.sheet, M.clay, 0.22), mantle = M.hamGran;
  s += `<rect x="-7.6" y="5.6" width="15.2" height="22.8" fill="${paper}"/>`;
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.2832; s += line(Math.cos(a) * 5.2, 12.3 + Math.sin(a) * 5.2, Math.cos(a) * 6.8, 12.3 + Math.sin(a) * 6.8, M.cane, 0.34, 0.9); }
  s += `<path d="M-2.2,14.6 Q-6.4,17 -7,28.4 L7,28.4 Q6.4,17 2.2,14.6 Z" fill="${mantle}" stroke="${INK}" stroke-width="0.22"/>`;
  s += `<path d="M-1.2,15 Q0,23 1.2,15 L2.2,28.4 L-2.2,28.4 Z" fill="${M.blanket}" opacity="0.9"/>`;
  s += `<ellipse cx="0" cy="12.3" rx="2.1" ry="2.7" fill="${M.skin}" stroke="${INK}" stroke-width="0.2"/><path d="M-2.2,11.4 Q0,8.4 2.2,11.4 Q2.8,15 0,15.4 Q-2.8,15 -2.2,11.4 Z" fill="${mantle}" opacity="0.9"/><ellipse cx="0" cy="12.6" rx="1.5" ry="2" fill="${M.skin}"/>`;
  s += `<ellipse cx="3.6" cy="20" rx="1.4" ry="1.7" fill="${M.skin}" stroke="${INK}" stroke-width="0.18"/><path d="M2.4,21.4 Q4,26.6 6.4,23.4 Q5.6,20.8 2.4,21.4 Z" fill="${M.sheet}" stroke="${INK}" stroke-width="0.18"/>`;
  s += `<path d="M-3.4,5.9 Q0,4.9 3.4,5.9" stroke="${INK}" stroke-width="0.2" fill="none"/><path d="M-5.2,27.6 Q0,26 5.2,27.6" stroke="${M.cane}" stroke-width="0.4" fill="none"/>`;
  s += `<rect x="-7.6" y="5.6" width="15.2" height="22.8" fill="none" stroke="${INK}" stroke-width="0.3"/>`;
  // the rosary draped from the top right corner down the frame edge: 18 beads, a cross
  const pts = Array.from({ length: 19 }, (_, i) => { const u = i / 18; return [10.4 + Math.sin(u * 5) * 1.1 + u * 1.2, 4.4 + u * 33]; });
  s += `<path d="M${pts.map((p) => `${f2(p[0])},${f2(p[1])}`).join(" L")}" stroke="${INK}" stroke-width="0.36" fill="none"/>`;
  pts.forEach((p, i) => { s += ellInk(p[0], p[1], i % 6 === 5 ? 0.78 : 0.55, i % 6 === 5 ? 0.78 : 0.55, i % 6 === 5 ? c.woodS : c.wood, lw * 0.5); });
  const e = pts[18];
  s += `<path d="M${f2(e[0])},${f2(e[1] + 0.8)} l0,5 M${f2(e[0] - 1.6)},${f2(e[1] + 2.4)} l3.2,0" stroke="${INK}" stroke-width="${f2(0.9 + lw * 0.5)}" stroke-linecap="round"/><path d="M${f2(e[0])},${f2(e[1] + 0.8)} l0,5 M${f2(e[0] - 1.6)},${f2(e[1] + 2.4)} l3.2,0" stroke="${c.cord}" stroke-width="0.7" stroke-linecap="round"/>`;
  return s;
}
function hat(c, st, t, k) {
  const lw = lwOf(k), M = c.M, felt = mix(M.cane, M.woodT, 0.45), feltS = mix(felt, M.caneL, 0.5);
  let s = ajiNail(c, lw) + `<g transform="rotate(-7 0 8)">`;
  s += form([[-19, 10], [-18, 7.4], [-9, 5.6], [9, 5.6], [18, 7.4], [19, 10], [12, 13], [0, 13.6], [-12, 13], ], felt, feltS, lw, 91, { ten: 0.4, off: 1.1 });
  s += form([[-8.4, 8.2], [-8, 1.2], [-5.6, -2.6], [-1.2, -3.4], [1.6, -2.2], [5.2, -3.2], [8, 1.4], [8.6, 8.4], [0, 9.6]], felt, feltS, lw, 92, { ten: 0.45, off: 1.4, extra: `<path d="M-1,-3 Q0,2 1,-3" stroke="${feltS}" stroke-width="0.5" fill="none"/>` });
  s += `<path d="M-8.5,5.6 Q0,7.6 8.5,5.6 L8.6,7.6 Q0,9.6 -8.5,7.6 Z" fill="${M.pot}" stroke="${INK}" stroke-width="0.2"/>`;
  return s + `</g>`;
}
function cuatro(c, st, t, k) {
  const lw = lwOf(k), M = c.M, wood = mix(M.wood, M.clay, 0.25), woodS = mix(wood, M.woodT, 0.5), neck = mix(M.woodT, M.wood, 0.5);
  let s = ajiNail(c, lw);
  s += form([[-2.8, 4], [2.8, 4], [3, 14], [-3, 14]], neck, mix(neck, INK, 0.3), lw, 95, { ten: 0.05, off: 0.4 });
  [[-3.2, 6], [-3.2, 10], [3.2, 6], [3.2, 10]].forEach(([x, y]) => { s += ellInk(x, y, 0.7, 0.9, c.cord, lw * 0.5); });
  s += form([[-1.9, 14], [1.9, 14], [1.8, 42], [-1.8, 42]], neck, mix(neck, INK, 0.3), lw, 96, { ten: 0.05, off: 0.4 });
  s += form([[-1.8, 36], [-9.5, 40], [-11.5, 48], [-9.4, 55], [-8.2, 59.5], [-11.8, 66], [-14, 74], [-11.5, 81], [0, 83], [11.5, 81], [14, 74], [11.8, 66], [8.2, 59.5], [9.4, 55], [11.5, 48], [9.5, 40], [1.8, 36]], wood, woodS, lw, 97, { ten: 0.45, off: 2.2, extra: `<path d="M-7,44 Q-9,52 -6,58" stroke="${mix(wood, "#ffffff", 0.35)}" stroke-width="1.1" fill="none" stroke-linecap="round" opacity="0.8"/>` });
  s += ellInk(0, 56.5, 3.9, 3.9, mix(M.under, INK, 0.2), lw * 0.8) + `<rect x="-5.6" y="71" width="11.2" height="1.6" fill="${neck}" stroke="${INK}" stroke-width="0.2"/>`;
  [-1.2, -0.4, 0.4, 1.2].forEach((x, i) => { s += line(x * 0.9, 14, x * 3.6, 71.6, mix(M.bone, M.cane, 0.4), 0.14, 0.9); void i; });
  [20, 26, 32].forEach((y) => { s += line(-1.8, y, 1.8, y, M.bone, 0.2, 0.7); });
  return s;
}
function tapara(c, st, t, k) {
  const lw = lwOf(k), M = c.M, col = mix(M.cane, M.mud, 0.38), colS = mix(col, M.caneL, 0.5), n = Math.min(3, st.n ?? 1);
  let s = "";
  for (let i = 0; i < n; i++) {
    const x = i * 22, cl = 9 + 4 * hash(i + 71), top = cl;
    const g = [[-1.6, top], [1.6, top], [2.4, top + 4.5], [5.2, top + 7], [7.6, top + 12.5], [7.2, top + 17], [3.8, top + 20], [0, top + 20.6], [-3.8, top + 20], [-7.2, top + 17], [-7.6, top + 12.5], [-5.2, top + 7], [-2.4, top + 4.5]];
    s += `<g transform="translate(${x} 0) rotate(${f2(jit(i + 5, 2))})">` + `<path d="M0,0 L0,${f2(top)}" stroke="${INK}" stroke-width="${f2(0.5 + lw)}"/><path d="M0,0 L0,${f2(top)}" stroke="${c.cord}" stroke-width="0.5"/>` +
      form(g, col, colS, lw, 101 + i, { ten: 0.5, off: 1.6, extra: `<path d="M-5,${top + 10} Q-5.6,${top + 15} -2.6,${top + 18}" stroke="${mix(col, "#ffffff", 0.4)}" stroke-width="0.9" fill="none" stroke-linecap="round" opacity="0.8"/>` + blob(3, top + 14.5, 1.6, colS, 0.5, i + 3) }) +
      `<path d="M-1.9,${top + 1.5} L1.9,${top + 1.5}" stroke="${c.cord}" stroke-width="0.7" stroke-linecap="round"/></g>`;
  }
  return s;
}
function taburete(c, st, t, k) {
  const lw = lwOf(k), M = c.M, p = st.pitch ?? 0.3, hide = mix(M.sheet, M.clay, 0.3), spot = mix(M.pot, M.woodT, 0.5);
  let s = ell(0, 0.3, 17, 17 * p * 0.8, c.shadow, `opacity="0.3"`);
  const leg = (x0, x1, seed) => form([[x0 - 1.3, 0], [x0 + 1.3, 0], [x1 + 1.1, -26], [x1 - 1.1, -26]], c.wood, c.woodS, lw, seed, { ten: 0.1, off: 0.4 });
  s += leg(-9, -11, 111) + leg(9, 11, 112);
  s += `<path d="M-10,-9 L10,-9" stroke="${INK}" stroke-width="${f2(1.2 + lw)}" stroke-linecap="round"/><path d="M-10,-9 L10,-9" stroke="${c.wood}" stroke-width="1.2" stroke-linecap="round"/>`;
  s += form([[-15, -26], [-15.5, -29.5], [-9, -31.2], [9, -31.2], [15.5, -29.5], [15, -26], [8, -24.6], [-8, -24.6]], hide, mix(hide, M.caneL, 0.4), lw, 113, { ten: 0.4, off: 0.9, extra: ell(-6, -27.6, 4, 1.8, spot, `opacity="0.85"`) + ell(8, -28.6, 3, 1.4, spot, `opacity="0.85"`) });
  s += ellInk(0, -29.6, 15.4, 15.4 * p, hide, lw) + ell(-4, -29.8, 5.4, 5.4 * p, spot, `opacity="0.85"`) + ell(7.5, -29.4, 3.2, 3.2 * p, spot, `opacity="0.85"`);
  s += ell(0, -29.6, 11, 11 * p, "none", `stroke="${mix(hide, M.caneL, 0.5)}" stroke-width="0.3"`);
  return s;
}

// ================================================================ grips (local cm)
export const GRIPS = {
  aji: { top: { p: [0, 3.2], pose: "hold", note: "the fist closes on the bunched top of the string (held, slap); the loop over the nail otherwise" } },
  bone: { c: { p: [0, 0], pose: "pinch", note: "pinched at the middle of the shaft" } },
  totuma: { rim: { p: [-7, -6], pose: "hold", note: "the cup's rim" } },
};
export function gripPoint(kind, st = {}, which) {
  const g = (p, pose = "hold") => ({ p, pose });
  switch (kind) {
    case "aji": return g([0, 3.2]);
    case "plate": case "candle": {
      const pi = st.pitch ?? 0.3, hh = PT * (0.35 + 0.65 * Math.min(1, pi / 0.3)), ry = PR * pi, w = which ?? "rimS";
      return w === "rimN" ? g([0, -hh - ry + 0.3], "pinch") : w === "rimW" ? g([-PR + 0.5, -hh], "pinch") : w === "rimE" ? g([PR - 0.5, -hh], "pinch") : w === "c" ? g([0, -hh], "hold") : g([0, -hh + ry - 0.3], "pinch");
    }
    case "bar": {
      const a = barAngle(st), pv = (st.pivot ?? "W") === "W" ? -1 : 1, rt = pv < 0 ? -a : a, base = which === "endW" ? [-58, 0] : which === "endE" ? [58, 0] : [0, 0];
      const q = rot2([base[0] - pv * 65, 0], rt); return g([q[0] + pv * 65, q[1]], "hold");
    }
    case "bone": { const h = BONE[st.kind ?? "long"].len / 2 * 0.8; return g(which === "endW" ? [-h, 0] : which === "endE" ? [h, 0] : [0, 0], "pinch"); }
    case "totuma": return g([-7, -6]);
    case "tinaja": return g([-7, -92]);
    default: return g([0, 0]);
  }
}

// ================================================================ placing flat props in a world view
const viewOf = (v) => (typeof v === "string" ? SW.view(v) : v);
// a flat prop on a wall: local +x runs along uDir (3D unit), local +y runs DOWN; P3 = where the origin is.  -> { tf, k }
export function wallMatrix(view, P3, uDir = [1, 0, 0]) {
  const cam = SW.camera(viewOf(view)), q0 = cam.project(P3), qu = cam.project([P3[0] + uDir[0] * 10, P3[1] + uDir[1] * 10, P3[2] + uDir[2] * 10]), qv = cam.project([P3[0], P3[1], P3[2] - 10]);
  const a = (qu.x - q0.x) / 10, b = (qu.y - q0.y) / 10, c = (qv.x - q0.x) / 10, d = (qv.y - q0.y) / 10;
  return { tf: `matrix(${f2(a * 1000) / 1000} ${f2(b * 1000) / 1000} ${f2(c * 1000) / 1000} ${f2(d * 1000) / 1000} ${f2(q0.x)} ${f2(q0.y)})`, k: (Math.hypot(a, b) + Math.hypot(c, d)) / 2, x: q0.x, y: q0.y, s: q0.s };
}
// an upright prop standing / hanging at a world point: the billboard x, y, k (px per cm there)
export function at(view, P3) { const q = SW.camera(viewOf(view)).project(P3); return { x: q.x, y: q.y, k: q.s }; }

// ================================================================ prop()
const DRAW = { aji, nail: (c, st, t, k) => aji(c, { ...st, state: "nail" }, t, k), plate: (c, st, t, k) => plateSvg(c, st, t, k), candle, bar, bone: (c, st, t, k) => boneSvg(c, st.kind ?? "long", lwOf(k), st), tinaja, totuma, saint, hat, cuatro, tapara, taburete };
export function prop(kind, x, y, k, st = {}, t = 0) {
  const fn = DRAW[kind]; if (!fn) throw new Error(`legend-silbon-props: unknown kind "${kind}" (${KINDS.join(", ")})`);
  k = st.k ?? k;
  const c = C(), fx = st.flip ? -1 : 1, id = st.id ?? kind;
  const inner = fn(c, st, t, k);
  let T, tf;
  if (st.tf) { tf = st.flip ? `${st.tf} scale(-1 1)` : st.tf; T = { x: st.x ?? x, y: st.y ?? y, rot: 0 }; }
  else {
    if (st.hand) { const g = gripPoint(kind, st, st.grip); T = heldProp({ id, hand: st.hand, by: st.by, grip: [g.p[0] * fx, g.p[1]], k, turn: st.turn ?? false, rot0: st.rot ?? 0, state: st.state }); }
    else if (st.on) T = restOn({ id, on: st.on, x: st.x, s: st.s, base: [0, 0], k, state: st.state });
    else T = { x, y, rot: st.rot ?? 0 };
    tf = `translate(${f2(T.x)} ${f2(T.y)}) rotate(${f2(T.rot)}) scale(${f2(fx * k)} ${f2(k)})`;
  }
  const sp = (p) => { const q = rot2([p[0] * fx * k, p[1] * k], T.rot); return [T.x + q[0], T.y + q[1]]; };
  if (kind === "candle" && LAST.candle?.local) { LAST.candle = { flame: sp(LAST.candle.flame), lit: LAST.candle.lit, at: [T.x, T.y] }; }
  if (kind === "plate") LAST.plate = { at: [T.x, T.y], k };
  return `<g transform="${tf}">${inner}</g>`;
}


// ================================================================ THE BONE ROW (206, ONE rank; FABLE-CHECK 6)
export const ROW_N = 206, ROW_CLOSE = 30, ROW_TILT = 8;
// R2 (11 Dec 2026, FIX-PASS): rank 2 (101-198) and rank 3 (199-204, 205) of the one slot rule.  RANK2.x0 62 (not 60): staggered 2 cm against rank 1 (64, 60, 56 ...) so a rank-2 bone never
// lies on the same line as the rank-1 bone 12 cm behind it (they read as one long bone).  RANK3 = p3a's virtual slots: on rank 1's line, 62 .. 42 (4 cm), each midway between two rank-1
// bones (64 / 60 ...), all within his reach; any y north of -392 puts them inside the sack's footprint (sack r ~22 cm round (35, -415)), south of -376 is out of his reach.
export const RANK2 = { y: -380, x0: 62 }, RANK3 = { y: -392, x0: 62, x1: 42, b205: [106, -392] };
let SLOTS = null;
// the row's geometry is READ from SW.PLAN.ROW at run time: y = R.y | R.line | the mean of R.lines; pitch = R.pitch | R.spacing (4); x = [west, east]; h.
function rowGeo() {
  const R = SW.PLAN.ROW, ys = R.lines ?? [R.y ?? R.line ?? -418];
  return { y: R.y ?? R.line ?? ys.reduce((a, v) => a + v, 0) / ys.length, pitch: R.pitch ?? R.spacing ?? 4, x0: R.x[0], x1: R.eastX ?? R.x[1], h: R.h ?? 2, wall: SW.PLAN.HOUSE.x0 + 14 };
}
function slots() {
  if (SLOTS) return SLOTS;
  const G = rowGeo(), last = SW.PLAN.LASTBONE, body = ROW_N - 1;
  let units = [];
  for (let i = 0; i < 22; i++) units.push("long"); for (let i = 0; i < 16; i++) units.push("mid"); for (let i = 0; i < 12; i++) units.push("short"); for (let i = 0; i < 24; i++) units.push("ribs");
  units = units.map((kd, i) => ({ kd, o: hash(i * 7.31 + 3.1) })).sort((a, b) => a.o - b.o).map((u) => u.kd);
  const first = units.indexOf("long"); if (first > 0) [units[0], units[first]] = [units[first], units[0]];
  const lastL = units.lastIndexOf("long"); [units[units.length - 1], units[lastL]] = [units[lastL], units[units.length - 1]];
  const starts = [30, 78, 126, 172], out = []; let ci = 0, ui = 0;
  const push = (kind, mirror) => out.push({ kind, mirror });
  while (out.length < ROW_N) {
    if (ci < starts.length && out.length >= starts[ci]) { for (let j = 0; j < 27 && out.length < ROW_N; j++) push("knuckle", false); ci++; continue; }
    if (ui >= units.length) { push("knuckle", false); continue; }
    const u = units[ui++];
    if (u === "ribs") { push("rib", true); if (out.length < ROW_N) push("rib", false); } else push(u, false);   // a rib pair bows APART
  }
  // R2 (11 Dec): THE ONE SLOT RULE, see boneAt.  Rank 1 = bones 1-100 (index 0..99): x1 - pitch i (the row grows WEST from the east end); from index ROW_CLOSE on it runs on at the old even,
  // tighter step (out of frame in a close view; a pale band in H-WIDE) - the same x as before for 1-100.  Rank 2 = 101-198 on y RANK2.y, from x RANK2.x0 west by the same rule.
  // Rank 3 = 199-204 on y RANK3.y, x RANK3.x0 .. x1 (within his reach, between rank 1's bones 1-6); 205 at RANK3.b205; 206 = PLAN.LASTBONE beside the plate.
  const xc = G.x1 - G.pitch * ROW_CLOSE, xw = Math.min(G.wall, xc - G.pitch), tailStep = (xc - xw) / (body - 1 - ROW_CLOSE);
  const tilt = (i) => ROW_TILT * 0.62 * Math.sin(i * 0.37 + 1.3) + jit(i * 1.7 + 5, ROW_TILT * 0.18);   // a slow lean + a small jitter: |tilt| <= 6.5 deg, neighbours differ by < 3 deg so they never cross
  const runX = (x0, j) => (j < ROW_CLOSE ? x0 - G.pitch * j : x0 - G.pitch * ROW_CLOSE - tailStep * (j - ROW_CLOSE));
  SLOTS = out.map((s, i) => {
    const len = BONE[s.kind].len, n = i + 1, base = { kind: s.kind, len, line: 0, mirror: s.mirror, n };
    if (n === ROW_N) return { ...base, p3: [last[0], last[1], last[2]], ang: -4, mirror: false, rank: 0 };
    if (n === 205) return { ...base, p3: [RANK3.b205[0], RANK3.b205[1], G.h], ang: tilt(i), rank: 0 };
    if (n >= 199) { const j = n - 199; return { ...base, p3: [lerp(RANK3.x0, RANK3.x1, j / 5) + jit(i * 1.9 + 2, 0.3), RANK3.y + jit(i * 2.3 + 4, 0.9), G.h], ang: tilt(i), rank: 3 }; }
    if (n >= 101) { const j = n - 101; return { ...base, p3: [runX(RANK2.x0, j) + jit(i * 1.9 + 2, 0.3), RANK2.y + jit(i * 2.3 + 4, 0.9), G.h], ang: tilt(i), rank: 2 }; }
    return { ...base, p3: [runX(G.x1, i) + jit(i * 1.9 + 2, 0.3), G.y + jit(i * 2.3 + 4, 0.9), G.h], ang: tilt(i), rank: 1 };
  });
  return SLOTS;
}
export const rowSlot = (i) => slots()[Math.max(0, Math.min(ROW_N - 1, i))];
export const rowCounts = () => { const o = {}; slots().forEach((s) => { o[s.kind] = (o[s.kind] ?? 0) + 1; }); return o; };

// boneRow(n, view, o): the first n bones, far to near, the newest on top.  Close (bone pitch >= 3.4 px): every bone; far (H-WIDE): the bones past ROW_CLOSE (and, further out, all) fold into one pale band wall to wall.
export function boneRow(n, view, o = {}) {
  const cam = SW.camera(viewOf(view)), c = C(), E = c.E, N = Math.round(clamp(n, 0, ROW_N, 0)), from = o.from ?? 0, S = slots(), G = rowGeo(), items = [], PX = 3.4;
  const sc = cam.project([(G.x0 + G.x1) / 2, G.y, G.h]).s, headBand = G.pitch * sc < PX, tailBand = !headBand && (S[ROW_CLOSE + 1].p3[0] - S[ROW_CLOSE + 2].p3[0]) * sc < PX;
  // R2: the fold is per rank (ranks 1 and 2 fold their tails past ROW_CLOSE in a mid view; every rank folds in a far view); the newest bone always stays a bone
  const rankStart = { 1: 0, 2: 100, 3: 198 }, folded = (i) => { const r = S[i].rank; if (!r || i === N - 1) return false; return headBand || (tailBand && r < 3 && i - rankStart[r] >= ROW_CLOSE); };
  const bands = {};
  for (let i = from; i < N; i++) {
    if (folded(i)) { const r = S[i].rank, B = (bands[r] ??= { xa: -1e9, xb: 1e9, y: r === 1 ? G.y : r === 2 ? RANK2.y : RANK3.y }); B.xa = Math.max(B.xa, S[i].p3[0] + 2); B.xb = Math.min(B.xb, S[i].p3[0] - 2); continue; }
    const s = S[i], P = s.p3, a = rad(s.ang), hx = Math.sin(a) * s.len / 2, hy = Math.cos(a) * s.len / 2, q0 = cam.project(P);
    if (cam.depth(P) <= 14 || q0.x < -120 - s.len * q0.s || q0.x > 1200 + s.len * q0.s || q0.y < -200 || q0.y > 2120) continue;
    const q1 = cam.project([P[0] + hx, P[1] + hy, P[2]]), q2 = cam.project([P[0] - hx, P[1] - hy, P[2]]), qp = cam.project([P[0] + 5 * Math.cos(a), P[1] - 5 * Math.sin(a), P[2]]);
    const Ls = Math.hypot(q1.x - q2.x, q1.y - q2.y), ang = Math.atan2(q1.y - q2.y, q1.x - q2.x) * 180 / Math.PI, sx = Math.max(0.04, Ls / s.len), sy = Math.max(0.04, Math.hypot(qp.x - q0.x, qp.y - q0.y) / 5);
    items.push({ i, s, q0, ang, sx, sy, z: q0.z, last: i === N - 1 });
  }
  items.sort((a, b) => (a.last - b.last) || (b.z - a.z) || (a.i - b.i));
  const sh = o.shadow ?? 0.3; let out = "";
  for (const r of [1, 3, 2]) {   // the bands: one pale strip along each folded rank, far rank first, as long as the longest bone lying there
    const B = bands[r]; if (!B) continue;
    const xa = B.xa, xb = B.xb, hw = 16, y0 = B.y - hw, y1 = B.y + hw, pr = (x, y) => cam.project([x, y, G.h]);
    const q = [pr(xa, y0), pr(xb, y0), pr(xb, y1), pr(xa, y1)], pts = q.map((p) => `${f2(p.x)},${f2(p.y)}`).join(" "), ink = Math.max(1.2, 0.07 * sc);
    out += `<polygon points="${q.map((p) => `${f2(p.x + 1)},${f2(p.y + 3)}`).join(" ")}" fill="${E.shadowGround}" opacity="${sh}"/>`;
    out += `<polygon points="${pts}" fill="${c.boneS}" stroke="${INK}" stroke-width="${f2(ink)}" stroke-linejoin="round"/>`;
    const m0 = pr(xa, B.y - hw * 0.35), m1 = pr(xb, B.y - hw * 0.35), m2 = pr(xa, B.y + hw * 0.1), m3 = pr(xb, B.y + hw * 0.1);
    out += `<polygon points="${f2(q[0].x)},${f2(q[0].y)} ${f2(q[1].x)},${f2(q[1].y)} ${f2(m3.x)},${f2(m3.y)} ${f2(m2.x)},${f2(m2.y)}" fill="${c.bone}"/>`;
    const cy = (q[0].y + q[3].y) / 2, hpx = Math.abs(q[3].y - q[0].y), pp = Math.max(1.2, 1.47 * sc);   // stripes: one dash per bone of the tail
    out += `<path d="M${f2(q[0].x)},${f2(cy)} L${f2(q[1].x)},${f2(cy)}" stroke="${c.boneS}" stroke-width="${f2(hpx * 0.8)}" stroke-dasharray="${f2(pp * 0.35)} ${f2(pp * 0.65)}" opacity="0.5"/>`;
    out += `<path d="M${f2(m0.x)},${f2(m0.y)} L${f2(m1.x)},${f2(m1.y)}" stroke="${c.boneH}" stroke-width="${f2(Math.max(1, 0.05 * sc))}" opacity="0.7"/>`;
  }
  const tfOf = (it) => `translate(${f2(it.q0.x)} ${f2(it.q0.y)}) rotate(${f2(it.ang)}) scale(${f2(it.sy)})`;
  for (const it of items) {
    const lw = lwOf(it.sy, 3.2), B = BONE[it.s.kind], eff = Math.max(it.sx * B.len / it.sy, B.r * 3);
    let g = ell(0.4, 0.9, eff / 2 + 0.6, 1.2, E.shadowGround, `opacity="${sh}"`);
    if (it.last && o.highlight) g += `<path d="M${f2(-eff / 2)},0 L${f2(eff / 2)},0" stroke="${E.moonPool}" stroke-width="${f2(B.w + 3.4)}" stroke-linecap="round" opacity="0.8"/>`;
    g += boneSvg(c, it.s.kind, lw, { mirror: it.s.mirror, len: eff, curve: 0.2 });
    out += `<g transform="${tfOf(it)}">${g}</g>`;
  }
  const nw = items[items.length - 1];
  if (nw && nw.last && o.age != null && o.age >= 0 && o.age < 0.2) {                 // dust puff on the newest bone, 6 f
    const u = o.age / 0.2, s = nw.q0.s ?? Math.max(nw.sx, nw.sy);
    for (let j = 0; j < 7; j++) { const a = j / 7 * 6.2832 + jit(j + 40, 0.4), r = (0.8 + 1.6 * u) * (0.8 + 0.5 * hash(j + 50)) * s, d = (1.2 + 5 * u) * s * (0.7 + 0.5 * hash(j + 60));
      out += `<circle cx="${f2(nw.q0.x + Math.cos(a) * d)}" cy="${f2(nw.q0.y - 0.6 * s - Math.abs(Math.sin(a)) * d * 0.55 - u * 2 * s)}" r="${f2(r)}" fill="${c.dust}" opacity="${f2(0.6 * (1 - u))}"/>`; }
  }
  return `<g>${out}</g>`;
}

// ================================================================ R2 (11 Dec 2026): the slot rule, the drop, ONE plate, ONE sack
// boneAt(n) -> { n, rank (1 | 2 | 3 | 0 = 205 / 206 alone), kind, len (cm), p3 [x, y, h], ang (deg, plan tilt off the y axis), mirror } for counts 1..206 (the ONE slot rule; rowSlot(i) = boneAt(i + 1)).
export const boneAt = (n) => slots()[Math.max(1, Math.min(ROW_N, Math.round(n))) - 1];

// boneDrop(n, u, o) -> the pose of bone n falling from his fingertip into its slot, u 0..1 over the drop (10-12 f: o.frames, the caller maps time to u):
//   fall u 0..0.55 (gravity: h ~ 1 - u^2; the low end leads, tip0 -> 18 deg), TOUCHDOWN at 0.55 (the low end on the earth), one small bounce 0.55..0.78 (hop <= 4 cm, tips over to -6 deg),
//   settle 0.78..1 (tip -> 0, FLAT on the earth: centre h = the slot's h; never left on a tip).  o = { from: [x, y, h] plan cm of the centre at u 0 (default the slot + 36 cm up), tip0 62 (deg) }.
//   -> { n, kind, len, mirror, p3 (centre), ang, tip (deg, + = the slot's +y end up), h, phase "fall" | "bounce" | "settle" | "rest", touch (u at touchdown), ends [P+, P-] (3D) }
export const DROP_TOUCH = 0.55, DROP_BOUNCE = 0.78;
export function boneDrop(n, u, o = {}) {
  const S = boneAt(n), P = S.p3, len = S.len, u1 = clamp(u), from = o.from ?? [P[0], P[1], P[2] + 36], tip0 = o.tip0 ?? 62, hop = Math.min(4, 0.12 * len);
  let tip, hC, xy, phase;
  if (u1 < DROP_TOUCH) { const v = u1 / DROP_TOUCH; phase = "fall"; tip = lerp(tip0, 18, ease(v)); xy = [lerp(from[0], P[0], ease(v)), lerp(from[1], P[1], ease(v))]; hC = lerp(from[2], P[2], v * v); }
  else if (u1 < DROP_BOUNCE) { const v = (u1 - DROP_TOUCH) / (DROP_BOUNCE - DROP_TOUCH); phase = "bounce"; tip = lerp(18, -6, ease(v)); xy = [P[0], P[1]]; hC = P[2] + hop * Math.sin(Math.PI * v); }
  else { const v = (u1 - DROP_BOUNCE) / (1 - DROP_BOUNCE); phase = u1 >= 1 ? "rest" : "settle"; tip = -6 * (1 - ease(v)) * Math.cos(Math.PI * v * 0.5); xy = [P[0], P[1]]; hC = P[2]; }
  const rest = Math.abs(Math.sin(rad(tip))) * len / 2 + P[2], h = Math.max(hC, rest);   // never under the earth: the lower end touches at most
  const a = rad(S.ang), ct = Math.cos(rad(tip)), d = [Math.sin(a) * ct * len / 2, Math.cos(a) * ct * len / 2, Math.sin(rad(tip)) * len / 2];
  const C3 = [xy[0], xy[1], h];
  return { n: S.n, kind: S.kind, len, mirror: S.mirror, p3: C3, ang: S.ang, tip, h, phase, touch: DROP_TOUCH, ends: [[C3[0] + d[0], C3[1] + d[1], C3[2] + d[2]], [C3[0] - d[0], C3[1] - d[1], C3[2] - d[2]]] };
}
// boneDropSvg(n, u, view, o) -> svg of the falling bone (+ its shadow on the earth, + a dust puff for 6 f after touchdown).  o.fromScreen { x, y }: his fingertip on screen at u 0 - the drawn bone
//   starts there and the offset eases out by touchdown; o.frames (default 11) only times the puff.  Colours: LK.mood(th) first.
export function boneDropSvg(n, u, view, o = {}) {
  const cam = SW.camera(viewOf(view)), b = boneDrop(n, u, o), c = C(), q1 = cam.project(b.ends[0]), q2 = cam.project(b.ends[1]), q0 = cam.project(b.p3);
  let dx = 0, dy = 0;
  if (o.fromScreen) { const s0 = cam.project(boneDrop(n, 0, o).p3), w = 1 - ease(clamp(u / DROP_TOUCH)); dx = (o.fromScreen.x - s0.x) * w; dy = (o.fromScreen.y - s0.y) * w; }
  const k = q0.s, Ls = Math.hypot(q1.x - q2.x, q1.y - q2.y), ang = Math.atan2(q1.y - q2.y, q1.x - q2.x) * 180 / Math.PI, eff = Math.max(Ls / k, BONE[b.kind].r * 3);
  const g0 = cam.project([b.p3[0], b.p3[1], 2]), lift = clamp((b.h - 2) / 36), shO = 0.3 * (1 - 0.7 * lift);
  let out = `<g transform="translate(${f2(g0.x)} ${f2(g0.y)}) scale(${f2(k)})">${ell(0.4, 0.9, b.len / 2 * (1 - 0.3 * lift) + 0.6, 1.2 * (1 + lift), c.E.shadowGround, `opacity="${f2(shO)}"`)}</g>`;
  out += `<g transform="translate(${f2(q0.x + dx)} ${f2(q0.y + dy)}) rotate(${f2(ang)}) scale(${f2(k)})">${boneSvg(c, b.kind, lwOf(k, 3.2), { mirror: b.mirror, len: eff, curve: 0.2 })}</g>`;
  const fr = o.frames ?? 11, age = (u - DROP_TOUCH) * fr / 30;
  if (age >= 0 && age < 0.2) { const uu = age / 0.2; for (let j = 0; j < 7; j++) { const a = j / 7 * 6.2832 + jit(j + 40, 0.4), r = (0.8 + 1.6 * uu) * (0.8 + 0.5 * hash(j + 50)) * k, d = (1.2 + 5 * uu) * k * (0.7 + 0.5 * hash(j + 60));
    out += `<circle cx="${f2(g0.x + Math.cos(a) * d)}" cy="${f2(g0.y - 0.6 * k - Math.abs(Math.sin(a)) * d * 0.55 - uu * 2 * k)}" r="${f2(r)}" fill="${c.dust}" opacity="${f2(0.6 * (1 - uu))}"/>`; } }
  return `<g>${out}</g>`;
}

// plate(view, st) -> svg: THE plate of every shot (21-27).  The ellipse comes from the view (pitch = the projected ry / rx at the plate), the moonlit look on the floor (st.moon, default 1 on the
//   floor, 0 on the table), the same ink in every view.  st = { at: [x, y, h] plan (default PLAN.PLATE; the table: ANCHORS.tablePlate), x, y (screen override of the origin: a plate she pushes /
//   holds; k then from `at`), state "floor" | "table" | "held", moon, ring, tilt, id, hand / by / grip (held: as prop()) }.  Origin = base centre.
export function plate(view, st = {}) {
  const cam = SW.camera(viewOf(view)), P = st.at ?? SW.PLAN.PLATE, q0 = cam.project(P), qx = cam.project([P[0] + PR, P[1], P[2]]), qy = cam.project([P[0], P[1] + PR, P[2]]);
  const rx = Math.hypot(qx.x - q0.x, qx.y - q0.y), ry = Math.abs(qy.y - q0.y), pitch = clamp(ry / Math.max(1e-6, rx), 0.1, 1), state = st.state ?? "floor";
  return prop("plate", st.x ?? q0.x, st.y ?? q0.y, st.k ?? q0.s, { id: "plate", ...st, state, pitch: st.pitch ?? pitch, moon: st.moon ?? (state === "table" ? 0 : 1) }, st.t ?? 0);
}

// sack(view, st) -> { back, front, svg, lip, top, inFrame }: THE sack (the creature's painter, cast/silbon.mjs S.sack) at PLAN.SACK on the EARTH (h 0: p2a drew it at h 8, floating) in any room view;
//   k = 25.5 x the scale there.  st passes to S.sack: open 0..1, bow, rattle, squash, bone (default: SP.bone).  Behind the camera: empty strings.
export function sack(view, st = {}) {
  const cam = SW.camera(viewOf(view)), P = [SW.PLAN.SACK[0], SW.PLAN.SACK[1], 0], q = cam.project(P);
  if (cam.depth(P) <= 40) return { back: "", front: "", svg: "", lip: null, top: null, inFrame: false };
  const k = 25.5 * q.s, r = CAST.sack({ x: q.x, y: q.y, k, bone: (kind, x, y, rot, kk) => bone(kind, x, y, rot, kk / 25.5), ...st });
  return { ...r, inFrame: q.x > -2 * k && q.x < 1080 + 2 * k && q.y > -k && q.y < 1920 + 3 * k };
}
