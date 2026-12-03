// Combined design sheets for the Gardner heist: the PEOPLE (crime-heist-people.mjs, P) standing inside the SETS (crime-heist-sets.mjs, GH), one design check.
// Spec rows: DESIGN-PEOPLE.md section 8 (who, view, pose, hands, face) + DESIGN-SETS.md SHOTS (camera, marks). Positions of people come from the set's marks / stated
// points; sizes come from the set's camera and the heights DESIGN-SETS.md assumes (young guard 1.78, guard 2 1.80, taller cop 1.88, shorter cop 1.74, MORNING 1.78 assumed).
// People are drawn flat over the finished set (no occlusion, no light grade) except where the spec names an occluder (the ledge in 3b); every other fit problem is for the director.
//   node storyboards/series/crime/heist/gh-combined-sheet.mjs [outDir]   (default /mnt/project-files/videos/old-cartoon/crime-heist/design/)
//   GH_PART=frame0|strip|cast renders those parts only (comma list). GH_MEASURE=1 prints head px / height px / feet y per person and exits (no render).
// Writes frame0-full-v1.jpg (shot 1 at 0.6 s, 1080x1920), frame0-strip-v1.jpg (8 frames 0.0-2.3 s in one row), cast-in-sets-v1.jpg (12 cells, 360x640), phone-v1.jpg (same 12 at 270x480).
// Checks (run from the repo root; every cell is one 1 s "shot" of the TIMELINE):
//   node tools/svg2d/headcheck.mjs storyboards/series/crime/heist/gh-combined-sheet.mjs --lib tools/svg2d/lib/crime-heist-people.mjs
//   node tools/svg2d/armcheck.mjs  storyboards/series/crime/heist/gh-combined-sheet.mjs --lib tools/svg2d/lib/crime-heist-people.mjs
import { DEPTH_DEFS, setInk } from "../../../../tools/svg2d/lib/oldcel.mjs";
import { DEFS as SG_DEFS } from "../../../../tools/svg2d/lib/crime-setagaya.mjs";
import { toCam, scrK, proj } from "../../../../tools/svg2d/lib/oldcel3d.mjs";
import * as GHL from "../../../../tools/svg2d/lib/crime-heist-sets.mjs";
import * as P from "../../../../tools/svg2d/lib/crime-heist-people.mjs";
const { GH } = GHL;
export const W = 1080, H = 1920, FPS = 30;
const wrap = (body) => `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920"><defs>${DEPTH_DEFS}${SG_DEFS}</defs>${body}</svg>`;
const n = (v) => Math.round(v * 10) / 10;
const at = (s, x, y, k) => `<g transform="translate(${n(x)},${n(y)}) scale(${k})">${s}</g>`;
const clip = (id, x, y, w, h, inner) => `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`;
const HM = { cop_s: 1.74, cop_t: 1.88, guard: 1.78, guard2: 1.80, morning: 1.78 };   // metres (DESIGN-SETS.md l.16; morning assumed)
const LOG = [];
let CUR = "";

// a person standing at world (x, y feet, z): scale from the camera depth and the real height; returns { svg, S, k, card(pt) }
function stand(K, who, x, z, o = {}, y = 0) {
  const q = toCam(K, [x, y, z]); if (q[2] < 0.3) { LOG.push(`${CUR}  ${who} at [${x},${z}]: behind / at the lens (depth ${n(q[2])} m), not drawn`); return null; }
  const S = scrK(K, q), k = K.f3 / q[2] * HM[who] / P.castH(who), g = P.geo(who, o);
  const head = 2.05 * P.HD[who].hh * k, tall = P.castH(who) * k;
  LOG.push(`${CUR}  ${who}: depth ${n(q[2])} m, head ${Math.round(head)} px, standing height ${Math.round(tall)} px, feet at screen (${Math.round(S[0])}, ${Math.round(S[1])}), k ${n(k * 1000) / 1000}`);
  const card = (p) => { const c = toCam(K, p); if (c[2] < 0.1) return [0, 0]; const s = scrK(K, c); return [(s[0] - S[0]) / k, (s[1] - S[1]) / k]; };   // a world point -> card px
  const rim = o.rimC ? { rim: o.rimC, rimW: 3 / k, rimSide: o.rimSide ?? -1 } : {};
  const opts = { ...o }; delete opts.rimC; delete opts.rimSide;
  return { S, k, g, card, svg: at(P.cast(who, { ...rim, k, ...opts }), S[0], S[1], k) };
}
const camOf = (id, u) => GH.shotCam(id, u);
// one cell: the set (GH.shot id u t) + people(K) layered over it; T0 = the shot's film time (the people's idle life is keyed on it)
const cellOf = (label, id, u, t, T0, people) => ({ label, id, fn: () => { CUR = `shot ${label}`; P.setTime(T0 + t); const K = camOf(id, u), set = GH.shot(id, u, t, {}); P.setTime(T0 + t); return set + (people && K ? people(K, u, t, T0 + t) : ""); } });
// the film's hand states for the guard's right hand (people spec row 1, set spec: press 0.40-0.52, hold, lifts 1.1, the cuff slides back after)
const ramp = (v, a, b) => Math.max(0, Math.min(1, (v - a) / (b - a)));

// ---- shot 1: the guard's right forearm + hand from lower right over the buzzer; the set draws the monitor and the feed with the two caps
const hand1 = (K, t) => {
  const press = ramp(t, 0.4, 0.52) * (1 - ramp(t, 1.1, 1.25)), slide = ramp(t, 1.1, 1.4), trem = t < 0.4 ? 3 * Math.sin(t * 2 * Math.PI * 9) : 0;
  const B = proj(K, [-0.37, 0.85, 4.30]);   // the buzzer button (set spec)
  const k = 7.6, g = P.geo("guard"), Wc = [0, g.shY + 220], off = [150, -290];   // off = where the pressed thumb pad sits relative to the wrist at rotate(150), k 7.6 (measured on the people sheet's own still)
  const wx = B[0] - off[0] + trem, wy = B[1] - off[1];   // the wrist: thumb pad on the buzzer at press 1
  LOG.push(`${CUR}  guard right hand: thumb tip target (${Math.round(B[0])}, ${Math.round(B[1])}), wrist (${Math.round(wx)}, ${Math.round(wy)}), press ${n(press * 100) / 100}`);
  const A = P.cast("guard", { q: 0, part: "arms", k, arms: [{ to: [16, g.shY + 12], pose: "open" }, { to: Wc, elbow: [120, g.shY + 120], pose: "thumb", press, slide, watch: "leather" }] });
  return `<g transform="translate(${n(wx)},${n(wy)}) rotate(150) scale(${k}) translate(${-Wc[0]},${-Wc[1]})">${A}</g>`;
};
const SHOT1 = (t) => cellOf(`shot 1 t ${t.toFixed(2)} s`, "1", t / 2.3, t, 0, (K, u, tt) => hand1(K, tt));

// ---- the 12 cast-in-set cells (the middle of each shot)
const CELLS = [];
// 3 (3b, the push past the cop's shoulder): COP_T from behind at [0.35, 0.50] (behind the lens by mid-move), GUARD at [-0.25, 4.85] q 0.6, hand to the nape, behind the ledge
CELLS.push(cellOf("3 (3b) lobby: guard past the cop's shoulder", "3b", 0.5, 0.9, 4.8, (K) => {
  let s = ""; const T = stand(K, "cop_t", 0.35, 0.50, { back: true, q: 0, e: { turn: -0.3, brim: 1.0 }, arms: ["down", "down"] }); if (T) s += T.svg;
  const Gd = stand(K, "guard", -0.25, 4.85, { q: 0.6, e: { mouth: "half", brow: 0.4, lid: 0 }, breathP: 2.2, breathK: 1.6 });
  if (Gd) { const g = Gd.g, ly = proj(K, [-0.25, 1.08, 3.62]);
    const G2 = stand(K, "guard", -0.25, 4.85, { q: 0.6, e: { mouth: "half", brow: 0.4, lid: 0 }, breathP: 2.2, breathK: 1.6, arms: [{ to: [-72, g.chin + 24], elbow: [-210, g.shY + 70], pose: "palm" }, "down"] });
    LOG.pop(); s += clip("led3", 0, 0, 1080, n(ly[1]), G2.svg); }
  return s; }));
// 5: COP_S leaning on the ledge (forearms on it: contacts [-0.45,1.08,3.62] / [-0.10,1.08,3.62]), body at [-0.30, 3.10]; GUARD (foreground, seated) and COP_T (by the door) have no position in the set spec: not placed
CELLS.push(cellOf("5 lobby: COP_S leans on the ledge", "5", 0.5, 0.75, 9.4, (K) => {
  const base = { q: -0.6, lean: 28, tilt: -12, e: { brim: 1.0, glint: 0.6, mouth: "open" } };
  const C0 = stand(K, "cop_s", -0.30, 3.10, base); if (!C0) return ""; LOG.pop();
  const tgt = C0.card([-0.45, 1.08, 3.62]), C = stand(K, "cop_s", -0.30, 3.10, { ...base, arms: [{ to: tgt, elbow: [tgt[0] - 120, tgt[1] + 120], pose: "palm" }, { to: [92, C0.g.waist + 4], elbow: [190, C0.g.shY + 120], pose: "grip" }] }); return C.svg; }));
// 8: GUARD at [2.32, 2.30] facing +x, cheek on the wall, cuffs closing behind; COP_T behind him (3/4 back); COP_S's arms low right are not placed (no position)
CELLS.push(cellOf("8 lobby: guard on the wall, cuffs closing", "8", 0.5, 0.75, 15.3, (K) => {
  const o0 = { side: 1 }, G0 = stand(K, "guard", 2.32, 2.30, o0); if (!G0) return ""; LOG.pop();
  const g = G0.g, cu = [[-70, g.waist + 30], [-40, g.waist + 44]];
  const Gd = stand(K, "guard", 2.32, 2.30, { side: 1, e: { turn: -0.55, press: 1, brow: 1, shock: 0.8, mouth: "o", look: [-0.9, 0.2], brim: 0 }, still: false, breathP: 1.0, breathK: 1.6, nod: 0, near: { to: cu[0], pose: "grip" }, far: { to: cu[1], pose: "grip" }, over: P.cuffRings([cu[0][0] + 6, cu[0][1] - 4], [cu[1][0] - 2, cu[1][1] + 6], 0, 0) });
  const T = stand(K, "cop_t", 1.87, 2.30, { back: true, q: 0, lean: 10, e: { turn: -0.3, brim: 1.0 }, arms: [{ to: [-30, -330], pose: "palm" }, { to: [60, -150], pose: "grip" }] });
  return (T ? T.svg : "") + Gd.svg; }));
// 12: both guards on the floor, taped, cuffed (set marks: GUARD at the bench leg [1.15, 4.30] RIGHT, GUARD2 at the low pipe [-0.30, 4.55] LEFT: the cuff targets follow the set; q mirrored from the people sheet so they face each other)
const floorG = (K, a) => { const g1 = stand(K, "guard", 1.15, 4.30, { q: -0.6, pose: "floor", arms: "cuffed", cuffTo: "leg", pipeX: 20, pull: 0.2, e: { tape: 1, mouth: "tight", sweat: 0, beads: 1, turn: -0.4 }, tilt: -8, still: false, breathP: 2.2, breathK: 1.6, ...(a.g1 || {}) });
  const g2 = stand(K, "guard2", -0.30, 4.55, { q: 0.6, pose: "floor", arms: "cuffed", cuffTo: "pipe", pipeX: -30, pull: 0.2, e: { tape: 1, mouth: "open", turn: 0.4 }, tilt: 12, ...(a.g2 || {}) });
  return (g2 ? g2.svg : "") + (g1 ? g1.svg : ""); };
CELLS.push(cellOf("12 basement: both guards on the floor", "12", 0.5, 1.3, 22.4, (K) => floorG(K, {})));
// 14: GUARD close, 3/4 (q 0.35), taped, sweat; COP_S's mouth at the top right is not placed (no position)
CELLS.push(cellOf("14 basement: taped guard close", "14", 0.5, 1.25, 27.0, (K) => { const G = stand(K, "guard", 1.15, 4.30, { q: 0.35, pose: "floor", arms: "cuffed", e: { tape: 1, sweat: 0.55, beads: 1, mouth: "tight", turn: 0.3, hang: 0 }, tilt: 6, still: false, breathP: 2.2, breathK: 1.6 }); return G ? G.svg : ""; }));
// 18 (18a, the Dutch Room part): COP_T's right glove + COP_S's left glove lift the canvas by its top corners; the canvas ~900 px, centre = the pool point [-1.5, 1.0, 7.4]
CELLS.push(cellOf("18 (18a) dutch room: gloves lift the canvas", "18a", 0, 0.5, 37.6, (K) => {
  const c = proj(K, [-1.5, 1.0, 7.4]), s = 200 / 168; let out = "";
  const k = K.f3 / toCam(K, [-1.5, 1.0, 7.4])[2];   // px per metre at the canvas
  LOG.push(`${CUR}  gloves: canvas centre screen (${Math.round(c[0])}, ${Math.round(c[1])}), ${Math.round(k)} px per metre; canvas 0.9 m wide would be ${Math.round(k * 0.9)} px`);
  const L = [c[0] - 0.45 * k, c[1] - 0.35 * k], R = [c[0] + 0.45 * k, c[1] - 0.35 * k];
  out += `<g transform="translate(${n(R[0])},${n(R[1])}) scale(${n(s)})">${P.glove("pinch", 1)}</g><g transform="translate(${n(L[0])},${n(L[1])}) scale(${n(s)})">${P.glove("hold", 1)}</g>`;
  return out; }));
// 22 (22a): the two thieves on the loggia, COP_T (taller) at x -5.75, COP_S at x -6.45, mid-walk z 9.25; profile walk with the moonlit rim as DESIGN-PEOPLE row 22 asks
CELLS.push(cellOf("22 (22a) courtyard loggia: the thieves walk", "22a", 0.5, 0.9, 47.4, (K) => {
  const S = stand(K, "cop_s", -6.45, 9.25, { side: 1, walk: 0.55, rimC: "#7f97c8", rimSide: -1 }, 4.8); const gt = P.geo("cop_t");
  const T = stand(K, "cop_t", -5.75, 9.25, { side: 1, walk: 0.05, rimC: "#7f97c8", rimSide: -1, far: { to: [170, gt.shY + 190], pose: "grip", slide: 1, watch: "steel" }, near: { to: [130, gt.shY + 200], pose: "thumb", press: 0.5 }, e: { brim: 1.0 }, nod: 8 }, 4.8);
  return (S ? S.svg : "") + (T ? T.svg : ""); }));
// 25: no person in the shot (the empty wall)
CELLS.push(cellOf("25 blue room: the empty wall (no person)", "25", 0.5, 1.2, 56.6, null));
// 29: GUARD (near) q 0.4 + GUARD2 soft behind, taped, breathing
CELLS.push(cellOf("29 basement: two men breathing", "29", 0.5, 1.1, 68.6, (K) => floorG(K, { g1: { q: 0.4, e: { tape: 1, mouth: "open", turn: 0.2 }, tilt: 0 }, g2: { e: { tape: 1, mouth: "open" } } })));
// 30: low camera behind the guards (seen from BEHIND: back view); the cops stand at the marks [2.4, 2.9] (COP_S, screen left) and [2.0, 2.6] (COP_T, right), leaning over them
CELLS.push(cellOf("30 basement: the cops lean over the guards", "30", 0.5, 1.2, 70.8, (K) => {
  const g1 = stand(K, "guard", 1.15, 4.30, { back: true, q: 0, pose: "floor", arms: "cuffed", e: { tape: 1, mouth: "tight", turn: 0.5 }, tilt: 10 });
  const g2 = stand(K, "guard2", -0.30, 4.55, { back: true, q: 0, pose: "floor", arms: "cuffed", e: { tape: 1, mouth: "line" } });
  const A = stand(K, "cop_s", 2.4, 2.9, { q: 0.4, lean: 38, tilt: 10, e: { brim: 1.0, glint: 0.8, mouth: "line" }, arms: [{ to: [-70, -240], elbow: [-210, -430], pose: "palm" }, { to: [90, -240], elbow: [210, -430], pose: "palm" }] });
  const B = stand(K, "cop_t", 2.0, 2.6, { q: -0.4, lean: 30, tilt: -10, e: { brim: 1.0, mouth: "line" }, arms: [{ to: [-120, -640], elbow: [-230, -480], pose: "hold", bar: { d: 34, fill: "#101018" } }, { to: [60, -380], pose: "grip" }] });
  return [B, A, g2, g1].map((x) => (x ? x.svg : "")).join(""); }));
// 33 (33a): MORNING on the bottom step of the stairs (nose at z 2.9, riser 0.19 -> the first tread y 0.19), the guards taped low in the foreground (back view)
CELLS.push(cellOf("33 (33a) basement: MORNING on the stairs", "33a", 0.5, 1.0, 80.0, (K) => {
  const M = stand(K, "morning", 2.35, 2.75, { q: 0.5, e: { shock: 0.8, brow: 0.9, mouth: "open", look: [0.4, 0.3] }, arms: [{ to: [-170, -380], elbow: [-170, -480], pose: "open" }, { to: [150, -520], elbow: [180, -420], pose: "hold", bar: { d: 34, fill: "#101018" } }] }, 0.19);
  const a = stand(K, "guard", 1.15, 4.30, { back: true, q: 0, pose: "floor", arms: "cuffed", cuffsShown: true, cuffTo: "leg", e: { tape: 1, turn: -0.5, mouth: "open" } });
  const b = stand(K, "guard2", -0.30, 4.55, { q: -0.6, pose: "floor", arms: "cuffed", e: { tape: 1, mouth: "open" } });
  return (M ? M.svg : "") + (a ? a.svg : "") + (b ? b.svg : ""); }));
// 37 (37b start): ISABELLA's painting on the set's canvas (0.81 m wide, face at the mark [0, 2.56, 3.99]), clipped to the canvas; candle 0.9 (1.5 s into the shot)
CELLS.push(cellOf("37 (37b) Isabella in her frame", "37b", 0, 0, 93.4 + 1.5, (K) => {
  const R = P.isabellaRect(), g = P.geo("isabella"), a = proj(K, [-0.405, 1.99, 3.99]), b = proj(K, [0.405, 1.99, 3.99]), f = proj(K, [0, 2.56, 3.99]), c0 = proj(K, [0, 1.04, 3.99]), c1 = proj(K, [0, 2.94, 3.99]);
  if (!a || !b || !f) return ""; const k = (b[0] - a[0]) / 500, head = 2.05 * P.HD.isabella.hh * k;
  LOG.push(`${CUR}  isabella: k ${n(k * 1000) / 1000}, head ${Math.round(head)} px, rect ${Math.round(500 * k)} x ${Math.round((R.y1 - R.y0) * k)} px, canvas ${Math.round(b[0] - a[0])} x ${Math.round(c0[1] - c1[1])} px`);
  const svg = at(P.isabella({ k, candle: 0.9 }), f[0], f[1] - g.hc * k, k), x0 = f[0] - 250 * k, y0 = f[1] - g.hc * k + R.y0 * k;
  return clip("isa", n(x0), n(Math.max(c1[1], y0)), n(500 * k), n((R.y1 - R.y0) * k), svg); }));
export const CELLS_ = CELLS;
export const FRAME0 = [SHOT1(0.6)];
export const STRIP = Array.from({ length: 8 }, (_, i) => SHOT1(i * 2.3 / 7));
const PARTS = { frame0: FRAME0, strip: STRIP, cast: CELLS };
const SEL = (process.env.GH_PART || "frame0,strip,cast").split(",");
const ALL = SEL.flatMap((p) => PARTS[p].map((c) => ({ part: p, ...c })));
export const PANELS = ALL;
export const DUR = ALL.length;
export const TIMELINE = ALL.map((c, i) => ({ id: `${c.part}-${i}`, at: i, end: i + 1 }));
export function draw(t) { const i = Math.min(ALL.length - 1, Math.max(0, Math.floor(t + 1e-6))); setInk(1); return wrap(ALL[i].fn()); }

import { pathToFileURL } from "node:url";
if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  const { spawnSync } = await import("node:child_process"), fs = await import("node:fs");
  const outDir = process.argv[2] || "/mnt/project-files/videos/old-cartoon/crime-heist/design/";
  if (process.env.GH_MEASURE) { for (const c of ALL) { setInk(1); c.fn(); } console.log(LOG.join("\n")); process.exit(0); }
  fs.mkdirSync(outDir, { recursive: true });
  const PY = `
import sys, os, re, json, subprocess
from PIL import Image, ImageDraw, ImageFont
part, d, outDir, labels = sys.argv[1], sys.argv[2], sys.argv[3], json.loads(sys.argv[4])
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
def grid(ims, labs, W, H, COLS, name, fs=15, cut=60):
    PAD, LAB = 8, 30
    rows = (len(ims) + COLS - 1) // COLS
    sheet = Image.new("RGB", (COLS * (W + PAD) + PAD, rows * (H + LAB + PAD) + PAD), (26, 20, 24)); dr = ImageDraw.Draw(sheet)
    for i, (lab, im) in enumerate(zip(labs, ims)):
        x, y = PAD + (i % COLS) * (W + PAD), PAD + (i // COLS) * (H + LAB + PAD)
        sheet.paste(im.resize((W, H), Image.LANCZOS), (x, y + LAB)); dr.text((x + 4, y + 7), lab[:cut], fill=(242, 234, 210), font=font(fs))
    sheet.save("%s/%s" % (outDir, name), quality=88); print("wrote", "%s/%s" % (outDir, name), sheet.size)
if part == "frame0": ims[0].save("%s/frame0-full-v1.jpg" % outDir, quality=92); print("wrote frame0-full-v1.jpg", ims[0].size)
elif part == "strip": grid(ims, labels, 270, 480, 8, "frame0-strip-v1.jpg", 13, 18)
elif part == "cast":
    grid(ims, labels, 360, 640, 4, "cast-in-sets-v1.jpg", 14, 48)
    grid(ims, labels, 270, 480, 6, "phone-v1.jpg", 11, 38)
`;
  const LOGP = [];
  for (const part of SEL) {
    const dir = `out/gh-combined/${part}`, cells = PARTS[part], m = cells.length; fs.mkdirSync(dir, { recursive: true });
    const r = spawnSync("node", ["tools/svg2d/render.mjs", "storyboards/series/crime/heist/gh-combined-sheet.mjs", `out/gh-combined-${part}.mp4`, "--stills", Array.from({ length: m }, (_, i) => i).join(","), "--dir", dir], { stdio: "inherit", env: { ...process.env, GH_PART: part } }); if (r.status) process.exit(r.status);
    const p = spawnSync("python3", ["-I", "-c", PY, part, dir, outDir, JSON.stringify(cells.map((x) => x.label))], { stdio: "inherit" }); if (p.status) process.exit(p.status);
  }
}
