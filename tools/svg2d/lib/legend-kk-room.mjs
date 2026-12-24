import * as KK from "./legend-kk-look.mjs";
import * as KP from "./legend-kk-plan.mjs";
import * as KT from "./legend-kk-props.mjs";
import { fire as logFire, flicker } from "./folklore/elements/fire.mjs";
const { M, E, INK, mix, hash, lerp, clamp } = KK;
const { fill, line, poly, open, soft, face, rect, form, pen, clip, wobL, wobP, boards, timber, stones, plaster, crack, hatch, shade, glow, r1, r2, sm, J, blobAt, disc } = KT;
const K = (x, y) => KP.key(x, y);
// the room's own mix: at night the firelight colours are cooled and greyed by the dark (key-i6), in the morning they are plain
const S = {};
function tones(o) {
  const md = KK.moodNow(), w = (m) => (md.a === m ? 1 - md.u : 0) + (md.b === m ? md.u : 0), nt = clamp(1 - w("day") - (o.dayIn ?? 0) * 0.5), c = (a, b, u) => mix(M[a], M[b], u * nt), g = (h, u) => mix(h, M.leaf, u * nt);
  Object.assign(S, { nt, wall: g(c("wall", "stoneL", 0.4), 0.16), wallL: g(c("wallL", "stoneL", 0.3), 0.1), wallD: g(c("wallD", "stoneD", 0.55), 0.12), base: c("base", "stoneL", 0.42), baseD: c("baseD", "stoneD", 0.6), baseL: c("baseL", "stoneL", 0.45), floor: g(c("floor", "stoneL", 0.18), 0.2), floorD: g(c("floorD", "stoneD", 0.4), 0.1), floorL: g(c("floorL", "stoneL", 0.12), 0.14), beam: c("ceil", "stoneL", 0.26), beamD: c("ceilD", "stoneD", 0.4), beamL: c("chestL", "stoneL", 0.4), ceil: mix(c("ceilD", "stone", 0.4), M.ceil, 0.25 + 0.5 * (1 - nt)), ceilD: mix(M.ceilD, INK, 0.3 * nt), ceilL: c("ceil", "stoneL", 0.35), wood: mix(M.chest, M.ceil, 0.4) });
  M.frame2 = mix(mix(M.chest, M.ceil, 0.4), M.stoneL, 0.24 * nt); return S;
}
const WOOD = () => ({ c: S.beam, d: S.beamD, l: S.beamL }), PL = (o) => ({ c: S.wall, d: S.wallD, l: S.wallL, ...o }), FL = (o) => ({ c: S.floor, d: S.floorD, l: S.floorL, ...o }), CE = (o) => ({ c: S.ceil, d: S.ceilD, l: S.ceilL, ...o });
// the stone foot of the wall: plaster has fallen off it in a ragged line. top y0 (ragged), bottom y1; islands of plaster still stick to it
const foot = (x0, x1, y0, y1, sz, sd, amp = 40) => { const n = Math.round((x1 - x0) / 58), T = wobP(wobL([x0, y0], [x1, y0 + 6], sd, amp, n), sd, 7, 26).slice(0, -Math.round((x1 - x0) / 26)), T1 = [...T.filter((p) => p[0] >= x0 - 1), [x1, y0]], d = poly([...T1, [x1, y1], [x0, y1]]); let isl = ""; for (let i = 0; i < (x1 - x0) / 260; i++) isl += poly(wobP(blobAt(x0 + (x1 - x0) * hash(sd + i * 3), lerp(y0 + sz * 0.5, y1, hash(sd + i * 5)), sz * (0.4 + 0.5 * hash(sd + i)), sz * (0.24 + 0.24 * hash(sd + i * 7)), sd + i * 9, 13, 0.3), sd + i, 4, 16));
  return stones(d, [x0, y0 - amp, x1, y1], sz, { c: S.base, d: S.baseD, l: S.baseL, tint: M.floorD, sd, w: 4, over: `<g transform="translate(5 7)">${fill(isl, INK, 0.4)}</g>` + fill(isl, mix(S.wall, S.wallD, 0.4)) + `<g transform="translate(-2 -3)">${line(isl, S.wallL, 3, 0.5)}</g>` + line(isl, INK, 2.6, 0.7) }) + fill(poly([...T1.map(([x, y]) => [x, y + 3]), ...T1.map(([x, y], i) => [x, y + 15 + 9 * hash(sd + i)]).reverse()]), INK, 0.45) + line(open(T1.map(([x, y]) => [x, y - 3])), S.wallL, 5, 0.7) + line(open(T1), INK, 3.2, 0.85); };
// a floor of wide boards that run away from us: y0 = the wall line
const floorB = (y0, y1, vp, o = {}) => { const s = (y1 - y0) , a = o.x0 ?? -160, b = o.x1 ?? 1240, sp = o.sp ?? 0.5, f = face([a, y0], [b, y0], [b + (b - vp) * sp, y1], [a - (vp - a) * sp, y1]); return boards(f, FL({ n: o.n ?? 9, sd: o.sd ?? 6, w: 5, gr: 8, joints: 0.7, nails: 1, knots: 0.6 })) + fill(poly([[a, y0], [b, y0], [b, y0 + s * 0.09], [600, y0 + s * 0.06], [a, y0 + s * 0.12]]), INK, 0.4) + line(open(wobL([a, y0], [b, y0], 5, 2)), INK, 6); };
// ================================================================ the light of the fire
function warm(t, x, y, r, a, k, o = {}) { const br = 0.9 + 0.1 * k; return glow(x, y, r * (0.97 + 0.03 * k), E.glow, a * br, o.sq ?? 1) + glow(x, y, r * 0.55, E.flame, a * 0.55 * br, o.sq ?? 1); }
// thick brown dark: everything far from the fire sinks away (never pure black). (x, y) = the fire
const DARK = "#231a1a"; function gloom(x, y, r, a, sq = 1) { const id = KK.uid("gl"); return `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${r1(x)}" cy="${r1(y / sq)}" r="${r}" gradientTransform="scale(1 ${sq})">${[0, 0.3, 0.5, 0.7, 0.86, 1].map((u) => `<stop offset="${u}" stop-color="${DARK}" stop-opacity="${r2(a * sm((u - 0.18) / 0.82))}"/>`).join("")}</radialGradient><rect x="-160" y="-160" width="1400" height="2240" fill="url(#${id})" style="mix-blend-mode:multiply"/>`; }
// ================================================================ the views
const V = {
  FIRE(o, k) {
    const t = o.t, A = K(0, 66), B = K(756, 236), W0 = [-160, A[1] - 36], W1 = [1240, B[1] + 34], fy = K(0, 1196)[1], day = o.dayIn;
    let s = boards(face([-260, -170], [1240, -170], W1, W0), CE({ dir: "h", n: 7, sd: 3, w: 5, gr: 12, joints: 0.6, nails: 1, knots: 1 }));
    const wd = poly([...wobL(W0, W1, 4, 3), [1240, fy], [-160, fy]]);
    s += plaster(wd, [-160, 60, 1240, fy], PL({ sd: 5, n: 12, cracks: [[...K(100, 78), 190, 84, 7], [...K(150, 480), 210, 100, 6], [...K(196, 560), 120, 60, 5], [...K(655, 240), 230, 96, 7], [...K(735, 420), 200, 110, 6], [...K(600, 700), 300, 78, 7], [...K(232, 1000), 90, 120, 5], [...K(18, 720), 80, 40, 4]], holes: [[...K(168, 604), 40, 58], [...K(712, 292), 46, 30], [...K(690, 880), 70, 48]], hs: 44, sc: S.base, sD: S.baseD, sl: S.baseL,
      over: fill(poly([W0, W1, [1240, W1[1] + 60], [760, W1[1] - 44], [300, W0[1] + 116], [-160, W0[1] + 70]]), INK, 0.34) }));
    s += foot(-160, 1240, K(0, 1012)[1], fy, 74, 9);
    // beams under the boards, from the wall up to us
    const bm = (a, b, w0, w1, sd) => timber(...K(...a), ...K(...b), w0, w1, { ...WOOD(), under: 22, lit: -1, sd, w: 6, gr: 16, knots: 3 }); s += bm([84, 124], [420, -44], 56, 84, 8) + bm([338, 172], [742, -30], 58, 88, 5) + bm([556, 236], [860, 118], 60, 84, 12);
    const box = [-70, 456, 158, 914], L = [...K(56, 566)]; s += KT.windowPane({ box, t, frame: 30, snowOut: o.snowOut, dayIn: day, bars: [1, 2], light: o.light > 0 ? { x: (o.lightAt ?? [84, 800])[0], y: (o.lightAt ?? [84, 800])[1], a: o.light, swing: o.swing, r: 46 } : null, seed: 6, dens: 1.8, w: 5 });
    s += fill(poly([[-160, 1010], [264, 1010], [240, 1048], [120, 1040], [-160, 1064]]), INK, 0.36);
    // the hanging things: each throws a hard shadow up and to the right of the low fire
    s += fill(disc(84, 1212, 66), INK, 0.36) + KT.copperPan({ x: 64, y: 1229, k: 130 });
    const old = fill(poly([[0, 900], [600, 900], [600, 1600], [0, 1600]]), S.wallD, 0.34); const rg = face(K(101, 734), K(240, 738), K(238, 1003), K(103, 1000), 3, 2); s += fill(poly([K(108, 724), K(250, 728), K(249, 992), K(110, 990)]), INK, 0.36) + KT.kilim(rg, { w: 4.5, rows: 2, fringe: 26, nf: 18, over: old }) + timber(K(94, 733)[0], K(0, 733)[1], K(247, 737)[0], K(0, 737)[1], 13, 13, { ...WOOD(), w: 4, knots: 0, gr: 3 });
    s += floorB(fy, 2060, 500, { n: 13, sp: 0.75 });
    const cy = 1583; s += fill(poly([[840, 1722], [900, 1690], [1240, 1690], [1240, 1766], [930, 1764]]), INK, 0.5); const ch = KT.chest({ x: 1072, y: cy, k: 356, open: o.chestOpen }); s += ch.back + ch.front;
    const light = gloom(300, 1330, 1450, 0.92 * S.nt) + warm(t, 170, 1620, 1150, 0.2 * o.fire, k);
    return { back: s, front: "", light, at: { win: box, lantern: o.lightAt ?? [84, 800], pan: [64, 1229], rug: K(170, 868), chest: ch.at, chestBox: [887, 1443, 1250, 1712], floor: fy, fire: [170, 1560] } };
  },
};
export const VIEW_NAMES = () => Object.keys(V);
export function room(view, o = {}) { if (!V[view]) throw new Error(`kk room: no view "${view}" (${Object.keys(V).join(", ")})`); const q = { t: 0, fire: 1, dayIn: view === "DAY" ? 1 : 0, chestOpen: 0, light: 1, lightAt: null, swing: 0, snowOut: 0.75, ...o }; tones(q); const k = clamp(flicker(q.t, 7), 0.6, 1.15) * q.fire, R = V[view](q, k); R.at.k = k; for (const q of ["back", "front", "light"]) R[q] = KT.pack(R[q]); return R; }
