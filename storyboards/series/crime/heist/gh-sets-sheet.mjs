// Design self-check sheets for the Gardner heist SETS, PROPS, ART and LIGHT (Opus design, 3 Dec 2026; spec DESIGN-SETS.md).
// All drawn by tools/svg2d/lib/crime-heist-sets.mjs. Render path = tools/svg2d/render.mjs stills in headless Chromium + the old-cel
// finish (tools/svg2d/oldcel-finish.mjs) per still, then PIL sheets (labels on the sheet margin only, never in a picture).
//   node storyboards/series/crime/heist/gh-sets-sheet.mjs [outDir]   (default /mnt/project-files/videos/old-cartoon/crime-heist/design/)
//   GH_PART=sets|art|props|frame0 renders those parts only (comma list). Writes sets-v2.jpg, art-v2.jpg, props-v2.jpg, frame0-set-v2.jpg, measure-v2.txt.
import { DEPTH_DEFS, setInk } from "../../../../tools/svg2d/lib/oldcel.mjs";
import { DEFS as SG_DEFS } from "../../../../tools/svg2d/lib/crime-setagaya.mjs";
import * as GHL from "../../../../tools/svg2d/lib/crime-heist-sets.mjs";
const { GH } = GHL;
export const W = 1080, H = 1920, FPS = 30;
const wrap = (body) => `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920"><defs>${DEPTH_DEFS}${SG_DEFS}</defs>${body}</svg>`;
const S_ = (id, u, t, over) => () => GH.shot(id, u, t, over || {});
// ---- THE SETS, one cell each in its night light (people = thin grey floor marks): [label, fn, target mean [lo, hi], near-black max]
export const SETCELLS = [
  ["lobby night (3b)", S_("3b", 0.45, 5.5), [30, 34], 12], ["lobby frame 0 (1)", S_("1", 0, 0.1), [30, 34], 12], ["lobby door open (2)", S_("2", 0.5, 0.8), [30, 36], 15], ["lobby + corridor (9)", S_("9", 0.1, 0.6), [30, 34], 12],
  ["lobby under desk (6)", S_("6", 0.3, 0.5), [30, 34], 12], ["lobby empty (22b)", S_("22b", 0.5, 0.5), [30, 34], 12],
  ["street door (28b)", S_("28b", 0.5, 0.5, { mode: "street" }), [24, 28], 25], ["street hatchback (32a)", S_("32a", 0.5, 0.5), [24, 28], 25], ["street go (32b)", S_("32b", 0.5, 0.5), [24, 28], 25],
  ["basement bulb (12)", S_("12", 0.5, 1.0), [26, 30], 20], ["basement bench (14)", S_("14", 0.5, 0.5), [26, 30], 20], ["basement pipe (18b)", S_("18b", 0, 0.5), [26, 30], 20], ["basement bench leg (18d)", S_("18d", 0, 0.5), [26, 30], 20], ["basement + torch (30)", S_("30", 0.6, 1.2), [26, 30], 20], ["basement morning (33a)", S_("33a", 0.3, 0.5), [30, 36], 10],
  ["courtyard cones (15b)", S_("15b", 1, 0.5), [28, 32], 15], ["courtyard wide (15a)", S_("15a", 0.2, 0.2), [28, 32], 15], ["courtyard loggia (22a)", S_("22a", 0.5, 0.9), [28, 32], 15],
  ["dutch heist (17a)", S_("17a", 0.5, 0.5), [25, 30], 22], ["dutch canvas lifted (18a)", S_("18a", 0, 0.5), [25, 30], 22], ["dutch canvas painted (18e)", S_("18e", 0, 0.5), [25, 30], 22], ["dutch heist easel (20)", S_("20", 0.5, 0.5), [25, 30], 22], ["dutch today (4)", S_("4", 0.2, 1.0), [25, 28], 20], ["dutch today poster (36b)", S_("36b", 0.6, 1.0), [25, 28], 20], ["dutch morning (33b)", S_("33b", 0.5, 0.5), [45, 55], 2],
  ["short gallery (23b)", S_("23b", 0.5, 1.0), [26, 30], 20], ["short gallery screws (23a)", S_("23a", 0, 0.3), [26, 30], 20],
  ["blue room armed (24)", S_("24", 0.5, 0.5), [26, 30], 18], ["blue room gone (25)", S_("25", 0.7, 0.5), [26, 30], 18], ["blue room memory (27a)", S_("27a", 0.5, 0.5), [26, 30], 18],
  ["office (31c)", S_("31c", 0.5, 0.5), [27, 32], 18], ["office VCR (31a)", S_("31a", 0.5, 0.8), [27, 32], 18],
  ["graves (35)", S_("35", 0.95, 1.0), [22, 26], 28], ["isabella (37b)", S_("37b", 0.5, 1.0), [24, 28], 28], ["plain dark (35b)", S_("35b", 0.5, 0.5), [22, 26], 30],
];
// ---- THE ART: each piece at hero size on a dark ground, centred (design px = mm), s = px per mm
const fit = (inner, wmm, hmm, bg = "#3a3044", pad = 70) => { const k = Math.min((1080 - 2 * pad) / wmm, (1920 - 2 * pad) / hmm); return `<rect width="1080" height="1920" fill="${bg}"/><g transform="translate(${540 - wmm * k / 2},${960 - hmm * k / 2}) scale(${k})">${inner}</g>`; };
const A = GH.art, frm = (paint, w, h, b, o) => A.framed(paint, w, h, b, o);
export const ARTCELLS = [
  ["The Storm on the Sea of Galilee, framed (1.60 x 1.92)", () => fit(frm(A.storm(), 1280, 1600, 160, { torch: [[0.1, 0.1], [0.9, 0.12], [0.93, 0.55]] }), 1600, 1920)],
  ["The Storm's EMPTY frame: the wall's damask through it, shreds + curls (4, 36, 38)", () => fit(frm("", 1280, 1600, 160, { moon: true, empty: 1, stir: 0.6, t: 0.3 }), 1600, 1920)],
  ["The Concert, framed (0.89 x 0.97)", () => fit(frm(A.concert(), 650, 730, 120, { torch: [[0.1, 0.1], [0.9, 0.9]] }), 890, 970)],
  ["Rembrandt Self-Portrait 1629 (1.13 x 1.29)", () => fit(frm(A.selfPortrait(), 730, 890, 200, { moon: true }), 1130, 1290)],
  ["The etching 0.05 x 0.045 at hero size, a glove beside it (21b)", () => fit(`<g transform="translate(120,40) scale(3.3)"><rect width="180" height="200" fill="#16161c"/><rect x="10" y="10" width="160" height="180" fill="none" stroke="#c8a040" stroke-width="3"/><rect x="25" y="25" width="130" height="150" fill="#ece0c4"/><g transform="translate(60,70) scale(0.1)">${A.etching()}</g></g>`, 760, 700)],
  ["Flinck, Landscape with an Obelisk (0.95 x 0.79)", () => fit(frm(A.flinck(), 710, 550, 120), 950, 790)],
  ["Manet, Chez Tortoni (0.56 x 0.66)", () => fit(frm(`<rect width="260" height="360" fill="#e8dcc0"/><g transform="translate(0,10)">${A.manet()}</g>`, 260, 360, 150, { moon: true }), 560, 660)],
  ["The Napoleonic flag, framed, the eagle above (snap 0 / 1)", () => fit(`<g transform="translate(120,330)">${frm(A.flag(), 650, 750, 125)}</g><g transform="translate(445,300)">${A.eagle({ snap: 0 })}</g><g transform="translate(1050,420) scale(1.1)"><path d="M0,0h8v90h-8z" fill="#c8923a"/>${A.eagle({ snap: 1 })}</g>`, 1300, 1260)],
  ["Shards + the cut canvas strips (close)", () => fit(`<rect width="1600" height="1200" fill="#d8d0c2"/>${A.shards(60, 3, [60, 60, 1480, 1060])}<g transform="translate(250,200)">${A.cutEdges(1100, 800, { stir: 0.4, t: 0.4, bg: 1 })}</g>`, 1600, 1200)],
  ["Gilt frame back (raw wood, hanging wire, brass hooks) + the knife", () => fit(`<rect width="1600" height="1920" fill="#6a4a2a"/><rect x="160" y="160" width="1280" height="1600" fill="#c8b48a"/><rect x="160" y="160" width="60" height="1600" fill="#3a2a1e"/><rect x="1380" y="160" width="60" height="1600" fill="#3a2a1e"/><rect x="160" y="160" width="1280" height="60" fill="#3a2a1e"/><rect x="160" y="1700" width="1280" height="60" fill="#3a2a1e"/><path d="M280,300L800,120L1320,300" stroke="#1c1a28" stroke-width="8" fill="none"/><circle cx="280" cy="300" r="26" fill="#d6a84a"/><circle cx="1320" cy="300" r="26" fill="#d6a84a"/><g transform="translate(900,1000) scale(2.6)">${GHL.props.knife()}</g>`, 1600, 1920)],
  ["Reward poster on its easel (36)", () => fit(`<g transform="translate(60,0)"><rect x="-20" y="0" width="640" height="900" fill="#6a4a2a"/>${A.poster()}</g><path d="M100,900L40,1400M520,900L600,1400M310,900V1400" stroke="#6a4a2a" stroke-width="30"/>`, 760, 1420)],
  ["the Concert's empty frame on the easel + frame kit rows", () => fit(`${frm("", 650, 730, 120, { empty: 1 })}<g transform="translate(1000,0)">${frm("", 400, 500, 100, { empty: 1 })}</g>`, 1500, 970)],
];
// ---- THE PROPS at full size (3D props are crops of the sets: the shot named)
const pc = (inner, w, h, bg) => () => fit(inner, w, h, bg ?? "#46405a");
export const PROPCELLS = [
  ["CCTV monitor with the feed + the buzzer panel (thumb on the button) [shot 1]", S_("1", 0, 0.1)],
  ["bell LAMP off: faceted jewel in chrome (not the buzzer) [panel close]", S_("1", 0, 0.1, { cam: { C: [-0.30, 1.0, 4.62], T: [-0.38, 0.84, 4.27], f3: 3600 }, bell: 0 })],
  ["bell LAMP on: red glow + wash on the bezel", S_("1", 0, 0.1, { cam: { C: [-0.30, 1.0, 4.62], T: [-0.38, 0.84, 4.27], f3: 3600 }, bell: 1 })],
  ["red alarm button, fingers 3 cm away [shot 6]", S_("6", 0.4, 0.5)],
  ["logbook + mug + gooseneck lamp (the lamp's pool) [shot 5]", S_("5", 0.5, 0.5, { cam: { C: [-0.3, 1.25, 5.0], T: [-0.7, 0.9, 4.2], f3: 1500 } })],
  ["walkie-talkie in its charger", pc(`<g transform="translate(0,150)">${GHL.props.walkie()}</g>`, 70, 350)],
  ["push-button phone + cord", pc(`<g transform="translate(150,50)">${GHL.props.phone()}</g>`, 420, 180)],
  ["handcuffs open + closed on a wrist bar", pc(`<g transform="translate(0,0) scale(1.6)">${GHL.props.cuffs({ open: 1 })}</g><g transform="translate(0,420) scale(1.6)">${GHL.props.cuffs({ bar: 1 })}</g>`, 340, 800)],
  ["grey duct tape: roll + torn strip", pc(GHL.props.tape(), 620, 210)],
  ["the 1990 wallet open (ID, dollar corner, ticket stub)", pc(GHL.props.wallet(), 560, 380)],
  ["maglite ON and OFF + a beam on a wall", pc(`<g transform="translate(80,40)">${GHL.props.maglite({ on: 1 })}</g><g transform="translate(80,130)">${GHL.props.maglite({ on: 0 })}</g><path d="M300,40L700,-80V200L300,70Z" fill="#e6eeff" opacity="0.4"/><ellipse cx="720" cy="60" rx="80" ry="150" fill="#fff6dc" opacity="0.6"/>`, 800, 200)],
  ["the folding knife (lockback)", pc(`<g transform="translate(110,25)">${GHL.props.knife()}</g>`, 210, 50)],
  ["rolled canvas (painted side in)", pc(GHL.props.canvasRoll(), 1200, 140)],
  ["the screwdriver in a stage-size brass screw (6 cm) [shot 23a]", S_("23a", 0.0, 0.3, { screws: 2, screwdriver: 1 })],
  ["the eagle finial: whole, then snapped [shot 23b]", S_("23b", 0.5, 1.2, {})],
  ["the PIR sensor: steady + blinking", pc(`<g>${GHL.props.sensorPIR({})}</g><g transform="translate(0,140)">${GHL.props.sensorPIR({ blink: 1 })}</g>`, 140, 240)],
  ["the VCR 760 px: flap, tape window, green bar; tape half out [shot 31a]", S_("31a", 0.8, 0.9)],
  ["the VHS tape", pc(GHL.props.vhs(), 187, 103)],
  ["the printer + the fan-fold sensor log [shot 26]", () => GH.sensorLog(0.5, { off: 600, blip1: 1560 })],
  ["the hatchback from its side: glass, arches, tail lights + streaks, puddle [shot 32a]", S_("32a", 0.8, 0.5, { cam: { C: [-2.2, 1.3, -8.0], T: [-2.2, 0.7, -3.5], f3: 1000 } })],
  ["the Boston lamp post [street]", S_("32a", 0.5, 0.5, { cam: { C: [1.2, 1.4, -0.5], T: [3.4, 2.4, -2.3], f3: 900 } })],
  ["the headstones + the vigil candle [shot 35]", S_("35", 1, 1.0)],
  ["the torchere with the candle [shot 37a]", S_("37a", 0.5, 0.5, { cam: { C: [0.2, 1.5, 1.2], T: [-0.9, 1.5, 3.6], f3: 1000 } })],
  ["the reward poster [shot 36b]", S_("36b", 1, 1.0)],
  ["the CCTV feed alone (frame 0: crooked moustache)", () => GH.cctvFeed(0.3, {})],
];
export const FRAME0 = [["frame0-set", S_("1", 0, 0.1)]];
const ONLY = process.env.GH_ONLY ? new RegExp(process.env.GH_ONLY) : null;   // dev: render only the cells whose label matches (output is then a test sheet)
const PARTS = Object.fromEntries(Object.entries({ sets: SETCELLS, art: ARTCELLS, props: PROPCELLS, frame0: FRAME0 }).map(([k, v]) => [k, ONLY ? v.filter((c) => ONLY.test(c[0])) : v]));
const PART = (process.env.GH_PART || "sets").split(",")[0];
export const PANELS = PARTS[PART];
export const DUR = PANELS.length;
export function draw(t) { const i = Math.min(PANELS.length - 1, Math.round(t)); setInk(1); return wrap(PANELS[i][1]()); }

import { pathToFileURL } from "node:url";
if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  const { spawnSync } = await import("node:child_process"), fs = await import("node:fs");
  const outDir = process.argv[2] || "/mnt/project-files/videos/old-cartoon/crime-heist/design/";
  fs.mkdirSync(outDir, { recursive: true });
  const parts = process.env.GH_PART ? process.env.GH_PART.split(",") : ["sets", "art", "props", "frame0"];
  const PY = `
import sys, os, re, json, subprocess
from PIL import Image, ImageDraw, ImageFont
part, d, outDir, labels, targets = sys.argv[1], sys.argv[2], sys.argv[3], json.loads(sys.argv[4]), json.loads(sys.argv[5])
F = ";".join(re.findall(r'^  "(\\[[^"]+)",?$', open("tools/svg2d/oldcel-finish.mjs").read(), re.M))
def font(k):
    try: return ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", k)
    except Exception: return ImageFont.load_default()
def still(i):
    src = [os.path.join(d, f) for f in sorted(os.listdir(d)) if f.endswith("-%d.00.png" % i) and not f.startswith("fin")][0]
    o = "%s/fin-%d.png" % (d, i)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-filter_complex", F, "-map", "[v]", "-frames:v", "1", o], check=True)
    return Image.open(o).convert("RGB")
def lum(im):
    h = im.convert("L").histogram(); n = sum(h)
    return sum(i * c for i, c in enumerate(h)) / n / 2.55, sum(h[:40]) / n * 100
ims = [still(i) for i in range(len(labels))]
def grid(ims, labs, W, H, COLS, name, under=None):
    PAD, LAB = 8, 30; UND = 34 if under else 0
    rows = (len(ims) + COLS - 1) // COLS
    sheet = Image.new("RGB", (COLS * (W + PAD) + PAD, rows * (H + LAB + UND + PAD) + PAD), (26, 20, 24)); dr = ImageDraw.Draw(sheet)
    for i, (lab, im) in enumerate(zip(labs, ims)):
        x, y = PAD + (i % COLS) * (W + PAD), PAD + (i // COLS) * (H + LAB + UND + PAD)
        sheet.paste(im.resize((W, H), Image.LANCZOS), (x, y + LAB)); dr.text((x + 4, y + 5), lab[:48], fill=(242, 234, 210), font=font(15))
        if under: dr.text((x + 4, y + LAB + H + 4), under[i], fill=(230, 214, 170), font=font(15))
    sheet.save("%s/%s" % (outDir, name), quality=88); print("wrote", "%s/%s" % (outDir, name), sheet.size)
if part == "sets":
    rows = []; und = []
    for lab, im, tg in zip(labels, ims, targets):
        m, nb = lum(im); (lo, hi), nbmax = tg
        strict = lo <= m <= hi and nb <= nbmax; near = lo - 2 <= m <= hi + 2 and nb <= nbmax
        dm = (m - hi) if m > hi else ((m - lo) if m < lo else 0); dn = (nb - nbmax) if nb > nbmax else 0
        st = "OK" if strict else ("NEAR (mean within 2 points)" if near else "MISS (mean %+.1f, near-black %+.1f)" % (dm, dn))
        rows.append("%-34s mean %5.1f %%  near-black %5.1f %%   target %d-%d %% / <= %d %%   %s" % (lab, m, nb, lo, hi, nbmax, st))
        und.append("%.0f%% / nb %.0f%%  (%d-%d / %d)" % (m, nb, lo, hi, nbmax))
    open("%s/measure-v2.txt" % outDir, "w").write("Gardner heist sets: brightness per cell vs the spec targets (finished stills; mean luminance %, share of pixels darker than 16 %). dim/lift = the per-shot veil trim recorded in the CAMS table of the lib\\n" + "\\n".join(rows) + "\\n"); print("\\n".join(rows))
    grid(ims, labels, 360, 640, 6, "sets-v2.jpg", und)
elif part == "art": grid(ims, labels, 360, 640, 4, "art-v2.jpg")
elif part == "props": grid(ims, labels, 360, 640, 5, "props-v2.jpg")
elif part == "frame0": ims[0].save("%s/frame0-set-v2.jpg" % outDir, quality=90); print("wrote frame0-set-v2.jpg", ims[0].size)
`;
  for (const part of parts) {
    const dir = `out/gh-sheet/${part}`, n = PARTS[part].length; fs.mkdirSync(dir, { recursive: true });
    const r = spawnSync("node", ["tools/svg2d/render.mjs", "storyboards/series/crime/heist/gh-sets-sheet.mjs", `out/gh-${part}.mp4`, "--stills", Array.from({ length: n }, (_, i) => i).join(","), "--dir", dir], { stdio: "inherit", env: { ...process.env, GH_PART: part } }); if (r.status) process.exit(r.status);
    const p = spawnSync("python3", ["-I", "-c", PY, part, dir, outDir, JSON.stringify(PARTS[part].map((x) => x[0])), JSON.stringify(PARTS[part].map((x) => x.slice(2)))], { stdio: "inherit" }); if (p.status) process.exit(p.status);
  }
}
