// Don't take the cross (Santa Compana): THE FIVE PEOPLE on the movement base: her brother (17), Iria (13), the tired man, Iria at 73, the brother at 77. A2, 23 Dec 2026.
// ============================== USAGE ==============================
//   import { makeBrother, makeIria, makeTired, makeOldIria, makeOldBrother } from ".../base/people/santa-compana.mjs";      once per film: const boy = makeBrother(), girl = makeIria();
//   moves + the way to put somebody on an anchor of the plan (stage, camAt, lens): base/people/santa-compana-moves.mjs.   Heads and expressions: cast/sc-heads.mjs.
//   PER FRAME: SC.resetIds(); SC.mood(...) first (all colours are read from SC.M while drawing); resetIds() of base/figure.mjs; then scene().
//   makeX({ id, shoes: true (clogs: 5, 10, 27; the old brother always), shawl: false, coat: ..., head: false (body alone), feet: { w, h ... } (bigger bare feet for a picture from the front) })      ids: boy girl man oldgirl oldboy (= owners in the logs; others get "x.boy")
//   STATE of a person, on st (moves take it as o.state = (t) => ({ ... }), all optional):
//     grey 0..1 (0 pink and awake, 1 ash and asleep: hands, neck, face, feet)      greyU 0..1 + greyWas 0..1: the colour as a FRONT: hands first (u 0-.25), neck (.2-.4), up over the face (.35-.95), feet last. pink coming back = grey 0, greyWas 1
//     thin 0..1 (9, 17)   mud 0..1 (bare feet: .3 = soles and toes, .7 = to the ankle, 1 = up the shin; also the hem)   wet 0..1 (rain: dark shoulders)   snow 0..1 (old heads)
//     wax 0..1 = size of the milky drop on the RIGHT cuff (0 none; 1 = .3 hh across, for close pictures use A5's cuff())      waxCol: sits on the outside of the cuff, turned to us
//     rim { col: "rim" | "rimWarm" | "rimDawn", side: "left" | "right" | "both" }: thin light edge on head and clothes
//     face { expr, look, blink, talk, tears } (expr names: sc-heads.mjs)      hide { R: true } leaves an arm out (A5 draws it big)
//   After scene(): marksOf(st, cam) -> screen px { head, crown, chin, mouth, eyeL, eyeR, noseTip, neckTop, shoulderL/R, elbowL/R, wristL/R, gripL/R, wax, pelvis, footL/R, toeL/R }
// Sizes (hh = that person's head): brother 6.0, Iria 5.3, tired man 6.4, old Iria 5.2 bent, old brother 5.7 bent.
// ===================================================================
import * as SC from "../../../legend-sc-look.mjs";
import { boyHead, girlHead, manHead, oldGirlHead, oldBoyHead, EXPR, B0 } from "../../cast/sc-heads.mjs";
import { person, SHAPE, ringsFor, grow, skirtOf, shirtCollar, roundCollar, standCollar, shawl, shawlArm, onArm, taperLine, mixc, lerp, clamp, mv, path, INK, f1 } from "../wardrobe.mjs";
import { solved } from "../figure.mjs";
import { KATE_PROP } from "./kate.mjs";
import { braidArt } from "../braid.mjs";
const { M, E } = SC, sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); }, R2D = 180 / Math.PI;
SC.mood("night");
const cl = (f, d = f + "D", l = f + "L") => ({ get f() { return M[f]; }, get d() { return M[d]; }, get l() { return M[l] ?? M[f]; } });
const LINEN = cl("linen"), VEST = cl("vest"), TROUSERS = cl("trousers", "trousersD", "trousers"), RED = cl("red"), SHAWL = cl("shawl"), APRON = cl("apron", "apronD", "apron"), COAT = cl("coat"), WOOD = cl("wood");

// ---------- the one mask, part by part
const PART = { hand: [0, 0.25], neck: [0.2, 0.4], foot: [0.6, 1] };
export const greyOf = (st, part = "hand") => (st.greyU === undefined ? st.grey ?? 0 : lerp(st.greyWas ?? 0, st.grey ?? 0, sm(...PART[part], st.greyU)));
const skinAt = (st, part) => { const q = SC.skinOf(greyOf(st, part)), th = (st.thin ?? 0) * 0.3; return { f: mixc(q.f, q.s, th), s: q.s, l: q.l }; };
// the true way a head looks in the picture: these heads turn all round, so nothing is snapped or clamped as for the older film heads
function headPose(st, a) {
  const cam = st._cam; if (!cam) return { yaw: a.yaw, roll: a.roll, pitch: a.pitch };
  const s = solved(st), f = cam.rot(mv(s.Rh, [0, 0, 1])), u = cam.rot(mv(s.Rh, [0, 1, 0])), b = cam.rot(mv(s.Ru, [0, 0, 1])), flat = Math.hypot(f[0], f[2]), yb = Math.atan2(b[0], b[2]) * R2D;
  let yaw = Math.atan2(f[0], f[2]) * R2D; if (flat < 0.35) yaw = lerp(Math.abs(yb - yaw) > 180 ? yaw - 360 * Math.sign(yaw - yb) : yaw, yb, clamp((0.35 - flat) / 0.2) * (Math.hypot(b[0], b[2]) > 0.3 ? 1 : 0));
  const pitch = clamp(Math.asin(clamp(-f[1], -1, 1)) * R2D * 0.85, -26, 34), sy = Math.sin(yaw / R2D);
  let roll = Math.atan2(u[0], u[1]) * R2D; const prof = clamp((Math.abs(yaw) - 25) / 40) * clamp((165 - Math.abs(yaw)) / 30); roll = lerp(clamp(roll, -50, 50), roll, prof);
  return { yaw, pitch, roll: roll - pitch * sy };
}
const headOf = (fn, seed) => (st, a) => {
  const q = headPose(st, a), p = a.past, fr = st.greyU !== undefined, { tears: _t, ...face } = st.face ?? {};
  return fn({ x: a.x, y: a.y, k: a.k, ...q, past: p && ((t) => { const m = p(t); return { x: m.x, y: m.y, roll: m.roll - a.roll + q.roll }; }), t: st.t ?? 0, seed, expr: "calm", owner: st.P.id, ...face, grey: st.grey ?? 0, thin: st.thin ?? 0, rim: st.rim, snow: st.snow, ...(st.lids !== undefined ? { lids: st.lids } : {}), ...(fr ? { greyFrom: "hand", greyWas: st.greyWas ?? 0, greyU: sm(0.3, 0.97, st.greyU) } : {}) });
};
const NOHEAD = (st, a) => ({ back: "", front: "", at: { crown: [a.x, a.y - a.k / 2], chin: [a.x, a.y + a.k / 2] } });      // head: false = the body alone (8, 25: the big face is drawn on its own and sinks)
const FACES = { B0: { ...B0, skew: 0 }, E: EXPR, calm: "calm", fear: ["worried", "fear"], cry: ["worried", "cry"], scream: ["fear", "scream"], lie: ["calm", "kind"], happy: ["calm", "laugh"], relief: ["relief", "oldSmile"] };
// dressed: skin and rim follow the state while the figure is drawn
function dressed(spec, sk) {
  const P = person({ ...spec, skin: sk, faces: FACES }), d = P.draw;
  P.draw = (st, cam) => { Object.assign(sk, skinAt(st, "neck")); st._cam = cam; const r = d(st, cam); (st._at ??= {}).head = r.at; return r; };
  P.skin = (st) => skinAt(st, "hand"); return P;
}
export function marksOf(st, cam) {
  const J = solved(st).J, p = (v) => cam.px(v).slice(0, 2), o = { ...(st._at?.head ?? {}), head: p(J.head), pelvis: p(J.pelvis) };
  for (const S of ["L", "R"]) { for (const j of ["shoulder", "elbow", "wrist", "toe"]) o[j + S] = p(J[j + S]); o["foot" + S] = p(J["ankle" + S]); if (st.hands?.[S]?.target) o["grip" + S] = p(st.hands[S].target); }
  if ((st.wax ?? 0) > 0.02 && st._at?.wax) o.wax = st._at.wax; return o;
}

// ---------- cloth
// coarse weave over a whole piece: ONE pattern, clipped by the piece itself
const weave = (q, col, s = 0.06, op = 0.3) => { const id = SC.uid("p"), p = Math.max(5, s * q.k), c = q.cam.px(q.J.pelvis), r = 3.4 * q.k; return `<pattern id="${id}" width="${f1(p)}" height="${f1(p)}" patternUnits="userSpaceOnUse" patternTransform="rotate(8)"><path d="M${f1(p * 0.1)} ${f1(p * 0.25)}h${f1(p * 0.5)}M${f1(p * 0.65)} ${f1(p * 0.5)}v${f1(p * 0.42)}" stroke="${col}" stroke-width="${f1(Math.max(1, p * 0.13))}" stroke-linecap="round"/></pattern><rect x="${f1(c[0] - r)}" y="${f1(c[1] - r)}" width="${f1(2 * r)}" height="${f1(2 * r)}" fill="url(#${id})" opacity="${op}"/>`; };
const lineOn = (X, L, w, c, a = 0.3, b = 0.3) => { const l = X.line(L, 0.06); return l ? taperLine(l, w, { a, b, col: c }) : ""; };
// a patch sewn on by hand, big stitches over its edge
const patchOn = (q, X, f0, f9, i0, i1, c, th) => { const d = X.patch(f0, f9, i0, i1, 4, 7); if (!d) return ""; let s = `<path d="${d}" fill="${c}" stroke="${INK}" stroke-width="${f1(q.w * 0.6)}" stroke-linejoin="round"/>`, z = ""; const n = 4, st = (f, i, df, di) => { if (X.seen(f, i) < 0.15) return; const a = X.pt(f - df, i - di), b = X.pt(f + df, i + di); z += `M${f1(a[0])} ${f1(a[1])}L${f1(b[0])} ${f1(b[1])}`; }, hi = Math.abs(i1 - i0) * 0.09, wf = (f9 - f0) * 0.09;
  for (let j = 0; j < n; j++) { const u = (j + 0.5) / n; st(lerp(f0, f9, u), i0, 0, hi); st(lerp(f0, f9, u), i1, 0, hi); st(f0, lerp(i0, i1, u), wf, 0); st(f9, lerp(i0, i1, u), wf, 0); } return s + `<path d="${z}" stroke="${th}" stroke-width="${f1(q.w * 0.6)}" stroke-linecap="round" fill="none"/>`; };
// a thin light edge on the side the flames stand
const rimOn = (q, X, i0, i1) => { const r = q.st.rim; if (!r) return ""; const col = E[r.col ?? "rim"] ?? r.col; let s = ""; for (const g of r.side === "left" ? [-1] : r.side === "right" ? [1] : [-1, 1]) { const L = []; for (let j = 0; j <= 10; j++) { const i = lerp(i0, i1, j / 10), m = X.at(i).mid; L.push(X.pt(m + g * 79, i)); } if (Math.hypot(L[0][0] - L[10][0], L[0][1] - L[10][1]) > 0.1 * q.k) s += taperLine(L, q.w * 0.75, { a: 0.3, b: 0.3, col, op: 0.85 }); } return s; };
const wetOn = (q) => ((q.st.wet ?? 0) > 0.05 ? `<path d="${q.S.patch(-180, 180, q.n * 0.72, q.n, 4)}" fill="${INK}" opacity="${f1(0.22 * q.st.wet)}"/>` : "");
// the wax drop on the right cuff: thick, milky, a hard rim and one light
function waxOn(q) {
  const v = q.st.wax ?? 0; if (q.S !== "R" || v < 0.03) return ""; const A = onArm(q, q.fore), a = A(1.8, -0.1); if (!a) return ""; const r = 0.15 * Math.sqrt(v) * q.k, c = Math.cos(a.dir), s = Math.sin(a.dir), T = (x, y) => [a.p[0] + (c * x - s * y) * r, a.p[1] + (s * x + c * y) * r];
  (q.st._at ??= {}).wax = a.p.slice();
  return `<path d="${path([T(-1.05, 0.1), T(-0.7, -0.72), T(0.05, -0.92), T(0.8, -0.62), T(1.0, 0.08), T(0.72, 0.6), T(0.5, 1.05), T(0.22, 0.72), T(-0.4, 0.82)])}" fill="${M.waxD}" stroke="${INK}" stroke-width="${f1(q.k * 0.017)}" stroke-linejoin="round"/><path d="${path([T(-0.86, 0), T(-0.55, -0.66), T(0.1, -0.76), T(0.72, -0.46), T(0.7, 0.16), T(0.1, 0.42), T(-0.5, 0.46)])}" fill="${M.wax}"/><path d="${path([T(-0.5, -0.2), T(-0.28, -0.5), T(0.12, -0.52), T(-0.1, -0.3)])}" fill="${M.waxL}"/>`;
}
const sleeve = (fn) => ({ inside: (q) => fn(q) + waxOn(q), foreInside: (q) => { const z = { ...q, fore: true }; return fn(z) + waxOn(z); } });
const across = (q, a, c, w, z = 1.3) => { const A = onArm(q, q.fore), p = [A(a, -z), A(a + 0.02, 0), A(a, z)]; return p.every(Boolean) ? taperLine(p.map((e) => e.p), w, { a: 0, b: 0, col: c }) : ""; };
const crease = (q, a, v0, v1, c, w) => { const A = onArm(q, q.fore), p = [A(a, v0), A(a + 0.05, (v0 + v1) / 2), A(a - 0.02, v1)]; return p.every(Boolean) ? taperLine(p.map((e) => e.p), w, { a: 0.4, b: 0.2, col: c }) : ""; };
const linenSleeve = (old) => sleeve((q) => { const w = 0.018 * q.k, c = mixc(M.linenD, INK, 0.25), A = onArm(q, q.fore), b = A(1.9, 0.35); return crease(q, 0.86, 1.1, -0.2, c, w) + crease(q, 1.1, -1.1, 0.1, c, w) + crease(q, 1.42, 1.1, 0.2, c, w * 0.8) + across(q, 1.8, mixc(M.linenD, INK, 0.45), w * 0.9) + (old ? "" : crease(q, 0.45, -1.1, -0.2, c, w * 0.8)) + (b && q.k > 120 ? `<circle cx="${f1(b.p[0])}" cy="${f1(b.p[1])}" r="${f1(0.028 * q.k)}" fill="${M.vestL}" stroke="${INK}" stroke-width="${f1(0.012 * q.k)}"/>` : ""); });
// her cuff: a small red cross-stitch border
const blouseSleeve = sleeve((q) => { const w = 0.017 * q.k, c = mixc(M.linenD, INK, 0.25), A = onArm(q, q.fore); let x = ""; for (let i = 0; i < 6; i++) { const e = A(1.86, -0.86 + i * 0.35); if (e) { const r = 0.024 * q.k; x += `M${f1(e.p[0] - r)} ${f1(e.p[1] - r)}l${f1(2 * r)} ${f1(2 * r)}m0 ${f1(-2 * r)}l${f1(-2 * r)} ${f1(2 * r)}`; } } return crease(q, 0.9, 1.1, -0.1, c, w) + crease(q, 1.12, -1.1, 0.1, c, w) + crease(q, 1.6, 1.1, 0.3, c, w) + crease(q, 1.62, -1.1, -0.4, c, w) + across(q, 1.75, mixc(M.linenD, INK, 0.45), w * 0.9) + (x ? `<path d="${x}" stroke="${M.red}" stroke-width="${f1(0.014 * q.k)}" stroke-linecap="round" fill="none"/>` : ""); });

// ---------- feet: bare with mud, or wooden clogs over the bare ankle
const mudOn = (q) => { const { st, S, cam, k } = q, m = clamp(st.mud ?? 0); if (m < 0.02) return ""; const J = solved(st).J, a = cam.px([J["ankle" + S][0], Math.min(J["heel" + S][1], J["ball" + S][1]), J["ankle" + S][2]]), t = cam.px(J["toe" + S]), x0 = Math.min(a[0], t[0]) - 0.35 * k, x1 = Math.max(a[0], t[0]) + 0.35 * k, h = (0.05 + 0.3 * m + 0.35 * sm(0.8, 1, m)) * k, base = Math.min(a[1], t[1]) - h, sd = S === "L" ? 3 : 8, P = Array.from({ length: 9 }, (_, i) => { const u = i / 8; return [lerp(x0, x1, u), base + lerp(a[0] < t[0] ? 0 : 0.35 * h, a[0] < t[0] ? 0.35 * h : 0, u) + (SC.hash(sd + i * 3.7) - 0.5) * 0.09 * k]; }), low = Math.max(a[1], t[1]) + 0.4 * k;
  const d = path([...P, [x1, low, 1], [x0, low, 1]]); let s = `<path d="${d}" fill="${M.dfootD}"/><path d="${path([...P.map(([x, y]) => [x + 0.02 * k, y + 0.05 * k]), [x1, low, 1], [x0, low, 1]])}" fill="${mixc(M.mudD, M.dfootD, 0.35)}" opacity=".7"/>`; for (let i = 0; i < 5; i++) { const x = lerp(x0 + 0.2 * k, x1 - 0.2 * k, SC.hash(sd + i * 7.1)), y = base - (0.03 + 0.1 * SC.hash(sd + i)) * k, r = (0.012 + 0.014 * SC.hash(sd * 2 + i)) * k; s += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(r)}" ry="${f1(r * 0.8)}" fill="${M.dfootD}"/>`; } return s; };
const bareFoot = (o = {}) => ({ w: 0.142, h: 0.19, ankle: 0.1, shaft: 0.105, up: 0.62, toes: true, col: (st) => { const s = skinAt(st, "foot"); return { f: s.f, d: s.s }; }, marks: mudOn, ...o });
const clogs = (o = {}) => ({ w: 0.175, h: 0.25, ankle: 0.13, shaft: 0.115, up: 0.62, sole: "#2a1a1c", col: () => ({ f: WOOD.f, d: WOOD.d }), ...o, marks: ({ st, S, cam, at, k }) => { const s = skinAt(st, "foot"), A = [[-0.02, -1.9], [0.08, -0.4], [0.1, 0.5], [-0.02, 1.9]].map(([u, v]) => cam.px(at(u, v)).slice(0, 2)), t = cam.px(at(1.2, 0)), r = 0.4 * k, up = [[t[0] + r, t[1] - 0.1 * k], [t[0] - r, t[1] - 0.1 * k]]; void S; if (A[0][0] < A[3][0]) up.reverse(), up.reverse(); const L = A[0][0] < A[3][0] ? A : A.slice().reverse(); return `<path d="M${[...L, up[0], up[1]].map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L")}Z" fill="${s.f}"/>` + taperLine(L, 0.026 * k, { a: 0, b: 0 }); } });

// ---------- the brother
export const BOY_PROP = { H: 6.0, hip: 3.0, knee: 1.6, ankle: 0.24, shoulder: 4.5, neck: 4.72, head: 5.5, sw: 0.47, hw: 0.21, ua: 1.02, fa: 0.92, hand: 0.52, foot: 0.68, hunch: 0 };
const vE = (v) => 4 + 34 * v ** 0.85;   // the waistcoat's opening
const vestMarks = (prop, old) => (q) => {
  const { S, n, iOf, w, k } = q, i0 = iOf(prop.shoulder - 0.88), v = (i) => clamp((i - i0) / (n - i0)), e = (i) => (i < i0 ? 0 : vE(v(i))), id = SC.uid("v"), D = S.patch((u) => e(u * n), 180, 0, n, 14) + S.patch(-180, (u) => -e(u * n), 0, n, 14);
  let s = [[16, 0.5, 0.96], [-18, 0.55, 0.95], [28, 0.7, 0.98]].map(([f, a, b]) => lineOn(S, Array.from({ length: 5 }, (_, i) => [f * (1 + 0.1 * i), lerp(n * b, n * a, i / 4)]), w * 0.45, mixc(M.linenD, INK, 0.2))).join("");
  s += D ? `<clipPath id="${id}"><path d="${D}"/></clipPath><path d="${D}" fill="${M.vest}"/><g clip-path="url(#${id})">${weave(q, M.vestD, 0.07, 0.55)}<path d="${S.patch(62, 122, 0, n * 0.72, 6)}${S.patch(-122, -62, 0, n * 0.72, 6)}" fill="${M.vestD}" opacity=".5"/>${patchOn(q, S, 44, 84, n * 0.12, n * 0.4, mixc(M.vestL, M.vest, 0.35), M.vestL)}${old ? patchOn(q, S, -88, -50, n * 0.3, n * 0.58, M.trousers, M.linenD) : ""}${patchOn(q, S, 150, 196, n * 0.44, n * 0.7, M.vestD, M.vestL)}</g>` : "";
  for (const g of [-1, 1]) { const L = (d, a = 0) => Array.from({ length: 10 }, (_, i) => { const r = lerp(a, n, i / 9); return [g * (e(r) + d), r]; }); s += lineOn(S, L(0, i0), w * 0.95, INK, 0, 0) + lineOn(S, L(6, 0), w * 0.42, M.vestL, 0, 0); const p = [24, 36, 48].map((f, i) => [g * f, iOf(prop.hip + 0.5 + 0.03 * i)]); s += lineOn(S, p, w * 0.8, INK, 0, 0) + lineOn(S, p.map(([f, i]) => [f, i - 0.35]), w * 0.4, M.vestL, 0, 0); }
  s += lineOn(S, Array.from({ length: 7 }, (_, i) => [0, lerp(0, i0, i / 6)]), w * 0.8, INK, 0, 0) + lineOn(S, Array.from({ length: 8 }, (_, i) => [180, lerp(0, n * 0.92, i / 7)]), w * 0.55, mixc(M.vestD, INK, 0.4)) + [[150, 0.1, 0.5], [-150, 0.12, 0.46]].map(([f, a, b]) => lineOn(S, Array.from({ length: 5 }, (_, i) => [f, lerp(n * a, n * b, i / 4)]), w * 0.45, mixc(M.vestD, INK, 0.3))).join("");
  for (const u of [0.1, 0.38, 0.68, 0.94]) if (S.seen(-6, u * i0) > 0.2) { const p = S.pt(-6, u * i0); s += `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(0.034 * k * clamp(S.seen(-6, u * i0) + 0.2))}" ry="${f1(0.034 * k)}" fill="${M.woodLit}" stroke="${INK}" stroke-width="${f1(w * 0.5)}"/>`; }
  return s + wetOn(q) + rimOn(q, S, n * 0.05, n * 0.82);
};
const kneePatch = (q) => { const { G, a, st } = q; void st; return (a === "R" ? patchOn(q, G, -40, 34, G.n * 0.42, G.n * 0.6, mixc(M.trousers, M.linenD, 0.35), M.linenD) : "") + lineOn(G, [[-50, G.n * 0.5], [0, G.n * 0.54], [50, G.n * 0.5]], q.w * 0.5, mixc(M.trousersD, INK, 0.3)) + lineOn(G, [[-60, G.n * 0.93], [0, G.n * 0.94], [60, G.n * 0.93]], q.w * 0.6, mixc(M.trousersD, INK, 0.4), 0, 0) + rimOn(q, G, G.n * 0.25, G.n * 0.95); };
export function makeBrother(o = {}) {
  const prop = { ...BOY_PROP }, sk = SC.skinOf(0);
  return dressed({
    id: o.id ?? "boy", kind: "man", prop, handLen: 0.53, headSize: 1, hangOut: 0.13, neckR: 0.15, rings: ringsFor(prop, SHAPE.man, { w: 0.9, d: 0.88 }),
    top: { c: LINEN, marks: vestMarks(prop) }, collar: (q) => ({ ...shirtCollar(q, LINEN, sk, 0.92) }),
    arm: { widths: [0.2, 0.2, 0.175, 0.14], cloth: () => LINEN, cuff: 0, ...linenSleeve() },
    leg: { top: { h: prop.hip + 0.4, w: 0.46, d: 0.33 }, r: [0.265, 0.21, 0.185], hem: 0.7 }, legC: TROUSERS, legMarks: kneePatch,
    foot: o.shoes ? clogs() : bareFoot(o.feet), head: o.head === false ? NOHEAD : headOf(boyHead, 2),
  }, sk);
}
// ---------- Iria
export const GIRL_PROP = { ...grow(KATE_PROP, 1.06), sw: 0.365, ua: 0.8, fa: 0.72, hand: 0.47, foot: 0.56 };
const OLDG_PROP = { H: 5.5, hip: 2.62, knee: 1.42, ankle: 0.23, shoulder: 4.02, neck: 4.2, head: 4.96, sw: 0.41, hw: 0.19, ua: 0.9, fa: 0.82, hand: 0.48, foot: 0.58, hunch: 11 };
const apronOn = (q, old) => {
  const { Q, m, w, k, st } = q, e = (v) => 40 - 5 * v, d = Q.strip((v) => -e(v), e, 0, m * 0.86, 12); if (!d) return ""; const id = SC.uid("a"), L = (f, a, b, z = 10) => Array.from({ length: z }, (_, i) => [typeof f === "function" ? f(i / (z - 1)) : f, lerp(a, b, i / (z - 1))]);
  const pk = Q.strip(-30, -4, m * 0.24, m * 0.47, 6);
  let s = `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${f1(w * 1.5)}" stroke-linejoin="round"/><clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${M.apron}"/><g clip-path="url(#${id})">${weave(q, M.apronD, 0.075, 0.5)}<path d="${Q.strip(20, 44, 0, m, 8)}${Q.strip((v) => -14 - 4 * v, (v) => -10 + 5 * v, m * 0.5, m, 8)}" fill="${M.apronD}" opacity=".5"/>${pk ? `<path d="${pk}" fill="${M.apron}" stroke="${INK}" stroke-width="${f1(w * 1.1)}" stroke-linejoin="round"/><path d="${pk}" fill="${mixc(M.apron, M.linen, 0.3)}"/>` + lineOn(Q, [[-29, m * 0.27], [-17, m * 0.285], [-5, m * 0.27]], w * 0.5, M.apronD, 0, 0) : ""}`;
  s += lineOn(Q, L((u) => 4 + 7 * u, m * 0.1, m * 0.8), w * 0.5, mixc(M.apronD, INK, 0.3)) + lineOn(Q, L((u) => -34 + 2 * u, m * 0.5, m * 0.84), w * 0.45, mixc(M.apronD, INK, 0.25)) + lineOn(Q, Array.from({ length: 13 }, (_, i) => [-42 + 7 * i, m * 0.815]), w * 0.5, mixc(M.apronD, INK, 0.2), 0, 0);
  if (old) s += patchOn(q, Q, 8, 26, m * 0.45, m * 0.66, M.shawlL, M.apronD); if (st.mud > 0.3) s += `<path d="${Q.strip(-44, 44, m * 0.74, m, 4)}" fill="${M.dfootD}" opacity="${f1(0.35 * st.mud)}"/>`; void k; return s + `</g>`;
};
const skirtMarks = (old) => (q) => { const { Q, m, w, st } = q, dk = mixc(M.redD, INK, 0.3); return weave(q, M.redD, 0.08, 0.35) + `<path d="${[-150, -112, 112, 150, 72, -72, 180].map((f) => Q.strip((v) => f + 1 - 5 * v, (v) => f + 3 + 8 * v, m * 0.12, m, 12, true)).join("")}" fill="${M.redD}" opacity=".7"/><path d="${[-128, 128, 58, -60].map((f) => Q.strip((v) => f - 2 * v, (v) => f + 1 + 4 * v, m * 0.35, m * 0.97, 8, true)).join("")}" fill="${M.redL}" opacity=".55"/>` + [-165, -98, 98, 165, 64, -64].map((f) => lineOn(Q, Array.from({ length: 8 }, (_, i) => [f + i * 0.6, lerp(m * 0.02, m * 0.72, i / 7)]), w * 0.5, dk, 0, 0.6)).join("") + lineOn(Q, Array.from({ length: 13 }, (_, i) => [Q.at(m * 0.9).mid - 88 + i * 176 / 12, m * 0.9]), w * 0.6, dk, 0, 0)
  + (old ? patchOn(q, Q, 62, 92, m * 0.5, m * 0.74, M.vest, M.redL) + patchOn(q, Q, -170, -140, m * 0.6, m * 0.82, M.redD, M.shawlL) : patchOn(q, Q, -100, -72, m * 0.6, m * 0.8, M.redD, M.redL)) + ((st.mud ?? 0) > 0.1 ? `<path d="${Q.strip(-180, 180, m * (1 - 0.16 * st.mud), m, 3)}" fill="${M.dfootD}" opacity="${f1(0.6 * st.mud)}"/>` : "") + apronOn(q, old) + rimOn(q, Q, m * 0.1, m * 0.96); };
// the shawl lies round the shoulders and is tied in front: a knot and two short ends
const knot = (q, h) => { const { S, iOf, cam, w, k } = q, i = iOf(h), v = S.seen(0, i); if (v < 0.12) return ""; const p = S.pt(0, i), z = 0.35 + 0.65 * v; void cam; const T = (x, y) => [p[0] + x * z * k, p[1] + y * k], ink = `stroke="${INK}" stroke-width="${f1(w * 0.95)}" stroke-linejoin="round"`, tail = (g, a, b) => `<path d="${path([T(g * 0.02, 0.0), T(g * a * 0.55 + 0.05 * g, b * 0.45), T(g * a + 0.07 * g, b, 1), T(g * a - 0.02 * g, b - 0.03), T(g * a - 0.1 * g, b + 0.02, 1), T(g * a * 0.4 - 0.06 * g, b * 0.45)])}" fill="${M.shawl}" ${ink}/>` + taperLine([T(g * 0.03, 0.08), T(g * a * 0.7, b * 0.55), T(g * a * 0.95, b * 0.85)], w * 0.45, { col: M.shawlD });
  return tail(1, 0.2, 0.42) + tail(-1, 0.13, 0.5) + `<path d="${path([T(-0.12, -0.03), T(-0.05, -0.12), T(0.07, -0.11), T(0.13, 0), T(0.07, 0.1), T(-0.06, 0.1)])}" fill="${M.shawl}" ${ink}/>` + taperLine([T(-0.05, -0.07), T(0.01, 0), T(-0.02, 0.06)], w * 0.5) + taperLine([T(0.05, -0.06), T(0.07, 0.0), T(0.05, 0.05)], w * 0.4, { col: M.shawlL }); };
function iria(o, old) {
  const prop = { ...(old ? OLDG_PROP : GIRL_PROP) }, sk = SC.skinOf(0), on = o.shawl !== false, sh = () => ({ f: M.shawl, d: M.shawlD, l: M.shawlL });
  return dressed({
    id: o.id ?? (old ? "oldgirl" : "girl"), kind: old ? "elder" : "child", braid: true, prop, handLen: old ? 0.49 : 0.47, headSize: 1, hangOut: 0.23, neckR: old ? 0.12 : 0.115, rings: ringsFor(prop, old ? SHAPE.woman : SHAPE.child, old ? { w: 0.94 } : { w: 0.95, n: 15 }), waist: prop.hip + (old ? 0.36 : 0.45), skirtLen: old ? 2.32 : 1.92,
    hang: { root: [-0.33, 0.2, -0.13], back: [0, 0.3, -0.36], len: old ? 1.35 : 1.42, r: old ? 0.06 : 0.1, side: o.braid ?? "front" },
    hair: (st, cam, i) => braidArt(st, cam, old ? { f: M.hairG, d: M.hairGD, l: M.hairGL, tie: { f: M.red, d: M.redD, l: M.redL } } : { f: M.hairI, d: M.hairID, l: M.hairIL, tie: { f: M.red, d: M.redD, l: M.redL } }, i),
    top: { c: LINEN, marks: (q) => weave(q, M.linenD, 0.06, 0.3) + [20, -22, 48, -50, 160, -160].map((f) => lineOn(q.S, Array.from({ length: 6 }, (_, i) => [f * (1 + 0.05 * i), lerp(0.2, q.n * 0.5, i / 5)]), q.w * 0.45, mixc(M.linenD, INK, 0.25))).join("") + wetOn(q) },
    belt: { c: { f: M.redD, d: mixc(M.redD, INK, 0.4), l: M.red }, low: -0.05, high: 0.08, wide: 1.05, art: (q) => { const p = q.S.patch(-44, 44, -0.5, 0.75, 2, 2); void p; return ""; } },
    skirt: { rings: skirtOf(old ? [[0, 0.41, 0.33], [0.14, 0.49, 0.41], [0.38, 0.56, 0.48], [0.7, 0.64, 0.56], [1, 0.72, 0.63]] : [[0, 0.36, 0.3], [0.15, 0.44, 0.38], [0.4, 0.52, 0.45], [0.7, 0.6, 0.53], [1, 0.68, 0.61]]), c: RED, marks: skirtMarks(old) },
    collar: (q) => ({ front: (on ? shawl(q, { c: sh(), pat: M.shawlL, zigzag: false, front: prop.hip + (old ? 0.62 : 0.6), side: prop.shoulder - (old ? 0.66 : 0.56), back: prop.hip + 0.28 }) : "") + roundCollar(q, { f: M.linen, d: M.linenD }) + (on ? knot(q, prop.shoulder - (old ? 0.36 : 0.3)) : "") + (q.st.snow > 0.2 ? snowOn(q) : "") }),
    arm: { widths: old ? [0.175, 0.18, 0.155, 0.13] : [0.16, 0.165, 0.145, 0.12], cloth: () => LINEN, cuff: 0, ...blouseSleeve, over: on ? { ...shawlArm({ get f() { return M.shawl; }, get d() { return M.shawlD; } }, "none", { to: 0.6, widths: old ? [0.21, 0.225, 0.23, 0.235] : [0.19, 0.2, 0.205, 0.21] }) } : null },
    bareLegs: true, leg: { top: { h: prop.hip + 0.1, w: 0.3, d: 0.22 }, r: [0.16, 0.135, 0.1], hem: 0.86 }, shorts: { c: RED, from: 0.3, to: 0.7, skin: 0.66, wide: 1.05 },   /* a knee that pushes out in a lunge is still under the red cloth */ legC: { get f() { return sk.f; }, get d() { return sk.s; } },
    foot: o.shoes ?? old ? clogs({ w: 0.15, h: 0.21, ankle: 0.105, shaft: 0.1 }) : bareFoot({ w: 0.125, h: 0.17, ankle: 0.09, shaft: 0.092, up: 0.5, ...o.feet }),
    head: o.head === false ? NOHEAD : headOf(old ? oldGirlHead : girlHead, old ? 5 : 3),
  }, sk);
}
const snowOn = (q) => { let s = ""; const { S, n, k, st } = q; for (let i = 0; i < 26; i++) { const f = SC.hash(i * 3.3 + 2) * 360 - 180, r = n * (0.8 + 0.19 * SC.hash(i * 1.7)); if (SC.hash(i * 9.1) > st.snow || S.seen(f, r) < 0.05) continue; const p = S.pt(f, r); s += `<ellipse cx="${f1(p[0])}" cy="${f1(p[1] - 0.05 * k)}" rx="${f1((0.02 + 0.03 * SC.hash(i)) * k)}" ry="${f1(0.016 * k)}" fill="${M.snow}"/>`; } return s; };
export const makeIria = (o = {}) => iria(o, false), makeOldIria = (o = {}) => iria(o, true);

// ---------- the tired man: a long dark coat, patched, its collar up; bare muddy feet (whoever carries the cross walks barefoot)
const MAN_PROP = { H: 6.4, hip: 3.2, knee: 1.7, ankle: 0.25, shoulder: 4.86, neck: 5.08, head: 5.86, sw: 0.5, hw: 0.22, ua: 1.1, fa: 0.98, hand: 0.55, foot: 0.72, hunch: 6 };
export function makeTired(o = {}) {
  const prop = { ...MAN_PROP }, sk = SC.skinOf(0);
  const front = (X, i0, i1, k, w, btn) => lineOn(X, Array.from({ length: 12 }, (_, i) => [6 - 2 * i / 11, lerp(i0, i1, i / 11)]), w * 0.95, INK, 0, 0) + lineOn(X, Array.from({ length: 12 }, (_, i) => [1 - 2 * i / 11, lerp(i0, i1, i / 11)]), w * 0.4, M.coatL, 0, 0) + btn.map((i) => { if (X.seen(-8, i) < 0.2 || X.folded(-8, i)) return ""; const p = X.pt(-8, i); return `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(0.045 * k)}" fill="${M.woodD}" stroke="${INK}" stroke-width="${f1(w * 0.6)}"/>`; }).join("");
  return dressed({
    id: o.id ?? "man", kind: "man", prop, handLen: 0.55, headSize: 1, hangOut: 0.2, neckR: 0.14, rings: ringsFor(prop, SHAPE.man, { w: 0.93, d: 0.92 }), waist: prop.hip + 0.42, skirtLen: 2.45, onePiece: true,
    top: { c: COAT, marks: (q) => weave(q, M.coatD, 0.085, 0.5) + `<path d="${q.S.patch(62, 122, 0, q.n * 0.7, 6)}${q.S.patch(-122, -62, 0, q.n * 0.7, 6)}" fill="${M.coatD}" opacity=".55"/>` + front(q.S, 0, q.n, q.k, q.w, [q.n * 0.24, q.n * 0.56, q.n * 0.86]) + patchOn(q, q.S, 26, 62, q.n * 0.42, q.n * 0.68, M.vestD, M.coatL) + patchOn(q, q.S, 140, 186, q.n * 0.5, q.n * 0.74, M.trousers, M.coatL) + lineOn(q.S, Array.from({ length: 8 }, (_, i) => [180, i / 7 * q.n * 0.9]), q.w * 0.6, mixc(M.coatD, INK, 0.4)) + rimOn(q, q.S, q.n * 0.05, q.n * 0.82) },
    skirt: { rings: skirtOf([[0, 0.5, 0.39], [0.16, 0.55, 0.45], [0.42, 0.59, 0.49], [0.72, 0.64, 0.54], [1, 0.7, 0.6]]), c: COAT, marks: (q) => { const { Q, m, w } = q, dk = mixc(M.coatD, INK, 0.35); return weave(q, M.coatD, 0.085, 0.5) + `<path d="${[-150, -108, 108, 150, 66, -66].map((f) => Q.strip((v) => f - 5 * v, (v) => f + 3 + 8 * v, m * 0.15, m, 12, true)).join("")}" fill="${M.coatD}" opacity=".6"/>` + front(Q, 0, m, q.k, w, [0.12 * m, 0.34 * m]) + [32, -36].map((f) => lineOn(Q, [[f - 12, m * 0.2], [f, m * 0.215], [f + 12, m * 0.2]], w * 0.95, INK, 0, 0)).join("") + patchOn(q, Q, -62, -30, m * 0.5, m * 0.72, M.vest, M.coatL) + patchOn(q, Q, 110, 140, m * 0.55, m * 0.78, M.trousers, M.coatL) + lineOn(Q, Array.from({ length: 13 }, (_, i) => [Q.at(m * 0.93).mid - 88 + i * 176 / 12, m * 0.93]), w * 0.55, dk, 0, 0) + `<path d="${Q.strip(-180, 180, m * 0.86, m, 3)}" fill="${M.dfootD}" opacity="${f1(0.2 + 0.4 * (q.st.mud ?? 0))}"/>` + rimOn(q, Q, m * 0.05, m * 0.96); } },
    collar: (q) => standCollar(q, { f: mixc(M.coat, M.coatD, 0.25), d: M.coatD }, { h: 0.24, gap: 24 }),
    arm: { widths: [0.225, 0.225, 0.2, 0.17], cloth: () => COAT, cuff: 0, ...sleeve((q) => { const w = 0.02 * q.k, c = mixc(M.coatD, INK, 0.35); return crease(q, 0.9, 1.1, -0.2, c, w) + crease(q, 1.15, -1.1, 0.1, c, w) + across(q, 1.7, INK, w * 0.9) + across(q, 1.77, M.coatL, w * 0.5); }) },
    leg: { top: { h: prop.hip + 0.2, w: 0.44, d: 0.32 }, r: [0.26, 0.2, 0.175], hem: 0.78 }, legC: TROUSERS,
    foot: o.shoes ? clogs() : bareFoot({ w: 0.15, h: 0.2 }), head: headOf(manHead, 4),
  }, sk);
}
// ---------- the brother at 77: bent, the same waistcoat with one patch more, a scarf
const OLDB_PROP = { H: 5.85, hip: 2.86, knee: 1.52, ankle: 0.24, shoulder: 4.36, neck: 4.56, head: 5.35, sw: 0.46, hw: 0.21, ua: 1.0, fa: 0.9, hand: 0.53, foot: 0.68, hunch: 13 };
export function makeOldBrother(o = {}) {
  const prop = { ...OLDB_PROP }, sk = SC.skinOf(0);
  return dressed({
    id: o.id ?? "oldboy", kind: "elder", prop, handLen: 0.53, headSize: 1, hangOut: 0.15, neckR: 0.15, rings: ringsFor(prop, SHAPE.man, { w: 0.92, d: 0.95 }),
    top: { c: LINEN, marks: vestMarks(prop, true) }, collar: (q) => { const c = shirtCollar(q, LINEN, sk, 0.94); return { ...c, front: c.front + (q.st.snow > 0.2 ? snowOn(q) : "") }; },
    arm: { widths: [0.2, 0.2, 0.18, 0.15], cloth: () => LINEN, cuff: 0, ...linenSleeve(true) },
    leg: { top: { h: prop.hip + 0.4, w: 0.47, d: 0.35 }, r: [0.27, 0.22, 0.2], hem: 0.86 }, legC: TROUSERS, legMarks: kneePatch,
    foot: (o.shoes ?? true) ? clogs() : bareFoot(), head: headOf(oldBoyHead, 6),
  }, sk);
}
export const SC_PEOPLE = { boy: makeBrother, girl: makeIria, man: makeTired, oldgirl: makeOldIria, oldboy: makeOldBrother };
