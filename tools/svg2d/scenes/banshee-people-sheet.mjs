// The Banshee, the people: design sheets for Nora, Granny, their props and the viewer's feet (spec storyboards/series/legend/banshee/DESIGN-PEOPLE.md).
// One module; the env var BPSHEET picks what the page shows (labels live only on sheets, never inside the art cells):
//   BPSHEET=turn        "people-sheet" part 1: turnaround (front / true 3/4 / side / back): Nora night, Nora day, Granny; then the four light states
//   BPSHEET=faces       part 2: every expression key of the spec (a key with several states = several cells), Nora then Granny
//   BPSHEET=poses       part 3: the poses by shot, Nora then Granny (+ the two-person shots 14 and 25, the bed, the palms, the viewer's feet)
//   BPSHEET=props       "props-people" sheet: silver comb (hairs, glint), tongs whole / hot / crushed, wooden comb, knitting, and each in a hand
//   BPSHEET=phone       "phone-people" sheet: turnaround + key faces in 360 x 640 cells (what a phone shows)
//   BPSHEET=check       a timeline of poses (one per second) for tools/svg2d/armcheck.mjs and headcheck.mjs; draw(t) shows pose number floor(t)
// Render (repo root; a still is named <out>-<t>.png, here t = 0.5):
//   BPSHEET=turn node tools/svg2d/render.mjs tools/svg2d/scenes/banshee-people-sheet.mjs <dir>/turn.mp4 --stills 0.5 --dir <dir>
// Checks:  BPSHEET=check node tools/svg2d/armcheck.mjs tools/svg2d/scenes/banshee-people-sheet.mjs --lib tools/svg2d/lib/legend-banshee-people.mjs
//          BPSHEET=check node tools/svg2d/headcheck.mjs tools/svg2d/scenes/banshee-people-sheet.mjs --lib tools/svg2d/lib/legend-banshee-people.mjs
import * as B from "../lib/legend-banshee-people.mjs";
const MODE = process.env.BPSHEET || "turn";
export const FPS = 30;
const CW = 640, LAB = 64, GAP = 0;
const BGS = { W: "#8d8b94", F: "#4a3f5e", E: "#2e3a66", M: "#c9bfa4", D: "#9a9aa0" };
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const txt = (x, y, s, sz = 17, w = 400, fill = "#15111d", anchor = "start") => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="Inter, DejaVu Sans, sans-serif" font-size="${sz}" font-weight="${w}" fill="${fill}">${esc(s)}</text>`;
const rect = (x, y, w, h, fill, extra = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
const cellBox = (x, y, w, h, inner) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" overflow="hidden">${inner}</svg>`;
const LABFILL = (bg) => (bg === BGS.E || bg === BGS.F ? "#e8e4f2" : "#15111d");
const label = (x, y, a, b, bg) => txt(x + 10, y + 26, a, 20, 700, LABFILL(bg)) + (b ? txt(x + 10, y + 52, b, 15, 400, LABFILL(bg)) : "");
const floorLine = (cw, y, bg) => `<line x1="20" y1="${y}" x2="${cw - 20}" y2="${y}" stroke="${bg === BGS.W ? "#6f6d77" : "#00000055"}" stroke-width="2"/>`;
const SPEC_SHOTS = {
  "N-frozen": "1", "N-tears": "2", "N-beam": "7", "N-admire": "8", "N-guilty": "11, 12", "N-listen": "13, 14, 16", "N-gasp": "15, 17", "N-brave": "19, 20", "N-terror": "21, 22", "N-hollow": "23, 24", "N-relief": "25, 26",
  "N-protest": "27", "N-dread": "28, 29", "N-caught": "30, 31", "N-no": "33, 35", "N-guard": "36 start", "N-vigil": "36", "N-asleep": "37", "N-wake": "38",
  "G-knit": "10 start", "G-hears": "10", "G-asks": "11", "G-burned": "12", "G-warns": "14", "G-jump": "15", "G-quick": "16", "G-steady": "19, 20", "G-strain": "21", "G-relief": "25", "G-knows": "26, 27", "G-calm": "32",
  "G-smile": "33", "G-fond": "34", "G-peace": "35", "G-rest": "36, 37",
};
const STATE_NOTE = {
  "N-frozen": ["eyes on nothing", "slides to the window"], "N-tears": ["lips pressed", "lips parted, trembling"], "N-guilty": ["up at Granny", "down at the comb"], "N-listen": ["on Granny's face", "on her own fist"], "N-brave": ["steady", "far eye squeezed (20)"],
  "N-hollow": ["travelling tongs", "double blink"], "N-caught": ["rigid", "one brow drops"], "N-no": ["corners down", "silent sob"], "N-vigil": ["0.9", "0.6", "0.3"], "N-wake": ["0.4", "1.0", "1.25"], "G-knows": ["looking out", "down at the latch"], "G-rest": ["0.5", "shut"],
};
let W0 = 1080, H0 = 1920, DUR0 = 1;
const faceList = (tab, who) => { const L = []; for (const k of Object.keys(tab)) { const v = tab[k]; if (Array.isArray(v)) v.forEach((e, i) => L.push([k, i, e])); else L.push([k, -1, v]); } return L; };

// ---------------------------------------------------------------- layout per mode
const TURN_H = 1480;
const turnRows = [["nora", "night", "W", "Nora, night costume (nightdress + moss-green shawl), warm light"], ["nora", "day", "D", "Nora, day costume (madder-red dress, apron, boots), day mist"], ["granny", "x", "W", "Granny, warm light"]];
const lightRows = [["nora", "night", ["W", "F", "E", "M"]], ["granny", "x", ["W", "F", "E", "M"]]];
let FACES_N, FACES_G;
if (MODE === "turn") { W0 = 4 * CW; H0 = (turnRows.length + lightRows.length) * (TURN_H + LAB); }
else if (MODE === "faces") { FACES_N = faceList(B.NORA_KEYS, "nora"); FACES_G = faceList(B.GRANNY_KEYS, "granny"); W0 = 8 * 320; H0 = (Math.ceil(FACES_N.length / 8) + Math.ceil(FACES_G.length / 8)) * (380 + 56) + 100; }
const POSE_CELL = [600, 940];
const NORA_ORDER = Object.keys(B.NORA_POSES).filter((k) => k !== "stand"), GRANNY_ORDER = Object.keys(B.GRANNY_POSES).filter((k) => k !== "stand");
const EXTRA_CELLS = 6;   // two-person 14, 25 + bed shot 1, bed shot 2, palms 29, feet
if (MODE === "poses") { W0 = 6 * POSE_CELL[0]; H0 = (Math.ceil(NORA_ORDER.length / 6) + Math.ceil(GRANNY_ORDER.length / 6) + 1) * (POSE_CELL[1] + LAB); }
if (MODE === "props") { W0 = 4 * 560; H0 = 4 * 760 + 3 * 0; }
if (MODE === "phone") { W0 = 4 * 360; H0 = 5 * 640; }
const CHECK = [];
if (MODE === "check") {
  for (const k of NORA_ORDER) CHECK.push(["nora", k]);
  for (const k of GRANNY_ORDER) CHECK.push(["granny", k]);
  for (const v of ["front", "3q", "side", "back"]) { CHECK.push(["nora", "stand", v]); CHECK.push(["granny", "stand", v]); }
  CHECK.push(["nora", "stand", "front", "day"]);
  DUR0 = CHECK.length;
  W0 = 1080; H0 = 1920;
}
export const W = W0, H = H0, DUR = DUR0;
export const TIMELINE = MODE === "check" ? CHECK.map(([w, p, v, c], i) => ({ id: `${w}:${p}${v ? ":" + v : ""}${c ? ":" + c : ""}`, at: i, end: i + 1 })) : [{ id: "sheet", at: 0, end: 1 }];

const stNora = (o) => ({ ...o });
function turn() {
  let b = "";
  let y = 0;
  for (const [who, cos, lt, name] of turnRows) {
    const bg = BGS[lt];
    ["front", "3q", "side", "back"].forEach((v, c) => {
      const x = c * CW, k = 9;
      let inner = rect(0, 0, CW, TURN_H, bg) + floorLine(CW, TURN_H - 60, bg);
      const o = { x: CW / 2, y: TURN_H - 60, k, view: v, light: lt, key: -1, shadow: true };
      if (who === "nora") inner += B.nora({ ...o, costume: cos, comb: cos === "day" }).svg; else inner += B.granny({ ...o, thread: true }).svg;
      b += cellBox(x, y, CW, TURN_H, inner) + label(x, y + TURN_H, `${who === "nora" ? "Nora" : "Granny"} - ${{ front: "front", "3q": "true 3/4", side: "side", back: "back" }[v]}`, c === 0 ? name : "", bg);
    });
    y += TURN_H + LAB;
  }
  for (const [who, cos, lts] of lightRows) {
    lts.forEach((lt, c) => {
      const bg = BGS[lt], x = c * CW;
      let inner = rect(0, 0, CW, TURN_H, bg) + floorLine(CW, TURN_H - 60, bg);
      const o = { x: CW / 2, y: TURN_H - 60, k: 9, view: "3q", light: lt, key: lt === "E" ? 1 : -1, shadow: true };
      inner += who === "nora" ? B.nora({ ...o, costume: cos }).svg : B.granny({ ...o, thread: true }).svg;
      b += cellBox(x, y, CW, TURN_H, inner) + label(x, y + TURN_H, `${who === "nora" ? "Nora" : "Granny"} - light ${lt}`, { W: "firelight + candle", F: "fire only: shades 15 % deeper, cold rim", E: "embers + moon: cold fills, hearth rim", M: "morning, pale gold rim" }[lt], bg);
    });
    y += TURN_H + LAB;
  }
  return rect(0, 0, W, H, "#15111d") + b;
}
function faces() {
  let b = rect(0, 0, W, H, "#15111d");
  b += txt(14, 38, "Nora: every expression key (spec section 2)", 24, 700, "#e8e4f2");
  const cell = (x, y, who, [k, i, e]) => {
    const bg = BGS.W;
    const o = { x: 160, y: 232, k: 10.5, yaw: 0, light: "W", expr: e, key: -1 };
    const hd = who === "nora" ? B.noraHead(o) : B.grannyHead(o);
    const note = i >= 0 ? (STATE_NOTE[k] || [])[i] || `state ${i + 1}` : "";
    return cellBox(x, y, 320, 380, rect(0, 0, 320, 380, bg) + hd.svg) + txt(x + 8, y + 380 + 20, k + (i >= 0 ? ` (${i + 1})` : ""), 17, 700, "#e8e4f2") + txt(x + 8, y + 380 + 40, `shot ${SPEC_SHOTS[k] || ""}${note ? " - " + note : ""}`, 13, 400, "#bfb8d6");
  };
  let y = 60;
  FACES_N.forEach((it, i) => { b += cell((i % 8) * 320, y + Math.floor(i / 8) * 436, "nora", it); });
  y += Math.ceil(FACES_N.length / 8) * 436 + 40;
  b += txt(14, y - 10, "Granny: every expression key (spec section 3)", 24, 700, "#e8e4f2");
  FACES_G.forEach((it, i) => { b += cell((i % 8) * 320, y + Math.floor(i / 8) * 436, "granny", it); });
  return b;
}
// stand-ins for the sheets only (the sets library owns the real ones)
const chairSvg = (k, floor, cx) => {   // the sheet's rocking-chair stand-in (the sets library owns the real one): turned back posts, three slats, arms, seat 44 high, rockers
  const w = 3.5 / k, wd = "#7a5a44", wl = "#a07a5c", st = `stroke="#15111d" stroke-width="${w.toFixed(3)}" stroke-linejoin="round" stroke-linecap="round"`;
  const bar = (x, y, ww, hh, c = wd) => `<rect x="${x}" y="${y}" width="${ww}" height="${hh}" rx="0.6" fill="${c}" ${st}/>`;
  return `<g transform="translate(${cx},${floor}) scale(${k})">`
    + `<path d="M-24,-3.5 Q-4,2 22,-3.5 L22,-1.2 Q-4,4.6 -24,-1.2 Z" fill="#5a3f30" ${st}/>`   // the rocker
    + bar(-24, -44, 3.4, 42) + bar(15, -44, 3.4, 42, wl)   // back and front legs
    + bar(-25.6, -112, 3.8, 70) + [-100, -88, -76].map((y) => bar(-25, y, 3, 2.6, wl).replace('width="3"', 'width="3"')).join("") + bar(-26.4, -113.5, 5.4, 3.6, wl)   // back post, slats, top rail
    + bar(-24, -68, 42, 3 , wl) + bar(13.5, -68, 4.2, 25, wl)   // arm and its front post
    + bar(-24, -46.4, 42, 3.4, wd)   // seat
    + `</g>`;
};
function poses() {
  let b = rect(0, 0, W, H, "#15111d");
  const [cw, ch] = POSE_CELL;
  const cellAt = (list, who, row0) => list.forEach((name, i) => {
    const x = (i % 6) * cw, y = row0 + Math.floor(i / 6) * (ch + LAB), P = (who === "nora" ? B.NORA_POSES : B.GRANNY_POSES)[name];
    const lt = P.light ?? (P.costume === "day" ? "D" : "W"), bg = BGS[lt], k = 5.7, fy = ch - 56, seatedLow = !!P.seated && who === "granny";
    let inner = rect(0, 0, cw, ch, bg) + floorLine(cw, fy, bg);
    const o = { x: cw / 2 - (P.seated && who === "granny" ? 20 : 0), y: fy, k, light: lt, key: lt === "E" ? 1 : -1, shadow: true };
    if (seatedLow && /g(10|11|12|14|32|33|34|35|36)/.test(name)) inner += chairSvg(k, fy, o.x + 6).replace(/stroke="#15111d" stroke-width="0.5"/g, "stroke=\"#15111d\" stroke-width=\"0.6\"");
    const r = who === "nora" ? B.nora({ ...o, pose: name }) : B.granny({ ...o, pose: name });
    inner += r.svg;
    b += cellBox(x, y, cw, ch, inner) + label(x, y + ch, name, `${who === "nora" ? "Nora" : "Granny"} - ${P.expr ? (Array.isArray(P.expr) ? P.expr[0] : P.expr) : ""} - light ${lt}`, bg);
  });
  cellAt(NORA_ORDER, "nora", 0);
  const r2 = Math.ceil(NORA_ORDER.length / 6) * (ch + LAB);
  cellAt(GRANNY_ORDER, "granny", r2);
  const r3 = r2 + Math.ceil(GRANNY_ORDER.length / 6) * (ch + LAB);
  // extras: shot 14 (two people), shot 25 (the hug), the bed (1, 2), the palms (29), the viewer's feet (40, 41)
  const ex = (i, bg, inner, a, c) => { b += cellBox(i * cw, r3, cw, ch, rect(0, 0, cw, ch, bg) + inner) + label(i * cw, r3 + ch, a, c, bg); };
  {   // 14: Granny's two hands round Nora's fist
    const k = 6.4, fy = ch - 56, nx = 250, gx = 410;
    const N = B.nora({ x: nx, y: fy, k, view: "3q", light: "W", pose: "n14-fist", shadow: true });
    const G = B.granny({ x: gx, y: fy, k, view: "3q", flip: true, light: "W", seated: true, hip: [0, -28, 0], lean: 22, expr: "G-warns", thread: true, hand: "simple", W: { R: [-4, 70, 36], L: [4, 70, 36] }, H: { R: "grip", L: "grip" }, legs: { R: { A: [-8, 4.5, 30] }, L: { A: [8, 4.5, 30] } } });
    ex(0, BGS.W, chairSvg(k, fy, gx + 4) + N.svg + G.svg, "shot 14 (two people)", "Granny's hands fold Nora's fingers over the comb");
  }
  {   // 25: the hug
    const k = 6.4, fy = ch - 56;
    const G = B.granny({ x: 360, y: fy, k, view: "3q", flip: true, pose: "g25-hug", light: "E", key: 1, shadow: true });
    const N = B.nora({ x: 300, y: fy, k, view: "3q", pose: "n25-hug", light: "E", key: 1, shadow: true });
    ex(1, BGS.E, floorLine(cw, fy, BGS.E) + G.svg + N.svg, "shot 25 (two people)", "the hug");
  }
  { const k = 7; ex(2, BGS.F, B.noraBed({ x: 300, y: 420, k, light: "F", quilt: true, expr: "N-frozen", exprState: 0 }).svg, "shot 1 (bed)", "N-frozen, FRAME 0"); }
  { const k = 17; ex(3, BGS.F, B.noraBed({ x: 250, y: 380, k, light: "F", quilt: true, expr: "N-tears", exprState: 1, close: true }).svg, "shot 2 (bed, close)", "N-tears"); }
  { ex(4, BGS.F, B.noraPalms({ x: cw / 2, y: ch - 30, k: 30, light: "F", palmMarks: 1 }).svg, "shot 29 (palms)", "palmMarks 1, one tear"); }
  { ex(5, "#2a2f3a", B.feet({ x: cw / 2, y: ch / 2 + 120, k: 20, pose: "walk", step: 0.3, light: "S" }).svg + B.feet({ x: cw / 2 + 0, y: 190, k: 12, pose: "stop" }).svg, "shots 40, 41 (feet)", "walk / stop, street lamp"); }
  return b;
}
function props() {
  let b = rect(0, 0, W, H, "#15111d");
  const CWp = 560, CHp = 760;
  const cell = (i, j, bg, inner, a, c) => { b += cellBox(i * CWp, j * CHp, CWp, CHp, rect(0, 0, CWp, CHp, bg) + inner) + label(i * CWp, j * CHp + CHp - 56, a, c, bg); };
  const g = (x, y, k, s, rot = 0) => `<g transform="translate(${x},${y}) rotate(${rot}) scale(${k})">${B.inkPx(s, k)}</g>`;   // ink in screen px (B1)
  // row 0: silver comb
  cell(0, 0, BGS.W, g(280, 120, 38, B.silverComb({ light: "W", glint: 0.35, sparkle: 1 })) + g(280, 520, 18, B.silverComb({ light: "W", hairs: "white", hairLen: 30, wet: true, reach: 0.4, reachDeg: 20, glint: 0.7 }), 0), "silver comb, warm (5, 6)", "11 x 8.5, tooth 4 broken, glint + sparkle; below: white hairs, wet beads");
  cell(1, 0, BGS.E, g(280, 130, 38, B.silverComb({ light: "N", glint: 0.5 })) + g(280, 430, 28, B.silverComb({ light: "S", glint: 0.8, sparkle: 1, hairs: "white", hairLen: 28, dir: 100, reach: 0.9, reachDeg: 100 })), "silver comb, night + street lamp", "41: the white hairs lean down the street");
  cell(2, 0, "#c4ccc8", g(280, 130, 38, B.silverComb({ light: "D" })) + g(280, 430, 30, B.silverComb({ light: "M", hairs: "grey", hairLen: 11, dir: 100 })), "silver comb, day / morning + grey hairs (39)", "grey hairs crimped, dry, short");
  cell(3, 0, BGS.W, g(150, 140, 40, B.woodenComb({ light: "W", thread: 10 })) + g(150, 420, 26, B.woodenComb({ light: "E" })), "Granny's wooden comb (33-36)", "14 x 6.2, thumb hollow, ring-and-dot marks, red thread loop");
  // row 1: tongs
  cell(0, 1, BGS.F, g(280, 110, 9.5, B.tongs({ state: "whole", heat: 0 }), 0) + g(130, 110, 4.2, B.tongs({ state: "whole", heat: 1 })) + g(430, 110, 4.2, B.tongs({ state: "whole", heat: 0.5, squeeze: 1 })), "iron tongs, whole (10, 16, 19-21)", "cold | hot heat 1 | heat 0.5, pads shut");
  cell(1, 1, BGS.F, g(200, 70, 8.4, B.tongs({ state: "crushed", cool: 0, steam: 1 })) + g(430, 70, 8.4, B.tongs({ state: "crushed", cool: 1, steam: 0 })), "iron tongs, crushed (23, 24)", "grooves glow (cool 0) | cooled (cool 1)");
  cell(2, 1, BGS.W, g(280, 300, 10, B.knitting({ light: "W", ball: [-16, 12], loop: 0.1 })), "knitting (10-12)", "two bone needles 22, 10 cm of red rib, ball of wool");
  // row 2/3: in-hand proofs
  const inHand = (i, j, bg, fn, a, c, k = 16) => { const probe = fn({ x: 0, y: 0, k }); const A = probe.A; const x = CWp / 2 - A.R.x, y = CHp / 2 - 40 - A.R.y; const r = fn({ x, y, k }); cell(i, j, bg, r.svg, a, c); };
  inHand(0, 2, BGS.W, (o) => B.nora({ ...o, view: "3q", light: "W", costume: "night", hand: "simple", W: { R: [-8, 106, 28] }, H: { R: "pinch" }, prop: { R: { make: "silverComb", rot: 12, off: [5, 1.7], glint: 0.4 } } }), "in-hand proof: H4 pinch (silver comb)", "front 3/4");
  inHand(1, 2, BGS.W, (o) => B.nora({ ...o, view: "side", light: "W", costume: "night", hand: "simple", W: { R: [-8, 106, 28] }, H: { R: "pinch" }, prop: { R: { make: "silverComb", rot: 12, off: [5, 1.7], glint: 0.4 } } }), "in-hand proof: H4 pinch (silver comb)", "side");
  inHand(2, 2, BGS.W, (o) => B.nora({ ...o, view: "3q", light: "W", costume: "night", hand: "simple", W: { R: [-8, 100, 26] }, H: { R: "hold" }, prop: { R: { make: "silverComb", rot: 70, off: [0, 1.4], hairs: "white", hairLen: 14 } } }), "in-hand proof: H5 hold (silver comb in use)", "front 3/4: thumb on the back");
  inHand(3, 2, BGS.W, (o) => B.nora({ ...o, view: "side", light: "W", costume: "night", hand: "simple", W: { R: [-8, 100, 26] }, H: { R: "hold" }, prop: { R: { make: "silverComb", rot: 70, off: [0, 1.4] } } }), "in-hand proof: H5 hold", "side");
  inHand(0, 3, BGS.F, (o) => B.nora({ ...o, view: "3q", light: "F", costume: "night", hand: "simple", W: { R: [-6, 88, 30] }, H: { R: "hold" }, prop: { R: { make: "tongs", rot: -90, o: { heat: 0.8 }, bar: 3.2, barFill: "#cfae7c" } } }), "in-hand proof: H2 grip (tongs, rag)", "front 3/4, the plane of the arms faces the camera", 11);
  inHand(1, 3, BGS.F, (o) => B.nora({ ...o, view: "side", light: "F", costume: "night", hand: "simple", W: { R: [-6, 88, 30] }, H: { R: "hold" }, prop: { R: { make: "tongs", rot: -90, o: { heat: 0.8 }, bar: 3.2, barFill: "#cfae7c" } } }), "in-hand proof: H2 grip (tongs)", "side", 11);
  inHand(2, 3, BGS.W, (o) => B.granny({ ...o, view: "3q", light: "W", hand: "simple", W: { R: [-8, 96, 28] }, H: { R: "hold" }, prop: { R: { make: "woodenComb", rot: 70, off: [-0.5, 1] } } }), "in-hand proof: H5 hold (wooden comb)", "front 3/4");
  inHand(3, 3, BGS.W, (o) => B.granny({ ...o, view: "side", light: "W", hand: "simple", W: { R: [-8, 96, 28] }, H: { R: "hold" }, prop: { R: { make: "woodenComb", rot: 70, off: [-0.5, 1] } } }), "in-hand proof: H5 hold (wooden comb)", "side");
  return b;
}
function phone() {
  let b = rect(0, 0, W, H, "#15111d");
  const PW = 360, PH = 640;
  const rows = [["nora", "night", "W"], ["nora", "day", "D"], ["granny", "x", "W"]];
  rows.forEach(([who, cos, lt], r) => ["front", "3q", "side", "back"].forEach((v, c) => {
    const bg = BGS[lt], k = who === "nora" ? 3.7 : 3.5;
    let inner = rect(0, 0, PW, PH, bg) + floorLine(PW, PH - 30, bg);
    const o = { x: PW / 2, y: PH - 30, k, view: v, light: lt, key: -1, shadow: true };
    inner += who === "nora" ? B.nora({ ...o, costume: cos, comb: cos === "day" }).svg : B.granny({ ...o, thread: true }).svg;
    b += cellBox(c * PW, r * PH, PW, PH, inner);
  }));
  const keys = [["nora", "N-terror"], ["nora", "N-beam"], ["nora", "N-tears", 1], ["nora", "N-brave"], ["granny", "G-warns"], ["granny", "G-burned"], ["granny", "G-smile"], ["granny", "G-strain"]];
  keys.forEach(([who, k, st], i) => {
    const tab = who === "nora" ? B.NORA_KEYS : B.GRANNY_KEYS, e0 = tab[k], e = Array.isArray(e0) ? e0[st ?? 0] : e0, o = { x: PW / 2, y: 250, k: 11, yaw: 0, light: "W", expr: e, key: -1 };
    const hd = who === "nora" ? B.noraHead(o) : B.grannyHead(o);
    b += cellBox((i % 4) * PW, (3 + Math.floor(i / 4)) * PH, PW, PH, rect(0, 0, PW, PH, BGS.W) + hd.svg + txt(10, PH - 16, k, 18, 700));
  });
  return b;
}
function check(t) {
  const i = Math.min(CHECK.length - 1, Math.floor(t)), [who, pose, view, cos] = CHECK[i];
  const o = { x: 540, y: 1700, k: 10, pose, light: "W" };
  if (view) o.view = view;
  if (cos) { o.costume = cos; o.light = "D"; }
  const r = who === "nora" ? B.nora(o) : B.granny(o);
  return rect(0, 0, W, H, "#8d8b94") + r.svg;
}
export function draw(t) {
  B.resetIds();
  let body;
  if (MODE === "turn") body = turn(); else if (MODE === "faces") body = faces(); else if (MODE === "poses") body = poses(); else if (MODE === "props") body = props(); else if (MODE === "phone") body = phone(); else body = check(t);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${body}</svg>`;
}
export function probe() { return { faces: [], captions: [] }; }
