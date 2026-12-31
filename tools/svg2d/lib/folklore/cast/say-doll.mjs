// La Sayona: THE RAG DOLL (A3, 22 Dec 2026): red wool hair, white face, two black button eyes, green dress, a dark red lipstick kiss on its cheek from frame one. Truth: I4, I7, I9.
// ============================== USAGE ==============================
//   import { doll, dollFace, HEADH } from "./say-doll.mjs";      SY.mood() first.
//   doll({ x, y (its HEAD CENTRE, screen px), k (px per hh of the GIRL in this shot), size 1, rot (deg, + = clockwise; its feet swing to the left), pose, bend (deg, the body trails behind the head: hang / held),
//          swing (deg, wool hair pushed sideways, from your own lag), arms [l, r] (deg, 0 = as sewn), flip, t, seed, rim })
//      -> { svg, over, at: { head, chin, neck, belly, feet, handL, handR (where a child's hands hold it), kiss } }
//   pose "held" (default, a limp straight body) | "hang" (one of its hands is at x, y: she holds it there) | "sit" (on a table or a lap, legs to us) | "jaw"
//   holes true | 0..1          (31-34) five round holes in a neat row across the belly, any pose
//   jaw: doll({ pose: "jaw", k, neck: [x, y], hem: [x, y] (its two ends; the body between is 1.65 * HEADH * k long at rest, up to 15 % more is fine), jaw u 0..1, teeth: [[x, y] x 5] (the TIPS), t })
//        crosswise in the teeth: u 0 = just pushed in, .3 the cloth is pinched and bends, .6 the seams open, 1 the stuffing hangs out.  Order: the dark of the mouth, doll.svg, HER TEETH, doll.over (stuffing round the tips), the girl's hands.
//        at.handL / at.handR = the girl's grips: feed them to girlBody("push", { armL, armR }).
//   dollFace({ x, y, k (px per hh of the DOLL'S OWN head, 700 fills the frame), rot, t }) = shot 10: head only, very close: cloth weave, thread, the kiss big
//   SIZE: the head is HEADH = 0.38 of the girl's hh, as in the three keys; it sits 1.16 hh tall. (The brief's 0.9 tall = size 0.78: too short to lie across five teeth.) I9 at 1080: k 340.
//   cost 9-14 KB. Pure function of its numbers.
// ===================================================================
import * as SY from "../../legend-say-look.mjs";
import { curve, fillP, line, inkP, brush, stroke, blob, scallop, R1 } from "./say-girl-head.mjs";
const { M, E, lerp, clamp, hash, mix, uid } = SY, D = Math.PI / 180;
export const HEADH = 0.38;
const TAU = Math.PI * 2;
// the lipstick print: two lips with a cut gap, dry creases; units = its width
function kiss(c, w, rot, big = false) {
  const a = rot * D, T = ([x, y]) => [c[0] + (x * Math.cos(a) - y * Math.sin(a)) * w, c[1] + (x * Math.sin(a) + y * Math.cos(a)) * w];
  const U = [[-.52, .0, 1], [-.34, -.19], [-.15, -.31], [0, -.22], [.16, -.31], [.36, -.17], [.52, .0, 1], [.27, -.035], [.1, -.06], [0, -.02], [-.12, -.07], [-.28, -.03]], L = [[-.47, .045, 1], [-.27, .045], [-.12, .02], [0, .06], [.12, .03], [.28, .05], [.47, .045, 1], [.33, .22], [.13, .33], [-.12, .33], [-.33, .21]];
  const P = (Q) => Q.map((p) => [...T(p), ...(p[2] ? [1] : [])]), id = uid("k"), d = curve(P(U)) + curve(P(L)); let s = `<clipPath id="${id}"><path d="${d}"/></clipPath>` + fillP(d, E.kiss) + `<g clip-path="url(#${id})">`;
  s += fillP(curve(P([[-.5, .3], [-.3, .16], [0, .23], [.3, .16], [.5, .3], [0, .5]])), mix(E.kiss, E.ink, .3), .6) + fillP(curve(P([[-.3, -.2], [-.14, -.25], [-.05, -.17], [-.2, -.13]])), "#d8556a", .55);
  for (let i = 0; i < (big ? 11 : 5); i++) { const x = lerp(-.36, .36, (i + .5) / (big ? 11 : 5)), up = i % 2, y0 = up ? -.04 : .05, y1 = up ? -.2 - .05 * hash(i) : .24 + .05 * hash(i); s += stroke([[x, y0], [x + .015, (y0 + y1) / 2], [x + .04 * Math.sign(x), y1]].map(T), w * (big ? .018 : .028), M.dollSkin, .75); }
  return s + `</g>`;
}
function head(F, H, q, o, lw) {   // F(x, y) in head heights -> px, rigid; H = head centre
  const face = [[-.07, -.5], [.18, -.48], [.4, -.31], [.5, -.03], [.45, .26], [.25, .45], [0, .5], [-.26, .45], [-.45, .25], [-.5, -.03], [-.4, -.32]].map(([x, y]) => F(x, y)), d = curve(face), id = uid("d"), big = q > 230; let s = fillP(d, M.dollSkin) + `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">`;
  if (big) { const w = uid("w"), z = R1(q * .022); s += `<pattern id="${w}" width="${z}" height="${z}" patternUnits="userSpaceOnUse" patternTransform="rotate(${R1(o.rot ?? 0)} ${R1(H[0])} ${R1(H[1])})"><path d="M0 ${z / 2}H${z}M${z / 2} 0V${z}" stroke="${M.dollSkinD}" stroke-width="${R1(z * .16)}" opacity=".35"/></pattern><path d="${d}" fill="url(#${w})"/>`; }
  s += fillP(curve([[-.6, .1], [-.42, .18], [-.2, .33], [.1, .4], [.4, .32], [.6, .1], [.5, .7], [-.5, .7]].map(([x, y]) => F(x, y))), M.dollSkinD, .5) + fillP(curve([[-.5, -.2], [-.25, -.27], [0, -.33], [.25, -.27], [.5, -.18], [.4, -.6], [-.4, -.6]].map(([x, y]) => F(x, y))), M.dollSkinD, .55);
  s += fillP(curve(blob(...F(-.27, .13), .1 * q, .08 * q, 3)), M.blush, .28);
  for (const [i, x, y] of [[0, -.2, -.05], [1, .17, -.06]]) { const [a, b] = F(x, y), r = .078 * q; s += fillP(curve(blob(a, b, r, r, 5 + i, .05, 9)), E.ink); s += big ? line(curve(blob(a, b, r * .68, r * .68, 8 + i, .03, 9)), r * .1, "#4a3c50") + [[-.24, -.2], [.24, .2], [.24, -.2], [-.24, .2]].map(([u, v]) => fillP(curve(blob(a + u * r, b + v * r, r * .12, r * .12, 2, .05, 7)), "#efe2cc")).join("") + stroke([F(x - .018, y - .016), F(x + .018, y + .016)], r * .16, "#c8b8a4") + stroke([F(x - .05, y - .035), F(x - .025, y - .058), F(x + .01, y - .063)], r * .14, "#fff") : fillP(curve(blob(a - r * .32, b - r * .34, r * .22, r * .22, 1, .05, 7)), "#efe2cc"); }
  s += stroke([F(-.045, .075), F(-.01, .095), F(.02, .07)], .03 * q, mix(M.dollSkinD, M.wool, .4)) + stroke([F(-.17, .19), F(-.1, .25), F(0, .26), F(.05, .225)], .036 * q, E.ink);
  if (big) for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; if (Math.sin(a) < -.35) continue; s += stroke([F(.455 * Math.cos(a), .455 * Math.sin(a)), F(.462 * Math.cos(a + .1), .46 * Math.sin(a + .1))], .012 * q, mix(M.dollSkinD, E.ink, .35)); }
  s += `</g>` + inkP(d, lw);
  return s + kiss(F(.23, .2), .36 * q, (o.rot ?? 0) - 16, big);
}
// wool: every strand grows out of the scalp and falls to the real floor
function strands(F, H, q, o, lw, front) {
  const rot = (o.rot ?? 0) * D, sw = (o.swing ?? 0) * D, dr = front ? -rot * .9 : 0, dn = [Math.sin(sw + dr), Math.cos(sw + dr)], t = o.t ?? 0, sd = o.seed ?? 1; let s = "";
  const L = front ? Math.abs((((o.rot ?? 0) % 360) + 540) % 360 - 180) > 50 ? [] : [[-62, .72], [-40, .8], [42, .8], [64, .7]] : [[-150, .5], [148, .5], [-122, .95], [120, .95], [-100, 1.12], [100, 1.1], [-82, 1.1], [82, 1.12], [-64, 1.05], [64, 1.02], [-45, .85], [46, .85]];
  L.forEach(([deg, len], i) => {
    const a = deg * D, r = F(.46 * Math.sin(a), -.46 * Math.cos(a)), o1 = [Math.sin(a + rot), -Math.cos(a + rot)], wv = Math.sin(t * 1.7 + i * 1.3 + sd) * .02, C = [], l = len * (1 + .12 * (hash(sd + i * 2.3) - .5)) * q;
    const side = Math.sign(o1[0] || 1), low = clamp(o1[1] * 1.4);   // strands already pointing down simply hang
    for (let j = 0; j <= 4; j++) { const u = j / 4, ou = .34 * (1 - (1 - u) ** 2) * (1 - low * .5); C.push([r[0] + (o1[0] * ou * 1.05 + dn[0] * u * u + dn[0] * low * u * .4 + wv * u * 3) * l, r[1] + (o1[1] * ou * .8 + dn[1] * (u ** 1.35) * .92) * l + side * 0]); }
    const w = .135 * q, W = C.map((_, j) => w * [.8, 1, 1.02, 1, .86][j]), col = i % 3 === 1 ? mix(M.wool, M.woolD, .35) : M.wool, e = C[4], a1 = Math.atan2(C[4][1] - C[3][1], C[4][0] - C[3][0]), n1 = [Math.cos(a1), Math.sin(a1)];
    const lft = [], rgt = []; C.forEach((c, j) => { const p = C[Math.max(0, j - 1)], z = C[Math.min(4, j + 1)], dx = z[0] - p[0], dy = z[1] - p[1], m = Math.hypot(dx, dy) || 1; lft.push([c[0] - dy / m * W[j] / 2, c[1] + dx / m * W[j] / 2]); rgt.push([c[0] + dy / m * W[j] / 2, c[1] - dx / m * W[j] / 2]); });
    const d = curve([...lft, [e[0] + n1[0] * w * .42, e[1] + n1[1] * w * .42], ...rgt.reverse()]);
    s += fillP(d, col) + line(d, lw * .72); let tk = "";
    for (let j = 1; j < 9; j++) { const u = j / 9 * 4, m = Math.min(3, Math.floor(u)), v = u - m, x = lerp(C[m][0], C[m + 1][0], v), y = lerp(C[m][1], C[m + 1][1], v), dx = C[m + 1][0] - C[m][0], dy = C[m + 1][1] - C[m][1], z = Math.hypot(dx, dy) || 1, h = w * .3; tk += `M${R1(x - dy / z * h)} ${R1(y + dx / z * h)}L${R1(x + dy / z * h + dx / z * h * .9)} ${R1(y - dx / z * h + dy / z * h * .9)}`; }
    s += line(tk, Math.max(1.2, lw * .3), M.woolD);
  });
  return s;
}
function fringe(F, q, lw) {   // the wool parted over the forehead
  const one = (sg) => { const P = [[.0, -.58], [.22, -.57], [.44, -.42], [.57, -.14], [.58, .1], [.47, .12], [.43, -.1], [.3, -.25], [.14, -.33], [-.02, -.36]].map(([x, y]) => F(sg * x - .02, y)), d = curve(P); return fillP(d, M.wool) + [[[.02, -.5], [.24, -.45], [.42, -.26], [.5, .04]], [[.0, -.43], [.2, -.39], [.36, -.24], [.45, .0]]].map((L) => stroke(L.map(([x, y]) => F(sg * x - .02, y)), lw * .6, M.woolD)).join("") + stroke([[.1, -.53], [.3, -.46], [.45, -.27]].map(([x, y]) => F(sg * x - .02, y)), lw * .5, mix(M.wool, "#ff9a80", .4)) + inkP(d, lw * .85); };
  return one(-1) + one(1);
}
export function doll(o = {}) {
  const q = HEADH * (o.size ?? 1) * (o.k ?? 300), pose = o.pose ?? "held", lw = Math.max(3, .042 * q), li = Math.max(1.5, lw * .5), t = o.t ?? 0, jaw = pose === "jaw", ju = clamp(o.jaw ?? 0), f = o.flip ? -1 : 1;
  let rot = o.rot ?? 0, bend = pose === "sit" ? 0 : (o.bend ?? 0), H = [o.x ?? 0, o.y ?? 0], sp;
  // the spine: y in head heights -> place + angle. The head is rigid, the body bends
  if (jaw) {
    const A = o.neck, B = o.hem, dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1, tc = o.teeth?.length ? o.teeth.reduce((s, p) => [s[0] + p[0] / o.teeth.length, s[1] + p[1] / o.teeth.length], [0, 0]) : [A[0] + dx / 2, A[1] + dy / 2], m = clamp(((tc[0] - A[0]) * dx + (tc[1] - A[1]) * dy) / l / l, .25, .75), sag = (.16 + .26 * ju) * q, N = [-dy / l * Math.sign(dx || 1), dx / l * Math.sign(dx || 1)];
    const at = (u) => { const w = u < m ? u / m : (1 - u) / (1 - m), g = Math.sin(clamp(w, -.3, 1) * Math.PI / 2) ** 1 * sag; return [A[0] + dx * u + N[0] * g, A[1] + dy * u + N[1] * g]; };
    sp = (y) => { const u = (y - .42) / 1.65, p = at(clamp(u, 0, 1)), p2 = at(clamp(u, 0, 1) + (u > .96 ? 0 : .04)), p1 = at(clamp(u, 0, 1) - (u > .96 ? .04 : 0)), a = Math.atan2(p2[1] - p1[1], p2[0] - p1[0]), ex = u < 0 ? u * 1.65 * q : u > 1 ? (u - 1) * 1.65 * q : 0; return [p[0] + Math.cos(a) * ex, p[1] + Math.sin(a) * ex, a - Math.PI / 2]; };
    const h = sp(0); H = [h[0], h[1]]; rot = h[2] / D - 8 * ju;
  } else {
    if (pose === "hang") { const a = rot * D, hx = -.78 * f, hy = -.35; H = [H[0] - (hx * Math.cos(a) - hy * Math.sin(a)) * q, H[1] - (hx * Math.sin(a) + hy * Math.cos(a)) * q]; }
    const L = [[H[0], H[1]]], n = 14; let y = 0; const st = .24; for (let i = 0; i < n; i++) { const a = (rot + bend * clamp((i * st - .3) / 2.2)) * D, p = L[L.length - 1]; L.push([p[0] - Math.sin(a) * st * q, p[1] + Math.cos(a) * st * q]); y += st; }
    sp = (y) => { if (y < 0) { const a = rot * D; return [H[0] - Math.sin(a) * y * q, H[1] + Math.cos(a) * y * q, a]; } const u = clamp(y / st, 0, n - .001), i = Math.floor(u), v = u - i; return [lerp(L[i][0], L[i + 1][0], v), lerp(L[i][1], L[i + 1][1], v), (rot + bend * clamp((y - .3) / 2.2)) * D]; };
  }
  const B = (x, y, c) => { const p = sp(y), a = p[2]; return [p[0] + Math.cos(a) * x * f * q, p[1] + Math.sin(a) * x * f * q, ...(c ? [1] : [])]; }, hr = rot * D, F = (x, y) => [H[0] + (x * f * Math.cos(hr) - y * Math.sin(hr)) * q, H[1] + (x * f * Math.sin(hr) + y * Math.cos(hr)) * q];
  const P = (L) => L.map((p) => B(...p)), piece = (L, col, shade, colS, w = lw) => { const d = curve(P(L)), id = uid("b"); return fillP(d, col) + (shade ? `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${shade(id)}</g>` : "") + inkP(d, w); };
  // a stuffed limb: from -> to in spine units, seams stitched
  const limb = (a, b, w, tip = 1.05) => { const p = B(...a), z = B(...b), dx = z[0] - p[0], dy = z[1] - p[1], l = Math.hypot(dx, dy) || 1, u = [dx / l, dy / l], n = [-u[1], u[0]], W = w * q, Q = (s, v) => [p[0] + u[0] * l * s + n[0] * W * v, p[1] + u[1] * l * s + n[1] * W * v]; const d = curve([Q(0, .8), Q(.4, .95), Q(.8, 1.08), Q(1, .85), Q(1.06, 0), Q(1, -.85), Q(.8, -1.08), Q(.4, -.95), Q(0, -.8)]), id = uid("l"); return fillP(d, M.dollSkin) + `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${fillP(curve([Q(-.1, 1.2), Q(.4, .5), Q(1.2, .45), Q(1.2, 1.4)]), M.dollSkinD, .6)}</g>` + `<path d="${curve([Q(.1, .1), Q(.5, .0), Q(.86, .05)], false)}" fill="none" stroke="${mix(M.dollSkinD, E.ink, .35)}" stroke-width="${R1(li * .8)}" stroke-dasharray="${R1(.06 * q)} ${R1(.045 * q)}"/>` + inkP(d, lw * .9); };
  const sit = pose === "sit", hem = sit ? 1.86 : 2.05; let s = strands(F, H, q, { ...o, rot, t }, lw, false);
  const legs = () => {
    if (sit) return "";
    return [[-1, 0], [1, .06]].map(([g, dy]) => limb([g * .26, 1.9], [g * .3, 2.62 + dy], .165) + piece([[g * .3 - .17, 2.5 + dy], [g * .3 + .17, 2.5 + dy], [g * .3 + .2, 2.68 + dy], [g * .3 + .12, 2.84 + dy], [g * .3 - .12, 2.84 + dy], [g * .3 - .2, 2.68 + dy]], M.woodD, null, "", lw * .85)).join("");
  };
  const ar = o.arms ?? [0, 0], armL = (g, i) => { const base = sit ? [[-.52, 1.0, -.83, 1.72], [.55, .98, .97, 1.52]][i] : pose === "hang" && i === 0 ? [-.4, .72, -.78, -.28] : [[-.4, .78, -.82, 1.42], [.4, .78, .8, 1.45]][i], a = (ar[i] + (jaw ? (i ? 28 : -26) * (1 + .2 * Math.sin(t * 5 + i)) : 0)) * D, dx = base[2] - base[0], dy = base[3] - base[1]; return limb([base[0], base[1]], [base[0] + dx * Math.cos(a) - dy * Math.sin(a), base[1] + dx * Math.sin(a) + dy * Math.cos(a)], .15); };
  s += legs() + armL(-1, 0) + armL(1, 1);
  // the dress
  const dr = sit ? [[-.2, .42], [-.34, .6], [-.42, 1.0], [-.62, 1.45], [-.86, 1.84], [-.6, 2.02], [-.1, 1.98], [.4, 2.02], [.84, 1.84], [.66, 1.4], [.46, 1.0], [.36, .6], [.2, .42]] : [[-.2, .42], [-.35, .6], [-.4, 1.0], [-.5, 1.5], [-.66, 2.0], [-.35, 2.1], [0, 2.06], [.35, 2.11], [.66, 2.0], [.5, 1.5], [.4, 1.0], [.35, .6], [.2, .42]];
  const holeY = 1.24, X5 = [-.36, -.18, 0, .18, .36];
  s += piece(dr, M.dollG, () => {
    let g = fillP(curve(P([[.0, .3], [.14, .8], [.2, 1.3], [.34, 2.2], [1.2, 2.3], [.9, .3]])), M.dollGD, .55) + fillP(curve(P([[-.6, .3], [.6, .3], [.35, .62], [0, .7], [-.35, .62]])), M.dollGD, .6);
    for (const L of [[[-.2, 1.42], [-.25, 1.7], [-.34, 2.02]], [[.08, 1.5], [.1, 1.75], [.16, 2.05]], [[-.3, .75], [-.24, 1.0], [-.27, 1.2]]]) g += stroke(P(L), li * 1.3, mix(M.dollGD, E.ink, .5));
    const yh = hem - .06, Z = Array.from({ length: 17 }, (_, i) => { const x = lerp(-.8, .8, i / 16); return B(x, yh + (i % 2 ? .05 : -.05) - .1 * (1 - (x / .8) ** 2) * (sit ? -.8 : .2)); }); g += line(curve(Z, false), .035 * q, M.pajL);
    return g;
  });
  // puffed sleeves, lace collar, buttons
  for (const g of [-1, 1]) s += piece(sit ? [[g * .22, .44], [g * .46, .55], [g * .72, .92], [g * .62, 1.14], [g * .42, 1.12], [g * .33, .85]] : [[g * .22, .44], [g * .44, .54], [g * .62, .78], [g * .54, .98], [g * .36, .98], [g * .28, .75]], mix(M.dollG, M.dollGD, g * f > 0 ? .4 : .08), () => stroke(P([[g * .36, .62], [g * .44, .8], [g * .47, 1.0]]), li, M.dollGD), "", lw * .9);
  const co = [[-.3, .42], [-.27, .6], [-.13, .68], [0, .71], [.13, .68], [.27, .6], [.3, .42]], cd = scallop([...P(co)].map((p) => p), P(co).slice(1).map(() => .035 * q * f)) + "Z"; s += fillP(cd, M.lace) + line(cd, lw * .6);
  for (const y of [.84, 1.02]) { const [a, b] = B(0, y); s += fillP(curve(blob(a, b, .05 * q, .05 * q, y * 9, .06, 8)), M.pajD) + line(curve(blob(a, b, .05 * q, .05 * q, y * 9, .06, 8)), li * .7); }
  const hv = o.holes === true ? 1 : +(o.holes ?? 0); if (hv > 0) X5.forEach((x, i) => { const [a, b] = B(x, holeY + .02 * Math.sin(i * 2)), r = .062 * q * hv; s += fillP(curve(blob(a, b, r * 1.55, r * 1.5, i + 3, .16, 11)), mix(M.dollGD, E.ink, .3)) + fillP(curve(blob(a, b, r, r, i + 7, .05, 10)), E.ink) + stroke([[a - r * 1.0, b + r * 1.05], [a, b + r * 1.4], [a + r * 1.0, b + r * 1.0]], li * .8, M.stuff, .85); });
  // seams that give way round the teeth, stuffing
  let over = "";
  if (jaw && o.teeth) o.teeth.forEach((p, i) => {
    const open = clamp((ju - .2 - i % 2 * .1) / .6), pin = clamp(ju / .3), w = .13 * q, sd = i * 5 + 2, g = Math.sin(t * 9 + i * 2) * .01 * q * ju;
    if (pin > 0) s += [-1, 1].map((e) => stroke([[p[0] + e * .02 * q, p[1] - .02 * q], [p[0] + e * .13 * q * pin, p[1] + .07 * q], [p[0] + e * .24 * q * pin, p[1] + .1 * q]], li * 1.6 * pin, mix(M.dollGD, E.ink, .6))).join("");
    if (open > 0) { s += fillP(curve([[p[0], p[1] - .6 * q * open, 1], [p[0] + w * .75 * open, p[1] - .2 * q * open], [p[0] + w * .5 * open, p[1] + .12 * q * open], [p[0], p[1] + .24 * q * open, 1], [p[0] - w * .5 * open, p[1] + .12 * q * open], [p[0] - w * .8 * open, p[1] - .2 * q * open]]), E.ink);
      const n = 7, r = (.14 + .1 * hash(sd)) * q * open, cx = p[0] + (hash(sd + 1) - .5) * .1 * q, cy = p[1] + .1 * q * open + g, C = Array.from({ length: n }, (_, j) => { const a = -j / n * TAU, rr = r * (1 + .3 * (hash(sd + j) - .5)); return [cx + Math.cos(a) * rr * .95, cy + Math.sin(a) * rr * 1.15 + .04 * q * open]; }), d = scallop(C, r * .2, true);
      over += fillP(d, M.stuff) + stroke([[cx - r * .4, cy + r * .1], [cx, cy + r * .45], [cx + r * .4, cy + r * .2]], li * .9, mix(M.stuff, M.dollSkinD, .8)) + line(d, lw * .62);
      if (open > .6) over += [0, 1].map((j) => { const z = clamp((open - .6) / .4), a = [cx + (j - .5) * .16 * q, cy + r], b = [a[0] + (hash(sd + j) - .5) * .12 * q, a[1] + (.16 + .14 * hash(sd + j * 3)) * q * z]; return stroke([a, [lerp(a[0], b[0], .5) + .03 * q, lerp(a[1], b[1], .5)], b], li * 1.1, M.pajL); }).join(""); }
  });
  s += head(F, H, q, { ...o, rot: rot * 1 }, lw) + fringe(F, q, lw) + strands(F, H, q, { ...o, rot, t }, lw, true);
  if (sit) for (const [g, x, y] of [[-1, -.36, 2.06], [1, .56, 2.02]]) { s += piece([[x - .3, y - .3], [x - .05, y - .42], [x + .24, y - .32], [x + .3, y], [x, y + .16], [x - .3, y + .02]], M.dollSkin, () => fillP(curve(P([[x - .4, y + .1], [x, y - .16], [x + .4, y - .05], [x + .3, y + .4], [x - .3, y + .4]])), M.dollSkinD, .6)); const sh = P(blob(x + g * .02, y + .08, .29, .245, 6 + g, .03, 10).map(([a, b]) => [a, b])), d = curve(sh); s += fillP(d, M.woodD) + stroke(P([[x - .18, y - .02], [x - .02, y - .09], [x + .14, y - .05]]), li * 1.2, mix(M.woodD, M.wood, .7)) + inkP(d, lw); }
  if (o.rim) { const g = Math.sign(o.rim.side ?? 1), a = g > 0 ? [-1, -.55, -.1, .3] : [Math.PI + 1, Math.PI + .55, Math.PI + .1, Math.PI - .3]; s += stroke(a.map((v) => [H[0] + Math.cos(v) * .455 * q, H[1] + Math.sin(v) * .455 * q]), Math.max(4, .05 * q), o.rim.col ?? E.rim, o.rim.a ?? .9); }
  const at = { head: H, chin: F(0, .5), neck: B(0, .5), belly: B(0, 1.25), feet: B(0, 2.7), handL: B(jaw ? .24 : -.1, jaw ? .62 : 1.15), handR: B(jaw ? .4 : .1, jaw ? 1.72 : 1.5), kiss: F(.23, .2), hole: X5.map((x) => B(x, holeY)) };
  if (jaw) { const dnw = B(.6, .62), up = B(-.6, .62), g = dnw[1] > up[1] ? 1 : -1; at.handL = B(g * .3, .66); at.handR = B(g * .5, 1.72); }
  return { svg: s, over, at };
}
export function dollFace(o = {}) {
  const q = o.k ?? 700, rot = o.rot ?? 0, a = rot * D, H = [o.x ?? 540, o.y ?? 960], F = (x, y) => [H[0] + (x * Math.cos(a) - y * Math.sin(a)) * q, H[1] + (x * Math.sin(a) + y * Math.cos(a)) * q], lw = Math.min(11, .022 * q);
  const body = curve([[-.2, .42], [-.45, .6], [-.7, 1.0], [-.75, 1.6], [.75, 1.6], [.7, 1.0], [.45, .6], [.2, .42]].map((p) => F(...p))), co = [[-.34, .4], [-.31, .6], [-.15, .7], [0, .73], [.15, .7], [.31, .6], [.34, .4]].map((p) => F(...p)), cd = scallop(co, .04 * q) + "Z";
  const s = strands(F, H, q, { ...o, rot }, lw, false) + fillP(body, M.dollG) + inkP(body, lw) + fillP(cd, M.lace) + inkP(cd, lw * .7) + head(F, H, q, { ...o, rot }, lw) + fringe(F, q, lw) + strands(F, H, q, { ...o, rot }, lw, true);
  return { svg: s, over: "", at: { head: H, kiss: F(.23, .2), chin: F(0, .5) } };
}
