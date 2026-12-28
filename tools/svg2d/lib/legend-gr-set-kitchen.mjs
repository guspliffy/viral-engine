// The Green Ribbon (1960s love horror): SET K — KITCHEN AT NIGHT (Shot 12).
// Truth: storyboards/series/legend/green-ribbon/design/room/kitchen-ruler.jpg & ref/k3-kitchen-v2.jpg.
// Seen through the dark crack of a pushed door; cold silver-blue moon through the window, warm spill on left jamb.
// GREEN IS FORBIDDEN HERE: every colour comes from GR.M or GR.E (no raw hex anywhere).
// ============================== USAGE ==============================
//   import * as GR from "./legend-gr-look.mjs";
//   import * as KT from "./legend-gr-set-kitchen.mjs";
//   per frame:
//     GR.resetIds();
//     GR.mood("kitchen"); // FIRST
//     const K = KT.kitchen({ t, push: 0, reflection: null, headGap: 0 });
//   options:
//     t          (number, default 0)     seconds; drives 5 s seamless cloud breath, 4 px branch sway & drifting dust
//     push       (number 0..1, def 0)    pushes door crack open by 40 px on each side (left 180->140, right 887->927)
//     reflection (string|fn|null, def 0) ONE face SVG in film coords around at.reflection (780,467),
//                                        clipped behind window bars & in front of night sky at opacity 0.38
//     headGap    (number 0..1, def 0)    cold moonbeam leak through lifted neck/head gap at at.headGap (540,495)
//   layers (draw in this order inside <svg viewBox="0 0 1080 1920"> with GR.defs()):
//     K.back   night sky, swaying branches, reflection slot, window bars & frost, lace curtain,
//              wall, hanging left cupboard with moon patches, counter, tins, corner lace cloth,
//              full lower cupboards (including center behind people), dark floorboards & slanted floor moonlight
//     K.mid    empty string "" (reserved for common set interface; people stand in front of counter/cupboards)
//       -> put people here (e.g. Nell standing at K.at.floor)
//     K.front  foreground dark left door (warm light edge) & right door (brass plate, round knob, keyhole) OVER people
//     K.light  subtle window moonlight shafts, drifting moonlit dust motes, optional headGap glint (clipped to crack)
//       -> GR.grade() + GR.vignette() + GR.grain(seed)
//   K.at anchor points:
//     floor { x:540, y:1685 } | counter { y:975, xLeft:180, xRight:887 } | window { x:415, y:80, w:460, h:780, sillY:885 }
//     reflection { x:780, y:467, opacity:0.38, pane:{ x:690, y:370, w:170, h:235 } } | headGap { x:540, y:495 }
//     crack { left, right, width } | knob { x, y:1250 } | keyhole { x, y:1440 } | cupboardKnob { x:246, y:635 }
//     tins [ { x:214, y:975, topY:845 }, { x:290, y:975, topY:880 } ]
//   Painted >= 200 px past every edge (-200..1280 x -200..2120) so push & camera shake never expose gaps.
// ===================================================================

import * as GR from "./legend-gr-look.mjs";
import { woodGrainQuad } from "./legend-gr-room-shell.mjs";
import { laceDoily } from "./legend-gr-room-things.mjs";

const { M, E, clamp, lerp, r1, hash, mix, poly, curve, fill, line, swell, clip, uid } = GR;
const TAU = Math.PI * 2;
const P = (x, y) => `${r1(x)},${r1(y)}`;
const Q = (a, b, c, d) => poly([a, b, c, d]);

// Palette derived strictly from M and E to hit measured kitchen-ruler colours (zero raw hex, zero green)
function pal() {
  return {
    ink: E.ink,
    doorDark: mix(E.black, M.doorT, 0.28),          // ~#0c0a12
    doorBody: mix(E.black, M.kitchenCabD, 0.72),    // ~#140e14
    doorWarmMid: mix(M.walnut, M.walnutL, 0.38),    // ~#5e3628
    doorWarmHi: mix(M.walnut, M.walnutL, 0.68),     // soft warm core
    doorWarmLo: mix(E.black, M.walnut, 0.48),       // soft warm falloff
    wallDark: mix(E.black, M.kitchenCabD, 0.60),
    wallMid: mix(M.kitchenCabD, M.kitchenCab, 0.22),
    wallMoon: mix(M.kitchenCabD, M.windowT, 0.38),
    cabDark: M.kitchenCabD,
    cabMid: M.kitchenCab,
    cabLite: mix(M.kitchenCab, M.door, 0.48),
    cabSide: mix(M.kitchenCabD, M.kitchenCab, 0.42),
    cabMoon: mix(M.kitchenCab, M.wallMoon, 0.32),
    glassDeep: mix(E.black, M.windowT, 0.68),       // ~#0f1a33 deep midnight
    glassMid: mix(M.windowT, M.window, 0.48),       // ~#1b2f5c slate blue
    glassGlow: mix(M.window, E.tvBlue, 0.30),       // upper-right moon haze
    barCore: mix(E.black, M.kitchenCabD, 0.72),
    barEdge: mix(E.tvBlue, E.rimMoon, 0.32),        // ~#7fa3e0
    barHi: mix(E.rimMoon, E.glint, 0.24),
    frost: mix(E.rimMoon, E.glint, 0.32),
    branch: mix(E.black, M.nightSky, 0.24),
    branchFar: mix(M.nightSky, M.windowT, 0.42),
    laceHi: mix(M.linen, M.wallMoon, 0.34),         // moody moonlit lavender-grey
    laceMid: mix(M.linenS, M.windowT, 0.42),        // dusty mauve-slate
    laceShad: mix(M.kitchenCabD, M.nightSky, 0.52), // deep soft pleat shadow
    laceWarm: mix(M.linen, M.pink, 0.16),           // warm cream-rose corner cloth
    laceWarmS: mix(M.linenS, M.kitchenCab, 0.48),
    counterTop: mix(M.steelD, M.tin, 0.56),
    counterEdge: mix(M.tinL, E.rimMoon, 0.36),
    counterFace: mix(M.kitchenCabD, M.steelD, 0.58),
    tinDark: mix(M.kitchenCabD, M.steelD, 0.45),
    tinMid: mix(M.steelD, M.tin, 0.56),
    tinHi: mix(M.tin, E.rimMoon, 0.34),
    floorDark: mix(E.black, M.kitchenCabD, 0.55),
    floorBoard: mix(M.kitchenCabD, M.nightSky, 0.34),
    floorSeam: mix(E.black, M.kitchenCabD, 0.28),
    moonLo: mix(M.wallMoon, E.tvBlue, 0.56),        // ~#5b74c4
    moonHi: mix(M.wallMoon, E.rimMoon, 0.68),       // ~#7f97dc
    moonCore: mix(E.rimMoon, E.glint, 0.18),
    brassD: mix(E.black, M.walnutD, 0.68),
    brassM: mix(M.walnutD, M.frameGoldS, 0.50),
    brassL: mix(M.walnut, M.frameGold, 0.46),
    brassHi: mix(M.frameGold, E.goldL, 0.34),
  };
}

// Small antique brass knob with cast shadow & specular rim
function brassKnob(cx, cy, r, C, hiDir = 1) {
  const s = `<ellipse cx="${r1(cx - 2 * hiDir)}" cy="${r1(cy + r * 0.42)}" rx="${r1(r * 1.08)}" ry="${r1(r * 0.85)}" fill="${E.black}" opacity="0.62"/>`
    + `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r)}" fill="${C.brassM}" stroke="${C.ink}" stroke-width="${r1(Math.max(1.4, r * 0.2))}"/>`
    + `<circle cx="${r1(cx + r * 0.12 * hiDir)}" cy="${r1(cy - r * 0.14)}" r="${r1(r * 0.68)}" fill="${C.brassL}" opacity="0.72"/>`
    + `<circle cx="${r1(cx + r * 0.26 * hiDir)}" cy="${r1(cy - r * 0.3)}" r="${r1(r * 0.28)}" fill="${C.brassHi}" opacity="0.88"/>`
    + `<path d="${curve([[cx - r * 0.65, cy + r * 0.25], [cx, cy + r * 0.68], [cx + r * 0.55, cy + r * 0.35]], false)}" fill="none" stroke="${C.brassD}" stroke-width="${r1(r * 0.22)}" opacity="0.75"/>`;
  return s;
}

// Recessed wood cabinet panel with bevel shading, wood grain & swelling ink outline
function woodPanel(x, y, w, h, C, seed, { along = "v", moon = 0, inset = 14 } = {}) {
  const outer = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  const base = moon > 0 ? mix(C.cabMid, C.cabMoon, moon * 0.45) : C.cabMid;
  let s = fill(Q(...outer), base)
    + woodGrainQuad(outer, { lines: Math.max(4, Math.round((along === "v" ? w : h) / 22)), seed, along, scale: 0.9, dark: 0.72, light: 0.24 });
  if (inset > 0 && w > inset * 2.4 && h > inset * 2.4) {
    const ix = x + inset, iy = y + inset, iw = w - inset * 2, ih = h - inset * 2;
    const inner = [[ix, iy], [ix + iw, iy], [ix + iw, iy + ih], [ix, iy + ih]];
    s += fill(Q(...inner), mix(base, C.cabDark, 0.30))
      + woodGrainQuad(inner, { lines: Math.max(3, Math.round((along === "v" ? iw : ih) / 24)), seed: seed + 17, along, scale: 0.85, dark: 0.78, light: 0.20 })
      // Double-beveled classic 1960s recessed molding (dark top/left, cool catchlight bottom/right)
      + fill(Q([ix, iy], [ix + iw, iy], [ix + iw - 7, iy + 7], [ix + 7, iy + 7]), E.black, 0.56)
      + fill(Q([ix, iy], [ix + 7, iy + 7], [ix + 7, iy + ih - 7], [ix, iy + ih]), E.black, 0.48)
      + fill(Q([ix + 7, iy + ih - 7], [ix + iw - 7, iy + ih - 7], [ix + iw, iy + ih], [ix, iy + ih]), mix(C.cabLite, C.barEdge, 0.20 + moon * 0.22), 0.34)
      + fill(Q([ix + iw - 7, iy + 7], [ix + iw, iy], [ix + iw, iy + ih], [ix + iw - 7, iy + ih - 7]), mix(C.cabLite, C.barEdge, 0.26 + moon * 0.25), 0.38)
      + line(Q(...inner), C.ink, 2.3, 0.94)
      + line(poly([[ix + 7, iy + 7], [ix + iw - 7, iy + 7], [ix + iw - 7, iy + ih - 7], [ix + 7, iy + ih - 7]]), C.ink, 1.5, 0.72)
      + (iw > 44 && ih > 44 ? line(poly([[ix + 13, iy + 13], [ix + iw - 13, iy + 13], [ix + iw - 13, iy + ih - 13], [ix + 13, iy + ih - 13]]), C.cabLite, 1.1, 0.26) : "");
  }
  s += line(Q(...outer), C.ink, 2.8, 0.96);
  return s;
}

// Build static (ID-free) back wall, cupboards, window frame, curtain, counter, tins, floorboards once per mood
const STATIC_CACHE = new Map();
function buildStatic(C) {
  const key = `${C.cabMid}|${C.glassMid}|${C.doorWarmMid}|${C.moonLo}`;
  if (STATIC_CACHE.has(key)) return STATIC_CACHE.get(key);

  // 1. Back wall & ceiling (-200..1280 x -200..1020)
  let wall = fill(Q([-200, -200], [1280, -200], [1280, 1020], [-200, 1020]), C.wallDark);
  // Subtle plaster depth bands & ambient moon bounce around window
  wall += fill(Q([120, 680], [960, 680], [960, 980], [120, 980]), C.wallMid, 0.65)
    + fill(Q([310, 80], [395, 80], [395, 975], [310, 975]), C.wallMoon, 0.32)
    + fill(Q([880, 80], [970, 80], [970, 975], [880, 975]), C.wallMoon, 0.26);
  for (let i = 0; i < 16; i++) {
    const wx = 120 + i * 54, o = 0.08 + 0.08 * hash(i * 11 + 3);
    wall += fill(Q([wx, 40], [wx + 24, 40], [wx + 22, 975], [wx - 2, 975]), i % 2 ? E.black : C.wallMoon, o);
  }
  // Cupboard cast shadow on back wall
  wall += fill(Q([110, 685], [348, 704], [362, 745], [110, 745]), E.black, 0.66)
    + fill(Q([345, 95], [370, 108], [370, 725], [345, 706]), E.black, 0.56);

  // 2. Left hanging cupboard (front 183,155..285,690 extended left to x=95 for push=1; side to 345,715; knob 246,635)
  const cabFront = [[95, 82], [285, 82], [285, 690], [95, 695]];
  const cabSide = [[285, 82], [345, 110], [345, 715], [285, 690]];
  const crownFront = [[90, 56], [294, 44], [294, 82], [90, 86]];
  const crownSide = [[294, 44], [356, 80], [356, 114], [294, 82]];
  let hangCab = fill(Q(...cabFront), C.cabMid)
    + woodGrainQuad(cabFront, { lines: 8, seed: 31, along: "v", scale: 0.9, dark: 0.78, light: 0.22 })
    // Recessed front door panel (183,155..256,645 -> extended left to 132)
    + woodPanel(132, 155, 134, 492, C, 37, { along: "v", inset: 15 })
    // Door seam & vertical stile highlight
    + line(poly([[272, 82], [272, 690]], false), C.ink, 2.4, 0.9)
    + line(poly([[283, 84], [283, 688]], false), mix(C.cabLite, C.barEdge, 0.35), 2.2, 0.55)
    // Crown molding
    + fill(Q(...crownFront), C.cabLite)
    + fill(Q([90, 56], [294, 44], [294, 56], [90, 67]), mix(C.cabLite, C.barEdge, 0.22), 0.55)
    + fill(Q([90, 74], [294, 68], [294, 82], [90, 86]), E.black, 0.52)
    + line(Q(...crownFront), C.ink, 2.6, 0.95)
    + fill(Q(...crownSide), C.cabDark)
    + line(Q(...crownSide), C.ink, 2.4, 0.95)
    // Side face (receding toward back wall)
    + fill(Q(...cabSide), C.cabSide)
    + woodGrainQuad(cabSide, { lines: 6, seed: 43, along: "v", scale: 0.85, dark: 0.82, light: 0.16 })
    // Underside lip
    + fill(Q([95, 695], [285, 690], [345, 715], [155, 720]), E.black, 0.72)
    + line(Q(...cabFront), C.ink, 3.0, 0.96)
    + line(Q(...cabSide), C.ink, 2.8, 0.96)
    + swell([[285, 44], [285, 690]], 4.2, C.ink, 0.95)
    + brassKnob(246, 635, 11.5, C, 1);

  // 3. Window outer casing, mullions, crossbars & sill (frame 390..887+, 60..890; bars x 415, 668..690, 860..875; cross y 345..370, 605..630; sill 885..905)
  let winBars = "";
  // Frost stipple clusters in all 6 visible pane corners (behind bars' inner ink)
  const panes = [
    [418, 175, 666, 343], [692, 165, 858, 343], [877, 160, 955, 343],
    [418, 372, 666, 603], [692, 372, 858, 603], [877, 372, 955, 603],
    [418, 632, 666, 854], [692, 632, 858, 854], [877, 632, 955, 854],
  ];
  for (let pi = 0; pi < panes.length; pi++) {
    const [x0, y0, x1, y1] = panes[pi];
    // Dark inner pane shadow vignette + fine icy crystalline frost haze in corners
    winBars += fill(Q([x0, y0], [x1, y0], [x1, y0 + 18], [x0, y0 + 18]), E.black, 0.32)
      + fill(Q([x0, y0], [x0 + 16, y0], [x0 + 16, y1], [x0, y1]), E.black, 0.28);
    const corners = [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]];
    for (let ci = 0; ci < corners.length; ci++) {
      const [cx, cy, dx, dy] = corners[ci];
      winBars += fill(poly([[cx, cy], [cx + dx * 28, cy], [cx + dx * 12, cy + dy * 12], [cx, cy + dy * 28]]), C.frost, 0.14);
      for (let d = 0; d < 12; d++) {
        const sd = pi * 97 + ci * 23 + d * 7;
        const dist = 2 + hash(sd) * hash(sd + 4) * 32;
        const fx = cx + dx * (1.5 + hash(sd + 5) * dist);
        const fy = cy + dy * (1.5 + (1 - hash(sd + 5) * 0.7) * dist);
        const fr = 0.55 + hash(sd + 2) * 1.1;
        winBars += `<circle cx="${r1(fx)}" cy="${r1(fy)}" r="${r1(fr)}" fill="${C.frost}" opacity="${r1(0.18 + hash(sd + 3) * 0.36)}"/>`;
      }
    }
    // Delicate cold rim line along pane perimeter
    winBars += line(poly([[x0 + 1, y1 - 1], [x1 - 1, y1 - 1], [x1 - 1, y0 + 1]], false), C.barEdge, 1.3, 0.38);
  }
  // Outer molded left casing (366..392) + sash frame (392..415)
  const leftCasing = [[366, 60], [392, 60], [392, 886], [366, 886]];
  const leftBar = [[392, 60], [415, 60], [415, 868], [392, 868]];
  const midBar = [[668, 60], [690, 60], [690, 868], [668, 868]];
  const rightBar = [[860, 60], [875, 60], [875, 868], [860, 868]];
  const cross1 = [[392, 345], [965, 345], [965, 370], [392, 370]];
  const cross2 = [[392, 605], [965, 605], [965, 630], [392, 630]];
  const botRail = [[392, 855], [965, 855], [965, 885], [392, 885]];
  const sillTop = [[355, 882], [970, 882], [970, 894], [355, 894]];
  const sillFace = [[355, 894], [970, 894], [970, 908], [355, 908]];

  winBars += fill(Q(...leftCasing), C.cabDark)
    + woodGrainQuad(leftCasing, { lines: 4, seed: 51, along: "v", scale: 0.8, dark: 0.82, light: 0.14 })
    + line(poly([[378, 62], [378, 884]], false), C.ink, 1.8, 0.85)
    + line(Q(...leftCasing), C.ink, 2.4, 0.95);
  // Bars core fill + subtle wood grain
  for (const [q, along, sd] of [[leftBar, "v", 53], [midBar, "v", 57], [rightBar, "v", 61], [cross1, "u", 63], [cross2, "u", 67], [botRail, "u", 71]]) {
    winBars += fill(Q(...q), C.barCore)
      + woodGrainQuad(q, { lines: 3, seed: sd, along, scale: 0.75, dark: 0.85, light: 0.12 })
      + line(Q(...q), C.ink, 2.2, 0.96);
  }
  // Thin bright blue moonlit edges (#7fa3e0) on every bar!
  winBars += line(poly([[415, 70], [415, 865]], false), C.barEdge, 2.6, 0.92)
    + line(poly([[393, 70], [393, 882]], false), C.barEdge, 1.3, 0.35)
    + line(poly([[668, 70], [668, 855]], false), C.barEdge, 2.2, 0.82)
    + line(poly([[690, 70], [690, 855]], false), C.barEdge, 2.6, 0.94)
    + line(poly([[860, 70], [860, 855]], false), C.barEdge, 2.4, 0.88)
    + line(poly([[875, 70], [875, 855]], false), C.barEdge, 2.0, 0.76)
    + line(poly([[415, 346], [965, 346]], false), C.barHi, 2.8, 0.94)
    + line(poly([[415, 370], [965, 370]], false), C.barEdge, 1.4, 0.45)
    + line(poly([[415, 606], [965, 606]], false), C.barHi, 2.8, 0.94)
    + line(poly([[415, 630], [965, 630]], false), C.barEdge, 1.4, 0.45)
    + line(poly([[415, 856], [965, 856]], false), C.barHi, 2.8, 0.92)
    // Window sill (885..905)
    + fill(Q(...sillTop), mix(C.cabMid, C.barEdge, 0.28))
    + line(poly([[356, 884], [968, 884]], false), C.barEdge, 2.4, 0.78)
    + fill(Q(...sillFace), C.cabDark)
    + fill(Q([355, 908], [970, 908], [970, 922], [355, 922]), E.black, 0.52)
    + line(Q(...sillTop), C.ink, 2.4, 0.95)
    + line(Q(...sillFace), C.ink, 2.4, 0.95);

  // 4. Lace curtain valance (rail 370,85 to 887,10 extended to 965,-1; scallops down to 250 left, 195 right)
  const railY = (x) => lerp(85, 10, (x - 370) / (887 - 370));
  const hemY = (x) => lerp(240, 185, (x - 370) / (887 - 370));
  let curtain = "";
  // Dark wood header / cornice above rail
  curtain += fill(Q([362, 42], [965, -38], [965, 4], [362, 85]), C.cabDark)
    + line(poly([[362, 58], [965, -22]], false), C.cabMid, 3, 0.55)
    + line(poly([[362, 84], [965, 2]], false), C.ink, 3, 0.95);
  // Build 9 softly gathered lace scallops (from x=366 to x=960) with deep U-arches & organic folds
  const nSc = 9, scW = (960 - 366) / nSc;
  const curtTop = [];
  for (let i = 0; i <= nSc * 4; i++) {
    const u = i / (nSc * 4), x = lerp(366, 960, u);
    curtTop.push([x, railY(x) - 10 + Math.sin(u * nSc * TAU) * 3.5]);
  }
  let curtD = curve(curtTop, false) + `L${P(960, hemY(960) - 14)}`;
  for (let i = nSc - 1; i >= 0; i--) {
    const xL = 366 + i * scW, xR = xL + scW, xm = (xL + xR) * 0.5;
    const yL = hemY(xL) - 16, yR = hemY(xR) - 16, ym = hemY(xm) + 16;
    curtD += `C${P(xR - scW * 0.08, ym + 4)} ${P(xm + scW * 0.18, ym + 4)} ${P(xm, ym)}`
      + `C${P(xm - scW * 0.18, ym + 4)} ${P(xL + scW * 0.08, ym + 4)} ${P(xL, yL)}`;
  }
  curtD += "Z";
  // Semi-translucent dark dusty-lavender lace body so night window glows softly through
  curtain += fill(curtD, C.laceMid, 0.86);
  // Soft organic curved drapery folds + delicate floral eyelet motifs per scallop
  const holeCol = mix(C.glassMid, C.barEdge, 0.42);
  for (let i = 0; i < nSc; i++) {
    const x0 = 366 + i * scW, x1 = x0 + scW, xm = (x0 + x1) * 0.5;
    const yt0 = railY(x0), yt1 = railY(x1), ytm = railY(xm);
    const yb0 = hemY(x0) - 16, yb1 = hemY(x1) - 16, ybm = hemY(xm) + 15;
    // Soft shadow under top gather + curved valley fold on left & right of scallop
    curtain += fill(curve([[x0, yt0 - 4], [x0 + scW * 0.24, ytm + 12], [x0 + scW * 0.18, (ytm + ybm) * 0.52], [x0 + scW * 0.08, yb0 + 4], [x0 - 2, yb0 - 2]]), C.laceShad, 0.62)
      + fill(curve([[x1 - scW * 0.20, ytm + 10], [x1, yt1 - 4], [x1 + 2, yb1 - 2], [x1 - scW * 0.08, yb1 + 6], [x1 - scW * 0.18, (ytm + ybm) * 0.54]]), C.laceShad, 0.54)
      // Soft rounded moonlit ridge curving gently down center of scallop (low contrast, painterly!)
      + fill(curve([[x0 + scW * 0.28, ytm + 18], [x0 + scW * 0.64, ytm + 14], [x0 + scW * 0.76, ybm - 8], [xm, ybm + 10], [x0 + scW * 0.24, ybm - 8]]), C.laceHi, 0.34)
      // Delicate curved pleat ink creases
      + line(curve([[x0 + 2, yt0 + 2], [x0 + 6, (yt0 + yb0) * 0.52], [x0, yb0]], false), C.ink, 1.8, 0.72)
      + line(curve([[x0 + scW * 0.25, ytm + 14], [x0 + scW * 0.22, (ytm + ybm) * 0.56], [x0 + scW * 0.18, ybm - 16]], false), C.ink, 1.1, 0.38)
      + line(curve([[x0 + scW * 0.75, ytm + 12], [x0 + scW * 0.78, (ytm + ybm) * 0.56], [x0 + scW * 0.82, ybm - 16]], false), C.ink, 1.1, 0.34);
    // Top puffy gathered heading ruffles along rail
    curtain += fill(curve([[x0 + 2, yt0 - 10], [xm, ytm - 12], [x1 - 2, yt1 - 10], [x1 - 2, yt1 + 18], [xm, ytm + 22], [x0 + 2, yt0 + 18]]), C.laceShad, 0.42)
      + fill(curve([[x0 + scW * 0.22, ytm - 8], [x0 + scW * 0.66, ytm - 9], [x0 + scW * 0.72, ytm + 16], [x0 + scW * 0.22, ytm + 16]]), C.laceHi, 0.30);
    // Eyelet floral motif (fleur-de-lis / diamond petals letting cold blue night shine through)
    const fcx = xm, fcy = ybm - 28;
    curtain += `<circle cx="${r1(fcx)}" cy="${r1(fcy)}" r="2.6" fill="${holeCol}" stroke="${C.ink}" stroke-width="0.7"/>`;
    for (let p = 0; p < 5; p++) {
      const a = -Math.PI * 0.5 + (p - 2) * 0.62;
      const px = fcx + Math.cos(a) * 11.5, py = fcy + Math.sin(a) * 12.5;
      curtain += `<ellipse cx="${r1(px)}" cy="${r1(py)}" rx="2.7" ry="6.2" transform="rotate(${r1(a * 57.3 + 90)} ${r1(px)} ${r1(py)})" fill="${holeCol}" stroke="${C.ink}" stroke-width="0.7"/>`;
    }
    // Flanking eyelet pinholes & lacy scalloped bottom edge highlight
    curtain += `<circle cx="${r1(fcx - 16)}" cy="${r1(fcy + 8)}" r="2.2" fill="${holeCol}" opacity="0.92"/>`
      + `<circle cx="${r1(fcx + 16)}" cy="${r1(fcy + 8)}" r="2.2" fill="${holeCol}" opacity="0.92"/>`
      + `<circle cx="${r1(fcx)}" cy="${r1(fcy + 15)}" r="2.4" fill="${holeCol}" opacity="0.92"/>`
      + line(`M${P(x0 + 5, yb0 + 2)}C${P(x0 + scW * 0.22, ybm + 1)} ${P(x1 - scW * 0.22, ybm + 1)} ${P(x1 - 5, yb1 + 2)}`, C.laceHi, 2.0, 0.45);
  }
  // Ruffled heading tape along rod & crisp bottom lace hem stroke
  curtain += line(curve(curtTop.map(([x, y]) => [x, y + 24]), false), C.ink, 1.9, 0.68)
    + line(curve(curtTop.map(([x, y]) => [x, y + 21]), false), C.laceHi, 1.8, 0.42)
    + line(curtD, C.ink, 2.4, 0.92);

  // 5. Countertop (y 975..1005, bright moonlit edge; full width 95..975)
  let counter = fill(Q([95, 964], [975, 964], [975, 976], [95, 976]), C.counterTop)
    // Brighter moon reflection pool on counter directly under window
    + fill(Q([350, 965], [890, 965], [890, 976], [350, 976]), C.counterEdge, 0.62)
    + fill(Q([95, 975], [975, 975], [975, 1005], [95, 1005]), C.counterFace)
    + fill(Q([95, 975], [975, 975], [975, 982], [95, 982]), C.counterEdge, 0.88)
    + line(poly([[95, 977], [975, 977]], false), C.barHi, 2.4, 0.85)
    + line(poly([[95, 991], [975, 991]], false), C.counterTop, 1.4, 0.32)
    + fill(Q([95, 1005], [975, 1005], [975, 1020], [95, 1020]), E.black, 0.72)
    + line(poly([[95, 964], [975, 964]], false), C.ink, 2.2, 0.92)
    + line(poly([[95, 975], [975, 975]], false), C.ink, 2.4, 0.94)
    + line(poly([[95, 1005], [975, 1005]], false), C.ink, 3.0, 0.96);

  // 6. Two ceramic/tin canisters (180..250, 845..975 and 255..325, 880..975)
  const drawTin = (x0, x1, yTop, yBot) => {
    const cx = (x0 + x1) * 0.5, rx = (x1 - x0) * 0.5;
    const lidY = yTop + 21, rimY = lidY + 8;
    let s = `<ellipse cx="${r1(cx - 4)}" cy="${r1(yBot)}" rx="${r1(rx * 1.06)}" ry="5" fill="${E.black}" opacity="0.65"/>`;
    const bodyD = `M${P(x0 + 2, rimY)}L${P(x1 - 2, rimY)}L${P(x1 - 2, yBot - 3)}Q${P(cx, yBot + 4)} ${P(x0 + 2, yBot - 3)}Z`;
    s += fill(bodyD, C.tinMid)
      + fill(Q([x0 + 2, rimY], [cx + rx * 0.08, rimY], [cx + rx * 0.08, yBot], [x0 + 2, yBot - 3]), C.tinDark, 0.72)
      + fill(Q([cx + rx * 0.32, rimY], [x1 - 3, rimY], [x1 - 3, yBot - 3], [cx + rx * 0.32, yBot]), C.tinHi, 0.48)
      + fill(Q([x1 - 10, rimY + 2], [x1 - 4, rimY + 2], [x1 - 4, yBot - 5], [x1 - 10, yBot - 4]), C.barEdge, 0.42)
      + fill(Q([x0 + 2, rimY], [x1 - 2, rimY], [x1 - 2, rimY + 9], [x0 + 2, rimY + 9]), E.black, 0.48)
      + line(poly([[cx + rx * 0.14, rimY + 8], [cx + rx * 0.14, yBot - 6]], false), C.tinHi, 1.3, 0.24)
      + line(bodyD, C.ink, 2.5, 0.96);
    const domeD = `M${P(x0 - 2, lidY)}Q${P(cx, yTop + 7)} ${P(x1 + 2, lidY)}L${P(x1 + 2, rimY)}Q${P(cx, rimY + 3.5)} ${P(x0 - 2, rimY)}Z`;
    s += fill(domeD, C.tinMid)
      + fill(`M${P(cx + 4, yTop + 12)}Q${P(x1 - 2, yTop + 14)} ${P(x1 + 1, lidY)}L${P(x1 + 1, rimY)}L${P(cx + 8, rimY + 1)}Z`, C.tinHi, 0.56)
      + fill(`M${P(x0 - 2, lidY)}L${P(cx + 2, lidY)}L${P(cx + 2, rimY + 1)}L${P(x0 - 2, rimY)}Z`, C.tinDark, 0.68)
      + line(poly([[x0, lidY + 2], [x1, lidY + 2]], false), C.barEdge, 1.4, 0.42)
      + line(domeD, C.ink, 2.4, 0.96);
    s += `<ellipse cx="${r1(cx)}" cy="${r1(yTop + 7)}" rx="8.5" ry="5" fill="${C.tinMid}" stroke="${C.ink}" stroke-width="2.0"/>`
      + `<ellipse cx="${r1(cx + 2.5)}" cy="${r1(yTop + 5.5)}" rx="3.4" ry="1.9" fill="${C.tinHi}" opacity="0.68"/>`;
    return s;
  };
  const tins = drawTin(180, 250, 845, 974) + drawTin(255, 325, 880, 974);

  // 7. Lower kitchen cupboards (y 1020..1580, full row including center behind people, knobs 235,1070 / 294,1193 / 813,1193)
  let lowCab = fill(Q([95, 1020], [975, 1020], [975, 1580], [95, 1580]), C.cabDark);
  // 4 cabinet columns: left (140..324), center-left (336..548), center-right (560..772), right (784..968)
  const cols = [
    { x: 140, w: 184, dKnob: 235, kX: 294, moon: 0.08 },
    { x: 336, w: 212, dKnob: 442, kX: 522, moon: 0.34 },
    { x: 560, w: 212, dKnob: 666, kX: 586, moon: 0.44 },
    { x: 784, w: 184, dKnob: 876, kX: 813, moon: 0.30 },
  ];
  for (let i = 0; i < cols.length; i++) {
    const c = cols[i];
    // Upper drawer (y 1028..1118)
    lowCab += woodPanel(c.x, 1028, c.w, 90, C, 101 + i * 19, { along: "u", moon: c.moon, inset: 12 })
      + brassKnob(c.dKnob, 1070, 9.5, C, 1);
    // Horizontal divider rail (y 1118..1136)
    lowCab += fill(Q([c.x - 6, 1118], [c.x + c.w + 6, 1118], [c.x + c.w + 6, 1136], [c.x - 6, 1136]), C.cabMid)
      + line(poly([[c.x - 6, 1120], [c.x + c.w + 6, 1120]], false), C.barEdge, 1.2, 0.22 + c.moon * 0.22)
      + line(poly([[c.x - 6, 1136], [c.x + c.w + 6, 1136]], false), C.ink, 2.2, 0.92);
    // Lower cupboard door (y 1138..1542)
    lowCab += woodPanel(c.x, 1138, c.w, 404, C, 211 + i * 23, { along: "v", moon: c.moon, inset: 22 })
      + brassKnob(c.kX, 1193, 10.5, C, i < 2 ? 1 : -1);
  }
  // Bottom cabinet rail (1542..1566) & deep recessed toe-kick plinth (1566..1580)
  lowCab += fill(Q([95, 1542], [975, 1542], [975, 1568], [95, 1568]), C.cabMid)
    + woodGrainQuad([[95, 1542], [975, 1542], [975, 1568], [95, 1568]], { lines: 4, seed: 299, along: "u", scale: 0.9, dark: 0.78, light: 0.18 })
    + line(poly([[95, 1544], [975, 1544]], false), C.barEdge, 1.5, 0.25)
    + fill(Q([95, 1568], [975, 1568], [975, 1584], [95, 1584]), E.black, 0.85)
    + line(poly([[95, 1542], [975, 1542]], false), C.ink, 2.4, 0.95)
    + line(poly([[95, 1568], [975, 1568]], false), C.ink, 2.6, 0.96);

  // 8. Dark wooden floorboards (y 1580..2120)
  let floor = fill(Q([-200, 1580], [1280, 1580], [1280, 2120], [-200, 2120]), C.floorBoard);
  // Perspective boards radiating gently from vanishing point (540, 860)
  const nB = 15;
  for (let i = -2; i <= nB + 2; i++) {
    const xTop = lerp(80, 1000, i / nB);
    const xTop2 = lerp(80, 1000, (i + 1) / nB);
    const sF = (2120 - 860) / (1580 - 860);
    const xBot = 540 + (xTop - 540) * sF;
    const xBot2 = 540 + (xTop2 - 540) * sF;
    const quad = [[xTop, 1580], [xTop2, 1580], [xBot2, 2120], [xBot, 2120]];
    const tone = i % 2 === 0 ? C.floorDark : C.floorBoard;
    floor += fill(Q(...quad), tone, 0.75 + 0.2 * hash(i * 13 + 7))
      + woodGrainQuad(quad, { lines: 3, seed: 401 + i * 7, along: "v", scale: 0.75, dark: 0.84, light: 0.10 })
      + line(poly([[xTop, 1580], [xBot, 2120]], false), C.floorSeam, 2.2, 0.88);
    // Plank cross joint
    const jy = 1660 + hash(i * 19 + 5) * 280;
    const uJ = (jy - 1580) / (2120 - 1580);
    floor += line(poly([[lerp(xTop, xBot, uJ), jy], [lerp(xTop2, xBot2, uJ), jy]], false), C.floorSeam, 1.8, 0.65);
  }
  // Deep shadow band under cabinets (1580..1665)
  floor += fill(Q([-200, 1580], [1280, 1580], [1280, 1658], [-200, 1658]), E.black, 0.64)
    + fill(Q([-200, 1658], [1280, 1658], [1280, 1682], [-200, 1682]), E.black, 0.30);

  // Subtle floorboard seam overlay (drawn over floor moonlight so moonlight sits ON the planks)
  let floorSeams = "";
  for (let i = -1; i <= nB + 1; i++) {
    const xTop = lerp(80, 1000, i / nB);
    const xBot = 540 + (xTop - 540) * ((2120 - 860) / (1580 - 860));
    floorSeams += line(poly([[xTop, 1580], [xBot, 2120]], false), C.floorSeam, 1.8, 0.42);
  }

  // 9. Right corner lace cloth base silhouette & shadow (770,970 to 887,1120, extended to 955 for push=1)
  const clothTop = [[766, 976], [818, 964], [955, 958], [955, 978], [770, 979]];
  const clothDrop = [[770, 977], [955, 975], [955, 1116], [886, 1122], [856, 1094], [824, 1058], [794, 1018]];
  let laceCorner = fill(poly(clothDrop.map(([x, y]) => [x - 5, y + 12])), E.black, 0.62)
    + fill(poly(clothTop), C.laceWarm)
    + fill(poly([[768, 976], [818, 965], [955, 960], [955, 969], [772, 977]]), C.barHi, 0.28)
    + fill(poly(clothDrop), C.laceWarm, 0.90)
    + fill(Q([770, 977], [955, 975], [955, 1004], [786, 1004]), C.laceWarmS, 0.56)
    + line(curve([[796, 976], [828, 1020], [866, 1068]], false), C.laceWarmS, 2.2, 0.72)
    + line(curve([[838, 975], [872, 1030], [902, 1094]], false), C.laceWarmS, 2.0, 0.62);
  // Two-tier intricate openwork crochet lace arches & clover holes along diagonal overhang
  for (let i = 0; i < 8; i++) {
    const u = (i + 0.5) / 8;
    const sx = lerp(774, 884, u), sy = lerp(985, 1118, u);
    laceCorner += `<circle cx="${r1(sx - 6)}" cy="${r1(sy + 4)}" r="8.5" fill="${C.laceWarm}" stroke="${C.ink}" stroke-width="1.5"/>`
      + `<circle cx="${r1(sx - 4)}" cy="${r1(sy + 2)}" r="4.0" fill="${C.cabDark}" stroke="${C.ink}" stroke-width="0.9"/>`
      + `<ellipse cx="${r1(sx + 10)}" cy="${r1(sy - 8)}" rx="3.4" ry="5.4" transform="rotate(42 ${r1(sx + 10)} ${r1(sy - 8)})" fill="${C.cabDark}" stroke="${C.ink}" stroke-width="0.8"/>`
      + `<circle cx="${r1(sx + 22)}" cy="${r1(sy - 18)}" r="3.4" fill="${C.cabDark}" stroke="${C.ink}" stroke-width="0.8"/>`
      + `<circle cx="${r1(sx + 34)}" cy="${r1(sy - 26)}" r="2.5" fill="${C.cabDark}" opacity="0.88"/>`;
  }
  laceCorner += line(poly(clothTop), C.ink, 2.2, 0.94)
    + line(poly(clothDrop), C.ink, 2.0, 0.90);

  // 10. Foreground doors static parts (drawn around nominal 0..180 and 887..1080; translated by push*40 per frame)
  const leftDoorBase = fill(Q([-260, -200], [180, -200], [180, 2120], [-260, 2120]), C.doorDark)
    + woodGrainQuad([[0, -200], [132, -200], [132, 2120], [0, 2120]], { lines: 7, seed: 501, along: "v", scale: 1.2, dark: 0.88, light: 0.08 });
  const rightDoorBase = fill(Q([887, -200], [1340, -200], [1340, 2120], [887, 2120]), C.doorDark)
    + fill(Q([938, -200], [1085, -200], [1085, 2120], [938, 2120]), C.doorBody, 0.65)
    + woodGrainQuad([[938, -200], [1090, -200], [1090, 2120], [938, 2120]], { lines: 8, seed: 521, along: "v", scale: 1.2, dark: 0.85, light: 0.12 })
    + line(poly([[942, -200], [942, 2120]], false), E.black, 5, 0.78)
    + line(poly([[889, -200], [889, 2120]], false), C.barEdge, 2.0, 0.14);

  // Tarnished dark brass backplate (970,1085 to 1045,1530) & keyhole (1000,1440)
  const plateO = [[970, 1102], [1045, 1085], [1045, 1530], [970, 1515]];
  const plateI = [[981, 1114], [1034, 1100], [1034, 1516], [981, 1502]];
  const keyholeD = `M${P(994, 1434)}A10.5,10.5 0 1,1 ${P(1006, 1434)}L${P(1010, 1468)}L${P(990, 1468)}Z`;
  let hardware = fill(Q([962, 1112], [1043, 1094], [1043, 1542], [962, 1525]), E.black, 0.74)
    + fill(Q(...plateO), mix(E.black, C.brassD, 0.75))
    + fill(Q(...plateI), mix(C.brassD, C.brassM, 0.42))
    + line(poly([[971, 1514], [971, 1103], [1044, 1086]], false), C.brassL, 3.0, 0.56)
    + line(poly([[982, 1501], [982, 1115], [1033, 1101]], false), C.brassL, 1.8, 0.36)
    + line(Q(...plateO), C.ink, 2.8, 0.90)
    // Keyhole (1000,1440)
    + fill(keyholeD, E.void)
    + line(poly([[1006, 1434], [1010, 1468], [990, 1468]], false), C.brassL, 1.6, 0.42)
    // Cast shadow of doorknob onto brass plate
    + `<ellipse cx="964" cy="1282" rx="52" ry="74" fill="${E.black}" opacity="0.72"/>`
    // Turned dark bronze neck stem
    + `<ellipse cx="984" cy="1250" rx="26" ry="42" fill="${C.brassD}" stroke="${C.ink}" stroke-width="2.4"/>`;

  const res = { wall, hangCab, winBars, curtain, counter, tins, lowCab, floor, floorSeams, laceCorner, leftDoorBase, rightDoorBase, hardware };
  STATIC_CACHE.set(key, res);
  return res;
}

// Dynamic swaying bare branches from upper right (+ lower right & distant twigs, sway ~4 px over 5 s)
function drawBranches(C, sway) {
  const S = (pts, w, col, op = 1) => swell(pts, w, col, op, 0.10, 0.95);
  const b = (arr, k) => arr.map(([x, y], i) => {
    const f = (i / Math.max(1, arr.length - 1)) * k;
    return [x + sway * f, y + sway * 0.35 * f];
  });
  let s = "";
  // Distant hazy twigs (upper-left & lower-left behind where person stands)
  s += S(b([[470, 180], [508, 224], [552, 260], [596, 294]], 0.55), 5.5, C.branchFar, 0.55)
    + S(b([[508, 224], [486, 275], [462, 318]], 0.65), 3.6, C.branchFar, 0.50)
    + S(b([[550, 725], [510, 765], [468, 804], [432, 835]], 0.5), 6.0, C.branchFar, 0.45)
    + S(b([[615, 760], [575, 800], [536, 845]], 0.45), 4.8, C.branchFar, 0.42);
  // Main gnarled upper-right winter branches (rooted near right frame x=890..940)
  s += S(b([[925, 160], [848, 204], [782, 255], [718, 296], [656, 326]], 1.0), 14, C.branch, 0.95)
    + S(b([[848, 204], [802, 210], [750, 192], [696, 210]], 0.95), 8.8, C.branch, 0.92)
    + S(b([[802, 210], [774, 174], [744, 152]], 0.95), 5.2, C.branch, 0.88)
    + S(b([[782, 255], [768, 298], [736, 336], [705, 355]], 0.92), 7.8, C.branch, 0.90)
    + S(b([[835, 224], [818, 278], [794, 325], [778, 352]], 0.85), 6.4, C.branch, 0.88)
    + S(b([[818, 278], [844, 312], [860, 336]], 0.72), 4.2, C.branch, 0.84)
    + S(b([[740, 282], [692, 272], [648, 286]], 1.05), 4.8, C.branch, 0.85)
    + S(b([[718, 296], [685, 325], [642, 344]], 1.05), 4.2, C.branch, 0.82)
    + S(b([[895, 222], [855, 274], [826, 316]], 0.7), 6.8, C.branch, 0.88)
    + S(b([[855, 274], [815, 290], [784, 304]], 0.82), 3.8, C.branch, 0.84);
  // Lower-right tangled dark branches silhouetted against misty blue night (y 640..855)
  s += S(b([[895, 650], [830, 694], [768, 748], [712, 815], [680, 855]], 0.85), 11.0, C.branch, 0.70)
    + S(b([[830, 694], [775, 704], [728, 732], [696, 756]], 0.9), 6.4, C.branch, 0.62)
    + S(b([[768, 748], [790, 795], [760, 845]], 0.8), 5.8, C.branch, 0.58)
    + S(b([[865, 745], [816, 790], [776, 848]], 0.7), 7.0, C.branch, 0.60)
    + S(b([[816, 790], [764, 796], [718, 822]], 0.78), 4.4, C.branch, 0.54);
  return s;
}

// Slanted moonlight panes on cupboard side (290,430 · 343,335 · 343,560 · 290,690 with bar gaps)
function cupboardMoon(C, cloud, blurId) {
  const o = 0.82 * cloud;
  // Crisp slanted panes separated by two diagonal crossbar shadows & faint vertical stile shadow
  const p1a = Q([317, 381], [343, 335], [343, 424], [317, 474]);
  const p1b = Q([290, 430], [312, 391], [312, 484], [290, 526]);
  const p2a = Q([317, 496], [343, 448], [343, 560], [317, 622]);
  const p2b = Q([290, 552], [312, 506], [312, 634], [290, 690]);
  return `<g filter="url(#${blurId})" opacity="${r1(o)}">`
    + fill(p1a, C.moonHi, 0.92) + fill(p1b, C.moonLo, 0.88)
    + fill(p2a, C.moonHi, 0.90) + fill(p2b, C.moonLo, 0.84)
    + `</g>`
    + fill(p1a, C.moonCore, 0.34 * cloud) + fill(p2a, C.moonCore, 0.28 * cloud);
}

// Slanted floor moonlight panes: sweeping lower-left to upper-right, 3 rows (1685..1760, 1770..1830, 1840..1920), soft bar gaps
function floorMoon(C, cloud, blurId) {
  // Sweeping diagonal shafts from upper-right (y=1675) down-left, leaving bottom-right dark as in painting
  const shafts = [
    { x0: 320, x1: 420, dx: -2.05, w: 0.70 },
    { x0: 515, x1: 635, dx: -1.85, w: 0.96 },
    { x0: 660, x1: 760, dx: -1.62, w: 0.94 },
    { x0: 778, x1: 848, dx: -1.42, w: 0.84 },
  ];
  // Three gently slanted row bands (1685..1760, 1770..1830, 1840..1920) separated by narrow soft bar gaps
  const rows = [
    [1682, 1758, 0.78],
    [1768, 1830, 0.94],
    [1840, 1924, 0.86],
  ];
  let soft = "", core = "";
  const sliver = Q([255, 1678], [345, 1678], [150, 1732], [110, 1720]);
  soft += fill(sliver, C.moonLo, 0.68 * cloud);
  for (const r of shafts) {
    for (const [ya, yb, ro] of rows) {
      // Gentle downward-left tilt on crossbar cuts so panes sweep organically instead of rigid horizontal stair-steps
      const a0 = r.x0 + (ya - 1682) * r.dx, a1 = r.x1 + (ya - 1682) * r.dx;
      const b0 = r.x0 + (yb - 1682) * r.dx, b1 = r.x1 + (yb - 1682) * r.dx;
      const tilt = 10;
      const q = Q([a0, ya + tilt], [a1, ya], [b1, yb], [b0, yb + tilt]);
      const qi = Q([a0 + 12, ya + tilt + 5], [a1 - 12, ya + 5], [b1 - 12, yb - 5], [b0 + 12, yb + tilt - 5]);
      soft += fill(q, C.moonLo, 0.84 * r.w * ro * cloud);
      core += fill(qi, C.moonHi, 0.60 * r.w * ro * cloud);
    }
  }
  return `<g filter="url(#${blurId})">${soft}${core}</g>`
    + `<g opacity="${r1(0.28 * cloud)}">${core}</g>`;
}

export function kitchen({ t = 0, push = 0, reflection = null, headGap = 0 } = {}) {
  const C = pal();
  const ST = buildStatic(C);
  const pu = clamp(push);
  const shift = 40 * pu;
  const crackL = 180 - shift;
  const crackR = 887 + shift;

  // Seamless 5-second animation cycle: noticeable cloud breath + 4 px branch sway
  const phase = (t / 5) * TAU;
  const cloud = clamp(0.78 + 0.22 * Math.sin(phase - 0.4) + 0.06 * Math.sin(phase * 2 + 0.8), 0.54, 1.0);
  const sway = 3.2 * Math.sin(phase) + 0.8 * Math.sin(phase * 2 + 1.2);

  // Per-frame unique SVG IDs via GR.uid()
  const skyGrad = uid("kSky"), warmGrad = uid("kWrm"), knobGrad = uid("kKnb");
  const flrBlur = uid("kFlr"), cabBlur = uid("kCab"), doorBlur = uid("kDr"), shaftGrad = uid("kShf");

  const defs = `<defs>`
    + `<linearGradient id="${skyGrad}" x1="0.88" y1="0.12" x2="0.12" y2="0.92">`
    + `<stop offset="0%" stop-color="${C.glassGlow}" stop-opacity="${r1(0.96 * cloud)}"/>`
    + `<stop offset="46%" stop-color="${C.glassMid}"/>`
    + `<stop offset="100%" stop-color="${C.glassDeep}"/>`
    + `</linearGradient>`
    + `<linearGradient id="${warmGrad}" x1="0" y1="0" x2="1" y2="0">`
    + `<stop offset="0%" stop-color="${C.doorDark}" stop-opacity="0"/>`
    + `<stop offset="20%" stop-color="${C.doorWarmLo}" stop-opacity="0.72"/>`
    + `<stop offset="48%" stop-color="${C.doorWarmMid}" stop-opacity="0.98"/>`
    + `<stop offset="56%" stop-color="${C.doorWarmHi}" stop-opacity="0.94"/>`
    + `<stop offset="80%" stop-color="${C.doorWarmLo}" stop-opacity="0.68"/>`
    + `<stop offset="100%" stop-color="${C.doorDark}" stop-opacity="0"/>`
    + `</linearGradient>`
    + `<radialGradient id="${knobGrad}" cx="0.22" cy="0.34" r="0.76">`
    + `<stop offset="0%" stop-color="${C.brassL}"/>`
    + `<stop offset="28%" stop-color="${C.brassM}"/>`
    + `<stop offset="65%" stop-color="${C.brassD}"/>`
    + `<stop offset="100%" stop-color="${E.black}"/>`
    + `</radialGradient>`
    + `<linearGradient id="${shaftGrad}" x1="0.85" y1="0.05" x2="0.15" y2="0.95">`
    + `<stop offset="0%" stop-color="${C.moonCore}" stop-opacity="${r1(0.11 * cloud)}"/>`
    + `<stop offset="65%" stop-color="${C.moonLo}" stop-opacity="${r1(0.05 * cloud)}"/>`
    + `<stop offset="100%" stop-color="${C.moonLo}" stop-opacity="0"/>`
    + `</linearGradient>`
    + `<filter id="${flrBlur}" x="-15%" y="-15%" width="130%" height="130%"><feGaussianBlur stdDeviation="5.5"/></filter>`
    + `<filter id="${cabBlur}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.7"/></filter>`
    + `<filter id="${doorBlur}" x="-15%" y="-15%" width="130%" height="130%"><feGaussianBlur stdDeviation="2.6"/></filter>`
    + `</defs>`;

  const at = {
    floor: { x: 540, y: 1685 },
    counter: { y: 975, xLeft: crackL, xRight: crackR },
    window: { x: 415, y: 80, w: 460, h: 780, sillY: 885 },
    reflection: { x: 780, y: 467, opacity: 0.38, pane: { x: 690, y: 370, w: 170, h: 235 } },
    headGap: { x: 540, y: 495 },
    crack: { left: crackL, right: crackR, width: crackR - crackL },
    knob: { x: 955 + shift, y: 1250 },
    keyhole: { x: 1000 + shift, y: 1440 },
    cupboardKnob: { x: 246, y: 635 },
    tins: [{ x: 214, y: 975, topY: 845 }, { x: 290, y: 975, topY: 880 }],
  };

  // Reflection slot behind window bars and in front of night sky + swaying branches
  const reflSvg = typeof reflection === "function" ? reflection(at.reflection) : (reflection || "");
  const glassClip = Q([415, 70], [965, 70], [965, 860], [415, 860]);
  const windowNight = clip(glassClip,
    `<rect x="410" y="65" width="560" height="800" fill="${C.glassDeep}"/>`
    + `<rect x="410" y="65" width="560" height="800" fill="url(#${skyGrad})"/>`
    + `<ellipse cx="830" cy="240" rx="230" ry="180" fill="${C.moonLo}" opacity="${r1(0.18 * cloud)}"/>`
    + drawBranches(C, sway)
    + (reflSvg ? `<g opacity="0.38">${reflSvg}</g>` : "")
    // Subtle cold diagonal glass sheen over night + reflection
    + fill(Q([540, 80], [610, 80], [415, 420], [415, 320]), C.moonCore, 0.05 * cloud)
    + fill(Q([840, 380], [910, 380], [690, 740], [630, 740]), C.moonCore, 0.04 * cloud)
  );

  // Subtle shared room laceDoily overlay clipped inside the right corner lace cloth for fine crochet pattern
  const clothClip = poly([[770, 977], [955, 975], [955, 1116], [886, 1122], [856, 1094], [824, 1058], [794, 1018]]);
  const laceDetail = clip(clothClip, `<g transform="translate(868 972) rotate(36)" opacity="0.44">${laceDoily(0, 0, 175, 130, { scale: 0.72, tvGlow: 0, seed: 307 })}</g>`);

  const back = defs
    + ST.wall
    + windowNight
    + ST.winBars
    + ST.curtain
    + ST.hangCab
    + cupboardMoon(C, cloud, cabBlur)
    + ST.lowCab
    + ST.counter
    + ST.tins
    + ST.laceCorner
    + laceDetail
    + ST.floor
    + floorMoon(C, cloud, flrBlur)
    + ST.floorSeams;

  // Front layer: dark out-of-focus foreground doors that slide open by 40 px on both sides with push 0..1
  const leftDoor = `<g transform="translate(${r1(-shift)} 0)">`
    + ST.leftDoorBase
    + `<rect x="122" y="-200" width="56" height="2320" fill="url(#${warmGrad})" filter="url(#${doorBlur})"/>`
    + fill(Q([176, -200], [186, -200], [186, 2120], [176, 2120]), E.black, 0.56)
    + `</g>`;

  const rightDoor = `<g transform="translate(${r1(shift)} 0)">`
    + fill(Q([875, -200], [889, -200], [889, 2120], [875, 2120]), E.black, 0.48)
    + ST.rightDoorBase
    + `<g filter="url(#${doorBlur})">`
    + ST.hardware
    // Round tarnished bronze doorknob (955,1250, 115 wide) softly out of focus in foreground
    + `<ellipse cx="944" cy="1250" rx="57.5" ry="72" fill="url(#${knobGrad})" stroke="${C.ink}" stroke-width="2.6"/>`
    + `<path d="${curve([[896, 1214], [906, 1190], [928, 1180], [946, 1184]], false)}" fill="none" stroke="${C.doorWarmHi}" stroke-width="4.2" opacity="0.56" stroke-linecap="round"/>`
    + `<path d="${curve([[892, 1236], [895, 1272], [912, 1298]], false)}" fill="none" stroke="${C.brassL}" stroke-width="2.8" opacity="0.42" stroke-linecap="round"/>`
    + `</g>`
    + `</g>`;

  const front = leftDoor + rightDoor;

  // Light layer: subtle window moonlight beams, drifting dust motes & optional headGap glint (clipped to crack)
  let dust = "";
  for (let i = 0; i < 28; i++) {
    const bx = lerp(260, 860, hash(i * 17 + 3));
    const by = lerp(250, 1840, hash(i * 29 + 11));
    const dx = Math.sin(phase + hash(i * 7 + 1) * TAU) * (8 + hash(i * 13) * 14);
    const dy = Math.cos(phase + hash(i * 11 + 5) * TAU) * (6 + hash(i * 19) * 12);
    const rad = 1.1 + hash(i * 23 + 2) * 2.1;
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(phase * 0.5 + i * 1.1));
    dust += `<circle cx="${r1(bx + dx)}" cy="${r1(by + dy)}" r="${r1(rad)}" fill="${C.moonCore}" opacity="${r1(0.42 * tw * cloud)}"/>`;
  }
  const hg = clamp(headGap);
  const headLeak = hg > 0.01
    ? `<ellipse cx="540" cy="495" rx="${r1(68 + 42 * hg)}" ry="${r1(24 + 22 * hg)}" fill="${C.moonCore}" opacity="${r1(0.24 * hg * cloud)}" filter="url(#${flrBlur})"/>`
    : "";
  const crackClip = Q([crackL, -200], [crackR, -200], [crackR, 2120], [crackL, 2120]);
  const light = clip(crackClip,
    fill(Q([415, 160], [875, 160], [640, 1880], [180, 1880]), `url(#${shaftGrad})`)
    + dust
    + headLeak
  );

  return { back, mid: "", front, light, at };
}
