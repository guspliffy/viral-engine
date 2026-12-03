// Tiktik sets, props and light: the sheet scene for lib/legend-tiktik-sets.mjs (TS). One still per cell, t = index + 0.5.
//   node tools/svg2d/render.mjs tools/svg2d/scenes/tiktik-sets-sheet.mjs out/tiktik/sets.mp4 --stills $(seq -s, 0.5 1 19.5) --dir out/tiktik/sets
//   then the sheets (python3 + PIL; the script is exported below as COMPOSE):
//   node -e "import('./tools/svg2d/scenes/tiktik-sets-sheet.mjs').then(m=>process.stdout.write(m.COMPOSE))" > /tmp/compose.py && python3 /tmp/compose.py out/tiktik/sets /mnt/project-files/videos/folklore-legend/tiktik/design
// (v3) Cells 0-18 are the sets in their light states, 19 = the props sheet. Cell 6 (SET 2 cutaway, night-calm, empty ridge) is also frame0-set-v1.
import * as TS from "../lib/legend-tiktik-sets.mjs";
import * as T from "../lib/legend-tiktik-people.mjs";
import { P, INK } from "../lib/legend.mjs";
export const W = 1080, H = 1920, FPS = 30, DUR = 20;
const svg = (b, grade = true) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${TS.defs()}${b}${grade ? TS.grade() : ""}${TS.vignette()}</svg>`;
const all = (r) => r.back + r.front + r.light;
const room = (name, over = {}, camOver = {}) => (t) => { const p = TS.lightState(name); return all(TS.room({ ...TS.CAM.bedroom, ...camOver }, t, { ...p, ...over })); };
const label = (x, y, txt, sz = 26, fill = "#ffe8c8") => `<text x="${x}" y="${y}" font-family="DejaVu Sans, sans-serif" font-size="${sz}" fill="${fill}" text-anchor="middle">${txt}</text>`;

// ---- the props sheet: 2 columns x 5 rows of 540 x 384 cells, each prop at hero size
function propsSheet(t) {
  TS.mood(0);
  const M = TS.M, bg = TS.M.sky1, cw = 540, ch = 384;
  let s = `<rect width="${W}" height="${H}" fill="${TS.M.sky0}"/>`;
  const cell = (i) => ({ x: (i % 2) * cw, y: Math.floor(i / 2) * ch, cx: (i % 2) * cw + cw / 2, cy: Math.floor(i / 2) * ch + ch / 2 });
  const slots = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(cell);
  slots.forEach((c, i) => { s += `<rect x="${c.x + 6}" y="${c.y + 6}" width="${cw - 12}" height="${ch - 12}" rx="14" fill="${TS.M.sky1}" stroke="${INK}" stroke-width="3"/>`; });
  // 0 salt bowl + the salt line
  { const c = slots[0], cam = { x: 0, y: 0.5, z: 0, f: 3150, h0: 0 }, ty = c.cy + 70 - P(cam, 0, 0, 3).y; s += `<g transform="translate(${c.cx - 540 + 120},${ty})">${TS.saltLine(cam, 0.02, -0.24, 0.004, 3, 1, 9)}</g>`; s += TS.prop("bowl", c.cx - 130, c.cy + 70, 10.5, {}, t) + label(c.cx, c.y + 360, "salt bowl (coconut shell) + salt line", 20); }
  s += TS.prop("garlic", slots[1].cx, slots[1].y + 22, 6.6, { sway: 1 }, t) + label(slots[1].cx, slots[1].y + 372, "garlic braid, 6 bulbs", 20);
  s += TS.prop("bolo", slots[2].cx - 170, slots[2].cy - 6, 7.6, {}, t) + `<circle cx="${slots[2].cx - 170}" cy="${slots[2].cy - 6}" r="6" fill="none" stroke="#ffe8c8" stroke-width="2.4"/>` + label(slots[2].cx, slots[2].y + 372, "bolo: blade 45 x 7 cm, pale edge down, grip at the ring", 20);
  s += TS.prop("pot", slots[3].cx - 20, slots[3].y + 300, 6.6, { steam: 1 }, 1.3) + label(slots[3].cx, slots[3].y + 372, "clay soup pot, lid, ladle, steam", 20);
  { const c = slots[4]; s += `<circle cx="${c.cx - 120}" cy="${c.cy - 70}" r="190" fill="url(#tsPool)" style="mix-blend-mode:screen"/>` + TS.prop("lamp", c.cx - 120, c.cy + 90, 9, { flame: 1, bend: 0 }, t) + `<circle cx="${c.cx + 120}" cy="${c.cy - 70}" r="120" fill="url(#tsPool)" opacity="0.55" style="mix-blend-mode:screen"/>` + TS.prop("lamp", c.cx + 120, c.cy + 90, 9, { flame: 0.55, bend: 1 }, t) + label(c.cx, c.y + 372, "gasera: lit | guttering, bent", 20); }
  s += TS.prop("cradle", slots[5].cx, slots[5].y + 24, 2.7, { swing: 5, len: 80 }, t) + label(slots[5].cx, slots[5].y + 372, "empty cradle (duyan) 0.55 m, swing 5 deg", 20);
  { const c = slots[6]; s += `<path d="M${c.cx - 130},${c.cy + 112} L${c.cx + 130},${c.cy + 112} L${c.cx + 130},${c.cy + 134} L${c.cx - 130},${c.cy + 134} Z" fill="${M.bamboo}" stroke="${INK}" stroke-width="3"/>` + TS.prop("santo", c.cx, c.cy + 112, 8.4, {}, t) + label(c.cx, c.y + 372, "Santo Nino on the corner shelf", 20); }
  s += TS.prop("bandage", slots[7].cx, slots[7].y + 322, 11, {}, t) + label(slots[7].cx, slots[7].y + 372, "bandage: 3 wraps, loose end, one soft blot", 20);
  { const c = slots[8]; for (const [r, dx] of [[1.2, -170], [3.5, -50], [8, 120]]) s += TS.prop("drop", c.cx + dx * 0.9, c.cy + 20, 11, { r }, t); s += label(c.cx, c.y + 372, "THE drop (one drawing): small, medium, large", 20); }
  { const c = slots[9], names = ["bamboo", "bambooS", "nipa", "nipaS", "room", "rim", "foliage", "moon"]; const col = (th, k) => { TS.mood(th); return TS.M[k]; };
    for (let r = 0; r < 3; r++) names.forEach((k, j) => { s += `<rect x="${c.x + 22 + j * 62}" y="${c.y + 50 + r * 86}" width="56" height="74" rx="8" fill="${col([-1, 0, 1][r], k)}" stroke="${INK}" stroke-width="2.4"/>`; });
    s += label(c.cx, c.y + 36, "warm (-1) / calm (0) / threat (1)", 20) + label(c.cx, c.y + 372, "bamboo bambooS nipa nipaS lamp rim foliage moon", 16); TS.mood(0); }
  return svg(s, false);
}

export const CELLS = [
  { id: "s1-night-calm", label: "SET1 bedroom night-calm", draw: room("night-calm", { gap: 0.15 }) },
  { id: "s1-night-threat", label: "SET1 night-threat gap .4 dip .5", draw: room("night-threat", { gap: 0.4, dip: 0.5, dust: 0.3 }) },
  { id: "s1-silence", label: "SET1 silence gap .7 dip 1 dust", draw: room("silence", { gap: 0.7, dip: 1, dust: 0.8, cradle: 0 }) },
  { id: "s1-salt-flash", label: "SET1 salt-flash salt 1 garlic 1", draw: room("salt-flash", { salt: 1, garlic: 1, gap: 0.7 }) },
  { id: "s1-warm", label: "SET1 warm (shot 24) cradle still", draw: room("warm", { cradle: 0, garlic: 1, salt: 1 }) },
  { id: "s1-gap-full", label: "SET1 gap 1 (40x30) dip dust", draw: room("night-threat", { gap: 1, dip: 1, dust: 1 }) },
  { id: "s2-cut-calm", label: "SET2 cutaway night-calm (frame 0)", draw: (t) => { const p = TS.lightState("night-calm"); return all(TS.cutaway(TS.CAM.cutaway, t, { ...p, gap: 0.15 })); } },
  { id: "s2-cut-threat", label: "SET2 cutaway night-threat gap .5", draw: (t) => { const p = TS.lightState("night-threat"); return all(TS.cutaway(TS.CAM.cutaway, t, { ...p, gap: 0.5, dip: 0.4 })); } },
  { id: "s3-ext-calm", label: "SET3 exterior night-calm, far tik 110 px", draw: (t) => { TS.lightState("night-calm"); const r = TS.exterior(TS.CAM.exterior, t, { tik: 1 }), K = 110 / 134; return r.back + `<g transform="translate(${r.tik.x - 10 * K},${r.tik.y + 2}) scale(${K})" style="filter:brightness(0)">${T.crouch({ view: "q", moon: null, detail: 0, rim: false, t: 0.3 })}</g>` + r.front + r.light; } },
  { id: "s3-ext-threat", label: "SET3 exterior threat, the people lib flyer 430 px", draw: (t) => { TS.lightState("night-threat"); const r = TS.exterior(TS.CAM.exterior, t, { creature: 0.5, glow: 0.7 }), K = 430 / 192, q = r.creatureAt; return r.back + `<g transform="translate(${q.x},${q.y}) scale(${K})">${T.flyer({ flap: 0.4, moon: { cx: (r.moon.x - q.x) / K, cy: (r.moon.y - q.y) / K, r: r.moon.r / K }, bg: TS.M.moon, t: 0.3 })}</g>` + r.front + r.light; } },
  { id: "s3-ext-lights", label: "SET3 exterior lights 1 (22b)", draw: (t) => { TS.lightState("night-calm"); return all(TS.exterior(TS.CAM.exterior, t, { lights: 1 })); } },
  { id: "s4-porch", label: "SET4 day porch", draw: (t) => { TS.mood("day"); return all(TS.porch(TS.CAM.porch, t, {})); }, grade: false },
  { id: "s4-path", label: "SET4 path insert (shot 9)", draw: (t) => { TS.mood("day"); return all(TS.porch(TS.CAM.path, t, { view: "path" })); }, grade: false },
  { id: "s5-gate-wide", label: "SET5 morning gate wide", draw: (t) => { TS.mood("morn"); return all(TS.gate(TS.gateCam(0), t, {})); }, grade: false },
  { id: "s5-gate-hand", label: "SET5 morning gate push to hand", draw: (t) => { TS.mood("morn"); return all(TS.gate(TS.gateCam(1), t, {})); }, grade: false },
  { id: "s6-your-0", label: "SET6 your bedroom drop 0", draw: (t) => { TS.mood(0); return all(TS.yourRoom(null, t, { drop: 0 })); } },
  { id: "s6-your-forming", label: "SET6 drop .6 forming", draw: (t) => { TS.mood(0); return all(TS.yourRoom(null, t, { drop: 0.6 })); } },
  { id: "s6-your-falling", label: "SET6 drop .88 falling", draw: (t) => { TS.mood(0); return all(TS.yourRoom(null, t, { drop: 0.88 })); } },
  { id: "s6-your-close", label: "SET6 drop .98 at the lens", draw: (t) => { TS.mood(0); return all(TS.yourRoom(null, t, { drop: 0.98 })); } },
];
export function draw(t) {
  const k = Math.floor(t + 1e-6); TS.resetIds();
  if (k >= CELLS.length) return propsSheet(1.3);
  const c = CELLS[k];
  return svg(c.draw(1.3 + k * 0.37), c.grade !== false);
}
export const COMPOSE = String.raw`
import sys, glob, os
from PIL import Image, ImageDraw, ImageFont
src, dst = sys.argv[1], sys.argv[2]
V = sys.argv[3] if len(sys.argv) > 3 else "v2"
def lum(im):
    px = im.convert("RGB").resize((270, 480)).tobytes()
    s = sum(0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2] for i in range(0, len(px), 3))
    return s / (len(px) // 3) / 255.0
font = lambda n: ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", n)
files = sorted(glob.glob(os.path.join(src, "sets-*.png")), key=lambda f: float(os.path.basename(f)[5:-4]))
ids = [l.split("|") for l in open(os.path.join(src, "ids.txt")).read().splitlines()]
ims = [Image.open(f).convert("RGB") for f in files]
L = [lum(i) for i in ims]
def save(im, name):
    p = os.path.join(dst, name); im.save(p, quality=85); print(name, os.path.getsize(p) // 1024, "KB")
# sets sheet: the 18 set stills, 6 x 3, 1080x1920 shrunk to 300x533
N = len(ids); cw, ch, lab = 300, 533, 34; cols = 6; rows = (N + cols - 1) // cols
sheet = Image.new("RGB", (cols * (cw + 8) + 8, rows * (ch + lab + 8) + 8), (16, 14, 28)); d = ImageDraw.Draw(sheet)
for i in range(N):
    x = 8 + (i % cols) * (cw + 8); y = 8 + (i // cols) * (ch + lab + 8)
    sheet.paste(ims[i].resize((cw, ch), Image.LANCZOS), (x, y)); d.text((x + 2, y + ch + 4), ids[i][1][:44], fill=(255, 232, 200), font=font(13)); d.text((x + 2, y + ch + 19), "%d  mean lum %.0f%%" % (i, L[i] * 100), fill=(160, 200, 255), font=font(12))
save(sheet, "sets-sheet-%s.jpg" % V)
save(ims[N], "props-%s.jpg" % V)
save(ims[ids.index(next(x for x in ids if x[0] == "s2-cut-calm"))], "frame0-set-%s.jpg" % V)
# phone sheet: all stills at 360x640, mean luminance printed BELOW each cell, outside the picture
M = len(ims); cols = 6; rows = (M + cols - 1) // cols; lab = 46
ph = Image.new("RGB", (cols * (360 + 10) + 10, rows * (640 + lab + 10) + 10), (10, 10, 18)); d = ImageDraw.Draw(ph)
for i, im in enumerate(ims):
    x = 10 + (i % cols) * 370; y = 10 + (i // cols) * (640 + lab + 10)
    ph.paste(im.resize((360, 640), Image.LANCZOS), (x, y))
    name = ids[i][0] if i < len(ids) else "props"
    d.text((x + 2, y + 646), name, fill=(255, 232, 200), font=font(15))
    d.text((x + 2, y + 668), "mean luminance %.1f%%" % (L[i] * 100), fill=(160, 220, 255), font=font(16))
save(ph, "phone-sets-%s.jpg" % V)
for i in range(M): print(i, ids[i][0] if i < len(ids) else "props", "%.1f" % (L[i] * 100))
`;
export const IDS = CELLS.map((c) => `${c.id}|${c.label}`).join("\n");
