// Jorōgumo proof (F1, 11 Dec 2026): the scenes of the three proof boards (storyboards/series/legend/jorogumo/proof/joro-woman.mjs,
// joro-faces.mjs, joro-moves.mjs import them, with a TIMELINE for the gates) and the three sheets.
//   node tools/svg2d/lib/folklore/cast/jorogumo-proof.mjs [woman|faces|moves ...] [--out <dir>]
//   -> <dir>/joro-woman-fix.jpg, joro-hold-fix.jpg, joro-faces-fix.jpg, joro-moves-fix.jpg (X3 design fix, FABLE-CHECK 6 / 9 / 10), long edge 1200 (default dir: /mnt/project-files/videos/folklore-legend/jorogumo/sheets)
// Stand-ins (water line, thread) are plain shapes: the falls and the thread are other builders' pieces. The axe and the sandal are the props lib's own (legend-joro-props.mjs).
import { createRequire } from "node:module";
import { writeFileSync, mkdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
import * as J from "./jorogumo.mjs";
import * as JP from "../../legend-joro-props.mjs";
import { resetIds } from "../stock/stock.mjs";
import { drawLayered } from "../stock/layers.mjs";
import { preset } from "../stock/presets.mjs";
import { actor } from "../stock/actions.mjs";

export const W = 1080, H = 1920, FPS = 30, FLOOR = 1700;
const NIGHT = "#2b2a55", GROUND = "#1f1e40", POOL = "#2f5f66", POOLD = "#244c54", GREY = "#cfc8dc", F30 = 1 / 30;
const txt = (s, x, y, sz = 26) => `<text x="${x}" y="${y}" font-family="Georgia, serif" font-size="${sz}" fill="${GREY}">${s}</text>`;
const bg = (floor = FLOOR, col = NIGHT) => `<rect width="${W}" height="${H}" fill="${col}"/><rect y="${floor}" width="${W}" height="${H - floor}" fill="${GROUND}"/>`;
const WHO = Object.fromEntries("ABCDEFGH".split("").map((q) => [q, J.joro({ owner: "joro" + q })]));
const girlA = preset("girl-palenight", { owner: "girl" }), girlB = preset("girl-palenight", { owner: "girlB" });
const ease = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };

// ---- stand-ins
const water = (y, bumpX = null, bulge = 0, k = 100) => {   // far water, drawn BEHIND her; the line + near water come after her
  return `<rect y="${y - 0.5 * k}" width="${W}" height="${H}" fill="${POOLD}"/>`;
};
const waterLine = (y, t, bumpX = null, bulge = 0, k = 100) => {
  let d = `M0,${y}`; const N = 54;
  for (let i = 1; i <= N; i++) { const x = (i / N) * W, rip = 2.2 * Math.sin(x / 37 + t * 5.1) + 1.4 * Math.sin(x / 13 - t * 7.3), b = bumpX == null ? 0 : -bulge * 0.34 * k * Math.exp(-(((x - bumpX) / (1.1 * k)) ** 2)); d += ` L${x.toFixed(1)},${(y + rip + b).toFixed(1)}`; }
  return `<path d="${d} L${W},${H} L0,${H} Z" fill="${POOL}"/><path d="${d}" fill="none" stroke="#a9d6c8" stroke-width="3"/>`;
};
const axe = (p, t = 0) => (p ? JP.prop("axe", p.mid[0], p.mid[1], p.kcm, { state: "palms", dir: 1, rot: p.rot, yaw: p.yaw }, t) : "");   // on her two palms, head to screen right
const sandal = (at, k, side = 1, t = 0) => (at ? JP.prop("sandal", at[0], at[1], 0.8 * k / 24, { state: "strap", dir: side }, t) : "");   // hangs from the pinch point, 0.8 hh long
const floatSandal = (p, k) => `<ellipse cx="${p[0]}" cy="${p[1] - 0.03 * k}" rx="${0.4 * k}" ry="${0.085 * k}" fill="#d23a34" stroke="#15111c" stroke-width="${0.03 * k}"/><ellipse cx="${p[0]}" cy="${p[1] - 0.05 * k}" rx="${0.27 * k}" ry="${0.035 * k}" fill="#efe2c4"/><path d="M${p[0] - 0.1 * k},${p[1] - 0.06 * k} Q${p[0] + 0.06 * k},${p[1] - 0.22 * k} ${p[0] + 0.2 * k},${p[1] - 0.05 * k}" stroke="#b8222c" stroke-width="${0.05 * k}" fill="none" stroke-linecap="round"/>`;   // stand-in for the floating sandal (0.8 hh, red): the hand is the subject here

// ---- scenes: { dur, draw(t) -> svg, crop: [x, y, w, h] for the sheets, n frames }
const VIEWS = [["front", 0], ["3/4 right", 35], ["3/4 left", -35], ["profile right", 90], ["profile left", -90], ["back", 180], ["dim 1 (frame 0)", 0, 1], ["dim 0.5", 35, 0.5]];
const viewAt = (i) => ({ x: 150 + (i % 4) * 260, y: i < 4 ? 870 : 1720 });
export const SCENES = {
  views: { dur: 1.2, n: 1, crop: [0, 80, 1080, 1700], draw: (t) => bg(1720) + `<rect y="870" width="${W}" height="14" fill="${GROUND}"/>` + VIEWS.map(([nm, yaw, dim], i) => { const a = viewAt(i);
    return J.drawJoro({ person: WHO["ABCDEFGH"[i]], ...a, k: 96, yaw, t, dim: dim ?? 0, blink: J.joroBlink(t, i) }).svg + txt(nm, a.x - 110, a.y + 44, 22); }).join("") },
  sizes: { dur: 1.0, n: 1, crop: [0, 600, 1080, 1160], draw: (t) => bg() + [[30, 90, 0], [30, 190, 35], [60, 340, 0], [60, 520, 35], [130, 840, 0]].map(([k, x, yaw], i) => J.drawJoro({ person: WHO["ABCDE"[i]], x, y: FLOOR, k, yaw, t }).svg + txt("k " + k, x - 30, FLOOR + 44, 22)).join("") },
  poses: { dur: 1.0, n: 1, crop: [0, 80, 1080, 1700], draw: (t) => bg(1720) + `<rect y="870" width="${W}" height="14" fill="${GROUND}"/>` + [["palms", 0], ["palms", 35], ["palms", 90], ["palms", -35], ["strap", 0], ["strap", 35], ["strap", -35], ["strap", -90]].map(([hands, yaw], i) => { const a = viewAt(i);
    const D = J.drawJoro({ person: WHO["ABCDEFGH"[i]], ...a, k: 96, yaw, t, hands, face: hands === "strap" ? "held" : "sweet" }); return D.svg + axe(D.palms, t) + sandal(D.strap?.at, 96, D.strap?.side, t) + txt(`${hands} ${yaw}`, a.x - 110, a.y + 44, 22); }).join("") },
  // FABLE-CHECK 10: the axe on both palms and the sandal on its strap, close (k 170)
  hold: { dur: 1.0, n: 1, crop: [0, 60, 1080, 1800], draw: (t) => bg(1900) + [["palms", 0, 280, 130], ["palms", 35, 790, 130], ["palms", -35, 280, 1030], ["strap", 0, 800, 1030]].map(([hands, yaw, x, cy], i) => { const k = 170;
    const D = J.drawJoro({ person: WHO["ABCD"[i]], x, y: cy + 7.8 * k, k, yaw, t, hands, face: hands === "strap" ? "held" : "sweet", clip: `M0,${cy - 60} H${W} V${cy + 800} H0 Z` }); return D.svg + axe(D.palms, t) + sandal(D.strap?.at, k, D.strap?.side, t); }).join("") },
  glide: { dur: 2.2, n: 8, crop: [0, 900, 1080, 860], draw: (t) => { const g = J.joroGlide(t - 0.2, { from: 0, to: 6.4, dur: 1.6 }); return bg() + J.drawJoro({ x: 230 + g.x * 96, y: FLOOR, k: 96, yaw: 90, t, ...g.st }).svg; } },
  // faces: one close head + a 3/4 one; sweet (blink, talk) -> held in 10 f -> tilt 8 f -> black (a cut)
  faceMove: { dur: 4.0, n: 12, crop: [60, 330, 960, 760], draw: (t) => {
    const face = t >= 3.0 ? "black" : "held", held = J.joroHeld(t - 1.2), talk = t > 0.15 && t < 0.95 ? 0.5 + 0.5 * Math.sin(t * 31) : 0, tilt = J.joroTilt(t - 2.2), st = { t, face: t < 1.2 ? "sweet" : face, held: t >= 3.0 ? 1 : held, talk, tilt, blink: J.joroBlink(t + 2.4) };
    return bg(1900, "#3a3560") + J.drawJoro({ x: 330, y: 700 + 7.3 * 300, k: 300, yaw: 0, ...st }).svg + J.drawJoro({ person: WHO.B, x: 800, y: 760 + 7.3 * 190, k: 190, yaw: 35, ...st }).svg + txt(t < 1.2 ? "sweet" : t < 3 ? "held" : "black", 60, 380, 30); } },
  falseGirl: { dur: 3.2, n: 12, crop: [40, 520, 1000, 760], draw: (t) => {
    const o = { eyes: t >= 0.6 ? 1 : 0, smile: J.joroSmile(t - 1.0), faceUp: ease((t - 2.0) / 0.5) };
    return bg(1700, "#4a3f4f") + [[girlA, 300, 0], [girlB, 790, 35]].map(([g, x, yaw]) => { const A = actor(g, { dir: 1 }), fg = J.falseGirl(g, o), p = fg.pose(A.rest(t).pose), at = { x, y: 1700, k: 230, yaw, on: "floor" }; return drawLayered(g, p, at) + fg.draw(p, at); }).join("") + txt(o.eyes ? (o.smile > 0 ? "black + smile" : "black (cut)") : "her own face", 60, 570, 30); } },
  // spin -> pull -> pause (24 f) -> pull
  spin: { dur: 3.8, n: 12, crop: [0, 520, 1080, 620], draw: (t) => { const seq = [[0, "spin"], [1.0, "pull"], [2.0, "pause"]], h = J.joroSpin(t, seq);
    return bg(1500) + [[J.JORO, 190, 0], [WHO.B, 520, 35], [WHO.C, 840, 90]].map(([person, x, yaw]) => { const D = J.drawJoro({ person, x, y: 1500, k: 110, yaw, t, hands: h });
      return D.svg + `<path d="M${D.out} L${D.out[0] + (yaw ? 260 : 0)},${D.out[1] + (yaw ? 60 : 300)}" stroke="#e9eef6" stroke-width="2" opacity="0.8"/>`; }).join("") + txt(h.mode, 40, 570, 30); } },
  rise: { dur: 2.0, n: 12, crop: [140, 640, 800, 760], draw: (t) => { const wy = 1280, k = 120, r = J.joroRise(t - 0.4), D = J.drawJoro({ x: 540, y: wy, k, yaw: 0, t, ...r.st });
    return bg(1900) + water(wy, 540, r.bulge, k) + D.svg + (D.palms && D.palms.mid[1] < wy - 0.1 * k ? axe(D.palms, t) : "") + waterLine(wy, t, 540, r.bulge, k); } },
  strap: { dur: 3.0, n: 10, crop: [140, 640, 800, 760], draw: (t) => { const wy = 1280, k = 120, D = J.drawJoro({ x: 540, y: wy, k, yaw: 0, t, rise: 3.9, hands: "strap", lift: J.joroLift(t - 0.3), face: "held", held: J.joroHeld(t - 1.8), tilt: J.joroTilt(t - 1.45), blink: t < 1.8 ? J.joroBlink(t + 3.1) : 0 });
    return bg(1900) + water(wy) + D.svg + sandal(D.strap.at, k, D.strap.side, t) + waterLine(wy, t); } },
  sink: { dur: 1.4, n: 10, crop: [140, 640, 800, 760], draw: (t) => { const wy = 1280, k = 120, s = J.joroSink(t - 0.3, { hands: "strap" }), D = J.drawJoro({ x: 540, y: wy, k, yaw: 0, t, face: "held", ...s.st });
    return bg(1900) + water(wy) + D.svg + (D.strap.at[1] < wy - 0.3 * k ? sandal(D.strap.at, k, D.strap.side, t) : "") + waterLine(wy, t); } },
  // the pale hand (shot 12), FABLE-CHECK 10: k 150 (the mitten is 95 px), rise 8 f, closing over 20 f, down 20 f
  hand: { dur: 2.2, n: 10, crop: [240, 900, 600, 500], draw: (t) => { const wy = 1200, k = 150, h = J.joroHand(t - 0.3, { at: [540, wy], k, waterY: wy }), id = "hw";
    return bg(1900) + water(wy) + `<clipPath id="${id}0"><rect width="${W}" height="${wy + 4}"/></clipPath><g clip-path="url(#${id}0)">${floatSandal(h.grip, k)}</g>` + h.svg + waterLine(wy, t); } },
};
export const WOMAN = ["views", "sizes", "poses", "hold", "glide"], FACES = ["faceMove", "falseGirl"], MOVES = ["spin", "rise", "strap", "sink", "hand"];
// a board = scenes back to back
export function board(ids) {
  const TIMELINE = []; let t0 = 0;
  for (const id of ids) { TIMELINE.push({ id, at: t0, end: +(t0 + SCENES[id].dur).toFixed(3) }); t0 = +(t0 + SCENES[id].dur).toFixed(3); }
  const draw = (t) => { const sh = TIMELINE.find((x) => t < x.end) ?? TIMELINE.at(-1); resetIds(); return SCENES[sh.id].draw(Math.max(0, t - sh.at)); };
  return { W, H, FPS, HEAD: "", TIMELINE, DUR: t0, draw, SUBS: { on: false } };
}

// ---- sheets
let cellN = 0;
const cell = (svg, [cx, cy, cw, ch], x, y, w, h, lab) => { const q = cellN++; return `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${cx} ${cy} ${cw} ${ch}" preserveAspectRatio="xMidYMid slice">${svg.replace(/id="([a-z]+\d+)"/g, `id="$1_${q}"`).replace(/url\(#([a-z]+\d+)\)/g, `url(#$1_${q})`)}</svg>` + (lab ? `<text x="${x + 6}" y="${y + 18}" font-family="Georgia, serif" font-size="15" fill="${GREY}">${lab}</text>` : ""); };
const frame = (id, t, crop, x, y, w, h, lab) => { resetIds(); return cell(SCENES[id].draw(t), crop ?? SCENES[id].crop, x, y, w, h, lab); };
function sheets(want) {
  const all = !want.length, jobs = [];
  if (all || want.includes("woman")) {
    let g = `<rect width="1200" height="1130" fill="${NIGHT}"/>`;
    // row 1: the eight views (k 96 -> 0.55); row 2: k 30 / 60 / 130 + poses
    VIEWS.forEach(([nm], i) => { const a = viewAt(i); g += frame("views", 0.5, [a.x - 130, a.y - 770, 260, 830], i * 150, 0, 150, 479, nm); });
    g += frame("sizes", 0.5, [20, 1420, 250, 330], 0, 490, 160, 211, "k 30") + frame("sizes", 0.5, [230, 1190, 400, 560], 160, 490, 300, 420, "k 60") + frame("sizes", 0.5, [640, 660, 400, 1090], 0, 0, 0, 0, "");
    g += frame("sizes", 0.5, [640, 640, 400, 620], 460, 490, 400, 620, "k 130 (head to hip)") + frame("sizes", 0.5, [640, 1240, 400, 500], 860, 490, 340, 425, "k 130 (skirt)");
    g += frame("poses", 0.5, [20, 100, 260, 830], 0, 705, 130, 415, "palms") + frame("poses", 0.5, [20, 950, 270, 830], 130, 915, 70, 215, "") + frame("poses", 0.5, [540, 100, 260, 830], 200, 915, 70, 215, "") + frame("poses", 0.5, [280, 950, 260, 830], 270, 915, 70, 215, "") + frame("poses", 0.5, [800, 950, 260, 830], 340, 915, 70, 215, "");
    jobs.push(["joro-woman-fix.jpg", 1200, 1130, g]);
    let g2 = `<rect width="1200" height="900" fill="${NIGHT}"/>`;   // the holds, close: palms 0 / 35 / -35, strap 0
    [[20, 70], [530, 70], [20, 970], [540, 970]].forEach(([cx, cy], i) => { g2 += frame("hold", 0.5, [cx, cy, 520, 780], i * 300, 0, 300, 450, ["palms 0", "palms 35", "palms -35", "strap 0"][i] + "  k 170"); });
    g2 += frame("hold", 0.5, [60, 330, 440, 330], 0, 450, 600, 450, "palms 0, hands") + frame("hold", 0.5, [600, 1100, 300, 225], 600, 450, 600, 450, "strap 0, sandal");
    jobs.push(["joro-hold-fix.jpg", 1200, 900, g2]);
  }
  if (all || want.includes("faces")) {
    const Wc = 240, Hc = 212, rows = [
      [["sweet", {}], ["held", { face: "held" }], ["black", { face: "black" }], ["talk", { talk: 1 }], ["tilt 10", { face: "held", tilt: 10 }]],
      [["sweet 3/4", { yaw: 35 }], ["held 3/4", { yaw: -35, face: "held" }], ["black 3/4", { yaw: 35, face: "black" }], ["blink", { blink: 1 }], ["held, f 5 of 10", { face: "held", held: J.joroHeld(5 * F30) }]],
      [["sweet profile", { yaw: 90 }], ["held profile", { yaw: -90, face: "held" }], ["black profile", { yaw: 90, face: "black" }], ["talk 3/4", { yaw: 35, talk: 0.7 }], ["black tilt", { face: "black", tilt: 10, yaw: -35 }]] ];
    let g = `<rect width="1200" height="${5 * Hc + 250}" fill="#3a3560"/>`;
    rows.forEach((row, r) => row.forEach(([nm, o], i) => { resetIds(); const k = 150, x = i * Wc + Wc / 2, y = r * Hc + 104, D = J.drawJoro({ x, y: y + 7.3 * k, k, t: 0.4, ...o }, { silent: true }); g += cell(D.svg, [i * Wc, r * Hc, Wc, Hc], i * Wc, r * Hc, Wc, Hc, nm + "  k 150"); }));
    // phone size strip: the same five states at k 60 (a full-figure shot)
    [["sweet", {}], ["held", { face: "held" }], ["black", { face: "black" }], ["talk", { talk: 1 }], ["tilt", { face: "held", tilt: 10 }], ["sweet 3/4", { yaw: 35 }], ["held 3/4", { yaw: 35, face: "held" }], ["black 3/4", { yaw: 35, face: "black" }], ["held prof", { yaw: 90, face: "held" }], ["black prof", { yaw: 90, face: "black" }]].forEach(([nm, o], i) => { resetIds(); const k = 60, x = i * 120 + 60, y = 3 * Hc + 60, D = J.drawJoro({ x, y: y + 7.3 * k, k, t: 0.4, ...o }, { silent: true }); g += cell(D.svg, [i * 120, 3 * Hc, 120, 130], i * 120, 3 * Hc, 120, 130, nm + " k 60"); });
    // the false girl: front and 3/4: her own face, black eyes (cut), + smile (12 f), face up
    const fy = 3 * Hc + 130; [[0.3, "her own face"], [0.8, "black eyes (cut)"], [1.2, "smile f 6 of 12"], [1.6, "smile, frozen"], [2.9, "face up (nod -18)"]].forEach(([t, nm], i) => { g += frame("falseGirl", t, [150, 545, 300, 265], i * Wc, fy, Wc, Hc, nm) + frame("falseGirl", t, [640, 545, 300, 265], i * Wc, fy + Hc, Wc, Hc, nm + " 3/4"); });
    jobs.push(["joro-faces-fix.jpg", 1200, fy + 2 * Hc, g]);
  }
  if (all || want.includes("moves")) {
    const cw = 120, ch = 150, rows = [["spin", [0, 520, 380, 475], [0, 2, 4, 6, 8, 10, 12, 14, 16, 31, 34, 37].map((f) => f / 30), 0, 0, "spin 16 f a turn, then pull (front)"], ["spin", [660, 520, 380, 475], [30, 33, 36, 39, 42, 58, 62, 66, 72, 82, 86, 90].map((f) => f / 30), 0, 0, "pull 12 f, pause f 60-84, pull (profile)"], ["rise", [300, 700, 480, 600], 12, -8 * F30 + 0.4, 34 * F30 + 0.4, "rise f -8 .. 34"], ["strap", [260, 640, 480, 600], [9, 15, 21, 26, 31, 37, 43, 48, 56, 70].map((f) => f / 30), 0, 0, "strap: lift 34 f (from f 9), tilt, sweet -> held"], ["sink", [300, 700, 480, 600], 10, 0.3, 1.0, "sink 20 f, hair last"], ["hand", [390, 960, 300, 300], [3, 8, 14, 21, 28, 40].map((f) => f / 30 + 0.3), 0, 0, "the pale hand k 150: up 8 f, closing 20 f (f 8-28), down 20 f"], ["glide", [0, 900, 1080, 860], 6, 0.1, 2.0, "glide"]];
    let g = `<rect width="1200" height="1200" fill="${NIGHT}"/>`, y = 0;
    for (const [id, crop, nfr, t0, t1, lab] of rows) { const wCell = id === "glide" || id === "hand" ? 200 : cw, hCell = id === "glide" ? 160 : id === "hand" ? 200 : ch;
      const ts = Array.isArray(nfr) ? nfr : Array.from({ length: nfr }, (_, i) => t0 + (t1 - t0) * i / (nfr - 1));
      for (let i = 0; i < ts.length; i++) { const t = ts[i]; g += frame(id, t, crop, i * wCell, y, wCell, hCell, i ? `f ${Math.round((t - (id === "rise" ? 0.4 : id === "sink" || id === "hand" ? 0.3 : 0)) * 30)}` : lab); }
      y += hCell; }
    jobs.push(["joro-moves-fix.jpg", 1200, y, g]);
  }
  return jobs;
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const args = process.argv.slice(2), oi = args.indexOf("--out"), out = oi >= 0 ? args[oi + 1] : "/mnt/project-files/videos/folklore-legend/jorogumo/sheets", want = args.filter((a, i) => !a.startsWith("--") && (oi < 0 || i !== oi + 1));
  mkdirSync(out, { recursive: true });
  const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright"), b = await chromium.launch();
  for (const [name, w, h, g] of sheets(want)) {
    const pg = await b.newPage({ viewport: { width: w, height: h } });
    await pg.setContent(`<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${g}</svg></body>`, { waitUntil: "load" });
    writeFileSync(`${out}/${name}`, await pg.screenshot({ type: "jpeg", quality: 88 })); await pg.close();
    console.log(`${out}/${name}  ${w}x${h}`);
  }
  await b.close();
}
