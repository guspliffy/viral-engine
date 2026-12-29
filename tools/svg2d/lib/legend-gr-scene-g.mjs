// The Green Ribbon: SHOTS 27-30 (other side, one hand, forgive, let go & tie loop).
// ============================== USAGE ==============================
//   board.mjs calls draw(shot, t, x) -> svg body (set, people, light). HAS = [27, 28, 29, 30].
//   x = board kit: s, d, t0, t1, framing, f0, f1, talk(id, t), at(id), voEnd(id), mark(name, i), marks(name), finish.
//   All times come from timing.json through x; no board time or shot length is typed here.
// ===================================================================
import * as GR from "./legend-gr-look.mjs";
import * as RM from "./legend-gr-room.mjs";
import { nell, nellHead } from "./legend-gr-nell.mjs";
import { jack } from "./legend-gr-jackbody.mjs";
import { head as jackHead, JACK_MOODS } from "./legend-gr-jack2.mjs";
import { drawTieAndHead, TIE_PAL } from "./legend-gr-jack-tie.mjs";
import * as PR from "./legend-gr-props.mjs";

const { clamp, lerp, sm, r1, line, swell, fill, curve, uid } = GR;
const r3 = (n) => Math.round(n * 1000) / 1000;
const op3 = (n) => clamp(n).toFixed(3);
const P = (x, y) => `${r1(x)},${r1(y)}`;
const pendulum = (dt, freq = 1.55, decay = 2.8) => (dt <= 0 ? 0 : Math.exp(-dt * decay) * Math.sin(dt * Math.PI * 2 * freq));
const tvFlicker = (t) => 0.85 + 0.08 * Math.sin(t * 27.3 + 0.4) + 0.05 * Math.sin(t * 59.1 + 1.9) + 0.02 * Math.sin(t * 103.7);
const allRoom = (R) => R.back + (R.mid ?? "") + (R.tv ?? "") + (R.chairFront ?? "");
const extractDefs = (g) => (g.match(/<defs>[\s\S]*?<\/defs>/g) ?? []).join("");
const T = (cx, cy, s, g, ox = 540, oy = 960, r = 0) =>
  `<g transform="translate(${r1(ox)} ${r1(oy)}) rotate(${r1(r)}) scale(${r3(s)}) translate(${r1(-cx)} ${r1(-cy)})">${g}</g>`;

function camTransform({ s = 1, cx = 540, cy = 960, tx = 0, ty = 0, rot = 0 } = {}) {
  const parts = [];
  if (Math.abs(tx) > 0.05 || Math.abs(ty) > 0.05) parts.push(`translate(${r1(tx)} ${r1(ty)})`);
  if (Math.abs(rot) > 0.005) parts.push(`rotate(${r1(rot)} ${r1(cx)} ${r1(cy)})`);
  if (Math.abs(s - 1) > 0.0005) parts.push(`translate(${r1(cx)} ${r1(cy)}) scale(${Math.round(s * 10000) / 10000}) translate(${r1(-cx)} ${r1(-cy)})`);
  return parts.join(" ");
}
const wrapCam = (cam, inner) => {
  const tr = camTransform(cam);
  return tr ? `<g transform="${tr}">${inner}</g>` : inner;
};

// One arm of jack() turned round the hand (cuffs stay outside the picture, as staged in g-h.mjs)
function povHand(side, at, rot, k = 860) {
  const o = side === "L"
    ? { handL: { at, pose: "pull" }, handR: { at: [-3000, at[1]], pose: "limp" } }
    : { handR: { at, pose: "pull" }, handL: { at: [4000, at[1]], pose: "limp" } };
  const j = jack({ x: at[0], y: at[1] + 900, k, pose: "stand", mode: "tv", ...o });
  return `<g transform="rotate(${r1(rot)} ${r1(at[0])} ${r1(at[1])})">${extractDefs(j.back + j.front)}${j.hands}</g>`;
}

// ---------------------------------------------------------------- helpers for story details
// 27 B: ribbon give crease under band + one frayed green thread standing up clearly against her pale skin
function bowGiveAndThread(cx, cy, givePx, popU, t) {
  const vib = Math.sin(t * 21) * 2.4 * popU;
  const gapH = clamp(givePx * 0.55, 0, 14);
  let out = "";
  if (gapH > 0.5) {
    const gapD = curve([
      [cx - 145, cy - 26], [cx - 55, cy - 2 + gapH], [cx + 55, cy - 2 + gapH], [cx + 145, cy - 26],
      [cx + 58, cy - 11], [cx - 58, cy - 11],
    ], true);
    out += fill(gapD, "#160a10", 0.68);
  }
  if (popU > 0.02) {
    // Rises upward-right from the top of the green ribbon/bow cleanly onto her pale neck skin (high contrast!)
    const bx = cx + 44, by = cy - 22 + givePx * 0.35;
    const h = lerp(16, 108, popU);
    const tip = [bx + 54 * popU + vib, by - h];
    const p1 = [bx + 18 * popU, by - h * 0.42];
    const p2 = [bx + 42 * popU + vib * 0.6, by - h * 0.80];
    const thD = curve([[bx, by], p1, p2, tip], false);
    const curlD = curve([tip, [tip[0] + 16 * popU, tip[1] - 8 * popU], [tip[0] + 22 * popU, tip[1] + 12 * popU]], false);
    const th2D = curve([[bx - 12, by + 2], [bx + 8 * popU, by - h * 0.30], [bx + 26 * popU + vib * 0.5, by - h * 0.56]], false);
    out += line(thD, GR.E.ink, 10.5, 0.96) + line(thD, "#2b8560", 6.2, 1) + line(thD, "#7ce0b4", 2.4, 0.92)
      + line(curlD, GR.E.ink, 8.2, 0.94) + line(curlD, "#3da87e", 4.4, 0.98)
      + line(th2D, GR.E.ink, 7.0, 0.86) + line(th2D, "#247052", 3.8, 0.94);
  }
  return out;
}

// 27 B: delicate translucent tear (60% width, half see-through, one light line) falling straight down from her right eye
function tear27B(nl, tiltDeg, run, k = 1200) {
  const r = clamp(run);
  if (r <= 0.01) return "";
  const eye = nl.eyes?.[0] ?? [400, 520];
  const rad = (tiltDeg * Math.PI) / 180;
  const dx0 = 118 * (k / 1000), dy0 = 37 * (k / 1000);
  const sx = eye[0] + dx0 * Math.cos(rad) - dy0 * Math.sin(rad);
  const sy = eye[1] + dx0 * Math.sin(rad) + dy0 * Math.cos(rad);
  const chinY = nl.chin?.[1] ?? (sy + 480);
  const extent = clamp(chinY - sy - 42, 60, 520);
  const end = r * extent;
  if (end < 8) return "";

  const bead = sm(0, 36, end);
  const z = Math.max(4, end - 10 * bead);
  const nSeg = 9;
  const ctr = [], L = [], R = [], hiPts = [];
  for (let i = 0; i <= nSeg; i++) {
    const u = i / nSeg;
    const yy = u * z;
    const wx = 2.6 * Math.sin(yy / 42) * sm(0, 70, yy);
    // 60% of original 15.6 px tear width -> ~4.5 px half-width tapering smoothly
    const hw = lerp(2.8, 4.6, u) * (0.92 + 0.14 * Math.cos(yy / 24));
    ctr.push([sx + wx, sy + yy]);
    L.push([sx + wx - hw, sy + yy]);
    R.push([sx + wx + hw, sy + yy]);
    hiPts.push([sx + wx - hw * 0.34, sy + yy]);
  }
  const bodyD = curve([...L, ...R.reverse()], true);
  const hiD = curve(hiPts, false);
  const bx = sx + 2.6 * Math.sin(z / 42) * sm(0, 70, z);
  const by = sy + end;
  const rx = 6.8 * bead, ry = 11.5 * bead;
  const dropD = `M${P(bx, by - ry * 1.45)} Q${P(bx - rx * 1.15, by - ry * 0.15)} ${P(bx - rx * 0.92, by + ry * 0.42)} `
    + `C${P(bx - rx * 0.65, by + ry * 1.12)} ${P(bx + rx * 0.65, by + ry * 1.12)} ${P(bx + rx * 0.92, by + ry * 0.42)} `
    + `Q${P(bx + rx * 1.15, by - ry * 0.15)} ${P(bx, by - ry * 1.45)} Z`;
  const dropHi = `M${P(bx - rx * 0.32, by - ry * 0.55)} Q${P(bx - rx * 0.52, by + ry * 0.25)} ${P(bx - rx * 0.12, by + ry * 0.68)}`;
  return `<path d="${bodyD}" fill="#745168" opacity="${op3(0.22)}"/>`
    + `<path d="${bodyD}" fill="#e6edf8" opacity="${op3(0.46)}"/>`
    + `<path d="${hiD}" fill="none" stroke="#fffdf8" stroke-width="2.2" stroke-linecap="round" opacity="${op3(0.84)}"/>`
    + (bead > 0.02
      ? `<path d="${dropD}" fill="#745168" opacity="${op3(0.24 * bead)}"/>`
        + `<path d="${dropD}" fill="#e6edf8" opacity="${op3(0.48 * bead)}"/>`
        + `<path d="${dropHi}" fill="none" stroke="#fffdf8" stroke-width="2.1" stroke-linecap="round" opacity="${op3(0.86 * bead)}"/>`
      : "");
}

// 28 A: one torn light-green thread curling up ~90 px from the right edge of the tie just under his fist against the pale shirt
function tornThread28A(ax, ay, u, t) {
  const c = sm(0.0, 1.0, u);
  const vib = Math.sin(t * 32) * 2.4 * (1 - 0.55 * c);
  // Root sits flush on the right edge of the green tie cleanly below his fist; curls ~95 px up-right onto the bright cream shirt
  const p0 = [ax, ay];
  const p1 = [ax + lerp(16, 26, c), ay + lerp(2, 4, c) + vib * 0.3];
  const p2 = [ax + lerp(34, 58, c), ay - lerp(6, 14, c) + vib * 0.7];
  const p3 = [ax + lerp(44, 72, c) + vib, ay - lerp(18, 42, c)];
  const p4 = [ax + lerp(36, 56, c) + vib * 0.8, ay - lerp(24, 58, c)];
  const d = curve(c > 0.10 ? [p0, p1, p2, p3, p4] : [p0, p1, p2], false);
  return `<path d="${d}" fill="none" stroke="${GR.E.ink}" stroke-width="8.4" stroke-linecap="round" opacity="${op3(0.95)}"/>`
    + `<path d="${d}" fill="none" stroke="#64dfaa" stroke-width="5.0" stroke-linecap="round" opacity="${op3(1.0)}"/>`
    + `<path d="${d}" fill="none" stroke="#b6fae0" stroke-width="2.0" stroke-linecap="round" opacity="${op3(0.90)}"/>`;
}

// 28 B: lower-right corner — his green tie tail clutched by two fingers of his left hand (gold ring!)
function tieTailCorner28(t) {
  const sk = JACK_MOODS.tv.skin, rg = JACK_MOODS.tv.ring, rimC = JACK_MOODS.tv.rim;
  const tx = Math.sin(t * 24) * 2.2, ty = Math.cos(t * 19) * 1.8;
  // Green silk tie tail pulled cleanly into lower-right corner (fully visible inside cam push)
  const tieD = curve([
    [1120, 1465], [945 + tx, 1620 + ty], [848 + tx, 1815 + ty], [895 + tx, 1965],
    [1125, 1965], [1125, 1620],
  ], true);
  const fold1 = curve([[1075, 1525], [945 + tx, 1675 + ty], [898 + tx, 1885]], false);
  const fold2 = curve([[1110, 1615], [1005 + tx, 1755 + ty], [968 + tx, 1935]], false);
  const rim = curve([[1080, 1490], [952 + tx, 1622 + ty], [860 + tx, 1798 + ty]], false);
  const tieSvg = fill(tieD, TIE_PAL.mid)
    + GR.clip(tieD, line(fold1, TIE_PAL.deep, 26, 0.70) + line(fold2, TIE_PAL.lit, 16, 0.60) + line(rim, TIE_PAL.rimTv, 8, 0.68))
    + line(tieD, GR.E.ink, 5.6, 0.96);

  // Two left-hand fingers + outer hand edge entering from lower-right frame edge (no stump, one outline, gold ring)
  const handD = curve([
    [1130, 1630], [985 + tx, 1618 + ty], [912 + tx, 1640 + ty], [872 + tx, 1682 + ty], [890 + tx, 1728 + ty],
    [965 + tx, 1736 + ty], [902 + tx, 1754 + ty], [864 + tx, 1798 + ty], [888 + tx, 1848 + ty],
    [985 + tx, 1860 + ty], [1130, 1920],
  ], true);
  const shD = curve([[1130, 1708], [985 + tx, 1712 + ty], [896 + tx, 1724 + ty], [978 + tx, 1748 + ty], [894 + tx, 1838 + ty], [1130, 1905]], true);
  const nail1 = curve([[884 + tx, 1670 + ty], [912 + tx, 1656 + ty], [922 + tx, 1692 + ty], [892 + tx, 1706 + ty]], true);
  const nail2 = curve([[878 + tx, 1788 + ty], [908 + tx, 1774 + ty], [920 + tx, 1810 + ty], [888 + tx, 1824 + ty]], true);
  const ringD = curve([
    [972 + tx, 1748 + ty], [994 + tx, 1745 + ty], [1004 + tx, 1798 + ty], [992 + tx, 1852 + ty],
    [968 + tx, 1854 + ty], [980 + tx, 1800 + ty],
  ], true);
  const handSvg = fill(handD, sk.f)
    + GR.clip(handD, fill(shD, sk.s, 0.72) + line(curve([[992 + tx, 1624 + ty], [912 + tx, 1644 + ty], [878 + tx, 1678 + ty]], false), rimC, 6.0, 0.75))
    + fill(nail1, sk.l, 0.65) + line(nail1, GR.E.ink, 2.4, 0.68)
    + fill(nail2, sk.l, 0.65) + line(nail2, GR.E.ink, 2.4, 0.68)
    + fill(ringD, rg.f) + line(curve([[984 + tx, 1756 + ty], [992 + tx, 1798 + ty], [984 + tx, 1842 + ty]], false), rg.l, 6.2, 0.94)
    + line(ringD, GR.E.ink, 3.4, 0.95)
    + line(handD, GR.E.ink, 5.8, 0.96);
  return tieSvg + handSvg;
}

// 28 B: ONE continuous 60 px flat emerald silk band (short end behind fist -> up over her neck -> slides off right onto carpet)
function flatBand28B(pts, w = 60) {
  const n = pts.length;
  const L = [], R = [], mid = [], hi = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const hw = w * 0.5;
    L.push([pts[i][0] + nx * hw, pts[i][1] + ny * hw]);
    R.push([pts[i][0] - nx * hw, pts[i][1] - ny * hw]);
    mid.push([pts[i][0] - nx * hw * 0.08, pts[i][1] - ny * hw * 0.08]);
    hi.push([pts[i][0] + nx * hw * 0.44, pts[i][1] + ny * hw * 0.44]);
  }
  const d = curve([...L, ...R.slice().reverse()], true);
  const shD = curve([...mid, ...R.slice().reverse()], true);
  const hiD = curve(hi, false);
  const rimD = curve(L, false);
  const castD = curve(pts, false);
  return `<path d="${castD}" fill="none" stroke="#10060b" stroke-width="${r1(w + 10)}" stroke-linecap="butt" opacity="${op3(0.32)}"/>`
    + fill(d, "#1e6e50")
    + GR.clip(d, `<path d="${shD}" fill="#0d3b2a" opacity="${op3(0.76)}"/>`
      + `<path d="${hiD}" fill="none" stroke="#45b88a" stroke-width="${r1(w * 0.24)}" stroke-linecap="round" opacity="${op3(0.74)}"/>`
      + `<path d="${rimD}" fill="none" stroke="#a9c8f5" stroke-width="4.2" stroke-linecap="round" opacity="${op3(0.56)}"/>`)
    + `<path d="${d}" fill="none" stroke="${GR.E.ink}" stroke-width="4.6" stroke-linejoin="round" opacity="${op3(0.96)}"/>`;
}

// 30 A: keep only ONE clean green tie band inside the collar (strip the extra inner highlight/crease stripes)
function cleanCollarTie30A(tieSvg) {
  return tieSvg
    .replace(/<path d="[^"]*" fill="none" stroke="[^"]*" stroke-width="8" opacity="0\.88"\/>/g, "")
    .replace(/<path d="[^"]*" fill="none" stroke="[^"]*" stroke-width="4\.5" opacity="0\.72"\/>/g, "");
}

// 30 B: crisp lightweight emerald silk strip helper (same palette as PR.ribbonLoose, keeps KB weight low)
function silkRibbon(pts, w, t) {
  const n = pts.length;
  const L = [], R = [], mid = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const hw = w * (0.46 + 0.06 * Math.sin(i * 1.4 + t * 0.4));
    L.push([pts[i][0] + nx * hw, pts[i][1] + ny * hw]);
    R.push([pts[i][0] - nx * hw, pts[i][1] - ny * hw]);
    mid.push([pts[i][0] + nx * hw * 0.28, pts[i][1] + ny * hw * 0.28]);
  }
  const poly = [...L, ...R.reverse()];
  const d = curve(poly, true);
  const shD = curve([...pts, ...R], true);
  const hiD = curve(mid, false);
  const edgeD = curve(L, false);
  return fill(d, "#1d6a4d")
    + GR.clip(d, fill(shD, "#0d3d2b", 0.72) + line(hiD, "#46b88b", w * 0.26, 0.72) + line(edgeD, "#a9c8f5", 4.5, 0.58))
    + line(d, GR.E.ink, 4.6, 0.96);
}

// 30 B: ONE closed loop round her neck, over/under crossing + BOTH cut ends clearly seen above his fists!
function tiedLoop30(u, atR, atL, t) {
  const cross = sm(0.0, 0.35, u);
  const tuck = sm(0.35, 0.68, u);
  const tight = sm(0.68, 1.0, u);
  const w = lerp(60, 56, tight);

  // 1) Bold closed loop hugging her pale neck/jaw arc, completely clear above his fists
  const upperArc = [
    [395, 1305], [468, 1210], [562, 1106], [648, 1044], [722, 1068], [728, 1138],
  ];
  const lowerArc = [
    [395, 1305], [492, 1272], [596, 1222], [685, 1172], [724, 1140],
  ];
  const kx = lerp(708, 696, tight), ky = lerp(1158, 1138, tight);

  // 2) Two distinct cut ends extending cleanly down from knot (700, 1140) to his fists — BOTH ends clearly visible!
  const endATip = [
    lerp(lerp(560, 622, cross), atR[0] - 8, tight),
    lerp(lerp(1320, 1265, cross), atR[1] - 58, tight),
  ];
  const endBTip = [
    lerp(lerp(870, 795, cross), atL[0] + 10, tight),
    lerp(lerp(1335, 1265, cross), atL[1] - 55, tight),
  ];
  const underPts = [
    [kx - 36, ky - 18], [kx + 6, ky + 4 + 14 * tuck],
    [lerp(kx + 48, endBTip[0], 0.58), lerp(ky + 46, endBTip[1], 0.58)], endBTip,
  ];
  const overPts = [
    [kx + 34, ky - 26], [kx - 4, ky + 4],
    [lerp(kx - 46, endATip[0], 0.58), lerp(ky + 52, endATip[1], 0.58)], endATip,
  ];

  // Drop shadow under the closed loop on her pale skin/hair so it sits physically ON her neck
  const shLoop = line(curve(upperArc, false), "#12070d", w + 14, 0.36) + line(curve(lowerArc, false), "#12070d", w + 10, 0.30);
  const loopBand = silkRibbon(lowerArc, w * 0.90, t + 0.5) + silkRibbon(upperArc, w, t);
  const underEnd = silkRibbon(underPts, w * 0.86, t + 0.25);
  // Cast shadow where over-strand crosses over under-strand
  const crossShadow = `<ellipse cx="${r1(kx + 8)}" cy="${r1(ky + 12)}" rx="42" ry="30" fill="#081b14" opacity="${r3(0.42 + 0.26 * tuck)}"/>`;
  const overEnd = silkRibbon(overPts, w * 0.88, t);

  // 3) Crisp over-under single knot saddle at (kx, ky)
  let knotSvg = "";
  if (tuck > 0.04) {
    const ka = sm(0.04, 0.55, tuck);
    const kPoly = curve([
      [kx - 38, ky - 28], [kx + 20, ky - 40], [kx + 48, ky - 4], [kx + 24, ky + 38], [kx - 32, ky + 28], [kx - 48, ky - 2],
    ], true);
    const crease = curve([[kx - 28, ky - 16], [kx + 2, ky + 4], [kx + 32, ky + 20]], false);
    const hi = curve([[kx - 16, ky - 28], [kx + 16, ky - 26], [kx + 36, ky - 4]], false);
    knotSvg = `<g opacity="${r3(ka)}">`
      + fill(kPoly, "#1f6f50")
      + GR.clip(kPoly, line(crease, "#08241a", 16, 0.82) + line(hi, "#5ed0a0", 11, 0.78) + line(hi, "#a9c8f5", 4.5, 0.62))
      + line(kPoly, GR.E.ink, 4.8, 0.96)
      + `</g>`;
  }
  return shLoop + loopBand + underEnd + crossShadow + overEnd + knotSvg;
}

// 30 B: darkening tunnel vignette closing in ONLY from the edges (no hard-cornered shadow on her face)
function edgeDark30(u) {
  const darkA = 0.92 * sm(0.14, 1.0, u);
  if (darkA <= 0.01) return "";
  const vid = uid("dk");
  return `<defs><radialGradient id="${vid}" gradientUnits="userSpaceOnUse" cx="620" cy="1170" r="${r1(lerp(1280, 620, u))}">`
    + `<stop offset="28%" stop-color="#060309" stop-opacity="${op3(0)}"/>`
    + `<stop offset="68%" stop-color="#060309" stop-opacity="${op3(darkA * 0.62)}"/>`
    + `<stop offset="100%" stop-color="#060309" stop-opacity="${op3(darkA)}"/>`
    + `</radialGradient></defs><rect x="-320" y="-320" width="1720" height="2560" fill="url(#${vid})"/>`;
}

// ---------------------------------------------------------------- SHOT 27: OTHER SIDE (A) & GIVES (B)
function drawShot27(t, x, s) {
  const q = t - x.t0; // continuous shot time across A -> B (zero jump at framing border!)
  const pulls = x.marks("pull27").map((m) => m - x.t0);
  const tvA = tvFlicker(t);
  const R = RM.room("behindChair", { t });
  const light = { from: [1100, 1300], a: tvA };

  // Three pulls: body acts first; head sinks and tilts 0 -> 4 -> 8 -> 12 deg 0.33 s later
  const bodyPullAt = (u) => {
    let v = 0;
    for (const p of pulls) v += sm(p - 0.08, p + 0.28, u) * (1 - 0.62 * sm(p + 0.34, p + 0.82, u));
    return clamp(v, 0, 1.15);
  };
  const cumHeadAt = (u) => {
    let c = 0;
    for (const p of pulls) c += sm(p + 0.33, p + 0.72, u);
    return c; // 0 -> 1 -> 2 -> 3
  };
  const pendAt = (u) => {
    let w = 0;
    for (const p of pulls) w += pendulum(u - (p + 0.33), 1.5, 2.9);
    return w;
  };
  const breathAt = (u) => Math.sin(u * 2.1);

  if (x.framing === "A") {
    const fDur = x.f1 - x.f0;
    const bp = bodyPullAt(q), ch = cumHeadAt(q), pw = pendAt(q);
    const nellState = (u, withPast = false) => {
      const b = bodyPullAt(u), c = cumHeadAt(u), w = pendAt(u), br = breathAt(u);
      const o = {
        x: 520 + 4 * b, y: 2785 + 8 * b - 4 * br, k: 410, yaw: 0, pose: "stand",
        lean: 4.5 + 4.2 * b + 0.6 * br,
        handL: { at: [640 + 20 * b, 1390 - 16 * b], pose: "pull" },
        handR: { at: [400 - 20 * b, 1390 - 16 * b], pose: "pull" },
        head: {
          mode: "on",
          tilt: 4 * c + 1.5 * w,
          pitch: 12 + 2.2 * c,
          face: "cry",
          tear: { eye: "R", run: clamp(lerp(0.25, 0.85, u / Math.max(0.5, x.d))) },
          look: [540, 1300],
        },
        light, t: x.t0 + u,
      };
      if (withPast) o.past = (dt) => nellState(Math.max(0, u - dt), false);
      return o;
    };
    const nl = nell(nellState(q, true));
    const headSink = 5.5 * ch;
    const headSvg = `<g transform="translate(0 ${r1(headSink)})">${nl.head}</g>`;
    // Jack's hair moves with each pull
    const H = jackHead({
      x: 540 + 5 * bp, y: 1290 - 15 * bp, k: 420,
      yaw: 180, pitch: 0, roll: 8 + 4.5 * bp + 1.6 * pw,
      mode: "tv", expr: "asleep", light: -1,
    });
    const cam = { s: lerp(1, 1.05, sm(0, fDur, s)), cx: 530, cy: 560, moves: true };
    if (x.finish) {
      x.finish.cam = cam;
      x.finish.tv = R.at.tv?.clipD ? [R.at.tv.clipD] : [];
      x.finish.tvLight = { from: R.at.tvLight?.from ?? [1100, 1300], a: tvA };
    }
    const scene = R.back + nl.back + nl.front + headSvg + nl.hands + (R.mid ?? "") + H.back + H.front + (R.chairFront ?? "") + (R.light ?? "");
    return wrapCam(cam, scene);
  }

  // Framing B: close on her neck/bow — 230 px lower so eyes sit at y 480..560 and bow at ~1330; delicate translucent tear
  const fDur = x.f1 - x.f0;
  const ch = cumHeadAt(q);
  const p2 = pulls[2] ?? (x.f0 - x.t0 + 0.4);
  const tiltB = 4 * ch + 1.4 * pendAt(q);
  const tearRun = clamp(lerp(0.55, 1.0, q / Math.max(0.5, x.d)));
  const nellStateB = (u, withPast = false) => {
    const b = bodyPullAt(u), c = cumHeadAt(u), w = pendAt(u), br = breathAt(u);
    const o = {
      x: 540 + 4 * b, y: 7470 + 12 * b - 5 * br, k: 1200, yaw: 0, pose: "stand",
      handL: null, handR: null,
      head: {
        mode: "on",
        tilt: 4 * c + 1.4 * w,
        face: "cry",
        look: [540, 2530],
      },
      light, t: x.t0 + u,
    };
    if (withPast) o.past = (dt) => nellStateB(Math.max(0, u - dt), false);
    return o;
  };
  const nl = nell(nellStateB(q, true));
  const givePx = 6 * ch; // 6 px per pull -> 18 px total
  const sinkPx = clamp(18 * (ch - 1) * 0.5 + 6, 0, 18); // sinks 18 px
  const popU = sm(p2 + 0.04, p2 + 0.36, q);
  const bowPt = nl.collar ?? [540, 1330];
  const detailSvg = bowGiveAndThread(bowPt[0], bowPt[1] + 24, givePx, popU, t);
  const tearSvg = tear27B(nl, tiltB, tearRun, 1200);
  const headSvg = `<g transform="translate(0 ${r1(sinkPx)})">${nl.head}${tearSvg}</g>`;
  const cam = { s: lerp(1, 1.05, sm(0, fDur, s)), cx: 540, cy: 1250, moves: true };
  if (x.finish) {
    x.finish.cam = cam;
    x.finish.tv = [];
    x.finish.tvLight = { from: [1100, 1300], a: tvA };
  }
  return wrapCam(cam, R.back + nl.back + nl.front + headSvg + detailSvg + nl.hands + (R.light ?? ""));
}

// ---------------------------------------------------------------- SHOT 28: THREAD (A), NECK (B), HAND (C)
function drawShot28(t, x, s, at) {
  const tvA = tvFlicker(t);
  const R = RM.room("carpetLow", { t });
  const light = { from: [1100, 1300], a: tvA };
  const fDur = x.f1 - x.f0;

  if (x.framing === "A") {
    const thAt = at("thread28");
    const tearU = sm(thAt - 0.04, thAt + 0.34, s);
    const headLag = sm(thAt + 0.25, thAt + 0.65, s);
    const snapU = clamp((s - thAt) / 0.42);
    const jolt = snapU > 0 && snapU < 0.6 ? Math.sin((s - thAt) * 75) * 4.5 * (1 - snapU / 0.6) : 0;

    // Nell's head on carpet behind him: lids sink 0 -> 0.5
    const nhState = (q) => ({
      x: 800, y: 1010, k: 250, yaw: 10, tilt: -65,
      hair: "floor", hairOver: 0.2, face: "tired",
      lids: 0.5 * sm(0.02, fDur - 0.04, q),
      ribbon: "none", ground: 1100, light, t: x.f0 + q,
    });
    const h = nellHead({ ...nhState(s), past: (dt) => nhState(Math.max(0, s - dt)) });

    // Jack via drawTieAndHead (torn .6 -> .75), pose "pull" (NO "collar" close to camera!), yaw strictly > 0
    const j = drawTieAndHead({
      x: 250 + 5 * tearU, y: 2420 - 4 * Math.sin(s * 2.8), k: 640,
      pose: "stand", mode: "tv", yaw: 0,
      handL: { at: [345 + 10 * tearU + jolt * 0.5, 1365 - 8 * tearU], pose: "pull" },
      handR: { at: [-120, 1980], pose: "limp" },
      torn: lerp(0.60, 0.75, tearU),
      slip: 0.03 * headLag,
      expr: "frightened",
      headOpts: { yaw: lerp(30, 26, headLag), pitch: lerp(0, 5, headLag), look: [480, 1350] },
    });
    const kn = j.at.knot ?? [253, 1329];
    // Root flush on the right edge of the green tie cleanly below his fist, curling up ~90 px against the pale shirt
    const threadSvg = tornThread28A(kn[0] + 18, kn[1] + 245, snapU, t);
    const cam = { s: lerp(1, 1.04, sm(0, fDur, s)), cx: 430, cy: 1120, tx: jolt, moves: true };
    if (x.finish) {
      x.finish.cam = cam;
      x.finish.tv = R.at.tv?.clipD ? [R.at.tv.clipD] : [];
      x.finish.tvLight = { from: R.at.tvLight?.from ?? [1100, 1300], a: tvA };
    }
    return wrapCam(cam, allRoom(R) + h.back + h.front + j.svg + threadSvg + (R.light ?? ""));
  }

  if (x.framing === "B") {
    // HIS OWN EYES: exact s28b arm from lower-left (k=860, rot=-40); ONE 60 px band from fist up over her neck, short end behind fist; slides off right on slip28
    const slAt = at("slip28");
    const placeU = sm(0.0, 0.72, s);
    const tryU = sm(0.72, slAt - 0.08, s);
    const slipU = sm(slAt - 0.02, fDur, s);
    const trem = Math.sin(s * 34) * 2.6 * tryU * (1 - slipU * 0.5);

    const nhState = (q) => ({
      x: 400, y: 900, k: 620, yaw: 14, tilt: -65,
      hair: "floor", hairOver: 0.1, face: "tired",
      lids: lerp(0.45, 0.58, sm(0, fDur, q)),
      ribbon: "none", ground: 1130, light, t: x.f0 + q,
    });
    const h = nellHead({ ...nhState(s), past: (dt) => nhState(Math.max(0, s - dt)) });

    // Exact s28b arm from g-h.mjs: ONE arm from lower-left, closed fist around [720, 1170], k=860, rot=-40
    const hx = lerp(668, 720, placeU) + 10 * Math.sin(tryU * Math.PI) + 32 * slipU + trem;
    const hy = lerp(1206, 1170, placeU) - 6 * Math.sin(tryU * Math.PI) + 24 * slipU + trem * 0.6;
    const hRot = lerp(-38, -40, placeU) - 2 * slipU;
    const rightArm = povHand("R", [hx, hy], hRot, 860);

    // ONE continuous 60 px silk band: visible short end hanging behind fist -> through fist -> arches clearly up over her neck; slips off right onto carpet at slip28
    const heldPts = [
      [hx + 52, hy + 215],
      [hx + 26, hy + 118],
      [hx - 2, hy + 6],
      [lerp(hx + 2, 704, placeU), lerp(hy - 70, 1088, placeU)],
      [lerp(hx - 48, 650, placeU), lerp(hy - 122, 1012, placeU)],
      [lerp(hx - 126, 570, placeU), lerp(hy - 128, 1018, placeU)],
      [lerp(hx - 208, 488, placeU), lerp(hy - 84, 1076, placeU)],
    ];
    const carpetPts = [
      [1046, 1500],
      [1006, 1442],
      [956, 1392],
      [896, 1352],
      [830, 1326],
      [762, 1318],
      [696, 1326],
    ];
    const bandPts = heldPts.map((p, i) => [lerp(p[0], carpetPts[i][0], slipU), lerp(p[1], carpetPts[i][1], slipU)]);
    const bandSvg = flatBand28B(bandPts, 60);

    const cam = { s: lerp(1, 1.04, sm(0, fDur, s)), cx: 560, cy: 1120, tx: Math.sin((s - slAt) * 65) * 4 * (s > slAt ? 1 - slipU : 0), moves: true };
    if (x.finish) {
      x.finish.cam = cam;
      x.finish.tv = [];
      x.finish.tvLight = { from: [1100, 1300], a: tvA };
    }
    return wrapCam(cam, T(540, 1000, 1.15, allRoom(R)) + h.back + h.front + bandSvg + rightArm + tieTailCorner28(t) + (R.light ?? ""));
  }

  // Framing C: slumped headless body on carpet, handL crawls by crawlBy (15, 60) per step (crawl 0 -> 3.4), misses ribbon at y 1800
  const c0 = at("crawl28"), m0 = at("miss28");
  const crawlAt = (q) => lerp(0.15, 3.4, clamp((q - (c0 - 0.05)) / Math.max(0.2, m0 - (c0 - 0.05))));
  const missAt = (q) => {
    if (q <= m0) return 0;
    const u = clamp((q - m0) / Math.max(0.15, fDur - m0));
    // Never hold 0.6..0.8; reaches out (.35), snaps past .6..8, still sinking (.91) at the cut!
    return u < 0.38 ? lerp(0, 0.42, u / 0.38) : lerp(0.42, 0.91, (u - 0.38) / 0.62);
  };
  // Origin [700.5, 1184] + crawlBy [15, 60] => stops ~45 px JUST SHORT of the ribbon at y 1800 even at peak reach!
  const nellStateC = (q, withPast = false) => {
    const cr = crawlAt(q), ms = missAt(q);
    const o = {
      x: 400, y: 1290, k: 255, pose: "slump", head: "off",
      handL: [700.5 + 15 * cr, 1184 + 60 * cr],
      crawl: cr, crawlBy: [15, 60], miss: ms,
      light, t: x.f0 + q,
    };
    if (withPast) o.past = (dt) => nellStateC(Math.max(0, q - dt), false);
    return o;
  };
  const nl = nell(nellStateC(s, true));
  const rib = PR.ribbonLoose({
    pts: [[560, 1820], [670, 1796], [785, 1812], [900, 1792], [1000, 1808]],
    w: 56, t, ends: "flat",
  });
  const cam = { s: lerp(1, 1.05, sm(0, fDur, s)), cx: 680, cy: 1500, moves: true };
  if (x.finish) {
    x.finish.cam = cam;
    x.finish.tv = R.at.tv?.clipD ? [R.at.tv.clipD] : [];
    x.finish.tvLight = { from: R.at.tvLight?.from ?? [1100, 1300], a: tvA };
  }
  return wrapCam(cam, allRoom(R) + rib.svg + nl.back + nl.front + nl.hands + (R.light ?? ""));
}

// ---------------------------------------------------------------- SHOT 29: FORGIVE
function drawShot29(t, x, s, at) {
  const tvA = tvFlicker(t);
  const R = RM.room("carpetLow", { t });
  const light = { from: [1100, 1300], a: tvA };
  const see = at("see29");
  const d = x.d;

  // Eyes go down to his hand (lower right), then back up to his face; tiny smile (mouth first, NOT finished at cut!)
  const downU = sm(see, see + 0.36, s) * (1 - sm(see + 0.68, see + 1.08, s));
  const look = [lerp(900, 1060, downU), lerp(200, 1680, downU)];
  const smileM = lerp(0, 0.50, sm(1.12, d + 0.16, s));
  const smileE = lerp(0, 0.45, sm(1.37, d + 0.24, s));
  const tk = x.talk("L23", t);

  const nhState = (q) => {
    const dn = sm(see, see + 0.36, q) * (1 - sm(see + 0.68, see + 1.08, q));
    const tq = x.talk("L23", x.t0 + q);
    return {
      x: 540, y: 980, k: 840,
      yaw: 8 + 1.8 * dn,
      tilt: -65 + 1.1 * tq + 0.9 * sm(1.1, d, q),
      hair: "floor", hairOver: 0.15,
      face: { from: "tired", to: "tender", mouth: lerp(0, 0.58, sm(1.05, d + 0.16, q)), eyes: lerp(0, 0.50, sm(1.30, d + 0.24, q)) },
      talk: tq,
      look: [lerp(900, 1060, dn), lerp(200, 1680, dn)],
      ribbon: "none", ground: 1290, light, t: x.t0 + q,
    };
  };
  void look; void smileM; void smileE; void tk;
  const h = nellHead({ ...nhState(s), past: (dt) => nhState(Math.max(0, s - dt)) });
  // Discarded ribbon resting on lower-left carpet beside her
  const rib = PR.ribbonLoose({ pts: [[65, 1685], [215, 1650], [365, 1692], [470, 1668]], w: 58, t, ends: "flat" });
  const cam = { s: lerp(1, 1.05, sm(0, d, s)), cx: 540, cy: 960, moves: true };
  if (x.finish) {
    x.finish.cam = cam;
    x.finish.tv = [];
    x.finish.tvLight = { from: [1100, 1300], a: tvA };
  }
  return wrapCam(cam, T(540, 1150, 1.25, allRoom(R)) + rib.svg + h.back + h.front + (R.light ?? ""));
}

// ---------------------------------------------------------------- SHOT 30: LETGO (A) & LOOP (B)
function drawShot30(t, x, s, at) {
  const tvA = tvFlicker(t);
  const R = RM.room("carpetLow", { t });
  const light = { from: [1100, 1300], a: tvA };
  const fDur = x.f1 - x.f0;

  if (x.framing === "A") {
    // Close (1.9x on the green knot, k=620): body's own handL ("collar" at knot -> "open" at letgo30, then sinks cleanly out of the picture)
    const lg = at("letgo30");
    const isOpen = s >= lg;
    const uRaw = clamp((s - lg) / Math.max(0.1, fDur - lg));
    const sinkU = 0.35 * uRaw + 0.65 * sm(0, 1, uRaw);
    const slipU = sm(lg + 0.25, fDur, s);
    const tremor = [Math.sin(s * 42) * 2.2 * (0.4 + 0.6 * sinkU), Math.cos(s * 53) * 1.8 * (0.4 + 0.6 * sinkU)];
    const handAt = isOpen
      ? [lerp(645, 735, sinkU) + tremor[0], lerp(1365, 1855, sinkU) + tremor[1]]
      : [625 + tremor[0], 1300 + tremor[1]];

    const j = drawTieAndHead({
      x: 540, y: 2350 - 4 * Math.sin(s * 3.1), k: 620,
      pose: "stand", mode: "tv", yaw: 4,
      handL: { at: handAt, pose: isOpen ? "open" : "collar" },
      handR: null,
      torn: lerp(0.75, 0.85, slipU),
      slip: lerp(0.02, 0.14, slipU),
      expr: "frightened",
      headOpts: { yaw: 14, pitch: 8 },
    });
    const kn = j.at.knot ?? [558, 1293];
    const jackSvg = j.shirt + j.collarBehind + j.opening + cleanCollarTie30A(j.tie) + j.collarFront + j.head + j.handsSvg;
    const zoomedJack = T(kn[0] + 10, kn[1] + 55, 1.9, jackSvg, 435, 960);
    const cam = { s: lerp(1, 1.05, sm(0, fDur, s)), cx: 480, cy: 940, rot: lerp(0, 2.5, slipU), moves: true };
    if (x.finish) {
      x.finish.cam = cam;
      x.finish.tv = [];
      x.finish.tvLight = { from: [1100, 1300], a: tvA };
    }
    return wrapCam(cam, T(540, 960, 1.35, allRoom(R)) + zoomedJack + (R.light ?? ""));
  }

  // Framing B (HIS OWN EYES): both hands tie ONE closed loop on her neck (loop waits for P-2); tips 0 -> 12; edge darkness closes in
  const l0 = at("loop30");
  const u = clamp((s - l0) / Math.max(0.4, fDur - l0));
  const cross = sm(0.0, 0.35, u);
  const tuck = sm(0.35, 0.68, u);
  const tight = sm(0.68, 1.0, u);
  const amp = lerp(1.5, 6.2, sm(0.2, 1.0, u));
  const shR = [Math.sin(s * 54) * amp, Math.cos(s * 67 + 1.1) * amp * 0.7];
  const shL = [Math.sin(s * 59 + 2.1) * amp, Math.cos(s * 63 + 0.4) * amp * 0.7];

  // Hands stay cleanly separated & below the loop (R left, L right with plenty of forearm in frame to clear HAND_EDGE!)
  const atR = [
    lerp(lerp(585, 650, cross), 568, tight) + shR[0],
    lerp(lerp(1415, 1348, cross), 1392, tight) + shR[1],
  ];
  const atL = [
    lerp(lerp(840, 775, cross) - 28 * Math.sin(tuck * Math.PI), 832, tight) + shL[0],
    lerp(lerp(1420, 1345, cross) - 20 * Math.sin(tuck * Math.PI), 1398, tight) + shL[1],
  ];
  const rotR = lerp(-22, -28, tight) + 3 * Math.sin(tuck * Math.PI);
  const rotL = lerp(46, 42, tight) - 4 * Math.sin(tuck * Math.PI);

  const nhState = (q) => ({
    x: 230, y: 1000, k: 900, yaw: 14, tilt: -65,
    hair: "floor", hairOver: 0.1, face: "tired",
    ribbon: "none", ground: 1330, light, t: x.f0 + q,
  });
  const h = nellHead({ ...nhState(s), past: (dt) => nhState(Math.max(0, s - dt)) });
  const loopSvg = tiedLoop30(u, atR, atL, t);
  const darkSvg = edgeDark30(u);
  const handR = povHand("R", atR, rotR, 860);
  const handL = povHand("L", atL, rotL, 860);

  // Whole picture tips clockwise 0 -> 12 degrees as one piece
  const tip = lerp(0, 12, Math.pow(sm(0, fDur, s), 1.1));
  const cam = { s: lerp(1, 1.05, sm(0, fDur, s)), cx: 540, cy: 1050, rot: tip, moves: true };
  if (x.finish) {
    x.finish.cam = cam;
    x.finish.tv = [];
    x.finish.tvLight = { from: [1100, 1300], a: tvA };
  }
  const scene = T(540, 1150, 1.25, allRoom(R)) + h.back + h.front + loopSvg + handR + handL + (R.light ?? "") + darkSvg;
  return wrapCam(cam, scene);
}

// ---------------------------------------------------------------- board entry
const SHOTS = { 27: drawShot27, 28: drawShot28, 29: drawShot29, 30: drawShot30 };
export const HAS = [27, 28, 29, 30];

export function draw(shot, t, x) {
  const F = SHOTS[shot];
  if (!F) throw new Error(`legend-gr-scene-g: no picture for shot ${shot}`);
  const f0 = x.f0 ?? x.t0;
  return F(t, { ...x, f0, f1: x.f1 ?? x.t1 }, t - f0, (name, i = 0) => x.mark(name, i) - f0);
}
