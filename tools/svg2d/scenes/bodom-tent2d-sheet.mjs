// Lake Bodom T3 sheet (builder, 3 Dec 2026): tools/svg2d/lib/bodom-tent2d.mjs pieces x states, the collapse, p01 canvasFx, fx2d on p03.
// USAGE (the director reads this)
//   for p in 1 2 3 4 5 6; do T2D_PAGE=$p node tools/svg2d/render.mjs tools/svg2d/scenes/bodom-tent2d-sheet.mjs out/bodom/tent2d/p$p.mp4 --stills 0 --dir out/bodom/tent2d; done
//   page 1 = A, page 2 = B: rows STANDING / SHAKE / BULGE / COLLAPSE / FLAT, columns 3 times (labelled). page 3 = flatHigh, flatLow (ground stripped)
//   x FLAT / SHAKE / BULGE + flatLow with ground; page 4 = the collapse at u 0 / .3 / .6 / .77 (puff) / 1 for A, A light DAWN, B. page 5 = p01 frames
//   (shot 1 keys) with canvasFx at 0 / 0.4 / 0.9 / 2.0 s. page 6 = p03 frames (shot 18 keys) with tent A collapsing from 0.6 s, mist bands rolling in,
//   birds, ripples (rings + dashes), glints, at 0.4 / 1.2 / 2.0 / 2.8 s. Pages 5 + 6 are 4 frames of 1080x1920 at half size.
import { tentPiece, canvasFx, mistBands, birds, ripples, glints, PIECES } from "../lib/bodom-tent2d.mjs";
import { loadPlate, cam25, drawPlate } from "../lib/plate25.mjs";

const PAGE = +(process.env.T2D_PAGE || 1), G = 10, LAB = 26;
const CW = 520, CH = 300, VB = "-130 -110 1270 760";   // piece cells: piece px viewBox (fits the flat pieces at the standing anchor)
const lab = (t, x, y, sz = 18, fill = "#e8e4d8") => `<text x="${x}" y="${y}" font-family="DejaVu Sans, sans-serif" font-size="${sz}" fill="${fill}">${t}</text>`;
const cell = (x, y, inner, w = CW, h = CH, vb = VB, bg = "#3e6058") => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${vb}" overflow="hidden"><rect x="-2000" y="-2000" width="5000" height="5000" fill="${bg}"/>${inner}</svg>`;

const STATES = ["STANDING", "SHAKE", "BULGE", "COLLAPSE", "FLAT"];
const TIMES = { STANDING: [0, 1.25, 2.5], SHAKE: [0.2, 0.31, 0.43], BULGE: [0.1, 0.36, 0.7], COLLAPSE: [0.45, 0.9, 1.35], FLAT: [0, 1.25, 2.5] };
function grid(rows, cols) {   // rows [{name, items: [{label, svg}]}]
  let s = "";
  rows.forEach((r, i) => { const y = LAB + i * (CH + LAB + G); s += lab(r.name, G, y + LAB - 6, 18, "#fff"); r.items.forEach((it, j) => { const x = 170 + j * (CW + G); s += lab(it.label, x, y + LAB - 6, 15, "#cfc") + cell(x, y + LAB, it.svg); }); });
  return s;
}
const SZ = {
  1: [170 + 3 * (CW + G), LAB + 5 * (CH + LAB + G)], 2: [170 + 3 * (CW + G), LAB + 5 * (CH + LAB + G)], 3: [170 + 3 * (CW + G), LAB + 7 * (CH + LAB + G)],
  4: [170 + 5 * (CW + G), LAB + 3 * (CH + LAB + G)], 5: [4 * 540 + 5 * G, 960 + 2 * G + LAB], 6: [4 * 540 + 5 * G, 960 + 2 * G + LAB],
};
export const [W, H] = SZ[PAGE];
export const FPS = 30, DUR = 1;

const frame = (x, inner, label) => lab(label, x, LAB - 6, 18, "#fff") + `<svg x="${x}" y="${LAB + G}" width="540" height="960" viewBox="0 0 1080 1920" overflow="hidden"><rect width="1080" height="1920" fill="#000"/>${inner}</svg>`;
function p01Frame(t) {
  const P = loadPlate("p01"), keys = [[0, 0.5, 0.5, 1.10, "push"], [2.6, 0.47, 0.47, 1.22]], cam = cam25(keys, t, { P, seed: 1 });
  return drawPlate(P, cam, [{ at: "far", svg: (xf) => canvasFx(t, { plateCam: xf }) }]);
}
function p03Frame(t) {
  const P = loadPlate("p03"), keys = [[0, 0.54, 0.50, 1.12], [2.2, 0.48, 0.51, 1.14]], cam = cam25(keys, t, { P, seed: 18 });
  const spot = P.regions.tentSpot, cx = (spot[0][0] + spot[1][0]) / 2, gy = spot[2][1] - 30, sc = 0.42 * P.w / 904;
  return drawPlate(P, cam, [
    { at: "far", svg: birds(t, { from: [-60, 330], to: [1000, 240], t0: 0.3, dur: 3, n: 5, size: 24 }) },
    { at: "near", svg: tentPiece("A", "COLLAPSE", t, { x: cx, y: gy, scale: sc, light: "DAWN", t0: 0.6 }) },
    { at: "mid", svg: mistBands(t, { y: 940, h: 46, x0: -40, x1: 980, in: { t0: 0.4, dur: 2.0 } }) },
    { at: "near", svg: ripples(t, { kind: "dashes", rect: [0, 1000, 941, 1500], n: 16 }) + ripples(t, { at: [520, 1180], every: 0.8, v: 50 })
      + glints(t, { rect: [0, 990, 941, 1300], n: 10, size: 18 }) + glints(t, { pts: [[300, 1100]], at: [1.2], size: 30 }) },
  ]);
}

export function draw() {
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#1a1a1a"/>`;
  if (PAGE === 1 || PAGE === 2) {
    const v = PAGE === 1 ? "A" : "B";
    s += grid(STATES.map((st) => ({ name: `${v} ${st}`, items: TIMES[st].map((t) => ({ label: `t ${t}${st === "COLLAPSE" ? ` (u ${(t / 1.5).toFixed(2)})` : ""}`, svg: tentPiece(v, st, t) })) })));
  } else if (PAGE === 3) {
    const rows = [];
    for (const v of ["flatHigh", "flatLow"]) for (const st of ["FLAT", "SHAKE", "BULGE"]) rows.push({ name: `${v} ${st}`, items: TIMES[st].map((t) => ({ label: `t ${t}`, svg: tentPiece(v, st, t, { x: PIECES.A.anchor[0], y: PIECES.A.anchor[1] }) })) });
    rows.push({ name: "flatLow ground", items: [0, 1.25, 2.5].map((t) => ({ label: `t ${t} ground: true`, svg: tentPiece("flatLow", "FLAT", t, { x: PIECES.A.anchor[0], y: PIECES.A.anchor[1], ground: true }) })) });
    s += grid(rows);
  } else if (PAGE === 4) {
    const us = [0, 0.3, 0.6, 0.77, 1];
    s += grid([["A", "A", {}], ["A DAWN", "A", { light: "DAWN" }], ["B", "B", {}]].map(([name, v, o]) => ({ name, items: us.map((u) => ({ label: `u ${u}`, svg: tentPiece(v, "COLLAPSE", u * 1.5, o) })) })));
  } else if (PAGE === 5) {
    [0, 0.4, 0.9, 2.0].forEach((t, i) => { s += frame(G + i * (540 + G), p01Frame(t), `p01 canvasFx t ${t}`); });
  } else {
    [0.4, 1.2, 2.0, 2.8].forEach((t, i) => { s += frame(G + i * (540 + G), p03Frame(t), `p03 fx2d t ${t}`); });
  }
  return s + "</svg>";
}
