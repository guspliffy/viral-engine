// Movement base: THE SOFT SLEEVE (30 Dec 2026, Nyi Roro Kidul: Jonny "the arms have quite a lot of glitches ... the shoulders are a bit weird"). For every bent or foreshortened arm.
// Upper arm and forearm are two soft pieces with ONE outline: a round elbow, no notch at the crook, no black tube at the cuff, the hand always comes out from under a plain cuff.
// Switched on per person: person.arm.soft = true (figure.mjs calls this instead of foldedSleeve). Pure function, screen px.
//   softSleeve({ k, sh, el, wr, widths [4 half widths, hh], cloth { f, d, l }, upper(o) = arm() of limbs.mjs with the shoulder options bound, over (upper arm over forearm), inside, foreInside, cuff, end (how far the forearm points at us, 0..1) }) -> { svg, U, F, handTop, wrist, dir }
import { uid, ink, path, taperLine, lineW, mixc, INK, lerp, clamp, f1 } from "./limbs.mjs";
const P2 = (p) => `${f1(p[0])} ${f1(p[1])}`, TAU = Math.PI * 2;
export function softSleeve(q) {
  const { k, sh, el, cloth: c, widths: ws, lt = 1 } = q, w = lineW(k), rE = (ws[1] + ws[2]) / 2 * k, rW = ws[3] * k; let wr = q.wr;
  const uv = [el[0] - sh[0], el[1] - sh[1]], ul = Math.hypot(...uv) || 1, u = [uv[0] / ul, uv[1] / ul]; let fv = [wr[0] - el[0], wr[1] - el[1]], fl = Math.hypot(...fv); const f = fl > 1 ? [fv[0] / fl, fv[1] / fl] : [u[0], u[1]], n = [-f[1], f[0]];
  // the forearm: round at the elbow, straight to the cuff, the cuff bows a little toward the hand
  const m = 8, H = (s) => lerp(rE, rW, s * s * (3 - 2 * s)), side = (g) => Array.from({ length: m + 1 }, (_, i) => { const s = i / m; return [el[0] + f[0] * fl * s + n[0] * g * H(s), el[1] + f[1] * fl * s + n[1] * g * H(s)]; }), back = Array.from({ length: 9 }, (_, i) => { const a = Math.PI / 2 + Math.PI * (i + 1) / 10, x = Math.cos(a) * rE, y = Math.sin(a) * rE; return [el[0] + f[0] * x + n[0] * y, el[1] + f[1] * x + n[1] * y]; });
  const A = side(1), B = side(-1), bow = [wr[0] + f[0] * rW * .3, wr[1] + f[1] * rW * .3], cuffEnd = [A[m], [lerp(A[m][0], bow[0], .62), lerp(A[m][1], bow[1], .62)], bow, [lerp(B[m][0], bow[0], .62), lerp(B[m][1], bow[1], .62)], B[m]];
  const Fd = `M${A.map(P2).join("L")}Q${P2([wr[0] + f[0] * rW * .55, wr[1] + f[1] * rW * .55])} ${P2(B[m])}L${B.slice().reverse().slice(1).map(P2).join("L")}L${back.slice().reverse().map(P2).join("L")}Z`; void cuffEnd;
  // the upper arm: the sleeve of limbs.mjs (its shoulder grows out of the body), cut short so that its end lies inside the round elbow
  const cut = Math.min(.5 * rE, ul * .45), e2 = [el[0] - u[0] * cut, el[1] - u[1] * cut], U0 = q.upper({ from: sh, to: e2, elbow: [(sh[0] + e2[0]) / 2, (sh[1] + e2[1]) / 2], widths: [ws[0], lerp(ws[0], ws[1], .6), rE / k * .95, rE / k * .87], cuff: 0 }).svg + (q.overSleeve ?? "");
  const id = uid("s"), dk = mixc(c.f, c.d, .62), edge = `stroke="${INK}" stroke-width="${f1(w * 2)}" stroke-linejoin="round"`, cr = u[0] * f[1] - u[1] * f[0], inn = Math.sign(cr) || 1, bend = Math.acos(clamp(u[0] * f[0] + u[1] * f[1], -1, 1));
  const C = [[el[0] - f[0] * rE * .3, el[1] - f[1] * rE * .3], ...Array.from({ length: 7 }, (_, i) => [lerp(el[0], wr[0], i / 6), lerp(el[1], wr[1], i / 6)])];
  const fill = `<defs><path id="${id}" d="${Fd}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath><use href="#${id}" fill="${dk}"/><g clip-path="url(#${id}c)"><use href="#${id}" x="${f1(.05 * k * lt)}" y="${f1(-.05 * k)}" fill="${c.f}"/>${(fl > .45 * k || c.bands) && q.foreInside ? `<g opacity="${f1(c.bands ? 1 : clamp((fl / k - .45) / .3))}">${q.foreInside({ C, H: (s) => H(s), k })}</g>` : ""}`;
  // cuff: one quiet line beside the end
  const cq = Math.min(.1 * k, fl * .4), q0 = [wr[0] - f[0] * cq, wr[1] - f[1] * cq], h0 = H(clamp(1 - cq / (fl || 1))), cl = taperLine([[q0[0] + n[0] * h0, q0[1] + n[1] * h0], [q0[0] + f[0] * rW * .26, q0[1] + f[1] * rW * .26], [q0[0] - n[0] * h0, q0[1] - n[1] * h0]], w * .62, { a: 0, b: 0, col: mixc(c.d, INK, .6) });
  const inkF = `<path d="${Fd}" fill="${INK}" ${edge}/>`, inner = inn > 0 ? A : B;   // the forearm's edge on the inside of the bend
  // the crook: where the forearm lies on the upper arm its edge is drawn a short way, thinning out toward the elbow
  const crook = bend > .5 ? (() => { const reach = clamp((rE / Math.max(.25, Math.tan(Math.max(.3, (Math.PI - bend)) / 2)) + rE * .25) / Math.max(1, fl), .12, 1), L = Array.from({ length: 6 }, (_, i) => { const s = lerp(reach, 0.02, i / 5) * m, j = Math.min(m - 1, Math.floor(s)), e = s - j; return [lerp(inner[j][0], inner[j + 1][0], e), lerp(inner[j][1], inner[j + 1][1], e)]; }); return taperLine(L, w * 1.05, { a: 0, b: .75 }); })() : "";
  const fore = (o) => (o ? inkF : "") + fill + "</g>" + cl;
  if (!q.under) { const svg = inkF + U0 + fill + `</g>` + cl + restEdge() + crook; return { svg, U: U0, F: inkF + fill + "</g>" + cl, handTop: !!q.handTop, wrist: wr, dir: Math.atan2(f[1], f[0]) * 360 / TAU }; }
  // the forearm goes behind the upper arm: the round elbow closes over the end of the upper arm, the rest stays under it
  const cap = `<clipPath id="${id}e"><circle cx="${f1(el[0])}" cy="${f1(el[1])}" r="${f1(rE - w * .1)}"/></clipPath><g clip-path="url(#${id}e)">${fill}</g></g>`, ou = [-u[1] * -inn, u[0] * -inn], iu = [-ou[0], -ou[1]], line = taperLine([[el[0] - u[0] * rE * .6 + iu[0] * rE * .92, el[1] - u[1] * rE * .6 + iu[1] * rE * .92], [el[0] + iu[0] * rE * .98, el[1] + iu[1] * rE * .98], [el[0] + u[0] * rE * .5 + iu[0] * rE * .8, el[1] + u[1] * rE * .5 + iu[1] * rE * .8], [el[0] + u[0] * rE * .85 + iu[0] * rE * .35, el[1] + u[1] * rE * .85 + iu[1] * rE * .35]], w * .95, { a: 0, b: .7 });
  return { svg: fore(true) + U0 + cap + line, U: U0 + cap + line, F: fore(true), handTop: false, wrist: wr, dir: Math.atan2(f[1], f[0]) * 360 / TAU };
  // the forearm's own outline again where the upper arm's piece or the shade covered it: both long sides past the crook and the cuff
  function restEdge() { return ""; }
}
