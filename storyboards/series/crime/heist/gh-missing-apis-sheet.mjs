// Check sheet for the 10 MISSING lib APIs of the Gardner heist (NOTES.md "MISSING APIs"; lib owner, 3 Dec 2026).
// One or more cells per API, each a 1 s "shot" of the TIMELINE (the board exports draw(t) + TIMELINE like the other gh- sheets):
//   1 P.gloveArm + the o.hand callbacks of GH.walletClose / GH.tapePOV | 2 dutch canvasLift | 3 plain keyX | 4 cast stairs | 5 dutch etchOff
//   6 gallery eagleOff | 7 office tear | 8 lobby cinder cull (shot 10) | 9 cast e.headphones | 10 GH.props.keyRing
//   node storyboards/series/crime/heist/gh-missing-apis-sheet.mjs [outDir]   (default /mnt/project-files/videos/old-cartoon/crime-heist/design/ -> missing-apis-v1.jpg)
// Checks (run from the repo root):
//   node tools/svg2d/headcheck.mjs storyboards/series/crime/heist/gh-missing-apis-sheet.mjs --lib tools/svg2d/lib/crime-heist-people.mjs
//   node tools/svg2d/armcheck.mjs  storyboards/series/crime/heist/gh-missing-apis-sheet.mjs --lib tools/svg2d/lib/crime-heist-people.mjs
import { DEPTH_DEFS, setInk } from "../../../../tools/svg2d/lib/oldcel.mjs";
import { DEFS as SG_DEFS } from "../../../../tools/svg2d/lib/crime-setagaya.mjs";
import { toCam, scrK, proj, mkCam } from "../../../../tools/svg2d/lib/oldcel3d.mjs";
import * as GHL from "../../../../tools/svg2d/lib/crime-heist-sets.mjs";
import * as P from "../../../../tools/svg2d/lib/crime-heist-people.mjs";
const { GH } = GHL;
export const W = 1080, H = 1920, FPS = 30;
const wrap = (body) => `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920"><defs>${DEPTH_DEFS}${SG_DEFS}</defs>${body}</svg>`;
const n = (v) => Math.round(v * 10) / 10;
const at = (s, x, y, k) => `<g transform="translate(${n(x)},${n(y)}) scale(${k})">${s}</g>`;
const ease = P.ease;
const BASE = { mode: "basement", pool: [0.80, 0.90, 4.30, 1.7] };

// a person standing at world (x, z) on height y: scale from the camera depth and the real height (as gh-combined-sheet's stand())
function stand(K, who, x, z, o = {}, y = 0) {
  const q = toCam(K, [x, y, z]); if (q[2] < 0.3) return null;
  const S = scrK(K, q), k = K.f3 / q[2] * P.HM[who] / P.castH(who);
  let gr = {};
  if (o.mode) { let pool = null; if (o.pool) { const c = toCam(K, o.pool.slice(0, 3)); if (c[2] > 0.1) { const s = scrK(K, c); pool = [(s[0] - S[0]) / k, (s[1] - S[1]) / k, o.pool[3] * K.f3 / c[2] / k]; } } gr = { grade: { mode: o.mode, pool } }; }
  const opts = { ...o }; for (const d of ["mode", "pool"]) delete opts[d];
  return { S, k, svg: at(P.cast(who, { k, ...gr, ...opts }), S[0], S[1], k) };
}
const cell = (label, id, u, t, T0, fn, over) => ({ label, fn: () => { P.setTime(T0 + t); const ov = over || {}, K = ov.cam ? mkCam(ov.cam.C, ov.cam.T, ov.cam.f3) : GH.shotCam(id, u), set = GH.shot(id, u, t, ov); P.setClock(T0 + t); return set + (fn && K ? fn(K) : ""); } });
const plain = (label, fn) => ({ label, fn: () => { P.setTime(0); return `<rect width="1080" height="1920" fill="#2a3048"/>` + `<rect y="1500" width="1080" height="420" fill="#1e2438"/>` + fn(); } });
const CELLS = [];

// ---- 1. gloveArm: both cops' sleeves from four edges, every pose, with and without an elbow, a Maglite and a rotated hand
CELLS.push(plain("1 gloveArm: poses, edges, cop_s / cop_t", () => {
  const A = [
    { edge: "right", at: 0.20, wrist: [660, 330], pose: "open", handPx: 260, who: "cop_s" },
    { edge: "right", at: 0.45, wrist: [640, 620], pose: "pinch", handPx: 260, who: "cop_t" },
    { edge: "left", at: 0.40, wrist: [400, 900], elbow: [150, 800], pose: "grip", handPx: 240, who: "cop_s" },
    { edge: "left", at: 0.60, wrist: [380, 1180], pose: "thumb", handPx: 240, who: "cop_t" },
    { edge: "bottom", at: 0.72, wrist: [700, 1400], pose: "palm", handPx: 260, who: "cop_s", rot: 14 },
    { edge: "bottom", at: 0.30, wrist: [330, 1500], elbow: [250, 1700], pose: "hold", handPx: 240, who: "cop_t", bar: { d: 30, kind: "mag", len: 360 } }];
  return A.map((a) => P.gloveArm(a)).join(""); }));
CELLS.push(cell("1b walletClose with o.hand = gloveArm (shot 13)", "13", 0, 1.0, 20, null, { hand: (x, y, rot, s) => P.gloveArm({ edge: "right", at: 0.55, wrist: [x, y], pose: "open", handPx: 200 * s, rot: rot + 90 - 90, who: "cop_s" }) }));
CELLS.push(cell("1c tapePOV with o.hand = gloveArm (shot 11)", "11", 0, 1.0, 14, null, { hand: (x, y, rot, s) => P.gloveArm({ edge: "right", at: 0.85, wrist: [x, y], pose: "open", handPx: 200 * s, rot, who: "cop_t" }) }));
// ---- 2. canvasLift 0 / 0.5 / 1 (shot 18a camera; gloves at the canvas top corners from the lib's own centre)
const lift = (v) => cell(`2 dutch canvasLift ${v}`, "18a", 0, 0.5, 37.6, (K) => {
  const c = proj(K, [-1.5, 0.70 + 0.30 * v, 7.4]), w = 900;
  return P.gloveArm({ edge: "right", at: 0.35, wrist: [c[0] + 0.5 * w * 0.99, c[1] - 0.6 * w * 0.7 * 1.25 - 20], pose: "pinch", handPx: 200, who: "cop_t" }) + P.gloveArm({ edge: "left", at: 0.35, wrist: [c[0] - 0.5 * w * 0.99, c[1] - 0.6 * w * 0.7 * 1.25 - 20], pose: "hold", handPx: 200, who: "cop_s" }); },
  { canvasLift: v });
CELLS.push(lift(0), lift(0.5), lift(1));
// ---- 3. plain keyX 900 (default) and 180 with the older GUARD
const older = (kx) => cell(`3 plain keyX ${kx}: the older guard`, "35b", 0.5, 0.9, 87.0, () => {
  const who = "guard", k = P.kFor(who, 720), g = P.geo(who), cx = 540, cy = 980, feet = cy - g.hc * k;
  return at(P.cast(who, { k, older: 1, q: 0.15, e: { turn: -0.15, lid: 0.35, brow: 0.3, mouth: "line", look: [0, 0.35] }, still: false, breathP: 3, breathK: 1, grade: { mode: "plain", pool: [(kx - cx) / k, (800 - feet) / k, 800 / k] } }), cx, feet, k); },
  { keyX: kx });
CELLS.push(older(900), older(180));
// ---- 4. stairs: MORNING down the stairs of 33a (tread 5 = reference: y 1.14, centre z 1.69), three phases; and COP_T on the last treads (30a camera)
const mor = (w, label) => cell(label, "33a", 0, 0.9, 80.0, (K) => {
  const s = stand(K, "morning", 2.35, 1.69 + 0.22 * 2 * w, { ...{ mode: "morning", pool: [2.3, 1.4, 2.0, 2.5] }, q: 0.5, walk: w, stairs: { rise: 0.19, run: 0.22, dir: -1 }, e: { brim: 0 }, arms: ["down", "down"] }, 1.14 - 0.19 * 0);
  return s ? s.svg : ""; }, { cam: { C: [0.40, 1.90, 4.90], T: [2.10, 1.60, 2.30], f3: 1200 } });
CELLS.push(mor(0.12, "4 stairs: MORNING walk 0.12"), mor(0.37, "4 stairs: MORNING walk 0.37"), mor(0.62, "4 stairs: MORNING walk 0.62"));
CELLS.push(cell("4b stairs: COP_T last treads (30a)", "30", 0, 0.9, 83.95, (K) => {
  const s = stand(K, "cop_t", 1.45, 2.57, { ...BASE, q: 0.2, walk: 0.3, stairs: { rise: 0.19, run: 0.22, dir: -1 }, e: { brim: 1 } }, 0.38);
  return s ? s.svg : ""; }, { cam: { C: [0.80, 1.00, 5.90], T: [1.90, 1.10, 2.90], f3: 1150 } }));
// ---- 5. etchOff: 21b camera, the etching in a glove: 0 / 1
const etch = (e) => cell(`5 dutch etchOff e ${e}`, "21b", 0.5, 1.5, 53.14, (K) => {
  const p0 = proj(K, [3.975, 1.3 + 0.10 * e, 6.29 - 0.12 * e - 0.05]);
  return p0 ? P.gloveArm({ edge: "right", at: 0.55, wrist: [p0[0] + 260, p0[1] + 90], pose: "pinch", handPx: 300, who: "cop_t" }) : ""; },
  { etchOff: [0, 0.10 * e, -0.12 * e] });
CELLS.push(etch(0), etch(1));
// ---- 6. eagleOff: 23b camera, the eagle in a glove's palm (the lib eagle hidden)
CELLS.push(cell("6 gallery eagleOff + eagle in the palm", "23b", 0, 2.0, 61.8, (K) => {
  const hand = `<g transform="translate(560,1040) rotate(-60) scale(1.0)">${GH.props.eagle({ snap: 1 })}</g>`;
  return hand + P.gloveArm({ edge: "right", at: 0.5, wrist: [640, 1290], pose: "palm", handPx: 220, who: "cop_s", rot: -45 }); }, { eagleOff: true, snap: 1 }));
CELLS.push(cell("6b gallery (default: the eagle on the pole)", "23b", 0, 0.5, 61.8, null, { snap: 0 }));
// ---- 7. office tear 0 / 0.5 / 1 (shot 31b)
const tear = (v) => cell(`7 office tear ${v}`, "31b", 0, 0.9, 88.14, null, { tear: v });
CELLS.push(tear(0), tear(0.5), tear(1));
// ---- 8. lobby shot 10 (camera behind a wall): no cinder lines across the faces
CELLS.push(cell("8 lobby shot 10: cinder cull", "10", 0.5, 1.0, 17.0, null, {}));
// ---- 9. headphones: GUARD front, 3/4, profile, back at head 150 px
CELLS.push(plain("9 headphones: front, 3/4, side, back (GUARD)", () => {
  const who = "guard", k = P.kFor(who, 130); let s = "";
  [{ q: 0 }, { q: 0.7 }, { side: 1 }, { back: true }].forEach((c, i) => { const x = 300 + (i % 2) * 480, y = 1000 + Math.floor(i / 2) * 800; s += at(P.cast(who, { k, e: { headphones: 1, mouth: "line" }, ...c }), x, y, k); });
  return s; }));
// ---- 10. keyRing: MORNING's left hand holding it (the ring's top on the fist's bar point), then drop 0.35 / 0.7 / 1 on a plain ground
CELLS.push(plain("10 keyRing: held, drop 0 / 0.35 / 0.7 / 1", () => {
  const who = "morning", k = P.kFor(who, 300), g = P.geo(who), x = 540, feet = 1780, hs = 47.8 / 190, to = [-150, g.shY + 150];
  let s = at(P.cast(who, { k, q: 0, arms: [{ to, elbow: [-205, g.shY + 160], pose: "grip" }, "down"], e: { mouth: "line" } }), x, feet, k);
  const r = (d, px, py, sc) => `<g transform="translate(${n(px)},${n(py)}) scale(${sc})">${GH.props.keyRing({ drop: d })}</g>`;
  s += r(0, x + to[0] * k, feet + (to[1] - 120 * hs) * k, k * 0.44);
  [0.35, 0.7, 1].forEach((d, i) => { s += r(d, 160 + i * 300, 1150, k * 0.44); });
  return s; }));
// 11: the lib keyRing alone, big, drop 0 / 0.1 / 0.4 / 1
CELLS.push(plain("10b keyRing big: drop 0, 0.15, 0.5, 1", () => [0, 0.15, 0.5, 1].map((d, i) => `<g transform="translate(${190 + i * 230},300) scale(2.6)">${GH.props.keyRing({ drop: d })}</g>`).join("")));

export const PANELS = CELLS;
export const DUR = CELLS.length;
export const TIMELINE = CELLS.map((c, i) => ({ id: `miss-${i}`, at: i, end: i + 1 }));
export function draw(t) { const i = Math.min(CELLS.length - 1, Math.max(0, Math.floor(t + 1e-6))); setInk(1); return wrap(CELLS[i].fn()); }

import { pathToFileURL } from "node:url";
if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  const { spawnSync } = await import("node:child_process"), fs = await import("node:fs");
  const outDir = process.argv[2] || "/mnt/project-files/videos/old-cartoon/crime-heist/design/";
  fs.mkdirSync(outDir, { recursive: true });
  const PY = `
import sys, os, re, json, subprocess
from PIL import Image, ImageDraw, ImageFont
d, outDir, labels = sys.argv[1], sys.argv[2], json.loads(sys.argv[3])
F = ";".join(re.findall(r'^  "(\\[[^"]+)",?$', open("tools/svg2d/oldcel-finish.mjs").read(), re.M))
def font(k):
    try: return ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", k)
    except Exception: return ImageFont.load_default()
def still(i):
    src = [os.path.join(d, f) for f in sorted(os.listdir(d)) if f.endswith("-%d.00.png" % i) and not f.startswith("fin")][0]
    o = "%s/fin-%d.png" % (d, i)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-filter_complex", F, "-map", "[v]", "-frames:v", "1", o], check=True)
    return Image.open(o).convert("RGB")
ims = [still(i) for i in range(len(labels))]
W, H, COLS, PAD, LAB = 300, 533, 6, 8, 30
rows = (len(ims) + COLS - 1) // COLS
sheet = Image.new("RGB", (COLS * (W + PAD) + PAD, rows * (H + LAB + PAD) + PAD), (26, 20, 24)); dr = ImageDraw.Draw(sheet)
for i, (lab, im) in enumerate(zip(labels, ims)):
    x, y = PAD + (i % COLS) * (W + PAD), PAD + (i // COLS) * (H + LAB + PAD)
    sheet.paste(im.resize((W, H), Image.LANCZOS), (x, y + LAB)); dr.text((x + 4, y + 8), lab[:34], fill=(242, 234, 210), font=font(12))
sheet.save("%s/missing-apis-v1.jpg" % outDir, quality=88); print("wrote", "%s/missing-apis-v1.jpg" % outDir, sheet.size)
`;
  const dir = "out/gh-missing-apis"; fs.mkdirSync(dir, { recursive: true });
  const r = spawnSync("node", ["tools/svg2d/render.mjs", "storyboards/series/crime/heist/gh-missing-apis-sheet.mjs", "out/gh-missing-apis.mp4", "--stills", Array.from({ length: CELLS.length }, (_, i) => i).join(","), "--dir", dir], { stdio: "inherit" }); if (r.status) process.exit(r.status);
  const p = spawnSync("python3", ["-I", "-c", PY, dir, outDir, JSON.stringify(CELLS.map((x) => x.label))], { stdio: "inherit" }); if (p.status) process.exit(p.status);
}
