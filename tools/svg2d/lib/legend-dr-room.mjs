// The Deacon of Dark River: SET C, the farmhouse room with the door (task S3, key-I6 left half). Every colour from DR.M / DR.E; screen px of the 1080x1920 frame at push 0.
// ============================== USAGE ==============================
//   import * as RM from "./legend-dr-room.mjs";   DR.resetIds(); DR.mood("lamp") FIRST (ROOM, WATER, SPLIT, BOLT) or DR.mood("lampLow") (EARS);  const r = RM.room("ROOM", t, st);
//   room(view, t, st) -> { back, mid, front, over, at }   views (= DP.VIEWS keys): ROOM  WATER  SPLIT  EARS  BOLT.   Every view is COMPLETE (fills 1080x1920 + 60 px bleed).
//   LAYER ORDER:  r.back -> r.mid -> people (head.back, body.back, body.front, head.front, hands) -> r.front -> r.over (screen light) -> DR.grade / vignette / grain.
//     back  = the whole room (wall, rafters, herbs, lamp, shelf, table, socks, rug, floor, the door slab and its frame, the gap with its cold light).
//     mid   = THE BOLT (bar, iron cleats, knob) + its keeper: ROOM, BOLT, EARS. Draw it BEFORE the people (it is on the door, behind her) and put her hand on at.knob.
//     front = nothing but (SPLIT) a few big snow dabs over the moon half.     over = the warm lamp pool, dust motes in it, the cold line + gap spill; stronger when st.lamp sinks.
//   st (all optional, pure numbers): { bolt 1 (0 open = the bar slid back, 1 shut), tremble 0 (0..1 the door shakes, things sway), knock 0 (0..1 the bar is lifted off the lower lip of its cleats, drop it to 0 = one knock), door 0 (0..1, opens INWARD: hinges on the RIGHT, the slab swings toward us
//     and narrows; the night shows in the doorway), lamp 1 (0..1.2 pool + flame; low = cold line + gap grow), water 0 (0..1 wet stain and shine on the boards at the door), gapLight 0.45 (0..1 the cold light in the gap), wind 0.25 }
//   WORLD: ROOM is the world (px of the ROOM view). BOLT = the same world x1.21 (door planks right, lamp left); EARS = the world MIRRORED x1.7 (the door slab at the left edge, the room dim behind).
//   ANCHORS in `at` (screen px, per view, every number follows DP.VIEWS[view].at):
//     ROOM : door {x,y,w,h} (slab box), bolt {x,y,w} (bar centre / length at this st.bolt), knob {x,y} (where a hand closes round the bolt), gap {x,y,w,h}, lamp {x,y} (flame), table, peg {x,y} (his empty hat peg), horse {x,y} (the carved horse on the shelf), floor, ovals g / s (the people's anchors, for the sheet)
//     WATER: path [[x,y] ...] (the line the water takes along the boards, from under the door (620,790) to the feet (470,1450)), wet [[x,y]..] same line, doorBottom 780, feet, gapStrip {y0,y1}
//     SPLIT: post {x, w, x0, x1}, lamp, moon, backIn (x < post only), backOut (x > post only), post: all three also separate strings in the return: { backIn, backOut, post, over } plus back = backIn + backOut + post
//            (so the writer may draw: backIn, backOut, post, her, him, front, over). SPLIT switches DR.mood to "cold" inside for the moon half and leaves it at "lamp" (draw him under mood("cold"), her under mood("lamp")).
//     EARS : planks {x0,x1} (the slab edge), bolt, knob.        BOLT: bolt, knob, door {x0,x1}.
//   snowfall(t, { n = 70, wind = 0.3, box = [x0,y0,x1,y1], depth }) -> svg: irregular small dabs, 3 depths, drifting, seeded (also exported for the other sets).
//   props used from legend-dr-props.mjs: horseToy, pegHat, lampLight. The room lamp is the brass one on the beam (not the sister's hand lamp).
// Deterministic: hash seeds only; pure function of (view, t, st).
import * as DR from "./legend-dr-look.mjs";
import * as DP from "./legend-dr-plan.mjs";
import * as PR from "./legend-dr-props.mjs";
const { hash, mix, lerp, clamp, smoothPath, patches, dabs, lightBlobs, wob, taperPts } = DR;
const E = DR.E, M = DR.M, f = DR.n, rad = Math.PI / 180;
const jt = (s, a = 1) => (hash(s) - 0.5) * 2 * a;
const W1 = 5.2, W2 = 3.1, W3 = 2.2;
const inkd = (d, w = W1, seed = 1, col) => DR.ink(d, w, seed, 0.25, col);
const poly = (a) => a.map((p) => `${f(p[0])},${f(p[1])}`).join(" ");
const box = (x0, y0, x1, y1, seed, amp = 2, per = 80, ten = 0.14) => smoothPath(wob([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], seed, amp, per), true, ten);
const blob = (cx, cy, rx, ry, seed, N = 12, amp = 0.16, ten = 0.5) => smoothPath(Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2, w = 1 + jt(seed + i * 3.7, amp); return [cx + Math.cos(a) * rx * w, cy + Math.sin(a) * ry * w]; }), true, ten);
const tone = (a, b, u) => mix(a, b, u);
// flat shape with ink: fill, optional clipped extras, swelling line
function shp(d, fill, extra, w = W1, seed = 1) {
  if (!extra) return `<path d="${d}" fill="${fill}"/>${inkd(d, w, seed)}`;
  const id = DR.uid("cp");
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${fill}"/><g clip-path="url(#${id})">${extra}</g>${inkd(d, w, seed)}`;
}
// long wood grain strokes, ending inside the box
function grain(x0, y0, x1, y1, seed, N, col, a = 0.4, vert = false, len = 120, w = 2.2) {
  let s = "";
  for (let i = 0; i < N; i++) {
    const x = lerp(x0, x1, hash(seed + i * 3)), y = lerp(y0, y1, hash(seed + i * 3 + 1)), L = Math.min(len * (0.4 + hash(seed + i * 3 + 2)), vert ? y1 - y : x1 - x), b = jt(seed + i * 5, 5), c = jt(seed + i * 7, 4);
    s += `<path d="M${f(x)},${f(y)} q${f(vert ? b : L * 0.5)},${f(vert ? L * 0.5 : b)} ${f(vert ? c : L)},${f(vert ? L : c)}" fill="none" stroke="${col}" stroke-width="${f(w * (0.5 + hash(seed + i)))}" stroke-linecap="round" opacity="${f(a * (0.6 + 0.6 * hash(seed + i * 11)))}"/>`;
  }
  return s;
}
function knot(x, y, r, seed, dark = M.woodD, mid = M.wood) {
  return `<path d="${blob(x, y, r * 0.8, r * 1.25, seed, 8)}" fill="${dark}" opacity="0.85"/><path d="${blob(x, y, r * 0.45, r * 0.78, seed + 2, 7)}" fill="${mid}" opacity="0.8"/><path d="M${f(x - r * 1.5)},${f(y - r * 1.2)} Q${f(x - r * 1.1)},${f(y)} ${f(x - r * 1.5)},${f(y + r * 1.4)} M${f(x + r * 1.5)},${f(y - r * 1.1)} Q${f(x + r * 1.1)},${f(y)} ${f(x + r * 1.5)},${f(y + r * 1.2)}" fill="none" stroke="${dark}" stroke-width="${f(Math.max(1.4, r * 0.18))}" stroke-linecap="round" opacity="0.6"/>`;
}
function rivet(x, y, r, seed = 1) { const j = (k) => jt(seed + k, r * 0.18); return `<path d="M${f(x - r + j(1))},${f(y + j(2))} L${f(x - r * 0.45)},${f(y - r * 0.9 + j(3))} L${f(x + r * 0.5)},${f(y - r * 0.85)} L${f(x + r + j(4))},${f(y + j(5))} L${f(x + r * 0.45)},${f(y + r * 0.9)} L${f(x - r * 0.5 + j(6))},${f(y + r * 0.85)}Z" fill="${M.ironL}" stroke="${E.ink}" stroke-width="${f(Math.max(1.6, r * 0.32))}" stroke-linejoin="round"/>${r > 6 ? `<path d="M${f(x - r * 0.4)},${f(y - r * 0.25)} l${f(r * 0.5)},${f(-r * 0.2)}" stroke="${M.silver}" stroke-width="${f(r * 0.22)}" stroke-linecap="round" opacity="0.8"/>` : ""}`; }

// ---------------------------------------------------------------- walls: horizontal log / board rows, visible world rect V = [x0, y0, x1, y1]
function boards(V, y0, y1, rowH, seed, o = {}) {
  const [vx0, vy0, vx1, vy1] = V, x0 = vx0 - 40, x1 = vx1 + 40; let s = "", y = y0, i = 0;
  const cols = o.cols ?? [M.wall, tone(M.wall, M.wallL, 0.4), M.wall, tone(M.wall, M.wallD, 0.35)];
  while (y < y1) {
    const h = rowH * (0.9 + 0.22 * hash(seed + i)), yb = Math.min(y1, y + h);
    if (yb > vy0 - 20 && y < vy1 + 20) {
      const sd = seed + i * 13, fill = cols[Math.floor(hash(sd) * cols.length)], d = box(x0, y, x1, yb, sd, 1.6, 120, 0.1);
      s += `<path d="${d}" fill="${fill}"/>` + `<rect x="${f(x0)}" y="${f(y + 1)}" width="${f(x1 - x0)}" height="${f(h * 0.14)}" fill="${M.wallL}" opacity="0.32"/><rect x="${f(x0)}" y="${f(yb - h * 0.2)}" width="${f(x1 - x0)}" height="${f(h * 0.2)}" fill="${M.wallD}" opacity="0.42"/>`;
      if (!o.lite) s += patches([Math.max(x0, vx0 - 100), y, Math.min(x1, vx1 + 100), yb], [M.wallL, M.wallD, M.wood], sd + 3, 1, 0.2);
      if (!o.lite) s += grain(Math.max(x0, vx0 - 60), y + 4, Math.min(x1, vx1 + 60), yb - 4, sd + 5, 3, hash(sd + 1) < 0.5 ? M.wallD : M.wallL, 0.4, false, 220, 2.4);
      if (hash(sd + 7) < 0.33) { const kx = lerp(vx0, vx1, hash(sd + 8)); s += knot(kx, (y + yb) / 2, h * 0.16, sd + 9, M.wallD, M.wood); }
      const jx = lerp(vx0, vx1, hash(sd + 11)); s += `<path d="M${f(jx)},${f(y + 3)} L${f(jx + jt(sd + 12, 3))},${f(yb - 3)}" stroke="${E.ink}" stroke-width="${W3}" opacity="0.55" stroke-linecap="round"/>`;
      s += `<path d="M${f(x0)},${f(yb)} L${f(x1)},${f(yb + jt(sd + 14, 1.2))}" stroke="${E.ink}" stroke-width="${f(W2 + 1)}" opacity="0.85"/>`;
    }
    y = yb; i++;
  }
  return s;
}
function beam(pts, seed, o = {}) {
  const d = smoothPath(pts, true, o.ten ?? 0.1), xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const ex = patches([x0, y0, x1, y1], [M.woodL, M.woodD], seed + 3, 2, 0.3) + grain(x0, y0, x1, y1, seed + 5, o.n ?? 4, M.woodD, 0.5, o.vert, o.len ?? 220, 2.6) + grain(x0, y0, x1, y1, seed + 8, 2, M.woodL, 0.45, o.vert, 160, 2) + (o.top === false ? "" : `<path d="${d}" fill="none" stroke="${M.woodL}" stroke-width="5" opacity="0.4" transform="translate(0,${o.vert ? 0 : 3})"/>`);
  return shp(d, M.wood, ex, o.w ?? W1, seed);
}
function rafters(V, seed) {
  let s = "";
  // diagonals rise to the right, as in the key; the roof boards between them are dark
  for (let k = 0; k < 4; k++) {
    const bx = -380 + k * 330, th = 58;
    s += beam([[bx, 300], [bx + th * 1.2, 300], [bx + 340 + th * 1.2, -260], [bx + 340, -260]], seed + k * 11, { vert: false, n: 5, len: 260, top: false });
  }
  return s;
}
// ---------------------------------------------------------------- herbs
function herb(x, y, s, kind, seed, t, sw) {
  const N = kind === "violet" ? 7 : kind === "ochre" ? 6 : 5, stemC = tone(M.herb, E.ink, 0.45), tie = M.linenD;
  let g = `<g transform="rotate(${f(sw)} ${f(x)} ${f(y)})">`;
  // cord from the beam
  g += `<path d="M${f(x - 2)},${f(y - 34)} Q${f(x + 8)},${f(y - 18)} ${f(x)},${f(y + 2)}" fill="none" stroke="${E.ink}" stroke-width="7" stroke-linecap="round"/><path d="M${f(x - 2)},${f(y - 34)} Q${f(x + 8)},${f(y - 18)} ${f(x)},${f(y + 2)}" fill="none" stroke="${tie}" stroke-width="3.6" stroke-linecap="round"/>`;
  let stems = "", leaves = "", tips = "", tI = "", tC = "", vI = ""; const tA = [], tB = [], vA = [], vB = [];
  for (let i = 0; i < N; i++) {
    const a = ((i / (N - 1)) - 0.5) * 0.62 + jt(seed + i * 5, 0.06), l = s * (0.7 + 0.3 * hash(seed + i * 3)), bend = jt(seed + i * 9, 10) + (i - N / 2) * 2;
    const ex = x + Math.sin(a) * l * 0.5 + (i - N / 2) * 2, tx = x + Math.sin(a) * l + bend * 0.4, ty = y + 8 + Math.cos(a) * l, cx = x + Math.sin(a) * l * 0.5 + bend, cy = y + 8 + Math.cos(a) * l * 0.5;
    stems += `M${f(x + (i - N / 2) * 1.4)},${f(y + 6)} Q${f(cx)},${f(cy)} ${f(tx)},${f(ty)}`;
    const q = (u) => [lerp(lerp(x, cx, u), lerp(cx, tx, u), u), lerp(lerp(y + 6, cy, u), lerp(cy, ty, u), u)];
    if (kind === "olive") {
      for (let j = 0; j < 7; j++) { const u = 0.28 + j * 0.1, [px, py] = q(u), sd = j % 2 ? 1 : -1, L = 22 * (1 - u * 0.4) * (0.8 + 0.4 * hash(seed + i * 17 + j)); leaves += `M${f(px)},${f(py)} q${f(sd * L * 0.5)},${f(-L * 0.35)} ${f(sd * L)},${f(L * 0.1)} q${f(-sd * L * 0.5)},${f(L * 0.3)} ${f(-sd * L)},${f(-L * 0.1)}Z`; }
      const [ex2, ey2] = q(1); leaves += `M${f(ex2)},${f(ey2)} q-5,-6 -2,-16 q8,8 2,16Z`;
    } else if (kind === "ochre") {
      for (let j = 0; j < 3; j++) { const u = 0.3 + j * 0.15, [px, py] = q(u), sd = j % 2 ? 1 : -1; leaves += `M${f(px)},${f(py)} q${f(sd * 14)},-6 ${f(sd * 24)},4 q${f(-sd * 12)},6 ${f(-sd * 24)},-4Z`; }
      const [px, py] = q(1), r = 8 + 4 * hash(seed + i);
      for (let j = 0; j < 5; j++) { const dx = jt(seed + i * 7 + j, 11), dy = jt(seed + i * 7 + j + 2, 11) + 4; tI += `M${f(px + dx)},${f(py + dy)} l.1,.1`; (j % 2 ? tB : tA).push(`M${f(px + dx)},${f(py + dy)} l.1,.1`); tC += j === 0 ? `M${f(px + dx - 2)},${f(py + dy - 2)} l.1,.1` : ""; }
    } else {
      for (let j = 0; j < 8; j++) { const u = 0.5 + j * 0.07, [px, py] = q(Math.min(1, u)), sd = j % 2 ? 1 : -1, d = `M${f(px + sd * 3)},${f(py)} l${f(sd * 0.6)},${f(5 - j * 0.25)}`; vI += d; (j % 3 === 0 ? vB : vA).push(d); }
    }
  }
  g += `<path d="${stems}" fill="none" stroke="${E.ink}" stroke-width="5.2" stroke-linecap="round"/><path d="${stems}" fill="none" stroke="${stemC}" stroke-width="2.4" stroke-linecap="round"/>`;
  if (leaves) g += `<path d="${leaves}" fill="${kind === "olive" ? M.herb : tone(M.herb, M.herbY, 0.2)}" stroke="${tone(M.herb, E.ink, 0.65)}" stroke-width="1.5" stroke-linejoin="round"/>`;
  if (tI) g += `<path d="${tI}" stroke="${tone(M.clayD, E.ink, 0.6)}" stroke-width="17" stroke-linecap="round"/><path d="${tA.join("")}" stroke="${M.herbY}" stroke-width="13" stroke-linecap="round"/><path d="${tB.join("")}" stroke="${tone(M.herbY, M.clay, 0.45)}" stroke-width="13" stroke-linecap="round"/><path d="${tC}" stroke="${tone(M.herbY, E.white, 0.35)}" stroke-width="6" stroke-linecap="round"/>`;
  if (vI) g += `<path d="${vI}" stroke="${tone(M.herbP, E.ink, 0.6)}" stroke-width="10.5" stroke-linecap="round"/><path d="${vA.join("")}" stroke="${M.herbP}" stroke-width="7" stroke-linecap="round"/><path d="${vB.join("")}" stroke="${tone(M.herbP, E.white, 0.3)}" stroke-width="7" stroke-linecap="round"/>`;
  // the tie: two wraps and a loose end
  g += `<path d="M${f(x - 10)},${f(y + 6)} q10,6 20,0 M${f(x - 9)},${f(y + 13)} q9,6 18,0" fill="none" stroke="${E.ink}" stroke-width="8" stroke-linecap="round"/><path d="M${f(x - 10)},${f(y + 6)} q10,6 20,0 M${f(x - 9)},${f(y + 13)} q9,6 18,0" fill="none" stroke="${tie}" stroke-width="4.6" stroke-linecap="round"/><path d="M${f(x + 6)},${f(y + 15)} q10,8 6,20" fill="none" stroke="${tie}" stroke-width="3" stroke-linecap="round"/>`;
  return g + `</g>`;
}
// ---------------------------------------------------------------- the brass oil lamp on the beam: (hx, hy) = hook under the beam, flame centre at hy + 238
function brassLamp(hx, hy, t, lev, sw) {
  const br = M.gold, brD = M.goldD, brL = tone(M.gold, E.white, 0.45), fy = hy + 238, fx = hx + Math.sin(sw * rad) * 238;
  const fl = Math.max(0.15, lev) * (1 + 0.06 * Math.sin(t * 11.3) + 0.045 * Math.sin(t * 7.1 + 2));
  const ink = (d, w = W2) => inkd(d, w, 7);
  let g = `<g transform="rotate(${f(sw)} ${f(hx)} ${f(hy)})">`;
  // hook, ring, rod
  g += `<path d="M${f(hx - 14)},${f(hy - 22)} q0,26 14,26 q14,0 14,-18" fill="none" stroke="${E.ink}" stroke-width="12" stroke-linecap="round"/><path d="M${f(hx - 14)},${f(hy - 22)} q0,26 14,26 q14,0 14,-18" fill="none" stroke="${M.iron}" stroke-width="6.5" stroke-linecap="round"/>`;
  g += shp(blob(hx, hy + 26, 12, 19, 21, 10, 0.06), br, `<path d="${blob(hx + 5, hy + 26, 6, 14, 22, 8, 0.1)}" fill="${brD}" opacity="0.6"/>`, W3, 21);
  const rod = smoothPath([[hx - 6, hy + 42], [hx + 6, hy + 42], [hx + 6, hy + 150], [hx - 6, hy + 150]], true, 0.1);
  g += shp(rod, br, `<rect x="${f(hx + 1)}" y="${f(hy + 40)}" width="10" height="120" fill="${brD}" opacity="0.55"/><rect x="${f(hx - 5)}" y="${f(hy + 44)}" width="3" height="104" fill="${brL}" opacity="0.8"/>`, W3, 23);
  [hy + 70, hy + 112].forEach((yy, k) => { g += shp(blob(hx, yy, 13, 7, 30 + k, 8, 0.05), br, `<rect x="${f(hx)}" y="${f(yy - 8)}" width="14" height="16" fill="${brD}" opacity="0.55"/>`, W3, 30 + k); });
  // cone shade
  const cone = smoothPath([[hx - 10, hy + 146], [hx + 10, hy + 146], [hx + 46, hy + 196], [hx + 50, hy + 206], [hx - 50, hy + 206], [hx - 46, hy + 196]], true, 0.14);
  g += shp(cone, br, `<path d="M${f(hx + 6)},${f(hy + 146)} L${f(hx + 50)},${f(hy + 146)} L${f(hx + 52)},${f(hy + 210)} L${f(hx + 16)},${f(hy + 210)}Z" fill="${brD}" opacity="0.5"/><path d="M${f(hx - 22)},${f(hy + 160)} L${f(hx - 40)},${f(hy + 196)}" stroke="${brL}" stroke-width="4" stroke-linecap="round" opacity="0.85"/>`, W2, 25);
  // glass chimney (glowing), flame
  const gl = smoothPath([[hx - 22, hy + 206], [hx + 22, hy + 206], [hx + 30, hy + 240], [hx + 20, hy + 262], [hx + 14, hy + 292], [hx - 14, hy + 292], [hx - 20, hy + 262], [hx - 30, hy + 240]], true, 0.5);
  g += shp(gl, tone(M.win, E.flameCore, 0.18 + 0.12 * lev), `<path d="${blob(hx, fy - 4, 20, 40, 26, 10, 0.08)}" fill="${E.flameCore}" opacity="${f(0.35 * lev)}"/><path d="M${f(hx - 20)},${f(hy + 232)} q-4,24 3,50" fill="none" stroke="${E.white}" stroke-width="4" stroke-linecap="round" opacity="0.7"/>`, W2, 27);
  const fh = 62 * fl, sway = Math.sin(t * 8.2) * 4 * fl;
  g += `<path d="M${f(hx)},${f(fy + 30)} Q${f(hx - 20)},${f(fy + 30 - fh * 0.5)} ${f(hx + sway)},${f(fy + 30 - fh)} Q${f(hx + 20)},${f(fy + 30 - fh * 0.5)} ${f(hx)},${f(fy + 30)}Z" fill="${E.flame}" stroke="${tone(M.clayD, E.ink, 0.5)}" stroke-width="3" stroke-linejoin="round"/><path d="M${f(hx)},${f(fy + 30)} Q${f(hx - 9)},${f(fy + 30 - fh * 0.3)} ${f(hx + sway * 0.6)},${f(fy + 30 - fh * 0.62)} Q${f(hx + 9)},${f(fy + 30 - fh * 0.3)} ${f(hx)},${f(fy + 30)}Z" fill="${E.flameCore}"/>`;
  g += `<path d="M${f(hx - 4)},${f(fy + 34)} L${f(hx - 3)},${f(fy + 54)} M${f(hx + 4)},${f(fy + 34)} L${f(hx + 3)},${f(fy + 54)}" stroke="${E.ink}" stroke-width="3" stroke-linecap="round"/>`;
  // oil font + foot
  const font = smoothPath([[hx - 18, hy + 290], [hx + 18, hy + 290], [hx + 46, hy + 312], [hx + 60, hy + 330], [hx + 40, hy + 344], [hx - 40, hy + 344], [hx - 60, hy + 330], [hx - 46, hy + 312]], true, 0.3);
  g += shp(font, br, `<path d="M${f(hx + 10)},${f(hy + 290)} L${f(hx + 70)},${f(hy + 290)} L${f(hx + 70)},${f(hy + 350)} L${f(hx + 20)},${f(hy + 350)}Z" fill="${brD}" opacity="0.5"/><path d="M${f(hx - 40)},${f(hy + 316)} Q${f(hx - 28)},${f(hy + 310)} ${f(hx - 10)},${f(hy + 312)}" stroke="${brL}" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.85"/>`, W2, 28);
  g += shp(smoothPath([[hx - 36, hy + 344], [hx + 36, hy + 344], [hx + 42, hy + 356], [hx - 42, hy + 356]], true, 0.1), brD, "", W3, 29);
  return g + `</g>`;
}
// ---------------------------------------------------------------- shelf things
function jug(x, y, h, seed) {
  const w = h * 0.34, id = DR.uid("jg"), c = M.clay;
  const body = smoothPath([[x - w * 0.34, y - h], [x + w * 0.34, y - h], [x + w * 0.3, y - h * 0.84], [x + w * 0.52, y - h * 0.6], [x + w * 0.5, y - h * 0.22], [x + w * 0.34, y], [x - w * 0.34, y], [x - w * 0.5, y - h * 0.22], [x - w * 0.52, y - h * 0.6], [x - w * 0.3, y - h * 0.84]], true, 0.4);
  const hand = smoothPath(taperPts([[x + w * 0.38, y - h * 0.86], [x + w * 0.9, y - h * 0.8], [x + w * 0.92, y - h * 0.5], [x + w * 0.5, y - h * 0.4]], h * 0.1, h * 0.1, 0, seed), true, 0.4);
  let g = shp(hand, M.clayD, `<path d="${hand}" fill="${c}" opacity="0.4"/>`, W2, seed + 3);
  // zigzag band + dots as on the key
  let z = ""; const by = y - h * 0.5, N = 6;
  for (let i = 0; i < N; i++) { const x0 = x - w * 0.52 + (i / N) * w * 1.04, x1 = x - w * 0.52 + ((i + 1) / N) * w * 1.04; z += `${i ? "L" : "M"}${f(x0)},${f(by + (i % 2 ? -h * 0.05 : h * 0.05))} L${f((x0 + x1) / 2)},${f(by + (i % 2 ? h * 0.05 : -h * 0.05))}`; }
  const ex = `<path d="${body}" fill="${c}"/><path d="M${f(x + w * 0.16)},${f(y - h)} Q${f(x + w * 0.7)},${f(y - h * 0.5)} ${f(x + w * 0.3)},${f(y)} L${f(x + w * 0.8)},${f(y)} L${f(x + w * 0.8)},${f(y - h)}Z" fill="${M.clayD}" opacity="0.55"/>` + patches([x - w, y - h, x + w, y], [M.herbY, M.clayD], seed + 2, 3, 0.25)
    + `<path d="${z}" fill="none" stroke="${M.rugPat}" stroke-width="${f(h * 0.034)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${z.replace(/([ML])([\d.-]+),([\d.-]+)/g, (m, a, px, py) => `${a}${px},${(+py + h * 0.1).toFixed(1)}`)}" fill="none" stroke="${M.rugPat}" stroke-width="${f(h * 0.026)}" stroke-linecap="round" stroke-linejoin="round" opacity="0.9"/>`
    + `<path d="M${f(x - w * 0.34)},${f(y - h * 0.76)} Q${f(x - w * 0.48)},${f(y - h * 0.5)} ${f(x - w * 0.42)},${f(y - h * 0.26)}" fill="none" stroke="${M.herbY}" stroke-width="${f(h * 0.035)}" stroke-linecap="round" opacity="0.7"/><path d="M${f(x - w * 0.36)},${f(y - h * 0.96)} L${f(x + w * 0.36)},${f(y - h * 0.96)}" stroke="${M.clayD}" stroke-width="${f(h * 0.03)}" opacity="0.7"/>`;
  g += `<clipPath id="${id}"><path d="${body}"/></clipPath><path d="${body}" fill="${c}"/><g clip-path="url(#${id})">${ex}</g>${inkd(body, W2 + 0.6, seed)}`;
  return g;
}
function bowl(x, y, w, seed, o = {}) {
  const h = w * 0.34, ry = w * 0.1, fill = o.clay ? M.clay : M.woodL, dk = o.clay ? M.clayD : M.woodD, id = DR.uid("bw");
  const body = smoothPath([[x - w / 2, y - h], [x + w / 2, y - h], [x + w * 0.42, y - h * 0.4], [x + w * 0.26, y], [x - w * 0.26, y], [x - w * 0.42, y - h * 0.4]], true, 0.3);
  let g = `<clipPath id="${id}"><path d="${body}"/></clipPath><path d="${body}" fill="${fill}"/><g clip-path="url(#${id})"><path d="M${f(x + w * 0.1)},${f(y - h)} L${f(x + w)},${f(y - h)} L${f(x + w)},${f(y)} L${f(x + w * 0.2)},${f(y)}Z" fill="${dk}" opacity="0.5"/>` + grain(x - w / 2, y - h * 0.8, x + w / 2, y, seed + 2, 4, dk, 0.5, false, w * 0.5, 2)
    + (o.clay ? "" : Array.from({ length: 4 }, (_, i) => `<path d="M${f(x - w * 0.36 + i * w * 0.22)},${f(y - h * 0.62)} l${f(w * 0.035)},${f(-h * 0.14)} l${f(w * 0.035)},${f(h * 0.14)}" fill="none" stroke="${dk}" stroke-width="2.2" stroke-linecap="round"/>`).join("")) + `</g>${inkd(body, W2 + 0.4, seed)}`;
  const rim = blob(x, y - h, w / 2, ry, seed + 1, 14, 0.04);
  g += shp(rim, tone(dk, E.ink, 0.15), `<path d="${blob(x, y - h + 2, w * 0.42, ry * 0.7, seed + 2, 12, 0.05)}" fill="${tone(dk, M.floorD, 0.5)}"/>`, W2, seed + 1);
  g += `<path d="M${f(x - w * 0.46)},${f(y - h + 3)} Q${f(x - w * 0.2)},${f(y - h - ry + 1)} ${f(x + w * 0.1)},${f(y - h - ry)}" fill="none" stroke="${tone(fill, E.white, 0.35)}" stroke-width="3" stroke-linecap="round" opacity="0.75"/>`;
  return g;
}
function spoon(x, y, L, ang, seed) {
  const a = ang * rad, ca = Math.cos(a), sa = Math.sin(a), P = (u, v) => [x + ca * u - sa * v, y + sa * u + ca * v];
  const d = smoothPath([P(0, -4), P(L * 0.55, -3), P(L * 0.72, -13), P(L, -12), P(L * 1.04, 0), P(L, 12), P(L * 0.72, 13), P(L * 0.55, 3), P(0, 4)], true, 0.4);
  return shp(d, M.woodL, `<path d="M${f(x)},${f(y)} L${f(x + ca * L)},${f(y + sa * L)}" stroke="${M.woodD}" stroke-width="2" opacity="0.5"/>` + grain(x - 6, y - 14, x + L, y + 14, seed, 2, M.woodD, 0.5, false, 40, 1.6), W3 + 0.4, seed);
}
function shelf(x0, x1, y, seed) {
  const front = box(x0, y, x1, y + 28, seed, 1.4, 90, 0.1), top = box(x0, y - 14, x1, y, seed + 2, 1, 90, 0.1);
  let g = "";
  [x0 + 60, x1 - 70].forEach((bx, k) => { g += shp(smoothPath([[bx - 12, y + 28], [bx + 12, y + 28], [bx + 12, y + 100], [bx - 36, y + 150], [bx - 12, y + 100]], true, 0.12), M.woodD, `<path d="M${f(bx - 4)},${f(y + 30)} L${f(bx - 6)},${f(y + 100)}" stroke="${M.wood}" stroke-width="3" opacity="0.6"/>`, W2, seed + k + 8); });
  g += shp(top, M.woodL, grain(x0, y - 14, x1, y, seed + 4, 3, M.wood, 0.5, false, 120, 2), W2, seed + 2);
  g += shp(front, M.wood, patches([x0, y, x1, y + 28], [M.woodL, M.woodD], seed + 6, 2, 0.3) + grain(x0, y + 3, x1, y + 26, seed + 7, 4, M.woodD, 0.5, false, 150, 2.2), W1, seed);
  return g;
}
// linen cloth with the zigzag, hanging from the shelf edge; (x, y) = top left, w x h
function cloth(x, y, w, h, t, seed) {
  const sw = Math.sin(t * 1.2 + seed) * 2.2, id = DR.uid("cl");
  const d = smoothPath([[x, y], [x + w * 0.5, y + 1], [x + w, y], [x + w + sw, y + h * 0.5], [x + w + sw * 1.6, y + h], [x + w * 0.66, y + h - 3], [x + w * 0.33, y + h + 2], [x + sw * 1.4, y + h], [x + sw * 0.6, y + h * 0.5]], true, 0.14);
  let z = "", zy = y + h * 0.58;
  for (let i = 0; i < 9; i++) z += `${i ? "L" : "M"}${f(x + (i / 8) * w * 1.1 - 4)},${f(zy + (i % 2 ? -h * 0.07 : h * 0.07))}`;
  const ex = patches([x, y, x + w, y + h], [M.linenD, E.white], seed + 3, 3, 0.28) + `<path d="M${f(x + w * 0.65)},${f(y)} Q${f(x + w * 0.8)},${f(y + h * 0.5)} ${f(x + w * 0.7)},${f(y + h)} L${f(x + w * 1.1)},${f(y + h)} L${f(x + w * 1.1)},${f(y)}Z" fill="${M.linenD}" opacity="0.4"/>`
    + `<path d="${z}" fill="none" stroke="${M.herbP}" stroke-width="${f(h * 0.05)}" stroke-linejoin="round" stroke-linecap="round" opacity="0.8"/><path d="${z.replace(/([ML])([\d.-]+),([\d.-]+)/g, (m, a, px, py) => `${a}${px},${(+py + h * 0.17).toFixed(1)}`)}" fill="none" stroke="${M.clay}" stroke-width="${f(h * 0.04)}" stroke-linejoin="round" stroke-linecap="round" opacity="0.85"/>`
    + Array.from({ length: 5 }, (_, i) => `<path d="M${f(x + w * (0.1 + i * 0.2))},${f(y + h * 0.9)} l${f(jt(seed + i, 2))},${f(h * 0.08)}" stroke="${M.linenD}" stroke-width="3" stroke-linecap="round"/>`).join("");
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${M.linen}"/><g clip-path="url(#${id})">${ex}</g>${inkd(d, W2, seed)}`;
}
// the line with wool socks: cord between two nails, sagging, socks pegged on it
function sockLine(x0, y0, x1, y1, t, sw, seed) {
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + 26, cord = `M${f(x0)},${f(y0)} Q${f(mx)},${f(my + 26)} ${f(x1)},${f(y1)}`;
  const at = (u) => [lerp(lerp(x0, mx, u), lerp(mx, x1, u), u), lerp(lerp(y0, my + 26, u), lerp(my + 26, y1, u), u)];
  let g = shp(blob(x0, y0, 7, 7, seed, 7, 0.1), M.ironL, "", W3, seed) + shp(blob(x1, y1, 7, 7, seed + 1, 7, 0.1), M.ironL, "", W3, seed + 1);
  g += `<path d="${cord}" fill="none" stroke="${E.ink}" stroke-width="6" stroke-linecap="round"/><path d="${cord}" fill="none" stroke="${M.linenD}" stroke-width="3" stroke-linecap="round"/>`;
  [[0.22, 1], [0.5, 0.9], [0.78, 1.05]].forEach(([u, sc], k) => {
    const [px, py] = at(u), a = Math.sin(t * 1.3 + k * 1.7) * (1.5 + sw * 6) + jt(seed + k, 1.5), L = 110 * sc, id = DR.uid("sk");
    const d = smoothPath([[-17, 0], [17, 0], [18, L * 0.62], [24, L * 0.78], [30, L * 0.95], [24, L * 1.08], [-4, L * 1.1], [-22, L * 0.98], [-20, L * 0.62]], true, 0.4);
    const col = k === 1 ? tone(M.sock, M.linen, 0.35) : M.sock;
    const ex = patches([-24, 0, 30, L], [tone(M.sock, E.white, 0.25), tone(M.sock, E.ink, 0.3)], seed + k * 9, 2, 0.3) + `<rect x="-24" y="0" width="52" height="${f(L * 0.17)}" fill="${M.linen}"/><path d="M-20,${f(L * 0.085)} l5,-6 l5,12 l5,-12 l5,12 l5,-12 l5,12 l5,-12 l5,12 l5,-12 l5,12" fill="none" stroke="${M.herbP}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><path d="M-20,${f(L * 0.4)} h40 M-20,${f(L * 0.46)} h40" stroke="${M.linen}" stroke-width="4" opacity="0.8"/><path d="M-20,${f(L * 0.58)} q10,4 20,0 t22,2" fill="none" stroke="${M.linenD}" stroke-width="2.4" opacity="0.7"/><path d="M${f(L * 0.0 + 4)},${f(L * 0.2)} L${f(10)},${f(L * 0.95)}" stroke="${M.sock}" stroke-width="12" opacity="0.2"/>`
      + Array.from({ length: 4 }, (_, j) => `<path d="M${f(-18 + jt(seed + k * 31 + j, 16) + 18)},${f(L * (0.2 + 0.7 * hash(seed + k * 7 + j)))} l7,2" stroke="${tone(M.sock, E.white, 0.4)}" stroke-width="2" stroke-linecap="round" opacity="0.7"/>`).join("");
    g += `<g transform="translate(${f(px)},${f(py)}) rotate(${f(a)})"><clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${col}"/><g clip-path="url(#${id})">${ex}</g>${inkd(d, W2, seed + k)}<path d="M-9,-8 L-9,8 L-1,8 L-1,-8Z M2,-8 L2,8 L10,8 L10,-8Z" fill="${M.woodL}" stroke="${E.ink}" stroke-width="2.2"/></g>`;
  });
  return g;
}
// ---------------------------------------------------------------- table, rug, bed corner, floor
function table(x, y, w, seed) {
  let g = "";
  const legs = [[x - w * 0.41, 0.8], [x + w * 0.41, 0.8], [x - w * 0.3, 0.5], [x + w * 0.3, 0.5]];
  // back legs first, darker, shorter
  if (0) [legs[2], legs[3]].forEach(([lx], k) => { g += shp(smoothPath([[lx - 9, y + 20], [lx + 9, y + 20], [lx + 6, y + 280], [lx - 6, y + 280]], true, 0.1), M.woodD, "", W2, seed + k); });
  g += `<path d="${blob(x, y + 345, w * 0.55, 20, seed + 9, 12, 0.08)}" fill="${M.floorD}" opacity="0.7"/>`;
  [legs[0], legs[1]].forEach(([lx], k) => {
    const d = smoothPath([[lx - 14, y + 30], [lx + 14, y + 30], [lx + 9, y + 150], [lx + 11, y + 260], [lx + 7, y + 336], [lx - 7, y + 336], [lx - 11, y + 260], [lx - 9, y + 150]], true, 0.2);
    g += shp(d, M.wood, `<path d="M${f(lx + 2)},${f(y + 30)} L${f(lx + 14)},${f(y + 30)} L${f(lx + 12)},${f(y + 336)} L${f(lx + 4)},${f(y + 336)}Z" fill="${M.woodD}" opacity="0.5"/>` + grain(lx - 10, y + 30, lx + 10, y + 330, seed + 20 + k, 2, M.woodD, 0.5, true, 120, 1.8) + `<path d="M${f(lx - 8)},${f(y + 150)} h16" stroke="${M.woodD}" stroke-width="3" opacity="0.7"/>`, W2, seed + 3 + k);
  });
  const apron = box(x - w * 0.5, y + 4, x + w * 0.5, y + 46, seed + 4, 1.4, 90, 0.1);
  g += shp(apron, M.wood, patches([x - w * 0.5, y + 4, x + w * 0.5, y + 46], [M.woodL, M.woodD], seed + 6, 2, 0.3) + grain(x - w * 0.5, y + 8, x + w * 0.5, y + 42, seed + 7, 2, M.woodD, 0.5, false, 180, 2.2) + `<path d="M${f(x - w * 0.5)},${f(y + 44)} L${f(x + w * 0.5)},${f(y + 44)}" stroke="${M.woodD}" stroke-width="8" opacity="0.4"/>`, W1, seed + 4);
  const top = smoothPath([[x - w * 0.42, y - 46], [x + w * 0.42, y - 46], [x + w * 0.51, y + 6], [x - w * 0.51, y + 6]], true, 0.08);
  g += shp(top, M.woodL, patches([x - w * 0.5, y - 46, x + w * 0.5, y + 6], [M.wood, M.wallL], seed + 11, 2, 0.3) + grain(x - w * 0.5, y - 44, x + w * 0.5, y + 4, seed + 12, 4, M.wood, 0.5, false, 220, 2.2) + `<path d="M${f(x - w * 0.42)},${f(y - 40)} L${f(x + w * 0.42)},${f(y - 40)}" stroke="${M.wallL}" stroke-width="3" opacity="0.5"/>`, W1, seed + 10);
  // two bowls and one spoon
  g += `<path d="${blob(x - w * 0.2, y - 12, 62, 13, seed + 30, 8, 0.06)}" fill="${M.woodD}" opacity="0.5"/><path d="${blob(x + w * 0.16, y - 10, 66, 13, seed + 31, 11, 0.06)}" fill="${M.woodD}" opacity="0.5"/>`;
  g += bowl(x - w * 0.2, y - 12, 108, seed + 32, { clay: true }) + bowl(x + w * 0.16, y - 10, 118, seed + 33);
  g += spoon(x + w * 0.29, y - 8, 82, -8, seed + 34);
  return g;
}
function rug(Q, seed) {
  const P = (u, v) => { const a = [lerp(Q[0][0], Q[1][0], u), lerp(Q[0][1], Q[1][1], u)], b = [lerp(Q[3][0], Q[2][0], u), lerp(Q[3][1], Q[2][1], u)]; return [lerp(a[0], b[0], v), lerp(a[1], b[1], v)]; };
  const quad = (u0, v0, u1, v1) => [P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)];
  const qd = (q, ten = 0.06) => smoothPath(q, true, ten);
  let g = shp(qd(quad(0, 0, 1, 1)), M.rug, patches([Math.min(Q[0][0], Q[3][0]), Q[0][1], Math.max(Q[1][0], Q[2][0]), Q[2][1]], [M.rugPat, M.floorD], seed + 2, 4, 0.14), W1, seed);
  g += shp(qd(quad(0.035, 0.11, 0.965, 0.9)), tone(M.rugPat, M.rug, 0.15), patches([Q[0][0], Q[0][1], Q[1][0], Q[2][1]], [M.clay, M.rugPat], seed + 3, 3, 0.18), W2, seed + 1);
  // zigzag border teeth top and bottom, diamonds in the field
  let z = "", z2 = "";
  const K = 18;
  for (let i = 0; i <= K; i++) { const p = P(0.02 + (i / K) * 0.96, 0.04 + (i % 2) * 0.045), q = P(0.02 + (i / K) * 0.96, 0.91 + (i % 2) * 0.05); z += `${i ? "L" : "M"}${f(p[0])},${f(p[1])}`; z2 += `${i ? "L" : "M"}${f(q[0])},${f(q[1])}`; }
  g += `<path d="${z}" fill="none" stroke="${M.rugPat}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/><path d="${z2}" fill="none" stroke="${M.rugPat}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>`;
  for (let i = 0; i < 5; i++) {
    const cu = 0.12 + i * 0.19, cv = 0.5, du = 0.085, dv = 0.3;
    const dia = (k) => qd([P(cu, cv - dv * k), P(cu + du * k, cv), P(cu, cv + dv * k), P(cu - du * k, cv)], 0.04);
    g += shp(dia(1), M.rug, `<path d="${dia(0.68)}" fill="${M.rugPat}"/><path d="${dia(0.4)}" fill="${M.rug}"/><path d="${dia(0.16)}" fill="${M.rugPat}"/>`, W3, seed + 10 + i);
  }
  for (let i = 0; i < 40; i++) { const p = P(hash(seed + i) * 0.96 + 0.02, hash(seed + i + 50) * 0.9 + 0.05); g += `<path d="M${f(p[0])},${f(p[1])} l${f(10 + 16 * hash(seed + i + 90))},0" stroke="${E.ink}" stroke-width="2" opacity="0.14" stroke-linecap="round"/>`; }
  // fringe on the short ends
  for (let i = 0; i < 20; i++) { const p = P(i / 19, 1), q = P(i / 19, 1.04); g += `<path d="M${f(p[0])},${f(p[1])} L${f(q[0] + jt(seed + i, 2))},${f(q[1] + 3)}" stroke="${M.linenD}" stroke-width="3" stroke-linecap="round"/>`; }
  return g;
}
function bed(x, y, seed, t) {
  let g = "";
  // frame side + corner post, the straw edge, the sheepskin over it with a scalloped wool edge
  g += shp(box(x, y + 80, x + 300, y + 240, seed, 1.6, 90, 0.1), M.wood, patches([x, y + 80, x + 300, y + 240], [M.woodL, M.woodD], seed + 1, 3, 0.3) + grain(x, y + 86, x + 300, y + 236, seed + 2, 4, M.woodD, 0.5, false, 220, 2.4) + `<path d="M${f(x)},${f(y + 160)} L${f(x + 300)},${f(y + 160)}" stroke="${E.ink}" stroke-width="4" opacity="0.8"/>`, W1, seed);
  g += shp(box(x, y + 20, x + 300, y + 86, seed + 3, 1.6, 90, 0.1), M.herbY, patches([x, y + 20, x + 300, y + 86], [M.clay, M.herb], seed + 4, 3, 0.35) + grain(x, y + 24, x + 300, y + 82, seed + 5, 12, M.clayD, 0.5, false, 70, 2), W2, seed + 3);
  let sk = `M${f(x - 20)},${f(y - 50)} `;
  const bumps = 5, bw = 340 / bumps;
  let wool = `M${f(x - 20)},${f(y - 40)} L${f(x + 340)},${f(y - 40)}`;
  for (let i = bumps; i > 0; i--) { const bx = x - 20 + i * bw, h = 22 + 14 * hash(seed + i); wool += ` Q${f(bx - bw * 0.1)},${f(y + 66 + h)} ${f(bx - bw * 0.5)},${f(y + 62 + h * 0.6)} Q${f(bx - bw * 0.9)},${f(y + 64 + h)} ${f(bx - bw)},${f(y + 44)}`; }
  wool += "Z";
  g += shp(wool, M.linen, patches([x, y - 40, x + 340, y + 100], [M.linenD, E.white], seed + 6, 4, 0.3) + Array.from({ length: 6 }, (_, i) => `<path d="M${f(x + 10 + i * 50 + jt(seed + i, 8))},${f(y + 10 + 60 * hash(seed + i + 40))} q6,-10 14,-2 q-4,10 -14,2" fill="none" stroke="${M.linenD}" stroke-width="2.6" stroke-linecap="round" opacity="0.8"/>`).join(""), W2, seed + 6);
  g += shp(box(x - 6, y - 150, x + 46, y + 250, seed + 8, 1.5, 90, 0.1), M.woodL, grain(x - 6, y - 148, x + 46, y + 248, seed + 9, 6, M.woodD, 0.5, true, 160, 2.4) + `<rect x="${f(x + 22)}" y="${f(y - 150)}" width="26" height="400" fill="${M.woodD}" opacity="0.4"/>`, W1, seed + 8);
  g += shp(blob(x + 20, y - 162, 33, 26, seed + 12, 10, 0.06), M.woodL, `<path d="${blob(x + 30, y - 158, 22, 20, seed + 13, 9, 0.1)}" fill="${M.woodD}" opacity="0.4"/>`, W2, seed + 12);
  return g;
}
function floor(V, y0, seed, o = {}) {
  const [vx0, , vx1, vy1] = V, Y1 = Math.max(vy1 + 60, y0 + 100), vp = o.vp ?? 1400, k = (y) => (y + vp) / (y0 + vp), bw = o.bw ?? 112, x0 = Math.floor((vx0 - 400) / bw) * bw, cols = [M.floor, tone(M.floor, M.floorL, 0.3), tone(M.floor, M.floorD, 0.3), M.floor];
  let s = `<rect x="${f(vx0 - 60)}" y="${f(y0)}" width="${f(vx1 - vx0 + 120)}" height="${f(Y1 - y0)}" fill="${M.floor}"/>`, i = 0;
  for (let bx = x0; bx < vx1 + 400; bx += bw, i++) {
    const a0 = 540 + (bx - 540), a1 = 540 + (bx + bw - 540), q = [[a0, y0], [a1, y0], [540 + (bx + bw - 540) * k(Y1), Y1], [540 + (bx - 540) * k(Y1), Y1]];
    if (q[1][0] < vx0 - 80 && q[2][0] < vx0 - 80 || q[0][0] > vx1 + 80 && q[3][0] > vx1 + 80) continue;
    const sd = seed + i * 17, d = smoothPath(q, true, 0.05), fill = cols[Math.floor(hash(sd) * cols.length)];
    const id = DR.uid("fb");
    s += `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${fill}"/><g clip-path="url(#${id})">` + patches([a0, y0, a1, Y1], [M.floorL, M.floorD], sd + 2, 2, 0.22) + grain(a0, y0, a1 + 40, Y1, sd + 4, o.rich ? 9 : 4, M.floorD, 0.45, true, 320, 2.6) + grain(a0, y0, a1 + 40, Y1, sd + 9, o.rich ? 4 : 1, M.floorL, 0.4, true, 240, 2)
      + (o.rich ? knot(lerp(a0, a1, 0.3 + 0.4 * hash(sd + 3)), lerp(y0, Y1, 0.15 + 0.7 * hash(sd + 4)), 17, sd + 5, M.floorD, M.floor) + [0.2, 0.8].map((u, k) => [60, 760].map((dy) => rivet(lerp(a0, a1, u) + k * 3, y0 + dy + 24 * hash(sd + dy + k), 5, sd + dy + k)).join("")).join("") : "");
    for (let j = 0; j < 2; j++) { const yy = y0 + (Y1 - y0) * (0.12 + hash(sd + j * 5) * 0.8); s += `<path d="M${f(a0)},${f(yy)} L${f(a1 + 60)},${f(yy + jt(sd + j, 3))}" stroke="${E.ink}" stroke-width="3" opacity="0.5"/>`; }
    s += `</g><path d="M${f(q[0][0])},${f(q[0][1])} L${f(q[3][0])},${f(q[3][1])}" stroke="${E.ink}" stroke-width="${W2 + 1}" opacity="0.8"/>`;
  }
  return s;
}
// ---------------------------------------------------------------- the night outside (doorway, SPLIT)
export function snowfall(t, o = {}) {
  const { n: N = 70, wind = 0.3, box: B = [-60, -60, 1140, 1980], depth = null, seed = 1 } = o, [x0, y0, x1, y1] = B, w = x1 - x0, h = y1 - y0;
  let s = "";
  for (let i = 0; i < N; i++) {
    const d = depth ?? i % 3, sz = [4.2, 7.5, 13][d] * (0.7 + 0.6 * hash(seed + i * 1.7)), sp = [34, 66, 118][d] * (0.85 + 0.3 * hash(seed + i * 2.9)), dr = wind * [26, 55, 105][d];
    const x = x0 + ((((hash(seed + i * 3.1) * w + t * dr + Math.sin(t * 0.7 + i) * 7 * (d + 1)) % w) + w) % w), y = y0 + ((((hash(seed + i * 5.3 + 1) * h + t * sp) % h) + h) % h), r = sz / 2;
    const fill = d === 0 ? mix(M.snowL, M.sky2, 0.4) : d === 1 ? M.snowL : E.white, a = [0.65, 0.88, 0.96][d];
    s += `<path d="${smoothPath([[x - r, y], [x - r * 0.2, y - r * (0.9 + 0.2 * hash(seed + i)) ], [x + r, y - r * 0.1], [x + r * 0.3, y + r * 1.0]], true, 0.6)}" fill="${fill}" opacity="${a}"/>`;
  }
  return s;
}
// a drift: scalloped top edge made of soft bumps, filled down to yb; a lighter cap runs along the top edge
function drift(x0, x1, yTop, yb, bump, amp, seed, fill, cap, shadow, w = W2) {
  let edge = `M${f(x0)},${f(yTop)}`; const N = Math.ceil((x1 - x0) / bump); let x = x0;
  for (let i = 0; i < N; i++) { const bw = bump * (0.75 + 0.5 * hash(seed + i)), nx = Math.min(x1, x + bw), up = amp * (0.6 + 0.8 * hash(seed + i * 3 + 1)), yy = yTop + amp * 0.6 * Math.sin(i * 0.9 + seed); edge += ` Q${f((x + nx) / 2)},${f(yy - up)} ${f(nx)},${f(yy + jt(seed + i * 7, amp * 0.2))}`; x = nx; }
  const d = `${edge} L${f(x1)},${f(yb)} L${f(x0)},${f(yb)}Z`, id = DR.uid("dr");
  const ex = `<path d="${d}" fill="${cap}"/><path d="${d}" fill="${fill}" transform="translate(0,${f(10 + amp * 0.5)})"/>` + patches([x0, yTop + 30, x1, yb], [shadow, cap], seed + 2, 4, 0.3) + dabs([x0, yTop + 30, x1, yb], Math.round((x1 - x0) / 120), seed + 4, [cap], 24, 3, 0.5) + dabs([x0, yTop + 40, x1, yb], Math.round((x1 - x0) / 150), seed + 6, [shadow], 30, 3.4, 0.45);
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${fill}"/><g clip-path="url(#${id})">${ex}</g>${inkd(edge, w, seed, mix(E.ink, M.snowD, 0.4))}`;
}
function twigs(x, y, h, seed) {
  let g = "", d = "";
  const rec = (px, py, ang, L, dep, sd) => { const nx = px + Math.sin(ang) * L, ny = py - Math.cos(ang) * L; d += `M${f(px)},${f(py)} L${f(nx)},${f(ny)}`; if (dep > 0) { rec(nx, ny, ang - 0.5 - 0.3 * hash(sd), L * 0.68, dep - 1, sd * 1.7 + 1); rec(nx, ny, ang + 0.45 + 0.3 * hash(sd + 3), L * 0.7, dep - 1, sd * 1.3 + 2); } };
  rec(x, y, jt(seed, 0.12), h * 0.4, 3, seed + 1);
  g += `<path d="${d}" fill="none" stroke="${tone(M.birch, E.ink, 0.5)}" stroke-width="3.4" stroke-linecap="round"/>`;
  return g;
}
function church(x, yb, w, h, lit, seed) {
  const s = w / 100, tar = M.tar, trim = M.trim, snowc = M.snowL;
  let g = "";
  const nave = smoothPath([[x - 46 * s, yb], [x - 46 * s, yb - h * 0.3], [x - 14 * s, yb - h * 0.3], [x - 14 * s, yb - h * 0.12], [x + 44 * s, yb - h * 0.12], [x + 44 * s, yb]], true, 0.06);
  g += shp(nave, tar, patches([x - 46 * s, yb - h * 0.3, x + 44 * s, yb], [M.tarL, E.ink], seed + 1, 3, 0.3), W2, seed);
  // tall tower and spire, steep roof over the nave
  const tower = smoothPath([[x - 46 * s, yb - h * 0.28], [x - 36 * s, yb - h * 0.62], [x - 30 * s, yb - h * 0.62], [x - 28 * s, yb - h * 0.82], [x - 30 * s, yb - h * 0.92], [x - 30 * s, yb - h * 0.98], [x - 24 * s, yb - h * 0.98], [x - 22 * s, yb - h * 0.62], [x - 14 * s, yb - h * 0.3]], true, 0);
  g += shp(smoothPath([[x - 47 * s, yb - h * 0.3], [x - 40 * s, yb - h * 0.66], [x - 22 * s, yb - h * 0.66], [x - 13 * s, yb - h * 0.3]], true, 0.04), tar, `<rect x="${f(x - 40 * s)}" y="${f(yb - h * 0.66)}" width="${f(8 * s)}" height="${f(h * 0.36)}" fill="${M.tarL}" opacity="0.5"/>`, W2, seed + 2);
  g += shp(smoothPath([[x - 42 * s, yb - h * 0.66], [x - 31 * s, yb - h * 1.0], [x - 20 * s, yb - h * 0.66]], true, 0.02), tarL(), `<path d="M${f(x - 42 * s)},${f(yb - h * 0.66)} L${f(x - 31 * s)},${f(yb - h * 1.0)} L${f(x - 35 * s)},${f(yb - h * 0.66)}Z" fill="${snowc}" opacity="0.75"/>`, W2, seed + 3);
  g += `<path d="M${f(x - 31 * s)},${f(yb - h * 1.0)} L${f(x - 31 * s)},${f(yb - h * 1.1)} M${f(x - 36 * s)},${f(yb - h * 1.06)} L${f(x - 26 * s)},${f(yb - h * 1.06)}" stroke="${E.ink}" stroke-width="${f(Math.max(3, 3 * s))}" stroke-linecap="round"/>`;
  g += shp(smoothPath([[x - 15 * s, yb - h * 0.3], [x + 10 * s, yb - h * 0.48], [x + 46 * s, yb - h * 0.14], [x + 44 * s, yb - h * 0.1], [x + 6 * s, yb - h * 0.28], [x - 14 * s, yb - h * 0.12]], true, 0), tar, `<path d="M${f(x - 15 * s)},${f(yb - h * 0.3)} L${f(x + 10 * s)},${f(yb - h * 0.48)} L${f(x + 46 * s)},${f(yb - h * 0.14)} L${f(x + 46 * s)},${f(yb - h * 0.2)} L${f(x + 10 * s)},${f(yb - h * 0.54)} L${f(x - 15 * s)},${f(yb - h * 0.36)}Z" fill="${snowc}" opacity="0.85"/>`, W2, seed + 4);
  g += `<path d="M${f(x - 36 * s)},${f(yb - h * 0.58)} q5,-6 10,0 v${f(h * 0.1)} h-10z" fill="${M.win}" opacity="${f(0.4 + 0.5 * lit)}" stroke="${E.ink}" stroke-width="2"/>`;
  g += `<path d="M${f(x + 6 * s)},${f(yb - h * 0.2)} q5,-7 10,0 v${f(h * 0.12)} h-10z M${f(x + 26 * s)},${f(yb - h * 0.19)} q5,-7 10,0 v${f(h * 0.1)} h-10z" fill="${M.win}" opacity="${f(0.45 + 0.5 * lit)}" stroke="${E.ink}" stroke-width="2"/>`;
  return g;
  function tarL() { return mix(tar, M.tarL, 0.5); }
}
function moon(x, y, r, seed) {
  let g = `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 1.55)}" fill="${M.halo}" opacity="0.16"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 1.28)}" fill="${M.halo}" opacity="0.2"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${M.moon}"/>`;
  const id = DR.uid("mn");
  g += `<clipPath id="${id}"><circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}"/></clipPath><g clip-path="url(#${id})">`;
  for (let i = 0; i < 9; i++) g += `<path d="${blob(x + jt(seed + i * 3, r * 0.72), y + jt(seed + i * 3 + 1, r * 0.72), r * (0.1 + 0.1 * hash(seed + i)), r * (0.07 + 0.07 * hash(seed + i + 9)), seed + i, 9, 0.22)}" fill="${M.moonD}" opacity="${f(0.55 + 0.3 * hash(seed + i + 4))}"/>`;
  g += `<path d="M${f(x + r * 0.5)},${f(y - r)} A${f(r)},${f(r)} 0 0 1 ${f(x + r * 0.5)},${f(y + r)} A${f(r * 1.3)},${f(r * 1.3)} 0 0 0 ${f(x + r * 0.5)},${f(y - r)}Z" fill="${M.moonD}" opacity="0.35"/></g>`;
  return g;
}
// night picture in a box: sky steps, clouds, moon, far snow, church. o = { moon: [x, y, r], church: [x, yb, w, h], horizon }
function night(x0, y0, x1, y1, o, seed) {
  const hz = o.horizon ?? y0 + (y1 - y0) * 0.55, w = x1 - x0;
  let g = `<rect x="${f(x0)}" y="${f(y0)}" width="${f(w)}" height="${f(y1 - y0)}" fill="${M.sky}"/>`;
  [[0.18, M.sky2, 0.5], [0.36, tone(M.sky2, M.skyLow, 0.4), 0.5], [0.52, M.skyLow, 0.55]].forEach(([u, c, a], k) => { const yy = lerp(y0, hz, u + 0.2); g += `<path d="${smoothPath([[x0 - 20, yy - 80], [x0 + w * 0.3, yy - 100 + jt(seed + k, 30)], [x0 + w * 0.7, yy - 70 + jt(seed + k + 4, 30)], [x1 + 20, yy - 90], [x1 + 20, hz + 80], [x0 - 20, hz + 80]], true, 0.3)}" fill="${c}" opacity="${a}"/>`; });
  for (let i = 0; i < (o.lite ? 1 : 5); i++) { const cx = x0 + w * (0.1 + 0.2 * i + jt(seed + i, 0.05)), cy = lerp(y0, hz, 0.15 + 0.6 * hash(seed + i + 5)), L = 120 + 120 * hash(seed + i + 9); g += `<path d="M${f(cx - L / 2)},${f(cy)} Q${f(cx)},${f(cy - 14)} ${f(cx + L / 2)},${f(cy - 3)} Q${f(cx)},${f(cy + 9)} ${f(cx - L / 2)},${f(cy)}Z" fill="${M.cloud}" opacity="0.7"/>`; }
  if (o.moon) g += moon(o.moon[0], o.moon[1], o.moon[2], seed + 40);
  // far hills / snow
  if (!o.lite) g += drift(x0 - 20, x1 + 20, hz - 20, y1 + 20, 130, 26, seed + 60, M.mtnSnow, mix(M.mtnSnow, M.snowL, 0.3), M.mtn);
  if (o.church) g += church(...o.church, 1, seed + 70);
  if (!o.lite) g += drift(x0 - 20, x1 + 20, hz + (y1 - hz) * 0.26, y1 + 20, 110, 24, seed + 80, M.snowS, M.snow, M.snowD);
  g += drift(x0 - 20, x1 + 20, hz + (y1 - hz) * 0.58, y1 + 20, 150, 30, seed + 90, M.snow, M.snowL, M.snowS);
  g += drift(x0 - 20, x1 + 20, hz + (y1 - hz) * 0.86, y1 + 20, 190, 30, seed + 100, M.snowL, E.white, M.snow);
  return g;
}
// ---------------------------------------------------------------- the door: slab (rest position), bolt, frame
const DOOR = { x0: 540, x1: 1000, y0: 380, y1: 1620, F: [0, 0.204, 0.43, 0.674, 0.848, 1] };
const gapEff = (st) => clamp(st.gapLight + (1 - st.lamp) * 0.8, 0, 1);
const coldCol = (g) => mix(M.ice, mix(M.iceL, E.moonRim, 0.5), g);
function slab(V, st, t, seed) {
  const { x0, x1, y0, y1, F } = DOOR, w = x1 - x0; let g = "";
  for (let i = 0; i < 5; i++) {
    const a = x0 + F[i] * w, b = x0 + F[i + 1] * w;
    if (b < V[0] - 40 || a > V[2] + 40) continue;
    const sd = seed + i * 31, d = box(a + 1.5, y0, b - 1.5, y1, sd, 2.6, 110, 0.08), fill = [M.wood, tone(M.wood, M.woodL, 0.3), tone(M.wood, M.woodD, 0.25), M.wood, tone(M.wood, M.woodL, 0.18)][i], id = DR.uid("pk");
    let ex = patches([a, y0, b, y1], [M.woodL, M.woodD, M.wallD], sd + 2, 3, 0.26) + grain(a, y0, b, y1, sd + 4, 6, M.woodD, 0.5, true, 380, 2.8) + grain(a, y0, b, y1, sd + 8, 2, M.woodL, 0.42, true, 300, 2.2);
    ex += `<rect x="${f(a)}" y="${f(y0)}" width="10" height="${f(y1 - y0)}" fill="${M.woodL}" opacity="0.4"/><rect x="${f(b - 14)}" y="${f(y0)}" width="14" height="${f(y1 - y0)}" fill="${M.woodD}" opacity="0.5"/>`;
    ex += knot(lerp(a, b, 0.3 + 0.4 * hash(sd)), lerp(y0, y1, 0.2 + 0.55 * hash(sd + 1)), 13, sd + 3);
    let cr = "", cx = lerp(a, b, 0.3 + 0.4 * hash(sd + 9)), cy = lerp(y0, y1, 0.3 + 0.3 * hash(sd + 10));
    for (let j = 0; j < 6; j++) { cr += `${j ? "L" : "M"}${f(cx)},${f(cy)} `; cx += jt(sd + j * 3, 7); cy += 24 + 16 * hash(sd + j); }
    ex += `<path d="${cr}" fill="none" stroke="${E.ink}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" opacity="0.7"/>`;
    g += `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${fill}"/><g clip-path="url(#${id})">${ex}</g>${inkd(d, W1, sd)}`;
  }
  // iron bands + hinge straps
  [y0 + 150, y1 - 230].forEach((by, k) => {
    const bh = 44, sd = seed + 700 + k * 9, d = box(x0 - 3, by, x1 + 3, by + bh, sd, 1.6, 100, 0.06);
    g += shp(d, M.iron, `<rect x="${f(x0)}" y="${f(by)}" width="${f(w)}" height="6" fill="${M.ironL}" opacity="0.55"/><rect x="${f(x0)}" y="${f(by + bh - 9)}" width="${f(w)}" height="9" fill="${E.ink}" opacity="0.3"/>` + dabs([x0, by + 6, x1, by + bh - 8], 4, sd + 2, [M.ironL], 26, 2, 0.45), W1, sd);
    const strap = smoothPath([[x1 + 3, by - 16], [x1 - 170, by - 8], [x1 - 238, by + bh * 0.5], [x1 - 170, by + bh + 8], [x1 + 3, by + bh + 16]], true, 0.1);
    g += shp(strap, M.iron, `<rect x="${f(x1 - 240)}" y="${f(by - 14)}" width="250" height="7" fill="${M.ironL}" opacity="0.5"/>`, W1, sd + 5);
    for (let i = 0; i < 5; i++) { const a = x0 + F[i] * w, b = x0 + F[i + 1] * w; if (b > V[0] - 20 && a < V[2] + 20) { g += rivet((a + b) / 2, by + bh / 2, 7, sd + i) + (i === 0 || i === 4 ? rivet(i === 0 ? a + 18 : b - 18, by + bh / 2, 6, sd + 20 + i) : ""); } }
    g += rivet(x1 - 222, by + bh / 2, 7, sd + 30);
  });
  // a few nail heads in rows on the planks (the key's iron nail heads)
  for (let i = 0; i < 5; i++) { const a = x0 + F[i] * w, b = x0 + F[i + 1] * w; [y0 + 40, y1 - 40].forEach((ny, k) => { g += rivet(a + 20 + (k % 2) * 6, ny, 5, seed + 900 + i * 3 + k) + rivet(b - 20, ny + 3, 5, seed + 950 + i * 3 + k); }); }
  // the ragged gap between planks 3 and 4: cold light
  const gx = x0 + F[3] * w, gy0 = 655, gy1 = 985, ge = gapEff(st), L = [], R = [];
  for (let j = 0; j <= 11; j++) { const u = j / 11, hw = (5.5 + 6 * hash(seed + j * 3)) * Math.pow(Math.min(1, 3.2 * u + 0.12, 3.2 * (1 - u) + 0.12), 0.7); L.push([gx - hw + jt(seed + j * 5, 7), lerp(gy0, gy1, u) + jt(seed + j * 7, 7)]); R.push([gx + hw + jt(seed + j * 5 + 1, 7), lerp(gy0, gy1, u) + jt(seed + j * 7 + 2, 7)]); }
  const gd = smoothPath([...L, ...R.reverse()], true, 0);
  R.reverse();
  g += `<path d="${gd}" fill="${E.ink}" opacity="0.9"/>`;
  const inner = (k) => smoothPath([...L.map((p, i) => [lerp(p[0], gx, 1 - k), p[1]]), ...R.slice().reverse().map((p) => [lerp(p[0], gx, 1 - k), p[1]])], true, 0);
  g += `<path d="${inner(0.7)}" fill="${coldCol(ge)}"/><path d="${inner(0.3)}" fill="${mix(coldCol(ge), E.white, 0.55 + 0.3 * ge)}"/>`;
  g += inkd(gd, W1, seed + 77);
  for (let j = 1; j < 11; j += 2) { const [lx, ly] = L[j], [rx, ry] = R[j], sd2 = seed + 300 + j; g += `<path d="M${f(lx)},${f(ly - 8)} l${f(8 + 5 * hash(sd2))},${f(8 + 3 * hash(sd2 + 1))} l${f(-8)},${f(10)}Z" fill="${M.wood}" stroke="${E.ink}" stroke-width="2" stroke-linejoin="round"/>` + `<path d="M${f(rx)},${f(ry - 6)} l${f(-8 - 5 * hash(sd2 + 2))},${f(9)} l${f(8)},${f(10)}Z" fill="${M.woodD}" stroke="${E.ink}" stroke-width="2" stroke-linejoin="round"/>`; }
  return g;
}
function boltParts(st, t, seed) {
  const sh = (1 - st.bolt) * 130 + st.tremble * Math.sin(t * 83) * 2.4 + 5 * (st.knock ?? 0), x0 = 530 + sh, x1 = 870 + sh, by = 1080 - 15 * (st.knock ?? 0), th = 27, sd = seed;
  let bar = "", cl = "";
  // shadow on the door
  bar += `<path d="${box(x0 + 4, by - th + 12, x1 + 4, by + th + 14, sd, 2, 100, 0.1)}" fill="${E.ink}" opacity="0.35"/>`;
  const d = smoothPath([[x0, by - th * 0.8], [x0 + 12, by - th], [x1 - 12, by - th], [x1, by - th * 0.8], [x1 + 3, by], [x1, by + th * 0.8], [x1 - 12, by + th], [x0 + 12, by + th], [x0, by + th * 0.8], [x0 - 3, by]], true, 0.18);
  bar += shp(d, M.woodL, `<rect x="${f(x0)}" y="${f(by - th)}" width="${f(x1 - x0)}" height="10" fill="${E.white}" opacity="0.18"/><rect x="${f(x0)}" y="${f(by + th * 0.3)}" width="${f(x1 - x0)}" height="${f(th)}" fill="${M.woodD}" opacity="0.5"/>` + patches([x0, by - th, x1, by + th], [M.wallL, M.wood], sd + 2, 3, 0.3) + grain(x0 + 6, by - th + 4, x1 - 6, by + th - 4, sd + 4, 8, M.woodD, 0.6, false, 150, 2.4), W1 + 0.6, sd);
  // end grain on the left tip
  bar += `<path d="${blob(x0 + 2, by, 6, th * 0.8, sd + 6, 9, 0.1)}" fill="${M.woodD}" stroke="${E.ink}" stroke-width="2.4"/>`;
  // knob (turned wooden handle)
  const kx = x0 + 78, kd = smoothPath([[kx - 9, by - th + 2], [kx + 9, by - th + 2], [kx + 11, by - th - 18], [kx + 20, by - th - 32], [kx + 12, by - th - 50], [kx - 12, by - th - 50], [kx - 20, by - th - 32], [kx - 11, by - th - 18]], true, 0.4);
  bar += shp(kd, M.woodL, `<rect x="${f(kx + 3)}" y="${f(by - th - 52)}" width="20" height="56" fill="${M.woodD}" opacity="0.5"/><path d="M${f(kx - 12)},${f(by - th - 40)} q-2,10 3,18" stroke="${E.white}" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.4"/><path d="M${f(kx - 16)},${f(by - th - 20)} q16,5 32,0" stroke="${M.woodD}" stroke-width="3" fill="none" opacity="0.7"/>`, W1, sd + 9);
  // two iron cleats fixed to the door, over the bar
  [700, 820].forEach((cx, k) => {
    const cd = smoothPath([[cx - 22, by - th - 28], [cx + 22, by - th - 28], [cx + 22, by + th + 28], [cx - 22, by + th + 28]], true, 0.08), top = smoothPath([[cx - 22, by - th - 28], [cx + 22, by - th - 28], [cx + 22, by - th + 4], [cx - 22, by - th + 4]], true, 0.06);
    cl += shp(cd, M.iron, `<rect x="${f(cx - 22)}" y="${f(by - th - 28)}" width="44" height="7" fill="${M.ironL}" opacity="0.5"/><rect x="${f(cx + 6)}" y="${f(by - th - 28)}" width="16" height="${f(2 * th + 56)}" fill="${E.ink}" opacity="0.25"/>`, W1, sd + 30 + k) + rivet(cx, by - th - 14, 6, sd + 40 + k) + rivet(cx, by + th + 14, 6, sd + 50 + k);
  });
  return { bar, cl, knob: [kx, by - th - 25], x0, x1 };
}
function keeper(seed) {
  const x = 494, y0 = 1018, y1 = 1142, d = box(x, y0, x + 70, y1, seed, 1.6, 70, 0.1);
  return shp(d, M.wood, grain(x, y0, x + 70, y1, seed + 2, 4, M.woodD, 0.5, true, 100, 2) + `<rect x="${f(x + 40)}" y="${f(y0)}" width="30" height="${y1 - y0}" fill="${M.woodD}" opacity="0.4"/>`, W1, seed)
    + shp(box(x + 16, 1046, x + 74, 1114, seed + 3, 1.4, 70, 0.06), M.iron, `<rect x="${f(x + 18)}" y="1046" width="56" height="6" fill="${M.ironL}" opacity="0.5"/><path d="${box(x + 40, 1066, x + 74, 1094, seed + 4, 1, 60, 0.06)}" fill="${E.ink}"/>`, W1, seed + 3) + rivet(x + 30, 1058, 5, seed + 5) + rivet(x + 30, 1102, 5, seed + 6);
}
function frame(V, seed) {
  const { x0, x1, y0, y1 } = DOOR;
  let g = beam([[x0 - 50, y0 - 54], [x1 + 52, y0 - 54], [x1 + 52, y0 + 4], [x0 - 50, y0 + 4]], seed, { n: 4, len: 240 });
  g += beam([[x0 - 48, y0 - 50], [x0, y0 - 50], [x0, y1 + 20], [x0 - 48, y1 + 20]], seed + 5, { vert: true, n: 7, len: 320 });
  g += beam([[x1, y0 - 50], [x1 + 50, y0 - 50], [x1 + 50, y1 + 20], [x1, y1 + 20]], seed + 9, { vert: true, n: 7, len: 320 });
  return g;
}
// ---------------------------------------------------------------- light and shade
function shade(V, cx, cy, R, lev, seed, col = M.earthD) {
  const A = clamp(0.42 + (1 - lev) * 0.5, 0.3, 0.92), N = 8; let s = "";
  for (let k = 0; k < N; k++) { const r = R * (0.4 + 0.27 * k); s += `<path fill-rule="evenodd" d="M${f(V[0] - 100)},${f(V[1] - 100)} H${f(V[2] + 100)} V${f(V[3] + 100)} H${f(V[0] - 100)}Z ${blob(cx, cy, r, r * 0.92, seed + k, 16, 0.05)}" fill="${col}" style="mix-blend-mode:multiply" opacity="${f(A / N * 1.15)}"/>`; }
  return s;
}
const COLD = () => mix(M.iceL, E.moonRim, 0.5);
function motes(cx, cy, R, t, lev, seed) {
  let s = "";
  for (let i = 0; i < 16; i++) {
    const an = hash(seed + i * 3) * 6.283, rr = R * (0.15 + 0.7 * hash(seed + i * 3 + 1)), x = cx + Math.cos(an) * rr + Math.sin(t * 0.35 + i) * 14, y = cy + Math.sin(an) * rr * 0.8 - ((t * (4 + 5 * hash(seed + i)) + hash(seed + i + 7) * 90) % 90) + 30, r = 1.4 + 2 * hash(seed + i + 5);
    s += `<path d="${smoothPath([[x - r, y], [x, y - r], [x + r, y], [x, y + r]], true, 0.5)}" fill="${E.flameCore}" opacity="${f(0.55 * Math.min(1, lev) * (0.6 + 0.4 * Math.sin(t * 1.3 + i)))}"/>`;
  }
  return s;
}
// ---------------------------------------------------------------- the world (= the ROOM view in px)
function world(V, t, st, o = {}) {
  const seed = 7, lev = st.lamp, tr = st.tremble, wd = st.wind, fY = o.floorY ?? 1640, sy = tr * (Math.sin(t * 47 + 2) * 1.2), sx = tr * (Math.sin(t * 61) * 2.4 + Math.sin(t * 37 + 1) * 1.6);
  let back = `<rect x="${f(V[0] - 100)}" y="${f(V[1] - 100)}" width="${f(V[2] - V[0] + 200)}" height="${f(fY - V[1] + 100)}" fill="${M.wall}"/>`;
  // roof underside + wall
  back += boards(V, -330, 262, 74, seed + 1, { cols: [M.wallD, tone(M.wallD, M.wall, 0.4), M.wallD], lite: 1 }) + rafters(V, seed + 2);
  back += boards(V, 262, fY, 72, seed);
  // tie beam, herbs, lamp
  back += beam([[-500, 262], [1600, 262], [1600, 324], [-500, 324]], seed + 5, { n: 12, len: 300 });
  const HB = [[330, "olive", 190], [398, "ochre", 205], [478, "violet", 176], [560, "olive", 186], [690, "violet", 172], [790, "ochre", 198], [905, "olive", 182], [1030, "violet", 170], [1150, "ochre", 190]];
  const sw = (i) => Math.sin(t * 1.05 + i * 1.9) * (0.9 + wd * 1.8 + tr * 5);
  const lampSw = Math.sin(t * 1.4) * (0.5 + wd * 0.8) + tr * 3 * Math.sin(t * 9.3);
  const lampL = o.split ? [200] : [200];
  back += `<path d="${blob(200, 562, 110, 108, 3, 16, 0.04)}" fill="${E.halo}" opacity="${f(0.34 * Math.min(1.1, lev))}"/><path d="${blob(200, 562, 80, 78, 5, 16, 0.04)}" fill="${E.flame}" opacity="${f(0.3 * Math.min(1.1, lev))}"/>`;
  let herbs = "";
  HB.forEach(([x, k, L], i) => { if (x > V[0] - 80 && x < V[2] + 80) herbs += herb(x, 362, L, k, seed + i * 7, t, sw(i)); });
  back += brassLamp(200, 324, t, lev, lampSw);
  // shelf with jug, horse, bowl, cloth; lavender on a nail
  back += cloth(14, 1040, 160, 168, t, seed + 40) + shelf(-300, 330, 1010, seed + 50);
  back += jug(110, 998, 176, seed + 51) + PR.horseToy(196, 998, 96, { seed: 4 }) + bowl(268, 998, 92, seed + 52);
  back += shp(blob(62, 650, 7, 7, 3, 7, 0.1), M.ironL, "", W3, 3) + herb(62, 690, 132, "violet", seed + 90, t, sw(9) * 0.6);
  if (!o.split) {
    back += sockLine(215, 762, 492, 722, t, wd + tr, seed + 60) + PR.pegHat(452, 650, 74);
  }
  // door frame, doorway, slab
  if (!o.split) {
    const D = DOOR, ang = st.door * 70 * rad, ca = Math.cos(ang), sa = Math.sin(ang);
    const hinge = (inner) => `<g transform="translate(${f(sx)},${f(sy)}) translate(${D.x1},0) scale(${f(ca)},1) translate(${-D.x1},0)">${inner}</g>`;
    back += `<rect x="${D.x0}" y="${D.y0}" width="${D.x1 - D.x0}" height="${fY - D.y0}" fill="${E.ink}"/>`;
    if (st.door > 0.003) {
      const id = DR.uid("dw");
      back += `<clipPath id="${id}"><rect x="${D.x0}" y="${D.y0}" width="${D.x1 - D.x0}" height="${fY - D.y0}"/></clipPath><g clip-path="url(#${id})">${night(D.x0, D.y0, D.x1, fY, { horizon: 1180, moon: [690, 640, 58], church: [628, 1440, 170, 250], lite: 1 }, seed + 200)}${snowfall(t, { n: 34, wind: wd, box: [D.x0, D.y0, D.x1, fY], seed: 5 })}</g>`;
    }
    back += frame(V, seed + 20);
    back += hinge(slab(V, st, t, seed + 30));
    if (st.door > 0.02) back += `<path d="${smoothPath([[D.x1 - (D.x1 - D.x0) * ca - 26 * sa, D.y0 + 6], [D.x1 - (D.x1 - D.x0) * ca, D.y0 - 2], [D.x1 - (D.x1 - D.x0) * ca, fY - 22], [D.x1 - (D.x1 - D.x0) * ca - 26 * sa, fY - 14]], true, 0.05)}" fill="${M.woodL}" stroke="${E.ink}" stroke-width="${W1}" stroke-linejoin="round"/>`;
    // skirting left and right, the dark gap under the door
    const skL = V[0] < 492 ? shp(box(V[0] - 60, fY - 46, 492, fY, seed + 70, 1.4, 90, 0.08), M.woodD, grain(V[0] - 60, fY - 44, 492, fY - 2, seed + 71, 6, M.wood, 0.5, false, 160, 2.2), W2, seed + 70) : "", skR = shp(box(1050, fY - 46, V[2] + 60, fY, seed + 72, 1.4, 90, 0.08), M.woodD, grain(1050, fY - 44, V[2] + 60, fY - 2, seed + 73, 6, M.wood, 0.5, false, 160, 2.2), W2, seed + 72);
    back += skL + skR;
    back += `<rect x="${D.x0 - 4}" y="${D.y1}" width="${D.x1 - D.x0 + 8}" height="${fY - D.y1 + 2}" fill="${mix(E.ink, M.floorD, 0.4)}"/>`;
  } else {
    back += shp(box(V[0] - 60, fY - 46, V[2] + 60, fY, seed + 70, 1.4, 90, 0.08), M.woodD, grain(V[0] - 60, fY - 44, V[2] + 60, fY - 2, seed + 71, 8, M.wood, 0.5, false, 160, 2.2), W2, seed + 70);
  }
  back += herbs;
  // table, floor, rug, bed
  if (!o.split) back += table(150, 1330, 340, seed + 80);
  if (!o.noFloor) {
    back += floor(V, fY, seed + 90);
    if (V[3] > 1700) back += rug([[-60, 1766], [740, 1766], [810, 1966], [-140, 1966]], seed + 100);
    if (!o.split && V[2] > 1050) back += bed(1070, 1450, seed + 110, t);
  }
  // wet stain at the door foot
  if (!o.split && st.water > 0.01) { const w = st.water; back += `<path d="${blob(770, fY + 70, 150 + 330 * w, 36 + 90 * w, 91, 14, 0.12)}" fill="${M.floorD}" opacity="${f(0.62 * Math.min(1, w * 2))}"/><path d="${blob(770, fY + 74, 110 + 250 * w, 24 + 60 * w, 92, 14, 0.12)}" fill="${M.waterL}" opacity="${f(0.22 * w)}"/>`; }
  // multiply shade: violet corners around the lamp
  const R = (o.R ?? 560) * (0.5 + 0.5 * Math.min(1.1, lev)) * (0.45 + 0.55 * Math.min(1, lev + 0.2));
  back += shade(V, 200, 562, R, lev, seed + 120);
  // mid: the bolt and its keeper
  let mid = "";
  const bp = boltParts(st, t, seed + 140);
  if (!o.split) {
    const D = DOOR, ang = st.door * 70 * rad, ca = Math.cos(ang);
    mid += `<g transform="translate(${f(sx)},${f(sy)}) translate(${D.x1},0) scale(${f(ca)},1) translate(${-D.x1},0)">${bp.bar}${bp.cl}</g>` + keeper(seed + 150);
  }
  // over: lamp pool, motes, cold line + gap spill
  let over = PR.lampLight(200, 562, 640 * (o.R ? o.R / 560 : 1), lev, t) + `<g style="mix-blend-mode:screen">${motes(200, 600, 330 * Math.min(1, lev + 0.2), t, lev, 11)}</g>`;
  if (!o.split) {
    const D = DOOR, ge = gapEff(st), cc = COLD(), ca = Math.cos(st.door * 70 * rad), gx = D.x1 - (D.x1 - D.x0) * ca * (1 - 0.674) + sx;
    over += `<g style="mix-blend-mode:screen">` + lightBlobs(gx, 820, [100, 66, 38, 16], cc, [0.025 * ge, 0.04 * ge, 0.06 * ge, 0.1 * ge], 61, 3.6)
      + `<rect x="${D.x0 + 2}" y="${D.y1 + 2}" width="${D.x1 - D.x0 - 4}" height="7" fill="${cc}" opacity="${f(0.3 + 0.6 * ge)}"/><rect x="${D.x0 + 20}" y="${D.y1 + 4}" width="${D.x1 - D.x0 - 40}" height="3" fill="${E.white}" opacity="${f(0.25 + 0.5 * ge)}"/>`
      + `<path d="M${D.x0 + 10},${fY} L${D.x1 - 10},${fY} L${D.x1 + 190},${fY + 300} L${D.x0 - 190},${fY + 300}Z" fill="${cc}" opacity="${f(0.03 + 0.1 * ge + 0.1 * st.door)}"/><path d="M${D.x0 + 60},${fY} L${D.x1 - 60},${fY} L${D.x1 + 90},${fY + 200} L${D.x0 - 90},${fY + 200}Z" fill="${cc}" opacity="${f(0.03 + 0.08 * ge + 0.08 * st.door)}"/>`
      + (st.water > 0.01 ? `<path d="M${D.x0 + 120},${fY + 50} q${f(100)},${f(-18)} ${f(190)},0 M${D.x0 + 260},${fY + 90} q${f(120)},${f(-14)} ${f(200)},0" fill="none" stroke="${M.waterL}" stroke-width="3" stroke-linecap="round" opacity="${f(0.5 * st.water)}"/>` : "") + `</g>`;
  }
  const kx = bp.knob[0], ky = bp.knob[1], ang = st.door * 70 * rad, ca2 = Math.cos(ang);
  const wx = (x) => DOOR.x1 - (DOOR.x1 - x) * ca2 + sx;
  return { back, mid, over, an: { knob: [wx(kx), ky + sy], bar: [wx((bp.x0 + bp.x1) / 2), 1080 + sy, (bp.x1 - bp.x0) * ca2], gap: [wx(850), 820 + sy], lamp: [200, 562], peg: [452, 650], horse: [196, 998], table: [150, 1330] } };
}
// ---------------------------------------------------------------- views
const CAMS = { ROOM: { s: 1, tx: 0, ty: 0, mx: 1 }, BOLT: { s: 1.21, tx: -65, ty: 23, mx: 1 }, EARS: { s: 1.7, tx: 1178, ty: -940, mx: -1 }, WATER: { s: 2, tx: -1000, ty: -2460, mx: 1 }, SPLIT: { s: 1, tx: -80, ty: 0, mx: 1 } };
const DEF = { ROOM: { lamp: 1, gapLight: 0.45 }, BOLT: { lamp: 1, gapLight: 0.55 }, EARS: { lamp: 0.42, gapLight: 0.8 }, WATER: { lamp: 0.9, gapLight: 0.6 }, SPLIT: { lamp: 1, gapLight: 0.45 } };
const scr = (c, p) => ({ x: f(c.tx + c.mx * c.s * p[0]), y: f(c.ty + c.s * p[1]) });
const vis = (c) => { const xa = (-60 - c.tx) / (c.mx * c.s), xb = (1140 - c.tx) / (c.mx * c.s); return [Math.min(xa, xb), (-60 - c.ty) / c.s, Math.max(xa, xb), (1980 - c.ty) / c.s]; };
const camG = (c, inner, extra = "") => `<g transform="translate(${c.tx},${c.ty}) scale(${c.mx * c.s},${c.s})"${extra}>${inner}</g>`;
const mergeAt = (view, mine) => ({ ...DP.VIEWS[view].at, ...mine });

function simpleView(view, t, st) {
  const c = CAMS[view], V = vis(c), w = world(V, t, st, {});
  const kn = scr(c, w.an.knob), bar = scr(c, w.an.bar), gap = scr(c, w.an.gap), lamp = scr(c, w.an.lamp), pegp = scr(c, w.an.peg), horse = scr(c, w.an.horse), tab = scr(c, w.an.table);
  const D = DOOR, x0s = scr(c, [D.x0, 0]).x, x1s = scr(c, [D.x1, 0]).x;
  const at = mergeAt(view, { knob: kn, bolt: { x: bar.x, y: bar.y, w: f(w.an.bar[2] * c.s) }, gap: { ...DP.VIEWS[view].at.gap, x: gap.x, y: gap.y }, lamp: { x: lamp.x, y: lamp.y }, peg: pegp, horse, table: { x: tab.x, y: tab.y }, floor: f(c.ty + c.s * 1640), doorEdge: { x0: Math.min(x0s, x1s), x1: Math.max(x0s, x1s) } });
  if (view === "EARS") at.planks = { x0: -60, x1: f(scr(c, [D.x0, 0]).x) };
  if (view === "ROOM") at.door = { ...DP.VIEWS.ROOM.at.door };
  return { back: camG(c, w.back), mid: camG(c, w.mid), front: "", over: camG(c, w.over), at };
}

function waterView(t, st) {
  const c = CAMS.WATER, V = vis(c), w = world(V, t, st, { noFloor: true, R: 420 }), y0 = f(c.ty + c.s * 1640);
  const clip = DR.uid("wc");
  let back = `<clipPath id="${clip}"><rect x="-80" y="-80" width="1240" height="${f(+y0 + 80)}"/></clipPath>` + `<g clip-path="url(#${clip})">${camG(c, w.back)}</g>`;
  back += floor([-60, y0, 1140, 1980], y0, 33, { bw: 168, vp: 900, rich: 1 });
  const path = [[620, 790], [612, 880], [596, 980], [575, 1100], [545, 1210], [505, 1330], [470, 1450]], wa = 0.4 + 0.6 * st.water;
  // wet boards along the path: a dark soft band, light streaks on the board seams, a dark gap strip under the door
  path.forEach((p, i) => { back += `<path d="${blob(p[0], p[1] + 30, 90 + 24 * i, 70 + 30 * i, 120 + i, 12, 0.14)}" fill="${M.floorD}" opacity="${f(0.2 * wa)}"/><path d="${blob(p[0], p[1] + 30, 50 + 14 * i, 40 + 18 * i, 140 + i, 12, 0.14)}" fill="${M.floorD}" opacity="${f(0.2 * wa)}"/>`; });
  for (let k = 0; k < 6; k++) { const off = (k - 2.5) * 46, pp = path.map((p, i) => [p[0] + off * (1 + i * 0.28), p[1] + i * 3]); back += `<path d="${smoothPath(pp, false, 0.5)}" fill="none" stroke="${M.waterL}" stroke-width="${f(3 + k % 2 * 2)}" stroke-linecap="round" opacity="${f((0.3 + 0.2 * hash(k)) * wa)}"/>`; }
  back += `<path d="M-60,${f(y0)} L1140,${f(y0)}" stroke="${E.ink}" stroke-width="7"/>`;
  const ge = gapEff(st), cc = COLD(), gy = f(c.ty + c.s * DOOR.y1);
  let over = PR.lampLight(-120, 1250, 760, st.lamp, t) + `<g style="mix-blend-mode:screen">` + lightBlobs(620, +y0 + 10, [330, 230, 150, 80], cc, [0.03 * ge, 0.05 * ge, 0.08 * ge, 0.11 * ge], 62, 0.6)
    + `<rect x="${f(c.tx + c.s * (DOOR.x0 + 2))}" y="${f(+gy + 6)}" width="${f(c.s * (DOOR.x1 - DOOR.x0 - 4))}" height="12" fill="${cc}" opacity="${f(0.3 + 0.6 * ge)}"/><rect x="${f(c.tx + c.s * (DOOR.x0 + 20))}" y="${f(+gy + 10)}" width="${f(c.s * (DOOR.x1 - DOOR.x0 - 40))}" height="5" fill="${E.white}" opacity="${f(0.25 + 0.5 * ge)}"/>`
    + `<path d="M${f(c.tx + c.s * DOOR.x0 + 60)},${y0} L${f(c.tx + c.s * DOOR.x1 - 60)},${y0} L${f(c.tx + c.s * DOOR.x1 + 380)},${f(+y0 + 1300)} L${f(c.tx + c.s * DOOR.x0 - 380)},${f(+y0 + 1300)}Z" fill="${cc}" opacity="${f(0.03 + 0.09 * ge)}"/></g>`;
  const wet = `<path d="${smoothPath(path, false, 0.5)}" fill="none" stroke="${M.waterL}" stroke-width="5" stroke-linecap="round" opacity="${f(0.25 * wa)}" style="mix-blend-mode:screen"/>`;
  // shade: dark corners, the pool is at the left
  back += shade([-60, -60, 1140, 1980], -100, 1250, 760 * (0.5 + 0.5 * Math.min(1.1, st.lamp)), st.lamp, 150);
  return { back, mid: "", front: "", over: over + wet, at: mergeAt("WATER", { path, wet: path, doorBottom: 780, gapStrip: { y0: 780, y1: +y0 }, floor: +y0, feet: DP.VIEWS.WATER.at.feet }) };
}

function splitView(t, st) {
  const c = CAMS.SPLIT, VL = vis(c), seed = 9, PX = 560, PW = 96, lev = st.lamp;
  const w = world(VL, t, st, { split: true, R: 520 }), gid = DR.uid("sl");
  const backIn = `<clipPath id="${gid}"><rect x="-80" y="-80" width="${PX + 40 + 80}" height="2100"/></clipPath><g clip-path="url(#${gid})">${camG(c, w.back)}</g>`;
  // the moon half: its own mood (cold); the caller's mood comes back as lamp at the end
  DR.mood("cold");
  const oid = DR.uid("so");
  let backOut = `<clipPath id="${oid}"><rect x="${PX - 40}" y="-80" width="700" height="2100"/></clipPath><g clip-path="url(#${oid})">` + night(PX - 60, -80, 1160, 2000, { moon: [950, 520, 95], horizon: 1060, church: [1010, 1085, 170, 300] }, seed + 3);
  // fence + twigs + snow
  let fence = "";
  for (let i = 0; i < 5; i++) { const x = 700 + i * 95; fence += shp(box(x - 9, 1030 + (i % 2) * 6, x + 9, 1105, seed + i, 1.2, 60, 0.1), M.birch, `<rect x="${x - 9}" y="1026" width="18" height="12" fill="${M.snowL}"/>`, W3, seed + i); }
  fence += `<path d="M690,1058 L1140,1048 M690,1088 L1140,1080" stroke="${E.ink}" stroke-width="6" stroke-linecap="round"/><path d="M690,1058 L1140,1048 M690,1088 L1140,1080" stroke="${M.birch}" stroke-width="3.2" stroke-linecap="round"/><path d="M690,1052 L1140,1042" stroke="${M.snowL}" stroke-width="5" stroke-linecap="round" opacity="0.8"/>`;
  backOut += fence + twigs(790, 1330, 190, 21) + twigs(900, 1480, 150, 24) + twigs(1060, 1260, 170, 27) + twigs(680, 1620, 120, 31);
  backOut += snowfall(t, { n: 70, wind: st.wind + 0.15, box: [PX - 40, -60, 1140, 1980], seed: 3 }) + `</g>`;
  const front = snowfall(t, { n: 9, wind: st.wind + 0.15, box: [PX + PW / 2 + 70, -60, 1140, 1980], depth: 2, seed: 8 });
  const cold = { moon: M.moon };
  DR.mood("lamp");
  // the post: one heavy plank seen from its edge
  const px0 = PX - PW / 2, px1 = PX + PW / 2, pid = DR.uid("po"), pd = box(px0, -80, px1, 2000, seed + 20, 2.6, 160, 0.06);
  let cr = "";
  for (let j = 0; j < 6; j++) { let x = px0 + 16 + hash(seed + j * 5) * (PW - 32), y = hash(seed + j * 3 + 1) * 500 + j * 280; cr += "M" + f(x) + "," + f(y); for (let k = 0; k < 6; k++) { x += jt(seed + j * 11 + k, 8); y += 24 + 22 * hash(seed + j * 7 + k); cr += ` L${f(x)},${f(y)}`; } }
  let ex = `<rect x="${f(px0)}" y="-80" width="30" height="2100" fill="${M.woodL}" opacity="0.55"/><rect x="${f(px1 - 34)}" y="-80" width="34" height="2100" fill="${M.woodD}" opacity="0.6"/>` + patches([px0, -80, px1, 2000], [M.woodL, M.woodD], seed + 21, 12, 0.28) + grain(px0, -80, px1, 2000, seed + 22, 30, M.woodD, 0.55, true, 420, 3) + grain(px0, -80, px1, 2000, seed + 23, 14, M.woodL, 0.45, true, 360, 2.4);
  ex += `<path d="${cr}" fill="none" stroke="${E.ink}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity="0.75"/><path d="${cr}" fill="none" stroke="${M.woodL}" stroke-width="3" stroke-linecap="round" opacity="0.5" transform="translate(4,0)"/>` + knot(PX - 8, 640, 15, seed + 30) + knot(PX + 12, 1210, 13, seed + 31) + knot(PX - 4, 1780, 14, seed + 32);
  let post = `<clipPath id="${pid}"><path d="${pd}"/></clipPath><path d="${pd}" fill="${M.wood}"/><g clip-path="url(#${pid})">${ex}</g>` + inkd(pd, W1 + 1.2, seed + 20) + rivet(PX, 300, 12, seed + 40) + rivet(PX, 1500, 12, seed + 41);
  const wv = scr(c, [200, 562]);
  let over = `<clipPath id="${gid}o"><rect x="-80" y="-80" width="${px1 + 80}" height="2100"/></clipPath><g clip-path="url(#${gid}o)">${PR.lampLight(wv.x, wv.y, 560, lev, t)}<g style="mix-blend-mode:screen">${motes(wv.x, wv.y + 40, 300, t, lev, 15)}</g></g>`;
  over += `<g style="mix-blend-mode:screen"><rect x="${px0 - 2}" y="-80" width="9" height="2100" fill="${E.rim}" opacity="${f(0.32 * Math.min(1, lev))}"/><rect x="${px1 - 8}" y="-80" width="9" height="2100" fill="${E.moonRim}" opacity="0.4"/>` + lightBlobs(950, 520, [230, 170, 125], E.moonRim, [0.05, 0.07, 0.09], 77) + `</g>`;
  const at = mergeAt("SPLIT", { post: { x: PX, w: PW, x0: px0, x1: px1 }, lamp: { x: wv.x, y: wv.y }, moon: { x: 950, y: 520, r: 95 } });
  return { back: backIn + backOut + post, backIn, backOut, post, mid: "", front, over, at };
}

export function room(view, t = 0, st = {}) {
  if (!CAMS[view]) throw new Error(`dr room: no view "${view}" (have ${Object.keys(CAMS).join(", ")})`);
  const s = { bolt: 1, tremble: 0, door: 0, wind: 0.25, water: 0, ...DEF[view], ...st };
  s.lamp = clamp(s.lamp, 0, 1.2);
  const r = view === "SPLIT" ? splitView(t, s) : view === "WATER" ? waterView(t, s) : simpleView(view, t, s), cz = (v, id) => (v ? DR.compact(v, { id: `rm${view[0]}${id}`, dec: id === "over" ? 1 : 0 }) : v);
  for (const k of ["back", "backIn", "backOut", "post", "mid", "front", "over"]) if (r[k] !== undefined) r[k] = cz(r[k], k);
  return r;
}
