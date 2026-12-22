// The Deacon of Dark River: SET B, the churchyard, the grave, the bell and the farmhouse step. Director's brief S2, 22 Dec 2026. Typed from key-I4 (hero), key-I8 (LAST), key-I6 (the cold half).
// ============================== USAGE ==============================
//   import { yard, snowfall } from "./legend-dr-yard.mjs";      per frame: DR.resetIds(); DR.mood("cold") FIRST (every view of this set is "cold"); then
//   const Y = yard(view, t, st) -> { back, mid, front, over, at }   svg strings in frame px at push 0, 60 px bleed on every side, t in seconds.
//   Order: Y.back, (mid), the people (between back and front), Y.front, Y.over (screen light: lamp pool, moon rim), then DR.grade / vignette / grain by the caller.
//   VIEWS (DP.VIEWS): PORCH PULL BELL DRAG FIST MOUND TWO STAND MUTE STEP WEAR PRINTS LAST. `at` = the plan's anchors of the view (DP.VIEWS[v].at) + the extras listed below.
//   st (all optional; defaults in VIEW_ST):
//     every view   swing -1..1 (the church bell + its rope, times 38 deg; default: rings by itself from t where it should: BELL, DRAG, PULL), wind (snow, + = to the right)
//     PORCH        swing 0 (bell still); the hero church 900 px high, open grave, pillows, 5 leaning crosses. at.bell / at.rope.
//     PULL         swing, ropeGrab 0..1 (the rope is pulled toward the left by her hand), gripY (height of the grip, default 800): at.ropeAt = the grip point { x, y } on the rope, follow it with her hand
//     BELL         swing (default from t, period st.per 1.25 s, amp st.amp 1), snow shakes from the beam at every stroke. at.clapper = { x, y }, at.rope = the line to the bottom edge
//     DRAG         swing; the open grave (left) and the church (right) both stay put
//     FIST         u 0..1 (the grave closes), fist { x, y } (cloth hangs from it): mid = the red cloth (put the white fist ON TOP of it), front = earth + snow over everything
//     MOUND, TWO   lift 0..1 (grave lifts), hand 0..1 (the gap), lamp { x, y, level 0..1 } (warm pool of the sister's lamp; default off in MOUND, on in TWO)
//     STAND, MUTE  the same planks (MUTE closer); behind him only sky, snowfall, a church (MUTE: shapes only). front = the planks with a nail; he stands between back and front
//     STEP         lamp 0..1 (gold on the jambs, default 1); side "in" (21A, default: looks out of the open door: front = jambs + threshold, lamp gold on their inner edge) | "out" (21B: the house, door open, lamp-lit doorway)
//     WEAR         grave 0 | 1 (24: the open grave at the left, one pillow pressed, one smooth)
//     PRINTS       prints 0..1 (the footprints appear one after another; at.prints[i] = { x, y, a (deg, 0 = toes up the picture, clockwise), left, alpha }), lamp 0..1
//     LAST         pull 0..1 (the snow drives to the left harder, the church rope jerks), t
//   Exported helpers (for other sets / scene writers): snowfall(t, { n, wind, seed, depth -1|0|1|2 }), church(o) / churchBox(box, o), farChurch(box, o), bell(o), rope(...), cross(...), shrub(...), ground(y0, { rows, y1, seed, wide }), sky({ moon, clouds, t }), moon(m),
//     planks({ sx, sy }), footprint(...), printsPlan(u), swingAt(t, per, amp).  grave(state, st) lives in legend-dr-grave.mjs (its own header).
// Geography: grave left / low, church right. Layer rule: people between back and front; nothing in `front` covers a face, only the near lip, snow dabs, planks, jambs.
import * as DR from "./legend-dr-look.mjs";
import * as DP from "./legend-dr-plan.mjs";
import { grave, J, P2, poly, blob, blobPts, scal, lump } from "./legend-dr-grave.mjs";
const { M, E, hash, n, lerp, clamp, ink, patches, dabs, smoothPath, taper, uid, mix } = DR;
const V = DP.VIEWS, ease = DP.ease;
const f2 = (v) => Math.round(v * 10) / 10;
let KW = 1;                       // line-width compensation for drawings made small (church at 0.4 scale keeps a readable line)
const lw = (w) => n(w * KW);
const stroke = (d, w, op = 1, col = E.ink) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${lw(w)}" stroke-linejoin="round" stroke-linecap="round" opacity="${op}"/>`;
const sm = (pts, closed = true, ten = 0.5) => smoothPath(pts, closed, ten);
export const swingAt = (t, per = 1.25, amp = 1) => amp * Math.sin(t / per * Math.PI * 2) * (0.82 + 0.18 * Math.sin(t / per * Math.PI * 0.7));

// ---------- sky, moon, clouds
const MOONC = [[-0.36, -0.42, 0.17, 0.12], [0.12, -0.6, 0.12, 0.09], [0.42, -0.3, 0.14, 0.2], [-0.12, -0.1, 0.1, 0.07], [0.18, 0.05, 0.2, 0.14], [-0.44, 0.08, 0.09, 0.12], [0.5, 0.2, 0.07, 0.1], [-0.2, 0.34, 0.18, 0.13], [0.3, 0.52, 0.12, 0.08], [-0.5, 0.42, 0.06, 0.05], [0.0, 0.7, 0.09, 0.05]];
export function moon(m, seed = 5, rimLit = true) {
  const { x, y, r } = m, id = uid("mn"); let s = `<clipPath id="${id}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath><circle cx="${x}" cy="${y}" r="${r}" fill="${M.moonD}"/><g clip-path="url(#${id})"><circle cx="${n(x - r * 0.05)}" cy="${n(y - r * 0.05)}" r="${n(r * 0.97)}" fill="${M.moon}"/>`;
  MOONC.forEach(([cx, cy, rx, ry], i) => { const px = x + cx * r, py = y + cy * r; s += `<path d="${blob(px, py, rx * r, ry * r, seed + i * 3, 0.07, 12)}" fill="${mix(M.moonD, M.sky2, 0.1)}" opacity=".75"/><path d="${blob(px - rx * r * 0.18, py - ry * r * 0.2, rx * r * 0.7, ry * r * 0.6, seed + i * 3 + 1, 0.07, 9)}" fill="${M.moon}" opacity=".5"/>`; });
  return s + `</g>`;
}
export function sky(o = {}) {
  const gid = uid("sk"), t = o.t ?? 0, seed = o.seed ?? 3; let s = `<linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${M.sky}"/><stop offset=".55" stop-color="${M.sky2}"/><stop offset="1" stop-color="${M.skyLow}"/></linearGradient><rect x="-60" y="-60" width="1200" height="${(o.y1 ?? 1400) + 60}" fill="url(#${gid})"/>`;
  if (o.moon) s += moon(o.moon, seed);
  (o.clouds ?? []).forEach(([cx, cy, w, h], i) => { const dx = (t * (2 + i)) % 1400, x = ((cx + dx + 300) % 1400) - 300, pts = [[x - w / 2, cy], [x - w * 0.36, cy - h * 0.5], [x - w * 0.1, cy - h * 0.62], [x + w * 0.2, cy - h * 0.46], [x + w / 2, cy - h * 0.04], [x + w * 0.3, cy + h * 0.4], [x - w * 0.2, cy + h * 0.42]], d = sm(pts, true, 0.45);
    s += `<path d="${d}" fill="${M.cloud}" opacity=".9"/><path d="${sm(pts.map((p) => [p[0] + w * 0.02, p[1] + h * 0.14]), true, 0.45)}" fill="${mix(M.cloud, M.skyLow, 0.5)}" opacity=".55" transform="translate(0,${n(h * 0.1)})"/>`; });
  return s;
}
// ---------- the snow ground: rows of drifts, 3 tones, soft scalloped edges, darker + violet far, lighter near
export function ground(y0, o = {}) {
  const seed = o.seed ?? 21, rows = o.rows ?? 7, y1 = o.y1 ?? 1990, wind = o.wind ?? 0; let s = ""; const x0 = -90, x1 = 1170;
  for (let r = 0; r < rows; r++) {
    const q = r / Math.max(1, rows - 1), yy = lerp(y0, y1 - 120, Math.pow(q, 1.35)), amp = lerp(8, 34, q), step = lerp(70, 170, q), col = mix(M.snowS, M.snow, 0.12 + 0.55 * q), cr = mix(M.snow, M.snowL, 0.2 + 0.7 * q);
    const top = []; for (let x = x0; x <= x1 + step; x += step) top.push([x, yy + J(seed + r * 31 + x * 0.13, amp) + Math.sin(x * 0.007 + r * 1.9 + seed) * amp * 0.9]);
    const d = sm(top, false, 0.5), body = d + `L${x1 + step},2100 L${x0},2100Z`;
    s += `<path d="${body}" fill="${col}"/>`;
    // shadow under the row ahead of it: violet band along the lower edge of the previous row is made by the next row's own top shadow
    const sh = top.map((p) => [p[0] - 6, p[1] - lerp(6, 18, q) * (0.5 + hash(seed + p[0]))]);
    s += `<path d="${sm(top.map((p) => [p[0], p[1] - 3]), false, 0.5)}L${x1 + step},${n(yy + 70)} ${sm(top.map((p) => [p[0], p[1] + lerp(14, 40, q) * (0.6 + hash(seed + p[0] * 2 + r))]).reverse(), false, 0.5).replace("M", "L")}Z" fill="${cr}" opacity=".95"/>`;
    s += stroke(d, lerp(2.8, 5, q), 0.55, M.snowD);
    s += dabs([x0, yy + 20, x1, yy + lerp(60, 160, q)], Math.round(lerp(3, 7, q)), seed + r * 11, [M.snowL, M.snowS], lerp(18, 54, q), lerp(2.6, 5, q), 0.55);
    // separate drifts lying on the row: three-tone humps with their own crest and shadow side (the keys' soft scalloped heaps)
    const nh = o.humps ?? 4; for (let h = 0; h < nh; h++) { const hs = seed + r * 53 + h * 17, w = lerp(300, 780, q) * (0.7 + 0.7 * hash(hs)) * (o.wide ?? 1), hx = lerp(x0 + 40, x1 - 40, (h + hash(hs + 1)) / nh), hy = yy + lerp(40, 130, q) + J(hs + 2, 24);
      s += lump(hx, hy, w, lerp(56, 150, q) * (0.6 + 0.8 * hash(hs + 3)) / Math.sqrt(o.wide ?? 1), hs, { shade: M.snowS, fill: mix(M.snowS, M.snow, 0.35 + 0.65 * q), light: mix(M.snow, M.snowL, 0.3 + 0.7 * q), ink: lerp(2.2, 3.6, q), inkA: 0.45 }); }
  }
  return s;
}
// ---------- a leaning wooden cross with snow caps (no text), seeded grain
export function cross(x, by, h, lean, seed, o = {}) {
  const w = h * 0.15, ay = -h * 0.72, al = h * 0.34, at = h * 0.14, wb = (pts) => pts.map((p, i) => [p[0] + J(seed + i * 5.1, h * 0.012), p[1] + J(seed + i * 7.7, h * 0.012)]);
  const post = wb([[-w / 2, 0], [-w / 2 - 2, -h * 0.5], [-w / 2, -h], [w / 2, -h - 3], [w / 2 + 2, -h * 0.5], [w / 2, 0]]), arm = wb([[-al, ay], [-al - 3, ay - at], [al + 2, ay - at - 3], [al, ay + 2]]), id = uid("cx");
  let s = `<g transform="translate(${n(x)},${n(by)}) rotate(${n(lean)})">`;
  const pd = poly(post), ad = poly(arm);
  s += `<clipPath id="${id}"><path d="${pd}"/><path d="${ad}"/></clipPath><path d="${pd}" fill="${M.cross}"/><path d="${ad}" fill="${M.cross}"/><g clip-path="url(#${id})"><rect x="${n(w * 0.05)}" y="${n(-h - 4)}" width="${n(w)}" height="${n(h + 8)}" fill="${M.crossD}"/><rect x="${n(-al)}" y="${n(ay - at * 0.35)}" width="${n(al * 2.2)}" height="${n(at)}" fill="${M.crossD}"/><rect x="${n(-al)}" y="${n(ay - at)}" width="${n(al * 2.2)}" height="${n(at * 0.3)}" fill="${M.tarL}" opacity=".5"/>`;
  for (let i = 0; i < 3; i++) { const gx = lerp(-w * 0.4, w * 0.4, hash(seed + i * 3)), gy = lerp(-h * 0.9, -h * 0.1, hash(seed + i * 5)); s += `<path d="M${n(gx)},${n(gy)} q${n(J(seed + i, 2))},${n(h * 0.1)} ${n(J(seed + i + 1, 2.5))},${n(h * 0.22)}" stroke="${M.crossD}" stroke-width="${n(Math.max(1.4, h * 0.012))}" fill="none" stroke-linecap="round"/>`; }
  s += `<path d="M${n(-w * 0.2)},${n(-h * 0.55)} q${n(w * 0.12)},${n(-3)} ${n(w * 0.3)},0" stroke="${E.ink}" stroke-width="${n(Math.max(1.8, h * 0.014))}" fill="none"/></g>` + stroke(pd, Math.max(3, h * 0.03), 1) + stroke(ad, Math.max(3, h * 0.03), 1);
  // snow: cap on the top, a pad on the arm, a heap at the foot
  s += lump(0, -h - 1, w * 1.9, h * 0.17, seed + 3) + lump(-al * 0.35, ay - at - 2, al * 1.3, h * 0.1, seed + 5) + lump(0, 4, w * 3.3, h * 0.2, seed + 8);
  return s + `</g>`;
}
// ---------- bare frost shrubs (key I4): curved pale branches with a dark ink under them
export function shrub(x, by, h, seed, side = 1) {
  let d = ""; const n_ = 6;
  for (let i = 0; i < n_; i++) { const a = (i - 2.5) / 3 * 0.8 + J(seed + i, 0.12), hh = h * (0.55 + 0.45 * hash(seed + i * 3)), bend = side * (30 + 40 * hash(seed + i * 5)) * (hh / h), pts = [[x, by], [x + Math.sin(a) * hh * 0.4, by - hh * 0.45], [x + Math.sin(a) * hh * 0.6 + bend * 0.5, by - hh * 0.75], [x + Math.sin(a) * hh * 0.5 + bend, by - hh]];
    d += sm(pts, false, 0.5); const tw = pts[3], e = [tw[0] + 26 * (0.7 + hash(seed + i)), tw[1] - 22 * (0.6 + hash(seed + i * 2))], e2 = [tw[0] - 22 * (0.7 + hash(seed + i + 1)), tw[1] - 20 * (0.6 + hash(seed + i * 3))];
    d += `M${P2(pts[2])}Q${n(tw[0])},${n(tw[1] - 4)} ${P2(e)}M${P2(pts[2])}Q${n(tw[0])},${n(tw[1] - 4)} ${P2(e2)}`; }
  return `<path d="${d}" fill="none" stroke="${E.ink}" stroke-width="${lw(10)}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${M.snowS}" stroke-width="${lw(5)}" stroke-linecap="round"/>` + lump(x, by + 4, h * 0.8, h * 0.12, seed + 99);
}
// ---------- snowfall: irregular small dabs, 3 depths, drifting. depth: -1 all | 0 far | 1 mid | 2 near
export function snowfall(t, o = {}) {
  const N = o.n ?? 70, wind = o.wind ?? -0.15, seed = o.seed ?? 77, dep = o.depth ?? -1; let s = "";
  const R = [2.4, 3.8, 6.2], FV = [34, 70, 120], WV = [50, 100, 175], OP = [0.55, 0.8, 0.95];
  for (let i = 0; i < N; i++) {
    const d = i % 3; if (dep >= 0 && d !== dep) continue;
    const sp = 0.75 + 0.5 * hash(seed + i * 3), x0 = hash(seed + i * 7) * 1260, y0 = hash(seed + i * 11) * 2060;
    const x = ((x0 + (wind * WV[d] + Math.sin(t * 0.9 + i) * 14) * t) % 1260 + 1260) % 1260 - 90, y = ((y0 + FV[d] * sp * t) % 2060 + 2060) % 2060 - 70, r = R[d] * (0.7 + 0.7 * hash(seed + i * 13));
    s += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(r * 1.15)}" ry="${n(r * 0.8)}" fill="${E.breath}" opacity="${OP[d]}" transform="rotate(${n(hash(seed + i) * 80 - 40)} ${n(x)} ${n(y)})"/>`;
  }
  return `<g>${s}</g>`;
}
// ---------- warm lamp pool on snow (screen light, hand-cut flat shapes)
const lampPool = (x, y, level, t, r = 420) => { if (level <= 0) return ""; const fl = 1 + Math.sin(t * 9.3) * 0.025 + Math.sin(t * 5.1) * 0.02; return `<g opacity="${n(clamp(level))}">` + DR.lightBlobs(x, y, [r * 1.05 * fl, r * 0.72 * fl, r * 0.42 * fl, r * 0.2], E.halo, [0.07, 0.11, 0.17, 0.26], 41, 0.55) + `</g>`; };
// ---------- the golden bell (pivot at the top centre of the crown), swinging +-38 deg; the clapper lags
export function bell(o) {
  const W = o.W, Hh = W * 1.06, a = o.ang ?? 0, seed = o.seed ?? 5, id = uid("bl"), cl = -a * 0.55 + (o.clapLag ?? 0);
  const gold = M.gold, goldD = M.goldD, goldL = mix(M.gold, E.moonRim, 0.55), pts = [[-0.1 * W, 0], [-0.2 * W, 0.14 * Hh], [-0.27 * W, 0.42 * Hh], [-0.33 * W, 0.66 * Hh], [-0.45 * W, 0.9 * Hh], [-0.5 * W, Hh], [0.5 * W, Hh], [0.45 * W, 0.9 * Hh], [0.33 * W, 0.66 * Hh], [0.27 * W, 0.42 * Hh], [0.2 * W, 0.14 * Hh], [0.1 * W, 0]];
  const d = sm(pts, true, 0.42);
  let s = `<g transform="translate(${n(o.x)},${n(o.y)}) rotate(${n(a)})">`;
  if (o.beam !== false) s += `<path d="${poly([[-0.62 * W, -0.16 * W], [0.62 * W, -0.16 * W], [0.62 * W, -0.02 * W], [-0.62 * W, -0.02 * W]])}" fill="${M.cross}" stroke="${E.ink}" stroke-width="${lw(Math.max(3, W * 0.03))}" stroke-linejoin="round"/>`;
  if (o.below) s += `<ellipse cx="0" cy="${n(Hh)}" rx="${n(W * 0.5)}" ry="${n(W * 0.16)}" fill="${E.ink}"/><ellipse cx="0" cy="${n(Hh + W * 0.02)}" rx="${n(W * 0.43)}" ry="${n(W * 0.12)}" fill="${M.blackD}"/>`;
  s += `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${gold}"/><g clip-path="url(#${id})">`;
  s += `<path d="${sm([[W * 0.06, 0], [W * 0.16, 0.3 * Hh], [W * 0.3, 0.7 * Hh], [W * 0.52, Hh], [W * 0.6, Hh], [W * 0.6, 0]], true, 0.4)}" fill="${goldD}"/>`;
  s += `<path d="${taper([[-W * 0.2, 0.1 * Hh], [-W * 0.26, 0.4 * Hh], [-W * 0.33, 0.7 * Hh], [-W * 0.4, 0.9 * Hh]], W * 0.07, W * 0.03, W * 0.03, seed)}" fill="${goldL}" opacity=".9"/>`;
  s += patches([-W / 2, 0, W / 2, Hh], [goldD, goldL], seed, 3, 0.2);
  for (const q of [0.56, 0.64]) s += `<path d="M${n(-W * 0.4)},${n(q * Hh)} Q0,${n(q * Hh + W * 0.06)} ${n(W * 0.4)},${n(q * Hh)}" fill="none" stroke="${goldD}" stroke-width="${lw(Math.max(2, W * 0.018))}"/>`;
  s += `<path d="M${n(-W * 0.52)},${n(Hh * 0.92)} Q0,${n(Hh * 0.97)} ${n(W * 0.52)},${n(Hh * 0.92)} L${n(W * 0.52)},${n(Hh + 4)} L${n(-W * 0.52)},${n(Hh + 4)}Z" fill="${goldD}" opacity=".8"/>`;
  if (W > 120) for (let i = 0; i < 7; i++) s += `<circle cx="${n(lerp(-0.4, 0.4, i / 6) * W)}" cy="${n(Hh * 0.75 + Math.sin(i / 6 * Math.PI) * W * 0.04)}" r="${n(W * 0.012)}" fill="${goldD}"/>`;
  s += `</g>` + stroke(d, Math.max(3.4, W * 0.026), 1);
  // clapper: stem + ball, hangs out of the mouth
  const L = Hh * 0.99, bx = Math.sin(cl * Math.PI / 180) * W * 0.22, by = L + W * 0.12;
  s += `<path d="M0,${n(Hh * 0.8)} L${n(bx)},${n(by)}" stroke="${E.ink}" stroke-width="${lw(Math.max(3, W * 0.05))}" stroke-linecap="round"/><ellipse cx="${n(bx)}" cy="${n(by + W * 0.03)}" rx="${n(W * 0.07)}" ry="${n(W * 0.075)}" fill="${goldD}" stroke="${E.ink}" stroke-width="${lw(Math.max(2.6, W * 0.02))}"/><ellipse cx="${n(bx - W * 0.02)}" cy="${n(by)}" rx="${n(W * 0.025)}" ry="${n(W * 0.03)}" fill="${goldL}"/>`;
  s += `</g>`;
  // where the clapper ball is on the frame (the rope hangs from it), through the same rotation
  const r = a * Math.PI / 180, px = bx, py = by + W * 0.1;
  return { svg: s, clap: { x: o.x + px * Math.cos(r) - py * Math.sin(r), y: o.y + px * Math.sin(r) + py * Math.cos(r) } };
}
// ---------- a hemp rope hanging from (x, y), len px, swinging lagged by `lag` deg behind the bell
export function rope(x, y, len, ang, w, seed = 3, bendTo = null) {
  const pts = Array.from({ length: 9 }, (_, i) => { const q = i / 8; return [x + Math.sin(ang * Math.PI / 180) * len * Math.pow(q, 1.6) * 0.55 + (bendTo ? (bendTo[0] - x) * Math.pow(q, 2.2) : 0), y + len * q]; });
  const d = sm(pts, false, 0.5), tp = taper(pts, w, w * 0.9, 0, seed);
  let s = `<path d="${tp}" fill="${M.linen}"/><path d="${tp}" fill="none" stroke="${E.ink}" stroke-width="${lw(Math.max(2.6, w * 0.3))}" stroke-linejoin="round"/>`;
  for (let i = 1; i < 8; i++) { const p = pts[i]; s += `<path d="M${n(p[0] - w * 0.4)},${n(p[1] - w * 0.2)} l${n(w * 0.8)},${n(w * 0.4)}" stroke="${M.linenD}" stroke-width="${lw(Math.max(1.6, w * 0.16))}" stroke-linecap="round"/>`; }
  return s + `<path d="${taper(pts.map((p) => [p[0] - w * 0.18, p[1]]), w * 0.2, w * 0.2, 0, seed)}" fill="${M.snowL}" opacity=".5"/>`;
}
// ---------- the church, from key-I4 (key-I4 px, origin = the middle of the snowy step). o { x, y (where the step goes), s (scale), detail 2|1|0, swing, t, seed, lit, noRope }
const KO = [712, 600];
function barge(a, b, th, seed, dots = true) {
  const [p, q] = a[0] <= b[0] ? [a, b] : [b, a], L = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / L, uy = (q[1] - p[1]) / L, nx = -uy, ny = ux;
  const band = [p, q, [q[0] + nx * th, q[1] + ny * th], [p[0] + nx * th, p[1] + ny * th]];
  let s = `<path d="${poly(band)}" fill="${M.trim}" stroke="${E.ink}" stroke-width="${lw(3.2)}" stroke-linejoin="round"/>`;
  const x0 = p[0] + nx * th, y0 = p[1] + ny * th, x1 = q[0] + nx * th, y1 = q[1] + ny * th, k = Math.max(2, Math.round(L / 17)), dd = `M${n(x0)},${n(y0)}${scal(x0, y0, x1, y1, L / k, 6.5, seed, 1)}`;
  s += `<path d="${dd}L${n(x1)},${n(y1)}L${n(x0)},${n(y0)}Z" fill="${M.trim}" stroke="${E.ink}" stroke-width="${lw(2.8)}" stroke-linejoin="round"/>`;
  if (dots) for (let i = 0; i < k; i++) { const u = (i + 0.5) / k; s += `<circle cx="${n(lerp(x0, x1, u) + nx * 3)}" cy="${n(lerp(y0, y1, u) + ny * 3.4)}" r="${lw(3.5)}" fill="${M.win}"/>`; }
  return s;
}
// snow lying along a slope: a thick cap on a rake / eave with a scalloped lower edge
function snowCap(p, q, th, seed, size = 26) {
  const [a, b] = p[0] <= q[0] ? [p, q] : [q, p], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L;
  const lo0 = [a[0] + nx * th, a[1] + ny * th], lo1 = [b[0] + nx * th, b[1] + ny * th];
  const d = `M${P2(a)}L${P2(b)}L${P2(lo1)}${scal(lo1[0], lo1[1], lo0[0], lo0[1], size, 7, seed, -1)}Z`;
  return `<path d="${d}" fill="${M.snow}"/><path d="M${P2(a)}L${P2(b)}L${n(b[0] - nx * th * -0.0 + nx * th * 0.45)},${n(b[1] + ny * th * 0.45)}L${n(a[0] + nx * th * 0.45)},${n(a[1] + ny * th * 0.45)}Z" fill="${M.snowL}"/>` + stroke(`M${P2(lo1)}${scal(lo1[0], lo1[1], lo0[0], lo0[1], size, 7, seed, -1)}`, 3.6, 0.9) + stroke(`M${P2(a)}L${P2(b)}`, 3, 0.7);
}
export function church(o = {}) {
  const s0 = o.s ?? 1, det = o.detail ?? 2, seed = o.seed ?? 8, t = o.t ?? 0, sw = o.swing ?? 0, lit = o.lit ?? 1; KW = o.flat ? 0 : clamp(Math.pow(1 / s0, 0.55), 1, 1.7);
  let s = `<g transform="translate(${n(o.x)},${n(o.y)}) scale(${n(s0)}) translate(${-KO[0]},${-KO[1]})">`;
  const A = [806, 128], L2 = [700, 242], R2 = [912, 244], B = [1200, 336], C = [1200, 424], G0 = 604;
  const gable = [[L2[0], G0], L2, A, R2, [R2[0], G0]], wall = [R2, C, [1200, G0 + 40], [R2[0], G0]], roof = [A, B, C, R2];
  const clip = (pts, f) => { const id = uid("ch"); return `<clipPath id="${id}"><path d="${poly(pts)}"/></clipPath><g clip-path="url(#${id})">${f}</g>`; };
  const boards = (box, count, sd, light) => { let b = ""; const [x0, y0, x1, y1] = box; for (let i = 0; i <= count; i++) { const x = lerp(x0, x1, i / count) + J(sd + i, 1.5); b += `<path d="M${n(x)},${n(y0)} L${n(x + J(sd + i * 3, 2))},${n(y1)}" stroke="${E.ink}" stroke-width="${lw(2.2)}" opacity=".7"/>`; if (light && i < count) b += `<rect x="${n(x + 3)}" y="${n(y0)}" width="${n(Math.max(2, (x1 - x0) / count * 0.2))}" height="${n(y1 - y0)}" fill="${M.tarL}" opacity="${n(0.25 + 0.3 * hash(sd + i * 7))}"/>`; } return b; };
  // the snowy plateau the church stands on (behind the walls)
  s += `<path d="${sm([[560, 640], [640, 600], [760, 590], [900, 600], [1060, 560], [1240, 590], [1240, 700], [560, 700]], true, 0.5)}" fill="${M.snow}"/>`;
  // main building: gable face (lit, lighter) and side wall (darker)
  s += `<path d="${poly(gable)}" fill="${M.tar}"/>` + clip(gable, `<rect x="690" y="120" width="230" height="500" fill="${M.tarL}" opacity=".55"/>` + (det ? boards([L2[0], 120, R2[0], G0], 10, seed + 1, true) : "") + patches([690, 120, 920, 600], [M.tarL, M.tar], seed, 3, 0.25));
  s += `<path d="${poly(wall)}" fill="${M.tar}"/>` + clip(wall, (det ? boards([R2[0], 240, 1200, 640], 12, seed + 4, false) : "") + patches([912, 240, 1200, 640], [M.tarL, M.blackD], seed + 2, 3, 0.2) + `<path d="${poly([R2, C, [1200, 470], [R2[0], 330]])}" fill="${M.blackD}" opacity=".35"/>`);
  s += stroke(poly(gable), 5.2, 1) + stroke(poly(wall), 5.2, 1);
  // gable window (round, small, lit) + side window (arched, lit, white frame with bars)
  if (det) {
    s += `<ellipse cx="806" cy="206" rx="13" ry="14" fill="${lit ? M.win : M.tarL}" stroke="${M.trim}" stroke-width="${lw(5)}"/><path d="M806,192 V220 M793,206 H819" stroke="${M.trim}" stroke-width="${lw(3)}"/><ellipse cx="806" cy="206" rx="19" ry="20" fill="none" stroke="${E.ink}" stroke-width="${lw(3)}"/>`;
    const wx = 940, wy = 368, ww = 48, wh = 84, wd = `M${wx},${wy + wh} V${wy + 24} Q${wx},${wy} ${wx + ww / 2},${wy} Q${wx + ww},${wy} ${wx + ww},${wy + 24} V${wy + wh}Z`;
    s += `<path d="${wd}" fill="${M.trim}"/><path d="${wd}" fill="${lit ? M.win : M.tarL}" transform="translate(${wx + ww / 2},${wy + wh / 2}) scale(.78) translate(${-(wx + ww / 2)},${-(wy + wh / 2)})"/><path d="M${wx + ww / 2},${wy + 6} V${wy + wh - 6} M${wx + 8},${wy + wh * 0.5} H${wx + ww - 8}" stroke="${M.trim}" stroke-width="${lw(3.4)}"/>` + stroke(wd, 3.6, 1);
    s += `<path d="${poly([[wx + 4, wy + wh + 4], [wx + ww - 4, wy + wh + 4], [wx + ww + 14, wy + wh + 40], [wx - 14, wy + wh + 40]])}" fill="${M.win}" opacity="${n(0.16 * lit)}"/>`;
  }
  // the roof: snow plane on the right (lit, light), snow caps on the rakes, barge boards (white, scalloped, gold dots)
  s += `<path d="${poly(roof)}" fill="${M.snowS}"/>` + clip(roof, `<path d="${poly([A, B, [1200, 380], [R2[0] + 40, 244 + 20]])}" fill="${M.snow}"/><path d="${poly([A, B, [1200, 350], [880, 200]])}" fill="${M.snowL}"/>` + patches([806, 128, 1200, 424], [M.snowS, M.snowL], seed + 6, 4, 0.22));
  s += stroke(poly(roof), 5.2, 1);
  s += snowCap([R2[0] + 2, 246], [C[0], C[1] + 2], 26, seed + 7, 30);
  if (det) { s += barge(A, L2, 12, seed + 2, det > 1); s += barge(A, R2, 12, seed + 3, det > 1); }
  s += snowCap([A[0] - 3, A[1] - 2], [L2[0] - 8, L2[1] - 2], 20, seed + 8, 24) + snowCap([A[0] + 3, A[1] - 2], [R2[0] + 8, R2[1] - 4], 20, seed + 9, 24);
  // white cross on the ridge
  const cp = [[800, 120], [800, 40], [796, 24], [812, 24], [812, 40], [812, 120]], ca = [[772, 55], [840, 52], [840, 72], [772, 74]];
  s += `<path d="${poly(cp)}" fill="${M.trim}"/><path d="${poly(ca)}" fill="${M.trim}"/><path d="${poly([[806, 26], [812, 26], [812, 120], [806, 120]])}" fill="${M.snowS}" opacity=".5"/>` + stroke(poly(cp), 4, 1) + stroke(poly(ca), 4, 1) + lump(806, 24, 22, 9, seed + 20, { ink: 3 }) + lump(806, 54, 56, 11, seed + 21, { ink: 3 });
  // the porch: roof slopes with snow, white barge, dark opening, posts, the golden beam, the bell on its own, the step
  const PA = [705, 292], PL = [590, 398], PR = [858, 392], PF = [[PL[0] + 22, 398], PA, [PR[0] - 22, 392]];
  s += `<path d="${poly([[PL[0] + 12, 404], PA, [PR[0] - 12, 400]])}" fill="${M.tarL}"/><path d="${poly([[PL[0] + 24, 404], [PR[0] - 24, 400], [PR[0] - 24, G0], [PL[0] + 24, G0]])}" fill="${M.tar}"/>`;
  s += `<path d="${poly([[641, 410], [780, 410], [780, G0], [641, G0]])}" fill="${M.blackD}"/>` + clip([[641, 410], [780, 410], [780, G0], [641, G0]], boards([641, 410, 780, G0], 6, seed + 11, false) + `<path d="${poly([[641, 410], [780, 410], [780, 440], [641, 440]])}" fill="#0c0a1c" opacity=".7"/>`);
  s += stroke(poly([[641, 410], [780, 410], [780, G0], [641, G0]]), 3.6, 0.9);
  for (const px of [622, 780]) { const pp = [[px, 398], [px + 19, 398], [px + 19, G0], [px, G0]]; s += `<path d="${poly(pp)}" fill="${M.trim}"/><path d="${poly([[px + 12, 398], [px + 19, 398], [px + 19, G0], [px + 12, G0]])}" fill="${M.snowS}" opacity=".6"/>` + stroke(poly(pp), 3.8, 1) + `<path d="${poly([[px - 4, G0 - 10], [px + 23, G0 - 10], [px + 25, G0], [px - 6, G0]])}" fill="${M.trim}" stroke="${E.ink}" stroke-width="${lw(3)}"/>`; }
  s += `<path d="${poly([[612, 392], [790, 388], [790, 412], [612, 414]])}" fill="${M.trim}"/><path d="${poly([[612, 404], [790, 402], [790, 409], [612, 411]])}" fill="${M.gold}"/>` + stroke(poly([[612, 392], [790, 388], [790, 412], [612, 414]]), 3.8, 1);
  s += `<path d="M641,411 Q705,356 780,411" fill="none" stroke="${M.gold}" stroke-width="${lw(5)}"/><path d="M641,411 Q705,356 780,411" fill="none" stroke="${E.ink}" stroke-width="${lw(2)}" opacity=".6"/>`;
  s += barge(PA, PL, 12, seed + 14, det > 1) + barge(PA, PR, 12, seed + 15, det > 1) + snowCap([PA[0] - 3, PA[1] - 2], [PL[0] - 14, PL[1] - 4], 26, seed + 16, 26) + snowCap([PA[0] + 3, PA[1] - 2], [PR[0] + 14, PR[1] - 4], 26, seed + 17, 26);
  // the bell, hanging in the opening; the rope hangs from the clapper and swings after it
  const ang = sw * 38, bl = bell({ x: 712, y: 408, W: 50, ang, seed: seed + 5, beam: false, clapLag: sw * 10 });
  s += bl.svg;
  if (!o.noRope) s += rope(bl.clap.x, bl.clap.y, o.ropeLen ?? 585 - bl.clap.y, -sw * 22 + Math.sin(t * 1.3) * 1.2, 7.5, seed + 6);
  // the step + snow at the foot of the porch
  s += `<path d="${poly([[606, G0 - 4], [818, G0 - 4], [826, G0 + 22], [598, G0 + 22]])}" fill="${M.tarL}" stroke="${E.ink}" stroke-width="${lw(4)}" stroke-linejoin="round"/>` + lump(712, G0 - 2, 220, 16, seed + 30) + lump(600, G0 + 24, 90, 20, seed + 31) + lump(830, G0 + 24, 120, 24, seed + 32);
  s += lump(960, G0 + 36, 240, 34, seed + 33) + lump(1130, G0 + 24, 180, 30, seed + 34) + lump(560, G0 + 8, 70, 22, seed + 35);
  s += shrub(1040, G0 - 20, 112, seed + 40, -1) + shrub(1090, G0 - 10, 80, seed + 44, -1);
  KW = 1; return { svg: s + `</g>`, bell: { x: o.x + (712 - KO[0]) * s0, y: o.y + (408 - KO[1]) * s0, w: 50 * s0 }, ropeAt: { x: bl.clap.x, y: bl.clap.y } };
}
// church placed by the plan's box (x, y centre, w, h of the 520 x 900 box; step at x - 88 sc, y - 450 sc + 576 sc)
export const churchBox = (b, o = {}) => { const sc = b.w / 520; return church({ ...o, s: sc, x: b.x - 88 * sc, y: b.y - b.h / 2 + 576 * sc }); };
// ---------- the small far church on its hill (key-I8): long wall with 3 lit windows, bell tower right, bell + rope in the belfry. box = the plan's church box
export function farChurch(b, o = {}) {
  const u = b.w / 270, bx = b.x - b.w / 2, by = b.y - b.h / 2, seed = o.seed ?? 4, sw = o.swing ?? 0, pull = o.pull ?? 0; KW = clamp(Math.pow(1 / u, 0.5), 1, 1.5);
  const X = (x) => n(bx + x * u), Y = (y) => n(by + y * u), pt = (a) => a.map((p) => [bx + p[0] * u, by + p[1] * u]);
  let s = `<path d="${sm(pt([[-40, 300], [30, 268], [130, 256], [250, 262], [330, 250], [330, 400], [-40, 400]]), true, 0.5)}" fill="${M.snow}"/>` + stroke(sm(pt([[-40, 300], [30, 268], [130, 256], [250, 262], [330, 250]]), false, 0.5), 4, 0.8);
  const wall = pt([[0, 252], [0, 170], [136, 170], [136, 252]]), roof = pt([[-10, 174], [34, 134], [104, 134], [146, 174]]), tw = pt([[126, 252], [126, 112], [206, 112], [206, 252]]), tr = pt([[116, 116], [166, 52], [216, 116]]);
  s += `<path d="${poly(wall)}" fill="${M.tar}"/><path d="${poly(pt([[0, 170], [136, 170], [136, 190], [0, 190]]))}" fill="${M.blackD}" opacity=".5"/>` + stroke(poly(wall), 4.4) + `<path d="${poly(tw)}" fill="${M.tar}"/><path d="${poly(pt([[126, 112], [150, 112], [150, 252], [126, 252]]))}" fill="${M.tarL}" opacity=".5"/>` + stroke(poly(tw), 4.4);
  for (let i = 0; i < 3; i++) { const wx = 16 + i * 38, d = `M${X(wx)},${Y(232)} V${Y(200)} Q${X(wx + 8)},${Y(190)} ${X(wx + 16)},${Y(200)} V${Y(232)}Z`; s += `<path d="${d}" fill="${M.win}" stroke="${E.ink}" stroke-width="${lw(3)}"/><path d="M${X(wx + 8)},${Y(194)} V${Y(232)}" stroke="${E.ink}" stroke-width="${lw(1.6)}"/>`; }
  // belfry opening with the bell
  s += `<path d="${poly(pt([[145, 122], [187, 122], [187, 172], [145, 172]]))}" fill="${M.blackD}" stroke="${E.ink}" stroke-width="${lw(3)}"/>`;
  const bl = bell({ x: bx + 166 * u, y: by + 126 * u, W: 22 * u, ang: sw * 38, beam: false, seed: seed + 2 }); s += bl.svg;
  s += `<path d="${poly(roof)}" fill="${M.snow}"/><path d="${poly(pt([[-4, 170], [36, 138], [102, 138], [140, 170]]))}" fill="${M.snowL}"/>` + stroke(poly(roof), 4.4) + `<path d="${poly(tr)}" fill="${M.snow}"/><path d="${poly(pt([[124, 112], [166, 60], [190, 82], [166, 112]]))}" fill="${M.snowL}"/>` + stroke(poly(tr), 4.4);
  s += `<path d="${poly(pt([[162, 6], [170, 6], [170, 54], [162, 54]]))}" fill="${M.trim}" stroke="${E.ink}" stroke-width="${lw(2.6)}"/><path d="${poly(pt([[150, 18], [182, 18], [182, 25], [150, 25]]))}" fill="${M.trim}" stroke="${E.ink}" stroke-width="${lw(2.6)}"/>`;
  s += lump(bx + 70 * u, by + 256 * u, 150 * u, 12 * u, seed + 5) + lump(bx + 190 * u, by + 258 * u, 120 * u, 14 * u, seed + 6);
  // the rope leaves the belfry and hangs outside the tower to the girl's hand
  const hand = o.hand ?? { x: bx + 196 * u, y: by + 248 * u }, sx = bx + 206 * u, jerk = pull * Math.sin((o.t ?? 0) * 6) * 5;
  s += stroke(`M${n(bl.clap.x)},${n(bl.clap.y)} Q${n(sx + 6)},${n(by + 150 * u)} ${n(sx + 2 + jerk)},${n(by + 176 * u)} T${n(hand.x + jerk)},${n(hand.y)}`, 5.4, 1, M.linen);
  KW = 1; return s + `</g>`.slice(0, 0);
}
export const VIEW_ST = { PORCH: { swing: 0 }, PULL: {}, BELL: {}, DRAG: {}, FIST: { u: 0 }, MOUND: { lift: 0, hand: 0 }, TWO: { lift: 0.7, hand: 1, lamp: { level: 1 } }, STAND: {}, MUTE: {}, STEP: { side: "in" }, WEAR: { grave: 0 }, PRINTS: { prints: 1, lamp: 1 }, LAST: { pull: 0 } };
const CL = {
  PORCH: [[150, 212, 260, 30], [560, 330, 440, 30], [870, 215, 340, 34], [250, 420, 330, 26]],
  LAST: [[130, 70, 220, 24], [620, 40, 260, 22], [1025, 170, 240, 26], [960, 737, 130, 16], [1000, 850, 140, 18]],
};
const out = (back, front = "", over = "", mid = "") => ({ back, mid, front, over });
// ---------- PORCH: key-I4 moved 140 px down: church right, open double grave in front
function porch(t, st) {
  const a = V.PORCH.at, wind = st.wind ?? -0.1; let b = sky({ moon: a.moon, t, clouds: CL.PORCH, y1: 900 });
  b += ground(612, { rows: 3, y1: 820, seed: 5 }) + shrub(60, 700, 210, 3, 1) + shrub(150, 690, 170, 9, 1) + shrub(250, 676, 120, 13, 1) + shrub(20, 718, 150, 19, 1);
  const ch = churchBox(a.church, { swing: st.swing ?? 0, t }); b += ch.svg;
  b += ground(800, { rows: 6, y1: 1960, seed: 12 });
  for (const [x, y, h, l, sd] of [[104, 933, 255, -14, 1], [232, 776, 88, 9, 2], [72, 1240, 190, -12, 3], [552, 1180, 150, 10, 4], [1030, 893, 150, 14, 5]]) b += cross(x, y, h, l, sd * 7);
  const g = grave("open", { t, seed: 11 }); b += g.back;
  const front = g.front + snowfall(t, { n: 30, wind, depth: 2, seed: 19 });
  b += snowfall(t, { n: 30, wind, depth: 0, seed: 31 });
  return { ...out(b, front, DR.lightBlobs(712, 790, [120, 70], E.halo, [0.07, 0.1], 5, 0.4)), at: { ...a, bell: ch.bell, ropeAt: ch.ropeAt } };
}
// ---------- LAST: key-I8's ground under DP.MOON; the open grave lower left, the church hill at the right, snow driving to the left
function last(t, st) {
  const a = V.LAST.at, pull = clamp(st.pull ?? 0), wind = st.wind ?? -(0.3 + 1.7 * pull); let b = sky({ moon: DP.MOON, t, clouds: CL.LAST, y1: 1300 });
  b += `<path d="${sm([[-90, 1280], [200, 1230], [480, 1226], [700, 1190], [900, 1160], [1170, 1120], [1170, 1500], [-90, 1500]], true, 0.5)}" fill="${M.snowS}"/>` + stroke(sm([[-90, 1280], [200, 1230], [480, 1226], [700, 1190], [900, 1160], [1170, 1120]], false, 0.5), 4, 0.8);
  b += farChurch(a.church, { swing: st.swing ?? swingAt(t, 0.9, 0.5 + pull), pull, t, hand: { x: a.s.x - 8, y: a.s.y - 28 } }) + "</g>".slice(0, 0);
  b += ground(1210, { rows: 6, y1: 1960, seed: 31, wide: 2.3, humps: 4 });
  for (let i = 0; i < 4; i++) { const x = 770 + i * 22; b += `<path d="${poly([[x, 1180], [x + 9, 1180], [x + 9, 1230], [x, 1230]])}" fill="${M.trim}" stroke="${E.ink}" stroke-width="3"/>`; }
  b += DR.blades(560, 1100, 1410, 80, 12, 8, [M.snowS, M.birchL], -0.5 - pull * 0.4) + DR.blades(640, 1100, 1560, 110, 12, 18, [M.snowS, M.birchL], -0.5 - pull * 0.4) + DR.blades(700, 1100, 1780, 130, 10, 28, [M.snowS, M.birchL], -0.6 - pull * 0.5);
  for (let i = 0; i < 18; i++) { const x = ((hash(i * 3.1) * 1300 - (t * (90 + 220 * pull)) * (0.5 + hash(i))) % 1300 + 1300) % 1300 - 100, y = lerp(1280, 1900, hash(i * 7.7)), L = 110 + 190 * hash(i * 2.3); b += `<path d="M${n(x)},${n(y)} q${n(-L / 2)},${n(-6 - 10 * hash(i))} ${n(-L)},${n(-4 + 12 * hash(i * 5))}" fill="none" stroke="${i % 2 ? M.snowL : M.snowS}" stroke-width="${n(3 + 4 * hash(i * 9))}" stroke-linecap="round" opacity=".6"/>`; }
  const g = grave("openAgain", { x: a.grave.x, y: a.grave.y, w: a.grave.w, h: a.grave.h, t, pillows: a.pillows.map((p, i) => ({ x: p.x, y: p.y, w: p.w, pressed: p.pressed ? 1 : 0 })), seed: 15 });
  b += g.back + snowfall(t, { n: 60, wind, depth: 0, seed: 5 });
  return { ...out(b, g.front + snowfall(t, { n: 70, wind, depth: -1, seed: 9 })), at: { ...a, ropeEnd: { x: a.s.x - 8, y: a.s.y - 28 } } };
}
// ---------- stone step with snow dust, frost and a crack
function stoneStep(x, y, w, h, seed) {
  const top = [[x - w / 2 + 24, y - h / 2], [x + w / 2 - 24, y - h / 2], [x + w / 2, y + h * 0.05], [x - w / 2, y + h * 0.05]], face = [[x - w / 2, y + h * 0.05], [x + w / 2, y + h * 0.05], [x + w / 2 - 14, y + h / 2], [x - w / 2 + 14, y + h / 2]], id = uid("st");
  let s = `<path d="${poly(face)}" fill="${M.tar}"/><path d="${poly(top)}" fill="${mix(M.tarL, M.birchL, 0.4)}"/>`;
  s += `<clipPath id="${id}"><path d="${poly(top)}"/><path d="${poly(face)}"/></clipPath><g clip-path="url(#${id})">` + patches([x - w / 2, y - h / 2, x + w / 2, y + h / 2], [M.birchL, M.tar, M.snowS], seed, 6, 0.28) + dabs([x - w / 2, y - h / 2, x + w / 2, y + h / 2], 26, seed + 4, [M.tarL, M.blackD], 40, 5, 0.4);
  s += `<path d="M${n(x - w * 0.12)},${n(y - h * 0.5)} l${n(10)},${n(h * 0.3)} l${n(-14)},${n(h * 0.25)} l${n(22)},${n(h * 0.3)}" stroke="${E.ink}" stroke-width="3" fill="none" opacity=".7"/></g>` + stroke(poly(top), 4.6) + stroke(poly(face), 4.6);
  s += lump(x - w * 0.3, y - h * 0.46, w * 0.22, h * 0.2, seed + 1) + lump(x + w * 0.34, y - h * 0.46, w * 0.26, h * 0.24, seed + 2) + lump(x + w * 0.02, y - h * 0.5, w * 0.14, h * 0.12, seed + 3);
  return s + `<path d="M${n(x - w / 2 + 40)},${n(y + h * 0.5)} q20,16 34,0 q18,-18 30,2" fill="none" stroke="${M.iceL}" stroke-width="5" stroke-linecap="round" opacity=".7"/>`;
}
// ---------- the plank door wall seen through a ragged gap (STAND, MUTE): returns the FRONT layer
const GAP = [[260, 330], [330, 290], [420, 335], [520, 300], [640, 345], [720, 300], [830, 360], [852, 520], [828, 700], [872, 900], [842, 1100], [862, 1300], [822, 1500], [850, 1700], [760, 1744], [600, 1712], [440, 1746], [250, 1702], [228, 1500], [270, 1300], [212, 1100], [250, 900], [198, 700], [240, 500]];
export function planks(o = {}) {
  const sx = o.sx ?? 1, sy = o.sy ?? 1, seed = o.seed ?? 6, gp = GAP.map((p, i) => [540 + (p[0] - 540) * sx + J(seed + i * 3, 6), 980 + (p[1] - 980) * sy + J(seed + i * 5, 6)]), gd = poly(gp), id = uid("pk");
  let s = `<clipPath id="${id}" clip-rule="evenodd"><path clip-rule="evenodd" d="M-70,-70 H1150 V1990 H-70Z ${gd}"/></clipPath><g clip-path="url(#${id})"><rect x="-70" y="-70" width="1220" height="2060" fill="${M.tar}"/>`;
  let x = -70, i = 0; while (x < 1150) {
    const w = 128 + hash(seed + i * 7) * 60, tone = hash(seed + i * 11);
    s += `<rect x="${n(x)}" y="-70" width="${n(w)}" height="2060" fill="${tone < 0.35 ? M.blackD : tone < 0.7 ? M.tar : mix(M.tar, M.tarL, 0.35)}"/><rect x="${n(x + w * 0.06)}" y="-70" width="${n(w * 0.12)}" height="2060" fill="${M.tarL}" opacity="${n(0.25 + 0.3 * hash(seed + i))}"/>`;
    for (let k = 0; k < 9; k++) { const gx = x + w * (0.1 + 0.8 * hash(seed + i * 13 + k)), gy = lerp(-60, 1800, hash(seed + i * 17 + k)), L = 160 + 360 * hash(seed + i * 19 + k); s += `<path d="M${n(gx)},${n(gy)} q${n(J(seed + k + i, 7))},${n(L / 2)} ${n(J(seed + k * 3 + i, 9))},${n(L)}" fill="none" stroke="${M.blackD}" stroke-width="${n(2.4 + 3 * hash(seed + k))}" stroke-linecap="round" opacity=".55"/><path d="M${n(gx + 6)},${n(gy + 10)} q${n(J(seed + k + i, 7))},${n(L / 2)} ${n(J(seed + k * 3 + i, 9))},${n(L - 20)}" fill="none" stroke="${M.tarL}" stroke-width="2.4" stroke-linecap="round" opacity=".4"/>`; }
    if (hash(seed + i * 23) > 0.4) { const kx = x + w * (0.3 + 0.4 * hash(seed + i * 29)), ky = 200 + hash(seed + i * 31) * 1500; s += `<ellipse cx="${n(kx)}" cy="${n(ky)}" rx="${n(16 + 8 * hash(seed + i))}" ry="${n(30 + 14 * hash(seed + i + 3))}" fill="${M.blackD}" stroke="${E.ink}" stroke-width="4"/><ellipse cx="${n(kx)}" cy="${n(ky)}" rx="8" ry="17" fill="${M.tar}" stroke="${E.ink}" stroke-width="2.6" opacity=".8"/>`; }
    s += `<path d="M${n(x)},-70 V1990" stroke="${E.ink}" stroke-width="9" opacity=".9"/><path d="M${n(x + 5)},-70 V1990" stroke="${M.tarL}" stroke-width="2.4" opacity=".35"/>`;
    x += w; i++;
  }
  // two battens across (they hold the boards), with nails: one big nail head that catches the moon
  for (const by of [560, 1560]) { const bp = poly([[-70, by - 62], [1150, by - 70], [1150, by + 70], [-70, by + 64]]); s += `<path d="${bp}" fill="${M.crossD}" stroke="${E.ink}" stroke-width="7" stroke-linejoin="round"/><path d="M-70,${by - 50} L1150,${by - 56}" stroke="${M.tarL}" stroke-width="5" opacity=".5"/>`;
    for (let k = 0; k < 14; k++) s += `<path d="M${n(-60 + hash(seed + by + k) * 1200)},${n(by + J(seed + k, 30))} l${n(60 + 90 * hash(seed + k + 5))},${n(J(seed + k + 7, 6))}" stroke="${M.blackD}" stroke-width="4" stroke-linecap="round" opacity=".6"/>`; }
  for (const [nx, ny] of [[90, 560], [90, 1560], [1000, 560], [1000, 1560], [130, 1010]]) s += `<circle cx="${nx}" cy="${ny}" r="${nx === 130 ? 17 : 12}" fill="${M.iron}" stroke="${E.ink}" stroke-width="5"/><circle cx="${nx - 4}" cy="${ny - 5}" r="${nx === 130 ? 6 : 4}" fill="${M.ironL}"/><path d="M${nx - 3},${ny + 16} l3,${nx === 130 ? 60 : 38}" stroke="${M.blackD}" stroke-width="5" opacity=".5"/>`;
  s += `</g>`;
  // the gap's own edge: the thickness of the wood (dark), the ink, the moon catching splintered corners, a few splinters
  s += `<path d="${gd}" fill="none" stroke="${M.blackD}" stroke-width="26" stroke-linejoin="miter"/><path d="${gd}" fill="none" stroke="${E.ink}" stroke-width="8" stroke-linejoin="round"/>`;
  gp.forEach((p, k) => { const q = gp[(k + 1) % gp.length]; if (hash(seed + k * 7) > 0.35) s += `<path d="M${P2(p)}L${P2(q)}" stroke="${E.moonRim}" stroke-width="3" opacity="${n(0.35 + 0.4 * hash(seed + k))}" transform="translate(${p[0] < 540 ? 9 : -9},3)"/>`; if (hash(seed + k * 13) > 0.5) { const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, ix = p[0] < 540 ? 1 : -1; s += `<path d="${poly([[mx, my - 10], [mx + ix * (26 + 20 * hash(seed + k)), my + 2], [mx, my + 12]])}" fill="${M.blackD}" stroke="${E.ink}" stroke-width="3.4" stroke-linejoin="round"/>`; } });
  return s;
}
// ---------- wet bare footprints: one clear, simple shape, toes unmistakable, water inside, frost round it. (x, y) = centre, a = deg of the walking direction (0 = up the picture), left = left foot
export function footprint(x, y, a, left, k = 1, seed = 1, alpha = 1) {
  const sd = left ? -1 : 1, T = (p) => [p[0] * sd, p[1]];   // left foot: big toe on the right (inner) side
  const sole = [[0, 64], [17, 56], [20, 38], [14, 14], [24, -12], [29, -28], [-29, -26], [-27, -6], [-20, 14], [-20, 40], [-15, 56]].map(T);
  const toes = [[17, -47, 12.5], [3, -56, 8.6], [-7.5, -54, 7.8], [-16, -49, 7], [-23, -41, 6.2]].map(([a2, b2, r2]) => [a2 * sd, b2, r2]);
  const ring = sm(sole.map((p) => [p[0] * 1.32, p[1] * 1.16 - 3]), true, 0.5);
  let s = `<g transform="translate(${n(x)},${n(y)}) rotate(${n(a)}) scale(${n(k)})" opacity="${n(alpha)}">`;
  s += `<path d="${ring}" fill="${M.snowD}" opacity=".6"/><path d="${ring}" fill="none" stroke="${E.white}" stroke-width="4.4" stroke-dasharray="3 7" stroke-linecap="round" opacity=".95"/>`;
  s += `<path d="${sm(sole, true, 0.5)}" fill="${M.wet}"/>` + toes.map(([cx, cy, r]) => `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(r)}" ry="${n(r * 1.12)}" fill="${M.wet}"/>`).join("");
  s += `<path d="${sm(sole.map((p) => [p[0] * 0.6, p[1] * 0.78 + 8]), true, 0.5)}" fill="${M.wetL}" opacity=".85"/><ellipse cx="${n(-6 * sd)}" cy="48" rx="9" ry="6" fill="${M.runL}" opacity=".6"/><ellipse cx="${n(8 * sd)}" cy="-12" rx="11" ry="7" fill="${M.run}" opacity=".5"/>` + toes.map(([cx, cy, r]) => `<ellipse cx="${n(cx - r * 0.2)}" cy="${n(cy - r * 0.2)}" rx="${n(r * 0.4)}" ry="${n(r * 0.35)}" fill="${M.wetL}" opacity=".7"/>`).join("");
  s += stroke(sm(sole, true, 0.5), 2.6, 0.9, M.snowD);
  // droplets thrown backwards from the heel
  s += `<ellipse cx="${n(6 * sd)}" cy="82" rx="4" ry="5" fill="${M.wet}"/><ellipse cx="${n(-10 * sd)}" cy="94" rx="3" ry="3.6" fill="${M.wet}"/>`;
  return s + `</g>`;
}
export function printsPlan(u) {
  const P = V.PRINTS.at.prints, out = [];
  P.forEach((p, i) => { const q = i <= 3 ? (i === 3 ? [P[3][0] - P[2][0], P[3][1] - P[2][1]] : [P[i + 1][0] - p[0], P[i + 1][1] - p[1]]) : (i === 4 ? [P[5][0] - p[0], P[5][1] - p[1]] : i === 7 ? [p[0] - P[6][0], p[1] - P[6][1]] : [P[i + 1][0] - p[0], P[i + 1][1] - p[1]]);
    const a = Math.atan2(q[0], -q[1]) * 180 / Math.PI, left = i % 2 === 0, off = (left ? -1 : 1) * 12, ax = a * Math.PI / 180;
    out.push({ x: p[0] + Math.cos(ax) * off, y: p[1] + Math.sin(ax) * off, a, left, alpha: clamp((u - i / 8 * 0.86) / 0.09) }); });
  return out;
}
// ---------- shared scene pieces
const farCrosses = (list, seed) => list.map(([x, y, h, l], i) => cross(x, y, h, l, seed + i * 5)).join("");
const SN = (t, st, o = {}) => snowfall(t, { wind: st.wind ?? -0.12, ...o });
// the right-hand porch: dark opening, golden lintel + snow eave above, post, board wall (PULL)
function porchEdge(t, st, ang, grab) {
  const a = V.PULL.at; let s = "";
  const wall = poly([[880, 330], [1150, 330], [1150, 1520], [880, 1520]]);
  s += `<path d="${poly([[1010, 330], [1150, 330], [1150, 1520], [1010, 1520]])}" fill="${M.tar}"/><path d="${poly([[880, 330], [1010, 330], [1010, 1500], [880, 1500]])}" fill="${M.blackD}"/>`;
  const id = uid("pe"); s += `<clipPath id="${id}"><path d="${wall}"/></clipPath><g clip-path="url(#${id})">`;
  for (let i = 0; i < 10; i++) { const x = lerp(880, 1150, i / 9) + J(sdf(i), 2); s += `<path d="M${n(x)},330 V1520" stroke="${E.ink}" stroke-width="3" opacity=".6"/>`; }
  s += `<rect x="1090" y="330" width="70" height="1200" fill="${M.tarL}" opacity=".35"/>` + patches([880, 330, 1150, 1500], [M.tarL, M.blackD], 3, 4, 0.22) + `<rect x="880" y="330" width="130" height="150" fill="#0a081a" opacity=".5"/></g>`;
  // post (trim white) with shade side, capital + base
  s += `<path d="${poly([[1008, 300], [1092, 300], [1092, 1500], [1008, 1500]])}" fill="${M.trim}"/><path d="${poly([[1062, 300], [1092, 300], [1092, 1500], [1062, 1500]])}" fill="${M.snowS}" opacity=".75"/><path d="${poly([[1008, 300], [1030, 300], [1030, 1500], [1008, 1500]])}" fill="${M.snowL}" opacity=".5"/>` + stroke(poly([[1008, 300], [1092, 300], [1092, 1500], [1008, 1500]]), 7) + dabs([1010, 340, 1090, 1480], 14, 9, [M.snowS], 70, 4, 0.4);
  s += `<path d="${poly([[990, 1470], [1110, 1470], [1114, 1520], [986, 1520]])}" fill="${M.trim}" stroke="${E.ink}" stroke-width="6" stroke-linejoin="round"/><path d="${poly([[992, 276], [1110, 276], [1106, 326], [996, 326]])}" fill="${M.trim}" stroke="${E.ink}" stroke-width="6" stroke-linejoin="round"/>`;
  // lintel with the golden stripe, the snow eave above with a barge board and dots
  s += `<path d="${poly([[860, 300], [1150, 290], [1150, 350], [860, 356]])}" fill="${M.trim}"/><path d="${poly([[860, 326], [1150, 320], [1150, 338], [860, 342]])}" fill="${M.gold}"/>` + stroke(poly([[860, 300], [1150, 290], [1150, 350], [860, 356]]), 6);
  s += `<path d="${sm([[830, 270], [850, 190], [940, 130], [1150, 90], [1150, 260]], true, 0.5)}" fill="${M.snow}"/><path d="${sm([[836, 220], [870, 168], [960, 124], [1150, 92], [1150, 150], [940, 190], [860, 240]], true, 0.5)}" fill="${M.snowL}"/>` + stroke(sm([[830, 270], [850, 190], [940, 130], [1150, 90]], false, 0.5), 6);
  s += barge([840, 262], [1150, 250], 16, 7) + snowCap([836, 250], [1150, 238], 40, 8, 40);
  // the rope: from the beam, swinging after the bell, pulled toward her hand when ropeGrab
  const x0 = 1000, y0 = 330, len = 1000 - y0 + 60, bend = grab > 0 ? [x0 - 70 * grab, 0] : null;
  s += rope(x0, y0, len, ang, 22, 5, bend);
  const q = (a.rope.y1 - 250 - y0) / len, gy = st.gripY ?? 800, qg = (gy - y0) / len;
  return { svg: s, ropeAt: { x: x0 + Math.sin(ang * Math.PI / 180) * len * Math.pow(qg, 1.6) * 0.55 + (bend ? bend[0] - x0 : 0) * Math.pow(qg, 2.2), y: gy } };
}
const sdf = (i) => 40 + i * 3.7;
function pull(t, st) {
  const a = V.PULL.at, swing = st.swing ?? swingAt(t, 1.25, 0.6), grab = clamp(st.ropeGrab ?? 0);
  let b = sky({ moon: { x: 170, y: 430, r: 95 }, t, clouds: [[260, 250, 380, 30], [700, 340, 300, 24], [150, 640, 260, 22]], y1: 1200 });
  b += ground(1100, { rows: 6, y1: 1960, seed: 8 });
  b += farCrosses([[330, 1190, 100, -10], [560, 1150, 70, 8], [820, 1170, 90, -6], [60, 1350, 190, -12]], 3);
  const pe = porchEdge(t, st, -swing * 6, grab); b += pe.svg;
  b += lump(1000, 1530, 340, 70, 5) + lump(860, 1560, 300, 60, 6);
  return { ...out(b, SN(t, st, { n: 44, depth: 2, seed: 19 }), DR.lightBlobs(940, 1300, [200, 120], E.halo, [0.04, 0.05], 5, 0.5)), at: { ...a, ropeAt: pe.ropeAt } };
}
// ---------- BELL: from below into the porch gable
function bellView(t, st) {
  const a = V.BELL.at, per = st.per ?? 1.25, amp = st.amp ?? 1, sw = st.swing ?? swingAt(t, per, amp), seed0 = 12;
  let b = sky({ moon: { x: 210, y: 1560, r: 120 }, t, clouds: [[700, 1350, 360, 26], [300, 1750, 300, 22]], y1: 2000 });
  b += ground(1780, { rows: 2, y1: 1990, seed: 4 });
  // the gable's inner face: vertical boards, rafters, collar beam, headstock
  const apex = [560, -120], face = [apex, [1160, 1230], [-80, 1230]], id = uid("bg");
  b += `<path d="${poly(face)}" fill="${M.tar}"/><clipPath id="${id}"><path d="${poly(face)}"/></clipPath><g clip-path="url(#${id})">`;
  for (let i = 0; i < 17; i++) { const x = -80 + i * 78 + J(seed0 + i, 3); b += `<rect x="${n(x)}" y="-130" width="${n(40 + 30 * hash(seed0 + i))}" height="1400" fill="${i % 3 ? M.tar : M.blackD}" opacity=".9"/><path d="M${n(x)},-130 V1260" stroke="${E.ink}" stroke-width="5" opacity=".8"/><path d="M${n(x + 10)},-130 q${n(J(seed0 + i * 3, 6))},500 ${n(J(seed0 + i * 5, 8))},1300" stroke="${M.tarL}" stroke-width="3" fill="none" opacity=".5"/>`; }
  b += patches([-80, -120, 1160, 1230], [M.tarL, M.blackD], seed0, 5, 0.25) + dabs([0, 100, 1080, 1200], 40, seed0 + 4, [M.blackD, M.tarL], 120, 6, 0.4);
  // rafters: thick wooden beams along both slopes
  for (const sd of [-1, 1]) for (const k of [0.2, 0.62]) { const x1 = 560 + sd * (600 * k + 0), x2 = 560 + sd * (600 * (k + 0.38)), bm = [[560 + sd * 6, -120], [560 + sd * 70, -120], [x2 + 70 * sd, 1230], [x2 - 14 * sd, 1230]]; b += `<path d="${poly(bm)}" fill="${M.cross}" stroke="${E.ink}" stroke-width="8" stroke-linejoin="round" opacity="${k < 0.3 ? 0.0 : 1}"/>`; }
  b += `</g>`;
  for (const sd of [-1, 1]) { const bm = [[560, -140], [560 + sd * 74, -140], [560 + sd * 640 + sd * 50, 1230], [560 + sd * 560, 1230]], bd = poly(bm); b += `<path d="${bd}" fill="${M.cross}"/><path d="${poly([[560, -140], [560 + sd * 22, -140], [560 + sd * 590, 1230], [560 + sd * 560, 1230]])}" fill="${M.crossD}" opacity=".55"/>` + stroke(bd, 8) + dabs([0, 0, 1080, 1100], 0, 1, [M.crossD]); }
  b += stroke(poly(face), 9);
  // collar beam + headstock (the bell hangs from it) with snow on the top edge
  const beam = (y0, y1, x0, x1, sd) => { const p = poly([[x0, y0], [x1, y0 - 8], [x1, y1], [x0, y1 + 6]]); let r = `<path d="${p}" fill="${M.cross}"/><path d="${poly([[x0, y1 - 20], [x1, y1 - 20], [x1, y1], [x0, y1 + 6]])}" fill="${M.crossD}"/>` + dabs([x0, y0, x1, y1], 18, sd, [M.crossD, M.tarL], 120, 4, 0.5) + stroke(p, 8);
    for (let i = 0; i < 5; i++) r += lump(lerp(x0 + 40, x1 - 40, (i + hash(sd + i)) / 5), y0 - 6, 110 + 80 * hash(sd + i * 3), 26 + 16 * hash(sd + i * 7), sd + i * 11); return r; };
  b += beam(420, 500, 110, 1030, 3) + beam(600, 690, 60, 1030, 8);
  // iron straps
  for (const x of [330, 790]) b += `<path d="${poly([[x - 16, 600], [x + 16, 600], [x + 16, 700], [x - 16, 700]])}" fill="${M.iron}" stroke="${E.ink}" stroke-width="5"/><circle cx="${x}" cy="620" r="6" fill="${M.ironL}"/><circle cx="${x}" cy="680" r="6" fill="${M.ironL}"/>`;
  // posts + the arch trim framing the open night below
  b += `<path d="${poly([[-70, 1130], [120, 1130], [120, 1990], [-70, 1990]])}" fill="${M.trim}"/><path d="${poly([[70, 1130], [120, 1130], [120, 1990], [70, 1990]])}" fill="${M.snowS}" opacity=".7"/>` + stroke(poly([[-70, 1130], [120, 1130], [120, 1990], [-70, 1990]]), 8);
  b += `<path d="${poly([[960, 1130], [1150, 1130], [1150, 1990], [960, 1990]])}" fill="${M.trim}"/><path d="${poly([[1100, 1130], [1150, 1130], [1150, 1990], [1100, 1990]])}" fill="${M.snowS}" opacity=".7"/>` + stroke(poly([[960, 1130], [1150, 1130], [1150, 1990], [960, 1990]]), 8);
  b += `<path d="${poly([[-70, 1170], [1150, 1170], [1150, 1252], [-70, 1252]])}" fill="${M.trim}"/><path d="${poly([[-70, 1208], [1150, 1208], [1150, 1226], [-70, 1226]])}" fill="${M.gold}"/>` + stroke(poly([[-70, 1170], [1150, 1170], [1150, 1252], [-70, 1252]]), 8);
  b += `<path d="M-70,1252 ${scal(-70, 1252, 1150, 1252, 40, 14, 9, 1)} L1150,1252Z" fill="${M.trim}" stroke="${E.ink}" stroke-width="6"/>`;
  // the bell, big, swinging; rope from the clapper to the bottom edge, lagging; moonlight comes from the lower left
  const ang = sw * 38, bl = bell({ x: a.bell.x, y: 668, W: a.bell.w, ang, seed: 5, below: true, beam: false, clapLag: sw * 14 });
  b += bl.svg + rope(bl.clap.x, bl.clap.y, 1990 - bl.clap.y, -sw * 12, 30, 4);
  // snow shaken from the beam at every stroke (swing extremes at t = per * (0.25 + k / 2))
  let sn = ""; for (let k = Math.max(0, Math.floor(t / per * 2 - 0.25) - 1); k <= Math.floor(t / per * 2 - 0.25) + 1; k++) { const age = t - per * (0.25 + k / 2); if (age < 0 || age > 1.3) continue;
    for (let i = 0; i < 14; i++) { const x = lerp(260, 860, hash(k * 7 + i)), y = 600 + (age * 360 + age * age * 520) * (0.6 + 0.6 * hash(k + i * 3)), r = 5 + 9 * hash(k * 3 + i * 5); sn += `<path d="${blob(x + J(k + i, 40) * age, y, r * 1.2, r, k * 13 + i, 0.3, 7)}" fill="${M.snowL}" stroke="${E.ink}" stroke-width="2.4" opacity="${n(clamp(1.3 - age) )}"/>`; } }
  return { ...out(b, sn + snowfall(t, { n: 40, wind: -0.1, depth: 2, seed: 8 }), `<path d="${sm(blobPts(300, 900, 130, 260, 5, 0.1, 12), true, 0.5)}" fill="${E.moonRim}" opacity=".07" style="mix-blend-mode:screen"/>`), at: { ...a, clapper: bl.clap, ropeTop: bl.clap } };
}
// ---------- DRAG: wide, grave left, church right
function drag(t, st) {
  const a = V.DRAG.at; let b = sky({ moon: { x: 250, y: 330, r: 100 }, t, clouds: [[150, 220, 280, 30], [650, 290, 400, 28], [250, 460, 300, 26]], y1: 900 });
  b += ground(740, { rows: 3, y1: 940, seed: 2 }) + shrub(40, 800, 180, 3, 1) + shrub(150, 790, 130, 9, 1);
  const ch = churchBox(a.church, { swing: st.swing ?? swingAt(t, 1.0, 0.9), t }); b += ch.svg;
  b += ground(930, { rows: 6, y1: 1960, seed: 14 });
  b += farCrosses([[560, 1010, 130, -9], [120, 1090, 150, 12], [640, 1280, 170, 8], [1010, 1130, 120, -10]], 7);
  const g = grave("open", { ...a.grave, t, seed: 17 }); b += g.back;
  return { ...out(b, g.front + SN(t, st, { n: 56, depth: 2, seed: 29 }) , DR.lightBlobs(830, 800, [110, 60], E.halo, [0.05, 0.08], 5, 0.4)), at: { ...a, bell: ch.bell, ropeAt: ch.ropeAt } };
}
// ---------- FIST: the edge of the grave, very close
function fist(t, st) {
  const a = V.FIST.at, e = grave("edge", { u: st.u ?? 0, t, fist: st.fist, seed: 31, edge: a.edge });
  let b = sky({ moon: { x: 860, y: 330, r: 110 }, t, clouds: [[200, 240, 300, 28], [700, 420, 340, 24]], y1: 700 });
  b += ground(600, { rows: 5, y1: 1180, seed: 6 }) + farCrosses([[210, 700, 80, -8], [640, 670, 60, 6], [900, 720, 90, 9]], 4);
  b += e.back;
  return { ...out(b, e.front + SN(t, st, { n: 30, depth: 2, seed: 3 }), "", e.cloth), at: { ...a, fist: e.at.fist } };
}
// ---------- MOUND / TWO: the lifting grave behind, crosses with snow caps, the sister's lamp as a warm pool on the snow
function mound(t, st, two) {
  const a = V[two ? "TWO" : "MOUND"].at, g0 = V.MOUND.at, lift = clamp(st.lift ?? 0), hand = clamp(st.hand ?? 0), lamp = { x: a.lamp?.x ?? 880, y: a.lamp?.y ?? 1100, level: 0, ...(st.lamp ?? {}) };
  const moonP = two ? { x: 900, y: 380, r: 90 } : g0.moon;
  let b = sky({ moon: moonP, t, clouds: two ? [[200, 250, 300, 28], [720, 330, 380, 26]] : [[500, 300, 420, 28], [880, 430, 300, 24], [200, 880, 260, 22]], y1: 1000 });
  const hz = two ? 820 : 760; b += ground(hz, { rows: 3, y1: hz + 160, seed: 3 }) + shrub(960, hz + 40, 150, 9, -1);
  b += ground(hz + 170, { rows: 6, y1: 1960, seed: 17 });
  b += farCrosses(two ? [[120, 930, 330, -12], [990, 900, 260, 10], [420, 880, 120, 6]] : [[g0.cross.x, 1030, 250, -11], [470, 820, 100, 7], [940, 810, 90, -8], [820, 930, 150, 9]], 5);
  const gr = two ? { x: 565, y: 1130, w: 280, h: 96 } : g0.mound, g = grave("lifting", { ...gr, u: lift, hand, t, seed: 19, handAt: two ? { x: 565, y: 1074 } : g0.hand });
  b += g.back;
  const L = lamp.level ?? 0;
  return { ...out(b, SN(t, st, { n: two ? 30 : 36, depth: 2, seed: 7 }), lampPool(lamp.x, lamp.y, L, t, two ? 520 : 460)), at: { ...a, handAt: g.at.hand } };
}
// ---------- STAND / MUTE: seen through the ragged gap in the door boards
function standView(t, st, mute) {
  const a = V[mute ? "MUTE" : "STAND"].at, sx = mute ? 1.22 : 1, sy = mute ? 0.95 : 1; let b;
  if (mute) {   // only sky, snowfall, a church by shape alone
    b = sky({ moon: { x: 250, y: 470, r: 110 }, t, clouds: [[300, 330, 380, 30], [760, 560, 360, 26], [170, 760, 300, 22]], y1: 1300 });
    b += ground(1180, { rows: 3, y1: 1500, seed: 9 });
    const c = church({ x: 790, y: 1160, s: 1.35, detail: 0, flat: 1, noRope: 1, swing: 0, t, seed: 3 }); b += `<g opacity=".78">${c.svg}</g><path d="${poly([[470, 740], [1160, 740], [1160, 1500], [470, 1500]])}" fill="${M.sky2}" opacity=".42"/>` + ground(1430, { rows: 3, y1: 1980, seed: 19 });
  } else {
    b = sky({ moon: a.moon, t, clouds: [[260, 280, 340, 28], [760, 380, 360, 26], [150, 800, 260, 22]], y1: 1000 });
    b += ground(780, { rows: 3, y1: 960, seed: 5 }) + shrub(90, 870, 150, 3, 1);
    b += churchBox(a.church, { swing: 0, t, detail: 1, noRope: 0 }).svg;
    b += ground(950, { rows: 6, y1: 1960, seed: 15 }) + farCrosses([[130, 1120, 160, -9], [930, 1100, 140, 8], [650, 1330, 180, 7]], 6);
  }
  return { ...out(b, planks({ sx, sy, seed: mute ? 7 : 6 }) + snowfall(t, { n: mute ? 40 : 28, wind: -0.1, depth: 2, seed: 41 }), "", ""), at: a };
}
// ---------- STEP: 21A from inside the open door | 21B (side "out") the house
function stepView(t, st) {
  const a = V.STEP.at, out_ = st.side === "out", lampL = st.lamp ?? 1; let b, front = "", over = "";
  if (!out_) {
    b = sky({ moon: a.moon, t, clouds: [[250, 300, 340, 28], [700, 400, 380, 24]], y1: 900 });
    b += ground(820, { rows: 3, y1: 1000, seed: 5 }) + shrub(960, 920, 130, 7, -1);
    b += churchBox(a.church, { swing: 0, t, detail: 1 }).svg;
    b += ground(980, { rows: 5, y1: 1700, seed: 13 }) + farCrosses([[110, 1090, 140, -11], [230, 1030, 90, 8], [350, 1000, 70, -6], [970, 1180, 120, 9]], 9);
    b += stoneStep(a.step.x, a.step.y, a.step.w, a.step.h, 4);
    // the door frame we look out of: jambs, lintel, threshold, lamp gold on the inner edges
    const wood = (p) => `<path d="${poly(p)}" fill="${M.cross}"/><path d="${poly(p.map((q) => [q[0] * 0.5 + 540 * 0.5 * 0, q[1]]))}" fill="none"/>`;
    const jl = [[-70, -70], [130, -70], [112, 1990], [-70, 1990]], jr = [[950, -70], [1150, -70], [1150, 1990], [968, 1990]];
    for (const [p, side] of [[jl, 1], [jr, -1]]) { const id = uid("jb"); front += `<path d="${poly(p)}" fill="${M.cross}"/><clipPath id="${id}"><path d="${poly(p)}"/></clipPath><g clip-path="url(#${id})"><rect x="${side > 0 ? -70 : 960}" y="-70" width="${side > 0 ? 130 : 200}" height="2060" fill="${M.crossD}"/>` + dabs([-70, 0, 1150, 1980], 0, 1, [M.crossD]) + `</g>`;
      for (let i = 0; i < 9; i++) front += `<path d="M${n(lerp(side > 0 ? -50 : 990, side > 0 ? 100 : 1130, hash(i * 3.3 + side)))},${n(lerp(0, 1700, hash(i * 5.1)))} q${n(J(i + side, 6))},260 ${n(J(i * 2 + side, 8))},500" stroke="${M.blackD}" stroke-width="${n(3 + 4 * hash(i))}" fill="none" stroke-linecap="round" opacity=".6"/>`;
      front += stroke(poly(p), 9);
      front += `<path d="M${side > 0 ? 126 : 972},-70 V1990" stroke="${M.win}" stroke-width="9" opacity="${n(0.8 * lampL)}"/><path d="M${side > 0 ? 112 : 986},-70 V1990" stroke="${M.flameCore}" stroke-width="3" opacity="${n(0.7 * lampL)}"/>`;
      front += `<path d="${poly(side > 0 ? [[104, -70], [190, -70], [150, 1990], [104, 1990]] : [[880, -70], [976, -70], [976, 1990], [930, 1990]])}" fill="${M.win}" opacity="${n(0.1 * lampL)}" style="mix-blend-mode:screen"/>`; }
    const th = [[-70, 1650], [1150, 1650], [1150, 1990], [-70, 1990]], tid = uid("th");
    front += `<path d="${poly(th)}" fill="${M.crossD}"/><clipPath id="${tid}"><path d="${poly(th)}"/></clipPath><g clip-path="url(#${tid})">` + patches([-70, 1650, 1150, 1990], [M.cross, M.blackD], 6, 5, 0.3) + `<path d="M-70,1740 H1150 M-70,1850 H1150" stroke="${E.ink}" stroke-width="6" opacity=".8"/>` + dabs([-70, 1650, 1150, 1990], 30, 5, [M.blackD, M.tarL], 120, 5, 0.4) + `</g>` + stroke(`M-70,1650 H1150`, 9) + `<path d="M130,1660 H950" stroke="${M.win}" stroke-width="10" opacity="${n(0.7 * lampL)}"/><path d="M130,1668 H950" stroke="${M.flameCore}" stroke-width="3" opacity="${n(0.6 * lampL)}"/>`;
    const lt = [[-70, -70], [1150, -70], [1150, 80], [-70, 100]]; front += `<path d="${poly(lt)}" fill="${M.crossD}" stroke="${E.ink}" stroke-width="9"/>`;
    over = DR.lightBlobs(540, 1560, [330, 210, 110], E.halo, [0.05, 0.07, 0.1], 5, 0.4);
  } else {
    b = sky({ moon: { x: 880, y: 160, r: 90 }, t, clouds: [[300, 120, 300, 24]], y1: 400 });
    // turf wall + turf roof with snow, a lit window, the open plank door and the lit doorway
    const wallP = sm([[-90, 330], [150, 300], [400, 330], [700, 300], [950, 320], [1170, 290], [1170, 1560], [-90, 1560]], true, 0.4), wid = uid("tw");
    b += `<path d="${wallP}" fill="${M.turf}"/><clipPath id="${wid}"><path d="${wallP}"/></clipPath><g clip-path="url(#${wid})">` + patches([-90, 300, 1170, 1560], [M.turfD, M.turf, M.snowD], 4, 9, 0.35) + dabs([-90, 330, 1170, 1560], 90, 11, [M.turfD, M.snowS, M.turf], 70, 9, 0.5) + DR.blades(-60, 1140, 1560, 70, 40, 4, [M.turfD, M.herb]) + `<rect x="-90" y="1380" width="1260" height="200" fill="${M.turfD}" opacity=".5"/></g>` + stroke(sm([[-90, 330], [150, 300], [400, 330], [700, 300], [950, 320], [1170, 290]], false, 0.4), 7);
    b += `<path d="${sm([[-90, 330], [150, 250], [500, 210], [900, 230], [1170, 200], [1170, 330], [700, 310], [150, 320], [-90, 400]], true, 0.4)}" fill="${M.turfD}"/><path d="${sm([[-90, 330], [150, 220], [500, 180], [900, 196], [1170, 170], [1170, 250], [700, 236], [150, 250], [-90, 316]], true, 0.4)}" fill="${M.snowL}"/>` + stroke(sm([[-90, 330], [150, 220], [500, 180], [900, 196], [1170, 170]], false, 0.4), 6);
    for (const [x, w, h] of [[60, 260, 60], [330, 200, 50], [640, 280, 56], [960, 240, 60]]) b += lump(x, 236 - (x / 4) % 20, w, h, x);
    b += `<path d="${poly([[90, 760], [260, 760], [260, 900], [90, 900]])}" fill="${M.win}" stroke="${E.ink}" stroke-width="8"/><path d="M175,760 V900 M90,830 H260" stroke="${E.ink}" stroke-width="6"/>` + lump(175, 760, 190, 30, 3);
    const dr = poly([[330, 470], [760, 470], [760, 1520], [330, 1520]]);
    b += `<path d="${poly([[310, 450], [780, 450], [780, 1530], [310, 1530]])}" fill="${M.cross}" stroke="${E.ink}" stroke-width="9" stroke-linejoin="round"/><path d="${dr}" fill="${M.wall}"/>`;
    const did = uid("dr"); b += `<clipPath id="${did}"><path d="${dr}"/></clipPath><g clip-path="url(#${did})"><rect x="330" y="470" width="430" height="1050" fill="${M.wall}"/>` + [0, 1, 2, 3, 4, 5].map((k) => `<path d="M${n(330 + k * 86)},470 V1300" stroke="${M.wallD}" stroke-width="5" opacity=".7"/>`).join("") + DR.lightBlobs(545, 980, [330, 230, 140], M.win, [0.22, 0.28, 0.3], 5, 1.4) + `<rect x="330" y="1290" width="430" height="230" fill="${M.floor}"/><path d="M330,1290 H760" stroke="${E.ink}" stroke-width="6" opacity=".6"/><path d="${poly([[340, 1100], [520, 1100], [520, 1130], [340, 1130]])}" fill="${M.woodD}"/><path d="${poly([[360, 1130], [380, 1130], [380, 1300], [360, 1300]])}" fill="${M.woodD}"/><path d="${poly([[480, 1130], [500, 1130], [500, 1300], [480, 1300]])}" fill="${M.woodD}"/><ellipse cx="420" cy="1072" rx="34" ry="30" fill="${M.clay}" stroke="${E.ink}" stroke-width="5"/>` + [[430, 1, M.herb], [520, 2, M.herbY], [610, 3, M.herbP]].map(([x, k, c]) => `<path d="M${x},480 V540" stroke="${E.ink}" stroke-width="4"/><path d="${taper([[x, 530], [x + 4, 600], [x - 2, 660]], 34, 8, 8, k)}" fill="${c}" stroke="${E.ink}" stroke-width="3.4"/>`).join("") + `<rect x="330" y="470" width="90" height="1050" fill="#0a081a" opacity=".42"/><rect x="680" y="470" width="80" height="1050" fill="#0a081a" opacity=".38"/></g>` + stroke(dr, 7);
    // the plank door swung open to the right: planks, grain, iron hinges
    const lf = [[760, 470], [960, 560], [960, 1450], [760, 1520]], lid = uid("lf"); b += `<path d="${poly(lf)}" fill="${M.cross}"/><clipPath id="${lid}"><path d="${poly(lf)}"/></clipPath><g clip-path="url(#${lid})">`;
    for (let i = 0; i < 6; i++) { const x = lerp(760, 960, i / 6); b += `<path d="M${n(x)},${n(lerp(470, 560, i / 6))} L${n(x)},${n(lerp(1520, 1450, i / 6))}" stroke="${E.ink}" stroke-width="5" opacity=".8"/><path d="M${n(x + 10)},${n(lerp(480, 570, i / 6))} q4,400 -2,900" stroke="${M.crossD}" stroke-width="5" fill="none" opacity=".6"/>`; }
    b += `<rect x="760" y="700" width="200" height="50" fill="${M.crossD}" opacity=".8"/><rect x="760" y="1240" width="200" height="50" fill="${M.crossD}" opacity=".8"/></g>` + stroke(poly(lf), 8) + `<path d="${poly([[760, 690], [860, 712], [860, 750], [760, 740]])}" fill="${M.iron}" stroke="${E.ink}" stroke-width="5"/><path d="${poly([[760, 1230], [860, 1244], [860, 1282], [760, 1276]])}" fill="${M.iron}" stroke="${E.ink}" stroke-width="5"/>`;
    b += lump(545, 450, 520, 36, 5);
    b += ground(1500, { rows: 3, y1: 1960, seed: 5 }) + stoneStep(a.step.x, a.step.y, a.step.w, a.step.h, 4);
    over = DR.lightBlobs(545, 1560, [360, 240, 120], E.halo, [0.05, 0.07, 0.1], 5, 0.4);
  }
  return { ...out(b, front + SN(t, st, { n: 30, depth: 2, seed: 61 }), over), at: a };
}
// ---------- WEAR: on the step in the night yard (24: the open grave at the left, one pillow pressed)
function wear(t, st) {
  const a = V.WEAR.at, gr = st.grave ? 1 : 0; let b = sky({ moon: V.STEP.at.moon, t, clouds: [[250, 300, 340, 28], [760, 420, 360, 24], [140, 720, 260, 22]], y1: 1000 });
  b += ground(880, { rows: 3, y1: 1040, seed: 4 }) + shrub(60, 960, 150, 5, 1);
  b += churchBox(a.church, { swing: 0, t, detail: 1 }).svg;
  b += ground(1030, { rows: 5, y1: 1800, seed: 23 }) + farCrosses([[60, 1090, 110, -10], [420, 1050, 80, 8], [760, 1060, 100, -7], [1000, 1120, 120, 10]], 12);
  const g = grave(gr ? "openAgain" : "closed", { ...a.grave, t, seed: 21, pressed: 1 }); b += g.back + g.front.replace(/$/, "");
  b += `<path d="${poly([[-70, 1640], [1150, 1640], [1150, 1990], [-70, 1990]])}" fill="${M.snow}"/>` + stoneStep(540, 1720, 1060, 150, 6) + lump(100, 1860, 360, 90, 4) + lump(960, 1870, 340, 80, 5);
  return { ...out(b, SN(t, st, { n: 40, depth: 2, seed: 33 })), at: a };
}
// ---------- PRINTS: steep from above, trodden snow, the lamp's warm pool, the footprints come one after another
function printsView(t, st) {
  const a = V.PRINTS.at, u = clamp(st.prints ?? 1), lampL = st.lamp ?? 1; let b = `<rect x="-70" y="-70" width="1220" height="2060" fill="${mix(M.snow, M.snowS, 0.55)}"/>`;
  b += patches([-60, -60, 1140, 1980], [M.snowS, M.snow, M.snowD], 6, 9, 0.2);
  // the trodden path: darker, wavering, with kicked-up crumbs and scuffs; the untrodden snow on both sides in soft drifts
  const path = sm([[650, 2000], [730, 1700], [700, 1400], [610, 1100], [570, 800], [650, 500], [670, -80]], false, 0.5);
  b += `<path d="${path}" fill="none" stroke="${M.snowS}" stroke-width="420" stroke-linecap="round" opacity=".6"/><path d="${path}" fill="none" stroke="${M.snowD}" stroke-width="250" stroke-linecap="round" opacity=".28"/>`;
  for (let i = 0; i < 30; i++) { const x = lerp(430, 860, hash(i * 3.3)), y = lerp(100, 1700, hash(i * 5.9)), an = J(i, 0.5) - 0.3; b += `<path d="M${n(x)},${n(y)} q${n(70 * Math.cos(an))},${n(30 * Math.sin(an) + 16)} ${n(140 * Math.cos(an))},${n(40 * Math.sin(an))}" fill="none" stroke="${i % 2 ? M.snowD : M.snowL}" stroke-width="${n(5 + 7 * hash(i))}" stroke-linecap="round" opacity=".45"/>`; }
  b += dabs([-60, -60, 1140, 1980], 60, 9, [M.snowL, M.snowS], 30, 5, 0.5);
  for (let i = 0; i < 11; i++) { const lx = lerp(40, 1050, hash(i * 7.1)); if (lx > 430 && lx < 860 && i % 2) continue; b += lump(lx, lerp(60, 1620, hash(i * 3.7)), 150 + 120 * hash(i), 50 + 30 * hash(i * 2), i * 11 + 2, { inkA: 0.6 }); }
  b += stoneStep(850, 1840, 680, 300, 8);
  const pr = printsPlan(u); b += pr.map((p, i) => p.alpha > 0 ? footprint(p.x, p.y, p.a, p.left, 1, i * 7 + 1, p.alpha) : "").join("");
  return { ...out(b, SN(t, st, { n: 26, depth: 2, seed: 71 }), lampPool(a.lamp.x + 60, a.lamp.y + 60, lampL, t, 560)), at: { ...a, prints: pr } };
}
const BUILD = { PORCH: porch, PULL: pull, BELL: bellView, DRAG: drag, FIST: fist, MOUND: (t, st) => mound(t, st, false), TWO: (t, st) => mound(t, st, true), STAND: (t, st) => standView(t, st, false), MUTE: (t, st) => standView(t, st, true), STEP: stepView, WEAR: wear, PRINTS: printsView, LAST: last };
export function yard(view, t = 0, st = {}) {
  const f = BUILD[view]; if (!f) throw new Error(`yard: no view "${view}" (${Object.keys(BUILD).join(" ")})`);
  const r = f(t, { ...(VIEW_ST[view] ?? {}), ...st }); r.at = r.at ?? V[view].at; return r;
}
