// Jersey Devil K5 proof: the set parts (hearth state machine, door hardware) + the 4 shelf props, over a TIMELINE, through the rawhead-room.
//   node storyboards/series/legend/jersey-devil/proof/parts.mjs [--out <dir>]   -> <dir>/set-parts.jpg (1200 px wide, 3 rows x 6 cells) + prints the anchors and the light value per sample
//   exports TIMELINE (the two part timelines, seconds), drawHearth(t), drawDoor(t) -> a full 1080 x 1920 frame body, for any board.
// Cells: row 1 hearth from the low hearth view (fire + soot snow, embers + ceiling dust, flare, ash burst, wet column, wet wisps); row 2 door view (bar in, half, out, bow, shoe still + gap dark, gap lit);
//        row 3 (shoe slip, swing, off, jd-horseshoe + jd-hammer in a ghost hand, jd-logs, jd-bucket tipped 110 deg pouring, two ghost hands).
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import * as RS from "../../../../../tools/svg2d/lib/legend-rawhead-sets.mjs";
import * as RF from "../../../../../tools/svg2d/lib/legend-rawhead-furniture.mjs";
import * as RF2 from "../../../../../tools/svg2d/lib/legend-rawhead-furniture2.mjs";
import { LK, pools } from "../../../../../tools/svg2d/lib/legend-rawhead-look.mjs";
import { hearth } from "../../../../../tools/svg2d/lib/folklore/sets/parts/hearth.mjs";
import { doorHardware } from "../../../../../tools/svg2d/lib/folklore/sets/parts/door.mjs";
import { prop } from "../../../../../tools/svg2d/lib/folklore/props/index.mjs";

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
// ---- TIMELINE (seconds). hearth: [t0, t1, state, opts]; u = t - t0. door: [t0, t1, fn(u) -> options]
export const TIMELINE = {
  hearth: [
    [0, 1.5, "fire", { level: 0.45, soot: 0.8 }], [1.5, 2.4, "fire", { level: 0.8, sparks: 1 }], [2.4, 4.0, "embers", { level: 0.25, dust: [[430, 190], [410, 230]], dustAmt: 1 }],
    [4.0, 5.2, "fire", { level: 0.85 }], [5.2, 6.2, "flare", { sparks: 1 }], [6.2, 7.0, "embers", { level: 0.3 }], [7.0, 7.6, "ashBurst", {}], [7.6, 12, "wet", { dust: [[430, 190]], dustAmt: 0.6 }],
  ],
  door: [
    [0, 1, () => ({ bar: 0 })], [1, 1.3, (u) => ({ bar: 0, jump: 3 * Math.sin(Math.PI * clamp(u / 0.3)) })], [2, 3, (u) => ({ bar: 0, bow: 0.05 * Math.sin(Math.PI * clamp(u)) })],
    [3, 4.5, (u) => ({ bar: 0.5 * clamp(u / 1.5) })], [4.5, 5.5, (u) => ({ bar: 0.5 + 0.5 * clamp(u) })], [5.5, 6.5, () => ({ bar: 1 })], [6.5, 7.5, (u) => ({ bar: 1 - clamp(u) })],
    [7.5, 8, (u) => ({ bar: 0, bounce: 6 * (1 - clamp(u * 2)) })], [8, 8.6, (u) => ({ shoe: { slip: clamp(u / 0.6) } })], [8.6, 10, (u) => ({ shoe: { slip: 1, swing: 14 * Math.sin(u * 6) * (1 - clamp(u / 1.4)) } })],
    [10, 11, () => ({ shoe: { off: true } })], [11, 12, (u) => ({ gapLight: clamp(u), shoe: { off: true } })],
  ],
};
const seg = (list, t) => list.find((s) => t >= s[0] && t < s[1]) ?? list[list.length - 1];
const NOW = (t) => t + 20;                               // film-clock offset only for the pools / flicker
const view = (C, yaw, pitch, F) => RS.cam({ C, yaw, pitch, F, cx: 540, cy: 960, push: null, drift: null, crack: 0, shots: [] }, 0);
const CAM_HEARTH = view([300, 210, 40], 0, -14, 1100), CAM_DOOR = view([80, 285, 100], 90, 0, 820);

function room(c, T, thr, extra) {
  RS.resetIds(); RF.resetIds(); RF2.resetIds(); LK.mood(thr);
  const r = RS.room(LK, c, T, { crack: 0, swing: 0, lip: 0.4, winEve: 0.35, winMorn: 0, seed: 1 });
  return { r, furn: RF.rug(c, {}) + RF.dresser(c, {}) + RF.stool(c, {}) + RF.beamHerbs(c, T, {}) };
}
const tail = () => LK.grade() + LK.vignette() + LK.grain(1);
export function drawHearth(t, c = CAM_HEARTH) {
  const [t0, , st, o] = seg(TIMELINE.hearth, t), { r, furn } = room(c, NOW(t), st === "wet" ? 0.9 : 0.6), h = hearth(c, st, t - t0, { T: t, ...o });
  const lt = h.light.level > 0.02 ? pools(LK, c, 3, [{ light: "fire", plan: h.light.plan, k: h.light.k * 1.6, r: h.light.r, core: h.light.core }]) : "";
  return { svg: `${LK.defs()}<rect width="1080" height="1920" fill="#0c0a0c"/>${r.back}${furn}${h.svg}${r.inside}${r.leaf}${lt}${h.over}${r.front}${tail()}`, h };
}
export function drawDoor(t, over = {}, c = CAM_DOOR) {
  const [, , fn, u] = [0, 0, null, 0], s = seg(TIMELINE.door, t), o = { ...s[2](t - s[0]), ...over }, { r, furn } = room(c, NOW(t), 0.7), d = doorHardware(c, o);
  const lt = pools(LK, c, 3, [{ light: "fire", plan: RF.FIRE_AT, k: 0.9 }]);
  return { svg: `${LK.defs()}<rect width="1080" height="1920" fill="#0c0a0c"/>${r.back}${furn}${r.inside}${r.leaf}${d.svg}${lt}${r.front}${tail()}`, d, fn, u };
}
const ghost = (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.9}" fill="#d8b8a0" opacity="0.55" stroke="#15152B" stroke-width="3"/>`;
function propCell(kind) {
  LK.mood(0.4); let s = `<rect width="1080" height="1920" fill="#6a6470"/>`;
  if (kind === "shoe+hammer") {
    const h = prop("jd-horseshoe"), m = prop("jd-hammer"), k = 24;
    s += h.draw({ x: 540, y: 650, k, rot: 0 }, { threat: 0.4 }) + ghost(540 - 4.5 * k, 650, 3.4 * k) + ghost(540 + 4.5 * k, 650, 3.4 * k);
    s += m.draw({ x: 540, y: 1330, k: 20, rot: 20 }, { threat: 0.4 }) + ghost(540, 1330, 3.2 * 20);
  } else if (kind === "logs") {
    const p = prop("jd-logs"), k = 26; s += p.draw({ x: 540, y: 600, k, rot: -8, n: 2, fan: 8 }, { threat: 0.4 }) + ghost(540, 600, 3.6 * k) + p.draw({ x: 540, y: 1300, k, rot: 55, n: 1 }, { threat: 0.4 }) + ghost(540, 1300, 3.6 * k);
  } else {
    const p = prop("jd-bucket"), k = 15, rot = 110, st = { x: 540, y: 560, k, rot, pour: 1, grip: "bail" };
    s += p.draw(st, { threat: 0.4 }) + ghost(540, 560, 3.2 * k);
    const g = p.grips ? 0 : 0;
    const a = rot * Math.PI / 180, b = [12, 38], bx = 540 + k * (b[0] * Math.cos(a) - b[1] * Math.sin(a)), by = 560 + k * (b[0] * Math.sin(a) + b[1] * Math.cos(a));
    s += ghost(Math.round(bx), Math.round(by), 3.2 * k) + p.draw({ x: 540, y: 1400, k: 15, rot: 0, grip: "bail", water: 1 }, { threat: 0.4 }) + ghost(540, 1400, 3.2 * k);
    void g;
  }
  return `${LK.defs()}${s}`;
}

if (process.argv[1] && process.argv[1].endsWith("proof/parts.mjs")) {
  const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; }, OUT = arg("--out", "/mnt/project-files/videos/folklore-legend/jersey-devil/sheets");
  const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright"), b = await chromium.launch();
  const TW = 200, TH = 356, cols = 6;
  const cells = [
    ...[1.0, 3.0, 5.7, 7.3, 8.6, 11].map((t) => ({ lab: `hearth t${t}`, f: () => { const r = drawHearth(t); console.log(`hearth t=${t} ${seg(TIMELINE.hearth, t)[2]} light ${r.h.light.level.toFixed(2)}`); return r.svg; } })),
    ...[[0.5, {}, "bar IN"], [3.5, { bar: 0.27 }, "bar half"], [5.6, { bar: 1 }, "bar OUT"], [2.5, { bar: 0, bow: 0.05 }, "bow 0.05"], [0.5, { gapLight: 0 }, "shoe still, gap dark"], [11.8, { gapLight: 1, bar: 0, shoe: { off: false } }, "gap lit 1"]]
      .map(([t, ov, lab]) => ({ lab, f: () => { const r = drawDoor(t, ov); if (lab === "bar IN") console.log("anchors", JSON.stringify(r.d.anchors, (k, v) => (typeof v === "number" ? Math.round(v * 10) / 10 : v))); return r.svg; } })),
    ...[[8.4, { shoe: { slip: 1 } }, "shoe slip 1"], [9.3, { shoe: { slip: 1, swing: 14 } }, "slip + swing 14"], [10.5, { shoe: { off: true } }, "shoe off (nail)"]].map(([t, ov, lab]) => ({ lab, f: () => drawDoor(t, ov).svg })),
    ...["shoe+hammer", "logs", "bucket"].map((k) => ({ lab: `jd-${k}`, f: () => propCell(k) })),
  ];
  const page = await b.newPage({ viewport: { width: TW, height: TH } }), imgs = [];
  for (const c of cells) {
    await page.setContent(`<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="${TW}" height="${TH}" viewBox="0 0 1080 1920">${c.f()}</svg></body>`);
    imgs.push((await page.screenshot({ type: "jpeg", quality: 88 })).toString("base64"));
  }
  const rows = Math.ceil(cells.length / cols), Wd = cols * TW, Ht = rows * (TH + 16);
  const html = cells.map((c, i) => `<img src="data:image/jpeg;base64,${imgs[i]}" style="position:absolute;left:${(i % cols) * TW}px;top:${Math.floor(i / cols) * (TH + 16)}px"><div style="position:absolute;left:${(i % cols) * TW + 3}px;top:${Math.floor(i / cols) * (TH + 16) + TH}px;font:11px sans-serif;color:#eee">${c.lab}</div>`).join("");
  const p2 = await b.newPage({ viewport: { width: Wd, height: Ht } });
  await p2.setContent(`<body style="margin:0;background:#222"><div style="position:relative;width:${Wd}px;height:${Ht}px">${html}</div></body>`);
  mkdirSync(OUT, { recursive: true }); await p2.screenshot({ path: `${OUT}/set-parts.jpg`, type: "jpeg", quality: 90 }); await b.close(); console.log(`${OUT}/set-parts.jpg ${Wd}x${Ht}`);
}
