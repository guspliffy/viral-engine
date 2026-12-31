// Tiktik folklore video: design sheets for the people (spec: storyboards/series/legend/tiktik/DESIGN-PEOPLE.md section 7).
// Pick the sheet with the SHEET env var (p1 turnaround | p2 poses | p3 faces | bursts | eye), one still per render:
//   SHEET=p1 node tools/svg2d/render.mjs tools/svg2d/scenes/tiktik-people-sheet.mjs out/tp.mp4 --stills 0.5 --dir out/tp
// All on #1b1530, no lettering anywhere (labels live in the file name / the report only).
import * as T from "../lib/legend-tiktik-people.mjs";
const SHEET = process.env.SHEET || "p1";
const SIZES = { p1: [3000, 2200], p2: [3000, 2600], p3: [2400, 1200], bursts: [2400, 1500], eye: [1080, 1920], held: [1080, 1920], ct: [2400, 800], p4: [3000, 2400], strip: [2160, 1980] };
export const [W, H] = SIZES[SHEET];
export const FPS = 30, DUR = 1;
const BG = "#1b1530";
const svg = (b) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="${BG}"/>${b}</svg>`;
const at = (x, y, k, inner) => `<g transform="translate(${x},${y}) scale(${k})">${inner}</g>`;
const ground = (x0, x1, y) => `<path d="M${x0},${y} H${x1}" stroke="#3a3060" stroke-width="2"/>`;

function p1() {
  let s = "";
  const who = ["lia", "ben", "lola", "sela"], views = [{ view: "f" }, { view: "q" }, { view: "s" }, { view: "b" }];
  who.forEach((w, r) => {
    const y0 = 60 + r * 520, gy = y0 + 500;
    s += ground(20, 2980, gy);
    views.forEach((v, j) => { s += at(j * 640 + 320, gy, 2.8, T.person(w, { ...v, belly: 1 })); });
    s += at(2780, y0 + 235, 9, T.headSvg(w, { smile: 0.15 }));
  });
  s += at(2790, 2090, 5, T.newborn({ t: 0 }));   // the newborn at K = 5 in the corner
  return s;
}

// ---- Ben's vigil on the stool (v3): knees apart, weight on the seat, forearms on the thighs, the bolo across the near knee.
// Arm points are FINAL body coords (u, after the seat's lean); unlean() turns them into person()'s armsAbs input (which the lean then rotates).
const VIGIL = { ...T.SEAT_STOOL, dy: 58, lean: 24, knN: [19, -40], knF: [33, -42], anN: [16, -5], anF: [35, -5] };
const unlean = (F, L, dy, hipY = -84) => { const P = [0, hipY + dy], a = -L * Math.PI / 180, x = F[0] - P[0], y = F[1] - P[1]; return [x * Math.cos(a) - y * Math.sin(a) + P[0], x * Math.sin(a) + y * Math.cos(a) + P[1]]; };
const seatShadow = () => `<ellipse cx="2" cy="-24.6" rx="13" ry="1.6" fill="#140a18" opacity="0.45"/>`;
function benVigil(o = {}) {
  const L = o.lean ?? VIGIL.lean, seat = { ...VIGIL, lean: L }, u = (F) => unlean(F, L, seat.dy), doze = o.doze || 0;
  const nW = [19 + 2 * doze, -45 + 3 * doze], fE = [17, -42.5], fW = [41, -45 + 2 * doze];
  const arms = { n: { W: u(nW), E: u([2, -56]), pose: doze > 0.6 ? "open" : "hold", bar: { d: 2.6, fill: "#5a4636" } }, f: { W: u(fW), E: u(fE), exact: true, pose: "open", handAng: 150 } };
  const h = [nW[0] - 7, nW[1] + 1.5], tip = [h[0] + 50, h[1] - 6 + 8 * doze];
  return T.stoolProp() + seatShadow() + T.person("ben", { seat, armsAbs: true, weight: 0, tilt: o.tilt ?? -10, lookY: o.lookY ?? -1, open: o.open ?? 0.9, talk: o.talk || 0, arms, midAbs: T.bolo(h, tip) });
}
// ---- P2: 20 poses on grey stand-in props (flow order, 5 per row), K = 3.2
const mound = (x0, x1, y) => `<path d="M${x0},${y} Q${(x0 + x1) / 2},${y - 22} ${x1},${y + 2} L${x1},${y + 6} L${x0},${y + 6} Z" fill="#e8553d" stroke="#1a1328" stroke-width="1" stroke-linejoin="round"/>`;
const P2 = [
  // Lia
  { k: 2.8, ox: -80, oy: -60, b: () => T.lyingLia({ pose: "back", open: 0.5, lookY: -1, brow: 0.6, slide: 0 }) },
  { k: 2.8, ox: -80, oy: -60, b: () => T.lyingLia({ pose: "back", open: 1.1, lookY: -1, brow: 0.6, slide: 1, grip: 0 }) },
  { k: 2.8, ox: -80, oy: -60, b: () => T.lyingLia({ pose: "side", open: 1.1, look: -0.6, lookY: -1 }) },
  { ox: -6, oy: 0, b: () => T.benchProp() + T.person("lia", { seat: T.SEAT_BENCH, armsAbs: true, weight: 0, arms: { n: { W: [8, -58], pose: "palm" }, f: { W: [-20, -42], pose: "palm", E: [-10, -80] } }, smile: 0.2 }) },
  { ox: 0, oy: 0, b: () => T.person("lia", { seat: T.SEAT_BED, weight: 0, tilt: -24, open: 1.2, brow: -1, talk: 0.6, lean: 6, arms: { n: { W: [-8, -176], E: [-18, -150], pose: "hold" }, f: { W: [8, -178], E: [12, -152], pose: "hold" } }, front: T.bowl(0, -186, 150) }) + `<g transform="translate(-60,-4)">${T.bedProp()}</g>` + mound(-4, 96, -8) },
  { ox: 0, oy: 0, b: () => T.person("lia", { belly: 0.25, weight: 0.2, tilt: 14, lookY: 1, smile: 0.7, open: 0.75, arms: { n: { W: [2, -100], E: [-17, -108], pose: "palm" }, f: { W: [6, -112], E: [14, -110], pose: "palm" } }, mid: `<g transform="translate(4,-110) rotate(-28)">${T.newborn({})}</g>` }) },
  // Ben
  { ox: -14, oy: 0, b: () => benVigil({ tilt: -14, lookY: -1 }) },
  { ox: -14, oy: 0, b: () => benVigil({ lean: 28, tilt: 30, open: 0, talk: 0.2, lookY: 0, doze: 1 }) },
  { k: 2.2, ox: 0, oy: 0, b: () => T.person("ben", { lean: -12, tilt: -24, talk: 0.5, brow: -1, weight: 0, legsJ: { n: [[-7, -84], [9, -46], [14, -5]], f: [[7, -84], [-3, -48], [-12, -9]] }, arms: { n: { W: [-4, -186], E: [-10, -160], pose: "hold", bar: { d: 2.6, fill: "#5a4636" } }, f: { W: [30, -118], E: [22, -122], pose: "open" } }, front: T.bolo([-4, -180], [-2, -246]) }) },
  { ox: -8, oy: 0, b: () => T.stoolProp() + T.person("ben", { seat: { ...T.SEAT_STOOL, dy: 51 }, armsAbs: true, weight: 0, tilt: -10, open: 1.25, brow: 1, arms: { n: { W: [-30, -64], E: [-26, -80], pose: "open" }, f: { W: [36, -62], E: [32, -80], pose: "open" } } }) },
  { ox: 8, oy: 0, b: () => `<g transform="scale(-1,1)">${T.stoolProp()}</g>` + T.person("ben", { turn: -0.4, seat: T.SEAT_STOOL, armsAbs: true, weight: 0, smile: 0.6, open: 0.8, arms: { n: { W: [-6, -45], E: [-17, -52], pose: "hold", bar: { d: 2.6, fill: "#5a4636" } }, f: { W: [24, -47], E: [20, -56], pose: "palm" } }, midAbs: T.bolo([-8, -42], [40, -45]) }) },
  // Lola
  { ox: 0, oy: 0, b: () => T.person("lola", { lean: 22, headDx: 8, tilt: -8, open: 0.6, brow: -0.5, smile: -0.2, weight: 0.4, arms: { n: { W: [2, -88], pose: "grip" }, f: { W: [-14, -80], pose: "open" } } }) },
  { ox: 0, oy: 0, b: () => T.person("lola", { weight: -1, tilt: 10, back: `<g>${T.sillProp(-50, 70, -78)}</g>`, arms: { n: { W: [10, -92], E: [-6, -86], pose: "grip" }, f: { W: [20, -88], E: [14, -86], pose: "palm" } }, mid: T.bowl(20, -93, 50), front: `<path d="M28.6,-88 L28.6,-78.4" stroke="#fffaf0" stroke-width="1" stroke-linecap="round"/>` + [0, 1, 2, 3, 4].map((i) => `<circle cx="${28 + (T.hash(i + 30) - 0.5) * 3}" cy="${-86 + i * 2}" r="0.4" fill="#fffaf0"/>`).join("") }) },
  { ox: 0, oy: 0, b: () => T.person("lola", { heel: 4, tilt: -18, arms: { n: { W: [10, -104], E: [-14, -100], pose: "grip" }, f: { W: [14, -152], pose: "grip" } }, mid: T.garlicBraid(14, -154, 50) }) },
  { ox: 0, oy: 0, b: () => T.person("lola", { lean: 12, brow: -0.6, talk: 0.6, arms: { n: { W: [-14, -110], E: [-16, -89], pose: "point" }, f: { W: [24, -74], E: [16, -80], pose: "hold", bar: { d: 2.6, fill: "#aaa4c2" } } }, mid: T.bowl(31, -76, 0) }) },
  { ox: 0, oy: 0, b: () => T.person("lola", { tilt: 10, smile: 0.5, open: 0.7, weight: -0.6, arms: { n: { W: [4, -84], pose: "grip" }, f: { W: [5, -85], pose: "grip" } } }) },
  // Sela
  { ox: -10, oy: 0, b: () => T.ladderProp(-22, 38, -200, -16.5) + T.person("sela", { tilt: 6, smile: 1, weight: 0, legsJ: { n: [[-7, -84], [10, -52], [6, -20]], f: [[7, -84], [5, -44], [5, -5]] }, arms: { n: { W: [8, -108], E: [-14, -108], pose: "palm" }, f: { W: [24, -110], E: [16, -100], pose: "palm" } }, mid: T.pot(16, -112) }) },
  { ox: -10, oy: 0, b: () => `<g transform="translate(0,0)">${T.bedProp ? `<g transform="translate(-6,-68)">${T.bedProp()}</g>` : ""}${`<path d="M14,-68 C18,-88.5 50,-88.5 54,-68 Z" fill="#e8553d" stroke="#1a1328" stroke-width="1"/>`}</g>` + T.person("sela", { lean: 26, tilt: 10, smile: 1, lookY: 0.6, weight: 0.2, arms: { n: { W: [-4, -90], pose: "palm" }, f: { W: [26, -104], E: [4, -112], pose: "open", handAng: 100 } }, mid: T.pot(-10, -92) }) },
  { ox: 0, oy: 0, b: () => T.person("sela", { view: "b", headFace: true, headFx: 0.75, smile: -0.1, open: 1, weight: 0, legsJ: { n: [[-7, -84], [-11, -44], [-12, -5]], f: [[7, -84], [6, -46], [3, -8]] } }) },
  { ox: 10, oy: 0, b: () => `<g>${T.ladderProp(60, 66, -130)}${T.ladderProp(110, 116, -130)}</g>` + T.person("sela", { smile: 1, weight: 0.6, arms: { n: { W: [-34, -161], E: [-38, -137], pose: "palm", bandage: true } } }) },
];
function p2() {
  let s = "";
  P2.forEach((c, i) => {
    const col = i % 5, row = Math.floor(i / 5), x0 = col * 600, y0 = 50 + row * 620;
    const k = c.k ?? 3.2;
    s += `<rect x="${x0 + 6}" y="${y0}" width="588" height="610" fill="#211a3b"/>` + ground(x0 + 20, x0 + 580, y0 + 570);
    s += `<clipPath id="pc${i}"><rect x="${x0 + 6}" y="${y0}" width="588" height="610"/></clipPath><g clip-path="url(#pc${i})">` + at(x0 + 300 + c.ox * k, y0 + 570 + c.oy * k, k, c.b()) + `</g>`;
  });
  return s;
}
// ---- P3: acting faces at K = 9 (Lia x 6, Sela x 6 day), then the burst strips on the "bursts" sheet
const LIAF = [{}, { open: 1.25, brow: 1, talk: 0.45, tilt: -10 }, { look: -0.8, lookY: -1, brow: 0.4, smile: -0.3, tilt: 12 }, { brow: -1, open: 0.85, talk: 0.6, teethBand: 1.2, tilt: -18 }, { open: 0.35, brow: 0.5, smile: 0.6, tilt: 8 }, { open: 0.6, lookY: 1, smile: 0.8, tilt: 18 }];
const SELAF = [{ smile: 0.45 }, { smile: 1, mw: 5.6, teethBand: 2 }, { smile: 1, open: 1.0, browFlat: -7 }, { smile: -0.15, mw: 3.2 }, { smile: 1, open: 0.4 }, { smile: 1, lookY: 0.6, tilt: 10 }];
function p3() {
  let s = "";
  [["lia", LIAF], ["sela", SELAF]].forEach(([w, L], r) => L.forEach((o, j) => {
    const x0 = j * 400, y0 = r * 600;
    s += `<rect x="${x0 + 4}" y="${y0 + 4}" width="392" height="592" fill="#211a3b"/>`;
    const tilt = o.tilt || 0, hd = T.PEOPLE[w];
    s += at(x0 + 200, y0 + 330, 9, `<g>${T.attachedNeckFor(w, tilt)}</g><g transform="rotate(${tilt})">${T.headSvg(w, { fx: 0.75, ...o })}</g>`);
  }));
  return s;
}
function bursts() {
  let s = "";
  const rows = [
    [0, 1, 2, 3, 4, 5].map((i) => T.person("sela", { view: "b", headFace: i >= 2, headFx: i === 2 || i === 3 ? 0.95 : 0.75, tilt: [0, 6, 4, 0, 0, 0][i], smile: i === 5 ? -0.1 : 0.4, weight: 0, legsJ: { n: [[-7, -84], [-11, -44], [-12, -5]], f: [[7, -84], [6, -46], [3, -8]] } })),
    [0, 1, 2, 3, 4, 5].map((i) => benVigil({ lean: [24, 25, 26, 25, 27, 28][i], tilt: [0, 12, 22, 8, 20, 30][i], open: [0.6, 0.5, 0.4, 0.4, 0.2, 0][i], lookY: 0, talk: i === 5 ? 0.2 : 0, doze: [0, 0.1, 0.3, 0.2, 0.6, 1][i] })),
    [0, 1, 2, 3, 4, 5].map((i) => T.person("ben", { seat: { ...T.SEAT_STOOL, dy: [56, 51, 51, 54, 56, 56][i] }, armsAbs: true, weight: 0, tilt: [32, -10, -10, -4, 0, 0][i], open: [0, 1.25, 1.25, 1, 0.9, 0.9][i], brow: [0, 1, 1, 0.4, 0, 0][i], lean: [18, 6, 6, 8, 10, 10][i], arms: { n: { W: i >= 1 && i <= 2 ? [-30, -64] : [-6, -45], E: [-17, -52], pose: i >= 1 && i <= 3 ? "open" : "hold", bar: { d: 2.6, fill: "#5a4636" } }, f: { W: i >= 1 && i <= 2 ? [36, -62] : [24, -47], E: [20, -56], pose: i >= 1 && i <= 3 ? "open" : "palm" } } }) + T.stoolProp()),
  ];
  rows.forEach((R, r) => R.forEach((g, j) => { const x0 = j * 400, y0 = r * 500; s += `<rect x="${x0 + 4}" y="${y0 + 4}" width="392" height="492" fill="#211a3b"/>` + at(x0 + 200, y0 + 450, 2.5, g); }));
  return s;
}
function eyeSheet() {
  return T.eyeEcu({ grow: 0.5, pupil: 52, drift: 1, lola: true });
}
const MOON = "#fff0cc", ridge = (x0, x1) => `<path d="M${x0},0 L${x1},0 L${x1},16 L${x0},16 Z" fill="#4a1c58"/>` + Array.from({ length: Math.round((x1 - x0) / 3) }, (_, i) => `<path d="M${x0 + i * 3},1 l1.2,-2.4 l1.4,2.4 Z" fill="#6a2a6e"/>`).join("");
function ct() {
  let s = "";
  ["f", "q", "s", "b"].forEach((v, i) => { const cx = 300 + i * 600; s += `<circle cx="${cx}" cy="300" r="260" fill="${MOON}"/>` + at(cx, 700, 4.3, ridge(-60, 70) + T.crouch({ view: v, moon: { cx: 8, cy: -80, r: 260 / 4.3 * 1.0 }, bg: MOON, t: 0.3 })); });
  return s;
}

const cell = (x, y, w, h, inner, id) => `<rect x="${x + 3}" y="${y + 3}" width="${w - 6}" height="${h - 6}" fill="#211a3b"/><clipPath id="cl${id}"><rect x="${x + 3}" y="${y + 3}" width="${w - 6}" height="${h - 6}"/></clipPath><g clip-path="url(#cl${id})">${inner}</g>`;
const moonAt = (x, y, k, r = 85) => `<circle cx="${x + 8 * k}" cy="${y - 80 * k}" r="${r * k}" fill="${MOON}"/>`;
const MO = { cx: 8, cy: -80, r: 85 };
const tikOpts = (vol, i) => { const e = T.tikEnv(i / 12, vol), sink = vol < 0.5 ? 0.8 : 0; return { sink, bob: e.bob, throat: e.throat, slip: e.slip, shiver: e.shiver, tap: e.tap, t: 0.4 + i / 12, moon: MO, bg: MOON, detail: 1 }; };
function p4() {
  let s = "", id = 0;
  ["f", "q", "s", "b"].forEach((v, i) => { const x0 = i * 500, k = 4.3, ox = x0 + 250 - 10 * k, gy = 690; s += cell(x0, 0, 500, 720, moonAt(ox, gy, k) + at(ox, gy, k, ridge(-60, 76) + T.crouch({ view: v, moon: MO, bg: MOON, t: 0.3, detail: 1 })), id++); });
  // silhouette
  { const k = 4.3, x0 = 0, ox = 250 - 10 * k, gy = 1410; s += cell(0, 720, 500, 700, `<rect x="0" y="720" width="500" height="700" fill="${MOON}"/>` + at(ox, gy, k, `<g style="filter:brightness(0)">${T.crouch({ view: "q", moon: MO, bg: MOON, t: 0.3, detail: 0, rim: false })}</g>`), id++); }
  // tongue cells (head hangs upside down; the thread is a plumb line)
  [[0.25, 0], [0.5, 0], [0.75, 0], [0.92, 0.12]].forEach(([len, curl], i) => {
    const x0 = 500 + i * 375, cx = x0 + 187, k = 4.3, hy = 790;
    const mouth = [0, -(8.3 + 1.3)];
    s += cell(x0, 720, 375, 700, at(cx, hy + 20, k, `<g transform="rotate(180)">${T.nightHead({ fx: 0, smile: 1, lens: 2.6, detail: 1, shadowSide: -1, flower: false, rim: false, headRot: 180, tongueOpts: { len, curl, sway: 0.4, t: 0.5, hl: 9, drop: len > 0.9 ? 1 : 0.5, w0: 2.0, w1: 0.9 } })}</g>`), id++);
  });
  // wings spread on a moon disc, then 3 tumble frames
  [-1, 0, 1].forEach((fl, i) => { const x0 = i * 333; s += cell(x0, 1420, 333, 400, `<circle cx="${x0 + 166}" cy="1620" r="150" fill="${MOON}"/>` + at(x0 + 166, 1620, 1.6, T.flyer({ flap: fl, moon: { cx: 0, cy: 0, r: 100 }, bg: MOON, t: 0.2 })), id++); });
  [0, 1, 2].forEach((i) => { const x0 = 1000 + i * 333, rot = [90, 270, 450][i]; s += cell(x0, 1420, 333, 400, `<circle cx="${x0 + 166}" cy="1620" r="150" fill="${MOON}"/>` + at(x0 + 166, 1620, 1.3, T.flyer({ flapL: -0.6, flapR: 0.3, rot, salt: true, moon: { cx: 0, cy: 0, r: 115 }, moonWorld: true, bg: MOON, t: 0.3 + i * 0.2 })), id++); });
  // 8 frames of one tik at tikVol 1 and 8 at tikVol 0.2
  [1, 0.2].forEach((vol, r) => { for (let i = 0; i < 8; i++) { const k = 1.7, x0 = i * 250, y0 = 1820 + r * 270, ox = x0 + 125 - 10 * k; s += cell(x0, y0, 250, 270, moonAt(ox, y0 + 255, k, 60) + at(ox, y0 + 255, k, ridge(-50, 70) + T.crouch(tikOpts(vol, i))), id++); } });
  // the 9 px/u crouch with everything (spine, veins, tears, tendons, claws in the thatch, locks, sheen)
  { const k = 9, ox = 2500 - 10 * k, gy = 1290; s += cell(2000, 0, 1000, 1330, `<circle cx="${ox + 8 * k}" cy="${gy - 80 * k}" r="${70 * k}" fill="${MOON}"/>` + at(ox, gy, k, ridge(-60, 76) + T.crouch({ view: "q", moon: { cx: 8, cy: -80, r: 70 }, bg: MOON, t: 0.3, detail: 2 })), id++); }
  // Sela day head and the night head at K = 9 (same person test)
  s += cell(2000, 1330, 500, 520, at(2250, 1620, 9, T.headSvg("sela", { fx: 0.75, smile: 1 })), id++) + cell(2500, 1330, 500, 520, at(2750, 1620, 9, T.nightHead({ fx: 0.75, detail: 2, lens: 1.6 })), id++);
  return s;
}
function held() { return T.heldFace({ t: 1.9 }); }
// ---- the frame-0 strip: 32 frames (t = i / 12 s, 0 - 2.58 s) as 4 rows x 8, each 270 x 480; the measured head-centre y at 0.00 s and 1.80 s is written under it
const SK = 1.75, SGY = 300, SLK = 1.2;
const sinkAt = (t) => T.tr([[0, 0], [0.54, 0, "linear"], [1.8, 1]], t);
const headY = (t) => SGY + (-50 + 30 * sinkAt(t)) * SK;   // head centre y in a cell (the rig's Hc.y = -50 + 30 sink, scale SK px / u)
function strip() {
  let s = "";
  const tiks = [[0.12, 0.9], [0.54, 0.6], [1.0, 0.35], [1.5, 0.15]];
  for (let i = 0; i < 32; i++) {
    const t = i / 12, col = i % 8, row = Math.floor(i / 8), x0 = col * 270, y0 = row * 480, k = SK;
    let env = T.tikEnv(-1, 1); for (const [tt, v] of tiks) if (t >= tt && t - tt < 0.5) env = T.tikEnv(t - tt, v);
    const sink = sinkAt(t), tapIdle = t >= 2.1 ? 2 * Math.max(0, Math.sin(Math.PI * (t - 2.1) / 0.4)) : 0;
    const op = T.tr([[0, 0], [0.4, 0], [0.6, 0.5], [0.95, 0.5], [1.1, 1.1]], t), lookY = T.tr([[0.9, 0], [1.1, -1]], t), slide = clamp01((t - 1.0) / 0.8);
    const cr = T.crouch({ sink, bob: env.bob, throat: env.throat, slip: env.slip, shiver: env.shiver, tap: Math.max(env.tap, tapIdle), t, moon: { cx: 8, cy: -92, r: 78 }, bg: MOON, detail: 1, breath: t >= 2.0 ? 0 : 1 });
    const ox = x0 + 100;
    let c = `<rect x="${x0}" y="${y0}" width="270" height="480" fill="#1b1530"/><circle cx="${ox + 8 * k}" cy="${y0 + SGY - 92 * k}" r="${78 * k}" fill="${MOON}"/>`;
    c += at(ox, y0 + SGY, k, ridge(-80, 100) + cr);
    c += `<rect x="${x0}" y="${y0 + SGY + 10 * k}" width="270" height="${480 - SGY - 10 * k}" fill="#2c2038"/><rect x="${x0}" y="${y0 + 360}" width="270" height="120" fill="#3a2a2c"/>`;
    c += at(x0 + 24, y0 + 445, SLK, T.lyingLia({ pose: "back", open: op, lookY, brow: op > 0.4 ? 0.6 : 0, slide: ease01(slide), t, breath: t >= 2.0 ? 0 : 1 }));
    s += `<clipPath id="sc${i}"><rect x="${x0}" y="${y0}" width="270" height="480"/></clipPath><g clip-path="url(#sc${i})">${c}</g>`;
  }
  const y00 = headY(0), y18 = headY(1.8), FK = 4.3 / SK;   // frame-0 scale is 4.3 px / u; a cell is drawn at 1.75 px / u
  s += `<rect y="1920" width="2160" height="60" fill="#0e0a1c"/><text x="14" y="1958" font-family="DejaVu Sans, sans-serif" font-size="26" fill="#ffe8c8">head centre y: 0.00 s = ${y00.toFixed(1)} px, 1.80 s = ${y18.toFixed(1)} px in a cell (${(y18 - y00).toFixed(1)} px apart; ${((y18 - y00) * FK).toFixed(0)} px at the 1080 x 1920 frame scale of 4.3 px / u)</text>`;
  return s;
}
export const STRIP_HEAD = { y0: headY(0), y18: headY(1.8), apartCell: headY(1.8) - headY(0), apartFrame: (headY(1.8) - headY(0)) * 4.3 / SK };
const clamp01 = (v) => Math.max(0, Math.min(1, v)), ease01 = (u) => u * u * (3 - 2 * u);
const SHEETS = { p1, p2, p3, bursts, eye: eyeSheet, ct, p4, held, strip };
export function draw(t) { T.resetIds(); return svg(SHEETS[SHEET](t)); }
