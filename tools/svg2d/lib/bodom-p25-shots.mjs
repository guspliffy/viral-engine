// Lake Bodom 2.5D plate shots (T4 PROOF, 3 Dec 2026): SHOTS rows + shotFrame(id, t). Spec: storyboards/series/crime/bodom/PLATES-PLAN.md
// (part 0 the model, part b rows 1 / 11 / 18, part d the proof). Deterministic: seeds from ids, no clock, no Math.random.
//
// ---------------------------------------------------------------- USAGE (the director reads this, not the code)
//   import { SHOTS, shotFrame, shotDur } from "../lib/bodom-p25-shots.mjs";
//   draw(t) { return shotFrame(11, t); }           // -> one 1080x1920 <svg> frame (plate25 svgFrame), t in shot seconds 0..SHOTS[id].s
// SHOTS[id] = { plate, s (seconds), light (the people's LIGHT state, crime-bodom-hk-people), keys (plate25 cam25 keys [at, x, y, z, ease]),
//   life (cam25 life), d (layer weight overrides: DEP from the plate's d where its backfill showed ghosts / holes), relayer [{from, to,
//   rect}] (paths moved between layers by bbox), people [{ id, x, y (head centre, plate fractions), hd (head height crown-chin, plate px),
//   yaw, tilt, e(t) (face overrides by time; none = asleep), body {w0, w1, L (bag top width, near-end width, length in hd), dx, dy (plate
//   px), rot (deg, the perspective fan), shadeSide, zip, foot}, hand (Maila: her open hand on Nils's arm), o (teenHead keys) }],
//   order (draw list [id, "head" | "body"], back to front), fx (lamp, moths, stars, flapRipples, canvas, tent, mist, reeds) }.
// People: the HK teens' heads (teenHead, face sleep) upright on the pillow; the body is a code sleeping bag seen from the foot end
//   (bagLow: D1 colours rust / olive / navy / mustard, no boots: two foot lobes), drawn OVER the chin; Maila's hand = cast closeHand.
//   Light: the bag colours mix 0.6 x the LIGHT state's cloth tint (people lib LIGHT); p02 (lamp on) uses "dusk" (warm), not "night".
//   Ink: people live in plate px on the near layer (slot d 1.0), so their 3.0 plate px ink (= the traced ink) grows with z like the plate;
//   plate25 inkShot logs the shot's screen K once.
// Tent + canvas FX + mist / birds / ripples come from tools/svg2d/lib/bodom-tent2d.mjs (another builder); when that file is missing
//   the shot draws without them and logs once "p25 shots: tent2d missing".
// Sizes (must read, DESIGN-SETS 5 / 7): 1 heads ~190 px; 11 shoes 270 px (painted in p02), faces 165 px at the end; 18 pole break 150 px.
import * as Q from "./plate25.mjs";
import { teenHead, SETS, LIGHT } from "./crime-bodom-hk-people.mjs";
import { closeHand } from "./crime-bodom-hk-cast.mjs";
import { propOf } from "./kit.mjs";
import { shape, ink, mix, setInk, PAL } from "./oldcel.mjs";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const T2F = fileURLToPath(new URL("./bodom-tent2d.mjs", import.meta.url));
let T2 = null;
if (existsSync(T2F)) { try { T2 = await import("./bodom-tent2d.mjs"); } catch (e) { process.stderr.write(`p25 shots: tent2d failed to load: ${e.message}\n`); } }
else process.stderr.write("p25 shots: tent2d missing\n");
export const hasTent2d = () => !!T2;

const INKC = PAL.ink, PLATE_INK = 3.0, KIT_INK = 4.2, FW = 1080;
const BAG = { maila: "#9c4a3a", nils: "#5f6b4a", seppo: "#3a4a66", anja: "#b8923e" };   // D1 (people sheet ROW): rust, olive, navy, mustard
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ez = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
const f2 = (v) => (Math.round(v * 100) / 100).toString();
const hash = (s) => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) / 4294967296; };
const wob = (seed, t, hz) => { const a = hash(seed) * 6.283, b = hash(seed + "b") * 6.283; return 0.6 * Math.sin(6.283 * hz * t + a) + 0.4 * Math.sin(6.283 * hz * 1.73 * t + b); };

// ---------------------------------------------------------------- the rows (part b; section 7 timings kept)
export const SHOTS = {
  1: {
    plate: "p01", s: 2.6, light: "tentDawn",
    d: { far: 0.85, mid: 0.92, near: 1.0, fg: 1.15 },   // DEP: plate d far .6 / fg 1.6 showed pillow + mug ghosts (backfill) on the push; depth now in the push + fg
    keys: [[0, 0.50, 0.50, 1.10, "push"], [2.6, 0.47, 0.47, 1.22]],
    // four asleep shoulder to shoulder on the rolled jumpers (measured on p01: x 0.13 / 0.38 / 0.63 / 0.86, top y 0.565); D1 order from the lake wall (left)
    people: [
      { id: "maila", x: 0.135, y: 0.600, hd: 168, yaw: 8, tilt: 4, o: { fallen: true }, body: { w0: 1.5, w1: 1.85, L: 4.0, rot: 7 } },
      { id: "nils", x: 0.380, y: 0.598, hd: 172, yaw: -6, tilt: -3, body: { w0: 1.45, w1: 1.8, L: 3.9, rot: 2.5 } },
      { id: "seppo", x: 0.630, y: 0.600, hd: 175, yaw: 6, tilt: 3, o: { capOff: true }, body: { w0: 1.5, w1: 1.8, L: 3.85, rot: -2.5 } },
      { id: "anja", x: 0.865, y: 0.602, hd: 166, yaw: 14, tilt: 5, body: { w0: 1.5, w1: 1.85, L: 4.0, rot: -7 } },
    ],
    order: [["anja", "head"], ["seppo", "head"], ["nils", "head"], ["maila", "head"], ["anja", "body"], ["seppo", "body"], ["nils", "body"], ["maila", "body"]],
    fx: { canvas: true },
  },
  11: {
    plate: "p02", s: 2.5, light: "dusk",   // p02 = NIGHT with the lamp on: the people take the warm lamp tint (LIGHT.dusk), not the blue night tint
    d: { far: 0.6, mid: 0.9, near: 1.0, fg: 1.15 },   // DEP: plan d far .3 / mid .6 / fg 1.6 opened backfill bands (flap side, above the pillows) on the 0.13 pan
    relayer: [{ from: "fg", to: "near", rect: [0.30, 0.50, 1.0, 0.672] }],
    keys: [[0, 0.44, 0.61, 1.30], [0.6, 0.44, 0.61, 1.30], [1.8, 0.56, 0.48, 1.22], [2.5, 0.57, 0.47, 1.24]],
    people: [
      { id: "anja", x: 0.885, y: 0.440, hd: 100, yaw: 18, tilt: 8, body: { w0: 1.5, w1: 1.9, L: 1.3, rot: -24 } },
      { id: "seppo", x: 0.745, y: 0.436, hd: 106, yaw: 10, tilt: 4, o: { capOff: true }, body: { w0: 1.5, w1: 1.9, L: 1.25, rot: -18 } },
      { id: "nils", x: 0.540, y: 0.466, hd: 150, yaw: -8, tilt: -4, body: { w0: 1.5, w1: 2.0, L: 0.95, rot: -4, zip: 0.15 },
        e: (t) => { const u = ez((t - 0.6) / 1.3); return t >= 1.95 ? { blink: 1 } : { lid: 0.68 + 0.25 * u, look: [0.1, 0.35] }; } },
      { id: "maila", x: 0.405, y: 0.488, hd: 140, yaw: 22, tilt: 22, o: { fallen: true }, body: { w0: 1.5, w1: 1.95, L: 0.85, rot: 5, dx: -16, shadeSide: -1 }, hand: "nils" },
    ],
    order: [["anja", "head"], ["anja", "body"], ["seppo", "head"], ["seppo", "body"], ["nils", "head"], ["nils", "body"], ["maila", "head"], ["maila", "body"]],
    fx: { lamp: true, moths: true, stars: true, flapRipples: true },
  },
  18: {
    plate: "p03", s: 2.2, light: "dawnOut",
    d: { sky: 0.75, far: 0.9, mid: 0.9, near: 1.0, fg: 1.25 },   // DEP: plan sky .1 / far .3 / mid .6 / fg 1.6 opened holes + trunk ghosts at the big pine on the crab (far + mid locked)
    keys: [[0, 0.54, 0.50, 1.12], [2.2, 0.48, 0.51, 1.14]],
    people: [], order: [],
    // the tent on the worn patch (measured on p03: patch centre x 0.63, ground y 0.515, 0.42 wide); COLLAPSE 0.25 -> flat at 1.1 (HERO 18 at 1.1 s)
    fx: { tent: { x: 0.635, y: 0.522, w: 0.40, t0: 0.25, dur: 1.06 }, mist: { t0: 1.0 }, reeds: true },
  },
};
export const shotDur = (id) => SHOTS[id].s;

// ---------------------------------------------------------------- people (plate px, drawn on the near layer)
const PL = {};
// a shot's plate: the plate's own d unless the row overrides it (S.d), and S.relayer moves traced paths whose bbox lies inside a rect
// (plate fractions) from one layer to another (p02: the radio / map ink the T1 shoes rect caught into fg goes back to near, so it does not
// detach from the rug when fg slides)
function plateOf(S, id) {
  if (PL[id]) return PL[id];
  let P = Q.loadPlate(S.plate, { d: S.d });
  for (const r of S.relayer || []) {
    const [x0, y0, x1, y1] = r.rect.map((v, i) => v * (i % 2 ? P.h : P.w)); let n = 0;
    const paths = P.paths.map((q) => { const [a, b, c, d] = q.bbox; if (q.layer === r.from && a >= x0 && b >= y0 && c <= x1 && d <= y1) { n++; return { ...q, layer: r.to }; } return q; });
    P = { ...P, paths, _c: new Map() }; process.stderr.write(`p25 shots: ${id} relayer ${r.from}->${r.to} ${n} paths\n`);
  }
  return (PL[id] = P);
}
function placed(S, pr, P) { const hd = pr.hd, k = hd / propOf(SETS[pr.id]).headK; return { hx: pr.x * P.w, hy: pr.y * P.h, hd, k }; }
const breathOf = (id, t) => Math.sin(6.283 * t / 3.4 + hash(id) * 6.283);
function headSvg(S, pr, P, t, light) {
  const { hx, hy, hd } = placed(S, pr, P), b = breathOf(pr.id, t);
  const e = pr.e ? pr.e(t) : {}, face = e.blink ? "sleep" : pr.e ? "rest" : "sleep";
  const svg = teenHead(pr.id, face, { HD: hd, yaw: pr.yaw ?? 0, light, e: face === "sleep" ? {} : e, ...(pr.o || {}) });
  const ty = hy + 0.008 * hd * b;   // breath: the head rides 1 % of its height
  return `<g transform="translate(${f2(hx)},${f2(ty)}) rotate(${f2((pr.tilt ?? 0) + 0.6 * b)})">${svg}</g>`;
}
// the sleeping bag seen from the foot end (low camera): top edge over the shoulders at the chin line, sides widening toward the lens, quilt
// channels bowed toward the viewer with perspective spacing, a zipper, cel shade on the side away from the key light, a rounded foot end
// with two foot lobes (no boots: the sleepers' shoes stand by the door). Plate px; origin = the top centre (chin), y down the bag.
export function bagLow(o) {
  const { w0, w1, L, col, seed = 1, shadeSide = 1, foot = true, n = 6, zip = -0.1 } = o, sh = mix(col, "#1a1420", 0.42), hi = mix(col, "#fff4dc", 0.16);
  const mid = 0.5 * (w0 + w1) * 1.06, side = (u) => (u < 0.45 ? w0 / 2 + (mid / 2 - w0 / 2) * ez(u / 0.45) : mid / 2 + (w1 / 2 - mid / 2) * ez((u - 0.45) / 0.55));
  const top = [[-0.5 * w0, 0.10 * w0], [-0.34 * w0, -0.05 * w0], [-0.12 * w0, 0.0], [0, 0.03 * w0], [0.12 * w0, 0.0], [0.34 * w0, -0.05 * w0], [0.5 * w0, 0.10 * w0]];
  const us = [0.12, 0.3, 0.5, 0.7, 0.86], R = us.map((u) => [side(u), u * L]), Lf = R.map(([x, y]) => [-x, y]).reverse();
  const end = foot ? [[0.48 * w1, 0.95 * L], [0.27 * w1, 1.0 * L], [0.03 * w1, 0.965 * L], [-0.21 * w1, 1.0 * L], [-0.46 * w1, 0.95 * L]] : [[0.5 * w1, 1.02 * L], [-0.5 * w1, 1.02 * L]];
  const out = [...top, ...R, ...end, ...Lf];
  let s = shape(out, col, { seed, w: PLATE_INK, col: INKC, jit: 0 });
  const edge = (f) => [[f * 0.5 * w0 * 0.9, 0.10 * w0], ...us.map((u) => [f * side(u) * 0.97, u * L]), [f * 0.46 * w1, 0.94 * L]];
  const inner = (f, k) => [...us.map((u) => [f * side(u) * k, u * L])].reverse();
  s += shape([...edge(shadeSide), [shadeSide * 0.24 * w1, 0.97 * L], ...inner(shadeSide, 0.42), [shadeSide * 0.18 * w0, 0.06 * w0]], sh, { line: false });
  s += shape([...edge(-shadeSide).map(([x, y]) => [x * 0.98, y]), [-shadeSide * 0.36 * w1, 0.94 * L], ...inner(-shadeSide, 0.72), [-shadeSide * 0.36 * w0, 0.08 * w0]], hi, { line: false });
  for (let i = 1; i <= n; i++) {   // quilt channels: closer at the far (top) end, bowed toward the viewer
    const u = 0.06 + 0.86 * Math.pow(i / (n + 0.6), 1.25), y = u * L, hw = side(u) * 0.93, bow = 0.05 * hw + 0.03 * L * u;
    s += ink([[-hw, y - 0.3 * bow], [0, y + bow], [hw, y - 0.3 * bow]], { w: 0.62 * PLATE_INK, col: sh, seed: seed + i, taper: 0.2 });
  }
  const zx = (u) => zip * side(u) * 2;   // the zipper: tan teeth along a line from under the chin to the foot end
  const zp = [[zx(0.04), 0.05 * w0], [zx(0.3), 0.3 * L], [zx(0.6), 0.6 * L], [zx(0.9), 0.9 * L]];
  s += ink(zp, { w: 0.8 * PLATE_INK, col: sh, seed: seed + 40, taper: 0.1 }) + `<path d="M${zp.map((q) => q.map(f2).join(",")).join("L")}" stroke="#d9c38e" stroke-width="${f2(0.9 * PLATE_INK)}" stroke-dasharray="${f2(2.2 * PLATE_INK)} ${f2(1.6 * PLATE_INK)}" fill="none"/>`;
  return s;
}
const lit = (light, c) => { const Lt = LIGHT[light]; return Lt ? mix(c, Lt.tint, 0.6 * Lt.c) : c; };
function bodySvg(S, pr, P, t, light, all) {
  const { hx, hy, hd } = placed(S, pr, P), B = pr.body || {}, br = breathOf(pr.id, t);
  const w0 = (B.w0 ?? 1.45) * hd, w1 = (B.w1 ?? 1.8) * hd, L = (B.L ?? 4) * hd * (1 + 0.01 * br);
  const ax = hx + (B.dx ?? 0), ay = hy + 0.42 * hd + (B.dy ?? 0) + 0.006 * hd * br;
  let s = `<g transform="translate(${f2(ax)},${f2(ay)}) rotate(${f2(B.rot ?? 0)})">${bagLow({ w0, w1, L, col: lit(light, BAG[pr.id]), seed: 60 + Math.round(hash(pr.id) * 50), shadeSide: B.shadeSide ?? 1, foot: B.foot ?? true, zip: B.zip ?? -0.1 })}</g>`;
  if (pr.hand) {   // her open hand out of the bag, lying on his upper arm (an HK close hand, her red sleeve running back into her bag)
    const N = all.find((q) => q.id === pr.hand), n = placed(S, N, P), nB = N.body || {}, H = pr.hand_ || {};
    const wx = n.hx + (nB.dx ?? 0) - 0.30 * (nB.w0 ?? 1.45) * n.hd + (H.dx ?? 0), wy = n.hy + 0.42 * n.hd + 0.50 * n.hd + (H.dy ?? 0) + 0.004 * hd * br;
    s += closeHand({ w: 0.30 * hd, ang: H.ang ?? 100, wrist: [wx, wy], skin: lit(light, "#f7a99d"), sleeve: { col: lit(light, "#cb4a30"), len: 0.40 * hd, cuff: "band" }, pose: "open", owner: `${pr.id}.hand` });
  }
  return s;
}
function peopleSvg(S, P, t, K) {
  const by = Object.fromEntries(S.people.map((p) => [p.id, p]));
  return S.order.map(([id, part]) => (part === "head" ? headSvg(S, by[id], P, t, S.light) : bodySvg(S, by[id], P, t, S.light, S.people))).join("");
}

// ---------------------------------------------------------------- code life per plate (plate px)
function lampFx(P, t) {   // p02 lantern flicker: the glow ring alpha +-6 % (seeded), a warm disc over the painted rings
  const R = P.regions.lantern, cx = (R[0][0] + R[1][0]) / 2, cy = 0.62 * R[0][1] + 0.38 * R[2][1], a = 0.10 + 0.06 * wob("lamp", t, 3.1);
  return `<circle cx="${f2(cx)}" cy="${f2(cy)}" r="105" fill="#ffd27a" opacity="${f2(a)}"/><circle cx="${f2(cx)}" cy="${f2(cy)}" r="48" fill="#fff0b8" opacity="${f2(a * 1.4)}"/>`;
}
function mothsFx(P, t) {   // two moths circling the lantern (wings 9 Hz)
  const R = P.regions.lantern, cx = (R[0][0] + R[1][0]) / 2, cy = 0.6 * R[0][1] + 0.4 * R[2][1];
  return [0, 1].map((i) => {
    const a = 6.283 * (0.55 + 0.17 * i) * t + i * 2.4, r = 70 + 25 * i, x = cx + r * Math.cos(a), y = cy + 0.55 * r * Math.sin(a) + 10 * wob("moth" + i, t, 0.7), w = 5 + 4 * Math.abs(Math.sin(6.283 * 9 * t + i));
    return `<path d="M${f2(x - w)},${f2(y - 3)}L${f2(x)},${f2(y)}L${f2(x - w)},${f2(y + 3)}M${f2(x + w)},${f2(y - 3)}L${f2(x)},${f2(y)}L${f2(x + w)},${f2(y + 3)}" stroke="#3a2a1a" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
  }).join("");
}
function starsFx(P, t) {   // stars twinkle in the flap's night sky (p02 flap region, sky above the far shore)
  const S = [[150, 240], [210, 300], [118, 352], [245, 205], [180, 395], [262, 330]];
  return S.map(([x, y], i) => { const a = clamp(0.55 + 0.45 * wob("star" + i, t, 1.3), 0, 1), r = 2.2 + 1.2 * a; return `<path d="M${x},${f2(y - r * 2)}L${f2(x + r * 0.5)},${y}L${x},${f2(y + r * 2)}L${f2(x - r * 0.5)},${y}Z M${f2(x - r * 2)},${y}L${x},${f2(y - r * 0.5)}L${f2(x + r * 2)},${y}L${x},${f2(y + r * 0.5)}Z" fill="#f4efd8" opacity="${f2(a)}"/>`; }).join("");
}
function flapRipples(P, t) {   // moonlit lake glints in the flap: short dashes sliding sideways (y 0.36-0.41 of p02)
  let s = "";
  for (let i = 0; i < 9; i++) { const y = 0.358 * P.h + i * 9, x0 = 95 + ((i * 37 + 40 * t * (i % 2 ? 1 : -1)) % 150 + 150) % 150, w = 14 + (i * 7) % 18; s += `<rect x="${f2(x0)}" y="${f2(y)}" width="${w}" height="2.4" fill="#dfe8ff" opacity="${f2(0.45 + 0.3 * wob("rip" + i, t, 0.9))}"/>`; }
  return s;
}
// the tent (tent2d tentPiece view A): STANDING until t0, COLLAPSE over dur, then FLAT; scaled so the standing piece is F.w of the plate wide
function tentSvg(F, P, t) {   // tent2d: COLLAPSE from F.t0, cuts to the flat piece itself at u 0.8 (= F.t0 + 0.8 dur = 1.1 s, HERO 18)
  return T2call("tentPiece", "A", t < F.t0 ? "STANDING" : "COLLAPSE", t, { x: F.x * P.w, y: F.y * P.h, scale: F.w * P.w / 904, light: "DAWN", t0: F.t0, dur: F.dur });
}
// tent2d wrappers (another builder's lib; null-safe)
const T2call = (fn, ...a) => { if (!T2 || typeof T2[fn] !== "function") return ""; const r = T2[fn](...a); return typeof r === "string" ? r : r?.svg ?? ""; };

// ---------------------------------------------------------------- the frame
const INK = {};
export function shotFrame(id, t, o = {}) {
  const S = SHOTS[id], P = plateOf(S, id), seed = `shot${id}`;
  const cam = Q.cam25(S.keys, t, { P, seed, life: S.life ?? "drift" });
  if (!INK[id]) Q.coverage(P, S.keys, { P, seed, life: S.life ?? "drift" });   // throws on a gap
  const zMid = (INK[id] ??= Q.inkShot(`shot${id}`, S.keys, { P, seed }));   // near zoom at mid-shot, logged once
  const K = (PLATE_INK * zMid * FW / P.w / KIT_INK) / (zMid * FW / P.w);       // kit ink in plate px = PLATE_INK / KIT_INK (the zoom cancels: people live in plate px)
  const slots = [];
  if (S.people.length) slots.push({ at: 1.0, svg: () => peopleSvg(S, P, t, K) });
  const fx = S.fx || {};
  if (fx.lamp) slots.push({ at: "mid", svg: lampFx(P, t) + (fx.moths ? mothsFx(P, t) : "") });
  if (fx.stars) slots.push({ at: "far", svg: starsFx(P, t) + (fx.flapRipples ? flapRipples(P, t) : "") });
  if (fx.canvas) slots.push({ at: "far", svg: (xf) => T2call("canvasFx", t, { light: "DAWN", plateCam: xf }) });
  let PP = P;
  if (fx.tent) {   // the tent on the near layer + its reflection on the water (flipped about the waterline, clipped to the water, 30 %)
    const F = fx.tent, tent = tentSvg(F, P, t);
    slots.push({ at: "near", svg: tent });   // on near: the traced bank grass (near, stacked under) would cut a mid tent in half
    if (tent) {
      const wl = F.y * P.h + 6, Wr = P.regions.water, wy = Wr ? Math.min(...Wr.map((q) => q[1])) : wl;
      slots.push({ at: 1.0, space: "screen", svg: (xf, c) => { const m = Q.xform(P, c, "near");
        return `<clipPath id="p25wr"><rect x="0" y="${f2(wy)}" width="${P.w}" height="${P.h}"/></clipPath><g transform="matrix(${m.s} 0 0 ${m.s} ${f2(m.tx)} ${f2(m.ty)})"><g clip-path="url(#p25wr)" opacity="0.3"><g transform="translate(0,${f2(2 * wl)}) scale(1,-1)">${tent}</g></g></g>`; } });
    }
  }
  if (fx.reeds) {   // the cattails (fg) sway: two clumps, tips +-5 plate px, 0.35 / 0.42 Hz; drawn as a cut-out in place of the fg layer
    const cut = Q.cutout(P, { x: 0, y: 0, w: P.w, h: P.h }, { layer: "fg" }); PP = cut.P;
    const top = 0.58 * P.h, fn = (x, y) => { const L = x < P.w / 2, u = clamp((P.h - y) / (P.h - top), 0, 1); return [x + 5 * u * u * Math.sin(6.283 * (L ? 0.35 : 0.42) * t + (L ? 0 : 1.9) + x / 400), y]; };
    slots.push({ at: "fg", svg: cut.svg({ warp: fn }) });
  }
  if (fx.mist) {   // mist rolls in from the lake side (left) from t0: a bank over the tent's ground line + a thinner band on the water (section 6: over the tent by 2.0)
    const M = fx.mist;
    slots.push({ at: 1.0, svg: T2call("mistBands", t, { y: 0.475 * P.h, x0: 0, x1: P.w, h: 95, n: 3, speed: 12, light: "DAWN", seed: 18, in: { t0: M.t0, dur: 1.0, from: "left" } })
      + T2call("mistBands", t, { y: 0.585 * P.h, x0: 0, x1: P.w, h: 55, n: 1, speed: 9, light: "DAWN", seed: 19, in: { t0: M.t0 - 0.3, dur: 1.2, from: "left" } }) });
  }
  return Q.svgFrame(Q.drawPlate(PP, cam, slots, { bg: o.bg }));
}
