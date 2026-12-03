// Banshee sets, props and light: the sheet scene for lib/legend-banshee-sets.mjs (BS). One still per cell, t = index + 0.5.
//   node tools/svg2d/render.mjs tools/svg2d/scenes/banshee-sheet.mjs out/banshee/sets.mp4 --stills $(seq -s, 0.5 1 N.5) --dir out/banshee/sets
//   then the sheets (python3 + PIL; the script is exported below as COMPOSE; ids.txt = IDS):
//   node -e "import('./tools/svg2d/scenes/banshee-sheet.mjs').then(m=>{require('fs').writeFileSync('out/banshee/sets/ids.txt',m.IDS);process.stdout.write(m.COMPOSE)})" > /tmp/compose.py && python3 /tmp/compose.py out/banshee/sets /mnt/project-files/videos/folklore-legend/banshee/design
//   (or: node tools/svg2d/scenes/banshee-sheet.mjs --make [dir] runs all of it).
// Cells 0.. = the sets in their light states (CELLS), the last cell = the props sheet. Cell "s2-frame0" is also frame0-set-v1 (with the placeholders).
import * as BS from "../lib/legend-banshee-sets.mjs";
import { P, INK, mix } from "../lib/legend.mjs";
export const W = 1080, H = 1920, FPS = 30, DUR = 60;
const svg = (b, grade = true) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${BS.defs()}${b}${grade ? BS.grade() : ""}${BS.vignette()}</svg>`;
const roomAll = (r, mid = "") => r.outside + mid.replace("@BEHIND", "") + r.back + r.front + r.light;
const room = (name, cam, over = {}) => (t) => { const p = BS.lightState(name); return roomAll(BS.room(cam, t, { ...p, ...over })); };
const label = (x, y, txt, sz = 22, fill = "#ffe8c8", anchor = "middle") => `<text x="${x}" y="${y}" font-family="DejaVu Sans, sans-serif" font-size="${sz}" fill="${fill}" text-anchor="${anchor}">${txt}</text>`;
// look-at camera for the props cells: from [x,y,z] at [x,y,z], lens f; the target lands at (W/2, cy)
const look = (from, to, f, cy) => { const dx = to[0] - from[0], dz = to[2] - from[2], yaw = Math.atan2(dx, dz) * 180 / Math.PI, d = Math.hypot(dx, dz), s = f / d; return { x: from[0], y: from[1], z: from[2], yaw, f, h0: cy - (from[1] - to[1]) * s }; };

// ---- frame 0 placeholders (sheet only, NOT in the lib): her face + hair curtain behind the glass, Nora in the bed, at the F0 numbers
function frame0(name = "night-calm", over = {}) {
  return (t) => {
    BS.resetIds(); const cam = BS.frame0Cam(0), p = BS.lightState(name), r = BS.room(cam, t, { ...p, fog: 0.1, ...over }), w = r.window, fc = w.face;
    // her: ONE hair curtain over the clear pane (765 x 654), a pale face 349 x 510 tilted 12 deg at (505, 830), crown y 575, chin y 1085 shut
    let her = `<path d="M170,540 L910,540 L920,1250 L165,1250 Z" fill="#c8d2f0" opacity="0.5"/>`;
    for (let i = 0; i < 26; i++) { const x = 175 + i * 29; her += `<path d="M${x},530 Q${x + 10 * Math.sin(i)},880 ${x + 14 * Math.cos(i * 2)},1230" stroke="#eef2ff" stroke-width="9" fill="none" opacity="0.75"/>`; }
    her += `<g transform="rotate(12 ${fc.x} ${fc.y})"><ellipse cx="${fc.x}" cy="${fc.y}" rx="174" ry="255" fill="#ffffff" stroke="${INK}" stroke-width="3"/><circle cx="${fc.x - 70}" cy="${fc.y - 40}" r="14" fill="#2a3060"/><circle cx="${fc.x + 70}" cy="${fc.y - 40}" r="14" fill="#2a3060"/></g><text x="${fc.x}" y="${fc.y + 120}" font-family="DejaVu Sans" font-size="26" fill="#6a6a90" text-anchor="middle">placeholder: her face</text>`;
    her = `<g clip-path="url(#bsClipAp)">${her}</g>`;
    const nx = 300, ny = 1590, nora = `<g transform="rotate(-20 ${nx} ${ny})"><ellipse cx="${nx}" cy="${ny}" rx="330" ry="250" fill="#a84a28" opacity="0.9"/><ellipse cx="${nx}" cy="${ny}" rx="150" ry="180" fill="#f0c8a0" stroke="${INK}" stroke-width="3"/></g><circle cx="${nx - 40}" cy="${ny - 15}" r="11" fill="#fff"/><circle cx="${nx + 40}" cy="${ny - 15}" r="11" fill="#fff"/><ellipse cx="455" cy="1800" rx="54" ry="48" fill="#f0c8a0" stroke="${INK}" stroke-width="3"/><text x="${nx}" y="${ny + 230}" font-family="DejaVu Sans" font-size="24" fill="#ffe8c8" text-anchor="middle">placeholder: Nora</text>`;
    const clip = `<clipPath id="bsClipAp"><path d="${w.clip}"/></clipPath>`;
    return svg(r.outside + clip + her + r.back + nora + r.front + r.light, false);
  };
}
const ext = (name, cam, over = {}) => (t) => { const p = BS.lightState(name); const r = BS.exterior(cam, t, { ...p, ...over }); return r.back + r.front + r.light; };
const stile = (cam, over = {}) => (t) => { BS.mood("day"); const r = BS.stile(cam, t, over); return r.back + r.front + r.light; };
const street = (cam, over = {}, extra = () => "") => (t) => { BS.mood(0); const r = BS.street(cam, t, over); return r.back + extra(r) + r.front + r.light; };

export const CELLS = [
  { id: "s1-night-calm-wide", label: "SET1 cottage night-calm, wide", draw: room("night-calm", BS.CAM.wide) },
  { id: "s1-night-calm-hearth", label: "SET1 night-calm, hearth + chair", draw: room("night-calm", BS.CAM.hearth, { rock: 4 }) },
  { id: "s1-night-calm-bed", label: "SET1 night-calm, bed + window (candle lit)", draw: room("night-calm", BS.CAM.bed, {}) },
  { id: "s2-frame0", label: "SET2 frame 0 W (placeholders at F0 numbers)", draw: null, special: frame0("night-calm"), grade: false },
  { id: "s2-frame0-f", label: "SET2 frame 0 in F (candle out: cold pane patch)", draw: null, special: frame0("night-threat", { rim: 1 }), grade: false },
  { id: "s2-frame0-e", label: "SET2 frame 0 in E (embers + moon)", draw: null, special: frame0("embers"), grade: false },
  { id: "s1-threat-bed", label: "SET1 night-threat, window shut, fog .4, latch up", draw: room("night-threat", BS.CAM.bed, { fog: 0.4, latch: 0.5, rattle: 0.6, swing: 1 }) },
  { id: "s1-threat-crack", label: "SET1 night-threat, open .12 (10 cm), streaks", draw: room("night-threat", BS.CAM.bed, { open: 0.12, latch: 1, streaks: 0.8, fog: 0.2, lean: 1, candle: 0.8, smoke: 0 }) },
  { id: "s1-threat-tongs", label: "SET1 open .3 (tongs gap), candle out + smoke", draw: room("night-threat", BS.CAM.bed, { open: 0.3, latch: 1, candle: 0, smoke: 0.4 }) },
  { id: "s1-threat-hearth", label: "SET1 night-threat, fire guttering", draw: room("night-threat", BS.CAM.hearth, { rock: 0 }) },
  { id: "s1-relief", label: "SET1 relief (shot 25), fire back up", draw: room("relief", BS.CAM.hearth, { rock: 3 }) },
  { id: "s1-silence", label: "SET1 silence (shots 31, 37), fire low red", draw: room("silence", BS.CAM.wide, { open: 0.3 }) },
  { id: "s1-silence-bed", label: "SET1 silence, window, far shape in field (26)", draw: room("silence", BS.CAM.bed, { faraway: 1, mistW: 1.3, open: 0, noPatch: false }) },
  { id: "s1-embers", label: "SET1 E embers + moon (end of 36-37)", draw: room("embers", BS.CAM.bed, { open: 0.3, latch: 1 }) },
  { id: "s1-morning", label: "SET1 morning (shots 38-39): sun shaft, empty chair", draw: room("morning", BS.CAM.chair, { rock: 5 }), grade: false },
  { id: "s1-morning-wide", label: "SET1 morning wide", draw: room("morning", BS.CAM.wide, { rock: 5 }), grade: false },
  { id: "s3-ext-wide", label: "SET3 exterior night-calm wide (13)", draw: ext("night-calm", BS.CAM.ext, { passes: 0 }) },
  { id: "s3-ext-passes", label: "SET3 exterior threat, passes 1.5", draw: ext("night-threat", BS.CAM.ext, { passes: 1.5 }) },
  { id: "s3-ext-win", label: "SET3 window close (3), lit", draw: ext("night-calm", BS.CAM.extWin, {}) },
  { id: "s3-ext-win-threat", label: "SET3 window close, threat (mist tinted)", draw: ext("silence", BS.CAM.extWin, {}) },
  { id: "s4-stile", label: "SET4 stile in day mist (6-9)", draw: stile(BS.CAM.stile), grade: false },
  { id: "s4-comb", label: "SET4 top step close (6)", draw: stile(BS.CAM.comb), grade: false },
  { id: "s4-stream", label: "SET4 stream (8)", draw: stile(BS.CAM.stream), grade: false },
  { id: "s4-empty", label: "SET4 stile empty, hand spot (9)", draw: stile(BS.CAM.stileEmpty), grade: false },
  { id: "s5-street", label: "SET5 your street, wide (40)", draw: street(BS.CAM.street, {}), grade: false },
  { id: "s5-street-comb", label: "SET5 comb spot + hair in the puddle (41)", draw: street(BS.CAM.streetClose, { hair: 1 }, (r) => `<g opacity="0.9"><rect x="${r.slots.comb.x - 165}" y="${r.slots.comb.y - 20}" width="330" height="40" rx="8" fill="#e8ecf8" stroke="${INK}" stroke-width="3"/></g>`), grade: false },
  { id: "s5-street-far", label: "SET5 pale shape slot 220 px (42)", draw: street(BS.CAM.street, { far: 1 }, (r) => `<rect x="${r.slots.far.x - 30}" y="${r.slots.far.y - 220}" width="60" height="220" rx="26" fill="#e8ecf8" opacity="0.9"/>`), grade: false },
];

// ---- MISSING sheet (3 Dec 2026): the set-side APIs of SHOT-SPEC "MISSING API" 1, 4, 6, 8, 9, each in its shot's framing, 3 time steps. BANSHEE_SHEET=missing selects it (one still per cell, t = index + 0.5):
//   BANSHEE_SHEET=missing node tools/svg2d/render.mjs tools/svg2d/scenes/banshee-sheet.mjs out/banshee/missing.mp4 --stills $(seq -s, 0.5 1 26.5) --dir out/banshee/missing
//   then COMPOSE_MISSING (node -e "import('./tools/svg2d/scenes/banshee-sheet.mjs').then(m=>process.stdout.write(m.COMPOSE_MISSING))" > /tmp/cm.py; python3 /tmp/cm.py out/banshee/missing <dir>/missing-apis-sets-v1.jpg)
const MISSING_MODE = typeof process !== "undefined" && process.env && process.env.BANSHEE_SHEET === "missing";
const K12 = { x: 0.75, y: 1, z: 1.75, yaw: -47.66, f: 1682, h0: 945 }, K27 = { x: -0.15, y: 1.1, z: 1.95, yaw: 46.2, f: 1478, h0: 945 }, K16 = { x: 0.3, y: 1.05, z: 2.6, yaw: -42.7, f: 1876, h0: 849 };
const K17 = { x: 1.6, y: 1.25, z: 3.5, yaw: 75.82, f: 1671, h0: 809 }, K18 = { x: 2.05, y: 1.55, z: 3.6, yaw: 88.24, f: 975, h0: 307 }, K15a = { x: 2.2, y: 1.1, z: 3.62, yaw: 90, f: 1430, h0: 956 }, K38b = { x: 0.4, y: 1.05, z: 2, yaw: -45, f: 1810, h0: 800 };
const lerpN = (a, b, u) => a + (b - a) * u;
const C13 = (u) => ({ ...BS.CAM.ext, x: lerpN(-2.0, -0.6, u / 1.85) });
const knock = (ps) => ps.map((p, i) => ({ u: 0.944 + [0, 0.012, -0.008][i], v: 0.067 + [0, 0.01, 0.018][i], p, size: 1.5 }));
const gwet = (ps) => (t) => { BS.resetIds(); const p = BS.lightState("night-calm"), r = BS.room(K15a, t, { ...p, wetDots: knock(ps) }); const hand = `<g clip-path="url(#bsClipAp15)"><path d="M470,1180 Q540,1070 640,1090 L660,1230 Q560,1290 470,1250 Z" fill="#e8ecf8" stroke="${INK}" stroke-width="3"/></g>`;
  return svg(r.outside + `<clipPath id="bsClipAp15"><path d="${r.window.clip}"/></clipPath>` + hand + r.back + r.front + r.light); };
const roomM = (name, cam, over) => (t) => { const p = BS.lightState(name); return roomAll(BS.room(cam, t, { ...p, ...over })); };
export const MISSING = [
  ...[[0.38, 0.3], [0.47, 0.9], [0.56, 1.5]].map(([ps, u]) => ({ id: "13a", label: `1 shadow, 13a exterior wall, pass ${ps}`, draw: ext("night-threat", C13(u), { passes: 1 + u / 1.85, shadowPass: ps, shadow: { plane: "ext", dir: 1, h: 200 } }) })),
  ...[0.15, 0.5, 0.85].map((ps) => ({ id: "13b", label: `1 shadow, 13b left wall (K12 sees it), pass ${ps}`, draw: roomM("night-calm", K12, { shadowPass: ps, shadow: { plane: "left", dir: -1, h: 210, from: 5.8, to: 2.6 } }) })),
  ...[0.5, 0.65, 0.8].map((ps) => ({ id: "27", label: `1 lock shadows, 27, pass ${ps}`, draw: roomM("night-threat", K27, { gutter: 1, shadowPass: ps, shadow: { plane: "back", dir: 1, h: 230, part: "locks" } }) })),
  ...[0.12, 0.35, 0.7].map((sp) => ({ id: "16", label: `8 sparks, 16 hearth, burst ${sp}`, draw: roomM("night-calm", K16, { fire: 1, gutter: 0, sparks: sp }) })),
  ...[0.2, 0.5, 0.8].map((b) => ({ id: "17", label: `6 breath, 17 gap, p ${b}`, draw: roomM("night-threat", K17, { open: 0.12, latch: 1, candle: 0, smoke: 0.3, lean: 1, breath: b }) })),
  ...[[0.3, 2.6], [0.7, -1.6], [1.1, 0.7]].map(([tt, rk]) => ({ id: "38b", label: `4 shawl + thread, 38b, rock ${rk}`, draw: (t) => roomM("morning", K38b, { empty: true, rock: rk, sun: 1, dust: 1 })(tt + t * 0) })),
  ...[0.2, 0.6, 1].map((w) => ({ id: "9b", label: `9 wet stile, 9b, p ${w}`, draw: stile(BS.CAM.stileEmpty, { wet: w }), grade: false })),
  ...[[0.05, -1, -1], [0.3, 0.05, -1], [0.7, 0.35, 0.05]].map((ps, i) => ({ id: "15a", label: `9 wet dots, 15a, ${i + 1} to 3 knocks`, draw: null, special: gwet(ps), grade: false })),
  ...[0.25, 0.6, 1].map((w) => ({ id: "18", label: `9 wet sill streak + floor drop, 18, p ${w}`, draw: roomM("night-threat", K18, { open: 0.12, wetSill: w, drops: { x: 2.42, z: 3.62, p: w * 0.9, n: Math.round(w * 3) } }) })),
];
const fn = (c) => c.special ? c.special : (t) => svg(c.draw(t), c.grade !== false);

// ---- the props sheet: 3 columns x 6 rows of 360 x 320 cells
function propsSheet(t) {
  BS.resetIds(); BS.mood(0);
  const M = BS.M, cw = 360, ch = 320; let s = `<rect width="${W}" height="${H}" fill="${M.sky0}"/>`;
  const slot = (i) => ({ x: (i % 3) * cw, y: Math.floor(i / 3) * ch, cx: (i % 3) * cw + cw / 2, cy: Math.floor(i / 3) * ch + ch / 2 });
  const slots = Array.from({ length: 18 }, (_, i) => slot(i));
  slots.forEach((c, i) => { s += `<clipPath id="pc${i}"><rect x="${c.x + 5}" y="${c.y + 5}" width="${cw - 10}" height="${ch - 10}" rx="12"/></clipPath><rect x="${c.x + 5}" y="${c.y + 5}" width="${cw - 10}" height="${ch - 10}" rx="12" fill="${mix(M.sky1, M.whitewash, 0.18)}" stroke="${INK}" stroke-width="3"/>`; });
  const cell = (i, body, txt) => { const c = slots[i]; s += `<g clip-path="url(#pc${i})">${body}</g>` + label(c.cx, c.y + ch - 12, txt, 15); };
  const world = (i, fn2, from, to, f, extra = "") => { const c = slots[i], cam = look(from, to, f, c.cy - 8); cam.x -= 0; const body = `<g transform="translate(${c.cx - W / 2},0)">${fn2(cam)}</g>`; cell(i, body, extra); };
  const dim = `<rect width="${W}" height="${H}" fill="#000" opacity="0"/>`;
  cell(0, BS.prop("hearth", slots[0].cx, slots[0].y + 292, 1.12, { fire: 1, gutter: 0 }, t), "hearth: stone, turf fire, crane, kettle, basket");
  cell(1, BS.prop("hearth", slots[1].cx, slots[1].y + 292, 1.12, { fire: 0.3, gutter: 1 }, t), "turf fire low and guttering (silence)");
  cell(2, BS.prop("kettle", slots[2].cx - 70, slots[2].y + 90, 4.4, { fire: 1 }, t) + BS.prop("kettle", slots[2].cx + 85, slots[2].y + 90, 3.2, { fire: 0.2 }, t), "black kettle on its chain: lit | dim");
  cell(3, BS.prop("dresser", slots[3].cx, slots[3].y + 300, 1.45, { rattle: 0 }, t), "dresser: 6 plates, 4 cups on hooks");
  cell(4, BS.prop("dresser", slots[4].cx, slots[4].y + 300, 1.45, { rattle: 1 }, 1.37), "dresser rattling (cups jitter 2-3 px)");
  cell(5, BS.prop("cross", slots[5].cx - 70, slots[5].y + 20, 7.5, { swing: 0 }, t) + BS.prop("cross", slots[5].cx + 70, slots[5].y + 20, 7.5, { swing: 12 }, t), "Saint Brigid's cross: still | swinging");
  cell(6, BS.prop("candle", slots[6].cx - 110, slots[6].y + 230, 17, { lit: 1, lean: 0 }, t) + BS.prop("candle", slots[6].cx, slots[6].y + 230, 17, { lit: 1, lean: 1 }, t) + BS.prop("candle", slots[6].cx + 110, slots[6].y + 230, 17, { lit: 0, smoke: 0.4 }, t), "tallow stub on tin saucer: lit | leans | out");
  cell(7, BS.prop("plate", slots[7].cx - 70, slots[7].cy - 10, 5.6, {}, t) + BS.prop("cup", slots[7].cx + 80, slots[7].cy - 40, 12, {}, t), "plate 24 cm | cup 7 cm");
  cell(8, BS.prop("window", slots[8].cx - 80, slots[8].y + 30, 3.7, { latch: 0 }, t) + BS.prop("window", slots[8].cx + 95, slots[8].y + 30, 2.2, { latch: 1 }, t), "window wood: drop bar down | up");
  world(9, (cam) => BS.WORLD.chair(cam, t, { rock: 6 }), [BS.CHAIR.X + 1.5, 1.3, BS.CHAIR.Z - 2.6], [BS.CHAIR.X, 0.6, BS.CHAIR.Z], 750, "rocking chair + knitted blanket (rock 6)");
  world(10, (cam) => BS.WORLD.chair(cam, t, { rock: 0, empty: true }), [BS.CHAIR.X + 1.3, 1.3, BS.CHAIR.Z - 2.2], [BS.CHAIR.X, 0.55, BS.CHAIR.Z], 700, "empty chair (shot 38: people lib lays shawl + thread)");
  world(11, (cam) => BS.WORLD.bed(cam, t, {}), [0.4, 1.6, 1.4], [1.9, 0.55, 3.8], 480, "box bed: patchwork quilt, flat pillow");
  world(12, (cam) => BS.WORLD.bucket(cam, t, {}) + BS.WORLD.stool(cam, t, { X: BS.BUCKET.X + 0.55, Z: BS.BUCKET.Z }), [BS.BUCKET.X + 0.3, 1.3, BS.BUCKET.Z - 2.4], [BS.BUCKET.X + 0.27, 0.15, BS.BUCKET.Z], 420, "bucket | three-legged stool");
  world(13, (cam) => BS.WORLD.rug(cam, t, {}), [BS.RUG.X, 2.0, BS.RUG.Z - 2.2], [BS.RUG.X, 0, BS.RUG.Z], 380, "rag rug");
  world(14, (cam) => BS.WORLD.bed(cam, t, { part: "all" }), [2.3, 1.8, 2.2], [1.9, 0.6, 3.8], 330, "bed from the foot: quilt squares, pillow");
  { const c = slots[15], names = ["whitewash", "whitewashS", "stone", "stoneS", "thatch", "thatchS", "wood", "fire", "rim", "grass", "moon", "mist"]; let b = "";
    const col = (th, k) => { BS.mood(th); return BS.M[k]; };
    for (let r = 0; r < 3; r++) names.forEach((k, j) => { b += `<rect x="${c.x + 14 + (j % 6) * 55}" y="${c.y + 30 + r * 94 + (j >= 6 ? 0 : 0)}" width="50" height="40" rx="6" fill="${col([-1, 0, 1][r], k)}" stroke="${INK}" stroke-width="2"/>`; });
    // two rows of 6 per mood would overflow: draw the 12 colours in 2 rows of 6 for the three moods side by side in bands
    b = ""; [-1, 0, 1].forEach((th, r) => names.forEach((k, j) => { b += `<rect x="${c.x + 12 + (j % 6) * 56}" y="${c.y + 26 + r * 96 + Math.floor(j / 6) * 38}" width="52" height="34" rx="5" fill="${col(th, k)}" stroke="${INK}" stroke-width="2"/>`; }));
    BS.mood(0); cell(15, b, "MOODS: warm (-1) / calm (0) / threat (1)"); }
  { let b = ""; const c = slots[16]; BS.mood("day"); const dn = ["sky0", "sky4", "grass", "grassS", "stone", "stoneS", "mist", "wood"]; dn.forEach((k, j) => { b += `<rect x="${c.x + 12 + (j % 4) * 85}" y="${c.y + 40 + Math.floor(j / 4) * 70}" width="78" height="60" rx="6" fill="${BS.M[k]}" stroke="${INK}" stroke-width="2"/>`; }); BS.mood("morn"); ["sky0", "sky4", "whitewash", "whitewashS", "stone", "wood", "sun", "grass"].forEach((k, j) => { b += `<rect x="${c.x + 12 + (j % 4) * 85}" y="${c.y + 190 + Math.floor(j / 4) * 55}" width="78" height="46" rx="6" fill="${BS.M[k]}" stroke="${INK}" stroke-width="2"/>`; }); BS.mood(0); cell(16, b, "DAY (top) and MORN (bottom) tables"); }
  { let b = ""; const c = slots[17]; for (let k = 0; k < 5; k++) b += `<circle cx="${c.cx - 120 + k * 60}" cy="${c.cy - 30}" r="${6 + k * 4}" fill="${BS.M.fire}" opacity="${0.2 + k * 0.18}"/>`; b += `<ellipse cx="${c.cx}" cy="${c.cy + 70}" rx="130" ry="65" fill="url(#bsPool)" opacity="0.9"/>`; b += label(c.cx, c.y + 60, "fire pool: 260 px wide at 2:1 (floor ellipse)", 14); cell(17, b, "pool size reference (screen-blend)"); }
  return svg(s, false);
}
export function draw(t) {
  const k = Math.floor(t + 1e-6); BS.resetIds();
  if (MISSING_MODE) { const c = MISSING[Math.min(k, MISSING.length - 1)]; return fn(c)(1.3 + k * 0.37); }
  if (k >= CELLS.length) return propsSheet(1.3);
  const c = CELLS[k]; return fn(c)(1.3 + k * 0.37);
}
export const IDS = (MISSING_MODE ? MISSING : CELLS).map((c) => `${c.id}|${c.label}`).join("\n");
export const COMPOSE_MISSING = String.raw`
import sys, glob, os
from PIL import Image, ImageDraw, ImageFont
src, dst = sys.argv[1], sys.argv[2]
font = lambda n: ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", n)
files = sorted(glob.glob(os.path.join(src, "missing-*.png")), key=lambda f: float(os.path.basename(f)[8:-4]))
ims = [Image.open(f).convert("RGB") for f in files]
labels = [l for l in open(os.path.join(src, "ids.txt")).read().splitlines()]
cw, ch, lab, cols = 270, 480, 34, 6
rows = (len(ims) + cols - 1) // cols
sheet = Image.new("RGB", (cols * (cw + 6) + 6, rows * (ch + lab + 6) + 6), (16, 14, 28)); d = ImageDraw.Draw(sheet)
for i, im in enumerate(ims):
    x = 6 + (i % cols) * (cw + 6); y = 6 + (i // cols) * (ch + lab + 6)
    sheet.paste(im.resize((cw, ch), Image.LANCZOS), (x, y))
    sid, txt = labels[i].split("|", 1)
    d.text((x + 2, y + ch + 2), "shot " + sid, fill=(255, 232, 200), font=font(12)); d.text((x + 2, y + ch + 17), txt[:44], fill=(160, 200, 255), font=font(11))
sheet.save(dst, quality=88); print(dst, os.path.getsize(dst) // 1024, "KB", len(ims), "cells")
`
export const COMPOSE = String.raw`
import sys, glob, os
from PIL import Image, ImageDraw, ImageFont
src, dst = sys.argv[1], sys.argv[2]
V = sys.argv[3] if len(sys.argv) > 3 else "v1"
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
    p = os.path.join(dst, name); im.save(p, quality=86); print(name, os.path.getsize(p) // 1024, "KB")
N = len(ids); cw, ch, lab = 300, 533, 36; cols = 6; rows = (N + cols - 1) // cols
sheet = Image.new("RGB", (cols * (cw + 8) + 8, rows * (ch + lab + 8) + 8), (16, 14, 28)); d = ImageDraw.Draw(sheet)
for i in range(N):
    x = 8 + (i % cols) * (cw + 8); y = 8 + (i // cols) * (ch + lab + 8)
    sheet.paste(ims[i].resize((cw, ch), Image.LANCZOS), (x, y)); d.text((x + 2, y + ch + 4), ids[i][1][:46], fill=(255, 232, 200), font=font(13)); d.text((x + 2, y + ch + 20), "%d  mean lum %.1f%%" % (i, L[i] * 100), fill=(160, 200, 255), font=font(12))
save(sheet, "sets-sheet-%s.jpg" % V)
save(ims[N], "props-%s.jpg" % V)
save(ims[[x[0] for x in ids].index("s2-frame0")], "frame0-set-%s.jpg" % V)
M = len(ims); cols = 6; rows = (M + cols - 1) // cols; lab = 48
ph = Image.new("RGB", (cols * 370 + 10, rows * (640 + lab + 10) + 10), (10, 10, 18)); d = ImageDraw.Draw(ph)
for i, im in enumerate(ims):
    x = 10 + (i % cols) * 370; y = 10 + (i // cols) * (640 + lab + 10)
    ph.paste(im.resize((360, 640), Image.LANCZOS), (x, y))
    name = ids[i][0] if i < len(ids) else "props"
    d.text((x + 2, y + 646), name, fill=(255, 232, 200), font=font(15))
    d.text((x + 2, y + 668), "mean luminance %.1f%%" % (L[i] * 100), fill=(160, 220, 255), font=font(16))
save(ph, "phone-%s.jpg" % V)
for i in range(M): print("%2d %-22s %.1f" % (i, ids[i][0] if i < len(ids) else "props", L[i] * 100))
`;
