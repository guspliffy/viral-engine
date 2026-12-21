// The Doppelgaenger: EVERYTHING OUTSIDE (S2, 21 Dec 2026): the blue night yard, the house seen from it, the window, the door, falling snow. Blue, cold, silent, never one footprint.
// ============================== USAGE ==============================
//   import * as OS from "./legend-dg-outside.mjs";   per frame: LD.resetIds(); LD.mood(lit) FIRST; view = DW.view("DOOR-OUT") (a name or a view object, also DW.lerpView(...); the mirror's reflected view works too)
//   Everything is a pure function of (view, t seconds, options) -> svg strings. Deterministic. Screen px 1080 x 1920. Colours from LD.M only (mood() first). No snow print, no track, anywhere (there is no option for one).
//
//   OUTSIDE = what lies west of the wall (x < 0), always in the camera's own perspective:
//   o = OS.outside(view, t, { lit (warm spill 0..1, default from the mood: 4 -> 1 ... 0 -> 0.15), doorOpen 0..1 (a carpet of door light on the snow), seed 1 })  ->  { back, front, light, at }
//     back   sky (5 hand-cut bands, soft clouds), low moon (PLAN.YARD.moon az 205 el 14), two ranges of soft hills, 30-odd dark navy firs with thin snow caps (far to near, sinking into the night with distance, a gap opposite the door, low under the moon; long blue moon shadows), the SMOOTH deep snow yard
//            (drifts with hand-cut blue shade, the trodden path snowed over, a few sparkles that twinkle), the woodpile with its snow cap.  First layer of the frame.
//     front  what stands in front of the wall: the doorstep (snow cap, rounded lip) and the basket of logs under the window (DP.basket).
//     light  warm spill of the window (four pane-shaped patches on the snow, the bars cast their shadows) and of the open door; normal blend, dense GOLD (never screen: orange film on blue snow is grey), none under lit 0.2; draw after front and BEFORE the people outside.
//     at     { horizon y, ground(x, y, h = -20) -> [px, py], px(x, y, h) -> { x, y, s (px per cm), z }, moon { x, y, r } | null, basket { x, y, k (px per cm) }, step { top: 4 corners, front: [x, y] }, woodpile { x, y, k } | null }
//
//   HOUSE FROM THE YARD:  h = OS.houseFront(view, t, { shutter 0..1 (default 0: the north shutter swings out, 0 = lies flat on the wall, 1 = 75 deg out; the board drives it), shutterS 0 (the south one), seed })  ->  { back, at }
//     back   the wall x = -14 (foundation stones, dark shingles in rows, corner boards, a carved fascia with hearts under the eave), the window and door openings are TRUE HOLES (evenodd), two carved shutters, the roof edge with its
//            heavy snow lip, 22 icicles, the snow-covered roof slope, a chimney. at: { holeWin, holeDoor (screen polygons), eave y, shutters }.
//
//   WINDOW  w = OS.win(view, t, { side: "out" | "in" (default from the camera: C.x < 0 = out), frost 0..1 (M1's frostCorners on every pane), print { x, y, k, side, u } (Klara's hand print melted in the frost), warm 0..1 (candle light on the frame; default from the mood),
//                                 edge (true by itself in PANE views: the camera stands IN the glass plane, x within 2.5 cm and view.cut has "front"), seed })
//     -> { back, glass, front, frost, all, at }     back = casing, reveal, sill, sash frame; glass = the faint tint + reflection; front = the bars (mullion + transom, in front of everything behind the glass); frost = ferns; all = the five in order.
//     Draw order OUT (camera in the yard):  outside.back, room + the people inside, houseFront (the wall with holes), win.back, win.glass, win.front, win.frost, outside.front, outside.light, people outside, snowfall.
//     Draw order IN  (camera in the room):  outside.back, outside.front, outside.light, people outside, snowfall far, room (its west wall has the holes), win.back, win.glass, win.front, win.frost, door.*, people inside, snowfall inside.
//     at: { panes: 4 screen polygons [NW, NE, SW, SE], glass: outer polygon, centre {x, y, s}, sill {x, y, s}, line { x, y0, y1 } (edge mode: the pane line, for M1's frostEdge), bar { x0, x1 } }
//     EDGE mode (PANE, PANE-KLARA, PANE-PALM): a glass line 10 px wide at cx (pale ice, bright core) plus ONE thin carved bar behind it (the mullion seen end on, x 0..3.4 cm), nothing else. frost is M1's frostEdge (call it with at.line).
//
//   DOOR    d = OS.door(view, t, { open deg 0..100 (0 shut, 100 wide, hinged at the south edge, opens INTO the room; DW.leaf), snow 0..1 (the snow line on the threshold, default 0.5), warm (as win) })
//     -> { back, leaf, front, at }   back = casing (both faces, carved), the reveals, the oak threshold + its snow line; leaf = the turquoise plank door, BOTH faces (the one the camera sees, planks, two iron hinge straps, ring on the OUT face, carved clover,
//                                    battens + a thumb latch on the IN face), 5 cm thick with its edge; front = nothing yet (kept for hands over the leaf).
//     Draw order OUT:  room, d.leaf, houseFront, d.back, outside.front ...   Draw order IN: outside..., room wall, d.back, d.leaf (it can cover people beside the opening).
//     at: { ring {x, y, s} (OUT face, h 98), latch {x, y, s} (IN face, h 98), edge {x, y, s} (free edge at 98), edgeTop, hinge, centre, free, hole: 4 screen corners of the opening in the leaf's own plane at x -14 and 0 (out, in), thresh {x, y, s}, step (top centre of the doorstep) }
//
//   SNOW    OS.snowfall(view, t, { layer "far" | "near", wind 0..1 (default .35), box [x0, y0, x1, y1] (screen, default the whole frame), inside false, n (density factor 1) }) -> svg
//     three sizes of soft flakes (a pale disc, a brighter core), drifting, slight sway, wrapped OUTSIDE the box so none pops at an edge. far: 70 small + medium, slow (28-70 px/s); near: 14 medium + large (60-190 px/s).
//     inside = true: the few flakes that come through the open door: warm tinted, they melt (fade) within 1.6 s.
//     OS.gust(view, t, { u 0..1 (strength, ease it yourself), from [x, y] (default the open door [-8, 346]), dir [1, 0] (default east along the floor), reach 240 cm, w 90 cm, n 60, seed }) -> svg   snow blowing in along the floor (door opening; shot 25).
//     OS.flake(path, u, { r 9 (px), settle false, seed }) -> svg   ONE flake on a screen path [[x, y], ...] (or (u) => [x, y]); u 0..1 eased; settle: it slows, lands at the end of the path and stays (Mama's sleeve, shot 16); without it, it passes on.
//   OS.horizonY(view), OS.ctx(view) (the camera helpers), OS.WALL_X = -14, OS.FIRS (the fir list, world cm).
// Weight: a typical outside frame 60-110 KB (see outside-proof). Pass the whole frame through LD.compact if you need to go down.
import * as DW from "./legend-dg-world.mjs";
import * as LD from "./legend-dg-look.mjs";
import * as FR from "./legend-dg-frost.mjs";
import * as DP from "./legend-dg-props.mjs";
const { M, E, INK, hash, mix, clamp, lerp, smoothPath } = LD, PL = DW.PLAN, D2R = Math.PI / 180;
export const WALL_X = -PL.WALL_T, GY = PL.YARD.h, EAVE_H = 238;
const f = (v) => Math.round(v * 10) / 10, hs = (a, b = 0) => hash(a * 7.31 + b * 13.7 + 0.5), ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const pf = (a) => a.map((p) => `${f(p[0])},${f(p[1])}`).join("L");
const AZ = PL.YARD.moon.az, EL = PL.YARD.moon.el, SHADOW = [-Math.cos(AZ * D2R), -Math.sin(AZ * D2R)];         // the way shadows fall (away from the moon): east, a little south
export function ctx(view) {
  const v = typeof view === "string" ? DW.view(view) : view, c = DW.camera(v), th = v.yaw * D2R;
  const P = (p) => { const q = c.project(p); return [q.x, q.y]; }, S = (p) => c.project(p);
  const poly = (pts, zn = 10) => c.poly(pts, zn);
  const path = (pts, zn = 10) => { const a = c.poly(pts, zn); return a.length > 2 ? "M" + pf(a) + "Z" : ""; };
  const smooth = (pts, zn = 10) => { const a = c.poly(pts, zn); return a.length > 2 ? smoothPath(a, true, 0.5) : ""; };
  const far = (az, el, R = 1e6) => { const p = [v.C[0] + R * Math.cos(az * D2R) * Math.cos(el * D2R), v.C[1] + R * Math.sin(az * D2R) * Math.cos(el * D2R), v.C[2] + R * Math.sin(el * D2R)]; const q = c.project(p); return { x: q.x, y: q.y, ok: c.depth(p) > 1 }; };
  const horizon = far(v.yaw, 0).y, fw = [Math.cos(th), Math.sin(th)], right = [-Math.sin(th), Math.cos(th)];
  const on = (pts, m = 60) => pts.some((p) => p[0] > -m && p[0] < 1080 + m && p[1] > -m && p[1] < 1920 + m);
  const G = (x, y, h = GY) => P([x, y, h]), ell = (cx, cy, rx, ry, a = 0, h = GY, N = 10) => Array.from({ length: N }, (_, i) => { const q = i / N * 2 * Math.PI, X = Math.cos(q) * rx, Y = Math.sin(q) * ry; return [cx + X * Math.cos(a) - Y * Math.sin(a), cy + X * Math.sin(a) + Y * Math.cos(a), h]; });
  return { v, c, P, S, poly, path, smooth, far, horizon, fw, right, on, G, ell, th };
}
export const horizonY = (view) => ctx(view).horizon;
// a box's faces that face the camera: [{ k: "-x" | "+x" | "-y" | "+y" | "top", pts: 3D quad }]
function boxFaces(X, x0, x1, y0, y1, h0, h1) {
  const C = X.v.C, F = [];
  if (C[0] < x0) F.push({ k: "-x", pts: [[x0, y0, h0], [x0, y1, h0], [x0, y1, h1], [x0, y0, h1]] }); if (C[0] > x1) F.push({ k: "+x", pts: [[x1, y0, h0], [x1, y1, h0], [x1, y1, h1], [x1, y0, h1]] });
  if (C[1] < y0) F.push({ k: "-y", pts: [[x0, y0, h0], [x1, y0, h0], [x1, y0, h1], [x0, y0, h1]] }); if (C[1] > y1) F.push({ k: "+y", pts: [[x0, y1, h0], [x1, y1, h0], [x1, y1, h1], [x0, y1, h1]] });
  if (C[2] > h1) F.push({ k: "top", pts: [[x0, y0, h1], [x1, y0, h1], [x1, y1, h1], [x0, y1, h1]] });
  return F;
}
const band = (y, seed, w = 1480) => { const pts = []; for (let x = -200; x <= 1280; x += 160) pts.push([x, y + (hs(seed, x) - 0.5) * 7]); return pts; };
// ---------------------------------------------------------------- sky + moon + hills
function skySvg(X) {
  const v = X.v, hz = X.horizon, cols = [M.sky0, mix(M.sky0, M.sky1, 0.5), M.sky1, mix(M.sky1, M.sky2, 0.6), M.sky2], els = [34, 18, 9, 3.5], bot = Math.max(hz + 140, 40);
  let s = `<rect x="-20" y="-20" width="1120" height="${f(Math.max(bot, 60) + 20)}" fill="${cols[0]}"/>`;
  els.forEach((e, i) => { const y = X.far(v.yaw, e).y; if (y > bot - 2) return; const top = band(y, i + 3); s += `<path d="${smoothPath([...top, [1280, bot + 100], [-200, bot + 100]], true, 0.5)}" fill="${cols[i + 1]}"/>`; });
  for (let i = 0; i < 9; i++) { const az = i * 40 + 12 * hs(i), el = 9 + 24 * hs(i, 4), q = X.far(az, el); if (!q.ok || q.x < -300 || q.x > 1380) continue; const w = v.F * (0.22 + 0.2 * hs(i, 2)), h = w * 0.055, d = `M${f(q.x - w)},${f(q.y)}Q${f(q.x - w * 0.3)},${f(q.y - h * 1.5)} ${f(q.x + w * 0.2)},${f(q.y - h)}Q${f(q.x + w * 0.7)},${f(q.y - h * 0.9)} ${f(q.x + w)},${f(q.y)}Q${f(q.x + w * 0.2)},${f(q.y + h * 0.5)} ${f(q.x - w)},${f(q.y)}Z`;
    s += `<path d="${d}" fill="${mix(M.sky1, M.sky2, 0.7)}" opacity="0.42"/>`; }
  return s;
}
function moonSvg(X) {
  const q = X.far(AZ, EL); if (!q.ok || q.x < -200 || q.x > 1280 || q.y < -200 || q.y > 2100) return { svg: "", at: null };
  const r = Math.max(26, X.v.F * 0.05), { x, y } = q, m = E.moon; let s = `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 2.5)}" fill="${m}" opacity="0.07"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 1.75)}" fill="${m}" opacity="0.11"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 1.3)}" fill="${m}" opacity="0.16"/>`;
  s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${m}"/><g fill="${mix(m, M.sky2, 0.3)}" opacity="0.65"><circle cx="${f(x - r * 0.3)}" cy="${f(y - r * 0.25)}" r="${f(r * 0.24)}"/><circle cx="${f(x + r * 0.34)}" cy="${f(y + r * 0.1)}" r="${f(r * 0.17)}"/><circle cx="${f(x - r * 0.05)}" cy="${f(y + r * 0.42)}" r="${f(r * 0.2)}"/><circle cx="${f(x + r * 0.1)}" cy="${f(y - r * 0.55)}" r="${f(r * 0.1)}"/></g>`;
  s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="none" stroke="${mix(m, M.sky2, 0.55)}" stroke-width="${f(Math.max(1.5, r * 0.04))}"/>`;
  return { svg: s, at: { x, y, r } };
}
function hillsSvg(X, R, hgt, col, hi, seed) {
  const v = X.v, pts = []; for (let a = v.yaw - 72; a <= v.yaw + 72; a += 4) { const hh = hgt * (0.55 + 0.35 * Math.sin(a * 0.07 + seed) + 0.25 * Math.sin(a * 0.19 + seed * 2) + 0.1 * Math.sin(a * 0.43)), q = X.c.project([v.C[0] + R * Math.cos(a * D2R), v.C[1] + R * Math.sin(a * D2R), GY + hh]); pts.push([q.x, q.y]); }
  const base = X.horizon + 90; if (pts.every((p) => p[1] > 2100)) return "";
  const d = smoothPath([[pts[0][0] - 400, base + 300], ...pts, [pts[pts.length - 1][0] + 400, base + 300]], true, 0.5);
  return `<path d="${d}" fill="${col}"/><path d="${smoothPath(pts, false, 0.5)}" fill="none" stroke="${hi}" stroke-width="3" opacity="0.7" stroke-linecap="round"/>`;
}
// ---------------------------------------------------------------- the black firs heavy with snow (screen space; x, y = base centre, Hp = height px)
// drooping tiers with pointed branch tips; the snow is a THIN cap on the shoulders of each tier, never the whole tier. fog 0..1 = how far it has sunk into the night
function firSvg(x, y, Hp, seed, sd, snowCol, shadeCol, fog = 0) {
  const T = Hp > 420 ? (fog > 0.4 ? 4 : 5) : Hp > 260 && fog < 0.5 ? 4 : 3, big = Hp > 420, col = mix(M.fir, M.sky1, fog * 0.72), low = mix(M.firS, M.sky1, fog * 0.6), cA = mix(snowCol, col, 0.2 + fog * 0.75), cB = mix(shadeCol, col, 0.36 + fog * 0.7); let body = "", under = ""; const sn = { "1": "", "-1": "" };
  for (let i = 0; i < T; i++) {
    const v = i / T, top = y - Hp * (1 - 0.86 * v), hh = Hp * 1.22 / T, bot = top + hh, hw = Hp * (0.045 + 0.185 * (i + 1) / T) * (0.86 + 0.26 * hs(seed, i)), cx = x + Hp * 0.022 * (hs(seed, i + 9) - 0.5), K = big && fog < 0.4 ? 5 : 3, lift = hh * 0.1;
    let d = `M${f(cx)},${f(top)}Q${f(cx + hw * 0.34)},${f(top + hh * 0.62)} ${f(cx + hw)},${f(bot - lift)}`;
    for (let j = 1; j <= K; j++) { const xe = cx + hw - 2 * hw * j / K, dr = j === K ? -lift : hh * (0.03 + 0.12 * hs(seed, i * 5 + j)); d += `Q${f(xe + hw * 0.9 / K)},${f(bot - hh * 0.13)} ${f(xe)},${f(bot + dr)}`; }
    body += d + `Q${f(cx - hw * 0.34)},${f(top + hh * 0.62)} ${f(cx)},${f(top)}Z`;
    if (big && i) under += `M${f(cx - hw * 0.5)},${f(top + hh * 0.3)}Q${f(cx)},${f(top + hh * 0.62)} ${f(cx + hw * 0.5)},${f(top + hh * 0.3)}Q${f(cx)},${f(top + hh * 0.34)} ${f(cx - hw * 0.5)},${f(top + hh * 0.3)}Z`;
    for (const q of [1, -1]) { if (hs(seed * 3 + q, i + 21) < 0.34 + 0.22 * fog) continue; const u0 = 0.36 + 0.3 * hs(seed + q, i + 3), O = (u) => [cx + q * (2 * u * (1 - u) * hw * 0.34 + u * u * hw), top + 2 * u * (1 - u) * hh * 0.62 + u * u * (hh - lift)], A = O(u0), m1 = O((u0 + 1) / 2), B = O(0.985), th = hh * (0.085 + 0.06 * hs(seed, i * 2 + q)), I1 = O(lerp(u0, 1, 0.66)), I2 = O(lerp(u0, 1, 0.3));      // cap: over the edge, back under it in two soft lumps
      sn[q] += `M${f(A[0])},${f(A[1])}Q${f(m1[0] + q * hw * 0.02)},${f(m1[1] - th * 0.55)} ${f(B[0])},${f(B[1])}Q${f((B[0] + I1[0]) / 2 - q * hw * 0.03)},${f(B[1] + th * 0.55)} ${f(I1[0] - q * hw * 0.04)},${f(I1[1] + th * 0.5)}Q${f((I1[0] + I2[0]) / 2 - q * hw * 0.08)},${f(I1[1] + th * 0.75)} ${f(I2[0] - q * hw * 0.05)},${f(I2[1] + th * 0.45)}Q${f(A[0] - q * hw * 0.05)},${f(A[1] + th * 0.5)} ${f(A[0])},${f(A[1])}Z`; }
  }
  const tw = Hp * 0.017, tp = Hp * 0.022;
  return `<path d="M${f(x - tw)},${f(y)}L${f(x - tw * 0.7)},${f(y - Hp * 0.16)}L${f(x + tw * 0.7)},${f(y - Hp * 0.16)}L${f(x + tw)},${f(y)}Z" fill="${low}"/><path d="${body}" fill="${col}"${big ? ` stroke="${mix(low, INK, 0.4)}" stroke-width="${f(clamp(Hp * 0.003, 1.2, 3))}" stroke-linejoin="round"` : ""}/>${under ? `<path d="${under}" fill="${low}" opacity="0.8"/>` : ""}<path d="${sn[-sd]}" fill="${cB}"/><path d="${sn[sd]}M${f(x)},${f(y - Hp * 1.005)}q${f(tp * 0.7)},${f(tp * 1.6)} ${f(tp * 0.8)},${f(tp * 2.4)}q${f(-tp * 0.8)},${f(tp * 0.5)} ${f(-tp * 1.6)},0q${f(tp * 0.1)},${f(-tp * 0.8)} ${f(tp * 0.8)},${f(-tp * 2.4)}Z" fill="${cA}"/>`;
}
export const FIRS = (() => { const a = []; let i = 0; const add = (x, y, H, line) => a.push({ x, y, H, s: ++i, line });
  for (let y = -500; y <= 1050; y += 118) if (Math.abs(y - 330) > 60) add(-880 + 190 * (hs(y) - 0.5), y + 60 * hs(y, 2), 330 + 290 * hs(y, 3), "A");                    // a gap opposite the door: the night stands behind her face
  for (let y = -900; y <= 1500; y += 190) add(-1330 + 260 * (hs(y, 5) - 0.5), y + 80 * hs(y, 6), 460 + 330 * hs(y, 7), "B");
  for (let x = -90; x >= -560; x -= 110) { add(x * 1.6 + 30 * hs(x), -1250 + 300 * (hs(x, 8) - 0.5), 450 + 200 * hs(x, 9), "N"); add(x * 1.6 + 30 * hs(x, 2), 1800 + 300 * (hs(x, 10) - 0.5), 450 + 200 * hs(x, 11), "S"); }
  for (let x = -700; x <= 360; x += 130) add(x + 50 * hs(x, 14), -2200 + 400 * hs(x, 15), 650 + 250 * hs(x, 16), "NN");
  for (let y = -300; y <= 800; y += 150) add(700 + 160 * (hs(y, 12) - 0.5), y, 800 + 200 * hs(y, 13), "E");
  // low trees where the moon stands, seen from the door: it hangs free over the wood
  a.forEach((q) => { const az = (Math.atan2(q.y - 352, q.x - 64) / D2R + 360) % 360; if (Math.abs(az - AZ) < 7) q.H = Math.min(q.H, q.line === "A" ? 300 : 370); });
  return a; })();
// ---------------------------------------------------------------- woodpile + doorstep
function woodpile(X) {
  const [x0, x1, y0, y1, h0, h1] = [-470, -370, -70, 150, GY, 90], C = X.v.C, fs = boxFaces(X, x0, x1, y0, y1, h0, h1); if (!fs.length) return { svg: "", z: 1e9, at: null };
  const mid = X.S([(x0 + x1) / 2, (y0 + y1) / 2, 40]); if (mid.z < 40) return { svg: "", z: 1e9, at: null };
  // round ends of split and whole logs, every one its own size, stacked in the hollows of the row below; a lumpy cap of snow lies on the top row
  let s = ""; const N = 16, logs = (face) => { const ax = face.k === "-x" ? x0 : x1, bark = ["", "", ""], end = ["", "", ""]; let ring = "", hole = "", h = h0 + 1;
    const blob = (yy, hh, r, sd2, k) => X.smooth(Array.from({ length: 9 }, (_, i) => { const a = i / 9 * 6.283, q = r * k * (0.93 + 0.14 * hs(sd2, i)); return [ax, yy + Math.cos(a) * q, hh + Math.sin(a) * q]; }));
    hole = X.path([[ax, y0 + 2, h0], [ax, y1 - 2, h0], [ax, y1 - 5, h1 - 5], [ax, y0 + 5, h1 - 5]]);
    for (let r = 0; h < h1 - 5; r++) { let yy = y0 + 1 + 6 * hs(r, 40), mx = 0; for (let c = 0; c < N * 2 && yy < y1 - 7; c++) { const j = r * 31 + c, R = 5.6 + 5.4 * hs(j, 41) ** 1.4, cy = yy + R, ch = h + 7.5 + (hs(j, 42) - 0.5) * 3.4, tn = Math.floor(hs(j, 43) * 3); yy += R * 1.93; mx = Math.max(mx, R); if (cy > y1 - 4) break;
      const p = X.P([ax, cy, ch]); if (!X.on([p], 60)) continue; bark[tn] += blob(cy, ch, R, j, 1); end[tn] += blob(cy, ch - 0.3, R, j + 5, 0.78); if (X.S([ax, cy, ch]).s * R > 6) { ring += blob(cy + 0.4, ch, R, j + 9, 0.46); if (j % 3 === 0) { const a = hs(j, 44) * 6.3, q = X.P([ax, cy + Math.cos(a) * R * 0.7, ch + Math.sin(a) * R * 0.7]); ring += `M${pf([p, q])}`; } } }
      h += 13.4; }
    return { hole, bark, end, ring }; };
  const wd = clamp(mid.s * 0.36, 1.1, 3);
  for (const fc of fs.filter((q) => q.k !== "top")) { const d = X.path(fc.pts), lit = fc.k === "-x" || fc.k === "+x"; if (!d) continue;
    if (lit) { const Lg = logs(fc); s += `<path d="${Lg.hole}" fill="${mix(M.log, INK, 0.62)}"/>`; for (let i = 0; i < 3; i++) s += `<path d="${Lg.bark[i]}" fill="${mix(M.log, INK, 0.1 + 0.14 * i)}" stroke="${INK}" stroke-width="${f(wd)}" stroke-linejoin="round"/><path d="${Lg.end[i]}" fill="${mix(M.logEnd, M.logT, [0.12, 0.34, 0.56][i])}"/>`; s += `<path d="${Lg.ring}" fill="none" stroke="${M.basketS}" stroke-width="${f(wd * 0.6)}" opacity="0.7"/>`; }
    else { s += `<path d="${d}" fill="${M.logT}"/>`; for (let r = 1; r < 6; r++) { const hh = h0 + r * 18.3, a = X.P([fc.pts[0][0], fc.pts[0][1], hh]), b = X.P([fc.pts[1][0], fc.pts[1][1], hh + 2]); s += `<path d="M${pf([a, b])}" stroke="${mix(M.log, INK, 0.6)}" stroke-width="2.4" fill="none"/>`; } s += `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${f(wd)}" stroke-linejoin="round"/>`; } }
  // the snow cap = the hull of the top face and a rounded crown over it, so it sits on the logs from every side
  const rim = [], crown = []; for (let i = 0; i <= 6; i++) { const y = lerp(y0 - 5, y1 + 5, i / 6), l = 3 * hs(i, 50); for (const xx of [x0 - 5, x1 + 5]) rim.push(X.P([xx, y, h1 - 6 - l])); for (const xx of [x0 + 14, x1 - 14]) crown.push(X.P([xx, lerp(y0 + 6, y1 - 6, i / 6), h1 + 13 + 5 * hs(i, 51)])); }
  const hull = (P) => { P = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = (Q) => { const h = []; for (const p of Q) { while (h.length > 1 && cr(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); } h.pop(); return h; }; return [...half(P), ...half(P.reverse())]; };
  { const H = hull([...rim, ...crown]), cd = smoothPath(H, true, 0.55), dy = clamp(mid.s * 5, 2, 26), id = LD.uid("wp"); s += `<clipPath id="${id}"><path d="${cd}"/></clipPath><path d="${cd}" fill="${M.snowS}" stroke="${mix(M.snowD, INK, 0.5)}" stroke-width="${f(wd * 1.3)}" stroke-linejoin="round"/><g clip-path="url(#${id})"><path d="${smoothPath(H.map((p) => [p[0], p[1] - dy]), true, 0.55)}" fill="${M.snow}"/></g>`; }
  for (const yy of [y0 - 3, y1 + 3]) s += `<path d="${X.path([[x0 + 40, yy, h0], [x0 + 52, yy, h0], [x0 + 52, yy, h1 + 6], [x0 + 40, yy, h1 + 6]])}" fill="${M.logT}" stroke="${INK}" stroke-width="2"/>`;
  return { svg: s, z: mid.z, at: { x: mid.x, y: mid.y, k: mid.s } };
}
function stepSvg(X) {
  const S = PL.STEP, fs = boxFaces(X, S.x0, S.x1, S.y0, S.y1, GY, S.h); let s = ""; const mid = X.S([S.x0 + 20, (S.y0 + S.y1) / 2, S.h]);
  for (const fc of fs) { if (fc.k === "top") continue; const d = X.path(fc.pts); if (d) s += `<path d="${d}" fill="${fc.k === "-x" ? M.wallOut : M.snowD}"/><path d="${d}" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`; }
  const top = X.smooth([[S.x0 - 3, S.y0 - 3, S.h + 3], [(S.x0 + S.x1) / 2, S.y0 - 5, S.h + 6], [S.x1, S.y0 - 3, S.h + 3], [S.x1, (S.y0 + S.y1) / 2, S.h + 7], [S.x1, S.y1 + 3, S.h + 3], [(S.x0 + S.x1) / 2, S.y1 + 5, S.h + 6], [S.x0 - 3, S.y1 + 3, S.h + 3], [S.x0 - 6, (S.y0 + S.y1) / 2, S.h + 5]]);
  if (top) s += `<path d="${top}" fill="${M.stepSnow}"/><path d="${top}" fill="none" stroke="${mix(M.snowD, INK, 0.45)}" stroke-width="2.4" stroke-linejoin="round" opacity="0.9"/>`;
  return { svg: s, top: [[S.x0, S.y0], [S.x1, S.y0], [S.x1, S.y1], [S.x0, S.y1]].map((p) => X.P([p[0], p[1], S.h])), front: X.P([S.x0, (S.y0 + S.y1) / 2, S.h]), z: mid.z };
}
// ---------------------------------------------------------------- the yard: smooth snow, hand-cut blue shade, the snowed-over path, sparkles
function yardSvg(X, t, o) {
  const lit = (X.fw[0] * Math.cos(AZ * D2R) + X.fw[1] * Math.sin(AZ * D2R)), back = clamp(lit * 0.5 + 0.2, 0, 0.7);                 // moon in front of the camera: the snow reads darker
  const base = mix(M.snow, M.snowS, 0.3 + back * 0.4), crest = mix(base, M.stepSnow, 0.55 * (1 - back * 0.5));
  let s = `<path d="${X.path([[-3400, -3400, GY], [3400, -3400, GY], [3400, 3400, GY], [-3400, 3400, GY]], 6)}" fill="${base}"/>`;
  // the night eats the far snow: three wavy steps, darker with distance, so faces stand against blue and not against white
  const v = X.v, gp = (d, l) => [v.C[0] + X.fw[0] * d + X.right[0] * l, v.C[1] + X.fw[1] * d + X.right[1] * l, GY];
  [[230, 0.2], [400, 0.24], [760, 0.3]].forEach(([d, a], i) => { const e = []; for (let j = 0; j <= 14; j++) { const l = (j / 7 - 1) * d * 1.7; e.push(gp(d * (1 + 0.22 * (hs(i, j) - 0.5)), l)); } const p = X.c.poly([...e, gp(3400, 3400), gp(3400, -3400)], 6); if (p.length > 2) s += `<path d="${smoothPath(p, true, 0.4)}" fill="${mix(M.snowS, M.snowD, 0.62)}" opacity="${a}"/>`; });
  // drifts: a crescent of shade on the lee side, a crescent of light on the crest (never a whole oval)
  for (let i = 0; i < 11; i++) { const cx = -60 - 760 * hs(i, 1), cy = -250 + 1150 * hs(i, 2), a = (hs(i, 3) - 0.5) * 0.7, rx = 120 + 190 * hs(i, 4), ry = 34 + 52 * hs(i, 5), ph = Math.atan2(SHADOW[1], SHADOW[0]) - a;
    const cres = (dir, k, w) => { const o = [], q = []; for (let j = 0; j <= 7; j++) { const b = dir + (j / 7 - 0.5) * 2.5, c = Math.cos(b), n = Math.sin(b), z = 1 - w * Math.sin(j / 7 * Math.PI) * (0.8 + 0.4 * hs(i, j)); const P = (m) => [cx + c * rx * m * k * Math.cos(a) - n * ry * m * k * Math.sin(a), cy + c * rx * m * k * Math.sin(a) + n * ry * m * k * Math.cos(a), GY]; o.push(P(1)); q.push(P(z)); } return X.smooth([...o, ...q.reverse()]); };
    const sh = cres(ph, 1, 0.34), li = cres(ph + Math.PI, 0.9, 0.22); if (sh) s += `<path d="${sh}" fill="${M.snowD}" opacity="0.17"/>`; if (li) s += `<path d="${li}" fill="${crest}" opacity="0.24"/>`; }
  // long blue shadows of the firs (the moon is 14 deg high: 4 x their height, east and a little south)
  FIRS.filter((q) => q.line === "A" && q.s % 2).forEach((q) => { const L = Math.min(q.H * 4, (-30 - q.x) / SHADOW[0]), w0 = q.H * 0.14, nx = -SHADOW[1], ny = SHADOW[0], tip = [q.x + SHADOW[0] * L, q.y + SHADOW[1] * L];
    const pp = (k) => [[q.x + nx * w0 * k, q.y + ny * w0 * k, GY], [q.x - nx * w0 * k, q.y - ny * w0 * k, GY], [tip[0] - nx * 6 * k, tip[1] - ny * 6 * k, GY], [tip[0] + nx * 6 * k, tip[1] + ny * 6 * k, GY]];
    s += `<path d="${X.path(pp(1.25))}" fill="${M.snowD}" opacity="0.2"/><path d="${X.path(pp(0.9))}" fill="${M.snowD}" opacity="0.4"/>`; });
  // eave shadow along the wall, the path
  s += `<path d="${X.path([[WALL_X, -40, GY], [WALL_X, 520, GY], [WALL_X - 34, 520, GY], [WALL_X - 34, -40, GY]])}" fill="${M.snowD}" opacity="0.4"/>`;
  const pa = [[-60, 338], [-120, 322], [-200, 270], [-290, 190], [-370, 120], [-420, 70]], off = (k) => { const out = []; pa.forEach((p, i) => { const a = pa[Math.max(0, i - 1)], b = pa[Math.min(pa.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); out.push([p[0] - dy / l * k, p[1] + dx / l * k, GY]); }); return out; };
  const pp = (k) => [...off(k), ...off(-k).reverse()];
  s += `<path d="${X.smooth(pp(34))}" fill="${M.snowS}" opacity="0.38"/><path d="${X.smooth(pp(21))}" fill="${M.snowS}" opacity="0.4"/>`;
  // sparkles
  for (let i = 0; i < 26; i++) { const x = -40 - 780 * hs(i, 21), y = -100 + 900 * hs(i, 22), q = X.S([x, y, GY]); if (q.z < 60 || q.x < 0 || q.x > 1080 || q.y < 0 || q.y > 1920) continue; const r = clamp(q.s * 2, 1.4, 6) * (0.6 + 0.4 * Math.sin(t * (1.6 + hs(i, 23) * 2) + i * 2.1)), a = 0.5 + 0.4 * hs(i, 24);
    s += `<path d="M${f(q.x - r)},${f(q.y)}L${f(q.x)},${f(q.y - r * 1.5)}L${f(q.x + r)},${f(q.y)}L${f(q.x)},${f(q.y + r * 1.5)}Z" fill="${E.glint}" opacity="${f(a * 0.9)}"/>`; }
  return s;
}
// ---------------------------------------------------------------- OUTSIDE
const LITDEF = { 4: 1, 3: 0.9, 2: 0.7, 1: 0.4, 0: 0.15, match: 0.3 };
export function outside(view, t = 0, o = {}) {
  const X = ctx(view), [la, lb, lu] = LD.level(), litDef = lerp(LITDEF[la] ?? 1, LITDEF[lb] ?? 1, lu), lit = o.lit ?? litDef, facing = X.fw[0] * Math.cos(AZ * D2R) + X.fw[1] * Math.sin(AZ * D2R);
  const sd = X.right[0] * Math.cos(AZ * D2R) + X.right[1] * Math.sin(AZ * D2R) >= 0 ? 1 : -1, moon = moonSvg(X), backlit = clamp(facing, 0, 1);
  const snowCol = mix(M.firSnow, M.snowD, 0.35 * backlit), shadeCol = mix(M.firSnow, M.snowD, 0.55 + 0.2 * backlit);
  let back = skySvg(X) + moon.svg + hillsSvg(X, 3400, 260, mix(M.sky2, M.snowS, 0.45), mix(M.sky2, M.snow, 0.5), 1) + hillsSvg(X, 2300, 210, mix(M.snowS, M.snowD, 0.45), mix(M.snowS, M.snow, 0.45), 3);
  back += yardSvg(X, t, o);
  const items = [], wp = woodpile(X); if (wp.svg) items.push({ z: wp.z, svg: wp.svg });
  const slim = (d, Hp) => (Hp > 150 ? d.replace(/(-?\d+)\.\d(?=[ ,QLMqZ"])/g, (m) => (/^-?0\./.test(m) ? m : String(Math.round(+m)))) : d);      // whole pixels are enough for a dark fir
  FIRS.forEach((q) => { const p = X.S([q.x, q.y, GY]); if (p.z < 60) return; const Hp = q.H * p.s; if (Hp < 14) return; const hw = Hp * 0.28; if (p.x + hw < -20 || p.x - hw > 1100 || p.y - Hp > 1940 || p.y + 10 < -20) return; items.push({ z: p.z, svg: slim(firSvg(p.x, p.y, Hp, q.s, sd, snowCol, shadeCol, clamp((p.z - 600) / 1500)), Hp) }); });
  items.sort((a, b) => b.z - a.z); back += items.map((q) => q.svg).join("");
  const st = stepSvg(X), bk = DP.basket ? X.S([PL.YARD.basket[0], PL.YARD.basket[1], GY]) : null; let front = st.svg;
  if (bk && bk.z > 30) { const B = DP.basket({ x: bk.x, y: bk.y, k: bk.s, snow: 1 }); front += B.svg; }
  // warm spill on the snow
  let light = ""; const Wd = PL.WINDOW, D = PL.DOOR, wx = WALL_X, g = (x, y) => [x, y, GY + 0.5];
  if (lit > 0.2) {      // GOLD on blue snow: normal blend and dense enough to win over the blue (a thin orange film on blue snow is grey); fewer candles = a shorter, redder patch, never a paler one
    const gold = mix(E.candle, E.ember, 0.3 * (1 - lit)), A = 0.7 + 0.12 * lit, wob = (i, j) => (hs(i, j) - 0.5), rch = 0.55 + 0.45 * lit;
    const fan = (ya, yb, d0, d1, spread, sd2) => { const o = []; for (let j = 0; j <= 4; j++) { const d = lerp(d0, d1, j / 4), k = spread * j / 4; o.push([g(wx - d, ya - k + wob(sd2, j) * 3), g(wx - d, yb + k + wob(sd2, j + 9) * 3)]); } const mid = g(wx - d1 - 4 - 0.09 * (d1 - d0), (ya + yb) / 2); return X.path([...o.map((q) => q[0]), mid, ...o.map((q) => q[1]).reverse()]); };
    const put = (d, a) => (d ? `<path d="${d}" fill="${gold}" opacity="${f2(a)}"/>` : ""), f2 = (v) => Math.round(v * 100) / 100, ym = (Wd.y0 + Wd.y1) / 2;
    [[Wd.y0 + 6, ym - 3], [ym + 3, Wd.y1 - 6]].forEach(([ya, yb], i) => { light += put(fan(ya, yb, 6, 58 * rch, 7, i), A) + put(fan(ya - 8, yb + 8, 66 * rch, 112 * rch, 8, i + 3), A * 0.72); });
    if (o.doorOpen > 0.01) { const u = ease(o.doorOpen), Ln = (130 + 230 * u) * rch, yb = lerp(D.y0 + 14, D.y1 - 4, u); light += put(fan(D.y0 + 2, yb + 2, 0, Ln, 44, 6), A * 0.88 * u) + put(fan(D.y0 + 5, yb, 0, Ln * 0.72, 26, 7), A * 0.5 * u) + put(fan(D.y0 + 9, yb - 5, 0, Ln * 0.4, 10, 8), A * 0.5 * u); }
    light = `<g>${light}</g>`;
  }
  return { back, front, light, at: { horizon: X.horizon, ground: (x, y, h = GY) => X.G(x, y, h), px: (x, y, h = GY) => X.S([x, y, h]), moon: moon.at, basket: bk ? { x: bk.x, y: bk.y, k: bk.s } : null, step: { top: st.top, front: st.front }, woodpile: wp.at } };
}
// ---------------------------------------------------------------- 3D helpers for the house parts
const swt = (X, p, lo = 1.4, hi = 4.6, cm = 0.35) => clamp(X.S(p).s * cm, lo, hi);                                   // ink weight at a 3D point
const heartPx = (cx, cy, r) => `M${f(cx)},${f(cy + 0.9 * r)}C${f(cx - 0.2 * r)},${f(cy + 0.7 * r)} ${f(cx - r)},${f(cy + 0.25 * r)} ${f(cx - r)},${f(cy - 0.25 * r)}C${f(cx - r)},${f(cy - 0.75 * r)} ${f(cx - 0.3 * r)},${f(cy - 0.9 * r)} ${f(cx)},${f(cy - 0.42 * r)}C${f(cx + 0.3 * r)},${f(cy - 0.9 * r)} ${f(cx + r)},${f(cy - 0.75 * r)} ${f(cx + r)},${f(cy - 0.25 * r)}C${f(cx + r)},${f(cy + 0.25 * r)} ${f(cx + 0.2 * r)},${f(cy + 0.7 * r)} ${f(cx)},${f(cy + 0.9 * r)}Z`;
function circle3(X, c, au, ah, r, N = 14) { const p = X.P(c), a = X.P([c[0] + au[0] * r, c[1] + au[1] * r, c[2] + au[2] * r]), b = X.P([c[0] + ah[0] * r, c[1] + ah[1] * r, c[2] + ah[2] * r]), pts = [];
  for (let i = 0; i < N; i++) { const q = i / N * 2 * Math.PI, cs = Math.cos(q), sn = Math.sin(q); pts.push([p[0] + (a[0] - p[0]) * cs + (b[0] - p[0]) * sn, p[1] + (a[1] - p[1]) * cs + (b[1] - p[1]) * sn]); } return smoothPath(pts, true, 0.5); }
const board = (X, pts, col, o = {}) => { const d = X.path(pts); if (!d) return ""; const w = o.w ?? swt(X, pts[0]); return `<path d="${d}" fill="${col}"/>${o.ink === false ? "" : `<path d="${d}" fill="none" stroke="${o.line ?? INK}" stroke-width="${f(w)}" stroke-linejoin="round"${o.a ? ` opacity="${o.a}"` : ""}/>`}`; };
const warmOf = (o) => o.warm ?? (() => { const [a, b, u] = LD.level(); return lerp(LITDEF[a] ?? 1, LITDEF[b] ?? 1, u); })();
// ---------------------------------------------------------------- the house seen from the yard
export function houseFront(view, t = 0, o = {}) {
  const X = ctx(view), wx = WALL_X, W = PL.WINDOW, D = PL.DOOR; if (X.v.C[0] > wx - 1) return { back: "", at: {} };
  const y0 = -14, y1 = 494, h0 = GY, hE = EAVE_H, sc = X.S([wx, 240, 120]).s, op = (a, b, c, d) => [[wx, a, c], [wx, b, c], [wx, b, d], [wx, a, d]], onS = (p) => p[0] > -80 && p[0] < 1160 && p[1] > -60 && p[1] < 1980;
  const outer = X.path(op(y0, y1, h0, hE)), hw = X.path(op(W.y0, W.y1, W.h0, W.h1)), hd = X.path(op(D.y0, D.y1, 0, D.h)), wall = `${outer}${hw}${hd}`, id = LD.uid("w");
  let s = `<clipPath id="${id}"><path clip-rule="evenodd" d="${wall}"/></clipPath><path fill-rule="evenodd" d="${wall}" fill="${M.wallOut}"/><g clip-path="url(#${id})">`;
  const tone2 = mix(M.wallOut, M.snowD, 0.14), line = M.wallOutL;
  // foundation stones
  s += `<path d="${X.path(op(y0, y1, h0, 8))}" fill="${mix(M.wallOut, M.snowD, 0.35)}"/>`;
  let st = ""; for (let r = 0; r < 2; r++) { const hh = h0 + 5 + r * 13; let y = y0 + 30 * hs(r); while (y < y1) { const a = X.P([wx, y, hh]), b = X.P([wx, y, hh + 13]); if (onS(a)) st += `M${f(a[0])},${f(a[1])}L${f(b[0])},${f(b[1])}`; y += 40 + 30 * hs(y, r); } }
  s += `<path d="${st}" stroke="${line}" stroke-width="${f(clamp(sc * 0.5, 1.2, 3.5))}" fill="none"/>`;
  // shingle courses
  const SW = sc > 2.5 ? 14 : 22, RH = 12.5, NR = Math.floor((hE - 8) / RH); let sl = "", hi = "", jn = "";
  for (let r = 0; r < NR; r++) { const ha = 8 + r * RH, hb = ha + RH; if (r % 2) s += `<path d="${X.path(op(y0, y1, ha, hb))}" fill="${tone2}"/>`;
    let d = "", d2 = "", dj = "", first = true; for (let y = y0 + (r % 2) * 7; y < y1; y += SW) { const a = X.P([wx, y, ha]), b = X.P([wx, y + SW, ha]), m = X.P([wx, y + SW / 2, ha - 3]); if (!onS(a) && !onS(b)) continue;
      d += `M${f(a[0])},${f(a[1])}Q${f(m[0])},${f(m[1])} ${f(b[0])},${f(b[1])}`; if (sc > 5) { const a2 = X.P([wx, y, ha + 2.2]), b2 = X.P([wx, y + SW, ha + 2.2]); d2 += `M${f(a2[0])},${f(a2[1])}L${f(b2[0])},${f(b2[1])}`; }
      if (sc > 4 && Math.round((y - y0) / SW) % 2 === 0) { const c2 = X.P([wx, y, hb - 1.5]); dj += `M${f(a[0])},${f(a[1])}L${f(c2[0])},${f(c2[1])}`; } }
    sl += d; hi += d2; jn += dj; }
  s += `<path d="${hi}" stroke="${mix(M.wallOut, M.snowD, 0.5)}" stroke-width="${f(clamp(sc * 0.35, 1, 2.6))}" fill="none" opacity="0.55"/><path d="${sl}" stroke="${line}" stroke-width="${f(clamp(sc * 0.55, 1.2, 3.8))}" fill="none" stroke-linecap="round"/><path d="${jn}" stroke="${line}" stroke-width="${f(clamp(sc * 0.4, 1, 2.6))}" fill="none" opacity="0.8"/>`;
  // snow light from below, shadow under the eave
  s += `<path d="${X.path(op(y0, y1, h0, 46))}" fill="${M.snowGlow ?? E.snowGlow}" opacity="0.12"/><path d="${X.path(op(y0, y1, 196, hE))}" fill="${M.fir}" opacity="0.3"/>`;
  // the carved fascia board with hearts
  const fa = op(y0, y1, 216, hE); s += `<path d="${X.path(fa)}" fill="${mix(M.wallOut, M.frame, 0.28)}"/><path d="${X.path(op(y0, y1, 214.5, 216.5))}" fill="${M.wallOutL}"/>`;
  let ht = ""; for (let y = 10; y < y1 - 10; y += 38) { const c = X.S([wx, y, 227]); if (c.x > -60 && c.x < 1140) ht += heartPx(c.x, c.y, c.s * 5.2); }
  s += `<path d="${ht}" fill="${mix(M.wallOut, M.fir, 0.55)}"/>`;
  s += `</g><path d="${outer}" fill="none" stroke="${INK}" stroke-width="${f(clamp(sc * 0.7, 1.8, 5))}"/>`;
  // snow bank along the foot of the wall (not across the doorstep)
  for (const [ya, yb] of [[y0, 270], [418, y1]]) { const top = [], bot = []; for (let y = ya; y <= yb; y += 26) { top.push(X.P([wx - 2, y, h0 + 9 + 9 * hs(y, 3)])); bot.push(X.P([wx - 22, y + 6, h0])); } const d = smoothPath([...top, ...bot.reverse()], true, 0.5); if (top.every((p) => p[0] < -200 || p[0] > 1300)) continue;
    s += `<path d="${d}" fill="${M.snowS}"/><path d="${smoothPath(top.map((p) => [p[0], p[1] + 3]), false, 0.5)}" fill="none" stroke="${M.snow}" stroke-width="${f(clamp(sc * 3, 2, 12))}" stroke-linecap="round"/>`; }
  // ---- carved shutters. north one swings (o.shutter), the south one (o.shutterS)
  const shut = (hy, dirn, a, nm) => { const sn = Math.sin(a * D2R), cs = Math.cos(a * D2R), hx = wx - 3, Wd = 44, fx = hx - Wd * sn, fy = hy + dirn * Wd * cs, hb = W.h0, ht2 = W.h1, q = [[hx, hy, hb], [fx, fy, hb], [fx, fy, ht2], [hx, hy, ht2]]; let g = "";
    const out = [-cs, dirn * sn * -1 * -1]; const nrm = [-cs, dirn * sn], cen = [(hx + fx) / 2, (hy + fy) / 2, (hb + ht2) / 2], face = nrm[0] * (X.v.C[0] - cen[0]) + nrm[1] * (X.v.C[1] - cen[1]) >= 0;
    const P = (u, h) => [hx + (fx - hx) * u, hy + (fy - hy) * u, h]; const dd = X.path(q); if (!dd) return { svg: "", free: null };
    g += `<path d="${dd}" fill="${face ? M.door : M.doorS}"/>`; const nP = 4; for (let p = 0; p < nP; p++) { g += `<path d="${X.path([P(p / nP, hb), P((p + 1) / nP, hb), P((p + 1) / nP, ht2), P(p / nP, ht2)])}" fill="${mix(M.door, M.doorS, 0.2 * hs(nm, p))}" opacity="${face ? 1 : 0.6}"/>`; if (p) g += `<path d="M${pf([X.P(P(p / nP, hb)), X.P(P(p / nP, ht2))])}" stroke="${M.doorS}" stroke-width="${f(clamp(sc * 0.4, 1, 3))}" fill="none"/>`; }
    if (face) { const c = X.S(P(0.5, 146)), r = c.s * 5.6, hrt = X.P(P(0.5, 146)); g += `<path d="${heartPx(hrt[0], hrt[1], r)}" fill="${mix(M.doorS, INK, 0.55)}"/><path d="${heartPx(hrt[0] + r * 0.12, hrt[1] + r * 0.14, r * 0.94)}" fill="none" stroke="${mix(M.door, "#ffffff", 0.3)}" stroke-width="${f(Math.max(1, r * 0.1))}" opacity="0.7"/>`;
      const c2 = X.P(P(0.5, 112)); g += `<path d="M${f(c2[0] - r * 0.3)},${f(c2[1])}L${f(c2[0])},${f(c2[1] - r * 0.9)}L${f(c2[0] + r * 0.3)},${f(c2[1])}L${f(c2[0] + r * 0.12)},${f(c2[1])}L${f(c2[0] + r * 0.12)},${f(c2[1] + r * 0.5)}L${f(c2[0] - r * 0.12)},${f(c2[1] + r * 0.5)}L${f(c2[0] - r * 0.12)},${f(c2[1])}Z" fill="${mix(M.doorS, INK, 0.55)}"/>`; }
    for (const hh of [100, 170]) g += board(X, [P(0, hh - 3), P(0.8, hh - 2), P(0.88, hh), P(0.8, hh + 2), P(0, hh + 3)], M.doorIron, { w: 1.4 });
    g += `<path d="${dd}" fill="none" stroke="${INK}" stroke-width="${f(clamp(sc * 0.6, 1.6, 4.4))}" stroke-linejoin="round"/>`; return { svg: g, free: X.S(P(1, 135)) }; };
  const sa = (o.shutter ?? 0) * 75, sb = (o.shutterS ?? 0) * 75, SN = shut(W.y0 - 2, -1, sa, 1), SS = shut(W.y1 + 2, 1, sb, 2); s += SN.svg + SS.svg;
  // ---- roof edge: soffit, rafter tails, snow lip, icicles, the snow-covered slope, the chimney
  const rx = -64, rh = 232, rid = 200, rih = 412, slope = (x) => rh + (x - rx) * (rih - rh) / (rid - rx), ry0 = -64, ry1 = 544;
  s += board(X, [[wx, ry0, hE], [wx, ry1, hE], [rx, ry1, rh - 2], [rx, ry0, rh - 2]], mix(M.wallOut, M.fir, 0.45), { w: swt(X, [rx, 240, rh]) * 0.7, a: 0.7 });
  let rt = ""; for (let y = ry0 + 14; y < ry1; y += 28) { const q = [[rx, y - 3, rh - 2], [rx, y + 3, rh - 2], [rx, y + 3, rh - 8], [rx, y - 3, rh - 8]], d = X.path(q); if (d) rt += d; } s += `<path d="${rt}" fill="${M.wallOutL}"/>`;
  s += `<path d="${X.path([[rx, ry0, rh], [rx, ry1, rh], [rid, ry1, rih], [rid, ry0, rih]])}" fill="${M.roofSnow}"/>`;
  for (const [a, b, al] of [[0.18, 0.4, 0.22], [0.5, 0.66, 0.2], [0.8, 0.9, 0.25]]) { const xa = rx + (rid - rx) * a, xb = rx + (rid - rx) * b; s += `<path d="${X.path([[xa, ry0, slope(xa) + 2], [xa, ry1, slope(xa) + 2], [xb, ry1, slope(xb) + 2], [xb, ry0, slope(xb) + 2]])}" fill="${M.snowS}" opacity="${al}"/>`; }
  const top = [], bot = []; for (let y = ry0; y <= ry1; y += 22) { const sag = 5 + 6 * hs(y, 4); top.push(X.S([rx + 34, y, slope(rx + 34) + 6])); bot.push(X.S([rx - 2 + 6 * hs(y, 5), y, rh - sag])); }
  if (top.every((p) => p.z > 12) && bot.every((p) => p.z > 12)) { const lip = smoothPath([...top.map((p) => [p.x, p.y]), ...bot.map((p) => [p.x, p.y]).reverse()], true, 0.5);
    s += `<path d="${lip}" fill="${M.roofSnow}"/><path d="${smoothPath(bot.map((p) => [p.x, p.y - 2]), false, 0.5)}" fill="none" stroke="${M.snowS}" stroke-width="${f(clamp(sc * 3.4, 2, 14))}" stroke-linecap="round" opacity="0.6"/><path d="${lip}" fill="none" stroke="${mix(M.snowD, INK, 0.45)}" stroke-width="${f(clamp(sc * 0.7, 1.6, 5))}" stroke-linejoin="round"/>`; }
  let ic = "", ih = ""; for (let i = 0; i < 24; i++) { const y = ry0 + 20 + i * 25 + 8 * hs(i, 6), L = 9 + 34 * hs(i, 7) ** 1.4, w = 2.6 + 1.6 * hs(i, 8), a = X.P([rx - 1, y - w, rh - 4]), b = X.P([rx - 1, y + w, rh - 4]), c = X.P([rx - 1 + 0.4, y + 0.5, rh - 4 - L]); if (!X.on([a, b, c], 30)) continue;
    ic += `M${f(a[0])},${f(a[1])}L${f(b[0])},${f(b[1])}L${f(c[0])},${f(c[1])}Z`; const m = X.P([rx - 1, y - w * 0.3, rh - 4 - L * 0.1]), e = X.P([rx - 1, y - w * 0.1, rh - 4 - L * 0.62]); ih += `M${f(m[0])},${f(m[1])}L${f(e[0])},${f(e[1])}`; }
  s += `<path d="${ic}" fill="${mix(E.frost, M.snow, 0.5)}" stroke="${mix(M.snowD, INK, 0.5)}" stroke-width="${f(clamp(sc * 0.4, 1, 2.6))}" stroke-linejoin="round"/><path d="${ih}" stroke="#ffffff" stroke-width="${f(clamp(sc * 0.4, 0.8, 2.4))}" stroke-linecap="round" fill="none" opacity="0.8"/>`;
  const cx0 = 8, cx1 = 52, cy0 = 6, cy1 = 46, ch0 = slope(cx0) - 2, ch1 = 392, cf = boxFaces(X, cx0, cx1, cy0, cy1, ch0, ch1);
  for (const fc of cf.filter((q) => q.k !== "top")) { s += board(X, fc.pts, mix(M.wallOut, M.snowD, fc.k === "-x" ? 0.28 : 0.1), { w: swt(X, fc.pts[0], 1.4, 4) }); if (fc.k === "-x") { let m = ""; for (let hh = ch0 + 12; hh < ch1; hh += 12) { const a = X.P([cx0, cy0, hh]), b = X.P([cx0, cy1, hh]); m += `M${f(a[0])},${f(a[1])}L${f(b[0])},${f(b[1])}`; } s += `<path d="${m}" stroke="${M.wallOutL}" stroke-width="${f(clamp(sc * 0.4, 1, 2.6))}" fill="none"/>`; } }
  const cap = X.smooth([[cx0 - 4, cy0 - 4, ch1], [(cx0 + cx1) / 2, cy0 - 7, ch1 + 6], [cx1 + 4, cy0 - 4, ch1], [cx1 + 7, (cy0 + cy1) / 2, ch1 + 9], [cx1 + 4, cy1 + 4, ch1], [(cx0 + cx1) / 2, cy1 + 7, ch1 + 6], [cx0 - 4, cy1 + 4, ch1], [cx0 - 7, (cy0 + cy1) / 2, ch1 + 9]]); if (cap) s += `<path d="${cap}" fill="${M.snow}" stroke="${mix(M.snowD, INK, 0.5)}" stroke-width="${f(clamp(sc * 0.6, 1.6, 4))}"/>`;
  const ridge = []; for (let y = ry0; y <= ry1; y += 30) ridge.push(X.P([rid, y, rih + 6 + 7 * hs(y, 9)])); if (ridge.length > 2) s += `<path d="${smoothPath(ridge, false, 0.5)}" fill="none" stroke="${M.snow}" stroke-width="${f(clamp(sc * 5, 2, 18))}" stroke-linecap="round"/>`;
  return { back: s, at: { holeWin: X.poly(op(W.y0, W.y1, W.h0, W.h1)), holeDoor: X.poly(op(D.y0, D.y1, 0, D.h)), eave: X.P([wx, 240, hE])[1], shutters: { n: SN.free, s: SS.free } } };
}
// ---------------------------------------------------------------- the window
const wd = (hex, warm, w) => mix(hex, E.candle, 0.2 * warm * w);
export function win(view, t = 0, o = {}) {
  const X = ctx(view), W = PL.WINDOW, wx = WALL_X, C = X.v.C, side = o.side ?? (C[0] < -1 ? "out" : "in"), warm = warmOf(o), fr = clamp(o.frost ?? 0);
  const yM = (W.y0 + W.y1) / 2 - 0.5 + 0.0, mu0 = 141.5, mu1 = 144.5, tr0 = 133, tr1 = 137, sash = 5;
  // ---- EDGE: the camera stands in the glass plane (PANE views): a line of ice and ONE thin carved bar
  const edge = o.edge ?? (Math.abs(C[0]) < 20 && (X.v.cut || []).includes("front"));
  if (edge) {
    const cx = X.far(-90, 0).x, bw = clamp(X.v.F * 3.4 / Math.max(20, Math.abs(C[1] - mu1)), 14, 120), lw = 10, col = mix(E.frost, M.snow, 0.35);
    const bar = `<path d="M${f(cx + lw / 2 - 1)},-10L${f(cx + lw / 2 + bw)},-10L${f(cx + lw / 2 + bw + 3)},1930L${f(cx + lw / 2 - 1)},1930Z" fill="${wd(M.frame, warm, 1)}"/><path d="M${f(cx + lw / 2 + bw * 0.62)},-10L${f(cx + lw / 2 + bw * 0.66)},1930" stroke="${M.frameS}" stroke-width="3" opacity="0.7"/><path d="M${f(cx + lw / 2 + 2)},-10L${f(cx + lw / 2 + 2)},1930" stroke="${mix(M.frame, E.candle, 0.4)}" stroke-width="3" opacity="0.7"/>`;
    let tk = ""; for (let y = 40; y < 1920; y += 130 + 20 * hs(y)) tk += `M${f(cx + lw / 2 + bw * 0.3)},${f(y)}L${f(cx + lw / 2 + bw * 0.8)},${f(y + 7)}`;
    const glass = `<rect x="${f(cx - lw / 2)}" y="-10" width="${lw}" height="1940" fill="${col}"/><rect x="${f(cx - 1.6)}" y="-10" width="3.2" height="1940" fill="#ffffff" opacity="0.9"/><path d="M${f(cx - lw / 2)},-10L${f(cx - lw / 2)},1930" stroke="${M.snowD}" stroke-width="2" opacity="0.6"/>`;
    const front = bar + `<path d="${tk}" stroke="${M.frameS}" stroke-width="2.4" fill="none" opacity="0.8"/><path d="M${f(cx + lw / 2 + bw)},-10L${f(cx + lw / 2 + bw + 3)},1930" stroke="${INK}" stroke-width="3"/>`;
    return { back: "", glass, front, frost: "", all: glass + front, at: { line: { x: cx, y0: 0, y1: 1920 }, bar: { x0: cx + lw / 2, x1: cx + lw / 2 + bw }, edge: true, panes: [], centre: { x: cx, y: X.v.cy, s: 1 }, sill: null, glass: null } };
  }
  const out = side === "out", g3 = (x, y, h) => [x, y, h], Q = (x, a, b, c, d) => [g3(x, a, c), g3(x, b, c), g3(x, b, d), g3(x, a, d)], sc = X.S([0, yM, 135]).s;
  const w = swt(X, [0, yM, 135], 1.5, 5), fcol = (hex, lit = 1) => out ? mix(hex, E.snowGlow, 0.1) : wd(hex, warm, lit), fs = fcol(M.frameS), ff = fcol(M.frame);
  let back = "";
  if (out) {   // reveals, outer casing, outer sill with its snow
    for (const q of [{ ok: C[1] > W.y0, pts: [g3(wx, W.y0, W.h0), g3(0, W.y0, W.h0), g3(0, W.y0, W.h1), g3(wx, W.y0, W.h1)], c: fs }, { ok: C[1] < W.y1, pts: [g3(wx, W.y1, W.h0), g3(0, W.y1, W.h0), g3(0, W.y1, W.h1), g3(wx, W.y1, W.h1)], c: mix(ff, fs, 0.4) }, { ok: C[2] > W.h0, pts: [g3(wx, W.y0, W.h0), g3(wx, W.y1, W.h0), g3(0, W.y1, W.h0), g3(0, W.y0, W.h0)], c: mix(ff, E.snowGlow, 0.12) }, { ok: C[2] < W.h1, pts: [g3(wx, W.y0, W.h1), g3(wx, W.y1, W.h1), g3(0, W.y1, W.h1), g3(0, W.y0, W.h1)], c: mix(fs, INK, 0.25) }]) if (q.ok) back += board(X, q.pts, q.c, { w: w * 0.8 });
    const cx = wx - 3;   // casing boards on the wall: lintel (carved), two jambs, apron
    back += board(X, Q(cx, W.y0 - 9, W.y0, W.h0 - 4, W.h1 + 12), ff, { w }) + board(X, Q(cx, W.y1, W.y1 + 9, W.h0 - 4, W.h1 + 12), ff, { w }) + board(X, Q(cx, W.y0 - 14, W.y1 + 14, W.h1, W.h1 + 14), mix(ff, fs, 0.15), { w }) + board(X, Q(cx, W.y0 - 6, W.y1 + 6, W.h0 - 16, W.h0 - 6), ff, { w });
    let cv = ""; for (let i = 0; i < 5; i++) { const y = lerp(W.y0 - 8, W.y1 + 8, (i + 0.5) / 5), p = X.S([cx, y, W.h1 + 7]), r = p.s * 2.8; cv += i % 2 ? `M${f(p.x - r)},${f(p.y - r * 0.6)}L${f(p.x)},${f(p.y + r)}L${f(p.x + r)},${f(p.y - r * 0.6)}Z` : heartPx(p.x, p.y, r); }
    const lo = X.S([cx, (W.y0 + W.y1) / 2, W.h0 - 11]); cv += heartPx(lo.x, lo.y, lo.s * 3.6); back += `<path d="${cv}" fill="${fs}"/>`;
    for (const [a, b, c, d] of [[W.y0 - 6, W.y0, W.h0 - 4, W.h1 + 12], [W.y1, W.y1 + 6, W.h0 - 4, W.h1 + 12]]) { let t2 = ""; for (let hh = W.h0 + 4; hh < W.h1 + 10; hh += 11) { const p = X.P([cx, (a + b) / 2, hh]); t2 += `M${f(p[0] - sc * 1.8)},${f(p[1])}l${f(sc * 3.6)},0`; } back += `<path d="${t2}" stroke="${fs}" stroke-width="${f(clamp(sc * 0.5, 1, 3))}" fill="none"/>`; }
    const sl = [[wx - 12, W.y0 - 4, W.h0 - 5], [wx - 12, W.y1 + 4, W.h0 - 5], [wx, W.y1 + 4, W.h0 - 5], [wx, W.y0 - 4, W.h0 - 5]]; back += board(X, [[wx - 12, W.y0 - 4, W.h0 - 5], [wx - 12, W.y1 + 4, W.h0 - 5], [wx - 12, W.y1 + 4, W.h0], [wx - 12, W.y0 - 4, W.h0]], fs, { w: w * 0.8 });
    const sn = X.smooth([[wx - 13, W.y0 - 6, W.h0 + 1], [wx - 12, (W.y0 + W.y1) / 2, W.h0 + 9], [wx - 13, W.y1 + 6, W.h0 + 1], [wx + 1, W.y1 + 3, W.h0 + 1], [wx + 1, (W.y0 + W.y1) / 2, W.h0 + 14], [wx + 1, W.y0 - 3, W.h0 + 1]]);
    if (sn) back += `<path d="${sn}" fill="${M.stepSnow}" stroke="${mix(M.snowD, INK, 0.5)}" stroke-width="${f(w)}" stroke-linejoin="round"/>`; void sl;
  } else {      // room side: thick carved casing on the wall (x 0..2.5), lintel with carved hearts, the sill shelf
    const cx = 2.5, tw = 11;
    back += board(X, Q(cx, W.y0 - tw, W.y0, W.h0 - 6, W.h1 + tw), ff, { w }) + board(X, Q(cx, W.y1, W.y1 + tw, W.h0 - 6, W.h1 + tw), ff, { w }) + board(X, Q(cx, W.y0 - tw - 3, W.y1 + tw + 3, W.h1, W.h1 + tw + 2), mix(ff, M.frameS, 0.12), { w });
    let cv = ""; for (let i = 0; i < 5; i++) { const y = lerp(W.y0 - 4, W.y1 + 4, (i + 0.5) / 5), p = X.S([cx, y, W.h1 + 6]), r = p.s * 2.9; cv += i % 2 ? `M${f(p.x - r)},${f(p.y - r * 0.6)}L${f(p.x)},${f(p.y + r)}L${f(p.x + r)},${f(p.y - r * 0.6)}Z` : heartPx(p.x, p.y, r); } back += `<path d="${cv}" fill="${fs}"/>`;
    const shelf = [[0, W.y0 - 10, W.h0 - 5], [13, W.y0 - 10, W.h0 - 5], [13, W.y1 + 10, W.h0 - 5], [0, W.y1 + 10, W.h0 - 5]];
    back += board(X, Q(0.5, W.y0 - 6, W.y1 + 6, W.h0 - 16, W.h0 - 5), ff, { w }) + board(X, [[13, W.y0 - 10, W.h0 - 5], [13, W.y1 + 10, W.h0 - 5], [13, W.y1 + 10, W.h0 - 0.5], [13, W.y0 - 10, W.h0 - 0.5]], fs, { w }) + board(X, [[0, W.y0 - 10, W.h0 - 0.5], [13, W.y0 - 10, W.h0 - 0.5], [13, W.y1 + 10, W.h0 - 0.5], [0, W.y1 + 10, W.h0 - 0.5]], mix(ff, E.candle, 0.1 * warm), { w }); void shelf;
    const ap = X.S([0.5, (W.y0 + W.y1) / 2, W.h0 - 11]); back += `<path d="${heartPx(ap.x, ap.y, ap.s * 3.4)}" fill="${fs}"/>`;
  }
  // ---- sash + bars at x 0 (the glass plane)
  const A = (a, b, c, d) => Q(0, a, b, c, d), y0 = W.y0 + sash, y1 = W.y1 - sash, h0 = W.h0 + sash, h1 = W.h1 - sash;
  const panesY = [[y0, mu0], [mu1, y1]], panesH = [[tr1, h1], [h0, tr0]], panes = [];
  for (const [ha, hb] of panesH) for (const [ya, yb] of panesY) panes.push(X.poly(A(ya, yb, ha, hb)));
  let frame = board(X, A(W.y0, W.y0 + sash, W.h0, W.h1), ff, { w: w * 0.8 }) + board(X, A(W.y1 - sash, W.y1, W.h0, W.h1), ff, { w: w * 0.8 }) + board(X, A(W.y0, W.y1, W.h1 - sash, W.h1), ff, { w: w * 0.8 }) + board(X, A(W.y0, W.y1, W.h0, W.h0 + sash), ff, { w: w * 0.8 });
  frame += board(X, A(mu0, mu1, h0, h1), mix(ff, fs, 0.15), { w: w * 0.8 }) + board(X, A(y0, y1, tr0, tr1), mix(ff, fs, 0.15), { w: w * 0.8 });
  // a highlight on each bar's lit edge, a seeded grain
  let gr = ""; for (let i = 0; i < 7; i++) { const y = lerp(mu0 + 0.5, mu1 - 0.5, hs(i, 3)), a = X.P([0, y, h0 + 4]), b = X.P([0, y + 0.4, h1 - 4]); gr += `M${f(a[0])},${f(a[1])}L${f(b[0])},${f(b[1])}`; }
  frame += `<path d="${gr}" stroke="${fs}" stroke-width="1.2" fill="none" opacity="0.6"/>`;
  // glass: faint tint + two reflection streaks, a rim light
  const paneD = panes.filter((p) => p.length > 2).map((p) => "M" + pf(p) + "Z").join(""), gid = LD.uid("g");
  let glass = ""; if (paneD) { const bx = panes.flat(), x0 = Math.min(...bx.map((p) => p[0])), x1 = Math.max(...bx.map((p) => p[0])), yy0 = Math.min(...bx.map((p) => p[1])), yy1 = Math.max(...bx.map((p) => p[1])), wd2 = x1 - x0, hh = yy1 - yy0, rc = out ? E.snowGlow : E.candle, sk = (u, ww, a) => `<path d="M${f(x0 + wd2 * u)},${f(yy0)}L${f(x0 + wd2 * (u + ww))},${f(yy0)}L${f(x0 + wd2 * (u + ww) - hh * 0.35)},${f(yy1)}L${f(x0 + wd2 * u - hh * 0.35)},${f(yy1)}Z" fill="${rc}" opacity="${a}"/>`;
    glass = `<clipPath id="${gid}"><path d="${paneD}"/></clipPath><path d="${paneD}" fill="${M.glass}" opacity="${out ? 0.1 : 0.14}"/><g clip-path="url(#${gid})">${sk(0.42, 0.1, 0.13)}${sk(0.58, 0.035, 0.1)}${sk(0.9, 0.05, 0.07)}</g>`;
    for (const p of panes) if (p.length > 3) glass += `<path d="M${pf([p[0], p[3], p[2]])}" fill="none" stroke="${E.frost}" stroke-width="${f(clamp(sc * 0.35, 1, 3))}" opacity="0.5" stroke-linecap="round"/>`; }
  let frost = ""; if (fr > 0.01) { panes.forEach((p, i) => { if (p.length < 3) return; const ys = p.map((q) => q[1]), xs = p.map((q) => q[0]), sh = Math.min(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)); frost += FR.frostCorners(p, fr, { seed: (o.seed ?? 1) * 7 + i, warm: out ? 0 : warm, lod: sh > 380 ? 1 : 0, lay: sh > 380 && fr > 0.5 ? 1 : 0, reach: o.reach ?? 0.4, corners: [1.15, 1.15, 0.75, 0.75].map((q, j) => (j === [1, 0, 2, 3][i] ? 0.3 : q)) }); });
    if (o.print) frost = FR.melt(frost, FR.print(o.print, o.print.u ?? 1)); }
  const sillPt = X.S(out ? [wx - 6, yM, W.h0 + 4] : [6, yM, W.h0]);
  return { back, glass, front: frame, frost, all: back + glass + frame + frost, at: { panes, names: ["N-high", "S-high", "N-low", "S-low"], glass: X.poly(A(y0, y1, h0, h1)), centre: X.S([0, (W.y0 + W.y1) / 2, 135]), sill: sillPt, edge: false, side } };
}
// ---------------------------------------------------------------- the door
export function door(view, t = 0, o = {}) {
  const X = ctx(view), D = PL.DOOR, wx = WALL_X, C = X.v.C, open = clamp(o.open ?? 0, 0, 120), Lf = DW.leaf(open), Wd = D.y1 - D.y0, warm = warmOf(o), sc = X.S([0, 346, 100]).s, w = swt(X, [0, 346, 100], 1.5, 5.2);
  const Q = (x, a, b, c, d) => [[x, a, c], [x, b, c], [x, b, d], [x, a, d]], g3 = (x, y, h) => [x, y, h], out = C[0] < wx + 1, fc = (hex, lit = 1) => out ? mix(hex, E.snowGlow, 0.1) : mix(hex, E.candle, 0.2 * warm * lit), ff = fc(M.frame), fs = fc(M.frameS);
  let back = "";
  // reveals
  for (const q of [{ ok: C[1] > D.y0, pts: [g3(wx, D.y0, 0), g3(0, D.y0, 0), g3(0, D.y0, D.h), g3(wx, D.y0, D.h)], c: fs }, { ok: C[1] < D.y1, pts: [g3(wx, D.y1, 0), g3(0, D.y1, 0), g3(0, D.y1, D.h), g3(wx, D.y1, D.h)], c: mix(ff, fs, 0.4) }, { ok: C[2] < D.h, pts: [g3(wx, D.y0, D.h), g3(wx, D.y1, D.h), g3(0, D.y1, D.h), g3(0, D.y0, D.h)], c: mix(fs, INK, 0.25) }]) if (q.ok) back += board(X, q.pts, q.c, { w: w * 0.8 });
  // oak threshold + the snow line
  back += board(X, [g3(wx - 2, D.y0 - 2, 0), g3(wx - 2, D.y1 + 2, 0), g3(wx - 2, D.y1 + 2, 2.5), g3(wx - 2, D.y0 - 2, 2.5)], fs, { w: w * 0.8 });
  back += board(X, [g3(wx - 2, D.y0 - 2, 2.5), g3(wx - 2, D.y1 + 2, 2.5), g3(4, D.y1 + 2, 2.5), g3(4, D.y0 - 2, 2.5)], mix(ff, M.beam, 0.3), { w: w * 0.8 });
  const sn = clamp(o.snow ?? 0.5); if (sn > 0.02) { const pts = []; for (let i = 0; i <= 8; i++) pts.push(g3(wx - 1 + 9 * sn * (0.4 + 0.6 * hs(i, 1)), D.y0 + 3 + i * (Wd - 6) / 8, 3 + 3 * sn * hs(i, 2))); for (let i = 8; i >= 0; i--) pts.push(g3(wx - 1, D.y0 + 3 + i * (Wd - 6) / 8, 2.6));
    const d = X.smooth(pts); if (d) back += `<path d="${d}" fill="${M.stepSnow}" stroke="${mix(M.snowD, INK, 0.5)}" stroke-width="${f(w * 0.8)}" stroke-linejoin="round"/>`; }
  // casing: a plane at x -17 (out) or +2.5 (in), 10 cm boards, carved lintel
  const cx = out ? wx - 3 : 2.5, tw = D.trim; let cs = board(X, Q(cx, D.y0 - tw, D.y0, 0, D.h + 12), ff, { w }) + board(X, Q(cx, D.y1, D.y1 + tw, 0, D.h + 12), ff, { w }) + board(X, Q(cx, D.y0 - tw - 4, D.y1 + tw + 4, D.h, D.h + 16), mix(ff, fs, 0.15), { w });
  let cv = ""; for (let i = 0; i < 6; i++) { const y = lerp(D.y0 - tw, D.y1 + tw, (i + 0.5) / 6), p = X.S([cx, y, D.h + 8]), r = p.s * 3.2; cv += i % 2 ? `M${f(p.x - r)},${f(p.y - r * 0.6)}L${f(p.x)},${f(p.y + r)}L${f(p.x + r)},${f(p.y - r * 0.6)}Z` : heartPx(p.x, p.y, r); } cs += `<path d="${cv}" fill="${fs}"/>`;
  back += cs;
  // ---- the leaf: both faces
  const nr = Lf.nrm, dir = Lf.dir, LP = (u, h, sd = 0) => [...Lf.at(u, sd), h], cen = [...Lf.at(0.5, 0), 100], toC = [C[0] - cen[0], C[1] - cen[1]], sOut = -2.5, sIn = 2.5;
  const faceIn = nr[0] * toC[0] + nr[1] * toC[1] > 0, sd = faceIn ? sIn : sOut, lh0 = 2, lh1 = D.h - 0.5, NP = 6;
  let leaf = "", lc = faceIn ? M.door : mix(M.door, M.doorS, 0.1);
  const F = (u, h) => LP(u, h, sd), quad = (ua, ub, ha, hb) => [F(ua, ha), F(ub, ha), F(ub, hb), F(ua, hb)];
  // the free edge strip + top edge, seen when the camera is on that side
  const free = [LP(1, lh0, sOut), LP(1, lh0, sIn), LP(1, lh1, sIn), LP(1, lh1, sOut)], fv = dir[0] * (C[0] - Lf.free[0]) + dir[1] * (C[1] - Lf.free[1]) > 0; if (fv) leaf += board(X, free, M.doorS, { w: w * 0.8 });
  if (C[2] > lh1) leaf += board(X, [LP(0, lh1, sOut), LP(1, lh1, sOut), LP(1, lh1, sIn), LP(0, lh1, sIn)], M.doorS, { w: w * 0.8 });
  leaf += `<path d="${X.path(quad(0, 1, lh0, lh1))}" fill="${lc}"/>`;
  let gr = "", gv = ""; for (let p = 0; p < NP; p++) { const ua = p / NP, ub = (p + 1) / NP, tone = mix(lc, M.doorS, 0.22 * hs(p, 11)); leaf += `<path d="${X.path(quad(ua, ub, lh0, lh1))}" fill="${tone}"/>`; if (p) { const a = X.P(F(ua, lh0)), b = X.P(F(ua, lh1)); gv += `M${f(a[0])},${f(a[1])}L${f(b[0])},${f(b[1])}`; }
    for (let g = 0; g < 2; g++) { const uu = lerp(ua, ub, 0.3 + 0.4 * g + 0.1 * hs(p, g)), a = X.P(F(uu, lh0 + 4)), b = X.P(F(uu + 0.01 * (hs(p, g + 5) - 0.5), lh0 + 62 + 50 * hs(p, g + 3))), c = X.P(F(uu, lh1 - 6)); gr += `M${f(a[0])},${f(a[1])}Q${f(b[0] + 3)},${f(b[1])} ${f(c[0])},${f(c[1])}`; } }
  leaf += `<path d="${gr}" stroke="${M.doorS}" stroke-width="${f(clamp(sc * 0.2, 0.8, 2))}" fill="none" opacity="0.5"/><path d="${gv}" stroke="${mix(M.doorS, INK, 0.5)}" stroke-width="${f(clamp(sc * 0.5, 1.2, 3.4))}" fill="none"/>`;
  const iron = fc(M.doorIron, 0.5), ironL = mix(M.doorIron, M.doorS, 0.45);
  if (!faceIn) {   // OUT face: two hinge straps with fleur ends and rivets, the clover, the ring on its plate
    for (const hc of [42, 152]) { const q = [F(0, hc - 4.5), F(0.8, hc - 3), F(0.9, hc), F(0.8, hc + 3), F(0, hc + 4.5)]; leaf += board(X, q, iron, { w: w * 0.8 });
      const e = [F(0.86, hc), F(0.97, hc + 5), F(0.93, hc), F(0.97, hc - 5)]; leaf += `<path d="${X.path(e)}" fill="${iron}"/>`;
      let rv = ""; for (let i = 0; i < 6; i++) { const p = X.P(F(0.1 + i * 0.12, hc)); rv += `M${f(p[0] - 0.8)},${f(p[1])}a${f(clamp(sc * 0.7, 1, 3))},${f(clamp(sc * 0.7, 1, 3))} 0 1,0 ${f(1.6)},0`; } leaf += `<path d="${rv}" stroke="${ironL}" stroke-width="${f(clamp(sc * 0.7, 1.2, 3))}" fill="none" stroke-linecap="round"/>`;
      const p0 = X.P(F(0.02, hc)); leaf += `<ellipse cx="${f(p0[0])}" cy="${f(p0[1])}" rx="${f(clamp(sc * 2.5, 2, 12))}" ry="${f(clamp(sc * 3, 2, 14))}" fill="${iron}" stroke="${ironL}" stroke-width="${f(clamp(sc * 0.5, 1, 3))}"/>`; }
    const cu = 0.5, ch = 160, au = [dir[0], dir[1], 0], ah = [0, 0, 1], cp = [...Lf.at(cu, sd), ch]; let cl = ""; for (const [du, dh] of [[-4.2, 1.6], [4.2, 1.6], [0, 6.6]]) cl += circle3(X, [cp[0] + au[0] * du, cp[1] + au[1] * du, cp[2] + dh], au, ah, 4.1);
    leaf += `<path d="${cl}" fill="${mix(M.doorS, INK, 0.6)}"/><path d="${X.path([[cp[0], cp[1], cp[2] - 8], [cp[0] + au[0] * 1.3, cp[1] + au[1] * 1.3, cp[2] + 1], [cp[0] - au[0] * 1.3, cp[1] - au[1] * 1.3, cp[2] + 1]])}" fill="${mix(M.doorS, INK, 0.6)}"/><path d="${cl}" fill="none" stroke="${mix(M.door, "#ffffff", 0.35)}" stroke-width="${f(clamp(sc * 0.5, 1, 3))}" opacity="0.7" transform="translate(${f(clamp(sc * 0.5, 1, 2.5))},${f(clamp(sc * 0.5, 1, 2.5))})"/>`;
    const rp = [...Lf.at(0.84, sd * 1.25), D.ringH]; leaf += `<path d="${circle3(X, rp, au, ah, 5.2)}" fill="${iron}" stroke="${ironL}" stroke-width="${f(clamp(sc * 0.4, 1, 2.6))}"/><path d="${circle3(X, [rp[0], rp[1], rp[2] - 3.4], au, ah, 5.4)}" fill="none" stroke="${INK}" stroke-width="${f(clamp(sc * 2.4, 3, 10))}"/><path d="${circle3(X, [rp[0], rp[1], rp[2] - 3.4], au, ah, 5.4)}" fill="none" stroke="${iron}" stroke-width="${f(clamp(sc * 1.5, 2, 6.5))}"/>`;
  } else {          // IN face: two lighter battens with nails, a thumb latch
    for (const [ha, hb] of [[14, 28], [166, 180]]) { leaf += board(X, quad(0.02, 0.98, ha, hb), mix(lc, "#ffffff", 0.08), { w: w * 0.8 }); let nl = ""; for (let i = 0; i < 7; i++) { const p = X.P(F(0.1 + i * 0.13, (ha + hb) / 2)); nl += `M${f(p[0])},${f(p[1])}l0.1,0`; } leaf += `<path d="${nl}" stroke="${ironL}" stroke-width="${f(clamp(sc * 1.4, 2, 6))}" stroke-linecap="round"/>`; }
    leaf += board(X, quad(0.78, 0.97, D.ringH - 1.2, D.ringH + 1.2), iron, { w: w * 0.8 }) + board(X, quad(0.8, 0.86, D.ringH + 1.2, D.ringH + 5), iron, { w: w * 0.7 }) + board(X, quad(0.82, 0.88, D.ringH - 5, D.ringH - 1.2), iron, { w: w * 0.7 });
  }
  leaf += `<path d="${X.path(quad(0, 1, lh0, lh1))}" fill="none" stroke="${INK}" stroke-width="${f(w)}" stroke-linejoin="round"/>`;
  const at = (u, h, s2) => X.S([...Lf.at(u, s2), h]);
  return { back, leaf, front: "", at: { ring: at(0.84, D.ringH, sOut * 1.6), latch: at(0.86, D.ringH, sIn * 1.6), edge: at(1, D.ringH, 0), edgeTop: at(1, D.h - 4, 0), hinge: at(0, D.ringH, 0), centre: at(0.5, 100, 0), free: at(1, 2, 0), holeOut: X.poly(Q(wx, D.y0, D.y1, 0, D.h)), holeIn: X.poly(Q(0, D.y0, D.y1, 0, D.h)), thresh: X.S([-4, 346, 2.5]), step: X.S([PL.STEP.x0 + 10, 346, PL.STEP.h]), faceIn } };
}
// ---------------------------------------------------------------- falling snow
const FL = { s: { r: [1.5, 2.5], v: [30, 55], n: 1 }, m: { r: [2.8, 4.4], v: [48, 90], n: 1 }, l: { r: [5.5, 10], v: [90, 175], n: 1 } };
export function snowfall(view, t = 0, o = {}) {
  const layer = o.layer ?? "far", wind = o.wind ?? 0.35, box = o.box ?? [0, 0, 1080, 1920], inside = !!o.inside, dens = o.dens ?? o.n ?? 1, [x0, y0, x1, y1] = box, Wd = x1 - x0, Hd = y1 - y0, bid = LD.uid("sf");
  const sets = layer === "far" ? [["s", 120], ["m", 40]] : [["m", 20], ["l", 10]], col = inside ? mix(E.glint, E.candle, 0.35) : "#f2f6ff";
  let s = `<clipPath id="${bid}"><rect x="${x0}" y="${y0}" width="${Wd}" height="${Hd}"/></clipPath><g clip-path="url(#${bid})">`, d1 = "", d2 = "", d3 = "";
  for (const [kind, cnt] of sets) { const Fk = FL[kind], N = Math.max(1, Math.round(cnt * dens * (inside ? 0.35 : 1) * (Wd * Hd) / (1080 * 1920) * (Wd * Hd < 1080 * 1920 * 0.6 ? 1.6 : 1)));
    for (let i = 0; i < N; i++) { const sd = i * 3 + (kind === "s" ? 0 : kind === "m" ? 400 : 800) + (layer === "far" ? 0 : 5000), r = lerp(Fk.r[0], Fk.r[1], hs(sd, 1)), v = lerp(Fk.v[0], Fk.v[1], hs(sd, 2)) * (inside ? 0.6 : 1), mg = r * 3 + 12, cyc = Hd + 2 * mg, vx = wind * (14 + 40 * hs(sd, 3)), px = hs(sd, 4) * (Wd + 2 * mg), ph = hs(sd, 5) * 6.28, am = (6 + 22 * hs(sd, 6)) * (kind === "s" ? 0.5 : 1);
      const yy = ((hs(sd, 7) * cyc + v * t) % cyc + cyc) % cyc - mg, xx = (((px + vx * t) % (Wd + 2 * mg)) + Wd + 2 * mg) % (Wd + 2 * mg) - mg + Math.sin(t * (0.7 + hs(sd, 8)) + ph) * am, X = x0 + xx, Y = y0 + yy;
      let a = 0.55 + 0.4 * hs(sd, 9); if (inside) a *= clamp(1 - ((yy / Hd) * 1.0), 0, 1) * 0.9;
      if (kind === "s") d1 += `<circle cx="${f(X)}" cy="${f(Y)}" r="${f(r)}" opacity="${f(a)}"/>`; else { d2 += `<circle cx="${f(X)}" cy="${f(Y)}" r="${f(r)}" opacity="${f(a * 0.5)}"/>`; d3 += `<circle cx="${f(X)}" cy="${f(Y)}" r="${f(r * 0.55)}" opacity="${f(Math.min(1, a + 0.2))}"/>`; } } }
  return s + `<g fill="${col}">${d1}${d2}${d3}</g></g>`;
}
export function gust(view, t = 0, o = {}) {
  const u = clamp(o.u ?? 1); if (u < 0.01) return ""; const X = ctx(view), from = o.from ?? [-8, 346], dir = o.dir ?? [1, 0], reach = o.reach ?? 240, wid = o.w ?? 90, N = Math.round((o.n ?? 60) * u), seed = o.seed ?? 1, nl = Math.hypot(dir[0], dir[1]), dx = dir[0] / nl, dy = dir[1] / nl; let s = "", sm = "";
  const FLR = 0.4;
  for (let i = 0; i < N; i++) { const sd = seed * 100 + i, sp = 160 + 140 * hs(sd, 1), life = reach / sp, ph = hs(sd, 2), tt = (((t / life + ph) % 1) + 1) % 1, dist = tt * reach, lat = (hs(sd, 3) - 0.5) * wid * (0.3 + dist / reach) + Math.sin(t * 3 + sd) * 4, hh = FLR + 3 + 10 * hs(sd, 4) * (1 - tt * 0.5) + 6 * Math.sin(tt * 3.1 + sd) * tt;
    const wx = from[0] + dx * dist - dy * lat, wy = from[1] + dy * dist + dx * lat, q = X.S([wx, wy, hh]); if (q.z < 20 || q.x < -20 || q.x > 1100) continue; const r = clamp(q.s * (0.8 + 1.4 * hs(sd, 5)), 1.2, 9), a = clamp(1 - tt * tt, 0, 1) * (0.5 + 0.4 * hs(sd, 6)) * u, tl = clamp(q.s * 9, 3, 40), tx = X.S([wx - dx * 5, wy - dy * 5, hh]);
    s += `<circle cx="${f(q.x)}" cy="${f(q.y)}" r="${f(r)}" opacity="${f(a)}"/><path d="M${f(q.x)},${f(q.y)}L${f(tx.x)},${f(tx.y)}" stroke="#f2f6ff" stroke-width="${f(r * 1.3)}" stroke-linecap="round" opacity="${f(a * 0.35)}"/>`; if (i % 5 === 0) sm += `<ellipse cx="${f(q.x)}" cy="${f(q.y + r)}" rx="${f(r * 5 + tl)}" ry="${f(r * 1.6)}" opacity="${f(a * 0.18)}"/>`; void tl; }
  return `<g fill="#eef3ff">${sm}${s}</g>`;
}
export function flake(path, u, o = {}) {
  const e = o.settle ? clamp(u) : clamp(u), pts = typeof path === "function" ? null : path; let p;
  const uu = o.settle ? 1 - (1 - ease2(e)) * (1 - ease2(e)) : e; function ease2(q) { return q; }
  if (pts) { const L = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); tot += l; L.push(tot); } let d = uu * tot, i = 0; while (i < L.length - 1 && L[i] < d) i++; const a = pts[i], b = pts[i + 1] ?? pts[i], l0 = i ? L[i - 1] : 0, v = (d - l0) / ((L[i] - l0) || 1); p = [lerp(a[0], b[0], clamp(v)), lerp(a[1], b[1], clamp(v))]; } else p = path(uu);
  const sway = o.settle && u > 0.97 ? 0 : Math.sin(u * 9 + (o.seed ?? 1)) * (o.sway ?? 5) * (1 - clamp((u - 0.8) / 0.2)), r = o.r ?? 9, rot = (u * 80 + (o.seed ?? 1) * 40) * (o.settle && u > 0.97 ? 0 : 1), x = p[0] + sway, y = p[1];
  let arms = ""; for (let i = 0; i < 6; i++) { const a = (rot + i * 60) * D2R, ex = Math.cos(a) * r, ey = Math.sin(a) * r, mx = Math.cos(a) * r * 0.55, my = Math.sin(a) * r * 0.55, nx = -Math.sin(a) * r * 0.22, ny = Math.cos(a) * r * 0.22; arms += `M${f(x)},${f(y)}L${f(x + ex)},${f(y + ey)}M${f(x + mx - nx)},${f(y + my - ny)}L${f(x + mx * 1.35)},${f(y + my * 1.35)}L${f(x + mx + nx)},${f(y + my + ny)}`; }
  return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 0.85)}" fill="#f2f6ff" opacity="0.45"/><path d="${arms}" stroke="#ffffff" stroke-width="${f(Math.max(1.3, r * 0.17))}" stroke-linecap="round" fill="none"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 0.26)}" fill="#ffffff"/>`;
}
