// The Banshee, the creature: design sheets for banshee() / bansheeHead() / bansheeGlass() / bansheeHand() / bansheeDay() in
// tools/svg2d/lib/legend-banshee-people.mjs (spec storyboards/series/legend/banshee/DESIGN-PEOPLE.md section 1 + FABLE-CHECK.md sections F0 and C).
// Each cell sits next to the matching crop of Sol's painting (storyboards/series/legend/banshee/refs/banshee-ref-*.jpg). Labels live on the sheet only.
// One module; the env var BBSHEET picks the page:
//   BBSHEET=sheet   creature-sheet-v2: turnaround + the C5 silhouette check, face keys, hands BH1-BH9 + the snap + the shot hands (4, 18, 20, 21, 9, 15),
//                   the poses (shot 3 in its A5 frame, far, day lure, glide), frame 0 next to its painting
//   BBSHEET=frame0  frame0-full-v2: SET 2 (legend-banshee-sets.mjs room(frame0Cam(u))) + Nora in bed + the Banshee on the glass at F0's layout. A clip of
//                   2.5 s (stills at any t: the 6 % push, the corner creep before 0.4 s, the jaw from 0.4 s, one running tear)
//   BBSHEET=mask    her alone (black elsewhere) inside the clear pane, for the coverage count (C1 confirm), 2.5 s
//   BBSHEET=phone   creature-phone-v2: the must-read moments as 1080 x 1920 frames shown at 360 x 640
//   BBSHEET=check   one pose per second for headcheck / armcheck
// Make (repo root; stills are named <out>-<t>.png):
//   for m in sheet phone; do BBSHEET=$m node tools/svg2d/render.mjs tools/svg2d/scenes/banshee-creature-sheet.mjs out/banshee-creature/$m.mp4 --stills 0.5 --dir out/banshee-creature; done
//   BBSHEET=frame0 node tools/svg2d/render.mjs tools/svg2d/scenes/banshee-creature-sheet.mjs out/banshee-creature/frame0.mp4 --stills 0,0.0833,...,2.5 --dir out/banshee-creature
// Checks:  BBSHEET=check node tools/svg2d/headcheck.mjs tools/svg2d/scenes/banshee-creature-sheet.mjs --lib tools/svg2d/lib/legend-banshee-people.mjs
//          BBSHEET=check node tools/svg2d/armcheck.mjs tools/svg2d/scenes/banshee-creature-sheet.mjs --lib tools/svg2d/lib/legend-banshee-people.mjs
import { readFileSync } from "node:fs";
import * as B from "../lib/legend-banshee-people.mjs";
import * as BS from "../lib/legend-banshee-sets.mjs";
const MODE = process.env.BBSHEET || "sheet";
export const FPS = 30;
const INK = "#1a1328";
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const txt = (x, y, s, sz = 18, w = 400, fill = "#e8e4f2", anchor = "start") => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="Inter, DejaVu Sans, sans-serif" font-size="${sz}" font-weight="${w}" fill="${fill}">${esc(s)}</text>`;
const rect = (x, y, w, h, fill, extra = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
const box = (x, y, w, h, inner, vb) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${vb ?? `0 0 ${w} ${h}`}" overflow="hidden">${inner}</svg>`;
const REF = {}; const ref = (n) => REF[n] ??= "data:image/jpeg;base64," + readFileSync(new URL(`../../../storyboards/series/legend/banshee/refs/banshee-ref-${n}.jpg`, import.meta.url)).toString("base64");
const crop = (x, y, w, h, n, [cx, cy, cw, ch], label) => box(x, y, w, h, rect(0, 0, w, h, "#15111d") + `<svg x="0" y="0" width="${w}" height="${h - 30}" viewBox="${cx} ${cy} ${cw} ${ch}" preserveAspectRatio="xMidYMid meet"><image href="${ref(n)}" x="0" y="0" width="1024" height="1536"/></svg>` + txt(8, h - 9, `SOL ref ${n}: ${label}`, 15, 700, "#f2c48a"));
const cell = (x, y, w, h, bg, inner, a, b2) => box(x, y, w, h, rect(0, 0, w, h, bg) + inner + (a ? rect(0, h - (b2 ? 50 : 30), w, b2 ? 50 : 30, "#15111dcc") + txt(8, h - (b2 ? 30 : 9), a, 16, 700) : "") + (b2 ? txt(8, h - 9, b2, 13, 400, "#cfc8e4") : ""));
const head = (x, y, w, h, title) => rect(x, y, w, h, "#241c34") + txt(x + 14, y + h - 16, title, 26, 700);
const BG = { S: "#8d8b94", N: "#27336b", G: "#1c2550", D: "#c9cbc4", O: "#3a2a3c", X: "#1c2550" };
const SIL = `<filter id="bbSil"><feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"/></filter>`;

// ---------------------------------------------------------------- frame 0 (F0): SET 2 + Nora + the Banshee on the glass (the board will own this; here to judge the design)
// Her face sits where F0 puts it RELATIVE to the clear pane (F0: pane x 157-923, y 524-1289; face centre (505, 830) = 45.4 % across, 40 % down; 17 px/cm
// at a 766 px pane), so she follows whatever window the sets library draws and the push-in.
function f0Pane(w) { const G = w.glass; return { x0: Math.min(...G.map((p) => p.x)), x1: Math.max(...G.map((p) => p.x)), y0: Math.min(...G.map((p) => p.y)), y1: Math.max(...G.map((p) => p.y)) }; }
function f0Her(t, w, o = {}) {
  const pane = f0Pane(w), sc = (pane.x1 - pane.x0) / 766, ease = B.ease, u = clamp((t - 0.4) / 1.8);
  const wail = o.wail ?? 0.5 * ease(u), fog = o.fog ?? 0.7 * ease(u), spread = o.hairSpread ?? 0.55 + 0.2 * ease(clamp(t / 0.4));
  return B.bansheeGlass({ x: pane.x0 + 0.4543 * (pane.x1 - pane.x0), y: pane.y0 + 0.4 * (pane.y1 - pane.y0), k: 17 * sc, pane, sillY: w.sillTop ?? pane.y1 - 60 * sc, t, wail, press: 1, fog, hairSpread: spread, headTilt: -12, lookY: -0.6, look: o.look ?? 0, tear: o.tear ?? [0.1 + 0.85 * clamp(t / 2.5), -1], glassLight: 1, light: "G", owner: o.owner ?? "frame0.her", ...o.her });
}
// S2: the moon-side cold key on her face (moon upper right): lit cheek ~#dfe6ff (screen), shadow cheek ~#8a90b8 (multiply); fades to nothing at the hair, so her face is the brightest, coldest area
function f0Key(w, id) {
  const z = w.zoom ?? 1, fx = w.face.x, fy = w.face.y + 20 * z, g = `bbF0K${id}`, tf = `translate(${fx.toFixed(1)} ${fy.toFixed(1)}) rotate(-12) scale(${z})`;
  return `<defs><radialGradient id="${g}s" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#e8f0ff" stop-opacity="${KEY.lit}"/><stop offset="0.7" stop-color="#c8ddff" stop-opacity="${KEY.lit * 0.85}"/><stop offset="1" stop-color="#dfe6ff" stop-opacity="0"/></radialGradient>`
    + `<radialGradient id="${g}m" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#8a90b8" stop-opacity="${KEY.shade}"/><stop offset="0.7" stop-color="#8a90b8" stop-opacity="${KEY.shade * 0.8}"/><stop offset="1" stop-color="#8a90b8" stop-opacity="0"/></radialGradient></defs>`
    + `<radialGradient id="${g}e"><stop offset="0" stop-color="#000"/><stop offset="0.6" stop-color="#000"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient><mask id="${g}k" maskUnits="userSpaceOnUse" x="-400" y="-400" width="800" height="800"><linearGradient id="${g}v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="0.58" stop-color="#fff"/><stop offset="0.68" stop-color="#000"/><stop offset="1" stop-color="#000"/></linearGradient><rect x="-400" y="-400" width="800" height="800" fill="url(#${g}v)"/><ellipse cx="-80" cy="-58" rx="75" ry="42" fill="url(#${g}e)"/><ellipse cx="84" cy="-59" rx="75" ry="42" fill="url(#${g}e)"/></mask>`
    + `<g transform="${tf}" mask="url(#${g}k)"><ellipse cx="85" cy="5" rx="120" ry="150" fill="url(#${g}s)" style="mix-blend-mode:screen"/><ellipse cx="92" cy="20" rx="80" ry="100" fill="url(#${g}s)" style="mix-blend-mode:screen"/><ellipse cx="-90" cy="0" rx="100" ry="140" fill="url(#${g}m)" style="mix-blend-mode:multiply"/></g>`;
}
const KEY = { lit: 0.85, shade: 0.9 };
function frame0(t, o = {}) {
  const cam = BS.frame0Cam(o.push === false ? 0 : clamp(t / 2.4)), p = BS.lightState("night-calm"), r = BS.room(cam, t, { ...p, fog: 0.1 }), w = r.window;
  const her = f0Her(t, w, o);
  const clip = `<clipPath id="bbF0Ap${o.id ?? ""}"><path d="${w.clip}"/></clipPath>`;
  const nr = r.slots.nora, nora = B.noraBed({ x: nr.x, y: nr.y, k: nr.s / 100, light: "W", expr: "N-frozen", exprState: 0, t });
  return r.outside + clip + `<g clip-path="url(#bbF0Ap${o.id ?? ""})">${her.svg}${f0Key(w, o.id ?? "")}</g>` + r.back + `<g style="filter:brightness(0.92)">${nora.svg}</g>` + r.front + r.light + BS.grade() + BS.vignette();
}
function mask(t) {   // her alone inside the clear pane on black (coverage = non-black px / pane px)
  const cam = BS.frame0Cam(0), p = BS.lightState("night-calm"), r = BS.room(cam, t, { ...p, fog: 0.1, shade: 0.5 }), w = r.window, pn = f0Pane(w);
  const her = f0Her(t, w, { owner: "mask" });
  return rect(0, 0, 1080, 1920, "#000000") + `<clipPath id="bbMk"><rect x="${pn.x0}" y="${pn.y0}" width="${pn.x1 - pn.x0}" height="${pn.y1 - pn.y0}"/></clipPath><g clip-path="url(#bbMk)">${her.svg}</g>` + `<!--pane ${pn.x0.toFixed(1)} ${pn.y0.toFixed(1)} ${pn.x1.toFixed(1)} ${pn.y1.toFixed(1)}-->`;
}

// ---------------------------------------------------------------- shot 3 (C6) in its A5 frame: 1080 x 1920, 4.3 px/cm, ground y 1560, the glass plane x 740; she faces screen-right,
// 20 deg behind profile (yaw 110, profile distances kept true), hem back x 439. The wall, the lit window and the thatch eave are sheet-only guides.
function shot3() {
  const k = 4.3, ox = 439, gy = 1560, X = (x) => ox + x * k, Y = (h) => gy - h * k;
  let g = rect(0, 0, 1080, 1920, "#27336b") + `<circle cx="210" cy="250" r="70" fill="#e6f2ff" opacity="0.9"/>` + rect(0, gy, 1080, 360, "#2a3468");
  // the cottage wall seen nearly edge-on (its face to the right of the glass plane), the lit window at her face, the thatch eave above her hand
  g += `<path d="M${X(70.5)},${Y(0)} L1080,${Y(0) + 30} L1080,${Y(212)} L${X(70.5)},${Y(205)} Z" fill="#9aa6d6" stroke="${INK}" stroke-width="3"/>`;
  g += `<path d="M${X(70.5)},${Y(156)} L${X(78)},${Y(157)} L${X(78)},${Y(99)} L${X(70.5)},${Y(100)} Z" fill="#ffb061" stroke="${INK}" stroke-width="3"/>`;
  g += `<path d="M${X(70.5)},${Y(205)} L1080,${Y(212)} L1080,${Y(190)} L${X(70.5)},${Y(188)} Z" fill="#2a2440" opacity="0.85"/>`;   // the dark under the eave
  g += `<path d="M${X(28)},${Y(222)} L1080,${Y(232)} L1080,0 L${X(56)},0 Z" fill="#4a3c30" stroke="${INK}" stroke-width="3"/>`;   // the thatch
  for (let i = 0; i < 26; i++) g += `<path d="M${X(28) + i * 26},${Y(222) + i * 0.4} l${-6 + (i % 3) * 3},${-40 - (i % 4) * 12}" stroke="#2e241c" stroke-width="3" fill="none"/>`;
  g += `<path d="M${X(28)},${Y(222)} L1080,${Y(232)}" stroke="#6a5844" stroke-width="5" fill="none"/>`;
  const r = B.banshee({ x: ox, y: gy, k, view: 110, trueSide: true, state: "window", light: "N", t: 1, W: { R: [-15, 213, 29.9], L: [15, 60, 49] }, E: { R: [0, 0.5, -1], L: [0.2, 0, -0.3] }, hand: { R: "BH2", L: "BH9" }, handTurn: { R: { yaw: 180, pitch: -70 } }, HA: { R: -10 }, warmRim: "#ffb061", warmSide: 1, warmArms: ["R"], mist: 0.3, owner: "shot3" });
  return { svg: g + r.svg, A: r.A };
}

// ---------------------------------------------------------------- the hands in their shots (1080 x 1920 frames)
function handGlass() {   // shot 4: BH1 pressed on the glass inside the window frame; the forearm leaves DOWN behind the sill, 12 of wrist showing
  const k = 18, sillY = 1500, wx = 560, wy = sillY - 12 * k;
  let g = rect(0, 0, 1080, 1920, "#1c2550") + `<circle cx="820" cy="260" r="90" fill="#e8eef8" opacity="0.85"/>`;
  g += B.bansheeHand({ x: wx, y: wy, k, pose: "BH1", light: "G", ang: 0, press: 1, rose: true, fore: 30, ts: 1 }).svg;
  g += rect(0, 0, 1080, sillY, "#9fb6e8", `opacity="0.07"`) + rect(0, 0, 70, 1920, "#5a3a2a", `stroke="${INK}" stroke-width="4"`) + rect(1010, 0, 70, 1920, "#5a3a2a", `stroke="${INK}" stroke-width="4"`);
  g += rect(0, sillY, 1080, 140, "#6a4a3a", `stroke="${INK}" stroke-width="4"`) + rect(0, sillY, 1080, 26, "#8a6248") + rect(0, sillY + 140, 1080, 300, "#3a2a2c");
  return g;
}
function fingersGap() {   // shot 18: BH3 feeling along the sill through the 10 cm gap; palm 160 px; the wrist and 12 cm of forearm at the gap
  const k = 16, sillY = 1000, gapX = 230;
  let g = rect(0, 0, 1080, 1920, "#4a3436") + rect(0, sillY - 700, 1080, 700, "#e0a060", `opacity="0.35"`) + rect(0, sillY, 1080, 120, "#7a5a44", `stroke="${INK}" stroke-width="4"`) + rect(0, sillY + 120, 1080, 900, "#3a2a2c");
  g += rect(gapX - 80 - 10, 0, 80 + 20, sillY, "#1c2550");
  g += B.bansheeHand({ x: gapX + 30, y: sillY + 30, k, pose: "BH3", light: "O", ang: 90, lift: [0, 0, 1], fore: 20, sleeve: true, stripDir: [0, 1], turn: { yaw: 0, pitch: 0 } }).svg;
  return g + rect(gapX - 80 - 130, 0, 120, sillY + 12, "#7a4e34", `stroke="${INK}" stroke-width="4"`) + rect(gapX + 10, 0, 50, sillY - 120, "#8a5a3a", `stroke="${INK}" stroke-width="4"`);
}
function openTrap() {   // shot 20: BH4 LIES on the sill palm up, seen from 35 deg above, the wrist in the gap; palm >= 150 px
  const k = 24, sillY = 900, gapX = 150;
  let g = rect(0, 0, 1080, 1920, "#4a3436") + rect(0, 0, 1080, sillY - 260, "#e0a060", `opacity="0.3"`) + `<path d="M0,${sillY - 260} L1080,${sillY - 260} L1080,${sillY + 260} L0,${sillY + 260} Z" fill="#7a5a44" stroke="${INK}" stroke-width="4"/>` + rect(0, sillY + 260, 1080, 120, "#5a3e30", `stroke="${INK}" stroke-width="4"`) + rect(0, sillY + 380, 1080, 900, "#3a2a2c");
  g += rect(0, sillY - 260, gapX + 40, 520, "#1c2550");
  g += B.bansheeHand({ x: gapX + 70, y: sillY + 20, k, pose: "BH4", light: "O", ang: 90, fore: 14, sleeve: true, stripDir: [-0.3, 1], ts: -1, turn: { yaw: 125, pitch: 0, roll: 0 } }).svg;
  return g + rect(0, sillY - 300, gapX - 10, 620, "#7a4e34", `stroke="${INK}" stroke-width="4"`);
}
function snapComb() {   // shot 21: the fist lies level on the sill coming from the gap; the tongs enter from the other side
  const k = 22, sillY = 1000, gapX = 140;
  let g = rect(0, 0, 1080, 1920, "#4a3436") + rect(0, 0, 1080, sillY - 220, "#e0a060", `opacity="0.3"`) + `<path d="M0,${sillY - 220} L1080,${sillY - 220} L1080,${sillY + 240} L0,${sillY + 240} Z" fill="#7a5a44" stroke="${INK}" stroke-width="4"/>` + rect(0, sillY + 240, 1080, 900, "#3a2a2c");
  g += rect(0, sillY - 220, gapX + 30, 460, "#1c2550");
  g += B.bansheeHand({ x: gapX + 90, y: sillY + 10, k, pose: "BH4", snap: 1, light: "O", ang: 90, comb: { light: "W", hairs: "white", hairLen: 14 }, combRot: -12, fore: 14, sleeve: true, stripDir: [0, 1], ts: -1 }).svg;
  g += `<g transform="translate(980,${sillY - 10}) rotate(96) scale(${k * 0.9})">${B.tongs({ state: "whole", heat: 0.8, light: "W" })}</g>`;
  return g + rect(0, sillY - 260, gapX - 10, 540, "#7a4e34", `stroke="${INK}" stroke-width="4"`);
}
function stileStone() {   // shot 9: BH2 folded over the stile stone's top edge, moonlight
  const k = 16, ey = 900;
  let g = rect(0, 0, 1080, 1920, "#27336b") + `<path d="M0,${ey} L1080,${ey - 40} L1080,1920 L0,1920 Z" fill="#5a6488" stroke="${INK}" stroke-width="4"/><path d="M0,${ey} L1080,${ey - 40} L1080,${ey - 260} L0,${ey - 200} Z" fill="#7d88b0" stroke="${INK}" stroke-width="4"/>`;
  for (let i = 0; i < 6; i++) g += `<path d="M${120 + i * 170},${ey + 60 + (i % 2) * 80} l90,-10 l20,70" stroke="#454e74" stroke-width="5" fill="none"/>`;
  return g + B.bansheeHand({ x: 560, y: ey + 120, k, pose: "BH2", light: "N", ang: -6, fore: 22, sleeve: true, ts: -1, rose: true }).svg;
}
function knock() {   // shot 15: BH8, the knock on the door planks
  const k = 18;
  let g = rect(0, 0, 1080, 1920, "#3a2c24");
  for (let i = 0; i < 6; i++) g += rect(i * 180, 0, 176, 1920, i % 2 ? "#5a4030" : "#634636", `stroke="${INK}" stroke-width="4"`);
  g += rect(0, 700, 1080, 90, "#4a3428", `stroke="${INK}" stroke-width="4"`) + rect(0, 0, 1080, 1920, "#27336b", `opacity="0.35"`);
  return g + B.bansheeHand({ x: 470, y: 1260, k, pose: "BH8", light: "N", ang: 28, fore: 24, sleeve: true, ts: -1 }).svg;
}

// ---------------------------------------------------------------- the creature sheet
const SW = 3200;
function sheet() {
  let s = SIL, y = 0;
  const t = 1.3;
  B.resetIds(); BS.resetIds(); BS.lightState("night-calm");
  s += BS.defs();
  // ---- 1. turnaround (C5 posture targets, C9 cloak, C2 hair)
  s += head(0, y, SW, 60, "THE BANSHEE v2, turnaround: sheet posture (FABLE C5), arms hanging (BH9), S colours. Hair: two plumb curtains, pooled; the hump and back clean cloak"); y += 60;
  const TW = 560, TH = 1200, kT = 4.4, gT = TH - 170;
  [["front", TW / 2], ["3q", TW / 2 - 60], ["side", TW / 2 - 110], ["back", TW / 2]].forEach(([v, x0], i) => {
    const r = B.banshee({ x: x0, y: gT, k: kT, view: v, light: "S", t, state: "sheet", hairDrift: 0.4, owner: `sheet.turn.${v}` });
    const m = r.A.m;
    s += cell(i * TW, y, TW, TH, BG.S, `<line x1="10" y1="${gT}" x2="${TW - 10}" y2="${gT}" stroke="#6f6d77" stroke-width="2"/>` + r.svg, { front: "front", "3q": "true 3/4", side: "side", back: "back" }[v], v === "front" ? `hump h ${m.hump} (171), crown ${m.crown} (172), fingertips h ${m.tips.toFixed(0)} (55 +- 5)` : v === "side" ? "hem back -> head centre 50 cm ahead; the cloak front plumb from the collar" : "");
  });
  s += crop(4 * TW, y, SW - 4 * TW, 640, "1-turnaround", [0, 70, 1024, 730], "turnaround");
  { // the C5 confirm: the side view filled black (hump above the head, the chin-chest notch, a forearm clear, the hair a separate plumb curtain)
    const cw = SW - 4 * TW, ch = TH - 640, kS = 2.6, r = B.banshee({ x: cw / 4 - 25 * kS, y: ch - 60, k: kS, view: "side", light: "S", t, state: "sheet", hairDrift: 0, owner: "sheet.sil" });
    s += cell(4 * TW, y + 640, cw / 2, ch, "#d8d6de", `<g filter="url(#bbSil)">${r.svg}</g>`, "C5 silhouette: sheet", "side view filled black");
    const r2 = B.banshee({ x: cw / 4 - 28 * kS, y: ch - 60, k: kS, view: "side", light: "S", t, state: "glide", hairDrift: 0, owner: "sheet.sil2" });
    s += cell(4 * TW + cw / 2, y + 640, cw / 2, ch, "#d8d6de", `<g filter="url(#bbSil)">${r2.svg}</g>`, "C5 silhouette: glide", "neck level, head centre h 157");
  }
  y += TH;
  // ---- 2. face keys (C3, C4, C11)
  s += head(0, y, SW, 60, "Face keys (C3 / C4): wail 0 / .33 / .66 / 1 at the glass (G: fire from below, the third tone in five shapes); profile 0 / 1 (C11); 3/4"); y += 60;
  const FW = 400, FH = 600, kF = 10;
  [[0, "front", "wail 0 (B-watch)"], [0.33, "front", "wail .33 (upper teeth)"], [0.66, "front", "wail .66 (lower teeth)"], [1, "front", "wail 1 (B-scream)"], [0, "side", "profile, wail 0"], [1, "side", "profile, wail 1 (C11)"], [0.15, "3q", "3/4, wail .15 (B-keen)"], [0.5, "3q", "3/4, wail .5 (B-wail)"]].forEach(([wl, v, lab], i) => {
    const h = B.bansheeHead({ x: FW / 2 + (v === "side" ? -30 : 0), y: 215, k: kF, view: v, light: "G", wail: wl, t: t + i * 0.7, lookY: v === "front" ? -0.2 : 0, hairLen: 52, owner: `sheet.face${i}` });
    s += cell(i * FW, y, FW, FH, BG.G, h.svg, lab);
  });
  y += FH;
  const GW = 400, GH = 400;
  [[-0.9, 0, "gaze: look -0.9"], [0, -0.6, "frame 0: lookY -0.6"], [0.9, 0, "gaze: look +0.9 (slid)"], [0.9, 0.3, "look .9, lookY .3, lid lifts"]].forEach(([lk, ly, lab], i) => {
    const h = B.bansheeHead({ x: GW / 2, y: 330, k: 22, view: "front", light: "G", wail: 0, look: lk, lookY: ly, lowerUp: i === 3 ? 1 : 0, t: 0.2, tear: [-1, -1], owner: `sheet.gaze${i}` });
    s += cell(i * GW, y, GW, GH, BG.G, h.svg, lab);
  });
  [["S", "sheet (S)"], ["N", "night outside, moon (N)"], ["O", "the open gap (O): light 35 % at most"], ["D", "day (D): never a face; colour only"]].forEach(([lt, lab], i) => {
    const h = B.bansheeHead({ x: GW / 2, y: 165, k: 9.5, view: "front", light: lt, wail: lt === "O" ? 1 : 0, t: 2 + i, hairLen: 40, owner: `sheet.light${i}` });
    s += cell((4 + i) * GW, y, GW, GH, BG[lt], h.svg, lab);
  });
  y += GH;
  s += crop(0, y, 1500, 700, "3-wail", [0, 1075, 1024, 461], "the four wail keys + profile");
  s += crop(1500, y, 560, 700, "3-wail", [230, 0, 560, 1060], "the scream");
  s += crop(2060, y, 560, 700, "1-turnaround", [0, 830, 430, 706], "face");
  s += crop(2620, y, 580, 700, "1-turnaround", [390, 980, 340, 390], "eye");
  y += 700;
  // ---- 3. hands (C7)
  s += head(0, y, SW, 60, "Hands (C7): palm 10 x 11 (6.5 at the wrist), lobes 16 / 17 / 15 touching 5.5 then 4 deg apart, bends 8 / 12 / 15, thumb 9 x 2.6 at 20-30 deg; forearm 5 -> 7.5"); y += 60;
  const HW = 355, HH = 560;
  const HCFG = { BH1: { ang: 0, press: 1, rose: true, lab: "BH1 flat on glass (pale pads)" }, BH2: { ang: 0, lab: "BH2 over an edge" }, BH3: { ang: 90, lab: "BH3 feeling (palm down)", turn: { yaw: 0, pitch: 0 } }, BH4: { ang: 0, lab: "BH4 the open trap" }, BH5: { ang: 0, comb: { light: "N", hairs: "white", hairLen: 9 }, combRot: -12, lab: "BH5 the fist (on the comb)" }, BH6: { ang: 0, comb: { light: "N" }, combRot: -8, lab: "BH6 comb hold" }, BH7: { ang: 0, lab: "BH7 the rake" }, BH8: { ang: 0, lab: "BH8 knock" }, BH9: { ang: 180, lab: "BH9 hanging" } };
  B.BANSHEE_HANDS.forEach((hk, i) => {
    const c = HCFG[hk], hy = c.ang === 180 ? 110 : c.ang === 90 ? 330 : hk === "BH2" ? 330 : 470, hx = c.ang === 90 ? 90 : HW / 2;
    const h = B.bansheeHand({ x: hx, y: hy, k: 10.5, pose: hk, light: "N", ang: c.ang, press: c.press, rose: c.rose, comb: c.comb, combRot: c.combRot, fore: 12, sleeve: true, ts: -1 });
    const edge = hk === "BH2" ? `<path d="M0,${hy - 40} L${HW},${hy - 40} L${HW},${hy + 60} L0,${hy + 60} Z" fill="#4a5a8a" stroke="${INK}" stroke-width="3"/><path d="M0,${hy - 40} L${HW},${hy - 40} L${HW - 30},${hy - 120} L30,${hy - 120} Z" fill="#6a7ab0" stroke="${INK}" stroke-width="3"/>` : "";
    s += cell(i * HW, y, HW, HH, BG.N, edge + h.svg, c.lab);
  });
  y += HH;
  const SNW = 330;
  [0, 0.33, 0.66, 1].forEach((sn, i) => {
    const h = B.bansheeHand({ x: SNW / 2, y: 470, k: 10, pose: "BH4", snap: sn, light: "O", comb: { light: "W", hairs: "white", hairLen: 10 }, combRot: -12, fore: 12, ts: -1 });
    s += cell(i * SNW, y, SNW, HH, BG.O, h.svg, `snap ${sn} (frame ${Math.round(sn * 3)})`, sn === 0 ? "BH4, the comb lands on the palm" : sn === 1 ? "BH5: the fist never opens" : "");
  });
  s += crop(1320, y, 940, HH, "4-hand", [150, 500, 870, 540], "the snap on the comb");
  s += crop(2260, y, 940, HH, "4-hand", [150, 60, 870, 400], "fingers on the sill");
  y += HH;
  const SH = 640;
  [["4: on the glass, forearm down behind the sill", handGlass], ["18: through the gap (palm 160 px)", fingersGap], ["20: the trap lies on the sill, palm up", openTrap], ["21: the fist on the sill, tongs", snapComb], ["9: over the stile stone", stileStone], ["15: the knock", knock]].forEach(([lab, fn], i) => {
    s += box(i * 360, y, 360, SH, `<g transform="scale(${1 / 3})">${fn()}</g>` + rect(0, SH - 30, 360, 30, "#15111dcc") + txt(8, SH - 9, lab, 14, 700));
  });
  s += crop(2160, y, 1040, SH, "4-hand", [0, 0, 1024, 1040], "the sill, the snap");
  y += SH;
  // ---- 4. poses (C6, C10, C8, glide)
  s += head(0, y, SW, 60, "Poses: shot 3 in its A5 frame (C6), the far shape (C10), the day lure (C8: the hair a ribbon), the glide"); y += 60;
  const PH = 1300;
  { const r = shot3(), sc = PH / 1920; s += box(0, y, 1080 * sc, PH, `<g transform="scale(${sc})">${r.svg}</g>` + rect(0, PH - 50, 1080 * sc, 50, "#15111dcc") + txt(8, PH - 30, "shot 3: A5 frame, 4.3 px/cm, hem back x 439, glass x 740", 15, 700) + txt(8, PH - 9, "yaw 110 (20 deg behind profile), right arm on the eave (BH2), left hanging", 13, 400, "#cfc8e4")); }
  const x1 = Math.round(1080 * PH / 1920);
  { const k = 2.2, cw = 480; const r = B.bansheeFar({ x: cw / 2 - 25 * k, y: PH - 380, k, view: "front", t, owner: "sheet.far" });
    s += cell(x1, y, cw, PH, "#1c2550", rect(0, PH - 600, cw, 260, "#3a4a80") + rect(0, PH - 470, cw, 140, "#6b7cb4", `opacity="0.8"`) + r.svg, "shots 26, 42: the far shape", "two tones, head tilted 20 deg, shoulders"); }
  [[0.1, 0, "raking (BH7 at the temple)"], [0.9, 30, "head turned 30, shoulders still"]].forEach(([rk, ht], i) => {
    const k = 4.2, cw = 600, ox = cw / 2, oy = PH - 330;
    let g = rect(0, 0, cw, PH, "#c9cbc4") + rect(0, oy - 40, cw, PH, "#9aa596") + rect(0, oy + 140, cw, 200, "#7f98a6") + `<path d="M${ox - 30 * k},${oy} Q${ox - 34 * k},${oy - 40 * k} ${ox},${oy - 42 * k} Q${ox + 34 * k},${oy - 40 * k} ${ox + 30 * k},${oy} Z" fill="#8a8f86" stroke="${INK}" stroke-width="2.5"/>`;
    const r = B.bansheeDay({ x: ox, y: oy, k, rake: rk, headTurn: ht, t: t + i, mist: 0.2 });
    s += cell(x1 + 480 + i * cw, y, cw, PH, "#c9cbc4", g + r.svg, `shot 8: ${["raking", "head turning"][i]}`, i ? "the ribbon twists with the head; no face" : "ribbon 22 / 26, over the stone, an S across the bank");
  });
  { const k = 4.0, cw = SW - (x1 + 480 + 1200); const r = B.banshee({ x: 60, y: PH - 200, k, view: "side", state: "glide", light: "N", t, owner: "sheet.glide" });
    s += cell(x1 + 1680, y, cw, PH, BG.N, `<line x1="10" y1="${PH - 200}" x2="${cw - 10}" y2="${PH - 200}" stroke="#4a5a9a" stroke-width="2"/>` + r.svg, "shots 13, 27: the glide (N)", "C5: hump (26, 168), neck level, head (54, 157)"); }
  y += PH;
  // ---- 5. frame 0
  s += head(0, y, SW, 60, "Frame 0 (F0 layout: SET 2 + Nora + her) at t 0 and 2.2 s (wail .5, fog .7), Sol's frame 0, the glass close, the wail close; full size: frame0-full-v2.jpg"); y += 60;
  s += box(0, y, 540, 960, `<g transform="scale(0.5)">${frame0(0, { id: "a" })}</g>`);
  s += box(540, y, 540, 960, `<g transform="scale(0.5)">${frame0(2.2, { id: "b" })}</g>`);
  s += crop(1080, y, 660, 960, "2-frame0", [0, 0, 1024, 1536], "frame 0");
  { const h = B.bansheeGlass({ x: 560, y: 380, k: 20, t: 2.2, wail: 0.5, press: 0.6, fog: 0.7, hairSpread: 0.7, headTilt: -6, lookY: -0.6, pane: { x0: 40, y0: -80, x1: 1060, y1: 960 }, sillY: 940, owner: "sheet.glass" });
    s += cell(1740, y, 760, 960, "#1c2550", `<svg x="0" y="0" width="760" height="960" viewBox="180 0 760 960">${h.svg}</svg>`, "the glass close: wail .5, pressed, fog ring, the curtain"); }
  s += crop(2500, y, 700, 960, "3-wail", [230, 0, 600, 1060], "wail close");
  y += 960;
  return s;
}

// ---------------------------------------------------------------- phone: 1080 x 1920 frames at 360 x 640
const PHONE = [
  ["frame 0 (t 0)", () => frame0(0, { id: "p0" })],
  ["2.2 s: wail .5", () => frame0(2.2, { id: "p1" })],
  ["31: eyes on Nora", () => glassClose(-0.4, -0.4, 0, 0.7)],
  ["31: slid to the chair", () => glassClose(0.9, 0, 6, 0.7)],
  ["30: the tendrils creep (spread .6)", () => glassClose(0, -0.2, 0, 0.6, true)],
  ["22: the scream in the gap", () => screamGap()],
  ["3: at the window, outside", () => shot3().svg],
  ["26: far in the mist", () => farMist()],
  ["4: hand on the glass", handGlass],
  ["18: fingers through the gap", fingersGap],
  ["20: the open trap", openTrap],
  ["21: the snap on the comb", snapComb],
  ["9: over the stile stone", stileStone],
  ["15: the knock", knock],
  ["8: the day lure", () => dayLure()],
];
function glassClose(look, lookY, tilt, spread, tendrils = false) {   // the frame at most 44 cm wide at the glass: her face about half the frame width
  const k = 1080 / 44, h = B.bansheeGlass({ x: 540, y: 860, k, t: 1, wail: 0, press: 1, fog: 0.15, hairSpread: spread, tendrils, headTilt: tilt, look, lookY, pane: { x0: -40, y0: -200, x1: 1120, y1: 1880 }, sillY: 1800, owner: "phone.glass" });
  return rect(0, 0, 1080, 1920, "#1c2550") + `<circle cx="930" cy="160" r="70" fill="#e8eef8" opacity="0.85"/>` + h.svg + rect(0, 1800, 1080, 120, "#6a4a3a", `stroke="${INK}" stroke-width="4"`) + rect(0, 0, 1080, 1800, "#9fb6e8", `opacity="0.06"`);
}
function screamGap() {   // face 60 % of the frame width, eyes below y 780, chin above 1700; the 19 cm gap between the casement and the frame
  const k = 648 / 20.5, gap = 19 * k, gx = 540 - gap / 2;
  const h = B.bansheeHead({ x: 540, y: 860, k, view: "front", light: "O", wail: 1, t: 0.4, lookY: -0.2, look: -0.2, body: true, hairLen: 70, owner: "phone.scream" });
  return rect(0, 0, 1080, 1920, "#1c2550") + h.svg + rect(0, 0, gx, 1920, "#7a4e34", `stroke="${INK}" stroke-width="4"`) + rect(gx + gap, 0, 1080 - gx - gap, 1920, "#b07a4a", `stroke="${INK}" stroke-width="4"`) + rect(gx - 40, 0, 26, 1920, "#5a3424") + rect(0, 1760, 1080, 160, "#6a4a3a", `stroke="${INK}" stroke-width="4"`);
}
function farMist() { const k = 220 / 205, r = B.bansheeFar({ x: 640 - 25 * k, y: 1080, k, t: 1, owner: "phone.far" }); return rect(0, 0, 1080, 1920, "#1c2550") + rect(0, 900, 1080, 400, "#3a4a80") + rect(0, 1000, 1080, 200, "#6b7cb4", `opacity="0.8"`) + rect(0, 1200, 1080, 720, "#222c5c") + `<path d="M0,1100 L300,1060 L330,1200 L0,1260 Z" fill="#141a3c"/><path d="M1080,1080 L840,1050 L800,1210 L1080,1240 Z" fill="#141a3c"/>` + r.svg; }
function dayLure() { const k = 3.8, ox = 560, oy = 1400; return rect(0, 0, 1080, 1920, "#c9cbc4") + rect(0, oy - 40, 1080, 600, "#9aa596") + rect(0, oy + 120, 1080, 400, "#7f98a6") + `<path d="M${ox - 30 * k},${oy} Q${ox - 34 * k},${oy - 40 * k} ${ox},${oy - 42 * k} Q${ox + 34 * k},${oy - 40 * k} ${ox + 30 * k},${oy} Z" fill="#8a8f86" stroke="${INK}" stroke-width="3"/>` + B.bansheeDay({ x: ox, y: oy, k, rake: 0.5, headTurn: 10, t: 1, mist: 0.2 }).svg; }
const PCOLS = 8;
function phone() {
  let s = ""; B.resetIds(); BS.resetIds(); BS.lightState("night-calm"); s += BS.defs();
  PHONE.forEach(([lab, fn], i) => { const x = (i % PCOLS) * 360, y = Math.floor(i / PCOLS) * 680; s += box(x, y, 360, 640, `<g transform="scale(${1 / 3})">${fn()}</g>`) + rect(x, y + 640, 360, 40, "#15111d") + txt(x + 8, y + 667, lab, 17, 700); });
  return s;
}

// ---------------------------------------------------------------- check: one pose per second (headcheck / armcheck)
const CHECK = [
  ...["front", "3q", "side", "back"].map((v) => () => B.banshee({ x: 540, y: 1600, k: 5, view: v, state: "sheet", owner: `check.${v}` }).svg),
  () => shot3().svg,
  () => B.banshee({ x: 300, y: 1600, k: 5, view: "side", state: "glide", light: "N", owner: "check.glide" }).svg,
  () => B.bansheeFar({ x: 540, y: 1600, k: 5, owner: "check.far" }).svg,
  () => B.bansheeDay({ x: 540, y: 1600, k: 5, rake: 0.5 }).svg,
  ...[0, 0.5, 1].map((w) => () => B.bansheeHead({ x: 540, y: 700, k: 14, wail: w, light: "G", owner: `check.head${w}` }).svg),
  () => B.bansheeHead({ x: 540, y: 700, k: 14, wail: 1, view: "side", light: "G", owner: "check.headSide" }).svg,
  () => frame0(0),
];
export const W = MODE === "sheet" ? SW : MODE === "phone" ? PCOLS * 360 : 1080;
export const H = MODE === "sheet" ? 7600 : MODE === "phone" ? Math.ceil(PHONE.length / PCOLS) * 680 : 1920;
export const DUR = MODE === "check" ? CHECK.length : MODE === "frame0" || MODE === "mask" ? 2.5 : 1;
export const TIMELINE = MODE === "check" ? CHECK.map((_, i) => ({ id: `pose${i}`, at: i, end: i + 1 })) : [{ id: "sheet", at: 0, end: DUR }];
export function draw(t) {
  let body;
  if (MODE === "sheet") body = sheet();
  else if (MODE === "phone") body = phone();
  else if (MODE === "frame0") { B.resetIds(); BS.resetIds(); BS.lightState("night-calm"); body = BS.defs() + frame0(t); }
  else if (MODE === "mask") { B.resetIds(); BS.resetIds(); BS.lightState("night-calm"); body = mask(t); }
  else { B.resetIds(); BS.resetIds(); BS.lightState("night-calm"); body = BS.defs() + rect(0, 0, 1080, 1920, "#8d8b94") + CHECK[Math.min(CHECK.length - 1, Math.floor(t))](); }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${rect(0, 0, W, H, "#15111d")}${body}</svg>`;
}
export function probe() { return { faces: [], captions: [] }; }
