// What time is it?: THE ONE CLOCK. Every dial of the film (her watch, his watches, wall clock, church) is drawn here, with the time from BP.TIME (legend-bv-plan.mjs). Never draw a hand by hand.
// ============================== USAGE ==============================
//   import { clock, watch, hands } from "./legend-bv-clock.mjs";
//   clock(h, m, s, { x, y, r, kind, lit = 0..1, second = true, seed, rot = 0, squash = 1 }) -> svg       dial with hands; r = outer radius of the case in px
//       kind "hers" (big old man's watch: steel case, cream dial, thick black hands, twelve strokes, thin second hand) | "brass" | "steel" | "tiny" (ladies' watch) | "wall" (round kitchen clock, dark wooden ring) | "church" (big lit dial, no second hand)
//       s may be a fraction; the second hand JUMPS: it moves in the first 0.12 s of each second with a tiny overshoot. s = a number held still = a stopped watch. The top (0 / 60) is the full minute. rot (deg) turns the whole thing with the wrist.
//   watch(h, m, s, { x, y, r, kind = "hers", strap: "B" (Lena's brown) | "R" red | "K" black | "brass" | "steel", len (px of strap to each side, default 1.5 r), curl 0..1 (strap ends bend away round a wrist), rot, crown = 0..1 (little wheel pulled out), free = false (true: buckle ends hang loose), lit, seed }) -> svg
//       the strap runs along the local y axis (up and down) at rot 0; the crown is at the local right (3 o'clock).
//   hands(h, m, s) -> { h, m, s } angles in degrees from twelve, clockwise.
// Deterministic. Thick hands, no numbers but strokes, readable at r 60 px.
import * as BV from "./legend-bv-look.mjs";
const { n, hash, mix, clamp } = BV;
const rad = (a) => (a - 90) * Math.PI / 180;
const P = (x, y, r, a) => [x + r * Math.cos(rad(a)), y + r * Math.sin(rad(a))];
export function hands(h, m, s = 0) {
  const f = Math.floor(s), u = clamp((s - f) / 0.12), jump = Number.isInteger(s) ? f : f - 1 + (u < 1 ? u * u * (3 - 2 * u) * 1.06 : 1 + 0.06 * Math.max(0, 1 - (s - f - 0.12) / 0.08));
  return { h: ((h % 12) + m / 60) * 30, m: (m + (s >= 59.99 ? 0 : 0)) * 6, s: jump * 6 };
}
// a round that is hand-cut, not a compass circle
const round = (x, y, r, seed, amp = 0.012, sq = 1) => BV.smoothPath(Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2, q = r * (1 + (hash(seed * 7 + i) * 2 - 1) * amp); return { x: x + q * Math.cos(a), y: y + q * Math.sin(a) * sq }; }));
const KIND = {
  hers: { ring: ["steelD", "steel", "steelL"], dial: "face", w: 0.17, strokes: 12, sec: "red" },
  steel: { ring: ["steelD", "steel", "steelL"], dial: "face", w: 0.18, strokes: 12, sec: "hand" },
  brass: { ring: ["brassD", "brass", "brassL"], dial: "face", w: 0.18, strokes: 12, sec: "hand" },
  tiny: { ring: ["brassD", "brass", "brassL"], dial: "face", w: 0.24, strokes: 4, sec: "hand" },
  wall: { ring: ["woodD", "wood", "woodL"], dial: "face", w: 0.14, strokes: 12, sec: "red" },
  church: { ring: ["churchD", "churchL", "brassL"], dial: "dial", w: 0.12, strokes: 12, sec: null },
};
export function clock(h, m, s = 0, { x = 540, y = 960, r = 200, kind = "hers", lit = 0, second = true, seed = 3, rot = 0, squash = 1 } = {}) {
  const M = BV.M, k = KIND[kind], [d, c, l] = k.ring.map((q) => M[q]), lw = Math.max(1.6, r * 0.03), ri = r * (1 - k.w), a = hands(h, m, s);
  const dial = mix(M[k.dial], M.dialL, lit * 0.7), shade = mix(M.faceD, M.dial, kind === "church" ? 0.6 : lit * 0.8);
  let o = `<path d="${round(0, 0, r, seed)}" fill="${c}" stroke="${BV.INK}" stroke-width="${n(lw * 1.5)}"/>`;
  if (r > 26) o += `<path d="${round(-r * 0.035, -r * 0.045, r * 0.925, seed + 1)}" fill="${l}" opacity=".75"/><path d="${round(r * 0.03, r * 0.04, r * 0.93, seed + 2)}" fill="${d}" opacity=".85"/>`;
  o += `<path d="${round(0, 0, ri, seed + 3)}" fill="${dial}" stroke="${BV.INK}" stroke-width="${n(lw)}"/>`;
  if (r > 26) o += `<path d="${BV.smoothPath([...Array.from({ length: 9 }, (_, i) => { const [px, py] = P(0, 0, ri * 0.97, 200 + i * 20); return { x: px, y: py }; }), ...Array.from({ length: 7 }, (_, i) => { const [px, py] = P(ri * 0.1, ri * 0.13, ri * 0.93, 350 - i * 22); return { x: px, y: py }; })], true, 0.4)}" fill="${shade}" opacity=".7"/>`;
  for (let i = 0; i < 12; i++) { if (k.strokes === 4 && i % 3) continue; const big = i % 3 === 0, [x0, y0] = P(0, 0, ri * (big ? 0.7 : 0.79), i * 30 + (hash(seed + i) - 0.5) * 1.6), [x1, y1] = P(0, 0, ri * 0.91, i * 30); o += `<line x1="${n(x0)}" y1="${n(y0)}" x2="${n(x1)}" y2="${n(y1)}" stroke="${M.hand}" stroke-width="${n(r * (big ? 0.062 : 0.032))}" stroke-linecap="round"/>`; }
  const bar = (ang, len, w0, w1, tail, col) => { const g = [[-w0, tail], [-w0 * 0.92, 0], [-w1, -len * 0.93], [0, -len], [w1, -len * 0.93], [w0 * 0.92, 0], [w0, tail]].map(([px, py]) => `${n(px)},${n(py)}`).join(" "); return `<polygon points="${g}" fill="${col}" transform="rotate(${Math.round(ang * 100) / 100})" stroke="${col}" stroke-width="${n(r * 0.01)}" stroke-linejoin="round"/>`; };
  if (r > 60) o += `<g opacity=".22" transform="translate(${n(r * 0.02)} ${n(r * 0.03)})">${bar(a.h, ri * 0.52, r * 0.055, r * 0.04, r * 0.1, BV.INK)}${bar(a.m, ri * 0.8, r * 0.04, r * 0.026, r * 0.12, BV.INK)}</g>`;
  o += bar(a.h, ri * 0.52, r * 0.055, r * 0.04, r * 0.1, M.hand) + bar(a.m, ri * 0.8, r * 0.04, r * 0.026, r * 0.12, M.hand);
  if (second && k.sec) o += bar(a.s, ri * 0.86, Math.max(0.8, r * 0.014), Math.max(0.7, r * 0.009), r * 0.2, M[k.sec]);
  o += `<circle r="${n(r * 0.062)}" fill="${M.hand}"/><circle r="${n(r * 0.024)}" fill="${c}"/>`;
  if (r > 40 && kind !== "church") { const g = [P(0, 0, ri * 0.93, 292), P(0, 0, ri * 0.95, 318), P(0, 0, ri * 0.92, 340), P(0, 0, ri * 0.66, 326), P(0, 0, ri * 0.62, 304)].map(([px, py]) => ({ x: px, y: py })); o += `<path d="${BV.smoothPath(g)}" fill="${BV.E.white}" opacity=".5"/>`; }
  return `<g transform="translate(${n(x)} ${n(y)})${rot ? ` rotate(${n(rot)})` : ""}${squash !== 1 ? ` scale(1 ${n(squash * 100) / 100})` : ""}">${o}</g>`;
}
const STRAP = { B: ["strapBD", "strapB", "strapBL"], R: ["redD", "strapR", "redL"], K: ["ink", "strapK", "steelD"], brass: ["brassD", "brass", "brassL"], steel: ["steelD", "steel", "steelL"] };
export function watch(h, m, s = 0, { x = 540, y = 960, r = 200, kind = "hers", strap = "B", len = null, curl = 0.4, rot = 0, crown = 0, free = false, lit = 0, seed = 3 } = {}) {
  const M = BV.M, [d, c, l] = STRAP[strap].map((q) => M[q]), L = len ?? r * 1.5, w = r * (kind === "tiny" ? 0.42 : 0.62), lw = Math.max(1.6, r * 0.03), metal = strap === "brass" || strap === "steel"; let o = "";
  for (const sg of [-1, 1]) {
    const y0 = sg * r * 0.8, y1 = sg * (r * 0.8 + L), e = w * (1 - 0.42 * curl), md = (y0 + y1) / 2;
    const pts = [{ x: -w, y: y0 }, { x: -w * 0.97, y: md }, { x: -e, y: y1 }, { x: 0, y: y1 + sg * r * 0.09 * (free ? 2 : curl) }, { x: e, y: y1 }, { x: w * 0.97, y: md }, { x: w, y: y0 }], D = BV.smoothPath(pts, true, 0.32);
    o += `<path d="${D}" fill="${c}" stroke="${BV.INK}" stroke-width="${n(lw * 1.4)}" stroke-linejoin="round"/>`;
    if (r > 16) o += `<path d="${BV.smoothPath([{ x: w * 0.3, y: y0 }, { x: w * 0.94, y: y0 }, { x: w * 0.9, y: md }, { x: e * 0.94, y: y1 }, { x: e * 0.35, y: y1 }, { x: w * 0.42, y: md }], true, 0.3)}" fill="${d}" opacity=".62"/><path d="${BV.smoothPath([{ x: -w * 0.86, y: y0 }, { x: -w * 0.6, y: y0 }, { x: -w * 0.58, y: md }, { x: -e * 0.62, y: y1 }, { x: -e * 0.84, y: y1 }], true, 0.3)}" fill="${l}" opacity=".6"/>`;
    if (metal && r > 14) for (let i = 1; i < 6; i++) { const q = y0 + (y1 - y0) * i / 6; o += `<line x1="${n(-w * 0.94)}" x2="${n(w * 0.94)}" y1="${n(q)}" y2="${n(q)}" stroke="${BV.INK}" stroke-width="${n(lw)}"/>`; }
    if (!metal && r > 34) { for (const sx of [-1, 1]) o += `<path d="M${n(sx * w * 0.8)},${n(y0 + sg * r * 0.1)} Q${n(sx * w * 0.8)},${n(md)} ${n(sx * e * 0.78)},${n(y1)}" fill="none" stroke="${l}" stroke-width="${n(lw * 0.8)}" stroke-dasharray="${n(r * 0.07)} ${n(r * 0.06)}" opacity=".85"/>`; if (sg > 0) for (let i = 0; i < 4; i++) o += `<ellipse cx="0" cy="${n(y0 + (y1 - y0) * (0.4 + i * 0.16))}" rx="${n(r * 0.04)}" ry="${n(r * 0.05)}" fill="${BV.INK}"/>`; }
  }
  const cx = r * (1.0 + 0.2 * crown);
  if (kind !== "tiny" || r > 30) { if (crown > 0.02) o += `<rect x="${n(r * 0.9)}" y="${n(-r * 0.035)}" width="${n(cx - r * 0.86)}" height="${n(r * 0.07)}" fill="${M.steelD}" stroke="${BV.INK}" stroke-width="${n(lw * 0.6)}"/>`; o += `<rect x="${n(cx - r * 0.03)}" y="${n(-r * 0.13)}" width="${n(r * 0.17)}" height="${n(r * 0.26)}" rx="${n(r * 0.05)}" fill="${M.steel}" stroke="${BV.INK}" stroke-width="${n(lw)}"/>`; if (r > 50) for (let i = -1; i < 2; i++) o += `<line x1="${n(cx)}" x2="${n(cx + r * 0.11)}" y1="${n(i * r * 0.065)}" y2="${n(i * r * 0.065)}" stroke="${M.steelD}" stroke-width="${n(lw * 0.7)}"/>`; }
  o += clock(h, m, s, { x: 0, y: 0, r, kind, lit, seed });
  return `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(rot)})">${o}</g>`;
}
