// "Who is crying?" (The Unquiet Grave, redo, 25 Dec 2026): THE KIT every scene of the redo shares: time, light on a person, whole people, and the four NEW parts
// (moth, Tom's chest with holes, big pierced hand from above, the falling tear line). People, cottage, props = the first film's (legend-ug-*, folklore/cast/ug-*, rose-*), unchanged.
// ============================== USAGE ==============================
//   import * as K from "./legend-ugr-kit.mjs";      UG.resetIds() + UG.mood() first, once per frame
//   K.tom | nell (pose, anchor, bodySt, headSt)  ->  { under, handsUnder, hands, head (at), body (at), holes }     headSt: dy / dr / dp = added yaw / roll / pitch
//   K.rose (pose, anchor, bodySt, headSt)   stage in bodySt (default 3; it goes to the head too)
//   K.lit(svg, { dir, sh, col, rim, amt, box })   the shadow side + a light edge of one person
//   K.moth({ x, y, w, t, flap 0..1 (0 = wings folded shut, 1 = open), ang, dead 0..1 })    K.HOLES_T = Tom's holes in hh (chest)    K.stoolThings(...)  the stool with candle, onion, knife
// Pure functions of their arguments. No random, no clock.
// ===================================================================
import * as UG from "./legend-ug-look.mjs";
import * as UP from "./legend-ug-plan.mjs";
import * as PR from "./legend-ug-props.mjs";
import * as RC from "./folklore/cast/rose-clay.mjs";
import { roseHead } from "./folklore/cast/rose-head.mjs";
import { roseBody } from "./folklore/cast/rose-body.mjs";
import { tomHead, nellHead, blinkAt } from "./folklore/cast/ug-heads.mjs";
import { hand } from "./folklore/cast/ug-hands.mjs";
import { tomBody, nellBody } from "./folklore/cast/ug-bodies.mjs";
export { blinkAt };
const { M, E, clamp, lerp, hash, mix } = UG;
export const r1 = (v) => Math.round(v * 10) / 10;

// ---------- time
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const lin = (t, a, b) => clamp((t - a) / (b - a)), seg = (t, a, b) => ease(lin(t, a, b));
export const go = (t, a, b, over = 0.06) => { const u = (t - a) / (b - a); return ease(u) + over * Math.sin(Math.PI * clamp((u - 0.72) / 0.9)) ** 2; };   // one small overshoot, settles
const mixV = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], u)) : lerp(a, b, u));
export function tk(t, Q) { if (t <= Q[0][0]) return Q[0][1]; for (let i = 1; i < Q.length; i++) if (t < Q[i][0]) return mixV(Q[i - 1][1], Q[i][1], ease((t - Q[i - 1][0]) / (Q[i][0] - Q[i - 1][0]))); return Q[Q.length - 1][1]; }
export function ex(t, Q, dur = 0.22) { let i = 0; while (i < Q.length - 1 && t >= Q[i + 1][0]) i++; if (!i) return Q[0][1]; const u = (t - Q[i][0]) / (Q[i][2] ?? dur); return u >= 1 ? Q[i][1] : { from: Q[i - 1][1], to: Q[i][1], u: ease(u) }; }
export const slow = (t, hz, ph = 0) => Math.sin(t * hz * Math.PI * 2 + ph);

// ---------- one light pass over a person: violet shadow side away from the light (dir 1 = the light is on screen right), one 4 px rim inside the ink
export function lit(svg, o = {}) {
  if (!svg) return ""; const id = UG.uid("l"), dir = o.dir ?? 1, sh = (o.sh ?? 20) * dir, b = o.box ?? [-100, 300, 1280, 1720];
  return `<filter id="${id}" filterUnits="userSpaceOnUse" x="${b[0]}" y="${b[1]}" width="${b[2]}" height="${b[3]}" color-interpolation-filters="sRGB">` +
    `<feOffset in="SourceAlpha" dx="${r1(sh)}" dy="${r1(-Math.abs(sh) * 0.3)}" result="o"/><feComposite in="SourceAlpha" in2="o" operator="out"/><feGaussianBlur stdDeviation="${r1(Math.abs(sh) * 0.35)}"/><feComposite in2="SourceAlpha" operator="in" result="b"/><feFlood flood-color="#1c1240" flood-opacity="${o.amt ?? 0.42}"/><feComposite in2="b" operator="in" result="s"/>` +
    `<feMorphology in="SourceAlpha" operator="erode" radius="${o.ink ?? 5}" result="e"/><feOffset in="e" dx="${-4 * dir}" dy="1.4" result="eo"/><feComposite in="e" in2="eo" operator="out" result="r"/><feFlood flood-color="${o.col ?? E.rim}" flood-opacity="${o.rim ?? 0.8}"/><feComposite in2="r" operator="in" result="rr"/>` +
    `<feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="s"/><feMergeNode in="rr"/></feMerge></filter><g filter="url(#${id})">${svg}</g>`;
}
export const cam = (c, body) => { const [z, at = [540, 960], dx = 0, dy = 0] = c ?? [1]; return z === 1 && !dx && !dy ? body : `<g transform="${UP.push(z, at, dx, dy)}">${body}</g>`; };

// ---------- whole people
const LOGS = ["__ARMLOG", "__HANDLOG"], mark = () => LOGS.map((k) => globalThis[k]?.length), back2 = (m) => LOGS.forEach((k, i) => { if (globalThis[k]) globalThis[k].length = m[i] ?? 0; });
const pack = (h, b) => ({ under: h.back + b.back + b.front + h.front, handsUnder: b.handsUnder ?? "", hands: b.hands, head: h.at, body: b.at, holes: b.holes, bodyOnly: b.back + b.front, headOnly: h.back + h.front });
const living = (bodyFn, headFn) => (pose, a, st = {}, hd = {}) => {
  const m = mark(); let b = bodyFn(pose, { seed: 3, ...a, ...st }); const { dy = 0, dr = 0, dp = 0, ...o } = hd, at = b.at.headAt;
  const h = headFn({ seed: 3, t: st.t, ...at, clay: st.clay, ...o, yaw: (o.yaw ?? at.yaw) + dy, roll: (o.roll ?? at.roll ?? 0) + dr, pitch: (o.pitch ?? at.pitch ?? 0) + dp });
  if (st.onMouth) { back2(m); b = bodyFn(pose, { seed: 3, ...a, ...st, near: { ...(st.near ?? {}), target: h.at.mouth } }); }
  return pack(h, b);
};
export const tom = living(tomBody, tomHead), nell = living(nellBody, nellHead);
export const rose = (pose, a, st = {}, hd = {}) => { const b = roseBody(pose, { stage: 3, ...a, ...st }), at = b.at.headAt, { dy = 0, dr = 0, dp = 0, ...o } = hd; return pack(roseHead({ stage: st.stage ?? 3, t: st.t, ...at, ...o, yaw: (o.yaw ?? at.yaw) + dy, roll: (o.roll ?? at.roll ?? 0) + dr, pitch: (o.pitch ?? at.pitch ?? 0) + dp }), b); };
export const handR = (pose, o) => { const h = hand("rose", pose, { owner: "rose", ...o }); return h.under + h.over; };
export const all = (p) => p.under + p.handsUnder + p.hands, prop = (p) => p.glow + p.svg;

// =================================================================== THE NEW PARTS (25 Dec 2026)
const TAU = Math.PI * 2, D = Math.PI / 180;
const poly = (P, c = true) => "M" + P.map((p) => `${r1(p[0])} ${r1(p[1])}`).join("L") + (c ? "Z" : "");
export function curve(P, closed = true) {      // soft curve through points; [x, y, 1] = a corner
  const N = P.length, A = (i) => (closed ? P[(i + N) % N] : P[Math.max(0, Math.min(N - 1, i))]); let d = `M${r1(P[0][0])} ${r1(P[0][1])}`;
  for (let i = 0; i < (closed ? N : N - 1); i++) { const a = A(i - 1), b = A(i), c = A(i + 1), e = A(i + 2), kb = b[2] ? 0 : 1 / 6, kc = c[2] ? 0 : 1 / 6; d += `C${r1(b[0] + (c[0] - a[0]) * kb)} ${r1(b[1] + (c[1] - a[1]) * kb)} ${r1(c[0] - (e[0] - b[0]) * kc)} ${r1(c[1] - (e[1] - b[1]) * kc)} ${r1(c[0])} ${r1(c[1])}`; }
  return d + (closed ? "Z" : "");
}
const fl = (d, c, a = 1) => `<path d="${d}" fill="${c}"${a < 1 ? ` opacity="${r1(a * 100) / 100}"` : ""}/>`;
const ln = (d, w, c = E.ink, a = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${r1(w)}" stroke-linecap="round" stroke-linejoin="round"${a < 1 ? ` opacity="${r1(a * 100) / 100}"` : ""}/>`;
const shape = (d, c, inside, w = 7) => { const id = UG.uid("k"); return `<clipPath id="${id}"><path d="${d}"/></clipPath>` + fl(d, c) + (inside ? `<g clip-path="url(#${id})">${inside}</g>` : "") + (w ? ln(d, w) : ""); };

// ---------- the moth. x, y = its body's middle, w = span of the open wings. open 0..1 wings spread, seen from above; ang deg; side 0..1 = fallen on its back: legs up and curled, wings limp and folded over each other
export function moth(o) {
  const { x, y, w } = o, op = clamp(o.open ?? 1), dead = clamp(o.dead ?? 0), L = clamp(w * 0.013, 3, 8), S = w / 2, ash = clamp(o.ash ?? 0), gr = (c, g) => (ash > 0 ? mix(c, g, ash) : c), c1 = gr("#c9a878", "#9b98a2"), c2 = gr("#8d6a4e", "#6d6a76"), c3 = gr("#efdcb4", "#c4c2ca"), c4 = gr("#4a3440", "#4a4654");   // ash 0..1: it goes grey as clay
  const wing = (s) => {       // s -1 left, 1 right
    const sq = lerp(0.34, 1, op), P = (a, b) => [s * a * S * sq, b * S], fore = [[0.06, -0.2], [0.34, -0.47], [0.74, -0.62], [0.99, -0.53, 1], [0.93, -0.26], [0.74, -0.02], [0.42, 0.1], [0.06, 0.06]], hind = [[0.06, -0.02], [0.42, 0.02], [0.72, 0.14], [0.74, 0.4], [0.52, 0.62], [0.27, 0.58], [0.08, 0.26]];
    const q = (A) => A.map((p) => [...P(p[0], p[1]), ...(p[2] ? [1] : [])]), eye = (a, b, r) => { const p = P(a, b); return `<ellipse cx="${r1(p[0])}" cy="${r1(p[1])}" rx="${r1(r * S * sq)}" ry="${r1(r * S)}" fill="${c4}"/><ellipse cx="${r1(p[0])}" cy="${r1(p[1])}" rx="${r1(r * 0.55 * S * sq)}" ry="${r1(r * 0.55 * S)}" fill="${c3}"/><ellipse cx="${r1(p[0])}" cy="${r1(p[1])}" rx="${r1(r * 0.24 * S * sq)}" ry="${r1(r * 0.24 * S)}" fill="${E.ink}"/>`; };
    const rays = (A, b) => A.map((p) => ln(poly([P(0.08, b), P(p[0], p[1])], false), L * 0.55, c2, 0.75)).join(""), band = (A, w0, c) => ln(curve(A.map((p) => P(...p)), false), w0 * S * lerp(0.6, 1, sq), c);
    return shape(curve(q(hind)), mix(c1, c2, 0.35), fl(curve(q([[0.06, 0.2], [0.4, 0.4], [0.76, 0.3], [0.76, 0.7], [0.2, 0.7]])), c2, 0.5) + rays([[0.7, 0.2], [0.66, 0.46], [0.42, 0.6], [0.2, 0.5]], 0.04) + band([[0.7, 0.3], [0.52, 0.47], [0.28, 0.46]], 0.035, c3) + eye(0.45, 0.24, 0.1), L)
      + shape(curve(q(fore)), c1, fl(curve(q([[0.1, -0.02], [0.5, -0.06], [0.98, -0.36], [0.98, 0.2], [0.1, 0.2]])), c2, 0.55) + rays([[0.4, -0.45], [0.7, -0.56], [0.93, -0.46], [0.88, -0.22], [0.7, -0.02], [0.4, 0.06]], -0.1) + band([[0.62, -0.6], [0.6, -0.34], [0.46, 0.08]], 0.04, c3) + band([[0.9, -0.56], [0.84, -0.3], [0.66, 0.04]], 0.028, c4) + eye(0.45, -0.24, 0.115), L);
  };
  let s = wing(-1) + wing(1); const body = curve([[0, -0.3], [0.075, -0.22], [0.085, -0.06], [0.07, 0.16], [0.035, 0.36], [0, 0.42], [-0.035, 0.36], [-0.07, 0.16], [-0.085, -0.06], [-0.075, -0.22]].map(([a, b]) => [a * S, b * S]));
  let fur = ""; for (let i = 0; i < 9; i++) fur += ln(`M${r1(-0.08 * S)} ${r1((-0.2 + i * 0.065) * S)}q${r1(0.08 * S)} ${r1(0.03 * S)} ${r1(0.16 * S)} 0`, L * 0.6, i % 2 ? c4 : c3, 0.7);
  if (dead > 0) for (const q of [-1, 1]) for (let i = 0; i < 3; i++) { const b = (-0.14 + i * 0.12) * S; s += ln(curve([[q * 0.05 * S, b], [q * (0.2 + 0.03 * i) * S * dead, b - 0.12 * S * dead], [q * 0.1 * S * dead, b - 0.2 * S * dead], [q * 0.05 * S, b - 0.13 * S * dead]], false), L * 1.5); }
  s += shape(body, mix(c2, c4, 0.25), fur + fl(curve([[0.02, -0.3], [0.1, -0.2], [0.1, 0.3], [0.03, 0.4]].map(([a, b]) => [a * S, b * S])), c4, 0.4), L);
  for (const q of [-1, 1]) { const A = [[q * 0.03, -0.27], [q * 0.13, -0.44 + 0.1 * dead], [q * 0.27, -0.5 + 0.2 * dead]].map(([a, b]) => [a * S, b * S]); s += ln(curve(A, false), L * 1.1); for (let i = 1; i < 6; i++) { const u = i / 6, p = [lerp(A[0][0], A[2][0], u), lerp(A[0][1], A[2][1], u) - Math.sin(u * 3.1) * 0.05 * S]; s += ln(`M${r1(p[0])} ${r1(p[1])}l${r1(q * 0.02 * S)} ${r1(0.05 * S)}`, L * 0.55); } s += `<circle cx="${r1(q * 0.045 * S)}" cy="${r1(-0.265 * S)}" r="${r1(0.024 * S)}" fill="${E.ink}"/>`; }
  return `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(o.ang ?? 0)}) scale(1 ${r1((o.flat ?? 1) * 100) / 100})">${s}</g>`;
}

// ---------- a bundle of brown cloth: his waistcoat (mourning band's owner). P = outline points (screen px, soft); buttons along [a, b]
export function vest(P, o = {}) {
  const [x0, x1, y0, y1] = [Math.min(...P.map((p) => p[0])), Math.max(...P.map((p) => p[0])), Math.min(...P.map((p) => p[1])), Math.max(...P.map((p) => p[1]))], w = x1 - x0, h = y1 - y0, d = curve(P); let f = "";
  for (let i = 0; i < 7; i++) { const u = (i + 0.5) / 7, a = [x0 + w * (u + 0.06 * (hash(i * 3 + 1) - 0.5)), y0 - 5], b = [a[0] + w * 0.16 * (hash(i * 5) - 0.5), y0 + h * (0.45 + 0.5 * hash(i * 7))]; f += fl(UG.taper([a, [(a[0] + b[0]) / 2 + w * 0.05 * (hash(i) - 0.5), (a[1] + b[1]) / 2], b], o.fw ?? 16, 1), M.vestD, 0.85); }
  f += fl(poly([[x0 - 9, y0 + h * 0.72], [x1 + 9, y0 + h * 0.62], [x1 + 9, y1 + 9], [x0 - 9, y1 + 9]]), M.vestD, 0.55) + (o.lapel ? ln(curve(o.lapel, false), 13, M.vestL) + ln(curve(o.lapel, false), 4) : "");
  return shape(d, M.vest, f, o.w ?? 7) + (o.buttons ?? []).map(([x, y]) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${o.br ?? 9}" fill="${E.brass}" stroke="${E.ink}" stroke-width="4"/>`).join("");
}

// ---------- Tom's chest: he pulls his shirt open. c = [x, y] middle between the collar bones, k = px per hh, u 0..1 = how far open, lightA 0..1 = lamp light through the holes. Four holes, uneven, wide apart
export const HOLES_T = [[-0.2, 0.2, 0.08], [0.2, 0.36, 0.055], [-0.05, 0.6, 0.1], [0.23, 0.78, 0.07]];
export function chest([x, y], k, u, a, t, o = {}) {
  const P = (p) => [x + p[0] * k, y + p[1] * k, ...(p[2] ? [1] : [])], w = lerp(0.1, 0.46, clamp(u)), V = [[-0.2 - 0.02 * u, -0.42], [-w * 0.86, 0.1], [-w, 0.42], [-w * 0.9, 0.8], [-w * 0.4, 1.12], [0, 1.22, 1], [w * 0.4, 1.12], [w * 0.9, 0.8], [w, 0.42], [w * 0.86, 0.1], [0.2 + 0.02 * u, -0.42]].map(P), d = curve(V), sk = o.skin ?? M.skin, ss = o.skinS ?? M.skinS;
  let s = fl(curve([P([-0.5, 0.1]), P([-0.44, 0.5]), P([-0.3, 1.0]), P([0, 1.3]), P([0.3, 1.3]), P([-0.1, 1.3])]), ss, 0.5) + fl(curve([P([0.16, -0.2]), P([0.5, 0]), P([0.5, 1.1]), P([0.1, 1.25]), P([0.3, 0.7]), P([0.26, 0.3])]), ss, 0.8);
  s += ln(curve([P([-0.4, 0.05]), P([-0.2, 0.02]), P([-0.04, 0.09])], false), 0.018 * k, ss) + ln(curve([P([0.4, 0.05]), P([0.2, 0.02]), P([0.04, 0.09])], false), 0.018 * k, ss) + ln(curve([P([0, 0.16]), P([0.01, 0.4]), P([0, 0.62])], false), 0.014 * k, ss) + ln(curve([P([-0.32, 0.5]), P([-0.16, 0.57]), P([-0.02, 0.52])], false), 0.014 * k, ss);
  for (const [i, [a0, b0, r]] of HOLES_T.entries()) if (Math.abs(a0) < w * 0.92) { const [hx, hy] = P([a0, b0]); s += RC.hole(hx, hy, r * k, { k, u: 1, squash: 0.94, seed: i + 3 }); if (a > 0) s += `<ellipse cx="${r1(hx)}" cy="${r1(hy)}" rx="${r1(r * k * 0.86)}" ry="${r1(r * k * 0.8)}" fill="${E.halo}" opacity="${r1(a * 95) / 100}"/><ellipse cx="${r1(hx + r * k * 0.1)}" cy="${r1(hy)}" rx="${r1(r * k * 0.58)}" ry="${r1(r * k * 0.54)}" fill="${E.flameCore}" opacity="${r1(a * 90) / 100}"/>`; }
  const edge = (m) => { const L = [[-0.2 - 0.02 * u, -0.42], [-w * 0.86, 0.1], [-w, 0.42], [-w * 0.9, 0.8], [-w * 0.4, 1.12], [0, 1.22]], O = L.map(([p, q], i) => [p - [0.1, 0.16, 0.2, 0.18, 0.12, 0.02][i] * u - 0.02, q + 0.02]); const A = [...L, ...O.reverse()].map(([p, q]) => P([m * -p * -1, q])); return shape(curve(A), M.shirt, fl(curve(A.map((p, i) => i < 6 ? [p[0], p[1]] : [lerp(p[0], A[11 - i][0], 0.55), p[1]])), M.shirtS, 0.55), 6); };
  return { svg: shape(d, sk, s, 6) + edge(1) + edge(-1), holes: HOLES_T.map(([a0, b0, r]) => [...P([a0, b0]), r * k]).map((p) => [p[0], p[1], p[p.length - 1]]), pull: [P([-w - 0.1, 0.42]), P([w + 0.1, 0.42])] };
}
// beams of lamp light that come out of holes toward us: [[x, y, r]...] -> long soft wedges, all away from `from`
export function rays(H, from, a, t, len = 700) {
  if (a <= 0.01) return ""; return `<g style="mix-blend-mode:screen">` + H.map(([x, y, r], i) => { const dx = x - from[0], dy = y - from[1], m = Math.hypot(dx, dy) || 1, ux = dx / m, uy = dy / m, L = len * (0.75 + 0.4 * hash(i * 3 + 1)), id = UG.uid("ry"), q = a * (0.9 + 0.1 * Math.sin(t * 2.3 + i * 1.7)), e = [x + ux * L, y + uy * L], w = r * 2.1; return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${r1(x)}" y1="${r1(y)}" x2="${r1(e[0])}" y2="${r1(e[1])}"><stop offset="0" stop-color="${E.halo}" stop-opacity="${r1(q * 62) / 100}"/><stop offset="1" stop-color="${E.halo}" stop-opacity="0"/></linearGradient>` + fl(poly([[x - uy * r, y + ux * r], [e[0] - uy * w, e[1] + ux * w], [e[0] + uy * w, e[1] - ux * w], [x + uy * r, y - ux * r]]), `url(#${id})`); }).join("") + "</g>";
}

// ---------- Tom's open hand from above, palm toward us, one big round hole in its middle (22, 24). c = the HOLE's centre, L = length of the hand (heel to finger tips) px, ang deg (0 = fingers up), hole r in px, u 0..1 = open
export function palm([x, y], L, o = {}) {
  const u = clamp(o.hole ?? 1), r = o.r ?? 66, sk = mix(M.skin, M.clay, o.clay ?? 1), ss = mix(M.skinS, M.clayS, o.clay ?? 1), hi = mix(M.skinL, M.clayL, o.clay ?? 1), cu = o.curl ?? 0, P = (a, b, c) => [a * L, b * L, ...(c ? [1] : [])], w = clamp(L * 0.017, 5, 11);
  const O = [P(-0.13, 0.62), P(-0.17, 0.4), P(-0.24, 0.2), P(-0.25, 0), P(-0.28, -0.2), P(-0.3, -0.4 + cu * 0.1), P(-0.24, -0.48 + cu * 0.12), P(-0.17, -0.42 + cu * 0.1), P(-0.13, -0.24), P(-0.1, -0.44 + cu * 0.1), P(-0.05, -0.6 + cu * 0.16), P(0.02, -0.58 + cu * 0.16), P(0.05, -0.42 + cu * 0.1), P(0.06, -0.25), P(0.11, -0.42 + cu * 0.1), P(0.18, -0.5 + cu * 0.13), P(0.25, -0.44 + cu * 0.1), P(0.24, -0.24), P(0.235, -0.06), P(0.33, -0.1), P(0.44, -0.2), P(0.52, -0.16), P(0.5, -0.05), P(0.4, 0.09), P(0.28, 0.24), P(0.18, 0.42), P(0.15, 0.62)];
  const T = `translate(${r1(x)} ${r1(y)}) rotate(${r1(o.ang ?? 0)}) scale(${o.flip ? -1 : 1} ${r1((o.squash ?? 1) * 100) / 100})`, id = UG.uid("pm"), d = curve(O), H = curve(Array.from({ length: 11 }, (_, i) => { const a = i / 11 * TAU, q = r * u * (1 + 0.07 * (hash(i * 3.7) - 0.5) * 2); return [Math.cos(a) * q, Math.sin(a) * q]; }));
  const inn = fl(curve([P(0.1, -0.7), P(0.3, -0.5), P(0.27, -0.1), P(0.2, 0.2), P(0.2, 0.7), P(0.05, 0.7), P(0.12, 0.25), P(0.16, -0.05)]), ss, 0.75) + ln(curve([P(0.2, -0.02), P(0.1, 0.12), P(0.08, 0.34)], false), w * 0.8, ss) + ln(curve([P(-0.23, -0.02), P(-0.12, -0.11), P(0.02, -0.15)], false), w * 0.7, ss) + ln(curve([P(-0.27, -0.26), P(-0.27, -0.38)], false), w * 0.7, hi) + ln(curve([P(-0.065, -0.3), P(-0.045, -0.5 + cu * 0.13)], false), w * 0.7, hi);
  // the hole is a real gap (evenodd): what lies under the hand is seen through it; its rim = raised clay
  const clip = `<mask id="${id}" maskUnits="userSpaceOnUse" x="${-L}" y="${-L}" width="${2 * L}" height="${2 * L}"><rect x="${-L}" y="${-L}" width="${2 * L}" height="${2 * L}" fill="#fff"/>${u > 0 ? `<path d="${H}" fill="#000"/>` : ""}</mask>`;
  const rim = u > 0 ? `<path d="${H}" fill="none" stroke="${mix(hi, "#ffffff", 0.2)}" stroke-width="${r1(r * 0.36)}" opacity=".95"/><path d="${H}" fill="none" stroke="${ss}" stroke-width="${r1(r * 0.12)}" transform="translate(${r1(r * 0.07)} ${r1(r * 0.09)}) scale(1.2)"/>` : "";
  return { svg: `<g transform="${T}">${clip}<g mask="url(#${id})">${shape(d, sk, inn + rim, w)}</g>${u > 0 ? ln(H, w * 0.95) : ""}</g>`, under: `<g transform="${T}">${fl(d, E.ink, 0.35)}</g>` };
}

// the same hand seen on its edge, palm toward -x (ang 78 = palm up, fingers to the right): the hole can't be seen. Same p, L, ang as palm()
export function palmEdge([x, y], L, o = {}) {
  const sk = mix(M.skin, M.clay, o.clay ?? 1), ss = mix(M.skinS, M.clayS, o.clay ?? 1), hi = mix(M.skinL, M.clayL, o.clay ?? 1), w = clamp(L * 0.017, 5, 11), P = (l) => l.map(([a, b]) => [a * L * lerp(1.45, 1, clamp((b - 0.3) / 0.3)), b * L]);
  const d = curve(P([[-0.12, 0.62], [-0.13, 0.42], [-0.1, 0.16], [-0.07, -0.08], [-0.09, -0.32], [-0.17, -0.5], [-0.16, -0.58], [-0.1, -0.6], [-0.03, -0.5], [0.02, -0.34], [0.06, -0.12], [0.11, 0.1], [0.14, 0.32], [0.13, 0.62]]));
  const th = curve(P([[0.05, 0.36], [-0.05, 0.14], [-0.14, -0.02], [-0.18, -0.13], [-0.13, -0.19], [-0.06, -0.12], [0.03, 0.04], [0.1, 0.24]]));
  const inn = fl(curve(P([[0.02, -0.6], [0.0, -0.36], [0.03, -0.1], [0.06, 0.12], [0.07, 0.62], [0.2, 0.62], [0.2, -0.2]])), ss, 0.75) + ln(curve(P([[-0.015, -0.1], [-0.045, -0.32], [-0.1, -0.52]]), false), w * 0.7, ss);
  return { svg: `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(o.ang ?? 0)})">${shape(d, sk, inn, w)}${shape(th, sk, fl(curve(P([[0.0, 0.4], [-0.03, 0.12], [-0.1, -0.06], [-0.06, -0.22], [0.2, 0.0], [0.2, 0.4]])), ss, 0.45) + ln(curve(P([[-0.145, -0.08], [-0.15, -0.14]]), false), w * 0.7, hi), w)}</g>` };
}

// ---------- the stool in front of the bed (1, 11, 22): candle, onion, knife. y = its top. Drawn over the quilt
export function bedStool(t, o = {}) {
  const x = o.x ?? 168, y = o.y ?? 1560, c = o.candle ?? 1, w = o.w ?? 330; let s = "";
  for (const q of [-0.36, 0.36]) s += shape(poly([[x + q * w - 24, y + 30], [x + q * w + 24, y + 30], [x + q * w * 1.12 + 24, 2020], [x + q * w * 1.12 - 24, 2020]]), M.table, fl(poly([[x + q * w + 6, y], [x + q * w + 60, y], [x + q * w + 70, 2020], [x + q * w * 1.12 + 6, 2020]]), M.tableD, 0.85), 7);
  s += shape(curve([[x - w / 2, y - 4], [x - w / 2, y + 34], [x - w * 0.3, y + 64], [x, y + 74], [x + w * 0.3, y + 64], [x + w / 2, y + 34], [x + w / 2, y - 4]]), M.tableD, "", 7) + `<ellipse cx="${x}" cy="${y}" rx="${w / 2}" ry="42" fill="${M.table}" stroke="${E.ink}" stroke-width="7"/><ellipse cx="${x - 12}" cy="${y - 3}" rx="${w * 0.42}" ry="31" fill="${M.tableL}" opacity=".5"/>`;
  const K = PR.knife({ x: x + 62, y: y + 14, w: 230, ang: -4, glint: o.glint ?? 0 }), O = PR.onion({ x: x + 78, y: y - 46, w: 112 }), C = PR.candle({ x: x - 78, y: y - 262, h: 270, t, lit: c, lean: o.lean ?? 0, smoke: o.smoke });
  return s + (o.empty ? "" : `<ellipse cx="${x + 84}" cy="${y + 6}" rx="54" ry="9" fill="${E.ink}" opacity=".4"/>` + O.svg + K.svg) + C.glow + C.svg;
}
