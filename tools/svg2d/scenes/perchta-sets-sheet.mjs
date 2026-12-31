// Frau Perchta set design sheets (T1, 2 Dec 2026). One module; the env var PSHEET picks what the page shows:
//   PSHEET=still (default)  t = index + 0.5 -> one set still, full 1080x1920 (the measuring pass reads these PNGs)
//   PSHEET=sets   sheet 1: every set in every light state, a label UNDER each cell (labels only on the sheet)
//   PSHEET=props  sheet 2: every prop at a readable size, the bowl in all three states, footShadows on the pale band
//   PSHEET=phone  every set still at 360x640 side by side, no labels
// Render (from the repo root; a still is named <out>-<t>.png):
//   PSHEET=sets  node tools/svg2d/render.mjs tools/svg2d/scenes/perchta-sets-sheet.mjs /tmp/claude-0/perchta/sets/sheet-sets.mp4 --stills 0.5 --dir /tmp/claude-0/perchta/sets
//   PSHEET=still node tools/svg2d/render.mjs tools/svg2d/scenes/perchta-sets-sheet.mjs /tmp/claude-0/perchta/sets/still.mp4 --stills 0.5,1.5,... --dir /tmp/claude-0/perchta/sets/stills
import * as S from "../lib/legend-perchta-sets.mjs";
const MODE = process.env.PSHEET || "still";
export const FPS = 30, DUR = 30;
const T0 = 2.0;   // the fixed time every sheet cell is drawn at (flame, straw, steam)
export const STILLS = [
  { id: "S1-shut", name: "S1 bedroom - moonBed - door shut", note: "room 340 wide: Leni side-on (170 x 85), Sepp end-on, beams converge on the door; love: carved horse / frost ferns / nightcap", night: 1, vig: 0.34, f: (t) => S.bedroom(S.CAM.bedroom, t, { footShadow: 0, straw: null }) },
  { id: "S1-ajar", name: "S1 bedroom - moonBed - door ajar (0.45)", note: "love: herb bunch on the high beam / crucifix with a rosary / clogs under Sepp's bed", night: 1, vig: 0.34, f: (t) => S.bedroom(S.CAM.bedroom, t, { door: 0.45, latch: 1 }) },
  { id: "S1-window", name: "S1 bedroom - moonBedWindowOpen - window open", note: "cold blue wash + snow dust + the horse still on the sill", night: 1, vig: 0.34, f: (t) => S.bedroom(S.CAM.bedroom, t, { light: "moonBedWindowOpen", window: 1, puff: 0.9, door: 0.45, latch: 1 }) },
  { id: "S1a", name: "S1a floor at the door (shot 2), 10.7 px/cm", note: "camera 0.9 m high, 1.1 m from the door, pitched 40 deg: rail y 380-470, band 40 px, goose shadow 520 px; love: mouse hole / knot hole / a lost button", night: 1, vig: 0.3, f: (t) => S.bedFloor(S.CAM.bedFloor, t, { footShadow: 40, straw: T0 }) },
  { id: "S1b", name: "S1b latch (shot 3), latch half lifted", note: "love: the heart glows moon-blue / hand-worn bare wood by the latch / iron nail heads + keeper", night: 1, vig: 0.6, f: (t) => S.latch(S.CAM.latch, t, { latch: 0.6 }) },
  { id: "S1c", name: "S1c door gap (shot 4), 12.5 px/cm", note: "the hall is PALE (#b9cdf0 floor to #8f9bd0 at h 150); gap 24 cm = 300 px; love: the hall window's pane patch / the door's thick edge", night: 1, vig: 0.34, f: (t) => S.doorGap(S.CAM.doorGap, t, { dim: 0.1 }) },
  { id: "S2", name: "S2 kitchen - stoveEve", note: "love: dried wreath / cat-scratched bench leg / spoon rack (+ crucifix corner, lemon on the fish)", night: 0, vig: 0.5, f: (t) => S.kitchen(S.CAM.kitchen, t, { light: "stoveEve", flame: t }) },
  { id: "S2b", name: "S2b window from inside (shot 8)", note: "the open window 80 % of the width, the bowl on the outer sill, 5 print pairs out of the tree line (goose 45 to 110 px, rim #f0d0ff)", night: 0, vig: 0.4, f: (t) => S.windowIn(S.CAM.windowIn, t, {}) },
  { id: "S3-full", name: "S3 sill - dawnSill - bowl full (night 3)", note: "pushed in 1.3x on the bowl (365 px); love: icicles of every length / thawed breath-heart / sparrow tracks", night: 0, vig: 0.4, f: (t) => S.sillOut(S.CAM.sillOut, t, { bowl: "full", night: 3 }) },
  { id: "S3-clean", name: "S3 licked (night 3), seen from the window", note: "camera 1.75 m up, pitched 55 deg: the bowl on the sill cap, the print pair in the ground snow, toes to the house", night: 0, vig: 0.4, f: (t) => S.sillOut(S.CAM.sillDown, t, { bowl: "clean", night: 3 }) },
  { id: "S3-n7", name: "S3 licked, night 7 (cap 9 cm)", note: "same frame, the pair turned -25 deg", night: 0, vig: 0.4, f: (t) => S.sillOut(S.CAM.sillDown, t, { bowl: "clean", night: 7 }) },
  { id: "S3-n11", name: "S3 licked, night 11 (cap 15 cm)", note: "same frame, the pair turned +30 deg", night: 0, vig: 0.4, f: (t) => S.sillOut(S.CAM.sillDown, t, { bowl: "clean", night: 11 }) },
  { id: "S3-dusk", name: "S3 sill - duskSill (shot 8) - bowl full", note: "the same magenta-violet dusk as the S2 window, lilac snow, breath-heart in the frost", night: 0, vig: 0.4, f: (t) => S.sillOut(S.CAM.sillOut, t, { light: "duskSill", bowl: "full", night: 3 }) },
  { id: "S4", name: "S4 kitchen - sunMorning", note: "love: dust motes in the sunbeam / geranium on the sill / the stove cooled to a dull glow", night: 0, vig: 0.28, f: (t) => S.kitchen(S.CAM.kitchen, t, { light: "sunMorning" }) },
  { id: "S5", name: "S5 house outside - moonOutside", note: "love: crossed star-sparkles / geraniums in the window box / snow bands on the fir + fence caps", night: 1, vig: 0.3, f: (t) => S.houseOut(S.CAM.houseOut, t, {}) },
];
const FS = { sets: [2380, 2840], props: [2340, 1960], phone: [3000, 1320], still: [1080, 1920] }[MODE] || [1080, 1920];
export const W = FS[0], H = FS[1];
const defsOnce = S.defs();
const cellSvg = (st, x, y, w, h, t) => { S.resetIds(); const r = st.f(t); return `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 1080 1920" preserveAspectRatio="none" overflow="hidden">${r.svg}${S.vignette(st.vig)}${S.grade()}</svg>`; };
const txt = (x, y, s, sz = 17, w = 400, fill = "#2a2238", fam = "Inter, DejaVu Sans, sans-serif") => `<text x="${x}" y="${y}" font-family="${fam}" font-size="${sz}" font-weight="${w}" fill="${fill}">${s.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</text>`;
function sheetSets() {
  const cols = 5, cw = 440, ch = Math.round(cw * 1920 / 1080), pad = 24, lab = 108;
  let b = rect(0, 0, W, H, "#ece4f2");
  b += txt(pad, 38, "Frau Perchta - SETS (S1 bedroom, S1a/b/c closes, S2 kitchen, S3 sill, S4 morning, S5 house) - labels live only on this sheet", 22, 700);
  STILLS.forEach((st, i) => {
    const c = i % cols, r = Math.floor(i / cols), x = pad + c * (cw + pad), y = 60 + r * (ch + lab + pad);
    b += cellSvg(st, x, y, cw, ch, T0);
    const words = st.note.split(" "), lines = [""]; words.forEach((wd) => { if ((lines[lines.length - 1] + " " + wd).length > 62) lines.push(wd); else lines[lines.length - 1] += (lines[lines.length - 1] ? " " : "") + wd; });
    b += txt(x, y + ch + 24, st.name, 17, 700) + lines.map((ln, li) => txt(x, y + ch + 48 + li * 18, ln, 13.5, 400, "#4a3f5a")).join("");
  });
  return b;
}
const rect = (x, y, w, h, fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;
function sheetPhone() {
  const cw = 360, ch = 640, pad = 14, cols = 8;
  let b = rect(0, 0, W, H, "#15101f");
  STILLS.forEach((st, i) => { const c = i % cols, r = Math.floor(i / cols); b += cellSvg(st, pad + c * (cw + pad), pad + r * (ch + pad), cw, ch, T0); });
  return b;
}
// props: each prop drawn on a warm paper cell at a size where it can be judged
function sheetProps() {
  const cw = 360, ch = 410, pad = 20, cols = 6;
  const P = [
    ["bowl 24 x 11, rim band 2.2 - full", (g) => S.bowl(g.x, g.y + 120, 12, { state: "full" })],
    ["bowl - half", (g) => S.bowl(g.x, g.y + 120, 12, { state: "half" })],
    ["bowl - licked clean", (g) => S.bowl(g.x, g.y + 120, 12, { state: "clean", tilt: 0.7 })],
    ["bowl - snow on it, seen low", (g) => S.bowl(g.x, g.y + 120, 12, { state: "full", snow: 1 })],
    ["pot 30 across (handles out) + ladle 38 long", (g) => S.pot(g.x - 40, g.y + 150, 6, { t: T0 }) + S.ladle(g.x + 100, g.y + 150, 6, { rot: -30 })],
    ["plate + fried fish", (g) => S.fishPlate(g.x, g.y + 40, 13, {})],
    ["sausage ring: open horseshoe, tied (hook)", (g) => S.sausageRing(g.x, g.y - 150, 8.6, { t: T0 })],
    ["sausage, bitten + loose string", (g) => S.sausage(g.x + 30, g.y + 40, 12, {})],
    ["sausage string alone (Sepp's pillow)", (g) => S.sausageString(g.x, g.y + 40, 14, {})],
    ["stool, seat 40 cm", (g) => S.stool(g.x, g.y + 150, 5.09, {})],
    ["straw bits, drifting on the floor", (g) => S.strawBits(g.x - 30, g.y + 60, 9, { t: 1.5, mode: "drift", n: 18, spread: 36, light: "moon" })],
    ["straw bits, falling", (g) => S.strawBits(g.x, g.y + 140, 4.6, { t: 0.9, mode: "fall", n: 22, spread: 50 })],
    ["knife (people lib: butcher's, no guard)", (g) => S.knife(g.x - 60, g.y + 40, 5.2, { ang: 90, glint: 0.55, light: "warm" })],
    ["chain (people lib: oval + bar links)", (g) => S.chain(g.x - 40, g.y - 90, 5.4, { out: 0.9, light: "warm" })],
    ["needle + straw sheaf (people lib)", (g) => S.needle(g.x - 90, g.y + 30, 7, { ang: 24, light: "warm" }) + S.strawSheaf(g.x + 40, g.y + 100, 7, { n: 14, light: "warm" })],
    ["holy lamp (Ewiges Licht)", (g) => S.holyLamp(g.x, g.y + 130, 16.5, { t: T0 })],
    ["window, closed, frost", (g) => S.windowPanes(g.x, g.y + 170, 5.2, { open: 0, frost: 1 })],
    ["window, opening inward + cold puff", (g) => S.windowPanes(g.x, g.y + 170, 5.2, { open: 0.7, puff: 1, t: T0 })],
    ["goose + shoe print (dawn snow)", (g) => rect2(g, "#ffd9cc") + S.goosePrint(g.x - 50, g.y + 170, 5.2, { tone: "dawn", ang: -12 }) + S.shoePrint(g.x + 110, g.y + 140, 5.2, { tone: "dawn", ang: 10 })],
    ["goose + shoe print (night snow)", (g) => rect2(g, "#5a72b0") + S.goosePrint(g.x - 50, g.y + 170, 5.2, { tone: "night", ang: 14, light: 315 }) + S.shoePrint(g.x + 110, g.y + 140, 5.2, { tone: "night", ang: -8, light: 315 })],
    ["foot shadows on the pale door band", (g) => S.footShadows(g.x, g.y - 70, 3.5, { w: 100, gap: 14, off: 0, spill: 1, stretch: 1.6 })],
    ["foot shadows, slid 60 px", (g) => S.footShadows(g.x, g.y - 70, 3.5, { w: 100, gap: 14, off: 60, spill: 1, stretch: 1.6 })],
    ["the same shapes, big (k 7)", (g) => S.footShadows(g.x, g.y + 80, 7, { w: 50, gap: 14, off: 0, spill: 1, stretch: 1.2 })],
  ];
  let b = rect(0, 0, W, H, "#ece4f2") + txt(pad, 36, "Frau Perchta - PROPS (every prop at readable size; one colour per object in every shot)", 22, 700);
  P.forEach(([name, f], i) => {
    const c = i % cols, r = Math.floor(i / cols), x = pad + c * (cw + pad), y = 56 + r * (ch + 56 + pad);
    S.resetIds();
    const g = { x: cw / 2, y: ch / 2 - 20 };
    const night = /foot shadows|night/.test(name);
    b += `<g transform="translate(${x},${y})"><svg width="${cw}" height="${ch}" viewBox="0 0 ${cw} ${ch}" overflow="hidden"><rect width="${cw}" height="${ch}" fill="${night ? "#34446e" : "#e8dcc8"}"/>${f(g)}</svg></g>`;
    b += txt(x, y + ch + 24, name, 16, 700);
  });
  return b;
}
const rect2 = (g, c) => `<rect x="0" y="0" width="360" height="410" fill="${c}"/>`;
export function draw(t) {
  S.resetIds();
  const wrapS = (b) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${defsOnce}${b}</svg>`;
  if (MODE === "sets") return wrapS(sheetSets());
  if (MODE === "props") return wrapS(sheetProps());
  if (MODE === "phone") return wrapS(sheetPhone());
  const i = Math.min(STILLS.length - 1, Math.floor(t)), st = STILLS[i], r = st.f(t);
  return wrapS(`${r.svg}${S.vignette(st.vig)}${S.grade()}`);
}
