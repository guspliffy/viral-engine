// The Hand of Glory: OUTDOOR views + all CUT-OUT silhouettes (builder B3, 10 Dec 2026). DESIGN-SETS.md sections 1, 2, 4-8 (row B3), DESIGN.md section 4.
// Folklore Lechuza look on folklore/look.mjs + sets.mjs (flat, layer, houseOutside as is). Colours only from LK.M keys (section 5); no crime code.
// ============================== USAGE ==============================
//   import { LK } from "./legend-glory-sets.mjs";  import { SETS_OUT, SIL, moor, innOutside, farmhouse, gibbet, arm, gang, lanternMan, armPane, crow } from "./legend-glory-sets-out.mjs";
//   per frame:  resetIds(); LK.mood(th);  const C = camBeats(...);  const S = moor(LK, C, { light: "MOON", figs: [...] });
//   svg = S.back + S.mid + people + S.front + S.light + LK.grade() + LK.vignette() + LK.grain(seed)       (LK is the FIRST argument, as in folklore/sets.mjs SETS.*)
//   Every view returns { back, mid, front, light, A }. A = anchors in HOME-frame px (zoom 1, camera centre 540,960); screen = toScreen(C, A.x) / place(C, A.x, 1, k).
//   Sizes: moon etc. all in home px; "k" = px per head height (hh) of a figure at that depth. Edge margin: the world is drawn >= 700 px past the frame at z 1.
// VIEWS  (o.light picks the state; every option listed with its default)
//   moor(LK, C, o)        night moor (S3: shots 16 through the door, 28). Also the clip plate for B2's open door (draw it as is, clipped).
//        light "MOON" | "LANTERN" (default "MOON"); lanterns [[x,y],..] world px of the 3 lantern flames (LANTERN; default A.lanterns); t 0 (stars twinkle none; only mist drifts);
//        rim true (moonCut rim on copestones + heather tops); lift 1 (sky/ground brightness knob for the 22 % night rule, 0.7..1.4); figs [] ({ y, svg }: figures drawn depth-sorted
//        against the wall: y < 1380 = behind it, rising from it; y >= 1380 in front); tangle false (2 near heather clumps in `front` over a kneeling thief, D4); extra "".
//        A: moon [720,420] r170, horizon 1150, wall {y 1380, top 1226, gap [x0,x1]}, track(y)->x, milestone [860,1470], gorse [140,1440], post {x 70, ground 1500, top 880, sign [150,980]},
//        slots [{x,y,k}] x5 feet px (y 1300-1500, k 58-95), lanterns [[x,y]]x3, thief [540,1600] (kneeling, 28), heather [[x,y,r]].
//   innOutside(LK, C, o)  east front of the inn (shot 27). light "MOON" | "MUZZLE"; shot 0 (frames since the shot; MUZZLE: pane flat muzzle at 0-1, blobs x .5 per frame over 2-6,
//        gone after 6); smoke 1; t 0; figs [] ({ y, svg } in the yard); extra "". Pane is dark window colour until the shot.
//        A: window [540,760] 300 x 380 (2 x 3 panes), paneBox [390,570,690,950], door [190,1500], casements [[640,1330],[880,1330]], sign [930,1000], ground 1500, slots[]x5 (yard, y 1560-1700, k 95-110).
//   farmhouse(LK, C, o)   SETS.houseOutside as is, front layer dropped, own wide ground, heather + track as extra (shots 31, 31b, 32). o: window 1 (the lit window, 0..1), glow 1 (the five far
//        pools 0..1), black false (32: only the glows on black), t 0, lift 1.   A: houseOutside's A + far [[x,y]]x5 (ground pools for Fable's five `far` flames).
//   gibbet(LK, C, o)      dawn crossroads (29, 29b). o: t 0 (mist drifts 6 px/s), crow { pose "perch"|"w1"|"w2"|"w3"|null, x, y } (default perch on the beam), watcher true (gang #1, k 70),
//        rim true.  A: post {x 700, ground 1650, top 250, w 90}, beam {y0 270, y1 370, x1 1400 (out of the right edge)}, sign {x 250}, crow [800,266] (feet), watcher [380,1500,k 70], cross [560,1480].
//   arm(LK, C, o)         the hanged arm vs dawn sky (30). o: t 0, hide 1 (0..1: the mist band over the far watcher; 1 = hidden), rope false.  A: cuff [540,1150] (cuff band + rag), sleeve top y -300,
//        rag box {x 400..680, y 1080..1300} (cuff + rag block 300 px), watcher [330,1760,k 26].
// SILHOUETTES (flat #15121f via LK.M.cutout, no faces). All return an svg string; rim = true (moon rim #9fb0e6, moon on the right) | colour | { col, side +-1, w px } | null.
//   gang(id, pose, x, y, k, rim, o)  id 1-5 (1 tricorn+collar 6.6 hh, 2 slouch hat+sack 5.6, 3 tail+hooded lantern 6.9, 4 flat cap+cudgel 6.2, 5 hooded crowbar 5.0).
//        pose "run1" | "run2" (swap every 8 f) | "stand" | "win" (head + shoulders, 1.6 hh above y, body to y + .7 hh so a sill clips it; 3 busts 2 x ...). (x, y) = FEET (win: bust base).
//        k = px per hh (>= 60 on the moor so the figure >= 300 px; win >= 100 so the bust >= 160 px). o: dir 1 (+1 faces right), lantern 1 (id 3: glow 0..1; 0 = dropped and out), moonSide.
//        Draws #3's lantern box + warm slit #f2a93b + glow r .5 hh at 30 % after the figure (not rimmed).
//   lanternMan(v, pose, x, y, k, rim, o)  v 0 | 1 | 2 (slouch hat / tricorn / bare+cap), pose "walk1" | "walk2" | "stand"; lantern held out low, warm slit + glow (28). o: dir 1, glow 1.
//   armPane(x, y, k, rim, o)  the gloved arm in through the broken pane (24). (x, y) = the hole centre; the sleeve runs up-right, the glove reaches down-left; k px per hh (arm ~ 3.4 hh).
//        o: reach 1 (0.2 = just in, 1 = fully in), dir -1, shards 1 (glass flecks round the hole), ang 0 (deg extra).
//   crow(x, y, size, pose, dir, o) (x, y) = feet; size = body length px (>= 80); pose "perch" | "w1" (wings up) | "w2" (level) | "w3" (down); dir 1 faces right. Flat #15121f, eye glint.
// ASSUMPTIONS: window figures at the inn use gang(id, "win", ...) in the board; the pane clip + rise is the board's (or the table's casement). Kishi proof layout.
import { W, H, n, hash, lerp, clamp, mix, lightBlobs, patches, dabs, blades, wob, smoothPath, ink } from "./folklore/look.mjs";
import { SETS, toScreen, flat, layer } from "./folklore/sets.mjs";

// ---------------- palette defaults (section 5 hex; used only if a key is missing from LK.M) ----------------
const DEF = { heath: "#5A3A6A", heathL: "#8A4E86", bloom: "#B860A0", track: "#6A5A6E", dawnSky: "#9A98C0", dawnLow: "#E8B4A0", mist: "#B8BCD8", gibbet: "#2A2030", cutout: "#15121f", stone: "#5A6290", stoneT: "#3C4068",
  glory: "#e9d36a", gloryHalo: "#efe39a", smoke: "#cfc8dc", lantern: "#f2a93b", muzzle: "#FFF2CC", muzzleHot: "#FFA040", moonHalo: "#7E9AD8", wood: "#8A5236", woodT: "#5A3229", iron: "#2A2433" };
const Mx = (M) => new Proxy(M, { get: (t, k) => t[k] ?? DEF[k] });
const CUT = "#15121f", MOONRIM = "#9fb0e6", RAG = "#cbb98a", RAGT = "#9c8a62", RAGS = "#8a744e";
const r1 = (v) => Math.round(v * 10) / 10, r3 = (v) => Math.round(v * 1000) / 1000;
const poly = (pts) => "M" + pts.map((p) => `${r1(p[0])},${r1(p[1])}`).join("L") + "Z";
const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const dr = (deg) => (deg * Math.PI) / 180;
let OID = 0; export const resetOutIds = () => { OID = 0; };

// ---------------- painted helpers ----------------
function ring(cx, cy, r, seed, j = 0.16, cnt = 14, sq = 0.5) {
  return Array.from({ length: cnt }, (_, i) => { const a = (i / cnt) * Math.PI * 2, rr = r * (1 + (hash(seed * 3 + i) * 2 - 1) * j); return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * sq]; });
}
// heather clump (ported recipe of legend-scotland heather: 2 blobs + 34 seeded bloom stems), (x, y) = ground centre, r = half width px
function heather(M, x, y, r, sd, o = {}) {
  let s = flat(ring(x, y - r * 0.38, r, sd, 0.16, 14, 0.5), M.heath, M.heathL, sd, { ink: o.ink ?? 1.4, dabs: 8, dl: r * 0.3, dw: 4 }) + flat(ring(x - r * 0.1, y - r * 0.5, r * 0.72, sd + 2, 0.18, 12, 0.42), M.heathL, M.heath, sd + 2, { ink: 0, wob: 2 });
  const cols = [M.bloom, mix(M.bloom, M.heathL, 0.5)], sw = Math.max(1.8, r * 0.045);
  for (let i = 0; i < 34; i++) {
    const sx = x + (hash(sd * 7 + i) * 2 - 1) * r * 0.9, sy = y - r * (0.25 + hash(sd * 3 + i) * 0.55) * (1 - 0.5 * Math.abs(sx - x) / r), h = r * (0.16 + hash(sd + i * 2) * 0.16), lx = (hash(sd + i * 5) * 2 - 1) * r * 0.07;
    s += `<path d="M${r1(sx)},${r1(sy)}L${r1(sx + lx)},${r1(sy - h)}" stroke="${cols[hash(sd + i * 9) > 0.35 ? 0 : 1]}" stroke-width="${r1(sw)}" stroke-linecap="round"/>`;
  }
  if (o.rim) s += `<path d="${smoothPath(ring(x, y - r * 0.38, r, sd, 0.16, 14, 0.5).slice(8, 13), false, 0.5)}" stroke="${o.rim}" stroke-width="${r1(Math.max(2, r * 0.02))}" fill="none" opacity=".55" stroke-linecap="round"/>`;
  return s;
}
// a row of stone blocks (ported course() of legend-changeling-sets-hearth, re-keyed): fill / tone / hi are colours
function course(x0, x1, y0, y1, seed, o = {}) {
  let s = "", x = x0 + (o.off ?? 0), i = 0; const [wa, wb] = o.w ?? [70, 130], j = o.j ?? 2.5, iw = o.ink ?? 3, INK = "#15152B";
  while (x < x1) {
    const w = wa + hash(seed + i * 7) * (wb - wa), xa = Math.max(x0, x), xb = Math.min(x1, x + w);
    if (xb - xa > 8) {
      const q = (a) => (hash(seed + i * 13 + a) * 2 - 1) * j, pts = [[xa + 1 + q(1), y0 + 1 + q(2)], [(xa + xb) / 2, y0 + q(3) * 0.5], [xb - 1 + q(4), y0 + 1 + q(5)], [xb - 1 + q(6), y1 - 1 + q(7)], [(xa + xb) / 2, y1 + q(8) * 0.5], [xa + 1 + q(9), y1 - 1 + q(10)]];
      const r = hash(seed + i * 5), fill = r < 0.28 ? o.tone : r > 0.86 && o.tone2 ? o.tone2 : o.fill;
      s += `<path d="${poly(pts)}" fill="${fill}" stroke="${INK}" stroke-width="${iw}" stroke-linejoin="round" stroke-opacity=".7"/>`;
      if (o.hi) s += `<path d="M${r1(xa + 4)},${r1(y0 + 4.5)}L${r1(xb - 5)},${r1(y0 + 4.5 + q(11) * 0.4)}" stroke="${o.hi}" stroke-width="${r1(Math.min(5, (y1 - y0) * 0.1 + 2))}" stroke-linecap="round" opacity=".5"/>`;
    }
    x += w; i++;
  }
  return s;
}
// a black bull (painted inn sign, no lettering): (x, y) = centre of the body, s = px per body length
function bull(x, y, s, fill, horn) {
  const P = (pts) => poly(pts.map(([a, b]) => [x + a * s, y + b * s]));
  return `<path d="${P([[-0.5, -0.18], [-0.3, -0.3], [0.1, -0.28], [0.3, -0.2], [0.46, -0.12], [0.5, 0.0], [0.42, 0.06], [0.4, 0.3], [0.32, 0.3], [0.3, 0.1], [0.0, 0.14], [-0.04, 0.3], [-0.12, 0.3], [-0.14, 0.12], [-0.34, 0.14], [-0.38, 0.3], [-0.46, 0.3], [-0.46, 0.0], [-0.54, -0.06]])}" fill="${fill}"/>` +
    `<path d="${P([[0.42, -0.16], [0.52, -0.38], [0.58, -0.36], [0.5, -0.12]])}M${r1(x + 0.44 * s)},${r1(y - 0.12 * s)}" fill="${horn}"/><path d="${P([[0.34, -0.2], [0.3, -0.42], [0.36, -0.4], [0.42, -0.2]])}" fill="${horn}"/>`;
}
const sortFigs = (figs = []) => [...figs].sort((a, b) => a.y - b.y);
const mapLight = (C, p, d = 1) => toScreen(C, p, d);

// ---------------- the silhouette engine: items in hh units (y up = negative, feet at 0, facing +x), drawn to px ----------------
//   ["f", pts, ten] smooth fill | ["p", pts] hard polygon | ["l", pts, w] round stroked polyline | ["e", cx, cy, rx, ry, rotDeg] | ["g", {rot, ox, oy}, items] rotate about (ox, oy)
function draw(items, col, c) {
  const X = (x) => r1(c.X + c.dir * x * c.k), Y = (y) => r1(c.Y + y * c.k), PT = (p) => [X(p[0]), Y(p[1])];
  return items.map((it) => {
    if (it[0] === "f") return `<path d="${smoothPath(it[1].map(PT), true, it[2] ?? 0.3)}" fill="${col}"/>`;
    if (it[0] === "p") return `<path d="${poly(it[1].map(PT))}" fill="${col}"/>`;
    if (it[0] === "l") return `<path d="M${it[1].map((p) => PT(p).join(",")).join("L")}" fill="none" stroke="${col}" stroke-width="${r1(it[2] * c.k)}" stroke-linecap="round" stroke-linejoin="round"/>`;
    if (it[0] === "e") return `<ellipse cx="${X(it[1])}" cy="${Y(it[2])}" rx="${r1(it[3] * c.k)}" ry="${r1(it[4] * c.k)}" transform="rotate(${r1((it[5] ?? 0) * c.dir)} ${X(it[1])} ${Y(it[2])})" fill="${col}"/>`;
    if (it[0] === "g") return `<g transform="rotate(${r1(it[1].rot * c.dir)} ${X(it[1].ox)} ${Y(it[1].oy)})">${draw(it[2], col, c)}</g>`;
    return "";
  }).join("");
}
function rimSpec(rim, k) {
  if (!rim) return null;
  const o = rim === true ? {} : typeof rim === "string" ? { col: rim } : rim;
  return { col: o.col ?? MOONRIM, side: o.side ?? 1, w: o.w ?? Math.max(3, k * 0.035) };
}
// figure = rim copy (offset toward the light) under the flat fill
function fig(items, X, Y, k, dir, rim, fill, over = "") {
  const c = { X, Y, k, dir }, rs = rimSpec(rim, k);
  const r = rs ? `<g transform="translate(${r1(rs.side * rs.w)},${r1(-rs.w * 0.7)})">${draw(items, rs.col, c)}</g>` : "";
  return `<g>${r}${draw(items, fill, c)}${over}</g>`;
}
// 2-bone arm: shoulder (sx, sy) -> hand (hx, hy); elbow bends to the "bend" side (+1 = below when reaching forward)
function ik(sx, sy, hx, hy, L1, L2, bend = 1) {
  let dx = hx - sx, dy = hy - sy, d = Math.hypot(dx, dy); const mx = L1 + L2 - 0.001; if (d > mx) { hx = sx + (dx / d) * mx; hy = sy + (dy / d) * mx; dx = hx - sx; dy = hy - sy; d = mx; }
  const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - a * a)), px = sx + (dx / d) * a, py = sy + (dy / d) * a;
  return [[sx, sy], [px - (dy / d) * h * bend, py + (dx / d) * h * bend], [hx, hy]];
}
const legPts = (hx, hy, L, a, b) => { const kx = hx + Math.sin(dr(a)) * L, ky = hy + Math.cos(dr(a)) * L, ax = kx + Math.sin(dr(a - b)) * L, ay = ky + Math.cos(dr(a - b)) * L; return [[hx, hy], [kx, ky], [ax, ay]]; };

// per-figure body spec: T total height hh, sw shoulder half width, hw hip half width, coat hem below the hip, hat kind, gear
const SPEC = {
  1: { T: 6.6, sw: 0.95, hw: 0.5, coat: 1.5, hat: "tri", collar: 1, lean: 12 },
  2: { T: 5.6, sw: 1.2, hw: 0.95, coat: 0.9, hat: "slouch", sack: 1, lean: 14 },
  3: { T: 6.9, sw: 0.62, hw: 0.4, coat: 0.8, hat: null, tail: 1, lantern: 1, lean: 10 },
  4: { T: 6.2, sw: 1.15, hw: 0.8, coat: 1.2, hat: "flat", cudgel: 1, lean: 12 },
  5: { T: 5.0, sw: 0.88, hw: 0.62, coat: 1.0, hat: "hood", crowbar: 1, hunch: 1, lean: 16 },
};
const LANT = { 0: { T: 6.3, sw: 1.0, hw: 0.7, coat: 1.2, hat: "slouch", lean: 5 }, 1: { T: 6.6, sw: 0.95, hw: 0.5, coat: 1.4, hat: "tri", collar: 1, lean: 5 }, 2: { T: 6.0, sw: 0.85, hw: 0.6, coat: 1.0, hat: "flat", lean: 6 } };
// head-relative hats (centre of the head = origin, crown at -0.5)
function hat(kind, hx, hy) {
  const P = (pts) => pts.map(([a, b]) => [hx + a, hy + b]);
  if (kind === "tri") return [["p", P([[-0.95, -0.66], [-0.62, -0.34], [0, -0.26], [0.62, -0.34], [0.95, -0.66], [0.55, -0.56], [0.42, -1.02], [-0.42, -1.02], [-0.55, -0.56]])]];
  if (kind === "slouch") return [["e", hx, hy - 0.4, 0.88, 0.17, -4], ["f", P([[-0.44, -0.42], [-0.4, -0.78], [0.0, -1.0], [0.44, -0.84], [0.62, -0.62], [0.46, -0.42]]), 0.4]];
  if (kind === "flat") return [["e", hx, hy - 0.44, 0.5, 0.15, 0], ["f", P([[-0.46, -0.44], [-0.4, -0.64], [0.2, -0.68], [0.5, -0.52], [0.46, -0.4]]), 0.3], ["p", P([[0.3, -0.42], [0.78, -0.36], [0.74, -0.28], [0.3, -0.34]])]];
  if (kind === "hood") return [["f", P([[-0.56, 0.5], [-0.78, 0.0], [-0.52, -0.56], [-0.1, -0.98], [0.34, -0.66], [0.52, -0.2], [0.46, 0.22], [0.2, 0.5]]), 0.35]];
  return [];
}
// the whole person, hh units. pose: run1 | run2 | stand | walk1 | walk2; sp = spec. Returns { items, over, hand: [x,y] ...}
function person(sp, pose, o = {}) {
  const T = sp.T, hipN = 0.47 * T, L = hipN / 2, torsoLen = T - 1.2 - hipN, run = pose.startsWith("run");
  const P = {
    run1: { legs: [[40, 22], [-32, 78]], arms: [[55, 65], [-48, 30]], lean: sp.lean + 8 },
    run2: { legs: [[8, 8], [34, 102]], arms: [[-18, 78], [28, 62]], lean: sp.lean + 4 },
    stand: { legs: [[4, 3], [-3, 3]], arms: [[4, 6], [-4, 6]], lean: sp.hunch ? 14 : 0 },
    walk1: { legs: [[24, 12], [-20, 28]], arms: [[38, 40], [-26, 12]], lean: sp.lean },
    walk2: { legs: [[6, 4], [16, 40]], arms: [[-12, 14], [22, 18]], lean: sp.lean },
  }[pose];
  const legs = P.legs.map(([a, b]) => legPts(0, 0, L, a, b)), drop = Math.max(...legs.map((l) => l[2][1])), hipY = -drop;
  const lg = P.legs.map(([a, b]) => legPts(0, hipY, L, a, b)), items = [];
  lg.forEach((l, i) => {
    items.push(["l", [l[0], l[1]], i ? 0.52 : 0.58], ["l", [l[1], l[2]], i ? 0.38 : 0.44]);
    const f = l[2]; items.push(["p", [[f[0] - 0.14, f[1] - 0.3], [f[0] + 0.16, f[1] - 0.3], [f[0] + 0.55, f[1] - 0.06], [f[0] + 0.55, f[1] + 0.0], [f[0] - 0.2, f[1] + 0.0]]]);
  });
  const ys = hipY - torsoLen, up = [], fly = run ? 0.6 : 0.15, hx = sp.hunch ? 0.32 : 0.1, hy = ys - 0.5;
  up.push(["f", [[-sp.sw, ys + 0.1], [0, ys - 0.08], [sp.sw, ys + 0.1], [sp.hw + 0.1, hipY - 0.2], [sp.hw + 0.22, hipY + sp.coat * 0.6], [sp.hw + 0.16 - fly * 0.1, hipY + sp.coat], [-sp.hw - 0.1 - fly, hipY + sp.coat + 0.05], [-sp.hw - 0.12 - fly * 0.6, hipY + sp.coat * 0.5], [-sp.hw - 0.05, hipY - 0.2]], 0.2]);
  if (sp.hunch) up.push(["f", [[-sp.sw - 0.15, ys + 0.5], [-sp.sw * 0.5, ys - 0.5], [0.2, ys - 0.3], [sp.sw * 0.6, ys + 0.1]], 0.4]);
  if (sp.collar) up.push(["p", [[-0.3, ys + 0.1], [-0.62, ys - 0.62], [-0.4, ys - 0.7], [0.0, ys - 0.1]]]);
  up.push(["l", [[0, ys + 0.1], [hx * 0.7, hy + 0.35]], 0.34], ["e", hx, hy, 0.4, 0.5, 0], ...hat(sp.hat, hx, hy));
  const AL = 0.92, SY = ys + 0.25, arm = (a, b, near) => { const e = [Math.sin(dr(a)) * AL, Math.cos(dr(a)) * AL], h = [e[0] + Math.sin(dr(a + b)) * AL, e[1] + Math.cos(dr(a + b)) * AL]; return [[near ? 0.05 : -0.1, SY], [(near ? 0.05 : -0.1) + e[0], SY + e[1]], [(near ? 0.05 : -0.1) + h[0], SY + h[1]]]; };
  const arms = P.arms.map(([a, b], i) => arm(a, b, i === 0));
  if (sp.cudgel) arms[0] = ik(0.05, SY, 0.55, ys + 0.85, AL, AL, 1);
  if (sp.crowbar) arms[0] = ik(0.05, SY, 1.0, ys + 0.9, AL, AL, 1);
  if (sp.lantern || o.lantern) arms[0] = ik(0.05, SY, 0.8, ys + 1.9, AL, AL, 1);
  if (o.lanternOut) arms[0] = ik(0.05, SY, 1.55, ys + 1.3, AL, AL, 1);
  arms.forEach((a) => up.push(["l", [a[0], a[1]], 0.34], ["l", [a[1], a[2]], 0.28], ["e", a[2][0], a[2][1], 0.17, 0.17, 0]));
  if (sp.sack) up.push(["f", ring2(-0.6, ys - 0.1, 0.42, 0.52, 11), 0.5], ["p", [[-0.45, ys - 0.55], [-0.3, ys - 0.75], [-0.15, ys - 0.5]]]);
  if (sp.tail) { const sw = run ? (pose === "run1" ? -0.5 : -0.15) : -0.2; up.push(["l", [[-0.35, hy + 0.05], [-0.62 + sw * 0.3, hy + 0.4], [-0.55 + sw, hy + 0.9]], 0.13]); }
  if (sp.cudgel) up.push(["l", [[0.55, ys + 0.85], [-0.05, ys + 0.15], [-0.7, ys - 0.38]], 0.15], ["e", -0.72, ys - 0.4, 0.14, 0.14, 0]);
  if (sp.crowbar) { const g = arms[0][2]; up.push(["l", [[g[0] - 0.35, g[1] + 0.55], [g[0] + 0.95, g[1] - 0.85]], 0.1], ["l", [[g[0] + 0.95, g[1] - 0.85], [g[0] + 1.12, g[1] - 0.62]], 0.1]); }
  items.push(["g", { rot: P.lean, ox: 0, oy: hipY }, up]);
  const lh = arms[0][2], ang = dr(P.lean), rotP = (p) => [Math.cos(ang) * p[0] - Math.sin(ang) * (p[1] - hipY), Math.sin(ang) * p[0] + Math.cos(ang) * (p[1] - hipY) + hipY];
  return { items, over: "", lanternPt: (sp.lantern || o.lantern) ? rotP([lh[0] + 0.02, lh[1] + 0.2]) : null, top: hipY - torsoLen - 1.2 };
}
const ring2 = (cx, cy, rx, ry, cnt) => Array.from({ length: cnt }, (_, i) => { const a = (i / cnt) * Math.PI * 2, j = 1 + (hash(i * 7 + 3) * 2 - 1) * 0.12; return [cx + Math.cos(a) * rx * j, cy + Math.sin(a) * ry * j]; });
// the hooded lantern: box 0.3 x 0.4 (hh) with a warm slit + glow r 0.5 hh at 30 % (Fable 4); (px) centre of the box top
function lantern(x, y, k, dir, glow = 1, M) {
  if (glow <= 0) return `<g><rect x="${r1(x - 0.15 * k)}" y="${r1(y)}" width="${r1(0.3 * k)}" height="${r1(0.4 * k)}" rx="${r1(0.03 * k)}" fill="${CUT}"/></g>`;
  const wc = M.lantern ?? DEF.lantern;
  return `<circle cx="${r1(x)}" cy="${r1(y + 0.22 * k)}" r="${r1(0.5 * k)}" fill="${wc}" opacity="${r1(0.3 * glow * 100) / 100}"/><rect x="${r1(x - 0.15 * k)}" y="${r1(y)}" width="${r1(0.3 * k)}" height="${r1(0.4 * k)}" rx="${r1(0.03 * k)}" fill="${CUT}"/><rect x="${r1(x - 0.09 * k)}" y="${r1(y + 0.16 * k)}" width="${r1(0.18 * k)}" height="${r1(0.06 * k)}" fill="${wc}"/><path d="M${r1(x - 0.1 * k)},${r1(y)}L${r1(x)},${r1(y - 0.12 * k)}L${r1(x + 0.1 * k)},${r1(y)}Z" fill="${CUT}"/>`;
}
// head and shoulders: (0, 0) = bust base, crown at -1.6 hh (before the hat), body to +0.7
function bust(sp, id, o = {}) {
  const sw = Math.min(1.1, sp.sw + 0.05), items = [["f", [[-sw - 0.08, 0.8], [-sw - 0.1, -0.02], [-sw * 0.75, -0.34], [-0.28, -0.52], [0.28, -0.52], [sw * 0.75, -0.34], [sw + 0.1, -0.02], [sw + 0.08, 0.8]], 0.3], ["l", [[0, -0.6], [0, -0.85]], 0.36], ["e", 0, -1.1, 0.4, 0.5, 0]];
  items.push(...hat(sp.hat, 0, -1.1));
  if (sp.collar) items.push(["p", [[-0.3, -0.45], [-0.55, -0.8], [-0.4, -0.86], [-0.14, -0.6]]], ["p", [[0.3, -0.45], [0.55, -0.8], [0.4, -0.86], [0.14, -0.6]]]);
  if (sp.sack) items.push(["f", ring2(-0.82, -0.28, 0.32, 0.42, 11), 0.5]);
  if (sp.tail) items.push(["l", [[-0.36, -1.05], [-0.55, -0.7], [-0.5, -0.35]], 0.12]);
  if (sp.cudgel) items.push(["l", [[0.9, 0.5], [0.95, -0.4], [0.7, -1.0]], 0.14], ["e", 0.7, -1.02, 0.12, 0.12, 0]);
  if (sp.crowbar) items.push(["l", [[-0.95, 0.5], [-1.0, -0.6], [-0.85, -1.05]], 0.08], ["l", [[-0.85, -1.05], [-0.7, -1.0]], 0.08]);
  return items;
}
// ---- exported silhouettes
export function gang(id, pose, x, y, k, rim = true, o = {}) {
  const sp = SPEC[id], dir = o.dir ?? 1, M = o.M ?? {}; if (!sp) return "";
  if (pose === "win") { const items = bust(sp, id, o), lant = sp.lantern ? lantern(x + dir * 0.95 * k, y - 0.1 * k, k, dir, o.lantern ?? 1, M) : ""; return fig(items, x, y, k, dir, rim, o.fill ?? CUT, lant); }
  const p = person(sp, pose, o);
  let over = ""; if (p.lanternPt && sp.lantern) { const lx = x + dir * p.lanternPt[0] * k, ly = y + p.lanternPt[1] * k; over = lantern(lx, ly, k, dir, o.lantern ?? 1, M); }
  return fig(p.items, x, y, k, dir, rim, o.fill ?? CUT, over);
}
export function lanternMan(v, pose, x, y, k, rim = true, o = {}) {
  const sp = LANT[v % 3], dir = o.dir ?? 1, p = person(sp, pose, { lanternOut: true, lantern: true, ...o }), M = o.M ?? {};
  const ang = dr(sp.lean), ys = p.top + 1.2 + 0, over = p.lanternPt ? lantern(x + dir * p.lanternPt[0] * k, y + p.lanternPt[1] * k, k, dir, o.glow ?? 1, M) : "";
  return fig(p.items, x, y, k, dir, rim, o.fill ?? CUT, over);
}
// the gloved arm through the pane (24): hh units, origin = the hole, sleeve up-right, glove down-left
export function armPane(x, y, k, rim = true, o = {}) {
  const dir = o.dir ?? 1, rc = clamp(o.reach ?? 1, 0, 1.2), ang = o.ang ?? 28, wy = 0.3 + 1.4 * rc, a = dr(ang);
  const R = (p) => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)], F = (pts) => pts.map(R);
  const items = [["p", F([[-0.4, -2.3], [0.4, -2.3], [0.3, wy - 0.05], [-0.3, wy - 0.05]])], ["p", F([[-0.33, wy - 0.12], [0.33, wy - 0.12], [0.31, wy + 0.14], [-0.31, wy + 0.14]])],
    ["f", F([[-0.3, wy + 0.1], [0.3, wy + 0.1], [0.34, wy + 0.55], [-0.34, wy + 0.55]]), 0.18]];
  [[-0.24, -14], [-0.08, -4], [0.08, 4], [0.24, 14]].forEach(([fx, fa], i) => items.push(["l", [[fx, wy + 0.5], [fx + fa * 0.014, wy + 0.95], [fx + fa * 0.036, wy + 1.4 - (i === 0 || i === 3 ? 0.14 : 0)]].map(R), 0.17]));
  items.push(["l", [[0.3, wy + 0.3], [0.52, wy + 0.5], [0.5, wy + 0.78]].map(R), 0.16]);
  let sh = ""; if ((o.shards ?? 1) > 0) for (let i = 0; i < 9; i++) { const q = hash(i * 5 + 1) * Math.PI * 2, d = (0.5 + hash(i * 3) * 0.5) * k, sz = (0.06 + hash(i + 8) * 0.08) * k; sh += `<path d="M${r1(x + Math.cos(q) * d)},${r1(y + Math.sin(q) * d)}l${r1(sz)},${r1(sz * 0.4)}l${r1(-sz * 0.3)},${r1(sz)}Z" fill="${o.M?.moonCut ?? "#B8DFFF"}" opacity=".6"/>`; }
  return fig(items, x, y, k, dir, rim, CUT, sh);
}
export function crow(x, y, size, pose = "perch", dir = 1, o = {}) {
  const u = size, X = (a) => x + dir * a * u, Y = (b) => y + b * u, P = (pts) => poly(pts.map(([a, b]) => [X(a), Y(b)])), ps = pose === "perch";
  const by = ps ? -0.2 : -0.1, ths = { w1: -105, w2: -12, w3: 42 }[pose] ?? 0;
  const wing = (shift, sc) => { const a = dr(ths + shift), L = 0.85 * sc, f = (t, w) => [0.02 + Math.cos(a + t) * L * w, by + Math.sin(a + t) * L * w];
    return `<path d="${P([[0.16, by - 0.07], f(0.0, 1.0), f(0.2, 0.94), f(0.42, 0.82), f(0.66, 0.62), [-0.34, by + 0.03], [-0.1, by - 0.1]])}" fill="${CUT}"/>`; };
  let s = "";
  if (ps) s += `<path d="M${r1(X(-0.04))},${r1(Y(-0.1))}V${r1(Y(0))}M${r1(X(0.06))},${r1(Y(-0.1))}V${r1(Y(0))}" stroke="${CUT}" stroke-width="${r1(u * 0.035)}" stroke-linecap="round"/><path d="M${r1(X(-0.1))},${r1(Y(0))}H${r1(X(0.0))}M${r1(X(0.0))},${r1(Y(0))}H${r1(X(0.1))}" stroke="${CUT}" stroke-width="${r1(u * 0.03)}" stroke-linecap="round"/>`;
  else s += wing(14, 1) ;
  s += `<path d="${P([[0.3, by - 0.09], [0.1, by - 0.17], [-0.15, by - 0.12], [-0.52, by + (ps ? 0.1 : 0.08)], [-0.6, by + 0.04], [-0.5, by - 0.06], [-0.3, by + 0.05], [-0.05, by + 0.15], [0.2, by + 0.1]])}" fill="${CUT}"/>`;
  s += `<ellipse cx="${r1(X(-0.04))}" cy="${r1(Y(by))}" rx="${r1(u * 0.3)}" ry="${r1(u * 0.15)}" fill="${CUT}" transform="rotate(${ps ? dir * -14 : dir * 6} ${r1(X(-0.04))} ${r1(Y(by))})"/>`;
  s += `<circle cx="${r1(X(0.34))}" cy="${r1(Y(by - 0.1))}" r="${r1(u * 0.1)}" fill="${CUT}"/><path d="${P([[0.4, by - 0.15], [0.62, by - 0.08], [0.4, by - 0.05]])}" fill="${CUT}"/><circle cx="${r1(X(0.37))}" cy="${r1(Y(by - 0.12))}" r="${r1(Math.max(2.2, u * 0.03))}" fill="#05040a"/><circle cx="${r1(X(0.375))}" cy="${r1(Y(by - 0.125))}" r="1" fill="${o.eye ?? "#d9d4e8"}"/>`;
  if (!ps) s += wing(-26, 0.92);
  return `<g>${s}</g>`;
}

// ---------------- shared: the dawn sky (gibbet, arm) ----------------
function dawnSky(M, seed, lift = 1) {
  const top = M.dawnSky, low = M.dawnLow; let s = `<rect x="-900" y="-900" width="2880" height="2900" fill="${mix(top, M.sky, 0.0)}"/>`;
  [[520, 0.18], [760, 0.34], [930, 0.52], [1060, 0.72], [1150, 0.9]].forEach(([y, u], i) => { s += flat([[-900, y + hash(seed + i) * 40], [400, y - 30 + hash(seed + i + 3) * 60], [1980, y + hash(seed + i + 6) * 50], [1980, 1500], [-900, 1500]], mix(top, low, u), mix(top, low, u + 0.1), seed + i, { ink: 0, wob: 10, per: 120, pa: 0.12 }); });
  for (let i = 0; i < 7; i++) { const y = 380 + i * 130 + hash(seed + i * 5) * 50, x = -200 + hash(seed + i * 9) * 1200, w = 360 + hash(seed + i) * 360, c = mix(low, "#ffffff", 0.18), ct = mix(low, top, 0.5); s += flat([[x, y + 4], [x + w * 0.18, y - 16], [x + w * 0.32, y - 40 - hash(seed + i) * 14], [x + w * 0.48, y - 22], [x + w * 0.64, y - 36], [x + w * 0.84, y - 14], [x + w, y + 4], [x + w * 0.7, y + 24], [x + w * 0.3, y + 22]], c, ct, seed + 30 + i, { ink: 0, wob: 4, pa: 0.1 }); }
  return s;
}
// the far low hills + the rise ground at dawn (gibbet, arm); y0 = horizon
function dawnHills(M, seed, y0) {
  return flat([[-900, y0 + 10], [-200, y0 - 40], [300, y0 - 8], [800, y0 - 52], [1300, y0 - 14], [1980, y0 - 36], [1980, y0 + 400], [-900, y0 + 400]], mix(M.heath, M.mist, 0.55), mix(M.heath, M.mist, 0.4), seed, { ink: 0, per: 90, wob: 5 })
    + flat([[-900, y0 + 40], [100, y0 + 4], [700, y0 + 36], [1300, y0 + 2], [1980, y0 + 30], [1980, y0 + 400], [-900, y0 + 400]], mix(M.heath, M.mist, 0.38), mix(M.heath, M.mist, 0.25), seed + 1, { ink: 0, per: 80, wob: 4 });
}
// 3 mist bands (screen blend, squash .15, drifting 6 px/s): ys = band centres (home y), t seconds
function mistBands(M, C, ys, t, aMul = 1) {
  return ys.map((y, i) => lightBlobs(...toScreen(C, [300 + i * 260 + t * 6, y]), [700, 500, 400].map((r) => r * C.z), M.mist, [0.25, 0.3, 0.35].map((a) => a * aMul), 701 + i, 0.15)).join("");
}
// rag (the Hand's rag, DESIGN 1.1): band cx, top, w x h, frayed bottom of 7 points, 4 diagonal wrap edges, 5 stains, 3 rope turns + knot + 2 tails
function ragWrap(M, cx, top, w, h, sd, rope = true) {
  const x0 = cx - w / 2, x1 = cx + w / 2, bot = top + h, fr = Array.from({ length: 7 }, (_, i) => [x1 - (i + 0.5) * (w / 7), bot + 18 + hash(sd + i) * 30]);
  const body = [[x0 - 8, top], [x1 + 8, top], [x1 + 14, top + h * 0.5], [x1 - 2, bot - 6], ...fr.map((p, i) => [p[0], i % 2 ? bot + 4 : p[1]]), [x0 + 2, bot - 6], [x0 - 12, top + h * 0.5]];
  let s = flat(body, RAG, RAGT, sd, { wob: 2, per: 50, ten: 0.12, pa: 0.3, ink: 1.6 });
  for (let i = 0; i < 4; i++) s += `<path d="M${r1(x0 + w * (0.05 + i * 0.26))},${r1(top + 4)}L${r1(x0 + w * (0.3 + i * 0.26))},${r1(bot - 4)}" stroke="${RAGT}" stroke-width="${r1(w * 0.012 + 2)}" stroke-linecap="round" opacity=".7"/>`;
  for (let i = 0; i < 5; i++) s += `<circle cx="${r1(x0 + w * (0.12 + hash(sd + i * 3) * 0.76))}" cy="${r1(top + h * (0.15 + hash(sd + i * 3 + 1) * 0.7))}" r="${r1(w * 0.02 + hash(sd + i) * w * 0.02)}" fill="${RAGS}" opacity=".8"/>`;
  if (rope) {
    const rc = mix(M.bread, RAG, 0.3), rd = mix(rc, "#000000", 0.35), ty = [0.26, 0.46, 0.66].map((u) => top + h * u);
    ty.forEach((y, i) => { s += `<path d="M${r1(x0 - 10)},${r1(y)}Q${r1(cx)},${r1(y + 12 + i * 3)} ${r1(x1 + 10)},${r1(y - 4)}" stroke="${rc}" stroke-width="${r1(w * 0.05)}" fill="none" stroke-linecap="round"/>`;
      for (let j = 0; j < 22; j++) { const u = j / 21, x = lerp(x0 - 6, x1 + 6, u), yy = y + (1 - (2 * u - 1) ** 2) * (12 + i * 3) * 0.5 - u * 4; s += `<path d="M${r1(x)},${r1(yy - w * 0.022)}l${r1(w * 0.014)},${r1(w * 0.044)}" stroke="${rd}" stroke-width="2.4" stroke-linecap="round"/>`; } });
    const kx = x0 + w * 0.8, ky = ty[1];
    s += `<circle cx="${r1(kx)}" cy="${r1(ky)}" r="${r1(w * 0.055)}" fill="${rc}"/><path d="M${r1(kx)},${r1(ky)}q${r1(w * 0.1)},${r1(h * 0.22)} ${r1(w * 0.04)},${r1(h * 0.42)}M${r1(kx)},${r1(ky)}q${r1(-w * 0.04)},${r1(h * 0.3)} ${r1(-w * 0.12)},${r1(h * 0.34)}" stroke="${rc}" stroke-width="${r1(w * 0.034)}" fill="none" stroke-linecap="round"/><path d="M${r1(kx + w * 0.04)},${r1(ky + h * 0.42)}l${r1(-4)},${r1(14)}m${r1(4)},-14l${r1(6)},${r1(12)}M${r1(kx - w * 0.12)},${r1(ky + h * 0.34)}l${r1(-6)},${r1(12)}m${r1(6)},-12l${r1(4)},${r1(12)}" stroke="${rd}" stroke-width="3" stroke-linecap="round"/>`;
  }
  return s;
}
const wobLine = (x0, y0, x1, y1, seed, amp, steps = 8) => Array.from({ length: steps + 1 }, (_, i) => { const u = i / steps; return [lerp(x0, x1, u) + (i && i < steps ? (hash(seed + i) * 2 - 1) * amp : 0), lerp(y0, y1, u) + (i && i < steps ? (hash(seed + i + 40) * 2 - 1) * amp : 0)]; });

// ================= 1. moor (night) =================
export function moor(LK, C, o = {}) {
  const M = Mx(LK.M), t = o.t ?? 0, lift = o.lift ?? 1, rim = o.rim !== false, light = o.light ?? "MOON", HOR = 1150, WALL = 1380;
  const tw = (y) => 12 + 330 * clamp((y - HOR) / 770, 0, 1.4), tx = (y) => { const f = clamp((y - HOR) / 770, 0, 1.3); return 556 + (540 - 556) * f + Math.sin(f * 3) * 18 * (1 - f * 0.3); };
  const GAP = [tx(WALL) - tw(WALL) - 34, tx(WALL) + tw(WALL) + 34], rimC = rim ? M.moonCut : null;
  const skyA = mix(M.sky, M.moonHalo, 0.3 * lift), skyB = mix(M.skyLow, M.moonHalo, 0.36 * lift), cloud = mix(skyB, M.moonHalo, 0.3);
  let sky = `<rect x="-900" y="-900" width="2880" height="2200" fill="${skyA}"/>`;
  [[560, 0.25], [760, 0.5], [930, 0.78], [1040, 1]].forEach(([y, u], i) => { sky += flat([[-900, y + hash(i) * 30], [500, y - 40 + hash(i + 4) * 50], [1980, y + hash(i + 8) * 40], [1980, 1300], [-900, 1300]], mix(skyA, skyB, u), mix(skyA, skyB, u * 0.7), 300 + i, { ink: 0, wob: 10, per: 110, pa: 0.1 }); });
  for (let i = 0; i < 6; i++) { const y = 300 + i * 130 + hash(i * 3) * 60, x = -300 + hash(i * 7) * 1300, w = 400 + hash(i) * 380; sky += flat([[x, y], [x + w * 0.5, y - 24], [x + w, y + 4], [x + w * 0.5, y + 24]], cloud, mix(cloud, skyA, 0.4), 320 + i, { ink: 0, wob: 4, pa: 0.12 }); }
  for (let i = 0; i < 46; i++) { const x = -200 + hash(i * 3.1) * 1480, y = hash(i * 5.7) * 900; if (Math.hypot(x - 720, y - 420) < 260) continue; sky += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(1.6 + hash(i) * 2.4)}" fill="${M.moonDisc}" opacity="${r1(0.35 + hash(i + 9) * 0.45)}"/>`; }
  sky += `<circle cx="720" cy="420" r="170" fill="${M.moonDisc}"/>` + [[690, 380, 52], [770, 470, 38], [650, 470, 26]].map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${mix(M.moonDisc, skyA, 0.16)}" opacity=".7"/>`).join("");
  sky += flat([[-900, 1100], [-300, 1070], [200, 1100], [620, 1060], [1100, 1100], [1500, 1074], [1980, 1098], [1980, 1300], [-900, 1300]], mix(M.hill, M.moonHalo, 0.1 * lift), M.hill, 330, { ink: 0, per: 80, wob: 5 })
    + flat([[-900, 1126], [-100, 1112], [400, 1130], [900, 1106], [1400, 1128], [1980, 1114], [1980, 1300], [-900, 1300]], mix(M.farTrees, M.moonHalo, 0.14 * lift), M.hill, 331, { ink: 0, per: 70, wob: 4 });
  // ground
  const gcol = mix(M.heath, M.moonHalo, 0.2 * lift), gtone = mix(M.heath, M.hill, 0.3);
  let g = flat([[-900, HOR - 6], [600, HOR - 14], [1980, HOR - 4], [1980, 2800], [-900, 2800]], gcol, gtone, 340, { ink: 0, per: 100, wob: 6, dabs: 90, dl: 50, dw: 5, dl_: 1 });
  g += `<g opacity=".5">${dabs([-900, HOR, 1980, 2300], 120, 341, [M.heathL, M.heath, M.bloom], 36, 4, 0.35)}</g>`;
  // the track: two ruts to the horizon (through the wall gap)
  const edge = (f) => { const a = [], b = []; for (let y = HOR; y <= 2300; y += 70) { const x = tx(y), w = tw(y) * f; a.push([x - w, y]); b.push([x + w, y]); } return [...a, ...b.reverse()]; };
  g += flat(edge(1), mix(M.track, M.moonHalo, 0.16 * lift), mix(M.track, M.heath, 0.4), 342, { ink: 0, wob: 3, per: 60, dabs: 40, dl: 30 });
  for (const sgn of [-1, 1]) { const a = [], b = []; for (let y = HOR + 4; y <= 2300; y += 70) { const x = tx(y) + sgn * tw(y) * 0.52, w = tw(y) * 0.11 + 1.5; a.push([x - w, y]); b.push([x + w, y]); } g += flat([...a, ...b.reverse()], mix(M.track, M.hill, 0.55), M.hill, 343 + sgn, { ink: 0, wob: 2, per: 50 }); }
  g += `<path d="${smoothPath(wobLine(tx(HOR), HOR, tx(2200), 2200, 17, 6, 10).map(([x, y]) => [x + tw(y) * 0.02, y]), false, 0.4)}" stroke="${M.heathL}" stroke-width="3" opacity=".35" fill="none" stroke-dasharray="9 31"/>`;
  // depth-sorted objects
  const obj = [], H = [];
  const hc = (x, y, r, sd) => { if (Math.abs(x - tx(y)) < tw(y) + r * 0.7) return; H.push([x, y, r]); obj.push({ y, svg: heather(M, x, y, r, sd, { rim: rimC }) }); };
  for (let i = 0; i < 14; i++) hc(-300 + i * 150 + hash(i) * 70, 1175 + hash(i + 3) * 70, 26 + hash(i + 9) * 16, 400 + i);
  for (let i = 0; i < 12; i++) hc(-250 + i * 200 + hash(i * 2) * 90, 1300 + hash(i + 11) * 200, 80 + hash(i + 5) * 60, 430 + i);
  for (const [x, y, r] of [[60, 1790, 130], [980, 1860, 140], [330, 2010, 150], [790, 1700, 110], [-110, 1620, 120], [200, 1630, 100], [900, 1620, 95], [150, 1520, 82], [1010, 1540, 88], [760, 1960, 120]]) hc(x, y, r, 460 + (x | 0) % 17);
  // wall: 3 courses + upright copestones (hand-placed pattern); two segments around the gap
  let wall = "";
  const seg = (x0, x1, sd) => {
    wall += flat([[x0 - 6, 1270], [x1 + 6, 1270], [x1 + 8, WALL + 6], [x0 - 8, WALL + 6]], M.stoneT, M.stoneT, sd, { ink: 0, wob: 0 });
    [[1346, 1380], [1311, 1346], [1276, 1311]].forEach(([y0, y1], i) => { wall += course(x0, x1, y0, y1, sd + i * 9, { fill: mix(M.stone, M.moonHalo, 0.12 * lift), tone: M.stoneT, tone2: mix(M.stone, M.heathL, 0.25), hi: rim ? M.moonCut : null, w: [40, 70], off: -hash(sd + i) * 40, ink: 2.6 }); });
    let x = x0 + 4, i = 0; while (x < x1 - 20) { const w = 30 + hash(sd + i * 3) * 24, h = 46 + hash(sd + i * 5) * 24, lean = (hash(sd + i * 7) - 0.5) * 12;
      wall += `<path d="${poly([[x, 1282], [x + lean * 0.4, 1282 - h * 0.8], [x + w * 0.35 + lean, 1282 - h], [x + w * 0.75 + lean, 1282 - h * 0.92], [x + w + lean * 0.3, 1282 - h * 0.6], [x + w, 1282]])}" fill="${hash(sd + i) < 0.3 ? M.stoneT : mix(M.stone, M.moonHalo, 0.1 * lift)}" stroke="#15152B" stroke-width="2.4" stroke-opacity=".7" stroke-linejoin="round"/>`;
      if (rim) wall += `<path d="M${r1(x + lean * 0.4 + 2)},${r1(1282 - h * 0.78)}L${r1(x + w * 0.35 + lean)},${r1(1282 - h + 2)}L${r1(x + w * 0.75 + lean)},${r1(1282 - h * 0.9)}" stroke="${M.moonCut}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".65"/>`;
      x += w + 2 + hash(sd + i * 11) * 10; i++; }
  };
  seg(-1000, GAP[0], 500); seg(GAP[1], 2000, 520);
  obj.push({ y: WALL, svg: wall });
  // props: blank milestone, gorse, the inn's sign post (black bull, no lettering)
  obj.push({ y: 1470, svg: flat([[800, 1470], [806, 1360], [830, 1322], [880, 1322], [912, 1362], [920, 1470]], mix(M.stone, M.moonHalo, 0.16 * lift), M.stoneT, 560, { dabs: 8, dl: 20, ink: 2 }) + (rim ? `<path d="M806,1362L830,1324L880,1324L910,1362" stroke="${M.moonCut}" stroke-width="3" fill="none" opacity=".55"/>` : "") + flat([[790, 1470], [850, 1456], [930, 1470], [850, 1486]], M.heath, M.hill, 561, { ink: 0 }) });
  let gor = flat(ring(140, 1400, 88, 570, 0.14, 12, 0.6), M.leaf, M.leafT, 570, { dabs: 14, dl: 24 });
  for (let i = 0; i < 40; i++) { const x = 140 + (hash(570 + i) * 2 - 1) * 84, y = 1400 - hash(570 + i * 2) * 62; gor += `<path d="M${r1(x)},${r1(y)}l${r1((hash(i + 3) - 0.5) * 14)},-18" stroke="${M.leaf}" stroke-width="3" stroke-linecap="round"/>` + (i % 4 === 0 ? `<circle cx="${r1(x)}" cy="${r1(y - 8)}" r="4.5" fill="${mix(M.glory, M.leaf, 0.5)}" opacity=".85"/>` : ""); }
  obj.push({ y: 1440, svg: gor });
  const PX = 70, sign = flat([[PX - 24, 1500], [PX - 20, 880], [PX + 22, 880], [PX + 26, 1500]], M.wood, M.woodT, 580, { dabs: 14, dl: 40, dw: 4 }) + flat([[PX, 900], [PX + 270, 900], [PX + 270, 926], [PX, 940]], M.wood, M.woodT, 581, { ink: 1.4 }) +
    `<path d="M${PX + 60},926V990M${PX + 230},926V990" stroke="${M.iron}" stroke-width="5"/>` + flat([[PX + 28, 990], [PX + 262, 990], [PX + 262, 1150], [PX + 28, 1150]], mix(M.wood, M.woodT, 0.2), M.woodT, 582, { ink: 2.4, wob: 1.5 }) + bull(PX + 146, 1070, 150, M.iron, mix(M.pewter ?? "#A8AEC8", "#000", 0.3));
  obj.push({ y: 1500, svg: sign });
  for (const f of o.figs ?? []) obj.push(f);
  obj.sort((a, b) => a.y - b.y);
  const A = { moon: [720, 420], moonR: 170, horizon: HOR, wall: { y: WALL, top: 1226, gap: GAP }, track: tx, trackW: tw, milestone: [860, 1470], gorse: [140, 1440], post: { x: PX, ground: 1500, top: 880, sign: [PX + 146, 1070] },
    slots: [{ x: 250, y: 1440, k: 80 }, { x: 450, y: 1330, k: 62 }, { x: 640, y: 1390, k: 70 }, { x: 840, y: 1500, k: 95 }, { x: 1010, y: 1310, k: 58 }],
    lanterns: [[330, 1560], [560, 1520], [790, 1590]], thief: [540, 1600], heather: H };
  let lt = lightBlobs(...toScreen(C, [720, 420], 0.6), [520, 330].map((r) => r * C.z ** 0.6), M.moonHalo, [0.1, 0.16], 601, 1) + lightBlobs(...toScreen(C, [560, 1560]), [900, 560].map((r) => r * C.z), M.moonHalo, [0.035 * lift, 0.045 * lift], 602, 0.38);
  if (light === "LANTERN") for (const [i, p] of (o.lanterns ?? A.lanterns).entries()) lt += lightBlobs(...toScreen(C, p), [260, 140, 60].map((r) => r * C.z), M.lantern, [0.12, 0.18, 0.3], 610 + i, 0.6);
  const tangle = o.tangle ? [[40, 1880, 120, 650], [1010, 1860, 130, 651]].map(([x, y, r, sd]) => heather(M, x, y, r, sd, { rim: rimC })).join("") : "";
  return { back: layer(C, 0.6, sky), mid: layer(C, 1, g + obj.map((q) => q.svg).join("") + (o.extra ?? "")), front: tangle ? layer(C, 1, tangle) : "", light: lt, A };
}

// ================= 2. innOutside (shot 27) =================
export function innOutside(LK, C, o = {}) {
  const M = Mx(LK.M), lift = o.lift ?? 1, t = o.t ?? 0, light = o.light ?? "MOON", shot = o.shot ?? 0, GY = 1500, rim = M.moonCut;
  const sky = `<rect x="-900" y="-900" width="2880" height="2400" fill="${mix(M.sky, M.moonHalo, 0.3 * lift)}"/>` + flat([[-900, 300], [1980, 260], [1980, 1300], [-900, 1300]], mix(M.skyLow, M.moonHalo, 0.34 * lift), M.skyT, 700, { ink: 0, pa: 0.1 }) +
    Array.from({ length: 30 }, (_, i) => `<circle cx="${r1(-100 + hash(i * 3.3) * 1300)}" cy="${r1(hash(i * 5.1) * 250)}" r="${r1(1.5 + hash(i) * 2)}" fill="${M.moonDisc}" opacity=".6"/>`).join("");
  const wl = mix(M.stone, M.moonHalo, 0.14 * lift);
  let m = flat([[-300, 470], [1400, 470], [1400, GY + 6], [-300, GY + 6]], M.stoneT, M.stoneT, 710, { ink: 0, wob: 0 });
  for (let r = 0, y = 470; y < GY; r++, y += 64) m += course(-300, 1400, y, Math.min(GY + 2, y + 64), 720 + r * 11, { fill: wl, tone: M.stoneT, tone2: mix(M.stone, M.heathL, 0.2), hi: M.moonCut, w: [90, 170], off: -hash(r * 3) * 120, ink: 3 });
  // roof (slate) with a chimney + drip shadow
  let roof = flat([[-340, 480], [1440, 480], [1300, 250], [-200, 250]], mix(M.roof, M.moonHalo, 0.2 * lift), M.roofT, 730, { ink: 2.4, wob: 1 });
  for (let r = 0; r < 6; r++) roof += course(-300, 1380, 256 + r * 38, 256 + r * 38 + 40, 740 + r * 7, { fill: mix(M.roof, M.moonHalo, 0.2 * lift), tone: M.roofT, hi: M.moonCut, w: [44, 66], off: (r % 2) * 30, ink: 2, j: 1.5 });
  roof += `<path d="M-340,484H1440" stroke="${M.under}" stroke-width="22" opacity=".7"/>` + flat([[-340, 470], [1440, 470], [1440, 520], [-340, 520]], M.under, M.under, 750, { ink: 0, wob: 0 }).replace(/<path d="([^"]+)" fill="([^"]+)"\/>$/, `<path d="$1" fill="$2" opacity=".55"/>`);
  const chim = flat([[90, 250], [96, 80], [230, 80], [236, 250]], wl, M.stoneT, 760, { ink: 2.6, dabs: 8 }) + flat([[82, 86], [242, 86], [238, 54], [86, 54]], M.stoneT, M.stoneT, 761, { ink: 2 });
  let smoke = ""; if ((o.smoke ?? 1) > 0) for (let i = 0; i < 6; i++) { const u = i / 5, y = 40 - u * 340 - ((t * 20) % 60), x = 160 + u * 120 + Math.sin(t * 0.8 + i) * 12 + u * u * 80; smoke += `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(40 + u * 60)}" ry="${r1(30 + u * 40)}" fill="${M.smoke}" opacity="${r1(0.3 * (1 - u) * (o.smoke ?? 1) * 100) / 100}"/>`; }
  // upstairs window (540, 760): 300 x 380, 2 x 3 panes, deep reveal
  const wx = 540, wy = 760, pb = [wx - 150, wy - 190, wx + 150, wy + 190], dk = mix(M.window, M.under, 0.6), mz = shot < 2 ? 1 : 0.5 ** (shot - 1), pc = light === "MUZZLE" && shot <= 6 ? mix(dk, M.muzzle, shot < 2 ? 1 : mz * 0.9) : dk;
  let win = flat(rect(pb[0] - 40, pb[1] - 44, pb[2] + 40, pb[3] + 40), wl, M.stoneT, 770, { ink: 2.6 }) + flat(rect(pb[0] - 16, pb[1] - 16, pb[2] + 16, pb[3] + 16), M.woodT, M.under, 771, { ink: 1.6, wob: 1 });
  win += `<rect x="${pb[0]}" y="${pb[1]}" width="300" height="380" fill="${pc}"/>`;
  if (light !== "MUZZLE") win += `<path d="M${pb[0] + 20},${pb[3] - 30}L${pb[0] + 130},${pb[1] + 30}" stroke="${M.moonCut}" stroke-width="10" opacity=".14"/>`;
  win += `<path d="M${wx},${pb[1]}V${pb[3]}M${pb[0]},${pb[1] + 127}H${pb[2]}M${pb[0]},${pb[1] + 253}H${pb[2]}" stroke="${M.iron}" stroke-width="10"/><rect x="${pb[0]}" y="${pb[1]}" width="300" height="380" fill="none" stroke="${M.wood}" stroke-width="12"/>` + flat(rect(pb[0] - 54, pb[3] + 40, pb[2] + 54, pb[3] + 62), wl, M.stoneT, 772, { ink: 2 });
  // ground floor: door (left), two small casements (right), sill line, step
  const dx = 190; let low = flat(rect(dx - 100, GY - 330, dx + 100, GY), M.stoneT, M.stoneT, 780, { ink: 2, wob: 0 }) + flat(rect(dx - 80, GY - 312, dx + 80, GY), M.wood, M.woodT, 781, { ink: 2.4, dabs: 14, dl: 60, dw: 5 });
  for (let i = 1; i < 4; i++) low += `<path d="M${dx - 80 + i * 40},${GY - 310}V${GY}" stroke="${M.woodT}" stroke-width="4"/>`; low += `<path d="M${dx - 80},${GY - 220}H${dx + 80}M${dx - 80},${GY - 90}H${dx + 80}" stroke="${M.iron}" stroke-width="12"/><circle cx="${dx + 55}" cy="${GY - 160}" r="9" fill="${M.iron}"/>` + flat(rect(dx - 120, GY - 8, dx + 120, GY + 28), wl, M.stoneT, 782, { ink: 2 });
  for (const cx of [640, 880]) low += flat(rect(cx - 90, 1255, cx + 90, 1400), wl, M.stoneT, 790 + cx, { ink: 2.2 }) + `<rect x="${cx - 62}" y="1275" width="124" height="104" fill="${dk}"/><path d="M${cx},1275V1379M${cx - 62},1327H${cx + 62}" stroke="${M.iron}" stroke-width="7"/><rect x="${cx - 62}" y="1275" width="124" height="104" fill="none" stroke="${M.wood}" stroke-width="8"/>`;
  const SX = 930; let sign = `<path d="M1090,900H${SX - 70}" stroke="${M.iron}" stroke-width="12" stroke-linecap="round"/><path d="M${SX - 50},906V960M${SX + 50},906V960" stroke="${M.iron}" stroke-width="5"/>` + flat(rect(SX - 78, 960, SX + 78, 1110), mix(M.wood, M.woodT, 0.3), M.woodT, 800, { ink: 2.6, wob: 1.5 }) + bull(SX, 1036, 130, M.iron, mix(M.pewter ?? "#A8AEC8", "#000", 0.3));
  const yard = flat([[-900, GY], [1980, GY], [1980, 2800], [-900, 2800]], mix(M.track, M.moonHalo, 0.14 * lift), mix(M.track, M.heath, 0.4), 810, { ink: 0, dabs: 100, dl: 50, dw: 5, per: 100 }) + `<path d="M-900,${GY + 4}H1980" stroke="${M.under}" stroke-width="12" opacity=".6"/>`;
  const figs = sortFigs(o.figs).map((f) => f.svg).join("");
  const A = { window: [wx, wy], paneBox: pb, door: [dx, GY], casements: [[640, 1330], [880, 1330]], sign: [SX, 1036], ground: GY, chimney: [160, 80],
    slots: [{ x: 160, y: 1600, k: 100 }, { x: 360, y: 1680, k: 108 }, { x: 560, y: 1580, k: 96 }, { x: 760, y: 1690, k: 110 }, { x: 950, y: 1610, k: 100 }] };
  let lt = lightBlobs(...toScreen(C, [1000, 120], 0.6), [520, 330].map((r) => r * C.z), M.moonHalo, [0.08 * lift, 0.13 * lift], 801, 1) + lightBlobs(...toScreen(C, [540, 1700]), [900, 560].map((r) => r * C.z), M.moonHalo, [0.07 * lift, 0.09 * lift], 802, 0.38);
  if (light === "MUZZLE" && shot <= 6) { const f = shot < 2 ? 1 : 0.5 ** (shot - 1); lt += lightBlobs(...toScreen(C, [wx, wy]), [950, 560, 280].map((r) => r * C.z), M.muzzle, [0.35 * f, 0.45 * f, 0.6 * f], 803, 1); lt += lightBlobs(...toScreen(C, [wx, wy]), [280].map((r) => r * C.z), M.muzzleHot, [0.4 * f], 804, 1); }
  return { back: layer(C, 0.6, sky), mid: layer(C, 1, m + roof + chim + smoke + win + low + sign + yard + figs + (o.extra ?? "")), front: "", light: lt, A };
}

// ================= 3. farmhouse (31, 31b, 32) =================
export function farmhouse(LK, C, o = {}) {
  const M = Mx(LK.M), t = o.t ?? 0, lift = o.lift ?? 1, glow = o.glow ?? 1;
  const S = SETS.houseOutside(LK, C, { window: o.window ?? 1, t, moon: true }), far = [[-170, 1372], [10, 1405], [180, 1352], [330, 1392], [470, 1428]];
  const ground = layer(C, 1, flat(rect(-1800, 1300, 2900, 3600), M.grass, M.grassT, 900, { ink: 0, dabs: 140, dl: 50, per: 150 }));
  let ex = "";
  [[60, 1500, 90], [-120, 1650, 110], [1010, 1480, 80], [1180, 1610, 100], [1330, 1420, 60], [-280, 1450, 70], [250, 1880, 130], [880, 1900, 120]].forEach(([x, y, r], i) => { ex += heather(M, x, y, r, 910 + i, { rim: null }); });
  const S2 = SETS.houseOutside(LK, C, { window: o.window ?? 1, t, moon: true, extra: ex });
  let lt = S2.light + lightBlobs(...toScreen(C, [820, 360], 0.5), [520, 330].map((r) => r * C.z ** 0.5), M.moonHalo, [0.07 * lift, 0.1 * lift], 901, 1) + `<rect width="${W}" height="${H}" fill="${M.moonHalo}" opacity="${r1(0.18 * lift * 100) / 100}" style="mix-blend-mode:screen"/>`;
  if (glow > 0) far.forEach((p, i) => { lt += lightBlobs(...toScreen(C, p), [70, 35].map((r) => r * C.z), M.glory, [0.15 * glow, 0.25 * glow], 920 + i, 0.5); });
  if (o.black) return { back: `<rect width="${W}" height="${H}" fill="#000"/>`, mid: "", front: "", light: glow > 0 ? far.map((p, i) => lightBlobs(...toScreen(C, p), [70, 35].map((r) => r * C.z), M.glory, [0.55 * glow, 0.85 * glow], 920 + i, 0.5)).join("") : "", A: { ...S.A, far } };
  return { back: `<rect x="-3000" y="-3000" width="7000" height="6000" fill="${M.sky}"/>` + S2.back + ground, mid: S2.mid, front: "", light: lt, A: { ...S2.A, far } };
}

// ================= 4. gibbet (dawn crossroads, 29 / 29b) =================
export function gibbet(LK, C, o = {}) {
  const M = Mx(LK.M), t = o.t ?? 0, rim = o.rim !== false, rimC = M.dawnLow, HOR = 1240;
  let sky = dawnSky(M, 1000, 1) + `<ellipse cx="540" cy="1180" rx="900" ry="170" fill="${M.dawnLow}" opacity=".35"/><ellipse cx="540" cy="1190" rx="520" ry="90" fill="#ffffff" opacity=".12"/>` + dawnHills(M, 1050, HOR);
  const gcol = mix(M.heath, M.mist, 0.2), gt = mix(M.heath, M.mist, 0.08);
  let g = flat([[-900, 1320], [-300, 1300], [300, 1278], [560, 1272], [900, 1290], [1400, 1316], [1980, 1330], [1980, 2800], [-900, 2800]], gcol, gt, 1060, { ink: 0, per: 110, wob: 5, dabs: 110, dl: 44, dw: 5 });
  g += `<g opacity=".45">${dabs([-900, 1300, 1980, 2300], 100, 1061, [M.heathL, M.heath, M.bloom], 34, 4, 0.4)}</g>`;
  const road = (x0, y0, x1, y1, sd) => { const a = [], b = [], r1a = [], r1b = [], r2a = [], r2b = []; for (let i = 0; i <= 12; i++) { const u = i / 12, y = lerp(y0, y1, u), x = lerp(x0, x1, u), w = 8 + 300 * ((y - 1280) / 640); a.push([x - w + (hash(sd + i) - 0.5) * 8, y]); b.push([x + w + (hash(sd + i + 20) - 0.5) * 8, y]); for (const [sg, A1, B1] of [[-1, r1a, r1b], [1, r2a, r2b]]) { A1.push([x + sg * w * 0.5 - w * 0.08, y]); B1.push([x + sg * w * 0.5 + w * 0.08, y]); } }
    return flat([...a, ...b.reverse()], M.track, mix(M.track, M.heath, 0.3), sd, { ink: 0, wob: 2, per: 60, dabs: 30, dl: 34 }) + [[r1a, r1b], [r2a, r2b]].map(([A1, B1], q) => flat([...A1, ...B1.reverse()], mix(M.track, M.hill, 0.45), M.hill, sd + 5 + q, { ink: 0, wob: 1.5, per: 60 })).join(""); };
  g += road(900, 1290, -120, 1920, 1070) + road(230, 1295, 1236, 1920, 1071);
  g += `<g opacity=".5">${dabs([380, 1380, 740, 1560], 30, 1072, [M.stoneT, M.mist], 26, 5, 0.5)}</g>`;
  const obj = [];
  for (const [x, y, r, sd] of [[60, 1680, 90, 1080], [1000, 1640, 100, 1081], [460, 1370, 40, 1082], [900, 1360, 36, 1083], [130, 1400, 46, 1084], [1110, 1490, 56, 1085], [610, 1860, 110, 1086]]) obj.push({ y, svg: heather(M, x, y, r, sd, { rim: null }) });
  // signpost (x 250, 4 blank weathered arms) and the gibbet (post x 700, ground 1650 -> top 250; beam out of the right edge)
  const wood = mix(M.wood, M.mist, 0.18); let sp = flat([[222, 1580], [226, 960], [248, 944], [272, 960], [278, 1580]], wood, M.woodT, 1100, { ink: 2.2, dabs: 10, dl: 40 });
  [[1000, 1, 230], [1090, -1, 200], [1186, 1, 190], [1280, -1, 170]].forEach(([y, d, L], i) => { const x0 = 250, x1 = x0 + d * L; sp += flat([[x0, y - 6], [x0 + d * (L - 40), y - 34], [x1, y + 4], [x0 + d * (L - 40), y + 38], [x0, y + 40]], i % 2 ? mix(wood, M.woodT, 0.3) : wood, M.woodT, 1101 + i, { ink: 2, wob: 1.2, dabs: 6, dl: 30 }) + `<path d="M${r1(x0 + d * 40)},${y + 6}Q${r1(x0 + d * 90)},${y - 6} ${r1(x0 + d * 130)},${y + 8}M${r1(x0 + d * 60)},${y + 24}l${d * 40},-4" stroke="${M.woodT}" stroke-width="3" fill="none" opacity=".55"/><circle cx="${r1(x0 + d * 18)}" cy="${y + 16}" r="5" fill="${M.iron}"/>`; });
  obj.push({ y: 1580, svg: sp + flat(ring(250, 1585, 60, 1110, 0.2, 10, 0.3), M.stone, M.stoneT, 1111, { ink: 1.4 }) });
  const PXc = 700, PW = 90, GY = 1650, TOP = 250, gb = M.gibbet, gl = mix(M.gibbet, M.dawnLow, 0.2);
  let gib = flat([[PXc - PW / 2 - 10, GY + 10], [PXc - PW / 2, TOP + 20], [PXc - PW / 2 + 6, TOP - 8], [PXc + PW / 2 - 4, TOP - 8], [PXc + PW / 2 + 4, GY + 10]], gb, gl, 1120, { ink: 2.4, dabs: 20, dl: 80, dw: 4, wob: 1.5 });
  gib += flat([[PXc + PW / 2 - 4, 560], [PXc + PW / 2 + 232, 372], [PXc + PW / 2 + 232 + 54, 380], [PXc + PW / 2 + 52, 640]], gb, gl, 1121, { ink: 2.2, wob: 1.2 });
  gib += flat([[PXc - PW / 2 - 34, 262], [1560, 252], [1560, 384], [PXc - PW / 2 - 34, 380]], gb, gl, 1122, { ink: 2.4, wob: 1.5, dabs: 16, dl: 90, dw: 4 });
  const rc = mix(M.bread, RAG, 0.45), rd = mix(rc, "#000000", 0.4); const coil = (x, y, w, rows, sd) => Array.from({ length: rows }, (_, i) => `<path d="M${x - w / 2},${y + i * 22}Q${x},${y + i * 22 + 18} ${x + w / 2},${y + i * 22 - 4}" stroke="${rc}" stroke-width="15" fill="none" stroke-linecap="round"/>` + Array.from({ length: 9 }, (_, j) => `<path d="M${r1(x - w / 2 + 8 + j * (w - 16) / 8)},${y + i * 22 - 8 + (j % 2) * 3}l4,15" stroke="${rd}" stroke-width="2.6" stroke-linecap="round"/>`).join("")).join("");
  gib += coil(PXc, 372, PW + 26, 3, 1) + coil(PXc, 800, PW + 24, 2, 2) + `<circle cx="${PXc + 8}" cy="520" r="6" fill="${M.iron}"/><circle cx="${PXc + 140}" cy="318" r="6" fill="${M.iron}"/><circle cx="${PXc + 300}" cy="318" r="6" fill="${M.iron}"/>`;
  if (rim) gib += `<path d="M${PXc - PW / 2 - 30},264L1560,254" stroke="${rimC}" stroke-width="3.5" fill="none" opacity=".7" stroke-linecap="round"/>`;
  gib = flat(ring(PXc, GY + 6, 110, 1125, 0.15, 10, 0.22), M.stone, M.stoneT, 1126, { ink: 1.6 }) + gib;
  obj.push({ y: GY, svg: gib });
  const cr = o.crow === null ? null : { pose: "perch", x: 810, y: 262, ...(o.crow ?? {}) };
  if (cr) obj.push({ y: 1700, svg: crow(cr.x, cr.y, cr.size ?? 150, cr.pose, cr.dir ?? 1, {}) });
  if (o.watcher !== false) obj.push({ y: 1500, svg: gang(1, "stand", 880, 1480, 70, { col: MOONRIM, side: 1, w: 4 }) });
  for (const f of o.figs ?? []) obj.push(f);
  obj.sort((a, b) => a.y - b.y);
  const A = { post: { x: PXc, ground: GY, top: TOP, w: PW }, beam: { y0: 262, y1: 384, x1: 1560 }, sign: { x: 250 }, crow: [810, 262], watcher: [880, 1480, 70], cross: [560, 1480], horizon: HOR };
  const lt = mistBands(M, C, [1470], t, 0.8);
  return { back: layer(C, 0.6, sky), mid: layer(C, 1, g + obj.map((q) => q.svg).join("") + (o.extra ?? "")), front: "", light: lt, A };
}

// ================= 5. arm (shot 30) =================
export function arm(LK, C, o = {}) {
  const M = Mx(LK.M), t = o.t ?? 0, hide = o.hide ?? 1, HOR = 1290, rimC = M.dawnLow, CX = 540;
  let sky = dawnSky(M, 1200, 1) + `<ellipse cx="540" cy="1240" rx="900" ry="170" fill="${M.dawnLow}" opacity=".35"/>` + dawnHills(M, 1250, HOR);
  const gcol = mix(M.heath, M.mist, 0.3);
  let g = flat([[-900, 1500], [-200, 1460], [600, 1490], [1300, 1450], [1980, 1480], [1980, 2800], [-900, 2800]], gcol, mix(M.heath, M.mist, 0.14), 1260, { ink: 0, per: 110, wob: 5, dabs: 70, dl: 40 });
  g += flat([[-900, 1600], [-100, 1580], [800, 1620], [1980, 1585], [1980, 2800], [-900, 2800]], mix(M.mist, M.heath, 0.4), mix(M.mist, M.heath, 0.55), 1261, { ink: 0, per: 100, wob: 4 });
  // the sleeve: right arm, hangs from the top edge, slight elbow bow, cuff band, then the rag; nothing below
  const cl = (y) => (y < 306 ? 660 : 660 - Math.tan(dr(8)) * (y - 306)), hwid = (y) => (y < 306 ? lerp(182, 172, (y + 400) / 706) : lerp(172, 128, (y - 306) / 866)) + (Math.abs(y - 306) < 60 ? 12 * (1 - Math.abs(y - 306) / 60) * 0 : 0);
  const ys = [-400, -200, 0, 150, 306, 420, 560, 700, 840, 960, 1090], Lp = ys.map((y) => [cl(y) - hwid(y), y]), Rp = ys.map((y) => [cl(y) + hwid(y) + (y === 306 ? 14 : y === 150 || y === 420 ? 7 : 0), y]);
  const sleeve = [...Lp, [cl(1172) - 138, 1172], [cl(1172) + 138, 1172], ...Rp.reverse()], RIMW = 8;
  const cuffRim = [[cl(1096) - 140, 1096], [cl(1096) + 140, 1096], [cl(1176) + 146, 1176], [cl(1176) - 146, 1176]];
  // the coat's side: enters from the top edge 50 px left of the sleeve, down to y 500, hem + pocket flap (reads arm-beside-body)
  const cx0 = cl(-400) - hwid(-400) - 50, coat = [[-120, -400], [cx0, -400], [cx0 - 6, 150], [cx0 - 24, 440], [cx0 - 70, 500], [-120, 508]];
  let a = `<g transform="translate(${RIMW * 0.7},0)"><path d="${smoothPath(coat, true, 0.12)}" fill="${rimC}"/></g><path d="${smoothPath(coat, true, 0.12)}" fill="${CUT}"/>`;
  a += `<path d="M${r1(cx0 - 250)},372L${r1(cx0 - 60)},366L${r1(cx0 - 64)},430L${r1(cx0 - 252)},436Z" fill="none" stroke="${rimC}" stroke-width="4" opacity=".55" stroke-linejoin="round"/><path d="M${r1(cx0 - 250)},376L${r1(cx0 - 60)},370" stroke="${rimC}" stroke-width="3" opacity=".5"/>`;
  a += `<g transform="translate(${RIMW},0)"><path d="${smoothPath(sleeve, true, 0.2)}" fill="${rimC}"/><path d="${poly(cuffRim)}" fill="${rimC}"/></g><path d="${smoothPath(sleeve, true, 0.2)}" fill="${CUT}"/><path d="${poly(cuffRim)}" fill="${CUT}"/>`;
  a += [-34, 0, 34].map((d, i) => `<path d="M${r1(cl(306) - hwid(306) + 24)},${306 + d - 8}Q${r1(cl(306))},${306 + d + 24 - i * 3} ${r1(cl(306) + hwid(306) - 10)},${306 + d - 4}" stroke="#2a2440" stroke-width="5" fill="none" stroke-linecap="round"/>`).join("");
  a += `<path d="M${r1(cl(1098) - 130)},1098L${r1(cl(1098) + 130)},1098" stroke="${rimC}" stroke-width="3" opacity=".6"/>` + [0, 1, 2].map((i) => `<circle cx="${r1(cl(1136) - 40 + i * 40)}" cy="1136" r="9" fill="${rimC}" opacity=".5"/>`).join("");
  if (o.rope) a += `<path d="M360,200Q540,240 726,190" stroke="${mix(M.bread, RAG, 0.45)}" stroke-width="22" fill="none"/>`;
  a += ragWrap(M, CX, 1150, 290, 190, 1270, true);
  // far watcher (gang #1, k 26 -> 170 px), hidden by a mist band drifting over him
  const wxp = 330, wyp = 1760;
  let w = gang(1, "stand", wxp, wyp, 26, { col: rimC, side: 1, w: 2 });
  const mx = 300 + t * 6, mband = flat([[mx - 700, 1690], [mx + 100, 1680], [mx + 800, 1700], [mx + 800, 1830], [mx, 1840], [mx - 700, 1820]], mix(M.mist, M.dawnLow, 0.2), M.mist, 1280, { ink: 0, wob: 6, per: 90, pa: 0.12 }).replace(/<path d="([^"]+)" fill="([^"]+)"\/>/, `<path d="$1" fill="$2" opacity="${r1(0.97 * hide * 100) / 100}"/>`);
  const A = { cuff: [CX, 1150], sleeveTop: -400, rag: { x0: 395, x1: 685, y0: 1090, y1: 1400 }, watcher: [wxp, wyp, 26], horizon: HOR };
  const lt = mistBands(M, C, [1500, 1640, 1780], t, 0.6);
  return { back: layer(C, 0.6, sky), mid: layer(C, 1, g + w + mband + a + (o.extra ?? "")), front: "", light: lt, A };
}

export const SETS_OUT = { moor, innOutside, farmhouse, gibbet, arm };
export const SIL = { gang, lanternMan, armPane, crow };
