// La Lechuza (new version): HER WINGS: the shut coat with its two bumps, the wrapped coat, the gate, the walls of feathers (A2, 22 Dec 2026). Truth: key-I4, lechuza-sheet, crop-front.
// ============================== USAGE ==============================
//   import { coat, wrapped, land, gate, featherWall, babyBreath } from "./folklore/cast/owl2-wings.mjs";     every frame: LZ.resetIds(); LZ.mood(...) FIRST. x, y = her HEAD CENTRE, k = px per hh: spread LP.VIEWS[...].heads.owl
//   HER LEFT / RIGHT: everything here is SCREEN side. bumpL = screen left = NICO (breathes). bumpR = screen right = the lie (never breathes).
//
//   THE SHORT WAY  o = owlCoat({ ...LP.VIEWS.FRONT.heads.owl, t, bumpL: { breath: babyBreath(t) }, bumpR, openL, openR }, head) -> { svg, back, front, at }      the whole creature: legs, breast, neck, coat, head. 11 .. 12c, 15c
//                  fall 0..1, settle 0..1: as land();   pose: "roof" with VIEWS.ROOF: shot 8, edgeY 1180 (head: { cry: 1 }).   head = any field of owlHead. at = the coat's points + at.head
//   the parts:
//   coat({ x, y, k, t, bumpL, bumpR, openL, openR, wind .3 }) -> { back "", front, at }      11, 12a, 12c, 15c (FRONT)
//     ORDER  owlBody("front", { wings: "none" }), neck, coat.front, owlHead (that is what owlCoat does)
//     As key-I4 (22 Dec 2026): narrow, open a hand wide in front (ribs, socks, legs), hem 2.4 hh under her head centre. owlCoat st.legs (1) stretches the legs: ankles at 1.08 + 1.525 * legs hh (SB's STAND: k 312, legs 1.45)
//     bump = a crouched child under the wing (lump(): head + back in full feather rows, hip height, 0.75 hh out; wrapped() and the walls still use bump()): { size 0..1 (1), breath 0..1 (0; Nico: babyBreath(t), held breath: 0), stir 0..1 (a small hand presses the feathers out from inside: ramp 0 -> 1 ONCE over 0.7 .. 1 s; 0 and 1 = nothing) }. Two of a kind, not mirror images; at rest only breath tells who is alive.  12c: LP.cam(1.3, ...) shows both + Luz's head
//     openR 0..1   15c: the wing falls open (ramp 0 -> 1 in 6 .. 8 f, ease in): nothing inside but dark and her own foot, shut round nothing. The wing's edge passes over the bump, leave its size at 1
//     openL 0..1   the wing parts, a torn hole where the bump was; give bumpL: { size: 0 } once he is out (cut or behind Luz)
//     at = { bumpL, bumpR, jointL, jointR, edgeL [4 points down the front edge], edgeR, slitL, slitR (Luz's hands in the hole) }
//   wrapped({ x, y, k, t, edgeY 1180, bumpL, bumpR }) -> { back (the feet on the edge), front, at }     8 (ROOF): back, front, then owlHead over it (cry). She sits, wings round herself, darker, joints over the head
//   land(u, { x, y, k, t, settle, from 1750, bumpL, ... }) -> { front, at, dy }     11: u 0..1 = the fall, LINEAR over 7 f (it speeds up by itself); then settle 0..1 over 10 f: the hem sinks last. Body and head: draw them at y + dy
//   gate(u, { up, t }) -> svg     7a: u 0..1 LINEAR over 10 f: two wings shut in front of the camera (1 = whole frame covered); up 0..1 over 6 f: torn upward, gone at 1. Draw over everything, then strayFeathers
//   featherWall(view, st) -> { back, front, at }     draw back, then Luz (arms), then front
//     "LEFTW"   13: { t, tips 0..1 (six long tips come round from the left edge one after the other: ramp it slowly over 2 s; four in back, two in front of her), bump }      her head: owlHead at LP over back. at.bump, at.edge (points down the wing's edge = where the ear lies)
//     "RIGHTW"  14a, 15a: { t, arms 0..1 (a hole tears open for both arms, 5 f), bump: { breath } }      hands at at.slitL / at.slitR, drawn between back and front
//     "FEATH"   14b, 15b: { t, rise 0..1 (the breath: 26 .. 40 px, row after row; the gasp: 0 -> 1 in 5 f, back in 8, up again), part 0..1 (they open, 6 f) }      the foot comes out at at.hole, drawn between back and front; no wind here: nothing moves
//   babyBreath(t) -> 0..1, one breath in 1.1 s
//   For painters: brush(k, t, { barb, wind }) + surf(grid) + rowsOn(brush, surface, rows) = rows of A1's feathers on any bent surface; bent() one long bending feather; slit() a torn hole; shut any brush with brush.defs() once.
import * as LZ from "../../legend-lz-look.mjs";
import * as LP from "../../legend-lz-plan.mjs";
import { path, sample, tubePts, taperLine, f1 } from "./kun-hands.mjs";
import { kit } from "./owl2-feathers.mjs";
import { owlHead, owlBody, neck } from "./owl2.mjs";
const { M, E, lerp, clamp, hash, mix } = LZ;
// file weight only: the round line ends stand once, on the group
export const pack = (s) => s ? `<g stroke-linecap="round" stroke-linejoin="round">${s.replace(/ stroke-line(cap|join)="round"/g, "")}</g>` : s;
export const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
export const fill = (d, c, op = 1) => `<path d="${d}" fill="${c}"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
const j = (s, a = 1) => (hash(s) * 2 - 1) * a, D = Math.PI / 180;
const TONE = { lit: .45, mid: 0, dark: -.55, line: -1 };

// ---------- the brush: A1's kit, a feather put from its root a to its tip b, w px wide. barb: fine barbs on top (the close views)
export function brush(k, t = 0, o = {}) {
  const F = kit({ k, t, seed: o.seed ?? 1, rim: { side: -1, col: o.rimL ?? E.moonRim, a: 1 }, rim2: { side: 1, col: o.rimR ?? E.moonRim, a: 1 }, wind: o.wind ?? 1 }), bid = LZ.uid("b"), gid = LZ.uid("g"); let used = false, golds = 0;
  const tat = () => [0, 1, 2].map((v) => { const bar = (y, h, i) => `M-20 ${f1(y + j(v * 9 + i, 2))}L-7 ${f1(y - 2 + j(v * 9 + i + 40, 2.5))} 4 ${f1(y + 1)} 20 ${f1(y - 3 + j(v * 9 + i + 50, 2))} 20 ${f1(y + h - 2)} 6 ${f1(y + h + 1 + j(v * 9 + i + 60, 2))}-5 ${f1(y + h - 2)}-20 ${f1(y + h + 1)}Z`; return `<g id="${gid}${v}" fill="${mix(M.feat, M.featD, .15)}"><path d="${[36, 50, 64, 78].map((y, i) => bar(y + v * 2, 5.5 + 2 * hash(v + i), i)).join("")}"/><path d="M-3 4C-14 12-19 24-20 34L-11 28-7 38 1 31 7 40 12 30 20 35C19 24 13 12 3 4Z"/></g>`; }).join("");
  const barb = () => `<g id="${bid}" fill="none" stroke-linecap="round"><path d="${Array.from({ length: 13 }, (_, i) => { const y = 14 + i * 4.9 + j(i, 1.6), a = 9 + 9 * hash(i + 3), b = 9 + 9 * hash(i + 7), h = 6 + 5 * hash(i + 11); return `M${f1(2 + 6 * hash(i + 5))} ${f1(y)}Q${f1(a * .8)} ${f1(y + h * .5)} ${f1(a)} ${f1(y + h + 5)}M${f1(-2 - 6 * hash(i + 8))} ${f1(y + 2)}Q${f1(-b * .8)} ${f1(y + 2 + h * .5)} ${f1(-b)} ${f1(y + h + 7)}`; }).join("")}" stroke="${E.ink}" stroke-width=".6" opacity=".26"/><path d="${Array.from({ length: 5 }, (_, i) => { const y = 26 + i * 10 + j(i + 20, 3), a = 11 + 6 * hash(i + 33); return `M${f1(-a * .4)} ${f1(y)}Q${f1(-a * .85)} ${f1(y + 5)} ${f1(-a)} ${f1(y + 13)}`; }).join("")}" stroke="${M.featL}" stroke-width=".9" opacity=".45"/></g>`;
  return { F, put(kind, seed, tone, a, b, w, rim = 0) {
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1, ang = Math.atan2(dy, dx) / D, gold = tone === "gold", tn = gold ? .2 : typeof tone === "string" ? TONE[tone] : tone;
    const kd = kind === "covert" && tn <= -.8 ? "plain" : kind; let s = F.feather(kd, { x: a[0], y: a[1], ang, len, w: Math.min(len * .42, w / 2), seed, tone: tn, rim });
    // seen from below, against the light: the long feathers are gold with dark tatters
    if (gold) { golds = 1; const h = hash(seed, 5); s = s.replace(/color="[^"]*"/, `color="${mix(mix(M.gold, h < .3 ? M.goldD : M.feat, .1 + .25 * h), M.down, .24)}"`) + `<use href="#${gid}${Math.floor(h * 2.99)}" transform="translate(${f1(a[0])} ${f1(a[1])})rotate(${f1(ang - 90)})scale(${Math.round(Math.min(len * .42, w / 2) / 21 * 100) / 100 * (hash(seed, 8) < .5 ? -1 : 1)} ${Math.round(len) / 100})"/>`; }
    if (!o.barb || kind === "tuft" || kind === "broken") return s; used = true;
    return s + `<use href="#${bid}" transform="translate(${f1(a[0])} ${f1(a[1])})rotate(${f1(ang - 90)})scale(${Math.round(Math.min(len * .84, w) / (kind === "primary" || kind === "broken" ? 48 : 43) * 100) / 100} ${Math.round(len) / 100})"/>`;
  }, defs: () => F.defs() + (golds ? `<defs>${tat()}</defs>` : "") + (used ? `<defs>${barb()}</defs>` : "") };
}

// ---------- a surface: G[row][col] = [x, y]; u across (0..1), v along the feathers (0 root .. 1 tip). Smooth in both; posed by blending two grids.
const cr = (a, b, c, d, u) => 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u);
const line = (P, s) => { const N = P.length, i = Math.min(N - 2, Math.max(0, Math.floor(s * (N - 1)))), u = s * (N - 1) - i, q = (k) => k < 0 ? [2 * P[0][0] - P[1][0], 2 * P[0][1] - P[1][1]] : k >= N ? [2 * P[N - 1][0] - P[N - 2][0], 2 * P[N - 1][1] - P[N - 2][1]] : P[k];
  if (u < 0 || u > 1) { const a = P[u < 0 ? 0 : N - 1], b = P[u < 0 ? 1 : N - 2], w = u < 0 ? -u : u - 1; return [a[0] + (a[0] - b[0]) * w, a[1] + (a[1] - b[1]) * w]; }
  const a = q(i - 1), b = q(i), c = q(i + 1), d = q(i + 2); return [cr(a[0], b[0], c[0], d[0], u), cr(a[1], b[1], c[1], d[1], u)]; };
export const surf = (G) => (u, v) => line(G.map((r) => line(r, u)), v);
export const blendG = (A, B, u) => A.map((r, a) => { const w = typeof u === "function" ? u(a / (A.length - 1)) : u; return r.map((p, b) => [lerp(p[0], B[a][b][0], w), lerp(p[1], B[a][b][1], w)]); });
export const placeG = (G, x, y, k, sx = 1) => G.map((r) => r.map((p) => [x + p[0] * k * sx, y + p[1] * k]));
// rows of feathers on a surface, the tip row first. rows: [{ v, len (share of v), n, kind: name | (hash) => name, tone: name | number | (u, v, hash, [x, y]) => , wide 1.5, jit, u0, u1, skip, rim0, rim1 (the first / last feather carries this rim) }]
export function rowsOn(br, S, rows, o = {}) {
  const { seed = 1, t = 0, wind = 0.3, k = 300 } = o; let s = "", mid = o.mid;   // mid: { u, y, svg } = drawn before the first row whose tips (at u) end above y: the upper rows run over it
  rows.map((r, ri) => [r, ri]).reverse().forEach(([r, ri]) => {
    if (mid && S(mid.u, r.v + r.len)[1] < mid.y) { s += mid.svg; mid = null; }
    const n = r.n, u0 = r.u0 ?? 0, u1 = r.u1 ?? 1, sd = seed * 97 + ri * 13.7;
    for (let q = 0; q < n; q++) {
      const i = (o.dir ?? 1) > 0 ? n - 1 - q : q, hs = sd + i * 3.1, u = lerp(u0, u1, clamp((i + (ri % 2 ? .62 : .38) + j(hs, .13)) / n));
      if (r.skip && hash(hs + 5) < r.skip) continue;
      const h = .5 * (u1 - u0) / n, v = r.v + j(hs + 1, .012), L = r.len * (1 + j(hs + 2, r.jit ?? .1)), kind = typeof r.kind === "function" ? r.kind(hash(hs + 11), u) : r.kind ?? "covert";
      const a = S(u, v), b = S(u + j(hs + 3, .018), v + L), a2 = S(u - h, v), b2 = S(u + h, v), c = S(u - h, v + L * .7), d = S(u + h, v + L * .7), w = Math.max(Math.hypot(a2[0] - b2[0], a2[1] - b2[1]), Math.hypot(c[0] - d[0], c[1] - d[1]));
      if (wind && hash(hs + 7) < .28) { const g = (Math.sin(t * (4 + 4 * hash(hs)) + hs) + .4 * Math.sin(t * 9.3 + hs * 2)) * wind * .03 * k; b[0] += g; b[1] += g * .3; }
      if (o.puff) o.puff(a, b, u, v, L, hs);
      s += br.put(kind, hs, typeof r.tone === "function" ? r.tone(u, v + L * .6, hash(hs + 3), b) : r.tone ?? "mid", a, b, w * (typeof r.wide === "function" ? r.wide(u) : r.wide ?? 1.5), i === 0 ? r.rim0 ?? 0 : i === n - 1 ? r.rim1 ?? 0 : 0);
    }
  });
  return s + (mid ? mid.svg : "");
}
export const edgePts = (S, u, a = 0, b = 1, n = 12) => Array.from({ length: n + 1 }, (_, i) => S(u, lerp(a, b, i / n)));
export const outline = (S, v0 = 0, v1 = 1) => [...edgePts(S, 0, v0, v1), ...Array.from({ length: 9 }, (_, i) => S((i + 1) / 10, v1)), ...edgePts(S, 1, v0, v1).reverse(), ...Array.from({ length: 9 }, (_, i) => S(1 - (i + 1) / 10, v0))];
const stroke = (d, w, c = E.ink, f = "none") => `<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${f1(w)}" stroke-linejoin="round" stroke-linecap="round"/>`;
// small ragged feathers down the leading edge of a wing (u = 0), each with the moon on its outer side: rim 1 = screen left, 2 = screen right
const shag = (br, S, a, b, n, k, seed, tone, rim) => { let s = ""; for (let i = n - 1; i >= 0; i--) { const v = lerp(a, b, (i + .5) / n); s += br.put(hash(seed + i, 2) < .5 ? "plain" : "scale", seed + i, tone + .15, S(.06, v - .02), S(-.03 - .035 * hash(seed + i), v + (b - a) / n * (1.5 + 1.1 * hash(seed + i + 40))), k * .1, rim); } return s; };

// ---------- one long feather that bends (the tips that close like fingers): C = its centre line, root first; w = half width px
export function bent(C, w, { seed = 1, tone = 0, lw = 6, rim = null, gold = 1 } = {}) {
  const P = sample(C, 8), N = P.length, f = tone < 0 ? mix(M.feat, M.featD, -tone) : mix(M.feat, M.featL, tone * .8), prof = (s) => w * Math.min(1, .5 + s * 2.4) * Math.max(.02, 1 - Math.max(0, (s - .42) / .58) ** 1.55), T = tubePts(P, prof, { tip: false }), l = T.slice(0, N), r = T.slice(N).reverse();
  const nick = (S, sd, q) => S.map((p, i) => { const s = i / (N - 1), h = hash(sd + i); return s > .3 && s < .97 && h < .16 ? [lerp(p[0], P[i][0], .5), lerp(p[1], P[i][1], .5), 1] : p; }), L = nick(l, seed * 3.1, 0), R = nick(r, seed * 5.7, 1), d = path([...L, ...R.slice().reverse()]), at = (S, s, m) => { const i = clamp(Math.round(s * (N - 1)), 0, N - 1); return [lerp(P[i][0], S[i][0], m), lerp(P[i][1], S[i][1], m)]; };
  let g = "", x = ""; const blot = (S, s0, s1, m) => path([[...at(S, s0, .97), 1], at(S, lerp(s0, s1, .2), .4), [...at(S, lerp(s0, s1, .32), .12), 1], at(S, lerp(s0, s1, .6), m), at(S, lerp(s0, s1, .82), .3), [...at(S, s1, .97), 1], at(S, lerp(s0, s1, .5), .98)]);
  if (gold) for (let i = 0; i < 4; i++) { const s = .34 + i * .17 + .04 * hash(seed + i); g += fill(blot(i % 2 ? L : R, s, s + .13 + .05 * hash(seed + i + 9), .06), i % 3 ? mix(M.gold, M.feat, .1) : M.goldD) + (i > 1 ? fill(blot(i % 2 ? R : L, s + .05, s + .13, .3), M.goldD) : ""); }
  for (let i = 0; i < 7; i++) { const s = .16 + i * .11, S = i % 2 ? L : R; x += taperLine([at(S, s, .12), at(S, s + .05, .5), at(S, s + .11, .86)], lw * .5, { op: .7 }); }
  return stroke(d, lw * 2.1) + fill(d, f) + fill(path([...P.filter((_, i) => i % 2 === 0), ...R.filter((_, i) => i % 2 === 0).reverse()]), mix(f, M.featD, .55), .8) + g + x + taperLine(P.filter((_, i) => i % 3 === 0), lw * 1.3, { a: .02, b: .4 }) + (rim ? taperLine((rim > 0 ? L : R).filter((p, i) => i > N * .12 && !p[2]), lw * 1.05, { col: E.moonRim }) : "");
}

// one baby's breath, about 1.1 s: quick in, slow out, a rest. Seconds of held breath are the caller's (pass 0)
export const babyBreath = (t) => { const u = ((t / 1.1) % 1 + 1) % 1; return u < .38 ? sm(0, .38, u) : 1 - sm(.38, .9, u); };

// a hole that hands (or a foot) open in the feathers: dark, soft down round its inside; the feathers lie aside, tips away from it.
// back = the hole + the feathers beside and under it; front = the ones that hang over it from above. u 0..1
export function slit(br, [cx, cy], rx, ry, ang, u, o = {}) {
  const { len = ry * .9, seed = 1, tone = () => 0, n = 15, over = 4 } = o, R = ang * D, q = sm(0, 1, u); if (q < .02) return { back: "", front: "" };
  // an almond that tears open from the middle: pointed at the top and the bottom
  const at = (a, m = 1) => { const c = Math.cos(a), x = Math.sign(c) * Math.abs(c) ** 1.25 * rx * q * m, y = Math.sin(a) * ry * m * (.45 + .55 * q); return [cx + x * Math.cos(R) - y * Math.sin(R), cy + x * Math.sin(R) + y * Math.cos(R)]; };
  const ring = (m, am, sd) => Array.from({ length: 18 }, (_, i) => at(i / 18 * Math.PI * 2, m * (1 + j(sd + i, am)))); let back = "", front = "";
  // the feathers beside the hole still hang down, pushed aside: from the bottom up, so the upper ones lie on top
  back = fill(path(ring(1.12, .05, seed + 60)), mix(M.featD, E.ink, .35)); let side = "";
  for (let i = 0; i < n; i++) { const sd = i % 2 ? 1 : -1, f = Math.floor(i / 2) / Math.max(1, Math.ceil(n / 2) - 1), a = lerp(1.35, -.95, f), A = sd > 0 ? a : Math.PI - a, p = at(A, .97), sp = lerp(.16, .62, q) * lerp(.55, 1, Math.sin(f * Math.PI)) + j(seed + i, .1), L = len * (.62 + .75 * hash(seed + i * 3)), an = Math.PI / 2 - sd * sp; side += br.put(hash(seed + i * 9) < .14 ? "broken" : hash(seed + i * 9) < .62 ? "plain" : "covert", seed + i * 1.7, tone(A) - .3 * hash(seed + i, 6), p, [p[0] + Math.cos(an) * L, p[1] + Math.sin(an) * L], len * .42); }
  back += side + fill(path(ring(1, .05, seed + 20)), mix(M.featD, M.downD, .28)) + fill(path(ring(.9, .08, seed + 30)), mix(M.featD, E.ink, .45)) + fill(path(ring(.74, .1, seed + 50)), E.ink);
  // soft dark down inside: thin plumes, a few pale wisps among them
  for (let i = 0; i < 26; i++) { const a = (i + j(seed + i + 80, .5)) / 26 * Math.PI * 2, p = at(a, 1.06), z = at(a + j(seed + i, .25), .74 - .2 * hash(seed + i + 81)); back += br.put("scale", seed + i + 90, hash(seed + i + 82) < .4 ? -.5 : -1.1, p, [z[0], z[1] + len * .05], len * .13); }
  const nd = o.down ?? 4; for (let i = 0; i < nd; i++) { const a = (i + j(seed + i, .8)) / nd * Math.PI * 2, p = at(a, 1.04), z = at(a, .7), l = len * (.2 + .3 * hash(seed + i + 4)), an = Math.atan2(z[1] - p[1], z[0] - p[0]) * .0 + Math.PI / 2 + (Math.cos(a) > 0 ? 1 : -1) * (.5 + .5 * hash(seed + i + 6)); back += br.put("tuft", seed + i, -.75 - .25 * hash(seed + i + 3), p, [p[0] + Math.cos(an) * l, p[1] + Math.sin(an) * l], l * .62); }
  for (let i = 0; i < over; i++) { const f = over > 1 ? i / (over - 1) : .5, a = -Math.PI / 2 + lerp(-.85, .85, f), p = at(a, 1.5); front += br.put(hash(seed + i, 3) < .35 ? "plain" : "covert", seed + 70 + i, tone(a) - .1, [p[0], p[1] - len * .25], [p[0] + (f - .5) * len * (.3 + .7 * q) + j(seed + i, .06) * len, p[1] + len * (.95 + .35 * hash(seed + i)) * (1 - .25 * q)], len * .46); }
  return { back, front };
}

// ---------- a crouched child held under the wing: head on top, leaning inward, then back and seat as one longer lump. No drawing of its own on top:
// the coat's long feathers run over it from above and are only pushed out. Columns: outer .. inner side; rows: the flat wing above, crown, head, nape, back, seat, under it
const CHILD = [[[-.2, -.8], [-.07, -.82], [.07, -.82], [.2, -.8]], [[-.13, -.36], [-.045, -.395], [.045, -.395], [.13, -.36]], [[-.21, -.2], [-.07, -.2], [.07, -.2], [.21, -.2]], [[-.185, -.03], [-.07, -.03], [.06, -.03], [.15, -.03]], [[-.3, .13], [-.1, .13], [.09, .13], [.255, .12]], [[-.285, .27], [-.1, .28], [.1, .28], [.27, .26]], [[-.15, .37], [-.05, .4], [.06, .4], [.17, .365]]];
const MITT = [[-.072, .072], [-.09, 0], [-.076, -.092], [-.042, -.096], [-.028, -.07], [-.016, -.102], [.016, -.102], [.028, -.07], [.042, -.096], [.076, -.092], [.088, -.02], [.125, -.045], [.142, -.008], [.09, .055], [0, .092]];   // an open mitt: three equal round lobes, a thumb
// { under: the shadow it throws, svg: the lump, crown: [x, y] }   o = { tilt deg (the head leans inward), night, seed }
export function bump(br, [bx, by], k, sx, b, t = 0, o = {}) {
  const sz = b.size ?? 1, d0 = o.night ? .45 : 0, lw = br.F.LW, tl = (o.tilt ?? 17) * D, ct = Math.cos(tl), sn = Math.sin(tl); if (sz < .04) return "";
  // breath: the back swells to the outside and up, the head rides on it
  const q = b.breath ?? 0, W = (p) => { const bk = sm(-.1, .15, p[1]), X = p[0] * (1 + .15 * q * bk), Y = p[1] * (1 + .06 * q * bk) - .055 * q * sm(-.8, -.36, p[1]); return [(X * ct - Y * sn) * sz, (X * sn + Y * ct) * sz]; };
  const P = (x, y) => { const p = W([x, y]); return [bx + p[0] * k * sx, by + p[1] * k]; }, S = surf(CHILD.map((r) => r.map((p) => P(...p)))), O = outline(S, .15, 1), id = LZ.uid("c"), dk = mix(M.featD, E.ink, .55), cut = (L) => path(L.map((p) => P(...p)));
  const under = [[-.31, .0], [-.36, .2], [-.27, .4], [-.06, .5], [.16, .48], [.31, .34], [.32, .14], [.2, .1], [-.1, .2]], c0 = [bx, by];
  const lit = (u, hi, lo) => lerp(lo, hi, 1 - Math.abs(u - .42) * 1.3) - d0;
  let s = fill(cut(under), dk, .85) + fill(path(O), mix(M.feat, M.featD, .55))
    + rowsOn(br, S, [{ v: .0, len: .76, n: 4, tone: (u) => lit(u, .85, .3), kind: (h) => h < .5 ? "plain" : "covert" }, { v: .4, len: .6, n: 5, tone: (u) => lit(u, .5, -.1), kind: (h) => h < .25 ? "plain" : "covert" }].map((r) => ({ wide: 1.4, jit: .05, ...r })), { seed: o.seed ?? 7, t, wind: 0, k });
  // what makes it a child: light on the head and on the back, the shadow in the neck and under the seat
  s += `<clipPath id="${id}"><path d="${path(O)}"/></clipPath><g clip-path="url(#${id})">` + fill(cut([[-.18, -.23], [-.13, -.34], [.02, -.39], [.14, -.33], [.17, -.24], [.06, -.28], [-.06, -.25], [-.13, -.14]]), M.featL, .6) + fill(cut([[-.24, .1], [-.12, .04], [.06, .06], [.1, .15], [-.04, .2], [-.2, .2]]), M.featL, .42)
    + fill(cut([[-.32, -.12], [-.2, -.08], [-.08, -.025], [.06, -.02], [.16, -.08], [.3, -.14], [.3, .02], [.14, .03], [.02, .055], [-.1, .045], [-.2, -.005], [-.32, .0]]), dk, .72) + fill(cut([[-.4, .16], [-.27, .27], [-.1, .33], [.08, .325], [.22, .25], [.34, .1], [.4, .5], [-.4, .5]]), dk, .42) + `</g>`
    + taperLine([[-.05, -.405], [-.15, -.34], [-.215, -.2], [-.183, -.03], [-.3, .13], [-.285, .27], [-.15, .38], [0, .41]].map((p) => P(...p)), lw * 2, { a: .3, b: .3 }) + taperLine([[.04, -.405], [.15, -.34], [.215, -.2], [.15, -.03], [.257, .12], [.27, .26], [.17, .37], [.03, .41]].map((p) => P(...p)), lw * 1.7, { a: .3, b: .3 });
  // stir: a small hand presses the feathers out from inside
  const st = b.stir ?? 0, g = sm(0, .28, st) * (1 - sm(.72, 1, st)); if (g > .06) { const m = (dx, dy) => MITT.map((p) => [.07 + p[0] * g * 1.15 + dx, .08 + p[1] * g * 1.15 - .02 * st + dy]), ln = (x, y0, y1) => taperLine([P(.07 + x * g, .08 + y0 * g), P(.07 + x * g * 1.05, .08 + y1 * g)], lw * .7, { op: .75 });
    s += fill(cut(m(-.012, .045)), dk, .85) + stroke(cut(m(0, 0)), lw * 1.1, E.ink, mix(M.feat, M.featL, .75 - d0)) + fill(cut(m(0, 0).map((p, i) => i > 1 && i < 10 ? p : [lerp(p[0], .07, .55), lerp(p[1], .05, .6)])), mix(M.featL, M.down, .22), o.night ? .35 : .6) + ln(-.028, -.066, -.02) + ln(.028, -.066, -.02); }
  return s;
}
const crownOf = (c, k) => c[1] - k * .36;

// ---------- the lump of the coat (11 .. 12c, 15c): the same crouched child, but dressed: full rows of gold-tipped feathers run round its head and its back. It reads as a body by
// three things only: the light side (above, outside), the dark side (below, inside), the shadow it throws on the wing under it. -x = outside. c = its middle, hh; crown at -.52, seat at .46
const HULL = [[.05, -.54], [-.095, -.505], [-.165, -.38], [-.14, -.245], [-.25, -.14], [-.345, .06], [-.325, .27], [-.19, .42], [.02, .46], [.2, .4], [.305, .22], [.3, .03], [.235, -.12], [.195, -.22], [.24, -.35], [.185, -.485]];
const PALM = [[-.06, .085], [-.085, .01], [-.118, -.07], [-.088, -.09], [-.058, -.03], [-.052, -.118], [-.02, -.124], [-.012, -.04], [.012, -.122], [.044, -.112], [.038, -.03], [.078, -.085], [.102, -.06], [.075, 0], [.125, -.005], [.13, .028], [.07, .075], [0, .1]];   // a small spread hand
const HEADG = [[[-.01, -.59], [.05, -.6], [.11, -.58]], [[-.16, -.43], [.04, -.47], [.22, -.43]], [[-.17, -.3], [.04, -.31], [.23, -.3]], [[-.1, -.16], [.04, -.12], [.18, -.16]]];
const BACKG = [[[-.1, -.27], [.03, -.29], [.15, -.26]], [[-.27, -.12], [-.02, -.16], [.24, -.12]], [[-.36, .08], [-.02, .06], [.31, .06]], [[-.34, .27], [-.02, .3], [.3, .24]], [[-.21, .43], [-.01, .49], [.21, .42]], [[-.13, .55], [0, .63], [.13, .54]]];
export function lump(br, [bx, by], k, sx, b, t = 0, o = {}) {
  const sz = b.size ?? 1; if (sz < .04) return ""; const lw = br.F.LW, q = b.breath ?? 0, tl = (o.tilt ?? 0) * D, ct = Math.cos(tl), sn = Math.sin(tl), dk = mix(M.featD, E.ink, .6), id = LZ.uid("c");
  // the breath swells the back outward, the head rides up on it
  const P = ([x, y]) => { const bk = sm(-.28, .02, y), X = x * (1 + .13 * q * bk) - .02 * q * bk, Y = y - .05 * q * (1 - sm(.1, .46, y)); return [bx + (X * ct - Y * sn) * sz * k * sx, by + (X * sn + Y * ct) * sz * k]; }, on = (L) => path(L.map(P)), G = (g) => surf(g.map((r) => r.map(P)));
  // light from above and outside
  const lit = (cx, cy, r, d) => (u, v, h, p) => { const a = P([cx, cy]), nx = (p[0] - a[0]) / (r * k * sz) * sx, ny = (p[1] - a[1]) / (r * k * sz); return clamp(.45 - .55 * nx - .62 * ny + .12 * (h - .5) - d, -.95, .95); };
  // its lit feathers are a step paler than the wing round it: that is what the eye finds on a phone
  const B = { put: (kind, sd, tone, ...a) => { const f = br.put(kind, sd, tone, ...a), m = .06 + .26 * Math.max(0, tone); return f.replace(/color="(#[0-9a-f]{6})"/, (_, c) => `color="${mix(c, M.down, m)}"`); } };
  const O = { seed: o.seed ?? 7, t, wind: 0, k }, kd = (h) => h < .16 ? "plain" : "covert", d = on(HULL);
  let s = fill(on([[-.28, .02], [-.35, .24], [-.3, .44], [-.12, .58], [.12, .6], [.34, .47], [.42, .22], [.34, -.1], [.27, -.34], [0, 0]]), dk, .86) + stroke(d, lw * 3.2, E.ink, mix(M.feat, M.featD, .5))
    + rowsOn(B, G(BACKG), [{ v: .02, len: .36, n: 3 }, { v: .22, len: .36, n: 4 }, { v: .42, len: .36, n: 4 }, { v: .62, len: .36, n: 4 }].map((r) => ({ kind: kd, tone: lit(-.02, .12, .34, .02), wide: 1.5, jit: .06, ...r })), O);
  // the dark side and the light side of the back
  s += `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">` + `</g>`;
  s += stroke(on([[.05, -.54], [-.095, -.505], [-.165, -.38], [-.14, -.245], [-.03, -.14], [.1, -.14], [.195, -.22], [.24, -.35], [.185, -.485]]), lw * 2.2, E.ink, mix(M.feat, M.featL, .3))
    + rowsOn(B, G(HEADG), [{ v: .02, len: .46, n: 3 }, { v: .28, len: .44, n: 3 }, { v: .52, len: .44, n: 4 }].map((r) => ({ kind: kd, tone: lit(.04, -.34, .18, -.12), wide: 1.5, jit: .06, ...r })), { ...O, seed: O.seed + 4 })
   ;
  // the moon on its outer side
  s += taperLine([[.07, -.555], [-.1, -.52], [-.18, -.385], [-.155, -.25]].map(P), lw * 1.7, { col: E.moonRim, a: .2, b: .3 }) + taperLine([[-.15, -.225], [-.265, -.145], [-.36, .06], [-.34, .27]].map(P), lw * 1.7, { col: E.moonRim, a: .15, b: .4 });
  // stir: a small hand presses the feathers out from inside, just under the head
  const st = b.stir ?? 0, g = sm(0, .28, st) * (1 - sm(.72, 1, st)); if (g > .06) { const m = (dx, dy, z = 1.25) => PALM.map((p) => [-.02 + p[0] * g * z + dx, .13 + p[1] * g * z - .02 * st + dy]);
    s += fill(on(m(.03, .06, 1.35)), dk, .8) + stroke(on(m(0, 0)), lw * 1.5, E.ink, mix(M.featL, M.down, .18)) + fill(on(m(.022, .03, .9)), M.feat, .45); }
  return s;
}

// ---------- 1. the coat. One shut wing (screen left; the right one is its mirror), hh from the head centre. Columns: outer edge .. front edge. Rows: joint .. tips
// key-I4: a tall narrow figure; the coat is open a hand wide in front: ribs, socks and the long legs show between the two wings, a lump under each, far apart
const WING = [[[-.8, -.82], [-.68, -1.02], [-.5, -1.07], [-.36, -.88]], [[-1.0, -.2], [-.8, -.25], [-.56, -.28], [-.36, -.15]], [[-1.1, .6], [-.84, .62], [-.56, .66], [-.33, .7]], [[-1.19, 1.42], [-.88, 1.5], [-.56, 1.54], [-.31, 1.48]], [[-1.04, 2.14], [-.8, 2.4], [-.54, 2.42], [-.35, 2.2]]];
// open: it hangs aside, turned on its edge; the front edge has passed over the place where the bump was
const OPEN = [[[-.88, -.8], [-.78, -.98], [-.6, -1.03], [-.42, -.86]], [[-1.22, -.2], [-1.08, -.25], [-.9, -.3], [-.62, -.2]], [[-1.46, .6], [-1.32, .62], [-1.16, .68], [-.94, .74]], [[-1.54, 1.42], [-1.4, 1.5], [-1.26, 1.52], [-1.1, 1.48]], [[-1.42, 2.12], [-1.28, 2.32], [-1.14, 2.36], [-1.02, 2.2]]];
// falling: the hem flies up and out behind her
const FALL = [[[-.76, -.86], [-.66, -1.04], [-.5, -1.08], [-.36, -.9]], [[-.92, -.3], [-.74, -.32], [-.54, -.34], [-.34, -.24]], [[-1.04, .34], [-.8, .4], [-.52, .46], [-.3, .5]], [[-1.32, .94], [-1.0, 1.14], [-.6, 1.22], [-.3, 1.14]], [[-1.74, 1.24], [-1.34, 1.62], [-.8, 1.84], [-.36, 1.74]]];
const WRAP = [[[-.74, -.55], [-.64, -.72], [-.48, -.76], [-.36, -.6]], [[-1.0, -.02], [-.8, -.05], [-.58, -.08], [-.36, -.1]], [[-1.1, .62], [-.8, .68], [-.42, .72], [-.02, .56]], [[-1.0, 1.24], [-.66, 1.36], [-.2, 1.38], [.3, 1.18]], [[-.72, 1.72], [-.42, 1.84], [-.04, 1.86], [.36, 1.7]]];
const ROWS = [{ v: .05, len: .17, n: 6, kind: "scale", wide: 1.55 }, { v: .1, len: .24, n: 7, kind: (h) => h < .5 ? "plain" : "covert" }, { v: .19, len: .3, n: 8 }, { v: .31, len: .32, n: 9 }, { v: .43, len: .33, n: 9, kind: (h) => h < .08 ? "broken" : "covert" }, { v: .48, len: .42, n: 7, kind: (h) => h < .1 ? "broken" : "primary", wide: 1.4, jit: .08 }, { v: .52, len: .48, n: 8, kind: (h) => h < .1 ? "broken" : "primary", wide: 1.35, jit: .07 }];
const ROWSC = [{ v: .05, len: .17, n: 5, kind: "scale", wide: 1.55 }, { v: .1, len: .24, n: 5, kind: (h) => h < .4 ? "plain" : "covert" }, { v: .19, len: .3, n: 6 }, { v: .31, len: .32, n: 6 }, { v: .43, len: .33, n: 6, kind: (h) => h < .08 ? "broken" : "covert" }, { v: .48, len: .42, n: 6, kind: (h) => h < .1 ? "broken" : "primary", wide: 1.4, jit: .08 }, { v: .52, len: .48, n: 6, kind: (h) => h < .1 ? "broken" : "primary", wide: 1.35, jit: .07 }];
function shutWings(st, o) {
  const { x, y, k, t = 0, openL = 0, openR = 0, wind = .3 } = st, br = brush(k, t, { rimL: st.rim === null ? "none" : undefined }), F = br.F, P = (p) => [x + p[0] * k, y + p[1] * k], dn = o.night ? .4 : 0;
  let front = ""; const at = {};
  for (const side of [1, -1]) {   // the screen-right wing lies under the left one
    const nm = side < 0 ? "L" : "R", e = side < 0 ? sm(0, 1, openL) * .4 : sm(0, 1, openR), S = surf(placeG(blendG(o.A, o.B, e), x, y, k, -side)), S0 = surf(placeG(o.A, x, y, k, -side)), rest = surf(placeG(o.rest ?? o.A, x, y, k, -side)), uv = o.hump, b0 = P(o.at[nm]), m0 = S0(...uv), h0 = rest(...uv), hc = [b0[0] + m0[0] - h0[0], b0[1] + m0[1] - h0[1]], rim = side < 0 ? 1 : 2, kb = k * o.hs * (side < 0 ? 1 : .96);
    if (e > .01) {   // behind the open wing: her inside, only dark
      front += fill(path(outline(S0, .3, .88)), mix(M.featD, E.ink, .5)) + rowsOn(br, S0, [{ v: .26, len: .5, n: 5, tone: -1.1 }, { v: .5, len: .5, n: 6, tone: -1.3, wide: 1.4 }].map((r) => ({ kind: "plain", ...r })), { seed: 21, t, wind, k });
      if (side > 0) { const c = sm(.15, .85, openR), hole = [[.3, .5], [.5, .3], [.84, .5], [1.02, 1.05], [.98, 1.62], [.68, 1.9], [.38, 1.7], [.28, 1.05]].map(P);
        front += fill(path(hole), mix(M.featD, E.ink, .72));
        // what was the second bump: her own foot, shut round nothing
        const f = P([.69, 1.17 - .1 * (1 - c)]); front += F.leg({ hip: [f[0] + k * .16, f[1] - k * .95], foot: f, joint: [f[0] + k * .2, f[1] - k * .42], w: 1.15, far: true, owner: "owl.R" }).svg + F.claw({ x: f[0], y: f[1] + k * .06, k: k * 1.2, side: -1, grip: 1, spread: .8, far: true, rim: 1 }).svg;
        for (let i = 0; i < 7; i++) { const a = P([.5 + i * .06, -.02 - .03 * (i % 3)]); front += br.put("plain", 150 + i, -1.15, a, [a[0] + (i - 3) * .02 * k, a[1] + k * (.5 + .16 * hash(i + 2))], k * .15); } }
    }
    // the child lies under the upper rows. When the wing falls open it stays where it is and the wing's edge passes over it
    let under = (o.dress ? lump : bump)(br, hc, kb, -side, { size: 1, ...(side < 0 ? st.bumpL : st.bumpR) }, t, { night: o.night, tilt: (side < 0 ? 21 : 14) - (o.dress ? 14 : 0), seed: side < 0 ? 7 : 12 });
    if (under && e > 0) { const id = LZ.uid("w"); under = e > .985 ? "" : `<clipPath id="${id}"><path d="${path(outline(S, 0, 1))}"/></clipPath><g clip-path="url(#${id})">${under}</g>`; }
    front += stroke(path(outline(S, 0, .9)), F.LW * 1.7, E.ink, mix(M.feat, M.featD, .35 + dn)) + taperLine(edgePts(S, .035, .0, .16, 6), F.LW * 1.1, { col: E.moonRim })
      + rowsOn(br, S, (o.dress ? ROWSC : ROWS).map((r) => ({ ...r, wide: r.wide ?? 1.42, jit: r.jit ?? .16, tone: (u, v, h, p) => (o.dress ? (u > .86 ? -.6 : u < .5 && h < .5 ? .35 : 0) - .8 * (1 - sm(.36, .74, Math.hypot(p[0] - hc[0], (p[1] - hc[1]) * .8) / k)) : u > .84 || (v < .34 && u > .62) ? -1 : u > .7 ? -.75 : u < .45 && h < .45 ? .4 : 0) - dn })), { seed: 3, t, wind, k, mid: { u: uv[0], y: hc[1] - (o.dress ? .43 : .29) * kb, svg: under } })
      + (o.night ? "" : (() => { const a = S(.3, .3), b = S(.3, .4); return F.bald(a[0], a[1], k * .345, k * .084, Math.atan2(b[1] - a[1], b[0] - a[0]) / D, 2); })())
      + shag(br, S, .05, .86, 20, k, 5, -dn, rim) + shag(br, S, .82, .97, 3, k * 1.2, 45, -dn, rim);
    // the front edge of an opening wing: long dark feathers over the cut
    if (e > 0) for (let i = 8; i >= 0; i--) { const v = .3 + i * .062; front += br.put("plain", 130 + i, -.8 - .2 * hash(i), S(.9, v), S(1.0 + .03 * hash(i), v + .17), k * .13); }
    if (side < 0 && openL > 0) { const q = slit(br, hc, k * .21, k * .34, 14, openL, { len: k * .44, n: 13, seed: 31, tone: () => -dn }); front += q.back + q.front; }
    at["bump" + nm] = hc; at["joint" + nm] = S(.5, 0); at["edge" + nm] = [.3, .5, .7, .9].map((v) => S(1, v));
  }
  at.slitL = [at.bumpL[0] - k * .06, at.bumpL[1] - k * .02]; at.slitR = [at.bumpL[0] + k * .08, at.bumpL[1] + k * .1];
  return { back: "", front: br.defs() + front, at };
}
// the two lumps, hh from her head: hip height, three quarters of the way out (LP.VIEWS.FRONT.bumpL / bumpR are the old places at k 370)
const COAT = { A: WING, B: OPEN, hump: [.46, .7], at: { L: [-.75, 1.38], R: [.755, 1.33] }, hs: 1.08, dress: 1 };
export const coat = (st = {}) => shutWings({ x: 570, y: 560, k: 370, ...st }, COAT);
export function wrapped(st = {}) {
  const s = { x: 590, y: 560, k: 330, edgeY: 1180, ...st }, W = shutWings(s, { A: WRAP, B: WRAP, hump: [.38, .7], at: { L: [-.64, 1.16], R: [.62, 1.08] }, hs: .96, night: 1 }), F = kit({ k: s.k, t: s.t ?? 0, rim: { side: -1, col: E.moonRim, a: 1 } });
  // the feet that hold the edge
  const c = [-1, 1].map((d) => F.claw({ x: s.x + d * .36 * s.k, y: s.edgeY - .06 * s.k, side: -d, grip: 1, spread: .95, rim: d < 0 ? 1 : 0 })); return { back: c.map((q) => q.svg).join("") + F.defs(), front: W.front, at: { ...W.at, tips: c.flatMap((q) => q.at.tips) } };
}
// 11: she comes down like a coat that falls. u 0..1 the fall (7 f, linear in time), settle 0..1 after it (10 f): the hem sinks last. dy = where head and body are now
export function land(u = 1, st = {}) {
  const s = { x: 570, y: 560, k: 370, settle: u >= 1 ? 1 : 0, ...st }, dy = -(s.from ?? 1750) * (1 - Math.min(1, u) ** 1.6), q = sm(0, 1, s.settle), sq = Math.sin(Math.PI * clamp(s.settle * 1.6)) * .05;
  const A = blendG(FALL, WING, (v) => u < 1 ? 0 : sm(v * .35, .65 + v * .35, s.settle)); return { ...shutWings({ ...s, y: s.y + dy + sq * s.k, wind: s.wind ?? lerp(1.6, .3, q) }, { ...COAT, A, rest: WING }), dy: dy + sq * s.k };
}

// THE SHORT WAY: she herself in her coat: A1's body and legs, neck, the coat, the head over it
export function owlCoat(st = {}, head = {}) {
  const roof = st.pose === "roof", v = roof ? { x: 590, y: 560, k: 330, yaw: -10 } : { x: 570, y: 560, k: 370, yaw: 0 }, s = { ...v, ...st }, W = roof ? wrapped(s) : s.fall !== undefined ? land(s.fall, s) : coat(s), dy = W.dy ?? 0, H = owlHead({ rim: { side: -1, col: E.moonRim, a: 1 }, x: s.x, y: s.y + dy, k: s.k, t: s.t ?? 0, yaw: s.yaw, ...head });
  let back = W.back, at = { ...W.at, head: H.at, dy };
  if (!roof) { // long legs: st.legs stretches them below the hip (1.08 hh), the ankles stand at 1.08 + 1.525 * legs; the socks hang closer together, in the gap
    const F0 = kit({ k: s.k, t: s.t ?? 0, seed: 3, rim: { side: -1, col: E.moonRim, a: 1 }, rim2: null, flat: null, wind: s.wind ?? 1 }), hipY = s.y + dy + 1.08 * s.k, lg = s.legs ?? 1, dn = ([a, b]) => [a, b > hipY ? hipY + (b - hipY) * lg : b], inX = (a) => s.x + (a - s.x) * .62;
    const KT = { ...F0, leg: (a) => F0.leg({ ...a, joint: dn(a.joint), foot: dn(a.foot) }), claw: (a) => F0.claw({ ...a, y: dn([a.x, a.y])[1] }), sock: (i, a, ...z) => F0.sock(i, inX(a), ...z), rattle: (a, ...z) => F0.rattle(inX(a), ...z) };
    const B = owlBody("front", { x: s.x, y: s.y + dy, k: s.k, t: s.t ?? 0, wings: "none", chest: 0, socks: s.socks, wind: s.wind, kit: KT }), nf = B.neckFrom; back = B.back + neck({ from: nf.from, dirFrom: nf.dirFrom, w0: nf.w0, w1: .205, to: H.at.neckTop, dirTo: H.at.neckDir - 180, k: s.k, wring: nf.wring, rim: { side: -1, col: E.moonRim, a: 1 } }) + B.front + F0.defs(); at = { ...B.at, ...at, footL: dn(B.at.footL), footR: dn(B.at.footR) }; }
  const front = pack(W.front + (H.back ?? "") + H.front); back = pack(back); return { svg: back + front, back, front, at };
}

// ---------- 2. the gate: two wings very close, primaries crossing like fingers. u 0..1 shut, up 0..1 torn upward out of the frame
const GS = [[[-330, -420], [-300, 380], [-280, 1180], [-260, 2100]], [[-60, -300], [-20, 420], [0, 1260], [0, 2200]], [[300, -190], [350, 520], [380, 1380], [360, 2260]], [[640, -130], [720, 640], [740, 1530], [690, 2330]]];
const GO = [[[-800, -300], [-760, 400], [-740, 1150], [-720, 1900]], [[-620, 60], [-570, 780], [-540, 1500], [-540, 2160]], [[-400, 520], [-310, 1230], [-270, 1900], [-320, 2460]], [[-190, 1060], [-70, 1760], [-40, 2300], [-130, 2780]]];
export function gate(u = 1, { up = 0, t = 0, k = 620 } = {}) {
  const br = brush(k, t, { barb: true }); let s = ""; if (up >= 1 || u <= 0) return ""; u = Math.min(1, u) ** .62;
  for (const side of [1, -1]) {   // the left wing closes last and lies on top
    const uu = side < 0 ? clamp(u * 1.08 - .08) : clamp(u * 1.04), G0 = blendG(GO, GS, (v) => sm(v * .22, .74 + v * .26, uu)), U = (v) => sm(0, 1, up * (1.25 - .25 * v)), G = G0.map((r, a) => r.map((p) => { const v = a / 3; return [(side < 0 ? p[0] : 1080 - p[0]) + side * U(v) * 260 * (1 - v), p[1] - U(v) * 2900 + (side > 0 ? 90 : 0) + U(v) * v * 340]; })), S = surf(G);
    s += stroke(path(outline(S, 0, .82)), 14, E.ink, mix(M.featD, E.ink, .3)) + rowsOn(br, S, [{ v: .0, len: .3, n: 9, tone: -.3 }, { v: .14, len: .32, n: 9, tone: (u, v, h) => h < .4 ? .3 : 0 }, { v: .27, len: .5, n: 11, kind: "primary", tone: (u, v, h) => h < .4 ? .3 : -.3, wide: 1.4, jit: .12 }, { v: .32, len: .7, n: 13, kind: (h) => h < .12 ? "broken" : "primary", tone: (u, v, h) => h < .3 ? .3 : -.6 * h, wide: 1.45, jit: .2 }], { seed: side < 0 ? 5 : 6, t, k, wind: .8, dir: 1 });
  }
  return br.defs() + s;
}

// ---------- 4. the walls: whole pictures of feathers
const LW = [[[640, -60], [760, -160], [960, -220], [1200, -260]], [[500, 420], [700, 380], [920, 360], [1180, 340]], [[566, 960], [760, 960], [960, 940], [1200, 920]], [[596, 1460], [780, 1520], [980, 1520], [1220, 1480]], [[500, 2060], [740, 2160], [980, 2180], [1240, 2140]]];
const RW = [[[520, -260], [340, -280], [120, -300], [-120, -300]], [[560, 380], [350, 360], [120, 340], [-120, 320]], [[566, 960], [340, 980], [110, 980], [-130, 960]], [[556, 1500], [330, 1540], [100, 1540], [-140, 1500]], [[640, 2060], [380, 2160], [120, 2180], [-140, 2140]]];
const WR = [{ v: -.02, len: .22, n: 6 }, { v: .1, len: .22, n: 6 }, { v: .21, len: .22, n: 7 }, { v: .32, len: .22, n: 7 }, { v: .43, len: .23, n: 7 }, { v: .54, len: .24, n: 7, kind: (h) => h < .1 ? "broken" : "covert" }, { v: .65, len: .42, n: 8, kind: (h) => h < .12 ? "broken" : "primary", wide: 1.4 }];
// the tips that close round Luz: [shut line, open line, half width, starts at, in front of her]
const TIPS = [[[-190, 720], [20, 800], [170, 900], [262, 1020]], [[-190, 900], [30, 980], [170, 1080], [250, 1210]], [[-190, 1090], [20, 1170], [150, 1270], [236, 1400]], [[-190, 1290], [10, 1370], [150, 1450], [268, 1560]], [[-190, 1480], [40, 1570], [210, 1610], [380, 1590]], [[-190, 1680], [60, 1760], [260, 1770], [450, 1690]]];
export function featherWall(view, st = {}) {
  const { t = 0 } = st;
  if (view === "FEATH") return feath(st);
  const L = view === "LEFTW", k = st.k ?? (L ? 430 : 470), br = brush(k, t), S = surf(L ? LW : RW), B = L ? [760, 1240] : [330, 1150], hs = L ? 1.3 : 1.2, b = { size: 1, breath: 0, stir: 0, ...st.bump }, sx = L ? 1 : -1;
  let back = stroke(path(outline(S)), br.F.LW * 1.8, E.ink, mix(M.feat, M.featD, .5)) + rowsOn(br, S, WR.map((r) => ({ wide: 1.5, jit: .12, ...r, tone: (u, v, h, p) => { const q = Math.hypot((p[0] - B[0]) / 260, (p[1] - B[1] - 200) / 170); return (u > .82 ? -.6 : u < .4 && h < .5 ? .35 : -.08) - (q < 1 ? .5 * (1 - q) + .2 : 0) - (L ? .75 * (1 - sm(170, 380, Math.hypot(p[0] - 700, (p[1] - 500) * .9))) : 0); } })), { seed: L ? 12 : 14, t, wind: st.wind ?? .25, k, mid: { u: .3, y: crownOf(B, k * hs) + .1 * k, svg: bump(br, B, k * hs, sx, b, t, { tilt: L ? 14 : 21, seed: L ? 12 : 7 }) } })
    + shag(br, S, .04, .97, 22, k * 1.1, 50, 0, L ? 1 : 2) + [[.66, .3, 170, 24], [.42, .72, 130, 20]].map(([u, v, l, w], i) => { const a = S(u, v), c = S(u, v + .05); return br.F.bald(a[0], a[1], l, w * 1.6, Math.atan2(c[1] - a[1], c[0] - a[0]) / D, i * 4 + 3); }).join(""), front = "";
  const at = { bump: B, slitL: [402, 1190], slitR: [438, 1300], edge: [.3, .45, .6, .75, .9].map((v) => S(0, v)) };
  if (!L && st.arms > 0) { const q = slit(br, [392, 1240], 128, 190, 14, st.arms, { len: 270, n: 13, seed: 33, over: 4 }); back += q.back; front += q.front; }
  if (L && st.tips > 0) TIPS.forEach((C, i) => {
    const p = sm(i * .1 - .06, i * .1 + .44, st.tips), a = (1 - p) * (.85 + .06 * i), piv = [-240, C[0][1] + 260], C1 = C.map((c, m) => { const an = -a * (.55 + .45 * m / 3), x = c[0] - piv[0], y = c[1] - piv[1]; return [piv[0] - 330 * (1 - p) + x * Math.cos(an) - y * Math.sin(an), piv[1] + x * Math.sin(an) + y * Math.cos(an)]; });
    if (p <= 0) return; const f = bent(C1, 62 + 8 * hash(i), { seed: i + 2, tone: i > 3 ? .1 : -.35, lw: 7, rim: 1 }); if (i > 3) front += f; else back = f + back; });
  return { back: "" + back, front, at, defs: 0, ...((d) => ({ back: d + back, front }))(br.defs()) };
}
// nothing but feathers, 3x. bump at (540, 960) r 330: rise 0..1 lifts it one row after the other, part 0..1 opens it for the foot
function feath({ t = 0, rise = 0, part = 0, k = 640, base = .55 } = {}) {
  const br = brush(k, t, { barb: true, wind: 0 }), C = [540, 960], Rr = 400, G = [0, .25, .5, .75, 1].map((v) => [0, .25, .5, .75, 1].map((u) => [lerp(-110, 1190, u) + 30 * Math.sin(v * 5), lerp(-420, 2200, v) + 60 * Math.sin(u * Math.PI)])), S0 = surf(G);
  const lift = (p) => { const row = clamp((p[1] - (C[1] - Rr)) / (Rr * 2)); return sm(row * .38, row * .38 + .62, rise); };
  const warp = (p, tip) => { const dx = p[0] - C[0], dy = p[1] - C[1], r = Math.hypot(dx, dy * .92) / Rr, g = Math.exp(-((r / .95) ** 4)), l = lift(p), m = g * (.42 * base + .07 * l); return [p[0] + dx * m, p[1] + dy * m - g * (60 * base + (tip ? 40 : 22) * l)]; };
  const S = (u, v) => warp(S0(u, v), false), tone = (u, v, h, p) => { const dx = (p[0] - C[0]) / Rr, dy = (p[1] - C[1]) / Rr, r = Math.hypot(dx, dy); if (r < 1.06) return lerp(1, -.1, clamp((dy * .8 + dx * .25 + .85) / 1.7)) + .1 * h; return r < 1.6 && dy > .1 ? lerp(-1.3, -.6, (r - 1.06) / .54) : -.5 - .25 * h; };
  const rows = Array.from({ length: 9 }, (_, i) => ({ v: -.1 + i * .112, len: .235, n: 8 + (i % 2), tone, wide: 1.45, jit: .13, kind: (h) => h < .07 ? "broken" : h < .24 ? "plain" : "covert" }));
  const puff = (a, b, u, v, L) => { const w = warp(S0(u, v + L), true); b[1] += w[1] - S(u, v + L)[1]; }, O = { seed: 19, t, wind: 0, k, puff };
  // the shadow under the hump: a hand-cut crescent between the rows that run over it and the rows below
  const y0 = C[1] + 250 - 16 * rise, cres = path([[C[0] - 430, y0 - 160], [C[0] + 430, y0 - 170], [C[0] + 400, y0 + 60], [C[0] + 230, y0 + 208], [C[0] - 10, y0 + 262 + 14 * rise], [C[0] - 250, y0 + 214], [C[0] - 410, y0 + 60]]);
  let back = `<rect x="-60" y="-60" width="1200" height="2040" fill="${mix(M.featD, E.ink, .35)}"/>` + rowsOn(br, S, rows.slice(6), O) + fill(cres, mix(M.featD, E.ink, .7), .78) + rowsOn(br, S, rows.slice(0, 6), { ...O, seed: 23 });
  let front = ""; if (part > 0) { const q = slit(br, [540, 985], 225, 300, 0, part, { len: 440, seed: 41, n: 13, over: 4, down: 5, tone: (a) => .45 - .5 * Math.max(0, Math.sin(a)) }); back += q.back; front = q.front; }
  return { back: br.defs() + back, front, at: { bump: C, hole: [540, 1000], slitL: [480, 900], slitR: [600, 900] } };
}
