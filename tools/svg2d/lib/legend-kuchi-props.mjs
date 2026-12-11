// Kuchisake-onna (1979 small town, Lechuza look): the PROPS (builder D / K4, 10 Dec 2026). Hand-cut outline, flat tone patches, ink (the Kishi props way).
// EVERY colour comes from LK.M / LK.E (legend-kuchi-look.mjs) after LK.mood(threat); LK.mix of two keys is the only colour maths. Deterministic: hash seeds + t only.
// ============================== USAGE ==============================
//   import * as KP from "./legend-kuchi-props.mjs"; import * as LK from "./legend-kuchi-look.mjs";   KP.resetIds(); LK.mood(th) FIRST in the frame.
//   KP.prop(kind, x, y, k, st, t) -> svg string. x, y = ORIGIN in screen px (below), k = px per cm at that point, +y down; local units cm, y up is NEGATIVE.
//   st.seed (every kind) changes the hand-cut wobble.  KP.PROP_KINDS lists the kinds.  Ground kinds draw their own small contact shadow (E.shadowGround).
//   kind         origin                         size cm                          st (default)                                                   where a hand holds it (local cm)
//   candyBag     strap/hand: the hold point =   kraft 11 x 15, top folded twice, state "strap" | "hand" | "empty" ("strap"), n 0..9 candies      strap: origin (the paper string runs 7 cm down to the fold);
//                the top of the string (strap) / (9) shown as lumps through the paper, rot deg about the origin (0), strap true (state strap)   hand: origin = the fold, grip (0, +1.5); empty: bottom centre
//                the fold (hand); empty: bottom  hangs 22 (strap) / 15 (hand) below the origin; empty flat 11 x 9
//   candy        the disc centre on its surface Ø2.2 x 0.6, bekko-ame amber, dark rim wet 0..1 (0, gloss + wet ring), lit 0..1 (0, warm rim light on the left), rot deg (0 = flat, 90 = standing facing the camera), spin deg (0, the mottles turn), sq (.55 = sin of the camera elevation), seed   pinch: the disc itself (0, 0), thumb + finger on the rim (+-1.1, -.3)
//   candyScatter origin = the plan point (the throw: 9 candies leave it at h st.h0 = 100 cm), t seconds from the throw (candy i starts i * .15 + st.t0 (0)); lands within r 250 cm; bounce 2x, roll, rest
//                st: wet 1, lit 0, sq .55, picked [i, ...] (indices gone), proj (X, Y, h) => {x, y, k} to world-project (X, Y plan cm absolute, see origin), origin [X, Y] plan point ([7480, 20]), spread 250, seed
//                without proj: screen = (x + (X - X0) k, y + ((Y - Y0) sq - h) k).   candyAt(i, t, st) -> {X, Y, h, rot, spin, vis, rest}; candyRest(i, st) -> {X, Y}; the last frame of each is the pick-up point
//   curveMirror  post foot                      post Ø7 x 250, mirror Ø60 (centre h 250), rim 4 bend deg (4, the post leans to the right), sky true
//   vending      bottom centre of the front     70 x 175 x 60 red, lit header, window of 15 cans, buttons, coin panel, flap    lit 0..1 (1, window glow), cans true, yaw deg (camera yaw, Adze: none = front only; within 35 deg of 0 / 180 a 60 cm deep side face), side 1 | -1 (1, which side)
//   dagashi      bottom centre of the front     500 wide x 270 (opening -190..130, bench right x 150..235) shutter 0..1 (.5, how far it is down), lit 0..1 (.7), jars 4 (on the counter), bench true, yaw deg (as vending: within 35 deg of 0 / 180 a 250 cm deep side wall + roof), side 1 | -1 (1)
//   postBox      bottom centre                  round red, w 46 x 130, plinth Ø54  lit 0..1 (0, lamp rim on the left)
//   tricycle     ground centre of the wheels    side view, facing right, 78 long x 56 high   dir 1 | -1 (1)
//   pole         foot centre                    concrete 24 -> 17 x 520, cross-arm 170 at -505, 4 insulators   yaw deg (camera yaw: within 35 deg of +-90 the cross-arm is a 14 cm stub with 2 insulators, seen end-on; none = full arm), tf true (transformer can on the right, 44 x 70 at -430), arm 0 | 1 (lamp arm 110 cm out, head at (dir 110, -460)), dir 1 | -1 (1), level (1, the head), pool [px, py] (none, 3 nested blobs on the ground)
//   lampHead     the bulb centre                dish 50 x 18 above the bulb Ø18       level 0..1 (1), pool [dx, dy] px (none; r 420/260/140 cm, squash poolSq .22), halo true
//   wires        the first end (screen px)      sagging cables to st.to [x2, y2] px   n 3 (cables), gap 6 (px between, scaled by k), sag px (.045 length), w px (max(1.2, .015 k 100))
//   tube         centre                         L5: bare tube 120 x 4 in a trough | box: 38 x 3 in a roof bracket   type "L5" | "box" ("L5"), level 0..1 (1), rot deg (0), pool [dx, dy] px (3 nested blobs, tubePool)
//   phone        bottom centre of the base      pink 23 x 22 x 13, dial Ø11, coin slot, return cup, cradle, curly cord   receiver "hung" | "ear" ("hung"; flat oval cups with a dark inner ring), ear [dx, dy] cm (-17, -34) the receiver centre, earAng deg (-72), coins 0..5 (3, 10-yen stack right), cup true   receiver middle (ear: the ear point), hung (0, -19)
//   blackPhone   bottom centre of the doily     doily Ø34, black dial phone 22 x 13 x 17 receiver "hung" | "ear" ("hung"), ear [dx, dy] (-16, -30), pencil "hang" | "lie" | "none" ("hang"; string from the right side, 16 cm pencil), swing deg (0), t drives it   receiver middle
//   calendar     the nail (top centre)          20 x 30, blank picture, grid of dashes, red Sundays   circle -1 | cell 0..34 (-1, a red ring)   no hold
//   pendant      the ceiling fixing             cord 24 + drum shade O20 -> 38 x 24 + fringe 6   level 0..1 (1), pull 0..1 (0, the pull cord down 6 cm), sway deg (0), pool true (halo r 150 cm)   pull cord end (2, +46 + 6 pull)
//   bar          the middle of the bar          6 x 4 x 120 rough board            state "across" | "lean" ("across", rot 0 | 78), rot deg (overrides), face 6 | 4 (6, the width seen)   hands (+-25, 0), middle (0, 0)
//   getabako     bottom centre                  shoe cabinet 90 x 105 x 30 + vase   vase true, doors true (two doors ajar 0)
//   milkBox      bottom centre                  wall box 22 x 24, blank nameplate   -
//   bicycle      ground centre between wheels   side view, facing right, 150 x 105 (wheel O66, basket, carrier)   dir 1 | -1 (1)
//   sandals      centre of the pair on the floor 2 x (24 x 9) zori with red thong   sq .5 (flat), rot deg (0), swap true
//   umbrellas    bottom centre of the bunch     3 closed umbrellas leaning, 85 long, cane handles, furled   n 1..3 (3), lean deg (7, the bunch leans right), dir 1 | -1
// resetIds() clip ids.  IN-HAND PROOF: no hand lib in this file: the hold points above are the numbers a gripTarget needs; the bench sheet shows each prop alone.
// Details of love: the candy bag's paper string + 9 lumps, wet gloss on candies, the pencil on the string, the blank calendar with Sundays, the pendant's fringe, the pole's step bolts + stain.
import * as LK from "./legend-kuchi-look.mjs";
import { W, H, n, lerp, clamp, hash, mix, INK } from "./legend-kuchi-look.mjs";
const M = LK.M;
// the constant colours (LK.E: bulb bulbPool tube tubePool pendant pool afterglow window doorGlow shadowGround shadowPaper); pendantPool = LK.E.pool
const E = { ...LK.E, pendantPool: LK.E.pool };
let UID = 0;
export const resetIds = () => { UID = 0; };
const uid = (p) => `kq${p}${UID++}`;
const TONE = "#1a1040";
const jit = (s, a = 1) => (hash(s) * 2 - 1) * a;
const D = (pts, close = true) => "M" + pts.map((p) => `${n(p[0])},${n(p[1])}`).join("L") + (close ? "Z" : "");
let K = 6;   // px per cm of the prop being drawn (shape defaults: ink + wobble follow it)
const cut = (pts, seed, amp = clamp(K * 0.22, 0.35, 2.4), per = 40) => LK.wob(pts, seed, amp, per).map((p) => [p.x, p.y]);
const bbox = (q) => { const xs = q.map((p) => p[0]), ys = q.map((p) => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
const ell = (cx, cy, rx, ry, seed = 1, N = 16, amp = 0.04) => Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2, r = 1 + jit(seed + i * 3, amp); return [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]; });
const blobD = (pts) => LK.smoothPath(pts, true, 0.5);
const px = (k, u, min = 1.2) => Math.max(min, u * k);
// colour key (M key or a hex) -> [fill, tone, line]
const cc = (c) => { const f = c[0] === "#" ? c : M[c]; if (!f) throw new Error(`kuchi props: no colour "${c}"`); return [f, M[c + "T"] ?? mix(f, TONE, 0.28), M[c + "L"] ?? mix(f, INK, 0.65)]; };
const col = (c) => cc(c)[0];
const line = (pts, c, w, a = 1, cap = "round") => `<path d="${D(pts, false)}" fill="none" stroke="${col(c)}" stroke-width="${n(w)}" stroke-linecap="${cap}" stroke-linejoin="round" opacity="${a}"/>`;
// a painted form: hand-cut outline, base fill, hard tone patches clipped inside, ink
function shape(pts, c, seed, o = {}) {
  const [fill, tone, ln] = cc(c), q = o.raw ? pts : cut(pts, seed, o.amp), d = o.smooth ? blobD(q) : D(q), cid = uid("c");
  const op = o.alpha != null ? ` opacity="${o.alpha}"` : "";
  let s = `<clipPath id="${cid}"><path d="${d}"/></clipPath><path d="${d}" fill="${fill}"${op}/><g clip-path="url(#${cid})"${op}>`;
  if (o.np !== 0) s += LK.patches(bbox(q), [tone, fill], seed + 3, o.np ?? 2, o.pa ?? 0.55);
  s += o.in ?? "";
  s += "</g>";
  if (o.ink !== 0) s += LK.ink(d, o.ink ?? clamp(K * 0.3, 1.2, 3.2), seed, 0.25, o.lc ?? ln);
  return s;
}
const mk = (x, y, k) => { const P = (a, b) => [x + a * k, y + b * k]; P.L = (arr) => arr.map(([a, b]) => P(a, b)); P.R = (a0, b0, a1, b1) => P.L([[a0, b0], [a1, b0], [a1, b1], [a0, b1]]); P.E = (cx, cy, rx, ry, seed, N = 16, amp = 0.03) => ell(x + cx * k, y + cy * k, rx * k, ry * k, seed, N, amp); return P; };
const mirror = (half) => [...half.slice().reverse().map(([a, b]) => [-a, b]), ...half];
const gnd = (x, y, k, rx, ry, a = 0.5) => `<path d="${blobD(ell(x, y, rx * k, ry * k, 7, 14, 0.04))}" fill="${E.shadowGround}" opacity="${a}"/>`;
const halo = (x, y, r, c, a, seed = 1, sq = 1) => LK.lightBlobs(x, y, [r, r * 0.62, r * 0.32], c, [a * 0.5, a * 0.75, a], seed, sq);
const rimL = (x, y, w, h, side) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${E.bulbPool}" opacity=".3"/>`;
const PR = {};

// ---------------------------------------------------------------- candy + bag + scatter
const KRAFT = () => mix(M.wood, M.plaster, 0.5);
PR.candy = (x, y, k, st = {}) => {
  const sq = st.sq ?? 0.55, e = Math.asin(clamp(sq, 0.05, 1)), r = (st.rot ?? 0) * Math.PI / 180, ang = r + e, f = Math.max(0.16, Math.abs(Math.sin(ang))), seed = st.seed ?? 5;
  const R = 1.1 * k, th = Math.max(0.6 * k * Math.abs(Math.cos(ang)), 1.4), cx = x, cy = y - th * 0.5, wet = clamp(st.wet ?? 0, 0, 1), lit = clamp(st.lit ?? 0, 0, 1);
  const rim = mix(M.candy, INK, 0.55), face = mix(M.candy, M.red, 0.12), deep = mix(M.candy, INK, 0.3);
  let s = `<path d="${blobD(ell(cx + 0.2 * R, y + th * 0.2, R * 1.12, R * f * 1.05 + 1, 7, 12, 0.03))}" fill="${E.shadowGround}" opacity="${n(0.45 + wet * 0.1)}"/>`;
  s += `<path d="${blobD(ell(cx, cy + th * 0.5, R, R * f, seed, 14, 0.025))}" fill="${rim}"/>`;
  const top = ell(cx, cy, R, R * f, seed + 1, 16, 0.025), d = blobD(top), cid = uid("k");
  s += `<clipPath id="${cid}"><path d="${d}"/></clipPath><path d="${d}" fill="${face}"/><g clip-path="url(#${cid})">`;
  const sp = (st.spin ?? 0) * Math.PI / 180;
  for (let i = 0; i < 5; i++) { const u = (hash(seed + i * 5) * 1.5 - 0.75), v = (hash(seed + i * 5 + 1) * 1.5 - 0.75), c0 = Math.cos(sp), s0 = Math.sin(sp), uu = u * c0 - v * s0, vv = u * s0 + v * c0;
    s += `<path d="${blobD(ell(cx + uu * R, cy + vv * R * f, R * (0.22 + 0.2 * hash(seed + i)), R * f * (0.18 + 0.16 * hash(seed + i + 9)), seed + i, 9, 0.2))}" fill="${i % 2 ? deep : mix(M.candy, M.plaster, 0.28)}" opacity="${i % 2 ? 0.55 : 0.5}"/>`; }
  if (lit) s += `<path d="${blobD(ell(cx - R * 0.45, cy, R * 0.75, R * f * 0.95, seed, 12, 0.03))}" fill="${E.bulbPool}" opacity="${n(0.4 * lit)}"/>`;
  s += `</g>`;
  if (wet > 0) { const g = mix(M.candy, E.bulb, 0.9);
    s += `<path d="${blobD(ell(cx - R * 0.4, cy - R * f * 0.38, R * 0.36, R * f * 0.2, seed + 4, 8, 0.1))}" fill="${g}" opacity="${n(0.5 + 0.4 * wet)}"/><circle cx="${n(cx + R * 0.35)}" cy="${n(cy + R * f * 0.3)}" r="${n(Math.max(0.8, R * 0.09))}" fill="${g}" opacity="${n(0.8 * wet)}"/>`;
    s += `<path d="${blobD(ell(cx, cy, R * 1.04, R * f * 1.04, seed + 2, 16, 0.02))}" fill="none" stroke="${g}" stroke-width="${n(Math.max(0.8, R * 0.08))}" opacity="${n(0.35 * wet)}"/>`; }
  s += LK.ink(d, clamp(R * 0.12, 1, 2.4), seed, 0.25, mix(M.candy, INK, 0.7));
  return s;
};
PR.candyBag = (x, y, k, st = {}) => {
  const P = mk(x, y, k), seed = st.seed ?? 31, state = st.state ?? "strap", nn = clamp(Math.round(st.n ?? 9), 0, 9), kr = KRAFT(), krD = mix(kr, M.board, 0.4), top = state === "strap" ? 7 : 0;
  let s = "";
  if (state === "empty") {
    const lump = [[-5.4, 0], [-5, -3], [-5.6, -6], [-3.6, -9], [-1, -7.4], [1, -9.6], [3.8, -8], [5.2, -4], [5.6, 0]];
    s += gnd(x, y, k, 7, 1.4, 0.4) + shape(P.L(lump), kr, seed, { ink: px(k, 0.25, 1.2), in: line([P(-3, -2), P(-1, -6), P(2, -4)], krD, px(k, 0.2, 1), 0.6) + line([P(1, -1), P(3, -6)], krD, px(k, 0.15, 1), 0.5) });
    s += shape(P.R(-3.4, -9.6, 3.4, -7.6), krD, seed + 1, { ink: px(k, 0.2, 1) });
  } else {
    if (state === "strap") {
      s += shape(P.R(-1.3, -9, 1.3, -0.5), mix(M.board, M.wood, 0.4), seed + 8, { ink: px(k, 0.2, 1.2) });
      s += `<path d="${D([P(-1.2, top + 2), P(0, 0), P(1.2, top + 2)], false)}" fill="none" stroke="${mix(kr, M.plaster, 0.4)}" stroke-width="${n(px(k, 0.28, 1.2))}" stroke-linecap="round"/><circle cx="${n(P(0, 0)[0])}" cy="${n(P(0, 0)[1])}" r="${n(px(k, 0.5, 1.4))}" fill="${krD}"/>`;
    }
    const half = [[3.5, 2.4], [4.4, 3.6], [5.5, 5.6], [5.6, 10], [5.3, 13.6], [5, 15]], T = top;
    const body = P.L(mirror(half.map(([a, b]) => [a, b + T])));
    let inn = ""; for (let i = 0; i < nn; i++) { const sp = [[-2.6, 6], [0.2, 5.6], [2.7, 6.3], [-3, 9.6], [-0.2, 9.2], [2.9, 9.8], [-2.4, 12.8], [0.4, 12.4], [2.6, 12.9]][i], c = P(sp[0] + jit(seed + i, 0.25), sp[1] + T);
      inn += `<path d="${blobD(ell(c[0], c[1], 1.2 * k, 1.02 * k, seed + i, 9, 0.06))}" fill="${M.candy}" opacity=".42"/><path d="M${n(c[0] - 1.1 * k)},${n(c[1] + 0.15 * k)} Q${n(c[0])},${n(c[1] + 1.1 * k)} ${n(c[0] + 1.1 * k)},${n(c[1] + 0.2 * k)}" fill="none" stroke="${krD}" stroke-width="${n(px(k, 0.2, 1))}" opacity=".6"/><ellipse cx="${n(c[0] - 0.4 * k)}" cy="${n(c[1] - 0.4 * k)}" rx="${n(0.35 * k)}" ry="${n(0.2 * k)}" fill="${mix(kr, E.bulb, 0.5)}" opacity=".6"/>`; }
    inn += line([P(4.6, T + 4), P(4.9, T + 14)], krD, px(k, 0.3, 1), 0.5);
    s += shape(body, kr, seed + 1, { ink: px(k, 0.25, 1.2), in: inn, np: 2 });
    s += shape(P.R(-3.9, T, 3.9, T + 2.7), krD, seed + 2, { ink: px(k, 0.22, 1.2), np: 0, in: line([P(-3.9, T + 1.35), P(3.9, T + 1.35)], kr, px(k, 0.15, 0.8), 0.6) });
    s += shape(P.R(-3.5, T - 0.3, 3.5, T + 1.2), kr, seed + 3, { ink: px(k, 0.2, 1), np: 0 });
    if (state === "strap") s += `<path d="M${n(P(-0.8, T)[0])},${n(P(0, T)[1])} q${n(0.8 * k)},${n(-1.4 * k)} ${n(1.6 * k)},0" fill="none" stroke="${mix(kr, M.plaster, 0.4)}" stroke-width="${n(px(k, 0.28, 1.2))}"/>`;
  }
  return st.rot ? `<g transform="rotate(${n(st.rot)} ${n(x)} ${n(y)})">${s}</g>` : s;
};
// ---- the scatter: 9 candies thrown from the origin (h0 cm up), landing within r 250 cm; .15 s apart; two bounces then a roll
function scat(i, st = {}) {
  const sd = (st.seed ?? 3) + i * 17, sp = st.spread ?? 250, a = hash(sd) * Math.PI * 2 + i * 2.399, rr = sp * Math.sqrt(0.12 + 0.88 * hash(sd + 1));
  const ra = hash(sd + 2) * Math.PI * 2, rl = 25 + hash(sd + 3) * 45;
  return { Lx: Math.cos(a) * rr, Ly: Math.sin(a) * rr * 0.9, dx: Math.cos(ra), dy: Math.sin(ra), rl, T0: (st.t0 ?? 0) + i * 0.15, Tf: 0.34 + hash(sd + 4) * 0.12, h0: st.h0 ?? 100, w: (hash(sd + 5) * 2 - 1) * 900 };
}
const TB1 = 0.2, TB2 = 0.11, TR = 0.5;
export function candyAt(i, t, st = {}) {
  const c = scat(i, st), u = t - c.T0; let X = 0, Y = 0, h = 0, rot = 0, spin = c.w * Math.max(0, u), rest = false;
  if (u < 0) return { X: 0, Y: 0, h: c.h0, rot: 0, spin: 0, vis: false, rest: false };
  if (u < c.Tf) { const v = u / c.Tf; X = c.Lx * v; Y = c.Ly * v; h = c.h0 * (1 - v * v); rot = 160 * Math.sin(v * 6 + i); }
  else {
    X = c.Lx; Y = c.Ly; const w = u - c.Tf;
    if (w < TB1) { const v = w / TB1; h = 16 * 4 * v * (1 - v); X += c.dx * 22 * v; Y += c.dy * 22 * v; rot = 60 * Math.sin(v * 3.1 + i) * (1 - v); }
    else if (w < TB1 + TB2) { const v = (w - TB1) / TB2; h = 4 * 4 * v * (1 - v); X += c.dx * (22 + 8 * v); Y += c.dy * (22 + 8 * v); }
    else { const v = clamp((w - TB1 - TB2) / TR), e = 1 - (1 - v) * (1 - v); X += c.dx * (30 + c.rl * e); Y += c.dy * (30 + c.rl * e); rest = v >= 1; }
  }
  return { X, Y, h, rot, spin, vis: true, rest };
}
export const candyRest = (i, st = {}) => { const c = scat(i, st); return { X: c.Lx + c.dx * (30 + c.rl), Y: c.Ly + c.dy * (30 + c.rl) }; };
PR.candyScatter = (x, y, k, st = {}, t = 0) => {
  const sq = st.sq ?? 0.55, o = st.origin ?? [7480, 20], gone = st.picked ?? [], items = [];
  for (let i = 0; i < 9; i++) {
    if (gone.includes(i)) continue;
    const a = candyAt(i, t, st); if (!a.vis) continue;
    const q = st.proj ? st.proj(o[0] + a.X, o[1] + a.Y, a.h) : { x: x + a.X * k, y: y + (a.Y * sq - a.h) * k, k };
    const q0 = st.proj ? st.proj(o[0] + a.X, o[1] + a.Y, 0) : { x: q.x, y: y + a.Y * sq * k, k };
    items.push({ i, a, q, q0 });
  }
  items.sort((p, r) => p.q0.y - r.q0.y);
  let s = "";
  for (const { i, a, q, q0 } of items) {
    const air = a.h > 0.5;
    if (air) s += `<ellipse cx="${n(q0.x)}" cy="${n(q0.y)}" rx="${n(1.1 * q0.k)}" ry="${n(0.5 * q0.k)}" fill="${E.shadowGround}" opacity="${n(clamp(0.5 - a.h / 260, 0.15, 0.5))}"/>`;
    s += PR.candy(q.x, q.y, q.k, { wet: st.wet ?? 1, lit: st.lit ?? 0, sq, rot: air ? a.rot : (a.rest ? 0 : a.rot * 0.3), spin: a.spin + i * 40, seed: 5 + i * 3 }, t);
  }
  return s;
};

// ---------------------------------------------------------------- street furniture
PR.curveMirror = (x, y, k, st = {}) => {
  const P = mk(x, y, k), seed = st.seed ?? 51, bend = Math.tan((st.bend ?? 4) * Math.PI / 180), ox = (h) => bend * h * (h / 250) * 1.2;
  const post = []; for (let i = 0; i <= 8; i++) post.push([ox(i / 8 * 250) - 3.5 * (1 - 0.15 * i / 8), -i / 8 * 250]); for (let i = 8; i >= 0; i--) post.push([ox(i / 8 * 250) + 3.5 * (1 - 0.15 * i / 8), -i / 8 * 250]);
  const cx = ox(250), rimC = mix(M.candy, M.red, 0.45);
  let s = gnd(x, y, k, 9, 1.8, 0.45);
  s += shape(P.L(post), "pole", seed, { raw: true, ink: px(k, 0.35, 1.4), np: 1 });
  s += shape(P.R(cx - 6, -252, cx + 6, -240), "pole", seed + 1, { ink: px(k, 0.3, 1.2), np: 0 });
  s += shape(P.E(cx, -250, 32, 32, seed + 2, 24, 0.012), rimC, seed + 3, { raw: true, smooth: true, ink: px(k, 0.5, 2.2), np: 1 });
  const mi = P.E(cx, -250, 27, 27, seed + 4, 24, 0.012), mid = blobD(mi), cid = uid("m");
  s += `<clipPath id="${cid}"><path d="${mid}"/></clipPath><path d="${mid}" fill="${M.glass}"/><g clip-path="url(#${cid})">`;
  const c0 = P(cx, -250);
  s += `<path d="M${n(c0[0] - 30 * k)},${n(c0[1] + 5 * k)} Q${n(c0[0])},${n(c0[1] - 6 * k)} ${n(c0[0] + 30 * k)},${n(c0[1] + 5 * k)} L${n(c0[0] + 30 * k)},${n(c0[1] + 30 * k)} L${n(c0[0] - 30 * k)},${n(c0[1] + 30 * k)}Z" fill="${M.road}" opacity=".75"/>`;
  if (st.sky !== false) s += `<path d="M${n(c0[0] - 30 * k)},${n(c0[1] - 30 * k)} H${n(c0[0] + 30 * k)} V${n(c0[1] - 4 * k)} Q${n(c0[0])},${n(c0[1] - 12 * k)} ${n(c0[0] - 30 * k)},${n(c0[1] - 2 * k)}Z" fill="${M.sky1}" opacity=".7"/>`;
  s += `<path d="M${n(c0[0] - 22 * k)},${n(c0[1] - 3 * k)} Q${n(c0[0] - 10 * k)},${n(c0[1] - 14 * k)} ${n(c0[0] + 4 * k)},${n(c0[1] - 12 * k)}" stroke="${mix(M.glass, E.bulb, 0.8)}" stroke-width="${n(px(k, 1.6, 2))}" fill="none" stroke-linecap="round" opacity=".6"/>`;
  s += `<path d="${blobD(ell(c0[0] + 9 * k, c0[1] + 8 * k, 6 * k, 3.5 * k, seed + 6, 8, 0.1))}" fill="${M.block}" opacity=".6"/></g>`;
  s += LK.ink(mid, px(k, 0.3, 1.4), seed, 0.25, mix(M.glass, INK, 0.7));
  return s;
};
PR.vending = (x, y, k, st = {}) => {
  const P = mk(x, y, k), seed = st.seed ?? 61, lit = clamp(st.lit ?? 1, 0, 1), win = mix(M.paper, E.window, 0.55), wl = mix(mix(M.glass, M.board, 0.5), win, lit);
  let s = gnd(x, y, k, 40, 4, 0.5);
  const sd = st.side ?? 1, yw = (((st.yaw ?? 90) % 180) + 180) % 180;
  if (st.yaw != null && (yw <= 35 || yw >= 145)) {   // seen along the road: a 60 cm deep side face
    const f = (a, b) => P(sd * a, b), dx = 60 * 0.4, dy = -60 * 0.12;
    s += shape([f(35, -6), f(35 + dx, -6 + dy), f(35 + dx, -170 + dy), f(35, -170)], mix(M.red, INK, 0.45), seed + 50, { raw: true, ink: px(k, 0.4, 1.8), np: 2 });
    s += shape([f(31, -175), f(35 + dx, -170 + dy), f(35 + dx - 3, -175 + dy), f(35, -175)].slice(0, 4), mix(M.red, M.plaster, 0.1), seed + 51, { raw: true, ink: px(k, 0.3, 1.4), np: 0 });
  }
  s += shape(P.L([[-35, -6], [35, -6], [35, -170], [31, -175], [-31, -175], [-35, -170]]), "red", seed, { ink: px(k, 0.45, 2), np: 3 });
  s += shape(P.R(-33, -174, 33, -156), mix(M.red, M.plaster, 0.25), seed + 1, { ink: px(k, 0.3, 1.4), np: 1 });
  s += shape(P.R(-26, -171, 26, -159), mix(M.plaster, E.window, lit * 0.8), seed + 2, { ink: px(k, 0.25, 1.2), np: 0, in: line([P(-18, -165), P(-4, -165)], "red", px(k, 2, 2), 0.7) + line([P(2, -165), P(16, -165)], "red", px(k, 1.4, 2), 0.5) });
  const cans = [M.red, M.glass, M.candy, mix(M.tree, M.plaster, 0.3), M.pink, M.plaster];
  let inn = ""; for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) { const a = -24 + c * 10 + 1, b = -148 + r * 23 + 22, col0 = cans[(c * 2 + r) % 6];
    inn += `<path d="${D(P.L([[a, b], [a + 7.5, b], [a + 7.5, b - 16], [a, b - 16]]))}" fill="${mix(col0, M.board, 0.1)}" stroke="${INK}" stroke-width="${n(px(k, 0.2, 0.9))}"/><path d="${D(P.L([[a, b - 16], [a + 7.5, b - 16], [a + 6.8, b - 17.5], [a + 0.7, b - 17.5]]))}" fill="${M.pole}"/><rect x="${n(P(a + 1, 0)[0])}" y="${n(P(0, b - 12)[1])}" width="${n(2 * k)}" height="${n(9 * k)}" fill="${E.bulb}" opacity=".25"/>`; }
  s += shape(P.R(-28, -151, 28, -83), wl, seed + 3, { ink: px(k, 0.35, 1.6), np: 0, in: (st.cans === false ? "" : inn) + [-125, -102].map((b) => `<rect x="${n(P(-28, 0)[0])}" y="${n(P(0, b)[1])}" width="${n(56 * k)}" height="${n(1.5 * k)}" fill="${M.pole}" opacity=".8"/>`).join("") });
  for (let c = 0; c < 5; c++) s += shape(P.R(-24 + c * 10, -78, -17 + c * 10, -71), mix(M.candy, E.window, lit * 0.6), seed + 10 + c, { ink: px(k, 0.2, 1), np: 0 });
  s += shape(P.R(-26, -64, 4, -36), mix(M.red, M.board, 0.3), seed + 5, { ink: px(k, 0.25, 1.2), np: 1, in: `<rect x="${n(P(-14, 0)[0])}" y="${n(P(0, -56)[1])}" width="${n(7 * k)}" height="${n(1.2 * k)}" fill="${INK}"/>` });
  s += shape(P.R(10, -64, 28, -38), M.pole, seed + 6, { ink: px(k, 0.25, 1.2), np: 1, in: `<circle cx="${n(P(19, -52)[0])}" cy="${n(P(19, -52)[1])}" r="${n(3.5 * k)}" fill="${M.board}"/>` });
  s += shape(P.R(-26, -34, 26, -10), mix(M.board, INK, 0.4), seed + 7, { ink: px(k, 0.3, 1.4), np: 1, in: line([P(-24, -12), P(24, -12)], M.pole, px(k, 0.8, 1.4), 0.4) });
  if (lit > 0) s += halo(P(0, -118)[0], P(0, -118)[1], 70 * k, E.window, 0.14 * lit, seed);
  return s;
};
PR.postBox = (x, y, k, st = {}) => {
  const P = mk(x, y, k), seed = st.seed ?? 71, lit = clamp(st.lit ?? 0, 0, 1);
  const half = [[22, -8], [23, -50], [22.5, -100], [20, -114], [14, -124], [5, -129]];
  let s = gnd(x, y, k, 30, 4.5, 0.5);
  s += shape(P.E(0, -4, 27, 6, seed, 16, 0.02).concat([]), "block", seed, { raw: true, smooth: true, ink: px(k, 0.35, 1.6), np: 1 });
  s += shape(P.R(-27, -8, 27, 0), "block", seed + 1, { ink: px(k, 0.3, 1.4), np: 1 });
  s += shape(P.L(mirror(half)), "red", seed + 2, { ink: px(k, 0.45, 2), np: 2, in: `<rect x="${n(P(6, 0)[0])}" y="${n(P(0, -130)[1])}" width="${n(18 * k)}" height="${n(125 * k)}" fill="${mix(M.red, INK, 0.35)}" opacity=".4"/>` + (lit ? `<rect x="${n(P(-24, 0)[0])}" y="${n(P(0, -130)[1])}" width="${n(7 * k)}" height="${n(125 * k)}" fill="${E.bulbPool}" opacity="${n(0.35 * lit)}"/>` : "") });
  s += shape(P.R(-23, -112, 23, -106), mix(M.red, INK, 0.2), seed + 3, { ink: px(k, 0.25, 1.2), np: 0 });
  s += shape(P.E(0, -128, 5, 5, seed + 4, 10, 0.04), "red", seed + 4, { raw: true, smooth: true, ink: px(k, 0.25, 1.2), np: 0 });
  s += shape(P.L([[-11, -98], [11, -98], [11, -90], [-11, -90]]), mix(M.board, INK, 0.5), seed + 5, { ink: px(k, 0.3, 1.4), np: 0, in: "" });
  s += shape(P.L([[-14, -92], [14, -92], [12, -86], [-12, -86]]), mix(M.red, M.board, 0.4), seed + 6, { ink: px(k, 0.25, 1.2), np: 0 });
  s += shape(P.R(-7, -78, 7, -66), M.plaster, seed + 7, { ink: px(k, 0.25, 1.2), np: 1 });
  s += shape(P.R(-12, -52, 12, -14), mix(M.red, INK, 0.12), seed + 8, { ink: px(k, 0.3, 1.4), np: 1, in: `<circle cx="${n(P(7, -33)[0])}" cy="${n(P(7, -33)[1])}" r="${n(1.6 * k)}" fill="${M.board}"/>` });
  return s;
};
PR.tricycle = (x, y, k, st = {}) => {
  const d = st.dir ?? 1, seed = st.seed ?? 81, P = (a, b) => [x + a * d * k, y + b * k], PL = (arr) => arr.map(([a, b]) => P(a, b)), tire = mix(M.board, INK, 0.5);
  const wheel = (cx, cy, r, sd) => shape(ell(...P(cx, cy), r * k, r * k, sd, 18, 0.01), tire, sd, { raw: true, smooth: true, np: 0, ink: px(k, 0.3, 1.2), in: `<path d="${blobD(ell(...P(cx, cy), r * 0.62 * k, r * 0.62 * k, sd, 14, 0.01))}" fill="${M.pole}"/>` + Array.from({ length: 6 }, (_, i) => { const a = i / 6 * Math.PI; return line([P(cx + Math.cos(a) * r * 0.62, cy + Math.sin(a) * r * 0.62), P(cx - Math.cos(a) * r * 0.62, cy - Math.sin(a) * r * 0.62)], M.board, px(k, 0.25, 0.8)); }).join("") });
  let s = gnd(x, y, k, 38, 3.5, 0.45);
  s += wheel(-26, -11, 11, seed + 1);
  s += shape(PL([[-30, -22], [-18, -22], [-18, -16], [-30, -16]]), "red", seed + 2, { ink: px(k, 0.25, 1), np: 0 });
  s += line([P(-22, -11), P(-10, -34), P(8, -36), P(24, -34)], "red", px(k, 2.6, 2.2));
  s += line([P(-22, -11), P(-12, -34)], "red", px(k, 2.6, 2.2));
  s += shape(PL([[-20, -40], [-4, -40], [-3, -37], [-19, -36]]), "board", seed + 3, { ink: px(k, 0.25, 1), np: 0 });
  s += line([P(-12, -37), P(-12, -33)], "pole", px(k, 1.4, 1.4));
  s += line([P(24, -34), P(23, -48), P(22, -52)], "pole", px(k, 1.8, 1.6));
  s += line([P(18, -52), P(30, -52)], "pole", px(k, 1.4, 1.6)) + line([P(17, -52), P(19, -49)], "board", px(k, 2.2, 2)) + line([P(30, -52), P(32, -49)], "board", px(k, 2.2, 2));
  s += line([P(24, -34), P(28, -17)], "red", px(k, 2.2, 1.8));
  s += wheel(28, -17, 17, seed + 4);
  s += line([P(28, -17), P(34, -9)], "board", px(k, 1.6, 1.4)) + shape(PL([[32, -7], [40, -7], [40, -10], [32, -10]]), "board", seed + 6, { ink: px(k, 0.2, 1), np: 0 });
  return s;
};

// ---------------------------------------------------------------- pole, lamps, wires, tubes
PR.lampHead = (x, y, k, st = {}) => {
  const P = mk(x, y, k), lv = clamp(st.level ?? 1, 0, 1), seed = st.seed ?? 91, Rb = Math.min(20, Math.max(2.5, 9 * k)), dishC = mix(M.pole, INK, 0.45);
  let s = "";
  if (st.pool) s += LK.lightBlobs(x + st.pool[0], y + st.pool[1], [420 * k, 260 * k, 140 * k], E.bulbPool, [0.1 * lv, 0.14 * lv, 0.2 * lv], seed, st.poolSq ?? 0.22);
  if (lv > 0 && st.halo !== false) s += halo(x, y, Rb * 5, E.bulbPool, 0.22 * lv, seed);
  s += shape(P.R(-3, -30, 3, -22), dishC, seed, { ink: px(k, 0.25, 1), np: 0 });
  s += shape(P.L([[-26, -10], [-20, -18], [-9, -25], [9, -25], [20, -18], [26, -10], [18, -7], [-18, -7]]), dishC, seed + 1, { ink: px(k, 0.35, 1.5), np: 1, in: `<ellipse cx="${n(x)}" cy="${n(y - 8 * k)}" rx="${n(18 * k)}" ry="${n(Math.max(1.2, 2.2 * k))}" fill="${mix(M.pole, E.bulb, lv)}" opacity="${n(0.4 + 0.5 * lv)}"/>` });
  s += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(Rb)}" fill="${mix(mix(M.pole, INK, 0.2), E.bulb, lv)}" stroke="${mix(M.pole, INK, 0.6)}" stroke-width="${n(Math.max(0.8, Rb * 0.1))}"/>`;
  if (lv > 0.3) s += `<circle cx="${n(x - Rb * 0.2)}" cy="${n(y - Rb * 0.2)}" r="${n(Rb * 0.55)}" fill="#fff" opacity="${n(0.55 * lv)}"/>`;
  return s;
};
PR.pole = (x, y, k, st = {}) => {
  const P = mk(x, y, k), seed = st.seed ?? 101, d = st.dir ?? 1, H0 = 520;
  let s = gnd(x, y, k, 22, 3, 0.45);
  const body = P.L([[-12, 0], [-8.5, -H0], [8.5, -H0], [12, 0]]);
  let inn = `<path d="${D(P.L([[2, 0], [2.4, -H0], [8.5, -H0], [12, 0]]))}" fill="${M.poleT}" opacity=".6"/>` + Array.from({ length: 5 }, (_, i) => { const a = -9 + i * 4.5; return `<path d="M${n(P(a, -20 - i * 30)[0])},${n(P(a, -20 - i * 30)[1])} l${n(jit(seed + i, 1.5) * k)},${n(-110 * k)}" stroke="${mix(M.pole, INK, 0.3)}" stroke-width="${n(px(k, 0.5, 0.8))}" opacity=".5"/>`; }).join("");
  inn += `<path d="M${n(P(-12, -6)[0])},${n(P(0, -6)[1])} q${n(10 * k)},${n(-6 * k)} ${n(24 * k)},0 l0,${n(8 * k)} l${n(-24 * k)},0z" fill="${mix(M.block, M.pole, 0.4)}" opacity=".5"/>`;
  s += shape(body, "pole", seed, { ink: px(k, 0.35, 1.6), np: 2, in: inn });
  if (k >= 0.9) for (let i = 0; i < 7; i++) s += `<path d="M${n(P(-7.5 * (i % 2 ? -1 : 1), -150 - i * 40)[0])},${n(P(0, -150 - i * 40)[1])} h${n(6 * k * (i % 2 ? -1 : 1))}" stroke="${mix(M.pole, INK, 0.5)}" stroke-width="${n(px(k, 1.1, 1.2))}" stroke-linecap="round"/>`;
  s += shape(P.R(-5, -265, 5, -245), mix(M.plaster, M.pole, 0.4), seed + 4, { ink: px(k, 0.2, 1), np: 0 });
  const yd = (((st.yaw ?? 0) % 180) + 180) % 180, endOn = st.yaw != null && Math.abs(yd - 90) <= 35, ca = endOn ? 7 : 85, ins = endOn ? [-4, 4] : [-75, -25, 25, 75];
  s += shape(P.R(-ca, -509, ca, -502), mix(M.board, M.pole, 0.4), seed + 1, { ink: px(k, 0.3, 1.2), np: 1 });
  for (const a of ins) s += shape(P.E(a, -514, 3.6, 6, seed + 5 + a, 8, 0.05), mix(M.pole, E.bulb, 0.55), seed + 5 + a, { raw: true, smooth: true, ink: px(k, 0.2, 1), np: 0 });
  if (st.tf) {
    s += shape(P.L([[9, -440], [9, -372], [53, -372], [53, -440]]), mix(M.pole, M.tree, 0.3), seed + 7, { ink: px(k, 0.4, 1.6), np: 2, in: [-415, -400, -388].map((b) => line([P(9, b), P(53, b)], M.poleL, px(k, 0.6, 1), 0.5)).join("") });
    s += shape(P.R(7, -447, 55, -440), mix(M.pole, INK, 0.3), seed + 8, { ink: px(k, 0.25, 1.1), np: 0 });
    for (const a of [18, 31, 44]) s += shape(P.R(a - 2, -462, a + 2, -447), mix(M.pole, E.bulb, 0.4), seed + 9 + a, { ink: px(k, 0.2, 1), np: 0 });
  }
  if (st.arm) {
    const A = (a, b) => P(a * d, b);
    s += shape([A(0, -440), A(0, -452), A(80, -482), A(112, -481), A(112, -474), A(80, -472)], mix(M.pole, INK, 0.35), seed + 12, { raw: true, ink: px(k, 0.3, 1.3), np: 0 });
    s += PR.lampHead(P(110 * d, -458)[0], P(0, -458)[1], k, { level: st.level ?? 1, pool: st.pool, seed: seed + 13 }, 0);
  }
  return s;
};
PR.wires = (x, y, k, st = {}) => {
  const to = st.to ?? [x + 400, y], N = st.n ?? 3, gap = (st.gap ?? 6) * (k > 0 ? Math.max(0.5, Math.min(2, k / 0.5)) : 1), len = Math.hypot(to[0] - x, to[1] - y), sag = st.sag ?? len * 0.045, w = st.w ?? Math.max(1.2, k * 1.5), seed = st.seed ?? 111;
  let s = "";
  for (let j = 0; j < N; j++) {
    const o = (j - (N - 1) / 2) * gap, pts = []; for (let i = 0; i <= 14; i++) { const u = i / 14; pts.push([lerp(x, to[0], u), lerp(y, to[1], u) + o + sag * 4 * u * (1 - u) * (1 + j * 0.04)]); }
    s += `<path d="${D(pts, false)}" fill="none" stroke="${INK}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${D(pts.map((p) => [p[0], p[1] - w * 0.6]), false)}" fill="none" stroke="${mix(M.pole, INK, 0.3)}" stroke-width="${n(Math.max(0.5, w * 0.3))}" opacity=".5"/>`;
  }
  return s;
};
PR.tube = (x, y, k, st = {}) => {
  const P = mk(x, y, k), lv = clamp(st.level ?? 1, 0, 1), box = st.type === "box", seed = st.seed ?? 121, hl = box ? 19 : 60, th = box ? 1.5 : 2.2, body = mix(E.tube, M.pole, 1 - lv);
  let s = "";
  if (st.pool) s += LK.lightBlobs(x + st.pool[0], y + st.pool[1], [(box ? 150 : 420) * k, (box ? 100 : 260) * k, (box ? 60 : 140) * k], E.tubePool, [0.1 * lv, 0.14 * lv, 0.2 * lv], seed, 0.25);
  if (lv > 0) s += halo(x, y, (box ? 36 : 60) * k, E.tubePool, 0.26 * lv, seed);
  const g = (c) => st.rot ? `<g transform="rotate(${n(st.rot)} ${n(x)} ${n(y)})">${c}</g>` : c;
  let q = "";
  if (!box) q += shape(P.L([[-hl, -4.5], [hl, -4.5], [hl - 5, -9], [-hl + 5, -9]]), mix(M.pole, INK, 0.4), seed, { ink: px(k, 0.3, 1.2), np: 0 });
  q += shape(P.L([[-hl, -th], [hl, -th], [hl, th], [-hl, th]]), body, seed + 1, { ink: px(k, 0.25, 1.2), np: 0, in: `<rect x="${n(P(-hl, 0)[0])}" y="${n(P(0, -th)[1])}" width="${n(2 * hl * k)}" height="${n(th * k * 0.8)}" fill="#fff" opacity="${n(0.5 * lv)}"/>` });
  for (const a of [-hl, hl]) q += shape(P.R(a - 2, -th - 0.4, a + 2, th + 0.4), mix(M.pole, INK, 0.5), seed + 4, { ink: px(k, 0.2, 1), np: 0 });
  return s + g(q);
};

// ---------------------------------------------------------------- phone box + home props
const cordPath = (a, b, c1, k, seed, amp = 1.5) => { const pts = []; for (let i = 0; i <= 44; i++) { const u = i / 44, m = 1 - u, bx = m * m * m * a[0] + 3 * m * m * u * c1[0][0] + 3 * m * u * u * c1[1][0] + u * u * u * b[0], by = m * m * m * a[1] + 3 * m * m * u * c1[0][1] + 3 * m * u * u * c1[1][1] + u * u * u * b[1], ph = u * 44 * 1.1; pts.push([bx + Math.cos(ph) * amp * k * 0.7, by + Math.sin(ph) * amp * k]); } return pts; };
const handset = (P, k, cx, cy, ang, c, seed, lv = 0) => {
  const a = ang * Math.PI / 180, R = (u, v) => P(cx + u * Math.cos(a) - v * Math.sin(a), cy + u * Math.sin(a) + v * Math.cos(a));
  const grip = [[-9, -1.5], [9, -1.5], [9, 1.5], [-9, 1.5]].map(([u, v]) => R(u, v)), oval = (u0, rx, ry) => Array.from({ length: 14 }, (_, i) => { const q = i / 14 * Math.PI * 2; return R(u0 + Math.cos(q) * rx, Math.sin(q) * ry); });
  const dk = mix(c, INK, 0.55), cup = (u0, sd) => shape(oval(u0, 3.8, 2.6), c, sd, { raw: true, smooth: true, ink: px(k, 0.28, 1.2), np: 1 }) + `<path d="${blobD(oval(u0, 2.5, 1.5))}" fill="${dk}" opacity=".85"/>`;
  return shape(grip, c, seed, { ink: px(k, 0.28, 1.2), np: 1 }) + cup(-10.4, seed + 1) + cup(10.4, seed + 2);
};
PR.phone = (x, y, k, st = {}, t = 0) => {
  const P = mk(x, y, k), seed = st.seed ?? 131, ear = st.receiver === "ear", pk = M.pink, pkD = mix(M.pink, M.board, 0.3), cn = st.coins ?? 3, rc = ear ? (st.ear ?? [-17, -34]) : [0, -19.5];
  let s = gnd(x, y, k, 15, 2.2, 0.4);
  s += shape(P.L([[-12, 0], [12, 0], [12, -2.4], [-12, -2.4]]), pkD, seed, { ink: px(k, 0.28, 1.2), np: 0 });
  s += shape(P.L([[-11.5, -2.4], [11.5, -2.4], [11, -14], [8, -16], [-8, -16], [-11, -14]]), "pink", seed + 1, { ink: px(k, 0.4, 1.6), np: 2, in: `<rect x="${n(P(5, 0)[0])}" y="${n(P(0, -16)[1])}" width="${n(8 * k)}" height="${n(14 * k)}" fill="${pkD}" opacity=".35"/>` });
  s += shape(P.L([[-9, -16], [-6.5, -18.4], [-4.5, -18.4], [-3, -16]]), pkD, seed + 2, { ink: px(k, 0.2, 1), np: 0 }) + shape(P.L([[3, -16], [4.5, -18.4], [6.5, -18.4], [9, -16]]), pkD, seed + 3, { ink: px(k, 0.2, 1), np: 0 });
  const dc = P(-3, -8.2);
  s += `<circle cx="${n(dc[0])}" cy="${n(dc[1])}" r="${n(5.8 * k)}" fill="${mix(M.pole, M.plaster, 0.5)}" stroke="${INK}" stroke-width="${n(px(k, 0.25, 1.2))}"/><circle cx="${n(dc[0])}" cy="${n(dc[1])}" r="${n(4.4 * k)}" fill="${mix(M.plaster, M.pink, 0.3)}"/>`;
  for (let i = 0; i < 10; i++) { const a = (45 + i * 27) * Math.PI / 180; s += `<circle cx="${n(dc[0] + Math.cos(a) * 3.2 * k)}" cy="${n(dc[1] + Math.sin(a) * 3.2 * k)}" r="${n(0.65 * k)}" fill="${mix(M.board, INK, 0.5)}"/>`; }
  s += `<circle cx="${n(dc[0])}" cy="${n(dc[1])}" r="${n(1.5 * k)}" fill="${pkD}"/><path d="M${n(dc[0] + 3.6 * k)},${n(dc[1] + 4.6 * k)} L${n(dc[0] + 5.9 * k)},${n(dc[1] + 2.4 * k)}" stroke="${INK}" stroke-width="${n(px(k, 0.5, 1.4))}" stroke-linecap="round"/>`;
  s += shape(P.R(7.4, -14, 10, -9.8), mix(M.pole, M.plaster, 0.4), seed + 4, { ink: px(k, 0.2, 1), np: 0, in: `<rect x="${n(P(8.4, 0)[0])}" y="${n(P(0, -13.2)[1])}" width="${n(0.8 * k)}" height="${n(2.8 * k)}" fill="${INK}"/>` });
  if (st.cup !== false) s += shape(P.L([[5, -4.2], [11, -4.2], [10.4, -0.6], [5.6, -0.6]]), pkD, seed + 5, { ink: px(k, 0.22, 1.1), np: 0, in: `<rect x="${n(P(6, 0)[0])}" y="${n(P(0, -3.6)[1])}" width="${n(4 * k)}" height="${n(1.8 * k)}" fill="${INK}" opacity=".6"/>` });
  for (let i = 0; i < cn; i++) { const c = P(16, -0.5 - i * 0.55); s += `<ellipse cx="${n(c[0])}" cy="${n(c[1])}" rx="${n(1.2 * k)}" ry="${n(0.5 * k)}" fill="${mix(M.candy, M.red, 0.45)}" stroke="${INK}" stroke-width="${n(px(k, 0.15, 0.7))}"/>`; }
  const cs = P(-11.4, -6), ce = ear ? P(rc[0] - 7, rc[1] + 3) : P(-9, -17), cord = ear ? cordPath(cs, ce, [P(-24, 4), P(rc[0] - 12, rc[1] + 16)], k, seed) : cordPath(cs, ce, [P(-24, 6), P(-17, -9)], k, seed);
  s += `<path d="${D(cord, false)}" fill="none" stroke="${INK}" stroke-width="${n(px(k, 1.0, 2.2))}" stroke-linecap="round" stroke-linejoin="round"/><path d="${D(cord, false)}" fill="none" stroke="${pk}" stroke-width="${n(px(k, 0.5, 1.2))}" stroke-linecap="round" stroke-linejoin="round"/>`;
  s += handset(P, k, rc[0], rc[1], ear ? (st.earAng ?? -72) : 0, pk, seed + 20);
  return s;
};
PR.blackPhone = (x, y, k, st = {}, t = 0) => {
  const P = mk(x, y, k), seed = st.seed ?? 141, ear = st.receiver === "ear", bl = mix(M.board, INK, 0.55), blL = mix(bl, M.plaster, 0.22), pen = st.pencil ?? "hang", sw = (st.swing ?? 0) * Math.sin(t * 5.2) * Math.PI / 180, rc = ear ? (st.ear ?? [-16, -30]) : [0, -15.5];
  let s = "";
  const dl = [], N = 30; for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, r = 17 * (1 + (i % 2 ? 0.045 : 0)); dl.push([Math.cos(a) * r, Math.sin(a) * r * 0.2 - 0.3]); }
  s += shape(P.L(dl), M.paper, seed, { ink: px(k, 0.2, 1), np: 1, in: Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2, c = P(Math.cos(a) * 12.5, Math.sin(a) * 2.2 - 0.3); return `<ellipse cx="${n(c[0])}" cy="${n(c[1])}" rx="${n(1.1 * k)}" ry="${n(0.3 * k)}" fill="${M.plasterT}" opacity=".55"/>`; }).join("") });
  s += shape(P.L([[-11, -0.8], [11, -0.8], [10, -4], [7, -11], [-7, -11], [-10, -4]]), bl, seed + 1, { ink: px(k, 0.35, 1.5), np: 1, lc: INK, in: `<path d="${D(P.L([[-9, -3], [-5, -10], [-3, -10], [-8, -3]]))}" fill="${blL}" opacity=".45"/>` });
  s += shape(P.L([[-9, -11], [-7, -13.5], [7, -13.5], [9, -11]]), bl, seed + 2, { ink: px(k, 0.25, 1.2), np: 0, lc: INK });
  const dc = P(0, -5.6);
  s += `<circle cx="${n(dc[0])}" cy="${n(dc[1])}" r="${n(4.4 * k)}" fill="${mix(bl, M.pole, 0.4)}" stroke="${INK}" stroke-width="${n(px(k, 0.2, 1))}"/><circle cx="${n(dc[0])}" cy="${n(dc[1])}" r="${n(3.4 * k)}" fill="${M.plaster}"/>`;
  for (let i = 0; i < 10; i++) { const a = (50 + i * 27) * Math.PI / 180; s += `<circle cx="${n(dc[0] + Math.cos(a) * 2.5 * k)}" cy="${n(dc[1] + Math.sin(a) * 2.5 * k)}" r="${n(0.5 * k)}" fill="${bl}"/>`; }
  s += `<circle cx="${n(dc[0])}" cy="${n(dc[1])}" r="${n(1.1 * k)}" fill="${mix(bl, M.plaster, 0.1)}"/>`;
  if (pen !== "none") {
    const a0 = P(11, -5), a1 = pen === "hang" ? P(15, 2) : P(15, -1), tip = pen === "hang" ? [a1[0] + Math.sin(sw) * 16 * k, a1[1] + Math.cos(sw) * 14 * k] : [P(24, -0.8)[0], P(24, -0.8)[1]], tail = pen === "hang" ? [a1[0] + Math.sin(sw) * 2 * k, a1[1] + Math.cos(sw) * 1 * k] : P(8.5, -0.8);
    s += `<path d="M${n(a0[0])},${n(a0[1])} Q${n((a0[0] + a1[0]) / 2 + 2 * k)},${n(a0[1] + 4 * k)} ${n(a1[0])},${n(a1[1])} L${n(tail[0])},${n(tail[1])}" fill="none" stroke="${mix(M.plaster, M.board, 0.3)}" stroke-width="${n(px(k, 0.25, 1))}"/>`;
    if (pen === "hang") s += `<path d="${D(taperQ(tail, tip, 1.15 * k, 1.15 * k))}" fill="${M.candy}" stroke="${INK}" stroke-width="${n(px(k, 0.15, 0.8))}"/><path d="${D(taperQ(lerpP(tail, tip, 0.88), tip, 1.1 * k, 0.1 * k))}" fill="${mix(M.plaster, M.wood, 0.5)}"/>`;
    else s += `<path d="${D(taperQ(P(8.5, -0.8), P(24, -0.8), 1.1 * k, 1.1 * k))}" fill="${M.candy}" stroke="${INK}" stroke-width="${n(px(k, 0.15, 0.8))}"/>`;
  }
  const cs = P(-10, -4), ce = ear ? P(rc[0] - 7, rc[1] + 3) : P(-9, -14.2);
  const cord = ear ? cordPath(cs, ce, [P(-22, 3), P(rc[0] - 10, rc[1] + 14)], k, seed, 1.2) : cordPath(cs, ce, [P(-20, 3), P(-16, -10)], k, seed, 1.2);
  s += `<path d="${D(cord, false)}" fill="none" stroke="${INK}" stroke-width="${n(px(k, 0.7, 1.6))}" stroke-linecap="round"/><path d="${D(cord, false)}" fill="none" stroke="${blL}" stroke-width="${n(px(k, 0.3, 0.8))}" stroke-linecap="round"/>`;
  s += handset(P, k, rc[0], rc[1], ear ? (st.earAng ?? -72) : 0, bl, seed + 20);
  return s;
};
const lerpP = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const taperQ = (a, b, w0, w1) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l; return [[a[0] + nx * w0 / 2, a[1] + ny * w0 / 2], [b[0] + nx * w1 / 2, b[1] + ny * w1 / 2], [b[0] - nx * w1 / 2, b[1] - ny * w1 / 2], [a[0] - nx * w0 / 2, a[1] - ny * w0 / 2]]; };
PR.calendar = (x, y, k, st = {}) => {
  const P = mk(x, y, k), seed = st.seed ?? 151, ci = st.circle ?? -1;
  let s = `<path d="M${n(x - 3 * k)},${n(y + 3 * k)} L${n(x)},${n(y)} L${n(x + 3 * k)},${n(y + 3 * k)}" fill="none" stroke="${mix(M.paper, M.board, 0.5)}" stroke-width="${n(px(k, 0.25, 1))}"/><circle cx="${n(x)}" cy="${n(y)}" r="${n(px(k, 0.5, 1.5))}" fill="${M.board}"/>`;
  s += `<rect x="${n(x - 10 * k + 0.8 * k)}" y="${n(y + 3 * k + 0.8 * k)}" width="${n(20 * k)}" height="${n(30 * k)}" fill="${E.shadowPaper}" opacity=".3"/>`;
  s += shape(P.R(-10, 3, 10, 33), M.paper, seed, { ink: px(k, 0.25, 1.2), np: 2 });
  s += shape(P.R(-8.6, 4.4, 8.6, 14.4), mix(M.glass, M.paper, 0.35), seed + 1, { ink: px(k, 0.2, 1), np: 0, in: `<path d="${D(P.L([[-8.6, 11], [-3, 8.2], [1, 10], [5, 7.6], [8.6, 9.6], [8.6, 14.4], [-8.6, 14.4]]))}" fill="${mix(M.tree, M.paper, 0.35)}"/><circle cx="${n(P(4, 7)[0])}" cy="${n(P(4, 7)[1])}" r="${n(1.6 * k)}" fill="${M.red}" opacity=".85"/>` });
  s += shape(P.R(-8.6, 15.4, 8.6, 17.4), "red", seed + 2, { ink: px(k, 0.15, 0.8), np: 0 });
  for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) { const i = r * 7 + c, cx = -7.2 + c * 2.4, cy = 19.2 + r * 2.7;
    if (i >= 33) break;
    s += `<path d="M${n(P(cx - 0.6, cy)[0])},${n(P(0, cy)[1])} h${n(1.2 * k)}" stroke="${c === 0 ? M.red : mix(M.board, INK, 0.3)}" stroke-width="${n(px(k, 0.38, 0.9))}" stroke-linecap="round" opacity=".75"/>`; }
  if (ci >= 0) { const r = Math.floor(ci / 7), c = ci % 7, p = P(-7.2 + c * 2.4, 19.2 + r * 2.7 - 0.2); s += `<path d="${blobD(ell(p[0], p[1], 1.5 * k, 1.2 * k, seed + 5, 10, 0.1))}" fill="none" stroke="${M.red}" stroke-width="${n(px(k, 0.4, 1.4))}"/>`; }
  return s;
};
PR.pendant = (x, y, k, st = {}, t = 0) => {
  const lv = clamp(st.level ?? 1, 0, 1), seed = st.seed ?? 161, sw = (st.sway ?? 0) * Math.sin(t * 2.2) * Math.PI / 180, pull = clamp(st.pull ?? 0, 0, 1), P0 = mk(x, y, k);
  const P = (a, b) => { const c = Math.cos(sw), s0 = Math.sin(sw); return [x + (a * c - b * s0) * k, y + (a * s0 + b * c) * k]; }; P.L = (arr) => arr.map(([a, b]) => P(a, b)); P.R = (a0, b0, a1, b1) => P.L([[a0, b0], [a1, b0], [a1, b1], [a0, b1]]);
  let s = "";
  const sc = P(0, 36), shadeC = mix(mix(M.paper, M.wood, 0.35), E.pendant, lv * 0.7);
  if (lv > 0) { s += halo(sc[0], sc[1] + 10 * k, 120 * k, E.pendantPool, 0.2 * lv, seed); if (st.pool) s += LK.lightBlobs(sc[0], sc[1] + 170 * k, [160 * k, 100 * k, 55 * k], E.pendantPool, [0.1 * lv, 0.14 * lv, 0.2 * lv], seed, 0.3); }
  s += shape(P.R(-0.6, 0, 0.6, 24), mix(M.board, INK, 0.4), seed, { ink: px(k, 0.12, 0.8), np: 0 });
  s += shape(P.L([[-3, 22], [3, 22], [3.4, 27], [-3.4, 27]]), mix(M.board, INK, 0.3), seed + 1, { ink: px(k, 0.2, 1), np: 0 });
  s += shape(P.L([[-10, 27], [10, 27], [19, 51], [-19, 51]]), shadeC, seed + 2, { ink: px(k, 0.35, 1.5), np: 1, in: Array.from({ length: 9 }, (_, i) => { const a = -9 + i * 2.25; return `<path d="M${n(P(a, 27)[0])},${n(P(0, 27)[1])} L${n(P(a * 1.9, 51)[0])},${n(P(0, 51)[1])}" stroke="${mix(shadeC, M.board, 0.25)}" stroke-width="${n(px(k, 0.25, 0.8))}" opacity=".5"/>`; }).join("") + `<rect x="${n(P(-20, 0)[0])}" y="${n(P(0, 44)[1])}" width="${n(40 * k)}" height="${n(2 * k)}" fill="${M.red}" opacity=".45"/>` });
  const fr = mix(M.red, M.wood, 0.3);
  for (let i = 0; i < 20; i++) { const a = -18.2 + i * 1.92, b = P(a, 51), l = (5 + hash(seed + i) * 1.4) * k; s += `<path d="M${n(b[0])},${n(b[1])} l${n(jit(seed + i + 7, 0.25) * k)},${n(l)}" stroke="${fr}" stroke-width="${n(px(k, 0.4, 1))}" stroke-linecap="round"/><circle cx="${n(b[0] + jit(seed + i + 7, 0.25) * k)}" cy="${n(b[1] + l)}" r="${n(px(k, 0.35, 0.9))}" fill="${fr}"/>`; }
  s += `<ellipse cx="${n(sc[0] + 0 * k)}" cy="${n(P(0, 51)[1])}" rx="${n(9 * k)}" ry="${n(1.6 * k)}" fill="${mix(M.paper, E.pendant, lv)}" opacity="${n(0.4 + 0.5 * lv)}"/><circle cx="${n(P(0, 49)[0])}" cy="${n(P(0, 49)[1])}" r="${n(Math.max(1.5, 3 * k))}" fill="${mix(E.bulb, E.pendant, 0.3)}" opacity="${n(0.2 + 0.8 * lv)}"/>`;
  const pe = P(2, 78 + 6 * pull);
  s += `<path d="M${n(P(2, 49)[0])},${n(P(0, 49)[1])} L${n(pe[0])},${n(pe[1])}" stroke="${mix(M.paper, M.board, 0.4)}" stroke-width="${n(px(k, 0.25, 1))}"/><path d="${blobD(ell(pe[0], pe[1] + 1 * k, 0.8 * k, 1.4 * k, seed + 9, 8, 0.05))}" fill="${M.wood}" stroke="${INK}" stroke-width="${n(px(k, 0.15, 0.8))}"/>`;
  return s;
};
PR.bar = (x, y, k, st = {}) => {
  const rot = st.rot ?? (st.state === "lean" ? 78 : 0), seed = st.seed ?? 171, w = (st.face ?? 6) / 2, P = mk(x, y, k), c = mix(M.wood, M.board, 0.3);
  const body = P.L([[-60, -w], [60, -w * 0.97], [60, w * 0.97], [-60, w]]);
  let inn = ""; for (let i = 0; i < 9; i++) inn += line([P(-58 + i * 13 + jit(seed + i, 3), jit(seed + i + 4, w * 0.7)), P(-50 + i * 13 + jit(seed + i + 2, 3), jit(seed + i + 6, w * 0.7))], M.woodL, px(k, 0.22, 0.8), 0.35);
  inn += `<rect x="${n(P(-60, 0)[0])}" y="${n(P(0, -w)[1])}" width="${n(120 * k)}" height="${n(Math.max(1, 0.8 * k))}" fill="${M.woodT}" opacity=".5"/>` + `<path d="${blobD(ell(...P(18, 0.2), 3 * k, w * 0.5 * k, seed, 8, 0.1))}" fill="${M.woodL}" opacity=".5"/>`;
  let s = shape(body, c, seed, { ink: px(k, 0.35, 1.6), np: 2, in: inn });
  s += shape(P.R(57, -w, 60, w), mix(c, M.plaster, 0.25), seed + 2, { ink: px(k, 0.2, 1), np: 0 });
  return rot ? `<g transform="rotate(${n(rot)} ${n(x)} ${n(y)})">${s}</g>` : s;
};
PR.getabako = (x, y, k, st = {}) => {
  const P = mk(x, y, k), seed = st.seed ?? 181, wd = mix(M.wood, M.board, 0.15), pn = mix(M.wood, M.board, 0.4);
  let s = gnd(x, y, k, 50, 4, 0.5);
  s += shape(P.R(-43, -8, 43, 0), mix(M.board, INK, 0.3), seed, { ink: px(k, 0.3, 1.2), np: 0 });
  s += shape(P.R(-45, -105, 45, -8), wd, seed + 1, { ink: px(k, 0.45, 1.8), np: 2 });
  s += shape(P.R(-48, -109, 48, -105), mix(M.wood, M.plaster, 0.2), seed + 2, { ink: px(k, 0.3, 1.4), np: 1 });
  for (let i = 0; i < 2; i++) { const a = -42 + i * 43; s += shape(P.R(a, -100, a + 41, -12), pn, seed + 3 + i, { ink: px(k, 0.3, 1.3), np: 1, in: line([P(a + 4, -66), P(a + 37, -66)], M.woodT, px(k, 0.3, 0.8), 0.5) });
    for (let j = 0; j < 6; j++) s += `<rect x="${n(P(a + 6, 0)[0])}" y="${n(P(0, -94 + j * 3.4)[1])}" width="${n(29 * k)}" height="${n(1.5 * k)}" fill="${mix(M.board, INK, 0.5)}" opacity=".85"/>`;
    s += `<circle cx="${n(P(i ? a + 5 : a + 36, -56)[0])}" cy="${n(P(0, -56)[1])}" r="${n(px(k, 1.2, 1.6))}" fill="${M.pole}" stroke="${INK}" stroke-width="${n(px(k, 0.15, 0.7))}"/>`; }
  if (st.vase !== false) {
    s += shape(P.L([[-3, -109], [3, -109], [6, -118], [3.4, -128], [2.4, -134], [-2.4, -134], [-3.4, -128], [-6, -118]]).map((p) => [p[0] + 26 * k, p[1]]), mix(M.glass, M.board, 0.25), seed + 8, { ink: px(k, 0.25, 1.2), np: 1 });
    for (let i = 0; i < 4; i++) s += `<path d="M${n(P(26, -134)[0])},${n(P(0, -134)[1])} q${n(jit(seed + i, 7) * k)},${n(-14 * k)} ${n((i - 1.5) * 5 * k)},${n(-(26 + i * 4) * k)}" fill="none" stroke="${mix(M.tree, M.plaster, 0.3)}" stroke-width="${n(px(k, 0.5, 1))}"/><circle cx="${n(P(26 + (i - 1.5) * 5, -134 - (26 + i * 4))[0])}" cy="${n(P(0, -134 - (26 + i * 4))[1])}" r="${n(px(k, 1.3, 1.5))}" fill="${i % 2 ? M.pink : M.plaster}"/>`;
  }
  return s;
};
PR.milkBox = (x, y, k, st = {}) => {
  const P = mk(x, y, k), seed = st.seed ?? 191, pc = mix(M.plaster, M.wood, 0.12);
  let s = gnd(x, y, k, 13, 2, 0.4);
  s += shape(P.R(-11, -23, 11, 0), pc, seed, { ink: px(k, 0.4, 1.6), np: 2, in: line([P(-11, -13), P(11, -13)], M.plasterT, px(k, 0.3, 0.8), 0.5) });
  s += shape(P.L([[-12.5, -23], [12.5, -23], [11.5, -26], [-11.5, -26]]), mix(pc, M.wood, 0.3), seed + 1, { ink: px(k, 0.3, 1.3), np: 0 });
  s += shape(P.R(-5, -19, 5, -15), M.paper, seed + 2, { ink: px(k, 0.2, 1), np: 0 });
  s += shape(P.R(-1.6, -12.4, 1.6, -9.6), M.pole, seed + 3, { ink: px(k, 0.15, 0.8), np: 0 });
  return s;
};
PR.bicycle = (x, y, k, st = {}) => {
  const d = st.dir ?? 1, seed = st.seed ?? 201, P = (a, b) => [x + a * d * k, y + b * k], PL = (arr) => arr.map(([a, b]) => P(a, b)), tire = mix(M.board, INK, 0.55), fr = mix(M.board, M.tree, 0.35);
  const wheel = (cx, sd) => `<path d="${blobD(ell(...P(cx, -33), 33 * k, 33 * k, sd, 20, 0.008))}" fill="none" stroke="${tire}" stroke-width="${n(px(k, 3.6, 2))}"/><path d="${blobD(ell(...P(cx, -33), 30 * k, 30 * k, sd, 20, 0.008))}" fill="none" stroke="${M.pole}" stroke-width="${n(px(k, 0.6, 1))}"/>` + Array.from({ length: 10 }, (_, i) => { const a = i / 10 * Math.PI; return line([P(cx + Math.cos(a) * 30, -33 + Math.sin(a) * 30), P(cx - Math.cos(a) * 30, -33 - Math.sin(a) * 30)], M.pole, px(k, 0.2, 0.6), 0.7); }).join("") + `<circle cx="${n(P(cx, -33)[0])}" cy="${n(P(0, -33)[1])}" r="${n(px(k, 2, 1.5))}" fill="${M.pole}" stroke="${INK}" stroke-width="${n(px(k, 0.2, 0.8))}"/>`;
  let s = gnd(x, y, k, 62, 2.4, 0.42) + wheel(-50, seed) + wheel(50, seed + 1);
  const tube = (a, b, w = 2.4) => line([P(...a), P(...b)], fr, px(k, w, 2));
  s += tube([-50, -33], [-4, -26]) + tube([-4, -26], [-22, -84]) + tube([-50, -33], [-22, -80]) + tube([-4, -26], [38, -80], 2.8) + tube([50, -33], [38, -80]) + tube([-22, -84], [36, -82], 1.8);
  s += `<path d="${blobD(ell(...P(-4, -26), 7 * k, 7 * k, seed + 3, 10, 0.02))}" fill="${M.pole}" stroke="${INK}" stroke-width="${n(px(k, 0.3, 1))}"/>` + line([P(-4, -26), P(-10, -14)], M.board, px(k, 1.4, 1.4)) + `<rect x="${n(Math.min(P(-14, 0)[0], P(-6, 0)[0]))}" y="${n(P(0, -13)[1])}" width="${n(8 * k)}" height="${n(2 * k)}" fill="${M.board}"/>`;
  s += shape(PL([[-36, -62], [-8, -62], [-6, -59], [-36, -58]]), mix(M.board, INK, 0.4), seed + 4, { ink: px(k, 0.25, 1), np: 0 });
  s += shape(PL([[-36, -44], [-8, -38], [-12, -30], [-38, -36]]), fr, seed + 5, { ink: px(k, 0.2, 1), np: 0 });
  s += line([P(-22, -84), P(-22, -92)], M.pole, px(k, 1.4, 1.4)) + shape(PL([[-36, -94], [-12, -94], [-14, -90], [-36, -91]]), mix(M.board, INK, 0.45), seed + 6, { ink: px(k, 0.25, 1), np: 0 });
  s += line([P(38, -80), P(40, -100), P(31, -106)], M.pole, px(k, 1.5, 1.5)) + line([P(33, -106), P(27, -106)], M.board, px(k, 2.4, 2));
  const bk = PL([[44, -95], [80, -95], [78, -73], [48, -73]]);
  s += shape(bk, mix(M.pole, INK, 0.3), seed + 7, { ink: px(k, 0.3, 1.2), np: 0, in: Array.from({ length: 7 }, (_, i) => line([P(44 + i * 5.5, -95), P(48 + i * 5, -73)], M.board, px(k, 0.25, 0.8), 0.8)).join("") + line([P(46, -84), P(79, -84)], M.board, px(k, 0.25, 0.8), 0.8), alpha: 0.7 });
  return s;
};
PR.sandals = (x, y, k, st = {}) => {
  const sq = st.sq ?? 0.5, seed = st.seed ?? 211, rot = (st.rot ?? 0) * Math.PI / 180, sole = mix(M.wood, M.plaster, 0.25);
  let s = "";
  [[-9, 0.8, -0.2], [10, -0.8, 0.12]].forEach(([a, b, r], i) => {
    const cx = x + a * k, cy = y + b * k * sq, ar = rot + r, sh = [[-4.3, -12], [-2.6, -12.8], [2.6, -12.8], [4.3, -12], [4.5, -4], [3.4, 6], [2.4, 11.5], [-2.4, 11.5], [-3.6, 6], [-4.5, -4]].map(([u, v]) => [cx + (u * Math.cos(ar) - v * Math.sin(ar)) * k, cy + (u * Math.sin(ar) + v * Math.cos(ar)) * k * sq]);
    const ft = (u, v) => [cx + (u * Math.cos(ar) - v * Math.sin(ar)) * k, cy + (u * Math.sin(ar) + v * Math.cos(ar)) * k * sq - 0.8 * k * sq];
    s += `<path d="${blobD(sh.map(([px_, py]) => [px_ + 0.3 * k, py + 0.3 * k * sq]))}" fill="${E.shadowGround}" opacity=".45"/>` + shape(sh, mix(sole, M.board, 0.15), seed + i, { raw: true, smooth: true, ink: px(k, 0.3, 1.2), np: 1 });
    s += `<path d="${D([ft(0, -8), ft(-4, -1), ft(0, -8), ft(4, -1)], false)}" fill="none" stroke="${M.red}" stroke-width="${n(px(k, 1.1, 1.8))}" stroke-linecap="round"/><path d="${D([ft(0, -8), ft(-4.1, -1), ft(-4, 0.6), ft(0, -6), ft(4, 0.6), ft(4.1, -1)], false)}" fill="${M.red}" stroke="${INK}" stroke-width="${n(px(k, 0.15, 0.8))}" opacity=".95"/>`;
  });
  return s;
};
PR.umbrellas = (x, y, k, st = {}) => {
  const nn = clamp(st.n ?? 3, 1, 3), lean = st.lean ?? 7, d = st.dir ?? 1, seed = st.seed ?? 221, cols = [mix(M.board, INK, 0.3), mix(M.red, M.board, 0.3), mix(M.tree, M.board, 0.2)];
  let s = gnd(x, y, k, 14, 2, 0.4);
  for (let i = 0; i < nn; i++) {
    const a = (lean + (i - 1) * 6.5 - 2) * d * Math.PI / 180, bx = x + (i - 1) * 4.5 * k * d, P = (u, v) => [bx + (u * Math.cos(a) + v * Math.sin(a)) * k, y + (-u * 0 + v * Math.cos(a) - u * Math.sin(a) * 0) * k];
    const Pa = (u, v) => [bx + (u * Math.cos(a) - v * Math.sin(a)) * k, y + (u * Math.sin(a) + v * Math.cos(a)) * k];
    const can = [[-0.8, 0], [0.8, 0], [3.8, -22], [4.8, -48], [3.4, -78], [0.4, -86], [-0.4, -86], [-3.4, -78], [-4.8, -48], [-3.8, -22]];
    s += shape(can.map(([u, v]) => Pa(u, v)), cols[i], seed + i, { ink: px(k, 0.28, 1.2), np: 2, in: [-30, -50, -68].map((v) => `<path d="M${n(Pa(-4, v)[0])},${n(Pa(-4, v)[1])} L${n(Pa(4, v + 2)[0])},${n(Pa(4, v + 2)[1])}" stroke="${mix(cols[i], INK, 0.4)}" stroke-width="${n(px(k, 0.6, 1))}" opacity=".5"/>`).join("") });
    s += line([Pa(0, -84), Pa(0, -92)], M.pole, px(k, 0.5, 1)) + `<path d="${D([Pa(0, -92), Pa(0, -101), Pa(-d * -5, -106), Pa(d * 6, -102)], false)}" fill="none" stroke="${mix(M.wood, M.plaster, 0.25)}" stroke-width="${n(px(k, 2.2, 1.8))}" stroke-linecap="round" stroke-linejoin="round"/>`;
    s += line([Pa(0, -1), Pa(0, 3)], M.pole, px(k, 0.5, 1));
  }
  return s;
};

// ---------------------------------------------------------------- the dagashi shop front
PR.dagashi = (x, y, k, st = {}) => {
  const P = mk(x, y, k), seed = st.seed ?? 231, lit = clamp(st.lit ?? 0.7, 0, 1), sh = clamp(st.shutter ?? 0.5, 0, 1), inside = mix(mix(M.board, INK, 0.45), E.window, lit * 0.38);
  let s = gnd(x, y, k, 270, 5, 0.45);
  const sdd = st.side ?? 1, yw = (((st.yaw ?? 90) % 180) + 180) % 180;
  if (st.yaw != null && (yw <= 35 || yw >= 145)) {   // seen along the road: a 250 cm deep side wall + roof
    const f = (a, b) => P(sdd * a, b), dx = 250 * 0.2, dy = -250 * 0.05;
    s += shape([f(250, -218), f(250 + dx, -218 + dy), f(250 + dx, dy), f(250, 0)], mix(M.plaster, INK, 0.35), seed + 60, { raw: true, ink: px(k, 0.45, 2), np: 3 });
    s += shape([f(250, -90), f(250 + dx, -90 + dy), f(250 + dx, dy), f(250, 0)], mix(M.board, INK, 0.3), seed + 61, { raw: true, ink: px(k, 0.35, 1.5), np: 1 });
    s += shape([f(270, -218), f(250 + dx + 12, -218 + dy), f(250 + dx + 4, -262 + dy), f(258, -250)], mix(M.roof, INK, 0.25), seed + 62, { raw: true, ink: px(k, 0.45, 2), np: 2 });
  }
  s += shape(P.R(-250, -90, 250, 0), "board", seed, { ink: px(k, 0.45, 2), np: 3, in: Array.from({ length: 25 }, (_, i) => line([P(-250 + i * 20, 0), P(-250 + i * 20, -90)], M.boardL, px(k, 0.5, 0.8), 0.4)).join("") });
  s += shape(P.R(-250, -218, 250, -90), "plaster", seed + 1, { ink: px(k, 0.45, 2), np: 3 });
  s += shape(P.R(-190, -190, 130, 0), inside, seed + 2, { ink: px(k, 0.5, 2), np: 0 });
  // shelves + jars
  let sh0 = ""; for (const b of [-60, -105, -150]) { sh0 += `<rect x="${n(P(-190, 0)[0])}" y="${n(P(0, b)[1])}" width="${n(320 * k)}" height="${n(3 * k)}" fill="${M.wood}"/>`;
    for (let i = 0; i < 9; i++) { const a = -184 + i * 34.5 + jit(seed + b + i, 3), c0 = [M.candy, M.glass, M.red, M.pink, M.plaster][(i + Math.abs(b / 15 | 0)) % 5], hh = 17 + (i % 3) * 3;
      sh0 += `<path d="${D(P.L([[a, b], [a + 14, b], [a + 14, b - hh], [a, b - hh]]))}" fill="${mix(c0, E.window, lit * 0.35)}" stroke="${INK}" stroke-width="${n(px(k, 0.25, 0.9))}" opacity="${n(0.55 + 0.4 * lit)}"/><rect x="${n(P(a - 0.5, 0)[0])}" y="${n(P(0, b - hh - 2)[1])}" width="${n(15 * k)}" height="${n(2 * k)}" fill="${i % 2 ? M.red : M.candy}"/>`; } }
  s += `<g>${sh0}</g>`;
  // counter + jars on it
  s += shape(P.R(-195, -78, 135, -70), "wood", seed + 3, { ink: px(k, 0.4, 1.6), np: 1 }) + shape(P.R(-190, -70, 130, -58), mix(M.wood, M.board, 0.45), seed + 4, { ink: px(k, 0.3, 1.2), np: 0 });
  for (let i = 0; i < (st.jars ?? 4); i++) { const a = -165 + i * 70, c0 = [M.candy, M.red, M.pink, M.glass][i % 4];
    s += shape(P.L([[a, -78], [a + 24, -78], [a + 26, -88], [a + 26, -110], [a - 2, -110], [a - 2, -88]]), mix(c0, E.window, lit * 0.2), seed + 20 + i, { ink: px(k, 0.35, 1.4), np: 1, in: Array.from({ length: 6 }, (_, j) => `<circle cx="${n(P(a + 3 + (j % 3) * 8, -84 - Math.floor(j / 3) * 9)[0])}" cy="${n(P(0, -84 - Math.floor(j / 3) * 9)[1])}" r="${n(2.6 * k)}" fill="${mix(M.candy, M.plaster, (j % 2) * 0.3)}"/>`).join("") + `<rect x="${n(P(a, 0)[0])}" y="${n(P(0, -108)[1])}" width="${n(4 * k)}" height="${n(26 * k)}" fill="#fff" opacity=".25"/>` }) + shape(P.R(a - 3, -116, a + 27, -110), i % 2 ? "red" : "candy", seed + 30 + i, { ink: px(k, 0.25, 1.1), np: 0 }); }
  if (lit > 0) s += halo(P(-30, -100)[0], P(0, -100)[1], 150 * k, E.window, 0.12 * lit, seed);
  // shutter
  if (sh > 0.01) { const bt = -190 + sh * 190, sc = mix(M.pole, M.board, 0.25);
    let ci = ""; for (let i = 0; i < 53; i++) ci += `<rect x="${n(P(-192 + i * 6.2, 0)[0])}" y="${n(P(0, -190)[1])}" width="${n(3.1 * k)}" height="${n((bt + 190) * k)}" fill="${i % 2 ? M.poleT : mix(M.pole, M.plaster, 0.1)}" opacity=".75"/>`;
    s += shape(P.R(-194, -190, 134, bt), sc, seed + 40, { ink: px(k, 0.4, 1.6), np: 2, in: ci }) + shape(P.R(-196, bt - 0.5, 136, bt + 5), mix(M.pole, INK, 0.45), seed + 41, { ink: px(k, 0.4, 1.6), np: 0 });
    s += shape(P.R(-170, bt - 8, -150, bt - 3), mix(M.board, INK, 0.3), seed + 42, { ink: px(k, 0.2, 1), np: 0 }); }
  s += shape(P.L([[-270, -218], [270, -218], [258, -250], [-258, -250]]), "roof", seed + 5, { ink: px(k, 0.5, 2), np: 3, in: Array.from({ length: 36 }, (_, i) => line([P(-258 + i * 14.4, -219), P(-258 + i * 14.4 + (i - 18) * 0.4, -249)], M.roofL, px(k, 0.5, 0.9), 0.5)).join("") });
  s += shape(P.L([[-258, -250], [258, -250], [250, -262], [-250, -262]]), mix(M.roof, M.board, 0.3), seed + 6, { ink: px(k, 0.4, 1.6), np: 1 });
  s += shape(P.R(-60, -214, 60, -194), M.paper, seed + 7, { ink: px(k, 0.3, 1.4), np: 1, in: `<rect x="${n(P(-56, 0)[0])}" y="${n(P(0, -210)[1])}" width="${n(112 * k)}" height="${n(12 * k)}" fill="none" stroke="${M.red}" stroke-width="${n(px(k, 1, 1.4))}" opacity=".8"/>` });
  if (st.bench !== false) {
    s += shape(P.R(150, -42, 238, -37), "wood", seed + 8, { ink: px(k, 0.35, 1.4), np: 1 });
    for (const a of [156, 228]) s += shape(P.R(a - 2, -37, a + 3, 0), mix(M.wood, M.board, 0.35), seed + 9, { ink: px(k, 0.25, 1), np: 0 });
    s += shape(P.L([[168, -42], [180, -42], [181, -58], [167, -58]]), mix(M.glass, M.board, 0.3), seed + 10, { ink: px(k, 0.25, 1.2), np: 0 }) + shape(P.L([[196, -42], [212, -42], [211, -54], [197, -54]]), mix(M.candy, M.board, 0.1), seed + 11, { ink: px(k, 0.25, 1.2), np: 0 });
  }
  return s;
};

export const prop = (kind, x, y, k, st = {}, t = 0) => {
  if (!PR[kind]) throw new Error(`kuchi props: no kind "${kind}" (have: ${Object.keys(PR).join(", ")})`);
  const k0 = K; K = k; try { return PR[kind](x, y, k, st, t); } finally { K = k0; }
};
export const PROP_KINDS = Object.keys(PR);
