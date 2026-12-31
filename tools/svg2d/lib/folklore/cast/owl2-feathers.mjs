// La Lechuza (new version): THE PAINTER'S KIT for her feathers, quills, legs, claws, socks (A1, 22 Dec 2026). Truth: lechuza-sheet, crop-I1-her, crop-I8-her.
// ============================== USAGE ==============================
//   import { kit } from "./owl2-feathers.mjs";    every frame: LZ.resetIds(); LZ.mood(...) FIRST
//   const F = kit({ k, t, seed, rim, rim2, wind });     ONE kit per creature / picture and frame: all its feathers share a few seeded shapes (<use>), about 100 bytes a feather
//   svg = `${F.patch(...)}${F.row(...)}...${F.defs()}`      F.defs() ONCE per kit, last (it holds the shapes; without it nothing shows)
//     k = px per hh of hers (ink, streaks and scales follow it; in a 3x close-up give 3x the k)    t s: wind in the loose feathers    wind 0..1.5 (1)
//     flat = a colour: everything as one flat silhouette (shadow)    rim, rim2 = { side: -1 | 1 (screen), col, a }: a thin line along the outer feathers of that side (cyan E.moonRim, amber E.rim)
//   A feather's root is (x, y); ang = where it points, deg on screen (0 right, 90 DOWN, 180 left). len, w (HALF width) px.
//   KINDS  scale (small breast / hood feather; fleck = with a gold tip)  covert (gold tip, dark bar, one gold spot)  plain (the same without gold)  primary (long, frayed tip, gold blotches; long = the same, all dark)  broken (snapped tip)  tuft (downy)
//   F.feather(kind, { x, y, ang, len, w, seed, tone -1 (dark) .. 1 (light), rim: 0 | 1 | 2, op })
//   F.row(points, { kind | (q, i) => kind, n, len: px | (q) => px, w: half width as a share of the spacing (0.72), ang: deg | (q) => deg (default 90), from: "mid" | "left" | "right" (who lies on top: mid = the middle ones),
//          tone, jit 1, stag 0 (share of len the roots are staggered by, so the tips don't line up; patch: .13), loose 0.25 (share that the wind lifts), lift 0..1 (feathers on end), rimA, rimB (the first / the last feather carries the rim), seed })
//        points = a curve [[x, y], ...]; q runs 0..1 along it
//   F.patch(A, B, rows, o): THE way to paint a wing, a back, a breast, a tail. A = the outer edge, B = the inner edge, both curves from the ROOT end to the TIP end ([[x, y], ...]).
//        rows = [{ s 0..1 (where on A-B the row's roots sit), kind, n, len px, bow (the row's middle hangs lower by that share), sB (s at the B end, when the row runs askew) , q0, q1, ...any row field }], root end first; painted tip end first.
//        Feathers follow the flow (A -> its end). o = { fill (false = no dark ground), ground (colour), g1 .8 (how far down the ground goes), streaks n (a smooth dark shoulder instead of a bare one), leadA | leadB: 1 | 2 (rim light along that edge, from the root to leadTo .42), tone, rimA, rimB, seed, lift, splay deg (they fan out) }      F.at(A, B, s, q) -> [x, y, ang] on the patch
//   F.field(outline, { ang: deg | (x, y) => deg, len, w, kind, gap, tone, seed, lift: (x, y) => 0..1, off: (x, y) => [dx, dy], ground }) = any closed outline filled with overlapping rows that run with `ang`
//   F.bald(x, y, len, w, ang, seed)       a torn pale patch, jagged at its end            F.lining(A, B, o)  the dark inside of a wing
//   F.spine([[x, y], ...], w, seed)      the bare strip with the back bones (she is turned away)
//   F.quill(x, y, ang, len, { bend, w })  a long pale quill, root at x, y
//   F.leg({ hip: [x, y], foot: [x, y] (the ankle), bend: 1 | -1 (screen side of the joint that bends the wrong way), joint: [x, y] (place it yourself), w 1, far, owner: "owl.L", rim }) -> { svg, joint }     two joints, scaly rings; the hip end is open: feathers go over it
//   F.claw({ x, y (ankle), k, side: 1 | -1 (long toe to screen left | right), grip 0..1 (flat -> curled over an edge), spread 1, rot deg, far }) -> { svg, front, at: { toes, tips } }     four toes, four black talons; svg = everything
//   F.sock(i 0..4, x, y (where its string is tied), { len (string px), swing deg, k, dir: 1 | -1 }) ; F.rattle(x, y, { len, swing, k })      chain() of life.mjs or owl2's sockSwing() gives the swing
//   Also exported: along(P, s) -> [x, y, ang] on a curve; bez(points) = sample(); jag(points, ...) a feathery edge path; D
// Pure functions of their numbers.
import * as LZ from "../../legend-lz-look.mjs";
import { path, sample, tubePts, f1 } from "./kun-hands.mjs";
import { logLeg } from "../../limbs.mjs";
const { M, E, hash, clamp, lerp, mix } = LZ;
export const D = Math.PI / 180;
const f2 = (v) => { const q = Math.round(v * 100) / 100; return Object.is(q, -0) ? "0" : q.toString().replace(/^(-?)0\./, "$1."); };
const fn = (v, ...a) => typeof v === "function" ? v(...a) : v;
export const bez = (P, st = 6) => sample(P, st);
// a point on a curve at share s of its length (beyond 0..1 it runs straight on)
const LEN = new WeakMap();
const smoothOf = (P) => { let c = LEN.get(P); if (c) return c; const C = P.length > 2 ? sample(P, 7) : P, L = [0]; for (let i = 1; i < C.length; i++) L.push(L[i - 1] + Math.hypot(C[i][0] - C[i - 1][0], C[i][1] - C[i - 1][1])); c = { C, L }; LEN.set(P, c); return c; };
export function along(P, s) {
  const { C, L } = smoothOf(P), T = L[L.length - 1] || 1, d = s * T; let i = 1; while (i < C.length - 1 && L[i] < d) i++;
  const a = C[i - 1], b = C[i], l = L[i] - L[i - 1] || 1, u = (d - L[i - 1]) / l;
  return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, Math.atan2(b[1] - a[1], b[0] - a[0]) / D];
}
const poly = (P) => "M" + P.map((p) => f1(p[0]) + " " + f1(p[1])).join("L") + "Z";
const line = (P) => path(P, false);
export function jag(P, amp, n, seed) { const out = []; for (let i = 0; i <= n; i++) { const [x, y, a] = along(P, i / n), h = (i % 2 ? 1 : -.4) * amp * (.6 + .8 * hash(seed + i, 3)); out.push([x - Math.sin(a * D) * h, y + Math.cos(a * D) * h, 1]); } return out; }

// whole pixels are enough for big shapes that never change their form (a third lighter)
const whole = (s) => s.replace(/ d="[^"]+"/g, (d) => d.replace(/(-?)(\d*\.\d+)/g, (_, m, v) => m + Math.round(+v)));
// ---------- one feather, drawn hanging down: root 0,0, tip 0,L, half width W
function drawFeather(kind, v, L, W, lw, C) {
  const j = (i, a = 1) => (hash(v * 7.3 + i, 11.7) - .5) * 2 * a, ln = (P, w, c, o = 1) => `<path d="${line(P)}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linecap="round"${o < 1 ? ` opacity="${o}"` : ""}/>`;
  const S = (d, c, o = 1) => `<path d="${d}" fill="${c}"${o < 1 ? ` opacity="${o}"` : ""}/>`;
  const thin = Math.max(1, lw * .42);
  let O, inner = "", rimP;
  if (kind === "scale" || kind === "fleck") {
    O = [[0, 0, 1], [W * .8, L * .22], [W, L * .5], [W * .58, L * .83], [W * j(1, .18), L, 1], [-W * .6, L * .82], [-W, L * .48], [-W * .8, L * .2]];
    if (kind === "fleck") inner = S(path([[W * .62, L * .84], [0, L * .97], [-W * .6, L * .82], [-W * .2, L * .7], [W * .3, L * .78]]), C.g);
    inner += ln([[W * .05, L * .3], [j(2, .1) * W, L * .8]], thin, E.ink, .75) + ln([[W * .42, L * .5], [W * .3, L * .76]], thin * .8, E.ink, .5) + ln([[-W * .45, L * .46], [-W * .32, L * .74]], thin * .8, C.l, .55);
    rimP = [[-W * .84, L * .3], [-W * .84, L * .58], [-W * .52, L * .82], [-W * .06, L * .95]];
  } else if (kind === "tuft") {
    O = [[0, 0, 1], [W * .7, L * .3], [W * .9, L * .72, 1], [W * .45, L * .66], [W * .3, L * .96, 1], [0, L * .74], [-W * .3, L, 1], [-W * .45, L * .64], [-W, L * .78, 1], [-W * .7, L * .28]];
    inner = ln([[0, L * .2], [0, L * .7]], thin, C.dn, .8) + ln([[W * .3, L * .4], [W * .55, L * .64]], thin * .8, C.dn, .6);
  } else if (kind === "primary" || kind === "broken" || kind === "long") {
    const br = kind === "broken", ta = j(1, .3);
    O = br ? [[0, 0, 1], [W * .8, L * .12], [W, L * .5], [W * .9, L * .74, 1], [W * .5, L * .68, 1], [W * .3, L * .82, 1], [-W * .1, L * .7, 1], [-W * .5, L * .8, 1], [-W * .95, L * .66, 1], [-W, L * .4], [-W * .75, L * .1]]
      : [[0, 0, 1], [W * .72, L * .1], [W, L * .45], [W * .96, L * .68], [W * .62, L * .85, 1], [W * .54, L * .82, 1], [W * (.1 + ta * .6), L, 1], [-W * .28, L * .87], [-W * .82, L * .7], [-W, L * .45], [-W * .7, L * .1]];
    const y0 = L * (.6 + j(3, .06)), g = (yy, h, a, b) => S(path([[W * a, yy, 1], [W * lerp(a, b, .5), yy - h * .25], [W * b, yy + h * .2, 1], [W * b * .96, yy + h], [W * lerp(a, b, .45), yy + h * .72], [W * a * .96, yy + h * .9]]), C.g);
    if (kind === "long") inner += ""; else if (v === 0) inner += g(y0, L * .06, -.93, -.1) + g(y0 + L * .1, L * .05, .06, .9) + (br ? "" : g(y0 + L * .17, L * .07, -.72, .12));
    else if (v === 1) inner += g(y0 + L * .1, L * .06, -.86, .2);
    inner += ln([[0, L * .04], [W * .06, L * .5], [W * ta * .4, L * (br ? .66 : .9)]], thin * 1.2, E.ink, .85)
      + ln([[W * .5, L * (.3 + j(5, .08))], [W * .55, L * (.55 + j(6, .06))]], thin, E.ink, .6) + ln([[-W * .5, L * (.24 + j(7, .08))], [-W * .56, L * (.5 + j(8, .06))]], thin, C.l, .7) + ln([[W * .82, L * .5], [W * .5, L * .58]], thin, E.ink, .8);
    rimP = [[-W * .7, L * .14], [-W * .82, L * .42], [-W * .78, L * .64]];
  } else {   // covert, plain
    O = [[0, 0, 1], [W * .6, L * .12], [W * .96, L * .42], [W, L * .7], [W * .7, L * .91], [W * j(1, .2), L * 1.0], [-W * .7, L * .9], [-W, L * .68], [-W * .96, L * .4], [-W * .6, L * .12]];
    if (v % 3 === 1) O.splice(4, 1, [W * .8, L * .84, 1], [W * .56, L * .82, 1], [W * .5, L * .95]);   // a split vane
    if (kind === "covert") {
      const h = j(2, .03);
      inner += S(path([[W * .97, L * (.66 + h), 1], [W * .95, L * .76], [W * .67, L * .895], [W * j(1, .2), L * .985], [-W * .67, L * .885], [-W * .95, L * .76], [-W * .97, L * (.64 - h), 1], [-W * .62, L * (.77 + h)], [-W * .1, L * (.845 + h)], [W * .56, L * (.78 - h)]]), C.g)
        + S(path([[-W * .86, L * .78], [-W * .6, L * .885], [W * j(1, .2), L * .985], [W * .3, L * .955], [-W * .1, L * .93], [-W * .5, L * .85]]), C.gd, .75)
        + (v === 2 ? S(path([[W * .5, L * .82], [W * .3, L * .9], [W * .12, L * .84], [W * .3, L * .8]]), C.d) + S(path([[-W * .3, L * .88], [-W * .42, L * .915], [-W * .52, L * .87]]), C.d) : S(path([[W * .24, L * .905], [W * .1, L * .955], [-W * .06, L * .915], [W * .08, L * .87]]), C.d))
        + (v === 3 ? "" : v === 2 ? S(path([[W * .52, L * .62], [W * .3, L * .7], [W * .16, L * .6], [W * .36, L * .56]]), C.g) + S(path([[-W * .3, L * .66], [-W * .46, L * .71], [-W * .56, L * .64], [-W * .4, L * .61]]), C.gd)
          : S(path([[W * .26, L * (.64 + h)], [W * .02, L * (.7 + h)], [-W * .25, L * (.635 + h)], [-W * .02, L * (.58 + h)]]), C.g));
    }
    inner = S(path([[0, 0, 1], [W * .6, L * .12], [W * .95, L * .4, 1], [W * .5, L * .5], [W * .3, L * .4], [0, L * .54], [-W * .45, L * .4], [-W * .95, L * .44, 1], [-W * .6, L * .12]]), C.d, .75) + inner
      + ln([[W * .52, L * .32], [W * .6, L * .6]], thin, E.ink, .7) + ln([[-W * .5, L * .34], [-W * .56, L * .58]], thin, C.l, .65) + (kind === "plain" ? ln([[0, L * .3], [W * .04, L * .9]], thin * 1.1, E.ink, .8) : ln([[0, L * .2], [0, L * .54]], thin, E.ink, .7));
    rimP = [[-W * .8, L * .22], [-W * .9, L * .5], [-W * .84, L * .72], [-W * .5, L * .9]];
  }
  const d = path(O);
  return { svg: `<path d="${d}" fill="currentColor"/>${inner}<path d="${d}" fill="none" stroke="${E.ink}" stroke-width="${f1(lw)}" stroke-linejoin="round"/>`, rim: rimP };
}

const SOCKPAT = ["bands", "dots", "zig", "check", "dots2"];
export function kit({ k = 300, t = 0, seed = 1, rim = null, rim2 = null, wind = 1, flat = null } = {}) {
  const reg = new Map(); let defStr = "";
  const LW = Math.max(2.4, .0165 * k), C = { g: M.gold, gd: M.goldD, d: M.featD, l: M.featL, dn: M.downD };
  const toneCol = (v) => { const q = Math.round(clamp(v, -1.5, 1) * 5) / 5; return q < 0 ? mix(M.feat, M.featD, Math.min(1, -q)) : mix(M.feat, M.featL, q * .8); };
  // the shared shape: size class in steps of 1.42 so the ink keeps its weight
  function def(kind, v, len, W, rs) {
    const st = Math.round(Math.log(len) / Math.log(1.42)), L = 1.42 ** st, ra = Math.max(.07, Math.round(W / len * 11) / 11), key = `${kind}|${v}|${st}|${ra}|${rs}`;
    let e = reg.get(key);
    if (!e) {
      const lw = Math.min(LW, Math.max(1.6, L * ra * .2)), f = drawFeather(kind, v, L, L * ra, lw, C), id = LZ.uid("f");
      if (flat) { defStr += f.svg.replace("<path", `<path id="${id}"`).replace(/\/>.*/s, "/>"); e = { id, L, ra }; reg.set(key, e); return e; }
      if (rs) { const r = rs === 1 ? rim : rim2; let P = f.rim; if (P) { const o = def(kind, v, len, W, 0);
        defStr += `<g id="${id}"><use href="#${o.id}"/><path d="${line(P.map(([x, y]) => [-x, y]))}" fill="none" stroke="${r.col ?? E.moonRim}" stroke-width="${f1(Math.max(1.6, lw * .95))}" stroke-linecap="round" opacity="${r.a ?? 1}"/></g>`; e = { id, L, ra }; reg.set(key, e); return e; } }
      defStr += `<g id="${id}">${L > 90 ? whole(f.svg) : f.svg}</g>`; e = { id, L, ra }; reg.set(key, e);
    }
    return e;
  }
  // rs: 0 none, 1 rim, 2 rim2. The rim line lies on the feather's outer vane: `out` = the screen side it faces
  function feather(kind, { x, y, ang = 90, len = 100, w = len * .22, seed: sd = 1, tone = 0, rim: rs = 0, op = 1, mat = null } = {}) {
    if (flat || (rs && !(rs === 1 ? rim : rim2))) rs = 0;
    const v = kind === "scale" || kind === "tuft" ? Math.floor(hash(sd, seed) * 2) : Math.floor(hash(sd, seed) * (kind === "broken" || kind === "plain" || kind === "long" ? 2 : 4)), e = def(kind, v, len, w, rs), sy = len / e.L, sx = w / (e.L * e.ra);
    const col = flat ? flat : kind === "tuft" ? mix(M.down, M.downD, clamp(-tone)) : toneCol(tone + (hash(sd, 5) - .5) * .3);
    // the shape hangs (90 deg); its rim lies on local +x: mirrored when the outside is on the other side
    let mx = hash(sd, 9) < .5 ? -1 : 1; if (rs) { const r = rs === 1 ? rim : rim2; mx = Math.sin(ang * D) >= 0 ? r.side : -r.side; }
    const tf = mat ? `matrix(${mat.map((q, i) => f2(i < 2 ? q * w * mx / (e.L * e.ra) : i < 4 ? q * sy : q)).join(" ")})` : `translate(${f1(x)} ${f1(y)})rotate(${f1(ang - 90)})scale(${f2(sx * mx)} ${f2(sy)})`;
    return `<use href="#${e.id}" transform="${tf}" color="${col}"${op < 1 ? ` opacity="${f2(op)}"` : ""}/>`;
  }
  const gust = (sd) => wind * (Math.sin(t * 2.1 + sd * 6.3) * .6 + Math.sin(t * 5.3 + sd * 11) * .4);
  function row(P, o = {}) {
    const N = Math.max(1, Math.round(o.n ?? 8)), T = smoothOf(P).L.at(-1), sp = T / Math.max(1, N - 1), J = o.jit ?? 1, sd0 = (o.seed ?? 1) * 31.7, from = o.from ?? "mid";
    const idx = [...Array(N).keys()]; if (from === "right") idx.reverse(); if (from === "mid") idx.sort((a, b) => Math.abs(b - (N - 1) / 2) - Math.abs(a - (N - 1) / 2) || a - b);
    if (from === "ends") idx.sort((a, b) => Math.abs(a - (N - 1) / 2) - Math.abs(b - (N - 1) / 2) || a - b);
    return idx.map((i) => {
      const q = N > 1 ? i / (N - 1) : .5, sd = sd0 + i * 1.37, h = (a) => hash(sd, a) - .5, p = along(P, clamp(q + h(1) * .25 * J / N)), len = fn(o.len ?? 100, q) * (1 + h(2) * .18 * J);
      const loose = hash(sd, 4) < (o.loose ?? .25), kind = fn(o.kind ?? "covert", q, i), lift = fn(o.lift ?? 0, q) || 0, flip = q < .5 ? 1 : -1;
      const sg = (h(10) * 2) * (o.stag ?? 0) * len, ang = fn(o.ang ?? 90, q) + h(3) * 7 * J + (loose ? gust(hash(sd, 6)) * 4.5 : 0) + lift * (h(8) * 34 + flip * 9);
      const W = Math.min(len * .42, (o.wpx ? fn(o.wpx, q) : sp * (o.w ?? .72)) * (1 + h(7) * .14 * J));
      const rs = i === 0 && o.rimA ? o.rimA : i === N - 1 && o.rimB ? o.rimB : 0;
      return feather(kind, { x: p[0] + Math.cos(ang * D) * sg, y: p[1] + Math.sin(ang * D) * sg, ang, len: len * (1 + lift * .06), w: W, seed: sd, tone: fn(o.tone ?? 0, q), rim: rs });
    }).join("");
  }
  function at(A, B, s, q) { const a = along(A, s), b = along(B, s), da = ((b[2] - a[2] + 540) % 360) - 180; return [lerp(a[0], b[0], q), lerp(a[1], b[1], q), a[2] + da * q]; }
  const outline = (A, B) => [...smoothOf(A).C, ...[...smoothOf(B).C].reverse()];
  const cut = (P, a, b, n = 7) => [...Array(n).keys()].map((i) => along(P, lerp(a, b, i / (n - 1))).slice(0, 2));
  function patch(A, B, rows, o = {}) {
    const g1 = o.g1 ?? .8, GO = [...cut(A, 0, g1), ...cut(B, 0, g1).reverse()], gd = path(GO.map((p, i) => (i === 6 || i === 7 || i === 13 || i === 0 ? [...p, o.round && (i === 0 || i === 13) ? 0 : 1] : p)));
    let s = o.fill === false ? "" : `<path d="${gd}" fill="${flat ?? o.ground ?? mix(M.featD, E.ink, .25)}"${flat ? "" : ` stroke="${E.ink}" stroke-width="${f1(LW * 1.1)}" stroke-linejoin="round"`}/>`;
    // the smooth shoulder of a raised wing: dark, a few streaks, the light runs along its bone
    if (o.streaks && !flat) for (let i = 0; i < o.streaks; i++) { const q = (i + .6 + (hash(i, 61) - .5) * .5) / o.streaks, s0 = .03 + .05 * hash(i, 62), s1 = s0 + .13 + .16 * hash(i, 63), P = [s0, (s0 + s1) / 2, s1].map((v) => at(A, B, v, q)); s += `<path d="${line(P)}" fill="none" stroke="${i % 3 === 1 ? M.featL : E.ink}" stroke-width="${f1(LW * .6)}" stroke-linecap="round" opacity=".75"/>`; }
    const after = []; for (const [P, rs, m] of [[A, o.leadA, 1], [B, o.leadB, -1]]) { const R = rs === 1 ? rim : rs === 2 ? rim2 : null; if (R && !flat) { const to = o.leadTo ?? .42, N = 18, C1 = [...Array(N + 1).keys()].map((i) => { const [x, y, a] = along(P, i / N * to), g = a * D, d = LW * (1.25 + .35 * hash(i, 64)) * m; return [x + Math.sin(g) * d, y - Math.cos(g) * d]; });
      after.push(`<path d="${path(tubePts(C1, (v) => LW * .8 * Math.sin(Math.PI * clamp(.1 + v * .88)) ** .8 * (1 + .25 * Math.sin(v * 23)), { tip: false }))}" fill="${R.col ?? E.moonRim}" opacity="${R.a ?? 1}"/>`); } }   // one hand-cut line that thins out
    [...rows].map((r, i) => ({ r, i })).reverse().forEach(({ r, i }) => {
      const q0 = r.q0 ?? 0, q1 = r.q1 ?? 1, sq = (q) => lerp(r.s, r.sB ?? r.s, q) + (r.bow ?? 0) * 4 * q * (1 - q), P = [0, .2, .4, .6, .8, 1].map((u) => { const q = lerp(q0, q1, u); return at(A, B, sq(q), q); });
      const an = (u) => { const q = lerp(q0, q1, u); return at(A, B, sq(q) + .02, q)[2] + (o.splay ?? 0) * (1 - 2 * q) + fn(r.turn ?? 0, u); };
      s += row(P.map((p) => [p[0], p[1]]), { rimA: q0 < .05 ? o.rimA : 0, rimB: q1 > .95 ? o.rimB : 0, lift: o.lift, loose: o.loose, from: o.from, stag: o.stag ?? .13, ...r, tone: (q) => fn(o.tone ?? 0, q) + fn(r.tone ?? 0, q), ang: an, seed: (o.seed ?? 1) * 13 + i * 5 });
    });
    return s + after.join("");
  }
  function field(P, o = {}) {
    const C0 = P.length > 40 ? P : sample([...P, P[0]], 5), xs = C0.map((p) => p[0]), ys = C0.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    const inside = (x, y) => { let c = false; for (let i = 0, j = C0.length - 1; i < C0.length; j = i++) { const a = C0[i], b = C0[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
    const A0 = fn(o.ang ?? 90, cx, cy) * D, ux = Math.cos(A0), uy = Math.sin(A0), len = o.len ?? .3 * k, gap = o.gap ?? .5, w = o.w ?? len * .24, R = Math.hypot(x1 - x0, y1 - y0) / 2, st = len * gap, sd = o.seed ?? 1, L = [];
    const nr = Math.ceil(R / st), nc = Math.ceil(R / (w * 1.5));
    for (let r = -nr - 1; r <= nr; r++) for (let c = -nc; c <= nc; c++) {
      const e = hash(sd + r * 3.1, c * 1.7) - .5, a = r * st + e * st * .16, b = (c + (r & 1 ? .5 : 0)) * w * 1.5 + e * w * .3, x = cx + ux * a - uy * b, y = cy + uy * a + ux * b;
      if (inside(x, y) || (inside(x + ux * len * .6, y + uy * len * .6) && inside(x + ux * len * .3, y + uy * len * .3))) L.push([a, x, y, c, r]);
    }
    L.sort((p, q) => q[4] - p[4] || p[3] - q[3]);
    return (o.ground === false ? "" : `<path d="${poly(C0)}" fill="${o.ground ?? mix(M.featD, E.ink, .2)}"/>`) + L.map(([, x, y, c, r]) => { const s = sd * 7 + r * 17.3 + c * 2.9, li = fn(o.lift ?? 0, x, y) || 0, [dx, dy] = o.off ? o.off(x, y) : [0, 0], loose = hash(s, 4) < (o.loose ?? .12);
      return feather(fn(o.kind ?? "covert", x, y, s), { x: x + dx, y: y + dy, ang: fn(o.ang ?? 90, x, y) + (hash(s, 3) - .5) * 8 + li * (hash(s, 8) - .5) * 26 + (loose ? gust(hash(s, 6)) * 4 : 0), len: len * (1 + (hash(s, 2) - .5) * .16), w: w * (1 + (hash(s, 7) - .5) * .12), seed: s, tone: fn(o.tone ?? 0, x, y) }); }).join("");
  }
  // the dark inside of a wing: long dim feathers, no gold
  function lining(A, B, o = {}) { return patch(A, B, [{ s: .02, n: o.n ?? 6, len: o.len ?? .8 * k, kind: "plain", tone: -.8 }, { s: .3, n: o.n ?? 6, len: o.len ?? .8 * k, kind: "plain", tone: -1 }, { s: .55, n: (o.n ?? 6) + 1, len: o.len ?? .8 * k, kind: "plain", tone: -1.2 }], { loose: .1, ...o }); }
  function bald(x, y, len, w, ang = 90, sd = 1) {
    if (flat) return "";
    const c = Math.cos((ang - 90) * D), s = Math.sin((ang - 90) * D), h = (i) => hash(sd * 3.3 + i, 21), T = (p) => [x + p[0] * c - p[1] * s, y + p[0] * s + p[1] * c, p[2]];
    const O = [[-w * .5, 0, 1], [w * .35, len * .02], [w * .8, len * .22], [w, len * .5, 1], [w * .74, len * .47, 1], [w * .86, len * .74, 1], [w * .5, len * .66, 1], [w * (.3 + .2 * h(1)), len, 1], [w * .02, len * .74, 1], [-w * .3, len * (.86 + .06 * h(2)), 1], [-w * .46, len * .62, 1], [-w * .86, len * .66, 1], [-w * .72, len * .36], [-w * .9, len * .14, 1]].map(T), d = path(O);
    const l = (P, col, o, ww) => `<path d="${line(P.map(T))}" fill="none" stroke="${col}" stroke-width="${f1(ww)}" stroke-linecap="round" opacity="${o}"/>`;
    return `<path d="${d}" fill="${M.down}"/><path d="${path([[-w * .5, 0, 1], [-w * .9, len * .14], [-w * .72, len * .36], [-w * .86, len * .64, 1], [-w * .42, len * .5], [-w * .3, len * .84, 1], [-w * .1, len * .5], [-w * .25, len * .2]].map(T))}" fill="${M.downD}" opacity=".8"/>`
      + l([[w * .1, len * .12], [w * .2, len * .44], [w * .12, len * .66]], M.downD, .9, LW * .5) + l([[w * .5, len * .24], [w * .6, len * .5]], M.downD, .9, LW * .45) + l([[-w * .1, len * .3], [-w * .02, len * .6]], E.ink, .55, LW * .35)
      + [.2, .42, .6].map((q, i) => { const p = T([w * (h(4 + i) - .5) * .9, len * q]); return `<path d="M${f1(p[0])} ${f1(p[1])}q${f1(w * .1)} ${f1(-w * .1)} ${f1(w * .18)} 0" fill="none" stroke="${E.ink}" stroke-width="${f1(LW * .5)}" opacity=".7"/>`; }).join("")
      + `<path d="${d}" fill="none" stroke="${E.ink}" stroke-width="${f1(LW * .85)}" stroke-linejoin="round"/>`;
  }
  const m0 = (sd) => (sd % 2 ? 1 : -1);
  // the bare spine down her back: a torn pale strip with the bones standing out under the skin. P = its line, from the neck down
  function spine(P, w, sd = 1) {
    if (flat) return "";
    const at1 = (q, m) => { const [x, y, a] = along(P, q); return [x - Math.sin(a * D) * w * m, y + Math.cos(a * D) * w * m]; }, wd = (q) => .5 + .45 * Math.sin(Math.PI * Math.min(1, q * 1.15 + .12));
    const edge = (m) => { const o = [at1(-.02, m * .4)]; let q = .1 + .08 * hash(sd, m + 5), i = 0; while (q < .92) { const e = hash(sd * 3 + i, m + 7), f = wd(q); o.push(at1(q, m * f * (.82 + .2 * e))); if (e > .35) { o.push([...at1(q + .07 + .07 * e, m * f * (.95 + .3 * e)), 1], [...at1(q + .055, m * f * .66), 1]); } q += .13 + .13 * hash(sd * 5 + i, m + 9); i++; } return o; };
    const d = path([...edge(1), [...at1(.93, .3), 1], [...at1(.9, .12), 1], [...at1(1.08, -.05), 1], [...at1(.88, -.2), 1], ...edge(-1).reverse()]);
    const dk = path([...[0, .25, .5, .75, .98].map((q) => at1(q, -.12 * m0(sd))), ...[.9, .7, .45, .2, 0].map((q) => at1(q, -.62 * wd(q) * m0(sd)))]);
    let s = `<path d="${d}" fill="${M.down}" stroke="${E.ink}" stroke-width="${f1(LW * .9)}" stroke-linejoin="round"/><path d="${dk}" fill="${M.downD}" opacity=".6"/>`;
    // the bones: broad knuckles, each with its shadow under it, smaller toward the tail
    for (let i = 0; i < 7; i++) { const q0 = .07 + i * .122, [x, y, a] = along(P, q0), h = w * (.5 - .034 * i), j = (hash(sd + i, 35) - .5) * .3, T = (u, v) => { const c = Math.cos((a - 90) * D), q = Math.sin((a - 90) * D); return [x + (u + j) * h * c - v * h * q, y + (u + j) * h * q + v * h * c]; }, X = (L, c, z, f = "none") => `<path d="${line(L.map((p) => T(...p)))}" fill="${f}" stroke="${c}" stroke-width="${f1(z)}" stroke-linecap="round"/>`;
      s += X([[-.95, .3], [-.62, -.22], [0, -.42], [.62, -.24], [.95, .26]], M.downD, LW * .55, mix(M.down, "#ffffff", .12)) + X([[-1.02, .24], [-.6, .56], [-.08, .5], [.1, .74], [.6, .54], [1.0, .2]], E.ink, LW * (.7 - .03 * i)); }
    return s;
  }
  // quills share a few shapes too: one per length class and bend
  function quill(x, y, ang, len, o = {}) {
    const bend = Math.round((o.bend ?? .12) * 25) / 25, st = Math.round(Math.log(len) / Math.log(1.5)), L = 1.5 ** st, w0 = o.w ?? .0165, u = Math.cos(ang * D) >= 0 ? "" : "u", key = `q|${st}|${bend}|${w0}|${u}`; let e = reg.get(key);
    if (!e) {
      const w = w0 * k * clamp(.6 + L / (k * .5), .6, 1.15), C1 = sample([[0, 0], [L * .5, -bend * L * .55], [L, 0]], 3), pts = tubePts(C1, (s) => w * (s < .12 ? .7 + s * 2.5 : Math.max(.05, 1 - ((s - .12) / .88) ** 1.7)), { tip: false }), N = C1.length, d = path(pts.map((p, i) => i === 0 || i === N - 1 || i === N || i === 2 * N - 1 ? [...p, 1] : p));
      const half = tubePts(C1, (s) => w * .8 * Math.max(.03, 1 - s ** 1.7), { tip: false }), H = (P) => path([...P, ...C1.map((p) => [p[0], p[1]])]), id = LZ.uid("p");
      e = { id, L }; reg.set(key, e);
      const low = u ? half.slice(0, N).reverse() : half.slice(N); defStr += flat ? `<path id="${id}" d="${d}" fill="${flat}"/>` : `<g id="${id}"><path d="${d}" fill="${M.quill}" stroke="${E.ink}" stroke-width="${f1(LW * .9)}" stroke-linejoin="round"/><path d="${H(low)}" fill="${M.quillD}"/></g>`;
    }
    return `<use href="#${e.id}" transform="translate(${f1(x)} ${f1(y)})rotate(${f1(ang)})scale(${f2(len / e.L)})"/>`;
  }
  function leg({ hip, foot, joint = null, bend = 1, w = 1, far = false, owner = "owl.L", rim: lr = 0 }) {
    let J = joint; const u = k * w;
    if (!J) { const dx = foot[0] - hip[0], dy = foot[1] - hip[1], l = Math.hypot(dx, dy) || 1; J = [hip[0] + dx * .45 + bend * dy / l * l * .22, hip[1] + dy * .45 - bend * dx / l * l * .22]; }
    logLeg({ owner, hip, knee: J, ankle: foot, heel: foot, toe: [foot[0], foot[1] + .15 * k], headH: k, creature: true, planted: false, fwd: [0, 0] });
    const m = (a, b, q) => [lerp(a[0], b[0], q), lerp(a[1], b[1], q)], side = Math.sign(J[0] - (hip[0] + foot[0]) / 2) || 1;
    const Cc = sample([hip, m(hip, J, .5), [J[0], J[1]], m(J, foot, .28), m(J, foot, .7), foot], 5), N = Cc.length - 1;
    const W = (s) => { const g = (c, r) => Math.exp(-(((s - c) / r) ** 2)); return u * (lerp(.155, .062, Math.min(1, (s / .36) ** .8)) + .036 * g(.42, .055) + .016 * g(.33, .05) + .03 * g(1, .1)); };
    const L = tubePts(Cc, W, { tip: false }), l = L.slice(0, N + 1), r = L.slice(N + 1).reverse(), d = path(L.map((p, i) => i === 0 || i === N || i === N + 1 || i === 2 * N + 1 ? [...p, 1] : p));
    if (flat) return { svg: `<path d="${d}" fill="${flat}"/>`, joint: J };
    const c0 = far ? mix(M.leg, M.legD, .55) : M.leg, cd = far ? mix(M.legD, M.featD, .35) : M.legD, id = LZ.uid("g"), X = (q, i) => m(l[i], r[i], q);
    let s = `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${c0}"/><g clip-path="url(#${id})"><path d="${path([...r.map((p, i) => [p[0] + (r[i][0] - l[i][0]) * .1, p[1] + (r[i][1] - l[i][1]) * .1]), ...[...Array(N + 1).keys()].reverse().map((i) => X(.62 + .12 * Math.sin(i * 1.9), i))])}" fill="${cd}" opacity=".7"/>`;
    // scaly rings: hand-cut arcs, closer at the joint, two plates to a ring on the thigh
    let q = .06, i = 0; while (q < .98) {
      const a = q * N, i0 = Math.min(N - 1, Math.floor(a)), v = a - i0, pl = m(l[i0], l[i0 + 1], v), pr = m(r[i0], r[i0 + 1], v), dir = Math.atan2(Cc[i0 + 1][1] - Cc[i0][1], Cc[i0 + 1][0] - Cc[i0][0]), h = Math.hypot(pr[0] - pl[0], pr[1] - pl[1]), dn = (k2) => [Math.cos(dir) * h * k2, Math.sin(dir) * h * k2], e = hash(i, 41);
      const arc = (qa, qb, sag) => { const A = m(pl, pr, qa), B = m(pl, pr, qb), Mm = m(A, B, .5), g = dn(sag); return `M${f1(A[0])} ${f1(A[1])}Q${f1(Mm[0] + g[0])} ${f1(Mm[1] + g[1])} ${f1(B[0])} ${f1(B[1])}`; };
      s += `<path d="${q < .3 ? arc(.02, .42 + e * .16, .36) + arc(.46 + e * .16, .98, .32) : arc(-.05, .72 + e * .3, .42)}" fill="none" stroke="${E.ink}" stroke-width="${f1(LW * (.42 + .2 * e))}" opacity=".82"/>`; q += (Math.abs(q - .42) < .07 ? .032 : .055) * (.9 + .3 * e); i++;
    }
    // the knob of the joint
    s += `<path d="M${f1(J[0] + side * .075 * u)} ${f1(J[1] - .07 * u)}q${f1(-side * .07 * u)} ${f1(.02 * u)} ${f1(-side * .06 * u)} ${f1(.075 * u)}q${f1(side * .01 * u)} ${f1(.04 * u)} ${f1(side * .055 * u)} ${f1(.045 * u)}" fill="none" stroke="${E.ink}" stroke-width="${f1(LW * .75)}" stroke-linecap="round"/>`;
    if (!far) s += `<path d="${line(l.slice(4, N - 1).map((p, a) => m(p, r[a + 4], .13)))}" fill="none" stroke="${M.legL}" stroke-width="${f1(LW * .9)}" opacity=".9"/>`;
    const R0 = lr === 2 ? rim2 : lr ? rim : null; if (R0) s += `<path d="${line((R0.side < 0 ? l : r).slice(2))}" fill="none" stroke="${R0.col ?? E.moonRim}" stroke-width="${f1(LW * 2.4)}" opacity="${(R0.a ?? 1) * .9}"/>`;
    const op = (S) => `<path d="${line(S)}" fill="none" stroke="${E.ink}" stroke-width="${f1(LW * 1.15)}" stroke-linecap="round"/>`;
    s += "</g>" + op(l) + op(r); return { svg: k > 250 ? whole(s) : s, joint: J };
  }
  // the foot, typed from crop-front (screen-left foot): the long toe out to the left, two in front, one behind to the right. [toe end], [talon tip], half widths
  const TOES = [{ e: [.30, .055], m: [.15, -.02], c: [.385, .15], w: .048, back: true }, { e: [-.42, .095], m: [-.2, -.005], c: [-.66, .3], w: .058 }, { e: [.115, .165], m: [.07, .06], c: [.18, .43], w: .058 }, { e: [-.215, .16], m: [-.09, .05], c: [-.33, .44], w: .062 }];
  function claw({ x, y, k: kk = k, side = 1, grip = 0, spread = 1, rot = 0, far = false, open = 0, rim: lr = 0 }) {
    const c = Math.cos(rot * D), s = Math.sin(rot * D), T = (p) => { const a = p[0] * side * kk, b = p[1] * kk; return [x + a * c - b * s, y + a * s + b * c]; }, m = (a, b, q) => [lerp(a[0], b[0], q), lerp(a[1], b[1], q)];
    const c0 = far ? mix(M.leg, M.legD, .55) : M.leg, cd = far ? mix(M.legD, M.featD, .35) : M.legD, tips = [], ends = [], lw = LW * (kk / k) ** .5; let out = "";
    const toe = (o) => {
      // grip: the toe arches, the talon turns down and in; open: talons lift and spread
      const e = [o.e[0] * spread * (1 - .1 * grip), o.e[1] + .02 * grip - .03 * open], mm = [o.m[0] * spread, o.m[1] - .035 * grip], t0 = [o.c[0] * spread, o.c[1] - .1 * open], cen = Math.sign(o.e[0]);
      const v = [t0[0] - e[0], t0[1] - e[1]], a = cen * grip * .62 - cen * open * .3, tv = [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a)], tip = [e[0] + tv[0], e[1] + tv[1] * (1 + .12 * grip)];
      const Ct = sample([[0, -.02], mm, e].map(T), 4), n = Ct.length - 1, W = (q) => kk * o.w * (1.05 - .28 * q + .17 * Math.cos((q * 2.6 - .15) * 2 * Math.PI) * Math.min(1, q * 4)), pts = tubePts(Ct, W, { tip: true });
      const dt = path(pts), nl = pts.slice(0, n + 1), nr = pts.slice(-(n + 1)).reverse(), low = nl[n][1] > nr[n][1] ? nl : nr;
      // the talon: a black hook with one cold light
      const l = Math.hypot(tv[0], tv[1]), ux = tv[0] / l, uy = tv[1] / l, nx = -uy, ny = ux, hb = Math.sign(nx * cen + ny * -.7) || 1, wT = o.w * 1.12, arch = hb * .3 * l, P = (a1, b1) => T([e[0] + ux * a1 * l + nx * b1, e[1] + uy * a1 * l + ny * b1]);
      const claw0 = [P(-.12, hb * wT * .95), P(.28, arch * .8 + hb * wT * .5), P(.7, arch * .85 + hb * wT * .1), [...P(1.02, 0), 1], P(.72, arch * .42 - hb * wT * .1), P(.36, arch * .25 - hb * wT * .55), P(-.04, -hb * wT * .85)];
      tips.push(T(tip)); ends.push(T(e));
      const dc = path(claw0);
      if (flat) return `<path d="${dt}" fill="${flat}"/><path d="${dc}" fill="${flat}"/>`;
      return `<path d="${dc}" fill="${M.claw}" stroke="${E.ink}" stroke-width="${f1(lw)}" stroke-linejoin="round"/><path d="${path([P(.1, hb * wT * .52), P(.34, arch * .78 + hb * wT * .2), P(.62, arch * .82), P(.34, arch * .66 + hb * wT * .1)])}" fill="${M.clawL}"/>`
        + `<path d="${dt}" fill="${o.back ? mix(c0, cd, .5) : c0}"/><path d="${path([...low, ...Ct.slice().reverse()])}" fill="${cd}" opacity=".62"/><path d="${dt}" fill="none" stroke="${E.ink}" stroke-width="${f1(lw * 1.05)}" stroke-linejoin="round"/>`
        + [.3, .46, .62, .78, .92].map((q) => { const i = Math.min(n - 1, Math.round(q * n)), A = nl[i], B = nr[i], g = m(Ct[i], Ct[i + 1], 1.4); return `<path d="M${f1(A[0])} ${f1(A[1])}Q${f1(g[0])} ${f1(g[1])} ${f1(B[0])} ${f1(B[1])}" fill="none" stroke="${E.ink}" stroke-width="${f1(lw * .5)}" opacity=".85"/>`; }).join("");
    };
    out = TOES.map(toe).join("");
    // the ankle: a wrinkled knuckle over the toe roots
    const kn = [[-.075, -.17, 1], [.075, -.17, 1], [.088, -.06], [.11, .015], [.07, .07], [-.01, .055], [-.075, .075], [-.115, .01], [-.09, -.07]].map(T), dk = path(kn);
    out += flat ? `<path d="${dk}" fill="${flat}"/>` : `<path d="${dk}" fill="${c0}"/><path d="${path([[.03, -.17, 1], [.075, -.17, 1], [.088, -.06], [.11, .015], [.07, .07], [.03, .06], [.055, -.02]].map(T))}" fill="${cd}" opacity=".7"/><path d="${line([[-.076, -.16], [-.09, -.07], [-.115, .01], [-.085, .07]].map(T))}${line([[.076, -.16], [.088, -.06], [.11, .015], [.08, .065]].map(T))}" fill="none" stroke="${E.ink}" stroke-width="${f1(lw * 1.05)}" stroke-linecap="round"/><path d="${line([[-.09, .02], [-.05, -.012], [-.02, .03]].map(T))}${line([[.0, .03], [.045, -.012], [.09, .02]].map(T))}${line([[-.08, -.06], [0, -.025], [.08, -.06]].map(T))}${line([[-.072, -.12], [0, -.09], [.072, -.12]].map(T))}${line([[-.03, .045], [-.012, .005], [.01, .045]].map(T))}" fill="none" stroke="${E.ink}" stroke-width="${f1(lw * .5)}" opacity=".85"/>`;
    if (kk > 250) out = whole(out);
    return { svg: out, front: out, at: { toes: ends, tips } };
  }
  function strand(x, y, len, swing) { const a = swing * D, b = swing * .55 * D, m = [x + Math.sin(b) * len * .5, y + Math.cos(b) * len * .5], e = [m[0] + Math.sin(a) * len * .5, m[1] + Math.cos(a) * len * .5]; return { e, svg: flat ? "" : `<path d="M${f1(x)} ${f1(y)}Q${f1(m[0])} ${f1(m[1])} ${f1(e[0])} ${f1(e[1])}" fill="none" stroke="${E.ink}" stroke-width="${f1(LW * 1.9)}" stroke-linecap="round"/><path d="M${f1(x)} ${f1(y)}Q${f1(m[0])} ${f1(m[1])} ${f1(e[0])} ${f1(e[1])}" fill="none" stroke="${M.str}" stroke-width="${f1(LW * .85)}" stroke-linecap="round"/>` }; }
  function sock(i, x, y, { len = .22 * k, swing = 0, k: kk = k, dir = 1, size = .345 } = {}) {
    const st = strand(x, y, len, swing), u = size * kk, a = -swing * 1.25 * D, c = Math.cos(a), s = Math.sin(a), T = (p) => { const X = p[0] * dir * u, Y = (p[1] - .04) * u; return [st.e[0] + X * c - Y * s, st.e[1] + X * s + Y * c, p[2]]; };
    const [cl, cd, cp] = E.socks[((i % 5) + 5) % 5].map((q) => mix(q, M.featD, .1)), O = [[-.19, .2, 1], [-.17, .44], [-.24, .56], [-.44, .7], [-.5, .84], [-.4, .97], [-.2, .985], [.06, .9], [.2, .72], [.215, .5], [.19, .2, 1]].map(T), d = path(O), cuff = path([[-.225, .02, 1], [0, .045], [.225, .02, 1], [.235, .21, 1], [0, .235], [-.235, .21, 1]].map(T)), id = LZ.uid("s");
    if (flat) return `<path d="${d}" fill="${flat}"/><path d="${cuff}" fill="${flat}"/>`;
    const pt = SOCKPAT[((i % 5) + 5) % 5], L1 = (P, w, col = cp, o = 1) => `<path d="${line(P.map(T))}" fill="none" stroke="${col}" stroke-width="${f1(w * u)}" stroke-linejoin="round"${o < 1 ? ` opacity="${o}"` : ""}/>`, zz = (yy, h, w) => L1([...Array(9).keys()].map((q) => [-.5 + q * .1, yy + (q % 2 ? h : 0), 1]), w), dot = (px, py, r) => { const p = T([px, py]); return `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(r * u)}" ry="${f1(r * u * .85)}" fill="${cp}"/>`; };
    const pat = pt === "bands" ? L1([[-.5, .4], [.4, .4]], .05) + L1([[-.5, .52], [.4, .52]], .025) + zz(.6, .05, .025) : pt === "dots" ? [[-.09, .34], [.09, .42], [-.08, .53], [.09, .63], [-.12, .73], [-.3, .78]].map((p) => dot(...p, .036)).join("") : pt === "zig" ? zz(.32, .06, .03) + L1([[-.5, .45], [.4, .45]], .03) + zz(.52, .06, .03) + L1([[-.5, .66], [.4, .66]], .028) : pt === "check" ? L1([[-.5, .34], [.4, .34]], .03) + L1([[-.5, .5], [.4, .5]], .055) + dot(-.09, .42, .028) + dot(.09, .42, .028) + L1([[-.3, .62], [.4, .62]], .03) : [[-.08, .32], [.1, .34], [0, .43], [-.1, .54], [.1, .55], [0, .66], [-.2, .72], [-.33, .8], [-.1, .8]].map((p) => dot(...p, .026)).join("");
    return st.svg + `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${cl}"/><g clip-path="url(#${id})">${pat}<path d="${path([[.22, .16, 1], [.3, .7], [.05, 1.05], [-.5, 1.05, 1], [-.42, .92], [-.1, .9], [.1, .7], [.1, .3]].map(T))}" fill="${cd}" opacity=".62"/><path d="${path([[.24, .6], [.02, .72], [.02, .95], [.24, .95]].map(T))}" fill="${cp}" opacity=".75"/><path d="${path([[-.6, .6], [-.33, .7], [-.28, .84], [-.36, 1.05], [-.6, 1.05]].map(T))}" fill="${cp}" opacity=".75"/></g>`
      + L1([[.2, .62], [.06, .72], [.05, .9]], .018, E.ink, .7) + `<path d="${d}" fill="none" stroke="${E.ink}" stroke-width="${f1(LW)}" stroke-linejoin="round"/><path d="${cuff}" fill="${mix(cl, M.down, .35)}" stroke="${E.ink}" stroke-width="${f1(LW)}" stroke-linejoin="round"/>` + [-.13, -.045, .04, .125].map((q) => L1([[q, .06], [q * 1.03, .2]], .018, cd)).join("")
      + L1([[-.03, .5], [.02, .56]], .02, E.ink, .8) + L1([[.02, .5], [-.03, .56]], .02, E.ink, .8);
  }
  function rattle(x, y, { len = .4 * k, swing = 0, k: kk = k, size = .115 } = {}) {
    const st = strand(x, y, len, swing), r = size * kk, a = -swing * 1.1 * D, c = Math.cos(a), s = Math.sin(a), T = (p) => [st.e[0] + p[0] * r * c - p[1] * r * s, st.e[1] + p[0] * r * s + p[1] * r * c, p[2]], O = path([[0, .3], [.72, .58], [.98, 1.3], [.66, 2], [0, 2.26], [-.7, 1.98], [-1, 1.26], [-.7, .56]].map(T)), id = LZ.uid("r");
    if (flat) return `<path d="${O}" fill="${flat}"/>`;
    const L1 = (P, w, col) => `<path d="${line(P.map(T))}" fill="none" stroke="${col}" stroke-width="${f1(w * r)}"/>`;
    return st.svg + `<path d="${path([[-.2, -.2], [.2, -.2], [.26, .42], [-.26, .42]].map(T))}" fill="${E.rattleD}" stroke="${E.ink}" stroke-width="${f1(LW * .9)}"/><clipPath id="${id}"><path d="${O}"/></clipPath><path d="${O}" fill="${E.rattle}"/><g clip-path="url(#${id})">${L1([[-1.1, 1.05], [0, 1.24], [1.1, 1.05]], .2, E.socks[2][1])}${L1([[-1.1, 1.5], [0, 1.68], [1.1, 1.5]], .1, E.socks[0][0])}${L1([...Array(9).keys()].map((q) => [-1 + q * .25, .84 + (q % 2 ? .12 : 0) + .1 * Math.cos((q - 4) * .4), 1]), .08, E.socks[0][1])}<path d="${path([[.5, .4], [1.1, 1], [.9, 2.3], [0, 2.4], [.55, 1.8], [.72, 1.2]].map(T))}" fill="${E.rattleD}" opacity=".7"/></g><path d="${O}" fill="none" stroke="${E.ink}" stroke-width="${f1(LW)}"/>`;
  }
  const defs = () => `<defs>${defStr}</defs>`;
  return { k, t, LW, rim, rim2, flat, feather, row, patch, field, lining, bald, spine, quill, leg, claw, sock, rattle, at, defs, outline, gust, get count() { return reg.size; } };
}
