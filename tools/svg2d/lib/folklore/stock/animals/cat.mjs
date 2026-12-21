// Folklore stock ANIMAL: the farm tabby (Fable design + build for Rawhead and Bloody Bones, 10 Dec 2026; moved here as built, not redrawn).
// Side-on, facing screen right (dir 1) or left (-1); own palette, one continuous outline (ink pass over every part, then the fills).
//   import { cat, catScare } from "./folklore/stock/animals/cat.mjs";
//   svg += cat({ x, y, k: 9, dir: 1, arch: 0, fur: 0 });       // calm, sitting on the floor line
//   svg += catScare(t, { x, y, k: 9 });                         // t = seconds since the scare starts: arched + staring, hiss at 0.7 s
// st: x, y = floor point under the middle of the body, k = px per cm (9 or more on screen), dir (1), arch (0.8; 0 flat .. 1), fur (1: 22 seeded
//   tufts 1.2-2 cm along the back, bottle-brush tail 7 cm wide; 0 smooth), hiss (0 closed .. 1 open 1.2 cm with 4 teeth + tongue), alarm (1: eyes
//   1.6 cm, 0: 1.3), lash (tail swing, deg, +-12), rock (cm the body rocks back, paws stay, 2 max), step (0..1: the near hind foot lifts, moves
//   6 cm back and sets down), t (s, tuft breathing +-0.15 cm), light (1 = evening: every colour 20 % toward #f2a93b + rim #ffb45a; 0 = day),
//   look (iris / pupil shift, default 0.6), blink (0..1). The cat is 46 cm nose to rump, shoulder 25 (arch peak 33), head 9.5 x 8, ears 4.5,
//   legs 13, tail 28. Deterministic (seeded tufts).
// catScare(t, st): 0.7 s hiss opens in 3 f and holds 0.5 s, rock back 2 cm, one tail lash +-12 deg in 8 f at 0.9 s, 1.4 s one hind foot steps
//   6 cm back (Rawhead used it at story second 22.0: catScare(T - 22, st)).
import { INK, n, D2R, clamp, lerp, mix, shadeOf, uid, smoothD, pathD, shape, line, ellipse, lineW, inkW, hull, P2, headFrame, headLocal, toScreen,
  faceSvg, earSvg, exprOf, bodyFrame, skirtPts, poly } from "../draw.mjs";

const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const seg = (t, a, d) => ease((t - a) / d);
const hash = (i, s = 0) => { const v = Math.sin((i + 1) * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); };

// ------------------------------------------------------------------------------------------------ the cat
const catPal = (light) => {
  const m = (h) => mix(h, "#f2a93b", 0.2 * light);
  const fur = m("#8a7a66");
  return { fur, furS: mix(fur, "#1a1040", 0.3), stripe: m("#4f4238"), white: m("#e6dccb"), whiteS: mix(m("#e6dccb"), "#1a1040", 0.22), nose: m("#c98a84"),
    eye: m("#c9c25a"), pupil: "#15121c", rim: "#ffb45a", mouth: "#3a1820", tongue: "#c9707a", tooth: "#f4ecdc" };
};
// a closed ribbon polygon around a centre line (points [x, y], full widths)
function ribbon(cs, ws, jag = 0) {
  const A = [], Bq = [];
  cs.forEach((p, i) => {
    const a = cs[Math.max(0, i - 1)], b = cs[Math.min(cs.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = ws[i] / 2;
    const j = jag ? (i % 2 ? jag : -jag * 0.2) : 0;
    A.push([p[0] - (dy / l) * (w + j), p[1] + (dx / l) * (w + j)]); Bq.push([p[0] + (dy / l) * (w + (jag ? (i % 2 ? -jag * 0.2 : jag) : 0)), p[1] - (dx / l) * (w + (jag ? (i % 2 ? -jag * 0.2 : jag) : 0))]);
  });
  return [...A, ...Bq.reverse()];
}
function crSample(a, m) {
  const N = a.length - 1, out = [], g = (q) => a[Math.max(0, Math.min(N, q))];
  for (let j = 0; j < m; j++) {
    const f = (j / (m - 1)) * N, i = Math.min(N - 1, Math.floor(f)), v = f - i, p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    out.push([0, 1].map((c) => 0.5 * (2 * p1[c] + (p2[c] - p0[c]) * v + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * v * v + (3 * p1[c] - p0[c] - 3 * p2[c] + p3[c]) * v * v * v)));
  }
  return out;
}
const SPINE_ARCH = [[13.5, 22.5], [9, 26.5], [3, 31], [-3, 33], [-9.5, 31.5], [-15.5, 28], [-20, 24.5], [-22.8, 21]];
const SPINE_FLAT = [[13.5, 24], [9, 25], [3, 25.2], [-3, 25], [-9.5, 24.5], [-15.5, 24], [-20, 22.5], [-22.8, 20]];
const BELLY_ARCH = [[-23.4, 15], [-20.5, 11.5], [-12, 15.5], [-4, 20], [4, 18.5], [10, 14.5], [13.8, 15.2], [16, 19]];
const BELLY_FLAT = [[-23.4, 15], [-20.5, 11.5], [-12, 14], [-4, 15.2], [4, 15], [10, 14.5], [13.8, 15.2], [16, 19]];

export function cat(st = {}) {
  const x = st.x ?? 540, y = st.y ?? 1500, k = st.k ?? 9, dir = (st.dir ?? 1) < 0 ? -1 : 1, t = st.t ?? 0, a = clamp(st.arch ?? 0.8, 0, 1.2), fur = clamp(st.fur ?? 1);
  const hiss = clamp(st.hiss ?? 0), alarm = st.alarm ?? 1, lash = st.lash ?? 0, rock = st.rock ?? 0, step = clamp(st.step ?? 0), light = st.light ?? 1, look = st.look ?? 0.6;
  const C = catPal(light), lw = Math.max(1, 0.2 * k), aa = a / 0.8;
  const X = (u) => x + u * dir * k, Y = (v) => y - v * k, Pt = (u, v) => [X(u), Y(v)], F = (u, v) => `${n(X(u))},${n(Y(v))}`;
  const spine = SPINE_FLAT.map((p, i) => [p[0] - rock, lerp(p[1], SPINE_ARCH[i][1], aa)]), belly = BELLY_FLAT.map((p, i) => [p[0] - rock, lerp(p[1], BELLY_ARCH[i][1], aa)]);
  const sc = (pts) => pts.map(([u, v]) => Pt(u, v));
  const body = smoothD(sc([...spine, ...belly]), true, 0.5);
  const shapes = [body], ink = [], fills = [];
  // legs: ribbons along [top, knee, ankle] + a paw; hind foot step: lift + 6 cm back
  const sw = Math.sin(Math.PI * step), hindDx = -6 * ease(step) * 1, lift = 3.2 * sw;
  const leg = (cs, ws, paw, dx = 0, up = 0) => {
    const pts = crSample(cs.map(([u, v]) => { const w = clamp((14 - v) / 14); return [u + dx * w, v + up * w]; }), 12), wd = crSample(ws.map((w, i) => [i, w]), 12).map((q) => q[1]);
    return { d: smoothD(sc(ribbon(pts.map(([u, v]) => [u, v]), wd)), true, 0.4), paw: [paw[0] + dx, paw[1] + up] };
  };
  const front = (u0) => leg([[8 - rock + u0 * 0.2, 19], [7.2 - rock * 0.5 + u0, 11.5], [10 + u0, 5.5], [11.2 + u0, 1.4]], [4.6, 3.2, 2.0, 2.2], [11.2 + u0, 1.4]);
  const hind = (u0, dx, up) => leg([[-15 - rock, 21], [-9 - rock * 0.5 + u0 * 0.3, 13], [-16 + u0, 7.5], [-14.4 + u0, 1.5]], [8, 4.6, 2.2, 2.4], [-14.4 + u0, 1.5], dx, up);
  const farF = front(3), nearF = front(0), farH = hind(5, 0, 0), nearH = hind(0, hindDx, lift);
  const paws = [nearF, nearH].map((L) => { const p = L.paw; return `M${n(X(p[0] - 1.6))},${n(Y(p[1] - 0.8))} Q${n(X(p[0] - 1.5))},${n(Y(p[1] + 1.5))} ${n(X(p[0] + 0.4))},${n(Y(p[1] + 1.6))} Q${n(X(p[0] + 3.2))},${n(Y(p[1] + 1.2))} ${n(X(p[0] + 3.0))},${n(Y(p[1] - 0.6))} Q${n(X(p[0] + 2))},${n(Y(p[1] - 1.6))} ${n(X(p[0] - 1.6))},${n(Y(p[1] - 0.8))} Z`; });
  const farPaws = [farF, farH].map((L) => { const p = L.paw; return `M${n(X(p[0] - 1.4))},${n(Y(p[1] - 0.8))} Q${n(X(p[0] - 1.3))},${n(Y(p[1] + 1.3))} ${n(X(p[0] + 0.5))},${n(Y(p[1] + 1.4))} Q${n(X(p[0] + 3))},${n(Y(p[1] + 1))} ${n(X(p[0] + 2.8))},${n(Y(p[1] - 0.6))} Z`; });
  const haunch = smoothD(sc([[-22, 14], [-21.5, 22], [-16, 26.5], [-9.5, 23], [-7.5, 15.5], [-11, 10.5], [-18, 10]].map(([u, v]) => [u - rock, v + (aa - 1) * -0.5 * 0 + 0])), true, 0.5);
  // head (local cm, +u forward, +v up, origin = head centre), tilted nose down, turned to the cupboard
  const hc = [17.6 - rock, 19.2], tilt = -18 * D2R, hs = 0.9, G = (u, v) => { const uu = u * hs, vv = v * hs; return Pt(hc[0] + uu * Math.cos(tilt) - vv * Math.sin(tilt), hc[1] + uu * Math.sin(tilt) + vv * Math.cos(tilt)); };
  const Gd = (u, v) => G(u, v).map(n).join(",");
  const skull = [[-4.4, 0.4], [-3.4, 3.2], [0, 4.4], [3.2, 3.4], [4.9, 1.6], [6.9, 0.5], [7.1, -0.7], [6.1, -1.6], [3.3, -2.3], [1.6, -3.8], [-1.6, -4.3], [-4, -2.9]].map(([u, v]) => G(u, v));
  const jawA = hiss * 24 * D2R, cnr = [3.3, -2.3], jw = [[3.3, -2.3], [6.1, -1.6], [5.7, -2.8], [3.7, -4.0], [1.6, -4.3]].map(([u, v]) => { const du = u - cnr[0], dv = v - cnr[1], c2 = Math.cos(-jawA), s2 = Math.sin(-jawA); return [cnr[0] + du * c2 - dv * s2, cnr[1] + du * s2 + dv * c2]; });
  const jawD = smoothD(jw.map(([u, v]) => G(u, v)), true, 0.3), skullD = smoothD(skull, true, 0.5);
  const neck = smoothD(sc([[13.4 - rock, 24.6], [15.2 - rock, 22.5], [17 - rock, 14.5], [13 - rock, 14.8], [10 - rock, 19]]), true, 0.5);
  // tail: a bottle brush held up in a hook, lashing about its root
  const ta = lash * D2R, r0 = [-22.4 - rock, 21.5], rot = ([u, v]) => { const du = u - r0[0], dv = v - r0[1]; return [r0[0] + du * Math.cos(ta) - dv * Math.sin(ta), r0[1] + du * Math.sin(ta) + dv * Math.cos(ta)]; };
  const tc = crSample([[-22.4 - rock, 21.5], [-26.2 - rock, 27.5], [-27.2 - rock, 35.5], [-24 - rock, 41.5], [-19.6 - rock, 41.2]].map(rot), 22);
  const tw = tc.map((_, j) => lerp(3.4, 7, Math.sin(Math.min(1, j / 8) * Math.PI / 2)) * (1 - 0.55 * Math.max(0, (j - 15) / 6) ** 1.5) * (0.5 + 0.5 * fur) + (fur ? 0 : -1));
  const tailPts = sc(ribbon(tc, tw, 0.7 * fur)), tailD = pathD(tailPts), tailSm = smoothD(sc(ribbon(tc, tw)), true, 0.4);
  const tailPath = fur ? tailD : tailSm;
  // tufts along the back (22 seeded, 1.2-2 cm, breathing +-0.15)
  const sp = crSample(spine, 60), cum = [0]; for (let i = 1; i < sp.length; i++) cum.push(cum[i - 1] + Math.hypot(sp[i][0] - sp[i - 1][0], sp[i][1] - sp[i - 1][1]));
  let tuftD = [];
  if (fur > 0) for (let i = 0; i < 22; i++) {
    const want = (cum.at(-1) * (i + 0.5)) / 22, j = Math.max(1, cum.findIndex((c) => c >= want)), p = sp[j], q0 = sp[j - 1], tx = p[0] - q0[0], ty = p[1] - q0[1], tl = Math.hypot(tx, ty) || 1;
    const nu = ty / tl, nv = -tx / tl, up = nv >= 0 ? 1 : -1, len = (1.2 + 0.8 * hash(i, 1) + 0.15 * Math.sin(2 * Math.PI * (0.8 * t + i * 0.137))) * fur, wd = 0.65 + 0.3 * hash(i, 2), lean = 0.55 + 0.3 * hash(i, 4);
    const nn = [nu * up, nv * up], bk = [tx / tl, ty / tl], base = [-0.0, 0];
    const b1 = [p[0] - bk[0] * wd, p[1] - bk[1] * wd - 0.3], b2 = [p[0] + bk[0] * wd, p[1] + bk[1] * wd - 0.3], tip = [p[0] + nn[0] * len + bk[0] * len * lean, p[1] + nn[1] * len + bk[1] * len * lean];
    tuftD.push(`M${F(...b1)} L${F(...tip)} L${F(...b2)} Z`);
  }
  // ---- compose: shadow, far legs, then ONE ink pass and ONE fill pass over the near parts (+ head + neck), then markings
  let s = `<ellipse cx="${n(x)}" cy="${n(y + 0.3 * k)}" rx="${n(25 * k)}" ry="${n(2.6 * k)}" fill="#0c0714" opacity="0.30"/><ellipse cx="${n(x)}" cy="${n(y + 0.2 * k)}" rx="${n(20 * k)}" ry="${n(1.6 * k)}" fill="#0c0714" opacity="0.28"/>`;
  const far = [farF.d, farH.d, ...farPaws];
  s += far.map((d) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${n(lw * 2.2)}" stroke-linejoin="round"/>`).join("") + far.map((d) => `<path d="${d}" fill="${C.furS}"/>`).join("");
  s += `<path d="${farF.d}" fill="none"/>`;
  const parts = [{ d: tailPath, poly: !!fur }, { d: body }, { d: haunch }, { d: neck }, { d: nearF.d }, { d: nearH.d }, ...paws.map((d) => ({ d })), ...tuftD.map((d) => ({ d }))];
  s += parts.map((p) => `<path d="${p.d}" fill="none" stroke="${INK}" stroke-width="${n(lw * 2.2)}" stroke-linejoin="round"/>`).join("");
  // far ear (behind the head), head ink
  const earFar = [[-1.2, 3.6], [-5.8, 4.6], [-3.4, 1.6]].map(([u, v]) => G(u, v)), earNear = [[-0.2, 4], [-5.4, 6], [-2.6, 1.8]].map(([u, v]) => G(u, v));
  s += `<path d="${pathD(earFar)}" fill="${C.furS}" stroke="${INK}" stroke-width="${n(lw)}" stroke-linejoin="round"/>`;
  s += `<path d="${skullD}" fill="none" stroke="${INK}" stroke-width="${n(lw * 2.2)}" stroke-linejoin="round"/><path d="${jawD}" fill="none" stroke="${INK}" stroke-width="${n(lw * 2.2)}" stroke-linejoin="round"/>`;
  s += parts.map((p) => `<path d="${p.d}" fill="${C.fur}"/>`).join("");
  // markings clipped to body + legs + tail
  const cid = uid("cb"), cid2 = uid("ct");
  s += `<clipPath id="${cid}"><path d="${body}"/><path d="${haunch}"/><path d="${neck}"/><path d="${nearF.d}"/><path d="${nearH.d}"/></clipPath><g clip-path="url(#${cid})">`;
  const spineV = (u) => { for (let i = 0; i < spine.length - 1; i++) { const p = spine[i], q = spine[i + 1]; if (u <= p[0] && u >= q[0]) return lerp(p[1], q[1], (p[0] - u) / (p[0] - q[0] || 1)); } return spine[0][1]; };
  for (let i = 0; i < 9; i++) {
    const u = 9.2 - i * 2.9 - rock, v0 = spineV(u + rock) + 1.2, len = 11 - 3 * Math.abs(i - 3) / 4 - (i > 6 ? 1 : 0), lean = -1.4 - 0.1 * i;
    const cs = crSample([[u + 0.4, v0], [u + lean * 0.4, v0 - len * 0.5], [u + lean, v0 - len]], 7);
    s += `<path d="${pathD(sc(ribbon(cs, [1.9, 1.7, 1.4, 1.2, 0.9, 0.6, 0.2])))}" fill="${C.stripe}" opacity="0.92"/>`;
  }
  s += `<path d="${pathD(sc(ribbon(crSample(spine.slice(0, 7).map(([u, v]) => [u, v - 1.4]), 20), Array.from({ length: 20 }, () => 1.3))))}" fill="${C.stripe}"/>`;
  // white chest + belly
  s += `<path d="${smoothD(sc([[17, 22], [14.2, 21], [11.5, 16], [10, 12.8], [13.8, 12.8], [18, 16]]), true, 0.5)}" fill="${C.white}"/>`;
  s += `<path d="${smoothD(sc([[2.6, 17.6], [-4.6, 18.2], [-5.8, 14.2], [4, 13.2], [9, 14]].map(([u, v]) => [u - rock, v])), true, 0.5)}" fill="${C.white}" opacity="0.8"/>`;
  // leg bars + socks
  for (const L of [nearF, nearH, farF, farH]) { const p = L.paw; s += `<path d="${smoothD([...[[-1.7, 4.5], [-1.2, 5.6], [-0.4, 4.8], [0.4, 5.7], [1.2, 4.9], [2.0, 5.6], [2.6, 4.3]].map(([du, v]) => Pt(p[0] + du, p[1] - 1.4 + v - 3.4)), ...[[2.9, 0.2], [2.4, 0.4], [-0.5, 0.1], [-1.8, 0.2]].map(([du, v]) => Pt(p[0] + du, p[1] + v - 1.5))], true, 0.15)}" fill="${C.white}"/>`; }
  for (const [u, v] of [[8.4, 11], [8.7, 8.5], [-17, 8.4]]) s += `<path d="M${F(u - 2, v)} Q${F(u, v + 0.6)} ${F(u + 2.2, v - 0.2)}" fill="none" stroke="${C.stripe}" stroke-width="${n(0.8 * k)}" stroke-linecap="round" opacity="0.8"/>`;
  s += `</g>`;
  // tail rings + dark tip + stripes of the haunch
  s += `<clipPath id="${cid2}"><path d="${tailPath}"/></clipPath><g clip-path="url(#${cid2})">`;
  for (let j = 3; j < 22; j += 3) { const p = tc[j], q0 = tc[j - 1], dx = p[0] - q0[0], dy = p[1] - q0[1], l = Math.hypot(dx, dy) || 1; s += `<path d="M${n(X(p[0] - (dy / l) * 5 * dir))},${n(Y(p[1] + (dx / l) * 5))} L${n(X(p[0] + (dy / l) * 5 * dir))},${n(Y(p[1] - (dx / l) * 5))}" stroke="${C.stripe}" stroke-width="${n(1.15 * k)}" opacity="0.95"/>`; }
  s += `<circle cx="${n(X(tc.at(-1)[0]))}" cy="${n(Y(tc.at(-1)[1]))}" r="${n(2.6 * k)}" fill="${C.stripe}"/></g>`;
  s += `<path d="${haunch}" fill="none"/>`;
  for (let i = 0; i < 4; i++) { const u = -12 - i * 2.6 - rock, v = 24 - i * 0.5 - (i > 2 ? 1 : 0); s += `<path d="${pathD(sc(ribbon(crSample([[u + 1, v + 1], [u - 0.6, v - 3], [u - 1.6, v - 7]], 6), [1.6, 1.4, 1.2, 1, 0.7, 0.3])))}" fill="${C.stripe}" opacity="0.9" clip-path="url(#${cid})"/>`; }
  // ears flat back + head
  s += `<path d="${pathD(earNear)}" fill="${C.fur}" stroke="${INK}" stroke-width="${n(lw)}" stroke-linejoin="round"/><path d="${pathD([[-0.4, 3.6], [-3.8, 5], [-2.4, 2.4]].map(([u, v]) => G(u, v)))}" fill="${C.nose}" opacity="0.55"/>`;
  s += `<path d="${skullD}" fill="${C.fur}"/>`;
  const hcid = uid("ch"); s += `<clipPath id="${hcid}"><path d="${skullD}"/></clipPath><g clip-path="url(#${hcid})">`;
  s += `<path d="${smoothD([[3.2, -0.3], [5.6, -0.6], [7.4, -0.6], [7.2, -2.6], [4.4, -3.4], [1.2, -4.8], [1.6, -2.4]].map(([u, v]) => G(u, v)), true, 0.4)}" fill="${C.white}"/>`;
  for (const [ua, va, ub, vb] of [[-0.6, 4.6, -0.2, 1.6], [0.9, 4.5, 1.1, 2], [2.2, 4.1, 2.8, 2.6], [-3.4, 0.4, -0.8, -1.2], [-3.2, -1.4, -0.4, -2.6]]) s += `<path d="M${Gd(ua, va)} L${Gd(ub, vb)}" stroke="${C.stripe}" stroke-width="${n(0.65 * k)}" stroke-linecap="round"/>`;
  s += `</g>`;
  // mouth: open wedge + lower jaw + teeth + tongue
  if (hiss > 0.02) {
    const m0 = G(...cnr), up = G(6.1, -1.6), lo = G(...jw[1]), mid = G(4.6, -2.0), dk = [m0, up, lo, G(...jw[0])];
    s += `<path d="${pathD([G(3.3, -2.3), G(5.9, -1.5), G(...jw[1]), G(...jw[2]), G(...jw[0])])}" fill="${C.mouth}" stroke="${INK}" stroke-width="${n(lw * 0.8)}" stroke-linejoin="round"/>`;
    s += `<path d="${smoothD([G(...jw[0]), mid, G(...jw[2])].map((p) => p), false, 0.4)}" fill="none"/>`;
    const tg = jw[2]; s += `<ellipse cx="${n(G(tg[0] - 1.2, tg[1] + 0.5)[0])}" cy="${n(G(tg[0] - 1.2, tg[1] + 0.5)[1])}" rx="${n(1.2 * k * hs)}" ry="${n(0.45 * k * hs)}" fill="${C.tongue}" transform="rotate(${n(-18 * dir)} ${n(G(tg[0] - 1.2, tg[1] + 0.5)[0])} ${n(G(tg[0] - 1.2, tg[1] + 0.5)[1])})"/>`;
    for (const [uu, vv, d2] of [[5.6, -1.5, -1], [4.3, -1.9, -1]]) s += `<path d="${pathD([G(uu - 0.35, vv), G(uu + 0.35, vv), G(uu, vv + d2 * 1.0)])}" fill="${C.tooth}"/>`;
    for (const [uu, vv] of [[5.4, -1.7], [4.0, -2.3]]) { const jx = (p) => { const du = p[0] - cnr[0], dv = p[1] - cnr[1], c2 = Math.cos(-jawA), s2 = Math.sin(-jawA); return [cnr[0] + du * c2 - dv * s2, cnr[1] + du * s2 + dv * c2]; }; const a1 = jx([uu - 0.3, vv - 0.6]), a2 = jx([uu + 0.3, vv - 0.6]), a3 = jx([uu, vv + 0.3]); s += `<path d="${pathD([G(...a1), G(...a2), G(...a3)])}" fill="${C.tooth}"/>`; }
  }
  s += `<path d="${jawD}" fill="${hiss > 0.02 ? C.white : C.white}" stroke="${INK}" stroke-width="${n(lw * 0.9)}" stroke-linejoin="round"/>`;
  s += `<path d="${skullD}" fill="none" stroke="${INK}" stroke-width="${n(lw * 0.7)}" stroke-linejoin="round" opacity="0"/>`;
  // nose + eye (round pupil in alarm, glaring toward the cupboard) + whiskers back
  s += `<path d="${pathD([G(6.6, 0.7), G(7.5, 0.3), G(7.1, -0.7)])}" fill="${C.nose}" stroke="${INK}" stroke-width="${n(lw * 0.7)}" stroke-linejoin="round"/>`;
  const ew = (1.3 + 0.3 * alarm), ec = G(3.0, 1.5), bl = clamp(st.blink ?? 0);
  if (bl > 0.6) s += `<path d="M${n(ec[0] - ew * k / 2)},${n(ec[1])} Q${n(ec[0])},${n(ec[1] + 0.4 * k)} ${n(ec[0] + ew * k / 2)},${n(ec[1])}" fill="none" stroke="${INK}" stroke-width="${n(lw)}" stroke-linecap="round"/>`;
  else {
    const rx = ew * k / 2 * 1.05, ry = ew * k / 2 * (0.78 + 0.1 * alarm), ecid = uid("ce");
    s += `<clipPath id="${ecid}"><ellipse cx="${n(ec[0])}" cy="${n(ec[1])}" rx="${n(rx)}" ry="${n(ry)}"/></clipPath><ellipse cx="${n(ec[0])}" cy="${n(ec[1])}" rx="${n(rx)}" ry="${n(ry)}" fill="${C.eye}" stroke="${INK}" stroke-width="${n(lw * 0.8)}"/><g clip-path="url(#${ecid})"><circle cx="${n(ec[0] + look * dir * rx * 0.3)}" cy="${n(ec[1] + ry * 0.05)}" r="${n(ry * (0.62 + 0.2 * alarm))}" fill="${C.pupil}"/><circle cx="${n(ec[0] + look * dir * rx * 0.3 - ry * 0.28)}" cy="${n(ec[1] - ry * 0.3)}" r="${n(Math.max(1, ry * 0.2))}" fill="#fff" opacity="0.9"/></g><path d="M${n(ec[0] - rx)},${n(ec[1] - ry * 0.2)} Q${n(ec[0])},${n(ec[1] - ry * 1.5)} ${n(ec[0] + rx)},${n(ec[1] - ry * 0.1)}" fill="none" stroke="${INK}" stroke-width="${n(lw * 0.9)}" stroke-linecap="round"/>`;
  }
  for (const [ua, va, ub, vb] of [[6.0, -0.8, 1.5, -3.6], [6.0, -1.2, 1.0, -4.8], [5.8, -0.4, 0.8, -2.4]]) s += `<path d="M${Gd(ua, va)} L${Gd(ub, vb)}" stroke="${mix(C.white, "#ffffff", 0.3)}" stroke-width="${n(Math.max(0.7, 0.14 * k))}" stroke-linecap="round" opacity="0.8"/>`;
  // rim light (evening): the back, tail top, head top
  if (light > 0) {
    const rim = `opacity="${n(light * 0.7 * 10) / 10}" stroke-linecap="round" fill="none" stroke="${C.rim}"`;
    s += `<path d="${smoothD(sc(spine.slice(0, 7).map(([u, v]) => [u, v + 0.35])), false, 0.5)}" ${rim} stroke-width="${n(0.5 * k)}"/>`;
    s += `<path d="${smoothD(tc.filter((_, j) => j % 2 === 0).map(([u, v]) => [X(u) + 0.0, Y(v) - 0.0]).map(([px, py]) => [px - 0.0, py - 0.0 * k - 0.0]), false, 0.5)}" ${rim} stroke-width="${n(0.25 * k)}" opacity="0.0"/>`;
    s += `<path d="${smoothD([G(-3.4, 3.5), G(0, 4.7), G(3.2, 3.7)], false, 0.5)}" ${rim} stroke-width="${n(0.4 * k)}"/>`;
  }
  return s;
}
export function catScare(t, st = {}) {
  const hissU = seg(t, 0.7, 0.1) * (1 - seg(t, 1.7, 0.3)), rock = 2 * seg(t, 0.7, 0.25) * (1 - seg(t, 1.6, 0.5));
  const lash = t >= 0.9 && t < 0.9 + 8 / 30 ? 12 * Math.sin(((t - 0.9) / (8 / 30)) * 2 * Math.PI) : 0;
  const step = seg(t, 1.4, 0.55);
  return cat({ ...st, hiss: hissU, rock, lash, step, alarm: 1, t });
}
