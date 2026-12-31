// Krampus legend: the COMBINED sheets (FABLE-CHECK item 19, integration round 3 Dec 2026): the three libs together, no new creative choices.
//   node storyboards/series/legend/krampus/combined-sheets.mjs [outDir] [version]      (default outDir = the design folder, version v2)
// writes
//   frame0-full-vN.png    1080 x 1920, t = 0: KS.cutaway (push6 camera) + KP.resi "bed" on the set's resi slot (pillow point (160, 836), k 2.6) +
//                         KB climb on the set's slots (the kb-sheets frame-0 fit, CLIMB_FIT), near banister IN FRONT of the hooves, hands over the rail
//   frame0-strip-vN.jpg   0-2.5 s at 12 fps = 31 frames of 216 x 384 in one row (t label under each) + the numbers line; the set's step and Resi's
//                         eyes share the 0.4 s onset (set: step = ease((t - 0.4) / 0.3, "out"); eyes use the same curve)
//   held-moment-vN.png    1080 x 1920, shots 30-31 in KS.hall "held": FABLE 19 numbers (Resi's head 290 px wide, gap 110 px, its head 550 px nose to
//                         nape with the mane leaving by the right edge, eye lines at y 780 or lower), the pool centred between the faces; Resi "yank"
//                         (faces right) on the left, the creature sideL on the right, its stance `rear` solved so its eye line meets hers on one floor
//   cast-in-sets-vN.jpg   six 540 x 960 cells (3 x 2) with a caption under each: shot 9, 21, 24, 33, 35, 39 on the sets' own slots and the FABLE sizes
// and prints under each picture: subject height % of the frame (clipped to the frame), mean luminance %, near-black % (Rec.709 luma of the
// sRGB pixels, near-black = luma < 10 %, as ks-sheets.mjs). Imported (armcheck / headcheck): exports draw(t) + TIMELINE and renders nothing.
// Deterministic: t only.
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import * as KB from "../../../../tools/svg2d/lib/legend-krampus-beast.mjs";
import * as KP from "../../../../tools/svg2d/lib/legend-krampus.mjs";
import * as K from "../../../../tools/svg2d/lib/legend-krampus-sets.mjs";
import { ease } from "../../../../tools/svg2d/lib/legend.mjs";
import { CLIMB_FIT } from "./kb-sheets.mjs";

const W = 1080, H = 1920;
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const reset = () => { K.resetIds(); KB.resetIds(); KP.resetIds(); };
const subj = (id, s) => `<g id="subj-${id}">${s}</g>`;
const film = (s) => s + K.vignette(0.3) + K.grade();
const camY = (cam, y) => H / 2 + (y - cam.y) * (cam.z ?? 1), camX = (cam, x) => W / 2 + (x - cam.x) * (cam.z ?? 1);
const krBox = (r, f = (p) => p) => {   // the creature's height on screen: horn top (or basket rim) to the lowest hoof
  const ys = [...r.screen.horns.flat().map((p) => f(p)[1]), f(r.screen.basketRim)[1]], lo = Math.max(...r.screen.hooves.map((p) => f(p)[1]));
  return [Math.min(...ys), lo];
};
const chainRun = (pts, ks, o = {}) => {   // KB.chainSvg along a px polyline with one scale per point (perspective): one run per segment, link phase carried on
  let s = "", ph = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const k = (ks[i] + ks[i + 1]) / 2, L = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]) / k;
    s += KB.chainSvg([pts[i], pts[i + 1]], k, { endRing: o.ring && i === pts.length - 2 ? 1 : 0, ground: o.ground ?? 0, phase: ph }); ph += Math.max(0, Math.floor((L - 3.6) / 7.2) + 1);
  }
  return s;
};

// ---------------------------------------------------------------- frame 0 + its strip (shot 1)
export const step1 = (t) => ease((t - 0.4) / 0.3, "out");   // = the set's own default step (legend-krampus-sets.mjs cutaway)
export function frame0(t) {
  reset();
  const cam = K.push6(t), set = K.cutaway(cam, t, { kr: 0, resi: 0 }), sl = set.slots, k = 3.5;
  // the creature origin = the landing edge (590, 922) moved by the set's step (the slot moves by the same offset); chain via the set's chainPath
  const OX = 590 + (sl.krampus.x - 583), OY = 922 + (sl.krampus.y - 800), L = (p) => [-(p.x - OX) / k, -(p.y - OY) / k];
  const hv = sl.hooves.map(L), hn = sl.hands.map(L);
  const via = () => sl.chainPath.slice(1).map((q) => { const [x, h] = L({ x: q[0], y: q[1] }); return [x, h + 0.6, 6]; });
  const st = { x: OX, y: OY, k, pose: "climb", view: "sideL", light: "hall", key: [-0.9, 0.25], steam: 1, chainRing: 1, chainVia: via,
    stance: { ...CLIMB_FIT, fL: [hv[0][0], hv[0][1], 15], fR: [hv[1][0], hv[1][1], -15] }, hl: [hn[0][0], hn[0][1] + 4, 9], hr: [hn[1][0], hn[1][1] + 4, 4], handPose: "rail" };
  const r = KB.krampus(st, t);
  const resi = KP.resi({ x: 160, y: 836, k: 2.6, pose: "bed", light: "warm", eyeOpen: step1(t) }, t);
  const bedClip = `<clipPath id="kcbed"><rect x="0" y="0" width="344" height="${H}"/></clipPath>`;   // director v3: the blanket stays on the bed (foot post at x 344, set px)
  const svg = film(set.layers.back + K.frame(cam, bedClip + subj("resi", `<g clip-path="url(#kcbed)">${resi.svg}</g>`)) + K.frame(cam, subj("kr", r.svg)) + set.layers.banister + K.frame(cam, r.hands));
  const sp = (p) => [camX(cam, p[0]), camY(cam, p[1])], box = krBox(r, sp);
  const wr = r.screen.wrists.map(sp), lower = wr[0][1] > wr[1][1] ? 0 : 1;
  return { svg, meas: [{ name: "creature", box }, { name: "Resi", id: "resi" }], wrists: wr, lower, eyeOpen: step1(t) };
}

// ---------------------------------------------------------------- the held moment (30-31)
const RESI_RX = 10.5, KR = 290 / (2 * RESI_RX), KC = 550 / 40, GAP = 110, LINK_K = 70 / 11;   // director v3 (d): links at most 70 px in this close-up
function heldLayout() {
  // Resi first (eyes: the higher one at y 790), then the creature in the RUN (lunge) stance on the same floor: `headLift` solved so its eye line
  // meets hers, which puts its collar ring below its jaw (director v3 c: the chain runs from the throat DOWN to her fists); nose GAP right of her face
  const r0 = KP.resi({ x: 0, y: 0, k: KR, pose: "yank", light: "hall" }, 0).anchors;
  const nape = 1080, noseX = nape - 550, faceX = noseX - GAP, rx = faceX - RESI_RX * KR - r0.head[0];
  const ry = 790 - Math.min(r0.eyeL[1], r0.eyeR[1]), eyeY = ry + (r0.eyeL[1] + r0.eyeR[1]) / 2, floorY = ry;
  const eyeH = (floorY - eyeY) / KC; let lo = 0, hi = 90;
  for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (KB.measure({ pose: "run", headLift: m, view: "sideL" }).eye < eyeH) lo = m; else hi = m; }
  return { rx, ry, headLift: (lo + hi) / 2, floorY, eyeY, faceX, noseX };
}
const HELD = heldLayout();
export function held(t) {
  reset();
  const { rx, ry, headLift, floorY, eyeY, faceX, noseX } = HELD;
  const st = { pose: "run", headLift, view: "sideL", k: KC, light: "hall", steam: 1, chain: 0 };
  const r0 = KB.krampus({ ...st, x: 0, y: floorY }, t), dx = noseX - r0.screen.nose[0];
  const r = KB.krampus({ ...st, x: dx, y: floorY }, t);
  const resi = KP.resi({ x: rx, y: ry, k: KR, pose: "yank", light: "hall", linkScale: LINK_K / KR, linkOut: 8 }, t), a = resi.anchors;
  const pc = [(faceX + noseX) / 2, eyeY];
  const set = K.hall(K.CAM.hall, t, { state: "held", kr: 0, heldAt: { x: pc[0], y: pc[1] } });
  // director v3 (e): the hall behind darker (multiply, outside the faces), one warm lamp pool between the two faces over everything (screen)
  const dark = `<radialGradient id="kcheldD" gradientUnits="userSpaceOnUse" cx="${pc[0]}" cy="${pc[1]}" r="900"><stop offset="0.3" stop-color="#1a0f30" stop-opacity="0"/><stop offset="1" stop-color="#1a0f30" stop-opacity="0.6"/></radialGradient><rect width="${W}" height="${H}" fill="url(#kcheldD)" style="mix-blend-mode:multiply"/>`;
  const pool = `<radialGradient id="kcheldP" gradientUnits="userSpaceOnUse" cx="${pc[0]}" cy="${pc[1]}" r="420"><stop offset="0" stop-color="#ffb347" stop-opacity="0.42"/><stop offset="0.45" stop-color="#ffb347" stop-opacity="0.2"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient><rect width="${W}" height="${H}" fill="url(#kcheldP)" style="mix-blend-mode:screen"/>`;
  const ring = r.screen.ring, g = a.chainGrip.from;
  const chain = KB.chainSvg([ring, g], LINK_K, { endRing: 0 });   // throat ring -> the upper fist; the end ring is in her fists (people lib, same link size)
  const svg = film(set.svg + dark + subj("kr", r.svg) + chain + subj("resi", resi.svg) + r.hands + pool);
  const nn = Math.hypot(r.screen.nose[0] - r.screen.nape[0], r.screen.nose[1] - r.screen.nape[1]);
  const faces = { resi: a.head, kr: [(r.screen.nose[0] + r.screen.nape[0]) / 2, r.screen.eyeL[1]] };
  return { svg, faces, meas: [{ name: "creature", box: krBox(r) }, { name: "Resi", id: "resi" }],
    numbers: `Resi head ${Math.round(2 * RESI_RX * KR)} px wide | gap ${Math.round(r.screen.nose[0] - faceX)} px | its head ${Math.round(nn)} px nose to nape, nape x ${Math.round(r.screen.nape[0])} | eye y Resi ${Math.round(a.eyeL[1])}/${Math.round(a.eyeR[1])}, creature ${Math.round(r.screen.eyeL[1])} | ring ${Math.round(ring[0])},${Math.round(ring[1])} | links ${Math.round(11 * LINK_K)} px | run + headLift ${headLift.toFixed(0)} cm` };
}

// ---------------------------------------------------------------- cast in sets (six cells)
const flat = (svg, col) => { const id = `kcflat${col.slice(1)}`; return `<filter id="${id}" x="-0.2" y="-0.2" width="1.4" height="1.4"><feFlood flood-color="${col}"/><feComposite in2="SourceAlpha" operator="in"/></filter><g filter="url(#${id})">${svg}</g>`; };
// shot 9 Nikolaus (director v3): foreground right edge, from behind, a dark warm silhouette #3a1a2a with an amber rim from the room, in x 700-1080, y 900-1920:
// back view without staff / book / chains (top 208 cm above the floor): mitre top y 900, the frame bottom at his hip; x = 700 + 20.3 cm puts the
// mitre + head at x ~960 (his full robe/arm width would reach x 1600, so the figure is clipped to the x 700-1080, y 900-1920 box)
const NIK = { dx: 20.3, top: 208 };
function cell9(t) {   // shot 9: the lane-walk FRONT silhouette #0e0a24, 450 px (the set's gap slot: feet (700, 930)), eye dots 8 px >= 24 px apart
  reset();
  const set = K.stube(K.CAM.stube, t, { view: "door", eyes: 0, snow: 0.6 }), g = set.slots.gap, m = KB.measure({ pose: "lane", view: "front" }), k = g.h / m.hornTop;
  const r = KB.krampus({ pose: "lane", view: "front", x: g.x, y: g.y, k, light: "moon", steam: 0, detail: 0 }, t);
  let [e1, e2] = [r.screen.eyeL, r.screen.eyeR]; const d = Math.hypot(e2[0] - e1[0], e2[1] - e1[1]);
  if (d < 24) { const c = [(e1[0] + e2[0]) / 2, (e1[1] + e2[1]) / 2], u = d > 0.01 ? [(e2[0] - e1[0]) / d, (e2[1] - e1[1]) / d] : [1, 0]; e1 = [c[0] - u[0] * 12, c[1] - u[1] * 12]; e2 = [c[0] + u[0] * 12, c[1] + u[1] * 12]; }
  const eyes = [e1, e2].map((e) => `<circle cx="${e[0].toFixed(1)}" cy="${e[1].toFixed(1)}" r="9" fill="#ffd83a" opacity="0.35"/><circle cx="${e[0].toFixed(1)}" cy="${e[1].toFixed(1)}" r="4" fill="#ffd83a"/>`).join("");
  const kn = (H - 900) / (NIK.top - 86), nk = KP.nikolaus({ x: 700 + NIK.dx * kn, y: 900 + NIK.top * kn, k: kn, view: "back", light: "warm", staff: 0, book: 0, chains: 0 }, t);
  const nik = `<clipPath id="kcnik"><rect x="700" y="900" width="380" height="1020"/></clipPath><g clip-path="url(#kcnik)"><g transform="translate(-5,-4)" opacity="0.9">${flat(nk.svg, "#ffb347")}</g>${flat(nk.svg, "#3a1a2a")}</g>`;
  return { svg: film(set.svg + subj("kr", flat(r.svg, "#0e0a24")) + eyes + subj("nik", nik)), meas: [{ name: "creature", box: krBox(r) }, { name: "Nikolaus", id: "nik" }], label: "9 eyes in the lane over Nikolaus's shoulder" };
}
function cell21(t) {   // shot 21: hall, profile close: head 430 px nose to nape, eye y 850 (800-900), creature on the set's krampus slot (3.607 px/cm at z 3.05)
  reset();
  const s0 = K.hall(K.CAM.hall, t, { state: "night", kr: 0 }).slots.krampus, k0 = s0.h / 212, z = (430 / 40) / k0;
  const st = { pose: "stoop", view: "side", x: s0.x, y: s0.y, k: k0, jaw: 0.1, light: "hall", nostril: 0.6, steam: 1 };   // the shot-21 state of kb-sheets.mjs
  const r = KB.krampus(st, t), hc = [(r.screen.nose[0] + r.screen.nape[0]) / 2, r.screen.eyeL[1]];
  const cam = { x: hc[0], y: hc[1] - (850 - H / 2) / z, z };
  const set = K.hall(cam, t, { state: "night", kr: 0 });
  const sp = (p) => [camX(cam, p[0]), camY(cam, p[1])];
  return { svg: film(set.svg + K.frame(cam, subj("kr", r.svg) + r.hands)), meas: [{ name: "creature", box: krBox(r, sp) }], label: `21 hall profile (horn top y ${Math.round(Math.min(...r.screen.horns.flat().map((p) => sp(p)[1])))})` };
}
function cell24(t) {   // shot 24: Fini's room, door open, the stoop shadow (hook) at 1; Fini asleep on the set's slot (250, 1150, k 3)
  reset();
  const set = K.finiRoom(K.CAM.finiRoom, t, { shadow: 1, door: 1 }), s = set.slots.fini;
  const f = KP.fini({ x: s.x, y: s.y, k: s.k, pose: "bed", light: "night" }, t);
  return { svg: film(set.svg + subj("fini", f.svg)), meas: [{ name: "Fini", id: "fini" }], label: "24 Fini's door + shadow" };
}
function cell33(t) {   // shot 33 wide: crouch 3/4 from behind 570 px tall at the set's slot (350, 1740), facing Resi; Resi "seat" 300 px on the step slot (798, 1262), facing it (flip -1)
  reset();
  const set = K.frontStep(K.CAM.frontStep, t, { view: "wide", ph: 0, resi: 0, papa: 0 }), sk = set.slots.krampus, sr = set.slots.resi;
  const m = KB.measure({ pose: "crouch", view: "3qB" }), k = sk.h / Math.max(m.hornTop, m.basketRim);
  const r = KB.krampus({ pose: "crouch", view: "3qB", x: sk.x, y: sk.y, k, light: "snow", steam: 1, chain: 0 }, t);
  const a1 = KP.resi({ x: 0, y: 0, k: 1, pose: "seat", flip: -1, light: "snow" }, t).anchors, kr = sr.h / (a1.floorY - (a1.head[1] - 12.3));
  const resi = KP.resi({ x: sr.x, y: sr.y, k: kr, pose: "seat", flip: -1, light: "snow" }, t), g = resi.anchors.chainGrip.from, ring = r.screen.ring;
  const chain = chainRun([ring, [ring[0], sk.y - 6], [g[0], sr.y + 4], g], [k, k, kr, kr], { ground: 0.6 });
  return { svg: film(set.svg + subj("kr", r.svg) + chain + subj("resi", resi.svg) + r.hands), meas: [{ name: "creature", box: krBox(r) }, { name: "Resi", id: "resi" }], label: "33 wide on the step" };
}
function cell35(t) {   // shot 35 close: crouch 3/4 front (faces left: 3qL), 600 px nose to nape (screen), nose x 240, eye line y 840 (FABLE 17: 800-880), speaking (the kb-sheets shot-33 speak 0.7).
  // head pitch 20 deg down (director v3 answer); the eye line stays at 840
  reset();
  const set = K.frontStep(K.CAM.frontStep, t, { view: "close", ph: 0 }), st = { pose: "crouch", view: "3qL", light: "snow", steam: 1, speak: 0.7, headPitch: -15 };   // director v3: head 20 deg down (35 - 15)
  const r1 = KB.krampus({ ...st, x: 0, y: 0, k: 1 }, t), k = 600 / Math.hypot(r1.screen.nose[0] - r1.screen.nape[0], r1.screen.nose[1] - r1.screen.nape[1]);
  const r0 = KB.krampus({ ...st, x: 0, y: 0, k }, t), x = 240 - r0.screen.nose[0], y = 840 - (r0.screen.eyeL[1] + r0.screen.eyeR[1]) / 2;
  const r = KB.krampus({ ...st, x, y, k }, t);
  return { svg: film(set.svg + subj("kr", r.svg) + r.hands), meas: [{ name: "creature", box: krBox(r) }], label: `35 crouch face speaking (nose ${Math.round(r.screen.nose[0])},${Math.round(r.screen.nose[1])}; nape ${Math.round(r.screen.nape[0])},${Math.round(r.screen.nape[1])}; eyes y ${Math.round(r.screen.eyeL[1])}/${Math.round(r.screen.eyeR[1])})` };
}
function cell39(t) {   // shot 39 morning: the set's collar view; the collar hook wrapped once to measure it
  reset();
  K.useProps({ collar: (...a) => subj("collar", K.WIRED.collar(...a)) });
  const set = K.frontStep(K.CAM.frontStep, t, { view: "collar", morning: 1 });
  K.useProps({ collar: K.WIRED.collar });
  return { svg: film(set.svg), meas: [{ name: "collar", id: "collar" }], label: "39 morning, empty collar" };
}
export const CELLS = [cell9, cell21, cell24, cell33, cell35, cell39];

// ---------------------------------------------------------------- board interface for armcheck / headcheck
export const TIMELINE = [{ id: "1", at: 0, end: 2.5 }, { id: "30", at: 2.5, end: 3.5 }, ...["9", "21", "24", "33", "35", "39"].map((id, i) => ({ id, at: 3.5 + i * 0.5, end: 4 + i * 0.5 }))];
export function draw(t) {
  if (t <= 2.5) return frame0(t).svg;
  if (t <= 3.5) return held(1.0).svg;
  const i = Math.min(5, Math.floor((t - 3.5) / 0.5));
  return CELLS[i](1.0).svg;
}

// ---------------------------------------------------------------- render + measure
async function main() {
  const require = createRequire(new URL("../../../../package.json", import.meta.url));
  const { chromium } = require("playwright");
  const OUT = process.argv[2] || "/mnt/project-files/videos/folklore-legend/krampus/design", V = process.argv[3] || "v2", TMP = `${OUT}/.combined-tmp`;
  mkdirSync(TMP, { recursive: true });
  const browser = await chromium.launch();
  async function shot(scene, w, h, file) {   // renders 1080 x 1920 content at w x h; returns the subject boxes in frame px
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    await page.setContent(`<body style="margin:0;background:#000"><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${W} ${H}">${K.defs()}${scene.svg}</svg></body>`);
    const ids = scene.meas.filter((m) => m.id).map((m) => m.id);
    const boxes = await page.evaluate((ids) => Object.fromEntries(ids.map((id) => { const e = document.getElementById(`subj-${id}`); if (!e) return [id, null]; const r = e.getBoundingClientRect(); return [id, [r.top, r.bottom]]; })), ids);
    writeFileSync(file, await page.screenshot({ clip: { x: 0, y: 0, width: w, height: h } })); await page.close();
    const s = h / H;
    return scene.meas.map((m) => { const b = m.box || (boxes[m.id] ? boxes[m.id].map((v) => v / s) : null); if (!b) return `${m.name} n/a`; const top = cl(b[0], 0, H), bot = cl(b[1], 0, H); return `${m.name} ${Math.round((bot - top) / H * 100)} %`; }).join(", ");
  }
  const lum = (file, boxes = null) => JSON.parse(execFileSync("python3", ["-I", "-c", `
import json, sys
from PIL import Image
im = Image.open(sys.argv[1]).convert("RGB"); boxes = json.loads(sys.argv[2]) or [[0, 0, im.width, im.height]]
out = []
for b in boxes:
    cr = im.crop(tuple(b)); L = [(0.2126 * r + 0.7152 * g + 0.0722 * bb) / 255 for r, g, bb in cr.getdata()]
    out.append([round(100 * sum(L) / len(L), 1), round(100 * sum(1 for v in L if v < 0.10) / len(L), 1)])
print(json.dumps(out))`, file, JSON.stringify(boxes)], { encoding: "utf8" }));
  const report = [];
  // 1. frame 0 full (t = 0)
  { const sc = frame0(0), f = `${OUT}/frame0-full-${V}.png`, sub = await shot(sc, W, H, f), [[m, nb]] = lum(f);
    report.push(`frame0-full-${V}.png: ${sub} | mean ${m} % | near-black ${nb} %`); }
  // 2. the strip 0-2.5 s at 12 fps
  { const files = [], hands = []; let sub0 = "";
    for (let i = 0; i <= 30; i++) { const t = i / 12, sc = frame0(t), f = `${TMP}/s${String(i).padStart(2, "0")}.png`, sub = await shot(sc, 216, 384, f); files.push(f); hands.push(sc.wrists[sc.lower]); if (i === 0) sub0 = sub; }
    const d18 = Math.hypot(hands[Math.round(1.8 * 12)][0] - hands[Math.round(0.4 * 12)][0], hands[Math.round(1.8 * 12)][1] - hands[Math.round(0.4 * 12)][1]);
    const L = lum(files[0]), Lend = lum(files[30]);
    const py = `
import json, sys
from PIL import Image, ImageDraw, ImageFont
files = json.loads(sys.argv[1]); f = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 16); fb = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 20)
c = Image.new("RGB", (216 * len(files), 384 + 30 + 40), "#ece4f2"); d = ImageDraw.Draw(c)
for i, p in enumerate(files): c.paste(Image.open(p).convert("RGB"), (216 * i, 0)); d.text((216 * i + 8, 390), "%.2f s" % (i / 12), fill="#2a2238", font=f)
d.text((10, 420), sys.argv[3], fill="#2a2238", font=fb)
c.save(sys.argv[2], quality=90)`;
    const line = `0-2.5 s, 12 fps, push 6 % (push6), step + eyes onset 0.4 s (ease 0.3 s) | t 0: ${sub0}, mean ${L[0][0]} %, near-black ${L[0][1]} % | t 2.5: mean ${Lend[0][0]} %, near-black ${Lend[0][1]} % | lower hand travel 0.4 -> 1.8 s: ${Math.round(d18)} px (FABLE 19 asks 150+)`;
    execFileSync("python3", ["-I", "-c", py, JSON.stringify(files), `${OUT}/frame0-strip-${V}.jpg`, line]);
    report.push(`frame0-strip-${V}.jpg: ${line}`); }
  // 3. held moment
  { const sc = held(1.0), f = `${OUT}/held-moment-${V}.png`, sub = await shot(sc, W, H, f), [[m, nb]] = lum(f);
    report.push(`held-moment-${V}.png: ${sub} | mean ${m} % | near-black ${nb} % | ${sc.numbers}`); }
  // 4. cast in sets: 3 x 2 cells of 540 x 960, caption under each
  { const cells = [];
    for (let i = 0; i < CELLS.length; i++) { const sc = CELLS[i](1.0), f = `${TMP}/c${i}.png`, sub = await shot(sc, 540, 960, f), [[m, nb]] = lum(f); cells.push({ f, lines: [sc.label, `${sub} | mean ${m} % | near-black ${nb} %`] }); report.push(`cast cell ${sc.label}: ${sub} | mean ${m} % | near-black ${nb} %`); }
    const py = `
import json, sys, textwrap
from PIL import Image, ImageDraw, ImageFont
cells = json.loads(sys.argv[1]); f = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 17)
CW, CH, CAP = 540, 960, 92
c = Image.new("RGB", (3 * CW, 2 * (CH + CAP)), "#ece4f2"); d = ImageDraw.Draw(c)
for i, cell in enumerate(cells):
    x, y = (i % 3) * CW, (i // 3) * (CH + CAP); c.paste(Image.open(cell["f"]).convert("RGB"), (x, y))
    rows = sum((textwrap.wrap(l, 58) for l in cell["lines"]), [])
    for j, l in enumerate(rows[:4]): d.text((x + 8, y + CH + 6 + 21 * j), l, fill="#2a2238", font=f)
c.save(sys.argv[2], quality=90)`;
    execFileSync("python3", ["-I", "-c", py, JSON.stringify(cells), `${OUT}/cast-in-sets-${V}.jpg`]); }
  await browser.close();
  execFileSync("rm", ["-rf", TMP]);
  console.log(report.join("\n"));
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) await main();
