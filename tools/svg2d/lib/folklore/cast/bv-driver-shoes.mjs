// His shoes (16 front, 18 from behind) and the footprints (30). Usage: bv-driver.mjs header.
import * as BV from "../../legend-bv-look.mjs";
import { logLeg } from "../../limbs.mjs";
import { sp, fill, inkP, brush, list } from "./bv-driver-kit.mjs";
const { mix, hash, clamp } = BV;
const lump = (p, s, seed) => { const M = BV.M, up = p.map(([x, y], i) => [x, y - s * (0.6 + 0.5 * hash(seed + i))]), dn = p.map(([x, y], i) => [x, y + s * (0.15 + 0.35 * hash(seed + i + 9))]).reverse(), O = up.concat(dn), d = sp(O, true, 1); return fill(d, M.snow) + fill([...up, ...p.map(([x, y], i) => [x, y - s * 0.15 * hash(i)]).reverse()], M.snowL) + inkP(d, Math.max(2.6, s * 0.16), seed); };
export function shoes({ view = "front", L = 400, R = 640, y = 1225, w = 120, step = [1, 1], snow = 1, top = null, len = null, owner = "driver" } = {}) {
  const M = BV.M, E = BV.E, st = list(step, 2, 1), k = w / 100, ink = Math.max(3.4, w * 0.03); let o = "";
  [[L, -1, st[0]], [R, 1, st[1]]].forEach(([x, sd, u], n) => {
    if (u <= 0) return; const v = clamp(u), yy = y - (1 - v) * 0.9 * w, P = (l) => l.map(([a, b]) => [x + sd * a * k, yy + b * k]), T = (top ?? yy - 2.1 * w), tY = (T - yy) / k;
    logLeg({ owner: `${owner}.${sd < 0 ? "L" : "R"}`, hip: [x, yy - 9 * w], knee: [x, yy - 5 * w], ankle: [x, yy - w], heel: [x, yy], toe: [x, yy], headH: 545, fwd: [0, 0], fore: 0.4, planted: v === 1, creature: true, edge: true });
    const id = BV.uid("sh"); let s = "";
    if (view === "front") {
      // from the front, close to the floor: a long narrow tongue that comes out from under the door towards us; behind it, in the gap, the hem
      const F = (len ?? 2.05 * w) / k, yq = y - (1 - v) * F * k, ax = (b) => 13 * b, P = (l) => l.map(([a, b]) => [x + sd * (a + ax(b)) * k, yq + b * F * k]), dn = 14 / F, tY = ((top ?? y - 2.1 * w) - yq) / (F * k);   // here b runs 0 (door) .. 1 (tip)
      const O = P([[-19, -0.1], [-20, 0.08], [-22, 0.25], [-26, 0.45], [-31, 0.66], [-34, 0.82], [-29, 0.94], [-16, 0.997], [0, 1.012], [16, 0.997], [30, 0.94], [35, 0.82], [32, 0.66], [27, 0.45], [23, 0.25], [21, 0.08], [20, -0.1]]), d = sp(O, true, 0.95), so = P([[-21, 0], [-26, 0.3], [-33, 0.62], [-39, 0.82], [-34, 0.965], [-18, 1.045], [0, 1.065], [18, 1.045], [35, 0.965], [40, 0.82], [35, 0.62], [27, 0.3], [22, 0]]), ds = sp(so, true, 0.95);
      s += fill(P([[-32, 0], [-40, 0.4], [-48, 0.8], [-40, 1.04], [-16, 1.16], [12.8, 1.17], [43.2, 1.06], [52.8, 0.8], [43.2, 0.4], [32, 0]]), BV.INK, 0.45 * v) + fill(P([[-28.8, 0], [-35.2, 0.4], [-41.6, 0.8], [-35.2, 1.0], [-16, 1.1], [12.8, 1.1], [38.4, 1.0], [45.6, 0.8], [36.8, 0.4], [28.8, 0]]), BV.INK, 0.6 * v);
      s += fill(ds, M.carDD) + brush(P([[-36.8, 0.86], [-30.4, 0.98], [-16, 1.043], [3.2, 1.054], [22.4, 1.03], [35.2, 0.92]]), 0.6, 0.6, mix(M.shoe, M.shoeL, 0.6), 1, 3.4 * k) + inkP(ds, ink, 2 + n);
      s += `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${M.shoe}"/><g clip-path="url(#${id})">`;
      // polish: a cold streak down the whole length, the bright gap mirrored near the door, the toe cap with its own window of light
      s += fill(P([[-24.8, 0.0], [-16, 0.02], [-15.2, 0.22], [-17.6, 0.42], [-20, 0.6], [-24, 0.68], [-28.8, 0.62], [-26.4, 0.4], [-24.8, 0.2]]), mix(M.shoe, M.shoeL, 0.42), 1, 0.9) + fill(P([[-21.6, 0.03], [-17.6, 0.04], [-17.6, 0.24], [-20, 0.44], [-22.4, 0.58], [-24, 0.44], [-22.4, 0.24]]), M.shoeL, 1, 0.9);
      s += fill(P([[-24.8, 0.74], [-17.6, 0.7], [-10.4, 0.735], [-12.8, 0.85], [-19.2, 0.92], [-26.4, 0.88], [-28.8, 0.8]]), M.shoeL, 1, 0.9) + fill(P([[-22.4, 0.76], [-16.8, 0.74], [-14.4, 0.77], [-16.8, 0.84], [-22.4, 0.86], [-24.8, 0.81]]), E.iceL, 0.85, 0.9) + brush(P([[-6.4, 0.74], [1.6, 0.78], [3.2, 0.87], [-4.8, 0.945]]), 1, 1, mix(M.shoe, M.shoeL, 0.35), 1, 5 * k);
      s += brush(P([[22.4, 0.04], [22.4, 0.25], [24, 0.45], [27.2, 0.62]]), 1, 1, mix(M.shoe, M.shoeL, 0.6), 1, 5 * k) + brush(P([[29.6, 0.74], [30.4, 0.84], [24, 0.93], [12.8, 0.965]]), 1, 1, mix(M.shoe, M.shoeL, 0.6), 1, 5 * k);
      s += brush(P([[-32.8, 0.67], [-16, 0.7], [0, 0.71], [16, 0.7], [32.8, 0.67]]), 1, 1, BV.INK, 1, 5 * k) + brush(P([[-31.2, 0.655], [-14.4, 0.685], [1.6, 0.692], [17.6, 0.683]]), 0.6, 0.6, M.shoeL, 0.6, 2.4 * k);
      s += fill(P([[-10.4, -0.1], [-9.6, 0.12], [-6.4, 0.3], [0, 0.37], [6.4, 0.3], [9.6, 0.12], [10.4, -0.1]]), M.carDD, 1, 0.9) + brush(P([[-10.4, 0.0], [-9.6, 0.14], [-5.6, 0.32], [0, 0.385], [6.4, 0.31], [9.6, 0.14], [10.4, 0]]), 1.4, 1.4, mix(M.shoe, M.shoeL, 0.5), 0.9, 1.4 * k);
      for (let i = 0; i < 4; i++) s += brush(P([[-15 + i, 0.05 + i * 0.068], [0, 0.075 + i * 0.068], [15 - i, 0.047 + i * 0.068]]), 1, 1, M.shoeL, 0.85, 4.2 * k);
      s += `</g>` + inkP(d, ink, 4 + n);
      s += brush(P([[-20, 0.03], [-24, 0.3], [-29, 0.58]]), 1, 1, E.ice, 0.9, 3 * k) + brush(P([[21, 0.03], [25, 0.3], [30, 0.6]]), 1, 1, E.iceD, 0.9, 3 * k);
      // the hem in the gap, dark against the light: wider than the shoe, it ends before the shoe begins
      const tr = P([[-46, tY], [-47, -0.3], [-51, -0.06], [-30, 0.015], [-8, -0.01], [14, 0.018], [36, -0.01], [52, -0.07], [48, -0.3], [48, tY]]);
      s += fill(tr, M.coat2, 1, 0.7) + fill(P([[10, tY], [14, -0.2], [16, 0.0], [36, -0.015], [50, -0.07], [48, -0.3], [48, tY]]), M.coat2D, 1, 0.7) + brush(P([[-24, tY], [-21, -0.25], [-28, -0.02]]), 1, 1, M.coat2L, 0.8, 7 * k) + brush(P([[2, tY], [0, -0.25], [5, -0.02]]), 1, 1, M.coat2L, 0.6, 5 * k) + inkP(sp(tr, false, 0.7), ink, 8 + n);
      if (snow) s += lump(P([[-44, -0.06], [-34, -0.02], [-22, -0.01]]), 7 * k * snow, 5 + n) + lump(P([[-25, 0.4], [-20, 0.47], [-11, 0.52], [-3, 0.5]]), 11 * k * snow, 9 + n) + lump(P([[-6, 0.76], [6, 0.79], [18, 0.77], [27, 0.71]]), 10 * k * snow, 13 + n) + lump(P([[15, 0.15], [21, 0.22], [24, 0.32]]), 6 * k * snow, 17 + n);
    } else {
      // from behind, at the floor: heels as high as houses; the shoe runs away from us
      s += fill(P([[-60, 4], [10, 12], [62, 4], [96, 14], [20, 30], [-70, 22]]), BV.INK, 0.55 * v);
      const hl = P([[-39, -30], [-36, 0], [-20, 4], [20, 4], [36, 0], [39, -30]]), O = P([[-41, -28], [-46, -56], [-41, -88], [-31, -118], [-32, -138], [0, -146], [32, -138], [31, -118], [41, -88], [46, -56], [41, -28], [0, -22]]), d = sp(O, true, 0.9);
      s += fill(hl, M.shoe, 1, 0.4) + fill(P([[8, -30], [10, 4], [36, 0], [39, -30]]), M.carDD, 1, 0.4) + brush(P([[-30, -26], [-28, -2]]).concat(P([[-27, 0]])), 1, 1, M.shoeL, 0.7, 6 * k) + [0, 1].map((i) => brush(P([[-37, -8 - i * 9], [0, -4 - i * 9], [37, -8 - i * 9]]), 1, 1, mix(M.shoe, M.shoeL, 0.35), 1, 2.4 * k)).join("") + inkP(sp(hl, true, 0.4), ink, 2 + n);
      s += `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${M.shoe}"/><g clip-path="url(#${id})">` + fill(P([[-38, -36], [-40, -58], [-34, -88], [-25, -116], [-14, -116], [-22, -86], [-25, -58], [-24, -36]]), M.shoeL, 0.8, 0.9) + fill(P([[-32, -44], [-33, -60], [-27, -84], [-24, -60]]), E.iceL, 0.6, 0.9) + brush(P([[36, -40], [38, -60], [32, -90]]), 1, 1, M.lamp, 0.55, 5 * k) + brush(P([[0, -146], [2, -90], [0, -24]]), 1, 1, BV.INK, 1, 4.6 * k) + brush(P([[6, -140], [8, -90], [6, -28]]), 1, 1, M.shoeL, 0.35, 2 * k) + brush(P([[-44, -32], [0, -26], [44, -32]]), 1, 1, M.shoeL, 0.55, 3 * k) + brush(P([[-36, -98], [0, -90], [36, -98]]), 1, 1, BV.INK, 1, 3.4 * k);
      for (let i = 0; i < 8; i++) s += brush(P([[-16 + 40 * hash(i + 3), -44 - 70 * hash(i + 6)], [-8 + 40 * hash(i + 3), -48 - 70 * hash(i + 6)], [2 + 40 * hash(i + 3), -46 - 70 * hash(i + 6)]]), 0.5, 0.5, mix(M.shoe, M.shoeL, 0.4), 0.7, 1.6 * k);
      const tr = P([[-58, tY], [60, tY], [56, -190], [62, -128], [40, -110], [8, -116], [-22, -106], [-60, -124], [-54, -190]]); s += `</g>` + inkP(d, ink, 4 + n) + fill(tr, M.coat2, 1, 0.7) + fill(P([[14, tY], [60, tY], [56, -190], [62, -128], [40, -110], [18, -130]]), M.coat2D, 1, 0.7);
      for (const [a, b, c, wd] of [[-40, -36, -48, 9], [-14, -20, -12, 6], [6, 12, 4, 7], [36, 40, 34, 5]]) s += brush(P([[a, tY], [b, -190], [c, -124]]), 1, 1, M.coat2L, 0.75, wd * k); s += brush(P([[-56, -128], [-22, -111], [8, -121], [40, -115], [58, -131]]), 1, 1, M.coat2L, 0.8, 3 * k) + inkP(sp(tr.slice(1).concat([tr[0]]), false, 0.7), ink, 8 + n) + brush(P([[-55, tY], [-51, -190], [-57, -130]]), 1, 1, E.iceD, 0.9, 5 * k);
      if (snow) s += lump(P([[-44, -30], [-30, -24], [-8, -25]]), 8 * k * snow, 5 + n) + lump(P([[-40, -122], [-20, -108], [4, -115], [22, -111]]), 7 * k * snow, 9 + n) + lump(P([[14, -27], [30, -29], [42, -34]]), 6 * k * snow, 15 + n);
    }
    o += `<g>${s}</g>`;
  });
  return o;
}
export function print({ x = 540, y = 1600, len = 120, ang = 90, side = 1, squash = 0.5, a = 1 } = {}) {
  const M = BV.M, k = len / 100, S = [[-50, -7], [-46, 6], [-30, 8.5], [-16, 6], [4, 9], [24, 11], [42, 6], [51, 0.6], [42, -6], [22, -10], [2, -8], [-16, -6], [-32, -9], [-46, -8]].map(([p, q]) => [p * k, q * k * side]), sc = (f, dx = 0, dy = 0) => S.map(([p, q]) => [p * f + dx, q * f * 1.05 + dy]);
  return `<g transform="translate(${Math.round(x)} ${Math.round(y)}) scale(1 ${squash}) rotate(${Math.round(ang)})"${a < 1 ? ` opacity="${a}"` : ""}>` + fill(sc(1.12, -1.4 * k, -1.4 * k), M.snowL) + fill(S, M.snowD) + fill(sc(0.86, 1.2 * k, 1.4 * k), M.snowDD) + brush([[-17 * k, -6 * k * side], [-15 * k, 0], [-17 * k, 7 * k * side]], 1, 1, M.snowD, 1, 5 * k) + `</g>`;
}
