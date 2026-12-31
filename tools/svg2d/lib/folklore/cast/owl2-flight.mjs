// La Lechuza (new version): IN THE AIR, her claw on the roof edge, loose feathers (A2, 22 Dec 2026). Truth: crop-fly, lechuza-sheet.
// ============================== USAGE ==============================
//   import { flight, flap, land, clawEdge, strayFeathers } from "./folklore/cast/owl2-flight.mjs";     every frame: LZ.resetIds(); LZ.mood(...) FIRST
//   flight(pose, st, head) -> { back, front, at }     the WHOLE creature, her head and neck in it. Draw back, [Luz, the bundle], front. ~340 KB
//     st = { x, y, k (default = LP.VIEWS[pose].heads.owl), t, lean -1..1, wind .8,
//            beat -1..1, flex: spread flap(t, hz) into st: a real beat, tips late (FLY1 hz .45 = one heavy beat; FLY3 hz 2.2 = she fights)
//            jerk 0..1    LINEAR over 12 f from the knot + 0.12 s, then keep it at 1: the rope at her breast. Chest first, wings fold up, head last; ends `drop` px lower (90). Feathers burst off by themselves
//            sheet 0..1   FLY2: the wet sheet slaps round the wing at screen right (5 f), in front
//            spill 0..1   FLY3: the wings tear up and apart, the breast feathers open (LINEAR over 8 f, stays 1) }
//     head = any field of owlHead (default FLY1 closed line, black open mouth with the jerk; FLY2 smile 1; FLY3 cry .55); null = no head.  Her head hangs before her breast, the neck comes down out of the hunched back
//     FLY1  across the moon, legs trailing; the wings span 7 hh: the whole span with its fingers fits the frame at k 150 .. 160, at k 190 the tips run out      FLY2  low, straight at us, both feet open      FLY3  from below
//     at = { head (owlHead's points), headAt, neck, breast (the rope pulls here), spill (the bundle starts here: draw it between back and front), clawL, clawR, wingL, wingR, dy }
//   land: see owl2-wings.mjs (the coat that falls, 11)
//   clawEdge({ x 560, y 1080 (the edge), k 880, grip 1, pull 0..1, t, dir 1 }) -> { back (three grooves in the plaster), front (leg, claw, crumbs), at: { claw, tips, gone } }     9b: the set, back, front.  pull LINEAR over 9 f from 0.15 s: grips, slips, is torn down and out; the grooves stay
//   strayFeathers(t, { at (start, s), n 7, box [x0, y0, x1, y1] where they are at the start, from: [x, y] + power 1800 (torn off one point), size 110, fall 95 px/s, wind -1..1, seed, life }) -> svg      "" before `at`. Keep one seed per event
import * as LZ from "../../legend-lz-look.mjs";
import { path, sample, tubePts, taperLine, f1 } from "./kun-hands.mjs";
import { owlHead, neck } from "./owl2.mjs";
import { brush, land, surf, placeG, blendG, rowsOn, outline, edgePts, slit, fill, sm, pack } from "./owl2-wings.mjs";
const { M, E, lerp, clamp, hash, mix } = LZ, D = Math.PI / 180;
const j = (s, a = 1) => (hash(s) * 2 - 1) * a, stroke = (d, w, c = E.ink, f = "none") => `<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${f1(w)}" stroke-linejoin="round" stroke-linecap="round"/>`;
export { land };

// ---------- wings spread, seen from below. Screen right; hh from the point between the shoulders. G: columns body .. hand, rows the arm .. the feather tips.
// T: the tips of the eight long outer feathers, the foremost first; each stands alone, sky between them
const SPREAD = { G: [[[.12, .02], [.72, -.2], [1.28, -.82], [1.66, -1.3], [1.95, -1.68]], [[.16, .5], [.84, .38], [1.55, -.3], [2.02, -.95], [2.24, -1.58]], [[.2, 1.05], [.95, 1.15], [1.88, .46], [2.34, -.48], [2.48, -1.42]], [[.26, 1.62], [1.05, 2.05], [2.12, 1.4], [2.6, .05], [2.66, -1.2]]],
  T: [[2.75, -2.6], [3.16, -2.26], [3.42, -1.77], [3.5, -1.2], [3.44, -.62], [3.27, -.04], [3.02, .52], [2.7, 1.04]] };
// both wings thrown forward and up: the last moment before she is on you
const LUNGE = { G: [[[.2, .0], [.68, -.5], [.92, -.95], [1.05, -1.2], [1.12, -1.4]], [[.3, .5], [.9, .1], [1.28, -.5], [1.38, -.9], [1.36, -1.4]], [[.42, 1.1], [1.15, .85], [1.62, .2], [1.68, -.5], [1.55, -1.35]], [[.56, 1.7], [1.35, 1.75], [1.95, 1.05], [2.0, 0], [1.75, -1.2]]],
  T: [[1.22, -2.35], [1.6, -2.22], [1.93, -1.92], [2.14, -1.5], [2.28, -1.02], [2.34, -.5], [2.32, .02], [2.22, .54]] };
// torn: the arm still up, the feathers blown apart
const TORN = { G: [[[.12, .02], [.66, -.4], [1.0, -.95], [1.25, -1.3], [1.42, -1.6]], [[.2, .48], [.85, .15], [1.36, -.45], [1.62, -.95], [1.74, -1.5]], [[.34, 1.0], [1.05, .95], [1.8, .3], [2.05, -.5], [2.02, -1.35]], [[.5, 1.56], [1.3, 1.85], [2.2, 1.25], [2.38, .1], [2.2, -1.1]]],
  T: [[1.7, -2.7], [2.3, -2.5], [2.6, -1.95], [2.98, -1.45], [2.96, -.72], [3.06, -.1], [2.74, .5], [2.62, 1.1]] };
// a wing with a wet sheet on it: folded in, useless, its long feathers bent
const CRUSHED = { G: [[[.2, .0], [.7, -.45], [1.02, -.95], [1.3, -1.05], [1.5, -.8]], [[.28, .5], [.8, .25], [1.2, -.2], [1.5, -.3], [1.7, -.2]], [[.4, 1.1], [.95, 1.05], [1.4, .75], [1.7, .6], [1.85, .5]], [[.52, 1.7], [1.05, 1.9], [1.5, 1.75], [1.8, 1.5], [1.95, 1.2]]],
  T: [[2.0, -1.6], [2.22, -1.2], [2.36, -.72], [2.4, -.2], [2.36, .32], [2.24, .84], [2.06, 1.32], [1.84, 1.76]] };
const blendW = (A, B, u) => ({ G: blendG(A.G, B.G, u), T: blendG([A.T], [B.T], u)[0] });
const FR = [{ v: -.02, len: .24, n: 11, kind: "scale", tone: -.15, wide: 1.6 }, { v: .1, len: .26, n: 11, kind: (h) => h < .5 ? "plain" : "covert", tone: (u, v, h) => h < .4 ? .1 : -.25 }, { v: .24, len: .28, n: 12, tone: (u, v, h) => h < .4 ? .25 : -.1 }, { v: .38, len: .6, n: 10, u1: .74, kind: (h) => h < .09 ? "broken" : "primary", tone: (u, v, h) => h < .85 ? "gold" : -.1, wide: 1.28, jit: .13 }];
// one long outer feather from below: pale, barred, narrow from the middle on, its end round. C = centre line, root first; w = half width px
function pinion(C, w, seed, lw, rim) {
  const P = sample(C, 5), N = P.length, prof = (s) => w * Math.min(1, .55 + s * 3) * (1 - .36 * sm(.4, .62, s)) * Math.sqrt(Math.max(.02, 1 - Math.max(0, (s - .87) / .13) ** 2)), T = tubePts(P, prof, { tip: false }), L = T.slice(0, N), R = T.slice(N).reverse(), at = (S, s, m = 1) => { const f = clamp(s) * (N - 1), i = Math.min(N - 2, Math.floor(f)), v = f - i; return [0, 1].map((q) => lerp(lerp(P[i][q], P[i + 1][q], v), lerp(S[i][q], S[i + 1][q], v), m)); };
  const h0 = hash(seed, 3), base = mix(mix(M.gold, h0 < .4 ? M.goldD : M.feat, .16 + .16 * h0), M.down, .3), dk = mix(M.feat, M.featD, .2), nk = .5 + .3 * hash(seed, 7), O = [...L.filter((_, i) => i % 2 === 0 || i > N - 4), ...[...at(R, .985)].length ? [at(R, .985)] : [], ...R.filter((_, i) => (i % 2 === 0 || i > N - 4) && i < N - 1).reverse()];
  let bars = ""; for (let i = 0; i < 4; i++) { const s = .36 + i * .145 + .035 * hash(seed + i, 2), d = .04 + .03 * hash(seed + i, 5); bars += path([...[[L, 1.05], [L, .4], [R, .3], [R, 1.05]].map(([S, m], q) => [...at(S, s + .012 * (hash(seed + i, q + 8) - .5) - (q === 1 || q === 2 ? .012 : 0), m), 1]), ...[[R, 1.05], [R, .25], [L, .45], [L, 1.05]].map(([S, m], q) => [...at(S, s + d + .016 * (hash(seed + i, q + 14) - .5), m), 1])]); }
  const d = path(O), id = LZ.uid("p"), cut = [at(hash(seed, 9) < .5 ? L : R, nk, 1.2), at(hash(seed, 9) < .5 ? L : R, nk - .035, .3), at(hash(seed, 9) < .5 ? L : R, nk + .02, 1.2)];
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${base}"/><g clip-path="url(#${id})"><path d="${path([at(L, 0, 1.2), at(R, 0, 1.2), at(R, .25, 1.2), at(R, .2, .4), at(L, .27, .2), at(L, .19, 1.2)])}${bars}" fill="${dk}"/><path d="${path([at(R, .1, 1.1), at(R, .5, 1.1), at(R, .9, 1.1), at(R, .86, .62), at(R, .5, .58), at(R, .15, .6)])}" fill="${dk}" opacity=".3"/></g>` + stroke(d, lw) + fill(path(cut.map((p) => [...p, 1])), E.ink) + taperLine([at(L, 0, 0), at(L, .35, 0), at(L, .7, 0), at(L, .96, 0)], lw * 1.1, { a: .02, b: .5 }) + (rim ? taperLine([.2, .4, .6, .8, .94].map((s) => at(L, s, .96)), lw * 1.1, { col: E.moonRim }) : "");
}
// one point of a wing: beat (-1 down .. 1 up) turns it round the shoulder, the tips come later (flex, the speed of the beat -1..1)
const flapP = (p, v, beat, flex) => { const d = p[0], an = -(beat * 26 * Math.min(1, d / 1.4) + flex * 16 * v * Math.min(1, d / 1.2)) * D, x = p[0] - .1, y = p[1]; return [.1 + x * Math.cos(an) - y * Math.sin(an), x * Math.sin(an) + y * Math.cos(an)]; };
const flapG = (G, beat, flex) => G.map((r, a) => r.map((p) => flapP(p, a / (G.length - 1), beat, flex)));
// a steady beat: beat + flex for flight(), hz beats a second, fast down, slow up
export const flap = (t, hz = 1, ph = 0) => { const c = ((t * hz + ph) % 1 + 1) % 1, q = c < .4 ? c / .4 * .5 : .5 + (c - .4) / .6 * .5, a = q * Math.PI * 2; return { beat: Math.cos(a), flex: Math.sin(a) * (c < .4 ? 1 : .6) }; };
// the rope at her breast: u 0..1 over about 12 f. chest first, wings fold up over her, the head comes last
const yank = (u) => { const f = (a, b) => { const q = clamp((u - a) / (b - a)); return q >= 1 ? 1 : 1 - Math.cos(q * Math.PI * 1.35) * (1 - q) ** 1.6 * 1; }; return { chest: u <= 0 ? 0 : f(0, .8), head: u <= .18 ? 0 : f(.18, 1), wing: u < .3 ? sm(0, .3, u) : 1 - sm(.32, 1, u), legs: Math.sin(Math.PI * clamp((u - .1) * 1.1)) }; };

// her hunched back above the shoulders: the neck comes out of it toward us and hangs down, the head before her breast
const mantle = (br, P, k, lw) => stroke(path([[-.56, .22], [-.44, -.12], [-.16, -.36], [.14, -.4], [.42, -.18], [.56, .2], [0, .4]].map(P)), lw * 1.8, E.ink, mix(M.featD, M.feat, .35)) + [...Array(11).keys()].map((i) => { const q = (((i * 7) % 11) - 5) / 5, a = P([q * .4, -.3 + .3 * q * q]), h = hash(i, 6); return br.put(h < .5 ? "plain" : "covert", 420 + i, -.2 + .3 * h, a, P([q * .66, .12 + .24 * q * q + .1 * h]), k * .2); }).join("");
const ruff = (br, P, k) => [...Array(8).keys()].sort((a, b) => Math.abs(b - 3.5) - Math.abs(a - 3.5)).map((i) => { const q = (i - 3.5) / 3.5; return br.put(i % 3 ? "plain" : "scale", 400 + i, -.1, P([.04 + q * .26, -.38 + .12 * q * q]), P([.04 + q * .4, -.17 + .16 * q * q + .05 * hash(i)]), k * .15); }).join("");
// the starved breast from below: ribs, keel, socks' strings left out; pale down at the belly, dark feathers round it
function trunk(br, P0, k, t) {
  const F = br.F, P = (p) => P0([p[0] * 1.18, p[1] * 1.62]), X = (L) => L.map((p) => [...P(p), ...(p[2] ? [1] : [])]); let s = "";
  const O = [[-.34, .0], [-.42, .4], [-.36, .86], [-.27, 1.3], [-.1, 1.62], [.1, 1.62], [.27, 1.3], [.36, .86], [.42, .4], [.34, 0], [0, -.1]];
  s += stroke(path(X(O)), F.LW * 1.8, E.ink, mix(M.featD, M.neckD, .25));
  // rib bars, both sides, curved up to the keel
  for (const sd of [-1, 1]) for (let i = 0; i < 6; i++) { const y = .16 + i * .125, w = .335 - i * .028, h = .036 - i * .002; s += stroke(path(X([[sd * .035, y + .07], [sd * w * .5, y - .012], [sd * w, y + .045], [sd * (w + .015), y + .05 + h], [sd * w * .5, y + h * 1.5], [sd * .035, y + .07 + h * 2]])), F.LW * .8, E.ink, i % 2 ? M.rib : mix(M.rib, M.ribD, .18)); }
  s += stroke(path(X([[-.05, .1], [.05, .1], [.055, .5], [.035, .92], [0, 1.06], [-.035, .92], [-.055, .5]])), F.LW * .8, E.ink, M.rib) + fill(path(X([[.01, .12], [.045, .12], [.048, .5], [.03, .9], [0, 1.0]])), M.ribD, .6);
  // ragged breast feathers that grow over the ribs from both sides, belly down in torn points
  for (const sd of [-1, 1]) for (let i = 6; i >= 0; i--) { const y = .02 + i * .16; s += br.put(i % 3 ? "plain" : "covert", 60 + i + sd, -.35, P([sd * (.44 - .012 * i), y]), P([sd * (.35 - .02 * i + j(i + sd, .03)), y + .3]), k * .13); }
  for (let i = 0; i < 9; i++) { const q = (((i * 5) % 9) - 4) / 4, h = hash(i, 4); s += br.put(h < .3 ? "plain" : "tuft", 80 + i, h < .3 ? -.5 : -.15 - .6 * hash(i + 3), P([q * .22, .98 - .1 * Math.abs(q)]), P([q * .25 + j(i, .03), 1.72 - .42 * Math.abs(q) + .16 * h]), k * .1); }
  return s;
}
const tail = (br, P, k, sway) => [...Array(7).keys()].sort((a, b) => Math.abs(b - 3) - Math.abs(a - 3)).map((i) => br.put(i === 4 ? "broken" : "primary", 90 + i, -.4, P([(i - 3) * .06, 1.5]), P([(i - 3) * .2 + sway * .2, 2.95 - Math.abs(i - 3) * .12]), k * .24)).join("");

const VIEW = { FLY1: { x: 540, y: 620, k: 190, G: SPREAD, neck: -.86, w: 1, h: 1, head: {} }, FLY2: { x: 560, y: 700, k: 300, G: LUNGE, neck: -.78, w: .92, h: 1, head: { smile: 1 } }, FLY3: { x: 560, y: 560, k: 230, G: SPREAD, neck: -.84, w: .74, h: .68, head: { cry: .55 } } };
export function flight(pose = "FLY1", st = {}, head = {}) {
  const V = VIEW[pose]; if (!V) throw new Error(`flight: no pose "${pose}" (FLY1 FLY2 FLY3)`);
  const { x, y, k, t = 0, beat = 0, flex = -beat * .35, jerk = 0, drop = 90, sheet = 0, spill = 0, wind = .8, lean = 0 } = { ...V, ...st }, br = brush(k, t, { wind }), F = br.F, yk = yank(jerk);
  const hy = y + yk.head * drop, cy = y + V.neck * k + yk.chest * drop, sx = lean * .12 * k, C = [x + sx, cy], P = (p) => [C[0] + p[0] * k, C[1] + p[1] * k], low = pose === "FLY2"; let back = "", front = "";
  const legs = () => { let s = ""; for (const sd of [-1, 1]) {
    // FLY1 / FLY3 trail and dangle; FLY2 reaches for you, talons open
    const kick = Math.sin(t * 5 + sd) * .05 * (pose === "FLY3" ? 2.4 : 1), lg = yk.legs * .22, hip = P([sd * .2, low ? 1.2 : 1.55]), foot = low ? P([sd * .95 + kick, 2.72 - lg]) : P([sd * .27 - .22 + kick, (sd < 0 ? 2.72 : 3.14) - lg * (sd < 0 ? 1.6 : 1)]), jt = low ? P([sd * .84, 1.86 - lg]) : P([sd * .32 - .1 + kick * .5, (sd < 0 ? 2.14 : 2.34) - lg * .8]), ck = k * (low ? 1.55 : 1.02);
    const L = F.leg({ hip, joint: jt, foot, w: low ? 1.25 : 1, owner: sd < 0 ? "owl.L" : "owl.R", rim: sd < 0 ? 1 : 0 }), c = F.claw({ x: foot[0], y: foot[1], k: ck, side: sd < 0 ? 1 : -1, open: low ? .9 : .1, spread: low ? 1.05 : .72, grip: low ? 0 : .15 + .5 * yk.legs, rot: low ? sd * -8 : sd < 0 ? 14 : 6 }); at[sd < 0 ? "clawL" : "clawR"] = foot; s += L.svg + c.svg; } return s; };
  const at = {};
  back += tail(br, P, k, Math.sin(t * 3) * .3);
  for (const sd of [-1, 1]) {
    const sh = sd > 0 && low ? sm(0, 1, sheet) : 0; let G = V.G; if (pose === "FLY3" && spill > 0) G = blendW(G, TORN, sm(0, .5, spill)); if (sh) G = blendW(G, CRUSHED, sh);
    const bt = clamp(beat + yk.wing * 1.15, -1.3, 1.6), fx = flex * (1 - sh) - yk.wing * .5, put = (p) => [C[0] + p[0] * V.w * k * sd, C[1] + p[1] * V.h * k], S = surf(flapG(G.G, bt, fx).map((r) => r.map(put))), tear = pose === "FLY3" ? sm(0, .6, spill) : 0;
    // the long outer feathers: the air bends their ends up, more on the way down
    const tips = G.T.map((p) => put(flapP(p, 1.2, bt, fx)));
    for (let i = 0; i < 8; i++) { if (tear > .4 && (i === 3 || i === 6) && sd > 0) continue; const a = S(lerp(.99, .6, i / 7), .12), b = tips[i], dx = b[0] - a[0], dy = b[1] - a[1], ny = Math.abs(dx), nx = -dy * Math.sign(dx || 1), q = .055 + .05 * clamp(.4 - fx) + .02 * hash(i, sd), fl = Math.sin(t * (7 + i) + i) * wind * .012 * k * 3;
      back += pinion([a, [a[0] + dx * .35 + nx * q * .75, a[1] + dy * .35 + ny * q * .75], [a[0] + dx * .72 + nx * q, a[1] + dy * .72 + ny * q], [b[0], b[1] + fl]], k * (.172 - .004 * i), i * 3 + (sd < 0 ? 40 : 70), Math.max(2.4, F.LW * .9), i === 0); }
    back += stroke(path(outline(S, 0, .5)), F.LW * 1.7, E.ink, mix(M.featD, E.ink, .15)) + rowsOn(br, S, FR.map((r) => ({ ...r, jit: (r.jit ?? .1) + tear * .12, skip: tear * .14 })), { seed: sd < 0 ? 4 : 9, t, k, wind, dir: -1 });
    // the arm: a bony dark ridge with the moon on it
    const arm = Array.from({ length: 15 }, (_, i) => S(i / 14, 0)), T = tubePts(arm, (s) => k * (.105 - .075 * s + .035 * Math.exp(-(((s - .52) / .1) ** 2))), { tip: true });
    back += stroke(path(T.filter((_, i) => i % 2 === 0 || i > 28)), F.LW * 1.3, E.ink, mix(M.feat, M.featD, .3)); for (let i = 13; i >= 1; i--) back += br.put("scale", 200 + i, .05, S((i - .6) / 14, -.035), S((i + .7) / 14, .07), k * .15);
    back += taperLine(Array.from({ length: 13 }, (_, i) => { const p = S(i / 12, 0), q = S(i / 12, .1), l = Math.hypot(p[0] - q[0], p[1] - q[1]) || 1, h = k * (.09 - .06 * i / 12); return [p[0] + (p[0] - q[0]) / l * h, p[1] + (p[1] - q[1]) / l * h]; }), F.LW * 1.7, { col: E.moonRim, a: .15, b: .2 });
    if (sh > 0) front += wet(S, tips[2], k, sh, t, F.LW, F); at[sd < 0 ? "wingL" : "wingR"] = tips[3];
  }
  const cry1 = pose === "FLY1" ? sm(.05, .35, jerk) * .7 : 0, hr = lean * 6 + (yk.chest - yk.head) * -9, H = owlHead({ rim: null, x, y: hy, k, t, wind, roll: hr, ...V.head, ...(cry1 ? { cry: cry1 } : {}), ...head });
  const body = mantle(br, P, k, F.LW) + trunk(br, P, k, t), nk = neck({ from: P([.04, -.3]), to: [x + .02 * k, hy - .16 * k], dirFrom: 96, dirTo: 88, k, w0: .27, w1: .22, wring: .75, rim: { side: -1, col: E.moonRim, a: 1 } }) + ruff(br, P, k);
  if (low) back += body + legs() + nk; else back += legs() + body + nk;
  // FLY3: the feathers over the breast open; the bundle falls out of the dark
  const sp = P([.6, 1.16]); if (pose === "FLY3" && spill > 0) { const q = slit(br, sp, k * .3, k * .46, -14, sm(0, .45, spill), { len: k * .5, seed: 71, tone: () => -.1, n: 13, over: 3 }); back += q.back + q.front; }   // all of it under the head: nothing may lie over the mask
  Object.assign(at, { headAt: { x, y: hy, roll: hr, k, t }, neck: P([0, -.2]), breast: P([0, 1.3]), spill: sp, dy: yk.chest * drop });
  if (jerk > 0 && jerk < 1.0001) back += burst(br, P([0, 1.25]), jerk * .5, 13, k, 5);
  at.head = H.at; const hd = head === null ? "" : (H.back ?? "") + H.front;
  return { back: pack(br.defs() + back + hd), front: pack(front), at };
}
// a wet sheet from the line, caught in two places: on the bend of the wing (A) and on a long feather (B). It hangs from those two points, pulled tight, its folds run
// out of them; the rest whips behind; the snapped rope still goes through its hem
function wet(S, tip, k, u, t, lw) {
  if (u < .03) return "";
  const A = S(.26, .0), r0 = S(.8, .1), B = [lerp(r0[0], tip[0], .3), lerp(r0[1], tip[1], .3)], up = [0, -.05 * k], fr = (p) => [A[0] + p[0] * (B[0] - A[0]) - p[1] * 0, lerp(A[1], B[1], clamp(p[0])) + p[1] * k * 1.2];
  // points in the cloth's own frame: x 0 = A, 1 = B; y down in hh. Everything far from A and B comes later and flutters
  const w = (i) => Math.sin(t * 8.5 - i * 1.1) * .03, Q = (px, py, i = 0) => { const far = clamp(py / 1.3), q = sm(far * .35, .55 + far * .45, u), z = fr([px + w(i) * far * 1.6, py + w(i + 2) * far]); return [z[0] + (1 - q) * (1.3 + far) * k, z[1] - (1 - q) * .5 * k]; }, c = (p) => [...p, 1];
  const cloth = path([c(Q(0, -.09)), Q(.2, .03), Q(.5, .1), Q(.82, .02), c(Q(1.02, -.09)), Q(1.07, .16), Q(1.06, .5, 1), Q(1.17, .84, 2), c(Q(1.34, 1.16, 3)), Q(1.13, 1.02, 3), Q(1.0, 1.14, 4), Q(.86, 1.42, 5), Q(.72, 1.34, 5), Q(.6, 1.14, 6), Q(.44, 1.3, 7), c(Q(.26, 1.72, 8)), Q(.16, 1.42, 8), Q(.02, 1.3, 9), c(Q(-.16, 1.4, 10)), Q(-.06, .98, 10), Q(.02, .5, 11), Q(-.02, .16)]);
  const wd = mix(M.sheetD, M.night, .34), md = M.sheetD, id = LZ.uid("w"), wedge = (o, a, b, col, op = 1) => fill(path([c(o), [lerp(o[0], a[0], .5) + (b[0] - a[0]) * .1, lerp(o[1], a[1], .5)], c(a), c(b), [lerp(o[0], b[0], .5) - (b[0] - a[0]) * .16, lerp(o[1], b[1], .5)]]), col, op), PA = Q(.0, -.05), PB = Q(1.02, -.05), ln = (L, m = 1) => taperLine(L, lw * m, { a: .03, b: .45 });
  const ins = fill(cloth, M.sheet)
    // the wing under the wet cloth: dark where it clings, its feathers print through
    + fill(path([Q(.1, .0), Q(.45, .16), Q(.9, .06), Q(1.0, .3), Q(.78, .62), Q(.5, .5), Q(.3, .72), Q(.12, .42)]), mix(M.sheetD, M.feat, .38), .75) + [[.3, .16, .26, .66], [.44, .2, .46, .5], [.6, .18, .62, .52], [.76, .14, .78, .6]].map(([a, b, e, f]) => ln([Q(a, b), Q((a + e) / 2 + .03, (b + f) / 2), Q(e, f)], .7)).join("")
    // folds out of A
    + wedge(PA, Q(-.14, 1.36, 10), Q(-.02, 1.24, 9), md) + wedge(PA, Q(.1, 1.34, 9), Q(.24, 1.66, 8), wd) + wedge(PA, Q(.4, 1.3, 7), Q(.5, 1.18, 6), md) + wedge(PA, Q(.62, .4), Q(.7, .26), wd, .8) + wedge(PA, Q(.6, .13), Q(.56, .06), M.sheetL)
    // folds out of B
    + wedge(PB, Q(1.24, 1.08, 3), Q(1.12, .98, 3), wd) + wedge(PB, Q(1.0, 1.12, 4), Q(.88, 1.36, 5), md) + wedge(PB, Q(.76, 1.32, 5), Q(.68, 1.2, 6), wd) + wedge(PB, Q(.5, .84, 6), Q(.44, .62), md) + wedge(PB, Q(.44, .14), Q(.42, .22), wd, .8)
    + wedge(PA, Q(.02, 1.26, 9), Q(.07, 1.28, 9), M.sheetL) + wedge(PB, Q(1.03, 1.08, 4), Q(1.08, 1.0, 4), M.sheetL)
    // the turned-up wet hem
    + fill(path([Q(.24, 1.72, 8), Q(.44, 1.27, 7), Q(.6, 1.1, 6), Q(.72, 1.3, 5), Q(.86, 1.39, 5), Q(1.0, 1.1, 4), Q(1.13, .98, 3), Q(1.36, 1.17, 3), Q(1.12, 1.08, 3), Q(.98, 1.24, 4), Q(.86, 1.5, 5), Q(.7, 1.42, 5), Q(.6, 1.2, 6), Q(.46, 1.38, 7)]), wd);
  // pulled lines close to the two points
  const pull = [[PA, .22, .4], [PA, .12, .72], [PA, .03, .7], [PB, .86, .34], [PB, .94, .66], [PB, 1.05, .6]].map(([o, a, b]) => ln([o, Q((o === PA ? 0 : 1) * .5 + a * .5 + .01, b * .52), Q(a, b)], .9)).join("");
  // the rope: in through A, out at B, its torn end whips; four loose strands
  const tw = (L) => stroke(path(L, false), lw * 3.6) + stroke(path(L, false), lw * 2.1, M.cord) + `<path d="${path(L, false)}" fill="none" stroke="${M.cordD}" stroke-width="${f1(lw * 2.1)}" stroke-dasharray="${f1(lw * .8)} ${f1(lw * 2.2)}"/>`, e = [B[0] + (.1 + w(5) * 4) * k * u, B[1] - (.62 + w(7) * 2) * k * u], e0 = [A[0] - (.3 + w(3) * 3) * k * u, A[1] - .52 * k * u];
  const fray = (p, a0, s) => [-.7, -.25, .2, .65].map((a, i) => { const L = k * (.13 + .07 * hash(i + s)), a1 = a0 + a + w(i + s) * 5; return stroke(path([p, [p[0] + Math.cos(a1) * L * .5, p[1] + Math.sin(a1) * L * .5], [p[0] + Math.cos(a1 + a * .6) * L, p[1] + Math.sin(a1 + a * .6) * L]], false), lw * 1.9) + stroke(path([p, [p[0] + Math.cos(a1) * L * .5, p[1] + Math.sin(a1) * L * .5], [p[0] + Math.cos(a1 + a * .6) * L, p[1] + Math.sin(a1 + a * .6) * L]], false), lw * .9, M.cord); }).join("");
  const ropes = fray(e, -1.3, 1) + tw([B, [B[0] + .16 * k, B[1] - .22 * k], [B[0] - .02 * k, B[1] - .42 * k], e]) + fray(e0, -2.1, 5) + tw([A, [A[0] - .2 * k, A[1] - .06 * k], [A[0] - .16 * k, A[1] - .3 * k], e0]);
  // drops torn off the hem
  let dr = ""; for (let i = 0; i < 6; i++) { const f = (t * 1.7 + hash(i, 3)) % 1, p = Q([.26, .86, 1.34, -.16, .5, 1.1][i], 1.4 + f * .5, i), h = k * .035 * (1 - f * .5); dr += stroke(path([[p[0], p[1] - h * 1.8, 1], [p[0] + h * .6, p[1] + h * .3], [p[0], p[1] + h], [p[0] - h * .6, p[1] + h * .3]]), lw * .6, E.ink, M.sheetL); }
  return ropes + stroke(cloth, lw * 3) + `<clipPath id="${id}"><path d="${cloth}"/></clipPath><g clip-path="url(#${id})">${ins}</g>` + stroke(cloth, lw * 1.2) + pull + [PA, PB].map((p) => fill(path([[p[0] - .06 * k, p[1] - .02 * k], [p[0], p[1] - .07 * k], [p[0] + .07 * k, p[1] - .01 * k], [p[0] + .01 * k, p[1] + .06 * k]]), E.ink)).join("") + dr;
}
// feathers thrown off one point: s seconds after it
function burst(br, [x, y], s, n, k, seed) {
  let o = ""; for (let i = 0; i < n; i++) { const h = (m) => hash(seed * 17 + i * 5.3 + m), a = -Math.PI / 2 + (h(1) - .5) * 4.4, v = k * (1.6 + 2.6 * h(2)), dr = (1 - Math.exp(-s * 5)) / 5 * 3.2, X = x + Math.cos(a) * v * dr, Y = y + Math.sin(a) * v * dr * .8 + 260 * s * s, r = a + (h(4) - .5) * 9 * s + h(5), l = k * (.24 + .3 * h(6)); o += br.put(h(7) < .25 ? "tuft" : h(7) < .4 ? "broken" : "covert", seed + i, .1, [X, Y], [X + Math.cos(r) * l, Y + Math.sin(r) * l], l * .42); } return o;
}

// ---------- 5. the claw on the roof edge
export function clawEdge({ x = 560, y = 1080, k = 880, grip = 1, pull = 0, t = 0, dir = 1 } = {}) {
  const br = brush(k * .62, t), F = br.F, u = clamp(pull), hold = Math.sin(Math.PI * clamp(u / .22)) * (u < .22 ? 1 : 0), go = u < .16 ? 0 : ((u - .16) / .84) ** 1.7, dx = go * 1150 * dir, dy = go * 1450 + hold * 14, rot = dir * (go * 34 + hold * 3), g = grip * (1 - .75 * sm(.3, .8, u));
  const f = [x + dx, y - .12 * k + dy], top = [x - 150 * dir + dx * 1.15, -120 + dy * .9], jt = [x - 210 * dir + dx * 1.05, y - .62 * k + dy * .95];
  const L = F.leg({ hip: top, joint: jt, foot: f, w: 1.75, owner: "owl.L", rim: 1 }), c = F.claw({ x: f[0], y: f[1] + .03 * k, k, side: -dir, grip: g, rot, spread: 1, rim: 1 });
  // three grooves: from where the front talons sat, straight after them, as far as they reached
  const c0 = clawTips(F, x, y - .09 * k, k, -dir), reach = clamp(go * 3.4); let back = "", front = "";
  if (reach > 0) c0.forEach((p, i) => { const l = Math.min(400 + 90 * hash(i + 4), dy * .96), e = [p[0] + dir * l * .66, p[1] + l], m = [p[0] + dir * l * .25, p[1] + l * .52], w = 25 + 7 * hash(i); back += fill(path(tubePts(sample([p, m, e], 7), (s) => w * (.75 + .3 * Math.sin(s * 9 + i)) * (1 - s ** 3 * .9), { tip: false })), E.ink) + fill(path(tubePts(sample([[p[0] + 5, p[1]], [m[0] + 6, m[1]], e], 7), (s) => w * .62 * (1 - s ** 2 * .95), { tip: false })), mix(M.owallD, E.ink, .35)) + taperLine([[p[0] - w * dir, p[1] + 8], [m[0] - w * dir, m[1]], [e[0] - 6 * dir, e[1] - 12]], 6, { col: M.owallL }); });
  // crumbs and one broken tile
  const s = Math.max(0, u - .16) * .9; if (s > 0) for (let i = 0; i < 26; i++) { const h = (m) => hash(i * 7.1 + m), p = c0[i % 3], vx = (h(1) - .35) * 760 * dir, vy = -260 * h(2), X = p[0] + vx * s + (h(8) - .5) * 60, Y = p[1] - 20 + vy * s + 2100 * s * s * (.7 + .5 * h(3)), r = 7 + 25 * h(4) ** 2, a = h(5) * 6 + s * 9 * (h(6) - .5); front += stroke(path([0, 1, 2, 3, 4].map((q) => [X + Math.cos(a + q * 1.256) * r * (.7 + .5 * hash(i + q)), Y + Math.sin(a + q * 1.256) * r * (.6 + .5 * hash(i * 3 + q)), 1])), 4, E.ink, [M.owall, M.owallL, M.pot, M.owallD][i % 4]); }
  // ragged feathers high on the leg
  const bg = surf([[[top[0] - 620 * dir, top[1] - 1700], [top[0] - 160 * dir, top[1] - 1750], [top[0] + 420 * dir, top[1] - 1700]], [[top[0] - 430 * dir, top[1] - 800], [top[0] - 60 * dir, top[1] - 780], [top[0] + 330 * dir, top[1] - 800]], [[top[0] - .24 * k * dir, top[1] + 60], [top[0], top[1] + 110], [top[0] + .26 * k * dir, top[1] + 50]]]);
  let up = dy > 60 ? stroke(path(outline(bg, 0, .9)), 12, E.ink, M.featD) + rowsOn(br, bg, [0, .16, .32, .48, .64].map((v) => ({ v, len: .34, n: 8, tone: -.45, wide: 1.45 })), { seed: 51, t, k }) : ""; for (let i = 0; i < 15; i++) { const q = (((i * 4) % 15) - 7) / 7, a = [top[0] + q * .21 * k, top[1] - 40 + 30 * Math.abs(q)]; up += br.put(i % 2 ? "plain" : "covert", 300 + i, -.45, a, [a[0] - 60 * dir * (1 - .4 * q) - q * 60, a[1] + k * (.34 + .26 * hash(i + 3))], k * .1); }
  return { back, front: L.svg + up + c.svg + front + br.defs(), at: { claw: f, tips: c0, gone: u >= 1 } };
}
const clawTips = (F, x, y, k, side) => F.claw({ x, y, k, side, grip: 1 }).at.tips.slice(1).map((p) => [p[0], p[1] - k * .02]).sort((a, b) => a[0] - b[0]);

// ---------- 6. loose feathers. They tear away (from + power) or just sink and rock
export function strayFeathers(t, o = {}) {
  const { n = 7, at = 0, box = [60, -100, 1020, 900], from = null, power = 1800, seed = 1, size = 110, fall = 95, wind = 0, life = 99 } = o, q = t - at; if (q < 0 || q > life) return "";
  const br = brush(o.k ?? size * 2.6, t, { barb: size > 180 }); let s = "";
  for (let i = 0; i < n; i++) {
    const h = (m) => hash(seed * 31 + i * 7.7 + m), a = -Math.PI / 2 + (h(9) - .5) * 5, dr = from ? power * (.4 + .8 * h(10)) * (1 - Math.exp(-q * 4.2)) / 4.2 : 0, x0 = from ? from[0] + (h(1) - .5) * 70 : lerp(box[0], box[2], h(1)), y0 = from ? from[1] + (h(2) - .5) * 70 : lerp(box[1], box[3], h(2));
    const w = 1.5 + 1.3 * h(4), ph = h(5) * 6.3, rock = Math.sin(q * w + ph), X = x0 + Math.cos(a) * dr + rock * size * .55 + wind * 260 * q, Y = y0 + Math.sin(a) * dr + (from ? fall * Math.max(0, q - .25) : fall * q) * (.7 + .7 * h(3)) + Math.cos(2 * (q * w + ph)) * size * .1, r = rock * .75 + (h(6) - .5) * 1.4 + (from ? (1 - Math.exp(-q * 2)) * (h(7) - .5) * 8 : 0) + (h(8) < .5 ? 0 : Math.PI), l = size * (.65 + .6 * h(11)), c = Math.cos(r) * l / 2, d = Math.sin(r) * l / 2;
    s += br.put(h(12) < .22 ? "tuft" : h(12) < .5 ? "primary" : "covert", seed + i, h(13) * .5 - .1, [X - c, Y - d], [X + c, Y + d], l * (h(12) < .5 && h(12) >= .22 ? .26 : .42)); }
  return s + br.defs();
}
