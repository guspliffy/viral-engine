// El Silbón proof (K1, 11 Dec 2026): the scenes of the two proof boards (storyboards/series/legend/silbon/proof/creature-body.mjs and
// creature-gap.mjs import them, with a TIMELINE for the gates) and the sheets.
//   node tools/svg2d/lib/folklore/cast/silbon-proof.mjs [lineup|faces|hands|views|<move> ...] [--out <dir>]
//   -> <dir>/creature-<name>.jpg, long edge <= 1200 (default dir: /mnt/project-files/videos/folklore-legend/silbon/sheets)
//   node tools/svg2d/lib/folklore/cast/silbon-proof.mjs fix [--out <dir>]   -> <dir>/fix-creature.jpg: the moves the fix pass of 11 Dec changed,
//   one 12 fps strip each, 10 cells a row (FIX below); their board for the checks: storyboards/series/legend/silbon/proof/creature-fix.mjs
// Stand-ins (a rope, a door leaf, a wall with its gap, a plate, a flame, a shoulder dot) are plain shapes: the sets are not K1's.
import { createRequire } from "node:module";
import { writeFileSync, mkdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
import * as S from "./silbon.mjs";
import { drawStock, resetIds } from "../stock/stock.mjs";
import { preset } from "../stock/presets.mjs";

export const W = 1080, H = 1920, FPS = 30, FLOOR = 1700;
const NIGHT = "#2a2450", GROUND = "#3a3160", WALL = "#6d4a5c", WALLS = "#523748", THATCH = "#8a6a34", GREY = "#cfc8dc";
const txt = (s, x, y, sz = 30) => `<text x="${x}" y="${y}" font-family="Georgia, serif" font-size="${sz}" fill="${GREY}">${s}</text>`;
const bg = (floor = FLOOR) => `<rect width="${W}" height="${H}" fill="${NIGHT}"/><rect y="${floor}" width="${W}" height="${H - floor}" fill="${GROUND}"/>`;
const dot = (p, c = "#f2a93b", r = 7) => `<circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="none" stroke="${c}" stroke-width="3"/>`;
const child = preset("girl-llano", { owner: "girl" }), elder = preset("abuela-shawl", { owner: "gran" });

// ---- body scenes: { id, dur, draw(t) -> svg, crop: [x, y, w, h] for the motion sheet, n frames }
const ROPE = [[850, 1130], [1065, 1420]], ropeAt = [1017, 1355];
const eaveAt = { x: 60, y: FLOOR, k: 92 };
const rope = `<path d="M${ROPE[0]} L${ROPE[1]}" stroke="#d8b565" stroke-width="9" stroke-linecap="round"/>`;
const CRACK = [560, 900], GAPAT = { x: 400, y: 640, k: 100 }, GFLOOR = 640 + 620;
const wall = (lift = 0) => `<rect x="0" y="${GAPAT.y}" width="${W}" height="${GFLOOR - GAPAT.y}" fill="${WALL}"/><rect x="0" y="${GAPAT.y}" width="${W}" height="14" fill="${WALLS}"/>`
  + `<rect x="0" y="${GAPAT.y - 100 - 330 - lift}" width="${W}" height="330" fill="${THATCH}"/><rect x="0" y="${GAPAT.y - 100}" width="${GAPAT.x - 175}" height="100" fill="${WALL}"/><rect x="${GAPAT.x + 175}" y="${GAPAT.y - 100}" width="${W}" height="100" fill="${WALL}"/>`
  + `<rect y="${GFLOOR}" width="${W}" height="${H - GFLOOR}" fill="${GROUND}"/>`;
const gapScene = (t, s, extra = "", mid = "", lift = 0) => { const D = S.draw(s, GAPAT); return `<rect width="${W}" height="${H}" fill="#191533"/>` + D.back + wall(lift) + extra + mid + D.front; };
const SACKAT = [620, GFLOOR + 40], ROW = (i) => [760 + i * 16 + 60, GFLOOR + 70], PLATE = [700, GFLOOR + 60], FLAME = [900, 900];
const plate = `<ellipse cx="${PLATE[0]}" cy="${PLATE[1]}" rx="45" ry="13" fill="#aeb7c4" stroke="#737d8e" stroke-width="5"/>`;
const VIEWS = [[0, 0], [35, 0], [90, 0], [-35, 0], [180, 0], [150, -25]];

export const SCENES = {
  views: { dur: 2, n: 1, crop: [0, 0, W, H], draw: (t) => bg(900).replace(`height="${H - 900}"`, `height="60"`) + `<rect y="1830" width="${W}" height="90" fill="${GROUND}"/>` + VIEWS.map(([yaw, elev], i) => {
    const x = 190 + (i % 3) * 350, y = 900 + Math.floor(i / 3) * 930, D = S.draw(S.stand(t + i * 0.3, { yaw, face: i === 1 ? "stare" : "shadow" }), { x, y, k: 68 }, { owner: "silbon" + i, elev: elev || undefined });
    return D.svg + txt(`yaw ${yaw}${elev ? " elev " + elev : ""}`, x - 80, y + 40, 24); }).join("") },
  lineup: { dur: 2, n: 1, crop: [0, 0, W, H], draw: (t) => {
    const k = 128, D = S.draw(S.stand(t, { yaw: -35 }), { x: 330, y: FLOOR, k }), far = S.draw(S.farWalk(t, {}), { x: 930, y: 560, k: 24 }, { owner: "far" });
    return bg() + far.svg + txt("far silhouette k 24 (300 px)", 760, 610, 22) + D.svg + drawStock(child, {}, { x: 690, y: FLOOR, k, yaw: -20 }) + drawStock(elder, {}, { x: 900, y: FLOOR, k, yaw: -20 })
      + `<path d="M40,${FLOOR - 12 * k} h1000 M40,${FLOOR - 5 * k} h1000" stroke="${GREY}" stroke-width="2" stroke-dasharray="8 8" opacity="0.5"/>` + txt("12.0 hh", 44, FLOOR - 12 * k - 8, 22) + txt("5.0 hh", 44, FLOOR - 5 * k - 8, 22); } },
  eaveBend: { dur: 1.6, n: 8, crop: [0, 900, W, 880], draw: (t) => { const D = S.draw(S.eaveBend(t, { ropeAt, lower: Math.max(0, Math.min(1, (t - 1) / 0.4)), note: S.notePulse(t, [0.2, 0.7]) }), eaveAt); return bg() + `<path d="M0,${FLOOR - 7.2 * 92} H${W}" stroke="${THATCH}" stroke-width="16"/>` + D.back + rope + D.front; } },
  eaveBend30: { dur: 1.6, n: 8, crop: [0, 900, W, 880], draw: (t) => { const D = S.draw(S.eaveBend(t, { yaw: 30, ropeAt: [849, 1345], lower: Math.max(0, Math.min(1, (t - 1) / 0.4)), note: S.notePulse(t, [0.2, 0.7]) }), { x: 380, y: FLOOR, k: 92 }); return bg() + `<path d="M0,${FLOOR - 7.2 * 92} H${W}" stroke="${THATCH}" stroke-width="16"/>` + D.back + `<path d="M790,1130 L880,1460" stroke="#d8b565" stroke-width="9" stroke-linecap="round"/>` + D.front; } },
  // rise as shot 4 sees it (P-LOW: from low behind, yaw 150): in the last 10 f the head + hat turn 70 deg over the near shoulder toward the lens
  rise: { dur: 1.3, n: 10, crop: [0, 100, W, 1700], draw: (t) => { const o = { ropeAt: [1000, 1500], yaw: 150, turn: 70 }, s = t < 1.2 ? S.rise(t, o) : S.blend(S.rise(1.2, o), S.stand(t - 1.2, { yaw: 150, face: "stare", headYaw: -70, nod: 9 }), (t - 1.2) / 0.1), D = S.draw({ ...s, st: { ...s.st, rim: { col: "#cfe0f5", side: 1 } } }, { x: 520, y: FLOOR + 60, k: 128 }, { elev: -25 }); return bg(1900) + `<circle cx="560" cy="330" r="250" fill="#cfe0c8"/>` + D.svg; } },
  stare: { dur: 1.4, n: 8, crop: [0, 100, W, 1700], draw: (t) => { const s = S.stand(t, { yaw: 150, face: "stare", headYaw: -70, nod: 9, rattleAt: [0.5, 0.8, 1.1] }), D = S.draw({ ...s, st: { ...s.st, rim: { col: "#cfe0f5", side: 1 } } }, { x: 520, y: FLOOR + 60, k: 128 }, { elev: -25 }); return bg(1900) + `<circle cx="560" cy="330" r="250" fill="#cfe0c8"/>` + D.svg; } },
  swipe: { dur: 1.2, n: 10, crop: [0, 100, W, 1700], draw: (t) => { const at = { x: 170, y: FLOOR, k: 128 }, tg = [1000, FLOOR - 5.3 * 128], D = S.draw(S.swipe(t, { target: tg }), at), tip = S.draw(S.swipe(8 / 30, { target: tg }), at, { silent: true }).hands.near.tip, her = [tip[0] + 0.5 * 128, tip[1] + 0.3 * 128]; return bg() + D.svg + dot(her, "#f2a93b", 0.5 * 128) + txt("her head (5.0 hh), 0.5 hh past the grab", her[0] - 330, her[1] + 110, 22); } },
  farWalk: { dur: 2.7, n: 10, crop: [0, 540, 1080, 1220], draw: (t) => bg(900) + S.draw(S.farWalk(t, {}), { x: 260, y: 900, k: 24 }).svg + S.draw(S.farWalk(t, { sil: null }), { x: 60, y: 1700, k: 56 }, { owner: "walker" }).svg },
  crack: { dur: 2.0, n: 12, crop: [300, 640, 520, 520], draw: (t) => { const R = S.crackFingers(t, { at: CRACK, k: 150, slap: 1.4 }); return `<rect width="${W}" height="${H}" fill="#57364a"/><rect x="${CRACK[0]}" y="0" width="30" height="${H}" fill="#191533"/>` + R.svg + `<rect x="${CRACK[0] - 420 + R.shake}" y="200" width="420" height="1400" fill="#2f7f7a" stroke="#1a1328" stroke-width="6"/><rect x="${CRACK[0] + 150}" y="1010" width="300" height="44" fill="#6a4a3a" stroke="#1a1328" stroke-width="5"/>` + R.wisps; } },
  gapArm: { dur: 2.0, n: 12, crop: [0, 200, W, 1200], draw: (t) => { const s = S.gapArm(t, { at: GAPAT, floor: SACKAT, target: [560, GFLOOR - 150] }); return gapScene(t, s, (s.sack ?? "") + (s.dust ?? "")); } },
  untie: { dur: 0.9, n: 8, crop: [200, 500, 800, 900], draw: (t) => { const sk0 = S.sack({ x: SACKAT[0], y: SACKAT[1], k: 100 }), s = S.untie(t, { at: GAPAT, bowAt: sk0.bowEnd, from: [560, GFLOOR - 150] }), sk = S.sack({ x: SACKAT[0], y: SACKAT[1], k: 100, bow: s.pulled }); return gapScene(t, s, sk.svg); } },
  layBone: { dur: 2.0, n: 12, crop: [200, 500, 800, 900], draw: (t) => { const i = Math.min(2, Math.floor(t / (20 / 30))), tt = t - i * 20 / 30, sk = S.sack({ x: SACKAT[0], y: SACKAT[1], k: 100, open: 1 }), to = (j) => [ROW(j * 2)[0], ROW(0)[1] - 30], kinds = ["long", "mid", "rib"];
    const o = (j) => ({ at: GAPAT, from: sk.lip, to: to(j), kind: kinds[j] }), s = S.layBone(tt, i, { ...o(i), prev: i ? S.layBone(1, i - 1, o(i - 1)).release : null }); let laid = ""; for (let j = 0; j < i; j++) laid += S.laidBone(kinds[j], to(j), 100);
    return gapScene(t, s, sk.back + laid + s.bone.svg + sk.front + s.dust); } },
  sweep: { dur: 1.6, n: 8, crop: [200, 400, 880, 900], draw: (t) => { const s = S.sweep(t, { at: GAPAT, from: [600, 1080], to: [1020, 960], flameAt: FLAME }), fl = s.flame; return gapScene(t, s, `<rect x="${FLAME[0] - 14}" y="${FLAME[1] + 30}" width="28" height="120" fill="#efe6d0"/>` + (fl.out ? fl.wisp : `<path d="M0,30 q-16,-30 0,-70 q16,40 0,70" fill="#f2a93b" transform="translate(${FLAME[0]} ${FLAME[1]}) rotate(${fl.lean} 0 30)"/>`)); } },
  hover: { dur: 2.0, n: 8, crop: [200, 400, 800, 900], draw: (t) => { const over = [620 + 60 * t, 1040]; return gapScene(t, S.hover(t, { at: GAPAT, over, blinkAt: [1.0] }), `<ellipse cx="${over[0]}" cy="${over[1] + 90}" rx="150" ry="90" fill="#6fa39b"/>`); } },
  holdOver: { dur: 2.0, n: 8, crop: [200, 400, 800, 950], draw: (t) => { const s = S.holdOver(t, { at: GAPAT, plateAt: PLATE }); return gapScene(t, s, plate + s.bone.svg); } },
  setGently: { dur: 3.5, n: 12, crop: [200, 400, 800, 950], draw: (t) => { const s = S.setGently(t, { at: GAPAT, plateAt: PLATE, side: 1, lay: { rot: 0, fore: 0.9 } }); return gapScene(t, s, plate + s.bone.svg); } },
  gapBend: { dur: 1.7, n: 12, crop: [60, 330, 760, 860], draw: (t) => { const sh = [700, 1100], s = S.gapBend(t, { at: GAPAT, shoulderAt: sh, note: S.notePulse(t, [1.4]) }); return gapScene(t, s, `<ellipse cx="${sh[0] + 60}" cy="${sh[1] + 60}" rx="110" ry="60" fill="#2b2f6b"/>`, "", s.thatch * 100); } },
};
// ---- the fix pass (11 Dec): the changed moves, called the way a slice calls them now
const ropeP = (v) => [ROPE[0][0] + (ROPE[1][0] - ROPE[0][0]) * v, ROPE[0][1] + (ROPE[1][1] - ROPE[0][1]) * v], sm = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
const BONES3 = (() => { const sk = S.sack({ x: SACKAT[0], y: SACKAT[1], k: 100, open: 1 }), kinds = ["long", "mid", "rib"]; return { sk, list: kinds.map((kind, j) => ({ i: j, clack: 0.9 + j * 0.8, from: sk.lip, to: [ROW(j * 2)[0] - 70, ROW(0)[1] - 30], kind })), kinds }; })();
const sweepO = { at: GAPAT, from: [600, 1080], to: [1020, 960], flameAt: FLAME };
Object.assign(SCENES, {
  // F4: the fingers hooked over the rope at o.tip, the point slides 0.45 hh down the rope from 0.3 s (the slice moves it)
  eaveTip: { dur: 1.4, n: 8, crop: [560, 1080, 520, 460], draw: (t) => { const tip = ropeP(0.42 + 0.115 * sm((t - 0.3) / 1.0)), D = S.draw(S.eaveBend(t, { tip, note: S.notePulse(t, [0.2, 0.7]) }), eaveAt); return bg() + `<path d="M0,${FLOOR - 7.2 * 92} H${W}" stroke="${THATCH}" stroke-width="16"/>` + D.back + rope + D.front; } },
  // F5: the whistle mouth at the S02 size (k 214, profile), strength 0.5 + 0.5 * note by default
  whistle: { dur: 0.8, n: 8, crop: [330, 560, 420, 380], draw: (t) => { const s = S.eaveBend(t, { tip: [1500, 1200], note: S.notePulse(t, [0.1, 0.45]) }), D = S.draw(s, S.atForHead(s, 214, [540, 760], 90)); return bg(1900) + D.svg; } },
  // F2 F3: the rise at the film's size (shot 4: k 99, from low behind)
  riseFilm: { dur: 1.3, n: 10, crop: [100, 500, 900, 1300], draw: (t) => { const o = { yaw: 150, turn: 70 }, s = t < 1.2 ? S.rise(t, o) : S.blend(S.rise(1.2, o), S.stand(t - 1.2, { yaw: 150, face: "stare", headYaw: -70, nod: 9 }), (t - 1.2) / 0.1), D = S.draw({ ...s, st: { ...s.st, rim: { col: "#cfe0f5", side: 1 } } }, { x: 600, y: FLOOR, k: 99 }, { elev: -25 }); return bg() + `<circle cx="560" cy="700" r="200" fill="#cfe0c8"/>` + D.svg; } },
  // F1: three bones as one move (S.layBones), a clack every 24 f; then the hand comes from the sweep into the hover (o.fromPose)
  layBones: { dur: 3.0, n: 16, crop: [200, 500, 800, 900], draw: (t) => { const s = S.layBones(t, BONES3.list, { at: GAPAT, rest: [600, 1160] }); let laid = ""; BONES3.list.forEach((b, j) => { if (j < s.laid) laid += S.laidBone(b.kind, b.to, 100); }); return gapScene(t, s, BONES3.sk.back + laid + (s.bone.done ? "" : s.bone.svg) + BONES3.sk.front + s.dust); } },
  sweepHover: { dur: 2.6, n: 8, crop: [200, 400, 880, 900], draw: (t) => { const sw = S.sweep(t, sweepO), over = [700, 1040], s = t < sw.dur ? sw : S.hover(t - sw.dur, { at: GAPAT, over, fromPose: S.sweep(sw.dur, sweepO) }), fl = S.sweep(t, sweepO).flame;
    return gapScene(t, s, `<rect x="${FLAME[0] - 14}" y="${FLAME[1] + 30}" width="28" height="120" fill="#efe6d0"/>` + (fl.out ? fl.wisp : `<path d="M0,30 q-16,-30 0,-70 q16,40 0,70" fill="#f2a93b" transform="translate(${FLAME[0]} ${FLAME[1]}) rotate(${fl.lean})"/>`) + `<ellipse cx="${over[0]}" cy="${over[1] + 90}" rx="150" ry="90" fill="#6fa39b"/>`); } },
});
// one strip per changed move: [scene, t0, frames at 12 fps, label]
export const FIX = [["eaveTip", 0.25, 10, "F4 eaveBend o.tip: hooked on the rope, slides"], ["whistle", 0, 10, "F5 whistle, k 214: purse grows on the note"], ["riseFilm", 0, 20, "F2 F3 rise (shot 4, k 99)"],
  ["untie", 0, 10, "F1 untie: fingers close over 12 f"], ["layBones", 0.2, 30, "F1 layBones: lets go at the touch, back to the sack"], ["sweepHover", 1.2, 10, "F1 sweep -> hover (o.fromPose)"], ["setGently", 2.7, 10, "F1 setGently: fingers 6 f each"], ["gapBend", 0, 20, "F1 F2 gapBend"]];
export const FIXB = ["eaveTip", "whistle", "riseFilm", "gapArm", "untie", "layBones", "sweepHover", "holdOver", "setGently", "gapBend"];
export const BODY = ["views", "lineup", "eaveBend", "eaveBend30", "rise", "stare", "swipe", "farWalk", "crack"], GAP = ["gapArm", "untie", "layBone", "sweep", "hover", "holdOver", "setGently", "gapBend"];
// a board = scenes back to back
export function board(ids) {
  const TIMELINE = []; let t0 = 0;
  for (const id of ids) { TIMELINE.push({ id, at: t0, end: +(t0 + SCENES[id].dur).toFixed(3) }); t0 = +(t0 + SCENES[id].dur).toFixed(3); }
  const draw = (t) => { const sh = TIMELINE.find((x) => t < x.end) ?? TIMELINE.at(-1); resetIds(); return SCENES[sh.id].draw(Math.max(0, t - sh.at)); };
  return { W, H, FPS, HEAD: "", TIMELINE, DUR: t0, draw, SUBS: { on: false } };
}

// ---- sheets
function sheets(want) {
  const jobs = [], all = !want.length || (want.length === 1 && want[0] === "all");
  const frame = (id, t, [cx, cy, cw, ch], x, y, w, h, lab) => { resetIds(); const g = SCENES[id].draw(t).replace(/id="([a-z]+\d+)"/g, `id="$1_${jobs.length}_${x}_${y}"`).replace(/url\(#([a-z]+\d+)\)/g, `url(#$1_${jobs.length}_${x}_${y})`); return `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${cx} ${cy} ${cw} ${ch}">${g}</svg>` + (lab ? `<text x="${x + 8}" y="${y + 22}" font-family="Georgia, serif" font-size="${w < 200 ? 13 : 18}" fill="${GREY}">${lab}</text>` : ""); };
  for (const id of Object.keys(SCENES)) {
    if (!all && !want.includes(id)) continue;
    const sc = SCENES[id], [, , cw, ch] = sc.crop, cols = sc.n === 1 ? 1 : sc.n > 8 ? 6 : 4, rows = Math.ceil(sc.n / cols), cellW = Math.floor(Math.min(1200 / cols, 1200 / rows * cw / ch)), cellH = Math.floor(cellW * ch / cw);
    let g = ""; for (let i = 0; i < sc.n; i++) { const t = sc.n === 1 ? 0.5 : (sc.dur - 0.04) * i / (sc.n - 1); g += frame(id, t, sc.crop, (i % cols) * cellW, Math.floor(i / cols) * cellH, cellW, cellH, sc.n === 1 ? "" : `${id} f ${Math.round(t * 30)}`); }
    jobs.push([`creature-${id === "views" || id === "lineup" ? id : "move-" + id}.jpg`, cols * cellW, rows * cellH, g]);
  }
  if (want.includes("fix")) {   // ONE sheet: every changed move as 12 fps strips, 8 cells a row
    const cols = 10, cw = 120, ch = 100, rows = FIX.reduce((a, [, , nf]) => a + Math.ceil(nf / cols), 0); let g = `<rect width="${cols * cw}" height="${rows * ch}" fill="${NIGHT}"/>`, r = 0;
    for (const [id, t0, nf, lab] of FIX) { const [cx, cy, w0, h0] = SCENES[id].crop, sc = Math.min(cw / w0, ch / h0), vw = cw / sc, vh = ch / sc, vx = cx + (w0 - vw) / 2, vy = cy + (h0 - vh) / 2;
      for (let i = 0; i < nf; i++) g += frame(id, Math.min(SCENES[id].dur - 0.01, t0 + i / 12), [vx, vy, vw, vh], (i % cols) * cw, (r + Math.floor(i / cols)) * ch, cw, ch, i ? "" : lab);
      r += Math.ceil(nf / cols); }
    jobs.push(["fix-creature.jpg", cols * cw, rows * ch, g]);
  }
  if (all || want.includes("faces")) {   // phone size: k 150 (glint 16 px, lip ring 30 px)
    const Wc = 400, Hc = 400, cells = [["shadow", {}], ["whistle", {}], ["whistle note (ring 0.17)", { face: "whistle", note: 1 }], ["stare", {}], ["count", {}], ["gapFace", {}], ["blink f 2", { face: "shadow", blink: 1 }], ["whistle yaw 90", { face: "whistle", yaw: 90 }], ["stare yaw 35", { face: "stare", yaw: 35 }]];
    let g = `<rect width="1200" height="${3 * Hc}" fill="${NIGHT}"/>`;
    cells.forEach(([name, o], i) => { resetIds(); const x = (i % 3) * Wc, y = Math.floor(i / 3) * Hc, s = S.stand(0.4, { yaw: o.yaw ?? 0, face: o.face ?? name, note: o.note, blink: o.blink }), D = S.draw(s, S.atForHead(s, 150, [x + Wc / 2, y + 255], o.yaw ?? 0), { silent: true });
      g += `<svg x="${x}" y="${y}" width="${Wc}" height="${Hc}" viewBox="${x} ${y} ${Wc} ${Hc}">${D.svg.replace(/id="([a-z]+\d+)"/g, `id="$1_f${i}"`).replace(/url\(#([a-z]+\d+)\)/g, `url(#$1_f${i})`)}</svg>` + txt(`${name}  k 150`, x + 10, y + 28, 20); });
    jobs.push(["creature-faces.jpg", 1200, 3 * Hc, g]);
  }
  if (all || want.includes("hands")) {   // every finger pose at k 150 (hand 225 px), 3 fingers + thumb; loops as strips
    const Wc = 240, Hc = 300; let g = `<rect width="1200" height="${4 * Hc}" fill="${NIGHT}"/>`;
    const cellH = (i, j, name, o) => { resetIds(); const x = i * Wc, y = j * Hc, fp0 = S.fingerPose(o.fingers, o.t ?? 0), Hh = S.hand({ wrist: [x + Wc / 2 - (o.dx ?? 0), y + 50], dir: 90 - 32 * (fp0.pin ?? 0), k: 150, silent: true, ...o }); g += `<path d="M${x + Wc / 2 - (o.dx ?? 0)},${y} V${y + 52}" stroke="#a7a0b6" stroke-width="19"/>` + Hh.svg.replace(/id="([a-z]+\d+)"/g, `id="$1_h${i}_${j}"`) + (o.bone ? S.bone("mid", Hh.pinch[0], Hh.pinch[1] + 0.86 * 0.45 * 150, 90, 150) : "") + txt(name, x + 8, y + Hc - 12, 18); };
    S.FINGERS.forEach((nm, i) => cellH(i, 0, nm + (nm === "pinch" ? " (thumb + index)" : ""), { fingers: nm, t: 0.2, dx: nm === "pinch" ? 20 : 0, bone: nm === "pinch" }));
    for (let i = 0; i < 5; i++) cellH(i, 1, `creep f ${i * 4}`, { fingers: S.fingerPose("creep", i * 4 / 30), dx: 30 });
    for (let i = 0; i < 5; i++) cellH(i, 2, `hover f ${i * 5}`, { fingers: S.fingerPose("hover", i * 5 / 30) });
    for (let i = 0; i < 5; i++) cellH(i, 3, i < 4 ? `pinch opens ${i}` : "hang, thumb left", i < 4 ? { fingers: S.mixPose("pinch", "hover", [i > 1 ? 1 : 0, i > 2 ? 1 : 0, i > 2 ? 1 : 0, i > 0 ? 1 : 0]), dx: i ? 0 : 80 } : { fingers: "hang", thumb: -1 });
    jobs.push(["creature-hands.jpg", 1200, 4 * Hc, g]);
  }
  if (all || want.includes("props")) {
    resetIds(); let g = `<rect width="1200" height="600" fill="${NIGHT}"/><rect y="470" width="1200" height="130" fill="${GROUND}"/>`;
    g += S.sack({ x: 170, y: 480, k: 120 }).svg + S.sack({ x: 470, y: 480, k: 120, open: 1 }).svg; let x = 660;
    for (const [kind, len] of Object.entries(S.boneKinds)) { g += S.bone(kind, x, 470 - len * 60, 90, 120) + txt(kind, x - 24, 520, 18); x += 100; }
    for (let i = 0; i < 12; i++) g += S.bone(["long", "mid", "rib", "short", "long", "knuckle"][i % 6], 700 + i * 0.16 * 120 * 2, 150, 90, 100);
    jobs.push(["creature-props.jpg", 1200, 600, g]);
  }
  return jobs;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2), oi = a.indexOf("--out"), OUT = oi >= 0 ? a[oi + 1] : "/mnt/project-files/videos/folklore-legend/silbon/sheets", want = a.filter((x, i) => !x.startsWith("--") && (oi < 0 || i !== oi + 1));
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
