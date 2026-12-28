// Living-room carpet (Job B / J3): bare carpet plush strokes on #3f131c as a single wrapped tile,
// measured television light map (60x55 digits, 9 colour levels, cached strokes with flicker opacity),
// and deep soft furniture shadows. Drop-in replacement for rustCarpet() in legend-gr-room.mjs.
import * as GR from "./legend-gr-look.mjs";

const { clamp, hash, r1 } = GR;
const P = (x, y) => `${r1(x)},${r1(y)}`;
const r3 = (v) => { const q = Math.round(v * 1000) / 1000; return Object.is(q, -0) ? 0 : q; };

// J3 point 2 bare carpet palette & slant (-.46,+.27 to +.46,-.27)
const C_BARE_BG = "#3f131c";
const BARE_COLS = ["#2e0d14", "#350f17", "#4f1a24", "#5a1f2a"];
const C_BLACK = "#030207";

// J3 point 1 light colours for levels 1..9
const LIGHT_COLS = [
  "#4c1d2b", "#582a40", "#63395a", "#6b4a74", "#70608f",
  "#7674a8", "#7f8ac0", "#8da0d6", "#a9bdec",
];

// Measured television light on the carpet (60 rows x 55 cols, top-left 640,650, cell 12x6)
const CARPET_LIGHT_MAP = [
  "0000000000000000000000000000000000000000000000000000000",
  "0000000000000000000000000000000000000000000000000000000",
  "0000000000000000000000000000000000000000000000111110000",
  "0000000000000000000000000000000000000000000000111110000",
  "0000000000000000000000000000000000000000000000111110000",
  "0000000000000000000000000000000000000000000000111110000",
  "0000000000000000000000000000000000000000000000011110000",
  "0000000000000000000000011111000000000000000000011110000",
  "0000000000000000000000000111121111100000000000011110000",
  "0000000000000000000000000000122233321100000000001110000",
  "0000000000000000000000000000001234432221100000000110000",
  "0000000000001110000000000000000001111122221000000110000",
  "0000000000000000000000121000000000000011222111101110000",
  "0000000000000000000001232110111100000000111111111110000",
  "0000000000000000000001111101333332122211111000011111111",
  "0000000000000000000011100001334442233443222111111111111",
  "0000000000000000000000000001122356543565444332222211111",
  "0000000000000000000000000000001235544455545665444432221",
  "0000000000000000000000000000000001112223446777567664432",
  "0000000000000000000000000000000000000001123555589987753",
  "0000000000000000000000000000000000000000001222357997764",
  "0000000000000000001222113221232211222211112211123444442",
  "0000000000000000001221135433444434567754445543221222221",
  "0000000000000000000000012213433346899876679996444333221",
  "0000000000000000000000000000001123455545568998798787652",
  "0000000001111232210000000000000000112223345678999999993",
  "0000000012334554310000100000000000111234555455799999993",
  "0000000024333332100123322121111112334579998666789999992",
  "0000000022111010012346644343444334578899999999999999970",
  "0000000000000011124768654565686545679998999999999875420",
  "0000000000112221235677434445665578879988776666543211000",
  "0000000022344323334544322223332467654544322211110000000",
  "0000000044553123343212110000000112110100000101112233210",
  "0000000023321121110000000000000000000000123444577676421",
  "0000000000000000000000000000000000001123468999999864200",
  "0000000000000000000000000000000112345557899999996431000",
  "0000000000000000000000000001332357767568998898742100000",
  "0001000000000000000000001235653588656578987874210001110",
  "0011000000000000000001023544333575457777544321000112321",
  "0000000000000000000112233433235653466543211100011122221",
  "0000000000000000000121235655455422344311001233322122221",
  "0000000000000000000011236644453221221000135676421112321",
  "0000000000000000000000012112222210000012458874210112211",
  "0000000000000000000000000000000000001244555421001233110",
  "0000000000000000000000000000000000013454321000123543110",
  "0000000000000012113222110000000011332444310001365521000",
  "0000000000011244334221000000001245421245310002353200000",
  "0000000000133354332000000001222344212343101001110000000",
  "0000001110233321000000000123431111235541000000000000000",
  "0000011101100000000000000124320001356410000000000000000",
  "0000010000000000000000011123200123343100000000000000000",
  "0000000000000000000000223221001344210000000000000000000",
  "0000000000000000000012323200002331000000000000000000000",
  "0000000000000000000233211000000000000000000000000000000",
  "0000000000000000001221000000000000000000000000000000000",
  "0000000000000000101000000000000000000000000000000000000",
  "0000000000000000000000000000000000000000000000000000000",
  "0000000000000000000000000000000000000000000000000000000",
  "0000000000000000000000000000000000000000000000000000000",
  "0000000000000000000000000000000000000000000000000000000",
];

function absPoly(pts) {
  if (!pts.length) return "";
  let d = `M${P(pts[0][0], pts[0][1])}`;
  for (let i = 1; i < pts.length; i++) d += `L${P(pts[i][0], pts[i][1])}`;
  return d + "Z";
}

// Build ONE seamless wrapped SVG <pattern> tile for bare carpet (J3 point 2:
// 5200 strokes on 660x360 area = 0.0218855 strokes/px^2, length 3..7, width 1, same slant -.46,+.27 -> +.46,-.27)
function buildBareCarpetTile({ id, tw, th, scale, seed }) {
  const count = Math.round((tw / scale) * (th / scale) * (5200 / (660 * 360)));
  const buckets = ["", "", "", ""];

  const pushStroke = (b, x0, y0, dx, dy) => {
    const sdy = r1(dy);
    buckets[b] += `M${r1(x0)} ${r1(y0)}l${r1(dx)}${sdy < 0 ? sdy : "," + sdy}`;
  };

  for (let i = 0; i < count; i++) {
    const k = seed + i * 29.3;
    const cx = hash(k + 1.1) * tw;
    const cy = hash(k + 2.7) * th;
    const len = (3 + 4 * hash(k + 4.3)) * scale;
    const b = Math.min(3, Math.floor(hash(k + 7.9) * 4));
    const x0 = cx - 0.46 * len;
    const y0 = cy + 0.27 * len;
    const dx = 0.92 * len;
    const dy = -0.54 * len;
    const x1 = x0 + dx, y1 = y0 + dy;

    pushStroke(b, x0, y0, dx, dy);
    const wrapL = x0 < 1 || x1 < 1;
    const wrapR = x0 > tw - 1 || x1 > tw - 1;
    const wrapT = y0 < 1 || y1 < 1;
    const wrapB = y0 > th - 1 || y1 > th - 1;
    if (wrapL) pushStroke(b, x0 + tw, y0, dx, dy);
    if (wrapR) pushStroke(b, x0 - tw, y0, dx, dy);
    if (wrapT) pushStroke(b, x0, y0 + th, dx, dy);
    if (wrapB) pushStroke(b, x0, y0 - th, dx, dy);
    if (wrapL && wrapT) pushStroke(b, x0 + tw, y0 + th, dx, dy);
    if (wrapL && wrapB) pushStroke(b, x0 + tw, y0 - th, dx, dy);
    if (wrapR && wrapT) pushStroke(b, x0 - tw, y0 + th, dx, dy);
    if (wrapR && wrapB) pushStroke(b, x0 - tw, y0 - th, dx, dy);
  }

  const sw = r1(1 * scale);
  let paths = "";
  for (let b = 0; b < 4; b++) {
    if (buckets[b]) paths += `<path d="${buckets[b]}" fill="none" stroke="${BARE_COLS[b]}" stroke-width="${sw}" stroke-linecap="round"/>`;
  }
  return `<pattern id="${id}" width="${r1(tw)}" height="${r1(th)}" patternUnits="userSpaceOnUse">${paths}</pattern>`;
}

// Soft radial shadow helper (multi-stop smooth falloff, zero hard edge)
function softShadow(defs, cx, cy, rx, ry, a, ang = 0) {
  if (a <= 0.01) return "";
  const id = GR.uid("flsh");
  const tf = `translate(${r1(cx)} ${r1(cy)})${ang ? ` rotate(${r1(ang)})` : ""} scale(1 ${r3(ry / (rx || 1))})`;
  defs.push(
    `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="${r1(rx)}" gradientTransform="${tf}">`
    + `<stop offset="0" stop-color="${C_BLACK}" stop-opacity="${r3(a)}"/>`
    + `<stop offset="0.34" stop-color="${C_BLACK}" stop-opacity="${r3(a * 0.76)}"/>`
    + `<stop offset="0.64" stop-color="${C_BLACK}" stop-opacity="${r3(a * 0.34)}"/>`
    + `<stop offset="0.86" stop-color="${C_BLACK}" stop-opacity="${r3(a * 0.08)}"/>`
    + `<stop offset="1" stop-color="${C_BLACK}" stop-opacity="0"/></radialGradient>`
  );
  const pad = Math.max(rx, ry) * 1.15;
  return `<rect x="${r1(cx - pad)}" y="${r1(cy - pad)}" width="${r1(pad * 2)}" height="${r1(pad * 2)}" fill="url(#${id})"/>`;
}

// Standing carpet base: #3f131c ground, single wrapped bare-carpet stroke tile, soft furniture shadows.
// Built once and cached by legend-gr-room.mjs.
export function carpetBase(polyPts, {
  lightBox = [640, 650, 1300, 1010],
  scale = 1,
  dense = 1,
  seed = 101,
  shadows = null,
} = {}) {
  const xs = polyPts.map((p) => p[0]), ys = polyPts.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const [lx0, ly0, lx1, ly1] = lightBox;
  const lw = Math.max(120, lx1 - lx0), lh = Math.max(100, ly1 - ly0);
  const d = absPoly(polyPts);
  const defs = [];
  const sy = lh / 360;

  const yBack = Math.min(ly0 - 30 * sy, y0 + 22 * scale);
  const yFront = ly1 + 19 * sy;
  const spanY = Math.max(120 * scale, yFront - yBack);

  // 1. Bare carpet ground (#3f131c over foreground/midground, sinking dark toward rear wall)
  const bgId = GR.uid("flbg");
  defs.push(
    `<linearGradient id="${bgId}" gradientUnits="userSpaceOnUse" x1="0" y1="${r1(y0)}" x2="0" y2="${r1(yBack + spanY * 0.24)}">`
    + `<stop offset="0" stop-color="#0a0308"/>`
    + `<stop offset="0.38" stop-color="#22080e"/>`
    + `<stop offset="1" stop-color="${C_BARE_BG}"/></linearGradient>`
  );
  let inner = `<rect x="${r1(x0)}" y="${r1(y0)}" width="${r1(x1 - x0)}" height="${r1(y1 - y0)}" fill="${C_BARE_BG}"/>`
    + `<rect x="${r1(x0)}" y="${r1(y0)}" width="${r1(x1 - x0)}" height="${r1(Math.max(1, yBack + spanY * 0.25 - y0))}" fill="url(#${bgId})"/>`;

  // 2. Bare carpet tile drawn once (5200 strokes per 660x360 area, length 3..7, width 1, slant -.46,+.27 -> +.46,-.27)
  const pid = GR.uid("flb");
  defs.push(buildBareCarpetTile({
    id: pid,
    tw: 220 * scale,
    th: 140 * scale,
    scale,
    seed,
  }));
  inner += `<rect x="${r1(x0)}" y="${r1(y0)}" width="${r1(x1 - x0)}" height="${r1(y1 - y0)}" fill="url(#${pid})"/>`;

  // 3. Soft near-black back & furniture shadows
  const backShId = GR.uid("flbk");
  defs.push(
    `<linearGradient id="${backShId}" gradientUnits="userSpaceOnUse" x1="0" y1="${r1(y0)}" x2="0" y2="${r1(yBack + spanY * 0.19)}">`
    + `<stop offset="0" stop-color="${C_BLACK}" stop-opacity="0.94"/>`
    + `<stop offset="0.34" stop-color="${C_BLACK}" stop-opacity="0.72"/>`
    + `<stop offset="0.68" stop-color="${C_BLACK}" stop-opacity="0.22"/>`
    + `<stop offset="1" stop-color="${C_BLACK}" stop-opacity="0"/></linearGradient>`
  );
  inner += `<rect x="${r1(x0)}" y="${r1(y0)}" width="${r1(x1 - x0)}" height="${r1(Math.max(1, yBack + spanY * 0.21 - y0))}" fill="url(#${backShId})"/>`;

  const isMaster = scale <= 1.05 && lx0 >= 490 && lx0 <= 660 && lx1 >= 1280 && lx1 <= 1380;
  const shList = shadows ?? (isMaster ? [
    [1025, 624, 245, 48, 0.86, 0],
    [640,  626, 185, 44, 0.76, 0],
    [455,  816, 172, 46, 0.66, -5],
    [530,  892, 46,  12, 0.68, -2],
    [684,  842, 34,  11, 0.64, -3],
    [340,  855, 95,  36, 0.78, 4],
    [198,  930, 148, 36, 0.88, 2],
    [95,   866, 160, 52, 0.86, 0],
    [1428, 858, 152, 78, 0.88, 16],
    [1445, 945, 190, 96, 0.74, 8],
    [1296, 839, 26,  10, 0.78, 0],
    [1480, 966, 38,  13, 0.86, 0],
  ] : [
    [(lx0 + lx1) * 0.52, yBack + 12 * scale, lw * 0.34, 46 * scale, 0.72, 0],
  ]);

  for (const [cx, cy, rx, ry, a, ang = 0] of shList) {
    inner += softShadow(defs, cx, cy, rx, ry, a, ang);
  }

  const clipId = GR.uid("flc");
  const defsSvg = `<defs>${defs.join("")}<clipPath id="${clipId}"><path d="${d}"/></clipPath></defs>`;
  return `${defsSvg}<path d="${d}" fill="${C_BARE_BG}"/><g clip-path="url(#${clipId})">${inner}</g>`;
}

// Cache built light-level stroke paths per lightBox so strokes are built ONCE and kept;
// only the opacity of levels 5..9 changes with the television flicker.
const LIGHT_LEVEL_CACHE = new Map();

function getLightLevels(lightBox, seed) {
  const [lx0, ly0, lx1, ly1] = lightBox;
  const key = `${r1(lx0)}|${r1(ly0)}|${r1(lx1)}|${r1(ly1)}|${seed}`;
  let levels = LIGHT_LEVEL_CACHE.get(key);
  if (levels) return levels;

  const cw = (lx1 - lx0) / 55;
  const ch = (ly1 - ly0) / 60;
  const sLen = Math.hypot(cw, ch) / Math.hypot(12, 6);
  const wWide = r1(1.6 * sLen);
  const wThin = r1(1.1 * sLen);

  levels = [];
  for (let level = 1; level <= 9; level++) {
    let dWide = "", dThin = "";
    for (let r = 0; r < 60; r++) {
      const row = CARPET_LIGHT_MAP[r];
      for (let c = 0; c < 55; c++) {
        const v = row.charCodeAt(c) - 48;
        if (v < level || level < v - 3) continue;
        for (let s = 0; s < 2; s++) {
          const k = seed + level * 131.7 + r * 41.3 + c * 17.9 + s * 5.7;
          const cx = lx0 + (c + hash(k + 1.1)) * cw;
          const cy = ly0 + (r + hash(k + 2.7)) * ch;
          const len = (4 + 4 * hash(k + 4.3)) * sLen;
          const x0 = cx - 0.46 * len;
          const y0 = cy + 0.27 * len;
          const dx = 0.92 * len;
          const dy = -0.54 * len;
          const sdy = r1(dy);
          const seg = `M${r1(x0)} ${r1(y0)}l${r1(dx)}${sdy < 0 ? sdy : "," + sdy}`;
          if (level < v) dWide += seg;
          else dThin += seg;
        }
      }
    }
    levels.push({ level, col: LIGHT_COLS[level - 1], dWide, dThin, wWide, wThin });
  }

  if (LIGHT_LEVEL_CACHE.size > 32) LIGHT_LEVEL_CACHE.delete(LIGHT_LEVEL_CACHE.keys().next().value);
  LIGHT_LEVEL_CACHE.set(key, levels);
  return levels;
}

// Dynamic per-frame carpet television light (J3 point 1: read directly from CARPET_LIGHT_MAP,
// 9 colour levels, ~6224 strokes built once & cached, flicker changes only opacity of levels 5..9 in [0.75, 1]).
export function carpetLight(polyPts, {
  lightBox = [640, 650, 1300, 1010],
  scale = 1,
  tvGlow = 1,
  dense = 1,
  seed = 101,
  t = 0,
} = {}) {
  const glow = clamp(tvGlow, 0, 1.3);
  if (glow <= 0.02) return "";

  const mName = GR.moodNow().a;
  if (mName === "dinner" || mName === "morning" || mName === "kitchen") return "";

  const levels = getLightLevels(lightBox, seed);
  const gBase = clamp(glow, 0, 1);
  let inner = "";

  for (let i = 0; i < levels.length; i++) {
    const lv = levels[i];
    const flk = lv.level >= 5
      ? 0.875 + 0.125 * Math.cos((t - 0.35) * (6.2 + (lv.level - 5) * 1.1) + (lv.level - 5) * 0.25)
      : 1;
    const op = r3(clamp(flk * gBase, 0, 1));
    const opAttr = op >= 0.999 ? "" : ` opacity="${op}"`;
    let body = "";
    if (lv.dWide) body += `<path d="${lv.dWide}" stroke-width="${lv.wWide}"/>`;
    if (lv.dThin) body += `<path d="${lv.dThin}" stroke-width="${lv.wThin}"/>`;
    if (body) inner += `<g fill="none" stroke="${lv.col}" stroke-linecap="round"${opAttr}>${body}</g>`;
  }

  const d = absPoly(polyPts);
  const clipId = GR.uid("fllc");
  return `<defs><clipPath id="${clipId}"><path d="${d}"/></clipPath></defs><g clip-path="url(#${clipId})">${inner}</g>`;
}

export function rustCarpet(polyPts, opts = {}) {
  return carpetBase(polyPts, opts) + carpetLight(polyPts, opts);
}
