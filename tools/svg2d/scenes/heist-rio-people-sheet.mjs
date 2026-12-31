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
import * as SETS from "../lib/crime-heist-rio-sets.mjs";   // imported only (rifleD, hall): the sets builder owns it
const MODE = process.env.HRSHEET || "people";
const SIZE = { v3match: [1199, 755], v3others: [2400, 1500], v3faces: [2400, 1500], v3poses: [2400, 1500], v3phone: [1080, 1920],  poses: [2400, 1500], hands: [2400, 1500], people: [2400, 1500], faces: [2400, 1500], floor: [2400, 1500], frame0: [1080, 1920], pistol: [2400, 1500], phone: [360, 640] };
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
  const E0 = { e: { blink: 0 } }, view = (who, v, x, y, k) => at(HR.cast(who, v === 0 ? { k, ...E0 } : v === 1 ? { q: 0.7, k, ...E0 } : v === 2 ? { side: 1, k, ...E0 } : { back: true, k }), x, y, k);   // v2: open eyes in every turnaround
  const page = (who, poses, name) => () => { let s = ""; const by = 1360;
    for (let i = 0; i < 4; i++) { const x = 230 + i * 330; s += floor(x, by, 120) + view(who, i, x, by, K); }
    poses.forEach((p, i) => { const x = 1640 + i * 380; s += floor(x, by, 130) + at(HR.cast(who, { ...p[1], k: 1.2 }), x, by, 1.2) + lab(p[0], x - 120, by + 56, 24); });
    return wrap(s + lab(name, 30, 56, 34) + lab("front · true 3/4 · side · back (head 180 px)", 30, by + 56, 24)); };
  add("talker", page("talker", [["swing start (frame 0: frame0-pose)", { pose: "swing" }], ["stage (13)", { pose: "stage" }], ["nod, briefcase (5)", { pose: "nod" }]], "THE TALKER"));
  add("wig", page("wig", [["stands (default)", { pose: "stand" }], ["shout (6), gun under chin", { pose: "shout" }], ["hand in apron pocket (5b)", { pose: "pocket" }]], "THE WIG"));
  add("planner", page("planner", [["crowbar low (10)", { pose: "work" }], ["listen (20)", { pose: "listen" }], ["bare hand on the cord (34)", { pose: "cord" }]], "THE PLANNER"));
  add("teller", page("teller", [["work (5)", { pose: "work" }], ["whisper, flip phone (25)", { pose: "whisper" }], ["cover (26)", { pose: "cover" }]], "THE TELLER"));
  add("others", () => { const rest = ["guard", "pregnant", "negotiator", "wife", "p1", "p2", "p3", "p4", "sf", "bomb", "h1", "h2", "h3", "h4", "h5", "h6"]; let s = ""; const k = 0.55;
    rest.forEach((who, i) => { const col = i % 8, row = Math.floor(i / 8), x = 150 + col * 290, by = 640 + row * 760; s += floor(x, by, 90) + floor(x + 100, by, 90) + at(HR.cast(who, { k, e: { blink: 0 } }), x - 30, by, k) + at(HR.cast(who, { q: 0.7, k, e: { blink: 0 } }), x + 100, by, k) + lab(who, x - 60, by + 38, 22); });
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
// FIX 7: ONE prone (a mound, the head on its side); shot 2 layout; `side`; breathing keys. Prone origin = the floor under the neck base.
const HPX = (who, px) => px / HR.headPx(who);
var shot2 = (kk = 1, ox = 0, oy = 0, noFloor = false) => { const k4 = HPX("h4", 300) * kk, P = (who, dir, diag, k, hx, fy) => { const d = HR.HDATA[who], c = Math.cos(diag * Math.PI / 180); return at(HR.prone(who, { dir, diag, arms: who === "h1" ? "head" : "flat", hostage: true, e: { blink: 0, brow: 0.5, mouth: "line" } }), hx + dir * 1.52 * d.hh * c * k, fy, k); };
  // z 5.0 / 4.2 / 3.4 = scale 0.66 / 0.8 / 1.0, diagonals +15 / -25 / +30, heads alternating; the floor lines from a 0.12 m camera (horizon y 1100)
  return (noFloor ? "" : `<g transform="translate(${ox},${oy}) scale(${kk})"><rect x="0" y="1100" width="1080" height="820" fill="#cbbfa6"/></g>`) + P("h5", 1, 15, k4 * 0.66, ox + 330 * kk, oy + 1397 * kk) + P("h1", -1, -25, k4 * 0.8, ox + 830 * kk, oy + 1460 * kk) + P("h4", 1, 30, k4, ox + 350 * kk, oy + 1550 * kk); };
if (MODE === "floor") {
  const PRONE = [["teller", "flat", "Teller (7 / 15 / 22 / 26): forearm flat, hand by the face"], ["h1", "head", "H1: the far hand on the head"], ["h2", "flat", "H2: cheek down (handbag by her)"], ["h3", "mouth", "H3: the near hand at the mouth"], ["h4", "flat", "H4: knees 18 deg"], ["h5", "wide", "H5: the far arm past the head"]];
  add("prone", () => { let s = ""; PRONE.forEach(([who, arms, l], j) => { const col = j % 2, row = Math.floor(j / 2), x = 260 + col * 1180, y = 440 + row * 460, k = 1.0; HR.setTime(1.0 + j * 0.37);
    s += at(HR.prone(who, { arms, hostage: true, knee: who === "h4" ? 18 : undefined, e: { mouth: who === "teller" ? "oval" : "line", mw: 0.2, mh: 0.14, brow: who === "h1" ? 0 : 0.5, shock: who === "teller" ? 0.5 : 0, blink: j === 2 ? 1 : 0 }, prop: who === "h2" ? `<ellipse cx="-215" cy="-30" rx="46" ry="30" fill="#7a4a3a" stroke="#2b1d1b" stroke-width="3"/>` : "" }), x, y, k) + `<line x1="${x - 200}" x2="${x + 860}" y1="${y}" y2="${y}" stroke="#6a5a4a" stroke-width="2"/>` + lab(l, x - 200, y + 44, 24); });
    return wrap(s + lab("PRONE (FIX 7): a low mound, the head on its side (rotated 85, cheek on the floor), shoulders 0.17 H, waist 0.10, hips 0.14", 30, 44, 28)); });
  add("shot2-and-side", () => { HR.setTime(1.2); let s = `<svg x="40" y="80" width="670" height="1190" viewBox="0 0 1080 1920"><rect width="1080" height="1920" fill="#d8d4cc"/>${shot2(1, 0, 0)}</svg><rect x="40" y="80" width="670" height="1190" fill="none" stroke="#3a2a2a" stroke-width="2"/>`;
    s += lab("shot 2 (1080x1920 frame at x0.62): z 3.4 / 4.2 / 5.0, scale 1.0 / 0.8 / 0.66, diagonals +30 / -25 / +15, heads alternating; H4 head 300 px", 40, 50, 24);
    s += at(HR.sideLie("pregnant", {}), 1000 + 160, 700, 1.3) + `<line x1="1000" x2="2300" y1="700" y2="700" stroke="#6a5a4a" stroke-width="2"/>` + lab("`side`: the pregnant client, hip peak 0.16 H, knees bent in the dress, feet at the hem, belly bulge 0.17 H", 1000, 750, 24);
    s += at(HR.prone("h6", { arms: "mouth", hostage: true, knee: 14, e: { brow: 0.8, mouth: "line", blink: 0 } }), 1200, 1250, 1.0) + `<line x1="1000" x2="2300" y1="1250" y2="1250" stroke="#6a5a4a" stroke-width="2"/>` + lab("H6 cries silently (the near hand at her mouth)", 1000, 1300, 24);
    return wrap(s); });
  add("breathing", () => { let s = ""; [0, 0.5, 1.0, 1.5].forEach((t, j) => { HR.setTime(t); const x = 300, y = 300 + j * 330, Hh = HR.castH("teller"); s += at(HR.prone("teller", { arms: "flat", hostage: true, e: { blink: j === 2 ? 1 : 0, brow: 0.8, shock: 0.5, mouth: "oval" } }), x, y, 1.0) + `<line x1="100" x2="1400" y1="${y - Hh * 0.17}" y2="${y - Hh * 0.17}" stroke="#c0402a" stroke-width="1.5" stroke-dasharray="6 6"/>` + lab(`breath key t = ${t.toFixed(1)} s (period 2.0 s; the shoulder mound rises 0.02 H over the dashed 0.17 H line)`, 1450, y - 60, 24); });
    return wrap(s + lab("BREATHING KEYS: the Teller prone", 30, 44, 30)); });
}
if (MODE === "frame0" || MODE === "phone" || MODE === "v3phone") {
  // FIX 1 + 2: frame 0 = the Talker (bladed, q 0.7, head turned to the lens, 430 px head, crown y ~605) + ONE gun arm chain (HR.frame0Gun:
  // one yawed pistol, one sleeve, the glove) in frame px. 0.5-2.3 s one slow step at the lens: figure x1.10 about (540, 1100); shoulders
  // dip 10 px at 1.1 s; blink 0.95 s (0.22 s); head tilt 6 deg from 1.4 s over 0.6 s; near mouth corner from 1.6 s; breath ~4 px.
  // HRBG=hall: the sets lib's frame-0 hall behind him (item 15a); default = the pale glass.
  const T = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
  var frame0 = (t0, o = {}) => { const t = Math.max(0, t0 - 0.3), k = 430 / HR.headPx("talker"), X0 = 470, Y0 = 605 + HR.castH("talker") * k, st = T((t - 0.5) / 1.8), fs = 1 + 0.1 * st;   // v3: SHOT-SPEC shot 1 = frame0Gun(max(0, t - 0.30)); crown y 605
    const dip = 10 * (t < 1.1 ? T((t - 0.8) / 0.3) : 1 - T((t - 1.1) / 0.45)), tilt = 6 * T((t - 1.4) / 0.6), sm = 0.35 + 0.25 * T((t - 1.6) / 0.5), blink = Math.max(0, 1 - Math.abs(t - 1.06) / 0.11);
    HR.setTime(t0); let cap = null;
    const fig = HR.cast("talker", { q: 0.7, k, headTilt: -tilt, breathP: 4.5, breathK: 0.62, e: { half: -0.8, sm, mouth: "actor", lid: 0.35, pitch: 5, look: [0, -0.2], turn: 0.05, blink }, arms: [{ custom: (c) => { cap = c; return ""; } }, { fk: [4, 170, 1] }] });
    const F = (q) => [540 + (X0 + k * q[0] - 540) * fs, 1100 + (Y0 + dip + k * q[1] - 1100) * fs];   // card -> frame (the figure's own transform)
    const S = cap ? F([cap.S0.x, cap.S0.y]) : [420, 1120], gun = HR.frame0Gun(t, { S, headH: 430 * fs, aw: (cap ? cap.aw : 50) * k * fs * 0.95, sleeve: "#9a897c" });
    const body = `<g transform="translate(540,1100) scale(${fs.toFixed(5)}) translate(-540,-1100)">${at(fig, X0, Y0 + dip, k)}</g>` + gun.svg;
    return (o.bg || wrapHook)(HR.lit(body, "hook", t0, 1, 9), t0); };
  var wrapHook = (b, t) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 1080 1920"><defs><linearGradient id="gl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e8f0f6"/><stop offset="1" stop-color="#c8d6e2"/></linearGradient></defs><rect width="1080" height="1920" fill="url(#gl)"/><rect x="40" y="0" width="30" height="1920" fill="#9aa8b4"/>${b}</svg>`;
}
if ((MODE === "frame0" || MODE === "v3phone") && process.env.HRBG === "hall") {
  // item 15a: the frame-0 composite, the sets lib's own frame-0 call (heist-rio-sets-sheet.mjs "f0"), imported, never edited
  const S = await import("../lib/crime-heist-rio-sets.mjs"), { DEPTH_DEFS } = await import("../lib/oldcel.mjs"), ez = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }, L = (a, b, u) => a + (b - a) * u;
  var hallBg = (b, t) => { const e = ez(t / 2.6); const bg = S.hall(S.mkCam([0.35, 1.56, L(3.30, 3.18, e)], [0.30, 1.54, 0], 1500), t, { mode: "HOOK", dusk: 1, glassMix: 0.60, gamt: 0.45, cars: 2, reflect: true, clock: [12, 20, 0], spill: false, glares: 1, glareScale: 1.5, panes: 1, blur: 8 });
    return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920"><defs>${DEPTH_DEFS}</defs>${bg}${b}</svg>`; };
}
if (MODE === "frame0") for (let i = 0; i < 31; i++) add(`t ${(i / 12).toFixed(2)}`, () => frame0(i / 12, { bg: typeof hallBg === "function" ? hallBg : null }));
if (MODE === "pistol") {
  const lw = 1.2;
  add("toy-pistol", () => { let s = lab("TOY PISTOL (spec section 9): left = in a robber's hand (toy 0 / frame 0 toy 0.3), right = shot 27 plastic (toy 1)", 30, 44, 28);
    s += lab("side, toy 0", 90, 140, 22) + at(HR.pistol("side", { toy: 0, lw }), 330, 400, 3.3);
    s += lab("FIX 1: ONE model, yaw 90 (t 0) / 60 / 25 (held), toy 0.3, x0.8", 90, 740, 22) + [90, 60, 25].map((yaw, i) => HR.pistolYaw({ yaw, sc: 0.8, anchor: [380 + i * 330, 1130], toy: 0.3, seamHit: yaw === 25 ? 0.6 : 0 }).svg).join("");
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
  // an SF crouch with the rifle (the sets lib's rifleD, imported) in both hands, in the rotated upper body (sideFig prop): butt in the shoulder,
  // the rifle aim deg below level (negative = up); the near hand on the grip, the far hand on the handguard
  var sfC = (side, knee, lean, aim, x, y, k) => { const G = HR.figGeo("sf", 790), a = (aim - lean) * Math.PI / 180, B = [30, G.shY + 44], sc = 0.6, R = (u, v) => [B[0] + (u * Math.cos(a) - v * Math.sin(a)) * sc, B[1] + (u * Math.sin(a) + v * Math.cos(a)) * sc];
    const grip = R(338, 40), fore = R(480, 0), rifle = `<g transform="translate(${B[0]},${B[1]}) rotate(${aim - lean}) scale(${sc}) translate(40,30)">${SETS.rifleD()}</g>`;
    return at(HR.cast("sf", { side, k, crouch: { knee, lean }, prop: rifle, arms: [{ to: [fore[0] - 14, fore[1] + 26], pose: "grip" }, { to: [grip[0] - 18, grip[1] + 20], pose: "grip" }] }), x, y, k); };
  const SHOTS = {
    "2 floor cam": (b) => (b ? "" : `<rect x="0" y="1100" width="1080" height="820" fill="#cbbfa6"/>`) + BK(shot2(1, 0, 0, true) + `<rect x="420" y="560" width="70" height="110" rx="10" fill="#17161d"/><rect x="560" y="500" width="70" height="110" rx="10" fill="#17161d"/>`, b),
    "5b Wig": (b) => BK(at(HR.cast("wig", { q: 0.4, pose: "pocket", k: 4.0 }), 640, 3300, 4.0) + at(HR.cast("teller", { q: 0.5, e: { mouth: "smile", look: [0.2, 0.6] }, k: 3.5 }), 190, 3380, 3.5), b),
    // FIX 6, shot 6: heads 1.4 head widths apart (437 px), the Wig in profile facing the Guard, his RIGHT arm (near = camera side), the pistol
    // 0.63 head heights = 220 px (k 2.84), the barrel up under the jaw (wrist cocked); Guard chin up 14, mouth open 0.12 hw, open hands at chest height
    "6 Wig + guard": (b) => (b ? "" : `<rect width="1080" height="1920" fill="#dfe8ef"/><rect x="0" y="0" width="1080" height="380" fill="#c9d6e0"/>`) + BK(at(HR.cast("guard", { q: -0.5, k: 2.84, e: { shock: 0.7, mouth: "oval", mw: 0.24, mh: 0.12, look: [0.5, 0.2], askew: 4, pitch: -14, blink: 0 }, arms: [{ to: [-150, -560], elbow: [-150, -430], pose: "open" }, { to: [125, -560], elbow: [135, -435], pose: "open" }] }), 386, 2770, 2.84) + at(HR.cast("wig", { side: -1, k: 2.84, e: { brim: 0.7, glint: 0.6, brow: -0.5, lid: 0.55, mouth: "grim", blink: 0 }, arms: ["down", { to: [135, -528], pose: "gun", toy: 0, gloved: "latex", handAng: 5 }] }), 790, 2780, 2.84), b),
    // FIX 7, shot 7: the Teller prone, head 520 px; the pregnant client `side` behind her
    "7 Teller floor": (b) => { const k = HPX("teller", 520), d = HR.HDATA.teller; return BK((b ? "" : `<rect x="0" y="1000" width="1080" height="920" fill="#cbbfa6"/>`) + at(HR.sideLie("pregnant", {}), 560, 1060, k * 0.42) + at(HR.prone("teller", { arms: "flat", hostage: true, e: { mouth: "oval", brow: 0.8, shock: 0.5, blink: 0 } }), 40 + 1.52 * d.hh * k, 1560, k), b); },
    "10 Planner": (b) => BK(at(HR.cast("planner", { back: true, k: 3.0, pose: "work" }), 480, 2900, 3.0) + at(HR.cast("sil1", { side: 1, k: 2.6 }), 820, 2900, 2.6) + at(HR.cast("sil2", { side: 1, k: 2.6 }), 960, 2750, 2.4), b),
    "13 Talker + floor": (b) => BK(at(HR.cast("talker", { q: 0.5, pose: "stage", k: 1.5 }), 560, 1520, 1.5) + at(HR.prone("h1", { arms: "head", diag: 20 }), 140, 1660, 1.3) + at(HR.prone("h2", { dir: -1, diag: -15 }), 960, 1760, 1.3) + at(HR.prone("h4", { diag: 25 }), 180, 1880, 1.45), b),
    // FIX 13, shot 26: three different crouches (knees 70 / 95 / 110, lean 25 / 35 / 15), rifles in hand, three sectors (stairs up, the hall level, the floor down)
    "26 SF + floor": (b) => BK(sfC(1, 70, 25, -12, 230, 1180, 1.7) + sfC(-1, 95, 35, 8, 560, 1150, 1.6) + sfC(1, 110, 15, 22, 860, 1190, 1.7) + at(HR.prone("h1", { arms: "head", diag: 20 }), 120, 1700, 1.25) + at(HR.prone("teller", { dir: -1, diag: -15 }), 960, 1790, 1.3) + at(HR.prone("h6", { arms: "mouth", diag: 25 }), 160, 1900, 1.4), b),
  };
  add("1 Talker colour", () => frame0(1.4)); add("1 Talker black fill", () => frame0(1.4, { bg: (bd) => frame(HR.silhouette(bd, "#000000").replace(/flood-color="[^"]*"/g, 'flood-color="#000000"'), BG, true) }));   // FIX 1: frame 0 at 1.4 s
  for (const [name, fn] of Object.entries(SHOTS)) { add(name + " colour", () => frame(fn(false))); add(name + " black fill", () => frame(fn(true), BG, true)); }
}
// ---------------------------------------------------------------- item 15d: the missing film poses (one per cell, ~60 % of the cell width) + hands at 150 px+
if (MODE === "poses") {
  const F = (who, name) => Object.fromEntries(HR.FACES[who])[name] || {}, cellW = 480, base = 1330, clip = (i, body) => `<clipPath id="pc${i}"><rect x="${i * cellW + 4}" y="70" width="${cellW - 8}" height="1400"/></clipPath><g clip-path="url(#pc${i})">${body}</g><rect x="${i * cellW + 4}" y="70" width="${cellW - 8}" height="1400" fill="none" stroke="#b8a888" stroke-width="2"/>`;
  const cx = (i) => i * cellW + cellW / 2;
  add("poses-a", () => { HR.setTime(0.8); let s = ""; const k = 1.15;
    // 1 sitDesk (12, 19): on the desk edge, 3/4, phone at the ear (left), the gun hand planted on the desk (pistol flat under the palm)
    { const G = HR.figGeo("talker", 840, "chair", 300), x = cx(0); s += clip(0, `<rect x="${x - 250}" y="${base - 364 * k}" width="520" height="${364 * k}" fill="#8a6a4a" stroke="#2b1d1b" stroke-width="3"/><rect x="${x - 250}" y="${base - 364 * k}" width="520" height="16" fill="#a8885e"/>` + at(HR.pistol("side", { toy: 0, lw: 1.6 }), x - 170, base - 364 * k - 6, 1.1) + at(HR.cast("talker", { q: 0.6, pose: "chair", seat: 300, k, e: F("talker", "bored"), arms: [{ fk: [28, 160, 1], pose: "palm" }, { to: [60, G.chin + 10], elbow: [120, G.shY + 160], pose: "phone", handset: { col: "#d8cfb4", cord: true } }] }), x + 20, base, k) + lab("sitDesk (12, 19)", x - 200, 1460, 22)); }
    // 2 the window smile (9): 3/4 q -0.6, left hand on the tie knot, the pistol hanging at his side
    { const G = HR.figGeo("talker", 840), x = cx(1); s += clip(1, at(HR.cast("talker", { q: -0.6, k, e: F("talker", "window smile"), arms: [{ fk: [6, 170, 1], pose: "gun", toy: 0 }, { to: [-6, G.shY + 50], elbow: [70, G.shY + 190], pose: "grip" }] }), x, base, k) + lab("window smile (9)", x - 200, 1460, 22)); }
    // 3 the gun over her head (15): the Teller prone, close; the Wig's hanging right arm + pistol (latex) from the top, muzzle down 110 px above her hair
    { const x = cx(2), kT = 2.2, d = HR.HDATA.teller; s += clip(2, at(HR.prone("teller", { arms: "flat", hostage: true, e: { mouth: "oval", brow: 0.8, shock: 0.5, look: [0.3, -0.8], blink: 0 } }), x - 160 + 1.52 * d.hh * kT, 1250, kT) + `<clipPath id="wigtop"><rect x="${x - 240}" y="70" width="480" height="930"/></clipPath><g clip-path="url(#wigtop)">${at(HR.cast("wig", { q: 0, k: 2.4, e: { blink: 0 }, arms: [{ fk: [2, 178, 1], pose: "gun", toy: 0, gloved: "latex" }, "down"] }), x + 30, 1250 + 260, 2.4)}</g>` + lab("gun over her head (15)", x - 200, 1460, 22)); }
    // 4 the squeeze (27): P1's bare hand, toy 1, close
    { const x = cx(3), kk = 4.0, G = HR.figGeo("p1", 778); s += clip(3, at(HR.cast("p1", { q: 0, k: kk, arms: [{ to: [-100, G.shY + 300], elbow: [-150, G.shY + 190], pose: "squeeze", toy: 1 }, "down"] }), x + 330, 700 + 340 * kk, kk) + lab("squeeze (27), toy 1, bare hand", x - 200, 1460, 22)); }
    // 5 the Wife on the phone (38): 3/4 q -0.5, the handset at her ear, the right lobe on the keys of the wall phone
    { const G = HR.figGeo("wife", 748), x = cx(4); s += clip(4, `<rect x="${x + 90}" y="${base - 640 * k}" width="96" height="150" rx="10" fill="#d8cfb4" stroke="#2b1d1b" stroke-width="3"/>` + at(HR.cast("wife", { q: -0.5, k, e: F("wife", "hard"), arms: [{ to: [-72, G.hc + 10], elbow: [-120, G.shY + 150], pose: "phone", handset: { col: "#d8cfb4", cord: true } }, { to: [130, G.shY + 30], elbow: [150, G.shY + 190], pose: "pin", press: 0.6 }] }), x - 20, base, k) + lab("the Wife on the phone (38)", x - 200, 1460, 22)); }
    return wrap(s + lab("MISSING FILM POSES (item 15d), page a", 30, 50, 30)); });
  add("poses-b", () => { HR.setTime(0.8); let s = ""; const k = 1.15;
    // 6 the arrest (39): the husband 3/4 back in colour (white polo, jeans), P3 grips his right wrist, P4 his left shoulder
    { const x = cx(0) + 240, ka = 0.7; s += clip(0, at(HR.cast("p3", { side: 1, k: ka, arms: ["down", { to: [150, -470], pose: "grip" }] }), x - 150, base, ka) + at(HR.cast("husband", { back: true, k: ka, tilt: -6, held: `<rect x="-150" y="-60" width="170" height="60" rx="20" fill="#2a4a8a" stroke="#2b1d1b" stroke-width="3"/>` }), x, base, ka) + at(HR.cast("p4", { side: -1, k: ka, arms: ["down", { to: [140, -600], pose: "palm" }] }), x + 150, base, ka)) + lab("the arrest (39): the husband (back), P3 + P4 from both sides", cx(0) - 200, 1460, 22); }
    // 7 boat + duck (35): seated low, knees up, duck 0 / 1 (lean 10 -> 40, the head down)
    { const x = cx(2); s += clip(2, `<path d="M${x - 230},${base - 120} Q${x},${base - 60} ${x + 230},${base - 120} L${x + 210},${base} L${x - 210},${base}Z" fill="#c84a2a" stroke="#2b1d1b" stroke-width="3"/>` + at(HR.cast("talker", { side: 1, k: 0.8, crouch: { knee: 60, lean: 10 } }), x - 150, base - 40, 0.8) + at(HR.cast("wig", { side: 1, k: 0.8, crouch: { knee: 55, lean: 40 }, headY: 30 }), x + 40, base - 40, 0.8) + lab("boat: duck 0 (Talker) / duck 1 (Wig)", x - 200, 1460, 22)); }
    // 8 aim (3, 23): belly down, the rifle forward, cheek to the stock (side approximation of the 3/4-from-behind view)
    { const x = cx(3), kk = 0.8; s += clip(3, at(HR.prone("p4", { dir: -1, arms: "wide", e: { blink: 0 } }), x + 40, base, kk) + `<g transform="translate(${x - 200},${base - 70}) scale(0.5)">${SETS.sniperRifle()}</g>` + lab("aim (3, 23): approximation", x - 200, 1460, 22)); }
    // 9 crawl (33): not built (see the report)
    s += clip(4, lab("crawl (33): NOT BUILT", cx(4) - 160, 700, 26) + lab("feet-first on the back,", cx(4) - 160, 740, 22) + lab("3/4 from above: no rig", cx(4) - 160, 770, 22));
    return wrap(s + lab("MISSING FILM POSES (item 15d), page b", 30, 50, 30)); });
}
if (MODE === "hands") {
  // hands gun / phone / pin / squeeze at 150 px+ (the hand drawn at k so its 238-unit length * hs * k >= 150 px)
  add("hands", () => { HR.setTime(0.8); let s = ""; const G = HR.figGeo("talker", 840), kk = 3.6;
    const cell = (i, pose, extra, lbl) => { const x = 60 + i * 590; return `<clipPath id="hc${i}"><rect x="${x}" y="90" width="560" height="1340"/></clipPath><g clip-path="url(#hc${i})">${at(HR.cast("talker", { q: 0, k: kk, gloved: pose === "squeeze" ? undefined : "leather", arms: [{ to: [-108, G.shY + 300], elbow: [-150, G.shY + 190], pose, ...extra }, "down"] }), x + 280 + 108 * kk, 760 + (300 - 680) * -kk - 160, kk)}</g><rect x="${x}" y="90" width="560" height="1340" fill="none" stroke="#b8a888" stroke-width="2"/>` + lab(lbl, x, 1465, 24); };
    s += cell(0, "gun", { toy: 0 }, "gun (glove)") + cell(1, "phone", { handset: { col: "#d8cfb4", cord: true } }, "phone") + cell(2, "pin", { press: 0.6 }, "pin (press 0.6)") + cell(3, "squeeze", { toy: 1 }, "squeeze (bare, toy 1)");
    return wrap(s + lab("HANDS at 150 px+ (item 15)", 30, 50, 30)); });
}

// ======================================================================================================================
// v3 sheets (DESIGN-PEOPLE draft 2, matched to Sol's sheets; builder 3 Dec 2026). PIL composes the pages in out/heist-rio/design/.
//   HRSHEET=v3match   3 panels (talker, wig, teller) at each Sol sheet's own scale and view positions (1199 x 755, the sheet's turnaround band)
//   HRSHEET=v3others  Planner turnaround + the rest of the cast front + true 3/4
//   HRSHEET=v3faces   faces at head 450 px (FACES: talker / wig + planner / teller / guard + wife + negotiator)
//   HRSHEET=v3poses   MISSING APIs 1-8, one cell each
//   HRSHEET=v3phone   1080x1920 frames for the phone sheet (colour; PIL makes the black fill)
// ======================================================================================================================
const SOL = { talker: { xs: [175, 470, 735, 1010], floor: 712, k: 0.86 }, wig: { xs: [165, 470, 735, 1025], floor: 755, k: 0.92 }, teller: { xs: [195, 465, 720, 990], floor: 750, k: 0.95 } };
const wrapS = (b, w = W, h = H, bg = "#e8dcc4") => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${bg}"/>${b}</svg>`;
if (MODE === "v3match") for (const who of ["talker", "wig", "teller"]) add(who, () => { HR.setTime(0.5); const S = SOL[who], k = S.k, gun = who === "teller" ? "down" : { fk: [4, 176, 1], pose: "gun", toy: 0 }; let s = "";
  const V = [{ q: 0 }, { q: 0.7 }, { side: 1 }, { back: true }];
  V.forEach((v, i) => { s += `<ellipse cx="${S.xs[i]}" cy="${S.floor + 2}" rx="110" ry="9" fill="#3a2a2a" opacity="0.18"/>` + at(HR.cast(who, { ...v, k, id: `${who}.v${i}`, e: { blink: 0 }, arms: v.side ? undefined : [gun, "down"] }), S.xs[i], S.floor, k); });
  return wrapS(s); });
if (MODE === "v3others") {
  add("planner+rest", () => { HR.setTime(0.5); let s = ""; const kP = 180 / HR.headPx("planner");
    [{ q: 0 }, { q: 0.7 }, { side: 1 }, { back: true }].forEach((v, i) => { s += at(HR.cast("planner", { ...v, k: kP, id: "planner.v" + i, e: { blink: 0 } }), 150 + i * 250, 1440, kP); });
    s += lab("PLANNER (head 180 px)", 40, 60, 30);
    const rest = ["guard", "pregnant", "negotiator", "wife", "p1", "p2", "p3", "p4", "sf", "bomb", "husband", "h1", "h2", "h3", "h4", "h5", "h6", "sil1", "sil2"], kk = 0.62;
    rest.forEach((who, i) => { const col = i % 7, row = Math.floor(i / 7), x = 1090 + col * 190, by = 520 + row * 490; s += at(HR.cast(who, { q: 0, k: kk, id: who + ".f", e: { blink: 0 }, holster: who === "guard" ? "full" : undefined }), x - 40, by, kk) + at(HR.cast(who, { q: 0.7, k: kk, id: who + ".q", e: { blink: 0 } }), x + 45, by, kk) + lab(who, x - 60, by + 34, 20); });
    return wrapS(s + lab("THE REST: front + true 3/4, restyled to the sheet look (eye, line, shade, builds)", 1090, 60, 26)); });
}
if (MODE === "v3faces") for (const [name, whos] of [["talker", ["talker"]], ["wig-planner", ["wig", "planner"]], ["teller", ["teller"]], ["guard-wife-negotiator", ["guard", "wife", "negotiator"]]]) add("faces-" + name, () => { HR.setTime(0.3); let s = "", j = 0;
  for (const who of whos) for (const [l, e] of HR.FACES[who]) { const kf = 450 / HR.headPx(who), col = j % 5, row = Math.floor(j / 5), x = 240 + col * 480, y = 330 + row * 700; s += at(HR.head(who, { turn: 0.0, blink: 0, ...e, k: kf }), x, y, kf) + lab(`${who}: ${l}`, x - 200, y + 340, 24); j++; }
  return wrapS(s + lab("FACES v3 at head 450 px: " + name, 30, 46, 32)); });
if (MODE === "v3poses") add("poses", () => { HR.setTime(0.8); let s = ""; const cw = 600, ch = 740, cell = (i, body, l) => { const x = (i % 4) * cw, y = Math.floor(i / 4) * ch; return `<clipPath id="pc${i}"><rect x="${x + 4}" y="${y + 60}" width="${cw - 8}" height="${ch - 64}"/></clipPath><g clip-path="url(#pc${i})">${body(x, y)}</g><rect x="${x + 4}" y="${y + 60}" width="${cw - 8}" height="${ch - 64}" fill="none" stroke="#b8a888" stroke-width="2"/>` + lab(l, x + 12, y + 46, 22); };
  s += cell(0, (x, y) => `<rect x="${x + 40}" y="${y + 700 - 0.4 * 800 * 0.62 + 6}" width="520" height="200" fill="#7a5034"/>` + at(HR.sitDesk({ ankle: 1, lift: 1, k: 0.62 }), x + 300, y + 700, 0.62), "1 sitDesk (12A): knee over knee, phone, hand on pistol");
  s += cell(1, (x, y) => `<rect x="${x}" y="${y + 120}" width="${cw}" height="120" fill="#8a8478"/>` + at(HR.aim("sf", { drop: 1, k: 0.55 }), x + 300, y + 560, 0.55), "2 aim (3): belly down, from behind + above");
  s += cell(2, (x, y) => at(HR.crawl("talker", { phase: 0.3, k: 0.5 }), x + 160, y + 700, 0.5) + (() => { const E = HR.sitEdge("bomb", { lower: 0.7, k: 0.42 }); return at(E.svg + `<rect x="-300" y="${E.rimY}" width="600" height="8" fill="#5a4a3a"/>`, x + 440, y + 640, 0.42); })(), "3 crawl (33) + sitEdge (32A)");
  s += cell(3, (x, y) => at(HR.boat("talker", { duck: 0, k: 0.45 }), x + 110, y + 640, 0.45) + at(HR.boat("wig", { duck: 1, wigHand: true, k: 0.45 }), x + 300, y + 640, 0.45) + at(HR.boat("planner", { cord: 1, k: 0.45 }), x + 490, y + 640, 0.45) + `<path d="M${x + 10},${y + 600} Q${x + 300},${y + 680} ${x + 590},${y + 600} L${x + 570},${y + 700} L${x + 30},${y + 700}Z" fill="#c84a2a" stroke="#2c1c18" stroke-width="3" opacity="0.92"/>`, "4 boat: duck 0 / Wig duck 1 + wigHand / Planner cord");
  s += cell(4, (x, y) => `<g transform="translate(${x},${y})">${HR.edgeArm({ who: "talker", root: [-40, 420], wrist: [330, 360], pose: "pin", press: 0.6, k: 1.7 })}${HR.edgeArm({ who: "wig", root: [480, 40], wrist: [470, 520], pose: "gun", toy: 0, k: 1.5 })}</g>`, "5 edgeArm: Talker pin (4), Wig gun (15)");
  s += cell(5, (x, y) => { const G = HR.figGeo("pregnant", 745); return at(HR.cast("pregnant", { q: 0.3, k: 0.7, id: "preg.blanket", held: HR.blanket({ wrap: 1, on: G }) }), x + 190, y + 700, 0.7) + at(HR.blanket({ open: 1, lag: 0.8, hands: [[-110, -560], [110, -560]] }), x + 460, y + 700, 0.6); }, "6 blanket: wrap 1 / open 1");
  s += cell(6, (x, y) => [0, -25, 30].map((a, i) => HR.flashlight({ at: [x + 160 + i * 150, y + 260 + i * 140], ang: a - 20, k: 2.2, on: i !== 1 }).svg).join(""), "7 flashlight (0.25 m, lens point returned)");
  s += cell(7, (x, y) => HR.revolver({ at: [x + 170, y + 220], k: 3 }) + at(HR.cast("guard", { q: -0.5, k: 0.62, holster: "full", id: "guard.full" }), x + 330, y + 720, 0.62) + at(HR.cast("guard", { q: -0.5, k: 0.62, holster: "empty", step: 0.2, id: "guard.empty" }), x + 500, y + 720, 0.62), "8 revolver + holster full / empty");
  return wrapS(s + lab("MISSING APIs 1-8 (v3)", 30, 30, 26)); });
if (MODE === "v3phone") {
  const FR = (b, bg = "#d8ccb4") => `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920"><rect width="1080" height="1920" fill="${bg}"/>${b}</svg>`;
  add("1 frame0 1.4", () => frame0(1.4, { bg: typeof hallBg === "function" ? hallBg : null }));
  add("5 talker walk-in", () => { HR.setTime(1); const k = 256 / HR.headPx("talker"); return FR(at(HR.cast("talker", { q: 0.6, k, pose: "nod" }), 560, 1920 + 600, k)); });
  add("5b wig", () => { HR.setTime(1); const k = 300 / HR.headPx("wig"); return FR(at(HR.cast("wig", { q: 0.4, k, pose: "pocket" }), 560, 1920 + 900, k)); });
  add("12A sitDesk", () => { HR.setTime(1); const k = 300 / HR.headPx("talker"); return FR(`<rect y="1500" width="1080" height="420" fill="#7a5034"/>` + at(HR.sitDesk({ ankle: 1, lift: 1, k }), 560, 1500 + 0.4 * 800 * k, k)); });
  add("25 teller", () => { HR.setTime(1); const k = 500 / HR.headPx("teller"); return FR(at(HR.cast("teller", { q: 0.4, k, pose: "whisper" }), 540, 1920 + 1700, k), "#1c2030"); });
  add("35 boat", () => { HR.setTime(1); const k = 1.1; return FR(at(HR.boat("talker", { duck: 0.3, k }), 300, 1500, k) + at(HR.boat("wig", { duck: 0.3, wigHand: true, k }), 780, 1500, k) + `<path d="M0,1400 Q540,1560 1080,1400 L1080,1920 L0,1920Z" fill="#c84a2a"/>`); });
}
export const DUR = Math.max(1, PANELS.length);

export const TIMELINE = PANELS.map((p, i) => ({ id: p[0], at: i, end: i + 0.99 }));
export function draw(t) { const i = Math.min(PANELS.length - 1, Math.max(0, Math.floor(t))); HR.setTime(t); return PANELS[i][1](t - i); }
export const probe = () => null;
