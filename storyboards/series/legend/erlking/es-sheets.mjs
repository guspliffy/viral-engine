// Erlking legend: design sheets for the sets lib (tools/svg2d/lib/legend-erlking-sets.mjs). One browser, one pass, deterministic.
//   node storyboards/series/legend/erlking/es-sheets.mjs [outDir/] [version] [workDir]
// a local outDir (not under /mnt/project-files) always gets the JPGs (work files in outDir/work-vN/); project files only with ES_WRITE=1.
// writes sets-sheet-vN.jpg (every set at its main camera, one cell per light state, then the other views; labels under), sets-phone-vN.jpg (the same cells at 360x640, no labels),
// props-effects-vN.jpg (props at full size + the effects as frames) and gallop-parallax-vN.jpg (12 fps, 2 s of the forest side view at 8.8 m/s);
// ES_ONLY=<regex on the cell name> renders only those cells (no props / gallop pages) for a quick luminance pass; v2 (FIX-SETS-1) also prints the pool centre:ground luminance ratio.
// prints mean luminance + near-black % (pixels under 16 %, design guide A8: PIL 'L', histogram[:40]) of every cell, measured on the 1080x1920 render.
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import * as E from "../../../../tools/svg2d/lib/legend-erlking-sets.mjs";
import * as EKP from "../../../../tools/svg2d/lib/legend-erlking-puppet.mjs";
const require = createRequire(new URL("../../../../package.json", import.meta.url));
const { chromium } = require("playwright");
const OUT = process.argv[2] || "/mnt/project-files/videos/folklore-legend/erlking/design/", V = process.argv[3] || "v1", LOCAL = !OUT.startsWith("/mnt/project-files"), WORK = process.argv[4] || (LOCAL ? `${OUT}work-v${V}/` : `/tmp/es-sheets-${V}/`);   // a local OUT (not project files) gets the JPGs always
mkdirSync(WORK, { recursive: true });
const T0 = process.env.ES_T != null ? +process.env.ES_T : 1.0;   // the cell clock; the forest cells are frame 0 (t = 0: the moon clear of trunks is designed at off = 0)
// the cells: main camera of each set per light state first, then every other view (extra)
const CELLS = [];
for (const [id, S] of Object.entries(E.SETS)) for (const [sn, st] of Object.entries(S.states)) CELLS.push({ id, name: `${id} ${sn}${st.view ? " / " + st.view : ""}`, fn: S.fn, st, main: id === "rig" || sn === Object.keys(S.states)[0] || true, extra: false });
const ONLY = process.env.ES_ONLY ? new RegExp(process.env.ES_ONLY) : null;   // ES_ONLY=regex: only the matching cells, no props / gallop pages (a fast measuring pass)
const MAIN_N = CELLS.length;
const lightOf = { forest: "LF", meadow: "MM", willows: "WF", ford: "FD", farm: "FL" };
for (const [id, vs] of Object.entries(E.VIEWS)) { if (id === "rig") continue; for (const v of vs) { const S = E.SETS[id]; if (CELLS.some((c) => c.id === id && c.st.view === v)) continue; const st = { view: v, ...(id === "farm" && (v === "close") ? { light: "FC" } : {}), ...(id === "farm" && v === "gate" ? { light: "FC" } : {}) }; CELLS.push({ id, name: `${id} ${v}`, fn: S.fn, st, extra: true }); } }
// the set first (it sets LK.mood), then grain + grade + vignette, then defs() in that mood (T-L1: the La Lechuza / Night Marchers finish over every cell)
const full = (c) => { E.resetIds(); const cam = E.CAM[c.id], r = c.fn(cam, c.t ?? (c.id === "forest" ? 0 : T0), c.st); c.pools = E.POOLS.map((p) => ({ ...p })); return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920"><rect width="1080" height="1920" fill="#000"/>${r.svg}${E.grade()}${E.vignette()}${E.defs()}</svg>`; };
const browser = await chromium.launch();
async function shot(svg, w, h, file) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  await page.setContent(`<body style="margin:0;background:#15101f">${svg}</body>`);
  writeFileSync(file, await page.screenshot({ clip: { x: 0, y: 0, width: w, height: h } })); await page.close();
}
// ES_FIX5=<outDir/>: the fix-libs-5 proof (MISSING 9 crownOff + 25 leashFrom): meadow reverse crown default | crown 0, ford farBank leash from default | from [820,1180]; one sheet fixlibs5-sets.jpg, then exit
if (process.env.ES_FIX5) {
  const O = process.env.ES_FIX5, cs = [["meadow reverse (crown default)", "meadow", { view: "reverse" }], ["meadow reverse st.crown 0", "meadow", { view: "reverse", crown: 0 }], ["ford farBank leash default", "ford", { view: "farBank", light: "DK", leash: { slack: 0.6, pulse: 0.5 } }], ["ford farBank leash.from [820,1180]", "ford", { view: "farBank", light: "DK", leash: { slack: 0.6, pulse: 0.5, from: [820, 1180] } }]];
  mkdirSync(O, { recursive: true }); const cl = cs.map(([name, id, st]) => ({ id, name, fn: E.SETS[id].fn, st }));
  for (let i = 0; i < cl.length; i++) await shot(full(cl[i]), 1080, 1920, `${WORK}fix5-${i}.png`);
  await browser.close();
  const py = `from PIL import Image, ImageDraw\nn=${cl.length}\nsh=Image.new("RGB",(10+n*550,10+960+24),(236,228,242));d=ImageDraw.Draw(sh)\nL=${JSON.stringify(cl.map((c) => c.name))}\nfor i in range(n):\n    sh.paste(Image.open("${WORK}fix5-%d.png"%i).convert("RGB").resize((540,960),Image.LANCZOS),(10+i*550,10)); d.text((10+i*550,974),L[i],fill=(40,30,60))\nsh.save("${O}fixlibs5-sets.jpg",quality=90)\n`;
  writeFileSync(`${WORK}fix5.py`, py); execFileSync("python3", ["-I", `${WORK}fix5.py`]); console.log("wrote", O + "fixlibs5-sets.jpg"); process.exit(0);
}
// ES_FIX7=<outDir/>: the fix-libs-7 proof (SOL-P1 items 7, 15, 22): forest verge + meadow track with st.scroll at speed 5 and 8.8 (6 frames 0.2 s apart each), roadside ring default | ring false, willows low pool default | pool false; one sheet fixlibs7-sets.jpg, then exit
if (process.env.ES_FIX7) {
  const O = process.env.ES_FIX7, cl = [];
  for (const [id, v, extra] of [["forest", "verge", { flowers: 1, chestX: 640 }], ["meadow", "track", {}]]) for (const sp of [5, 8.8]) for (let i = 0; i < 6; i++) cl.push({ id, name: `${id} ${v} speed ${sp} t ${(i * 0.2).toFixed(1)}`, fn: E.SETS[id].fn, t: i * 0.2, st: { view: v, ph: 0, ...extra, scroll: { speed: sp, t: i * 0.2 } } });
  cl.push({ id: "forest", name: "roadside gold 1 ring default", fn: E.SETS.forest.fn, t: 40.5, st: { view: "roadside", ph: 0, gold: 1 } }, { id: "forest", name: "roadside gold 1 ring false", fn: E.SETS.forest.fn, t: 40.5, st: { view: "roadside", ph: 0, gold: 1, ring: false } },
    { id: "willows", name: "willows low pool default", fn: E.SETS.willows.fn, t: 1, st: { view: "low", ph: 0 } }, { id: "willows", name: "willows low pool false", fn: E.SETS.willows.fn, t: 1, st: { view: "low", ph: 0, pool: false } });
  mkdirSync(O, { recursive: true });
  for (let i = 0; i < cl.length; i++) await shot(full(cl[i]), 1080, 1920, `${WORK}fix7-${i}.png`);
  await browser.close();
  const py = `from PIL import Image, ImageDraw\nn=${cl.length}\nL=${JSON.stringify(cl.map((c) => c.name))}\nCW,CH=216,384\ncols=6\nrows=(n+cols-1)//cols\nsh=Image.new("RGB",(10+cols*(CW+10),10+rows*(CH+26)),(236,228,242));d=ImageDraw.Draw(sh)\nfor i in range(n):\n    x=10+(i%cols)*(CW+10);y=10+(i//cols)*(CH+26)\n    sh.paste(Image.open("${WORK}fix7-%d.png"%i).convert("RGB").resize((CW,CH),Image.LANCZOS),(x,y));d.text((x,y+CH+4),L[i],fill=(40,30,60))\nsh.save("${O}fixlibs7-sets.jpg",quality=90)\n`;
  writeFileSync(`${WORK}fix7.py`, py); execFileSync("python3", ["-I", `${WORK}fix7.py`]); console.log("wrote", O + "fixlibs7-sets.jpg"); process.exit(0);
}
// ES_FIX6=<outDir/>: the fix-libs-6 proof (frost look): frost() at R 60 / 200 / 400 over wool red and skin, prog 0.3 / 0.7 / 1 (R 400 shown at half size), a 1:1 crop of R 400 prog 1, and EKP.frost at k 1 and k 4; one sheet fixlibs6-frost.jpg, then exit
if (process.env.ES_FIX6) {
  const O = process.env.ES_FIX6; mkdirSync(O, { recursive: true }); E.light("LF");
  const wool = (w, h) => `<rect width="${w}" height="${h}" fill="#c8283f"/>` + Array.from({ length: Math.round(w * h / 90) }, (_, i) => { const x = (i * 97.3) % w, y = (i * 53.7) % h, a = ((i * 31) % 7) * 0.4; return `<path d="M${x.toFixed(1)},${y.toFixed(1)} l${(Math.cos(a) * 7).toFixed(1)},${(Math.sin(a) * 7).toFixed(1)}" stroke="${i % 2 ? "#a01a3a" : "#e04a5c"}" stroke-width="2" opacity="0.5"/>`; }).join("");
  const skin = (w, h) => `<rect width="${w}" height="${h}" fill="#e5baad"/><ellipse cx="${w * 0.3}" cy="${h * 0.3}" rx="${w * 0.3}" ry="${h * 0.2}" fill="#f0c8b8" opacity="0.5"/>`;
  const cells = [];   // [file, w, h, svg]
  for (const [bn, bg] of [["wool", wool], ["skin", skin]]) for (const R of [60, 200, 400]) for (const pr of [0.3, 0.7, 1]) { const w = R * 2 + 40, h = w; E.resetIds(); cells.push([`${bn}-R${R}-p${pr}`, w, h, `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${bg(w, h)}${E.frost(w / 2, h / 2, R, pr, 7)}</svg>`]); }
  for (const [nmx, k] of [["frost1", 1], ["frost2", 1], ["frost3", 1], ["frost4", 1], ["frost3", 4], ["frost4", 4]]) { const w = k === 1 ? 300 : 1300, h = k === 1 ? 300 : 1300; cells.push([`ekp-${nmx}-k${k}`, w, h, `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="#2a2470"/>${EKP.frost(nmx, w / 2, h / 2 + 50, k, 0)}</svg>`]); }
  for (const c of cells) await shot(c[3], c[1], c[2], `${WORK}fix6-${c[0]}.png`);
  await browser.close();
  const py = `from PIL import Image, ImageDraw
import glob
W="${WORK}"
def L(n): return Image.open(W+"fix6-"+n+".png").convert("RGB")
CW,CH=460,460
rows=[]
sh=Image.new("RGB",(10+3*(CW+10)+3*(CW+10)+10, 10+6*(CH+30)),(236,228,242)); d=ImageDraw.Draw(sh)
# left block: wool, right block: skin; rows R60, R200, R400(half); 3 columns prog
y=10
for ri,R in enumerate([60,200,400]):
    for bi,bn in enumerate(["wool","skin"]):
        for pi,pr in enumerate([0.3,0.7,1]):
            im=L("%s-R%d-p%s"%(bn,R,pr))
            if R==400: im=im.resize((im.width//2,im.height//2),Image.LANCZOS)
            x=10+(bi*3+pi)*(CW+10)
            sh.paste(im,(x,y)); d.text((x,y+im.height+4),"%s R%d prog %s%s"%(bn,R,pr," (half size)" if R==400 else ""),fill=(40,30,60))
    y+=[170,430,430][ri]+30
# 1:1 crops of R400 prog1 and the EKP cells
c1=L("wool-R400-p1").crop((100,100,700,500)); c2=L("skin-R400-p1").crop((100,100,700,500))
sh.paste(c1,(10,y)); sh.paste(c2,(620,y)); d.text((10,y+404),"wool R400 prog 1, 1:1 crop",fill=(40,30,60)); d.text((620,y+404),"skin R400 prog 1, 1:1 crop",fill=(40,30,60))
x=1230
for nmx in ["frost1","frost2","frost3","frost4"]:
    im=L("ekp-%s-k1"%nmx).resize((150,150),Image.LANCZOS) if False else L("ekp-%s-k1"%nmx).crop((75,75,225,225)); sh.paste(im,(x,y)); d.text((x,y+154),"EKP %s k1"%nmx,fill=(40,30,60)); x+=160
y+=440
for nmx in ["frost3","frost4"]:
    im=L("ekp-%s-k4"%nmx).resize((650,650),Image.LANCZOS); 
    sh.paste(im.crop((0,0,650,650)).resize((450,450),Image.LANCZOS),(10+(0 if nmx=="frost3" else 460),y)); d.text((10+(0 if nmx=="frost3" else 460),y+454),"EKP %s k4 (half size)"%nmx,fill=(40,30,60))
sh=sh.crop((0,0,sh.width,y+480)); sh.save("${O}fixlibs6-frost.jpg",quality=90)
`;
  writeFileSync(`${WORK}fix6.py`, py); execFileSync("python3", ["-I", `${WORK}fix6.py`]); console.log("wrote", O + "fixlibs6-frost.jpg"); process.exit(0);
}
if (ONLY) { const keep = CELLS.filter((c) => ONLY.test(c.name)); CELLS.length = 0; CELLS.push(...keep); }
// 1. every cell at 1080x1920
for (let i = 0; i < CELLS.length; i++) await shot(full(CELLS[i]), 1080, 1920, `${WORK}cell-${String(i).padStart(2, "0")}.png`);
// 2. props + effects page
const PW = 360, PH = 470, PC = 6, G = 12, PAPER = "#ece4f2";
const L = { DK: E.light("DK"), LF: E.light("LF") };   // palettes from LK.M (light() sets the mood: LF last, so the props page draws in the LF mood)
const props = [
  ["saddle lantern (hero 374 px, flame on)", "#3a2f7a", (g) => E.lantern(g.x, g.y + 40, 11, { flame: "on" })], ["saddle + horn + blanket", "#6a5a9a", (g) => E.saddle(g.x, g.y + 130, 6, {})], ["farm gate (right leaf open)", "#4a3a98", (g) => E.gate(g.x, g.y + 330, 0.72, {})],
  ["mother's hand lamp (24 u)", "#4a3a98", (g) => E.motherLamp(g.x, g.y + 330, 10, {})], ["wayside cross, one shingle gone", "#3a2f7a", (g) => E.cross(g.x, g.y + 400, 2.5, {})], ["brushwood bundles", "#3a2f7a", (g) => E.brushwood(g.x - 10, g.y + 300, 2.6)],
  ["fallen alder log + bracket fungus", "#3a2f7a", (g) => E.log(g.x, g.y + 260, 1.6)], ["hay rack with hay", "#3f7a86", (g) => E.hayRack(g.x, g.y + 340, 1.6)], ["split-rail fence", "#3f7a86", (g) => E.railFence(g.x, g.y + 300, 1.2)],
  ["boundary stone", "#3f7a86", (g) => E.boundaryStone(g.x, g.y + 330, 5)], ["pollard willow", "#4a6a6a", (g) => E.pollard(g.x, g.y + 400, 2.4, { t: 1 })], ["footbridge plank", "#4a6a6a", (g) => E.footbridge(g.x, g.y + 280, 1.6)],
  ["cut willow withies", "#4a6a6a", (g) => E.withies(g.x, g.y + 380, 2.6)], ["wicker eel trap", "#4a6a6a", (g) => E.eelTrap(g.x, g.y + 280, 4.5)], ["reeds #5c6648", "#2a3a52", (g) => E.reeds(g.x, g.y + 400, 2.6)],
  ["ford pole + fog rag on a nail", "#1f3f88", (g) => E.fordPole(g.x - 40, g.y + 420, 2.8, { rag: 1, t: 1 })], ["stepping stones", "#1f3f88", (g) => E.steppingStones(g.x, g.y + 250, 3.2)], ["half-sunk cart wheel", "#6a4a5e", (g) => E.cartWheel(g.x, g.y + 330, 3.2)],
  ["alder snag + fog rag", "#6a4a5e", (g) => E.snag(g.x - 30, g.y + 410, 2.6, { rag: 1, t: 1 })], ["woodpile + axe in the block", "#6a5a9a", (g) => E.woodpile(g.x - 50, g.y + 320, 1.3, {})], ["well, bucket, windlass", "#6a5a9a", (g) => E.well(g.x, g.y + 360, 2.3)],
  ["horseshoe, points up (lit cold 0.5)", "#4a2a3a", (g) => E.horseshoe(g.x, g.y + 280, 11, { lit: 0.5 })], ["bench", "#6a5a9a", (g) => E.bench(g.x, g.y + 280, 2.4)], ["kennel, slack chain", "#6a5a9a", (g) => E.kennel(g.x - 30, g.y + 330, 3.4)],
];
const GRD = "#2a2470", effects = [
  ["fog tongues LF (3 tones)", L.LF.sky[1], (g) => E.tongue(g.x - 150, g.y + 150, 320, 110, 1, L.LF.fog) + E.tongue(g.x - 140, g.y + 260, 340, 80, 2, L.LF.fog, { curl: 1.2 }) + E.tongue(g.x + 150, g.y + 360, 300, 90, 3, L.LF.fog, { dir: -1 })],
  ["light pool: 5 stepped rings (r 215)", "#5e3e66", (g) => E.rings(g.x, g.y + 235, 170, "#f0a050", 0.55, { sq: 1, seed: 3 })],
  ["moon ring halo + disc", L.LF.sky[1], (g) => E.moonDisc(L.LF, g.x, g.y + 235, 90)],
  ["frost 25 %", "#c9a8a0", (g) => E.frost(g.x, g.y + 235, 150, 0.25, 7)], ["frost 50 %", "#c9a8a0", (g) => E.frost(g.x, g.y + 235, 150, 0.5, 7)], ["frost 100 % (hood wool)", "#c9a8a0", (g) => E.frost(g.x, g.y + 235, 150, 1, 7)],
  ["leash: slack, sag 60 px", "#14103a", (g) => E.leash({ x: g.x - 150, y: g.y + 200 }, { x: g.x + 150, y: g.y + 260 }, { t: 0.1, slack: 1 })], ["leash: taut", "#14103a", (g) => E.leash({ x: g.x - 150, y: g.y + 200 }, { x: g.x + 150, y: g.y + 260 }, { t: 0.1, slack: 0 })], ["leash: pulse bright", "#14103a", (g) => E.leash({ x: g.x - 150, y: g.y + 200 }, { x: g.x + 150, y: g.y + 260 }, { t: 0.4, slack: 0.5, pulse: 1 })],
  ["floating flowers on the still disc", "#1f3f88", (g) => E.rings ? `<ellipse cx="${g.x}" cy="${g.y + 235}" rx="170" ry="70" fill="#2a4a9a"/>` + E.floatingFlowers(g.x, g.y + 235, 150, 55, 1, 2.2) : ""],
  ["blowout 0.1 s: flame leans 15 deg", "#2a2470", (g) => E.blowout(g.x, g.y + 120, 7, 0.1)], ["blowout 0.25 s: blue bead", "#2a2470", (g) => E.blowout(g.x, g.y + 120, 7, 0.25)],
  ["blowout 0.35 s: out, ember, panes dark", "#2a2470", (g) => E.blowout(g.x, g.y + 120, 7, 0.35)], ["blowout 0.7 s: smoke thread", "#2a2470", (g) => E.blowout(g.x, g.y + 250, 7, 0.65)],
  ["fist glow: 3 wedges + halo", "#9a7aa0", (g) => E.fistGlow(g.x, g.y + 235, 14, 1)], ["fist flare 0.25 s (peak)", "#4a3a7a", (g) => E.fistFlare(g.x, g.y + 235, 3, 0.25)], ["fist flare 0.55 s (hold)", "#4a3a7a", (g) => E.fistFlare(g.x, g.y + 235, 3, 0.55)],
  ["fist flare 1.0 s (dim)", "#4a3a7a", (g) => E.fistFlare(g.x, g.y + 235, 3, 1.0)], ["gold carousel + threads winding", "#6c63c0", (g) => E.goldCarousel(g.x, g.y + 200, 0.4, { L: L.LF, wrist: { x: g.x + 60, y: g.y + 360 }, prog: 0.8 }).replace(/<path/, "<path")],
  ["fog crown (52)", "#25205a", (g) => E.fogCrown(g.x, g.y + 420, 300, 0, 6)], ["fog crown slumping", "#25205a", (g) => E.fogCrown(g.x, g.y + 420, 300, 0.6, 6)], ["fog hands (48) torn into wisps", "#3a3a88", (g) => E.fogHands([{ x: g.x - 40, y: g.y + 150 }, { x: g.x + 20, y: g.y + 250 }, { x: g.x - 10, y: g.y + 350 }], 0.5, 9, L.DK)],
  ["roadside flowers opening (chest passes)", "#3a5a6e", (g) => `<g transform="translate(${g.x - 180},${g.y + 40}) scale(0.9)">${E.roadsideFlowers(380, 3, 330, 0)}</g>`], ["moon patch (shaped by a gap)", "#3a3a88", (g) => E.moonPatch([[g.x - 80, g.y + 140], [g.x + 70, g.y + 130], [g.x + 90, g.y + 280], [g.x - 20, g.y + 330], [g.x - 90, g.y + 250]])],
  ["flower halo r 30/45/60", "#25205a", (g) => E.flowerHalo(g.x, g.y + 235, 1.6) + E.bloom(g.x, g.y + 235, 36, 10)], ["far farm window dot (18)", "#25205a", (g) => E.farWindow(g.x, g.y + 235, 3)], ["droplets off the horse", "#1f3f88", (g) => E.droplets(g.x, g.y + 150, 0.5)],
];
if (!ONLY) {
  const pr = Math.ceil(props.length / PC), er = Math.ceil(effects.length / PC), w = G + PC * (PW + G), h = G + (pr + er) * (PH + G);
  E.resetIds(); let b = `<rect width="${w}" height="${h}" fill="${PAPER}"/>`;
  const cell = (list, row0) => list.forEach(([label, bg, f], i) => { const x = G + (i % PC) * (PW + G), y = G + (row0 + Math.floor(i / PC)) * (PH + G); b += `<svg x="${x}" y="${y}" width="${PW}" height="${PH}" viewBox="0 0 ${PW} ${PH}" overflow="hidden"><rect width="${PW}" height="${PH}" fill="${bg}"/>${f({ x: PW / 2, y: 0 })}</svg>`; });
  cell(props, 0); cell(effects, pr);
  await shot(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${b}</svg>`, w, h, `${WORK}props-effects.png`);
  writeFileSync(`${WORK}props-labels.json`, JSON.stringify({ w, h, PW, PH, PC, G, labels: [...props, ...effects].map((p) => p[0]), pr }));
}
// 3. gallop strip: 24 frames, 12 fps over 2 s
for (let i = 0; i < (ONLY ? 0 : 24); i++) { E.resetIds(); const r = E.forest(E.CAM.forest, i / 12, { view: "side", light: "LF", speed: 8.8 }); await shot(`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920"><rect width="1080" height="1920" fill="#000"/>${r.svg}${E.grade()}${E.vignette()}${E.defs()}</svg>`, 1080, 1920, `${WORK}gallop-${String(i).padStart(2, "0")}.png`); }
await browser.close();
writeFileSync(`${WORK}cells.json`, JSON.stringify(CELLS.map((c) => ({ name: c.name, extra: c.extra, pools: c.pools }))));
const py = `
import json
from PIL import Image, ImageDraw, ImageStat
W = "${WORK}"; OUT = "${OUT}"; V = "${V}"
cells = json.load(open(W + "cells.json"))
def meas(im):
    g = im.convert("L"); h = g.histogram(); n = sum(h)
    return sum(i * c for i, c in enumerate(h)) / n / 2.55, sum(h[:40]) / n * 100
res = []
ims = []
for i, c in enumerate(cells):
    im = Image.open(W + "cell-%02d.png" % i).convert("RGB"); ims.append(im); m, nb = meas(im); res.append((c["name"], m, nb))
    pr = ""
    if c.get("pools"):
        g = im.convert("L"); p = c["pools"][0]; cx, cy, rx, ry = p["x"], p["y"], p["w"] / 2, p["w"] / 2 * p["sq"]
        a = Image.new("L", im.size, 0); ImageDraw.Draw(a).ellipse((cx - rx * .3, cy - ry * .3, cx + rx * .3, cy + ry * .3), fill=255)
        b = Image.new("L", im.size, 0); d = ImageDraw.Draw(b); d.ellipse((cx - rx * 1.9, cy - ry * 1.9, cx + rx * 1.9, cy + ry * 1.9), fill=255); d.ellipse((cx - rx * 1.3, cy - ry * 1.3, cx + rx * 1.3, cy + ry * 1.3), fill=0)
        pr = "  pool centre:ground %.2f : 1 (%d px wide)" % (ImageStat.Stat(g, a).mean[0] / max(1, ImageStat.Stat(g, b).mean[0]), p["w"])
    print("%-30s mean %5.1f %%  near-black %5.1f %%%s%s" % (c["name"], m, nb, "  (extra view)" if c["extra"] else "", pr))
def grid(w, h, cols, lab):
    rows = (len(ims) + cols - 1) // cols; G = 10; LB = 34 if lab else 0
    sh = Image.new("RGB", (G + cols * (w + G), G + rows * (h + G + LB)), (236, 228, 242)); d = ImageDraw.Draw(sh)
    for i, im in enumerate(ims):
        x = G + (i % cols) * (w + G); y = G + (i // cols) * (h + G + LB)
        sh.paste(im.resize((w, h), Image.LANCZOS), (x, y))
        if lab: d.text((x, y + h + 4), "%s" % cells[i]["name"], fill=(40, 30, 60)); d.text((x, y + h + 18), "L %.0f%%  nb %.0f%%" % (res[i][1], res[i][2]), fill=(40, 30, 60))
    return sh
grid(270, 480, 7, True).save(W + "sets-sheet.jpg", quality=88)
grid(360, 640, 6, False).save(W + "sets-phone.jpg", quality=88)
pe = Image.open(W + "props-effects.png").convert("RGB"); meta = json.load(open(W + "props-labels.json")); d = ImageDraw.Draw(pe)
for i, lab in enumerate(meta["labels"]):
    row = i // meta["PC"] + (0 if i < 24 else 0)
n_props = 24
for i, lab in enumerate(meta["labels"]):
    j = i if i < n_props else (meta["pr"] * meta["PC"] + i - n_props)
    x = meta["G"] + (j % meta["PC"]) * (meta["PW"] + meta["G"]); y = meta["G"] + (j // meta["PC"]) * (meta["PH"] + meta["G"])
    d.rectangle((x, y + meta["PH"] - 22, x + meta["PW"], y + meta["PH"]), fill=(236, 228, 242)); d.text((x + 4, y + meta["PH"] - 17), lab, fill=(40, 30, 60))
pe.save(W + "props-effects.jpg", quality=90)
gi = [Image.open(W + "gallop-%02d.png" % i).convert("RGB").resize((270, 480), Image.LANCZOS) for i in range(24)]
st = Image.new("RGB", (10 + 8 * 280, 10 + 3 * 490), (236, 228, 242))
for i, im in enumerate(gi): st.paste(im, (10 + (i % 8) * 280, 10 + (i // 8) * 490))
st.save(W + "gallop-parallax.jpg", quality=88)
for f, o in [("sets-sheet", "sets-sheet"), ("sets-phone", "sets-phone"), ("props-effects", "props-effects"), ("gallop-parallax", "gallop-parallax")]:
    pass
`;
writeFileSync(`${WORK}compose.py`, ONLY ? py.slice(0, py.indexOf("pe = Image.open")) : py);
console.log(execFileSync("python3", ["-I", `${WORK}compose.py`], { encoding: "utf8" }));
if (process.env.ES_WRITE || LOCAL) { mkdirSync(OUT, { recursive: true }); const tag = ONLY ? "-only" : ""; for (const f of ["sets-sheet", "sets-phone", ...(ONLY ? [] : ["props-effects", "gallop-parallax"])]) execFileSync("cp", [`${WORK}${f}.jpg`, `${OUT}${f}${tag}-v${V}.jpg`]); console.log("wrote", OUT); }
else console.log("work files in", WORK, "(set ES_WRITE=1 to copy the four JPGs to", OUT + ")");
