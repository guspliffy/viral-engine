// Tiktik folklore video: the COMBINED sheets (sets lib TS + people/creature lib T): frame 0 with the cast in it, its 0-2.5 s strip, and the cast in the sets. v2 (FABLE-CHECK items 4, 12, 13, 15).
// One still per cell, t = cell index + 0.5:  cell 0 = frame0-full still, cells 1..31 = strip frames 0..30 (t = i / 12 s), cells 32..39 = cast a..h, cell 40 = frame 0 without the creature (measuring only).
//   node tools/svg2d/render.mjs tools/svg2d/scenes/tiktik-combined-sheet.mjs out/tiktik/comb.mp4 --stills $(seq -s, 0.5 1 40.5) --dir out/tiktik/comb
//   node -e "import('./tools/svg2d/scenes/tiktik-combined-sheet.mjs').then(m=>console.log(JSON.stringify(m.report())))" > out/tiktik/comb/notes.json
//   node -e "import('./tools/svg2d/scenes/tiktik-combined-sheet.mjs').then(m=>process.stdout.write(m.COMPOSE))" > /tmp/comb.py && python3 -I /tmp/comb.py out/tiktik/comb /mnt/project-files/videos/folklore-legend/tiktik/design v2
// SCALE. Sets are metres (P(cam,X,Y,Z).s = px per metre), people are figure units u (1 u = 1 cm): K = s / 100 at the person's own depth.
//   Layer order: back -> contact shadows -> people -> front -> light -> grade -> vignette (people stand between back and front: net, blanket).
// PROPS. Every prop a hand holds is the SET's drawing (TS.prop, origin = the grip, in u with k = 1) put into person() as mid / midAbs: the people lib's grey stand-ins are not used here.
// THE INTERFACE WITH THE PEOPLE LIB for the creature's contact heights (FABLE-CHECK item 4): this scene passes crouch({ ground: { F1, F2, W, WF } }): the height of each planted
//   contact in u under the origin, + = lower, already including the 1.5 u of claw sunk INSIDE the thatch (F1 rear foot, F2 front foot, W near hand, WF far hand). T.CAPS.crouchGround
//   says the lib reads it; until then the printed gaps are the unadjusted ones.
import * as TS from "../lib/legend-tiktik-sets.mjs";
import * as T from "../lib/legend-tiktik-people.mjs";
import { P } from "../lib/legend.mjs";
export const W = 1080, H = 1920, FPS = 30, DUR = 41;
const svg = (b, grade = true) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${TS.defs()}${b}${grade ? TS.grade() : ""}${TS.vignette()}</svg>`;
const f = (v) => +(+v).toFixed(2);
const clamp01 = (v) => Math.max(0, Math.min(1, v)), ease01 = (u) => u * u * (3 - 2 * u);
// a figure/prop group placed at a world point; K = px per u at that depth
const at = (c, X, Y, Z, inner) => { const p = P(c, X, Y, Z); return `<g transform="translate(${f(p.x)},${f(p.y)}) scale(${f(p.s / 100)})">${inner}</g>`; };
const ell = (cx, cy, rx, ry, op = 0.34, fill = "#140a18") => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" opacity="${op}"/>`;
// contact shadows in u: under both soles, and a soft wide one under the body
const feetShadow = (rx = 26, ry = 4, dx = 2) => ell(dx, 1, rx + 10, ry + 2, 0.18) + ell(dx, 0.5, rx, ry, 0.38);
const prop = (kind, x, y, st = {}, t = 0, rot = 0) => `<g transform="translate(${f(x)},${f(y)}) rotate(${rot})">${TS.prop(kind, 0, 0, 1, st, t)}</g>`;   // the set's prop in u
// screen polygon (convex hull of a world box) used to hide a person behind a set piece that is drawn in `back`
function hull(pts) {
  const a = pts.map((p) => [p.x, p.y]).sort((u, v) => u[0] - v[0] || u[1] - v[1]), cr = (o, p, q) => (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0]);
  const lo = [], up = [];
  for (const p of a) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (const p of a.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
let CID = 0;
const behind = (c, box, inner) => {   // inner minus the screen hull of the world box {x0,x1,y0,y1,z0,z1}
  const pts = []; for (const X of [box.x0, box.x1]) for (const Y of [box.y0, box.y1]) for (const Z of [box.z0, box.z1]) pts.push(P(c, X, Y, Z));
  const id = `cb${CID++}`, d = "M" + hull(pts).map((p) => `${f(p[0])},${f(p[1])}`).join(" L") + " Z";
  return `<clipPath id="${id}"><path clip-rule="evenodd" d="M-50,-50 H${W + 50} V${H + 50} H-50 Z ${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`;
};
const all = (r, mid) => r.back + mid + r.front + r.light;
const lumOf = (s) => s;   // (luminance is measured by COMPOSE on the pixels)

// ---------------------------------------------------------------------------------------------- frame 0 (SET 2 cutaway night-calm + the cast)
const tiks = [[0.12, 0.9], [0.54, 0.6], [1.0, 0.35], [1.5, 0.15]];   // DESIGN-PEOPLE section 8: time (s), tikVol
const K0 = 4.3;                                                         // section 5 (a): frame 0 scale 4.3 px/u
const BEDY = 0.47;
// the crown's screen y under a screen x (the section plane Z = ROOM.front)
const camC = TS.CAM.cutaway, sSec = P(camC, 0, 0, TS.ROOM.front).s;
const crownPx = (sx) => { const X = (sx - W / 2) / sSec + camC.x; return P(camC, X, TS.crownY(X, 0), TS.ROOM.front).y; };
// the four planted contacts of the 3/4 crouch (x in u, DESIGN-PEOPLE section 5 (a) / FABLE-CHECK item 1): rear foot, front foot, near hand, far hand
const CONTACTS = [["rear foot", -22], ["front foot", -4], ["near hand", 47], ["far hand", 62]];
function creaturePlace(r) {
  // origin: the midpoint of the rear foot and the far hand sits on the crown's centre; y = the crown top
  const ox = r.ridge.x - ((-22 + 62) / 2) * K0, oy = r.ridge.y;
  const ground = {}, gaps = [];
  CONTACTS.forEach(([name, x], i) => {
    const sx = ox + x * K0, cy = crownPx(sx), g = (cy - oy) / K0 + 1.5, key = ["F1", "F2", "W", "WF"][i];
    ground[key] = +g.toFixed(2);
    const applied = T.CAPS?.crouchGround ? g : 0;
    gaps.push({ name, x: +sx.toFixed(1), crown: +cy.toFixed(1), tip: +(oy + applied * K0).toFixed(1), gap: +(cy - (oy + applied * K0)).toFixed(1) });
  });
  return { ox, oy, ground, gaps };
}
function frame0(ts, still, opt = {}) {
  const p = TS.lightState("night-calm"), c = TS.CAM.cutaway, r = TS.cutaway(c, 3.52 + (still ? 0 : ts), { ...p, gap: 0.15 });
  const cp = creaturePlace(r), { ox, oy } = cp, moon = { cx: (500 - ox) / K0, cy: (800 - oy) / K0, r: 365 / K0 };
  let env = T.tikEnv(-1, 1); for (const [tt, v] of tiks) if (ts >= tt && ts - tt < 0.5) env = T.tikEnv(ts - tt, v);
  const sink = still ? 0 : T.tr([[0, 0], [0.54, 0, "linear"], [1.8, 1]], ts), tapIdle = ts >= 2.1 && !still ? 2 * Math.max(0, Math.sin(Math.PI * (ts - 2.1) / 0.4)) : 0;
  const cr = T.crouch({ view: "q", sink, bob: still ? 0 : env.bob, throat: still ? 0 : env.throat, slip: still ? 0 : env.slip, shiver: still ? 0 : env.shiver, tap: still ? 0 : Math.max(env.tap, tapIdle), t: still ? 0.3 : ts, moon, bg: TS.M.moon, detail: 1, breath: ts >= 2.0 && !still ? 0 : 1, ground: cp.ground });
  // Lia on her back, crown at the pillow, mattress top (Y .47) at the bed middle (Z 3.0); hand on the belly = slide 1
  const op = still ? 1.1 : T.tr([[0, 0], [0.4, 0], [0.6, 0.5], [0.95, 0.5], [1.1, 1.1]], ts), lookY = still ? -1 : T.tr([[0.9, 0], [1.1, -1]], ts), slide = still ? 1 : clamp01((ts - 1.0) / 0.8);
  T.resetIds(); const bp = T.bedProp(); T.resetIds();
  let lia = T.lyingLia({ pose: "back", open: op, lookY, brow: op > 0.4 ? 0.6 : 0, slide: ease01(slide), t: still ? 0.3 : ts, breath: ts >= 2.0 && !still ? 0 : 1 });
  if (lia.startsWith(bp)) lia = lia.slice(bp.length);   // the grey stand-in bed is not drawn: the set has the real one
  const mid = at(c, -0.85, BEDY, 3.0, ell(88, 3, 90, 3.2, 0.3) + lia) + (opt.noCreature ? "" : `<g transform="translate(${f(ox)},${f(oy)}) scale(${K0})">${cr}</g>`);
  return svg(all(r, mid));
}

// ---------------------------------------------------------------------------------------------- the cast in the sets (cells a-h)
const bedroom = (name, over, cam = TS.CAM.bedroom) => { const p = TS.lightState(name); return { c: cam, r: TS.room(cam, 1.3 + 32 * 0.37, { ...p, ...over }) }; };
const BOLO_ARMS = { n: { W: [-6, -45], E: [-17, -52], pose: "hold", bar: { d: 2.6, fill: "#5a4636" } }, f: { W: [24, -47], E: [20, -56], pose: "palm" } };
function castA() {   // Lia asleep on her side in bed, SET 1 night-threat
  const { c, r } = bedroom("night-threat", { gap: 0.4, dip: 0.5, dust: 0.3 });
  T.resetIds(); const bp = T.bedProp(); T.resetIds();
  let lia = T.lyingLia({ pose: "side", open: 0, t: 1.3, breath: 1 }); if (lia.startsWith(bp)) lia = lia.slice(bp.length);
  return svg(all(r, at(c, -0.85, BEDY, 3.0, ell(86, 3, 88, 3.2, 0.3) + lia)));
}
function castB() {   // Ben on the stool with the set's bolo, by the bed, SET 1 night-calm. The blade lies 35 deg down over his dark shorts toward the dark bed side, not over the white pillow
  const { c, r } = bedroom("night-calm", { gap: 0.15 }, { ...TS.CAM.bedroom, x: -0.7 });   // the lens a little to the left: the stool is now at X -1.6
  T.resetIds();
  const ben = T.person("ben", { seat: T.SEAT_STOOL, armsAbs: true, weight: 0, tilt: -14, lookY: -1, midAbs: prop("bolo", -6, -44, {}, 1.3, 35), arms: BOLO_ARMS });
  return svg(all(r, at(c, TS.STOOL.X, 0, TS.STOOL.Z, feetShadow(34, 5, 8) + ben)));
}
// Lola at the window from a 3/4 camera INSIDE the room (front-left of her, x 0.9, z 1.0): the lens clears the bed and the trunk, so nothing covers her below the knee. Figure 640 px or more.
const LOLA_CAM = { x: 0.9, y: 1.1, z: 1.0, f: 1520, h0: 1194 };
function castC() {
  const { c, r } = bedroom("night-calm", { gap: 0.15 }, LOLA_CAM);
  T.resetIds();
  const lola = T.person("lola", { weight: -1, tilt: 10, arms: { n: { W: [10, -78], E: [-6, -72], pose: "grip" }, f: { W: [20, -74], E: [14, -72], pose: "palm" } }, mid: prop("bowl", 20, -76, {}, 1.3) });
  return svg(all(r, at(c, TS.SILL.bowl.X - 0.2, 0, 4.3, feetShadow(26, 4, 2) + lola)));
}
const PC = TS.CAM.porch, PR = TS.PORCH;
function castD() {   // Sela climbing the porch ladder with the set's pot, Lia on the bench, SET 4 (low batalan: floor line y 1480)
  TS.mood("day"); const r = TS.porch(PC, 1.3 + 35 * 0.37, {});
  T.resetIds();
  const Y1 = PR.ladder.rungs[0] + 0.012, Z1 = TS.porchLadderZ(Y1);   // far foot on rung 1, near foot on rung 2
  const sela = T.person("sela", { tilt: 6, smile: 1, weight: 0, legsJ: { n: [[-7, -84], [10, -52], [6, -20]], f: [[7, -84], [5, -44], [5, -5]] }, arms: { n: { W: [8, -108], E: [-14, -108], pose: "palm" }, f: { W: [24, -110], E: [16, -100], pose: "palm" } }, mid: prop("pot", 16, -104, { steam: 1 }, 1.3) });
  const lia = T.person("lia", { turn: -0.75, seat: T.SEAT_BENCH, armsAbs: true, weight: 0, arms: { n: { W: [8, -58], pose: "palm" }, f: { W: [-20, -42], pose: "palm", E: [-10, -80] } }, smile: 0.2 });
  const bx = (PR.bench.x0 + PR.bench.x1) / 2, bz = (PR.bench.z0 + PR.bench.z1) / 2;
  const mid = at(PC, PR.ladder.X, Y1, Z1, ell(4, 1, 24, 3.5, 0.4) + sela) + at(PC, bx, PR.PL, bz, feetShadow(30, 4, 8) + ell(0, -36, 26, 3, 0.25) + lia);
  return svg(all(r, mid), false);
}
function castE() {   // Sela at her gate waving, her own bandaged hand, SET 5 morning (mirrored so the raised hand lands on HAND X .32)
  TS.mood("morn"); const c = TS.gateCam(0), r = TS.gate(c, 1.3 + 36 * 0.37, {});
  T.resetIds();
  const sela = T.person("sela", { turn: -0.75, smile: 1, weight: 0.6, arms: { n: { W: [-20, -154], E: [-22, -128], pose: "open", bandage: true } } });
  return svg(all(r, at(c, TS.HAND.X - 0.2, 0, TS.STAND.gate.Z, feetShadow(26, 4, 0) + sela)), false);
}
function castF() {   // Lia with the newborn by the cradle (now at X -1.3), SET 1 warm
  const { c, r } = bedroom("warm", { cradle: 0, garlic: 1, salt: 1 });
  T.resetIds();
  const lia = T.person("lia", { turn: -0.75, belly: 0.25, weight: 0.2, tilt: 14, lookY: 1, smile: 0.7, open: 0.75, arms: { n: { W: [2, -100], E: [-17, -108], pose: "palm" }, f: { W: [6, -112], E: [14, -110], pose: "palm" } }, mid: `<g transform="translate(4,-110) rotate(-28)">${T.newborn({ t: 0.3 })}</g>` });
  return svg(all(r, at(c, -0.85, 0, 2.2, feetShadow(26, 4, 0) + lia)));
}
// shot 9, the reach: Sela's open hand 150 px or more across and 6 u above Lia's belly (a tight lens on the porch: f 3960 -> K about 12 at the two women)
const REACH_CAM = { x: 0.1, y: 1.15, z: 0, f: 4400, h0: 1330 };
function castG() {
  TS.mood("day"); const c = REACH_CAM, r = TS.porch(c, 1.3 + 38 * 0.37, {});
  T.resetIds();
  const sela = T.person("sela", { lean: 26, tilt: 10, smile: 1, lookY: 0.6, weight: 0.2, arms: { n: { W: [26, -132], E: [4, -122], pose: "open" }, f: { W: [-4, -90], E: [-2, -100], pose: "palm" } } });
  const lia = T.person("lia", { turn: -0.75, belly: 1, weight: 0.2, smile: 0.4, arms: { n: { W: [8, -86], pose: "palm" }, f: { W: [14, -80], pose: "palm" } } });
  const Z = 3.3, sx = -0.2;
  return svg(all(r, at(c, sx + 0.52, TS.PORCH.PL, Z + 0.05, feetShadow(26, 4, 0) + lia) + at(c, sx, TS.PORCH.PL, Z, feetShadow(26, 4, 0) + sela)), false);   // Sela last: her hand is in front of Lia's belly
}
// the held moment (shot 20 composed on SET 1 silence, gap 1, the lamp lighting from below): item 2's face over the roof gap; the lib's stand-in roof is cut away
const HELD_CAM = { x: 0.1, y: 1.2, z: -1.3, f: 1300, h0: 756 };
function castH() {
  const { c, r } = bedroom("silence", { gap: 1, dip: 1, dust: 0.8, cradle: 0 }, HELD_CAM);
  T.resetIds();
  const full = T.heldFace({ t: 1.9, tongue: 0.55, roof: false }), i = full.indexOf('<g transform="translate(540,');
  return svg(all(r, i >= 0 ? full.slice(i) : full));
}
const CAST = [castA, castB, castC, castD, castE, castF, castG, castH];
export const IDS = ["frame0-full", ...Array.from({ length: 31 }, (_, i) => `strip-${i}`), "cast-a", "cast-b", "cast-c", "cast-d", "cast-e", "cast-f", "cast-g-reach", "cast-h-held", "frame0-nocreature"];
export function draw(t) {
  const k = Math.floor(t + 1e-6); TS.resetIds(); T.resetIds(); CID = 0;
  if (k === 0) return frame0(0.3, true);
  if (k <= 31) return frame0((k - 1) / 12, false);
  if (k <= 39) return CAST[k - 32]();
  return frame0(0.3, true, { noCreature: true });
}
// numbers the COMPOSE step prints under the still (analytic: the contact gaps)
export function report() { TS.lightState("night-calm"); const r = TS.cutaway(TS.CAM.cutaway, 3.52, { gap: 0.15 }); const cp = creaturePlace(r); return { ground: cp.ground, gaps: cp.gaps, origin: { x: +cp.ox.toFixed(1), y: +cp.oy.toFixed(1) }, supported: !!T.CAPS?.crouchGround, crownTop: +r.ridge.y.toFixed(1) }; }
export const COMPOSE = String.raw`
import sys, os, json
from PIL import Image, ImageDraw, ImageFont
src, dst = sys.argv[1], sys.argv[2]
V = sys.argv[3] if len(sys.argv) > 3 else "v2"
font = lambda n: ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", n)
def img(k): return Image.open(os.path.join(src, "comb-%d.50.png" % k)).convert("RGB")
def save(im, name):
    p = os.path.join(dst, name); im.save(p, quality=85); print(name, im.size, os.path.getsize(p) // 1024, "KB")
import numpy as np
def arr(im): return np.asarray(im.convert("RGB"), dtype=np.float32)
def lumap(im): z = arr(im); return (0.2126 * z[..., 0] + 0.7152 * z[..., 1] + 0.0722 * z[..., 2]) / 255.0
def lum(im): return float(lumap(im).mean())
def nearblack(im): return float((lumap(im) < 0.08).mean())
notes = json.load(open(os.path.join(src, "notes.json")))
# ---- frame 0: measured threat box (difference to the same frame without the creature), iris centre, luminance, the four contact gaps under the still
a, b = img(0), img(40)
dz = np.abs(arr(a) - arr(b)).sum(axis=2)[:1100] > 40
ys, xs = np.nonzero(dz); x0, x1, y0, y1 = int(xs.min()), int(xs.max()), int(ys.min()), int(ys.max())
def iris(im, ymax=1000):
    z = arr(im)[:ymax]; m = (z[..., 0] > 215) & (z[..., 1] > 150) & (z[..., 1] < 215) & (z[..., 2] < 70); yy, xx = np.nonzero(m)
    return (float(xx.mean()), float(yy.mean()), int(m.sum())) if m.sum() else (0.0, 0.0, 0)
ir0 = iris(a)
L0 = lum(a); NB0 = nearblack(a)
print("threat box x %d..%d y %d..%d  w %d h %d (%.1f %% of 1920)  top clearance to y 330: %d px, to y 640: %d px" % (x0, x1, y0, y1, x1 - x0, y1 - y0, (y1 - y0) / 19.2, y0 - 330, y0 - 640))
print("frame 0 mean luminance %.1f %%, near-black %.1f %%; iris centre y at 0.00 s: %.0f" % (L0 * 100, NB0 * 100, ir0[1]))
cap = Image.new("RGB", (1080, 1920 + 150), (16, 14, 28)); cap.paste(a, (0, 0)); d = ImageDraw.Draw(cap)
d.text((14, 1930), "contact gaps (px, crown minus claw tip; - = inside the thatch)  " + ("applied" if notes["supported"] else "lib does not read ground yet: gaps are the UNADJUSTED ones"), fill=(255, 232, 200), font=font(17))
d.text((14, 1958), "   ".join("%s %+.1f" % (g["name"], g["gap"]) for g in notes["gaps"]), fill=(255, 232, 200), font=font(19))
d.text((14, 1990), "threat h %d px (%.0f %%)  top y %d (clear of caption y 330 by %d)  mean lum %.1f %%  near-black %.1f %%" % (y1 - y0, (y1 - y0) / 19.2, y0, y0 - 330, L0 * 100, NB0 * 100), fill=(255, 232, 200), font=font(17))
d.text((14, 2018), "crown top y %.0f  origin (%.0f, %.0f)  ground u %s" % (notes["crownTop"], notes["origin"]["x"], notes["origin"]["y"], notes["ground"]), fill=(200, 190, 220), font=font(15))
save(cap, "frame0-full-%s.jpg" % V)
# ---- strip: 31 frames in 4 rows x 8, each 270 x 480, the measured iris-centre y at 0.00 s and 1.80 s under it
fr = [img(1 + i) for i in range(31)]
ir = [iris(f)[1] for f in fr]
cw, ch, lab = 270, 480, 22
strip = Image.new("RGB", (8 * cw, 4 * (ch + lab) + 74), (16, 14, 28)); d = ImageDraw.Draw(strip)
for i, f in enumerate(fr):
    x, y = (i % 8) * cw, (i // 8) * (ch + lab)
    strip.paste(f.resize((cw, ch), Image.LANCZOS), (x, y)); d.text((x + 4, y + ch + 3), "%d  t %.2f s  iris y %.0f" % (i, i / 12, ir[i]), fill=(255, 232, 200), font=font(14))
y0_, y18 = ir[0], ir[22]
d.text((8, 4 * (ch + lab) + 6), "head (iris) centre y at 0.00 s = %.0f px, at 1.83 s (frame 22) = %.0f px: %.0f px lower (150 or more needed)" % (y0_, y18, y18 - y0_), fill=(255, 232, 200), font=font(20))
# the longest frozen stretch: frames whose picture does not change from the one before
fz, run, best = [], 0, 0
for i in range(1, 31):
    diff = float(np.abs(arr(fr[i].resize((135, 240))) - arr(fr[i - 1].resize((135, 240)))).mean())
    if diff < 0.02: run += 1; best = max(best, run)
    else: run = 0
d.text((8, 4 * (ch + lab) + 40), "longest run of unchanged frames: %d (3 allowed)" % best, fill=(255, 232, 200), font=font(20))
save(strip, "frame0-full-strip-%s.jpg" % V)
print("strip: iris y 0.00 s %.0f, 1.83 s %.0f, frozen run %d" % (y0_, y18, best))
# ---- cast sheet 3 x 3 (a-h; the 9th slot holds the held moment at full size in its own file)
labels = ["a  Lia asleep, SET 1 night-threat", "b  Ben, stool + set bolo 35 deg, SET 1 night-calm", "c  Lola, window sill + salt bowl (3/4 lens), SET 1", "d  Sela on the ladder + Lia on the bench, SET 4", "e  Sela at her gate, bandaged hand, SET 5", "f  Lia + newborn by the cradle, SET 1 warm", "g  the reach (shot 9): hand over Lia's belly, SET 4", "h  the held moment on SET 1 silence, gap 1"]
cw, ch, lab = 540, 960, 30
sheet = Image.new("RGB", (3 * cw + 4 * 6, 3 * (ch + lab) + 4 * 6), (16, 14, 28)); d = ImageDraw.Draw(sheet)
for i in range(8):
    x = 6 + (i % 3) * (cw + 6); y = 6 + (i // 3) * (ch + lab + 6); im = img(32 + i)
    sheet.paste(im.resize((cw, ch), Image.LANCZOS), (x, y)); d.text((x + 4, y + ch + 6), labels[i] + "   lum %.0f %%" % (lum(im) * 100), fill=(255, 232, 200), font=font(15))
save(sheet, "cast-in-sets-%s.jpg" % V)
h = img(39); print("held moment: mean luminance %.1f %%, near-black %.1f %%" % (lum(h) * 100, nearblack(h) * 100)); save(h, "held-moment-%s.jpg" % V)
`;
