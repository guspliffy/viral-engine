// Design self-check sheets for The Axeman of New Orleans (SomeOnesCrime, Opus design trial, 1 Dec 2026): the people, the
// sets in every light, frame 0, the held moment, the frame-0 strip and one frame of every shot, all drawn by
// tools/svg2d/lib/crime-axeman.mjs. Render path = tools/svg2d/render.mjs stills in headless Chromium + the old-cel finish
// (tools/svg2d/oldcel-finish.mjs FINISH) per still, then a PIL contact sheet (labels on the sheet margin only).
//   node storyboards/series/crime/axeman/ax-sheet.mjs [outDir]      (default /mnt/project-files/videos/old-cartoon/crime-axeman/design)
//   AX_PART=chars|sets|single|props|strip|shots|burst renders one part only (burst = head-turn + hand-contact bursts, to out/ax-sheet)
import { DEPTH_DEFS, setInk } from "../../../../tools/svg2d/lib/oldcel.mjs";
import { AX } from "../../../../tools/svg2d/lib/crime-axeman.mjs";
export const W = 1080, H = 1920, FPS = 30;
const wrap = (body) => `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920"><defs>${DEPTH_DEFS}</defs>${body}</svg>`;
const at = (s, x, y, k = 0.5) => `<g transform="translate(${x},${y}) scale(${k})">${s}</g>`;
const floor = (x, y, w = 150) => `<ellipse cx="${x}" cy="${y + 4}" rx="${w}" ry="16" fill="#5a4a5a" opacity="0.28"/>`;

// ---- THE PEOPLE: turnaround (front, 3/4, side) on top, three acting poses below
const G = (w, o) => AX.geo(w, o || {});
const P = AX.props;
const POSES = {
  axeman: () => [{ view: 0, pose: "axe", glint: 0.4, shine: 0.9, sc: 0.62 }, { view: 0.5, pose: "reach", glint: 0.2, sc: 0.62 }, { view: 2, pose: "duck", swing: 0.6, sc: 0.62 }],
  grocer: () => { const g_ = G("grocer", { pose: "chair", seat: 275 }); return [
    { e: { blink: 1, mouth: "line" }, tilt: 12 },
    { e: { shock: 0.6, brow: -0.6, look: [0.6, -0.5], mouth: "line" } },
    { pose: "chair", seat: 275, e: { bandage: true, lid: 0.5, look: [0.5, 0.1], brow: -0.3, mouth: "line" }, tilt: -6, arms: ["lap", "lap"] }]; },
  wife: () => [{ e: { blink: 1 }, tilt: 16 }, { e: { turn: 0.5, look: [0.8, 0], blink: 1 }, tilt: -10 }, { e: { shock: 0.7, brow: -0.7, look: [-0.4, -0.3], mouth: "o" }, arms: [{ to: [-20, -470], elbow: [-150, -560], pose: "palm" }, "down"] }],
  mother: () => { const M = G("mother", { pose: "chair" }), py = M.shY + 150; return [
    { pose: "chair", wear: "robe", e: { look: [0, 0.7], lid: 0.45 }, tilt: 6, held: `<g transform="translate(0,${py})">${P.newspaper({ w: 330, h: 300 })}</g>`, arms: [{ to: [-150, py + 40], elbow: [-170, M.shY + 150], pose: "grip" }, { to: [150, py + 40], elbow: [170, M.shY + 150], pose: "grip" }] },
    { pose: "chair", wear: "robe", e: { look: [0.85, -0.1], brow: -0.4, turn: 0.25 }, held: `<g transform="translate(0,${py + 40})">${P.newspaper({ w: 330, h: 300 })}</g>`, arms: [{ to: [-150, py + 80], elbow: [-170, M.shY + 150], pose: "grip" }, { to: [150, py + 80], elbow: [170, M.shY + 150], pose: "grip" }] },
    { wear: "robe", back: true, tilt: 2 }]; },
  father: () => { const F = G("father"), my = F.hc + 40, C = G("father", { pose: "chair" }); return [
    { e: { turn: -0.35, lid: 0.6, brow: 0.3, mouth: "line" }, front: `<g transform="translate(26,${my}) rotate(-12) scale(0.62)">${P.cornet({ flare: 1 })}</g>`, arms: [{ to: [40, my + 60], elbow: [-120, F.shY + 170], pose: "hold", bar: { d: 12, fill: "#d6a84a" } }, { to: [110, my + 20], elbow: [150, F.shY + 170], pose: "hold", bar: { d: 12, fill: "#d6a84a" } }] },
    { pose: "chair", e: { lid: 0.8, look: [-0.4, 0.3] }, tilt: 12, headY: 16, held: `<g transform="translate(10,${C.waist + 52}) rotate(-6) scale(0.58)">${P.shotgun()}</g>`, arms: [{ to: [-88, C.waist + 26], elbow: [-128, C.shY + 140], pose: "hold", bar: { d: 20, fill: "#7a4a26" } }, { to: [96, C.waist + 18], elbow: [138, C.shY + 140], pose: "hold", bar: { d: 12, fill: "#2e3240" } }] },
    { pose: "chair", e: { blink: 1, mouth: "o" }, tilt: -22, headX: -24, headY: 30, arms: ["lap", "lap"] }]; },
  neighbor: () => [{ pose: "chair", e: { mouth: "smile", look: [-0.6, 0.4] }, arms: [{ to: [-120, -330], elbow: [-170, -420], pose: "open" }, { to: [120, -330], elbow: [170, -420], pose: "open", mirror: true }] }, { e: { mouth: "smile", brow: 0.4 }, tilt: 8 }, { e: { mouth: "open", brow: 0.5 }, arms: [{ to: [-20, -430], elbow: [-120, -520], pose: "open" }, { to: [30, -430], elbow: [120, -520], pose: "open", mirror: true }] }],
  girl: () => { const g_ = G("girl"); return [{ e: { mouth: "smile" }, arms: [{ to: [-20, g_.shY + 110], elbow: [-90, g_.shY + 120], pose: "open" }, { to: [20, g_.shY + 110], elbow: [90, g_.shY + 120], pose: "open", mirror: true }] }, { e: { mouth: "o", brow: 0.5 }, tilt: 8 }, { pose: "chair", seat: 230, e: { blink: 1 }, tilt: 30, headX: 30, headY: 30, arms: ["lap", "lap"] }]; },
  boy: () => { const g_ = G("boy"); return [{ e: { mouth: "smile" }, arms: [{ to: [-20, g_.shY + 100], elbow: [-80, g_.shY + 110], pose: "open" }, { to: [20, g_.shY + 100], elbow: [80, g_.shY + 110], pose: "open", mirror: true }] }, { e: { mouth: "o", brow: 0.5 }, tilt: -8 }, { pose: "chair", seat: 210, e: { blink: 1, mouth: "o" }, tilt: 34, headX: 30, headY: 34, arms: ["lap", "lap"] }]; },
  police: () => { const p = G("police"); return [
    { e: { turn: -0.4, look: [-0.7, 0.3], mouth: "line" }, arms: [{ to: [-60, p.shY + 210], elbow: [-150, p.shY + 220], pose: "hold", bar: { d: 26, fill: "#f6f2e4" } }, { to: [40, p.shY + 160], elbow: [140, p.shY + 230], pose: "hold", bar: { d: 8, fill: "#e8c050" } }], front: `<g transform="translate(-30,${p.shY + 120}) rotate(-12) scale(0.55,0.55)">${P.notebook()}</g>` },
    { e: { look: [0.6, 0.4], brow: -0.4 }, arms: ["down", { to: [150, p.shY + 120], elbow: [160, p.shY + 230], pose: "hold", bar: { d: 14, fill: "#3a3a44" } }], front: `<g transform="translate(182,${p.shY + 150})"><rect x="-34" y="-30" width="68" height="70" rx="8" fill="#3a3a44" stroke="#1e1a26" stroke-width="3"/><circle cx="-34" cy="6" r="18" fill="#ffe8a0" stroke="#1e1a26" stroke-width="3"/></g>` },
    { e: { brow: -0.5, mouth: "line", look: [0, 0.2] }, arms: ["hip", "hip"] }]; },
  editor: () => { const E = G("editor"), y0 = E.shY + 190; return [
    { e: { look: [0.1, 0.8], lid: 0.35 }, tilt: 4, held: `<g transform="translate(-20,${y0}) rotate(-8) scale(0.7)">${P.envelope({ open: 0.6 })}</g>`, arms: [{ to: [-120, y0 + 40], elbow: [-170, E.shY + 160], pose: "hold", bar: { d: 10, fill: "#f2ecd8" } }, { to: [60, y0 - 54], elbow: [170, E.shY + 170], pose: "hold", bar: { d: 7, fill: "#c8ccd8" } }] },
    { e: { look: [0, 0.4], shock: 0.6, brow: -0.7, mouth: "o" }, arms: [{ to: [-110, y0 + 90], elbow: [-170, E.shY + 170], pose: "grip" }, { to: [110, y0 + 90], elbow: [170, E.shY + 170], pose: "grip" }], held: `<g transform="translate(0,${y0 + 30}) scale(0.6)"><rect x="-150" y="-200" width="300" height="400" fill="#f6f0dc" stroke="#1e1a26" stroke-width="3"/></g>` },
    { e: { look: [-0.5, 0], mouth: "line", brow: -0.2 }, arms: ["hip", "down"] }]; },
  newsboy: () => { const N = G("newsboy"); return [
    { e: { mouth: "o", brow: 0.4 }, arms: [{ to: [-90, N.shY - 120], elbow: [-110, N.shY - 10], pose: "hold", bar: { d: 10, fill: "#efe8d8" } }, "down"], held: `<g transform="translate(-92,${N.shY - 128}) rotate(-6)">${P.newspaper({ w: 200, h: 260 })}</g>` },
    { e: { mouth: "open", look: [-0.4, 0] }, arms: [{ to: [-70, N.shY + 150], elbow: [-110, N.shY + 90], pose: "hold", bar: { d: 30, fill: "#efe8d8" } }, { to: [80, N.shY - 110], elbow: [110, N.shY - 10], pose: "hold", bar: { d: 10, fill: "#efe8d8" } }], held: `<g transform="translate(84,${N.shY - 118}) rotate(6)">${P.newspaper({ w: 200, h: 260 })}</g>` },
    { walk: 0.3, e: { mouth: "smile", look: [0.5, 0] } }]; },
  oct: () => [{ e: { blink: 1 }, tilt: 8 }, { e: { shock: 0.45, brow: -0.5, look: [-0.8, -0.1] } }, { e: { shock: 0.8, brow: -0.8, mouth: "o", look: [0.3, -0.2] }, arms: [{ to: [-14, -560], elbow: [-150, -480], pose: "palm" }, "down"] }],
};
const NAMES = { axeman: "the Axeman", grocer: "the grocer", wife: "the grocer's wife", mother: "the mother", father: "the father (cornet)", neighbor: "the neighbour (piano)", girl: "the girl", boy: "the boy", police: "the policeman", editor: "the editor", newsboy: "the newsboy", oct: "the October woman" };
const charPanel = (who) => () => { let s = `<rect width="1080" height="1920" fill="#e8dcc4"/><rect y="960" width="1080" height="960" fill="#ded0b6"/>`;
  const V = [0, 0.5, who === "axeman" ? 2 : 1], dx = 1080 / V.length, k = who === "axeman" ? 0.56 : 0.82;
  V.forEach((v, i) => { s += floor(dx / 2 + i * dx, 905) + at(AX.turnaround(who, v, { still: true, back: v === 2 }), dx / 2 + i * dx, 905, k); });
  POSES[who]().forEach((o, i) => { const x = who === "axeman" ? [170, 470, 860][i] : 180 + i * 360; s += floor(x, 1850) + at(AX.cast(who, { ...o }), x, 1850, o.sc || k); });
  return s; };
const crowdPanel = () => { let s = `<rect width="1080" height="1920" fill="#e8dcc4"/>`; ["manA", "manB", "womanA", "womanB"].forEach((w, i) => { s += floor(150 + i * 260, 900, 110) + at(AX.cast(w, { e: { mouth: i % 2 ? "smile" : "line" } }), 150 + i * 260, 905, 0.8); });
  const W_ = G("womanA"); s += floor(270, 1840) + at(AX.cast("womanA", { e: { shock: 0.7, brow: -0.7, look: [-0.2, 0.4] }, arms: [{ to: [-14, W_.chin - 12], elbow: [-150, W_.shY + 150], pose: "palm" }, "down"] }), 270, 1850, 0.82);
  s += floor(810, 1840) + at(AX.cast("manA", { walk: 0.25, tilt: 6, arms: [{ to: [-140, -640], elbow: [-150, -500], pose: "open" }, { to: [120, -540], elbow: [140, -470], pose: "open", mirror: true }] }), 810, 1850, 0.82);
  return s; };
// the true 3/4 (far shoulder 70 %, chest turned 30-40 deg) and the seated pose (thighs foreshortened, lap, hands apart)
const rigPanel = () => { let s = `<rect width="1080" height="1920" fill="#e8dcc4"/><rect y="960" width="1080" height="960" fill="#ded0b6"/>`;
  ["grocer", "mother", "father"].forEach((w, i) => { const x = 180 + i * 360, q = i === 1 ? -0.75 : 0.75, wear = w === "mother" ? { wear: "robe" } : {};
    s += floor(x, 905) + at(AX.cast(w, { still: true, q, ...wear }), x, 905, 0.82);
    s += floor(x, 1850) + at(AX.cast(w, { still: true, q: q * 0.8, pose: "chair", arms: ["lap", "lap"], ...wear }), x, 1850, 0.82); });
  return s; };
const CHARS = [...Object.keys(NAMES).map((w) => [NAMES[w], charPanel(w)]), ["3/4 + seated: grocer, mother, father", rigPanel], ["crowd + dancers", crowdPanel]];

// ---- THE SETS in every light (no people)
const E = { people: [], sleepers: [] };
const SETSHEET = [
  ["kitchen (grocer), night: the door, the axe", () => AX.shot("S01aW", 0.9, 1.0, { ...E })],
  ["kitchen (grocer), the cut panel", () => AX.shot("S01aP", 1, 1.9, { ...E })],
  ["kitchen (jazz family), lamp night", () => AX.shot("S09", 0.5, 3, { ...E })],
  ["kitchen (jazz), the table", () => AX.shot("S14", 0.5, 3, { ...E })],
  ["bedroom, moon + netting", () => AX.shot("S05", 0.5, 2, { people: [] })],
  ["bedroom, from the bedpost", () => AX.shot("S04", 0.5, 2, { ...E })],
  ["bedroom, grey morning", () => AX.shot("S07", 0.5, 2, { ...E })],
  ["bedroom (October), hall lamp", () => AX.shot("S20", 0.5, 2, { ...E, sleepers: [] })],
  ["grocery, morning + lamp", () => AX.shot("S08", 0.5, 2, {})],
  ["office, the green lamp", () => AX.shot("S10", 0.5, 2, { ...E })],
  ["street, morning", () => AX.shot("S13", 0.5, 2, { ...E })],
  ["street, dawn, gas lamp", () => AX.shot("S22b", 0.1, 2, {})],
  ["dance hall, party", () => AX.shot("S15", 0.5, 2, {})],
  ["parlor, party", () => AX.shot("S16", 0.5, 2, { ...E })],
  ["parlor, night (last shot)", () => AX.shot("S23", 0.5, 2, { ...E })],
  ["the hall to the back door, moon", () => AX.shot("S18", 0.5, 2, {})],
  ["the October hall, door open", () => AX.shot("S21", 0.5, 2, { ...E })],
  ["the letter", () => AX.shot("S11", 0.5, 2, {})],
];
// ---- THE PROPS at full size (props-v2): the axe, the hook, the chisel, the bolt + keeper, the glove (reach, pat, grip), the
// hat at 5 angles, the gramophone, the clock at 12:14 + 12:15, the cash box + brass scale, the shotgun
const PROPSHEET = () => { const Q = AX.props; let s = `<rect width="1080" height="1920" fill="#e8dcc4"/>`;
  s += at(Q.hook() + Q.axe({ shine: 1 }), 330, 110, 0.82);   // THE AXE (on its hook): 1 px = 1 mm at 0.82
  s += at(Q.chisel(), 560, 150, 1.1) + at(Q.boltDecal({ bolt: 0 }), 560, 300, 0.95) + at(Q.boltDecal({ bolt: 1 }), 560, 420, 0.95);
  ["open", "palm", "grip"].forEach((p, i) => { s += at(`<g transform="rotate(${[-60, 0, 90][i]})">${Q.glove(p, 1)}</g>`, 640 + i * 150, 640, 0.55); });
  [0, 0.5, 1, 2, 1.5].forEach((v, i) => { s += at(`<g transform="${v === 1.5 ? "rotate(-14)" : ""}">${Q.axHat(v === 1.5 ? 0 : v, { tilt: v === 1.5 ? 0 : 9 })}</g>`, 120 + i * 210, 1000, 0.82); });
  s += at(Q.shotgun(), 600, 1150, 0.62);
  s += at(Q.gramophone({ t: 1, play: 1 }), 200, 1880, 0.48) + at(Q.wallClock({ hm: [12, 14] }), 560, 1250, 0.55) + at(Q.wallClock({ hm: [12, 15] }), 780, 1250, 0.55);
  s += at(Q.cashBox({ t: 1 }), 640, 1880, 0.85) + at(Q.brassScale({ t: 1 }), 940, 1880, 0.55);
  return s; };
const PROPS = [["props-v3", PROPSHEET]];
// ---- frame 0 + the held moment (full size), the frame-0 strip (0-2.5 s at 12 fps), one frame of every shot (u = 0.5)
const SINGLE = [["frame0-v3", () => AX.shot("S01a", 0.15, 0.34)], ["held-v3", () => AX.shot("S18", 0.5, 30)]];
const STRIP = Array.from({ length: 31 }, (_, i) => [`t ${(i / 12).toFixed(2)}s`, () => AX.shot("S01a", Math.min(1, i / 24), i / 12)]);
const SHOTS = AX.SHOT_IDS.map((id, i) => [id, () => (id === "S01a" ? AX.shot(id, 0.5, 1.0) : AX.shot(id, 0.5, 3 + i * 2.3))]);
// v3 (Fable r2): one full-size still at u 0.5 of every shot the round changed (S01a = its second angle, t 1.75 s) + the Axeman sheet
const FIXED_IDS = ["S01a", "S02", "S03", "S04", "S06a", "S06b", "S07", "S09", "S11", "S12", "S13", "S14", "S16", "S17", "S18", "S19", "S20", "S21", "S23"];
const FIXED = [...FIXED_IDS.map((id) => [id, () => (id === "S01a" ? AX.shot(id, 0.7, 1.75) : AX.shot(id, 0.5, 3 + AX.SHOT_IDS.indexOf(id) * 2.3))]), ["axeman-sheet", charPanel("axeman")]];
// ---- bursts: every head turn (neck attachment) and hand contact (solid grip), 4 frames each
const BURST = [["S05 wife turns", "S05", 0.3, 0.8, 4], ["S09 head snaps", "S09", 0.66, 0.8, 30], ["S14 eyes lift", "S14", 0.3, 0.9, 40], ["S12 face drains", "S12", 0.1, 0.9, 50], ["S02 glove on bolt", "S02", 0.4, 1, 6], ["S03 hand on haft", "S03", 0.4, 0.7, 8], ["S04 axe in hand", "S04", 0, 1, 10], ["S16 cornet", "S16", 0, 1, 60], ["S13 newspapers", "S13", 0, 1, 45], ["S07 pencil + notebook", "S07", 0, 1, 20], ["S10 knife + envelope", "S10", 0.2, 0.9, 48]]
  .flatMap(([lab, id, a, b, t0]) => [0, 1, 2, 3].map((k) => [`${lab} ${k}`, () => AX.shot(id, a + (b - a) * k / 3, t0 + k * 0.4)]));
const PARTS = { chars: CHARS, sets: SETSHEET, single: SINGLE, strip: STRIP, shots: SHOTS, burst: BURST, props: PROPS, fixed: FIXED };
const PART = (process.env.AX_PART || "shots").split(",")[0];
export const PANELS = PARTS[PART];
export const DUR = PANELS.length;
export function draw(t) { const i = Math.min(PANELS.length - 1, Math.round(t)); setInk(1); return wrap(PANELS[i][1]()); }

// run as a script: every part -> stills -> finish -> sheets
import { pathToFileURL } from "node:url";
if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  const { spawnSync } = await import("node:child_process");
  const outDir = process.argv[2] || "/mnt/project-files/videos/old-cartoon/crime-axeman/design";
  const parts = process.env.AX_PART ? process.env.AX_PART.split(",") : ["fixed", "strip", "shots"];
  for (const part of parts) {
    const dir = `out/ax-sheet/${part}`, n = PARTS[part].length;
    let r = spawnSync("node", ["tools/svg2d/render.mjs", "storyboards/series/crime/axeman/ax-sheet.mjs", `out/ax-${part}.mp4`, "--stills", Array.from({ length: n }, (_, i) => i).join(","), "--dir", dir], { stdio: "inherit", env: { ...process.env, AX_PART: part } });
    if (r.status) process.exit(r.status);
    const py = `
import re, sys, json, subprocess, os
from PIL import Image, ImageDraw, ImageFont
labels, d, part, outDir = json.loads(sys.argv[1]), sys.argv[2], sys.argv[3], sys.argv[4]
F = ";".join(re.findall(r'^  "(\\[[^"]+)",?$', open("tools/svg2d/oldcel-finish.mjs").read(), re.M))
try: font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 20)
except Exception: font = ImageFont.load_default()
ims = []
for i in range(len(labels)):
    src = f"{d}/ax-sheet-{i}.00.png"
    if not os.path.exists(src): src = [os.path.join(d, f) for f in sorted(os.listdir(d)) if f.endswith(f"-{i}.00.png")][0]
    o = f"{d}/fin-{i}.png"; subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-filter_complex", F, "-map", "[v]", "-frames:v", "1", o], check=True)
    ims.append(Image.open(o).convert("RGB"))
if part in ("single", "props", "fixed"):
    od = f"{outDir}/fixed-v3" if part == "fixed" else outDir; os.makedirs(od, exist_ok=True)
    for lab, im in zip(labels, ims):
        ext = "jpg" if part == "props" else "png"; im.save(f"{od}/{lab}.{ext}", **({"quality": 90} if ext == "jpg" else {})); print("wrote", f"{od}/{lab}.{ext}")
    sys.exit(0)
W, H, COLS, name = {"chars": (540, 960, 5, "characters-v3.jpg"), "sets": (360, 640, 6, "sets-v3.jpg"), "strip": (216, 384, 8, "frame0-strip-v3.jpg"), "shots": (300, 533, 9, "shots-v3.jpg"), "burst": (216, 384, 8, "burst-v3.jpg")}[part]
PAD, LAB = 8, 30
rows = (len(ims) + COLS - 1) // COLS
sheet = Image.new("RGB", (COLS * (W + PAD) + PAD, rows * (H + LAB + PAD) + PAD), (26, 20, 24)); dr = ImageDraw.Draw(sheet)
for i, (lab, im) in enumerate(zip(labels, ims)):
    x, y = PAD + (i % COLS) * (W + PAD), PAD + (i // COLS) * (H + LAB + PAD)
    sheet.paste(im.resize((W, H), Image.LANCZOS), (x, y + LAB)); dr.text((x + 4, y + 5), lab, fill=(242, 234, 210), font=font)
dest = outDir if part != "burst" else "out/ax-sheet"
sheet.save(f"{dest}/{name}", quality=88); print("wrote", f"{dest}/{name}", sheet.size)
`;
    r = spawnSync("python3", ["-c", py, JSON.stringify(PARTS[part].map((p) => p[0])), dir, part, outDir], { stdio: "inherit" });
    if (r.status) process.exit(r.status);
  }
}
