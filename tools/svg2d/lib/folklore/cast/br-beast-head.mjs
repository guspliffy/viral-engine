// The bowl of rings: THE MONSTER'S HEAD, her mask, her hands, and the pen all of M1's drawings use. M1 (creative director), 27 Dec 2026. Drawn beside design/ref/monster-sheet + key-20-v2.
// ============================== USAGE ==============================
//   The shot writer does not call this file: LIB/legend-br-beast.mjs does (beast, tear, half ...).
//   beastHead({ x, y, k (crown..jaw), roll, look [x, y], open 0..1 (the tall hole), talk 0..1 (throat light), breath, t, light 0..1, hair 0..1, mask: { u 0..1 out of place, x, y, k, roll } | null, lag [x, y] })
//        -> { back (hair behind), front, at: { crown, jaw, mouth, eyeL, eyeR, mask } }
//   maskFace({ x, y, k, roll, t, C, expr })   the bride's face as a loose shell (P1's head clipped along a torn edge) -> svg
//   demonHand({ wrist, ang, w, len, curl, spread, side, foot }) -> geometry { ds, fingers, palm, tip, mid }; handInner(h, C, o) paints it inside solid()
//   PEN: sm, curve, dense, tube, brush, solid, orient, colsOf(light), grainFill(), rotP
// ===================================================================
import * as BR from "../../legend-br-look.mjs";
const { M, E, INK, lerp, clamp, hash, mix, uid } = BR;
export const D2R = Math.PI / 180, sin = Math.sin, cos = Math.cos;
export const sm = (a, b, u) => { const q = clamp((u - a) / (b - a)); return q * q * (3 - 2 * q); };
export const r1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? 0 : q; };
export const L2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
export const rotP = (p, a, [cx, cy] = [0, 0]) => { const s = sin(a * D2R), c = cos(a * D2R), x = p[0] - cx, y = p[1] - cy; return [cx + x * c - y * s, cy + x * s + y * c]; };
const op = (o) => (o < .995 ? ` opacity="${Math.round(o * 100) / 100}"` : "");
// ---- the pen -----------------------------------------------------------------------------------------------------------
const J = (v) => { let o = ""; for (let i = 0; i < v.length; i++) { const z = String(r1(v[i])).replace(/^(-?)0\./, "$1."); o += (i && z[0] !== "-" ? " " : "") + z; } return o; };
export function curve(P, closed = true, ten = .5) {   // a soft line through the points (relative, smooth joints: "s")
  const N = P.length; if (N < 2) return "";
  let X = r1(P[0][0]), Y = r1(P[0][1]), d = `M${J([X, Y])}`; const g = (i) => (closed ? P[(i + N) % N] : P[Math.max(0, Math.min(N - 1, i))]), k = ten / 3;
  for (let i = 0; i < (closed ? N : N - 1); i++) { const a = g(i - 1), b = g(i), c = g(i + 1), e = g(i + 2), nx = r1(r1(c[0] - X) + X), ny = r1(r1(c[1] - Y) + Y), q = [c[0] - (e[0] - b[0]) * k - X, c[1] - (e[1] - b[1]) * k - Y, nx - X, ny - Y]; d += (i ? "s" : "c") + J(i ? q : [(c[0] - a[0]) * k, (c[1] - a[1]) * k, ...q]); X = nx; Y = ny; }
  return d + (closed ? "z" : "");
}
export const poly = (P, closed = true) => { let X = r1(P[0][0]), Y = r1(P[0][1]); const v = []; let d = `M${J([X, Y])}l`; for (const p of P.slice(1)) { const a = r1(p[0] - X), b = r1(p[1] - Y); v.push(a, b); X = r1(X + a); Y = r1(Y + b); } return d + J(v) + (closed ? "z" : ""); };
export const area = (P) => P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
export const orient = (P) => (area(P) < 0 ? [...P].reverse() : P);
export function dense(P, m = 24) {
  if (P.length === 2) return Array.from({ length: m + 1 }, (_, i) => L2(P[0], P[1], i / m));
  const out = [], q = 8, g = (i) => P[Math.max(0, Math.min(P.length - 1, i))];
  for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < q; j++) { const u = j / q, a = g(i - 1), b = g(i), c = g(i + 1), e = g(i + 2), f = (z) => .5 * (2 * b[z] + (c[z] - a[z]) * u + (2 * a[z] - 5 * b[z] + 4 * c[z] - e[z]) * u * u + (3 * b[z] - a[z] - 3 * c[z] + e[z]) * u * u * u); out.push([f(0), f(1)]); }
  out.push(P[P.length - 1]); const cum = [0]; for (let i = 1; i < out.length; i++) cum.push(cum[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]));
  const T = cum[cum.length - 1] || 1, res = []; let k = 0; for (let i = 0; i <= m; i++) { const s = T * i / m; while (k < cum.length - 2 && cum[k + 1] < s) k++; res.push(L2(out[k], out[k + 1], clamp((s - cum[k]) / ((cum[k + 1] - cum[k]) || 1)))); } res.len = T; return res;
}
const wAt = (W, s) => { if (typeof W === "function") return W(s); const f = clamp(s) * (W.length - 1), i = Math.min(W.length - 2, Math.floor(f)); const u = f - i; return lerp(W[i], W[i + 1], u * u * (3 - 2 * u)); };
// a limb: centre line + half widths. at(s, q): s 0..1 along, q -1..1 across (q + = to the right of the way it runs)
export function tube(P, W, K = 12) {
  const D = dense(P, 48), pos = (s) => { const f = clamp(s) * 48, i = Math.min(47, Math.floor(f)); return L2(D[i], D[i + 1], f - i); };
  const nrm = (s) => { const a = pos(s - .03), b = pos(s + .03), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
  const at = (s, q) => { const p = pos(s), n = nrm(s), w = wAt(W, s) * q; return [p[0] + n[0] * w, p[1] + n[1] * w]; };
  const strip = (a, b, s0 = 0, s1 = 1, k = K) => { const f = (z, s, u) => (typeof z === "function" ? z(s, u) : z), A = [], B = []; for (let i = 0; i <= k; i++) { const u = i / k, s = lerp(s0, s1, u); A.push(at(s, f(a, s, u))); B.push(at(s, f(b, s, u))); } return orient(A.concat(B.reverse())); };
  return { len: D.len, pos, nrm, at, strip, d: curve(strip(-1, 1)), line: (Q) => Q.map(([s, q]) => at(s, q)), w: (s) => wAt(W, s) };
}
export const fillP = (d, c, o = 1) => (o <= .01 ? "" : `<path d="${d}" fill="${c}"${op(o)}/>`);
export const lineP = (d, c, w, o = 1) => (o <= .01 || w < .2 ? "" : `<path d="${d}" fill="none" stroke="${c}" stroke-width="${r1(w)}" stroke-linecap="round" stroke-linejoin="round"${op(o)}/>`);
// a brush stroke that swells: W = half widths along it
export const brush = (P, W, c, o = 1, K = 5) => (o <= .01 ? "" : fillP(curve(tube(P, W, K).strip(-1, 1, 0, 1, K)), c, o));
// many hair-thin lenses in one path
export const lens = (P, w) => { const a = P[0], c = P[P.length - 1], m = P.length === 2 ? L2(a, c, .5) : P[1], l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, nx = -(c[1] - a[1]) / l * w, ny = (c[0] - a[0]) / l * w, q = [2 * m[0] - (a[0] + c[0]) / 2, 2 * m[1] - (a[1] + c[1]) / 2], X = r1(a[0]), Y = r1(a[1]), ex = r1(c[0] - X), ey = r1(c[1] - Y); return `M${J([X, Y])}q${J([q[0] + nx - X, q[1] + ny - Y, ex, ey, q[0] - nx - X - ex, q[1] - ny - Y - ey, -ex, -ey])}z`; };
// the same as one bent hair, for strokes
export const hairD = (P) => { const a = P[0], c = P[P.length - 1], m = P[1], X = r1(a[0]), Y = r1(a[1]); return `M${J([X, Y])}q${J([2 * m[0] - (a[0] + c[0]) / 2 - X, 2 * m[1] - (a[1] + c[1]) / 2 - Y, c[0] - X, c[1] - Y])}`; };
let GR = null; export const grainStart = () => { GR = null; };
// the paper: one small tile of specks per call of a drawing
export function grainDef() { const id = uid("gr"); let a = "", b = ""; for (let i = 0; i < 120; i++) { const p = `M${Math.round(hash(i * 3.1 + 2) * 170)} ${Math.round(hash(i * 5.3 + 9) * 170)}h${r1(.6 + hash(i) * 1.4)}`; if (i % 5 < 3) a += p; else b += p; } GR = id; return `<pattern id="${id}" width="170" height="170" patternUnits="userSpaceOnUse"><path d="${a}" stroke="${INK}" stroke-width="1.8" opacity=".4"/><path d="${b}" stroke="#fff" stroke-width="1.7" opacity=".26"/></pattern>`; }
// one inked, painted form: ds = one path or many overlapping ones (all turned the same way), inner = what is painted inside it
export function solid(ds, o = {}) {
  const d = Array.isArray(ds) ? ds.join("") : ds, id = uid("s"), w = o.w ?? 7, k = o.ink ?? INK, inner = (o.inner ?? "") + (GR && o.grain !== false ? `<use href="#${id}" fill="url(#${GR})"/>` : "");
  let s = `<defs><path id="${id}" d="${d}"/></defs>`;
  if (w > 0) s += `<use href="#${id}" fill="${k}" stroke="${k}" stroke-width="${r1(w * 1.75)}" stroke-linejoin="round"/>` + (o.swell === false ? "" : `<use href="#${id}" fill="${k}" stroke="${k}" stroke-width="${r1(w * 1.5)}" stroke-linejoin="round" transform="translate(${r1(w * .28)} ${r1(w * .42)})"/>`);
  s += `<use href="#${id}" fill="${o.fill}"/>`;
  if (inner) { const c = uid("c"); s += `<clipPath id="${c}"><use href="#${id}"/></clipPath><g clip-path="url(#${c})">${inner}</g>`; }
  return s;
}
export const clipIn = (d, inner, rule = "") => { const c = uid("c"); return `<clipPath id="${c}"><path d="${d}"${rule ? ` clip-rule="${rule}"` : ""}/></clipPath><g clip-path="url(#${c})">${inner}</g>`; };
// her colours; light 1 = the picture, 0 = still in the dark. kind "hide" | "pale" | "bride"
export function colsOf(light = 1, kind = "hide") { const f = (c) => (light >= .999 ? c : mix(M.maw, c, clamp(light))), H = kind === "pale" ? [M.pale, M.paleS, M.paleL, mix(M.paleS, M.hideD, .5)] : [M.hide, M.hideS, M.hideL, M.hideD];
  const o = { b: H[0], s: H[1], l: H[2], d: H[3], crack: M.crack, rag: M.rag, ragS: M.ragS, ragL: M.ragL, ragD: mix(M.ragS, M.hideD, .55), gold: mix(M.ragG, M.gold, .45), tuft: M.tuft, tuftS: M.tuftS, hair: M.hairM, hairL: M.hairML, tip: M.tip, maw: M.maw, needle: M.needle, needleS: M.needleS, throat: M.throat, throatL: M.throatL, rim: E.rim, vein: mix(E.year, M.hideS, .18), veinL: E.yearL }; for (const k in o) o[k] = f(o[k]); o.light = light; return o; }

// ---- hands -------------------------------------------------------------------------------------------------------------
// one silhouette: palm + four long tapering fingers + thumb. ang = the way it points (deg, 0 right, 90 down). side = +1 | -1: the thumb's side, and the side the fingers bend to
export function demonHand({ wrist = [0, 0], ang = 0, w = 100, len = 1, curl = .3, spread = .5, side = 1, curls = null, lift = 0, slim = 1 }) {
  const loc = (f, c) => { const p = rotP([f * w, c * w * side], ang); return [wrist[0] + p[0], wrist[1] + p[1]]; }, hw = .43 * slim;
  const palm = orient([[-.2, -.2], [.2, -.3], [.62, -hw * .92], [.98, -hw * .92], [1.1, -.1], [1.06, hw * .8], [.62, hw * .9], [.22, .33], [-.2, .21]].map(([f, c]) => loc(f, c)));
  const F = [[.96, -.33, -13, 1.36, .098], [1.04, -.12, -4, 1.76, .106], [1.04, .11, 5, 1.86, .108], [.95, .31, 15, 1.58, .104]], fingers = F.map(([f, c, a, L, r], i) => {
    const cu = curls?.[i] ?? curl, st = 1 - .32 * cu * Math.abs(1), seg = [.40, .33, .30].map((q) => q * L * len * st); let an = a * (.35 + spread * 1.35) - lift, p = [f - .28, c * slim * .9]; const Q = [p]; p = [f, c * slim]; Q.push(p);
    seg.forEach((g, j) => { an += cu * [34, 44, 34][j]; p = [p[0] + cos(an * D2R) * g, p[1] + sin(an * D2R) * g]; Q.push(p); });
    return tube(Q.map(([x, y]) => loc(x, y)), [r * w * 1.1, r * w * 1.05, r * w * .88, r * w * .74, r * w * .52, r * w * .16], 9); });
  const ta = 40 + spread * 22, tc = curls?.[4] ?? curl, T = [[.2, .16], [.42, .4]]; { let p = [.42, .4], an = ta; for (const [g, b] of [[.44, tc * 8], [.46, tc * 26 - 16]]) { an += b; p = [p[0] + cos(an * D2R) * g * len ** .6, p[1] + sin(an * D2R) * g * len ** .6]; T.push(p); } }
  const thumb = tube(T.map(([x, y]) => loc(x, y)), [.15 * w, .13 * w, .1 * w, .02 * w], 8); fingers.push(thumb);
  return { fingers, thumb, palm, loc, w, ang, side, wrist, ds: [curve(palm), ...fingers.map((f) => f.d)], tip: fingers[2].pos(1), mid: loc(.6, 0), tips: fingers.map((f) => f.pos(1)) };
}
export function handInner(h, C, o = {}) {
  const { w, side } = h, u = o.shadeSide ?? side, back = o.palm !== true; let s = "";
  s += fillP(curve([h.loc(-.3, .5), h.loc(-.3, .02), h.loc(.3, .12), h.loc(.72, .02), h.loc(1.15, .22), h.loc(1.3, .7), h.loc(.5, .9)]), C.s, o.palm ? .75 : 1);
  if (o.palm) s += fillP(curve([h.loc(.2, -.1), h.loc(.6, -.24), h.loc(.9, -.05), h.loc(.6, .16)]), C.s, .45);
  const t0 = o.tip0 ?? .66; let sh = "", tip = "", li = "", rim = "";
  h.fingers.forEach((f, i) => { const q = u >= 0 ? 1 : -1; sh += curve(f.strip(q * .3, q * 1.3, i === 4 ? .3 : .2, 1, 7)); tip += curve(orient([f.at(t0, 0), f.at(t0 + .07, .7), f.at(t0 + .05, 1.5), f.at(1.1, 2), f.at(1.1, -2), f.at(t0 + .09, -1.5), f.at(t0 + .05, -.6)]));
    li += lens([f.at(.2, -q * .55), f.at(.38, -q * .6), f.at(.55, -q * .5)], w * .018); rim += lens([f.at(.62, -q * .55), f.at(.78, -q * .6), f.at(.95, -q * .3)], w * .02); });
  s += fillP(sh, C.s) + fillP(tip, C.tip) + fillP(li, C.l, .9) + fillP(rim, o.rim ?? C.rim, .75);
  if (back && o.cords !== false) s += fillP(h.fingers.slice(0, 4).map((f, i) => lens([h.loc(.3 + i * .02, lerp(-.14, .12, i / 3)), h.loc(.65, lerp(-.27, .22, i / 3)), h.loc(.98, lerp(-.36, .32, i / 3))], w * .013)).join(""), C.s, .8);
  if (o.veins) { let v = ""; h.fingers.slice(0, 4).forEach((f, i) => { if (i === 0) return; v += curve([h.loc(-.2, .02), h.loc(.3, lerp(-.06, .06, i / 3)), h.loc(.7, lerp(-.24, .2, i / 3)), f.at(.24, .1), f.at(.4, -.2), f.at(.52, .1)], false); }); s += lineP(v, C.vein, w * .026, .55 * o.veins) + lineP(v, C.veinL, w * .009, .8 * o.veins); }
  return s;
}

// ---- the mask: P1's bride -----------------------------------------------------------------------------------------------
let P1 = null; try { P1 = await import("./br-heads.mjs"); } catch { P1 = null; }
export const P1head = () => P1?.head ?? null;
const stand = (x, y, k) => { const u = (a, b) => [x + a * k, y + b * k]; return { back: "", front: fillP(curve([u(0, -.5), u(.36, -.3), u(.36, .1), u(.2, .42), u(0, .5), u(-.2, .42), u(-.36, .1), u(-.36, -.3)]), M.skin) + [-1, 1].map((q) => brush([u(q * .08, -.02), u(q * .17, -.05), u(q * .27, .0)], [1, k * .012, 1], M.lash) + brush([u(q * .06, -.12), u(q * .17, -.17), u(q * .28, -.12)], [1, k * .014, 1], M.dark)).join("") + brush([u(.02, -.05), u(.05, .1), u(-.02, .16)], [1, k * .008, 1], INK) + brush([u(-.12, .27), u(0, .31), u(.12, .26)], [1, k * .012, 1], M.lip) + `<circle cx="${r1(x + .2 * k)}" cy="${r1(y + .08 * k)}" r="${r1(k * .014)}" fill="${M.spot}"/>`, at: { crown: u(0, -.5), chin: u(0, .5), mouth: u(0, .28), eyeL: u(-.17, -.02), eyeR: u(.17, -.02) } }; };
export const brideHead = (o) => { if (!P1?.head) return stand(o.x, o.y, o.k); try { return P1.head({ who: "bride", ...o }); } catch { return stand(o.x, o.y, o.k); } };
// the shell's outline in head units (0, 0 = head centre, 1 = crown..chin)
export const SHELL = [[-.03, -.37], [.05, -.335], [.13, -.375], [.2, -.33], [.262, -.35], [.285, -.24], [.335, -.17], [.312, -.07], [.345, .02], [.306, .1], [.318, .17], [.262, .25], [.225, .345], [.13, .45], [.03, .515], [-.07, .505], [-.17, .42], [-.25, .3], [-.3, .16], [-.325, .02], [-.33, -.13], [-.29, -.26], [-.2, -.335], [-.11, -.365]];
export function maskFace({ x, y, k, roll = 0, t = 0, C = colsOf(1), expr = "kind", dead = .62, yaw = 0, grain = true }) {
  const id = uid("mk"), S = SHELL.map(([a, b]) => [a * k, b * k]), h = brideHead({ x: 0, y: 0, k, yaw, pitch: 0, roll: 0, expr, t, talk: 0, blink: 0, veil: false, flowers: false, hairLen: 0, veilLen: 0 }), d = curve(S, true, .42), w = k * .02;
  let s = `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(roll)})">`;
  s += solid(curve(S.map(([a, b]) => [a + k * .055, b + k * .022]), true, .42), { fill: C.needleS, w: w * .9, grain: false, inner: fillP(curve(S.map(([a, b]) => [a + k * .03, b + k * .01]), true, .42), C.throat) });
  s += `<defs><path id="${id}" d="${d}"/></defs><use href="#${id}" fill="${INK}" stroke="${INK}" stroke-width="${r1(w * 1.6)}" stroke-linejoin="round"/>`;
  const c = uid("c"); s += `<clipPath id="${c}"><use href="#${id}"/></clipPath><g clip-path="url(#${c})"><use href="#${id}" fill="${M.skin}"/>${h.front}<use href="#${id}" fill="${C.l}" opacity="${r1(dead)}" style="mix-blend-mode:multiply"/><use href="#${id}" fill="${C.b}" opacity="${r1(dead * .5)}"/>`;
  s += fillP(curve([[-.36, -.3], [-.2, -.2], [-.27, .02], [-.2, .2], [-.08, .4], [0, .54], [-.3, .5], [-.42, .1]].map(([a, b]) => [a * k, b * k])), C.s, .5);
  let cr = ""; for (const [a, b, e, f] of [[.3, -.2, .16, -.1], [.33, .05, .2, .14], [-.02, -.38, .05, -.2], [-.32, .1, -.22, .17], [.05, .5, .1, .38], [.2, .33, .13, .25]]) { const m = [(a + e) / 2 + .02, (b + f) / 2 - .02]; cr += poly([[a, b], m, [e, f]].map(([p, q]) => [p * k, q * k]), false) + poly([m, [m[0] + .03, m[1] + .055]].map(([p, q]) => [p * k, q * k]), false); }
  s += lineP(cr, C.crack, k * .008, .85) + lineP(curve(S.slice(3, 15).map(([a, b]) => [a * k - w * .5, b * k]), false), C.rim, w * .5, .7) + (grain && GR ? `<use href="#${id}" fill="url(#${GR})"/>` : "") + "</g></g>";
  return s;
}

// ---- the head under it ---------------------------------------------------------------------------------------------------
const face = (open) => { const j = (y) => (y > 20 ? 20 + (y - 20) * (1 + .1 * open) : y); return [[2, -202], [50, -194], [92, -166], [116, -118], [114, -70], [101, -36], [109, -4], [97, 32], [74, 68], [65, 108], [54, 150], [37, 192], [17, 215], [0, 220], [-18, 212], [-37, 188], [-53, 148], [-64, 108], [-74, 66], [-98, 30], [-111, -6], [-102, -38], [-116, -72], [-118, -120], [-94, -168], [-48, -195]].map(([x, y]) => [x, j(y)]); };
const holeP = (o) => { const w = lerp(.62, 1.04, o), h = lerp(.28, 1.05, o), top = lerp(66, 14, o); return [[0, 0], [20, 3], [37, 22], [45, 58], [42, 100], [33, 140], [19, 168], [2, 176], [-15, 170], [-31, 141], [-41, 102], [-46, 60], [-38, 24], [-21, 4]].map(([x, y]) => [x * w + 2, top + y * h]); };
export function beastHead(o) {
  const { x = 560, y = 720, k = 400, roll = 0, look = [0, 0], open = 1, talk = 0, breath = 0, t = 0, light = 1, hair = 1, mask = null, lag = [0, 0], flowers = true, detail = 1 } = o, S = k / 400, C = o.C ?? colsOf(light), W = 8, tk = clamp(talk);
  const op1 = clamp(open + tk * .05 + sin(breath * 2 * Math.PI) * .02, 0, 1.1), F = face(op1), H = holeP(op1), hd = curve(H), sw = (a, b) => (sin(t * .8 + a) * 5 + sin(t * 1.7 + a * 2.3) * 1.6 + lag[0]) * b, G = (s) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(roll)}) scale(${Math.round(S * 1.07e4) / 1e4} ${Math.round(S * 1e4) / 1e4})">${s}</g>`;
  // hair behind: one ragged black mass
  const hb = [[-10, -226], [70, -222], [134, -172], [158, -84], [152, 30]]; const lo = [[168, 150, 318], [140, 130, 210], [128, 120, 402], [104, 112, 250], [84, 90, 326], [54, 62, 120], [10, 6, 90], [-46, -50, 130], [-76, -80, 340], [-94, -96, 248], [-112, -122, 430], [-132, -128, 226], [-164, -150, 338]];
  const H0 = orient, bk = [...hb, [150, 70], [96, 96], [60, 40], [-60, 40], [-96, 96], [-150, 70], [-152, 30], [-160, -84], [-136, -172], [-76, -222]];
  const strandsBack = lo.map(([a, b, e], i) => lens([[a * .8, -60], [a * .98 + sw(i, .4), 110], [b + sw(i, e / 300), e * hair - 14]], 1.5)).join("");
  const back = G(solid([curve(H0(bk)), ...lo.map(([a, b, e], i) => curve(tube([[a * .7, -80], [a + sw(i, .2), 60], [a * .5 + b * .5 + sw(i, .6), Math.max(90, e * .6 * hair)], [b + sw(i, e / 300), Math.max(100, e * hair) + lag[1]]], [22, 20, 13, .5], 6).strip(-1, 1, 0, 1, 6)))], { fill: C.hair, w: 2.6, swell: false, inner: fillP(strandsBack, C.hairL, .9) }));
  // the hide of the face
  let s = "", inn = "";
  inn += fillP(curve([[-30, -230], [6, -196], [-14, -150], [8, -118], [-6, -92], [-16, -40], [-8, 6], [-30, 24], [-52, 60], [-58, 110], [-50, 160], [-30, 214], [-150, 230], [-160, -120]]), C.s);                                       // the dark half
  inn += fillP(curve([[-130, -150], [-96, -132], [-74, -98], [-92, -40], [-74, 8], [-84, 40], [-62, 90], [-70, 170], [-150, 170]]), mix(C.s, C.d, .3));
  inn += fillP(curve([[118, -30], [88, -8], [92, 14], [60, 46], [54, 84], [62, 130], [54, 170], [40, 215], [120, 200]]), C.s);                                                                                                   // the hollow cheek
  inn += fillP(curve([[104, 28], [74, 52], [66, 96], [72, 140], [60, 190], [120, 180]]), mix(C.s, C.d, .6));
  inn += fillP(curve([[24, -196], [60, -186], [92, -150], [104, -112], [84, -124], [66, -152], [36, -170]]), C.l, .85) + fillP(curve([[46, -112], [78, -110], [98, -86], [70, -96]]), C.l, .9) + fillP(curve([[60, -14], [84, -12], [100, -4], [90, 14], [66, 24], [50, 14]]), C.l, .9) + fillP(curve([[50, 100], [57, 128], [50, 160], [40, 186], [44, 150]]), C.l, .8) + fillP(curve([[-52, 12], [-70, 14], [-84, 6], [-72, 24]]), C.b, .9);
  // sinews from the cheekbone to the jaw: what still holds it
  let sn = "", snl = ""; for (const [a, b, c, e, f, g] of [[88, 14, 66, 74, 58, 176], [76, 22, 56, 82, 50, 150], [-88, 16, -66, 78, -58, 172], [-76, 24, -57, 84, -51, 146], [98, 6, 74, 60, 64, 120]]) { sn += lens([[a, b], [c, e], [f, g]], 2.6); snl += lens([[a - 4, b + 4], [c - 4, e], [f - 3, g - 10]], 1.1); } inn += fillP(sn, C.d) + fillP(snl, C.l, .7);
  // wax cracks: they start at the sockets and the crown
  const cr = [[[30, -200], [26, -176], [38, -158], [30, -136], [40, -118]], [[38, -158], [56, -148], [62, -130]], [[-34, -196], [-30, -170], [-44, -150], [-38, -128]], [[-44, -150], [-62, -142], [-70, -124]], [[4, -190], [0, -160], [10, -140], [2, -116], [6, -92]], [[10, -140], [24, -132]], [[112, -98], [96, -104], [86, -92]], [[106, -20], [90, -24], [84, -14]], [[92, 24], [76, 34], [72, 50], [60, 56]], [[76, 34], [66, 30]], [[-104, -8], [-88, -4], [-80, 10], [-66, 8]], [[-88, -4], [-90, 14]], [[58, 128], [46, 136], [48, 150]], [[-60, 128], [-50, 142], [-54, 158]], [[18, 206], [14, 194], [22, 186]], [[70, -40], [82, -34], [94, -40]], [[-60, -22], [-52, -8], [-60, 2]]];
  const cl = cr.map((q) => poly(q, false)).join(""); inn += `<g transform="translate(2 2.4)">${lineP(cl, C.l, 1.6, .75)}</g>` + lineP(cl, C.crack, 2.6);
  const vn = [curve([[112, -128], [92, -140], [78, -128], [60, -134], [46, -124]], false), curve([[78, -128], [72, -114]], false), curve([[104, 4], [86, 26], [76, 60], [80, 92], [66, 118]], false), curve([[76, 60], [62, 66]], false), curve([[-108, -120], [-92, -112], [-84, -122], [-72, -110]], false)].join(""); inn += lineP(vn, C.vein, 3.4, .75) + lineP(vn, C.veinL, 1.2, .9);
  s += solid(curve(F), { fill: C.b, w: W, inner: inn });
  s += lineP(curve([[60, -191], [96, -164], [118, -116], [115, -70], [103, -36], [110, -4], [98, 32], [76, 68], [67, 108], [59, 150], [43, 188]].map(([a, b]) => [a - 4, b + 1]), false), C.rim, 4, .85);
  // sockets: black, sagging outwards (she looks tender), a wrinkled lid of wax over them
  for (const q of [-1, 1]) { const cx = q * 49, cy = -56 + (q < 0 ? 4 : 0), so = [[-33, -8], [-20, -35], [7, -43], [30, -28], [40, 2], [36, 31], [14, 45], [-13, 36], [-30, 16]].map(([a, b]) => [cx + a * q, cy + b]), ring = so.map(([a, b]) => [cx + (a - cx) * 1.24, cy + (b - cy) * 1.2 + 2]);
    let wr = ""; for (let i = 0; i < 8; i++) { const a = (i * 40 + 200) * D2R, e = 1.32 + hash(i + q * 9) * .35; wr += lens([[cx + cos(a) * 36, cy + sin(a) * 40], [cx + cos(a + .12) * 44, cy + sin(a + .12) * 48], [cx + cos(a + .2) * 36 * e, cy + sin(a + .2) * 41 * e]], 1.3); }
    s += fillP(curve(ring), q > 0 ? C.s : mix(C.s, C.d, .6)) + fillP(curve(ring.slice(5).map(([a, b]) => [a, b + 3]).concat([[cx, cy + 20]])), C.l, q > 0 ? .55 : .2) + fillP(wr, C.crack, .8) + fillP(curve(so), INK) + fillP(curve(so.map(([a, b]) => [cx + (a - cx) * .9, cy + (b - cy) * .9 - 1])), C.maw);
    s += fillP(curve([[cx - q * 30, cy - 6], [cx - q * 6, cy - 29], [cx + q * 26, cy - 14], [cx + q * 37, cy + 10], [cx + q * 23, cy - 5], [cx - q * 4, cy - 17]]), q > 0 ? C.s : C.d) + lineP(curve([[cx - q * 28, cy - 5], [cx - q * 4, cy - 17], [cx + q * 22, cy - 5], [cx + q * 34, cy + 10]], false), C.crack, 2.2);
    const ex = cx + look[0] * 9 + sin(t * .37) * 1.2, ey = cy + 7 + look[1] * 9; s += `<circle cx="${r1(ex)}" cy="${r1(ey)}" r="8" fill="${C.throat}" opacity=".45"/><circle cx="${r1(ex)}" cy="${r1(ey)}" r="4.2" fill="${mix(C.needle, "#ffffff", .5)}"/>`; }
  // where a nose was: two slits
  s += fillP(curve([[-5, -22], [-13, -2], [-11, 6], [-4, 2]]) + curve([[7, -23], [14, -2], [12, 6], [5, 2]]), INK) + fillP(lens([[1, -78], [3, -48], [1, -24]], 2.2), C.l, .7);
  // the hole: lip drawn tight, gums, needles, the light far down
  const cx = 2, mid = (p, f, g = f) => [cx + (p[0] - cx) * f, H[0][1] + 86 * lerp(.28, 1.05, op1) + (p[1] - H[0][1] - 86 * lerp(.28, 1.05, op1)) * g], pul = .55 + .35 * tk + .06 * sin(t * 2.1), hy = lerp(.28, 1.05, op1), ly = (v) => H[0][1] + v * hy;
  s += fillP(curve(H.map((p) => mid(p, 1.2, 1.07))), C.d) + lineP(curve(H.slice(1, 7).map((p) => mid(p, 1.2, 1.07)), false), C.l, 2.4, .7) + fillP(hd, INK);
  let th = fillP(curve(H.map((p) => mid(p, .94, .96))), C.maw), gl = [[0, 60], [17, 84], [19, 116], [9, 146], [-7, 148], [-18, 118], [-16, 84]]; const gs = (f, c, a) => fillP(curve(gl.map(([a1, b1]) => [cx + a1 * f, ly(108 + (b1 - 108) * f)])), c, a);
  const em = (f, top, c, a) => fillP(curve([[-34, 176], [-30, 140], [-22, 112 - top * .5], [-15, 126 - top * .3], [-8, 96 - top], [-1, 116 - top * .5], [6, 88 - top], [13, 118 - top * .4], [21, 104 - top * .6], [29, 138], [32, 176], [0, 190]].map(([a1, b1], i) => [cx + a1 * f, ly(178 + (b1 - 178) * f + 1.6 * sin(t * 1.9 + i * 1.7) * (i > 1 && i < 9 ? 1 : 0))]), true, .4), c, a);
  th += em(1.16, 22 + tk * 12, mix(C.throat, C.maw, .62), 1) + em(1, 4 + tk * 14, C.throat, pul + .15) + em(.62, 0 + tk * 26, C.throatL, pul + .12) + fillP([lens([[cx - 13, ly(30)], [cx - 7, ly(96)], [cx - 12, ly(172)]], 2.4), lens([[cx + 12, ly(24)], [cx + 4, ly(90)], [cx + 10, ly(172)]], 1.9), lens([[cx + 1, ly(60)], [cx - 4, ly(118)], [cx + 1, ly(172)]], 1.4)].join(""), C.maw);
  // needles
  const T = tube([...H, H[0]], [1, 1]), N = 34; let ti = "", tb = "", ts = ""; for (let i = 0; i < N; i++) { const u = (i + .5 + (hash(i * 7.7) - .5) * .7) / N; if (hash(i * 3.9 + 1) < .1) continue; const p = T.pos(u), up = u < .16 || u > .84, dn = u > .36 && u < .64, L = (up ? 30 + 24 * hash(i * 5) : dn ? 20 + 22 * hash(i * 5) : 11 + 13 * hash(i * 5)) * lerp(.55, 1, op1), g = [cx + (p[0] - cx) * (up || dn ? .55 : .2), ly(up ? 100 : dn ? 76 : (p[1] - H[0][1]) / hy + (hash(i) - .4) * 30)], l = Math.hypot(g[0] - p[0], g[1] - p[1]) || 1, dx = (g[0] - p[0]) / l, dy = (g[1] - p[1]) / l, b = 3 + 1.6 * hash(i * 2.2), r = [p[0] - dx * 5, p[1] - dy * 5], tp = [p[0] + dx * L, p[1] + dy * L], bw = (hash(i * 9) - .5) * 7, m = [(r[0] + tp[0]) / 2 - dy * bw, (r[1] + tp[1]) / 2 + dx * bw];
    const nd = (e) => `M${r1(r[0] - dy * b * e)} ${r1(r[1] + dx * b * e)}Q${r1(m[0] - dy * b * .6 * e)} ${r1(m[1] + dx * b * .6 * e)} ${r1(tp[0])} ${r1(tp[1])}Q${r1(m[0] + dy * b * .6)} ${r1(m[1] - dx * b * .6)} ${r1(r[0] + dy * b)} ${r1(r[1] - dx * b)}Z`; ti += nd(1); ts += nd(-.1); }
  th += lineP(ti, INK, 3) + fillP(ti, C.needleS) + fillP(ts, C.needle); s += clipIn(curve(H.map((p) => mid(p, 1.07, 1.03))), th);
  // skin that did not tear: threads across the hole
  s += fillP([lens([[-41, ly(30)], [-26, ly(70)], [-36, ly(120)]], 2.6), lens([[40, ly(24)], [31, ly(58)], [41, ly(96)]], 2.4), lens([[38, ly(40)], [23, ly(84)], [32, ly(134)]], 1.8)].join(""), C.s) + fillP(lens([[41, ly(26)], [33, ly(58)], [41, ly(94)]], .9), C.l, .8);
  // hair in front: parted, long, wet black; it does not fall over the light
  const st = (q, i) => { const a = hash(i * 3.3 + q), b = hash(i * 7.1 + q * 2), e = (190 + 250 * hash(i * 5.7 + q)) * (.35 + .65 * hair) + lag[1]; return [[2 + q * 3 + i * q * 1.5, -205 - a * 6], [q * (62 + 34 * b), -198 + 28 * a], [q * (118 + 24 * b), -120 + 20 * a], [q * (126 + 28 * a) + sw(i, .3), -10], [q * (122 + 40 * b) + sw(i, .7), 140], [q * (116 + 62 * a) + sw(i, 1.2), e]]; };
  let ha = [], hl = ""; for (const q of [-1, 1]) for (let i = 0; i < 9; i++) { const P = st(q, i); ha.push(curve(tube(P, [7, 18 + 6 * hash(i), 22 + 8 * hash(i + 4), 17, 10 + 5 * hash(i + 2), .5], 8).strip(-1, 1, 0, 1, 8))); if (i % 2 === 0 || detail > 1) hl += curve(tube(P, [.4, 1.8, 2.3, 1.7, 1, .3], 6).strip(-1, 1, .06, .9, 6)); }
  const thin = [[[12, -200], [44, -150], [26, -70], [36, 20], [22 + sw(3, .7), 150 * hair + 30]], [[-6, -200], [-40, -160], [-26, -96], [-34, -10], [-20 + sw(5, .7), 90]], [[20, -198], [84, -140], [82, -40], [92, 60], [74 + sw(1, 1), 236 * hair + 20]], [[-14, -200], [-76, -150], [-86, -50], [-80, 60], [-88 + sw(2, 1), 260 * hair + 10]]];
  s += solid(ha, { fill: C.hair, w: 2.8, grain: false, swell: false }) + fillP(hl, C.hairL, .95) + thin.map((P) => brush(P, [1.4, 2.6, 2.2, 1.8, .3], C.hair, 1, 7)).join("") + lineP(curve([[40, -212], [92, -188], [128, -132], [146, -60], [146, 20]], false), C.rim, 3.2, .6);
  // two of the bride's flowers, dead
  if (flowers) for (const [fx, fy, fr, a] of [[70, -188, 15, 10], [98, -160, 12, 50], [-52, -204, 12, 0], [122, -118, 9, 20]]) { let pe = ""; for (let i = 0; i < 5; i++) { const an = (i * 72 + a) * D2R; pe += curve([[fx, fy], [fx + cos(an - .5) * fr * .8, fy + sin(an - .5) * fr * .8], [fx + cos(an) * fr * (.9 + .3 * hash(i + a)), fy + sin(an) * fr * (.9 + .3 * hash(i + a))], [fx + cos(an + .5) * fr * .7, fy + sin(an + .5) * fr * .7]]); } s += lineP(pe, INK, 5) + fillP(pe, C.tuftS) + fillP(pe, C.tuft, .55) + `<circle cx="${fx}" cy="${fy}" r="${r1(fr * .24)}" fill="${C.gold}"/>`; }
  let front = G(s), mk = null;
  if (mask) { const mx = mask.x ?? x + rotP([-176 * S, 34 * S], roll)[0], my = mask.y ?? y + rotP([-176 * S, 34 * S], roll)[1]; mk = [mx, my]; const kk = mask.k ?? k * .7; front += maskFace({ x: mx, y: my, k: kk, roll: mask.roll ?? roll - 22 + sin(t * .8 - .5) * 1.4, t, C, expr: mask.expr ?? "kind" }); if (mask.tie !== false) front += G([[-120, -150, -148, -96], [-104, -172, -122, -104], [-128, -40, -118, 60]].map(([a, b, c, e], i) => brush([[a, b], [(a + c) / 2 - 10, (b + e) / 2], [c + sw(i, .3), e]], [2, 4, 1], C.hair, 1, 4)).join("")); }
  const Q = (p) => { const r = rotP([p[0] * S * 1.07, p[1] * S], roll); return [x + r[0], y + r[1]]; };
  return { back, front, at: { crown: Q([0, -202]), jaw: Q([0, 212]), mouth: Q([2, ly(88)]), eyeL: Q([-49, -48]), eyeR: Q([49, -48]), mask: mk, neck: Q([0, -150]) } };
}
