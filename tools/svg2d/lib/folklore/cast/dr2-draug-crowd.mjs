// Wake the dead: MANY drowned: crowd() for 13, 14, 19 and boots() for 14 (D1, Opus, 24 Dec 2026). USAGE: header of dr2-draug.mjs.
//   crowd(t, { ..., vary: true })  the men of the first row lean differently far, so their hands hang at four heights (13; default off, leave it off in 14)
import * as DR from "../../legend-dr2-look.mjs";
import * as DP from "../../legend-dr2-plan.mjs";
import { draugHead, wrap, glowDef, haloDef, f1, line, fill, both, soft, sm } from "./dr2-draug-head.mjs";
import { draug, surf } from "./dr2-draug.mjs";
const { M, E, clamp, lerp, mix, hash } = DR;
// four men: tall / broad / bent / one sleeve empty
const KIND = [{ s: 1.08, fat: .94 }, { s: .98, fat: 1.12, stalk: true }, { s: .9, bent: .35 }, { s: 1.02, empty: true }];
const along = (line, u) => { const n = line.length - 1; if (n < 1) return line[0]; const v = clamp(u) * n, i = Math.min(n - 1, Math.floor(v)); return [lerp(line[i][0], line[i + 1][0], v - i), lerp(line[i][1], line[i + 1][1], v - i)]; };
const scr = (l) => l ? `<g style="mix-blend-mode:screen">${l}</g>` : "";   // his light stays behind whoever stands before him
export function crowd(t, o = {}) {
  const cam = o.cam ?? DP.CAM.LONG, ln = o.line ?? [[-4, 0], [4, 0]], n = o.n ?? ln.length, det = o.detail ?? 5, rise = clamp(o.rise ?? 1), dir = o.dir ?? [0, -1], L = [], at = []; let back = "", light = "";
  for (let i = 0; i < n; i++) { const p0 = n === ln.length ? ln[i] : along(ln, n > 1 ? i / (n - 1) : .5), h = hash(i * 3.7 + 1), sf = o.wave === false ? { fwd: 0, lean: .06, p: 0, glow: 0, well: 0, sway: 0 } : surf(t - .1 * hash(i * 5)), st = (o.stride ?? .55) * (sf.fwd - (o.from ?? 0)), x = p0[0] + (n === ln.length ? 0 : (h - .5) * .5) + dir[0] * st, z = p0[1] + dir[1] * st, q = DP.at(cam, x, 0, z), c = Math.abs(i - (n - 1) / 2) / Math.max(1, (n - 1) / 2), u = clamp(rise * 1.7 - c * .7); if (q.Z < .6 || q.x < -q.m * 1.2 || q.x > 1080 + q.m * 1.2 || u <= 0) continue; L.push({ i, q, sf, u, h }); }
  const near = new Set(L.slice().sort((a, b) => a.q.Z - b.q.Z).slice(0, det).map((a) => a.i)), best = [...near].slice(0, 2); L.sort((a, b) => b.q.Z - a.q.Z);
  for (const { i, q, sf, u, h } of L) {
    const K = KIND[i % 4], m = q.m * K.s, op = o.open ?? 1, turn = o.turn ?? (h - .5) * 36;
    if (near.has(i)) { const d = draug(u < 1 ? "rear" : "roll", { x: q.x, y: q.y, m, t: t + i * .37, seed: i + 2, u, turn, lean: sf.lean + (K.bent ?? 0) + (o.vary ? [0, .3, .1, .42][(i * 3 + 1) % 4] : 0), wave: sf.p, sway: sf.sway, glow: Math.max(.12, sf.glow * .8), well: sf.well, stalk: K.stalk, empty: K.empty, lod: o.lod ?? (m < 330 || !best.includes(i) ? 2 : 1), headLod: o.headLod, part: o.part ?? 1, open: op, look: o.look, dark: o.dark ?? 0, owner: `draug${i}` }); back += d.back + d.front + d.hands; back += scr(d.light); at.push({ x: q.x, y: q.y, m, face: d.at.face }); }
    else { const k = .7 * m, y = q.y - (lerp(-.1, 1.72, u) + .3) * m, w = m * 1.08; const sh = soft([[q.x - w * .9, q.y], [q.x - w * 1.04, y + k * 1.0], [q.x - w * .86, y + k * .32], [q.x - w * .4, y - k * .02], [q.x + w * .4, y - k * .02], [q.x + w * .86, y + k * .32], [q.x + w * 1.04, y + k * 1.0], [q.x + w * .9, q.y]]), hd = draugHead({ x: q.x, y, k, yaw: turn, seed: i + 2, t: t + i, lod: 2, part: 1, open: op, look: o.look, sway: sf.sway, glow: 0, drip: 0, dark: .25, owner: `draug${i}` }); if (y < q.y) { const id = DR.uid("cw"); back += `<clipPath id="${id}"><rect x="-2000" y="-2000" width="6000" height="${f1(2000 + q.y)}"/></clipPath><g clip-path="url(#${id})">` + wrap(both(sh, M.hideD, Math.max(1.2, m * .012)) + line(soft([[q.x - w * .99, y + k * .9], [q.x - w * .82, y + k * .38], [q.x - w * .5, y + k * .1]], false), M.rimD, Math.max(1, m * .012))) + hd.back + hd.front + `</g>`; back += scr(hd.light); } at.push({ x: q.x, y: q.y, m, face: [q.x, y] }); }
  }
  return { back, light, at };
}
export function boots(cam = DP.CAM.LOW, t = 0, o = {}) {
  const ln = o.line ?? [...DP.VIEWS.LOW.draug, [-2.3, .9], [-.6, 1], [.75, 1.1], [2.2, .9]]; return crowd(t, { cam, line: ln, n: ln.length, detail: 7, headLod: 2, stride: .3, ...o });
}
