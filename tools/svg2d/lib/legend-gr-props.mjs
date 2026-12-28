// The Green Ribbon: LARGE PROPS (Job P — shots 10, 13, 14, 16, 17, 18, 22).
// Pure deterministic SVG (no Math.random, no clock, no bitmaps); all ids via GR.uid().
// GREEN EXISTS ONLY ON RIBBON AND TIE (photo bouquet ribbon, ribbonLoose, ribbonTaut, threads).
// ============================== USAGE ==============================
//   import * as PR from "./legend-gr-props.mjs";
//   per frame: GR.resetIds(); GR.mood("tv") FIRST;
//
//   PR.scissors({ x = 540, y = 960, len = 550, rot = 0, open = 0.14, flip = false,
//                 light = null, blade = false, reflection = null })
//     Old black iron tailor's scissors, clear from 120 to 1900 px long (fewer inner lines when small).
//     x, y = rivet pivot (visual center); rot = degrees clockwise (0: tips left -X, thumb loop on top -Y;
//            -19 matches k6-carpet.jpg); flip: true mirrors X (tips right +X, thumb loop still on top, like k7-body.jpg).
//     open 0..1 opens blades round the rivet (0 closed, 0.24 k6, 1 wide open 44 deg).
//     light = { from: [px, py], col, a } or null (uses GR.moodRim()).
//     blade: true -> single horizontal blade strip 300 px high across full frame (-220..1300) at y,
//                    with reflection (SVG string or () => svg) clipped, darkened & stretched inside it (shot 13 B).
//     -> { back, front, svg, at: { rivet, handleA, handleB, handles, tipA, tipB, tips } }
//
//   PR.basketNear({ x = 540, y = 960, w = 900, t = 0 })
//     Wicker sewing basket seen from above, open hinged lid behind, red/cream/black thread reels,
//     crocheted lace, pins, and a dark gap where the scissors stand (NO bow, NO green).
//     Layer order: B.back -> scissors tucked into B.at.gap -> B.front (front woven lip & hanging lace).
//     -> { back, front, svg, at: { gap, rim, lid, reels } }
//
//   PR.photo({ x = 540, y = 960, w = 760, wipe = 0, hand = null, rot = 0 })
//     Carved baroque gold frame (w x 1.21 w) with warm faded wedding photo of laughing Jack (black suit,
//     open white collar, via legend-gr-jack2.mjs head) & Nell (red wavy hair, white flowers, veil, bare neck,
//     via legend-gr-nell.mjs nellHead), white flower bouquet (NO green leaves) with long emerald ribbon #1f6b45
//     & bow running down over the lower edge, slanted glass reflection, and dust layer cleared by wipe 0..1
//     along a curved thumb path.
//     -> { svg, at: { lowerEdge: { left, mid, right }, thumbPath, thumbAt, bow, ribbonEnd, corners } }
//
//   PR.ribbonLoose({ pts, w = 44, t = 0, ends = "notch" })
//     Turning emerald silk ribbon (#3da87e light, #0e4632 dark, thin ink edge) along any polyline pts.
//     -> { svg, at: { start, end, a, b, mid } }
//
//   PR.ribbonTaut({ a = [180, 960], b = [900, 960], w = 44, cut = 0, t = 0 })
//     Stretched green silk ribbon between a and b; cut 0..1 snaps both halves back and curls the ends.
//     -> { svg, at: { a, b, endA, endB, cutAt, tipA, tipB } }
//
//   PR.threads({ x = 540, y = 960, w = 900, torn = 0, t = 0 })
//     Macro close-up of Jack's green tie silk (TIE_PAL from legend-gr-jack-tie.mjs) with diagonal twill weave,
//     advancing steel blade edge, and single silk threads snapping progressively at torn .15, .3, .45, .6.
//     -> { svg, at: { bladeTip, bladeEdge, cutY, center, snaps } }
// ===================================================================
import * as GR from "./legend-gr-look.mjs";
import { head as jackHead } from "./legend-gr-jack2.mjs";
import { nellHead } from "./legend-gr-nell.mjs";
import { TIE_PAL } from "./legend-gr-jack-tie.mjs";

const { M, E, INK, mix, lerp, hash, clamp, sm, r1, curve, poly, fill, line, clip, swell, uid } = GR;
const D2R = Math.PI / 180;
const P = (x, y) => `${r1(x)},${r1(y)}`;
const opA = (a) => (a >= 0.995 ? "" : ` opacity="${Math.round(clamp(a) * 100) / 100}"`);
const rimCol = () => GR.moodRim();

function absPoly(pts, closed = true) {
  if (!pts.length) return "";
  let d = `M${P(pts[0][0], pts[0][1])}`;
  for (let i = 1; i < pts.length; i++) d += `L${P(pts[i][0], pts[i][1])}`;
  return closed ? d + "Z" : d;
}
function absCurve(pts, closed = true) {
  const N = pts.length;
  if (N < 3) return absPoly(pts, closed);
  const at = (i) => (closed ? pts[(i + N) % N] : pts[clamp(i, 0, N - 1)]);
  const T = (i) => { const a = at(i - 1), b = at(i + 1); return [(b[0] - a[0]) / 6, (b[1] - a[1]) / 6]; };
  let d = `M${P(pts[0][0], pts[0][1])}`;
  const end = closed ? N : N - 1;
  for (let i = 0; i < end; i++) {
    const q = at(i), p = at(i + 1), a = T(i), b = T(i + 1);
    d += `C${P(q[0] + a[0], q[1] + a[1])} ${P(p[0] - b[0], p[1] - b[1])} ${P(p[0], p[1])}`;
  }
  return closed ? d + "Z" : d;
}
function ovalD(cx, cy, rx, ry = rx) {
  const kx = rx * 0.56, ky = ry * 0.56;
  return `M${P(cx - rx, cy)}C${P(cx - rx, cy - ky)} ${P(cx - kx, cy - ry)} ${P(cx, cy - ry)}C${P(cx + kx, cy - ry)} ${P(cx + rx, cy - ky)} ${P(cx + rx, cy)}C${P(cx + rx, cy + ky)} ${P(cx + kx, cy + ry)} ${P(cx, cy + ry)}C${P(cx - kx, cy + ry)} ${P(cx - rx, cy + ky)} ${P(cx - rx, cy)}Z`;
}
function lens(ax, ay, bx, by, w, bend = 0) {
  const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  const mx = (ax + bx) * 0.5, my = (ay + by) * 0.5;
  return `M${P(ax, ay)}Q${P(mx + nx * (bend + w), my + ny * (bend + w))} ${P(bx, by)}Q${P(mx + nx * (bend - w), my + ny * (bend - w))} ${P(ax, ay)}Z`;
}
function tfUse(x, y, ang = 0, sx = 1, sy = sx) {
  let t = `translate(${r1(x)} ${r1(y)})`;
  if (Math.abs(ang) >= 0.5) t += ` rotate(${r1(ang)})`;
  const a = Math.round(sx * 100) / 100, b = Math.round(sy * 100) / 100;
  if (a !== 1 || b !== 1) t += a === b ? ` scale(${a})` : ` scale(${a} ${b})`;
  return t;
}
function samplePoly(pts, step) {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = cum[cum.length - 1] || 1, n = Math.max(2, Math.round(total / Math.max(1, step)));
  const at = (s) => {
    const ss = clamp(s, 0, total);
    let idx = 0;
    while (idx < cum.length - 2 && cum[idx + 1] < ss) idx++;
    const seg = Math.max(1e-4, cum[idx + 1] - cum[idx]), u = (ss - cum[idx]) / seg;
    return [lerp(pts[idx][0], pts[idx + 1][0], u), lerp(pts[idx][1], pts[idx + 1][1], u)];
  };
  const nodes = [];
  for (let i = 0; i <= n; i++) nodes.push(at((i / n) * total));
  return { nodes, total, n, at };
}
function rotPt(px, py, deg) {
  const a = deg * D2R, c = Math.cos(a), s = Math.sin(a);
  return [px * c - py * s, px * s + py * c];
}
function reId(svg, tag) {
  const u = uid(tag);
  return svg.replace(/\bid="([^"]+)"/g, `id="$1${u}"`).replace(/url\(#([^)]+)\)/g, `url(#$1${u})`).replace(/href="#([^"]+)"/g, `href="#$1${u}"`);
}
const rgbHex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (a) => "#" + a.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");

// ================================================================
// 1. TAILOR'S SCISSORS (120..1900 px + horizontal blade reflection strip)
// ================================================================
function scissorsBladeStrip({ x = 540, y = 960, light = null, reflection = null }) {
  const x0 = -220, x1 = 1300, h = 300, y0 = y - h * 0.5, y1 = y + h * 0.5;
  const lCol = light?.col ?? rimCol(), lA = light?.a ?? 0.85;
  const gBody = uid("sbG"), gBev = uid("sbB"), gRef = uid("sbR");
  const spineH = 38, bevelH = 68, faceY0 = y0 + spineH, faceY1 = y1 - bevelH;
  const faceD = `M${P(x0, faceY0)}L${P(x1, faceY0)}L${P(x1, faceY1)}L${P(x0, faceY1)}Z`;
  const stripD = `M${P(x0, y0)}L${P(x1, y0)}L${P(x1, y1)}L${P(x0, y1)}Z`;

  const defs = `<defs>`
    + `<linearGradient id="${gBody}" x1="0" y1="${r1(faceY0)}" x2="0" y2="${r1(faceY1)}" gradientUnits="userSpaceOnUse">`
    + `<stop offset="0" stop-color="#141722"/><stop offset=".28" stop-color="#293145"/><stop offset=".68" stop-color="#1d2333"/><stop offset="1" stop-color="#10131d"/>`
    + `</linearGradient>`
    + `<linearGradient id="${gBev}" x1="0" y1="${r1(faceY1)}" x2="0" y2="${r1(y1)}" gradientUnits="userSpaceOnUse">`
    + `<stop offset="0" stop-color="#4e586e"/><stop offset=".42" stop-color="#9aa8c2"/><stop offset=".85" stop-color="${mix(M.steelL, E.glint, 0.45)}"/><stop offset="1" stop-color="${E.glint}"/>`
    + `</linearGradient>`
    + `<linearGradient id="${gRef}" x1="0" y1="${r1(faceY0)}" x2="0" y2="${r1(faceY1)}" gradientUnits="userSpaceOnUse">`
    + `<stop offset="0" stop-color="#070910" stop-opacity=".62"/><stop offset=".5" stop-color="#0d1220" stop-opacity=".28"/><stop offset="1" stop-color="#070910" stop-opacity=".55"/>`
    + `</linearGradient></defs>`;

  // Fine horizontal honing scratches on dark face + diagonal grinding marks on bright razor bevel
  let scDark = "", scLit = "", bevScr = "";
  for (let i = 0; i < 42; i++) {
    const sy = lerp(faceY0 + 6, faceY1 - 6, hash(41 + i * 3.7));
    const sx = lerp(x0, x1 - 240, hash(97 + i * 7.1));
    const sl = lerp(110, 420, hash(151 + i * 5.3));
    const dy = (hash(211 + i * 2.9) - 0.5) * 3.2;
    const seg = `M${P(sx, sy)}L${P(sx + sl, sy + dy)}`;
    if (i % 3 === 0) scLit += seg; else scDark += seg;
  }
  for (let i = 0; i < 64; i++) {
    const bx = lerp(x0, x1, (i + hash(311 + i * 4.1) * 0.6) / 64);
    const by0 = faceY1 + 2 + hash(353 + i * 2.3) * 14;
    const by1 = y1 - 3 - hash(389 + i * 3.1) * 10;
    bevScr += `M${P(bx, by0)}L${P(bx - 22 - hash(401 + i) * 14, by1)}`;
  }

  const refRaw = typeof reflection === "function" ? reflection() : (reflection || "");
  const refLayer = refRaw
    ? `<g opacity=".72" transform="translate(${r1(x)} ${r1(y - 8)}) scale(1.22 0.84) translate(${r1(-x)} ${r1(-y + 8)})">${reId(refRaw, "sr")}</g>`
      + fill(faceD, `url(#${gRef})`)
    : "";

  const inner = fill(`M${P(x0, y0)}L${P(x1, y0)}L${P(x1, faceY0)}L${P(x0, faceY0)}Z`, mix(M.handle, M.steelD, 0.35))
    + fill(faceD, `url(#${gBody})`)
    + clip(faceD, refLayer
      + line(scDark, "#090b12", 1.5, 0.55)
      + line(scLit, mix(M.steelL, lCol, 0.45), 1.1, 0.32))
    + fill(`M${P(x0, faceY1)}L${P(x1, faceY1)}L${P(x1, y1)}L${P(x0, y1)}Z`, `url(#${gBev})`)
    + line(bevScr, "#3e465c", 1.35, 0.42)
    + line(`M${P(x0, y0 + 5)}L${P(x1, y0 + 5)}`, mix(M.steelL, lCol, 0.6), 3.4, 0.65 * lA)
    + line(`M${P(x0, faceY0)}L${P(x1, faceY0)}`, INK, 3.2, 0.92)
    + line(`M${P(x0, faceY0 + 3)}L${P(x1, faceY0 + 3)}`, mix(M.steelL, lCol, 0.4), 1.8, 0.52 * lA)
    + line(`M${P(x0, faceY1)}L${P(x1, faceY1)}`, INK, 2.6, 0.85)
    + line(`M${P(x0, faceY1 + 2.5)}L${P(x1, faceY1 + 2.5)}`, E.glint, 2.2, 0.68 * lA)
    + line(`M${P(x0, y1 - 3)}L${P(x1, y1 - 3)}`, E.glint, 3.8, 0.92 * lA)
    + line(`M${P(x0, y0)}L${P(x1, y0)}M${P(x0, y1)}L${P(x1, y1)}`, INK, 5.2, 0.98);

  const svg = defs + `<g>${clip(stripD, inner)}</g>`;
  return {
    back: "", front: svg, svg,
    at: { rivet: [r1(x), r1(y)], handleA: [r1(x1), r1(y0)], handleB: [r1(x1), r1(y1)], handles: [r1(x1), r1(y)], tipA: [r1(x0), r1(y)], tipB: [r1(x0), r1(y1)], tips: [r1(x0), r1(y)] },
  };
}

export function scissors({
  x = 540, y = 960, len = 550, rot = 0, open = 0.14, flip = false, light = null, blade = false, reflection = null,
} = {}) {
  if (blade) return scissorsBladeStrip({ x, y, light, reflection });

  const L = Math.max(60, len), op = clamp(open);
  const halfAng = op * 22; // up to 44 deg total opening
  const lod = clamp((L - 150) / 420); // 0 at <=150px, 1 at >=570px
  const sw = clamp(L * 0.0052, 1.4, 7.5);
  const lCol = light?.col ?? rimCol(), lA = light?.a ?? 0.85;
  const iron = M.handle, ironD = "#09070e", ironL = mix(M.steelD, M.steel, 0.35);
  const rimHi = mix(M.steelL, lCol, 0.55);
  const stDark = mix(M.steelD, M.handle, 0.35), stMid = mix(M.steel, M.steelD, 0.25);
  const stLit = mix(M.steelL, lCol, 0.32), stGlint = mix(E.glint, lCol, 0.2);

  // Build one forged scissors half in local coords (pivot at 0,0; blade points -X, handle +X).
  // isNear = true: lower blade (cutting edge top) + upper smaller thumb loop (-Y)
  // isNear = false: upper blade (cutting edge bottom) + lower larger finger bow (+Y)
  const buildHalf = (isNear) => {
    const s = isNear ? 1 : -1;
    const tipX = -0.520 * L, tipY = -s * 0.002 * L;
    // Slimmer, sharper needle-pointed tailor's blade matching k6-carpet.jpg
    const bPts = [
      [tipX, tipY],
      [-0.31 * L, -s * 0.011 * L],
      [-0.08 * L, -s * 0.030 * L],
      [0.042 * L, -s * 0.036 * L],
      [0.062 * L, s * 0.026 * L],
      [-0.04 * L, s * 0.044 * L],
      [-0.20 * L, s * 0.036 * L],
      [-0.38 * L, s * 0.020 * L],
    ];
    const bladeD = absCurve(bPts);
    const ridgePts = [
      [tipX + 0.006 * L, tipY + s * 0.001 * L],
      [-0.35 * L, s * 0.005 * L],
      [-0.18 * L, s * 0.009 * L],
      [-0.04 * L, s * 0.004 * L],
      [0.02 * L, -s * 0.009 * L],
    ];
    const bevelPoly = absCurve([
      bPts[0], bPts[1], bPts[2], [0.02 * L, -s * 0.031 * L],
      ridgePts[4], ridgePts[3], ridgePts[2], ridgePts[1],
    ]);
    const spinePoly = absCurve([
      ridgePts[0], ridgePts[1], ridgePts[2], ridgePts[3], ridgePts[4],
      bPts[4], bPts[5], bPts[6], bPts[7],
    ]);

    const gId = uid("scB");
    const bGrad = `<defs><linearGradient id="${gId}" x1="${r1(tipX)}" y1="${r1(-s * 0.035 * L)}" x2="${r1(0.05 * L)}" y2="${r1(s * 0.045 * L)}" gradientUnits="userSpaceOnUse">`
      + `<stop offset="0" stop-color="${mix(stLit, stMid, 0.25)}"/><stop offset=".52" stop-color="${stMid}"/><stop offset="1" stop-color="${stDark}"/>`
      + `</linearGradient></defs>`;

    // Fine grinding scratches & honing marks (LOD-scaled: 4 at 120px, 18 at 500px, 46 at 1900px)
    const nScr = Math.round(lerp(4, L > 1000 ? 46 : 18, lod));
    let scrD = "", scrL = "";
    for (let i = 0; i < nScr; i++) {
      const u = lerp(0.06, 0.90, hash((isNear ? 31 : 73) + i * 5.3));
      const bx = lerp(tipX, 0.015 * L, u);
      const by = lerp(-s * 0.014 * L, s * 0.032 * L, hash((isNear ? 113 : 157) + i * 3.1));
      const sl = lerp(0.022 * L, 0.088 * L, hash(211 + i * 7.7));
      const ang = (isNear ? 0.16 : -0.16) + (hash(263 + i * 2.1) - 0.5) * 0.22;
      const seg = `M${P(bx, by)}L${P(bx + sl * Math.cos(ang), by + sl * Math.sin(ang))}`;
      if (i % 2 === 0) scrL += seg; else scrD += seg;
    }

    // Cast shadow from near blade onto far blade + patina around pivot
    const crossSh = !isNear
      ? fill(absPoly([[-0.12 * L, -0.055 * L], [0.06 * L, -0.055 * L], [0.065 * L, 0.055 * L], [-0.075 * L, 0.055 * L]]), E.black, 0.56)
      : fill(ovalD(0.01 * L, 0, 0.055 * L, 0.04 * L), stDark, 0.36);

    const bladeInner = fill(bladeD, `url(#${gId})`)
      + fill(bevelPoly, isNear ? stLit : mix(stLit, stMid, 0.32), isNear ? 0.88 : 0.72)
      + fill(spinePoly, stDark, 0.58)
      + line(absCurve(ridgePts, false), mix(INK, stDark, 0.32), Math.max(0.85, sw * 0.44), 0.82)
      + line(scrD, stDark, Math.max(0.7, sw * 0.28), 0.58)
      + line(scrL, stGlint, Math.max(0.65, sw * 0.24), 0.48)
      + line(absCurve([bPts[0], bPts[1], bPts[2]], false), stGlint, Math.max(1.1, sw * 0.58), 0.90 * lA)
      + line(absCurve([bPts[7], bPts[6], bPts[5]], false), rimHi, Math.max(0.95, sw * 0.44), (isNear ? 0.58 : 0.76) * lA)
      + crossSh;

    // Heavier, closer-set forged black iron handles matching k6-carpet.jpg & k7-body.jpg
    const hx = isNear ? 0.305 * L : 0.345 * L;
    const hy = isNear ? -0.068 * L : 0.066 * L;
    const hrx = isNear ? 0.118 * L : 0.138 * L;
    const hry = isNear ? 0.060 * L : 0.065 * L;
    const hTilt = isNear ? -7 : 4;
    const wall = (isNear ? 0.025 : 0.026) * L;

    const shPts = isNear
      ? [[0.015 * L, -0.032 * L], [0.11 * L, -0.036 * L], [0.21 * L, -0.056 * L], [0.215 * L, -0.024 * L], [0.12 * L, -0.004 * L], [0.02 * L, 0.024 * L]]
      : [[0.015 * L, -0.022 * L], [0.12 * L, 0.008 * L], [0.225 * L, 0.032 * L], [0.218 * L, 0.066 * L], [0.11 * L, 0.044 * L], [0.02 * L, 0.034 * L]];
    const shankD = absCurve(shPts);
    const shankLit = isNear
      ? absCurve([[0.03 * L, -0.026 * L], [0.12 * L, -0.030 * L], [0.205 * L, -0.048 * L]], false)
      : absCurve([[0.03 * L, 0.028 * L], [0.12 * L, 0.038 * L], [0.21 * L, 0.058 * L]], false);

    // Forged hammer flecks on shanks when large (L >= 450)
    let flecks = "";
    if (lod > 0.5) {
      for (let i = 0; i < 8; i++) {
        const fx = lerp(0.05 * L, 0.19 * L, hash(307 + i * 6.1 + (isNear ? 1 : 9)));
        const fy = (isNear ? -0.025 : 0.032) * L + (hash(359 + i * 3.7) - 0.5) * 0.022 * L;
        flecks += `<ellipse cx="${r1(fx)}" cy="${r1(fy)}" rx="${r1(0.009 * L)}" ry="${r1(0.003 * L)}" fill="${ironL}" opacity=".28"/>`;
      }
    }

    const outO = ovalD(0, 0, hrx, hry), inO = ovalD(0, 0, hrx - wall, hry - wall * 0.88);
    const loopG = `<g transform="translate(${r1(hx)} ${r1(hy)}) rotate(${hTilt})">`
      + `<path d="${outO}${inO}" fill="${iron}" fill-rule="evenodd" stroke="${INK}" stroke-width="${r1(sw * 1.15)}" stroke-linejoin="round"/>`
      + `<path d="${ovalD(0, wall * 0.12, hrx - wall * 0.44, hry - wall * 0.42)}" fill="none" stroke="${ironD}" stroke-width="${r1(wall * 0.44)}" opacity=".75"/>`
      + `<path d="M${P(-hrx * 0.70, -hry * 0.62)}C${P(-hrx * 0.12, -hry * 1.00)} ${P(hrx * 0.58, -hry * 0.94)} ${P(hrx * 0.90, -hry * 0.22)}" fill="none" stroke="${rimHi}" stroke-width="${r1(Math.max(1.2, wall * 0.30))}" stroke-linecap="round" opacity="${r1(0.84 * lA)}"/>`
      + `<path d="M${P(-hrx * 0.52, hry * 0.72)}C${P(0, hry * 0.96)} ${P(hrx * 0.62, hry * 0.86)} ${P(hrx * 0.84, hry * 0.28)}" fill="none" stroke="${mix(ironL, rimHi, 0.38)}" stroke-width="${r1(Math.max(1.0, wall * 0.22))}" stroke-linecap="round" opacity="${r1(0.58 * lA)}"/>`
      + (lod > 0.25
        ? `<path d="M${P(-hrx * 0.44, hry * 0.34)}C${P(0, hry * 0.54)} ${P(hrx * 0.48, hry * 0.44)} ${P(hrx * 0.64, hry * 0.10)}" fill="none" stroke="${rimHi}" stroke-width="${r1(Math.max(0.85, wall * 0.16))}" stroke-linecap="round" opacity="${r1(0.55 * lA)}"/>`
        : "")
      + `</g>`;

    const shankSvg = fill(shankD, iron)
      + clip(shankD, fill(absPoly([[0, isNear ? -0.010 * L : 0.012 * L], [0.23 * L, isNear ? -0.020 * L : 0.024 * L], [0.23 * L, isNear ? 0.025 * L : 0.075 * L], [0, isNear ? 0.025 * L : 0.04 * L]]), ironD, 0.62)
        + flecks
        + line(shankLit, rimHi, Math.max(1.1, sw * 0.52), 0.78 * lA)
        + (lod > 0.3 ? line(absCurve([[0.05 * L, isNear ? -0.014 * L : 0.020 * L], [0.16 * L, isNear ? -0.026 * L : 0.036 * L]], false), ironL, Math.max(0.9, sw * 0.32), 0.52) : ""))
      + `<path d="${shankD}" fill="none" stroke="${INK}" stroke-width="${r1(sw)}" stroke-linejoin="round"/>`;

    const bladeSvg = bGrad + fill(bladeD, stMid) + clip(bladeD, bladeInner)
      + `<path d="${bladeD}" fill="none" stroke="${INK}" stroke-width="${r1(sw)}" stroke-linejoin="round"/>`;

    return { svg: shankSvg + loopG + bladeSvg, tip: [tipX, tipY], handle: [hx, hy] };
  };

  const far = buildHalf(false), near = buildHalf(true);
  // Clean forged iron/steel pivot rivet (flat dome with subtle highlight & screw slot)
  const rv = 0.021 * L;
  const rivetSvg = `<circle cx="0" cy="0" r="${r1(rv * 1.24)}" fill="${ironD}" stroke="${INK}" stroke-width="${r1(sw * 0.78)}"/>`
    + `<circle cx="0" cy="0" r="${r1(rv * 0.94)}" fill="${mix(stMid, stDark, 0.25)}" stroke="${INK}" stroke-width="${r1(sw * 0.6)}"/>`
    + `<path d="M${P(-rv * 0.58, -rv * 0.38)}A${r1(rv * 0.72)} ${r1(rv * 0.72)} 0 0 1 ${P(rv * 0.52, -rv * 0.44)}" fill="none" stroke="${stGlint}" stroke-width="${r1(Math.max(1.0, rv * 0.22))}" stroke-linecap="round" opacity="${r1(0.85 * lA)}"/>`
    + (lod > 0.3 ? line(`M${P(-rv * 0.52, -rv * 0.08)}L${P(rv * 0.52, rv * 0.12)}`, ironD, Math.max(1.0, rv * 0.16), 0.76) : "");

  const wrapTf = (inner) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(rot)})${flip ? " scale(-1 1)" : ""}">${inner}</g>`;
  const back = wrapTf(`<g transform="rotate(${r1(halfAng)})">${far.svg}</g>`);
  const front = wrapTf(`<g transform="rotate(${r1(-halfAng)})">${near.svg}</g>${rivetSvg}`);
  const svg = back + front;

  // World-space key points
  const toW = ([lx, ly], ang) => {
    let [rx, ry] = rotPt(lx, ly, ang);
    if (flip) rx = -rx;
    const [wx, wy] = rotPt(rx, ry, rot);
    return [r1(x + wx), r1(y + wy)];
  };
  const tipA = toW(far.tip, halfAng), tipB = toW(near.tip, -halfAng);
  const handleA = toW(near.handle, -halfAng), handleB = toW(far.handle, halfAng);
  const tips = [r1((tipA[0] + tipB[0]) * 0.5), r1((tipA[1] + tipB[1]) * 0.5)];
  const handles = [r1((handleA[0] + handleB[0]) * 0.5), r1((handleA[1] + handleB[1]) * 0.5)];
  return { back, front, svg, at: { rivet: [r1(x), r1(y)], handleA, handleB, handles, tipA, tipB, tips } };
}

// ================================================================
// 2. WICKER SEWING BASKET FROM ABOVE (900 px wide, lid open, no bow, no green)
// ================================================================
export function basketNear({ x = 540, y = 960, w = 900, t = 0 } = {}) {
  const s = w / 900;
  const CRACK = "#2a130b", TW_SH = "#4b2412", TW_MID = "#8a4a20", TW_TOP = "#b4682f", TW_HI = "#d48a4a";
  const rimC = rimCol(), TW_R = mix(TW_TOP, rimC, 0.36);

  const twId = uid("bnTw"), twSId = uid("bnTs"), cdId = uid("bnCd"), cdRId = uid("bnCr"), scId = uid("bnSc");
  const twigSym = (id, bC, tC, sC) =>
    `<symbol id="${id}" overflow="visible">`
    + `<path d="M-16,1C-10,-4.5 10,-4.5 16,1C16,3 14.5,4.2 12.8,4.2C6,3.1 -6,3.1 -12.8,4.2C-14.5,4.2 -16,3 -16,1Z" fill="${bC}"/>`
    + `<path d="M-12,-0.5C-6,-3.8 6,-3.8 12,-0.5" fill="none" stroke="${tC}" stroke-width="2.4" stroke-linecap="round"/>`
    + `<path d="M-11,2.8C-4,2.0 4,2.0 11,2.8" fill="none" stroke="${sC}" stroke-width="1.4" stroke-linecap="round" opacity=".62"/>`
    + `</symbol>`;
  const cordSym = (id, bC, hC) =>
    `<symbol id="${id}" overflow="visible">`
    + `<path d="M-12,15C-6,4 1,-7 8,-15L15,-12C8,-1 1,9 -5,16Z" fill="${bC}" stroke="${CRACK}" stroke-width="2.0" stroke-linejoin="round"/>`
    + `<path d="M-7,12C-2,2 3,-6 9,-12" fill="none" stroke="${hC}" stroke-width="3.6" stroke-linecap="round"/>`
    + `<path d="M-2,13C3,4 7,-4 12,-10" fill="none" stroke="${TW_SH}" stroke-width="2.2" stroke-linecap="round" opacity=".68"/>`
    + `</symbol>`;
  const scSym = `<symbol id="${scId}" overflow="visible">`
    + `<path d="M-11,0C-10,12 10,12 11,0M-11,0Q0,-2 11,0" fill="none" stroke="${INK}" stroke-width="4.4" stroke-linecap="round" transform="translate(1.8 2.4)" opacity=".48"/>`
    + `<path d="M-11,0C-10,12 10,12 11,0M-11,0Q0,-2 11,0" fill="none" stroke="#d3a184" stroke-width="3.4" stroke-linecap="round"/>`
    + `<path d="M-10,0C-9,11 9,11 10,0" fill="none" stroke="#ebd0bc" stroke-width="1.4" stroke-linecap="round" opacity=".82"/>`
    + `</symbol>`;

  const defs = `<defs>`
    + twigSym(twId, TW_MID, TW_TOP, TW_SH)
    + twigSym(twSId, TW_SH, "#72391a", CRACK)
    + cordSym(cdId, TW_MID, TW_HI)
    + cordSym(cdRId, mix(TW_MID, "#7c4c2c", 0.35), TW_R)
    + scSym + `</defs>`;

  const P0 = (dx, dy) => [x + dx * s, y + dy * s];
  const cordBand = (pts, bw, rimStart = 0.65) => {
    const { nodes, n } = samplePoly(pts, 12.5 * s);
    let out = line(absCurve(pts, false), INK, bw + 6.5 * s, 0.96) + line(absCurve(pts, false), CRACK, bw + 1 * s, 1);
    for (let i = 0; i < n; i++) {
      const a = nodes[i], b = nodes[i + 1], mx = (a[0] + b[0]) * 0.5, my = (a[1] + b[1]) * 0.5;
      const ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * (180 / Math.PI);
      const segL = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const sym = (i / n) > rimStart ? cdRId : cdId;
      out += `<use href="#${sym}" transform="${tfUse(mx, my, ang, segL / 13.5, bw / 26)}"/>`;
    }
    return out;
  };

  // 1. Open hinged lid at top-back (y -455..-195)
  const lidPts = [P0(-385, -205), P0(-365, -345), P0(-255, -430), P0(0, -455), P0(255, -430), P0(365, -345), P0(385, -205), P0(240, -182), P0(0, -176), P0(-240, -182)];
  const lidD = absCurve(lidPts);
  let lidWeave = "";
  for (let r = 0; r < 18; r++) {
    const v = (r + 0.5) / 18, ly = lerp(-446, -186, v);
    const hw = 376 * Math.sqrt(Math.max(0.20, 1 - Math.pow((v - 0.82) / 1.02, 2) * 0.65));
    const cols = 14, shift = (r & 1) * 0.5;
    for (let c = 0; c < cols; c++) {
      const u = (c + 0.5 + shift) / cols - 0.5;
      const lx = u * hw * 2;
      const pt = P0(lx, ly - Math.cos(u * Math.PI) * 14);
      lidWeave += `<use href="#${c < 2 || r > 14 ? twSId : twId}" transform="${tfUse(pt[0], pt[1], u * 12, (hw * 2 / cols / 28) * s, 1.5 * s)}"/>`;
    }
  }
  for (const sx of [-250, -125, 0, 125, 250]) {
    lidWeave += line(`M${P(...P0(sx * 0.94, -440))}L${P(...P0(sx, -184))}`, CRACK, 4.2 * s, 0.58)
      + line(`M${P(...P0(sx * 0.94 + 3, -440))}L${P(...P0(sx + 3, -184))}`, TW_TOP, 1.8 * s, 0.35);
  }
  lidWeave += fill(lidD, "#180804", 0.22);
  // Two dark braided hinge straps joining lid to basket back
  const hinges = [-190, 190].map((hx) =>
    fill(absPoly([P0(hx - 18, -220), P0(hx + 18, -220), P0(hx + 20, -162), P0(hx - 20, -162)]), "#3a1c0e")
    + line(`M${P(...P0(hx - 18, -220))}L${P(...P0(hx - 20, -162))}M${P(...P0(hx + 18, -220))}L${P(...P0(hx + 20, -162))}`, INK, 3.2 * s)
    + line(`M${P(...P0(hx - 6, -214))}L${P(...P0(hx - 6, -168))}M${P(...P0(hx + 6, -214))}L${P(...P0(hx + 6, -168))}`, TW_TOP, 2.2 * s, 0.55)
  ).join("");

  // 2. Main oval basket body seen from above: outer wall + deep dark lined interior
  const outerD = ovalD(x, y + 72 * s, 442 * s, 272 * s);
  const rimPts = [];
  for (let i = 0; i <= 32; i++) {
    const a = lerp(Math.PI, -Math.PI, i / 32);
    rimPts.push([x + Math.cos(a) * 412 * s, y + 52 * s + Math.sin(a) * 238 * s]);
  }
  const innerD = ovalD(x, y + 54 * s, 388 * s, 214 * s);
  const floorD = ovalD(x, y + 78 * s, 326 * s, 166 * s);

  // Outer lower wicker wall visible around the front/sides
  let wallWeave = "";
  for (let r = 0; r < 6; r++) {
    const ry = 236 + r * 7.5;
    for (let i = 0; i < 20; i++) {
      const a = lerp(0.08 * Math.PI, 0.92 * Math.PI, (i + (r & 1) * 0.5) / 20);
      const px = x + Math.cos(a) * (418 + r * 4) * s, py = y + 66 * s + Math.sin(a) * ry * s;
      const ang = (a - Math.PI * 0.5) * (180 / Math.PI) * 0.45;
      wallWeave += `<use href="#${i < 5 ? twSId : twId}" transform="${tfUse(px, py, ang, 1.55 * s, 1.4 * s)}"/>`;
    }
  }

  // Interior woven wicker wall band descending around inside rim + folded dark cloth lining
  let innerWall = fill(innerD, "#26110a");
  for (let r = 0; r < 4; r++) {
    const rx = 378 - r * 14, ry = 204 - r * 11;
    for (let i = 0; i < 24; i++) {
      const a = lerp(-Math.PI * 0.96, -Math.PI * 0.04, (i + (r & 1) * 0.5) / 24);
      const px = x + Math.cos(a) * rx * s, py = y + (56 + r * 6) * s + Math.sin(a) * ry * s;
      innerWall += `<use href="#${r > 1 ? twSId : twId}" transform="${tfUse(px, py, (a + Math.PI * 0.5) * 42, 1.45 * s, 1.25 * s)}"/>`;
    }
  }
  innerWall += fill(innerD, "#120604", 0.34)
    + fill(floorD, "#15090a")
    + fill(ovalD(x - 45 * s, y + 86 * s, 265 * s, 132 * s), "#36161c", 0.78)
    + line(`M${P(...P0(-280, 95))}Q${P(...P0(-120, 48))} ${P(...P0(60, 120))}M${P(...P0(-230, 160))}Q${P(...P0(-60, 118))} ${P(...P0(110, 178))}`, "#5a2630", 4.5 * s, 0.62);

  // 3. DARK GAP WHERE THE SCISSORS STAND (right-rear recessed pocket!)
  const gapC = P0(208, 12);
  const gapD = absCurve([P0(124, -64), P0(256, -78), P0(336, 4), P0(286, 104), P0(162, 110), P0(104, 24)]);
  const darkGap = fill(gapD, "#050308", 0.96)
    + fill(ovalD(gapC[0] + 10 * s, gapC[1] + 6 * s, 72 * s, 54 * s), "#020105", 0.95)
    + line(absCurve([P0(126, -54), P0(246, -68), P0(322, 4)], false), "#482616", 3.5 * s, 0.55);

  // 4. Thread reels (RED, CREAM, BLACK — zero green!)
  const drawReel = (rx, ry, ang, threadMid, threadHi, threadSh, seed) => {
    const [cx, cy] = P0(rx, ry);
    const rw = 52 * s, rh = 96 * s;
    let thLines = "";
    for (let i = 0; i < 14; i++) {
      const yy = lerp(-rh * 0.36, rh * 0.36, i / 13);
      thLines += `M${P(-rw * 0.78, yy)}Q${P(0, yy + 7 * s)} ${P(rw * 0.78, yy)}`;
    }
    const tailWave = Math.sin(t * 2.1 + seed) * 3.5 * s;
    const looseEnd = `M${P(rw * 0.74, rh * 0.14)}C${P(rw * 1.45, rh * 0.28 + tailWave)} ${P(rw * 1.1, rh * 0.66 - tailWave)} ${P(rw * 1.72, rh * 0.72 + tailWave)}`;
    return `<g transform="translate(${r1(cx)} ${r1(cy)}) rotate(${r1(ang)})">`
      + fill(ovalD(5 * s, 9 * s, rw * 1.05, rh * 0.58), E.black, 0.55)
      // Bottom wood flange
      + `<path d="${ovalD(0, rh * 0.44, rw, rw * 0.42)}" fill="#5a3118" stroke="${INK}" stroke-width="${r1(3.2 * s)}"/>`
      // Wound thread barrel
      + `<path d="M${P(-rw * 0.80, -rh * 0.40)}L${P(rw * 0.80, -rh * 0.40)}L${P(rw * 0.80, rh * 0.42)}C${P(rw * 0.5, rh * 0.58)} ${P(-rw * 0.5, rh * 0.58)} ${P(-rw * 0.80, rh * 0.42)}Z" fill="${threadMid}" stroke="${INK}" stroke-width="${r1(3.2 * s)}" stroke-linejoin="round"/>`
      + fill(`M${P(-rw * 0.78, -rh * 0.39)}L${P(-rw * 0.16, -rh * 0.39)}L${P(-rw * 0.16, rh * 0.46)}L${P(-rw * 0.78, rh * 0.41)}Z`, threadSh, 0.56)
      + fill(`M${P(rw * 0.18, -rh * 0.39)}L${P(rw * 0.62, -rh * 0.39)}L${P(rw * 0.62, rh * 0.44)}L${P(rw * 0.18, rh * 0.46)}Z`, threadHi, 0.58)
      + line(thLines, threadSh, 1.8 * s, 0.72)
      + line(thLines, threadHi, 0.9 * s, 0.34)
      // Top turned wooden flange + spindle hole
      + `<path d="${ovalD(0, -rh * 0.42, rw, rw * 0.44)}" fill="#a46a3e" stroke="${INK}" stroke-width="${r1(3.2 * s)}"/>`
      + `<path d="${ovalD(0, -rh * 0.42, rw * 0.72, rw * 0.30)}" fill="none" stroke="#6c3d1e" stroke-width="${r1(1.8 * s)}" opacity=".65"/>`
      + `<path d="${ovalD(0, -rh * 0.42, rw * 0.28, rw * 0.13)}" fill="#160c08" stroke="${INK}" stroke-width="${r1(2.2 * s)}"/>`
      + line(`M${P(-rw * 0.62, -rh * 0.56)}Q${P(0, -rh * 0.72)} ${P(rw * 0.68, -rh * 0.52)}`, "#dcac78", 2.4 * s, 0.72)
      + line(looseEnd, INK, 3.6 * s, 0.75) + line(looseEnd, threadHi, 1.8 * s, 0.95)
      + `</g>`;
  };
  const reelsSvg = drawReel(-85, -36, -24, "#8e2228", "#c84648", "#480e14", 1)   // RED
    + drawReel(32, -56, 36, "#d8c8b0", "#f2e6d2", "#8e7c64", 2)                 // CREAM
    + drawReel(-14, 96, -74, "#24202c", "#4c465e", "#0c0a12", 3);               // BLACK

  // 5. Burgundy velvet pincushion + sewing pins (pearl, red, dark-slate heads, polished steel needles)
  const pcC = P0(140, 128);
  const pcD = ovalD(pcC[0], pcC[1], 74 * s, 56 * s);
  let pinsSvg = fill(ovalD(pcC[0] + 6 * s, pcC[1] + 10 * s, 76 * s, 56 * s), E.black, 0.52)
    + `<path d="${pcD}" fill="#5e1b24" stroke="${INK}" stroke-width="${r1(3.2 * s)}"/>`
    + fill(ovalD(pcC[0] - 14 * s, pcC[1] - 12 * s, 46 * s, 30 * s), "#8c2c38", 0.52)
    + line(`M${P(pcC[0] - 64 * s, pcC[1])}Q${P(pcC[0], pcC[1] + 22 * s)} ${P(pcC[0] + 64 * s, pcC[1])}`, "#340c12", 2.2 * s, 0.65);
  const pinSpecs = [
    [102, 114, 48, 72, "#f0e4d4"], [136, 98, 126, 40, "#a82a30"],
    [168, 118, 224, 80, "#f0e4d4"], [144, 146, 188, 198, "#3e3a50"], [118, 148, 72, 188, "#d8a848"],
  ];
  for (const [x1, y1, x2, y2, headC] of pinSpecs) {
    const a = P0(x1, y1), b = P0(x2, y2);
    pinsSvg += line(`M${P(a[0] + 3 * s, a[1] + 5 * s)}L${P(b[0] + 3 * s, b[1] + 5 * s)}`, E.black, 3.0 * s, 0.45)
      + line(`M${P(...a)}L${P(...b)}`, INK, 4.4 * s, 0.92)
      + line(`M${P(...a)}L${P(...b)}`, M.steelL, 2.0 * s, 0.95)
      + `<circle cx="${r1(b[0])}" cy="${r1(b[1])}" r="${r1(9.5 * s)}" fill="${headC}" stroke="${INK}" stroke-width="${r1(2.6 * s)}"/>`
      + `<circle cx="${r1(b[0] - 2.6 * s)}" cy="${r1(b[1] - 2.6 * s)}" r="${r1(2.8 * s)}" fill="${E.glint}" opacity=".85"/>`;
  }

  // 6. Softly draped organic crocheted lace cloth (inside left & overhanging front-left rim)
  const drawLacePatch = (edgePts, hubPt, outward) => {
    const { nodes, n } = samplePoly(edgePts, 20 * s);
    let scUses = "";
    for (let i = 0; i < n; i++) {
      const a = nodes[i], b = nodes[i + 1], mx = (a[0] + b[0]) * 0.5, my = (a[1] + b[1]) * 0.5;
      const ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * (180 / Math.PI) + (outward < 0 ? 180 : 0);
      const segL = Math.hypot(b[0] - a[0], b[1] - a[1]);
      scUses += `<use href="#${scId}" transform="${tfUse(mx, my, ang, segL / 21, s)}"/>`;
    }
    let ld = absCurve(nodes, false);
    const lPt = (f, u) => {
      const idx = clamp(u * (nodes.length - 1), 0, nodes.length - 1), i0 = Math.floor(idx), i1 = Math.min(nodes.length - 1, i0 + 1), q = idx - i0;
      const ex = lerp(nodes[i0][0], nodes[i1][0], q), ey = lerp(nodes[i0][1], nodes[i1][1], q);
      const wave = Math.sin(u * Math.PI * 3.2 + f * 2.1) * 14 * s * f * (1 - f);
      return [lerp(hubPt[0], ex, f) + wave, lerp(hubPt[1], ey, f) + Math.sin(u * Math.PI) * 12 * s * f * (1 - f)];
    };
    for (const [fb, nl] of [[0.32, 7], [0.60, 11], [0.85, 14]]) {
      const row = [];
      for (let i = 0; i <= nl; i++) row.push(lPt(fb, i / nl));
      ld += absCurve(row, false);
      for (let i = 0; i < nl; i++) {
        const cr = lPt(fb + 0.12, (i + 0.5) / nl);
        ld += `M${P(...row[i])}Q${P(...cr)} ${P(...row[i + 1])}`;
      }
    }
    for (let i = 1; i < 11; i++) {
      const u = i / 11;
      const a = lPt(0.16, u), b = lPt(0.90, u), m = lPt(0.52, u + (i % 2 ? 0.03 : -0.03));
      ld += `M${P(...a)}Q${P(...m)} ${P(...b)}`;
    }
    const pid = uid("bnL");
    return `<defs><path id="${pid}" d="${ld}"/></defs>`
      + `<use href="#${pid}" fill="none" stroke="${INK}" stroke-width="${r1(4.2 * s)}" stroke-linecap="round" transform="translate(${r1(2.2 * s)} ${r1(3.2 * s)})" opacity=".56"/>`
      + `<use href="#${pid}" fill="none" stroke="#d3a184" stroke-width="${r1(3.0 * s)}" stroke-linecap="round"/>`
      + `<use href="#${pid}" fill="none" stroke="#ebd0bc" stroke-width="${r1(1.2 * s)}" stroke-linecap="round" opacity=".82"/>`
      + scUses;
  };
  const innerLace = drawLacePatch([P0(-346, 86), P0(-280, -34), P0(-182, -74), P0(-148, 28), P0(-205, 134)], P0(-285, 62), -1);
  const frontLace = drawLacePatch([P0(-142, 232), P0(-195, 326), P0(-272, 376), P0(-358, 342), P0(-414, 246), P0(-384, 154)], P0(-286, 178), 1);

  // Split rim into back half (y <= y+52) and front half (y >= y+52) so scissors sit INSIDE the basket!
  const backRimPts = rimPts.slice(0, 17), frontRimPts = rimPts.slice(16);
  const back = defs
    + fill(ovalD(x + 14 * s, y + 110 * s, 456 * s, 268 * s), E.black, 0.72)
    + fill(lidD, CRACK) + clip(lidD, lidWeave)
    + `<path d="${lidD}" fill="none" stroke="${INK}" stroke-width="${r1(5 * s)}"/>`
    + cordBand([P0(-382, -205), P0(-364, -344), P0(-255, -428), P0(0, -452), P0(255, -428), P0(364, -344), P0(382, -205)], 24 * s, 0.62)
    + hinges
    + fill(outerD, CRACK) + clip(outerD, wallWeave) + `<path d="${outerD}" fill="none" stroke="${INK}" stroke-width="${r1(5.2 * s)}"/>`
    + clip(innerD, innerWall + darkGap + reelsSvg + innerLace + pinsSvg)
    + cordBand(backRimPts, 28 * s, 0.66);

  const front = cordBand(frontRimPts, 30 * s, 0.62)
    + swell([P0(240, 250), P0(390, 152), P0(416, 40)], 4.5 * s, rimC, 0.55)
    + frontLace;

  return {
    back, front, svg: back + front,
    at: {
      gap: [r1(gapC[0]), r1(gapC[1])],
      rim: [r1(x), r1(y + 290 * s)],
      lid: [r1(x), r1(y - 452 * s)],
      reels: [P0(-85, -36), P0(32, -56), P0(-14, 96)],
    },
  };
}

// ================================================================
// 3. CARVED GOLD WEDDING PHOTO (760 px wide, Jack + Nell, dust wipe 0..1)
// ================================================================
// Remap hex colors inside the vintage photo so Nell has warm living skin & both have slightly faded warm print tones
function warmVintageTone(svg, warmNell = false) {
  const cache = new Map();
  return svg.replace(/#[0-9a-fA-F]{6}\b/g, (h) => {
    if (cache.has(h)) return cache.get(h);
    const [r, g, b] = rgbHex(h);
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    let nr = r, ng = g, nb = b;
    if (lum < 48) {
      // Keep crisp dark ink slightly sepia-warm
      nr = lerp(r, 34, 0.22); ng = lerp(g, 24, 0.22); nb = lerp(b, 26, 0.18);
    } else if (warmNell && r > 140 && b > 120 && Math.abs(r - b) < 58 && g < r + 8) {
      // Nell's pale rose/violet skin -> warm living sun-kissed peach, slightly vintage faded
      nr = clamp(r * 1.12 + 12, 0, 244);
      ng = clamp(g * 1.04 + 6, 0, 212);
      nb = clamp(b * 0.84 - 4, 0, 178);
    } else {
      // Gentle warm vintage fade (desaturate ~24% toward warm cream-sepia paper)
      const sepR = clamp(lum * 1.08 + 16, 0, 242);
      const sepG = clamp(lum * 0.98 + 8, 0, 224);
      const sepB = clamp(lum * 0.82, 0, 194);
      nr = lerp(r, sepR, 0.30); ng = lerp(g, sepG, 0.30); nb = lerp(b, sepB, 0.34);
    }
    const out = toHex([nr, ng, nb]);
    cache.set(h, out);
    return out;
  });
}

export function photo({ x = 540, y = 960, w = 760, wipe = 0, hand = null, rot = 0 } = {}) {
  const s = w / 760, h = w * 1.21, hw = w * 0.5, hh = h * 0.5;
  const wp = clamp(wipe);
  const G_MID = "#b06a1c", G_LIT = "#e0a040", G_HI = "#f4c86e", G_DEP = "#4d2609";
  const G_RIM = mix(G_HI, rimCol(), 0.36);

  // Reusable baroque carved leaf & 3-scroll corner medallions (matching s3-room.jpg & weddingFrame)
  const lfId = uid("phLf"), crId = uid("phCr"), mskId = uid("phMk");
  const defs = `<defs>`
    + `<symbol id="${lfId}" overflow="visible">`
    + `<path d="M-26,28C-28,8 -21,-18 -5,-21C11,-23 22,-10 25,4C27,15 23,28 15,31C4,33 -13,33 -26,28Z" fill="${G_MID}" stroke="${INK}" stroke-width="4.4" stroke-linejoin="round"/>`
    + `<path d="M-16,23C-17,6 -8,-6 5,-2C14,0 16,12 9,19C3,13 -5,15 -16,23Z" fill="${G_DEP}"/>`
    + `<path d="M-19,12C-17,-8 -4,-16 9,-11C17,-8 19,2 16,12" fill="none" stroke="${G_LIT}" stroke-width="6.0" stroke-linecap="round"/>`
    + `<path d="M-10,-10C0,-15 10,-13 15,-5" fill="none" stroke="${G_HI}" stroke-width="2.6" stroke-linecap="round" opacity=".88"/>`
    + `</symbol>`
    + `<symbol id="${crId}" overflow="visible">`
    + `<path d="M-14,52C-36,48 -50,30 -44,6C-48,-18 -42,-40 -24,-46C-6,-52 12,-40 18,-32C36,-42 54,-28 50,-8C50,12 32,22 14,14L-14,52Z" fill="${G_DEP}" stroke="${INK}" stroke-width="5.2" stroke-linejoin="round"/>`
    + `<path d="M4,4C-18,-8 -40,-26 -28,-44C-14,-58 10,-44 8,-22C4,-10 -12,-10 -14,-22" fill="none" stroke="${INK}" stroke-width="18" stroke-linecap="round"/>`
    + `<path d="M4,4C-18,-8 -40,-26 -28,-44C-14,-58 10,-44 8,-22C4,-10 -12,-10 -14,-22" fill="none" stroke="${G_MID}" stroke-width="11" stroke-linecap="round"/>`
    + `<path d="M-28,-32C-28,-46 -8,-54 4,-40" fill="none" stroke="${G_LIT}" stroke-width="4.6" stroke-linecap="round"/>`
    + `<path d="M8,-4C22,-22 44,-32 50,-14C54,4 36,14 22,8C18,0 22,-10 32,-10" fill="none" stroke="${INK}" stroke-width="16" stroke-linecap="round"/>`
    + `<path d="M8,-4C22,-22 44,-32 50,-14C54,4 36,14 22,8C18,0 22,-10 32,-10" fill="none" stroke="${G_MID}" stroke-width="9.5" stroke-linecap="round"/>`
    + `<path d="M-4,8C-22,22 -36,44 -18,50C0,56 14,40 8,22C0,14 -10,18 -10,28" fill="none" stroke="${INK}" stroke-width="16" stroke-linecap="round"/>`
    + `<path d="M-4,8C-22,22 -36,44 -18,50C0,56 14,40 8,22C0,14 -10,18 -10,28" fill="none" stroke="${G_MID}" stroke-width="9.5" stroke-linecap="round"/>`
    + `</symbol></defs>`;

  // Local coordinates centered at (0,0)
  const b = 62 * s; // rail width
  const outRect = [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]];
  const inRect = [[-hw + b, -hh + b], [hw - b, -hh + b], [hw - b, hh - b], [-hw + b, hh - b]];
  const outD = absPoly(outRect), inD = absPoly(inRect);
  const pw = w - b * 2, ph = h - b * 2;
  const pPt = (u, v) => [-hw + b + u * pw, -hh + b + v * ph];

  // 1. Vintage warm studio background
  const bgG = uid("phBg");
  let portrait = `<defs><radialGradient id="${bgG}" cx="50%" cy="42%" r="68%">`
    + `<stop offset="0" stop-color="#8c7564"/><stop offset=".6" stop-color="#5e4a3f"/><stop offset="1" stop-color="#332520"/>`
    + `</radialGradient></defs>`
    + fill(inD, `url(#${bgG})`);

  // 2. JACK (left: black suit, open white collar, laughing via legend-gr-jack2.mjs head!)
  const jx = pPt(0.32, 0.35)[0], jy = pPt(0.32, 0.35)[1], jk = 158 * s;
  const jNeck = absPoly([pPt(0.24, 0.42), pPt(0.40, 0.42), pPt(0.42, 0.56), pPt(0.23, 0.56)]);
  const jSuit = absCurve([pPt(-0.04, 1.05), pPt(0.02, 0.62), pPt(0.18, 0.52), pPt(0.44, 0.52), pPt(0.55, 0.64), pPt(0.54, 1.05)]);
  const jShirtV = absPoly([pPt(0.23, 0.51), pPt(0.42, 0.51), pPt(0.35, 0.72), pPt(0.30, 0.72)]);
  const jCollarL = absPoly([pPt(0.23, 0.49), pPt(0.27, 0.50), pPt(0.30, 0.63), pPt(0.20, 0.57)]);
  const jCollarR = absPoly([pPt(0.42, 0.49), pPt(0.38, 0.50), pPt(0.36, 0.63), pPt(0.45, 0.57)]);
  const jLapelL = absPoly([pPt(0.18, 0.52), pPt(0.25, 0.51), pPt(0.32, 0.78), pPt(0.20, 0.72)]);
  const jLapelR = absPoly([pPt(0.45, 0.52), pPt(0.39, 0.51), pPt(0.34, 0.78), pPt(0.46, 0.71)]);
  const jHeadRes = jackHead({ x: jx, y: jy, k: jk, yaw: 12, roll: 4, mode: "morning", expr: "laughing", tvRim: null });
  const jHeadSvg = warmVintageTone(reId(jHeadRes.back + jHeadRes.front, "pj"), false);

  portrait += `<path d="${jSuit}" fill="#262126" stroke="${INK}" stroke-width="${r1(3.2 * s)}" stroke-linejoin="round"/>`
    + fill(jLapelL, "#383238") + fill(jLapelR, "#342e35")
    + line(absPoly([pPt(0.18, 0.52), pPt(0.20, 0.72), pPt(0.32, 0.78), pPt(0.46, 0.71), pPt(0.45, 0.52)], false), INK, 2.6 * s)
    + fill(jShirtV, "#efe3ce")
    + fill(jNeck, "#cfa080")
    + fill(absPoly([pPt(0.25, 0.48), pPt(0.39, 0.48), pPt(0.34, 0.62), pPt(0.30, 0.62)]), "#d7a988")
    + `<path d="${jCollarL}" fill="#f4ead8" stroke="${INK}" stroke-width="${r1(2.4 * s)}" stroke-linejoin="round"/>`
    + `<path d="${jCollarR}" fill="#ebd9be" stroke="${INK}" stroke-width="${r1(2.4 * s)}" stroke-linejoin="round"/>`
    + line(`M${P(...pPt(0.11, 0.66))}L${P(...pPt(0.09, 1.02))}M${P(...pPt(0.33, 0.78))}L${P(...pPt(0.33, 1.02))}`, "#463e46", 2.4 * s, 0.62)
    + jHeadSvg;

  // 3. NELL (right: wavy copper hair, white hair flowers, sheer veil, BARE NECK, white gown, via nellHead!)
  const nx = pPt(0.70, 0.40)[0], ny = pPt(0.70, 0.40)[1], nk = 152 * s;
  const veilBack = absCurve([pPt(0.55, 0.28), pPt(0.76, 0.25), pPt(0.96, 0.50), pPt(1.00, 0.86), pPt(0.48, 0.80)]);
  const nDress = absCurve([pPt(0.43, 1.05), pPt(0.48, 0.64), pPt(0.58, 0.59), pPt(0.81, 0.59), pPt(0.92, 0.68), pPt(0.98, 1.05)]);
  const nNeck = absCurve([pPt(0.64, 0.49), pPt(0.76, 0.49), pPt(0.79, 0.62), pPt(0.69, 0.64), pPt(0.60, 0.62)]);
  const nHeadRes = nellHead({ x: nx, y: ny, k: nk, yaw: -10, tilt: -6, face: "tender", talk: 0.34, ribbon: "none", hair: "hang", light: { from: [nx - 180 * s, ny - 120 * s], a: 0.4 } });
  const nHeadSvg = warmVintageTone(reId(nHeadRes.svg, "pn"), true);

  // White hair blossoms at both temples (NO green leaves!)
  const blossom = (bx, by, r) => {
    let pet = "";
    for (let i = 0; i < 5; i++) {
      const a = (i * 72 - 18) * D2R;
      pet += `<circle cx="${r1(bx + Math.cos(a) * r * 0.56)}" cy="${r1(by + Math.sin(a) * r * 0.56)}" r="${r1(r * 0.48)}" fill="#f6ecda" stroke="${INK}" stroke-width="${r1(1.6 * s)}"/>`;
    }
    return pet + `<circle cx="${r1(bx)}" cy="${r1(by)}" r="${r1(r * 0.28)}" fill="#cfa044" stroke="${INK}" stroke-width="${r1(1.2 * s)}"/>`;
  };
  const hairFlowers = blossom(...pPt(0.57, 0.31), 13 * s) + blossom(...pPt(0.54, 0.35), 11 * s)
    + blossom(...pPt(0.83, 0.32), 13 * s) + blossom(...pPt(0.86, 0.36), 11 * s);

  portrait += fill(veilBack, "#efe5d5", 0.36)
    + line(absCurve([pPt(0.76, 0.26), pPt(0.94, 0.50), pPt(0.97, 0.84)], false), "#f6efe2", 3.4 * s, 0.78)
    + line(absCurve([pPt(0.56, 0.29), pPt(0.49, 0.54), pPt(0.49, 0.78)], false), "#f6efe2", 2.8 * s, 0.66)
    + `<path d="${nDress}" fill="#eee2cd" stroke="${INK}" stroke-width="${r1(3.2 * s)}" stroke-linejoin="round"/>`
    + fill(absPoly([pPt(0.43, 0.60), pPt(0.58, 0.60), pPt(0.54, 1.05), pPt(0.43, 1.05)]), "#c4b098", 0.42)
    + line(absCurve([pPt(0.57, 0.60), pPt(0.69, 0.65), pPt(0.82, 0.60)], false), "#9e8872", 2.8 * s, 0.76)
    + line(`M${P(...pPt(0.53, 0.70))}L${P(...pPt(0.49, 1.02))}M${P(...pPt(0.83, 0.70))}L${P(...pPt(0.88, 1.02))}`, "#b29c84", 2.6 * s, 0.68)
    + `<path d="${nNeck}" fill="#dfb396" stroke="${INK}" stroke-width="${r1(2.2 * s)}"/>` // BARE NECK
    + line(`M${P(...pPt(0.64, 0.60))}Q${P(...pPt(0.69, 0.625))} ${P(...pPt(0.75, 0.60))}`, "#b8896e", 1.8 * s, 0.58)
    + nHeadSvg + hairFlowers;

  // 4. White flower bouquet (ZERO green leaves!) + emerald bow & long ribbon #1f6b45 hanging down over lower edge!
  const bq = pPt(0.66, 0.76);
  const bqSpecs = [
    [-46, 8, 18], [46, 6, 18], [-28, -26, 19], [28, -24, 19], [-24, 24, 17], [24, 22, 17],
    [0, -4, 22], [0, -36, 17], [-50, -14, 15], [50, -14, 15], [0, 30, 16], [-18, -10, 16], [18, -8, 16],
  ];
  let bouquet = fill(ovalD(bq[0], bq[1] + 4 * s, 68 * s, 50 * s), "#523e32", 0.85);
  for (const [dx, dy, rr] of bqSpecs) bouquet += blossom(bq[0] + dx * s, bq[1] + dy * s, rr * s);

  const bowC = [bq[0], bq[1] + 44 * s];
  const tail1 = absCurve([[bowC[0] - 8 * s, bowC[1]], [bowC[0] - 20 * s, bowC[1] + 85 * s], [bowC[0] - 12 * s, hh - b + 20 * s], [bowC[0] + 10 * s, hh - b + 20 * s], [bowC[0] + 2 * s, bowC[1] + 85 * s], [bowC[0] + 6 * s, bowC[1]]]);
  const tail2 = absCurve([[bowC[0] + 4 * s, bowC[1]], [bowC[0] + 24 * s, bowC[1] + 82 * s], [bowC[0] + 30 * s, hh - b + 20 * s], [bowC[0] + 48 * s, hh - b + 20 * s], [bowC[0] + 40 * s, bowC[1] + 82 * s], [bowC[0] + 16 * s, bowC[1]]]);
  const bowLoopL = absCurve([[bowC[0] - 4 * s, bowC[1]], [bowC[0] - 46 * s, bowC[1] - 26 * s], [bowC[0] - 58 * s, bowC[1] + 4 * s], [bowC[0] - 42 * s, bowC[1] + 24 * s], [bowC[0] - 4 * s, bowC[1] + 6 * s]]);
  const bowLoopR = absCurve([[bowC[0] + 4 * s, bowC[1]], [bowC[0] + 48 * s, bowC[1] - 24 * s], [bowC[0] + 58 * s, bowC[1] + 6 * s], [bowC[0] + 40 * s, bowC[1] + 24 * s], [bowC[0] + 4 * s, bowC[1] + 6 * s]]);
  const ribbonSvg = `<path d="${tail2}" fill="${E.greenS}" stroke="${INK}" stroke-width="${r1(2.6 * s)}"/>`
    + `<path d="${tail1}" fill="#1f6b45" stroke="${INK}" stroke-width="${r1(2.6 * s)}"/>`
    + line(`M${P(bowC[0] - 4 * s, bowC[1] + 8 * s)}Q${P(bowC[0] - 14 * s, bowC[1] + 84 * s)} ${P(bowC[0] - 4 * s, hh - b + 14 * s)}`, E.greenL, 3.6 * s, 0.72)
    + `<path d="${bowLoopL}" fill="#1f6b45" stroke="${INK}" stroke-width="${r1(2.8 * s)}"/>`
    + `<path d="${bowLoopR}" fill="#1f6b45" stroke="${INK}" stroke-width="${r1(2.8 * s)}"/>`
    + line(`M${P(bowC[0] - 12 * s, bowC[1] - 4 * s)}Q${P(bowC[0] - 42 * s, bowC[1] - 12 * s)} ${P(bowC[0] - 46 * s, bowC[1] + 4 * s)}`, E.greenL, 3.2 * s, 0.65)
    + line(`M${P(bowC[0] + 12 * s, bowC[1] - 4 * s)}Q${P(bowC[0] + 42 * s, bowC[1] - 10 * s)} ${P(bowC[0] + 46 * s, bowC[1] + 6 * s)}`, E.greenL, 3.2 * s, 0.65)
    + `<path d="${ovalD(bowC[0], bowC[1] + 2 * s, 14 * s, 12 * s)}" fill="${E.greenS}" stroke="${INK}" stroke-width="${r1(2.8 * s)}"/>`;
  portrait += bouquet + ribbonSvg;

  // 5. Slanted glass reflection
  const glassRefl = fill(lens(...pPt(0.06, 0.88), ...pPt(0.84, 0.08), 32 * s), "#f2f6ff", 0.16)
    + fill(lens(...pPt(0.24, 0.94), ...pPt(0.94, 0.24), 13 * s), "#f2f6ff", 0.12);

  // 6. Dust layer + curved thumb wipe path (0..1) via SVG mask
  const thumbRaw = [pPt(0.16, 0.72), pPt(0.28, 0.50), pPt(0.46, 0.36), pPt(0.68, 0.38), pPt(0.80, 0.56), pPt(0.64, 0.76)];
  const tSample = samplePoly(thumbRaw, 18 * s);
  const cutCount = Math.max(2, Math.round(tSample.nodes.length * wp));
  const wipedNodes = wp > 0.01 ? tSample.nodes.slice(0, cutCount) : [];
  const thumbLocal = wp <= 0.01 ? thumbRaw[0] : tSample.at(tSample.total * wp);
  const wipedD = wipedNodes.length >= 2 ? absCurve(wipedNodes, false) : "";

  let dustSpecks = "";
  for (let i = 0; i < 95; i++) {
    const dx = lerp(-hw + b, hw - b, hash(601 + i * 3.7));
    const dy = lerp(-hh + b, hh - b, hash(701 + i * 5.3));
    const dr = lerp(1.2, 4.2, hash(801 + i * 2.9)) * s;
    dustSpecks += `<circle cx="${r1(dx)}" cy="${r1(dy)}" r="${r1(dr)}" fill="${i % 3 === 0 ? "#cabcb0" : "#8c7d72"}" opacity="${r1(lerp(0.22, 0.58, hash(901 + i)))}"/>`;
  }
  const wipeMask = `<defs><mask id="${mskId}">`
    + `<rect x="${r1(-hw)}" y="${r1(-hh)}" width="${r1(w)}" height="${r1(h)}" fill="#ffffff"/>`
    + (wipedD
      ? `<path d="${wipedD}" fill="none" stroke="#000000" stroke-width="${r1(172 * s)}" stroke-linecap="round" stroke-linejoin="round" opacity=".32"/>`
        + `<path d="${wipedD}" fill="none" stroke="#000000" stroke-width="${r1(136 * s)}" stroke-linecap="round" stroke-linejoin="round" opacity=".68"/>`
        + `<path d="${wipedD}" fill="none" stroke="#000000" stroke-width="${r1(106 * s)}" stroke-linecap="round" stroke-linejoin="round"/>`
      : "")
    + `</mask></defs>`;
  const dustLayer = wipeMask + `<g mask="url(#${mskId})">`
    + fill(inD, "#86776c", 0.52)
    + fill(absPoly([pPt(0, 0), pPt(1, 0), pPt(1, 0.22), pPt(0, 0.22)]), "#64564d", 0.28)
    + dustSpecks
    + `</g>`;

  // 7. Carved gold frame rails + 11 leaves/side + 4 corner scrolls + 7-leaf shell crown
  let carvings = "";
  const placeSide = (a, bPt, count, flipOut, skipMid = false) => {
    const ang = Math.atan2(bPt[1] - a[1], bPt[0] - a[0]) * (180 / Math.PI);
    const L = Math.hypot(bPt[0] - a[0], bPt[1] - a[1]), sx = L / count / 44;
    for (let i = 0; i < count; i++) {
      if (skipMid && i >= 4 && i <= 6) continue;
      const u = (i + 0.5) / count;
      carvings += `<use href="#${lfId}" transform="${tfUse(lerp(a[0], bPt[0], u), lerp(a[1], bPt[1], u), ang, sx * (i >= count * 0.5 ? -1 : 1), s * flipOut)}"/>`;
    }
  };
  placeSide([-hw + b * 0.5, -hh + b * 0.35], [hw - b * 0.5, -hh + b * 0.35], 11, 1, true);
  placeSide([-hw + b * 0.5, hh - b * 0.35], [hw - b * 0.5, hh - b * 0.35], 11, -1, false);
  placeSide([-hw + b * 0.35, -hh + b * 0.5], [-hw + b * 0.35, hh - b * 0.5], 12, -1, false);
  placeSide([hw - b * 0.35, -hh + b * 0.5], [hw - b * 0.35, hh - b * 0.5], 12, 1, false);

  carvings += `<use href="#${crId}" transform="${tfUse(-hw + 14 * s, -hh + 14 * s, 4, s)}"/>`
    + `<use href="#${crId}" transform="${tfUse(hw - 14 * s, -hh + 14 * s, 92, s)}"/>`
    + `<use href="#${crId}" transform="${tfUse(hw - 14 * s, hh - 14 * s, 182, s)}"/>`
    + `<use href="#${crId}" transform="${tfUse(-hw + 14 * s, hh - 14 * s, -88, s)}"/>`;

  // 7-leaf fluted shell crown with sculpted flanking baroque scrolls at top center
  let crown = "";
  for (const dir of [-1, 1]) {
    crown += `<path d="M${dir * 34},6C${dir * 52},-32 ${dir * 96},-36 ${dir * 100},-4C${dir * 100},20 ${dir * 72},24 ${dir * 64},6C${dir * 60},-4 ${dir * 72},-10 ${dir * 78},-4" fill="none" stroke="${INK}" stroke-width="19" stroke-linecap="round"/>`
      + `<path d="M${dir * 34},6C${dir * 52},-32 ${dir * 96},-36 ${dir * 100},-4C${dir * 100},20 ${dir * 72},24 ${dir * 64},6C${dir * 60},-4 ${dir * 72},-10 ${dir * 78},-4" fill="none" stroke="${G_MID}" stroke-width="12" stroke-linecap="round"/>`
      + `<path d="M${dir * 48},-14C${dir * 68},-32 ${dir * 90},-28 ${dir * 96},-8" fill="none" stroke="${G_LIT}" stroke-width="5.2" stroke-linecap="round"/>`;
  }
  for (const [deg, lenL, wid] of [[-56, 62, 20], [-37, 74, 22], [-18, 84, 23], [0, 92, 24], [18, 84, 23], [37, 74, 22], [56, 62, 20]]) {
    const a = (deg - 90) * D2R, ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux;
    const dLf = `M${P(nx * wid * 0.4, ny * wid * 0.4)}Q${P(ux * lenL * 0.62 + nx * wid, uy * lenL * 0.62 + ny * wid)} ${P(ux * lenL, uy * lenL)}Q${P(ux * lenL * 0.62 - nx * wid, uy * lenL * 0.62 - ny * wid)} ${P(-nx * wid * 0.4, -ny * wid * 0.4)}Z`;
    crown += `<path d="${dLf}" fill="${G_MID}" stroke="${INK}" stroke-width="4.4" stroke-linejoin="round"/>`
      + `<path d="M0,0L${P(ux * lenL * 0.78, uy * lenL * 0.78)}" fill="none" stroke="${G_DEP}" stroke-width="4.0" opacity=".82"/>`
      + `<path d="M${P(ux * lenL * 0.25 - nx * wid * 0.24, uy * lenL * 0.25 - ny * wid * 0.24)}Q${P(ux * lenL * 0.65 - nx * wid * 0.2, uy * lenL * 0.65 - ny * wid * 0.2)} ${P(ux * lenL * 0.88, uy * lenL * 0.88)}" fill="none" stroke="${G_LIT}" stroke-width="5.2" stroke-linecap="round"/>`;
  }
  const crownG = `<g transform="translate(0 ${r1(-hh + 26 * s)}) scale(${r1(s)})">${crown}`
    + `<path d="M-42,10Q0,-16 42,10Q0,24 -42,10Z" fill="${G_DEP}" stroke="${INK}" stroke-width="4.2"/>`
    + `<path d="M-28,4Q0,-10 28,4" fill="none" stroke="${G_LIT}" stroke-width="4.6" stroke-linecap="round"/>`
    + `</g>`;

  const midRect = [[-hw + b * 0.56, -hh + b * 0.56], [hw - b * 0.56, -hh + b * 0.56], [hw - b * 0.56, hh - b * 0.56], [-hw + b * 0.56, hh - b * 0.56]];
  const frameBase = `<path d="${outD}" fill="${G_MID}" stroke="${INK}" stroke-width="${r1(6.5 * s)}" stroke-linejoin="round"/>`
    + fill(absPoly([outRect[0], outRect[1], inRect[1], inRect[0]]), G_LIT, 0.34)
    + fill(absPoly([inRect[3], inRect[2], outRect[2], outRect[3]]), G_DEP, 0.64)
    + fill(absPoly([outRect[0], inRect[0], inRect[3], outRect[3]]), G_DEP, 0.44)
    + line(absPoly(midRect), G_DEP, 9.0 * s, 0.88)
    + line(absPoly(midRect), G_LIT, 3.2 * s, 0.68)
    + line(inD, G_LIT, 6.2 * s, 0.88)
    + carvings + crownG;

  // Inner rabbet shadow + glass + dust + outer ink
  const rabbetSh = fill(absPoly([inRect[0], inRect[1], [inRect[1][0], inRect[1][1] + 18 * s], [inRect[0][0], inRect[0][1] + 18 * s]]), E.black, 0.42)
    + fill(absPoly([inRect[0], [inRect[0][0] + 16 * s, inRect[0][1]], [inRect[3][0] + 16 * s, inRect[3][1]], inRect[3]]), E.black, 0.32);

  const svg = defs + `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(rot)})">`
    + fill(absPoly([[-hw + 12 * s, -hh + 16 * s], [hw + 14 * s, -hh + 16 * s], [hw + 14 * s, hh + 18 * s], [-hw + 12 * s, hh + 18 * s]]), E.black, 0.55)
    + frameBase
    + clip(inD, portrait + rabbetSh + glassRefl + dustLayer)
    + line(inD, INK, 4.6 * s, 0.96)
    + line(inD, G_HI, 1.8 * s, 0.52)
    + swell([outRect[1], outRect[2]], 4.0 * s, G_RIM, 0.45)
    + `</g>`;

  const toW = ([lx, ly]) => { const [rx, ry] = rotPt(lx, ly, rot); return [r1(x + rx), r1(y + ry)]; };
  return {
    svg,
    at: {
      lowerEdge: { left: toW([-hw, hh]), mid: toW([0, hh]), right: toW([hw, hh]) },
      thumbPath: thumbRaw.map(toW),
      thumbAt: toW(thumbLocal),
      bow: toW(bowC),
      ribbonEnd: toW([bowC[0] + 6 * s, hh - b]),
      corners: outRect.map(toW),
    },
  };
}

// ================================================================
// 4. GREEN SILK RIBBON: ribbonLoose & ribbonTaut
// ================================================================
function drawSilkBand(pts, w, { twists = 1.6, phase = 0, notchA = true, notchB = true, small = false } = {}) {
  const { nodes, total, n } = samplePoly(pts, Math.max(8, w * 0.22));
  const sw = clamp(w * 0.055, 1.1, 3.4);
  // Compute tangent, normal, and twist cos(phi) at every node
  const st = nodes.map((p, i) => {
    const a = nodes[Math.max(0, i - 1)], b = nodes[Math.min(n, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
    const u = i / Math.max(1, n);
    const phi = phase + u * Math.PI * twists;
    const c = Math.cos(phi);
    const hw = w * 0.5 * lerp(0.18, 1.0, Math.abs(c));
    return { p, tx: dx / L, ty: dy / L, nx: -dy / L, ny: dx / L, c, hw, u };
  });

  // Partition into continuous front (c>=0) and back (c<0) segments so dark turns tuck behind lit faces
  const segs = [];
  let cur = [st[0]], side = st[0].c >= 0;
  for (let i = 1; i < st.length; i++) {
    const ns = st[i].c >= 0;
    cur.push(st[i]);
    if (ns !== side || i === st.length - 1) {
      segs.push({ pts: cur, lit: side, first: segs.length === 0, last: i === st.length - 1 });
      cur = [st[i]];
      side = ns;
    }
  }
  // Draw dark underside segments first, lit segments over them
  const ordered = [...segs.filter((s) => !s.lit), ...segs.filter((s) => s.lit)];
  let out = "";
  for (const seg of ordered) {
    const P2 = seg.pts;
    if (P2.length < 2) continue;
    const leftE = [], rightE = [], midL = [], hiL = [];
    for (const q of P2) {
      leftE.push([q.p[0] + q.nx * q.hw, q.p[1] + q.ny * q.hw]);
      rightE.push([q.p[0] - q.nx * q.hw, q.p[1] - q.ny * q.hw]);
      midL.push([q.p[0] + q.nx * q.hw * 0.36, q.p[1] + q.ny * q.hw * 0.36]);
      hiL.push([q.p[0] - q.nx * q.hw * 0.32, q.p[1] - q.ny * q.hw * 0.32]);
    }
    // Swallowtail V-notch on outer ends
    const polyPts = [...leftE];
    if (seg.last && notchB) {
      const e = P2[P2.length - 1];
      polyPts.push([e.p[0] - e.tx * w * 0.42, e.p[1] - e.ty * w * 0.42]);
    }
    polyPts.push(...rightE.slice().reverse());
    if (seg.first && notchA) {
      const e = P2[0];
      polyPts.push([e.p[0] + e.tx * w * 0.42, e.p[1] + e.ty * w * 0.42]);
    }
    const bandD = absPoly(polyPts);
    const baseC = seg.lit ? E.green : E.greenS;
    const shC = seg.lit ? E.greenS : E.greenD;
    const hiC = seg.lit ? E.greenL : E.green;
    let inner = fill(absPoly([...leftE, ...midL.slice().reverse()]), shC, seg.lit ? 0.42 : 0.64)
      + line(absCurve(hiL, false), hiC, Math.max(1.4, w * 0.16), seg.lit ? 0.78 : 0.42);
    if (!small && seg.lit) {
      inner += line(absCurve(hiL, false), E.greenEdge, Math.max(0.8, w * 0.055), 0.72)
        + line(absCurve(midL, false), E.greenD, Math.max(0.7, w * 0.04), 0.38);
    }
    out += fill(bandD, baseC) + clip(bandD, inner)
      + `<path d="${bandD}" fill="none" stroke="${INK}" stroke-width="${r1(sw)}" stroke-linejoin="round"/>`;
  }
  return out;
}

export function ribbonLoose({ pts = null, w = 44, t = 0, ends = "notch" } = {}) {
  const defPts = pts ?? [
    [130, 1020], [210, 960], [330, 955], [440, 1015], [565, 1005], [660, 935], [785, 925], [915, 950],
  ];
  // Subtle organic wave with t
  const animPts = defPts.map(([px, py], i) => [
    px,
    py + (t ? Math.sin(t * 2.2 + i * 0.9) * w * 0.08 : 0),
  ]);
  const svg = drawSilkBand(animPts, w, {
    twists: 1.85, phase: 0.25 + t * 0.3,
    notchA: ends === "notch", notchB: ends === "notch", small: w < 22,
  });
  const a = animPts[0], b = animPts[animPts.length - 1], m = animPts[Math.floor(animPts.length * 0.5)];
  return { svg, at: { start: a.map(r1), end: b.map(r1), a: a.map(r1), b: b.map(r1), mid: m.map(r1) } };
}

export function ribbonTaut({ a = [140, 960], b = [940, 960], w = 44, cut = 0, t = 0 } = {}) {
  const c = clamp(cut);
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
  const ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const mid = [(a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5];
  const sw = clamp(w * 0.055, 1.1, 3.2);

  if (c < 0.02) {
    // Stretched taut silk band with slight center waisting & tension creases
    const N = 16, topE = [], botE = [], hiE = [], shE = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N, pinch = 1 - 0.14 * Math.sin(u * Math.PI);
      const hw = w * 0.5 * pinch, bx = lerp(a[0], b[0], u), by = lerp(a[1], b[1], u);
      topE.push([bx + nx * hw, by + ny * hw]);
      botE.push([bx - nx * hw, by - ny * hw]);
      hiE.push([bx + nx * hw * 0.42, by + ny * hw * 0.42]);
      shE.push([bx - nx * hw * 0.48, by - ny * hw * 0.48]);
    }
    const bandD = absPoly([...topE, ...botE.reverse()]);
    const inner = fill(absPoly([...shE, ...botE]), E.greenS, 0.72)
      + line(absCurve(hiE, false), E.greenL, Math.max(2, w * 0.22), 0.84)
      + line(absCurve(hiE, false), E.greenEdge, Math.max(0.9, w * 0.07), 0.75)
      + line(absCurve(shE, false), E.greenD, Math.max(1.0, w * 0.08), 0.55)
      + line(`M${P(...a)}L${P(...b)}`, E.greenS, Math.max(0.9, w * 0.05), 0.48);
    const svg = fill(bandD, E.green) + clip(bandD, inner)
      + `<path d="${bandD}" fill="none" stroke="${INK}" stroke-width="${r1(sw)}" stroke-linejoin="round"/>`;
    return { svg, at: { a: a.map(r1), b: b.map(r1), endA: a.map(r1), endB: b.map(r1), cutAt: mid.map(r1), tipA: mid.map(r1), tipB: mid.map(r1) } };
  }

  // Cut > 0: both halves spring back toward a and b and curl into graceful 3D silk spirals
  const recoil = sm(0.02, 1, c);
  const buildHalf = (anchor, dir, curlSign) => {
    const reach = L * lerp(0.49, 0.26, recoil);
    const curlAmt = recoil * 3.15;
    const pts = [];
    for (let i = 0; i <= 5; i++) {
      const u = i / 5, s0 = u * reach * 0.56;
      const whip = Math.sin(u * Math.PI) * curlSign * w * 0.42 * recoil;
      pts.push([anchor[0] + ux * dir * s0 + nx * whip, anchor[1] + uy * dir * s0 + ny * whip]);
    }
    const base = pts[pts.length - 1];
    let cx = base[0], cy = base[1], ang = Math.atan2(uy * dir, ux * dir);
    const steps = 16, segLen = (reach * 0.62 + recoil * w * 2.8) / steps;
    for (let i = 1; i <= steps; i++) {
      const f = i / steps;
      ang += curlSign * (curlAmt / steps) * (0.55 + 0.9 * f);
      const stepR = segLen * lerp(1.0, 0.72, f * recoil);
      cx += Math.cos(ang) * stepR;
      cy += Math.sin(ang) * stepR;
      pts.push([cx, cy]);
    }
    return {
      pts,
      svg: drawSilkBand(pts, w * lerp(0.92, 0.86, recoil), {
        twists: lerp(0.35, 1.35, recoil), phase: curlSign > 0 ? 0.12 : 0.42,
        notchA: false, notchB: false, small: w < 22,
      }),
      tip: pts[pts.length - 1],
    };
  };

  const hA = buildHalf(a, 1, -1), hB = buildHalf(b, -1, 1);
  // Trailing snapped silk fibers when freshly cut (0 < c < 0.72)
  let fibers = "";
  if (c < 0.72) {
    const fa = 1 - sm(0.25, 0.72, c);
    for (let i = 0; i < 4; i++) {
      const off = (i - 1.5) * w * 0.18;
      const p1 = [hA.tip[0] + nx * off, hA.tip[1] + ny * off];
      const p2 = [hB.tip[0] + nx * off, hB.tip[1] + ny * off];
      if (c < 0.28) {
        const m1 = [(p1[0] + p2[0]) * 0.5 + nx * off * 0.4, (p1[1] + p2[1]) * 0.5 + ny * off * 0.4];
        fibers += line(`M${P(...p1)}Q${P(...m1)} ${P(...p2)}`, E.greenEdge, 1.6, 0.85 * fa);
      } else {
        const d1 = w * 0.48 * (1 - c * 0.5);
        fibers += line(`M${P(...p1)}Q${P(p1[0] + ux * d1, p1[1] - ny * d1 * 0.5)} ${P(p1[0] + ux * d1 * 1.4, p1[1] + ny * d1 * 0.3)}`, E.greenEdge, 1.5, 0.8 * fa)
          + line(`M${P(...p2)}Q${P(p2[0] - ux * d1, p2[1] + ny * d1 * 0.5)} ${P(p2[0] - ux * d1 * 1.4, p2[1] - ny * d1 * 0.3)}`, E.greenEdge, 1.5, 0.8 * fa);
      }
    }
  }
  const svg = hA.svg + hB.svg + fibers;
  return {
    svg,
    at: { a: a.map(r1), b: b.map(r1), endA: a.map(r1), endB: b.map(r1), cutAt: mid.map(r1), tipA: hA.tip.map(r1), tipB: hB.tip.map(r1) },
  };
}

// ================================================================
// 5. TORN TIE THREADS MACRO CLOSE-UP (900 px wide, TIE_PAL, snaps at .15, .3, .45, .6)
// ================================================================
export function threads({ x = 540, y = 960, w = 900, torn = 0, t = 0 } = {}) {
  const s = w / 900, h = 620 * s, hw = w * 0.5, hh = h * 0.5;
  const tn = clamp(torn);
  const patId = uid("thWv"), clpId = uid("thCl"), gBg = uid("thBg"), gBl = uid("thBl");
  const rim = TIE_PAL.rimTv, shine = E.greenEdge;

  // Crisp high-contrast slanted twill silk weave pattern (TIE_PAL)
  const defs = `<defs>`
    + `<pattern id="${patId}" width="${r1(20 * s)}" height="${r1(20 * s)}" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)">`
    + `<rect width="${r1(20 * s)}" height="${r1(20 * s)}" fill="${TIE_PAL.mid}"/>`
    + `<path d="M0,${r1(4.5 * s)}H${r1(20 * s)}M0,${r1(14.5 * s)}H${r1(20 * s)}" stroke="${TIE_PAL.rimWarm}" stroke-width="${r1(3.6 * s)}" opacity=".82"/>`
    + `<path d="M0,${r1(9.5 * s)}H${r1(20 * s)}M0,${r1(19.5 * s)}H${r1(20 * s)}" stroke="${TIE_PAL.deep}" stroke-width="${r1(3.2 * s)}" opacity=".88"/>`
    + `<path d="M${r1(4 * s)},0V${r1(20 * s)}M${r1(14 * s)},0V${r1(20 * s)}" stroke="${TIE_PAL.shd}" stroke-width="${r1(1.6 * s)}" opacity=".58"/>`
    + `<path d="M${r1(2 * s)},${r1(4.5 * s)}H${r1(8 * s)}M${r1(12 * s)},${r1(14.5 * s)}H${r1(18 * s)}" stroke="${E.greenL}" stroke-width="${r1(1.8 * s)}" opacity=".62"/>`
    + `</pattern>`
    + `<linearGradient id="${gBg}" x1="0" y1="${r1(y - hh)}" x2="0" y2="${r1(y + hh)}" gradientUnits="userSpaceOnUse">`
    + `<stop offset="0" stop-color="${TIE_PAL.deep}" stop-opacity=".62"/><stop offset=".32" stop-color="${TIE_PAL.mid}" stop-opacity="0"/>`
    + `<stop offset=".68" stop-color="${TIE_PAL.mid}" stop-opacity="0"/><stop offset="1" stop-color="${TIE_PAL.deep}" stop-opacity=".68"/>`
    + `</linearGradient>`
    + `<linearGradient id="${gBl}" x1="${r1(x - hw)}" y1="${r1(y - 120 * s)}" x2="${r1(x - hw)}" y2="${r1(y + 80 * s)}" gradientUnits="userSpaceOnUse">`
    + `<stop offset="0" stop-color="#191d2a"/><stop offset=".48" stop-color="#4e5870"/><stop offset=".82" stop-color="#d2e0f6"/><stop offset="1" stop-color="${E.glint}"/>`
    + `</linearGradient>`
    + `<clipPath id="${clpId}"><rect x="${r1(x - hw)}" y="${r1(y - hh)}" width="${r1(w)}" height="${r1(h)}" rx="${r1(16 * s)}"/></clipPath>`
    + `</defs>`;

  // Tear slit opens progressively from left to right as torn increases
  const apexX = x + lerp(-210, 315, clamp(tn * 1.28)) * s;
  const slitOpen = lerp(18, 175, clamp(tn * 1.38)) * s;
  const topEdge = [
    [x - hw - 10 * s, y - slitOpen],
    [lerp(x - hw, apexX, 0.35), y - slitOpen * 0.86],
    [lerp(x - hw, apexX, 0.70), y - slitOpen * 0.46],
    [apexX, y],
  ];
  const botEdge = [
    [apexX, y],
    [lerp(x - hw, apexX, 0.70), y + slitOpen * 0.48],
    [lerp(x - hw, apexX, 0.35), y + slitOpen * 0.88],
    [x - hw - 10 * s, y + slitOpen * 1.04],
  ];
  const slitD = absCurve([...topEdge, ...botEdge]);

  // Frayed micro-fibers along torn silk edges
  let frayD = "";
  for (let i = 0; i < 24; i++) {
    const u = i / 23, fx = lerp(x - hw + 10 * s, apexX - 18 * s, u);
    const fyT = y - slitOpen * (1 - u * 0.92), fyB = y + slitOpen * (1 - u * 0.92) * 1.04;
    const fl = (10 + hash(701 + i * 3.1) * 16) * s;
    frayD += `M${P(fx, fyT)}L${P(fx - fl * 0.4, fyT + fl)}M${P(fx, fyB)}L${P(fx - fl * 0.4, fyB - fl)}`;
  }

  const boxD = `M${P(x - hw, y - hh)}h${r1(w)}v${r1(h)}h${r1(-w)}Z`;
  let fabric = fill(boxD, `url(#${patId})`) + fill(boxD, `url(#${gBg})`)
    + fill(absCurve([[x - hw, y - hh], [x + hw, y - hh], [x + hw, y - 165 * s], [x - hw, y - 95 * s]]), TIE_PAL.deep, 0.34)
    + fill(absCurve([[x - hw, y + 125 * s], [x + hw, y + 185 * s], [x + hw, y + hh], [x - hw, y + hh]]), TIE_PAL.deep, 0.42)
    + line(`M${P(x - hw, y - 140 * s)}Q${P(x, y - 190 * s)} ${P(x + hw, y - 130 * s)}`, E.greenL, 10 * s, 0.32)
    + line(`M${P(x - hw, y + 160 * s)}Q${P(x, y + 205 * s)} ${P(x + hw, y + 150 * s)}`, rim, 5 * s, 0.24)
    + fill(slitD, TIE_PAL.gapBg)
    + line(frayD, TIE_PAL.rimWarm, 2.2 * s, 0.65)
    + line(absCurve(topEdge, false), TIE_PAL.ink, 5.5 * s, 0.96)
    + line(absCurve(botEdge, false), TIE_PAL.ink, 5.5 * s, 0.96)
    + line(absCurve(topEdge, false), E.greenL, 2.4 * s, 0.68)
    + line(absCurve(botEdge, false), TIE_PAL.rimWarm, 2.4 * s, 0.58);

  // Razor-sharp pointed steel scissor blade wedge slicing across the tie
  const bTipX = apexX - 10 * s, bTipY = y + 2 * s;
  const bladePts = [
    [x - hw - 40 * s, y - 118 * s],
    [lerp(x - hw, bTipX, 0.62), y - 54 * s],
    [bTipX, bTipY],
    [lerp(x - hw, bTipX, 0.65), y + 26 * s],
    [x - hw - 40 * s, y + 48 * s],
  ];
  const bladeD = absPoly(bladePts);
  const bevD = absPoly([[x - hw - 40 * s, y - 2 * s], [lerp(x - hw, bTipX, 0.62), y - 6 * s], [bTipX, bTipY], [lerp(x - hw, bTipX, 0.65), y + 26 * s], [x - hw - 40 * s, y + 48 * s]]);
  let bScr = "";
  for (let i = 0; i < 20; i++) {
    const sx = lerp(x - hw, bTipX - 36 * s, hash(501 + i * 3.7));
    const sy = lerp(y - 72 * s, y + 32 * s, hash(541 + i * 5.1));
    bScr += `M${P(sx, sy)}L${P(sx + 54 * s, sy - 12 * s)}`;
  }
  const bladeSvg = fill(bladeD, `url(#${gBl})`)
    + clip(bladeD, fill(bevD, mix(M.steelL, E.glint, 0.42), 0.78) + line(bScr, "#2d3548", 1.9 * s, 0.50))
    + line(`M${P(x - hw - 30 * s, y + 46 * s)}L${P(lerp(x - hw, bTipX, 0.65), y + 25 * s)}L${P(bTipX, bTipY)}`, E.glint, 4.2 * s, 0.96)
    + `<path d="${bladeD}" fill="none" stroke="${INK}" stroke-width="${r1(4.8 * s)}" stroke-linejoin="round"/>`;

  // Single luminous silk threads snapping progressively at .15, .3, .45, .6
  const specs = [
    { u: 0.14, snap: 0.11, w: 8.2, curl: 1.0, seed: 11 },
    { u: 0.23, snap: 0.14, w: 4.5, curl: -0.9, seed: 23 },
    { u: 0.33, snap: 0.26, w: 8.6, curl: -1.0, seed: 37 },
    { u: 0.42, snap: 0.29, w: 4.6, curl: 0.85, seed: 47 },
    { u: 0.52, snap: 0.41, w: 8.4, curl: 1.0, seed: 59 },
    { u: 0.61, snap: 0.44, w: 4.6, curl: -0.9, seed: 71 },
    { u: 0.71, snap: 0.56, w: 8.8, curl: -1.0, seed: 83 },
    { u: 0.80, snap: 0.59, w: 4.8, curl: 0.9, seed: 97 },
    { u: 0.90, snap: 0.74, w: 7.8, curl: 1.0, seed: 109 },
  ];

  let threadSvg = "";
  const snaps = [];
  for (const sp of specs) {
    const tx = lerp(x - hw + 55 * s, x + 265 * s, sp.u);
    if (tx > apexX - 4 * s) continue;
    const fApex = clamp((tx - (x - hw)) / Math.max(1, apexX - (x - hw)));
    const yT = y - slitOpen * (1 - fApex * 0.92);
    const yB = y + slitOpen * (1 - fApex * 0.92) * 1.04;
    const tw = sp.w * s;
    const isSnapped = tn >= sp.snap;
    snaps.push({ x: r1(tx), y: r1(y), snapped: isSnapped, at: sp.snap });

    if (!isSnapped) {
      const pull = sm(sp.snap - 0.16, sp.snap, tn) * 44 * s;
      const mx = tx + pull, my = y + (hash(sp.seed) - 0.5) * 18 * s;
      const d = `M${P(tx, yT - 10 * s)}Q${P(mx, my)} ${P(tx, yB + 10 * s)}`;
      threadSvg += line(d, TIE_PAL.ink, tw + 4.2 * s, 0.96)
        + line(d, mix(TIE_PAL.lit, E.greenL, 0.5), tw, 1)
        + line(d, mix(shine, rim, 0.45), tw * 0.48, 0.78 + 0.22 * (pull / (44 * s + 1)));
    } else {
      const prog = sm(sp.snap, sp.snap + 0.14, tn);
      const drawCurl = (ax, ay, dirY, dirX) => {
        const pts = [[ax, ay - dirY * 14 * s]];
        let px = ax, py = ay, ang = dirY > 0 ? Math.PI * 0.48 : -Math.PI * 0.48;
        const nSt = 12, lenT = lerp(118, 92, prog) * s * (0.82 + 0.36 * hash(sp.seed + dirY));
        const turn = (1.8 + prog * 3.9) * dirX;
        for (let k = 1; k <= nSt; k++) {
          const f = k / nSt;
          ang += (turn / nSt) * (0.42 + 1.25 * f);
          const step = (lenT / nSt) * lerp(1.0, 0.58, f);
          px += Math.cos(ang) * step + Math.sin(t * 3 + sp.seed) * 1.2 * s * f;
          py += Math.sin(ang) * step;
          pts.push([px, py]);
        }
        const cd = absCurve(pts, false);
        const hiPts = pts.slice(Math.floor(nSt * 0.25));
        const tip = pts[pts.length - 1];
        return line(cd, TIE_PAL.ink, tw + 4.0 * s, 0.96)
          + line(cd, mix(TIE_PAL.lit, E.greenL, 0.6), tw, 1)
          + line(absCurve(hiPts, false), shine, tw * 0.52, 0.95)
          + line(absCurve(hiPts.slice(2), false), rim, tw * 0.32, 0.88)
          + `<circle cx="${r1(tip[0])}" cy="${r1(tip[1])}" r="${r1(tw * 0.48)}" fill="${E.glint}" opacity=".90"/>`;
      };
      threadSvg += drawCurl(tx, yT, 1, sp.curl) + drawCurl(tx, yB, -1, -sp.curl);
    }
  }

  const svg = defs + `<g clip-path="url(#${clpId})">${fabric}${bladeSvg}${threadSvg}</g>`
    + `<rect x="${r1(x - hw)}" y="${r1(y - hh)}" width="${r1(w)}" height="${r1(h)}" rx="${r1(16 * s)}" fill="none" stroke="${INK}" stroke-width="${r1(4.5 * s)}"/>`;
  return {
    svg,
    at: { bladeTip: [r1(bTipX), r1(bTipY)], bladeEdge: [r1(bTipX - 20 * s), r1(y + 18 * s)], cutY: r1(y), center: [r1(x), r1(y)], snaps },
  };
}
