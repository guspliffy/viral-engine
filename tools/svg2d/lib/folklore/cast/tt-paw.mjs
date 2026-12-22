// Teke Teke: HANDS of the half bodies (her frostbite claws, Hana's mitten hand with darkening tips), the grip round an ankle, the hand of frost. A1, 22 Dec 2026. Usage: header of tt-half.mjs.
// SIMPLE HANDS: one palm, a thumb, three short lobes, one outline. Hers end in ONE long hooked claw each. Unit = one hand (S px); wrist at 0,0; ang 0 = works toward screen right, thumb up (side 1).
import * as TT from "../../legend-tt-look.mjs";
import { logHand } from "../../limbs.mjs";
import { D, f1, l2, sm, jit, dist, path, poly, tube, sample, line, fill, lw, solid, needles, icicle } from "./tt-ink.mjs";
const { M, E, hash, lerp, clamp, mix } = TT;
export const SIZE = { teke: .8, hana: .56 };
// lobe: [root, joint, tip, claw end], widths root / tip. Order = drawing order
const P0 = [[-.1, -.12], [.12, -.19], [.32, -.23], [.48, -.19], [.54, -.04], [.48, .12], [.3, .17], [.1, .15], [-.1, .12]];
export const PAWS = {
  plant: { palm: [[-.12, -.1], [.08, -.17], [.28, -.25], [.46, -.24], [.54, -.12], [.44, .02], [.26, .07], [.08, .1], [-.12, .1]], L: [[[.34, -.16], [.68, -.36], [.93, -.17], [1.0, .33]], [[.3, -.08], [.58, -.2], [.74, .0], [.72, .42]], [[.2, -.02], [.36, -.03], [.45, .13], [.34, .5]], [[.08, .02], [.1, .08], [.07, .17], [-.1, .42]]], w: [.125, .078], grip: [.5, .2] },
  flat: { palm: P0, L: [[[.12, -.08], [.26, -.25], [.4, -.31], [.56, -.3]], [[.38, -.11], [.64, -.14], [.84, -.09], [1.04, .08]], [[.4, .0], [.68, .01], [.88, .06], [1.06, .22]], [[.36, .1], [.58, .14], [.74, .2], [.88, .36]]], w: [.105, .075], grip: [.5, .02] },
  open: { palm: P0, L: [[[.12, -.1], [.18, -.34], [.32, -.5], [.68, -.54]], [[.4, -.12], [.7, -.34], [.95, -.4], [1.36, -.12]], [[.44, -.01], [.78, -.09], [1.02, -.05], [1.36, .3]], [[.38, .1], [.66, .2], [.84, .3], [.96, .7]]], w: [.112, .078], grip: [.62, .0] },
  // round a leg that crosses at x = .55: lobes over the front, thumb behind
  grip: { palm: [[-.1, -.12], [.08, -.21], [.25, -.25], [.38, -.2], [.42, -.02], [.38, .15], [.24, .2], [.08, .17], [-.1, .12]], L: [[[.2, -.14], [.44, -.26], [.68, -.27], [.86, -.18]], [[.26, -.12], [.58, -.2], [.86, -.13], [1.02, .2]], [[.28, .01], [.6, -.02], [.85, .06], [.93, .4]], [[.24, .12], [.5, .16], [.7, .25], [.7, .56]]], w: [.105, .078], grip: [.55, .0] },
  gripOpen: { palm: [[-.1, -.12], [.08, -.21], [.25, -.25], [.38, -.2], [.42, -.02], [.38, .15], [.24, .2], [.08, .17], [-.1, .12]], L: [[[.18, -.14], [.3, -.38], [.44, -.52], [.68, -.56]], [[.26, -.13], [.5, -.4], [.66, -.62], [1.04, -.66]], [[.28, .01], [.6, -.17], [.82, -.33], [1.22, -.2]], [[.24, .12], [.48, .28], [.66, .37], [.92, .68]]], w: [.105, .072], grip: [.55, .0] },
  fist: { palm: P0.map(([x, y]) => [x * .85, y * 1.1]), L: [[[.28, -.12], [.44, -.15], [.54, -.1], [.52, .06]], [[.28, .0], [.46, .0], [.56, .04], [.52, .18]], [[.24, .11], [.4, .14], [.49, .18], [.44, .3]], [[.12, -.12], [.27, -.22], [.42, -.17], [.5, -.06]]], w: [.105, .085], grip: [.4, 0] },
};
const mixP = (a, b, u) => { const U = Array.isArray(u) ? u : [u, u, u, u], m = (U[0] + U[1] + U[2] + U[3]) / 4; return { palm: a.palm.map((p, i) => l2(p, b.palm[i], m)), L: a.L.map((L, j) => L.map((p, i) => l2(p, b.L[j][i], sm(U[j])))), w: l2(a.w, b.w, m), grip: l2(a.grip, b.grip, m) }; };
// skin of a hand: hers black, Hana's by stage: 1 living, 2 grey blue with black tips, 3 black to the wrist, short claws
export const skinOf = (who, stage = 1) => who === "teke" ? { f: M.tskin, s: M.tskinS, l: M.tskinL, hand: M.black, handL: M.blackL, tip: M.black, claw: 1 } : (() => { const g = clamp(stage - 1, 0, 1), h = clamp(stage - 2, 0, 1), f = mix(mix(M.skin, M.h2skin, g), M.h3skin, h), s = mix(mix(M.skinS, M.h2skinS, g), M.h3skinS, h); return { f, s, l: mix(mix(M.skinL, M.h2skinL, g), M.h3skinL, h), hand: mix(f, M.black, h), handL: mix(mix(M.skinL, M.h2skinL, g), M.blackL, h), tip: mix(f, M.black, clamp(g * 1.2)), claw: h * .55 }; })();
export function paw(pose, o) {
  const who = o.who ?? "teke", K = skinOf(who, o.stage ?? 1), k = o.k, Sz = SIZE[who] * k * (o.size ?? 1), side = o.side ?? 1, a = (o.ang ?? 0) * D, c = Math.cos(a), s = Math.sin(a), T = (p) => { const x = p[0] * Sz, y = p[1] * Sz * side; return [o.x + x * c - y * s, o.y + x * s + y * c]; };
  const A = PAWS[pose], P = o.to ? mixP(A, PAWS[o.to], o.u ?? 0) : A, w = lw(k), teke = who === "teke", fat = teke ? 1 : 1.06, cl = K.claw * (o.claw ?? 1), under = o.under ?? [];
  const lobe = (L) => { const e = l2(L[2], L[1], teke ? 0 : .06), C = sample([l2(L[0], L[1], -.25), L[0], L[1], e].map(T), 3); return { d: path(tube(C, (u) => Sz * fat * (lerp(P.w[0], P.w[1], u) + (teke ? .022 * Math.exp(-(((u - .62) / .13) ** 2)) : 0)))), C }; };
  const claw = (L) => { if (cl < .05) return ""; const t = L[2], e = l2(t, L[3], cl), dx = t[0] - L[1][0], dy = t[1] - L[1][1], q = Math.hypot(dx, dy) || 1, m = [t[0] + dx / q * dist(t, e) * .52, t[1] + dy / q * dist(t, e) * .52], C = sample([l2(t, L[1], .22), t, l2(l2(t, e, .5), m, .62), e].map(T), 3), wd = Sz * P.w[1] * .92; const d = path(tube(C, (u) => wd * Math.max(.03, 1 - Math.max(0, u - .2) / .8) ** .75, { tip: false })); return solid([{ d, f: E.ink === "" ? "" : M.claw }], { w: w * .6, rim: o.rim === false ? null : E.rimIce, ry: -.7, rw: .2 }) + line(C.slice(2, 9).map((p) => [p[0] - s * 0 - wd * .28, p[1] - wd * .12]), w * .65, M.clawL, { a: .3, b: .7, st: 1 }); };
  const parts = (idx, palm) => { const list = [], q = idx.map((i) => lobe(P.L[i])); q.forEach((l, j) => list.push({ d: l.d, f: K.hand, in: shade(l.C, idx[j]) })); if (palm) list.push({ d: path(P.palm.map(T)), f: K.hand, in: palmIn() }); return list; };
  const shade = (C, i) => { const N = C.length - 1; let q = line(C.slice(1).map((p) => { const n = [-s * side, c * side]; return [p[0] + n[0] * Sz * .055, p[1] + n[1] * Sz * .055]; }), Sz * .075, mix(K.hand, E.ink, teke ? .45 : .16), { a: .05, b: .1, st: 1 }) + line(C.slice(2, N).map((p) => [p[0] + s * side * Sz * .035, p[1] - c * side * Sz * .035]), Sz * .03, K.handL, { a: .4, b: .5, op: .8, st: 1 }); if (!teke && K.tip !== K.hand) q += line([...C.slice(N - 4), l2(C[N], C[N - 1], -1.2)], Sz * .3, K.tip, { a: .7, b: 0, st: 1 }); return q; };
  const palmIn = () => fill(path([[-.1, .05], [.2, .05], [.4, .0], [.6, .1], [.4, .3], [-.1, .3]].map(T)), mix(K.hand, E.ink, teke ? .4 : .16), .9) + fill(path([[.02, -.13], [.2, -.18], [.4, -.19], [.42, -.13], [.2, -.11]].map(T)), K.handL, .7) + (teke ? [[.1, -.05, .3, -.12], [.16, .02, .36, -.03]].map(([x, y, X, Y]) => line([T([x, y]), T([X, Y])], w * .5, mix(K.hand, E.ink, .6), { st: 1 })).join("") : "") + (K.claw > .3 ? frostSpeck(T, o.seed ?? 1, w) : "");
  const draw = (idx, palm) => { const cs = idx.map((i) => claw(P.L[i])).join(""); const body = solid(parts(idx, palm), { w: w * .95, rim: o.rim === false ? null : K.claw > .3 ? E.rimIce : o.rimCol ?? null, ry: -.85, rw: .3 }); return cs + body + (idx.length > 1 ? idx.slice(0, -1).map((i) => { const L = P.L[idx[idx.indexOf(i) + 1]]; return ""; }).join("") : ""); };
  const top = [0, 1, 2, 3].filter((i) => !under.includes(i)), un = under.length ? draw(under, false) : "";
  let ov = draw(top, o.palm !== false);
  // the cut between two lobes: one short dark line from the crook back into the palm
  for (const i of top.slice(1)) { const j = top[top.indexOf(i) - 1], A1 = l2(P.L[i][0], P.L[i][1], .62), B1 = l2(P.L[j][0], P.L[j][1], .62), m = l2(A1, B1, .5), r = l2(l2(P.L[i][0], P.L[j][0], .5), m, .25); ov += line([r, m].map(T), w * .7, E.ink, { a: .8, b: 0, st: 1 }); }
  const at = { wrist: [o.x, o.y], palm: T([.28, 0]), tip: T(P.L[1][2]), claw: T(P.L[1][3]), grip: T(P.grip) };
  logHand({ owner: o.owner ?? `${who}.hand`, wrist: at.wrist, tip: at.tip, grip: at.grip, pose, headH: k, big: teke || K.claw > .3, ...(o.log ?? {}) });
  return { under: un, over: ov, svg: un + ov, at };
}
const frostSpeck = (T, seed, w) => { let d = ""; for (let i = 0; i < 9; i++) { const p = [-.08 + .3 * hash(seed + i), -.14 + .24 * hash(seed + i * 3)], l = .03 + .04 * hash(i * 5 + seed); d += poly([T([p[0] - l, p[1] - l * .4]), T(p), T([p[0] + l * .6, p[1] - l])], false); } return `<path d="${d}" fill="none" stroke="${M.frost}" stroke-width="${f1(w * .35)}" stroke-linecap="round" opacity=".85"/>`; };
// ---------- GRIP: a hand round an ankle. tg = { x, y (middle of the ankle), k (px per hh of the LEG's owner), ang (deg the leg leans, 0 = upright) }; st.from = the wrist's side ("left" | "right") or st.wrist [x, y]
export function grip(tg, st = {}) {
  const who = st.who ?? "teke", kh = st.k ?? tg.k * (who === "teke" ? 1.15 : 1), sd = st.wrist ? (st.wrist[0] <= tg.x ? 1 : -1) : st.from === "right" ? -1 : 1, S = SIZE[who] * kh * (st.size ?? 1);
  const base = (tg.ang ?? 0) + (sd > 0 ? 0 : 180), ang = st.ang ?? (st.wrist ? Math.atan2(tg.y - st.wrist[1], tg.x - st.wrist[0]) / D : base), g = PAWS.grip.grip[0] * S, wr = st.wrist && st.free ? st.wrist : [tg.x - Math.cos(ang * D) * g, tg.y - Math.sin(ang * D) * g];
  const op = st.open ?? 0, U = Array.isArray(op) ? op : [clamp(op * 4 - 3), clamp(op * 4), clamp(op * 4 - 1), clamp(op * 4 - 2)];       // one lobe after the other, the thumb last
  const p = paw("grip", { x: wr[0], y: wr[1], k: kh, ang, side: sd * (st.side ?? 1), who, stage: st.stage, size: st.size, to: "gripOpen", u: U, under: [0], owner: st.owner ?? `${who}.grip`, rim: st.rim, log: { holds: "ankle", ...(st.log ?? {}) } });
  const press = U[1] < .5 ? line([[-.12, -.03], [.0, .02], [.13, -.02]].map(([a, b]) => [tg.x + a * tg.k, tg.y + S * .33 + b * tg.k]), lw(tg.k) * .9, E.ink, { op: .35 }) : "";
  return { under: p.under, over: press + p.over, at: p.at, ang };
}
// ---------- the hand of frost: lies ON the leg, bends round it. x, y = middle of the ankle, k = px per hh of the leg, r = half the leg's width (hh), u 0..1 grows in 6 f, melt 0..1
export function frostHand({ x, y, k, ang = 0, u = 1, melt = 0, r = .125, from = "left", size = 1 }) {
  if (u <= 0) return ""; const e = sm(u), sd = from === "right" ? -1 : 1, c = Math.cos(ang * D), s = Math.sin(ang * D), w = lw(k);
  // flat print, unit hh: x round the leg, y along it. It is rolled over the round of the leg: x -> r sin(x / r)
  const R = (p) => { const a = clamp(p[0] * size / r, -1.5, 1.5), X = Math.sin(a) * r * sd * 1.02, Y = p[1] * size + (1 - Math.cos(a)) * .035; return [x + (X * c - Y * s) * k, y + (X * s + Y * c) * k]; };
  const pr = [[-.17, -.075], [-.1, -.098], [-.03, -.09], [.0, -.03], [-.005, .045], [-.05, .095], [-.12, .095], [-.18, .06]];
  const L = [[[-.11, -.06], [-.085, -.18], [-.035, -.27], .027], [[-.03, -.06], [.06, -.12], [.15, -.155], .023], [[-.02, .0], [.08, -.012], [.175, -.012], .024], [[-.05, .06], [.05, .095], [.14, .14], .023]];
  const g = (q, i) => clamp(e * 1.7 - i * .14), fuzz = (P, sd2) => P.flatMap((p, i) => { const b = P[(i + 1) % P.length], m = l2(p, b, .5), l = dist(p, b), n = [(b[1] - p[1]) / (l || 1), -(b[0] - p[0]) / (l || 1)], h = k * .008 * (.4 + hash(sd2 + i * 3.3)); return [[p[0], p[1], 1], [m[0] + n[0] * h, m[1] + n[1] * h, 1]]; });
  const parts = [], mk = (P, i) => { const F = fuzz(P, i * 7 + 1); return path(F); }, m0 = R([-.05, 0]);
  L.forEach(([a, b, t, wd], i) => { const q = g(0, i + 1); if (q <= .05) return; parts.push(mk(tube(sample([R(l2(a, b, -.2)), R(a), R(l2(a, b, q)), R(l2(l2(a, b, q), t, q))], 2), () => wd * k * size * (.6 + .4 * q)), i + 2)); });
  parts.push(mk(sample([...pr, pr[0]].map((p) => l2(m0, R(p), clamp(e * 2.2))), 2).slice(0, -1), 1));
  const d = parts.join(""), op = 1 - .85 * melt; let o = `<g opacity="${f1(op)}"><path d="${d}" fill="${M.ice}" stroke="${mix(M.tskinS, M.ice, .35)}" stroke-width="${f1(w * .9)}" stroke-linejoin="round"/><path d="${d}" fill="${M.frostL}"/>`;
  // crystals inside, so it is ice and not paint; the lobes stay clear
  for (let i = 0; i < 6; i++) { const a = R([-.13 + .13 * hash(i * 3), -.06 + .13 * hash(i * 7)]), l = k * .035 * e; for (const v of [0, 60, 120]) { const q = (v + 40 * hash(i)) * D; o += `<path d="M${f1(a[0] - Math.cos(q) * l)} ${f1(a[1] - Math.sin(q) * l)}L${f1(a[0] + Math.cos(q) * l)} ${f1(a[1] + Math.sin(q) * l)}" stroke="${mix(M.ice, M.sheetL, .5)}" stroke-width="${f1(w * .3)}"/>`; } }
  if (melt > 0) for (let i = 0; i < 3; i++) { const p = R([-.08 + i * .07, .09]), l = k * .1 * melt * (.6 + .5 * hash(i)); o += line([p, [p[0], p[1] + l]], w * .8, M.ice, { a: .6, b: 0, st: 1 }); }
  return o + "</g>";
}
