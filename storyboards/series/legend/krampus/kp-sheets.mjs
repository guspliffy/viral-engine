// Krampus legend: self-check sheets for the PEOPLE lib (tools/svg2d/lib/legend-krampus.mjs), spec DESIGN-PEOPLE.md section 8 + FABLE-CHECK.md items 10-15, 21-23 (people only; the real Krampus is not in this round).
//   node storyboards/series/legend/krampus/kp-sheets.mjs [outDir] [version]
// writes people-lineup / -turn / -faces / -poses / -hands / -light / -phone -vN.jpg (one browser, one pass, deterministic).
// Also a CHECK BOARD for the arm / head checks (exports draw(t) + TIMELINE: one pose of one person per second):
//   node tools/svg2d/armcheck.mjs storyboards/series/legend/krampus/kp-sheets.mjs --lib tools/svg2d/lib/legend-krampus.mjs
//   node tools/svg2d/headcheck.mjs storyboards/series/legend/krampus/kp-sheets.mjs --lib tools/svg2d/lib/legend-krampus.mjs
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import * as KP from "../../../../tools/svg2d/lib/legend-krampus.mjs";
const { chainBetween } = KP;

// ---------------------------------------------------------------- the poses the shots use: [who, pose, extra state, label (shots)]
const FN = { resi: KP.resi, fini: KP.fini, papa: KP.papa, mama: KP.mama, nikolaus: KP.nikolaus, costumeA: KP.costumeA, costumeB: KP.costumeB };
export const POSES = [
  ["resi", "bed", {}, "Resi bed 1,5"], ["resi", "bed2", {}, "Resi bed 2"], ["resi", "step", {}, "Resi 6"], ["resi", "shy", {}, "Resi 12 face"], ["resi", "shyPalm", {}, "Resi 12 palm"], ["resi", "shyCover", {}, "Resi 12 cover"],
  ["resi", "bench", { view: 150 }, "Resi 13,19"], ["resi", "benchJerk", { view: 150 }, "Resi 17"], ["resi", "door", {}, "Resi 20,25"], ["resi", "oath", {}, "Resi 26"], ["resi", "oathSink", {}, "Resi 27"], ["resi", "kneelRing", {}, "Resi 29 kneel"],
  ["resi", "yank", {}, "Resi 30,31 yank"], ["resi", "stairs", {}, "Resi 32"], ["resi", "stairsClose", {}, "Resi 32 close"], ["resi", "seat", {}, "Resi 33,35 seated"], ["resi", "seatBack", {}, "Resi 33 reverse"], ["resi", "seatLook", {}, "Resi 34"], ["resi", "asleepStep", {}, "Resi 37"], ["resi", "asleepSide", {}, "Resi 38 against the post"],
  ["fini", "hide", {}, "Fini 6"], ["fini", "rigid", {}, "Fini 8"], ["fini", "alone", {}, "Fini 11"], ["fini", "bed", {}, "Fini 24"],
  ["papa", "tugged", {}, "Papa 17"], ["papa", "window", {}, "Papa 18"], ["papa", "kneel", {}, "Papa 38"], ["mama", "bed", {}, "Mama 35"],
  ["nikolaus", "door", {}, "Nik 6"], ["nikolaus", "fist", {}, "Nik 7"], ["nikolaus", "fistTug", {}, "Nik 8 tug"], ["nikolaus", "wink", {}, "Nik 8 wink"], ["nikolaus", "book", {}, "Nik 10"], ["nikolaus", "final", {}, "Nik 13,41"],
  ["costumeA", "lunge", {}, "A 6 lunge"], ["costumeA", "tug", {}, "A 8"], ["costumeA", "maskUp", {}, "A 13"], ["costumeB", "lunge", {}, "B 6 lunge"], ["costumeB", "shake", {}, "B 11"],
];
const TURN = ["resi", "fini", "papa", "mama", "nikolaus", "costumeA", "costumeB"];

// ---------------------------------------------------------------- the check board
export const TIMELINE = POSES.map(([w, p, ex, lab], i) => ({ id: `${w}-${p}`, at: i, end: i + 1 }));
export function draw(t) {
  const i = Math.min(POSES.length - 1, Math.max(0, Math.floor(t))), [w, p, ex] = POSES[i];
  KP.resetIds();
  return FN[w]({ x: 540, y: 1700, k: 8, pose: p, ...ex, ...(w === "nikolaus" ? {} : {}) }, t - i + 0.3).svg;
}

// ---------------------------------------------------------------- sheets
const isMain = process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href;
if (isMain) {
  const require = createRequire(new URL("../../../../package.json", import.meta.url));
  const { chromium } = require("playwright");
  const OUT = process.argv[2] || "/mnt/project-files/videos/folklore-legend/krampus/design", V = process.argv[3] || "v2";
  mkdirSync(OUT, { recursive: true });
  const txt = (x, y, s, sz = 13, w = 600, fill = "#2a2238") => `<text x="${x}" y="${y}" font-family="DejaVu Sans, sans-serif" font-size="${sz}" font-weight="${w}" fill="${fill}">${String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;")}</text>`;
  const browser = await chromium.launch();
  async function shot(inner, w, h, name, bg = "#ece4f2") {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    await page.setContent(`<body style="margin:0;background:${bg}"><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${bg}"/>${inner}</svg></body>`);
    const png = `${OUT}/${name}-${V}.png`; writeFileSync(png, await page.screenshot({ clip: { x: 0, y: 0, width: w, height: h } })); await page.close();
    execFileSync("convert", [png, "-quality", "88", `${OUT}/${name}-${V}.jpg`]); execFileSync("rm", [png]);
  }
  // a figure whose head centre sits at (cx, cy)
  const atHead = (fn, st, cx, cy, t = 0.7) => { const r0 = fn({ ...st, x: 0, y: 0 }, t), h = r0.anchors.head; return fn({ ...st, x: cx - h[0], y: cy - h[1] }, t); };
  const atPt = (fn, st, f, cx, cy, t = 0.4) => { const r0 = fn({ ...st, x: 0, y: 0 }, t), c = f(r0); return fn({ ...st, x: cx - c[0], y: cy - c[1] }, t); };
  const cellOf = (x, y, w, h, inner, bg = "#cdbfe0") => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" overflow="hidden"><rect width="${w}" height="${h}" fill="${bg}"/>${inner}</svg>`;
  const whoName = { resi: "Resi 9", fini: "Fini 5", papa: "Papa", mama: "Mama", nikolaus: "Nikolaus", costumeA: "Costume A", costumeB: "Costume B" };
  const slab = (x, y, w, h, fill = "#b8aad4", ink = "#1a1328") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${ink}" stroke-width="2"/>`;
  // stand-in set pieces on the pose sheet (the sets lib owns the real ones): the stair, the bench, the door post
  const envFor = (w, p, cx, floor, k) => {
    if (p === "seat" || p === "seatBack" || p === "seatLook" || p === "asleepStep") { const kn = 22 * k; return slab(0, floor, 400, 18, "#a898c8") + slab(cx - 60 * k, floor - 18 * k, 60 * k + kn + 4 * k, 18 * k, "#b8aad4") + txt(cx - 56 * k, floor - 18 * k + 14, "top step (stand-in)", 9, 400, "#4a3f5a"); }
    if (p === "asleepSide") return slab(cx - 33 * k, floor - 190 * k, 10 * k, 190 * k, "#9a86c0") + slab(0, floor, 400, 8, "#a898c8") + txt(cx - 33 * k, floor - 100 * k, "door post", 9, 400, "#fff");
    if (p === "bench" || p === "benchJerk") return slab(cx - 55 * k, floor - 40 * k, 110 * k, 5 * k, "#b8aad4") + slab(cx - 52 * k, floor - 35 * k, 4 * k, 35 * k, "#a898c8") + slab(cx + 48 * k, floor - 35 * k, 4 * k, 35 * k, "#a898c8") + txt(cx - 50 * k, floor - 42 * k, "window bench (stand-in)", 9, 400, "#4a3f5a");
    return "";
  };

  // 1. LINE-UP at true scale (colour + the same filled black), a ruler every 50 cm
  { KP.resetIds(); const k = 3.4, W = 1640, H = 1640, base = 760, order = ["fini", "resi", "mama", "papa", "nikolaus", "costumeA", "costumeB"]; let a = "", b = "", ru = "";
    const draws = (y, light) => order.map((w, i) => FN[w]({ x: 110 + i * 225, y, k, light, pose: "stand", view: "front" }, 0.4).svg).join("");
    a += draws(base, "warm"); b += `<g filter="url(#blk)">${draws(base + 800, "warm")}</g>`;
    for (let h = 0; h <= 200; h += 50) ru += `<path d="M0,${base - h * k} H${W}" stroke="#7a6a98" stroke-width="0.7" stroke-dasharray="4 4"/>` + txt(W - 52, base - h * k - 3, `${h} cm`, 10, 400, "#4a3f5a") + `<path d="M0,${base + 800 - h * k} H${W}" stroke="#7a6a98" stroke-width="0.7" stroke-dasharray="4 4"/>`;
    const lab = order.map((w, i) => txt(30 + i * 225, 20, `${whoName[w]}  ${({ fini: 108, resi: 132, mama: 166, papa: 181, nikolaus: "172 / mitre 204", costumeA: "178 / horns 204", costumeB: "170 / horns 196" })[w]} cm`, 11)).join("");
    await shot(`<defs><filter id="blk" color-interpolation-filters="sRGB"><feColorMatrix values="0 0 0 0 0.1  0 0 0 0 0.07  0 0 0 0 0.16  0 0 0 1 0"/></filter></defs>${ru}${a}${b}${lab}${txt(8, 1620, "true scale 3.4 px/cm, same light; second row = the same figures filled black. The real Krampus (section 6) is not in this round.", 11, 400)}`, W, H, "people-lineup"); }

  // 2. TURNAROUNDS: front, TRUE 3/4 (chest turned 40 deg, far shoulder 70 % of the near one), side, back, 3/4 from behind (reverse angle)
  { KP.resetIds(); const k = 2.3, cw = 280, rh = 470, cols = [["front", "front"], ["3q", "3/4 front"], ["side", "side"], ["back", "back"], [140, "3/4 back"]], W = cw * 5 + 60, H = rh * 7; let b = "";
    TURN.forEach((w, r) => cols.forEach(([v, lab], c) => { b += FN[w]({ x: 120 + c * cw, y: r * rh + 440, k, view: v, pose: "stand" }, 0.4).svg + txt(40 + c * cw, r * rh + 22, `${whoName[w]} ${lab}`, 12); }));
    await shot(b, W, H, "people-turn"); }

  // 3. FACES on a 450 px head and at phone size: Fable 13 numbers
  { KP.resetIds(); const F = [["resi", "shy", "Resi 12 fear"], ["resi", "oath", "Resi 26 shout"], ["resi", "stairsClose", "Resi 32 wink"], ["resi", "yank", "Resi 30 clenched teeth"], ["resi", "seat", "Resi 33,36 pressed line"], ["resi", "asleepStep", "Resi 37 slack"], ["resi", "asleepSide", "Resi 38 asleep"], ["resi", "bed", "Resi 1 shut"], ["resi", "bed2", "Resi 2 open"], ["fini", "alone", "Fini 11 wavy lip"], ["fini", "rigid", "Fini 8 crossed"], ["fini", "bed", "Fini 24"], ["mama", "bed", "Mama 35 shut line 3.0"], ["papa", "kneel", "Papa 38 open"], ["papa", "window", "Papa 18"], ["nikolaus", "fist", "Nik 7"], ["nikolaus", "wink", "Nik 8 wink"], ["nikolaus", "book", "Nik 10 over glasses"], ["costumeA", "tug", "A 8 mask"], ["costumeA", "maskUp", "A 13 mask up"], ["costumeB", "shake", "B 11 mask"], ["resi", "stand", "Resi rest"], ["fini", "stand", "Fini rest"], ["papa", "stand", "Papa rest"], ["mama", "stand", "Mama rest"]];
    const cs = 450, cols = 5, rows = Math.ceil(F.length / cols), W = cols * (cs + 10) + 10, H = rows * (cs + 34) + 10; let b = "";
    F.forEach(([w, p, lab], i) => { const x = 10 + (i % cols) * (cs + 10), y = 10 + Math.floor(i / cols) * (cs + 34), ry = { resi: 12.3, fini: 12, papa: 13.8, mama: 12.9, nikolaus: 13.2, costumeA: 13.4, costumeB: 13.4 }[w], k = 450 / (2.05 * ry * (w.startsWith("costume") ? 1.25 : 1) * (w === "nikolaus" ? 1.45 : 1));
      const ex = POSES.find((q) => q[0] === w && q[1] === p)?.[2] ?? {}, st = { pose: p, k, light: "warm", ...ex, ...(p === "stand" ? { relax: 1 } : {}), view: p.startsWith("bed") ? undefined : (p === "stand" ? undefined : "front") };
      const r = atHead(FN[w], st, cs / 2, cs / 2 + (w === "nikolaus" ? 20 : 0)); b += cellOf(x, y, cs, cs, r.svg, "#cdbfe0") + txt(x, y + cs + 18, lab, 13);
      const k2 = 62 / (2.05 * ry) * 1, r2 = atHead(FN[w], { ...st, k: k2 }, cs - 40, 44); b += `<svg x="${x}" y="${y}" width="${cs}" height="90" viewBox="0 0 ${cs} 90" overflow="hidden">${r2.svg}</svg>`; });
    await shot(b, W, H, "people-faces"); }

  // 4. POSES the shots use (full figures), with the stand-in step / bench / post under the acting ones
  { KP.resetIds(); const k = 2.2, cw = 250, ch = 450, cols = 8, rows = Math.ceil(POSES.length / cols), W = cols * cw + 10, H = rows * (ch + 24) + 10; let b = "";
    POSES.forEach(([w, p, ex, lab], i) => { const x = 5 + (i % cols) * cw, y = 5 + Math.floor(i / cols) * (ch + 24), bed = p.startsWith("bed"), kk = bed ? 3.4 : (w === "nikolaus" || w.startsWith("costume") ? 2.0 : k), fx0 = bed ? 70 : cw / 2 - 6, fy0 = bed ? 250 : ch - 22;
      const r = FN[w]({ x: fx0, y: fy0, k: kk, pose: p, ...ex, light: "warm" }, 0.7);
      b += cellOf(x, y, cw - 6, ch, envFor(w, p, fx0, fy0, kk) + r.svg) + txt(x + 4, y + ch + 16, lab, 12); });
    await shot(b, W, H, "people-poses"); }

  // 5. HANDS: Hc, Hw, the plaster palm, the wrapped fist, 32 close (3 links across the X), at 150 px and at phone size; the chain is the creature stand-in (11 x 7 links)
  { KP.resetIds(); const H5 = [["Hc  two fists stacked on the chain", "resi", "yank", (r) => { const g = r.anchors.chainGrip.hold; return [(g[0][0] + g[1][0]) / 2, (g[0][1] + g[1][1]) / 2]; }, {}], ["Hw  chain turns round the fist", "resi", "seat", (r) => r.anchors.wrR, {}], ["plaster palm (X of two strips, cream pad)", "resi", "oath", (r) => r.anchors.wrR, { view: "front" }], ["wrapped fist (two blue tabs ON the outline)", "resi", "shyCover", (r) => r.anchors.wrR, { view: "front" }], ["32 close: 3 links across the X", "resi", "stairsClose", (r) => r.anchors.wrR, { view: "front" }]];
    const cs = 330, W = 5 * (cs + 10) + 10, H = 2 * (cs + 24) + 10; let b = "";
    H5.forEach(([lab, w, p, f, ex], i) => { const x = 10 + i * (cs + 10); const k = p === "stairsClose" ? 14.5 : p === "yank" ? 12 : 21;
      const r = atPt(FN[w], { k, pose: p, light: "warm", ...ex }, f, cs / 2, cs / 2 + (p === "oath" ? -50 : 20));
      b += cellOf(x, 10, cs, cs, r.svg) + txt(x, 10 + cs + 16, `${lab} (hand ${p === "stairsClose" ? 100 : 150} px)`, 11);
      const k2 = 6, r4 = atPt(FN[w], { k: k2, pose: p, light: "warm", ...ex }, f, 90, 90);
      b += cellOf(x, 10 + cs + 24, 180, 180, r4.svg) + txt(x + 190, 10 + cs + 44, "phone size", 11); });
    await shot(b, W, H, "people-hands"); }

  // 6. LIGHT states for every person (warm, night, hall, snow, dawn); the rim is a sliver on the lit side of the upper arm / thigh
  { KP.resetIds(); const L5 = ["warm", "night", "hall", "snow", "dawn"], k = 1.35, cw = 150, ch = 290, W = L5.length * cw * 1 + 10, H = TURN.length * (ch + 18) + 10; let b = "";
    TURN.forEach((w, r) => L5.forEach((l, c) => { const bg = l === "warm" || l === "dawn" ? "#ece4f2" : "#4a2f7a"; b += cellOf(5 + c * cw, 5 + r * (ch + 18), cw - 4, ch, FN[w]({ x: cw / 2 - 2, y: ch - 14, k, light: l, pose: "stand", view: "3q", rimSide: 1 }, 0.4).svg, bg) + txt(8 + c * cw, 5 + r * (ch + 18) + ch + 13, `${whoName[w]} ${l}`, 10); }));
    await shot(b, W, H, "people-light"); }

  // 7. PHONE sheet: 360 x 640 cells (1080 x 1920 frames at 1/3), the people in the way the shots use them
  { KP.resetIds(); const PW = 360, PH = 640, bgN = "#4a2f7a";
    const frame = (inner, bg = bgN) => `<svg width="${PW}" height="${PH}" viewBox="0 0 1080 1920" overflow="hidden"><rect width="1080" height="1920" fill="${bg}"/>${inner}</svg>`;
    const cells = [];
    { // shot 6: Nikolaus in the door, the costumes lunge in, Resi half across Fini (his one eye and fringe round her hip)
      const a = FN.costumeA({ x: 190, y: 1790, k: 8, pose: "lunge", light: "hall" }, 0.4), bb = FN.costumeB({ x: 890, y: 1790, k: 8, pose: "lunge", light: "hall", view: -60, leadSide: 1 }, 0.4);
      const nk = FN.nikolaus({ x: 540, y: 1750, k: 8.4, pose: "door", light: "hall", chainTo: [{ x: a.anchors.collar[0], y: a.anchors.collar[1] }, { x: bb.anchors.collar[0], y: bb.anchors.collar[1] }] }, 0.4);
      const kk = 7.6, fn = FN.fini({ x: 560, y: 1900, k: kk, pose: "hide", light: "hall", view: "3q", headTurn: -10 }, 0.4), rs = FN.resi({ x: 430, y: 1900, k: kk, pose: "step", light: "hall" }, 0.4);
      cells.push([frame(nk.svg + a.svg + bb.svg + fn.svg + rs.svg), "shot 6: door, lunge, Resi over Fini"]); }
    { const r0 = FN.nikolaus({ x: 0, y: 0, k: 67, pose: "fist", light: "hall" }, 0.4); const f0 = r0.anchors.fist;   // the fist 650 px wide, centred, y 900-1100
      const nk = FN.nikolaus({ x: 540 - f0[0], y: 1000 - f0[1], k: 67, pose: "fist", light: "hall", chainTo: [{ x: 1500, y: 960 }, { x: 1500, y: 1040 }], chainSag: 0 }, 0.4); cells.push([frame(nk.svg), "shot 7: fist 650 px wide"]); }
    { // shot 8: the profile two-shot that shot 30 mirrors: A from screen-left leaning 25, mask 450 px tall in profile, 70 px from Fini's nose, Fini's head 300 px wide leaning back 10, the chain taut from A's collar to the upper left edge
      const kA = 450 / 34, kF = 300 / 21.6, fx0 = 700, fy0 = 1060;
      const f0 = FN.fini({ x: 0, y: 0, k: kF, pose: "rigid", light: "hall", view: -90 }, 0.4), fh = f0.anchors.head, fini = FN.fini({ x: fx0 - fh[0], y: fy0 - fh[1], k: kF, pose: "rigid", light: "hall", view: -90 }, 0.4);
      const noseX = fx0 - 12.8 * kF * Math.cos(10 * Math.PI / 180), ax = noseX - 70 - 12 * kA * Math.cos(25 * Math.PI / 180);
      const a0 = FN.costumeA({ x: 0, y: 0, k: kA, pose: "tug", light: "hall", view: 90, lean: 25 }, 0.4), ah = a0.anchors.head, A = FN.costumeA({ x: ax - ah[0], y: fy0 - ah[1], k: kA, pose: "tug", light: "hall", view: 90, lean: 25, collarRide: 3 }, 0.4);
      const ch = chainBetween(A.anchors.collar[0], A.anchors.collar[1], -20, 300, 8, { sag: 0, ring: 0 });
      cells.push([frame(fini.svg + A.svg + ch), "shot 8: profile two-shot"]); }
    { const bb = FN.costumeB({ x: 540, y: 1750, k: 9, pose: "shake", light: "night", view: "3q" }, 0.4), f = FN.fini({ x: 900, y: 1880, k: 10, pose: "alone", light: "night" }, 0.4); cells.push([frame(bb.svg + f.svg), "shot 11: basket, Fini alone"]); }
    { const r = FN.resi({ x: 540, y: 1850, k: 9, pose: "oath", light: "snow", rimSide: -1 }, 0.4); cells.push([frame(r.svg), "shot 26: oath"]); }
    { const r = FN.resi({ x: 540, y: 1850, k: 9.5, pose: "yank", light: "snow", rimSide: 1 }, 0.4); cells.push([frame(r.svg), "shot 30: yank"]); }
    { const r = FN.resi({ x: 480, y: 1700, k: 11, pose: "seat", light: "snow" }, 0.4); cells.push([frame(envFor("resi", "seat", 480, 1700, 11) + r.svg), "shot 33: seated, 3/4"]); }
    { const r = FN.resi({ x: 560, y: 1700, k: 11, pose: "seatBack", light: "snow" }, 0.4); cells.push([frame(envFor("resi", "seat", 560, 1700, 11) + r.svg), "reverse: seated, 3/4 behind"]); }
    { const r = FN.mama({ x: 160, y: 1400, k: 16, pose: "bed", light: "night" }, 0.4); cells.push([frame(r.svg), "shot 35: Mama, head 330 px"]); }
    { const f = FN.fini({ x: 190, y: 1300, k: 10.2, pose: "bed", light: "night" }, 0.4); cells.push([frame(f.svg), "shot 24: Fini, head 220 px"]); }
    { const r = FN.resi({ x: 200, y: 1250, k: 31, pose: "bed2", light: "night" }, 0.4); cells.push([frame(r.svg), "shot 2: Resi, head 650 px"]); }
    { const r = FN.resi({ x: 150, y: 1000, k: 5.2, pose: "bed", light: "warm" }, 0.4); cells.push([frame(r.svg, "#7a4a8a"), "frame 0: Resi, head 110 px"]); }
    { const a = FN.costumeA({ x: 540, y: 1850, k: 9, pose: "maskUp", light: "snow" }, 0.4); cells.push([frame(a.svg), "shot 13: A, mask pushed up"]); }
    { const o = ["fini", "resi", "mama", "papa", "nikolaus", "costumeA", "costumeB"].map((w, i) => FN[w]({ x: 90 + i * 150, y: 1500, k: 5.2, pose: "stand", light: "warm" }, 0.4).svg).join(""); cells.push([frame(o, "#ece4f2"), "cast line-up"]); }
    const cols = 7, W = cols * (PW + 8) + 8, rows = Math.ceil(cells.length / cols), H = rows * (PH + 8) + 8; let b = "";
    cells.forEach(([f, lab], i) => { b += `<g transform="translate(${8 + (i % cols) * (PW + 8)},${8 + Math.floor(i / cols) * (PH + 8)})">${f}</g>`; });
    await shot(b, W, H, "people-phone", "#15101f");
    let lb = ""; cells.forEach(([f, lab], i) => { lb += `<g transform="translate(${8 + (i % cols) * (PW + 8)},${8 + Math.floor(i / cols) * (PH + 30)})">${f}${txt(0, PH + 16, lab, 12, 600, "#e8e0f4")}</g>`; });
    await shot(lb, W, rows * (PH + 30) + 8, "people-phone-labelled", "#15101f"); }
  await browser.close();
  console.log("sheets written to", OUT);
}
