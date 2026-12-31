// Hand of Glory, board slice p3c = shots 30, 31, 31b, 32 (SHOT-SPEC-P3 shots 30-32 + R20, R21; 10 Dec 2026). The ending; no stock people.
// Exports shots = [{ shot, draw(t, x) }]; the board adds root svg, LK.defs(), captions.
//   30  80.70-83.80  B3 arm: the hanged arm at dawn; A 80.70-82.10 z 1.0, B 82.10-83.80 push to the cuff + rag; the far watcher hidden by 83.30
//   31  83.80-85.90  B3 farmhouse z .55 -> .6: five far flames drift toward the lit house (Hand state "far")
//   31b 85.90-87.70  B3 farmhouse z 1.4 on the window anchor: the window goes dark 86.30-86.60 (L29 whisper starts 86.90, no face)
//   32  87.70-89.60  B3 farmhouse black: five glows fade; the far Hand opacity 1 -> 0 over 87.70-89.40
// Local helpers: the watcher mist bank in 30 (arm's band covers only his legs); none beyond the small math ones (31b scales the far Hand with the camera: s = z / 0.6, see report).
import { LK, moodFor, resetIds, camBeats, toScreen } from "../../../../tools/svg2d/lib/legend-glory-sets.mjs";
import { arm, farmhouse } from "../../../../tools/svg2d/lib/legend-glory-sets-out.mjs";
import { resetIds as stockReset } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { handOfGlory } from "../../../../tools/svg2d/lib/folklore/cast/hand-of-glory.mjs";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const E = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };

// ------------------------------------------------------------------------------------------------ shot 30
function draw30(t, x) {
  LK.mood(moodFor("30").th); resetIds(); stockReset();
  let C, H;
  if (t < 82.10) { C = { z: 1.0 }; H = lerp(0, 0.3, (t - 80.70) / 1.40); }
  else { C = camBeats(t, [[82.10, { z: 1.12, x: 540, y: 1150 }], [83.80, { z: 1.3, x: 540, y: 1150 }]]); H = lerp(0.3, 1, clamp((t - 82.10) / 1.20)); }
  // lib gap: arm's own mist band (y 1680-1840) covers only the watcher's legs (he stands y 1588-1760); a local mist bank over all of him, same ramp
  const mc = LK.M.mist ?? "#B8BCD8", hop = 0.97;
  const bank = `<ellipse cx="330" cy="1690" rx="330" ry="150" fill="${mc}" opacity="${hop}"/><ellipse cx="330" cy="1700" rx="520" ry="200" fill="${mc}" opacity="0.5"/>`;
  H = 1;   // FIX-1 (Sol 22): no distant figure at all: the mist bank is full from the first frame
  const S = arm(LK, C, { t, hide: 1, extra: bank });
  return S.back + S.mid + S.front + S.light + LK.grade() + LK.vignette() + LK.grain(30);
}

// ------------------------------------------------------------------------------------------------ shot 31
const farCentroid = (A) => [A.far.reduce((s, p) => s + p[0], 0) / A.far.length, A.far.reduce((s, p) => s + p[1], 0) / A.far.length];
function draw31(t, x) {
  LK.mood(moodFor("31").th); resetIds(); stockReset();
  const C = camBeats(t, [[83.80, { z: 0.55 }], [85.90, { z: 0.6 }]]);
  const S = farmhouse(LK, C, { window: 1, glow: 1, t });
  const c = toScreen(C, farCentroid(S.A)), u = clamp((t - 83.80) / 2.10);
  const H = handOfGlory({ state: "far", x: c[0] + 40 * u, y: c[1], s: 1, t, id: "hg31" });
  return S.back + S.mid + S.front + H.light + H.back + H.front + S.light + LK.grade() + LK.vignette() + LK.grain(31);
}

// ------------------------------------------------------------------------------------------------ shot 31b
function draw31b(t, x) {
  LK.mood(moodFor("31b").th); resetIds(); stockReset();
  const S0 = farmhouse(LK, { z: 1 }, { t }), [wx, wy] = S0.A.window;   // the lit-window anchor of houseOutside's A
  const C = camBeats(t, [[85.90, { z: 1.4, x: wx, y: wy + 150 }], [87.70, { z: 1.4, x: wx, y: wy + 150 }]]);
  resetIds();
  const S = farmhouse(LK, C, { window: 1 - E((t - 86.30) / 0.3), glow: 1, t });
  const c = toScreen(C, farCentroid(S.A));
  const inFrame = c[0] > -60 && c[0] < 1140 && c[1] > -60 && c[1] < 1980;   // bottom-left if it projects there, else off
  const H = inFrame ? handOfGlory({ state: "far", x: c[0], y: c[1], s: C.z / 0.6, t, id: "hg31b" }) : { light: "", back: "", front: "" };
  return S.back + S.mid + S.front + H.light + H.back + H.front + S.light + LK.grade() + LK.vignette() + LK.grain(31);
}

// ------------------------------------------------------------------------------------------------ shot 32
function draw32(t, x) {
  LK.mood(moodFor("32").th); resetIds(); stockReset();
  const C = camBeats(t, [[87.70, { z: 0.6 }], [89.60, { z: 0.6 }]]);
  const S = farmhouse(LK, C, { black: true, glow: 1 - E((t - 87.70) / 1.7), t });
  const c = toScreen(C, farCentroid(S.A)), op = 1 - clamp((t - 87.70) / 1.70);
  const H = handOfGlory({ state: "far", x: c[0] + 40, y: c[1], s: 1, t, id: "hg32" });
  return S.back + S.light + `<g opacity="${Math.round(op * 1000) / 1000}">${H.back}${H.front}</g>` + LK.grain(32);
}

export const shots = [{ shot: 30, draw: (t, x) => (t, draw30(t, x)) }, { shot: 31, draw: draw31 }, { shot: "31b", draw: draw31b }, { shot: 32, draw: draw32 }];
