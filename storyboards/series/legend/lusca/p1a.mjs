// The Lusca, slice p1a: shots 1 (SPLIT: the hook, frame 0 with the crowd) and 2 (LINE: his fingers, the pale fingertips, the fish, the snatch, they close on nothing).
import * as LU from "../../../../tools/svg2d/lib/legend-lusca-look.mjs";
import * as SEA from "../../../../tools/svg2d/lib/legend-lusca-sea.mjs";
import * as K from "../../../../tools/svg2d/lib/folklore/cast/lusca.mjs";
import { scene, persons, leapFish, tintUnder } from "../../../../tools/svg2d/lib/legend-lusca-scene-boat.mjs";
import { actor } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { torso } from "../../../../tools/svg2d/lib/kit/skeleton.mjs";
import { live } from "../../../../tools/svg2d/lib/folklore/stock/life.mjs";
import { reachTo } from "../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { between, rope as ropeSvg, wristLoop } from "../../../../tools/svg2d/lib/legend-lusca-rope.mjs";
import { limbsOf } from "../../../../tools/svg2d/lib/legend-joro-thread.mjs";
import { mitten, smoothD, INK, inkW } from "../../../../tools/svg2d/lib/folklore/stock/draw.mjs";
import { leanOver, stiffSit } from "../../../../tools/svg2d/lib/folklore/stock/boat-moves.mjs";
const { clamp, lerp } = LU, sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const P = persons(), Ab = actor(P.boy, { dir: 1 }), Apl = actor(P.papa, { dir: -1 });
let CUR = null;   // the ctx of the frame being drawn
const toHH = (at, p, d = 1) => [d * (p[0] - at.x) / at.k, (at.y - p[1]) / at.k];
function hands(A, st, pts, u, pose = "hold") {
  const at = st.at;
  for (const [S, p] of Object.entries(pts)) st = reachTo(A, { ...st, Y: st.Y ?? st.yaw }, S, (tt) => toHH(at, typeof p === "function" ? p(tt) : p), { t: u, t0: -100, t1: 1e9, ramp: 0.3, step: false, lean: 0, pose, reach: 0.97 });
  return { ...st, at };
}
const f1 = (v) => Math.round(v * 10) / 10, D2R = Math.PI / 180, TAU = 2 * Math.PI;

// ---------------------------------------------------------------- the boy's open hand (the stock mitten has no fingers): thumb + four fingers on the stock wrist
// openHand([x, y] wrist, dir deg (90 = fingers hang down), L px (wrist -> middle fingertip), k, o { side (+1: the thumb on the right when the fingers hang down), t (ripple), spread 1, curl 0..1 }) -> { svg, tips }
function openHand(w, dir, L, k, o = {}) {
  const c = Math.cos(dir * D2R), s = Math.sin(dir * D2R), sd = o.side ?? 1, sp = o.spread ?? 1, cu = o.curl ?? 0, tt = o.t ?? 0;
  const q = (u, v) => [w[0] + L * (c * u + s * v * sd), w[1] + L * (s * u - c * v * sd)];   // u along the hand, v toward the thumb
  // four fingers: [base u, base v, length, angle toward the thumb, width], each trails and bends a little on its own
  const F = [[0.5, 0.165, 0.4, 9, 0.118], [0.525, 0.055, 0.46, 2, 0.122], [0.515, -0.055, 0.42, -5, 0.117], [0.48, -0.155, 0.32, -13, 0.102]];
  const limb = (bu, bv, len, a0, wd, bend) => { const A = [], B = [], n = 6; let u = bu, v = bv, a = a0; const pts = [[u, v, a]]; for (let i = 1; i <= n; i++) { a = a0 + bend * i / n; u += len / n * Math.cos(a * D2R); v += len / n * Math.sin(a * D2R); pts.push([u, v, a]); }
    pts.forEach(([x, y, r], i) => { const h = wd / 2 * [1, 1.02, 1.0, 1.04, 0.98, 0.9, 0.6][i], ex = i === n ? 0 : 0; A.push(q(x - Math.sin(r * D2R) * h + ex, y + Math.cos(r * D2R) * h)); B.push(q(x + Math.sin(r * D2R) * h, y - Math.cos(r * D2R) * h)); });
    const e = pts[n], tip = q(e[0] + 0.03 * Math.cos(e[2] * D2R), e[1] + 0.03 * Math.sin(e[2] * D2R)); return { pts: [...A, tip, ...B.reverse()], tip, nail: [q(pts[5][0] + 0.004, pts[5][1]), e[2]], mid: q(pts[3][0], pts[3][1]), ang: e[2], kn: pts[2] }; };
  const fs = F.map(([u, v, l, a, wd], i) => limb(u, v, l * (1 - 0.42 * cu), a * sp + 2.2 * Math.sin(TAU * 0.55 * tt - 0.7 * i), wd, -3 * (i - 1.2) * (1 - cu) + 5 * Math.sin(TAU * 0.55 * tt - 0.9 - 0.7 * i)));
  const th = limb(0.17, 0.13, 0.4 * (1 - 0.2 * cu), 50 * sp + 3 * Math.sin(TAU * 0.55 * tt + 1), 0.135, -26);
  const palm = [q(-0.03, -0.125), q(0.12, -0.15), q(0.3, -0.2), q(0.47, -0.215), q(0.555, -0.155), q(0.565, 0), q(0.56, 0.13), q(0.5, 0.228), q(0.36, 0.225), q(0.2, 0.2), q(0.08, 0.145), q(-0.03, 0.125)];
  const iw = 2 * inkW(k) * 0.8, dP = smoothD(palm, true, 0.35), all = [th, ...fs].map((f) => smoothD(f.pts, true, 0.35)), skin = o.skin, shade = o.shade;
  let svg = `<g stroke="${INK}" stroke-width="${f1(iw)}" stroke-linejoin="round">` + [...all, dP].map((d) => `<path d="${d}" fill="${INK}"/>`).join("") + "</g>" + [...all, dP].map((d) => `<path d="${d}" fill="${skin}"/>`).join("");
  // one soft shade down the little-finger side, the knuckle ticks, the lines between the fingers, the nails
  svg += `<path d="${smoothD([q(-0.03, -0.125), q(0.12, -0.15), q(0.3, -0.2), q(0.47, -0.215), q(0.54, -0.17), q(0.42, -0.12), q(0.2, -0.07), q(-0.03, -0.05)], true, 0.3)}" fill="${shade}" opacity=".7"/>`;
  const lw = f1(Math.max(1.4, 0.02 * k)), seg = (a, b, w2 = lw, col = INK) => `<path d="M${f1(a[0])},${f1(a[1])} L${f1(b[0])},${f1(b[1])}" stroke="${col}" stroke-width="${w2}" stroke-linecap="round" fill="none"/>`;
  for (const v of [0.11, 0.0, -0.105]) svg += seg(q(0.5, v * 0.96), q(0.57, v));
  for (const f of fs) { const a = q(f.kn[0], f.kn[1] - 0.03), b = q(f.kn[0], f.kn[1] + 0.03); svg += seg(a, b, lw, shade); }
  for (const f of [...fs, th]) svg += `<ellipse cx="${f1(f.nail[0][0])}" cy="${f1(f.nail[0][1])}" rx="${f1(0.036 * L)}" ry="${f1(0.028 * L)}" transform="rotate(${f1(dir - f.nail[1] * sd)} ${f1(f.nail[0][0])} ${f1(f.nail[0][1])})" fill="${o.nail}"/>`;
  return { svg, tips: fs.map((f) => f.tip), thumb: th.tip };
}
// the boy's near (R) arm. Its paths are the last ones of the figure: forearm outline, mitten outline, fills, sleeve, hem.
const lerp2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], nums = (d) => d.match(/-?\d+\.?\d*/g).map(Number);
const nearArm = (I) => limbsOf(I.person, I.pose, I.at).armR;
function mittenTest(I) {   // does a path's d belong to the stock mitten of that arm? (the log rounds the joints: within 0.6 px)
  const { elbow: el, wrist: wr } = nearArm(I), m = mitten(el, wr, P.boy.fig.P.hand * I.at.k, "open", -1, null), q = m.pts;
  const K0 = [smoothD(q, true, 0.4), smoothD([q[1], q[2], q[3], lerp2(q[3], q[2], 0.5), lerp2(q[2], q[4], 0.28), lerp2(q[1], q[5], 0.3)], true, 0.3), `M${m.crease[0].join()} L${m.crease[1].join()}`].map(nums);
  return (d) => { const a = d.length < 700 ? nums(d) : []; return K0.some((b) => a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) < 0.6)); };
}
function noMitten(svg, I) { const is = mittenTest(I); let hit = 0; svg = svg.replace(/<path d="([^"]*)"[^>]*>/g, (e, d) => (is(d) ? (hit++, "") : e)); if (hit < 4) throw new Error("p1a: the stock mitten was not found (" + hit + ")"); return svg; }
// the arm alone (no trousers, no feet), in front of the hull from `top` (the rail) down
function armFront(I, top) {
  const is = mittenTest(I), E = [...I.svg.matchAll(/<path d="([^"]*)"[^>]*>/g)], j = E.findIndex((m) => is(m[1])), id = LU.uid("pb");
  const arm = noMitten(I.svg.slice(E[j - 1].index), I), top0 = P.boy.colours.top, sl = arm.match(new RegExp(`<path d="([^"]*)" fill="${top0}"/>`))?.[1];   // the sleeve gets its whole outline here (the figure leaves the shoulder open, where the shirt hides it)
  return `<clipPath id="${id}">${Array.isArray(top) ? `<polygon points="${[[-300, top[0][1] + 4], ...top, [1400, top.at(-1)[1]], [1400, 2600], [-300, 2600]].map((q) => q.map(f1).join()).join(" ")}"/>` : `<rect x="-100" y="${f1(top)}" width="1300" height="2200"/>`}</clipPath><g clip-path="url(#${id})">${sl ? `<path d="${sl}" fill="none" stroke="${INK}" stroke-width="${f1(2 * inkW(I.at.k))}" stroke-linejoin="round"/>` : ""}${arm}</g>`;
}
const C = { skin: P.boy.colours.skin, shade: P.boy.colours.skinS, nail: LU.mix(P.boy.colours.skin, "#f0d8c0", 0.4) };

// ---------------------------------------------------------------- shot 1 (0.00-1.90): the hook
// his hand trails slowly; the wrist just above the water, the fingertips 40-60 px under it
const TRAIL = (t) => 546 + 11 * Math.sin(2.1 * t), HAND1 = 110;
const boy1 = live(P.boy, (u) => {
  const c = CUR, k = c.bp([95, 0, 10]).k, e = c.gun(103), hand = (tt) => [TRAIL(tt), c.wl(TRAIL(tt)) - 14], r = c.gun(124);
  let st = leanOver(Ab, u, { k, yaw: 35, edge: [e.x, e.y], hand, lean: 40, sitUp: false, expr: "wonder", look: (tt) => -0.55 + 0.12 * Math.sin(2.1 * tt), blinks: [1.15] });
  const at = st.at; st = { ...reachTo(Ab, { ...st, Y: st.Y ?? st.yaw }, "L", () => toHH(at, [r.x, r.y - 16]), { t: u, t0: -100, t1: 1e9, ramp: 0.3, step: false, lean: 0, pose: "open", reach: 0.97 }), at };   // the far forearm on the rail, clear of his face
  st.pose.head = { ...st.pose.head, nod: 16, tilt: 10 }; st.pose.expr = { ...st.pose.expr, up: -0.9 }; return { ...st, seat: "bow", outside: false };
}, { seed: 7, amount: 0.3, pin: ["L", "R"] });
// Papa on the thwart, his back to us: three pulls on the net in 1.9 s: the hands haul in fast and give back slowly, the trunk leads, the left hand lags a little
const PULL = 1.9 / 3, haul = (t) => { const v = ((t / PULL) % 1 + 1) % 1; return v < 0.4 ? sm(v / 0.4) : 1 - sm((v - 0.4) / 0.6); };
const GY = (c) => c.gun(45).y;   // the rail beside him: he, his hands and the net rise with the boat
const GL = (tt) => [38 + 38 * haul(tt - 0.04), GY(CUR) - 62 - 20 * haul(tt - 0.04)], GR = (tt) => [104 + 40 * haul(tt), GY(CUR) - 134 - 18 * haul(tt)];   // his two grips on the net
// the net gathered up into a fist: cords from the grip fan down into the heap, three swags across them
function gather(g, xs, y, seed) {
  const pts = xs.map((x, i) => [x, y + 7 * Math.sin(seed + i * 1.9)]), at = (i, v) => { const b = pts[i], m = [lerp(g[0], b[0], 0.42), lerp(g[1], b[1], 0.55) + 6]; return [(1 - v) ** 2 * g[0] + 2 * v * (1 - v) * m[0] + v * v * b[0], (1 - v) ** 2 * g[1] + 2 * v * (1 - v) * m[1] + v * v * b[1]]; };
  let d = pts.map((_, i) => "M" + [0, 0.3, 0.65, 1].map((v) => at(i, v).map(f1).join()).join(" L")).join(""); for (const v of [0.4, 0.62, 0.84]) d += "M" + pts.map((_, i) => at(i, v)).map((q, i) => (i % 2 ? [q[0], q[1] + 7] : q).map(f1).join()).join(" L");
  return `<g fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="${d}" stroke="#4a3626" stroke-width="5.5"/><path d="${d}" stroke="#c9a878" stroke-width="3"/></g>`;
}
const papa1 = live(P.papa, (u) => {
  const c = CUR, a = c.bp([45, 0, 24]), k = c.bp([45, 0, 10]).k, s = c.seatAt(P.papa, [45, 0, 24], { face: [334, GY(c) - 332], yaw: -152, k });
  const st = stiffSit(Apl, u, { k: s.k, yaw: -152, seat: s.seat, shake: 0, expr: "calm", look: -0.3 }); st.pose.head = { ...st.pose.head, tilt: -7 }; st.pose.pitch = 36 - 9 * haul(u + 0.05); st.pose.breath = 0.5 - 0.5 * Math.cos(TAU * u / PULL);
  const s2 = hands(Apl, st, { L: GL, R: GR }, u);
  for (const S of ["L", "R"]) { const h = s2.pose.hands[S], T = torso(s2.pose, P.papa.fig.P), sh = S === "L" ? T.sL : T.sR; s2.pose.hands[S] = { ...h, elbow: h.at.map((v, i) => (v + sh[i]) / 2 + (S === "L" ? [-0.35, -0.7, -0.5] : [0.1, -0.7, 0.1])[i]) }; }   // the elbows hang down and out
  return { ...s2, seat: "mid" };
}, { seed: 3, amount: 0.3, pin: ["L", "R"] });
const GAP1 = 78;   // the crowd's own drift takes ~20 px: 60 px between the fingertips on the screen from 1.7 s
function shot1(t, x) {
  const u = t - x.t0; let H = null, I = null;
  const svg = scene(x, t, {
    net: { at: [21, 0], up: 16 + 2.5 * haul(u) }, bucket: { at: [137, -24], up: 22, fish: 3 }, boy: (c) => { CUR = c; return boy1(u); }, papa: (c) => { CUR = c; return papa1(u); }, rope: false,
    extra: { get mid() { return gather(GR(u), [66, 92, 118, 146, 172, 196], GY(CUR) - 48, 2) + gather(GL(u), [-14, 12, 38, 66, 94, 120], GY(CUR) - 40, 0); } },
    lusca: (c) => {
      I = c.info.boy; const { elbow, wrist } = nearArm(I), wy = c.wl(wrist[0]);
      H = openHand(wrist, 90 + 7 * Math.cos(2.1 * t + 0.6), HAND1, I.at.k, { t, side: 1, spread: 1.25, ...C });
      const tip = (tt) => [TRAIL(tt) + 4, H.tips[1][1]];
      const ring = SEA.rings([{ x: wrist[0], y: wy, k: 26, t0: -0.9, n: 2, life: 1.6 }, { x: wrist[0], y: wy, k: 26, t0: 0.1, n: 2, life: 1.6 }, { x: wrist[0], y: wy, k: 26, t0: 1.1, n: 2, life: 1.6 }], t);
      const arm = armFront(I, c.gun(103).y - 3), line = between(c.info.boy, "R", c.info.papa, "L", t, { sag: 90, avoid: c.faces.map((f) => ({ x: f.x, y: f.y, r: 1.1 * Math.max(f.rx, f.ry) })), k: I.at.k });
      const crowd = K.crowd(12, 41, null, u, { tip, heroK: 172, gap: (tt) => lerp(140, GAP1, sm(tt / 1.7)), rise: 1 });
      return { below: crowd.svg + SEA.under(arm + H.svg, c.S, t, { y0: 900, y1: 1300, x0: 0, x1: 1080 }), front: line.back + arm + H.svg + line.front + ring };
    },
  });
  return noMitten(svg, I);
}

// ---------------------------------------------------------------- shot 2 (1.90-3.70): LINE, 1.8 x closer (all px here are the unzoomed ones: water line WL2, zoomed onto y 1050)
// 0.00-0.80 the pale fingertips rise beside his, 3 of them through the skin of the water, 40 px (zoomed) apart at the closest; 0.55 a fish leaps; 0.82 he snatches his hand up (5 f); 1.10 "go": they close on the empty spot; 1.40-1.80 the shut hand sinks
const Z2 = 1.8, WL2 = (c) => c.wl(600), SN = 0.82, SHUT = 1.1, HX = 522, HAND2 = 186;
const up2 = (u) => { const v = clamp((u - SN) / 0.167); return v * v * (3 - 2 * v); };
const boyHand2 = (c, u) => { const v = up2(u), rest = sm((u - SN - 0.2) / 0.5); return [HX + 9 * Math.sin(2.1 * u - 0.6) + 8 * sm(u / 0.55) + 34 * v, WL2(c) - 112 + 3 * Math.sin(2.6 * u) - 580 * v + 20 * rest]; };
const boy2 = live(P.boy, (u) => {
  const c = CUR, st = leanOver(Ab, u, { k: 264, yaw: 35, edge: [500, 832], hand: (tt) => boyHand2(c, tt), snatch: SN, sitUp: false, expr: u < SN ? "calm" : "wonder", look: (tt) => (tt < 0.6 ? -0.4 : 0.7), blinks: [] });
  return { ...st, seat: "bow", outside: false };
}, { seed: 7, amount: 0.3, pin: ["L", "R"] });
// the pale hand: palm point and closing, one path from the first frame to the last
const PX = 640, pale = (c, u) => { const go = sm((u - 0.9) / 0.2), rise = sm((u + 0.1) / 0.55); return [lerp(lerp(PX + 26, PX, sm(u / 0.7)), 548, go), WL2(c) + lerp(320, 142, rise) - 172 * go + 5 * Math.sin(5 * u) * (1 - go) + 150 * sm((u - 1.4) / 0.42)]; };
// drops that run off a hand: n drops from points round [x, y], each falls and is gone at the water
function drip(u, t0, pts, wy, n) { let o = ""; for (let i = 0; i < n; i++) { const q = pts[i % pts.length], a = u - t0 - 0.07 * i, y = q[1] + 14 + 900 * a * a; if (a < 0 || y > wy) continue; o += `<path d="M${f1(q[0])},${f1(y - 11)} q6,9 0,15 q-6,-6 0,-15Z" fill="#cfe8f0" stroke="${INK}" stroke-width="1.2"/>`; } return o; }
function shot2(t, x) {
  const u = t - x.t0; let I = null;
  const svg = scene(x, t, {
    boy: (c) => { CUR = c; return boy2(u); }, papa: null, rope: false, bubbles: false, zoom: { s: Z2, x: 600, wl: 1050 },
    lusca: (c) => {
      I = c.info.boy; const S = WL2(c), { elbow, wrist } = nearArm(I), v = up2(u), dirArm = Math.atan2(wrist[1] - elbow[1], wrist[0] - elbow[0]) / D2R;
      const H = openHand(wrist, lerp(88 + 6 * Math.cos(2.1 * u), dirArm, v), HAND2, I.at.k, { t, side: 1, spread: 1.3, curl: 0.55 * v, ...C });
      const w = wristLoop(I.person, I.pose, I.at, "R", {}), line = ropeSvg([w.start, [-200, lerp(420, 330, v) + 60]], "slack", t, { k: I.at.k, sag: lerp(120, 60, v) });
      const arm = armFront(I, [40, 60, 80, 95, 110, 130].map((X) => c.gun(X)).map((q) => [q.x, q.y - 3])) + H.svg, shut = sm((u - SHUT + 0.03) / 0.13), k = 262;
      const g = K.lusca({ root: (tt) => [700, S + 900], rootDir: -92, target: (tt) => pale(c, tt), dir: lerp(-90, -98, sm((u - 0.9) / 0.2)), state: shut > 0 ? ["reach", "fist", shut] : "reach", k, seed: 11, owner: "lusca.reach", t: u });
      const tips = g.pts.tips, clip = (id, y, h) => `<clipPath id="${id}"><rect x="0" y="${f1(y)}" width="1080" height="${h}"/></clipPath>`, a = LU.uid("p2"), b = LU.uid("p2");
      const R = [];   // rings: his fingers, each pale tip that breaks the surface, the fish by itself, the last one as the shut hand goes under
      for (const q of [0, 0.6]) if (u < SN + 0.6) R.push({ x: HX + 10, y: S, k: 34, t0: x.t0 - 0.5 + q, n: 2, life: 1.3 });
      [0, 1, 2].forEach((i) => u >= 0.3 && u < 1.5 && R.push({ x: tips[i][0], y: S, k: 15, t0: x.t0 + 0.3 + 0.06 * i, n: 2, life: 1.1 }));
      R.push({ x: 560, y: S, k: 44, t0: x.t0 + SHUT + 0.05, n: 2, life: 0.8 }, { x: 560, y: S, k: 60, t0: x.t0 + 1.45, n: 2, life: 1.4 });
      let bub = ""; for (let i = 0; i < 8; i++) { const a = ((u * 0.55 + i * 0.37) % 1 + 1) % 1, y = S + 330 * (1 - a) + 14, r = 4 + 3.2 * ((i * 5) % 4); bub += `<circle cx="${f1(g.pts.palm[0] + 34 * ((i * 3) % 7) - 105 + 6 * Math.sin(5 * u + i))}" cy="${f1(y)}" r="${f1(r)}" fill="#bfe6ea" fill-opacity=".18" stroke="#d8f3ee" stroke-width="1.8" opacity="${f1(Math.min(1, 5 * a, 6 * (1 - a)))}"/>`; }
      const fish = leapFish(t, { from: [690, S + 6], to: [838, S + 6], apex: 185, len: 150, t0: x.t0 + 0.55, dur: 0.5 });
      return {
        back: fish + SEA.under(g.svg, c.S, t, { still: true, light: 0 }) + clip(a, S, 500) + `<g clip-path="url(#${a})">${H.svg}</g>` + (v < 0.3 ? tintUnder(H.svg, { y: S, x0: H.tips[3][0] - 20, x1: H.tips[0][0] + 20, h: 300 }) : "") + bub + clip(b, 0, f1(S + 8)) + `<g clip-path="url(#${b})">${g.svg}</g>`,
        front: w.back + arm + w.front + line + SEA.rings(R, t) + drip(u, SN + 0.08, H.tips, S, 9) + drip(u, SHUT + 0.1, [g.pts.knuckles?.[0] ?? tips[0], tips[1], g.pts.palm], S, 5),
      };
    },
  });
  // close up, the sea's far foam ring shows as one steep streak beside his arm: the steep pieces of the glint path are left out (the flat glints stay)
  return noMitten(svg, I).replace(/(<path d=")([^"]*)(" fill="#[0-9a-f]{6}" opacity="0.[69]"\/>)/g, (m, a, d, b) => /[a-zHVQL]/.test(d) ? m : a + d.split(/(?=M)/).filter((q) => { const y = nums(q).filter((_, j) => j % 2); return Math.max(...y) - Math.min(...y) < 34; }).join("") + b);
}
export const shots = [{ shot: 1, draw: shot1 }, { shot: 2, draw: shot2 }];
