// STORM PARTS for the rawhead-room window (Jersey Devil, K4, 11 Dec 2026): rain on the four panes, a 3-frame lightning flash, far pines, the inside wooden
// shutter with five slats, and the cold slat bands the shut shutter throws on the floor and the bed. Drawn ON TOP of the bank room (legend-rawhead-sets windowS
// stays as it is); bank/rawhead.mjs calls them for the JD views. Pure functions of (LK, camera, options): no random, no clock (T is the caller's seconds).
// ============================== USAGE ==============================
//   import * as ST from "../parts/storm.mjs";     ST.resetIds() once per frame (clip ids);  c = a camera from RS.cam / s.cam(view, p)  (project, poly, depth, C)
//   ST.glass(LK, c, { storm 1, flash 0, T 0, seed 1 })      -> svg: the window opening (S wall x 190..250, h 95..150, 60 x 55 cm, plane y 400) repainted as
//        night storm sky + 3 far pines swaying + rain streaks (46 x storm, slanted, falling 85-130 cm/s) + a few drops + the 4-pane frame (4 cm ring, 3 cm
//        muntins) + a lightning bolt when flash > 0.25. storm 0 = no rain / no sway; flash 0..1 = sky towards white-violet (3 frames: 0.5 / 1 / 0.5 is the board's call).
//        Draw it after the room's back layer (the window is part of r.back) and BEFORE ST.shutter.
//   ST.shutter(LK, c, { shutter 0, fire 0, flash 0, lit .6 })  -> svg: the leaf hinged at the W jamb (x 189, y 400): 62 x 60 cm (x 189..251, h 92.5..152.5), 3 cm thick,
//        FIVE horizontal slats 11.2 cm with 1 cm GAPS (4 gaps, the sky shows through), two inside cleats (u 6..11, 50..55), two iron hinge straps. shutter 0 = open
//        (swung 100 deg into the room, round the hinge), 1 = shut flat on the wall; eased. Shut: the gaps carry a pale glow strip so they never read black.
//        Hinge frame: u along the leaf (cos a, -sin a), w room-ward (-sin a, -cos a), a = 100 deg x (1 - ease(shutter)).
//   ST.slatBands(LK, c, { slat 0, flash 0, shutter (undefined = shut), dir [1.2, -1, -0.95] }) -> { floor, bed }   cold moon bands, a projected mask: the 4 gaps
//        (x 190..250 at h 104.2 / 116.4 / 128.6 / 140.8; a painted band 10 cm soft + 4.4 cm core in z, wider than the 1 cm gap so it reads) swept along `dir` (east, north, down per cm of north travel) onto the
//        floor (z 0), the bed top (z 36, x 300..470 y 318..398) and the bed's N face (y 318). floor = draw after the rug, before the furniture; bed = after
//        bedCover. Band strength = slat x (shut weight) + flash x 0.5; nothing at < 0.02. Default dir lands the lowest bands on the bed, the rest on the floor
//        in front of it; change dir for another moon. The bands do not climb walls at this moon height (the light dies on the floor first).
//   ST.moonPool(LK, c, level, col) -> svg: a cold soft pool at the window (the storm's only wall light), screen blend; level 0..1.
//   ST.WIN, ST.SHUT, ST.GAPS: the numbers.
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (p) => p * p * (3 - 2 * p);
let UID = 0;
export const resetIds = () => { UID = 0; };
export const WIN = { x0: 190, x1: 250, h0: 95, h1: 150, y: 400, W: 60, H: 55 };
export const SHUT = { hx: 189, y: 400, w: 62, h0: 92.5, h1: 152.5, t: 3, slats: 5, gap: 1, openDeg: 100 };
SHUT.sh = (SHUT.h1 - SHUT.h0 - (SHUT.slats - 1) * SHUT.gap) / SHUT.slats;
export const GAPS = Array.from({ length: SHUT.slats - 1 }, (_, j) => { const lo = SHUT.h0 + SHUT.sh * (j + 1) + SHUT.gap * j; return [lo, lo + SHUT.gap]; });
const DIR = [1.2, -1, -0.95];

const dstr = (q) => "M" + q.map((p) => `${+p[0].toFixed(1)},${+p[1].toFixed(1)}`).join("L") + "Z";
const P = (u, v, y = WIN.y) => [WIN.x0 + u, y, WIN.h0 + v];

// ---------------------------------------------------------------- the glass: sky, pines, rain, frame, bolt
export function glass(LK, c, o = {}) {
  const storm = clamp(o.storm ?? 1), flash = clamp(o.flash ?? 0), T = o.T ?? 0, seed = o.seed ?? 1, M = LK.M, hash = LK.hash, mix = LK.mix;
  const pg = (list) => c.poly(list.map(([u, v]) => P(u, v)), 6);
  const op = pg([[0, 0], [60, 0], [60, 55], [0, 55]]);
  if (op.length < 3) return "";
  const id = `stg${UID++}`, s = c.project(P(30, 27)).s, px = (cm, lo = 1, hi = 6) => clamp(cm * s, lo, hi), WH = "#EAE4FF";
  const sk = (col) => mix(col, "#C2B6F2", flash * 0.85);   // flash sky: violet, so the white bolt reads
  let g = `<clipPath id="${id}"><path d="${dstr(op)}"/></clipPath><g clip-path="url(#${id})">`;
  const band = (v0, v1, col) => `<path d="${dstr(pg([[-2, v0], [62, v0], [62, v1], [-2, v1]]))}" fill="${sk(col)}"/>`;
  g += band(-2, 57, "#232A4E") + band(-2, 20, "#323C68") + band(20, 38, "#2A3358");
  for (let i = 0; i < 5; i++) { const u = hash(seed * 7 + i) * 60, v = 22 + hash(seed * 7 + i + 9) * 28, w = 14 + hash(seed * 7 + i + 3) * 14, h = 4 + hash(seed * 7 + i + 5) * 4;   // dark cloud banks
    g += `<path d="${dstr(pg(Array.from({ length: 12 }, (_, j) => { const a = j / 12 * 6.283; return [u + Math.cos(a) * w, v + Math.sin(a) * h]; })))}" fill="${sk(i % 2 ? "#1B2142" : "#3A4472")}" opacity="${0.55}"/>`; }
  // far pines (3), dark against the sky, tops sway
  for (const [cx, ht, w, k] of [[9, 36, 7.5, 1], [27, 47, 9, 2], [51, 40, 8, 3]]) {
    const sw = storm * Math.sin(T * 1.7 + k * 2.1) * 0.9, col = mix("#0E1226", "#2A3358", 0.15 + 0.1 * flash);
    g += `<path d="${dstr(pg([[cx - 1.2, -2], [cx + 1.2, -2], [cx + 1 + sw * 0.4, ht * 0.5], [cx - 1 + sw * 0.4, ht * 0.5]]))}" fill="${col}"/>`;
    for (let t = 4; t >= 0; t--) { const ap = ht * (1 - 0.15 * t), hw = w * (0.38 + 0.15 * t), sx = sw * (ap / ht);
      g += `<path d="${dstr(pg([[cx + sx, ap], [cx + hw + sx * 0.6, ap - ht * 0.3], [cx - hw + sx * 0.6, ap - ht * 0.3]]))}" fill="${col}"/>`; }
  }
  if (flash > 0.25) {   // the bolt: a jagged white-violet line + a wide glow, one branch
    const bolt = [[37, 56], [33, 47], [38.5, 41], [31, 31], [35, 25], [28, 12], [30.5, 1]], br = [[31, 31], [24, 27], [21, 20]];
    for (const [pts, wc, col, a] of [[bolt, 5, "#9C86F0", 0.35 * flash], [br, 3.5, "#9C86F0", 0.3 * flash], [bolt, 1.5, "#F6F2FF", 1], [br, 1, "#F6F2FF", 1]])
      g += `<path d="${"M" + pts.map(([u, v]) => { const q = c.project(P(u, v)); return `${+q.x.toFixed(1)},${+q.y.toFixed(1)}`; }).join("L")}" fill="none" stroke="${col}" stroke-width="${+px(wc, 1.5, 22).toFixed(1)}" stroke-linejoin="round" stroke-linecap="round" opacity="${+a.toFixed(2)}"/>`;
  }
  // rain
  const N = Math.round(46 * storm);
  if (N > 0) {
    let d = "";
    for (let i = 0; i < N; i++) {
      const u = hash(seed * 91 + i) * 72 - 8, sp = 85 + hash(seed * 91 + i + 300) * 45, ph = hash(seed * 91 + i + 600) * 95, len = 6 + hash(seed * 91 + i + 900) * 8;
      const v = 78 - (((ph + T * sp) % 95) + 95) % 95, a = c.project(P(u, v)), b = c.project(P(u - len * 0.28, v - len));
      d += `M${+a.x.toFixed(1)},${+a.y.toFixed(1)}L${+b.x.toFixed(1)},${+b.y.toFixed(1)}`;
    }
    g += `<path d="${d}" fill="none" stroke="${mix("#B4C2F0", WH, flash * 0.7)}" stroke-width="${+px(0.38, 0.9, 3).toFixed(1)}" stroke-linecap="round" opacity="${+(0.4 + 0.3 * flash).toFixed(2)}"/>`;
    for (let i = 0; i < 9; i++) {   // beads running down the glass
      const u = 4 + hash(seed * 17 + i) * 52, v = 55 - (((hash(seed * 17 + i + 50) * 60 + T * (6 + i)) % 60) + 60) % 60, q = c.project(P(u, v));
      g += `<ellipse cx="${+q.x.toFixed(1)}" cy="${+q.y.toFixed(1)}" rx="${+(0.45 * q.s).toFixed(1)}" ry="${+(0.7 * q.s).toFixed(1)}" fill="#C8D4FF" opacity="0.5"/>`;
    }
  }
  for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {   // a pale glare slash on each pane
    const u0 = 4 + a * 28, v0 = 4 + b * 26;
    g += `<path d="${dstr(pg([[u0 + 3, v0], [u0 + 8, v0], [u0 + 18, v0 + 21], [u0 + 13, v0 + 21]]))}" fill="#FFFFFF" opacity="0.06"/>`;
  }
  // frame: 3.5 cm ring + 3 cm muntins (wood), ink edges
  const wood = mix(M.beam, M.soot, 0.15), ink = M.soot, sw = +px(0.3, 0.8, 2.5).toFixed(1);
  const bars = [[[0, 0], [60, 0], [60, 3.5], [0, 3.5]], [[0, 51.5], [60, 51.5], [60, 55], [0, 55]], [[0, 0], [3.5, 0], [3.5, 55], [0, 55]], [[56.5, 0], [60, 0], [60, 55], [56.5, 55]], [[28.5, 0], [31.5, 0], [31.5, 55], [28.5, 55]], [[0, 26], [60, 26], [60, 29], [0, 29]]];
  for (const b of bars) g += `<path d="${dstr(pg(b))}" fill="${wood}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  return g + "</g>";
}

// ---------------------------------------------------------------- a small 3D box painter (hinged frame: u along the leaf, w room-ward, v up)
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
function boxFaces(fr, u0, u1, w0, w1, v0, v1) {
  const X = (u, w, v) => fr.p(u, w, v);
  return [
    ["front", [X(u0, w1, v0), X(u1, w1, v0), X(u1, w1, v1), X(u0, w1, v1)], fr.N], ["back", [X(u0, w0, v0), X(u0, w0, v1), X(u1, w0, v1), X(u1, w0, v0)], fr.N.map((q) => -q)],
    ["top", [X(u0, w0, v1), X(u0, w1, v1), X(u1, w1, v1), X(u1, w0, v1)], [0, 0, 1]], ["bot", [X(u0, w0, v0), X(u1, w0, v0), X(u1, w1, v0), X(u0, w1, v0)], [0, 0, -1]],
    ["free", [X(u1, w0, v0), X(u1, w0, v1), X(u1, w1, v1), X(u1, w1, v0)], fr.U], ["hinge", [X(u0, w0, v0), X(u0, w1, v0), X(u0, w1, v1), X(u0, w0, v1)], fr.U.map((q) => -q)],
  ];
}

// ---------------------------------------------------------------- the inside shutter
export function shutter(LK, c, o = {}) {
  const k = clamp(o.shutter ?? 0), a = SHUT.openDeg * (1 - ease(k)) * Math.PI / 180, M = LK.M, mix = LK.mix, flash = clamp(o.flash ?? 0), fire = clamp(o.fire ?? 0), lit = o.lit ?? 0.6;
  const U = [Math.cos(a), -Math.sin(a), 0], N = [-Math.sin(a), -Math.cos(a), 0];
  const fr = { U, N, p: (u, w, v) => [SHUT.hx + u * U[0] + w * N[0], SHUT.y + u * U[1] + w * N[1], v] };
  const cp = c.C, faces = [];
  const add = (u0, u1, w0, w1, v0, v1, kind) => { for (const [nm, q, nr] of boxFaces(fr, u0, u1, w0, w1, v0, v1)) { const ctr = [0, 1, 2].map((i) => (q[0][i] + q[2][i]) / 2); if (dot3(nr, sub3(cp, ctr)) <= 0) continue; faces.push({ nm, q, kind, z: c.project(ctr).z }); } };
  for (let i = 0; i < SHUT.slats; i++) { const v0 = SHUT.h0 + i * (SHUT.sh + SHUT.gap); add(0, SHUT.w, 0, SHUT.t, v0, v0 + SHUT.sh, "slat"); }
  for (const u of [6, 50]) add(u, u + 5, SHUT.t, SHUT.t + 1.5, SHUT.h0 + 2.5, SHUT.h1 - 2.5, "cleat");
  for (const v of [SHUT.h0 + 8, SHUT.h1 - 14]) add(0, 17, SHUT.t + 1.5, SHUT.t + 2.2, v, v + 5.5, "iron");
  faces.sort((p, q) => q.z - p.z);
  const base = mix(M.plank, M.plankT, 0.45), sc = c.project(fr.p(30, 3, 122)).s, sw = +clamp(0.25 * sc, 0.6, 2).toFixed(1), tone = (col, kk) => mix(mix(col, M.soot, 0.45 - lit * 0.3 - fire * 0.15), "#B9C4F0", flash * 0.25 * kk);
  let s = "";
  for (const f of faces) {
    const q = c.poly(f.q, 6); if (q.length < 3) continue;
    const col = f.kind === "iron" ? mix(M.iron, M.soot, 0.2) : f.kind === "cleat" ? mix(M.beam, M.beamT, 0.3) : f.nm === "front" ? base : f.nm === "back" ? mix(M.plankT, M.soot, 0.3) : f.nm === "top" ? M.plankT : mix(M.plank, M.soot, 0.4);
    s += `<path d="${dstr(q)}" fill="${tone(col, f.nm === "front" ? 1 : 0.5)}" stroke="${M.soot}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    if (f.kind === "slat" && f.nm === "front") {   // two grain lines on each slat's room face
      const a0 = f.q[0], a1 = f.q[1], b0 = f.q[3], b1 = f.q[2];
      for (const t of [0.34, 0.68]) { const m = (p0, p1, u) => [p0[0] + (p1[0] - p0[0]) * u, p0[1] + (p1[1] - p0[1]) * u, p0[2] + (p1[2] - p0[2]) * u], pa = c.project(m(a0, b0, t)), pb = c.project(m(a1, b1, t));
        s += `<path d="M${+pa.x.toFixed(1)},${+pa.y.toFixed(1)}L${+pb.x.toFixed(1)},${+pb.y.toFixed(1)}" stroke="${M.soot}" stroke-width="${sw}" opacity="0.35" fill="none"/>`; }
    }
  }
  if (k > 0.88) {   // shut: each gap carries a pale glow strip (never black, even far away)
    const gcol = mix("#8E9CD8", "#F0ECFF", flash), al = +(0.5 + 0.4 * flash).toFixed(2);
    for (const [lo, hi] of GAPS) for (const [u0, u1] of [[0, 6], [11, 50], [55, 62]]) {
      const q = c.poly([fr.p(u0, 0.5, lo - 0.3), fr.p(u1, 0.5, lo - 0.3), fr.p(u1, 0.5, hi + 0.3), fr.p(u0, 0.5, hi + 0.3)], 6);
      if (q.length > 2) s += `<path d="${dstr(q)}" fill="${gcol}" opacity="${al}" style="mix-blend-mode:screen"/>`;
    }
  }
  return s;
}

// ---------------------------------------------------------------- slat bands: the gaps swept along dir onto floor / bed
function clipRect(poly, [a0, a1, b0, b1]) {
  const edges = [[(p) => p[0] - a0, 1], [(p) => a1 - p[0], 1], [(p) => p[1] - b0, 1], [(p) => b1 - p[1], 1]];
  let out = poly;
  for (const [f] of edges) {
    const inp = out; out = [];
    inp.forEach((p, i) => { const q = inp[(i + 1) % inp.length], fp = f(p), fq = f(q);
      if (fp >= 0) out.push(p);
      if ((fp >= 0) !== (fq >= 0)) { const t = fp / (fp - fq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } });
    if (!out.length) break;
  }
  return out;
}
export function slatBands(LK, c, o = {}) {
  const sh = o.shutter === undefined ? 1 : ease(clamp((o.shutter - 0.6) / 0.4)), lv = clamp(o.slat ?? 0) * sh, fl = clamp(o.flash ?? 0) * sh * 0.5, dir = o.dir ?? DIR, mix = LK.mix;
  const out = { floor: "", bed: "" };
  if (lv + fl < 0.02) return out;
  const cold = mix("#9FB0E8", "#F2EEFF", fl * 1.5), core = mix("#CFD8FF", "#FFFFFF", fl * 1.5);
  const SURF = [["floor", 2, 0, [0, 480, 0, 400], 0, 1], ["bed", 2, 36, [300, 470, 318, 398], 0, 1], ["bed", 1, 318, [300, 470, 0, 36], 0, 1]];   // [layer, axis, value, rect in the other two axes (x,y | x,z)]
  for (const [layer, ax, val, rect] of SURF) {
    const [ia, ib] = ax === 2 ? [0, 1] : [0, 2];
    for (const [lo, hi] of GAPS) for (const [sp, col, al] of [[5, cold, 0.3 * lv + 0.2 * fl], [2.2, core, 0.7 * lv + 0.5 * fl]]) {
      const z0 = lo - sp, z1 = hi + sp, ends = [[WIN.x0, z0], [WIN.x1, z0], [WIN.x1, z1], [WIN.x0, z1]];
      let ok = true;
      const poly = ends.map(([x, z]) => { const p = [x, WIN.y, z], t = (val - p[ax]) / dir[ax]; if (!(t > 0)) ok = false; return [p[ia] + dir[ia] * t, p[ib] + dir[ib] * t]; });
      if (!ok) continue;
      const cl = clipRect(poly, rect); if (cl.length < 3) continue;
      const p3 = cl.map(([a, b]) => { const P3 = [0, 0, 0]; P3[ia] = a; P3[ib] = b; P3[ax] = val; return P3; });
      const q = c.poly(p3, 8); if (q.length < 3) continue;
      out[layer] += `<path d="${dstr(q)}" fill="${col}" opacity="${+al.toFixed(3)}" style="mix-blend-mode:screen"/>`;
    }
  }
  return out;
}

// ---------------------------------------------------------------- the cold pool at the window
export function moonPool(LK, c, level, col = "#8E9CE0") {
  if (level <= 0.02) return "";
  const p = [220, 372, 110];
  if (c.depth(p) < 14) return "";
  const q = c.project(p), Rp = Math.min(1600, 170 * q.s * (0.7 + 0.3 * level));
  if (q.x + Rp < 0 || q.x - Rp > 1080 || q.y + Rp * 0.8 < 0 || q.y - Rp * 0.8 > 1920) return "";
  return LK.lightBlobs(q.x, q.y, [Rp, Rp * 0.68], col, [0.1 * level, 0.15 * level], 77, 0.8);
}
