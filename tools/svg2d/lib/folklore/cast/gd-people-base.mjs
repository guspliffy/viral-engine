// Godfather Death: JAKOB on the movement base (P2): one 3-D skeleton for the poses where the whole body works. Use gd-people.mjs.
import * as GD from "../../legend-gd-look.mjs";
import * as GP from "../../legend-gd-plan.mjs";
import { M, E, D, TAU, clamp, lerp, mix, ease, ss, over, l2 } from "./gd-people-kit.mjs";
import { person, SHAPE, ringsFor, skirtOf, shirtCollar, vNeck, throat, taperLine, INK, f1 } from "../base/wardrobe.mjs";
import { camera, scene, reach, within, solved, resetIds as resetBase } from "../base/figure.mjs";
import { standing, hang } from "../base/stand.mjs";
import { add, sub, mul, mv, Ry } from "../../kit/skeleton.mjs";
export const PROP = { H: 6.6, hip: 3.34, knee: 1.78, ankle: 0.26, shoulder: 5.06, neck: 5.28, head: 6.1, sw: 0.53, hw: 0.23, ua: 1.13, fa: 1.0, hand: 0.55, foot: 0.72, hunch: 0 };
const L3 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u)), CACHE = new Map();
// the person in the colours of the moment; head = the film's own head (set by gd-people.mjs)
export const HEAD = { draw: () => ({ back: "", front: "", at: {} }) };
export function jakobP(night, fr = 0) {
  const T = (c, d) => mix(c, d, clamp(fr) * 0.5), sk = { f: mix(M.skin, "#dfeaf2", fr * 0.7), s: mix(M.skinS, "#9ab4cc", fr * 0.7), l: M.skinL }, key = [night, M.shirt, M.nshirt, M.vest, sk.f, fr.toFixed(2)].join(); if (CACHE.has(key)) return CACHE.get(key);
  const prop = { ...PROP }, shirt = { f: M.shirt, d: M.shirtS, l: M.shirt }, ns = { f: T(M.nshirt, E.frost), d: T(M.nshirtS, E.frostD), l: M.nshirt }, vE = (v) => 4 + 30 * v ** 0.85, dark = mix(M.vestD, INK, 0.35);
  const base = { id: "jakob", kind: "man", prop, handLen: 0.55, headSize: 1, skin: sk, colours: {}, hangOut: 0.14, rings: ringsFor(prop, SHAPE.man, { w: night ? 1.03 : 1 }), faces: {}, head: (st, a) => HEAD.draw(st, { ...a, ...(st.headFix?.(a) ?? {}) }) };
  const p = night ? person({ ...base, waist: prop.hip + 0.44, skirtLen: 2.6, onePiece: true,
      top: { c: ns, marks: ({ S, n, w, k }) => { let s = ""; for (const f of [-52, 48, 128, -134, 176]) { const l = S.line(Array.from({ length: 7 }, (_, i) => [f + 3 * Math.sin(i), lerp(n * 0.05, n * 0.86, i / 6)])); if (l) s += taperLine(l, w * 1.6, { a: 0.5, b: 0.5, col: ns.d }); } const l = S.line(Array.from({ length: 6 }, (_, i) => [0, lerp(n * 0.55, n, i / 5)])); return s + (l ? taperLine(l, w * 0.7, { a: 0.3, b: 0 }) : ""); } },
      skirt: { rings: skirtOf([[0, 0.55, 0.4], [0.2, 0.57, 0.43], [0.45, 0.6, 0.46], [0.72, 0.64, 0.5], [1, 0.68, 0.54]]), c: ns, marks: ({ Q, m, w }) => `<path d="${[-150, -108, 108, 150, 66, -64, 14].map((f) => Q.strip((v) => f + 1 - 4 * v, (v) => f + 3 + 7 * v, m * 0.1, m, 12, true)).join("")}" fill="${ns.d}" opacity=".6"/>` + ((l) => (l ? taperLine(l, w * 0.6, { a: 0, b: 0, col: mix(ns.d, INK, 0.3) }) : ""))(Q.line(Array.from({ length: 37 }, (_, i) => [Q.at(m * 0.93).mid - 88 + i * 176 / 36, m * 0.93]), 0)) },
      collar: (q) => shirtCollar(q, ns, sk, 0.86), arm: { widths: [0.235, 0.23, 0.2, 0.165], cloth: () => ns, cuff: 0.12 },
      bareLegs: true, leg: { top: { h: prop.hip + 0.1, w: 0.42, d: 0.3 }, r: [0.22, 0.17, 0.115], hem: 0.9 }, legC: { f: sk.f, d: sk.s }, foot: { w: 0.15, h: 0.2, ankle: 0.115, shaft: 0.115, up: 0.3, toes: true, col: () => ({ f: sk.f, d: sk.s }) } })
    : person({ ...base, 
      top: { c: shirt, marks: (q) => { const { S, n, iOf, w, k } = q, i0 = iOf(prop.shoulder - 0.95), v = (i) => clamp((i - i0) / (n - i0)), e = (i) => (i < i0 ? 0 : vE(v(i)));
        let s = `<path d="${S.patch((u) => e(u * n), 180, 0, n, 14)}${S.patch(-180, (u) => -e(u * n), 0, n, 14)}" fill="${M.vest}"/><path d="${S.patch(62, 122, 0, n * 0.72, 6)}${S.patch(-122, -62, 0, n * 0.72, 6)}" fill="${M.vestD}" opacity=".45"/>`;
        for (const g of [-1, 1]) { const l = S.line(Array.from({ length: 9 }, (_, i) => { const r = lerp(i0, n, i / 8); return [g * e(r), r]; }), 0.02); if (l) s += taperLine(l, w * 0.95, { a: 0, b: 0 }); const h = S.line(Array.from({ length: 9 }, (_, i) => { const r = lerp(i0, n, i / 8); return [g * (e(r) + 7), r]; }), 0.05); if (h) s += taperLine(h, w * 0.8, { col: M.vestL }); }
        const mid = S.line(Array.from({ length: 7 }, (_, i) => [0, lerp(0, i0, i / 6)])), back = S.line(Array.from({ length: 8 }, (_, i) => [180, lerp(0, n * 0.92, i / 7)])); if (mid) s += taperLine(mid, w * 0.8, { a: 0, b: 0 }); if (back) s += taperLine(back, w * 0.55, { col: dark });
        for (const u of [0.12, 0.42, 0.74]) if (S.seen(-6, u * i0) > 0.2) { const p = S.pt(-6, u * i0); s += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(0.034 * k)}" fill="${E.brass}" stroke="${INK}" stroke-width="${f1(w * 0.5)}"/>`; }
        for (const g of [-1, 1]) { const p = S.line([[g * 24, iOf(prop.hip + 0.72)], [g * 36, iOf(prop.hip + 0.74)], [g * 48, iOf(prop.hip + 0.76)]], 0.2); if (p) s += taperLine(p, w * 0.8, { a: 0, b: 0 }); }
        const st = S.line(Array.from({ length: 9 }, (_, i) => [140 + i * 10, iOf(prop.hip + 0.8)]), 0.1); return s + (st ? taperLine(st, w * 1.6, { a: 0, b: 0, col: M.vestL }) : ""); } },
      collar: (q) => shirtCollar(q, shirt, sk),
      arm: { widths: [0.15, 0.142, 0.135, 0.1], cloth: () => ({ f: sk.f, d: sk.s, l: sk.l }), cuff: 0, over: { to: 0.93, widths: [0.225, 0.225, 0.22, 0.2], cloth: () => shirt, cuff: 0.15 } },
      leg: { top: { h: prop.hip + 0.44, w: 0.52, d: 0.375 }, r: [0.3, 0.225, 0.185], hem: 0.92 }, legC: { f: M.trou, d: M.trouD }, foot: { w: 0.18, h: 0.27, ankle: 0.165, shaft: 0.165, up: 0.3, sole: "#2a1a1c", col: () => ({ f: M.boot, d: M.bootD }) } });
  CACHE.set(key, p); return p;
}
// camera so that the head centre lands on x, y. px -> world on the plane through `at` (world) that faces the camera
function shoot(st, o) {
  const c0 = camera({ x: 0, y: 0, k: o.k, yaw: o.cam, tilt: o.tilt ?? 0.08 }), h = c0.px(solved(st).J.head); return camera({ x: o.x - h[0], y: o.y - h[1], k: o.k, yaw: o.cam, tilt: o.tilt ?? 0.08 });
}
const unpx = (cam, p, depth) => { const x = (p[0] - cam.x) / cam.k, y = -(p[1] - cam.y - depth * cam.k * cam.tilt) / cam.k, q = [x, y, depth]; return mv(Ry(-cam.yaw), q); };   // depth = towards us (hh)
const foot = (x, z, o = {}) => ({ ball: [x, o.lift ?? 0, z], yaw: o.yaw ?? 0, planted: !o.lift && !o.pitch, pitch: o.pitch ?? 0 });
const out = (b, st, cam, S = {}) => { const J = solved(st).J, P = (n) => cam.px(J[n]).slice(0, 2); return { ...b, raw: true, at: { headAt: null, neck: P("neck"), chest: P("chest"), pelvis: P("pelvis"), handL: st.at?.L, handR: st.at?.R, wristL: P("wristL"), wristR: P("wristR"), footL: P("ankleL"), footR: P("ankleR"), ...S }, miss: [(st.miss?.L ?? 0) * cam.k, (st.miss?.R ?? 0) * cam.k] }; };
const base = (st, P, pose, yaw) => ({ P, pos: [0, 0, 0], yaw, t: st.t, film: st, pose: { hands: {}, ...pose } });
export const Z = {};

// 10A, whole figure from the side. u 0 = arms bent, low .. 1 = the legs have pushed him long. board = px of the headboard's top edge where the hands press (default 0.47 k right, 1.7 k under his head); floor y px
Z.shove = (st) => {
  const u = clamp(st.u ?? 0.5), e = ease(u), P = jakobP(false), jolt = Math.sin(Math.PI * clamp(st.bang ?? 0)), floor = ((st.floor ?? 1500) - st.y) / st.k, br = Math.sin(st.t * 4) * 0.5;
  const pitch = lerp(20, 27, e) - 4 * jolt, bend = lerp(10, 16, e) + 4 * jolt, hy = floor - 2.72 * Math.cos((pitch + bend * 0.6) * D) + 0.06, z = 0;
  const p = base(st, P, { root: [0, hy, z], pitch, bend, twist: 4 * Math.sin(st.t * 3), feet: { L: foot(0.3, lerp(0.95, 0.7, e), {}), R: foot(-0.3, lerp(-0.75, -1.1, e), { pitch: 34 }) }, legPole: [0.12, 0.3, 1], head: { nod: -26 + 8 * jolt, yaw: -6 }, breath: br, breathAmp: 0.02 }, 0);
  const cam = shoot(p, { ...st, cam: 82 }), bd = st.board ?? [st.x + 0.62 * st.k, st.y + 1.5 * st.k], sh = solved(p).J;
  for (const S of ["R", "L"]) { const sd = S === "L" ? 1 : -1, d = cam.z(sh["shoulder" + S]) * 0.8, q = within(p, S, { p: unpx(cam, [bd[0], bd[1] - (S === "L" ? 10 : 0)], d), aim: [0, 0.45, 1], palm: [0, -0.2, 1], pose: "palm" }); reach(p, S, q.p, { ...q, aim: mv(Ry(0), [sd * -0.1, 0.8, 0.6]), palm: [0, -0.5, 0.86], pose: "palm", swing: 40, touching: true }); }
  const r = scene([p], [], cam); return out({ body: "", arms: r.svg, notes: r.notes }, p, cam, { board: bd });
};
// 23: tiny, from behind, three quarters. yaw = where he faces (140 = away from us to the right; the plan's 40 = towards us), pitch: looks up
Z.tiny = (st) => {
  const P = jakobP(true, st.frost ?? 1), t = st.t, sw = Math.sin(t * 0.9), p = base(st, P, { root: [0.02 * sw, P.prop.hip - 0.02, 0], feet: { L: foot(0.28, 0.4, { yaw: 9 }), R: foot(-0.28, 0.25, { yaw: -9 }) }, legPole: [0.1, -0.3, 1], pitch: -3, bend: -4, head: { nod: st.nod ?? -24, yaw: st.headTurn ?? 0, tilt: 3 * sw }, breath: Math.sin(t * 1.8), breathAmp: 0.022 }, 0);
  hang(p, "L", { fwd: 0.22, bend: 0.5, out: 0.08 }); hang(p, "R", { fwd: 0.12, bend: 0.3, out: 0.08 });
  const cam = shoot(p, { ...st, cam: st.yaw === undefined || st.yaw === 40 ? 140 : st.yaw }), r = scene([p], [], cam); return out({ body: "", arms: r.svg, notes: r.notes }, p, cam);
};
// 25: reaches for the tall candle, takes it with both hands, turns away with it. candle = [x, y] px of the point between his hands (default GP CAVETWO); held(p, k) -> svg draws it under his hands; to = where the head is after the turn (default GP j1)
Z.takes = (st) => {
  const V = GP.VIEWS.CAVETWO.at, tk = over(st.take ?? 0), tn = ease(st.turn ?? 0), P = jakobP(true, st.frost ?? 0), t = st.t, J1 = st.to ?? V.j1, x = lerp(st.x, J1.x, tn), y = lerp(st.y, J1.y, tn) - 0.03 * st.k * Math.sin(Math.PI * tn), k = lerp(st.k, J1.k, tn), yaw = lerp(46, -34, ss(0.12, 1, tn)), hy = lerp(46, -30, ss(0, 0.8, tn));
  const lean = 7 * tk * (1 - tn), p = base(st, P, { root: [0, P.prop.hip - 0.02, 0], feet: { L: foot(0.28, 0.3), R: foot(-0.28, 0.3) }, legPole: [0.1, -0.3, 1], pitch: lean * 0.5, bend: lean * 0.6, twist: 10 * tk * (1 - tn), head: { nod: -8 + 14 * tn, yaw: 0 }, breath: Math.sin(t * 1.8), breathAmp: 0.022 }, 0);
  p.headFix = () => ({ yaw: (st.yaw !== undefined && tn === 0 ? st.yaw : hy), pitch: lerp(st.pitch ?? -8, 12, tn), roll: lerp(0, -5, tn) + 2 * tk * (1 - tn) });
  const cam = shoot(p, { x, y, k, cam: yaw, tilt: 0.08 }), ca = st.candle ?? [V.candle.x, V.candle.y], J = solved(p).J, hug = mul([0, 0, 1], 1);
  const free = add(J.chest, [0, -1.05, 1.0]), S0 = unpx(cam, ca, cam.z(add(J.chest, [0, 0, 0.75]))), g = L3(S0, add(J.chest, [0.02, -0.92, 0.92]), tn); void hug; void free;
  for (const S of ["L", "R"]) { const sd = S === "L" ? 1 : -1, h = (hang(p, S), p.hands[S].target), dn = S === "L" ? -0.3 : 0.12, to = add(g, [sd * 0.05, -dn - 0.1, 0]), q0 = L3(add(h, [0, 0, 0.1]), to, tk); q0[1] += 0.12 * Math.sin(Math.PI * tk);
    const w = within(p, S, { p: q0, aim: L3([sd * 0.02, -1, 0.2], [-sd * 0.62, 0.05, 0.8], ease(clamp(tk * 1.6))), palm: L3([-sd, 0, 0], [-sd * 0.75, 0, -0.35], tk), pose: "relax" }); reach(p, S, w.p, { ...w, pose: "relax", to: "grip", u: ease(clamp(tk * 1.4 - 0.4)), swing: 30, touching: tk > 0.95 }); }
  const mid = () => cam.px(L3(solved(p).J.wristL, solved(p).J.wristR, 0.5)), cp = tk >= 1 || tn > 0 ? cam.px(g).slice(0, 2) : ca;
  const thing = st.held ? [{ id: "candle", by: "jakob.L", z: () => 0, svg: () => st.held(cp, k), ends: [[g, g]] }] : []; void mid;
  const r = scene([p], thing, cam); return out({ body: "", arms: r.svg, notes: r.notes }, p, cam, { candle: cp, head: null });
};
// 18: from kneeling (hands on the quilt) to lying on his side, head on her feet at the wall, both arms round them. The room's quilt covers him from the hips; x, y = GP j0 (u 0) -> to = GP j1 (u 1)
Z.lieDown = (st) => {
  const V = GP.VIEWS.SIDEBED.at, u = clamp(st.u ?? 0), a = ss(0, 0.45, u), b = ss(0.3, 0.92, u), se = ss(0.8, 1, u) - ss(0.92, 1.0, u) * 0, P = jakobP(true), T1 = st.to ?? V.j1, x = lerp(st.x, T1.x, ease(clamp(u * 1.05))), y = lerp(st.y, T1.y, ss(0.05, 0.9, u)) + 0.05 * st.k * Math.sin(Math.PI * ss(0.82, 1, u)), k = st.k, t = st.t;
  const pitch = lerp(40, 80, ss(0, 0.9, u)), bend = lerp(14, 6, b), tw = lerp(6, 46, b), rootY = lerp(0.62, 0.42, b), r = 58 * D;
  const kneelZ = lerp(-0.1, -0.35, b), p = base(st, P, { root: [0, rootY + 0.1, 0], pitch, bend, twist: tw * 0.5, roll: 0, feet: { L: { ball: [0.3, 0.05, lerp(-1.15, -2.7, b)], pitch: 70, planted: false }, R: { ball: [-0.3, 0.05, lerp(-1.1, -2.55, b)], pitch: 70, planted: false } }, legPoles: { L: [0.1, -0.2, 1], R: [-0.1, -0.2, 1] }, head: { nod: -30, yaw: 0 }, breath: Math.sin(t * 1.7), breathAmp: 0.024 }, 0);
  p.headFix = () => ({ yaw: lerp(84, T1.yaw ?? 30, b), pitch: lerp(12, 0, b), roll: lerp(st.roll ?? 14, T1.roll ?? 78, ss(0.15, 0.95, u)) }); void kneelZ; void r; void se;
  const cam = shoot(p, { x, y, k, cam: lerp(80, 66, b), tilt: 0.1 }), hd = [x, y], J = solved(p).J, ft = st.feet ?? [T1.x + 0.2 * k, T1.y + 0.42 * k];
  for (const S of ["L", "R"]) { const near = S === "R", d = cam.z(J["shoulder" + S]) + (near ? 0.35 : 0.1), q0 = [x + (near ? 0.05 : 0.45) * k, st.y + 2.15 * k], q1 = [ft[0] + (near ? 0.22 : 0.1) * k, ft[1] + (near ? 0.1 : -0.5) * k], q = l2(q0, q1, a), w = within(p, S, { p: unpx(cam, q, d), aim: mv(Ry(-cam.yaw), near ? [0.9, 0.05, 0.1] : [0.9, -0.3, 0.1]), palm: [0, -1, 0], pose: "cover" }); reach(p, S, w.p, { ...w, swing: 35, touching: true }); } void hd;
  const s = scene([p], [], cam); return out({ body: "", arms: s.svg, notes: s.notes }, p, cam);
};
void [GD, TAU, sub, standing, vNeck, throat]; export { resetBase };
