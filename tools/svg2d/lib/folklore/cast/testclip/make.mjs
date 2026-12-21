// Folklore cabin test clip: the traced cast (Mama, Resi) moving in the CABIN SET (cast/sets/cabin.mjs: depth layers, living fire / lantern / snow, door). 8 s, 1080x1920, 30 fps, silent.
// The set draws the room; this file only places and acts the figures. Camera: slow push 1.00 -> 1.08 plus a 40 px pan (parallax 0.8 / 0.9 / 1.0 / 1.08).
//   node tools/svg2d/lib/folklore/cast/testclip/make.mjs [--from f --to f] [--tag v4]
//   needs the set's layers (sh ../sets/prep-cabin.sh); writes cabin-test-<tag>.mp4, -sheet.png, -walk.png there
// Every frame is a pure function of t. Layers: plate | fire tongues | doorway of cold night | cold floor light | Mama | Resi + door panel
// (Resi stays behind the panel until she is past it) | warm fire + cold door light (screen) | vignette. The whole composition is pushed 1.00 -> 1.08.
// Plate coordinates (941x1672) are measured on the plate; frame = plate * (1080/941, 1920/1672).
import { createRequire } from "node:module";
import { spawn, execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync, rmSync } from "node:fs";
import { drawMama } from "../mama.mjs";
import { drawResi, walkPose } from "../resi.mjs";
import { cabinSet, camXform, camMatrix, figureFilter, A } from "../sets/cabin.mjs";
const require = createRequire("/home/user/viral-engine/x.js");
const { chromium } = require("playwright");
const arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i > 0 ? process.argv[i + 1] : d; };
const TAG = arg("tag", "v4"), DIR = "/mnt/project-files/base-folklore/testclip", TMP = "/tmp/cabin-test-" + TAG;
const FPS = 30, DUR = 8, N = FPS * DUR, W = 1080, H = 1920, SX = W / 941, SY = H / 1672;
const f1 = (v) => Math.round(v * 10) / 10;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const ease = (u) => { u = clamp(u); return 0.5 - 0.5 * Math.cos(Math.PI * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const bump = (t, c, w) => clamp(1 - Math.abs(t - c) / w);   // triangle 0..1..0

// ---- the door: swing times; the quad and the post come from the set
const OPEN0 = 2.2, OPEN1 = 3.0;

// ---- Mama: the room's stool, her own stool part removed
const FLOOR_M = A.stoolTop.floorY, SEAT_Y = A.stoolTop.y, STOOL_X = A.stoolTop.x;       // frame px: floor under the stool legs, top face of the room stool, its centre (set anchors)
const nums = (d) => [...d.matchAll(/-?\d+\.?\d*/g)].map(Number);
function partBox(svg, name) {
  const m = svg.match(new RegExp(`<g data-part="${name}">(.*?)</g>`, "s")); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const d of m[1].matchAll(/ d="([^"]+)"/g)) { const n = nums(d[1]); for (let i = 0; i + 1 < n.length; i += 2) { x0 = Math.min(x0, n[i]); x1 = Math.max(x1, n[i]); y0 = Math.min(y0, n[i + 1]); y1 = Math.max(y1, n[i + 1]); } }
  return { x0, x1, y0, y1 };
}
const ref = drawMama({ view: "sit", x: 0, y: 0, H: 100, pose: { ground: true }, id: "ref" });
const stool = partBox(ref, "stool"), boots = partBox(ref, "bootN");
const seatRows = nums([...ref.match(/<g data-part="stool">(.*?)<\/g>/s)[1].matchAll(/ d="([^"]+)"/g)].map((m) => m[1]).join(" "));
let sx0 = 1e9, sx1 = -1e9; for (let i = 0; i + 1 < seatRows.length; i += 2) if (seatRows[i + 1] < stool.y0 + 14) { sx0 = Math.min(sx0, seatRows[i]); sx1 = Math.max(sx1, seatRows[i]); }
const MH = (FLOOR_M - SEAT_Y) / (-stool.y0 / 100), MX = STOOL_X - ((sx0 + sx1) / 2 / 100) * MH;   // her H from the room stool's height; x so her seat sits on its centre
const noStool = (s) => s.replace(/<g data-part="stool">.*?<\/g>/s, "");

// ---- Resi. H = head height in every view, so her H is 0.86 x Mama's H at the same floor depth (4.8 vs 5.5 heads -> about 0.75 of Mama's standing height);
// both grow linearly with floor y from the horizon YH (frame px). She steps in from behind the door post (clipped there, so no pop-in), walks the cruise
// cadence (CADENCE s per cycle, speed grows with H, phase = ground covered / 3.5 H so the feet stay planted), then slows over DECEL s: the lift and swing of
// walkPose are eased to the standing pose of the walk key (passing phase), held HOLD frames, then the tq drawing is cut in on the same ground point.
const hAt = (y) => 0.86 * A.floor.scaleAt(y);       // set perspective: adult head height at floor y, Resi = 0.86 of it
const R0 = { x: 0, y: 1112, H: hAt(1112) }, R1 = { x: 700, y: 1400, H: hAt(1400) };
const CADENCE = 1.05, DECEL = 0.35, HOLD = 4, RW0 = 2.8, POST = A.doorway.quad[1][0] + 3;
const STAND = { ground: true, thighN: 30, shinN: 0, footN: 0, thighF: -33, shinF: 6, footF: 20, armN: 0, foreN: 0, armF: 0, foreF: 0, braidN: 0, braidF: 0, capeN: 0, capeF: 0, hair: 0, torso: 0, under: [] };
const nums2 = (d) => [...d.matchAll(/-?\d+\.?\d*/g)].map(Number);
function ext(svg, parts) { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;   // bbox of the named parts (or all)
  for (const m of svg.matchAll(/<g data-part="([^"]+)">(.*?)<\/g>/gs)) { if (parts && !parts.includes(m[1])) continue; for (const d of m[2].matchAll(/ d="([^"]+)"/g)) { const n = nums2(d[1]); for (let i = 0; i + 1 < n.length; i += 2) { x0 = Math.min(x0, n[i]); x1 = Math.max(x1, n[i]); y0 = Math.min(y0, n[i + 1]); y1 = Math.max(y1, n[i + 1]); } } }
  return { x0, x1, y0, y1, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 }; }
const drawLog = (opts) => { globalThis.__LEGLOG = []; const svg = drawResi({ x: 500, y: 900, H: 100, flip: -1, id: "m", ...opts }); const L = globalThis.__LEGLOG; globalThis.__LEGLOG = undefined; return { svg, L }; };
const hipX = (L) => (L[0].hip[0] + L[1].hip[0]) / 2;
// the stop: stand pose of the walk key vs the tq drawing at the same H and ground (per 100 H): pelvis x offset, head rise, boot match
const wS = drawLog({ view: "walk", pose: STAND }), tS = drawLog({ view: "tq", pose: { ground: true } });
const PELV = hipX(wS.L) - hipX(tS.L);                       // tq is drawn this far (per 100 H, screen px) to the right of the walk drawing's pelvis to line them up
const wFace = ext(wS.svg, ["face"]), tFace = ext(tS.svg, ["face"]), wB = ["bootN", "bootF"].map((n) => ext(wS.svg, [n])), tB = ["bootN", "bootF"].map((n) => ext(tS.svg, [n]));
const footGap = Math.max(...wB.map((a) => Math.min(...tB.map((b) => Math.hypot(a.cx - (b.cx + PELV), a.y1 - b.y1))))), headRise = wFace.cy - tFace.cy;
// path: start hidden behind the post (her left extent past POST at the first frame)
let PH0 = 0, NC = 0, LW = 0;
for (let it = 0; it < 3; it++) { const e = ext(drawLog({ view: "walk", pose: walkPose(PH0) }).svg); const left = (500 - e.x0) / 100 * R0.H;   // flip -1: she extends left of x by `left`
  R0.x = POST + left + 6; LW = R0.x - R1.x; const HLOG = (R1.H - R0.H) / Math.log(R1.H / R0.H); NC = LW / (3.5 * HLOG); PH0 = (((0.75 - NC) % 1) + 1) % 1; }
const hOfD = (D) => lerp(R0.H, R1.H, D), phOfD = (D) => PH0 + (LW / (3.5 * (R1.H - R0.H))) * Math.log(hOfD(D) / R0.H);
// D(t): fraction of the path; cruise speed 3.5 H / CADENCE px/s, then linear slow-down to 0 over DECEL (Tend solved so the path ends exactly)
const DT = 1 / 900;
function simulate(Tend, frames) { let D = 0, k = 0; const out = []; for (let t = 0; k < frames; t += DT) { while (k * (1 / FPS) <= t + 1e-9 && k < frames) { out.push(D); k++; } const rho = t < Tend - DECEL ? 1 : Math.max(0, (Tend - t) / DECEL); D = Math.min(1, D + (3.5 * hOfD(D) / CADENCE) / LW * rho * DT); } return out; }
let lo = 0.5, hi = 4; for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2, d = simulate(mid, Math.ceil(mid * FPS) + 1); (d[d.length - 1] < 0.9999 && simulate(mid, Math.ceil(mid * FPS) + 8).pop() < 0.9999 ? (lo = mid) : (hi = mid)); }
console.log('D end', simulate(hi, Math.ceil(hi * FPS) + 3).slice(-4).map((v) => v.toFixed(4)).join(' '));
const TEND = hi, KEND = Math.ceil(TEND * FPS), DTAB = simulate(TEND, KEND + 2), RW1 = RW0 + (KEND + HOLD) / FPS;   // tq from RW1
const rState = (t) => { const k = clamp(Math.round((t - RW0) * FPS), 0, KEND), D = DTAB[Math.min(k, DTAB.length - 1)] ?? 1, H = hOfD(D), tt = t - RW0;
  const rho = tt < TEND - DECEL ? 1 : clamp((TEND - tt) / DECEL), lam = tt >= TEND ? 0 : smooth(rho);
  return { D, x: R0.x - LW * D, y: lerp(R0.y, R1.y, D), H, phase: phOfD(D), lam }; };
const resiHead = (t) => { const r = rState(t); return [r.x, r.y - 4.2 * r.H]; };
console.log(`Resi H ${R0.H.toFixed(0)} -> ${R1.H.toFixed(0)} (0.86 x Mama's ${MH.toFixed(0)} at the same depth), start x ${R0.x.toFixed(0)} (hidden behind the post), end x ${R1.x}; walk ${RW0}-${(RW0 + TEND).toFixed(2)} s (${NC.toFixed(2)} cycles, last ${DECEL} s slowing), stand held ${HOLD} frames, tq from ${RW1.toFixed(2)} s`);
console.log(`cut: pelvis offset ${PELV.toFixed(1)} px/100H, head rises ${headRise.toFixed(1)} px/100H (face ${wFace.cy.toFixed(0)} -> ${tFace.cy.toFixed(0)}), boot gap ${footGap.toFixed(1)} px/100H, face height ${(wFace.y1 - wFace.y0).toFixed(0)} vs ${(tFace.y1 - tFace.y0).toFixed(0)}`);
const walkPoseAt = (r) => { const w = walkPose(r.phase), p = { ...w }; for (const k of Object.keys(STAND)) if (typeof STAND[k] === "number" && typeof w[k] === "number") p[k] = STAND[k] + r.lam * (w[k] - STAND[k]); p.under = r.lam > 0.5 ? w.under : []; return p; };

const MEYE = [385, 630], TALK0 = 4.9, RBLINK = 5.6;   // Mama's eye (frame px), when she talks, when Resi blinks

// ---- one frame as markup: the set (back, mid), the figures in the actor plane, the set's front and light
function frame(t) {
  const k = ease((t - OPEN0) / (OPEN1 - OPEN0)), u = ease(t / DUR), cam = { z: 1 + 0.08 * u, x: 40 * u, y: 0 };   // pan <= 540 (z - 1) so no frame edge shows
  const S = cabinSet({ t, cam, door: k });
  // Mama: head down a little from the sit drawing's ceiling gaze; from 2.0 s she looks toward the door, then follows Resi (head angle = a function of where Resi's head is)
  const rs = rState(t), hp = resiHead(Math.max(t, RW0));
  const theta = Math.atan2(hp[1] - MEYE[1], hp[0] - MEYE[0]) * 180 / Math.PI;      // degrees below the horizontal
  const gaze = -clamp(4 + 0.35 * theta, 4, 15), head = lerp(-4, gaze, ease((t - 2.0) / 0.8));
  const blink = bump(t, 0.8, 0.1) + bump(t, 1.6, 0.1);
  const talk = clamp((t - TALK0) / 0.15) * clamp((TALK0 + 1.1 - t) / 0.15), mouth = talk * (0.3 + 0.3 * Math.sin(2 * Math.PI * 4.2 * (t - TALK0)));
  const mama = noStool(drawMama({ view: "sit", x: MX, y: FLOOR_M, H: MH, pose: { ground: true, head, blink: clamp(blink), mouth: clamp(mouth) }, id: "mama" }));
  const mShadow = `<ellipse cx="${f1(MX + (boots.x0 + boots.x1) / 200 * MH)}" cy="${FLOOR_M - 4}" rx="${f1(MH * 1.5)}" ry="${f1(MH * 0.2)}" fill="url(#shad)"/>`;
  // Resi: walk drawing (slowing to the stand pose) until RW1, then the tq drawing on the same ground point and H; opaque from her first frame (hidden by the post clip)
  const tqNow = t >= RW1, rx = rs.x, ry = rs.y, rH = rs.H;
  const resi = tqNow ? drawResi({ view: "tq", x: rx + PELV * rH / 100, y: ry, H: rH, flip: -1, pose: { ground: true, blink: clamp(bump(t, RBLINK, 0.1)) }, id: "rt" })
    : drawResi({ view: "walk", x: rx, y: ry, H: rH, flip: -1, pose: walkPoseAt(rs), id: "rw" });
  const rShadow = `<ellipse cx="${f1(rx - 0.2 * rH)}" cy="${f1(ry - 2)}" rx="${f1(rH * (tqNow || rs.lam === 0 ? 0.95 : 0.95 + 0.55 * rs.lam))}" ry="${f1(rH * 0.2)}" fill="url(#shad)"/>`;
  const resiG = t < RW0 ? "" : `<g clip-path="url(#postclip)" style="filter:${figureFilter(rx, ry, t, k)}">${rShadow}${resi}</g>`;
  const mamaG = `<g style="filter:${figureFilter(MX, FLOOR_M, t, k)}">${mShadow}${mama}</g>`;
  const actors = `<g transform="${camXform(cam, 1)}"><clipPath id="postclip"><rect x="0" y="0" width="${f1(POST)}" height="${H}"/></clipPath>${mamaG}${resiG}</g>`;
  const m = camMatrix(cam, 1);
  return { svg: S.back + S.mid + actors + S.front + S.light, at: [m[0] * rx + m[4], m[0] * ry + m[5], rH * m[0]], flags: {} };
}

// ---- run
const from = +arg("from", 0), to = +arg("to", N - 1);
if (from === 0 && to === N - 1) rmSync(TMP, { recursive: true, force: true }); mkdirSync(TMP, { recursive: true }); mkdirSync(DIR, { recursive: true });
// the page keeps one svg; every layer PNG is decoded up front so no frame is shot before an image is ready
const SETD = "/mnt/project-files/base-folklore/sets/cabin", PRE = ["sky", "wall", "mid", ...Array.from({ length: 41 }, (_, i) => `door-${String(i).padStart(2, "0")}`)];
const HTML = `<!doctype html><body style="margin:0;background:#000"><svg id="s" xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><g id="root"></g></svg>
<script>const pre = ${JSON.stringify(PRE)}.map((n) => { const i = new Image(); i.src = "file://${SETD}/" + n + ".png"; return i.decode(); }); window.ready = Promise.all(pre);
window.setFrame = async (svg) => { await window.ready; document.getElementById("root").innerHTML = svg; await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); };</script></body>`;
writeFileSync(TMP + "/p.html", HTML);
const browser = await chromium.launch({ args: ["--allow-file-access-from-files", "--force-color-profile=srgb"] });
const page = await browser.newPage({ viewport: { width: W, height: H } });
await page.goto("file://" + TMP + "/p.html");
const sheetIdx = new Set(Array.from({ length: 12 }, (_, i) => Math.round((i + 0.5) * N / 12))), walkIdx = new Map(), stopIdx = new Map();
for (let f = Math.round(RW0 * FPS); f <= Math.round((RW0 + TEND + 0.1) * FPS); f += 2) walkIdx.set(f, walkIdx.size);          // walk, 15 fps
for (let f = Math.round((RW1 - 0.7) * FPS); f <= Math.round((RW1 + 0.7) * FPS); f += 2) stopIdx.set(f, stopIdx.size);   // the stop, 15 fps
const full = from === 0 && to === N - 1, out = `${DIR}/cabin-test-${TAG}`;
const ff = full ? spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "png", "-i", "-", "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p", "-movflags", "+faststart", `${out}.mp4`], { stdio: ["pipe", "inherit", "inherit"] }) : null;
const t0 = Date.now(); let ns = 0; const wc = [], pc = [];
for (let i = from; i <= to; i++) {
  const { svg, at } = frame(i / FPS);
  await page.evaluate((v) => window.setFrame(v), svg);
  const png = await page.screenshot({ type: "png" });
  if (ff && !ff.stdin.write(png)) await new Promise((r) => ff.stdin.once("drain", r));
  if (sheetIdx.has(i)) writeFileSync(`${TMP}/s-${[...sheetIdx].indexOf(i)}.png`, png);
  if (walkIdx.has(i)) { writeFileSync(`${TMP}/w-${walkIdx.get(i)}.png`, png); wc[walkIdx.get(i)] = at; }
  if (stopIdx.has(i)) { writeFileSync(`${TMP}/p-${stopIdx.get(i)}.png`, png); pc[stopIdx.get(i)] = at; }
  if (!full) writeFileSync(`${TMP}/f-${i}.png`, png);
  ns++; if (i % 30 === 0) console.log("frame", i, ((Date.now() - t0) / ns / 1000).toFixed(2), "s/frame");
}
await browser.close(); writeFileSync(TMP + "/w.json", JSON.stringify(wc)); writeFileSync(TMP + "/p.json", JSON.stringify(pc));
if (ff) { ff.stdin.end(); await new Promise((r) => ff.on("close", r)); }
if (full) execFileSync("python3", ["-I", new URL("./sheet.py", import.meta.url).pathname, TMP, `${out}-sheet.png`, `${out}-walk.png`, `${out}-stop.png`]);
console.log("done", ((Date.now() - t0) / ns / 1000).toFixed(2), "s/frame", full ? out + ".mp4" : TMP);
