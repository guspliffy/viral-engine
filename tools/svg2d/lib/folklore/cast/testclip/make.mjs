// Folklore cabin test clip: the new traced cast (Mama, Resi) moving in a real room (Codex night-room plate). 9 s, 1080x1920, 30 fps, silent.
//   node tools/svg2d/lib/folklore/cast/testclip/make.mjs [--from f --to f] [--tag v1]
//   needs /mnt/project-files/base-folklore/testclip/cabin-night-room-2160x3840.png (prep-plate.sh); writes cabin-test-<tag>.mp4, -sheet.png, -walk.png there
// Every frame is a pure function of t. Layers: plate | fire tongues | doorway of cold night | cold floor light | Mama | Resi + door panel
// (Resi stays behind the panel until she is past it) | warm fire + cold door light (screen) | vignette. The whole composition is pushed 1.00 -> 1.08.
// Plate coordinates (941x1672) are measured on the plate; frame = plate * (1080/941, 1920/1672).
import { createRequire } from "node:module";
import { spawn, execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync, rmSync } from "node:fs";
import { drawMama } from "../mama.mjs";
import { drawResi, walkPose } from "../resi.mjs";
const require = createRequire("/home/user/viral-engine/x.js");
const { chromium } = require("playwright");
const arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i > 0 ? process.argv[i + 1] : d; };
const TAG = arg("tag", "v1"), DIR = "/mnt/project-files/base-folklore/testclip", TMP = "/tmp/cabin-test-" + TAG;
const FPS = 30, DUR = 9, N = FPS * DUR, W = 1080, H = 1920, SX = W / 941, SY = H / 1672;
const f1 = (v) => Math.round(v * 10) / 10;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const ease = (u) => { u = clamp(u); return 0.5 - 0.5 * Math.cos(Math.PI * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const bump = (t, c, w) => clamp(1 - Math.abs(t - c) / w);   // triangle 0..1..0

// ---- the door (plate px): panel quad, hinge on the left (far) edge
const DQ = { TL: [784, 408], TR: [923, 328], BR: [923, 986], BL: [783, 921] };
const OPEN0 = 1.6, OPEN1 = 2.4, WOPEN = 0.16;           // door swing; panel width when open (fraction of closed)

// ---- Mama: the room's stool, her own stool part removed
const FLOOR_M = 1139, SEAT_Y = 947, STOOL_X = 312;       // frame px: floor under the stool legs, top face of the room stool, its centre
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

// ---- Resi: path from the doorway to the rug, H grows with floor y (linear), phase driven by the ground covered so the feet do not slide
const R0 = { x: 1048, y: 1112, H: 80 }, R1 = { x: 700, y: 1392, H: 120 };
const RW0 = 2.2, RW1 = 6.1, RFADE = 0.2;                  // walk from RW0 to RW1 (arrives), tq fades in over RFADE
const hOf = (s) => lerp(R0.H, R1.H, s);
// one cycle = 3.5 H of ground; with H linear in s the phase is ln(H/H0)/ln(H1/H0) * (L / (3.5 * Hlog)); L chosen so the walk ends exactly on a whole cycle
const HLOG = (R1.H - R0.H) / Math.log(R1.H / R0.H), LWALK = 3.5 * HLOG;
R0.x = R1.x + LWALK;
const sOf = (t) => { const u = clamp((t - RW0) / (RW1 - RW0)); return 0.4 * u + 0.6 * smooth(u); };
const phaseOf = (s) => Math.log(hOf(s) / R0.H) / Math.log(R1.H / R0.H);

// ---- fire
const FIRE = { x: 85 * SX, y: 790 * SY };
const flicker = (t) => 0.62 + 0.1 * Math.sin(2 * Math.PI * 1.7 * t) + 0.07 * Math.sin(2 * Math.PI * 4.3 * t + 1.3) + 0.05 * Math.sin(2 * Math.PI * 9.1 * t + 0.4);
function tongues(t) {   // plate px; flat cel flame tips over the painted fire (same orange as the plate's flame, tips and edges wobble)
  const T = [[48, 778, 15, 40, 2.1, 0.3], [87, 742, 17, 62, 2.9, 1.9], [114, 772, 15, 40, 3.5, 4.0], [96, 752, 8, 36, 4.3, 2.5]];
  return T.map(([bx, by, w, h, fr, ph]) => {
    const sw = Math.sin(2 * Math.PI * fr * t + ph), hh = h * (1 + 0.14 * Math.sin(2 * Math.PI * (fr * 1.7) * t + ph * 2)), tipx = bx + 6 * sw, tipy = by - hh, mx = lerp(bx, tipx, 0.5) + 3 * Math.sin(2 * Math.PI * fr * 2 * t + ph);
    return `<path d="M${f1(bx - w / 2)},${by} C${f1(bx - w / 2)},${f1(by - hh * 0.5)} ${f1(mx - w * 0.3)},${f1(by - hh * 0.7)} ${f1(tipx)},${f1(tipy)} C${f1(mx + w * 0.3)},${f1(by - hh * 0.6)} ${f1(bx + w / 2)},${f1(by - hh * 0.45)} ${f1(bx + w / 2)},${by}Z" fill="#fe8c1e"/>`;
  }).join("");
}

// ---- doorway (plate px): cold night seen through the open door, clipped to the door quad
const q = (p) => p.join(",");
const DQPTS = [DQ.TL, DQ.TR, DQ.BR, DQ.BL].map(q).join(" ");
function pine(cx, base, h, w, col) { let s = ""; const tiers = 4; for (let i = 0; i < tiers; i++) { const y1 = base - h * (i / tiers) * 0.8, y0 = base - h * ((i + 1) / tiers) * (i === tiers - 1 ? 1.25 : 1) , ww = w * (1 - i * 0.2) / 2; s += `<path d="M${cx - ww},${y1} L${cx},${y0 - h * 0.08} L${cx + ww},${y1} Z" fill="${col}"/>`; } return s + `<rect x="${cx - 3}" y="${base - 8}" width="6" height="16" fill="${col}"/>`; }
const DOORWAY = `<g clip-path="url(#dq)"><rect x="770" y="320" width="170" height="680" fill="url(#sky)"/>
 ${[[812, 430], [900, 395], [868, 470], [836, 512], [905, 560]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 2 ? 1.4 : 1.9}" fill="#c3d0ff" opacity="0.8"/>`).join("")}
 <path d="M770,755 C810,742 850,752 895,735 C915,730 930,733 940,736 L940,1000 L770,1000Z" fill="#324468"/>
 <path d="M770,762 C810,749 850,759 895,742 C915,737 930,740 940,743 L940,752 C920,746 905,744 892,749 C850,766 810,757 770,770Z" fill="#6f86b4" opacity="0.8"/>
 ${pine(846, 770, 330, 74, "#0d1427")}${pine(808, 772, 220, 56, "#101830")}${pine(908, 768, 420, 90, "#0b1122")}
 <path d="M770,860 C820,838 870,850 940,830 L940,1000 L770,1000Z" fill="#3d5078" opacity="0.7"/>
 <rect x="770" y="320" width="170" height="680" fill="#0b1226" opacity="0.18"/></g>`;
const SPILL = `<polygon points="781,921 923,986 700,1175 300,1060 420,935" fill="url(#spillg)" filter="url(#blur14)"/>`;

// ---- page
const DEFS = `<defs>
<clipPath id="dq"><polygon points="${DQPTS}"/></clipPath>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#141c36"/><stop offset="0.6" stop-color="#1b2540"/><stop offset="1" stop-color="#26355c"/></linearGradient>
<linearGradient id="spillg" gradientUnits="userSpaceOnUse" x1="880" y1="950" x2="340" y2="1080"><stop offset="0" stop-color="#6d96ec" stop-opacity="0.8"/><stop offset="1" stop-color="#4a6fd0" stop-opacity="0"/></linearGradient>
<filter id="blur14" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="14"/></filter>
<radialGradient id="shad"><stop offset="0" stop-color="#240a02" stop-opacity="0.8"/><stop offset="0.6" stop-color="#240a02" stop-opacity="0.45"/><stop offset="1" stop-color="#2a0e04" stop-opacity="0"/></radialGradient>
<radialGradient id="fireg" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ffa23a" stop-opacity="1"/><stop offset="0.35" stop-color="#ff8a2a" stop-opacity="0.55"/><stop offset="1" stop-color="#ff7a20" stop-opacity="0"/></radialGradient>
<radialGradient id="coldg" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#78a0ff" stop-opacity="0.9"/><stop offset="0.5" stop-color="#4f7ae0" stop-opacity="0.35"/><stop offset="1" stop-color="#3a60c0" stop-opacity="0"/></radialGradient>
<radialGradient id="vig" cx="0.5" cy="0.5" r="0.75"><stop offset="0.55" stop-color="#0a0300" stop-opacity="0"/><stop offset="1" stop-color="#0a0300" stop-opacity="0.6"/></radialGradient>
</defs>`;
const HTML = `<!doctype html><body style="margin:0;background:#000"><svg id="s" xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${DEFS}
<g id="cam"><image id="plate" href="file://${DIR}/cabin-night-room-2160x3840.png" width="${W}" height="${H}"/><g id="dyn"></g></g><g id="fx"></g></svg>
<script>
const img = new Image(); img.src = "file://${DIR}/cabin-night-room-2160x3840.png"; window.ready = img.decode();
// door panel: columns of the plate's door, squeezed toward the hinge (left edge) with the top / bottom edges following their lines; 2x frame px
const DQ = ${JSON.stringify(DQ)}, SX = ${SX}, SY = ${SY}, K = 2;
window.doorURL = (w, dark) => {
  const [tlx, tly] = DQ.TL, [trx, try_] = DQ.TR, [blx, bly] = DQ.BL, [brx, bry] = DQ.BR;
  const x0 = Math.floor(Math.min(tlx, blx) * SX * K) - 2, x1 = Math.ceil(trx * SX * K) + 2, y0 = Math.floor(try_ * SY * K) - 2, y1 = Math.ceil(bry * SY * K) + 2;
  const c = document.createElement("canvas"); c.width = x1 - x0; c.height = y1 - y0; const g = c.getContext("2d"); g.imageSmoothingQuality = "high";
  const top = (u) => [tlx + (trx - tlx) * u, tly + (try_ - tly) * u], bot = (u) => [blx + (brx - blx) * u, bly + (bry - bly) * u];
  const Wc = (trx - tlx) * SX * K, n = Math.ceil(Wc * w), X0 = tlx * SX * K, sw = 1 / w;   // dest column i = closed-quad column i / w (squeezed toward the hinge)
  for (let i = 0; i < n; i++) {
    const cc = (i + 0.5) / Wc, u = cc / w, a = top(cc), b = bot(cc), sa = top(u), sb = bot(u);
    g.drawImage(img, X0 + (i + 0.5) / w - sw / 2, sa[1] * SY * K, sw, (sb[1] - sa[1]) * SY * K, X0 + i - x0, a[1] * SY * K - y0, 1.02, (b[1] - a[1]) * SY * K);
  }
  g.globalCompositeOperation = "source-atop"; g.fillStyle = "rgba(14,16,40," + dark + ")"; g.fillRect(0, 0, c.width, c.height);
  return { url: c.toDataURL(), x: x0 / K, y: y0 / K, w: c.width / K, h: c.height / K };
};
window.setFrame = async (m, w, dark) => { await window.ready; document.getElementById("dyn").innerHTML = m.dyn; document.getElementById("fx").innerHTML = m.fx; document.getElementById("cam").setAttribute("transform", m.cam);
  const el = document.getElementById("doorimg"); if (el) { const d = window.doorURL(w, dark); el.setAttribute("href", d.url); el.setAttribute("x", d.x); el.setAttribute("y", d.y); el.setAttribute("width", d.w); el.setAttribute("height", d.h); } };
</script></body>`;

// ---- one frame as markup
function frame(t) {
  const k = ease((t - OPEN0) / (OPEN1 - OPEN0)), w = 1 - (1 - WOPEN) * k, dark = 0.1 + 0.34 * k;
  const z = 1 + 0.08 * ease(t / DUR), cam = `translate(540 960) scale(${f1(z * 1000) / 1000}) translate(-540 -960)`;
  const I = flicker(t);
  // Mama
  const turn = ease((t - 1.6) / 0.8), back = ease((t - 6.2) / 0.6);
  const head = 6 * turn - 10 * back, blink = bump(t, 0.8, 0.1) + 0.9 * bump(t, 2.9, 0.1);
  const talk = clamp((t - 6.45) / 0.15) * clamp((7.55 - t) / 0.15), mouth = talk * (0.3 + 0.3 * Math.sin(2 * Math.PI * 4.2 * (t - 6.45)));
  const mama = noStool(drawMama({ view: "sit", x: MX, y: FLOOR_M, H: MH, pose: { ground: true, head, blink: clamp(blink), mouth: clamp(mouth) }, id: "mama" }));
  const mShadow = `<ellipse cx="${f1(MX + (boots.x0 + boots.x1) / 200 * MH)}" cy="${FLOOR_M - 4}" rx="${f1(MH * 1.5)}" ry="${f1(MH * 0.2)}" fill="url(#shad)"/>`;
  // Resi
  const walking = t < RW1 + RFADE;
  const s = sOf(Math.min(t, RW1)), rx = lerp(R0.x, R1.x, s), ry = lerp(R0.y, R1.y, s), rH = hOf(s);
  const warm = clamp(1 - (rx - 300) / 800), tint = `filter:sepia(${f1(0.05 + 0.15 * warm * I / 0.62)}) saturate(1.04) brightness(${f1(100 - 6 + 4 * warm) / 100})`;
  const open = k;
  let resi = "";
  const fade = t < RW1 ? 0 : clamp((t - RW1) / RFADE);
  if (walking) resi += `<g opacity="${f1(1 - fade)}">${drawResi({ view: "walk", x: rx, y: ry, H: rH, flip: -1, pose: walkPose(phaseOf(s)), id: "rw" })}</g>`;
  if (fade > 0) { const blinkR = bump(t, 7.55, 0.1);
    resi += `<g opacity="${f1(fade)}">${drawResi({ view: "tq", x: rx, y: ry, H: rH, flip: -1, pose: { ground: true, blink: clamp(blinkR) }, id: "rt" })}</g>`; }
  const rShadow = `<ellipse cx="${f1(rx - 0.2 * rH)}" cy="${f1(ry - 2)}" rx="${f1(rH * (walking && fade < 1 ? 1.5 : 0.95))}" ry="${f1(rH * 0.2)}" fill="url(#shad)"/>`;
  const resiG = t < RW0 ? "" : `<g clip-path="url(#postclip)" style="${tint}">${rShadow}${resi}</g>`;
  const mamaG = `<g style="filter:sepia(${f1(0.18 * I / 0.62)}) saturate(1.05) brightness(0.97)">${mShadow}${mama}</g>`;
  const panel = `<image id="doorimg" x="0" y="0" width="1" height="1"/>`;
  const resiRight = rx + 1.35 * rH, behind = resiRight > DQ.TL[0] * SX - 4;     // her right edge still over the door: the panel stays in front
  const P = `<g transform="scale(${SX} ${SY})">`;
  const dyn = `<clipPath id="postclip"><rect x="0" y="0" width="${f1(DQ.TR[0] * SX + 3)}" height="${H}"/></clipPath>
  ${P}${tongues(t)}</g>
  ${open > 0 ? `${P}${DOORWAY}<g opacity="${f1(open)}" style="mix-blend-mode:screen">${SPILL}</g></g>` : ""}
  ${mamaG}${behind ? resiG + panel : panel + resiG}
  <ellipse cx="${f1(FIRE.x)}" cy="${f1(FIRE.y)}" rx="620" ry="760" fill="url(#fireg)" opacity="${f1(0.3 * I / 0.62 * 100) / 100}" style="mix-blend-mode:screen"/>
  <ellipse cx="300" cy="900" rx="230" ry="330" fill="url(#fireg)" opacity="${f1(0.22 * I / 0.62 * 100) / 100}" style="mix-blend-mode:screen"/>
  <ellipse cx="${f1(1000)}" cy="1060" rx="430" ry="520" fill="url(#coldg)" opacity="${f1(0.3 * open * 100) / 100}" style="mix-blend-mode:screen"/>`;
  const fx = `<rect width="${W}" height="${H}" fill="url(#vig)"/>`;
  return { m: { dyn, fx, cam }, w, dark, at: [540 + (rx - 540) * z, 960 + (ry - 960) * z, rH * z] };
}

// ---- run
const from = +arg("from", 0), to = +arg("to", N - 1);
if (from === 0 && to === N - 1) rmSync(TMP, { recursive: true, force: true }); mkdirSync(TMP, { recursive: true }); mkdirSync(DIR, { recursive: true });
writeFileSync(TMP + "/p.html", HTML);
const browser = await chromium.launch({ args: ["--allow-file-access-from-files", "--force-color-profile=srgb"] });
const page = await browser.newPage({ viewport: { width: W, height: H } });
await page.goto("file://" + TMP + "/p.html");
const sheetIdx = new Set(Array.from({ length: 12 }, (_, i) => Math.round((i + 0.5) * N / 12))), walkIdx = new Map();
for (let t = RW0; t < RW1 + 0.2 + 1e-6; t += 0.1) walkIdx.set(Math.round(t * FPS), walkIdx.size);
const full = from === 0 && to === N - 1, out = `${DIR}/cabin-test-${TAG}`;
const ff = full ? spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "png", "-i", "-", "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p", "-movflags", "+faststart", `${out}.mp4`], { stdio: ["pipe", "inherit", "inherit"] }) : null;
const t0 = Date.now(); let ns = 0; const wc = [];
for (let i = from; i <= to; i++) {
  const { m, w, dark, at } = frame(i / FPS);
  await page.evaluate(([m, w, d]) => window.setFrame(m, w, d), [m, w, dark]);
  const png = await page.screenshot({ type: "png" });
  if (ff && !ff.stdin.write(png)) await new Promise((r) => ff.stdin.once("drain", r));
  if (sheetIdx.has(i)) writeFileSync(`${TMP}/s-${[...sheetIdx].indexOf(i)}.png`, png);
  if (walkIdx.has(i)) { writeFileSync(`${TMP}/w-${walkIdx.get(i)}.png`, png); wc[walkIdx.get(i)] = at; }
  if (!full) writeFileSync(`${TMP}/f-${i}.png`, png);
  ns++; if (i % 30 === 0) console.log("frame", i, ((Date.now() - t0) / ns / 1000).toFixed(2), "s/frame");
}
await browser.close(); writeFileSync(TMP + "/w.json", JSON.stringify(wc));
if (ff) { ff.stdin.end(); await new Promise((r) => ff.on("close", r)); }
if (full) execFileSync("python3", ["-I", new URL("./sheet.py", import.meta.url).pathname, TMP, `${out}-sheet.png`, `${out}-walk.png`]);
console.log("done", ((Date.now() - t0) / ns / 1000).toFixed(2), "s/frame", full ? out + ".mp4" : TMP);
