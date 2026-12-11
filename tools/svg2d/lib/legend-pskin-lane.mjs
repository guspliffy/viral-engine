// Painted Skin (China, legend): S2 THE MARKET LANE (builder C, 11 Dec 2026). Design: design/DESIGN-SETS.md sections 1, 2 (S2), 4.
// A narrow lantern lane of shuttered shops with grey-tile eaves, a small square at its north end (the Taoist's stall on the west side, the rubbish heap on the east side, the temple door closing the
// north end), red paper lanterns on strings (sway a little by t, warm pools on the ground). Night, and grey before dawn (lanterns out, pale slate sky, a mist band). Lechuza look: hand-cut flat
// shapes + tone patches + dabs, whole frame sharp (no blur, no depth of field), no grass row, NO writing anywhere (charms = red paper with drawn circles; the scroll shows painted mountains only).
// ONE 3D plan = legend-pskin-world.mjs PLAN.S2 (plan cm, origin = temple door sill, x east, y south, h up) through PW.camera. Colours ONLY PK.M / PK.E (+ PK.mix of them). Hash seeds only: no random, no clock.
// ============================== USAGE ==============================
//   import * as PL from "./legend-pskin-lane.mjs"; import * as PK from "./legend-pskin-look.mjs"; import * as PW from "./legend-pskin-world.mjs";
//   per frame:  PK.resetIds() (+ the stock resetIds()); PK.mood(PK.SHOT_TH[n], PK.shotDawn(n)) FIRST (or pass o.threat / o.shot and lane() does it); then EITHER
//     body = PL.lane(view, t, o)           one string (no <svg> root, 1080 x 1920): PK.defs(), back, mid, front, light, PK.grade(), PK.vignette(), PK.grain(seed). No people.
//     OR   P = PL.laneParts(view, t, o)    { back, mid, front, light(faces = []), at, cam, k, view }, drawn in this order with the people between:
//          PK.defs() -> P.back -> people behind the stall table / on the heap -> P.mid -> people in front -> P.front -> P.light(faceBoxes()) -> PK.grade() -> PK.vignette() -> PK.grain(seed)
//          back = sky, ground + lantern pools on it, walls, roofs, props, the stall's back, the heap's body, the temple; mid = the stall table + cloth + what stands on it, the heap's front rubbish;
//          front = lantern strings, boards and props nearer than o.frontZ; light = lantern halos on walls + moon rim (screen blend; faces cut out via the faces list, light.mjs air()).
//   PL.stall(view, t, o) / PL.heap(view, t, o) / PL.temple(view, t, o)   the same { back, mid, front, light, at, cam, k, view } but only that element (no sky, ground, walls): to drop one into another set.
//   PL.ANCHORS(view) -> { name: { x, y, s, k } } screen feet / points of this view (k = stock head height px = 25.5 cm * s): taoist wang8 chen22 madman madmanTop chenKneel crowd0 crowd1 crowd2 templeStep
//        stallTable heapTop templeDoor doorSill lantern1 lantern3 lantern6 laneFar wangRun. Same object as laneParts().at. PL.VIEWS = the S2 view names; PL.sheetViews = [[view, dawn], ...] of the bench.
//   view   a PW.VIEWS name ("s2-lane-track" "s2-stall" "s2-taoist-close" "s2-whisk" "s2-heap-dawn" "s2-heap-med" "s2-madman-close" "s2-chen-close" "s2-temple") or a view object (PW.track(...), PW.viewAt(t, beats)).
//   t      seconds (lantern sway: +-4 cm and +-3 deg, 5-7 s periods; the stall lamp flickers).
//   o      { dawn 0..1        palette dawn + lantern level (default PK.dawnAmt() of the last mood): 0 night, .7 the grey-before-dawn of shots 34-38 (lanterns OUT, slate sky, mist band), 1 full dawn.
//            lantern 0..1     lantern level (default clamp(1 - dawn / .6)): 1 lit paper + halo + warm floor pool, 0 unlit dull red paper.
//            moon 0..1        cool rim on roof edges + a pale patch on the square (default .9 at night, .25 at dawn .7).
//            stall "open" | "packed" (default "open" at night, "packed" from dawn .5: charms and bells gone, cloth folded)  heap true/false (default true)
//            frontZ cm        lantern strings / boards / props nearer than this depth go to `front` (default 300 for the tracking view, else 240).
//            threat / shot    if given, PK.mood(threat | SHOT_TH[shot], dawn) is called here; else the board's mood stays.   seed 1 (hand-cut marks)   grain seed 3 }
// Deterministic: hash seeds only. Numbers I chose (not in the design): shop bays 300 cm; lanterns 40 cm wide; lantern string 358 cm at the walls, sag 12; stall lamp at (-182, 440, 105); the charm rack at the
//   table's east end; the scroll (painted mountains) on the square's west wall at y 380; temple steps 3 x 13 cm over y 0..75; the incense burner at (70, 170).
import * as PK from "./legend-pskin-look.mjs";
import * as PW from "./legend-pskin-world.mjs";
import { floorPool, air } from "./folklore/light.mjs";

const { M, E, W, H, n, hash, mix, clamp } = PK;
const S2 = PW.PLAN.S2;
const FR = [-160, -160, W + 160, H + 160];
const PD = (pts) => "M" + pts.map((p) => `${n(p[0])},${n(p[1])}`).join(" L") + " Z";
const jit = (s, a) => (hash(s) * 2 - 1) * a;

// ---------------------------------------------------------------- the frame context
function ctx(view, t, o) {
  const v = typeof view === "string" ? PW.view(view) : view, cam = PW.camera(v);
  const dawn = clamp(o.dawn ?? PK.dawnAmt());
  const c = { v, cam, t, o, dawn, seed: o.seed ?? 1, items: [], eye: v.C[2], C: v.C,
    lant: o.lantern ?? clamp(1 - dawn / 0.6), moon: o.moon ?? (dawn > 0.5 ? 0.25 : 0.9),
    packed: (o.stall ?? (dawn >= 0.5 ? "packed" : "open")) === "packed", frontZ: o.frontZ ?? (v.name === "s2-lane-track" || v.yaw === 90 ? 300 : 240), lights: [], pools: [] };
  c.P = (x, y, h) => cam.project([x, y, h]);
  c.z = (x, y, h) => cam.depth([x, y, h]);
  return c;
}
const add = (c, z, layer, svg) => { if (svg) c.items.push({ z, layer, svg }); };
const vis = (pts) => { if (pts.length < 3) return false; let a = 1e9, b = -1e9, d = 1e9, e = -1e9; for (const p of pts) { a = Math.min(a, p[0]); b = Math.max(b, p[0]); d = Math.min(d, p[1]); e = Math.max(e, p[1]); }
  return !(b < -80 || a > W + 80 || e < -80 || d > H + 80 || (b - a < 0.5 && e - d < 0.5)); };
// a filled 3D polygon (clipped at the camera plane); o { a, wob, per, seed, tex: [cols, count, dabCount, dabLen] }
function poly(c, P3, fill, o = {}) {
  let pts = c.cam.poly(P3); if (!vis(pts)) return "";
  if (o.wob) pts = PK.wob(pts, o.seed ?? 1, o.wob, o.per ?? 70).map((p) => [p.x, p.y]);
  let s = `<path d="${PD(pts)}" fill="${fill}"${o.a != null ? ` opacity="${n(o.a)}"` : ""}/>`;
  if (o.tex) {
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), box = [Math.max(FR[0], Math.min(...xs)), Math.max(FR[1], Math.min(...ys)), Math.min(FR[2], Math.max(...xs)), Math.min(FR[3], Math.max(...ys))];
    if (box[2] - box[0] > 6 && box[3] - box[1] > 6) {
      const id = PK.uid("c"), [cols, np = 3, nd = 0, dl = 30, pa = 0.3] = o.tex, sd = o.seed ?? 1;
      // tiles of <= 260 px so a big near surface gets many small tone patches, not one huge ellipse
      const nx = Math.max(1, Math.ceil((box[2] - box[0]) / 260)), ny = Math.max(1, Math.ceil((box[3] - box[1]) / 260)); let tx = "";
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const cb = [box[0] + (box[2] - box[0]) * i / nx, box[1] + (box[3] - box[1]) * j / ny, box[0] + (box[2] - box[0]) * (i + 1) / nx, box[1] + (box[3] - box[1]) * (j + 1) / ny], k = sd + (i * 7 + j * 13) * 11;
        tx += PK.patches(cb, cols, k, nx * ny > 1 ? 1 : np, pa) + (nd ? PK.dabs(cb, Math.max(2, Math.round(nd / (nx * ny) + 1)), k + 5, cols, dl, Math.max(2, dl / 6), 0.35) : ""); }
      s += `<clipPath id="${id}"><path d="${PD(pts)}"/></clipPath><g clip-path="url(#${id})">${tx}</g>`;
    }
  }
  return s;
}
// a wall plane: pt(u, h, out) with u along du, out along the inward normal nr
function facade(P0, du, nr) {
  const pt = (u, h, out = 0) => [P0[0] + du[0] * u + nr[0] * out, P0[1] + du[1] * u + nr[1] * out, h];
  return { pt, rect: (u0, u1, h0, h1, out = 0) => [pt(u0, h0, out), pt(u1, h0, out), pt(u1, h1, out), pt(u0, h1, out)], du, nr, P0 };
}
const shade = (col, k, seed) => mix(col, k > 0 ? PK.INK : "#ffffff", Math.abs(k) * (0.5 + 0.5 * hash(seed)));

// ---------------------------------------------------------------- sky + ground
function sky(c) {
  const id = PK.uid("sk"), cl = c.dawn > 0.3 ? [[80, 520, 380, 36], [560, 340, 420, 30], [250, 700, 520, 40], [760, 640, 300, 28]] : [[120, 360, 420, 30], [640, 520, 380, 26]];
  let s = `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="1150">${[[0, M.sky0], [0.45, mix(M.sky0, M.sky1, 0.55)], [0.8, M.sky1], [1, M.sky2]].map(([o, k]) => `<stop offset="${o}" stop-color="${k}"/>`).join("")}</linearGradient></defs><rect width="${W}" height="${H}" fill="${M.sky0}"/><rect width="${W}" height="1150" fill="url(#${id})"/>`;
  cl.forEach(([x, y, w, hh], i) => { const pts = Array.from({ length: 12 }, (_, j) => { const a = j / 12 * Math.PI * 2; return { x: x + Math.cos(a) * w * (1 + jit(c.seed * 7 + i * 13 + j, 0.12)), y: y + Math.sin(a) * hh * (1 + jit(c.seed * 5 + i * 11 + j, 0.2)) }; });
    s += `<path d="${PK.smoothPath(pts, true, 0.5)}" fill="${mix(M.sky1, M.sky2, 0.5)}" opacity="${n(c.dawn > 0.3 ? 0.42 : 0.2)}"/>`; });
  return s;
}
function ground(c) {
  const sq = S2.SQUARE, ln = S2.LANE, L = 4200;
  const outline = [[sq.x[0], 0, 0], [sq.x[1], 0, 0], [sq.x[1], 900, 0], [ln.x[1], 900, 0], [ln.x[1], L, 0], [ln.x[0], L, 0], [ln.x[0], 900, 0], [sq.x[0], 900, 0]];
  let s = poly(c, outline, M.lane, { seed: 3, tex: [[M.laneT, M.laneL, M.lane], 8, 0, 0, 0.11] });
  // slabs: cross joints every 120 cm in the lane, every 150 in the square, a centre seam; puddles
  const line = (a, b, w, col, al) => { const d = Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1]) ? [0, w / 2, 0] : [w / 2, 0, 0]; return poly(c, [[a[0] - d[0], a[1] - d[1], 0], [b[0] - d[0], b[1] - d[1], 0], [b[0] + d[0], b[1] + d[1], 0], [a[0] + d[0], a[1] + d[1], 0]], col, { a: al }); };
  for (let y = 960; y < L; y += 120) s += line([ln.x[0], y + jit(y, 14), 0], [ln.x[1], y + jit(y + 1, 14), 0], 2.5, M.laneL, 0.45);
  s += line([0, 900, 0], [0, L, 0], 2.5, M.laneL, 0.35);
  for (let y = 60; y < 900; y += 150) s += line([sq.x[0], y + jit(y, 12), 0], [sq.x[1], y + jit(y + 2, 12), 0], 2.5, M.laneL, 0.4);
  for (const x of [-210, 0, 210]) s += line([x, 0, 0], [x, 900, 0], 2.5, M.laneL, 0.3);
  const pud = [[-60, 1500, 60, 22], [70, 2600, 50, 18], [-80, 3300, 55, 20], [-150, 640, 90, 40], [120, 820, 80, 36]];
  pud.forEach(([x, y, rx, ry], i) => { const ring = Array.from({ length: 12 }, (_, j) => { const a = j / 12 * Math.PI * 2, k = 1 + jit(i * 31 + j, 0.14); return [x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k, 0]; });
    s += poly(c, ring, M.sky1, { a: 0.5 }) + poly(c, ring.map(([a, b]) => [x + (a - x) * 0.55, y + (b - y) * 0.5 - 0, 0]), M.sky2, { a: 0.3 }); });
  return s;
}

// ---------------------------------------------------------------- shop bays, roofs, boards
function roofAndEave(c, F, u0, u1, h, seed, out = 60) {
  let s = poly(c, [F.pt(u0, h, 0), F.pt(u1, h, 0), F.pt(u1, h - 12, out), F.pt(u0, h - 12, out)], M.shutterL);   // eave underside
  s += poly(c, F.rect(u0, u1, h - 14, h + 12, out), M.tile, { seed, tex: [[M.tileT, M.tileL], 2, 10, 24, 0.3] });                                    // front board
  for (let u = u0 + 8; u < u1; u += 22) s += poly(c, F.rect(u - 5, u + 5, h + 2, h + 14, out + 1), M.tileL, { a: 0.8 });                                // end tiles
  const top = h + 96;
  s += poly(c, [F.pt(u0, h + 12, out), F.pt(u1, h + 12, out), F.pt(u1, top, -110), F.pt(u0, top, -110)], M.tileT, { seed: seed + 3, tex: [[M.tile, M.tileL, M.tileT], 3, 14, 26, 0.28] });
  for (let u = u0 + 6; u < u1; u += 17) s += poly(c, [F.pt(u - 1.6, h + 12, out), F.pt(u + 1.6, h + 12, out), F.pt(u + 1.6, top, -110), F.pt(u - 1.6, top, -110)], M.tileL, { a: 0.55 });
  s += poly(c, [F.pt(u0, h + 12, out), F.pt(u1, h + 12, out), F.pt(u1, h + 17, out - 2), F.pt(u0, h + 17, out - 2)], mix(M.tile, E.moon, 0.45), { a: 0.7 * c.moon });   // moon rim along the eave
  return s;
}
function bay(c, F, u0, u1, kind, seed, side) {
  const w = u1 - u0, R = (a, b, h0, h1, out = 0) => F.rect(a, b, h0, h1, out);
  let s = poly(c, R(u0, u1, 0, 300), M.plaster, { seed, wob: 1.2, tex: [[M.plasterT, M.shutterT, M.plasterL], 4, 14, 40, 0.22] });                                            // wall
  s += poly(c, R(u0, u1, 0, 22), M.laneL, { a: 0.7 });                                                                                         // plinth
  if (kind === "shutter" || kind === "gate") {
    const N = Math.round((w - 30) / 32), pw = (w - 30) / N;
    for (let i = 0; i < N; i++) { const a = u0 + 15 + i * pw, top = 244 + jit(seed + i, 5);
      s += poly(c, R(a + 0.8, a + pw - 0.8, 0, top), i % 3 === 0 ? M.shutterT : i % 3 === 1 ? M.shutter : mix(M.shutter, M.shutterL, 0.25), { seed: seed + i, wob: 0.8, per: 90 });
      s += poly(c, R(a + 0.4, a + 1.6, 0, top), M.shutterL, { a: 0.6 }); }
    for (const [h0, h1] of [[56, 68], [168, 180]]) s += poly(c, R(u0 + 12, u1 - 12, h0, h1, 2), M.shutterL);
    const mid = (u0 + u1) / 2;
    s += poly(c, R(mid - 22, mid + 22, 112, 124, 3), M.shutterL) + poly(c, R(mid - 1, mid + 1, 124, 150, 3), M.bell, { a: 0.7 });
    if (kind === "gate") { s += poly(c, R(mid - 60, mid + 60, 0, 250, 4), M.shutterL, { seed, tex: [[M.shutterT, M.shutter], 3, 6, 26, 0.3] });
      for (let i = -2; i <= 2; i++) for (const hh of [60, 110, 160, 210]) s += poly(c, R(mid + i * 22 - 3, mid + i * 22 + 3, hh - 3, hh + 3, 6), M.bell, { a: 0.55 });
      s += poly(c, R(mid - 1.2, mid + 1.2, 0, 250, 6), M.templeIn, { a: 0.8 }); }
  } else if (kind === "paper") {
    s += poly(c, R(u0 + 10, u1 - 10, 0, 92), M.shutter, { seed, tex: [[M.shutterT, M.shutterL], 3, 8, 26, 0.3] });
    const a = u0 + w * 0.2, b = u1 - w * 0.2, pc = mix(M.paper, M.shutter, 0.5);
    s += poly(c, R(a - 8, b + 8, 98, 232, 2), M.shutterL) + poly(c, R(a, b, 106, 224, 4), pc);
    for (let i = 1; i < 6; i++) { const u = a + (b - a) * i / 6; s += poly(c, R(u - 1.3, u + 1.3, 106, 224, 5), M.shutterL, { a: 0.8 }); }
    for (let j = 1; j < 4; j++) { const hh = 106 + 118 * j / 4; s += poly(c, R(a, b, hh - 1.3, hh + 1.3, 5), M.shutterL, { a: 0.8 }); }
  } else if (kind === "open") {
    s += poly(c, R(u0 + 14, u1 - 14, 0, 238, 2), M.shutterL) + poly(c, R(u0 + 22, u1 - 22, 0, 226, 4), M.templeIn);
    s += poly(c, R(u0 + 22, u1 - 22, 84, 96, 12), M.shutter, { seed, tex: [[M.shutterT], 2, 4, 20, 0.3] });                                   // counter plank
    for (let i = 0; i < 3; i++) { const u = u0 + 40 + i * (w - 80) / 2; s += poly(c, R(u - 7, u + 7, 100, 128, 14), mix(M.basket, M.templeIn, 0.5), { a: 0.9 }); }
    s += poly(c, R(u0 + 30, u1 - 30, 168, 174, 3), M.shutterL, { a: 0.9 });
    for (let i = 0; i < 4; i++) { const u = u0 + 50 + i * (w - 100) / 3; s += poly(c, R(u - 2, u + 2, 130 + 10 * (i % 2), 172, 6), M.heap, { a: 0.8 }) + poly(c, R(u - 6, u + 6, 112 + 10 * (i % 2), 134 + 10 * (i % 2), 6), mix(M.cloth, M.templeIn, 0.5), { a: 0.85 }); }
  }
  for (const u of [u0, u1]) s += poly(c, R(u - 8, u + 8, 0, 262, 6), M.shutterL, { wob: 0.6 });                                                  // posts
  s += poly(c, R(u0, u1, 250, 264, 8), M.shutterL, { a: 0.95 });                                                                              // lintel
  if (kind !== "gate") { const a = u0 + w / 2 - 28, b = a + 56; s += poly(c, R(a - 5, b + 5, 272, 296, 2), M.shutterL) + poly(c, R(a, b, 276, 292, 3), mix(M.paper, M.shutter, 0.55), { a: 0.7 }); s += poly(c, R(a + 27, a + 29, 276, 292, 4), M.shutterL, { a: 0.8 }); }
  s += roofAndEave(c, F, u0 - 4, u1 + 4, 300, seed);
  return s;
}
const KINDS = ["shutter", "paper", "shutter", "open", "shutter", "gate", "paper", "shutter", "open", "shutter", "paper"];
function bays(c) {
  const defs = [
    { P0: [-170, 900, 0], du: [0, 1, 0], nr: [1, 0, 0], len: 3300, side: -1, key: "LW" },
    { P0: [170, 900, 0], du: [0, 1, 0], nr: [-1, 0, 0], len: 3300, side: 1, key: "LE" },
    { P0: [-420, 0, 0], du: [0, 1, 0], nr: [1, 0, 0], len: 900, side: -1, key: "SW" },
    { P0: [420, 0, 0], du: [0, 1, 0], nr: [-1, 0, 0], len: 900, side: 1, key: "SE" },
    { P0: [-420, 900, 0], du: [1, 0, 0], nr: [0, -1, 0], len: 250, side: 0, key: "MW" },
    { P0: [170, 900, 0], du: [1, 0, 0], nr: [0, -1, 0], len: 250, side: 0, key: "ME" },
    { P0: [-170, 4200, 0], du: [1, 0, 0], nr: [0, -1, 0], len: 340, side: 0, key: "END" },
  ];
  defs.forEach((d, di) => {
    const F = facade(d.P0, d.du, d.nr), nb = Math.max(1, Math.round(d.len / 300)), bw = d.len / nb;
    for (let i = 0; i < nb; i++) {
      const u0 = i * bw, u1 = (i + 1) * bw, mid = F.pt((u0 + u1) / 2, 150, 0), seed = c.seed * 100 + di * 17 + i * 5;
      let kind = KINDS[(di * 3 + i) % KINDS.length]; if (d.key === "SW" && i === 1) kind = "shutter";
      add(c, c.z(mid[0], mid[1], 150) + 1, "back", `<g>${bay(c, F, u0, u1, kind, seed, d.side)}</g>`);
    }
  });
  // the lane's end: the dark gap of a turning, a pale arch
  return;
}

// ---------------------------------------------------------------- generic painted solids
function blob(c, x, y, rx, ry, fill, seed, o = {}) {
  const pts = Array.from({ length: 14 }, (_, j) => { const a = j / 14 * Math.PI * 2, k = 1 + jit(seed * 13 + j, o.j ?? 0.07); return { x: x + Math.cos(a) * rx * k, y: y + Math.sin(a) * ry * k }; });
  const d = PK.smoothPath(pts, true, 0.5), id = PK.uid("b");
  let s = `<path d="${d}" fill="${fill}"/>`;
  if (o.lit !== false) s += `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"><ellipse cx="${n(x - rx * 0.18)}" cy="${n(y - ry * 0.24)}" rx="${n(rx * 0.68)}" ry="${n(ry * 0.62)}" fill="${mix(fill, o.hi ?? E.moon, o.hiA ?? 0.14)}"/><path d="M${n(x - rx * 1.1)},${n(y + ry * 0.55)} Q${n(x)},${n(y + ry * 0.3)} ${n(x + rx * 1.1)},${n(y + ry * 0.6)} L${n(x + rx * 1.1)},${n(y + ry * 1.2)} L${n(x - rx * 1.1)},${n(y + ry * 1.2)} Z" fill="${PK.INK}" opacity="0.22"/></g>`;
  return s;
}
// 3 dark fold strokes across a rag / sack lump
const folds = (x, y, rx, ry, sd) => [0, 1, 2].map((k) => `<path d="M${n(x - rx * (0.6 - 0.5 * hash(sd + k)))},${n(y - ry * (0.5 - 0.5 * hash(sd + k + 4)))} q${n(rx * 0.5)},${n(ry * (0.3 + 0.4 * hash(sd + k + 8)))} ${n(rx * (0.7 + 0.4 * hash(sd + k + 2)))},${n(ry * (0.2 + 0.6 * hash(sd + k + 6)))}" stroke="${PK.INK}" stroke-width="${n(Math.max(1.5, rx * 0.05))}" stroke-linecap="round" fill="none" opacity="0.3"/>`).join("");
// cylinder basket / barrel / pot: base (x, y, h0), top h1, radii r0 r1 (cm); weave dabs when o.weave
function cyl(c, x, y, h0, h1, r0, r1, fill, o = {}) {
  const q0 = c.P(x, y, h0), q1 = c.P(x, y, h1), hd = Math.max(40, Math.hypot(x - c.C[0], y - c.C[1]));
  if (q0.z < 20) return "";
  const rx0 = r0 * q0.s, rx1 = r1 * q1.s, e0 = clamp(Math.abs(c.eye - h0) / hd, 0.04, 0.9), e1 = clamp(Math.abs(c.eye - h1) / hd, 0.04, 0.9), ry0 = rx0 * e0, ry1 = rx1 * e1;
  const body = `M${n(q1.x - rx1)},${n(q1.y)} L${n(q0.x - rx0)},${n(q0.y)} A${n(rx0)} ${n(ry0)} 0 0 0 ${n(q0.x + rx0)},${n(q0.y)} L${n(q1.x + rx1)},${n(q1.y)} Z`, id = PK.uid("y");
  let s = `<path d="${body}" fill="${fill}"/><clipPath id="${id}"><path d="${body}"/></clipPath><g clip-path="url(#${id})">`;
  s += `<rect x="${n(q0.x - rx0 * 1.1)}" y="${n(Math.min(q1.y, q0.y))}" width="${n(rx0 * 1.1)}" height="${n(Math.abs(q0.y - q1.y) + ry0)}" fill="${mix(fill, E.moon, o.hiA ?? 0.1)}" opacity="0.9"/><rect x="${n(q0.x + rx0 * 0.35)}" y="${n(Math.min(q1.y, q0.y))}" width="${n(rx0 * 0.8)}" height="${n(Math.abs(q0.y - q1.y) + ry0)}" fill="${PK.INK}" opacity="0.26"/>`;
  if (o.weave) { const hh = Math.abs(q0.y - q1.y); for (let i = 0; i < Math.max(4, hh / 7); i++) s += `<path d="M${n(q0.x - rx0)},${n(q1.y + i * 7)} q${n(rx0)},${n(ry0 * 1.4)} ${n(rx0 * 2)},0" stroke="${o.weave}" stroke-width="2" fill="none" opacity="0.5"/>`; }
  for (const f of o.bands ?? []) { const q = c.P(x, y, h0 + (h1 - h0) * f), r = (r0 + (r1 - r0) * f) * q.s; s += `<path d="M${n(q.x - r)},${n(q.y)} A${n(r)} ${n(r * e0)} 0 0 0 ${n(q.x + r)},${n(q.y)}" stroke="${o.bandCol ?? M.shutterL}" stroke-width="${n(Math.max(2, q.s * 3))}" fill="none"/>`; }
  s += `</g>`;
  if (c.eye > h1 - 3) s += `<ellipse cx="${n(q1.x)}" cy="${n(q1.y)}" rx="${n(rx1)}" ry="${n(ry1)}" fill="${o.top ?? PK.INK}" opacity="${o.topA ?? 0.85}"/><ellipse cx="${n(q1.x)}" cy="${n(q1.y)}" rx="${n(rx1)}" ry="${n(ry1)}" fill="none" stroke="${o.rim ?? mix(fill, "#ffffff", 0.18)}" stroke-width="${n(Math.max(1.5, q1.s * 2))}"/>`;
  return s;
}
// a jar (belly profile), optionally broken (jagged mouth, dark inside)
function jar(c, x, y, h0, Hc, R, fill, seed, broken) {
  const q = c.P(x, y, h0); if (q.z < 20) return "";
  const s0 = q.s, prof = [[0, 0.5], [0.08, 0.78], [0.35, 1], [0.62, 0.9], [0.84, 0.55], [0.96, 0.5]], L = [], Rr = [];
  prof.forEach(([hh, rr]) => { L.push({ x: q.x - rr * R * s0, y: q.y - hh * Hc * s0 }); Rr.push({ x: q.x + rr * R * s0, y: q.y - hh * Hc * s0 }); });
  let top = [];
  if (broken) { const yy = q.y - Hc * s0 * (0.62 + 0.3 * hash(seed)); top = [{ x: q.x + R * 0.45 * s0, y: yy }, { x: q.x + R * 0.2 * s0, y: yy - 14 * s0 }, { x: q.x - R * 0.05 * s0, y: yy + 5 * s0 }, { x: q.x - R * 0.3 * s0, y: yy - 18 * s0 }, { x: q.x - R * 0.7 * s0, y: yy }]; }
  const ring = broken ? [...L.slice(0, 4), { x: q.x - R * 0.8 * s0, y: q.y - Hc * 0.6 * s0 }, ...top.reverse(), { x: q.x + R * 0.8 * s0, y: q.y - Hc * 0.6 * s0 }, ...Rr.slice(0, 4).reverse()] : [...L, ...Rr.reverse()];
  const d = PK.smoothPath(ring, true, broken ? 0.18 : 0.45), id = PK.uid("j");
  let s = `<path d="${d}" fill="${fill}"/><clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"><ellipse cx="${n(q.x - R * 0.3 * s0)}" cy="${n(q.y - Hc * 0.4 * s0)}" rx="${n(R * 0.3 * s0)}" ry="${n(Hc * 0.28 * s0)}" fill="${mix(fill, E.moon, 0.18)}"/><rect x="${n(q.x + R * 0.3 * s0)}" y="${n(q.y - Hc * s0)}" width="${n(R * s0)}" height="${n(Hc * s0)}" fill="${PK.INK}" opacity="0.28"/></g>`;
  if (broken) s += `<path d="${PK.smoothPath(top.concat([{ x: q.x, y: top[2].y + 14 * s0 }]), true, 0.1)}" fill="${M.templeIn}" opacity="0.9"/>`;
  else s += `<ellipse cx="${n(q.x)}" cy="${n(q.y - Hc * 0.96 * s0)}" rx="${n(R * 0.5 * s0)}" ry="${n(R * 0.12 * s0)}" fill="${M.templeIn}"/>`;
  return s;
}

// ---------------------------------------------------------------- lane props along the walls
function props(c) {
  const sd = c.seed;
  const place = (x, y, kind, i) => {
    const z = c.z(x, y, 40), layer = z < c.frontZ ? "front" : "back";
    let s = "";
    if (kind === "barrel") s = cyl(c, x, y, 0, 70, 30, 27, M.shutter, { bands: [0.2, 0.75], top: M.templeIn, hiA: 0.08 });
    else if (kind === "basket") { s = cyl(c, x, y, 0, 46, 26, 36, M.basket, { weave: M.basketT, top: M.templeIn, topA: 0.6, bands: [0.5], bandCol: M.basketT }); s += cyl(c, x + 8, y - 12, 46, 80, 24, 22, M.basketT, { weave: M.basketL, top: M.templeIn, topA: 0.6 }); }
    else if (kind === "jar") s = jar(c, x, y, 0, 76, 34, M.jar, sd * 7 + i, false);
    else if (kind === "crate") { const a = x - 30, b = x + 30; s = poly(c, [[a, y - 30, 0], [b, y - 30, 0], [b, y - 30, 50], [a, y - 30, 50]], M.shutterT, { tex: [[M.shutter, M.shutterL], 2, 6, 24, 0.3] }) + poly(c, [[a, y - 30, 50], [b, y - 30, 50], [b, y + 30, 50], [a, y + 30, 50]], M.shutter, { tex: [[M.shutterT], 2, 6, 24, 0.3] }); }
    else if (kind === "cart") {
      const q = c.P(x, y, 0), s0 = q.s, wr = 44 * s0; if (q.z < 20) return;
      s = `<circle cx="${n(q.x)}" cy="${n(q.y - wr)}" r="${n(wr)}" fill="none" stroke="${M.shutterL}" stroke-width="${n(5 * s0)}"/>` + [0, 1, 2, 3, 4, 5].map((k) => `<path d="M${n(q.x)},${n(q.y - wr)} l${n(Math.cos(k * 1.047) * wr)},${n(Math.sin(k * 1.047) * wr)}" stroke="${M.shutterL}" stroke-width="${n(3 * s0)}"/>`).join("")
        + `<path d="M${n(q.x - 70 * s0)},${n(q.y - wr * 1.15)} L${n(q.x + 70 * s0)},${n(q.y - wr * 1.15)}" stroke="${M.shutterT}" stroke-width="${n(5 * s0)}" stroke-linecap="round"/><rect x="${n(q.x - 38 * s0)}" y="${n(q.y - wr * 1.15 - 34 * s0)}" width="${n(76 * s0)}" height="${n(30 * s0)}" fill="${M.shutter}"/>`;
    }
    add(c, z, layer, s);
  };
  // lane: a prop at the foot of the bays, never in the middle of the walking line (x within 120 of the wall)
  for (let i = 0; i < 12; i++) {
    const side = i % 2 ? 1 : -1, y = 1050 + i * 270 + jit(i + sd, 60), x = side * (170 - 38);
    place(x, y, ["barrel", "basket", "jar", "crate", "basket", "cart"][(i * 5 + 1) % 6], i);
  }
  place(-136, 2060, "jar", 20); place(140, 1500, "barrel", 21);
  // square: sacks and a jar by the shops, not by the stall or the heap
  place(396, 640, "basket", 30); place(-396, 780, "jar", 31); place(380, 830, "crate", 32); place(-380, 130, "barrel", 33);
  // hanging boards: blank painted wood with a painted disc (no writing), face-on along the lane
  const boards = [[-170, 1350, 1], [170, 1950, -1], [-170, 2850, 1], [170, 3450, -1], [-170, 3930, 1], [170, 1180, -1]];
  boards.forEach(([wx, y, sgn], i) => {
    const x0 = wx + sgn * 34, x1 = wx + sgn * 82, a = Math.min(x0, x1), b = Math.max(x0, x1), z = c.z(wx + sgn * 58, y, 230);
    let s = poly(c, [[wx, y, 276], [wx + sgn * 82, y, 276], [wx + sgn * 82, y, 270], [wx, y, 270]], M.shutterL);
    s += poly(c, [[a - 3, y, 196], [b + 3, y, 196], [b + 3, y, 268], [a - 3, y, 268]], M.shutterL) + poly(c, [[a, y, 200], [b, y, 200], [b, y, 264], [a, y, 264]], M.shutterT, { tex: [[M.shutter, M.shutterL], 2, 6, 14, 0.3] });
    const q = c.P((a + b) / 2, y, 232), r = 15 * q.s; if (q.z > 20) s += `<circle cx="${n(q.x)}" cy="${n(q.y)}" r="${n(r)}" fill="${M.charm}" opacity="0.8"/><circle cx="${n(q.x)}" cy="${n(q.y)}" r="${n(r * 0.45)}" fill="none" stroke="${M.shutterL}" stroke-width="${n(Math.max(1.2, r * 0.14))}"/>`;
    add(c, z, z < c.frontZ ? "front" : "back", s);
  });
}

// ---------------------------------------------------------------- lanterns
function lantern(c, x, y, hc, ph, size = 1, key = 0) {
  const sw = Math.sin(c.t * 1.25 + ph) * 4, X = x + sw, q = c.P(X, y, hc), q2 = c.P(x, y, hc + 44);
  if (q.z < 30) return "";
  const rx = 20 * size * q.s, ry = 17 * size * q.s, cx = q.x, cy = q.y, lit = c.lant, ang = Math.sin(c.t * 1.25 + ph + 0.6) * 3, topY = cy - ry - 5 * q.s;
  if (cx < -120 || cx > W + 120 || cy < -120 || cy > H + 120) return "";
  const body = lit > 0.02 ? mix(M.charm, E.lantern, 0.35 + 0.65 * lit) : mix(M.charm, M.shutterL, 0.25), rib = mix(body, PK.INK, 0.45);
  let s = `<g transform="rotate(${n(ang)} ${n(cx)} ${n(topY)})">`;
  s += `<path d="M${n(q2.x)},${n(q2.y)} L${n(cx)},${n(topY - 4 * q.s)}" stroke="${M.shutterL}" stroke-width="${n(Math.max(1.2, q.s * 1.4))}"/>`;
  s += `<rect x="${n(cx - rx * 0.4)}" y="${n(topY - 3 * q.s)}" width="${n(rx * 0.8)}" height="${n(7 * q.s)}" fill="${M.shutterL}"/>`;
  s += `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" fill="${body}"/>`;
  s += `<ellipse cx="${n(cx - rx * 0.12)}" cy="${n(cy - ry * 0.1)}" rx="${n(rx * 0.7)}" ry="${n(ry * 0.72)}" fill="${lit > 0.02 ? mix(E.lanternPool, E.lantern, 0.5) : mix(body, E.moon, 0.1)}" opacity="${n(0.2 + 0.5 * lit)}"/>`;
  for (const k of [-0.62, -0.25, 0.25, 0.62]) s += `<path d="M${n(cx + k * rx * 0.3)},${n(cy - ry)} Q${n(cx + k * rx * 1.25)},${n(cy)} ${n(cx + k * rx * 0.3)},${n(cy + ry)}" stroke="${rib}" stroke-width="${n(Math.max(1.2, q.s * 1.1))}" fill="none" opacity="0.7"/>`;
  s += `<rect x="${n(cx - rx * 0.45)}" y="${n(cy + ry - 2 * q.s)}" width="${n(rx * 0.9)}" height="${n(6 * q.s)}" fill="${M.shutterL}"/>`;
  for (const k of [-0.25, 0, 0.25]) s += `<path d="M${n(cx + k * rx)},${n(cy + ry + 3 * q.s)} q${n(k * rx * 0.2)},${n(14 * q.s)} ${n(k * rx * 0.3 + Math.sin(c.t * 1.5 + ph + k * 5) * 1.5)},${n(26 * q.s)}" stroke="${mix(M.charm, M.shutterL, 0.3)}" stroke-width="${n(Math.max(1.2, 1.8 * q.s))}" fill="none"/>`;
  s += `</g>`;
  if (lit > 0.02) { c.lights.push({ x: cx, y: cy, r: 150 * size * q.s * (0.94 + 0.06 * Math.sin(c.t * 5 + ph * 3)), a: 0.26 * lit, near: q.z }); }
  return s;
}
function lanterns(c) {
  for (const L of S2.LANTERNS) {
    const sq = L.y < 900, x0 = sq ? -420 : -170, x1 = sq ? 420 : 170, hw = sq ? 350 : L.stringH + 13, sag = sq ? 22 : 12, y = L.y;
    const cord = Array.from({ length: 9 }, (_, i) => { const x = x0 + (x1 - x0) * i / 8, u = (x / ((x1 - x0) / 2)); return c.P(x + Math.sin(c.t * 0.9 + y) * 2 * (1 - u * u), y, hw - sag * (1 - u * u)); });
    const zc = c.z(0, y, 340);
    if (cord.every((q) => q.z > 20)) add(c, zc + 4, zc < c.frontZ ? "front" : "back", `<path d="M${cord.map((q) => `${n(q.x)},${n(q.y)}`).join(" L")}" stroke="${M.shutterL}" stroke-width="${n(Math.max(1.4, cord[4].s * 1.8))}" fill="none"/>`);
    L.at.forEach(([x, yy, h], i) => { const ph = y * 0.013 + i * 2.1, s = lantern(c, x, yy, h, ph, 1, i); add(c, c.z(x, yy, h), c.z(x, yy, h) < c.frontZ ? "front" : "back", s); });
    // a warm pool on the ground under the string
    if (c.lant > 0.02) { const q = c.P(0, y, 0), hd = Math.max(60, Math.abs(y - c.C[1])), rx = (sq ? 300 : 230) * q.s, e = clamp(c.eye / hd, 0.1, 0.9);
      if (q.z > 30) c.pools.push({ x: q.x, y: q.y, rx, ry: rx * e, a: 0.34 * c.lant }); }
  }
}

// ---------------------------------------------------------------- the stall
function stall(c) {
  const [cx, cy] = S2.STALL.table.c, [tw, td] = S2.STALL.table.size, th = S2.STALL.table.h, x0 = cx - tw / 2, x1 = cx + tw / 2, y0 = cy - td / 2, y1 = cy + td / 2;
  const T = (x, y, h) => [x, y, h], zt = c.z(cx, cy, th), zf = c.z(cx, y1, 50);
  let b = "", m = "";
  // legs: crossed folding legs front + back, in the table's shadow
  for (const y of [y0 + 4, y1 - 4]) { m += poly(c, [T(x0 + 6, y, 0), T(x0 + 14, y, 0), T(x1 - 4, y, th - 6), T(x1 - 12, y, th - 6)], M.shutterL) + poly(c, [T(x1 - 6, y, 0), T(x1 - 14, y, 0), T(x0 + 4, y, th - 6), T(x0 + 12, y, th - 6)], M.shutterL); }
  // cloth: top + front + sides, plain cloud print
  m += poly(c, [T(x0 - 2, y0, th + 2), T(x1 + 2, y0, th + 2), T(x1 + 2, y1 + 2, th + 2), T(x0 - 2, y1 + 2, th + 2)], mix(M.cloth, M.shutterL, 0.2), { tex: [[M.clothT, M.cloud], 3, 8, 22, 0.25] });
  m += poly(c, [T(x0 - 2, y1 + 2, th + 2), T(x1 + 2, y1 + 2, th + 2), T(x1 + 2, y1 + 3, 34), T(x0 - 2, y1 + 3, 34)], mix(M.cloth, M.shutterL, 0.28), { wob: 1, per: 30, tex: [[M.clothT, M.cloth], 2, 10, 20, 0.2] });
  m += poly(c, [T(x1 + 2, y0, th + 2), T(x1 + 3, y1 + 2, th + 2), T(x1 + 3, y1 + 3, 40), T(x1 + 3, y0, 40)], mix(M.cloth, M.shutterL, 0.25));
  m += poly(c, [T(x0 - 3, y0, th + 2), T(x0 - 3, y1 + 2, th + 2), T(x0 - 3, y1 + 3, 40), T(x0 - 3, y0, 40)], mix(M.cloth, M.shutterL, 0.4));
  // cloud print: a row of two-loop clouds across the front cloth + the sides
  const cloud = (xc, yc, hc, sz, f) => { const q = c.P(xc, yc, hc); if (q.z < 20) return ""; const r = sz * q.s; return `<path d="M${n(q.x - r * 1.6)},${n(q.y + r * 0.4)} a${n(r * 0.6)},${n(r * 0.6)} 0 1 1 ${n(r * 0.9)},${n(-r * 0.8)} a${n(r * 0.8)},${n(r * 0.8)} 0 1 1 ${n(r * 1.4)},${n(r * 0.1)} a${n(r * 0.6)},${n(r * 0.6)} 0 1 1 ${n(r * 0.8)},${n(r * 0.7)} Z" fill="none" stroke="${f}" stroke-width="${n(Math.max(1.5, r * 0.22))}" stroke-linejoin="round" opacity="0.75"/>`; };
  for (let i = 0; i < 4; i++) m += cloud(x0 + 18 + i * 31, y1 + 3.5, 62, 6, M.cloud);
  for (let i = 0; i < 2; i++) m += cloud(x0 + 36 + i * 55, y1 + 3.5, 46, 4.5, M.cloud);
  // the lamp: a small oil dish with a flame, the stall's own warm light (the candle on the table)
  const lampP = c.P(x1 - 14, cy + 6, th + 4), lampZ = c.z(x1 - 14, cy, th);
  const fl = 0.9 + 0.1 * Math.sin(c.t * 9) * Math.sin(c.t * 5.3);
  if (lampP.z > 20) { const sc = lampP.s; m += `<ellipse cx="${n(lampP.x)}" cy="${n(lampP.y)}" rx="${n(8 * sc)}" ry="${n(3 * sc)}" fill="${M.bell}"/><ellipse cx="${n(lampP.x)}" cy="${n(lampP.y - 2 * sc)}" rx="${n(6 * sc)}" ry="${n(2 * sc)}" fill="${M.templeIn}" opacity="0.8"/>`;
    if (c.lant > 0.02) m += `<path d="M${n(lampP.x - 2.2 * sc)},${n(lampP.y - 2 * sc)} q${n(-1 * sc)},${n(-6 * sc * fl)} ${n(2.2 * sc)},${n(-12 * sc * fl)} q${n(3.4 * sc)},${n(6 * sc * fl)} ${n(2.2 * sc)},${n(12 * sc * fl)} Z" fill="${E.lamp}"/>` + `<ellipse cx="${n(lampP.x)}" cy="${n(lampP.y - 5 * sc)}" rx="${n(1.3 * sc)}" ry="${n(3.4 * sc)}" fill="${mix(E.lamp, "#ffffff", 0.35)}"/>`;
    if (c.lant > 0.02) c.lights.push({ x: lampP.x, y: lampP.y - 6 * sc, r: 120 * sc, a: 0.16 * c.lant * fl, near: lampP.z });
    if (c.lant > 0.02) { const g = c.P(cx, cy + 40, 0), hd = Math.max(60, Math.hypot(cx - c.C[0], cy - c.C[1])), rx = 150 * g.s; c.pools.push({ x: g.x, y: g.y, rx, ry: rx * clamp(c.eye / hd, 0.1, 0.9), a: 0.34 * c.lant * fl }); } }
  // bells: three bronze bells on a bracket at the west end, charms stacked + standing (red paper, drawn circles, no writing)
  const bellsOn = !c.packed;
  const bell = (x, y, h, sz) => { const q = c.P(x, y, h); if (q.z < 20) return ""; const r = sz * q.s; return `<path d="M${n(q.x)},${n(q.y - r * 2.2)} l0,${n(r * 0.8)}" stroke="${M.shutterL}" stroke-width="${n(Math.max(1, r * 0.2))}"/><path d="M${n(q.x - r * 0.45)},${n(q.y - r * 1.4)} Q${n(q.x - r * 0.4)},${n(q.y - r * 1.9)} ${n(q.x)},${n(q.y - r * 1.9)} Q${n(q.x + r * 0.4)},${n(q.y - r * 1.9)} ${n(q.x + r * 0.45)},${n(q.y - r * 1.4)} L${n(q.x + r)},${n(q.y)} Q${n(q.x)},${n(q.y + r * 0.35)} ${n(q.x - r)},${n(q.y)} Z" fill="${M.bell}"/><ellipse cx="${n(q.x)}" cy="${n(q.y)}" rx="${n(r)}" ry="${n(r * 0.22)}" fill="${M.templeIn}" opacity="0.7"/><path d="M${n(q.x - r * 0.62)},${n(q.y - r * 1.15)} l${n(r * 0.1)},${n(r * 0.8)}" stroke="${mix(M.bell, "#ffffff", 0.3)}" stroke-width="${n(Math.max(1, r * 0.2))}" opacity="0.6"/>`; };
  const charm = (x, y, h, wc, hc, k) => { const q0 = c.P(x - wc / 2, y, h), q1 = c.P(x + wc / 2, y, h + hc); if (q0.z < 20) return ""; const w = q1.x - q0.x, hh = q0.y - q1.y, cxm = (q0.x + q1.x) / 2, cym = (q0.y + q1.y) / 2, r = Math.min(w, hh) * 0.3;
    let s = `<rect x="${n(q0.x)}" y="${n(q1.y)}" width="${n(w)}" height="${n(hh)}" fill="${M.charm}"/><rect x="${n(q0.x)}" y="${n(q1.y)}" width="${n(w * 0.22)}" height="${n(hh)}" fill="${mix(M.charm, E.moon, 0.12)}" opacity="0.7"/>`;
    s += `<circle cx="${n(cxm)}" cy="${n(cym - hh * 0.12)}" r="${n(r)}" fill="none" stroke="${PK.INK}" stroke-width="${n(Math.max(1, r * 0.2))}"/><circle cx="${n(cxm)}" cy="${n(cym - hh * 0.12)}" r="${n(r * 0.5)}" fill="none" stroke="${PK.INK}" stroke-width="${n(Math.max(1, r * 0.18))}"/><circle cx="${n(cxm)}" cy="${n(cym - hh * 0.12)}" r="${n(Math.max(1, r * 0.14))}" fill="${PK.INK}"/>`;
    if (k % 2) s += `<circle cx="${n(cxm)}" cy="${n(cym + hh * 0.3)}" r="${n(r * 0.45)}" fill="none" stroke="${PK.INK}" stroke-width="${n(Math.max(1, r * 0.16))}"/>`; return s; };
  if (bellsOn) {
    m += `<path d="M${n(c.P(x0 + 6, cy, th).x)},${n(c.P(x0 + 6, cy, th).y)} L${n(c.P(x0 + 6, cy, th + 32).x)},${n(c.P(x0 + 6, cy, th + 32).y)} L${n(c.P(x0 + 40, cy, th + 32).x)},${n(c.P(x0 + 40, cy, th + 32).y)}" stroke="${M.shutterL}" stroke-width="${n(Math.max(2, c.P(cx, cy, th).s * 2.4))}" fill="none"/>`;
    m += bell(x0 + 14, cy, th + 28, 5) + bell(x0 + 26, cy, th + 28, 4.4) + bell(x0 + 38, cy, th + 28, 5);
    for (let i = 0; i < 3; i++) m += charm(cx - 20 + i * 20, y1 - 12 + i * 2, th + 3, 8, 24, i);
    m += poly(c, [T(cx - 12, y1 - 22, th + 3), T(cx + 8, y1 - 22, th + 3), T(cx + 8, y1 - 8, th + 6), T(cx - 12, y1 - 8, th + 6)], M.charm, { a: 0.9 });
  } else { m += poly(c, [T(x0 + 10, y0 + 12, th + 3), T(x0 + 56, y0 + 12, th + 3), T(x0 + 56, y1 - 16, th + 9), T(x0 + 10, y1 - 16, th + 9)], M.cloth, { tex: [[M.clothT], 2, 6, 18, 0.3] }); }
  // charm rack at the east end (beside the Taoist): post + arm + hanging charms; packed = bare
  const rx = x1 + 22, ry = cy + 18;
  b += poly(c, [T(rx - 2.5, ry, 0), T(rx + 2.5, ry, 0), T(rx + 2.5, ry, 150), T(rx - 2.5, ry, 150)], M.shutterL) + poly(c, [T(rx - 36, ry, 146), T(rx + 4, ry, 146), T(rx + 4, ry, 151), T(rx - 36, ry, 151)], M.shutterL);
  if (!c.packed) for (let i = 0; i < 5; i++) { const xx = rx - 32 + i * 7, cqs = c.P(xx, ry, 148); if (cqs.z > 20) b += `<path d="M${n(cqs.x)},${n(cqs.y)} l0,${n(6 * cqs.s)}" stroke="${M.shutterL}" stroke-width="1.2"/>` + charm(xx, ry, 148 - 6 - 26 - 5 * ((i * 3) % 2), 6.5, 26, i + 1); }
  // behind him: the scroll with painted mountains on the west wall, a bundle + carrying pole + two baskets (packing up)
  const sx = -420, sy = 380, sz = c.z(sx, sy, 150), Sc = (u, hh, o = 0) => [sx + o, sy + u, hh];
  b += poly(c, [Sc(-34, 214, 1), Sc(34, 214, 1), Sc(34, 214, 1), Sc(-34, 214, 1)], M.shutterL);
  b += poly(c, [Sc(-38, 90, 3), Sc(38, 90, 3), Sc(38, 214, 3), Sc(-38, 214, 3)], M.cloth) + poly(c, [Sc(-30, 100, 4), Sc(30, 100, 4), Sc(30, 202, 4), Sc(-30, 202, 4)], M.scroll);
  const mt = (u0, h0, uu, hh, col) => poly(c, [Sc(u0 - uu, h0, 5), Sc(u0 - uu * 0.3, h0 + hh, 5), Sc(u0 + uu * 0.1, h0 + hh * 0.7, 5), Sc(u0 + uu * 0.5, h0 + hh * 1.05, 5), Sc(u0 + uu, h0, 5)], col);
  b += mt(-8, 104, 26, 44, mix(M.scroll, M.cloud, 0.35)) + mt(14, 104, 22, 34, mix(M.scroll, M.cloud, 0.65)) + mt(0, 104, 34, 20, mix(M.cloud, M.shutterL, 0.4));
  b += poly(c, [Sc(-12, 176, 5), Sc(-2, 176, 5), Sc(-2, 186, 5), Sc(-12, 186, 5)], M.charm, { a: 0.7 });
  b += poly(c, [Sc(-38, 86, 6), Sc(38, 86, 6), Sc(38, 92, 6), Sc(-38, 92, 6)], M.shutterL);
  if (c.packed || true) {
    const bq = c.P(-330, 395, 0); if (bq.z > 20) { b += blob(c, bq.x, bq.y - 22 * bq.s, 24 * bq.s, 22 * bq.s, M.cloth, 7, { hiA: 0.16 }) + `<path d="M${n(bq.x - 22 * bq.s)},${n(bq.y - 22 * bq.s)} Q${n(bq.x)},${n(bq.y - 8 * bq.s)} ${n(bq.x + 22 * bq.s)},${n(bq.y - 24 * bq.s)}" stroke="${M.shutterL}" stroke-width="${n(3 * bq.s)}" fill="none"/>`; }
    b += cyl(c, -392, 440, 0, 44, 20, 26, M.basket, { weave: M.basketT, top: M.templeIn, topA: 0.6 });
    b += poly(c, [T(-402, 452, 0), T(-399, 452, 0), T(-399, 452, 210), T(-402, 452, 210)], M.shutterT);
  }
  add(c, zt + 3, "mid", `<g>${m}</g>`); add(c, zt + 30, "back", `<g>${b}</g>`);
  void zf;
}

// ---------------------------------------------------------------- the heap
function heap(c) {
  const [hx, hy] = S2.HEAP.c, [sx, sy] = S2.HEAP.size, top = S2.HEAP.h, zc = c.z(hx, hy, 30), items = [];
  // body silhouette = hull of rings (ground ring, mid ring, top pad)
  const ring = (rx, ry, hh, k) => Array.from({ length: k }, (_, i) => { const a = i / k * Math.PI * 2, j = 1 + jit(i * 7 + 3, 0.09); return c.P(hx + Math.cos(a) * rx * j, hy + Math.sin(a) * ry * j, hh); });
  const pts = [...ring(sx / 2, sy / 2, 0, 18), ...ring(sx * 0.36, sy * 0.38, top * 0.6, 14), ...ring(sx * 0.22, sy * 0.24, top, 10)];
  if (pts.some((q) => q.z < 20)) return;
  const hull = (P) => { const p = P.map((q) => [q.x, q.y]).sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
    for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
    for (const q of p.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
    return lo.slice(0, -1).concat(up.slice(0, -1)); };
  const hp = hull(pts), d = PK.smoothPath(PK.wob(hp, c.seed * 9 + 1, 4, 40), true, 0.5), id = PK.uid("h");
  const xs = hp.map((p) => p[0]), ys = hp.map((p) => p[1]), box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  let body = `<path d="${d}" fill="${M.heap}"/><clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${PK.patches(box, [M.heapT, M.heapL, M.basket, M.cloth], c.seed + 4, 7, 0.32)}${PK.dabs(box, 26, c.seed + 8, [M.heapL, M.heapT, M.shutterL], 22, 4, 0.4)}<rect x="${n(box[0])}" y="${n((box[1] + box[3]) / 2 + (box[3] - box[1]) * 0.15)}" width="${n(box[2] - box[0])}" height="${n((box[3] - box[1]))}" fill="${PK.INK}" opacity="0.2"/></g>`;
  add(c, zc + 2, "back", body);
  const put = (x, y, hh, svg, hTop, k = 0) => { const z = c.z(x, y, hh); items.push({ z: z + k, layer: z < zc - 14 && hTop <= 52 ? "mid" : "back", svg }); };
  // sack / rag lumps
  const lumps = [[-48, -22, 22, 30, 18, M.basketT], [-10, -34, 20, 26, 16, M.cloth], [30, -26, 24, 32, 20, M.heapL], [52, 6, 18, 24, 16, mix(M.charm, M.heapL, 0.6)], [-44, 20, 16, 22, 15, M.heapL], [-16, 30, 14, 20, 14, mix(M.cloth, M.heap, 0.4)], [26, 34, 15, 22, 15, M.basketT], [-28, -4, 40, 28, 18, M.heap], [10, 6, 46, 32, 20, M.heapT], [-4, -12, 56, 24, 12, mix(M.charm, M.heapL, 0.55)]];
  lumps.forEach(([dx, dy, hh, rx, ry, col], i) => { const q = c.P(hx + dx, hy + dy, hh); if (q.z > 20) put(hx + dx, hy + dy, hh, blob(c, q.x, q.y, rx * q.s, ry * q.s * 0.92, col, c.seed * 5 + i, { hiA: 0.2, j: 0.16 }) + folds(q.x, q.y, rx * q.s, ry * q.s, c.seed * 3 + i), hh + ry, 0); });
  // baskets: standing, toppled, one on top with a hole
  put(hx + 54, hy + 52, 0, cyl(c, hx + 54, hy + 52, 0, 34, 20, 27, M.basket, { weave: M.basketT, top: M.templeIn, topA: 0.5 }), 34, 6);
  put(hx - 62, hy + 40, 0, cyl(c, hx - 62, hy + 40, 0, 30, 18, 24, M.basketT, { weave: M.basketL, top: M.templeIn, topA: 0.5 }), 30, 6);
  put(hx - 50, hy - 36, 22, cyl(c, hx - 50, hy - 36, 22, 54, 16, 22, M.basket, { weave: M.basketT, top: M.templeIn, topA: 0.5 }), 54, 1);
  { const q = c.P(hx + 6, hy + 62, 14); if (q.z > 20) put(hx + 6, hy + 62, 14, `<g>${blob(c, q.x, q.y, 28 * q.s, 15 * q.s, M.basket, c.seed + 71, { hiA: 0.16 })}<ellipse cx="${n(q.x + 22 * q.s)}" cy="${n(q.y)}" rx="${n(6 * q.s)}" ry="${n(13 * q.s)}" fill="${M.templeIn}" opacity="0.85"/>${PK.dabs([q.x - 24 * q.s, q.y - 10 * q.s, q.x + 18 * q.s, q.y + 10 * q.s], 8, c.seed + 3, [M.basketT], 12 * q.s, 2, 0.5)}</g>`, 28, 7); }
  // broken jars + shards
  put(hx - 78, hy + 6, 0, jar(c, hx - 78, hy + 6, 0, 52, 22, M.jar, c.seed + 2, true), 52, 3);
  put(hx + 30, hy - 56, 36, jar(c, hx + 30, hy - 56, 36, 44, 18, mix(M.jar, M.heapT, 0.4), c.seed + 9, true), 80, 0);
  put(hx + 76, hy - 6, 0, jar(c, hx + 76, hy - 6, 0, 40, 20, mix(M.jar, M.plum, 0.3), c.seed + 12, false), 40, 3);
  for (let i = 0; i < 9; i++) { const x = hx - 90 + hash(c.seed + i * 3) * 190, y = hy + 40 + hash(c.seed + i * 3 + 1) * 70, q = c.P(x, y, 0); if (q.z > 20) { const r = (3 + 4 * hash(c.seed + i)) * q.s; put(x, y, 0, `<path d="M${n(q.x - r * 1.5)},${n(q.y)} L${n(q.x)},${n(q.y - r * 1.1)} L${n(q.x + r * 1.4)},${n(q.y - r * 0.1)} L${n(q.x + r * 0.5)},${n(q.y + r * 0.6)} Z" fill="${i % 2 ? M.jar : M.jarT}"/>`, 5, 0); } }
  // a broken cart wheel leaning on the east side, a few sticks and a snapped broom
  { const q = c.P(hx + 92, hy + 18, 0), r = 36 * q.s; if (q.z > 20) put(hx + 92, hy + 18, 0, `<g opacity="0.95"><circle cx="${n(q.x)}" cy="${n(q.y - r)}" r="${n(r)}" fill="none" stroke="${M.shutter}" stroke-width="${n(4 * q.s)}"/>${[0, 1, 2, 3, 4].map((k) => `<path d="M${n(q.x)},${n(q.y - r)} l${n(Math.cos(k * 1.4 + 0.3) * r)},${n(Math.sin(k * 1.4 + 0.3) * r)}" stroke="${M.shutterT}" stroke-width="${n(2.6 * q.s)}"/>`).join("")}<circle cx="${n(q.x)}" cy="${n(q.y - r)}" r="${n(5 * q.s)}" fill="${M.shutterL}"/></g>`, 70, 5); }
  for (let i = 0; i < 4; i++) { const q = c.P(hx - 40 + i * 24, hy + 8, 56 + (i % 2) * 6), q2 = c.P(hx - 40 + i * 20 + (i - 2) * 12, hy + 8, 112 - i * 4); if (q.z > 20) put(hx - 40 + i * 20, hy + 8, 56, `<path d="M${n(q.x)},${n(q.y)} L${n(q2.x)},${n(q2.y)}" stroke="${i % 2 ? M.shutterT : M.basketT}" stroke-width="${n(Math.max(1.2, 1.3 * q.s))}" stroke-linecap="round"/>`, 56, 8); }
  // rags: a pad of straw + cloth on top where he sits / lies
  { const q = c.P(hx, hy, top), r = 52 * q.s; if (q.z > 20) items.push({ z: zc - 3, layer: "back", svg: blob(c, q.x, q.y, r, 15 * q.s, M.basketT, c.seed + 77, { hiA: 0.1, j: 0.2 }) + blob(c, q.x - r * 0.35, q.y - 4 * q.s, r * 0.45, 9 * q.s, mix(M.basket, M.heapL, 0.35), c.seed + 79, { hiA: 0.14, j: 0.2 }) + PK.dabs([q.x - r, q.y - 10 * q.s, q.x + r, q.y + 10 * q.s], 18, c.seed + 6, [M.basket, M.cloud, M.basketL], 20 * q.s, 2.4, 0.55) }); }
  for (const it of items) add(c, it.z, it.layer, it.svg);
}

// ---------------------------------------------------------------- the temple door
function temple(c) {
  const T = S2.TEMPLE, W0 = -420, W1 = 420, dw = T.w / 2, hT = 400, sill = T.steps, F = facade([W0, 0, 0], [1, 0, 0], [0, 1, 0]), R = (a, b, h0, h1, o = 0) => F.rect(a - W0, b - W0, h0, h1, o), zc = c.z(0, 0, 130);
  let s = "";
  // inside (drawn first, the wall covers its edges): floor, side walls, back wall, bare altar table, two pillars; dark. Dawn spills a pale wedge onto the floor.
  const ix = 300, iy = -420, IN = (x, y, h) => [x, y, h];
  s += poly(c, [IN(-ix, 0, 0), IN(ix, 0, 0), IN(ix, 0, hT), IN(-ix, 0, hT)], M.templeIn);
  s += poly(c, [IN(-ix, 0, sill), IN(ix, 0, sill), IN(ix, iy, sill), IN(-ix, iy, sill)], mix(M.templeIn, M.templeWall, 0.14), { tex: [[M.templeIn, M.shutterL], 4, 0, 0, 0.35] });
  s += poly(c, [IN(-ix, 0, sill), IN(-ix, iy, sill), IN(-ix, iy, 330), IN(-ix, 0, 330)], mix(M.templeIn, M.templeWall, 0.08)) + poly(c, [IN(ix, 0, sill), IN(ix, iy, sill), IN(ix, iy, 330), IN(ix, 0, 330)], mix(M.templeIn, M.templeWall, 0.05));
  s += poly(c, [IN(-ix, iy, sill), IN(ix, iy, sill), IN(ix, iy, 330), IN(-ix, iy, 330)], mix(M.templeIn, M.templeWall, 0.1));
  for (let x = -ix + 40; x < ix; x += 60) s += poly(c, [IN(x - 5, iy + 40, sill), IN(x + 5, iy + 40, sill), IN(x + 5, iy + 40, 320), IN(x - 5, iy + 40, 320)], mix(M.templeIn, M.shutterL, 0.5), { a: 0.9 });
  s += poly(c, [IN(-70, iy + 6, sill), IN(70, iy + 6, sill), IN(70, iy + 6, sill + 46), IN(-70, iy + 6, sill + 46)], mix(M.templeIn, M.shutter, 0.35)) + poly(c, [IN(-74, iy + 2, sill + 46), IN(74, iy + 2, sill + 46), IN(74, iy + 18, sill + 50), IN(-74, iy + 18, sill + 50)], mix(M.templeIn, M.shutterT, 0.4));
  if (c.dawn > 0.05) s += poly(c, [IN(-dw, 0, sill), IN(dw, 0, sill), IN(dw * 2.3, -330, sill), IN(-dw * 2.3, -330, sill)], M.mist, { a: 0.1 + 0.1 * c.dawn });
  // the wall: left of the door, right, the lintel zone above
  const wallTex = { seed: c.seed + 31, wob: 1.2, tex: [[M.templeWall, M.plasterT, M.shutterT], 5, 18, 40, 0.2] };
  s += poly(c, R(W0, -dw - 14, 0, hT), M.templeWall, wallTex) + poly(c, R(dw + 14, W1, 0, hT), M.templeWall, wallTex) + poly(c, R(-dw - 14, dw + 14, T.h + sill + 4, hT), M.templeWall, wallTex);
  s += poly(c, R(W0, W1, 0, 34), M.laneL, { a: 0.55 });
  for (const x of [-380, -230, 230, 380]) s += poly(c, R(x - 9, x + 9, 0, hT - 10, 5), M.shutterL, { wob: 0.6, a: 0.92 }) + poly(c, R(x - 14, x + 14, hT - 40, hT - 10, 6), M.shutterL, { a: 0.9 });
  for (let i = 0; i < 16; i++) { const x = W0 + 40 + hash(c.seed + i * 5) * 840, hh = 60 + hash(c.seed + i * 5 + 1) * 250; if (Math.abs(x) > dw + 30) s += poly(c, R(x, x + 20 + 30 * hash(i + c.seed), hh, hh + 6 + 14 * hash(i + 9), 2), M.templeWall === "" ? M.shutterT : M.plasterT, { a: 0.35 }); }
  for (const sg of [-1, 1]) { const a = sg * (dw + 4); s += poly(c, R(a - 12, a + 12, 0, T.h + sill + 6, 8), M.shutterL, { wob: 0.6 }) + poly(c, R(a - 16, a + 16, 0, 24, 9), M.laneL); }                       // door posts
  s += poly(c, R(-dw - 18, dw + 18, T.h + sill - 6, T.h + sill + 14, 8), M.shutterL) + poly(c, R(-dw - 4, dw + 4, T.h + sill + 20, T.h + sill + 56, 6), M.shutterL) + poly(c, R(-dw, dw, T.h + sill + 24, T.h + sill + 52, 7), M.shutterT);   // lintel + a blank plaque
  for (const sg of [-1, 1]) { const x = sg * (dw - 2); s += poly(c, [[x, 0, sill], [x, -70, sill], [x, -70, T.h + sill - 6], [x, 0, T.h + sill - 6]], mix(M.shutterL, M.shutter, 0.3)); }                                // door leaves swung back inside
  for (let k = 0; k < 3; k++) { const y0 = 75 - 25 * (k + 1), y1 = 75 - 25 * k; s += poly(c, [[-120, y1, 0], [120, y1, 0], [120, y1, sill - 13 * (2 - k)], [-120, y1, sill - 13 * (2 - k)]], mix(M.laneL, M.templeWall, 0.18 + k * 0.08), { seed: k }) + poly(c, [[-120, y0, sill - 13 * (2 - k)], [120, y0, sill - 13 * (2 - k)], [120, y1, sill - 13 * (2 - k)], [-120, y1, sill - 13 * (2 - k)]], mix(M.lane, M.templeWall, 0.25 + k * 0.1), { seed: k + 5, tex: [[M.laneT, M.laneL], 2, 0, 0, 0.3] }); }
  // eave + roof above the wall (plain grey tile, one slope)
  s += roofAndEave(c, F, -440 - W0, 440 - W0, hT, c.seed + 41, 90);
  // incense burner (bronze, three legs) and the porch lanterns
  const ib = c.P(70, 170, 0), ibz = c.z(70, 170, 20);
  let ibs = ""; if (ib.z > 20) { const r = 20 * ib.s; ibs = cyl(c, 70, 170, 24, 50, 22, 26, M.bell, { top: M.templeIn, topA: 0.8, bands: [0.5] }) + [-1, 0, 1].map((k) => `<path d="M${n(ib.x + k * r * 0.8)},${n(ib.y - 24 * ib.s)} l${n(k * r * 0.1)},${n(24 * ib.s)}" stroke="${M.bell}" stroke-width="${n(5 * ib.s)}" stroke-linecap="round"/>`).join(""); }
  add(c, zc, "back", `<g>${s}</g>`); add(c, ibz, ibz < c.frontZ ? "front" : "back", ibs);
  for (const sg of [-1, 1]) { const x = sg * 160, z = c.z(x, 40, 300), l = lantern(c, x, 40, 300, 1.3 + sg, 1.15); add(c, z, z < c.frontZ ? "front" : "back", `<path d="M${n(c.P(x, 40, 392).x)},${n(c.P(x, 40, 392).y)} L${n(c.P(x, 40, 336).x)},${n(c.P(x, 40, 336).y)}" stroke="${M.shutterL}" stroke-width="2"/>` + l); }
  if (c.lant > 0.02) { const g = c.P(0, 150, 0), hd = Math.max(60, Math.hypot(c.C[0], 150 - c.C[1])), rx = 240 * g.s; if (g.z > 30) c.pools.push({ x: g.x, y: g.y, rx, ry: rx * clamp(c.eye / hd, 0.1, 0.9), a: 0.3 * c.lant }); }
}

// ---------------------------------------------------------------- dawn mist: hand-cut flat layers, sheets across the view
function mist(c, only) {
  if (c.dawn < 0.2) return;
  const v = c.v, f = [Math.cos(v.yaw * Math.PI / 180), Math.sin(v.yaw * Math.PI / 180)], r = [-f[1], f[0]];
  const far = only === "square" ? Math.hypot(v.C[0], v.C[1]) : 1;
  const ds = (v.yaw === 90 ? [1100, 1900, 2800, 3600] : [0.55, 0.78, 0.94].map((k) => k * Math.max(520, Math.hypot(v.C[0], v.C[1])))).map((d) => d);
  ds.forEach((d, i) => {
    for (const [lay, ha, al] of [[0, 1, 0.2], [1, 0.55, 0.18]]) {
      const hh = [42, 62, 90, 110][i] * (0.6 + 0.6 * c.dawn) * ha, N = 28, top = Array.from({ length: N + 1 }, (_, j) => { const u = (j / N - 0.5) * 2400; return [v.C[0] + f[0] * d + r[0] * u, v.C[1] + f[1] * d + r[1] * u, hh * (0.45 + 0.9 * (0.5 + 0.5 * Math.sin(j * 0.9 + i * 2.3 + lay + c.seed)) * (0.7 + 0.5 * hash(c.seed * 13 + i * 31 + j + lay * 7)))]; });
      const P3 = [[v.C[0] + f[0] * d - r[0] * 1200, v.C[1] + f[1] * d - r[1] * 1200, 0], ...top, [v.C[0] + f[0] * d + r[0] * 1200, v.C[1] + f[1] * d + r[1] * 1200, 0]];
      add(c, d + 5 - lay, "back", poly(c, P3, M.mist, { a: (al + 0.08 * c.dawn) })); }
  });
  void far;
}

// ---------------------------------------------------------------- the light layer (screen blend, after people)
function lightLayer(c, faces) {
  let s = "";
  for (const L of c.lights.sort((a, b) => b.near - a.near)) s += air({ x: L.x, y: L.y, r: Math.max(20, L.r), col: E.lantern, a: L.a, faces });
  if (c.moon > 0.05 && c.dawn < 0.5) { const q = c.P(0, 520, 0); if (q.z > 30) s += air({ x: q.x, y: q.y - 20, r: 420 * q.s, col: E.moon, a: 0.07 * c.moon, faces }); }
  return s;
}

// ---------------------------------------------------------------- compose
export const VIEWS = Object.keys(PW.VIEWS).filter((k) => PW.VIEWS[k].set === "S2");
export const sheetViews = [["s2-lane-track", 0], ["s2-stall", 0], ["s2-taoist-close", 0], ["s2-whisk", 0], ["s2-heap-dawn", 0.7], ["s2-heap-med", 0.7], ["s2-madman-close", 0.7], ["s2-chen-close", 0.7], ["s2-temple", 0.7]];
export function ANCHORS(view) {
  const cam = PW.camera(typeof view === "string" ? PW.view(view) : view), A = PW.ANCHORS, SP = S2.SPOTS, out = {};
  const q = (name, p) => { const r = cam.project(p); out[name] = { x: Math.round(r.x * 10) / 10, y: Math.round(r.y * 10) / 10, s: r.s, k: Math.round(r.s * 25.5 * 10) / 10, z: r.z }; };
  q("taoist", [...SP.taoist, 0]); q("wang8", [...SP.wang8, 0]); q("chen22", [...SP.chen22, 0]); q("madman", [...SP.madman, S2.HEAP.h]); q("madmanTop", A.s2HeapTop); q("chenKneel", [...SP.chenKneel, 0]);
  SP.crowd.forEach((p, i) => q("crowd" + i, [...p, 0])); q("templeStep", [...SP.templeStep, 13]); q("stallTable", A.s2StallTable); q("heapTop", A.s2HeapTop); q("templeDoor", A.s2Temple); q("doorSill", [0, 0, S2.TEMPLE.steps]);
  q("lantern1", A.s2Lantern1); q("lantern3", A.s2Lantern3); q("lantern6", A.s2Lantern6); q("laneFar", A.s2LaneFar); q("wangRun", [0, A.s2WangRun[1], 0]);
  return out;
}
function build(view, t = 0, o = {}, only = null) {
  if (o.threat != null || o.shot != null) PK.mood(o.threat ?? PK.SHOT_TH[o.shot], o.dawn ?? PK.shotDawn(o.shot ?? 0));
  const c = ctx(view, t, o);
  if (!only) { add(c, 1e9, "back", sky(c)); add(c, 1e8, "back", ground(c)); bays(c); props(c); lanterns(c); }
  if (!only || only === "stall") stall(c);
  if (!only || only === "heap") { if (o.heap !== false) heap(c); }
  if (!only || only === "temple") temple(c);
  if (!only) mist(c, "square");
  // ground pools sit right on the ground (after the ground, before every wall / prop)
  const poolSvg = () => c.pools.map((p) => floorPool({ x: p.x, y: p.y, rx: p.rx, ry: p.ry, col: E.lanternPool, a: p.a }) + floorPool({ x: p.x, y: p.y, rx: p.rx * 0.6, ry: p.ry * 0.6, col: E.lanternPool, a: p.a * 0.8 })).join("");
  const grp = (layer) => c.items.filter((i) => i.layer === layer).sort((a, b) => b.z - a.z).map((i) => i.svg).join("");
  let back = grp("back");
  const poolMark = poolSvg();
  const backSorted = c.items.filter((i) => i.layer === "back").sort((a, b) => b.z - a.z), gi = backSorted.findIndex((i) => i.z < 1e8);
  back = backSorted.slice(0, gi < 0 ? backSorted.length : gi).map((i) => i.svg).join("") + poolMark + (gi < 0 ? "" : backSorted.slice(gi).map((i) => i.svg).join(""));
  return { back, mid: grp("mid"), front: grp("front"), light: (faces = []) => lightLayer(c, faces), at: ANCHORS(c.v), cam: c.cam, k: (x, y, h = 0) => c.P(x, y, h).s * 25.5, view: c.v };
}
export const laneParts = (view, t = 0, o = {}) => build(view, t, o, null);
const stallOnly = (view, t = 0, o = {}) => build(view, t, o, "stall"), heapOnly = (view, t = 0, o = {}) => build(view, t, o, "heap"), templeOnly = (view, t = 0, o = {}) => build(view, t, o, "temple");
export { stallOnly as stall, heapOnly as heap, templeOnly as temple };
export function lane(view, t = 0, o = {}) {
  const P = laneParts(view, t, o);
  return PK.defs() + P.back + P.mid + P.front + P.light([]) + PK.grade() + PK.vignette() + PK.grain(o.grain ?? 3);
}
