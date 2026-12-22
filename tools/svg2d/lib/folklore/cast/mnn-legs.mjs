// Manananggal: WHOLE LEGS that act alone, from the petal ring down (D2, 22 Dec 2026). Truth: the Tala sheet (legs), key-I1, key-I7 (Mateo's).
// ============================== USAGE ==============================
//   import { legs, legsShadow, legShadowWall } from "./mnn-legs.mjs";      MN.resetIds() + MN.mood(..) first in every frame. Screen px.
//   legs({ kind "tala" (terracotta wrap, diamond band) | "mateo" (yellow rolled trousers; owner's skin; yellow: true = a little too grey, 33),
//          ring: [x, y] (middle of the petal ring's base = waist), foot: [x, y] (ground, middle between both feet), k (px per hh, 110..450): as in MP.VIEWS; the cloth fits itself between them,
//          face -1 | 1 (where the feet work to), t, state: "stand" (default; the weight always shifts a little) | "feel" (the near foot gropes over the ground, t drives it, u = how far out 0..1) |
//          "walk" (u 0..1 = two steps in from the RIGHT, stops on `foot`; near foot lands at u .42, far foot at .92; shot 33) | "flinch" (u 0..1),
//          near / far: { x, y, heel, toes, view, ... } any foot() option for one foot in SCREEN px (shot 1: ring [878,905], foot [800,1700], near: { x: 668, y: 1735, heel: 0 }),
//          wear: true | false anklet (default: tala on, mateo off), swing deg, sway -1..1 (cloth pushed),
//          petals: false | { open, search, salt, shrivel, clench ... } (passed on to petals()),
//          grey 0..1 (ash colour creeps from the top down), ash 0..1 (21: loses its shape from the top, falls into a heap; the anklet drops out, bounces twice, lies), smokeRim 0..1 (white smoke off the ring), shadow: false, light })
//     -> { svg, back, front, at: { ring, rim, ringW, hem, nearFoot, farFoot (foot().at), anklet (where it lies after the fall), heapTop } }
//        back = ground shadow + the petals behind + dark inside, front = the rest: something that sinks onto the ring goes BETWEEN back and front.
//   legsShadow({ x, y (between the feet), k, t, wiggle 0..1 (the toes), lean (+ = falls to the right, default -.3), long 1, col, a }) -> svg: 16, their long shadow on the ground, big; the toes move
//   legShadowWall({ x, y (waist), k, t, h hh (waist to ground, default 2.1), col, a }) -> svg flat shadow of Mateo's legs on the woven wall (28); the upper half's shadow stands on [x, y]
//   ankletBeats: ash: anklet leaves the foot at ash .52, tings at .64, .73, .78.   Weight: tala about 55 KB, mateo 45 KB; twice that only while grey / ash creeps.
// Pure functions of (t, numbers).
import * as MN from "../../legend-mnn-look.mjs";
import { logLeg } from "../../limbs.mjs";
import { petals, ink, line, shape, path, poly, f1, ease, ss } from "./mnn-petals.mjs";
import { foot, wrapPattern, toeAct } from "./mnn-feet.mjs";
import { ankletFall, ashHeap, ashFall, smoke } from "../../legend-mnn-props.mjs";
const { M, E, clamp, lerp, hash, mix } = MN, D = Math.PI / 180;
const lum = (h) => (parseInt(h.slice(1, 3), 16) * 0.3 + parseInt(h.slice(3, 5), 16) * 0.59 + parseInt(h.slice(5, 7), 16) * 0.11) / 255;
const KEEP = () => new Set([E.silver, E.silverL, E.silverD, E.ink, M.salt, M.saltS, M.groundDD].map((c) => c.toLowerCase()));
// the same drawing in ash colours: every hex by its lightness
export const ashen = (svg) => { const keep = KEEP(); return svg.replace(/#[0-9a-fA-F]{6}(?![0-9a-zA-Z])/g, (h) => { if (keep.has(h.toLowerCase())) return h; const l = lum(h); return l < 0.32 ? mix(E.ink, M.ashD, clamp(0.35 + l * 2)) : l < 0.55 ? mix(M.ashD, M.ash, (l - 0.32) / 0.23) : mix(M.ash, M.ashL, clamp((l - 0.55) / 0.25)); }); };

function wrapSkirt(R, H, k, lw, st) {   // R ring middle, H hem middle
  const hx = H[0] - R[0], hy = H[1] - R[1], l = Math.hypot(hx, hy) || 1, nx = hy / l, ny = -hx / l;
  const T = (p) => { const b = p[1], knee = Math.sin(Math.PI * clamp(b * 0.9 + 0.05)) * (st.knee ?? 0) * k, c = clamp(b), sw = st.sway * k * 0.1 * b * b + 0.012 * k * Math.sin(st.t * 1.5 - b * 2.2) * b; return [R[0] + hx * b + nx * p[0] * k + knee + sw, R[1] + hy * b + ny * p[0] * k, ...(p[2] ? [1] : [])]; };
  const inside = shape(path([[-0.47, 1.03], [-0.2, 0.9], [0.1, 0.84], [0.38, 0.9], [0.22, 1.02], [-0.1, 1.08], [-0.38, 1.11]].map(T)), mix(M.wrapS, E.ink, 0.3), lw);
  const d = path([[-0.46, -0.03, 1], [-0.49, 0.1], [-0.47, 0.35], [-0.42, 0.55], [-0.41, 0.76], [-0.475, 1.05, 1], [-0.36, 1.03], [-0.16, 0.985], [0.03, 0.9], [0.215, 0.83, 1], [0.3, 0.9], [0.385, 0.95, 1], [0.4, 0.75], [0.44, 0.55], [0.49, 0.34], [0.505, 0.09], [0.46, -0.03, 1]].map(T)), [id, def] = wrapPattern(R, 0, k / 260);
  const cut = (P, wd) => `<path d="${path(P.map(T), false)}" fill="none" stroke="${M.wrapB}" stroke-width="${f1(wd * k)}" stroke-linecap="round"/>`;
  const mid = (u) => [lerp(-0.42, 0.2, u), lerp(0.85, 0.51, u) - 0.03 * Math.sin(Math.PI * u)], dia = (x, y, r) => `<path fill-rule="evenodd" d="${[1, 0.42].map((q) => poly([[x - r * q, y + 0.02 * q], [x, y - r * 0.62 * q], [x + r * q, y - 0.02 * q], [x, y + r * 0.62 * q]].map(T))).join("")}" fill="${M.wrapB}"/>`;
  const dot = (x, y, r) => { const p = T([x, y]); return `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(r * k)}" fill="${M.wrapB}"/>`; };
  let s = `<path d="${d}" fill="url(#${id})"/>`;
  s += `<path d="${path([[0.23, -0.05], [0.24, 0.3], [0.2, 0.6], [0.21, 0.83], [0.6, 1.1], [0.7, -0.05]].map(T))}" fill="${M.wrapS}" opacity=".75"/>`;
  s += cut([[-0.45, 0.72], [-0.15, 0.6], [0.05, 0.48], [0.235, 0.35]], 0.018) + cut([[-0.47, 0.985], [-0.2, 0.885], [0.02, 0.775], [0.21, 0.67]], 0.018) + cut([[0.22, 0.53], [0.32, 0.57], [0.44, 0.55]], 0.016) + cut([[0.22, 0.79], [0.3, 0.84], [0.41, 0.83]], 0.015);
  for (let i = 0; i < 4; i++) { const m = mid(0.12 + i * 0.26), q = mid(0.25 + i * 0.26); s += dia(m[0], m[1], 0.094) + (i < 3 ? dot(q[0], q[1] - 0.075, 0.017) + dot(q[0], q[1] + 0.075, 0.017) : ""); } s += dia(0.325, 0.7, 0.07);
  // folds fan out of the knot at the right hip
  const F = (P, w, o) => line(P.map(T), w, o), sh = M.wrapS;
  s += F([[0.3, 0.0], [0.0, 0.13], [-0.25, 0.2], [-0.47, 0.36]], k * 0.05, { col: sh }) + F([[0.31, 0.06], [0.06, 0.3], [-0.2, 0.5], [-0.42, 0.66]], k * 0.06, { col: sh }) + F([[0.31, 0.12], [0.16, 0.36], [-0.02, 0.56]], k * 0.045, { col: sh });
  s += F([[0.3, -0.01], [0.0, 0.1], [-0.25, 0.17], [-0.47, 0.32]], lw * 0.9) + F([[0.31, 0.04], [0.06, 0.27], [-0.2, 0.47], [-0.42, 0.62]], lw * 0.9) + F([[0.315, 0.1], [0.16, 0.34], [-0.03, 0.54]], lw * 0.8) + F([[0.1, -0.02], [-0.12, 0.05], [-0.4, 0.09]], lw * 0.7) + F([[-0.3, 0.98], [-0.12, 0.92], [0.06, 0.8]], lw * 0.6);
  s += F([[0.33, -0.02], [0.26, 0.3], [0.225, 0.6], [0.215, 0.83]], lw * 1.1, { a: 0, b: 0 }) + F([[0.36, 0.0], [0.42, 0.25], [0.39, 0.5]], lw * 0.8) + F([[-0.41, 0.04], [-0.44, 0.16], [-0.43, 0.28]], k * 0.028, { col: mix(M.wrap, M.wrapB, 0.45) });
  return { back: inside, front: def + shape(d, M.wrap, lw, s) };
}
function trouserLeg(hip, end, k, lw, far, face, sway, t) {   // one leg of the yellow trousers with its rolled cuff
  const dx = end[0] - hip[0], dy = end[1] - hip[1], l = Math.hypot(dx, dy) || 1, nx = dy / l, ny = -dx / l, T = (p) => { const b = p[1], c = Math.sin(Math.PI * clamp(b)) * sway * k * 0.05 + 0.006 * k * Math.sin(t * 1.3 - b * 2) * b; return [hip[0] + dx * b + nx * p[0] * k + c, hip[1] + dy * b + ny * p[0] * k, ...(p[2] ? [1] : [])]; };
  const h = 0.2 * k / l, base = far ? mix(M.trou, M.trouS, 0.35) : M.trou, inside = shape(path([[-0.2, 1], [0, 0.97], [0.2, 1], [0.12, 1.02], [-0.12, 1.02]].map(T)), mix(M.trouS, E.ink, 0.5), lw * 0.8);
  const tube = path([[-0.2, -0.02, 1], [0.22, -0.02, 1], [0.21, 0.3], [0.185, 0.6], [0.185, 1 - h * 0.6, 1], [-0.185, 1 - h * 0.6, 1], [-0.19, 0.6], [-0.215, 0.3]].map(T)), S = (P) => `<path d="${path(P.map(T))}" fill="${M.trouS}"/>`;
  const F = (P, w, o) => line(P.map(T), w, o);
  const s = S([[0.08, -0.05], [0.12, 0.3], [0.06, 0.55], [0.1, 0.9], [0.4, 0.9], [0.4, -0.05]]) + F([[-0.17, 0.06], [-0.1, 0.16], [0.02, 0.22]], k * 0.03, { col: M.trouS }) + F([[-0.14, 0.72], [-0.02, 0.6], [0.06, 0.42]], k * 0.045, { col: M.trouS }) + F([[-0.15, 0.2], [-0.16, 0.4], [-0.13, 0.62]], k * 0.022, { col: M.trouL }) + F([[-0.16, 0.05], [-0.06, 0.14], [0.05, 0.19]], lw * 0.7) + F([[0.0, 0.76], [0.05, 0.6], [0.12, 0.46]], lw * 0.7) + F([[-0.02, 0.36], [0.05, 0.28], [0.13, 0.12]], lw * 0.6);
  const cuff = path([[-0.2, 1 - h * 1.0], [0, 1 - h * 0.9], [0.2, 1 - h * 1.02], [0.222, 1 - h * 0.5], [0.21, 1.0], [0, 1 + h * 0.14], [-0.21, 1.0], [-0.222, 1 - h * 0.5]].map(T));
  return { back: inside, front: shape(tube, base, lw, s) + shape(cuff, base, lw, S([[0.1, 0], [0.13, 1 - h * 0.5], [0.08, 1.2], [0.5, 1.2], [0.5, 0]]) + S([[-0.4, 1 - h * 0.06], [0, 1 + h * 0.02], [0.4, 1 - h * 0.06], [0.4, 1.3], [-0.4, 1.3]]) + F([[-0.18, 1 - h * 0.8], [-0.19, 1 - h * 0.45], [-0.17, 1 - h * 0.2]], k * 0.02, { col: M.trouL })) };
}

export function legs(o = {}) {
  const { kind = "tala", k = 270, face = -1, t = 0, state = "stand", u = 0, grey = 0, ash = 0, smokeRim = 0, light = -1, sway = 0, swing = 0 } = o, tala = kind === "tala", who = tala ? "tala" : o.yellow ? "yellow" : "mateo";
  let R = [...(o.ring ?? [540, 900])], G = [...(o.foot ?? [R[0], R[1] + 2.3 * k])]; const lw = clamp(k * 0.021, 2.4, 9), fl = k * (tala ? 0.72 : 0.7), top0 = R[1], v = clamp(u);
  // ---- where the feet stand (offsets from G in hh) and what they do
  let N = { x: face * (tala ? 0.2 : 0.37), y: 0.02, heel: 0, lift: 0, toes: "rest" }, F = { x: -face * (tala ? 0.24 : 0.37), y: tala ? -0.1 : -0.035, heel: 0, lift: 0, toes: "rest" }, knee = 0, clench = 0, sw = sway, view = tala ? ["top34", "front"] : ["side", "side"], fFace = [face, tala ? face : -face], ringD = [0, 0];
  const ws = Math.sin(t * 0.9) * 0.6 + Math.sin(t * 0.53 + 1) * 0.4; ringD = [0.02 * ws, 0.008 * Math.abs(ws)]; sw += 0.12 * Math.sin(t * 0.9 - 0.7);
  if (state === "stand") { N.press = 0.5 - 0.5 * ws; F.press = 0.5 + 0.5 * ws; }
  if (state === "feel") { const a = ss(0, 1, v), q = Math.sin(t * 1.9), r = Math.sin(t * 1.9 + 1.2); N.x += face * a * (0.2 + 0.2 * q); N.y += a * (0.03 + 0.05 * r); N.lift = a * 0.035 * Math.max(0, Math.sin(t * 3.8 + 0.6)); N.heel = a * (20 + 7 * r); N.toes = toeAct("feel", 0, t).map((c, i) => lerp(toeAct("rest", 0, t)[i], c, a)); knee = face * 0.05 * a * (1 + 0.5 * q); ringD[0] -= face * 0.04 * a; F.press = a; sw += 0.25 * a * Math.cos(t * 1.9); }
  if (state === "flinch") { const j = ss(0, 0.12, v) * (1 - ss(0.35, 1, v)); N.x -= face * 0.09 * j; N.toes = { name: "flinch", u: v }; F.toes = { name: "flinch", u: clamp(v * 1.05 - 0.05) }; N.heel = -14 * j; N.lift = 0.02 * j; F.x -= face * 0.02 * j; ringD[1] -= 0.045 * j; ringD[0] -= face * 0.05 * j; clench = j; sw += 0.7 * Math.sin(v * 16) * (1 - v) * ss(0, 0.1, v); knee = -face * 0.03 * j; }
  if (state === "walk") { view = ["side", "side"]; fFace = [face, face]; N.x = face * 0.2; F.x = -face * 0.26; F.y = -0.09;
    const W = 1.5, sg = -face, step = (f, a, b) => { const q = clamp((v - a) / (b - a)), e = ease(q); f.x += sg * W * (1 - e); f.lift = 0.15 * Math.sin(Math.PI * q) ** 1.2; f.heel = q > 0 && q < 1 ? 38 * Math.sin(Math.PI * clamp(q * 1.45)) * (q < 0.69 ? 1 : 0) - 17 * Math.sin(Math.PI * clamp((q - 0.62) / 0.38)) : 0; f.press = ss(b, b + 0.05, v); f.toes = q > 0 && q < 1 ? toeAct("rest", 0, t).map((c) => c - 0.35 * Math.sin(Math.PI * clamp((q - 0.5) / 0.5))) : "rest"; return e; };
    const e1 = step(N, 0.02, 0.42), e2 = step(F, 0.5, 0.92), m = 1 - (e1 + e2) / 2; ringD[0] += sg * W * m + face * 0.05 * Math.sin(Math.PI * clamp(v)); ringD[1] += 0.03 * Math.cos((v - 0.22) * Math.PI * 4.4) * (v < 0.95 ? 1 : 0.3); sw += 0.5 * (N.lift + F.lift) * 6 * face * -0.3; }
  // ash: the waist sinks while the edge eats its way down
  const A = clamp(ash); if (A > 0) R[1] += (G[1] - R[1]) * 0.16 * ss(0, 0.5, A);
  R = [R[0] + ringD[0] * k, R[1] + ringD[1] * k]; const leg = G[1] - R[1];
  const FT = [N, F].map((f, i) => ({ x: G[0] + f.x * k, y: G[1] + f.y * k, lift: f.lift * k, heel: f.heel, toes: f.toes, press: f.press ?? 0.4, view: view[i], face: fFace[i], ...(i ? o.far : o.near) }));
  // ---- cloth and shins
  const ph = o.petals === false ? null : petals({ x: R[0], y: R[1] + 0.02 * k, w: k * (tala ? 0.96 : 0.86), t, light, clench, ...(o.petals ?? {}), shrivel: Math.max(o.petals?.shrivel ?? 0, ss(0, 0.6, grey)) });
  let back = "", front = "", hemP; const FA = [];
  const mk = (i, shin) => { const f = foot({ who, len: fl, foot: tala ? (i ? "R" : "L") : (i ? "R" : "L"), small: k < 330, hem: false, lw: lw, light, t: t + i * 1.7, swing: swing + (i ? 0 : -(N.lift + F.lift) * 60 * Math.sin(t * 16)), dirt: k > 200 ? 0.35 : 0, shadow: false, wear: i ? false : o.wear ?? tala, nolog: true, ...FT[i], shin }); FA[i] = f; return f; };
  if (tala) {
    const H = [lerp(R[0], (FT[0].x + FT[1].x) / 2 + (FT[0].face * 0.06 + 0.06) * k, 0.62) , R[1] + leg * 0.585], sk = wrapSkirt(R, H, k, lw, { knee, sway: sw, t }); hemP = H;
    const far = mk(1, [H[0] + (face < 0 ? 0.17 : -0.17) * k, H[1] - 0.02 * leg]), near = mk(0, [H[0] + (face < 0 ? -0.13 : 0.14) * k, H[1] - 0.01 * leg]);
    front = sk.back + far.front + near.front + sk.front;
  } else {
    const cu = [0, 1].map((i) => { const f = FT[i], side = f.x > G[0] + 0.0 ? 1 : -1, hip = [R[0] + (i ? -face : face) * 0.215 * k, R[1]], an = [f.x - f.face * fl * 0.31, f.y - f.lift - fl * (0.56 + Math.max(0, f.heel) * 0.006)], b = 0.76; return { hip, end: [lerp(hip[0], an[0], b), lerp(hip[1], an[1], b)] }; });
    const nearFirst = [1, 0].map((i) => { const T = trouserLeg(cu[i].hip, cu[i].end, k, lw, state === "walk" && i === 1, face, sw, t), dir = [cu[i].end[0] - cu[i].hip[0], cu[i].end[1] - cu[i].hip[1]], f = mk(i, [cu[i].end[0] - dir[0] * 0.03, cu[i].end[1] - dir[1] * 0.03]); return T.back + f.front + T.front; });
    front = nearFirst.join(""); hemP = [(cu[0].end[0] + cu[1].end[0]) / 2, (cu[0].end[1] + cu[1].end[1]) / 2];
  }
  if (ph) front += ph.front;
  FT.forEach((f, i) => { const a = FA[i].at, hip = [R[0] + (i ? 0.1 : -0.1) * k * -face * (tala ? 1 : -1), R[1]], kn = [lerp(hip[0], a.ankle[0], 0.52) + f.face * 0.05 * k, lerp(hip[1], a.ankle[1], 0.52)]; if (A < 0.3) logLeg({ owner: `${kind}.${i ? "R" : "L"}`, fig: kind, hip, knee: kn, ankle: a.ankle, heel: a.heel, toe: a.toe, k: 1, headH: k, fwd: f.view === "front" ? [0, 0] : [f.face, 0], planted: f.lift < 3, pelvis: R }); });
  // ---- ground shadow (soft edge cut by hand, falls away from the lamp)
  const sx = (FT[0].x + FT[1].x) / 2, sd = light < 0 ? 1 : -1, near = 1 - ss(0.4, 0.9, A), shd = o.shadow === false ? "" : `<path d="${path([[sx - 0.62 * k, G[1] + 0.02 * k], [sx - 0.2 * k, G[1] + 0.1 * k], [sx + 0.35 * k, G[1] + 0.07 * k], [sx + sd * 0.95 * k, G[1] + 0.03 * k], [sx + sd * 0.8 * k, G[1] - 0.1 * k], [sx, G[1] - 0.17 * k], [sx - 0.5 * k, G[1] - 0.09 * k]])}" fill="${M.groundDD}" opacity="${f1(75 * lerp(0.5, 1, near)) / 100}"/>`;
  back = ph ? ph.back : "";
  const at = { ring: R, rim: ph?.at.rim ?? R, ringW: k * (tala ? 0.96 : 0.86), hem: hemP, nearFoot: FA[0].at, farFoot: FA[1].at };
  // ---- grey from the top down, then ash
  const ragged = (y, amp, seed) => { const P = [], x0 = G[0] - 2.4 * k, n = 30; for (let i = 0; i <= n; i++) P.push([x0 + i / n * 4.8 * k, y + (hash(seed + i * 1.9) - 0.5) * amp + Math.sin(i * 0.9 + seed) * amp * 0.3]); return P; };
  const clipBetween = (Pa, yb) => { const id = MN.uid("g"); return [id, `<clipPath id="${id}"><path d="${path([...Pa.map((p, i) => i === 0 || i === Pa.length - 1 ? [...p, 1] : p), [Pa[Pa.length - 1][0], yb, 1], [Pa[0][0], yb, 1]])}"/></clipPath>`]; };
  const far = G[1] + k;
  if (grey > 0 && grey < 1 && A === 0) { const y = lerp(top0 - 0.55 * k, G[1] + 0.12 * k, grey), P = ragged(y, 0.16 * k, 3), [id, c] = clipBetween(P, far), gb = ashen(back), gf = ashen(front); back = gb + (back ? `${c}<g clip-path="url(#${id})">${back}</g>` : ""); const [id2, c2] = clipBetween(P, far); front = gf + `${c2}<g clip-path="url(#${id2})">${front}</g>`; }
  else if (grey >= 1 || A > 0) { back = ashen(back); front = ashen(front); }
  if (A > 0) {
    const y = lerp(top0 - 0.5 * k, G[1] + 0.05 * k, ease(clamp(A / 0.7)) * 0.45 + clamp(A / 0.7) * 0.55), P = ragged(y, 0.24 * k, 11 + Math.floor(0)).map((p, i) => [p[0], p[1] + Math.sin(A * 40 + i * 1.7) * 0.02 * k]), hw = k * 1.85, heap = ashHeap({ x: G[0] + 0.02 * k, y: G[1] + 0.04 * k, w: hw, h: ss(0.12, 0.85, A), seed: 5, t });
    const [id, c] = clipBetween(P, far), [id2, c2] = clipBetween(P, far), live = A < 0.74;
    // crumbs hang on the broken edge and roll off it
    let crumbs = ""; if (live && y > R[1] - 0.3 * k) for (let i = 0; i < 16; i++) { const q = (A * 9 + hash(i * 3.3)) % 1, wz = y < hemP[1] ? 0.5 : 0.34, x = lerp(R[0], G[0], clamp((y - R[1]) / leg)) + (hash(i * 5.9 + Math.floor(A * 9 + hash(i * 3.3))) - 0.5) * 2 * wz * k, r = k * (0.02 + 0.035 * hash(i * 7.1)) * (1 - q * 0.5), yy = y - 0.03 * k + q * q * 0.5 * k, xx = x + (hash(i) - 0.5) * q * 0.4 * k; if (yy < G[1]) crumbs += `<path d="${path([[xx - r * 1.3, yy], [xx - r * 0.3, yy - r], [xx + r * 1.1, yy - r * 0.4], [xx + r * 0.8, yy + r * 0.7], [xx - r * 0.5, yy + r * 0.8]])}" fill="${[M.ash, M.ashL, M.ashD][i % 3]}" stroke="${E.ink}" stroke-width="${f1(lw * 0.6)}"/>`; }
    const fall = ashFall({ x: G[0], y0: Math.min(y, G[1] - 0.2 * k), y1: G[1], w: k * 1.0, a: Math.sin(Math.PI * clamp(A / 0.92)) * 0.95, t, seed: 9 });
    const uF = clamp((A - 0.5) / 0.32), an = FA[0].at.anklet, fell = A > 0.5 && (o.wear ?? tala), al = fell ? ankletFall({ from: [an[0], Math.max(an[1], y - 0.1 * k)], ground: G[1] + 0.1 * k, w: k * 0.3, dx: face * 0.42 * k - (an[0] - G[0]), u: uF, t }) : null;
    let fr = front; back = live ? c + `<g clip-path="url(#${id})">${back}</g>` : ""; fr = live ? c2 + `<g clip-path="url(#${id2})">${fr}</g>` : "";
    back = heap.back + back; front = fr + crumbs + fall + heap.front + (al ? al.svg : ""); at.heapTop = heap.at.top; if (al) at.anklet = al.at.rest;
  }
  const smk = smokeRim > 0 ? smoke({ x: R[0], y: R[1] - 0.22 * k, w: k * 1.05, h: k * 1.6, a: smokeRim, t }) : "";
  back = shd + back; front += smk; return { svg: back + front, back, front, at };
}
// ---------- shadows: the same drawing as one flat shape
const flat = (svg, col) => svg.replace(/<clipPath[^>]*><path (id="[^"]*") (d="[^"]*")\/><\/clipPath>/g, (m, id, d) => `<path ${id} ${d} fill="${col}"/>`).replace(/<pattern[\s\S]*?<\/pattern>/g, "").replace(/ stroke="#[0-9a-fA-F]{6}"/g, "").replace(/<g clip-path="[^"]*">[\s\S]*?<\/g>/g, "").replace(/#[0-9a-fA-F]{6}(?![0-9a-zA-Z])/g, col);
export function legsShadow({ x = 540, y = 1500, k = 420, t = 0, wiggle = 1, lean = -0.3, long = 1, col = M.groundDD, a = 0.9, kind = "tala", toeLen = 1.4 } = {}) {
  const w = toeAct("wiggle", 0, t).map((c, i) => c * wiggle * 1.5 + (1 - wiggle) * 0.05), l = legs({ kind, ring: [0, -2.1 * k], foot: [0, 0], k, t, shadow: false, wear: false, near: { toes: w, spread: 1.5, view: "top34", scar: false, toeLen, free: true, x: -0.26 * k }, far: { toes: w.slice().reverse(), spread: 1.5, view: "top34", face: 1, scar: false, toeLen, free: true, x: 0.12 * k }, petals: { search: 1 } });
  return `<g opacity="${a}" transform="matrix(1.12 0 ${f1(-lean * 100) / 100} ${f1(72 * long) / 100} ${f1(x)} ${f1(y)})">${flat(l.svg, col)}</g>`;
}
export function legShadowWall({ x = 640, y = 1330, k = 300, t = 0, h = 2.1, col = mix(M.wallD, M.under, 0.55), a = 0.85, kind = "mateo", ring = false } = {}) {
  const l = legs({ kind, ring: [x, y], foot: [x, y + h * k], k, t, shadow: false, petals: ring ? {} : false }); return `<g opacity="${a}">${flat(l.svg, col)}</g>`;
}
