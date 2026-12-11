// El Silbon (Venezuela, Llanos legend): THE SMALL PROPS (builder K7, 11 Dec 2026). The props carry the story: the ají string (slap, shot 7), the candle on its plate (lit 6-18,
// dies in 19), the tin plate the girl pushes (22-26), the bone row he counts (16-26), the bar, sack, tinaja and the wall things. Colours = LK.M of legend-silbon-look.mjs (mood(th) FIRST).
// ============================== USAGE ==============================
//   import * as SP from "./legend-silbon-props.mjs";
//   SP.prop(kind, x, y, k, st = {}, t = 0) -> svg string (one <g>, no <svg> wrapper).  x, y = screen px of the prop's ORIGIN, k = px per cm, t = seconds (flicker, swing, shiver only).
//     Every prop is drawn in LOCAL CENTIMETRES (+y down, origin below) and laid with translate(x y) rotate(st.rot) scale(+-k k).  st.flip mirrors left-right.
//     PLACE (first match wins): st.hand (+ st.by "gran.R"): heldProp (contacts.mjs; hand = { wrist, ang, scale, pose } | { grip: [x, y], ang }) puts the prop's GRIP POINT into the hand's grip
//     point, upright (turn false; st.turn true turns it with the hand); st.on (+ st.x | st.s): restOn a contacts.mjs surface; st.tf (+ st.k): a ready SVG transform, see wallMatrix / floorMatrix;
//     else x, y.  Common st keys: id (unique id stem when a kind is drawn twice in one frame), rot, flip, halo false (no flame halo).
//   SP.gripPoint(kind, st, which) -> { p: [x, y] local cm, pose: "hold" | "pinch" | "grip" } for hands: gripTarget({ grip: screenPoint, pose }) -> wrist.  SP.GRIPS = the table (static ones).
//   SP.KINDS = ["aji","nail","plate","candle","bar","bone","sack","tinaja","totuma","saint","hat","cuatro","tapara","taburete"]
//   SP.boneRow(n, view, o) -> svg of the row (below).  SP.rowSlot(i) -> { kind, len, p3 [x, y, h], ang, line } where bone i (0-based) lies;  SP.ROW_N 206.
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
//   bone     ONE BONE (stand-in painter; Fable's cast/silbon.mjs bone() replaces it when it lands, FABLE_BONE).  st.kind "long" 33 | "mid" 23 | "short" 13 | "rib" 20.5 | "knuckle" 6.4 cm.
//            Origin = centre, axis along x.  st.mirror (rib).  GRIP: c [0,0] "pinch"; endW / endE.
//   sack     THE OPEN SACK on the floor (costal, 61 x 38 cm, diamond weave step 3, patch, 5 bone bumps) + its spill (st.spill 0..8 bones out of the mouth) + the loose slip-bow cord.  Origin = base
//            centre.  st.dir 1 (mouth to +x) | -1.  GRIP: lip [27, -8] "pinch" (where he pulls the bones).
//   tinaja   WATER JAR Ø45 x 52 on its wooden tinajero (3 splayed legs + ring, 36 cm), 90 cm in all; the totuma cup rides on the mouth (st.totuma false: none).  Origin = floor centre.
//   totuma   HALF-GOURD CUP Ø14 x 7 (alone; origin = base centre; GRIP rim [-7, -6] "hold").
//   saint    VIRGEN DE COROMOTO PRINT 18 x 26 cm in a thin wood frame + a ROSARY (18 beads, cross) from the same nail.  Flat: lay it with wallMatrix.  Origin = the nail (top centre of the frame).  No lettering.
//   hat      FELT LLANERO HAT hung on its nail (brim 38 cm, crown 11).  Origin = the nail.   cuatro: 4-STRING GUITAR 82 cm hung by the neck.  Origin = the nail at the headstock top.  Both flat (wallMatrix).
//   tapara   DRIED GOURD Ø15 (bottle shape, 19 cm) on a cord; st.n 1..3 gourds in a row, 22 cm apart (rafter).  Origin = the hang point (the rafter), first gourd.
//   taburete COWHIDE STOOL 30 x 28 cm (seat 28 cm high).  Origin = floor centre.
// THE BONE ROW: boneRow(n, view, o): n = bones laid so far, 0..206, on the 3 lines of the world's PLAN.ROW (y -430 / -418 / -406, x from -10 to 90 growing west to east), seeded kinds (22 long, 16 mid,
//   12 short, 24 rib pairs, 4 clumps of 27 knuckles), long bones ACROSS the line (along y), ribs paired and mirrored; bone 205 (the 206th) lies at LASTBONE (96, -396), past the row.  view = a view name or
//   object of legend-silbon-world.mjs.  o = { id, age: seconds since the newest bone was laid (dust puff while < 0.2 s = 6 f), highlight: true (the newest bone gets a flat pale outline), shadow 0.3,
//   from: first bone to draw (default 0) }.  Layers: row (one group) drawn far to near; the newest bone on top.  206 bones at 4 cm cannot fit 100 cm: bones overlap at a 1.46 cm pitch per line.
// Deterministic: hash seeds only, t is the only clock.
import { INK, hash, mix, lerp, clamp as clampN } from "./legend-silbon-look.mjs";
import * as LK from "./legend-silbon-look.mjs";
import * as SW from "./legend-silbon-world.mjs";
import { heldProp, restOn } from "./contacts.mjs";

export let FABLE_BONE = false;
try { const m = await import("./folklore/cast/silbon.mjs"); FABLE_BONE = typeof m.bone === "function"; } catch { /* Fable's painter has not landed: the local stand-in draws the bones */ }

const f2 = (v) => Math.round(v * 100) / 100;
const rad = (d) => d * Math.PI / 180;
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const jit = (seed, a = 1) => (hash(seed) * 2 - 1) * a;
const rot2 = (p, deg) => { const a = rad(deg); return [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)]; };
const lwOf = (k, px = 5) => Math.min(0.5, clamp((px / k - 0.07) / 0.7) * 0.7 + 0.07);   // outline width in cm: ~5 px on screen
export const LAST = { candle: null, plate: null };
export const KINDS = ["aji", "nail", "plate", "candle", "bar", "bone", "sack", "tinaja", "totuma", "saint", "hat", "cuatro", "tapara", "taburete"];

// ---------------------------------------------------------------- colours (all from LK.M / LK.E)
function C() {
  const M = LK.M, E = LK.E, wh = (c, a) => mix(c, "#ffffff", a);
  return {
    M, E, aji: M.aji, ajiS: mix(M.aji, M.ajiL, 0.5), ajiH: wh(M.aji, 0.42), stem: M.grass, stemS: M.grassT,
    cord: M.cane, cordS: mix(M.cane, M.caneL, 0.5), tin: M.tin, tinS: mix(M.tin, M.tinL, 0.34), tinH: wh(M.tin, 0.55), rim: M.tinRim, rimS: mix(M.tinRim, M.tinRimL, 0.45), iron: mix(M.pot, M.tinL, 0.35),
    tallow: mix(M.bone, E.candle, 0.4), tallowS: mix(M.bone, M.clay, 0.45), tallowH: wh(mix(M.bone, E.candle, 0.5), 0.3),
    bone: M.bone, boneS: mix(M.bone, M.boneL, 0.38), boneH: wh(M.bone, 0.55), wood: M.wood, woodS: M.woodT, woodH: wh(M.wood, 0.25), clay: M.clay, clayS: mix(M.clay, M.clayL, 0.45), clayH: wh(M.clay, 0.25),
    sack: mix(M.cane, M.mud, 0.55), sackS: mix(mix(M.cane, M.mud, 0.55), M.caneL, 0.45), weave: mix(M.cane, M.sheet, 0.35),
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
function plateSvg(c, st, t, k, withCandle = null) {
  const lw = lwOf(k), p = st.pitch ?? 0.3, state = st.state ?? "table", ring = clamp(st.ring ?? 0);
  const jx = ring * 0.18 * Math.sin(t * 97), jr = ring * 0.5 * Math.sin(t * 71 + 1), ry = PR * p, hh = PT * (0.35 + 0.65 * Math.min(1, p / 0.3));
  let s = "";
  if (state !== "held") s += ell(0.6, 0.15, PR * 1.1, ry * 1.12, c.shadow, `opacity="${state === "floor" ? 0.4 : 0.3}"`);
  const rimR = Math.max(0.5, PR - 0.95), wellR = PR * 0.7;
  // body: the blue side wall (underside ellipse + the band up to the rim), then the top ring, the white well
  let g = ellInk(0, -0.0, PR * 0.9, ry * 0.9, c.rimS, lw);
  g += `<path d="M${-PR * 0.9},0 L${-PR},${f2(-hh)} L${PR},${f2(-hh)} L${PR * 0.9},0 Z" fill="${c.rim}"/>`;
  g += ell(0, 0, PR * 0.9, ry * 0.9, c.rim, `clip-path="none"`).replace(/<ellipse[^>]*\/>/, "") + `<path d="M${-PR * 0.9},0 A${PR * 0.9},${f2(ry * 0.9)} 0 0 0 ${PR * 0.9},0 L${PR},${f2(-hh)} A${PR},${f2(ry)} 0 0 1 ${-PR},${f2(-hh)} Z" fill="${c.rim}" stroke="${INK}" stroke-width="${f2(lw)}" stroke-linejoin="round"/>`;
  g += ellInk(0, -hh, PR, ry, c.rim, lw);
  g += ell(0, -hh - 0.05, rimR, ry * rimR / PR, c.tin);                                                  // the white rim shoulder
  g += ell(0.25, -hh + 0.1, wellR, ry * wellR / PR, c.tinS, `opacity="0.85"`);                           // the well's shade side
  g += ell(-0.1, -hh + 0.05, wellR * 0.97, ry * wellR / PR * 0.9, c.tin);
  g += ell(0, -hh, rimR, ry * rimR / PR, "none", `stroke="${c.tinS}" stroke-width="0.32" opacity="0.8"`);
  // blue edge line + the chips (5, deterministic angles) + the highlight arc
  [0.3, 1.5, 2.55, 3.7, 5.1].forEach((a, i) => { const x = Math.cos(a) * (PR - 0.45), y = -hh + Math.sin(a) * ry * (PR - 0.45) / PR, r = 0.55 + 0.35 * hash(i + 31);
    g += `<path d="${LK.smoothPath([[x - r, y], [x - r * 0.3, y - r * 0.55 * Math.max(p, 0.5)], [x + r * 0.7, y - r * 0.3], [x + r * 0.5, y + r * 0.45], [x - r * 0.4, y + r * 0.4]], true, 0.4)}" fill="${c.iron}" stroke="${c.tinH}" stroke-width="0.14"/>`; });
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

// ================================================================ ONE BONE (stand-in painter; Fable's bone() replaces it)
const BONE = { long: { len: 33, w: 1.3, r: 1.15 }, mid: { len: 23, w: 1.2, r: 1.05 }, short: { len: 13, w: 1.0, r: 0.9 }, rib: { len: 20.5, w: 1.1, r: 0.6 }, knuckle: { len: 6.4, w: 0.9, r: 0.62 } };
export const BONE_LEN = Object.fromEntries(Object.entries(BONE).map(([k, v]) => [k, v.len]));
function boneSvg(c, kind, lw, o = {}) {
  const B = BONE[kind], h = B.len / 2, m = o.mirror ? -1 : 1;
  if (kind === "rib") {
    const d = `M${-h},${f2(0.9 * m)} Q${f2(-h * 0.2)},${f2(-B.len * 0.34 * m)} ${h},${f2(B.len * 0.1 * m)}`;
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
