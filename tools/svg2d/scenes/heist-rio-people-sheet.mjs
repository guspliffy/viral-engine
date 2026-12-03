// Banco Rio (SomeOnesCrime heist 2): PEOPLE design sheets (builder, 3 Dec 2026; spec: storyboards/series/crime/heist-rio/DESIGN-PEOPLE.md).
// Lib: tools/svg2d/lib/crime-heist-rio-people.mjs. One module, the env var HRSHEET picks the sheet; a panel = one still (t = index + 0.5):
//   HRSHEET=people    pages a-e: turnaround (front / true 3/4 / side / back at head 180 px) + 3 acting poses for Talker, Wig, Planner, Teller; page e = the rest, front + 3/4
//   HRSHEET=faces     faces-v1: the expressions per shot of the spec, head 450 px
//   HRSHEET=floor     hostages-floor-v1: the prone pose (side and head-to-camera), the pregnant client `side`, breathing keys
//   HRSHEET=frame0    frame0-pose-v1: the Talker swinging the toy pistol at the lens, 0-2.5 s at 12 fps (31 panels)
//   HRSHEET=pistol    toy-pistol-v1: in hand (real-looking) vs shot 27 (plastic), three views
//   HRSHEET=phone     the 360x640 sheet: black-fill + colour of the film's key shots
//   node tools/svg2d/render.mjs tools/svg2d/scenes/heist-rio-people-sheet.mjs out/x.mp4 --stills 0.5,1.5 --dir out/heist-rio/design/raw/<sheet>
// Labels sit on the sheet margin only. Deterministic: clip time only.
import * as HR from "../lib/crime-heist-rio-people.mjs";
const MODE = process.env.HRSHEET || "people";
const SIZE = { people: [2400, 1500], faces: [2400, 1500], floor: [2400, 1500], frame0: [1080, 1920], pistol: [2400, 1500], phone: [360, 640] };
export const [W, H] = SIZE[MODE] || [2400, 1500];
export const FPS = 30;
const wrap = (b, bg = "#e8dcc4") => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="${bg}"/>${b}</svg>`;
const at = (s, x, y, k = 1, r = 0) => `<g transform="translate(${x},${y}) rotate(${r}) scale(${k})">${s}</g>`;
const floor = (x, y, w = 130, op = 0.22) => `<ellipse cx="${x}" cy="${y + 4}" rx="${w}" ry="${w * 0.1}" fill="#3a2a2a" opacity="${op}"/>`;
const lab = (t, x, y, sz = 26, fill = "#3a2a2a") => `<text x="${x}" y="${y}" font-family="DejaVu Sans, sans-serif" font-size="${sz}" fill="${fill}">${t}</text>`;
const PANELS = [];
const add = (label, fn) => PANELS.push([label, fn]);

// ---------------------------------------------------------------- people
if (MODE === "people") {
  const K = 180 / 127, KA = 1.0;
  const view = (who, v, x, y, k) => at(HR.cast(who, v === 0 ? { k } : v === 1 ? { q: 0.7, k } : v === 2 ? { side: 1, k } : { back: true, k }), x, y, k);
  const page = (who, poses, name) => () => { let s = ""; const by = 1360;
    for (let i = 0; i < 4; i++) { const x = 230 + i * 330; s += floor(x, by, 120) + view(who, i, x, by, K); }
    poses.forEach((p, i) => { const x = 1640 + i * 380; s += floor(x, by, 130) + at(HR.cast(who, { ...p[1], k: 1.2 }), x, by, 1.2) + lab(p[0], x - 120, by + 56, 24); });
    return wrap(s + lab(name, 30, 56, 34) + lab("front · true 3/4 · side · back (head 180 px)", 30, by + 56, 24)); };
  add("talker", page("talker", [["swing (frame 0)", { pose: "swing" }], ["stage (13)", { pose: "stage" }], ["nod, briefcase (5)", { pose: "nod" }]], "THE TALKER"));
  add("wig", page("wig", [["stands (default)", { pose: "stand" }], ["shout (6), gun under chin", { pose: "shout" }], ["hand in apron pocket (5b)", { pose: "pocket" }]], "THE WIG"));
  add("planner", page("planner", [["crowbar low (10)", { pose: "work" }], ["listen (20)", { pose: "listen" }], ["bare hand on the cord (34)", { pose: "cord" }]], "THE PLANNER"));
  add("teller", page("teller", [["work (5)", { pose: "work" }], ["whisper, flip phone (25)", { pose: "whisper" }], ["cover (26)", { pose: "cover" }]], "THE TELLER"));
  add("others", () => { const rest = ["guard", "pregnant", "negotiator", "wife", "p1", "p2", "p3", "p4", "sf", "bomb", "h1", "h2", "h3", "h4", "h5", "h6"]; let s = ""; const k = 0.55;
    rest.forEach((who, i) => { const col = i % 8, row = Math.floor(i / 8), x = 150 + col * 290, by = 640 + row * 760; s += floor(x, by, 90) + floor(x + 100, by, 90) + at(HR.cast(who, { k }), x - 30, by, k) + at(HR.cast(who, { q: 0.7, k }), x + 100, by, k) + lab(who, x - 60, by + 38, 22); });
    return wrap(s + lab("OTHERS: front + true 3/4 (head ~70 px)", 30, 50, 32)); });
}

const kHead = (who, px) => px / HR.headPx(who);
const FACE_PAGES = [["talker", ["talker"]], ["wig-planner-guard", ["wig", "planner"]], ["teller", ["teller"]], ["guard-wife-negotiator", ["guard", "wife", "negotiator"]]];
if (MODE === "faces") {
  const cell = (who, lab, e, x, y) => { const k = kHead(who, 450); return floor(x, y + 330, 90, 0) + at(HR.head(who, { turn: 0.35, blink: 0, ...e }), x, y, k) + lab_(lab, x - 150, y + 330); };
  const lab_ = (t, x, y) => lab(t, x, y, 24);
  for (const [name, whos] of FACE_PAGES) add("faces-" + name, () => { let s = "", i = 0; const rows = [];
    for (const who of whos) for (const [l, e] of HR.FACES[who]) rows.push([who, l, e]);
    rows.forEach(([who, l, e], j) => { const col = j % 5, row = Math.floor(j / 5); s += cell(who, `${who}: ${l}`, e, 240 + col * 480, 330 + row * 700); });
    return wrap(s + lab("FACES at head 450 px · " + name, 30, 46, 32)); });
}
if (MODE === "floor") {
  const PRONE = [["teller", "flat", "7 / 15 / 22 / 26: pen in the right hand"], ["h1", "head", "H1 hands laced on the head"], ["h2", "cheek", "H2 cheek down, handbag"], ["h3", "chin", "H3 chin on fists"], ["h4", "flat", "H4 turned to the Teller"], ["h5", "wide", "H5 arms wide, palms flat"]];
  add("prone-side", () => { let s = ""; PRONE.forEach(([who, arms, l], j) => { const col = j % 2, row = Math.floor(j / 2), x = 150 + col * 1180, y = 440 + row * 480, k = 0.78; HR.setTime(1.0 + j * 0.37);
    s += at(HR.prone(who, { arms, hostage: true, e: { mouth: who === "teller" ? "oval" : "line", mw: 0.2, mh: 0.14, brow: who === "h1" ? 0 : 0.5, shock: who === "teller" ? 0.5 : 0, blink: j === 2 ? 1 : 0 }, prop: who === "h2" ? `<ellipse cx="260" cy="-26" rx="46" ry="30" fill="#7a4a3a" stroke="#2b1d1b" stroke-width="3"/>` : "" }), x, y, k) + lab(l, x, y + 52, 24); });
    return wrap(s + lab("PRONE hostages (side), face turned, cheek on the floor, back arched 0.13 H", 30, 44, 30)); });
  add("prone-front-and-side-lie", () => { let s = ""; HR.setTime(1.2);
    s += at(HR.proneFront("h1", { arms: "head" }), 300, 700, 1.6) + at(HR.proneFront("h4", { arms: "flat", e: { look: [0, 0.7], blink: 0 } }), 800, 700, 1.6) + at(HR.proneFront("h5", { arms: "wide", e: { look: [-0.6, 0.3] } }), 1300, 700, 1.6) + at(HR.proneFront("h6", { arms: "mouth" }), 1800, 700, 1.6) + lab("floor camera, heads toward us (depth 0.32): H1 · H4 · H5 · H6", 40, 80, 28);
    s += at(HR.sideLie("pregnant", {}), 160, 1380, 1.0) + at(HR.prone("h6", { arms: "mouth", hostage: true }), 1250, 1380, 0.78) + lab("`side`: the pregnant client, knees up, hand on the belly", 160, 1450, 24) + lab("H6 cries silently", 1250, 1450, 24);
    return wrap(s); });
  add("breathing", () => { let s = ""; [0, 0.5, 1.0, 1.5].forEach((t, j) => { HR.setTime(t); const x = 120, y = 300 + j * 340; s += at(HR.prone("teller", { arms: "flat", hostage: true, e: { blink: j === 2 ? 1 : 0, brow: 0.8, shock: 0.5, mouth: "oval" } }), x, y, 1.0) + `<line x1="0" x2="1400" y1="${y - 82}" y2="${y - 82}" stroke="#c0402a" stroke-width="1.5" stroke-dasharray="6 6"/>` + lab(`breath key t = ${t.toFixed(1)} s (period 2.0 s, back +- 5 px; dashed = the neutral back line)`, 1500, y - 80, 24); });
    return wrap(s + lab("BREATHING KEYS: the Teller prone", 30, 44, 30)); });
}
if (MODE === "frame0" || MODE === "phone") {
  const GEO = HR.HDATA;
  const T = (u) => u * u * (3 - 2 * u);
  var frame0 = (t, o = {}) => { const k = 430 / HR.headPx("talker"), G = { shY: -646.7 }, u = T(Math.min(1, t / 0.4)), tilt = t > 1.4 ? 6 * T(Math.min(1, (t - 1.4) / 0.4)) : 0, sm = t < 1.6 ? 0.35 : 0.35 + 0.25 * T(Math.min(1, (t - 1.6) / 0.5)), q = 0.5;
    HR.setTime(t);
    const lowTo = [-108, G.shY + 340], hiTo = [-150, G.shY + 120], lerp2 = (a, b) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
    const arm = t < 0.25 ? { to: lerp2(lowTo, hiTo), elbow: [-150, G.shY + 190], pose: "gun", toy: 0.3 } : { custom: HR.frame0Arm, to: hiTo, elbow: [-120, G.shY + 190] };
    const fig = HR.cast("talker", { q, tilt, k, e: { half: -0.8, glint: 1, sm, mouth: "actor", turn: q * 0.85 }, arms: [arm, { to: [24, G.shY + 190], elbow: [90, G.shY + 190], pose: "open" }] });
    return wrapHook(at(HR.lit(fig, "hook", t, k), 600, 3267, k), t); };
  var wrapHook = (b, t) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 1080 1920"><defs><linearGradient id="gl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e8f0f6"/><stop offset="1" stop-color="#c8d6e2"/></linearGradient></defs><rect width="1080" height="1920" fill="url(#gl)"/><rect x="40" y="0" width="30" height="1920" fill="#9aa8b4"/>${b}</svg>`;
}
if (MODE === "frame0") for (let i = 0; i < 31; i++) add(`t ${(i / 12).toFixed(2)}`, () => frame0(i / 12));
if (MODE === "pistol") {
  const lw = 1.2;
  add("toy-pistol", () => { let s = lab("TOY PISTOL (spec section 9): left = in a robber's hand (toy 0 / frame 0 toy 0.3), right = shot 27 plastic (toy 1)", 30, 44, 28);
    s += lab("side, toy 0", 90, 140, 22) + at(HR.pistol("side", { toy: 0, lw }), 330, 400, 3.3);
    s += lab("top-front 3/4, toy 0.3 (frame 0), seam catching light", 90, 740, 22) + at(HR.pistol("front34", { toy: 0.3, lw, seamHit: 0.6 }), 250, 1000, 5.2);
    s += lab("side, toy 1", 1290, 140, 22) + at(HR.pistol("side", { toy: 1, lw, stress: 1, wob: 6 }), 1530, 400, 3.3);
    s += lab("top-front 3/4, toy 1", 1290, 740, 22) + at(HR.pistol("front34", { toy: 1, lw }), 1450, 1000, 5.2);
    s += lab("from below, toy 1: hollow grip, 3 ribs, no magazine", 1950, 740, 20) + at(HR.pistol("below", { toy: 1, lw }), 1950, 1150, 2.8);
    return wrap(s); });
  add("toy-pistol-hand", () => { const G = { shY: -646.7 }; const hand = (toy, pose, x) => { const f = HR.cast("talker", { q: 0, k: 1, arms: [{ to: [-108, G.shY + 300], elbow: [-150, G.shY + 190], pose, toy }, "down"] }); return `<clipPath id="c${x}"><rect x="${x - 330}" y="130" width="660" height="1200"/></clipPath><g clip-path="url(#c${x})">${at(f, x + 4.2 * 108, 700 + 346.7 * 4.2, 4.2)}</g>`; };
    return wrap(hand(0, "gun", 450) + hand(1, "squeeze", 1250) + lab("in the Talker's glove hand: real (toy 0)", 120, 80, 28) + lab("shot 27: toy 1, squeeze", 940, 80, 28) + lab("(gloved here; P1's bare hand = same pose, skin colour)", 120, 1440, 22)); });
}

if (MODE === "phone") {
  const BG = "#e8dcc4", frame = (b, bg = BG, black = false) => `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="640" viewBox="0 0 1080 1920"><rect width="1080" height="1920" fill="${black ? "#e8e8e8" : bg}"/>${b}</svg>`;
  const BK = (svg, on) => (on ? HR.silhouette(svg, "#000000") : svg);
  const SHOTS = {
    "1 Talker": (b) => BK(at(HR.cast("talker", { q: 0.5, pose: "swing", k: 3.38, e: { half: -0.8, glint: 1, turn: 0.42 } }), 600, 3267, 3.38), b),
    "2 floor cam": (b) => BK(at(HR.proneFront("h1", { arms: "head" }), 280, 1500, 2.2) + at(HR.proneFront("h4", { arms: "flat" }), 640, 1380, 2.52) + at(HR.proneFront("h5", { arms: "wide" }), 900, 1560, 2.2) + `<rect x="420" y="560" width="70" height="110" rx="10" fill="#17161d"/><rect x="560" y="500" width="70" height="110" rx="10" fill="#17161d"/>`, b),
    "5b Wig": (b) => BK(at(HR.cast("wig", { q: 0.4, pose: "pocket", k: 4.0 }), 640, 3300, 4.0) + at(HR.cast("teller", { q: 0.5, e: { mouth: "smile", look: [0.2, 0.6] }, k: 3.5 }), 190, 3380, 3.5), b),
    "6 Wig + guard": (b) => BK(at(HR.cast("guard", { q: -0.5, k: 3.6, e: { shock: 0.7, look: [-0.4, 0.8], askew: 4 }, arms: [{ to: [-120, -430], elbow: [-170, -400], pose: "open" }, { to: [120, -430], elbow: [170, -400], pose: "open" }], dress: undefined }), 330, 3480, 3.6) + at(HR.cast("wig", { side: -1, k: 3.6, pose: "shout", e: { mouth: "line", brim: 0.7, glint: 0.6 }, arms: [{ to: [-120, -520], elbow: [-170, -400], pose: "gun", toy: 0 }, "down"] }), 800, 3480, 3.6), b),
    "7 Teller floor": (b) => BK(at(HR.prone("teller", { arms: "flat", hostage: true, e: { mouth: "oval", brow: 0.8, shock: 0.5 } }), 120, 1300, 4.3) + at(HR.sideLie("pregnant", {}), 90, 1750, 1.2), b),
    "10 Planner": (b) => BK(at(HR.cast("planner", { back: true, k: 3.0, pose: "work" }), 480, 2900, 3.0) + at(HR.cast("sil1", { side: 1, k: 2.6 }), 820, 2900, 2.6) + at(HR.cast("sil2", { side: 1, k: 2.6 }), 960, 2750, 2.4), b),
    "13 Talker + floor": (b) => BK(at(HR.cast("talker", { q: 0.5, pose: "stage", k: 2.0 }), 540, 1100, 2.0) + at(HR.proneFront("h1", { arms: "head" }), 250, 1700, 1.5) + at(HR.proneFront("h2", { arms: "cheek" }), 560, 1760, 1.5) + at(HR.proneFront("h4", { arms: "flat" }), 860, 1700, 1.5), b),
    "26 SF + floor": (b) => BK(at(HR.cast("sf", { q: 0.5, k: 1.7 }), 220, 1100, 1.7) + at(HR.cast("sf", { q: -0.5, k: 1.7 }), 560, 1060, 1.7) + at(HR.cast("sf", { q: 0.5, k: 1.7 }), 880, 1100, 1.7) + at(HR.proneFront("h1", { arms: "head" }), 250, 1750, 1.6) + at(HR.proneFront("teller", { arms: "flat" }), 560, 1790, 1.6) + at(HR.proneFront("h6", { arms: "mouth" }), 860, 1750, 1.6), b),
  };
  for (const [name, fn] of Object.entries(SHOTS)) { add(name + " colour", () => frame(fn(false))); add(name + " black fill", () => frame(fn(true), BG, true)); }
}
export const DUR = Math.max(1, PANELS.length);

export const TIMELINE = PANELS.map((p, i) => ({ id: p[0], at: i, end: i + 0.99 }));
export function draw(t) { const i = Math.min(PANELS.length - 1, Math.max(0, Math.floor(t))); HR.setTime(t); return PANELS[i][1](t - i); }
export const probe = () => null;
