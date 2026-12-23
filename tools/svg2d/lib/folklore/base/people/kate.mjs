// Movement base: KATE (The Dullahan, a girl of ten), on the shared skeleton. Head = her own film head; body, dress and apron are drawn from the joints.
//   const kate = makeKate({ id: "kate", colours: { dress, apron, skin ... } });      st = { P: kate, pose, pos, yaw, face: { expr, look, blink, talk } }
import * as DU from "../../../legend-dul-look.mjs";
import { kateHead, KATE_EXPR, B0 } from "../../cast/dul-heads.mjs";
import { propOf, lerp, clamp, add, sub, mul, len, unit, mv } from "../../../kit/skeleton.mjs";
import { smoothRings, torsoRings, solved, skinOfRings, chainHulls, blob, footSvg, cross } from "../figure.mjs";
import { skirtRings } from "../skirt.mjs";
import { braidArt } from "../braid.mjs";
import { tears } from "../faces.mjs";
import { taperLine, lineW, mixc, path, INK, f1, uid } from "../limbs.mjs";

const COL = { dress: "#46689e", dressD: "#2a3f70", dressL: "#7096c4", apron: "#f4e2c2", apronD: "#bfa49c", sprig: "#3f6aa0", skin: "#f7bd8e", skinS: "#d98c66", skinL: "#ffd6a8" };
const L3 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
export const KATE_PROP = { H: 5, hip: 2.12, knee: 1.16, ankle: 0.2, shoulder: 3.5, neck: 3.74, head: 4.5, sw: 0.35, hw: 0.17, ua: 0.72, fa: 0.64, hand: 0.47, foot: 0.5, hunch: 0 };

export function makeKate(o = {}) {
  const c = { ...COL, ...(o.colours ?? {}) }, dress = { f: c.dress, d: c.dressD, l: c.dressL }, apron = { f: c.apron, d: c.apronD, l: c.apron }, skin = { f: c.skin, s: c.skinS, l: c.skinL };
  return {
    id: o.id ?? "kate", kind: "child", braid: true, bedHair: true, hang: { root: [-0.36, -0.25, -0.1], back: [0, -0.42, -0.2], len: 1.24, r: 0.115, side: "front" }, hangOut: 0.24, prop: propOf({ ...KATE_PROP }), handLen: 0.47, headSize: 0.98, waist: 2.66, skirtLen: 2.1, colours: c,
    faces: { B0, E: KATE_EXPR, calm: "calm", fear: ["fear", "terror"], cry: [{ name: "pleading", open: 0.7, low: 0.24, ms: -0.95, mw: 0.95, mo: 0.014, tear: 1, bi: 0.074, bo: -0.034, bl: 1 }, { name: "pleading", open: 0.7, low: 0.24, ms: -0.7, mw: 1.35, mo: 0.085, mr: 0.52, tear: 1, bi: 0.08, bo: -0.036, kn: 0.008, bl: 1 }],
      scream: [{ name: "terror", mo: 0.15, mw: 1.35, mr: 0.6, ms: -0.1 }, { name: "terror", mo: 0.215, mw: 1.55, mr: 0.6, ms: -0.1, open: 1.36, bi: 0.07 }], lie: [{ name: "lie", ms: 0.34, mw: 0.8, press: 0, pit: 0, bi: 0.02, bo: 0.004, bl: 0.95 }, { name: "calm", ms: 1.05, mw: 1.12, bi: 0.036, bo: 0.004, open: 1.06, bl: 1 }], relief: [{ name: "relief", mo: 0.026, mr: 0.7, mw: 0.62, ms: 0.1, tear: 0.3 }, "relief"] }, skin: () => skin,
    rings: smoothRings([{ h: 2.62, w: 0.352, d: 0.285 }, { h: 2.76, w: 0.36, d: 0.285 }, { h: 3.0, w: 0.4, d: 0.3, off: 0.01 }, { h: 3.28, w: 0.45, d: 0.31, off: 0.01 }, { h: 3.5, w: 0.455, d: 0.28 }, { h: 3.66, w: 0.4, d: 0.22, off: -0.01 }, { h: 3.77, w: 0.27, d: 0.18, off: -0.01 }, { h: 3.84, w: 0.18, d: 0.16 }], 15),
    arm: { widths: [0.168, 0.158, 0.13, 0.11], cloth: () => dress, cuff: 0.075 },
    foot: { w: 0.125, h: 0.17, ankle: 0.1, shaft: 0.1, up: 0.42, toes: true, col: () => ({ f: skin.f, d: skin.s }) },
    skirt: smoothRings([{ h: 0, w: 0.36, d: 0.3 }, { h: 0.18, w: 0.44, d: 0.38 }, { h: 0.42, w: 0.51, d: 0.45 }, { h: 0.7, w: 0.57, d: 0.51 }, { h: 1, w: 0.63, d: 0.57 }], 19).map((r) => ({ s: r.h, w: r.w, d: r.d })),
    head: (st, a) => { DU.mood(st.mood ?? "room"); return kateHead({ ...a, expr: "calm", ...(st.face ?? {}), hair: st.swing?.braid ? { none: true } : st.hair ?? {}, t: st.t ?? 0, seed: 1 }); },
    lowerSets(st) { return [skirtRings(st, this.skirt)]; },
    draw(st, cam) {
      const s = solved(st), { J } = s, k = cam.k, w = lineW(k), T = torsoRings(st), S = skinOfRings(T, cam), n = S.n, K = skirtRings(st, this.skirt), Q = skinOfRings(K, cam), m = Q.n;
      // skirt, apron, band, bow
      const lap = K.mound < 0.5 && unit(sub(L3(J.kneeL, J.kneeR, 0.5), J.pelvis))[1] > -0.6, ap = (lap ? cam.z(mv(s.Rl, [0, 0, 1])) < -0.35 : Q.seen(0, m * 0.4) < -0.56) ? "" : Q.strip(-62, 62, 0, m * 0.8, 12);
      const folds = [-150, -115, 115, 150, 78, -78].map((f) => Q.strip((v) => f + 1 - 5 * v, (v) => f + 2 + 7 * v, m * 0.2, m, 14, lap)).join("");
      let sprig = "", dots = ""; for (let i = 0; ap && i < 10; i++) { const f = -56 + i * 112 / 9, y = m * 0.755; if (Q.seen(f, y) < 0.2) continue; const p = Q.pt(f, y), q = Q.pt(f + 4.2, y - 0.26), r = Q.pt(f - 4.2, y - 0.26), u = Q.pt(f, y - 0.42), e = Q.pt(f + 5.6, m * 0.7); for (const z of [q, r, u]) sprig += `M${f1(p[0])} ${f1(p[1])}L${f1(z[0])} ${f1(z[1])}`; dots += `M${f1(u[0])} ${f1(u[1] - 0.045 * k)}h.1M${f1(e[0])} ${f1(e[1] - 0.02 * k)}h.1`; }
      const inner = `<path d="${folds}" fill="${c.dressD}" opacity=".6"/>` + (ap ? `<path d="${ap}" fill="${INK}" stroke="${INK}" stroke-width="${f1(w * 1.8)}" stroke-linejoin="round"/><path d="${ap}" fill="${c.apron}"/><path d="${Q.strip((v) => 26 + 4 * v, (v) => 32 + 14 * v, m * 0.05, m * 0.8, 14, true)}" fill="${c.apronD}" opacity=".5"/><path d="${Q.strip((v) => -24 - 4 * v, (v) => -19 + 2 * v, m * 0.05, m * 0.8, 14, true)}" fill="${c.apronD}" opacity=".4"/>` : "") + `<path d="${sprig}" stroke="${c.sprig}" stroke-width="${f1(0.034 * k)}" stroke-linecap="round" fill="none"/><path d="${dots}" stroke="${c.sprig}" stroke-width="${f1(0.032 * k)}" stroke-linecap="round"/>`
        ;
      const zs = (a) => cam.z(J["ankle" + a]), feet = ["L", "R"].sort((a, b) => zs(a) - zs(b)).map((q) => footSvg(st, q, cam)).join("");
      const E = K.map((r) => ringPts(r, cam)), sk = blob(chainHulls(E), dress, cam, inner);
      const wr = [{ ...K[0], c: add(K[0].c, mul(unit(sub(K[0].c, K[1].c)), 0.06)) }, { ...K[0], c: add(K[0].c, mul(unit(sub(K[1].c, K[0].c)), 0.07)) }].map((r) => ({ ...r, a: mul(r.a, 1.04), b: mul(r.b, 1.05) })), band = waistband(wr[1], wr[0], apron, cam, w * 0.9);
      // the bow behind her: loops and two tails that hang from the band
      const B = Q.p3(180, 0.25), bz = cam.dir(mv(s.Rl, [0, 0, -1])), bs = cam.px(B), sd = cam.dir(mv(s.Rl, [1, 0, 0]))[0], swing = st.swing?.skirt ? cam.dir(st.swing.skirt.o)[0] * 0.7 : (st.sway ?? 0) * 0.05, bw = (x, y) => [bs[0] + ((bz[0] * 0.08) + x) * k, bs[1] + y * k], wd = 0.35 + 0.65 * Math.abs(sd);
      const tail = (q) => path([bw(q * 0.02, 0.02), bw((q * 0.09) * wd + swing + bz[0] * 0.05, 0.28), bw((q * 0.17) * wd + swing + bz[0] * 0.1, 0.6), bw((q * 0.05) * wd + swing + bz[0] * 0.1, 0.62), bw(q * -0.02 + swing * 0.5 + bz[0] * 0.03, 0.3)].map((p) => [...p])), loop = (q) => path([bw(0, 0), bw(q * 0.13 * wd, -0.12), bw(q * 0.26 * wd + bz[0] * 0.04, -0.07), bw(q * 0.2 * wd + bz[0] * 0.03, 0.07), bw(q * 0.05, 0.05)]);
      const bow = [tail(-1), tail(1), loop(-1), loop(1), path([bw(-0.05, -0.05), bw(0.05, -0.05), bw(0.06, 0.06), bw(-0.06, 0.06)])].map((d) => blob([d], apron, cam, "", { sh: 0.02, w: w * 0.85 })).join(""), bowFront = cam.z(mv(s.Rl, [0, 0, -1])) > 0.12;
      const br = st.swing?.braid ? braidArt(st, cam, { f: DU.M.hairK, d: DU.M.hairKD, l: DU.M.hairKL, tie: { f: DU.M.brass, d: DU.M.brassD, l: DU.M.ember } }) : null;
      const lower = feet + (bowFront ? "" : bow) + sk;
      // bodice, collar, neck
      const seam = S.line(Array.from({ length: 8 }, (_, i) => [0, 1 + i / 7 * (n - 4)])), seamB = S.line(Array.from({ length: 8 }, (_, i) => [180, 1 + i / 7 * (n - 4)])), top = blob(chainHulls(T.map((r) => ringPts(r, cam))), dress, cam, `<path d="${S.patch((v) => 62 - 10 * v, 118, 0, n * 0.45, 6)}${S.patch(-118, (v) => -62 + 10 * v, 0, n * 0.45, 6)}" fill="${c.dressD}" opacity=".35"/>` + [seam, seamB].map((l) => (l ? taperLine(l, w * 0.55, { col: mixc(c.dressD, INK, 0.4) }) : "")).join(""));
      const nk = neck(st, cam, skin, 0.125), cr = [{ ...T[n], c: add(T[n].c, mv(s.Ru, [0, -0.06, 0])), a: mul(T[n].a, 1.34), b: mul(T[n].b, 1.3) }, { ...T[n], c: add(T[n].c, mv(s.Ru, [0, 0.03, 0])), a: mul(T[n].a, 1.12), b: mul(T[n].b, 1.15) }], collar = blob(chainHulls(cr.map((r) => ringPts(r, cam))), { f: mixc(c.dress, c.dressL, 0.35), d: c.dressD }, cam, "", { sh: 0.03, w: w * 0.85 });
      const h = headArt(st, cam);
      return { lower, lowerRings: K, torso: nk + top + band + (bowFront && !towards(s, cam) ? bow : "") + collar, headBack: h.back + (br?.back ?? ""), headFront: (br?.front ?? "") + h.front, at: h.at };
    },
  };
}
export const towards = (s, cam) => cam.z(mv(s.Ru, [0, 1, 0])) > 0.5;   // bent or crawling toward us: the chest lies over belt and band
// a band round the waist: where the upper body bends toward us it comes out of the band's upper rim, so that opening stays free and only the band's lower edge shows. It grows and shrinks with the bend, nothing switches
export function waistband(low, high, c, cam, w) {
  const E = [low, high].map((r) => ringPts(r, cam)), ax = unit(sub(high.c, low.c)), body = blob(chainHulls(E), c, cam, "", { sh: 0.03, w }); if (cam.z(ax) + cam.tilt * ax[1] < 0.02) return body;
  const id = uid("w"), H = E[1], d2 = cam.dir(ax), l2 = (3 * w) / (Math.hypot(...d2) || 1), up = [d2[0] * l2, d2[1] * l2], P = Array.from({ length: 35 }, (_, i) => { const t = Math.PI * 2 * i / 34, p = add(high.c, add(mul(high.a, Math.cos(t)), mul(high.b, Math.sin(t)))); return { q: cam.px(p).slice(0, 2), on: cam.z(sub(p, high.c)) >= -1e-6 }; }), i0 = P.findIndex((p, i) => p.on && !P[(i + 33) % 34].on), rim = []; for (let i = 0; i0 >= 0 && i < 35; i++) { const p = P[(i0 + i) % 34]; if (!p.on) break; rim.push(p.q); }
  return `<clipPath id="${id}"><path clip-rule="evenodd" d="M-9000 -9000H9000V9000H-9000Z${chainHulls([H, H.map((p) => [p[0] + up[0], p[1] + up[1]])])[0]}"/></clipPath><g clip-path="url(#${id})">${body}</g>` + (rim.length > 2 ? taperLine(rim, w, { a: 0.15, b: 0.15 }) : "");
}
export const ringPts = (R, cam, m = 34) => { const c = cam.px(R.c), a = cam.dir(R.a), b = cam.dir(R.b), k = cam.k; return Array.from({ length: m }, (_, i) => { const t = Math.PI * 2 * i / m, x = Math.cos(t), y = Math.sin(t); return [c[0] + (a[0] * x + b[0] * y) * k, c[1] + (a[1] * x + b[1] * y) * k]; }); };
export function neck(st, cam, skin, r, low = -0.16) {   // low = how far it reaches down; an open collar shows it, so it ends higher there
  const { J, Ru, Rh } = solved(st), a = add(J.neck, mv(Ru, [0, low, 0])), b = add(J.head, mv(Rh, [0, -0.28, -0.06])), R = (c, q) => ({ c, a: mv(Ru, [q, 0, 0]), b: mv(Ru, [0, 0, q]) }), E = [R(a, r * 1.04), R(L3(a, b, 0.4), r), R(b, r)].map((x) => ringPts(x, cam, 20));
  return blob(chainHulls(E), { f: mixc(skin.f, skin.s, 0.45), d: skin.s }, cam, "", { sh: 0.05 });
}
// the film head sits on the head joint: turn, nod and tilt come from the skeleton
export function headArt(st, cam) {
  const q = headPose(st, cam), past = st.past ? (t) => { const o = headPose(st.past(t), cam); return { x: lerp(q.x, o.x, 0.45), y: o.y, roll: lerp(q.roll, o.roll, 0.45) }; } : undefined;   // past: loose locks lag behind the head
  const h = st.P.head(st.hairFor ? { ...st, hair: st.hairFor(cam) } : st, { ...q, ...(past ? { past } : {}) }); return st.face?.tears > 0 ? { ...h, front: h.front + tears(st, cam, { ...q, at: h.at }, st.face.tears) } : h;
}
function headPose(st, cam) {
  const s = solved(st), f = cam.rot(mv(s.Rh, [0, 0, 1])), up = cam.rot(mv(s.Rh, [0, 1, 0])), body = cam.rot(mv(s.Ru, [0, 0, 1])), p = cam.px(s.J.head), D = 180 / Math.PI;
  let yaw = Math.atan2(f[0], f[2]) * D; const flat = Math.hypot(f[0], f[2]); if (flat < 0.15) yaw = Math.atan2(body[0], body[2]) * D;
  const roll = Math.atan2(up[0], up[1]) * D, pitch = clamp(Math.asin(clamp(-f[1], -1, 1)) * D * (Math.abs(yaw) > 60 ? 0.35 : 0.8), -20, 28);
  const prof = clamp((Math.abs(yaw) - 30) / 50) * (Math.abs(yaw) > 120 ? 0 : 1);   // seen from the side a nod is a turn in the picture
  const hy = Math.abs(yaw) > 96 && Math.abs(yaw) < 120 ? Math.sign(yaw) * (Math.abs(yaw) < 108 ? 96 : 120) : yaw;
  return { x: p[0], y: p[1], k: cam.k * st.P.headSize, yaw: hy, roll: lerp(clamp(roll, -40, 40), roll, prof), pitch: pitch * (1 - 0.6 * prof), bodyYaw: Math.atan2(body[0], body[2]) * D };
}
