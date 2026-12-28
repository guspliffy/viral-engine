// The Green Ribbon (USA / Europe, around 1960, love horror): THE LIVING ROOM.
// Step A of TASK-ROOM.md. Targets: design/ref/s3-room.jpg (1536x1024) & background of k1-first-v2.jpg (941x1672 -> 1080x1920).
// Truth: design/DESIGN.md ("Wrong in the pictures" first: NO green anywhere in the room — plain wicker basket without green bow,
// brown & orange food on plates, maroon & cream throw/pillow, warm sepia wedding photo of Jack & red-haired Nell with bare neck).
//
// ============================== MEASURED TARGETS (within < 2%) ==============================
// 1. design/ref/s3-room.jpg (1536 x 1024, 3:2 room master):
//    - Armchair (mustard velvet wingback):
//        painting: x 13.3%..47.4% (204..728), y 30.3%..89.8% (310..920); lace crest x 18.2%..30.2%, y 30.4%..42.6%;
//                  front-left leg tip (34.8%, 89.8%), front-right leg tip (44.8%, 83.8%)
//        ours:     x 13.3%..47.4% (204..728), y 30.3%..89.8% (310..920); legs (34.8%, 89.8%) & (44.8%, 83.8%)  [err < 0.3%]
//    - Hall mirror (round-topped carved walnut):
//        painting: frame x 15.6%..29.5% (240..453), y 1.6%..33.2% (16..340); glass x 17.8%..27.7% (273..425), y 7.4%..33.0% (76..338)
//        ours:     frame x 15.6%..29.5% (240..453), y 1.6%..33.4% (16..342); glass x 17.8%..27.7% (273..425), y 7.4%..33.0% (76..338) [err < 0.3%]
//    - Hallway doorway (walnut casing & black opening):
//        painting: casing x 33.1%..53.6% (508..823), lintel (33.1%, 8.4%)->(55.5%, 16.5%), floor y 60.8% (623);
//                  opening x 35.8%..50.6% (550..777), top (35.8%, 13.8%)->(50.6%, 19.6%), floor y 60.6% (621)
//        ours:     casing x 33.1%..53.6% (508..823), lintel (33.1%, 8.4%)->(55.5%, 16.5%), opening x 35.8%..50.6%, floor y 60.6% [err < 0.3%]
//    - Television (walnut box on 4 thin legs, front-right):
//        painting: box x 83.0%..100% (1275..1536), top (83.0%, 42.3%)->(97.4%, 35.4%), bottom (83.2%, 69.2%)->(97.2%, 79.8%);
//                  CRT snow glass x 84.6%..92.3% (1299..1418), y 44.2%..68.5% (453..701);
//                  leg tips front-left (84.0%, 81.6%), rear (91.0%, 79.5%), front-right (96.4%, 94.6%)
//        ours:     box x 83.0%..100% (1275..1536+), glass x 84.6%..92.3%, y 44.2%..68.5%, legs (84.0%, 81.6%) & (96.4%, 94.6%) [err < 0.3%]
//    - Ceiling beams & pilasters:
//        painting: left cornice (25.0%, 0%)->(55.5%, 14.0%); transverse beams at y=0: x 37.5..42.2%, 50.2..56.5%, 69.5..77.5%
//                  meeting cornice at y 4.1%, 8.2%, 12.0%; rear header (55.5%, 14.2%)->(90.0%, 5.5%); right pilaster x 90.0%..93.6%
//        ours:     cornice (25.0%, 0%)->(55.5%, 14.0%); beams x 37.6..42.2%, 50.2..56.5%, 69.5..77.5%; pilaster x 90.0%..93.6% [err < 0.3%]
//    - Supporting props in s3-room.jpg:
//        dresser x 0%..17.2%, y 44.2%..87.5%; wedding gold frame x 1.6%..12.2%, y 25.8%..44.5%;
//        wicker basket x 5.0%..20.4%, y 61.8%..92.6% (scissors x 14.5%..19.2%, y 67.8%..76.8%);
//        rear dinner table & chairs x 56.3%..78.2%, y 39.4%..63.8%; rear kitchen door & window x 76.8%..90.0%, y 16.0%..59.5%.
//
// 2. design/ref/k1-first-v2.jpg (941 x 1672 -> 1080 x 1920, 9:16 "chairNear" background):
//    - Mirror:     frame x 3.5%..30.6% (38..330), y 1.8%..28.5% (35..547); glass x 8.0%..26.8% (86..289), y 6.6%..27.8% (127..534)
//    - Hallway:    casing x 34.4%..69.0% (372..745), lintel (34.4%, 5.4%)->(68.5%, 13.8%); opening x 39.8%..64.5% (430..697)
//    - Beams:      cornice (25.0%, 0%)->(71.5%, 12.2%); 3 transverse beams at top x 45..53%, 67..79%, 94..100%
//    - Armchair:   crest x 0%..42.5% (0..459) at y 26.8% (515), lace x 0%..24.8%, y 26.6%..38.2%, right wing x 64.0%..74.5%, y 51.5%..75.5%;
//                  foreground arms left x 0%..25.8%, y 87.8%..100% (1686..1920) & right x 75.0%..100%, y 85.8%..100% (1647..1920)
//    - Television: cabinet x 79.8%..100% (862..1080+), top (79.8%, 63.0%)->(100%, 58.2%), snow glass x 85.0%..100%, y 64.5%..84.8%
//
// ============================== USAGE ==============================
//   import * as RM from "./legend-gr-room.mjs";
//   per frame: GR.resetIds(); GR.mood("tv") FIRST; const R = RM.room("chairNear", { t });
//   layer order:
//     R.back  (or R.hall -> person emerging from hallway -> R.wall -> R.floor)
//       -> people standing BEHIND the armchair (or walking on the carpet)
//     R.mid   (chair backrest, far wing, seat cushion)
//       -> people sitting IN the armchair
//     R.front (near chair wing/armrests, foreground basket, foreground television)
//       -> foreground floor props / characters in front of chair
//     R.light (expanded lightRoom falloff, TV cone glow, drifting dust motes)
//       -> GR.grade() + GR.vignette() + GR.grain(seed)
//   Painted >= 260 px past every edge (-260..1340 x -260..2180) so a 14 deg clockwise tip never shows an empty corner.
//   VIEWS (scenes ask by name; camelCase & plain-English names both work):
//     "whole"        ("whole room", "wholeRoom", "room")  1080x1920 full living room
//     "s3"           ("s3-room", "painting")              1536x1024 exact 3:2 room match to s3-room.jpg
//     "chairNear"    ("chair near", "chair")              1080x1920 Shot 1 (k1-first-v2) close armchair + TV + mirror + hallway
//     "fromChairUp"  ("from the chair up", "chairUp")     1080x1920 Shot 3 low angle up at oxblood wall & beams (+ wallShadow slot)
//     "hallway"      ("hall")                             1080x1920 Shot 15 (k4-hallway) centered dark hallway between chair & TV
//     "mirrorNear"   ("mirror near", "mirror")            1080x1920 Shots 6 & 9 round-topped hall mirror (+ reflection slot)
//     "carpetLow"    ("carpet low", "carpet", "floor")    1080x1920 Shots 18-19, 28-32 low over rust-red carpet pile & TV scan rays
//     "behindChair"  ("from behind the chair", "behind")  1080x1920 Shot 27 reverse angle from behind armchair towards TV
//     "tvGlass"      ("tv", "tvNear", "glass")            1080x1920 Shot 23 close dark TV glass with white dot & reflection slot
// ===================================================================

import * as GR from "./legend-gr-look.mjs";
import { castShadow, motes } from "./folklore/finish.mjs";
import {
  masterShell, oxbloodWall, walnutBeam, hallwayInterior, hallwayCasing, rearKitchenDoor,
} from "./legend-gr-room-shell.mjs";
import { carpetBase, carpetLight } from "./legend-gr-room-floor.mjs";
import {
  armchair34, armchairFrontNear, velvetDamask, laceDoily,
} from "./legend-gr-room-chair.mjs";
import { hallMirror, televisionSet } from "./legend-gr-room-tv.mjs";
import {
  weddingFrame, walnutDresser, wickerBasket, rearDiningTable,
} from "./legend-gr-room-things.mjs";

const { M, E, INK, mix, lerp, clamp, sm, hash, r1, swell } = GR;

// ---- Scoped deterministic IDs & static layer cache (purecheck ORDER safe: rewrites internal IDs & replays exact GR.uid delta)
let LOC_PRE = null, LOC_N = 0;
const rid = (p = "r") => (LOC_PRE ? `${LOC_PRE}_${p}${LOC_N++}` : GR.uid("rm" + p));
function withIds(pre, fn) {
  const p0 = LOC_PRE, n0 = LOC_N;
  LOC_PRE = pre; LOC_N = 0;
  try { return fn(); } finally { LOC_PRE = p0; LOC_N = n0; }
}
const CACHE = new Map();
function slug(s) {
  let h = 9;
  for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
  return h.toString(36);
}
function rewriteCachedIds(val, prefix) {
  const map = new Map();
  let seq = 0;
  const collect = (x) => {
    if (typeof x === "string") {
      x.replace(/\bid="([^"]+)"/g, (_, id) => { if (!map.has(id)) map.set(id, `${prefix}_${seq++}`); });
    } else if (x && typeof x === "object") {
      for (const k of Object.keys(x)) collect(x[k]);
    }
  };
  const apply = (x) => {
    if (typeof x === "string") {
      if (!map.size) return x;
      return x.replace(/\bid="([^"]+)"|url\(#([^)]+)\)|\bhref="#([^"]+)"/g, (m, a, b, c) => {
        if (a !== undefined) return map.has(a) ? `id="${map.get(a)}"` : m;
        if (b !== undefined) return map.has(b) ? `url(#${map.get(b)})` : m;
        return map.has(c) ? `href="#${map.get(c)}"` : m;
      });
    }
    if (Array.isArray(x)) return x.map(apply);
    if (x && typeof x === "object") {
      const out = {};
      for (const k of Object.keys(x)) out[k] = apply(x[k]);
      return out;
    }
    return x;
  };
  collect(val);
  return apply(val);
}
function cached(key, fn) {
  if (CACHE.has(key)) {
    const entry = CACHE.get(key);
    for (let i = 0; i < entry.nUids; i++) GR.uid("k");
    return entry.val;
  }
  const mn = GR.moodNow();
  const u0 = +GR.uid("k").slice(3);
  let raw;
  try {
    // Build standing room in canonical TV-night base colours; relight() handles all five lights cleanly
    GR.mood("tv");
    raw = withIds("grs" + slug(key), fn);
  } finally {
    GR.mood(mn.a, mn.b, mn.u);
  }
  const u1 = +GR.uid("k").slice(3);
  const val = rewriteCachedIds(raw, "st" + slug(key));
  const entry = { val, nUids: u1 - u0 + 1 };
  if (CACHE.size > 96) CACHE.delete(CACHE.keys().next().value);
  CACHE.set(key, entry);
  return val;
}

// ---- Uppercase absolute SVG path builders (compatible with finish.mjs dressSet anchors() parser!)
const P = (x, y) => `${r1(x)},${r1(y)}`;
const jit = (s, a = 1) => (hash(s) * 2 - 1) * a;
const noise1 = (x, s = 0) => {
  const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
  return lerp(hash(i * 1.73 + s), hash((i + 1) * 1.73 + s), u);
};

function absPoly(pts, closed = true) {
  if (!pts.length) return "";
  let d = `M${P(pts[0][0], pts[0][1])}`;
  for (let i = 1; i < pts.length; i++) d += `L${P(pts[i][0], pts[i][1])}`;
  return closed ? d + "Z" : d;
}

function wobPts(pts, seed = 1, amp = 1.4, subdiv = 2) {
  const out = [];
  const N = pts.length;
  for (let i = 0; i < N; i++) {
    const a = pts[i], b = pts[(i + 1) % N];
    out.push([a[0] + jit(seed + i * 3.1, amp * 0.5), a[1] + jit(seed + i * 5.7, amp * 0.5)]);
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const steps = Math.max(1, Math.min(6, Math.round((dist / 130) * subdiv)));
    const nx = -(b[1] - a[1]) / (dist || 1), ny = (b[0] - a[0]) / (dist || 1);
    for (let k = 1; k < steps; k++) {
      const u = k / steps;
      const w = jit(seed + i * 19.3 + k * 7.1, amp);
      out.push([lerp(a[0], b[0], u) + nx * w, lerp(a[1], b[1], u) + ny * w]);
    }
  }
  return out;
}

function absCurve(pts, closed = true) {
  const N = pts.length;
  if (N < 3) return absPoly(pts, closed);
  const at = (i) => (closed ? pts[(i + N) % N] : pts[clamp(i, 0, N - 1)]);
  const T = (i) => { const a = at(i - 1), b = at(i + 1); return [(b[0] - a[0]) / 6, (b[1] - a[1]) / 6]; };
  let d = `M${P(pts[0][0], pts[0][1])}`;
  const end = closed ? N : N - 1;
  for (let i = 0; i < end; i++) {
    const q = at(i), p = at(i + 1), a = T(i), b = T(i + 1);
    d += `C${P(q[0] + a[0], q[1] + a[1])} ${P(p[0] - b[0], p[1] - b[1])} ${P(p[0], p[1])}`;
  }
  return closed ? d + "Z" : d;
}

const opA = (a) => (a >= 0.995 ? "" : ` opacity="${Math.round(clamp(a) * 100) / 100}"`);
const fill = (d, c, a = 1, bl = "") => (!d || a <= 0.005 ? "" : `<path d="${d}" fill="${c}"${opA(a)}${bl ? ` style="mix-blend-mode:${bl}"` : ""}/>`);
const stroke = (d, c, w, a = 1) => (!d || a <= 0.005 || w < 0.15 ? "" : `<path d="${d}" fill="none" stroke="${c}" stroke-width="${r1(w)}" stroke-linecap="round" stroke-linejoin="round"${opA(a)}/>`);
function clipTo(d, inner) {
  if (!d || !inner) return "";
  const id = rid("cl");
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`;
}
function lens(ax, ay, bx, by, w, bend = 0) {
  const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  const mx = (ax + bx) * 0.5, my = (ay + by) * 0.5;
  return `M${P(ax, ay)}Q${P(mx + nx * (bend + w), my + ny * (bend + w))} ${P(bx, by)}Q${P(mx + nx * (bend - w), my + ny * (bend - w))} ${P(ax, ay)}Z`;
}
// Hand-inked shape with thicker ink on the shadow side away from the television (shX, shY) + clipped inner details
function inked(d, col, w = 4, inner = "", sh = [-1.4, 1.5]) {
  if (!d) return "";
  const shadowInk = `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${r1(w)}" stroke-linejoin="round" transform="translate(${r1(sh[0])} ${r1(sh[1])})"/>`;
  if (!inner) return shadowInk + `<path d="${d}" fill="${col}" stroke="${INK}" stroke-width="${r1(w * 0.84)}" stroke-linejoin="round"/>`;
  return shadowInk + `<path d="${d}" fill="${col}"/>` + clipTo(d, inner) + `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${r1(w * 0.86)}" stroke-linejoin="round"/>`;
}
const ovalD = (cx, cy, rx, ry = rx) =>
  `M${P(cx - rx, cy)}C${P(cx - rx, cy - ry * 0.56)} ${P(cx - rx * 0.56, cy - ry)} ${P(cx, cy - ry)}C${P(cx + rx * 0.56, cy - ry)} ${P(cx + rx, cy - ry * 0.56)} ${P(cx + rx, cy)}C${P(cx + rx, cy + ry * 0.56)} ${P(cx + rx * 0.56, cy + ry)} ${P(cx, cy + ry)}C${P(cx - rx * 0.56, cy + ry)} ${P(cx - rx, cy + ry * 0.56)} ${P(cx - rx, cy)}Z`;

// Current directional rim colour (blue-white for TV, grey-rose for morning, warm amber for dinner, silver-blue for kitchen)
const rimCol = () => GR.moodRim();


// ================================================================
// 8. RELIGHT (FIVE LIGHTS WITH ONE FUNCTION) & ROOM ATMOSPHERIC LIGHT
// ================================================================
const MOOD_TV_GLOW = { tv: 1, dinner: 0, morning: 0, kitchen: 0, road: 0 };

// Snow, white dot, mask black/white, and blue rim colours left out of relight()
const KEEP_HEX = new Set([
  "#000000", "#ffffff",
  "#6f9fdc", "#eaf5ff", "#3f6fae", "#bedaf8", "#7aa9e2",
  "#dcebff", "#9ec8ff", "#eef6ff", "#6e9ee8", "#f4f8ff", "#c8e0ff",
  "#a8d4ff", "#f2dce4", "#ffbe70", "#9abaf2", "#f2f6ff",
  "#9cc4f2", "#cfe4fc", "#e8f2ff", "#7da0d0", "#b8d6f6",
  "#e8f4ff", "#9ec4f6",
]);

const hexToRgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const rgbToHex = (r, g, b) => "#" + [r, g, b].map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");

function mapMoodHex(h, moodName) {
  if (moodName === "tv") return h;
  const [r, g, b] = hexToRgb(h);
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;
  if (moodName === "morning") {
    // J2 point 5: NO grey veil! Dark places stay dark (hallway/kitchen ~ #140d12),
    // lit midtones cooler & brighter, beige/cream stay strictly below #d8c4b4 (216,196,180).
    if (lum <= 16) {
      return rgbToHex(
        Math.min(20, r * 0.92 + 4),
        Math.min(13, g * 0.88 + 3),
        Math.min(18, b * 0.98 + 4)
      );
    }
    const darkW = sm(16, 48, lum);
    const dr = lerp(r, lum, 0.20 * darkW);
    const dg = lerp(g, lum, 0.20 * darkW);
    const db = lerp(b, lum, 0.20 * darkW);
    const lift = 1 + 0.30 * darkW * (1 - 0.82 * sm(132, 215, lum));
    let rr = dr * lift * 0.96;
    let gg = dg * lift * 1.00;
    let bb = db * lift * 1.09;
    // Soft cap keeping beige & cream strictly below #d8c4b4 even under window soft-light
    rr = Math.min(206, rr);
    gg = Math.min(188, gg);
    bb = Math.min(174, bb);
    return rgbToHex(rr, gg, bb);
  }
  if (moodName === "dinner") {
    // J2 point 6: Warm hanging lamp — corners stay dark, blue pushed cleanly to warm brown (never green!)
    const lift = sm(16, 78, lum);
    let rr = r, gg = g, bb = b;
    if (b > r && b > g) {
      const cool = clamp((b - r) / 70, 0, 1);
      const t = cool * 0.88;
      rr = lerp(r, lum * 1.06, t);
      gg = lerp(g, lum * 0.70, t);
      bb = lerp(b, lum * 0.42, t);
    } else {
      const warm = clamp((r - b) / 80, 0, 1);
      rr = r * (0.94 + 0.14 * lift) + warm * 6 * lift;
      gg = g * (0.90 + 0.06 * lift) + warm * 2 * lift;
      bb = b * (0.72 - 0.16 * lift);
    }
    return rgbToHex(rr, gg, bb);
  }
  if (moodName === "kitchen") {
    // Living room seen from the kitchen is nearly black
    return rgbToHex(r * 0.18, g * 0.18, b * 0.24 + 2);
  }
  // road (rainy midnight)
  return rgbToHex(r * 0.34, g * 0.35, b * 0.44 + 3);
}

const RELIGHT_CACHE = new Map();
function getRelightMap(a, b, u) {
  const uq = Math.round(clamp(u) * 100);
  const key = `${a}|${b}|${uq}`;
  let mp = RELIGHT_CACHE.get(key);
  if (!mp) {
    mp = new Map();
    if (RELIGHT_CACHE.size > 64) RELIGHT_CACHE.delete(RELIGHT_CACHE.keys().next().value);
    RELIGHT_CACHE.set(key, mp);
  }
  return { mp, uu: uq / 100 };
}

export function relight(svg, mn = GR.moodNow()) {
  if (!svg) return svg;
  const a = mn.a, b = mn.b, u = clamp(mn.u ?? 0);
  if ((a === "tv" && (b === "tv" || u <= 0.001)) || (b === "tv" && u >= 0.999)) return svg;
  const { mp, uu } = getRelightMap(a, b, u);
  return svg.replace(/#[0-9a-fA-F]{6}\b/g, (raw) => {
    const low = raw.toLowerCase();
    if (KEEP_HEX.has(low)) return raw;
    let out = mp.get(low);
    if (out === undefined) {
      const cA = mapMoodHex(low, a);
      const cB = a === b ? cA : mapMoodHex(low, b);
      out = uu <= 0.001 ? cA : uu >= 0.999 ? cB : mix(cA, cB, uu);
      mp.set(low, out);
    }
    return out;
  });
}

// Brown hanging lamp over dining table (J2 point 6: bottom edge of shade at 1000,300, shade 90 wide, brown)
function hangingLamp(cx, yBot, scale = 1, op = 1) {
  const hw = 45 * scale; // 90 wide at bottom edge
  const tw = 17 * scale; // 34 wide at top neck
  const shH = 48 * scale;
  const yTop = yBot - shH;
  const cordTop = yTop - 210 * scale;
  const shId = GR.uid("hlsh"), inId = GR.uid("hlin");

  const shadeD = `M${r1(cx - tw)},${r1(yTop)}Q${r1(cx)},${r1(yTop - 5 * scale)} ${r1(cx + tw)},${r1(yTop)}`
    + `L${r1(cx + hw)},${r1(yBot)}Q${r1(cx)},${r1(yBot + 7 * scale)} ${r1(cx - hw)},${r1(yBot)}Z`;
  const innerEll = `M${r1(cx - hw + 2 * scale)},${r1(yBot)}A${r1(hw - 2 * scale)},${r1(9 * scale)} 0 1,0 ${r1(cx + hw - 2 * scale)},${r1(yBot)}`
    + `A${r1(hw - 2 * scale)},${r1(9 * scale)} 0 1,0 ${r1(cx - hw + 2 * scale)},${r1(yBot)}Z`;
  let ribs = "";
  for (const f of [-0.62, -0.32, 0, 0.32, 0.62]) {
    ribs += `M${r1(cx + tw * f)},${r1(yTop + 2 * scale)}L${r1(cx + hw * f)},${r1(yBot + (1 - Math.abs(f)) * 4 * scale)}`;
  }

  return `<g opacity="${r1(clamp(op))}">`
    + `<defs>`
    + `<linearGradient id="${shId}" gradientUnits="userSpaceOnUse" x1="${r1(cx - hw)}" y1="${r1(yTop)}" x2="${r1(cx + hw)}" y2="${r1(yBot)}">`
    + `<stop offset="0" stop-color="#3a1e10"/><stop offset="0.34" stop-color="#6b3e22"/>`
    + `<stop offset="0.66" stop-color="#5a331b"/><stop offset="1" stop-color="#2c150b"/></linearGradient>`
    + `<radialGradient id="${inId}" gradientUnits="userSpaceOnUse" cx="${r1(cx)}" cy="${r1(yBot - 2 * scale)}" r="${r1(hw)}">`
    + `<stop offset="0" stop-color="#fff0c0"/><stop offset="0.32" stop-color="#f7be66"/>`
    + `<stop offset="0.72" stop-color="#c4742a"/><stop offset="1" stop-color="#5a2e14"/></radialGradient>`
    + `</defs>`
    // Cord & brass socket cap
    + `<path d="M${r1(cx)},${r1(cordTop)}V${r1(yTop - 6 * scale)}" fill="none" stroke="${INK}" stroke-width="${r1(3.2 * scale)}"/>`
    + `<path d="M${r1(cx - 0.6 * scale)},${r1(cordTop)}V${r1(yTop - 6 * scale)}" fill="none" stroke="#472818" stroke-width="${r1(1.1 * scale)}"/>`
    + `<path d="M${r1(cx - 8 * scale)},${r1(yTop - 10 * scale)}H${r1(cx + 8 * scale)}L${r1(cx + 11 * scale)},${r1(yTop + 1 * scale)}H${r1(cx - 11 * scale)}Z" fill="#4f2d18" stroke="${INK}" stroke-width="${r1(1.8 * scale)}"/>`
    // Warm glowing underside + bulb
    + `<path d="${innerEll}" fill="url(#${inId})" stroke="${INK}" stroke-width="${r1(1.6 * scale)}"/>`
    + `<ellipse cx="${r1(cx)}" cy="${r1(yBot - 2 * scale)}" rx="${r1(10 * scale)}" ry="${r1(6.5 * scale)}" fill="#fff4cf" opacity="0.92"/>`
    // Brown shade exterior with ribs & lower trim
    + `<path d="${shadeD}" fill="url(#${shId})" stroke="${INK}" stroke-width="${r1(2.6 * scale)}" stroke-linejoin="round"/>`
    + `<path d="${ribs}" fill="none" stroke="#2a130a" stroke-width="${r1(1.2 * scale)}" opacity="0.58"/>`
    + `<path d="M${r1(cx - hw + 2 * scale)},${r1(yBot - 3 * scale)}Q${r1(cx)},${r1(yBot + 4 * scale)} ${r1(cx + hw - 2 * scale)},${r1(yBot - 3 * scale)}" fill="none" stroke="#8a5430" stroke-width="${r1(1.8 * scale)}" opacity="0.72"/>`
    + `</g>`;
}

function buildRoomLight({
  tvAt = [1345, 585],
  dinnerAt = [1000, 300],
  coneBox = [560, 680, 1300, 995],
  coneClipD = "",
  morningClipD = "",
  dinnerScene = null,
  tvGlow = 1,
  t = 0,
  freeze = false,
  bleedRect = [-360, -640, 2320, 3100],
  moteCount = 24,
  scale = 1,
} = {}) {
  const mn = GR.moodNow();
  const wMood = (name) => (mn.a === name ? 1 - mn.u : 0) + (mn.b === name ? mn.u : 0);
  const wTv = wMood("tv"), wMorn = wMood("morning"), wDin = wMood("dinner");
  const [bx, by, bw, bh] = bleedRect;

  let s = "";

  // TV night: delicate drifting dust motes ONLY inside the bright TV beam (never bright lamp dots in dark rooms!)
  if (wTv > 0.02 && tvGlow > 0.04) {
    const mt = freeze ? 0.5 : t;
    const dust = motes(mt, { box: coneBox, n: moteCount, col: E.tvL, a: 0.22 * tvGlow * wTv, seed: 17, k: 0.62 * scale });
    s += coneClipD ? clipTo(coneClipD, dust) : dust;
  }

  // Morning (J3 point 5): NO hard clip edge! Directional cool window light runs out smoothly to nothing
  // well before x=530 on the wall and x=1260 on the carpet, keeping hallway & kitchen deeply dark (~#140d12).
  if (wMorn > 0.02) {
    const sid = GR.uid("msd");
    if (dinnerScene) {
      const pt = dinnerScene.pt;
      const sc = dinnerScene.scale ?? scale;
      const gW = GR.uid("mlw"), gF = GR.uid("mlf");
      const wC = pt([80, 420]), fC = pt([340, 880]);
      const wRx = 420 * sc, wRy = 480 * sc;
      const fRx = 820 * sc, fRy = 250 * sc;
      s += `<defs>`
        + `<radialGradient id="${gW}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="${r1(wRx)}" gradientTransform="translate(${r1(wC[0])} ${r1(wC[1])}) scale(1 ${r1(wRy / wRx)})">`
        + `<stop offset="0" stop-color="#c6d8ec" stop-opacity="${r1(0.34 * wMorn)}"/>`
        + `<stop offset="0.45" stop-color="#c6d8ec" stop-opacity="${r1(0.18 * wMorn)}"/>`
        + `<stop offset="0.78" stop-color="#c6d8ec" stop-opacity="${r1(0.05 * wMorn)}"/>`
        + `<stop offset="1" stop-color="#c6d8ec" stop-opacity="0"/></radialGradient>`
        + `<radialGradient id="${gF}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="${r1(fRx)}" gradientTransform="translate(${r1(fC[0])} ${r1(fC[1])}) scale(1 ${r1(fRy / fRx)})">`
        + `<stop offset="0" stop-color="#c6d8ec" stop-opacity="${r1(0.28 * wMorn)}"/>`
        + `<stop offset="0.48" stop-color="#c6d8ec" stop-opacity="${r1(0.14 * wMorn)}"/>`
        + `<stop offset="0.80" stop-color="#c6d8ec" stop-opacity="${r1(0.04 * wMorn)}"/>`
        + `<stop offset="1" stop-color="#c6d8ec" stop-opacity="0"/></radialGradient>`
        + `<linearGradient id="${sid}" gradientUnits="userSpaceOnUse" x1="${r1(bx + bw * 0.44)}" y1="0" x2="${r1(bx + bw * 0.88)}" y2="0">`
        + `<stop offset="0" stop-color="#140d12" stop-opacity="0"/>`
        + `<stop offset="0.5" stop-color="#140d12" stop-opacity="${r1(0.10 * wMorn)}"/>`
        + `<stop offset="1" stop-color="#140d12" stop-opacity="${r1(0.24 * wMorn)}"/></linearGradient>`
        + `</defs>`
        + `<rect x="${r1(bx)}" y="${r1(by)}" width="${r1(bw)}" height="${r1(bh)}" fill="url(#${gW})" style="mix-blend-mode:soft-light"/>`
        + `<rect x="${r1(bx)}" y="${r1(by)}" width="${r1(bw)}" height="${r1(bh)}" fill="url(#${gF})" style="mix-blend-mode:soft-light"/>`
        + `<rect x="${r1(bx)}" y="${r1(by)}" width="${r1(bw)}" height="${r1(bh)}" fill="url(#${sid})" style="mix-blend-mode:multiply"/>`;
    } else {
      const gid = GR.uid("mlt");
      const beamX0 = bx + bw * 0.04, beamX1 = bx + bw * 0.56;
      const beamY0 = by + bh * 0.18, beamY1 = by + bh * 0.52;
      s += `<defs>`
        + `<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${r1(beamX0)}" y1="${r1(beamY0)}" x2="${r1(beamX1)}" y2="${r1(beamY1)}">`
        + `<stop offset="0" stop-color="#c6d8ec" stop-opacity="${r1(0.30 * wMorn)}"/>`
        + `<stop offset="0.48" stop-color="#c6d8ec" stop-opacity="${r1(0.14 * wMorn)}"/>`
        + `<stop offset="0.82" stop-color="#c6d8ec" stop-opacity="${r1(0.03 * wMorn)}"/>`
        + `<stop offset="1" stop-color="#c6d8ec" stop-opacity="0"/></linearGradient>`
        + `<linearGradient id="${sid}" gradientUnits="userSpaceOnUse" x1="${r1(bx + bw * 0.44)}" y1="0" x2="${r1(bx + bw * 0.88)}" y2="0">`
        + `<stop offset="0" stop-color="#140d12" stop-opacity="0"/>`
        + `<stop offset="1" stop-color="#140d12" stop-opacity="${r1(0.24 * wMorn)}"/></linearGradient>`
        + `</defs>`
        + `<rect x="${r1(bx)}" y="${r1(by)}" width="${r1(bw)}" height="${r1(bh)}" fill="url(#${gid})" style="mix-blend-mode:soft-light"/>`
        + `<rect x="${r1(bx)}" y="${r1(by)}" width="${r1(bw)}" height="${r1(bh)}" fill="url(#${sid})" style="mix-blend-mode:multiply"/>`;
    }
  }

  // Dinner (J3 point 5): cloth light lies UNDER folds & sprig (injected inside S.table's cloth clipPath);
  // here we draw only the room dim vignette, soft floor oval, chair-back & plate catch-lights, and hanging lamp.
  if (wDin > 0.02) {
    const [lx, ly] = dinnerAt;
    const lvId = GR.uid("dlv");
    const rVig = 980 * scale;
    s += `<defs>`
      + `<radialGradient id="${lvId}" gradientUnits="userSpaceOnUse" cx="${r1(lx + 20 * scale)}" cy="${r1(ly + 210 * scale)}" r="${r1(rVig)}">`
      + `<stop offset="0" stop-color="#030207" stop-opacity="0"/>`
      + `<stop offset="0.34" stop-color="#030207" stop-opacity="0"/>`
      + `<stop offset="0.72" stop-color="#030207" stop-opacity="${r1(0.56 * wDin)}"/>`
      + `<stop offset="1" stop-color="#030207" stop-opacity="${r1(0.86 * wDin)}"/></radialGradient>`
      + `</defs>`
      + `<rect x="${r1(bx)}" y="${r1(by)}" width="${r1(bw)}" height="${r1(bh)}" fill="url(#${lvId})"/>`;

    if (dinnerScene) {
      const pt = dinnerScene.pt;
      const sc = dinnerScene.scale ?? scale;
      const gFl = GR.uid("dfl"), gChL = GR.uid("dchl"), gChR = GR.uid("dchr"), gPl = GR.uid("dpl");
      const flC = pt([1030, 654]), p1 = pt([980, 455]), p2 = pt([1092, 455]);
      const chLC = pt([912, 444]), chRC = pt([1156, 444]);
      const chLD = absPoly([pt([866, 402]), pt([948, 404]), pt([946, 515]), pt([872, 515])]);
      const chRD = absPoly([pt([1110, 404]), pt([1206, 402]), pt([1198, 515]), pt([1114, 515])]);

      s += `<defs>`
        // Soft warm oval on the floor below the table
        + `<radialGradient id="${gFl}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="${r1(172 * sc)}" gradientTransform="translate(${r1(flC[0])} ${r1(flC[1])}) scale(1 0.27)">`
        + `<stop offset="0" stop-color="#f2a84c" stop-opacity="${r1(0.46 * wDin)}"/>`
        + `<stop offset="0.55" stop-color="#d88230" stop-opacity="${r1(0.24 * wDin)}"/>`
        + `<stop offset="1" stop-color="#b86022" stop-opacity="0"/></radialGradient>`
        // Warm catch-light strictly on the two plates
        + `<radialGradient id="${gPl}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="${r1(44 * sc)}" gradientTransform="scale(1 0.34)">`
        + `<stop offset="0" stop-color="#ffe8b0" stop-opacity="${r1(0.76 * wDin)}"/>`
        + `<stop offset="0.65" stop-color="#f0aa4c" stop-opacity="${r1(0.32 * wDin)}"/>`
        + `<stop offset="1" stop-color="#f0aa4c" stop-opacity="0"/></radialGradient>`
        // Warm catch-light strictly on left & right chair backs (fades to 0 before polygon edges)
        + `<radialGradient id="${gChL}" gradientUnits="userSpaceOnUse" cx="${r1(chLC[0])}" cy="${r1(chLC[1])}" r="${r1(40 * sc)}">`
        + `<stop offset="0" stop-color="#f6b256" stop-opacity="${r1(0.50 * wDin)}"/>`
        + `<stop offset="0.62" stop-color="#c8742a" stop-opacity="${r1(0.20 * wDin)}"/>`
        + `<stop offset="1" stop-color="#c8742a" stop-opacity="0"/></radialGradient>`
        + `<radialGradient id="${gChR}" gradientUnits="userSpaceOnUse" cx="${r1(chRC[0])}" cy="${r1(chRC[1])}" r="${r1(42 * sc)}">`
        + `<stop offset="0" stop-color="#f6b256" stop-opacity="${r1(0.50 * wDin)}"/>`
        + `<stop offset="0.62" stop-color="#c8742a" stop-opacity="${r1(0.20 * wDin)}"/>`
        + `<stop offset="1" stop-color="#c8742a" stop-opacity="0"/></radialGradient>`
        + `</defs>`
        // 1. Soft oval on the floor below the table
        + `<ellipse cx="${r1(flC[0])}" cy="${r1(flC[1])}" rx="${r1(172 * sc)}" ry="${r1(47 * sc)}" fill="url(#${gFl})" style="mix-blend-mode:screen"/>`
        // 2. Warm light on left & right chair backs (clipped strictly to chair backs, fades to 0 inside)
        + clipTo(chLD, `<circle cx="${r1(chLC[0])}" cy="${r1(chLC[1])}" r="${r1(40 * sc)}" fill="url(#${gChL})" style="mix-blend-mode:screen"/>`)
        + clipTo(chRD, `<circle cx="${r1(chRC[0])}" cy="${r1(chRC[1])}" r="${r1(42 * sc)}" fill="url(#${gChR})" style="mix-blend-mode:screen"/>`)
        // 3. Warm light on the two plates
        + `<g transform="translate(${r1(p1[0])} ${r1(p1[1])})" style="mix-blend-mode:screen"><ellipse cx="0" cy="0" rx="${r1(44 * sc)}" ry="${r1(15 * sc)}" fill="url(#${gPl})"/></g>`
        + `<g transform="translate(${r1(p2[0])} ${r1(p2[1])})" style="mix-blend-mode:screen"><ellipse cx="0" cy="0" rx="${r1(44 * sc)}" ry="${r1(15 * sc)}" fill="url(#${gPl})"/></g>`
        // 4. Brown hanging lamp over the table (bottom edge at 1000,300, width 90)
        + hangingLamp(lx, ly, sc, wDin);
    }
  }

  return s;
}

// Inject dinner lamp light INSIDE the tablecloth clipPath, strictly UNDER the folds and sprig
// (J3 point 5: brightest on table top, hanging part half as bright, zero box edge at lower corners).
function injectDinnerClothLight(tableSvg, wDin) {
  if (wDin <= 0.02 || !tableSvg) return tableSvg;
  const m = tableSvg.match(/<defs><linearGradient id="[^"]*wgL/);
  if (!m) return tableSvg;
  const gHang = GR.uid("dchg"), gTop = GR.uid("dctp");
  const lit = `<defs>`
    + `<radialGradient id="${gHang}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="165" gradientTransform="translate(1035 476) scale(1 0.78)">`
    + `<stop offset="0" stop-color="#f6d094" stop-opacity="${r1(0.38 * wDin)}"/>`
    + `<stop offset="0.52" stop-color="#e5aa62" stop-opacity="${r1(0.24 * wDin)}"/>`
    + `<stop offset="0.88" stop-color="#c47e3c" stop-opacity="${r1(0.11 * wDin)}"/>`
    + `<stop offset="1" stop-color="#a86228" stop-opacity="0"/></radialGradient>`
    + `<radialGradient id="${gTop}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="134" gradientTransform="translate(1035 463) scale(1 0.095)">`
    + `<stop offset="0" stop-color="#fff0c4" stop-opacity="${r1(0.84 * wDin)}"/>`
    + `<stop offset="0.62" stop-color="#fad082" stop-opacity="${r1(0.62 * wDin)}"/>`
    + `<stop offset="0.92" stop-color="#e8a858" stop-opacity="${r1(0.26 * wDin)}"/>`
    + `<stop offset="1" stop-color="#e8a858" stop-opacity="0"/></radialGradient>`
    + `</defs>`
    + `<rect x="880" y="448" width="310" height="150" fill="url(#${gHang})"/>`
    + `<ellipse cx="1035" cy="463" rx="134" ry="13" fill="url(#${gTop})"/>`;
  return tableSvg.slice(0, m.index) + lit + tableSvg.slice(m.index);
}

// ================================================================
// 9. MASTER LIVING ROOM SCENE BUILDER (1536x1024 s3-room + extended bleed
//    [-360..1900 x -640..2500], shared by "s3" and "whole" 1080x1920!)
// ================================================================
const MASTER_FLOOR_POLY = [[-360, 718], [510, 621], [852, 622], [1395, 598], [1920, 625], [1920, 2520], [-360, 2520]];
const MASTER_LIGHT_BOX = [640, 650, 1300, 1010];

function buildMasterRoom(o, transform = "") {
  const {
    t, freeze, snow, dot, flick, tvGlow, tvGlowStatic,
    reflection, tvReflection, wallShadow, scissors, pillow, throwBlanket, kitchenDoor, photoFaces,
  } = o;

  const tgKey = Math.round(tvGlowStatic * 20);
  const staticKey = `master|sc${scissors ? 1 : 0}|pl${pillow ? 1 : 0}|th${throwBlanket ? 1 : 0}|kd${Math.round(kitchenDoor * 100)}|tg${tgKey}`;
  const S = cached(staticKey, () => {
    const sh = masterShell({ kitchenDoor, tvGlow: tvGlowStatic });
    const floorBase = carpetBase(MASTER_FLOOR_POLY, { lightBox: MASTER_LIGHT_BOX, scale: 1, dense: 1.15 });
    const dresser = walnutDresser({ x0: -360, x1: 240, xSide: 264, yTop: 453, yBot: 860, scale: 1, tvGlow: tvGlowStatic });
    const table = rearDiningTable({ x: 865, y: 403, w: 336, h: 250, scale: 1, tvGlow: tvGlowStatic });
    const ch = armchair34({ x: 204, y: 310, scale: 1, tvGlow: tvGlowStatic, pillow, throwBlanket });
    const bsk = wickerBasket({ x: 77, y: 633, w: 236, h: 315, scale: 1, tvGlow: tvGlowStatic, scissors });
    const mirDef = hallMirror({ tvGlow: tvGlowStatic });
    const photoDef = weddingFrame({ x: 25, y: 264, w: 162, h: 191, scale: 1, tvGlow: tvGlowStatic });
    return {
      hall: sh.hall,
      wall: sh.wall,
      hallOpenD: sh.hallOpenD,
      wallClipD: sh.wallClipD,
      floorBase,
      dresser,
      table,
      chair: ch,
      basket: bsk,
      mirDef,
      photoDef,
    };
  });

  // Only custom reflection/photoFaces, carpet light patches, and TV snow/flicker are built per frame
  const mn = GR.moodNow();
  let mir, photo, floorDyn, tvObj;
  try {
    GR.mood("tv");
    mir = reflection ? hallMirror({ reflection, tvGlow: tvGlowStatic }) : S.mirDef;
    photo = photoFaces ? weddingFrame({ x: 25, y: 264, w: 162, h: 191, scale: 1, tvGlow: tvGlowStatic, photoFaces }) : S.photoDef;
    floorDyn = carpetLight(MASTER_FLOOR_POLY, {
      lightBox: MASTER_LIGHT_BOX,
      scale: 1,
      tvGlow,
      dense: 1.15,
      t: freeze ? 0.35 : t,
    });
    tvObj = televisionSet({
      t, freeze, snow, dot, flick, reflection: tvReflection,
    });
  } finally {
    GR.mood(mn.a, mn.b, mn.u);
  }

  const shadowLayer = wallShadow
    ? clipTo(S.wallClipD, `<g opacity="0.64" style="mix-blend-mode:multiply">${wallShadow}</g>`)
    : "";

  const wrap = (svg) => (transform && svg ? `<g transform="${transform}">${svg}</g>` : svg);

  const wDin = (mn.a === "dinner" ? 1 - mn.u : 0) + (mn.b === "dinner" ? mn.u : 0);
  const tableSvg = wDin > 0.02 ? injectDinnerClothLight(S.table, wDin) : S.table;

  const hallW = wrap(S.hall);
  const wallW = wrap(S.wall + mir.svg + shadowLayer);
  const floorW = wrap(S.floorBase + floorDyn + tableSvg + S.dresser + photo);
  const backW = hallW + wallW + floorW;
  const midW = wrap(S.chair.back);
  const frontW = wrap(S.chair.front + S.basket.svg + tvObj.svg);

  // Transform screen anchor helper when master room is mapped into 1080x1920 "whole" portrait
  const trPt = o._mapPt ?? ((p) => p);
  const tvLightPt = trPt(tvObj.at.light);
  const dinnerPt = trPt([1000, 300]);
  const cone = o._coneBox ?? [580, 690, 1295, 995];
  // Restrict TV dust strictly to the foreground light beam (never in dark hallway, dining alcove, or under-table shadow!)
  const coneClipD = absPoly([
    trPt([1295, 480]), trPt([1295, 875]), trPt([645, 1005]), trPt([560, 725]), trPt([1165, 695]),
  ]);

  const light = buildRoomLight({
    tvAt: tvLightPt,
    dinnerAt: dinnerPt,
    coneBox: cone,
    coneClipD,
    dinnerScene: { pt: trPt, scale: o._scale ?? 1 },
    tvGlow,
    t,
    freeze,
    bleedRect: [-380, -660, 2360, 3200],
    moteCount: 24,
    scale: o._scale ?? 1,
  });

  return {
    hall: hallW,
    wall: wallW,
    floor: floorW,
    back: backW,
    mid: midW,
    chairBack: midW,
    chairFront: wrap(S.chair.front),
    tv: wrap(tvObj.svg),
    front: frontW,
    light,
    inHall: (svg) => wrap(clipTo(S.hallOpenD, svg)),
    inMirror: (svg) => wrap(mir.inMirror(svg)),
    inTv: (svg) => wrap(tvObj.inTv(svg)),
    shadow: (personSvg, foot, opts = {}) => castShadow(personSvg, foot, { lamp: tvLightPt, col: E.black, a: 0.44 * clamp(0.35 + 0.65 * tvGlow), ...opts }),
    at: {
      lamp: tvLightPt.map(r1),
      tvLight: { from: tvLightPt.map(r1), col: rimCol(), a: r1(0.92 * tvGlow) },
      chair: {
        seat: trPt(S.chair.at.seat).map(r1),
        backTop: trPt(S.chair.at.backTop).map(r1),
        armL: trPt(S.chair.at.armL).map(r1),
        armR: trPt(S.chair.at.armR).map(r1),
        behindFloor: trPt(S.chair.at.behindFloor).map(r1),
      },
      hallway: {
        threshold: trPt([664, 622]).map(r1),
        opening: [trPt([550, 141]), trPt([777, 623])].flat().map(r1),
      },
      mirror: {
        ...mir.at,
        cx: r1(trPt([mir.at.cx, mir.at.cy])[0]),
        cy: r1(trPt([mir.at.cx, mir.at.cy])[1]),
      },
      tv: {
        ...tvObj.at,
        cx: r1(trPt([tvObj.at.cx, tvObj.at.cy])[0]),
        cy: r1(trPt([tvObj.at.cx, tvObj.at.cy])[1]),
        dot: trPt(tvObj.at.dot).map(r1),
        light: tvLightPt.map(r1),
      },
      scissors: trPt(S.basket.scissorsAt).map(r1),
      floorY: r1(trPt([664, 622])[1]),
    },
    viewBox: o._viewBox ?? [0, 0, 1080, 1920],
  };
}

// ================================================================
// 10. VIEW: "chairNear" (Shot 1 / k1-first-v2.jpg background, 1080x1920)
// ================================================================
function buildChairNear(o) {
  const { t, freeze, snow, dot, flick, tvGlow, tvGlowStatic, reflection, tvReflection, wallShadow } = o;
  // Measured directly from k1-first-v2.jpg (1080 x 1920):
  // Mirror: frame x 38..330, y 35..555; Hallway: casing x 372..745, lintel (372,104)->(745,265), opening x 430..697
  const hallOpen = [[430, 188], [697, 304], [697, 940], [430, 940]];
  const hallOuter = [[372, 104], [745, 265], [745, 940], [372, 940]];
  const hallOpenD = absPoly(hallOpen);
  const hallHoleD = absPoly([...hallOpen].reverse());

  const tgKey = Math.round(tvGlowStatic * 20);
  const S = cached(`chairNearStatic|tg${tgKey}`, () => {
    const hall = hallwayInterior(hallOpen, { side: "right", scale: 1.28 });
    let wall = `<path d="M-320,-320L1400,-320L1400,2240L-320,2240Z${hallHoleD}" fill="${E.black}" fill-rule="evenodd"/>`;
    wall += oxbloodWall([[-280, -280], [790, 234], [790, 980], [-280, 980]], {
      cols: 14, rows: 12, foreshorten: 0.62, sinkDir: "right", seed: 19,
      holeD: hallHoleD, holeBox: [430, 188, 697, 940], scale: 1.32, darkTop: 0.22, darkFar: 0.86,
      focalPt: [180, 320], fadeRadius: 680,
    });

    // Ceiling planks & 3 transverse walnut beams matching k1-first-v2.jpg: cornice (270,0)->(772,234)
    const ceilQ = [[40, -280], [1360, -280], [1360, 180], [772, 234]];
    let planks = "";
    for (let i = 1; i <= 8; i++) {
      const u = i / 9, ax = lerp(190, 765, u), ay = lerp(-40, 228, u);
      planks += stroke(`M${P(ax, ay)}L${P(ax + 680, ay - 230)}`, INK, 2.8, 0.8);
    }
    wall += clipTo(absPoly(ceilQ), fill(absPoly(ceilQ), mix(M.walnutD, E.black, 0.48)) + planks);
    wall += walnutBeam([[408, 60], [690, -135], [785, -135], [468, 88]], [[468, 88], [785, -135], [800, -120], [482, 95]], { seed: 501, scale: 1.25, dark: 0.28, rimA: 0 });
    wall += walnutBeam([[542, 124], [995, -145], [1110, -145], [608, 155]], [[608, 155], [1110, -145], [1125, -130], [622, 162]], { seed: 511, scale: 1.25, dark: 0.30, rimA: 0 });
    wall += walnutBeam([[672, 186], [1285, -110], [1390, -110], [735, 216]], [[735, 216], [1390, -110], [1402, -96], [748, 222]], { seed: 521, scale: 1.25, dark: 0.34, rimA: 0 });
    wall += walnutBeam([[-180, -210], [785, 212], [785, 244], [-180, -172]], [[-180, -172], [785, 244], [785, 258], [-180, -156]], { seed: 531, scale: 1.25, dark: 0.25, rimA: 0 });

    wall += hallwayCasing(hallOuter, hallOpen, { scale: 1.26, tvSide: "right", tvGlow: tvGlowStatic });

    const chair = armchairFrontNear({ tvGlow: tvGlowStatic });
    const mirDef = hallMirror({ x: 38, y: 35, w: 292, h: 525, skewY: 22, scale: 1.32, tvGlow: tvGlowStatic });
    return { hall, wall, chair, mirDef };
  });

  const mn = GR.moodNow();
  let mir, tvObj;
  try {
    GR.mood("tv");
    mir = reflection ? hallMirror({ x: 38, y: 35, w: 292, h: 525, skewY: 22, scale: 1.32, reflection, tvGlow: tvGlowStatic }) : S.mirDef;
    tvObj = televisionSet({
      backTop: [862, 1210], frontTop: [1250, 1045], rightTop: [1390, 1050],
      backBot: [874, 1685], frontBot: [1250, 1795], rightBot: [1390, 1790],
      legs: [{ top: [905, 1692], tip: [892, 1895], w: 30 }],
      hasControls: false,
      scale: 1.48,
      t, freeze, snow, dot, flick, reflection: tvReflection,
    });
  } finally {
    GR.mood(mn.a, mn.b, mn.u);
  }

  const shLayer = wallShadow
    ? clipTo("M-280,-280L790,234L790,980L-280,980Z", `<g opacity="0.65" style="mix-blend-mode:multiply">${wallShadow}</g>`)
    : "";

  const tvLightPt = [995, 1435];
  return {
    hall: S.hall,
    wall: S.wall + mir.svg + shLayer,
    floor: "",
    back: S.hall + S.wall + mir.svg + shLayer,
    mid: S.chair.back,
    chairBack: S.chair.back,
    chairFront: S.chair.front,
    tv: tvObj.svg,
    front: tvObj.svg + S.chair.front,
    light: buildRoomLight({ tvAt: tvLightPt, dinnerAt: [840, 420], coneBox: [140, 420, 1060, 1880], tvGlow, t, freeze, bleedRect: [-320, -320, 1720, 2560], moteCount: 24, scale: 1.25 }),
    inHall: (svg) => clipTo(hallOpenD, svg),
    inMirror: mir.inMirror,
    inTv: tvObj.inTv,
    shadow: (personSvg, foot, opts = {}) => castShadow(personSvg, foot, { lamp: tvLightPt, col: E.black, a: 0.45, ...opts }),
    at: {
      lamp: tvLightPt,
      tvLight: { from: tvLightPt, col: rimCol(), a: r1(0.94 * tvGlow) },
      chair: S.chair.at,
      hallway: { threshold: [564, 940], opening: [430, 188, 697, 940] },
      mirror: mir.at,
      tv: tvObj.at,
      floorY: 1860,
    },
    viewBox: [0, 0, 1080, 1920],
  };
}

// ================================================================
// 11. VIEW: "fromChairUp" (Shot 3: low angle from Jack's chair looking up
//     at Nell against the oxblood diamond wall & ceiling beams; wallShadow!)
// ================================================================
function buildFromChairUp(o) {
  const { t, freeze, tvGlow, tvGlowStatic, wallShadow } = o;
  const hallOpen = [[865, 355], [1220, 480], [1220, 1880], [865, 1880]];
  const hallOuter = [[795, 255], [1290, 430], [1290, 1880], [795, 1880]];
  const hallHoleD = absPoly([...hallOpen].reverse());

  const tgKey = Math.round(tvGlowStatic * 20);
  const S = cached(`fromChairUpStatic|tg${tgKey}`, () => {
    const hall = hallwayInterior(hallOpen, { side: "right", scale: 1.4 });
    let wall = `<path d="M-320,-320L1400,-320L1400,2240L-320,2240Z${hallHoleD}" fill="${E.black}" fill-rule="evenodd"/>`;
    wall += oxbloodWall([[-280, 95], [1340, 435], [1340, 2160], [-280, 2160]], {
      cols: 16, rows: 18, foreshorten: 0.78, sinkDir: "right", seed: 37,
      holeD: hallHoleD, holeBox: [865, 355, 1220, 1880], scale: 1.45, darkTop: 0.24, darkFar: 0.76,
      focalPt: [360, 760], fadeRadius: 820,
    });

    const ceilQ = [[-280, -280], [1360, -280], [1360, 440], [-280, 105]];
    let planks = "";
    for (let i = 1; i <= 10; i++) {
      const u = i / 11, ay = lerp(-240, 95, u), by = lerp(-120, 425, u);
      planks += stroke(`M-280,${r1(ay)}L1360,${r1(by)}`, INK, 3.0, 0.82);
    }
    wall += clipTo(absPoly(ceilQ), fill(absPoly(ceilQ), mix(M.walnutD, E.black, 0.42)) + planks);
    for (const [xT, xC, yC, sd] of [[210, 80, 185, 601], [650, 445, 262, 611], [1130, 830, 342, 621]]) {
      wall += walnutBeam(
        [[xC, yC], [xT, -280], [xT + 118, -280], [xC + 86, yC + 18]],
        [[xC + 86, yC + 18], [xT + 118, -280], [xT + 142, -280], [xC + 104, yC + 25]],
        { seed: sd, scale: 1.4, dark: 0.24, rimEdge: [[xC + 86, yC + 18], [xT + 118, -280]], rimA: 0.34 * tvGlowStatic });
    }
    wall += walnutBeam(
      [[-280, 68], [1340, 408], [1340, 452], [-280, 114]],
      [[-280, 114], [1340, 452], [1340, 470], [-280, 130]],
      { seed: 631, scale: 1.4, dark: 0.22, rimEdge: [[-240, 116], [1120, 404]], rimA: 0.30 * tvGlowStatic });

    const mir = hallMirror({ x: -215, y: 210, w: 335, h: 1380, skewY: 24, scale: 1.45, tvGlow: tvGlowStatic });
    wall += mir.svg + hallwayCasing(hallOuter, hallOpen, { scale: 1.38, tvSide: "right", tvGlow: tvGlowStatic });

    const crestPts = [[-280, 1710], [60, 1658], [330, 1692], [465, 1795], [520, 2180], [-280, 2180]];
    const crestD = absCurve(crestPts);
    const front = inked(crestD, "#582f15", 5.2)
      + velvetDamask(crestD, [-240, 1655, 510, 2160], { sprigW: 54, sprigH: 112, pitchX: 102, pitchY: 90, scale: 1.7, seed: 641, darkAmt: 0.45 })
      + stroke(crestD, INK, 4.8)
      + swell([[65, 1660], [330, 1694], [465, 1796]], 4.4, E.rimTv, 0.72 * tvGlowStatic)
      + laceDoily(115, 1662, 370, 215, { scale: 1.7, tvGlow: tvGlowStatic, archTop: true });

    return { hall, wall, front };
  });

  const wallClipD = "M-280,108L1340,446L1340,2160L-280,2160Z";
  const shSvg = wallShadow
    ? clipTo(wallClipD, `<g opacity="0.68" style="mix-blend-mode:multiply">${wallShadow}</g>`)
    : "";

  const tvLightPt = [1180, 1740];
  return {
    hall: S.hall,
    wall: S.wall + shSvg,
    floor: "",
    back: S.hall + S.wall + shSvg,
    mid: "",
    chairBack: "",
    chairFront: S.front,
    tv: "",
    front: S.front,
    light: buildRoomLight({ tvAt: tvLightPt, dinnerAt: [1020, 560], coneBox: [120, 320, 1140, 1920], tvGlow, t, freeze, bleedRect: [-320, -320, 1720, 2560], moteCount: 26, scale: 1.3 }),
    inHall: (svg) => clipTo(absPoly(hallOpen), svg),
    inMirror: (svg) => svg,
    inTv: (svg) => svg,
    wallShadow: (svg) => clipTo(wallClipD, `<g opacity="0.68" style="mix-blend-mode:multiply">${svg}</g>`),
    shadow: (personSvg, foot, opts = {}) => castShadow(personSvg, foot, { lamp: tvLightPt, behind: true, col: E.black, a: 0.56, ...opts }),
    at: {
      lamp: tvLightPt,
      tvLight: { from: tvLightPt, col: rimCol(), a: r1(0.92 * tvGlow) },
      wallShadowAt: [650, 960],
      chair: { backTop: [160, 1668] },
      hallway: { opening: [865, 355, 1220, 1880] },
    },
    viewBox: [0, 0, 1080, 1920],
  };
}

// ================================================================
// 12. VIEW: "hallway" (Shot 15 / k4-hallway.jpg: centered dark hallway
//     between foreground armchair arm left and glowing television right!)
// ================================================================
const HALLWAY_FLOOR_POLY = [[-280, 1120], [282, 986], [820, 986], [1360, 965], [1360, 2220], [-280, 2220]];
const HALLWAY_LIGHT_BOX = [350, 1150, 960, 1740];

function buildHallwayView(o) {
  const { t, freeze, snow, dot, flick, tvGlow, tvGlowStatic, reflection, tvReflection, photoFaces } = o;
  const hallOpen = [[324, 168], [770, 168], [770, 985], [324, 985]];
  const hallOuter = [[278, 112], [816, 112], [816, 988], [278, 988]];
  const hallOpenD = absPoly(hallOpen);
  const hallHoleD = absPoly([...hallOpen].reverse());

  const tgKey = Math.round(tvGlowStatic * 20);
  const S = cached(`hallwayStatic|tg${tgKey}`, () => {
    const hall = hallwayInterior(hallOpen, { twoSides: true, scale: 1.15 });
    let wall = `<path d="M-320,-320L1400,-320L1400,2240L-320,2240Z${hallHoleD}" fill="${E.black}" fill-rule="evenodd"/>`;

    wall += oxbloodWall([[-280, -180], [282, 104], [282, 988], [-280, 1120]], {
      cols: 8, rows: 14, foreshorten: 0.72, sinkDir: "right", seed: 41, scale: 1.1, darkTop: 0.25, darkFar: 0.65,
      focalPt: [110, 420], fadeRadius: 520,
    });
    wall += oxbloodWall([[1038, -220], [1360, -220], [1360, 920], [1038, 920]], {
      cols: 5, rows: 15, foreshorten: 1, sinkDir: "left", seed: 43, scale: 1.15, darkTop: 0.25, darkFar: 0.35,
      focalPt: [1080, 380], fadeRadius: 420,
    });
    wall += walnutBeam([[1012, -280], [1042, -280], [1042, 860], [1012, 860]], null, { seed: 701, scale: 1.1, dark: 0.25, along: "v", rimA: 0 });

    const ceilQ = [[-260, -280], [1340, -280], [1015, 112], [278, 112]];
    let planks = "";
    for (let i = -5; i <= 5; i++) {
      planks += stroke(`M${P(547 + i * 74, 112)}L${P(547 + i * 165, -280)}`, INK, 2.4, 0.78);
    }
    wall += clipTo(absPoly(ceilQ), fill(absPoly(ceilQ), mix(M.walnutD, E.black, 0.44)) + planks);
    for (const [bx0, bx1, tx0, tx1, sd] of [
      [285, 326, 40, 125, 711],
      [428, 474, 345, 435, 717],
      [618, 664, 655, 745, 723],
      [766, 808, 965, 1050, 729],
    ]) {
      wall += walnutBeam([[bx0, 108], [tx0, -280], [tx1, -280], [bx1, 108]], null, { seed: sd, scale: 1.1, dark: 0.28, rimA: 0 });
    }
    wall += walnutBeam([[268, 86], [826, 86], [826, 114], [268, 114]], null, { seed: 733, scale: 1.1, dark: 0.25, rimA: 0 });
    wall += hallwayCasing(hallOuter, hallOpen, { scale: 1.12, tvSide: "right", tvGlow: tvGlowStatic });

    wall += rearKitchenDoor({ x: 878, y: 310, w: 138, h: 495, scale: 0.92, open: 0.15 });
    const floorBase = carpetBase(HALLWAY_FLOOR_POLY, { lightBox: HALLWAY_LIGHT_BOX, scale: 1.18, dense: 1.2 });
    const table = rearDiningTable({ x: 846, y: 585, w: 220, h: 255, scale: 0.92, tvGlow: tvGlowStatic });
    const dresser = walnutDresser({ x0: -280, x1: 215, xSide: 238, yTop: 726, yBot: 1120, scale: 0.95, tvGlow: tvGlowStatic });

    const wingPts = [[-260, 960], [-10, 995], [122, 1095], [182, 1345], [202, 1605], [-260, 1660]];
    const wingD = absCurve(wingPts);
    const armPts = [[-260, 1545], [335, 1548], [442, 1588], [482, 1695], [472, 1855], [446, 2180], [-260, 2180]];
    const armD = absCurve(armPts);
    const throwPts = [[-260, 1295], [28, 1288], [136, 1505], [248, 1695], [254, 1795], [-260, 1775]];
    const throwD = absCurve(throwPts);
    let tassels = "";
    for (let i = 0; i < 12; i++) {
      const tx = lerp(-40, 244, i / 11), ty = lerp(1765, 1792, i / 11);
      tassels += inked(lens(tx, ty, tx + jit(i, 6), ty + 78 + 20 * hash(i * 3), 3.6, 2), i % 2 ? "#d8b394" : "#8f6d54", 2.2);
    }
    let folk = "";
    for (const [fx, fy] of [[-12, 1395], [58, 1535], [148, 1685], [32, 1675]]) {
      let st = "";
      for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; st += lens(fx, fy, fx + Math.cos(a) * 26, fy + Math.sin(a) * 22, 4.2); }
      folk += fill(st, "#7d1a22", 0.88);
    }
    const chairFG = inked(wingD, "#4a2915", 4.6)
      + velvetDamask(wingD, [-200, 960, 204, 1640], { sprigW: 48, sprigH: 100, pitchX: 90, pitchY: 82, scale: 1.45, seed: 741, darkAmt: 0.42 })
      + stroke(wingD, INK, 4.4)
      + swell([[4, 1000], [124, 1098], [184, 1348], [202, 1545]], 3.8, E.rimTv, 0.65 * tvGlowStatic)
      + inked(armD, "#582f15", 4.8)
      + velvetDamask(armD, [-200, 1545, 484, 2150], { sprigW: 50, sprigH: 104, pitchX: 94, pitchY: 84, scale: 1.5, seed: 747, darkAmt: 0.44 })
      + stroke(armD, INK, 4.6)
      + swell([[180, 1550], [338, 1550], [444, 1590], [482, 1696], [472, 1850]], 4.4, E.rimTv, 0.82 * tvGlowStatic)
      + tassels + inked(throwD, "#cba988", 4.0, folk);

    const mirDef = hallMirror({ x: 16, y: 85, w: 208, h: 615, skewY: 20, scale: 1.05, tvGlow: tvGlowStatic });
    const photoDef = weddingFrame({ x: 8, y: 505, w: 176, h: 218, scale: 1.02, tvGlow: tvGlowStatic });
    return { hall, wall, floorBase, table, dresser, chairFG, mirDef, photoDef };
  });

  const mn = GR.moodNow();
  let mir, photo, floorDyn, tvObj;
  try {
    GR.mood("tv");
    mir = reflection ? hallMirror({ x: 16, y: 85, w: 208, h: 615, skewY: 20, scale: 1.05, reflection, tvGlow: tvGlowStatic }) : S.mirDef;
    photo = photoFaces ? weddingFrame({ x: 8, y: 505, w: 176, h: 218, scale: 1.02, tvGlow: tvGlowStatic, photoFaces }) : S.photoDef;
    floorDyn = carpetLight(HALLWAY_FLOOR_POLY, {
      lightBox: HALLWAY_LIGHT_BOX, scale: 1.18, tvGlow, dense: 1.2, t: freeze ? 0.35 : t,
    });
    tvObj = televisionSet({
      backTop: [876, 875], frontTop: [1052, 792], rightTop: [1360, 796],
      backBot: [880, 1345], frontBot: [1052, 1468], rightBot: [1360, 1460],
      legs: [
        { top: [906, 1362], tip: [890, 1538], w: 24 },
        { top: [1038, 1456], tip: [1046, 1654], w: 28 },
      ],
      hasControls: true,
      scale: 1.05,
      t, freeze, snow, dot, flick, reflection: tvReflection,
    });
  } finally {
    GR.mood(mn.a, mn.b, mn.u);
  }

  const tvLightPt = tvObj.at.light;
  return {
    hall: S.hall,
    wall: S.wall + mir.svg,
    floor: S.floorBase + floorDyn + S.table + S.dresser + photo,
    back: S.hall + S.wall + mir.svg + S.floorBase + floorDyn + S.table + S.dresser + photo,
    mid: "",
    chairBack: "",
    chairFront: S.chairFG,
    tv: tvObj.svg,
    front: tvObj.svg + S.chairFG,
    light: buildRoomLight({ tvAt: tvLightPt, dinnerAt: [920, 420], coneBox: [220, 520, 1020, 1860], tvGlow, t, freeze, bleedRect: [-320, -320, 1720, 2560], moteCount: 28, scale: 1.15 }),
    inHall: (svg) => clipTo(hallOpenD, svg),
    inMirror: mir.inMirror,
    inTv: tvObj.inTv,
    shadow: (personSvg, foot, opts = {}) => castShadow(personSvg, foot, { lamp: tvLightPt, behind: false, squash: -0.45, col: E.black, a: 0.58 * tvGlow, ...opts }),
    at: {
      lamp: tvLightPt,
      tvLight: { from: tvLightPt, col: rimCol(), a: r1(0.94 * tvGlow) },
      hallway: { threshold: [547, 985], walkSpot: [525, 1340], opening: [324, 168, 770, 985] },
      mirror: mir.at,
      tv: tvObj.at,
      chair: { armR: [350, 1560] },
      floorY: 986,
    },
    viewBox: [0, 0, 1080, 1920],
  };
}

// ================================================================
// 13. VIEW: "mirrorNear" (Shots 6 & 9: round-topped hall mirror close-up
//     with reflected dark doorway behind & reflection slot!)
// ================================================================
function buildMirrorNear(o) {
  const { t, freeze, tvGlow, tvGlowStatic, reflection, photoFaces } = o;
  const mn = GR.moodNow();
  const isMorning = (mn.u > 0.5 ? mn.b : mn.a) === "morning";

  const tgKey = Math.round(tvGlowStatic * 20);
  const S = cached(`mirrorNearStatic|tg${tgKey}`, () => {
    let wall = fill("M-320,-320L1400,-320L1400,2240L-320,2240Z", E.black);
    wall += oxbloodWall([[-300, -300], [1380, -300], [1380, 1880], [-300, 1880]], {
      cols: 14, rows: 18, foreshorten: 1, sinkDir: "right", seed: 53, scale: 1.75, darkTop: 0.24, darkFar: 0.42,
      focalPt: [540, 820], fadeRadius: 960,
    });
    wall += walnutBeam([[-300, -140], [1380, -90], [1380, -28], [-300, -78]], null, { seed: 801, scale: 1.6, dark: 0.25, rimA: 0 });
    const dresser = walnutDresser({ x0: -300, x1: 1120, xSide: 1185, yTop: 1735, yBot: 2220, scale: 1.65, tvGlow: tvGlowStatic });
    const mirDef = hallMirror({ x: 96, y: 88, w: 888, h: 1650, skewY: 0, scale: 2.35, showDoorwayInGlass: true, tvGlow: tvGlowStatic });
    const photoDef = weddingFrame({ x: -75, y: 1385, w: 255, h: 355, scale: 1.6, tvGlow: tvGlowStatic });
    return { wall: wall + dresser, mirDef, photoDef };
  });

  let mir, photo;
  try {
    GR.mood("tv");
    mir = reflection
      ? hallMirror({ x: 96, y: 88, w: 888, h: 1650, skewY: 0, scale: 2.35, reflection, showDoorwayInGlass: true, tvGlow: tvGlowStatic })
      : S.mirDef;
    photo = photoFaces ? weddingFrame({ x: -75, y: 1385, w: 255, h: 355, scale: 1.6, tvGlow: tvGlowStatic, photoFaces }) : S.photoDef;
  } finally {
    GR.mood(mn.a, mn.b, mn.u);
  }

  const tvLightPt = isMorning ? [540, 420] : [1160, 1520];
  return {
    hall: "",
    wall: S.wall,
    floor: "",
    back: S.wall + mir.svg,
    mid: "",
    chairBack: "",
    chairFront: "",
    tv: "",
    front: photo,
    light: buildRoomLight({ tvAt: tvLightPt, dinnerAt: [1120, 620], coneBox: [140, 260, 1020, 1820], tvGlow, t, freeze, bleedRect: [-320, -320, 1720, 2560], moteCount: 18, scale: 1.5 }),
    inHall: (svg) => svg,
    inMirror: mir.inMirror,
    inTv: (svg) => svg,
    shadow: (personSvg, foot, opts = {}) => castShadow(personSvg, foot, { lamp: tvLightPt, col: E.black, a: 0.36, ...opts }),
    at: {
      lamp: tvLightPt,
      tvLight: { from: tvLightPt, col: rimCol(), a: r1(0.88 * tvGlow) },
      mirror: mir.at,
      dresserTopY: 1735,
    },
    viewBox: [0, 0, 1080, 1920],
  };
}

// ================================================================
// 14. VIEW: "carpetLow" (Shots 18-19, 28-32)
// ================================================================
const CARPET_LOW_POLY = [[-300, 646], [445, 595], [855, 595], [1380, 588], [1380, 2220], [-300, 2220]];
const CARPET_LOW_BOX = [140, 690, 1140, 1880];

function buildCarpetLow(o) {
  const { t, freeze, snow, dot, flick, tvGlow, tvGlowStatic, scissors } = o;
  const hallOpen = [[485, -240], [775, -240], [775, 595], [485, 595]];
  const hallOuter = [[438, -260], [822, -260], [822, 598], [438, 598]];
  const hallHoleD = absPoly([...hallOpen].reverse());

  const tgKey = Math.round(tvGlowStatic * 20);
  const S = cached(`carpetLowStatic|sc${scissors ? 1 : 0}|tg${tgKey}`, () => {
    const hall = hallwayInterior(hallOpen, { side: "right", scale: 1.15 });
    let wall = `<path d="M-320,-320L1400,-320L1400,2240L-320,2240Z${hallHoleD}" fill="${E.black}" fill-rule="evenodd"/>`;
    wall += oxbloodWall([[-280, -280], [855, -280], [855, 602], [-280, 650]], {
      cols: 14, rows: 11, foreshorten: 0.68, sinkDir: "right", seed: 67,
      holeD: hallHoleD, holeBox: [485, -240, 775, 595], scale: 1.15, darkTop: 0.48, darkFar: 0.88,
      focalPt: [220, 180], fadeRadius: 620,
    });
    wall += inked(absPoly([[-280, 616], [442, 578], [442, 604], [-280, 650]]), M.walnutD, 3.2)
      + hallwayCasing(hallOuter, hallOpen, { scale: 1.15, tvSide: "right", tvGlow: tvGlowStatic });

    const floorBase = carpetBase(CARPET_LOW_POLY, { lightBox: CARPET_LOW_BOX, scale: 1.42, dense: 1.45, seed: 173 });
    const table = rearDiningTable({ x: 855, y: 275, w: 265, h: 330, scale: 0.9, tvGlow: tvGlowStatic });
    const ch = armchair34({ x: -12, y: 150, scale: 0.88, tvGlow: tvGlowStatic, pillow: false, throwBlanket: true });
    const bsk = wickerBasket({ x: -115, y: 425, w: 230, h: 308, scale: 0.95, tvGlow: tvGlowStatic, scissors });
    return { hall, wall, floorBase, table, chair: ch, basket: bsk };
  });

  const mn = GR.moodNow();
  let floorDyn, tvObj;
  try {
    GR.mood("tv");
    floorDyn = carpetLight(CARPET_LOW_POLY, {
      lightBox: CARPET_LOW_BOX, scale: 1.42, tvGlow, dense: 1.45, seed: 173, t: freeze ? 0.35 : t,
    });
    tvObj = televisionSet({
      backTop: [920, 82], frontTop: [1155, 10], rightTop: [1380, 14],
      backBot: [925, 545], frontBot: [1152, 675], rightBot: [1380, 665],
      legs: [
        { top: [956, 565], tip: [934, 795], w: 26 },
        { top: [1132, 665], tip: [1142, 955], w: 30 },
      ],
      hasControls: true,
      scale: 1.15,
      t, freeze, snow, dot, flick,
    });
  } finally {
    GR.mood(mn.a, mn.b, mn.u);
  }

  const tvLightPt = [985, 420];
  return {
    hall: S.hall,
    wall: S.wall,
    floor: S.floorBase + floorDyn + S.table,
    back: S.hall + S.wall + S.floorBase + floorDyn + S.table,
    mid: S.chair.back + S.chair.front + S.basket.svg,
    chairBack: S.chair.back,
    chairFront: S.chair.front,
    tv: tvObj.svg,
    front: tvObj.svg,
    light: buildRoomLight({ tvAt: tvLightPt, dinnerAt: [940, 180], coneBox: [60, 360, 1120, 2020], tvGlow, t, freeze, bleedRect: [-320, -320, 1720, 2560], moteCount: 32, scale: 1.3 }),
    inHall: (svg) => clipTo(absPoly(hallOpen), svg),
    inMirror: (svg) => svg,
    inTv: tvObj.inTv,
    shadow: (personSvg, foot, opts = {}) => castShadow(personSvg, foot, { lamp: tvLightPt, col: E.black, a: 0.55 * tvGlow, ...opts }),
    at: {
      lamp: tvLightPt,
      tvLight: { from: tvLightPt, col: rimCol(), a: r1(0.95 * tvGlow) },
      carpetHeadSpot: [470, 1340],
      ribbonSpot: [275, 1640],
      scissorsFloorSpot: [735, 1620],
      chairBackFloor: [185, 785],
      hallway: { threshold: [630, 595], jackStandSpot: [655, 815] },
      tv: tvObj.at,
      floorY: 595,
    },
    viewBox: [0, 0, 1080, 1920],
  };
}

// ================================================================
// 15. VIEW: "behindChair" (Shot 27)
// ================================================================
const BEHIND_FLOOR_POLY = [[-280, 915], [658, 892], [1380, 1125], [1380, 2220], [-280, 2220]];
const BEHIND_LIGHT_BOX = [220, 980, 960, 1520];

function buildBehindChair(o) {
  const { t, freeze, snow, dot, flick, tvGlow, tvGlowStatic, tvReflection, kitchenDoor } = o;

  const tgKey = Math.round(tvGlowStatic * 20);
  const S = cached(`behindChairStatic|kd${Math.round(kitchenDoor * 100)}|tg${tgKey}`, () => {
    let wall = fill("M-320,-320L1400,-320L1400,2240L-320,2240Z", E.black);
    wall += oxbloodWall([[655, 165], [1380, -140], [1380, 1140], [655, 920]], {
      cols: 11, rows: 14, foreshorten: 0.65, sinkDir: "left", seed: 73, scale: 1.2, darkTop: 0.35, darkFar: 0.85,
      focalPt: [1080, 420], fadeRadius: 560,
    });
    const ceilQ = [[-280, -280], [1380, -280], [1380, -135], [655, 168], [-280, 185]];
    let planks = "";
    for (let i = 0; i < 9; i++) {
      const u = i / 8;
      planks += stroke(`M${P(lerp(-220, 1220, u), -280)}L${P(lerp(-60, 740, u), 172)}`, INK, 2.6, 0.8);
    }
    wall += clipTo(absPoly(ceilQ), fill(absPoly(ceilQ), mix(M.walnutD, E.black, 0.46)) + planks);
    for (const [bx, tx, sd] of [[45, -140, 811], [335, 250, 817], [615, 680, 823], [885, 1120, 829]]) {
      wall += walnutBeam([[bx, 174], [tx, -280], [tx + 82, -280], [bx + 54, 170]], null, { seed: sd, scale: 1.15, dark: 0.30, rimA: 0 });
    }
    wall += walnutBeam([[-280, 162], [658, 152], [658, 184], [-280, 196]], null, { seed: 833, scale: 1.15, dark: 0.36, rimA: 0 })
      + walnutBeam([[655, 152], [1380, -156], [1380, -120], [655, 184]], null, { seed: 839, scale: 1.15, dark: 0.28, rimA: 0 });

    wall += rearKitchenDoor({ x: 365, y: 295, w: 196, h: 585, scale: 1.05, open: kitchenDoor });
    const floorBase = carpetBase(BEHIND_FLOOR_POLY, { lightBox: BEHIND_LIGHT_BOX, scale: 1.18, dense: 1.1, seed: 191 });
    const table = rearDiningTable({ x: -35, y: 580, w: 345, h: 315, scale: 1.0, tvGlow: tvGlowStatic });

    const chairRear = [
      [-120, 2220], [-88, 1465], [-36, 1255], [75, 1168],
      [295, 1142], [535, 1154], [695, 1218], [785, 1345],
      [818, 1565], [852, 2220],
    ];
    const chairRearD = absCurve(chairRear);
    const wingRearR = [[672, 1210], [774, 1235], [842, 1355], [852, 1565], [804, 1620], [768, 1365]];
    const wingRearRD = absCurve(wingRearR);

    const chBack = inked(wingRearRD, "#582f15", 4.6)
      + velvetDamask(wingRearRD, [670, 1210, 855, 1625], { sprigW: 50, sprigH: 102, pitchX: 94, pitchY: 84, scale: 1.5, seed: 851, darkAmt: 0.32 })
      + stroke(wingRearRD, INK, 4.4)
      + swell([[710, 1218], [778, 1238], [842, 1358], [850, 1555]], 4.8, E.rimTv, 0.88 * tvGlowStatic)
      + inked(chairRearD, "#381c0d", 5.0,
        fill(absPoly([[520, 1150], [860, 1150], [860, 2220], [520, 2220]]), "#582f15", 0.28))
      + velvetDamask(chairRearD, [-95, 1140, 855, 2180], { sprigW: 56, sprigH: 114, pitchX: 106, pitchY: 94, scale: 1.6, seed: 857, darkAmt: 0.62 })
      + stroke(chairRearD, INK, 4.8)
      + laceDoily(368, 1146, 396, 212, { scale: 1.72, tvGlow: tvGlowStatic, archTop: true })
      + swell([[85, 1166], [305, 1142], [540, 1155], [696, 1218]], 4.2, E.rimTv, 0.76 * tvGlowStatic);

    return { wall, floorBase, table, chBack };
  });

  const mn = GR.moodNow();
  let floorDyn, tvObj;
  try {
    GR.mood("tv");
    floorDyn = carpetLight(BEHIND_FLOOR_POLY, {
      lightBox: BEHIND_LIGHT_BOX, scale: 1.18, tvGlow, dense: 1.1, seed: 191, t: freeze ? 0.35 : t,
    });
    tvObj = televisionSet({
      backTop: [748, 742], frontTop: [1045, 678], rightTop: [1255, 712],
      backBot: [754, 1145], frontBot: [1042, 1265], rightBot: [1250, 1242],
      legs: [
        { top: [785, 1158], tip: [768, 1345], w: 24 },
        { top: [1016, 1255], tip: [1028, 1475], w: 28 },
        { top: [1195, 1245], tip: [1206, 1435], w: 24, dark: 0.45 },
      ],
      hasControls: true,
      scale: 1.08,
      t, freeze, snow, dot, flick, reflection: tvReflection,
    });
  } finally {
    GR.mood(mn.a, mn.b, mn.u);
  }

  const tvLightPt = tvObj.at.light;
  return {
    hall: "",
    wall: S.wall,
    floor: S.floorBase + floorDyn + S.table,
    back: S.wall + S.floorBase + floorDyn + S.table + tvObj.svg,
    mid: "",
    chairBack: "",
    chairFront: S.chBack,
    tv: tvObj.svg,
    front: S.chBack,
    light: buildRoomLight({ tvAt: tvLightPt, dinnerAt: [180, 420], coneBox: [80, 420, 1020, 1780], tvGlow, t, freeze, bleedRect: [-320, -320, 1720, 2560], moteCount: 28, scale: 1.2 }),
    inHall: (svg) => svg,
    inMirror: (svg) => svg,
    inTv: tvObj.inTv,
    shadow: (personSvg, foot, opts = {}) => castShadow(personSvg, foot, { lamp: tvLightPt, col: E.black, a: 0.48 * tvGlow, ...opts }),
    at: {
      lamp: tvLightPt,
      tvLight: { from: tvLightPt, col: rimCol(), a: r1(0.94 * tvGlow) },
      chair: { backTop: [368, 1148], jackHeadSpot: [375, 1085], nellStandSpot: [455, 760] },
      tv: tvObj.at,
      floorY: 915,
    },
    viewBox: [0, 0, 1080, 1920],
  };
}

// ================================================================
// 16. VIEW: "tvGlass" (Shot 23: close dark television glass with white dot)
// ================================================================
const TV_GLASS_FLOOR_POLY = [[-300, 1580], [1380, 1580], [1380, 2240], [-300, 2240]];
const TV_GLASS_LIGHT_BOX = [80, 1620, 1000, 2140];

function buildTvGlass(o) {
  const { t, freeze, snow, dot, flick, tvGlow, tvReflection, reflection } = o;
  const S = cached("tvGlassStatic", () => {
    let wall = fill("M-320,-320L1400,-320L1400,2240L-320,2240Z", E.black);
    wall += oxbloodWall([[-300, -300], [1380, -300], [1380, 1620], [-300, 1620]], {
      cols: 14, rows: 17, foreshorten: 1, sinkDir: "left", seed: 89, scale: 1.65, darkTop: 0.45, darkFar: 0.65,
      focalPt: [540, 720], fadeRadius: 880,
    });
    const floorBase = carpetBase(TV_GLASS_FLOOR_POLY, { lightBox: TV_GLASS_LIGHT_BOX, scale: 1.4, dense: 0.9 });
    return { wall, floorBase };
  });

  const mn = GR.moodNow();
  let floorDyn, tvObj;
  try {
    GR.mood("tv");
    floorDyn = carpetLight(TV_GLASS_FLOOR_POLY, {
      lightBox: TV_GLASS_LIGHT_BOX, scale: 1.4, tvGlow, dense: 0.9, t: freeze ? 0.35 : t,
    });
    tvObj = televisionSet({
      backTop: [-85, 255], frontTop: [1165, 225], rightTop: [1380, 245],
      backBot: [-80, 1685], frontBot: [1162, 1735], rightBot: [1380, 1715],
      legs: [
        { top: [65, 1692], tip: [35, 2220], w: 54 },
        { top: [1015, 1728], tip: [1045, 2220], w: 58 },
      ],
      hasControls: true,
      scale: 2.35,
      t, freeze, snow, dot, flick,
      reflection: tvReflection || reflection,
    });
  } finally {
    GR.mood(mn.a, mn.b, mn.u);
  }

  const tvLightPt = tvObj.at.dot;
  return {
    hall: "",
    wall: S.wall,
    floor: S.floorBase + floorDyn,
    back: S.wall + S.floorBase + floorDyn + tvObj.svg,
    mid: "",
    chairBack: "",
    chairFront: "",
    tv: tvObj.svg,
    front: "",
    light: buildRoomLight({ tvAt: tvLightPt, dinnerAt: [120, 280], coneBox: [120, 320, 960, 1820], tvGlow, t, freeze, bleedRect: [-320, -320, 1720, 2560], moteCount: 16, scale: 1.5 }),
    inHall: (svg) => svg,
    inMirror: tvObj.inTv,
    inTv: tvObj.inTv,
    shadow: (personSvg, foot, opts = {}) => castShadow(personSvg, foot, { lamp: tvLightPt, col: E.black, a: 0.4, ...opts }),
    at: {
      lamp: tvLightPt,
      tvLight: { from: tvLightPt, col: rimCol(), a: r1(0.88 * tvGlow) },
      tv: tvObj.at,
      floorY: 1580,
    },
    viewBox: [0, 0, 1080, 1920],
  };
}

// ================================================================
// 17. PUBLIC API: room(view, o) & VIEWS REGISTRY
// ================================================================
const ALIAS = {
  // 1. whole room (1080x1920 portrait)
  whole: "whole",
  wholeroom: "whole",
  "whole room": "whole",
  room: "whole",
  wide: "whole",
  // 1b. exact 1536x1024 landscape match to design/ref/s3-room.jpg
  s3: "s3",
  "s3-room": "s3",
  s3room: "s3",
  painting: "s3",
  // 2. chair near (Shot 1 / k1-first-v2.jpg)
  chairnear: "chairNear",
  "chair near": "chairNear",
  chair: "chairNear",
  first: "chairNear",
  // 3. from the chair up (Shot 3)
  fromchairup: "fromChairUp",
  "from the chair up": "fromChairUp",
  "from chair up": "fromChairUp",
  chairup: "fromChairUp",
  up: "fromChairUp",
  // 4. hallway (Shot 15 / k4-hallway.jpg)
  hallway: "hallway",
  hall: "hallway",
  // 5. mirror near (Shots 6 & 9)
  mirrornear: "mirrorNear",
  "mirror near": "mirrorNear",
  mirror: "mirrorNear",
  // 6. carpet low (Shots 18-19, 28-32)
  carpetlow: "carpetLow",
  "carpet low": "carpetLow",
  carpet: "carpetLow",
  floor: "carpetLow",
  // 7. from behind the chair (Shot 27)
  behindchair: "behindChair",
  "from behind the chair": "behindChair",
  "behind the chair": "behindChair",
  frombehindchair: "behindChair",
  behind: "behindChair",
  // 8. dark television glass close-up (Shot 23)
  tvglass: "tvGlass",
  "tv glass": "tvGlass",
  tvnear: "tvGlass",
  tv: "tvGlass",
  glass: "tvGlass",
};

export const VIEWS = ["whole", "chairNear", "fromChairUp", "hallway", "mirrorNear", "carpetLow", "behindChair", "tvGlass", "s3"];

export function room(view = "whole", o = {}) {
  const key = ALIAS[String(view).trim().toLowerCase()];
  if (!key) throw new Error(`legend-gr-room: unknown view "${view}" (have ${VIEWS.join(", ")})`);

  const mn = GR.moodNow();
  const moodGlow = lerp(MOOD_TV_GLOW[mn.a] ?? 0, MOOD_TV_GLOW[mn.b] ?? 0, mn.u);

  const t = o.t ?? 0;
  const freeze = !!o.freeze;
  const tf = freeze ? 0.35 : t;
  // Soft multi-wave deterministic CRT flicker
  const flick = (o.flick ?? 1) * (0.92 + 0.055 * Math.sin(tf * 7.3 + 0.6) + 0.045 * (noise1(tf * 11.4, 5) - 0.5) * 2);

  // Television state: "snow" (follows mood) | "dot" (Shot 23 dark glass with white dot) | "dark" / "off"
  const rawTv = o.tv ?? (key === "tvGlass" && o.snow === undefined ? "dot" : null);
  const isOff = rawTv === "off" || rawTv === "dark";
  const isDot = rawTv === "dot";
  const snow = clamp(
    o.snow ?? (isOff || isDot ? 0 : rawTv === "snow" ? 1 : (moodGlow > 0.01 ? (moodGlow >= 0.5 ? 1 : moodGlow) : 0))
  );
  const dot = clamp(o.dot ?? (isDot ? 1 : 0));

  // Point 3: tvGlow 0..1 comes from the mood (tv 1, dinner .15, morning 0, kitchen 0); shot 23 sets it to 0 by itself
  const tvGlowStatic = clamp(
    o.tvGlow !== undefined
      ? o.tvGlow
      : (isOff ? 0 : isDot ? moodGlow * dot * 0.14 : (o.snow !== undefined ? moodGlow * snow : moodGlow)),
    0, 1.25
  );
  const tvGlow = clamp(tvGlowStatic * (snow > 0.01 ? flick : 1), 0, 1.25);

  const opts = {
    t,
    freeze,
    snow,
    dot,
    flick,
    tvGlow,
    tvGlowStatic,
    reflection: o.reflection ?? "",
    tvReflection: o.tvReflection ?? "",
    wallShadow: o.wallShadow ?? (o.shadows?.length ? o.shadows.join("") : ""),
    scissors: o.scissors ?? o.scissorsInBasket ?? true,
    pillow: o.pillow ?? (key === "whole" || key === "s3"),
    throwBlanket: o.throwBlanket ?? (key !== "chairNear"),
    kitchenDoor: o.kitchenDoor ?? 1,
    photoFaces: o.photoFaces ?? "",
  };

  let res;
  if (key === "s3") {
    res = buildMasterRoom({ ...opts, _viewBox: [0, 0, 1536, 1024], _scale: 1 });
  } else if (key === "whole") {
    const tx = -42, ty = 158, sc = 0.765;
    res = buildMasterRoom(
      {
        ...opts,
        _viewBox: [0, 0, 1080, 1920],
        _scale: sc,
        _mapPt: ([px, py]) => [px * sc + tx, py * sc + ty],
        _coneBox: [140, 320, 1080, 1880],
      },
      `translate(${tx} ${ty}) scale(${sc})`
    );
  } else if (key === "chairNear") {
    res = buildChairNear(opts);
  } else if (key === "fromChairUp") {
    res = buildFromChairUp(opts);
  } else if (key === "hallway") {
    res = buildHallwayView(opts);
  } else if (key === "mirrorNear") {
    res = buildMirrorNear(opts);
  } else if (key === "carpetLow") {
    res = buildCarpetLow(opts);
  } else if (key === "behindChair") {
    res = buildBehindChair(opts);
  } else {
    res = buildTvGlass(opts);
  }

  // Point 2: apply relight() round the finished room layers (tv = unchanged)
  const rl = (s) => relight(s, mn);
  res = {
    ...res,
    hall: rl(res.hall),
    wall: rl(res.wall),
    floor: rl(res.floor),
    back: rl(res.back),
    mid: rl(res.mid),
    chairBack: rl(res.chairBack),
    chairFront: rl(res.chairFront),
    tv: rl(res.tv),
    front: rl(res.front),
  };

  // Optional convenience tip wrapper (clockwise degrees around frame center)
  if (o.tip) {
    const [vx, vy, vw, vh] = res.viewBox;
    const tr = `rotate(${r1(o.tip)} ${r1(vx + vw * 0.5)} ${r1(vy + vh * 0.5)})`;
    const tipWrap = (s) => (s ? `<g transform="${tr}">${s}</g>` : "");
    return {
      ...res,
      hall: tipWrap(res.hall),
      wall: tipWrap(res.wall),
      floor: tipWrap(res.floor),
      back: tipWrap(res.back),
      mid: tipWrap(res.mid),
      chairBack: tipWrap(res.chairBack),
      chairFront: tipWrap(res.chairFront),
      tv: tipWrap(res.tv),
      front: tipWrap(res.front),
      light: tipWrap(res.light),
    };
  }
  return res;
}
