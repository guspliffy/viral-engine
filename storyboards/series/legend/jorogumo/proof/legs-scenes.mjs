// Jorōgumo F2 proof scenes for the spider parts (tools/svg2d/lib/folklore/cast/jorogumo-legs.mjs): the boards legs-rig / legs-ceiling /
// legs-legtip / shared-shadow import board(ids) from here; run this file to write the four sheets:
//   node storyboards/series/legend/jorogumo/proof/legs-scenes.mjs [legs ceiling shadow legtip] [--out <dir>]
import { writeFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { joroLeg, joroLegFK, joroCeiling, joroShadow, joroLegTip, joroProfileBody, JORO_LEGS as J } from "../../../../../tools/svg2d/lib/folklore/cast/jorogumo-legs.mjs";
import { makeStock, drawStock, resetIds } from "../../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { actor, play } from "../../../../../tools/svg2d/lib/folklore/stock/actions.mjs";

export const W = 1080, H = 1920, FPS = 30;
const F = 1 / 30, TAU = 2 * Math.PI, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const WOOD = "#4b2c34", ROCK = "#c8933a", MAT = "#d2a244", POOL = "#1f5a5a", DUSK = "#2a2748";
const bg = (c) => `<rect width="${W}" height="${H}" fill="${c}"/>`;
const txt = (s, x, y, size = 22, fill = "#f3ead8") => `<text x="${x}" y="${y}" font-family="monospace" font-size="${size}" fill="${fill}" stroke="#000" stroke-width="3" paint-order="stroke">${s}</text>`;
const planks = () => { let g = bg(WOOD); for (let y = 120; y < H; y += 190) g += `<rect x="0" y="${y}" width="${W}" height="5" fill="#35202a"/>`; return g; };
const CLIFF = "M40,300H600V1000H40z";   // FABLE-CHECK 1's lit cliff face (x 40-600, y 300-1000)
const pool = (wy, t) => { let g = `<rect x="0" y="${wy}" width="${W}" height="${H - wy}" fill="${POOL}"/>`;
  for (let i = 0; i < 14; i++) { const y = wy + 30 + i * 52, x = ((i * 337 + t * (60 + (i % 3) * 25)) % 1300) - 110, w = 70 + (i * 53) % 90; g += `<rect x="${x.toFixed(1)}" y="${y}" width="${w}" height="4" rx="2" fill="#3f8a84"/>`; }
  return g; };
const cord = (x, y1) => `<rect x="${x - 4}" y="0" width="8" height="${y1}" fill="#c9a253"/>`;

// ---- the woman's profile (faces screen right, hands raised, spinning): a stand-in silhouette in her own px, floor point 0,0 (shot 1's body
// is F1's drawn figure passed as an svg fragment; this only proves the projection + legs)
function womanProfile(hh, t) {
  const S = (pts) => pts.map(([x, y]) => [x * hh, -y * hh]), a = TAU * t / (16 * F), head = [];
  for (let i = 0; i < 18; i++) head.push([0.06 + 0.39 * Math.cos(i / 18 * TAU), 7.3 + 0.5 * Math.sin(i / 18 * TAU)]);
  const hand = (cx, cy, ph) => { const p = []; for (let i = 0; i < 10; i++) p.push([cx + 0.14 * Math.cos(a + ph) + 0.13 * Math.cos(i / 10 * TAU), cy + 0.14 * Math.sin(a + ph) + 0.13 * Math.sin(i / 10 * TAU)]); return p; };
  return [S(head),
    S([[0.0, 7.82], [-0.42, 7.6], [-0.7, 6.6], [-0.9, 4.6], [-1.08, 2.1], [-0.92, 2.5], [-0.84, 2.0], [-0.7, 2.6], [-0.6, 2.05], [-0.48, 2.7], [-0.36, 2.15], [-0.25, 2.8], [-0.1, 6.9]]),
    S([[0.0, 6.9], [0.4, 6.3], [0.42, 5.4], [0.78, 0], [-0.75, 0], [-0.5, 5.4], [-0.34, 6.6]]),
    S([[0.05, 6.55], [0.95, 5.95], [1.55, 6.85], [1.68, 6.7], [1.5, 4.7], [0.95, 4.45], [0.75, 5.5], [0.1, 6.0]]),
    S([[0.3, 6.3], [1.15, 5.75], [1.8, 6.45], [1.9, 6.3], [1.75, 4.4], [1.2, 4.15], [1.0, 5.3], [0.3, 5.8]]),
    S(hand(1.62, 6.95, 0)), S(hand(1.9, 6.6, Math.PI))];
}
const GIRL = makeStock("child", { owner: "girl", hair: "bob", garment: "nightshirt", palette: "palenight" });
const GA = actor(GIRL, { dir: 1 }), KNEEL = GA.kneel();

// ---- one leg, as the ceiling drives it (for the rig cells)
function demoLeg(hip, k, sd, mode, u = 1) {
  const L = J.seg.map((v) => v * k), b1r = 44, b2r = b1r * J.ratio, dir = [sd * Math.sin(64 * Math.PI / 180), Math.cos(64 * Math.PI / 180)];
  const rest = joroLegFK([0, 0], 0, [b1r, b2r], { k, silhouette: true }), reach = Math.hypot(...rest.tip), tip = [hip[0] + dir[0] * reach, hip[1] + dir[1] * reach];
  if (mode === "fold") { const R = joroLeg(hip, tip, { k, bend: sd }), a0 = Math.atan2(R.knees[0][1] - hip[1], R.knees[0][0] - hip[0]) * 180 / Math.PI; return joroLegFK(hip, a0 - sd * 25, [120, 120], { k, bend: sd, owner: `demo.${mode}` }); }
  if (mode === "far") return joroLeg(hip, [hip[0] + dir[0] * reach * 1.3, hip[1] + dir[1] * reach * 1.3], { k, bend: sd, owner: `demo.${mode}` });
  if (mode === "near") return joroLeg(hip, [hip[0] + dir[0] * reach * u, hip[1] + dir[1] * reach * u], { k, bend: sd, owner: `demo.${mode}` });
  return joroLeg(hip, tip, { k, bend: sd, owner: `demo.${mode}` });
}

export const SCENES = {
  // IK over its whole range at k 60: the tip is swept from inside the fold limit to past full reach, both arch sides
  "rig-reach": { dur: 3.0, crop: [0, 300, 1080, 1100], n: 8, draw(t) {
    const u = 0.25 + 0.95 * (0.5 - 0.5 * Math.cos(TAU * t / 3.0)), ang = (20 + 50 * Math.sin(TAU * t / 3.0)) * Math.PI / 180, k = 60, R = 8.8 * k * u; let g = planks();
    for (const sd of [1, -1]) { const hip = [540 + sd * 40, 620], tip = [hip[0] + sd * R * Math.cos(ang), hip[1] + R * Math.sin(ang)], Lg = joroLeg(hip, tip, { k, bend: sd, owner: sd > 0 ? "reach.R" : "reach.L" });
      g += Lg.svg + `<circle cx="${tip[0]}" cy="${tip[1]}" r="5" fill="none" stroke="${Lg.reached ? "#7fd18a" : "#e0563c"}" stroke-width="2"/>`; }
    return g; } },
  // the true form, as shot 28 frames it (k 130) and wide (k 60): folded 0.5 s, the TWANG, sway + re-plants
  // F2-2 (FABLE-CHECK 7): k 100, face centre y 740; the cord far enough not to move her (the cord rule is shown on the sheet)
  ceiling: { dur: 4.0, crop: [0, 0, 1080, 1920], n: 8, draw(t) { const C = joroCeiling(t, { faceAt: [540, 740], k: 100, twangAt: 0.5, cordX: 300 }); return planks() + C.back + C.body + cord(300, 1500) + C.front + C.face; } },
  "ceiling-wide": { dur: 4.0, crop: [0, 0, 1080, 1920], n: 8, draw(t) { const C = joroCeiling(t, { x: 540, y: 560, k: 60, twangAt: 0.5, cordX: 300 }); return planks() + C.back + C.body + cord(300, 1300) + C.front + C.face; } },
  // the leg tip at k 120 (arch 335 px high): its own rings and wake are in T.svg; the pool's glints slide so the water never stands still
  legtip: { dur: 2.2, crop: [0, 700, 1080, 800], n: 8, draw(t) { const wy = 1200, T = joroLegTip(t - 0.1, { x: 330, waterY: wy, k: 120, dir: 1, owner: "tip.A" });
    return bg(DUSK) + pool(wy, t) + T.svg; } },
  // the shadow: cliff (the woman's profile, 2.2 x upright), open 0 -> 1 over 14 f from 0.3 s, then flexing
  cliff: { dur: 3.0, crop: [0, 200, 1080, 1000], n: 6, draw(t) { const hh = 38, open = clamp((t - 0.3) / (14 * F));
    const Bd = joroProfileBody(t, { x: 850, y: 1040, k: hh });
    return bg("#4a4a52") + `<path d="${CLIFF}" fill="#f2b25c"/>` + joroShadow(Bd, "cliff", { at: [320, 995], t, open, owner: "cliffsh", within: CLIFF }) + `<rect x="600" y="290" width="410" height="760" fill="#9fb7cc"/>` + Bd.svg; } },
  // tatami: the stock girl kneeling (a drawn figure, flattened), the shadow sheared away from the lamp, open 0 -> 1 over 20 f (shot 39)
  tatami: { dur: 3.0, crop: [100, 700, 980, 1000], n: 6, draw(t) { const k = 100, s = play(KNEEL.dur / 2, KNEEL), at = [420, 1500], open = clamp((t - 0.3) / (20 * F));
    const girl = drawStock(GIRL, s.pose, { x: at[0], y: at[1], k, yaw: s.yaw });
    return bg(MAT) + joroShadow(girl, "tatami", { k, anchor: at, at, crown: [at[0] + 10, at[1] - 3.55 * k], hh: 1.2, lamp: [150, 2100], t, open, owner: "matsh" }) + girl; } },
  // wall: polygons as the body (the stand-in profile), mirrored, with a cut-out (clip) and a keep-inside (within) path
  wall: { dur: 1.5, crop: [0, 500, 1080, 1100], n: 4, draw(t) { const hh = 40, body = womanProfile(hh, t);
    return bg("#8d6a4c") + joroShadow(body, "wall", { k: hh, anchor: [0, 0], at: [540, 1500], crown: [0, -7.82 * hh], t, open: clamp(t / (14 * F)), flip: true, owner: "wallsh",
      clip: "M600,900h160v700h-160z", within: "M60,700H1020V1560H60z" }) + `<rect x="600" y="900" width="160" height="700" fill="#5d4433"/>`; } },
};
export function board(ids) {
  const TIMELINE = []; let t0 = 0;
  for (const id of ids) { TIMELINE.push({ id, at: t0, end: +(t0 + SCENES[id].dur).toFixed(3) }); t0 = +(t0 + SCENES[id].dur).toFixed(3); }
  const draw = (t) => { const sh = TIMELINE.find((x) => t < x.end) ?? TIMELINE.at(-1); resetIds(); return SCENES[sh.id].draw(Math.max(0, t - sh.at)); };
  return { W, H, FPS, HEAD: "", TIMELINE, DUR: t0, draw, SUBS: { on: false } };
}

// ---- sheets (resetIds ONCE per sheet)
const tile = (inner, [cx, cy, cw, ch], x, y, w, h, lab) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${cx} ${cy} ${cw} ${ch}" preserveAspectRatio="xMidYMid slice">${inner}</svg>` + (lab ? txt(lab, x + 8, y + 22, 17) : "");
function sheets(want) {
  const jobs = [], all = !want.length, on = (n) => all || want.includes(n);
  if (on("legs")) { resetIds(); let g = `<rect width="1200" height="1500" fill="${WOOD}"/>`;
    // row A, k 130: rest (IK), folded (FK 120 / 120), over-reach (straight, stops short), tip pulled close
    [["rest", 1, "k 130  rest (IK)"], ["fold", 1, "folded: knees 120"], ["far", 1, "tip too far: straight, stops short"], ["near", 0.45, "tip close"]].forEach(([m, u, lab], i) => {
      const L = demoLeg([90, 330], 130, 1, m, u); g += tile(`<rect x="0" y="0" width="1500" height="1500" fill="${WOOD}"/>` + L.svg, [0, 0, 1280, 640], (i % 2) * 600, Math.floor(i / 2) * 300 - 600, 600, 300, lab); });
    // row B, k 60: the unfold as the ceiling plays it (right legs), f 0 / 3 / 6 / 9 / 12 / 14
    [0, 3, 6, 9, 12, 14].forEach((f, i) => { const C = joroCeiling(0, { x: 160, y: 330, k: 60, open: f / 14, owner: null, step: false, sway: 0 }); g += tile(`<rect x="-100" y="-100" width="1200" height="1200" fill="${WOOD}"/>` + C.back + C.body, [60, 20, 640, 800], i * 200, 300, 200, 250, `unfold f ${f}`); });
    // row C, k 60: one re-plant (leg 0: lifts, sets down 0.4 hh away), f 0 / 3 / 5 / 7 / 10 + the next step back
    [0, 3, 5, 7, 10, 125].forEach((f, i) => { const C = joroCeiling(f * F, { x: 160, y: 330, k: 60, owner: null, stepAt: 0, sway: 0 }); const [tx, ty] = C.tips[0];
      g += tile(`<rect x="-100" y="-100" width="1200" height="1200" fill="${WOOD}"/>` + C.back + C.body + `<path d="M${468.9 - 14},716.5h28M468.9,${716.5 - 14}v28" stroke="#7fd18a" stroke-width="2"/><circle cx="${tx}" cy="${ty}" r="9" fill="none" stroke="#f3ead8" stroke-width="2"/>`, [120, 300, 440, 550], i * 200, 550, 200, 250, f > 100 ? "2nd step (back)" : `re-plant f ${f}`); });
    // row D: the whole rig at k 30 (rest, half open, folded) and at k 60
    [[30, 1, "k 30 open 1"], [30, 0.5, "k 30 open .5"], [30, 0, "k 30 open 0"]].forEach(([k, op, lab], i) => { const C = joroCeiling(0, { x: 300, y: 300, k, open: op, owner: null }); g += tile(`<rect x="-100" y="-100" width="1200" height="1200" fill="${WOOD}"/>` + C.svg, [0, 100, 600, 525], i * 400, 800, 400, 350, lab); });
    { const C = joroCeiling(0, { x: 600, y: 330, k: 60, owner: null }); g += tile(`<rect x="-100" y="-100" width="1400" height="1200" fill="${WOOD}"/>` + C.svg, [0, 0, 1200, 760], 0, 1150, 553, 350, "k 60"); }
    { const L = demoLeg([40, 150], 130, 1, "rest"); g += tile(`<rect x="0" y="0" width="1500" height="1500" fill="${WOOD}"/>` + L.svg, [0, 0, 700, 380], 553, 1150, 647, 350, "k 130 x 0.92: rings, edge line (out), knee 1"); }
    jobs.push(["joro-legs-fix.jpg", 1200, 1500, `<svg x="0" y="0" width="1200" height="1500" viewBox="0 -600 1200 2100" preserveAspectRatio="none">${g.replace('height="1500" fill', 'y="-600" height="2100" fill')}</svg>`.replace("<svg x", "<svg x")]); }
  if (on("ceiling")) { resetIds(); let g = `<rect width="1200" height="1422" fill="#000"/>`;
    [[0, 300], [0.5, 300], [1, 300]].forEach(([op, cx], i) => { const C = joroCeiling(1.7, { faceAt: [540, 740], k: 100, open: op, cordX: cx, owner: null });
      g += tile(planks() + C.back + C.body + cord(cx, 1500) + C.front + C.face, [0, 0, W, H], i * 400, 0, 400, 711, `F2-2 k 100 face y 740 open ${op}`); });
    { const C = joroCeiling(1.7, { faceAt: [540, 740], k: 100, cordX: 540, owner: null }); g += tile(planks() + C.back + C.body + cord(540, 1500) + C.front + C.face, [0, 0, W, H], 0, 711, 400, 711, `cord at 540: moved ${Math.round(C.shift)} px (gap ${C.cordGap.toFixed(2)} hh)`); }
    { const C = joroCeiling(1.7, { x: 540, y: 560, k: 60, cordX: 300, owner: null }); g += tile(planks() + C.back + C.body + cord(300, 1300) + C.front + C.face, [0, 0, W, H], 400, 711, 400, 711, "k 60"); }
    { const C = joroCeiling(1.7, { faceAt: [540, 740], k: 100, cordX: 300, owner: null }); g += tile(planks() + C.back + C.body + cord(300, 1500) + C.front + C.face, [340, 520, 400, 711], 800, 711, 400, 711, "k 100, 1:1: lobes, chin, eyes, hair"); }
    jobs.push(["joro-ceiling-fix.jpg", 1200, 1422, g]); }
  if (on("shadow")) { resetIds(); let g = `<rect width="1200" height="1150" fill="#000"/>`;
    for (let i = 0; i < 6; i++) { const t = 0.3 + i * 14 * F / 5 + (i === 5 ? 0.5 : 0); g += tile(SCENES.cliff.draw(t), [0, 200, 1080, 1000], i * 200, 0, 200, 300, `cliff open ${(i / 5).toFixed(1)}`); }
    for (let i = 0; i < 6; i++) { const t = 0.3 + i * 20 * F / 5 + (i === 5 ? 0.5 : 0); g += tile(SCENES.tatami.draw(t), [40, 830, 1040, 1100], i * 200, 300, 200, 212, `tatami open ${(i / 5).toFixed(1)}`); }
    g += tile(SCENES.cliff.draw(2.2), [0, 240, 1080, 860], 0, 512, 600, 638, "cliff, flexing (t 2.2): 652 px high"); g += tile(SCENES.tatami.draw(2.2), [40, 830, 1040, 1030], 600, 512, 600, 638, "tatami (t 2.2): HER shadow, 8 legs");
    jobs.push(["joro-shadow-fix.jpg", 1200, 1150, g]); }
  if (on("legtip")) { resetIds(); let g = `<rect width="1200" height="1100" fill="#000"/>`;
    [0, 2, 5, 9, 14, 19, 23, 27, 31, 36, 42, 50].forEach((f, i) => { g += tile(SCENES.legtip.draw(0.1 + f * F + 0.001), [0, 760, 1080, 600], (i % 4) * 300, Math.floor(i / 4) * 167, 300, 167, `k 120  f ${f}`); });
    g += tile(SCENES.legtip.draw(0.1 + 9 * F), [60, 800, 720, 720], 0, 500, 600, 600, "hold (f 9), k 120: arch 335 px") + tile(SCENES.legtip.draw(0.1 + 22 * F), [280, 800, 720, 720], 600, 500, 600, 600, "f 22: the wake behind the tarsus");
    jobs.push(["joro-legtip-fix.jpg", 1200, 1100, g]); }
  return jobs;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2), oi = a.indexOf("--out"), OUT = oi >= 0 ? a[oi + 1] : "/mnt/project-files/videos/folklore-legend/jorogumo/sheets", want = a.filter((x, i) => !x.startsWith("--") && (oi < 0 || i !== oi + 1));
  mkdirSync(OUT, { recursive: true });
  const require = createRequire(import.meta.url);
  let chromium; try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("/opt/node-tools/node_modules/playwright")); }
  const browser = await chromium.launch();
  for (const [file, w, h, g] of sheets(want)) {
    const pg = await browser.newPage({ viewport: { width: w, height: h } });
    await pg.setContent(`<body style="margin:0;background:#000"><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${g}</svg></body>`);
    writeFileSync(`${OUT}/${file}`, await pg.screenshot({ type: "jpeg", quality: 88 })); await pg.close();
    console.log("wrote", `${OUT}/${file}`, `${w}x${h}`);
  }
  await browser.close();
}
