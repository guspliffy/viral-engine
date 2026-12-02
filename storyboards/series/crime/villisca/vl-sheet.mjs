// Design self-check sheets for the Villisca axe murders (SomeOnesCrime; sets / props / light: Opus design v3; PEOPLE: Fable design
// v4, 1 Dec 2026: parts chars, faces, acting, shots, phone, move write design-sheet-v4-*; first test of
// docs/rules/design-guide.md): the people (turnaround + 3 acting poses), the sets in every light, the props, frame 0 + the
// held / peak moments full size, the frame-0 strip, a contact sheet of every shot at u 0.5, the PHONE SHEET (every shot at
// 360x640 with what a stranger would call it) and the MEASURING PASS (subject boxes read off the PNG by a with/without diff,
// mean luminance + near-black share). All drawn by tools/svg2d/lib/crime-villisca.mjs. Render path = tools/svg2d/render.mjs
// stills in headless Chromium + the old-cel finish (tools/svg2d/oldcel-finish.mjs) per still, then PIL sheets (labels on
// the sheet margin only, never in a picture).
//   node storyboards/series/crime/villisca/vl-sheet.mjs [outDir]   (default /mnt/project-files/videos/old-cartoon/crime-villisca/design/)
//   VL_PART=chars|faces|acting|sets|props|single|strip|shots|phone|measure|move renders those parts only (comma list)
//   move = a 12 fps strip of two people shots (S09, S15a: 2 s each) to show that the people act through the shot
import { DEPTH_DEFS, setInk } from "../../../../tools/svg2d/lib/oldcel.mjs";
import { VL } from "../../../../tools/svg2d/lib/crime-villisca.mjs";
export const W = 1080, H = 1920, FPS = 30;
const wrap = (body) => `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920"><defs>${DEPTH_DEFS}</defs>${body}</svg>`;
const at = (s, x, y, k = 0.5) => `<g transform="translate(${x},${y}) scale(${k})">${s}</g>`;
const floor = (x, y, w = 130) => `<ellipse cx="${x}" cy="${y + 4}" rx="${w}" ry="14" fill="#5a4a5a" opacity="0.28"/>`;

// ---- THE PEOPLE: front, true 3/4, side, back (one scale) on top; three of the film's own poses below, one per cell
const G = (w, o) => VL.geo(w, o || {});
const P = VL.props;
const POSES = {
  josiah: () => { const F = G("josiah"); return [
    { wear: "sunday", q: 0.7, e: { mouth: "smile", look: [0.5, 0.1] }, arms: ["down", { to: [150, F.shY + 250], elbow: [150, F.shY + 130], pose: "hold", bar: { d: 12, fill: "#3a3a40" } }], held: `<g transform="translate(150,${F.shY + 262}) scale(0.62)">${P.lantern({ t: 1 })}</g>` },
    { wear: "sunday", q: -0.7, e: { look: [-0.6, -0.1], brow: -0.2, mouth: "line" }, arms: [{ to: [-120, F.shY + 120], elbow: [-150, F.shY + 230], pose: "grip" }, "down"] },
    { wear: "night", e: { blink: 1 }, tilt: 10, arms: ["down", "down"] }]; },
  sarah: () => { const S = G("sarah"); return [
    { q: 0.7, e: { mouth: "smile", look: [0.6, 0.3] }, tilt: 8, arms: ["down", { to: [150, S.shY + 210], elbow: [120, S.shY + 150], pose: "open" }] },
    { q: -0.6, e: { mouth: "open", brow: 0.5, look: [-0.5, 0.5] }, tilt: -10, arms: [{ to: [-14, S.shY + 74], elbow: [-120, S.shY + 170], pose: "palm" }, "down"] },
    { wear: "night", q: 0.7, tilt: 18, headY: 20, e: { lid: 0.6, look: [0.6, 0.8], mouth: "smile" }, arms: ["down", { to: [150, S.shY + 250], elbow: [110, S.shY + 160], pose: "open" }] }]; },
  herman: () => [{ e: { mouth: "o", brow: 0.3, look: [0.3, -0.2] }, q: 0.6 }, { wear: "night", e: { blink: 1 }, tilt: 14 }, { q: -0.6, e: { mouth: "smile", look: [-0.4, 0] } }],
  katherine: () => { const k = G("katherine"); return [{ e: { mouth: "o", brow: 0.4, look: [0.4, -0.3] }, q: 0.6 }, { q: -0.5, e: { mouth: "smile" }, arms: [{ to: [-30, k.shY + 120], elbow: [-90, k.shY + 120], pose: "open" }, { to: [30, k.shY + 120], elbow: [90, k.shY + 120], pose: "open", mirror: true }] }, { wear: "night", e: { blink: 1 }, tilt: -14 }]; },
  boyd: () => [{ e: { mouth: "o", brow: 0.4 }, q: 0.6 }, { wear: "night", e: { blink: 1, mouth: "o" }, tilt: 16 }, { q: -0.6, e: { mouth: "smile", look: [-0.5, 0.2] } }],
  paul: () => [{ wear: "night", e: { lid: 0.7, look: [0.2, 0.4] }, tilt: 12 }, { e: { mouth: "smile" }, q: 0.6 }, { wear: "night", e: { blink: 1 }, tilt: -18 }],
  lena: () => { const l = G("lena"); return [{ q: 0.7, e: { mouth: "smile", look: [0.6, -0.4], brow: 0.4 }, arms: ["down", { to: [110, l.shY + 60], elbow: [70, l.shY + 140], pose: "hold", bar: { d: 18, fill: "#f2ece0" } }] }, { q: 0.6, e: { mouth: "open", brow: 0.6, look: [0.5, -0.5] } }, { wear: "night", e: { blink: 1 }, tilt: 12 }]; },
  ina: () => { const l = G("ina"); return [{ q: 0.7, e: { mouth: "smile", look: [0.6, -0.5], brow: 0.5 }, arms: ["down", { to: [100, l.shY + 40], elbow: [60, l.shY + 130], pose: "hold", bar: { d: 18, fill: "#f2ece0" } }] }, { q: -0.6, e: { mouth: "o" }, tilt: -8 }, { wear: "night", e: { blink: 1 }, tilt: -12 }]; },
  mary: () => { const m = G("mary"); return [
    { q: 0.7, e: { look: [0.7, -0.1], brow: -0.4, mouth: "line" }, armsOver: true, arms: [{ to: [-40, m.shY - 70], elbow: [-130, m.shY + 110], pose: "hold", bar: { d: 16, fill: "#f6f2ea" } }, { to: [120, m.shY - 60], elbow: [150, m.shY + 110], pose: "hold", bar: { d: 16, fill: "#f6f2ea" } }] },
    { q: 0.7, e: { look: [0.6, 0], brow: -0.3, mouth: "line" }, arms: ["down", { to: [130, m.shY - 20], elbow: [150, m.shY + 150], pose: "grip" }] },
    { q: 0.6, armsOver: true, e: { shock: 0.7, brow: 0.9, look: [0.5, 0.1], mouth: "o" }, arms: [{ to: [14, m.chin + 6], elbow: [-120, m.shY + 170], pose: "palm" }, "down"] }]; },
  ross: () => { const r = G("ross"); return [
    { q: 0.7, e: { look: [0.6, 0], brow: -0.2, mouth: "line" }, arms: ["down", { to: [150, r.shY + 130], elbow: [150, r.shY + 240], pose: "pinch" }] },
    { q: 0.6, contra: -1, e: { shock: 0.8, brow: 0.8, look: [0.6, 0.2], mouth: "o" }, arms: ["down", { to: [150, r.shY + 330], elbow: [130, r.shY + 200], pose: "open" }] },
    { side: 1, stance: true, e: { mouth: "line" } }]; },
  marshal: () => { const m = G("marshal"); return [
    { q: 0.7, e: { mouth: "open", brow: -0.6, look: [0.6, 0] }, arms: ["hip", { to: [200, m.shY - 20], elbow: [170, m.shY + 130], pose: "palm" }] },
    { side: 1, walk: 0.25, e: { mouth: "line" } },
    { q: -0.7, e: { brow: -0.5, mouth: "line", look: [-0.5, 0.3] }, arms: ["hip", "hip"] }]; },
  preacher: () => { const p = G("preacher", { pose: "chair" }); return [
    { q: 0.7, e: { look: [0.8, 0], lid: 0.3, mouth: "line" }, arms: ["down", "down"] },
    { pose: "chair", chairDraw: true, q: 0.6, e: { look: [0.2, 0.7], lid: 0.4, mouth: "line" }, arms: ["lap", "lap"] },
    { pose: "chair", chairDraw: true, q: -0.5, e: { look: [-0.6, 0.1], brow: 0.2, mouth: "line" }, tilt: -6, arms: ["lap", "lap"] }]; },
  senator: () => { const s = G("senator"); return [
    { q: 0.7, e: { look: [0.7, 0.1], lid: 0.3, mouth: "line" }, arms: ["hip", "hip"] },
    { q: -0.7, e: { look: [-0.7, 0], brow: -0.2, mouth: "smile" }, arms: [{ to: [-140, s.shY + 140], elbow: [-170, s.shY + 250], pose: "hold", bar: { d: 12, fill: "#3a2a1e" } }, "down"] },
    { back: true }]; },
};
const NAMES = { josiah: "Josiah Moore (43)", sarah: "Sarah Moore (39)", herman: "Herman (11)", katherine: "Katherine (10)", boyd: "Boyd (7)", paul: "Paul (5)", lena: "Lena Stillinger (12)", ina: "Ina Stillinger (8)", mary: "Mary Peckham, neighbour", ross: "Ross Moore", marshal: "Hank Horton, marshal", preacher: "the preacher", senator: "the senator" };
const charPanel = (who) => () => { let s = `<rect width="1080" height="1920" fill="#e8dcc4"/><rect y="960" width="1080" height="960" fill="#ded0b6"/>`;
  const kid = VL.castH(who) < 660, k = kid ? 1.0 : 0.82, V = [0, 0.5, 1, 2], dx = 1080 / 4;
  V.forEach((v, i) => { s += floor(dx / 2 + i * dx, 905) + at(VL.turnaround(who, v, { still: true, back: v === 2 }), dx / 2 + i * dx, 905, k); });
  POSES[who]().forEach((o, i) => { const x = 180 + i * 360; s += floor(x, 1850) + at(VL.cast(who, { ...o }), x, 1850, k * 1.12); });
  return s; };
const crowdPanel = () => { let s = `<rect width="1080" height="1920" fill="#e8dcc4"/>`; ["manA", "manB", "womanA", "womanB"].forEach((w, i) => { s += floor(150 + i * 260, 900, 110) + at(VL.cast(w, { q: i % 2 ? 0.6 : -0.6, e: { mouth: i % 2 ? "smile" : "line" } }), 150 + i * 260, 905, 0.84); });
  s += floor(300, 1840) + at(VL.cast("manA", { q: 0.7, e: { mouth: "open", brow: -0.6, look: [0.6, 0] }, arms: ["down", { to: [210, -560], elbow: [150, -470], pose: "point" }] }), 300, 1850, 0.86);
  s += floor(780, 1840) + at(VL.cast("manB", { q: -0.7, e: { mouth: "open", brow: -0.5, look: [-0.6, 0] }, arms: [{ to: [-150, -650], elbow: [-175, -500], pose: "grip" }, "down"] }), 780, 1850, 0.86);
  return s; };
const CHARS = [...Object.keys(NAMES).map((w) => [NAMES[w], charPanel(w)]), ["townspeople", crowdPanel]];

// ---- THE SETS in each light state (people kept, at true scale)
const SETSHEET = () => VL.SET_VIEWS.map(([lab, id, u, t, over]) => [lab, () => VL.shot(id, u, t, over || {})]);
// ---- THE PROPS at full size
const PROPS = [["props", () => VL.propSheet()]];
// ---- frame 0 + the held / peak moments (full size)
export const HEROES = [["frame0-S01a", "S01a", 0.0, 0.0], ["S01a-t0.6", "S01a", 0.24, 0.6], ["S05-mirror", "S05", 0.42, 21], ["S06-the-sheet", "S06", 0.55, 25], ["S15b-the-bed", "S15b", 0.5, 52], ["S26-the-boot", "S26", 0.62, 88], ["S28-last-shot", "S28", 0.7, 99]];
const SINGLE = HEROES.map(([lab, id, u, t]) => [lab, () => VL.shot(id, u, t)]);
const STRIP = Array.from({ length: 31 }, (_, i) => [`t ${(i / 12).toFixed(2)}s`, () => VL.shot("S01a", Math.min(1, i / 12 / 2.4), i / 12)]);
const SHOTS = VL.SHOT_IDS.map((id, i) => [id, () => VL.shot(id, 0.5, VL.T0[id] + 1)]);
// the measuring pass: each hero still with its subject hidden, so the subject box is read off the PNG (diff)
const MEASURE = HEROES.flatMap(([lab, id, u, t]) => [[lab, () => VL.shot(id, u, t)], [lab + "-without", () => VL.shot(id, u, t, (VL.HIDE && VL.HIDE[id]) || { hide: true })]]);
// v2: the acting row (the film's own poses, one per cell at 60 % of the cell) and the faces at 450 px wide
const ACTING = VL.ACT_LABELS.map((lab, i) => [lab, () => VL.actingCell(i)]);
const FACES = [["faces A", () => VL.facesCell(0)], ["faces B", () => VL.facesCell(1)]];
// v4: the people move: S09 and S15a, 24 frames each at 12 fps
const MOVE = ["S09", "S15a"].flatMap((id) => Array.from({ length: 24 }, (_, i) => [`${id} ${(i / 12).toFixed(2)}s`, () => VL.shot(id, i / 23 * 0.8 + 0.1, VL.T0[id] + i / 12)]));
// v2: hero head sizes (px) + eye lines per shot, read from the same draw (VL.HEADS) -> out/vl-sheet/heads.json
export function headsTable() { const rows = {}; for (const id of VL.SHOT_IDS) { VL.shot(id, 0.5, VL.T0[id] + 1); rows[id] = VL.HEADS.map((h) => ({ ...h })); } for (const [lab, id, u, t] of HEROES) { VL.shot(id, u, t); rows[lab] = VL.HEADS.map((h) => ({ ...h })); } return rows; }
const PARTS = { chars: CHARS, acting: ACTING, faces: FACES, sets: SETSHEET(), props: PROPS, single: SINGLE, strip: STRIP, shots: SHOTS, phone: SHOTS, measure: MEASURE, move: MOVE };
const PART = (process.env.VL_PART || "shots").split(",")[0];
export const PANELS = PARTS[PART];
export const DUR = PANELS.length;
export function draw(t) { const i = Math.min(PANELS.length - 1, Math.round(t)); setInk(1); return wrap(PANELS[i][1]()); }

// run as a script: every part -> stills -> finish -> sheets
import { pathToFileURL } from "node:url";
if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  const { spawnSync } = await import("node:child_process");
  const outDir = process.argv[2] || "/mnt/project-files/videos/old-cartoon/crime-villisca/design/";
  const parts = process.env.VL_PART ? process.env.VL_PART.split(",") : ["chars", "acting", "faces", "sets", "props", "single", "strip", "shots", "phone", "measure"];
  const fs = await import("node:fs"); fs.mkdirSync("out/vl-sheet", { recursive: true }); fs.writeFileSync("out/vl-sheet/heads.json", JSON.stringify(headsTable()));
  for (const part of parts) {
    const dir = `out/vl-sheet/${part}`, n = PARTS[part].length;
    if (part !== "phone") { const r = spawnSync("node", ["tools/svg2d/render.mjs", "storyboards/series/crime/villisca/vl-sheet.mjs", `out/vl-${part}.mp4`, "--stills", Array.from({ length: n }, (_, i) => i).join(","), "--dir", dir], { stdio: "inherit", env: { ...process.env, VL_PART: part } }); if (r.status) process.exit(r.status); }
    const r = spawnSync("python3", ["storyboards/series/crime/villisca/vl-sheet.py", part, dir, outDir, JSON.stringify(PARTS[part].map((p) => p[0])), JSON.stringify(VL.READ_AS)], { stdio: "inherit" });
    if (r.status) process.exit(r.status);
  }
}
