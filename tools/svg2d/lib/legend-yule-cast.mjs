// The Yule Cat (Jólakötturinn, Icelandic folklore) — Shared Cast & Hero Props Module (svg2d)
// Deterministic stock-based Sól (child) & Amma (elder) + 7 locked hero props.
// Zero Math.random(), zero wall clock, zero clock numerals, 100% computed contacts & joint anchors.
import { makeStock, drawStock, resetIds as resetStockIds } from "./folklore/stock/stock.mjs";
import { drawLayered } from "./folklore/stock/layers.mjs";
import { actor, bridge } from "./folklore/stock/actions.mjs";
import { reachTo, holdProp, carry } from "./folklore/stock/hold.mjs";
import { stand, kneel, sitToStand, blend, layer } from "./kit/moves.mjs";
import {
  n,
  D2R,
  lerp,
  lerp2,
  clamp,
  P2,
  sgn,
  uid,
  smoothD,
  pathD,
  shape,
  poly,
  line,
  ellipse,
  inkW,
  lineW,
  headFrame,
  bodyFrame,
  skirtPts,
  hull,
} from "./folklore/stock/draw.mjs";
import { tubeOutline } from "./folklimbs.mjs";
import { air, faceBoxes } from "./folklore/light.mjs";
import { E, INK, resetIds as resetLookIds, hash } from "./legend-yule-look.mjs";

export {
  actor,
  bridge,
  drawStock,
  drawLayered,
  reachTo,
  holdProp,
  carry,
  stand,
  kneel,
  sitToStand,
  blend,
  layer,
  faceBoxes,
};

export function resetIds() {
  resetStockIds();
  resetLookIds();
}

const q = (v) => Math.round(v * 10) / 10;
const LOGS = ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__HEADLOG", "__FOOTLOG"];

// Solve a stock figure's exact geometry without polluting gate logs.
export function sampleBody(person, pose0 = {}, at = {}) {
  const keep = LOGS.map((l) => (Array.isArray(globalThis[l]) ? globalThis[l].length : -1));
  const def = person.def;
  const k = at.k ?? 100;
  const at2 = { ...at, k, on: undefined };
  const pose = def.pose ? def.pose(pose0, at2) : pose0;
  const R = person.fig.solve(pose, at2);
  LOGS.forEach((l, i) => {
    if (keep[i] >= 0 && Array.isArray(globalThis[l])) globalThis[l].length = keep[i];
  });
  const P = person.fig.P;
  const B = bodyFrame(R, k, P);
  const F = headFrame(R, k, def.heads[person.id.head]);
  const Y = (R.Y ?? 0) * D2R;
  return { R, B, F, P, k, pose, Y, cY: Math.cos(Y), sY: Math.sin(Y) };
}

// ================================================================ SHARED PATTERN HELPERS
// Traditional Icelandic 8-point Nordic star (áttblaðarós)
function nordicStarSvg(cx, cy, r, col = E.woolCream, innerCol = E.woolRed) {
  const rC = r;          // cardinal diamond tip
  const rD = r * 0.84;   // diagonal ray tip
  const rM = r * 0.34;   // inner waist between rays
  const pts = [];
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8 - Math.PI / 2;
    const rad = i % 2 === 1 ? rM : i % 4 === 0 ? rC : rD;
    pts.push(`${q(cx + Math.cos(a) * rad)},${q(cy + Math.sin(a) * rad)}`);
  }
  const ri = r * 0.28;
  const inner = [
    `${q(cx)},${q(cy - ri)}`,
    `${q(cx + ri)},${q(cy)}`,
    `${q(cx)},${q(cy + ri)}`,
    `${q(cx - ri)},${q(cy)}`,
  ].join(" ");
  let s = `<polygon points="${pts.join(" ")}" fill="${col}"/>`;
  s += `<polygon points="${inner}" fill="${innerCol}"/>`;
  if (r >= 9) {
    s += `<circle cx="${q(cx)}" cy="${q(cy)}" r="${q(r * 0.11)}" fill="${col}"/>`;
  }
  return s;
}

// Small stitched wool patch (rectangle with rounded-ish hand-cut edges + stitch ticks)
function clothPatchSvg(cx, cy, w, h, rotDeg, fill, shade, sw) {
  const hw = w / 2, hh = h / 2;
  const st = Math.max(0.9, sw * 0.52);
  let s = `<g transform="translate(${q(cx)},${q(cy)}) rotate(${q(rotDeg)})">`;
  s += `<rect x="${q(-hw)}" y="${q(-hh)}" width="${q(w)}" height="${q(h)}" rx="${q(Math.min(w, h) * 0.08)}" fill="${fill}" stroke="${INK}" stroke-width="${q(sw)}"/>`;
  s += `<rect x="${q(hw * 0.18)}" y="${q(-hh + sw * 0.4)}" width="${q(hw * 0.82 - sw * 0.4)}" height="${q(h - sw * 0.8)}" fill="${shade}" opacity="0.55"/>`;
  // Hand whip-stitch ticks along all 4 sides
  const tickL = Math.max(2.2, Math.min(w, h) * 0.18);
  let td = "";
  const nx = Math.max(2, Math.round(w / (tickL * 2.1)));
  for (let i = 0; i < nx; i++) {
    const px = lerp(-hw * 0.72, hw * 0.72, nx === 1 ? 0.5 : i / (nx - 1));
    td += `M${q(px)},${q(-hh - tickL * 0.45)} L${q(px)},${q(-hh + tickL * 0.55)} `;
    td += `M${q(px)},${q(hh - tickL * 0.55)} L${q(px)},${q(hh + tickL * 0.45)} `;
  }
  const ny = Math.max(2, Math.round(h / (tickL * 2.1)));
  for (let i = 0; i < ny; i++) {
    const py = lerp(-hh * 0.68, hh * 0.68, ny === 1 ? 0.5 : i / (ny - 1));
    td += `M${q(-hw - tickL * 0.45)},${q(py)} L${q(-hw + tickL * 0.55)},${q(py)} `;
    td += `M${q(hw - tickL * 0.55)},${q(py)} L${q(hw + tickL * 0.45)},${q(py)} `;
  }
  s += `<path d="${td}" stroke="${INK}" stroke-width="${q(st)}" stroke-linecap="round" opacity="0.78"/>`;
  s += `</g>`;
  return s;
}

// Tear drop anchored directly to sampled headFrame F
function tearDropSvg(F, tearVal) {
  if (!tearVal || F.back) return "";
  const prog = typeof tearVal === "number" ? clamp(tearVal, 0, 1) : 0.55;
  const k = F.k;
  const side = F.f >= 0 ? 1 : -1;
  const ex = F.fcx + side * 0.22 * F.cf;
  const ey = 0.05 + prog * 0.22;
  const p = F.p(ex, ey);
  const r = Math.max(1.8, 0.038 * k * (0.78 + 0.32 * Math.sin(prog * Math.PI)));
  const d =
    `M${q(p[0])},${q(p[1] - r * 1.65)} ` +
    `C${q(p[0] + r * 0.95)},${q(p[1] - r * 0.2)} ${q(p[0] + r * 1.05)},${q(p[1] + r * 1.05)} ${q(p[0])},${q(p[1] + r * 1.15)} ` +
    `C${q(p[0] - r * 1.05)},${q(p[1] + r * 1.05)} ${q(p[0] - r * 0.95)},${q(p[1] - r * 0.2)} ${q(p[0])},${q(p[1] - r * 1.65)} Z`;
  return (
    `<path d="${d}" fill="#dfeaf5" stroke="#7c98b4" stroke-width="${q(Math.max(0.8, 0.012 * k))}" opacity="0.92"/>` +
    `<circle cx="${q(p[0] - r * 0.26)}" cy="${q(p[1] + r * 0.15)}" r="${q(r * 0.28)}" fill="#ffffff" opacity="0.9"/>`
  );
}

// Build a mask cutting out near arms/forearms (optionally only raised/folded arms for capelet drape)
function nearArmMask(G, cutFrac = 0.45, includeFolded = true, onlyRaisedForearms = false) {
  const { R, k, P, sY, pose } = G;
  const front = Math.abs(sY) < 0.3;
  const aw = P.armW * k;
  const fold = pose.fold ?? {};
  let holes = "";
  for (const S of ["L", "R"]) {
    const arm = R.parts.find((p) => p.name === "arm" + S);
    if (!arm) continue;
    const folded = !!fold[S];
    if (!folded && !front && R.far(arm)) continue;
    if (folded && !includeFolded) continue;
    const sh = P2(R.P["shoulder" + S]);
    const el = P2(R.P["elbow" + S]);
    const wr = P2(R.P["wrist" + S]);
    // For worn capelets, hanging arms emerge naturally UNDER the capelet hem; only mask raised/folded forearms & hands!
    if (onlyRaisedForearms && !folded) {
      const raised = wr[1] < el[1] + 0.18 * k;
      if (!raised) continue;
    }
    const start = folded ? sh : onlyRaisedForearms ? lerp2(el, wr, 0.1) : lerp2(sh, el, cutFrac);
    const pts = onlyRaisedForearms && !folded
      ? tubeOutline([start, wr], [aw * 1.24, aw * 1.12])
      : tubeOutline([start, el, wr], [aw * 1.38, aw * 1.28, aw * 1.15]);
    holes += `<path d="${smoothD(pts, true, 0.2)}" fill="#000"/>`;
    const dx = wr[0] - el[0], dy = wr[1] - el[1];
    const dl = Math.hypot(dx, dy) || 1;
    const hx = wr[0] + (dx / dl) * P.hand * k * 0.45;
    const hy = wr[1] + (dy / dl) * P.hand * k * 0.45;
    holes += `<circle cx="${q(hx)}" cy="${q(hy)}" r="${q(P.hand * k * 0.56)}" fill="#000"/>`;
  }
  if (!holes) return { def: "", attr: "" };
  const mid = uid("am");
  const def =
    `<mask id="${mid}" maskUnits="userSpaceOnUse" x="-4000" y="-4000" width="12000" height="12000">` +
    `<rect x="-4000" y="-4000" width="12000" height="12000" fill="#fff"/>${holes}</mask>`;
  return { def, attr: ` mask="url(#${mid})"` };
}

// ================================================================ WORN CAPELET OVERLAY (SÓL & AMMA)
// Anchored strictly to sampled R.torso.neck, shoulders, and bodyFrame B (never eye-placed!).
function wornCapeletSvg(G, opts = {}) {
  const mode = opts.capelet ?? "none";
  if (mode === "none") return { under: "", over: "" };

  const { R, B, F, k, cY, sY } = G;
  const isElder = opts.isElder ?? false;
  const shrugAmt = mode === "shrug" ? clamp(opts.capeletShrug ?? 0.85, 0.25, 1) : 0;
  const wind = opts.capeletWind ?? 0;

  // Proportions in torso head-height units (B.at(d, x), d=0 at neck base)
  // Full flared bell capelet reaching elbows (matching key-I2-recoil.jpg & key-I3-climax.jpg)
  const scaleW = isElder ? 1.16 : 1.02;
  const dTop = mode === "shrug" ? lerp(0.08, 0.30, shrugAmt) : -0.02;
  const dSh = mode === "shrug" ? dTop + 0.16 : 0.16;
  const dHem = (isElder ? 1.04 : 0.92) + (mode === "shrug" ? 0.16 * shrugAmt : 0);
  const wCol = (mode === "shrug" ? 0.54 : 0.22) * scaleW;
  const dCol = (mode === "shrug" ? 0.34 : 0.20) * scaleW;
  const wSh = (mode === "shrug" ? 0.78 : 0.72) * scaleW;
  const dShD = (mode === "shrug" ? 0.48 : 0.44) * scaleW;
  const wHem = (mode === "shrug" ? 0.96 : 0.92) * scaleW;
  const dHemD = (mode === "shrug" ? 0.56 : 0.52) * scaleW;

  const X = (W, D, th) => W * Math.sin(th) * cY + D * Math.cos(th) * sY;
  const pts = [];
  for (let i = 0; i < 24; i++) {
    const th = (i / 24) * 2 * Math.PI;
    const cc = Math.cos(th);
    const hemMod = dHem + (cc > 0 ? 0.05 * Math.max(0, cY) : 0.04 * Math.max(0, -cY)) * cc * cc;
    const flutter = wind * 0.05 * Math.sin(th * 2 + 0.7);
    pts.push(
      B.at(dTop, X(wCol, dCol, th)),
      B.at(dSh, X(wSh, dShD, th)),
      B.at(hemMod, X(wHem, dHemD, th) + flutter)
    );
  }
  const outlinePts = hull(pts);
  const bodyD = smoothD(outlinePts, true, 0.28);
  const sw = inkW(k);

  // Hood / folded collar resting behind the neck (goes in `under` layer so neck/hair stay clean!)
  let under = "";
  if (mode !== "shrug") {
    const hTop = B.at(-0.14, 0);
    const hL = B.at(0.08, -wCol * 1.42 * (0.45 + 0.55 * Math.abs(cY)));
    const hR = B.at(0.08, wCol * 1.42 * (0.45 + 0.55 * Math.abs(cY)));
    const hB = B.at(0.18, 0);
    const hoodPts = [hL, [hTop[0] - 0.16 * k, hTop[1]], [hTop[0] + 0.16 * k, hTop[1]], hR, hB];
    under += shape(smoothD(hoodPts, true, 0.32), hoodPts, E.woolRedS, "#521014", k, { band: 0.32 });
  }

  // Front opening gap (when front is visible: cY > -0.1)
  const frontVisible = cY > -0.15;
  const frontX = (d, frac = 0) => {
    const depthAt = lerp(dCol, dHemD, clamp((d - dTop) / Math.max(0.1, dHem - dTop)));
    return sY * depthAt * 0.92 + frac * cY;
  };

  // Mask out ONLY raised/folded forearms & hands so hanging sleeves drape cleanly UNDER the capelet hem!
  const armMask = nearArmMask(G, 0.55, true, true);
  // Also clip above neck/chin line so capelet NEVER encroaches on face
  const cid = uid("cap");
  const splitCutId = uid("csc");

  // Compute front center V-split / open-front cutout in front & 3/4 views
  let splitCut = "";
  const openTop = mode === "shrug" ? 0.36 : mode === "unclasped" ? 0.14 : mode === "draped" ? 0.08 : 0.0;
  const openBot = mode === "shrug" ? 0.44 : mode === "unclasped" ? 0.28 : mode === "draped" ? 0.20 : 0.095;
  if (frontVisible && cY > 0.18) {
    const pT0 = B.at(dTop - 0.04, frontX(dTop, -openTop));
    const pT1 = B.at(dTop - 0.04, frontX(dTop, openTop));
    const dClasp = dTop + 0.14;
    const pC0 = B.at(dClasp, frontX(dClasp, mode === "clasped" ? -0.01 : -openTop * 0.95));
    const pC1 = B.at(dClasp, frontX(dClasp, mode === "clasped" ? 0.01 : openTop * 0.95));
    const pB0 = B.at(dHem + 0.12, frontX(dHem, -openBot));
    const pB1 = B.at(dHem + 0.12, frontX(dHem, openBot));
    const cutPoly = mode === "clasped"
      ? [pC0, pB0, pB1, pC1]
      : [pT0, pC0, pB0, pB1, pC1, pT1];
    splitCut =
      `<mask id="${splitCutId}" maskUnits="userSpaceOnUse" x="-4000" y="-4000" width="12000" height="12000">` +
      `<rect x="-4000" y="-4000" width="12000" height="12000" fill="#fff"/>` +
      `<path d="${pathD(cutPoly)}" fill="#000"/></mask>`;
  }

  // Woven Nordic pattern bands projected onto the capelet body!
  let pat = "";
  const bandTop = lerp(dTop, dHem, 0.25);
  const bandStar = lerp(dTop, dHem, 0.54);
  const bandBot = lerp(dTop, dHem, 0.82);

  // Upper cream zigzag + line band
  const zigPts = [];
  const lineU1 = [];
  const lineU2 = [];
  const steps = 16;
  for (let i = 0; i <= steps; i++) {
    const th = lerp(-Math.PI * 0.62, Math.PI * 0.62, i / steps) + (cY < 0 ? Math.PI : 0);
    const xU = X(lerp(wCol, wHem, 0.36), lerp(dCol, dHemD, 0.36), th);
    lineU1.push(B.at(bandTop - 0.045, xU));
    lineU2.push(B.at(bandTop + 0.045, xU));
    zigPts.push(B.at(bandTop + (i % 2 === 0 ? -0.032 : 0.032), xU));
  }
  const lwPat = Math.max(1.1, 0.022 * k);
  pat += line(lineU1, E.woolCream, lwPat * 0.85, { smooth: true });
  pat += line(lineU2, E.woolCream, lwPat * 0.85, { smooth: true });
  pat += line(zigPts, E.woolCream, lwPat * 1.05, { smooth: false });

  // Main row of 8-point Nordic stars (projected cleanly across visible angles)
  const starCount = 5;
  const starR = clamp(0.115 * k * scaleW, 5.5, 28);
  for (let i = 0; i < starCount; i++) {
    const th = lerp(-Math.PI * 0.52, Math.PI * 0.52, (i + 0.5) / starCount) + (cY < 0 ? Math.PI : 0);
    // Skip star directly under front split
    if (frontVisible && Math.abs(Math.sin(th)) < 0.14) continue;
    const sx = X(lerp(wSh, wHem, 0.52), lerp(dShD, dHemD, 0.52), th);
    const sp = B.at(bandStar, sx);
    const fore = 0.55 + 0.45 * Math.abs(Math.cos(th));
    pat += `<g transform="translate(${q(sp[0])},${q(sp[1])}) scale(${q(fore)},1)">${nordicStarSvg(0, 0, starR, E.woolCream, E.woolRed)}</g>`;
    // Small cream diamond pip between stars
    if (i < starCount - 1) {
      const thM = lerp(-Math.PI * 0.52, Math.PI * 0.52, (i + 1) / starCount) + (cY < 0 ? Math.PI : 0);
      if (!(frontVisible && Math.abs(Math.sin(thM)) < 0.16)) {
        const mx = X(lerp(wSh, wHem, 0.52), lerp(dShD, dHemD, 0.52), thM);
        const mp = B.at(bandStar, mx);
        const dr = starR * 0.24;
        pat += `<polygon points="${q(mp[0])},${q(mp[1] - dr)} ${q(mp[0] + dr)},${q(mp[1])} ${q(mp[0])},${q(mp[1] + dr)} ${q(mp[0] - dr)},${q(mp[1])}" fill="${E.woolCream}"/>`;
      }
    }
  }

  // Lower hollow-diamond chain border + double cream weave lines
  const lineB1 = [], lineB2 = [];
  for (let i = 0; i <= steps; i++) {
    const th = lerp(-Math.PI * 0.64, Math.PI * 0.64, i / steps) + (cY < 0 ? Math.PI : 0);
    const xB = X(wHem * 0.96, dHemD * 0.96, th);
    lineB1.push(B.at(bandBot - 0.055, xB));
    lineB2.push(B.at(bandBot + 0.055, xB));
  }
  pat += line(lineB1, E.woolCream, lwPat * 0.85, { smooth: true });
  pat += line(lineB2, E.woolCream, lwPat * 0.85, { smooth: true });
  for (let i = 0; i < 9; i++) {
    const th = lerp(-Math.PI * 0.58, Math.PI * 0.58, (i + 0.5) / 9) + (cY < 0 ? Math.PI : 0);
    if (frontVisible && Math.abs(Math.sin(th)) < 0.12) continue;
    const dx = X(wHem * 0.96, dHemD * 0.96, th);
    const dp = B.at(bandBot, dx);
    const dr = Math.max(2.6, 0.036 * k * scaleW);
    pat += `<polygon points="${q(dp[0])},${q(dp[1] - dr)} ${q(dp[0] + dr * 0.9)},${q(dp[1])} ${q(dp[0])},${q(dp[1] + dr)} ${q(dp[0] - dr * 0.9)},${q(dp[1])}" fill="none" stroke="${E.woolCream}" stroke-width="${q(lwPat * 0.95)}"/>`;
  }

  // Center front seam edges + subtle fold shading
  let seamSvg = "";
  if (frontVisible && cY > 0.18) {
    const dClasp = dTop + 0.14;
    const pC0 = B.at(dClasp, frontX(dClasp, mode === "clasped" ? -0.01 : -openTop * 0.95));
    const pC1 = B.at(dClasp, frontX(dClasp, mode === "clasped" ? 0.01 : openTop * 0.95));
    const pB0 = B.at(dHem + 0.04, frontX(dHem, -openBot));
    const pB1 = B.at(dHem + 0.04, frontX(dHem, openBot));
    seamSvg += `<path d="M${q(pC0[0])},${q(pC0[1])} L${q(pB0[0])},${q(pB0[1])}" stroke="${INK}" stroke-width="${q(sw * 1.15)}" stroke-linecap="round"/>`;
    seamSvg += `<path d="M${q(pC1[0])},${q(pC1[1])} L${q(pB1[0])},${q(pB1[1])}" stroke="${INK}" stroke-width="${q(sw * 1.15)}" stroke-linecap="round"/>`;
    if (mode !== "clasped") {
      const pT0 = B.at(dTop, frontX(dTop, -openTop));
      const pT1 = B.at(dTop, frontX(dTop, openTop));
      seamSvg += `<path d="M${q(pT0[0])},${q(pT0[1])} L${q(pC0[0])},${q(pC0[1])}" stroke="${INK}" stroke-width="${q(sw * 1.1)}" stroke-linecap="round"/>`;
      seamSvg += `<path d="M${q(pT1[0])},${q(pT1[1])} L${q(pC1[0])},${q(pC1[1])}" stroke="${INK}" stroke-width="${q(sw * 1.1)}" stroke-linecap="round"/>`;
    }
  }

  // Front brass toggle clasp (anchored at front throat d = dTop + 0.13)
  let claspSvg = "";
  if (frontVisible && cY > 0.12 && mode !== "shrug") {
    const dCl = dTop + 0.13;
    const clR = Math.max(3.2, 0.056 * k * scaleW);
    if (mode === "clasped") {
      const cp = B.at(dCl, frontX(dCl, 0));
      const cL = B.at(dCl, frontX(dCl, -0.095));
      const cR = B.at(dCl, frontX(dCl, 0.095));
      claspSvg += `<path d="M${q(cL[0])},${q(cL[1])} L${q(cR[0])},${q(cR[1])}" stroke="${INK}" stroke-width="${q(clR * 0.95)}" stroke-linecap="round"/>`;
      claspSvg += `<path d="M${q(cL[0])},${q(cL[1])} L${q(cR[0])},${q(cR[1])}" stroke="${E.claspBrass}" stroke-width="${q(clR * 0.55)}" stroke-linecap="round"/>`;
      claspSvg += `<ellipse cx="${q(cp[0] + clR * 0.65 * Math.sign(cY))}" cy="${q(cp[1])}" rx="${q(clR * 0.85)}" ry="${q(clR * 0.72)}" fill="${E.claspBrass}" stroke="${INK}" stroke-width="${q(Math.max(1.2, sw * 0.8))}"/>`;
      claspSvg += `<circle cx="${q(cp[0] + clR * 0.45 * Math.sign(cY))}" cy="${q(cp[1] - clR * 0.2)}" r="${q(clR * 0.24)}" fill="#fff0b0" opacity="0.85"/>`;
    } else {
      // Unclasped / draped: brass button on right edge, open loop on left edge
      const pL = B.at(dCl + 0.03, frontX(dCl, -openTop * 0.98));
      const pR = B.at(dCl + 0.03, frontX(dCl, openTop * 0.98));
      claspSvg += `<ellipse cx="${q(pL[0] - clR * 0.35)}" cy="${q(pL[1] + clR * 0.45)}" rx="${q(clR * 0.55)}" ry="${q(clR * 0.4)}" fill="none" stroke="${E.claspBrass}" stroke-width="${q(Math.max(1.4, clR * 0.36))}"/>`;
      claspSvg += `<ellipse cx="${q(pR[0] + clR * 0.2)}" cy="${q(pR[1] + clR * 0.3)}" rx="${q(clR * 0.75)}" ry="${q(clR * 0.62)}" fill="${E.claspBrass}" stroke="${INK}" stroke-width="${q(Math.max(1.1, sw * 0.75))}"/>`;
    }
  }

  // Folded collar rim around neck opening
  let collarSvg = "";
  if (mode !== "shrug" && frontVisible) {
    const colA = B.at(dTop + 0.02, frontX(dTop, -0.22));
    const colM = B.at(dTop + 0.12, frontX(dTop, 0));
    const colB = B.at(dTop + 0.02, frontX(dTop, 0.22));
    collarSvg += line([colA, colM, colB], E.woolRedS, Math.max(1.8, 0.035 * k), { smooth: true });
  }

  // Compose capelet body with clip + optional split mask + arm mask
  const splitAttr = splitCut ? ` mask="url(#${splitCutId})"` : "";
  const capBody =
    `<defs>${armMask.def}${splitCut}<clipPath id="${cid}"><path d="${bodyD}"/></clipPath></defs>` +
    `<g${armMask.attr}>` +
    `<g${splitAttr}>` +
    shape(bodyD, outlinePts, E.woolRed, E.woolRedS, k, { band: 0.28 }) +
    `<g clip-path="url(#${cid})">${pat}</g>` +
    collarSvg +
    `</g>` +
    seamSvg +
    claspSvg +
    `</g>`;

  return { under, over: capBody };
}

// ================================================================ 1. SÓL (10-year-old Icelandic girl)
export function makeSol(owner = "sol") {
  return makeStock("child", {
    owner,
    head: "round",
    hair: "braids",
    face: "freckles",
    garment: "school",
    palette: "teal",
    colours: {
      skin: "#f4d4bc",
      skinS: "#dfb69c",
      hair: "#d8a856",
      hairS: "#a87832",
      sheen: "#f0cc7c",
      top: "#4b6278",
      topS: "#334456",
      bot: "#2a2e38",
      botS: "#1c2028",
      shoe: "#382a24",
      shoeS: "#261c18",
      sole: "#201814",
      accent: "#efe6d2",
      tie: "#a82428",
    },
  });
}

// Sól's dark slate stockings drawn cleanly over lower shins (between skirt hem and ankle)
function solStockingsSvg(G) {
  const { R, k, P } = G;
  const lw = P.legW * k;
  const sw = 2 * inkW(k);
  let s = "";
  for (const S of ["L", "R"]) {
    const kn = P2(R.P["knee" + S]);
    const an = P2(R.P["ankle" + S]);
    const top = lerp2(kn, an, 0.08);
    const bot = lerp2(kn, an, 0.90);
    const d = smoothD(tubeOutline([top, bot], [lw * 0.70, lw * 0.50]), true, 0.2);
    s += `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${n(sw)}" stroke-linejoin="round"/>`;
    s += `<path d="${d}" fill="#2a2e38"/>`;
  }
  return s;
}

// Sól's clean cream Peter-Pan collar + 2-3 stitched grey-blue cloth patches (computed from exact skirt/sleeve geometry)
function solDressDetailsSvg(G, hasCapelet) {
  const { R, B, F, P, k, cY, sY, pose } = G;
  const sw = Math.max(1.1, 0.018 * k);
  const armMask = nearArmMask(G, 0.15, true);
  let out = `<defs>${armMask.def}</defs><g${armMask.attr}>`;

  // 1. Cream Peter-Pan collar at neck base (visible unless fully clasped capelet covers collar)
  if (!F.back && !hasCapelet) {
    const frontX = sY * 0.16;
    const nkC = B.at(0.11, frontX);
    const pL0 = B.at(-0.02, frontX - 0.16 * cY);
    const pL1 = B.at(0.14, frontX - 0.25 * cY);
    const pL2 = B.at(0.19, frontX - 0.06 * cY);
    const pR0 = B.at(-0.02, frontX + 0.16 * cY);
    const pR1 = B.at(0.14, frontX + 0.25 * cY);
    const pR2 = B.at(0.19, frontX + 0.06 * cY);
    if (cY > 0.15) {
      out += poly([pL0, pL1, pL2, nkC], E.woolCream, E.woolCreamS, k, { tension: 0.35, band: 0.3, w: sw });
      out += poly([nkC, pR2, pR1, pR0], E.woolCream, E.woolCreamS, k, { tension: 0.35, band: 0.3, w: sw });
    } else {
      // Side profile: single visible collar petal curving forward
      const sideSign = sgn(sY || 1);
      const sp0 = B.at(-0.02, frontX - sideSign * 0.12);
      const sp1 = B.at(0.14, frontX + sideSign * 0.16);
      const sp2 = B.at(0.17, frontX - sideSign * 0.04);
      out += poly([sp0, sp1, sp2], E.woolCream, E.woolCreamS, k, { tension: 0.35, band: 0.3, w: sw });
    }
  }

  // 2. Subtle stitched grey-blue cloth patches on Sól's worn A-line skirt (clipped to exact school dress bounds!)
  const pts = skirtPts(R, k, B, P, { from: 0.04, wTop: 0.42, wHip: 0.5, hemW: 0.52, hemU: 0.12, cloth: pose.cloth });
  const hipH = Math.abs(pts[9][0] - pts[1][0]) / 2;
  const hemH = Math.abs(pts[7][0] - pts[3][0]) / 2 || 1;
  const scx = (pts[3][0] + pts[7][0]) / 2;
  const sc = clamp((1.35 * hipH) / hemH, 1, 1.7);
  const hm = [3, 4, 5, 6, 7].map((i) => [scx + (pts[i][0] - scx) * sc, pts[i][1]]);
  const skOut = [pts[0], pts[1], lerp2(pts[1], hm[0], 0.5), ...hm, lerp2(pts[9], hm[4], 0.5), pts[9], pts[10]];
  const skD = smoothD(skOut, true, 0.25);
  const skCid = uid("skp");

  // Compute exact patch positions inside skirt (left mid-lower & right hem corner, matching cast-and-props-sheet.jpg)
  const midL = lerp2(pts[1], hm[0], 0.52);
  const midR = lerp2(pts[9], hm[4], 0.52);
  const p1 = lerp2(midL, midR, 0.28 + 0.12 * sY);
  const p2 = lerp2(hm[0], hm[4], 0.72 + 0.08 * sY);
  p2[1] -= 0.20 * k;

  const pw1 = 0.24 * k * (0.55 + 0.45 * Math.abs(cY));
  const ph1 = 0.27 * k;
  const pw2 = 0.22 * k * (0.55 + 0.45 * Math.abs(cY));
  const ph2 = 0.25 * k;

  out += `<defs><clipPath id="${skCid}"><path d="${skD}"/></clipPath></defs>`;
  out += `<g clip-path="url(#${skCid})">`;
  out += clothPatchSvg(p1[0], p1[1], pw1, ph1, -6, E.solPatch, "#4f6072", sw * 0.85);
  out += clothPatchSvg(p2[0], p2[1], pw2, ph2, 4, "#5d7084", "#445466", sw * 0.85);
  out += `</g></g>`;

  // 3. Subtle forearm sleeve patch on near visible sleeve (computed directly from elbow -> wrist)
  const front = Math.abs(sY) < 0.3;
  const nearSide = sY >= 0 ? "L" : "R";
  const arm = R.parts.find((p) => p.name === "arm" + nearSide);
  if (arm && (front || !R.far(arm)) && k >= 55) {
    const el = P2(R.P["elbow" + nearSide]);
    const wr = P2(R.P["wrist" + nearSide]);
    const mp = lerp2(el, wr, 0.42);
    const ang = (Math.atan2(wr[1] - el[1], wr[0] - el[0]) * 180) / Math.PI;
    out += clothPatchSvg(mp[0], mp[1], 0.20 * k, 0.14 * k, ang, E.solPatch, "#4f6072", sw * 0.78);
  }
  return out;
}

// Red braid ribbons over the child braid ends (matches cast-and-props-sheet.jpg red ties!)
function solRedBraidTiesSvg(G) {
  const { F, k } = G;
  if (k < 40) return "";
  const cy = Math.cos(F.yaw * D2R), sy = Math.sin(F.yaw * D2R);
  let s = "";
  for (const X of [-0.47, 0.47]) {
    const depth = -0.2 * cy - X * sy;
    if (depth < -0.35 && !F.back) continue;
    const x = X * cy + -0.2 * sy;
    s += ellipse(F.p(x, 0.48), 0.065 * k, 0.032 * k, E.woolRed, { stroke: INK, sw: Math.max(1, 0.02 * k) });
  }
  return s;
}

export function drawSol(sol, pose = {}, at = {}, opts = {}) {
  const G = sampleBody(sol, pose, at);
  const capeMode = opts.capelet ?? "none";
  const cape = wornCapeletSvg(G, { ...opts, capelet: capeMode, isElder: false });
  const stockings = opts.stockings === false ? "" : solStockingsSvg(G);
  const dressDetails = solDressDetailsSvg(G, capeMode === "clasped" || capeMode === "draped");
  const tear = tearDropSvg(G.F, opts.tear ?? opts.tears ?? 0);
  const ties = solRedBraidTiesSvg(G);

  return drawLayered(sol, pose, at, {
    ...opts,
    under: stockings + cape.under + (opts.under ?? ""),
    over: dressDetails + cape.over + ties + tear + (opts.over ?? ""),
  });
}

// ================================================================ 2. AMMA / GRANDMA (~70)
export function makeAmma(owner = "amma") {
  return makeStock("elder", {
    owner,
    head: "round",
    hair: "scarf",
    face: "crone",
    garment: "dress",
    palette: "brown",
    colours: {
      skin: "#e8c4a6",
      skinS: "#d4aa8c",
      hair: "#e2e0dc",
      hairS: "#b8b4b0",
      brow: "#c8c2b8",
      top: "#3c3638",
      topS: "#262226",
      shawl: "#2a2a34",
      ribbon: "#262832",
      apron: "#ddd5c2",
      apronS: "#b4aa96",
      shoe: "#3a2a20",
      shoeS: "#261c14",
    },
  });
}

// Amma's silver hairline crescent + peeking nape bun + kerchief throat tie + sleeve stitch patch (S16 continuity!)
function ammaDetailsSvg(G, hasCapelet) {
  const { R, B, F, k, cY, sY } = G;
  const sw = Math.max(1.1, 0.018 * k);
  let out = "";

  // 0. Subtle silver-white parted hairline crescent under headscarf front rim (matches cast-and-props-sheet.jpg)
  if (!F.back && k >= 45) {
    const hlL = F.p(F.fcx - 0.30 * F.cf, -0.22);
    const hlM = F.p(F.fcx, -0.35);
    const hlR = F.p(F.fcx + 0.30 * F.cf, -0.22);
    const hlTop = F.p(F.fcx, -0.44);
    const hPts = [hlL, F.p(F.fcx - 0.24 * F.cf, -0.38), hlTop, F.p(F.fcx + 0.24 * F.cf, -0.38), hlR, hlM];
    out += poly(hPts, "#e2e0dc", "#b8b4b0", k, { tension: 0.32, band: 0.3, w: sw * 0.85 });
    // Center part line
    out += line([hlTop, hlM], "#9c9894", Math.max(0.9, 0.014 * k));
  }

  // 1. Dark slate kerchief knot + two short tied ends at front throat (matches cast-and-props-sheet.jpg)
  if (!F.back && cY > 0.05 && !hasCapelet) {
    const fx = sY * 0.16;
    const knot = B.at(0.05, fx);
    const tL = [knot, B.at(0.24, fx - 0.11 * cY), B.at(0.20, fx - 0.02 * cY)];
    const tR = [knot, B.at(0.26, fx + 0.09 * cY), B.at(0.19, fx + 0.01 * cY)];
    out += poly(tL, "#262832", "#1a1c24", k, { tension: 0.25, w: sw });
    out += poly(tR, "#262832", "#1a1c24", k, { tension: 0.25, w: sw });
    out += ellipse(knot, 0.06 * k, 0.05 * k, "#2a2c38", { stroke: INK, sw });
  }

  // 2. Subtle sleeve stitch patch on Amma's worn dark charcoal-brown left sleeve/cuff
  const front = Math.abs(sY) < 0.35;
  for (const S of ["L"]) {
    const arm = R.parts.find((p) => p.name === "arm" + S);
    if (!arm || (!front && R.far(arm)) || k < 45) continue;
    const el = P2(R.P["elbow" + S]);
    const wr = P2(R.P["wrist" + S]);
    const mp = lerp2(el, wr, 0.45);
    const ang = (Math.atan2(wr[1] - el[1], wr[0] - el[0]) * 180) / Math.PI;
    out += clothPatchSvg(mp[0], mp[1], 0.22 * k, 0.15 * k, ang, "#524c50", "#383236", sw * 0.8);
  }

  return out;
}

export function drawAmma(amma, pose = {}, at = {}, opts = {}) {
  const G = sampleBody(amma, pose, at);
  const capeMode = opts.capelet ?? "none";
  const cape = wornCapeletSvg(G, { ...opts, capelet: capeMode, isElder: true });
  const details = ammaDetailsSvg(G, capeMode === "clasped" || capeMode === "draped");
  const tear = tearDropSvg(G.F, opts.tear ?? opts.tears ?? 0);

  return drawLayered(amma, pose, at, {
    ...opts,
    under: cape.under + (opts.under ?? ""),
    over: details + cape.over + tear + (opts.over ?? ""),
  });
}

// ================================================================ 3. HERO PROP: CAPELET (Standalone)
export function capeletGrips(x, y, scale = 1, opts = {}) {
  const state = opts.state ?? "worn";
  const flip = opts.flip ? -1 : 1;
  const s = scale;
  if (state === "held") {
    return { topGrip: [x, y - 92 * s], claspPt: [x + 4 * flip * s, y - 24 * s] };
  }
  if (state === "whip") {
    return { topGrip: [x - 75 * flip * s, y - 20 * s], claspPt: [x - 20 * flip * s, y - 10 * s] };
  }
  return { topGrip: [x, y - 78 * s], claspPt: [x + 8 * flip * s, y - 50 * s] };
}

export function drawCapelet(x, y, scale = 1, opts = {}) {
  const state = opts.state ?? "worn"; // 'worn' | 'shrug' | 'dropped' | 'whip' | 'held'
  const claspOpen = opts.claspOpen ?? (state === "dropped" || state === "shrug");
  const rot = opts.rot ?? 0;
  const flip = opts.flip ? -1 : 1;
  const sw = 2.8;
  const cidL = uid("cpl");
  const cidR = uid("cpr");

  let inner = "";

  if (state === "dropped") {
    // Draped/folded crimson Nordic capelet resting naturally on stool/floor with folded hood & scalloped hem folds
    const hoodD = "M-44,-34 C-34,-58 14,-62 38,-44 C20,-28 -26,-24 -44,-34 Z";
    const bodyD =
      "M-112,26 C-118,-8 -82,-38 -36,-42 C8,-48 64,-34 108,-6 C124,10 122,38 92,46 " +
      "C64,54 38,38 14,48 C-14,58 -42,40 -74,48 C-98,54 -110,42 -112,26 Z";
    inner += `<defs><clipPath id="${cidL}"><path d="${bodyD}"/></clipPath></defs>`;
    inner += `<ellipse cx="0" cy="44" rx="116" ry="16" fill="#120e1a" opacity="0.34"/>`;
    inner += `<path d="${hoodD}" fill="${E.woolRedS}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    inner += `<path d="${bodyD}" fill="${E.woolRed}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    inner += `<g clip-path="url(#${cidL})">`;
    // Draped cloth fold shadows
    inner += `<path d="M-38,-42 C-16,-6 -24,22 -42,50 L-8,54 C4,22 8,-10 -12,-44 Z" fill="${E.woolRedS}" opacity="0.52"/>`;
    inner += `<path d="M44,-32 C64,2 62,24 46,52 L126,52 L126,-36 Z" fill="${E.woolRedS}" opacity="0.44"/>`;
    // Nordic stars + diamond border across draped folds
    inner += nordicStarSvg(-64, 2, 22, E.woolCream, E.woolRed);
    inner += nordicStarSvg(14, -2, 23, E.woolCream, E.woolRed);
    inner += nordicStarSvg(80, 10, 19, E.woolCream, E.woolRed);
    inner += `<path d="M-118,22 Q-48,38 12,26 Q72,18 120,30" fill="none" stroke="${E.woolCream}" stroke-width="2.5"/>`;
    inner += `<path d="M-118,34 Q-48,50 12,38 Q72,30 120,42" fill="none" stroke="${E.woolCream}" stroke-width="2.5"/>`;
    for (let i = -4; i <= 4; i++) {
      const dx = i * 24;
      const dy = 29 + Math.sin(i * 1.1) * 4;
      inner += `<polygon points="${dx},${q(dy - 6)} ${dx + 6},${q(dy)} ${dx},${q(dy + 6)} ${dx - 6},${q(dy)}" fill="none" stroke="${E.woolCream}" stroke-width="2.0"/>`;
    }
    inner += `</g>`;
    inner += `<path d="M-38,-40 Q-18,-4 -34,44 M46,-30 Q62,2 48,44" fill="none" stroke="${INK}" stroke-width="2.2" opacity="0.7"/>`;
    // Brass toggle clasp resting near collar fold
    inner += `<line x1="-22" y1="-34" x2="-4" y2="-32" stroke="${INK}" stroke-width="6.5" stroke-linecap="round"/>`;
    inner += `<line x1="-22" y1="-34" x2="-4" y2="-32" stroke="${E.claspBrass}" stroke-width="3.5" stroke-linecap="round"/>`;
    inner += `<ellipse cx="-4" cy="-32" rx="8.5" ry="6.5" fill="${E.claspBrass}" stroke="${INK}" stroke-width="2.2"/>`;
    inner += `<circle cx="-6" cy="-34" r="2.1" fill="#fff0b0"/>`;
  } else if (state === "whip") {
    // Dynamic mid-air billowing sweep (S28 when Sól whips capelet toward Amma!)
    const billowD =
      "M-126,-26 C-92,-58 -24,-78 58,-54 C96,-42 132,-16 140,14 " +
      "C118,36 86,52 46,42 C18,34 -8,64 -52,58 C-86,54 -116,24 -126,-26 Z";
    const backWingD =
      "M-96,26 C-56,74 28,84 114,44 C78,44 26,28 -36,24 C-64,22 -84,22 -96,26 Z";
    inner += `<defs><clipPath id="${cidL}"><path d="${billowD}"/></clipPath></defs>`;
    // Trailing inner shadow wing flaring behind sweep
    inner += `<path d="${backWingD}" fill="#521014" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    inner += `<path d="${billowD}" fill="${E.woolRed}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    inner += `<g clip-path="url(#${cidL})">`;
    inner += `<path d="M12,-66 C48,-24 44,18 6,54 L144,44 L144,-68 Z" fill="${E.woolRedS}" opacity="0.44"/>`;
    inner += `<path d="M-124,-22 Q-4,-62 134,-12" fill="none" stroke="${E.woolCream}" stroke-width="2.8"/>`;
    inner += `<path d="M-124,-10 Q-4,-50 134,0" fill="none" stroke="${E.woolCream}" stroke-width="2.4"/>`;
    inner += nordicStarSvg(-58, 6, 23, E.woolCream, E.woolRed);
    inner += nordicStarSvg(14, -10, 26, E.woolCream, E.woolRed);
    inner += nordicStarSvg(86, 2, 22, E.woolCream, E.woolRed);
    inner += `<path d="M-106,36 Q-8,20 132,26" fill="none" stroke="${E.woolCream}" stroke-width="2.6"/>`;
    inner += `<path d="M-102,48 Q-4,32 132,38" fill="none" stroke="${E.woolCream}" stroke-width="2.6"/>`;
    for (let i = -3; i <= 4; i++) {
      const dx = i * 24 + 8;
      const dy = 34 + Math.sin(i * 0.7) * 5;
      inner += `<polygon points="${dx},${q(dy - 6)} ${dx + 6},${q(dy)} ${dx},${q(dy + 6)} ${dx - 6},${q(dy)}" fill="none" stroke="${E.woolCream}" stroke-width="2.1"/>`;
    }
    inner += `</g>`;
    // Sweeping cloth fold crease + wind motion lines
    inner += `<path d="M-102,-20 Q-24,-12 22,36" fill="none" stroke="${INK}" stroke-width="2.2" opacity="0.55"/>`;
    inner += `<path d="M-148,-40 Q-128,-54 -102,-56 M-140,-8 Q-126,-20 -106,-22" fill="none" stroke="${E.woolCream}" stroke-width="2.2" stroke-linecap="round" opacity="0.55"/>`;
    // Glinting brass clasp on leading collar grip corner
    inner += `<ellipse cx="-96" cy="-26" rx="9" ry="7" fill="${E.claspBrass}" stroke="${INK}" stroke-width="2.2"/>`;
    inner += `<circle cx="-99" cy="-28" r="2.4" fill="#fff0b0"/>`;
  } else if (state === "held") {
    // Dangled vertically from top hood by hand (matches cast-and-props-sheet.jpg top-left!)
    const hoodBack = "M-34,-54 C-32,-88 -12,-102 0,-102 C14,-102 32,-86 34,-54 Z";
    const hoodHole = "M-18,-56 C-18,-82 -6,-92 0,-92 C8,-92 18,-80 18,-56 C10,-46 -10,-46 -18,-56 Z";
    const leftD = "M-34,-54 C-58,-12 -74,34 -78,74 C-54,88 -26,96 -10,96 L-4,-38 Z";
    const rightD = "M34,-54 C58,-12 74,34 78,74 C54,88 26,96 10,96 L4,-38 Z";
    inner += `<defs><clipPath id="${cidL}"><path d="${leftD}"/></clipPath><clipPath id="${cidR}"><path d="${rightD}"/></clipPath></defs>`;
    // Inner dark crimson back drape visible through front split
    inner += `<path d="M-18,-44 L18,-44 L22,84 C8,88 -8,88 -22,84 Z" fill="#521014" stroke="${INK}" stroke-width="${sw}"/>`;
    inner += `<path d="${hoodBack}" fill="${E.woolRed}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    inner += `<path d="${hoodHole}" fill="#5c1418" stroke="${INK}" stroke-width="2.2"/>`;
    // Left & right panels
    inner += `<path d="${leftD}" fill="${E.woolRed}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    inner += `<path d="${rightD}" fill="${E.woolRed}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    // Pattern on left panel
    inner += `<g clip-path="url(#${cidL})">`;
    inner += `<path d="M-64,-12 L-2,-16" stroke="${E.woolCream}" stroke-width="2.6"/>`;
    inner += nordicStarSvg(-36, 26, 22, E.woolCream, E.woolRed);
    inner += `<path d="M-84,58 Q-44,68 -4,68" fill="none" stroke="${E.woolCream}" stroke-width="2.4"/>`;
    inner += `<path d="M-84,70 Q-44,80 -4,80" fill="none" stroke="${E.woolCream}" stroke-width="2.4"/>`;
    for (let i = 0; i < 4; i++) {
      const dx = -66 + i * 18;
      inner += `<polygon points="${dx},62 ${dx + 6},68 ${dx},74 ${dx - 6},68" fill="none" stroke="${E.woolCream}" stroke-width="2"/>`;
    }
    inner += `</g>`;
    // Pattern on right panel + subtle right-side shade
    inner += `<g clip-path="url(#${cidR})">`;
    inner += `<path d="M2,-16 L64,-12" stroke="${E.woolCream}" stroke-width="2.6"/>`;
    inner += nordicStarSvg(36, 26, 22, E.woolCream, E.woolRed);
    inner += `<path d="M4,68 Q44,68 84,58" fill="none" stroke="${E.woolCream}" stroke-width="2.4"/>`;
    inner += `<path d="M4,80 Q44,80 84,70" fill="none" stroke="${E.woolCream}" stroke-width="2.4"/>`;
    for (let i = 0; i < 4; i++) {
      const dx = 14 + i * 18;
      inner += `<polygon points="${dx},62 ${dx + 6},68 ${dx},74 ${dx - 6},68" fill="none" stroke="${E.woolCream}" stroke-width="2"/>`;
    }
    inner += `<path d="M30,-54 L84,84 L38,96 L18,-44 Z" fill="${E.woolRedS}" opacity="0.34"/>`;
    inner += `</g>`;
    // Front brass clasp
    if (!claspOpen) {
      inner += `<line x1="-14" y1="-34" x2="10" y2="-34" stroke="${INK}" stroke-width="7.5" stroke-linecap="round"/>`;
      inner += `<line x1="-14" y1="-34" x2="10" y2="-34" stroke="${E.claspBrass}" stroke-width="4" stroke-linecap="round"/>`;
      inner += `<ellipse cx="10" cy="-34" rx="8.5" ry="7.2" fill="${E.claspBrass}" stroke="${INK}" stroke-width="2.2"/>`;
      inner += `<circle cx="8" cy="-36" r="2.2" fill="#fff0b0"/>`;
    }
  } else {
    // 'worn' / 'shrug' showcase (matches cast-and-props-sheet.jpg bottom-left 100%!)
    const spread = state === "shrug" ? 14 : 0;
    const hoodD =
      `M${-58 - spread * 0.4},-56 C-48,-84 -24,-96 0,-90 C24,-96 48,-84 ${58 + spread * 0.4},-56 ` +
      `C34,-44 -34,-44 ${-58 - spread * 0.4},-56 Z`;
    const innerBack = `M-26,-52 L26,-52 L34,68 C14,72 -14,72 -34,68 Z`;
    const leftD =
      `M${-52 - spread * 0.4},-58 C-86,-42 -114,2 -128,62 ` +
      `C-92,78 -48,88 -18,86 L${-6 - spread * 0.5},-46 Z`;
    const rightD =
      `M${52 + spread * 0.4},-58 C86,-42 114,2 128,62 ` +
      `C92,78 48,88 18,86 L${6 + spread * 0.5},-46 Z`;

    inner += `<defs><clipPath id="${cidL}"><path d="${leftD}"/></clipPath><clipPath id="${cidR}"><path d="${rightD}"/></clipPath></defs>`;
    // Inner dark shadow lining visible through front inverted-V opening
    inner += `<path d="${innerBack}" fill="#521014" stroke="${INK}" stroke-width="${sw}"/>`;
    // Folded crimson hood collar
    inner += `<path d="${hoodD}" fill="${E.woolRedS}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    inner += `<path d="M-36,-66 Q0,-52 36,-66" fill="none" stroke="${INK}" stroke-width="2.2"/>`;
    // Main left and right capelet wings
    inner += `<path d="${leftD}" fill="${E.woolRed}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    inner += `<path d="${rightD}" fill="${E.woolRed}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;

    // Helper to stamp symmetric woven Icelandic pattern on each panel
    const panelPattern = (sgnSide) => {
      let p = "";
      // Upper zigzag border strip
      let zig = "";
      for (let i = 0; i <= 10; i++) {
        const u = i / 10;
        const px = sgnSide * lerp(10, 108, u);
        const py = lerp(-26, -34, u) + (i % 2 === 0 ? -5 : 5);
        zig += `${i === 0 ? "M" : "L"}${q(px)},${q(py)} `;
      }
      p += `<path d="M${sgnSide * 6},-36 Q${sgnSide * 62},-42 ${sgnSide * 116},-28" fill="none" stroke="${E.woolCream}" stroke-width="2.5"/>`;
      p += `<path d="${zig}" fill="none" stroke="${E.woolCream}" stroke-width="2.6" stroke-linejoin="miter"/>`;
      p += `<path d="M${sgnSide * 6},-16 Q${sgnSide * 64},-22 ${sgnSide * 118},-8" fill="none" stroke="${E.woolCream}" stroke-width="2.5"/>`;

      // Main 8-point Nordic stars + side diamond pips
      p += nordicStarSvg(sgnSide * 48, 12, 26, E.woolCream, E.woolRed);
      p += nordicStarSvg(sgnSide * 102, 18, 22, E.woolCream, E.woolRed);
      // Small cream diamonds between stars
      for (const [dx, dy] of [[20, 4], [76, 8], [76, 26], [22, 26]]) {
        p += `<polygon points="${sgnSide * dx},${dy - 5} ${sgnSide * (dx + 5)},${dy} ${sgnSide * dx},${dy + 5} ${sgnSide * (dx - 5)},${dy}" fill="${E.woolCream}"/>`;
      }

      // Lower hollow-diamond chain border framed by twin cream woven stripes
      p += `<path d="M${sgnSide * 8},46 Q${sgnSide * 68},46 ${sgnSide * 130},30" fill="none" stroke="${E.woolCream}" stroke-width="2.6"/>`;
      p += `<path d="M${sgnSide * 10},64 Q${sgnSide * 70},64 ${sgnSide * 132},48" fill="none" stroke="${E.woolCream}" stroke-width="2.6"/>`;
      for (let i = 0; i < 6; i++) {
        const u = (i + 0.5) / 6;
        const dx = sgnSide * lerp(18, 122, u);
        const dy = lerp(55, 42, u);
        p += `<polygon points="${q(dx)},${q(dy - 7)} ${q(dx + 7)},${q(dy)} ${q(dx)},${q(dy + 7)} ${q(dx - 7)},${q(dy)}" fill="none" stroke="${E.woolCream}" stroke-width="2.3"/>`;
      }
      return p;
    };

    inner += `<g clip-path="url(#${cidL})">${panelPattern(-1)}<path d="M-128,44 Q-72,82 -18,86 L-18,96 L-134,82 Z" fill="${E.woolRedS}" opacity="0.32"/></g>`;
    inner += `<g clip-path="url(#${cidR})">${panelPattern(1)}<path d="M44,-54 L134,68 L74,88 L24,-46 Z" fill="${E.woolRedS}" opacity="0.34"/></g>`;
    // Crisp dark seam borders on center front opening
    inner += `<path d="${leftD}" fill="none" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    inner += `<path d="${rightD}" fill="none" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;

    // Front brass clasp at collar throat
    if (!claspOpen) {
      inner += `<line x1="-18" y1="-48" x2="10" y2="-48" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>`;
      inner += `<line x1="-18" y1="-48" x2="10" y2="-48" stroke="${E.claspBrass}" stroke-width="4.5" stroke-linecap="round"/>`;
      inner += `<ellipse cx="12" cy="-48" rx="9.5" ry="8" fill="${E.claspBrass}" stroke="${INK}" stroke-width="2.4"/>`;
      inner += `<circle cx="9.5" cy="-50.5" r="2.6" fill="#fff0b0" opacity="0.9"/>`;
    } else {
      inner += `<ellipse cx="${-14 - spread * 0.4}" cy="-44" rx="7" ry="5" fill="none" stroke="${E.claspBrass}" stroke-width="3.2"/>`;
      inner += `<ellipse cx="${16 + spread * 0.4}" cy="-45" rx="9" ry="7.5" fill="${E.claspBrass}" stroke="${INK}" stroke-width="2.3"/>`;
      inner += `<circle cx="${14 + spread * 0.4}" cy="-47.5" r="2.2" fill="#fff0b0"/>`;
    }
  }

  return `<g transform="translate(${q(x)},${q(y)}) rotate(${q(rot)}) scale(${q(scale * flip)},${q(scale)})">${inner}</g>`;
}

// ================================================================ 4. HERO PROP: KNITTING NEEDLES & STRIP
export function knittingGrips(x, y, scale = 1, opts = {}) {
  const rot = (opts.rot ?? 0) * D2R;
  const c = Math.cos(rot), sn = Math.sin(rot);
  const tr = (lx, ly) => [x + (lx * c - ly * sn) * scale, y + (lx * sn + ly * c) * scale];
  return {
    leftNeedle: tr(-72, -16),
    rightNeedle: tr(72, -16),
    tailTip: tr(38, 126),
  };
}

export function drawKnitting(x, y, scale = 1, opts = {}) {
  const loops = clamp(Math.round(opts.loops ?? 12), 0, 12);
  const tailLen = clamp(opts.tailLen ?? 0.85, 0, 1);
  const unravel = clamp(opts.unravel ?? 0, 0, 1);
  const phase = opts.phase ?? 0;
  const rot = opts.rot ?? 0;
  const flat = opts.flat ?? false;
  const sw = 2.6;

  // Gentle clicking needle rock driven deterministically by phase
  const clickL = Math.sin(phase) * 4.5;
  const clickR = -Math.sin(phase + 0.5) * 4.5;

  let inner = "";

  // Crossed birch knitting needles (back needle first, front needle second)
  const drawNeedle = (x0, y0, x1, y1, deg) => {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    const dx = x1 - x0, dy = y1 - y0;
    const dl = Math.hypot(dx, dy) || 1;
    const nx = -dy / dl, ny = dx / dl;
    const r0 = 3.8, r1 = 1.6;
    const d =
      `M${q(x0 + nx * r0)},${q(y0 + ny * r0)} L${q(x1 + nx * r1)},${q(y1 + ny * r1)} ` +
      `L${q(x1 + (dx / dl) * 9)},${q(y1 + (dy / dl) * 9)} ` +
      `L${q(x1 - nx * r1)},${q(y1 - ny * r1)} L${q(x0 - nx * r0)},${q(y0 - ny * r0)} Z`;
    return (
      `<g transform="rotate(${q(deg)} ${q(mx)} ${q(my)})">` +
      `<path d="${d}" fill="${E.birchNeedle}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>` +
      `<line x1="${q(x0)}" y1="${q(y0)}" x2="${q(x1)}" y2="${q(y1)}" stroke="${E.birchNeedleS}" stroke-width="1.5" opacity="0.65"/>` +
      `<circle cx="${q(x0)}" cy="${q(y0)}" r="6.8" fill="${E.birchNeedle}" stroke="${INK}" stroke-width="${sw}"/>` +
      `<circle cx="${q(x0 - 1.8)}" cy="${q(y0 - 1.8)}" r="2.1" fill="#f5e6c4" opacity="0.8"/>` +
      `</g>`
    );
  };

  // Back birch needle (bottom-left to top-right)
  inner += drawNeedle(-106, -12, 24, -84, clickL);

  // Unfinished red-and-cream striped knitted wool strip
  const dropOffset = unravel * 24 + (12 - loops) * 1.4;
  const topDropL = -50 + dropOffset * 0.55;
  const topDropR = -44 + dropOffset;
  const stripCid = uid("kn");
  const stripD =
    `M-38,${q(topDropL)} C-14,${q(topDropL - 10)} 14,${q(topDropR - 6)} 32,${q(topDropR)} ` +
    `C38,2 30,44 12,86 C-8,94 -34,94 -54,84 C-60,46 -46,-8 -38,${q(topDropL)} Z`;

  inner += `<defs><clipPath id="${stripCid}"><path d="${stripD}"/></clipPath></defs>`;
  inner += `<path d="${stripD}" fill="${E.woolRed}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  inner += `<g clip-path="url(#${stripCid})">`;
  // Cream stripe 1 (upper-mid)
  inner += `<path d="M-72,-12 Q-8,-2 52,-12 L52,24 Q-8,34 -72,22 Z" fill="${E.woolCream}"/>`;
  // Cream thin stripe 2 (lower)
  inner += `<path d="M-72,48 Q-12,56 44,44 L44,62 Q-12,72 -72,62 Z" fill="${E.woolCream}"/>`;
  // Shadow edge on right side of cloth
  inner += `<path d="M6,-60 L54,-60 L48,104 L-8,104 Q16,28 6,-60 Z" fill="${INK}" opacity="0.18"/>`;
  // Hand-knitted rib/V stitch texture lines
  for (let row = 0; row < 8; row++) {
    const ry = -34 + row * 15 + dropOffset * 0.35;
    let vd = "";
    for (let col = -3; col <= 2; col++) {
      const vx = col * 14 - row * 1.6;
      vd += `M${q(vx - 5)},${q(ry - 4)} L${q(vx)},${q(ry + 3)} L${q(vx + 5)},${q(ry - 4)} `;
    }
    const isCream = (ry > -10 && ry < 24) || (ry > 48 && ry < 64);
    inner += `<path d="${vd}" fill="none" stroke="${isCream ? E.woolCreamS : E.woolRedS}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity="0.85"/>`;
  }
  inner += `</g>`;
  inner += `<path d="${stripD}" fill="none" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;

  // Bottom fringe cast-on yarns (matches cast-and-props-sheet.jpg)
  for (let i = 0; i < 6; i++) {
    const fx = lerp(-48, 8, i / 5);
    const fy = 86 + Math.sin(i * 1.4) * 3;
    const sway = (hash(i + 11) - 0.5) * 10;
    inner += `<path d="M${q(fx)},${q(fy)} Q${q(fx + sway * 0.6)},${q(fy + 11)} ${q(fx + sway)},${q(fy + 19)}" fill="none" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/>`;
    inner += `<path d="M${q(fx)},${q(fy)} Q${q(fx + sway * 0.6)},${q(fy + 11)} ${q(fx + sway)},${q(fy + 19)}" fill="none" stroke="${E.woolRed}" stroke-width="2.2" stroke-linecap="round"/>`;
  }

  // Front birch needle (bottom-right to top-left)
  inner += drawNeedle(106, -10, -24, -84, clickR);

  // Live red stitch loops seated along the birch needle shafts (loops: 12..0)
  for (let i = 0; i < loops; i++) {
    const u = i / 11;
    let lx, ly, ang;
    if (i < 6) {
      const t = i / 5;
      lx = lerp(-34, -4, t);
      ly = lerp(-52, -68, t);
      ang = -28;
    } else {
      const t = (i - 6) / 5;
      lx = lerp(4, 34, t);
      ly = lerp(-68, -50, t);
      ang = 28;
    }
    void u;
    inner += `<ellipse cx="${q(lx)}" cy="${q(ly)}" rx="4.4" ry="7.2" transform="rotate(${ang} ${q(lx)} ${q(ly)})" fill="${E.woolRed}" stroke="${INK}" stroke-width="1.8"/>`;
  }

  // S22 unraveling dropped loops cascading off the right birch needle tip!
  if (unravel > 0.02 || loops < 12) {
    const dropped = Math.max(Math.round(unravel * 6), 12 - loops);
    if (dropped > 0) {
      let ud = `M${q(28 - unravel * 6)},${q(-48 + dropOffset * 0.6)}`;
      for (let i = 1; i <= dropped; i++) {
        const ux = 32 + i * (7 + unravel * 4);
        const uy = -44 + dropOffset * 0.6 + i * (11 + unravel * 8) + Math.sin(i * 2.3 + phase) * 8;
        ud += ` Q${q(ux + 12)},${q(uy - 6)} ${q(ux)},${q(uy)}`;
      }
      inner += `<path d="${ud}" fill="none" stroke="${INK}" stroke-width="5.2" stroke-linecap="round"/>`;
      inner += `<path d="${ud}" fill="none" stroke="${E.woolRed}" stroke-width="2.8" stroke-linecap="round"/>`;
    }
  }

  // Shrinking cut frayed red yarn tail looping off the right side (tailLen: 0..1)
  if (tailLen > 0.03) {
    const tL = tailLen;
    // Parametric tail path scaled smoothly by tailLen
    const pts = [
      [30, -42],
      [48, -12],
      [42, 24],
      [66, 46],
      [44, 68],
      [64, 92],
      [34, 114],
      [18, 128],
    ];
    const maxSeg = Math.max(1, Math.floor(tL * (pts.length - 1)));
    const rem = tL * (pts.length - 1) - maxSeg;
    const active = pts.slice(0, maxSeg + 1);
    if (maxSeg < pts.length - 1 && rem > 0.01) {
      active.push(lerp2(pts[maxSeg], pts[maxSeg + 1], rem));
    }
    const td = smoothD(active, false, 0.35);
    inner += `<path d="${td}" fill="none" stroke="${INK}" stroke-width="5.6" stroke-linecap="round"/>`;
    inner += `<path d="${td}" fill="none" stroke="${E.woolRed}" stroke-width="3.0" stroke-linecap="round"/>`;
    // Tiny frayed fibers at the cut yarn tip
    const tip = active[active.length - 1];
    for (const [fx, fy] of [[-5, 6], [0, 8], [5, 5]]) {
      inner += `<line x1="${q(tip[0])}" y1="${q(tip[1])}" x2="${q(tip[0] + fx)}" y2="${q(tip[1] + fy)}" stroke="${E.woolRed}" stroke-width="1.5" stroke-linecap="round"/>`;
    }
  }

  const sy = flat ? scale * 0.56 : scale;
  return `<g transform="translate(${q(x)},${q(y)}) rotate(${q(rot)}) scale(${q(scale)},${q(sy)})">${inner}</g>`;
}

// ================================================================ 5. HERO PROP: SINGLE RED YARN SKEIN (S03-S05 ONLY)
export function drawYarnSkein(x, y, scale = 1, opts = {}) {
  const state = opts.state ?? "intact"; // 'intact' | 'slashed' | 'yanked'
  const pullProgress = clamp(opts.pullProgress ?? 0, 0, 1);
  const rot = opts.rot ?? 0;
  const pullAngle = opts.pullAngle ?? -18;
  const sw = 2.6;
  const r = 44 * (state === "yanked" ? lerp(1, 0.62, pullProgress) : 1);
  const cid = uid("ysk");

  let inner = "";
  // Soft contact shadow
  inner += `<ellipse cx="2" cy="${q(r * 0.88)}" rx="${q(r * 0.96)}" ry="${q(r * 0.28)}" fill="#120e1a" opacity="0.34"/>`;

  if (state === "slashed") {
    // Two slightly parted halves cleanly severed diagonally by claws
    for (const [dx, dy, clipSide] of [[-6, -4, "L"], [7, 5, "R"]]) {
      const hcid = uid("ysh");
      const clipRect = clipSide === "L"
        ? `<polygon points="-60,-60 60,-60 -60,60"/>`
        : `<polygon points="60,-60 60,60 -60,60"/>`;
      inner += `<defs><clipPath id="${hcid}">${clipRect}</clipPath></defs>`;
      inner += `<g transform="translate(${dx},${dy})" clip-path="url(#${hcid})">`;
      inner += `<circle cx="0" cy="0" r="${q(r)}" fill="${E.woolRed}" stroke="${INK}" stroke-width="${sw}"/>`;
      inner += `<path d="M-36,-18 Q0,-34 36,-8 M-40,4 Q-4,-12 38,16 M-28,28 Q8,14 30,32 M-18,-36 Q-8,0 -22,36 M10,-38 Q22,-4 6,38" fill="none" stroke="${E.woolRedS}" stroke-width="2.6"/>`;
      inner += `<path d="M-30,-22 Q0,-34 26,-16 M-34,12 Q-6,0 24,18" fill="none" stroke="#c83c40" stroke-width="1.6" opacity="0.7"/>`;
      inner += `</g>`;
    }
    // Severed jagged yarn ends curling out of the slash gap
    for (let i = 0; i < 6; i++) {
      const u = (i - 2.5) / 3;
      const sx = u * 26, sy = -u * 26;
      const curl = (i % 2 === 0 ? 1 : -1) * 14;
      inner += `<path d="M${q(sx)},${q(sy)} Q${q(sx + curl)},${q(sy - 8)} ${q(sx + curl * 1.4)},${q(sy + 4)}" fill="none" stroke="${INK}" stroke-width="4.2" stroke-linecap="round"/>`;
      inner += `<path d="M${q(sx)},${q(sy)} Q${q(sx + curl)},${q(sy - 8)} ${q(sx + curl * 1.4)},${q(sy + 4)}" fill="none" stroke="${E.woolRed}" stroke-width="2.2" stroke-linecap="round"/>`;
    }
  } else {
    // Intact or yanked wound yarn ball
    inner += `<defs><clipPath id="${cid}"><circle cx="0" cy="0" r="${q(r)}"/></clipPath></defs>`;
    inner += `<circle cx="0" cy="0" r="${q(r)}" fill="${E.woolRed}" stroke="${INK}" stroke-width="${sw}"/>`;
    inner += `<g clip-path="url(#${cid})">`;
    // Shadow crescent on lower right
    inner += `<circle cx="${q(r * 0.25)}" cy="${q(r * 0.22)}" r="${q(r * 0.95)}" fill="${E.woolRedS}" opacity="0.46"/>`;
    // Layered curved yarn windings
    const kS = r / 44;
    inner += `<g fill="none" stroke="${E.woolRedS}" stroke-width="${q(2.6 * kS)}" stroke-linecap="round">`;
    inner += `<path d="M${q(-40 * kS)},${q(-16 * kS)} Q0,${q(-34 * kS)} ${q(40 * kS)},${q(-8 * kS)}"/>`;
    inner += `<path d="M${q(-44 * kS)},${q(2 * kS)} Q${q(-4 * kS)},${q(-14 * kS)} ${q(42 * kS)},${q(14 * kS)}"/>`;
    inner += `<path d="M${q(-36 * kS)},${q(22 * kS)} Q${q(4 * kS)},${q(6 * kS)} ${q(36 * kS)},${q(30 * kS)}"/>`;
    inner += `<path d="M${q(-20 * kS)},${q(-42 * kS)} Q${q(-6 * kS)},0 ${q(-26 * kS)},${q(42 * kS)}"/>`;
    inner += `<path d="M${q(8 * kS)},${q(-42 * kS)} Q${q(22 * kS)},${q(-2 * kS)} ${q(2 * kS)},${q(42 * kS)}"/>`;
    inner += `</g>`;
    // Warm top-left yarn fiber highlights
    inner += `<g fill="none" stroke="#cf4448" stroke-width="${q(1.7 * kS)}" stroke-linecap="round" opacity="0.72">`;
    inner += `<path d="M${q(-32 * kS)},${q(-20 * kS)} Q${q(-4 * kS)},${q(-32 * kS)} ${q(24 * kS)},${q(-16 * kS)}"/>`;
    inner += `<path d="M${q(-36 * kS)},${q(-2 * kS)} Q${q(-8 * kS)},${q(-12 * kS)} ${q(20 * kS)},${q(2 * kS)}"/>`;
    inner += `</g></g>`;
    inner += `<circle cx="0" cy="0" r="${q(r)}" fill="none" stroke="${INK}" stroke-width="${sw}"/>`;

    if (state === "yanked") {
      // Taut yanked crimson strand whipping outward along pullAngle
      const len = lerp(35, 220, pullProgress);
      const a = pullAngle * D2R;
      const tx = Math.cos(a) * len, ty = Math.sin(a) * len;
      const mx = tx * 0.5 - Math.sin(a) * (1 - pullProgress) * 18;
      const my = ty * 0.5 + Math.cos(a) * (1 - pullProgress) * 18;
      inner += `<path d="M${q(Math.cos(a) * r * 0.8)},${q(Math.sin(a) * r * 0.8)} Q${q(mx)},${q(my)} ${q(tx)},${q(ty)}" fill="none" stroke="${INK}" stroke-width="5.2" stroke-linecap="round"/>`;
      inner += `<path d="M${q(Math.cos(a) * r * 0.8)},${q(Math.sin(a) * r * 0.8)} Q${q(mx)},${q(my)} ${q(tx)},${q(ty)}" fill="none" stroke="${E.woolRed}" stroke-width="2.8" stroke-linecap="round"/>`;
    } else {
      // Short curled resting yarn tail
      inner += `<path d="M${q(r * 0.72)},${q(r * 0.52)} C${q(r * 1.25)},${q(r * 0.78)} ${q(r * 1.45)},${q(r * 0.35)} ${q(r * 1.65)},${q(r * 0.65)}" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
      inner += `<path d="M${q(r * 0.72)},${q(r * 0.52)} C${q(r * 1.25)},${q(r * 0.78)} ${q(r * 1.45)},${q(r * 0.35)} ${q(r * 1.65)},${q(r * 0.65)}" fill="none" stroke="${E.woolRed}" stroke-width="2.6" stroke-linecap="round"/>`;
    }
  }

  return `<g transform="translate(${q(x)},${q(y)}) rotate(${q(rot)}) scale(${q(scale)})">${inner}</g>`;
}

// ================================================================ 6. HERO PROP: CARVED ICELANDIC WALL CLOCK
// STRICT RULE: TICK MARKS ONLY — ZERO NUMBERS / DIGITS / ROMAN NUMERALS!
export function clockCenterPt(x, y, scale = 1) {
  return [x, y - 16 * scale];
}

export function drawWallClock(x, y, scale = 1, opts = {}) {
  // Compute hands cleanly from minuteHand/hourHand degrees OR hour/minute OR minutesBeforeMidnight
  let minuteDeg = opts.minuteHand;
  let hourDeg = opts.hourHand;
  if (minuteDeg == null || hourDeg == null) {
    if (opts.minutesBeforeMidnight != null) {
      const m = opts.minutesBeforeMidnight; // e.g. 2 -> 11:58, 1 -> 11:59, 0 -> 12:00
      minuteDeg = -m * 6;
      hourDeg = -m * 0.5;
    } else {
      const hr = opts.hour ?? 11;
      const mn = opts.minute ?? 58;
      minuteDeg = (mn % 60) * 6;
      hourDeg = ((hr % 12) + mn / 60) * 30;
    }
  }
  const pendulumDeg = opts.pendulumDeg ?? 8;
  const chimePulse = clamp(opts.chimePulse ?? 0, 0, 1);
  const tall = opts.tall ?? true; // true = carved pendulum chamber below dial (matching key-I1/I3 + cast-sheet carvings)
  const sw = 2.6;

  // Tiny rattle jitter when chiming midnight
  const rattle = chimePulse > 0 ? Math.sin(chimePulse * Math.PI * 8) * 2.2 * chimePulse : 0;

  let inner = "";

  // Chime vibration arcs outside the clock crown when midnight strikes
  if (chimePulse > 0.02) {
    const a = 0.75 * Math.sin(chimePulse * Math.PI);
    const grow = 1 + chimePulse * 0.25;
    inner += `<g fill="none" stroke="${E.claspBrass}" stroke-linecap="round" opacity="${q(a)}">`;
    for (const sgnX of [-1, 1]) {
      inner += `<path d="M${q(sgnX * 72 * grow)},-74 Q${q(sgnX * 88 * grow)},-42 ${q(sgnX * 74 * grow)},-10" stroke-width="3.2"/>`;
      inner += `<path d="M${q(sgnX * 84 * grow)},-86 Q${q(sgnX * 106 * grow)},-42 ${q(sgnX * 86 * grow)},4" stroke-width="2.2" opacity="0.65"/>`;
    }
    inner += `</g>`;
  }

  const botY = tall ? 116 : 64;

  // Carved wooden crown crest (matches cast-and-props-sheet.jpg)
  const crownD =
    "M-56,-76 L-56,-84 C-46,-98 -28,-96 -18,-108 C-8,-118 8,-118 18,-108 " +
    "C28,-96 46,-98 56,-84 L56,-76 Z";
  inner += `<path d="${crownD}" fill="${E.clockWood}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  // Carved floral relief swirls on crown
  inner += `<path d="M-28,-86 Q-14,-96 0,-104 Q14,-96 28,-86 M-12,-86 Q0,-98 12,-86" fill="none" stroke="${E.clockWoodS}" stroke-width="2.4" stroke-linecap="round"/>`;
  inner += `<circle cx="0" cy="-94" r="4.5" fill="${E.clockWoodS}"/>`;

  // Carved lower finial apron
  const apronD =
    `M-52,${botY + 8} L52,${botY + 8} C44,${botY + 24} 28,${botY + 22} 16,${botY + 34} ` +
    `C6,${botY + 42} -6,${botY + 42} -16,${botY + 34} C-28,${botY + 22} -44,${botY + 24} -52,${botY + 8} Z`;
  inner += `<path d="${apronD}" fill="${E.clockWood}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  inner += `<path d="M-22,${botY + 14} Q0,${botY + 28} 22,${botY + 14}" fill="none" stroke="${E.clockWoodS}" stroke-width="2.2"/>`;

  // Main wooden clock case
  inner += `<rect x="-58" y="-70" width="116" height="${botY + 70}" rx="4" fill="${E.clockWood}" stroke="${INK}" stroke-width="${sw}"/>`;
  // Side shadow & bevel molding
  inner += `<rect x="34" y="-68" width="22" height="${botY + 66}" fill="${E.clockWoodS}" opacity="0.48"/>`;
  inner += `<rect x="-64" y="-76" width="128" height="12" rx="3" fill="${E.frameOakHi}" stroke="${INK}" stroke-width="${sw}"/>`;
  inner += `<rect x="-64" y="${botY}" width="128" height="12" rx="3" fill="${E.clockWoodS}" stroke="${INK}" stroke-width="${sw}"/>`;
  // Recessed carved border molding on front
  inner += `<rect x="-48" y="-58" width="96" height="92" rx="4" fill="${E.clockWoodS}" opacity="0.55" stroke="${INK}" stroke-width="1.8"/>`;

  // Lower carved pendulum chamber & swinging brass pendulum
  if (tall) {
    inner += `<rect x="-34" y="42" width="68" height="68" rx="4" fill="#1e1512" stroke="${INK}" stroke-width="2.2"/>`;
    inner += `<rect x="-30" y="46" width="60" height="60" rx="3" fill="#2a1d18" opacity="0.65"/>`;
    // Swinging pendulum pivoted at top of chamber (0, 44)
    inner += `<g transform="rotate(${q(pendulumDeg)} 0 44)">`;
    inner += `<line x1="0" y1="44" x2="0" y2="92" stroke="${E.lampBrass}" stroke-width="3.2"/>`;
    inner += `<circle cx="0" cy="92" r="11" fill="${E.lampBrass}" stroke="${INK}" stroke-width="2.2"/>`;
    inner += `<circle cx="-3" cy="89" r="3.4" fill="#fff0b0" opacity="0.72"/>`;
    inner += `</g>`;
    // Subtle arched glass sheen over pendulum window
    inner += `<path d="M-26,52 L-14,48 L-26,76 Z" fill="#d4e6f5" opacity="0.16"/>`;
  }

  // Brass clock bezel & cream face (dial center at 0, -14)
  const cy = -14;
  const rOut = 42;
  const rFace = 36;
  inner += `<circle cx="0" cy="${cy}" r="${rOut}" fill="${E.lampBrass}" stroke="${INK}" stroke-width="${sw}"/>`;
  inner += `<circle cx="0" cy="${cy}" r="${rFace}" fill="${E.clockFace}" stroke="${INK}" stroke-width="2.0"/>`;
  // Subtle cream rim shading inside dial
  inner += `<circle cx="0" cy="${cy}" r="${rFace - 1.5}" fill="none" stroke="${E.woolCreamS}" stroke-width="2.4" opacity="0.7"/>`;

  // 12 TICK MARKS ONLY — ZERO NUMBERS!
  for (let i = 0; i < 12; i++) {
    const a = (i * 30 - 90) * D2R;
    const major = i % 3 === 0;
    const r0 = rFace - (major ? 10 : 6.5);
    const r1 = rFace - 2.2;
    inner += `<line x1="${q(Math.cos(a) * r0)}" y1="${q(cy + Math.sin(a) * r0)}" x2="${q(Math.cos(a) * r1)}" y2="${q(cy + Math.sin(a) * r1)}" stroke="${E.clockHand}" stroke-width="${major ? 3.0 : 1.9}" stroke-linecap="round"/>`;
  }

  // Hour hand (shorter, bolder)
  const hRad = (hourDeg - 90) * D2R;
  inner += `<line x1="0" y1="${cy}" x2="${q(Math.cos(hRad) * 19)}" y2="${q(cy + Math.sin(hRad) * 19)}" stroke="${E.clockHand}" stroke-width="4.2" stroke-linecap="round"/>`;
  // Minute hand (longer, crisper)
  const mRad = (minuteDeg - 90) * D2R;
  inner += `<line x1="0" y1="${cy}" x2="${q(Math.cos(mRad) * 28)}" y2="${q(cy + Math.sin(mRad) * 28)}" stroke="${E.clockHand}" stroke-width="2.8" stroke-linecap="round"/>`;
  // Center pin
  inner += `<circle cx="0" cy="${cy}" r="3.6" fill="${E.clockHand}"/>`;
  inner += `<circle cx="0" cy="${cy}" r="1.4" fill="${E.claspBrass}"/>`;

  return `<g transform="translate(${q(x + rattle)},${q(y)}) scale(${q(scale)})">${inner}</g>`;
}

// ================================================================ 7. HERO PROP: HANGING BRASS OIL LAMP
export function lampFlamePt(x, y, scale = 1, opts = {}) {
  const anchor = opts.anchor ?? "center";
  const sway = (opts.swayDeg ?? 0) * D2R;
  const pivotY = anchor === "top" ? y : y - 108 * scale;
  const localFy = 108 * scale;
  return [
    x - Math.sin(sway) * localFy,
    pivotY + Math.cos(sway) * localFy,
  ];
}

export function drawOilLamp(x, y, scale = 1, opts = {}) {
  const swayDeg = opts.swayDeg ?? 0;
  const snuffed = clamp(opts.snuffed ?? 0, 0, 1);
  const flicker = opts.flicker ?? 0; // deterministic phase/time for subtle flame dance
  const chainLinks = opts.chainLinks ?? 3;
  const anchor = opts.anchor ?? "center"; // 'center' = (x,y) is flame center; 'top' = (x,y) is ceiling hook
  const glowR = (opts.glowR ?? 145) * scale;
  const glowA = (opts.glowA ?? 0.42) * (1 - snuffed);
  const faces = opts.faces ?? [];
  const sw = 2.4;

  // Pivot point at top ring (local y = -108)
  const pivotLocalY = -108;
  const originY = anchor === "top" ? y - pivotLocalY * scale : y;
  const flameWorld = lampFlamePt(x, y, scale, opts);

  const flk = 1 + 0.08 * Math.sin(flicker * 9.3) + 0.04 * Math.cos(flicker * 17.1);
  const flkTilt = Math.sin(flicker * 6.7) * 2.5 - swayDeg * 0.45;
  const alive = clamp(1 - snuffed * 1.25, 0, 1);

  let inner = "";

  // Suspension chain links above top ring
  for (let i = 0; i < chainLinks; i++) {
    const cy = pivotLocalY - 12 - i * 16;
    inner += `<ellipse cx="0" cy="${cy}" rx="4.2" ry="9" fill="none" stroke="${INK}" stroke-width="4.4"/>`;
    inner += `<ellipse cx="0" cy="${cy}" rx="4.2" ry="9" fill="none" stroke="${E.lampBrassS}" stroke-width="2.1"/>`;
  }
  // Top brass suspension ring & curved bail
  inner += `<circle cx="0" cy="${pivotLocalY}" r="7.5" fill="none" stroke="${INK}" stroke-width="5"/>`;
  inner += `<circle cx="0" cy="${pivotLocalY}" r="7.5" fill="none" stroke="${E.lampBrass}" stroke-width="2.4"/>`;
  inner += `<path d="M-40,-42 C-42,-82 -18,-102 0,-102 C18,-102 42,-82 40,-42" fill="none" stroke="${INK}" stroke-width="6.5" stroke-linecap="round"/>`;
  inner += `<path d="M-40,-42 C-42,-82 -18,-102 0,-102 C18,-102 42,-82 40,-42" fill="none" stroke="${E.lampBrass}" stroke-width="3.2" stroke-linecap="round"/>`;

  // Side brass guard rods connecting hood to oil base
  for (const sx of [-42, 42]) {
    inner += `<path d="M${sx * 0.85},-52 Q${sx * 1.15},0 ${sx * 0.92},52" fill="none" stroke="${INK}" stroke-width="6.2" stroke-linecap="round"/>`;
    inner += `<path d="M${sx * 0.85},-52 Q${sx * 1.15},0 ${sx * 0.92},52" fill="none" stroke="${E.lampBrass}" stroke-width="2.8" stroke-linecap="round"/>`;
  }

  // Bulbous blown-glass chimney (warm tinted translucent glass)
  const glassD =
    "M-16,-44 C-18,-26 -34,-12 -34,12 C-34,32 -22,42 -16,46 L16,46 C22,42 34,32 34,12 C34,-12 18,-26 16,-44 Z";
  inner += `<path d="${glassD}" fill="${alive > 0 ? "#f8e29c" : "#bcc8d4"}" fill-opacity="${q(0.28 + alive * 0.34)}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;

  // Inner flickering warm teardrop flame
  if (alive > 0.02) {
    const fs = alive * flk;
    inner += `<g transform="translate(0,22) rotate(${q(flkTilt)}) scale(${q(fs)})">`;
    inner += `<path d="M0,-38 C12,-18 16,-4 0,6 C-16,-4 -12,-18 0,-38 Z" fill="${E.lampGlow}" opacity="0.92"/>`;
    inner += `<path d="M0,-26 C7,-12 9,-2 0,4 C-9,-2 -7,-12 0,-26 Z" fill="${E.lampCore}"/>`;
    inner += `</g>`;
  }

  // Snuffed curling smoke wisp (for S33!)
  if (snuffed > 0.05) {
    const smA = clamp(Math.sin(snuffed * Math.PI) * 0.78 + snuffed * 0.25, 0, 0.78);
    const rise = 24 + snuffed * 64;
    inner +=
      `<path d="M0,18 C-10,${q(18 - rise * 0.35)} 14,${q(18 - rise * 0.7)} -6,${q(18 - rise)}" ` +
      `fill="none" stroke="#c8d8e8" stroke-width="${q(4.5 + snuffed * 3)}" stroke-linecap="round" opacity="${q(smA * 0.65)}"/>` +
      `<path d="M2,16 C12,${q(16 - rise * 0.3)} -10,${q(16 - rise * 0.65)} 8,${q(16 - rise * 0.92)}" ` +
      `fill="none" stroke="#e4eef8" stroke-width="${q(2.4 + snuffed * 1.5)}" stroke-linecap="round" opacity="${q(smA * 0.8)}"/>`;
  }

  // Glass specular highlight arc
  inner += `<path d="M-24,4 C-24,-10 -16,-20 -12,-32" fill="none" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round" opacity="0.62"/>`;

  // Top vented brass hood & cap
  inner += `<path d="M-22,-54 C-18,-72 18,-72 22,-54 Z" fill="${E.lampBrass}" stroke="${INK}" stroke-width="${sw}"/>`;
  inner += `<rect x="-26" y="-56" width="52" height="10" rx="3" fill="${E.lampBrass}" stroke="${INK}" stroke-width="${sw}"/>`;
  inner += `<rect x="-20" y="-46" width="40" height="8" rx="2" fill="${E.lampBrassS}" stroke="${INK}" stroke-width="${sw}"/>`;
  // Crown highlight
  inner += `<path d="M-12,-62 Q-4,-67 6,-64" fill="none" stroke="#f2d688" stroke-width="2.2" stroke-linecap="round"/>`;

  // Bottom burner collar, wick turner knob, and stepped brass oil reservoir base
  inner += `<rect x="-22" y="42" width="44" height="10" rx="2" fill="${E.lampBrassS}" stroke="${INK}" stroke-width="${sw}"/>`;
  // Tiny wick knob on right
  inner += `<line x1="22" y1="47" x2="34" y2="47" stroke="${INK}" stroke-width="3.2"/>`;
  inner += `<circle cx="35" cy="47" r="4.5" fill="${E.lampBrass}" stroke="${INK}" stroke-width="2"/>`;
  // Oil font reservoir
  inner += `<path d="M-36,52 L36,52 C40,68 38,84 26,88 L-26,88 C-38,84 -40,68 -36,52 Z" fill="${E.lampBrass}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  inner += `<path d="M8,53 L35,53 C38,68 36,83 24,87 L4,87 C12,76 12,64 8,53 Z" fill="${E.lampBrassS}" opacity="0.58"/>`;
  // Highlight streak on brass font
  inner += `<path d="M-24,58 L-20,82" stroke="#f4d88c" stroke-width="3.5" stroke-linecap="round" opacity="0.72"/>`;
  // Pedestal foot
  inner += `<path d="M-30,88 L30,88 L36,98 L-36,98 Z" fill="${E.lampBrassS}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;

  // Smooth Gaussian air() glow from folklore/light.mjs (zero rings, never veils faces!)
  const glowSvg =
    glowA > 0.01 && opts.noGlow !== true
      ? air({ x: flameWorld[0], y: flameWorld[1], r: glowR, col: E.lampGlow, a: glowA * flk, faces }) +
        air({ x: flameWorld[0], y: flameWorld[1], r: glowR * 0.45, col: E.lampCore, a: glowA * 0.55 * flk, faces })
      : "";

  return (
    glowSvg +
    `<g transform="translate(${q(x)},${q(originY)}) scale(${q(scale)}) rotate(${q(swayDeg)} 0 ${pivotLocalY})">${inner}</g>`
  );
}

// ================================================================ 8. HERO PROP: WOODEN HEARTH STOOL
// Returns { svg, topY, seatPt, floorY, width, height } so characters/props rest on exact computed seat coordinates!
export function drawHearthStool(x, y, scale = 1, opts = {}) {
  const s = scale;
  const h = 112 * s;
  const w = 136 * s;
  const topY = y - h;
  const seatPt = [x, topY];
  const sw = 2.6;

  let inner = "";
  // Soft floor contact shadow
  inner += `<ellipse cx="0" cy="4" rx="78" ry="15" fill="#120e1a" opacity="0.4"/>`;

  // Back two splayed tapered legs (shaded darker for depth)
  const legBL = "M-42,-92 L-28,-92 L-46,-4 L-58,-4 Z";
  const legBR = "M28,-92 L42,-92 L58,-4 L46,-4 Z";
  inner += `<path d="${legBL}" fill="${E.tableShade}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  inner += `<path d="${legBR}" fill="${E.tableShade}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;

  // Back horizontal stretcher bar
  inner += `<rect x="-46" y="-44" width="92" height="10" rx="2" fill="${E.tableShade}" stroke="${INK}" stroke-width="${sw}"/>`;

  // Front two splayed legs
  const legFL = "M-52,-90 L-36,-90 L-58,4 L-72,4 Z";
  const legFR = "M36,-90 L52,-90 L72,4 L58,4 Z";
  inner += `<path d="${legFL}" fill="${E.stoolWood}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  inner += `<path d="${legFR}" fill="${E.stoolWood}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  // Warm hearth rim edge on left side of front legs
  inner += `<path d="M-50,-86 L-68,0" stroke="${E.frameOakHi}" stroke-width="2.4" stroke-linecap="round" opacity="0.72"/>`;
  inner += `<path d="M38,-86 L58,0" stroke="${E.frameOakHi}" stroke-width="2.0" stroke-linecap="round" opacity="0.45"/>`;

  // Front horizontal stretcher bar
  inner += `<rect x="-56" y="-36" width="112" height="11" rx="2" fill="${E.stoolWood}" stroke="${INK}" stroke-width="${sw}"/>`;

  // Thick hewn wooden plank seat (top surface sits cleanly at local y = -112 -> world y - 112 * s = topY!)
  // Top face perspective trapezoid + thick front skirt edge
  const seatTop = "M-60,-112 L60,-112 L72,-96 L-72,-96 Z";
  const seatFront = "M-72,-96 L72,-96 L70,-82 L-70,-82 Z";
  inner += `<path d="${seatFront}" fill="${E.tableShade}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  inner += `<path d="${seatTop}" fill="${E.stoolWood}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  // Woodgrain lines & four wooden dowel pegs on top plank
  inner += `<path d="M-48,-106 Q0,-108 48,-105 M-56,-100 Q-4,-103 54,-100" fill="none" stroke="${E.tableShade}" stroke-width="1.8" opacity="0.65"/>`;
  for (const [px, py] of [[-44, -104], [44, -104], [-34, -108], [34, -108]]) {
    inner += `<ellipse cx="${px}" cy="${py}" rx="3.4" ry="1.8" fill="${E.tableShade}" stroke="${INK}" stroke-width="1.2"/>`;
  }

  const flip = opts.flip ? -1 : 1;
  const svg = `<g transform="translate(${q(x)},${q(y)}) scale(${q(s * flip)},${q(s)})">${inner}</g>`;
  return { svg, topY, seatPt, floorY: y, width: w, height: h };
}

// ================================================================ 9. HERO PROP: AMMA'S PATCHED CUFF CLOSE-UP (S16)
export function drawPatchCuffClose(x, y, scale = 1, opts = {}) {
  const rot = opts.rot ?? 0;
  const flip = opts.flip ? -1 : 1;
  const shiver = opts.shiver ?? 0;
  const jx = shiver ? Math.sin(shiver * 31) * 2.4 : 0;
  const jy = shiver ? Math.cos(shiver * 27) * 1.8 : 0;
  const sw = 3.2;
  const cid = uid("pcu");

  const sleeveD = "M-170,-78 C-84,-86 14,-82 88,-66 L92,64 C16,78 -84,82 -170,74 Z";
  let inner = "";
  inner += `<defs><clipPath id="${cid}"><path d="${sleeveD}"/></clipPath></defs>`;

  // Hint of Amma's aged skin wrist & curled mitten edge emerging from right cuff
  inner += `<path d="M84,-44 C126,-46 154,-24 156,0 C158,28 128,48 84,46 Z" fill="#e8c4a6" stroke="${INK}" stroke-width="${sw}"/>`;
  inner += `<path d="M84,12 C118,16 144,10 154,2 C152,28 126,46 84,45 Z" fill="#d4aa8c"/>`;
  inner += `<path d="M112,-18 Q122,-4 114,14 M128,-12 Q136,0 130,14" fill="none" stroke="#c49a7c" stroke-width="2.2" stroke-linecap="round"/>`;

  // Dark charcoal-brown worn knitted sleeve body
  inner += `<path d="${sleeveD}" fill="${E.ammaDress}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  inner += `<g clip-path="url(#${cid})">`;
  // Underside sleeve shadow
  inner += `<path d="M-175,24 C-68,36 22,28 96,18 L96,86 L-175,86 Z" fill="${E.ammaDressS}" opacity="0.72"/>`;
  // Worn ribbed wool weave lines
  for (let i = -3; i <= 3; i++) {
    const ry = i * 21;
    inner += `<path d="M-165,${ry} Q-40,${ry - 6} 88,${ry + 2}" fill="none" stroke="${E.ammaDressS}" stroke-width="2.2" opacity="0.65"/>`;
  }
  // Frayed cuff edge band
  inner += `<path d="M68,-72 L94,-70 L94,68 L68,70 Z" fill="${E.ammaDressS}" opacity="0.8"/>`;
  // Prominent hand-sewn grey-brown cloth patch with light cream-grey whip-stitches!
  inner += `<g transform="translate(-26,-4) rotate(-5)">`;
  inner += `<rect x="-46" y="-36" width="92" height="72" rx="5" fill="#585256" stroke="${INK}" stroke-width="2.8"/>`;
  inner += `<rect x="6" y="-34" width="38" height="68" fill="#443e42" opacity="0.55"/>`;
  // Woven cross-hatch texture inside patch
  inner += `<path d="M-38,-14 L38,-14 M-38,4 L38,4 M-38,22 L38,22 M-22,-28 L-22,28 M4,-28 L4,28 M26,-28 L26,28" stroke="#6c656a" stroke-width="1.4" opacity="0.45"/>`;
  // Visible hand-stitched cream-grey thread ticks around all 4 edges (S16 focal proof!)
  let st = "";
  for (let i = 0; i < 6; i++) {
    const px = lerp(-36, 36, i / 5);
    st += `M${q(px)},-43 L${q(px + 2)},-29 M${q(px)},29 L${q(px - 2)},43 `;
  }
  for (let i = 0; i < 5; i++) {
    const py = lerp(-24, 24, i / 4);
    st += `M-53,${q(py)} L-39,${q(py + 2)} M39,${q(py)} L53,${q(py - 2)} `;
  }
  inner += `<path d="${st}" stroke="#c6bfb2" stroke-width="2.8" stroke-linecap="round"/>`;
  inner += `</g>`;
  inner += `</g>`;
  // Frayed loose thread wisps on cuff rim
  inner += `<path d="M88,-52 Q98,-58 102,-48 M90,26 Q101,32 97,40 M90,-8 Q100,-10 103,-4" fill="none" stroke="#6c656a" stroke-width="1.8" stroke-linecap="round"/>`;
  inner += `<path d="${sleeveD}" fill="none" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;

  return `<g transform="translate(${q(x + jx)},${q(y + jy)}) rotate(${q(rot)}) scale(${q(scale * flip)},${q(scale)})">${inner}</g>`;
}
