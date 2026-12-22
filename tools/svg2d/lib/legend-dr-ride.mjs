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
//     WINDOW    back = night, snow, turf wall + grass roof; mid = the room behind the glass (already clipped to the glass opening 300..820 x 680..1320; lamp body on a
//                table at DP lamp, st.lampBody false = draw no lamp, the sister holds her own); [girl here]; front = panes, frame planks, snow sill, frost corners, and the
//                riders' shadow (clipped away from the glass); over = the lamp's warm light on the glass side + a spill over the snow. st.riders 0..1 + st.shadow (svg
//                string, centred on 0,0, about 900 px wide; default = a built-in horse + two riders blob) slides x -760 -> 1840 at y 1300. st.lamp 0..1 (default 1).
//   ids: every clip / gradient id comes from DR.uid(); resetIds once per frame by the caller. Layers are DR.compact()ed (dec 1). Own sizes (no grain): SIDE ~255 KB, others 30-230 KB.
//   EXPORTS (S2 may import): moon(m, st) [m = {x,y,r}, st.t], church(x, y, s, st) [x,y = centre of the 330 x 420 box at s 1, ground = y + 210 s; st.bell deg, st.lit 0..1],
//     snowfall(t, { n 130, wind 1, depth 0|1|2|undefined = all three, seed }), birch(x, y, s, seed) [x,y = foot, s 1 = 230 px high], cairn(x, y, s, seed), post(x, y, s, seed), drift(...).
// Deterministic (hash seeds only, no Math.random, no clock).
import * as DR from "./legend-dr-look.mjs";
import * as DP from "./legend-dr-plan.mjs";
const { M, E, hash, lerp, clamp, mix, n, smoothPath, taper, wob, blades } = DR;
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
  s += line(P([[x + w * 0.05, y + h * 0.5], [x + w * 0.4, y + h * 0.52], [x + w * 0.8, y + h * 0.36]], false, 0.6), Math.max(1.6, h * 0.16), M.sky, 0.55 * a) + line(P([[x + w * 0.12, y - h * 0.46], [x + w * 0.5, y - h * 0.4], [x + w * 0.8, y - h * 0.2]], false, 0.6), Math.max(1.4, h * 0.12), M.snowS, 0.5 * a);
  return s;
}
function clouds(t, o = {}) {
  const { count = 8, y0 = 40, y1 = 900, seed = 5, speed = 14, a = 0.9, wmin = 160, wmax = 420, col = mix(M.cloud, M.snowS, 0.28), hmin = 12, hmax = 26 } = o;
  let s = "";
  for (let i = 0; i < count; i++) {
    const w = lerp(wmin, wmax, hash(seed + i * 3)), h = lerp(hmin, hmax, hash(seed + i * 3 + 1)), y = lerp(y0, y1, (i + hash(seed + i * 5) * 0.8) / count);
    const span = 1200 + w + 160, x = wrap(hash(seed + i * 9) * span - speed * (0.6 + 0.8 * hash(seed + i * 11)) * t, span) - w - 100;
    s += bar(x, y, w, h, seed + i * 13, col, a);
  }
  return s;
}
// ============ THE MOON: halo, disc, shade, hand-cut craters, 3-4 thin cloud bars crossing it ============
const CRATERS = (() => { const L = []; for (let i = 0; i < 90 && L.length < 26; i++) { const ux = hash(500 + i * 3) * 2 - 1, uy = hash(501 + i * 3) * 2 - 1; if (Math.hypot(ux, uy) > 0.82) continue; const big = (ux > 0.05 && uy < 0.1 ? 1.25 : 0.5) * (0.055 + 0.11 * hash(502 + i * 3)); if (L.some((c) => Math.hypot(c[0] - ux, c[1] - uy) < c[2] + big + 0.03)) continue; L.push([ux, uy, big, i]); } return L; })();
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
    s += fill(blob(cx, cy, R * 1.15, R * 0.88, 600 + i, 0.2, 9), mix(M.moonD, M.boneD, 0.2), 0.95) + fill(blob(cx + R * 0.16, cy + R * 0.2, R * 0.82, R * 0.58, 640 + i, 0.16, 8), mix(M.moon, M.moonD, 0.35), 0.9);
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
  const { step = 150, N = 12, cols = [M.mtn, M.mtnD, M.mtnSnow] } = o, PX = N * step, off = wrap(shift, PX), cnt = N + Math.ceil(1260 / step) + 2;
  const hi = (k) => 0.5 + 0.5 * hash(seed + k * 5), lo = (k) => 0.1 + 0.22 * hash(seed + k * 5 + 1);
  const V = []; for (let i = -1; i < cnt; i++) { const k = ((i % N) + N) % N, x = i * step - off + X0 + jit(seed + k * 3, step * 0.12); V.push({ x: x + step * 0.5 * 0, y: horizon - hgt * hi(k), pk: 1, k }); V.push({ x: x + step * 0.5 + jit(seed + k * 3 + 1, step * 0.1), y: horizon - hgt * lo(k), pk: 0, k }); }
  let s = fill(`M${n(V[0].x)},${n(horizon + 60)}L` + V.map((p) => `${n(p.x)},${n(p.y)}`).join("L") + `L${n(V[V.length - 1].x)},${n(horizon + 60)}Z`, cols[0]);
  V.forEach((p, j) => {
    if (!p.pk || j === 0 || j === V.length - 1) return; const l = V[j - 1], r = V[j + 1], hh = horizon - p.y, k = p.k;
    s += fill(pc([[p.x, p.y], [r.x, r.y], [r.x - step * 0.2, horizon + 10], [p.x + step * 0.04, horizon + 10], [p.x - step * 0.02, p.y + hh * 0.5]]), cols[1], 0.85);
    const f = 0.34 + 0.12 * hash(seed + k), pl = (u) => [lerp(p.x, l.x, u), lerp(p.y, l.y, u)], pr = (u) => [lerp(p.x, r.x, u), lerp(p.y, r.y, u)];
    s += fill(pc([[p.x, p.y - 2], pr(f), [pr(f)[0] - step * 0.05, pr(f)[1] - hh * 0.07], pl(f * 0.5 + 0.28)[0] === 0 ? pl(f) : [p.x + step * 0.07, p.y + hh * (f * 0.6)], [p.x - step * 0.04, p.y + hh * f * 0.95], pl(f * 0.95)]), cols[2], 0.96);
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
  s += line(`M${n(T[7][0])},${n(T[7][1])}L${n(T[0][0])},${n(T[0][1])}L${n(T[1][0])},${n(T[1][1])}L${n(T[2][0])},${n(T[2][1])}L${n(T[3][0])},${n(T[3][1])}`, Math.max(1.2, lw * 0.5), E.moonRim, 0.55);
  const gl = (18 + spd * 0.2) * sc * near;
  return s + line(`M${n(cx - w * 0.12)},${n(yc - hy * 0.55)}h${n(gl)}`, Math.max(1.4, 3.2 * sc), M.iceL, 0.8) + line(`M${n(cx + w * 0.2)},${n(yc + hy * 0.3)}h${n(gl * 0.7)}M${n(cx - w * 0.38)},${n(yc - hy * 0.75)}h${n(w * 0.14 + spd * 0.08 * sc)}`, Math.max(1.2, 2.4 * sc), M.snowL, 0.65);
}
function iceField(o) {
  const { y0, y1 = Y1, shift = 0, rows = 11, gain = 1, seed = 1, sx = 700, xc = 540, near = 1 } = o;
  const gid = DR.uid("ig");
  let s = `<defs>${grad(gid, y0, y1, [[0, mix(M.skyLow, M.water, 0.35)], [0.12, mix(M.waterL, M.water, 0.4)], [0.45, M.water], [1, M.deepD]])}</defs>` + `<rect x="${X0}" y="${y0 - 2}" width="${X1 - X0}" height="${y1 - y0 + 64}" fill="url(#${gid})"/>`;
  for (let r = 0; r < rows; r++) {
    const u = (r + 0.5) / rows, yc = y0 + (y1 - y0) * Math.pow(u, 1.55) + 10, sc = (0.16 + 1.3 * Math.pow(u, 1.25)) * gain, spd = lerp(0.16, 1, Math.pow(u, 1.15)) * sx, off0 = shift * (spd / sx);
    const sl = []; let acc = 0; for (let i = 0; i < 8; i++) { const w = sc * (i > 4 ? 50 + 90 * hash(seed + r * 9 + i) : 200 + 360 * hash(seed + r * 9 + i)), gap = sc * (10 + (20 + 170 * u * u) * hash(seed + r * 9 + i + 4)); sl.push({ x: acc + w / 2, w, i }); acc += w + gap; }
    const PR = acc, off = wrap(off0, PR);
    for (let k = -1; k <= Math.ceil(1200 / PR) + 1; k++) for (let i = 0; i < 7; i++) { const x = hash(seed + r * 13 + i * 5) * PR + k * PR - off; if (x < X0 - 100 || x > X1 + 100) continue; s += line(`M${n(x)},${n(yc + 22 * sc * (hash(seed + r + i) - 0.3))}h${n((30 + 80 * hash(seed + i + r)) * sc)}`, Math.max(1.2, 2.6 * sc), M.waterL, 0.45); }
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
// ---- the rear / front perspective world: river runs to a vanishing point, banks left + right. dir -1: we look BACK (things come from the edges toward the middle),
// dir +1: we look FORWARD (things come from the middle toward the edges). z = depth (0.7 near .. 13.7 far); ground point (X, z) -> (vp.x + X F / z, vp.y + F / z).
function persp(t, st, o) {
  const { vp, moon: mo, dir = -1, seed = 1, mtnH = 190, dark = 0, R = 0.9, bank = 1, vz = 0.75, far = "" } = o, F = Y1 - vp[1], sp = st.speed ?? 1, T = t * sp, sd = SEEDS(st) + seed;
  const PX = (X, z) => vp[0] + X * F / z, PY = (z) => vp[1] + F / z, zr = 13, zOf = (z0, k = 1) => 0.7 + wrap(z0 + dir * -1 * vz * T * k * -1 * -1, zr);
  // dir -1 (back): z grows with time; dir +1 (forward): z shrinks
  const Z = (z0) => 0.7 + wrap(z0 - dir * vz * T, zr);
  let b = sky(vp[1], { low: mix(M.skyLow, M.snowS, 0.12) }) + clouds(t, { count: 8, y0: 60, y1: vp[1] - 120, seed: 8 + sd, speed: 9 * sp });
  if (mo) b += moon(mo, { t, speed: sp });
  b += mountains(12 * T, vp[1] + 6, mtnH, 5 + sd, { step: 130 });
  const gid = DR.uid("pg"), hz = vp[1];
  b += drift(X0, X1, hz - 16, hz + 30, 90 + sd, { amp: 9, per: 110, cols: [mix(M.mtnD, M.skyLow, 0.3), M.mtnD, M.mtn] });
  b += `<defs>${grad(gid, hz, Y1, [[0, mix(M.snowS, M.skyLow, 0.55)], [0.3, mix(M.snowS, M.snowD, 0.3)], [1, mix(M.snowS, M.snowD, 0.1)]])}</defs><rect x="${X0}" y="${hz}" width="${X1 - X0}" height="${Y1 - hz + 8}" fill="url(#${gid})"/>`;
  // river
  const rid = DR.uid("rg"), edge = (sg) => { const a = []; for (let z = 13.7; z >= 0.6; z -= z > 3 ? 1.4 : 0.5) a.push([PX(sg * (R + 0.06 * Math.sin(z * 2.1 + sg) + 0.03 * Math.sin(z * 5.3)), z), PY(z)]); return a; };
  const L = edge(-1), Rr = edge(1), river = pc([[vp[0], hz], ...L.slice(1), ...Rr.reverse().slice(0, -1)]);
  b += `<defs>${grad(rid, hz, Y1, [[0, mix(M.iceL, M.skyLow, 0.45)], [0.2, mix(M.waterL, M.ice, 0.4)], [0.55, M.water], [1, M.deepD]])}</defs>` + fill(river, `url(#${rid})`) + line(pc(L) , 4, E.ink, 0.0) ;
  b += far;
  const items = [];
  for (let i = 0; i < 22; i++) items.push({ k: "crack", z: 0.7 + hash(sd + i) * zr, X: jit(sd + i + 30, R * 0.92), i });
  for (let i = 0; i < 16; i++) items.push({ k: "streak", z: 0.7 + hash(sd + i + 100) * zr, X: jit(sd + i + 130, R * 0.9), i });
  for (let i = 0; i < 6; i++) for (const sg of [-1, 1]) items.push({ k: "birch", z: 0.7 + (i + hash(sd + i + (sg > 0 ? 50 : 70))) * zr / 6, X: sg * (R + 0.18 + 0.7 * hash(sd + i * 3 + (sg > 0 ? 5 : 9))) * bank, i: i * 2 + (sg > 0 ? 1 : 0) });
  for (let i = 0; i < 5; i++) for (const sg of [-1, 1]) items.push({ k: "mound", z: 0.7 + (i + hash(sd + i + 210 + sg)) * zr / 5, X: sg * (R + 0.1), i: i * 2 + (sg > 0 ? 1 : 0) });
  items.push({ k: "cairn", z: 2.2, X: R + 0.5 }, { k: "cairn", z: 8, X: -R - 0.4 }, { k: "post", z: 1.4, X: -R - 0.22 }, { k: "post", z: 1.9, X: -R - 0.24 }, { k: "post", z: 4.4, X: R + 0.3 }, { k: "post", z: 5, X: R + 0.3 });
  for (let i = 0; i < 16; i++) items.push({ k: "slab", z: 0.7 + hash(sd + i + 300) * zr, X: jit(sd + i + 330, R * 0.75), w: 0.45 + 0.6 * hash(sd + i + 360), i });
  for (let i = 0; i < 14; i++) for (const sg of [-1, 1]) items.push({ k: "mound", z: 0.7 + hash(sd + i * 3 + sg + 400) * zr, X: sg * (R + 0.3 + 2.2 * hash(sd + i + 430 + sg)), i: 40 + i });
  const placed = items.map((q) => ({ ...q, z: Z(q.z - 0.7) })).sort((a, c) => c.z - a.z);
  for (const q of placed) {
    const z = q.z, sx = PX(q.X, z), sy = PY(z), sc = 2.2 / z, fade = clamp((13.4 - z) / 4);
    if (Math.abs(sx - 540) > 900 + 260 * sc || sy > Y1 + 700) continue;
    if (q.k === "crack") { const dz = 0.5 + hash(sd + q.i) * 0.9, dx = jit(sd + q.i + 3, 0.1), pts = [[sx, sy], [PX(q.X + dx * 0.6, z + dz * 0.5), PY(z + dz * 0.5) + jit(q.i, 2)], [PX(q.X + dx, z + dz), PY(z + dz)]]; b += line(P(pts, false, 0.5), Math.max(1.4, 7 / z), M.iceD, 0.8 * fade) + line(P(pts.map(([a, c]) => [a + 2, c + 2.5]), false, 0.5), Math.max(1, 3.5 / z), M.iceL, 0.55 * fade); }
    else if (q.k === "slab") { const w = q.w * F / z; b += `<g opacity="${n(0.35 + 0.65 * fade)}">` + slab(sx, sy, w, 1.2 / z, 700, sd + q.i * 7, 1, 0.07) + "</g>"; }
    else if (q.k === "streak") { const dz = 0.8 + hash(sd + q.i + 7) * 1.4; b += line(`M${n(sx)},${n(sy)}L${n(PX(q.X, z + dz))},${n(PY(z + dz))}`, Math.max(1.4, 6 / z), E.glint, 0.5 * fade) + line(`M${n(sx)},${n(sy)}L${n(PX(q.X, z + dz * 0.6))},${n(PY(z + dz * 0.6))}`, Math.max(1, 3 / z), M.iceL, 0.8 * fade); }
    else if (q.k === "mound") { const w = 520 * sc * (0.7 + 0.6 * hash(sd + q.i + 9)), hh = 62 * sc; b += `<g opacity="${n(0.4 + 0.6 * fade)}">` + fill(P([[sx - w / 2, sy + hh * 0.3], [sx - w * 0.3, sy - hh * 0.35], [sx, sy - hh], [sx + w * 0.3, sy - hh * 0.4], [sx + w / 2, sy + hh * 0.3], [sx, sy + hh * 0.5]], true, 0.5), M.snowS) + fill(P([[sx - w * 0.4, sy + hh * 0.1], [sx - w * 0.15, sy - hh * 0.3], [sx + w * 0.1, sy - hh * 0.6], [sx + w * 0.32, sy - hh * 0.1], [sx, sy + hh * 0.2]], true, 0.5), M.snow, 0.95) + line(P([[sx - w * 0.3, sy - hh * 0.35], [sx - w * 0.05, sy - hh * 0.85], [sx + w * 0.2, sy - hh * 0.6]], false, 0.6), Math.max(2, 7 * sc), M.snowL, 0.85) + `</g>`; }
    else if (q.k === "birch") b += `<g opacity="${n(fade)}">${birch(sx, sy + 8 * sc, sc * 1.15, sd + q.i)}</g>`;
    else if (q.k === "cairn") b += cairn(sx, sy, sc * 1.3, sd + 2);
    else b += post(sx, sy, sc * 1.6, sd + Math.round(q.z * 7));
  }
  if (dark) b += `<rect x="${X0}" y="${Y0}" width="${X1 - X0}" height="${Y1 - Y0}" fill="${M.sky}" opacity="${dark}"/>`;
  return b;
}
const snow3 = (t, st, sd = 0, nn = 120) => ({ mid: snowfall(t, { n: nn, wind: 1, depth: 0, seed: 1 + sd }) + snowfall(t, { n: nn, wind: 1, depth: 1, seed: 2 + sd }), front: snowfall(t, { n: nn, wind: 1, depth: 2, seed: 3 + sd }) });
function FRONT(t, st) { return frame({ back: persp(t, st, { vp: [540, DP.VIEWS.FRONT.at.horizon], moon: DP.VIEWS.FRONT.at.moon, seed: 2 }), ...snow3(t, st, 1) }); }
function PAIR(t, st) { return frame({ back: persp(t, st, { vp: [500, DP.VIEWS.PAIR.at.horizon], moon: DP.VIEWS.PAIR.at.moon, seed: 4 }), ...snow3(t, st, 2) }); }
function HERFACE(t, st) {
  const V = DP.VIEWS.HERFACE.at, w = clamp(st.white ?? 0), sd = SEEDS(st);
  let over = ""; if (w > 0.01) { const cx = 1180, cy = 1980, id = DR.uid("hw"); [[1500, 0.14], [1150, 0.2], [820, 0.26], [520, 0.34]].forEach(([r, a], j) => { over += fill(P(blobPts(cx, cy, r * (0.4 + 0.6 * w), r * (0.4 + 0.6 * w) * 0.9, 61 + j, 0.07, 14), true, 0.5), M.runL, a * w, ' style="mix-blend-mode:screen"'); }); over += `<rect x="${X0}" y="${Y0}" width="1200" height="2040" fill="${M.runL}" opacity="${n(0.1 * w)}" style="mix-blend-mode:screen"/>`; }
  return frame({ back: persp(t, st, { vp: [540, V.horizon], moon: V.moon, seed: 6 }), ...snow3(t, st, 3), over });
}
function NECK(t, st) { const V = DP.VIEWS.NECK.at; return frame({ back: persp(t, st, { vp: [540, V.horizon], moon: V.moon, dir: 1, seed: 8, dark: 0.22, mtnH: 150 }), ...snow3(t, st, 4, 70) }); }
// ---- SADDLE: low beside the horse; ice big in the lower half; cracks shoot from the hoof strike points (st.crack), water wells up
function crackTree(ox, oy, u, seed, drift = 0) {
  let dark = "", lite = "", wells = ""; const sq = 0.42;
  const seg = (px, py, ang, len, dep, ts, q) => {
    const fr = clamp((u - ts) / (0.36 - dep * 0.06)); if (fr <= 0) return;
    const k = 7, pts = [[px, py]]; let x = px, y = py, a0 = ang;
    for (let i = 1; i <= k; i++) { if ((i - 1) / k > fr) break; a0 += jit(q + i, 0.5); const l = len / k * (0.5 + hash(q + i + 9)) * Math.min(1, fr * k - (i - 1) + 0.0001); x += Math.cos(a0) * l; y += Math.sin(a0) * l * sq; pts.push([x, y]); }
    const w0 = Math.max(3.5, 11 - dep * 3.6);
    for (let i = 1; i < pts.length; i++) { const w = Math.max(1.4, w0 * (1 - 0.85 * (i - 1) / k)), dd = `M${n(pts[i - 1][0])},${n(pts[i - 1][1])}L${n(pts[i][0])},${n(pts[i][1])}`; lite += line(dd, w + 7, mix(M.iceL, E.white, 0.6), 0.8); dark += line(dd, w, M.deepD); }
    if (dep === 0 && fr > 0.2) for (let i = 2; i < pts.length - 1; i += 3) { const rx = (16 + 14 * hash(q + i)) * Math.min(1, fr * 1.5), ry = (5 + 4 * hash(q + i + 3)) * Math.min(1, fr * 1.5); wells += fill(blob(pts[i][0], pts[i][1] + 1, rx + 5, ry + 3, q + i, 0.2, 7), mix(M.iceL, E.white, 0.4), 0.8) + fill(blob(pts[i][0], pts[i][1] + 1, rx, ry, q + i, 0.2, 7), M.water); }
    if (dep >= 2) return;
    for (let kk = 2; kk < pts.length - 1; kk++) if (hash(q + kk * 7) > 0.5) seg(pts[kk][0], pts[kk][1], ang + (hash(q + kk) > 0.5 ? 1 : -1) * (0.4 + 0.45 * hash(q + kk + 2)), len * (0.5 - dep * 0.14) * (0.6 + 0.5 * hash(q + kk + 4)), dep + 1, ts + (kk / k) * 0.3, q * 3 + kk);
  };
  seg(ox - drift, oy, Math.PI + jit(seed, 0.1), 820, 0, 0, seed * 13 + 1); seg(ox - drift, oy, Math.PI * 1.1 + jit(seed + 1, 0.1), 440, 1, 0.05, seed * 13 + 5); seg(ox - drift, oy, Math.PI * 0.88, 300, 1, 0.04, seed * 13 + 9);
  return lite + dark + wells;
}
function SADDLE(t, st) {
  const V = DP.VIEWS.SADDLE.at, sp = st.speed ?? 1, hz = V.horizon, sd = SEEDS(st), T = t * sp;
  let back = sky(hz) + clouds(t, { count: 7, y0: 80, y1: 880, seed: 12 + sd, speed: 11 * sp }) + mountains(12 * T, hz + 8, 230, 13 + sd) + `<rect x="${X0}" y="${hz + 4}" width="${X1 - X0}" height="30" fill="${M.snowS}"/>`;
  back += iceField({ y0: hz + 22, shift: 700 * T, rows: 9, gain: 1.75, seed: 22 + sd });
  back += bank(120 * T, hz + 14, { seed: 14 + sd, sc: 1.4 });
  const cs = [{ x: 900, y: 1640, u: st.crack ?? 0, drift: st.drift ?? 0, seed: 3 }, { x: 790, y: 1730, u: clamp((st.crack ?? 0) * 1.25 - 0.22), drift: st.drift ?? 0, seed: 7 }, ...(st.cracks ?? []).map((c, i) => ({ seed: 11 + i, ...c }))];
  for (const c of cs) if (c.u > 0.001) back += crackTree(c.x, c.y, c.u, c.seed ?? 1, c.drift ?? 0);
  return frame({ back, mid: snowfall(t, { n: 110, wind: 1, depth: 0, seed: 5 + sd }) + snowfall(t, { n: 110, wind: 1, depth: 1, seed: 6 + sd }), front: nearSlabs(700 * T, 1925, 9 + sd, 1.3) + snowfall(t, { n: 100, wind: 1, depth: 2, seed: 7 + sd }), over: glints(t, 700 * T, hz + 260, 1500, 16 + sd, 5) });
}
// ---- UNDER: a painting of its own, the river cut open: ice band, teal depths, the frozen-shut hole, lantern, glove, weed, fish
const ease = DP.ease;
function leg(x0, p, ky) { // one dark horse leg, knee down; p 0..1 of the stride (0 = strike)
  const st = p < 0.3, ph = st ? 0 : (p - 0.3) / 0.7, lift = st ? 0 : Math.sin(Math.PI * ph) ** 0.8;
  const hx = st ? x0 + 46 - 130 * (p / 0.3) : lerp(x0 - 84, x0 + 46, ease(ph)), hy = 515 - 168 * lift, kx = x0, ky2 = ky + 6 * Math.sin(p * 6.283);
  const fx = lerp(kx, hx, 0.66) + (st ? -4 : -32 * lift), fy = lerp(ky2, hy, 0.74) - (st ? 0 : 6 * lift);
  const body = taper([[kx, ky2 - 80], [kx - 4, ky2], [fx, fy - 6], [hx - 3, hy - 36]], 66, 34, 6, 7);
  let s = fill(body, M.horseD) + fill(taper([[kx - 18, ky2 - 70], [kx - 20, ky2 + 6], [fx - 11, fy - 8]], 12, 6, 0, 3), M.horse, 0.9) + line(body, 6, E.ink, 0.9);
  // the sock: pale patch with zigzag, then the dark hoof
  const sk = pc([[fx - 21, fy - 36], [fx + 20, fy - 40], [fx + 22, fy + 3], [hx + 24, hy - 14], [hx - 22, hy - 14], [fx - 24, fy + 3]]);
  s += fill(sk, M.maneD) + fill(pc([[fx - 21, fy - 36], [fx + 20, fy - 40], [fx + 20, fy - 26], [fx - 21, fy - 22]]), M.mane, 0.95) + line(`M${n(fx - 20)},${n(fy - 14)}l8,8l8,-8l8,8l8,-8`, 3, M.maneDD, 0.9);
  const hoof = pc([[hx - 24, hy - 16], [hx + 24, hy - 18], [hx + 32, hy + 4], [hx - 30, hy + 5]]); s += fill(hoof, M.blackD) + fill(pc([[hx - 22, hy - 14], [hx - 4, hy - 15], [hx - 8, hy]]), M.blackL, 0.7) + line(hoof, 5, E.ink);
  return s;
}
const mouldy = (cx, cy, rx, ry, sd, np = 9) => P(blobPts(cx, cy, rx, ry, sd, 0.2, np));
function UNDER(t, st) {
  const V = DP.VIEWS.UNDER.at, sd = SEEDS(st), IT = 520, IB = 640, ages = st.hoof ?? [0, 1, 2, 3].map((i) => wrap(t * 2.2 - i * 0.23, 1) / 2.2), fish = st.fish ?? ease(clamp((t - 0.2) / 3));
  const wid = DR.uid("wt");
  let b = sky(IT, { top: M.sky, mid: mix(M.sky, M.sky2, 0.5), low: M.skyLow }) + clouds(t, { count: 4, y0: 40, y1: 400, seed: 3 + sd, speed: 10 });
  b += mountains(12 * t, IT - 6, 130, 5 + sd, { step: 120 }) + drift(X0, X1, IT - 26, IT + 10, 21 + sd, { amp: 8, per: 100, cols: [M.mtnD, mix(M.mtnD, M.mtn, 0.4), M.mtn] });
  // water, four depths of teal
  b += `<defs>${grad(wid, IB, Y1, [[0, mix(M.waterL, M.run, 0.25)], [0.25, M.waterL], [0.55, M.deep], [1, M.deepD]])}</defs><rect x="${X0}" y="${IB - 10}" width="${X1 - X0}" height="${Y1 - IB + 12}" fill="url(#${wid})"/>`;
  [[820, M.deep, 0.55, 0.5], [1100, M.deepD, 0.55, 0.7], [1330, M.water, 0.65, 0.9]].forEach(([y, col, a, sp], j) => { const pts = []; for (let x = X0; x <= X1 + 120; x += 120) pts.push([x, y + 26 * Math.sin(x * 0.006 + t * sp + j * 2) + jit(sd + j * 9 + x, 16)]); b += fill(P(pts, false, 0.5) + `L${X1 + 120},${Y1}L${X0},${Y1}Z`, col, a); });
  // the ice band seen from below-side
  const bot = []; for (let x = X0; x <= X1 + 40; x += 44) bot.push([x, IB + jit(sd + x * 0.37, 15) + (hash(sd + x) > 0.8 ? 18 : 0)]);
  const bandD = `M${X0},${IT}H${X1}V${IB}` + bot.slice().reverse().map(([x, y]) => `L${n(x)},${n(y)}`).join("") + "Z", iid = DR.uid("ib");
  b += `<defs>${grad(iid, IT, IB + 30, [[0, mix(E.white, M.iceL, 0.55)], [0.2, mix(E.white, M.iceL, 0.25)], [0.65, M.iceL], [1, mix(M.iceL, M.ice, 0.4)]])}</defs>` + fill(bandD, `url(#${iid})`);
  const cid = DR.uid("bc"); b += clipR(cid, bandD) + `<g clip-path="url(#${cid})">`;
  for (let i = 0; i < 16; i++) { const x = lerp(X0, X1, hash(sd + i * 3)), y = lerp(IT + 14, IB - 6, hash(sd + i * 3 + 1)); b += line(`M${n(x)},${n(y)}l${n(80 + 160 * hash(sd + i))},${n(jit(sd + i, 6))}`, 3 + 5 * hash(sd + i + 4), i % 3 ? M.iceL : M.ice, 0.55); }
  for (let i = 0; i < 40; i++) { const x = lerp(X0, X1, hash(sd + 200 + i)), y = lerp(IT + 18, IB - 8, hash(sd + 201 + i)); b += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(2 + 4 * hash(sd + i + 7))}" ry="${n(2 + 3 * hash(sd + i + 8))}" fill="${E.glint}" opacity=".5"/>`; }
  // the hole, frozen shut: a paler jagged star with trapped bubbles
  const hx = V.hole.x, hy = 590, hw = V.hole.w / 2, star = []; for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283, spike = i % 2 === 0, r = spike ? 1 - 0.28 * hash(sd + i) : 0.46 + 0.14 * hash(sd + i + 30); star.push([hx + Math.cos(a) * hw * r, hy + Math.sin(a) * 52 * r * 1.15]); }
  b += fill(pc(star), mix(M.iceL, E.white, 0.45)) + fill(pc(star.map(([x, y]) => [hx + (x - hx) * 0.62, hy + (y - hy) * 0.6])), mix(M.iceL, E.white, 0.8), 0.7);
  for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 + 0.3; b += line(`M${n(hx)},${n(hy)}L${n(hx + Math.cos(a) * hw * 0.9)},${n(hy + Math.sin(a) * 50)}`, 2.2, M.ice, 0.6); }
  for (let i = 0; i < 15; i++) { const a = hash(sd + i * 5) * 6.283, d = Math.sqrt(hash(sd + i * 5 + 1)) * 0.78, bx = hx + Math.cos(a) * hw * d, by = hy + Math.sin(a) * 40 * d, r = 3 + 9 * hash(sd + i * 5 + 2) ** 2; b += `<ellipse cx="${n(bx)}" cy="${n(by)}" rx="${n(r)}" ry="${n(r * 0.9)}" fill="${M.waterL}" opacity=".55"/><ellipse cx="${n(bx - r * 0.25)}" cy="${n(by - r * 0.3)}" rx="${n(r * 0.4)}" ry="${n(r * 0.3)}" fill="${E.glint}" opacity=".9"/><path d="M${n(bx - r)},${n(by)}A${n(r)},${n(r * 0.9)} 0 0 0 ${n(bx + r)},${n(by)}" fill="none" stroke="${M.iceD}" stroke-width="1.8"/>`; }
  b += line(pc(star), 3, M.iceD, 0.7) + `</g>`;
  b += fill(`M${X0},${IT}H${X1}V${IT + 10}H${X0}Z`, M.snowL, 0.9) + line(`M${X0},${IT + 11}H${X1}`, 3, E.ink, 0.6);
  // the pale spikes under the hole (the lid froze thicker than the river)
  for (let i = 0; i < 7; i++) { const x = hx - hw * 0.7 + i * hw * 0.23, hh = 22 + 40 * hash(sd + i + 60); b += fill(pc([[x - 12, IB - 4], [x + 12, IB - 6], [x + jit(i, 6), IB + hh]]), mix(M.iceL, E.white, 0.35), 0.9) + line(pc([[x - 12, IB - 4], [x + jit(i, 6), IB + hh], [x + 12, IB - 6]]), 2.4, E.ink, 0.6); }
  b += line(P(bot, false, 0.3), 4, E.ink, 0.65);
  // the hooves drum over the ice, white rings run through it
  const xs = [250, 470, 700, 900]; ages.forEach((ag, i) => { if (ag < 0.55) for (let k = 0; k < 2; k++) { const rr = 40 + 520 * ease(clamp((ag - k * 0.07) / 0.5)), a = clamp(1 - (ag - k * 0.07) / 0.5); if (a > 0.02 && ag - k * 0.07 > 0) b += `<g clip-path="url(#${cid})">` + line(P(blobPts(xs[i] + 46, 590, rr, rr * 0.12, 90 + i * 3 + k, 0.05, 20)), 5 - 2 * k, E.white, 0.9 * a) + `</g>`; } });
  ages.forEach((ag, i) => { b += leg(xs[i], clamp(ag * 2.2, 0, 0.999), 210 + (i % 2) * 20); });
  // weed (drifting), stones, the bed
  const bedY = 1520, bed = []; for (let x = X0; x <= X1 + 60; x += 60) bed.push([x, bedY + 18 * Math.sin(x * 0.01) + jit(sd + x, 10)]);
  b += fill(P(bed, false, 0.5) + `L${X1 + 60},${Y1}L${X0},${Y1}Z`, mix(M.deepD, M.earthD, 0.45)) + fill(P(bed.map(([x, y]) => [x, y + 40 + jit(x, 8)]), false, 0.5) + `L${X1 + 60},${Y1}L${X0},${Y1}Z`, mix(M.deepD, M.earthD, 0.7), 0.9);
  const weed = (bx, by, hgt, ph, wd, col, q) => { const pts = []; for (let k = 0; k <= 5; k++) { const u = k / 5; pts.push([bx + Math.sin(t * 0.7 + ph + u * 2.2) * 36 * u * u * (hgt / 400) + jit(q + k, 6 * u), by - hgt * u]); } return fill(taper(pts, wd, 2, 4, q), col) + line(P(pts.map(([x, y]) => [x - wd * 0.12, y]), false, 0.5), 2, mix(col, M.weed, 0.6), 0.6); };
  b += weed(120, bedY + 20, 520, 0, 24, M.weedD, 3) + weed(190, bedY + 30, 360, 2, 20, M.weed, 5) + weed(930, bedY + 30, 620, 1, 26, M.weedD, 9) + weed(1000, bedY + 20, 400, 3.4, 20, M.weed, 12) + weed(640, bedY + 40, 240, 5, 16, M.weed, 15) + weed(560, bedY + 44, 170, 1.4, 14, M.weedD, 18);
  for (let i = 0; i < 16; i++) { const x = lerp(X0, X1, (i + hash(sd + i + 70)) / 16), y = bedY + 40 + 220 * hash(sd + i + 80) ** 1.4, rx = 40 + 70 * hash(sd + i + 90), ry = rx * (0.4 + 0.2 * hash(sd + i)); b += fill(mouldy(x, y, rx, ry, sd + i * 3), M.mussel) + fill(mouldy(x - rx * 0.1, y - ry * 0.25, rx * 0.7, ry * 0.5, sd + i * 3 + 1), mix(M.mussel, M.deep, 0.5), 0.9) + line(mouldy(x, y, rx, ry, sd + i * 3), 3.4, E.ink, 0.8); }
  // the lantern on stones, the last glow breathes
  const L0 = V.lantern, lx = L0.x, ly = 1470, br = 0.55 + 0.3 * Math.sin(t * 1.9) + 0.1 * Math.sin(t * 4.3 + 1);
  for (const [dx, dy, rx, ry, k] of [[-62, 48, 62, 28, 0], [58, 54, 58, 26, 1], [0, 66, 80, 24, 2], [-14, 30, 46, 22, 3]]) b += fill(mouldy(lx + dx, ly + dy, rx, ry, 300 + k), M.mussel) + fill(mouldy(lx + dx - 6, ly + dy - ry * 0.3, rx * 0.7, ry * 0.5, 310 + k), M.deep, 0.9) + line(mouldy(lx + dx, ly + dy, rx, ry, 300 + k), 3.6, E.ink, 0.85);
  b += `<g transform="translate(${lx},${ly + 40}) scale(1.35) translate(${-lx},${-ly - 40}) rotate(-9 ${lx} ${ly + 30})">` + fill(pc([[lx - 52, ly + 28], [lx + 52, ly + 28], [lx + 44, ly + 40], [lx - 44, ly + 40]]), M.iron) + fill(pc([[lx - 44, ly + 28], [lx - 40, ly - 70], [lx + 40, ly - 70], [lx + 44, ly + 28]]), mix(M.deepD, M.flame, 0.0 + 0.35 * br)) + fill(pc([[lx - 36, ly + 22], [lx - 33, ly - 60], [lx + 33, ly - 60], [lx + 36, ly + 22]]), mix(M.deep, E.flame, 0.5 * br), 0.9) + fill(blob(lx, ly - 4, 14, 24, 5, 0.2, 7), E.flameCore, 0.5 * br);
  b += line(`M${lx - 42},${ly - 22}H${lx + 42}M${lx},${ly + 28}V${ly - 70}`, 4, M.iron) + line(pc([[lx - 44, ly + 28], [lx - 40, ly - 70], [lx + 40, ly - 70], [lx + 44, ly + 28]]), 5, E.ink) + fill(pc([[lx - 52, ly - 70], [lx + 52, ly - 70], [lx + 30, ly - 94], [lx - 30, ly - 94]]), M.iron) + line(pc([[lx - 52, ly - 70], [lx + 52, ly - 70], [lx + 30, ly - 94], [lx - 30, ly - 94]]), 5, E.ink) + line(`M${lx - 26},${ly - 94}Q${lx},${ly - 140} ${lx + 26},${ly - 94}`, 6, M.iron) + `</g>`;
  // one black glove, a mitten with a thumb
  const gx = 790, gy = 1480, gr = -14 + 6 * Math.sin(t * 0.9), gp = [[-70, -30], [-64, 30], [-10, 40], [40, 44], [80, 34], [98, 6], [94, -20], [78, -34], [60, -44], [30, -46], [4, -40], [-28, -38]];
  b += `<g transform="translate(${gx},${gy}) rotate(${n(gr)}) scale(1.3)">` + fill(P([[-72, -34], [-68, 34], [-118, 40], [-124, -26]], true, 0.3), M.blackD) + line("M-96,-30V34M-106,-28V36", 2.4, M.blackL, 0.6) + fill(P([[-30, -34], [-14, -64], [8, -86], [30, -80], [26, -52], [10, -36]], true, 0.5), M.black) + line(P([[-30, -34], [-14, -64], [8, -86], [30, -80], [26, -52]], false, 0.5), 4, E.ink) + fill(P(gp, true, 0.5), M.black) + fill(P([[-50, -22], [-44, 8], [8, 16], [54, 12], [72, -8], [24, -24]], true, 0.5), M.blackL, 0.85) + line(P(gp, true, 0.5), 4.4, E.ink) + line("M62,-40Q70,-6 66,36M82,-30Q88,-4 86,28", 2.6, M.blackD, 0.9) + line("M-6,-30Q10,-14 4,2", 2.6, M.blackD, 0.7) + `</g>`;
  b += weed(gx + 34, gy + 30, 110, 2.2, 12, M.weed, 25);
  // small fish, turning away
  for (let i = 0; i < 5; i++) { const fx0 = 300 + 70 * i + jit(sd + i, 30), fy0 = 980 + 60 * i % 190 + jit(sd + i + 3, 30), f = clamp(fish * 1.15 - i * 0.04), ang = lerp(0.0, 2.9, ease(f * 1.3)) , fx = fx0 - 300 * ease(f) * (1 + 0.2 * i), fy = fy0 + 90 * ease(f), sz = 36 + 10 * hash(sd + i + 5), wag = Math.sin(t * 9 + i * 1.7) * 6;
    b += `<g transform="translate(${n(fx)},${n(fy)}) rotate(${n(ang * 57.3)}) scale(${n(1 - 0.35 * ease(f))})">` + fill(P([[-sz * 1.2, wag * 0.4], [-sz * 0.4, -sz * 0.45], [sz * 0.5, -sz * 0.38], [sz * 1.2, 0], [sz * 0.5, sz * 0.4], [-sz * 0.4, sz * 0.42]], true, 0.5), M.deep) + fill(P([[-sz * 0.5, sz * 0.08], [sz * 0.5, sz * 0.05], [sz * 0.6, sz * 0.34], [-sz * 0.3, sz * 0.36]]), M.run, 0.7) + fill(pc([[-sz * 1.1, wag * 0.4], [-sz * 1.9, -sz * 0.55 + wag], [-sz * 1.8, sz * 0.6 + wag]]), M.deepD) + `<circle cx="${n(sz * 0.8)}" cy="${n(-sz * 0.08)}" r="${n(sz * 0.1)}" fill="${E.white}"/>` + line(P([[-sz * 1.2, wag * 0.4], [-sz * 0.4, -sz * 0.45], [sz * 0.5, -sz * 0.38], [sz * 1.2, 0], [sz * 0.5, sz * 0.4], [-sz * 0.4, sz * 0.42]], true, 0.5), 2.4, E.ink, 0.8) + `</g>`; }
  // light in the water (shafts), glow of the lantern, drifting motes
  let over = ""; const sid = DR.uid("ls");
  over += `<defs>${grad(sid, IB, 1500, [[0, M.runL, 0.55], [0.5, M.run, 0.22], [1, M.run, 0]])}</defs>`;
  for (let i = 0; i < 6; i++) { const x0 = 120 + i * 170 + jit(sd + i, 40), w = 60 + 50 * hash(sd + i + 3), sk = 150 + 50 * Math.sin(t * 0.4 + i), x1 = x0 + sk; over += `<path d="${pc([[x0, IB - 10], [x0 + w, IB - 10], [x1 + w * 2.2, 1500], [x1 - w * 0.4, 1500]])}" fill="url(#${sid})" opacity="${n(0.5 + 0.3 * Math.sin(t * 0.7 + i * 2))}" style="mix-blend-mode:screen"/>`; }
  over += `<path d="${pc([[hx - 90, IB], [hx + 90, IB], [hx + 330, 1500], [hx - 40, 1500]])}" fill="url(#${sid})" opacity=".55" style="mix-blend-mode:screen"/>`;
  { const gid2 = DR.uid("lg"); over += `<defs>${radial(gid2, lx, ly - 20, 300, [[0, E.flame, 0.55 * br], [0.25, E.flame, 0.28 * br], [0.6, M.halo, 0.08 * br], [1, M.halo, 0]])}</defs><rect x="${lx - 320}" y="${ly - 340}" width="640" height="640" fill="url(#${gid2})" style="mix-blend-mode:screen"/>`; }
  for (let i = 0; i < 34; i++) { const x = wrap(hash(sd + i * 2) * 1200 + Math.sin(t * 0.3 + i) * 20, 1200) + X0, y = wrap(hash(sd + i * 2 + 1) * 1000 - t * (8 + 14 * hash(sd + i)), 1000) + 660; over += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(1.4 + 2.2 * hash(sd + i + 9))}" ry="${n(1.2 + 1.6 * hash(sd + i + 5))}" fill="${M.runL}" opacity=".5"/>`; }
  return frame({ back: b, front: snowfall(t, { n: 70, wind: 1, depth: 1, seed: 3 + sd, y1: 520 }) + snowfall(t, { n: 30, wind: 1, depth: 2, seed: 4 + sd, y1: 520 }), over });
}
// ---- SMILE: very close; dark quiet sky, a dark bank blurred by SHAPE (stacked soft copies, no filter)
function SMILE(t, st) {
  const sp = st.speed ?? 1, T = t * sp, sd = SEEDS(st) + 9, hz = 1330; let b = sky(hz, { low: mix(M.skyLow, M.sky2, 0.4) }) + clouds(t, { count: 6, y0: 60, y1: 1000, seed: 41 + sd, speed: 12 * sp, a: 0.7, wmin: 220, wmax: 520, hmin: 18, hmax: 40 });
  { const id = DR.uid("sm"); b += `<defs>${radial(id, 150, 400, 560, [[0, M.moon, 0.2], [0.35, M.halo, 0.2], [1, M.halo, 0]])}</defs><rect x="${X0}" y="${Y0}" width="${X1 - X0}" height="1500" fill="url(#${id})"/>`; }
  b += mountains(12 * T, hz + 10, 190, 7 + sd, { step: 190 }) + `<rect x="${X0}" y="${hz}" width="${X1 - X0}" height="${Y1 - hz + 10}" fill="${mix(M.snowS, M.skyLow, 0.35)}"/>`;
  const gid = DR.uid("sg"); b += `<defs>${grad(gid, hz, Y1, [[0, mix(M.snowS, M.skyLow, 0.6)], [0.25, mix(M.ice, M.skyLow, 0.3)], [1, M.iceD]])}</defs><rect x="${X0}" y="${hz + 30}" width="${X1 - X0}" height="${Y1 - hz}" fill="url(#${gid})"/>`;
  const soft = (d, col, a0 = 0.9) => [[10, 0.3], [5, 0.45], [0, a0]].map(([e, a]) => `<path d="${d}" fill="${col}" opacity="${n(a)}" stroke="${col}" stroke-width="${n(e * 2.4)}" stroke-linejoin="round"/>`).join("");
  const tile = 2200, off = wrap(240 * T, tile);
  for (let c = -1; c <= 1; c++) for (let i = 0; i < 6; i++) { const x = (i + 0.4 + 0.3 * hash(sd + i)) * tile / 6 + c * tile - off, w = 340 + 380 * hash(sd + i + 3), h = 150 + 170 * hash(sd + i + 6); if (x + w < X0 || x - w > X1) continue; b += soft(P([[x - w, hz + 60], [x - w * 0.6, hz - h * 0.4], [x - w * 0.15, hz - h], [x + w * 0.3, hz - h * 0.7], [x + w * 0.75, hz - h * 0.2], [x + w, hz + 60]], true, 0.5), M.blackD, 0.95); }
  const off2 = wrap(120 * T, 1900);
  for (let c = -1; c <= 1; c++) for (let i = 0; i < 5; i++) { const x = (i + 0.5) * 1900 / 5 + c * 1900 - off2, h = 260 + 160 * hash(sd + i + 20); if (x < X0 - 100 || x > X1 + 100) continue; b += soft(`M${n(x - 14)},${n(hz + 40)}L${n(x - 6)},${n(hz - h)}L${n(x + 8)},${n(hz - h)}L${n(x + 18)},${n(hz + 40)}Z`, M.birch, 0.9) + soft(P([[x, hz - h * 0.7], [x - 60, hz - h * 0.9], [x - 110, hz - h * 1.0]], false, 0.5) + "L" + `${x - 108},${hz - h * 0.98}`, M.birch, 0.6).replace(/fill="[^"]*"/g, 'fill="none"'); }
  const off3 = wrap(520 * T, 2300);
  for (let c = -1; c <= 1; c++) for (let i = 0; i < 4; i++) { const x = (i + 0.5) * 2300 / 4 + c * 2300 - off3 + jit(sd + i, 120), w = 500 + 300 * hash(sd + i + 50); b += soft(P([[x - w, Y1], [x - w * 0.7, 1580], [x - w * 0.2, 1530], [x + w * 0.4, 1570], [x + w, Y1]], true, 0.5), i % 2 ? M.iceL : M.ice, 0.5); }
  return frame({ back: b, ...snow3(t, st, 5, 100) });
}
// ---- FAR: the river leads to the small black church on its hill in front of the moon; one stroke of the bell; a ring of small birds
function FAR(t, st) {
  const V = DP.VIEWS.FAR.at, sd = SEEDS(st), C = V.church, bu = clamp(st.birds ?? 0);
  let far = fill(P([[120, 1060], [250, 1046], [420, 1010], [560, 996], [700, 994], [860, 1004], [1000, 1030], [1140, 1060], [600, 1072]], true, 0.5), M.snowS) + fill(P([[360, 1034], [520, 1008], [680, 1004], [840, 1012], [960, 1038]], true, 0.5), M.snow, 0.9);
  for (let i = 0; i < 5; i++) { const x = 420 + i * 62 + jit(sd + i, 22), y = 1016 + jit(sd + i + 5, 5); far += line(`M${n(x)},${n(y)}v-20M${n(x - 6)},${n(y - 14)}h12`, 3.2, M.cross); far += fill(pc([[x - 7, y - 20], [x + 7, y - 20], [x + 3, y - 24]]), M.snowL, 0.9); }
  far += birch(430, 1030, 0.34, 4 + sd) + birch(900, 1040, 0.4, 9 + sd) + birch(950, 1046, 0.3, 13 + sd) + church(C.x, C.y, 1, { bell: st.bell ?? 0, t });
  const back = persp(t, st, { vp: [C.x, 1020], moon: V.moon, seed: 12, mtnH: 220, far, R: 0.55 });
  let mid = ""; if (bu > 0.01) for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283 + jit(sd + i, 0.2), u = clamp(bu * 1.3 - 0.04 * (i % 4)), r = 40 + 330 * Math.sqrt(u), x = C.x + Math.cos(a) * r * 1.35, y = V.bell.y + 60 + Math.sin(a) * r * 0.5 - 170 * u, s = 9 + 7 * hash(sd + i), wf = Math.sin(t * 15 + i * 1.9);
    mid += line(`M${n(x - s * 1.5)},${n(y - s * (0.2 + 0.7 * wf))}Q${n(x - s * 0.5)},${n(y - s * (0.4 + 0.3 * wf))} ${n(x)},${n(y)}Q${n(x + s * 0.5)},${n(y - s * (0.4 + 0.3 * wf))} ${n(x + s * 1.5)},${n(y - s * (0.2 + 0.7 * wf))}`, 3.6 + s * 0.12, M.blackD, 0.95 * clamp(u * 6)); }
  return frame({ back, mid: mid + snowfall(t, { n: 90, wind: 1, depth: 0, seed: 1 + sd }) + snowfall(t, { n: 80, wind: 1, depth: 1, seed: 2 + sd }), front: snowfall(t, { n: 60, wind: 1, depth: 2, seed: 3 + sd }) });
}
// ---- LEAP: two ice shelves and a black gap; st.gapShift moves the world; spray + ice chips at take-off and landing
function burst(ox, oy, u, dir, seed) {
  if (u <= 0.001 || u >= 1) return ""; let s = ""; const a = 1 - u;
  for (let i = 0; i < 20; i++) { const an = -Math.PI / 2 + dir * (0.2 + 1.1 * hash(seed + i)), v = 260 + 380 * hash(seed + i + 40), x = ox + Math.cos(an) * v * u * 0.9, y = oy + Math.sin(an) * v * u * 0.9 + 520 * u * u, r = (3 + 9 * hash(seed + i + 80)) * (1 - 0.4 * u);
    s += i % 3 ? `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(r * 0.8)}" ry="${n(r * 1.2)}" fill="${i % 2 ? E.white : M.runL}" opacity="${n(a * 0.9)}"/>` : fill(pc([[x - r, y], [x, y - r * 1.2], [x + r * 1.1, y + r * 0.2], [x - r * 0.2, y + r]]), M.iceL, a) + line(pc([[x - r, y], [x, y - r * 1.2], [x + r * 1.1, y + r * 0.2], [x - r * 0.2, y + r]]), 2, E.ink, a * 0.7); }
  return s;
}
function LEAP(t, st) {
  const V = DP.VIEWS.LEAP.at, sd = SEEDS(st), gs = st.gapShift ?? 0, gx = V.gap.x + gs, hw = V.gap.w / 2, hz = V.horizon, T = t * (st.speed ?? 1), top = V.iceTop;
  let b = sky(hz) + clouds(t, { count: 8, y0: 60, y1: 900, seed: 17 + sd, speed: 11 }) + moon(V.moon, { t }) + mountains(12 * T - gs * 0.017, hz + 8, 220, 19 + sd) + `<rect x="${X0}" y="${hz + 4}" width="${X1 - X0}" height="30" fill="${M.snowS}"/>`;
  b += iceField({ y0: hz + 22, y1: top - 40, shift: -gs * 0.9 + 80 * T, rows: 6, gain: 0.9, seed: 33 + sd }) + bank(-gs * 0.17 + 40 * T, hz + 14, { seed: 23 + sd, sc: 1.2 });
  // black water under everything (gap + beneath the shelf faces)
  const wid = DR.uid("lw"); b += `<defs>${grad(wid, top - 70, Y1, [[0, M.deepD], [0.4, M.blackD], [1, M.blackD]])}</defs><rect x="${X0}" y="${top - 70}" width="${X1 - X0}" height="${Y1 - top + 80}" fill="url(#${wid})"/>`;
  b += glints(t, 0, top + 90, 1850, 40 + sd, 6, 0.6);
  for (let i = 0; i < 3; i++) { const x = gx - hw * 0.6 + i * hw * 0.55, y = top + 20 + 40 * i + 5 * Math.sin(t * 2 + i); b += slab(x, y, 110 + 40 * hash(sd + i), 0.6, 120, sd + i * 7, 0.4, 0.1); }
  const shelf = (x0, x1, sgn, q) => { // the top plane (far edge top-70, lip at `top`), the broken end toward the gap, the face under the lip
    const e = sgn > 0 ? x1 : x0, jag = (k) => jit(q + k, 16), end = [[e, top - 60], [e - sgn * 26 + jag(1), top - 30], [e - sgn * 6 + jag(2), top], [e - sgn * 34 + jag(3), top + 50], [e - sgn * 10 + jag(4), top + 96], [e - sgn * 40 + jag(5), top + 150], [e - sgn * 14 + jag(6), top + 190]];
    const far = [[sgn > 0 ? x0 : x1, top - 62]], bot = [[sgn > 0 ? x0 : x1, top + 190]];
    const topPoly = pc([...far, end[0], end[1], end[2], [sgn > 0 ? x0 : x1, top]]), face = pc([[sgn > 0 ? x0 : x1, top], end[2], end[3], end[4], end[5], end[6], ...bot]);
    const fid = DR.uid("fc"), x2 = sgn > 0 ? x0 : x1, mn = Math.min(x0, e), mx = Math.max(x1, e);
    let s = fill(face, M.iceD) + clipR(fid, face) + `<g clip-path="url(#${fid})">`;
    for (let i = 0; i < 16; i++) { const x = lerp(mn, mx, hash(q + i * 3)), y = top + 8 + 160 * hash(q + i * 3 + 1); s += line(`M${n(x)},${n(y)}h${n(60 + 160 * hash(q + i))}`, 3 + 6 * hash(q + i + 5), i % 3 ? M.deep : M.ice, 0.55); }
    for (let i = 0; i < 20; i++) { const x = lerp(mn, mx, hash(q + 100 + i)); s += line(`M${n(x)},${n(top + 4)}v${n(40 + 140 * hash(q + 120 + i))}`, 2.2, M.iceL, 0.28); }
    s += `</g>` + line(face, 5, E.ink, 0.9) + fill(topPoly, M.ice) + fill(pc([[x2 - sgn * 0, top - 40], [e, top - 40], [e - sgn * 30, top - 12], [x2, top - 6]]), mix(M.ice, M.iceL, 0.4), 0.9) + line(topPoly, 5, E.ink, 0.9) + line(`M${n(x2)},${n(top - 3)}H${n(e - sgn * 6)}`, 5, M.iceL, 0.85);
    for (let i = 0; i < 9; i++) { const x = lerp(mn, mx, (i + hash(q + 200 + i)) / 9), y = top - 50 + 30 * hash(q + 210 + i); s += line(`M${n(x)},${n(y)}l${n(30 + 80 * hash(q + i))},${n(jit(q + i, 6))}`, 2.6, i % 2 ? E.glint : M.iceL, 0.6); }
    for (let i = 0; i < 6; i++) { const x = lerp(mn, mx, hash(q + 250 + i)), y = top - 20 + jit(q + i, 12); s += line(`M${n(x)},${n(y)}l14,6l12,-4l14,8`, 2.2, M.iceD, 0.8); }
    for (let i = 0; i < 6; i++) { const x = lerp(mn + 20, mx - 20, hash(q + 300 + i)), hh = 12 + 40 * hash(q + 310 + i); s += fill(pc([[x - 8, top + 150], [x + 8, top + 148], [x, top + 160 + hh]]), mix(M.iceL, E.white, 0.3), 0.8); }
    return s;
  };
  b += shelf(X0 - 200, gx - hw, 1, 61 + sd) + shelf(gx + hw, X1 + 200, -1, 77 + sd);
  b += `<rect x="${X0}" y="${top + 150}" width="${X1 - X0}" height="${6}" fill="${M.waterL}" opacity=".0"/>`;
  const front = burst(gx - hw, top, st.takeoff ?? 0, -1, 5 + sd) + burst(gx + hw, top, st.land ?? 0, 1, 9 + sd) + snowfall(t, { n: 90, wind: 1, depth: 2, seed: 3 + sd });
  return frame({ back: b, mid: snowfall(t, { n: 110, wind: 1, depth: 0, seed: 1 + sd }) + snowfall(t, { n: 110, wind: 1, depth: 1, seed: 2 + sd }), front });
}
// ---- GRIP: dark blue moving night; frost needles grow over the hands' box (in `over`)
function fern(x, y, ang, len, dep, q, u) {
  if (u <= 0.01 || len < 8) return { w: "", t: "" }; const L = len * u, x2 = x + Math.cos(ang) * L, y2 = y + Math.sin(ang) * L; let w = `M${n(x)},${n(y)}L${n(x2)},${n(y2)}`;
  const kids = dep === 0 ? 5 : dep === 1 ? 2 : 0;
  for (let k = 1; k <= kids; k++) { const f = k / (kids + 1), sx = lerp(x, x2, f), sy = lerp(y, y2, f), sd = k % 2 ? 1 : -1, r = fern(sx, sy, ang + sd * (0.62 + 0.2 * hash(q + k)), len * 0.42 * (1 - f * 0.5), dep + 1, q * 3 + k, clamp(u * 1.3 - 0.1)); w += r.w; }
  return { w, t: 0 };
}
function GRIP(t, st) {
  const V = DP.VIEWS.GRIP.at.hands, fu = clamp(st.frost ?? 0), sd = SEEDS(st), T = t * (st.speed ?? 1), bw = V.w / 2, bh = 250;
  const id = DR.uid("gn"); let b = `<defs>${grad(id, Y0, Y1, [[0, M.sky], [0.5, mix(M.sky, M.deepD, 0.5)], [1, M.deepD]])}</defs><rect x="${X0}" y="${Y0}" width="${X1 - X0}" height="${Y1 - Y0}" fill="url(#${id})"/>` + clouds(t, { count: 9, y0: 60, y1: 1850, seed: 71 + sd, speed: 120, a: 0.55, wmin: 260, wmax: 640, hmin: 14, hmax: 30 });
  for (let i = 0; i < 26; i++) { const sp = 380 + 500 * hash(sd + i), x = wrap(hash(sd + i * 3) * 1500 - sp * T, 1500) - 200, y = lerp(0, 1920, hash(sd + i * 3 + 1)); b += line(`M${n(x)},${n(y)}l${n(60 + 80 * hash(sd + i))},${n(jit(sd + i, 6))}`, 2 + 3 * hash(sd + i + 2), M.snowL, 0.25 + 0.3 * hash(sd + i + 4)); }
  let over = ""; const U = (ox, oy, ang, len, q, u) => { const r = fern(ox, oy, ang, len, 0, q, u); over += line(r.w, 2.6, E.white, 0.95) + line(r.w, 6.5, M.iceL, 0.3); };
  const cx = V.x, cy = V.y, left = cx - bw - 20, right = cx + bw + 20, topY = cy - bh, botY = cy + bh;
  if (fu > 0.01) {
    for (let i = 0; i < 20; i++) { const x = lerp(left, right, (i + hash(sd + i)) / 20); U(x, topY + jit(sd + i, 20), Math.PI / 2 + jit(sd + i + 3, 0.5), 110 + 130 * hash(sd + i + 1), sd + i, clamp(fu * 1.2 - hash(sd + i + 9) * 0.3)); U(x + 20, botY + jit(sd + i + 50, 20), -Math.PI / 2 + jit(sd + i + 53, 0.5), 110 + 130 * hash(sd + i + 51), sd + i + 60, clamp(fu * 1.2 - hash(sd + i + 59) * 0.3)); }
    for (let i = 0; i < 12; i++) { const y = lerp(topY, botY, (i + hash(sd + i + 80)) / 12); U(left + jit(sd + i, 20), y, jit(sd + i + 85, 0.5), 110 + 120 * hash(sd + i + 81), sd + i + 90, clamp(fu * 1.2 - hash(sd + i + 89) * 0.3)); U(right + jit(sd + i + 5, 20), y, Math.PI + jit(sd + i + 86, 0.5), 110 + 120 * hash(sd + i + 82), sd + i + 110, clamp(fu * 1.2 - hash(sd + i + 99) * 0.3)); }
    const pl = (k, x, y, w, h) => fill(pc(wob([[x - w, y], [x - w * 0.3, y - h], [x + w * 0.6, y - h * 0.8], [x + w, y + h * 0.2], [x + w * 0.2, y + h]], 9 + k, 5, 40)), E.glint, 0.0);
    for (let i = 0; i < 9; i++) { const q = fu - 0.25 - hash(sd + i) * 0.3; if (q > 0) over += fill(pc(wob([[0, 0], [60, -30], [150, -20], [190, 30], [110, 60], [20, 40]].map(([a, c]) => [cx + (hash(sd + i * 4) - 0.5) * bw * 1.7 + a * q * 1.6, cy + (hash(sd + i * 4 + 1) - 0.5) * bh * 1.5 + c * q * 1.6]), sd + i, 5, 40)), M.runL, 0.22 * q * 2, ' style="mix-blend-mode:screen"'); }
  }
  return frame({ back: b, ...snow3(t, st, 6, 80), over: `<g style="mix-blend-mode:screen">${over}</g>` });
}
// ---- WINDOW: outside the turf farmhouse at night: stacked turf, snow on the grass roof, a low plank frame with small panes, warm lamp light inside.
// opening = DP.WINDOW.window (520 x 640 at 560,1000); the glass area is the clip of `mid` (the room) and the hole in the riders' shadow clip.
function WINDOW(t, st) {
  const V = DP.VIEWS.WINDOW.at, sd = SEEDS(st), Wn = V.window, ox0 = Wn.x - Wn.w / 2, ox1 = Wn.x + Wn.w / 2, oy0 = Wn.y - Wn.h / 2, oy1 = Wn.y + Wn.h / 2, FW = 40, T = t * (st.speed ?? 1);
  const lampX = V.lamp.x, lampY = V.lamp.y, fl = 0.9 + 0.06 * Math.sin(t * 5.3) + 0.04 * Math.sin(t * 11.7 + 2) * Math.sin(t * 2.1), lampOn = clamp(st.lamp ?? 1);
  const wallTop = 470, ground = 1470;
  let b = sky(wallTop + 40, { low: mix(M.skyLow, M.sky2, 0.3) }) + clouds(t, { count: 5, y0: 40, y1: 330, seed: 91 + sd, speed: 12 }) + mountains(12 * T, wallTop + 30, 170, 29 + sd, { step: 170 });
  // the grass roof with snow: a thick shaggy band with eaves
  const roof = []; for (let x = X0; x <= X1 + 80; x += 50) roof.push([x, 330 + 14 * Math.sin(x * 0.012) + jit(sd + x, 9)]);
  b += fill(P(roof, false, 0.5) + `L${X1 + 80},${wallTop + 40}L${X0},${wallTop + 40}Z`, M.turfD) + fill(P(roof.map(([x, y]) => [x, y + 26 + jit(x + 3, 7)]), false, 0.5) + `L${X1 + 80},${wallTop + 40}L${X0},${wallTop + 40}Z`, M.turf, 0.95);
  b += blades(X0, X1, 372, 60, 140, 5 + sd, [M.turf, M.turfD, mix(M.turf, M.snow, 0.3)], 0.4);
  b += drift(X0, X1, 296, 360, 55 + sd, { amp: 16, per: 90, cols: [M.snowS, M.snow, M.snowL] });
  for (let i = 0; i < 20; i++) { const x = X0 + 1200 * (i + hash(sd + i)) / 20, hh = 20 + 50 * hash(sd + i + 3); b += line(`M${n(x)},${n(372)}q${n(jit(i, 6))},${n(hh * 0.6)} ${n(jit(i + 2, 4))},${n(hh)}`, 3 + 2 * hash(sd + i), M.turfD, 0.8); }
  // the turf wall: one pattern of herringbone turf blocks, snow ledges and grass fringes
  const pid = DR.uid("tp"), tw = 260, th = 116; let tile = `<rect width="${tw}" height="${th}" fill="${M.turfD}"/>`;
  for (let r = 0; r < 2; r++) for (let k = 0; k < 3; k++) { const x = k * 90 + (r ? 45 : 0) - 10, y = r * 58 + 2, q = 100 + r * 9 + k; for (const xo of [0, 260]) if (x + xo < tw + 10) { tile += fill(P([[x + xo, y + 6], [x + xo + 40, y], [x + xo + 82, y + 4], [x + xo + 86, y + 30], [x + xo + 80, y + 54], [x + xo + 40, y + 52], [x + xo + 2, y + 54]], true, 0.35), M.turf) + fill(P([[x + xo + 4, y + 6], [x + xo + 40, y + 1], [x + xo + 80, y + 5], [x + xo + 74, y + 17], [x + xo + 40, y + 12], [x + xo + 8, y + 17]], true, 0.4), mix(M.turf, M.snowL, 0.22), 0.9); for (let d = 0; d < 5; d++) tile += line(`M${x + xo + 8 + 16 * d},${y + 4}q${jit(q + d, 5)},${-9 - 7 * hash(q + d + 9)} ${jit(q + d + 3, 8)},${-14 - 8 * hash(q + d)}`, 2.6, mix(M.turf, M.snowS, 0.25 + 0.2 * (d % 2)), 0.95); for (let d = 0; d < 6; d++) tile += line(`M${x + xo + 8 + 12 * d},${y + 30 + jit(q + d, 8)}l${8},${-10 - 6 * hash(q + d)}`, 2.2, d % 2 ? M.turfD : mix(M.turf, M.snowS, 0.4), 0.8); } }
  b += `<defs><pattern id="${pid}" width="${tw}" height="${th}" patternUnits="userSpaceOnUse">${tile}</pattern></defs><rect x="${X0}" y="${wallTop}" width="${X1 - X0}" height="${ground - wallTop + 70}" fill="url(#${pid})"/>`;
  for (let i = 0; i < 22; i++) { const x = lerp(X0, X1, hash(sd + i * 3)), y = lerp(wallTop + 20, ground - 30, hash(sd + i * 3 + 1)); b += fill(blob(x, y, 40 + 90 * hash(sd + i), 14 + 24 * hash(sd + i + 5), sd + i * 7, 0.25, 8), i % 3 ? M.turfD : mix(M.turf, M.snowS, 0.3), 0.32); }
  for (let i = 0; i < 9; i++) { const y = wallTop + 58 * Math.round((i * 1.7 + 1) % 14), x = lerp(X0, X1, hash(sd + i + 60)); b += fill(P([[x, y + 2], [x + 60, y - 12], [x + 130, y - 8], [x + 170, y + 6], [x + 90, y + 10]], true, 0.45), M.snowL, 0.8) + fill(P([[x + 12, y + 4], [x + 70, y - 6], [x + 150, y], [x + 80, y + 8]]), M.snow, 0.6); }
  b += `<rect x="${X0}" y="${wallTop - 6}" width="${X1 - X0}" height="14" fill="${M.turfD}" opacity=".7"/>`;
  // snow ground in front of the wall
  b += drift(X0, X1, ground, Y1 + 20, 66 + sd, { amp: 18, per: 100, cols: [M.snowS, M.snow, M.snowL] }) + drift(X0 - 200, X1, 1660, Y1 + 20, 67 + sd, { amp: 24, per: 160, cols: [M.snowS, M.snow, M.snowL] }) + fill(blob(0, 1760, 460, 60, 4, 0.2, 9), M.snowS, 0.7);
  // MID: the room behind the glass (in the opening): back wall planks, a shelf with bowls + herbs, a bed edge, the lamp on its stand
  const cid = DR.uid("wr"), open = rectD(ox0, oy0, ox1, oy1);
  let mid = clipR(cid, open) + `<g clip-path="url(#${cid})">` + `<rect x="${ox0}" y="${oy0}" width="${Wn.w}" height="${Wn.h}" fill="${M.wallD}"/>`;
  for (let x = ox0; x < ox1; x += 52) mid += fill(rectD(x + 2, oy0, x + 50, oy1), mix(M.wall, M.wallD, 0.4 + 0.3 * hash(sd + x)), 0.9) + line(`M${x},${oy0}V${oy1}`, 3, M.woodD, 0.8) + line(`M${x + 14 + 20 * hash(x)},${oy0 + 30}v${300 + 200 * hash(x + 3)}`, 1.8, M.wallL, 0.35);
  mid += DR.patches([ox0, oy0, ox1, oy1], [M.wallD, M.wallL, M.woodD], 17, 5, 0.25);
  mid += fill(rectD(ox0 + 300, oy0 + 130, ox1 + 4, oy0 + 150), M.wood) + line(rectD(ox0 + 300, oy0 + 130, ox1 + 4, oy0 + 150), 3.5) + line(`M${ox0 + 330},${oy0 + 130}v-4M${ox1 - 20},${oy0 + 130}v-4`, 3, E.ink);
  for (const [bx, w] of [[ox0 + 350, 48], [ox0 + 412, 40], [ox0 + 468, 36]]) mid += fill(P([[bx - w / 2, oy0 + 130], [bx - w / 2 + 4, oy0 + 98], [bx + w / 2 - 4, oy0 + 98], [bx + w / 2, oy0 + 130]], true, 0.35), M.clay) + fill(pc([[bx - w / 2 + 4, oy0 + 124], [bx - w / 2 + 6, oy0 + 104], [bx - 2, oy0 + 104], [bx - 2, oy0 + 124]]), M.clayD, 0.5) + line(P([[bx - w / 2, oy0 + 130], [bx - w / 2 + 4, oy0 + 98], [bx + w / 2 - 4, oy0 + 98], [bx + w / 2, oy0 + 130]], true, 0.35), 3);
  for (let k = 0; k < 4; k++) { const hx = ox0 + 60 + k * 36; mid += line(`M${hx},${oy0 + 20}V${oy0 + 70 + 14 * k}`, 2.4, M.woodD) + fill(P([[hx - 12, oy0 + 66 + 14 * k], [hx - 6, oy0 + 120 + 14 * k], [hx, oy0 + 138 + 14 * k], [hx + 7, oy0 + 118 + 14 * k], [hx + 12, oy0 + 66 + 14 * k]], true, 0.4), [M.herb, M.herbY, M.herbP, M.herb][k], 0.9); }
  mid += fill(P([[ox0 - 10, oy1 - 150], [ox0 + 150, oy1 - 190], [ox0 + 230, oy1 - 130], [ox0 + 220, oy1 + 10], [ox0 - 10, oy1 + 10]], true, 0.3), M.rug) + fill(P([[ox0 - 10, oy1 - 110], [ox0 + 140, oy1 - 150], [ox0 + 190, oy1 - 110], [ox0 + 190, oy1 - 40], [ox0 - 10, oy1 - 40]], true, 0.3), mix(M.rug, M.linen, 0.25), 0.8) + line(`M${ox0 + 10},${oy1 - 90}l24,-8l24,8l24,-8l24,8l24,-8`, 3, M.rugPat, 0.8) + line(P([[ox0 - 10, oy1 - 150], [ox0 + 150, oy1 - 190], [ox0 + 230, oy1 - 130], [ox0 + 220, oy1 + 10]], false, 0.3), 4);
  mid += fill(pc([[ox1 - 250, oy1 - 108], [ox1 + 4, oy1 - 108], [ox1 + 4, oy1 - 88], [ox1 - 250, oy1 - 88]]), M.wood) + fill(rectD(ox1 - 240, oy1 - 88, ox1 - 222, oy1 + 8), M.woodD) + fill(rectD(ox1 - 36, oy1 - 88, ox1 - 18, oy1 + 8), M.woodD) + line(pc([[ox1 - 250, oy1 - 108], [ox1 + 4, oy1 - 108], [ox1 + 4, oy1 - 88], [ox1 - 250, oy1 - 88]]), 3.5);
  if (lampOn > 0.01 && st.lampBody !== false) { const bx = lampX, by = oy1 - 108; mid += fill(pc([[bx - 26, by], [bx + 26, by], [bx + 20, by - 14], [bx - 20, by - 14]]), M.iron) + fill(P([[bx - 22, by - 12], [bx - 30, by - 48], [bx - 14, by - 82], [bx + 14, by - 82], [bx + 30, by - 48], [bx + 22, by - 12]], true, 0.4), mix(M.win, M.deep, 0.0), 0.95) + fill(blob(bx, by - 46, 11 * fl, 23 * fl, 3, 0.1, 7), E.flameCore) + line(P([[bx - 22, by - 12], [bx - 30, by - 48], [bx - 14, by - 82], [bx + 14, by - 82], [bx + 30, by - 48], [bx + 22, by - 12]], true, 0.4), 3.4) + fill(pc([[bx - 16, by - 82], [bx + 16, by - 82], [bx + 8, by - 96], [bx - 8, by - 96]]), M.iron) + line(pc([[bx - 16, by - 82], [bx + 16, by - 82], [bx + 8, by - 96], [bx - 8, by - 96]]), 3); }
  mid += `</g>`;
  // FRONT: panes with glass glints, muntins, frame planks with grain + snow on the outer sill, frost in the corners, the riders' shadow (not over the glass)
  let front = "";
  for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) { const x0 = ox0 + c * Wn.w / 2, y0 = oy0 + r * Wn.h / 3, w = Wn.w / 2, h = Wn.h / 3; front += fill(rectD(x0 + 6, y0 + 6, x0 + w - 6, y0 + h - 6), M.runL, 0.05) + fill(pc([[x0 + 22, y0 + h - 8], [x0 + 60, y0 + 8], [x0 + 82, y0 + 8], [x0 + 44, y0 + h - 8]]), E.white, 0.1 + 0.05 * Math.sin(t * 0.8 + r + c)) + fill(pc([[x0 + 100, y0 + h - 8], [x0 + 114, y0 + 8], [x0 + 122, y0 + 8], [x0 + 108, y0 + h - 8]]), E.white, 0.08); }
  const mu = (x0, y0, x1, y1) => fill(rectD(x0, y0, x1, y1), M.wood) + fill(rectD(x0, y0, x0 + (x1 - x0) * 0.3 + 1, y1), M.woodL, 0.55) + line(rectD(x0, y0, x1, y1), 3.4, E.ink, 0.9);
  front += mu(Wn.x - 7, oy0, Wn.x + 7, oy1) + mu(ox0, oy0 + Wn.h / 3 - 7, ox1, oy0 + Wn.h / 3 + 7) + mu(ox0, oy0 + 2 * Wn.h / 3 - 7, ox1, oy0 + 2 * Wn.h / 3 + 7);
  const plank = (d, grain) => fill(d, M.wood) + `<g>` + DR.dabs(grain, 7, 14, [M.woodD, M.woodL], 70, 2.4, 0.5) + `</g>` + line(d, 4.4, E.ink);
  const fr = [[ox0 - FW, oy0 - FW, ox1 + FW, oy0], [ox0 - FW, oy1, ox1 + FW, oy1 + FW + 6], [ox0 - FW, oy0, ox0, oy1], [ox1, oy0, ox1 + FW, oy1]];
  for (const [x0, y0, x1, y1] of fr) front += plank(rectD(x0, y0, x1, y1), [x0, y0, x1, y1]) + fill(rectD(x0 + 2, y0 + 2, x1 - 2, y0 + (y1 - y0) * 0.3), M.woodL, 0.35);
  front += fill(P([[ox0 - FW - 30, oy1 + FW + 4], [ox0 - 10, oy1 + FW - 14], [Wn.x, oy1 + FW - 20], [ox1 + 10, oy1 + FW - 14], [ox1 + FW + 30, oy1 + FW + 4], [Wn.x, oy1 + FW + 12]], true, 0.4), M.snowL) + fill(P([[ox0 - FW - 14, oy0 - FW], [ox0 + 80, oy0 - FW - 20], [Wn.x, oy0 - FW - 12], [ox1 - 60, oy0 - FW - 22], [ox1 + FW + 14, oy0 - FW]], true, 0.4), M.snowL, 0.95);
  for (const [fx, fy, a] of [[ox0, oy1, -0.8], [ox1, oy1, -2.34], [ox0, oy0, 0.8], [ox1, oy0, 2.34], [ox0 + Wn.w / 2 - 7, oy1, -1.4], [Wn.x - Wn.w / 4, oy1, -1.9]]) { const r = fern(fx, fy, a, 130 + 40 * hash(fx + fy), 0, fx * 0.1, 1); front += line(r.w, 2.6, E.white, 0.8) + line(r.w, 6, M.runL, 0.22); }
  // the riders' shadow slides over snow and wall, left to right (not over the glass)
  const ru = clamp(st.riders ?? 0); if (ru > 0.001 && ru < 0.999) { const sid = DR.uid("sh"), sx = lerp(-760, 1840, ru), shape = st.shadow ?? `<path d="M-460,200 Q-470,40 -380,10 Q-330,-120 -250,-130 Q-210,-210 -170,-130 Q-120,-110 -90,-30 Q-40,-90 0,-80 Q30,-90 70,-60 Q120,-30 150,10 Q260,-20 330,40 Q420,-10 470,-70 Q500,-120 520,-60 Q530,20 480,80 Q430,200 400,260 L330,270 L340,160 L250,150 L220,270 L150,270 L140,150 L-50,150 L-60,270 L-140,270 L-150,150 L-260,150 L-300,270 L-380,270 L-400,160Z" fill="#000"/>`;
    front += `<clipPath id="${sid}"><path clip-rule="evenodd" d="M${X0},${Y0}H${X1}V${Y1}H${X0}Z${open}"/></clipPath><g clip-path="url(#${sid})"><g transform="translate(${n(sx)},1300)" opacity=".62" style="mix-blend-mode:multiply" fill="${M.blackD}">${shape}</g></g>`; }
  // OVER: the lamp's warm light on the girl's side of the glass + a spill over the snow below the window
  let over = ""; const gid = DR.uid("lm"), g2 = DR.uid("lm"); const k = lampOn * fl;
  over += `<defs>${radial(gid, lampX, lampY - 40, 330, [[0, E.flame, 0.5 * k], [0.3, E.flame, 0.26 * k], [0.65, M.halo, 0.08 * k], [1, M.halo, 0]])}${grad(g2, oy1 + FW, 1800, [[0, E.flame, 0.34 * k], [1, E.flame, 0]])}</defs>`;
  over += `<g clip-path="url(#${cid})"><rect x="${ox0}" y="${oy0}" width="${Wn.w}" height="${Wn.h}" fill="url(#${gid})" style="mix-blend-mode:screen"/></g>`;
  over += `<path d="${pc([[ox0 - FW, oy1 + FW], [ox1 + FW, oy1 + FW], [ox1 + 330, 1800], [ox0 - 330, 1800]])}" fill="url(#${g2})" style="mix-blend-mode:screen"/>`;
  return frame({ back: b, mid, front, over });
}
const VIEWFN = { SIDE, FRONT, PAIR, HERFACE, NECK, SADDLE, UNDER, SMILE, FAR, LEAP, GRIP, WINDOW };
export function ride(view, t = 0, st = {}) {
  const f = VIEWFN[view]; if (!f) throw new Error(`ride: no view "${view}" (have ${Object.keys(VIEWFN).join(", ")})`);
  const r = f(t, st), at = DP.VIEWS[view].at;
  const cp = (s, id) => s ? DR.compact(s, { dec: 1, id: DR.uid("k" + id) }) : "";
  return { back: cp(r.back, "b"), mid: cp(r.mid, "m"), front: cp(r.front, "f"), over: cp(r.over, "o"), at };
}
