// Set part: the HEARTH STATE MACHINE of the rawhead-room (K5, 11 Dec 2026, built for the Jersey Devil, usable by any video that uses this room).
// ============================== USAGE ==============================
//   import { hearth } from "./folklore/sets/parts/hearth.mjs";
//   LK.mood(threat) first (the caller owns resetIds + mood + grade, as the bank does).
//   const h = hearth(cam, state, u, { T, seed, level, sparks, soot, dust, dustAmt, steamTint, st });
//   h.svg    the whole hearth, drawn INSTEAD of RF.hearth (stone breast, opening, crane + pot, mantel, hob) + the fire / embers / wet bed of this state
//   h.over   everything that floats in front: steam, ash puff, sparks, soot snow, ceiling dust. Draw it AFTER the set and BEFORE people (or after them for steam)
//   h.light  { level 0..1, plan [458, 205, 20] (FIRE_AT), r, core } the fire's light this frame: feed pools(LK, cam, T, [{ light: "fire", plan: h.light.plan, k: h.light.k }])
//            and the room grade (mean luminance); level 0 = no light (wet)
//   h.flame  { x, y, s } screen px of the fire's base + px per cm there (null behind the camera)
//   h.mouth  { x, y, s } screen px of the opening's centre (470, 205, 50): where steam / the Devil's arrival comes out; h.flue = the flue mouth (440, 205, 100)
// cam      any camera with project([x, y, h]) -> { x, y, s } and depth([x, y, h]) in the room's plan cm (RS.cam(view, p, over)); plan: x east, y south, h up, origin NW inner corner.
// state    "fire"     flames at o.level (default 0.45; 0..1), gold, the shadow source of shots 1-7
//          "embers"   no flame: ONE continuous glowing ember bed (3 flat bands + a few brighter coals, S0) breathing at o.level (default 0.25)
//          "flare"    flame roars up the opening to its lintel, level o.level (default 1), core white, sparks stream; u = seconds since the flare began (ramp 0.25 s)
//          "wet"      OUT: black wet logs + ash sludge, no light; steam COLUMN for the first 2 s (u = seconds since the water landed) then 3 wisps for ever
//          "ashBurst" grey puff 0.6 s from the opening (u = seconds since the burst; fire drops 0.6 -> 0 over 0.3 s unless o.level); after 0.6 s it draws nothing, call "wet"
// u        seconds since THIS state began (flare ramp, steam column, ash puff); ignored by fire / embers.
// o        T       seconds for flicker + particles (default u); every particle is hash(seed + i) and sines of T: same T = same frame
//          seed    1 (particle seeds)
//          level   flame / ember level override (see the states)
//          sparks  0..1 (default 0; 1 = 14 sparks live: the embers burst of 7.4 s; flare forces >= 0.8): ember streaks rising from the fire, dying under the lintel
//          soot    0..1 (default 0): SOOT SNOW, 34 flakes at 1, falling slowly (16 cm/s) from the flue mouth over the opening and drifting out into the room
//          dust    [[x, y], ...] plan points on the CEILING (h 225) where dust falls from (default none); dustAmt 0..1 (default 1): 5 pale flecks per point, 14 cm/s, fade by h 110
//          steamTint  colour of the steam / puff (default pale grey-blue from the look); pass the slat-band colour to light it
//          st      extra options for RF.hearth (amb, lit, reach, frontT, mantelT)
// Sizes (cm): opening y 150-260 x h 100; flame base [458, 205, 16]; flame height at level 1 = 38 cm (flare 92 = to the lintel); pot at [458, 205, 25]; soot flake 0.8-1.4 cm; steam puff 7-24 cm.
// Returns plain strings (no <svg> root, no ids). Deterministic: no Math.random, no clock.
import * as RF from "../../../legend-rawhead-furniture.mjs";
import { LK } from "../../../legend-rawhead-look.mjs";
import { fire as tongues } from "../../sets.mjs";
import { n, hash, mix } from "../../look.mjs";

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const E = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const FIRE = RF.FIRE_AT, MOUTH = [470, 205, 50], FLUE = [440, 205, 100];
const DEFAULT_LEVEL = { fire: 0.45, embers: 0.25, flare: 1, wet: 0, ashBurst: 0.6 };
export const STATES = Object.keys(DEFAULT_LEVEL);

const pj = (c, p) => (c.depth(p) < 14 ? null : c.project(p));
const disc = (q, r, fill, a, sq = 0.92) => (q ? `<ellipse cx="${n(q.x)}" cy="${n(q.y)}" rx="${n(r * q.s)}" ry="${n(r * q.s * sq)}" fill="${fill}" opacity="${n(a)}"/>` : "");

// the bed of the fire, drawn over the base hearth: glowing ember dots (embers / fire), black wet sludge (wet)
function bed(c, state, level, T, seed, M) {
  let s = "";
  if (state === "wet") {
    const a = pj(c, [460, 205, 9]);
    s += disc(a, 21, mix(M.soot, M.crack, 0.5), 0.96, 0.4) + disc(pj(c, [458, 201, 12]), 13, M.crack, 0.9, 0.4) + disc(pj(c, [463, 211, 11]), 10, mix(M.soot, M.crack, 0.3), 0.9, 0.4);
    for (let i = 0; i < 4; i++) s += disc(pj(c, [452 + i * 6, 196 + (i % 2) * 18, 15 + (i % 2) * 2]), 3.2, mix(M.iron, M.wash, 0.25), 0.35, 0.4);   // wet sheen on the charred logs
    return s;
  }
  // S0 (11 Dec 2026): the ember bed is ONE continuous glowing bed (3 nested flat bands, no gradient) with a few brighter coals, not a scatter of dots
  const lv = clamp(level), g = clamp(lv * 2.4 + (lv > 0.02 ? 0.2 : 0)), br0 = 0.88 + 0.12 * Math.sin(T * 1.3 + seed);
  const band = (cx, cy, h, rx, ry, fill, a, k) => {
    const pts = [];
    for (let i = 0; i < 16; i++) { const an = i / 16 * Math.PI * 2, r = 1 + 0.13 * Math.sin(i * 2.3 + k) + 0.07 * Math.sin(i * 5.1 + k * 2); const q = pj(c, [cx + Math.cos(an) * rx * r, cy + Math.sin(an) * ry * r, h]); if (!q) return ""; pts.push(q); }
    return `<path d="M${pts.map((q) => `${n(q.x)},${n(q.y)}`).join("L")}Z" fill="${fill}" opacity="${n(a)}"/>`;
  };
  if (g > 0.02) {
    s += band(459, 205, 10, 20, 40, mix(M.ember, M.soot, 0.55), 0.62 * g, seed) + band(460, 205, 11.5, 15, 30, mix(M.ember, M.soot, 0.15), 0.78 * g * br0, seed + 3) + band(461, 205, 13, 9, 18, mix(M.ember, M.flame, 0.5), 0.8 * g * br0, seed + 5);
    // S0 / FABLE-CHECK 12: 10 irregular coals 4-8 cm (0.15-0.3 hh), #e0662e -> #7a2e1e, pulse 20 % per 40 f, never a circle
    for (let i = 0; i < 10; i++) {
      const cx = 447 + hash(seed + i * 3) * 26, cy = 190 + hash(seed + i * 3 + 1) * 30, h = 12 + hash(seed + i * 3 + 2) * 3, r = 2 + hash(seed + i + 40) * 2, nv = 5 + (i % 3);
      const pulse = 1 + 0.2 * Math.sin(2 * Math.PI * (T * 30 / 40) + hash(seed + i + 90) * 6.283), pts = [];
      for (let v = 0; v < nv; v++) { const an = v / nv * Math.PI * 2 + hash(seed + i * 7 + v) * 0.6, rr = r * (0.65 + 0.7 * hash(seed + i * 11 + v * 3)), q = pj(c, [cx + Math.cos(an) * rr * 1.3, cy + Math.sin(an) * rr * 1.3, h]); if (q) pts.push(q); }
      if (pts.length > 2) s += `<path d="M${pts.map((q) => `${n(q.x)},${n(q.y)}`).join("L")}Z" fill="${mix(M.ember, "#7a2e1e", hash(seed + i + 70) * 0.8)}" opacity="${n(clamp((0.5 + 0.45 * hash(seed + i + 50)) * pulse * (0.65 + 0.8 * lv), 0, 0.95))}"/>`;
    }
    if (state === "embers") for (let w = 0; w < 2; w++) {   // two thin smoke wisps (S0)
      const ph = (T / (4.5 + w) + w * 0.5) % 1, base = pj(c, [455 + w * 9, 198 + w * 14, 16]); if (!base) continue;
      const ptsW = Array.from({ length: 6 }, (_, q) => [base.x + Math.sin(T * 0.8 + q * 0.9 + w * 2) * 5 * base.s * (q / 5), base.y - q / 5 * 26 * base.s * (0.6 + 0.4 * ph)]);
      s += `<path d="M${ptsW.map((q) => `${n(q[0])},${n(q[1])}`).join("L")}" fill="none" stroke="${mix(M.wash, "#9a9aa4", 0.5)}" stroke-width="${n(1.6 * base.s)}" stroke-linecap="round" opacity="${n(0.32 * (1 - ph * 0.5))}"/>`;
    }
  }
  return s;
}

// S0 / FABLE-CHECK 12 (11 Dec 2026): THE FIRE. level 0.4+ = 5 flame tongues, tallest 1.6 hh (41 cm) in the 4.0 hh opening, base 2.4 hh (61 cm) wide, body #f2a93b, core #ffd27a, tips #e0662e, heights +-12 % on a
// 4 f hash, 2-3 logs #3a2a2a under, a warm glow on the opening's back wall. Screen-space tongues at the fire's projected base (they read from every camera). tall = cm of the tallest tongue.
const FLAME = { body: "#f2a93b", core: "#ffd27a", tip: "#e0662e", log: "#3a2a2a" };
function flames(c, level, T, seed, tall, nT = 5) {
  const fp = pj(c, FIRE); if (!fp || level < 0.05) return "";
  const k = fp.s, lv = clamp(level), cnt = lv < 0.15 ? 2 : lv < 0.4 ? 3 : nT, f4 = Math.floor(T * 30 / 4), W = 61 / cnt;
  const R = [0.5, 0.78, 1, 0.72, 0.46], X = cnt === 5 ? [-2, -1, 0, 1, 2] : cnt === 3 ? [-1, 0, 1] : [-0.5, 0.5];
  let s = "";
  // 2-3 logs under the fire (capsules in the picture at the base)
  [[-14, 4, -8, 30], [12, 2, 10, 27], [0, -4, 3, 24]].slice(0, lv < 0.15 ? 2 : 3).forEach(([dx, dy, rot, L], i) => {
    const a = rot * Math.PI / 180, hx = Math.cos(a) * L / 2 * k, hy = Math.sin(a) * L / 2 * k;
    s += `<path d="M${n(fp.x + dx * k - hx)},${n(fp.y + dy * k - hy * 0.4)}L${n(fp.x + dx * k + hx)},${n(fp.y + dy * k + hy * 0.4)}" stroke="${FLAME.log}" stroke-width="${n(7 * k)}" stroke-linecap="round" fill="none" opacity="0.95"/>`;
  });
  const flame = (cx, h, w, sway, col, a) => `<path d="M${n(cx - w)},${n(fp.y)}Q${n(cx - w * 0.95)},${n(fp.y - h * 0.5)} ${n(cx + sway)},${n(fp.y - h)}Q${n(cx + w * 0.95)},${n(fp.y - h * 0.5)} ${n(cx + w)},${n(fp.y)}Z" fill="${col}" opacity="${a}"/>`;
  const order = X.map((x, i) => i).sort((a, b) => R[cnt === 5 ? a : 2] - R[cnt === 5 ? b : 2]);
  for (const i of order) {
    const r = cnt === 5 ? R[i] : [0.8, 1, 0.8][i] ?? 0.8, h = tall * lv0(lv) * r * (1 + 0.12 * (hash(seed + f4 + i * 3) * 2 - 1)) * k, cx = fp.x + X[i] * W * 0.62 * k, w = W * 0.55 * k, sway = Math.sin(T * (5 + i) + i * 1.7 + seed) * w * 0.35;
    s += flame(cx, h, w, sway, FLAME.tip, 0.95) + flame(cx, h * 0.82, w * 0.72, sway * 0.8, FLAME.body, 1) + flame(cx, h * 0.5, w * 0.4, sway * 0.5, FLAME.core, 0.95);
  }
  return s;
}
const lv0 = (lv) => clamp(0.55 + lv * 0.95, 0.5, 1.15);   // level .45 -> 0.98 of the tallest, .85 -> 1.15, .25 -> .79
// the fire's warm glow on the opening's back wall (3 nested flat bands, no gradient)
function backGlow(c, level, M, seed) {
  if (level < 0.03) return "";
  const g = clamp(level / 0.45, 0, 1.6); let s = "";
  [[60, 55, 0.07], [42, 38, 0.1], [24, 22, 0.14]].forEach(([ry, rh, a], i) => {
    const pts = []; for (let v = 0; v < 14; v++) { const an = v / 14 * Math.PI * 2, r = 1 + 0.06 * Math.sin(v * 2.7 + seed + i), q = pj(c, [480, 205 + Math.cos(an) * ry * r, 30 + Math.sin(an) * rh * r]); if (!q) return; pts.push(q); }
    s += `<path d="M${pts.map((q) => `${n(q.x)},${n(q.y)}`).join("L")}Z" fill="${M.glowFire}" opacity="${n(a * g)}"/>`;
  });
  return s;
}

// one soot flake / dust fleck / spark = a small flat shape
const fleck = (q, r, fill, a) => (q ? `<circle cx="${n(q.x)}" cy="${n(q.y)}" r="${n(Math.max(1.2, r * q.s))}" fill="${fill}" opacity="${n(a)}"/>` : "");

function sootSnow(c, amt, T, seed, M) {
  let s = ""; const N = Math.round(34 * clamp(amt)), col = mix(M.soot, M.wash, 0.5);
  for (let i = 0; i < N; i++) {
    const per = 5.5 + hash(seed + i) * 2.5, ph = (T / per + hash(seed + i + 70)) % 1, y0 = 158 + hash(seed + i + 5) * 84;
    const h = 99 - ph * 99, x = 441 - ph * ph * 34 - Math.sin(T * 0.9 + i) * 2.5 + hash(seed + i + 9) * 4, y = y0 + Math.sin(T * 0.7 + i * 1.3) * 3 + ph * (hash(seed + i + 11) - 0.5) * 30;
    const fade = ph < 0.08 ? ph / 0.08 : ph > 0.92 ? (1 - ph) / 0.08 : 1;
    s += fleck(pj(c, [x, y, Math.max(0.4, h)]), 0.8 + hash(seed + i + 13) * 0.6, col, 0.9 * fade * clamp(amt * 1.4));
  }
  return s;
}
function ceilingDust(c, pts, amt, T, seed, M) {
  let s = ""; const col = mix(M.wash, "#ffffff", 0.35);
  pts.forEach(([px, py], j) => { for (let i = 0; i < 5; i++) {
    const k = seed + j * 17 + i, per = 4 + hash(k) * 2, ph = (T / per + hash(k + 3)) % 1, h = 225 - ph * 115;
    s += fleck(pj(c, [px + (hash(k + 5) - 0.5) * 22 + Math.sin(T + k) * 1.5, py + (hash(k + 6) - 0.5) * 18, h]), 0.8 + hash(k + 8) * 0.6, col, 0.8 * (1 - ph) * clamp(amt));
  } });
  return s;
}
function sparkStreaks(c, amt, T, seed, M) {
  let s = ""; const N = Math.round(14 * clamp(amt));
  for (let i = 0; i < N; i++) {
    const per = 0.9 + hash(seed + i) * 0.7, ph = (T / per + hash(seed + i + 50)) % 1, dx = (hash(seed + i + 3) - 0.5) * 30, dy = (hash(seed + i + 4) - 0.5) * 40;
    const f = (p) => [FIRE[0] - 6 * p * p * 8 * (0.4 + hash(seed + i + 7)) + dx * p * 0.5, FIRE[1] + dy * p + Math.sin(T * 5 + i) * 1.2, 20 + 74 * p];
    const a = pj(c, f(ph)), b = pj(c, f(Math.max(0, ph - 0.08)));
    if (a && b) s += `<path d="M${n(b.x)},${n(b.y)}L${n(a.x)},${n(a.y)}" stroke="${ph < 0.5 ? M.flameCore : M.flame}" stroke-width="${n(Math.max(1.6, 0.8 * a.s))}" stroke-linecap="round" opacity="${n(clamp(1.6 - ph * 1.6))}"/>`;
  }
  return s;
}
// steam column (first 2 s) then wisps; ash puff 0.6 s
function steam(c, u, T, seed, tint) {
  let s = "";
  for (let i = 0; i < 16; i++) {          // the column: a puff every 0.125 s for 2 s, each lives 2.6 s
    const t0 = i * 0.125, age = u - t0; if (age < 0 || age > 2.6) continue;
    const hh = 14 + 50 * age + 6 * age * age, rise = Math.max(0, hh - 78), x = 457 - 9 * age - rise * 0.55 + (hash(seed + i) - 0.5) * 8, y = 205 + (hash(seed + i + 4) - 0.5) * 30 + Math.sin(age * 3 + i) * 5;
    s += disc(pj(c, [x, y, Math.min(hh, 190)]), 7 + 9 * age + hash(seed + i + 9) * 3, tint, 0.62 * (1 - age / 2.6) * (age < 0.2 ? age / 0.2 : 1));
  }
  const w = u > 2 ? clamp((u - 2) / 0.6) : 0;      // wisps: three thin curls, for ever
  for (let i = 0; i < 3 && w > 0; i++) {
    const pts = [];
    for (let j = 0; j <= 6; j++) { const hh = 14 + j * 11, sw = Math.sin(T * 1.3 + i * 2.1 + j * 0.9) * (2 + j * 1.4); const q = pj(c, [457 - j * 1.5 + sw * 0.3, 190 + i * 15 + sw, hh]); if (q) pts.push(q); }
    if (pts.length > 2) s += `<path d="M${pts.map((q) => `${n(q.x)},${n(q.y)}`).join("L")}" fill="none" stroke="${tint}" stroke-width="${n(Math.max(3, 2.6 * pts[0].s))}" stroke-linecap="round" stroke-linejoin="round" opacity="${n(0.38 * w)}"/>`;
  }
  return s;
}
function ashPuff(c, u, seed, col) {
  let s = ""; if (u < 0 || u > 0.62) return s;
  const p = E(u / 0.6), fade = 1 - clamp((u - 0.35) / 0.27);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 6.283 + hash(seed + i) * 0.5, sp = 26 + hash(seed + i + 2) * 40;
    const x = 446 - p * sp * (0.5 + 0.5 * Math.abs(Math.cos(a))), y = 205 + Math.cos(a) * 52 * (0.4 + p * 0.9) * 0.9, h = 52 + Math.sin(a) * 40 * p + p * 14;
    s += disc(pj(c, [x, y, h]), 9 + 26 * p + hash(seed + i + 6) * 6, i % 3 ? col : mix(col, "#ffffff", 0.25), 0.82 * fade);
  }
  for (let i = 0; i < 10; i++) s += fleck(pj(c, [446 - p * (20 + hash(seed + i + 20) * 60), 190 + hash(seed + i + 21) * 30, 40 + hash(seed + i + 22) * 40 + p * 10]), 0.6, mix(col, M0().soot, 0.5), 0.8 * fade);
  return s;
}
const M0 = () => LK.M;

export function hearth(c, state = "fire", u = 0, o = {}) {
  if (!DEFAULT_LEVEL.hasOwnProperty(state)) throw new Error(`hearth: unknown state "${state}" (have ${STATES.join(", ")})`);
  const M = LK.M, T = o.T ?? u, seed = o.seed ?? 1;
  let level = o.level ?? DEFAULT_LEVEL[state];
  if (state === "ashBurst" && o.level == null) level = 0.6 * (1 - clamp(u / 0.3));
  if (state === "flare") level = (o.level ?? 1) * (0.55 + 0.45 * E(u / 0.25));
  if (state === "wet") level = 0;
  const flameOn = (state === "fire" || state === "flare" || state === "ashBurst") && level > 0.02;
  // the base hearth: its own tongues only at flame states; its glow rings follow `fire`
  const baseFire = flameOn ? 0.012 : 0;   // S0: our own flames + glow below (RF.hearth tongues are not drawn)
  let svg = RF.hearth(c, T, { ...(o.st ?? {}), fire: baseFire });
  svg += bed(c, state, state === "embers" ? level : flameOn ? Math.min(1, level + 0.2) : 0, T, seed * 7, M);
  const fp = pj(c, FIRE);
  svg += backGlow(c, flameOn ? level : 0, M, seed);
  if (state === "fire") svg += flames(c, level, T, seed, 41);
  if (state === "flare") { const tall = 61 * (u < 0.33 ? 1 : 1 - 0.4 * E((u - 0.33) / 0.3)); svg += flames(c, 1, T, seed, tall) + ""; }
  if (state === "ashBurst" && fp && level > 0.02) svg += flames(c, level, T, seed, 25, 3);
  const tint = o.steamTint ?? mix(mix(M.wash, "#ffffff", 0.3), M.flag, 0.15);
  let over = "";
  if (state === "wet") over += steam(c, u, T, seed * 5, tint);
  if (state === "ashBurst") over += ashPuff(c, u, seed * 11, o.steamTint ?? mix(M.wash, "#9a9aa4", 0.5));
  const sp = state === "flare" ? Math.max(o.sparks ?? 0, 0.8) : (o.sparks ?? 0);
  if (sp > 0.02 && state !== "wet") over += sparkStreaks(c, sp, T, seed * 13, M);
  if ((o.soot ?? 0) > 0.02) over += sootSnow(c, o.soot, T, seed * 17, M);
  if (o.dust?.length) over += ceilingDust(c, o.dust, o.dustAmt ?? 1, T, seed * 19, M);
  const flicker = state === "wet" ? 0 : 1 + 0.06 * Math.sin(T * 9.3) * (state === "embers" ? 0.3 : 1);
  return {
    svg, over, state,
    light: { level: clamp(level * flicker), plan: FIRE.slice(), k: clamp(level * flicker), r: state === "flare" ? 230 : 200, core: state === "flare" ? 90 : 70 },
    flame: fp ? { x: fp.x, y: fp.y, s: fp.s } : null, mouth: pj(c, MOUTH), flue: pj(c, FLUE),
  };
}
