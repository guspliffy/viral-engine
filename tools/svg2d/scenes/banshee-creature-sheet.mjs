// The Banshee, the creature: design sheets for banshee() / bansheeHead() / bansheeGlass() / bansheeHand() / bansheeDay() in
// tools/svg2d/lib/legend-banshee-people.mjs (spec storyboards/series/legend/banshee/DESIGN-PEOPLE.md sections 0, 1, 5, 6, 7). Each cell sits next to
// the matching crop of Sol's painting (storyboards/series/legend/banshee/refs/banshee-ref-*.jpg). Labels live on the sheet only, never in the art.
// One module; the env var BBSHEET picks the page:
//   BBSHEET=sheet   creature-sheet-v1: turnaround, face keys (wail 0 / .33 / .66 / 1, profile, 3/4, gaze slide, light states), hand keys BH1-BH9 + the snap
//                   on the comb + the hand through the 10 cm gap, the poses (window from outside, far in mist, day lure, glide), frame 0 next to its painting
//   BBSHEET=frame0  frame0-full-v1: SET 2 (legend-banshee-sets.mjs room(frame0Cam(0))) + Nora in bed (noraBed at r.slots.nora) + the Banshee on the glass, t = 0
//   BBSHEET=phone   creature-phone-v1: the must-read moments as 1080 x 1920 frames shown at 360 x 640
//   BBSHEET=check   one pose per second for headcheck / armcheck
// Make (repo root; stills are named <out>-0.50.png):
//   for m in sheet frame0 phone; do BBSHEET=$m node tools/svg2d/render.mjs tools/svg2d/scenes/banshee-creature-sheet.mjs out/banshee-creature/$m.mp4 --stills 0.5 --dir out/banshee-creature; done
//   then JPEG: python3 -c "from PIL import Image;[Image.open(f'out/banshee-creature/{a}-0.50.png').convert('RGB').save(f'/mnt/project-files/videos/folklore-legend/banshee/design/{b}-v1.jpg',quality=90) for a,b in [('sheet','creature-sheet'),('frame0','frame0-full'),('phone','creature-phone')]]"
// Checks:  BBSHEET=check node tools/svg2d/headcheck.mjs tools/svg2d/scenes/banshee-creature-sheet.mjs --lib tools/svg2d/lib/legend-banshee-people.mjs
//          BBSHEET=check node tools/svg2d/armcheck.mjs tools/svg2d/scenes/banshee-creature-sheet.mjs --lib tools/svg2d/lib/legend-banshee-people.mjs
import { readFileSync } from "node:fs";
import * as B from "../lib/legend-banshee-people.mjs";
import * as BS from "../lib/legend-banshee-sets.mjs";
const MODE = process.env.BBSHEET || "sheet";
export const FPS = 30;
const INK = "#1a1328";
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const txt = (x, y, s, sz = 18, w = 400, fill = "#e8e4f2", anchor = "start") => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="Inter, DejaVu Sans, sans-serif" font-size="${sz}" font-weight="${w}" fill="${fill}">${esc(s)}</text>`;
const rect = (x, y, w, h, fill, extra = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
const box = (x, y, w, h, inner, vb) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${vb ?? `0 0 ${w} ${h}`}" overflow="hidden">${inner}</svg>`;
const REF = {}; const ref = (n) => REF[n] ??= "data:image/jpeg;base64," + readFileSync(new URL(`../../../storyboards/series/legend/banshee/refs/banshee-ref-${n}.jpg`, import.meta.url)).toString("base64");
// a crop of Sol's painting (source px, the jpgs are 1024 x 1536) fitted into a w x h cell
const crop = (x, y, w, h, n, [cx, cy, cw, ch], label) => box(x, y, w, h, rect(0, 0, w, h, "#15111d") + `<svg x="0" y="0" width="${w}" height="${h - 30}" viewBox="${cx} ${cy} ${cw} ${ch}" preserveAspectRatio="xMidYMid meet"><image href="${ref(n)}" x="0" y="0" width="1024" height="1536"/></svg>` + txt(8, h - 9, `SOL ref ${n}: ${label}`, 15, 700, "#f2c48a"));
const cell = (x, y, w, h, bg, inner, a, b2) => box(x, y, w, h, rect(0, 0, w, h, bg) + inner + (a ? rect(0, h - (b2 ? 50 : 30), w, b2 ? 50 : 30, "#15111dcc") + txt(8, h - (b2 ? 30 : 9), a, 16, 700) : "") + (b2 ? txt(8, h - 9, b2, 13, 400, "#cfc8e4") : ""));
const head = (x, y, w, h, title) => rect(x, y, w, h, "#241c34") + txt(x + 14, y + h - 16, title, 26, 700);
const BG = { S: "#8d8b94", N: "#27336b", G: "#1c2550", D: "#c9cbc4", O: "#3a2a3c", X: "#1c2550" };

// ---------------------------------------------------------------- frame 0: SET 2 + Nora + the Banshee on the glass (the board will own this; here only to judge the design)
function frame0(t, o = {}) {
  const cam = BS.frame0Cam(0), p = BS.lightState("night-calm"), r = BS.room(cam, t, { ...p, fog: 0.1, shade: 0.5 }), w = r.window, fc = w.face;
  const u = Math.max(0, Math.min(1, (t - 0.4) / 1.8)), wail = o.wail ?? 0.5 * B.ease(u), fog = o.fog ?? 0.7 * B.ease(u), spread = o.hairSpread ?? 0.55 + 0.15 * Math.min(1, t / 2.4);
  const her = B.bansheeGlass({ x: fc.x, y: fc.y, k: w.s / 100, win: w, t, wail, press: 1, fog, hairSpread: spread, headTilt: -12, lookY: -0.6, look: o.look ?? 0, glassLight: 1, light: "G", ...o.her });
  const clip = `<clipPath id="bbF0Ap${o.id ?? ""}"><path d="${w.clip}"/></clipPath>`;
  const nr = r.slots.nora, nora = B.noraBed({ x: nr.x, y: nr.y, k: nr.s / 100, light: "W", expr: "N-frozen", exprState: 0, t });
  return r.outside + clip + `<g clip-path="url(#bbF0Ap${o.id ?? ""})">${her.svg}</g>` + r.back + nora.svg + r.front + r.light + BS.grade() + BS.vignette();
}

// ---------------------------------------------------------------- simple sheet-only grounds (not the sets library): wall + window guide for shot 3, gap guide, stone
function windowWall(k, ox, oy, yaw, wallZ, hcLat) {
  // her figure frame [lat, up, fwd]; the cottage wall at fwd = wallZ: whitewash, window glass 45 x 55 (bottom h 100), thatch eave at h 205
  const pr = (p) => { const c = Math.cos(yaw * Math.PI / 180), s = Math.sin(yaw * Math.PI / 180), x = p[0] * c + p[2] * s; return [ox + x * k, oy - p[1] * k]; };
  const quad = (pts, fill, extra = "") => `<path d="M${pts.map((p) => pr(p).map((v) => v.toFixed(1)).join(",")).join(" L")} Z" fill="${fill}" ${extra}/>`;
  let s = quad([[-160, 0, wallZ], [160, 0, wallZ], [160, 205, wallZ], [-160, 205, wallZ]], "#c3cbe8", `stroke="${INK}" stroke-width="2"`);
  s += quad([[hcLat - 31, 92, wallZ], [hcLat + 31, 92, wallZ], [hcLat + 31, 163, wallZ], [hcLat - 31, 163, wallZ]], "#3a2c3a", `stroke="${INK}" stroke-width="2"`);
  s += quad([[hcLat - 22.5, 100, wallZ], [hcLat + 22.5, 100, wallZ], [hcLat + 22.5, 155, wallZ], [hcLat - 22.5, 155, wallZ]], "#ffb061", `stroke="${INK}" stroke-width="2"`);
  s += quad([[hcLat - 22.5, 137, wallZ], [hcLat + 22.5, 137, wallZ], [hcLat + 22.5, 139.5, wallZ], [hcLat - 22.5, 139.5, wallZ]], "#5a3a2a");
  s += quad([[-170, 196, wallZ - 34], [170, 196, wallZ - 34], [170, 226, wallZ + 4], [-170, 226, wallZ + 4]], "#8a7a5a", `stroke="${INK}" stroke-width="2"`);
  for (let i = -16; i <= 16; i++) s += quad([[i * 10, 196, wallZ - 34], [i * 10 + 2, 196, wallZ - 34], [i * 10 + 4, 214, wallZ - 16], [i * 10 + 2, 214, wallZ - 16]], "#6a5c40");
  return s;
}

// ---------------------------------------------------------------- the creature sheet
const SW = 3200;
function sheet() {
  let s = "", y = 0;
  const t = 1.3;
  B.resetIds(); BS.resetIds(); BS.lightState("night-calm");
  s += BS.defs();
  // ---- 1. turnaround
  s += head(0, y, SW, 60, "THE BANSHEE, turnaround: sheet pose stoop 0.3, arms hanging (BH9), S colours. 212 upright, never upright; hair 270, 11 locks"); y += 60;
  const TW = 560, TH = 1200, kT = 4.4;
  ["front", "3q", "side", "back"].forEach((v, i) => {
    const r = B.banshee({ x: TW / 2 + (v === "side" ? -40 : 0), y: TH - 210, k: kT, view: v, light: "S", t, state: "sheet", hairDrift: 0.4 });
    s += cell(i * TW, y, TW, TH, BG.S, `<line x1="10" y1="${TH - 210}" x2="${TW - 10}" y2="${TH - 210}" stroke="#6f6d77" stroke-width="2"/>` + r.svg, { front: "front", "3q": "true 3/4", side: "side", back: "back" }[v], v === "front" ? (() => { const m = r.A.m; return `hump h ${m.hump.toFixed(0)} (171), crown ${m.crown.toFixed(0)} (195), tips ${m.tips.toFixed(0)}`; })() : v === "side" ? `head ${r.A.m.headOverHem.toFixed(0)} ahead of the hem (30)` : "");
  });
  s += crop(4 * TW, y, SW - 4 * TW, 700, "1-turnaround", [0, 70, 1024, 730], "turnaround");
  // posture states measured (spec targets in brackets)
  { let ty = y + 740; s += rect(4 * TW, y + 700, SW - 4 * TW, TH - 700, "#1d1729") + txt(4 * TW + 16, ty, "Posture states as typed (stoop x 60 + 15 hunch, neck a further 30 + stoop x 35):", 18, 700); ty += 30;
    const T = { sheet: "hump 171, crown 195", window: "hump 158, crown 142, face 127", glide: "hump 168, crown 172", far: "crown 205", gap: "face 112-127" };
    for (const st of ["sheet", "window", "glide", "far", "gap"]) { const p = B.bansheePosture({ state: st }); s += txt(4 * TW + 16, ty, `${st} (${p.stoop.toFixed(2)} / ${p.crouch}): hump ${p.hump[1].toFixed(0)}, crown ${p.crown.toFixed(0)}, face ${p.face.toFixed(0)}   [spec: ${T[st]}]`, 16, 400, "#cfc8e4"); ty += 26; }
    const hl = B.bansheePosture({ state: "window", headLock: { h: 127 } }); s += txt(4 * TW + 16, ty + 6, `window with headLock on the glass (face h 127): stoop ${hl.stoop.toFixed(2)}, hump ${hl.hump[1].toFixed(0)}, crown ${hl.crown.toFixed(0)}`, 16, 400, "#f2c48a"); ty += 40;
    s += txt(4 * TW + 16, ty, "Window, glide, far: the crown targets do not follow the neck formula (open question).", 16, 700, "#f2c48a");
  }
  y += TH;
  // ---- 2. face keys
  s += head(0, y, SW, 60, "Face keys: the jaw (wail 0 / .33 / .66 / 1), front at the glass (G: fire from below, the third tone); profile; 3/4; the hair framing the face"); y += 60;
  const FW = 400, FH = 600, kF = 10;
  [[0, "front", "wail 0 (B-watch)"], [0.33, "front", "wail .33 (upper teeth)"], [0.66, "front", "wail .66 (lower teeth, stretch)"], [1, "front", "wail 1 (B-scream)"], [0, "side", "profile, wail 0"], [1, "side", "profile, wail 1 (38 deg + 1.2)"], [0.15, "3q", "3/4, wail .15 (B-keen)"], [0.5, "3q", "3/4, wail .5 (B-wail)"]].forEach(([wl, v, lab], i) => {
    const h = B.bansheeHead({ x: FW / 2 + (v === "side" ? -30 : 0), y: 230, k: kF, view: v, light: "G", wail: wl, t: t + i * 0.7, lookY: v === "front" ? -0.2 : 0, owner: `sheet.face${i}` });
    s += cell(i * FW, y, FW, FH, BG.G, h.svg, lab);
  });
  y += FH;
  // gaze slide + light states
  const GW = 400, GH = 400;
  [[-0.9, 0, "gaze: look -0.9"], [0, -0.6, "frame 0: lookY -0.6"], [0.9, 0, "gaze: look +0.9 (slid)"], [0.9, 0.3, "look .9, lookY .3, lid lifts"]].forEach(([lk, ly, lab], i) => {
    const h = B.bansheeHead({ x: GW / 2, y: 330, k: 22, view: "front", light: "G", wail: 0, look: lk, lookY: ly, lowerUp: i === 3 ? 1 : 0, t: 0.2, tear: [-1, -1], owner: `sheet.gaze${i}` });
    s += cell(i * GW, y, GW, GH, BG.G, h.svg, lab);
  });
  [["S", "sheet (S)"], ["N", "night outside, moon (N)"], ["O", "the open gap (fire on her)"], ["D", "day (D): never a face; here for colour"]].forEach(([lt, lab], i) => {
    const h = B.bansheeHead({ x: GW / 2, y: 175, k: 9.5, view: "front", light: lt, wail: lt === "O" ? 1 : 0, t: 2 + i, owner: `sheet.light${i}` });
    s += cell((4 + i) * GW, y, GW, GH, BG[lt], h.svg, lab);
  });
  y += GH;
  s += crop(0, y, 1500, 700, "3-wail", [0, 1075, 1024, 461], "the four wail keys + profile");
  s += crop(1500, y, 560, 700, "3-wail", [230, 0, 560, 1060], "the scream");
  s += crop(2060, y, 560, 700, "1-turnaround", [0, 830, 430, 706], "face");
  s += crop(2620, y, 580, 700, "1-turnaround", [390, 980, 340, 390], "eye");
  y += 700;
  // ---- 3. hands
  s += head(0, y, SW, 60, "Hands: palm 10 x 11, thumb lobe 9 on the side, three lobes 16 / 17 / 15 (one soft bend), long cracked square grey nails; no knuckles. N colours"); y += 60;
  const HW = 355, HH = 560;
  const HCFG = { BH1: { ang: 0, press: 1, rose: true, lab: "BH1 flat on glass (pads)" }, BH2: { ang: 0, lab: "BH2 over an edge" }, BH3: { ang: 90, lab: "BH3 feeling (palm down)", turn: { yaw: 0, pitch: 0 } }, BH4: { ang: 0, lab: "BH4 the open trap" }, BH5: { ang: 0, comb: { light: "N", hairs: "white", hairLen: 9 }, combRot: -12, lab: "BH5 the fist (on the comb)" }, BH6: { ang: 0, comb: { light: "N" }, combRot: -8, lab: "BH6 comb hold" }, BH7: { ang: 0, lab: "BH7 the rake" }, BH8: { ang: 0, lab: "BH8 knock" }, BH9: { ang: 180, lab: "BH9 hanging" } };
  B.BANSHEE_HANDS.forEach((hk, i) => {
    const c = HCFG[hk], hy = c.ang === 180 ? 120 : c.ang === 90 ? 330 : hk === "BH2" ? 330 : 470, hx = c.ang === 90 ? 90 : HW / 2;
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
  { // the hand through the 10 cm gap, feeling along the sill (BH3), with the wrist and 12 cm of forearm at the gap
    const gx = 1320, gw = 700, k = 9, sillY = 330, gapX = 150;
    let g = rect(0, 0, gw, HH, "#3a2a3c") + rect(0, sillY, gw, 60, "#6a4a3a", `stroke="${INK}" stroke-width="2"`) + rect(0, sillY + 60, gw, HH, "#4a3436");
    g += rect(gapX - 10 * k / 2 - 6, 0, 10 * k + 12, sillY, "#1c2550") + rect(gapX - 10 * k / 2 - 70, 0, 64, sillY + 8, "#7a4e34", `stroke="${INK}" stroke-width="2"`) + rect(gapX + 10 * k / 2 + 6, 0, 80, sillY + 8, "#8a5a3a", `stroke="${INK}" stroke-width="2"`);
    g = rect(0, 0, gw, HH, "#3a2a3c") + rect(0, sillY, gw, 60, "#6a4a3a", `stroke="${INK}" stroke-width="2"`) + rect(0, sillY + 60, gw, HH, "#4a3436") + rect(gapX - 10 * k / 2, 0, 10 * k, sillY, "#1c2550");
    const h = B.bansheeHand({ x: gapX + 70, y: sillY + 14, k, pose: "BH3", light: "O", ang: 90, lift: [0, 1, 0], fore: 15, sleeve: true, stripDir: [0, 1], turn: { yaw: 0, pitch: 0 } });
    g += h.svg + rect(gapX - 10 * k / 2 - 90, 0, 90, sillY + 8, "#7a4e34", `stroke="${INK}" stroke-width="2"`) + rect(gapX + 10 * k / 2, 0, 26, sillY - 60, "#8a5a3a", `stroke="${INK}" stroke-width="2"`);
    s += box(gx, y, gw, HH, g + rect(0, HH - 30, gw, 30, "#15111dcc") + txt(8, HH - 9, "through the 10 cm gap: BH3 feeling, lobes lifted in turn, wrist + forearm at the gap", 15, 700));
  }
  s += crop(2020, y, 760, HH, "4-hand", [150, 500, 870, 540], "the snap on the comb");
  s += crop(2780, y, 420, HH, "4-hand", [150, 60, 870, 400], "fingers on the sill");
  y += HH;
  // ---- 4. poses
  s += head(0, y, SW, 60, "Poses: a tall figure at the window from outside (N + lit window rim), the far shape in mist, the day lure (back, raking, head turning), the glide"); y += 60;
  const PH = 1300;
  { // shot 3: at the window, 3/4 from behind; right hand BH2 over the eave, left hanging; head at the glass; mist over the lowest 30 %
    const k = 4.3, cw = 900, ox = 430, oy = PH - 140, yaw = 120, P0 = B.bansheePosture({ state: "window" }), wallZ = P0.hc[2] + 10.5;
    const r = B.banshee({ x: ox, y: oy, k, view: yaw, state: "window", light: "N", t, W: { R: [-22, 199, wallZ - 6] }, E: { R: [-1, 0.2, -0.6] }, hand: { R: "BH2", L: "BH9" }, handTurn: { R: { yaw: 180, pitch: -70 } }, warmRim: "#ffb061", warmSide: 1, mist: 0.3, owner: "sheet.window" });
    s += cell(0, y, cw, PH, BG.N, windowWall(k, ox, oy, yaw, wallZ, 0) + r.svg, "shot 3: at the window from outside, 3/4 behind (stoop 0.6 / crouch 0.1 as typed)", `face centre h ${r.A.m.face.toFixed(0)} (glass 100-155; spec 127), hump ${r.A.m.hump.toFixed(0)} (158)`);
  }
  { const k = 2.2, cw = 500; const r = B.bansheeFar({ x: cw / 2, y: PH - 380, k, view: "front", t, owner: "sheet.far" });
    s += cell(900, y, cw, PH, "#1c2550", rect(0, PH - 600, cw, 260, "#3a4a80") + rect(0, PH - 470, cw, 140, "#6b7cb4", `opacity="0.8"`) + r.svg, "shots 26, 42: the far shape", "two tones, head 20 deg onto her left shoulder, mist 35 %"); }
  [[0.35, 0, "day lure: raking (BH7)"], [0.9, 30, "day lure: head turned 30, shoulders still"]].forEach(([rk, ht], i) => {
    const k = 4.2, cw = 600, ox = cw / 2, oy = PH - 260;
    let g = rect(0, 0, cw, PH, "#c9cbc4") + rect(0, oy - 40, cw, PH, "#9aa596") + rect(0, oy + 30, cw, 120, "#7f98a6") + `<path d="M${ox - 30 * k},${oy} Q${ox - 34 * k},${oy - 40 * k} ${ox},${oy - 42 * k} Q${ox + 34 * k},${oy - 40 * k} ${ox + 30 * k},${oy} Z" fill="#8a8f86" stroke="${INK}" stroke-width="2.5"/>`;
    const r = B.bansheeDay({ x: ox, y: oy, k, rake: rk, headTurn: ht, t: t + i, mist: 0.33 });
    s += cell(1400 + i * cw, y, cw, PH, "#c9cbc4", g + r.svg, `shot 8: ${["raking", "head turning"][i]}`, i ? "the sheet twists with the head; no face" : "back straight, hair one smooth sheet across the bank");
  });
  { const k = 4.4, cw = 600; const r = B.banshee({ x: cw / 2 - 40, y: PH - 200, k, view: "side", state: "glide", light: "N", t, owner: "sheet.glide" });
    s += cell(2600, y, cw, PH, BG.N, `<line x1="10" y1="${PH - 200}" x2="${cw - 10}" y2="${PH - 200}" stroke="#4a5a9a" stroke-width="2"/>` + r.svg, "shots 13, 27: the glide (profile, N)", "stoop 0.4, leaning 8 into the travel"); }
  y += PH;
  // ---- 5. frame 0
  s += head(0, y, SW, 60, "Frame 0 (SET 2 + Nora + her) at t 0 and at 2.2 s (wail 0.5, fog 0.7), next to Sol's frame 0 and the wail close-up; full size: frame0-full-v1.jpg"); y += 60;
  s += box(0, y, 540, 960, `<g transform="scale(0.5)">${frame0(0, { id: "a" })}</g>`);
  s += box(540, y, 540, 960, `<g transform="scale(0.5)">${frame0(2.2, { id: "b" })}</g>`);
  s += crop(1080, y, 660, 960, "2-frame0", [0, 0, 1024, 1536], "frame 0");
  { const h = B.bansheeGlass({ x: 560, y: 380, k: 20, t: 2.2, wail: 0.5, press: 0.6, fog: 0.7, hairSpread: 0.7, headTilt: -6, lookY: -0.6, pane: { x0: 40, y0: -80, x1: 1060, y1: 960 }, owner: "sheet.glass" });
    s += cell(1740, y, 760, 960, "#1c2550", `<svg x="0" y="0" width="760" height="960" viewBox="180 0 760 960">${h.svg}</svg>`, "the glass close: wail .5, pressed, fog ring, spread hair"); }
  s += crop(2500, y, 700, 960, "3-wail", [230, 0, 600, 1060], "wail close");
  y += 960;
  SHEET_H = y;
  return s;
}
let SHEET_H = 7000;

// ---------------------------------------------------------------- phone: 1080 x 1920 frames at 360 x 640
const PHONE = [
  ["frame 0 (t 0)", () => frame0(0, { id: "p0" })],
  ["2.2 s: wail .5", () => frame0(2.2, { id: "p1" })],
  ["31: eyes on Nora", () => glassClose(0, -0.4, 0)],
  ["31: slid to the chair", () => glassClose(0.9, 0, 6)],
  ["22: the scream in the gap", () => screamGap()],
  ["4: hand on the glass", () => handGlass()],
  ["18: fingers through the gap", () => fingersGap()],
  ["21: the snap on the comb", () => snapComb()],
  ["3: at the window, outside", () => windowOut()],
  ["26: far in the mist", () => farMist()],
  ["8: the day lure", () => dayLure()],
  ["20: the open trap", () => openTrap()],
];
function glassClose(look, lookY, tilt) {   // the frame at most 44 cm wide at the glass: her face about half the frame width
  const k = 1080 / 44, h = B.bansheeGlass({ x: 540, y: 900, k, t: 1, wail: 0, press: 1, fog: 0.15, hairSpread: 0.85, headTilt: tilt, look, lookY, pane: { x0: -40, y0: -200, x1: 1120, y1: 2000 }, owner: "phone.glass" });
  return rect(0, 0, 1080, 1920, "#1c2550") + `<circle cx="930" cy="160" r="70" fill="#e8eef8" opacity="0.85"/>` + h.svg + rect(0, 0, 1080, 1920, "#9fb6e8", `opacity="0.06"`);
}
function screamGap() {   // face 60 % of the frame width, eyes below y 780, chin above 1700; the 19 cm gap between the casement and the frame
  const k = 648 / 20.5, gap = 19 * k, gx = 540 - gap / 2;
  const h = B.bansheeHead({ x: 540, y: 875, k, view: "front", light: "O", wail: 1, t: 0.4, lookY: -0.2, look: -0.2, body: true, hairLen: 70, owner: "phone.scream" });
  return rect(0, 0, 1080, 1920, "#1c2550") + h.svg + rect(0, 0, gx, 1920, "#7a4e34", `stroke="${INK}" stroke-width="4"`) + rect(gx + gap, 0, 1080 - gx - gap, 1920, "#b07a4a", `stroke="${INK}" stroke-width="4"`) + rect(gx - 40, 0, 26, 1920, "#5a3424") + rect(0, 1760, 1080, 160, "#6a4a3a", `stroke="${INK}" stroke-width="4"`);
}
function handGlass() {   // frame 54 cm wide: hand 540 px high; the forearm goes down behind the sill
  const k = 20, h = B.bansheeHand({ x: 560, y: 1330, k, pose: "BH1", light: "G", ang: 0, press: 1, rose: true, fore: 22, ts: 1 });
  return rect(0, 0, 1080, 1920, "#1c2550") + `<circle cx="820" cy="260" r="90" fill="#e8eef8" opacity="0.85"/>` + h.svg + rect(0, 1500, 1080, 420, "#6a4a3a", `stroke="${INK}" stroke-width="4"`) + rect(0, 1500, 1080, 40, "#8a6248") + rect(0, 0, 1080, 1500, "#9fb6e8", `opacity="0.07"`);
}
function fingersGap() {   // palm 150 px or more: frame at most 72 cm wide; the wrist and 12 cm of forearm at the 10 cm gap
  const k = 16, sillY = 1000, gapX = 230;
  let g = rect(0, 0, 1080, 1920, "#4a3436") + rect(0, sillY - 700, 1080, 700, "#e0a060", `opacity="0.35"`) + rect(0, sillY, 1080, 120, "#7a5a44", `stroke="${INK}" stroke-width="4"`) + rect(0, sillY + 120, 1080, 900, "#3a2a2c");
  g += rect(gapX - 80 - 10, 0, 80 + 20, sillY, "#1c2550") + rect(gapX - 80 - 130, 0, 120, sillY + 12, "#7a4e34", `stroke="${INK}" stroke-width="4"`) + rect(gapX + 10, 0, 160, sillY + 12, "#8a5a3a", `stroke="${INK}" stroke-width="4"`);
  return g + B.bansheeHand({ x: gapX + 30, y: sillY + 30, k, pose: "BH3", light: "O", ang: 90, lift: [0, 0, 1], fore: 16, sleeve: true, stripDir: [0, 1], turn: { yaw: 0, pitch: 0 } }).svg;
}
function snapComb() { const k = 18; return rect(0, 0, 1080, 1920, "#3a2a3c") + rect(0, 1150, 1080, 770, "#6a4a3a") + B.bansheeHand({ x: 540, y: 1240, k, pose: "BH4", snap: 1, light: "O", comb: { light: "W", hairs: "white", hairLen: 14 }, combRot: -12, fore: 16, ts: -1 }).svg; }
function openTrap() { const k = 18; return rect(0, 0, 1080, 1920, "#3a2a3c") + rect(0, 1150, 1080, 770, "#6a4a3a") + B.bansheeHand({ x: 540, y: 1300, k, pose: "BH4", light: "O", fore: 18, ts: -1 }).svg; }
function windowOut() {
  const k = 4.6, ox = 560, oy = 1640, yaw = 120, P0 = B.bansheePosture({ state: "window" }), wallZ = P0.hc[2] + 10.5;
  const r = B.banshee({ x: ox, y: oy, k, view: yaw, state: "window", light: "N", t: 1, W: { R: [-22, 199, wallZ - 6] }, E: { R: [-1, 0.2, -0.6] }, hand: { R: "BH2", L: "BH9" }, handTurn: { R: { yaw: 180, pitch: -70 } }, warmRim: "#ffb061", warmSide: 1, mist: 0.3, owner: "phone.window" });
  return rect(0, 0, 1080, 1920, "#27336b") + windowWall(k, ox, oy, yaw, wallZ, 0) + rect(0, oy, 1080, 400, "#2a3468") + r.svg;
}
function farMist() { const r = B.bansheeFar({ x: 640, y: 1080, k: 1.3, t: 1, owner: "phone.far" }); return rect(0, 0, 1080, 1920, "#1c2550") + rect(0, 900, 1080, 400, "#3a4a80") + rect(0, 1000, 1080, 200, "#6b7cb4", `opacity="0.8"`) + rect(0, 1200, 1080, 720, "#222c5c") + `<path d="M0,1100 L300,1060 L330,1200 L0,1260 Z" fill="#141a3c"/><path d="M1080,1080 L840,1050 L800,1210 L1080,1240 Z" fill="#141a3c"/>` + r.svg; }
function dayLure() { const k = 3.8, ox = 560, oy = 1500; return rect(0, 0, 1080, 1920, "#c9cbc4") + rect(0, oy - 40, 1080, 600, "#9aa596") + rect(0, oy + 60, 1080, 200, "#7f98a6") + `<path d="M${ox - 30 * k},${oy} Q${ox - 34 * k},${oy - 40 * k} ${ox},${oy - 42 * k} Q${ox + 34 * k},${oy - 40 * k} ${ox + 30 * k},${oy} Z" fill="#8a8f86" stroke="${INK}" stroke-width="3"/>` + B.bansheeDay({ x: ox, y: oy, k, rake: 0.5, headTurn: 10, t: 1, mist: 0.33 }).svg; }
function phone() {
  let s = ""; B.resetIds(); BS.resetIds(); BS.lightState("night-calm"); s += BS.defs();
  PHONE.forEach(([lab, fn], i) => { const x = (i % 6) * 360, y = Math.floor(i / 6) * 680; s += box(x, y, 360, 640, `<g transform="scale(${1 / 3})">${fn()}</g>`) + rect(x, y + 640, 360, 40, "#15111d") + txt(x + 8, y + 667, lab, 17, 700); });
  return s;
}

// ---------------------------------------------------------------- check: one pose per second (headcheck / armcheck)
const CHECK = [
  ...["front", "3q", "side", "back"].map((v) => () => B.banshee({ x: 540, y: 1600, k: 5, view: v, state: "sheet", owner: `check.${v}` }).svg),
  () => B.banshee({ x: 540, y: 1600, k: 5, view: 140, state: "window", light: "N", W: { R: [-22, 199, 71.8] }, E: { R: [-1, 0.2, -0.6] }, hand: { R: "BH2" }, owner: "check.window" }).svg,
  () => B.banshee({ x: 540, y: 1600, k: 5, view: "side", state: "glide", light: "N", owner: "check.glide" }).svg,
  () => B.bansheeFar({ x: 540, y: 1600, k: 5, owner: "check.far" }).svg,
  () => B.bansheeDay({ x: 540, y: 1600, k: 5, rake: 0.5 }).svg,
  ...[0, 0.5, 1].map((w) => () => B.bansheeHead({ x: 540, y: 700, k: 14, wail: w, light: "G", owner: `check.head${w}` }).svg),
  () => B.bansheeHead({ x: 540, y: 700, k: 14, wail: 1, view: "side", light: "G", owner: "check.headSide" }).svg,
  () => frame0(0),
];
export const W = MODE === "sheet" ? SW : MODE === "phone" ? 6 * 360 : 1080;
export const H = MODE === "sheet" ? 6580 : MODE === "phone" ? 2 * 680 : 1920;
export const DUR = MODE === "check" ? CHECK.length : 1;
export const TIMELINE = MODE === "check" ? CHECK.map((_, i) => ({ id: `pose${i}`, at: i, end: i + 1 })) : [{ id: "sheet", at: 0, end: 1 }];
export function draw(t) {
  let body;
  if (MODE === "sheet") body = sheet();
  else if (MODE === "phone") body = phone();
  else if (MODE === "frame0") { B.resetIds(); BS.resetIds(); BS.lightState("night-calm"); body = BS.defs() + frame0(0); }
  else { B.resetIds(); BS.resetIds(); BS.lightState("night-calm"); body = BS.defs() + rect(0, 0, 1080, 1920, "#8d8b94") + CHECK[Math.min(CHECK.length - 1, Math.floor(t))](); }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${rect(0, 0, W, H, "#15111d")}${body}</svg>`;
}
export function probe() { return { faces: [], captions: [] }; }
