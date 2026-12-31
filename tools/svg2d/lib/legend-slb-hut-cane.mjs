// El Silbón: ANOTHER HUT, at night (16). The whole wall is cane with the orange moon behind it; his shadow walks through and doesn't end. Opus 5.6, 30 Dec 2026. USAGE: legend-slb-hut.mjs
import * as LL from "./legend-slb-look.mjs";
import * as T from "./legend-slb-hut-things.mjs";
const { N, M, cv, brushD, fillP, oval, mix, lerp, clamp, hash, uid, R1, R2, TAU, glow } = LL;
const { INK, X0, X1, Y0, Y1, keep, clipS, P2, bag, st, pen, pole, rope, cord, blob, crumb, hatch, earth, lampOf, moths, dust, wash, warm, poolOf, breathe, jit, nz, fray, op, ob, crack } = T;
const FOOT = 1500;                                                                         // the wall ends here
export const CANE = { lamp: [128, 1716, 214], moon: [700, 520], foot: FOOT, people: [540, 1880] };
const stems = () => { const L = []; let x = X0 - 6, i = 0; while (x < X1 + 10) { const w = 13 + 11 * hash(i * 3.7 + 1), gap = 2 + 3.2 * hash(i * 5.3) ** 1.6 + (hash(i * 9.1) > .94 ? 5 : 0); L.push([x + w / 2, w, i]); x += w + gap; i++; } return L; };
const wobX = (x, i, y) => x + 2.6 * nz(y * .0034, i * 1.3) + 5 * jit(i * 7) * ((y - 700) / 1000);
function caneWall() {
  const B = bag(), li = mix(N.moon, "#ffe2a4", .5), base = mix(N.clayS, INK, .42), C = [base, mix(base, N.clay, .16), mix(base, INK, .3), mix(base, N.thatch, .2), mix(base, N.wood, .22)]; let rim = "", rimL = "", nod = "", nodL = "", gr = "", reed = "";
  for (const [x, w, i] of stems()) {
    const y0 = Y0 - 10, y1 = FOOT + 24 + 16 * jit(i), n = 8, A = [], D = []; for (let j = 0; j <= n; j++) { const y = lerp(y0, y1, j / n), X = wobX(x, i, y), z = w / 2 * (1 + .1 * nz(j * 1.7, i)); A.push([X - z, y]); D.push([X + z, y]); } B.add(C[Math.floor(hash(i * 2.3) * 5)], P2([...A, ...D.reverse()]));
    // warm edge where the light licks round the cane: stronger near the moon
    const k = Math.exp(-(((x - CANE.moon[0]) / 520) ** 2)); for (const s of [-1, 1]) { const m = 2 + Math.round(2 * hash(i + s)); for (let q = 0; q < m; q++) { const a = lerp(y0, y1, (q + .2 * hash(i * 3 + q)) / m), b = a + (y1 - y0) / m * (.5 + .45 * hash(i * 7 + q + s)), my = (a + b) / 2, f = (y) => [wobX(x, i, y) + s * (w / 2 - 1.2), y]; const d = pen(f(a), f(my), f(b), 1.5 + 1.8 * k); if (hash(i * 1.9 + q * 3 + s) < .12 + .5 * k) rimL += d; else rim += d; } }
    // knots of the cane, a leaf sheath here and there
    for (let y = y0 + 90 * hash(i * 4.1), j = 0; y < y1; y += 190 + 130 * hash(i * 3 + j), j++) { const X = wobX(x, i, y); nod += pen([X - w / 2, y - 2], [X, y + 4], [X + w / 2, y - 2], 3.4); nodL += pen([X - w * .4, y - 6], [X, y - 2], [X + w * .4, y - 6], 2); if (hash(i * 11 + j) > .8) reed += st([[X + w * .3, y], [X + w * (.2 + jit(i + j)), y + 60], [X + w * .9 * jit(i * 3 + j), y + 120 + 60 * hash(j + i)]], w * .5, [.9, 1, .1]); }
    if (w > 16) gr += pen([wobX(x, i, 100) - w * .16, 100 + 600 * hash(i)], [wobX(x, i, 500) - w * .12, 400 + 600 * hash(i)], [wobX(x, i, 900) - w * .16, 700 + 600 * hash(i)], 2);
  }
  let bat = ""; for (const [j, y] of [150, 712, 1268].entries()) { bat += pole([X0 - 20, y + 6], [X1 + 20, y - 6], 34, { seed: j + 3, f: mix(N.wood, N.woodS, .35), l: mix(N.woodL, N.woodS, .3), lines: 2600, w: 4.4 }); for (let i = 0; i < 11; i++) { const X = X0 + 40 + i * 128 + 26 * jit(i + j * 3); bat += rope([[X - 13, y - 17], [X + 14, y + 17]], 9, 3, mix(M.rope, N.woodS, .35)); } }
  return [B.svg() + fillP(gr, mix(base, N.clayL, .4), .5) + fillP(reed, mix(N.thatchS, N.thatch, .3)) + fillP(rim, mix(N.moon, "#7a2c24", .6), .7) + fillP(rimL, li, .85) + fillP(nod, INK, .85) + fillP(nodL, mix(N.moon, N.clay, .5), .55), bat];
}
function room16() {
  let s = earth(P2([[X0, FOOT + 14], [X1, FOOT + 14], [X1, Y1], [X0, Y1]]), [X0, FOOT + 14, X1, Y1], { seed: 21, n: .7, f: mix(N.floor, N.floorS, .45) }); const B = bag();
  // foot of the wall: a low lip of clay
  s += ob([[X0 - 20, FOOT - 14], [60, FOOT - 26], [300, FOOT - 12], [560, FOOT - 24], [820, FOOT - 14], [1040, FOOT - 26], [X1 + 20, FOOT - 16], [X1 + 20, FOOT + 34], [760, FOOT + 44], [400, FOOT + 34], [X0 - 20, FOOT + 42]], mix(N.clay, N.clayS, .5), 5, fillP(P2([[X0, FOOT + 14], [500, FOOT + 6], [X1, FOOT + 14], [X1, FOOT + 60], [X0, FOOT + 60]]), mix(N.clayS, INK, .3), .8) + fillP(st([[X0, FOOT - 12], [300, FOOT - 6], [700, FOOT - 14], [X1, FOOT - 10]], 7, [1, .5, 1, .5]), mix(N.moon, N.clay, .4), .8) + fillP(hatch(540, FOOT + 14, 1360, 40, .2, 34, 34, 4, 3), INK, .45));
  // sleeping mat of woven palm
  const at = (u, v) => [lerp(lerp(212, 40, v), lerp(930, 1070, v), u), lerp(1660, 1930, v) + 9 * Math.sin(u * 5 + v)]; const E = [...Array.from({ length: 9 }, (_, i) => at(i / 8, 0)), ...Array.from({ length: 4 }, (_, i) => at(1, (i + 1) / 4)), ...Array.from({ length: 8 }, (_, i) => at(1 - (i + 1) / 8, 1))], mf = mix(N.thatch, N.floorS, .25); let a = "", b = "", e = ""; for (let i = 0; i < 15; i++) for (let j = 0; j < 7; j++) { const q = P2([at(i / 15, j / 7), at((i + 1) / 15, j / 7), at((i + 1) / 15, (j + 1) / 7), at(i / 15, (j + 1) / 7)]); if ((i + j) % 2) a += q; for (let k = 1; k < 3; k++) b += (i + j) % 2 ? pen(at(i / 15, (j + k / 3) / 7), at((i + .5) / 15, (j + k / 3 + .04) / 7), at((i + 1) / 15, (j + k / 3) / 7), 2.4) : pen(at((i + k / 3) / 15, j / 7), at((i + k / 3 + .03) / 15, (j + .5) / 7), at((i + k / 3) / 15, (j + 1) / 7), 2.4); } for (let j = 0; j < 22; j++) { const p = at(0, (j + .5) / 22), q = at(1, (j + .5) / 22); e += fray(p[0], p[1], 30, 3.1, 2, 4, j, .4) + fray(q[0], q[1], 30, .1, 2, 4, j + 40, .4); }
  s += fillP(P2([at(-.02, .1), at(1.03, .1), at(1.04, 1.1), at(-.03, 1.1)]), INK, .4) + fillP(e, mf) + ob(P2(E), mf, 4.5, fillP(a, mix(N.thatchS, N.thatch, .45)) + fillP(b, mix(N.thatchS, INK, .4), .7) + fillP(P2([at(.62, 0), at(1, 0), at(1, 1), at(.72, 1)]), N.thatchS, .4) + fillP(st([at(0, .02), at(.5, .03), at(1, .02)], 7, [1, .6, 1]), N.thatchL, .7));
  const mat = s; s = "";
  // big clay jar with a gourd bowl on it, right
  const q = (P) => P.map(([u, v]) => [968 + u * 250, 1742 + v * 250]), jf = mix("#94583a", N.clayS, .3); s += oval(980, 1744, 150, 22, INK, .5) + ob(q([[-.2, -.98], [.2, -.98], [.17, -.84], [.4, -.62], [.46, -.34], [.32, -.06], [.16, 0], [-.16, 0], [-.32, -.06], [-.46, -.34], [-.4, -.62], [-.17, -.84]]), jf, 5, fillP(P2(q([[.06, -1.1], [.6, -1.1], [.6, .1], [.05, .1], [.2, -.4]])), mix(N.clayS, INK, .35), .75) + fillP(st(q([[-.42, -.56], [0, -.48], [.42, -.56]]), 8, [1, 1, 1]) + st(q([[-.45, -.47], [0, -.39], [.45, -.47]]), 5, [1, 1, 1]), mix(jf, INK, .5), .8) + fillP(st(q([[-.33, -.62], [-.4, -.36], [-.27, -.1]]), 17), mix(jf, "#ffcf90", .5), .8) + fillP(crack(985, 1580, 90, 1.7, 3, 5), INK, .7), [0, 1, 6, 7]) + ob(q([[-.27, -1.0], [.27, -1.0], [.19, -.9], [-.19, -.9]]), mix(N.wood, N.woodL, .3), 4.5, fillP(P2(q([[.02, -1.1], [.4, -1.1], [.4, -.8], [.05, -.8]])), N.woodS, .6), [0, 1]) + oval(...q([[0, -1.0]])[0], 68, 13, INK) + oval(...q([[0, -.995]])[0], 58, 9, mix(N.woodS, INK, .3));
  return [mat, s];
}
// the darkness his body makes on the cane. d = outline of him in picture px, a 0..1 -> { behind: it swallows the light in the slits, over: and lies on the canes }
export const shade = (d, a = 1) => a <= .01 || !d ? { behind: "", over: "" } : { behind: fillP(d, "#0a0510", .97 * a), over: `<g style="mix-blend-mode:multiply" opacity="${R2(.8 * a)}">${fillP(d, "#3a2434")}</g>` };
export function cane(wt = 0, o = {}) {
  const [lx, ly, ls] = o.lamp ?? CANE.lamp, [mx, my] = CANE.moon, k = o.light ?? 1, b = breathe(wt * .7 + 5), sd = o.shadow ? shade(o.shadow, o.shadowA ?? 1) : { behind: "", over: "" };
  const sky = keep("caneSky", () => { const id = T.sid(); return `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${mx}" cy="${my}" r="1250"><stop offset="0" stop-color="#fff0c0"/><stop offset=".16" stop-color="${mix(N.moon, "#ffd890", .6)}"/><stop offset=".42" stop-color="${N.moon}"/><stop offset=".75" stop-color="${mix(N.moon, "#8c2c3a", .55)}"/><stop offset="1" stop-color="${mix(N.low, "#8c2c3a", .4)}"/></radialGradient><rect x="${X0}" y="${Y0}" width="${X1 - X0}" height="${FOOT + 180}" fill="url(#${id})"/>`; });
  const fire = T.fireLine(wt, X0, X1, FOOT + 6, 330, { step: 58, seed: 2.6, sparks: 0, f: .4 }) + T.smokeOf(wt, 60, 1240, 900, { c: mix(N.low, "#8c2c3a", .4), a: .3 });
  const [wall, bat] = keep("caneWall", caneWall), [floor, jar] = keep("caneRoom", room16);
  // light through the slits lies on the floor in long stripes
  let str = ""; for (let i = 0; i < 40; i++) { const x = lerp(X0, X1, (i + hash(i * 3)) / 40), w = 3 + 5 * hash(i * 7), x2 = x + (x - mx) * .62, l = 190 + 260 * hash(i * 1.7); str += `M${R1(x - w / 2)} ${FOOT + 40}L${R1(x + w / 2)} ${FOOT + 40}L${R1(lerp(x, x2, l / 450) + w * 1.1)} ${R1(FOOT + 40 + l)}L${R1(lerp(x, x2, l / 450) - w * .8)} ${R1(FOOT + 30 + l)}Z`; }
  const L = { sky: sky + fire + op(1 - k, LL.rect(X0, Y0, X1 - X0, FOOT + 180 - Y0, "#120a1c")), shadeBehind: sd.behind, wall, shadeOver: "", battens: bat, dusk: keep("caneDusk", () => wash([mx - 40, my + 160, 460, 1500], mix(N.top, "#160a18", .6), .8, 1.1)) };
  L.shadeOver = sd.over;
  L.floor = floor + fillP(str, mix(N.moon, "#ffd890", .3), (.3 + .06 * b) * k * (1 - .75 * (o.floorDark ?? 0))) + jar + poolOf(lx, ly + 6, ls * .8, wt) + `<g opacity="${R2(.8 + .2 * breathe(wt))}" style="mix-blend-mode:soft-light">${keep(`caneWarm${lx}`, () => warm([lx + 130, ly - 90, 560], N.lamp, .9, .8))}</g>`;
  L.lamp = oval(lx, ly + 4, ls * .42, ls * .075, INK, .55) + lampOf(lx, ly, ls, wt) + moths(wt, lx, ly - ls * .6, ls * .6, 2, .9);
  L.front = dust(wt, [X0, 700, X1, 1900], 36, mix(N.moon, "#ffe0a0", .5), .55);
  L.all = (q = {}) => L.sky + L.shadeBehind + (q.shadow ?? "") + wall + bat + L.shadeOver + (q.shadow ? `<g opacity=".5" style="mix-blend-mode:multiply">${q.shadow}</g>` : "") + L.dusk + L.floor + L.lamp + (q.people ?? "") + L.front + (q.front ?? ""); return L;
}
