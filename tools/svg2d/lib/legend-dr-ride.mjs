// The Deacon of Dark River: SET A, THE RIDE over the frozen river. Builder S1, 22 Dec 2026. Style = the keys (I1 hero, I4 church + turf).
// ============================== USAGE ==============================
//   import * as RIDE from "./legend-dr-ride.mjs";   per frame: DR.resetIds(); DR.mood(DP.VIEWS[view].mood) FIRST (the set does NOT call mood);
//   const S = RIDE.ride(view, t, st) -> { back, mid, front, over, at }   svg strings in frame px at push 0 (1080x1920, 60 px bleed all round).
//   ORDER: back, mid, [people go HERE], front, over (screen light), then DR.grade / vignette / grain. at = DP.VIEWS[view].at (the anchors = the layout).
//   VIEWS (DP.VIEWS): SIDE FRONT SADDLE PAIR UNDER HERFACE NECK SMILE FAR LEAP GRIP WINDOW. Every view is complete; nothing in it stands still.
//   st (all optional; t = seconds in the shot):  speed 1 (world speed factor)  seed 1
//     SIDE      mid = bank + ice + snow; front = two near ice slabs + near snow (700 px/s) over the hooves, over = moon glints on the ice.
//     FRONT PAIR HERFACE   we look BACK: river runs to a vanishing point behind the heads, things come from the edges toward the middle.
//                HERFACE st.white 0..1 = cold white light from the lower right (in `over`, and the sky cools).
//     SADDLE    st.crack 0..1 = branching crack from the right hoof strike points (6 f), st.drift px (how far the cracks have since slid LEFT, default 0),
//                st.cracks = [{ u, x, y, drift, seed }] extra cracks. Water wells up in them.
//     UNDER     back only (no people): st.hoof = [age0..age3] seconds since each hoof's strike (default from t, 2.2 strides/s), st.fish 0..1 (turned away, default from t),
//                the lantern's last glow breathes with t. over = light shafts. The four hooves are drawn here (dark legs from the knee down).
//     NECK SMILE   dark quiet sky + passing bank (NECK: world comes toward us from the middle; SMILE: soft bank blurred by SHAPE, no filter).
//     FAR       st.bell deg (swing, one stroke), st.birds 0..1 (a ring of small birds lifts around the church), the river leads to the hill.
//     LEAP      st.gapShift px (the world moves: gap centre = 600 + gapShift, shelves 560 wide gap, top y 1400), st.takeoff / st.land 0..1 (spray + ice chips bursts, age).
//     GRIP      background only (dark moving night); st.frost 0..1 = frost needles grow over the hands' box in `over`.
//     WINDOW    back = night, snow, turf wall + roof (and the riders' shadow is in `front`, clipped away from the glass); mid = the room behind the glass
//                (clip it yourself? no: already clipped to the glass opening); front = frame, panes, frost corners. st.riders 0..1 + st.shadow (svg, centred on 0,0, any
//                size: it is scaled to ~900 px wide) = the flat dark shape sliding left to right. st.lamp 0..1 (default 1, lamp flicker comes from t).
//   EXPORTS (S2 may import): moon(m, st) [m = {x,y,r}, st.t], church(x, y, s, st) [x,y = centre of the 330 x 420 box at s 1, ground = y + 210 s; st.bell deg, st.lit 0..1],
//     snowfall(t, { n 130, wind 1, depth 0|1|2|undefined = all three, seed }), birch(x, y, s, seed) [x,y = foot, s 1 = 230 px high], cairn(x, y, s, seed), post(x, y, s, seed), drift(...).
// Deterministic (hash seeds only, no Math.random, no clock).
import * as DR from "./legend-dr-look.mjs";
import * as DP from "./legend-dr-plan.mjs";
const { M, E, hash, lerp, clamp, mix, n, smoothPath, taper, wob } = DR;
const X0 = -60, X1 = 1140, Y0 = -60, Y1 = 1980;
const jit = (s, a = 1) => (hash(s) * 2 - 1) * a;
const wrap = (x, p) => ((x % p) + p) % p;
const fr = (x) => x - Math.floor(x);
const P = (pts, closed = true, ten = 0.5) => smoothPath(pts, closed, ten);
const pc = (pts) => "M" + pts.map((p) => `${n(p[0] ?? p.x)},${n(p[1] ?? p.y)}`).join("L") + "Z";
const line = (d, w, col = E.ink, a = 1) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round"${a < 1 ? ` opacity="${n(a)}"` : ""}/>`;
const fill = (d, col, a = 1, extra = "") => `<path d="${d}" fill="${col}"${a < 1 ? ` opacity="${n(a)}"` : ""}${extra}/>`;
const blobPts = (cx, cy, rx, ry, seed, j = 0.15, np = 10) => Array.from({ length: np }, (_, i) => { const a = i / np * Math.PI * 2, r = 1 + jit(seed * 7 + i * 3.1, j); return [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]; });
const blob = (cx, cy, rx, ry, seed, j, np) => P(blobPts(cx, cy, rx, ry, seed, j, np));
const grad = (id, y0, y1, stops, x0 = 0, x1 = 0) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a !== undefined ? ` stop-opacity="${a}"` : ""}/>`).join("")}</linearGradient>`;
const radial = (id, cx, cy, r, stops) => `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a ?? 1}"/>`).join("")}</radialGradient>`;
const clipR = (id, d) => `<clipPath id="${id}"><path d="${d}"/></clipPath>`;
const rectD = (x0, y0, x1, y1) => `M${n(x0)},${n(y0)}H${n(x1)}V${n(y1)}H${n(x0)}Z`;
// ---- a swelling ink line, one path (cheap); the DR.ink pair is used for the heroes
const stroke2 = (d, w, seed, col = E.ink) => DR.ink(d, w, seed, 0.25, col);

// ============ clouds: thin lilac bars, hand-cut, drifting slowly ============
function bar(x, y, w, h, seed, col, a = 1) {
  const pts = [[x, y + jit(seed, h * 0.2)], [x + w * 0.2, y - h * 0.5], [x + w * 0.55, y - h * (0.42 + hash(seed + 1) * 0.15)], [x + w * 0.85, y - h * 0.2], [x + w, y], [x + w * 0.8, y + h * 0.5], [x + w * 0.45, y + h * 0.45], [x + w * 0.18, y + h * 0.5]];
  let s = fill(P(pts, true, 0.55), col, a);
  if (hash(seed + 2) > 0.4) s += fill(P([[x + w * 0.1, y + h * 1.0], [x + w * 0.4, y + h * 0.78], [x + w * 0.75, y + h * 0.95], [x + w * 0.6, y + h * 1.15], [x + w * 0.25, y + h * 1.18]], true, 0.55), col, a * 0.55);
  return s;
}
function clouds(t, o = {}) {
  const { count = 8, y0 = 40, y1 = 900, seed = 5, speed = 14, a = 0.9, wmin = 160, wmax = 420, col = M.cloud, hmin = 12, hmax = 26 } = o;
  let s = "";
  for (let i = 0; i < count; i++) {
    const w = lerp(wmin, wmax, hash(seed + i * 3)), h = lerp(hmin, hmax, hash(seed + i * 3 + 1)), y = lerp(y0, y1, (i + hash(seed + i * 5) * 0.8) / count);
    const span = 1200 + w + 160, x = wrap(hash(seed + i * 9) * span - speed * (0.6 + 0.8 * hash(seed + i * 11)) * t, span) - w - 100;
    s += bar(x, y, w, h, seed + i * 13, col, a);
  }
  return s;
}
// ============ THE MOON: halo, disc, shade, hand-cut craters, 3-4 thin cloud bars crossing it ============
const CRATERS = (() => { const L = []; for (let i = 0; i < 90 && L.length < 26; i++) { const ux = hash(500 + i * 3) * 2 - 1, uy = hash(501 + i * 3) * 2 - 1; if (Math.hypot(ux, uy) > 0.82) continue; const big = (ux > 0.05 && uy < 0.1 ? 1 : 0.45) * (0.05 + 0.1 * hash(502 + i * 3)); if (L.some((c) => Math.hypot(c[0] - ux, c[1] - uy) < c[2] + big + 0.03)) continue; L.push([ux, uy, big, i]); } return L; })();
export function moon(m, st = {}) {
  const { x, y, r } = m, t = st.t ?? 0, id = DR.uid("mn"), seed = 31;
  let s = "";
  [[1.62, 0.13], [1.36, 0.2], [1.14, 0.32]].forEach(([k, a], j) => { s += fill(P(blobPts(x, y, r * k, r * k, seed + j, 0.012, 36), true, 0.5), M.halo, a); });
  s += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${M.moonD}"/>` + clipR(id, `M${n(x - r)},${n(y)}a${n(r)},${n(r)} 0 1,0 ${n(2 * r)},0a${n(r)},${n(r)} 0 1,0 ${n(-2 * r)},0Z`) + `<g clip-path="url(#${id})">`;
  s += `<circle cx="${n(x - r * 0.075)}" cy="${n(y - r * 0.065)}" r="${n(r * 1.0)}" fill="${M.moon}"/>`;
  s += DR.patches([x - r, y - r, x + r, y + r], [M.moonD, M.snowL, M.moonD], 77, 6, 0.2);
  s += `<path d="M${n(x - r * 0.6)},${n(y - r * 0.92)}Q${n(x)},${n(y - r * 1.12)} ${n(x + r * 0.6)},${n(y - r * 0.92)}Q${n(x)},${n(y - r * 0.8)} ${n(x - r * 0.6)},${n(y - r * 0.92)}Z" fill="${M.snowL}" opacity="0.3"/>`;
  for (const [ux, uy, rr, i] of CRATERS) {
    const cx = x + ux * r, cy = y + uy * r, R = rr * r;
    s += fill(blob(cx, cy, R * 1.15, R * 0.88, 600 + i, 0.2, 9), M.moonD, 0.82) + fill(blob(cx + R * 0.16, cy + R * 0.2, R * 0.82, R * 0.58, 640 + i, 0.16, 8), mix(M.moon, M.moonD, 0.35), 0.9);
    if (R > r * 0.06) s += fill(blob(cx - R * 0.35, cy - R * 0.4, R * 0.28, R * 0.18, 690 + i, 0.2, 6), M.moonD, 0.7);
  }
  for (let i = 0; i < 26; i++) { const a = hash(900 + i) * 6.283, d = Math.sqrt(hash(901 + i)) * 0.86; s += fill(blob(x + Math.cos(a) * d * r, y + Math.sin(a) * d * r, r * 0.012 * (1 + hash(902 + i)), r * 0.009, 910 + i, 0.2, 6), M.moonD, 0.55); }
  s += `</g>` + `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r - 1.5)}" fill="none" stroke="${M.snowL}" stroke-width="3" opacity="0.28"/>`;
  // 3-4 thin cloud bars cross it slowly (they pass over the disc into the sky)
  for (let i = 0; i < 4; i++) {
    const w = r * (0.55 + 0.5 * hash(820 + i)), h = r * (0.022 + 0.02 * hash(830 + i)), yy = y + r * (-0.55 + 0.4 * i + jit(840 + i, 0.08)), span = r * 3.4 + w, sp = 9 + 7 * hash(850 + i);
    const xx = wrap(hash(860 + i) * span - sp * t * (st.speed ?? 1), span) + x - r * 1.7 - w * 0.4;
    s += bar(xx, yy, w, h, 870 + i, M.cloud, 0.82);
  }
  return s;
}
// ============ SNOWFALL: irregular small dabs, 3 depths, drifting, never a grid ============
export function snowfall(t, o = {}) {
  const { n: N = 130, wind = 1, depth, seed = 1, x0 = X0, x1 = X1, y0 = Y0, y1 = Y1 } = o, Wd = x1 - x0, Hd = y1 - y0;
  const D = [{ w: 0.5, r: [1.5, 2.6], vy: 38, vx: -26, a: 0.55, col: M.snowL }, { w: 0.33, r: [2.6, 4.2], vy: 84, vx: -52, a: 0.78, col: M.snowL }, { w: 0.17, r: [4.2, 7.4], vy: 170, vx: -110, a: 0.95, col: E.white }];
  let s = "";
  D.forEach((d, k) => {
    if (depth !== undefined && depth !== k) return;
    const cnt = Math.round(N * (depth === undefined ? d.w : 1));
    for (let i = 0; i < cnt; i++) {
      const q = seed * 91 + k * 1000 + i * 7.13, sz = lerp(d.r[0], d.r[1], hash(q + 3)), ph = hash(q + 5) * 6.283;
      const x = wrap(hash(q) * Wd + (d.vx * wind) * t + Math.sin(t * (0.8 + hash(q + 6)) + ph) * (6 + 5 * k), Wd) + x0, y = wrap(hash(q + 1) * Hd + d.vy * t, Hd) + y0;
      const rx = sz * (0.8 + 0.4 * hash(q + 7)), ry = sz * (0.8 + 0.4 * hash(q + 8));
      s += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${d.col}" opacity="${n(d.a * (0.75 + 0.25 * hash(q + 9)))}"/>`;
    }
  });
  return s;
}
// ============ snow drift: scalloped top edge, 3 tones, soft crescents ============
export function drift(x0, x1, yTop, yBot, seed, o = {}) {
  const { amp = 14, per = 70, cols = [M.snowS, M.snow, M.snowL], ink = 0, rimA = 0.8 } = o;
  const top = []; for (let x = x0, i = 0; x < x1 + per; x += per * (0.7 + 0.6 * hash(seed + i)), i++) top.push([x, yTop + jit(seed * 3 + i, amp)]);
  // scalloped edge: one quadratic bump per span (soft scallops, cheap)
  const edge = (dy, up = 1) => `M${n(top[0][0])},${n(top[0][1] + dy)}` + top.slice(1).map((p, i) => { const q = top[i], bump = (p[0] - q[0]) * 0.2 * up * (0.7 + 0.6 * hash(seed + i + 50)); return `Q${n((p[0] + q[0]) / 2)},${n(Math.min(p[1], q[1]) + dy - bump)} ${n(p[0])},${n(p[1] + dy)}`; }).join("");
  const close = (dy) => edge(dy) + `V${n(yBot)}H${n(top[0][0])}Z`, dd = amp * 0.7 + 8;
  let s = fill(close(0), cols[0]) + fill(close(dd), cols[1]), hi = "";
  for (let i = 1; i + 1 < top.length; i += 2) hi += `M${n(top[i - 1][0] + 6)},${n(top[i - 1][1] + dd + 3)}Q${n(top[i][0])},${n(top[i][1] + dd - 4)} ${n(top[i + 1][0] - 6)},${n(top[i + 1][1] + dd + 3)}`;
  s += line(hi, 6, cols[2], rimA);
  for (let i = 0; i < 3; i++) { const q = seed * 5 + i * 3; s += `<ellipse cx="${n(lerp(x0, x1, hash(q)))}" cy="${n(lerp(yTop + amp * 2, yBot, 0.3 + 0.6 * hash(q + 1)))}" rx="${n(30 + 40 * hash(q + 2))}" ry="${n(4 + 4 * hash(q + 2))}" fill="${cols[0]}" opacity=".5"/>`; }
  if (ink) s += line(edge(0), ink, E.ink, 0.9);
  return s;
}
// ============ far violet snow mountains (12 px/s) ============
function mountains(shift, horizon, hgt, seed, o = {}) {
  const { step = 150, N = 12, cols = [M.mtn, M.mtnD, M.mtnSnow], sc = 1 } = o, PX = N * step, off = wrap(shift, PX);
  const pk = (i) => { const k = ((i % N) + N) % N; return (i % 2 ? 0.2 + 0.35 : 0.45 + 0.55) * hash(seed + k * 5) * 0.6 + (i % 2 ? 0.1 : 0.4) * (0.6 + 0.6 * hash(seed + k * 5 + 1)); };
  const idx = []; for (let i = -1; i <= N + Math.ceil(1200 / step) + 1; i++) idx.push(i);
  const px = (i) => i * step - off + jit(seed + ((i % N) + N) % N, step * 0.12), py = (i) => horizon - hgt * pk(i) * sc;
  const ridge = idx.map((i) => [px(i), py(i)]);
  let s = fill(`M${n(ridge[0][0])},${n(horizon + 80)}L` + ridge.map((p) => `${n(p[0])},${n(p[1])}`).join("L") + `L${n(ridge[ridge.length - 1][0])},${n(horizon + 80)}Z`, cols[0]);
  idx.forEach((i, j) => {
    const [x, y] = ridge[j]; if (j === 0 || j === ridge.length - 1) return;
    const [xl, yl] = ridge[j - 1], [xr, yr] = ridge[j + 1];
    if (y < ridge[j - 1][1] && y < ridge[j + 1][1] || y < (yl + yr) / 2 - 8) {
      const d = (y - horizon) * -1; if (d < 14) return;
      s += fill(pc([[x, y], [x + (xr - x) * 0.7, y + (yr - y) * 0.7 + 14], [x + 6, horizon + 10], [x - 4, y + 40]]), cols[1], 0.9);
      const cap = (hgt * pk(i) * sc) * 0.36, jx = (k) => jit(seed + i * 9 + k, 7);
      s += fill(pc([[x, y - 1], [x + (xr - x) * (cap / Math.max(30, horizon - yr)) + 4, y + cap * 0.9], [x + 10 + jx(1), y + cap * 0.62], [x + 2 + jx(2), y + cap * 1.0], [x - 12 + jx(3), y + cap * 0.7], [x - 22, y + cap * 1.05], [x + (xl - x) * (cap / Math.max(30, horizon - yl)) - 4, y + cap * 0.9]]), cols[2], 0.95);
    }
  });
  return s;
}
// ============ trees, cairn, posts (the mid bank) ============
export function birch(x, y, s = 1, seed = 1) {
  let tr = "", tw = "", sn = "", bk = ""; const H0 = 230 * s, lean = jit(seed, 0.1), dmax = 3;
  const br = (px, py, ang, len, w, dep, q) => {
    const cx = px + Math.sin(ang) * len, cy = py - Math.cos(ang) * len, bend = jit(q + 1, len * 0.14), mx = (px + cx) / 2 + bend, my = (py + cy) / 2;
    if (dep <= 1) tr += fill(taper([[px, py], [mx, my], [cx, cy]], w, Math.max(1.1 * s, w * 0.42), 0, q), M.birch);
    else tw += `M${n(px)},${n(py)}Q${n(mx)},${n(my)} ${n(cx)},${n(cy)}`;
    if (dep >= 1 && dep <= 2 && Math.abs(Math.sin(ang)) > 0.25) sn += `M${n(px + (cx - px) * 0.15)},${n(py + (cy - py) * 0.15 - w * 0.5)}Q${n(mx)},${n(my - w * 0.6)} ${n(px + (cx - px) * 0.85)},${n(py + (cy - py) * 0.85 - w * 0.5)}`;
    if (dep >= dmax) return;
    const kids = dep === 0 ? 3 : 2;
    for (let k = 0; k < kids; k++) { const u = 0.45 + 0.5 * (k + hash(q + k)) / kids, sd = (k % 2 ? 1 : -1) * (0.45 + 0.5 * hash(q + 5 + k)); br(lerp(px, cx, u) + bend * u * 0.6, lerp(py, cy, u), ang * 0.45 + sd, len * (0.58 - dep * 0.06) * (0.85 + 0.3 * hash(q + 9 + k)), w * 0.55, dep + 1, q * 3 + k * 7 + 1); }
    br(cx, cy, ang * 0.7 + jit(q + 3, 0.3), len * 0.5, w * 0.5, dep + 1, q * 5 + 2);
  };
  br(x, y, lean, H0 * 0.55, 15 * s, 0, seed * 11 + 1);
  for (let i = 0; i < 6; i++) { const u = 0.08 + i * 0.13; bk += `M${n(x + lean * H0 * u * 0.55 - 5 * s)},${n(y - H0 * 0.52 * u)}l${n((4 + 5 * hash(seed + i)) * s)},${n(jit(seed + i + 3, 1.4 * s))}`; }
  const root = fill(pc([[x - 22 * s, y + 3 * s], [x - 8 * s, y - 14 * s], [x + 9 * s, y - 14 * s], [x + 26 * s, y + 3 * s], [x, y + 8 * s]]), M.snowS, 0.9);
  return `<g>${root}${tr}${line(tw, Math.max(1.3, 2.2 * s), M.birch)}${line(bk, 1.8 * s + 0.6, M.birchL, 0.85)}${line(sn, Math.max(2.2, 3.6 * s), M.snowL, 0.92)}</g>`;
}
export function cairn(x, y, s = 1, seed = 1) {
  const L = [[70, 34], [56, 30], [44, 26], [32, 24], [20, 20]]; let g = "", yy = y;
  L.forEach(([w, h], i) => {
    const ww = w * s * (0.9 + 0.2 * hash(seed + i)), hh = h * s, cx = x + jit(seed + i * 3, 5 * s), b = blobPts(cx, yy - hh / 2, ww / 2, hh / 2, seed + i * 5, 0.18, 9);
    g += fill(P(b), M.mtnD) + fill(P(blobPts(cx - ww * 0.05, yy - hh * 0.58, ww * 0.4, hh * 0.38, seed + i * 5 + 1, 0.2, 8)), M.earthL, 0.9) + line(P(b), Math.max(2, 3.4 * s), E.ink, 0.9);
    g += fill(P([[cx - ww * 0.42, yy - hh * 0.9], [cx - ww * 0.1, yy - hh * 1.08], [cx + ww * 0.34, yy - hh * 0.95], [cx + ww * 0.1, yy - hh * 0.72], [cx - ww * 0.2, yy - hh * 0.72]]), M.snowL, 0.9);
    yy -= hh * 0.86;
  });
  return `<g>${fill(blob(x, y + 4 * s, 52 * s, 9 * s, seed, 0.1, 8), M.snowS, 0.9)}${g}</g>`;
}
export function post(x, y, s = 1, seed = 1) {
  const h = 78 * s, w = 11 * s, tilt = jit(seed, 0.07) * h, top = [x + tilt, y - h];
  const body = pc([[x - w, y], [top[0] - w * 0.85, top[1]], [top[0] + w * 0.85, top[1] - 2 * s], [x + w, y]]);
  return `<g>${fill(body, M.tar)}${fill(pc([[x - w, y], [top[0] - w * 0.85, top[1]], [top[0] - w * 0.2, top[1]], [x - w * 0.2, y]]), M.tarL, 0.7)}${line(body, 3 * s + 0.8)}` +
    fill(P([[top[0] - w * 1.5, top[1] + 2 * s], [top[0] - w * 0.5, top[1] - 7 * s], [top[0] + w * 1.2, top[1] - 6 * s], [top[0] + w * 1.6, top[1] + 3 * s], [top[0], top[1] + 6 * s]]), M.snowL) + fill(blob(x, y + 2, w * 2.4, 5 * s, seed + 3, 0.15, 7), M.snowS, 0.9) + `</g>`;
}
function rail(x0, y0, x1, y1, s) { return line(`M${n(x0)},${n(y0)}L${n(x1)},${n(y1)}`, 5 * s, M.tar) + line(`M${n(x0)},${n(y0 - 2 * s)}L${n(x1)},${n(y1 - 2 * s)}`, 2 * s, M.snowL, 0.85); }
// ============ THE CHURCH: tiny black tarred wooden church, white trim, bell in an open gable, white cross, one lit window, snow roof ============
// local box -165..165 x -210..210 (centre 0,0, ground at +210); s scales; st.bell deg, st.lit 0..1 (window), st.t for the flicker
export function church(x, y, s = 1, st = {}) {
  const bell = st.bell ?? 0, lit = st.lit ?? 1, t = st.t ?? 0, sd = 4, W = (pts, a = 2.5) => pc(wob(pts, sd + a, a, 70));
  const cid = DR.uid("ch");
  let g = "";
  // snow mound at the foot
  g += fill(P([[-190, 214], [-150, 190], [-60, 198], [40, 192], [140, 196], [196, 216], [120, 232], [-120, 232]], true, 0.5), M.snowS) + fill(P([[-160, 200], [-60, 202], [60, 197], [150, 203], [100, 212], [-100, 213]]), M.snow, 0.9);
  // nave front (gable wall)
  const nave = [[-150, 206], [-150, 32], [0, -88], [150, 32], [150, 206]];
  g += fill(W(nave), M.tar) + clipR(cid, pc(nave)) + `<g clip-path="url(#${cid})">`;
  for (let i = -150; i < 150; i += 13 + hash(i + 5) * 3) g += line(`M${n(i)},-100V215`, 1.6, M.tarL, 0.42 + 0.3 * hash(i));
  g += DR.patches([-150, -80, 150, 206], [M.tarL, M.tarL, M.blackD], 41, 4, 0.22) + DR.dabs([-150, -40, 150, 200], 26, 17, [M.tarL, M.blackD], 22, 2.2, 0.5);
  for (let k = 0; k < 4; k++) g += fill(blob(-120 + 70 * k + jit(k, 14), 60 + 90 * hash(k + 4), 5, 8, 88 + k, 0.2, 6), M.blackD, 0.8);
  g += `</g>` + line(W(nave, 1.5), 5.5);
  // white verge boards with lace teeth along the gable, corner boards
  for (const [a, b] of [[[-150, 32], [0, -88]], [[0, -88], [150, 32]]]) {
    g += line(`M${a[0]},${a[1]}L${b[0]},${b[1]}`, 8, M.trim);
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), N = Math.round(L / 13), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, nx = -uy, ny = ux;
    for (let i = 0; i < N; i++) { const u = (i + 0.5) * 13; g += fill(pc([[a[0] + ux * (u - 5) + nx * 4, a[1] + uy * (u - 5) + ny * 4], [a[0] + ux * (u + 5) + nx * 4, a[1] + uy * (u + 5) + ny * 4], [a[0] + ux * u + nx * 11, a[1] + uy * u + ny * 11]]), M.trim, 0.9); }
  }
  g += line("M-150,32V206", 7, M.trim) + line("M150,32V206", 7, M.trim) + line("M-152,108H152", 4, M.trim, 0.55);
  // windows: one lit, one dark; the door
  const win = (cx, cy, w, h, on) => {
    const d = `M${cx - w / 2},${cy + h / 2}V${cy - h * 0.2}Q${cx - w / 2},${cy - h / 2} ${cx},${cy - h / 2}Q${cx + w / 2},${cy - h / 2} ${cx + w / 2},${cy - h * 0.2}V${cy + h / 2}Z`;
    let q = fill(d, on ? M.win : M.blackD);
    if (on) { const fl = 0.85 + 0.15 * Math.sin(t * 7.1) * Math.sin(t * 3.3 + 1); q += fill(`M${cx - w * 0.36},${cy + h * 0.4}V${cy}Q${cx},${cy - h * 0.55} ${cx + w * 0.36},${cy}V${cy + h * 0.4}Z`, mix(M.win, E.flameCore, 0.55), 0.85 * fl * lit) + fill(pc([[cx - w / 2, cy + h / 2], [cx - w / 2, cy + h * 0.1], [cx + w / 2, cy + h * 0.25], [cx + w / 2, cy + h / 2]]), M.clay, 0.55); }
    return q + line(`M${cx},${cy - h / 2}V${cy + h / 2}M${cx - w / 2},${cy + h * 0.1}H${cx + w / 2}`, 2.2, M.tar, on ? 1 : 0.8) + line(d, 3.2, E.ink) + line(d, 6, M.trim, 0.9).replace("<path", `<path style="paint-order:stroke"`);
  };
  g += win(-92, 112, 32, 54, lit > 0.01) + win(92, 112, 32, 54, false);
  const door = `M-22,208V158Q-22,134 0,134Q22,134 22,158V208Z`; g += fill(door, M.blackD) + line(door, 3.2) + line(door, 6, M.trim, 0.8);
  // snow on the roofline (thick, scalloped, with the moon's thin rim), little icicles
  const roof = [[-158, 38], [-120, 5], [-60, -40], [0, -96], [60, -40], [120, 5], [158, 38]];
  const up = roof.map(([px, py], i) => [px, py - 14 - 3 * Math.sin(i * 2.3)]), dn = roof.map(([px, py], i) => [px, py + 6 + 7 * hash(i + 3)]);
  g += fill(P(up, false, 0.5) + "L" + dn.reverse().map((p) => `${n(p[0])},${n(p[1])}`).join("L") + "Z", M.snow) + fill(P(up.map((p) => [p[0], p[1] - 1]), false, 0.5) + "L" + up.map((p) => [p[0], p[1] + 8]).reverse().map((p) => `${n(p[0])},${n(p[1])}`).join("L") + "Z", M.snowL, 0.95) + line(P(up, false, 0.5), 3, E.ink, 0.9) + line(P(up, false, 0.5), 1.6, E.moonRim, 0.55);
  for (let i = 0; i < 9; i++) { const u = (i + 0.5) / 9, k = u * 6, a = Math.floor(k), qx = lerp(roof[a][0], roof[Math.min(6, a + 1)][0], k - a), qy = lerp(roof[a][1], roof[Math.min(6, a + 1)][1], k - a) + 9 + 4 * hash(i); if (i % 2 === 0) g += fill(pc([[qx - 3, qy - 3], [qx + 3, qy - 3], [qx + jit(i, 1), qy + 8 + 8 * hash(i + 1)]]), M.snowL, 0.85); }
  // the belfry on the ridge: sill, two white posts, open gable with the bell, gable roof with snow, white cross
  const sill = [[-52, -70], [52, -70], [52, -80], [-52, -80]];
  g += fill(pc([[-46, -80], [-46, -152], [46, -152], [46, -80]]), M.blackD) + fill(pc([[-46, -80], [-46, -152], [-30, -146], [-30, -80]]), M.tar, 0.8);
  const ccx = 0, cy0 = -145;
  g += `<g transform="rotate(${n(bell)} ${ccx} ${cy0})">` + line(`M-28,${cy0}H28`, 5, M.cross) + fill(P([[0, cy0 + 4], [-4, cy0 + 8], [-14, cy0 + 22], [-18, cy0 + 40], [-24, cy0 + 56], [-17, cy0 + 60], [0, cy0 + 63], [17, cy0 + 60], [24, cy0 + 56], [18, cy0 + 40], [14, cy0 + 22], [4, cy0 + 8]], true, 0.55), M.gold) + fill(P([[-6, cy0 + 12], [-12, cy0 + 28], [-16, cy0 + 50], [-8, cy0 + 56], [-7, cy0 + 36]], true, 0.5), M.goldD, 0.75) + fill(P([[5, cy0 + 12], [10, cy0 + 28], [12, cy0 + 48], [9, cy0 + 51], [7, cy0 + 30]]), E.flameCore, 0.45) + line(P([[0, cy0 + 4], [-14, cy0 + 22], [-24, cy0 + 56], [0, cy0 + 63], [24, cy0 + 56], [14, cy0 + 22]], true, 0.55), 3.2) + fill(blob(0, cy0 + 66, 5, 5, 3, 0.1, 6), M.goldD) + `</g>`;
  g += line("M-46,-80V-152M46,-80V-152", 7, M.trim) + line("M-52,-72H52", 8, M.trim) + fill(pc(sill), M.tarL, 0.6);
  const gab = [[-58, -148], [0, -192], [58, -148]];
  g += fill(pc(gab), M.tar) + line(pc(gab), 4) + line("M-60,-148L0,-194L60,-148", 7, M.trim);
  g += fill(P([[-66, -148], [-30, -174], [0, -198], [30, -174], [66, -148], [40, -142], [14, -158], [-12, -156], [-40, -142]], true, 0.4), M.snow) + fill(P([[-60, -150], [-26, -174], [0, -197], [8, -192], [-20, -168], [-48, -146]], true, 0.4), M.snowL, 0.95) + line(P([[-66, -148], [-30, -174], [0, -198], [30, -174], [66, -148]], false, 0.4), 2.6, E.ink, 0.9);
  const cross = `M0,-196V-236M-14,-222H14`; g += line(cross, 11, E.ink) + line(cross, 6.2, M.snowL);
  g += `<g transform="translate(${n(x)},${n(y)}) scale(${n(s)})">${g.length ? "" : ""}</g>`.slice(0, 0);
  return `<g transform="translate(${n(x)},${n(y)}) scale(${n(s)})">${g}</g>`;
}
// ============ the mid bank (120 px/s): drifts, black birches with snow, a cairn, fence posts ============
function bank(shift, yH, o = {}) {
  const { seed = 3, sc = 1, tile = 2400, hide = 0 } = o, off = wrap(shift, tile);
  let back = "", items = "";
  back += drift(X0 - 100, X1 + 300, yH - 14 * sc, yH + 36 * sc, seed, { amp: 12 * sc, per: 90, cols: [M.snowS, M.snow, M.snowL] }); // bank body (static: it is a long band; its scallops scroll below)
  const F = [];
  for (let i = 0; i < 9; i++) F.push({ k: "b", x: (i + hash(seed + i)) * tile / 9, s: 0.55 + 0.5 * hash(seed + i + 2), q: i });
  F.push({ k: "c", x: tile * 0.37, s: 0.8 }, { k: "c", x: tile * 0.86, s: 0.6 }); for (const px of [0.18, 0.2, 0.22, 0.61, 0.63]) F.push({ k: "p", x: tile * px, s: 0.9 });
  const sd = []; for (let i = 0; i < 6; i++) sd.push({ x: (i + 0.5) * tile / 6, w: 280 + 200 * hash(seed + 40 + i) });
  for (let c = -1; c <= 1; c++) {
    for (const d of sd) { const x = d.x + c * tile - off; if (x > X0 - 300 && x < X1 + 300) items += drift(x - d.w / 2, x + d.w / 2, yH - 22 * sc + jit(x, 4), yH + 36 * sc, seed + 11 + Math.round(d.x), { amp: 9 * sc, per: 70, cols: [M.snowS, M.snow, M.snowL] }); }
    for (const f of F) { const x = f.x + c * tile - off; if (x < X0 - 120 || x > X1 + 120) continue; const by = yH + 6 * sc + jit(f.x, 8) * sc;
      items += f.k === "b" ? birch(x, by + 14, f.s * sc, seed * 17 + f.q) : f.k === "c" ? cairn(x, by + 10, f.s * sc, seed + 5) : post(x, by + 8, f.s * sc, seed + Math.round(f.x));
    }
    for (const [a, b] of [[0.18, 0.2], [0.2, 0.22], [0.61, 0.63]]) { const xa = tile * a + c * tile - off, xb = tile * b + c * tile - off; if (xb > X0 - 50 && xa < X1 + 50) items += rail(xa, yH - 50 * sc, xb, yH - 52 * sc, sc * 0.9) + rail(xa, yH - 28 * sc, xb, yH - 30 * sc, sc * 0.9); }
  }
  return back + items;
}
// ============ ICE: rows of floes in perspective; near rows run 700 px/s, far rows slower; cracks, snow streaks, glints that stretch ============
// one floe: angular top face, thickness, lit patch, ink, a crack, glints that stretch with speed, snow dabs
function slab(cx, yc, w, sc, spd, sdn, near = 1, hyK = 0.085) {
  const hy = Math.max(7, w * hyK * (0.7 + 0.6 * hash(sdn + 30))), th = 5 + 16 * sc, j = (i, a) => jit(sdn + i, a);
  const T = [[cx - w / 2, yc + j(0, hy * 0.3)], [cx - w * 0.36 + j(1, w * 0.03), yc - hy], [cx + w * 0.1, yc - hy * (0.9 + 0.2 * hash(sdn + 2))], [cx + w * 0.42, yc - hy * 0.85], [cx + w / 2, yc + j(4, hy * 0.3)], [cx + w * 0.34, yc + hy], [cx - w * 0.02, yc + hy * (0.95 + 0.2 * hash(sdn + 5))], [cx - w * 0.4, yc + hy * 0.95]];
  const lw = Math.max(1.6, 4 * sc), dn = (k) => T.slice(4, 8).concat(T[0]).map(([a, b]) => [a, b + th * k]);
  let s = fill(pc([T[0], T[7], T[6], T[5], T[4], ...[T[4], T[5], T[6], T[7], T[0]].map(([a, b]) => [a, b + th])]), M.iceD) + fill(pc(T), M.ice);
  s += fill(pc(T.map(([a, b], i) => [cx + (a - cx) * 0.8, yc - hy * 0.1 + (b - yc) * 0.6 + (i === 5 || i === 6 ? 0 : 0)])), mix(M.ice, M.iceL, 0.36), 0.85) + fill(pc([T[1], T[2], T[3], [cx + w * 0.3, yc - hy * 0.3], [cx - w * 0.2, yc - hy * 0.3]]), M.iceL, 0.3);
  s += line(pc(T), lw, E.ink, 0.85) + line(`M${n(T[0][0])},${n(T[0][1] + th * 0.5)}L${n(T[7][0])},${n(T[7][1] + th * 0.9)}H${n(T[5][0])}L${n(T[4][0])},${n(T[4][1] + th * 0.5)}`, lw * 0.6, E.ink, 0.6);
  if (w > 120 * sc) { const a = cx - w * 0.3 + w * 0.5 * hash(sdn + 8), len = w * (0.14 + 0.18 * hash(sdn + 10)); s += line(`M${n(a)},${n(yc - hy * 0.4)}l${n(len * 0.4)},${n(hy * 0.3)}l${n(len * 0.3)},${n(-hy * 0.2)}l${n(len * 0.3)},${n(hy * 0.4)}`, Math.max(1, 2.2 * sc), M.iceD, 0.8); }
  const gl = (18 + spd * 0.2) * sc * near;
  return s + line(`M${n(cx - w * 0.12)},${n(yc - hy * 0.55)}h${n(gl)}`, Math.max(1.4, 3.2 * sc), M.iceL, 0.8) + line(`M${n(cx + w * 0.2)},${n(yc + hy * 0.3)}h${n(gl * 0.7)}M${n(cx - w * 0.38)},${n(yc - hy * 0.75)}h${n(w * 0.14 + spd * 0.08 * sc)}`, Math.max(1.2, 2.4 * sc), M.snowL, 0.65);
}
function iceField(o) {
  const { y0, y1 = Y1, shift = 0, rows = 11, gain = 1, seed = 1, sx = 700, xc = 540, near = 1 } = o;
  const gid = DR.uid("ig");
  let s = `<defs>${grad(gid, y0, y1, [[0, mix(M.skyLow, M.water, 0.35)], [0.12, mix(M.waterL, M.water, 0.4)], [0.45, M.water], [1, M.deepD]])}</defs>` + `<rect x="${X0}" y="${y0 - 2}" width="${X1 - X0}" height="${y1 - y0 + 64}" fill="url(#${gid})"/>`;
  for (let r = 0; r < rows; r++) {
    const u = (r + 0.5) / rows, yc = y0 + (y1 - y0) * Math.pow(u, 1.55) + 10, sc = (0.16 + 1.3 * Math.pow(u, 1.25)) * gain, spd = lerp(0.16, 1, Math.pow(u, 1.15)) * sx, off0 = shift * (spd / sx);
    const sl = []; let acc = 0; for (let i = 0; i < 5; i++) { const w = sc * (200 + 360 * hash(seed + r * 9 + i)), gap = sc * (10 + (20 + 170 * u * u) * hash(seed + r * 9 + i + 4)); sl.push({ x: acc + w / 2, w, i }); acc += w + gap; }
    const PR = acc, off = wrap(off0, PR);
    // faint water ripples + glints between slabs
    for (let k = -1; k <= Math.ceil(1200 / PR) + 1; k++) for (const q of sl) {
      const cx = q.x + k * PR - off - 60 + 0; if (cx + q.w / 2 < X0 - 20 || cx - q.w / 2 > X1 + 20) continue;
      s += slab(cx, yc + jit(seed + r * 5 + q.i * 3, 14 * sc * (0.4 + u)), q.w, sc, spd, seed * 31 + r * 17 + q.i * 3 + (k + 7), near);
    }
  }
  return s;
}
// the spray of gold glints (moon on the water) as in key I1
function glints(t, shift, y0, y1, seed = 2, N = 6, a = 0.85) {
  let s = "";
  for (let i = 0; i < N; i++) { const u = hash(seed + i), y = lerp(y0, y1, u), len = 80 + 120 * u + Math.abs(shift) * 0.002, sp = lerp(0.25, 1, u), x = wrap(hash(seed + i + 9) * 1500 - shift * sp, 1500) - 200;
    const zz = `M${n(x)},${n(y)}l${n(len * 0.25)},${n(-5)}l${n(len * 0.2)},${n(7)}l${n(len * 0.25)},${n(-6)}l${n(len * 0.3)},${n(4)}`;
    s += line(zz, 5 + 4 * u, mix(M.moon, E.flame, 0.35), a * (0.6 + 0.4 * Math.sin(t * 2 + i * 2) ** 2)); }
  return s;
}
// ============ shared bits of every view ============
const sky = (yH, a = {}) => { const id = DR.uid("sk"); return `<defs>${grad(id, Y0, yH, [[0, a.top ?? M.sky], [0.55, a.mid ?? M.sky2], [1, a.low ?? M.skyLow]])}</defs><rect x="${X0}" y="${Y0}" width="${X1 - X0}" height="${yH - Y0 + 6}" fill="url(#${id})"/>`; };
const SEEDS = (st) => (st.seed ?? 1) * 7;
const nearSlabs = (shift, y, seed = 4, hs = 1) => { // big slabs of the nearest ice at the bottom edge, 700 px/s
  const PX = 2500, off = wrap(shift, PX), D = [[260, 800, 1], [1190, 900, 1.1], [2040, 640, 0.9]]; let s = "";
  for (let c = -1; c <= 1; c++) for (const [cx, w, k] of D) { const x = cx + c * PX - off; if (x + w / 2 < X0 - 20 || x - w / 2 > X1 + 20) continue; s += slab(x, y + (k - 1) * 40, w, 2.6 * hs, 700, seed * 7 + Math.round(cx), 1, 0.07 * hs); }
  return s;
};
const frame = (a) => ({ back: "", mid: "", front: "", over: "", ...a });
// ---- SIDE: the hero. Profile gallop to the right in front of the huge moon.
function SIDE(t, st) {
  const V = DP.VIEWS.SIDE.at, sp = st.speed ?? 1, hz = V.horizon, sd = SEEDS(st), T = t * sp;
  let back = sky(hz) + clouds(t, { count: 9, y0: 60, y1: 880, seed: 5 + sd, speed: 11 * sp }) + moon(DP.MOON, { t, speed: sp });
  back += mountains(12 * T, hz + 8, 260, 3 + sd) + `<rect x="${X0}" y="${hz + 4}" width="${X1 - X0}" height="30" fill="${M.snowS}"/>`;
  back += iceField({ y0: hz + 22, shift: 700 * T, rows: 10, gain: 1, seed: 2 + sd, near: 1 });
  back += bank(120 * T, hz + 14, { seed: 3 + sd, sc: 1.5 });
  const over = glints(t, 700 * T, hz + 220, 1500, 6 + sd, 7);
  return frame({ back, mid: snowfall(t, { n: 120, wind: 1, depth: 0, seed: 1 + sd }) + snowfall(t, { n: 120, wind: 1, depth: 1, seed: 2 + sd }), front: nearSlabs(700 * T, 1905, 4 + sd) + snowfall(t, { n: 100, wind: 1, depth: 2, seed: 3 + sd }), over });
}
const VIEWFN = { SIDE };
export function ride(view, t = 0, st = {}) {
  const f = VIEWFN[view]; if (!f) throw new Error(`ride: no view "${view}" (have ${Object.keys(VIEWFN).join(", ")})`);
  const r = f(t, st), at = DP.VIEWS[view].at;
  const cp = (s, id) => s ? DR.compact(s, { dec: 1, id: DR.uid("k" + id) }) : "";
  return { back: cp(r.back, "b"), mid: cp(r.mid, "m"), front: cp(r.front, "f"), over: cp(r.over, "o"), at };
}
