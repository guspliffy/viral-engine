// Folklore cabin test clip: the new traced cast (Mama, Resi) moving in a real room (Codex night-room plate). 8 s, 1080x1920, 30 fps, silent.
//   node tools/svg2d/lib/folklore/cast/testclip/make.mjs [--from f --to f] [--tag v3]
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
const TAG = arg("tag", "v3"), DIR = "/mnt/project-files/base-folklore/testclip", TMP = "/tmp/cabin-test-" + TAG;
const FPS = 30, DUR = 8, N = FPS * DUR, W = 1080, H = 1920, SX = W / 941, SY = H / 1672;
const f1 = (v) => Math.round(v * 10) / 10;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const ease = (u) => { u = clamp(u); return 0.5 - 0.5 * Math.cos(Math.PI * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const bump = (t, c, w) => clamp(1 - Math.abs(t - c) / w);   // triangle 0..1..0

// ---- the door (plate px): panel quad, hinge on the RIGHT edge (wall / corner side; the ring handle is on the left)
const DQ = { TL: [784, 408], TR: [923, 328], BR: [923, 986], BL: [783, 921] };
const OPEN0 = 2.2, OPEN1 = 3.0, WOPEN = 0.16;           // door swing; panel width when open (fraction of closed)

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

// ---- Resi. H = head height in every view, so her H is 0.86 x Mama's H at the same floor depth (4.8 vs 5.5 heads -> about 0.75 of Mama's standing height);
// both grow linearly with floor y from the horizon YH (frame px). She steps in from behind the door post (clipped there, so no pop-in), walks the cruise
// cadence (CADENCE s per cycle, speed grows with H, phase = ground covered / 3.5 H so the feet stay planted), then slows over DECEL s: the lift and swing of
// walkPose are eased to the standing pose of the walk key (passing phase), held HOLD frames, then the tq drawing is cut in on the same ground point.
const YH = 553, hAt = (y) => 0.86 * MH * (y - YH) / (FLOOR_M - YH);
const R0 = { x: 0, y: 1112, H: hAt(1112) }, R1 = { x: 700, y: 1400, H: hAt(1400) };
const CADENCE = 1.05, DECEL = 0.35, HOLD = 4, RW0 = 2.8, POST = DQ.TR[0] * SX + 3;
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

// ---- fire
const FIRE = { x: 85 * SX, y: 790 * SY };
const flicker = (t) => 0.62 + 0.1 * Math.sin(2 * Math.PI * 1.7 * t) + 0.07 * Math.sin(2 * Math.PI * 4.3 * t + 1.3) + 0.05 * Math.sin(2 * Math.PI * 9.1 * t + 0.4);
function tongues(t) {   // plate px; three nested teardrop flames (deep orange, orange, pale yellow core) rocking over the painted fire; round bodies, soft tips
  const drop = (bx, by, w, h, tipx, k) => { const hh = h * k, ww = w * k, tx = lerp(bx, tipx, k), ty = by - hh;
    return `M${f1(bx - ww / 2)},${f1(by - ww * 0.3)} C${f1(bx - ww * 0.62)},${f1(by - hh * 0.4)} ${f1(tx - ww * 0.28)},${f1(by - hh * 0.72)} ${f1(tx)},${f1(ty)} C${f1(tx + ww * 0.3)},${f1(by - hh * 0.68)} ${f1(bx + ww * 0.62)},${f1(by - hh * 0.38)} ${f1(bx + ww / 2)},${f1(by - ww * 0.3)} C${f1(bx + ww * 0.45)},${f1(by + ww * 0.1)} ${f1(bx - ww * 0.45)},${f1(by + ww * 0.1)} ${f1(bx - ww / 2)},${f1(by - ww * 0.3)}Z`; };
  const T = [[83, 818, 86, 100, 1.5, 0.2], [58, 816, 36, 66, 2.3, 1.9], [111, 816, 34, 62, 2.9, 4.0], [84, 818, 50, 128, 1.9, 3.1]];
  return T.map(([bx, by, w, h, fr, ph]) => {
    const sw = Math.sin(2 * Math.PI * fr * t + ph), hh = h * (1 + 0.07 * Math.sin(2 * Math.PI * fr * 1.7 * t + ph * 2)), ww = w * (1 + 0.04 * Math.sin(2 * Math.PI * fr * 1.3 * t + ph)), tip = bx + 4.5 * sw;
    return [["#ee7418", 1], ["#fe9422", 0.74], ["#ffd24c", 0.45]].map(([c, k]) => `<path d="${drop(bx, by, ww, hh, tip, k)}" fill="${c}"/>`).join("");
  }).join("");
}

// ---- doorway (plate px): cold night seen through the open door, clipped to the door quad
const q = (p) => p.join(",");
const DQPTS = [DQ.TL, DQ.TR, DQ.BR, DQ.BL].map(q).join(" ");
// pines: layered scalloped tiers (drooping boughs), a lighter snow line along the upper edge of each bough, three depth layers + a faint ground haze
function pine(cx, base, h, w, col, snow) { let s = ""; const n = 6;
  for (let i = 0; i < n; i++) { const yb = base - h * i / n * 0.86, yt = yb - h * 0.34, ww = w * (1 - i / n * 0.72) / 2, dr = h * 0.03;
    s += `<path d="M${cx},${f1(yt)} Q${f1(cx + ww * 0.3)},${f1(yb - (yb - yt) * 0.5)} ${f1(cx + ww)},${f1(yb)} Q${f1(cx + ww * 0.5)},${f1(yb + dr)} ${cx},${f1(yb - dr * 0.4)} Q${f1(cx - ww * 0.5)},${f1(yb + dr)} ${f1(cx - ww)},${f1(yb)} Q${f1(cx - ww * 0.3)},${f1(yb - (yb - yt) * 0.5)} ${cx},${f1(yt)}Z" fill="${col}"/>`;
    s += `<path d="M${f1(cx + ww * 0.22)},${f1(yt + (yb - yt) * 0.4)} Q${f1(cx + ww * 0.5)},${f1(yb - (yb - yt) * 0.35)} ${f1(cx + ww * 0.84)},${f1(yb - 3)}" fill="none" stroke="${snow}" stroke-width="1.7" stroke-linecap="round" opacity="0.7"/>`; }
  return s + `<rect x="${cx - 3.5}" y="${base - 4}" width="7" height="26" fill="${col}"/>`; }
const DOORWAY = `<g clip-path="url(#dq)"><rect x="770" y="320" width="170" height="680" fill="url(#sky)"/>
 <ellipse cx="860" cy="760" rx="120" ry="70" fill="#5f79b4" opacity="0.35" filter="url(#blur14)"/>
 ${[[800, 430], [838, 392], [868, 470], [820, 512], [885, 420], [905, 520], [850, 560]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 2 ? 1.3 : 1.8}" fill="#d5e0ff" opacity="0.85"/>`).join("")}
 ${pine(800, 765, 250, 70, "#2b4272", "#9fb4e0")}${pine(906, 770, 270, 76, "#2b4272", "#9fb4e0")}
 <path d="M770,770 C810,757 850,767 895,750 C915,745 930,748 940,751 L940,1000 L770,1000Z" fill="#41567f"/>
 <path d="M770,774 C810,761 850,771 895,754 C915,749 930,752 940,755 L940,764 C920,758 905,756 892,761 C850,778 810,769 770,782Z" fill="#9ab0d8" opacity="0.8"/>
 ${pine(836, 788, 380, 104, "#0b1530", "#a9bde6")}${pine(886, 798, 300, 88, "#070e22", "#a9bde6")}
 <rect x="770" y="740" width="170" height="70" fill="#8fa8d8" opacity="0.16" filter="url(#blur14)"/>
 <path d="M770,868 C820,846 870,858 940,838 L940,1000 L770,1000Z" fill="#4a608c" opacity="0.7"/>
 <rect x="770" y="320" width="170" height="680" fill="#0b1226" opacity="0.08"/></g>`;
const SPILL = `<polygon points="781,921 923,986 700,1175 300,1060 420,935" fill="url(#spillg)" filter="url(#blur14)"/>`;

// ---- page
const DEFS = `<defs>
<clipPath id="dq"><polygon points="${DQPTS}"/></clipPath>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22305c"/><stop offset="0.5" stop-color="#3a5084"/><stop offset="1" stop-color="#6580b8"/></linearGradient>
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
  const Wc = (trx - tlx) * SX * K, n = Math.ceil(Wc * w), XR = trx * SX * K, sw = 1 / w;   // hinge on the right: dest column i (from the right edge) = closed-quad column i / w
  for (let i = 0; i < n; i++) {
    const cc = (i + 0.5) / Wc, u = cc / w, a = top(1 - cc), b = bot(1 - cc), sa = top(1 - u), sb = bot(1 - u);
    g.drawImage(img, XR - (i + 0.5) / w - sw / 2, sa[1] * SY * K, sw, (sb[1] - sa[1]) * SY * K, XR - i - 1 - x0, a[1] * SY * K - y0, 1.02, (b[1] - a[1]) * SY * K);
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
  const warm = clamp(1 - (rx - 300) / 800), tint = `filter:sepia(${f1(0.05 + 0.15 * warm * I / 0.62)}) saturate(1.04) brightness(${f1(100 - 6 + 4 * warm) / 100})`;
  const open = k;
  const resi = tqNow ? drawResi({ view: "tq", x: rx + PELV * rH / 100, y: ry, H: rH, flip: -1, pose: { ground: true, blink: clamp(bump(t, RBLINK, 0.1)) }, id: "rt" })
    : drawResi({ view: "walk", x: rx, y: ry, H: rH, flip: -1, pose: walkPoseAt(rs), id: "rw" });
  const rShadow = `<ellipse cx="${f1(rx - 0.2 * rH)}" cy="${f1(ry - 2)}" rx="${f1(rH * (tqNow || rs.lam === 0 ? 0.95 : 0.95 + 0.55 * rs.lam))}" ry="${f1(rH * 0.2)}" fill="url(#shad)"/>`;
  const resiG = t < RW0 ? "" : `<g clip-path="url(#postclip)" style="${tint}">${rShadow}${resi}</g>`;
  const mamaG = `<g style="filter:sepia(${f1(0.18 * I / 0.62)}) saturate(1.05) brightness(0.97)">${mShadow}${mama}</g>`;
  const panel = `<image id="doorimg" x="0" y="0" width="1" height="1"/>`;
  const P = `<g transform="scale(${SX} ${SY})">`;
  const dyn = `<clipPath id="postclip"><rect x="0" y="0" width="${f1(POST)}" height="${H}"/></clipPath>
  ${P}${tongues(t)}</g>
  ${open > 0 ? `${P}${DOORWAY}<g opacity="${f1(open)}" style="mix-blend-mode:screen">${SPILL}</g></g>` : ""}
  ${mamaG}${panel}${resiG}
  <ellipse cx="${f1(FIRE.x)}" cy="${f1(FIRE.y)}" rx="620" ry="760" fill="url(#fireg)" opacity="${f1(0.3 * I / 0.62 * 100) / 100}" style="mix-blend-mode:screen"/>
  <ellipse cx="300" cy="900" rx="230" ry="330" fill="url(#fireg)" opacity="${f1(0.22 * I / 0.62 * 100) / 100}" style="mix-blend-mode:screen"/>
  <ellipse cx="${f1(1000)}" cy="1060" rx="430" ry="520" fill="url(#coldg)" opacity="${f1(0.3 * open * 100) / 100}" style="mix-blend-mode:screen"/>`;
  const fx = `<rect width="${W}" height="${H}" fill="url(#vig)"/>`;
  return { m: { dyn, fx, cam }, w, dark, at: [540 + (rx - 540) * z, 960 + (ry - 960) * z, rH * z], flags: {} };
}

// ---- run
const from = +arg("from", 0), to = +arg("to", N - 1);
if (from === 0 && to === N - 1) rmSync(TMP, { recursive: true, force: true }); mkdirSync(TMP, { recursive: true }); mkdirSync(DIR, { recursive: true });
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
  const { m, w, dark, at, flags } = frame(i / FPS);
  await page.evaluate(([m, w, d]) => window.setFrame(m, w, d), [m, w, dark]);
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
