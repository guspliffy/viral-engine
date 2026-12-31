// Jorōgumo props proof (P3): the scenes of the two proof boards (storyboards/series/legend/jorogumo/proof/shared-sandal.mjs and axe-hold.mjs) and the two sheets.
//   node tools/svg2d/lib/legend-joro-props-proof.mjs [outDir]      -> props.jpg (all kinds and states at phone size) + props-hands.jpg (in-hand: axe run / palms / knees / strike, sandal by the strap, sandal on a foot at 4 yaws + kneeling)
//   Boards: SANDAL_SHOTS / AXE_SHOTS = [{ id, dur, f(u) -> svg }], 540 x 960, 12 fps, plain wall + floor.  frameOf(shots)(t) picks the shot.
import { pathToFileURL } from "node:url";
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import * as JP from "./legend-joro-props.mjs";
import { logProp, surface } from "./contacts.mjs";
import { makeStock, drawStock, resetIds } from "./folklore/stock/stock.mjs";
import { actor, play } from "./folklore/stock/actions.mjs";
import { reachTo, holdProp, carry } from "./folklore/stock/hold.mjs";

export const W = 540, H = 960, FPS = 12, FLOOR = 760;
const INK = "#15111c", ease = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const bg = (floor = FLOOR) => `<rect width="${W}" height="${H}" fill="#d8c9b0"/><rect y="${floor}" width="${W}" height="${H - floor}" fill="#8f7a62"/><line x1="0" y1="${floor}" x2="${W}" y2="${floor}" stroke="${INK}" stroke-width="3"/>`;
const label = (t, x, y, s = 13, col = "#2a2230") => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${s}" fill="${col}">${t}</text>`;
const dot = (p, c = "#1fa24a", r = 3) => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${r}" fill="${c}"/>`;
const kid = makeStock("child", { owner: "kid", garment: "blusa", palette: "llano" }), AK = actor(kid, { dir: 1 });
const man = makeStock("man", { owner: "tomas" }), AM = actor(man, { dir: 1 });
const tall = makeStock("tall", { owner: "ayame" }), AT = actor({ ...tall, kind: "woman" }, { dir: 1 });
const KC = 88, KM = 84, KT = 88, KCM = KC / 29, KMM = KM / 22, KTM = KT / 22;   // px per hh; px per cm (a child's head ~ 29 cm to a 24 cm sole, adults 22 cm)

// water: a band with moving wave lines (water always moves)
const water = (wy, t) => {
  let s = `<rect y="${wy}" width="${W}" height="${H - wy}" fill="#2f5a5a"/>`;
  for (let i = 0; i < 7; i++) { const y = wy + 12 + i * 22, a = 3 + i * 0.4, ph = t * (1.1 + 0.1 * i) + i * 1.7; let d = `M0 ${y}`; for (let x = 0; x <= W; x += 30) d += `L${x} ${(y + a * Math.sin(x * 0.03 + ph)).toFixed(1)}`; s += `<path d="${d}" fill="none" stroke="#6f9a9a" stroke-width="2" opacity="0.55"/>`; }
  return s + `<path d="M0 ${wy}L${W} ${wy}" stroke="${INK}" stroke-width="3" opacity="0.6"/>`;
};
const mitten = (p, k = 6) => `<g transform="translate(${p[0].toFixed(1)} ${p[1].toFixed(1)})"><rect x="${-1.5 * k}" y="${-2.5 * k}" width="${3 * k}" height="${3 * k}" rx="${1.2 * k}" fill="#efe3dc" stroke="${INK}" stroke-width="2" opacity="0.9"/><rect x="${-1.2 * k}" y="${0.2 * k}" width="${2.4 * k}" height="${14 * k}" rx="${k}" fill="#d3c3c6" stroke="${INK}" stroke-width="2" opacity="0.9"/></g>`;   // a pale ghost hand: pinch tip at the point

// ---------------------------------------------------------------- the sandal shots
const FS = 5.5;   // px per cm of the big proof shots
const S_float = (u) => {
  const wy = 470, sink = ease((u - 1.4) / 0.8), path = (t) => [110 + 85 * t, wy + 2 * Math.sin(t * 2.1)];
  const sv = JP.prop("sandal", 110, wy, FS, { state: "float", water: wy, path, sink }, u), L = JP.LAST;
  return `<rect width="${W}" height="${H}" fill="#d8c9b0"/>` + water(wy, u) + sv + label(`float -> taken under: sink ${sink.toFixed(2)}`, 14, 40) + (u > 1.4 ? mitten([L.centre[0], L.centre[1] - 30], 5) : "");
};
const S_strap = (u) => {
  const hand = (t) => [270 + 70 * ease((t - 1.3) / 0.6) - 70 * ease((t - 2.3) / 0.5) * 0, 380 + 200 * (1 - ease(t / 0.6)) - 14 * Math.sin(t * 0.0)], wet = ease((u - 2.4) / 0.5), G = hand(u);
  const sv = JP.prop("sandal", G[0], G[1], FS, { state: "strap", hand, wet, drop: u > 3.1 ? u - 3.1 : undefined, dropLand: 700 }, u);
  return bg() + sv + mitten(G, 4) + label("strap: lifted, swung right (6 f lag), wet + one drop from 3.1 s", 14, 40);
};
const S_drag = (u) => {
  const floorY = 640, sx = 190, h = 12, lowY = floorY + h * FS;
  let s = `<rect width="${W}" height="${H}" fill="#d8c9b0"/><rect x="${sx}" y="${floorY}" width="${W - sx}" height="${H - floorY}" fill="#8f7a62"/><rect x="0" y="${lowY}" width="${sx}" height="${H - lowY}" fill="#6e5e4c"/><path d="M0 ${lowY}L${sx} ${lowY}L${sx} ${floorY}L${W} ${floorY}" stroke="${INK}" stroke-width="3" fill="none"/>`;
  s += `<rect x="${sx - 6}" y="${floorY - 4}" width="12" height="${h * FS + 4}" fill="#5e4630" stroke="${INK}" stroke-width="2"/>`;   // the sill
  if (u < 1) return s + JP.prop("sandal", 400, floorY, FS, { state: "step", dir: -1, pitch: 0.3 }, u) + label("step (then drag from 1.0 s, out through the gap)", 14, 40);
  const pull = (t) => [400 - 5.2 * FS * 2 - 90 * Math.max(0, t - 1) * (1 + 0.15 * (t - 1)) + 0, floorY];
  const sv = JP.prop("sandal", 400, floorY, FS, { state: "drag", dir: -1, pull, sim0: 1, sill: { x: sx, h, dir: -1 }, floor: floorY, pitch: 0.3 }, u), L = JP.LAST;
  return s + sv + dot(pull(u)) + label("drag: toe leads, taut = toe lifts, tips over the sill", 14, 40);
};
const footShot = (id, yaws, wet) => (u) => {
  let s = bg(), c = 0;
  for (const yaw of yaws) {
    const x = 70 + (c++) * 133, s0 = AK.rest(0), at = { x, y: FLOOR, k: KC, yaw, on: "floor" };
    s += `<ellipse cx="${x}" cy="${FLOOR}" rx="${0.8 * KC}" ry="${0.08 * KC}" fill="#000" opacity="0.16"/>` + drawStock(kid, s0.pose, at);
    for (const side of ["L", "R"]) { const foot = JP.footPoints(kid, s0.pose, at, side); s += JP.prop("sandal", 0, 0, KCM, { state: "onFoot", foot, wet: wet ?? 0 }, u); }
  }
  return s + label(id, 14, 40);
};
const S_kneel = (() => { const clip = AK.kneel(); return { dur: clip.dur, f: (u) => {
  const s = play(u, clip), at = { x: 270, y: FLOOR, k: KC, yaw: 90, on: "floor" };
  let o = bg() + drawStock(kid, s.pose, { ...at, x: 270 + s.x * KC, yaw: s.yaw });
  for (const side of ["L", "R"]) { const foot = JP.footPoints(kid, s.pose, { ...at, x: 270 + s.x * KC, yaw: s.yaw }, side); o += JP.prop("sandal", 0, 0, KCM, { state: "onFoot", foot }, u); }
  return o + label("onFoot, kneeling (yaw 90)", 14, 40); } }; })();
const S_wet = (u) => {
  const s0 = AK.rest(0), at = { x: 270, y: FLOOR, k: KC, yaw: 90, on: "floor" }, wet = ease(u / 0.4);
  let o = bg() + drawStock(kid, s0.pose, at);
  const foot = JP.footPoints(kid, s0.pose, at, "L"), landY = FLOOR + 90;
  o += JP.prop("sandal", 0, 0, KCM, { state: "onFoot", foot, wet, drop: u > 0.5 ? u - 0.5 : undefined, dropLand: landY }, u);
  const R = JP.footPoints(kid, s0.pose, at, "R"); o += JP.prop("sandal", 0, 0, KCM, { state: "onFoot", foot: R, wet }, u);
  return o + `<line x1="150" y1="${landY}" x2="390" y2="${landY}" stroke="#1fa24a" stroke-width="1" stroke-dasharray="4 4"/>` + label("onFoot wet + ONE drop (forms at the heel, falls to the green line)", 14, 40);
};
export const SANDAL_SHOTS = [
  { id: "float-under", dur: 3.2, f: S_float },
  { id: "strap-swing", dur: 3.8, f: S_strap },
  { id: "step-drag-gap", dur: 5.6, f: S_drag },
  { id: "onfoot-yaws", dur: 1.0, f: footShot("onFoot at yaw 0 / 35 / 90 / 180", [0, 35, 90, 180]) },
  { id: "onfoot-kneel", dur: S_kneel.dur + 0.2, f: S_kneel.f },
  { id: "onfoot-wet-drop", dur: 2.4, f: S_wet },
];

// ---------------------------------------------------------------- the axe shots
const AXE_K = KMM;
const A_run = (() => {
  const spec = JP.holdSpec("axe", AXE_K, { state: "held" }), C = carry(AM, [AM.stand(0.4), AM.run(2), AM.stand(0.3)], "R", spec), XM = 150;
  return { dur: C.dur + 0.2, f: (u) => {
    const s = C.play(u), at = { x: XM + s.x * KM, y: FLOOR, k: KM, yaw: s.yaw, on: "floor" };
    return bg() + `<ellipse cx="${at.x}" cy="${FLOOR}" rx="${0.9 * KM}" ry="${0.1 * KM}" fill="#000" opacity="0.18"/>` + drawStock(man, s.pose, at) + C.hold(man, s, at).svg + label("carry in a run (near hand)", 14, 40);
  } };
})();
const A_palms = (u) => {
  // a tall woman (dir 1) holds the axe flat on both open palms at chest height; the two palm contacts come from the axe
  const XW = 150, base = [XW + 1.3 * KT, FLOOR - 4.4 * KT], ap = JP.points("axe", base[0], base[1], KTM, { state: "palms" }, u), [cA, cB] = ap.contacts;
  const tgt = (c) => () => [(c[0] - XW) / KT, (FLOOR - c[1]) / KT];
  const w = ease(u / 0.8), mid = [(cA[0] + cB[0]) / 2, (cA[1] + cB[1]) / 2];
  let st = AT.rest(u);
  st = reachTo(AT, st, "L", tgt(cA), { t: u, t0: 0, t1: 99, ramp: 0.8, pose: "open", step: false });
  st = reachTo(AT, st, "R", tgt(cB), { t: u, t0: 0, t1: 99, ramp: 0.8, pose: "open", step: false });
  const at = { x: XW + st.x * KT, y: FLOOR, k: KT, yaw: st.Y, on: "floor" };
  return bg() + `<ellipse cx="${at.x}" cy="${FLOOR}" rx="${0.9 * KT}" ry="${0.1 * KT}" fill="#000" opacity="0.18"/>` + drawStock(tall, st.pose, at) + JP.prop("axe", base[0], base[1], KTM, { state: "palms" }, u) + dot(cA) + dot(cB) + label("palms: the green dots are the contact points", 14, 40);
};
const A_knees = (() => { const clip = AM.sit(3.6); return { dur: clip.dur + 0.2, f: (u) => {
  const s = play(u, clip), XM = 210, at = { x: XM + s.x * KM, y: FLOOR, k: KM, yaw: s.yaw, on: "floor" };
  const seat = AM.seatW();
  const keepLeg = globalThis.__LEGLOG, own = [];
  globalThis.__LEGLOG = own;
  const fig = drawStock(man, s.pose, at), leg = own.filter((e) => e.owner.startsWith("tomas")); globalThis.__LEGLOG = keepLeg;
  if (Array.isArray(keepLeg)) keepLeg.push(...own);
  let kneeY = FLOOR - 2.3 * KM, kneeX = XM + 1.0 * KM;
  if (leg.length) { kneeX = leg.reduce((a, e) => a + e.knee[0], 0) / leg.length; kneeY = Math.min(...leg.map((e) => e.knee[1])); }
  const sit = ease((u - 1.2) / 1.0) * (1 - ease((u - 2.9) / 0.6));
  const oy = kneeY - 0.22 * KM, ox = kneeX;
  return bg() + fig + (sit > 0.9 ? JP.prop("axe", ox, oy, KMM, { state: "lying", pitch: 0.5, yaw: -s.yaw, dir: 1 }, u) : "") + label("sat 3/4: across his knees (axe yaw = -body yaw)", 14, 40);
} }; })();
const A_strike = (() => { const clip = AM.strike(), XM = 120, spec = JP.holdSpec("axe", AXE_K, { state: "strike" }); return { dur: clip.dur + 0.1, f: (u) => {
  const s = play(u, clip), at = { x: XM + s.x * KM, y: FLOOR, k: KM, yaw: s.yaw, on: "floor" };
  return bg() + `<ellipse cx="${at.x}" cy="${FLOOR}" rx="${0.9 * KM}" ry="${0.1 * KM}" fill="#000" opacity="0.18"/>` + drawStock(man, s.pose, at) + holdProp(man, s.pose, at, "L", spec).svg + label("strike (A.strike, far hand)", 14, 40);
} }; })();
export const AXE_SHOTS = [{ id: "run-carry", ...A_run }, { id: "palms", dur: 2.4, f: A_palms }, { id: "knees", ...A_knees }, { id: "strike", ...A_strike }];

// ---------------------------------------------------------------- board helpers
export function makeBoard(shots) {
  let acc = 0; const TL = [];
  for (const s of shots) { TL.push({ id: s.id, at: +acc.toFixed(3), end: +(acc + s.dur).toFixed(3) }); s.at = acc; acc += s.dur; }
  const pick = (t) => shots.find((s) => t < s.at + s.dur) ?? shots.at(-1);
  const frame = (t) => { const sh = pick(t), u = Math.min(t - sh.at, sh.dur - 1e-6); return sh.f(u); };
  return { W, H, FPS, TIMELINE: TL, DUR: +acc.toFixed(3), frame, draw: (t) => { resetIds(); return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${frame(t)}</svg>`; } };
}

// ---------------------------------------------------------------- the sheets
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const OUT = process.argv[2] ?? "/mnt/project-files/videos/folklore-legend/jorogumo/sheets";
  const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright");
  const b = await chromium.launch(), page = await b.newPage({ viewport: { width: 1200, height: 800 } });
  const png = async (svg, w, h, bgc = "#6a6470") => { await page.setViewportSize({ width: w, height: h }); await page.setContent(`<body style="margin:0;background:${bgc}">${svg}</body>`); return (await page.screenshot()).toString("base64"); };
  mkdirSync(OUT, { recursive: true });
  // props.jpg: all kinds and states at phone size (a cell = 1/3 of a 1080 frame width scale: k 2.9 = the 70 px sandal)
  const cell = (inner, w = 190, h = 150, lab = "", crop = null) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${crop ?? `0 0 ${w} ${h}`}"><rect width="100%" height="100%" fill="#6a6470"/>${inner}</svg>`;
  const tiles = [];
  const add = (lab, inner, w = 190, h = 150) => tiles.push({ lab, svg: cell(inner, w, h), w, h });
  JP.look.mood(0);
  add("sandal step side (k 2.9 = 70 px)", JP.prop("sandal", 95, 90, 2.9, { state: "step", pitch: 0.15 }, 0));
  add("sandal step 3/4 k 5", JP.prop("sandal", 95, 100, 5, { state: "step", yaw: 35, pitch: 0.4 }, 0));
  add("float (t 0.6)", JP.prop("sandal", 95, 90, 4, { state: "float", water: 90 }, 0.6));
  add("float sink .5", JP.prop("sandal", 95, 90, 4, { state: "float", water: 90, sink: 0.5 }, 0.6));
  add("strap k 4", JP.prop("sandal", 95, 22, 4, { state: "strap" }, 0.3));
  add("wet step + drop", JP.prop("sandal", 95, 100, 5, { state: "step", yaw: 20, pitch: 0.35, wet: 1, drop: 0.7 }, 0));
  add("drag (toe lift)", (() => { const pull = (t) => [10 + 40 * t, 100]; return JP.prop("sandal", 120, 100, 4, { state: "drag", dir: -1, pull, sim0: 0, pitch: 0.3 }, 1.2) + `<circle cx="${pull(1.2)[0]}" cy="100" r="2" fill="#2f2"/>`; })());
  add("axe head close k 8 (X7)", JP.prop("axe", 45, 594, 8, { state: "held" }, 0));
  add("axe lying close k 3 (X7)", JP.prop("axe", 70, 80, 3, { state: "lying", pitch: 0.7 }, 0));
  add("axe held k 2.6", JP.prop("axe", 70, 140, 2.0, { state: "held" }, 0), 190, 150);
  add("axe lying k 2.2", JP.prop("axe", 75, 100, 2.2, { state: "lying" }, 0));
  add("axe palms k 2.2", JP.prop("axe", 75, 100, 2.2, { state: "palms" }, 0));
  for (const [i, tt] of [0.8, 1.35, 1.9, 2.6].entries()) add(`axe sliding t ${tt}`, `<path d="M0 60L95 60L95 150L0 150Z" fill="#8a7458" opacity="0"/>` + `<rect x="0" y="62" width="100" height="90" fill="#8a7458"/><rect x="0" y="125" width="190" height="30" fill="#2f5a5a"/>` + JP.prop("axe", 20, 62, 1.6, { state: "sliding", rock: { x: 100, y: 62 }, water: 125, t0: 0 }, tt));
  add("pole 300 cm k 0.55 (leaning, in water)", JP.prop("pole", 12, 32, 0.6, { ang: 30, water: 100 }, 1.0) + `<rect x="0" y="100" width="190" height="50" fill="#2f5a5a" opacity="0.5"/>`);
  add("pole nodes k 2.6", JP.prop("pole", 10, 70, 2.6, { ang: 0 }, 0) );
  const tw = 190, th = 170, cols = 5, rows = Math.ceil(tiles.length / cols);
  let html = `<div style="position:relative;width:${cols * (tw + 6)}px;height:${rows * (th + 6)}px;background:#222">`;
  tiles.forEach((t, i) => { const x = 6 + (i % cols) * (tw + 6) - 6 + 6, y = (Math.floor(i / cols)) * (th + 6) + 6; html += `<div style="position:absolute;left:${x}px;top:${y}px;width:${tw}px;height:${th}px">${t.svg}<div style="font:11px sans-serif;color:#ddd;padding-top:2px">${t.lab}</div></div>`; });
  html += "</div>";
  await page.setViewportSize({ width: cols * (tw + 6), height: rows * (th + 6) });
  await page.setContent(`<body style="margin:0;background:#222">${html}</body>`);
  await page.screenshot({ path: `${OUT}/props.jpg`, type: "jpeg", quality: 88 });
  // props-hands.jpg: rows of 6 frames of each in-hand shot (crops), from the boards
  const rowsDef = [["run-carry", AXE_SHOTS[0], [0.5, 1.0, 1.4, 1.8, 2.2, 2.6], [0, 140, 440, 700]], ["palms", AXE_SHOTS[1], [0.2, 0.8, 1.4, 2.0, 2.3, 2.3], [0, 140, 440, 700]],
    ["knees", AXE_SHOTS[2], [0.6, 1.4, 1.8, 2.2, 2.8, 3.4], [0, 330, 540, 500]], ["strike", AXE_SHOTS[3], [0.2, 0.8, 1.3, 1.6, 1.9, 2.4], [0, 140, 440, 700]]];
  const sandalRows = [["strap", SANDAL_SHOTS[1], [0.4, 0.9, 1.5, 1.9, 2.4, 3.4], [0, 200, 540, 520]], ["onfoot-yaws", SANDAL_SHOTS[3], [0.5, 0.5, 0.5, 0.5], [0, 560, 540, 200]], ["onfoot-kneel", SANDAL_SHOTS[4], [0.4, 1.0, 1.6, 2.2, 2.8, 3.4], [70, 560, 400, 240]], ["onfoot-wet-drop", SANDAL_SHOTS[5], [0.2, 0.6, 0.95, 1.1, 1.3, 1.6], [150, 560, 240, 260]]];
  const cw = 200, parts = []; let yy = 0;
  for (const [id, sh, ts, crop] of [...rowsDef, ...sandalRows]) {
    const ch = Math.round((cw * crop[3]) / crop[2]);
    ts.forEach((tt, i) => { resetIds(); const u = Math.min(tt, sh.dur - 1e-6); parts.push(`<svg x="${i * (cw + 4)}" y="${yy}" width="${cw}" height="${ch}" viewBox="${crop.join(" ")}">${sh.f(u)}</svg>`); });
    parts.push(`<text x="4" y="${yy + 12}" font-family="sans-serif" font-size="11" fill="#222">${id}</text>`); yy += ch + 4;
  }
  const hh = `<svg xmlns="http://www.w3.org/2000/svg" width="${6 * (cw + 4)}" height="${yy}" viewBox="0 0 ${6 * (cw + 4)} ${yy}"><rect width="100%" height="100%" fill="#333"/>${parts.join("")}</svg>`;
  await page.setViewportSize({ width: 6 * (cw + 4), height: yy });
  await page.setContent(`<body style="margin:0">${hh}</body>`);
  await page.screenshot({ path: `${OUT}/props-hands.jpg`, type: "jpeg", quality: 88 });
  await b.close(); console.log(`${OUT}/props.jpg\n${OUT}/props-hands.jpg`);
}
