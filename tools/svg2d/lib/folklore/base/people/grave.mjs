// Movement base: TOM (24, waistcoat, shirt, curls) and NELL (his sister, about ten, cream dress, green shawl, plait) of The Unquiet Grave.
//   makeTom({ id, colours: { shirt, vest, trousers, boot ... }, band: false (no mourning band) })      makeNell({ id, colours: { dress, shawl ... }, shawl: false })
import * as UG from "../../../legend-ug-look.mjs";
import { tomHead, nellHead, TOM_EXPR, NELL_EXPR, B0, curve, brush } from "../../cast/ug-heads.mjs";
import { person, SHAPE, ringsFor, grow, skirtOf, shirtCollar, roundCollar, shawl, shawlArm, taperLine, mixc, lerp, clamp, INK, f1, onArm } from "../wardrobe.mjs";
import { KATE_PROP } from "./kate.mjs";
import { braidArt } from "../braid.mjs";
import { lineW } from "../limbs.mjs";

const SK = { f: "#f4aa7c", s: "#cf7f62", l: "#ffc895" }, HAIR = { f: "#dd953a", d: "#a56029", l: "#f6be5c" };
const mood = (st) => { UG.mood(st.mood ?? "tender"); };
const F = { B0, crow: 0 };
export const TOM_PROP = { H: 6.6, hip: 3.34, knee: 1.78, ankle: 0.26, shoulder: 5.06, neck: 5.28, head: 6.1, sw: 0.53, hw: 0.23, ua: 1.13, fa: 1.0, hand: 0.55, foot: 0.72, hunch: 0 };
export function makeTom(o = {}) {
  const c = { shirt: "#f0dac2", shirtD: "#b8988c", vest: "#7a4435", vestD: "#502e37", vestL: "#9a5d44", trousers: "#54405a", trousersD: "#33263c", boot: "#5a3634", bootD: "#38222a", sole: "#2a1a1c", band: "#2a2438", ...(o.colours ?? {}) }, shirt = { f: c.shirt, d: c.shirtD, l: c.shirt }, prop = { ...TOM_PROP };
  const vE = (v) => 4 + 30 * v ** 0.85;   // the waistcoat's opening
  return person({
    id: o.id ?? "tom", kind: "man", prop, handLen: 0.55, headSize: 1, skin: SK, colours: c, hangOut: 0.14, rings: ringsFor(prop, SHAPE.man),
    faces: { B0: { ...B0, crow: 0 }, E: TOM_EXPR, calm: "calm", fear: ["fright", { name: "fright", mo: 0.085, mw: 0.85, open: 1.38, bi: 0.056 }], cry: [{ name: "weep", open: 0.5, ms: -0.9, red: 0.8 }, { name: "weep", mo: 0.04, sq: 0.6, ms: -1.2, mw: 1.05, bi: 0.05, bo: -0.03, kn: 0.012, red: 1 }],
      scream: [{ name: "fright", mo: 0.13, mw: 1.1, mr: 0.55, ms: -0.3 }, { name: "fright", mo: 0.18, mw: 1.25, mr: 0.55, ms: -0.4, open: 1.4, bi: 0.06, kn: 0.01 }], lie: [{ name: "ashamed", ly: 0, lx: 0, open: 0.95, ms: 0.5, mw: 0.85 }, { name: "sly", ms: 1.1, mw: 1.1, open: 0.9, skew: 0.5, bi: 0.03 }], relief: [{ name: "spent", mo: 0.03, mr: 0.6, mw: 0.7, bi: 0.036, ms: 0.1 }, { name: "happy", open: 0.72, wet: 0.7 }] },
    top: { c: shirt, marks: (q) => {
      const { S, n, iOf, w, k } = q, i0 = iOf(prop.shoulder - 0.95), v = (i) => clamp((i - i0) / (n - i0)), e = (i) => (i < i0 ? 0 : vE(v(i)));
      let s = `<path d="${S.patch((u) => e(u * n), 180, 0, n, 14)}${S.patch(-180, (u) => -e(u * n), 0, n, 14)}" fill="${c.vest}"/><path d="${S.patch(62, 122, 0, n * 0.72, 6)}${S.patch(-122, -62, 0, n * 0.72, 6)}" fill="${c.vestD}" opacity=".45"/>`;
      for (const g of [-1, 1]) { const l = S.line(Array.from({ length: 9 }, (_, i) => { const r = lerp(i0, n, i / 8); return [g * e(r), r]; }), 0.02); if (l) s += taperLine(l, w * 0.95, { a: 0, b: 0 }); const h = S.line(Array.from({ length: 9 }, (_, i) => { const r = lerp(i0, n, i / 8); return [g * (e(r) + 5), r]; }), 0.05); if (h) s += taperLine(h, w * 0.45, { col: c.vestL }); }
      const mid = S.line(Array.from({ length: 7 }, (_, i) => [0, lerp(0, i0, i / 6)])), back = S.line(Array.from({ length: 8 }, (_, i) => [180, lerp(0, n * 0.92, i / 7)])); if (mid) s += taperLine(mid, w * 0.8, { a: 0, b: 0 }); if (back) s += taperLine(back, w * 0.55, { col: mixc(c.vestD, INK, 0.4) });
      for (const u of [0.12, 0.42, 0.74]) if (S.seen(-6, u * i0) > 0.2) { const p = S.pt(-6, u * i0); s += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(0.034 * k)}" fill="${c.vestL}" stroke="${INK}" stroke-width="${f1(w * 0.5)}"/>`; }
      for (const g of [-1, 1]) { const p = S.line([[g * 24, iOf(prop.hip + 0.72)], [g * 36, iOf(prop.hip + 0.74)], [g * 48, iOf(prop.hip + 0.76)]], 0.2); if (p) s += taperLine(p, w * 0.8, { a: 0, b: 0 }); }   // small pockets
      return s; } },
    collar: (q) => ({ ...shirtCollar(q, shirt, SK) }),
    arm: { widths: [0.225, 0.215, 0.18, 0.145], cloth: () => shirt, cuff: 0.13, inside: (q) => (o.band === false || q.S !== "L" ? "" : armBand(q, c.band)) },
    leg: { top: { h: prop.hip + 0.44, w: 0.52, d: 0.375 }, r: [0.3, 0.225, 0.185], hem: 0.92 }, legC: { f: c.trousers, d: c.trousersD },
    foot: { w: 0.18, h: 0.27, ankle: 0.165, shaft: 0.165, up: 0.3, sole: c.sole, col: () => ({ f: c.boot, d: c.bootD }) },
    head: (st, a) => { mood(st); const h = { ...a, expr: "calm", ...(st.face ?? {}), tears: 0, redEyes: st.redEyes ?? 0.2, t: st.t ?? 0, seed: 2, blink: st.face?.blink ?? 0 }; return Math.abs(a.yaw) > 108 ? curlsBehind(h) : tomHead(h); },
  });
}
function armBand(q, col) { const A = onArm(q), E = [0.5, 0.74].map((a) => [A(a, -1.2), A(a, 1.2)]); return E.flat().every(Boolean) ? `<path d="M${[E[0][0], E[0][1], E[1][1], E[1][0]].map((r) => `${f1(r.p[0])} ${f1(r.p[1])}`).join("L")}Z" fill="${col}" stroke="${INK}" stroke-width="${f1(0.02 * q.k)}"/>` : ""; }

// ---------- Tom from behind: his film never showed it. The same curls, laid round the skull; they move with the turn
const LOCKS = [[-172, 62, 0.3, 28], [150, 58, 0.3, -24], [178, 30, 0.34, 14], [-140, 34, 0.32, 30], [138, 28, 0.32, -30], [-158, 4, 0.3, 24], [160, 0, 0.3, -20], [-118, 8, 0.3, 30], [116, 4, 0.3, -30], [-176, -24, 0.24, 12], [-140, -22, 0.24, 26], [142, -24, 0.24, -24], [-98, 40, 0.3, 26], [98, 40, 0.3, -26]];
function curlsBehind(o) {
  const { k } = o, yaw = o.yaw, r = o.roll * Math.PI / 180, cr = Math.cos(r), sr = Math.sin(r), w = Math.max(3, 0.0195 * k), M = UG.M, T = (x, y) => [o.x + (x * cr - y * sr) * k, o.y + (x * sr + y * cr) * k], D = Math.PI / 180, sy = Math.sin(yaw * D), t = o.t ?? 0;
  const p = o.past?.((o.t ?? 0) - 0.12), lx = p ? clamp((p.x - o.x) / k, -0.06, 0.06) : 0, ln = (d, ww) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${f1(ww)}" stroke-linejoin="round" stroke-linecap="round"/>`, sh = (P, co, c) => { const d = curve(P.map(([x, y]) => T(x, y)), co); return `<path d="${d}" fill="${c}"/>` + ln(d, w); };
  let s = ""; const f = sy * 0.13;   // the side of the jaw that still shows
  s += sh([[f, -0.2], [f + 0.31, -0.1], [f + 0.345, 0.14], [f + 0.25, 0.37], [f * 1.2, 0.47], [f - 0.25, 0.37], [f - 0.345, 0.14], [f - 0.31, -0.1]], [], M.skin);
  { const d = curve([[f - 0.34, 0.16], [f - 0.2, 0.3], [f, 0.33], [f + 0.2, 0.3], [f + 0.34, 0.16], [f + 0.26, 0.4], [f, 0.47], [f - 0.26, 0.4]].map(([x, y]) => T(x, y)), [0, 4]); s += `<path d="${d}" fill="${M.skinS}" opacity=".55"/>`; }
  for (const g of [-1, 1]) { const z = Math.cos((90 * g + yaw) * D), x = Math.sin((90 * g + yaw) * D) * 0.385; if (Math.abs(x) > 0.2) s += sh([[x - 0.03, 0.03], [x + Math.sign(x) * 0.075, 0.0], [x + Math.sign(x) * 0.085, 0.12], [x + Math.sign(x) * 0.03, 0.21], [x - 0.02, 0.2]], [], M.skin); void z; }
  // the mass of hair with its curling edge
  const N = 9, rim = [], co = []; for (let i = 0; i < N; i++) { const a = (-208 + 215 * i / (N - 1)) * D, q = 0.045 * Math.sin(i * 2.3 + 1), R = [0.46 + q, 0.43 + q * 0.6], g = Math.cos(a + 0.2) < 0 ? -1 : 1, U = g < 0 ? [0, 0.1, 0.3, 0.42] : [0.42, 0.3, 0.1, 0], lob = [[0.42, 0], [0.475 + q, 0.02], [0.485 + q, 0], [0.43, 0]], tip = g < 0 ? 0 : 3; void R; U.map((u) => a + u).sort((x, y) => x - y).forEach((an, z) => { const tt = z === tip ? 0.5 + q : lob[z][0]; rim.push([Math.cos(an) * tt + lx * (z === tip ? 1.4 : 0.8), -0.09 + Math.sin(an) * tt * 0.93]); }); co.push(i * 4, i * 4 + 3); }
  const n0 = rim.length; for (let i = 0; i < 4; i++) { const x = 0.36 - i * 0.2, d = 0.025 * Math.sin(i * 2.4 + 1), g = i < 2 ? 1 : -1; rim.push([x, 0.2], [x - 0.04 + g * 0.03, 0.31 + d], [x - 0.085 + g * 0.075 + lx, 0.385 + d], [x - 0.13 + g * 0.02, 0.32 + d]); co.push(n0 + i * 4, n0 + i * 4 + 2); }
  s += sh(rim, co, M.hair);
  for (const [lo, la, L, tilt] of LOCKS) {
    const a = (lo + yaw) * D, cl = Math.cos(la * D), z = Math.cos(a) * cl; if (z < 0.2) continue; const x = Math.sin(a) * cl * 0.4, y = -0.1 - Math.sin(la * D) * 0.36, q = clamp((z - 0.2) / 0.3), g = Math.sign(tilt), l = L * (0.6 + 0.4 * z), an = (90 - tilt) * D, c = Math.cos(an), v = Math.sin(an), wv = 0.012 * Math.sin(t * 1.7 + lo) + lx, P = (u, m) => [x + c * u * l - v * m * l + wv * u, y + v * u * l + c * m * l];
    const A = [P(0, 0), P(0.3, -0.26 * g), P(0.72, -0.3 * g), P(1, 0.08 * g), P(0.7, 0.04 * g), P(0.36, 0.1 * g)].map(([a1, b]) => T(a1, b));
    s += `<path d="${curve(A, [0, 3])}" fill="${mixc(M.hair, M.hairS, 0.75)}" opacity="${f1(q)}"/>` + brush([A[0], A[1], A[2], A[3]], [0.1, 0.9, 1, 0.15].map((u) => u * w * q), INK) + (z < 0.45 ? "" : brush([P(0.2, -0.42 * g), P(0.5, -0.46 * g), P(0.8, -0.34 * g)].map(([a1, b]) => T(a1, b)), [0.002, 0.018, 0.002].map((u) => u * k * q), M.hairL));
  }
  const ear = [T(-0.38, 0.1), T(0.38, 0.1)];
  return { back: "", front: s, at: { eyeL: T(0.1, 0.07), eyeR: T(-0.1, 0.07), chin: T(0, 0.47), mouth: T(0, 0.3), crown: T(0, -0.5), neckTop: T(0, 0.4), earL: ear[0], earR: ear[1] } };
}

// ---------- NELL
export function makeNell(o = {}) {
  const c = { dress: "#f0dcbc", dressD: "#b49684", shawl: "#4f8468", shawlD: "#2c5148", shawlPat: "#93b890", shoe: "#5a3631", shoeD: "#38232b", ribbon: "#a04753", ...(o.colours ?? {}) }, prop = { ...grow(KATE_PROP, 0.96) }, dress = { f: c.dress, d: c.dressD, l: c.dress }, sh = { f: c.shawl, d: c.shawlD, l: c.shawl }, on = o.shawl !== false;
  return person({
    id: o.id ?? "nell", kind: "child", braid: true, prop, handLen: 0.46, headSize: 0.98, skin: SK, colours: c, hangOut: 0.25, neckR: 0.12, rings: ringsFor(prop, SHAPE.child, { w: 0.97, n: 15 }), waist: 2.5, skirtLen: 1.96, onePiece: true,
    hang: { root: [-0.33, 0.24, -0.12].map((v, i) => (i === 1 ? -0.22 : v)), back: [0, -0.36, -0.26], len: 1.2, r: 0.11, side: "front" },
    hair: (st, cam, i) => braidArt(st, cam, { ...HAIR, tie: { f: c.ribbon, d: mixc(c.ribbon, INK, 0.4), l: mixc(c.ribbon, "#ffffff", 0.35) } }, i),
    faces: { B0: { ...B0, crow: 0 }, E: NELL_EXPR, calm: "calm", fear: ["dread", { name: "dread", mo: 0.05, open: 1.3, mw: 0.8 }], cry: [{ name: "tearHeld", wet: 1.4 }, { name: "crying", open: 0.5, mo: 0.06, mw: 1.15, sq: 0.7, ms: -1.2, wet: 1.4 }],
      scream: [{ name: "dread", mo: 0.13, mw: 1.35, mr: 0.6 }, { name: "dread", mo: 0.18, mw: 1.55, mr: 0.6, open: 1.32, bi: 0.06 }], lie: [{ name: "brave", bl: 0.9, bi: 0.02, kn: 0, ms: 0.4 }, { name: "calm", ms: 1.1, mw: 1.15, bi: 0.03, open: 1.05, bl: 1 }], relief: [{ name: "calm", mo: 0.024, mr: 0.6, mw: 0.7, bi: 0.034, open: 0.8 }, { name: "calm", open: 0.72, low: 0.2, ms: 1.1, mw: 1.2, bi: 0.03, wet: 0.8, bl: 0.9 }] },
    top: { c: dress, marks: ({ S, n, w }) => [0, 180].map((f) => { const l = S.line(Array.from({ length: 7 }, (_, i) => [f, 1 + i / 6 * (n - 3)])); return l ? taperLine(l, w * 0.55, { col: mixc(c.dressD, INK, 0.35) }) : ""; }).join("") },
    skirt: { rings: skirtOf([[0, 0.35, 0.29], [0.18, 0.41, 0.35], [0.42, 0.47, 0.41], [0.7, 0.53, 0.47], [1, 0.59, 0.53]]), c: dress, marks: ({ Q, m, w }) => `<path d="${[-150, -112, 112, 150, 72, -72, 24, -26].map((f) => Q.strip((v) => f + 1 - 4 * v, (v) => f + 2 + 6 * v, m * 0.3, m, 12, true)).join("")}" fill="${c.dressD}" opacity=".55"/>` + ((l) => (l ? taperLine(l, w * 0.6, { a: 0, b: 0, col: mixc(c.dressD, INK, 0.3) }) : ""))(Q.line(Array.from({ length: 37 }, (_, i) => [Q.at(m * 0.9).mid - 88 + i * 176 / 36, m * 0.9]), 0)) },
    collar: (q) => ({ front: (on ? shawl(q, { c: sh, pat: c.shawlPat, front: prop.hip + 0.42, side: prop.shoulder - 0.62, back: prop.hip + 0.5 }) : "") + roundCollar(q, { f: c.dress, d: c.dressD }) }),
    arm: { widths: [0.165, 0.16, 0.135, 0.12], cloth: () => dress, cuff: 0.09, over: on ? shawlArm(sh, c.shawlPat, { to: 0.8, widths: [0.19, 0.205, 0.21, 0.215] }) : null },
    foot: { w: 0.13, h: 0.19, ankle: 0.105, shaft: 0.1, up: 0.4, sole: "#2a1a1c", col: () => ({ f: c.shoe, d: c.shoeD }) },
    head: (st, a) => { mood(st); return nellHead({ ...a, expr: "calm", ...(st.face ?? {}), tears: 0, t: st.t ?? 0, seed: 3, plait: { none: true }, blink: st.face?.blink ?? 0 }); },
  });
}
void F; void lineW;
