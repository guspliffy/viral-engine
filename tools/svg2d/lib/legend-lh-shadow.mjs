// Which one is your dog? (the licked hand): THE SHADOW OF THE THING. "What it licks, it becomes. Only its shadow stays the same." (Jonny, 26 Dec 2026: the wrong Biscuit's shadow is a monster.)
//   import * as SW from "./legend-lh-shadow.mjs";      SW.thingShadow({ ... }) -> svg, for room(..., { shadows: [...] }) (clipped to wall and slope) or straight into a picture
//     x, y  the middle of its skull   k  length of the skull with the snout in px   dir 1 = looks right, -1 = left   jaw 0..1   reach 0..1 (arm down -> stretched out)   up 0..1 (crouched -> tall)
//     claw 0..1 (fingers closed -> spread)   roll deg   t seconds (breath, fingers creep, spit)   a 0..1   col   eye 0..1 (one pale hole)   lamp 0..1 (a lit patch of wall around it, so that it reads in the dark)
//     slim 0..1 a shorter body, for a crowded wall
//   Always the same creature in every shot: narrow skull, long jaws with needle teeth, a torn ear, a high back full of spines, one arm with five far too long fingers. It never copies the dog's moves.
import * as LH from "./legend-lh-look.mjs";
const { E, lerp, clamp, hash, uid } = LH, S = Math.sin, f = (v) => Math.round(v * 10) / 10, D = Math.PI / 180;
const rot = ([x, y], a, [cx, cy] = [0, 0]) => { const c = Math.cos(a * D), s = S(a * D); return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]; };
const poly = (p) => "M" + p.map(([x, y]) => `${f(x)} ${f(y)}`).join("L") + "Z";
const smooth = (p) => { let d = `M${f(p[0][0])} ${f(p[0][1])}`; for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], e = p[Math.min(p.length - 1, i + 2)]; d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`; } return d + "Z"; };
// a limb: points with half widths, knobby at the joints
const limb = (p) => { const l = [], r = []; p.forEach(([x, y, w], i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / n, ny = (b[0] - a[0]) / n; l.push([x + nx * w, y + ny * w]); r.push([x - nx * w, y - ny * w]); }); return smooth([...l, ...r.reverse()]); };
export function thingShadow(o = {}) {
  const { x = 300, y = 400, k = 300, dir = 1, jaw = 0.4, reach = 0.5, up = 0.5, claw = 0.8, roll = 0, t = 0, a = 0.86, col = E.black, eye = 1, lamp = 0, slim = 0 } = o, sx = (p) => (p[0] < -60 ? [-60 + (p[0] + 60) * (1 - 0.5 * slim), p[1]] : p), br = S(t * 2.1), id = uid("sw"), J = 6 + 34 * jaw;
  // head: x to the right along the snout, 100 = the whole skull
  const hd = (p) => rot(p, roll + br * 1.2), H = (l) => l.map(hd), hinge = [8, 20], low = (p) => hd(rot(p, J, hinge));
  const teethU = [], teethL = [];
  for (let i = 0; i < 9; i++) { const u = 22 + i * 7.6, h = i === 8 ? 17 : i === 7 ? 9 : 6 + 8 * hash(i * 3 + 1); teethU.push([u - 2.6, 13], [u + 0.6, 13 + h], [u + 2.8, 12.6]); }
  for (let i = 0; i < 8; i++) { const u = 24 + i * 7.6, h = i === 7 ? 15 : 5 + 8 * hash(i * 5 + 2); teethL.push([u - 2.6, 20], [u + 1.2, 20 - h], [u + 2.8, 20]); }
  const upper = [[-26, 26], [-34, 8], [-33, -10], [-46, -34], [-37, -31], [-40, -58], [-28, -40], [-22, -50], [-14, -29], [2, -30], [20, -25], [30, -17], [58, -11], [84, -9], [94, -6], [98, 1], [95, 9], [88, 13]];
  const head = poly(H([...upper, ...[...teethU].reverse(), [14, 16], [6, 30]])), jawP = poly([[-14, 20], [10, 18], ...teethL, [86, 21], [90, 27], [80, 33], [46, 35], [16, 40], [-14, 42]].map(low));
  // neck, high back with spines, body: rises with up
  const U = -46 * up, nb = [-104, 28 + U], hump = [-150 - 6 * br * 0.4, -26 + U - 3 * br], bk = [-222, 60 + U * 0.6], back = [];
  const line = [hd([-30, -8]), [-66, -4 + U * 0.5], [-104, -22 + U], hump, [-188, -8 + U * 0.9], bk, [-262, 170], [-276, 320]].map(sx);
  for (let i = 0; i < line.length - 1; i++) { const [p, q] = [line[i], line[i + 1]], n = i > 5 ? 3 : 4, L = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = (q[1] - p[1]) / L, ny = -(q[0] - p[0]) / L; for (let j = 0; j < n; j++) { const u = j / n, h = (i === 0 ? 5 : 9 + 15 * hash(i * 7 + j * 3)) * (i > 5 ? 0.6 : 1), b = [lerp(p[0], q[0], u), lerp(p[1], q[1], u)], m = [lerp(p[0], q[0], u + 0.42 / n), lerp(p[1], q[1], u + 0.42 / n)]; back.push(b, [m[0] + nx * h - 7, m[1] + ny * h], [lerp(p[0], q[0], u + 0.62 / n), lerp(p[1], q[1], u + 0.62 / n)]); } } void nb;
  const body = poly([...back, sx([-282, 520]), [-70, 520], [-84, 300], [-58, 190], [-44, 120 + U * 0.5], [-22, 66 + U * 0.2], hd([4, 38])]);
  // the arm: shoulder, elbow, wrist, five fingers
  const sh = [-74, 96 + U * 0.6], el = [lerp(-20, 38, reach), lerp(232, 128, reach) + U * 0.4], wr = [lerp(26, 150, reach), lerp(330, 92, reach) + U * 0.5 + 3 * S(t * 1.7)], ar = Math.atan2(wr[1] - el[1], wr[0] - el[0]) / D;
  const arm = limb([[...sh, 26], [lerp(sh[0], el[0], 0.5), lerp(sh[1], el[1], 0.5) + 4, 14], [...el, 13], [lerp(el[0], wr[0], 0.5), lerp(el[1], wr[1], 0.5), 8], [...wr, 10]]); let hand = "";
  [-46, -20, 0, 20, 58].forEach((d, i) => { const g = ar + d * lerp(0.45, 1, claw) + 5 * S(t * 2.6 + i * 1.3), len = [52, 78, 86, 74, 46][i], p1 = [wr[0] + Math.cos(g * D) * len * 0.52, wr[1] + S(g * D) * len * 0.52], g2 = g + lerp(70, 26, claw), p2 = [p1[0] + Math.cos(g2 * D) * len * 0.42, p1[1] + S(g2 * D) * len * 0.42], g3 = g2 + 26, p3 = [p2[0] + Math.cos(g3 * D) * len * 0.3, p2[1] + S(g3 * D) * len * 0.3]; hand += limb([[...wr, 7], [...p1, 5.4], [...p2, 3.6], [...p3, 0.4]]); });
  const el2 = limb([[-206, 300, 20], [-150, 380, 13], [-176, 470, 10], [-150, 540, 12]].map((q) => [...sx(q), q[2]])), dr = [0, 1].map((i) => { const u = (t * 0.55 + i * 0.5) % 1, p = low([70 - 34 * i, 32]); return `<path d="M${f(p[0] - 1.6)} ${f(p[1] - 4)}L${f(p[0])} ${f(p[1] + 14 + 30 * u)}L${f(p[0] + 1.6)} ${f(p[1] - 4)}Z"/><circle cx="${f(p[0])}" cy="${f(p[1] + 14 + 30 * u)}" r="${f(1.4 + 1.6 * u)}"/>`; }).join("");
  const ey = hd([26, -8]), hole = eye > 0 ? `<path d="${poly([[-9, 3], [-2, -4], [9, -5], [4, 2]].map((q) => [q[0] + ey[0], q[1] + ey[1]]))}" fill="${E.lampPool}" opacity="${f(0.9 * eye)}"/>` : "";
  const T = `translate(${f(x)} ${f(y)}) scale(${(dir * k / 100).toFixed(3)} ${(k / 100).toFixed(3)})`, art = `<path d="${body}"/><path d="${arm}"/><path d="${hand}"/><path d="${el2}"/><path d="${head}"/><path d="${jawP}"/>${dr}`;
  const lit = lamp > 0 ? `<radialGradient id="${id}"><stop offset="0" stop-color="${E.lampPool}" stop-opacity="${f(lamp)}"/><stop offset=".55" stop-color="${E.lampPool}" stop-opacity="${(0.55 * lamp).toFixed(2)}"/><stop offset="1" stop-color="${E.lampPool}" stop-opacity="0"/></radialGradient><ellipse cx="${f(x + dir * k * 0.05)}" cy="${f(y + k * 0.25)}" rx="${f(k * 2.5)}" ry="${f(k * 2)}" fill="url(#${id})"/>` : "";
  return `${lit}<g transform="${T}"><g fill="${col}" stroke="${col}" stroke-width="7" stroke-linejoin="round" opacity="${(0.3 * a).toFixed(2)}">${art}</g><g fill="${col}" opacity="${a.toFixed(2)}">${art}</g>${hole}</g>`;
}
