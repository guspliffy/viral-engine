// Lake Bodom 2.5D plate shots on p03 (dawn shore seen from the water, the tent spot on the bank): rows 2, 17, 19, 33 (3 Dec 2026, builder).
// Same pattern as bodom-p25-shots.mjs (row 18 = the model: tent piece + reflection + mist + reeds sway); its exported helpers H are used read-only.
// Specs: storyboards/series/crime/bodom/PLATES-PLAN.md rows 2 / 17 / 19 / 33 (17 + 19 were planned on dropped plates p04 / p05: now p03, same story beat),
// SHOT-SPEC-P1.md SHOT 2 + 17, SHOT-SPEC-P2.md SHOT 19 + 33. Deterministic: ids and t only, no clock, no Math.random.
//
// ---------------------------------------------------------------- USAGE (the director reads this, not the code)
//   import { SHOTS, shotFrame, shotDur } from "../lib/bodom-p25-shore.mjs";
//   draw(t) { return shotFrame(17, t); }       // -> one 1080x1920 <svg> frame, t in shot seconds 0..SHOTS[id].s
// SHOTS[id] = { plate "p03", s (board seconds), light, d (layer weights), keys (cam25 keys), cam {life, amp, hz, shake {t0,t1,hz,amp}, jolts [{at,amp,dir}], margin},
//   fx {...} } where fx holds (plate px unless noted):
//   tent {x, y (plate fractions of the tent's near-bottom-centre), w (plate fraction), mode}: mode "shake" (2: SHAKE amp env a(t) ramps 0.1 s), "bulge" (17: SHAKE
//     amp 1.3 + a BULGE push on the lake slope, p pulses at the jolts + a sway of the whole piece), "flat" (19: the COLLAPSED piece of row 18's end + the snapped pole),
//     "fall" (33: SHAKE, COLLAPSE from t0, FLAT). All use the DAWN light remap + the reflection on the water (30 %).
//   killer (2): K4 back 3/4 pressed to the lake wall (flat dark piece + rim, head sunk), leans in at 0.3 and 0.8 s (0.15 s each, slow return).
//   man (33): K6 (blond, back view) kneels up 1.7-2.4 then walks calmly right-and-away (kit walk "quiet", the proven move; step tune in SHOTS[33].fx.man.step).
//   birds [{t0, from, to, dur, n, size}] (frame px, space "screen"): dark birds burst up out of the reeds. reeds: the fg cattails sway (+-5 plate px).
//   mist {bands [...]}: tent2d mistBands, flat stepped bands drifting right.  marks (19): the two shoe marks + dew + a grass blade that springs back + the dew drop.
//   mask (33): the binocular mask (two overlapping circles r 520, props lib binoMask) + the 33 contrast / cool grade of bodom-s3-far.
// Sizes (screen px): 2 killer ~600 px tall bent, tent ~620 px; 17 tent 500 -> 620 px; 19 marks ~330 px each; 33 tent ~510 px, man ~430 px at 2.6 s.
// 19 limit: p03 has no ground in front of the bank (water below y 0.6), so the close grass + marks are a code fg slab (olive, same ink) drawn just behind the cattails.
import { H } from "./bodom-p25-shots.mjs";
import { binoMask } from "./bodom-s3-props.mjs";
import { killerChar, drawKiller } from "./crime-bodom-hk-cast.mjs";
import { stand, walk, kneel, blend, propOf, joints } from "./kit.mjs";
import { surface } from "./contacts.mjs";
import { shape, ink, mix, PAL, glint, rng } from "./oldcel.mjs";

const { Q, T2call, plateOf, clamp, ez, f2, hash, wob, PLATE_INK, INKC } = H;
const hq = (k) => rng(Q.hashId(String(k)))();   // a keyed seeded random number (0..1)
const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos;
const bump = (t, a, b) => (t <= a || t >= b ? 0 : sin(Math.PI * (t - a) / (b - a)));
const DEP = { sky: 0.75, far: 0.9, mid: 0.9, near: 1.0, fg: 1.25 };   // DEP as row 18 (plan sky .1 / far .3 / mid .6 / fg 1.6 opened holes + trunk ghosts)

// ---------------------------------------------------------------- the rows
export const SHOTS = {
  2: {
    plate: "p03", s: 1.40, light: "dawnOut", d: DEP,
    keys: [[0, 0.590, 0.490, 1.40], [1.4, 0.600, 0.486, 1.456, "smooth"]],   // push ~4 %
    cam: { life: "drift" },
    fx: { tent: { x: 0.60, y: 0.522, w: 0.62, mode: "shake", t0: 0.2, t1: 1.2, amp: 1, dentK: { lean: [0.3, 0.8] } }, killer: { lean: [0.3, 0.8] },
      birds: [{ t0: 0.5, from: [360, 1420], to: [-200, 260], dur: 1.45, n: 9, size: 78 }], reeds: true, glints: true,
      mist: { bands: [{ y: 0.455, h: 230, n: 1, steps: 5, speed: 10, seed: 17, op: 0.40, slot: 0.95 }, { y: 0.578, h: 60, n: 1, steps: 4, speed: 12, seed: 18, op: 0.46, slot: 1.0 }] } },
  },
  17: {
    plate: "p03", s: 1.60, light: "dawnOut", d: DEP,
    keys: [[0, 0.555, 0.500, 1.12, "push"], [1.6, 0.630, 0.495, 1.40]],   // hard push in, ease-in
    cam: { life: "hand", amp: 7, hz: 1.4, jolts: [{ at: 0.4, amp: 26, dir: 80 }, { at: 0.9, amp: 26, dir: 100 }] },
    fx: { tent: { x: 0.635, y: 0.522, w: 0.40, mode: "bulge", t0: 0.1, amp: 1.3, jolts: [0.4, 0.9] },
      birds: [{ t0: 0.40, from: [360, 1440], to: [-220, 200], dur: 1.5, n: 8, size: 76 }, { t0: 0.45, from: [760, 1440], to: [1380, 240], dur: 1.5, n: 8, size: 76 }], reeds: true,
      mist: { bands: [{ y: 0.455, h: 230, n: 1, steps: 5, speed: 10, seed: 17, op: 0.44, slot: 0.95 }, { y: 0.528, h: 80, n: 1, steps: 4, speed: 12, seed: 18, op: 0.40, slot: 1.0 }] } },
  },
  19: {
    plate: "p03", s: 3.04, light: "dawnOut", d: DEP,
    keys: [[0, 0.520, 0.550, 1.18, "smooth"], [3.04, 0.535, 0.585, 1.42]],   // push down onto the two marks
    cam: { life: "drift" },
    fx: { tent: { x: 0.635, y: 0.522, w: 0.40, mode: "flat", pole: { at: [-178, 2], k: 1 } }, reeds: true, glints: true,
      marks: { drop: { at: 0.6, fall: 1.2 }, blade: { at: 1.98, dur: 0.8 } },
      mist: { bands: [{ y: 0.455, h: 230, n: 1, steps: 5, speed: 10, seed: 17, op: 0.44, slot: 0.95 }, { y: 0.528, h: 80, n: 1, steps: 4, speed: 12, seed: 18, op: 0.40, slot: 1.0 }] } },
  },
  33: {
    plate: "p03", s: 4.50, light: "dawnOut", d: DEP,
    keys: [[0, 0.565, 0.480, 1.24], [3.0, 0.565, 0.480, 1.24], [4.5, 0.575, 0.472, 1.28]],
    cam: { life: { life: "drift", amp: 20, hz: 0.3 }, shake: { t0: 0, t1: 99, hz: 7, amp: 10 }, margin: 6 },
    fx: { tent: { x: 0.635, y: 0.522, w: 0.38, mode: "fall", t0: 0.8, dur: 1.5 }, mask: true, reeds: false,
      man: { x: 0.704, y: 0.527, h: 227, kneel: 1.1, up: 0.7, walk0: 1.8, yaw: 118, step: 0.68, from: 0.4, rise: 0.45, trunk: { x0: 882, x1: 917, base: 823 } },
      mist: { bands: [{ y: 0.462, h: 200, n: 1, steps: 5, speed: 8, seed: 17, op: 0.36, slot: 0.95 }, { y: 0.536, h: 70, n: 1, steps: 4, speed: 10, seed: 21, op: 0.34, slot: 1.0 }] } },
  },
};
SHOTS[12] = {   // ROW 12 (image-ladder hero, silent 2.0 s): a cold grey-blue dawn across the still lake, the small tent on the bank, a star of light in the fg reeds
  plate: "p03", s: 2.0, light: "cold", cold: true, d: DEP,
  keys: [[0, 0.47, 0.445, 1.25], [2.0, 0.53, 0.445, 1.26, "smooth"]],   // slow tele drift (PLATES-PLAN row 12)
  cam: { life: "drift" },
  fx: { tent: { x: 0.635, y: 0.522, w: 0.32, mode: "stand" },
    // the glint (shot 32 matches it): a 4-point star ~40 px across, white-gold, 0.25 s each, centred 0.6 s and 1.5 s, on the spike of the fg cattail head (fg plate px 317,1330).
    // FRAME POSITION (1080x1920, the cattail rides the tele drift): 0.6 s = (338, 1800); 1.5 s = (266, 1806).
    glintPts: { at: [0.6, 1.5], pts: [[317, 1330], [317, 1330]], size: 15, dur: 0.25 },
    mist: { bands: [{ y: 0.468, h: 190, n: 1, steps: 5, speed: 6, seed: 17, op: 0.42, slot: 0.95 }, { y: 0.535, h: 70, n: 1, steps: 4, speed: 8, seed: 18, op: 0.46, slot: 1.0 }] }, reeds: true },
};
export const shotDur = (id) => SHOTS[id].s;

// ---------------------------------------------------------------- COLD grade of p03 (row 12): the painted dusk-pink plate -> a grey-blue dawn. Exact palette work (relight), as bodom-p25-gold DAWN_MAP.
const rgbOf = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hexOf = (c) => "#" + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
function coldGrade(h) {
  const c = rgbOf(h), l = (0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]) / 255, l2 = 0.5 + 0.7 * (l - 0.5), g = l2 * 255;
  const warm = clamp((c[0] - c[2]) / 90, 0, 1) * clamp((l - 0.45) / 0.3, 0, 1);   // light pinks / peaches (sky, lit water, horizon): pulled hard to blue-grey
  const des = c.map((v) => g + (0.30 - 0.2 * warm) * (v - g));
  return mix(hexOf(des), warm > 0.3 ? "#9fb0c6" : "#7f94ac", 0.40 + 0.35 * warm - 0.10 * clamp((l - 0.3) / 0.5, 0, 1));
}

// ---------------------------------------------------------------- tent states (tent2d piece A, DAWN remap)
const tentCall = (F, P, t, state, o = {}) => T2call("tentPiece", "A", state, t, { x: F.x * P.w, y: F.y * P.h, scale: F.w * P.w / 904, light: "DAWN", ...o });
const ramp = (t, a, b, r = 0.1) => clamp(Math.min((t - a) / r, (b - t) / r), 0, 1);
function tentX(F, P, t) {
  if (F.mode === "shake" && F.dentK) {   // shot 2: the killer's forearms press dents into the canvas (screen-px dents -> tent-local warp, y pushed down)
    const raw = tentCall(F, P, t, "SHAKE", { amp: F.amp * ramp(t, F.t0, F.t1) }), m = raw.match(/^<g transform="translate\(([-\d.]+) ([-\d.]+)\) scale\(([-\d.]+) [-\d.]+\) translate\(([-\d.]+) ([-\d.]+)\)">([\s\S]*)<\/g>$/);
    if (!m) return raw;
    const [a, b, sc, c, d] = m.slice(1, 6).map(Number), e = clamp(t / 0.25, 0, 1);
    const dn = killerDents(F.dentK, t).map((q) => { const [px, py] = plateOf2(F, P, q.x, q.y); return { x: (px - a) / sc - c, y: (py - b) / sc - d, rx: q.rx / DES.s / sc, ry: q.ry / DES.s / sc, d: e * q.d / DES.s / sc }; });
    const fn = (x, y) => { let yy = y; for (const q of dn) { const nx = (x - q.x) / q.rx, ny = (y - q.y) / q.ry, r2 = nx * nx + ny * ny; if (r2 < 1) yy += q.d * (1 - r2) ** 2; } return [x, yy]; };
    const paths = [...m[6].matchAll(/<path d="([^"]*)" fill="([^"]*)"\/>/g)].map((q) => ({ d: q[1], fill: q[2] }));
    return `<g transform="translate(${a} ${b}) scale(${sc} ${sc}) translate(${c} ${d})">${Q.warp(paths, fn).map((q) => `<path d="${q.d}" fill="${q.fill}"/>`).join("")}</g>`;
  }
  if (F.mode === "stand") return tentCall(F, P, t, "STANDING", { ground: false });   // 12: calm, breath only
  if (F.mode === "shake") return tentCall(F, P, t, "SHAKE", { amp: F.amp * ramp(t, F.t0, F.t1) });
  if (F.mode === "flat") return H.tentSvg({ ...F, t0: -5, dur: 1.06 }, P, t);   // = row 18's end state (COLLAPSE done: flat piece + the snapped pole)
  if (F.mode === "fall") {
    if (t >= F.t0) return H.tentSvg({ x: F.x, y: F.y, w: F.w, t0: F.t0, dur: F.dur }, P, t);
    return tentCall(F, P, t, "SHAKE", { amp: ramp(t, 0.0, F.t0, 0.1) });
  }
  if (F.mode === "bulge") {   // SHAKE ripples (amp F.amp) + a BULGE push out of the lake slope, p pulses at each jolt; the whole piece sways a little about its ground line
    const raw = tentCall(F, P, t, "SHAKE", { amp: F.amp * ramp(t, F.t0, 99) }), m = raw.match(/^<g transform="([^"]*)">([\s\S]*)<\/g>$/);
    if (!m) return raw;
    const paths = [...m[2].matchAll(/<path d="([^"]*)" fill="([^"]*)"\/>/g)].map((q) => ({ d: q[1], fill: q[2] }));
    const p = clamp(0.25 * ramp(t, F.t0, 99) + F.jolts.reduce((a, j) => a + (t >= j ? Math.exp(-5 * (t - j)) * (t - j < 0.04 ? (t - j) / 0.04 : 1) : 0), 0), 0, 1);
    const c = H.T2().PIECES.A.slope, bz = Q.warps.bulge({ x: c[0], y: c[1], r: 230, k: 0.9 * p });
    const body = Q.warp(paths, (x, y) => bz(x, y)).map((q) => `<path d="${q.d}" fill="${q.fill}"/>`).join("");
    const a = 1.6 * ramp(t, F.t0, 99) * sin(TAU * 4.6 * t) + 1.2 * sin(TAU * 7.1 * t + 1), dx = 4 * ramp(t, F.t0, 99) * sin(TAU * 5.3 * t + 2), X = F.x * P.w, Y = F.y * P.h;
    return `<g transform="translate(${f2(dx)},0) translate(${f2(X)},${f2(Y)}) skewX(${f2(a)}) translate(${f2(-X)},${f2(-Y)})"><g transform="${m[1]}">${body}</g></g>`;
  }
  return "";
}

// ---------------------------------------------------------------- the killer of shot 2 (3 Dec, fix 2): the cast lib's K4, ONE flat #1c2230 silhouette (inner lines stripped), back 3/4
// (yaw 150), standing on the bank grass right of the tent, upper body bent ~40 deg onto the canvas, BOTH forearms flat on the slope (the right one behind his shoulder),
// the head sunk into the shoulders (a round skull between the hunched shoulders), legs apart, a contact shadow. ~640 px tall on screen. A thin cold rim (#8fa2b8, ~1.5 px)
// only along the top of the head + shoulders (clipped above the chest), left side. He is drawn in SCREEN px at the design frame = the tent anchor's screen spot at t 0.7
// (549, 1050), plate scale 1.64, then placed into the plate as offsets from the tent anchor, so he rides with the camera. Lean-ins at K.lean [0.3, 0.8] s (pitch 40 -> 45).
const KFLAT = "#1c2230", DES = { ax: 549, ay: 1050, s: 1.64 }, KRIM = "#8fa2b8";
const plateOf2 = (F, P, sx, sy) => [F.x * P.w + (sx - DES.ax) / DES.s, F.y * P.h + (sy - DES.ay) / DES.s];
const leanOf = (K, t) => clamp(K.lean.reduce((a, t0) => a + (t < t0 ? 0 : t < t0 + 0.15 ? ez((t - t0) / 0.15) : Math.max(0, 1 - ez((t - t0 - 0.15) / 0.55))), 0), 0, 1);   // drops in over 0.15 s, slow return
const K4 = { X0: 800, Y0: 1090, H: 640 };
function k4pose(t, lean) {
  const P = propOf("hkKiller"), p = stand(t, { contra: 1, blinks: [] }, "hkKiller"); p.root[0] = 0.18; p.pitch = 40 + 5 * lean; p.head.nod = 20;
  p.hands.L = { at: [3.8, 3.9, 0.6], elbow: [2.7, 4.1, 1.3], pose: "palm" }; p.hands.R = { at: [3.8, 3.9, -0.6], elbow: [2.7, 4.1, -1.3], pose: "palm" };
  const ref = joints(killerChar("k4"), p, { x: 0, y: 0, k: 1, yaw: 150 }).Jp, top = Math.min(ref.head[1] - 0.875, ref.wristL[1], ref.wristR[1]), k = K4.H / -top;
  void P; return { p, k };
}
export const killerDents = (K, t) => {   // the dents under both forearms (screen px, design frame): centred just under each forearm
  const lean = leanOf(K, t), { p, k } = k4pose(t, lean), { Jp } = joints(killerChar("k4"), p, { x: K4.X0, y: K4.Y0, k, yaw: 150 }), d = 34 + 8 * lean;
  return ["L", "R"].map((S) => { const e = Jp["elbow" + S], w = Jp["wrist" + S]; return { x: (e[0] + w[0]) / 2, y: (e[1] + w[1]) / 2 + 28, rx: 0.5 * Math.hypot(e[0] - w[0], e[1] - w[1]) + 50, ry: 40, d }; });
};
function killerSvg(F, P, K, t) {
  const lean = leanOf(K, t), { p, k } = k4pose(t, lean), at = { x: K4.X0, y: K4.Y0, k, yaw: 150, owner: "k4", floor: surface("floor.k4.shot2", [K4.X0 - 300, K4.Y0], [K4.X0 + 300, K4.Y0]) };
  const raw = drawKiller("k4", p, at, { rimSide: 0 }), fig = raw.slice(0, raw.lastIndexOf("</g>") + 4);   // rimSide 0 = no filter rim; the inner lines come after the last </g>: cut
  const { Jp } = joints(killerChar("k4"), p, { x: K4.X0, y: K4.Y0, k, yaw: 150 }), cy = Jp.chest[1] + 10, o = plateOf2(F, P, 0, 0), u = 1 / DES.s;
  const rim = `<filter id="k2rim" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB"><feOffset in="SourceAlpha" dx="1.2" dy="1.6" result="sh"/><feComposite in="SourceAlpha" in2="sh" operator="out" result="edge"/><feFlood flood-color="${KRIM}"/><feComposite in2="edge" operator="in"/></filter>`;
  const sh = 1.5 * ramp(t, 0.2, 1.2) * sin(TAU * 4.4 * t), c = plateOf2(F, P, K4.X0 + 10, K4.Y0 + 6);
  return `<ellipse cx="${f2(c[0])}" cy="${f2(c[1])}" rx="${f2(170 / DES.s)}" ry="${f2(16 / DES.s)}" fill="#1a1f2c" opacity="0.5"/>`
    + `<g transform="translate(${f2(o[0] + sh)},${f2(o[1])}) scale(${f2(u)})"><defs>${rim}<clipPath id="k2rimc"><rect x="-500" y="-2000" width="4000" height="${f2(2000 + cy)}"/></clipPath></defs>${fig}<g clip-path="url(#k2rimc)"><g filter="url(#k2rim)">${fig}</g></g></g>`;
}

// ---------------------------------------------------------------- the blond man K6 (shot 33): kneel up 1.7-2.4, then the proven quiet walk away
const KP = "hkKiller", KILLER_BLOND = "#e0cf9a";
function manSvg(M, P, t) {
  const k = M.h / propOf(KP).H, y0 = M.y * P.h, x0 = M.x * P.w;
  const tun = { T: 1.24, stance: 0.806, ...(M.step !== 0.23 ? { step: M.step } : {}) };
  const kn = kneel(t, { t0: M.kneel, dur: M.up, dir: "up", knees: "one" }, KP);
  let p = kn; const tw = t - M.walk0;
  if (tw >= 0) { const wk = walk(tw, { gait: "quiet", view: M.yaw, tune: tun, blinks: [] }, KP); p = tw < 0.3 ? blend(kn, wk, tw / 0.3) : wk; }
  const ch = killerChar("k6", {}), { Jp } = joints(ch, p, { x: 0, y: 0, k, yaw: M.yaw }), dz = (joints(ch, p, { x: 0, y: 0, k: 1, yaw: M.yaw }).Jp.pelvis[2]) || 0;   // depth travelled (units, away < 0)
  const yy = y0 + M.rise * k * dz, x = x0;
  const fl = surface("floor.k6.p03", [-300, 0], [300, 0]);   // the figure is drawn at the origin, then translated
  const a = clamp((t - M.from) / 0.4), fig = drawKiller("k6", p, { x: 0, y: 0, k, yaw: M.yaw, owner: "k6", floor: fl }, { rimSide: 0 });
  // fix r1: the head read as a yellow square. A round skull of blond hair (side part, a few strands, a lit crescent) over a dark collar that covers the square jaw block; shoulders stay under it
  const hc = Jp.head, hh = 1.75 * k / 2.08, hair = KILLER_BLOND, ln = 1.6 * PLATE_INK;
  const head = `<g transform="translate(${f2(hc[0])},${f2(hc[1])})">`
    + `<path d="M${f2(-0.92 * hh)},${f2(0.06 * hh)}Q${f2(-1.0 * hh)},${f2(0.7 * hh)} ${f2(-1.12 * hh)},${f2(1.5 * hh)}L${f2(1.12 * hh)},${f2(1.5 * hh)}Q${f2(1.0 * hh)},${f2(0.7 * hh)} ${f2(0.92 * hh)},${f2(0.06 * hh)}Z" fill="#262c38"/>`
    + `<ellipse cx="0" cy="${f2(-0.1 * hh)}" rx="${f2(0.82 * hh)}" ry="${f2(0.94 * hh)}" fill="${hair}" stroke="${INKC}" stroke-width="${f2(ln)}"/>`
    + `<path d="M${f2(-0.18 * hh)},${f2(-0.98 * hh)}Q${f2(0.12 * hh)},${f2(-0.5 * hh)} ${f2(0.34 * hh)},${f2(-0.12 * hh)}" stroke="${mix(hair, "#5a4018", 0.6)}" stroke-width="${f2(1.2 * ln)}" fill="none" stroke-linecap="round"/>`   // the side part
    + [[-0.5, -0.5, -0.4, 0.1], [0.45, -0.4, 0.5, 0.15]].map(([a1, b1, a2, b2]) => `<path d="M${f2(a1 * hh)},${f2(b1 * hh)}Q${f2((a1 + a2) * 0.5 * hh + 2)},${f2((b1 + b2) * 0.5 * hh)} ${f2(a2 * hh)},${f2(b2 * hh)}" stroke="${mix(hair, "#5a4018", 0.45)}" stroke-width="${f2(0.8 * ln)}" fill="none" stroke-linecap="round"/>`).join("")
    + `</g>`;
  // behind a trunk: the man is cut out where a trunk stands in front of him (birch x 882-915 plate px, base y 823); it only counts when his feet are above the trunk base
  const trunk = M.trunk, cid = "k6clip", clip = trunk && yy < trunk.base + 12 ? ` clip-path="url(#${cid})"` : "";
  const defs = clip ? `<clipPath id="${cid}" clipPathUnits="userSpaceOnUse"><path clip-rule="evenodd" d="M-2000,-2000H4000V4000H-2000Z M${trunk.x0},-2000H${trunk.x1}V${trunk.base}H${trunk.x0}Z"/></clipPath>` : "";
  return a <= 0 ? "" : `${defs}<g opacity="${f2(a)}"${clip}><ellipse cx="${f2(x)}" cy="${f2(yy + 4)}" rx="${f2(0.55 * M.h)}" ry="${f2(0.04 * M.h)}" fill="#1a1f2c" opacity="0.4"/><g transform="translate(${f2(x)},${f2(yy)})">${fig}${head}</g></g>`;
}

// ---------------------------------------------------------------- shot 19: the close grass slab, the two shoe marks, dew, the springing blade, the drop (fg plate px)
const GRASS = { base: "#8c7231", dark: "#544523", deep: "#3d3319", lit: "#b49a46", flat: "#6a5a2a", flat2: "#7d6a30" };
const rawPoly = (pts, fill) => `<path d="M${pts.map(([x, y]) => `${f2(x)},${f2(y)}`).join("L")}Z" fill="${fill}"/>`;   // straight-edged (no spline overshoot on the big corners)
function slab(P) {
  const top = 0.553 * P.h, X0 = -260, X1 = P.w + 260, pts = [], R = (i) => hq("slab" + i);
  for (let x = X0; x <= X1; x += 22) pts.push([x, top + 14 * sin(x / 70) + 9 * sin(x / 31 + 1) + 6 * (R(x) - 0.5)]);
  const body = [[X1, P.h + 400], [X0, P.h + 400], ...pts];
  let s = rawPoly(body, GRASS.base);
  s += rawPoly([[X1, top + 90], [X0, top + 90], ...pts.slice().reverse().map(([x, y]) => [x, y + 30 + 14 * sin(x / 45)])], mix(GRASS.base, GRASS.dark, 0.22));   // shade along the water edge
  s += rawPoly([[X1, P.h + 400], [X0, P.h + 400], [X0, top + 260], [X1, top + 300]], mix(GRASS.base, GRASS.lit, 0.35));   // lit lower half
  s += ink(pts, { w: 0.8 * PLATE_INK, col: INKC, seed: 302, taper: 0.1 });
  for (let i = 0; i < 230; i++) {   // blades: short ink strokes leaning a few degrees, denser and larger toward the lens
    const u = R("bl" + i), x = X0 + (X1 - X0) * R("bx" + i), y = top + 40 + (P.h + 300 - top) * u * u, L = 20 + 60 * u, a = (R("ba" + i) - 0.5) * 0.5;
    s += ink([[x, y], [x + L * sin(a) * 0.6, y - L * 0.55], [x + L * sin(a), y - L]], { w: (0.7 + 0.8 * u) * PLATE_INK, col: i % 3 ? GRASS.deep : mix(GRASS.lit, GRASS.base, 0.3), seed: 400 + i, taper: 0.7 });
  }
  for (let i = 0; i < 60; i++) {   // filled tufts (3 pointed blades) standing over the top edge, so the slab joins the bank
    const x = X0 + (X1 - X0) * R("tx" + i), y = top + 10 + 14 * R("ty" + i), L = 46 + 40 * R("tl" + i), w = 16 + 10 * R("tw" + i), a = (R("tr" + i) - 0.5) * 0.5, col = i % 3 ? GRASS.base : mix(GRASS.base, GRASS.lit, 0.4);
    const bl = (dx, ll, lean) => `${f2(x + dx - w * 0.16)},${f2(y)}L${f2(x + dx + ll * sin(lean + a))},${f2(y - ll * cos(lean))}L${f2(x + dx + w * 0.16)},${f2(y)}`;
    s += `<path d="M${bl(-w * 0.35, L * 0.8, -0.35)}L${bl(0, L, 0.05)}L${bl(w * 0.35, L * 0.75, 0.4)}Z" fill="${col}" stroke="${INKC}" stroke-width="${f2(0.8 * PLATE_INK)}" stroke-linejoin="round"/>`;
  }
  return s;
}
// one rubber-BOOT print (toes up): a separate heel block (square-cornered, with the arch gap between), a sole with a round toe + 6 chevron tread bars pressed darker,
// a hard edge, a lighter rim of pressed grass round both; flattened and dew-less. Plate px (fg), origin = the print centre.
function markSvg(cx, cy, rot, sd) {
  const W = 92, Lh = 62, Ls = 150, gap = 22, y0 = -(Ls + gap + Lh) / 2;   // sole from y0, heel block below it
  const sole = [[-0.46, 0.18], [-0.50, 0.06], [-0.44, -0.22], [-0.26, -0.46], [0, -0.5], [0.26, -0.46], [0.44, -0.22], [0.50, 0.06], [0.46, 0.18], [0.40, 0.5], [0.0, 0.52], [-0.4, 0.5]].map(([x, y]) => [x * W * 1.12, y0 + Ls * (0.5 + y)]);
  const heel = [[-0.40, 0], [0.40, 0], [0.42, 1], [-0.42, 1]].map(([x, y]) => [x * W * 1.12, y0 + Ls + gap + y * Lh]);
  const grow = (pts, k) => pts.map(([x, y]) => { const my = y0 + (Ls + gap + Lh) / 2; return [x * k, my + (y - my) * k]; });
  let s = `<g transform="translate(${f2(cx)},${f2(cy)}) rotate(${f2(rot)})">`;
  for (const q of [sole, heel]) {
    s += rawPoly(grow(q, 1.16), mix(GRASS.base, GRASS.lit, 0.55)) + rawPoly(grow(q, 1.07), mix(GRASS.base, GRASS.dark, 0.35));   // pressed-grass rim (lighter) + the hard lip
    s += `<path d="M${q.map(([x, y]) => `${f2(x)},${f2(y)}`).join("L")}Z" fill="${GRASS.flat}" stroke="${INKC}" stroke-width="${f2(1.3 * PLATE_INK)}" stroke-linejoin="round"/>`;
  }
  for (let i = 0; i < 6; i++) {   // chevron tread bars across the sole (point toward the toe), darker, pressed
    const y = y0 + Ls * (0.12 + 0.135 * i), hw = W * 0.5 * (i < 1 ? 0.82 : 1.0), dy = 12;
    s += `<path d="M${f2(-hw)},${f2(y + dy)}L0,${f2(y)}L${f2(hw)},${f2(y + dy)}L${f2(hw)},${f2(y + dy + 11)}L0,${f2(y + 11)}L${f2(-hw)},${f2(y + dy + 11)}Z" fill="${GRASS.deep}" opacity="0.8"/>`;
  }
  for (let i = 0; i < 3; i++) { const y = y0 + Ls + gap + Lh * (0.25 + 0.25 * i);
    s += `<path d="M${f2(-W * 0.4)},${f2(y)}L${f2(W * 0.4)},${f2(y)}L${f2(W * 0.4)},${f2(y + 9)}L${f2(-W * 0.4)},${f2(y + 9)}Z" fill="${GRASS.deep}" opacity="0.7"/>`; }   // heel block bars
  return s + "</g>";
}
function dewDots(P, t, rect, n, sd) {
  let s = ""; const R = rng(Q.hashId(sd));
  for (let i = 0; i < n; i++) {
    const x = rect[0] + (rect[2] - rect[0]) * R(), y = rect[1] + (rect[3] - rect[1]) * R(), ph = R(), v = Math.max(0, sin(TAU * (0.45 * (0.7 + 0.6 * R()) * t + ph))) ** 5;
    const r = 3.2 + 2.5 * R();
    s += `<circle cx="${f2(x)}" cy="${f2(y)}" r="${f2(r)}" fill="#d9ecf4" opacity="0.9"/><circle cx="${f2(x - 0.8)}" cy="${f2(y - 0.8)}" r="${f2(r * 0.45)}" fill="#fff"/>`;
    if (i < 4 && v > 0.1) s += glint(x, y, 13 * v, "#ffffff");
  }
  return s;
}
function marksSvg(P, t, M) {
  const A = { x: 0.405 * P.w, y: 0.80 * P.h }, B = { x: 0.612 * P.w, y: 0.805 * P.h };   // fg plate px: side by side, toes toward the tent, heels toward the lens
  let s = slab(P);
  s += dewDots(P, t, [-100, 0.62 * P.h, P.w + 100, 1.10 * P.h], 70, "ds");
  s += markSvg(A.x, A.y + 40, -3, 811) + markSvg(B.x, B.y + 40, 4, 822);
  // the bent blade in the left mark: it springs back from 1.98 over 0.8 s (ease out, a small overshoot)
  const u = clamp((t - M.blade.at) / M.blade.dur), e = 1 - Math.pow(1 - u, 3), ov = 0.12 * sin(Math.PI * u) * (1 - u), ang = (72 - 66 * e - 8 * ov * 3) * Math.PI / 180;
  const bx = A.x + 14, by = A.y + 36, Lb = 96, tip = [bx + Lb * sin(ang), by - Lb * cos(ang)], mid = [bx + 0.5 * Lb * sin(ang * 0.45), by - 0.5 * Lb * cos(ang * 0.45)];
  s += ink([[bx, by], mid, tip], { w: 3.1 * PLATE_INK, col: INKC, seed: 877, taper: 0.8 }) + ink([[bx, by], mid, tip], { w: 1.8 * PLATE_INK, col: GRASS.lit, seed: 878, taper: 0.8 });
  return s;
}
// the drop on the collapsed canvas corner: gathers 0.6-1.2 (grows), then falls off the corner (accelerating), a tiny splash ring on the grass below
function dropSvg(P, t, F, M) {
  const box = H.T2().tentBox("flatLow", { x: F.x * P.w, y: F.y * P.h, scale: F.w * P.w / 904 });
  const cx = box[0] + 0.33 * (box[2] - box[0]) + 40, cy = box[3] - 6;   // the low front corner of the lying canvas
  const g = ez((t - M.drop.at) / (M.drop.fall - M.drop.at)), fall = Math.max(0, t - M.drop.fall);
  if (t < M.drop.at) return "";
  const r = 2.0 + 3.6 * g, y = cy + 0.5 * 420 * fall * fall + 4 * g, a = fall > 0.45 ? Math.max(0, 1 - (fall - 0.45) / 0.15) : 1;
  const stretch = 1 + 0.6 * clamp(fall * 3, 0, 1);
  return a <= 0 ? "" : `<g opacity="${f2(a)}"><ellipse cx="${f2(cx)}" cy="${f2(y)}" rx="${f2(r)}" ry="${f2(r * stretch)}" fill="#d9ecf4" stroke="#2c3a46" stroke-width="1.2"/><circle cx="${f2(cx - 0.4 * r)}" cy="${f2(y - 0.4 * r * stretch)}" r="${f2(0.35 * r)}" fill="#fff"/></g>`;
}

// ---------------------------------------------------------------- the frame
const INK = {};
export function shotFrame(id, t, o = {}) {
  const S = SHOTS[id], P = S.cold ? Q.relight(plateOf(S, id), null, coldGrade) : plateOf(S, id), fx = S.fx, seed = `shore${id}`, C = S.cam || {};
  const life = typeof C.life === "object" ? C.life : { life: C.life ?? "drift" };
  const co = { P, seed, life: life.life, amp: life.amp ?? C.amp, hz: life.hz ?? C.hz, shake: C.shake, jolts: C.jolts };
  const cam = Q.cam25(S.keys, t, co);
  if (!INK[id]) INK[id] = { cov: Q.coverage(P, S.keys, { ...co, margin: C.margin ?? 0 }) };
  const slots = [];
  const bands = (list) => (fx.mist ? list.map((b) => ({ at: b.slot, svg: T2call("mistBands", t, { x0: 0, x1: P.w, light: "DAWN", from: "left", y: b.y * P.h, h: b.h, n: b.n, steps: b.steps, speed: b.speed, seed: b.seed, op: [0, b.op] }) })) : []);
  const mist = fx.mist ? bands(fx.mist.bands) : [];
  // the tent (near layer, as row 18) + its reflection on the water
  const F = fx.tent, tent = tentX(F, P, t);
  slots.push({ at: "near", svg: tent });
  if (tent) {
    const wl = F.y * P.h + 6, Wr = P.regions.water, wy = Wr ? Math.min(...Wr.map((q) => q[1])) : wl;
    slots.push({ at: 1.0, space: "screen", svg: (xf, c) => { const m = Q.xform(P, c, "near");
      return `<clipPath id="shr${id}"><rect x="0" y="${f2(wy)}" width="${P.w}" height="${P.h}"/></clipPath><g transform="matrix(${m.s} 0 0 ${m.s} ${f2(m.tx)} ${f2(m.ty)})"><g clip-path="url(#shr${id})" opacity="0.3"><g transform="translate(0,${f2(2 * wl)}) scale(1,-1)">${tent}</g></g></g>`; } });
  }
  if (fx.killer) slots.push({ at: "near", svg: killerSvg(F, P, fx.killer, t) });
  if (fx.man) slots.push({ at: "near", svg: manSvg(fx.man, P, t) });
  if (fx.marks) slots.push({ at: "fg", svg: marksSvg(P, t, fx.marks) });
  if (fx.marks) slots.push({ at: "near", svg: dropSvg(P, t, F, fx.marks) });
  for (const m of mist) slots.push(m);
  if (fx.glints && !fx.marks) slots.push({ at: "fg", svg: T2call("glints", t, { light: "DAWN", rect: [300, 1180, 880, 1380], n: 9, hz: 0.7, size: 16, seed: 4, col: "#ffffff" }) });
  if (fx.glintPts) { const G = fx.glintPts; slots.push({ at: "fg", svg: T2call("glints", t, { light: "DAWN", pts: G.pts, at: G.at, dur: G.dur, size: G.size, col: "#fff4d0" }) }); }
  for (const b of fx.birds || []) slots.push({ at: 1.0, space: "screen", svg: T2call("birds", t, { light: "DAWN", from: b.from, to: b.to, t0: b.t0, dur: b.dur, n: b.n, size: b.size, flap: 6.5, seed: 33 + b.t0 * 10, col: "#2a2e3a" }) });
  let PP = P;
  if (fx.reeds) {   // the cattails (fg) sway: two clumps, tips +-5 plate px, 0.35 / 0.42 Hz (row 18)
    const cut = Q.cutout(P, { x: 0, y: 0, w: P.w, h: P.h }, { layer: "fg" }); PP = cut.P;
    const top = 0.58 * P.h, fn = (x, y) => { const L = x < P.w / 2, u = clamp((P.h - y) / (P.h - top), 0, 1); return [x + 5 * u * u * Math.sin(TAU * (L ? 0.35 : 0.42) * t + (L ? 0 : 1.9) + x / 400), y]; };
    if (fx.marks) {   // 19: only the cattail paths (olive / brown / ink, low in the plate); the painted bike reflections + the backfill bands of the fg layer would show over the grass slab
      const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), keep = (q) => { const [r, g, b] = hex(q.fill), lum = 0.3 * r + 0.59 * g + 0.11 * b; return (q.bbox[1] > 0.70 * P.h || q.bbox[2] < 0.3 * P.w) && (q.bbox[1] + q.bbox[3]) / 2 > 0.66 * P.h && (lum < 50 || b < 0.75 * r); };
      slots.push({ at: "fg", svg: Q.warp(cut.paths.filter(keep), fn).map((q) => `<path d="${q.d}" fill="${q.fill}"/>`).join("") });
    } else slots.push({ at: "fg", svg: cut.svg({ warp: fn }) });
  }
  let svg = Q.drawPlate(PP, cam, slots, { bg: o.bg });
  if (fx.mask) {   // 33: the contrast pull + the binocular mask (bodom-s3-far '33')
    const cf = `<defs><filter id="c33" color-interpolation-filters="sRGB"><feComponentTransfer><feFuncR type="linear" slope="1.55" intercept="-0.3"/><feFuncG type="linear" slope="1.55" intercept="-0.3"/><feFuncB type="linear" slope="1.5" intercept="-0.22"/></feComponentTransfer></filter></defs>`;
    svg = cf + binoMask(`<g filter="url(#c33)">${svg}</g>`);
  }
  return Q.svgFrame(svg);
}
export const coverageOf = (id) => INK[id]?.cov;
void wob; void PAL;
