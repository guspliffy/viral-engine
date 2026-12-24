// His shoes (16 front, 18 from behind) and the footprints (30). Usage: bv-driver.mjs header.
import * as BV from "../../legend-bv-look.mjs";
import { logLeg } from "../../limbs.mjs";
import { sp, fill, inkP, brush, list } from "./bv-driver-kit.mjs";
const { mix, hash, clamp } = BV;
const lump = (p, s, seed) => { const M = BV.M, up = p.map(([x, y], i) => [x, y - s * (0.6 + 0.5 * hash(seed + i))]), dn = p.map(([x, y], i) => [x, y + s * (0.15 + 0.35 * hash(seed + i + 9))]).reverse(), O = up.concat(dn), d = sp(O, true, 1); return fill(d, M.snow) + fill([...up, ...p.map(([x, y], i) => [x, y - s * 0.15 * hash(i)]).reverse()], M.snowL) + inkP(d, Math.max(2.6, s * 0.16), seed); };
export function shoes({ view = "front", L = 400, R = 640, y = 1225, w = 120, step = [1, 1], snow = 1, top = null, owner = "driver" } = {}) {
  const M = BV.M, E = BV.E, st = list(step, 2, 1), k = w / 100, ink = Math.max(3.4, w * 0.03); let o = "";
  [[L, -1, st[0]], [R, 1, st[1]]].forEach(([x, sd, u], n) => {
    if (u <= 0) return; const v = clamp(u), yy = y - (1 - v) * 0.9 * w, P = (l) => l.map(([a, b]) => [x + sd * a * k, yy + b * k]), T = (top ?? yy - 2.1 * w), tY = (T - yy) / k;
    logLeg({ owner: `${owner}.${sd < 0 ? "L" : "R"}`, hip: [x, yy - 9 * w], knee: [x, yy - 5 * w], ankle: [x, yy - w], heel: [x, yy], toe: [x, yy], headH: 545, fwd: [0, 0], fore: 0.4, planted: v === 1, creature: true, edge: true });
    const id = BV.uid("sh"); let s = "";
    if (view === "front") {
      // from the front, close to the floor: the narrow tip first, behind it the whole long shoe
      s += fill(P([[-52, 3], [0, 9], [56, 2], [84, 9], [30, 20], [-60, 14]]), BV.INK, 0.5 * v);
      const tr = P([[-50, tY], [54, tY], [50, -118], [56, -84], [30, -74], [-6, -80], [-36, -72], [-54, -86], [-48, -120]]), O = P([[-44, -6], [-49, -30], [-41, -60], [-34, -96], [-18, -112], [14, -113], [32, -98], [41, -62], [51, -32], [46, -6], [24, 3], [-2, 5], [-26, 3]]), d = sp(O, true, 0.9);
      s += `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${M.shoe}"/><g clip-path="url(#${id})">` + fill(P([[-36, -12], [-40, -32], [-32, -60], [-24, -84], [-14, -84], [-20, -56], [-24, -30], [-22, -14]]), M.shoeL, 0.85, 0.9) + fill(P([[-14, -26], [-8, -52], [0, -74], [8, -52], [10, -26], [0, -16]]), mix(M.shoe, M.shoeL, 0.35), 1, 0.9) + brush(P([[30, -16], [38, -34], [30, -62], [24, -86]]), 1, 1, M.shoeL, 0.75, 5 * k) + brush(P([[-46, -9], [-20, -1], [20, -1], [48, -9]]), 1, 1, mix(M.shoe, M.shoeL, 0.55), 1, 5 * k) + brush(P([[-34, -58], [-12, -44], [14, -44], [36, -60]]), 1, 1, BV.INK, 1, 4 * k);
      for (let i = 0; i < 3; i++) s += brush(P([[-15 + i * 2, -78 - i * 10], [0, -73 - i * 10], [16 - i * 2, -79 - i * 10]]), 1, 1, M.shoeL, 0.7, 4 * k);
      s += `</g>` + inkP(d, ink, 4 + n) + fill(tr, M.coat2, 1, 0.7) + fill(P([[10, tY], [54, tY], [50, -118], [56, -84], [30, -74], [16, -92]]), M.coat2D, 1, 0.7) + brush(P([[-24, tY], [-20, -130], [-30, -88]]), 1, 1, M.coat2L, 0.8, 8 * k) + brush(P([[6, tY], [2, -130], [8, -92]]), 1, 1, M.coat2L, 0.6, 5 * k) + inkP(sp(tr.slice(1).concat([tr[0]]), false, 0.7), ink, 8 + n) + brush(P([[-46, -10], [-46, -32], [-38, -60]]), 1, 1, E.ice, 0.9, 5 * k);
      if (snow) s += lump(P([[-30, -52], [-10, -62], [14, -60], [30, -50]]), 10 * k * snow, 5 + n) + lump(P([[-44, -4], [-30, 0], [-12, 1]]), 7 * k * snow, 9 + n) + lump(P([[-40, -86], [-16, -80], [12, -82]]), 8 * k * snow, 13 + n);
    } else {
      // from behind, at the floor: heels as high as houses; the shoe runs away from us
      s += fill(P([[-60, 4], [10, 12], [62, 4], [96, 14], [20, 30], [-70, 22]]), BV.INK, 0.55 * v);
      const far = P([[-34, -8], [-26, -30], [-40, -48], [-66, -52], [-84, -46], [-80, -34], [-58, -22]]); s += fill(far, M.shoe, 1, 0.9) + brush(P([[-36, -40], [-60, -48], [-80, -44]]), 1, 1, M.shoeL, 0.7, 5 * k) + inkP(sp(far, true, 0.9), ink * 0.8, 3 + n);
      const hl = P([[-39, -30], [-36, 0], [-20, 4], [20, 4], [36, 0], [39, -30]]), O = P([[-41, -28], [-46, -56], [-41, -88], [-31, -118], [-32, -138], [0, -146], [32, -138], [31, -118], [41, -88], [46, -56], [41, -28], [0, -22]]), d = sp(O, true, 0.9);
      s += fill(hl, M.shoe, 1, 0.4) + fill(P([[8, -30], [10, 4], [36, 0], [39, -30]]), M.carDD, 1, 0.4) + brush(P([[-30, -26], [-28, -2]]).concat(P([[-27, 0]])), 1, 1, M.shoeL, 0.7, 6 * k) + [0, 1].map((i) => brush(P([[-37, -8 - i * 9], [0, -4 - i * 9], [37, -8 - i * 9]]), 1, 1, mix(M.shoe, M.shoeL, 0.35), 1, 2.4 * k)).join("") + inkP(sp(hl, true, 0.4), ink, 2 + n);
      s += `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${M.shoe}"/><g clip-path="url(#${id})">` + fill(P([[-38, -36], [-40, -58], [-34, -88], [-25, -116], [-14, -116], [-22, -86], [-25, -58], [-24, -36]]), M.shoeL, 0.8, 0.9) + fill(P([[-32, -44], [-33, -60], [-27, -84], [-24, -60]]), E.iceL, 0.6, 0.9) + brush(P([[36, -40], [38, -60], [32, -90]]), 1, 1, M.lamp, 0.55, 5 * k) + brush(P([[0, -146], [2, -90], [0, -24]]), 1, 1, BV.INK, 1, 4.6 * k) + brush(P([[6, -140], [8, -90], [6, -28]]), 1, 1, M.shoeL, 0.35, 2 * k) + brush(P([[-44, -32], [0, -26], [44, -32]]), 1, 1, M.shoeL, 0.55, 3 * k) + brush(P([[-36, -98], [0, -90], [36, -98]]), 1, 1, BV.INK, 1, 3.4 * k);
      for (let i = 0; i < 8; i++) s += brush(P([[-16 + 40 * hash(i + 3), -44 - 70 * hash(i + 6)], [-8 + 40 * hash(i + 3), -48 - 70 * hash(i + 6)], [2 + 40 * hash(i + 3), -46 - 70 * hash(i + 6)]]), 0.5, 0.5, mix(M.shoe, M.shoeL, 0.4), 0.7, 1.6 * k);
      const tr = P([[-58, tY], [60, tY], [56, -190], [62, -128], [40, -110], [8, -116], [-22, -106], [-60, -124], [-54, -190]]); s += `</g>` + inkP(d, ink, 4 + n) + fill(tr, M.coat2, 1, 0.7) + fill(P([[14, tY], [60, tY], [56, -190], [62, -128], [40, -110], [18, -130]]), M.coat2D, 1, 0.7);
      for (const [a, b, c, wd] of [[-40, -36, -48, 9], [-14, -20, -12, 6], [6, 12, 4, 7], [36, 40, 34, 5]]) s += brush(P([[a, tY], [b, -190], [c, -124]]), 1, 1, M.coat2L, 0.75, wd * k); s += brush(P([[-56, -128], [-22, -111], [8, -121], [40, -115], [58, -131]]), 1, 1, M.coat2L, 0.8, 3 * k) + inkP(sp(tr.slice(1).concat([tr[0]]), false, 0.7), ink, 8 + n) + brush(P([[-55, tY], [-51, -190], [-57, -130]]), 1, 1, E.iceD, 0.9, 5 * k);
      if (snow) s += lump(P([[-44, -30], [-30, -24], [-8, -25]]), 8 * k * snow, 5 + n) + lump(P([[-40, -122], [-20, -108], [4, -115], [22, -111]]), 7 * k * snow, 9 + n) + lump(P([[-82, -50], [-62, -54], [-44, -50]]), 7 * k * snow, 12 + n) + lump(P([[14, -27], [30, -29], [42, -34]]), 6 * k * snow, 15 + n);
    }
    o += `<g>${s}</g>`;
  });
  return o;
}
export function print({ x = 540, y = 1600, len = 120, ang = 90, side = 1, squash = 0.5, a = 1 } = {}) {
  const M = BV.M, k = len / 100, S = [[-50, -7], [-46, 6], [-30, 8.5], [-16, 6], [4, 9], [24, 11], [42, 6], [51, 0.6], [42, -6], [22, -10], [2, -8], [-16, -6], [-32, -9], [-46, -8]].map(([p, q]) => [p * k, q * k * side]), sc = (f, dx = 0, dy = 0) => S.map(([p, q]) => [p * f + dx, q * f * 1.05 + dy]);
  return `<g transform="translate(${Math.round(x)} ${Math.round(y)}) scale(1 ${squash}) rotate(${Math.round(ang)})"${a < 1 ? ` opacity="${a}"` : ""}>` + fill(sc(1.12, -1.4 * k, -1.4 * k), M.snowL) + fill(S, M.snowD) + fill(sc(0.86, 1.2 * k, 1.4 * k), M.snowDD) + brush([[-17 * k, -6 * k * side], [-15 * k, 0], [-17 * k, 7 * k * side]], 1, 1, M.snowD, 1, 5 * k) + `</g>`;
}
