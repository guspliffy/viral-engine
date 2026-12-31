// Jorogumo thread proof (T4, 11 Dec 2026): every mode of legend-joro-thread.mjs over its range at 12 fps, AND into the mode that follows it
// in the story; loops on a real stock child's moving ankle. The board storyboards/series/legend/jorogumo/proof/shared-thread.mjs imports it.
//   node tools/svg2d/lib/legend-joro-thread-proof.mjs [modes|seq|ankle|all] [--out <dir>]   (default dir /mnt/project-files/videos/folklore-legend/jorogumo/sheets)
//   -> thread-modes.jpg (8 modes x 6 frames at the real sizes: frame-0 wide k 3, ankle close k 5), thread-seq.jpg (the 3 chains: slack -> stump -> taut,
//      creep -> hook -> drag, taut -> snap; 6 frames each), thread-ankle.jpg (loops on the child's ankle: walk yaw 0 / 35 / 90, kneel 35 / 90, close k 200)
// The child is the stock CHILD (default slots). lieSide is not committed yet: the ankle scenes use a stock WALK (foot moving) and a stock KNEEL (the
// lowering foot moves 1.6 s), yaw overridden at drawStock (0 / 35 / 90; kneel only at 35 / 90, as ACTIONS.md says).
import { createRequire } from "node:module";
import { writeFileSync, mkdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { thread, ankleOf, loopHead, stumpLoops } from "./legend-joro-thread.mjs";
import { makeStock, drawStock, resetIds } from "./folklore/stock/stock.mjs";
import { actor, play } from "./folklore/stock/actions.mjs";

export const W = 1080, H = 1920, FPS = 12;
const NIGHT = "#171530", FLOOR = "#2a2450", GREY = "#cfc8dc", SKIN = "#e2bfa6", SKINS = "#c4987f", WOOD = "#6b4a33", WOODS = "#4d3424";
const ease = (u) => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };
const ramp = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const txt = (s, x, y, sz = 12) => `<text x="${x}" y="${y}" font-family="Georgia, serif" font-size="${sz}" fill="${GREY}">${s}</text>`;

// ---------- 1. mode scenes, 195 x 130 (the real sizes) ----------
const bgS = (w, h, floor) => `<rect width="${w}" height="${h}" fill="${NIGHT}"/>` + (floor ? `<rect y="${floor}" width="${w}" height="${h - floor}" fill="${FLOOR}"/>` : "");
const limb = (a, b, r) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), ang = Math.atan2(dy, dx) * 180 / Math.PI; return `<g transform="translate(${a[0]} ${a[1]}) rotate(${ang})"><rect x="${-r * 1.2}" y="${-r}" width="${l + r * 2.4}" height="${2 * r}" rx="${r}" fill="${SKIN}"/><rect x="${-r * 1.2}" y="${r * 0.35}" width="${l + r * 2.4}" height="${r * 0.65}" rx="${r * 0.3}" fill="${SKINS}"/></g>`; };
const stump = (c, rx, ry, h) => `<path d="M${c[0] - rx} ${c[1]}V${c[1] + h}A${rx} ${ry} 0 0 0 ${c[0] + rx} ${c[1] + h}V${c[1]}Z" fill="${WOOD}"/><ellipse cx="${c[0]}" cy="${c[1]}" rx="${rx}" ry="${ry}" fill="#8a6446" stroke="${WOODS}"/>`;
const MA = [12, 40], MB = [185, 66];
export const MODES = [
  { id: "taut", label: "taut (frame-0 wide, k 5)", dur: 2, draw: (t) => bgS(195, 130) + thread([MA, MB], "taut", t, { k: 5, threat: 1 }) },
  { id: "taut-close", label: "taut close (hh 200: ticks, shade edge, glint 60 px)", dur: 2, draw: (t) => bgS(195, 130) + thread([MA, MB], "taut", t, { k: 5, threat: 1, hh: 200 }) },
  { id: "slack", label: "slack (sag 0.14)", dur: 2, draw: (t) => bgS(195, 130) + thread([MA, MB], "slack", t, { k: 3, threat: 1 }) },
  { id: "tighten", label: "tighten 0 -> 1", dur: 2, draw: (t) => bgS(195, 130) + thread([MA, MB], "tighten", t, { k: 3, threat: 1, tight: ramp(t, 0.1, 1.8) }) },
  { id: "loops-limb", label: "loops 4 turns, wind 0 -> 1 (k 5, hh 200)", dur: 1.9, draw: (t) => { const seg = { a: [90, 82], b: [158, 82], r: 11 }, o = { k: 5, threat: 1, hh: 200, around: seg, turns: 4, wind: ramp(t, 0.2, 1.6), tight: ramp(t, 0.4, 1.9) }, th = thread([MA, loopHead(MA, seg, o)], "loops", t, o); return bgS(195, 130) + th.back + limb(seg.a, seg.b, seg.r) + th.front; } },
  { id: "loops-stump", label: "stump loops 3 turns (k 3)", dur: 1.6, draw: (t) => { const o = { k: 3, threat: 1, ...stumpLoops([112, 54], 38, 11, 62, 3), wind: ramp(t, 0.1, 1.5) }, th = thread([[10, 24], loopHead([10, 24], o.around, o)], "loops", t, o); return bgS(195, 130) + th.back + stump(o.around.c, 38, 11, 62) + th.front; } },
  { id: "creep", label: "creep + hook (k 3)", dur: 3, draw: (t) => bgS(195, 130, 96) + thread([[10, 104], [95, 112], [180, 102]], "creep", t, { k: 3, threat: 1, speed: 62, len0: 6, hook: ramp(t, 2.5, 3.0) }) },
  { id: "pluck", label: "pluck at 0.2 s", dur: 0.6, ts: [0.15, 0.2, 0.2833, 0.3667, 0.45, 0.6], draw: (t) => bgS(195, 130) + thread([MA, MB], "pluck", t, { k: 3, threat: 1, pluckAt: 0.2 }) },
  { id: "pluck2", label: "pluck at [0.1, 0.5] s", dur: 0.8, ts: [0.1, 0.2, 0.4, 0.5, 0.6, 0.8], draw: (t) => bgS(195, 130) + thread([MA, MB], "pluck", t, { k: 3, threat: 1, pluckAt: [0.1, 0.5] }) },
  { id: "snap", label: "snap at 0.3 s", dur: 1.1, ts: [0.2, 0.3, 0.3833, 0.4667, 0.6, 1.1], draw: (t) => bgS(195, 130, 118) + thread([[12, 30], [185, 56]], "snap", t, { k: 3, threat: 1, snapAt: 0.3, snapU: 0.45, floor: 118 }) },
].map((s) => ({ w: 195, h: 130, n: 6, ...s }));

// ---------- 2. the chains (540 x 340; the board shows them at x2) ----------
export const SEQ = [
  { id: "slack-stump-tighten-taut", label: "slack -> stump 3 loops -> tighten -> taut, stump pulled", dur: 4.6, draw: (t) => {
    const pull = -14 * ease(ramp(t, 3.3, 4.2)), c = [380 + pull, 200], sw = Math.sin(t * 2) * 5, from = [24 + sw, 80], base = { k: 3, threat: 1, turns: 3, ...stumpLoops(c, 38, 11, 66, 3) };
    const wind = ramp(t, 1.0, 2.2), tight = t < 2.2 ? 0 : ease(ramp(t, 2.2, 3.4));
    let th;
    if (t < 1.0) th = thread([from, loopHead(from, base.around, base)], "slack", t, { k: 3, threat: 1, sag: 40 });
    else th = thread([from, [0, 0]], "loops", t, { ...base, wind, tight, sag: 40, ...(t > 3.9 ? { pluckAt: 4.0 } : {}) });
    return bgS(540, 340, 290) + (th.back ?? th) + stump(c, 38, 11, 66) + (th.front ?? "");
  } },
  { id: "creep-hook-drag", label: "creep -> hook the sandal -> drag", dur: 5, draw: (t) => {
    const sx = 430 + 90 * ease(ramp(t, 3.4, 4.9)), pts = [[10, 266], [200, 280], [sx, 270]], sandal = `<ellipse cx="${sx + 12}" cy="272" rx="24" ry="8" fill="#a8312c"/><ellipse cx="${sx + 12}" cy="270" rx="21" ry="5" fill="#d8c9a0"/>`;
    const th = t < 3.3 ? thread(pts, "creep", t, { k: 3, threat: 1, speed: 135, len0: 8, hook: ramp(t, 2.85, 3.3) }) : thread(pts, "tighten", t, { k: 3, threat: 1, sag: 0, tight: ease(ramp(t, 3.3, 4.6)) });
    return bgS(540, 340, 250) + sandal + th;
  } },
  { id: "taut-snap", label: "taut -> snap (TWANG)", dur: 2.6, draw: (t) => bgS(540, 340, 300) + `<circle cx="500" cy="96" r="9" fill="${SKIN}"/>` + thread([[20, 60], [500, 96]], "snap", t, { k: 3, threat: 1, snapAt: 1.0, snapU: 0.5, floor: 300, pluckAt: 0.4 }) },
].map((s) => ({ w: 540, h: 340, n: 6, ...s }));

// ---------- 3. loops on the stock child's own ankle ----------
const child = makeStock("child", { owner: "kid" }), A = actor(child, { dir: 1 });
const CLIP = { walk: A.walk(7), kneel: A.kneel() };
export const ANKLE_DUR = 4.6;
// the story chain on the ankle: taut -> loops wind -> loops tighten -> pluck
function chain(t, from, ank) {
  const base = { k: ank.k > 150 ? 5 : 3.5, threat: 1, hh: ank.k, around: ank }, head = loopHead(from, ank, base);
  if (t < 0.8) return thread([from, head], "taut", t, base);
  const wind = ramp(t, 0.8, 2.0), tight = t < 2.0 ? 0.3 : 0.3 + 0.7 * ease(ramp(t, 2.0, 2.8));
  return thread([from, head], "loops", t, { ...base, wind, tight, ...(t > 2.9 ? { pluckAt: 2.9 } : {}) });
}
// one child: kind "walk" | "kneel", yaw 0 / 35 / 90, k px per head, x lane centre, y floor
export function childScene(kind, yaw, k, x, y = 1700) {
  const clip = CLIP[kind], at = (t) => { const s = play(Math.min(t, clip.dur), clip); return { s, a: { x: x + s.x * k, y, k, yaw, on: "floor" } }; };
  const ank = (t) => { const { s, a } = at(t); return ankleOf(child, s.pose, "low", a); };
  const draw = (t) => {
    const { s, a } = at(t), an = ankleOf(child, s.pose, "low", a), from = [a.x - 2.6 * k, an.ankle[1] - 3.2 * k], th = chain(t, from, an);
    return th.back + drawStock(child, s.pose, a) + th.front;
  };
  return { draw, ank, k };
}
const mkRow = (id, label, kind, yaw, k, ts, x = 540) => { const c = childScene(kind, yaw, k, x); return { id, label, w: 1080, h: 1920, n: 6, ts, draw: (t) => `<rect width="1080" height="1920" fill="${NIGHT}"/><rect y="1700" width="1080" height="220" fill="${FLOOR}"/>` + c.draw(t), focus: (t) => c.ank(t).ankle, crop: k > 150 ? [210, 170] : [195, 150] }; };
const wts = [1.9, 2.1, 2.3, 2.5, 2.7, 2.9], kts = [0.9, 1.2, 1.5, 1.8, 2.1, 2.4];
export const ANKLE = [
  mkRow("walk-yaw0", "walk yaw 0", "walk", 0, 88, wts), mkRow("walk-yaw35", "walk yaw 35", "walk", 35, 88, wts), mkRow("walk-yaw90", "walk yaw 90", "walk", 90, 88, wts),
  mkRow("kneel-yaw35", "kneel yaw 35 (foot lowers)", "kneel", 35, 88, kts), mkRow("kneel-yaw90", "kneel yaw 90", "kneel", 90, 88, kts), mkRow("close-walk35", "close k 200, walk yaw 35, thread k 5", "walk", 35, 200, wts, 300),
];

// ---------- the board (limbgate / headcheck): the chains x2, then the children's lanes ----------
const LANES = [["walk", 0, 200], ["walk", 35, 540], ["walk", 90, 880]], KL = [["kneel", 35, 300], ["kneel", 90, 780]];
const lanes = (L) => L.map(([kind, yaw, x]) => childScene(kind, yaw, 88, x));
const WALK = lanes(LANES), KNEEL = lanes(KL);
export const SHOTS = [
  ...SEQ.map((s) => ({ id: s.id, dur: s.dur, draw: (t) => `<rect width="1080" height="1920" fill="${NIGHT}"/><g transform="translate(0 500) scale(2)">${s.draw(t)}</g>` })),
  { id: "ankle-walk", dur: 4.2, draw: (t) => `<rect width="1080" height="1920" fill="${NIGHT}"/><rect y="1700" width="1080" height="220" fill="${FLOOR}"/>` + WALK.map((c) => c.draw(t)).join("") },
  { id: "ankle-kneel", dur: ANKLE_DUR, draw: (t) => `<rect width="1080" height="1920" fill="${NIGHT}"/><rect y="1700" width="1080" height="220" fill="${FLOOR}"/>` + KNEEL.map((c) => c.draw(t)).join("") },
];

// ---------- sheets ----------
function sheet(file, scenes, cell) {
  const cols = 6, cw = cell.w, ch = cell.h; let g = "", i = 0;
  scenes.forEach((sc, r) => {
    const w = sc.crop ? sc.crop[0] : sc.w, h = sc.crop ? sc.crop[1] : sc.h;
    for (let j = 0; j < sc.n; j++, i++) {
      const t = sc.ts ? sc.ts[j] : (sc.dur - 0.04) * j / (sc.n - 1), x = j * cw, y = r * ch;
      resetIds();
      let svg = sc.draw(t).replace(/id="([a-z]+\d+)"/g, `id="$1_${i}"`).replace(/url\(#([a-z]+\d+)\)/g, `url(#$1_${i})`), vb;
      if (sc.focus) { const f = sc.focus(t); vb = `${(f[0] - w * 0.55).toFixed(1)} ${(f[1] - h * 0.68).toFixed(1)} ${w} ${h}`; } else vb = `0 0 ${w} ${h}`;
      g += `<svg x="${x}" y="${y}" width="${cw}" height="${ch}" viewBox="${vb}">${svg}</svg><rect x="${x}" y="${y}" width="${cw}" height="${ch}" fill="none" stroke="#000"/>`;
      g += txt(j === 0 ? sc.label : `${Math.round(t * 12)}f`, x + 5, y + 14, 11);
    }
  });
  return [file, cols * cw, scenes.length * ch, g];
}
export function jobs(want) {
  const all = !want.length || want.includes("all"), out = [];
  if (all || want.includes("modes")) out.push(sheet("thread-modes.jpg", MODES, { w: 195, h: 130 }));
  if (all || want.includes("seq")) {
    const S = SEQ.map((s) => ({ ...s, ts: Array.from({ length: 6 }, (_, i) => s.dur * (i + 0.5) / 6 + (s.id === "taut-snap" ? 0 : 0)) }));
    S[2].ts = [0.9, 1.0, 1.1, 1.2, 1.45, 2.4]; S[0].ts = [0.6, 1.7, 2.6, 3.3, 3.9, 4.3]; S[1].ts = [1.0, 2.0, 3.0, 3.3, 3.9, 4.6];
    out.push(sheet("thread-seq.jpg", S, { w: 195, h: 123 }));
  }
  if (all || want.includes("ankle")) out.push(sheet("thread-ankle.jpg", ANKLE, { w: 195, h: 150 }));
  return out;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2), oi = a.indexOf("--out"), OUT = oi >= 0 ? a[oi + 1] : "/mnt/project-files/videos/folklore-legend/jorogumo/sheets", want = a.filter((x, i) => !x.startsWith("--") && (oi < 0 || i !== oi + 1));
  mkdirSync(OUT, { recursive: true });
  const require = createRequire(import.meta.url);
  let chromium; try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("/opt/node-tools/node_modules/playwright")); }
  const browser = await chromium.launch();
  for (const [file, w, h, g] of jobs(want)) {
    const pg = await browser.newPage({ viewport: { width: w, height: h } });
    await pg.setContent(`<body style="margin:0;background:#000"><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${g}</svg></body>`);
    writeFileSync(`${OUT}/${file}`, await pg.screenshot({ type: "jpeg", quality: 90 })); await pg.close();
    console.log("wrote", `${OUT}/${file}`, `${w}x${h}`);
  }
  await browser.close();
}
