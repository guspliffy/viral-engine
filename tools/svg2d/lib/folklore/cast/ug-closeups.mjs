// The Unquiet Grave: THE CLOSE-UPS of hands, whole pictures on the plan's anchors (H1, 22 Dec 2026). The scene writer puts the set BEHIND (yard / home view) and its front (grass, light) over it.
// ============================== USAGE ==============================
//   import * as CU from "./folklore/cast/ug-closeups.mjs";      UG.resetIds() and UG.mood() first. Everything is frame px at push 0; put it in the same push <g> as the set. All state 0..1, pure functions. Each returns { svg, at, ... }.
//   handIn({ t, fall, hole, out, fall2, out2, curl })            3B (view HANDIN). fall: the drop comes from the top of the frame to the back of her hand; hole: opens (8 f) with splash + steam; out: the drop leaves below the hand and falls out of the frame;
//                                                                fall2 / out2: the second drop, through the open hole; curl: the lobes close a little in pain.   at { hole, below }
//   stoneTop({ t, put, knife, chop, spray, onion, blade })       15B, 16A (view STONETOP; the set draws the stone, top edge at UP.VIEWS.STONETOP.at.edge). put: hand + onion come down (lands at .5), hand goes away, the onion rolls a finger's width and rocks; knife: the same with the knife (glint at the end);
//                                                                chop: the left hand holds the onion, the knife stands over it, cuts at .45, the halves fall open, wet; spray: fine drops. Lying things stay: put = 1 keeps the onion, knife = 1 keeps the knife; chop > 0 replaces both.   at { onion, cut }
//   lips({ t, lift: [a, b, c, thumb], away: [dx, dy] })          24B (view LIPS). Rose's hand and forearm over the lower face of tomHead at UP.VIEWS.LIPS.at.t. -> { shadow (draw over the face, clip to it if you can), svg, at }.  Peel order: c, b, a, thumb, one every .28 s. The fourth, away, takes the hand out.
//   fingers({ t, slip, sink })                                   7 (view SINK). Three grey lobes stand out of the turf, his hand round them. slip: they slide down through his hand; sink: gone. Brings its own tuft of grass in front.   at { grip }
//   handsOnQuilt({ t, clay, fall, hole, from: [x, y] })          27 (view HANDS). His clay hand in hers; fall: the tear drops from `from` (default top of the frame); hole: one hole through both, steam.   at { hole }
//   mouthHand({ t, press, run, hang, drop, eye: [x, y] })        26 (view NELLFACE). Nell's hand comes up (press 0..1) on her own mouth; run: the tear runs from `eye` over the fingers; hang: it grows at the lowest one; drop: lets go.   -> { svg, path, hang: [x, y], at }  draw after nellHead.front
//   sleeve({ from, via, to (wrist), k, who: "tom" | "nell" | "rose" }), forearm({ from, via, to, k })      a sleeve with an open cuff over a hand's stub / Rose's bare clay forearm; both run out of the frame at `from`.
import * as UG from "../../legend-ug-look.mjs";
import * as UP from "../../legend-ug-plan.mjs";
import * as RC from "./rose-clay.mjs";
import { onion, knife } from "../../legend-ug-props.mjs";
import { hand, handAt, cover, tube, sample, rel, stroke, f1, lineW, WRIST } from "./ug-hands.mjs";
import { logArm } from "../../limbs.mjs";
const { M, E, clamp, lerp, mix, hash } = UG, V = UP.VIEWS, D = Math.PI / 180;
export const ss = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const l2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], dirOf = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) / D;
const out2in = (u) => 1 - Math.pow(1 - clamp(u), 3);
const nearC = (C, i) => { const a = C[Math.max(0, i - 1)], b = C[Math.min(C.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };

function limb(o, W, f, s, marks) {      // a soft tube from -> to, open at both ends
  const { from, to, k } = o, C = sample([from, o.via ?? l2(from, to, 0.5), to], 4), w = lineW(k), H = tube(C, (u) => W(u) * k, { tip: false }), n = H.length / 2, id = UG.uid("c"), ed = rel(H.slice(0, n), false) + rel(H.slice(n), false), g = C.map((p, i) => { const d = nearC(C, i), h = W(i / (C.length - 1)) * k; return (a) => [p[0] - d[1] * h * a, p[1] + d[0] * h * a]; });      // g[i](a): a -1..1 across the limb
  logArm({ owner: o.owner ?? o.who ?? "rose", shoulder: from, elbow: null, wrist: to, headH: k * 0.9, edge: true, ...(o.who === "rose" || !o.who ? { creature: true } : {}) });
  const low = nearC(C, 2)[0] >= 0 ? 1 : -1;      // which side is the lower one
  return { C, g, w, low, svg: `<path d="${ed}" fill="none" stroke="${E.ink}" stroke-width="${f1(w * 1.9)}" stroke-linecap="round"/><clipPath id="${id}"><path d="${rel(H)}"/></clipPath><path d="${rel(H)}" fill="${f}"/><g clip-path="url(#${id})"><path d="${rel([...g.map((q) => q(0.42 * low)), ...g.slice().reverse().map((q) => q(1.3 * low))])}" fill="${s}"/>${marks({ C, g, w, low })}</g>` };
}
export function forearm(o) {
  const k = o.k, r = limb({ who: "rose", ...o }, (u) => lerp(0.115, WRIST.rose, u), M.clay, mix(M.clayS, M.clay, 0.15), ({ g, w, low }) => stroke([g[1](-0.55 * low), g[4](-0.6 * low), g[7](-0.55 * low)], w * 0.7, { col: M.clayL, a: 0.4, b: 0.5 }) +
    RC.crack([g[0](0.1), g[2](-0.2), g[4](0.15), g[6](-0.35)], { k, w: 0.011, seed: 23, branch: 3, lit: 0 }) + RC.crack([g[4](0.15), g[5](0.55), g[6](0.9)], { k, w: 0.008, seed: 31, branch: 1, lit: 0 }));
  let s = r.svg; if (o.hole) { const p = r.g[3](-0.05); s += RC.hole(p[0], p[1], RC.HOLE_R[2] * k, { k, u: o.hole, seed: 5, root: o.root ?? 1, rootLen: 4, t: o.t ?? 0, squash: 0.8, ang: dirOf(o.from, o.to) + 90 }); }
  return { svg: s, at: { wrist: o.to } };
}
export function sleeve(o) {
  const { k, who = "tom" } = o, [f, s, d] = who === "tom" ? [M.shirt, M.shirtS, mix(M.shirtS, E.ink, 0.3)] : who === "nell" ? [M.gown, M.gownS, mix(M.gownS, E.ink, 0.3)] : [M.dress, M.dressS, M.dressD], q = WRIST[who], back = dirOf(o.to, o.via ?? o.from) * D, end = [o.to[0] + Math.cos(back) * 0.07 * k, o.to[1] + Math.sin(back) * 0.07 * k], W = (u) => q * (u > 0.93 ? 1.42 : lerp(2.15, 1.3, Math.pow(u, 0.8)));
  const r = limb({ ...o, to: end, who }, W, f, mix(s, f, 0.15), ({ g, w, low }) => [[[2, -0.9], [3, -0.35], [4, -0.2]], [[4, 0.95], [5, 0.35], [6, 0.2]], [[6, -0.75], [7, -0.3], [7, 0.1]], [[1, 0.8], [2, 0.3], [3, 0.25]]].map((L, i) => stroke(L.map(([a, b]) => g[a](b * low)), w * (i % 2 ? 0.55 : 0.75), { col: d, a: 0.1, b: 0.7 })).join("") +
    (who === "rose" ? [[7, 0.5, 0.05], [6, -0.55, 0.035], [5, 0.6, 0.03]].map(([a, b, z]) => { const p = g[a](b * low); return `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(z * k * 1.3)}" ry="${f1(z * k * 0.8)}" fill="${M.dirt}" opacity=".7"/>`; }).join("") : ""));
  // the open cuff: a lip across the wrist, dark inside line
  const g = r.g[r.g.length - 1], g1 = r.g[r.g.length - 2], a = g(-1), b = g(1), m0 = nearC(r.C, r.C.length - 1), bow = 0.035 * k, m = [(a[0] + b[0]) / 2 + m0[0] * bow, (a[1] + b[1]) / 2 + m0[1] * bow], lip = [a, l2(l2(a, m, 0.5), [m[0], m[1]], 0.35), m, l2(l2(b, m, 0.5), m, 0.35), b];
  let s2 = `<path d="${rel([...lip, g1(1), g1(-1)].map((p, i) => i === 0 || i >= 4 ? [...p, 1] : p))}" fill="${f}"/>` + stroke([l2(b, g1(1), 0.0), l2(m, g1(0), 0.0)], 1, { col: f }) + stroke(lip, r.w * 1.9, { a: 0, b: 0 }) + stroke([g1(-0.96), l2(g1(0), g(0), 0.18), g1(0.96)], r.w * 0.6, { col: d, a: 0.1, b: 0.1 });
  if (who === "rose") s2 += stroke([g(0.35), [g(0.3)[0] + m0[0] * k * 0.06, g(0.3)[1] + m0[1] * k * 0.06 + k * 0.03]], r.w * 0.9, { col: M.dressD, a: 0, b: 0.8 });
  return { svg: r.svg + s2, at: { cuff: end, dir: back / D + 180 } };
}

// ---------- 3B: her folded hand on the dress
export function handIn(o = {}) {
  const t = o.t ?? 0, A = V.HANDIN.at.hand, k = 560, c = clamp(o.curl ?? 0), hu = clamp(o.hole ?? 0);
  // the dress: a hanging column of cloth, big folds, cold earth on it
  const L = [[120, -90], [150, 260], [96, 620], [120, 1000], [70, 1420], [40, 2010]], R = [[930, 2010], [975, 1500], [930, 1080], [968, 640], [920, 280], [948, -90]], id = UG.uid("c"), d = rel([...L.map((p, i) => i === 0 || i === 5 ? [...p, 1] : p), ...R.map((p, i) => i === 0 || i === 5 ? [...p, 1] : p)]), w = 9;
  const fold = (P, a, b) => `<path d="${rel([...P, ...P.slice().reverse().map(([x, y], i) => [x + lerp(b, a, i / (P.length - 1)), y])].map((p, i, z) => i === 0 || i === z.length - 1 ? p : p))}" fill="${mix(M.dressS, M.dress, 0.12)}"/>`;
  let s = `<path d="${d}" fill="${M.dress}" stroke="${E.ink}" stroke-width="${w * 2}" stroke-linejoin="round"/><clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">`;
  s += fold([[800, -100], [770, 300], [815, 700], [830, 1250], [790, 1600], [740, 2010]], 220, 260) + fold([[330, 1230], [350, 1420], [300, 1700], [250, 2010]], 16, 96) + fold([[590, 1260], [612, 1500], [580, 1760], [560, 2010]], 14, 80) + fold([[240, -100], [262, 240], [226, 560], [250, 860]], 60, 14) + fold([[520, -100], [500, 260], [524, 560], [480, 800]], 56, 10);
  for (const [P, z] of [[[[410, -90], [396, 240], [420, 520], [380, 780]], 7], [[[700, -90], [676, 300], [704, 640], [680, 840]], 8], [[[440, 1250], [456, 1480], [420, 1740], [400, 2000]], 7], [[[700, 1240], [722, 1460], [690, 1700], [680, 2000]], 8], [[[190, 1200], [206, 1420], [160, 1700], [140, 2000]], 6]]) s += stroke(P, z, { col: M.dressD, a: 0.3, b: 0.6 });
  for (const [x, y, r] of [[215, 1530, 60], [300, 1620, 34], [845, 330, 46], [770, 1760, 66], [650, 1840, 36], [170, 430, 32]]) s += `<path d="${rel(Array.from({ length: 9 }, (_, i) => { const a = i / 9 * 6.283, q = r * (0.75 + 0.5 * hash(x + i * 3.1)); return [x + Math.cos(a) * q * 1.25, y + Math.sin(a) * q * 0.7]; }))}" fill="${M.dirt}" opacity=".55"/><circle cx="${x + r * 1.7}" cy="${y - r * 0.4}" r="${f1(r * 0.13)}" fill="${M.dirt}"/>`;
  s += RC.hole(262, 1010 - 760, 21, { k, cloth: 1, seed: 3 }) + RC.hole(800, 1530, 27, { k, cloth: 1, seed: 8 });
  const flin = -10 * Math.sin(Math.PI * clamp(c * 1.3)), ang = 164, wr = [A.x + 168, A.y - 62 + flin], h = hand("rose", "folded", { x: wr[0], y: wr[1], ang, side: -1, k, to: "curl", u: 0.75 * ss(0, 1, c), fdir: 154, cover: "sleeve", touch: { id: "dress", at: [A.x, A.y] } });
  const H = h.at.hole, below = [H[0] + 4, H[1] + 0.2 * k];
  // the wet cloth under the hand once a drop has gone through
  const wet = Math.max(ss(0, 0.5, o.out ?? 0), ss(0.6, 1, hu) * 0.4); if (wet > 0) s += `<path d="${rel([[below[0] - 26, below[1] - 40], [below[0] + 26, below[1] - 40], [below[0] + 22, below[1] + 260 * wet], [below[0] + 4, below[1] + 420 * wet], [below[0] - 18, below[1] + 240 * wet]])}" fill="${M.dressD}" opacity=".5"/>`;
  s += h.shadow.replace(/fill="[^"]*"/, `fill="${M.dressD}"`) + "</g>";
  s += h.svg + (hu > 0 ? RC.hole(H[0], H[1], RC.HOLE_R[4] * k * 1.05, { k, u: hu, seed: 4, squash: 0.92, ang }) : "") + sleeve({ from: [1190, 700], via: [950, 850], to: wr, k, who: "rose" }).svg;
  const size = 0.12 * k, drop = (f, u, land) => (f > 0 && f < 1 ? RC.tear({ from: [H[0] - 8, -60], to: H, u: f, k, size, t }) : "") + (land > 0 && land < 1 ? RC.tear({ mode: "land", to: H, from: H, u: land, k, size, t, seed: 5 }) : "") + (u > 0 && u < 1 ? RC.tear({ from: below, to: [below[0] - 6, 2010], u, k, size: size * 0.95, t }) : "");
  s += drop(clamp(o.fall ?? 0), clamp(o.out ?? 0), hu) + drop(clamp(o.fall2 ?? 0), clamp(o.out2 ?? 0), 0);
  return { svg: s, at: { hole: H, below } };
}

// ---------- 15B, 16A: onion and knife on the gravestone
export function stoneTop(o = {}) {
  const t = o.t ?? 0, A = V.STONETOP.at, k = 640, w = A.onion.w, foot = A.onion.y + 0.44 * w, put = clamp(o.put ?? 0), kn = clamp(o.knife ?? 0), chop = clamp(o.chop ?? 0); let s = "";
  const sh = (x, y, rx, a = 0.5) => a > 0.02 ? `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(rx * 0.13)}" fill="${E.ink}" opacity="${(a * 0.6).toFixed(2)}"/>` : "";
  let on = null, cutP = [A.onion.x, foot];
  if (chop <= 0) {
    if (kn > 0 || o.blade) {}
    if (put > 0) {
      const d = ss(0, 0.5, put), y = lerp(A.onion.y - 760, A.onion.y, d), x0 = A.onion.x - 34, v = clamp((put - 0.58) / 0.42), rock = 8 * ss(0, 0.45, v) + 9 * Math.sin(v * Math.PI * 3) * Math.pow(1 - v, 1.4) * ss(0, 0.12, v), rx = x0 + 34 * ss(0, 0.45, v) - rock * D * w * 0.44;
      on = onion({ x: rx, y, w, rock }); s += sh(rx + 10, foot + 3, w * 0.42, d * d);
      const up = ss(0.56, 0.95, put); let h = null; if (up < 1) h = handAt("tom", "put", { grip: [x0 - 6 - 40 * up, y - w * 0.3 - 820 * up * up - 40 * up], ang: 84 - 8 * up, side: 1, k, u: 0, fdir: 78, cover: "sleeve", holds: up > 0 ? undefined : "onion" });
      const op = ss(0.5, 0.62, put); if (h) { const h2 = op > 0 ? handAt("tom", "put", { grip: [x0 - 6 - 40 * up, y - w * 0.3 - 820 * up * up - 40 * up], ang: 84 - 8 * up, side: 1, k, to: "shake", u: op * 0.35, fdir: 78, owner: null }) : h; s += h2.under + on.svg + h2.over + sleeve({ from: [h2.at.wrist[0] - 190, h2.at.wrist[1] - 900], via: [h2.at.wrist[0] - 80, h2.at.wrist[1] - 420], to: h2.at.wrist, k }).svg; } else s += on.svg;
    }
    if (kn > 0) {
      const d = ss(0, 0.5, kn), up = ss(0.6, 1, kn), K = { x: A.knife.x + 26, y: lerp(A.knife.y - 800, A.knife.y + 18, d), w: A.knife.w * 0.96, ang: lerp(-20, -3, d) + 3 * Math.sin(clamp((kn - 0.5) / 0.2) * Math.PI), glint: clamp((kn - 0.55) / 0.42) }, kk = knife(K); s += sh(K.x, A.knife.y + 36, K.w * 0.47, d * d * 0.8);
      if (up < 1) { const g = [kk.at.handle[0] + 30 * up, kk.at.handle[1] - 860 * up * up - 30 * up], h = handAt("tom", "put", { grip: [g[0] - 6, g[1] - 40], ang: 98, side: 1, k, to: "shake", u: 0.35 * ss(0.5, 0.65, kn), fdir: 104, holds: up > 0 ? undefined : "knife", cover: "sleeve" }); s += h.under + kk.svg + h.over + sleeve({ from: [h.at.wrist[0] + 200, h.at.wrist[1] - 900], via: [h.at.wrist[0] + 90, h.at.wrist[1] - 420], to: h.at.wrist, k }).svg; } else s += kk.svg;
    }
    return { svg: s, at: { onion: on?.at ?? null, cut: cutP } };
  }
  // the cut: .0-.25 the knife is lifted, .25-.45 down through the onion, .45-1 the halves fall open
  const lift = ss(0, 0.28, chop), down = Math.pow(clamp((chop - 0.3) / 0.15), 2), open = ss(0.45, 0.82, chop), gone = ss(0.55, 0.9, chop), jig = 1.6 * Math.sin(open * Math.PI * 2) * (1 - open);
  const X = A.onion.x, ang = lerp(lerp(-46, -60, lift), -74, down) + 14 * gone, tip = [lerp(X - 26, X - 6, down) + 210 * gone, lerp(lerp(foot - w * 1.32, foot - w * 1.62, lift), foot - 2, down) - 190 * gone], kw = A.knife.w * 1.12, kc = [tip[0] + 0.5 * kw * Math.cos(ang * D), tip[1] + 0.5 * kw * Math.sin(ang * D)];
  const kk = knife({ x: kc[0], y: kc[1], w: kw, ang, glint: chop < 0.3 ? chop / 0.3 : 0 }), sink = clamp((chop - 0.36) / 0.09);
  on = onion({ x: X, y: A.onion.y, w, cut: open, wet: open, rock: jig });
  s += sh(X - 10, foot + 4, w * lerp(0.44, 0.92, open));
  const pull = 150 * ss(0.5, 0.85, chop), hl = handAt("tom", "stroke", { grip: [X - w * 0.24 - pull, foot - w * 0.62 - pull * 0.12], by: "tip", ang: 16 - 10 * ss(0.5, 0.85, chop), side: 1, k, fdir: 8, owner: "tom.L", holds: pull > 0 ? undefined : "onion", cover: "sleeve" });
  const hr = handAt("tom", "grip", { grip: kk.at.handle, ang: ang - 92 - 360 + 360, side: 1, k, fdir: ang - 118, owner: "tom.R", holds: "knife", cover: "sleeve" });
  const slL = sleeve({ from: [-160, hl.at.wrist[1] - 90], via: [hl.at.wrist[0] - 210, hl.at.wrist[1] - 34], to: hl.at.wrist, k, owner: "tom.L" }).svg, a2 = (ang - 118 + 180) * D, slR = sleeve({ from: [1240, hr.at.wrist[1] + 250], via: [hr.at.wrist[0] + Math.cos(a2) * 190, hr.at.wrist[1] + Math.sin(a2) * 190], to: hr.at.wrist, k, owner: "tom.R" }).svg;
  // while the blade is in the onion the front of the onion hides nothing of it: a slit follows the blade down
  s += on.svg + hl.under + hl.over + slL + kk.svg + hr.under + hr.over + slR;
  if (sink > 0 && open < 0.05) s += "";
  const sp = clamp(o.spray ?? 0); if (sp > 0 && sp < 1) for (let i = 0; i < 22; i++) { const a = (-90 + (hash(i * 2.7) - 0.5) * 150) * D, v = (190 + 330 * hash(i * 5.3 + 1)), q = clamp(sp * 1.15 - 0.15 * hash(i)), x = X + Math.cos(a) * v * q, y = foot - w * 0.75 + Math.sin(a) * v * q + 260 * q * q, r = (3 + 6 * hash(i * 3.9)) * (1 - 0.55 * q); if (q > 0) s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r + 1.8)}" fill="${E.ink}" opacity=".7"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${mix(E.milk, "#ffffff", 0.45)}"/>`; }
  return { svg: s, at: { onion: on.at, cut: cutP } };
}

// ---------- 24B: her hand over his mouth, very close
export function lips(o = {}) {
  const A = V.LIPS.at, k = 1000, ear = [A.t.x - 0.1 * A.t.k, A.t.y + 0.05 * A.t.k], away = o.away ?? [0, 0];
  const h = cover("rose", { mouth: [A.palm.x, A.palm.y], ear, k, lift: o.lift, away, fdir: -140, hole: 1, touch: { id: "tom", at: [A.palm.x, A.palm.y] } }), W = h.at.wrist;
  const f = forearm({ from: [W[0] + 560, W[1] + 560], via: [W[0] + 260, W[1] + 220], to: W, k, t: o.t ?? 0 });
  return { shadow: h.shadow, svg: f.svg + h.svg, at: h.at };
}

// ---------- 7: three lobes out of the turf, his hand round them
export function fingers(o = {}) {
  const t = o.t ?? 0, A = V.SINK.at.fingers, k = 520, sl = clamp(o.slip ?? 0), sk = clamp(o.sink ?? 0), g = [A.x + 20, A.y + 78], dn = 0.12 * k * sl + 0.5 * k * sk;
  const id = UG.uid("c"), h = hand("rose", "grass", { x: g[0] + 14, y: g[1] + 0.27 * k + dn, ang: -92, side: -1, k, stub: false, cover: "turf", crack: 0.6 });
  const hold = [g[0] + 4, g[1] - 92 + 10 * Math.sin(t * 5) * sl], T = handAt("tom", "bar", { grip: hold, ang: 14 + 3 * sl, side: 1, k, fdir: 28, holds: "rose.fingers", cover: "sleeve", to: "push", u: 0.12 * sl + 0.5 * sk });
  const W = T.at.wrist, sv = sleeve({ from: [W[0] - 480, W[1] - 420], via: [W[0] - 210, W[1] - 130], to: W, k }).svg;
  // the turf: a dark mouth in the grass, blades behind and in front
  const blades = (n, y, seed, hgt) => Array.from({ length: n }, (_, i) => { const u = (i + 0.5) / n, x = g[0] - 190 + 380 * u + (hash(seed + i) - 0.5) * 26, a = (u - 0.5) * 1.3 + 0.05 * Math.sin(t * 1.4 + i), l = hgt * (0.65 + 0.6 * hash(seed + i * 3)), z = 13 + 7 * hash(seed + i * 5); return { x, y: y + 26 * Math.sin(u * Math.PI), a, l, z, c: [M.grass, M.grassL, M.grassD, M.grass][i % 4] }; }).map((b) => { const p = [[b.x - b.z, b.y + 20], [b.x - b.z * 0.7 + Math.sin(b.a) * b.l * 0.4, b.y - b.l * 0.5], [b.x + Math.sin(b.a) * b.l, b.y - Math.cos(b.a) * b.l, 1], [b.x + b.z * 0.8 + Math.sin(b.a) * b.l * 0.35, b.y - b.l * 0.42], [b.x + b.z, b.y + 20]]; return `<path d="${rel(p)}" fill="${b.c}" stroke="${E.ink}" stroke-width="6" stroke-linejoin="round" paint-order="stroke"/>`; }).join("");
  let s = blades(11, g[1] - 26, 3, 130) + `<ellipse cx="${f1(g[0])}" cy="${f1(g[1] + 14)}" rx="150" ry="42" fill="${M.soilD}" stroke="${E.ink}" stroke-width="6"/>`;
  s += T.under + `<clipPath id="${id}"><path d="M-80-80H1160V${f1(g[1] + 34)}H-80Z"/></clipPath><g clip-path="url(#${id})">${h.svg}</g>` + T.over + sv + blades(13, g[1] + 48, 11, 92);
  return { svg: s, at: { grip: hold } };
}

// ---------- 27: his hand in hers, one hole through both
export function handsOnQuilt(o = {}) {
  const t = o.t ?? 0, A = V.HANDS.at.hands, k = 640, hu = clamp(o.hole ?? 0), f = clamp(o.fall ?? 0), C = [A.x, A.y];
  const r = handAt("rose", "hold", { grip: [C[0] + 26, C[1] + 34], ang: 142, side: 1, k, fdir: 126, cover: "sleeve", owner: "rose" }), m = handAt("tom", "rest", { by: "palm", grip: [C[0] - 60, C[1] - 10], ang: 38, side: -1, k, clay: o.clay ?? 0.85, fdir: 52, cover: "sleeve", owner: "tom" });
  const RW = r.at.wrist, TW = m.at.wrist, H = [C[0] - 4, C[1] + 34];
  let s = r.shadow + m.shadow + r.svg + sleeve({ from: [RW[0] + 330, RW[1] - 640], via: [RW[0] + 150, RW[1] - 230], to: RW, k, who: "rose" }).svg + m.svg + sleeve({ from: [TW[0] - 330, TW[1] - 640], via: [TW[0] - 150, TW[1] - 220], to: TW, k, who: "tom" }).svg;
  if (hu > 0) s += RC.hole(H[0], H[1], RC.HOLE_R[4] * k * 1.1, { k, u: hu, seed: 4, squash: 0.95 });
  const size = 0.11 * k; if (f > 0 && f < 1) s += RC.tear({ from: o.from ?? [H[0] + 30, -60], to: H, u: f, k, size, t }); if (hu > 0 && hu < 1) s += RC.tear({ mode: "land", from: H, to: H, u: hu, k, size, t, seed: 5 });
  return { svg: s, at: { hole: H } };
}

// ---------- 26: Nell's hand on her own mouth, the tear over the fingers
export function mouthHand(o = {}) {
  const t = o.t ?? 0, A = V.NELLFACE.at, k = A.n.k, p = out2in(o.press ?? 1), run = clamp(o.run ?? 0), hang = clamp(o.hang ?? 0), dr = clamp(o.drop ?? 0), off = [150 * (1 - p), 620 * (1 - p)];
  const h = handAt("nell", "onMouth", { by: "palm", grip: [A.hand.x + 20 + off[0], A.hand.y + 14 + off[1]], ang: -164 + 20 * (1 - p), side: -1, k, fdir: -128, cover: "sleeve", touch: { id: "nell", at: [A.hand.x, A.hand.y] } }), W = h.at.wrist;
  const sv = sleeve({ from: [W[0] + 250, W[1] + 760], via: [W[0] + 130, W[1] + 250], to: W, k, who: "nell" }).svg, S = 0.52 * k, a = -164 * D, T = ([x, y]) => [W[0] + (x * Math.cos(a) + y * Math.sin(a)) * S, W[1] + (x * Math.sin(a) - y * Math.cos(a)) * S];
  const eye = o.eye ?? [A.n.x + 0.17 * k, A.n.y + 0.09 * k], hp = T([0.5, 0.235]), path = [eye, [eye[0] + 0.03 * k, eye[1] + 0.09 * k], T([0.3, -0.16]), T([0.37, 0.02]), T([0.47, 0.13]), hp], size = 0.085 * k; let s = h.svg + sv;
  if (run > 0) s += RC.tear({ mode: "run", path, from: eye, to: hp, u: run, k, size, t });
  if (run >= 1 && dr <= 0) s += RC.tear({ mode: "hang", from: [hp[0], hp[1] - size * 0.2], to: hp, u: hang, k, size: size * lerp(1, 1.5, hang), t });
  if (dr > 0 && dr < 1) s += RC.tear({ from: [hp[0], hp[1] + size * 0.7], to: [hp[0], 2010], u: dr, k, size: size * 1.5, t });
  return { svg: s, shadow: h.shadow, path, hang: hp, at: h.at };
}
