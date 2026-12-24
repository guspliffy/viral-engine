// White foam, red foam: THE SNAKE KING, POSES. K, 24 Dec 2026. Usage: the header of eg-snake.mjs (scene writers read only that).
import * as EG from "../../legend-eg-look.mjs";
import * as EP from "../../legend-eg-plan.mjs";
import { head, barn, rel, norm, ss, taperLine, D, TAU, M, E, hash, clamp, lerp, mix } from "./eg-snake-head.mjs";
import { body } from "./eg-snake-body.mjs";
const R1 = (v) => Math.round(v * 10) / 10, V = EP.VIEWS, l2 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
const lpP = (A, B, u) => A.map((p, i) => l2(p, B[i], u));
const pth = (d, f, x = "") => `<path d="${d}" fill="${f}"${x}/>`, strk = (d, c, w, x = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${R1(w)}" stroke-linecap="round" stroke-linejoin="round"${x}/>`;
const sm = (P, closed = false) => EG.smoothPath(P, closed, 0.5).replace(/-?\d+\.\d+/g, (m) => String(Math.round(+m)));
export const stopDead = (u) => { u = clamp(u); const a = 0.22; return u < a ? u * u / (2 * a) / (1 - a / 2) : (u - a / 2) / (1 - a / 2); };   // his head: one straight line, short start, even speed, dead stop, no overshoot

// ============================================================ water that belongs to him
// rings on a water surface at every word
export function rings(t, { x = 540, y = 1430, rx = 420, squash = 0.2, speak = 0, n = 5, col = M.glint, w = 5, a = 0.85 } = {}) {
  if (speak <= 0.01) return ""; let s = "";
  for (let i = 0; i < n; i++) { const u = (t * 1.5 + i / n) % 1, r = rx * (0.12 + 0.88 * u), N = 26, P = [], j = 0.018 * r * speak; for (let q = 0; q < N; q++) { const an = q / N * TAU, rr = r + j * Math.sin(an * 9 + t * TAU * 5.5 + i) + r * 0.03 * Math.sin(an * 3 + i * 2); P.push([x + Math.cos(an) * rr, y + Math.sin(an) * rr * squash]); }
    s += `<path d="${sm(P, true)}" fill="none" stroke="${i % 2 ? M.seaL : col}" stroke-width="${R1(w * (1.1 - 0.6 * u))}" stroke-dasharray="${Math.round(r * 1.5)} ${Math.round(r * 0.18)} ${Math.round(r * 0.7)} ${Math.round(r * 0.3)}" opacity="${R1(10 * a * speak * Math.sin(Math.PI * Math.min(1, u * 1.1 + 0.08))) / 10}"/>`; }
  return s;
}
// drops that hang in the air of the hall and shiver in rings: drops [[x, y, r], ...] (screen px)
export function shiver(t, { drops, speak = 0, n = 26, box = [40, 420, 1040, 1700], seed = 1, k = 1 } = {}) {
  const Q = drops ?? Array.from({ length: n }, (_, i) => { const sp = 26 + 30 * hash(seed + i * 3.1), h = box[3] - box[1]; return [lerp(box[0], box[2], hash(seed + i * 1.7)), box[3] - ((t * sp + hash(seed + i * 5.3) * h) % h), (5 + 8 * hash(seed + i * 7.7)) * k]; });
  let a = "", b = "", c = ""; Q.forEach(([x, y, r], i) => { const jx = speak * r * 0.28 * Math.sin(TAU * 11 * t + i * 1.9), wob = 1 + speak * 0.16 * Math.sin(TAU * 11 * t + i), rx = r * wob, ry = r * (2 - wob) * 1.12; a += `M${R1(x + jx - rx)} ${R1(y)}a${R1(rx)} ${R1(ry)} 0 1 0 ${R1(2 * rx)} 0a${R1(rx)} ${R1(ry)} 0 1 0 ${R1(-2 * rx)} 0z`; b += `M${R1(x + jx - rx * 0.5)} ${R1(y - ry * 0.1)}q${R1(rx * 0.1)} ${R1(-ry * 0.55)} ${R1(rx * 0.55)} ${R1(-ry * 0.55)}`; if (speak > 0.02) for (const m of [0, 1]) { const u = (t * 2.4 + m / 2 + i * 0.37) % 1, q = r * (1.5 + 2.6 * u), op = speak * (1 - u); if (op > 0.12) c += `<circle cx="${R1(x)}" cy="${R1(y)}" r="${R1(q)}" stroke-width="${R1(r * 0.28 * (1 - u) + 0.8)}" opacity="${R1(op * 10) / 10}"/>`; } });
  return `<g fill="none" stroke="${M.glint}">${c}</g><path d="${a}" fill="${mix(M.sea, M.glint, 0.35)}" stroke="${EG.INK}" stroke-width="2"/><path d="${b}" fill="none" stroke="${E.white}" stroke-width="${R1(2.6 * k)}" stroke-linecap="round"/>`;
}
// a smooth hill of water (top x, y), w wide at the foot, h high; foam where it breaks; run 0..1 = how fast it comes
export function hill(t, { x, y, w, h, foam = 0.5, run = 0, seed = 1, open = 0, base } = {}) {
  if (h < 1) return ""; const yb = base ?? y + h, N = 22, f = (u, g = 1) => { const c = Math.cos(Math.PI * u); return (0.5 + 0.5 * c) ** (1.15 * g); }, wob = (i, a) => a * Math.sin(i * 1.7 + t * 2.6 + seed), top = [], L = w / 2;
  for (let i = 0; i <= N; i++) { const u = -1 + 2 * i / N; top.push([x + u * L, yb - h * f(u) + wob(i, h * 0.012) + (open ? h * open * Math.exp(-((u * 5) ** 2)) : 0)]); }
  const id = EG.uid("sh"), d = sm(top) + `L${R1(x + L)} ${R1(yb + h * 0.1)}Q${R1(x)} ${R1(yb + h * 0.3)} ${R1(x - L)} ${R1(yb + h * 0.1)}z`; let s = `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${mix(M.sea, M.deep, 0.25)}"/><g clip-path="url(#${id})">`;
  // tone bands that follow the hill and run down it
  const band = (g, dy, amp, sd) => Array.from({ length: 15 }, (_, i) => { const u = -1 + 2 * i / 14; return [x + u * L, yb - h * f(u, g) + dy * h + h * amp * Math.sin(i * 1.3 + sd + t * 2.2)]; });
  s += pth(sm([...band(1.5, 0.34, 0.035, 1), ...band(2.4, 1.2, 0.03, 3).reverse()], true), M.deep, ` opacity=".85"`) + pth(sm([...band(1, 0.03, 0.01, 2), ...band(1.08, 0.13, 0.03, 5).reverse()], true), M.seaL, ` opacity=".8"`);
  let a = "", b = ""; for (let i = 0; i < 16; i++) { const u = (hash(seed + i * 3.3) * 2 - 1) * 0.86, v = (hash(i * 5.1 + seed) + t * (0.35 + 0.4 * run)) % 1, X = x + u * L * (0.5 + 0.5 * v), Y = yb - h * f(u * (0.6 + 0.4 * v)) * (1 - v * 0.9), l = L * (0.06 + 0.12 * hash(i * 2.7)) * Math.sin(Math.PI * v), sl = u * 0.5 * h / L * 2; (i % 3 ? (a += `M${R1(X - l)} ${R1(Y - l * sl * 0.4)}q${R1(l)} ${R1(-l * 0.1)} ${R1(2 * l)} ${R1(l * sl * 0.8)}`) : (b += `M${R1(X - l)} ${R1(Y - l * sl * 0.4)}q${R1(l)} ${R1(-l * 0.1)} ${R1(2 * l)} ${R1(l * sl * 0.8)}`)); }
  s += strk(a, M.seaL, Math.max(2, h * 0.018)) + strk(b, M.glint, Math.max(2, h * 0.022)) + "</g>" + strk(sm(top), EG.INK, Math.max(2.5, h * 0.018)) + strk(sm(top.slice(4, 13).map((p) => [p[0], p[1] + h * 0.035])), M.glint, Math.max(2, h * 0.02), ` opacity=".9"`);
  if (foam > 0) s += froth(t, { x, y: yb + h * 0.06, w: w * 1.04, h: h * 0.24 * foam + 6, seed });
  return s;
}
// a collar of white water: one torn edge of lobes and spikes above, lace below; it boils
export function froth(t, { x, y, w, h, seed = 1, arc = 0.25 } = {}) {
  const n = Math.max(9, Math.round(w / (h * 0.62))), up = [], dn = [], hi = [], lo = []; let d = "", curls = "", dots = "";
  for (let i = 0; i <= n; i++) { const u = -1 + 2 * i / n, e = 1 - Math.abs(u) ** 2.6, Y = y + arc * h * 1.6 * (1 - u * u), X = x + u * w / 2, a = h * e * (0.35 + 0.75 * hash(seed + i * 2.3) * (0.75 + 0.25 * Math.sin(t * 4.3 + i * 2.1)) + 0.12 * Math.sin(t * 3.1 + i * 1.1)); up.push([X, Y - a]); dn.push([X + h * 0.2 * Math.sin(i * 2.7), Y + h * e * (0.22 + 0.3 * hash(seed + i * 5.9)) + h * 0.06 * Math.sin(t * 2.3 + i)]); hi.push([X, Y - a * 0.55 - h * 0.06]); lo.push([X, Y + h * e * 0.1 * (1 + Math.sin(i * 1.9 + t))]); }
  const lob = (P) => { let s = `M${R1(P[0][0])} ${R1(P[0][1])}`; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], m = [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - h * 0.22]; s += `Q${R1(m[0] - w / n * 0.42)} ${R1(m[1])} ${R1(m[0])} ${R1(m[1] + h * 0.05)}T${R1(b[0])} ${R1(b[1])}`; } return s; };
  const back = (P) => P.slice().reverse().map((p, i) => i % 2 ? `Q${R1(p[0] + w / n * 0.5)} ${R1(p[1] + h * 0.14)} ${R1(p[0])} ${R1(p[1])}` : `L${R1(p[0])} ${R1(p[1])}`).join("");
  d = lob(up) + back(dn) + "z"; for (let i = 1; i < n; i++) { const e = 1 - Math.abs(-1 + 2 * i / n) ** 2.6; if (hash(i * 3.7 + seed) > 0.4) curls += `M${R1(up[i][0] - h * 0.24)} ${R1(up[i][1] + h * 0.3)}q${R1(h * 0.18)} ${R1(-h * 0.24 * e)} ${R1(h * 0.42)} ${R1(-h * 0.02)}`; }
  for (let i = 0; i < n * 1.4; i++) { const f = (t * 0.9 + hash(i * 3.1 + seed)) % 1, X = x + (hash(i * 7.3 + seed) * 2 - 1) * w * 0.48, Y = y - h * (0.5 + 2.2 * Math.sin(Math.PI * f) * hash(i * 1.9)), r = h * 0.075 * (1.2 - f) * (0.6 + hash(i)); dots += `M${R1(X - r)} ${R1(Y)}a${R1(r)} ${R1(r * 1.2)} 0 1 0 ${R1(2 * r)} 0a${R1(r)} ${R1(r * 1.2)} 0 1 0 ${R1(-2 * r)} 0z`; }
  return `<path d="${d}" fill="${M.foam}" stroke="${mix(M.foamD, EG.INK, 0.72)}" stroke-width="${R1(Math.max(2, h * 0.055))}" stroke-linejoin="round"/>` + pth(lob(lo) + back(dn) + "z", M.foamD) + strk(curls, mix(M.foamD, M.foam, 0.25), Math.max(1.5, h * 0.07)) + pth(dots, M.foamL);
}
// water that falls off him while he rises: from [[x, y], ...] points, len px
export const falls = (t, pts, len, k, a = 1) => { if (a <= 0.02 || pts.length < 2) return ""; let d = "", e = "", g = ""; const n = Math.round(pts.length * 0.9); for (let i = 0; i < n; i++) { const p = pts[Math.floor((i + hash(i * 5.3)) / n * pts.length) % pts.length], [x, y0] = p, y = y0 - k * 0.05, l = len * (0.12 + 1.0 * hash(i * 3.7) ** 2.2) * a, w = k * (0.008 + 0.034 * hash(i * 1.3) ** 3), L = [], Rr = []; for (let m = 0; m <= 5; m++) { const v = m / 5, sw = k * 0.012 * v * Math.sin(v * 4 + t * 7 + i), ww = w * (1 - v * 0.85) * (1 + 0.3 * Math.sin(v * 8 - t * 15 + i * 2)); L.push([x + sw - ww, y + l * v]); Rr.push([x + sw + ww, y + l * v]); } const q = rel([...L, ...Rr.reverse()], 10); if (i % 4) d += q; else g += q; const f = (t * 1.5 + hash(i * 2.9)) % 1, yy = y + l * 0.9 + f * f * len * 0.9, h2 = k * 0.05 * (0.5 + f); e += `M${R1(x)} ${R1(yy)}v${R1(h2)}`; } return pth(d, mix(M.seaL, M.foamL, 0.5), ` opacity=".85"`) + pth(g, M.foamL, ` opacity=".9"`) + strk(e, M.foamL, Math.max(2, k * 0.018), ` opacity=".85"`); };

// ============================================================ poses
const R_AMB = (a = 0.9) => ({ side: 1, col: E.rimAmber, a }), R_ICE = (side = 1, a = 0.9) => ({ side, col: E.rimIce, a });
// NEST (1)
export function nest(t, o = {}) {
  const tight = clamp(o.tight ?? 0), down = stopDead(o.down ?? 0), H = V.NEST.heads.snake, amb = o.rim ?? R_AMB(0.85), fl = 1.7 * tight + 0.12 * t, br = 1 + 0.008 * Math.sin(t * 1.7);
  const coil = (A, B, k, w, belly, seed, dim, dir = 1, x = {}) => body({ pts: lpP(A, B, tight), k: k * br, w, scale: 1.2, belly, seed, dim, flow: fl * dir * (x.sp ?? 1), t, rim: x.rim ?? amb, shade: x.shade ?? 1, ...x }), ids = [], put = (...a) => { const b = coil(...a); ids.push(b.id); return b.svg; };
  // the floor of the hollow, in his shadow
  let back = "", front = ""; const hol = [540, 1330];
  back += put([[-160, 700], [180, 520], [560, 470], [900, 560], [1260, 640]], [[-160, 720], [180, 548], [560, 500], [900, 590], [1260, 664]], 118, [2.6, 2.8, 2.6], 150, 3, 0.45, 1, { weed: 0 });
  back += put([[1260, 780], [940, 700], [560, 690], [170, 760], [-170, 960]], [[1260, 800], [940, 730], [560, 722], [170, 790], [-170, 985]], 132, [2.5, 2.8, 2.7], 232, 5, 0.26, 1, {});
  back += put([[-170, 1130], [90, 940], [430, 845], [800, 880], [1060, 1030], [1270, 1260]], [[-170, 1150], [100, 968], [430, 880], [800, 914], [1050, 1056], [1270, 1270]], 145, [2.5, 2.7, 2.6], 118, 8, 0.1, 1, { drip: 0.4 });
  back += put([[1130, 1660], [1075, 1330], [900, 1090], [560, 1005], [220, 1080], [20, 1320], [-60, 1660]], [[1085, 1660], [1015, 1340], [858, 1130], [560, 1050], [255, 1120], [75, 1330], [-10, 1660]], 140, [2.3, 2.4, 2.3], 236, 11, 0, 1, { drip: 0.5 });
  back += pth(sm(Array.from({ length: 16 }, (_, i) => [hol[0] + Math.cos(i / 16 * TAU) * lerp(430, 375, tight) * (1 + 0.03 * Math.sin(i * 2.7)), hol[1] + Math.sin(i / 16 * TAU) * 215]), true), mix(M.sandD, EG.INK, 0.62)) + pth(sm(Array.from({ length: 12 }, (_, i) => [hol[0] + 10 + Math.cos(i / 12 * TAU) * lerp(330, 290, tight) * (1 + 0.05 * Math.sin(i * 3.1)), hol[1] + 20 + Math.sin(i / 12 * TAU) * 140]), true), mix(M.sandD, EG.INK, 0.3));
  front += coil([[-190, 1390], [60, 1590], [380, 1690], [720, 1680], [1010, 1560], [1270, 1330]], [[-170, 1350], [85, 1540], [385, 1640], [720, 1628], [1000, 1515], [1270, 1300]], 158, [2.4, 2.6, 2.5], 116, 14, 0, 1, { drip: 0.4, scar: [2.6, 6.4, -14] }).svg;
  front += coil([[1290, 1560], [1010, 1760], [660, 1890], [290, 1900], [-180, 1790]], [[1290, 1530], [1000, 1728], [650, 1858], [290, 1868], [-180, 1760]], 190, [2.6, 2.8, 2.7], 246, 17, 0, 1, {}).svg;
  front += coil([[-60, 2080], [70, 1850], [20, 1590], [-190, 1400]], [[-40, 2080], [96, 1840], [50, 1575], [-180, 1370]], 186, [2.5, 2.5, 2.4], 100, 21, 0, 1, {}).svg;
  // the head comes from above, one straight line, and stops dead; the neck pours after it out of the dark
  const hx = lerp(H.from[0], H.x, down), hy = lerp(H.from[1], H.y, down), h = head({ x: hx, y: hy, k: o.k ?? H.k, yaw: H.yaw, pitch: H.pitch, roll: H.roll ?? 0, t, close: true, drip: 1, shade: 1, rim: o.headRim ?? R_ICE(1), look: o.look ?? [0, 0.6], tongue: o.tongue ?? 0, speak: 0 });
  const nk = body({ pts: [h.at.neck, [h.at.neck[0] + 150, h.at.neck[1] - 130], [h.at.neck[0] + 290, h.at.neck[1] - 380], [h.at.neck[0] + 330, h.at.neck[1] - 760]], k: H.k, w: [2.05, 2.3, 2.6, 2.8], belly: 150, seed: 2, t, flow: -(hy - H.from[1]) / H.k, rim: R_ICE(1), scar: [0.4, 3.5, 24], dim: 0.12, shadow: 0 });
  const sc = EG.uid("sc"); back += `<clipPath id="${sc}">${ids.map((i) => `<use href="#${i}"/>`).join("")}</clipPath><path d="${rel(h.outline.map(([a, b]) => [a - 40, b + 130]), 1)}" clip-path="url(#${sc})" fill="#030708" opacity=".5"/>`;
  return { back, front, head: h.back + nk.svg + h.front, svg: back + front + h.back + nk.svg + h.front, at: { ...h.at, hollow: { x: 540, y: 1270, rx: lerp(372, 320, tight), ry: lerp(255, 215, tight) } } };
}
// HUG (2): exact profile to the left; she hugs the snout; he lays the chin down
export function snout(t, o = {}) {
  const lay = ss(0, 1, o.lay ?? 0), H = V.HUG.heads.snake, pp = o.pitch ?? H.pitch ?? 0, y = o.y ?? lerp(H.y - 130, H.y, lay), k = o.k ?? H.k, h = head({ x: o.x ?? H.x, y, k, yaw: -90, pitch: pp + lerp(5, -1.5, lay), t, close: true, shade: o.shade ?? 1, light: [-0.35, -0.8, 0.5], rim: o.rim ?? { side: -1, col: E.rimAmber, a: 0.85 }, look: o.look ?? [-0.6, 0.3], tongue: o.tongue ?? 0, drip: 0.8, speak: o.speak ?? 0 });
  const n = h.at.neck, q = clamp(pp / 30), b = body({ pts: [[n[0] - k * 0.1, n[1]], [n[0] + k * 0.9, n[1] + k * lerp(0.15, -0.6, q)], [n[0] + k * 2, n[1] + k * lerp(0.9, -1.1, q)], [n[0] + k * 3, n[1] + k * lerp(2, -1.2, q)]], k, w: [2.05, 2.3, 2.6], belly: 122, t, seed: 2, flow: lay * 0.3, rim: { side: -1, col: E.rimAmber, a: 0.8 } });
  return { back: b.svg + h.back + h.front, front: "", at: h.at, svg: b.svg + h.back + h.front };
}
// ROOF (4): from behind, between the keel and the children
export function between(t, o = {}) {
  const u = stopDead(o.u ?? 0), H = V.ROOF.heads.snake, x = lerp(H.x, H.to[0], u), y = lerp(H.y, H.to[1], u), k = lerp(H.k, H.k * 1.22, u), h = head({ x, y, k, yaw: lerp(H.yaw, 172, u), pitch: lerp(-8, -30, u), t, shade: 1, rim: o.rim ?? R_ICE(-1), drip: 1, neck: true });
  const n = h.at.neck, b = body({ pts: [[n[0] - k * 0.05, n[1] - k * 0.75], [n[0], n[1] - k * 0.1], [lerp(n[0], 640, 0.35), n[1] + k * 0.9], [lerp(n[0], 700, 0.7), lerp(n[1], 1700, 0.5) + 60], [760, 1700], [900, 2050]], k: k * 1.1, w: [1.9, 2.05, 2.25, 2.5, 2.8, 3], belly: 180, t, seed: 2, flow: -(H.y - y) / k, rim: o.rim ?? R_ICE(-1), scar: [0.8, 5, 26], drip: 0.8, shadow: 0 });
  const s = h.back + h.base + b.svg + h.top; return { back: s, front: "", at: h.at, svg: s };
}
const rear = (h, k, t, o = {}) => { const x0 = h.at.neck[0], y0 = lerp(h.at.neck[1], h.at.chin[1], 0.55), Y = o.to ?? 2050, dx = o.dx ?? 0; const br = 1 + 0.008 * Math.sin(t * 1.7); return body({ pts: [[x0, y0], [x0 + dx * 0.15, y0 + k * 0.9], [x0 + dx * 0.6, lerp(y0 + k * 0.9, Y, 0.5)], [x0 + dx, Y]], k, w: (o.w ?? [1.95, 2.15, 2.45, 2.7]).map((v, i) => i ? v * br : v), belly: o.belly ?? 6, t, term: 0.62, light: [-0.8, -0.3, 0.5], seed: o.seed ?? 2, flow: o.flow ?? 0, shade: o.shade ?? 1, rim: o.rim ?? R_ICE(1), speak: o.speak ?? 0, dim: o.dim ?? 0, shadow: 0, drip: o.drip ?? 0.4, weed: 0, cut: o.cut }); };
// ORDERS (5): over the children, front, reared up; the pale throat trembles
export function orders(t, o = {}) {
  const H = V.ORDERS.heads.snake, sp = o.speak ?? 0, k = o.k ?? H.k, y = H.y + (o.dy ?? 0), rm = o.rim ?? R_ICE(1);
  const h = head({ x: H.x, y, k, yaw: o.yaw ?? H.yaw, pitch: o.pitch ?? H.pitch, t, speak: sp, close: true, shade: 1, rim: rm, look: o.look ?? [0, 0.7] }), n = rear(h, k, t, { speak: sp, dx: 40, rim: rm, flow: o.flow ?? 0 });
  const c1 = body({ pts: [[-180, 1500], [200, 1330], [620, 1370], [1000, 1250], [1270, 1330]], k: 190, w: [2.6, 2.8], belly: 120, t, seed: 9, flow: 0.1 * t, dim: 0.3, rim: R_AMB(0.6) }), c2 = body({ pts: [[1270, 1720], [900, 1610], [500, 1700], [120, 1640], [-180, 1780]], k: 210, w: [2.7, 2.9], belly: 235, t, seed: 12, flow: 0.1 * t, dim: 0.12, rim: R_AMB(0.6) });
  const s = c1.svg + n.svg + c2.svg + h.back + h.front; return { back: s, front: "", at: h.at, svg: s };
}
// LONGING (6): sinks in the dark behind her
export function sinks(t, o = {}) {
  const H = V.LONGING.heads.snake, u = ss(0, 1, o.u ?? 0), k = H.k, y = H.y + 230 * u, h = head({ x: H.x, y, k, yaw: H.yaw, pitch: 4 + 14 * u, t, shade: 1, rim: o.rim ?? R_ICE(1, 0.8), dim: o.dim ?? 0.22, look: [-0.5, 0.2 + 0.6 * u], drip: 0.6 }), n = rear(h, k, t, { dx: 90, dim: (o.dim ?? 0.22) + 0.06, belly: 24, flow: -230 * u / k, rim: o.rim ?? R_ICE(1, 0.7) });
  const c = body({ pts: [[60, 2120], [330, 1800], [700, 1600], [1000, 1640], [1280, 1500]], k: 170, w: [2.6, 2.8], belly: 120, seed: 6, t, flow: 0.08 * t, dim: 0.25, rim: R_AMB(0.5) }), s = n.svg + h.back + h.front + c.svg; return { back: s, front: "", at: h.at, svg: s };
}
// RISE (7) + the leap of CALL (11, near > 0)
export function rise(t, o = {}) {
  if ((o.near ?? 0) > 0 || o.leap) return leap(t, o);
  const u = clamp(o.u ?? 0), H = V.RISE.heads.snake, surf = V.RISE.surfY, k = H.k, up = ss(0.24, 0.96, u), dy = lerp(1130, 0, up) + 5 * Math.sin(t * 1.3) * up, rm = o.rim ?? { side: 1, col: E.rimGold, a: 0.95 };
  const h = head({ x: H.x, y: H.y + dy, k, yaw: H.yaw, pitch: lerp(-26, 8, ss(0.45, 1, u)), t, close: true, shade: o.shade ?? 1, rim: rm, look: [0, 0.3] }), n = h.at.neck, T = (H.track ?? [[565, 762], [700, 765], [822, 845], [925, 1010], [1010, 1420]]).map(([x, y]) => [x, y + dy]);
  const b = body({ pts: [[n[0], n[1]], ...T], k, w: [2.05, 2.05, 1.95, 1.8, 1.7, 1.7], belly: 112, t, seed: 2, flow: 2.4 * up, rim: rm, scar: [1.2, 5, 0], drip: 1, shadow: 0, cut: surf - 40 });
  const cutId = EG.uid("sr"), cut = (s, y) => `<clipPath id="${cutId}${y}"><path d="M-300 -900H1400V${y}H-300z"/></clipPath><g clip-path="url(#${cutId}${y})">${s}</g>`;
  const seats = [0.2, 0.31, 0.415, 0.51, 0.6].map((v, i) => { const p = b.at(v), sd = p.ny < 0 ? 1 : -1; return [R1(p.x + p.nx * p.hw * 0.78 * sd), R1(p.y + p.ny * p.hw * 0.78 * sd), R1(lerp(k * 0.74, k * 0.5, i / 4)), R1(p.ang)]; });
  const hu = ss(0.04, 0.3, u) * (1 - 0.72 * ss(0.4, 0.85, u)), top = [H.x + 60, surf], pts = h.under;
  const wat = hill(t, { x: top[0] + 40, base: surf, w: 1180, h: 430 * hu, y: 0, foam: 0.8, run: 1, seed: 3, open: 0.3 * ss(0.3, 0.5, u) }), fr = u < 0.03 ? "" : froth(t, { x: 600, y: surf + 6, w: lerp(300, 1180, ss(0, 0.4, u)), h: 60 + 60 * up, seed: 5 });
  return { clip: (svg) => cut(svg, surf + 29), back: cut(b.svg, surf + 30), front: cut(h.back + h.front + falls(t, pts, 380, k, up * (1 - 0.6 * ss(0.9, 1, u))), surf + 30), water: wat + fr, at: { ...h.at, riders: seats, surf }, svg: cut(b.svg, surf + 30) + cut(h.back + h.front, surf + 30) + wat + fr };
}
function leap(t, o) {      // CALL: he shoots up out of the sea, straight at us
  const u = clamp(o.u ?? 1), nr = clamp(o.near ?? 1), C = V.CALL.crown, e = 1 - (1 - u) ** 2.4, k = lerp(110, 320, nr * (0.35 + 0.65 * e)), x = lerp(C.x, 600, nr), wy = lerp(1010, 1470, nr * (0.4 + 0.6 * e)), y = lerp(wy + k * 1.9, wy - k * 1.95, e) + 6 * Math.sin(t * 1.7) * e, rm = o.rim ?? { side: 1, col: E.rimGold, a: 0.95 };
  const h = head({ x, y, k, yaw: -10, pitch: lerp(-34, 4, ss(0.3, 1, u)), t, close: k > 180, shade: 1, rim: rm }), n = rear(h, k, t, { to: Math.max(wy + 200, y + k * 3), dx: 60, rim: rm, flow: 3 * e, drip: 1, belly: 10 }), id = EG.uid("sl"), pts = h.under;
  const s = `<clipPath id="${id}"><path d="M-400 -900H1500V${R1(wy + k * 0.1)}H-400z"/></clipPath><g clip-path="url(#${id})">${n.svg}${h.back}${h.front}${falls(t, pts, k * 1.7, k, 1 - 0.55 * ss(0.8, 1, u))}</g>`;
  let sp = ""; for (let i = 0; i < 90; i++) { const a = -Math.PI * (0.08 + 0.84 * hash(i * 2.3)), v = k * (2.2 + 4 * hash(i * 4.1)), f = clamp(u * 1.15 - 0.1 * hash(i)), X = x + Math.cos(a) * v * f, Y = wy + Math.sin(a) * v * f + k * 4.2 * f * f, r = k * (0.012 + 0.03 * hash(i * 6.7) ** 2) * (1.2 - 0.5 * f), vx = Math.cos(a) * v, vy = Math.sin(a) * v + k * 8.4 * f, vl = Math.hypot(vx, vy) || 1, l = r * 5, nx = -vy / vl * r, ny = vx / vl * r; if (Y < wy + k * 0.1) sp += rel([[X - vx / vl * l, Y - vy / vl * l], [X + nx, Y + ny], [X + vx / vl * r, Y + vy / vl * r], [X - nx, Y - ny]], 10); }
  const wat = hill(t, { x, base: wy + k * 0.1, w: k * 5, h: k * 0.9 * (1 - 0.5 * e), foam: 1, run: 1, open: 0.7, seed: 4 }) + froth(t, { x, y: wy + k * 0.2, w: k * 4.2, h: k * 0.42, seed: 8 }) + (sp ? pth(sp, M.foamL, ` stroke="${mix(M.foamD, EG.INK, 0.2)}" stroke-width="2.5"`) : "");
  return { back: s, front: "", water: wat, at: { ...h.at, surf: wy }, svg: s + wat };
}
// CHIN (8, 25): the whole weight of the chin on the sand
export function chinDown(t, o = {}) {
  const u = ss(0, 1, o.u ?? 1), sp = o.speak ?? 0, H = V.CHIN.heads.snake, k = o.k ?? H.k, gy = H.chinY ?? 1560, y0 = gy - 0.945 * k, press = ss(0.86, 1, o.u ?? 1), y = lerp(y0 - 330, y0, u) + 2 * press, rm = o.rim ?? { side: -1, col: E.rimGold, a: 0.95 };
  const h = head({ x: H.x, y, k, yaw: H.yaw, pitch: lerp(14, 0.5, u), t, speak: sp, close: true, light: [-0.4, -0.8, 0.46], shade: 1, rim: rm, look: o.look ?? [-0.7, 0.1], drip: lerp(1, 0.55, u), tongue: o.tongue ?? 0 }), n = h.at.neck;
  const b = body({ pts: [[n[0] - k * 0.1, n[1]], [n[0] + k * 0.8, lerp(n[1] - k * 0.5, n[1] + k * 0.1, u)], [n[0] + k * 1.8, gy - k * 1.05], [n[0] + k * 3, gy - k * 1.3]], k, w: [2.05, 2.15, 2.3, 2.4], belly: 124, t, seed: 2, flow: 0.8 * u, rim: rm, scar: [0.7, 4, -12], shadow: 0 });
  // more of him behind: two humps that go back into the surf
  const hb = body({ pts: [[1240, 1290], [1000, 1130], [760, 1120], [560, 1220], [420, 1330]], k: k * 0.6, w: [2.6, 2.6, 2.3], belly: 210, t, seed: 6, flow: -0.7 * u - 0.05 * t, rim: rm, dim: 0.12, dimCol: M.sea, shadow: 0, cut: 1262 });
  // the sand gives way under the chin: a dark bed, a pressed-up lip of wet sand, his shadow
  const tip = h.at.snout[0], sx = lerp(0.35, 1, u), bed = `<path d="M${R1(tip - 30 * sx)} ${gy + 8}Q${R1(tip + 160)} ${R1(gy - 26 * press)} 760 ${gy - 6}T1180 ${gy - 20}V${gy + 40}Q800 ${gy + 58} ${R1(tip + 120)} ${gy + 40}T${R1(tip - 30 * sx)} ${gy + 8}z" fill="${mix(M.wet, EG.INK, 0.55)}" opacity="${R1(lerp(0.35, 0.9, u))}"/>`;
  const lip = press <= 0 ? "" : `<path d="${sm([[tip + 40, gy + 6], [tip + 150, gy - 20 * press], [tip + 320, gy - 6], [tip + 480, gy - 24 * press], [tip + 660, gy - 12], [1150, gy - 26 * press], [1150, gy + 26], [tip + 500, gy + 30], [tip + 200, gy + 26]], true)}" fill="${M.wet}" stroke="${EG.INK}" stroke-width="${R1(k * 0.016)}"/>` + strk(sm([[tip + 80, gy + 2], [tip + 150, gy - 12 * press], [tip + 300, gy], [tip + 470, gy - 16 * press], [tip + 640, gy - 4]]), M.wetL, k * 0.022);
  return { back: hb.svg + bed + b.svg + h.back + h.front, front: lip, at: h.at, svg: hb.svg + bed + b.svg + h.back + h.front + lip };
}
// SAYS (9b): his face low over the water
export function says(t, o = {}) {
  const H = V.SAYS.heads.snake, sp = o.speak ?? 0, wy = V.SAYS.waterY, k = o.k ?? H.k, y = H.y, rm = o.rim ?? { side: 1, col: E.rimGold, a: 0.95 };
  const h = head({ x: H.x, y, k, yaw: H.yaw, pitch: H.pitch, t, speak: sp, close: true, shade: 1, night: 0.74, rim: rm, look: o.look ?? [0, 0.1] }), n = rear(h, k, t, { speak: sp, dx: 70, to: wy + 260, rim: rm, cut: wy });
  const hump = body({ pts: [[1300, 1460], [1080, 1250], [860, 1190], [640, 1330], [560, 1500]], k: 200, w: [2.4, 2.4], belly: 215, t, seed: 6, dim: 0.16, dimCol: M.sea, rim: rm, shadow: 0, cut: wy - 60 });
  const w = rings(t, { x: H.x + 20, y: wy + 14, rx: 620, squash: 0.17, speak: sp, n: 6, w: 8 }) + froth(t, { x: H.x + 20, y: wy, w: k * 2.7, h: 34, seed: 3 });
  return { back: hump.svg + n.svg + h.back + h.front, front: w, at: h.at, svg: hump.svg + n.svg + h.back + h.front + w };
}
// far out in CALL (10, 24): the crown and the hill of water. u 0 = up, 1 = gone under. near 0..1 = the hill comes at us
export function crown(t, o = {}) {
  const C = V.CALL.crown, u = ss(0, 1, o.u ?? 0), nr = clamp(o.near ?? 0), e = nr * nr, k = lerp(C.k, 190, e), x = lerp(C.x, 600, e), wy = lerp(C.y + 14, 1330, e), hh = k * lerp(0.75, 1.9, nr) * (nr > 0 ? 1 : 1 - 0.85 * u), y = wy - hh * 0.72 + k * 0.75 + k * 2.4 * u, id = EG.uid("sk");
  const h = head({ x, y, k, yaw: -6, pitch: 6, t, shade: 1, rim: o.rim ?? { side: 1, col: E.rimGold, a: 0.9 }, drip: 0 }), body1 = u > 0.98 ? "" : `<clipPath id="${id}"><path d="M-400 -900H1500V${R1(wy - hh * 0.55)}H-400z"/></clipPath><g clip-path="url(#${id})">${h.back}${h.front}</g>`;
  const w = hill(t, { x, base: wy, w: k * lerp(7, 6, nr), h: hh, foam: 0.35 + 0.65 * nr, run: nr, open: 0.12, seed: 2 }); let wake = ""; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const l = k * (3 + i * 1.6), Y = wy + k * (0.1 + 0.12 * i); wake += `M${R1(x + s * k * (1.5 + i))} ${R1(Y)}q${R1(s * l * 0.5)} ${R1(k * 0.05 * Math.sin(t * 3 + i))} ${R1(s * l)} ${R1(k * 0.14)}`; }
  return { back: body1, front: strk(wake, M.foam, Math.max(2, k * 0.05), ` opacity=".7"`) + w, at: { ...h.at, hill: [x, R1(wy - hh)] }, svg: body1 + strk(wake, M.foam, Math.max(2, k * 0.05), ` opacity=".7"`) + w };
}
// EYE (3, 26): his eye fills the picture and is a mirror
export function eye(t, o = {}) {
  const { x: X, y: Y, r: R } = V.EYE.eye, mr = V.EYE.mirror, fl = clamp(o.flinch ?? 0), dk = clamp(o.dark ?? 0), rim = o.rim ?? R_ICE(1), L2 = o.light ?? [-0.55, -0.83], id = EG.uid("se"), nm = (a) => [Math.cos(a), Math.sin(a)];
  const shv = (i) => fl > 0 ? [fl * 5 * Math.sin(TAU * 11 * t + i * 2.1), fl * 4 * Math.sin(TAU * 11 * t + i * 3.7)] : [0, 0], Tn = [mix(M.scD, M.plateD, 0.4), M.plateD, mix(M.plateD, M.plate, 0.6), M.plate, mix(M.plate, M.plateL, 0.3)];
  const area = (P) => { let a = 0; P.forEach((p, i) => { const b = P[(i + 1) % P.length]; a += p[0] * b[1] - b[0] * p[1]; }); return a; };
  const sub = (P, sd, amp = 7, st = 62) => { const q = []; P.forEach((a, i) => { const b = P[(i + 1) % P.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / st)); for (let j = 0; j < n; j++) { const u = j / n, w = j ? amp : amp * 0.6; q.push([lerp(a[0], b[0], u) + (hash(sd + i * 7.1 + j * 1.3) - 0.5) * 2 * w, lerp(a[1], b[1], u) + (hash(sd + i * 3.7 + j * 2.9) - 0.5) * 2 * w]); } }); return q; };
  const inset = (P, e, base = 0.16) => { const sg = area(P) > 0 ? 1 : -1, n = P.length; return P.map((p, i) => { const a = P[(i + n - 1) % n], b = P[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = dy / l * sg, ny = -dx / l * sg, w = e * (base + Math.max(0, nx * L2[0] + ny * L2[1]) * 1.2); return [p[0] - nx * w, p[1] - ny * w]; }); };
  let pi = 0;
  // one big worn plate, full detail
  const plate = (P0, tn, x = {}) => { const i = pi++, sd = 31 + i * 13, [jx, jy] = shv(i), P = sub(P0.map(([a, b]) => [a + jx, b + jy]), sd, x.amp ?? 7), c = P.reduce((s, p) => [s[0] + p[0] / P.length, s[1] + p[1] / P.length], [0, 0]), to = (p, u) => [lerp(p[0], c[0], u), lerp(p[1], c[1], u)], fill = x.fill ?? Tn[tn], lo = x.lo ?? Tn[Math.max(0, tn - 1)], N = P.length;
    let s = `<path d="${rel(P, 1)}" fill="${x.edge ?? mix(M.plate, M.plateL, 0.35 + 0.13 * tn)}" stroke="${EG.INK}" stroke-width="13" stroke-linejoin="round"/>`; const I = inset(P, x.e ?? 15); s += pth(rel(I, 1), fill);
    // tone: the half away from the light, hand cut
    const f = (p) => (p[0] - c[0]) * L2[0] + (p[1] - c[1]) * L2[1], rr = Math.sqrt(Math.abs(area(P)) / 6.28), dn = [], up = []; I.forEach((p, j) => { if (f(p) < rr * 0.1) dn.push(p); }); if (dn.length > 2) s += pth(rel([...dn, ...dn.slice().reverse().map((p, j) => { const q = to(p, 0.62 + 0.16 * Math.sin(j * 2.3 + i)); return q; })], 1), lo, ` opacity=".9"`);
    let g = "", cr0 = "", hl = ""; for (const u of x.plain ? [0.22] : [0.16, 0.34, 0.54]) { const j0 = Math.floor(hash(sd + u * 9) * N), m = Math.ceil(N * (0.4 + 0.35 * hash(sd + u * 5))); g += rel(Array.from({ length: m }, (_, j) => { const p = to(P[(j0 + j) % N], u); return [p[0] + 3 * Math.sin(j * 1.7), p[1] + 3 * Math.cos(j * 2.1)]; }), 1, false); }
    for (let c2 = 0; c2 < (x.cracks ?? 2); c2++) { const a = P[Math.floor(hash(sd + c2 * 5.1) * N)], n = 6, Q = Array.from({ length: n }, (_, j) => { const p = to(a, j / n * (0.55 + 0.4 * hash(sd + c2))); return [p[0] + (j ? (hash(sd + j * 3.3 + c2) - 0.5) * 34 : 0), p[1] + (j ? (hash(sd + j * 4.9 + c2) - 0.5) * 34 : 0)]; }); cr0 += taperLine(Q, 9, { a: 0, b: 0.9 }); if (hash(sd + c2 * 2.2) > 0.4) cr0 += taperLine([Q[2], [Q[2][0] + 26 * (hash(sd) - 0.5) * 2, Q[2][1] + 30], [Q[2][0] + 50 * (hash(sd) - 0.5) * 2, Q[2][1] + 44]], 6, { a: 0, b: 0.9 }); cr0 += strk(rel(Q.slice(0, 4).map((p) => [p[0] - L2[0] * 5, p[1] - L2[1] * 5]), 1, false), M.plateL, 2.5, ` opacity=".6"`); }
    const bi = Math.floor(hash(sd * 1.7) * N), a = P[bi], b = P[(bi + 1) % N], c3 = to([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], 0.2); if (!x.plain) cr0 += pth(rel([a, [lerp(a[0], c3[0], 0.8), lerp(a[1], c3[1], 0.4)], c3, [lerp(b[0], c3[0], 0.5), lerp(b[1], c3[1], 0.7)], b], 1), mix(M.scD, M.plateD, 0.3), ` stroke="${EG.INK}" stroke-width="4"`);
    I.forEach((p, j) => { const q = I[(j + 1) % N], m = area([c, p, q]); const nx = (p[0] + q[0]) / 2 - c[0], ny = (p[1] + q[1]) / 2 - c[1], l = Math.hypot(nx, ny) || 1; if ((nx * L2[0] + ny * L2[1]) / l > 0.45 && hash(sd + j * 9.7) > 0.45) hl += rel([to(p, 0.03), to(q, 0.03)], 1, false); });
    let dots = ""; if (!x.plain) for (let j = 0; j < 9; j++) { const p = to(P[(j * 5) % N], 0.2 + 0.6 * hash(sd + j)), r = 2 + 3 * hash(j + sd * 2); dots += `M${R1(p[0] - r)} ${R1(p[1])}a${R1(r)} ${R1(r * 0.8)} 0 1 0 ${R1(2 * r)} 0a${R1(r)} ${R1(r * 0.8)} 0 1 0 ${R1(-2 * r)} 0z`; }
    return s + strk(g, EG.INK, 4, ` opacity=".45"`) + cr0 + pth(dots, EG.INK, ` opacity=".6"`) + strk(hl, mix(M.plateL, E.white, 0.5), 5.5, ` opacity=".9"`); };
  const pol = (a0, a1, r0, r1, m = 3) => { const P = []; for (let i = 0; i <= m; i++) { const [c, s] = nm(lerp(a0, a1, i / m) * D); P.push([X + c * r0, Y + s * r0]); } for (let i = m; i >= 0; i--) { const [c, s] = nm(lerp(a0, a1, i / m) * D); const e = typeof r1 === "function" ? r1(lerp(a0, a1, i / m)) : r1; P.push([X + c * e, Y + s * e]); } return P; };
  let s = `<rect width="1080" height="1920" fill="${M.scD}"/>`;
  // outer plates: temple right, cheek left, top of the skull behind the brow
  s += plate([[-60, -60], [420, -60], [470, 170], [250, 330], [-60, 300]], 3) + plate([[440, -60], [1140, -60], [1140, 230], [820, 260], [490, 170]], 2) + plate([[-60, 330], [230, 360], [160, 620], [40, 800], [-60, 820]], 2) + plate([[930, 480], [1140, 400], [1140, 900], [1010, 930], [980, 700]], 2) + plate([[1010, 950], [1140, 920], [1140, 1420], [930, 1440], [985, 1200]], 1) + plate([[-60, 850], [60, 830], [90, 1180], [160, 1400], [-60, 1430]], 2);
  // lips: pale plates with black seams, the mouth line under them
  const lipY = (x) => 1700 + 70 * Math.sin((x + 120) / 1080 * 2.4) * (x < 540 ? 1 : 0.9) + (x > 540 ? (x - 540) * 0.1 : 0), xs = [-70, 150, 395, 640, 880, 1150], bone = (i) => mix(mix(M.belly, M.bellyD, 0.25 + 0.4 * hash(i * 3.3)), M.plate, 0.12);
  s += pth(`M-20 1560H1100V1940H-20z`, EG.INK);
  for (let i = 0; i < 5; i++) { const a = xs[i] + 7, b = xs[i + 1] - 7; s += plate([[a + 12, 1490 + 26 * Math.sin(i * 2.1)], [b - 8, 1490 + 26 * Math.sin(i * 2.1 + 2.1)], [b, lipY(b) - 14], [a, lipY(a) - 14]], 3, { fill: bone(i), lo: mix(M.bellyD, M.scD, 0.35), edge: mix(M.belly, "#ffffff", 0.25), cracks: 2, amp: 6 }); }
  for (let i = 0; i < 5; i++) { const a = xs[i] - 60, b = xs[i + 1] - 74; s += plate([[a, lipY(a) + 30], [b, lipY(b) + 30], [b - 6, 1960], [a, 1960]], 2, { fill: mix(bone(i + 7), M.scD, 0.35), lo: mix(M.bellyD, M.scD, 0.65), edge: mix(M.bellyD, M.belly, 0.6), cracks: 1, plain: true }); }
  s += taperLine(Array.from({ length: 12 }, (_, i) => [-60 + i * 110, lipY(-60 + i * 110) + 8]), 30, { a: 0, b: 0 });
  // the ring round the eye
  const RG = [[-30, 2], [6, 42], [46, 80], [84, 118], [122, 154], [158, 190], [194, 224]]; RG.forEach(([a, b], i) => { s += plate(pol(a, b, R * 1.02, (q) => R * (1.27 + 0.07 * Math.sin(q * 0.11 + i))), i < 2 ? 1 : 2 + (i % 2)); });
  // the pit: deep, dark, wet
  s += pth(sm(Array.from({ length: 26 }, (_, i) => { const [c, q] = nm(i / 26 * TAU), rr = R * (1.085 + 0.022 * Math.sin(i * 2.7)); return [X + c * rr, Y + q * rr]; }), true), "#020405");
  // ---- the ball
  const zoom = 1 - 0.03 * fl, swim = `translate(${R1(mr.x)} ${R1(mr.y)}) skewX(${R1(8 * Math.sin(t * 0.9)) / 10}) scale(${(1 + 0.008 * Math.sin(t * 1.3)).toFixed(4)} ${(1 + 0.008 * Math.cos(t * 1.1)).toFixed(4)}) translate(${-R1(mr.x)} ${-R1(mr.y)})`, ringW = (r0, sd, a) => sm(Array.from({ length: 24 }, (_, i) => { const [c, q] = nm(i / 24 * TAU), rr = r0 * (1 + a * Math.sin(i * 2.3 + sd + t * 0.7)); return [X + c * rr * 0.97, Y + q * rr]; }), true);
  s += `<g transform="translate(${X} ${Y}) scale(${zoom.toFixed(4)}) translate(${-X} ${-Y})"><clipPath id="${id}"><circle cx="${X}" cy="${Y}" r="${R}"/></clipPath><circle cx="${X}" cy="${Y}" r="${R}" fill="${M.eye}"/><g clip-path="url(#${id})">`;
  if (o.mirror) { s += `<g transform="${swim}"${dk > 0 ? ` opacity="${R1((1 - dk) * 100) / 100}"` : ""}>${o.mirror}</g>`; }
  // the ball turns away at its edge: three hard steps into black; slow bows of water light on it
  const big = `M${X - 600} ${Y - 600}h1200v1200h-1200z`; s += `<g fill="${M.eye}" fill-rule="evenodd"><path d="${big}${ringW(R * 0.95, 1, 0.006)}" opacity=".6"/><path d="${big}${ringW(R * 0.87, 3, 0.01)}" opacity=".5"/><path d="${big}${ringW(R * 0.78, 5, 0.014)}" opacity=".32"/></g>`;
  let bows = ""; for (let i = 0; i < 4; i++) { const a0 = 28 + i * 9 + 5 * Math.sin(t * 0.8 + i), a1 = a0 + 60 - i * 9, rr = R * (0.95 - i * 0.055); bows += taperLine(Array.from({ length: 7 }, (_, j) => { const [c, q] = nm(lerp(a0, a1, j / 6) * D); return [X + c * rr + 3 * Math.sin(j * 2 + t * 2), Y + q * rr]; }), 11 - i * 2.2, { col: mix(rim.col, "#030506", 0.25 + i * 0.17), a: 0.5, b: 0.5 }); } s += bows;
  // the one hard light, a window of wet cold light high on the ball
  const lx = X - R * 0.52 + 26 * (o.look?.[0] ?? 0), ly = Y - R * 0.62 + 26 * (o.look?.[1] ?? 0); s += pth(rel([[lx - 44, ly - 28], [lx + 30, ly - 62], [lx + 52, ly - 6], [lx - 24, ly + 40]], 1), "#fbfdf6") + pth(rel([[lx - 62, ly + 34], [lx - 38, ly + 50], [lx - 60, ly + 84], [lx - 76, ly + 70]], 1), "#fbfdf6", ` opacity=".8"`);
  if (dk > 0) s += `<circle cx="${X}" cy="${Y}" r="${R}" fill="#010203" opacity="${R1(dk * 100) / 100}"/>`;
  s += `</g><path d="${ringW(R, 0, 0)}" fill="none" stroke="#010203" stroke-width="14"/></g>`;
  // wet edge of the pit
  s += taperLine(Array.from({ length: 12 }, (_, i) => { const [c, q] = nm(lerp(20, 112, i / 11) * D), rr = R * 1.075; return [X + c * rr, Y + q * rr]; }), 13, { col: rim.col, a: 0.3, b: 0.4 }) + taperLine(Array.from({ length: 6 }, (_, i) => { const [c, q] = nm(lerp(150, 176, i / 5) * D), rr = R * 1.07; return [X + c * rr, Y + q * rr]; }), 8, { col: mix(rim.col, M.plateL, 0.5), a: 0.5, b: 0.5 });
  // ---- the brow: one heavy slab, low in front, cut by the old wound
  const [bx, by] = shv(50), brow = [[-70, 900], [30, 760], [170, 700], [330, 660], [520, 640], [720, 640], [900, 676], [1010, 720], [1150, 640], [1150, 330], [960, 250], [700, 210], [420, 250], [170, 400], [-70, 600]];
  s += pth(sm([[-70, 960], [40, 815], [190, 745], [350, 706], [540, 686], [740, 690], [900, 722], [1010, 780], [1150, 720], [1150, 640], [540, 560], [-70, 800]].map(([a, b]) => [a + bx, b + by]), true), "#020405");
  s += plate(brow, 3, { cracks: 5, e: 22, amp: 9 });
  const wound = [[700, 200], [660, 320], [640, 430], [596, 540], [580, 652]], wd = [6, 24, 31, 22, 8]; s += `<path d="${sm([...wound.map(([a, b], i) => [a - wd[i] + bx, b + by]), ...wound.map(([a, b], i) => [a + wd[i] + bx, b + by + 6]).reverse()], true)}" fill="${M.scar}" stroke="${EG.INK}" stroke-width="7"/>` + wound.slice(0, 4).map(([a, b], i) => [0.2, 0.65].map((u) => { const p = l2([a, b], wound[i + 1], u), w = lerp(wd[i], wd[i + 1], u) + 17; return taperLine([[p[0] - w + bx, p[1] - 9 + by], [p[0] + bx, p[1] + 2 + by], [p[0] + w + bx, p[1] - 6 + by]], 7, { col: M.scarD, a: 0.5, b: 0.5 }); }).join("")).join("");
  // half of it in black, wet rim on the far side
  s += pth(`M1080 -20L770 -20L830 160L800 330L905 470L880 600L985 700L1000 870L1024 1040L990 1230L930 1390L850 1480L880 1600L800 1700L850 1940L1100 1940V-20z`, "#04080a", ` opacity=".58"`) + pth(`M1080 300L985 420L1040 560L1012 700L1050 900L1035 1130L1064 1290L1000 1500L1040 1700L990 1940H1100V300z`, "#020405", ` opacity=".6"`);
  // barnacles, a rusted hook with its line, net, weed, water that runs over the plates
  const bn = (cx, cy, m, sd, sc = 1) => { let g = ""; for (let i = 0; i < m; i++) { const a = i * 2.4 + sd, r = 30 * sc * Math.sqrt(i) * 1.5, rr = (20 + 17 * hash(sd + i * 3)) * sc * (i ? 1 : 1.35), px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r * 0.85; g += barn((dz, da, h) => [px + dz, py + da * 0.88 - h * 0.1, 1], rr, sd * 7 + i, 300, 1, L2); let rib = ""; for (let j = 0; j < 7; j++) { const [c, q] = nm(j / 7 * TAU + 0.3); rib += `M${R1(px + c * rr * 0.55)} ${R1(py + q * rr * 0.5)}L${R1(px + c * rr * 0.9)} ${R1(py + q * rr * 0.8)}`; } g += strk(rib, M.shellD, 2.5); } return g; };
  s += bn(150, 540, 9, 3) + bn(905, 1520, 10, 5, 1.05) + bn(1010, 330, 6, 8, 0.9) + bn(70, 1290, 6, 11, 0.8);
  const sw = (i, a = 1) => a * Math.sin(t * 1.1 + i), weed = [[232, 470, 330], [250, 480, 210], [268, 474, 270], [990, 742, 380], [1006, 748, 260], [50, 1395, 300], [66, 1400, 220]]; weed.forEach(([a, b, l], i) => { s += taperLine([[a, b], [a + sw(i, 8) + 4, b + l * 0.3], [a - 12 + sw(i + 0.5, 16), b + l * 0.66], [a + 8 + sw(i + 1, 26), b + l]], 21, { col: i % 2 ? M.weed : M.weedD, a: 0.1, b: 0.7 }); });
  const hk = "M0 0L8 118Q18 190 76 180Q136 166 122 92L90 118"; s += `<g transform="translate(845 268) rotate(${R1(16 + sw(2, 1.2))})">${strk(hk, EG.INK, 40)}${strk(hk, M.iron, 23)}${strk("M-3 8L5 110", M.ironL, 7)}<path d="M-26 -4Q0 -30 26 0Q10 16 -20 14z" fill="${mix(M.scD, M.amberDD, 0.35)}" stroke="${EG.INK}" stroke-width="6"/></g>`;
  let net = ""; const np = (i, j) => [40 + i * 74 + 12 * Math.sin(j * 1.9 + i), -30 + j * 72 + 16 * Math.sin(i * 1.3) + (j > 3 ? sw(i, 3) : 0)]; for (let i = 0; i < 6; i++) for (let j = 0; j < 6 - Math.floor(i * 0.7); j++) { if (hash(i * 7.7 + j * 3.1) > 0.14) net += rel([np(i, j), np(i + 1, j + 1)], 1, false); if (i && hash(i * 5.7 + j * 4.1) > 0.14) net += rel([np(i, j), np(i - 1, j + 1)], 1, false); } net += rel([np(1, 5), [130, 470], [146 + sw(3, 8), 560]], 1, false) + rel([np(3, 4), [276, 400], [262 + sw(1, 8), 500]], 1, false); s += strk(net, EG.INK, 13) + strk(net, M.net, 6.5);
  let wt = "", dr = ""; [[120, 905, 420], [262, 742, 120], [410, 700, 90], [604, 690, 140], [702, 694, 80], [838, 712, 160], [960, 760, 330], [330, 1470, 330], [560, 1480, 420], [745, 1462, 260]].forEach(([a, b, l], i) => { const ll = l * (0.85 + 0.15 * Math.sin(t * 1.7 + i)), jx = fl * 5 * Math.sin(TAU * 11 * t + i); wt += `M${a} ${b}q${R1(5 + jx)} ${R1(ll * 0.5)} ${R1(jx)} ${R1(ll)}`; const f = (t * (0.5 + 0.3 * hash(i)) + hash(i * 3.1)) % 1, yy = b + ll * f, z = 9; dr += `M${R1(a + 2)} ${R1(yy - z * 2.4)}q${z} ${z * 2} 0 ${z * 3.2}q${-z} ${-z * 1.3} 0 ${-z * 3.2}z`; }); s += strk(wt, mix(M.glint, "#ffffff", 0.35), 5, ` opacity=".7"`) + pth(dr, "#ffffff", ` opacity=".85"`);
  if (dk > 0) s += `<rect width="1080" height="1920" fill="#000000" opacity="${R1(dk * dk * 100) / 100}"/>`;
  return { back: s, front: "", svg: s, at: { eye: [X, Y], hand: [X + R * 0.78, Y + R * 0.72] } };
}
