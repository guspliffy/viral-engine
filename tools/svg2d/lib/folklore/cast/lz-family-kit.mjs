// La Lechuza (new version): drawing kit shared by lz-nico.mjs, lz-gma.mjs and legend-lz-props.mjs (task C, 22 Dec 2026). INTERNAL: scenes never import this file.
// Points are hh (head height) round a head centre, x right, y down; a point [x, y, 1] is a cut corner. Pure functions, no state.
import * as LZ from "../../legend-lz-look.mjs";
import { path, sample, tubePts, tube, ink, shape, taperLine, lw, f1 } from "./lz-hands.mjs";
export { path, sample, tubePts, tube, ink, shape, taperLine, lw, f1 };
const { M, E, clamp, lerp, mix, hash } = LZ;
export const D = Math.PI / 180, TAU = Math.PI * 2;
export const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
export const ease = (u) => sm(0, 1, u);
export const L2 = (a, b, u) => Array.isArray(a) ? a.map((v, i) => L2(v, b[i], u)) : typeof a === "number" && typeof b === "number" ? lerp(a, b, u) : a;
export const rot = (p, c, deg) => { const a = deg * D, x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a), ...p.slice(2)]; };
export const fillP = (d, c, op = 1) => `<path d="${d}" fill="${c}"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
export const line = (d, w, c = E.ink, op = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linejoin="round" stroke-linecap="round"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
export const clipTo = (d, s) => { if (!s) return ""; const id = LZ.uid("k"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${s}</g>`; };
// the rim: a hand-cut sliver along one side of a form, 4 px clear of the ink
export const rimOf = (d, rim, w) => { if (!rim || !rim.side) return ""; const dx = -(rim.side) * (w * 0.5 + (rim.w ?? 4)), dy = rim.dy ?? 2, id = LZ.uid("r"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><mask id="${id}m" maskUnits="userSpaceOnUse" x="-2000" y="-2000" width="6000" height="6000"><rect x="-2000" y="-2000" width="6000" height="6000" fill="#fff"/><path d="${d}" fill="#000" transform="translate(${f1(dx)} ${f1(dy)})"/></mask><g clip-path="url(#${id})"><path d="${d}" fill="${rim.col ?? E.rim}" opacity="${rim.a ?? 0.9}" mask="url(#${id}m)"/></g>`; };
// screen mapping of one head: centre, k, mirror by the sign of the yaw, roll (clockwise on screen)
export const headT = (o, sg, roll) => { const ca = Math.cos(roll * D), sa = Math.sin(roll * D), k = o.k; return (p) => { const x = p[0] * k * sg, y = p[1] * k; return [o.x + x * ca - y * sa, o.y + x * sa + y * ca, ...p.slice(2)]; }; };
export const keyAt = (Y, yaw) => { let i = 0; while (i < Y.length - 2 && yaw > Y[i + 1]) i++; const u = clamp((yaw - Y[i]) / (Y[i + 1] - Y[i])); return (A) => L2(A[i], A[i + 1], u); };
export const exprOf = (T, B, e, who) => {
  if (!e) return { ...B }; if (typeof e === "string") { if (!T[e]) throw new Error(`${who}: no expr "${e}" (have ${Object.keys(T).join(", ")})`); return { ...B, ...T[e] }; }
  if (e.from !== undefined) { const a = exprOf(T, B, e.from, who), b = exprOf(T, B, e.to, who), r = {}; for (const q of Object.keys(B)) r[q] = lerp(a[q], b[q], clamp(e.u ?? 0)); return r; }
  const { name, ...x } = e; return { ...exprOf(T, B, name, who), ...x };
};
export function blinkAt(t, seed = 1) { for (let i = 0, at = 0.6 + hash(seed * 7.1) * 1.8; i < 60 && at < t + 0.3; i++) { const d = t - at; if (d > -0.07 && d < 0.17) return d < 0 ? 1 + d / 0.07 : d < 0.04 ? 1 : 1 - (d - 0.04) / 0.13; at += 1.9 + hash(seed * 3.3 + i * 5.7) * 3.4; } return 0; }
// a brushed fold inside cloth: thin at both ends, fuller in the middle
export const fold = (P, w, col, op = 1) => `<path d="${path(tubePts(sample(P, 4), (s) => Math.max(0.4, w / 2 * Math.pow(Math.sin(Math.PI * clamp(0.04 + s * 0.92)), 0.8)), { tip: false }))}" fill="${col}"${op < 1 ? ` opacity="${op}"` : ""}/>`;
export const lag = (o, d = 0.15) => { if (!o.past) return { roll: 0, x: 0, y: 0 }; const p = o.past((o.t ?? 0) - d); return { roll: (p.roll ?? 0) - (o.roll ?? 0) + ((p.yaw ?? o.yaw ?? 0) - (o.yaw ?? 0)) * 0.4, x: ((p.x ?? o.x) - o.x) / o.k, y: ((p.y ?? o.y) - o.y) / o.k }; };
