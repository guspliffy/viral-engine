// Come tomorrow (Nale Ba): THE PROPS: red umbrella, ribbon, work bag, chalk. I1 (Opus 5.6), 23 Dec 2026. Colours = legend-nb-look.mjs.
// ============================== USAGE ==============================
//   import * as NX from "./legend-nb-props.mjs";   after NB.resetIds() + NB.mood(). Screen px, k = px per hh of the person who holds it. ang / roll clockwise degrees.
//   umbrella({ x, y, k, ang = 0, open = 1, view = "front", wet = 0, wind = 0, t = 0 })  (x, y) = THE GRIP (the middle of the crook handle, where the fist closes)
//        view "front"  the canopy above the person, we look a little up under its near edge: canopy, inside with ribs, shaft, handle        (26: Mom / the witch under it)
//             "behind" the outside of the canopy toward us, tilted over a shoulder; shaft only below it                                       (19: walking away)
//             "side"   canopy in profile, shaft at a slant                                                                                     (19: turned round)
//             "lying"  open, on its side on the ground, handle up right as in key-i7: (x, y) = where the RIM touches the ground               (27: on the wet step)
//        open 0..1 (0 = furled, 1 = open), wet 0..1 (drops at the rib tips + sheen), wind -1..1 bends the canopy
//        -> { back, svg, front, at: { grip, top, rimL, rimR, tips: [[x, y] x n] } }   draw back (canopy + inside, BEHIND the head), the person, svg (shaft + handle), the hand, front (near edge, usually empty)
//   ribbon({ wrists: [[x, y, r], [x, y, r]], k, pull = 1, t })  red satin: a loop round each wrist, the knot and bow between them, ends hang (12B). pull 0..1 = the loops close -> { back (behind the wrists), front, at: { knot, end1, end2 } }
//   ribbonEmpty({ x, y, k, w = 1, ang = 0, seed })                the ribbon on the bed with its loop still round and empty (13A) -> { svg, at: { loop, knot } }
//   bag({ x, y, k, swing = 0, strap: [x, y] })                     Mom's cloth work bag; (x, y) = middle of its mouth, strap = the shoulder point -> { back (strap behind), svg, at }
//   chalk({ x, y, k, ang = 0, len = 0.34, dust = 0, t = 0, seed })                a short thick stick, worn end = (x, y) = the point that writes, the hand holds it at at.hold -> { svg, at: { tip, hold } }
//   shadowUnder(x, y, w, a = 0.4, h = 0.16)   hard-edged contact shadow with a softer rim: every foot, pot and thing on the floor -> svg
import * as NB from "./legend-nb-look.mjs";
const { M, E, hash, mix, clamp, lerp, INK } = NB;
export const r1 = (v) => Math.round(v * 10) / 10;
const D = Math.PI / 180, j = (s, a = 1) => (hash(s) * 2 - 1) * a, pt = (p) => `${r1(p[0])},${r1(p[1])}`;
export const fill = (d, c, a = 1) => (d && a > 0.004 ? `<path d="${d}" fill="${c}"${a < 1 ? ` opacity="${Math.round(a * 100) / 100}"` : ""}/>` : "");
export const line = (d, c, w, a = 1) => (d && a > 0.004 ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${r1(w)}" stroke-linecap="round" stroke-linejoin="round"${a < 1 ? ` opacity="${Math.round(a * 100) / 100}"` : ""}/>` : "");
export const clipTo = (d, s) => { if (!d || !s) return ""; const id = NB.uid("c"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${s}</g>`; };
export const poly = (p, close = true) => { let x = r1(p[0][0]), y = r1(p[0][1]), d = `M${x},${y}l`; for (let i = 1; i < p.length; i++) { const a = r1(p[i][0]), b = r1(p[i][1]); d += `${i > 1 ? " " : ""}${r1(a - x)},${r1(b - y)}`; x = a; y = b; } return d + (close ? "z" : ""); };
export const smooth = (p, close = true, ten = 0.5) => {      // Catmull-Rom as relative curves, one decimal
  const N = p.length; if (N < 3) return poly(p, close); const P = (i) => (close ? p[(i + N) % N] : p[Math.max(0, Math.min(N - 1, i))]), k = ten / 3; let x = r1(p[0][0]), y = r1(p[0][1]), d = `M${x},${y}c`; const last = close ? N : N - 1;
  for (let i = 0; i < last; i++) { const a = P(i - 1), b = P(i), c = P(i + 1), e = P(i + 2), q = [b[0] + (c[0] - a[0]) * k, b[1] + (c[1] - a[1]) * k, c[0] - (e[0] - b[0]) * k, c[1] - (e[1] - b[1]) * k, c[0], c[1]]; d += (i ? " " : "") + q.map((v, n) => r1(v - (n % 2 ? y : x))).join(","); x = r1(c[0]); y = r1(c[1]); } return d + (close ? "z" : ""); };
// ink that swells and thins: one path + a dashed thicker copy
export const inkLine = (d, w, seed = 1, col = INK) => { if (!d) return ""; const id = NB.uid("i"), da = Array.from({ length: 6 }, (_, i) => r1(w * (6 + 22 * hash(seed * 7 + i)))).join(" "); return `<g fill="none" stroke="${col}" stroke-linejoin="round" stroke-linecap="round"><path id="${id}" d="${d}" stroke-width="${r1(w)}"/><use href="#${id}" stroke-width="${r1(w * 1.5)}" stroke-dasharray="${da}"/></g>`; };
export const inkW = (k) => clamp(k * 0.026, 3.5, 10);
export function shadowUnder(x, y, w, a = 0.4, h = 0.16) {
  const P = (q) => Array.from({ length: 14 }, (_, i) => { const an = i / 14 * Math.PI * 2, r = 1 + j(i + w * 0.01, 0.07); return [x + Math.cos(an) * w * 0.5 * q * r, y + Math.sin(an) * w * h * q * r]; });
  return fill(smooth(P(1.18)), "#2a1430", a * 0.45) + fill(smooth(P(0.94)), "#20102c", a);
}
// ---------------------------------------------------------------- umbrella
export function umbrella(o = {}) {
  const { x = 540, y = 1000, k = 200, ang = 0, view = "front", t = 0 } = o, open = clamp(o.open ?? 1), wet = clamp(o.wet ?? 0), wind = clamp(o.wind ?? 0, -1, 1), c = Math.cos(ang * D), s = Math.sin(ang * D), w = inkW(k);
  const G = (p) => [x + p[0] * k * c - p[1] * k * s, y + p[0] * k * s + p[1] * k * c], P = (p) => pt(G(p)), S = (a) => smooth(a.map(G)), lyn = view === "lying";
  // local units hh: grip (0,0), shaft up to (0,-L)
  const L = 3.3, R = lerp(0.2, 2.25, open ** 0.8), Hc = lerp(2.0, 1.0, open), top = -L - 0.1;
  const handle = (at0 = [0, 0]) => { const h = (q) => [at0[0] + q[0], at0[1] + q[1]], C = [[0, -0.55], [0, 0.32], [0.03, 0.5], [0.16, 0.62], [0.32, 0.58], [0.38, 0.42]], d = "M" + P(h(C[0])) + "L" + P(h(C[1])) + "C" + P(h([0, 0.6])) + " " + P(h([0.36, 0.72])) + " " + P(h([0.38, 0.4]));
    return line(d, INK, k * 0.135 + 2 * w * 0.8) + line(d, M.bar, k * 0.135) + line("M" + P(h([-0.03, -0.5])) + "L" + P(h([-0.03, 0.3])), M.barL, k * 0.035, 0.9) + line("M" + P(h([-0.07, -0.55])) + "L" + P(h([0.07, -0.55])), M.brass, k * 0.06); };
  const shaft = (y0, y1) => line("M" + P([0, y0]) + "L" + P([0, y1]), INK, k * 0.05 + 2 * w * 0.7) + line("M" + P([0, y0]) + "L" + P([0, y1]), M.umbRib, k * 0.05) + line("M" + P([-0.012, y0]) + "L" + P([-0.012, y1]), "#b8a8b8", k * 0.012, 0.8);
  const n = 8; let back = "", svg = "", front = ""; let tips = [];
  if (view === "lying") {
    // seen half into its hollow: an ellipse mouth leaning on the ground, the hump behind it; the shaft comes out toward up-right
    const cx = 0, cy = -1.0, A = -24 * D, rx = 1.28, ry = 1.0, e = (a, q = 1) => { const u = Math.cos(a) * rx * q, v = Math.sin(a) * ry * q; return [cx + u * Math.cos(A) - v * Math.sin(A), cy + u * Math.sin(A) + v * Math.cos(A)]; };
    tips = Array.from({ length: n }, (_, i) => e((i + 0.35) / n * Math.PI * 2)); const hub = [cx - 0.42, cy + 0.34], hump = [cx - 1.5, cy + 0.36];
    let rim = "M" + P(tips[0]); for (let i = 0; i < n; i++) { const a = tips[i], b = tips[(i + 1) % n], m = [(a[0] + b[0]) / 2 * 0.86 + cx * 0.14, (a[1] + b[1]) / 2 * 0.86 + cy * 0.14]; rim += `Q${P(m)} ${P(b)}`; } rim += "Z";
    const up_ = tips.reduce((a, b) => (b[1] < a[1] ? b : a)), lo_ = tips.reduce((a, b) => (b[1] > a[1] ? b : a)), le_ = tips.reduce((a, b) => (b[0] < a[0] ? b : a)); void le_; const outer = S([up_, [lerp(up_[0], hump[0], 0.42), lerp(up_[1], hump[1], 0.2)], [lerp(up_[0], hump[0], 0.82), lerp(up_[1], hump[1], 0.62)], hump, [lerp(lo_[0], hump[0], 0.78), lerp(lo_[1], hump[1], 0.55)], [lerp(lo_[0], hump[0], 0.35), lerp(lo_[1], hump[1], 0.1)], lo_, [cx, cy]]);
    back += shadowUnder(...G([cx - 0.15, 0.02]), k * 2.6, 0.5, 0.09) + fill(outer, M.umb) + clipTo(outer, fill(S([[-2, 0.1], [-1.2, cy + 0.5], [0, cy + 0.5], [1, 0.4], [-1, 0.6]]), M.umbD)) + inkLine(outer, w, 3);
    back += fill(rim, M.umbD) + clipTo(rim, tips.map((p, i) => i % 2 ? fill(poly([hub, p, tips[(i + 1) % n]].map(G)), mix(M.umbD, INK, 0.25)) : fill(poly([hub, p, tips[(i + 1) % n]].map(G)), mix(M.umbD, M.umb, 0.4))).join("")) + tips.map((p) => line("M" + P(hub) + "Q" + P([(hub[0] + p[0]) / 2 - 0.08, (hub[1] + p[1]) / 2]) + " " + P(p), M.umbRib, k * 0.028)).join("") + inkLine(rim, w, 5);
    const h0 = hub, h1 = [cx + 0.95, cy - 1.0], C = `M${P(h0)}L${P(h1)}`, H = `M${P([h1[0] - 0.2, h1[1] + 0.21])}L${P(h1)}C${P([h1[0] + 0.2, h1[1] - 0.24])} ${P([h1[0] + 0.52, h1[1] - 0.08])} ${P([h1[0] + 0.36, h1[1] + 0.2])}`;
    svg += line(C, INK, k * 0.05 + 1.4 * w) + line(C, "#8a7888", k * 0.05) + tips.map((p, i) => i % 2 ? "" : line("M" + P([lerp(h0[0], h1[0], 0.35), lerp(h0[1], h1[1], 0.35)]) + "L" + P([lerp(hub[0], p[0], 0.5), lerp(hub[1], p[1], 0.5)]), M.umbRib, k * 0.02)).join("") + line(H, INK, k * 0.12 + 1.6 * w) + line(H, M.bar, k * 0.12) + line(H, M.barL, k * 0.03, 0.8);
    if (wet) back += tips.map((p, i) => line("M" + P([p[0] - 0.03, p[1] + 0.02]) + "l0," + r1(k * 0.12), E.tear, k * 0.03, 0.7 * wet * hash(i + 3))).join("");
    return { back: back + svg, svg: "", front: "", at: { grip: G(h1), top: G(hump), rimL: G(tips[4]), rimR: G(tips[0]), tips: tips.map(G) } };
  }
  const beh = view === "behind", side = view === "side", sq = beh ? 0.34 : side ? 0.16 : 0.2, yc = top + Hc;                // the mouth ellipse: centre (0, yc), radii R, R * sq
  const rimP = (a) => [Math.cos(a) * R + wind * 0.1 * Math.sin(a), yc + Math.sin(a) * R * sq + Math.abs(Math.cos(a)) ** 3 * 0.08], N = n;
  const front_ = Array.from({ length: N / 2 + 1 }, (_, i) => rimP(Math.PI - i / (N / 2) * Math.PI)), rear = Array.from({ length: N / 2 + 1 }, (_, i) => rimP(Math.PI + i / (N / 2) * Math.PI));
  const scal = (p, up) => { let d = ""; for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i]; d += `Q${P([(a[0] + b[0]) / 2 * 0.99, (a[1] + b[1]) / 2 - up])} ${P(b)}`; } return d; };
  const ap = [wind * 0.12, top], dome = (q) => `C${P([q * R * 0.98, yc - Hc * 0.62])} ${P([q * R * 0.5 + ap[0], top + 0.02])} ${P(ap)}`, domeB = (q, e) => `C${P([q * R * 0.5 + ap[0], top + 0.02])} ${P([q * R * 0.98, yc - Hc * 0.62])} ${P(e)}`;
  const e0 = rimP(Math.PI), e1 = rimP(0); tips = front_;
  const lower = beh || side ? front_ : front_; const inside = `M${P(e0)}${scal(front_, 0.1)}${scal(rear.slice().reverse(), -0.02)}Z`;
  const cap = `M${P(e0)}${dome(-1)}${domeB(1, e1)}${beh || side ? scal(lower.slice().reverse(), 0.1) : scal(rear.slice().reverse(), 0.04)}Z`;
  let ribs = "", pan = ""; const base = beh || side ? lower : rear;
  for (let i = 0; i < base.length - 1; i++) { const a = base[i], b = base[i + 1], q0 = a[0] / R, q1 = b[0] / R; const seg = (q, e) => `C${P([q * R * 0.98, lerp(yc, e[1], 0.5) - Hc * 0.62])} ${P([q * R * 0.5 + ap[0], top + 0.03])} ${P(ap)}`; if (i) ribs += `M${P(a)}${seg(q0, a)}`; const d = `M${P(a)}${seg(q0, a)}` + `C${P([q1 * R * 0.5 + ap[0], top + 0.03])} ${P([q1 * R * 0.98, lerp(yc, b[1], 0.5) - Hc * 0.62])} ${P(b)}Z`; pan += fill(d, i === 0 ? M.umbL : i === base.length - 2 ? M.umbD : i % 2 ? M.umb : mix(M.umb, M.umbD, 0.28), i === 0 ? 0.75 : 1); }
  const sheen = line(`M${P([-R * 0.72, yc - Hc * 0.42])}Q${P([-R * 0.55, yc - Hc * 0.8])} ${P([-R * 0.2, top + 0.14])}`, mix(M.umbL, "#ffffff", 0.35), k * 0.07, 0.75) + line(`M${P([R * 0.2, yc - Hc * 0.5])}L${P([R * 0.26, yc - 0.12])}M${P([R * 0.52, yc - Hc * 0.4])}L${P([R * 0.6, yc - 0.12])}`, M.umbD, k * 0.03, 0.7);
  const spike = line(`M${P(ap)}L${P([ap[0], top - 0.2])}`, INK, k * 0.06 + w) + line(`M${P(ap)}L${P([ap[0], top - 0.18])}`, M.umbRib, k * 0.05);
  const pa = [[R * 0.3, yc - Hc * 0.42], [R * 0.46, yc - Hc * 0.4], [R * 0.47, yc - Hc * 0.2], [R * 0.31, yc - Hc * 0.2]], patch = open > 0.6 ? fill(poly(pa.map(G)), mix(M.umbD, M.umb, 0.25)) + line(poly(pa.map(G)), mix(M.umbD, INK, 0.4), w * 0.4) + `<g stroke-dasharray="${r1(k * 0.035)} ${r1(k * 0.03)}">${line(poly(pa.map(([a, b]) => G([lerp(R * 0.385, a, 1.16), lerp(yc - Hc * 0.305, b, 1.16)]))), M.umbL, w * 0.4)}</g>` : "", hem = line(`M${P([e0[0] * 0.985, e0[1] - 0.05])}${scal((beh || side ? lower : front_).map(([a, b]) => [a * 0.985, b - 0.07]), 0.1)}`, M.umbD, k * 0.022, beh || side ? 0.9 : 0);
  const capS = spike + fill(cap, M.umb) + clipTo(cap, pan + sheen + patch + hem) + line(ribs, mix(M.umbD, INK, 0.45), w * 0.55, 0.9) + inkLine(cap, w, 7);
  if (open < 0.12) { const d = S([[0, top], [0.13, top + 0.5], [0.19, -1.4], [0.1, -0.62], [-0.1, -0.62], [-0.19, -1.4], [-0.13, top + 0.5]]); svg = spike + fill(d, M.umb) + clipTo(d, fill(S([[0.05, top], [0.3, top], [0.3, -0.5], [0.02, -0.5]]), M.umbD) + line(`M${P([-0.06, top + 0.3])}L${P([-0.08, -0.8])}`, M.umbL, k * 0.03)) + line(`M${P([-0.18, -1.3])}L${P([0.18, -1.2])}`, M.umbD, k * 0.08) + inkLine(d, w, 3) + handle(); return { back: "", svg, front, at: { grip: [x, y], top: G([0, top]), rimL: G([-0.19, -1.4]), rimR: G([0.19, -1.4]), tips: [] } }; }
  if (beh || side) { back = ""; svg = shaft(yc - 0.1, -0.4) + handle(); front = ""; back = side ? fill(inside, mix(M.umbD, INK, 0.3)) + inkLine(inside, w * 0.8, 9) + capS : capS; if (beh) { front = capS; back = ""; } }
  else { const cen = [ap[0] * 0.5, yc - 0.32], ir = rear.concat(front_).map((p, i) => line(`M${P(cen)}Q${P([p[0] * 0.55, lerp(cen[1], p[1], 0.35) - 0.05])} ${P(p)}`, i < rear.length ? M.umbRib : mix(M.umbRib, INK, 0.4), k * 0.034)).join(""), st = [0, 1, 2, 3, 4].map((i) => { const p = front_[i]; return line(`M${P([0, yc + 0.32])}L${P([p[0] * 0.5, lerp(yc - 0.2, p[1], 0.55)])}`, "#7a6a78", k * 0.02); }).join("");
    back = capS + fill(inside, mix(M.umbD, INK, 0.2)) + clipTo(inside, front_.slice(0, -1).map((p, i) => (i % 2 ? "" : fill(poly([cen, p, front_[i + 1]].map(G)), mix(M.umbD, M.umb, 0.3)))).join("") + ir) + st + inkLine(inside, w * 0.9, 9); svg = shaft(yc + 0.02, -0.4) + handle(); }
  if (wet) { let d = ""; tips.forEach((p, i) => { const u = (t * (0.8 + 0.3 * hash(i)) + hash(i + 9)) % 1, q = G(p); d += `M${r1(q[0])},${r1(q[1] + k * 0.04)}l0,${r1(k * 0.05)}`; if (u > 0.4) { const f = (u - 0.4) * k * 2.4; d += `M${r1(q[0])},${r1(q[1] + f)}l0,${r1(k * 0.12)}`; } }); const s2 = line(d, E.tear, k * 0.035, 0.8 * wet); if (beh) front += s2; else back += s2; }
  return { back, svg, front, at: { grip: [x, y], top: G([ap[0], top]), rimL: G(e0), rimR: G(e1), tips: tips.map(G) } };
}
// ---------------------------------------------------------------- ribbon (satin: two tones, a hard light stroke along it, twist where it turns)
function satin(p, w0, k, seed = 1) {
  // a flat band that turns over now and then: resample, width goes narrow at a turn, the back side is the dark red
  const L = [0]; for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const len = L[L.length - 1] || 1, N = Math.max(6, Math.round(len / (w0 * 0.55))), Q = Array.from({ length: N + 1 }, (_, i) => { const d = len * i / N; let n = 1; while (n < p.length - 1 && L[n] < d) n++; const u = clamp((d - L[n - 1]) / (L[n] - L[n - 1] || 1)); return [lerp(p[n - 1][0], p[n][0], u), lerp(p[n - 1][1], p[n][1], u)]; });
  const ph = seed * 1.3, tw = (i) => Math.cos(ph + (len * i / N) / (w0 * 4.4)), wd = (i) => w0 * (0.36 + 0.64 * Math.abs(tw(i)) ** 0.7), nn = Q.map((q, i) => { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(N, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }), off = (i, v) => [Q[i][0] + nn[i][0] * wd(i) * v, Q[i][1] + nn[i][1] * wd(i) * v];
  const all = Q.map((_, i) => i), d = smooth([...all.map((i) => off(i, 0.5)), ...all.map((i) => off(N - i, -0.5))], true, 0.45); let bk = "", li = ""; for (let i = 0; i < N; i++) { if (tw(i + 0.5) < 0) bk += poly([off(i, 0.5), off(i + 1, 0.5), off(i + 1, -0.5), off(i, -0.5)]); else if (tw(i + 0.5) > 0.45) li += poly([off(i, -0.12), off(i + 1, -0.12)], false); }
  const lo = smooth(all.map((i) => off(i, 0.4)), false); return line(d, INK, inkW(k) * 1.35) + fill(d, M.ribbon) + clipTo(d, fill(bk, M.ribbonD) + line(bk, M.ribbonD, 1.5) + line(lo, M.ribbonD, w0 * 0.2, 0.85) + line(li, mix(M.ribbon, "#ffd8c4", 0.62), w0 * 0.2));
}
function endOf(p, q, w, k) { const a = Math.atan2(q[1] - p[1], q[0] - p[0]), n = [-Math.sin(a), Math.cos(a)], f = [Math.cos(a), Math.sin(a)], P = (u, v) => [q[0] + f[0] * u + n[0] * v, q[1] + f[1] * u + n[1] * v], d = poly([P(-w * 0.3, -w * 0.5), P(w * 0.9, -w * 0.62), P(w * 0.45, 0), P(w * 0.9, w * 0.62), P(-w * 0.3, w * 0.5)]); return line(d, INK, inkW(k) * 1.5) + fill(d, M.ribbon) + fill(poly([P(-w * 0.3, 0), P(w * 0.45, 0), P(w * 0.9, w * 0.62), P(-w * 0.3, w * 0.5)]), M.ribbonD, 0.8); }
function bow(x, y, w, k, ang = 0, seed = 1) {
  const c = Math.cos(ang), s = Math.sin(ang), P = (u, v) => [x + (u * c - v * s) * w, y + (u * s + v * c) * w]; let o = "";
  for (const q of [-1, 1]) { const d = smooth([P(0, -0.18), P(q * 0.9, -0.85), P(q * 1.95, -0.7), P(q * 2.05, 0.12), P(q * 1.2, 0.5), P(0, 0.2)]), h = smooth([P(q * 0.7, -0.12), P(q * 1.3, -0.42), P(q * 1.72, -0.28), P(q * 1.6, 0.06), P(q * 1.1, 0.18)]); o += line(d, INK, inkW(k) * 1.5) + fill(d, M.ribbon) + fill(h, M.ribbonD) + line(smooth([P(q * 0.4, -0.45), P(q * 1.0, -0.72), P(q * 1.7, -0.6)], false), mix(M.ribbon, "#ffd0b8", 0.6), w * 0.13, 0.9); }
  const kn = smooth([P(-0.36, -0.34), P(0.3, -0.38), P(0.4, 0.28), P(-0.3, 0.36)]); return o + line(kn, INK, inkW(k) * 1.5) + fill(kn, M.ribbon) + line(poly([P(-0.1, -0.2), P(-0.05, 0.22)], false), M.ribbonD, w * 0.14);
}
export function ribbon(o = {}) {
  const { wrists = [[480, 1200, 40], [640, 1200, 34]], k = 300, t = 0 } = o, pull = clamp(o.pull ?? 1), [A, B] = wrists, w = k * 0.115, K = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 + k * 0.02 + (1 - pull) * k * 0.12], sl = 1 + (1 - pull) * 0.7; let back = "", front = "";
  for (const [i, W] of [A, B].entries()) { const [x, y, r] = W, dir = Math.sign(K[0] - x) || 1, e = (a) => [x + Math.cos(a) * r * 1.06 * sl * 0.62, y + Math.sin(a) * r * 1.12 * sl]; void i;
    const arc = (a0, a1) => Array.from({ length: 7 }, (_, q) => e(lerp(a0, a1, q / 6))); back += satin(arc(-Math.PI / 2, -Math.PI / 2 - dir * Math.PI), w, k, 3 + i); front += satin(arc(-Math.PI / 2, -Math.PI / 2 + dir * Math.PI), w, k, 5 + i); const s0 = e(dir > 0 ? 0 : Math.PI); front += satin([s0, [lerp(s0[0], K[0], 0.5), lerp(s0[1], K[1], 0.5) + (1 - pull) * k * 0.05], K], w, k, 7 + i); }
  const sw = Math.sin(t * 1.3) * k * 0.012, e1 = [K[0] - k * 0.16 + sw, K[1] + k * 0.36], e2 = [K[0] + k * 0.13 + sw * 1.4, K[1] + k * 0.43];
  front += satin([K, [K[0] - k * 0.03, K[1] + k * 0.17], e1], w * 0.9, k, 11) + endOf([K[0] - k * 0.03, K[1] + k * 0.17], e1, w * 0.9, k) + satin([K, [K[0] + k * 0.08, K[1] + k * 0.2], e2], w * 0.9, k, 12) + endOf([K[0] + k * 0.08, K[1] + k * 0.2], e2, w * 0.9, k) + bow(K[0], K[1], w * 0.95, k, 0.06);
  return { back, front, at: { knot: K, end1: e1, end2: e2 } };
}
export function ribbonEmpty(o = {}) {
  const { x = 700, y = 1400, k = 300, ang = 0, seed = 3 } = o, c = Math.cos(ang * D), s = Math.sin(ang * D), q = (o.w ?? 1) * k, P = (u, v) => [x + (u * c - v * s) * q, y + (u * s + v * c) * q], w = q * 0.115; void seed;
  const loop = Array.from({ length: 13 }, (_, i) => { const a = -0.35 + i / 12 * Math.PI * 1.92; return P(-0.52 + Math.cos(a) * 0.34, Math.sin(a) * 0.2 - 0.01); }), kn = P(-0.17, 0.02);
  const t1 = [kn, P(0.1, 0.1), P(0.34, 0.0), P(0.62, 0.09), P(0.86, 0.02)], t2 = [kn, P(0.02, -0.1), P(0.2, -0.17), P(0.42, -0.12)];
  const sh = (p) => line(smooth(p.map((a) => [a[0] + q * 0.015, a[1] + q * 0.05]), false), "#1c1030", w * 1.1, 0.4);
  return { svg: sh(loop) + sh(t1) + sh(t2) + satin(loop, w, k, 3) + satin(t1, w, k, 4) + endOf(t1[3], t1[4], w, k) + satin(t2, w, k, 5) + endOf(t2[2], t2[3], w, k) + bow(kn[0], kn[1], w * 0.8, k, (ang + 8) * D), at: { loop: P(-0.52, 0), knot: kn } };
}
// ---------------------------------------------------------------- Mom's cloth work bag
export function bag(o = {}) {
  const { x = 540, y = 1200, k = 200 } = o, sw = (o.swing ?? 0) * D, c = Math.cos(sw), s = Math.sin(sw), w = inkW(k), P = (u, v) => [x + (u * c - v * s) * k, y + (u * s + v * c) * k], pp = (a) => a.map(([u, v]) => P(u, v)), st = o.strap ?? [x - k * 0.1, y - k * 2.2];
  const body = smooth(pp([[-0.52, 0], [-0.62, 0.55], [-0.66, 1.08], [-0.4, 1.3], [0.1, 1.33], [0.52, 1.24], [0.64, 0.92], [0.58, 0.4], [0.5, 0.02], [0, 0.08]])), S = (p0) => `M${pt(p0)}Q${r1((p0[0] + st[0]) / 2 + k * 0.05)},${r1((p0[1] + st[1]) / 2)} ${pt(st)}`;
  const strap = (p0) => line(S(p0), INK, k * 0.11 + w * 1.5) + line(S(p0), M.bag, k * 0.11) + line(S(p0), M.bagD, k * 0.03, 0.7);
  const L = (a) => smooth(pp(a), false), inner = fill(smooth(pp([[0.12, 0], [0.7, 0], [0.75, 1.4], [-0.3, 1.45], [0.1, 0.95], [0.26, 0.5]])), M.bagD) + line(L([[-0.3, 0.12], [-0.36, 0.5], [-0.28, 0.86]]) + L([[0.02, 0.14], [-0.02, 0.44]]) + L([[0.3, 0.12], [0.36, 0.6]]), M.bagD, w * 0.7) + line(L([[-0.7, 0.98], [-0.2, 1.08], [0.3, 1.06], [0.7, 0.96]]), M.sariEdge, k * 0.055, 0.85) + line(L([[-0.7, 1.07], [-0.2, 1.17], [0.3, 1.15], [0.7, 1.05]]), M.bagD, k * 0.02) + fill(poly(pp([[-0.42, 0.4], [-0.1, 0.36], [-0.06, 0.66], [-0.38, 0.7]])), mix(M.bag, M.cloth3, 0.5)) + line(poly(pp([[-0.42, 0.4], [-0.1, 0.36], [-0.06, 0.66], [-0.38, 0.7]])), M.bagD, w * 0.5) + line(poly(pp([[-0.46, 0.45], [-0.38, 0.44]]), false) + poly(pp([[-0.12, 0.42], [-0.04, 0.4]]), false) + poly(pp([[-0.42, 0.62], [-0.34, 0.61]]), false), "#e8dcc0", w * 0.5);
  const mouth = smooth(pp([[-0.52, 0], [-0.1, -0.1], [0.5, 0.02], [0, 0.1]])), tif = smooth(pp([[-0.3, 0.02], [-0.28, -0.22], [0.12, -0.26], [0.16, 0.02]]));
  return { back: strap(P(0.42, 0.03)), svg: fill(mouth, mix(M.bagD, INK, 0.5)) + inkLine(mouth, w * 0.8) + fill(tif, M.tin) + line(L([[-0.27, -0.12], [0.13, -0.16]]), M.tinD, k * 0.05) + inkLine(tif, w * 0.7) + fill(body, M.bag) + clipTo(body, inner) + inkLine(body, w, 5) + strap(P(-0.42, 0.03)), at: { mouth: [x, y], bottom: P(0, 1.33), strap: st } };
}
export function chalk(o = {}) {
  const { x = 540, y = 900, k = 200, seed = 2, t = 0 } = o, a = (o.ang ?? 0) * D, len = (o.len ?? 0.34) * k, r = k * 0.055, c = Math.cos(a), s = Math.sin(a), P = (u, v) => [x + u * c - v * s, y + u * s + v * c], w = clamp(k * 0.016, 2.4, 6);
  const d = poly([P(0, -r * 0.5), P(r * 0.5, -r), P(len, -r * 0.94), P(len + r * 0.3, 0), P(len, r * 0.94), P(r * 0.9, r), P(0, r * 0.6)]); let du = "";
  if (o.dust) for (let i = 0; i < 16; i++) { const u = (t * (0.7 + 0.5 * hash(seed + i)) + hash(seed + i * 3)) % 1; du += `M${r1(x + j(seed + i * 7, k * 0.12) + j(i, 6) * u)},${r1(y + u * u * k * 0.9 + 4)}h.1`; }
  return { svg: line(d, INK, w * 2) + fill(d, M.chalk) + fill(poly([P(r * 0.6, r * 0.25), P(len, r * 0.3), P(len, r * 0.94), P(r * 0.9, r)]), M.chalkS) + fill(poly([P(0, -r * 0.5), P(r * 0.5, -r), P(r * 0.9, r), P(0, r * 0.6)]), "#ffffff") + line(du, E.dust, Math.max(2.5, k * 0.018), 0.85 * (o.dust ?? 0)), at: { tip: [x, y], hold: P(len * 0.62, 0) } };
}
