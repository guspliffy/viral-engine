// Rawhead and Bloody Bones: THE LOOK (B4, 10 Dec 2026). One palette table (DESIGN-SETS-2.md section 3), threat curve, light timeline,
// painted light pools, luminance check. Built on tools/svg2d/lib/folklore/look.mjs (makeLook); every other Rawhead lib takes ALL its
// colours from LK.M after LK.mood(threat); no hex outside this table except INK.
//
// USAGE
//   import { LK, threatOf, LT, pools, lumCheck, shotAt, RH, rhLight } from "./legend-rawhead-look.mjs";
//   LK.mood(threatOf(shot, t))   FIRST in every frame (shot = 1..30, or "15a"/"15b"; t = film seconds). Returns LK.M.
//   LK.M.<key>                   the colour of this frame. Keys: section 3 table (wash washT rubble soot beam beamT boards flag flagJ stair stairT
//                                crack plank plankT bone boneT dresser dresserT plateW plateB jug jugT jugBand shawl quilt1..3 iron herb),
//                                lights (flame flameCore ember glowFire glowCandle eveLight mornLight: constant, a light never changes colour),
//                                people (tom*, granny*, skin*, catFur*: see PEOPLE below), Rawhead (rh*, see RH below), + every BASE_SRC key.
//   LK.defs() ... LK.grade() + LK.vignette() + LK.grain(seed)    as every folklore look (vignette max 0.18).
//   LK.STATE.{EVE -0.4, CANDLE -0.25, NIGHT 0.35, DARK 0.85, MORN 0.35}   default threat per light state.
//   threatOf(shot, t)            threat -1..1 for the shot at film time t (per-shot table of section 3; shots 6, 11, 26 ramp inside the shot,
//                                every other cut is hard). threatOf(shot) = the value at the shot's start. shotAt(t) -> shot id at film time t.
//   LT                           lightTimeline: names fire, candleTom, candleGran, granDoor, windowEve, windowMorn, eyes, candleFloor
//                                (exact keys of section 3). LT.level(name, t) 0..1 (flicker included), LT.at(t), LT.cues().
//   pools(LK, cam, t, flames)    SVG string of painted light discs (lightBlobs, screen blend), call AFTER the set and BEFORE people / grade.
//        flames: [{ light, plan: [x, y, h], k?, r?, core?, squash?, seed? }]
//          light  one of the LT names with a pool: fire | candleTom | candleGran | candleFloor | windowEve | windowMorn
//          plan   the flame's PLAN point (cm, x east 0-480ish, y south, h up): Tom's candle = hand joint plan + 12 cm up (held prop via heldProp),
//                 Granny's = hand + 22 up. Recompute it every frame; the pool follows it.
//          k      level multiplier on top of LT.level (tumbling candle 0.6); r  radius cm at level 1 (default candle 140, fire 200, window 180);
//          core   hot-core radius cm (default candle 45, fire 70, window 0); squash  y/x of the discs (default 1, windows 0.8); seed
//        Radius in px = cm x cam.project(plan).s (so a pool grows as the camera nears it), clamped to 1600 px; behind the camera = nothing.
//        Level 0 (<= 0.02) draws nothing. Pool radius shrinks to 70 % at level 0, alphas scale with level.
//   lumCheck(svgOrPng, opt)      async. svgOrPng = a PNG path or an "<svg" string (rendered with playwright at 1080 x 1920). opt { shot, t, group }.
//                                -> { meanY, nearBlack, group, target, pass, note }. meanY / nearBlack in % (Y = 0..255 grey; near-black = Y < 20,
//                                the qa blackY rule). Targets = section 3 luminance table (by shot group); paper 4: near-black share <= 30 %.
//   CLI   node tools/svg2d/lib/legend-rawhead-look.mjs <png> [shot|group]  -> "mean Y xx.x %, near-black yy.y %" (+ target verdict with a shot)
//   RH / rhLight(shot)           Rawhead's own palette is given per LIGHT, not per mood (DESIGN.md 1.2): keys rhSkin (candle, shots 1-4, 19-26), rhSkinF
//                                (night fire, 15-17), rhSkinM (grey morning). Nails also rhNail*E (warm evening, 6-7). rhLight(shot) -> "" | "F" | "M" | "E"
//                                suffix; RH.<base> lists the base names. All "e" constants: he is already coloured for his light (the grade still tints).
//   PEOPLE   tomTop tomTopS tomAccent tomHair tomSheen tomSkin tomSkinT tomShoe tomSole, grannyTop grannyTopS grannyShawl grannyLining grannyRibbon,
//            catFur catFurT (DESIGN.md section 2; makeStock reads these as `colours`).
// Deterministic: hash() seeds and sines of t only.
import { makeLook, BASE_SRC } from "./folklore/look.mjs";
import { lightTimeline } from "./lighttime.mjs";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const e = (hex) => ["e", hex];
// [relief, calm, threat] (section 3)
const SRC = {
  wash: ["#C9A57A", "#A9875F", "#5E5048"], washT: ["#9C7A55", "#7D6248", "#3E3640"], rubble: ["#8E7458", "#6F5944", "#3B3138"],
  soot: ["#4A3A30", "#3A2E28", "#221C22"], beam: ["#6A4A30", "#4F3826", "#2A2024"], beamT: ["#8C6A48", "#6E5238", "#3A2E2C"],
  boards: ["#5C4430", "#463426", "#241C20"], flag: ["#8F7B62", "#6E604E", "#3A3640"], flagJ: ["#4A3C30", "#3A3028", "#1E1A20"],
  stair: ["#A27A4E", "#85633E", "#46362E"], stairT: ["#C49A68", "#A47E52", "#5E4A3A"], crack: ["#2A1E1A", "#1E1618", "#150F14"],
  plank: ["#7C6044", "#604A36", "#33292C"], plankT: ["#9A7A56", "#7C6046", "#44383A"], bone: ["#E6D6B4", "#D2BE98", "#A8A08C"],
  boneT: ["#B8A27E", "#9E8A6A", "#6E6660"], dresser: ["#7E5A3A", "#65472E", "#33282A"], dresserT: ["#A07A52", "#82603E", "#46383A"],
  plateW: ["#F0E6D2", "#DCCDB2", "#9C98A0"], plateB: ["#3E5E9A", "#34508A", "#263656"], jug: ["#2E5CB0", "#27509E", "#1C3468"],
  jugT: ["#5C86D0", "#4A72BE", "#2E4A84"], jugBand: ["#F2E6C8", "#E2D2B0", "#A8A2A0"], shawl: ["#9C968C", "#858078", "#4E4C52"],
  quilt1: ["#A8543C", "#8E4632", "#4A2C30"], quilt2: ["#C8A060", "#A88448", "#56483E"], quilt3: ["#5E7A6A", "#4E6658", "#2E3A3A"],
  iron: ["#3A3330", "#2C2624", "#18161A"], herb: ["#7E8A4E", "#64703E", "#363A2E"],
  // lights: constants
  flame: e("#FFC870"), flameCore: e("#FFF2C8"), ember: e("#E0602A"), glowFire: e("#FF9A48"), glowCandle: e("#FFD08A"),
  eveLight: e("#FFB866"), mornLight: e("#C8CCD0"),
};

// people (DESIGN.md section 2): Tom stock colours, Granny stock colours, the cat. Kinds so they follow the mood: c cloth, k skin, d line.
Object.assign(SRC, {
  tomTop: ["c", "#ece4d0"], tomTopS: ["c", "#cfc3a8"], tomAccent: ["c", "#6f8fb0"], tomHair: ["d", "#6b4a2e"], tomSheen: ["c", "#9a7448"],
  tomSkin: ["k", "#f3cdb0"], tomSkinT: ["k", "#e2b89c"], tomShoe: ["k", "#f3cdb0"], tomSole: ["k", "#e2b89c"],
  grannyTop: ["c", "#34405c"], grannyTopS: ["s", "#263049"], grannyShawl: ["c", "#9a9690"], grannyLining: ["c", "#c9b89a"], grannyRibbon: ["c", "#6f8fb0"],
  catFur: ["c", "#8A8478"], catFurT: ["s", "#5E5A54"],
  // the stock skin keys (base people read these): Tom's colours, Granny reads skinPale
  skin: ["k", "#f3cdb0"], skinT: ["k", "#e2b89c"],
});

// Rawhead (DESIGN.md 1.2): [candle, night fire, grey morning]. Constants per light ("e"): key, keyF, keyM. Nails also E (warm evening).
export const RH = {
  Skin: ["#b8322f", "#8f2434", "#8a4a52"], SkinL: ["#e0584a", "#b83a3a", "#a86a6a"], SkinS: ["#7d1a26", "#5a1430", "#5c3442"], SkinD: ["#4a0f1e", "#32102a", "#3a2636"],
  Glint: ["#ffc9b8", "#ff9a7a", "#d9d4d8"], Dark: ["#1a0a14", "#140a1c", "#1c1622"],
  Teeth: ["#e8d9b0", "#b9a184", "#cfcabd"], TeethS: ["#b89e6e", "#7c6a66", "#9a968e"], TeethRoot: ["#9a7f58", "#66555a", "#7e7a76"],
  Gum: ["#5e1220", "#451028", "#4e2a38"], Tongue: ["#7a2433", "#5c1c34", "#6a4450"], Eye: ["#ffe9a8", "#fff2c4", "#e8e2d0"], Pupil: ["#1a0a14", "#140a1c", "#1c1622"],
  Glow1: ["#ffd26a", "#ffd26a", "#e8e2d0"], Glow2: ["#ff9a3a", "#ff9a3a", "#e8e2d0"],   // glow alpha (screen): candle .35 / .18, fire .45 / .25, morning none (colour only a placeholder)
  Nail: ["#8c8a86", "#6f6a78", "#9a9a9c", "#a39a8c"], NailS: ["#55545a", "#45414f", "#6a6a70", "#6a6058"], NailTip: ["#2a2830", "#1f1a26", "#333338", "#2e2826"],
  NailGlint: ["#d8d6d0", "#b9a9a0", "#e4e4e6", "#f2dcb8"], Fingertip: ["#8c8a86", "#6f6a78", "#9a9a9c", "#9a3030"],
  Rim: ["#ffb45a", "#ff7a3a", "#c9d2dc"], Fog: ["#f0d6b8", "#8f7f96", "#c9ccd2"],
};
const RHSUF = ["", "F", "M", "E"];
for (const [k, v] of Object.entries(RH)) v.forEach((hex, i) => { SRC["rh" + k + RHSUF[i]] = e(hex); });
export const RH_ALPHA = { candle: { glow1: 0.35, glow2: 0.18, rim: 3.5 }, fire: { glow1: 0.45, glow2: 0.25, rim: 3 }, morn: { glow1: 0, glow2: 0, rim: 2 } };
// which suffix of the rh* keys a shot uses: candle (1-4, 19-26) "", night fire (15-17) "F", grey morning (cover / safety) "M"; evening (5-8, nails) "E"
export const rhLight = (shot) => { const s = shotId(shot); return s >= 15 && s <= 17 ? "F" : s >= 5 && s <= 8 ? "E" : s >= 27 && s <= 29 ? "M" : ""; };

export const STATE = { EVE: -0.4, CANDLE: -0.25, NIGHT: 0.35, DARK: 0.85, MORN: 0.35 };
export const LK = makeLook({
  name: "rawhead", src: { ...BASE_SRC, ...SRC }, state: STATE,
  grade: { cold: "#2A3048", coldAmt: 0.28, warm: "#FFB060", warmAmt: 0.18 }, vig: 0.18,
});

// ---------------------------------------------------------------- shots + threat
// start time of every shot (STORY v2 / DESIGN-SETS-2 section 4); 15 = 15a + 15b
export const SHOT_T = [0, 2.6, 5.3, 9.0, 11.4, 16.4, 20.3, 22.0, 24.0, 27.2, 30.7, 35.6, 36.6, 40.6, 41.9, 45.6, 47.6, 49.8, 52.4, 53.9, 55.1, 56.4, 60.4, 64.7, 68.3, 70.6, 72.1, 74.8, 79.4, 81.6];
export const FILM_END = 93.5;
export function shotId(s) { return typeof s === "string" ? parseInt(s, 10) : s; }
export function shotAt(t) { let k = 1; SHOT_T.forEach((a, i) => { if (t >= a - 1e-9) k = i + 1; }); return k; }
const sm = (u) => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };
// shot -> constant, or keys [[t, threat]...] eased between (film seconds)
const TH = {
  1: 0.6, 2: 0.6, 3: 0.6, 4: 0.6, 5: -0.45, 6: [[16.4, -0.3], [18.0, -0.3], [19.0, 0.15]], 7: -0.2, 8: 0.15, 9: 0.1, 10: 0.2,
  11: [[30.7, -0.3], [34.4, -0.3], [34.8, 0.1]], 12: 0.55, 13: 0.15, 14: 0.45, 15: 0.35, 16: 0.7, 17: 0.9, 18: 0.8, 19: 0.75, 20: 1.0, 21: 1.0,
  22: 0.8, 23: 0.6, 24: 0.7, 25: 0.3, 26: [[70.6, 0.4], [71.35, 0.4], [71.5, 1.0]], 27: 0.35, 28: 0.4, 29: 0.3, 30: 0.85,
};
export function threatOf(shot, t) {
  const v = TH[shotId(shot)]; if (v === undefined) throw new Error(`threatOf: no shot ${shot} (1..30)`);
  if (typeof v === "number") return v;
  if (t === undefined || t <= v[0][0]) return v[0][1];
  for (let i = 1; i < v.length; i++) if (t <= v[i][0]) return v[i - 1][1] + (v[i][1] - v[i - 1][1]) * sm((t - v[i - 1][0]) / (v[i][0] - v[i - 1][0]));
  return v[v.length - 1][1];
}

// ---------------------------------------------------------------- light timeline (section 3, exact)
export const LT = lightTimeline({
  fire: { keys: [[0, 0.3], [11.4, 0.7], [30.7, 0.85], [45.6, 0.4], [53.9, 0.3], [71.6, 0.25], [72.0, 0], [81.6, 0], [81.7, 0.3]], flicker: { hz: 5, amt: 0.15 } },
  candleTom: { on: [[0, 11.4], [41.9, 54.5]], fade: 0.2, flicker: { hz: 7, amt: 0.12 } },
  candleGran: { on: [[30.7, 45.6], [55.8, 71.5]], fade: 0.25, flicker: { hz: 6, amt: 0.1 } },
  granDoor: { keys: [[45.0, 0], [45.4, 0.3], [46.4, 0], [55.4, 0], [55.8, 0.5]] },
  windowEve: { keys: [[11.4, 1], [24, 0.75], [30.0, 0.4], [30.7, 0]] },
  windowMorn: { keys: [[72.1, 0.9], [79.4, 1], [81.6, 0]] },
  eyes: { keys: [[0, 0.8], [2.6, 0.5], [4, 0], [41.9, 0], [43, 0.4], [45.6, 0], [47.6, 0.6], [50, 0], [70.6, 0], [71, 0.9], [72.0, 0.9]] },
  candleFloor: { on: [[81.6, 99]], fade: 0.3, flicker: { hz: 7, amt: 0.1 } },
});

// ---------------------------------------------------------------- pools
const POOL = {
  candleTom: { col: "glowCandle", R: 140, core: 45, a: [0.07, 0.12, 0.2], sq: 1 }, candleGran: { col: "glowCandle", R: 140, core: 45, a: [0.07, 0.12, 0.2], sq: 1 },
  candleFloor: { col: "glowCandle", R: 140, core: 45, a: [0.07, 0.12, 0.2], sq: 1 },
  fire: { col: "glowFire", R: 200, core: 70, a: [0.06, 0.1, 0.17], sq: 1 },
  windowEve: { col: "eveLight", R: 180, core: 0, a: [0.08, 0.12, 0.16], sq: 0.8 }, windowMorn: { col: "mornLight", R: 180, core: 0, a: [0.08, 0.12, 0.16], sq: 0.8 },
};
export function pools(LKx, cam, t, flames = []) {
  let s = "";
  flames.forEach((f, i) => {
    const P = POOL[f.light]; if (!P) throw new Error(`pools: unknown light "${f.light}" (have ${Object.keys(POOL).join(", ")})`);
    const lv = LT.level(f.light, t) * (f.k ?? 1); if (lv <= 0.02) return;
    if (cam.depth && cam.depth(f.plan) < 14) return;
    const q = cam.project(f.plan), W = LKx.W, H = LKx.H, sq = f.squash ?? P.sq;
    const Rp = Math.min(1600, (f.r ?? P.R) * q.s * (0.7 + 0.3 * lv)), core = Math.min(Rp * 0.6, (f.core ?? P.core) * q.s * (0.7 + 0.3 * lv));
    if (q.x + Rp < 0 || q.x - Rp > W || q.y + Rp * sq < 0 || q.y - Rp * sq > H) return;
    const radii = [Rp, Rp * 0.68], alphas = [P.a[0] * lv, P.a[1] * lv];
    if (core > 2) { radii.push(core); alphas.push(P.a[2] * lv); }
    s += LKx.lightBlobs(q.x, q.y, radii, LKx.M[P.col], alphas, f.seed ?? 11 + i * 7, sq);
  });
  return s;
}

// ---------------------------------------------------------------- luminance check
// section 3 table: group -> [lo, hi, aim, shots]
export const LUM = {
  hook: [25, 40, 30, [1, 4]], evening: [35, 45, 40, [5, 10]], "night calm": [28, 35, 31, [11, 15]], "night threat": [22, 100, 26, [16, 21]],
  trade: [25, 32, 28, [22, 26]], morning: [40, 50, 45, [27, 29]], end: [22, 26, 24, [30, 30]],
};
export const NEAR_BLACK_MAX = 30, NEAR_BLACK_Y = 20;
export function lumGroup(shot) { const s = shotId(shot); return Object.keys(LUM).find((g) => s >= LUM[g][3][0] && s <= LUM[g][3][1]); }
async function svgToPng(svg, out) {
  const { chromium } = createRequire(fileURLToPath(import.meta.url))("playwright");
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(`<html><body style="margin:0;background:#000">${svg}</body></html>`);
  await p.screenshot({ path: out, type: "png", clip: { x: 0, y: 0, width: 1080, height: 1920 } }); await b.close();
}
export async function lumCheck(input, opt = {}) {
  let png = input;
  if (typeof input === "string" && input.trimStart().startsWith("<")) { png = `${process.env.TMPDIR || "/tmp"}/rawhead-lum-${process.pid}.png`; await svgToPng(input, png); }
  const raw = execFileSync("ffmpeg", ["-v", "error", "-i", png, "-vf", "scale=270:480:flags=area,format=gray", "-f", "rawvideo", "-"], { maxBuffer: 1 << 26 });
  let sum = 0, dark = 0; for (const y of raw) { sum += y; if (y < NEAR_BLACK_Y) dark++; }
  const meanY = +(sum / raw.length / 2.55).toFixed(1), nearBlack = +(dark / raw.length * 100).toFixed(1);
  const group = opt.group ?? (opt.shot != null ? lumGroup(opt.shot) : undefined), tg = group ? LUM[group] : null;
  const exempt = opt.t != null && opt.shot != null && shotId(opt.shot) === 26 && opt.t >= 71.1;   // last 0.4 s of 26: blackout by design
  const pass = exempt || !tg ? null : meanY >= tg[0] && meanY <= tg[1] && nearBlack <= NEAR_BLACK_MAX;
  return { meanY, nearBlack, group: group ?? null, target: tg ? { lo: tg[0], hi: tg[1], aim: tg[2] } : null, pass, note: exempt ? "exempt (blackout by design)" : "" };
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const [png, tag] = process.argv.slice(2);
  if (!png) { console.error("usage: node tools/svg2d/lib/legend-rawhead-look.mjs <png> [shot 1..30 | group name]"); process.exit(2); }
  const r = await lumCheck(png, LUM[tag] ? { group: tag } : { shot: tag ? Number(tag) : undefined });
  console.log(`mean Y ${r.meanY} %, near-black ${r.nearBlack} %` + (r.target ? `  | ${r.group} target ${r.target.lo}-${r.target.hi} % (aim ${r.target.aim}), near-black <= ${NEAR_BLACK_MAX} % -> ${r.pass ? "PASS" : "FAIL"}` : ""));
}
