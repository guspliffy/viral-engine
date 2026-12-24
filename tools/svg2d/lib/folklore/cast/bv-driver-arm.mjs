// The driver's arm: shiny black sleeve, a forearm thin as a stick, the watches of everyone who told him. Usage: bv-driver.mjs header.
import * as BV from "../../legend-bv-look.mjs";
import { WATCHES, TIME } from "../../legend-bv-plan.mjs";
import { watch } from "../../legend-bv-clock.mjs";
import { logArm } from "../../limbs.mjs";
import { sp, fill, inkP, brush, tube, f1 } from "./bv-driver-kit.mjs";
import { hand as drawHand, tone } from "./bv-driver-hand.mjs";
const { mix, clamp, lerp, hash } = BV, DEG = 180 / Math.PI;
export function arm({ from = [420, 1000], elbow = null, wrist = [860, 1560], w = 60, out = 1, slip = 1, wear = "free", push = 0, t = 0, tick = null, hand = null, light = [-0.6, -0.8], owner = "driver", watches = true, inside = 5 } = {}) {
  const M = BV.M, E = BV.E, T0 = tick ?? t, big = w > 150, ink = Math.max(3, Math.min(11, w * 0.055));
  // ---- two straight bones: they come out along the first one, then the forearm lets itself down
  const d1 = Math.atan2((elbow || wrist)[1] - from[1], (elbow || wrist)[0] - from[0]), l1 = elbow ? Math.hypot(elbow[0] - from[0], elbow[1] - from[1]) : 0, d2 = elbow ? Math.atan2(wrist[1] - elbow[1], wrist[0] - elbow[0]) : d1, fe = elbow ? Math.hypot(wrist[0] - elbow[0], wrist[1] - elbow[1]) : 14 * w, len = elbow ? l1 + fe : Math.hypot(wrist[0] - from[0], wrist[1] - from[1]), trav = Math.max(0, out) * len;
  let da = d2 - d1; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
  const e0 = trav - fe, El = [from[0] + Math.cos(d1) * e0, from[1] + Math.sin(d1) * e0], fa = d1 + da * clamp((out - 0.45) / 0.5), Wr = elbow ? [El[0] + Math.cos(fa) * fe, El[1] + Math.sin(fa) * fe] : [from[0] + Math.cos(d1) * trav, from[1] + Math.sin(d1) * trav], a2 = elbow ? fa : d1;
  const raw = (d) => d <= fe ? [Wr[0] - Math.cos(a2) * d, Wr[1] - Math.sin(a2) * d] : [El[0] - Math.cos(d1) * (d - fe), El[1] - Math.sin(d1) * (d - fe)], G = w * 0.85, bow = (d) => w * 0.13 * Math.sin(Math.PI * clamp(d / Math.min(fe, 12 * w)));
  const pos = (d) => { const a = raw(d - G), b = raw(d), c = raw(d + G), q = [(a[0] + b[0] * 2 + c[0]) / 4, (a[1] + b[1] * 2 + c[1]) / 4]; return [q[0] + Math.sin(a2) * bow(d), q[1] - Math.cos(a2) * bow(d)]; }, ang = (d) => { const a = pos(d + w * 0.3), b = pos(d - w * 0.3); return Math.atan2(b[1] - a[1], b[0] - a[0]); };
  const hl = hand ? (hand.L ?? 5.4 * w) : 5.4 * w, hw = Math.min(0.42 * w, hl * 0.056), H = (d) => { const q = d / w; return lerp(hw, w * 0.5, clamp(q / 3.2) ** 0.7) + w * 0.035 * Math.exp(-(((q - 0.35) / 0.32) ** 2)) + (elbow ? w * 0.07 * Math.exp(-(((d - fe) / (0.7 * w)) ** 2)) : 0); };
  const full = elbow ? Math.max(8 * w, Math.min(11.5 * w, len - 1.9 * w)) : 11.5 * w, cuffMax = big ? full + w : Math.min(full + 0.55 * w, trav - 0.75 * w), cuff = Math.max(Math.min(0.5 * w, trav - 0.3 * w), lerp(0.55 * w, cuffMax, clamp(slip))), sleeve = trav - cuff > 0.1 * w;
  const line = (a, b, st = 0.5 * w) => { const k = Math.max(3, Math.ceil((b - a) / st)), c = [], h = [], D = []; for (let i = 0; i <= k; i++) { const d = lerp(b, a, i / k); c.push(pos(d)); h.push(d); } return { c, D: h }; };   // from the shoulder side to the wrist
  let front = "", back = "";
  if (trav < 2) return { back, front, at: { wrist: Wr, elbow: El, cuff: from, ang: a2 * DEG, free: Wr } };
  logArm({ owner: owner + ".R", shoulder: pos(trav), elbow: elbow && e0 > 0 ? El : null, wrist: Wr, headH: 545, headW: 215, handLen: hl, sleeveW: w * 1.9, edge: true, creature: true });
  // ---- bare skin
  const C = tone(0), sk = line(-0.06 * w, Math.min(trav, cuff + 0.7 * w)), T = tube(sk.c, sk.D.map(H), light), id = BV.uid("a"), O = [...T.edge(-1), ...T.edge(1).reverse()], d = sp(O, true, 0.9);
  front += `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${C.b}"/><g clip-path="url(#${id})">`;
  const md = Math.floor(T.N / 2), sg = T.q[md] > 0 ? 1 : -1, wv = (v, k) => (i) => sg * (v + k * Math.sin(i * 1.3 + 1) + 0.06 * (hash(i + 2) - 0.5));
  front += fill([...T.edge(wv(0.12, 0.07)), ...T.edge(1.4 * sg).reverse()], C.d, 1, 0.9) + fill([...T.edge(wv(0.52, 0.06)), ...T.edge(1.4 * sg).reverse()], C.dd, 0.9, 0.9);
  // bone and two sinews under skin that is too thin
  front += brush(T.edge((i) => sg * (-0.5 + 0.06 * Math.sin(i * 0.9))), w * 0.05, w * 0.03, C.l, 1, w * 0.13) + brush(T.edge((i) => sg * (-0.18 + 0.05 * Math.sin(i))), w * 0.03, w * 0.05, C.d, 1, w * 0.03) + brush(T.edge((i) => sg * (-0.02 + 0.04 * Math.cos(i))), w * 0.02, w * 0.05, C.l, 0.6, w * 0.05) + brush(T.edge((i) => sg * (0.34 + 0.05 * Math.sin(i * 1.1))), w * 0.03, w * 0.03, C.dd, 0.8, w * 0.03);
  const at2 = (dd, v) => { const p = pos(dd), a = ang(dd), h = H(dd); return [p[0] - Math.sin(a) * h * v, p[1] + Math.cos(a) * h * v]; };   // v + = clockwise of the way to the hand
  const across = (dd, v0, v1, bulge = 0.12) => [0, 0.25, 0.5, 0.75, 1].map((q) => at2(dd - bulge * w * Math.sin(Math.PI * q), lerp(v0, v1, q)));
  // vein
  front += brush([at2(w * 1.2, -0.3), at2(w * 2.6, 0.1), at2(w * 4.1, -0.12), at2(w * 6, 0.2)], w * 0.02, w * 0.02, mix(C.d, M.waxB, 0.45), 0.8, w * 0.025);
  // the free place: pale, smooth, with the print of nothing yet
  const fr = 0.52 * w; front += fill([...across(fr - 0.3 * w, -1.1, 1.1), ...across(fr + 0.3 * w, 1.1, -1.1).map((p) => p)], mix(C.l, E.iceL, 0.35), 0.72, 0.9) + fill([...across(fr - 0.3 * w, 0.1 * sg, 1.2 * sg), ...across(fr + 0.3 * w, 1.2 * sg, 0.1 * sg)], mix(C.d, C.l, 0.35), 0.9, 0.9) + brush(across(fr - 0.32 * w, -1.05, 1.05), 1, 1, C.d, 1, w * 0.045) + brush(across(fr + 0.32 * w, -1.05, 1.05), 1, 1, C.d, 1, w * 0.045);
  front += brush(T.edge(-0.92 * sg), w * 0.03, w * 0.03, E.ice, 0.9, w * 0.05) + `</g>` + inkP(sp(T.edge(-1), false, 0.9), ink, 3, BV.INK, 0.9) + inkP(sp(T.edge(1), false, 0.9), ink, 6, BV.INK, 0.9);
  // ---- his hand sits on the wrist
  let H2 = null; if (hand) { H2 = drawHand({ ang: a2 * DEG, light, owner, ink: Math.max(3, ink * 0.95), ...hand, L: hl, x: Wr[0], y: Wr[1], from: null, tipAt: null }); front = H2.back + front + H2.front; }
  // ---- the watches, from the elbow down to the wrist, each a little askew
  if (watches) {
    const list = WATCHES.map((v, i) => ({ ...v, i, d: v.at * full + push * 0.55 * w * (1 - v.at * 0.9) })).filter((v) => v.kind !== "free");
    if (wear === "hers") list.unshift({ at: 0, i: 0, d: 0.62 * w, kind: "hers", strap: "B", size: 0.86, time: TIME[31].hers, phase: 0 });
    for (const v of list.reverse()) {
      const r = w * (big ? 0.4 : 0.41) * v.size; if (v.d > trav - (big ? -w : 0.3 * w) || v.d > cuff + (sleeve ? 0.35 * w : 1e9)) continue;
      const p = pos(v.d), h = H(v.d); if (p[0] < -r * 2.4 || p[0] > 1080 + r * 2.4 || p[1] < -r * 2.4 || p[1] > 1920 + r * 2.4) continue;
      let a = ang(v.d) * DEG; while (a > 90) a -= 180; while (a <= -90) a += 180; const j = (hash(v.i * 7 + 1) - 0.5) * (v.kind === "tiny" ? 26 : 15), off = v.kind === "tiny" ? (v.i % 2 ? 0.26 : -0.22) * w : (hash(v.i * 3 + 5) - 0.5) * 0.1 * w, q = [p[0] - Math.sin(ang(v.d)) * off, p[1] + Math.cos(ang(v.d)) * off];
      const S = v.time[2] + v.phase + T0, mm = v.time[1] + Math.floor(S / 60), sw = r * (v.kind === "tiny" ? 0.42 : 0.62);
      // the strap goes right round: its shadow on the skin, its edge behind the arm
      front += brush(across(v.d - sw * 1.25, -0.98, 0.98, 0.05), w * 0.05, w * 0.05, BV.INK, 0.42, w * 0.07);
      front += watch(v.time[0], mm, S % 60, { x: q[0], y: q[1], r, kind: v.kind, strap: v.strap, len: v.kind === "hers" ? h * 1.3 - r * 0.8 + 0.06 * w : Math.max(r * 0.22, h * 1.09 + Math.abs(off) * 0.6 - r * 0.8), curl: v.kind === "hers" ? 0.12 : 0.3, rot: a + j, seed: v.i + 3 });
    }
  }
  // ---- the sleeve
  if (sleeve) {
    const sw = (dd) => w * (0.94 + 0.16 * Math.exp(-(((dd - cuff) / (0.5 * w)) ** 2)) + 0.06 * Math.sin(dd / w * 2.3) + 0.05 * Math.sin(dd / w * 5.1 + 1)) + (elbow ? 0.1 * w * Math.exp(-(((dd - fe) / w) ** 2)) : 0), mk = (a, b, dk, end) => {
      const l = line(a, b, 0.42 * w), S = tube(l.c, l.D.map(sw), light), s0 = S.q[S.N >> 1] > 0 ? 1 : -1, D = (c) => dk > 0 ? mix(c, M.hole, dk) : c, id2 = BV.uid("z"), n = S.N - 1;
      const hemP = end ? [[-0.62, 0.17], [-0.3, 0.27], [0.02, 0.25], [0.35, 0.3], [0.7, 0.16]].map(([v, f], i) => { const p = S.at(n, v), aa = ang(a); return [p[0] + Math.cos(aa) * w * (f + 0.05 * hash(i + 3)), p[1] + Math.sin(aa) * w * (f + 0.05 * hash(i + 3))]; }) : [], O2 = [...S.edge(-1), ...hemP, ...S.edge(1).reverse()], d3 = sp(O2, true, 0.8);
      let s = (end ? fill(hemP.map(([x, y]) => [x + Math.cos(ang(a)) * w * 0.14, y + Math.sin(ang(a)) * w * 0.14]).concat([S.at(n, 0.8), S.at(n, -0.8)]), BV.INK, 0.42) : "") + `<clipPath id="${id2}"><path d="${d3}"/></clipPath><path d="${d3}" fill="${D(M.coat2)}"/><g clip-path="url(#${id2})">`;
      s += fill([...S.edge((i) => s0 * (0.3 + 0.12 * Math.sin(i * 1.9))), ...S.edge(1.4 * s0).reverse()], D(M.coat2D), 1, 0.8) + fill([...S.edge((i) => s0 * (-0.72 + 0.1 * Math.sin(i * 2.1))), ...S.edge((i) => s0 * (-0.42 + 0.2 * Math.sin(i * 1.3 + 2))).reverse()], D(mix(M.coat2, M.coat2L, 0.6)), 1, 0.8);
      // folds: they gather over the cuff the farther it slides up
      const at3 = (dd, v) => { const p = pos(dd), aa = ang(dd), h = sw(dd); return [p[0] - Math.sin(aa) * h * v, p[1] + Math.cos(aa) * h * v]; }, m = Math.max(2, Math.round((b - a) / (w * lerp(0.75, 0.4, clamp(slip)))));
      for (let i = 0; i < m; i++) { const dd = lerp(a, b, (i + 0.35) / m), k = (hash(i + 4) - 0.5) * 0.5 * w, v0 = i % 2 ? -1 : -0.55, v1 = i % 3 ? 0.62 : 1; s += brush([at3(dd + k * 0.3, v0), at3(dd - 0.16 * w, lerp(v0, v1, 0.4)), at3(dd - k, v1)], 1, 1, D(M.coat2D), 1, w * 0.13) + brush([at3(dd + 0.12 * w + k * 0.3, v0 * 0.95), at3(dd - 0.03 * w, lerp(v0, v1, 0.35)), at3(dd - k * 0.6, lerp(v0, v1, 0.72))], 1, 1, D(i % 2 ? M.coat2L : M.carL), 0.95, w * 0.075); }
      if (end) s += brush(hemP.map(([x, y]) => [x - Math.cos(ang(a)) * w * 0.13, y - Math.sin(ang(a)) * w * 0.13]), 1, 1, D(M.coat2L), 0.9, w * 0.04);
      s += brush(S.edge(-0.93 * s0), w * 0.03, w * 0.03, D(E.iceD), 1, w * 0.06) + `</g>` + inkP(sp([...S.edge(-1), ...hemP, ...S.edge(1).reverse()], false, 0.8), ink, 7, BV.INK, 0.9);
      if (end) for (const i of [1, 3]) { const p = hemP[i], aa = ang(a) + (i - 2) * 0.3; s += `<path d="M${f1(p[0])} ${f1(p[1])}l${f1(Math.cos(aa) * w * 0.17)} ${f1(Math.sin(aa) * w * 0.17)}" stroke="${BV.INK}" stroke-width="${f1(ink * 0.5)}" stroke-linecap="round"/>`; }
      return s;
    };
    front += mk(cuff, trav + 0.02 * w, 0, true); back = mk(trav - 0.3 * w, trav + inside * w, 0.3, false);
  } else back = "";
  return { back, front, at: { wrist: Wr, elbow: El, cuff: pos(cuff), ang: a2 * DEG, free: pos(fr), hand: H2 && H2.at } };
}
