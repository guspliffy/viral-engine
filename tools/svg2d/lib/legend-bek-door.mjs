// The Black-Eyed Children: THE FRONT DOOR with chain and bolt, THE WINDOW, and EVERYTHING OUTSIDE (S2, 21 Dec 2026). All three are pure functions of (view, t, options); every colour is LB.M / LB.E.
// ============================== USAGE ==============================
//   import * as BD from "./legend-bek-door.mjs";   LB.resetIds() ONCE per svg document, LB.mood(...) first, then per frame (view = BW.view(name) or a BW.lerpView):
//   const out = BD.outside(view, t, { wind, faces, prints, printEnd, printN, heap, moon });
//   const dr  = BD.door(view, t, { open, chain, bolt, slam, shake, jam, kick });
//   const wn  = BD.win(view, t, { shake, fog, prints, frost });
//   t = seconds (snow, clouds, chain sway, knock pattern). Nothing else moves by itself.
// DRAW ORDER (one per view):
//   LB.defs(), then   out.far  ->  [outside people: stand on BW.SPOTS, feet at their h]  ->  out.porch  ->  [people who stand ON the porch / sill]  ->  out.near
//     ->  hall.back (S1: walls WITH the door and window holes cut, floor, furniture)  ->  out.heap  ->  dr.behind  ->  wn.glass  ->  wn.frame  ->  dr.leaf  ->  dr.front  ->  [people inside]
//   out.far = sky bands, moon + halo (stepped flat rings), 3 clouds, far pines, snow yard with blue drift shadows, tree shadows, yard footprints (x < -150), picket fence (x -620), 2 bare trees, FAR flakes.
//   out.porch = porch steps, deck (planks, snow patches, footprints on it), two carved posts, the rail with a gap for the steps, the doorstep (sill) with THE LINE at x = 0, MID flakes.
//   out.near = NEAR flakes (big, fast; none over a face box in o.faces). out.heap = snow blown in on the hall floor (draw after the floor).
// outside(view, t, o)  -> { far, porch, near, heap, at }
//   o.wind -1..1 (0)       drift of the flakes (+ = toward screen right); they always fall.
//   o.faces [[x0,y0,x1,y1] ...] (screen px, [])   near flakes are dropped inside these boxes (+ margin). Pass the head boxes of everybody the near layer would cross.
//   o.prints "one" | "two" | 0 (0)   "one" = ONE line of boot prints leading away from the doorstep (shot 14); "two" = a boy's line and a small line (shot 35). o.printEnd x cm (-620): prints only east of it
//                          (a walker at x leaves prints up to x + 25); o.printN max prints per line (99).
//   o.heap 0..1 (0)        snow blown in on the floor inside the sill (draws only in out.heap).
//   o.moon { az, el } (PLAN.YARD.moon 192 / 13), o.moonR px (F x .05).
//   at { stepLine { a, b } (px of x = 0, h 0, y 104 / 196), sill { a, b }, moon { x, y, r }, ground(x, y) -> { x, y, s, z } on the right ground height, pt([x, y, h]) }
// door(view, t, o)     -> { behind, leaf, front, at }       plan cm, leaf from BW.leaf (hinge south (0, 196), opens INWARD, free edge north, 92 x 205 x 4.5)
//   o.open deg (0)         BW.OPEN.chain 8.8 = ONE hand wide, chain tight; BW.OPEN.wide 100. Any value in between is fine (the leaf is BW.leaf).
//   o.taut 0..1 (0)        chain "on": 0 = sags 5 cm at rest, 1 = pulled straight (a pull / push beat). Links are bright gold #f2b63c with light edge, outline 4 px.
//   o.chain "on" (default) | "off" | u 0..1  "on" = clipped to the keeper: TIGHT at 8.8 deg, hangs in a curve when the leaf is closer, stretched if further. "off" = hanging from the leaf plate.
//                          u = the slide leaves the keeper at u 0 and the chain falls and swings (damped, ~1.4 s of motion per u 1, the tail follows the base); it rests hanging from u 1 on. Also used for 26 (by itself).
//                          Links (10) are drawn one by one, alternating face / edge on. The chain is fixed to the leaf (plate wrapped round the free edge at h 126) and hooks in a keeper on the north casing.
//   o.bolt 0..1 (0)        the slide bolt on the INNER face at h 158 (the tip goes 2.5 cm past the free edge into a staple on the casing).  o.slam s (none) seconds since the slam: 3-frame shudder of the leaf + snow dust off the casing.
//   o.shake 0..1 (0)       knocks (9): the leaf jumps up to 1.5 cm into the room, in a 5.5 Hz pattern.  o.jam 0..1 (0) packed snow in the gap at the floor (plan [3, 110]);  o.kick 0..1 (0) it breaks and sprays chunks (jam stays the start size).
//   behind = reveals (jamb returns x -12..0), casings (11 cm, head with drip cap and snow), keeper + staple;  leaf = the leaf (both faces and edges, 6 panels, grain, brass knob + keyhole plate, hinges, bolt, chain plate cap, snow on top edge);
//   front = chain, jam / kick chunks, slam dust.  Faces: the leaf shows the camera's side; chain + bolt are on the INNER face (the room side when shut), the chain plate wraps the free edge so the chain reads from both sides.
//   at (px { x, y, s, z }; s = px per cm): knob (INNER knob, where June's hand goes), knobOut, chainPlate, chainEnd (the free / keeper end after the motion), keeper, boltKnob, leafHands [h 100, h 124] (inner face, two push points at u .76),
//        freeEdge { top, bottom } (free edge, mid thickness, h 205 / 0), gap (centre of the gap leaf edge - north jamb at h 100), stepLine { a, b }, hinge { top, bottom }.
// win(view, t, o)      -> { glass, frame, at }               window in the front wall: y 24..78, h 85..185, 2 x 3 panes (21.7 x 28.9 cm), sash plane x = -4, casing 9 cm, sill shelf 8 cm
//   returns empty when the view's cut has "front" (DOOR-SIDE, DOOR-FACES, SIDE-WIDE: the front wall and the window are left out).
//   o.shake 0..1 (0)       the sash rattles (+- .5 cm, 11 Hz).   o.frost 0..1 (1) frost ferns in the pane corners.   o.fog { x, h, r, a }: breath patch on the glass, x = plan y cm, h cm, r cm, a 0..1 (shot 7).
//   o.prints { grow 0..1, n 1..6 (6) }  frost handprints on the OUTSIDE of the glass, under the bars (shot 10); they use cast/black-eyed.mjs handprint (affine-fitted to the pane, so they follow an oblique view).
//   glass = cold veil, reflections, snow lumps on the bars, corner frost, handprints, breath fog (draw after hall.back; people OUTSIDE are drawn before hall.back and show through);  frame = reveals, sash, muntins, casing, sill shelf, snow on the head casing.
//   at { glassPt(y, h) -> px, panes [6: index = col (0 = north) + 2 x row (0 = bottom)], sill { a, b }, open: the 4 corners of the opening in px }
// SURFACE DETAIL: pass the finished frame string through finish.mjs dressSet(svg, LB.M, { map: { door: "wood", doorPanel: "wood", post: "wood", porch: "wood", trim: "wood", fence: "wood" } }); this file only draws a little grain itself.
// SIZES: leaf 92 x 205; free edge at 8.8 deg = x 14.1, y 105.1; knob h 98 (u 86.5); bolt h 158; chain h 126; porch deck h -8, x -150..-14; sill x -14..0 h 0 (-8 riser); yard h -34; fence x -620 (85 cm); moon az 192 el 13.
// BYTES (raw, before dressSet / grain): outside 40-110 KB, door 5-17, window 15-110 (prints grow 1 = +45, frost +30); worst view of the 18 about 235 KB. dressSet on the door + trim adds ~150 KB (wood marks ignore `max`): pass only door / post keys if the frame is tight.
// PROOF: node tools/svg2d/lib/legend-bek-door-proof.mjs [out.jpg] (the sheet, stand-in hall); board storyboards/series/legend/black-eyed/proof/shared-door.mjs (22 s at 12 fps, every option in its range).
// Deterministic: hash seeds + t only; no Math.random, no clock.
import * as BW from "./legend-bek-world.mjs";
import * as LB from "./legend-bek-look.mjs";
import { handprint, frostHem } from "./folklore/cast/black-eyed.mjs";

const { M, E, hash, mix, wob, smoothPath, lightBlobs, paint, uid, W, H } = LB;
const PL = BW.PLAN, D = PL.DOOR, WN = PL.WINDOW, D2R = Math.PI / 180, WID = D.y1 - D.y0, LT = D.t;
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u)), lerp = (a, b, u) => a + (b - a) * u;
const r1 = (v) => Math.round(v * 10) / 10, f = (v) => r1(v);
const pd = (pts) => "M" + pts.map((p) => `${f(p[0])},${f(p[1])}`).join("L") + "Z";
const lw = (s, k = 1) => clamp(s * 0.2 * k, 1.1, 3.4);
// polygon clipped to the frame + 300 px (near shapes would otherwise run to 80 000 px and cost bytes)
function clipRect(pts) {
  const sides = [[0, 1, -300], [0, -1, W + 300], [1, 1, -300], [1, -1, H + 300]];
  for (const [ax, sg, lim] of sides) { const out = [], inn = (p) => (p[ax] - lim) * sg >= 0; pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length]; if (inn(a)) out.push(a); if (inn(a) !== inn(b)) { const u = (lim - a[ax]) / (b[ax] - a[ax]); out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]); } }); pts = out; if (!pts.length) return pts; }
  return pts;
}
const rig = (v) => { const c = BW.camera(v); return { v, c, C: v.C, P: (p) => c.project(p), Q: (pts) => clipRect(c.poly(pts, 14)), ok: (p) => c.depth(p) > 14 }; };
const pt = (R, p) => { const q = R.P(p); return { x: f(q.x), y: f(q.y), s: r1(q.s * 100) / 100, z: f(q.z) }; };
// a hand-cut polygon: wobbled straight edges (light on bytes), thin dark outline
function shp(pts, fill, o = {}) {
  if (!pts || pts.length < 3) return "";
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  const sz = Math.max(x1 - x0, y1 - y0), q = sz < 70 ? (v) => f(v) : (v) => Math.round(v); let d;
  if (o.amp === 0 || sz < 28) d = "M" + pts.map((p) => `${q(p[0])},${q(p[1])}`).join("L") + "Z"; else d = "M" + wob(pts, o.seed ?? 1, o.amp ?? 0.8, Math.max(o.per ?? 60, sz / 5)).map((p) => `${q(p.x)},${q(p.y)}`).join("L") + "Z";
  return `<path d="${d}" fill="${fill}"${o.op != null ? ` opacity="${o.op}"` : ""}${o.ink === 0 ? "" : ` stroke="${o.line ?? E.ink}" stroke-width="${f(o.w ?? 1.5)}" stroke-linejoin="round"`}/>`;
}
const on = (pts) => { if (pts.length < 3) return false; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } return x1 > -80 && x0 < W + 80 && y1 > -80 && y0 < H + 80; };
const weights = () => { const w = LB.weights(); return { lit: w[0] + w[1], dark: w[3] }; };
const inTint = (hex, a = 0.12) => mix(hex, E.lamp, a * (1 - weights().dark * 0.7));
const outTint = (hex, a = 0.14) => mix(hex, E.snowGlow, a);
// a box in plan cm: draws only the faces that look at the camera (convex, so no overlap). b = [x0, x1, y0, y1, h0, h1]; cols { px nx py ny pz }
function box(R, b, cols, o = {}) {
  const [x0, x1, y0, y1, h0, h1] = b, C = R.C, F = [["px", [1, 0, 0], [[x1, y0, h0], [x1, y1, h0], [x1, y1, h1], [x1, y0, h1]]], ["nx", [-1, 0, 0], [[x0, y0, h0], [x0, y1, h0], [x0, y1, h1], [x0, y0, h1]]],
    ["py", [0, 1, 0], [[x0, y1, h0], [x1, y1, h0], [x1, y1, h1], [x0, y1, h1]]], ["ny", [0, -1, 0], [[x0, y0, h0], [x1, y0, h0], [x1, y0, h1], [x0, y0, h1]]], ["pz", [0, 0, 1], [[x0, y0, h1], [x1, y0, h1], [x1, y1, h1], [x0, y1, h1]]]];
  const s = R.P([(x0 + x1) / 2, (y0 + y1) / 2, (h0 + h1) / 2]).s, w = o.w ?? lw(s, 0.8); let out = "";
  F.forEach(([k, nm, pts], i) => { const c0 = pts[0]; if ((C[0] - c0[0]) * nm[0] + (C[1] - c0[1]) * nm[1] + (C[2] - c0[2]) * nm[2] <= 0) return; const col = cols[k] ?? cols.def; if (!col) return; out += shp(R.Q(pts), col, { amp: o.amp ?? 0.35, seed: (o.seed ?? 1) + i, w }); });
  return out;
}
// a flat dome of snow on a ground plan: shadow ellipse (east), body, lit cap. pts in plan cm
const ell = (cx, cy, rx, ry, h, k = 12, ph = 0, sd = 0) => Array.from({ length: k }, (_, i) => { const a = (i + ph) / k * 2 * Math.PI, j = 1 + (hash(sd * 7 + i * 3.1) - 0.5) * 0.3; return [cx + Math.cos(a) * rx * j, cy + Math.sin(a) * ry * j, h]; });
function mound(R, cx, cy, rx, ry, g, hh, seed, o = {}) {
  const sh = R.Q(ell(cx + rx * 0.28, cy, rx * 1.05, ry, g + 0.2, 14, 0, seed)), bd = R.Q(ell(cx - rx * 0.05, cy, rx * 0.92, ry * 0.9, g + hh * 0.55, 14, 0.3, seed + 1)), cp = R.Q(ell(cx - rx * 0.16, cy, rx * 0.6, ry * 0.58, g + hh, 10, 0.2, seed + 2));
  return (on(sh) ? shp(sh, o.shade ?? mix(M.snow, M.snowS, 0.6), { ink: 0, amp: 0.8, seed }) : "") + (on(bd) ? shp(bd, o.body ?? M.snow, { ink: 0, amp: 0.8, seed: seed + 1 }) : "") + (on(cp) ? shp(cp, o.cap ?? mix(M.snow, E.glint, 0.35), { ink: 0, amp: 0.6, seed: seed + 2 }) : "");
}
const gh = (x) => (x > -14 ? 0 : x > -150 ? -8 : x > -176 ? -21 : PL.YARD.h);

// ============================================================ FALLING SNOW: 3 depth layers, ~70 flakes, always moving
function flakes(layer, t, o) {
  const N = [60, 44, 22][layer], spd = [60, 120, 215][layer], rad = [3.2, 6, 10][layer], wx = [30, 70, 150][layer], op = [0.7, 0.85, 0.96][layer], Hh = H + 300, Ww = W + 240, wind = o.wind ?? 0;
  const faces = layer >= 1 ? o.faces ?? [] : [];   let s = "";   // MID and NEAR flakes skip the head boxes let s = "";
  for (let i = 0; i < N; i++) {
    const sd = layer * 1000 + i * 7.13, hx = hash(sd), hy = hash(sd + 1), hr = hash(sd + 2), hp = hash(sd + 3), sway = Math.sin(t * (0.9 + hp) + hp * 20) * [6, 14, 28][layer];
    const y = ((((hy * Hh + spd * (0.8 + 0.5 * hr) * t) % Hh) + Hh) % Hh) - 150, x = ((((hx * Ww + (wind * wx + [4, 8, 14][layer]) * t + sway) % Ww) + Ww) % Ww) - 120, r = rad * (0.75 + 0.55 * hr);
    if (faces.some((b) => x > b[0] - r - 10 && x < b[2] + r + 10 && y > b[1] - r - 10 && y < b[3] + r + 10)) continue;
    if (layer < 2) s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${E.breath}" opacity="${op}"/>`;
    else { const rot = hp * 60 + t * 25, pts = Array.from({ length: 12 }, (_, k) => { const a = (rot + k * 30) * D2R, q = k % 2 ? 0.5 : 1; return `${f(x + Math.cos(a) * r * q)},${f(y + Math.sin(a) * r * q)}`; }); s += `<path d="M${pts.join("L")}Z" fill="${E.breath}" opacity="${op}"/>`; }
  }
  return s;
}

// ============================================================ the sky, the yard, the fence, the trees
function skyFar(R, t, o) {
  const v = R.v, c = R.c, F = v.F, yOf = (e) => v.cy - F * Math.tan(clamp(e - v.pitch, -84, 84) * D2R), hy = yOf(0), sc = F / 1500, ED = [50, 30, 16, 7], BC = [M.sky0, mix(M.sky0, M.sky1, 0.5), M.sky1, mix(M.sky1, M.sky2, 0.6), M.sky2];
  const wave = (y, sd) => { const a = []; for (let x = -40; x <= W + 60; x += 70) a.push([x, y + (hash(sd + x * 0.1) - 0.5) * 12]); return a; };
  let s = `<rect x="-20" y="-20" width="${W + 40}" height="${H + 40}" fill="${BC[0]}"/>`;
  ED.forEach((e, i) => { const top = wave(yOf(e), i * 31); if (yOf(e) > H + 40) return; const p = top.concat([[W + 60, H + 40], [-40, H + 40]]); s += `<path d="${smoothPath(p.map((q) => ({ x: q[0], y: q[1] })), true, 0.15)}" fill="${BC[i + 1]}"/>`; });
  // far pines on the horizon
  if (hy > -60 && hy < H + 200) { const pts = [[-40, hy + 14]]; for (let x = -40; x < W + 60; x += 24 * sc + 8) { const hh = (22 + 56 * hash(x * 0.37)) * sc; pts.push([x, hy + 8], [x + 10 * sc, hy + 8 - hh], [x + 20 * sc, hy + 8]); } pts.push([W + 60, hy + 14]); s += `<path d="${pd(pts)}" fill="${M.tree}"/>`; }
  // moon + halo (stepped flat rings, hand-cut)
  const mo = o.moon ?? PL.YARD.moon, az = mo.az * D2R, el = mo.el * D2R, C = R.C, mp = [C[0] + 6000 * Math.cos(az) * Math.cos(el), C[1] + 6000 * Math.sin(az) * Math.cos(el), C[2] + 6000 * Math.sin(el)];
  const q = c.depth(mp) > 14 ? R.P(mp) : null, mr = o.moonR ?? F * 0.05, moon = q ? { x: f(q.x), y: f(q.y), r: f(mr) } : null;
  if (moon && moon.x > -mr * 4 && moon.x < W + mr * 4 && moon.y > -mr * 4 && moon.y < H + mr * 4) {
    s += lightBlobs(moon.x, moon.y, [mr * 3.2, mr * 2.2, mr * 1.5], E.moon, [0.04, 0.06, 0.1], 7);
    s += shp(Array.from({ length: 18 }, (_, i) => [moon.x + Math.cos(i / 18 * 6.283) * mr, moon.y + Math.sin(i / 18 * 6.283) * mr]), E.moon, { amp: mr * 0.03, per: mr, w: 2, seed: 4 });
    for (let i = 0; i < 6; i++) { const a = hash(i * 3 + 90) * 6.283, d = mr * 0.62 * hash(i * 3 + 91), rr = mr * (0.1 + 0.14 * hash(i * 3 + 92)); s += `<circle cx="${f(moon.x + Math.cos(a) * d)}" cy="${f(moon.y + Math.sin(a) * d)}" r="${f(rr)}" fill="${mix(E.moon, M.sky2, 0.2)}" opacity=".55"/>`; }
  }
  // three hand-cut clouds with a curl, drifting slowly
  [[168, 15, 12], [189, 9.5, 9], [178, 28, 10]].forEach(([a0, e0, wd], i) => {
    const cp = [C[0] + 6000 * Math.cos((a0 + t * 0.35) * D2R) * Math.cos(e0 * D2R), C[1] + 6000 * Math.sin((a0 + t * 0.35) * D2R) * Math.cos(e0 * D2R), C[2] + 6000 * Math.sin(e0 * D2R)];
    if (c.depth(cp) < 14) return; const p = R.P(cp), w = F * Math.tan(wd * D2R) / 2, h = w * 0.2; if (p.x < -w * 2 || p.x > W + w * 2 || p.y < -200 || p.y > H + 100) return;
    const top = [[-1, 0.1]], bump = 5; for (let k = 0; k <= bump; k++) top.push([-0.85 + 1.7 * k / bump, -0.55 - 0.45 * Math.sin(k / bump * Math.PI) * (0.7 + 0.5 * hash(i * 9 + k))]);
    const pts = top.concat([[1, 0.15], [0.7, 0.55], [0.1, 0.6], [-0.6, 0.5]]).map(([x, y]) => [p.x + x * w, p.y + y * h * 2]);
    s += `<path d="${smoothPath(pts, true, 0.5)}" fill="${mix(M.sky2, E.snowGlow, 0.22)}" stroke="${mix(M.sky2, E.ink, 0.45)}" stroke-width="1.6"/>`;
    s += `<path d="M${f(p.x - w * 1.0)},${f(p.y + h * 0.1)} q${f(-w * 0.18)},${f(-h * 0.5)} ${f(-w * 0.04)},${f(-h * 0.9)} q${f(w * 0.12)},${f(h * 0.2)} ${f(-w * 0.02)},${f(h * 0.6)}" fill="none" stroke="${mix(M.sky2, E.ink, 0.45)}" stroke-width="2"/>`;
  });
  return { svg: s, moon, hy };
}
function yardFar(R, hy, o) {
  const Q = R.Q, G = PL.YARD.h; let s = shp(Q([[-9000, -9000, G], [-9000, 9000, G], [-14, 9000, G], [-14, -9000, G]]), M.snow, { ink: 0, amp: 0 });
  const hz = Math.max(hy, -50); s += `<path d="M-40,${f(hz + 6)}H${W + 60}V${f(hz + 44 * R.v.F / 1500)}H-40Z" fill="${mix(M.snow, M.sky2, 0.5)}" opacity=".7"/>`;
  for (let i = 0; i < 24; i++) { const cx = -180 - 1100 * hash(i * 3 + 1), cy = -300 + 800 * hash(i * 3 + 2), rx = 50 + 110 * hash(i * 3 + 3), ry = 28 + 60 * hash(i * 7 + 5), hh = 6 + 14 * hash(i); s += mound(R, cx, cy, rx, ry, G, hh, i * 11); }
  // wind ripples and glints on the snow: short crescents in plan, blue on the lee side, a bright edge
  { const rp = [], gl = []; for (let i = 0; i < 170; i++) { const cx = -40 - 1500 * hash(i * 5 + 1) ** 1.4, cy = -500 + 1100 * hash(i * 5 + 2), L = 14 + 36 * hash(i * 5 + 3), g = gh(cx) + 0.2; if (cx > -150 && cx < -14 || (cx > -14)) continue; const a = R.P([cx, cy - L / 2, g]), b = R.P([cx + 4, cy, g]), c2 = R.P([cx, cy + L / 2, g]); if (a.z < 30 || a.x < -50 || a.x > W + 50 || a.y > H + 50 || c2.x - a.x > 400) continue; rp.push(`M${f(a.x)},${f(a.y)}Q${f(b.x)},${f(b.y)} ${f(c2.x)},${f(c2.y)}`); if (i % 3 === 0) gl.push(`M${f(a.x)},${f(a.y - 2)}Q${f(b.x)},${f(b.y - 2)} ${f(c2.x)},${f(c2.y - 2)}`); }
    s += `<path d="${rp.join("")}" fill="none" stroke="${M.snowS}" stroke-width="2" stroke-linecap="round" opacity=".55"/><path d="${gl.join("")}" fill="none" stroke="${E.glint}" stroke-width="1.5" stroke-linecap="round" opacity=".7"/>`; }
  // long moon shadows of the trees, thrown east toward the house
  for (const [tx, ty] of TREES) { const a = R.Q([[tx, ty - 6, G + 0.3], [tx + 330, ty - 14, G + 0.3], [tx + 330, ty + 14, G + 0.3], [tx, ty + 6, G + 0.3]]); if (on(a)) s += shp(a, M.snowS, { ink: 0, amp: 3, per: 50, op: 0.8, seed: tx }); }
  return s;
}
const TREES = [[-470, 60, 330], [-560, 250, 290]];
function fence(R) {
  const G = PL.YARD.h, X = PL.YARD.fenceX, TOP = G + PL.YARD.fenceH, Q = R.Q; let s = "";
  for (const [h0, h1] of [[G + 18, G + 26], [G + 52, G + 60]]) s += shp(Q([[X, -1000, h0], [X, 1300, h0], [X, 1300, h1], [X, -1000, h1]]), M.fence, { amp: 0.4, w: 1.2 });
  for (let i = 0, y = -1000; y < 1300; i++, y += 18) {
    const a = R.P([X, y, G]), b = R.P([X, y, TOP]); if (a.x < -30 || a.x > W + 30 || a.z < 40) continue; const wpx = 8 * a.s; if (wpx < 1.5) continue;
    const tip = R.P([X, y + 4, TOP + 8]), l = R.P([X, y - 0, G]), r2 = R.P([X, y + 8, G]), tl = R.P([X, y, TOP]), tr = R.P([X, y + 8, TOP]);
    s += shp([[l.x, l.y], [r2.x, r2.y], [tr.x, tr.y], [tip.x, tip.y], [tl.x, tl.y]], i % 4 === 0 ? mix(M.fence, M.post, 0.18) : M.fence, { amp: 0.3, w: 1.1 });
    if (wpx > 3.5) s += `<path d="M${f(tl.x)},${f(tl.y - 1)}Q${f(tip.x)},${f(tip.y - 5 * a.s)} ${f(tr.x)},${f(tr.y - 1)}Z" fill="${E.breath}" opacity=".9"/>`;
  }
  return s;
}
function trees(R, t) {
  let s = "";
  TREES.forEach(([x, y, hh], ti) => {
    const b = R.P([x, y, PL.YARD.h]); if (b.z < 80 || b.x < -300 || b.x > W + 300) return; const K = b.s, sway = Math.sin(t * 0.8 + ti) * 0.012;
    const seg = (x0, y0, ang, len, w, d, sd) => {
      const a = ang + sway * (4 - d), x1 = x0 + Math.cos(a) * len, y1 = y0 + Math.sin(a) * len;
      s += `<path d="M${f(x0)},${f(y0)}L${f(x1)},${f(y1)}" stroke="${M.tree}" stroke-width="${f(Math.max(1.1, w))}" stroke-linecap="round"/>`;
      if (d >= 3 && w > 2.5) s += `<path d="M${f(x0 + w * 0.2)},${f(y0 - w * 0.2)}L${f(x1 + w * 0.2)},${f(y1 - w * 0.2)}" stroke="${mix(M.tree, E.moon, 0.28)}" stroke-width="${f(w * 0.22)}" stroke-linecap="round" opacity=".7"/>`;
      if (d >= 1 && len > 8 && Math.abs(Math.sin(a)) < 0.5) { const ux = Math.cos(a) * len * 0.3, uy = Math.sin(a) * len * 0.3, mx = (x0 + x1) / 2, my = (y0 + y1) / 2 - Math.max(1, w * 0.5); s += `<path d="M${f(mx - ux)},${f(my - uy)}L${f(mx + ux)},${f(my + uy)}" stroke="${E.breath}" stroke-width="${f(Math.max(1.4, w * 0.45))}" stroke-linecap="round" opacity=".9"/>`; }
      if (d <= 0) return; const k = d > 2 ? 2 : 3;
      for (let i = 0; i < k; i++) { const sp = (i - (k - 1) / 2) * (0.5 + 0.2 * hash(sd + i)) + (hash(sd * 3 + i) - 0.5) * 0.35; seg(x1, y1, ang + sp, len * (0.66 + 0.14 * hash(sd + i * 7)), w * 0.62, d - 1, sd * 2.1 + i * 3.3); }
    };
    seg(b.x, b.y, -Math.PI / 2 + (ti ? 0.05 : -0.04), hh * K * 0.4, Math.max(4, 14 * K / 2), 4, ti * 17 + 3);
    // two side limbs from low on the trunk
    seg(b.x, b.y - hh * K * 0.25, -Math.PI / 2 - 0.9, hh * K * 0.26, Math.max(3, 8 * K / 2), 3, ti * 9 + 5); seg(b.x, b.y - hh * K * 0.3, -Math.PI / 2 + 0.85, hh * K * 0.24, Math.max(3, 7 * K / 2), 3, ti * 9 + 8);
  });
  return s;
}

// ============================================================ footprints
function printsOf(R, kind, o) {
  if (!kind) return { yard: "", deck: "" };
  const PATH = [[-24, 126], [-70, 136], [-130, 150], [-190, 168], [-300, 185], [-450, 200], [-620, 214]], END = o.printEnd ?? -620, NMAX = o.printN ?? 99;
  const along = (off, stride, scale, start) => {
    const out = []; let d = start; const segs = PATH.slice(1).map((p, i) => { const a = PATH[i], l = Math.hypot(p[0] - a[0], p[1] - a[1]); return { a, p, l, dx: (p[0] - a[0]) / l, dy: (p[1] - a[1]) / l }; });
    let acc = 0, k = 0; for (const sg of segs) { while (d - acc <= sg.l) { const u = d - acc, x = sg.a[0] + sg.dx * u, y = sg.a[1] + sg.dy * u, side = k % 2 ? 1 : -1; out.push({ x: x - sg.dy * side * 6.5 * scale, y: y + sg.dx * side * 6.5 * scale + off, ang: Math.atan2(sg.dy, sg.dx), scale }); d += stride; k++; } acc += sg.l; }
    return out;
  };
  const lines = kind === "two" ? [along(-20, 52, 1, 8), along(22, 36, 0.55, 20)] : [along(0, 55, 1, 8)];
  const yard = [], deck = [];
  lines.forEach((ln) => ln.filter((p) => p.x > END).slice(0, NMAX).forEach((p) => (p.x < -150 ? yard : deck).push(p)));
  const draw = (list) => list.map((p, i) => {
    const g = gh(p.x) + 0.4, c = Math.cos(p.ang), sn = Math.sin(p.ang), K = p.scale, tf = (pp, dx = 0) => [p.x + (pp[0] * K + dx) * c - pp[1] * K * sn, p.y + (pp[0] * K + dx) * sn + pp[1] * K * c, g];
    const sole = [[-4, -4.8], [4, -5], [10, -3.6], [12.5, 0], [10, 3.6], [4, 5], [-4, 4.8], [-5, 0]], heel = [[-12, -3.6], [-7, -3.8], [-7, 3.8], [-12, 3.6]];
    return [sole, heel].map((sh, j) => { const a = R.Q(sh.map((q) => tf(q))); if (!on(a)) return ""; const b = R.Q(sh.map((q) => tf([q[0] * 0.8, q[1] * 0.8], 1.3))); return shp(a, M.snowS, { ink: 0, amp: 0.4, seed: i * 2 + j }) + shp(b, M.snow, { ink: 0, amp: 0.3, seed: i + j, op: 0.9 }); }).join("");
  }).join("");
  return { yard: draw(yard), deck: draw(deck) };
}

// ============================================================ OUTSIDE
export function outside(view, t = 0, o = {}) {
  const R = rig(view), Q = R.Q, P = R.P, G = PL.YARD.h, sky = skyFar(R, t, o), pr = printsOf(R, o.prints, o);
  const far = sky.svg + yardFar(R, sky.hy, o) + pr.yard + fence(R) + trees(R, t) + flakes(0, t, o);
  // ---- porch
  let por = "";
  por += box(R, [-176, -150, 96, 204, G, -21], { pz: mix(M.porch, M.post, 0.12), py: M.porchT, ny: M.porchT, px: M.porchT }, { seed: 3 });
  const DX0 = PL.PORCH.x0, DX1 = PL.PORCH.x1, DY0 = PL.PORCH.y0, DY1 = PL.PORCH.y1;
  for (let i = 0, y = DY0; y < DY1; i++, y += 14) { const q = Q([[DX0, y, -8], [DX1, y, -8], [DX1, y + 14, -8], [DX0, y + 14, -8]]); if (!on(q)) continue; const sh = hash(i * 5 + 2); por += shp(q, mix(M.porch, sh > 0.5 ? M.post : M.porchT, 0.18 * sh), { amp: 0.3, w: 1.1, line: M.porchL, seed: i }); }
  for (let i = 0; i < 12; i++) { const cx = DX0 + 14 + (DX1 - DX0 - 28) * hash(i * 3 + 40) ** 1.6, cy = DY0 + 20 + (DY1 - DY0 - 40) * hash(i * 3 + 41); por += mound(R, cx, cy, 10 + 26 * hash(i + 60), 8 + 14 * hash(i + 61), -8, 1 + 2 * hash(i + 62), i * 13); }
  for (let i = 0; i < 5; i++) por += mound(R, -26 + 8 * hash(i + 80), 108 + 20 * i + 6 * hash(i + 81), 7 + 9 * hash(i + 82), 6 + 6 * hash(i + 83), -8, 1.6, i * 7 + 200);
  por += pr.deck;
  // rail with the gap for the steps, newels, balusters
  const RX = -146, seg = [[22, 96], [204, 284]];
  for (const [a, b] of seg) { por += box(R, [RX - 2.5, RX + 2.5, a, b, 4, 9], { px: M.post, nx: M.porch, py: M.porchT, ny: M.porchT, pz: mix(M.post, E.moon, 0.2) }, { w: 1.2 }); }
  for (const [a, b] of seg) for (let y = a + 5; y < b - 2; y += 11) por += box(R, [RX - 1.6, RX + 1.6, y - 1.6, y + 1.6, -8, 78], { px: M.post, nx: M.porchT, py: M.porchT, ny: M.porchT }, { amp: 0.2, w: 0.9 });
  for (const [a, b] of seg) { por += box(R, [RX - 3, RX + 3, a, b, 78, 84], { px: M.post, nx: M.porch, py: M.porchT, ny: M.porchT, pz: mix(M.post, E.moon, 0.2) }, { w: 1.3 }); por += box(R, [RX - 2.6, RX + 2.6, a - 0.5, b + 0.5, 84, 86.6], { def: M.snow, pz: E.glint }, { amp: 0.8, w: 0.8, line: M.snowS }); }
  for (const y of [96, 204]) por += box(R, [RX - 3.6, RX + 3.6, y - 3.6, y + 3.6, -8, 92], { px: M.post, nx: M.porch, py: M.porchT, ny: M.porchT, pz: M.post }, { w: 1.4 }) + box(R, [RX - 4.4, RX + 4.4, y - 4.4, y + 4.4, 92, 95], { def: M.snow }, { amp: 0.6, w: 0.8, line: M.snowS });
  // the two carved posts (turned, billboarded so they read from every side)
  const rv = [-Math.sin(R.v.yaw * D2R), Math.cos(R.v.yaw * D2R)];
  const prof = [[-8, 6.6], [2, 6.6], [3, 4.3], [28, 3.7], [34, 5.3], [40, 3.7], [100, 3.7], [104, 5.6], [112, 3.5], [150, 3.5], [154, 4.7], [216, 4.7], [218, 6.4], [226, 6.4], [229, 3.2], [234, 2]];
  for (const [px, py] of PL.PORCH.posts) {
    const L = prof.map(([h, w]) => R.P([px - rv[0] * w, py - rv[1] * w, h])), Rr = prof.slice().reverse().map(([h, w]) => R.P([px + rv[0] * w, py + rv[1] * w, h]));
    if (L[0].z < 60) continue; const pts = L.concat(Rr).map((q) => [q.x, q.y]), s0 = L[0].s;
    if (!on(pts)) continue;
    por += paint(pts, { id: uid("po"), fill: M.post, shade: M.porch, side: 1, off: 2.6 * s0 / 3, rim: mix(M.post, E.moon, 0.45), rimW: 1.1 * s0 / 3, cols: [M.porchT, mix(M.post, E.moon, 0.3)], np: 5, pa: 0.25, seed: px + py, ink: lw(s0, 0.9), ten: 0.08, extra: [[34, 40], [104, 112], [154, 218]].map(([a, b]) => { const u = R.P([px, py, a]), w = R.P([px, py, b]); return `<path d="M${f(u.x - 30 * s0 / 3)},${f(u.y)}H${f(u.x + 30 * s0 / 3)}M${f(w.x - 30 * s0 / 3)},${f(w.y)}H${f(w.x + 30 * s0 / 3)}" stroke="${M.porchL}" stroke-width="1.2" opacity=".7"/>`; }).join("") });
    for (const [h0, hw] of [[60, 1.7], [128, 1.5], [180, 1.9]]) { const a = R.P([px, py, h0 - 8]), b = R.P([px, py, h0]), c = R.P([px, py, h0 + 8]), w = hw * 1.5 * a.s; por += shp([[a.x, a.y], [b.x + w, b.y], [c.x, c.y], [b.x - w, b.y]], M.porchT, { amp: 0.3, w: 1.2, line: M.porchL }); }
    // carved bracket at the post head: two quarter scrolls (34 cm long in all), porch wood, 4 px outline
    { const bp = (u, h) => { const q = R.P([px + rv[0] * u, py + rv[1] * u, h]); return `${f(q.x)},${f(q.y)}`; };
      for (const sg of [-1, 1]) por += `<path d="M${bp(sg * 2.6, 236)}L${bp(sg * 16, 236)}Q${bp(sg * 18.6, 235.6)} ${bp(sg * 17.4, 232.2)}Q${bp(sg * 16, 230.6)} ${bp(sg * 14.4, 231.8)}Q${bp(sg * 15.6, 233.2)} ${bp(sg * 14.2, 233.4)}Q${bp(sg * 3.8, 233)} ${bp(sg * 3.6, 219)}L${bp(sg * 2.6, 219)}Z" fill="${M.post}" stroke="${E.ink}" stroke-width="4" stroke-linejoin="round"/><path d="M${bp(sg * 4.4, 235)}L${bp(sg * 14, 235)}" stroke="${M.porchL}" stroke-width="2" stroke-linecap="round" opacity=".7"/>`; }
    const top = R.P([px, py, 234]), tw = 7 * top.s; por += `<path d="M${f(top.x - tw)},${f(top.y + 2)}q${f(tw * 0.3)},${f(-tw * 0.9)} ${f(tw)},${f(-tw * 0.7)}q${f(tw * 0.7)},${f(-0.2 * tw)} ${f(tw)},${f(0.7 * tw)}z" fill="${E.breath}" stroke="${M.snowS}" stroke-width="1"/>`;
  }
  // the doorstep: sill top, snow drift, THE LINE at x = 0
  por += box(R, [-14, 0, D.y0, D.y1, -8, 0], { pz: M.floor, px: M.floorT, nx: M.porchT, py: M.floorT, ny: M.floorT }, { w: 1.6, amp: 0.3 });
  for (let i = 0, y = D.y0; y < D.y1; i++, y += 12) { const q = Q([[-14, y, 0.05], [0, y, 0.05]].concat([[0, y + 12, 0.05], [-14, y + 12, 0.05]])); if (on(q)) por += shp(q, mix(M.floor, M.floorT, 0.3 * hash(i + 5)), { ink: 0, amp: 0.3, seed: i, op: 0.8 }); if (on(q)) por += `<path d="${pd(q).replace(/Z$/, "")}" fill="none" stroke="${M.floorSeam}" stroke-width="1"/>`; }
  for (let i = 0; i < 4; i++) por += mound(R, -10 + 2 * i, D.y0 + 14 + 22 * i + 5 * hash(i + 90), 4 + 3 * hash(i + 91), 6 + 4 * hash(i + 92), 0, 0.9, i * 5 + 300);
  por += shp(Q([[-2.8, D.y0, 0.2], [0, D.y0, 0.2], [0, D.y1, 0.2], [-2.8, D.y1, 0.2]]), mix(M.brass, E.glint, 0.25), { amp: 0.25, w: 1.4, seed: 8 });
  { const a = R.P([-1.4, D.y0, 0.3]), b = R.P([-1.4, D.y1, 0.3]); if (a.z > 20 && b.z > 20) por += `<path d="M${f(a.x)},${f(a.y)}L${f(b.x)},${f(b.y)}" stroke="${E.glint}" stroke-width="${f(clamp(a.s * 0.5, 1, 2.2))}" stroke-linecap="round"/>`; }
  por += flakes(1, t, o);
  const near = flakes(2, t, o);
  // ---- snow blown in on the hall floor
  let heap = "";
  if ((o.heap ?? 0) > 0.01) {
    const hp = o.heap, list = []; const K = 6 + Math.round(14 * hp);
    for (let i = 0; i < K; i++) { const u = (i + hash(i + 400)) / K, cy = D.y0 + 10 + (WID - 20) * u, ext = 6 + 70 * hp * (0.4 + 0.6 * hash(i + 410)); list.push([clamp(ext * (0.35 + 0.65 * hash(i + 420)), 2, 140) , cy, 5 + 16 * hp * hash(i + 430), 4 + 8 * hash(i + 440), 1 + 3.2 * hp, i]); }
    list.sort((a, b) => R.c.depth([b[0], b[1], 0]) - R.c.depth([a[0], a[1], 0]));
    for (const [cx, cy, rx, ry, hh, i] of list) heap += mound(R, cx, cy, rx, ry, 0, hh, i * 3 + 500, { shade: mix(M.snowIn, M.snowS, 0.5), body: M.snowIn });
    for (let i = 0; i < Math.round(10 * hp); i++) heap += mound(R, 20 + 100 * hash(i + 450) * hp, D.y0 + 6 + (WID - 12) * hash(i + 451), 2 + 3 * hash(i + 452), 1.5 + 2 * hash(i + 453), 0, 0.5, i + 600, { body: M.snowIn });
  }
  const at = { stepLine: { a: pt(R, [0, D.y0, 0]), b: pt(R, [0, D.y1, 0]) }, sill: { a: pt(R, [-14, D.y0, 0]), b: pt(R, [-14, D.y1, 0]) }, moon: sky.moon, ground: (x, y) => pt(R, [x, y, gh(x)]), pt: (p) => pt(R, p) };
  return { far, porch: por, near, heap, at };
}

// ============================================================ DOOR
const PANELS = (() => { const a = []; for (const [h0, h1] of [[12, 80], [90, 128], [138, 193]]) for (const [u0, u1] of [[11.5, 43], [49, 80.5]]) a.push([u0, u1, h0, h1]); return a; })();
const KEEP = [3.4, 101.2, 126], KEEPB = [2.2, 5.0, 100.0, 103.2];
const gfn = (tau) => (tau <= 0 ? 0 : 1 - Math.exp(-2.4 * tau) * (Math.cos(6 * tau) + 0.4 * Math.sin(6 * tau)));
function chainNodes(Lf, jump, o, t) {
  const N = 10, e = (WID + 0.9) / WID, at = (L) => { const a = L.at(e, 2.25 + jump); return [a[0], a[1], 126]; }, A8 = at(BW.leaf(BW.OPEN.chain)), A = at(Lf), L0 = Math.hypot(A8[0] - KEEP[0], A8[1] - KEEP[1]);
  const mode = o.chain ?? "on", D0 = Math.hypot(KEEP[0] - A[0], KEEP[1] - A[1]), sh = mode !== "on" && D0 > L0 ? L0 / D0 : 1;   // a LOOSE chain keeps its own length however wide the leaf stands (it used to stretch to the keeper: a metre of chain at 100 deg)
  const dx = (KEEP[0] - A[0]) * sh, dy = (KEEP[1] - A[1]) * sh, dist = D0 * sh, d = dist > 0.3 ? [dx / dist, dy / dist] : [-1, 0];
  let nodes = []; const taut = clamp(o.taut ?? 0, 0, 1), sag = Math.max(dist >= L0 ? 0 : 0.5 * L0 * Math.sqrt(1 - (dist / L0) ** 2), 5 * (1 - taut));   // at rest it sags 5 cm; o.taut 1 = pulled straight
  for (let k = 0; k <= N; k++) { const u = k / N; nodes.push([A[0] + dx * u, A[1] + dy * u, 126 - 4 * sag * u * (1 - u)]); }
  if (mode === "on") return { nodes, A, free: false };
  const ang = [], len = []; for (let k = 0; k < N; k++) { const a = nodes[k], b = nodes[k + 1], hx = (b[0] - a[0]) * d[0] + (b[1] - a[1]) * d[1]; len.push(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])); ang.push(Math.atan2(a[2] - b[2], hx)); }
  const tau = mode === "off" ? 9 : clamp(mode, 0, 1) * 1.4, out = [A.slice()];
  for (let k = 0; k < N; k++) { const w = mode === "off" ? 1 : gfn(tau - 0.02 * k), sway = mode === "off" || tau > 1.2 ? 0.02 * Math.sin(t * 2.6 + k * 0.4) : 0, th = ang[k] + (Math.PI / 2 - ang[k]) * w + sway, p = out[k]; out.push([p[0] + len[k] * Math.cos(th) * d[0], p[1] + len[k] * Math.cos(th) * d[1], p[2] - len[k] * Math.sin(th)]); }
  return { nodes: out, A, free: true };
}
const CH_GOLD = "#f2b63c", CH_EDGE = "#ffe08a";   // the chain is the picture's middle: bright gold links, light edge
function chainSvg(R, nodes) {
  let s = ""; const pr = nodes.map((p) => R.P(p)); if (pr.some((q) => q.z < 16)) return "";
  for (let k = 0; k < nodes.length - 1; k++) {
    const a = pr[k], b = pr[k + 1], cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2, l = Math.hypot(b.x - a.x, b.y - a.y), ang = Math.atan2(b.y - a.y, b.x - a.x) / D2R, face = k % 2 === 0, rx = Math.max(1.6, l * 0.64), ry = Math.max(face ? 1.1 : 0.5, l * (face ? 0.36 : 0.14)), w = clamp(l * 0.39, 1.65, 6.3);   // links 1.5 x thicker
    s += `<g transform="rotate(${f(ang)} ${f(cx)} ${f(cy)})"><ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="none" stroke="${E.ink}" stroke-width="${f(w + 4)}"/><ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="none" stroke="${CH_GOLD}" stroke-width="${f(w)}"/>${face ? `<path d="M${f(cx - rx * 0.5)},${f(cy - ry)}h${f(rx * 0.7)}" stroke="${CH_EDGE}" stroke-width="${f(Math.max(1.2, w * 0.32))}" stroke-linecap="round"/>` : ""}</g>`;
  }
  const e = pr[pr.length - 1]; s += `<circle cx="${f(e.x)}" cy="${f(e.y)}" r="${f(Math.max(2, e.s * 1.1))}" fill="${CH_GOLD}" stroke="${E.ink}" stroke-width="3"/>`;
  return s;
}
export function door(view, t = 0, o = {}) {
  const R = rig(view), P = R.P, Q = R.Q, C = R.C; let open = o.open ?? 0;
  if (o.slam != null && o.slam >= 0 && o.slam < 0.45) open += 1.1 * Math.exp(-o.slam * 11) * Math.abs(Math.sin(o.slam * 2 * Math.PI * 16));
  const jump = (o.shake ?? 0) * 1.5 * Math.abs(Math.sin(2 * Math.PI * 5.5 * t)) ** 3, Lf = BW.leaf(open), lp = (u, v, h) => { const a = Lf.at(u / WID, v + jump); return [a[0], a[1], h]; };
  const sIn = (C[0] - Lf.hinge[0]) * Lf.nrm[0] + (C[1] - Lf.hinge[1]) * Lf.nrm[1] - jump, face = sIn > LT ? "in" : sIn < 0 ? "out" : null, wm = weights();
  const freeVis = (C[0] - Lf.free[0]) * Lf.dir[0] + (C[1] - Lf.free[1]) * Lf.dir[1] > 0, hingeVis = (C[0] - Lf.hinge[0]) * Lf.dir[0] + (C[1] - Lf.hinge[1]) * Lf.dir[1] < 0;
  const cas = (cc, nn, lit) => ({ px: inTint(mix(M.trim, E.lamp, 0.1), 0.1), def: nn, nx: outTint(M.trimT, 0.1), pz: mix(M.trim, E.snowGlow, 0.2), ny: nn, py: nn });
  // ---------------- behind: reveals, casings, keeper, staple
  let behind = "";
  const rev = (pts, fill) => { const q = Q(pts); if (on(q)) behind += shp(q, fill, { amp: 0.4, w: 1.4, seed: 2 }); };
  if (C[1] > D.y0) rev([[-12, D.y0, 0], [0, D.y0, 0], [0, D.y0, D.h], [-12, D.y0, D.h]], outTint(M.trimT, 0.12));
  if (C[1] < D.y1) rev([[-12, D.y1, 0], [0, D.y1, 0], [0, D.y1, D.h], [-12, D.y1, D.h]], outTint(M.trimT, 0.12));
  if (C[2] < D.h) rev([[-12, D.y0, D.h], [0, D.y0, D.h], [0, D.y1, D.h], [-12, D.y1, D.h]], outTint(M.trimT, 0.05));
  const tr = cas();
  // cut "front" views: the north casing board is seen end-on as a thin green strip between the chain gap and the children; keep only the keeper's wood block (14 cm round the plate) and the board's line at .25
  const cutF = (view.cut ?? []).includes("front"); let nfront = box(R, [0, 2.2, D.y0 - D.trim, D.y0, 0, D.h], tr, { seed: 5 });
  if (cutF) nfront = box(R, [0, 2.2, D.y0 - 6, D.y0, 119, 133], tr, { seed: 5 });
  behind += box(R, [0, 2.2, D.y1, D.y1 + D.trim, 0, D.h], tr, { seed: 6 });
  behind += box(R, [0, 2.2, D.y0 - D.trim, D.y1 + D.trim, D.h, D.h + 10.5], tr, { seed: 7 }) + box(R, [0, 3.4, D.y0 - D.trim - 1.2, D.y1 + D.trim + 1.2, D.h + 10.5, D.h + 13], { ...tr, px: inTint(M.trim, 0.14) }, { seed: 8 });
  [[D.y0 - D.trim - 1, D.y0 + 0.5], [D.y1 - 0.5, D.y1 + D.trim + 1]].forEach(([a, b], i) => { const bx = box(R, [0, 3, a, b, 0, 13], { ...tr, px: inTint(mix(M.trim, E.lamp, 0.12), 0.12) }, { seed: 9 }); if (i === 0) nfront += bx; else behind += bx; });
  { const lumps = []; for (let i = 0; i < 9; i++) { const y = D.y0 - 10 + (WID + 20) * (i + 0.5) / 9, a = R.P([1.4, y - 5, D.h + 13]), b = R.P([1.4, y + 5, D.h + 13]), c2 = R.P([1.4, y, D.h + 13 + 3 + 2 * hash(i + 700)]); if (C[0] < 0 && a.z > 20) lumps.push(`M${f(a.x)},${f(a.y)}Q${f(c2.x)},${f(c2.y - 2)} ${f(b.x)},${f(b.y)}`); } behind += `<path d="${lumps.join("")}" fill="${E.breath}" stroke="${M.snowS}" stroke-width="1"/>`; }
  nfront += box(R, [KEEPB[0], KEEPB[1], KEEPB[2], KEEPB[3], 122.5, 129.5], { def: M.brass, px: mix(M.brass, E.glint, 0.2), pz: mix(M.brass, E.glint, 0.4), nx: M.brassT }, { seed: 12 });
  if (!cutF || (o.staple ?? open < 5)) nfront += (cutF ? box(R, [0, 2.2, D.y0 - 6, D.y0, 152, 164], tr, { seed: 5 }) : "") + box(R, [2.2, 5.6, 100.4, 103.2, 156, 160], { def: M.brass, px: mix(M.brass, E.glint, 0.2), pz: mix(M.brass, E.glint, 0.4), nx: M.brassT }, { seed: 13 });
  // ---------------- the leaf
  let leaf = ""; const lps = (u, v, h) => lp(u, v, h);
  const quad = (v, u0, u1, h0, h1) => Q([lps(u0, v, h0), lps(u1, v, h0), lps(u1, v, h1), lps(u0, v, h1)]);
  const sc = R.P(lps(46, 2, 100)).s;
  if (face) {
    const v = face === "in" ? LT : 0, tint = (h, a) => (face === "in" ? inTint(h, a) : outTint(h, a + 0.04)), B = tint(M.door, 0.1), Pn = tint(M.doorPanel, 0.1), Lt = mix(B, face === "in" ? E.lamp : E.snowGlow, 0.26), Dk = tint(M.doorT, 0.04), base = quad(v, 0, WID, 0, D.h);
    if (on(base)) {
      let ex = "";
      const grain = []; for (let i = 0; i < 16; i++) { const u = 2 + (WID - 4) * hash(i * 3 + 20), h0 = 6 + 190 * hash(i * 3 + 21), h1 = h0 + 14 + 46 * hash(i * 3 + 22), pts = [0, 1, 2, 3].map((k) => { const hh = lerp(h0, h1, k / 3), q = P(lps(u + 0.8 * Math.sin(k * 1.7 + i), v, hh)); return `${f(q.x)},${f(q.y)}`; }); grain.push("M" + pts.join("L")); }
      ex += `<path d="${grain.join("")}" fill="none" stroke="${Dk}" stroke-width="1.1" opacity=".5" stroke-linecap="round"/>`;
      PANELS.forEach(([u0, u1, h0, h1], i) => {
        const b = 2.4; ex += shp(quad(v, u0, u1, h0, h1), Dk, { amp: 0.5, w: 1.3, seed: i });
        ex += shp(Q([lps(u0, v, h1), lps(u1, v, h1), lps(u1 - b, v, h1 - b), lps(u0 + b, v, h1 - b)]), Lt, { ink: 0, amp: 0 }) + shp(Q([lps(u0, v, h0), lps(u0, v, h1), lps(u0 + b, v, h1 - b), lps(u0 + b, v, h0 + b)]), Lt, { ink: 0, amp: 0 });
        ex += shp(quad(v, u0 + b, u1 - b, h0 + b, h1 - b), Pn, { amp: 0.4, w: 1, seed: i + 9, line: Dk });
        const g = []; for (let k = 0; k < 3; k++) { const uu = lerp(u0 + 5, u1 - 5, (k + 0.5) / 3 + (hash(i * 5 + k) - 0.5) * 0.1), a = P(lps(uu, v, h0 + b + 2)), c2 = P(lps(uu, v, h1 - b - 2)); g.push(`M${f(a.x)},${f(a.y)}L${f(c2.x)},${f(c2.y)}`); }
        ex += `<path d="${g.join("")}" stroke="${Dk}" stroke-width="1" opacity=".35"/>`;
      });
      // stiles / rails: chipped paint, a worn patch round the knob
      leaf += paint(base, { id: uid("dl"), fill: B, shade: mix(B, M.doorT, 0.5), side: face === "in" ? -1 : 1, off: 3, cols: [Dk, Lt], np: 5, pa: 0.2, seed: 11 + (face === "in" ? 1 : 0), ink: lw(sc, 1.1), ten: 0.1, extra: ex });
    }
    // hinges (inner face), keyhole plate + knob, bolt on the inner face
    const brs = (pts, col = M.brass) => shp(pts, col, { amp: 0.2, w: 1.2 });
    if (face === "in") for (const h of [24, 100, 182]) leaf += brs(quad(v, 0.4, 5.6, h - 7, h + 7)) + [h - 4, h + 4].map((hh) => { const q = P(lps(3, v + 0.1, hh)); return `<circle cx="${f(q.x)}" cy="${f(q.y)}" r="${f(Math.max(0.9, 0.5 * q.s))}" fill="${M.brassT}"/>`; }).join("");
    leaf += brs(quad(v, 83.6, 89.4, 84, 108), mix(M.brass, face === "in" ? E.lamp : E.snowGlow, 0.05));
    { const ke = P(lps(86.5, v, 91)); leaf += `<ellipse cx="${f(ke.x)}" cy="${f(ke.y)}" rx="${f(0.7 * ke.s)}" ry="${f(1.1 * ke.s)}" fill="${E.ink}"/>`; const kp = P(lps(86.5, v + (face === "in" ? 4 : -4), 98)), kr = Math.max(2, 3 * kp.s); leaf += `<circle cx="${f(kp.x)}" cy="${f(kp.y)}" r="${f(kr)}" fill="${M.brass}" stroke="${E.ink}" stroke-width="${f(lw(kp.s, 0.9))}"/><path d="M${f(kp.x - kr * 0.55)},${f(kp.y - kr * 0.2)}q${f(kr * 0.15)},${f(-kr * 0.55)} ${f(kr * 0.7)},${f(-kr * 0.5)}" fill="none" stroke="${mix(M.brass, E.glint, 0.7)}" stroke-width="${f(Math.max(1, kr * 0.22))}" stroke-linecap="round"/><circle cx="${f(kp.x + kr * 0.3)}" cy="${f(kp.y + kr * 0.3)}" r="${f(kr * 0.55)}" fill="${M.brassT}" opacity=".5"/>`; }
    if (face === "in") {
      const tip = lerp(80, 94.5, o.bolt ?? 0), tail = 70; leaf += brs(quad(v, 64, 90, 155.6, 160.4), mix(M.brass, E.lamp, 0.05)) + shp(quad(v + 1, tail, tip, 157.1, 158.9), mix(M.brassT, M.brass, 0.5), { amp: 0.15, w: 1.1 });
      for (const uu of [68, 78, 87]) leaf += brs(quad(v + 1.2, uu - 1.4, uu + 1.4, 154.6, 161.4), M.brassT);
      const bk = P(lps(lerp(76, 90, o.bolt ?? 0), v + 2.2, 158)); leaf += `<circle cx="${f(bk.x)}" cy="${f(bk.y)}" r="${f(Math.max(2, 1.5 * bk.s))}" fill="${M.brass}" stroke="${E.ink}" stroke-width="1.4"/>`;
    }
  }
  // edges
  const edge = (pts, fill) => { const q = Q(pts); if (on(q)) leaf += shp(q, fill, { amp: 0.4, w: 1.3 }); };
  if (freeVis) edge([lps(WID, 0, 0), lps(WID, LT, 0), lps(WID, LT, D.h), lps(WID, 0, D.h)], face === "in" ? inTint(mix(M.doorT, M.door, 0.5), 0.1) : outTint(mix(M.doorT, M.door, 0.5), 0.12));
  if (hingeVis) edge([lps(0, 0, 0), lps(0, LT, 0), lps(0, LT, D.h), lps(0, 0, D.h)], M.doorT);
  if (C[2] > D.h) edge([lps(0, 0, D.h), lps(WID, 0, D.h), lps(WID, LT, D.h), lps(0, LT, D.h)], mix(M.door, E.snowGlow, 0.2));
  // snow lumps on the top edge
  { const ds = []; for (let i = 0; i < 6; i++) { const u0 = 4 + 80 * i / 6, a = P(lps(u0, 2.2, D.h)), b = P(lps(u0 + 12, 2.2, D.h)), c2 = P(lps(u0 + 6, 2.2, D.h + 2.4 + 2 * hash(i + 720))); if (C[0] < 0 && open >= 45 && a.z > 20) ds.push(`M${f(a.x)},${f(a.y)}Q${f(c2.x)},${f(c2.y - 2)} ${f(b.x)},${f(b.y)}`); } leaf += `<path d="${ds.join("")}" fill="${E.breath}" stroke="${M.snowS}" stroke-width="1"/>`; }
  // chain plate cap wrapped round the free edge (reads from both sides)
  { const cap = (pts) => { const q = Q(pts); if (on(q)) leaf += shp(q, M.brass, { amp: 0.15, w: 1.3 }); }; cap([lps(WID, 0, 120), lps(WID, LT, 120), lps(WID, LT, 132), lps(WID, 0, 132)]);
    if (face === "in") for (const [fc, vv] of [["in", LT + 0.1], ["out", -0.1]]) if (face === fc) { cap([lps(WID - 3.4, vv, 120), lps(WID, vv, 120), lps(WID, vv, 132), lps(WID - 3.4, vv, 132)]); for (const hh of [122.5, 129.5]) { const q = P(lps(WID - 1.7, vv, hh)); leaf += `<circle cx="${f(q.x)}" cy="${f(q.y)}" r="${f(Math.max(1, 0.45 * q.s))}" fill="${M.brassT}" stroke="${E.ink}" stroke-width=".8"/>`; } }
    const rg = P(lps(WID + 0.9, 2.25, 126)); leaf += `<circle cx="${f(rg.x)}" cy="${f(rg.y)}" r="${f(Math.max(1.4, 0.7 * rg.s))}" fill="${M.brassT}" stroke="${E.ink}" stroke-width="1.1"/>`; }
  // ---------------- front: chain, jam, kick, dust
  let front = nfront; const ch = chainNodes(Lf, jump, o, t); front += chainSvg(R, ch.nodes);
  const JC = [3, 110];
  if ((o.jam ?? 0) > 0.01 || (o.kick ?? 0) > 0.01) {
    const k = o.kick ?? 0, jm = clamp(o.jam ?? 0, 0, 1) || (k > 0 ? 1 : 0), hh = 9 * jm * (1 - 0.88 * k), rr = 1 - 0.25 * k;
    front += mound(R, JC[0], JC[1], 15 * rr, 11 * rr, 0, hh, 40, { shade: M.snowS, body: M.snowIn }) + mound(R, JC[0] - 2, JC[1] + 6, 10 * rr, 8 * rr, 0, hh * 0.8, 44, { shade: M.snowS, body: M.snowIn }) + mound(R, JC[0] + 3, JC[1] - 6, 8 * rr, 7 * rr, 0, hh * 0.7, 48, { shade: M.snowS, body: M.snowIn });
    if (k > 0.01) for (let i = 0; i < 12; i++) { const tt = k * 0.8, vx = 50 + 110 * hash(i + 800), vy = (hash(i + 810) - 0.5) * 90, vz = 90 + 150 * hash(i + 820); let z = 6 + vz * tt - 490 * tt * tt, x = JC[0] + vx * tt, y = JC[1] + vy * tt; if (z < 0.8) z = 0.8; const q = R.P([x, y, z]); if (q.z < 16) continue; front += `<circle cx="${f(q.x)}" cy="${f(q.y)}" r="${f(Math.max(1.5, (1.2 + 1.8 * hash(i + 830)) * q.s))}" fill="${M.snowIn}" stroke="${M.snowS}" stroke-width="1"/>`; }
  }
  if (o.slam != null && o.slam >= 0 && o.slam < 0.9) for (let i = 0; i < 16; i++) { const s = o.slam, a = i < 6 ? [1.5, D.y0 - 5 + 6 * i * 1, D.h + 13] : i < 11 ? [1.5, D.y1 + 4 + 2 * (i - 6), D.h * 0.5 + 90 * hash(i)] : [1.5, D.y0 + 90 * hash(i + 5), D.h + 13], vx = (hash(i + 840) - 0.3) * 40, vy = (hash(i + 850) - 0.5) * 30, vz = 20 + 40 * hash(i + 860), q = R.P([a[0] + vx * s, a[1] + vy * s, a[2] + vz * s - 250 * s * s]); if (q.z < 16) continue; front += `<circle cx="${f(q.x)}" cy="${f(q.y)}" r="${f(Math.max(1.5, (0.8 + 0.9 * hash(i + 870)) * q.s * (1 + s)))}" fill="${M.snowIn}" opacity="${f(clamp(1 - s / 0.9, 0, 1) * 10) / 10}"/>`; }
  const at = { knob: pt(R, lps(86.5, LT + 4, 98)), knobOut: pt(R, lps(86.5, -4, 98)), chainPlate: pt(R, ch.A), chainEnd: pt(R, ch.nodes[ch.nodes.length - 1]), keeper: pt(R, KEEP), boltKnob: pt(R, lps(lerp(76, 90, o.bolt ?? 0), LT + 2.2, 158)),
    leafHands: [100, 124].map((h) => pt(R, lps(70, LT, h))), freeEdge: { top: pt(R, lps(WID, LT / 2, D.h)), bottom: pt(R, lps(WID, LT / 2, 0)) }, gap: pt(R, [(lps(WID, LT / 2, 0)[0] + 0) / 2, (lps(WID, LT / 2, 0)[1] + D.y0) / 2, 100]), stepLine: { a: pt(R, [0, D.y0, 0]), b: pt(R, [0, D.y1, 0]) }, hinge: { top: pt(R, lps(0, LT / 2, D.h)), bottom: pt(R, lps(0, LT / 2, 0)) } };
  return { behind, leaf, front, at };
}

// ============================================================ WINDOW
export function win(view, t = 0, o = {}) {
  const R = rig(view), P = R.P, Q = R.Q, C = R.C, sk = (o.shake ?? 0) * 0.5 * Math.sin(2 * Math.PI * 11 * t) * (0.7 + 0.3 * Math.sin(2 * Math.PI * 3.1 * t + 1)), X = -4, Y0 = WN.y0, Y1 = WN.y1, H0 = WN.h0, H1 = WN.h1, SB = 4, MB = 2.6;
  const cw = (Y1 - Y0 - 2 * SB - MB) / 2, rh = (H1 - H0 - 2 * SB - 2 * MB) / 3, colY = (c) => Y0 + SB + c * (cw + MB), rowH = (r) => H0 + SB + r * (rh + MB), W3 = (y, h, x = X) => [x, y + sk, h];
  const pane = (c, r) => [colY(c), colY(c) + cw, rowH(r), rowH(r) + rh], pq = (c, r, e = 0) => { const [a, b, h0, h1] = pane(c, r); return Q([W3(a + e, h0 + e), W3(b - e, h0 + e), W3(b - e, h1 - e), W3(a + e, h1 - e)]); };
  const sc = R.P([X, 51, 135]).s; let glass = "", frame = "";
  const inside = C[0] > 0 && !(view.cut ?? []).includes("front"); if (!inside) return { glass: "", frame: "", at: {} };
  // ---- glass: a cold veil, reflections, snow lumps, frost, prints, fog
  for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) {
    const q = pq(c, r); if (!on(q)) continue; glass += shp(q, E.frost, { ink: 0, amp: 0, op: 0.08 });
    const [a, b, h0, h1] = pane(c, r), rf = (u0, u1, k) => Q([W3(lerp(a, b, u0), h0 + 2), W3(lerp(a, b, u1), h0 + 2), W3(lerp(a, b, u1 - 0.18), h1 - 2), W3(lerp(a, b, u0 - 0.18), h1 - 2)]); glass += shp(rf(0.62, 0.72), E.glint, { ink: 0, amp: 0.4, op: 0.14, seed: c + r }) + shp(rf(0.78, 0.82), E.glint, { ink: 0, amp: 0.3, op: 0.16, seed: c + r + 4 });
    for (let k = 0; k < 4; k++) { const u = (k + 0.5) / 4 + (hash(r * 11 + c * 5 + k) - 0.5) * 0.12, p0 = P(W3(lerp(a, b, u), h0)), hgt = (r === 1 ? 0.01 : 1.2 + 1.2 * hash(r * 7 + c * 3 + k + 50)) * p0.s, wd = cw / 4 * 0.62 * p0.s * (0.8 + 0.4 * hash(k + r)); glass += `<path d="M${f(p0.x - wd)},${f(p0.y)}Q${f(p0.x - wd * 0.4)},${f(p0.y - hgt * 1.3)} ${f(p0.x)},${f(p0.y - hgt)}Q${f(p0.x + wd * 0.5)},${f(p0.y - hgt * 1.2)} ${f(p0.x + wd)},${f(p0.y)}Z" fill="${E.breath}" stroke="${M.snowS}" stroke-width="1"/>`; }
  }
  if ((o.frost ?? 1) > 0.01) for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) { const [a, b, h0] = pane(c, r), p0 = P(W3(a, h0)), p1 = P(W3(b, h0)); if (p0.z < 20 || r === 1) continue; glass += frostHem([[p0.x, p0.y], [p1.x, p1.y]].sort((u, v) => u[0] - v[0]), clamp(o.frost ?? 1), { h: Math.abs(p1.x - p0.x) * 0.3, seed: r * 3 + c + 5, gap: 0.9, w: 0.8, op: 0.8 }); }
  const pr = o.prints; if (pr && (pr.grow ?? 0) > 0.01) {
    const SPOT = [[0, 2, -1, 3, "L", -12, 1], [1, 2, 1, -1, "R", 10, 1], [0, 0, 0, 2, "R", 8, 1], [1, 0, -1, 0, "L", -8, 1], [0, 1, -8, 0, "L", 14, 0.75], [1, 1, 8, 2, "R", -12, 0.75]], N = clamp(Math.round(pr.n ?? 6), 1, 6), S0 = 7;
    for (let i = 0; i < N; i++) {
      const [c, r, dy, dh, side, ang, kk] = SPOT[i], [a, b, h0, h1] = pane(c, r), cy = (a + b) / 2 + dy, ch = (h0 + h1) / 2 + dh, p = P(W3(cy, ch)), px = P(W3(cy + 1, ch)), py = P(W3(cy, ch - 1)); if (p.z < 20) continue;
      const sgn = px.x >= p.x ? 1 : -1, pxs = sgn > 0 ? px : P(W3(cy - 1, ch)), g = clamp(pr.grow * 1.5 - i * 0.09), k = 0.88 * rh * kk * S0, m = [(pxs.x - p.x) / S0, (pxs.y - p.y) / S0, (py.x - p.x) / S0, (py.y - p.y) / S0, p.x, p.y];
      glass += `<g transform="matrix(${m.map((v) => +v.toFixed(4)).join(" ")})">${handprint(0, 0, k, g, 31 + i * 7, side, { ang, halo: 0 })}</g>`;
    }
  }
  if (o.fog && (o.fog.a ?? 0) > 0.01) { const fg = o.fog, p = P([X + 0.3, fg.x, fg.h]); if (p.z > 20) glass += lightBlobs(p.x, p.y, [fg.r * p.s, fg.r * p.s * 0.72, fg.r * p.s * 0.45], E.breath, [0.34 * fg.a, 0.3 * fg.a, 0.3 * fg.a], 13); }
  // ---- frame: reveals, sash, muntins, casing, sill shelf
  const T = (hex, k = 0.1) => inTint(hex, k), cols = { px: T(mix(M.trim, E.lamp, 0.08)), def: M.trimT, pz: mix(M.trim, E.snowGlow, 0.15), nx: M.trimT };
  const rv = (pts, fill) => { const q = Q(pts); if (on(q)) frame += shp(q, fill, { amp: 0.4, w: 1.3 }); };
  if (C[1] > Y0) rv([[-4, Y0, H0], [0, Y0, H0], [0, Y0, H1], [-4, Y0, H1]], M.trimT); if (C[1] < Y1) rv([[-4, Y1, H0], [0, Y1, H0], [0, Y1, H1], [-4, Y1, H1]], M.trimT); if (C[2] > H0) rv([[-4, Y0, H0], [0, Y0, H0], [0, Y1, H0], [-4, Y1, H0]], mix(M.trim, E.snowGlow, 0.12));
  const bar = (y0, y1, h0, h1, sd) => { const q = Q([W3(y0, h0), W3(y1, h0), W3(y1, h1), W3(y0, h1)]); if (on(q)) frame += shp(q, T(M.trim, 0.12), { amp: 0.4, w: lw(sc, 0.8), seed: sd }); };
  bar(Y0, Y1, H0, H0 + SB, 1); bar(Y0, Y1, H1 - SB, H1, 2); bar(Y0, Y0 + SB, H0, H1, 3); bar(Y1 - SB, Y1, H0, H1, 4);
  bar((Y0 + Y1) / 2 - MB / 2, (Y0 + Y1) / 2 + MB / 2, H0, H1, 5); for (const r of [1, 2]) bar(Y0, Y1, rowH(r) - MB, rowH(r), 6 + r);
  { const g = []; for (let i = 0; i < 6; i++) { const y = Y0 + 2 + (Y1 - Y0 - 4) * hash(i + 900), a = P(W3(y, H0 + 1)), b = P(W3(y, H1 - 1)); g.push(`M${f(a.x)},${f(a.y)}L${f(b.x)},${f(b.y)}`); } frame += `<path d="${g.join("")}" stroke="${M.trimT}" stroke-width="1" opacity=".4"/>`; }
  const TR = WN.trim;
  frame += box(R, [0, 2.2, Y0 - TR, Y0, H0 - TR, H1 + TR], cols, { seed: 21 }) + box(R, [0, 2.2, Y1, Y1 + TR, H0 - TR, H1 + TR], cols, { seed: 22 });
  frame += box(R, [0, 2.2, Y0, Y1, H1, H1 + TR], cols, { seed: 23 }) + box(R, [0, 3.4, Y0 - TR - 1.2, Y1 + TR + 1.2, H1 + TR, H1 + TR + 2.6], { ...cols, px: T(M.trim, 0.14) }, { seed: 24 });
  frame += box(R, [0, 2.2, Y0 - TR, Y1 + TR, H0 - TR - 6, H0 - 3.2], cols, { seed: 25 }) + box(R, [0, WN.sill, Y0 - TR - 3, Y1 + TR + 3, H0 - 3.2, H0], { ...cols, pz: T(mix(M.trim, E.lamp, 0.1), 0.18), px: T(M.trim, 0.12) }, { seed: 26 });
  { const ds = []; for (let i = 0; i < 7; i++) { const y = Y0 - TR - 2 + (Y1 - Y0 + 2 * TR + 4) * (i + 0.5) / 7, a = P([1.4, y - 4, H1 + TR + 2.6]), b = P([1.4, y + 4, H1 + TR + 2.6]), c2 = P([1.4, y, H1 + TR + 5.4 + 1.6 * hash(i + 910)]); if (C[0] < 0 && a.z > 20) ds.push(`M${f(a.x)},${f(a.y)}Q${f(c2.x)},${f(c2.y - 2)} ${f(b.x)},${f(b.y)}`); } frame += `<path d="${ds.join("")}" fill="${E.breath}" stroke="${M.snowS}" stroke-width="1"/>`; }
  const at = { glassPt: (y, h) => pt(R, W3(y, h)), panes: [0, 1, 2].flatMap((r) => [0, 1].map((c) => { const [a, b, h0, h1] = pane(c, r); return pt(R, W3((a + b) / 2, (h0 + h1) / 2)); })), sill: { a: pt(R, [WN.sill, Y0 - TR - 3, H0]), b: pt(R, [WN.sill, Y1 + TR + 3, H0]) }, open: [[Y0, H0], [Y1, H0], [Y1, H1], [Y0, H1]].map(([y, h]) => pt(R, [0, y, h])) };
  return { glass, frame, at };
}
